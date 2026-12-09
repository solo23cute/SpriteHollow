#!/usr/bin/env python
"""Say what the boot actually weighs, per bundle and per module.

tools/boot-bundle.json records 313 source modules and five bundles, but nothing
reads those numbers back: the core chunk is 5.75 MiB on disk and 1.55 MiB gzipped,
and until this ran there was no list saying which modules make it up, or a guard
that notices it growing. The report ranks the heaviest sources and the budget check
turns "the boot got bigger" into a gate failure with the offender named.

    python tools/bundle-report.py                 # table + budget verdict
    python tools/bundle-report.py --top 15        # more offenders
    python tools/bundle-report.py --budget 1700000 --no-budget
"""

import argparse
import gzip
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / 'tools/boot-bundle.json'
# The payload a cold start must fetch before the first screen: gzipped, because
# that is what the worker serves. 4.4% headroom over today's 1,867,000; the
# Sprite Puffles book tab added 10.5 KiB of gzipped UI, and the hard stop below
# this is still 2 MiB for the whole cold-start payload.
DEFAULT_BUDGET = 1_950_000


def load():
    return json.loads(MANIFEST.read_text(encoding='utf-8'))


def gzipped(path):
    return len(gzip.compress(path.read_bytes(), 9))


def bundles():
    """[(name, path, recorded_bytes, actual_bytes, gzip_bytes)] in manifest order."""
    rows = []
    for name, entry in load()['bundles'].items():
        path = ROOT / entry['path']
        rows.append((name, entry['path'], int(entry.get('bytes') or 0), path.stat().st_size, gzipped(path)))
    return rows


def modules(top=10):
    """The heaviest bundled sources, by raw bytes on disk."""
    rows = []
    for src in load()['sources']:
        path = ROOT / src.split('?')[0]
        if path.is_file():
            rows.append((src.split('?')[0], path.stat().st_size))
    rows.sort(key=lambda row: row[1], reverse=True)
    return rows[:top]


def payload_gzip():
    return sum(row[4] for row in bundles())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--top', type=int, default=10)
    parser.add_argument('--budget', type=int, default=DEFAULT_BUDGET, help='gzipped bytes allowed for the whole boot payload')
    parser.add_argument('--no-budget', action='store_true', help='report only')
    parser.add_argument('--json', action='store_true')
    args = parser.parse_args()

    rows = bundles()
    total = payload_gzip()
    if args.json:
        print(json.dumps({
            'bundles': [{'name': n, 'path': p, 'bytes': b, 'gzip': g} for n, p, _r, b, g in rows],
            'payloadGzip': total, 'budget': args.budget,
        }, indent=1))
        return 0 if args.no_budget or total <= args.budget else 1

    print('%-10s %11s %11s %11s  %s' % ('bundle', 'recorded', 'on disk', 'gzip', 'path'))
    for name, path, recorded, actual, gz in rows:
        print('%-10s %11s %11s %11s  %s' % (name, recorded, actual, gz, path))
    print('payload gzip: %d bytes (budget %d)' % (total, args.budget))
    print('heaviest modules:')
    for path, size in modules(args.top):
        print('  %9d  %s' % (size, path))

    stale = [name for name, _p, recorded, actual, _g in rows if recorded != actual]
    if stale:
        print('STALE manifest bytes for: %s' % ', '.join(stale))
        return 1
    if not args.no_budget and total > args.budget:
        print('OVER BUDGET by %d bytes' % (total - args.budget))
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
