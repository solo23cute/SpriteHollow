#!/usr/bin/env bash
# Build Sprite Hollow with Gradle (Android Gradle Plugin).
#
# This is the release build path; android/build.sh keeps the original aapt2
# pipeline as a fallback for machines without a Gradle distribution.
#
#   bash android/gradle-build.sh [out.apk]
#   bash android/gradle-build.sh --bundle [out.aab]    # Play upload artefact
#
# With no output path, the APK is copied to
# SpriteHollow-v<versionName>-release.apk. Version numbers come from
# android/app/build.gradle.kts, which release.sh bumps alongside src/util.js
# and the manifest.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"
# --bundle builds the Play upload artefact through the same staging, trimming,
# checks and temp-file retry as the APK. The APK is what sideloading and the
# smoke gate install and uses android/release.keystore; the bundle is what Play
# accepts and uses the upload key. KEYSTORE / KEYPASS / KS_ALIAS override either
# key, but a missing key fails the build instead of falling back to debug.
BUNDLE=0
if [ "${1:-}" = "--bundle" ]; then
  BUNDLE=1
  shift
fi
if [ "$BUNDLE" = 1 ]; then
  OUT="${1:-}"
  TASK=":app:bundleRelease"
  BUILT_REL="bundle/release/app-release.aab"
else
  OUT="${1:-}"
  TASK=":app:assembleRelease"
  BUILT_REL="apk/release/app-release.apk"
fi
# Keep this in step with releaseApkMaxBytes in app/build.gradle.kts and
# MAX_RELEASE_APK_BYTES in release.sh.
MAX_RELEASE_APK_BYTES=167772160
# Play rejects an install whose download passes 200 MB, and the bundle is what
# that figure is measured from. The trimmed tree lands near 105 MiB; a bundle
# that reports anywhere near this cap means the asset merge picked up dev art.
MAX_RELEASE_BUNDLE_BYTES=209715200
# Play upload key (alias hollow-upload). A certificate fingerprint is a public
# identifier, not a secret; this stops a debug-signed bundle from being
# uploaded. Override it only when rotating the upload key.
UPLOAD_CERT_SHA256="${UPLOAD_CERT_SHA256:-07:F6:41:13:BD:94:C4:5F:01:E6:E1:80:85:BC:FC:B0:FA:66:C2:6A:0B:72:AC:74:16:0A:80:0C:DB:82:77:AA}"
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/AppData/Local/Android/Sdk}}"
JAVA_HOME="${JAVA_HOME:-/c/Program Files/Android/Android Studio/jbr}"
export JAVA_HOME
export ANDROID_SDK_ROOT="$SDK"
export ANDROID_HOME="$SDK"

echo "==> Checking the pinned minifier and boot bundles"
python "$ROOT/tools/build-deps.py"
python "$ROOT/tools/boot-bundle.py" --check
# The launcher crops an adaptive icon to its centre 66dp, so art that looks
# right in a viewer can ship with the character's head sliced off. Check the
# layers before Gradle packages them.
echo "==> Checking the launcher icon layers"
python "$ROOT/tools/check-launcher-icon.py"

GRADLE="${GRADLE_BIN:-$HERE/gradlew}"
if [ ! -x "$GRADLE" ]; then
  GRADLE="$HOME/.gradle/wrapper/dists/gradle-9.6.0-bin/42k10rwplmzkhuboz9kdazi7s/gradle-9.6.0/bin/gradle"
fi
if [ ! -x "$GRADLE" ]; then
  echo "No Gradle launcher found. Run: gradle -p android wrapper --gradle-version 9.6.0" >&2
  exit 1
fi

echo "==> Building with Gradle"
# syncWebAssets now cleans and trims the staged tree as part of its own task,
# so a direct assembleRelease and this script produce the same packaged assets.
# OneDrive can hold a handle on a freshly written WebP for a moment, which
# leaves a .tmp file the sync task is then unable to delete. Clear those first
# and rebuild once if the task still trips over one, instead of failing the
# release on a file-system lock.
clear_staged_temps() {
  local stale
  for _ in 1 2 3 4 5 6; do
    stale="$(find "$HERE/assets" -name '*.tmp.*' -print -quit 2>/dev/null || true)"
    [ -z "$stale" ] && return 0
    find "$HERE/assets" -name '*.tmp.*' -delete 2>/dev/null || true
    sleep 1
  done
}
mkdir -p "$HERE/build"
BUILD_LOG="$HERE/build/gradle-build.log"
build_once() {
  clear_staged_temps
  set +e
  "$GRADLE" -p "$HERE" --no-daemon --console=plain "$TASK" 2>&1 | tee "$BUILD_LOG"
  local status=${PIPESTATUS[0]}
  set -e
  return $status
}
if ! build_once; then
  if grep -q 'Unable to delete file' "$BUILD_LOG"; then
    echo "==> A staged asset was still locked; clearing the leftovers and rebuilding once"
    build_once
  else
    echo "Gradle build failed." >&2
    exit 1
  fi
fi

BUILT="$HERE/app/build/outputs/$BUILT_REL"
[ -f "$BUILT" ] || { echo "Gradle did not produce $BUILT" >&2; exit 1; }

VERSION_NAME="$(sed -n 's/^[[:space:]]*versionName = "\([^"]*\)".*/\1/p' "$HERE/app/build.gradle.kts" | head -1)"
VERSION_CODE="$(sed -n 's/^[[:space:]]*versionCode = \([0-9][0-9]*\).*/\1/p' "$HERE/app/build.gradle.kts" | head -1)"
[ -n "$VERSION_NAME" ] && [ -n "$VERSION_CODE" ] || { echo "Could not read versionName/versionCode from app/build.gradle.kts" >&2; exit 1; }

if [ -z "$OUT" ]; then
  if [ "$BUNDLE" = 1 ]; then
    OUT="$ROOT/SpriteHollow-release.aab"
  else
    OUT="$ROOT/SpriteHollow-v$VERSION_NAME-release.apk"
  fi
fi

echo "==> Verifying Gradle output"
# Verify the build output before touching OUT, so a failed trim, signature or
# size check leaves any previous release in place. Re-check here too because
# :app:verifyReleaseArtifact can be excluded with -x.
if [ "$BUNDLE" = 1 ]; then
  # An .aab keeps its manifest as protobuf, so verify-apk.py cannot read it. What
  # a bundle can be graded on is that it carries a signed base module, names the
  # version being released, and packages exactly the staged web tree: the asset
  # merge caches its own copy, and a stale one silently ships the untrimmed dev
  # art (223 MiB instead of 105) that the APK never carries.
  KEYTOOL="${KEYTOOL:-$JAVA_HOME/bin/keytool.exe}"
  [ -x "$KEYTOOL" ] || KEYTOOL="$(command -v keytool || true)"
  SIGNER_SHA="$("$KEYTOOL" -printcert -jarfile "$BUILT" 2>/dev/null \
    | sed -n 's/.*SHA256: //p' | head -1 | tr -d '\r' || true)"
  [ -n "$SIGNER_SHA" ] || { echo "Bundle is not JAR-signed; refusing to publish it." >&2; exit 1; }
  EXPECTED_SHA="$(printf '%s' "$UPLOAD_CERT_SHA256" | tr 'a-f' 'A-F')"
  ACTUAL_SHA="$(printf '%s' "$SIGNER_SHA" | tr 'a-f' 'A-F')"
  if [ "$ACTUAL_SHA" != "$EXPECTED_SHA" ]; then
    echo "Bundle is signed by the wrong key." >&2
    echo "  expected upload cert SHA-256: $EXPECTED_SHA" >&2
    echo "  found signer cert SHA-256:    $ACTUAL_SHA" >&2
    exit 1
  fi
  python - "$BUILT" "$VERSION_NAME" "$VERSION_CODE" "$MAX_RELEASE_BUNDLE_BYTES" "$HERE/assets/www" <<'PY'
import os
import pathlib
import re
import sys
import zipfile

path, version_name, version_code, limit, staged = sys.argv[1:6]
limit = int(limit)
prefix = 'base/assets/www/'
staged_root = pathlib.Path(staged)
staged_files = {f.relative_to(staged_root).as_posix()
                for f in staged_root.rglob('*') if f.is_file()}

with zipfile.ZipFile(path) as bundle:
    names = bundle.namelist()
    if 'base/manifest/AndroidManifest.xml' not in names:
        raise SystemExit('bundle has no base/manifest/AndroidManifest.xml')
    if version_name.encode('utf-8') not in bundle.read('base/manifest/AndroidManifest.xml'):
        raise SystemExit('bundle manifest does not name version %s' % version_name)
    signed = [name for name in names if re.match(r'META-INF/[^/]+\.(RSA|EC|DSA)$', name)]
    if not signed:
        raise SystemExit('bundle is not signed')
    if prefix + 'index.html' not in names:
        raise SystemExit('bundle has no web shell (%sindex.html)' % prefix)
    packed = {name[len(prefix):] for name in names if name.startswith(prefix)}
    extra = sorted(packed - staged_files)
    missing = sorted(staged_files - packed)
    if extra:
        raise SystemExit('bundle packages %d file(s) the staged tree does not hold, so the asset merge is stale: %s'
                         % (len(extra), ', '.join(extra[:3])))
    if missing:
        raise SystemExit('bundle is missing %d staged file(s): %s'
                         % (len(missing), ', '.join(missing[:3])))

size = os.path.getsize(path)
if size > limit:
    raise SystemExit('bundle is %.1f MiB; Play measures the download against %.0f MiB'
                     % (size / 1048576, limit / 1048576))
print('Bundle OK: versionName %s / versionCode %s, signed by the upload key, %d staged files, %.1f MiB'
      % (version_name, version_code, len(staged_files), size / 1048576))
PY
else
  python "$HERE/verify-apk.py" "$BUILT" "$VERSION_NAME" "$VERSION_CODE" "$MAX_RELEASE_APK_BYTES"
fi

cp -f "$BUILT" "$OUT"

echo ""
if [ "$BUNDLE" = 1 ]; then echo "Bundle ready: $OUT"; else echo "APK ready: $OUT"; fi
