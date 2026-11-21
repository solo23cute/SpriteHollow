#!/usr/bin/env bash
# Build Sprite Hollow with Gradle (Android Gradle Plugin).
#
# This is the release build path; android/build.sh keeps the original aapt2
# pipeline as a fallback for machines without a Gradle distribution.
#
#   bash android/gradle-build.sh [out.apk]
#
# Version numbers come from android/app/build.gradle.kts, which release.sh
# bumps alongside src/util.js and the manifest.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"
OUT="${1:-$ROOT/SpriteHollow-release.apk}"
# Keep this in step with releaseApkMaxBytes in app/build.gradle.kts and
# MAX_RELEASE_APK_BYTES in release.sh.
MAX_RELEASE_APK_BYTES=167772160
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
  "$GRADLE" -p "$HERE" --no-daemon --console=plain :app:assembleRelease 2>&1 | tee "$BUILD_LOG"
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

BUILT="$HERE/app/build/outputs/apk/release/app-release.apk"
[ -f "$BUILT" ] || { echo "Gradle did not produce $BUILT" >&2; exit 1; }

VERSION_NAME="$(sed -n 's/^[[:space:]]*versionName = "\([^"]*\)".*/\1/p' "$HERE/app/build.gradle.kts" | head -1)"
VERSION_CODE="$(sed -n 's/^[[:space:]]*versionCode = \([0-9][0-9]*\).*/\1/p' "$HERE/app/build.gradle.kts" | head -1)"
[ -n "$VERSION_NAME" ] && [ -n "$VERSION_CODE" ] || { echo "Could not read versionName/versionCode from app/build.gradle.kts" >&2; exit 1; }

echo "==> Verifying Gradle output"
# Verify the build output before touching OUT. The default destination is the
# tracked shipping APK, so a failed trim or size check must leave the previous
# release in place. Re-check here too because :app:verifyReleaseArtifact can be
# excluded with -x.
python "$HERE/verify-apk.py" "$BUILT" "$VERSION_NAME" "$VERSION_CODE" "$MAX_RELEASE_APK_BYTES"

cp -f "$BUILT" "$OUT"

echo ""
echo "APK ready: $OUT"
