#!/usr/bin/env python
"""Every page the hosting build ships has to stand on its own as a document.

`sites/site-publish` is what a crawler downloads: the game shell and the atlas.
`site_build_seo` grades the origin those pages point at; this grades the pages
themselves - a title a result can show, a description a result can quote, a
language, a heading, and titles that do not collide in an index.

    python tests/run_site_pages_seo_test.py
    python tools/gate.py --only site_pages_seo
"""

import os
import re
import struct
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLISH = os.path.join(ROOT, 'sites', 'site-publish')
CARD = os.path.join(PUBLISH, 'assets', 'brand', 'social-card-1200x630.png')
DESCRIPTION = (50, 170)

checks = []


def check(name, ok, detail=''):
    checks.append((name, bool(ok), str(detail)))


def meta(html, key):
    for tag in re.findall(r'<meta\b[^>]*>', html, re.I):
        if '"%s"' % key in tag or "'%s'" % key in tag:
            found = re.search(r'content=["\']([^"\']*)', tag, re.I)
            if found:
                return found.group(1).strip()
    return ''


def png_size(path):
    try:
        with open(path, 'rb') as handle:
            head = handle.read(24)
    except OSError:
        return (0, 0)
    if head[:8] != b'\x89PNG\r\n\x1a\n' or head[12:16] != b'IHDR':
        return (0, 0)
    return struct.unpack('>II', head[16:24])


def main():
    try:
        pages = sorted(name for name in os.listdir(PUBLISH) if name.endswith('.html'))
    except OSError:
        pages = []
    if not pages:
        check('the hosting build is staged', False, 'no HTML in sites/site-publish; run sites/build-sites.py')
        return report()

    title_failures, description_failures, language_failures, heading_failures = [], [], [], []
    titles = {}
    for name in pages:
        with open(os.path.join(PUBLISH, name), encoding='utf-8') as handle:
            html = handle.read()
        title = re.search(r'<title[^>]*>([^<]*)</title>', html, re.I)
        title = title.group(1).strip() if title else ''
        if not title:
            title_failures.append(name)
        else:
            titles.setdefault(title, []).append(name)
        description = meta(html, 'description')
        if not DESCRIPTION[0] <= len(description) <= DESCRIPTION[1]:
            description_failures.append('%s %d' % (name, len(description)))
        if not re.search(r'<html[^>]+\blang=["\'][a-z]{2}', html, re.I):
            language_failures.append(name)
        if not re.search(r'<h1[\s>]', html, re.I):
            heading_failures.append(name)

    check('every shipped page declares a title', not title_failures,
          ', '.join(title_failures) or ', '.join(pages))
    # Literal, not formatted: check_registry reads the source for this name.
    check('every page has a meta description of 50 to 170 characters',
          not description_failures, ', '.join(description_failures) or ', '.join(pages))
    clashes = [' = '.join(sorted(names)) for names in titles.values() if len(names) > 1]
    check('page titles are unique', not clashes, '; '.join(clashes) or '%d titles' % len(titles))
    check('every page declares a language', not language_failures,
          ', '.join(language_failures) or ', '.join(pages))
    check('every page has an h1', not heading_failures, ', '.join(heading_failures) or ', '.join(pages))

    width, height = png_size(CARD)
    check('the share card is at least 1200 by 630', (width, height) >= (1200, 630),
          '%dx%d' % (width, height))
    return report()


def report():
    width = max(len(name) for name, _, _ in checks)
    failures = 0
    for name, ok, detail in checks:
        if not ok:
            failures += 1
        print('%s %s%s' % ('PASS' if ok else 'FAIL', name.ljust(width), ('  - ' + detail) if detail else ''))
    print('OVERALL: %s (%d checks)' % ('PASS' if not failures else 'FAIL', len(checks)))
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
