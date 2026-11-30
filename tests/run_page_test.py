"""Shared headless-browser runner for the iframe test pages.

Each test page seeds its own save, boots the game in an iframe, and writes a
base64 result onto data-result-b64. This module owns the browser flags, the
throwaway server and profile, and the PASS/FAIL printing so a test runner stays
a one-line entry point.

Two drivers are available. The default one dumps the DOM after a virtual-time
budget: fast, but virtual time never produces animation frames, so the renderer
keeps no frame clock and ResizeObserver notifications after the first one are
never delivered. Pages that exercise real observers pass realtime=True, which
leaves the browser on the wall clock and polls for the result over the DevTools
protocol instead of dumping the DOM early.
"""

import argparse
import base64
import hashlib
import html
import http.server
import json
import os
import re
import shutil
import socket
import socketserver
import struct
import subprocess
import sys
import tempfile
import threading
import time
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CLOCK_FILE = ROOT / 'tests' / 'test-clock.js'
# Epoch milliseconds every served document is pinned to, or None, plus the real
# instant it was pinned at. main(clock=...) sets both before the server starts;
# the handler injects them into every page so the shift is identical everywhere.
CLOCK_MS = None
CLOCK_REAL = None


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        """Serve HTML with the test marker, and a pinned clock when a suite asks.

        Both documents a suite loads: the game shell and the harness/test pages
        under /tests/. The harness page seeds a save with Date.now() and the
        iframe reads it, so pinning only index.html would put the two documents
        on different clocks. The clock has to be in a document before any script
        runs, and rewriting the file on the way out is the only hook that works
        for both drivers (the dump-dom one has no DevTools channel to inject
        through).

        Generated pages (atlas.html, wiki.html, guide-*.html and friends) are
        deliberately left untouched: a suite fetches them and compares the bytes
        with a fresh build, so injecting a marker would make a correct page read
        as stale. They are data, not test documents.

        The harness marker is unconditional. Ambient story and event rolls stay
        out of a test document so a suite measures the action it called; the
        clock stays optional for suites that need a stable calendar day.
        """
        path = urllib.parse.urlsplit(self.path).path
        if not (path == '/' or path.endswith('.html')):
            return super().do_GET()
        if path not in ('/', '/index.html') and not path.startswith('/tests/'):
            return super().do_GET()
        target = ROOT / (path.lstrip('/') or 'index.html')
        if target.is_dir():
            target = target / 'index.html'
        try:
            source = target.read_text(encoding='utf-8')
        except OSError:
            return super().do_GET()
        if '<head>' not in source:
            return super().do_GET()
        scripts = ['<script>window.__SH_TEST_HARNESS__=true;</script>']
        if CLOCK_MS is not None:
            try:
                clock_source = CLOCK_FILE.read_text(encoding='utf-8')
            except OSError:
                return super().do_GET()
            scripts.append(
                '<script>window.__SH_TEST_CLOCK__=%d;window.__SH_TEST_CLOCK_REAL__=%d;</script>'
                % (CLOCK_MS, CLOCK_REAL)
            )
            scripts.append('<script>%s</script>' % clock_source)
        body = source.replace('<head>', '<head>\n' + '\n'.join(scripts), 1).encode('utf-8')
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


def find_browser():
    """Return the first usable Chrome/Chromium/Edge executable."""
    env = os.environ.get('CHROME_BIN') or os.environ.get('BROWSER_BIN')
    candidates = [env] if env else []
    for name in ('google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'chrome', 'msedge'):
        found = shutil.which(name)
        if found:
            candidates.append(found)
    program_files = [os.environ.get('PROGRAMFILES'), os.environ.get('PROGRAMFILES(X86)'), os.environ.get('LOCALAPPDATA')]
    for base in program_files:
        if not base:
            continue
        candidates.extend([
            os.path.join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'),
            os.path.join(base, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
        ])
    candidates.extend([
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ])
    for candidate in candidates:
        if candidate and os.path.isfile(candidate):
            return candidate
    return None


def report_from_payload(payload):
    try:
        return json.loads(base64.b64decode(payload).decode('utf-8'))
    except Exception:
        return None


def report_from_dom(dom):
    match = re.search(r'data-result-b64="([A-Za-z0-9+/=]+)"', dom)
    if not match:
        return None
    return report_from_payload(html.unescape(match.group(1)))


def print_report(label, result):
    checks = result.get('checks') or []
    failed = [check for check in checks if not check.get('ok')]
    for check in checks:
        detail = check.get('detail') or ''
        print(('PASS ' if check.get('ok') else 'FAIL ') + check.get('name', '?') + (f' - {detail}' if detail else ''))
    overall = bool(result.get('pass')) and bool(checks) and not failed
    print('OVERALL:', 'PASS' if overall else 'FAIL')
    return 0 if overall else 1


def _read_exact(conn, count):
    chunks = []
    while count > 0:
        chunk = conn.recv(min(count, 65536))
        if not chunk:
            raise ConnectionError('the browser closed the DevTools socket')
        chunks.append(chunk)
        count -= len(chunk)
    return b''.join(chunks)


class DevToolsSocket:
    """The narrow slice of the DevTools protocol these runners need.

    Chrome only exposes the protocol over a WebSocket, and this project has no
    third-party dependencies, so the client below implements just the framing:
    one masked text frame out, fragmented text frames in, pings answered.
    """

    def __init__(self, url, timeout=30):
        match = re.match(r'ws://([^:/]+):(\d+)(/.*)', url)
        if not match:
            raise ValueError(f'unsupported DevTools url: {url}')
        host, port, path = match.group(1), int(match.group(2)), match.group(3)
        self.conn = socket.create_connection((host, port), timeout=timeout)
        self.conn.settimeout(timeout)
        key = base64.b64encode(os.urandom(16)).decode('ascii')
        request = (
            f'GET {path} HTTP/1.1\r\n'
            f'Host: {host}:{port}\r\n'
            'Upgrade: websocket\r\n'
            'Connection: Upgrade\r\n'
            f'Sec-WebSocket-Key: {key}\r\n'
            'Sec-WebSocket-Version: 13\r\n\r\n'
        )
        self.conn.sendall(request.encode('ascii'))
        header = b''
        while b'\r\n\r\n' not in header:
            header += _read_exact(self.conn, 1)
        status = header.split(b'\r\n', 1)[0]
        if b' 101 ' not in status:
            raise ConnectionError(f'DevTools handshake failed: {status.decode("latin-1", "replace")}')
        self.next_id = 0

    def close(self):
        try:
            self.conn.close()
        except OSError:
            pass

    def _send_frame(self, payload, opcode=0x1):
        header = bytearray([0x80 | opcode])
        mask = os.urandom(4)
        length = len(payload)
        if length < 126:
            header.append(0x80 | length)
        elif length < 65536:
            header.append(0x80 | 126)
            header += struct.pack('>H', length)
        else:
            header.append(0x80 | 127)
            header += struct.pack('>Q', length)
        header += mask
        masked = bytes(byte ^ mask[index % 4] for index, byte in enumerate(payload))
        self.conn.sendall(bytes(header) + masked)

    def _recv_message(self):
        fragments = []
        while True:
            first, second = _read_exact(self.conn, 2)
            final = first & 0x80
            opcode = first & 0x0F
            masked = second & 0x80
            length = second & 0x7F
            if length == 126:
                length = struct.unpack('>H', _read_exact(self.conn, 2))[0]
            elif length == 127:
                length = struct.unpack('>Q', _read_exact(self.conn, 8))[0]
            mask = _read_exact(self.conn, 4) if masked else None
            payload = _read_exact(self.conn, length) if length else b''
            if mask:
                payload = bytes(byte ^ mask[index % 4] for index, byte in enumerate(payload))
            if opcode == 0x9:
                self._send_frame(payload, opcode=0xA)
                continue
            if opcode == 0x8:
                raise ConnectionError('the browser closed the DevTools connection')
            if opcode in (0x1, 0x2):
                fragments = [payload]
            elif opcode == 0x0:
                fragments.append(payload)
            else:
                continue
            if final:
                return b''.join(fragments)

    def call(self, method, params=None, timeout=30):
        self.next_id += 1
        message_id = self.next_id
        body = json.dumps({'id': message_id, 'method': method, 'params': params or {}})
        self._send_frame(body.encode('utf-8'))
        deadline = time.time() + timeout
        while time.time() < deadline:
            message = json.loads(self._recv_message().decode('utf-8'))
            if message.get('id') != message_id:
                continue
            if 'error' in message:
                raise RuntimeError(f'{method} failed: {message["error"]}')
            return message.get('result') or {}
        raise TimeoutError(f'{method} did not answer within {timeout:.0f}s')


def _devtools_port(profile, deadline):
    path = Path(profile) / 'DevToolsActivePort'
    while time.time() < deadline:
        if path.is_file():
            try:
                lines = path.read_text(encoding='utf-8').splitlines()
            except OSError:
                # Chrome can still hold the file open while it writes it.
                lines = []
            if lines and lines[0].strip().isdigit():
                return int(lines[0].strip())
        time.sleep(0.05)
    return None


def _page_socket_url(port, deadline):
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(f'http://127.0.0.1:{port}/json/list', timeout=2) as response:
                targets = json.loads(response.read().decode('utf-8'))
        except Exception:
            targets = []
        for target in targets:
            if target.get('type') == 'page' and target.get('webSocketDebuggerUrl'):
                return target['webSocketDebuggerUrl']
        time.sleep(0.1)
    return None


def run_realtime(url, label, timeout, emulate_media=None, viewport=None):
    """Run the page on the wall clock and return (result, error).

    The DOM dump driver returns as soon as the virtual-time budget is spent, so
    a page that needs real animation frames cannot use it. Here the page is
    polled over the DevTools protocol until it publishes its own result, and
    Browser.close ends the run.
    """
    browser = find_browser()
    # Chrome can still be writing into its profile when the run ends, so a
    # close race can leave a file behind; a stranded temp dir must not turn a
    # passing page test into a failure.
    with tempfile.TemporaryDirectory(prefix='sprite-hollow-live-', ignore_cleanup_errors=True) as profile:
        command = [
            browser,
            '--headless=new',
            '--disable-gpu',
            '--disable-dev-shm-usage',
            '--disable-background-timer-throttling',
            '--disable-renderer-backgrounding',
            '--no-first-run',
            '--no-default-browser-check',
            '--mute-audio',
            '--hide-scrollbars',
            '--no-sandbox',
            '--window-size=1280,1000',
            f'--user-data-dir={profile}',
            '--remote-debugging-port=0',
            'about:blank',
        ]
        proc = subprocess.Popen(
            command,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        client = None
        deadline = time.time() + timeout
        try:
            port = _devtools_port(profile, min(deadline, time.time() + 30))
            if port is None:
                return None, 'the browser did not open a DevTools port'
            socket_url = _page_socket_url(port, min(deadline, time.time() + 30))
            if socket_url is None:
                return None, 'the browser exposed no page target'
            client = DevToolsSocket(socket_url)
            client.call('Page.enable')
            if viewport:
                width, height = viewport
                client.call('Emulation.setDeviceMetricsOverride', {
                    'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': False,
                })
            # Media features must be in place before the document boots, because
            # a page reads them once (the splash picks its duration at show time).
            # Pass a sequence of (name, value) pairs, even for one feature.
            if emulate_media:
                client.call('Emulation.setEmulatedMedia', {
                    'features': [{'name': name, 'value': value} for name, value in emulate_media],
                })
            client.call('Page.navigate', {'url': url})
            # Pages publish on #out or on <html>; look in both so a page that
            # only stamps documentElement still reports here.
            expression = (
                "(() => { const out = document.getElementById('out');"
                " const own = out && out.dataset ? (out.dataset.resultB64 || '') : '';"
                " return own || document.documentElement.getAttribute('data-result-b64') || ''; })()"
            )
            while time.time() < deadline:
                try:
                    response = client.call(
                        'Runtime.evaluate',
                        {'expression': expression, 'returnByValue': True},
                        timeout=max(1, min(10, deadline - time.time())),
                    )
                    value = (response.get('result') or {}).get('value')
                    if isinstance(value, str) and value:
                        result = report_from_payload(value)
                        if result:
                            return result, None
                except (RuntimeError, TimeoutError, ConnectionError, OSError):
                    pass
                if proc.poll() is not None:
                    return None, 'the browser exited before publishing a result'
                time.sleep(0.25)
            return None, f'the page did not publish a result within {timeout:.0f}s'
        finally:
            try:
                if client is not None:
                    client.call('Browser.close', timeout=5)
            except Exception:
                pass
            if client is not None:
                client.close()
            if proc.poll() is None:
                proc.kill()
            try:
                proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                pass


def clock_for(value):
    """Epoch ms for a suite clock: 'today', an ISO date, or a number.

    Noon, not midnight: the calendar day decides seasons, weekly events and the
    egg band, and a midnight instant would put a run on the wrong side of that
    boundary in whatever timezone the machine happens to be in.
    """
    if value in (None, ''):
        return None
    if isinstance(value, (int, float)):
        return int(value)
    if str(value).strip().lower() == 'today':
        day = datetime.now().date()
    else:
        day = datetime.fromisoformat(str(value).strip()).date()
    return int(time.mktime(datetime(day.year, day.month, day.day, 12, 0, 0).timetuple()) * 1000)


def main(page, label, default_timeout=90, virtual_time_budget=45000, realtime=False, emulate_media=None, viewport=None, clock=None):
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    if hasattr(sys.stderr, 'reconfigure'):
        sys.stderr.reconfigure(encoding='utf-8', errors='replace')
    parser = argparse.ArgumentParser(description=f'Run the {label}.')
    parser.add_argument('--timeout', type=float, default=default_timeout)
    args = parser.parse_args()

    global CLOCK_MS, CLOCK_REAL
    CLOCK_MS = clock_for(clock)
    CLOCK_REAL = int(time.time() * 1000) if CLOCK_MS else None

    browser = find_browser()
    if not browser:
        print(f'FAIL no Chrome/Chromium/Edge found; set CHROME_BIN to run the {label}', file=sys.stderr)
        return 1

    slug = label.replace(' ', '-')
    with socketserver.ThreadingTCPServer(('127.0.0.1', 0), Handler) as httpd:
        port = httpd.server_address[1]
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{port}{page}'

        if realtime:
            result, error = run_realtime(url, label, args.timeout, emulate_media=emulate_media, viewport=viewport)
            httpd.shutdown()
            if not result:
                print(f'FAIL {label} produced no result ({error})', file=sys.stderr)
                return 1
            return print_report(label, result)

        with tempfile.TemporaryDirectory(prefix=f'sprite-hollow-{slug}-', ignore_cleanup_errors=True) as profile:
            command = [
                browser,
                '--headless=new',
                '--disable-gpu',
                '--disable-dev-shm-usage',
                '--disable-background-timer-throttling',
                '--disable-renderer-backgrounding',
                '--no-first-run',
                '--no-default-browser-check',
                '--mute-audio',
                '--hide-scrollbars',
                '--no-sandbox',
                '--window-size=1280,1000',
                f'--user-data-dir={profile}',
                f'--virtual-time-budget={virtual_time_budget}',
                '--dump-dom',
                url,
            ]
            try:
                proc = subprocess.run(
                    command,
                    capture_output=True,
                    text=True,
                    encoding='utf-8',
                    errors='replace',
                    timeout=args.timeout,
                )
            except subprocess.TimeoutExpired:
                print(f'FAIL {label} did not finish within {args.timeout:.0f}s', file=sys.stderr)
                return 1
        httpd.shutdown()

    result = report_from_dom(proc.stdout or '')
    if not result:
        print(f'FAIL {label} produced no result', file=sys.stderr)
        if proc.stderr:
            print(proc.stderr[-3000:], file=sys.stderr)
        if proc.stdout:
            print(proc.stdout[-3000:], file=sys.stderr)
        return 1

    return print_report(label, result)
