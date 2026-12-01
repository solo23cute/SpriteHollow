#!/usr/bin/env python
"""The hosted tree has a hard upload cap, and weight is the player's cost.

Every deploy now carries a 1.52 MiB boot bundle and a handful of art; the
upload limit is 10 MiB and the build budget is 9.3 MiB. A stray `--title` art
pass or an accidentally included kit sheet would be caught by the build, but a
slow drift of a few hundred KiB per release would not. This suite pins the
ceiling where a human can see it, and checks the build stamp the origin reports.

The boot ceiling moved from 1.45 to 1.55 MiB with the long-game, keeper and
species-family data now needed before the shell mounts. The batch after that
added about 195 KiB of gzipped boot data, so the repeated fields in that data
now derive from the fields beside them: each rarity row stores only its name,
colour and stops and builds its glow, gradient, shell name, blurb and wiki band,
and each puffle row builds its element, tier, stars, label and short name. That
keeps the same 1.55 MiB drift guard with the current feature set rather than
raising it or hiding growth in the art budget.

    python tests/run_hosting_budget_test.py
"""

import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLISH = os.path.join(ROOT, 'sites', 'site-publish')
BOOT = os.path.join(PUBLISH, 'src', 'boot', 'core.min.js.gz')

LIMIT = 10 * 1024 * 1024
# Room under the 10 MiB deploy cap for one more art pass without editing this.
TREE_BUDGET = int(9.3 * 1024 * 1024)
BOOT_BUDGET = int(1.55 * 1024 * 1024)
FILE_BUDGET = 900
FILE_LIMIT = 9 * 1024 * 1024


def walk(root):
    for directory, _, names in os.walk(root):
        for name in names:
            full = os.path.join(directory, name)
            yield os.path.relpath(full, root).replace(os.sep, '/'), os.path.getsize(full)


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except AttributeError:  # pragma: no cover - very old interpreters
        pass

    checks = []

    def add(name, ok, detail=''):
        checks.append((name, bool(ok), str(detail)))

    if not os.path.isdir(PUBLISH):
        add('the hosting build is staged', False, 'run python sites/build-sites.py')
        return report(checks)

    files = dict(walk(PUBLISH))
    total = sum(files.values())
    add('the hosting build is staged', bool(files), '%d files' % len(files))
    add('the hosted tree fits the deploy budget', total <= TREE_BUDGET,
        '%.2f MiB of %.2f MiB (cap %.1f MiB)' % (total / 1048576.0, TREE_BUDGET / 1048576.0, LIMIT / 1048576.0))
    add('the hosted tree stays inside the file count', len(files) <= FILE_BUDGET,
        '%d files of %d' % (len(files), FILE_BUDGET))
    oversized = [name for name, size in files.items() if size > FILE_LIMIT]
    add('no single file is near the 10 MiB upload cap', not oversized,
        ', '.join(oversized[:4]) if oversized else 'largest %.2f MiB' % (max(files.values()) / 1048576.0))

    boot = files.get('src/boot/core.min.js.gz', 0)
    add('the boot bundle stays inside its weight budget', 0 < boot <= BOOT_BUDGET,
        '%.2f MiB of %.2f MiB · %s B headroom' % (
            boot / 1048576.0, BOOT_BUDGET / 1048576.0, format(BOOT_BUDGET - boot, ',')))

    info = {}
    path = os.path.join(PUBLISH, 'build.json')
    if os.path.isfile(path):
        try:
            info = json.load(open(path, encoding='utf-8'))
        except ValueError:
            info = {}
    add('the build ships the stamp the origin reports',
        bool(info.get('stamp')) and bool(info.get('boot')) and bool(info.get('version')),
        '%s · %s · %s' % (info.get('version'), info.get('stamp'), info.get('boot')))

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
