#!/usr/bin/env python
"""Grade the staged hosting build as one search-facing page set.

The origin lives in site.json, and four different artifacts restate it: the
page head (canonical, og:*, twitter:*), robots.txt, sitemap.xml, and the
worker's CANONICAL_HOST. Nothing checked them against each other before, and
the live production deploy proved what that costs: a build stamped with the
platform hostname shipped a canonical, sitemap and share card pointing at a
domain this game does not serve.

This reads sites/site-publish, the tree `sites/build-sites.py` stages and
`sites/deploy.json` uploads, so a deploy cannot carry a second origin or
advertise a page it does not ship.

    python tests/run_site_build_seo_test.py
    python tools/gate.py --only site_build_seo
"""

import json
import os
import re
import shutil
import sys
import tempfile
from urllib.parse import unquote, urlsplit

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import site_crawl  # noqa: E402 - the page -> URL rule lives in one place

PUBLISH = os.path.join(ROOT, 'sites', 'site-publish')
CONFIG = os.path.join(ROOT, 'site.json')
WORKER = os.path.join(ROOT, 'sites', 'worker.js')
PAGES = ('index.html', 'atlas.html', 'wiki.html', 'native-breeds.html')
CARRIERS = ('index.html', 'atlas.html', 'wiki.html', 'native-breeds.html',
            'robots.txt', 'sitemap.xml', 'manifest.webmanifest')
# Vocabulary namespaces and protocol documents: they are not page homes, so a
# build naming them is not claiming a second origin.
REFERENCE_HOSTS = {'schema.org', 'www.w3.org', 'www.sitemaps.org'}

checks = []


def check(name, ok, detail=''):
    checks.append((name, bool(ok), str(detail)))


def read(rel):
    path = rel if os.path.isabs(rel) else os.path.join(PUBLISH, rel)
    try:
        with open(path, encoding='utf-8') as handle:
            return handle.read()
    except OSError:
        return ''


def plain(markup):
    """Collapse a page fragment to the text a reader sees."""
    return ' '.join(re.sub(r'<[^>]+>', ' ', markup).split())


def meta(html, key):
    """One meta value by name/property, whatever order its attributes are in."""
    for tag in re.findall(r'<meta\b[^>]*>', html, re.I):
        if '"%s"' % key in tag or "'%s'" % key in tag:
            found = re.search(r'content=["\']([^"\']*)', tag, re.I)
            if found:
                return found.group(1).strip()
    return ''


def canonical(html):
    for tag in re.findall(r'<link\b[^>]*>', html, re.I):
        if re.search(r'rel=["\']canonical["\']', tag, re.I):
            found = re.search(r'href=["\']([^"\']*)', tag, re.I)
            if found:
                return found.group(1).strip()
    return ''


def urls_in(text):
    return re.findall(r'https?://([a-z0-9.-]+)', text, re.I)


def main():
    try:
        with open(CONFIG, encoding='utf-8') as handle:
            config = json.load(handle)
    except (OSError, ValueError) as error:
        print('FAIL could not read site.json — %s' % error)
        return 1
    canonical_origin = str(config.get('canonicalOrigin') or '').strip().rstrip('/')
    # Until the canonical domain answers, the build names the platform host that
    # does: a crawler sent to an NXDOMAIN canonical loses the page even when it
    # is indexable, and a share card fetched there is a blank card.
    origin = canonical_origin if config.get('live') is True else \
        str(config.get('preLiveOrigin') or '').strip().rstrip('/') or canonical_origin
    parts = urlsplit(origin)
    check('site.json names one https origin',
          parts.scheme == 'https' and bool(parts.hostname) and not parts.path, origin)
    host = parts.hostname or ''
    home = origin + '/'
    index = read('index.html')
    sitemap = read('sitemap.xml')
    robots = read('robots.txt')

    if not index:
        check('the hosting build is staged', False, 'sites/site-publish has no index.html; run sites/build-sites.py')
        return report()

    check('the build index carries the origin this build serves', canonical(index) == home,
          canonical(index) or 'no rel=canonical')

    # `/atlas.html` must not be a page that leaves its own address to the shell's
    # canonical: a second URL for the same content is how duplicates start.
    self_links = []
    for name in sorted(item for item in os.listdir(PUBLISH) if item.endswith('.html')):
        expected = site_crawl.page_loc(origin, name)
        if canonical(read(name)) != expected:
            self_links.append('%s -> %s' % (name, canonical(read(name)) or 'none'))
    check('every shipped page declares its own canonical', not self_links,
          ', '.join(self_links) or 'index.html, atlas.html')

    # The loop above compares the build against the same mapping that generated
    # its sitemap, so it proves coverage, not correctness: a wrong rule would
    # agree with itself in both places. Pin one URL by hand.
    atlas_canonical = canonical(read('atlas.html'))
    check('the atlas page is published at its extensionless address',
          atlas_canonical == origin + '/atlas', atlas_canonical or 'no rel=canonical')

    # One long page is how the breed list stays a single URL. Each rung gets its
    # own page, linked from the atlas and listed by the sitemap (the page walk
    # below enforces the listing); these checks name the links and addresses.
    atlas_html = read('atlas.html')
    tier_pages = sorted(item for item in os.listdir(PUBLISH)
                        if re.fullmatch(r'atlas-[a-z0-9_-]+\.html', item))
    wiki_html = read('wiki.html')
    breed_html = read('native-breeds.html')
    check('the wiki hub links the native breed index and atlas',
          bool(wiki_html) and 'href="native-breeds.html"' in wiki_html
          and 'href="atlas.html"' in wiki_html,
          'wiki.html' if wiki_html else 'wiki.html is not in the build')

    # The guide index, egg odds and puffle families are generated beside the
    # hub. A page that ships but is not linked from the hub is a page a crawler
    # reaches only through the sitemap, which is not how a reader finds it.
    extras = ('guides.html', 'eggs.html', 'puffles.html')
    missing_extras = [name for name in extras if not os.path.isfile(os.path.join(PUBLISH, name))]
    unlinked_extras = [name for name in extras if 'href="%s"' % name not in wiki_html]
    check('the wiki hub links and ships the guide, egg and puffle pages',
          not missing_extras and not unlinked_extras,
          ', '.join(missing_extras + unlinked_extras) or ', '.join(extras))

    # The index is one substantial document, not a family of thin breed pages.
    breed_pages = sorted(item for item in os.listdir(PUBLISH)
                         if re.fullmatch(r'(?:native-)?breed-[a-z0-9_-]+\.html', item))
    check('the native breed index stays one page',
          bool(breed_html) and 'data-native-breeds=' in breed_html
          and 'data-native-breed=' in breed_html and not breed_pages,
          ('%d breed pages' % len(breed_pages)) if breed_pages else 'one native-breeds.html')

    tier_rows = re.findall(r'<tr id="tier-([^"]+)"', atlas_html)
    check('every rarity tier has its own page',
          bool(tier_rows) and len(set(tier_rows)) == len(tier_rows)
          and len(tier_pages) == len(tier_rows),
          '%d tiers · %d pages' % (len(tier_rows), len(tier_pages)))
    unlinked = [key for key in tier_rows if 'href="/atlas-%s"' % key not in atlas_html]
    check('the atlas links every rarity tier page', bool(tier_rows) and not unlinked,
          ', '.join(unlinked[:4]) or '%d tier links' % len(tier_rows))
    wrong_address = [name for name in tier_pages
                     if canonical(read(name)) != origin + '/' + name[:-5]]
    check('every rarity tier page names its own extensionless address',
          bool(tier_pages) and not wrong_address,
          ', '.join(wrong_address[:4]) or '%d pages' % len(tier_pages))

    # A tier page is a leaf of the atlas, not a second atlas: the structured
    # data has to say where it sits, or a rich result has no breadcrumb trail
    # back to the page that lists every rung.
    bad_structured = []
    for name in tier_pages:
        page_url = origin + '/' + name[:-5]
        block = re.search(r'<script type="application/ld\+json">(.*?)</script>',
                          read(name), re.S)
        try:
            doc = json.loads(block.group(1)) if block else None
        except ValueError:
            doc = None
        crumbs = ((doc or {}).get('breadcrumb') or {}).get('itemListElement') or []
        if (not isinstance(doc, dict)
                or doc.get('@type') != 'CollectionPage'
                or doc.get('url') != page_url
                or ((doc.get('isPartOf') or {}).get('url') != origin + '/atlas')
                or not crumbs or crumbs[-1].get('item') != page_url):
            bad_structured.append(name)
    check('every rarity tier page carries breadcrumb structured data',
          bool(tier_pages) and not bad_structured,
          ', '.join(bad_structured[:4]) or '%d pages' % len(tier_pages))

    # A link preview reads the social tags, and a tier page without its own
    # og:title and og:url asks every chat client to guess. The card, type and
    # address have to agree with the page the canonical already names.
    bad_social = []
    for name in tier_pages:
        html = read(name)
        page_url = origin + '/' + name[:-5]
        if (meta(html, 'og:url') != page_url or not meta(html, 'og:title')
                or meta(html, 'og:type') != 'article'
                or meta(html, 'og:site_name') != 'Sprite Hollow'
                or meta(html, 'twitter:title') != meta(html, 'og:title')
                or meta(html, 'twitter:description') != meta(html, 'description')):
            bad_social.append(name)
    check('every rarity tier page carries its own social title and address',
          bool(tier_pages) and not bad_social,
          ', '.join(bad_social[:4]) or '%d pages' % len(tier_pages))

    # Tier descriptions are assembled from parsed table cells. A rung with no
    # band used to paste the fallback sentence into the band-name slot, so 118
    # pages read "its No egg band on this rung egg band". Check every generated
    # page against the values its own body displays, including the JSON-LD copy.
    bad_metadata = []
    for name in tier_pages:
        html = read(name)
        description = meta(html, 'description')
        price_tag = re.search(r'<dt>Tier egg</dt><dd>(.*?)</dd>', html, re.S)
        band_tag = re.search(r'<dt>Egg band</dt><dd>(.*?)</dd>', html, re.S)
        price_text = plain(price_tag.group(1)) if price_tag else ''
        band_text = plain(band_tag.group(1)) if band_tag else ''
        has_price = bool(price_text) and price_text != 'No tier egg on this rung yet'
        has_band = bool(band_text) and band_text != 'No egg band on this rung'
        problems = []
        if not 50 <= len(description) <= 170:
            problems.append('description length %d' % len(description))
        if 'rung egg band' in description or 'rung yet tier egg' in description:
            problems.append('fallback pasted into a phrase')
        if not description.startswith(('All ', 'The ')) or not description.endswith('in Sprite Hollow.'):
            problems.append('not a complete sentence')
        if '  ' in description:
            problems.append('double space')
        if has_price:
            if 'the %s tier egg' % price_text not in description:
                problems.append('price does not match body')
        elif 'No tier egg' not in description:
            problems.append('missing-tier-egg claim not stated')
        if has_band:
            if 'the %s egg band' % band_text not in description:
                problems.append('band does not match body')
        elif 'No egg band applies to this rung' not in description:
            problems.append('missing-band claim not stated')
        block = re.search(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)
        try:
            doc = json.loads(block.group(1)) if block else None
        except ValueError:
            doc = None
        if not isinstance(doc, dict) or doc.get('description') != description:
            problems.append('JSON-LD description differs')
        if problems:
            bad_metadata.append('%s: %s' % (name, '; '.join(problems)))
    check('every rarity tier page has grammatical metadata',
          bool(tier_pages) and not bad_metadata,
          ', '.join(bad_metadata[:4]) or '%d pages' % len(tier_pages))

    # The card tags state a size, and the file has to be that size: a replacement
    # image would otherwise be described wrongly to every client that uses them.
    card_path = os.path.join(PUBLISH, 'assets', 'brand', 'atlas-card-1200x630.png')
    dims = None
    if os.path.isfile(card_path):
        with open(card_path, 'rb') as handle:
            header = handle.read(24)
        if header.startswith(b'\x89PNG\r\n\x1a\n'):
            dims = (int.from_bytes(header[16:20], 'big'), int.from_bytes(header[20:24], 'big'))
    declared_w = re.search(r'property="og:image:width" content="(\d+)"', atlas_html)
    declared_h = re.search(r'property="og:image:height" content="(\d+)"', atlas_html)
    check('the atlas share card is 1200 by 630 and its tags agree',
          dims == (1200, 630)
          and '/assets/brand/atlas-card-1200x630.png' in atlas_html
          and bool(declared_w) and bool(declared_h)
          and (declared_w.group(1), declared_h.group(1)) == ('1200', '630'),
          ('%dx%d' % dims if dims else 'no card')
          + ' · tags %sx%s' % (declared_w.group(1) if declared_w else '?',
                               declared_h.group(1) if declared_h else '?'))

    # The policy is one deliberate pair of tags for both page families: Twitter
    # gets its own title and description rather than being left to guess from
    # the og tags, and the image stays the single og:image card.
    share_alt = meta(atlas_html, 'og:image:alt')
    twitter_alt = meta(atlas_html, 'twitter:image:alt')
    check('the atlas share card describes itself for link previews',
          bool(share_alt) and share_alt == twitter_alt
          and '/assets/brand/atlas-card-1200x630.png' in meta(atlas_html, 'og:image')
          and meta(atlas_html, 'twitter:title') == meta(atlas_html, 'og:title')
          and meta(atlas_html, 'twitter:description') == meta(atlas_html, 'description')
          and not meta(atlas_html, 'twitter:image'),
          share_alt or 'no og:image:alt')

    # The home card is the most-shared surface, and the atlas check above does
    # not cover it. A card with no alt is a blank tile in a text-only preview or
    # a screen reader; the two declarations have to agree.
    home_alt = meta(index, 'og:image:alt')
    home_twitter_alt = meta(index, 'twitter:image:alt')
    check('the home share card describes itself for link previews',
          bool(home_alt) and home_alt == home_twitter_alt
          and '/assets/brand/social-card-1200x630.png' in meta(index, 'og:image'),
          home_alt or 'no og:image:alt')

    # A release bumps APP_VERSION in src and rebuilds the APK; the hosting build
    # reads the same constant, so a tree staged before the bump would publish the
    # old version number with the new code.
    source_version = re.search(r"APP_VERSION\s*=\s*'([^']+)'",
                               read(os.path.join(ROOT, 'src', 'util.js')))
    try:
        with open(os.path.join(PUBLISH, 'build.json'), encoding='utf-8') as handle:
            staged_version = str(json.load(handle).get('version') or '')
    except (OSError, ValueError):
        staged_version = ''
    check('the staged build is the version src is at',
          bool(source_version) and source_version.group(1) == staged_version,
          '%s - staged %s' % (source_version.group(1) if source_version else 'no APP_VERSION',
                              staged_version or 'none'))

    declared = meta(index, 'og:image')
    declared_url = urlsplit(declared)
    shipped = unquote(declared_url.path.lstrip('/')) if declared else ''
    check('the declared share card is an absolute canonical URL',
          bool(declared) and declared.startswith(home) and not declared_url.query,
          declared or 'no og:image')
    check('the declared share card ships with the build',
          bool(shipped) and os.path.isfile(os.path.join(PUBLISH, shipped)),
          shipped or 'no path')

    strangers = sorted({found.lower() for name in CARRIERS for found in urls_in(read(name))}
                       - {host} - REFERENCE_HOSTS)
    check('the build names no host but the one it serves', not strangers,
          ', '.join(strangers) or host)

    # The worker redirects to the real canonical domain, not to whichever origin
    # this pre-live build names, and its switch has to agree with site.json or a
    # deploy would swap one without the other.
    # While the canonical domain does not answer, no shipped carrier may name
    # it: a crawler that reads a canonical it cannot reach consolidates the one
    # reachable page away, and a share card fetched there comes back blank.
    if config.get('live') is not True:
        dead = urlsplit(canonical_origin).hostname or ''
        leftover = [name for name in CARRIERS if dead and dead in read(name)]
        check('a pre-live build never names the unresolved domain', not leftover,
              ', '.join(leftover) or 'no carrier names ' + dead)

    worker = read(WORKER)
    worker_host = re.search(r"const CANONICAL_HOST = '([^']+)'", worker)
    canonical_host = urlsplit(canonical_origin).hostname or ''
    check('the worker redirects to the site.json canonical host',
          bool(worker_host) and worker_host.group(1) == canonical_host,
          '%s · worker %s' % (canonical_host, worker_host.group(1) if worker_host else 'none'))
    worker_live = re.search(r'const CANONICAL_LIVE = (true|false);', worker)
    check('site.json live agrees with the worker switch',
          bool(worker_live) and (worker_live.group(1) == 'true') == (config.get('live') is True),
          'live=%s · worker %s' % (config.get('live') is True,
                                   worker_live.group(1) if worker_live else 'missing'))

    sitemap_line = re.search(r'(?m)^Sitemap:\s*(\S+)\s*$', robots)
    blocked = re.search(r'(?m)^Disallow:\s*/\s*$', robots)
    check('robots.txt advertises the canonical sitemap',
          bool(sitemap_line) and sitemap_line.group(1) == '%s/sitemap.xml' % origin and not blocked,
          (sitemap_line.group(1) if sitemap_line else 'no Sitemap line') + (' · blocks everything' if blocked else ''))

    locs = [loc.strip() for loc in re.findall(r'<loc>([^<]+)</loc>', sitemap)]
    loc_paths = {urlsplit(loc).path.rstrip('/') or '/' for loc in locs}
    check('the sitemap lists the wiki hub and native breed index',
          '/wiki' in loc_paths and '/native-breeds' in loc_paths,
          ', '.join(sorted(path for path in loc_paths if path in ('/wiki', '/native-breeds'))) or 'missing both')
    check('every sitemap URL is on the origin this build serves',
          bool(locs) and all(loc.startswith(home) for loc in locs),
          ', '.join(locs[:4]) or 'no sitemap URLs')

    missing = []
    for loc in locs:
        path = unquote(urlsplit(loc).path.lstrip('/')) or 'index.html'
        if path.endswith('/'):
            path += 'index.html'
        # `/atlas` is the public URL of the `atlas.html` file on disk.
        found = os.path.join(PUBLISH, path)
        if not os.path.isfile(found) and not os.path.isfile(found + '.html'):
            missing.append(path)
    check('every sitemap URL is shipped by the build', not missing,
          ', '.join(missing) or '%d URLs' % len(locs))

    # Every page the build ships, at any depth: a nested page the sitemap drops
    # is exactly as invisible as a top-level one, and the check that exists to
    # notice it has to walk the tree the generator walks.
    # The walk is its own, so a directory the generator forgets still shows up
    # here; only the page policy is shared, because two lists of page trees that
    # disagree is how the atlas went missing twice.
    pages = []
    for dirpath, _, names in os.walk(PUBLISH):
        for item in names:
            rel = os.path.relpath(os.path.join(dirpath, item), PUBLISH).replace(os.sep, '/')
            if site_crawl.is_page(rel):
                pages.append(rel)
    pages.sort(key=lambda name: (name != 'index.html', name))

    # A hand-edited robots.txt, or a sitemap left from an earlier build, is
    # internally consistent and passes every check above. Regenerating beside
    # the staged tree compares bytes instead of trusting either file.
    scratch = tempfile.mkdtemp()
    try:
        for name in pages:
            target = os.path.join(scratch, name)
            os.makedirs(os.path.dirname(target), exist_ok=True)
            shutil.copy2(os.path.join(PUBLISH, name), target)
        site_crawl.write(scratch, origin)
        stale = [name for name in ('robots.txt', 'sitemap.xml')
                 if open(os.path.join(PUBLISH, name), 'rb').read()
                 != open(os.path.join(scratch, name), 'rb').read()]
    finally:
        shutil.rmtree(scratch, ignore_errors=True)
    check('the staged crawl files match a fresh generation', not stale,
          ', '.join(stale) or 'robots.txt, sitemap.xml')

    # The home page is listed as the origin itself, not /index.html; a nested
    # directory index is listed at its directory.
    unlisted = [name for name in pages if site_crawl.page_loc(origin, name) not in locs]
    check('every shipped HTML page is in the sitemap', not unlisted,
          ', '.join(unlisted) or ', '.join(pages))

    # Every local link a shipped page makes has to resolve to a file the build
    # ships. A dead href (the atlas link before it was packaged) and a page that
    # only exists in the repo both passed every other check here.
    broken = []
    for name in pages:
        html = read(name)
        for href in re.findall(r'href="([^"]+)"', html, re.I):
            if href.startswith(('#', 'http://', 'https://', 'mailto:', 'data:')):
                continue
            raw = unquote(href.split('#')[0].split('?')[0])
            if raw.startswith('/'):
                target = raw.lstrip('/') or 'index.html'
            else:
                # A relative link resolves against the page's own directory, so
                # a nested page is not judged by the build root's files.
                target = os.path.normpath(os.path.join(os.path.dirname(name), raw)).replace(os.sep, '/')
                target = 'index.html' if target == '.' else target
            candidates = [target]
            if not os.path.splitext(target)[1]:
                candidates.append(target + '.html')
            if not any(os.path.isfile(os.path.join(PUBLISH, c)) for c in candidates):
                broken.append('%s -> %s' % (name, href))
    check('every local link resolves to a file the build ships', not broken,
          ', '.join(broken[:4]) or '%d pages' % len(pages))

    # The upload cap is fixed and the content plan is growing. Fail while there
    # is still room to react, rather than at the deploy that finally runs out.
    shipped_bytes = sum(os.path.getsize(os.path.join(walked, item))
                        for walked, _, names in os.walk(PUBLISH) for item in names)
    headroom = 9.6 * 1024 * 1024 - shipped_bytes
    check('the build leaves at least 1 MiB of upload headroom', headroom >= 1024 * 1024,
          '%.2f MiB free' % (headroom / 1048576))

    atlas = read('atlas.html')
    check('the atlas page is indexable',
          bool(atlas) and 'noindex' not in meta(atlas, 'robots'),
          (meta(atlas, 'robots') or 'no robots meta') if atlas else 'atlas.html is not in the build')

    return report()


def report():
    width = max(len(name) for name, _, _ in checks)
    failures = 0
    for name, ok, detail in checks:
        if not ok:
            failures += 1
        # ASCII separator: gate splits the name off with it, and this console
        # encodes an em dash as a replacement character.
        print('%s %s%s' % ('PASS' if ok else 'FAIL', name.ljust(width), ('  - ' + detail) if detail else ''))
    print('OVERALL: %s (%d checks)' % ('PASS' if not failures else 'FAIL', len(checks)))
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
