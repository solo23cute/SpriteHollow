"""Carve the puffle's face out of the Android 13 monochrome layer.

The themed icon tints a single-colour silhouette over the system plate. The
shipped silhouette is solid, so the themed icon is a featureless blob: no eyes,
no smile, nothing to recognise. Cutting the face out of the layer lets the
plate show through where the eyes and mouth are, which is what every themed
icon with a real face does.

The silhouette is drawn a little smaller than the colour foreground, so the
holes are scaled by the same ratio before they are cut.

    python tools/build-launcher-monochrome.py            # tinted previews only
    python tools/build-launcher-monochrome.py --write    # replace the layer
"""

import argparse
import pathlib

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / '.artifacts' / 'icon-eyes'
FOREGROUND = ROOT / 'android/res/drawable/ic_launcher_foreground.png'
MONOCHROME = ROOT / 'android/res/drawable/ic_launcher_monochrome.png'
PLATE = ROOT / 'android/res/drawable/ic_launcher_background.png'
CANVAS = 512
SOLID = 200
VISIBLE = 341

# What the launcher tints the layer with, over the plate it draws for themed
# icons: Material You's light and dark pairs.
TINTS = {
    'light': {'bg': (232, 222, 248), 'tint': (79, 55, 139), 'wall': (238, 240, 247),
              'ink': (28, 27, 33, 255), 'muted': (90, 96, 112, 255)},
    'dark': {'bg': (43, 36, 58), 'tint': (208, 188, 255), 'wall': (18, 20, 28),
             'ink': (230, 228, 238, 255), 'muted': (160, 166, 182, 255)},
}


def ink(im):
    """The face as the art draws it: eye ink and the open mouth."""
    px = im.load()
    mask = Image.new('L', im.size, 0)
    mp = mask.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a >= SOLID and max(r, g, b) < 70:
                mp[x, y] = 255
    return mask


def widest(alpha, lo=190, hi=330):
    """Widest run of solid pixels in the face band, the head's own equator.

    A run rather than the row's full extent: the colour art carries sparkles
    out at the sides of this band, and rim-to-rim would measure those instead
    of the head. Meaningful only on a solid silhouette, which is what a
    rebuild produces; main() refuses to cut an already-cut layer.
    """
    px = alpha.load()
    best = run = 0
    for y in range(lo, hi):
        run = 0
        for x in range(CANVAS):
            run = run + 1 if px[x, y] >= SOLID else 0
            best = max(best, run)
    return best


def scale_of(fg, mono):
    """How much smaller the silhouette is than the art's body, head for head.

    Measured on each image's widest row rather than on a fixed row: the two
    draws are different renders, so the silhouette is not the colour body
    scaled, and a single shared row puts the face off centre.
    """
    fw = widest(fg.split()[3])
    mw = widest(mono.split()[3])
    return (mw / fw) if fw else 1.0


def scale_mask(mask, factor):
    """Scale a mask about the canvas centre, keeping it crisp."""
    cx = cy = CANVAS / 2
    small = mask.resize((max(1, round(CANVAS * factor)), max(1, round(CANVAS * factor))),
                        Image.LANCZOS)
    out = Image.new('L', (CANVAS, CANVAS), 0)
    out.paste(small, (round(cx - cx * factor), round(cy - cy * factor)))
    return out


def holes(mono, factor, grow=1):
    """Face holes cut to sit inside the silhouette, with edges closed after scaling."""
    mask = scale_mask(ink(Image.open(FOREGROUND).convert('RGBA')), factor)
    mask = mask.point(lambda v: 255 if v >= 110 else 0)
    if grow:
        mask = mask.filter(ImageFilter.MaxFilter(1 + 2 * grow))
    # Nothing outside the silhouette can be a hole; it would only soften its edge.
    return ImageChops.darker(mask, mono.split()[3].point(lambda v: 255 if v >= 250 else 0))


def layer(base, hole_mask):
    white = Image.new('RGBA', (CANVAS, CANVAS), (255, 255, 255, 255))
    white.putalpha(ImageChops.subtract(base.split()[3], hole_mask))
    return white


def crop_visible(im, side):
    off = (CANVAS - VISIBLE) // 2
    return im.crop((off, off, off + VISIBLE, off + VISIBLE)).resize((side, side), Image.LANCZOS)


def shaped(flat, side):
    mask = Image.new('L', (side, side), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, side - 1, side - 1), fill=255)
    card = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    card.paste(crop_visible(flat, side), (0, 0), mask)
    return card


def themed(face_layer, scheme, side):
    sheet = TINTS[scheme]
    plate = Image.new('RGBA', (CANVAS, CANVAS), sheet['bg'] + (255,))
    tint = Image.new('RGBA', (CANVAS, CANVAS), sheet['tint'] + (255,))
    tint.putalpha(face_layer.split()[3])
    return shaped(Image.alpha_composite(plate, tint), side)


def colour(side):
    plate = Image.open(PLATE).convert('RGBA')
    fg = Image.open(FOREGROUND).convert('RGBA')
    return shaped(Image.alpha_composite(plate, fg), side)


def sheet(before, after, scale):
    pad, home, zoom = 22, 158, 3
    out = Image.new('RGBA', (pad * 8 + home * 4 + home * zoom * 2, 790), (250, 250, 253, 255))
    d = ImageDraw.Draw(out)
    font = ImageFont.load_default()
    d.rectangle((0, 0, out.width, 62), fill=(12, 18, 34, 255))
    d.text((pad, 12), 'Sprite Hollow: Android 13 themed icon, before and after the face cut-outs',
           font=font, fill=(255, 255, 255, 255))
    d.text((pad, 32), 'The silhouette is %.2f the size of the colour art, so the holes are scaled to '
           'match. Real launcher size %dpx, plus 3x.' % (scale, home),
           font=font, fill=(168, 186, 214, 255))

    x, y = pad, 80
    entries = [
        ('colour', colour(home)),
        ('themed, now', themed(before, 'light', home)),
        ('themed, light', themed(after, 'light', home)),
        ('themed, dark', themed(after, 'dark', home)),
    ]
    for label, im in entries:
        out.alpha_composite(im, (x, y))
        d.text((x, y + home + 6), label, font=font, fill=(30, 34, 44, 255))
        x += home + pad

    x = pad + (home + pad) * 4
    for label, im in (('now 3x', themed(before, 'light', home * zoom // 2)),
                      ('after 3x', themed(after, 'light', home * zoom // 2))):
        out.alpha_composite(im, (x, y))
        d.text((x, y + im.height + 6), label, font=font, fill=(30, 34, 44, 255))
        x += im.width + pad

    y += home + 46
    for scheme in ('light', 'dark'):
        wall = Image.new('RGBA', (out.width - 2 * pad, 210), TINTS[scheme]['wall'] + (255,))
        out.alpha_composite(wall, (pad, y))
        d.text((pad + 12, y + 10), 'Home screen, %s wallpaper' % scheme, font=font,
               fill=TINTS[scheme]['muted'])
        cx = pad + 30
        for label, im in (('colour', colour(home)), ('themed now', themed(before, scheme, home)),
                          ('themed with face', themed(after, scheme, home))):
            out.alpha_composite(im, (cx, y + 34))
            d.text((cx, y + 34 + home + 6), label, font=font, fill=TINTS[scheme]['ink'])
            cx += home + 30
        y += 230

    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / 'themed-monochrome.png'
    out.convert('RGB').save(path)
    print('wrote', path.relative_to(ROOT), out.size)
    return path


def main():
    parser = argparse.ArgumentParser(description='Carve the face into the monochrome layer.')
    parser.add_argument('--write', action='store_true', help='replace the packaged monochrome layer')
    args = parser.parse_args()

    fg = Image.open(FOREGROUND).convert('RGBA')
    mono = Image.open(MONOCHROME).convert('RGBA')
    factor = scale_of(fg, mono)
    cut = holes(mono, factor)
    after = layer(mono, cut)
    solid_before = sum(mono.split()[3].histogram()[SOLID:])
    solid_after = sum(after.split()[3].histogram()[SOLID:])
    cut_px = solid_before - solid_after
    # A solid silhouette loses a few thousand pixels to the face. A layer that
    # already has one loses only the eyes' antialiased fringe, and cutting it
    # again would erode the face rather than build it.
    already = cut_px < 200
    print('silhouette is %.3f of the colour art; cut removes %d px (%.1f%% of the solid area)'
          % (factor, cut_px, 100 * cut_px / solid_before))
    print('solid pixels %d -> %d' % (solid_before, solid_after))

    path = sheet(mono, after, factor)
    print('tinted preview:', path.relative_to(ROOT))
    if args.write and already:
        print('this layer already has its face; nothing written')
    elif args.write:
        after.save(MONOCHROME)
        print('wrote', MONOCHROME.relative_to(ROOT))
    else:
        print('previews only; pass --write to replace the packaged layer')


if __name__ == '__main__':
    main()
