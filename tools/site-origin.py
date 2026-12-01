#!/usr/bin/env python
"""Keep every canonical URL in the repo pointing at one origin.

`site.json` holds the origin the game is actually served from, and it is the
one configured source for it. `index.html` has to carry it seven times
(canonical, og:url, og:image, twitter:image, and the JSON-LD url, image and
publisher), the atlas page and two in-game share strings carry it, and the
worker needs the bare host for its redirect and noindex policy. This rewrites
all of those from that one file, or reports the drift. `robots.txt` and
`sitemap.xml` are not carriers: the build generates both from `site.json` (see
tools/site_crawl.py).

    python tools/site-origin.py            # check; exit 1 when a file disagrees
    python tools/site-origin.py --write    # stamp every carrier from site.json

A second host on the project's own domain, or another Sites deployment host,
is drift too: a page cannot claim two homes at once.
"""

import argparse
import json
import pathlib
import re
import sys
from urllib.parse import urlsplit

ROOT = pathlib.Path(__file__).resolve().parents[1]
CONFIG = ROOT / 'site.json'

# Files that carry the origin, each with the one reference that says which
# origin it currently believes. Rewriting starts from that reference, so a file
# is repaired in full rather than only where it happens to name the old host.
CARRIERS = [
    ('index.html', r'<link rel="canonical" href="(https://[^/"]+)'),
    # The atlas page hard-codes absolute share URLs, because a link preview is
    # built by a crawler that never runs the page.
    ('src/atlas-page.js', r"const ATLAS_ORIGIN = '(https://[^']+)'"),
    # These two strings are copied into player-facing share text, so they must
    # follow the canonical origin even though they are not page metadata.
    ('src/data-farwild.js', r"const FARWILD_SHARE_URL = '(https://[^']+)'"),
    ('src/world-engine.js', r"Sprite Hollow · (https://[^']+)'"),
    # The worker needs a bare host, not a URL, for its redirect and noindex check.
    ('sites/worker.js', r"const CANONICAL_HOST = '(?:https?://)?([^'/]+)"),
]
# Prose that names the deployment; checked, but left for a human to reword.
PROSE = ['README.md', 'store/PLAY-UPLOAD.md', 'docs/release-runbook.md']

SELF_URL = re.compile(r'https?://([a-z0-9.-]+)', re.IGNORECASE)


def load_origin():
    try:
        config = json.loads(CONFIG.read_text(encoding='utf-8'))
    except FileNotFoundError:
        sys.exit(f'{CONFIG.name} is missing: it is the only home of the canonical origin.')
    except ValueError as error:
        sys.exit(f'{CONFIG.name} is not valid JSON: {error}')
    origin = str(config.get('canonicalOrigin') or '').strip().rstrip('/')
    parts = urlsplit(origin)
    if parts.scheme != 'https' or not parts.hostname or parts.path or parts.query:
        sys.exit(f'site.json canonicalOrigin must be a bare https origin, not {origin!r}')
    return origin


def current_origin(text, pattern):
    match = re.search(pattern, text)
    return match.group(1) if match else ''


def project_domain(wanted_host):
    """The project's own registrable domain, without a leading `www` label."""
    return wanted_host.split('.', 1)[-1]


def other_hosts(text, wanted_host):
    hosts = {host.lower() for host in SELF_URL.findall(text)}
    hosts.discard(wanted_host)
    domain = project_domain(wanted_host)
    return sorted(host for host in hosts
                  if host == domain
                  or host.endswith('.freebuff.page')
                  or host.endswith('.' + domain))


def foreign_hosts(text, wanted_host):
    """Hosts on the project's own domain that are not the canonical origin; a
    deployment doc may still name the preview environment, but it may not send
    anyone to a sibling domain this game does not serve from."""
    domain = project_domain(wanted_host)
    return [host for host in other_hosts(text, wanted_host)
            if host == domain or host.endswith('.' + domain)]


def main(argv=None):
    parser = argparse.ArgumentParser(description='Keep canonical URLs in step with site.json.')
    parser.add_argument('--write', action='store_true', help='Stamp the carriers from site.json.')
    args = parser.parse_args(argv)

    origin = load_origin()
    config = json.loads(CONFIG.read_text(encoding='utf-8'))
    wanted_host = urlsplit(origin).hostname
    failures = 0

    for name, pattern in CARRIERS:
        path = ROOT / name
        if not path.is_file():
            print(f'FAIL  {name} is missing')
            failures += 1
            continue
        with path.open(encoding='utf-8', newline='') as fh:
            text = fh.read()
        found = current_origin(text, pattern)
        if args.write:
            if not found:
                print(f'FAIL  {name} has no canonical reference to rewrite')
                failures += 1
                continue
            found_host = urlsplit(found).hostname if found.startswith('http') else found
            if found.startswith('http'):
                updated = text.replace(found.rstrip('/'), origin)
            else:
                updated = text.replace(found, wanted_host)
            if updated != text:
                path.write_text(updated, encoding='utf-8', newline='')
                print(f'wrote {name}  {found_host} -> {wanted_host}')
            else:
                print(f'ok    {name}  {wanted_host}')
            text = updated
            found = current_origin(text, pattern)

        found_host = urlsplit(found).hostname if found.startswith('http') else found
        strangers = other_hosts(text, wanted_host)
        if not found:
            print(f'FAIL  {name} names no canonical origin')
            failures += 1
        elif found_host != wanted_host:
            print(f'FAIL  {name} names {found_host}, site.json says {wanted_host}')
            failures += 1
        elif strangers:
            print(f'FAIL  {name} also links {", ".join(strangers)}')
            failures += 1
        else:
            print(f'PASS  {name}  {wanted_host}')

    # The worker holds a second home for the origin: the platform production
    # host it treats as "serving but not canonical". A re-created site gets a new
    # one, so a stale literal has to fail here rather than silently stop
    # matching the deployment.
    worker = ROOT / 'sites' / 'worker.js'
    worker_text = worker.read_text(encoding='utf-8') if worker.is_file() else ''
    platform = re.search(r"const PLATFORM_PRODUCTION_HOST = '([^']+)'", worker_text)
    platform_host = platform.group(1) if platform else ''
    switches = [re.search(r'const %s = (?:true|false);' % name, worker_text) for name in
                ('CANONICAL_LIVE', 'SPA_FALLBACK_404')]
    # site.json names the same platform host as the build's pre-live origin, so a
    # re-created site cannot leave one of them pointing at the previous one.
    pre_live = urlsplit(str(config.get('preLiveOrigin') or '')).hostname or ''
    if pre_live and pre_live != platform_host:
        print(f'FAIL  site.json preLiveOrigin is {pre_live}, the worker says {platform_host or "missing"}')
        failures += 1

    if not worker_text:
        print('FAIL  sites/worker.js is missing')
        failures += 1
    elif not platform_host or platform_host == wanted_host or not platform_host.endswith('.freebuff.page'):
        print(f'FAIL  worker platform host is {platform_host or "missing"}; it must be the '
              f'.freebuff.page production host, never {wanted_host}')
        failures += 1
    elif not all(switches):
        print('FAIL  worker lost CANONICAL_LIVE or SPA_FALLBACK_404')
        failures += 1
    else:
        print(f'PASS  worker host policy  {platform_host}')

    for name in PROSE:
        path = ROOT / name
        if not path.is_file():
            continue
        strangers = foreign_hosts(path.read_text(encoding='utf-8'), wanted_host)
        if strangers:
            print(f'FAIL  {name} still points at {", ".join(strangers)}')
            failures += 1
        else:
            print(f'PASS  {name}  no foreign host named')

    print(f'\ncanonical origin: {origin}')
    if failures:
        print(f'{failures} file(s) disagree with site.json' + ('' if args.write else '; rerun with --write'))
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
