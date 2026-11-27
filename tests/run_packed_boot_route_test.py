#!/usr/bin/env python
"""Packed boot route contract.

The hosted tree keeps only `core.min.js.gz` to fit the upload cap, and
`sites/worker.js` serves it. The route first streamed those bytes with a
`content-encoding: gzip` label, which cannot work on this host: the edge serves
a worker's asset-backed responses without that header, so browsers received raw
gzip typed as JavaScript and the game never booted. The route now inflates the
packed copy and lets the CDN compress the script for transport.

These checks pin the properties that matter:

  * the route inflates a packed body into JavaScript (and passes through an
    asset layer that already decoded it),
  * it sends no transfer-encoding or length header that the edge would drop,
  * it probes the magic bytes on a tee instead of buffering the whole body,
  * a request carrying the build hash is cached for a year and immutable, while
    a bare request stays short-lived so a stale precache can be corrected,
  * the hosting build still ships the packed copy and only the packed copy,
  * the shipped file really does decode to the boot script.

Static and one decode: it runs in milliseconds and cannot flake.

    python tests/run_packed_boot_route_test.py
"""

import gzip
import hashlib
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORKER = os.path.join(ROOT, 'sites', 'worker.js')
BUILD = os.path.join(ROOT, 'sites', 'build-sites.py')
PACKED = os.path.join(ROOT, 'sites', 'site-publish', 'src', 'boot', 'core.min.js.gz')


def read(path):
    with open(path, encoding='utf-8', errors='replace') as fh:
        return fh.read()


def main():
    # The gate reads this suite through a pipe, where Windows defaults stdout to
    # the ANSI code page; the detail separator would then arrive as U+FFFD and
    # every check would parse under a name nobody requires. Emit UTF-8.
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except AttributeError:  # pragma: no cover - very old interpreters
        pass
    checks = []

    def add(name, ok, detail=''):
        checks.append((name, bool(ok), str(detail)))

    worker = read(WORKER) if os.path.isfile(WORKER) else ''
    build = read(BUILD) if os.path.isfile(BUILD) else ''
    boot = worker[worker.find('async function packedBoot'):]
    boot = boot[:boot.find('\nexport default')] if 'export default' in boot else boot

    add('the boot route inflates the packed bundle into JavaScript',
        'DecompressionStream' in boot and 'pipeThrough' in boot and '0x1f' in boot,
        'gzip magic in, script out')

    add('the route sends no content-encoding for the edge to drop',
        "headers.set('content-encoding'" not in boot
        and "'content-encoding'" in boot
        and "'content-length'" in boot,
        'header and length deleted')

    add('the route probes the magic bytes on a tee instead of buffering',
        '.tee()' in boot and 'getReader()' in boot and 'cancel()' in boot,
        'tee + one reader, cancelled after the first chunk')

    add('a build-hashed boot request is cached for a year, immutably',
        '31536000' in worker and 'immutable' in worker and "searchParams.has('v')" in boot,
        'BOOT_CACHE_HASHED')

    add('a bare boot request stays correctable',
        'max-age=300' in worker and 'must-revalidate' in worker,
        'BOOT_CACHE_BARE')

    # The shell / route-chunk cache contract is graded from responses by
    # tests/worker-host-policy.test.js ('the document shell revalidates', 'a
    # build-hashed route chunk is immutable'), not by matching this text.

    add('the hosting build still ships only the packed copy',
        'GzipFile' in build and 'os.remove(source)' in build and "'core.min.js'" in build,
        'pack_boot()')

    # The boot URL is immutable for a year, so the hash in index.html and the
    # bytes it names have to agree: a mismatch means a URL is serving two builds.
    index = os.path.join(ROOT, 'sites', 'site-publish', 'index.html')
    bundle = os.path.join(ROOT, 'sites', 'site-dist', 'src', 'boot', 'core.min.js')
    if os.path.isfile(index) and os.path.isfile(bundle):
        with open(index, encoding='utf-8', errors='replace') as fh:
            named = re.search(r'src/boot/core\.min\.js\?v=([0-9a-f]+)', fh.read())
        with open(bundle, 'rb') as fh:
            actual = hashlib.sha256(fh.read()).hexdigest()[:10]
        add('the published boot URL matches the bundle it ships',
            bool(named) and named.group(1) == actual,
            ('?v=%s' % named.group(1)) if named else 'no boot tag')
    else:
        add('the published boot URL matches the bundle it ships', False, 'no published build')

    worker_sw = os.path.join(ROOT, 'sites', 'site-publish', 'sw.js')
    stamped = ''
    if os.path.isfile(worker_sw):
        with open(worker_sw, encoding='utf-8', errors='replace') as fh:
            found = re.search(r"const CACHE_VERSION = '([^']+)'", fh.read())
        stamped = found.group(1) if found else ''
    add('the published worker names the build it caches',
        bool(stamped) and stamped != 'dev', stamped or 'no stamp')

    decoded = b''
    if os.path.isfile(PACKED):
        with gzip.open(PACKED, 'rb') as fh:
            decoded = fh.read(200)
    add('the shipped packed bundle decodes to the boot script',
        decoded.startswith(b'/* Sprite Hollow boot bundle.'),
        ('%d bytes, %.2f MiB packed' % (os.path.getsize(PACKED), os.path.getsize(PACKED) / 1048576)) if decoded
        else 'no packed bundle staged')

    width = max(len(name) for name, _, _ in checks)
    failed = 0
    for name, ok, detail in checks:
        if not ok:
            failed += 1
        print('%s %s%s' % ('PASS' if ok else 'FAIL', name.ljust(width), ('  — ' + detail) if detail else ''))
    print('OVERALL: %s' % ('PASS' if failed == 0 else 'FAIL'))
    return 0 if failed == 0 else 1


if __name__ == '__main__':
    sys.exit(main())
