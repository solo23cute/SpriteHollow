#!/usr/bin/env python
"""The pre-live indexability rule, as a gate matrix.

`tools/check-live-site.py` decides what it should *expect* a host to serve:
the worker's own `/api/version` policy wins, and `site.json`'s `live` switch is
the fallback when that route cannot answer. That fallback is the one that keeps
the platform production host indexable while `www.spritehollowsgame.com` is
still dead - noindexing it would leave the game with nowhere to be found - and
it is invisible in a run against a healthy deploy, because the policy answers
first.

This suite calls `host_should_noindex` directly on the matrix of hosts and
switches, so a regression in the fallback fails the gate instead of waiting for
a pre-live deploy to notice. It covers the production host with and without a
worker policy, over http and in upper case, before and after the live switch;
the preview host; and the canonical host. That is the whole rule, not one
example of it: a future edit cannot quietly make the platform production host
look like just another duplicate again. Pure Python: it imports the tool, calls
the function, and touches no network.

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
CANONICAL_HTTP = 'http://www.spritehollowsgame.com'
CANONICAL_UPPER = 'https://WWW.SPRITEHOLLOWSGAME.COM'
PREVIEW = 'https://site-1e7fbfddc3fe4a85b8c0cdfc33949d55.freebuff.page'
PREVIEW_HTTP = 'http://site-1e7fbfddc3fe4a85b8c0cdfc33949d55.freebuff.page'
PREVIEW_UPPER = 'https://SITE-1E7FBFDDC3FE4A85B8C0CDFC33949D55.FREEBUFF.PAGE'
PRODUCTION = 'https://site-b27f08f2cd0f4ae483a884cc28a79d74.freebuff.page'
PRODUCTION_HTTP = 'http://site-b27f08f2cd0f4ae483a884cc28a79d74.freebuff.page'
PRODUCTION_UPPER = 'https://SITE-B27F08F2CD0F4AE483A884CC28A79D74.FREEBUFF.PAGE'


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

    def decide(policy, graded, prelive=PRODUCTION, site_live=False):
        return live.host_should_noindex(policy, CANONICAL, graded, prelive, site_live)

    def seen(value):
        return 'noindex=%s' % value

    # --- the fallback: site.json decides ------------------------------------
    got = decide({}, PRODUCTION, PRODUCTION, False)
    add('the pre-live platform host stays indexable while the canonical domain is dead',
        got is False, seen(got))

    got = decide({}, PRODUCTION_HTTP, PRODUCTION, False)
    add('the pre-live platform host stays indexable over http',
        got is False, seen(got))

    got = decide({}, PRODUCTION_UPPER, PRODUCTION, False)
    add('the pre-live platform host stays indexable in upper case',
        got is False, seen(got))

    got = decide({}, PRODUCTION, PRODUCTION_UPPER, False)
    add('the pre-live platform host stays indexable when its configured origin is upper case',
        got is False, seen(got))

    got = decide({}, PRODUCTION, PRODUCTION, True)
    add('the same host turns noindex once the canonical domain answers',
        got is True, seen(got))

    got = decide({}, PRODUCTION_HTTP, PRODUCTION, True)
    add('the same host over http turns noindex once the canonical domain answers',
        got is True, seen(got))

    got = decide({}, PRODUCTION_UPPER, PRODUCTION, True)
    add('the same host in upper case turns noindex once the canonical domain answers',
        got is True, seen(got))

    got = decide({}, PREVIEW, PRODUCTION, False)
    add('the preview host is a duplicate before the domain answers',
        got is True, seen(got))

    got = decide({}, PREVIEW, PRODUCTION, True)
    add('the preview host stays a duplicate once the domain answers',
        got is True, seen(got))

    got = decide({}, PREVIEW_HTTP, PRODUCTION, False)
    add('the preview host over http is still a duplicate',
        got is True, seen(got))

    got = decide({}, PREVIEW_UPPER, PRODUCTION, False)
    add('the preview host in upper case is still a duplicate',
        got is True, seen(got))

    got = decide({}, CANONICAL, PRODUCTION, False)
    add('the canonical host is indexable before the domain answers',
        got is False, seen(got))

    got = decide({}, CANONICAL, PRODUCTION, True)
    add('the canonical host itself is indexable',
        got is False, seen(got))

    got = decide({}, CANONICAL_HTTP, PRODUCTION, True)
    add('the canonical host over http is indexable',
        got is False, seen(got))

    got = decide({}, CANONICAL_UPPER, PRODUCTION, False)
    add('the canonical host in upper case is indexable',
        got is False, seen(got))

    got = decide({}, 'https://example.com', PRODUCTION, False)
    add('a host that is neither the pre-live origin nor canonical is a duplicate',
        got is True, seen(got))

    got = decide({}, PRODUCTION, '', False)
    add('an empty site.json treats every non-canonical host as a duplicate',
        got is True, seen(got))

    # --- the policy: the worker outranks the fallback -----------------------
    got = decide({'robots': 'index'}, PRODUCTION, PRODUCTION, False)
    add('the worker reporting index beats a pre-live site.json',
        got is False, seen(got))

    got = decide({'robots': 'index'}, PRODUCTION, PRODUCTION, True)
    add('the worker reporting index beats a site.json that says live',
        got is False, seen(got))

    got = decide({'robots': 'noindex'}, PRODUCTION, PRODUCTION, False)
    add('the worker reporting noindex beats a pre-live site.json',
        got is True, seen(got))

    got = decide({'robots': 'noindex'}, PRODUCTION, PRODUCTION, True)
    add('the worker reporting noindex beats a live site.json',
        got is True, seen(got))

    got = decide({'robots': 'wat'}, PRODUCTION, PRODUCTION, False)
    add('an unrecognised policy value falls back to site.json',
        got is False, seen(got))

    got = decide({'robots': 'wat'}, PRODUCTION, PRODUCTION, True)
    add('an unrecognised policy value turns on the live duplicate',
        got is True, seen(got))

    got = decide({'robots': 'index'}, PREVIEW, PRODUCTION, False)
    add('the worker reporting index keeps the preview host indexable',
        got is False, seen(got))

    got = decide({'robots': 'noindex'}, PREVIEW, PRODUCTION, True)
    add('the worker reporting noindex keeps the preview host noindexed',
        got is True, seen(got))

    got = decide({'robots': 'index'}, CANONICAL, PRODUCTION, False)
    add('the worker reporting index keeps the canonical host indexable',
        got is False, seen(got))

    got = decide({'robots': 'noindex'}, CANONICAL, PRODUCTION, True)
    add('the worker reporting noindex noindexes the canonical host',
        got is True, seen(got))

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
