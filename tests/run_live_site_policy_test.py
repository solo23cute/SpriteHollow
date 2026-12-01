#!/usr/bin/env python
"""The pre-live indexability rule, as a gate matrix.

`tools/check-live-site.py` decides what it should *expect* a host to serve:
the worker's own `/api/version` policy wins, and `site.json`'s `live` switch is
the fallback when that route cannot answer. That fallback is the one that keeps
the platform production host indexable while `www.spriteshollowsgames.com` is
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

CANONICAL = 'https://www.spriteshollowsgames.com'
BOOT_PAGE = '<script src="src/boot/core.min.js?v=abc123"></script>'
BOOT_PAGE_OTHER = '<script src="src/boot/core.min.js?v=def456"></script>'
CANONICAL_HTTP = 'http://www.spriteshollowsgames.com'
CANONICAL_UPPER = 'https://WWW.SPRITESHOLLOWSGAMES.COM'
PREVIEW = 'https://site-1e7fbfddc3fe4a85b8c0cdfc33949d55.freebuff.page'
PREVIEW_HTTP = 'http://site-1e7fbfddc3fe4a85b8c0cdfc33949d55.freebuff.page'
PREVIEW_UPPER = 'https://SITE-1E7FBFDDC3FE4A85B8C0CDFC33949D55.FREEBUFF.PAGE'
PRODUCTION = 'https://site-b27f08f2cd0f4ae483a884cc28a79d74.freebuff.page'
PRODUCTION_HTTP = 'http://site-b27f08f2cd0f4ae483a884cc28a79d74.freebuff.page'
PRODUCTION_UPPER = 'https://SITE-B27F08F2CD0F4AE483A884CC28A79D74.FREEBUFF.PAGE'
ROBOTS_OK = ('User-agent: *\nAllow: /\n\nDisallow: /api/\n\n'
             'Sitemap: %s/sitemap.xml\n' % CANONICAL)
SITEMAP_OK = ('<?xml version="1.0" encoding="UTF-8"?>\n<urlset>\n'
              '  <url><loc>%s/</loc></url>\n  <url><loc>%s/atlas</loc></url>\n'
              '</urlset>\n' % (CANONICAL, CANONICAL))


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
    add('the pre-live platform host turns noindex once the canonical domain answers',
        got is True, seen(got))

    got = decide({}, PRODUCTION_HTTP, PRODUCTION, True)
    add('the pre-live platform host over http turns noindex once the canonical domain answers',
        got is True, seen(got))

    got = decide({}, PRODUCTION_UPPER, PRODUCTION, True)
    add('the pre-live platform host in upper case turns noindex once the canonical domain answers',
        got is True, seen(got))

    before = decide({}, PREVIEW, PRODUCTION, False)
    after = decide({}, PREVIEW, PRODUCTION, True)
    add('the preview host is a duplicate whether or not the canonical domain answers',
        before is True and after is True,
        'before=%s after=%s' % (seen(before), seen(after)))

    got = decide({}, PREVIEW_HTTP, PRODUCTION, False)
    add('the preview host over http is still a duplicate',
        got is True, seen(got))

    got = decide({}, PREVIEW_UPPER, PRODUCTION, False)
    add('the preview host in upper case is still a duplicate',
        got is True, seen(got))

    before = decide({}, CANONICAL, PRODUCTION, False)
    after = decide({}, CANONICAL, PRODUCTION, True)
    add('the canonical host is indexable whether or not the canonical domain answers',
        before is False and after is False,
        'before=%s after=%s' % (seen(before), seen(after)))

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
    add('an empty pre-live origin treats every non-canonical host as a duplicate',
        got is True, seen(got))

    # --- the policy: the worker outranks the fallback -----------------------
    got = decide({'robots': 'index'}, PRODUCTION, PRODUCTION, False)
    add('the worker reporting index outranks a pre-live site.json',
        got is False, seen(got))

    got = decide({'robots': 'index'}, PRODUCTION, PRODUCTION, True)
    add('the worker reporting index outranks a live site.json',
        got is False, seen(got))

    got = decide({'robots': 'noindex'}, PRODUCTION, PRODUCTION, False)
    add('the worker reporting noindex outranks a pre-live site.json',
        got is True, seen(got))

    got = decide({'robots': 'noindex'}, PRODUCTION, PRODUCTION, True)
    add('the worker reporting noindex outranks a live site.json',
        got is True, seen(got))

    got = decide({'robots': 'wat'}, PRODUCTION, PRODUCTION, False)
    add('an unrecognised policy value falls back to a pre-live site.json',
        got is False, seen(got))

    got = decide({'robots': 'wat'}, PRODUCTION, PRODUCTION, True)
    add('an unrecognised policy value follows a live site.json and noindexes the host',
        got is True, seen(got))

    preview = decide({'robots': 'index'}, PREVIEW, PRODUCTION, False)
    canonical = decide({'robots': 'index'}, CANONICAL, PRODUCTION, False)
    add('the worker reporting index outranks the preview and canonical host rules',
        preview is False and canonical is False,
        'preview=%s canonical=%s' % (seen(preview), seen(canonical)))

    preview = decide({'robots': 'noindex'}, PREVIEW, PRODUCTION, True)
    canonical = decide({'robots': 'noindex'}, CANONICAL, PRODUCTION, True)
    add('the worker reporting noindex outranks the preview and canonical host rules',
        preview is True and canonical is True,
        'preview=%s canonical=%s' % (seen(preview), seen(canonical)))

    # --- the boot hash links the document to the build it reports ----------
    got = live.boot_bundle_hash(BOOT_PAGE)
    add('the boot hash check reads the hash the home page requests',
        got == 'abc123', got or 'no hash')

    got = live.boot_hash_agrees(BOOT_PAGE, {'boot': 'abc123'})
    add('a boot hash reported by /api/version matches the page request',
        got is True, 'agrees=%s' % got)

    got = live.boot_hash_agrees(BOOT_PAGE_OTHER, {'boot': 'abc123'})
    add('a boot hash that differs from the page request fails',
        got is False, 'agrees=%s' % got)

    got = live.boot_hash_agrees('<script src="src/boot/core.min.js"></script>', {'boot': 'abc123'})
    add('a page with no boot hash cannot pass the boot check',
        got is False, 'agrees=%s' % got)

    got = live.boot_hash_agrees(BOOT_PAGE, {})
    add('a deploy that reports no boot hash cannot pass the boot check',
        got is False, 'agrees=%s' % got)

    # --- the crawl files describe one host and one URL set ------------------
    got = live.crawl_contract_problems(ROBOTS_OK, SITEMAP_OK, CANONICAL)
    add('a healthy robots and sitemap pair has no crawl-contract problems',
        got == [], ' · '.join(got) or 'clean')

    duplicate = SITEMAP_OK.replace('</urlset>',
                                   '  <url><loc>%s/atlas</loc></url>\n</urlset>' % CANONICAL)
    got = live.crawl_contract_problems(ROBOTS_OK, duplicate, CANONICAL)
    add('a duplicate sitemap URL is refused',
        any('duplicate' in problem for problem in got), ' · '.join(got) or 'not refused')

    foreign = SITEMAP_OK.replace(CANONICAL + '/atlas', 'https://example.com/atlas')
    got = live.crawl_contract_problems(ROBOTS_OK, foreign, CANONICAL)
    add('a sitemap URL on another origin is refused',
        any('another origin' in problem for problem in got), ' · '.join(got) or 'not refused')

    no_api = ROBOTS_OK.replace('Disallow: /api/', 'Disallow: /private/')
    got = live.crawl_contract_problems(no_api, SITEMAP_OK, CANONICAL)
    add('robots has to leave the JSON API out of the crawl',
        any('/api/' in problem for problem in got), ' · '.join(got) or 'not refused')

    no_home = SITEMAP_OK.replace('  <url><loc>%s/</loc></url>\n' % CANONICAL, '')
    got = live.crawl_contract_problems(ROBOTS_OK, no_home, CANONICAL)
    add('a sitemap without the home page is refused',
        any('home page' in problem for problem in got), ' · '.join(got) or 'not refused')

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
