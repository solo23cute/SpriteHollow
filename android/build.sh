#!/usr/bin/env bash
# Build Sprite Hollow into an installable debug-signed APK.
# Requires: Android SDK build-tools 36+, platform android-36, a JDK, python.
# JDK 25+ needs build-tools 35+ because build-tools 34's D8 8.2 crashes there.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/AppData/Local/Android/Sdk}}"
JAVA_BIN="${JAVA_BIN:-/c/Program Files/Android/Android Studio/jbr/bin}"
BT="${ANDROID_BUILD_TOOLS:-$SDK/build-tools/36.0.0}"
AJ="${ANDROID_JAR:-$SDK/platforms/android-36/android.jar}"
OUT="${1:-$ROOT/SpriteHollow-fallback.apk}"
# This pipeline packs the fallback AuthBridge, so it must never overwrite the
# Gradle-made shipping APK (or a versioned archive).
case "$(basename "$OUT")" in
  SpriteHollow-release.apk|SpriteHollow-v*-release.apk)
    echo "Refusing to write $OUT: the aapt2 fallback is not a shipping build; use android/gradle-build.sh." >&2
    exit 1
    ;;
esac
KEYSTORE="${KEYSTORE:-$HERE/debug.keystore}"
KEYPASS="${KEYPASS:-spritehollow}"
KS_ALIAS="${KS_ALIAS:-spritehollow}"

echo "==> Checking the pinned minifier and boot bundles"
python "$ROOT/tools/build-deps.py"
python "$ROOT/tools/boot-bundle.py" --check

# Build-tools 34 ships D8 8.2, which crashes on the anonymous-class
# MethodParameters that JDK 25 emits even with --release 8. Prefer the newest
# installed D8; the aapt2/link steps still use $BT. If 34 is the only D8 and
# the JDK is 25+, stop before dexing with install guidance instead of letting
# D8 die with an internal exception.
D8_JAR="${ANDROID_D8_JAR:-}"
if [ -z "$D8_JAR" ]; then
  D8_JAR="$(ls -1 "$SDK"/build-tools/*/lib/d8.jar 2>/dev/null | sort -V | tail -1 || true)"
fi
D8_JAR="${D8_JAR:-$BT/lib/d8.jar}"

for tool in "$JAVA_BIN/java.exe" "$JAVA_BIN/javac.exe" "$JAVA_BIN/keytool.exe" "$BT/aapt2.exe" "$BT/zipalign.exe" "$D8_JAR" "$BT/lib/apksigner.jar" "$AJ"; do
  if [ ! -e "$tool" ]; then
    echo "Missing required tool: $tool" >&2
    exit 1
  fi
done

# The fallback above picks build-tools 34's d8.jar when no newer build-tools
# are installed. D8 8.2 cannot read the classes JDK 25 emits, so fail with a
# useful fix instead of a stack trace from inside the dexer.
D8_FROM_BT34=0
case "$D8_JAR" in
  "$SDK"/build-tools/34.*/lib/d8.jar) D8_FROM_BT34=1 ;;
esac
JAVA_MAJOR="$("$JAVA_BIN/javac.exe" -version 2>&1 \
  | sed -n 's/.*javac 1\.\([0-9][0-9]*\).*/\1/p;s/.*javac \([0-9][0-9]*\).*/\1/p' \
  | head -1)"
if [ "$D8_FROM_BT34" = "1" ] && [ -n "$JAVA_MAJOR" ] && [ "$JAVA_MAJOR" -ge 25 ]; then
  cat >&2 <<EOF
ERROR: only build-tools 34's D8 was found, and its D8 8.2 crashes under JDK $JAVA_MAJOR.

Install Android SDK Build-Tools 35.0.0 or newer, then rerun this build:
  sdkmanager "build-tools;35.0.0"

In Android Studio: SDK Manager > SDK Tools > Android SDK Build-Tools.
Alternatively, point ANDROID_D8_JAR at a newer d8.jar.
EOF
  exit 1
fi

# atlas.html is generated and tracked. A tree without a non-empty copy is a
# broken checkout; generating it mid-build would hide that and make the APK
# disagree with the commit. Fail before anything is staged instead.
if [ ! -s "$ROOT/atlas.html" ]; then
  echo "ERROR: atlas.html is missing or empty. Generate it, then rebuild:" >&2
  echo "       python tools/build-atlas.py" >&2
  exit 1
fi

 echo "==> Copying web game into assets"
rm -rf "$HERE/assets/www"
mkdir -p "$HERE/assets/www"
cp "$ROOT/index.html" "$ROOT/atlas.html" "$ROOT/wiki.html" "$ROOT/native-breeds.html" "$ROOT/cosmos.html" "$ROOT/codex.html" "$ROOT/hollowdex.html" "$ROOT/puffledex.html" "$ROOT/styles.css" "$ROOT/styles-arcade.css" "$ROOT/styles-hollow-home.css" "$ROOT/styles-spirit-ui.css" "$ROOT/styles-kingdom.css" "$ROOT/styles-puffle-book.css" "$ROOT/styles-sprite-puffles.css" "$ROOT/icon.png" "$ROOT/favicon.ico" "$HERE/assets/www/"
# The boot bundles already contain every module minified; staging the raw
# sources as well put ~1.7 MiB of duplicates in the APK. Keep boot/ and the
# lumi-hi stub the packaging step rewrites, mirroring syncWebAssets.
cp -R "$ROOT/src" "$HERE/assets/www/src"
# Keep the plain-script helpers the WebView pages load directly: the Lumi stub,
# vault tables, native portraits and pulse UI.
find "$HERE/assets/www/src" -name '*.js' ! -path '*/src/boot/*' ! -name 'lumi-hi.js' ! -name 'codex-breeds.js' ! -name 'monarch-record.js' ! -name 'native-portrait.min.js' ! -name 'pulse-ui.js' ! -name 'sprite-puffles-data.js' ! -name 'sprite-puffles-art.js' ! -name 'sprite-puffles.js' ! -name 'puffle-book-data.js' ! -name 'puffle-book-art.js' -delete
# Shipped art and atlas data live in assets/; the WebView can only load files
# inside www/, so the same folder is copied under it.
if [ -d "$ROOT/assets" ]; then
  mkdir -p "$HERE/assets/www/assets"
  cp -R "$ROOT/assets/." "$HERE/assets/www/assets/"
  # The brand audit's bookkeeping (asset hashes, derived palette) is build
  # metadata, not something the WebView loads. syncWebAssets excludes it too.
  rm -f "$HERE/assets/www/assets/brand/manifest.json" \
        "$HERE/assets/www/assets/brand/palette.json"
  # shrink-lumi-assets.py leaves .<name>.tmp.webp scratch files beside its
  # targets, and OneDrive can hold a handle on one after the tool exits. They
  # were being copied into the APK, and the next Gradle Sync then failed to
  # delete the locked copy. syncWebAssets excludes the same pattern.
  find "$HERE/assets/www" -name '*.tmp.*' -delete 2>/dev/null || true
fi
# The master atlas and its config live under freebuff/assets/sprite-hollow; the
# WebView reaches them through www/, so that folder is mirrored too.
if [ -d "$ROOT/freebuff" ]; then
  mkdir -p "$HERE/assets/www/freebuff"
  cp -R "$ROOT/freebuff/." "$HERE/assets/www/freebuff/"
fi

echo "==> Trimming packaged Lumi assets"
# Keep the fallback shell build in step with gradle-build.sh: the 512 px pack
# is a local download-sized extra, and the remaining sheets lose their unused
# tiers and source-art folders before aapt2 sees them.
if [ -d "$HERE/assets/www/assets/lumi" ]; then
  rm -rf "$HERE/assets/www/assets/lumi/hi"
  printf "window.LUMI_HI_SLOTS = [];\nwindow.LUMI_MIN_TIER = 128;\nwindow.LUMI_KIT_EXT = 'webp';\n" > "$HERE/assets/www/src/lumi-hi.js"
  python "$HERE/shrink-lumi-assets.py" "$HERE/assets/www/assets/lumi"
fi

echo "==> Compiling Android resources"
rm -rf "$HERE/build"
mkdir -p "$HERE/build/gen" "$HERE/build/classes" "$HERE/build/dex"
"$BT/aapt2.exe" compile --dir "$HERE/res" -o "$HERE/build/res.zip"

echo "==> Linking APK shell"
"$BT/aapt2.exe" link \
  -o "$HERE/build/app-unsigned.apk" \
  -I "$AJ" \
  --manifest "$HERE/AndroidManifest.xml" \
  -A "$HERE/assets" \
  --java "$HERE/build/gen" \
  --min-sdk-version 26 \
  --target-sdk-version 36 \
  --version-code 225 \
  --version-name 4.9.97 \
  "$HERE/build/res.zip"

echo "==> Compiling Java (fallback shell: native Google sign-in disabled)"
# This pipeline only has android.jar, so the real AuthBridge (which links
# Google Play Services) cannot compile here. Use the stand-in from
# fallback-src instead; MainActivity keeps the HollowAuth interface and the
# page gets a clear "not included" response instead of a broken promise.
SOURCES=()
for src in "$HERE"/src/com/spritehollow/game/*.java; do
  if [ "$(basename "$src")" = "AuthBridge.java" ]; then
    continue
  fi
  SOURCES+=("$src")
done
SOURCES+=("$HERE/fallback-src/com/spritehollow/game/AuthBridge.java")
"$JAVA_BIN/javac.exe" --release 8 -Xlint:-options -classpath "$AJ" \
  -d "$HERE/build/classes" "${SOURCES[@]}"

echo "==> Dexing"
(
  cd "$HERE"
  "$JAVA_BIN/java.exe" -cp "$D8_JAR" com.android.tools.r8.D8 \
    --lib "$AJ" --release --min-api 26 --output build/dex \
    $(find build/classes -name '*.class')
)

echo "==> Packaging classes.dex"
# Repack into a fresh archive instead of appending to aapt2's zip: appending
# leaves duplicate-name and header-mismatch warnings behind, and repeating a
# build could add classes.dex twice.
python - "$HERE/build/app-unsigned.apk" "$HERE/build/dex/classes.dex" "$HERE/build/packaged.apk" <<'PY'
import os, sys, zipfile
src, dex, out = sys.argv[1], sys.argv[2], sys.argv[3]
with zipfile.ZipFile(src) as zin, zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as zout:
    for info in zin.infolist():
        if info.filename == 'classes.dex':
            continue
        zout.writestr(info, zin.read(info.filename))
    zout.write(dex, 'classes.dex')
os.replace(out, src)
PY

echo "==> Aligning"
"$BT/zipalign.exe" -f 4 "$HERE/build/app-unsigned.apk" "$HERE/build/app-aligned.apk"

if [ ! -f "$KEYSTORE" ]; then
  if [ "$KEYSTORE" != "$HERE/debug.keystore" ]; then
    echo "Missing release keystore: $KEYSTORE" >&2
    exit 1
  fi
  echo "==> Creating local signing key"
  "$JAVA_BIN/keytool.exe" -genkeypair -noprompt \
    -keystore "$KEYSTORE" -storepass "$KEYPASS" -keypass "$KEYPASS" \
    -alias spritehollow -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Sprite Hollow, O=Sprite Hollow, C=US"
fi

echo "==> Signing"
"$JAVA_BIN/java.exe" -jar "$BT/lib/apksigner.jar" sign \
  --ks "$KEYSTORE" --ks-pass "pass:$KEYPASS" --key-pass "pass:$KEYPASS" \
  --ks-key-alias "$KS_ALIAS" \
  --out "$OUT" "$HERE/build/app-aligned.apk"

echo "==> Verifying"
"$JAVA_BIN/java.exe" -jar "$BT/lib/apksigner.jar" verify --print-certs "$OUT"
"$BT/aapt2.exe" dump badging "$OUT" | head -4

echo "==> Smoke test"
if [ "${SKIP_SMOKE:-0}" = "1" ]; then
  echo "    skipped (SKIP_SMOKE=1)"
else
  SMOKE_ADB="$SDK/platform-tools/adb.exe"
  [ -x "$SMOKE_ADB" ] || SMOKE_ADB="$(command -v adb || true)"
  DEVICE=""
  if [ -n "$SMOKE_ADB" ]; then
    DEVICE="$("$SMOKE_ADB" devices | awk 'NR > 1 && $2 == "device" { print $1; exit }')"
  fi
  if [ -z "$DEVICE" ]; then
    echo "    skipped: no device or emulator attached"
  else
    # Native tools (aapt2, python.exe) need Windows paths; adb needs path
    # conversion off so an intent name is not rewritten. Convert explicitly
    # instead of exporting MSYS_NO_PATHCONV for the whole build.
    SMOKE_PY="$HERE/smoke-test.py"
    SMOKE_APK="$OUT"
    SMOKE_SDK="$SDK"
    if command -v cygpath >/dev/null 2>&1; then
      SMOKE_PY="$(cygpath -w "$SMOKE_PY")"
      SMOKE_APK="$(cygpath -w "$SMOKE_APK")"
      SMOKE_SDK="$(cygpath -w "$SMOKE_SDK")"
    fi
    MSYS_NO_PATHCONV=1 "$SMOKE_ADB" install -r "$SMOKE_APK" >/dev/null
    MSYS_NO_PATHCONV=1 "$SMOKE_ADB" shell am force-stop com.spritehollow.game
    MSYS_NO_PATHCONV=1 "$SMOKE_ADB" shell am start -n com.spritehollow.game/.MainActivity >/dev/null
    # A newly installed app needs several seconds to bring its WebView up; a
    # fixed sleep fails the first run with "App is not running".
    start_game() {
      MSYS_NO_PATHCONV=1 "$SMOKE_ADB" shell am force-stop com.spritehollow.game >/dev/null 2>&1 || true
      MSYS_NO_PATHCONV=1 "$SMOKE_ADB" shell am start -n com.spritehollow.game/.MainActivity >/dev/null
    }
    wait_for_webview() {
      for _ in $(seq 1 30); do
        if MSYS_NO_PATHCONV=1 "$SMOKE_ADB" shell cat /proc/net/unix 2>/dev/null | grep -q webview_devtools_remote_; then
          return 0
        fi
        sleep 2
      done
      return 1
    }
    wait_for_webview || echo "    WebView socket not seen yet; trying the smoke test anyway"
    for size in ${SMOKE_SIZES:-320x720 411x866 1366x768}; do
      echo "    ${size%x*}x${size#*x}"
      if ! ANDROID_SDK_ROOT="$SMOKE_SDK" python "$SMOKE_PY" \
        --width "${size%x*}" --height "${size#*x}" --no-shots; then
        echo "    retrying once after restarting the app"
        start_game
        wait_for_webview || true
        ANDROID_SDK_ROOT="$SMOKE_SDK" python "$SMOKE_PY" \
          --width "${size%x*}" --height "${size#*x}" --no-shots
      fi
    done
  fi
fi

echo ""
echo "APK ready: $OUT"
