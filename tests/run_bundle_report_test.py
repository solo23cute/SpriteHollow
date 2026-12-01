#!/usr/bin/env python
"""The boot payload has a budget, and the manifest has to describe it honestly.

tools/boot-bundle.json records five bundles and 313 source modules; tools/bundle-report.py
turns that into a size table, a gzipped total and a budget verdict. These checks
keep the two in agreement (the manifest never claims a size the file does not
have), keep the cold-start payload inside its budget, and prove the budget guard
actually fails when the payload is over - a guard that cannot fail is decoration.

    python tests/run_bundle_report_test.py
    python tools/gate.py --only bundle_report
"""

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))

import importlib.util

spec = importlib.util.spec_from_file_location('bundle_report', ROOT / 'tools/bundle-report.py')
bundle_report = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bundle_report)

checks = []


def check(name, ok, detail=''):
    checks.append((name, bool(ok), str(detail or '')))


def run(*args):
    proc = subprocess.run([sys.executable, str(ROOT / 'tools/bundle-report.py'), *args],
                          cwd=str(ROOT), capture_output=True, text=True, encoding='utf-8', errors='replace')
    return proc.returncode, (proc.stdout or '') + (proc.stderr or '')


def main():
    rows = bundle_report.bundles()
    manifest = bundle_report.load()
    check('the manifest describes every bundle on disk',
          len(rows) == len(manifest['bundles']) and all(path.stat().st_size > 0 for _n, path, _r, _a, _g in
                                                        [(n, ROOT / p, r, a, g) for n, p, r, a, g in rows]),
          '%d bundles' % len(rows))

    stale = [name for name, _p, recorded, actual, _g in rows if recorded != actual]
    check('every recorded bundle size matches its file', not stale, ', '.join(stale) or 'all sizes current')

    code, out = run()
    check('the report runs inside its default budget', code == 0,
          [line for line in out.splitlines() if line.startswith('payload gzip')][0] if 'payload gzip' in out else out[:120])

    total = bundle_report.payload_gzip()
    check('the cold-start payload stays under 2 MiB gzipped', total < 2 * 1024 * 1024, '%d bytes' % total)

    code, out = run('--budget', '1')
    check('an over-budget payload fails the guard', code == 1 and 'OVER BUDGET' in out, 'exit %d' % code)

    top = bundle_report.modules(5)
    check('the report ranks the heaviest modules',
          len(top) == 5 and all(size > 0 for _path, size in top)
          and list(top) == sorted(top, key=lambda row: row[1], reverse=True),
          'largest %d bytes (%s)' % (top[0][1], top[0][0]) if top else 'no modules')

    page = (ROOT / 'index.html').read_text(encoding='utf-8')
    unlisted = [entry['path'] for entry in manifest['bundles'].values() if entry['path'].split('/')[-1] not in page]
    check('the page loads exactly the bundles the manifest lists', not unlisted, ', '.join(unlisted))

    width = max(len(name) for name, _, _ in checks) + 2
    failures = 0
    for name, ok, detail in checks:
        if not ok:
            failures += 1
        print('%s %s%s' % ('PASS' if ok else 'FAIL', name.ljust(width), ('  - ' + detail) if detail else ''))
    print('OVERALL: %s (%d checks)' % ('FAIL' if failures else 'PASS', len(checks)))
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
