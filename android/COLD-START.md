# Cold-start harness

`android/cold-start.py` measures three cold-start states on a physical phone and
keeps them separate: **fresh install**, **returning save**, and **upgrade** (the
new APK installed in place over a returning save written by the previous
release). Each state is aggregated and graded on its own; one is never inferred
from another.

## Definitions

- **Boot-splash time** starts immediately before `adb shell am start -W` and ends
  when the app's own `.boot-screen` title splash leaves the DOM. It includes
  native process and WebView startup before that splash; the endpoint is the
  in-app title splash, not Android's native splash.
- **First-interactive time** starts at the same launch point and ends when the
  primary control behind the splash is visible, enabled, and the topmost element
  at its centre, with no `.boot-screen` or `.load-screen` covering it.
  - Fresh install: the first starter egg, `.intro-pick[data-starter="0"]`.
  - Returning save: the Home tab, `.tabbar .tab[data-tab="hollow"]`, after
    `App.ready === true`.

- **Input-focus margin** starts when first-interactive is detected and ends when
  the WebView delivers a pointer event to the page. The harness arms a
  capture-phase listener at attach time, then dispatches one CDP tap at the
  control's centre; the listener records the receipt and swallows the event
  (`preventDefault` + `stopImmediatePropagation`), so nothing is activated.
  The margin is the main-thread slack left after the control looks ready — the
  window in which a real tap would still be dropped.

### Without devtools

`--no-devtools` attaches no devtools client to any measured launch. The graded
endpoints then come from Android itself, read out of `logcat -b events`:

- **First frame** (`am_total_ms`): `am start -W` TotalTime, cross-checked with
  `wm_activity_launch_time`. A drawn frame, not a DOM state.
- **Focus event** (`focus_event_ms`): from the launch's `wm_create_activity` to
  `input_focus: [Focus entering ... MainActivity]` -- the app window is actually
  focused and able to take input.
- **Focus handshake** (`focus_transition_ms`): `Focus request` to `Focus
  entering`. A long handshake means the window was not yet focusable when the
  system asked for it.
- **New ANRs**: any `am_anr` event for the package, or an `ANR in <package>`
  report, inside the launch window. A new ANR fails the gate outright.

Boot splash and first-interactive are DOM observations, so they are absent in
this mode; the baseline records which mode produced it (`devtools`). Seeding and
the returning/upgrade state proof still happen, in separate **untimed** launches,
so a timed run never carries a devtools client.

The control is hit-tested, not tapped, so the measurement does not change the
save or navigate the app. Host timings include adb transport; `*_page_ms` values
are also recorded relative to WebView navigation start. The page is probed about
every 20 ms, so allow roughly one poll interval of detection latency.

## Perceived vs actual startup

The activity shows Android's own starting window first (`@drawable/
 splash_background`: the app mark over the brand gradient), then draws a native
splash (`MainActivity.buildSplash`) and only creates the WebView after that
splash frame is up, so the WebView's first paint cannot hold the launch behind a
blank window. The splash stays until the page calls `HollowSplash.ready()`: the
title screen releases it on its first painted frame, and `src/boot-budget.js`
calls it again once the first app frame is committed. At 9 s the shell stops
waiting for a paint and keeps the branded splash up, revealing a slow-boot
status line instead of fading to the WebView's unpainted surface; a later
`ready()` still dismisses it normally. Two extra marks come from
`SpriteHollowStartup` in logcat, both relative to `wm_create_activity`:

- **Perceived startup** (`splash_drawn_ms`): `splash-drawn`, the first frame the
  activity draws — the branded splash, before any WebView content exists. The
  starting window covers the sub-second gap before it, so nothing between
  launch and this mark is black; that window is not separately logged.
- **Actual startup** (`handoff_ms`): `handoff:`, when that splash is dismissed
  and the real intro or saved home is on screen.

Both are reported in every devtools-free run and in the summary but are not
graded: a splash can always be drawn a frame sooner, and the hand-off is only as
fast as the page's first frame.

Nothing optional runs before that first committed frame. The notification
permission prompt is not tied to launch at all: it is requested once after the
first interaction on the Home or Play screen, so it cannot cover the title or
first screen. The TTS engine is bound on the first utterance instead of in
`startWebView`, `Voice.init()` runs from the boot budget's idle queue, and the
induction tour still waits on the same queue. Firebase is not started at boot
at all: `src/cloud-sync.js` loads its SDK on the first cloud sign-in or sync.

## Release gate in `release.sh`

`android/release.sh` runs the gate after the smoke gate and before committing,
using the only attached device:

```sh
bash android/release.sh 4.9.71              # returning state, non-destructive
bash android/release.sh 4.9.71 --no-startup-gate
STARTUP_GATE_ALLOW_EMULATOR=1 bash android/release.sh 4.9.71   # no phone: dev check
STARTUP_GATE_MODE=both STARTUP_GATE_ALLOW_CLEAR=1 STARTUP_GATE_DEVICE=<serial> \
  bash android/release.sh 4.9.71            # fresh + returning, erases the device
```

`both`, `upgrade` and `all` refuse to run unless `STARTUP_GATE_ALLOW_CLEAR=1` is
set, because they uninstall the app; `upgrade`/`all` also need
`STARTUP_GATE_PREVIOUS_APK`. The scheduled gate runs `--no-devtools` so no
devtools client touches a timed launch.

The gate refuses an emulator, so a release only passes on a phone. For a machine
with no phone attached, `STARTUP_GATE_ALLOW_EMULATOR=1` passes `--allow-emulator`
through and the release grades, commits, tags and pushes normally. The opt-in is
not silent: the run logs `graded with --allow-emulator`, and `report.md` and
`gate.json` record `graded_on_emulator`, so a release cut this way is marked as a
development check rather than a phone measurement. The phone-grade gate still
has to be run before the build is trusted for performance.

## Safety

Unlock the phone first; adb cannot dismiss a secure lock screen. Default
returning mode never clears, uninstalls, or seeds data:

```sh
python android/cold-start.py --list-devices
python android/cold-start.py --device <serial> --mode returning
```

Fresh install is destructive because the only true first-run launch is after
`adb uninstall`. It requires both an explicit flag and the exact serial:

```sh
python android/cold-start.py --device <serial> --mode fresh \
  --allow-data-clear --confirm-data-clear <serial>
```

Both modes, with a deterministic returning save seeded from the tracked v2
fixture after the fresh runs:

```sh
python android/cold-start.py --device <serial> --mode both \
  --allow-data-clear --confirm-data-clear <serial>
```

Use fresh/both only on a test phone. On a personal phone, use `--mode returning`;
it refuses to proceed without an existing started save rather than modifying one.

## Release gate

`--gate` grades a run against `android/cold-start-baseline.json` and exits
non-zero on a regression, so it can gate a release instead of only reporting.

```sh
python android/cold-start.py --self-test          # proves the comparison offline
python android/cold-start.py --mode returning --gate --no-devtools
python android/cold-start.py --mode all --gate --no-devtools \
  --previous-apk SpriteHollow-v4.9.69-release.apk \
  --allow-data-clear --confirm-data-clear <serial> # all three states, test phone
```

- Compared per state (`fresh`, `returning`): `boot_splash_ms`,
  `first_interactive_ms`, `input_focus_margin_ms`, using the median of the
  passing runs.
- Each limit is `baseline_median * (1 + rel) + abs_ms`, with
  `rel`/`abs_ms` stored in the baseline: 15% / +300 ms for boot splash,
  15% / +400 ms for first interactive, 50% / +150 ms for input-focus margin.
  The absolute term absorbs jitter on a fast phone; the relative term catches a
  real regression on a slow one. Edit a threshold only with a measurement that
  justifies it.
- The gate **fails closed**: no baseline, no value for a requested state, a
  failed measurement, a failed run, or a different device model all fail.
- It refuses to grade an emulator unless `--allow-emulator` is passed, because
  emulator timings are not phone timings. `--allow-device-change` exists for
  deliberately moving the reference device, and records itself in the report.

Recording the baseline (refuses to record from a run with any failure):

```sh
python android/cold-start.py --mode both --gate --update-baseline \
  --allow-data-clear --confirm-data-clear <serial>
```

This commits the numbers of one device to the repository, so record it once on
the reference device, review the diff, and re-record only when the device, OS,
or an intended change justifies it.

The tracked baseline currently holds the three states for **4.9.70 on the
SDK 37 emulator** (devtools-free). A phone run will fail the device check on
purpose; re-record on the reference phone with the same command before treating
a phone release as gated. `anr_count` is part of every state: any new ANR fails.

Because a returning measurement is only meaningful if the app really loaded a
returning save, the harness proves the state it is about to grade:

- After seeding, it reloads the page with saves unlocked so the app adopts the
  fixture and writes it back through its own save path (a force-stop straight
  after `localStorage.setItem` can beat Chrome's flush and hand the next launch
  an empty store).
- It then launches once and requires `started === true`, the fixture's sprite
  count and `seen.tour === true`. Anything else is a hard failure, never a
  silent fresh-save measurement.
- Each returning run also records `state_check`, and a run whose app loaded a
  fresh save fails as `not-a-returning-save`.

`boot_splash_ms` and `first_interactive_ms` coincide whenever the control is
already valid at the first probe after the splash leaves, which is the normal
case on a returning save.

## Output

Artifacts go to `qa/cold-start/<timestamp>/` (git-ignored):

- `report.md` and `summary.json` -- definitions, device, APK hash, per-run timings,
  aggregate min/median/max, failures.
- `01-first-interactive.png` -- the control that stopped the clock.
- `02-settled.png` -- 350 ms later, for a stable visual.
- `03-*.png` -- failure evidence when a run cannot reach first-interactive.
- `visual/<phase>/boot-splash.png` -- the splash, captured in a separate
  untimed launch so screenshot load never enters the measured interval.
  Every screenshot is taken after the clock it documents stops, so capture
  overhead does not bias the timing.
- `am-start.txt`, `logcat.txt`, `samples.json`, `result.json` -- raw launch output
  and the per-poll timeline. `result.json` also holds the `input_probe` detail
  (tap coordinates, whether the event arrived).
- `gate.json` -- baseline path, per-metric baseline/measured/limit/delta, and the
  failure list, when `--gate` or `--update-baseline` was used. The same table is
  appended to `report.md`.

The screen is kept awake during the run and the previous screen-off timeout is
restored at the end.
