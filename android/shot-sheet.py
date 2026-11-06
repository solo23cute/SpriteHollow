#!/usr/bin/env python
"""Build a self-contained contact sheet from the release gate's screenshots.

    python android/shot-sheet.py qa/releases/4.9.47 4.9.47

Images are inlined as data URIs, downscaled to 320px wide when Pillow is
available (the full captures stay beside the sheet), and the per-size smoke
logs are embedded, so the single index.html opens on its own — from the preview
panel, a file manager or a copied folder — without the sibling files.
"""

import base64
import html
import io
import os
import re
import sys

try:
    from PIL import Image
except ImportError:  # Pillow is optional; the sheet just gets heavier.
    Image = None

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
details{background:#1d1725;border-radius:10px;padding:10px 12px;margin:8px 0}
summary{cursor:pointer;color:#c9a9ff;font-size:13px}
pre{white-space:pre-wrap;font-size:12px;color:#b9a6d8;margin:8px 0 0}
</style></head><body>
<h1>Sprite Hollow %(version)s</h1>
<p class="note">%(count)d screenshot%(plural)s from the release smoke gate.</p>
%(sections)s
%(logs)s
</body></html>
"""


def data_uri(path, width=320):
    """Inline a capture, shrinking it so a whole release stays one light file."""
    if Image is not None:
        with Image.open(path) as img:
            if img.width > width:
                height = max(1, round(img.height * width / img.width))
                thumb = img.convert('RGB').resize((width, height), Image.LANCZOS)
                buffer = io.BytesIO()
                # JPEG: lossless PNG thumbnails of these gradients still cost
                # about 100 KB each, which keeps the sheet too heavy to open.
                thumb.save(buffer, 'JPEG', quality=82, optimize=True)
                return 'data:image/jpeg;base64,' + base64.b64encode(buffer.getvalue()).decode('ascii')
    with open(path, 'rb') as handle:
        return 'data:image/png;base64,' + base64.b64encode(handle.read()).decode('ascii')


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
            '<figure><img src="%(src)s" alt="%(name)s"><figcaption>%(screen)s</figcaption></figure>'
            % {
                'src': data_uri(os.path.join(directory, name)),
                'name': html.escape(name),
                'screen': html.escape(screen),
            }
            for screen, name in sorted(groups[size]))
        sections.append('<h2>%s</h2><div class="grid">%s</div>' % (html.escape(size), cards))

    log_block = ''
    logs = sorted(f for f in os.listdir(directory) if f.endswith('.log'))
    if logs:
        parts = []
        for name in logs:
            with open(os.path.join(directory, name), encoding='utf-8', errors='replace') as handle:
                text = handle.read()
            parts.append('<details><summary>%s</summary><pre>%s</pre></details>'
                         % (html.escape(name), html.escape(text)))
        log_block = '<h2>Smoke logs</h2>%s' % ''.join(parts)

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
    print('%s (%d screenshots, %d KB)' % (out, len(names), os.path.getsize(out) // 1024))


if __name__ == '__main__':
    main()
