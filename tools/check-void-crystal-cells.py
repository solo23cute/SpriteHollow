"""Confirm every symbol in the Void Crystal sheet stays inside its 64-unit cell.

Symbols clip to their viewBox, so a screenshot can't reveal overflow. This walks
the actual geometry instead: path commands are parsed (relative/absolute,
H/V, cubic/quadratic, arcs) and every coordinate plus stroke overhang is
compared against the 0..64 cell.

The generator imports this module and runs check_bodies() before it writes the
sheet, so an icon that escapes its cell fails the build. The CLI form re-checks
a sheet that already exists:

    python tools/check-void-crystal-cells.py
"""
import math
import re
import sys
from pathlib import Path

SHEET = Path(__file__).resolve().parent.parent / "assets" / "void-crystal" / "void-crystal-icons.svg"
CELL = 64.0
NUM = r"-?\d*\.?\d+(?:e-?\d+)?"
token = re.compile(rf"[MmLlHhVvCcSsQqTtAaZz]|{NUM}")


def path_points(d):
    toks = token.findall(d)
    pts, i, cur, start, cmd = [], 0, (0.0, 0.0), (0.0, 0.0), None

    def take(n):
        nonlocal i
        vals = [float(toks[i + k]) for k in range(n)]
        i += n
        return vals

    while i < len(toks):
        if toks[i].isalpha():
            cmd = toks[i]
            i += 1
        if cmd is None:
            break
        rel, c = cmd.islower(), cmd.upper()
        try:
            if c == "M":
                x, y = take(2)
                cur = (cur[0] + x, cur[1] + y) if rel else (x, y)
                start = cur
                pts.append(cur)
                cmd = "l" if rel else "L"
            elif c == "L":
                x, y = take(2)
                cur = (cur[0] + x, cur[1] + y) if rel else (x, y)
                pts.append(cur)
            elif c == "H":
                x = take(1)[0]
                cur = ((cur[0] + x) if rel else x, cur[1])
                pts.append(cur)
            elif c == "V":
                y = take(1)[0]
                cur = (cur[0], (cur[1] + y) if rel else y)
                pts.append(cur)
            elif c in "CS":
                n = 6 if c == "C" else 4
                v = take(n)
                if rel:
                    v = [(v[k] + cur[k % 2]) for k in range(n)]
                pts.extend(zip(v[0::2], v[1::2]))
                cur = (v[-2], v[-1])
            elif c in "QT":
                n = 4 if c == "Q" else 2
                v = take(n)
                if rel:
                    v = [(v[k] + cur[k % 2]) for k in range(n)]
                pts.extend(zip(v[0::2], v[1::2]))
                cur = (v[-2], v[-1])
            elif c == "A":
                rx, ry, rot, large, sweep, x, y = take(7)
                end = (cur[0] + x, cur[1] + y) if rel else (x, y)
                pts.extend(arc_points(cur[0], cur[1], rx, ry, rot, large, sweep, end[0], end[1]))
                cur = end
            elif c == "Z":
                cur = start
                pts.append(cur)
            else:
                i += 1
        except (IndexError, ValueError):
            break
    return pts


def arc_points(x0, y0, rx, ry, phi_deg, large, sweep, x, y):
    """Sample an SVG elliptical arc (endpoint to centre parameterisation)."""
    if rx == 0 or ry == 0:
        return [(x, y)]
    phi = math.radians(phi_deg)
    dx, dy = (x0 - x) / 2, (y0 - y) / 2
    x1p = math.cos(phi) * dx + math.sin(phi) * dy
    y1p = -math.sin(phi) * dx + math.cos(phi) * dy
    rx, ry = abs(rx), abs(ry)
    lam = x1p ** 2 / rx ** 2 + y1p ** 2 / ry ** 2
    if lam > 1:
        rx *= math.sqrt(lam)
        ry *= math.sqrt(lam)
    sign = -1 if bool(large) == bool(sweep) else 1
    num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p
    den = rx * rx * y1p * y1p + ry * ry * x1p * x1p
    co = sign * math.sqrt(max(0.0, num / den)) if den else 0.0
    cxp, cyp = co * rx * y1p / ry, -co * ry * x1p / rx
    cx = math.cos(phi) * cxp - math.sin(phi) * cyp + (x0 + x) / 2
    cy = math.sin(phi) * cxp + math.cos(phi) * cyp + (y0 + y) / 2

    def angle(ux, uy, vx, vy):
        d = (ux * vx + uy * vy) / (math.hypot(ux, uy) * math.hypot(vx, vy))
        a = math.acos(max(-1.0, min(1.0, d)))
        return -a if ux * vy - uy * vx < 0 else a

    ux, uy = (x1p - cxp) / rx, (y1p - cyp) / ry
    vx, vy = (-x1p - cxp) / rx, (-y1p - cyp) / ry
    theta = angle(1, 0, ux, uy)
    delta = angle(ux, uy, vx, vy)
    if not sweep and delta > 0:
        delta -= 2 * math.pi
    if sweep and delta < 0:
        delta += 2 * math.pi
    return [
        (math.cos(phi) * rx * math.cos(theta + delta * k / 12)
         - math.sin(phi) * ry * math.sin(theta + delta * k / 12) + cx,
         math.sin(phi) * rx * math.cos(theta + delta * k / 12)
         + math.cos(phi) * ry * math.sin(theta + delta * k / 12) + cy)
        for k in range(13)
    ]


def attrs(tag_text):
    return dict(re.findall(r'([a-zA-Z-]+)="([^"]*)"', tag_text))


def element_bounds(tag_text, name):
    a = attrs(tag_text)
    stroke = float(a.get("stroke-width", 1)) / 2 if "stroke" in a and a.get("stroke") != "none" else 0
    pts = []
    if name == "path":
        pts = path_points(a.get("d", ""))
    elif name == "rect":
        x, y = float(a.get("x", 0)), float(a.get("y", 0))
        pts = [(x, y), (x + float(a.get("width", 0)), y + float(a.get("height", 0)))]
    elif name == "circle":
        cx, cy, r = float(a.get("cx", 0)), float(a.get("cy", 0)), float(a.get("r", 0))
        pts = [(cx - r, cy - r), (cx + r, cy + r)]
    elif name == "ellipse":
        cx, cy = float(a.get("cx", 0)), float(a.get("cy", 0))
        rx, ry = float(a.get("rx", 0)), float(a.get("ry", 0))
        pts = [(cx - rx, cy - ry), (cx + rx, cy + ry)]
    elif name == "text":
        x, y = float(a.get("x", 0)), float(a.get("y", 0))
        size = float(a.get("font-size", 10))
        label = re.sub(r"<[^>]+>", "", tag_text.split(">", 1)[1]).strip()
        width = len(label) * size * 0.62
        pts = [(x - width / 2, y - size * 0.78), (x + width / 2, y + size * 0.24)]
    if not pts:
        return None
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    return (min(xs) - stroke, min(ys) - stroke, max(xs) + stroke, max(ys) + stroke)


ELEMENT = re.compile(r"<(path|rect|circle|ellipse)\b[^>]*>|<text\b[^>]*>[^<]*</text>", re.S)


def check_bodies(bodies):
    """Bounds-check symbol bodies. Returns (problems, tightest margin).

    `bodies` maps a symbol id to its inner markup, so the generator can guard
    icons before writing and the CLI can guard a sheet that already exists.
    """
    problems, tightest = [], None
    for sid, body in bodies.items():
        boxes = []
        for m in ELEMENT.finditer(body):
            name = re.match(r"<(\w+)", m.group(0)).group(1)
            box = element_bounds(m.group(0), name)
            if box:
                boxes.append(box)
        if not boxes:
            problems.append(f"{sid}: no drawable geometry")
            continue
        minx = min(b[0] for b in boxes)
        miny = min(b[1] for b in boxes)
        maxx = max(b[2] for b in boxes)
        maxy = max(b[3] for b in boxes)
        margin = min(minx, miny, CELL - maxx, CELL - maxy)
        tightest = margin if tightest is None else min(tightest, margin)
        if minx < 0 or miny < 0 or maxx > CELL or maxy > CELL:
            problems.append(
                f"{sid}: bounds ({minx:.1f}, {miny:.1f})-({maxx:.1f}, {maxy:.1f}) leave the cell")
    return problems, tightest


def main():
    text = SHEET.read_text(encoding="utf-8")
    symbols = re.findall(r'<symbol id="([^"]+)" viewBox="0 0 64 64">(.*?)</symbol>', text, re.S)
    if not symbols:
        print("FAIL no symbols found", file=sys.stderr)
        return 1
    problems, tightest = check_bodies(dict(symbols))
    print(f"checked {len(symbols)} symbols in {SHEET.name}")
    print(f"tightest margin inside the 64-unit cell: {tightest:.2f} units")
    for line in problems:
        print("FAIL", line)
    return 0 if not problems else 1


if __name__ == "__main__":
    sys.exit(main())
