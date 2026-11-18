"""Elemental Puffle palettes and elemental effects.

The 24 variants from the collection brief share one body; each supplies its
palette and a short effect motif, so the atlas is painted with literal hexes and
the element reads from the aura and particles around the creature rather than
from a different silhouette.
"""

import math

from PIL import ImageDraw


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def _dark(hex_colour, t=0.55):
    value = hex_colour.lstrip('#')
    r, g, b = (int(value[i:i + 2], 16) for i in (0, 2, 4))
    r, g, b = mix((r, g, b), (16, 16, 24), t)
    return f'#{r:02X}{g:02X}{b:02X}'


# body, wing (tuft), eye, deep, effect
ELEMENTS = {
    'Ember':     ('#FF6B35', '#FFB347', '#FFD166', '#C73E1D', 'fire'),
    'Bloom':     ('#7FD36C', '#B9F19F', '#4CAF50', '#4CAF50', 'grass'),
    'Tideflit':  ('#00CFFF', '#A0F6FF', '#0077B6', '#0077B6', 'water'),
    'Whisp':     ('#FFFFFF', '#DDF7FF', '#4BC8FF', '#89DBFF', 'air'),
    'Volt':      ('#FFE600', '#FFF066', '#FFB700', '#FFB700', 'electric'),
    'Frost':     ('#FFFFFF', '#DDF7FF', '#6EB5FF', '#8FD3FF', 'ice'),
    'Terra':     ('#6B8E23', '#D2B48C', '#8FBC8F', '#556B2F', 'earth'),
    'Venom':     ('#8A2BE2', '#ADFF2F', '#7FFF00', '#6A0DAD', 'poison'),
    'Alloy':     ('#C0C0C0', '#E5E4E2', '#5DADEC', '#7F8C8D', 'metal'),
    'Shadow':    ('#1F1F2E', '#363650', '#FF006A', '#8F00FF', 'dark'),
    'Celestial': ('#FFFFFF', '#F4F7FF', '#6EF5FF', '#DDF7FF', 'light'),
    'Mystic':    ('#7D6CFF', '#B897FF', '#C294FF', '#6B46FF', 'arcane'),
    'Spirit':    ('#D8D8FF', '#AFAFFF', '#8B8BFF', '#F2F2FF', 'ghost'),
    'Crystal':   ('#6EEBFF', '#D7FFFF', '#B7AFFF', '#FFFFFF', 'crystal'),
    'Storm':     ('#5E7CE2', '#8EB8FF', '#DDEBFF', '#A4A4A4', 'storm'),
    'Lunar':     ('#EDF2FF', '#D6DCFF', '#BCCAFF', '#FFFFFF', 'moon'),
    'Solar':     ('#FFD74F', '#FFE57A', '#FFB800', '#FFF5B8', 'sun'),
    'Floral':    ('#FFB6D9', '#FFD6EA', '#D6FFDA', '#FFF2F8', 'flower'),
    'Sand':      ('#E2C290', '#F4D7A3', '#A97142', '#D2A679', 'sand'),
    'Magma':     ('#FF4D00', '#FF7A00', '#FFD166', '#A61B00', 'magma'),
    'Cosmic':    ('#1B1B3A', '#4E4EBD', '#8FE3FF', '#7B68EE', 'cosmic'),
    'Time':      ('#D4AF37', '#FFF3B0', '#B8860B', '#FFD700', 'time'),
    'Dream':     ('#FFD6F6', '#D6E4FF', '#FFC8E8', '#E2D6FF', 'dream'),
    'Sound':     ('#FF71CE', '#01CDFE', '#05FFA1', '#B967FF', 'sound'),
    # The mythic form: rainbow energy and a world-tree spark, six hexes.
    'Aether':    ('#FFFFFF', '#A8FFFF', '#00FFF7', '#E6D5FF', 'aether'),
    # Void form. The owner supplied no hexes for it, so these are the
    # project's existing Void palette rather than invented colours.
    'Hollow':    ('#150C2E', '#3A2A66', '#8F00FF', '#0B0618', 'void'),
}


def _luma(hex_colour):
    value = hex_colour.lstrip('#')
    r, g, b = (int(value[i:i + 2], 16) for i in (0, 2, 4))
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255


def palette_of(name):
    body, wing, eye, deep, _ = ELEMENTS[name]
    # Near-white bodies take their outline from the body itself, otherwise the
    # creature disappears into a pale background.
    outline = body if _luma(body) > 0.82 else deep
    return {'body': body, 'wing': wing, 'eye': eye, 'deep': deep,
            'dark': _dark(outline, 0.62)}


def rgb(value):
    value = value.lstrip('#')
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))


def _star(draw, x, y, size, colour):
    pts = []
    for i in range(8):
        angle = math.pi / 4 * i
        r = size if i % 2 == 0 else size * 0.34
        pts.append((x + math.cos(angle) * r, y + math.sin(angle) * r))
    draw.polygon(pts, fill=colour)


def _flame(draw, x, y, height, width, colour, lean=0.0):
    draw.polygon([(x - width, y), (x + lean * width, y - height * 0.55),
                  (x + width * 0.25 + lean * width, y - height), (x + width, y)], fill=colour)


def draw_effects(canvas, cx, cy, R, name, phase=0.0, ss=2):
    """Aura, motes and motifs for one element, drawn over the creature."""
    body, wing, eye, deep, effect = ELEMENTS[name]
    body_c, wing_c, eye_c, deep_c = rgb(body), rgb(wing), rgb(eye), rgb(deep)
    draw = ImageDraw.Draw(canvas, 'RGBA')

    if effect in ('fire', 'magma'):
        for k in range(4):
            fx = cx + math.cos(phase + k * 1.6) * R * 0.95
            fy = cy + R * 0.55 + math.sin(phase * 1.4 + k) * R * 0.12
            _flame(draw, fx, fy, R * (0.42 + 0.10 * k % 2), R * 0.09,
                   mix(body_c, (255, 236, 150), 0.45) + (235,), lean=0.4)
        for k in range(6):
            ex = cx + math.cos(phase * 1.7 + k * 2.1) * R * (0.7 + 0.2 * (k % 3))
            ey = cy - R * 0.4 + math.sin(phase + k) * R * 0.6
            draw.ellipse((ex - R * 0.035, ey - R * 0.035, ex + R * 0.035, ey + R * 0.035),
                         fill=mix(body_c, (255, 230, 160), 0.6) + (230,))
    elif effect == 'grass':
        for k in range(5):
            ang = -0.9 + k * 0.45
            px = cx + math.cos(ang) * R * 1.05
            py = cy + math.sin(ang) * R * 0.9
            draw.ellipse((px - R * 0.11, py - R * 0.06, px + R * 0.11, py + R * 0.06),
                         fill=mix(wing_c, (255, 255, 255), 0.25) + (235,))
            draw.ellipse((px - R * 0.04, py - R * 0.025, px + R * 0.04, py + R * 0.025),
                         fill=mix(body_c, (255, 220, 120), 0.5) + (245,))
        for k in range(3):
            lx = cx + math.cos(phase + k * 2.0) * R * 1.15
            ly = cy - R * 0.2 + math.sin(phase + k) * R * 0.5
            draw.polygon([(lx, ly - R * 0.10), (lx + R * 0.09, ly), (lx, ly + R * 0.10),
                          (lx - R * 0.09, ly)], fill=deep_c + (215,))
    elif effect == 'water':
        for k in range(5):
            bx = cx + math.cos(phase + k * 1.9) * R * (0.85 + 0.1 * k)
            by = cy - R * 0.5 + math.sin(phase * 1.2 + k) * R * 0.7
            r = R * (0.06 + 0.02 * (k % 3))
            draw.ellipse((bx - r, by - r, bx + r, by + r), outline=(255, 255, 255, 220), width=ss)
        for k in range(2):
            wy = cy + R * (0.85 + 0.12 * k)
            draw.arc((cx - R * 1.05, wy - R * 0.18, cx + R * 1.05, wy + R * 0.22),
                     200, 340, fill=mix(eye_c, (255, 255, 255), 0.45) + (200,), width=ss * 2)
    elif effect == 'air':
        for k in range(3):
            fx = cx + math.cos(phase * 0.8 + k * 2.2) * R * 1.1
            fy = cy + math.sin(phase * 0.9 + k) * R * 0.7
            draw.arc((fx - R * 0.16, fy - R * 0.10, fx + R * 0.16, fy + R * 0.14),
                     150, 330, fill=mix(wing_c, (255, 255, 255), 0.5) + (230,), width=ss * 2)
        for k in range(2):
            sy = cy + R * (0.2 + 0.3 * k)
            draw.arc((cx - R * 1.15, sy - R * 0.22, cx + R * 0.2, sy + R * 0.22),
                     300, 40, fill=(255, 255, 255, 150), width=ss)
    elif effect == 'electric':
        for k in range(2):
            bx = cx + (-1 if k else 1) * R * 0.95
            pts = [(bx, cy - R * 0.55), (bx + R * 0.16, cy - R * 0.2), (bx - R * 0.05, cy - R * 0.16),
                   (bx + R * 0.14, cy + R * 0.28)]
            draw.line(pts, fill=(255, 255, 255, 240), width=ss * 2, joint='curve')
        for k in range(5):
            sx = cx + math.cos(phase * 2 + k * 1.3) * R * 1.1
            sy = cy + math.sin(phase * 2 + k * 1.3) * R * 0.8
            _star(draw, sx, sy, R * 0.07, mix(body_c, (255, 255, 255), 0.6) + (240,))
    elif effect == 'ice':
        for k in range(4):
            sx = cx + math.cos(phase * 0.6 + k * 1.6) * R * 1.0
            sy = cy - R * 0.3 + math.sin(phase * 0.7 + k) * R * 0.6
            for arm in range(3):
                a = math.pi / 3 * arm + phase * 0.2
                draw.line([(sx - math.cos(a) * R * 0.09, sy - math.sin(a) * R * 0.09),
                           (sx + math.cos(a) * R * 0.09, sy + math.sin(a) * R * 0.09)],
                          fill=(255, 255, 255, 220), width=ss)
        draw.polygon([(cx + R * 0.85, cy + R * 0.55), (cx + R * 1.05, cy + R * 0.15),
                      (cx + R * 1.12, cy + R * 0.62)], fill=mix(eye_c, (255, 255, 255), 0.5) + (220,))
    elif effect == 'earth':
        for k in range(3):
            px = cx + (k - 1) * R * 0.7
            draw.polygon([(px - R * 0.12, cy + R * 1.05), (px - R * 0.04, cy + R * 0.86),
                          (px + R * 0.10, cy + R * 0.90), (px + R * 0.14, cy + R * 1.06)],
                         fill=mix(deep_c, (120, 96, 70), 0.4) + (235,))
        for k in range(3):
            sx = cx + math.cos(phase * 0.5 + k * 2.4) * R * 1.05
            sy = cy - R * 0.5 + math.sin(phase * 0.5 + k) * R * 0.4
            draw.ellipse((sx - R * 0.07, sy - R * 0.07, sx + R * 0.07, sy + R * 0.07),
                         fill=mix(wing_c, (200, 230, 200), 0.4) + (230,))
    elif effect == 'poison':
        for k in range(3):
            mx = cx + (k - 1) * R * 0.85
            my = cy + R * 0.65 + (k % 2) * R * 0.12
            draw.ellipse((mx - R * 0.14, my - R * 0.10, mx + R * 0.14, my + R * 0.04),
                         fill=mix(wing_c, (255, 255, 255), 0.15) + (240,))
            draw.rectangle((mx - R * 0.03, my, mx + R * 0.03, my + R * 0.16), fill=mix(deep_c, (240, 240, 220), 0.5) + (235,))
        for k in range(6):
            sx = cx + math.cos(phase + k * 1.1) * R * (0.6 + 0.12 * k)
            sy = cy - R * 0.5 + math.sin(phase * 1.3 + k) * R * 0.7
            draw.ellipse((sx - R * 0.028, sy - R * 0.028, sx + R * 0.028, sy + R * 0.028),
                         fill=mix(body_c, (200, 255, 120), 0.55) + (200,))
    elif effect == 'metal':
        for k in range(3):
            hx = cx + (k - 1) * R * 0.95
            hy = cy + R * 0.1
            pts = [(hx + math.cos(a) * R * 0.14, hy + math.sin(a) * R * 0.14) for a in
                   (math.pi / 6, math.pi / 2, 5 * math.pi / 6, 7 * math.pi / 6, 3 * math.pi / 2, -math.pi / 6)]
            draw.polygon(pts, fill=mix(body_c, (255, 255, 255), 0.5) + (225,), outline=deep_c + (255,))
        draw.ellipse((cx - R * 0.13, cy + R * 0.20, cx + R * 0.13, cy + R * 0.46),
                     fill=mix(eye_c, (255, 255, 255), 0.4) + (235,))
    elif effect == 'dark':
        for k in range(4):
            fx = cx + math.cos(phase + k * 1.7) * R * 1.0
            fy = cy + R * 0.6
            _flame(draw, fx, fy, R * (0.40 + 0.08 * k), R * 0.10,
                   mix(deep_c, (60, 0, 90), 0.45) + (215,), lean=-0.3)
        for k in range(5):
            sx = cx + math.cos(phase * 1.4 + k * 2.0) * R * 1.1
            sy = cy - R * 0.3 + math.sin(phase + k) * R * 0.6
            draw.ellipse((sx - R * 0.03, sy - R * 0.03, sx + R * 0.03, sy + R * 0.03),
                         fill=rgb('#FF006A') + (235,))
    elif effect == 'light':
        for k in range(8):
            a = phase * 0.3 + k * math.pi / 4
            draw.line([(cx + math.cos(a) * R * 0.95, cy - R * 0.35 + math.sin(a) * R * 0.95),
                       (cx + math.cos(a) * R * 1.25, cy - R * 0.35 + math.sin(a) * R * 1.25)],
                      fill=(255, 255, 255, 150), width=ss)
        for k in range(3):
            _star(draw, cx + math.cos(phase + k * 2.1) * R * 1.05,
                  cy - R * 0.4 + math.sin(phase + k) * R * 0.5, R * 0.10, (255, 255, 255, 240))
    elif effect == 'arcane':
        for ring in range(2):
            r = R * (1.10 + 0.10 * ring)
            draw.ellipse((cx - r, cy - r * 0.55, cx + r, cy + r * 0.55),
                         outline=mix(wing_c, (255, 255, 255), 0.2) + (170,), width=ss * 2)
        for k in range(6):
            a = phase * 0.4 + k * math.pi / 3
            gx = cx + math.cos(a) * R * 1.15
            gy = cy + math.sin(a) * R * 0.55
            draw.rectangle((gx - R * 0.03, gy - R * 0.03, gx + R * 0.03, gy + R * 0.03),
                           fill=mix(eye_c, (255, 255, 255), 0.5) + (230,))
    elif effect == 'ghost':
        for k in range(3):
            tx = cx + (k - 1) * R * 0.8
            ty = cy + R * 0.95
            draw.polygon([(tx - R * 0.10, ty), (tx, ty - R * 0.28 + math.sin(phase + k) * R * 0.05),
                          (tx + R * 0.10, ty)], fill=mix(wing_c, (255, 255, 255), 0.4) + (140,))
        draw.ellipse((cx - R * 0.90, cy - R * 0.70, cx + R * 0.90, cy + R * 0.85),
                     outline=(255, 255, 255, 70), width=ss * 2)
    elif effect == 'crystal':
        for k in range(4):
            a = phase * 0.2 + k * math.pi / 2
            px = cx + math.cos(a) * R * 1.0
            py = cy + math.sin(a) * R * 0.6
            draw.polygon([(px, py - R * 0.16), (px + R * 0.10, py), (px, py + R * 0.16), (px - R * 0.10, py)],
                         fill=mix(wing_c, (255, 255, 255), 0.3) + (215,), outline=deep_c + (200,))
    elif effect == 'storm':
        for k in range(3):
            px = cx + (k - 1) * R * 0.55
            py = cy - R * 0.95
            draw.ellipse((px - R * 0.22, py - R * 0.12, px + R * 0.22, py + R * 0.12),
                         fill=mix(deep_c, (240, 244, 255), 0.55) + (230,))
        draw.line([(cx + R * 0.15, cy - R * 0.75), (cx - R * 0.02, cy - R * 0.35),
                   (cx + R * 0.12, cy - R * 0.30), (cx - R * 0.05, cy + R * 0.10)],
                  fill=(255, 255, 255, 245), width=ss * 2, joint='curve')
        for k in range(4):
            rx = cx - R * 0.8 + k * R * 0.5
            draw.line([(rx, cy + R * 0.55), (rx - R * 0.06, cy + R * 0.8)],
                      fill=mix(eye_c, (255, 255, 255), 0.5) + (190,), width=ss)
    elif effect == 'moon':
        draw.arc((cx + R * 0.55, cy - R * 0.95, cx + R * 1.15, cy - R * 0.35), 40, 300,
                 fill=(255, 255, 255, 220), width=ss * 3)
        for k in range(3):
            _star(draw, cx + math.cos(phase * 0.5 + k * 2.2) * R * 1.1,
                  cy - R * 0.4 + math.sin(phase * 0.5 + k * 2.0) * R * 0.5, R * 0.08, (255, 255, 255, 235))
    elif effect == 'sun':
        for k in range(10):
            a = phase * 0.2 + k * math.pi / 5
            draw.line([(cx + math.cos(a) * R * 0.95, cy - R * 0.3 + math.sin(a) * R * 0.95),
                       (cx + math.cos(a) * R * 1.22, cy - R * 0.3 + math.sin(a) * R * 1.22)],
                      fill=mix(body_c, (255, 245, 200), 0.4) + (190,), width=ss * 2)
    elif effect == 'flower':
        for k in range(5):
            px = cx + math.cos(phase * 0.4 + k * 1.25) * R * 1.1
            py = cy - R * 0.2 + math.sin(phase * 0.4 + k * 1.25) * R * 0.7
            for petal in range(5):
                a = petal * 2 * math.pi / 5
                qx = px + math.cos(a) * R * 0.08
                qy = py + math.sin(a) * R * 0.08
                draw.ellipse((qx - R * 0.06, qy - R * 0.06, qx + R * 0.06, qy + R * 0.06),
                             fill=mix(wing_c, (255, 255, 255), 0.2) + (225,))
            draw.ellipse((px - R * 0.035, py - R * 0.035, px + R * 0.035, py + R * 0.035),
                         fill=mix(body_c, (255, 220, 120), 0.6) + (245,))
    elif effect == 'sand':
        for k in range(3):
            sy = cy + R * (0.3 + 0.22 * k)
            draw.arc((cx - R * 1.1, sy - R * 0.2, cx + R * 1.1, sy + R * 0.25),
                     190, 350, fill=mix(wing_c, (255, 240, 200), 0.4) + (170,), width=ss * 2)
        for k in range(5):
            sx = cx + math.cos(phase + k * 1.5) * R * 1.05
            sy = cy - R * 0.2 + math.sin(phase * 1.2 + k) * R * 0.6
            draw.ellipse((sx - R * 0.025, sy - R * 0.025, sx + R * 0.025, sy + R * 0.025),
                         fill=mix(body_c, (255, 235, 190), 0.5) + (210,))
    elif effect == 'cosmic':
        for k in range(7):
            sx = cx + math.cos(k * 2.3) * R * (0.7 + 0.25 * (k % 3))
            sy = cy + math.sin(k * 1.7) * R * (0.7 + 0.2 * (k % 2))
            _star(draw, sx, sy, R * 0.06, (255, 255, 255, 230))
        draw.ellipse((cx - R * 1.05, cy - R * 0.28, cx + R * 1.05, cy + R * 0.28),
                     outline=rgb('#7B68EE') + (180,), width=ss)
    elif effect == 'time':
        draw.ellipse((cx - R * 1.05, cy - R * 1.05, cx + R * 1.05, cy + R * 1.05),
                     outline=mix(wing_c, (255, 255, 255), 0.3) + (150,), width=ss * 2)
        for k in range(12):
            a = k * math.pi / 6
            draw.line([(cx + math.cos(a) * R * 0.95, cy + math.sin(a) * R * 0.95),
                       (cx + math.cos(a) * R * 1.05, cy + math.sin(a) * R * 1.05)],
                      fill=mix(body_c, (255, 250, 200), 0.4) + (210,), width=ss)
    elif effect == 'dream':
        for k in range(4):
            bx = cx + math.cos(phase * 0.6 + k * 1.6) * R * 1.05
            by = cy - R * 0.3 + math.sin(phase * 0.7 + k) * R * 0.5
            draw.ellipse((bx - R * 0.10, by - R * 0.10, bx + R * 0.10, by + R * 0.10),
                         outline=mix(wing_c, (255, 255, 255), 0.3) + (200,), width=ss)
        for k in range(3):
            _star(draw, cx + math.cos(k * 2.1) * R * 1.15, cy + math.sin(k * 2.1) * R * 0.6,
                  R * 0.07, (255, 255, 255, 235))
    elif effect == 'aether':
        rainbow = ('#FF71CE', '#00FFF7', '#FFD700', '#A8FFFF', '#E6D5FF')
        for k, colour in enumerate(rainbow):
            r = R * (0.78 + 0.10 * k)
            draw.arc((cx - r, cy - r * 0.92, cx + r, cy + r * 0.92), 300, 60,
                     fill=rgb(colour) + (165,), width=ss * 2)
        for k in range(4):
            a = phase * 0.3 + k * math.pi / 2
            px = cx + math.cos(a) * R * 1.05
            py = cy + math.sin(a) * R * 0.62 - R * 0.08
            draw.polygon([(px, py - R * 0.17), (px + R * 0.10, py), (px, py + R * 0.17),
                          (px - R * 0.10, py)], fill=rgb('#A8FFFF') + (215,),
                         outline=rgb('#FFFFFF') + (255,))
        draw.polygon([(cx + R * 0.02, cy - R * 0.92), (cx + R * 0.26, cy - R * 1.22),
                      (cx + R * 0.30, cy - R * 0.90)], fill=rgb('#FFD700') + (225,))
        for k in range(3):
            _star(draw, cx + math.cos(phase + k * 2.1) * R * 1.15,
                  cy - R * 0.5 + math.sin(phase + k) * R * 0.5, R * 0.09, (255, 255, 255, 240))

    elif effect == 'void':
        # A hole in the world: a dark core, fractured arcs and violet motes.
        core = R * 0.42
        draw.ellipse((cx - core, cy - core * 0.9, cx + core, cy + core * 0.9),
                     fill=(8, 4, 16, 235), outline=rgb('#8F00FF') + (205,), width=ss * 2)
        for k in range(3):
            r = R * (0.62 + 0.14 * k)
            draw.arc((cx - r, cy - r * 0.95, cx + r, cy + r * 0.95), 200 + k * 40, 340 + k * 40,
                     fill=rgb('#FF006A') + (165,), width=ss)
        for k in range(5):
            a = phase * 0.5 + k * 1.25
            sx = cx + math.cos(a) * R * (1.05 + 0.08 * (k % 2))
            sy = cy + math.sin(a) * R * 0.65
            draw.line([(sx, sy - R * 0.10), (sx + R * 0.04, sy), (sx, sy + R * 0.10)],
                      fill=rgb('#8F00FF') + (215,), width=ss)
        for k in range(4):
            fx = cx + math.cos(phase * 1.3 + k * 2.0) * R * 0.9
            fy = cy - R * 0.4 + math.sin(phase + k) * R * 0.5
            draw.ellipse((fx - R * 0.03, fy - R * 0.03, fx + R * 0.03, fy + R * 0.03),
                         fill=rgb('#FF006A') + (225,))

    elif effect == 'sound':
        for k in range(3):
            r = R * (0.55 + 0.2 * k)
            draw.arc((cx - r, cy - r * 0.8, cx + r, cy + r * 0.8), 300, 60,
                     fill=mix(wing_c, (255, 255, 255), 0.25) + (200,), width=ss * 2)
        for k in range(4):
            nx = cx + math.cos(phase + k * 1.7) * R * 1.15
            ny = cy + math.sin(phase * 1.3 + k * 1.7) * R * 0.6
            draw.ellipse((nx - R * 0.05, ny - R * 0.04, nx + R * 0.05, ny + R * 0.04),
                         fill=rgb('#FF71CE') + (220,) if k % 2 else rgb('#05FFA1') + (220,))
