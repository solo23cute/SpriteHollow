"""Elemental Puffle atlas: 24 variants, seven frames each.

Row per element: front, front 3/4, side, back, idle, attack and special. The
body is always the shared werewolfpuff rig, painted in the element's exact hexes,
with that element's aura drawn around it. The same row serves the puffle and
guardian stages, so both silhouettes stay in sync.
"""

import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_lumi_pack import draw_lumi  # noqa: E402
from puffle_elements import ELEMENTS, palette_of  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
CELL = 128
COLS = 8
AMP, SCALE = 1.9, 0.72
FRAMES = [
    ('front', dict(anim='idle', index=0, count=8, yaw=0)),
    ('3-4', dict(anim='idle', index=0, count=8, yaw=45)),
    ('side', dict(anim='idle', index=0, count=8, yaw=90)),
    ('back', dict(anim='idle', index=0, count=8, yaw=180)),
    ('idle', dict(anim='idle', index=2, count=8)),
    ('attack', dict(anim='attack', index=3, count=6)),
    ('special', dict(special=True)),
]

# Every element gets its own special-attack pose instead of the shared
# magic-cast cycle. The tuple is (animation, frame, frame count, yaw); the
# element aura still comes from draw_effects, so pose and effect both differ.
SPECIAL_POSES = {
    'Ember': ('attack', 4, 6, 0),
    'Bloom': ('magic_cast', 2, 8, 0),
    'Tideflit': ('magic_cast', 3, 8, 12),
    'Whisp': ('magic_cast', 4, 8, -12),
    'Volt': ('attack', 2, 6, 0),
    'Frost': ('magic_cast', 5, 8, 0),
    'Terra': ('attack', 3, 6, -8),
    'Venom': ('magic_cast', 1, 8, 8),
    'Alloy': ('attack', 1, 6, 0),
    'Shadow': ('magic_cast', 7, 8, 0),
    'Celestial': ('magic_cast', 6, 8, 0),
    'Mystic': ('magic_cast', 0, 8, 0),
    'Spirit': ('magic_cast', 5, 8, 14),
    'Crystal': ('magic_cast', 3, 8, -14),
    'Storm': ('attack', 5, 6, 0),
    'Lunar': ('magic_cast', 6, 8, 12),
    'Solar': ('attack', 4, 6, 10),
    'Floral': ('magic_cast', 2, 8, -10),
    'Sand': ('attack', 3, 6, 8),
    'Magma': ('attack', 4, 6, -8),
    'Cosmic': ('magic_cast', 7, 8, -12),
    'Time': ('magic_cast', 1, 8, -8),
    'Dream': ('magic_cast', 0, 8, 8),
    'Sound': ('attack', 5, 6, 12),
    'Aether': ('magic_cast', 6, 8, -12),
    'Hollow': ('attack', 2, 6, 8),
}
OUT = ROOT / 'assets' / 'lumi' / 'art' / 'puffle-elemental-atlas.png'
LINEUP = ROOT / 'assets' / 'lumi' / 'art' / 'puffle-elemental-lineup.png'
# The five-frame sheet the collection layout asks for: front, side, idle,
# attack and special. The seven-frame atlas above adds the extra angles.
SHEET = ROOT / 'assets' / 'lumi' / 'art' / 'puffle-elemental-sheet.png'
SHEET_COLS = 5
SHEET_FRAMES = [FRAMES[0], FRAMES[2], FRAMES[4], FRAMES[5], FRAMES[6]]


def render(name, spec):
    if spec.get('special'):
        anim, index, count, yaw = SPECIAL_POSES[name]
        spec = dict(anim=anim, index=index, count=count, yaw=yaw)
    return draw_lumi('lumi_sprite', spec['anim'], spec['index'], spec['count'],
                     amp=AMP, scale=SCALE, kit='werewolf', palette=palette_of(name), element=name,
                     yaw=spec.get('yaw', 0))


def main():
    names = list(ELEMENTS)
    sheet = Image.new('RGBA', (COLS * CELL, len(names) * CELL), (0, 0, 0, 0))
    for row, name in enumerate(names):
        for col, (_, spec) in enumerate(FRAMES):
            sheet.alpha_composite(render(name, spec), (col * CELL, row * CELL))
        print(f'{name}: {len(FRAMES)} frames', flush=True)
    sheet.save(OUT)

    narrow = Image.new('RGBA', (SHEET_COLS * CELL, len(names) * CELL), (0, 0, 0, 0))
    for row, name in enumerate(names):
        for col, (_, spec) in enumerate(SHEET_FRAMES):
            narrow.alpha_composite(render(name, spec), (col * CELL, row * CELL))
    narrow.save(SHEET)
    print(f'{SHEET.relative_to(ROOT)} {narrow.size[0]}x{narrow.size[1]}', flush=True)

    per = 13
    rows = (len(names) + per - 1) // per
    line = Image.new('RGBA', (per * CELL, rows * CELL), (0, 0, 0, 0))
    for i, name in enumerate(names):
        line.alpha_composite(render(name, FRAMES[0][1]), ((i % per) * CELL, (i // per) * CELL))
    line.save(LINEUP)
    print(f'{OUT.relative_to(ROOT)} {sheet.size[0]}x{sheet.size[1]}')
    print(f'{LINEUP.relative_to(ROOT)} {line.size[0]}x{line.size[1]}')
    print(f'elements {len(names)} frames {len(names) * len(FRAMES)}')


if __name__ == '__main__':
    main()
