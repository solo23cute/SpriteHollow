#!/usr/bin/env python
"""Rarity order literals guard.

`RARITY_SPEC` in src/data-rarity-colors.js is the one ladder; every tier table
is generated from it, so a literal tier list anywhere else is a fork. Anywhere else that spells
out three or more tier names in one array has quietly forked the order, so it
stops tracking a tier added to the ladder — which is exactly how a new rank goes
missing from a filter, a cue list or a reveal. This fails when such a literal
appears outside the data tables, and holds the handful of deliberate curated
sets to an explicit allowlist: an exception that changes shape fails the guard
too, so it cannot drift unnoticed.

    python tests/run_rarity_order_literals_test.py
"""

import pathlib
import re
import sys

ORDER_FILE = 'src/data-rarity-colors.js'
SPEC_BLOCK = re.compile(r'const RARITY_SPEC = \{(.*?)\n\};', re.S)
SPEC_TIER = re.compile(r'^  ([a-z_]+): \{', re.M)

# Content tables, not order: each entry lists the tiers one species, evolution
# line or sprite style can occupy. They are drawn from, not restated ladders.
EXEMPT_MODULES = (
    'src/sprite-data.js',
)
EXEMPT_PREFIXES = ('src/data-',)
EXEMPT_SUFFIXES = ('-art.js',)

# Deliberate curated sets. The key is the file plus the exact tier set, so
# adding, dropping or swapping a tier in one of these fails the guard and
# forces a look at what it means for that feature.
EXCEPTIONS = {
    ('src/screens/summon.js', frozenset(('secret', 'celestial', 'creator'))):
        'SUMMON_JACKPOT_TIERS — the three reveals that get the jackpot treatment',
    ('src/screens/collection.js', frozenset(('secret', 'celestial', 'creator'))):
        'the orbiting icons on a card — a curated decoration set, not the ladder',
    ('src/sprite-puffles-data.js', frozenset(('elite', 'ascended', 'celestial'))):
        'SP_STAGES — growth stages, not rarity tiers',
}

ARRAY = re.compile(r'\[([^\[\]]{0,600})\]')
QUOTED = re.compile(r"['\"]([a-z_]+)['\"]")


def order(root):
    text = (root / ORDER_FILE).read_text(encoding='utf-8')
    match = SPEC_BLOCK.search(text)
    if not match:
        return []
    return SPEC_TIER.findall(match.group(1))


def sources(root):
    found = []
    for path in (root / 'src').rglob('*.js'):
        rel = path.relative_to(root).as_posix()
        if rel.startswith('src/boot/') or path.name.endswith('.min.js'):
            continue
        found.append((rel, path))
    return sorted(found)


def exempt(rel):
    return (rel in EXEMPT_MODULES or rel == ORDER_FILE
            or rel.startswith(EXEMPT_PREFIXES) or rel.endswith(EXEMPT_SUFFIXES))


def main():
    root = pathlib.Path(__file__).resolve().parent.parent
    checks = []

    def check(name, ok, detail=''):
        checks.append((name, bool(ok), detail))

    tiers = order(root)
    check('src/data-rarity-colors.js declares the RARITY_SPEC ladder', len(tiers) >= 3, f'{len(tiers)} tiers')
    check('the ladder has no repeated tier', len(tiers) == len(set(tiers)),
          ', '.join(sorted({tier for tier in tiers if tiers.count(tier) > 1})) or 'unique')
    tier_names = set(tiers)

    hits = []
    used = set()
    scanned = 0
    for rel, path in sources(root):
        scanned += 1
        if exempt(rel):
            continue
        text = path.read_text(encoding='utf-8', errors='replace')
        for match in ARRAY.finditer(text):
            names = [name for name in QUOTED.findall(match.group(1)) if name in tier_names]
            if len(names) < 3:
                continue
            line = text.count('\n', 0, match.start()) + 1
            key = (rel, frozenset(names))
            if key in EXCEPTIONS:
                used.add(key)
                continue
            hits.append(f'{rel}:{line}  {", ".join(names)}')

    check(f'scanned {scanned} app sources for tier lists', scanned > 20, f'{scanned} files')
    check('no source restates three or more tiers outside the ladder', not hits,
          '; '.join(hits[:12]) + (f' … and {len(hits) - 12} more' if len(hits) > 12 else '') or 'clean')
    stale = [f'{rel} {sorted(names)}' for rel, names in EXCEPTIONS if (rel, names) not in used]
    check('every allowlisted exception still exists', not stale, '; '.join(stale) or 'all used')

    failed = [name for name, ok, _ in checks if not ok]
    for name, ok, detail in checks:
        print(('PASS ' if ok else 'FAIL ') + name + (f' — {detail}' if detail else ''))
    print('OVERALL: ' + ('PASS' if not failed else 'FAIL'))
    return 0 if not failed else 1


if __name__ == '__main__':
    sys.exit(main())
