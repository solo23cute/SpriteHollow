"""Grade a deployed Sprite Hollow host against the build that is about to ship.

The hosted build carries four things a crawler reads: the page itself, the
canonical link and JSON-LD inside it, robots.txt, and sitemap.xml. Each of them
can go wrong silently - a missing file, an HTML file served as octet-stream, a
sitemap that still names yesterday's host, an og:image a crawler fetches and
gets a 404. This asks the live host for all of it and compares it with the local
build, so a deploy is graded by what it actually serves.

    python tools/check-live-site.py https://www.spriteshollowsgames.com
    python tools/check-live-site.py example.com --build sites/site-publish

A host that is not the canonical host has to say so: search engines must not
index a preview or a platform hostname that duplicates the canonical page, so
the run expects `X-Robots-Tag: noindex` (or a robots meta tag) there and expects
it to be absent from the canonical host. A sitemap URL is held to the same rule
as a root route: one that redirects is not the address the sitemap advertises
and fails, with the destination named. The exception is the pre-live state in
`site.json`: while `live` is false the platform production host in
`preLiveOrigin` is the only reachable home, so indexing it is the intended
policy, not drift, and the audit expects it to be indexable. A route that redirects is not graded -
following it would report a moved host as healthy - so the run names the
destination and asks for that host instead.

A sitemap URL is graded as a promise: every URL the sitemap lists is fetched,
and the page it names has to declare that exact URL as its canonical. Comparing
only the origin let an atlas page whose canonical pointed at the home page pass,
which is the drift this exists for. Each page is also read as a document - a
title, a meta description, and JSON-LD that parses and names the page's own
address - because a generated tier page can inherit a neighbour's structured
data while its canonical still reads correctly.

Exit code is 1 when anything drifted and 0 when the host matches the build; the
summary prints how many checks failed. Kept to 0/1 because 2 is what argparse
already returns for a bad command line, and a "2 failures" exit would read as a
usage error to any wrapper.
"""

import argparse
import json
import pathlib
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import site_crawl  # noqa: E402 - the one reader of site.json's origin switch
DEFAULT_BUILD = ROOT / 'sites' / 'site-publish'
USER_AGENT = 'SpriteHollow-live-check/1'
HTML_TYPES = {'text/html', 'application/xhtml+xml'}


# The description bounds tests/run_site_pages_seo_test.py holds the build to, so
# the served page and the staged page are graded by one rule.
DESCRIPTION_LENGTH = (50, 170)


class DocumentHead(HTMLParser):
    """The three head facts this audit reads, in one pass."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.canonical = ''
        self.title = ''
        self.meta = {}
        self.json_ld = []
        self._script = None
        self._title = False
        self._chunks = []

    def handle_starttag(self, tag, attrs):
        values = {name.lower(): (value or '') for name, value in attrs}
        if tag == 'link' and 'canonical' in values.get('rel', '').lower().split():
            self.canonical = values.get('href', '').strip()
        elif tag == 'meta':
            key = (values.get('property') or values.get('name') or '').strip().lower()
            if key:
                self.meta[key] = values.get('content', '').strip()
        elif tag == 'title':
            self._title = True
        elif tag == 'script' and values.get('type', '').strip().lower() == 'application/ld+json':
            self._script = values.get('type', '').strip().lower()
            self._chunks = []

    def handle_data(self, data):
        if self._script:
            self._chunks.append(data)
        elif self._title:
            self.title += data

    def handle_endtag(self, tag):
        if tag == 'title':
            self._title = False
        if tag == 'script' and self._script:
            self.json_ld.append(''.join(self._chunks).strip())
            self._script = None
            self._chunks = []


def read_head(html):
    head = DocumentHead()
    head.feed(html)
    head.close()
    return head


def page_structured_data(blocks, loc):
    """Grade a page's JSON-LD: it parses, carries an @type, and names this page.

    A tier page copied from its neighbour keeps a correct canonical and still
    points its structured data at the other address, which no canonical check
    would see. Returns (ok, detail) where the detail is the types found on a
    pass, or what is missing on a failure.
    """
    seen = []
    urls = []

    def visit(node):
        if isinstance(node, dict):
            kind = node.get('@type')
            if isinstance(kind, list):
                seen.extend(str(entry) for entry in kind)
            elif kind:
                seen.append(str(kind))
            if isinstance(node.get('url'), str):
                urls.append(node['url'])
            for value in node.values():
                visit(value)
        elif isinstance(node, list):
            for value in node:
                visit(value)

    unparseable = 0
    for block in blocks:
        try:
            visit(json.loads(block))
        except ValueError:
            unparseable += 1

    missing = []
    if not blocks:
        missing.append('no JSON-LD')
    if unparseable:
        missing.append('%d unparseable block(s)' % unparseable)
    if not seen:
        missing.append('no @type')
    elif not any(same_url(url, loc) for url in urls):
        missing.append('JSON-LD names %s' % (urls[0] if urls else 'no url'))
    return not missing, ' · '.join(missing) if missing else '/'.join(dict.fromkeys(seen))


def json_ld_type(blocks, wanted):
    """Does any JSON-LD block carry `wanted` as its @type? Returns the types seen."""
    seen = []

    def visit(node):
        if isinstance(node, dict):
            kind = node.get('@type')
            if isinstance(kind, list):
                seen.extend(str(entry) for entry in kind)
            elif kind:
                seen.append(str(kind))
            for value in node.values():
                visit(value)
        elif isinstance(node, list):
            for value in node:
                visit(value)

    for block in blocks:
        try:
            visit(json.loads(block))
        except ValueError as error:
            seen.append(f'unparseable ({error})')
    return wanted in seen, seen


def get(url, timeout):
    """One GET, redirects left alone so a moved host is reported, not hidden."""
    request = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return response.status, response.headers, response.read(), response.geturl()
    except urllib.error.HTTPError as error:
        return error.code, error.headers, error.read(), url
    except (urllib.error.URLError, OSError) as error:
        return None, None, str(getattr(error, 'reason', error)), url


def content_type(headers):
    return (headers.get('content-type') or '').split(';')[0].strip().lower() if headers else ''


def location_of(headers):
    return (headers.get('location') or '').strip() if headers else ''


def noindexed(headers, head):
    tag = (headers.get('x-robots-tag') or '').lower() if headers else ''
    meta = (head.meta.get('robots') or '').lower() if head else ''
    return 'noindex' in tag or 'noindex' in meta


def origin_of(url):
    parts = urllib.parse.urlsplit(url)
    return f'{parts.scheme}://{parts.netloc}'


def same_url(left, right):
    """Whole-URL equality, tolerating only host case and a trailing slash."""
    def parts(url):
        split = urllib.parse.urlsplit((url or '').strip())
        path = split.path or '/'
        if path != '/':
            path = path.rstrip('/')
        return split.scheme.lower(), split.netloc.lower(), path, split.query, split.fragment

    return bool(left) and bool(right) and parts(left) == parts(right)


def image_size(body):
    """(width, height) of a PNG or JPEG, or None when the bytes say nothing."""
    if not isinstance(body, bytes) or len(body) < 24:
        return None
    if body[:8] == b'\x89PNG\r\n\x1a\n':
        return int.from_bytes(body[16:20], 'big'), int.from_bytes(body[20:24], 'big')
    if body[:2] == b'\xff\xd8':
        index = 2
        while index + 9 < len(body):
            if body[index] != 0xFF:
                index += 1
                continue
            marker = body[index + 1]
            if marker in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                height = int.from_bytes(body[index + 5:index + 7], 'big')
                width = int.from_bytes(body[index + 7:index + 9], 'big')
                return width, height
            index += 2 + max(int.from_bytes(body[index + 2:index + 4], 'big'), 2)
    return None


def sitemap_locs(body):
    return [match.strip() for match in re.findall(r'<loc>\s*(.*?)\s*</loc>', body, re.S)]


def crawl_contract_problems(robots, sitemap, origin):
    """The crawl files must agree with the host they are served from.

    The page-level checks catch a sitemap entry that names another host, but a
    sitemap can be internally consistent and still be wrong: duplicate URLs,
    no home entry, or a robots file that leaves the JSON endpoints crawlable.
    Return every such problem instead of one boolean, so the live report names
    what a search engine would see.
    """
    problems = []
    robots = robots or ''
    sitemap = sitemap or ''
    if not re.search(r'(?im)^\s*Allow:\s*/\s*$', robots):
        problems.append('robots.txt does not allow /')
    if not re.search(r'(?im)^\s*Disallow:\s*/api/\s*$', robots):
        problems.append('robots.txt does not disallow /api/')
    locs = sitemap_locs(sitemap)
    if not locs:
        problems.append('sitemap.xml lists no URLs')
    duplicates = sorted({loc for loc in locs if locs.count(loc) > 1})
    if duplicates:
        problems.append('duplicate sitemap URLs: %s' % ', '.join(duplicates[:3]))
    expected = origin.rstrip('/').lower()
    foreign = [loc for loc in locs if origin_of(loc).lower() != expected]
    if foreign:
        problems.append('sitemap URLs on another origin: %s' % ', '.join(foreign[:3]))
    if not any(urllib.parse.urlsplit(loc).path in ('', '/') for loc in locs):
        problems.append('sitemap.xml does not list the home page')
    return problems


def served_version(target, timeout):
    """The deploy's /api/version document, or {} when it cannot answer.

    The document carries both the build identity (version, stamp, boot hash,
    manifest) and the host policy the worker applied. One request therefore
    grades what the host serves and how it describes itself.
    """
    code, _, body, _ = get(urllib.parse.urljoin(target, '/api/version'), timeout)
    if code != 200 or not isinstance(body, bytes):
        return {}
    try:
        value = json.loads(body.decode('utf-8', 'replace'))
        return value if isinstance(value, dict) else {}
    except ValueError:
        return {}


def served_policy(target, timeout):
    """What the deploy says about its own host, or {} when it cannot answer."""
    return served_version(target, timeout).get('policy') or {}


def boot_bundle_hash(html):
    """The boot hash the home page asks for, or '' when it names no bundle."""
    match = re.search(r'src="(src/boot/[^"?]+\.js)\?v=([^"]+)"', html or '')
    return match.group(2) if match else ''


def boot_hash_agrees(html, metadata):
    """Does /api/version report the boot hash the home page actually requests?

    The document and the API can come from different builds during a partial
    deploy: every page answers 200 and the boot file is valid, but the browser
    loads bytes no build reports. Comparing the two makes that half-deploy
    visible instead of trusting whichever file answered last.
    """
    requested = boot_bundle_hash(html)
    reported = str((metadata or {}).get('boot') or '')
    return bool(requested) and requested == reported


def host_name(url):
    """The host a URL names, lowercased, without scheme, port or path."""
    return (urllib.parse.urlsplit(url or '').hostname or '').lower()


def host_should_noindex(policy, canonical_origin, graded_origin, prelive_origin, site_live):
    """Whether the graded host's pages should carry noindex.

    Precedence: the deploy's own answer, then site.json, then the duplicate-host
    rule. The policy wins because it is what the host actually serves, and the
    rest applies only when that route cannot answer. Without a canonical origin
    there is nothing to be a duplicate of, so the host stays indexable; with
    one, the canonical host is indexable, the pre-live platform host is too
    while site.json is not live (it is the home a crawler is meant to reach),
    and every other host is a duplicate. A stale worker that still reports `index`
    after the domain answers is graded by the `indexable duplicate waits` check
    in main, not second-guessed here. Hosts are compared by name, so an http
    probe or a differently-cased host is still recognised.
    """
    reported = (policy or {}).get('robots')
    if reported in ('index', 'noindex'):
        return reported == 'noindex'
    graded = host_name(graded_origin)
    if graded and graded == host_name(prelive_origin) and site_live is not True:
        return False
    canonical = host_name(canonical_origin)
    if not canonical:
        return False
    return graded != canonical


def main(argv=None):
    # A Windows console defaults to a legacy codepage; the report uses en dashes
    # and middots, so print UTF-8 where the stream allows it.
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except (AttributeError, ValueError):
        pass
    parser = argparse.ArgumentParser(description='Grade a deployed host against the hosting build.')
    parser.add_argument('url', help='Host or URL to grade, e.g. https://www.spriteshollowsgames.com')
    parser.add_argument('--build', default=str(DEFAULT_BUILD), help='Local hosting build to compare against.')
    parser.add_argument('--timeout', type=float, default=15.0, help='Per-request timeout in seconds.')
    args = parser.parse_args(argv)
    try:
        site = site_crawl.site_state(str(ROOT))
    except (OSError, ValueError) as error:
        print(f'FAIL  could not read site.json — {error}')
        return 1

    target = args.url if '://' in args.url else f'https://{args.url}'
    target = target.rstrip('/') + '/'
    build = pathlib.Path(args.build)
    checks = []

    def check(name, ok, detail=''):
        checks.append((name, bool(ok), str(detail)))
        print(f'{"PASS" if ok else "FAIL"}  {name}' + (f' — {detail}' if detail else ''))

    # --- the build this host is supposed to be serving -----------------------
    index_path = build / 'index.html'
    built = index_path.read_text(encoding='utf-8', errors='replace') if index_path.is_file() else ''
    head = read_head(built)
    build_canonical = head.canonical
    og_image = head.meta.get('og:image', '')
    ld_ok, ld_types = json_ld_type(head.json_ld, 'VideoGame') if head.json_ld else (False, [])
    robots_path = build / 'robots.txt'
    sitemap_path = build / 'sitemap.xml'
    built_sitemap = sitemap_path.read_text(encoding='utf-8', errors='replace') if sitemap_path.is_file() else ''
    built_locs = sitemap_locs(built_sitemap)

    check('the build has an index to grade', bool(built), str(index_path))
    check('the build index declares a canonical link', bool(build_canonical),
          build_canonical or 'no rel=canonical')
    check('the build index declares a VideoGame JSON-LD block', ld_ok,
          ', '.join(ld_types) or 'no @type found')
    check('the build index declares an og:image', bool(og_image), og_image or 'no og:image')
    check('the build ships robots.txt and sitemap.xml', robots_path.is_file() and sitemap_path.is_file(),
          f'{robots_path.name}={robots_path.is_file()} {sitemap_path.name}={sitemap_path.is_file()}')

    # --- what the host actually serves --------------------------------------
    status, headers, body, final = {}, {}, {}, {}
    for route in ('/', '/robots.txt', '/sitemap.xml'):
        status[route], headers[route], body[route], final[route] = get(urllib.parse.urljoin(target, route), args.timeout)
        if isinstance(body[route], bytes):
            body[route] = body[route].decode('utf-8', 'replace')

    # Status and MIME are two different failures (a 404 page, or an HTML file
    # served as octet-stream), so each route is graded on both.
    redirects = []
    for route, kinds, label in (
        ('/', HTML_TYPES, 'html'),
        ('/robots.txt', {'text/plain'}, 'text/plain'),
        ('/sitemap.xml', {'application/xml', 'text/xml'}, 'xml'),
    ):
        code = status[route]
        kind = content_type(headers[route])
        if code is None:
            check(f'{route} answers', False, f'request failed: {body[route]}')
            continue
        # The URL that answered is the one graded. urllib follows redirects, so a
        # moved host would otherwise be graded at its destination and pass.
        requested = urllib.parse.urljoin(target, route)
        if final[route] != requested:
            destination = final[route] or location_of(headers[route]) or '?'
            check(f'{route} is served directly', False, f'{code} redirected to {destination}')
            redirects.append(f'{route} -> {destination}')
            continue
        check(f'{route} returns 200', code == 200, f'{code} {kind or "no content-type"}')
        check(f'{route} is served as {label}', kind in kinds, kind or 'no content-type')

    # Once a route has redirected, the page under the graded origin has not been
    # seen at all: grading the destination's content here would report a moved
    # host as healthy. Stop and name the host to grade instead.
    if redirects:
        print('\nnot graded: ' + '; '.join(redirects) + ' - grade the destination host instead')
        return 1

    # Every sitemap URL is fetched now, so a host that does not answer at all
    # would spend one timeout per page before reporting the same thing 127 times.
    if status.get('/') is None:
        print('\nnot graded: the home page did not answer — ' + str(body.get('/'))[:200])
        return 1

    # Only a 200 that is really HTML is parsed: an error page's text would turn
    # every served-page check into a confusing "no rel=canonical".
    healthy = status.get('/') == 200 and content_type(headers.get('/')) in HTML_TYPES
    page = body.get('/') if healthy else ''
    served = read_head(page)

    # The build names itself inside the page, so a stale origin is visible from
    # the response alone - no /api/version, no header dump.
    staged_stamp = ''
    try:
        staged = json.loads((pathlib.Path(args.build) / 'build.json').read_text(encoding='utf-8'))
        staged_stamp = str(staged.get('stamp') or '')
    except (OSError, ValueError):
        staged_stamp = ''
    served_stamp = served.meta.get('build', '')
    check('the served page names the build this tree stages',
          bool(served_stamp) and (not staged_stamp or served_stamp == staged_stamp),
          '%s - staged %s' % (served_stamp or 'no build meta', staged_stamp or 'unknown'))
    served_ld, served_types = json_ld_type(served.json_ld, 'VideoGame') if served.json_ld else (False, [])
    check('the served page carries a VideoGame JSON-LD block', served_ld,
          ', '.join(served_types) or 'no @type found')

    served_robots = body.get('/robots.txt') if isinstance(body.get('/robots.txt'), str) else ''
    served_sitemap = body.get('/sitemap.xml') if isinstance(body.get('/sitemap.xml'), str) else ''
    built_sitemap_url = urllib.parse.urljoin(build_canonical or target, 'sitemap.xml')
    served_sitemap_urls = re.findall(r'(?im)^\s*sitemap:\s*(\S+)\s*$', served_robots)
    check('robots.txt points crawlers at the canonical sitemap',
          built_sitemap_url in served_sitemap_urls,
          ', '.join(served_sitemap_urls) or 'no Sitemap: line')
    blocks_all = bool(re.search(r'(?im)^\s*disallow:\s*(?:/|\*)\s*$', served_robots))
    check('robots.txt does not block the whole site', not blocks_all,
          'the file disallows /' if blocks_all else '')
    locs = sitemap_locs(served_sitemap)
    check('sitemap.xml lists the build URLs', locs and locs == built_locs,
          f'served {locs or "none"} · built {built_locs or "none"}')
    crawl_problems = crawl_contract_problems(served_robots, served_sitemap, origin_of(target))
    check('robots and sitemap keep one crawl contract', not crawl_problems,
          ' · '.join(crawl_problems) or '%d URLs, /api/ disallowed' % len(locs))

    canonical_origin = site.canonical
    graded_origin = origin_of(target)
    version = served_version(target, args.timeout)
    policy = version.get('policy') or {}
    reported = policy.get('robots')
    expect_noindex = host_should_noindex(
        policy, canonical_origin, graded_origin, site.prelive, site.live)
    verdict = 'policy says %s' % reported if reported else 'no policy; graded from site.json'
    check('the graded host is %s, as its own policy reports' % ('noindexed' if expect_noindex else 'indexable'),
          noindexed(headers.get('/'), served) == expect_noindex,
          (headers.get('/').get('x-robots-tag') or served.meta.get('robots') or 'no robots header')
          + ' · ' + verdict)
    # An indexable duplicate is only acceptable while the canonical host does
    # not answer; once it does, two homes compete and the policy must say noindex.
    if reported == 'index' and graded_origin != canonical_origin:
        check('an indexable duplicate waits for the canonical domain',
              policy.get('canonicalLive') is False,
              'indexable with canonicalLive=%s' % policy.get('canonicalLive'))

    # A single-page shell answers every unknown path with 200, which turns one
    # typo into an indexable duplicate of the game. Nothing in this audit ever
    # asked for a path that does not exist, so a soft 404 would have shipped
    # unseen. Accept only a real 404, or a 200 the host has told crawlers to
    # ignore - the shell serving deep links unindexed is the deliberate state.
    unknown = urllib.parse.urljoin(target, '/sprite-hollow-no-such-page')
    code, unknown_headers, unknown_body, destination = get(unknown, args.timeout)
    unknown_head = read_head(unknown_body.decode('utf-8', 'replace')) if (
        code == 200 and isinstance(unknown_body, bytes)) else None
    soft = code == 200 and not noindexed(unknown_headers, unknown_head)
    if code is None:
        detail = 'no response'
    else:
        detail = '%s %s' % (code, content_type(unknown_headers) or 'no content-type')
        if destination and destination != unknown:
            detail += ' · went to ' + destination
        if soft:
            detail += ' · no noindex header or meta'
    check('an unknown path is not an indexable page', not soft, detail)

    # The atlas is the second landing page and carries its own card. Grade it
    # from its own response rather than only through the sitemap walk: a sitemap
    # that drops /atlas used to leave its card ungraded, and a card URL that
    # 404s is a blank preview in every chat client.
    atlas_path = '/atlas'
    atlas_url = urllib.parse.urljoin(target, atlas_path)
    atlas_code, atlas_headers, atlas_body, atlas_final = get(atlas_url, args.timeout)
    atlas_kind = content_type(atlas_headers)
    atlas_head = read_head(atlas_body.decode('utf-8', 'replace')) if (
        atlas_code == 200 and atlas_kind in HTML_TYPES and isinstance(atlas_body, bytes)) else None
    check('/atlas answers as a page', atlas_head is not None,
          '%s %s%s' % (atlas_code, atlas_kind or 'no content-type',
                       '' if atlas_final == atlas_url else ' · went to ' + (atlas_final or '?')))
    atlas_card = atlas_head.meta.get('og:image', '') if atlas_head else ''
    check('/atlas declares an og:image', bool(atlas_card), atlas_card or 'no og:image')
    if atlas_card:
        card_url = urllib.parse.urljoin(target, atlas_card)
        card_code, card_headers, card_body, _ = get(card_url, args.timeout)
        card_kind = content_type(card_headers)
        card_size = image_size(card_body)
        want = (atlas_head.meta.get('og:image:width', ''), atlas_head.meta.get('og:image:height', ''))
        check('/atlas share card returns a PNG',
              card_code == 200 and card_kind == 'image/png',
              '%s %s %s' % (card_code, card_kind or 'no content-type',
                            '%dx%d' % card_size if card_size else 'size unknown'))
        # One published size, graded literally instead of against the page's own
        # tags: a build that declared 800x800 and shipped 800x800 would otherwise
        # agree with itself.
        check('/atlas share card is 1200 by 630',
              card_code == 200 and card_kind == 'image/png'
              and card_size == (1200, 630) and want == ('1200', '630'),
              '%s %s %s · declared %sx%s' % (
                  card_code, card_kind or 'no content-type',
                  '%dx%d' % card_size if card_size else 'size unknown',
                  want[0] or '?', want[1] or '?'))

    # The home card is the one every share of the game uses, and it was only
    # checked for the presence of the tag. Fetch the bytes, because a 404 or an
    # HTML error page behind og:image is still a blank preview everywhere.
    home_card = served.meta.get('og:image', '') if healthy else ''
    if home_card:
        card_url = urllib.parse.urljoin(target, home_card)
        card_code, card_headers, card_body, _ = get(card_url, args.timeout)
        card_kind = content_type(card_headers)
        card_size = image_size(card_body)
        want = (served.meta.get('og:image:width', ''), served.meta.get('og:image:height', ''))
        check('the home share card returns a 1200 by 630 PNG',
              card_code == 200 and card_kind == 'image/png'
              and card_size == (1200, 630) and want == ('1200', '630'),
              '%s %s %s · declared %sx%s' % (
                  card_code, card_kind or 'no content-type',
                  '%dx%d' % card_size if card_size else 'size unknown',
                  want[0] or '?', want[1] or '?'))

    # A sitemap is a promise about every URL in it, and only a sample was ever
    # fetched: a page the sitemap advertises but the build dropped (the atlas,
    # twice) passed this audit. Every listed URL is graded in place, at the host
    # being graded - the sitemap names the canonical origin, which is a
    # different and possibly dead host before the domain swap.
    graded_path = urllib.parse.urlsplit(target).path or '/'
    # The graded page's response is already in hand. Seeding it here means the
    # loop below is the only place a sitemap URL is inspected: no branch marks
    # the home page out for a second, slightly different comparison.
    already = {graded_path: (status.get('/'), headers.get('/'), served)} if healthy else {}
    # The atlas response is already in hand, so the loop reuses it instead of
    # fetching the page a second time.
    if atlas_head is not None:
        already[atlas_path] = (atlas_code, atlas_headers, atlas_head)
    # The home page and the atlas carry the landing cards, so grade them first.
    priority = {'/': 0, '/atlas': 1}
    queue = sorted(locs, key=lambda loc: priority.get(
        urllib.parse.urlsplit(loc).path.rstrip('/') or '/', 2))
    # A sitemap that omits /atlas must not hide its page-level checks: it is
    # graded here either way, and the sitemap check above already reports the
    # omission.
    if not any(urllib.parse.urlsplit(loc).path.rstrip('/') == atlas_path for loc in queue):
        queue.insert(0, atlas_url)
    # Every tier page shares the atlas card, so a card's response is kept and
    # reused instead of re-fetched once per page.
    cards = {}
    for loc in queue:
        split = urllib.parse.urlsplit(loc)
        path = split.path or '/'
        label = path.rstrip('/') or '/'
        problems = []
        page_headers = {}
        if path in already:
            # Its status, MIME and directness were graded by the route pass
            # above (or the atlas pass); only the document checks remain.
            page_headers, page_head = already[path][1], already[path][2]
        else:
            asked = urllib.parse.urljoin(target, path) + (f'?{split.query}' if split.query else '')
            code, page_headers, page_body, destination = get(asked, args.timeout)
            # A listed URL that redirects is not the address the sitemap
            # advertises, so it fails the way a root route does: name where it
            # went and do not let the followed content pass for the advertised
            # URL.
            if destination != asked:
                check('%s serves a complete page' % label, False,
                      '%s redirected to %s' % (code, destination or location_of(page_headers) or '?'))
                continue
            kind = content_type(page_headers)
            if code != 200 or kind not in HTML_TYPES:
                check('%s serves a complete page' % label, False,
                      '%s %s' % (code, kind or 'no content-type'))
                continue
            page_head = read_head(page_body.decode('utf-8', 'replace'))
        # The document facts below, one verdict per URL: a sitemap entry is a
        # whole page, not a body that merely answered.
        if not same_url(page_head.canonical, loc):
            problems.append('canonical %s' % (page_head.canonical or 'missing'))
        if not same_url(page_head.meta.get('og:url', ''), loc):
            problems.append('og:url %s' % (page_head.meta.get('og:url') or 'missing'))
        title = page_head.title.strip()
        if not title:
            problems.append('no title')
        description = page_head.meta.get('description', '').strip()
        if not DESCRIPTION_LENGTH[0] <= len(description) <= DESCRIPTION_LENGTH[1]:
            problems.append('description %d chars' % len(description))
        ld_ok, ld_detail = page_structured_data(page_head.json_ld, loc)
        if not ld_ok:
            problems.append(ld_detail)
        if not page_head.meta.get('og:image', ''):
            problems.append('no og:image')
        served_noindex = noindexed(page_headers, page_head)
        if served_noindex != expect_noindex:
            problems.append('page is %s while the host policy is %s' % (
                'noindexed' if served_noindex else 'indexable',
                'noindex' if expect_noindex else 'index'))
        check('%s serves a complete page' % label, not problems,
              ' · '.join(problems)
              or '%d-char description · JSON-LD %s' % (len(description), ld_detail))
        # The atlas card is graded directly above, from the page's own
        # response; every other page the sitemap lists is graded here.
        card = page_head.meta.get('og:image', '') if path != atlas_path else ''
        if card:
            card_url = urllib.parse.urljoin(target, card)
            if card_url not in cards:
                card_code, card_headers, card_body, _ = get(card_url, args.timeout)
                cards[card_url] = (card_code, content_type(card_headers), image_size(card_body))
            card_code, card_kind, card_size = cards[card_url]
            want = (page_head.meta.get('og:image:width', ''),
                    page_head.meta.get('og:image:height', ''))
            agrees = not (want[0] and want[1]) or (
                bool(card_size) and str(card_size[0]) == want[0] and str(card_size[1]) == want[1])
            check('%s share card returns an image' % label,
                  card_code == 200 and card_kind.startswith('image/') and agrees,
                  '%s %s %s' % (card_code, card_kind or 'no content-type',
                                '%dx%d' % card_size if card_size else 'size unknown'))

    # The sitemap walk grades documents, not the app they load. A worker can
    # answer every page correctly and still return an HTML 404 for the boot
    # bundle the home page names, which is a blank game behind a passing audit.
    # Read that file and require inline JavaScript rather than a packaged gzip
    # the browser would refuse to execute.
    boot_match = re.search(r'src="(src/boot/[^"?]+\.js)(?:\?[^"]*)?"', page) if page else None
    boot_path = boot_match.group(1) if boot_match else ''
    boot_ok, boot_detail = False, 'the home page names no boot bundle'
    if boot_path:
        boot_code, boot_headers, boot_body, _ = get(
            urllib.parse.urljoin(target, '/' + boot_path), args.timeout)
        raw = boot_body if isinstance(boot_body, bytes) else b''
        boot_kind = content_type(boot_headers)
        boot_ok = (boot_code == 200
                   and boot_kind in {'text/javascript', 'application/javascript'}
                   and len(raw) > 512 * 1024
                   and not raw.lstrip().startswith(b'<'))
        boot_detail = '%s %s · %s KiB%s' % (
            boot_code, boot_kind or 'no content-type', len(raw) // 1024,
            '' if boot_ok else ' · not an executable bundle')
    check('the boot bundle the home page names is served as JavaScript', boot_ok, boot_detail)
    check('the boot bundle hash matches the build version the host reports',
          boot_hash_agrees(page, version),
          'page asks %s · /api/version reports %s' % (
              boot_bundle_hash(page) or 'no hash', version.get('boot') or 'no boot hash'))

    failures = [name for name, ok, _ in checks if not ok]
    print(f'\n{len(checks) - len(failures)} of {len(checks)} checks passed · {graded_origin}')
    if failures:
        # A host that fails every page would otherwise print a line longer than
        # the console can show; the count stays exact.
        shown = failures[:12]
        print('failed: ' + '; '.join(shown)
              + (f' … +{len(failures) - len(shown)} more' if len(failures) > len(shown) else ''))
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
