#!/usr/bin/env python
"""Game-ready Lumi sprite sheets.

Layout follows the requested sheet: a 6x6 grid of 128px cells holding
idle 0-7, walk 8-15, fly 16-23, blink 24-26 and celebrate 27-32, plus a
compact 3x3 keyframe sheet (idle 1-3, walk 1-3, fly 1-3). Every cell is
128x128 with a transparent background. Reuses the art from make_lumi_pack.
"""

import json
import math
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'lumi'
sys.path.insert(0, str(Path(__file__).resolve().parent))

from make_lumi_pack import FORMS, draw_lumi  # noqa: E402

CELL = 128
COLUMNS = 6

# The pack's strips are drawn at normal strength; sheet cells are small, so the
# pose movement is scaled up to keep idle, walk and fly visibly different, and
# the creature is drawn slightly smaller so the wings stay inside the cell.
POSE_AMP = 1.9
POSE_SCALE = 0.72

# Frame indices exactly as specified, per animation, with the frame count and
# fps that match the reference for each clip.
CLIPS = {
    'idle': {'start': 0, 'frames': 8, 'fps': 8, 'loop': True},
    'walk': {'start': 8, 'frames': 8, 'fps': 12, 'loop': True},
    'fly': {'start': 16, 'frames': 8, 'fps': 14, 'loop': True},
    'blink': {'start': 24, 'frames': 3, 'fps': 10, 'loop': False},
    'celebrate': {'start': 27, 'frames': 10, 'fps': 12, 'loop': True},
    'eat': {'start': 37, 'frames': 8, 'fps': 10, 'loop': True},
    'drink': {'start': 45, 'frames': 8, 'fps': 10, 'loop': True},
    'wash': {'start': 53, 'frames': 8, 'fps': 10, 'loop': True},
    'sleep': {'start': 61, 'frames': 6, 'fps': 4, 'loop': True},
    'catch': {'start': 67, 'frames': 8, 'fps': 12, 'loop': True},
    'throw': {'start': 75, 'frames': 8, 'fps': 12, 'loop': True},
    'relax': {'start': 83, 'frames': 8, 'fps': 6, 'loop': True},
    'bow': {'start': 91, 'frames': 8, 'fps': 9, 'loop': True},
    'speak': {'start': 99, 'frames': 8, 'fps': 8, 'loop': True},
}
TOTAL = 107

# The compact table: three keyframes for the three moving clips.
KEYFRAMES = [
    ('idle', 1), ('idle', 2), ('idle', 3),
    ('walk', 1), ('walk', 2), ('walk', 3),
    ('fly', 1), ('fly', 2), ('fly', 3),
]


def fit_frame(img, margin=2, limit=6):
    """Shrink a frame that reaches its cell edge so no wing tip is cut and no
    pixel can bleed into the neighbouring cell."""
    for _ in range(limit):
        bb = img.getbbox()
        if bb is None:
            return img
        if bb[0] >= margin and bb[1] >= margin and bb[2] <= CELL - margin and bb[3] <= CELL - margin:
            return img
        shrunk = img.resize((round(CELL * 0.94), round(CELL * 0.94)), Image.LANCZOS)
        canvas = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0))
        canvas.alpha_composite(shrunk, ((CELL - shrunk.width) // 2, (CELL - shrunk.height) // 2))
        img = canvas
    return img


def clip_frame(anim, index):
    """Draw one frame of a clip at the sheet's frame count."""
    count = CLIPS[anim]['frames'] if anim != 'blink' else 4
    return draw_lumi_form(anim, index, count)


def draw_lumi_form(anim, index, count):
    return draw_lumi(CURRENT_FORM, anim, index, count, amp=POSE_AMP, scale=POSE_SCALE)


def build_sheet(form):
    global CURRENT_FORM
    CURRENT_FORM = form
    sheet = Image.new('RGBA', (COLUMNS * CELL, math.ceil(TOTAL / COLUMNS) * CELL), (0, 0, 0, 0))
    regions = {}
    for anim, meta in CLIPS.items():
        frames = []
        for i in range(meta['frames']):
            step = i if meta['frames'] == 4 else round(i * (meta['frames'] - 1) / max(1, meta['frames'] - 1))
            img = fit_frame(clip_frame(anim, step))
            frames.append(img)
            idx = meta['start'] + i
            sheet.alpha_composite(img, ((idx % COLUMNS) * CELL, (idx // COLUMNS) * CELL))
        regions[anim] = {'start': meta['start'], 'frames': meta['frames'],
                         'indices': list(range(meta['start'], meta['start'] + meta['frames']))}
    path = OUT / form / 'sheet.png'
    sheet.save(path)

    # Compact 3x3 keyframe table.
    small = Image.new('RGBA', (3 * CELL, 3 * CELL), (0, 0, 0, 0))
    cells = []
    for slot, (anim, number) in enumerate(KEYFRAMES):
        img = fit_frame(clip_frame(anim, number - 1))
        small.alpha_composite(img, ((slot % 3) * CELL, (slot // 3) * CELL))
        cells.append({'row': slot // 3, 'column': slot % 3, 'animation': anim, 'frame': number})
    key_path = OUT / form / 'sheet-3x3.png'
    small.save(key_path)

    return {
        'name': FORMS[form][0],
        'sheet': path.relative_to(ROOT).as_posix(),
        'sheetSize': {'w': sheet.width, 'h': sheet.height},
        'keyframes': key_path.relative_to(ROOT).as_posix(),
        'cell': CELL,
        'columns': COLUMNS,
        'rows': math.ceil(TOTAL / COLUMNS),
        'clips': regions,
        'keyframeTable': cells,
    }


def main():
    pack = {
        'pack': 'Lumi Sprite',
        'original': True,
        'frameSize': {'width': CELL, 'height': CELL},
        'background': 'transparent',
        'layout': {'columns': COLUMNS, 'rows': math.ceil(TOTAL / COLUMNS), 'frames': TOTAL},
        'clips': {k: {kk: vv for kk, vv in v.items()} for k, v in CLIPS.items()},
        'mapping': {
            'idle': list(range(0, 8)),
            'walk': list(range(8, 16)),
            'fly': list(range(16, 24)),
            'blink': [24, 25, 26, 25],
            'celebrate': list(range(27, 33)),
            'eat': list(range(33, 41)),
            'drink': list(range(41, 49)),
            'wash': list(range(49, 57)),
            'sleep': list(range(57, 65)),
            'catch': list(range(65, 73)),
            'throw': list(range(73, 81)),
            'relax': list(range(81, 89)),
            'bow': list(range(89, 97)),
            'speak': list(range(97, 105)),
        },
        'forms': {},
    }
    for form in FORMS:
        pack['forms'][form] = build_sheet(form)
        print('sheet', form, pack['forms'][form]['sheetSize'])
    (OUT / 'sheets.json').write_text(json.dumps(pack, indent=2) + '\n', encoding='utf-8')

    # Contact sheet of the 3x3 tables, all forms in a row.
    forms = list(FORMS)
    contact = Image.new('RGBA', (len(forms) * 3 * CELL, 3 * CELL), (14, 12, 28, 255))
    for i, form in enumerate(forms):
        contact.alpha_composite(Image.open(OUT / form / 'sheet-3x3.png').convert('RGBA'), (i * 3 * CELL, 0))
    contact.save(OUT / 'sheet-contact.png')
    print('forms', len(forms), '| cells', TOTAL, '| sheets.json written')


CURRENT_FORM = None


if __name__ == '__main__':
    main()
