#!/usr/bin/env python
"""Prove a deploy: what it serves, then what a crawler sees.

    python tools/verify-deploy.py https://site-b27f08f2cd0f4ae483a884cc28a79d74.freebuff.page
    python tools/verify-deploy.py PREVIEW PRODUCTION

With one origin, runs the two checks that already exist and reads one verdict:
`check-deploy.py` (boot bundle types, service-worker stamp, file manifest,
precached shell, manifest icons, health) and `check-live-site.py` (canonical,
share card, sitemap, noindex on a host that is not the canonical one).

With two origins, runs the paired deployment check: `check-live-pair.py`
compares the preview and production stamps, boot bundles, file manifests and
staged build, then runs `check-live-site.py` against both hosts. This is the
post-deploy proof that neither environment silently trails the other.

The local build's stamp and tree come from `sites/site-publish/build.json`, so
a run names the half-published tree instead of a hand-picked flag, and a
deploy that stopped midway is caught here rather than by a player.

Exit status is the number of checks that failed across both, capped at 255 by
the shell.
"""

import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOLS = os.path.join(ROOT, 'tools')
BUILD = os.path.join(ROOT, 'sites', 'site-publish')
PAIR = os.path.join(TOOLS, 'check-live-pair.py')


def run(argv):
    """Run one check, echo its report, and return how many checks it failed.

    Counting its FAIL lines rather than trusting its exit status: check-live-site
    exits 1 for any drift, so adding the two statuses would report five failures
    as one. A crash or usage error prints no FAIL line, so it still counts as one
    failure rather than passing silently.

    `argv` is accepted as a list or a single command, so a caller cannot hand a
    slice to the label the way a bare string call used to; the child is asked for
    UTF-8 because its report carries non-ASCII dashes.
    """
    argv = [argv] if isinstance(argv, str) else list(argv)
    print('$ %s' % ' '.join([os.path.basename(str(argv[0]))] + [str(part) for part in argv[1:]]), flush=True)
    proc = subprocess.run([sys.executable] + [str(part) for part in argv], cwd=ROOT, capture_output=True,
                          text=True, encoding='utf-8', errors='replace',
                          env=dict(os.environ, PYTHONIOENCODING='utf-8'))
    if proc.stdout:
        print(proc.stdout, end='', flush=True)
    if proc.stderr:
        print(proc.stderr, end='', file=sys.stderr, flush=True)
    failures = sum(1 for line in proc.stdout.splitlines() if line.lstrip().startswith('FAIL'))
    if proc.returncode and not failures:
        failures = 1
    return failures


def main(argv=None):
    # A Windows console defaults to cp1252, which cannot encode the checkers'
    # em dashes; without this the report crashes while being echoed.
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding='utf-8', errors='replace')
        except (AttributeError, ValueError):
            pass

    argv = sys.argv[1:] if argv is None else argv
    if len(argv) not in (1, 2) or not all(arg.startswith('https://') for arg in argv):
        return sys.exit('usage: python tools/verify-deploy.py https://<origin> '
                        'OR https://<preview> https://<production>')

    if len(argv) == 2:
        preview, production = (arg.rstrip('/') for arg in argv)
        print('\n== paired environments ==')
        failed = run([PAIR, preview, production, '--build', BUILD])
        print('\nOVERALL: %s (%d failed)' % ('PASS' if not failed else 'FAIL', failed))
        return min(failed, 255)

    origin = argv[0].rstrip('/')

    stamp = None
    try:
        with open(os.path.join(BUILD, 'build.json'), encoding='utf-8') as handle:
            stamp = json.load(handle).get('stamp')
    except (OSError, ValueError):
        print('note: no sites/site-publish/build.json; the build identity is not compared')

    deploy = [os.path.join(TOOLS, 'check-deploy.py'), origin]
    if stamp:
        deploy += ['--stamp', stamp]

    failed = 0
    print('\n== build this origin serves ==')
    failed += run(deploy)
    print('\n== search story ==')
    failed += run([os.path.join(TOOLS, 'check-live-site.py'), origin, '--build', BUILD])
    print('\nOVERALL: %s (%d failed)' % ('PASS' if not failed else 'FAIL', failed))
    # An exit status is one byte: a run with more failures than that still exits
    # non-zero, which is all a caller can act on.
    return min(failed, 255)


if __name__ == '__main__':
    sys.exit(main())
