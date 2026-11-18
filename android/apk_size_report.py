#!/usr/bin/env python
"""Report and enforce per-category size budgets for the release APK.

The total 160 MiB cap is deliberately loose enough for current content and
small feature work, but it does not show which category consumed the room.
These budgets keep Lumi art, dex and JavaScript growth visible and fail the
release before one category can quietly eat the reserve.

    python android/apk_size_report.py SpriteHollow-release.apk
    python android/apk_size_report.py SpriteHollow-release.apk --max-bytes 167772160
    python android/apk_size_report.py SpriteHollow-release.apk --report android/app/build/reports/release-size.txt
"""

import argparse
import os
import sys
import zipfile

MIB = 1024 * 1024
LUMI_PREFIX = 'assets/www/assets/lumi/'
WWW_PREFIX = 'assets/www/'

# Current measurements are about 90 MiB Lumi, 3.1 MiB dex, 1.3 MiB JavaScript,
# 0.6 MiB other www and 0.3 MiB other Android entries. The budgets leave room
# for normal feature work while keeping the sum (137 MiB) below the 160 MiB cap.
CATEGORY_BUDGETS = {
    'Lumi art': 120 * MIB,
    'Dex': 6 * MIB,
    'JavaScript': 3 * MIB,
    'WWW other': 4 * MIB,
    'Android other': 4 * MIB,
}
CATEGORY_ORDER = ('Lumi art', 'Dex', 'JavaScript', 'WWW other', 'Android other')


def category_for(name):
    if name.startswith(LUMI_PREFIX):
        return 'Lumi art'
    if name.startswith('classes') and name.endswith('.dex'):
        return 'Dex'
    if name.startswith(WWW_PREFIX) and name.endswith('.js'):
        return 'JavaScript'
    if name.startswith(WWW_PREFIX):
        return 'WWW other'
    return 'Android other'


def analyze(apk):
    sizes = {name: 0 for name in CATEGORY_ORDER}
    entries = {name: 0 for name in CATEGORY_ORDER}
    compressed = 0
    with zipfile.ZipFile(apk) as archive:
        for info in archive.infolist():
            category = category_for(info.filename)
            sizes[category] += info.compress_size
            entries[category] += 1
            compressed += info.compress_size
    return sizes, entries, compressed


def build_report(apk, max_bytes=None):
    file_size = os.path.getsize(apk)
    sizes, entries, compressed = analyze(apk)
    violations = []
    lines = [
        'Release size report: %s' % os.path.basename(apk),
        '  APK total: %.1f MiB%s' % (
            file_size / MIB,
            ' / %.1f MiB cap' % (max_bytes / MIB) if max_bytes else '',
        ),
    ]
    for category in CATEGORY_ORDER:
        size = sizes[category]
        budget = CATEGORY_BUDGETS[category]
        if size > budget:
            status = 'OVER by %.1f MiB' % ((size - budget) / MIB)
            violations.append('%s is %.1f MiB, over its %.1f MiB budget'
                              % (category, size / MIB, budget / MIB))
        else:
            status = 'headroom %.1f MiB' % ((budget - size) / MIB)
        lines.append(
            '  %-13s %7.1f MiB / %6.1f MiB  %3d entries  %s'
            % (category, size / MIB, budget / MIB, entries[category], status)
        )
    overhead = file_size - compressed
    lines.append('  %-13s %7.1f MiB  (zip headers and padding)' % ('overhead', overhead / MIB))
    lines.append(
        '  %-13s %7.1f MiB / %6.1f MiB  budgets'
        % ('budgeted', sum(sizes.values()) / MIB, sum(CATEGORY_BUDGETS.values()) / MIB)
    )
    if max_bytes is not None:
        if file_size > max_bytes:
            violations.append('APK total is %.1f MiB, over the %.1f MiB cap'
                              % (file_size / MIB, max_bytes / MIB))
        lines.append('  %-13s %7.1f MiB  remaining under cap' % (
            'headroom', max(0, max_bytes - file_size) / MIB))
    return '\n'.join(lines), violations


def main(argv=None):
    parser = argparse.ArgumentParser(description='Report and enforce release APK size budgets.')
    parser.add_argument('apk')
    parser.add_argument('--max-bytes', type=int)
    parser.add_argument('--report', help='also write the report to this path')
    args = parser.parse_args(argv)

    if not os.path.exists(args.apk):
        print('%s does not exist; cannot report size.' % args.apk, file=sys.stderr)
        return 1
    try:
        report, violations = build_report(args.apk, args.max_bytes)
    except (OSError, zipfile.BadZipFile) as exc:
        print('Cannot inspect %s for size: %s' % (args.apk, exc), file=sys.stderr)
        return 1

    print(report)
    if args.report:
        parent = os.path.dirname(args.report)
        if parent:
            os.makedirs(parent, exist_ok=True)
        with open(args.report, 'w', encoding='utf-8') as handle:
            handle.write(report + '\n')
    if violations:
        print('Refusing to publish: APK size budget exceeded.', file=sys.stderr)
        for violation in violations:
            print('    %s' % violation, file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
