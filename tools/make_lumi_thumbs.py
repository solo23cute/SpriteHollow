#!/usr/bin/env python
"""Small sheet copies for cards.

Roster and wiki cards draw one still frame, so they do not need the 128px
sheet: this reuses it at 48px cells and writes assets/lumi/<form>/thumb.png.
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'lumi'
CELL = 128
THUMB = 48
COLUMNS = 6
ROWS = 18

total = 0
for form_dir in sorted(p for p in OUT.iterdir() if p.is_dir()):
    sheet_path = form_dir / 'sheet.png'
    if not sheet_path.exists():
        continue
    sheet = Image.open(sheet_path).convert('RGBA')
    if sheet.size != (COLUMNS * CELL, ROWS * CELL):
        print(f'{form_dir.name}: unexpected size {sheet.size}')
        continue
    thumb = Image.new('RGBA', (COLUMNS * THUMB, ROWS * THUMB), (0, 0, 0, 0))
    for row in range(ROWS):
        for col in range(COLUMNS):
            cell = sheet.crop((col * CELL, row * CELL, (col + 1) * CELL, (row + 1) * CELL))
            thumb.alpha_composite(cell.resize((THUMB, THUMB), Image.LANCZOS), (col * THUMB, row * THUMB))
    thumb.save(form_dir / 'thumb.png', optimize=True)
    total += 1
    print(f'{form_dir.name}: {thumb.size[0]}x{thumb.size[1]}  {(form_dir / "thumb.png").stat().st_size // 1024} KB')
print('thumbs written:', total)
