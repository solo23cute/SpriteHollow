#!/usr/bin/env python
"""Add an explicit `wings` flag to every species definition.

Ground body plans (ghost, pebble, drop, cushion, slab, dumpling, muff, long,
blocky) go without wings; fliers keep them. The game reads the flag from the
species record, so future species can simply declare it in their own file.
"""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
META_SOURCE = (ROOT / 'src' / 'sprite-species.js').read_text(encoding='utf-8')
WINGLESS_SHAPES = {'ghost', 'slab', 'pebble', 'dumpling', 'cushion', 'drop', 'muff', 'long', 'blocky'}

shapes = {}
for line in META_SOURCE.splitlines():
    match = re.match(r"\s*([a-z0-9_]+): \{.*shape: '([a-z]+)'", line)
    if match:
        shapes[match.group(1)] = match.group(2)

changed = 0
for path in sorted((ROOT / 'assets').glob('sprite_hollow_*_sprite.json')):
    data = json.loads(path.read_text(encoding='utf-8'))
    species_id = data.get('id')
    if not species_id:
        continue
    shape = shapes.get(species_id, '')
    wings = shape not in WINGLESS_SHAPES
    if data.get('wings') != wings:
        data['wings'] = wings
        path.write_text(json.dumps(data, indent=2) + '\n', encoding='utf-8')
        changed += 1

print(f'wings flag written on {changed} species files; {sum(1 for s in shapes.values() if s in WINGLESS_SHAPES)} wingless shapes')
