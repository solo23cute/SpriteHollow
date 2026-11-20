#!/usr/bin/env python3
"""Re-measure the loading card's painted tree contrast from a screenshot.

The paint-weight guard in tests/card-layout.test.js is tuned against
measurements of the card as it is actually painted: the canopy's lightness
against the sky behind it, in L* and as a WCAG contrast ratio. Those numbers
live in that file's header comment, and a guard whose budget cannot be
re-derived after an art or opacity change is a number nobody can check. This
script is how they were measured and how they are measured again.

What it does
------------
It averages a small rectangle of a PNG, converts the average to L* (CIE
lightness, white = 100) and to WCAG relative luminance, and reports the pair:

    ink    (canopy)  #34607b  L* 38.9
    sky              #0f0f23  L*  5.0
    ink - sky        dL* 33.9  ratio 2.81:1

The ratio is what the composited screen gives the eye; the dL* is the size of
the step in a perceptually even space. The guard's header uses both because a
ratio near 1 compresses: at this sky, a 10 L* step and a 15 L* step read as
1.22:1 and 1.33:1, which is not a difference worth tuning a floor against.

It can also model the same pair at another weight. CSS composites opacity in
sRGB, so from a sample drawn at a known weight it recovers the undimmed ink and
re-composites at any alphas you name. That weight is `--base`, and it defaults
to the shipped 0.375 (band .5 x canopy .75); give it the new product whenever
the band or canopy opacity has moved, or the recovered ink comes out too bright
and every modelled weight with it:

    sky + w * (ink_undimmed - sky)

That is how the doubled-dim and near-invisible weights in the guard's comment
were predicted from one screenshot instead of editing the stylesheet for each.

Getting a screenshot
--------------------
Any card screenshot works. The saved ones in .artifacts/visual are what the
header cites; a fresh one for the current art:

    python -m http.server 8123          # from the project root
    chrome --headless=new --window-size=390,844 --virtual-time-budget=9000 \
           --screenshot=card.png http://127.0.0.1:8123/tests/card-layout-test.html

The fixture holds the real card open at the emulated window size.

Finding a region
----------------
Leaf fills are small; --grid prints mean L* per cell so you can pick a leaf
cell and a sky cell by number instead of guessing:

    python tools/sample_card_contrast.py card.png --grid 8x6

Coordinates are raw image pixels. On a HiDPI capture halve them for CSS, or
just read them off the grid, which is in image pixels too.

The numbers in tests/card-layout.test.js's header come from one run on a
1280x720 card capture (1600x900 image, 1.25x):

    python tools/sample_card_contrast.py \
        .artifacts/visual/review24-card-1280.png \
        --ink 777,595,7,7 --sky 957,681,20,20 --haze 1445,295,12,12

which prints the canopy/sky pair, the cloud bank's step for comparison, and
the same pair at 0.30 (the guard's floor), 0.1875 (the doubled dim) and 0.12.

--haze samples the cloud banks the canopy reads through, which is the
comparison the header makes ("2.4x the step a cloud bank makes"). Banks drift,
so that sample has to be taken where one actually sits in the frame — point it
at a flat patch of a bank, not its soft edge, or the average lands between the
bank and the sky and reads as neither.
"""

import argparse
import struct
import sys
import zlib
from pathlib import Path


# ---------- PNG (8-bit, non-interlaced; what a browser screenshot is) ----------

def read_png(path):
    """Return (width, height, rgb) with rgb a flat bytearray of 3 bytes/px."""
    data = Path(path).read_bytes()
    if not data.startswith(b'\x89PNG\r\n\x1a\n'):
        raise SystemExit(f'{path}: not a PNG')

    pos, idat, palette = 8, bytearray(), None
    width = height = depth = ctype = interlace = 0
    while pos + 8 <= len(data):
        (length,) = struct.unpack('>I', data[pos:pos + 4])
        kind = data[pos + 4:pos + 8]
        body = data[pos + 8:pos + 8 + length]
        pos += 12 + length
        if kind == b'IHDR':
            width, height, depth, ctype, _, _, interlace = struct.unpack('>IIBBBBB', body)
        elif kind == b'PLTE':
            palette = body
        elif kind == b'IDAT':
            idat += body
        elif kind == b'IEND':
            break

    channels = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}.get(ctype)
    if channels is None:
        raise SystemExit(f'{path}: unsupported PNG colour type {ctype}')
    if depth != 8 or interlace:
        raise SystemExit(
            f'{path}: needs an 8-bit non-interlaced PNG '
            f'(got depth {depth}, interlace {interlace})')

    raw = zlib.decompress(bytes(idat))
    stride = width * channels
    rgb = bytearray(width * height * 3)
    prev = bytearray(stride)
    off = 0
    for y in range(height):
        ftype = raw[off]
        off += 1
        line = bytearray(raw[off:off + stride])
        off += stride
        if ftype == 1:  # Sub
            for i in range(channels, stride):
                line[i] = (line[i] + line[i - channels]) & 255
        elif ftype == 2:  # Up
            for i in range(stride):
                line[i] = (line[i] + prev[i]) & 255
        elif ftype == 3:  # Average
            for i in range(stride):
                left = line[i - channels] if i >= channels else 0
                line[i] = (line[i] + ((left + prev[i]) >> 1)) & 255
        elif ftype == 4:  # Paeth
            for i in range(stride):
                a = line[i - channels] if i >= channels else 0
                b = prev[i]
                c = prev[i - channels] if i >= channels else 0
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                pred = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
                line[i] = (line[i] + pred) & 255
        elif ftype != 0:
            raise SystemExit(f'{path}: unknown PNG filter {ftype}')

        row = y * width * 3
        if ctype == 2:
            rgb[row:row + width * 3] = line
        elif ctype == 6:
            for x in range(width):
                s = x * 4
                rgb[row + x * 3:row + x * 3 + 3] = line[s:s + 3]
        elif ctype in (0, 4):
            step = channels
            for x in range(width):
                v = line[x * step]
                d = row + x * 3
                rgb[d] = rgb[d + 1] = rgb[d + 2] = v
        elif ctype == 3:
            for x in range(width):
                s = line[x] * 3
                rgb[row + x * 3:row + x * 3 + 3] = palette[s:s + 3]
        prev = line
    return width, height, rgb


# ---------- colour ----------

def mean_rgb(pix, width, height, rect):
    """Average a rectangle. rect is (x, y, w, h), clipped to the image."""
    x, y, w, h = rect
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(width, x + w), min(height, y + h)
    if x1 <= x0 or y1 <= y0:
        raise SystemExit(f'sample {rect} does not overlap a {width}x{height} image')
    r = g = b = n = 0
    for yy in range(y0, y1):
        base = (yy * width + x0) * 3
        for _ in range(x1 - x0):
            r += pix[base]
            g += pix[base + 1]
            b += pix[base + 2]
            base += 3
            n += 1
    return (r / n, g / n, b / n)


def _linear(channel):
    c = channel / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def luminance(rgb):
    """WCAG relative luminance: 0 for black, 1 for white."""
    return 0.2126 * _linear(rgb[0]) + 0.7152 * _linear(rgb[1]) + 0.0722 * _linear(rgb[2])


def lstar(rgb):
    """CIE L* of the colour on white (Y / 1.0), the 0-100 lightness step."""
    y = luminance(rgb)
    return 116.0 * (y ** (1.0 / 3.0)) - 16.0 if y > 0.008856 else y * 903.3


def contrast(a, b):
    la, lb = luminance(a), luminance(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def hex_of(rgb):
    return '#%02x%02x%02x' % tuple(max(0, min(255, round(c))) for c in rgb)


def composite(sky, ink, weight):
    """CSS opacity composites in sRGB: sky + w * (ink - sky), per channel."""
    return tuple(sky[i] + (ink[i] - sky[i]) * weight for i in range(3))


# ---------- reporting ----------

def parse_rect(text, default_size):
    parts = [p.strip() for p in str(text).split(',')]
    if len(parts) not in (2, 4):
        raise SystemExit(f'expected X,Y or X,Y,W,H, got {text!r}')
    values = [int(round(float(p))) for p in parts]
    if len(values) == 2:
        return (values[0], values[1], default_size, default_size)
    return tuple(values)


def report_rect(label, rect, pix, width, height):
    rgb = mean_rgb(pix, width, height, rect)
    print(f'{label:<5} ({rect[0]},{rect[1]} {rect[2]}x{rect[3]})  '
          f'{hex_of(rgb)}  L* {lstar(rgb):5.1f}')
    return rgb


def print_grid(pix, width, height, cols, rows):
    cw, ch = width / cols, height / rows
    print(f'grid {cols}x{rows}, cells {cw:.0f}x{ch:.0f}px, mean L* per cell')
    header = '      ' + ''.join(f'{int(c * cw):>6}' for c in range(cols))
    print(header)
    for r in range(rows):
        cells = []
        for c in range(cols):
            cell = (int(c * cw), int(r * ch), max(1, int(cw)), max(1, int(ch)))
            cells.append(f'{lstar(mean_rgb(pix, width, height, cell)):6.1f}')
        print(f'y={int(r * ch):<5}' + ''.join(cells))


def main():
    parser = argparse.ArgumentParser(
        description='Measure a card screenshot\'s painted tree contrast in L* and '
                    'WCAG ratio, and model the same pair at other weights.')
    parser.add_argument('image', help='PNG screenshot of the loading card')
    parser.add_argument('--ink', help='canopy sample: X,Y or X,Y,W,H')
    parser.add_argument('--sky', help='sky beside the canopy: X,Y or X,Y,W,H')
    parser.add_argument('--haze', help='cloud bank sample, for the haze comparison')
    parser.add_argument('--weights', default='0.375,0.30,0.1875,0.12',
                        help='alphas to model from the ink/sky pair (comma separated); '
                             '0.375 ships, 0.30 is the guard\'s floor, 0.1875 is the doubled dim')
    parser.add_argument('--base', type=float, default=0.375,
                        help='the weight the sample was drawn at, band x canopy '
                             '(default 0.375 = 0.5 x 0.75). Pass the new product after '
                             'an opacity retune, or the recovered ink is wrong')
    parser.add_argument('--size', type=int, default=12,
                        help='default square size for an X,Y sample (default 12)')
    parser.add_argument('--grid', metavar='COLSxROWS',
                        help='print mean L* per cell to help pick a region')
    args = parser.parse_args()

    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')

    width, height, pix = read_png(args.image)
    print(f'{args.image}  {width}x{height}')

    if args.grid:
        cols, _, rows = args.grid.partition('x')
        print_grid(pix, width, height, int(cols), int(rows or cols))
        if not (args.ink and args.sky):
            return

    if not (args.ink and args.sky):
        print('pass --ink X,Y --sky X,Y (or --grid COLSxROWS to find them)')
        return

    ink = report_rect('ink', parse_rect(args.ink, args.size), pix, width, height)
    sky = report_rect('sky', parse_rect(args.sky, args.size), pix, width, height)
    print(f'ink - sky      dL* {lstar(ink) - lstar(sky):5.1f}'
          f'  ratio {contrast(ink, sky):.2f}:1')

    if args.haze:
        haze = report_rect('haze', parse_rect(args.haze, args.size), pix, width, height)
        step = lstar(ink) - lstar(sky)
        haze_step = lstar(haze) - lstar(sky)
        print(f'haze - sky     dL* {haze_step:5.1f}  ratio {contrast(haze, sky):.2f}:1')
        if haze_step:
            print(f'canopy is {step / haze_step:.1f}x the haze\'s dL*')

    weights = [float(w) for w in args.weights.replace(' ', '').split(',') if w]
    if args.base <= 0 or args.base > 1:
        raise SystemExit(f'--base must be a weight between 0 and 1, got {args.base}')
    # The fixpoint of the weight the sample was drawn at: what the ink would be
    # undimmed. A different band or canopy opacity means a different --base, or
    # this recovers an ink that is too bright and models every weight too high.
    base = args.base
    pure = tuple(sky[i] + (ink[i] - sky[i]) / base for i in range(3))
    print(f'modelled at other weights (sample drawn at {base:g}):')
    print(f'{base:<9} {hex_of(ink)}  L* {lstar(ink):5.1f}  dL* {lstar(ink) - lstar(sky):5.1f}'
          f'  ratio {contrast(ink, sky):.2f}:1  (measured)')
    for weight in weights:
        if abs(weight - base) < 1e-9:
            continue
        drawn = composite(sky, pure, weight)
        print(f'{weight:<9} {hex_of(drawn)}  L* {lstar(drawn):5.1f}'
              f'  dL* {lstar(drawn) - lstar(sky):5.1f}  ratio {contrast(drawn, sky):.2f}:1')


if __name__ == '__main__':
    main()
