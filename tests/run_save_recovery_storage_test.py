#!/usr/bin/env python
"""Boot-time recovery regression for blocked browser storage.

The browser is started with local storage disabled. The page must not treat
the missing save as an empty game and start a fresh Hollow; it must show the
Hollow Health recovery screen, keep automatic writes locked, and offer only
Retry until storage access returns.

    python tests/run_save_recovery_storage_test.py
    python tests/run_save_recovery_storage_test.py --timeout 90
    CHROME_BIN="/path/to/chrome" python tests/run_save_recovery_storage_test.py
"""

import argparse
import socketserver
import subprocess
import sys
import tempfile
import threading

from run_page_test import Handler, find_browser, report_from_dom

PAGE = '/tests/save-recovery-storage-test.html'


def main():
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    if hasattr(sys.stderr, 'reconfigure'):
        sys.stderr.reconfigure(encoding='utf-8', errors='replace')
    parser = argparse.ArgumentParser()
    parser.add_argument('--timeout', type=float, default=90)
    args = parser.parse_args()

    browser = find_browser()
    if not browser:
        print('FAIL no Chrome/Chromium/Edge found; set CHROME_BIN to run the storage recovery test', file=sys.stderr)
        return 1

    with socketserver.ThreadingTCPServer(('127.0.0.1', 0), Handler) as httpd:
        port = httpd.server_address[1]
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{port}{PAGE}'
        with tempfile.TemporaryDirectory(prefix='sprite-hollow-storage-recovery-', ignore_cleanup_errors=True) as profile:
            command = [
                browser,
                '--headless=new',
                '--disable-gpu',
                '--disable-dev-shm-usage',
                '--disable-background-timer-throttling',
                '--disable-renderer-backgrounding',
                '--disable-local-storage',
                '--no-first-run',
                '--no-default-browser-check',
                '--mute-audio',
                '--hide-scrollbars',
                '--no-sandbox',
                '--window-size=1280,1000',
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
                print(f'FAIL storage recovery test did not finish within {args.timeout:.0f}s', file=sys.stderr)
                return 1
        httpd.shutdown()

    result = report_from_dom(proc.stdout or '')
    if not result:
        print('FAIL storage recovery test produced no result', file=sys.stderr)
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
