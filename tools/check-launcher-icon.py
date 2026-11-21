#!/usr/bin/env python
"""Refuse a launcher icon whose art the adaptive-icon mask will crop.

An adaptive icon layer is 108dp square, but the launcher draws only the central
72dp and only a 66dp circle survives every mask. Art sized to look right in an
image viewer therefore ships with the sides of the character sliced off, which
is what happened to the round puffle foreground at 83% of the canvas width.

This measures the packaged PNGs the way the launcher draws them: artwork cut by
the viewport, artwork touching the canvas edge, or a see-through background core
fails the build. It decodes PNG with zlib, so no image library is needed.

    python tools/check-launcher-icon.py
    python tools/check-launcher-icon.py --res path/to/res
"""

import argparse
import struct
import sys
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CANVAS = 512
SAFE_R = CANVAS / 2 * 66 / 108    # 156dp guaranteed visible under any mask
VIEW_R = CANVAS / 2 * 72 / 108    # 171dp the layer is actually drawn in
BLEED = 10                        # ~2dp of decoration may be trimmed; more is a bug
SOLID = 200                       # alpha that counts as artwork

LAYERS = ('ic_launcher_foreground.png', 'ic_launcher_monochrome.png')
BACKGROUND = 'drawable/ic_launcher_background.png'
LEGACY = 'mipmap-anydpi/ic_launcher.png'

CHANNELS = {2: 3, 6: 4}


def read_alpha(path):
    """Return (width, height, alpha rows) for an 8-bit RGB or RGBA PNG."""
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
    if depth != 8 or interlace or colour not in CHANNELS:
        raise SystemExit('%s: expected an 8-bit non-interlaced RGB/RGBA PNG' % path)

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
                b, c = prev[x], (prev[x - step] if x >= step else 0)
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                pred = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
                line[x] = (line[x] + pred) & 255
        elif filt != 0:
            raise SystemExit('%s: unknown row filter %d' % (path, filt))
        rows.append(line[step - 1::step])
        prev = line
    return width, height, rows


def radius(x, y):
    return ((x + 0.5 - CANVAS / 2) ** 2 + (y + 0.5 - CANVAS / 2) ** 2) ** 0.5


def check_layer(path):
    """Artwork must survive the mask: report its furthest opaque pixel."""
    width, height, rows = read_alpha(path)
    if (width, height) != (CANVAS, CANVAS):
        return ['%dx%d canvas, expected %dx%d' % (width, height, CANVAS, CANVAS)], None
    worst = 0.0
    edge = solid = 0
    for y in range(CANVAS):
        row = rows[y]
        for x in range(CANVAS):
            if row[x] < SOLID:
                continue
            solid += 1
            if x in (0, CANVAS - 1) or y in (0, CANVAS - 1):
                edge += 1
            worst = max(worst, radius(x, y))
    if not solid:
        return ['no fully opaque artwork'], worst
    problems = []
    if worst > VIEW_R + BLEED:
        problems.append(
            'artwork reaches %.1fpx from centre; the launcher draws only the %.1fpx '
            'circle, so %.1fpx of it is cut off' % (worst, VIEW_R, worst - VIEW_R))
    if edge:
        problems.append('%d opaque pixels touch the canvas edge and are always lost' % edge)
    return problems, worst


def check_background(path):
    """The drawn core must be solid; a soft rim outside it is fine."""
    width, height, rows = read_alpha(path)
    if (width, height) != (CANVAS, CANVAS):
        return ['%dx%d canvas, expected %dx%d' % (width, height, CANVAS, CANVAS)]
    clear = 0
    for y in range(CANVAS):
        row = rows[y]
        for x in range(CANVAS):
            if row[x] < 250 and radius(x, y) <= SAFE_R:
                clear += 1
    if clear:
        return ['%d pixels inside the safe circle are see-through; the wallpaper shows'
                % clear]
    return []


def main():
    parser = argparse.ArgumentParser(description='Check the launcher icon layers.')
    parser.add_argument('--res', default=str(ROOT / 'android' / 'res'))
    args = parser.parse_args()
    res = Path(args.res)

    failures = 0
    for name in LAYERS:
        path = res / 'drawable' / name
        if not path.is_file():
            print('FAIL %-36s missing' % name)
            failures += 1
            continue
        problems, worst = check_layer(path)
        if problems:
            failures += 1
            print('FAIL %-36s %s' % (name, problems[0]))
            for extra in problems[1:]:
                print('     %-36s %s' % ('', extra))
            continue
        print('ok   %-36s artwork within %.1fpx of the %.1fpx safe circle'
              % (name, worst, SAFE_R))
        if worst > SAFE_R:
            print('     %-36s %.1fpx of decoration bleeds into the padding'
                  % ('', worst - SAFE_R))

    for rel in (BACKGROUND, LEGACY):
        path = res / rel
        if not path.is_file():
            if rel == BACKGROUND:
                failures += 1
                print('FAIL %-36s missing' % rel)
            continue
        problems = check_background(path)
        if problems:
            failures += 1
            print('FAIL %-36s %s' % (rel, problems[0]))
        else:
            print('ok   %-36s solid inside the safe circle' % rel)

    if failures:
        print('\n%d launcher icon problem(s): the launcher would crop these.' % failures,
              file=sys.stderr)
        return 1
    print('\nlauncher icon layers fit the adaptive icon safe zone')
    return 0


if __name__ == '__main__':
    sys.exit(main())
