#!/usr/bin/env python
"""Refuse a launcher icon whose art the adaptive-icon mask will crop.

An adaptive icon layer is 108dp square, but the launcher draws only the central
72dp and only a 66dp circle survives every mask. Art sized to look right in an
image viewer therefore ships with the sides of the character sliced off, which
is what happened to the round puffle foreground at 83% of the canvas width.

This measures the packaged PNGs the way the launcher draws them: artwork cut by
the viewport, artwork touching the canvas edge, or a see-through background core
fails the build. It decodes PNG with zlib, so no image library is needed.

It also reads the face on every copy that carries it - the adaptive foreground,
the legacy mipmap and the maskable icon beside android/: the puffle's eye has
to fill its pink rim. A regenerated icon that comes back with a small pupil
inside the rim reads as a dot behind a pair of glasses, which is what shipped
once already; repaint it with tools/fix-launcher-eyes.py.

    python tools/check-launcher-icon.py
    python tools/check-launcher-icon.py --res path/to/res
    python tools/check-launcher-icon.py --only eyes      # one section, for tests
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

FOREGROUND = 'drawable/ic_launcher_foreground.png'
MONOCHROME = 'drawable/ic_launcher_monochrome.png'
BACKGROUND = 'drawable/ic_launcher_background.png'
LEGACY = 'mipmap-anydpi/ic_launcher.png'
MASKABLE = 'icon.png'
# The layers the launcher masks, so both must keep their art in the safe circle.
MASK_LAYERS = (FOREGROUND, MONOCHROME)
# Every packaged copy that draws the puffle's face. The maskable icon sits beside
# android/ rather than in res, and is the web favicon and apple-touch icon too.
EYE_LAYERS = (FOREGROUND, LEGACY)
MIN_EYE_SHARE = 35      # ink as a share of the rim's inner box; the dot eye scored 10,
                        # so an inset eye still passes and only a dot fails
MIN_FACE_SHARE = 2.0    # face holes as a share of the silhouette; the cut-outs score 7
MAX_FACE_SHARE = 25.0   # a silhouette with more than this is swiss cheese, not a puffle

CHANNELS = {2: 3, 6: 4}


def read_png(path):
    """Return (width, height, colour rows, bytes per pixel) for an 8-bit PNG."""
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
        rows.append(bytes(line))
        prev = line
    return width, height, rows, step


def alpha_rows(rows, step):
    return [row[step - 1::step] for row in rows]


def radius(x, y):
    return ((x + 0.5 - CANVAS / 2) ** 2 + (y + 0.5 - CANVAS / 2) ** 2) ** 0.5


def check_layer(path):
    """Artwork must survive the mask: report its furthest opaque pixel."""
    width, height, rows, step = read_png(path)
    rows = alpha_rows(rows, step)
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
    width, height, rows, step = read_png(path)
    rows = alpha_rows(rows, step)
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


def pixel(row, x, step):
    i = x * step
    return row[i], row[i + 1], row[i + 2], (row[i + 3] if step > 3 else 255)


def is_pink(r, g, b):
    """The icon's eye rim and its hearts."""
    return r > 200 and g < 175 and 140 < b < 225


def is_ink(r, g, b):
    """The game's #1d1734 eye ink."""
    return max(r, g, b) < 70


def blobs(points):
    seen, out = set(), []
    for start in points:
        if start in seen:
            continue
        stack, comp = [start], []
        seen.add(start)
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


def eye_shares(path):
    """Ink coverage of each eye rim, and how many rims the art has."""
    width, height, rows, step = read_png(path)
    if (width, height) != (CANVAS, CANVAS):
        return None, 0
    pink = set()
    for y in range(height):
        row = rows[y]
        for x in range(width):
            r, g, b, a = pixel(row, x, step)
            if a >= SOLID and is_pink(r, g, b):
                pink.add((x, y))
    # An eye rim is taller than it is wide; the pink hearts on the feet are not.
    boxes = []
    for comp in blobs(pink):
        xs = [p[0] for p in comp]
        ys = [p[1] for p in comp]
        w, h = max(xs) - min(xs) + 1, max(ys) - min(ys) + 1
        if w >= 20 and h >= 20 and w < h:
            boxes.append((min(xs), min(ys), w, h))
    boxes.sort(key=lambda box: box[2] * box[3], reverse=True)
    boxes = boxes[:2]
    shares = []
    for x0, y0, w, h in boxes:
        cy = y0 + h // 2
        stroke, run = 2, 0
        for x in range(x0 - 2, x0 + w + 2):
            run = run + 1 if (x, cy) in pink else 0
            stroke = max(stroke, run)
        inner_w, inner_h = max(1, w - 2 * stroke), max(1, h - 2 * stroke)
        ink = 0
        for y in range(y0 + stroke, y0 + h - stroke):
            row = rows[y]
            for x in range(x0 + stroke, x0 + w - stroke):
                r, g, b, a = pixel(row, x, step)
                if a >= SOLID and is_ink(r, g, b):
                    ink += 1
        shares.append(100.0 * ink / (inner_w * inner_h))
    return shares, len(boxes)


def eye_paths(res):
    """Every packaged copy of the art, maskable icon included."""
    out = [(rel, res / rel) for rel in EYE_LAYERS]
    out.append((MASKABLE, res.parent.parent / MASKABLE))
    return [(label, path) for label, path in out if path.is_file()]


def check_eyes(path):
    """The puffle's eye has to fill its rim, not float inside it."""
    shares, count = eye_shares(path)
    if shares is None:
        return ['not a %dx%d canvas' % (CANVAS, CANVAS)], []
    if count != 2:
        return (['found %d eye rims, expected 2 - the face art changed shape' % count], shares)
    thin = [share for share in shares if share < MIN_EYE_SHARE]
    if thin:
        return (['the eye fills only %s of its rim (needs %d%%): the puffle has dot eyes '
                 'again - run python tools/fix-launcher-eyes.py --write'
                 % (' and '.join('%.0f%%' % share for share in thin), MIN_EYE_SHARE)], shares)
    return [], shares


def face_holes(path):
    """Enclosed see-through areas inside the silhouette: its face cut-outs.

    Flooding the transparent pixels in from the canvas edge separates the
    holes from the space around the puffle, so this measures the face without
    knowing where on the layer it sits.
    """
    width, height, rows, step = read_png(path)
    if (width, height) != (CANVAS, CANVAS) or step < 4:
        return None
    clear = [[rows[y][x * step + 3] < SOLID for x in range(width)] for y in range(height)]
    solid = sum(1 for y in range(height) for x in range(width) if not clear[y][x])
    if not solid:
        return None

    outside = [[False] * width for _ in range(height)]
    stack = [(x, y) for y in (0, height - 1) for x in range(width) if clear[y][x]]
    stack += [(x, y) for x in (0, width - 1) for y in range(height) if clear[y][x]]
    for x, y in stack:
        outside[y][x] = True
    while stack:
        x, y = stack.pop()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < width and 0 <= ny < height and clear[ny][nx] and not outside[ny][nx]:
                outside[ny][nx] = True
                stack.append((nx, ny))

    holes = 0
    seen = [[False] * width for _ in range(height)]
    blobs = 0
    for y in range(height):
        for x in range(width):
            if not clear[y][x] or outside[y][x] or seen[y][x]:
                continue
            blobs += 1
            stack = [(x, y)]
            seen[y][x] = True
            while stack:
                hx, hy = stack.pop()
                holes += 1
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = hx + dx, hy + dy
                    if 0 <= nx < width and 0 <= ny < height and clear[ny][nx] \
                            and not outside[ny][nx] and not seen[ny][nx]:
                        seen[ny][nx] = True
                        stack.append((nx, ny))
    return 100.0 * holes / solid, blobs


def check_face(path):
    """The themed layer needs a face cut into it, not a blank silhouette."""
    result = face_holes(path)
    if result is None:
        return ['not a %dx%d RGBA layer' % (CANVAS, CANVAS)], None
    share, blobs = result
    if share < MIN_FACE_SHARE or blobs < 2:
        return (['the silhouette is blank (%.1f%% in %d hole(s)): the themed icon is a blob - '
                 'run python tools/build-launcher-monochrome.py --write' % (share, blobs)], result)
    if share > MAX_FACE_SHARE:
        return (['the silhouette is %.0f%% holes, which is more than a face' % share], result)
    return [], result


def main():
    parser = argparse.ArgumentParser(description='Check the launcher icon layers.')
    parser.add_argument('--res', default=str(ROOT / 'android' / 'res'))
    parser.add_argument('--only', action='append', choices=('mask', 'eyes', 'face'),
                        help='run one section (repeatable); default is all three')
    args = parser.parse_args()
    res = Path(args.res)
    sections = set(args.only or ('mask', 'eyes', 'face'))

    failures = 0
    if 'mask' in sections:
        for rel in MASK_LAYERS:
            name = rel.split('/')[-1]
            path = res / rel
            if not path.is_file():
                failures += 1
                print('FAIL %-36s missing' % name)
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

    if 'eyes' in sections:
        for label, path in eye_paths(res):
            problems, shares = check_eyes(path)
            if problems:
                failures += 1
                print('FAIL %-36s %s' % (label, problems[0]))
            else:
                print('ok   %-36s eye fills %s of its pink rim'
                      % (label, ' and '.join('%.0f%%' % share for share in shares)))

    if 'face' in sections:
        mono_path = res / MONOCHROME
        if mono_path.is_file():
            problems, result = check_face(mono_path)
            if problems:
                failures += 1
                print('FAIL %-36s %s' % (MONOCHROME, problems[0]))
            else:
                print('ok   %-36s face cut-outs cover %.1f%% in %d holes'
                      % (MONOCHROME, result[0], result[1]))

    if 'mask' in sections:
        for rel in (BACKGROUND, LEGACY):
            path = res / rel
            if not path.is_file():
                # A missing plate is a broken icon; a missing legacy copy is not
                # the mask's business, so only the plate fails here.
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
        print('\n%d launcher icon problem(s): fix the layers named above.' % failures,
              file=sys.stderr)
        return 1
    print('\nlauncher icon layers fit the adaptive icon safe zone')
    return 0


if __name__ == '__main__':
    sys.exit(main())
