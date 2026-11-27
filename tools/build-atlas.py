#!/usr/bin/env python3
"""Write atlas.html from the game's own tables.

``src/atlas-page.js`` renders the page from the registries the game ships — the
rarity ladder, the breed table, the tier egg shelf, the egg bands, the mutation
table and the growth ladder. This tool boots the real game in headless Chrome,
evaluates that function and writes the result, so the published atlas is the
game's own data rendered once. There is no second copy that can fall behind.

    python tools/build-atlas.py            # write atlas.html
    python tools/build-atlas.py --check    # fail when atlas.html is stale

The ``atlas_page`` suite repeats the build inside the gate and compares it with
the committed file, so editing a table and forgetting this command fails the
build instead of publishing a page that disagrees with the game.
"""

from __future__ import annotations

import argparse
import re
import sys
import tempfile
import threading
import time
from pathlib import Path
from socketserver import ThreadingTCPServer

ROOT = Path(__file__).resolve().parent.parent
TARGET = ROOT / 'atlas.html'
sys.path.insert(0, str(ROOT / 'tests'))

import run_page_test as harness  # noqa: E402  (shared browser machinery)

# The page loads the builder itself rather than the boot bundle: the function is
# a build tool, and keeping it out of the bundle keeps the shipped game bytes
# untouched. Same file the suite loads, so both build the same document.
BUILD_EXPRESSION = """new Promise((resolve, reject) => {
  const load = (attempt) => {
    const tag = document.createElement('script');
    tag.src = '/src/atlas-page.js?build=' + attempt;
    tag.onload = () => {
      try {
        resolve(typeof atlasPageHTML === 'function' ? atlasPageHTML() : 'MISSING atlasPageHTML');
      } catch (err) {
        reject(err && err.stack ? err.stack : String(err));
      }
    };
    tag.onerror = () => {
      if (attempt < 3) { setTimeout(() => load(attempt + 1), 150); return; }
      reject('could not load src/atlas-page.js');
    };
    document.body.appendChild(tag);
  };
  load(1);
})"""


def normalise(text):
    return text.replace('\r\n', '\n').replace('\r', '\n')


def build(timeout=180):
    """Boot the game, render the atlas in the page, and return the HTML."""
    browser = harness.find_browser()
    if not browser:
        sys.exit('No Chrome/Chromium/Edge found; set CHROME_BIN to build the atlas.')

    server = ThreadingTCPServer(('127.0.0.1', 0), harness.Handler)
    port = server.server_address[1]
    threading.Thread(target=server.serve_forever, daemon=True).start()

    with tempfile.TemporaryDirectory(prefix='sprite-hollow-atlas-', ignore_cleanup_errors=True) as profile:
        command = [
            browser, '--headless=new', '--disable-gpu', '--disable-dev-shm-usage',
            '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
            '--no-first-run', '--no-default-browser-check', '--mute-audio',
            '--hide-scrollbars', '--no-sandbox', '--window-size=1280,1000',
            f'--user-data-dir={profile}', '--remote-debugging-port=0', 'about:blank',
        ]
        proc = harness.subprocess.Popen(command, stdout=harness.subprocess.DEVNULL, stderr=harness.subprocess.DEVNULL)
        client = None
        deadline = time.time() + timeout
        try:
            devtools = harness._devtools_port(profile, min(deadline, time.time() + 30))
            if devtools is None:
                sys.exit('The browser did not open a DevTools port.')
            socket_url = harness._page_socket_url(devtools, min(deadline, time.time() + 30))
            if socket_url is None:
                sys.exit('The browser exposed no page target.')
            client = harness.DevToolsSocket(socket_url)
            client.call('Page.enable')
            client.call('Page.navigate', {'url': f'http://127.0.0.1:{port}/index.html'})
            while time.time() < deadline:
                ready = client.call('Runtime.evaluate', {
                    'expression': "document.readyState === 'complete' && typeof App !== 'undefined'",
                    'returnByValue': True,
                })
                if (ready.get('result') or {}).get('value') is True:
                    break
                time.sleep(0.25)
            else:
                sys.exit('The game did not finish booting in time.')
            response = client.call('Runtime.evaluate', {
                'expression': BUILD_EXPRESSION,
                'awaitPromise': True,
                'returnByValue': True,
            }, timeout=timeout)
            value = (response.get('result') or {}).get('value')
            if not isinstance(value, str) or not value.startswith('<!DOCTYPE html>'):
                detail = response.get('exceptionDetails') or value or 'no document returned'
                sys.exit(f'The atlas builder returned nothing usable: {detail}')
            return value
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
            except harness.subprocess.TimeoutExpired:
                pass
            server.shutdown()


def summarise(document):
    counts = dict(re.findall(r'data-atlas-([a-z]+)="(\d+)"', document))
    return (f"{counts.get('tiers', '?')} tiers · {counts.get('breeds', '?')} breeds · "
            f"{counts.get('bands', '?') if counts.get('bands') else '7'} bands · "
            f"{counts.get('mutations', '?')} mutations · {counts.get('stages', '?')} growth tiers · "
            f"{len(document.encode('utf-8')):,} bytes")


def main():
    parser = argparse.ArgumentParser(description='Build atlas.html from the live game tables.')
    parser.add_argument('--check', action='store_true', help='fail if atlas.html does not match a fresh build')
    parser.add_argument('--timeout', type=float, default=180, help='seconds allowed for the browser build')
    args = parser.parse_args()

    document = build(args.timeout)
    if 'MISSING atlasPageHTML' in document:
        sys.exit('src/atlas-page.js loaded but did not define atlasPageHTML.')

    if args.check:
        if not TARGET.is_file():
            sys.exit('atlas.html is missing; run python tools/build-atlas.py')
        current = normalise(TARGET.read_text(encoding='utf-8'))
        if current != normalise(document):
            sys.exit('atlas.html is stale: the tables changed since it was built.\n'
                     'Run python tools/build-atlas.py and keep the result with the change.')
        print('atlas.html is up to date (' + summarise(document) + ')')
        return 0

    TARGET.write_text(document, encoding='utf-8', newline='\n')
    print('wrote atlas.html (' + summarise(document) + ')')
    return 0


if __name__ == '__main__':
    sys.exit(main())
