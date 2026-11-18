#!/usr/bin/env python
"""Repeatable large-save performance harness for Sprite Hollow.

Unlike tests/run_page_test.py this keeps the browser's real clock. It boots a
deterministic multi-thousand-sprite legacy save, visits Collection, Roster and
Nest, and measures frame pacing plus DOM size while idle and while scrolling.
The Nest measurement is focused on the virtualized type-egg grid.

    python tests/run_large_save_perf.py
    python tests/run_large_save_perf.py --sprites 6000 --runs 3
    python tests/run_large_save_perf.py --json perf.json --cpu-throttle 4
    CHROME_BIN="/path/to/chrome" python tests/run_large_save_perf.py

Defaults use a phone-sized 390x844 viewport at 2x with no extra CPU throttle.
Headless Chrome renders in software, so this is already a conservative path;
pass --cpu-throttle 4 for an explicit low-end CPU stress profile. The seed,
sprite count and timings are all explicit, so runs are comparable.

The runner does not gate on absolute frame time. Very slow screens can produce
fewer than 10 frames per window; the table calls that out and the full samples
stay available in --json.
"""

import argparse
import http.server
import importlib.util
import json
import os
import shutil
import socket
import socketserver
import statistics
import subprocess
import sys
import tempfile
import threading
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HARNESS = ROOT / 'tests' / 'large-save-perf-harness.js'
SMOKE = ROOT / 'android' / 'smoke-test.py'
PAGE = '/index.html'

SCREENS = (
    {
        'name': 'collection',
        'tab': 'collection',
        'focus': '[data-grid]',
        'ready': "App.tab === 'collection' && document.querySelectorAll('[data-grid] [data-sprite]').length > 0",
    },
    {
        'name': 'roster',
        'tab': 'roster',
        'focus': '[data-roster-grid]',
        'ready': "App.tab === 'roster' && document.querySelectorAll('[data-roster-grid] [data-roster-key]').length > 0",
    },
    {
        'name': 'nest',
        'tab': 'nest',
        'focus': '#nest-type-shop',
        'ready': "App.tab === 'nest' && document.querySelectorAll('#nest-type-shop [data-buy-type]').length > 0",
    },
)


def load_cdp():
    spec = importlib.util.spec_from_file_location('sprite_smoke', SMOKE)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.CDP


CDP = load_cdp()


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, *args):
        pass


class Server(socketserver.ThreadingTCPServer):
    daemon_threads = True
    allow_reuse_address = True

    def handle_error(self, request, client_address):
        # Chrome closes keep-alive sockets during reloads; that is not a harness
        # failure and the default traceback only obscures the real error.
        pass


def find_browser(explicit=None):
    if explicit:
        return explicit if os.path.isfile(explicit) else None
    env = os.environ.get('CHROME_BIN') or os.environ.get('BROWSER_BIN')
    candidates = [env] if env else []
    for name in ('google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'chrome', 'msedge'):
        found = shutil.which(name)
        if found:
            candidates.append(found)
    for base in (os.environ.get('PROGRAMFILES'), os.environ.get('PROGRAMFILES(X86)'), os.environ.get('LOCALAPPDATA')):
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


def free_port():
    with socket.socket() as sock:
        sock.bind(('127.0.0.1', 0))
        return sock.getsockname()[1]


def wait_for_debugger(port, timeout=20):
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(f'http://127.0.0.1:{port}/json/list', timeout=1) as response:
                targets = json.load(response)
            pages = [target for target in targets if target.get('type') == 'page']
            if pages:
                return pages[0]['webSocketDebuggerUrl']
        except OSError:
            pass
        time.sleep(0.1)
    raise RuntimeError('Chrome DevTools endpoint did not become ready')


def wait_js(cdp, expression, timeout, label, interval=0.1):
    deadline = time.monotonic() + timeout
    last_error = None
    while time.monotonic() < deadline:
        try:
            if cdp.eval(expression, timeout=5):
                return
        except (RuntimeError, TimeoutError, OSError, ConnectionError) as err:
            last_error = err
        time.sleep(interval)
    detail = f': {last_error}' if last_error else ''
    raise RuntimeError(f'timed out waiting for {label}{detail}')


def cdp_metrics(cdp):
    try:
        values = {item['name']: item['value'] for item in cdp.call('Performance.getMetrics')['metrics']}
    except Exception:
        return {}
    keys = ('Nodes', 'LayoutObjects', 'JSEventListeners', 'JSHeapUsedSize', 'LayoutCount', 'RecalcStyleCount')
    return {key: round(values[key], 2) if key in ('JSHeapUsedSize',) else int(values.get(key, 0)) for key in keys if key in values}


def launch_and_measure(browser, url, options):
    port = free_port()
    profile = tempfile.mkdtemp(prefix='sprite-hollow-large-perf-')
    command = [
        browser,
        '--headless=new',
        '--disable-gpu',
        '--disable-dev-shm-usage',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding',
        '--no-first-run',
        '--no-default-browser-check',
        '--mute-audio',
        '--hide-scrollbars',
        '--no-sandbox',
        f'--window-size={options.width},{options.height}',
        f'--remote-debugging-port={port}',
        f'--user-data-dir={profile}',
        'about:blank',
    ]
    proc = subprocess.Popen(command, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    cdp = None
    try:
        ws_url = wait_for_debugger(port)
        cdp = CDP(ws_url, timeout=30)
        cdp.call('Page.enable')
        cdp.call('Runtime.enable')
        cdp.call('Log.enable')
        cdp.call('Performance.enable')
        cdp.call('Page.bringToFront')
        cdp.call('Emulation.setDeviceMetricsOverride', {
            'width': options.width,
            'height': options.height,
            'deviceScaleFactor': options.dpr,
            'mobile': True,
            'screenWidth': options.width,
            'screenHeight': options.height,
        })
        cdp.call('Emulation.setTouchEmulationEnabled', {'enabled': True, 'maxTouchPoints': 5})
        cdp.call('Emulation.setCPUThrottlingRate', {'rate': options.cpu_throttle})
        cdp.call('Page.addScriptToEvaluateOnNewDocument', {
            'source': HARNESS.read_text(encoding='utf-8'),
            'runImmediately': True,
        })

        cdp.call('Page.navigate', {'url': url})
        wait_js(cdp, "!!(window.App && App.ready && typeof state !== 'undefined' && state.started)",
                options.timeout, 'the seed save to boot')

        installed = cdp.eval(
            f"window.__perfHarness.installLargeSave({{count: {options.sprites}, seed: {options.seed}}})",
            timeout=60,
        )
        if not isinstance(installed, dict) or not installed.get('ok'):
            raise RuntimeError(f"could not install the large save: {installed}")

        # Navigate rather than reload: a cache-busting query gives wait_js a
        # positive signal that the new document, not the old one being torn
        # down, is the context that booted the large save.
        cdp.call('Page.navigate', {'url': f'{url}?perfRun=1'})
        wait_js(
            cdp,
            f"!!(window.App && App.ready && location.search === '?perfRun=1' "
            f"&& typeof state !== 'undefined' && state.sprites.length === {options.sprites})",
            options.timeout,
            f'the {options.sprites}-sprite save to boot',
            interval=0.2,
        )
        time.sleep(options.settle_ms / 1000)

        rows = []
        for run in range(1, options.runs + 1):
            if run > 1:
                # Keep the seeded save pristine: the prior run may have ticked
                # needs or coins in memory, and its pagehide write must not
                # replace the baseline between runs.
                cdp.eval("typeof lockSaves === 'function' && lockSaves(); true", timeout=30)
                cdp.call('Page.navigate', {'url': f'{url}?perfRun={run}'})
                wait_js(
                    cdp,
                    f"!!(window.App && App.ready && location.search === '?perfRun={run}' "
                    f"&& typeof state !== 'undefined' && state.sprites.length === {options.sprites})",
                    options.timeout,
                    f'reload {run} of the large save',
                    interval=0.2,
                )
                time.sleep(options.settle_ms / 1000)
            for screen in SCREENS:
                cdp.eval(f"App.go({json.dumps(screen['tab'])}); true", timeout=30)
                wait_js(cdp, screen['ready'], options.timeout, f"{screen['name']} to render")
                prepared = cdp.eval(f"window.__perfHarness.prepare({json.dumps(screen['focus'])})", timeout=30)
                if not isinstance(prepared, dict) or not prepared.get('ok'):
                    raise RuntimeError(f"{screen['name']} did not expose its focus target {screen['focus']}")
                time.sleep(options.settle_ms / 1000)

                idle = cdp.eval(
                    f"window.__perfHarness.sample({{ms: {options.sample_ms}, scroll: false}})",
                    timeout=(options.sample_ms / 1000) + 30,
                )
                if not isinstance(idle, dict) or idle.get('frames', 0) < 1:
                    raise RuntimeError(f"{screen['name']} produced no idle frames: {idle}")
                scroll = cdp.eval(
                    f"window.__perfHarness.sample({{ms: {options.scroll_ms}, scroll: true}})",
                    timeout=(options.scroll_ms / 1000) + 30,
                )
                if not isinstance(scroll, dict) or scroll.get('frames', 0) < 1:
                    raise RuntimeError(f"{screen['name']} produced no scroll frames: {scroll}")

                for mode, metrics in (('idle', idle), ('scroll', scroll)):
                    rows.append({
                        'run': run,
                        'screen': screen['name'],
                        'mode': mode,
                        'metrics': metrics,
                        'cdp': cdp_metrics(cdp),
                    })
                print(
                    f"  run {run} {screen['name']:<10} idle {idle['fps']:5.1f} fps "
                    f"p95 {idle['p95']:6.1f}ms | scroll {scroll['fps']:5.1f} fps "
                    f"p95 {scroll['p95']:6.1f}ms | DOM {idle['domBefore']['nodes']} -> {scroll['domAfter']['nodes']}",
                    flush=True,
                )

        errors = [
            list(event) for event in cdp.events
            if len(event) > 1 and event[1] in ('exception', 'error')
        ][:8]
        return {
            'installed': installed,
            'rows': rows,
            'browserErrors': errors,
        }
    finally:
        if cdp is not None:
            try:
                cdp.sock.close()
            except OSError:
                pass
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait(timeout=5)
        shutil.rmtree(profile, ignore_errors=True)


def median(values):
    return statistics.median(values) if values else 0


def summarize(rows):
    summary = []
    seen = set()
    for row in rows:
        key = (row['screen'], row['mode'])
        if key in seen:
            continue
        seen.add(key)
        group = [item for item in rows if (item['screen'], item['mode']) == key]
        metrics = [item['metrics'] for item in group]
        summary.append({
            'screen': key[0],
            'mode': key[1],
            'runs': len(group),
            'frames': int(median([item['frames'] for item in metrics])),
            'fps': round(median([item['fps'] for item in metrics]), 1),
            'p50': round(median([item['p50'] for item in metrics]), 1),
            'p95': round(median([item['p95'] for item in metrics]), 1),
            'p99': round(median([item['p99'] for item in metrics]), 1),
            'max': round(median([item['max'] for item in metrics]), 1),
            'long33': int(median([item['long33'] for item in metrics])),
            'long50': int(median([item['long50'] for item in metrics])),
            'domBefore': int(median([item['domBefore']['nodes'] for item in metrics])),
            'domAfter': int(median([item['domAfter']['nodes'] for item in metrics])),
        })
    return summary


def print_table(payload):
    save = payload['installed']
    print()
    print('Sprite Hollow large-save performance')
    print(
        f"save: {save['count']:,} sprites ({save['active']:,} active, "
        f"{save['retired']:,} retired, {save['eggs']:,} eggs), "
        f"{save['bytes'] / 1024 / 1024:.2f} MB, seed {save['seed']}"
    )
    print(
        f"viewport: {payload['viewport']['width']}x{payload['viewport']['height']} "
        f"@ {payload['viewport']['dpr']}x, CPU throttle {payload['cpuThrottle']}x, "
        f"{payload['runs']} run(s)"
    )
    print()
    print(f"{'screen':<12} {'mode':<7} {'frames':>6} {'fps':>6} {'p50':>7} {'p95':>7} {'max':>7} {'>33ms':>6}  DOM")
    for item in payload['summary']:
        print(
            f"{item['screen']:<12} {item['mode']:<7} {item['frames']:>6} {item['fps']:>6.1f} "
            f"{item['p50']:>7.1f} {item['p95']:>7.1f} {item['max']:>7.1f} "
            f"{item['long33']:>6}  {item['domBefore']:,} -> {item['domAfter']:,}"
        )
    if any(item['frames'] < 10 for item in payload['summary']):
        print()
        print('note: fewer than 10 frames in a sample window; raise --sample-ms/--scroll-ms for steadier percentiles.')
    if payload.get('browserErrors'):
        print()
        print('Browser errors seen:')
        for event in payload['browserErrors']:
            print('  ' + ' | '.join(str(part) for part in event[:3]))


def parse_args(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('--sprites', type=int, default=3000, help='total sprites in the seeded save (default 3000)')
    parser.add_argument('--seed', type=int, default=7, help='deterministic content seed (default 7)')
    parser.add_argument('--runs', type=int, default=1, help='full reload-and-measure passes (default 1)')
    parser.add_argument('--sample-ms', type=int, default=3000, help='idle frame sample window (default 3000)')
    parser.add_argument('--scroll-ms', type=int, default=3000, help='scrolling frame sample window (default 3000)')
    parser.add_argument('--settle-ms', type=int, default=700, help='settle time after navigation (default 700)')
    parser.add_argument('--timeout', type=float, default=120, help='boot/navigation timeout in seconds (default 120)')
    parser.add_argument('--cpu-throttle', type=float, default=1, help='CDP CPU throttling rate (default 1x; use 4 for a low-end profile)')
    parser.add_argument('--width', type=int, default=390, help='viewport width (default 390)')
    parser.add_argument('--height', type=int, default=844, help='viewport height (default 844)')
    parser.add_argument('--dpr', type=float, default=2, help='device pixel ratio (default 2)')
    parser.add_argument('--browser', help='explicit Chrome/Chromium/Edge executable')
    parser.add_argument('--json', metavar='PATH', help='also write the full measurements as JSON')
    args = parser.parse_args(argv)
    if args.sprites < 100:
        parser.error('--sprites must be at least 100')
    if not 1 <= args.runs <= 5:
        parser.error('--runs must be between 1 and 5')
    if not 1 <= args.cpu_throttle <= 20:
        parser.error('--cpu-throttle must be between 1 and 20')
    if args.sample_ms < 250 or args.scroll_ms < 250:
        parser.error('sample windows must be at least 250 ms')
    return args


def main(argv=None):
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    if hasattr(sys.stderr, 'reconfigure'):
        sys.stderr.reconfigure(encoding='utf-8', errors='replace')
    args = parse_args(argv)

    browser = find_browser(args.browser)
    if not browser:
        print('FAIL no Chrome/Chromium/Edge found; set CHROME_BIN or pass --browser', file=sys.stderr)
        return 1
    if not HARNESS.is_file():
        print(f'FAIL missing harness script: {HARNESS}', file=sys.stderr)
        return 1

    httpd = Server(('127.0.0.1', 0), Handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    url = f'http://127.0.0.1:{port}{PAGE}'
    print(
        f"Measuring {args.sprites:,} sprites at {args.width}x{args.height} @{args.dpr}x, "
        f"CPU {args.cpu_throttle}x, seed {args.seed}...",
        flush=True,
    )
    try:
        measured = launch_and_measure(browser, url, args)
    except KeyboardInterrupt:
        return 130
    except Exception as err:
        print(f'FAIL {err}', file=sys.stderr)
        return 1
    finally:
        httpd.shutdown()
        httpd.server_close()

    payload = {
        'generatedAt': datetime.now(timezone.utc).isoformat(),
        'browser': browser,
        'viewport': {'width': args.width, 'height': args.height, 'dpr': args.dpr},
        'cpuThrottle': args.cpu_throttle,
        'runs': args.runs,
        'sampleMs': args.sample_ms,
        'scrollMs': args.scroll_ms,
        'installed': measured['installed'],
        'summary': summarize(measured['rows']),
        'rows': measured['rows'],
        'browserErrors': measured['browserErrors'],
    }
    print_table(payload)
    if args.json:
        path = Path(args.json)
        path.write_text(json.dumps(payload, indent=2), encoding='utf-8')
        print(f'Wrote {path}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
