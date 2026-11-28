# Sprite Hollow — release runbook

`bash android/release.sh <version> -m "one line"` cuts a release: it bumps
`APP_VERSION`, `versionCode`/`versionName` and the wrapper, refreshes cache
busters, rebuilds the boot bundle and the APK, verifies the binary, runs the
emulator smoke gate, commits and tags `v<version>`. `--dry-run` shows the bump
without touching anything; `--no-smoke` and `--no-startup-gate` exist for a
machine with no device attached.

This file lists what has actually gone wrong, in the order the script can hit it.

## The pre-live canonical switch

Until `www.spritehollowsgame.com` answers, `site.json` keeps `live: false` and
names the platform production host in `preLiveOrigin`. The build then stamps the
canonical, share cards, `sitemap.xml` and `robots.txt` with that host: a crawler
or a link preview sent to a domain that does not resolve loses the page even
when it is indexable, and the card comes back blank. `site_build_seo` fails when
`site.json`'s `live` disagrees with the worker's `CANONICAL_LIVE`.

When DNS answers, flip both in one change - `live: true` in `site.json` and
`CANONICAL_LIVE = true` in `sites/worker.js` - then rebuild and redeploy. The
build names the canonical domain again, and `tools/check-live-site.py` reads
`/api/version` to confirm the host enforces the policy it reports.

After preview and production are both deployed, compare them with the staged
tree in one step:

```bash
python tools/check-live-pair.py <preview-origin> <production-origin>
```

It compares each environment's `/api/version` stamp, boot hash and file manifest
with the other environment and with `sites/site-publish/build.json`. A publish
that reached only one host passes the per-host audit but fails here, which is
the drift a stale preview leaves behind.

## Before you start

- Clean tree, or `--allow-dirty`. Only `SpriteHollow-release.apk` may be tracked;
  the script refuses otherwise.
- A device or emulator attached (`adb devices` shows `device`) unless
  `--no-smoke`. The startup gate grades a returning launch, so the device needs
  the tracked save fixture (`--no-startup-gate` skips that gate, not the smoke).
- The tag must not exist yet.

## Known failure modes

### A staged asset is locked by OneDrive (`Unable to delete file`)

**Symptom:** `:app:syncWebAssets` fails with `Unable to delete file
android/assets/www/assets/...` on a `.tmp.webp`, or Gradle reports the file is
in use.

**Cause:** `shrink-lumi-assets.py` writes `.<name>.tmp.webp` scratch files beside
the asset it converts. OneDrive can hold a handle on one after the tool exits,
and a Gradle daemon from an earlier run can hold the same handle, so `Sync`
cannot delete the copy it is replacing.

**Handled automatically:** the scratch files are excluded from the Gradle copy
(`exclude("**/*.tmp.*")`) and from `android/build.sh`, and a failed build whose
log shows a delete failure now stops the daemons, clears what is left and rebuilds
once.

**If it still fails:**

```bash
android/gradlew --stop
find android/assets -name '*.tmp.*' -delete
LOCK_SETTLE_SECONDS=10 bash android/release.sh <version> -m "…"
```

A failed build leaves the bump in the working tree, so re-running the same
version exits with "The app is already version". Either restore the bump and run
again:

```bash
git checkout -- src/util.js android/AndroidManifest.xml android/build.sh \
  android/app/build.gradle.kts index.html README.md
bash android/release.sh <version> -m "…"
```

or finish from where it stopped, which skips the bump, smoke gate and tag:

```bash
SKIP_SMOKE=1 bash android/gradle-build.sh SpriteHollow-release.apk
```

### `verifyWebAssetsFresh` fails

**Symptom:** "android/assets/www is stale: the web sources changed after the last
sync" or "No web-asset freshness stamp".

**Cause:** `syncWebAssets` was skipped (`-x :app:syncWebAssets`) or failed before
writing its stamp.

**Fix:** run the build again without `-x`; the task forces itself to run.

### Changed icon or launcher art at an unchanged versionCode

**Symptom:** `android/verify-apk.py` refuses the APK.

**Cause:** launchers cache icons per version. Art changed, `versionCode` did not.

**Fix:** bump the version (that is what `release.sh` is for), or regenerate the
icon from `assets/brand/puffle.png` and re-lock the brand assets
(`tools/check-brand-assets.py --update`, `tools/check-launcher-icon.py`).

### APK too large

**Symptom:** the size cap refuses the build (160 MiB for the release).

**Cause:** the untrimmed Lumi sheets or the 512 px pack reached the APK — often
because `syncWebAssets` did not run and `android/assets/www` still held an old
tree, or the 512 px pack was staged.

**Fix:** rebuild through Gradle (not the aapt2 fallback), confirm
`assets/lumi/hi` is excluded and `shrink-lumi-assets.py` ran ("Trimmed packaged
Lumi assets" in the log).

### Build metadata inside the bundle

**Symptom:** `verify-apk.py` finds `assets/brand/manifest.json` or
`palette.json` in the APK.

**Cause:** those are the brand audit's bookkeeping. Both `syncWebAssets` and
`android/build.sh` exclude them; a hand-copied tree does not.

**Fix:** rebuild; never copy `android/assets/www` by hand.

### D8 crashes under a new JDK

**Symptom:** `android/build.sh` refuses to start: only build-tools 34's D8 was
found and it cannot run under JDK 25.

**Fix:** `sdkmanager "build-tools;35.0.0"`, or point `ANDROID_D8_JAR` at a newer
`d8.jar`.

### Startup gate preflight fails

**Symptom:** "Startup gate preflight failed; nothing was built".

**Cause:** the device has a save that is not the tracked fixture, so the
returning-launch gate would fail after the ten-minute build.

**Fix:** reset the app's data on the device (`adb shell pm clear
com.spritehollow.game`) or pass `--no-startup-gate`.

### Smoke gate cannot attach

**Symptom:** "No device or emulator attached" / the gate times out answering adb.

**Fix:** boot the AVD (`Medium_Phone_API_37.0`, `--avd`); `ADB_TIMEOUT` (default
20 s) bounds each adb call so a wedged emulator fails instead of hanging.
`STARTUP_GATE_ALLOW_EMULATOR=1` is the documented opt-in for grading an emulator;
every run that uses it says so in its log and report.

### Boot bundle stale

**Symptom:** `python tools/boot-bundle.py --check` fails at the start.

**Fix:** the release script rebuilds the bundle after the version bump; a manual
build must run `python tools/boot-bundle.py` first, because
`APP_VERSION` lives in `src/util.js`, which is bundled.

## Rollback

`release.sh` commits the bump and tags `v<version>` locally; it only pushes with
`--push`. Before a push:

```bash
git tag -d v<version>
git reset --hard HEAD~1
```

After a push, prefer a new patch release over rewriting a published tag. The APK
from a bad release can be rebuilt from any tag with
`bash android/gradle-build.sh`.
