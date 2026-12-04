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
ROOT_FILES = {'index.html', 'atlas.html', 'wiki.html', 'native-breeds.html',
              'guides.html', 'eggs.html', 'puffles.html', 'cosmos.html',
              'codex.html', 'hollowdex.html', 'manifest.webmanifest', 'sw.js', 'icon.png', 'favicon.ico'}
PAGE_FILES = ('index.html', 'atlas.html', 'wiki.html', 'native-breeds.html',
             'guides.html', 'eggs.html', 'puffles.html', 'cosmos.html', 'codex.html', 'hollowdex.html')
CSS = {'styles.css', 'styles-arcade.css', 'styles-hollow-home.css', 'styles-spirit-ui.css', 'styles-kingdom.css'}
SRC_KEEP_FILES = {'src/boot-detail.css', 'src/lumi-hi.js', 'src/codex-breeds.js',
                  # The Hollowdex and Everything Vault draw their puffles with the
                  # game's own renderer, packaged for them by
                  # tools/build-native-portrait.py.
                  'src/native-portrait.min.js',
                  # The shared red/purple wiki skin and its motion script.
                  'src/pulse-theme.css', 'src/pulse-ui.js'}
# Runtime art below assets/lumi that the hosted game loads.
LUMI_RUNTIME_ART = {'assets/lumi/art/puffle-elemental-atlas.png'}
# Art-tool output a browser never opens. `preview.png` is the packer's contact
# preview; the game loads the atlas and per-form art, never this sheet.
LUMI_ART_SKIP = {'assets/lumi/sheet-contact.png', 'assets/lumi/preview.png'}
# Source art the runtime never requests either. The title screen loads the icon
# sheet (void-crystal-icons.svg); these painted sheets are the masters it was
# cut from, and together they cost 0.9 MiB of the upload budget. The preview page
# beside them exists only to look at those masters, so it stays out with them.
DEV_ART_SKIP = {'assets/void-crystal/void-crystal-sheet-1024.png',
                'assets/void-crystal/void-crystal-sheet-2048.png',
                'assets/void-crystal/preview.html'}
KIT_PACK_FLAG = '<script>window.LUMI_KIT_PACK=false;</script>\n'
# The deployer refuses anything above 10 MiB, and a build that only fails at the
# upload wastes a round trip. Stop at a budget that leaves room for a retry.
LIMIT = 10 * 1024 * 1024
BUDGET = int(9.6 * 1024 * 1024)


def included(rel):
    if rel in ROOT_FILES or rel in CSS or rel in SRC_KEEP_FILES:
        return True
    if re.fullmatch(r'guide-[a-z0-9-]+\.html', rel):
        return True
    if rel.startswith('src/boot/'):
        return True
    if rel.startswith('src/'):
        return False
    if rel.startswith('freebuff/'):
        return True
    if rel in LUMI_ART_SKIP or rel in DEV_ART_SKIP:
        return False
    if rel.startswith('assets/lumi/'):
        # Runtime data files live at the root of assets/lumi and the painted
        # elemental atlas below it; the sheets, kits and briefs are dev art.
        return rel in LUMI_RUNTIME_ART or '/' not in rel[len('assets/lumi/'):]
    if rel.startswith('assets/'):
        return True
    return False


try:
    # Zopfli is the same gzip format packed about 4% tighter than zlib, which is
    # a full build's headroom under the boot ceiling. The fallback keeps the
    # build working on an interpreter without the wheel installed.
    import zopfli.gzip as zopfli_gzip  # type: ignore[import-not-found]
except ImportError:  # pragma: no cover - plain gzip is heavier, not wrong
    zopfli_gzip = None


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
    with open(source, 'rb') as src:
        data = src.read()
    # A fixed mtime and no embedded name: the packed bytes are part of the shell
    # stamp, so a rebuild of unchanged source must not look like a new build and
    # make every player refetch the shell.
    packed = zopfli_gzip.compress(data) if zopfli_gzip is not None else gzip.compress(data, 9, mtime=0)
    with open(target, 'wb') as raw:
        raw.write(packed)
    before = len(data)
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


def page_files():
    """Every HTML page this build stamps, including generated guide pages."""
    names = list(PAGE_FILES)
    names += sorted(name for name in os.listdir(DST)
                    if re.fullmatch(r'guide-[a-z0-9-]+\.html', name))
    return names


def retarget_pages(served, canonical):
    """Point every absolute URL in the shipped pages at the origin this build
    serves. Until the canonical domain answers that is the platform host, so a
    crawler and a link preview both follow a URL that resolves; the source files
    keep naming the canonical origin, which site-origin.py guards."""
    if served == canonical:
        return
    for name in page_files():
        path = os.path.join(DST, name)
        if not os.path.isfile(path):
            continue
        with open(path, encoding='utf-8', newline='') as fh:
            html = fh.read()
        updated = html.replace(canonical, served)
        if updated != html:
            with open(path, 'w', encoding='utf-8', newline='') as fh:
                fh.write(updated)


TIER_ALT = ('A blue Sprite Hollow puffle beside the rarity arc: '
            'a seven-rung ladder climbing from common to legendary.')
TIER_ROW = re.compile(r'<tr id="tier-([^"]+)"[^>]*>(.*?)</tr>', re.S)
TIER_PAGE = (
    '<!doctype html>\n<html lang="en">\n<head>\n'
    '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
    '<title>@@NAME@@ rarity tier - Sprite Hollow atlas</title>\n'
    '<meta name="description" content="@@DESC@@">\n'
    '<link rel="canonical" href="@@ORIGIN@@/atlas-@@KEY@@">\n'
    '<meta property="og:type" content="article">\n'
    '<meta property="og:site_name" content="Sprite Hollow">\n'
    '<meta property="og:url" content="@@ORIGIN@@/atlas-@@KEY@@">\n'
    '<meta property="og:title" content="@@NAME@@ rarity tier - Sprite Hollow atlas">\n'
    '<meta property="og:description" content="@@DESC@@">\n'
    '<meta property="og:image" content="@@ORIGIN@@/assets/brand/atlas-card-1200x630.png">\n'
    '<meta property="og:image:width" content="1200">\n'
    '<meta property="og:image:height" content="630">\n'
    '<meta property="og:image:alt" content="@@ALT@@">\n'
    '<meta name="twitter:card" content="summary_large_image">\n'
    '<meta name="twitter:title" content="@@NAME@@ rarity tier - Sprite Hollow atlas">\n'
    '<meta name="twitter:description" content="@@DESC@@">\n'
    '<meta name="twitter:image" content="@@ORIGIN@@/assets/brand/atlas-card-1200x630.png">\n'
    '<meta name="twitter:image:alt" content="@@ALT@@">\n'
    '<script type="application/ld+json">@@JSONLD@@</script>\n'
    '<style>body{margin:0 auto;padding:24px;max-width:46rem;font:16px/1.55 system-ui,sans-serif;'
    'color-scheme:light dark}a{color:inherit;font-weight:600}code{opacity:.7}'
    'dt{font-weight:600;margin-top:.8rem}dd{margin:.2rem 0 0}.rung,.code{opacity:.6}</style>\n'
    '</head>\n<body>\n'
    '<header><a href="/">Sprite Hollow</a> · <a href="/atlas">Rarity atlas</a></header>\n'
    '<main>\n<p class="rung">Rung @@N@@ of @@TOTAL@@</p>\n'
    '<h1>@@ICON@@ @@NAME@@ @@STARS@@</h1>\n<p class="code"><code>@@KEY@@</code></p>\n'
    '<dl><dt>Tier egg</dt><dd>@@PRICE@@</dd><dt>Egg band</dt><dd>@@BAND@@</dd></dl>\n'
    '<h2>Breeds that hatch on this rung</h2>\n@@BREEDS@@\n</main>\n'
    '<footer><p><a href="/atlas">Back to the full rarity ladder</a></p></footer>\n'
    '</body>\n</html>\n'
)


def plain(markup):
    """Text of a small HTML fragment, for titles and descriptions."""
    return ' '.join(re.sub(r'<[^>]+>', ' ', markup).split())


def tier_description(name, breed_count, price_text, has_price, band_text, has_band):
    """One grammatical sentence for the head and structured data.

    Most rungs above the seven hatchable bands have no band at all. The old
    template pasted the fallback "No egg band on this rung" into the slot for a
    band name, which read "... its No egg band on this rung egg band". Build
    each clause from what the rung actually has instead.
    """
    if breed_count == 0:
        subject = 'The %s rarity tier' % name
    elif breed_count == 1:
        subject = 'The %s puffle breed' % name
    else:
        subject = 'All %s puffle breeds' % name
    if has_price and has_band:
        return ('%s and the %s tier egg. Hatches from the %s egg band in Sprite Hollow.'
                % (subject, price_text, band_text))
    if has_price:
        return ('%s and the %s tier egg. No egg band applies to this rung in Sprite Hollow.'
                % (subject, price_text))
    if has_band:
        return ('%s. No tier egg is assigned to this rung; it hatches from the %s egg band in Sprite Hollow.'
                % (subject, band_text))
    return ('%s. No tier egg or egg band is assigned to this rung in Sprite Hollow.' % subject)


def tier_pages(atlas_path, origin):
    """One crawlable page per rarity rung, plus a link to it from the atlas.

    The atlas table carries every rung, so a crawler that only finds `/atlas`
    has one long page for the whole breed list. Each row becomes a page of its
    own (atlas-<key>.html -> /atlas-<key>) with that rung's breeds, price and
    egg band, and the tier name in the atlas links to it. The pages are written
    before site_crawl.write(), so the sitemap lists them from the same walk.
    """
    with open(atlas_path, encoding='utf-8', newline='') as fh:
        atlas = fh.read()
    rows = TIER_ROW.findall(atlas)
    for position, (key, row) in enumerate(rows, 1):
        tier_cell = re.search(r'<td><span class="icon">(.*?)</td>', row, re.S)
        cell = tier_cell.group(1) if tier_cell else ''
        name_match = re.search(r'<b>(.*?)</b>', cell)
        icon_match = re.search(r'<span class="icon">(.*?)</span>', cell)
        name = plain(name_match.group(1)) if name_match else key.replace('-', ' ').title()
        stars = re.search(r'<span class="stars"[^>]*>.*?</span>', cell, re.S)
        price = re.search(r'<td class="price"[^>]*>(.*?)</td>', row, re.S)
        band = re.search(r'<td><a href="#band-[^"]+">(.*?)</a>(.*?)</td>', row, re.S)
        breeds = re.search(r'<td class="breeds">(.*?)</td>', row, re.S)
        breed_names = [plain(item) for item in re.findall(r'<span>(.*?)</span>', breeds.group(1), re.S)] \
            if breeds else []
        price_text = plain(price.group(1)) if price else 'No tier egg on this rung yet'
        band_text = (' '.join(filter(None, (plain(band.group(1)), plain(band.group(2)))))
                     if band else 'No egg band on this rung')
        breed_html = ('<ul>\n' + '\n'.join('  <li>%s</li>' % item for item in breed_names) + '\n</ul>') \
            if breed_names else '<p>No breed sits on this rung yet.</p>'
        has_price = bool(price_text) and price_text != 'No tier egg on this rung yet'
        has_band = bool(band_text) and band_text != 'No egg band on this rung'
        description = tier_description(name, len(breed_names), price_text,
                                       has_price, band_text, has_band)
        page_url = site_crawl.page_loc(origin, 'atlas-%s.html' % key)
        structured = {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            'name': '%s rarity tier' % name,
            'description': description,
            'url': page_url,
            'isPartOf': {
                '@type': 'WebPage',
                'name': 'Sprite Hollow - Rarity Atlas',
                'url': origin + '/atlas',
            },
            'breadcrumb': {
                '@type': 'BreadcrumbList',
                'itemListElement': [
                    {'@type': 'ListItem', 'position': 1, 'name': 'Sprite Hollow', 'item': origin + '/'},
                    {'@type': 'ListItem', 'position': 2, 'name': 'Rarity Atlas', 'item': origin + '/atlas'},
                    {'@type': 'ListItem', 'position': 3, 'name': '%s tier' % name, 'item': page_url},
                ],
            },
            'primaryImageOfPage': {
                '@type': 'ImageObject',
                'url': origin + '/assets/brand/atlas-card-1200x630.png',
                'width': 1200,
                'height': 630,
            },
        }
        jsonld = json.dumps(structured, ensure_ascii=False).replace('</', '<\\/')
        page = (TIER_PAGE
                .replace('@@DESC@@', description.replace('"', '&quot;'))
                .replace('@@NAME@@', name)
                .replace('@@KEY@@', key)
                .replace('@@ORIGIN@@', origin)
                .replace('@@ALT@@', TIER_ALT)
                .replace('@@ICON@@', plain(icon_match.group(1)) if icon_match else '')
                .replace('@@STARS@@', stars.group(0) if stars else '')
                .replace('@@N@@', str(position))
                .replace('@@TOTAL@@', str(len(rows)))
                .replace('@@PRICE@@', price_text)
                .replace('@@BAND@@', band_text)
                .replace('@@BREEDS@@', breed_html)
                .replace('@@JSONLD@@', jsonld))
        with open(os.path.join(DST, 'atlas-%s.html' % key), 'w', encoding='utf-8', newline='') as fh:
            fh.write(page)

    # The tier name itself becomes the link, so the atlas still reads as one
    # table while every rung has a crawlable address.
    for key, _ in rows:
        atlas = re.sub(r'(<tr id="tier-%s"[^>]*>.*?)(<b>[^<]+</b>)' % re.escape(key),
                       r'\1<a class="tier-page" href="/atlas-%s">\2</a>' % key,
                       atlas, count=1, flags=re.S)
    with open(atlas_path, 'w', encoding='utf-8', newline='') as fh:
        fh.write(atlas)
    return len(rows)


def stamp_build_meta(stamp):
    """Name the build inside each page: a fetch then says which publish answered,
    so a stale or half-finished deploy is visible without a header dump."""
    for name in page_files():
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
            source = os.path.join(dp, name)
            if rel in CSS:
                # Comments are for maintainers, not players. Stripping them
                # from the hosted copy is the cheapest headroom the upload
                # budget has: the source keeps every note.
                with open(source, encoding='utf-8', newline='') as fh:
                    css = re.sub(r'/\*[\s\S]*?\*/', '', fh.read())
                with open(target, 'w', encoding='utf-8', newline='') as fh:
                    fh.write(css)
            else:
                shutil.copy2(source, target)
            count += 1
            total += os.path.getsize(target)

    # Everything a crawler reads names the origin this build actually serves:
    # the pages' absolute URLs first, then robots.txt and sitemap.xml, which are
    # generated from the same origin and the pages this tree ships.
    site = site_crawl.site_state(ROOT)
    served = site.served
    retarget_pages(served, site.canonical)
    # `/atlas` is served by the hosting layer from atlas.html with a text/html
    # type. A file literally named `atlas` in the tree would win that mapping
    # and be typed as an octet stream, so the tree keeps only the .html copy.
    tier_pages(os.path.join(DST, 'atlas.html'), served)
    for name in os.listdir(DST):
        if name.startswith('atlas-') and name.endswith('.html'):
            count += 1
            total += os.path.getsize(os.path.join(DST, name))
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
