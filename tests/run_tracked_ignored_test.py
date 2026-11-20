#!/usr/bin/env python
"""Fail when a tracked file also matches a `.gitignore` rule.

This is intentionally a single Git query over the repository's own
`.gitignore` files, so a developer's global excludes cannot change the result.
It catches generated artifacts that were committed and later covered by an
ignore rule, without maintaining an allowlist: shipped runtime bundles, the
Gradle wrapper and signing assets are not ignored, so they are unaffected.

    python tests/run_tracked_ignored_test.py
"""

from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]


def main():
    proc = subprocess.run(
        ['git', 'ls-files', '-ci', '--exclude-per-directory=.gitignore', '-z'],
        cwd=ROOT,
        capture_output=True,
        check=False,
    )
    if proc.returncode != 0:
        detail = proc.stderr.decode('utf-8', 'replace').strip()
        print(f'FAIL could not inspect tracked files: {detail}', file=sys.stderr)
        return 2

    paths = [path for path in proc.stdout.decode('utf-8', 'replace').split('\0') if path]
    if not paths:
        print('PASS no tracked files match .gitignore')
        return 0

    print('FAIL tracked files also match .gitignore:', file=sys.stderr)
    for path in paths:
        print(f'  {path}', file=sys.stderr)
    print('Remove them from the index or add a deliberate .gitignore negation.', file=sys.stderr)
    return 1


if __name__ == '__main__':
    sys.exit(main())
