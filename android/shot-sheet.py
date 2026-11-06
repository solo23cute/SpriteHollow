#!/usr/bin/env python
"""Build a reviewable contact sheet from the release gate's screenshots.

    python android/shot-sheet.py qa/releases/4.9.47 4.9.47

Groups captures by viewport size and links the per-size smoke logs, so a
release can be eyeballed in a browser without hunting through files.
"""

import html
import os
import re
import sys

NAME_RE = re.compile(r'-([a-z]+)-(\d+x\d+)\.png$', re.I)

PAGE = """<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>Sprite Hollow %(version)s screenshots</title>
<style>
body{background:#141019;color:#f3ecff;font:15px/1.5 system-ui,sans-serif;margin:0;padding:24px}
h1{font-size:22px;margin:0 0 4px}
h2{font-size:13px;letter-spacing:.09em;text-transform:uppercase;color:#b9a6d8;margin:28px 0 10px}
p.note{color:#9d8fb5;margin:0}
.grid{display:flex;flex-wrap:wrap;gap:14px}
figure{margin:0;background:#1d1725;border-radius:12px;padding:10px}
figure img{display:block;width:260px;height:auto;border-radius:8px;background:#000}
figcaption{margin-top:8px;font-size:13px;color:#cdbde6}
a{color:#c9a9ff}
ul{color:#9d8fb5;font-size:13px;padding-left:18px}
</style></head><body>
<h1>Sprite Hollow %(version)s</h1>
<p class="note">%(count)d screenshot%(plural)s from the release smoke gate.</p>
%(sections)s
%(logs)s
</body></html>
"""


def main():
    if len(sys.argv) < 2:
        sys.exit('Usage: python android/shot-sheet.py <shot dir> [version]')
    directory = sys.argv[1]
    version = sys.argv[2] if len(sys.argv) > 2 else os.path.basename(directory.rstrip('/\\'))
    if not os.path.isdir(directory):
        sys.exit('No such directory: %s' % directory)
    names = sorted(f for f in os.listdir(directory) if f.lower().endswith('.png'))
    if not names:
        sys.exit('No screenshots in %s' % directory)

    groups = {}
    for name in names:
        match = NAME_RE.search(name)
        size = match.group(2) if match else 'other'
        screen = match.group(1) if match else name
        groups.setdefault(size, []).append((screen, name))

    sections = []
    for size in sorted(groups):
        cards = ''.join(
            '<figure><a href="%(name)s"><img src="%(name)s" alt="%(name)s" loading="lazy"></a>'
            '<figcaption>%(screen)s</figcaption></figure>'
            % {'name': html.escape(name), 'screen': html.escape(screen)}
            for screen, name in sorted(groups[size]))
        sections.append('<h2>%s</h2><div class="grid">%s</div>' % (html.escape(size), cards))

    logs = sorted(f for f in os.listdir(directory) if f.endswith('.log'))
    log_block = ''
    if logs:
        items = ''.join('<li><a href="%s">%s</a></li>' % (html.escape(f), html.escape(f)) for f in logs)
        log_block = '<h2>Smoke logs</h2><ul>%s</ul>' % items

    page = PAGE % {
        'version': html.escape(version),
        'count': len(names),
        'plural': '' if len(names) == 1 else 's',
        'sections': '\n'.join(sections),
        'logs': log_block,
    }
    out = os.path.join(directory, 'index.html')
    with open(out, 'w', encoding='utf-8', newline='\n') as handle:
        handle.write(page)
    print('%s (%d screenshots)' % (out, len(names)))


if __name__ == '__main__':
    main()
