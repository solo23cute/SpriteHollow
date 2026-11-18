#!/usr/bin/env python
"""Content integrity audit.

Boots the real game in headless Chrome (or Edge), runs
tests/content-audit.test.js inside that page, and checks evolution roots, eggs,
chains, Titan names, gene keys, and weather references. No server needs to be
running first.

    python tests/run_content_audit.py
    python tests/run_content_audit.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_content_audit.py

The runner exits non-zero on any failed check, missing content table, or
missing browser. It is a standalone local/CI check; the Android build scripts
no longer assume this untracked runner is present.
"""

import argparse
import base64
import html
import http.server
import json
import os
import re
import shutil
import socketserver
import subprocess
import sys
import tempfile
import threading
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = '/tests/content-audit-test.html'


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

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


def report_from_dom(dom):
    match = re.search(r'data-result-b64="([A-Za-z0-9+/=]+)"', dom)
    if not match:
        return None
    try:
        return json.loads(base64.b64decode(html.unescape(match.group(1))).decode('utf-8'))
    except Exception:
        return None


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--timeout', type=float, default=90)
    args = parser.parse_args()

    browser = find_browser()
    if not browser:
        print('FAIL no Chrome/Chromium/Edge found; set CHROME_BIN to run the content audit', file=sys.stderr)
        return 1

    with socketserver.ThreadingTCPServer(('127.0.0.1', 0), Handler) as httpd:
        port = httpd.server_address[1]
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()
        url = f'http://127.0.0.1:{port}{PAGE}'
        with tempfile.TemporaryDirectory(prefix='sprite-hollow-audit-', ignore_cleanup_errors=True) as profile:
            command = [
                browser,
                '--headless=new',
                '--disable-gpu',
                '--disable-dev-shm-usage',
                '--no-first-run',
                '--no-default-browser-check',
                '--mute-audio',
                '--hide-scrollbars',
                '--no-sandbox',
                f'--user-data-dir={profile}',
                '--virtual-time-budget=30000',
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
                print(f'FAIL content audit did not finish within {args.timeout:.0f}s', file=sys.stderr)
                return 1
        httpd.shutdown()

    result = report_from_dom(proc.stdout or '')
    if not result:
        print('FAIL content audit produced no result', file=sys.stderr)
        if proc.stderr:
            print(proc.stderr[-3000:], file=sys.stderr)
        if proc.stdout:
            print(proc.stdout[-3000:], file=sys.stderr)
        return 1

    checks = result.get('checks') or []
    failed = [check for check in checks if not check.get('ok')]
    for check in checks:
        detail = check.get('detail') or ''
        print(('PASS ' if check.get('ok') else 'FAIL ') + check.get('name', '?') + (f' - {detail}' if detail else ''))
    overall = bool(result.get('pass')) and bool(checks) and not failed
    print('OVERALL:', 'PASS' if overall else 'FAIL')
    return 0 if overall else 1


if __name__ == '__main__':
    sys.exit(main())
