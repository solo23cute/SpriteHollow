#!/usr/bin/env python
"""Content-hash every local ``?v=`` stamp a page ships.

The service worker treats a ``?v=`` URL as immutable and serves it from cache, so
a stylesheet edited without a new stamp keeps serving the old bytes. That failure
has already cost two live debugging rounds (a dock CSS change invisible until the
query was bumped by hand), and docs/release-runbook.md lists "stale web-asset
stamps" as a known failure mode. Hand-bumped versions cannot be enforced, but a
content hash can: editing the file changes its stamp automatically, and a stale
stamp is a hard failure instead of a cached surprise.

The boot tags already work this way (``boot-bundle.py`` writes the bundle's own
digest), so this tool uses the same 10-character sha256 prefix for every local
``href``/``src`` in the page and leaves remote URLs alone.

A hand-written numeric stamp keeps its number and gains the digest
(``styles.css?v=4.20.52-9d1f...``): the number is the release floor two suites
assert, and the suffix is what makes an edit change the URL. The tool never
invents a number, so it can never claim a release that did not happen.

    python tools/stamp-assets.py             # report stale stamps, exit 1 if any
    python tools/stamp-assets.py --write     # rewrite the pages in place
    python tools/stamp-assets.py --page index.html --check
"""

import argparse
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# href="styles.css?v=4.20.52" / src="src/boot/core.min.js?v=73649e9f19"
# Only relative css/js references: a scheme or protocol-relative URL is not ours.
TAG = re.compile(
    r'(?P<attr>href|src)="(?P<path>(?![a-zA-Z][a-zA-Z0-9+.-]*:|//)[^"?#]+\.(?:css|js))'
    r'(?:\?v=(?P<stamp>[^"&]*))?"'
)

DEFAULT_PAGES = ['index.html', 'hollowdex.html', 'codex.html', 'puffledex.html']

# 4.20.52, 86, or already stamped: 4.20.52-9d1f0c2b7e
NUMBERED = re.compile(r'^(?P<base>\d+(?:\.\d+)*)(?:-(?P<hash>[0-9a-f]{10}))?$')


# Line endings are a checkout policy, not content. Hash the LF form so one
# committed stamp is correct on a Windows checkout (autocrlf hands the file back
# as CRLF) and on a Linux one. Without this, every asset whose repository form
# is LF reads stale in any fresh clone that checks it out as CRLF.
CRLF = bytes([13, 10])
LF = bytes([10])


def digest(path):
    return hashlib.sha256(path.read_bytes().replace(CRLF, LF)).hexdigest()[:10]


def wanted_stamp(current, content_hash):
    """Keep a release number, maintain the digest that follows it."""
    # A digest of ten digits is indistinguishable from a release number by
    # shape, so trust the bytes first: an exact digest is already correct and
    # must not gain a second copy of itself.
    if current and current == content_hash:
        return current
    numbered = NUMBERED.match(current or '')
    if numbered:
        return '%s-%s' % (numbered.group('base'), content_hash)
    return content_hash


def scan(page, base=None):
    """Return (rows, rewritten_text) for one page.

    Each row is (relative path, current stamp or None, wanted stamp or None);
    a None wanted stamp means the file the page names does not exist.
    """
    text = page.read_text(encoding='utf-8')
    base = base or page.parent
    rows = []

    def replace(match):
        rel = match.group('path')
        target = (base / rel).resolve()
        if not target.is_file():
            rows.append((rel, match.group('stamp'), None))
            return match.group(0)
        wanted = wanted_stamp(match.group('stamp'), digest(target))
        rows.append((rel, match.group('stamp'), wanted))
        if match.group('stamp') == wanted:
            return match.group(0)
        return '%s="%s?v=%s"' % (match.group('attr'), rel, wanted)

    return rows, TAG.sub(replace, text), text


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true', help='report stale stamps and exit 1 (the default)')
    parser.add_argument('--write', action='store_true', help='rewrite stale stamps instead of only reporting')
    parser.add_argument('--page', action='append', default=None, help='page to stamp (repeatable; default index.html)')
    parser.add_argument('--base', default=None, help='folder relative paths resolve from (default: the page folder)')
    args = parser.parse_args()
    pages = [ROOT / name for name in (args.page or DEFAULT_PAGES)]

    stale = []
    missing = []
    rewritten = []
    for page in pages:
        if not page.is_file():
            print('FAIL missing page - %s' % page)
            return 1
        rows, new_text, old_text = scan(page, (ROOT / args.base) if args.base else None)
        for rel, have, want in rows:
            if want is None:
                missing.append('%s -> %s' % (page.name, rel))
            elif have != want:
                stale.append('%s -> %s (%s -> %s)' % (page.name, rel, have or 'none', want))
        if args.write and new_text != old_text:
            page.write_text(new_text, encoding='utf-8', newline='\n')
            rewritten.append(page.name)

    for page in pages:
        count = len(scan(page, (ROOT / args.base) if args.base else None)[0])
        print('PASS %s - %d local assets stamped' % (page.name, count))
    if missing:
        print('FAIL asset missing - %s' % ', '.join(missing))
    if stale and not args.write:
        print('FAIL stale stamp%s - %s' % ('s' if len(stale) > 1 else '', '; '.join(stale)))
    elif stale and args.write:
        print('PASS rewrote %s - %d stamp%s' % (', '.join(rewritten), len(stale), 's' if len(stale) > 1 else ''))
    if missing:
        return 1
    return 0 if args.write or not stale else 1


if __name__ == '__main__':
    sys.exit(main())
