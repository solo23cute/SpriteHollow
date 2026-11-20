#!/usr/bin/env python
"""Keep the title plate manifest in sync with the drop-in artwork folder.

The splash used to probe every seasonal/orientation/format candidate on every
boot. When no plate is present that meant twelve 404s competing with boot data.
This tool records only the files that actually exist, so the client can read one
small manifest and request only real images. Dropping a plate under any of the
documented names still works; the normal boot-bundle build refreshes this file.

    python tools/title_plate_manifest.py
    python tools/title_plate_manifest.py --check
"""

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PLATE_DIR = ROOT / 'assets' / 'title-screen'
MANIFEST = PLATE_DIR / 'key-art.manifest.json'
PLATE_EXTS = ('.webp', '.jpg', '.png')


def plate_paths():
    """Return every drop-in title plate currently present, as repo paths."""
    if not PLATE_DIR.is_dir():
        return []
    paths = []
    for path in PLATE_DIR.glob('key-art*'):
        if not path.is_file() or path.suffix.lower() not in PLATE_EXTS:
            continue
        paths.append(path.relative_to(ROOT).as_posix())
    return sorted(paths)


def payload():
    return {'schema': 1, 'plates': plate_paths()}


def read_manifest():
    try:
        return json.loads(MANIFEST.read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return None


def stale():
    problems = []
    current = read_manifest()
    if not current:
        problems.append('missing title plate manifest: %s' % MANIFEST.relative_to(ROOT))
        return problems
    if current.get('plates') != plate_paths():
        problems.append('title plate manifest is stale: %s' % MANIFEST.relative_to(ROOT))
    return problems


def write():
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps(payload(), indent=2) + '\n', encoding='utf-8')
    return len(payload()['plates'])


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--check', action='store_true', help='fail if the manifest is missing or stale')
    args = parser.parse_args(argv)
    if args.check:
        problems = stale()
        for problem in problems:
            print('  ' + problem)
        print('title plate manifest is %s' % ('stale' if problems else 'up to date'))
        return 1 if problems else 0
    count = write()
    print('title plate manifest: %d plate%s' % (count, '' if count == 1 else 's'))
    return 0


if __name__ == '__main__':
    sys.exit(main())