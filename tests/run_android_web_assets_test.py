#!/usr/bin/env python
"""The APK has to carry the atlas, and the build has to say so when it cannot.

The atlas was absent from the Gradle asset list once, so the home page's atlas
link pointed at a file the APK never contained. Nothing caught that until a
full release build and an installed app. This suite reads the packaging path
itself - the Gradle lists and its staging guard, the fallback shell guard, the
APK verifier, and the atlas page's own self-containment - so that drift fails
in seconds instead of after a build.

    python tests/run_android_web_assets_test.py
"""

import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
GRADLE = ROOT / 'android' / 'app' / 'build.gradle.kts'
BUILD_SH = ROOT / 'android' / 'build.sh'
VERIFY = ROOT / 'android' / 'verify-apk.py'
INDEX = ROOT / 'index.html'
ATLAS = ROOT / 'atlas.html'
WIKI = ROOT / 'wiki.html'
BREEDS = ROOT / 'native-breeds.html'


def read(path):
    return path.read_text(encoding='utf-8', errors='replace') if path.is_file() else ''


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except AttributeError:  # pragma: no cover - very old interpreters
        pass

    checks = []

    def add(name, ok, detail=''):
        checks.append((name, bool(ok), str(detail)))

    gradle = read(GRADLE)
    root_list = re.search(r'val webAssetRootFiles = listOf\((.*?)\)', gradle, re.S)
    sync_uses_root_list = 'include(*webAssetRootFiles.toTypedArray())' in gradle
    add('the Gradle asset list packages atlas.html',
        bool(root_list and '"atlas.html"' in root_list.group(1) and sync_uses_root_list),
        'root list %s, sync %s' % (
            'has it' if root_list and '"atlas.html"' in root_list.group(1) else 'missing it',
            'uses it' if sync_uses_root_list else 'does not use the root list'))

    add('the Gradle staging task refuses a missing or truncated atlas',
        'atlas.length() < 50_000L' in gradle
        and 'atlas.html is missing or truncated' in gradle
        and 'build-atlas.py' in gradle,
        'guard in syncWebAssets.doFirst' if 'atlas.length() < 50_000L' in gradle else 'no guard')

    build = read(BUILD_SH)
    guard = re.search(r'if \[ ! -s "\$ROOT/atlas\.html" \](.*?)\nfi', build, re.S)
    add('the fallback build refuses a missing or empty atlas',
        bool(guard) and 'build-atlas.py' in guard.group(1),
        'fails before staging' if guard else 'no fail-fast guard')

    verify = read(VERIFY)
    add('the APK verifier reads the packaged atlas',
        "ATLAS_PAGE = 'assets/www/atlas.html'" in verify
        and 'ATLAS_MIN_BYTES = 50_000' in verify
        and 'def atlas_violations(' in verify
        and 'atlas_violations(apk)' in verify,
        'bytes, share tags and WebView-safe paths' if 'def atlas_violations(' in verify
        else 'verifier does not inspect it')

    index = read(INDEX)
    add('the home page atlas link resolves to a shipped file',
        'href="atlas.html"' in index and ATLAS.is_file() and ATLAS.stat().st_size > 50_000,
        '%d bytes' % ATLAS.stat().st_size if ATLAS.is_file() else 'atlas.html is missing')

    staged = bool(root_list and sync_uses_root_list
                 and '"wiki.html"' in root_list.group(1)
                 and '"native-breeds.html"' in root_list.group(1)
                 and 'wiki.html' in build and 'native-breeds.html' in build)
    add('the APK packages the wiki and native breed pages the home page links',
        staged and WIKI.is_file() and BREEDS.is_file()
        and 'href="wiki.html"' in index and 'href="native-breeds.html"' in index,
        'Gradle, build.sh and both pages' if staged else 'a packaging list is missing one')

    atlas = read(ATLAS)
    absolute = re.search(r'(?:src|href)="/', atlas)
    add('the atlas page is self-contained for the WebView',
        bool(atlas) and not absolute,
        'site-absolute URL %s' % absolute.group(0) if absolute else 'inline styles, no site-root assets')

    failed = 0
    for name, ok, detail in checks:
        failed += 0 if ok else 1
        print('%s %s%s' % ('PASS' if ok else 'FAIL', name,
                           ('  — ' + detail) if detail else ''))
    print('OVERALL: %s' % ('PASS' if failed == 0 else 'FAIL'))
    return 0 if failed == 0 else 1


if __name__ == '__main__':
    sys.exit(main())
