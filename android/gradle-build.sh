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
OUT="${1:-$ROOT/SpriteHollow.apk}"
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/AppData/Local/Android/Sdk}}"
JAVA_HOME="${JAVA_HOME:-/c/Program Files/Android/Android Studio/jbr}"
export JAVA_HOME
export ANDROID_SDK_ROOT="$SDK"
export ANDROID_HOME="$SDK"

GRADLE="${GRADLE_BIN:-$HERE/gradlew}"
if [ ! -x "$GRADLE" ]; then
  GRADLE="$HOME/.gradle/wrapper/dists/gradle-9.6.0-bin/42k10rwplmzkhuboz9kdazi7s/gradle-9.6.0/bin/gradle"
fi
if [ ! -x "$GRADLE" ]; then
  echo "No Gradle launcher found. Run: gradle -p android wrapper --gradle-version 9.6.0" >&2
  exit 1
fi

echo "==> Building with Gradle"
"$GRADLE" -p "$HERE" --no-daemon --console=plain :app:assembleRelease

BUILT="$HERE/app/build/outputs/apk/release/app-release.apk"
[ -f "$BUILT" ] || { echo "Gradle did not produce $BUILT" >&2; exit 1; }
cp -f "$BUILT" "$OUT"

echo "==> Verifying"
"$SDK/build-tools/34.0.0/aapt2.exe" dump badging "$OUT" | head -4

echo ""
echo "APK ready: $OUT"
