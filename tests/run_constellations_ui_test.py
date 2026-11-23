#!/usr/bin/env python
"""Collection Constellations UI regression test.

Serves the project, opens tests/constellations-ui-test.html, and waits for the
page to post its result back. The page boots the real game in a hidden frame
with a disposable save and checks the Collection strip, detail sheet routes,
atlas, Codex entry, retired claim-field cleanup, and empty/all-complete saves.

    python tests/run_constellations_ui_test.py [--port 8138] [--timeout 300]
"""

import argparse
import http.server
import json
import socketserver
import sys
import threading
import time
import webbrowser
from pathlib import Path

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')

ROOT = Path(__file__).resolve().parents[1]
RESULT = {}
DONE = threading.Event()


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_POST(self):
        if self.path != '/__report':
            self.send_response(404)
            self.end_headers()
            return
        length = int(self.headers.get('Content-Length') or 0)
        raw = self.rfile.read(length)
        try:
            RESULT.update(json.loads(raw or b'{}'))
        except Exception as exc:  # a malformed report is a failed test, not a crash
            RESULT['parseError'] = str(exc)
        DONE.set()
        self.send_response(204)
        self.end_headers()

    def log_message(self, *args):
        pass


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=8138)
    parser.add_argument("--timeout", type=float, default=300)
    args = parser.parse_args()

    with socketserver.ThreadingTCPServer(('127.0.0.1', args.port), Handler) as httpd:
        httpd.daemon_threads = True
        def serve():
            try:
                httpd.serve_forever()
            except OSError:
                pass  # the socket closes on shutdown; not a test failure

        threading.Thread(target=serve, daemon=True).start()
        url = f'http://127.0.0.1:{args.port}/tests/constellations-ui-test.html?run={int(time.time() * 1000)}'
        print(f'opening {url}')
        webbrowser.open(url)
        if not DONE.wait(args.timeout):
            print(f'FAIL could not get a result from the browser within {args.timeout:.0f}s')
            print('open the URL above yourself if no tab appeared')
            return 1

    checks = RESULT.get('checks') or []
    failed = [check for check in checks if not check.get('ok')]
    for check in checks:
        detail = check.get('detail') or ''
        print(('PASS ' if check.get('ok') else 'FAIL ') + check.get('name', '?') + (f' — {detail}' if detail else ''))
    if RESULT.get('parseError'):
        print('ERROR ' + RESULT['parseError'])
    overall = bool(RESULT.get('pass')) and bool(checks) and not failed
    print('OVERALL:', 'PASS' if overall else 'FAIL')
    return 0 if overall else 1


if __name__ == '__main__':
    sys.exit(main())
