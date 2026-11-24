"""Redraw the launcher icon's eyes at the size the game draws them.

The shipped icon art once had a thin pink eye rim with a 19px pupil inside it:
the game draws a furry puffle with a tall dark eye that fills its rim, so the
icon read as two small dots behind a pair of glasses.

This finds the rim and the pupil in each packaged icon PNG, then repaints the
eye inside the rim with the game's own proportions (a tall oval plus the two
gloss highlights from `eyeMarkup`). Everything else in the art is untouched, so
it stays safe to run after any icon rebuild. The rim's inside is cleared before
the new eye is drawn, so a variant can bring a too-large eye back down as well
as grow a small one.

A regenerated icon that comes back with a dot eye is refused by
`tools/check-launcher-icon.py`, and `tests/run_launcher_icon_test.py` runs that
check in the gate: rebuild the art, then repaint the eyes with this tool.

    python tools/fix-launcher-eyes.py            # previews in .artifacts/icon-eyes
    python tools/fix-launcher-eyes.py --write    # repaint the packaged PNGs
"""

import argparse
import pathlib
import sys

from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / '.artifacts' / 'icon-eyes'

ICONS = (
    'android/res/drawable/ic_launcher_foreground.png',
    'android/res/mipmap-anydpi/ic_launcher.png',
    'icon.png',
)

SS = 4                  # supersample factor while painting
DARK = (29, 23, 52)     # the game's #1d1734 eye ink

# Eye size as a share of the rim's inner box. `settled` is what ships: it keeps
# the game's tall dark eye while leaving a sliver of body colour inside the pink
# rim, so the rim reads as a ring around the eye instead of a fringe behind a
# black pill. 1.0 fills the box edge to edge; 1.08 crops the rim.
VARIANTS = {'settled': 0.90, 'rim': 1.0, 'bold': 1.08}
DEFAULT_VARIANT = 'settled'


def pink_pixels(im):
    px = im.load()
    w, h = im.size
    out = set()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y] if len(px[x, y]) == 4 else (*px[x, y], 255)
            if a > 200 and r > 200 and g < 175 and 140 < b < 225:
                out.add((x, y))
    return out


def components(points):
    seen, out = set(), []
    for p in points:
        if p in seen:
            continue
        stack, comp = [p], []
        seen.add(p)
        while stack:
            cx, cy = stack.pop()
            comp.append((cx, cy))
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    q = (cx + dx, cy + dy)
                    if q in points and q not in seen:
                        seen.add(q)
                        stack.append(q)
        out.append(comp)
    return out


def rims(im):
    """The two eye rims: the largest pink blobs that are taller than wide.

    Hearts on the feet are pink too, but they are wider than they are tall, so
    the aspect test keeps them out.
    """
    found = []
    for comp in components(pink_pixels(im)):
        xs = [p[0] for p in comp]
        ys = [p[1] for p in comp]
        w, h = max(xs) - min(xs) + 1, max(ys) - min(ys) + 1
        if w < 20 or h < 20 or w >= h:
            continue
        found.append({'box': (min(xs), min(ys), w, h), 'area': len(comp)})
    found.sort(key=lambda r: r['area'], reverse=True)
    return found[:2]


def stroke_of(im, rim):
    """Thickness of the rim, measured across its widest horizontal line."""
    px = im.load()
    x0, y0, w, h = rim['box']
    cy = y0 + h // 2
    best = 0
    run = 0
    for x in range(x0 - 2, x0 + w + 2):
        r, g, b, a = px[x, cy] if len(px[x, cy]) == 4 else (*px[x, cy], 255)
        hit = a > 200 and r > 200 and g < 175 and 140 < b < 225
        run = run + 1 if hit else 0
        best = max(best, run)
    return max(2, best)


def eye_ink(im, rim):
    """The dark ink the art already uses for the pupil."""
    px = im.load()
    x0, y0, w, h = rim['box']
    counts = {}
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            r, g, b, a = px[x, y] if len(px[x, y]) == 4 else (*px[x, y], 255)
            if a > 200 and max(r, g, b) < 70:
                counts[(r, g, b)] = counts.get((r, g, b), 0) + 1
    if not counts:
        return DARK
    return max(counts.items(), key=lambda kv: kv[1])[0]


def clear_interior(im, rim, stroke):
    """Wipe the rim's inside back to body colour, so the eye can go either way.

    The paint is additive: drawing a smaller eye over a bigger one would leave
    the bigger one showing. Only the old eye's dark pixels are replaced, inside
    an ellipse a couple of pixels larger than the rim's opening: a square wipe
    over the whole box eats the rim's top and bottom arcs, and wiping every
    pixel also flattens the body's shading. Each row is filled from the body
    just outside the rim on both sides, which follows that shading closely
    enough for the sliver the eye leaves visible.
    """
    px = im.load()
    x0, y0, w, h = rim['box']
    cx, cy = x0 + (w - 1) / 2, y0 + (h - 1) / 2
    rx, ry = max(1, (w - 2 * stroke) / 2), max(1, (h - 2 * stroke) / 2)
    out = im.copy()
    op = out.load()
    reach = 2.0          # the old eye's antialiased edge sits just outside the rim opening
    for y in range(max(0, y0), min(im.height, y0 + h)):
        left = px[max(0, x0 - 2), y]
        right = px[min(im.width - 1, x0 + w + 1), y]
        for x in range(max(0, x0), min(im.width, x0 + w)):
            nx, ny = (x - cx) / (rx + reach), (y - cy) / (ry + reach)
            if nx * nx + ny * ny > 1.0:
                continue
            r, g, b, a = px[x, y]
            # Body, blush and the pink rim are all light; only the eye is dark.
            if a < 200 or max(r, g, b) >= 150:
                continue
            t = min(1.0, max(0.0, (x - (cx - rx)) / (2 * rx)))
            op[x, y] = tuple(round(left[i] + (right[i] - left[i]) * t) for i in range(4))
    return out


def paint_eye(im, rim, fill, ink):
    """Repaint one eye inside its rim, at SS times the resolution."""
    x0, y0, w, h = rim['box']
    stroke = stroke_of(im, rim)
    inner_w, inner_h = max(4, w - 2 * stroke), max(4, h - 2 * stroke)
    ew, eh = inner_w * fill, inner_h * fill
    cx, cy = x0 + w / 2, y0 + h / 2

    layer = Image.new('RGBA', (im.width * SS, im.height * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    box = ((cx - ew / 2) * SS, (cy - eh / 2) * SS, (cx + ew / 2) * SS, (cy + eh / 2) * SS)
    d.ellipse(box, fill=ink + (255,))

    # The game's gloss: a big highlight up and to the right, a dim one below
    # left, both scaled to the eye rather than fixed pixels.
    glint = ((cx + ew * 0.16 - ew * 0.20) * SS, (cy - eh * 0.30 - eh * 0.17) * SS,
             (cx + ew * 0.16 + ew * 0.20) * SS, (cy - eh * 0.30 + eh * 0.17) * SS)
    d.ellipse(glint, fill=(255, 255, 255, 255))
    small = ew * 0.09
    sx, sy = cx - ew * 0.17, cy + eh * 0.28
    d.ellipse(((sx - small) * SS, (sy - small * 0.9) * SS,
               (sx + small) * SS, (sy + small * 0.9) * SS), fill=(255, 255, 255, 150))

    layer = layer.resize(im.size, Image.LANCZOS)
    out = im.copy()
    out.alpha_composite(layer)
    return out


def face(img, variant):
    found = rims(img)
    if len(found) != 2:
        raise SystemExit('found %d eye rims in the icon, expected 2' % len(found))
    left, right = sorted(found, key=lambda r: r['box'][0])
    out = img
    for rim in (left, right):
        ink = eye_ink(img, rim)
        out = paint_eye(clear_interior(out, rim, stroke_of(out, rim)), rim,
                        VARIANTS[variant], ink)
    return out, found


def ink_share(im, rim):
    """Dark ink as a share of the rim's inner box: the dot eye scores ~10%."""
    px = im.load()
    x0, y0, w, h = rim['box']
    stroke = stroke_of(im, rim)
    inner = max(1, (w - 2 * stroke) * (h - 2 * stroke))
    ink = 0
    for y in range(y0 + stroke, y0 + h - stroke):
        for x in range(x0 + stroke, x0 + w - stroke):
            r, g, b, a = px[x, y] if len(px[x, y]) == 4 else (*px[x, y], 255)
            if a > 200 and max(r, g, b) < 70:
                ink += 1
    return 100.0 * ink / inner


def body_width(im):
    if im.mode == 'RGBA':
        solid = im.split()[3].point(lambda v: 255 if v >= 200 else 0).getbbox()
    else:
        solid = im.getbbox()
    return solid[2] - solid[0]


def plate_tile(fg, side, plate_path):
    plate = Image.open(plate_path).convert('RGBA')
    off = (512 - 341) // 2
    flat = Image.alpha_composite(plate, fg.convert('RGBA')).crop((off, off, off + 341, off + 341))
    mask = Image.new('L', (side, side), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, side - 1, side - 1), fill=255)
    card = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    card.paste(flat.resize((side, side), Image.LANCZOS), (0, 0), mask)
    return card


def sheet(before, afters, legacy_before, legacy_after):
    pad, home, small = 24, 158, 48
    plate = ROOT / 'android/res/drawable/ic_launcher_background.png'
    face_b = before.crop((150, 190, 360, 340))
    tiles = [('now', face_b)] + [(name, fg.crop((150, 190, 360, 340))) for name, fg in afters]
    width = pad + len(tiles) * (face_b.width * 2 + pad) + 300
    out = Image.new('RGBA', (width, 1180), (250, 250, 253, 255))
    d = ImageDraw.Draw(out)
    d.rectangle((0, 0, width, 78), fill=(12, 18, 34, 255))
    d.text((pad, 14), 'Sprite Hollow launcher icon: eye size next to the game', fill=(255, 255, 255, 255))
    d.text((pad, 32), 'The game draws a tall dark eye that fills its rim. The shipped icon has a 19px pupil '
           'inside a 59x70 rim.', fill=(168, 186, 214, 255))
    d.text((pad, 50), 'Left: current art, then each repainted eye. Zoom 2x, real launcher size below.',
           fill=(168, 186, 214, 255))

    x = pad
    for label, im in tiles:
        big = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
        out.alpha_composite(big.convert('RGBA'), (x, 96))
        d.text((x, 96 + big.height + 6), label, fill=(30, 34, 44, 255))
        x += big.width + pad

    y = 96 + face_b.height * 2 + 40
    d.text((pad, y), 'At launcher size, over the icon plate', fill=(30, 34, 44, 255))
    y += 20
    cards = [('now', plate_tile(before, home, plate))]
    cards += [(n, plate_tile(fg, home, plate)) for n, fg in afters]
    cards.append(('now 48px', plate_tile(before, small, plate)))
    cards += [(n + ' 48px', plate_tile(fg, small, plate)) for n, fg in afters]
    x = pad
    for label, im in cards:
        out.alpha_composite(im, (x, y))
        d.text((x, y + im.height + 8), label, fill=(30, 34, 44, 255))
        x += im.width + pad

    y += home + 44
    d.text((pad, y), 'Legacy / maskable icon (mipmap-anydpi + icon.png)', fill=(30, 34, 44, 255))
    y += 20
    x = pad
    for label, im in (('now', legacy_before), ('repainted', legacy_after)):
        tile = im.resize((256, 256), Image.LANCZOS)
        out.alpha_composite(tile.convert('RGBA'), (x, y))
        d.text((x, y + 262), label, fill=(30, 34, 44, 255))
        x += 272

    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / 'eyes-compare.png'
    out.convert('RGB').save(path)
    print('wrote', path.relative_to(ROOT), out.size)


def main():
    parser = argparse.ArgumentParser(description='Repaint the launcher icon eyes at game size.')
    parser.add_argument('--write', action='store_true', help='repaint the packaged PNGs')
    parser.add_argument('--variant', choices=sorted(VARIANTS), default=DEFAULT_VARIANT)
    args = parser.parse_args()

    results = []
    for rel in ICONS:
        img = Image.open(ROOT / rel)
        before = img.convert('RGBA')
        after, found = face(before, args.variant)
        rim = found[0]['box']
        print('%-46s rim %s  eye ink %5.1f%% -> %5.1f%% of the inner rim  rim/body %4.1f%%'
              % (rel, rim, ink_share(before, found[0]), ink_share(after, found[0]),
                 100 * rim[2] / body_width(before)))
        results.append((rel, img, after))

    fg_b = Image.open(ROOT / ICONS[0]).convert('RGBA')
    afters = [(name, face(fg_b, name)[0]) for name in sorted(VARIANTS)]
    legacy_b = Image.open(ROOT / ICONS[1]).convert('RGBA')
    legacy_a = face(legacy_b, args.variant)[0]
    sheet(fg_b, afters, legacy_b, legacy_a)

    if args.write:
        for rel, original, after in results:
            path = ROOT / rel
            if original.mode == 'RGB':
                after.convert('RGB').save(path)
            else:
                after.save(path)
            print('wrote', rel)
    else:
        print('previews only; pass --write to repaint the packaged PNGs')


if __name__ == '__main__':
    sys.exit(main())
