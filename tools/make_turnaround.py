"""Turnaround strip: the eight model-sheet angles of the Sprite Puffle.

`draw_lumi` now takes a yaw, so the same rig draws the front, three-quarter,
profile and back views instead of only the front. The strip is 8 x 128px wide
with a transparent background, in the order the brief lists:

    front, front 3/4, left, back left 3/4, back, back right 3/4, right, front right 3/4

    python tools/make_turnaround.py
"""

import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_lumi_pack import draw_lumi  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'lumi' / 'art' / 'turnaround.png'
PREVIEW = ROOT / 'turnaround-preview.png'

CELL = 128
POSE_AMP = 1.9
POSE_SCALE = 0.72

VIEWS = [
    ('front', 0),
    ('front-3q', 45),
    ('left', 90),
    ('back-left-3q', 135),
    ('back', 180),
    ('back-right-3q', -135),
    ('right', -90),
    ('front-right-3q', -45),
]


def main():
    strip = Image.new('RGBA', (CELL * len(VIEWS), CELL), (0, 0, 0, 0))
    for slot, (name, yaw) in enumerate(VIEWS):
        frame = draw_lumi('lumi_sprite', 'idle', 0, 8, amp=POSE_AMP, scale=POSE_SCALE, kit='round', yaw=yaw)
        strip.alpha_composite(frame, (slot * CELL, 0))
        print(f'{slot} {name:>16} yaw {yaw:>4}: bbox {frame.getbbox()}', flush=True)
    strip.save(OUT)
    preview = strip.resize((strip.width * 2, strip.height * 2), Image.LANCZOS)
    preview.save(PREVIEW)
    print(f'{OUT.relative_to(ROOT)} {strip.size[0]}x{strip.size[1]}')


if __name__ == '__main__':
    main()
