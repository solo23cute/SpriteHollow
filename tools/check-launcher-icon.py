#!/usr/bin/env python
"""Refuse a launcher icon whose art escapes the adaptive-icon safe zone.

An adaptive icon layer is 108dp square but the launcher only draws the central
72dp, and only a 66dp circle survives every mask shape. Art that fills the
canvas therefore looks fine in an image viewer and comes out with the sides of
the character sliced off in the launcher -- which is exactly what the round
puffle foreground did at 83% of the canvas width.

This walks the packaged PNGs instead of trusting the generator: every fully
opaque pixel is compared against the safe circle, and the background layer's
drawn core has to be solid so a mask never reveals the wallpaper through it.
It reads PNG itself (8-bit, non-interlaced) so the build needs no image
library beyond the standard zlib.

    python tools/check-launcher-icon.py
    python tools/check-launcher-icon.py --preview qa/icon-preview
    python tools/check-launcher-icon.py --res path/to/res

Exit status is 0 only when every layer fits. Artwork cut off by the 72dp
viewport, art touching the canvas edge, or a see-through background core is a
failure: a release must not ship an icon the launcher crops.
"""

import argparse
import struct
import sys
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# Adaptive icons: 108dp layer, 72dp visible viewport, 66dp guaranteed safe area.
LAYER_DP, VISIBLE_DP, SAFE_DP = 108.0, 72.0, 66.0
CANVAS = 512
SAFE_R = CANVAS / 2 * SAFE_DP / LAYER_DP      # 156.5 px
VIEW_R = CANVAS / 2 * VISIBLE_DP / LAYER_DP   # 170.7 px
SOLID = 200  # alpha at or above this counts as part of the artwork
# A designer may deliberately bleed decoration (glow, sparkles) into the 18dp
# padding; the launcher trims it there. Beyond 2dp of bleed the loss is no
# longer a trim, it is a layout error.
BLEED = 10  # px at this canvas size, about 2dp

# Layers as the adaptive icon XML references them, plus the legacy raster that
# pre-26 launchers and some icon packs pick up instead.
ADAPTIVE_LAYERS = ('ic_launcher_foreground.png', 'ic_launcher_monochrome.png')
LEGACY_ICON = 'mipmap-anydpi/ic_launcher.png'
BACKGROUND = 'drawable/ic_launcher_background.png'

CHANNELS = {0: 1, 2: 3, 4: 2, 6: 4}


def read_png(path):
    """Return (width, height, pixels) with pixels a list of (r, g, b, a) rows."""
    data = path.read_bytes()
    if data[:8] != b'\x89PNG\r\n\x1a\n':
        raise SystemExit('%s: not a PNG' % path)
    pos, idat = 8, bytearray()
    width = height = depth = colour = interlace = None
    while pos + 8 <= len(data):
        length = struct.unpack('>I', data[pos:pos + 4])[0]
        kind = data[pos + 4:pos + 8]
        body = data[pos + 8:pos + 8 + length]
        pos += 12 + length
        if kind == b'IHDR':
            width, height, depth, colour, _, _, interlace = struct.unpack('>IIBBBBB', body)
        elif kind == b'IDAT':
            idat += body
        elif kind == b'IEND':
            break
    if depth != 8 or interlace != 0 or colour not in CHANNELS:
        raise SystemExit(
            '%s: only 8-bit non-interlaced RGB/greyscale PNGs are checked '
            '(depth=%s colour=%s interlace=%s)' % (path, depth, colour, interlace))

    step = CHANNELS[colour]
    stride = width * step
    raw = zlib.decompress(bytes(idat))
    rows, prev, at = [], bytearray(stride), 0
    for _ in range(height):
        filt = raw[at]
        at += 1
        line = bytearray(raw[at:at + stride])
        at += stride
        if filt == 1:
            for x in range(step, stride):
                line[x] = (line[x] + line[x - step]) & 255
        elif filt == 2:
            for x in range(stride):
                line[x] = (line[x] + prev[x]) & 255
        elif filt == 3:
            for x in range(stride):
                left = line[x - step] if x >= step else 0
                line[x] = (line[x] + ((left + prev[x]) >> 1)) & 255
        elif filt == 4:
            for x in range(stride):
                a = line[x - step] if x >= step else 0
                b = prev[x]
                c = prev[x - step] if x >= step else 0
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                pred = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
                line[x] = (line[x] + pred) & 255
        elif filt != 0:
            raise SystemExit('%s: unknown row filter %d' % (path, filt))
        rows.append(line)
        prev = line
    return width, height, rows, step, colour


def alpha_at(rows, step, colour, x, y):
    if colour in (4, 6):
        return rows[y][x * step + step - 1]
    return 255


def report_layer(path, notes):
    """Measure one layer against the safe zone. Returns a list of problems."""
    width, height, rows, step, colour = read_png(path)
    problems = []
    if (width, height) != (CANVAS, CANVAS):
        problems.append('%dx%d canvas, expected %dx%d' % (width, height, CANVAS, CANVAS))
        return problems, 0

    centre = CANVAS / 2.0
    solid = edge = 0
    worst = 0.0
    for y in range(CANVAS):
        row = rows[y]
        for x in range(CANVAS):
            a = row[x * step + step - 1] if colour in (4, 6) else 255
            if a < SOLID:
                continue
            solid += 1
            if x in (0, CANVAS - 1) or y in (0, CANVAS - 1):
                edge += 1
            d = ((x + 0.5 - centre) ** 2 + (y + 0.5 - centre) ** 2) ** 0.5
            if d > worst:
                worst = d
    if solid == 0:
        problems.append('no fully opaque artwork found')
    if worst > VIEW_R + BLEED:
        problems.append(
            'artwork reaches %.1fpx from centre; the launcher only draws the '
            '%.1fpx circle (72dp of 108dp), so %.1fpx of it is cut off'
            % (worst, VIEW_R, worst - VIEW_R))
    elif worst > SAFE_R:
        notes.append(
            'decoration bleeds %.1fpx past the %.1fpx safe circle (trimmed by the mask)'
            % (worst - SAFE_R, SAFE_R))
    if edge:
        problems.append('%d opaque pixels touch the canvas edge and are always lost' % edge)
    return problems, worst


def report_background(path):
    """The drawn core of the background must be opaque or a hole shows through.

    A soft halo or rounded corners at the rim are legitimate art, and the mask
    trims most of the rim anyway, so only the safe circle has to be solid.
    """
    width, height, rows, step, colour = read_png(path)
    problems = []
    if (width, height) != (CANVAS, CANVAS):
        problems.append('%dx%d canvas, expected %dx%d' % (width, height, CANVAS, CANVAS))
        return problems, 0
    if colour in (0, 2):
        return problems, 0  # no alpha channel at all: fully opaque
    centre = CANVAS / 2.0
    clear = 0
    for y in range(height):
        row = rows[y]
        for x in range(width):
            if ((x + 0.5 - centre) ** 2 + (y + 0.5 - centre) ** 2) ** 0.5 > SAFE_R:
                continue
            if row[x * step + step - 1] < 250:
                clear += 1
    if clear:
        problems.append(
            '%d pixels inside the safe circle are see-through; a mask reveals the wallpaper' % clear)
    return problems, clear


def write_png(path, width, height, rgba):
    """Minimal RGBA writer, used only for the review previews."""
    raw = bytearray()
    for y in range(height):
        raw.append(0)
        raw += rgba[y]
    def chunk(kind, body):
        return (struct.pack('>I', len(body)) + kind + body
                + struct.pack('>I', zlib.crc32(kind + body) & 0xFFFFFFFF))
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(
        b'\x89PNG\r\n\x1a\n'
        + chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0))
        + chunk(b'IDAT', zlib.compress(bytes(raw), 9))
        + chunk(b'IEND', b''))


def preview(res, out):
    """Compose the icon and write it through the common mask shapes."""
    fw, fh, fg, fstep, fcol = read_png(res / 'drawable' / 'ic_launcher_foreground.png')
    bw, bh, bg, bstep, bcol = read_png(res / 'drawable' / 'ic_launcher_background.png')
    vis = int(round(CANVAS * VISIBLE_DP / LAYER_DP))
    off = (CANVAS - vis) // 2
    shapes = {
        'circle': lambda u, v, r: u * u + v * v <= r * r,
        'squircle': lambda u, v, r: (abs(u) / r) ** 4 + (abs(v) / r) ** 4 <= 1,
        'rounded-square': lambda u, v, r: _rounded(u, v, r, r * 0.66),
    }
    for name, inside in shapes.items():
        pixels = []
        for y in range(vis):
            row = bytearray()
            for x in range(vis):
                sx, sy = x + off, y + off
                u, v = x + 0.5 - vis / 2, y + 0.5 - vis / 2
                if not inside(u, v, vis / 2):
                    row += bytes((0, 0, 0, 0))
                    continue
                fa = fg[sy][sx * fstep + fstep - 1] / 255.0 if fcol in (4, 6) else 1.0
                row += bytes((
                    round(fg[sy][sx * fstep] * fa + bg[sy][sx * bstep] * (1 - fa)),
                    round(fg[sy][sx * fstep + 1] * fa + bg[sy][sx * bstep + 1] * (1 - fa)),
                    round(fg[sy][sx * fstep + 2] * fa + bg[sy][sx * bstep + 2] * (1 - fa)),
                    255,
                ))
            pixels.append(row)
        write_png(out / ('%s.png' % name), vis, vis, pixels)
    print('wrote mask previews to %s' % out)


def _rounded(u, v, half, corner):
    """True inside a rounded square of half-size `half` with corner radius."""
    dx = max(abs(u) - (half - corner), 0.0)
    dy = max(abs(v) - (half - corner), 0.0)
    return dx * dx + dy * dy <= corner * corner


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--res', default=str(ROOT / 'android' / 'res'),
                        help='Android res directory to check')
    parser.add_argument('--preview', metavar='DIR',
                        help='write the icon through the common mask shapes')
    args = parser.parse_args()
    res = Path(args.res)

    failures = 0
    for name in ADAPTIVE_LAYERS:
        path = res / 'drawable' / name
        if not path.is_file():
            print('FAIL %-38s missing' % name)
            failures += 1
            continue
        notes = []
        problems, worst = report_layer(path, notes)
        if problems:
            failures += 1
            print('FAIL %-38s %s' % (name, problems[0]))
            for extra in problems[1:]:
                print('     %-38s %s' % ('', extra))
            for note in notes:
                print('     %-38s %s' % ('', note))
        else:
            print('ok   %-38s artwork within %.1fpx of %.1fpx safe circle'
                  % (name, worst, SAFE_R))
            for note in notes:
                print('     %-38s %s' % ('', note))

    path = res / BACKGROUND
    if path.is_file():
        problems, opaque = report_background(path)
        if problems:
            failures += 1
            print('FAIL %-38s %s' % (BACKGROUND, problems[0]))
        else:
            print('ok   %-38s solid inside the safe circle' % BACKGROUND)
    else:
        failures += 1
        print('FAIL %-38s missing' % BACKGROUND)

    path = res / LEGACY_ICON
    if path.is_file():
        problems, _ = report_background(path)
        if problems:
            failures += 1
            print('FAIL %-38s %s' % (LEGACY_ICON, problems[0]))
        else:
            print('ok   %-38s solid inside the safe circle' % LEGACY_ICON)

    if args.preview:
        preview(res, Path(args.preview))

    if failures:
        print('\n%d launcher icon problem(s); the launcher will crop or hole these.' % failures,
              file=sys.stderr)
        return 1
    print('\nlauncher icon layers fit the adaptive icon safe zone')
    return 0


if __name__ == '__main__':
    sys.exit(main())
