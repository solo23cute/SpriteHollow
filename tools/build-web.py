#!/usr/bin/env python
"""Assemble the playable web build into sites/site-dist.

Only tracked runtime files are copied, so local test captures, release APKs,
the ignored 512px sprite pack and QA artifacts never reach hosting. The output
is intentionally disposable: regenerate it after any web-source change.

    python tools/build-web.py
"""

import hashlib
import re
import shutil
import subprocess
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'sites' / 'site-dist'
RUNTIME = [
    'index.html',
    'atlas.html',
    'wiki.html',
    'native-breeds.html',
    'guides.html',
    'eggs.html',
    'puffles.html',
    'cosmos.html',
    'codex.html',
    'hollowdex.html',
    *[path.name for path in ROOT.glob('guide-*.html')],
    'styles.css',
    'styles-arcade.css',
    'styles-hollow-home.css',
    'styles-spirit-ui.css',
    'styles-kingdom.css',
    'manifest.webmanifest',
    'sw.js',
    'icon.png',
    'favicon.ico',
    'src',
    'assets',
    'freebuff',
]
# Build metadata for the brand audit: hashes, the derived palette, and the icon
# release ledger. A browser never asks for them, so they are not published.
SKIP = {
    'assets/brand/manifest.json',
    'assets/brand/palette.json',
    'assets/brand/release.json',
}
ASSET_LIMIT = 1000
BYTE_LIMIT = 10 * 1024 * 1024


def tracked_runtime_files():
    listing = subprocess.run(
        ['git', 'ls-files', '-z', '--', *RUNTIME],
        cwd=ROOT,
        check=True,
        capture_output=True,
    ).stdout
    files = [name for name in listing.decode('utf-8').split('\0') if name and name not in SKIP]
    # The pages tools/build-atlas.py writes ship whether or not this worktree
    # has staged them yet: the hosting build must carry every page it links.
    for name in RUNTIME:
        if (ROOT / name).is_file() and name not in files and name not in SKIP:
            files.append(name)
    return files


def main():
    files = tracked_runtime_files()
    if not files:
        sys.exit('No tracked web files found; run this from the repository.')

    DIST.mkdir(parents=True, exist_ok=True)
    # Keep the disposable checkout's .git so a rebuild can be pushed as an
    # incremental update instead of re-uploading every art file.
    for child in DIST.iterdir():
        if child.name == '.git':
            continue
        if child.is_dir():
            shutil.rmtree(child)
        else:
            child.unlink()
    total = 0
    for rel in files:
        source = ROOT / rel
        target = DIST / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target)
        total += source.stat().st_size

    # robots.txt and sitemap.xml belong only to the worker-hosted tree
    # (sites/build-sites.py). This tree is the manual GitHub Pages fallback and
    # its public origin and subpath are not known here, so a generated sitemap
    # would publish absolute URLs naming a different host than the one serving
    # the files. GitHub Pages does map /atlas to atlas.html, so extensionless
    # support is not the reason to leave the crawl files out - the unknown
    # origin is.

    # The optional 512px pack is a local, gitignored build product. Pin the
    # hosted runtime to the committed kit sheets exactly as the APK does, so a
    # desktop viewport never asks for a file that was not published.
    core = DIST / 'src' / 'boot' / 'core.min.js'
    bundle = core.read_text(encoding='utf-8')
    if bundle.count('window.LUMI_HI_SLOTS=') != 1:
        sys.exit('Expected one LUMI_HI_SLOTS assignment in the boot bundle.')
    bundle = re.sub(r'window\.LUMI_HI_SLOTS=\[[^\]]*\];', 'window.LUMI_HI_SLOTS=[];', bundle, count=1)
    core.write_text(bundle, encoding='utf-8', newline='\n')
    # boot-bundle stamped the URL before this rewrite. Re-stamp it: a boot URL
    # is immutable for a year and is what the service worker caches, so the hash
    # in index.html has to name the bytes that actually ship, not the ones that
    # existed a rewrite ago.
    boot_hash = hashlib.sha256(core.read_bytes()).hexdigest()[:10]
    index = DIST / 'index.html'
    html, stamped = re.subn(r'(src/boot/core\.min\.js\?v=)[0-9a-f]+', r'\g<1>' + boot_hash,
                            index.read_text(encoding='utf-8'), count=1)
    if stamped != 1:
        sys.exit('Expected one hashed boot URL in index.html.')
    index.write_text(html, encoding='utf-8', newline='\n')
    (DIST / 'src' / 'lumi-hi.js').write_text(
        'window.LUMI_HI_SLOTS = [];\n', encoding='utf-8', newline='\n')

    # GitHub Pages otherwise runs Jekyll over the 248 MiB art tree.
    (DIST / '.nojekyll').write_text('', encoding='utf-8')

    if len(files) > ASSET_LIMIT:
        sys.exit('Web build has %d files; hosting allows %d.' % (len(files), ASSET_LIMIT))
    oversized = [rel for rel in files if (DIST / rel).stat().st_size > BYTE_LIMIT]
    if oversized:
        sys.exit('Web build has files over 10 MiB: %s' % ', '.join(oversized))

    print('Web build: %d files, %.2f MiB at %s' % (len(files), total / 1048576, DIST))
    return 0


if __name__ == '__main__':
    sys.exit(main())
