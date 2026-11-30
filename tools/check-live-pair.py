#!/usr/bin/env python
"""Compare both deployed environments and grade each one against the build.

    python tools/check-live-pair.py PREVIEW PRODUCTION
    python tools/check-live-pair.py --build sites/site-publish PREVIEW PRODUCTION

The SEO audit grades one host against the local tree, which is enough to catch a
stale page but not a pair that has drifted apart: preview can be a publish behind
production while both answer 200. This reads the same `/api/version` metadata the
worker serves, compares the two environments with each other and with
`sites/site-publish/build.json`, then runs the full `check-live-site.py` audit
against both hosts. It exits non-zero when the hosts disagree, when either one
trails the staged build, or when either site audit fails.

Use `--no-site-audit` for a quick metadata-only comparison. For a single host,
`verify-deploy.py` remains the shell, asset and search proof.

Exit status is the number of failed checks; the shell caps it at 255.
"""

import argparse
import json
import os
import pathlib
import subprocess
import sys
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
DEFAULT_BUILD = ROOT / 'sites' / 'site-publish'
SITE_AUDIT = ROOT / 'tools' / 'check-live-site.py'
KEYS = ('stamp', 'boot', 'manifest')
LABELS = {'stamp': 'stamp', 'boot': 'boot bundle', 'manifest': 'file manifest'}


def fetch(origin, timeout):
    url = origin.rstrip('/') + '/api/version'
    request = urllib.request.Request(url, headers={'User-Agent': 'SpriteHollow-live-pair/1'})
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            body = response.read()
            return response.status, json.loads(body.decode('utf-8', 'replace'))
    except (urllib.error.URLError, OSError, ValueError) as error:
        return None, str(error)


def run_site_audit(origin, build, timeout, runner=subprocess.run):
    """Run check-live-site.py for one host and return its failed-check count.

    The audit exits 1 for any drift, so its FAIL lines are counted instead of
    its status: one stale page must not read as a single generic failure. A
    crash with no FAIL line still counts as one failure.
    """
    print(f'\n== live-site audit: {origin} ==', flush=True)
    argv = [sys.executable, str(SITE_AUDIT), origin, '--build', str(build),
            '--timeout', str(timeout)]
    try:
        proc = runner(argv, cwd=str(ROOT), capture_output=True, text=True,
                      encoding='utf-8', errors='replace',
                      env=dict(os.environ, PYTHONIOENCODING='utf-8'))
    except OSError as error:
        print(f'FAIL live-site audit could not start — {error}')
        return 1
    if proc.stdout:
        print(proc.stdout, end='', flush=True)
    if proc.stderr:
        print(proc.stderr, end='', file=sys.stderr, flush=True)
    failures = sum(1 for line in (proc.stdout or '').splitlines()
                   if line.lstrip().startswith('FAIL'))
    if proc.returncode and not failures:
        failures = 1
    return failures


def main(argv=None):
    parser = argparse.ArgumentParser(description='Compare and audit preview and production deployments.')
    parser.add_argument('preview', help='preview origin')
    parser.add_argument('production', help='production origin')
    parser.add_argument('--build', default=str(DEFAULT_BUILD),
                        help='staged hosting build to compare against')
    parser.add_argument('--timeout', type=float, default=30.0, help='per-request timeout')
    parser.add_argument('--no-site-audit', action='store_true',
                        help='compare build metadata only; skip check-live-site.py for both hosts')
    args = parser.parse_args(argv)

    checks = []

    def check(name, ok, detail=''):
        checks.append((name, bool(ok), str(detail)))

    build = pathlib.Path(args.build).resolve()
    try:
        local = json.loads((build / 'build.json').read_text(encoding='utf-8'))
    except (OSError, ValueError) as error:
        print(f'FAIL the staged build has readable build.json — {error}')
        return 1

    live = {}
    for label, origin in (('preview', args.preview), ('production', args.production)):
        status, result = fetch(origin, args.timeout)
        check(f'the {label} build metadata answers',
              status == 200 and isinstance(result, dict) and result.get('ok') is True,
              f'{status} {result if status != 200 else "ok"}')
        if status == 200 and isinstance(result, dict):
            live[label] = result
        for key in KEYS:
            check(f'the {label} reports its {LABELS[key]}',
                  bool(result.get(key)) if isinstance(result, dict) else False,
                  result.get(key) if isinstance(result, dict) else 'no metadata')

    if len(live) == 2:
        for key in KEYS:
            check(f'preview and production agree on the {LABELS[key]}',
                  bool(live['preview'].get(key))
                  and live['preview'].get(key) == live['production'].get(key),
                  f"{live['preview'].get(key)} · {live['production'].get(key)}")

    for label, result in live.items():
        for key in KEYS:
            check(f'the {label} matches the staged {LABELS[key]}',
                  bool(local.get(key)) and result.get(key) == local.get(key),
                  f"{result.get(key)} · staged {local.get(key)}")

    width = max(len(name) for name, _, _ in checks)
    failed = 0
    for name, ok, detail in checks:
        failed += 0 if ok else 1
        print(f"{'PASS' if ok else 'FAIL'} {name.ljust(width)}"
              + (f'  — {detail}' if detail else ''))

    audits = []
    if not args.no_site_audit:
        for label, origin in (('preview', args.preview), ('production', args.production)):
            audit_failed = run_site_audit(origin, build, args.timeout)
            audits.append((label, audit_failed))
            failed += audit_failed

    audit_note = (' · ' + ', '.join(f'{label} audit {count} failed' for label, count in audits)
                  if audits else ' · site audits skipped')
    print(f'\nOVERALL: {"PASS" if failed == 0 else "FAIL"} '
          f'({len(checks)} metadata checks{audit_note})')
    return failed


if __name__ == '__main__':
    sys.exit(main())
