#!/usr/bin/env python
"""Generate the Lumi Sprite mascot asset pack.

11 forms x 13 animations, 128x128 cells, transparent background. Every form gets
a horizontal strip per animation (<count> * 128 x 128), one packed atlas of the
core animations, a 512px app icon and a 1024px portrait. manifest.json describes
forms, palettes, fps, sheet paths, atlas regions and icon/portrait paths.
Original vector-style art drawn with Pillow.
"""

import json
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

from puffle_body import draw_creature
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'lumi'
FRAME = 128
SS = 3  # supersample factor for clean edges
WINGS = False  # the Puffle mascot is wingless; the crystal wings stay optional

ANIMATIONS = {
    'idle': (8, 8, True),
    'blink': (4, 10, False),
    'walk': (8, 12, True),
    'run': (8, 16, True),
    'jump': (6, 12, False),
    'float': (8, 8, True),
    'fly': (8, 14, True),
    'celebrate': (8, 10, True),
    'sleep': (4, 4, True),
    'hurt': (3, 12, False),
    'attack': (6, 14, False),
    'magic_cast': (8, 10, False),
    'evolve': (12, 10, False),
}

# The fifteen faces from the expression sheet. open_eye is the lid aperture,
# brow the eyebrow angle, mouth the shape, and the rest are extras.
EXPRESSIONS = {
    'happy': {'open_eye': 1.0, 'mouth': 'smile_open'},
    'super_happy': {'open_eye': 1.15, 'mouth': 'grin', 'brow': 'up', 'sparkles': 2},
    'cute_smile': {'open_eye': 1.0, 'mouth': 'small_smile', 'blush': 0.3},
    'laughing': {'open_eye': 0.0, 'mouth': 'laugh', 'sparkles': 1},
    'excited': {'open_eye': 1.2, 'mouth': 'grin', 'brow': 'up', 'sparkles': 3},
    'determined': {'open_eye': 0.6, 'mouth': 'flat', 'brow': 'angry'},
    'focused': {'open_eye': 0.5, 'mouth': 'flat', 'brow': 'down'},
    'mischievous': {'open_eye': 0.45, 'mouth': 'smirk', 'brow': 'one'},
    'blushing': {'open_eye': 0.85, 'mouth': 'small_smile', 'blush': 0.8, 'brow': 'sad'},
    'surprised': {'open_eye': 1.25, 'mouth': 'o', 'brow': 'up'},
    'confused': {'open_eye': 0.7, 'mouth': 'wave', 'brow': 'one'},
    'sleepy': {'open_eye': 0.3, 'mouth': 'tiny', 'brow': 'sad', 'zzz': 1},
    'sad': {'open_eye': 0.75, 'mouth': 'frown', 'brow': 'sad'},
    'angry': {'open_eye': 0.55, 'mouth': 'snarl', 'brow': 'angry'},
    'victory': {'open_eye': 0.0, 'mouth': 'laugh', 'blush': 0.35, 'sparkles': 3},
}

# The eight showcase animations, in atlas row order.
CORE_ANIMATIONS = ('idle', 'walk', 'run', 'fly', 'jump', 'attack', 'magic_cast', 'evolve')
ATLAS_COLUMNS = 12

FORMS = {
    'baby_lumi': ('Baby Lumi', '#bfeaff', '#5fa8d8', '#2b5f86', '#d9f7ff', '#3fb6ee'),
    'lumi_sprite': ('Lumi Sprite', '#6fd0ff', '#2f8fd6', '#173f68', '#c8f2ff', '#2aa8ee'),
    'crystal_lumi': ('Crystal Lumi', '#a9f0ff', '#4fb7d6', '#1e5a72', '#eafdff', '#37c9e8'),
    'royal_lumi': ('Royal Lumi', '#8fb6ff', '#3f63c8', '#1f2f78', '#e8eeff', '#ffd166'),
    'shadow_lumi': ('Shadow Lumi', '#6a6a92', '#30304f', '#141422', '#b9b9d8', '#a06bff'),
    'storm_lumi': ('Storm Lumi', '#9fb6d6', '#4a6a96', '#22334f', '#e2ecff', '#ffe066'),
    'ember_lumi': ('Ember Lumi', '#ffb08a', '#d8643c', '#6d2415', '#ffe3cc', '#ffd166'),
    'frost_lumi': ('Frost Lumi', '#cdefff', '#7fb8d6', '#345d78', '#f2fdff', '#8be9ff'),
    'nature_lumi': ('Nature Lumi', '#b6e8b0', '#5aa365', '#24502c', '#e6ffe2', '#ffd166'),
    'galaxy_lumi': ('Galaxy Lumi', '#a99aff', '#5b4bc4', '#241a5c', '#e7e0ff', '#8be9ff'),
    'void_lumi': ('Void Lumi', '#7a63b0', '#3a2a66', '#150c2e', '#cfc0f5', '#ff9ec7'),
}

LIGHT_ORDER = {}


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def rgb(value):
    value = value.lstrip('#')
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))


def star(draw, x, y, size, colour):
    pts = []
    for i in range(8):
        angle = math.pi / 4 * i
        radius = size if i % 2 == 0 else size * 0.34
        pts.append((x + math.cos(angle) * radius, y + math.sin(angle) * radius))
    draw.polygon(pts, fill=colour)


def wing_leaf(size, root, length, width, angle, colour, deep):
    """A single crystal wing lobe: tapered leaf, bright rim, radiating facets."""
    layer = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer, 'RGBA')
    rx0, ry0 = root
    steps = 20
    upper, lower = [], []
    for i in range(steps + 1):
        t = i / steps
        half = width * 2.05 * (t ** 0.55) * ((1 - t) ** 0.45)
        upper.append((rx0 - length * t, ry0 - half))
        lower.append((rx0 - length * t, ry0 + half))
    poly = upper + list(reversed(lower))
    draw.polygon(poly, fill=mix(deep, colour, 0.40) + (240,))
    inner_u = [(x, ry0 + (y - ry0) * 0.48) for x, y in upper[3:steps - 2]]
    inner_l = [(x, ry0 + (y - ry0) * 0.48) for x, y in lower[3:steps - 2]]
    draw.polygon(inner_u + list(reversed(inner_l)), fill=mix(colour, (255, 255, 255), 0.62) + (170,))
    draw.line(poly + [poly[0]], fill=(255, 255, 255, 238), width=max(2, SS * 2), joint='curve')
    for idx in (5, 9, 13):
        draw.line([(rx0, ry0), upper[idx]], fill=(255, 255, 255, 165), width=max(1, SS))
    return layer.rotate(angle, center=(rx0, ry0), resample=Image.BICUBIC)


def wing_sprite(flap, colour, deep, cx, cy, radius):
    """One side's crystal fairy wings: a long upper lobe and a small lower lobe."""
    size = FRAME * SS
    wing = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    glow = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    gx, gy = cx - radius * 0.62, cy + radius * 0.10
    ImageDraw.Draw(glow).ellipse((gx - size * 0.15, gy - size * 0.12, gx + size * 0.03, gy + size * 0.12), fill=mix(colour, deep, 0.15) + (120,))
    wing.alpha_composite(glow.filter(ImageFilter.GaussianBlur(SS * 4)))
    for length, width, tilt, drop in ((0.300, 0.125, 18, 0.10), (0.190, 0.075, -30, 0.12)):
        root = (cx - radius * 0.70, cy + radius * drop)
        layer = wing_leaf(size, root, size * length, size * width, tilt + flap, colour, deep)
        wing.alpha_composite(layer)
    return wing


KIT_STYLES = {
    'round': ('round', 'fringe', 'vest', 'round'),
    'leaf': ('long', 'bob', 'robe', 'wide'),
    'fin': ('fin', 'spike', 'scarf', 'round'),
    'horn': ('horn', 'topknot', 'cape', 'slit'),
    'crystal': ('crystal', 'fringe', 'robe', 'star'),
    'glow': ('halo', 'topknot', 'scarf', 'wide'),
    'fur': ('tuft', 'bob', 'vest', 'round'),
    # Seven more silhouettes, each a different ear/hair/garment/eye combination.
    'spike': ('tuft', 'spike', 'cape', 'slit'),
    'shell': ('round', 'bob', 'robe', 'wide'),
    'feather': ('fin', 'fringe', 'scarf', 'round'),
    'flower': ('leaf', 'topknot', 'vest', 'star'),
    'robot': ('crystal', 'spike', 'vest', 'wide'),
    'snow': ('horn', 'fringe', 'cape', 'round'),
    'dragon': ('tuft', 'topknot', 'scarf', 'star'),
    'werewolf': ('werewolf', 'tuft', 'vest', 'round'),
}


# Body types: (width, height, leg length) multipliers per family.
BODY_STYLES = {
    'round': 'round', 'leaf': 'tall', 'fin': 'sleek', 'horn': 'tall',
    'crystal': 'sharp', 'glow': 'round', 'fur': 'fluffy', 'spike': 'sharp',
    'shell': 'stout', 'feather': 'sleek', 'flower': 'round', 'robot': 'sharp',
    'snow': 'fluffy', 'dragon': 'tall',
}
BODY_SHAPES = {
    'round': (1.0, 1.0, 1.0),
    'tall': (0.92, 1.06, 1.12),
    'stout': (1.10, 0.92, 0.88),
    'sleek': (0.90, 1.02, 1.06),
    'fluffy': (1.06, 1.0, 0.96),
    'sharp': (0.96, 1.04, 1.08),
}


def shift_hue(hex_color, degrees):
    """Rotate a hex colour's hue, so one drawing covers several eye colours."""
    import colorsys

    r, g, b = (channel / 255 for channel in rgb(hex_color))
    hue, light, sat = colorsys.rgb_to_hls(r, g, b)
    hue = (hue + degrees / 360.0) % 1.0
    r, g, b = colorsys.hls_to_rgb(hue, light, sat)
    return (round(r * 255), round(g * 255), round(b * 255))


def draw_lumi(form, anim, index, count, amp=1.0, scale=1.0, kit='round', eye_shift=0.0, yaw=0.0, palette=None, expression=None, element=None):
    """One Lumi frame. `amp` scales the pose movement (bob, flap, tilt, steps) and
    `scale` shrinks the creature inside the frame, so one drawing serves both the
    pack's strips and sheet cells that need wider movement and room for the wings."""
    name, body_hex, deep_hex, dark_hex, wing_hex, eye_hex = FORMS[form]
    # A palette override paints the creature in the exact rarity colours, so the
    # fur, wings and iris are the specified hexes rather than a filtered guess.
    if palette:
        body_hex = palette.get('body', body_hex)
        deep_hex = palette.get('deep', deep_hex)
        dark_hex = palette.get('dark', dark_hex)
        wing_hex = palette.get('wing', wing_hex)
        eye_hex = palette.get('eye', eye_hex)
    body, deep, dark = rgb(body_hex), rgb(deep_hex), rgb(dark_hex)
    wing_color = rgb(wing_hex)
    eye_color = shift_hue(eye_hex, eye_shift) if eye_shift else rgb(eye_hex)
    phase = (index / max(1, count - 1)) * math.pi * 2
    t = index / max(1, count - 1)

    bob = 0.0
    flap = 6.0
    tilt = 0.0
    open_eye = 1.0
    happy = False
    cast = False
    glow = 0.0
    legs = 0.0
    crumbs = 0
    droplets = 0
    bubbles = 0

    if anim in ('idle', 'float'):
        bob = math.sin(phase) * 2.6
        flap = 6 + math.sin(phase) * 5
    elif anim == 'blink':
        open_eye = [1.0, 0.18, 0.18, 1.0][index % 4]
        bob = math.sin(phase) * 1.2
    elif anim == 'walk':
        # A real step: the body leans into each stride and the feet pass each other.
        bob = abs(math.sin(phase * 2)) * 2.8
        tilt = math.sin(phase) * 8
        legs = math.sin(phase * 2) * 2.8
        flap = 4 + math.sin(phase) * 6
    elif anim == 'run':
        bob = abs(math.sin(phase * 2)) * 3.6
        tilt = 7 + math.sin(phase) * 2
        flap = 2
        legs = math.sin(phase * 2) * 2.4
    elif anim == 'jump':
        bob = -math.sin(t * math.pi) * 12
        flap = 12
        happy = True
    elif anim == 'fly':
        bob = math.sin(phase) * 3.4 - 4
        flap = 16 + math.sin(phase) * 12
        legs = 1.2
    elif anim == 'celebrate':
        bob = -abs(math.sin(phase * 2)) * 5
        flap = 14
        happy = True
    elif anim == 'sleep':
        open_eye = 0.0
        bob = math.sin(phase) * 1.4 + 2
        flap = 1.5
    elif anim == 'hurt':
        tilt = -8 + index * 3
        open_eye = 0.45
        bob = 1.5
        flap = -4
    elif anim == 'attack':
        tilt = 6
        bob = -index * 0.8
        flap = 18
        happy = True
    elif anim == 'magic_cast':
        cast = True
        bob = math.sin(phase) * 1.6
        flap = 10
        glow = 0.4 + 0.6 * math.sin(phase)
    elif anim == 'evolve':
        glow = min(1.0, t * 1.4)
        bob = -t * 2
        flap = 8 + t * 14
        happy = True
    elif anim == 'eat':
        bob = abs(math.sin(phase * 3)) * 2.4
        tilt = math.sin(phase * 3) * 4
        flap = 5
        happy = True
        crumbs = 3
    elif anim == 'drink':
        bob = math.sin(phase) * 1.8
        tilt = -7 + math.sin(phase) * 2
        flap = 4
        droplets = 4
    elif anim == 'wash':
        bob = math.sin(phase * 4) * 2.2
        tilt = math.sin(phase * 3) * 5
        flap = 7 + math.sin(phase * 4) * 4
        happy = True
        open_eye = 0.6
        bubbles = 6
    elif anim == 'catch':
        bob = -abs(math.sin(phase * 2)) * 3.4
        flap = 15
        tilt = math.sin(phase * 2) * 5
        happy = True
    elif anim == 'throw':
        bob = math.sin(phase) * 1.2
        tilt = -5 + math.sin(phase * 2) * 4
        flap = 9 + math.sin(phase) * 4
        open_eye = 0.8
    elif anim == 'relax':
        bob = math.sin(phase) * 1.2 + 2.6
        tilt = math.sin(phase * 0.5) * 3
        flap = 1.6
        open_eye = 0.55
    elif anim == 'bow':
        bob = math.sin(phase * 2) * 1.2 + 2
        tilt = math.sin(phase) * 13
        open_eye = 0.75
        flap = 3
    elif anim == 'speak':
        bob = math.sin(phase * 2) * 1.6
        flap = 6 + math.sin(phase) * 4
        tilt = math.sin(phase) * 3
        happy = index % 2 == 1

    # An expression overrides the facial state the animation set, so one rig
    # covers every face on the expression sheet.
    face = EXPRESSIONS.get(expression) if expression else None
    if face:
        open_eye = face.get('open_eye', 1.0)
        happy = face.get('mouth') in ('smile_open', 'grin', 'laugh')

    if amp != 1.0:
        bob *= amp
        flap = 6.0 + (flap - 6.0) * amp
        # A rotated body swings its corners out of the cell, so the lean is capped.
        tilt = max(-18.0, min(18.0, tilt * amp))
        legs *= amp

    canvas = Image.new('RGBA', (FRAME * SS, FRAME * SS), (0, 0, 0, 0))
    cx = FRAME * SS * 0.5
    cy = FRAME * SS * 0.60 + bob * SS
    radius = FRAME * SS * 0.30 * scale
    # Body type per kit: head-to-body proportion changes, so the fourteen
    # families do not all share one body under different ears and clothes.
    body_style = BODY_STYLES.get(str(kit).split(':')[0], 'round')
    body_shape = BODY_SHAPES[body_style]
    rx, ry = radius * body_shape[0], radius * body_shape[1]
    leg_scale = body_shape[2]
    # Turnaround: yaw 0 faces the viewer, ±90 is a profile and 180 is the back.
    # The face slides and narrows with the turn so one rig draws all eight views.
    turn = math.sin(math.radians(yaw))
    facing = math.cos(math.radians(yaw))
    back_view = facing <= -0.15

    # Crystal fairy wings behind the body; the stout and sharp bodies go
    # wingless, so the sprite set covers winged and non-winged builds. Off for
    # the Puffle: the reference mascot is a fluffy leaf-cat with no wings.
    if WINGS and body_style not in ('stout', 'sharp'):
        for direction in (-1, 1):
            wing = wing_sprite(flap * direction, wing_color, deep, cx, cy, radius)
            if direction > 0:
                wing = wing.transpose(Image.FLIP_LEFT_RIGHT)
            canvas.alpha_composite(wing)

    draw = ImageDraw.Draw(canvas, 'RGBA')

    # Evolve / cast aura.
    if glow > 0:
        for ring in range(3):
            r = radius * (1.10 + ring * 0.10 + glow * 0.08)
            draw.ellipse((cx - r, cy - r, cx + r, cy + r), outline=eye_color + (int(90 * glow),), width=SS * 2)

    # Body, face and outfit come from puffle_body.py, so the mascot silhouette
    # (leaf-cat ears, ruff, paws, glassy eyes) lives in one place.
    ear_style, hair_style, cloth_style, eye_style = KIT_STYLES.get(kit, KIT_STYLES['round'])
    mood = face.get('mouth') if face else ('smile_open' if happy else 'small')
    draw_creature(
        canvas, cx, cy, radius, rx, ry, legs, body, deep, dark, wing_color, eye_color,
        kit, (ear_style, hair_style, cloth_style, eye_style),
        back_view=back_view, turn=turn, facing=facing, open_eye=open_eye,
        mood=mood, face=face, ss=SS,
    )
    if element:
        # Elemental aura and particles, drawn over the body so the variant reads
        # from its motif as well as its palette.
        from puffle_elements import draw_effects
        draw_effects(canvas, cx, cy, radius, element, phase=phase, ss=SS)

    # Magic cast orb.
    if cast:
        ox, oy, orb = cx, cy + radius * 0.95, radius * 0.28 * (0.8 + glow * 0.4)
        draw.ellipse((ox - orb, oy - orb, ox + orb, oy + orb), fill=eye_color + (230,), outline=(255, 255, 255, 200), width=SS * 2)
        star(draw, ox + orb * 1.6, oy - orb * 1.5, orb * 0.5, (255, 255, 255, 220))

    # Food crumbs, water droplets and bath bubbles.
    if crumbs:
        for k in range(crumbs):
            ang = phase + k * 2.1
            px = cx + radius * 0.3 * math.cos(ang)
            py = cy + radius * 0.46 + radius * 0.13 * math.sin(ang * 1.4)
            r = radius * 0.055
            draw.ellipse((px - r, py - r, px + r, py + r), fill=mix(body, (255, 226, 150), 0.75) + (235,))
    if droplets:
        for k in range(droplets):
            px = cx + radius * (0.55 - 0.22 * k) * (1 if k % 2 else -1)
            py = cy - radius * (0.7 + 0.16 * k) + math.sin(phase + k) * radius * 0.06
            r = radius * 0.07
            draw.ellipse((px - r * 0.75, py - r, px + r * 0.75, py + r), fill=eye_color + (215,), outline=(255, 255, 255, 220), width=SS)
    if bubbles:
        for k in range(bubbles):
            ang = phase * 1.5 + k * 1.3
            px = cx + math.cos(ang) * radius * (0.95 + 0.09 * k)
            py = cy + math.sin(ang * 1.2) * radius * (0.8 + 0.05 * k)
            r = radius * (0.07 + 0.02 * (k % 3))
            draw.ellipse((px - r, py - r, px + r, py + r), outline=(236, 248, 255, 220), width=max(2, SS * 2))
            draw.ellipse((px - r * 0.4, py - r * 0.55, px + r * 0.15, py - r * 0.05), fill=(255, 255, 255, 205))

    # Sparkles.
    if anim in ('celebrate', 'fly', 'evolve', 'idle', 'float'):
        for k in range(3):
            sx = cx + math.cos(phase + k * 2.1) * radius * 1.35
            sy = cy + math.sin(phase * 1.3 + k * 1.7) * radius * 1.1
            star(draw, sx, sy, radius * (0.09 + 0.03 * k), eye_color + (200,))

    # Tilt the whole creature.
    if tilt:
        canvas = canvas.rotate(tilt, center=(cx, cy), resample=Image.BICUBIC)

    return canvas.resize((FRAME, FRAME), Image.LANCZOS)


def render_big(form, size, anim='idle', index=0, count=8):
    """Re-render one frame at a larger cell size, for icons and portraits."""
    global FRAME, SS
    keep = (FRAME, SS)
    FRAME, SS = size, 2
    try:
        return draw_lumi(form, anim, index, count)
    finally:
        FRAME, SS = keep


def tight(art, fill):
    """Crop to the drawn pixels, then scale the longest side to `fill` px."""
    box = art.getbbox()
    if box is None:
        return art
    art = art.crop(box)
    scale = fill / max(art.width, art.height)
    return art.resize((max(1, round(art.width * scale)), max(1, round(art.height * scale))), Image.LANCZOS)


def build_atlas(form, form_dir, frames):
    """One grid sheet: a row per core animation, 128px cells, transparent."""
    rows = [(anim, frames[anim]) for anim in CORE_ANIMATIONS]
    sheet = Image.new('RGBA', (ATLAS_COLUMNS * FRAME, len(rows) * FRAME), (0, 0, 0, 0))
    regions = {}
    for row, (anim, images) in enumerate(rows):
        for i, frame in enumerate(images):
            sheet.alpha_composite(frame, (i * FRAME, row * FRAME))
        regions[anim] = {'row': row, 'frames': len(images)}
    path = form_dir / 'atlas.png'
    sheet.save(path)
    return {
        'image': path.relative_to(ROOT).as_posix(),
        'cell': FRAME,
        'columns': ATLAS_COLUMNS,
        'rows': len(rows),
        'size': {'w': sheet.width, 'h': sheet.height},
        'order': [anim for anim, _ in rows],
        'regions': regions,
    }


def build_icon(form, form_dir, big):
    """512x512 rounded app icon: palette gradient behind the creature bust."""
    size = 512
    body, deep, dark = rgb(FORMS[form][1]), rgb(FORMS[form][2]), rgb(FORMS[form][3])
    icon = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    painter = ImageDraw.Draw(icon, 'RGBA')
    top, bottom = mix(dark, deep, 0.45), mix(body, (255, 255, 255), 0.15)
    for y in range(size):
        painter.line([(0, y), (size, y)], fill=mix(top, bottom, (y / (size - 1)) ** 0.85) + (255,))
    mask = Image.new('L', (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), radius=round(size * 0.19), fill=255)
    icon.putalpha(mask)
    art = tight(big, size * 0.92)
    icon.alpha_composite(art, ((size - art.width) // 2, size - art.height - round(size * 0.05)))
    path = form_dir / 'icon.png'
    icon.save(path)
    return path.relative_to(ROOT).as_posix()


def build_portrait(form, form_dir, big):
    """1024x1024 transparent portrait with a soft aura, for cards and dialogue."""
    size = 1024
    body, deep = rgb(FORMS[form][1]), rgb(FORMS[form][2])
    canvas = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    aura = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    pad = round(size * 0.16)
    ImageDraw.Draw(aura).ellipse((pad, pad, size - pad, size - pad), fill=mix(body, deep, 0.35) + (110,))
    canvas.alpha_composite(aura.filter(ImageFilter.GaussianBlur(size * 0.055)))
    art = tight(big, size * 0.86)
    canvas.alpha_composite(art, ((size - art.width) // 2, (size - art.height) // 2))
    path = form_dir / 'portrait.png'
    canvas.save(path)
    return path.relative_to(ROOT).as_posix()


def main():
    manifest = {
        'pack': 'Lumi Sprite',
        'original': True,
        'frameSize': {'width': FRAME, 'height': FRAME},
        'background': 'transparent',
        'forms': {},
        'totals': {'forms': len(FORMS), 'animations': len(ANIMATIONS)},
    }
    sheets = 0
    frames = 0
    for form, meta in FORMS.items():
        form_dir = OUT / form
        form_dir.mkdir(parents=True, exist_ok=True)
        for stale in ('magic.png', 'evolution.png'):
            stale_path = form_dir / stale
            if stale_path.exists():
                stale_path.unlink()
        entry = {'name': meta[0], 'palette': {'body': meta[1], 'deep': meta[2], 'dark': meta[3], 'wing': meta[4], 'eye': meta[5]}, 'animations': {}}
        core_frames = {}
        for anim, (count, fps, loop) in ANIMATIONS.items():
            strip = Image.new('RGBA', (FRAME * count, FRAME), (0, 0, 0, 0))
            drawn = []
            for i in range(count):
                frame = draw_lumi(form, anim, i, count)
                strip.alpha_composite(frame, (i * FRAME, 0))
                if anim in CORE_ANIMATIONS:
                    drawn.append(frame)
            if drawn:
                core_frames[anim] = drawn
            path = form_dir / f'{anim}.png'
            strip.save(path)
            entry['animations'][anim] = {
                'frames': count, 'fps': fps, 'loop': loop,
                'sheet': str(path.relative_to(ROOT)).replace('\\', '/'),
                'columns': count, 'frameWidth': FRAME, 'frameHeight': FRAME,
            }
            sheets += 1
            frames += count
        entry['atlas'] = build_atlas(form, form_dir, core_frames)
        big = render_big(form, 1024)
        entry['icon'] = build_icon(form, form_dir, big)
        entry['portrait'] = build_portrait(form, form_dir, big)
        manifest['forms'][form] = entry
    manifest['totals']['sheets'] = sheets
    manifest['totals']['frames'] = frames
    manifest['totals']['atlases'] = len(FORMS)
    manifest['totals']['icons'] = len(FORMS)
    manifest['totals']['portraits'] = len(FORMS)
    (OUT / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')

    # Contact sheet: every form's idle frame 0, for a quick visual check.
    cols = len(FORMS)
    preview = Image.new('RGBA', (cols * FRAME, FRAME), (14, 12, 28, 255))
    for i, form in enumerate(FORMS):
        preview.alpha_composite(draw_lumi(form, 'idle', 0, 8), (i * FRAME, 0))
    preview.save(OUT / 'preview.png')
    print(f'forms {len(FORMS)} · sheets {sheets} · frames {frames} · cell {FRAME}px')


if __name__ == '__main__':
    main()
