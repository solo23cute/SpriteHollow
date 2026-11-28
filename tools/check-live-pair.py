#!/usr/bin/env python
"""Compare the two deployed environments with the build that is staged.

    python tools/check-live-pair.py PREVIEW PRODUCTION
    python tools/check-live-pair.py --build sites/site-publish PREVIEW PRODUCTION

The SEO audit grades one host against the local tree, which is enough to catch a
stale page but not a pair that has drifted apart: preview can be a publish behind
production while both answer 200. This reads the same `/api/version` metadata the
worker serves, compares the two environments with each other and with
`sites/site-publish/build.json`, and exits non-zero when any of the three
disagree. It is intentionally lightweight; use `check-deploy.py` for a full
shell, asset and worker smoke test.

Exit status is the number of failed checks.
"""

import argparse
import json
import pathlib
import sys
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
DEFAULT_BUILD = ROOT / 'sites' / 'site-publish'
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


def main():
    parser = argparse.ArgumentParser(description='Compare preview and production build metadata.')
    parser.add_argument('preview', help='preview origin')
    parser.add_argument('production', help='production origin')
    parser.add_argument('--build', default=str(DEFAULT_BUILD),
                        help='staged hosting build to compare against')
    parser.add_argument('--timeout', type=float, default=30.0, help='per-request timeout')
    args = parser.parse_args()

    checks = []

    def check(name, ok, detail=''):
        checks.append((name, bool(ok), str(detail)))

    build = pathlib.Path(args.build)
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
    print(f'OVERALL: {"PASS" if failed == 0 else "FAIL"} ({len(checks)} checks)')
    return failed


if __name__ == '__main__':
    sys.exit(main())
