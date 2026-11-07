#!/usr/bin/env bash
# Build Sprite Hollow into an installable debug-signed APK.
# Requires: Android SDK build-tools 34+, platform android-35, a JDK, python.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/AppData/Local/Android/Sdk}}"
JAVA_BIN="${JAVA_BIN:-/c/Program Files/Android/Android Studio/jbr/bin}"
BT="${ANDROID_BUILD_TOOLS:-$SDK/build-tools/34.0.0}"
AJ="${ANDROID_JAR:-$SDK/platforms/android-35/android.jar}"
OUT="${1:-$ROOT/SpriteHollow.apk}"
KEYSTORE="${KEYSTORE:-$HERE/debug.keystore}"
KEYPASS="${KEYPASS:-spritehollow}"
KS_ALIAS="${KS_ALIAS:-spritehollow}"

for tool in "$JAVA_BIN/java.exe" "$JAVA_BIN/javac.exe" "$JAVA_BIN/keytool.exe" "$BT/aapt2.exe" "$BT/zipalign.exe" "$BT/lib/d8.jar" "$BT/lib/apksigner.jar" "$AJ"; do
  if [ ! -e "$tool" ]; then
    echo "Missing required tool: $tool" >&2
    exit 1
  fi
done

echo "==> Copying web game into assets"
rm -rf "$HERE/assets/www"
mkdir -p "$HERE/assets/www"
cp "$ROOT/index.html" "$ROOT/styles.css" "$ROOT/styles-arcade.css" "$ROOT/styles-hollow-home.css" "$ROOT/manifest.webmanifest" "$ROOT/icon.svg" "$HERE/assets/www/"
cp -R "$ROOT/src" "$HERE/assets/www/src"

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
  --target-sdk-version 34 \
  --version-code 188 \
  --version-name 4.9.60 \
  "$HERE/build/res.zip"

echo "==> Compiling Java"
"$JAVA_BIN/javac.exe" --release 8 -Xlint:-options -classpath "$AJ" \
  -d "$HERE/build/classes" "$HERE"/src/com/spritehollow/game/*.java

echo "==> Dexing"
(
  cd "$HERE"
  "$JAVA_BIN/java.exe" -cp "$BT/lib/d8.jar" com.android.tools.r8.D8 \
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
    for size in ${SMOKE_SIZES:-411x866 1366x768}; do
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
