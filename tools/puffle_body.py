"""Sprite Puffle body: the fluffy leaf-cat mascot.

Drawn for the reference silhouette rather than a round blob: tall pointed ears
with a leaf at each tip, a crown leaf, cheek fluff, a cream ruff and muzzle,
oversized bean-toed paws, and big glassy eyes with a dark rim and two
highlights. Colours all come from the caller, so a rarity palette paints the
whole creature without any hue shift.
"""

import math

from PIL import Image, ImageDraw, ImageFilter


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def star(draw, x, y, size, colour):
    pts = []
    for i in range(8):
        angle = math.pi / 4 * i
        radius = size if i % 2 == 0 else size * 0.34
        pts.append((x + math.cos(angle) * radius, y + math.sin(angle) * radius))
    draw.polygon(pts, fill=colour)


def draw_ears(draw, hx, hy, head_r, style, body, deep, cream, wing, ss):
    """One ear silhouette per kit family, so the families read apart.

    Every polygon is built from head_r, so the shapes scale with the head and
    keep working at any frame size.
    """
    if style == 'halo':
        r = head_r * 0.50
        draw.ellipse((hx - r, hy - head_r * 1.62 - r, hx + r, hy - head_r * 1.62 + r),
                     outline=mix(wing, (255, 255, 255), 0.35) + (235,), width=max(2, ss * 3))
        return
    for side in (-1, 1):
        # 'round' keeps the original reference silhouette, so the elemental
        # atlas and the mascot art do not drift when families gain their ears.
        if style == 'long':
            draw.polygon([(hx + side * head_r * 0.18, hy - head_r * 0.28),
                          (hx + side * head_r * 0.30, hy - head_r * 1.62),
                          (hx + side * head_r * 0.56, hy - head_r * 0.10)], fill=deep + (255,))
            draw.polygon([(hx + side * head_r * 0.30, hy - head_r * 0.30),
                          (hx + side * head_r * 0.34, hy - head_r * 1.42),
                          (hx + side * head_r * 0.48, hy - head_r * 0.16)], fill=cream + (255,))
        elif style == 'fin':
            draw.polygon([(hx + side * head_r * 0.80, hy - head_r * 0.30),
                          (hx + side * head_r * 1.52, hy - head_r * 0.66),
                          (hx + side * head_r * 0.92, hy + head_r * 0.16)], fill=deep + (255,))
            draw.polygon([(hx + side * head_r * 0.90, hy - head_r * 0.26),
                          (hx + side * head_r * 1.34, hy - head_r * 0.52),
                          (hx + side * head_r * 0.96, hy - head_r * 0.04)], fill=cream + (255,))
        elif style == 'horn':
            draw.polygon([(hx + side * head_r * 0.28, hy - head_r * 0.40),
                          (hx + side * head_r * 0.74, hy - head_r * 1.18),
                          (hx + side * head_r * 0.80, hy - head_r * 0.22)], fill=deep + (255,))
            draw.polygon([(hx + side * head_r * 0.42, hy - head_r * 0.44),
                          (hx + side * head_r * 0.70, hy - head_r * 1.02),
                          (hx + side * head_r * 0.64, hy - head_r * 0.30)], fill=mix(cream, wing, 0.25) + (255,))
        elif style == 'crystal':
            draw.polygon([(hx + side * head_r * 0.24, hy - head_r * 0.30),
                          (hx + side * head_r * 0.50, hy - head_r * 1.46),
                          (hx + side * head_r * 0.78, hy - head_r * 0.52),
                          (hx + side * head_r * 0.54, hy - head_r * 0.20)], fill=deep + (255,))
            draw.polygon([(hx + side * head_r * 0.38, hy - head_r * 0.36),
                          (hx + side * head_r * 0.52, hy - head_r * 1.18),
                          (hx + side * head_r * 0.66, hy - head_r * 0.50)],
                         fill=mix(wing, cream, 0.45) + (240,))
        elif style == 'tuft':
            for k in (0, 1):
                bx = hx + side * head_r * (0.34 + 0.24 * k)
                draw.polygon([(bx - head_r * 0.12, hy - head_r * 0.44),
                              (bx + side * head_r * 0.10, hy - head_r * 1.06),
                              (bx + head_r * 0.12, hy - head_r * 0.40)], fill=deep + (255,))
                draw.polygon([(bx - head_r * 0.05, hy - head_r * 0.48),
                              (bx + side * head_r * 0.06, hy - head_r * 0.92),
                              (bx + head_r * 0.05, hy - head_r * 0.46)], fill=cream + (255,))
        elif style == 'werewolf':
            # The werewolfpuff silhouette: tall wolf ears with a dark outer
            # wedge and a warm inner ear, matching the vector breed markup.
            draw.polygon([(hx + side * head_r * 0.16, hy - head_r * 0.26),
                          (hx + side * head_r * 0.58, hy - head_r * 1.38),
                          (hx + side * head_r * 0.86, hy - head_r * 0.02)], fill=deep + (255,))
            draw.polygon([(hx + side * head_r * 0.27, hy - head_r * 0.34),
                          (hx + side * head_r * 0.56, hy - head_r * 1.14),
                          (hx + side * head_r * 0.72, hy - head_r * 0.10)], fill=cream + (255,))
            draw.polygon([(hx + side * head_r * 0.38, hy - head_r * 0.44),
                          (hx + side * head_r * 0.56, hy - head_r * 0.96),
                          (hx + side * head_r * 0.64, hy - head_r * 0.22)], fill=mix(deep, body, 0.35) + (255,))
        else:  # leaf: the reference cat ear with a leaf at the tip
            base_a = (hx + side * head_r * 0.10, hy - head_r * 0.32)
            tip = (hx + side * head_r * 0.52, hy - head_r * 1.24)
            base_b = (hx + side * head_r * 0.82, hy - head_r * 0.02)
            draw.polygon([base_a, tip, base_b], fill=deep + (255,))
            draw.polygon([(hx + side * head_r * 0.26, hy - head_r * 0.36),
                          (hx + side * head_r * 0.50, hy - head_r * 1.02),
                          (hx + side * head_r * 0.68, hy - head_r * 0.14)], fill=cream + (255,))
            draw.polygon([(tip[0], tip[1] + head_r * 0.06),
                          (tip[0] + side * head_r * 0.14, tip[1] - head_r * 0.16),
                          (tip[0] + side * head_r * 0.17, tip[1] + head_r * 0.05)],
                         fill=wing + (245,), outline=deep + (255,))


def draw_creature(canvas, cx, cy, R, rx, ry, legs, body, deep, dark, wing, eye,
                  kit, style, back_view, turn, facing, open_eye, mood, face, ss):
    ear_style, hair_style, cloth_style, eye_style = style
    draw = ImageDraw.Draw(canvas, 'RGBA')
    cream = mix(body, (255, 255, 255), 0.74)
    light = mix(body, (255, 255, 255), 0.42)
    shine = mix(eye, (255, 255, 255), 0.35)

    head_r = R * 0.86
    hx = cx + turn * R * 0.10
    hy = cy - R * 0.58
    torso_cx, torso_cy = cx, cy + R * 0.46
    # The kit's body shape scales the torso: tall families stay narrow, stout
    # families widen, and the default round family matches the old rig exactly.
    trx, try_ = rx * 0.80, ry * 0.56

    # Fluffy tail behind the body, swinging against the turn.
    if not back_view:
        tail_x = cx - turn * R * 0.30 - R * 0.78
        tail_y = cy + R * 0.34
        draw.polygon([(tail_x, tail_y + R * 0.30), (tail_x - R * 0.34, tail_y - R * 0.10),
                      (tail_x - R * 0.20, tail_y - R * 0.52), (tail_x + R * 0.12, tail_y - R * 0.20)],
                     fill=cream + (255,), outline=deep + (255,))
        draw.line([(tail_x + R * 0.02, tail_y + R * 0.16), (tail_x - R * 0.18, tail_y - R * 0.32)],
                  fill=mix(cream, deep, 0.25) + (200,), width=ss * 2)

    # Body: a soft pear, chubbier at the hips, with a cream belly.
    draw.ellipse((torso_cx - trx, torso_cy - try_, torso_cx + trx, torso_cy + try_), fill=deep + (255,))
    draw.ellipse((torso_cx - trx * 0.95, torso_cy - try_ * 0.97,
                  torso_cx + trx * 0.95, torso_cy + try_ * 0.93), fill=body + (255,))
    draw.ellipse((torso_cx - trx * 0.62, torso_cy - try_ * 0.42,
                  torso_cx + trx * 0.62, torso_cy + try_ * 0.88), fill=cream + (255,))

    # Garment sits on the torso, under the ruff.
    vest_top = torso_cy - try_ * 0.18
    vest_bottom = torso_cy + try_ * 0.58
    if cloth_style == 'robe':
        draw.polygon([(torso_cx - trx * 0.78, vest_top), (torso_cx + trx * 0.78, vest_top),
                      (torso_cx + trx * 0.96, vest_bottom + try_ * 0.28), (torso_cx - trx * 0.96, vest_bottom + try_ * 0.28)],
                     fill=mix(eye, deep, 0.25) + (255,), outline=deep + (255,))
    elif cloth_style == 'scarf':
        draw.rounded_rectangle((torso_cx - trx * 0.82, vest_top - try_ * 0.10, torso_cx + trx * 0.82, vest_top + try_ * 0.22),
                               radius=R * 0.14, fill=mix(eye, deep, 0.2) + (255,), outline=deep + (255,), width=ss * 2)
        draw.polygon([(torso_cx + trx * 0.30, vest_top + try_ * 0.16), (torso_cx + trx * 0.58, vest_top + try_ * 0.80),
                      (torso_cx + trx * 0.22, vest_top + try_ * 0.66)], fill=mix(eye, deep, 0.3) + (255,), outline=deep + (255,))
    elif cloth_style == 'hoodie':
        draw.rounded_rectangle((torso_cx - trx * 0.74, vest_top - try_ * 0.08, torso_cx + trx * 0.74, vest_bottom),
                               radius=R * 0.20, fill=mix(eye, deep, 0.30) + (255,), outline=deep + (255,), width=ss * 2)
        for dx in (-0.14, 0.14):
            draw.line([(torso_cx + trx * dx, vest_top + try_ * 0.10), (torso_cx + trx * dx, vest_top + try_ * 0.42)],
                      fill=cream + (255,), width=ss * 2)
    elif cloth_style == 'armour':
        draw.polygon([(torso_cx - trx * 0.80, vest_top), (torso_cx + trx * 0.80, vest_top),
                      (torso_cx + trx * 0.88, vest_bottom), (torso_cx - trx * 0.88, vest_bottom)],
                     fill=mix(eye, (214, 224, 238), 0.55) + (255,), outline=deep + (255,))
        draw.line([(torso_cx, vest_top + try_ * 0.06), (torso_cx, vest_bottom)], fill=light + (255,), width=ss * 3)
    elif cloth_style == 'cape':
        draw.polygon([(torso_cx - trx * 0.70, vest_top - try_ * 0.08), (torso_cx + trx * 0.70, vest_top - try_ * 0.08),
                      (torso_cx + trx * 1.02, vest_bottom + try_ * 0.30), (torso_cx - trx * 1.02, vest_bottom + try_ * 0.30)],
                     fill=mix(eye, deep, 0.3) + (255,), outline=deep + (255,))
        draw.ellipse((torso_cx - R * 0.10, vest_top - try_ * 0.16, torso_cx + R * 0.10, vest_top + try_ * 0.04),
                     fill=shine + (255,), outline=deep + (255,))
    elif cloth_style == 'vest':
        draw.rounded_rectangle((torso_cx - trx * 0.72, vest_top, torso_cx + trx * 0.72, vest_bottom),
                               radius=R * 0.22, fill=mix(eye, deep, 0.25) + (255,), outline=deep + (255,), width=ss * 2)
        draw.line([(torso_cx - trx * 0.50, vest_bottom - try_ * 0.20), (torso_cx + trx * 0.50, vest_bottom - try_ * 0.20)],
                  fill=mix(eye, (255, 255, 255), 0.55) + (220,), width=ss * 2)

    # Chest ruff: the fluffy collar that reads as this species.
    for i in range(5):
        fx = torso_cx + (i - 2) * R * 0.29
        fy = torso_cy - try_ * 0.52 + abs(i - 2) * R * 0.055
        draw.ellipse((fx - R * 0.21, fy - R * 0.19, fx + R * 0.21, fy + R * 0.23), fill=cream + (255,))

    # Arms with oversized plush paws.
    for side in (-1, 1):
        sx = cx + side * R * 0.68
        sy = cy + R * 0.16
        px = cx + side * R * 0.90
        py = cy + R * 0.62
        draw.line([(sx, sy), (px, py)], fill=deep + (255,), width=int(ss * 7))
        draw.ellipse((sx - R * 0.17, sy - R * 0.17, sx + R * 0.17, sy + R * 0.17), fill=body + (255,))
        draw.ellipse((px - R * 0.26, py - R * 0.24, px + R * 0.26, py + R * 0.26),
                     fill=cream + (255,), outline=deep + (255,), width=ss)
        # Knuckle creases rather than bead pads, so the paw reads as fur.
        for toe in (-1, 0, 1):
            tx = px + toe * R * 0.09
            draw.line([(tx, py - R * 0.22), (tx, py - R * 0.04)], fill=mix(cream, deep, 0.35) + (200,), width=ss)

    # Wide bean-toed feet.
    foot_y = cy + R * 1.00 + legs * ss
    for side in (-1, 1):
        fx = cx + side * R * 0.38
        draw.ellipse((fx - R * 0.33, foot_y - R * 0.19, fx + R * 0.33, foot_y + R * 0.23),
                     fill=cream + (255,), outline=deep + (255,), width=ss)
        for toe in (-1, 1):
            tx = fx + toe * R * 0.12
            draw.line([(tx, foot_y - R * 0.16), (tx, foot_y + R * 0.06)], fill=mix(cream, deep, 0.35) + (190,), width=ss)

    # Kit ears: each family has its own silhouette instead of one shared pair.
    draw_ears(draw, hx, hy, head_r, ear_style, body, deep, cream, wing, ss)

    # A fringe of fur spikes around the head, so the silhouette is fluffy
    # rather than a flat disc; the head fill covers their roots.
    for k in range(24):
        ang = math.pi * 2 * k / 24
        nx, ny = math.cos(ang), math.sin(ang)
        ex, ey = hx + nx * head_r * 0.96, hy + ny * head_r * 0.96
        tipx, tipy = hx + nx * head_r * 1.12, hy + ny * head_r * 1.10
        w = head_r * 0.085
        draw.polygon([(ex - ny * w, ey + nx * w), (tipx, tipy), (ex + ny * w, ey - nx * w)],
                     fill=mix(body, (255, 255, 255), 0.10) + (255,))

    # Head.
    draw.ellipse((hx - head_r, hy - head_r, hx + head_r, hy + head_r), fill=deep + (255,))
    draw.ellipse((hx - head_r * 0.97, hy - head_r * 0.99, hx + head_r * 0.97, hy + head_r * 0.96), fill=body + (255,))
    # Soft top-left sheen, so the head has volume instead of a flat fill.
    sheen = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(sheen, 'RGBA').ellipse(
        (hx - head_r * 0.88, hy - head_r * 0.94, hx + head_r * 0.06, hy - head_r * 0.12),
        fill=(255, 255, 255, 95))
    canvas.alpha_composite(sheen.filter(ImageFilter.GaussianBlur(ss * 6)))

    # Fur: crown tufts, cheek fluff and the hair-style variation.
    for k in range(3):
        fx = hx + (k - 1) * head_r * 0.26
        draw.polygon([(fx - head_r * 0.11, hy - head_r * 0.74), (fx, hy - head_r * 0.94),
                      (fx + head_r * 0.11, hy - head_r * 0.74)], fill=light + (255,))
    for side in (-1, 1):
        for k in range(2):
            by = hy + head_r * (0.16 + 0.22 * k)
            bx = hx + side * head_r * 0.88
            draw.polygon([(bx, by - head_r * 0.13), (bx + side * head_r * 0.26, by + head_r * 0.04),
                          (bx, by + head_r * 0.18)], fill=mix(body, (255, 255, 255), 0.16) + (255,))
    if hair_style == 'topknot':
        draw.ellipse((hx - head_r * 0.20, hy - head_r * 1.16, hx + head_r * 0.20, hy - head_r * 0.80),
                     fill=light + (255,), outline=deep + (255,), width=ss)
    elif hair_style == 'bob':
        for side in (-1, 1):
            draw.ellipse((hx + side * head_r * 0.62 - head_r * 0.26, hy + head_r * 0.10,
                          hx + side * head_r * 0.62 + head_r * 0.26, hy + head_r * 0.62), fill=light + (255,))
    elif hair_style == 'spike':
        for k in range(3):
            fx = hx + (k - 1) * head_r * 0.26
            draw.polygon([(fx - head_r * 0.10, hy - head_r * 0.86), (fx, hy - head_r * 1.22),
                          (fx + head_r * 0.10, hy - head_r * 0.86)], fill=light + (255,))
    else:
        for k in range(4):
            fx = hx + (k - 1.5) * head_r * 0.26
            draw.arc((fx - head_r * 0.14, hy - head_r * 0.78, fx + head_r * 0.14, hy - head_r * 0.46),
                     190, 350, fill=mix(body, deep, 0.18) + (200,), width=ss * 2)

    # Crown leaf, curved so it reads as a leaf rather than a diamond.
    lx, ly = hx + turn * head_r * 0.06, hy - head_r * 0.92
    draw.polygon([(lx - head_r * 0.04, ly + head_r * 0.12), (lx + head_r * 0.24, ly - head_r * 0.08),
                  (lx + head_r * 0.10, ly - head_r * 0.60), (lx - head_r * 0.16, ly - head_r * 0.34)],
                 fill=mix(wing, (255, 255, 255), 0.16) + (250,), outline=deep + (255,))
    draw.line([(lx - head_r * 0.01, ly + head_r * 0.08), (lx + head_r * 0.02, ly - head_r * 0.48)],
              fill=mix(wing, deep, 0.25) + (190,), width=ss)

    if back_view:
        nape = hx + turn * head_r * 0.12
        draw.ellipse((nape - head_r * 0.34, hy - head_r * 0.34, nape + head_r * 0.34, hy + head_r * 0.30),
                     fill=cream + (255,))
        for clump in (-1, 1):
            cx2 = nape + clump * head_r * (0.22 + 0.10 * abs(turn))
            draw.ellipse((cx2 - head_r * 0.16, hy - head_r * 0.24, cx2 + head_r * 0.16, hy + head_r * 0.14),
                         fill=mix(body, (255, 255, 255), 0.30) + (255,))
        star(draw, lx + head_r * 0.34, ly - head_r * 0.30, head_r * 0.10, (255, 255, 255, 230))
        return

    # Eyes: dark rim, two-tone iris, pupil, two highlights and a lash line.
    eye_dx = head_r * 0.42
    eye_rx, eye_ry = head_r * 0.33, head_r * 0.41
    eye_centre = hx + turn * head_r * 0.22
    squash = max(0.30, abs(facing))
    for ex in (eye_centre - eye_dx * squash, eye_centre + eye_dx * squash):
        if open_eye <= 0:
            draw.arc((ex - eye_rx, hy - eye_ry * 0.32, ex + eye_rx, hy + eye_ry * 0.52),
                     205, 335, fill=dark + (255,), width=ss * 3)
            continue
        ry_e = eye_ry * min(1.25, open_eye)
        draw.ellipse((ex - eye_rx, hy - ry_e, ex + eye_rx, hy + ry_e), fill=dark + (255,))
        draw.ellipse((ex - eye_rx * 0.90, hy - ry_e * 0.90, ex + eye_rx * 0.90, hy + ry_e * 0.90),
                     fill=(255, 255, 255, 255))
        ir = eye_rx * 0.80
        draw.ellipse((ex - ir, hy - ir * 1.02, ex + ir, hy + ir * 1.02), fill=mix(eye, dark, 0.40) + (255,))
        draw.ellipse((ex - ir * 0.86, hy - ir * 0.90, ex + ir * 0.86, hy + ir * 0.90), fill=eye + (255,))
        draw.ellipse((ex - ir * 0.52, hy - ir * 0.30, ex + ir * 0.52, hy + ir * 0.64),
                     fill=mix(eye, (255, 255, 255), 0.45) + (255,))
        draw.ellipse((ex - ir * 0.32, hy - ir * 0.46, ex + ir * 0.32, hy + ir * 0.54), fill=(10, 20, 34, 255))
        if eye_style == 'star':
            draw.polygon([(ex, hy - ir * 0.40), (ex + ir * 0.16, hy), (ex, hy + ir * 0.44),
                          (ex - ir * 0.16, hy)], fill=(255, 255, 255, 235))
        draw.ellipse((ex - ir * 0.66, hy - ir * 0.74, ex - ir * 0.12, hy - ir * 0.20), fill=(255, 255, 255, 245))
        draw.ellipse((ex + ir * 0.20, hy + ir * 0.22, ex + ir * 0.50, hy + ir * 0.52), fill=(255, 255, 255, 205))
        draw.arc((ex - eye_rx, hy - ry_e * 1.08, ex + eye_rx, hy + ry_e * 1.02), 200, 340,
                 fill=dark + (255,), width=ss * 2)

    # Muzzle, nose and mouth.
    mx, my = hx + turn * head_r * 0.10, hy + head_r * 0.52
    draw.ellipse((mx - head_r * 0.34, my - head_r * 0.20, mx + head_r * 0.34, my + head_r * 0.26), fill=cream + (255,))
    nx, ny = mx, my - head_r * 0.12
    draw.polygon([(nx - head_r * 0.06, ny), (nx + head_r * 0.06, ny), (nx, ny + head_r * 0.05)], fill=dark + (255,))
    draw.line([(nx, ny + head_r * 0.05), (nx, ny + head_r * 0.10)], fill=dark + (170,), width=ss)

    mw = head_r * 0.20  # mouth half width
    mm = my + head_r * 0.10
    if mood in ('smile_open', 'grin', 'laugh'):
        wide = 1.0 if mood == 'smile_open' else 1.18
        draw.pieslice((mx - mw * wide, mm - head_r * 0.14, mx + mw * wide, mm + head_r * 0.22),
                      0, 180, fill=(26, 18, 30, 255))
        draw.ellipse((mx - mw * 0.62, mm + head_r * 0.05, mx + mw * 0.62, mm + head_r * 0.20),
                     fill=(255, 128, 170, 255))
        for side in (-1, 1):
            fx = mx + side * mw * 0.55
            draw.polygon([(fx - head_r * 0.035, mm - head_r * 0.10), (fx + head_r * 0.035, mm - head_r * 0.10),
                          (fx, mm + head_r * 0.01)], fill=(255, 255, 255, 248))
    elif mood == 'small_smile':
        draw.arc((mx - mw * 0.8, mm - head_r * 0.10, mx + mw * 0.8, mm + head_r * 0.14),
                 15, 165, fill=dark + (255,), width=ss * 3)
    elif mood == 'flat':
        draw.line([(mx - mw * 0.6, mm), (mx + mw * 0.6, mm)], fill=dark + (255,), width=ss * 3)
    elif mood == 'smirk':
        draw.arc((mx - mw * 0.2, mm - head_r * 0.08, mx + mw, mm + head_r * 0.12),
                 10, 130, fill=dark + (255,), width=ss * 3)
    elif mood == 'o':
        draw.ellipse((mx - mw * 0.36, mm - head_r * 0.06, mx + mw * 0.36, mm + head_r * 0.14),
                     fill=(26, 18, 30, 255))
    elif mood == 'wave':
        draw.arc((mx - mw * 0.9, mm - head_r * 0.02, mx, mm + head_r * 0.14), 15, 165, fill=dark + (255,), width=ss * 3)
        draw.arc((mx, mm - head_r * 0.02, mx + mw * 0.9, mm + head_r * 0.14), 15, 165, fill=dark + (255,), width=ss * 3)
    elif mood == 'tiny':
        draw.arc((mx - mw * 0.32, mm - head_r * 0.02, mx + mw * 0.32, mm + head_r * 0.10),
                 15, 165, fill=dark + (255,), width=ss * 2)
    elif mood == 'frown':
        draw.arc((mx - mw * 0.8, mm, mx + mw * 0.8, mm + head_r * 0.18), 195, 345, fill=dark + (255,), width=ss * 3)
    elif mood == 'snarl':
        draw.pieslice((mx - mw * 0.95, mm - head_r * 0.12, mx + mw * 0.95, mm + head_r * 0.18),
                      0, 180, fill=(26, 18, 30, 255))
        for side in (-1, 1):
            fx = mx + side * mw * 0.50
            draw.polygon([(fx - head_r * 0.04, mm - head_r * 0.08), (fx + head_r * 0.04, mm - head_r * 0.08),
                          (fx, mm + head_r * 0.03)], fill=(255, 255, 255, 248))
    else:
        draw.arc((mx - mw * 0.7, mm - head_r * 0.06, mx + mw * 0.7, mm + head_r * 0.14),
                 15, 165, fill=dark + (255,), width=ss * 2)

    # Cheek blush, brows, sparkles and sleep marks.
    blush = 0.26 + 0.6 * (face.get('blush', 0.0) if face else 0.0)
    blush_layer = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    blush_draw = ImageDraw.Draw(blush_layer, 'RGBA')
    for side in (-1, 1):
        bx = hx + side * head_r * 0.66
        blush_draw.ellipse((bx - head_r * 0.16, hy + head_r * 0.26, bx + head_r * 0.16, hy + head_r * 0.42),
                           fill=(255, 118, 158, int(90 + 220 * blush)))
    canvas.alpha_composite(blush_layer.filter(ImageFilter.GaussianBlur(ss * 4)))
    if face:
        brow = face.get('brow')
        if brow:
            for side in (-1, 1):
                bx = eye_centre + side * eye_dx * squash
                by = hy - eye_ry * 1.34
                inner = bx - side * eye_rx * 0.80
                outer = bx + side * eye_rx * 0.80
                drop = {'up': 0.10, 'down': -0.10, 'one': 0.17, 'sad': -0.15, 'angry': -0.18}.get(brow, 0.0)
                if brow == 'one' and side > 0:
                    drop = 0.02
                draw.line([(outer, by + drop * head_r * 0.50), (inner, by + drop * head_r)],
                          fill=dark + (255,), width=ss * 3)
        for k in range(face.get('sparkles', 0)):
            ang = -0.9 + k * 0.9
            star(draw, cx + math.cos(ang) * R * 1.15, cy + math.sin(ang) * R * 0.90 - R * 0.2,
                 R * 0.11, (255, 255, 255, 235))
        if face.get('zzz'):
            draw.text((hx + head_r * 0.70, hy - head_r * 0.95), 'z', fill=dark + (230,))
    else:
        star(draw, lx + head_r * 0.30, ly - head_r * 0.24, head_r * 0.09, (255, 255, 255, 220))
