#!/usr/bin/env python
"""Guard the gate's own guard list.

A check that gets renamed or deleted still lets its suite report PASS, and the
release summary then silently stops demanding it. This walks REQUIRED_CHECKS and
proves every name still appears in the suite source that owes it, so drift shows
up in seconds instead of after a full twenty-minute run.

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


def required_checks():
    tree = ast.parse(GATE.read_text(encoding='utf-8', errors='replace'))
    for node in ast.walk(tree):
        targets = getattr(node, 'targets', None) or []
        if any(getattr(target, 'id', '') == 'REQUIRED_CHECKS' for target in targets):
            return ast.literal_eval(node.value)
    return {}


def printed_names(path):
    text = path.read_text(encoding='utf-8', errors='replace')
    return set(re.findall(r"(?:add|check)\(\s*'([^']+)'", text))


def main():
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
    if failures:
        for line in failures:
            print(f'FAIL {CHECK} - {line}')
        print('OVERALL: FAIL')
        return 1
    suites = len(checks)
    print(f'PASS {CHECK} - {suites} suites · {total} checks')
    print('OVERALL: PASS')
    return 0


if __name__ == '__main__':
    sys.exit(main())
