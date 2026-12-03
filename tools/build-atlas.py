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
TARGETS = {
    'atlas': ROOT / 'atlas.html',
    'wiki': ROOT / 'wiki.html',
    'breeds': ROOT / 'native-breeds.html',
    'guides': ROOT / 'guides.html',
    'eggs': ROOT / 'eggs.html',
    'puffles': ROOT / 'puffles.html',
    'cosmos': ROOT / 'cosmos.html',
}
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
      /* The guide table is defined by the Wiki screen module, which boot does
         not load. Wait for it before reading WIKI_GUIDES, or the guide index is
         built from an empty table. */
      const finish = () => {
        try {
          resolve({
            atlas: typeof atlasPageHTML === 'function' ? atlasPageHTML() : '',
            wiki: typeof atlasWikiPageHTML === 'function' ? atlasWikiPageHTML() : '',
            breeds: typeof atlasNativeBreedIndexHTML === 'function' ? atlasNativeBreedIndexHTML() : '',
            guides: typeof atlasGuidesPageHTML === 'function' ? atlasGuidesPageHTML() : '',
            eggs: typeof atlasEggsPageHTML === 'function' ? atlasEggsPageHTML() : '',
            puffles: typeof atlasPufflesPageHTML === 'function' ? atlasPufflesPageHTML() : '',
            cosmos: typeof atlasCosmosPageHTML === 'function' ? atlasCosmosPageHTML() : '',
            guidePages: typeof atlasGuidePagesHTML === 'function' ? atlasGuidePagesHTML() : {},
          });
        } catch (err) {
          reject(err && err.stack ? err.stack : String(err));
        }
      };
      try {
        const ready = typeof atlasEnsureWikiGuides === 'function'
          ? atlasEnsureWikiGuides() : Promise.resolve([]);
        Promise.resolve(ready).then(finish, finish);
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
    """Boot the game, render the atlas pages, and return their HTML by name."""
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
            if not isinstance(value, dict):
                detail = response.get('exceptionDetails') or value or 'no documents returned'
                sys.exit(f'The atlas builder returned nothing usable: {detail}')
            pages = {name: value.get(name, '') for name in TARGETS}
            guide_pages = value.get('guidePages')
            if not isinstance(guide_pages, dict):
                sys.exit('The atlas builder returned no guide detail pages.')
            for name, document in guide_pages.items():
                if not re.fullmatch(r'guide-[a-z0-9-]+\.html', str(name)):
                    sys.exit('The atlas builder returned a bad guide page name: %s' % name)
                pages[name] = document
            bad = [name for name, document in pages.items()
                   if not isinstance(document, str) or not document.startswith('<!DOCTYPE html>')]
            if bad:
                sys.exit('The atlas builder did not return: %s (keys: %s)'
                         % (', '.join(bad), ', '.join(sorted(value))))
            # An empty guide table builds a valid page with no guide cards, and
            # every byte comparison would agree with it. Refuse that build.
            if 'data-guides="0"' in pages['guides']:
                sys.exit('The guide index came back empty: the Wiki guide table did not load.')
            return pages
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
    if counts:
        return (f"{counts.get('tiers', '?')} tiers · {counts.get('breeds', '?')} breeds · "
                f"{counts.get('bands', '?') if counts.get('bands') else '7'} bands · "
                f"{counts.get('mutations', '?')} mutations · {counts.get('stages', '?')} growth tiers · "
                f"{len(document.encode('utf-8')):,} bytes")
    native = re.search(r'data-native-breeds="(\d+)"', document)
    if native:
        return f"{native.group(1)} native breeds · {len(document.encode('utf-8')):,} bytes"
    return f"{len(document.encode('utf-8')):,} bytes"


def main():
    parser = argparse.ArgumentParser(description='Build atlas.html from the live game tables.')
    parser.add_argument('--check', action='store_true', help='fail if atlas.html does not match a fresh build')
    parser.add_argument('--timeout', type=float, default=180, help='seconds allowed for the browser build')
    args = parser.parse_args()

    pages = build(args.timeout)
    targets = dict(TARGETS)
    for name in pages:
        if name not in targets:
            targets[name] = ROOT / name

    if args.check:
        problems = []
        for name, target in targets.items():
            if not target.is_file():
                problems.append(f'{target.name} is missing')
                continue
            current = normalise(target.read_text(encoding='utf-8'))
            if current != normalise(pages[name]):
                problems.append(f'{target.name} is stale')
        if problems:
            sys.exit('; '.join(problems) + ': the tables changed since the pages were built.\n'
                     'Run python tools/build-atlas.py and keep the result with the change.')
        for name, target in targets.items():
            print(f'{target.name} is up to date (' + summarise(pages[name]) + ')')
        return 0

    for stale in ROOT.glob('guide-*.html'):
        if stale.name not in pages:
            stale.unlink()
    for name, target in targets.items():
        target.write_text(pages[name], encoding='utf-8', newline='\n')
        print('wrote ' + target.name + ' (' + summarise(pages[name]) + ')')
    return 0


if __name__ == '__main__':
    sys.exit(main())
