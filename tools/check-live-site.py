"""Grade a deployed Sprite Hollow host against the build that is about to ship.

The hosted build carries four things a crawler reads: the page itself, the
canonical link and JSON-LD inside it, robots.txt, and sitemap.xml. Each of them
can go wrong silently - a missing file, an HTML file served as octet-stream, a
sitemap that still names yesterday's host, an og:image a crawler fetches and
gets a 404. This asks the live host for all of it and compares it with the local
build, so a deploy is graded by what it actually serves.

    python tools/check-live-site.py https://www.spritehollowsgame.com
    python tools/check-live-site.py example.com --build sites/site-publish

A host that is not the canonical host has to say so: search engines must not
index a preview or a platform hostname that duplicates the canonical page, so
the run expects `X-Robots-Tag: noindex` (or a robots meta tag) there and expects
it to be absent from the canonical host. A host that redirects is not graded;
the run reports the destination and asks for that host instead.

Exit code is the number of failed checks (0 means the host matches the build),
so a CI step fails on any drift without hiding how many things drifted.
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
DEFAULT_BUILD = ROOT / 'sites' / 'site-publish'
USER_AGENT = 'SpriteHollow-live-check/1 (+https://www.spritehollowsgame.com/)'
HTML_TYPES = {'text/html', 'application/xhtml+xml'}
TEXT_TYPES = {'text/plain'}


class DocumentHead(HTMLParser):
    """The three head facts this audit reads, in one pass."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.canonical = ''
        self.meta = {}
        self.json_ld = []
        self._script = None
        self._chunks = []

    def handle_starttag(self, tag, attrs):
        values = {name.lower(): (value or '') for name, value in attrs}
        if tag == 'link' and 'canonical' in values.get('rel', '').lower().split():
            self.canonical = values.get('href', '').strip()
        elif tag == 'meta':
            key = (values.get('property') or values.get('name') or '').strip().lower()
            if key:
                self.meta[key] = values.get('content', '').strip()
        elif tag == 'script' and values.get('type', '').strip().lower() == 'application/ld+json':
            self._script = values.get('type', '').strip().lower()
            self._chunks = []

    def handle_data(self, data):
        if self._script:
            self._chunks.append(data)

    def handle_endtag(self, tag):
        if tag == 'script' and self._script:
            self.json_ld.append(''.join(self._chunks).strip())
            self._script = None
            self._chunks = []


def read_head(html):
    head = DocumentHead()
    head.feed(html)
    head.close()
    return head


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
    meta = (head.meta.get('robots') or '').lower()
    return 'noindex' in tag or 'noindex' in meta


def origin_of(url):
    parts = urllib.parse.urlsplit(url)
    return f'{parts.scheme}://{parts.netloc}'


def sitemap_locs(body):
    return [match.strip() for match in re.findall(r'<loc>\s*(.*?)\s*</loc>', body, re.S)]


def main(argv=None):
    # A Windows console defaults to a legacy codepage; the report uses en dashes
    # and middots, so print UTF-8 where the stream allows it.
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except (AttributeError, ValueError):
        pass
    parser = argparse.ArgumentParser(description='Grade a deployed host against the hosting build.')
    parser.add_argument('url', help='Host or URL to grade, e.g. https://www.spritehollowsgame.com')
    parser.add_argument('--build', default=str(DEFAULT_BUILD), help='Local hosting build to compare against.')
    parser.add_argument('--timeout', type=float, default=15.0, help='Per-request timeout in seconds.')
    args = parser.parse_args(argv)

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
    canonical = head.canonical
    og_image = head.meta.get('og:image', '')
    ld_ok, ld_types = json_ld_type(head.json_ld, 'VideoGame') if head.json_ld else (False, [])
    robots_path = build / 'robots.txt'
    sitemap_path = build / 'sitemap.xml'
    built_robots = robots_path.read_text(encoding='utf-8', errors='replace') if robots_path.is_file() else ''
    built_sitemap = sitemap_path.read_text(encoding='utf-8', errors='replace') if sitemap_path.is_file() else ''
    built_locs = sitemap_locs(built_sitemap)

    check('the build has an index to grade', bool(built), str(index_path))
    check('the build index declares a canonical link', bool(canonical), canonical or 'no rel=canonical')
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

    for route, want, kinds, label in (
        ('/', 200, HTML_TYPES, 'html'),
        ('/robots.txt', 200, TEXT_TYPES, 'text/plain'),
        ('/sitemap.xml', 200, {'application/xml', 'text/xml'}, 'xml'),
    ):
        code = status[route]
        kind = content_type(headers[route])
        if code is None:
            check(f'{route} answers', False, f'request failed: {body[route]}')
            continue
        if code in (301, 302, 307, 308):
            check(f'{route} is served directly', False,
                  f'{code} to {location_of(headers[route]) or "?"} - grade that host instead')
            continue
        check(f'{route} returns 200 {label}', code == 200,
              f'{code} {kind or "no content-type"}')
        check(f'{route} is served as {label}', kind in kinds, kind or 'no content-type')

    page = body.get('/') if isinstance(body.get('/'), str) else ''
    served = read_head(page)
    check('the served page carries the build canonical', bool(canonical) and served.canonical == canonical,
          served.canonical or 'no rel=canonical')
    served_ld, served_types = json_ld_type(served.json_ld, 'VideoGame') if served.json_ld else (False, [])
    check('the served page carries a VideoGame JSON-LD block', served_ld,
          ', '.join(served_types) or 'no @type found')

    # The crawler fetches the declared URL exactly, so grade that URL, not a
    # remade one. A deploy that forgot the asset under its own origin is a
    # separate failure, so grade both when the hosts differ.
    declared = urllib.parse.urljoin(target, og_image) if og_image else ''
    if declared:
        code, og_headers, og_body, _ = get(declared, args.timeout)
        check('the declared og:image returns 200',
              code == 200 and content_type(og_headers).startswith('image/'),
              f'{code} {content_type(og_headers) or "no content-type"} {declared}')
        own = origin_of(target) + urllib.parse.urlsplit(declared).path
        if origin_of(declared) != origin_of(target):
            code, own_headers, _, _ = get(own, args.timeout)
            check('the graded host serves the og:image itself',
                  code == 200 and content_type(own_headers).startswith('image/'),
                  f'{code} {content_type(own_headers) or "no content-type"} {own}')
    else:
        check('the declared og:image returns 200', False, 'the served page has no og:image')

    served_robots = body.get('/robots.txt') if isinstance(body.get('/robots.txt'), str) else ''
    served_sitemap = body.get('/sitemap.xml') if isinstance(body.get('/sitemap.xml'), str) else ''
    built_sitemap_url = urllib.parse.urljoin(canonical or target, 'sitemap.xml')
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

    canonical_origin = origin_of(canonical) if canonical else ''
    graded_origin = origin_of(target)
    if canonical_origin and graded_origin != canonical_origin:
        check('this non-canonical host tells crawlers noindex',
              noindexed(headers.get('/'), served),
          'no X-Robots-Tag: noindex and no robots meta tag')
    elif canonical_origin:
        check('the canonical host is indexable', not noindexed(headers.get('/'), served),
              'the canonical page is marked noindex')

    failures = [name for name, ok, _ in checks if not ok]
    print(f'\n{len(checks) - len(failures)} of {len(checks)} checks passed · {graded_origin}')
    if failures:
        print('failed: ' + '; '.join(failures))
    return min(len(failures), 125)


if __name__ == '__main__':
    sys.exit(main())
