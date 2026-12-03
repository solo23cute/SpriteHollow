#!/usr/bin/env python
"""Write src/codex-breeds.js: every breed and sprite line the game knows.

The Everything Vault page (codex.html) assigns each of its 20,000 generated
puffles a real breed, so it needs the game's breed table beside it. BREEDS lives
in src/data.js and grows through an Object.assign beside it, so this reads the
file rather than importing anything: entries carrying an icon or a perk are the
real breed and sprite lines, the bare name tables are not.

    python tools/build-codex-breeds.py          # rewrite the file
    python tools/build-codex-breeds.py --check  # fail if it is stale
"""

import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE = os.path.join(ROOT, 'src', 'data.js')
TARGET = os.path.join(ROOT, 'src', 'codex-breeds.js')
HEADER = '/* Every breed and sprite line the game knows, for the Everything Vault page. */\n'


def build():
    text = open(SOURCE, encoding='utf-8').read()
    entries = []
    seen = set()
    for match in re.finditer(r'\n  ([A-Za-z0-9_]+): \{', text):
        key = match.group(1)
        if key in seen:
            continue
        chunk = text[match.end():match.end() + 500]
        name = re.search(r"name:\s*'([^']*)'", chunk)
        if not name:
            continue
        icon = re.search(r"icon:\s*'([^']*)'", chunk)
        perk = re.search(r"perk:\s*'([^']*)'", chunk)
        seen.add(key)
        entry = {
            'key': key,
            'name': name.group(1),
            'icon': icon.group(1) if icon else '',
            'perk': perk.group(1) if perk else '',
        }
        if entry['icon'] or entry['perk']:
            entries.append(entry)
    payload = json.dumps(entries, ensure_ascii=False, separators=(',', ':'))
    return entries, HEADER + 'window.CODEX_BREEDS = ' + payload + ';\n'


def main():
    entries, body = build()
    if '--check' in sys.argv[1:]:
        if not os.path.isfile(TARGET):
            sys.exit('src/codex-breeds.js is missing; run python tools/build-codex-breeds.py')
        current = open(TARGET, encoding='utf-8').read()
        if current != body:
            sys.exit('src/codex-breeds.js is stale; run python tools/build-codex-breeds.py')
        print('codex breeds: %d breeds, up to date' % len(entries))
        return 0
    with open(TARGET, 'w', encoding='utf-8', newline='\n') as handle:
        handle.write(body)
    print('codex breeds: wrote %d breeds to src/codex-breeds.js' % len(entries))
    return 0


if __name__ == '__main__':
    sys.exit(main())
