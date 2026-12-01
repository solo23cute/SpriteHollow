#!/usr/bin/env python
"""Guard the gate's own guard list, and the clock its browser suites run on.

A check that gets renamed or deleted still lets its suite report PASS, and the
release summary then silently stops demanding it. This walks REQUIRED_CHECKS and
proves every name still appears in the suite source that owes it, so drift shows
up in seconds instead of after a full twenty-minute run.

It also proves the other direction: a suite whose page reads the animation clock
(``getAnimations``, ``playState``, ``animationend``, ``transitionend``) must pass
``realtime=True``. Under the virtual-time driver the animation clock never
advances, so a 320ms entrance animation sits at frame 0 forever; a wait on it can
only time out, and a check that captures it after the fact reads an animation
that never ran. That trap reached type_egg_family once and was fixed by moving
that suite to the real clock.

    python tests/run_check_registry_test.py
"""

import ast
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GATE = ROOT / 'tools' / 'gate.py'
SUITE_FILE = '{suite}.test.js'
CHECK = 'every required check is still printed by its suite'
CLOCK_CHECK = 'no suite reads the animation clock while the virtual clock is frozen'
# What actually depends on a running timeline, as opposed to reading the
# cascade: an animation's name resolves under virtual time, its progress does not.
CLOCK = re.compile(r'getAnimations\s*\(|\.playState|animationend|transitionend|requestAnimationFrame')
PAGE = re.compile(r"/tests/([\w.-]+\.html)")


def required_checks():
    tree = ast.parse(GATE.read_text(encoding='utf-8', errors='replace'))
    for node in ast.walk(tree):
        targets = getattr(node, 'targets', None) or []
        if any(getattr(target, 'id', '') == 'REQUIRED_CHECKS' for target in targets):
            return ast.literal_eval(node.value)
    return {}


def printed_names(path):
    """The names a suite prints, whether it quotes them with ' or ".

    The old pattern stopped at the first apostrophe, so a check whose copy
    contains one ("the hub's status words...") could not be registered: the
    registry reported a check as missing while the suite printed it. Quoting is
    the author's choice, so both forms count and an escaped quote is unescaped.
    """
    text = path.read_text(encoding='utf-8', errors='replace')
    names = set()
    for match in re.finditer(r"(?:add|check)\(\s*(?:\"([^\"]+)\"|'((?:[^'\\]|\\.)+)')", text):
        raw = match.group(1) if match.group(1) is not None else match.group(2).replace("\\'", "'")
        names.add(raw)
    return names


def page_scripts(runner_text):
    """Every JS file the runner's pages load, by page markup or harness script."""
    scripts = set()
    for page in PAGE.findall(runner_text):
        path = ROOT / 'tests' / page
        if not path.exists():
            continue
        body = path.read_text(encoding='utf-8', errors='replace')
        scripts |= set(re.findall(r"script:\s*'([^']+)'", body))
        scripts |= set(re.findall(r'<script src="/tests/([^"]+)"', body))
    return scripts


def clock_audit():
    """(real-clock suites, virtual clock-readers) over every runner."""
    realclock = 0
    offenders = []
    for runner in sorted((ROOT / 'tests').glob('run_*.py')):
        if runner.name == 'run_page_test.py':
            continue
        text = runner.read_text(encoding='utf-8', errors='replace')
        readers = []
        for script in sorted(page_scripts(text)):
            path = ROOT / 'tests' / script
            if not path.exists():
                continue
            if CLOCK.search(path.read_text(encoding='utf-8', errors='replace')):
                readers.append(script)
        if not readers:
            continue
        if 'realtime=True' in text:
            realclock += 1
        else:
            offenders.append('%s -> %s' % (runner.stem, ', '.join(readers)))
    return realclock, offenders


# Behaviour that turns on today's date: a suite whose assertions depend on any
# of these flakes across midnight, a timezone and a season boundary unless the
# runner pins the day with clock=...
CALENDAR = re.compile(
    r'\b(?:seasonOf|currentWeather|weatherSlot|dayKey|yesterdayKey|weekKey|monthKey'
    r'|activeHoliday|holidayForDate|weeklyEventForDate|vaultCalendar|tierEggFeaturedPool'
    r'|currentMonthlyEggTheme|monthlyEggPool|weekendAdmin\w*|festivalForMonth'
    r'|currentCheckinWindow|careDayKey|observancesForDate|upcomingObservances)\s*\('
)


def calendar_audit():
    """(pinned suites, suites that read the calendar without a pinned day)."""
    pinned = 0
    offenders = []
    for test in sorted((ROOT / 'tests').glob('*.test.js')):
        if not CALENDAR.search(test.read_text(encoding='utf-8', errors='replace')):
            continue
        name = test.stem.replace('.test', '').replace('-', '_')
        runner = ROOT / 'tests' / f'run_{name}_test.py'
        if not runner.is_file():
            offenders.append(f'{test.name}: no runner to pin it')
            continue
        if 'clock=' not in runner.read_text(encoding='utf-8', errors='replace'):
            offenders.append(f'{test.name}: {runner.name} does not pass clock=')
            continue
        pinned += 1
    return pinned, offenders


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except AttributeError:  # pragma: no cover - very old interpreters
        pass

    rows = []

    def add(name, ok, detail=''):
        rows.append((name, bool(ok), str(detail)))

    checks = required_checks()
    failures = []
    total = 0
    for suite, names in sorted(checks.items()):
        # This suite is the registry; it cannot certify its own name.
        if suite == 'check_registry':
            continue
        stem = suite.replace('_', '-')
        sources = [ROOT / 'tests' / SUITE_FILE.format(suite=stem),
                   ROOT / 'tests' / f'run_{suite}_test.py']
        sources = [path for path in sources if path.exists()]
        if not sources:
            failures.append(f'{suite}: no suite source found')
            continue
        found = set()
        for path in sources:
            found |= printed_names(path)
        total += len(names)
        for name in names:
            if name not in found:
                failures.append(f'{suite}: "{name}" is not printed by {sources[0].name}')
    add(CHECK, not failures,
        '\n    '.join(failures) if failures else f'{len(checks)} suites · {total} checks')

    pinned, offenders = calendar_audit()
    add('every calendar-dependent suite pins the clock', not offenders,
        '\n    '.join(offenders) if offenders else f'{pinned} suites on a pinned day')

    realclock, offenders = clock_audit()
    add(CLOCK_CHECK, not offenders,
        '\n    '.join(offenders) if offenders
        else f'{realclock} suites on the real clock, none on virtual time')

    width = max(len(name) for name, _, _ in rows)
    failed = 0
    for name, ok, detail in rows:
        if not ok:
            failed += 1
        print('%s %s  — %s' % ('PASS' if ok else 'FAIL', name.ljust(width), detail))
    print('OVERALL: %s' % ('PASS' if failed == 0 else 'FAIL'))
    return 0 if failed == 0 else 1


if __name__ == '__main__':
    sys.exit(main())
