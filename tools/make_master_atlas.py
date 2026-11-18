#!/usr/bin/env python
"""Generate sprite_hollow_master_atlas.png from the animation manifest.

Frames are packed 8 per row (256px cells), matching getFrameRect in
src/sprite-data.js: 72 frames fill 9 rows, so the atlas is 2048 x 2304.
Every animation gets its own motion: idle breathes, blink closes, walk and run
bob harder, fly lifts with a wider wing beat.
"""

import json
import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
ANIMATIONS = json.loads((ROOT / 'assets' / 'sprite_hollow_animations.json').read_text(encoding='utf-8'))
CONFIG_PATH = ROOT / 'freebuff' / 'assets' / 'sprite-hollow' / 'sprite_hollow_config.json'
OUTPUT = CONFIG_PATH.parent / 'sprite_hollow_master_atlas.png'
PREVIEW = ROOT / 'atlas-preview.png'

CELL = 256
COLUMNS = 8
TOTAL = int(ANIMATIONS.get('frameBudget') or 72)
ROWS = (TOTAL + COLUMNS - 1) // COLUMNS

BODY = (150, 104, 232, 255)
BODY_LIGHT = (196, 168, 255, 255)
BELLY = (236, 226, 255, 255)
DEEP = (59, 31, 116, 255)
WING = (139, 92, 246, 255)
WING_TIP = (127, 178, 255, 255)
PINK = (255, 158, 199, 255)
INK = (36, 21, 64, 255)
WHITE = (255, 255, 255, 255)

FRAME_OWNER = {}
for name, info in ANIMATIONS.get('animations', {}).items():
    frames = info.get('frames') or []
    for index, frame in enumerate(frames):
        FRAME_OWNER[frame] = (name, index, max(1, len(frames)))


def wing_layer(flap):
    layer = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    for direction in (-1, 1):
        wing = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0))
        painter = ImageDraw.Draw(wing)
        painter.ellipse((2, 94, 108, 174), fill=WING)
        painter.ellipse((8, 74, 116, 150), fill=WING_TIP)
        for i in range(4):
            top = 86 + i * 16
            painter.ellipse((8 + i * 6, top, 84 + i * 6, top + 26), fill=BODY_LIGHT)
        if direction > 0:
            wing = wing.transpose(Image.FLIP_LEFT_RIGHT)
        wing = wing.rotate(direction * -flap, center=(128, 130), resample=Image.BICUBIC)
        layer.alpha_composite(wing)
    return layer


def star(draw, x, y, size, colour):
    draw.polygon([
        (x, y - size), (x + size * 0.32, y - size * 0.3), (x + size, y),
        (x + size * 0.32, y + size * 0.3), (x, y + size),
        (x - size * 0.32, y + size * 0.3), (x - size, y),
        (x - size * 0.32, y - size * 0.3),
    ], fill=colour)


def draw_frame(seed):
    name, index, count = FRAME_OWNER.get(seed, ('idle', 0, 6))
    phase = (index / max(1, count - 1)) * 2 * math.pi
    lift = {'run': 7, 'fly': 9, 'walk': 4, 'jump': 11}.get(name, 3) * math.sin(phase)
    flap = math.sin(phase) * (34 if name == 'fly' else 16)
    happy = name in ('walk', 'run', 'fly', 'jump', 'win')
    closed = name == 'blink' and 0 < index < count - 1

    canvas = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0))
    canvas.alpha_composite(wing_layer(flap))
    draw = ImageDraw.Draw(canvas)

    # Crest tuft.
    draw.polygon([(128, 66 + lift), (112, 40 + lift), (146, 30 + lift), (138, 58 + lift)], fill=WING)

    # Fluffy body: a big disc plus small tufts around the rim.
    top = 78 + lift
    draw.ellipse((64, top, 192, top + 132), fill=BODY)
    for step in range(28):
        angle = step / 28 * 2 * math.pi
        x = 128 + math.cos(angle) * 64
        y = top + 66 + math.sin(angle) * 66
        draw.ellipse((x - 8, y - 8, x + 8, y + 8), fill=BODY_LIGHT)
    draw.ellipse((87, top + 72, 169, top + 124), fill=BELLY)

    # Paws with heart pads.
    for x in (100, 156):
        draw.ellipse((x - 13, top + 118, x + 13, top + 142), fill=BODY_LIGHT)
        draw.polygon([(x, top + 136), (x - 8, top + 128), (x - 8, top + 120),
                      (x - 3, top + 118), (x, top + 122), (x + 3, top + 118),
                      (x + 8, top + 120), (x + 8, top + 128)], fill=PINK)

    # Eyes.
    for x in (103, 153):
        if closed:
            draw.arc((x - 15, top + 58, x + 15, top + 82), 200, 340, fill=INK, width=4)
            continue
        draw.ellipse((x - 16, top + 48, x + 16, top + 84), fill=WHITE, outline=INK, width=2)
        draw.ellipse((x - 11, top + 54, x + 11, top + 82), fill=WING)
        draw.ellipse((x - 7, top + 59, x + 7, top + 80), fill=INK)
        draw.ellipse((x - 3, top + 52, x + 5, top + 60), fill=WHITE)
        draw.ellipse((x + 4, top + 46, x + 8, top + 50), fill=WHITE)

    # Mouth.
    if happy:
        draw.ellipse((116, top + 92, 140, top + 110), fill=INK)
        draw.ellipse((120, top + 100, 136, top + 110), fill=PINK)
    else:
        draw.arc((118, top + 92, 138, top + 106), 20, 160, fill=INK, width=3)

    # Sparkles and star ribbon.
    twinkle = 0.6 + 0.4 * math.sin(phase * 2)
    star(draw, 44, top + 20, 12 * twinkle, (230, 219, 255, 255))
    star(draw, 210, top + 44, 9 * twinkle, (230, 219, 255, 255))
    star(draw, 206, top + 120, 7 * twinkle, PINK)
    return canvas


def main():
    sheet = Image.new('RGBA', (COLUMNS * CELL, ROWS * CELL), (0, 0, 0, 0))
    for seed in range(TOTAL):
        sheet.alpha_composite(draw_frame(seed), ((seed % COLUMNS) * CELL, (seed // COLUMNS) * CELL))
    sheet.save(OUTPUT)

    config = json.loads(CONFIG_PATH.read_text(encoding='utf-8'))
    config.setdefault('meta', {}).setdefault('size', {})['w'] = COLUMNS * CELL
    config['meta']['size']['h'] = ROWS * CELL
    CONFIG_PATH.write_text(json.dumps(config, indent=2) + '\n', encoding='utf-8')

    # Contact sheet of the first row, for a quick visual check.
    strip = sheet.crop((0, 0, COLUMNS * CELL, CELL)).resize((COLUMNS * 128, 128))
    strip.save(PREVIEW)
    print(f'wrote {OUTPUT.relative_to(ROOT)} {sheet.size[0]}x{sheet.size[1]} ({TOTAL} frames, {ROWS} rows)')


if __name__ == '__main__':
    main()
