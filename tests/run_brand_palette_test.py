#!/usr/bin/env python
"""Brand palette guard.

The identity colours live in exactly two places: `BRAND` in src/data.js (the
runtime source, which THEMES.prism is built from) and the `--accent`,
`--accent-2` and `--gold` declarations in the styles.css token block (the
first-paint mirror). Everything else references those through the tokens, so
this fails when a brand hex is pasted back into app code.

Illustration and palette modules are exempt: sprite art, wave/fashion palettes
and minigame colour tables are drawings, not chrome, and their colours are not
the theme.

    python tests/run_brand_palette_test.py
"""

import os
import pathlib
import re
import sys

BRAND = {
    '8b7bff': 'the retired Prism accent',
    '7c5cff': 'Sprite Purple',
    '5ce1e6': 'Crystal Cyan',
    'ffd166': 'brand Gold',
}

THEME_FILE = 'src/data.js'
TOKEN_FILE = 'styles.css'
TOKEN_DECLARATION_RE = re.compile(r'--[a-z0-9-]+\s*:\s*#[0-9a-f]{6}')

# Illustrations and palette tables: art, not the app palette. A gold crown or a
# sunset in a scene is drawn, not themed, so it keeps its own colour.
EXEMPT_MODULES = (
    'src/sprites.js',
    'src/sprite-sheet.js',
    'src/sprite-species.js',
    'src/variant-art.js',
    'src/wave-art.js',
    'src/trick-or-treat-art.js',
    'src/puffle-style-art.js',
    'src/data-rarity-colors.js',
    'src/duel-effects.js',
    'src/eternal-harmony-card.js',
    'src/lumi-elements.js',
    'src/photo-mode.js',
)
EXEMPT_PREFIXES = ('src/data-', 'src/games')


# Trees this scan has no business reading. They are pruned while walking, not
# filtered afterwards: a parallel gate writes and deletes files under
# .artifacts/, and a walk that descends there can meet a file that vanished
# between listing and reading. That is a race in the linter, not in the app.
SKIP_TREES = {'android', 'assets', 'node_modules', 'tests', 'tools', '.artifacts', '.git'}


def sources(root):
    found = []
    for dirpath, dirnames, filenames in os.walk(root):
        if pathlib.Path(dirpath) == root:
            dirnames[:] = [name for name in sorted(dirnames) if name not in SKIP_TREES]
        for name in sorted(filenames):
            path = pathlib.Path(dirpath) / name
            rel = path.relative_to(root).as_posix()
            if path.suffix not in ('.js', '.css', '.html'):
                continue
            if path.name.endswith('.min.js'):
                continue
            if path.suffix == '.js' and not rel.startswith('src/'):
                continue
            if path.suffix == '.css' and '/' in rel:
                continue
            if path.suffix == '.html' and rel != 'index.html':
                continue
            found.append((rel, path))
    return sorted(found)


def exempt(rel):
    if rel in EXEMPT_MODULES or rel == THEME_FILE or rel.startswith(EXEMPT_PREFIXES):
        return True
    # Illustration modules (biome art, pet art, share-card art) draw sprites.
    return rel.endswith('-art.js') and rel.startswith('src/')


def declared_tokens(root):
    text = (root / TOKEN_FILE).read_text(encoding='utf-8')
    root_block = re.search(r':root\s*\{(.*?)\}', text, re.S)
    if not root_block:
        return {}
    body = root_block.group(1)
    tokens = {}
    for name in ('--accent', '--accent-2', '--gold'):
        match = re.search(rf'{name}\s*:\s*(#[0-9a-fA-F]{{6}})', body)
        if match:
            tokens[name] = match.group(1).lower()
    return tokens


def theme_tokens(root):
    text = (root / THEME_FILE).read_text(encoding='utf-8')
    brand = re.search(
        r"const BRAND = [^;]*accent: '(#[0-9a-fA-F]{6})'[^;]*accent2: '(#[0-9a-fA-F]{6})'[^;]*gold: '(#[0-9a-fA-F]{6})'",
        text)
    if not brand:
        return {}
    return {'--accent': brand.group(1).lower(), '--accent-2': brand.group(2).lower(), '--gold': brand.group(3).lower()}


def main():
    root = pathlib.Path(__file__).resolve().parent.parent
    checks = []

    def check(name, ok, detail=''):
        checks.append((name, bool(ok), detail))

    hits = []
    scanned = 0
    for rel, path in sources(root):
        scanned += 1
        if exempt(rel):
            continue
        for number, line in enumerate(path.read_text(encoding='utf-8', errors='replace').splitlines(), 1):
            lowered = line.lower()
            # A token declaration is where a brand colour is allowed to be
            # written down, whatever file it lives in: styles.css has the app
            # theme, the atlas page carries its own :root block. Strip those
            # declarations and grade what is left - a rule that paints with a
            # brand hex still fails, a `--gold:#ffd166` definition does not.
            painted = TOKEN_DECLARATION_RE.sub('', lowered)
            for hex_value, label in BRAND.items():
                if hex_value in painted:
                    hits.append(f'{rel}:{number}  #{hex_value} ({label})')

    check(f'scanned {scanned} app sources for brand hexes', scanned > 20, f'{scanned} files')
    check('no brand hex appears outside the token and theme sources', not hits,
          '; '.join(hits[:12]) + (f' … and {len(hits) - 12} more' if len(hits) > 12 else '') or 'clean')
    check('the retired #8b7bff accent is gone from every source', not any('8b7bff' in hit for hit in hits),
          next((hit for hit in hits if '8b7bff' in hit), 'none'))

    declared = declared_tokens(root)
    theme = theme_tokens(root)
    check('styles.css declares all three brand tokens', len(declared) == 3, str(sorted(declared)))
    check('src/data.js declares the BRAND values', len(theme) == 3, str(sorted(theme)))
    mismatched = [name for name in declared if theme.get(name) != declared[name]]
    check('the CSS tokens and the BRAND constants agree', not mismatched,
          ', '.join(f'{name}: css {declared.get(name)} vs js {theme.get(name)}' for name in mismatched) or 'identical')

    failed = [name for name, ok, _ in checks if not ok]
    for name, ok, detail in checks:
        print(('PASS ' if ok else 'FAIL ') + name + (f' — {detail}' if detail else ''))
    print('OVERALL: ' + ('PASS' if not failed else 'FAIL'))
    return 0 if not failed else 1


if __name__ == '__main__':
    sys.exit(main())
