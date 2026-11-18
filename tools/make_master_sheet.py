"""Master Puffle sheet, painted in the exact rarity palettes.

Every frame here is rendered by the generator with a palette override, so the
fur, wings and iris are the specified hexes rather than a hue shift of some
other colour. Shading is mixed from those same colours, which keeps it inside
the palette.

Rows per rarity: the eight model-sheet turnaround views, the fifteen expressions,
the eight sheet cycles, then the generator's run, jump, attack and magic-cast
cycles.

Still missing, and recorded in assets/lumi/art/puffle-master-sheet.md: the
twelve un-drawn expressions, battle stances and the Leaf Flutter sequence.
"""

import os
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
from make_lumi_pack import EXPRESSIONS, draw_lumi  # noqa: E402

CELL = 128
COLS = 15  # widest row is the fifteen expressions
TURNAROUND = [0, 45, 90, 135, 180, -135, -90, -45]
EXPRESSION_NAMES = list(EXPRESSIONS.keys())

# name -> (generator animation, frame count)
ROWS = [
    ('idle', 'idle', 8),
    ('walk', 'walk', 8),
    ('blink', 'blink', 3),
    ('celebrate', 'celebrate', 10),
    ('eat', 'eat', 8),
    ('wash', 'wash', 8),
    ('sleep', 'sleep', 6),
    ('speak', 'speak', 8),
    ('run', 'run', 10),
    ('jump', 'jump', 10),
    ('attack', 'attack', 6),
    ('magic-cast', 'magic_cast', 8),
]

# Exact palette values from assets/lumi/art/puffle-palettes.md. `deep` and
# `dark` are the palette's own eye shadow so every shade stays in range.
PALETTES = [
    ('common', dict(body='#7FD36C', wing='#A6E887', eye='#39B54A', deep='#1F6E2B', dark='#1F6E2B')),
    ('rare', dict(body='#46D8AB', wing='#8BF2D4', eye='#00FFD5', deep='#007D70', dark='#007D70')),
    ('epic', dict(body='#7D6CFF', wing='#B897FF', eye='#C294FF', deep='#4B2497', dark='#4B2497')),
    ('legendary', dict(body='#FFD74F', wing='#FFF0AA', eye='#FFB800', deep='#9D6800', dark='#9D6800')),
    ('mythic', dict(body='#00FFF7', wing='#A8FFFF', eye='#FFFFFF', deep='#4FFFFF', dark='#4FFFFF')),
]

PAD = 8
GAP = 16
POSE_AMP = 1.9
POSE_SCALE = 0.72
OUT = ROOT / 'assets' / 'lumi' / 'art' / 'puffle-master-sheet.png'
PREVIEW = ROOT / 'puffle-master-preview.png'


def main():
    block_rows = len(ROWS) + 2
    block_h = block_rows * CELL
    width = COLS * CELL + PAD * 2
    height = len(PALETTES) * block_h + (len(PALETTES) - 1) * GAP + PAD * 2
    master = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    expected = len(TURNAROUND) + len(EXPRESSION_NAMES) + sum(n for _, _, n in ROWS)

    for r, (name, palette) in enumerate(PALETTES):
        top = PAD + r * (block_h + GAP)
        count = 0
        for col, yaw in enumerate(TURNAROUND):
            frame = draw_lumi('lumi_sprite', 'idle', 0, 8, amp=POSE_AMP, scale=POSE_SCALE,
                              kit='round', yaw=yaw, palette=palette)
            master.paste(frame, (PAD + col * CELL, top), frame)
            count += 1
        for step, face in enumerate(EXPRESSION_NAMES):
            frame = draw_lumi('lumi_sprite', 'idle', 0, 8, amp=POSE_AMP, scale=POSE_SCALE,
                              kit='round', palette=palette, expression=face)
            master.paste(frame, (PAD + step * CELL, top + CELL), frame)
            count += 1
        for row, (label, anim, frames) in enumerate(ROWS):
            for step in range(frames):
                frame = draw_lumi('lumi_sprite', anim, step, frames, amp=POSE_AMP,
                                  scale=POSE_SCALE, kit='round', palette=palette)
                master.paste(frame, (PAD + step * CELL, top + (row + 2) * CELL), frame)
                count += 1
        print(f'{name}: {count} frames (expected {expected})', flush=True)

    master.save(OUT)
    preview = master.copy()
    preview.thumbnail((420, 4200), Image.LANCZOS)
    preview.save(PREVIEW)
    print(f'{OUT.relative_to(ROOT)} {master.size[0]}x{master.size[1]} {os.path.getsize(OUT) // 1024}KB')
    print(f'frames per rarity: {expected}, total {expected * len(PALETTES)}')


if __name__ == '__main__':
    main()
