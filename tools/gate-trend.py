#!/usr/bin/env python
"""Compare two `tools/gate.py --report` files.

A full gate takes the better part of half an hour, so nobody reads two of them
side by side: a suite that quietly doubled in cost, or one that is missing from
the latest run, is invisible. This prints what changed - newly failing suites,
suites that appeared or vanished, and anything that got materially slower - and
exits 1 when a suite regressed to failing.

    python tools/gate.py --report .artifacts/before.json
    python tools/gate.py --report .artifacts/after.json
    python tools/gate-trend.py .artifacts/before.json .artifacts/after.json
    python tools/gate-trend.py before.json after.json --slack 40
"""

import argparse
import json
import sys


def rows(path):
    data = json.loads(open(path, encoding='utf-8').read())
    out = {}
    for entry in data.get('suites', []):
        name = entry.get('name') or entry.get('suite') or entry.get('id')
        seconds = entry.get('seconds', entry.get('totalSeconds', entry.get('duration')))
        ok = entry.get('ok', entry.get('passed', True))
        if not name or seconds is None:
            continue
        out[str(name)] = (float(seconds), bool(ok))
    return out


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('before')
    parser.add_argument('after')
    parser.add_argument('--slack', type=float, default=25.0, help='percent slower before it is called out')
    args = parser.parse_args()

    before, after = rows(args.before), rows(args.after)
    if not before or not after:
        print('FAIL no suites in one of the reports (%d before, %d after)' % (len(before), len(after)))
        return 1

    broken = [name for name, (_s, ok) in after.items() if not ok]
    fixed = [name for name, (_s, ok) in before.items() if not ok and after.get(name, (0, True))[1]]
    gone = sorted(set(before) - set(after))
    added = sorted(set(after) - set(before))
    slower = sorted(
        ((name, after[name][0] - before[name][0], (after[name][0] / before[name][0] - 1) * 100)
         for name in set(before) & set(after)
         if before[name][0] > 0 and after[name][0] > before[name][0] * (1 + args.slack / 100)),
        key=lambda row: row[1], reverse=True,
    )

    print('suites: %d before, %d after' % (len(before), len(after)))
    print('failing now: %s' % (', '.join(broken) if broken else 'none'))
    if fixed:
        print('fixed since: %s' % ', '.join(fixed))
    if added:
        print('new: %s' % ', '.join(added))
    if gone:
        print('missing: %s' % ', '.join(gone))
    for name, delta, pct in slower[:10]:
        print('slower: %s +%.1fs (+%.0f%%)' % (name, delta, pct))
    if not slower:
        print('slower: nothing over %.0f%%' % args.slack)
    return 1 if broken or gone else 0


if __name__ == '__main__':
    sys.exit(main())
