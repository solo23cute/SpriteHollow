#!/usr/bin/env python
"""Assemble the hosting build for Freebuff Sites.

`tools/build-web.py` copies every tracked runtime file, which suits GitHub Pages
(no upload cap). Sites rejects a payload over its limit, and most of the weight
is development art a browser never opens:

  assets/lumi/kits/**        163 MiB  per-form frame sheets
  assets/lumi/<form>/**      ~48 MiB  source sheets and thumbnails
  assets/lumi/art/**        ~25 MiB  written art briefs and master sheets

The hosted tree keeps the boot bundle, the runtime data and the assets the game
actually fetches. Of the painted puffle art it keeps the elemental atlas, whose
rows every Lumi-skinned puffle draws from, and drops the contact sheet the art
tool writes. The kit sheets stay out: they are 163 MiB, and the build tells the
game so through `window.LUMI_KIT_PACK = false`, which lands those skins on the
painted family sheet instead of requesting frames that are not there. The tree
lands around 9.5 MiB, under the 10 MiB upload limit. Everything is copied rather
than linked: the deployer refuses anything that is not a plain regular file.

    python tools/build-web.py      # refresh sites/site-dist from git
    python sites/build-sites.py    # stage sites/site-publish
    # then deploy sites/deploy.json with the Sites deploy tool
"""

import gzip
import hashlib
import json
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import site_crawl  # noqa: E402 - needs ROOT on the path first
SRC = os.path.join(ROOT, 'sites', 'site-dist')
DST = os.path.join(ROOT, 'sites', 'site-publish')
ROOT_FILES = {'index.html', 'atlas.html', 'manifest.webmanifest', 'sw.js', 'icon.png'}
CSS = {'styles.css', 'styles-arcade.css', 'styles-hollow-home.css'}
SRC_KEEP_FILES = {'src/boot-detail.css', 'src/lumi-hi.js'}
# Runtime art below assets/lumi that the hosted game loads.
LUMI_RUNTIME_ART = {'assets/lumi/art/puffle-elemental-atlas.png'}
# Art-tool output a browser never opens.
LUMI_ART_SKIP = {'assets/lumi/sheet-contact.png'}
KIT_PACK_FLAG = '<script>window.LUMI_KIT_PACK=false;</script>\n'
# The deployer refuses anything above 10 MiB, and a build that only fails at the
# upload wastes a round trip. Stop at a budget that leaves room for a retry.
LIMIT = 10 * 1024 * 1024
BUDGET = int(9.6 * 1024 * 1024)


def included(rel):
    if rel in ROOT_FILES or rel in CSS or rel in SRC_KEEP_FILES:
        return True
    if rel.startswith('src/boot/'):
        return True
    if rel.startswith('src/'):
        return False
    if rel.startswith('freebuff/'):
        return True
    if rel in LUMI_ART_SKIP:
        return False
    if rel.startswith('assets/lumi/'):
        # Runtime data files live at the root of assets/lumi and the painted
        # elemental atlas below it; the sheets, kits and briefs are dev art.
        return rel in LUMI_RUNTIME_ART or '/' not in rel[len('assets/lumi/'):]
    if rel.startswith('assets/'):
        return True
    return False


def pack_boot():
    """Replace the boot bundle with a gzipped copy for the worker to hand out.

    Uploading 4.4 MiB of JavaScript is what keeps this tree against the cap; the
    worker serves the packed bytes with the gzip header, so the browser gets the
    same script and the upload (and offline cache) only carry 1.2 MiB. Only the
    packed file ships: keeping both would spend the savings twice.
    """
    source = os.path.join(DST, 'src', 'boot', 'core.min.js')
    if not os.path.isfile(source):
        sys.exit('Hosting build has no src/boot/core.min.js to pack.')
    target = source + '.gz'
    # A fixed mtime and no embedded name: the packed bytes are part of the shell
    # stamp, so a rebuild of unchanged source must not look like a new build and
    # make every player refetch the shell.
    with open(source, 'rb') as src, open(target, 'wb') as raw:
        with gzip.GzipFile(filename='', mode='wb', fileobj=raw, mtime=0, compresslevel=9) as out:
            shutil.copyfileobj(src, out)
    before = os.path.getsize(source)
    os.remove(source)
    return os.path.getsize(target) - before


def inject_host_flags():
    """Tell the runtime what art this build carries before the boot bundle runs."""
    path = os.path.join(DST, 'index.html')
    with open(path, encoding='utf-8', newline='') as fh:
        html = fh.read()
    if 'window.LUMI_KIT_PACK' in html:
        return
    marker = '<script src="src/boot/core.min.js'
    if marker not in html:
        sys.exit('index.html has no boot bundle to attach the hosted art flags to.')
    html = html.replace(marker, KIT_PACK_FLAG + marker, 1)
    with open(path, 'w', encoding='utf-8', newline='') as fh:
        fh.write(html)


def retarget_pages(served):
    """Point every absolute URL in the shipped pages at the origin this build
    serves. Until the canonical domain answers that is the platform host, so a
    crawler and a link preview both follow a URL that resolves; the source files
    keep naming the canonical origin, which site-origin.py guards."""
    canonical = site_crawl.canonical_origin(ROOT)
    if served == canonical:
        return
    for name in ('index.html', 'atlas.html'):
        path = os.path.join(DST, name)
        if not os.path.isfile(path):
            continue
        with open(path, encoding='utf-8', newline='') as fh:
            html = fh.read()
        updated = html.replace(canonical, served)
        if updated != html:
            with open(path, 'w', encoding='utf-8', newline='') as fh:
                fh.write(updated)


def stamp_build_meta(stamp):
    """Name the build inside each page: a fetch then says which publish answered,
    so a stale or half-finished deploy is visible without a header dump."""
    for name in ('index.html', 'atlas.html'):
        path = os.path.join(DST, name)
        if not os.path.isfile(path):
            continue
        with open(path, encoding='utf-8', newline='') as fh:
            html = fh.read()
        if 'name="build"' in html:
            continue
        if '<head>' not in html:
            sys.exit('%s has no <head> to name the build in.' % name)
        html = html.replace('<head>', '<head>\n<meta name="build" content="%s">' % stamp, 1)
        with open(path, 'w', encoding='utf-8', newline='') as fh:
            fh.write(html)


def version_shell_cache():
    """Bake a hash of the shell into sw.js and prove the shell exists.

    The worker names its cache after this stamp, so a new build never shares a
    cache with the previous one and nothing has to be deleted before the new one
    is complete. Hashing what the shell actually holds - not just index.html -
    means any change to a precached file, including the boot bundle, moves the
    cache with it.
    """
    path = os.path.join(DST, 'sw.js')
    with open(path, encoding='utf-8', newline='') as fh:
        text = fh.read()
    placeholder = "const CACHE_VERSION = 'dev';"
    if placeholder not in text:
        sys.exit('sw.js has no CACHE_VERSION placeholder to stamp.')
    start = text.index('const SHELL = [')
    shell = text[start:text.index('];', start)]
    files = shell.split("'")[1::2]
    missing = [item for item in files
               if not (os.path.isfile(os.path.join(DST, item))
                       or os.path.isfile(os.path.join(DST, item + '.gz')))]
    if missing:
        # An install that cannot fetch a shell file fails forever, so catch the
        # gap here rather than in every player's browser.
        sys.exit('sw.js precaches files this build does not ship: %s' % ', '.join(missing))
    digest = hashlib.sha256()
    for item in files:
        source = os.path.join(DST, item)
        if not os.path.isfile(source):
            # The boot bundle is published packed; the worker inflates it.
            source += '.gz'
        digest.update(item.encode('utf-8') + b'|')
        with open(source, 'rb') as fh:
            digest.update(hashlib.sha256(fh.read()).digest())
    stamp = digest.hexdigest()[:12]
    with open(path, 'w', encoding='utf-8', newline='') as fh:
        fh.write(text.replace(placeholder, "const CACHE_VERSION = '%s';" % stamp, 1))
    return stamp


def main():
    if not os.path.isdir(SRC):
        sys.exit('Run python tools/build-web.py first; %s is missing.' % SRC)
    if os.path.isdir(DST):
        shutil.rmtree(DST)

    count = 0
    total = 0
    for dp, dn, fn in os.walk(SRC):
        dn[:] = [d for d in dn if not d.startswith('.')]
        rel_dir = os.path.relpath(dp, SRC).replace(os.sep, '/')
        rel_dir = '' if rel_dir == '.' else rel_dir + '/'
        for name in fn:
            if name.startswith('.'):
                continue
            rel = rel_dir + name
            if not included(rel):
                continue
            target = os.path.join(DST, rel)
            os.makedirs(os.path.dirname(target), exist_ok=True)
            shutil.copy2(os.path.join(dp, name), target)
            count += 1
            total += os.path.getsize(os.path.join(dp, name))

    # Everything a crawler reads names the origin this build actually serves:
    # the pages' absolute URLs first, then robots.txt and sitemap.xml, which are
    # generated from the same origin and the pages this tree ships.
    served = site_crawl.served_origin(ROOT)
    retarget_pages(served)
    # `/atlas` is served by the hosting layer from atlas.html with a text/html
    # type. A file literally named `atlas` in the tree would win that mapping
    # and be typed as an octet stream, so the tree keeps only the .html copy.
    written = site_crawl.write(DST, served)
    count += len(written)
    total += sum(size for _, size in written)

    total += pack_boot()
    inject_host_flags()
    stamp = version_shell_cache()
    # Before the manifest digest: build.json hashes every shipped byte.
    stamp_build_meta(stamp)

    # What this build is, served by the worker at /api/version: the stamp the
    # service worker caches under, the boot bundle the document names, and the
    # app version inside the bundle. A deploy can then be asked what it is,
    # instead of inferring it from whichever file was cached last.
    with open(os.path.join(DST, 'index.html'), encoding='utf-8') as fh:
        boot = re.search(r'src/boot/core\.min\.js\?v=([0-9a-f]+)', fh.read())
    with open(os.path.join(ROOT, 'src', 'util.js'), encoding='utf-8') as fh:
        version = re.search(r"APP_VERSION\s*=\s*'([^']+)'", fh.read())
    # A hash over every shipped path and byte, build.json excluded. The stamp
    # names the shell the service worker caches; this names the whole upload, so
    # a partial deploy (some files new, some old) reports a hash no local build
    # has, and check-deploy can tell a complete publish from a half one.
    digest = hashlib.sha256()
    for walked, _, names in os.walk(DST):
        for name in names:
            if name == 'build.json':
                continue
            path = os.path.join(walked, name)
            rel = os.path.relpath(path, DST).replace(os.sep, '/')
            digest.update(rel.encode('utf-8') + b'\0')
            with open(path, 'rb') as fh:
                digest.update(hashlib.sha256(fh.read()).digest())
    info = {
        'ok': True,
        'version': version.group(1) if version else None,
        'stamp': stamp,
        'boot': boot.group(1) if boot else None,
        'manifest': digest.hexdigest()[:16],
        'files': count,
        'bytes': total,
    }
    with open(os.path.join(DST, 'build.json'), 'w', encoding='utf-8', newline='\n') as fh:
        json.dump(info, fh, indent=2)
        fh.write('\n')
    count += 1
    total += os.path.getsize(os.path.join(DST, 'build.json'))

    if total > BUDGET:
        sys.exit('Hosting build is %.2f MiB; the budget is %.1f MiB (the upload cap is %.0f MiB).'
                 % (total / 1048576, BUDGET / 1048576, LIMIT / 1048576))

    manifest = {
        'entrypoint': 'worker.js',
        'compatibilityDate': '2026-11-01',
        'modules': [{'name': 'worker.js', 'type': 'esm', 'path': './worker.js'}],
        'assetsDirectory': './site-publish',
    }
    with open(os.path.join(ROOT, 'sites', 'deploy.json'), 'w', encoding='utf-8') as fh:
        json.dump(manifest, fh, indent=2)
        fh.write('\n')

    print('Hosting build: %d files, %.2f MiB at %s (%.2f MiB left of the %.1f MiB budget)'
          % (count, total / 1048576, DST, (BUDGET - total) / 1048576, BUDGET / 1048576))
    return 0


if __name__ == '__main__':
    sys.exit(main())
