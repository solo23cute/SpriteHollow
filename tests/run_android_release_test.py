#!/usr/bin/env python
"""Hold the Android release path to API 36, a verified AAB, and real signing.

The release build used to fall back to android/debug.keystore, and the Play
bundle had no first-class release path. This reads the Gradle config, the two
build wrappers and the verifiers so those gaps fail in seconds instead of after
a signed artifact is uploaded.

    python tests/run_android_release_test.py
"""

import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
GRADLE = ROOT / 'android' / 'app' / 'build.gradle.kts'
MANIFEST = ROOT / 'android' / 'AndroidManifest.xml'
BUILD = ROOT / 'android' / 'build.sh'
GRADLE_BUILD = ROOT / 'android' / 'gradle-build.sh'
RELEASE = ROOT / 'android' / 'release.sh'
VERIFY = ROOT / 'android' / 'verify-apk.py'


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
    manifest = read(MANIFEST)
    build = read(BUILD)
    gradle_build = read(GRADLE_BUILD)
    release = read(RELEASE)
    verify = read(VERIFY)

    target_sdk = re.search(r'targetSdk = (\d+)', gradle)
    compile_sdk = re.search(r'compileSdk = (\d+)', gradle)
    manifest_target = re.search(r'android:targetSdkVersion="(\d+)"', manifest)
    fallback_target = re.search(r'--target-sdk-version (\d+)', build)
    add('the app targets API 36',
        bool(target_sdk and target_sdk.group(1) == '36'
             and compile_sdk and compile_sdk.group(1) == '36'
             and manifest_target and manifest_target.group(1) == '36'
             and fallback_target and fallback_target.group(1) == '36'),
        'Gradle targetSdk %s / compileSdk %s, manifest %s, fallback %s' % (
            target_sdk.group(1) if target_sdk else 'missing',
            compile_sdk.group(1) if compile_sdk else 'missing',
            manifest_target.group(1) if manifest_target else 'missing',
            fallback_target.group(1) if fallback_target else 'missing'))

    debug_block = re.search(r'create\("hollow"\) \{(.*?)\}', gradle, re.S)
    release_block = re.search(r'create\("release"\) \{(.*?)\}', gradle, re.S)
    release_type = re.search(r'getByName\("release"\) \{(.*?)\}', gradle, re.S)
    add('release uses its own signing config, not the debug key',
        bool(debug_block and 'debugKeystore' in debug_block.group(1)
             and release_block and 'selectedReleaseKeystore' in release_block.group(1)
             and release_type and 'signingConfigs.getByName("release")' in release_type.group(1)
             and 'signingConfigs.getByName("hollow")' not in release_type.group(1)),
        'release block uses the selected real key' if release_block else 'no release signing block')

    add('missing release signing is refused, not replaced with debug',
        'releaseSigningProblem' in gradle
        and 'verifyReleaseSigning' in gradle
        and 'will not fall back to android/debug.keystore' in gradle
        and 'refusing to sign' in gradle.lower()
        and 'selectedReleaseKeystore.canonicalFile == debugKeystore.canonicalFile' in gradle,
        'verifyReleaseSigning checks file, password, alias and debug path')

    add('the APK and bundle choose different real keys',
        'release.keystore' in gradle
        and '.artifacts/keys/spritehollow-upload.jks' in gradle
        and 'release-key.properties' in gradle
        and 'hollow-upload' in gradle
        and 'if (releasesBundle) uploadKeystore else releaseKeystore' in gradle,
        'release keystore for APK, Play upload keystore for AAB')

    add('the AAB path builds and verifies the upload bundle',
        '--bundle' in gradle_build
        and ':app:bundleRelease' in gradle_build
        and 'bundle/release/app-release.aab' in gradle_build
        and 'UPLOAD_CERT_SHA256' in gradle_build
        and 'keytool' in gradle_build
        and 'signed by the upload key' in gradle_build,
        'bundleRelease output checked against the upload certificate')

    add('release.sh can cut the APK and the Play bundle together',
        '--bundle' in release
        and 'BUILD_BUNDLE=1' in release
        and 'gradle-build.sh --bundle' in release
        and 'SpriteHollow-release.aab' in release,
        'the same version bump feeds both artifacts')

    add('the existing smoke and startup gates still run on a release',
        'RUN_SMOKE=1' in release
        and 'android/smoke-test.py' in release
        and 'RUN_STARTUP_GATE=1' in release
        and 'android/cold-start.py' in release,
        'APK smoke and cold-start gates intact')

    gate_at = release.find('python "$ROOT/tools/gate.py"')
    bump_at = release.find('echo "==> Bumping')
    add('the full gate runs before the release bump and can only be skipped explicitly',
        gate_at >= 0 and bump_at > gate_at and '--skip-gate' in release
        and 'RUN_GATE=1' in release and 'Full test gate' in release,
        'gate precedes the version bump; --skip-gate is opt-in')

    add('the APK verifier checks API 36 and the release signer',
        'TARGET_SDK = 36' in verify
        and 'RELEASE_CERT_SHA256' in verify
        and 'signature_violations(apk)' in verify
        and "targetSdkVersion:'" in verify,
        'badging target and apksigner certificate')

    failed = 0
    for name, ok, detail in checks:
        failed += 0 if ok else 1
        print('%s %s%s' % ('PASS' if ok else 'FAIL', name,
                           ('  — ' + detail) if detail else ''))
    print('OVERALL: %s' % ('PASS' if failed == 0 else 'FAIL'))
    return 0 if failed == 0 else 1


if __name__ == '__main__':
    sys.exit(main())
