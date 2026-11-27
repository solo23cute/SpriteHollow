#!/usr/bin/env python
"""The pre-live indexability rule, as a matrix.

`tools/check-live-site.py` decides what it should *expect* a host to serve:
the worker's own `/api/version` policy wins, and `site.json`'s `live` switch is
the fallback when that route cannot answer. That fallback is the one that keeps
the platform production host indexable while `www.spritehollowsgame.com` is
still dead - noindexing it would leave the game with nowhere to be found - and
it is invisible in a run against a healthy deploy, because the policy answers
first.

This suite calls `host_should_noindex` directly on the matrix of hosts and
switches, so a regression in the fallback fails the gate instead of waiting for
a pre-live deploy to notice. Pure Python: it imports the tool, calls the
function, and touches no network.

Each check's name is written as a literal `add('...')` call because
`check_registry` reads the source for exactly that shape.

    python tests/run_live_site_policy_test.py
"""

import importlib.util
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
TOOL = ROOT / 'tools' / 'check-live-site.py'

CANONICAL = 'https://www.spritehollowsgame.com'
PREVIEW = 'https://site-1e7fbfddc3fe4a85b8c0cdfc33949d55.freebuff.page'
PRODUCTION = 'https://site-b27f08f2cd0f4ae483a884cc28a79d74.freebuff.page'


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except AttributeError:  # pragma: no cover - very old interpreters
        pass

    checks = []

    def add(name, ok, detail=''):
        checks.append((name, bool(ok), str(detail)))

    spec = importlib.util.spec_from_file_location('check_live_site', TOOL)
    live = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(live)

    def decide(policy, graded, prelive, live_domain):
        return live.host_should_noindex(policy, CANONICAL, graded, prelive, live_domain)

    def seen(value):
        return 'noindex=%s' % value

    # --- the fallback: site.json decides ------------------------------------
    got = decide({}, PRODUCTION, PRODUCTION, False)
    add('the pre-live platform host stays indexable while the canonical domain is dead',
        got is False, seen(got))

    got = decide({}, PRODUCTION, PRODUCTION, True)
    add('the same host turns noindex once the canonical domain answers',
        got is True, seen(got))

    got = decide({}, PREVIEW, PRODUCTION, False)
    add('the preview host is a duplicate before the domain answers',
        got is True, seen(got))

    got = decide({}, CANONICAL, PRODUCTION, True)
    add('the canonical host itself is indexable',
        got is False, seen(got))

    got = decide({}, 'https://example.com', PRODUCTION, False)
    add('a host that is neither the pre-live origin nor canonical is a duplicate',
        got is True, seen(got))

    got = decide({}, PRODUCTION, '', False)
    add('an empty site.json treats every non-canonical host as a duplicate',
        got is True, seen(got))

    # --- the policy: the worker outranks the fallback -----------------------
    got = decide({'robots': 'index'}, PRODUCTION, PRODUCTION, True)
    add('the worker reporting index beats a site.json that says live',
        got is False, seen(got))

    got = decide({'robots': 'noindex'}, PRODUCTION, PRODUCTION, False)
    add('the worker reporting noindex beats a pre-live site.json',
        got is True, seen(got))

    got = decide({'robots': 'wat'}, PRODUCTION, PRODUCTION, False)
    add('an unrecognised policy value falls back to site.json',
        got is False, seen(got))

    # No column padding: check_registry reads the name from `PASS <name>` up to
    # the two spaces before the detail.
    failed = 0
    for name, ok, detail in checks:
        failed += 0 if ok else 1
        print('%s %s%s' % ('PASS' if ok else 'FAIL', name,
                           ('  — ' + detail) if detail else ''))
    print('OVERALL: %s' % ('PASS' if failed == 0 else 'FAIL'))
    return 0 if failed == 0 else 1


if __name__ == '__main__':
    sys.exit(main())
