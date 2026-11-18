#!/usr/bin/env python
"""Small-screen tiers for every kit sheet.

Each `assets/lumi/kits/<kit>-<slot>/sheet.png` is 128px per frame. This writes
`sheet@64.png` and `sheet@32.png` beside it on the identical 6 x 18 grid, so
the game can step down a tier without remapping frame indices.
"""

import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
KITS = ROOT / 'assets' / 'lumi' / 'kits'
COLUMNS = 6
TIERS = (64, 32)


def main():
    count = 0
    for folder in sorted(p for p in KITS.iterdir() if p.is_dir()):
        sheet_path = folder / 'sheet.png'
        if not sheet_path.exists():
            continue
        sheet = Image.open(sheet_path).convert('RGBA')
        for size in TIERS:
            edge = (sheet.width // 128) * size
            out = folder / f'sheet@{size}.png'
            if sheet.width // 128 != COLUMNS:
                raise SystemExit(f'{sheet_path} is not a six column sheet')
            sheet.resize((edge, edge * sheet.height // sheet.width), Image.LANCZOS).save(out, optimize=True)
            count += 1
        print(f'{folder.name}: tiers written', flush=True)
    print('tier files:', count, flush=True)


if __name__ == '__main__':
    main()
