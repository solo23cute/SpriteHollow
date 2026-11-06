#!/usr/bin/env bash
# Run the Sprite Hollow smoke test on a physical phone over wireless debugging.
#
# First pair once (Android 11+): Settings -> Developer options ->
# Wireless debugging -> Pair device with pairing code. Then:
#
#   bash android/device-test.sh --pair 192.168.1.40:37123 123456 192.168.1.40:41000
#   bash android/device-test.sh 192.168.1.40:41000
#
# The port changes every time wireless debugging restarts, so re-run the
# pairing command whenever `adb connect` starts refusing the address.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/AppData/Local/Android/Sdk}}"
ADB="${ADB:-$SDK/platform-tools/adb.exe}"
[ -x "$ADB" ] || ADB="$SDK/platform-tools/adb"

usage() {
  cat <<'EOF'
Usage: android/device-test.sh [--pair <ip:pair-port> <code>] <ip:port>

  --pair <ip:pair-port> <code>  pair this computer with the phone once
  <ip:port>                     wireless-debugging address shown on the phone

Runs android/smoke-test.py on the phone at 411x866 and 1366x768 and saves
screenshots as device-phone.png / device-wide.png.
EOF
}

if [ "${1:-}" = "--help" ] || [ "${1:-}" = "-h" ] || [ $# -eq 0 ]; then
  usage
  exit 1
fi

if [ "${1:-}" = "--pair" ]; then
  [ $# -ge 4 ] || { usage; exit 1; }
  echo "==> Pairing with $2"
  "$ADB" pair "$2" "$3"
  shift 3
fi

ADDR="${1:?missing <ip:port>}"
export ANDROID_SERIAL="$ADDR"

echo "==> Connecting to $ADDR"
"$ADB" connect "$ADDR"
"$ADB" wait-for-device

echo "==> Device"
"$ADB" devices -l | sed -n '1,4p'

echo "==> Phone metrics 411x866"
python "$ROOT/android/smoke-test.py" --width 411 --height 866 --shots "$HERE/device-phone"

echo "==> Wide metrics 1366x768"
python "$ROOT/android/smoke-test.py" --width 1366 --height 768 --shots "$HERE/device-wide"

echo "==> Done. Screenshots: android/device-phone*.png and android/device-wide*.png"
