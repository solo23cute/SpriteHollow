#!/usr/bin/env python
"""Sprite loader test.

Drops tests/fixtures/broken_definition.json into assets/ and lists it in
assets/sprite_hollow_index.json, then serves the project and opens the test
page. The page runs the real loader, posts its result back to /__report, and
this script asserts that the broken file was rejected. The index and assets/
are restored afterwards, whatever the outcome.

    python tests/run_sprite_loader_test.py [--port 8131] [--timeout 120]
"""

import argparse
import http.server
import json
import shutil
import socketserver
import sys
import threading
import time
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / 'tests' / 'fixtures' / 'broken_definition.json'
TARGET = ROOT / 'assets' / 'sprite_hollow_broken_definition.json'
INDEX = ROOT / 'assets' / 'sprite_hollow_index.json'
ENTRY = 'assets/sprite_hollow_broken_definition.json'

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

    def end_headers(self):
        # The sources under test change between runs; a cached copy would
        # let the browser report the previous build as the current one.
        self.send_header('Cache-Control', 'no-store, max-age=0')
        super().end_headers()

    def log_message(self, *args):
        pass


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=8131)
    parser.add_argument('--timeout', type=float, default=120)
    args = parser.parse_args()

    original_index = INDEX.read_bytes()
    shutil.copyfile(FIXTURE, TARGET)
    try:
        data = json.loads(original_index)
        species = data.setdefault('species', [])
        if ENTRY not in species:
            species.append(ENTRY)
        INDEX.write_text(json.dumps(data, indent=2) + '\n', encoding='utf-8')

        # One thread per request: the loader fetches sheets in parallel, and a
        # single-threaded server refuses the second connection under gate load.
        with socketserver.ThreadingTCPServer(('127.0.0.1', args.port), Handler) as httpd:
            httpd.daemon_threads = True
            def serve():
                try:
                    httpd.serve_forever()
                except OSError:
                    pass  # the socket closes on shutdown; not a test failure

            threading.Thread(target=serve, daemon=True).start()
            # A stamped URL: an already-open tab on the plain URL is reused
            # without reloading, and would report the previous build.
            url = (f'http://127.0.0.1:{args.port}/tests/sprite-loader-test.html'
                   f'?run={int(time.time() * 1000)}')
            print(f'broken species file dropped at {TARGET.relative_to(ROOT)}')
            print(f'opening {url}')
            webbrowser.open(url)
            if not DONE.wait(args.timeout):
                print(f'FAIL could not get a result from the browser within {args.timeout:.0f}s')
                print('open the URL above yourself if no tab appeared')
                return 1
    finally:
        INDEX.write_bytes(original_index)
        if TARGET.exists():
            TARGET.unlink()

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
