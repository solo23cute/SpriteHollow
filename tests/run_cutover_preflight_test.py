#!/usr/bin/env python
"""Offline checks for the domain cutover preflight.

The preflight itself talks to DNS, TLS and the two live hosts. Those parts need
the real network, so this suite exercises the deterministic rules underneath
them: the source-policy matrix, public-DNS classification, redirect matching and
the staged-build origin check. A missing canonical DNS record should fail the
live run; a wrong switch or a redirect to the wrong host must fail here before a
run can look healthy for the wrong reason.

    python tests/run_cutover_preflight_test.py
"""

import importlib.util
import pathlib
import socket
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
TOOL = ROOT / 'tools' / 'preflight-cutover.py'
CANONICAL = 'https://www.spriteshollowsgames.com'
CANONICAL_HOST = 'www.spriteshollowsgames.com'
PRE_LIVE = 'https://site-b27f08f2cd0f4ae483a884cc28a79d74.freebuff.page'
PRE_LIVE_HOST = 'site-b27f08f2cd0f4ae483a884cc28a79d74.freebuff.page'


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except AttributeError:
        pass

    spec = importlib.util.spec_from_file_location('preflight_cutover', TOOL)
    preflight = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(preflight)

    checks = []

    def add(name, ok, detail=''):
        checks.append((name, bool(ok), str(detail)))

    def state(live=False, worker_live=None, worker_canonical=CANONICAL_HOST,
              worker_switch=True):
        return preflight.SitePolicy(
            canonical=CANONICAL,
            prelive=PRE_LIVE,
            site_live=live,
            worker_canonical=worker_canonical,
            worker_prelive=PRE_LIVE_HOST,
            worker_live=live if worker_live is None else worker_live,
            worker_switch=worker_switch,
        )

    before = preflight.policy_checks(state(), 'before')
    add('a complete pre-cutover policy passes its source checks',
        all(ok for _, ok, _ in before),
        '; '.join(name for name, ok, _ in before if not ok) or '%d checks' % len(before))

    after = preflight.policy_checks(state(live=True), 'after')
    add('a complete post-cutover policy passes its source checks',
        all(ok for _, ok, _ in after),
        '; '.join(name for name, ok, _ in after if not ok) or '%d checks' % len(after))

    mixed = preflight.policy_checks(state(live=True, worker_live=False), 'before')
    add('a mismatched site.json and worker switch fails',
        any(not ok and name == 'site.json and the worker agree on the manual switch'
            for name, ok, _ in mixed),
        '; '.join(name for name, ok, _ in mixed if not ok))

    wrong_phase = preflight.policy_checks(state(live=True), 'before')
    add('the wrong switch state for the phase fails',
        any(not ok and name == 'the manual switch matches the requested phase'
            for name, ok, _ in wrong_phase),
        '; '.join(name for name, ok, _ in wrong_phase if not ok))

    wrong_host = preflight.policy_checks(
        state(worker_canonical='site-b27f08f2cd0f4ae483a884cc28a79d74.freebuff.page'), 'before')
    add('a worker naming another canonical host fails',
        any(not ok and name == 'site.json and the worker use one canonical host'
            for name, ok, _ in wrong_host),
        '; '.join(name for name, ok, _ in wrong_host if not ok))

    missing_switch = preflight.policy_checks(state(worker_switch=False), 'before')
    add('a worker with no manual switch fails',
        any(not ok and name == 'the worker defines the manual CANONICAL_LIVE switch'
            for name, ok, _ in missing_switch),
        '; '.join(name for name, ok, _ in missing_switch if not ok))

    def resolve_private(host, port, type=None):
        return [(socket.AF_INET, socket.SOCK_STREAM, 6, '', ('10.0.0.7', port))]

    def resolve_error(host, port, type=None):
        raise socket.gaierror('nodename nor servname provided')

    # Use a genuinely public address: 198.51.100.0/24 is TEST-NET-2, which is
    # not globally routable and would be rejected by the public-address rule.
    ok, detail = preflight.dns_report(CANONICAL_HOST, resolver=lambda *args, **kwargs: [
        (socket.AF_INET, socket.SOCK_STREAM, 6, '', ('1.1.1.1', 443))])
    add('public DNS addresses pass', ok, detail)

    ok, detail = preflight.dns_report(CANONICAL_HOST, resolver=resolve_private)
    add('private-only DNS addresses fail', not ok, detail)

    ok, detail = preflight.dns_report(CANONICAL_HOST, resolver=resolve_error)
    add('a DNS lookup error fails', not ok, detail)

    add('a redirect to the expected URL passes',
        not preflight.redirect_problem(301, CANONICAL + '/atlas?x=1', 301,
                                       CANONICAL + '/atlas?x=1'),
        preflight.redirect_problem(301, CANONICAL + '/atlas?x=1', 301,
                                   CANONICAL + '/atlas?x=1'))
    add('a redirect to the wrong URL fails',
        bool(preflight.redirect_problem(301, PRE_LIVE + '/atlas', 301, CANONICAL + '/atlas')),
        preflight.redirect_problem(301, PRE_LIVE + '/atlas', 301, CANONICAL + '/atlas'))

    with tempfile.TemporaryDirectory() as directory:
        build = pathlib.Path(directory)
        (build / 'index.html').write_text(
            '<link rel="canonical" href="%s/">' % CANONICAL, encoding='utf-8')
        (build / 'robots.txt').write_text(
            'User-agent: *\nSitemap: %s/sitemap.xml\n' % CANONICAL, encoding='utf-8')
        (build / 'sitemap.xml').write_text(
            '<urlset><url><loc>%s/</loc></url></urlset>' % CANONICAL, encoding='utf-8')
        checks_now = preflight.build_checks(build, CANONICAL, 'canonical')
        add('a staged build naming the expected host passes',
            all(ok for _, ok, _ in checks_now),
            '; '.join(name for name, ok, _ in checks_now if not ok) or '%d checks' % len(checks_now))

    failed = 0
    for name, ok, detail in checks:
        failed += 0 if ok else 1
        print('%s %s%s' % ('PASS' if ok else 'FAIL', name,
                           (' — ' + detail) if detail else ''))
    print('OVERALL: %s' % ('PASS' if failed == 0 else 'FAIL'))
    return 0 if failed == 0 else 1


if __name__ == '__main__':
    sys.exit(main())
