#!/usr/bin/env bash
# Cut a Sprite Hollow release: bump the version everywhere, refresh cache
# busters for changed assets, rebuild the APK (and, with --bundle, the Play
# upload AAB), gate it with the emulator smoke test, then commit and tag
# v<version>.
#
#   bash android/release.sh 4.9.47 -m "One line about the release"
#   bash android/release.sh 4.9.47 --dry-run      # show the bump, change nothing
#   bash android/release.sh 4.9.47 --push         # also push main and the tag
#   bash android/release.sh 4.9.47 --bundle       # also build the Play upload AAB
#
# Flags: --bundle  --dry-run  --no-smoke  --no-startup-gate  --skip-gate  --allow-dirty  --push
# Env:   STARTUP_GATE_ALLOW_EMULATOR=1 lets the startup gate grade an emulator
#        (a development check; phone timings are still the real gate)
#        STARTUP_GATE_PREFLIGHT=0 skips the pre-build save check
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

# Checked before the argument loop: VERSION takes $1 first, so --help used to
# fall through to the version check and print only the usage line.
case "${1:-}" in
  -h|--help) sed -n '2,14p' "$0"; exit 0 ;;
esac

VERSION="${1:-}"
[ $# -gt 0 ] && shift
SUMMARY=""
DRY_RUN=0
RUN_SMOKE=1
RUN_STARTUP_GATE=1
RUN_GATE=1
ALLOW_DIRTY=0
PUSH=0
BUILD_BUNDLE=0
while [ $# -gt 0 ]; do
  case "$1" in
    -m|--message) SUMMARY="${2:-}"; shift 2 ;;
    --dry-run) DRY_RUN=1; shift ;;
    --no-smoke) RUN_SMOKE=0; shift ;;
    --no-startup-gate) RUN_STARTUP_GATE=0; shift ;;
    --skip-gate) RUN_GATE=0; shift ;;
    --allow-dirty) ALLOW_DIRTY=1; shift ;;
    --push) PUSH=1; shift ;;
    --bundle) BUILD_BUNDLE=1; shift ;;
    -h|--help) sed -n '2,14p' "$0"; exit 0 ;;
    *) echo "Unknown option: $1" >&2; exit 2 ;;
  esac
done

usage() {
  echo "Usage: bash android/release.sh <version> [-m \"summary\"] [--bundle] [--dry-run] [--no-smoke] [--no-startup-gate] [--skip-gate] [--allow-dirty] [--push]" >&2
  exit 2
}
printf '%s' "$VERSION" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$' || usage

TAG="v$VERSION"
# Resolve the SDK once: gradle-build.sh exports it for its own verify, but the
# release script's second verify and the smoke gate run after that subshell.
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/AppData/Local/Android/Sdk}}"
export ANDROID_SDK_ROOT="$SDK" ANDROID_HOME="$SDK"
# 160 MiB leaves headroom over the current 131 MiB release while rejecting the
# untrimmed ~241 MiB Gradle output. Keep this in step with releaseApkMaxBytes
# in android/app/build.gradle.kts and MAX_RELEASE_APK_BYTES in gradle-build.sh.
MAX_RELEASE_APK_BYTES=167772160
PREV_VERSION="$(sed -n "s/^const APP_VERSION = '\([0-9.]*\)';.*/\1/p" src/util.js | head -1)"
PREV_CODE="$(sed -n 's/.*android:versionCode="\([0-9]*\)".*/\1/p' android/AndroidManifest.xml | head -1)"
[ -n "$PREV_VERSION" ] || { echo "Could not read APP_VERSION from src/util.js" >&2; exit 1; }
[ -n "$PREV_CODE" ] || { echo "Could not read versionCode from android/AndroidManifest.xml" >&2; exit 1; }
NEXT_CODE=$((PREV_CODE + 1))

git rev-parse -q --verify "refs/tags/$TAG" >/dev/null && { echo "Tag $TAG already exists." >&2; exit 1; }
[ "$PREV_VERSION" != "$VERSION" ] || { echo "The app is already version $VERSION." >&2; exit 1; }
if [ "$ALLOW_DIRTY" != 1 ] && [ -n "$(git status --porcelain)" ]; then
  echo "Working tree has uncommitted changes; commit or stash them first (or pass --allow-dirty)." >&2
  exit 1
fi

# Only the canonical APK may be tracked. This catches the legacy root name,
# the aapt2 fallback, old versioned archives, and any stray APK added to the
# index before a release commit.
EXTRA_APKS="$(git ls-files '*.apk' | grep -v '^SpriteHollow-release\.apk$' || true)"
if [ -n "$EXTRA_APKS" ]; then
  echo "Refusing release: only SpriteHollow-release.apk may be tracked, found:" >&2
  printf '%s\n' "$EXTRA_APKS" >&2
  echo "Remove the other APK(s) from the index before releasing." >&2
  exit 1
fi

# The startup gate grades a returning launch, so a save that is not the tracked
# fixture fails it only after the APK is built and the smoke gate has shot every
# size. Asking the device first turns that ten-minute loss into a ten-second one.
if [ "$RUN_STARTUP_GATE" = 1 ] && [ "${STARTUP_GATE_PREFLIGHT:-1}" = 1 ] \
    && [ "${STARTUP_GATE_MODE:-returning}" = "returning" ]; then
  echo "==> Startup gate preflight"
  PREFLIGHT_ADB="$SDK/platform-tools/adb.exe"
  [ -x "$PREFLIGHT_ADB" ] || PREFLIGHT_ADB="$(command -v adb || true)"
  [ -n "$PREFLIGHT_ADB" ] || { echo "adb not found; cannot preflight the startup gate (or pass --no-startup-gate)." >&2; exit 1; }
  PREFLIGHT_DEVICE="$(MSYS_NO_PATHCONV=1 "$PREFLIGHT_ADB" devices | awk 'NR > 1 && $2 == "device" { print $1; exit }')"
  [ -n "$PREFLIGHT_DEVICE" ] || { echo "No device or emulator attached; start one or pass --no-startup-gate." >&2; exit 1; }
  if ! python "$ROOT/android/cold-start.py" --mode returning --preflight \
      --device "$PREFLIGHT_DEVICE"; then
    echo "Startup gate preflight failed; nothing was built, committed or tagged." >&2
    exit 1
  fi
fi

echo "==> Checking the pinned minifier and boot bundles"
python "$ROOT/tools/build-deps.py"
python "$ROOT/tools/boot-bundle.py" --check

# The release commit is a commit, so it follows the same rule as every other
# commit: the full gate passes first. `--skip-gate` exists for a documented
# emergency, not for a normal release. A dry run only shows the bump, so it
# deliberately does not pay for a twenty-minute gate.
if [ "$RUN_GATE" = 1 ] && [ "$DRY_RUN" != 1 ]; then
  echo "==> Full test gate"
  python "$ROOT/tools/gate.py"
else
  echo "==> Full test gate skipped (--skip-gate or --dry-run)"
fi

CHANGED_LIST="$(mktemp)"
FILES="src/util.js android/AndroidManifest.xml android/build.sh android/app/build.gradle.kts index.html README.md"
# Restore one path at a time: a single untracked or missing path makes the
# whole multi-path checkout fail, which once left a dry run's version bump in
# place across every tracked file.
restore_files() {
  for f in $FILES; do git checkout -- "$f" 2>/dev/null || true; done
}
trap 'rm -f "$CHANGED_LIST"' EXIT

echo "==> Bumping $PREV_VERSION/$PREV_CODE to $VERSION/$NEXT_CODE"
python - "$VERSION" "$NEXT_CODE" <<'PY'
import io, re, sys

version, code = sys.argv[1], sys.argv[2]


def sub(path, pattern, repl):
    text = io.open(path, encoding='utf-8').read()
    new, count = re.subn(pattern, repl, text, count=1)
    if not count:
        sys.exit('No match for %r in %s' % (pattern, path))
    io.open(path, 'w', encoding='utf-8', newline='\n').write(new)


sub('src/util.js', r"const APP_VERSION = '[0-9.]+';", "const APP_VERSION = '%s';" % version)
sub('android/AndroidManifest.xml', r'android:versionCode="\d+"', 'android:versionCode="%s"' % code)
sub('android/AndroidManifest.xml', r'android:versionName="[0-9.]+"', 'android:versionName="%s"' % version)
sub('android/build.sh', r'--version-code \d+', '--version-code %s' % code)
sub('android/build.sh', r'--version-name [0-9.]+', '--version-name %s' % version)
sub('android/app/build.gradle.kts', r'versionCode = \d+', 'versionCode = %s' % code)
sub('android/app/build.gradle.kts', r'versionName = "[0-9.]+"', 'versionName = "%s"' % version)
# README is written later, once the built APK's size and checksum are known, and
# into the new version's own section: rewriting the first bullet in the file
# used to stamp the previous release's line with the new version.
PY

echo "==> Refreshing cache busters for changed assets"
PREV_TAG="$(git describe --tags --abbrev=0 2>/dev/null || true)"
if [ -n "$PREV_TAG" ]; then
  git diff --name-only "$PREV_TAG"..HEAD > "$CHANGED_LIST" || true
else
  git ls-files > "$CHANGED_LIST"
fi
# The list arrives on stdin: a POSIX /tmp path from mktemp does not exist for
# the Windows python that would otherwise be asked to open it, which aborted
# the release right after the version files had already been rewritten.
python - "$VERSION" "$PREV_VERSION" < "$CHANGED_LIST" <<'PY'
import io, re, sys

version, prev_version = sys.argv[1], sys.argv[2]
changed = set(sys.stdin.read().split())
path = 'index.html'
html = io.open(path, encoding='utf-8').read()


def bust(match):
    head, url, query = match.group(1), match.group(2), match.group(3) or ''
    # Assets without a buster are intentionally unbusted: adding one here would
    # rewrite most of index.html on every release.
    if not re.search(r'\.(js|css)$', url) or not query:
        return match.group(0)
    value = query[3:]
    # A stale ?v= is worse than a redundant one, so any asset already stamped
    # with a version we are leaving behind gets the new number.
    if value == prev_version or url in changed:
        if re.fullmatch(r'\d+', value):
            value = str(int(value) + 1)
        else:
            value = version
    return '%s="%s?v=%s"' % (head, url, value)


new, count = re.subn(r'(src|href)="([^"?]+)(\?v=[^"]*)?"', bust, html)
if new != html:
    io.open(path, 'w', encoding='utf-8', newline='\n').write(new)
print('    %d asset tags checked' % count)
PY

if [ -n "$SUMMARY" ]; then
  echo "==> Adding the changelog entry"
  python - "$VERSION" "$SUMMARY" <<'PY'
import io, re, sys

version, summary = sys.argv[1], sys.argv[2]
path = 'README.md'
text = io.open(path, encoding='utf-8').read()
if re.search(r'^## %s\b' % re.escape(version), text, re.M):
    sys.exit(0)
entry = '## %s %s\n\n' % (version, summary)
match = re.search(r'^## \d+\.\d+\.\d+ ', text, re.M)
if not match:
    sys.exit('No changelog heading found in README.md')
text = text[:match.start()] + entry + text[match.start():]
io.open(path, 'w', encoding='utf-8', newline='\n').write(text)
PY
fi

if [ "$DRY_RUN" = 1 ]; then
  echo "==> Dry run: this is what the bump changes"
  git --no-pager diff --stat
  git --no-pager diff -- src/util.js android/AndroidManifest.xml android/build.sh | head -40
  restore_files
  echo "Dry run finished; nothing was changed and nothing was built."
  exit 0
fi

# The version lives in src/util.js, which is part of the boot bundle; rebuild it
# after the bump or the build's own --check rejects the release as stale.
echo "==> Rebuilding the boot bundle for $VERSION"
python "$ROOT/tools/boot-bundle.py"

# OneDrive can keep a handle on a freshly written WebP for a moment, and a
# Gradle daemon from an earlier invocation can hold the same handle even though
# every build here runs --no-daemon. Sync then cannot delete the file it is
# replacing and reports "Unable to delete file". That is a file-system race,
# not a build failure: stop the daemons, clear the scratch files, try once more.
clear_gradle_asset_locks() {
  local launcher="$ROOT/android/gradlew"
  if [ ! -x "$launcher" ]; then
    launcher="$(command -v gradle || true)"
  fi
  if [ -n "$launcher" ]; then
    "$launcher" --stop >/dev/null 2>&1 || true
  fi
  find "$ROOT/android/assets" -name '*.tmp.*' -delete 2>/dev/null || true
  sleep "${LOCK_SETTLE_SECONDS:-2}"
}

echo "==> Building SpriteHollow-release.apk"
if ! SKIP_SMOKE=1 bash android/gradle-build.sh "$ROOT/SpriteHollow-release.apk"; then
  BUILD_LOG="$ROOT/android/build/gradle-build.log"
  if grep -qE 'Unable to delete (file|directory)|Failed to delete|being used by another process' \
      "$BUILD_LOG" 2>/dev/null; then
    echo "==> A staged asset was locked; stopping Gradle, clearing it, retrying once" >&2
    clear_gradle_asset_locks
    SKIP_SMOKE=1 bash android/gradle-build.sh "$ROOT/SpriteHollow-release.apk"
  else
    echo "Build failed for a reason other than an asset lock; nothing was committed." >&2
    exit 1
  fi
fi

# The committed APK is what ships, so ask the binary what it is before anything
# else runs. A build that silently kept the previous version must not reach the
# commit, the tag, or the archive.
echo "==> Checking the built APK's version"
python android/verify-apk.py "$ROOT/SpriteHollow-release.apk" "$VERSION" "$NEXT_CODE" "$MAX_RELEASE_APK_BYTES"

if [ "$BUILD_BUNDLE" = 1 ]; then
  echo "==> Building SpriteHollow-release.aab"
  if ! SKIP_SMOKE=1 bash android/gradle-build.sh --bundle "$ROOT/SpriteHollow-release.aab"; then
    echo "AAB build failed; nothing was committed or tagged." >&2
    exit 1
  fi
fi

if [ "$RUN_SMOKE" = 1 ]; then
  echo "==> Smoke gate"
  ADB_BIN="$SDK/platform-tools/adb.exe"
  [ -x "$ADB_BIN" ] || ADB_BIN="$(command -v adb || true)"
  [ -n "$ADB_BIN" ] || { echo "adb not found; cannot run the smoke gate (or pass --no-smoke)." >&2; exit 1; }
  DEVICE="$("$ADB_BIN" devices | awk 'NR > 1 && $2 == "device" { print $1; exit }')"
  [ -n "$DEVICE" ] || { echo "No device or emulator attached; start one or pass --no-smoke." >&2; exit 1; }
  export ANDROID_SERIAL="$DEVICE" ANDROID_SDK_ROOT="$SDK"
  adb_dev() { MSYS_NO_PATHCONV=1 "$ADB_BIN" -s "$DEVICE" "$@"; }
  # A wedged emulator still accepts adb connections but never answers them, and
  # an unbounded adb call then hangs the release instead of failing it.
  adb_bounded() { MSYS_NO_PATHCONV=1 timeout "${ADB_TIMEOUT:-20}" "$ADB_BIN" -s "$DEVICE" "$@"; }
  # A sleeping display makes Page.captureScreenshot hang and wedges devtools,
  # which looks like a smoke failure long after the real cause.
  adb_dev shell svc power stayon true >/dev/null 2>&1 || true
  adb_dev shell settings put system screen_off_timeout 1800000 >/dev/null 2>&1 || true
  adb_dev shell input keyevent KEYCODE_WAKEUP >/dev/null 2>&1 || true
  adb_dev shell wm dismiss-keyguard >/dev/null 2>&1 || true
  adb_dev forward --remove-all >/dev/null 2>&1 || true
  # adb.exe is a Windows binary, so a POSIX path from this shell does not exist
  # for it; build.sh converts the same way.
  APK_PATH="$ROOT/SpriteHollow-release.apk"
  if command -v cygpath >/dev/null 2>&1; then
    APK_PATH="$(cygpath -w "$APK_PATH")"
  fi
  if ! adb_dev install -r "$APK_PATH" >/dev/null 2>&1; then
    # A build signed with another key blocks an in-place update; the emulator's
    # save is disposable, so replace the app outright.
    echo "    install -r refused (differently signed build installed); reinstalling from scratch"
    adb_dev uninstall com.spritehollow.game >/dev/null 2>&1 || true
    adb_dev install "$APK_PATH" >/dev/null
  fi
  INSTALLED="$(adb_dev shell dumpsys package com.spritehollow.game 2>/dev/null \
    | sed -n 's/.*versionName=\([0-9.]*\).*/\1/p' | head -1)"
  [ "$INSTALLED" = "$VERSION" ] || { echo "Installed app reports $INSTALLED, expected $VERSION; the gate would test the wrong build." >&2; exit 1; }
  adb_dev shell am force-stop com.spritehollow.game >/dev/null 2>&1 || true
  adb_dev shell am start -n com.spritehollow.game/.MainActivity >/dev/null

  forward_webview() {
    local sock
    sock="$(adb_bounded shell cat /proc/net/unix 2>/dev/null | grep -o 'webview_devtools_remote_[0-9]*' | head -1)"
    [ -n "$sock" ] || return 1
    adb_bounded forward --remove-all >/dev/null 2>&1 || true
    adb_bounded forward tcp:9223 "localabstract:$sock" >/dev/null
  }

  # Screenshots and logs are kept per version so a release can be reviewed
  # later; the directory is ignored by git to keep the repository small.
  SHOT_DIR="$ROOT/qa/releases/$VERSION"
  mkdir -p "$SHOT_DIR"

  # A just-installed app needs a while to bring its WebView up, and the devtools
  # channel occasionally drops mid-run. Only transport errors are retried; an
  # assertion failure fails the gate immediately.
  for size in ${SMOKE_SIZES:-320x720 411x866 914x363}; do
    echo "    $size"
    # Every size starts on a fresh WebView. Two sizes' worth of screenshots leave
    # the renderer heavy, and the last and largest viewport is the one that used
    # to stall there; a restart costs seconds and takes that state away.
    adb_bounded shell am force-stop com.spritehollow.game >/dev/null 2>&1 || true
    sleep 1
    adb_bounded shell am start -n com.spritehollow.game/.MainActivity >/dev/null 2>&1 || true
    SIZE_LOG="$SHOT_DIR/smoke-$size.log"
    passed=0
    for attempt in 1 2 3; do
      for _ in $(seq 1 20); do
        forward_webview && break
        sleep 2
      done
      if python android/smoke-test.py --width "${size%x*}" --height "${size#*x}" \
        --shots "$SHOT_DIR/s" --home-variants >"$SIZE_LOG" 2>&1; then
        passed=1
        break
      fi
      if grep -qE 'Cannot reach the WebView|TimeoutError|timed out|ConnectionError|socket closed|ConnectionReset' "$SIZE_LOG"; then
        # The retry overwrites the shared log, so keep the failed attempt's copy:
        # without it a stall cannot be traced to the call that timed out.
        cp "$SIZE_LOG" "$SHOT_DIR/smoke-$size-attempt$attempt.log" 2>/dev/null || true
        echo "    devtools channel stalled (attempt $attempt); restarting the app"
        grep -E 'Traceback|Error|timed out|Cannot reach|line [0-9]+, in' "$SIZE_LOG" \
          | tail -4 | sed 's/^/      /' || true
        if ! adb_bounded shell am force-stop com.spritehollow.game >/dev/null 2>&1 \
          || ! adb_bounded shell am start -n com.spritehollow.game/.MainActivity >/dev/null 2>&1; then
          cat "$SIZE_LOG"
          echo "The emulator stopped answering adb at $size; reboot it with 'adb -s $DEVICE reboot' and rerun the gate." >&2
          echo "Nothing was committed or tagged." >&2
          exit 1
        fi
        sleep 8
      else
        break
      fi
    done
    if [ "$passed" != 1 ]; then
      cat "$SIZE_LOG"
      echo "Smoke test failed at $size; nothing was committed or tagged." >&2
      exit 1
    fi
    grep -E 'OVERALL' "$SIZE_LOG" || true
  done

  echo "==> Screenshot sheet"
  python android/shot-sheet.py "$SHOT_DIR" "$VERSION"

  PREV_ARCHIVE="$ROOT/qa/releases/$PREV_VERSION"
  COMPARE_DIR="$ROOT/qa/compare/$PREV_VERSION-vs-$VERSION"
  # 4.9.47 -> 4.9.48 measured a 2.64% peak from version label and live sprite
  # state alone, so the limit sits well above that noise and below a real break.
  VISUAL_MAX="${VISUAL_MAX:-10}"
  if [ -d "$PREV_ARCHIVE" ]; then
    echo "==> Comparing against $PREV_VERSION (limit ${VISUAL_MAX}% per screen, 0 disables)"
    if ! python android/shot-compare.py "$PREV_ARCHIVE" "$SHOT_DIR" \
      --out "$COMPARE_DIR" --fail-over "$VISUAL_MAX"; then
      echo "Visual drift over ${VISUAL_MAX}%; nothing was committed or tagged." >&2
      echo "Review qa/compare/$PREV_VERSION-vs-$VERSION/index.html, or rerun with VISUAL_MAX=<percent>." >&2
      exit 1
    fi
  else
    echo "    no archive for $PREV_VERSION yet; nothing to compare against"
  fi
else
  echo "==> Smoke gate skipped (--no-smoke)"
fi

if [ "$RUN_STARTUP_GATE" = 1 ]; then
  echo "==> Startup gate (fresh / returning / upgrade cold start, ANRs, no devtools)"
  GATE_MODE="${STARTUP_GATE_MODE:-returning}"
  GATE_ARGS=()
  # Phone timings are the real gate, so grading an emulator has to be asked for
  # explicitly; the harness records that it happened in its log and report.
  if [ "${STARTUP_GATE_ALLOW_EMULATOR:-0}" = 1 ]; then
    GATE_ARGS+=(--allow-emulator)
    echo "    STARTUP_GATE_ALLOW_EMULATOR=1: grading emulator timings as a development check"
  fi
  if [ "$GATE_MODE" != "returning" ]; then
    if [ "${STARTUP_GATE_ALLOW_CLEAR:-0}" != "1" ]; then
      echo "STARTUP_GATE_MODE=$GATE_MODE uninstalls the app; set STARTUP_GATE_ALLOW_CLEAR=1 on a disposable test device." >&2
      exit 1
    fi
    GATE_ARGS=(--allow-data-clear --confirm-data-clear "${STARTUP_GATE_DEVICE:?set STARTUP_GATE_DEVICE to the device serial}")
    if [ "$GATE_MODE" = "upgrade" ] || [ "$GATE_MODE" = "all" ]; then
      GATE_ARGS+=(--previous-apk "${STARTUP_GATE_PREVIOUS_APK:?set STARTUP_GATE_PREVIOUS_APK to the release the upgrade starts from}")
    fi
  fi
  # The tracked baseline is devtools-free: first frame, window focus, and new
  # ANRs. A devtools client must never sit on a timed launch.
  python android/cold-start.py --mode "$GATE_MODE" --gate --no-devtools ${GATE_ARGS[@]+"${GATE_ARGS[@]}"} || {
    echo "Startup gate failed; nothing was committed or tagged." >&2
    exit 1
  }
else
  echo "==> Startup gate skipped (--no-startup-gate)"
fi

# Keep a version-stamped copy beside the canonical APK, matching the archives
# already sitting next to it; the ignore rule keeps it out of the commit.
echo "==> Archiving SpriteHollow-v$VERSION-release.apk"
cp -f "$ROOT/SpriteHollow-release.apk" "$ROOT/SpriteHollow-v$VERSION-release.apk"

echo "==> Committing and tagging $TAG"
# Checked again on the file that git is about to record, not just after the build.
python android/verify-apk.py "$ROOT/SpriteHollow-release.apk" "$VERSION" "$NEXT_CODE" "$MAX_RELEASE_APK_BYTES"

# The bullet belongs to this version's section and can only be written once the
# APK exists, so it is recorded here rather than during the version bump.
echo "==> Recording the release build in README.md"
python - "$VERSION" "$NEXT_CODE" "SpriteHollow-release.apk" <<'PY'
import hashlib, io, os, re, sys

version, code, apk = sys.argv[1], sys.argv[2], sys.argv[3]
size = os.path.getsize(apk)
digest = hashlib.sha256()
with open(apk, 'rb') as fh:
    while True:
        chunk = fh.read(1024 * 1024)
        if not chunk:
            break
        digest.update(chunk)
bullet = ('- **Release build**: `versionName %s` / `versionCode %s`; the release '
          'APK is %s bytes with SHA-256 `%s`.'
          % (version, code, format(size, ','), digest.hexdigest()))

path = 'README.md'
text = io.open(path, encoding='utf-8').read()
heading = re.search(r'^## %s\b.*$' % re.escape(version), text, re.M)
if heading:
    # Stay inside this version's section: every earlier section keeps the
    # version, size and checksum of the build it actually shipped.
    end = len(text)
    following = re.search(r'^## ', text[heading.end():], re.M)
    if following:
        end = heading.end() + following.start()
    section = text[heading.start():end]
    existing = re.compile(r'^- \*\*Release build\*\*: .*$', re.M)
    if existing.search(section):
        section = existing.sub(bullet, section, count=1)
    else:
        section = section.rstrip('\n') + '\n\n' + bullet
    section = section.rstrip('\n') + '\n\n'
    text = text[:heading.start()] + section + text[end:]
else:
    # Released without -m, so no section exists yet: record the build under its
    # own heading instead of dropping it or editing another release's line.
    first = re.search(r'^## \d+\.\d+\.\d+ ', text, re.M)
    if not first:
        sys.exit('No changelog heading found in README.md')
    entry = '## %s\n\n%s\n\n' % (version, bullet)
    text = text[:first.start()] + entry + text[first.start():]
io.open(path, 'w', encoding='utf-8', newline='\n').write(text)
print('    %s' % bullet)
PY

git add -A
# CI runners have no git identity, and the release commit/tag below need one.
# Only fill in a missing identity; a configured local identity is left alone.
if ! git config user.email >/dev/null 2>&1; then
  git config user.name "github-actions[bot]"
  git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
fi
BODY="Includes SpriteHollow-release.apk (versionCode $NEXT_CODE) and refreshed web assets."
if [ -n "$SUMMARY" ]; then
  git commit -q -m "Release $VERSION" -m "$SUMMARY" -m "$BODY"
else
  git commit -q -m "Release $VERSION" -m "$BODY"
fi
# The manifest can only point at the commit that holds a version once that
# commit exists, so refresh it against the one just made and fold it in before
# the tag records the result; otherwise every release would ship a manifest
# calling its own APK "no commit on record".
echo "==> Refreshing the APK archive manifest"
python android/apk-manifest.py
git add SpriteHollow-apk-archive.md SpriteHollow-apk-archive.sha256
git commit -q --amend --no-edit

TAG_NOTE="$(printf 'Sprite Hollow %s (versionCode %s)\n\n%s\n\nIncludes SpriteHollow-release.apk.' "$VERSION" "$NEXT_CODE" "${SUMMARY:-Release build}")"
git tag -a "$TAG" -m "$TAG_NOTE"

if [ "$PUSH" = 1 ]; then
  echo "==> Pushing main and $TAG"
  git push origin HEAD:main
  git push origin "$TAG"
else
  echo "Committed and tagged locally. To publish:"
  echo "    git push origin HEAD:main && git push origin $TAG"
fi

echo
echo "Released $VERSION ($TAG, versionCode $NEXT_CODE)"
if [ "$RUN_SMOKE" = 1 ]; then
  echo "Screenshots: qa/releases/$VERSION/index.html"
  [ -f "$ROOT/qa/compare/$PREV_VERSION-vs-$VERSION/index.html" ] \
    && echo "Comparison:  qa/compare/$PREV_VERSION-vs-$VERSION/index.html"
fi
