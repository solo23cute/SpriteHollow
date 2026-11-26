#!/usr/bin/env python
"""Smoke-check a deployed Sprite Hollow origin.

    python tools/check-deploy.py https://site-xxxx.freebuff.page
    python tools/check-deploy.py https://site-xxxx.freebuff.page --stamp d2d6b3186593

The failures this catches are the ones that have actually shipped before: a boot
bundle delivered as gzip bytes typed as JavaScript (the browser refuses to parse
it, so the game never boots), a `sw.js` the edge caches so updates never land, a
service worker precaching a file the build stopped shipping, and a manifest
whose icons 404.

Exit status is the number of failed checks.
"""

import argparse
import hashlib
import json
import os
import re
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

TIMEOUT = 30
# Name resolution on some Windows hosts is slow enough that a serial sweep of
# the shell takes minutes; the probes are independent, so run them together.
POOL = 8
BOOT = '/src/boot/core.min.js'


def get(url, accept=None):
    request = urllib.request.Request(url, headers={
        'Accept-Encoding': 'identity',
        'User-Agent': 'sprite-hollow-deploy-check',
        **({'Accept': accept} if accept else {}),
    })
    with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
        # Header names arrive in whatever case the origin sent them; compare on
        # a lowercased map or a worker that sends lowercase names reads as absent.
        return response.status, {name.lower(): value for name, value in response.headers.items()}, response.read()


def check(checks, name, ok, detail=''):
    checks.append((name, bool(ok), str(detail)))


def main():
    parser = argparse.ArgumentParser(description='Smoke-check a deployed origin.')
    parser.add_argument('origin')
    parser.add_argument('--stamp', help='expected CACHE_VERSION (the local publish build)')
    args = parser.parse_args()
    origin = args.origin.rstrip('/')
    checks = []

    try:
        status, doc_headers, body = get(origin + '/')
        html = body.decode('utf-8', 'replace')
    except (urllib.error.URLError, OSError) as error:
        print('FAIL could not reach %s — %s' % (origin, error))
        return 1

    check(checks, 'the document answers as HTML',
          status == 200 and 'text/html' in doc_headers.get('content-type', ''),
          '%s %s' % (status, doc_headers.get('content-type')))

    found = re.search(r'src/boot/core\.min\.js\?v=([0-9a-f]+)', html)
    check(checks, 'the document names a content-hashed boot bundle', bool(found),
          ('?v=' + found.group(1)) if found else 'no boot tag')
    if not found:
        report(checks)
        return sum(1 for _, ok, _ in checks if not ok)

    boot_url = '%s%s?v=%s' % (origin, BOOT, found.group(1))
    try:
        status, headers, boot = get(boot_url)
    except (urllib.error.URLError, OSError) as error:
        check(checks, 'the boot bundle answers', False, str(error))
        report(checks)
        return sum(1 for _, ok, _ in checks if not ok)

    check(checks, 'the boot bundle answers as JavaScript',
          status == 200 and 'javascript' in headers.get('content-type', ''),
          '%s %s' % (status, headers.get('Content-Type')))
    check(checks, 'the boot bundle is code, not gzip bytes',
          not boot.startswith(b'\x1f\x8b'),
          '%d bytes, starts %r' % (len(boot), boot[:8]))
    check(checks, 'the bundle matches the hash in its URL',
          hashlib.sha256(boot).hexdigest()[:10] == found.group(1),
          found.group(1))

    try:
        _, sw_headers, sw_body = get(origin + '/sw.js')
        sw = sw_body.decode('utf-8', 'replace')
    except (urllib.error.URLError, OSError) as error:
        check(checks, 'the worker script answers', False, str(error))
        report(checks)
        return sum(1 for _, ok, _ in checks if not ok)

    stamp = re.search(r"const CACHE_VERSION = '([^']+)'", sw)
    check(checks, 'the worker names the build it caches',
          bool(stamp) and stamp.group(1) != 'dev',
          stamp.group(1) if stamp else 'no stamp')
    if args.stamp and stamp:
        check(checks, 'the deployed worker is the build that was just published',
              stamp.group(1) == args.stamp,
              'deployed %s, local %s' % (stamp.group(1), args.stamp))
    check(checks, 'the worker script is revalidated rather than cached',
          'no-cache' in sw_headers.get('cache-control', ''),
          sw_headers.get('cache-control') or 'no cache-control')

    try:
        _, _, version_body = get(origin + '/api/version')
        info = json.loads(version_body.decode('utf-8'))
        check(checks, 'the origin reports the build it serves',
              info.get('ok') is True and bool(info.get('stamp')) and bool(info.get('boot')),
              '%s | %s | boot %s' % (info.get('version'), info.get('stamp'), info.get('boot')))
        if args.stamp:
            check(checks, 'the reported build is the one just published',
                  info.get('stamp') == args.stamp and info.get('boot') == found.group(1),
                  'stamp %s | boot %s' % (info.get('stamp'), info.get('boot')))
        # The stamp names the shell; this names every path and byte that was
        # uploaded, so a publish that stopped halfway is caught here rather than
        # by whichever page happens to request a file that never landed.
        local_build = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                                   'sites', 'site-publish', 'build.json')
        if os.path.isfile(local_build):
            with open(local_build, encoding='utf-8') as fh:
                local_info = json.load(fh)
            check(checks, "the origin's file manifest matches the tree that was built",
                  bool(info.get('manifest')) and info.get('manifest') == local_info.get('manifest'),
                  'origin %s | local %s' % (info.get('manifest'), local_info.get('manifest')))
    except (urllib.error.URLError, OSError, ValueError) as error:
        check(checks, 'the origin reports the build it serves', False, str(error))

    shell_block = sw[sw.find('const SHELL = ['):sw.find('];', sw.find('const SHELL = ['))]
    shell = shell_block.split("'")[1::2]

    def shipped(path):
        try:
            code, _, _ = get('%s/%s' % (origin, path.lstrip('/')))
            return None if code == 200 else '%s (%s)' % (path, code)
        except (urllib.error.URLError, OSError) as error:
            return '%s (%s)' % (path, error)

    with ThreadPoolExecutor(max_workers=POOL) as pool:
        missing = [problem for problem in pool.map(shipped, shell) if problem]
    check(checks, 'every precached shell file is shipped',
          not missing, ', '.join(missing) or '%d files' % len(shell))

    try:
        _, _, manifest_body = get(origin + '/manifest.webmanifest')
        manifest = json.loads(manifest_body.decode('utf-8'))
        def icon_problem(icon):
            code, icon_headers, _ = get('%s/%s' % (origin, icon['src']))
            return None if code == 200 and 'image/png' in icon_headers.get('content-type', '') else icon['src']

        with ThreadPoolExecutor(max_workers=POOL) as pool:
            icon_problems = [problem for problem in pool.map(icon_problem, manifest.get('icons', [])) if problem]
        check(checks, 'the manifest parses and its icons resolve',
              manifest.get('name') and manifest.get('start_url') and not icon_problems,
              '%s, %d icons%s' % (manifest.get('short_name') or manifest.get('name'),
                                  len(manifest.get('icons', [])),
                                  ', missing ' + ', '.join(icon_problems) if icon_problems else ''))
    except (urllib.error.URLError, OSError, ValueError) as error:
        check(checks, 'the manifest parses and its icons resolve', False, str(error))

    try:
        _, _, health_body = get(origin + '/api/health')
        health = json.loads(health_body.decode('utf-8'))
        check(checks, 'the health route answers', health.get('ok') is True,
              'db=%s' % health.get('db'))
    except (urllib.error.URLError, OSError, ValueError) as error:
        check(checks, 'the health route answers', False, str(error))

    # Read from the document response, not whatever the last request rebound.
    check(checks, 'the document carries the security headers',
          doc_headers.get('x-content-type-options') == 'nosniff'
          and bool(doc_headers.get('referrer-policy')) and bool(doc_headers.get('x-frame-options')),
          ', '.join(name for name in ('x-content-type-options', 'referrer-policy', 'x-frame-options')
                    if doc_headers.get(name)) or 'none of the three')

    return report(checks)


def report(checks):
    width = max(len(name) for name, _, _ in checks)
    failed = 0
    for name, ok, detail in checks:
        if not ok:
            failed += 1
        print('%s %s%s' % ('PASS' if ok else 'FAIL', name.ljust(width), ('  — ' + detail) if detail else ''))
    print('OVERALL: %s (%d checks)' % ('PASS' if failed == 0 else 'FAIL', len(checks)))
    return failed


if __name__ == '__main__':
    sys.exit(main())
