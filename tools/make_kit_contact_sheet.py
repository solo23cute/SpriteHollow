#!/usr/bin/env python
"""One contact sheet of every 512px kit slot.

The 512px masters are 16x16 sheets; this crops the first idle frame from each
slot and lays all 84 out in a labelled 7-column grid for quick visual review.

    python tools/make_kit_contact_sheet.py
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
HI = ROOT / 'assets' / 'lumi' / 'hi'
OUT = ROOT / 'assets' / 'lumi' / 'art' / 'kit-contact-sheet-512.png'
CELL = 512
LABEL = 34
COLS = 7
HEADER = 44
BG = (16, 17, 23)
TILE = (31, 32, 42)
INK = (232, 230, 240)
MUTED = (156, 154, 172)


def font(size):
    for candidate in (
        Path('C:/Windows/Fonts/arialbd.ttf'),
        Path('C:/Windows/Fonts/arial.ttf'),
        Path('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'),
        Path('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'),
    ):
        if candidate.exists():
            return ImageFont.truetype(str(candidate), size)
    return ImageFont.load_default()


def main():
    slots = sorted(path.name[:-len('@512.png')] for path in HI.glob('*@512.png'))
    if not slots:
        raise SystemExit(f'no 512px masters in {HI}')
    rows = (len(slots) + COLS - 1) // COLS
    width = COLS * CELL
    height = HEADER + rows * (CELL + LABEL)
    sheet = Image.new('RGB', (width, height), BG)
    draw = ImageDraw.Draw(sheet)
    title_font = font(20)
    label_font = font(16)
    draw.text((16, 12), f'{len(slots)} puffle kit slots · 512px · first idle frame', fill=INK, font=title_font)
    draw.text((width - 150, 16), 'assets/lumi/hi', fill=MUTED, font=label_font)

    for i, slot in enumerate(slots):
        col = i % COLS
        row = i // COLS
        x = col * CELL
        y = HEADER + row * (CELL + LABEL)
        master = Image.open(HI / f'{slot}@512.png').convert('RGBA')
        frame = master.crop((0, 0, CELL, CELL))
        tile = Image.new('RGBA', (CELL, CELL), TILE + (255,))
        tile.alpha_composite(frame)
        sheet.paste(tile.convert('RGB'), (x, y))
        draw.rectangle((x, y, x + CELL - 1, y + CELL - 1), outline=(58, 59, 72))
        draw.text((x + 12, y + CELL + 7), slot, fill=INK, font=label_font)
        print(f'{i + 1:02d}/{len(slots)} {slot}', flush=True)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUT, optimize=True)
    print(f'{OUT.relative_to(ROOT)} {sheet.size[0]}x{sheet.size[1]} · {len(slots)} slots', flush=True)


if __name__ == '__main__':
    main()
