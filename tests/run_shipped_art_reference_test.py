#!/usr/bin/env python
"""Every asset the shipped boot bundle names must exist in the hosted tree.

A missing art file does not throw: the sprite that asked for it paints a blank
or falls back to a plain body, and the player sees a feature that "does nothing".
This suite reads the exact bundle bytes the browser runs, pulls the asset paths
out of it, and checks the hosted tree. The dev-only art the hosted build drops on
purpose (the 163 MiB kit pack, the source sheets) is excluded by name, so a new
promise path has to be shipped or named here.

    python tests/run_shipped_art_reference_test.py
"""

import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUNDLE = os.path.join(ROOT, 'sites', 'site-dist', 'src', 'boot', 'core.min.js')
PUBLISH = os.path.join(ROOT, 'sites', 'site-publish')

# Art the hosted build deliberately leaves out: the kit-pack frames the build
# flags off with window.LUMI_KIT_PACK=false, and the brand metadata that
# android/verify-apk.py keeps out of the bundle.
DEV_ONLY = (
    'assets/lumi/kits/',
    'assets/brand/manifest.json',
    'assets/brand/palette.json',
    'assets/lumi/sheet-contact.png',
)
DEV_ONLY_PREFIX = re.compile(r'^assets/lumi/(?!art/)[^/]+/')

ASSET = re.compile(r"""['"]([A-Za-z0-9_./-]+\.(?:png|webp|jpe?g|svg|json))['"]""")


def referenced():
    with open(BUNDLE, encoding='utf-8', errors='replace') as fh:
        text = fh.read()
    found = set()
    for match in ASSET.finditer(text):
        path = match.group(1)
        if path.startswith('http') or not path.startswith(('assets/', 'freebuff/')):
            continue
        found.add(path.replace('./', '', 1).lstrip('/'))
    return found


def dev_only(path):
    return path.startswith(DEV_ONLY) or bool(DEV_ONLY_PREFIX.match(path))


def shipped(path):
    return (os.path.isfile(os.path.join(PUBLISH, path))
            or os.path.isfile(os.path.join(PUBLISH, path + '.gz')))


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except AttributeError:  # pragma: no cover - very old interpreters
        pass

    checks = []

    def add(name, ok, detail=''):
        checks.append((name, bool(ok), str(detail)))

    if not os.path.isfile(BUNDLE):
        add('the shipped bundle can be read', False, 'run python tools/build-web.py')
        return report(checks)

    paths = referenced()
    promised = sorted(path for path in paths if not dev_only(path))
    missing = [path for path in promised if not shipped(path)]

    add('the shipped bundle can be read', len(paths) > 0, '%d asset paths' % len(paths))
    add('every runtime asset the bundle names is in the hosted tree', not missing,
        ', '.join(missing[:8]) if missing else '%d paths' % len(promised))
    add('the dev-only art stays out of the hosted tree',
        not any(shipped(path) for path in paths if dev_only(path)),
        '%d dev-only paths' % len([p for p in paths if dev_only(p)]))

    # The one asset whose absence blanks a whole feature: the painted puffle
    # atlas. Name it so a rename cannot pass as "no reference found".
    atlas = 'assets/lumi/art/puffle-elemental-atlas.png'
    add('the painted puffle atlas is still wired and shipped',
        atlas in paths and shipped(atlas), atlas)

    # Most art paths are built from a family template (`assets/sprite_hollow_${k}`),
    # which the literal scan cannot resolve; check the families themselves so a
    # build that stops copying one of them fails here instead of at runtime.
    families = {
        'assets/sprite_hollow_': 20,   # species/breed data the loader fetches
        'freebuff/assets/sprite-hollow/': 2,  # master sheet + config
        'assets/lumi/art/': 1,         # the painted puffle atlas
        'assets/title-screen/': 1,     # title art and key-art manifest
    }
    def family_count(prefix):
        """Files in a shipped family: a directory, or a filename stem."""
        if prefix.endswith('/'):
            base = os.path.join(PUBLISH, prefix)
            return sum(len(names) for _, _, names in os.walk(base)) if os.path.isdir(base) else 0
        parent = os.path.join(PUBLISH, os.path.dirname(prefix))
        stem = os.path.basename(prefix)
        if not os.path.isdir(parent):
            return 0
        return len([name for name in os.listdir(parent) if name.startswith(stem)])

    thin = []
    if os.path.isdir(PUBLISH):
        for prefix, least in families.items():
            count = family_count(prefix)
            if count < least:
                thin.append('%s (%d < %d)' % (prefix, count, least))
    add('the hosted tree still carries every asset family the bundle loads', not thin,
        ', '.join(thin) if thin else '%d families' % len(families))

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
