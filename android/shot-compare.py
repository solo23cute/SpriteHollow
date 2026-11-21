#!/usr/bin/env python
"""Compare two release screenshot archives side by side.

    python android/shot-compare.py qa/releases/4.9.46 qa/releases/4.9.47
    python android/shot-compare.py old new --fail-over 20

Writes <out>/index.html (default qa/compare/<before>-vs-<after>) pairing each
screen's captures, with a per-screen change percentage and a highlighted
difference image, so a visual regression stands out. Screens that appear in
only one archive are listed as added or removed.

--fail-over PERCENT exits 1 when any screen changed more than that, which is
how the release gate blocks a build on unintended visual drift. Added and
removed screens never fail the limit: those are deliberate content changes.
"""

import base64
import html
import io
import json
import os
import re
import sys

try:
    from PIL import Image, ImageChops, ImageDraw
except ImportError:
    sys.exit('Pillow is required: pip install pillow')

# Variant captures are named home-<weather>-<phase>, so hyphens belong to the name.
NAME_RE = re.compile(r'-([a-z0-9-]+?)-(\d+x\d+)\.png$', re.I)
THUMB_WIDTH = 240
PIXEL_DELTA = 24

# hybridframes builds its cards in a host parked off-screen (left:-10000px) and
# grades computed styles, so its capture is whatever screen the app happens to be
# showing -- in practice the boot overlay, whose paint lands differently on every
# run. There is no layout in that frame for the pixel gate to compare, so it is
# skipped by name and said out loud; every on-screen capture is still gated.
OFFSCREEN_CAPTURES = {'hybridframes'}

PAGE = """<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>Sprite Hollow %(before)s vs %(after)s</title>
<style>
body{background:#141019;color:#f3ecff;font:15px/1.5 system-ui,sans-serif;margin:0;padding:24px}
h1{font-size:22px;margin:0 0 4px}
h2{font-size:13px;letter-spacing:.09em;text-transform:uppercase;color:#b9a6d8;margin:28px 0 10px}
p.note{color:#9d8fb5;margin:0}
ul.changes{color:#f0b6e4;font-size:13px;margin:10px 0 0;padding-left:18px}
article{background:#1d1725;border-radius:12px;padding:12px;margin:0 0 14px}
article.changed{border:1px solid #b93f8f}
article header{display:flex;gap:10px;align-items:center;margin-bottom:10px}
article header b{font-size:14px}
.badge{font-size:12px;padding:2px 8px;border-radius:999px;background:#2a2136;color:#b9a6d8}
.badge.changed{background:#5a1f45;color:#ffd7f1}
.badge.added{background:#1f3d2a;color:#c8f2d4}
.badge.removed{background:#43201f;color:#ffd4d1}
.shots{display:flex;gap:12px;flex-wrap:wrap}
figure{margin:0}
figure img{display:block;width:%(thumb)dpx;height:auto;border-radius:8px;background:#000}
figcaption{margin-top:6px;font-size:12px;color:#9d8fb5}
</style></head><body>
<h1>Sprite Hollow %(before)s &rarr; %(after)s</h1>
<p class="note">%(compared)d screen%(plural)s compared &middot; %(changed)d changed &middot; %(added)d added &middot; %(removed)d removed</p>
%(summary)s
%(sections)s
</body></html>
"""


def index_archive(directory):
    shots = {}
    for name in sorted(os.listdir(directory)):
        match = NAME_RE.search(name)
        if match:
            shots[(match.group(2), match.group(1))] = os.path.join(directory, name)
    return shots


def jpeg_uri(img):
    buffer = io.BytesIO()
    img.convert('RGB').save(buffer, 'JPEG', quality=82, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(buffer.getvalue()).decode('ascii')


def thumbnail(img):
    if img.width <= THUMB_WIDTH:
        return img.copy()
    height = max(1, round(img.height * THUMB_WIDTH / img.width))
    return img.resize((THUMB_WIDTH, height), Image.LANCZOS)


def load_masks(directory):
    """Volatile rectangles recorded by smoke-test.py, keyed (size, screen)."""
    masks = {}
    for name in sorted(os.listdir(directory)):
        if not name.endswith('-mask.json'):
            continue
        try:
            with open(os.path.join(directory, name), encoding='utf-8') as handle:
                data = json.load(handle)
        except (OSError, ValueError):
            continue
        for key, rects in (data or {}).items():
            screen, _, size = str(key).partition('|')
            masks.setdefault((size, screen), []).extend(r for r in rects if len(r) == 4)
    return masks


def masked(img, rects):
    """Paint live-state regions flat so they cannot count as drift."""
    if not rects:
        return img
    img = img.convert('RGB').copy()
    draw = ImageDraw.Draw(img)
    for x, y, width, height in rects:
        draw.rectangle([x, y, x + width - 1, y + height - 1], fill=(20, 16, 25))
    return img


def differences(before, after, rects=()):
    """Changed-pixel percentage plus an image marking where it changed."""
    before, after = masked(before, rects), masked(after, rects)
    if after.size != before.size:
        after = after.resize(before.size, Image.LANCZOS)
    delta = ImageChops.difference(before.convert('RGB'), after.convert('RGB')).convert('L')
    total = before.size[0] * before.size[1]
    percent = 100.0 * sum(delta.histogram()[PIXEL_DELTA + 1:]) / total
    mask = delta.point(lambda value: 255 if value > PIXEL_DELTA else 0)
    highlight = Image.eval(after.convert('RGB'), lambda value: int(value * 0.35))
    highlight.paste((255, 60, 200), mask=mask)
    return percent, highlight


def figure(img, caption, alt):
    return ('<figure><img src="%s" alt="%s"><figcaption>%s</figcaption></figure>'
            % (jpeg_uri(thumbnail(img)), html.escape(alt), html.escape(caption)))


def main():
    positional, options = [], {}
    args = sys.argv[1:]
    i = 0
    while i < len(args):
        if args[i].startswith('--'):
            options[args[i][2:]] = args[i + 1] if i + 1 < len(args) else ''
            i += 2
        else:
            positional.append(args[i])
            i += 1
    if len(positional) < 2:
        sys.exit('Usage: python android/shot-compare.py <before dir> <after dir> '
                 '[--out DIR] [--threshold PERCENT] [--fail-over PERCENT]')
    before_dir, after_dir = positional[0], positional[1]
    threshold = float(options.get('threshold', 1.0))
    before_label = os.path.basename(before_dir.rstrip('/\\')) or 'before'
    after_label = os.path.basename(after_dir.rstrip('/\\')) or 'after'
    out_dir = options.get('out') or os.path.join('qa', 'compare', '%s-vs-%s' % (before_label, after_label))

    before, after = index_archive(before_dir), index_archive(after_dir)
    mask_before, mask_after = load_masks(before_dir), load_masks(after_dir)
    if not before or not after:
        sys.exit('No captures found in %s or %s' % (before_dir, after_dir))
    os.makedirs(out_dir, exist_ok=True)

    articles = {}
    changes = []
    ignored = 0
    offscreen = set()
    counts = {'changed': 0, 'added': 0, 'removed': 0, 'same': 0}
    for key in sorted(set(before) | set(after)):
        size, screen = key
        if screen in OFFSCREEN_CAPTURES:
            offscreen.add(screen)
            continue
        percent = None
        parts = []
        if key not in before:
            state, badge = 'added', 'added'
        elif key not in after:
            state, badge = 'removed', 'removed'
        else:
            with Image.open(before[key]) as a_img, Image.open(after[key]) as b_img:
                # Either side may carry the mask; the geometry is shared per size.
                rects = mask_after.get(key) or mask_before.get(key) or []
                percent, highlight = differences(a_img, b_img, rects)
                ignored += len(rects)
                parts.append(figure(a_img, before_label, '%s %s' % (before_label, screen)))
                parts.append(figure(b_img, after_label, '%s %s' % (after_label, screen)))
                marked = thumbnail(highlight)
            state = 'changed' if percent >= threshold else 'same'
            badge = 'unchanged' if state == 'same' else 'changed · %.2f%%' % percent
            if rects:
                badge += ' · %d live region%s ignored' % (len(rects), '' if len(rects) == 1 else 's')
            if state == 'changed':
                parts.append(figure(marked, 'differences', 'differences %s' % screen))
        if key not in before:
            with Image.open(after[key]) as b_img:
                parts.append(figure(b_img, after_label, '%s %s' % (after_label, screen)))
        if key not in after:
            with Image.open(before[key]) as a_img:
                parts.append(figure(a_img, before_label, '%s %s' % (before_label, screen)))

        counts[state] += 1
        if state != 'same':
            changes.append((screen, size, state, percent))
        articles.setdefault(size, []).append(
            '<article class="%s"><header><b>%s</b><span class="badge %s">%s</span></header>'
            '<div class="shots">%s</div></article>'
            % (state, html.escape(screen), state, html.escape(badge), ''.join(parts)))

    summary = ''
    if changes:
        items = ''.join(
            '<li>%s &middot; %s &middot; %s%s</li>'
            % (html.escape(screen), html.escape(size), html.escape(state),
               '' if percent is None else ' (%.2f%% changed)' % percent)
            for screen, size, state, percent in changes)
        summary = '<ul class="changes">%s</ul>' % items

    sections = []
    for size in sorted(articles):
        sections.append('<h2>%s</h2>\n%s' % (html.escape(size), '\n'.join(articles[size])))

    page = PAGE % {
        'before': html.escape(before_label),
        'after': html.escape(after_label),
        'thumb': THUMB_WIDTH,
        'compared': counts['changed'] + counts['same'],
        'plural': '' if counts['changed'] + counts['same'] == 1 else 's',
        'changed': counts['changed'],
        'added': counts['added'],
        'removed': counts['removed'],
        'summary': summary,
        'sections': '\n'.join(sections),
    }
    out = os.path.join(out_dir, 'index.html')
    with open(out, 'w', encoding='utf-8', newline='\n') as handle:
        handle.write(page)
    peak = max([percent for _, _, _, percent in changes if percent is not None] or [0.0])
    print('%s (%d compared, %d changed, %d added, %d removed, peak %.2f%%, %d KB%s)'
          % (out, counts['changed'] + counts['same'], counts['changed'], counts['added'],
             counts['removed'], peak, os.path.getsize(out) // 1024,
             ', %d live region%s ignored' % (ignored, '' if ignored == 1 else 's') if ignored else ''))
    if offscreen:
        print('not gated (probe renders off-screen): %s'
              % ', '.join(sorted(offscreen)))

    limit = options.get('fail-over')
    if limit in (None, ''):
        return 0
    limit = float(limit)
    if limit <= 0:
        print('visual drift limit disabled')
        return 0
    # Without this the unbuffered error lines land above the summary line.
    sys.stdout.flush()
    over = [(screen, size, percent) for screen, size, state, percent in changes
            if state == 'changed' and percent is not None and percent > limit]
    if not over:
        print('visual drift: nothing over %.1f%%' % limit)
        return 0
    for screen, size, percent in over:
        print('VISUAL DRIFT: %s at %s changed %.2f%%, over the %.1f%% limit'
              % (screen, size, percent, limit), file=sys.stderr)
    print('Review %s, or rerun the release with VISUAL_MAX=<percent> to accept it.' % out, file=sys.stderr)
    return 1


if __name__ == '__main__':
    sys.exit(main())
