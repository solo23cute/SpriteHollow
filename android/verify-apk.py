#!/usr/bin/env python
"""Check that a built APK is the release we intend to publish.

release.sh used to bump the version, build, and commit without ever asking the
binary what version it was, so a build that quietly failed to pick up the bump
was committed under the new tag. This refuses that trade. An optional byte cap
and a scan for untrimmed Lumi entries stop the old 241 MB Gradle output, or a
partially trimmed one, from reaching the commit and the published release tag.
The brand audit's metadata (asset hashes, palette) is refused too: the app never
loads it, so it belongs in the repository, not in the shipped bundle.

The icon bitmaps that actually shipped are re-checked through the resource
table, so an obfuscated, re-encoded stale copy cannot slip past the source
checks; and the icon release ledger refuses icon art that changed without a
versionCode bump, which is what leaves a launcher drawing its cached icon.
`--record` writes that ledger for the release being shipped.
The scan also requires the packaged 128 px kit art to be the 84 lossless WebP
sheets and 84 thumbs produced by shrink-lumi-assets.py.

    python android/verify-apk.py SpriteHollow-release.apk 4.9.50 178
    python android/verify-apk.py SpriteHollow-release.apk 4.9.50 178 167772160

Exit status is 0 only when the size is within the cap (when supplied), the Lumi
assets are trimmed, and both versionName and versionCode match. A missing
aapt2 or an APK whose badging cannot be read is a failure, not a pass: the
guard exists to stop unverifiable builds from being committed.
"""

import hashlib
import importlib.util
import io
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile

from PIL import Image

from apk_size_report import build_report


TRIM_PREFIX = 'assets/www/assets/lumi/'
# Keep in sync with KEEP_ART in android/shrink-lumi-assets.py.
TRIM_ART = {
    'art/puffle-elemental-atlas.png',
    'art/puffle-master-sheet-64.png',
}
TRIM_MANIFEST = 'assets/www/src/lumi-hi.js'
# The brand audit's bookkeeping: every surface's hash, and the palette derived
# from the art. The WebView never loads either, so shipping them would only put
# build metadata in the app. syncWebAssets and android/build.sh both drop them.
BUNDLE_METADATA = (
    'assets/www/assets/brand/manifest.json',
    'assets/www/assets/brand/palette.json',
)
# 14 kit families x 6 garments. Every slot ships one sheet and one thumb.
EXPECTED_KIT_SLOTS = 84
# The atlas is a second page the home link opens, so an installed app cannot
# fall back to a server copy: a missing or truncated file is a dead link.
ATLAS_PAGE = 'assets/www/atlas.html'
ATLAS_MIN_BYTES = 50_000
# Google Play requires a target of API 36 or newer from August 2026. The badge
# is read from the packaged manifest, not from the Gradle file, so a build that
# ignored the DSL cannot pass.
TARGET_SDK = 36
# The release APK is signed with android/release.keystore (alias
# spritehollow-release). Certificate fingerprints are public identifiers, not
# secrets; this one stops a debug-signed APK from being published as a release.
RELEASE_CERT_SHA256 = os.environ.get(
    'RELEASE_CERT_SHA256',
    'ba:a0:9c:59:b5:9d:41:43:43:90:1d:ce:7a:90:d4:e0:ad:c2:d2:c7:b3:a5:9f:3e:e7:dc:19:ba:bf:67:90:30')


def native_path(value):
    """Git Bash exports /c/... paths, which Windows Python cannot stat."""
    if os.name == 'nt' and re.match(r'^/[A-Za-z]/', value or ''):
        return value[1] + ':' + value[2:].replace('/', '\\')
    return value


def sdk_root():
    sdk = os.environ.get('ANDROID_SDK_ROOT') or os.environ.get('ANDROID_HOME') or ''
    if not sdk and os.name == 'nt':
        sdk = os.path.join(os.environ.get('LOCALAPPDATA', ''), 'Android', 'Sdk')
    return native_path(sdk)


def build_tools():
    sdk = sdk_root()
    tools = os.path.join(sdk, 'build-tools')
    if not os.path.isdir(tools):
        return []
    return [os.path.join(tools, name) for name in sorted(os.listdir(tools), reverse=True)]


def find_aapt():
    for directory in build_tools():
        for binary in ('aapt2.exe', 'aapt2'):
            candidate = os.path.join(directory, binary)
            if os.path.exists(candidate):
                return candidate
    return None


def find_java():
    homes = [native_path(os.environ.get('JAVA_HOME') or '')]
    if os.name == 'nt':
        homes.append(os.path.join(os.environ.get('ProgramFiles', r'C:\Program Files'),
                                  'Android', 'Android Studio', 'jbr'))
    for home in homes:
        if not home:
            continue
        for binary in ('java.exe', 'java'):
            candidate = os.path.join(home, 'bin', binary)
            if os.path.exists(candidate):
                return candidate
    return shutil.which('java')


def find_apksigner():
    for directory in build_tools():
        candidate = os.path.join(directory, 'lib', 'apksigner.jar')
        if os.path.exists(candidate):
            return candidate
    return None


def signature_violations(apk):
    """Require a valid signature from the real release key, not the debug key."""
    java = find_java()
    signer = find_apksigner()
    if not java or not signer:
        return ['cannot verify the APK signature: set JAVA_HOME and ANDROID_SDK_ROOT']
    result = subprocess.run(
        [java, '-jar', signer, 'verify', '--print-certs', apk],
        capture_output=True, text=True, encoding='utf-8', errors='replace')
    if result.returncode != 0:
        detail = (result.stdout + result.stderr).strip().splitlines()
        return ['apksigner rejected the APK: %s' % (detail[-1] if detail else 'unknown error')]
    match = re.search(r'Signer #1 certificate SHA-256 digest: ([0-9a-fA-F:]+)',
                      result.stdout + result.stderr)
    if not match:
        return ['apksigner did not report a signer certificate']
    actual = match.group(1).replace(':', '').lower()
    if actual != RELEASE_CERT_SHA256.replace(':', '').lower():
        return ['the APK is not signed by the release key (found SHA-256 %s)' % match.group(1)]
    return []


def metadata_violations(apk):
    """Return brand build-metadata entries that were packaged anyway."""
    with zipfile.ZipFile(apk) as archive:
        names = set(archive.namelist())
    return sorted(name for name in BUNDLE_METADATA if name in names)


def atlas_violations(apk):
    """Hold the packaged atlas to the page the build generated.

    The home page links atlas.html, and inside the app there is no server to
    answer a missing file. Packaging drifted before (the Gradle asset list
    simply omitted it) and nothing in this verifier noticed, so the checks
    below look at the bytes that actually shipped, not at the repo copy.
    """
    try:
        with zipfile.ZipFile(apk) as archive:
            data = archive.read(ATLAS_PAGE)
    except KeyError:
        return ['%s is not packaged; the home page links it, so the atlas would 404' % ATLAS_PAGE]
    problems = []
    if len(data) < ATLAS_MIN_BYTES:
        problems.append('%s is only %d bytes; the generated page is about 100 KiB, so a '
                        'truncated copy would open as a blank atlas' % (ATLAS_PAGE, len(data)))
    text = data.decode('utf-8', 'replace')
    for needle, label in (('property="og:image"', 'share card'),
                          ('name="twitter:card"', 'Twitter card'),
                          ('data-atlas-tiers=', 'tier table')):
        if needle not in text:
            problems.append('%s has no %s; it is not the generated atlas' % (ATLAS_PAGE, label))
    if re.search(r'(?:src|href)="/', text):
        problems.append('%s references a site-absolute URL, which the WebView cannot resolve'
                        % ATLAS_PAGE)
    if not problems:
        print('    packaged atlas: %.0f KiB with its share tags' % (len(data) / 1024))
    return problems


ROOT = pathlib.Path(__file__).resolve().parents[1]
CHECKER = ROOT / 'tools' / 'check-launcher-icon.py'
MASTER_ART = ROOT / 'assets' / 'brand' / 'puffle.png'
RELEASE_LEDGER = ROOT / 'assets' / 'brand' / 'release.json'
# The layers that are actually packaged. mipmap/ic_launcher is the adaptive XML
# here (minSdk 26), not the legacy PNG beside it, so there is no bitmap to check.
ICON_RESOURCES = {'drawable/ic_launcher_monochrome', 'drawable/ic_launcher_foreground'}


def load_checker():
    """The source-side icon rules, so the shipped bitmaps are held to the same ones."""
    spec = importlib.util.spec_from_file_location('launcher_icon_check', CHECKER)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def resource_files(apk, aapt):
    """Map the icon's drawable resource names to their files inside the APK."""
    out = subprocess.run([aapt, 'dump', 'resources', apk], capture_output=True)
    lines = out.stdout.decode('utf-8', 'replace').splitlines()
    found = {}
    for index, line in enumerate(lines):
        stripped = line.strip()
        if not stripped.startswith('resource '):
            continue
        name = stripped.split()[-1]
        if name not in ICON_RESOURCES or name in found:
            continue
        for following in lines[index + 1:index + 12]:
            # Only the PNG configs matter: the same resource also has adaptive
            # icon XML variants, which cannot be inspected as pixels.
            match = re.search(r'\(file\) (\S+\.png)', following)
            if match:
                found[name] = match.group(1)
                break
            if following.strip().startswith('resource '):
                break
    return found


def packaged_icon_violations(apk, aapt):
    """Hold the icon bitmaps that shipped to the rules their sources passed.

    Resource names are obfuscated and AGP re-encodes the PNGs, so the source
    check says nothing about the file in the APK: a stale bundle can ship a
    blob the moment nobody looks. This finds the layers through the resource
    table, decodes them, and re-runs the launcher icon rules on those pixels.
    """
    checker = load_checker()
    found = resource_files(apk, aapt)
    missing = ICON_RESOURCES - set(found)
    if missing:
        return ['no packaged %s' % ', '.join(sorted(missing))]
    problems, summary = [], []
    with tempfile.TemporaryDirectory(prefix='sprite-hollow-apk-') as tmp:
        with zipfile.ZipFile(apk) as archive:
            for name, entry in sorted(found.items()):
                target = pathlib.Path(tmp) / (name.split('/')[-1] + '.png')
                Image.open(io.BytesIO(archive.read(entry))).convert('RGBA').save(target)
                if name.endswith('monochrome'):
                    result = checker.face_holes(target)
                    if not result or result[1] < 2 or result[0] < checker.MIN_FACE_SHARE:
                        problems.append('the packaged themed layer has no face cut-outs: the '
                                        'source check passed, so the bundle is stale')
                    else:
                        summary.append('themed face %.1f%% in %d holes' % result)
                else:
                    shares, count = checker.eye_shares(target)
                    if count != 2 or min(shares or [0]) < checker.MIN_EYE_SHARE:
                        problems.append('the packaged foreground has dot eyes (%s of its rim)'
                                        % (' and '.join('%.0f%%' % s for s in shares or []) or 'no rims'))
                    else:
                        summary.append('%s eyes %s' % (name.split('/')[-1],
                                                       ' and '.join('%.0f%%' % s for s in shares)))
    if summary and not problems:
        print('    packaged icon: ' + ', '.join(summary))
    return problems


def art_sha():
    return hashlib.sha256(MASTER_ART.read_bytes()).hexdigest() if MASTER_ART.is_file() else None


def release_violations(version_code):
    """An icon change with no version bump leaves launchers drawing the old icon.

    Launchers cache icons per package, so an update that only replaces the art
    can keep showing the cached bitmap. The ledger records the art hash and the
    versionCode of the last shipped release; changing the art needs a bump, and
    `--record` writes the ledger for the release that ships it.
    """
    if not RELEASE_LEDGER.is_file():
        return []
    try:
        record = json.loads(RELEASE_LEDGER.read_text(encoding='utf-8'))
    except ValueError:
        return ['%s is not valid JSON' % RELEASE_LEDGER.relative_to(ROOT)]
    current = art_sha()
    if (current and record.get('master_sha') != current
            and str(record.get('version_code')) == str(version_code)):
        return ['the icon art changed but versionCode is still %s: launchers cache icons per '
                'version, so bump it (android/release.sh does)' % version_code]
    return []


def record_release(apk, version_code):
    RELEASE_LEDGER.write_text(json.dumps({
        'version_code': int(version_code),
        'master_sha': art_sha(),
        'apk_sha256': hashlib.sha256(pathlib.Path(apk).read_bytes()).hexdigest(),
        'apk': os.path.basename(apk),
    }, indent=2) + '\n', encoding='utf-8')


def trim_violations(apk):
    """Return entries that prove the APK still carries the untrimmed Lumi tree."""
    violations = []
    kit_sheets = 0
    kit_thumbs = 0
    try:
        with zipfile.ZipFile(apk) as archive:
            names = set(archive.namelist())
            for name in names:
                if not name.startswith(TRIM_PREFIX):
                    continue
                rel = name[len(TRIM_PREFIX):]
                first = rel.split('/', 1)[0]
                if (first.endswith('_lumi') or first == 'hi'
                        or rel in ('preview.png', 'sheet-contact.png')
                        or rel.endswith('sheet@64.png')
                        or rel.endswith('sheet@32.png')
                        or (rel.startswith('art/') and rel != 'art/' and rel not in TRIM_ART)):
                    violations.append(name)
                if rel.startswith('kits/'):
                    parts = rel.split('/')
                    if len(parts) == 3:
                        if parts[2] in ('sheet.png', 'thumb.png'):
                            violations.append(name)
                        elif parts[2] == 'sheet.webp':
                            kit_sheets += 1
                        elif parts[2] == 'thumb.webp':
                            kit_thumbs += 1
            if kit_sheets != EXPECTED_KIT_SLOTS or kit_thumbs != EXPECTED_KIT_SLOTS:
                violations.append(
                    'assets/www/assets/lumi/kits (expected %d sheet.webp and %d thumb.webp, found %d and %d)'
                    % (EXPECTED_KIT_SLOTS, EXPECTED_KIT_SLOTS, kit_sheets, kit_thumbs))
            if TRIM_MANIFEST in names:
                text = archive.read(TRIM_MANIFEST).decode('utf-8', 'replace')
                if ('window.LUMI_HI_SLOTS = [];' not in text
                        or "window.LUMI_KIT_EXT = 'webp';" not in text):
                    violations.append(TRIM_MANIFEST)
    except (OSError, zipfile.BadZipFile) as exc:
        raise RuntimeError('cannot inspect APK zip: %s' % exc)
    return violations


def main(argv):
    flags = [arg for arg in argv if arg.startswith('--')]
    unknown = [flag for flag in flags if flag != '--record']
    if unknown:
        print('Unknown flag %s; only --record is understood.' % unknown[0], file=sys.stderr)
        return 2
    argv = [arg for arg in argv if not arg.startswith('--')]
    if len(argv) not in (3, 4):
        print('Usage: python android/verify-apk.py <apk> <versionName> <versionCode> [maxBytes] '
              '[--record]', file=sys.stderr)
        return 2
    apk, wanted_name, wanted_code = argv[:3]
    max_bytes = None
    if len(argv) == 4:
        try:
            max_bytes = int(argv[3])
        except ValueError:
            print('maxBytes must be an integer byte count.', file=sys.stderr)
            return 2
        if max_bytes <= 0:
            print('maxBytes must be greater than zero.', file=sys.stderr)
            return 2

    if not os.path.exists(apk):
        print('%s does not exist; nothing was committed.' % apk, file=sys.stderr)
        return 1
    size = os.path.getsize(apk)
    if max_bytes is not None and size > max_bytes:
        print('Refusing to publish: %s is %.1f MiB (%d bytes), over the %.1f MiB release cap.'
              % (os.path.basename(apk), size / (1024 * 1024), size,
                 max_bytes / (1024 * 1024)), file=sys.stderr)
        print('The release build must package the trimmed Lumi assets; nothing was committed.',
              file=sys.stderr)
        return 1
    try:
        size_report, size_violations = build_report(apk, max_bytes)
    except (OSError, zipfile.BadZipFile) as exc:
        print('Cannot inspect %s for size: %s; nothing was committed.' % (apk, exc),
              file=sys.stderr)
        return 1
    print(size_report)
    if size_violations:
        print('Refusing to publish: APK size budget exceeded; nothing was committed.',
              file=sys.stderr)
        for violation in size_violations:
            print('    %s' % violation, file=sys.stderr)
        return 1
    try:
        violations = trim_violations(apk)
    except RuntimeError as exc:
        print('Cannot inspect %s for trimmed assets: %s; nothing was committed.'
              % (apk, exc), file=sys.stderr)
        return 1
    if violations:
        print('Refusing to publish: %s carries %d untrimmed Lumi entr%s.'
              % (os.path.basename(apk), len(violations),
                 'y' if len(violations) == 1 else 'ies'), file=sys.stderr)
        for name in violations[:6]:
            print('    %s' % name, file=sys.stderr)
        print('Rebuild through Gradle so syncWebAssets runs android/shrink-lumi-assets.py; '
              'nothing was committed.', file=sys.stderr)
        return 1
    if metadata_violations(apk):
        print('Refusing to publish: %s carries brand build metadata the app never loads.'
              % os.path.basename(apk), file=sys.stderr)
        for name in metadata_violations(apk):
            print('    %s' % name, file=sys.stderr)
        print('syncWebAssets and android/build.sh both exclude assets/brand/*.json; rebuild '
              'so they run; nothing was committed.', file=sys.stderr)
        return 1

    atlas_problems = atlas_violations(apk)
    if atlas_problems:
        print('Refusing to publish: %s does not carry a usable atlas page.'
              % os.path.basename(apk), file=sys.stderr)
        for problem in atlas_problems:
            print('    %s' % problem, file=sys.stderr)
        return 1

    aapt = find_aapt()
    if not aapt:
        print('Cannot find aapt2 under $ANDROID_SDK_ROOT/build-tools; set the SDK path so the '
              'build can be verified. Nothing was committed.', file=sys.stderr)
        return 1

    result = subprocess.run([aapt, 'dump', 'badging', apk], capture_output=True)
    if result.returncode != 0:
        print('aapt2 could not read %s; nothing was committed.' % apk, file=sys.stderr)
        return 1
    text = result.stdout.decode('utf-8', 'replace')
    name = re.search(r"versionName='([^']*)'", text)
    code = re.search(r"versionCode='([^']*)'", text)
    target = re.search(r"targetSdkVersion:'([^']*)'", text)
    if not name or not code:
        print('No versionName/versionCode in %s; nothing was committed.' % apk, file=sys.stderr)
        return 1
    if not target or target.group(1) != str(TARGET_SDK):
        print('Refusing to publish: %s targets API %s, not the required API %s.'
              % (os.path.basename(apk), target.group(1) if target else 'unknown', TARGET_SDK),
              file=sys.stderr)
        return 1

    if name.group(1) != wanted_name or code.group(1) != wanted_code:
        print('Refusing to commit: %s is %s (versionCode %s), but this release is %s (versionCode %s).'
              % (os.path.basename(apk), name.group(1), code.group(1), wanted_name, wanted_code),
              file=sys.stderr)
        print('The build did not pick up the version bump. Nothing was committed or tagged.',
              file=sys.stderr)
        return 1

    signature_problems = signature_violations(apk)
    if signature_problems:
        print('Refusing to publish: %s is not signed by the release key.'
              % os.path.basename(apk), file=sys.stderr)
        for problem in signature_problems:
            print('    %s' % problem, file=sys.stderr)
        return 1

    icon_problems = packaged_icon_violations(apk, aapt)
    ledger_problems = release_violations(code.group(1))
    if icon_problems or ledger_problems:
        print('Refusing to publish: %s ships an icon that would not pass the source checks.'
              % os.path.basename(apk), file=sys.stderr)
        for problem in icon_problems + ledger_problems:
            print('    %s' % problem, file=sys.stderr)
        return 1

    print('    trimmed lossless WebP Lumi assets OK')
    print('    no brand build metadata in the bundle')
    print('    signed by the release key, targetSdk %s' % TARGET_SDK)
    if max_bytes is not None:
        print('    %s reports %s (versionCode %s), %.1f MiB (cap %.1f MiB)'
              % (os.path.basename(apk), name.group(1), code.group(1),
                 size / (1024 * 1024), max_bytes / (1024 * 1024)))
    else:
        print('    %s reports %s (versionCode %s)'
              % (os.path.basename(apk), name.group(1), code.group(1)))
    if '--record' in flags:
        record_release(apk, code.group(1))
        print('    recorded %s for the icon release ledger' % RELEASE_LEDGER.relative_to(ROOT))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
