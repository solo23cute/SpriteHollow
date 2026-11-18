"""One roster image with every elemental Puffle, 8 across and 3 down.

Painted key art needs an image model; this is the largest honest version the
sprite generator can produce: each variant at a 256 px cell, sharing one
werewolfpuff body, painted in its own hexes with its elemental aura.
"""

import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import make_lumi_pack as pack
from make_lumi_pack import draw_lumi
from puffle_elements import ELEMENTS, palette_of

ROOT = Path(__file__).resolve().parents[1]
CELL = 256
COLS = 8
OUT = ROOT / 'assets' / 'lumi' / 'art' / 'puffle-elemental-roster.png'


def main():
    names = list(ELEMENTS)
    rows = (len(names) + COLS - 1) // COLS
    sheet = Image.new('RGBA', (COLS * CELL, rows * CELL), (0, 0, 0, 0))
    keep = (pack.FRAME, pack.SS)
    pack.FRAME, pack.SS = CELL, 2
    try:
        for i, name in enumerate(names):
            frame = draw_lumi('lumi_sprite', 'idle', 0, 8, amp=1.15, scale=0.78, kit='werewolf',
                              palette=palette_of(name), element=name)
            sheet.alpha_composite(frame, ((i % COLS) * CELL, (i // COLS) * CELL))
    finally:
        pack.FRAME, pack.SS = keep
    sheet.save(OUT)
    print(f'{OUT.relative_to(ROOT)} {sheet.size[0]}x{sheet.size[1]} {len(names)} variants')


if __name__ == '__main__':
    main()
