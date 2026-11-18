"""Expression strip: all fifteen faces on one transparent row.

Each cell is one expression drawn by `draw_lumi` with the expression override, in
the common palette, at the sheet's pose strength so it matches the animation
frames beside it.

    python tools/make_expressions.py
"""

import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_lumi_pack import EXPRESSIONS, draw_lumi  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'lumi' / 'art' / 'expressions.png'
PREVIEW = ROOT / 'expressions-preview.png'

CELL = 128
POSE_AMP = 1.9
POSE_SCALE = 0.72
COMMON = dict(body='#7FD36C', wing='#A6E887', eye='#39B54A', deep='#1F6E2B', dark='#1F6E2B')


def main():
    names = list(EXPRESSIONS.keys())
    strip = Image.new('RGBA', (CELL * len(names), CELL), (0, 0, 0, 0))
    for slot, name in enumerate(names):
        frame = draw_lumi('lumi_sprite', 'idle', 0, 8, amp=POSE_AMP, scale=POSE_SCALE,
                          kit='round', palette=COMMON, expression=name)
        strip.alpha_composite(frame, (slot * CELL, 0))
        print(f'{slot:>2} {name}', flush=True)
    strip.save(OUT)
    strip.resize((strip.width * 2, strip.height * 2), Image.LANCZOS).save(PREVIEW)
    print(f'{OUT.relative_to(ROOT)} {strip.size[0]}x{strip.size[1]} | {len(names)} expressions')


if __name__ == '__main__':
    main()
