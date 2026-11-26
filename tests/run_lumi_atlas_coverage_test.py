#!/usr/bin/env python
"""Every elemental puffle in the Studio must land on painted art.

The painted puffle body is one 8x26 atlas of 128px cells, addressed by row. A
variant whose element has no row - or whose row is empty - draws nothing: the
puffle disappears into a blank body and nobody sees an error. This suite reads
the variant table and the roster out of the source that ships, then measures the
atlas itself.

    python tests/run_lumi_atlas_coverage_test.py
"""

import os
import re
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VARIANTS = os.path.join(ROOT, 'src', 'lumi-palettes.js')
ROSTER = os.path.join(ROOT, 'src', 'lumi-elements.js')
ATLAS = os.path.join(ROOT, 'assets', 'lumi', 'art', 'puffle-elemental-atlas.png')

CELL = 128
IDLE_COLUMN = 4  # LUMI_PUFFLE_ATLAS_CLIPS: idle -> [4]
# An empty cell is fully transparent; a painted puffle fills a good part of it.
MIN_OPAQUE = 0.03


def read(path):
    with open(path, encoding='utf-8', errors='replace') as fh:
        return fh.read()


def block(text, opener):
    """The bracketed literal that starts at ``opener`` (a regex), braces balanced."""
    found = re.search(opener, text)
    if not found:
        return ''
    start = found.end() - 1
    depth = 0
    for index in range(start, len(text)):
        char = text[index]
        if char in '[{':
            depth += 1
        elif char in ']}':
            depth -= 1
            if depth == 0:
                return text[start:index + 1]
    return text[start:]


def roster_keys():
    keys = re.findall(r"key:\s*'([a-z0-9_]+)'", block(read(ROSTER), r'LUMI_ELEMENT_ROSTER\s*=\s*\['))
    return keys


def variants():
    """{variant key: element} for every Studio puffle variant."""
    body = block(read(VARIANTS), r'LUMI_PUFFLE_VARIANTS\s*=\s*\{')
    entries = {}
    # Top level entries are indented two spaces; nested keys deeper, so the
    # split stays on the variant boundary.
    for match in re.finditer(r"\n  ([A-Za-z0-9_]+):\s*\{", body):
        start = match.end()
        rest = body[start:]
        element = re.search(r"element:\s*'([^']*)'", rest)
        entries[match.group(1)] = element.group(1) if element else ''
    return entries


def row_signature(image, row):
    """A 16px thumbnail of the row's idle cell - equal art gives an equal signature."""
    box = image.crop((IDLE_COLUMN * CELL, row * CELL, (IDLE_COLUMN + 1) * CELL, (row + 1) * CELL))
    return box.resize((16, 16), Image.LANCZOS).tobytes()


def cell_opaque(image, row, column=IDLE_COLUMN):
    box = image.crop((column * CELL, row * CELL, (column + 1) * CELL, (row + 1) * CELL))
    pixels = list(box.getdata())
    return sum(1 for pixel in pixels if pixel[3] > 200) / float(len(pixels))


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except AttributeError:  # pragma: no cover - very old interpreters
        pass

    checks = []

    def add(name, ok, detail=''):
        checks.append((name, bool(ok), str(detail)))

    if not os.path.isfile(ATLAS):
        add('the painted puffle atlas ships in the repo', False, ATLAS)
        return report(checks)

    image = Image.open(ATLAS).convert('RGBA')
    rows = image.height // CELL
    columns = image.width // CELL
    keys = roster_keys()
    table = variants()

    add('the painted puffle atlas ships in the repo', rows > 0,
        '%dx%d = %d rows of %d' % (image.width, image.height, rows, CELL))
    add('the atlas has eight frames per row', columns == 8, '%d columns' % columns)
    add('the roster still has one entry per painted row', keys and len(keys) <= rows,
        '%d roster keys, %d rows' % (len(keys), rows))

    empty_rows = [keys[index] if index < len(keys) else str(index)
                  for index in range(min(rows, max(len(keys), rows)))
                  if cell_opaque(image, index) < MIN_OPAQUE]
    add('every painted row has art in its idle cell', not empty_rows,
        ', '.join(empty_rows[:6]) if empty_rows else '%d rows' % min(rows, len(keys)))

    # Two keys pointing at the same art is the row-level version of a blank cell:
    # every check above passes, and two species render identically. A duplicated
    # cell crops to identical pixels, so compare the idle art rather than the names.
    signatures = {}
    duplicates = []
    for index in range(min(rows, len(keys))):
        label = keys[index] if index < len(keys) else str(index)
        signature = row_signature(image, index)
        if signature in signatures:
            duplicates.append('%s = %s' % (signatures[signature], label))
        else:
            signatures[signature] = label
    add('no two painted rows share the same idle art', not duplicates,
        ', '.join(duplicates[:4]) if duplicates else '%d rows distinct' % len(signatures))

    aliases = set(re.findall(r"([a-z]+):\s*'([a-z]+)'",
                             block(read(os.path.join(ROOT, 'src', 'sprite-sheet.js')),
                                   r'LUMI_PUFFLE_ATLAS_ALIASES\s*=\s*\{')))
    alias_map = {pair[0]: pair[1] for pair in aliases}
    index_of = {key: index for index, key in enumerate(keys)}
    unmapped = []
    blank = []
    for key, element in sorted(table.items()):
        element = (element or '').lower()
        if not element:
            continue  # the vector cookbook colourways, painted by no atlas row
        row = index_of.get(element, index_of.get(alias_map.get(element, ''), -1))
        if row < 0:
            unmapped.append('%s (%s)' % (key, element))
        elif cell_opaque(image, row) < MIN_OPAQUE:
            blank.append('%s -> row %d' % (key, row))

    add('every elemental variant resolves to a painted row', not unmapped,
        ', '.join(unmapped[:6]) if unmapped else '%d variants' % len(table))
    add('no variant paints an empty cell', not blank,
        ', '.join(blank[:6]) if blank else '%d mapped' % (len(table) - len(unmapped)))

    return report(checks)


def report(checks):
    width = max(len(name) for name, _, _ in checks)
    failed = 0
    for name, ok, detail in checks:
        if not ok:
            failed += 1
        print('%s %s%s' % ('PASS' if ok else 'FAIL', name.ljust(width), ('  — ' + detail) if detail else ''))
    print('OVERALL: %s' % ('PASS' if failed == 0 else 'FAIL'))
    return 0 if failed == 0 else 1


if __name__ == '__main__':
    sys.exit(main())
