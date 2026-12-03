# Sprite Hollow — working notes for agents

Bash is Git Bash on Windows. Work inside this folder; the game is a WebView app
(`index.html` + `src/`), wrapped by the Android project in `android/`.

## Before you commit

- `python tools/boot-bundle.py` after any `src/` change, then
  `python tools/boot-bundle.py --check` — it fails if the bundle is stale.
- `python tools/stamp-assets.py --write` after editing any CSS/JS that
  `index.html` links, then `--check`. Every `?v=` is a content digest the service
  worker caches forever, so a stale stamp serves old bytes; a hand-written
  release number keeps its number and gains the digest. Do not hand-bump them.
- `python tools/sprite-field-audit.py --check` proves every field the game
  writes on a sprite is kept by `normalizeSprite()`, or is declared transient
  with a reason. A dropped field looks fine in play and vanishes on reload; the
  gate runs this before its suites boot.
- `python tools/bundle-report.py` prints what the boot weighs per bundle and per
  module and fails over its gzipped budget. It is the cheap way to see what a
  change added before the full gate.
- `python tools/gate-trend.py before.json after.json` compares two
  `gate.py --report` files: newly failing, missing, and materially slower suites.
- `python tools/gate.py` must pass. `python tools/gate.py --only <suite>` runs one
  suite while iterating; `check_registry` proves every required check name is
  still printed by its suite, so a renamed check fails loudly.
- `python tools/gate.py --changed` runs only the suites the working tree can have
  moved (test/suite files, `sites/`, and the `src/` files a suite names). A change
  on the shared boot path, or a code change no suite claims, still runs
  everything. It is for the inner loop; the full gate is still the gate.
- Suites whose behaviour depends on the calendar pass `clock='today'` to `main()`
  in `tests/run_page_test.py`. That serves every page with a date shift shared by
  the harness and the game frame, so a run cannot flake across midnight, a
  timezone, or a season boundary. `check_registry` names any suite that reads the
  calendar without it.
- Commits stay local: never `git push`, tag or publish without being asked.
- Commit messages end with:
  `🤖 Generated with Codebuff` / `Co-Authored-By: Codebuff <noreply@codebuff.com>`
  unless the work is explicitly unattributed.

## Icon and brand pipeline

- `assets/brand/puffle.png` is the master the launcher icon was approved from.
  Never hand-edit a packaged icon PNG: regenerate from the master.
- Eye size: `python tools/fix-launcher-eyes.py --write` (0.90 fill by default).
  A dot-in-a-rim eye is refused by the icon check; that is the regression the
  tool exists for.
- Themed layer: `python tools/build-launcher-monochrome.py --write`. It refuses
  to re-cut a layer that already has a face.
- PWA/store art and the palette: `python tools/build-brand-assets.py --write`
  (`--title`, `--store` add those surfaces).
- The legacy `mipmap-anydpi/ic_launcher.png` is composed from the master as well
  (art at 1.52x over the plate); the brand audit fails if it drifts from it.
- After any of the above, re-lock and re-check:
  `python tools/check-brand-assets.py --update`, then `python tools/check-launcher-icon.py`.
- Icon changes need a `versionCode` bump before shipping: launchers cache icons
  per version, and `android/verify-apk.py` refuses changed art at an unchanged
  code (see `assets/brand/release.json`).

## Release path

- `bash android/gradle-build.sh` builds the release APK and runs
  `android/verify-apk.py`, which checks the packaged icon bitmaps, that brand
  build metadata stayed out of the bundle, the Lumi trim, size cap and version.
- `docs/release-runbook.md` lists the known failure modes (OneDrive asset locks,
  stale web-asset stamps, icon/versionCode, size cap, D8/JDK, preflight and smoke
  attachment) with the recovery command for each.
- `android/release.sh` is the full release: version bump, emulator smoke, tag.
- `python tools/device-icon-check.py <apk> --themed` installs on a device and
  screenshots the launcher tile. The current AVD is `Medium_Phone_API_37.0`:
  boot with `--avd`. It has no themed-icons toggle, so themed rendering reports
  as unchecked there rather than passing.

## Environment

- `adb` and `emulator` live under `~/AppData/Local/Android/Sdk`; nothing is on
  `PATH`. Wrap adb shell paths with `MSYS_NO_PATHCONV=1` or Windows rewrites
  `/sdcard/...`.
- `SpriteHollow-release.apk`, `qa/` and `.artifacts/` are gitignored; previews go
  under `.artifacts/`.
