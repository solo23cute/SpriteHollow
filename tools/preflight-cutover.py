#!/usr/bin/env python
"""Check the domain is ready before the manual canonical switch.

    python tools/preflight-cutover.py
    python tools/preflight-cutover.py --phase after
    python tools/preflight-cutover.py --build sites/site-publish --timeout 10

This never edits `site.json` or `sites/worker.js`. Flipping `live` and
`CANONICAL_LIVE` is still a manual change; the preflight makes the things that
can go wrong visible before that change is made.

Before the cutover it checks that:

- the canonical and pre-live hosts both resolve in public DNS;
- both hosts present a currently valid TLS certificate for their name;
- the staged build still names the pre-live host in its canonical, robots and
  sitemap files;
- `site.json` and the worker agree that the manual switch is off;
- the old platform host serves pages directly, upgrades plain HTTP, keeps its
  extensionless page redirect, and reports its pre-live policy;
- the canonical host already answers and reports the canonical policy.

After the manual flip and redeploy, run `--phase after` to check the other side:
the staged build must name the canonical host, old-host page requests must 301
to the canonical host with path and query intact, and `/api` assets must stay on
the old host so health probes and cached scripts are not redirected.

Exit status is 1 when any check fails and 0 when the cutover is ready for the
requested phase. A missing canonical DNS record is a normal pre-cutover failure,
not a reason to skip the remaining checks: the report names every independent
failure it can see.
"""

import argparse
import ipaddress
import json
import pathlib
import re
import socket
import ssl
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import NamedTuple

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import site_crawl  # noqa: E402 - the one reader of site.json's origin switch

DEFAULT_BUILD = ROOT / 'sites' / 'site-publish'
USER_AGENT = 'SpriteHollow-cutover-preflight/1'
MIN_CERT_DAYS = 14
HTML_TYPES = ('text/html', 'application/xhtml+xml')


class SitePolicy(NamedTuple):
    """The source facts the cutover depends on, before any network is touched."""

    canonical: str
    prelive: str
    site_live: bool
    worker_canonical: str
    worker_prelive: str
    worker_live: bool
    worker_switch: bool = False


def host_of(origin):
    """The lower-case hostname of a URL or a bare worker constant."""
    text = (origin or '').strip()
    parsed = urllib.parse.urlsplit(text)
    if parsed.hostname:
        return parsed.hostname.lower()
    # CANONICAL_HOST and PLATFORM_PRODUCTION_HOST are bare hosts in worker.js.
    return text.split('/', 1)[0].split(':', 1)[0].lower()


def bare_https(origin):
    """True for a bare https origin: no path, query or fragment."""
    parts = urllib.parse.urlsplit((origin or '').strip())
    return (parts.scheme == 'https' and bool(parts.hostname)
            and parts.path in ('', '/') and not parts.query and not parts.fragment)


def read_source_policy(root=ROOT):
    """Read site.json and the worker switch without changing either."""
    site = site_crawl.site_state(str(root))
    worker_path = pathlib.Path(root) / 'sites' / 'worker.js'
    worker = worker_path.read_text(encoding='utf-8', errors='replace') if worker_path.is_file() else ''

    def constant(name):
        match = re.search(r"const %s = '([^']*)';" % name, worker)
        return match.group(1).strip() if match else ''

    switch = re.search(r'const CANONICAL_LIVE = (true|false);', worker)
    return SitePolicy(
        canonical=site.canonical,
        prelive=site.prelive,
        site_live=site.live,
        worker_canonical=constant('CANONICAL_HOST'),
        worker_prelive=constant('PLATFORM_PRODUCTION_HOST'),
        worker_live=bool(switch) and switch.group(1) == 'true',
        worker_switch=bool(switch),
    )


def policy_checks(policy, phase):
    """The source-side checks for a before or after cutover run."""
    expected_live = phase == 'after'
    canonical_host = host_of(policy.canonical)
    prelive_host = host_of(policy.prelive)
    return [
        ('site.json names a bare https canonical origin',
         bare_https(policy.canonical), policy.canonical or 'missing'),
        ('site.json names a bare https pre-live origin',
         bare_https(policy.prelive), policy.prelive or 'missing'),
        ('site.json and the worker use one canonical host',
         bool(canonical_host) and canonical_host == host_of(policy.worker_canonical),
         '%s · worker %s' % (canonical_host or 'missing', policy.worker_canonical or 'missing')),
        ('site.json and the worker use one pre-live host',
         bool(prelive_host) and prelive_host == host_of(policy.worker_prelive),
         '%s · worker %s' % (prelive_host or 'missing', policy.worker_prelive or 'missing')),
        ('the worker defines the manual CANONICAL_LIVE switch',
         policy.worker_switch, 'missing' if not policy.worker_switch else 'present'),
        ('site.json and the worker agree on the manual switch',
         policy.site_live == policy.worker_live,
         'site.json=%s · worker=%s' % (policy.site_live, policy.worker_live)),
        ('the manual switch matches the requested phase',
         policy.site_live == expected_live and policy.worker_live == expected_live,
         'site.json=%s · worker=%s · expected=%s' % (
             policy.site_live, policy.worker_live, expected_live)),
        ('the old host is not the canonical host',
         bool(canonical_host) and bool(prelive_host) and canonical_host != prelive_host,
         '%s · %s' % (prelive_host or 'missing', canonical_host or 'missing')),
    ]


def dns_report(host, resolver=socket.getaddrinfo):
    """Return (ok, detail) for one host's public DNS lookup.

    Resolving to only a loopback or private address is not a usable cutover:
    the public hostname would point at a machine no visitor can reach. The
    resolver argument exists so the gate can exercise this rule without DNS.
    """
    try:
        infos = resolver(host, 443, type=socket.SOCK_STREAM)
    except (socket.gaierror, OSError) as error:
        return False, 'did not resolve: %s' % error
    addresses = sorted({str(info[4][0]).split('%', 1)[0]
                        for info in infos if len(info) > 4 and info[4]})
    if not addresses:
        return False, 'returned no addresses'
    public = []
    for address in addresses:
        try:
            if ipaddress.ip_address(address).is_global:
                public.append(address)
        except ValueError:
            continue
    if not public:
        return False, 'resolved only to non-public addresses: %s' % ', '.join(addresses)
    return True, ', '.join(addresses)


def tls_report(host, timeout, min_days=MIN_CERT_DAYS):
    """Verify the certificate and report its expiry and negotiated TLS version."""
    try:
        context = ssl.create_default_context()
        with socket.create_connection((host, 443), timeout=timeout) as raw:
            with context.wrap_socket(raw, server_hostname=host) as tls:
                cert = tls.getpeercert() or {}
                version = tls.version() or 'unknown'
                not_after = cert.get('notAfter')
                expires = ssl.cert_time_to_seconds(not_after) if not_after else 0
    except (ssl.SSLError, OSError, ValueError) as error:
        return False, 'TLS verification failed: %s' % error

    days = (expires - time.time()) / 86400 if expires else 0
    if version not in ('TLSv1.2', 'TLSv1.3'):
        return False, 'negotiated %s, expected TLS 1.2 or newer' % version
    if not expires:
        return False, '%s · certificate has no readable expiry' % version
    if days < min_days:
        return False, '%s · certificate expires in %.0f days (minimum %d)' % (
            version, days, min_days)
    return True, '%s · certificate expires in %.0f days' % (version, days)


class NoRedirect(urllib.request.HTTPRedirectHandler):
    """Keep redirects visible: the caller grades the 3xx, not its destination."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


OPENER = urllib.request.build_opener(NoRedirect())


def fetch(url, timeout, accept='text/html'):
    """One request without following redirects. Returns status, headers, body."""
    request = urllib.request.Request(url, headers={
        'User-Agent': USER_AGENT,
        'Accept': accept,
        'Accept-Encoding': 'identity',
    })
    try:
        with OPENER.open(request, timeout=timeout) as response:
            return (response.status,
                    {name.lower(): value for name, value in response.headers.items()},
                    response.read(), response.geturl())
    except urllib.error.HTTPError as error:
        return (error.code,
                {name.lower(): value for name, value in error.headers.items()},
                error.read(), url)
    except (urllib.error.URLError, OSError) as error:
        return None, {}, str(getattr(error, 'reason', error)), url


def content_type(headers):
    return (headers.get('content-type') or '').split(';')[0].strip().lower()


def redirect_location(base, headers):
    return urllib.parse.urljoin(base, headers.get('location') or '')


def same_url(left, right):
    """Whole-URL equality, tolerating host case and a trailing slash."""
    def parts(url):
        split = urllib.parse.urlsplit((url or '').strip())
        path = split.path or '/'
        if path != '/':
            path = path.rstrip('/')
        return (split.scheme.lower(), split.netloc.lower(), path,
                split.query, split.fragment)

    return bool(left) and bool(right) and parts(left) == parts(right)


def redirect_problem(status, location, expected_status, expected_url):
    """Empty when a response is the expected redirect, otherwise the failure."""
    if status is None:
        return 'request failed: %s' % (location or 'no response')
    if status != expected_status:
        return 'status %s, expected %s' % (status, expected_status)
    if not same_url(location, expected_url):
        return 'went to %s, expected %s' % (location or 'no location', expected_url)
    return ''


def read_text(path):
    try:
        return path.read_text(encoding='utf-8', errors='replace')
    except OSError:
        return ''


def build_checks(build, expected_origin, label):
    """Check the staged crawl files still name the host for this phase."""
    build = pathlib.Path(build)
    index = read_text(build / 'index.html')
    robots = read_text(build / 'robots.txt')
    sitemap = read_text(build / 'sitemap.xml')
    canonical = re.search(r'<link\b[^>]*rel=["\']canonical["\'][^>]*href=["\']([^"\']+)',
                          index, re.I)
    sitemap_line = re.search(r'(?im)^\s*Sitemap:\s*(\S+)\s*$', robots)
    locs = [match.strip() for match in re.findall(r'<loc>\s*(.*?)\s*</loc>', sitemap, re.S)]
    expected_home = expected_origin.rstrip('/') + '/'
    expected_sitemap = expected_home + 'sitemap.xml'
    return [
        ('the staged build names the %s host' % label,
         bool(index) and bool(canonical) and same_url(canonical.group(1), expected_home),
         canonical.group(1) if canonical else 'no rel=canonical'),
        ('the staged robots.txt names the %s sitemap' % label,
         bool(sitemap_line) and same_url(sitemap_line.group(1), expected_sitemap),
         sitemap_line.group(1) if sitemap_line else 'no Sitemap: line'),
        ('the staged sitemap URLs stay on the %s host' % label,
         bool(locs) and all(loc.startswith(expected_home) for loc in locs),
         '%d URLs' % len(locs) if locs else 'no sitemap URLs'),
    ]


def get_policy(origin, timeout):
    """Read the policy the deployment reports, or an error string."""
    status, _, body, _ = fetch(origin.rstrip('/') + '/api/version', timeout,
                               accept='application/json')
    if status != 200:
        return None, 'HTTP %s' % status
    try:
        document = json.loads(body.decode('utf-8', 'replace'))
    except (ValueError, AttributeError) as error:
        return None, 'invalid JSON: %s' % error
    policy = document.get('policy')
    return (policy, '') if isinstance(policy, dict) else (None, 'no policy object')


def policy_mismatches(policy, host, canonical_host, role, robots, canonical_live):
    """The fields a deployed host must report for the cutover state it is in."""
    problems = []
    if (policy or {}).get('host', '').lower() != host:
        problems.append('host=%s' % (policy or {}).get('host', 'missing'))
    if (policy or {}).get('canonicalHost', '').lower() != canonical_host:
        problems.append('canonicalHost=%s' % (policy or {}).get('canonicalHost', 'missing'))
    if (policy or {}).get('role') != role:
        problems.append('role=%s' % (policy or {}).get('role', 'missing'))
    if (policy or {}).get('robots') != robots:
        problems.append('robots=%s' % (policy or {}).get('robots', 'missing'))
    if (policy or {}).get('canonicalLive') is not canonical_live:
        problems.append('canonicalLive=%s' % (policy or {}).get('canonicalLive', 'missing'))
    return problems


def main(argv=None):
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except (AttributeError, ValueError):
        pass

    parser = argparse.ArgumentParser(
        description='Check DNS, TLS, canonical policy and old-host redirects before flipping the domain switch.')
    parser.add_argument('--phase', choices=('before', 'after'), default='before',
                        help='before the manual switch (default) or after it is deployed')
    parser.add_argument('--build', default=str(DEFAULT_BUILD),
                        help='staged hosting build to compare against')
    parser.add_argument('--timeout', type=float, default=10.0,
                        help='per-request and TLS timeout in seconds')
    parser.add_argument('--min-cert-days', type=int, default=MIN_CERT_DAYS,
                        help='minimum days before certificate expiry')
    args = parser.parse_args(argv)

    try:
        policy = read_source_policy(ROOT)
    except (OSError, ValueError) as error:
        print('FAIL could not read site.json or the worker — %s' % error)
        return 1

    checks = []

    def check(name, ok, detail=''):
        checks.append((name, bool(ok), str(detail)))
        print('%s  %s%s' % ('PASS' if ok else 'FAIL', name,
                            (' — ' + detail) if detail else ''))

    canonical_origin = policy.canonical
    prelive_origin = policy.prelive
    canonical_host = host_of(canonical_origin)
    prelive_host = host_of(prelive_origin)
    expected_origin = canonical_origin if args.phase == 'after' else prelive_origin
    expected_label = 'canonical' if args.phase == 'after' else 'pre-live'

    for name, ok, detail in policy_checks(policy, args.phase):
        check(name, ok, detail)
    for name, ok, detail in build_checks(args.build, expected_origin, expected_label):
        check(name, ok, detail)

    # --- DNS -----------------------------------------------------------------
    canonical_dns_ok, canonical_dns = dns_report(canonical_host) if canonical_host else (False, 'no host')
    prelive_dns_ok, prelive_dns = dns_report(prelive_host) if prelive_host else (False, 'no host')
    check('the canonical host resolves in public DNS', canonical_dns_ok, canonical_dns)
    check('the old host resolves in public DNS', prelive_dns_ok, prelive_dns)

    # --- TLS ----------------------------------------------------------------
    if canonical_dns_ok:
        tls_ok, tls_detail = tls_report(canonical_host, args.timeout, args.min_cert_days)
    else:
        tls_ok, tls_detail = False, 'not checked: DNS failed'
    check('the canonical host presents a valid TLS certificate', tls_ok, tls_detail)

    if prelive_dns_ok:
        old_tls_ok, old_tls_detail = tls_report(prelive_host, args.timeout, args.min_cert_days)
    else:
        old_tls_ok, old_tls_detail = False, 'not checked: DNS failed'
    check('the old host presents a valid TLS certificate', old_tls_ok, old_tls_detail)

    # --- canonical host response -------------------------------------------
    canonical_https = 'https://' + canonical_host + '/'
    if canonical_dns_ok:
        status, headers, body, _ = fetch(canonical_https, args.timeout)
        problem = ''
        if status != 200:
            problem = 'HTTP %s' % status
        elif content_type(headers) not in HTML_TYPES:
            problem = 'served as %s' % (content_type(headers) or 'no content-type')
    else:
        status, headers, problem = None, {}, 'not checked: DNS failed'
    check('the canonical host answers over HTTPS', not problem,
          problem or '%s %s' % (status, content_type(headers) if status else ''))

    if canonical_dns_ok:
        status, headers, _, _ = fetch('http://' + canonical_host + '/', args.timeout)
        problem = redirect_problem(status, redirect_location('http://' + canonical_host + '/', headers),
                                   301, canonical_https)
    else:
        problem = 'not checked: DNS failed'
    check('the canonical host upgrades plain HTTP to HTTPS', not problem, problem)

    # --- old-host redirects -------------------------------------------------
    old_http = 'http://' + prelive_host + '/atlas?from=cutover'
    if prelive_dns_ok:
        status, headers, _, _ = fetch(old_http, args.timeout)
        problem = redirect_problem(status, redirect_location(old_http, headers), 301,
                                   'https://' + prelive_host + '/atlas?from=cutover')
    else:
        problem = 'not checked: DNS failed'
    check('the old host upgrades plain HTTP to HTTPS', not problem, problem)

    old_page = 'https://' + prelive_host + '/'
    if prelive_dns_ok:
        status, headers, _, _ = fetch(old_page, args.timeout)
        if args.phase == 'before':
            problem = '' if status == 200 and content_type(headers) in HTML_TYPES else (
                'HTTP %s %s' % (status, content_type(headers) or 'no content-type'))
        else:
            problem = redirect_problem(status, redirect_location(old_page, headers), 301,
                                       'https://' + canonical_host + '/')
    else:
        problem = 'not checked: DNS failed'
    if args.phase == 'before':
        check('the old host serves pages directly before cutover', not problem, problem)
    else:
        check('the old host redirects pages to the canonical host', not problem, problem)

    if args.phase == 'after':
        old_deep = 'https://' + prelive_host + '/atlas?from=cutover'
        if prelive_dns_ok:
            status, headers, _, _ = fetch(old_deep, args.timeout)
            problem = redirect_problem(status, redirect_location(old_deep, headers), 301,
                                       'https://' + canonical_host + '/atlas?from=cutover')
        else:
            problem = 'not checked: DNS failed'
        check('the old host preserves path and query when redirecting', not problem, problem)

        old_api = 'https://' + prelive_host + '/api/version'
        if prelive_dns_ok:
            status, headers, _, _ = fetch(old_api, args.timeout, accept='application/json')
            problem = '' if status == 200 else 'HTTP %s' % status
        else:
            problem = 'not checked: DNS failed'
        check('the old host leaves /api on the old host', not problem, problem)
    else:
        old_file = 'https://' + prelive_host + '/atlas.html'
        if prelive_dns_ok:
            status, headers, _, _ = fetch(old_file, args.timeout)
            problem = redirect_problem(status, redirect_location(old_file, headers), 308,
                                       'https://' + prelive_host + '/atlas')
        else:
            problem = 'not checked: DNS failed'
        check('the old host keeps its extensionless page redirect', not problem, problem)

        old_api = 'https://' + prelive_host + '/api/version'
        if prelive_dns_ok:
            status, headers, _, _ = fetch(old_api, args.timeout, accept='application/json')
            problem = '' if status == 200 else 'HTTP %s' % status
        else:
            problem = 'not checked: DNS failed'
        check('the old host leaves /api on the old host', not problem, problem)

    # --- deployed host policies ---------------------------------------------
    for label, host, policy_label, role, robots, live in (
        ('the old host', prelive_host,
         'live duplicate' if args.phase == 'after' else 'pre-live',
         'duplicate' if args.phase == 'after' else 'production',
         'noindex' if args.phase == 'after' else 'index', args.phase == 'after'),
        ('the canonical host', canonical_host,
         'live canonical' if args.phase == 'after' else 'canonical',
         'canonical', 'index', args.phase == 'after'),
    ):
        if not host:
            check('%s reports the %s policy' % (label, policy_label), False, 'no host')
            continue
        if (label == 'the old host' and not prelive_dns_ok) or (label == 'the canonical host' and not canonical_dns_ok):
            check('%s reports the %s policy' % (label, policy_label), False, 'not checked: DNS failed')
            continue
        deployed, error = get_policy('https://' + host, args.timeout)
        problems = policy_mismatches(deployed, host, canonical_host, role, robots, live)
        check('%s reports the %s policy' % (label, policy_label), not problems,
              '; '.join(problems) or 'role=%s robots=%s canonicalLive=%s' % (role, robots, live))

    failures = sum(1 for _, ok, _ in checks if not ok)
    print('\n%d of %d checks passed · %s phase' % (len(checks) - failures, len(checks), args.phase))
    if failures:
        print('failed: ' + '; '.join(name for name, ok, _ in checks if not ok))
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
