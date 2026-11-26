#!/usr/bin/env python
"""One line per surface, so a release can be checked without opening six files.

    python tools/release-status.py
    python tools/release-status.py --origin https://site-....freebuff.page

The APK, the web build and the deployed origin each carry a version, and they
have drifted before: an icon change shipped under an unchanged versionCode, a
web deploy ran a bundle older than the repo. This prints the four sources of
truth and flags the mismatches. Exit status is the number of drifts.

    APK      android/app/build.gradle + assets/brand/release.json
    web      src/util.js APP_VERSION + sites/site-publish/build.json
    hosted   the origin's /api/version (only with --origin)

It never builds or deploys: it reports what is on disk and on the wire.
"""

import argparse
import hashlib
import json
import os
import re
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APK = os.path.join(ROOT, 'SpriteHollow-release.apk')
BUNDLE = os.path.join(ROOT, 'sites', 'site-publish', 'src', 'boot', 'core.min.js.gz')


def read(path):
    with open(path, encoding='utf-8', errors='replace') as fh:
        return fh.read()


def version_fields():
    """versionCode / versionName from whichever gradle file the app uses."""
    for name in ('build.gradle', 'build.gradle.kts'):
        path = os.path.join(ROOT, 'android', 'app', name)
        if not os.path.isfile(path):
            continue
        text = read(path)
        code = re.search(r'versionCode\s*=?\s*(\d+)', text)
        name_hit = re.search(r'versionName\s*=?\s*"([^"]+)"', text)
        return (code.group(1) if code else None, name_hit.group(1) if name_hit else None)
    return (None, None)


def build_info():
    path = os.path.join(ROOT, 'sites', 'site-publish', 'build.json')
    if not os.path.isfile(path):
        return None
    try:
        return json.loads(read(path))
    except ValueError:
        return None


def apk_boot():
    """The boot stamp the APK's own document names, else its bundled body hash.

    The stamp is the content hash of the source the document points at, which is
    the same source the hosted build points at. Hashing the bundled body instead
    would compare apples to oranges: the hosting build injects host flags into
    the bundle, so the served body is meant to differ from the app's.
    """
    if not os.path.isfile(APK):
        return None
    import zipfile
    with zipfile.ZipFile(APK) as archive:
        names = archive.namelist()
        for name in names:
            if name.endswith('index.html'):
                found = re.search(r'src/boot/core\.min\.js\?v=([0-9a-f]+)',
                                  archive.read(name).decode('utf-8', 'replace'))
                if found:
                    return found.group(1)
        for name in names:
            if name.endswith('src/boot/core.min.js'):
                return hashlib.sha256(archive.read(name)).hexdigest()[:12]
    return None


def repo_boot():
    """The boot stamp the app in this repo asks for (index.html `?v=`)."""
    found = re.search(r'src/boot/core\.min\.js\?v=([0-9a-f]+)',
                      read(os.path.join(ROOT, 'index.html')))
    return found.group(1) if found else None


def web_boot():
    info = build_info()
    if info and info.get('boot'):
        return info['boot']
    if not os.path.isfile(BUNDLE):
        return None
    import gzip
    with gzip.open(BUNDLE, 'rb') as fh:
        return hashlib.sha256(fh.read()).hexdigest()[:12]


def hosted(origin):
    url = origin.rstrip('/') + '/api/version'
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'sprite-hollow-release'}), timeout=30) as response:
        return json.loads(response.read().decode('utf-8'))


def main():
    parser = argparse.ArgumentParser(description='Report release drift across APK, web and hosting.')
    parser.add_argument('--origin', help='deployed origin to ask for /api/version')
    args = parser.parse_args()

    rows = []
    drift = []

    code, name = version_fields()
    rows.append(('apk gradle', 'versionName %s · versionCode %s' % (name, code)))
    release = json.loads(read(os.path.join(ROOT, 'assets', 'brand', 'release.json')))
    locked = str(release.get('version_code'))
    rows.append(('apk lock', 'versionCode %s' % locked))
    if code and locked != str(code):
        drift.append('release.json records versionCode %s but the app builds %s' % (locked, code))

    app = re.search(r"APP_VERSION\s*=\s*'([^']+)'", read(os.path.join(ROOT, 'src', 'util.js')))
    info = build_info()
    rows.append(('web app', 'APP_VERSION %s' % (app.group(1) if app else '?')))
    if info:
        rows.append(('web build', 'stamp %s · boot %s · %s files · %.2f MiB'
                     % (info.get('stamp'), info.get('boot'), info.get('files'),
                        (info.get('bytes') or 0) / 1048576.0)))
        if app and info.get('version') and app.group(1) != info['version']:
            drift.append('build.json says %s but src/util.js says %s' % (info['version'], app.group(1)))
    else:
        rows.append(('web build', 'no sites/site-publish/build.json — run the hosting build'))
        drift.append('no hosting build staged')

    # Compare the APK against the app it was built from, not against the hosted
    # tree: the hosting build injects host flags into its own bundle, so the two
    # targets are meant to differ. Same-target drift means the APK is stale.
    boot_repo = repo_boot()
    boot_web = web_boot()
    boot_apk = apk_boot()
    rows.append(('boot bundle', 'repo %s · apk %s · hosted %s'
                 % (boot_repo or 'none', boot_apk or 'no apk', boot_web or 'none')))
    if boot_repo and boot_apk and boot_repo != boot_apk:
        drift.append('the APK bundles boot %s but the repo app is %s — rebuild it'
                     % (boot_apk, boot_repo))

    if args.origin:
        try:
            live = hosted(args.origin)
            rows.append(('hosted', '%s · version %s · stamp %s · boot %s'
                         % (args.origin, live.get('version'), live.get('stamp'), live.get('boot'))))
            if info and live.get('stamp') != info.get('stamp'):
                drift.append('the origin serves stamp %s, the local build is %s' % (live.get('stamp'), info.get('stamp')))
            if boot_web and live.get('boot') and live['boot'] != info.get('boot'):
                drift.append('the origin names boot %s, the local build names %s' % (live.get('boot'), info.get('boot')))
        except (OSError, ValueError) as error:
            rows.append(('hosted', 'unreachable — %s' % error))
            drift.append('the origin could not be asked for its build')

    width = max(len(label) for label, _ in rows)
    for label, detail in rows:
        print('%s %s' % (label.ljust(width), detail))
    if drift:
        print('\nDRIFT (%d):' % len(drift))
        for item in drift:
            print('  - ' + item)
        return len(drift)
    print('\nno drift: APK, web build%s agree' % (' and origin' if args.origin else ''))
    return 0


if __name__ == '__main__':
    sys.exit(main())
