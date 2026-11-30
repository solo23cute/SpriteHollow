#!/usr/bin/env python
"""Boot splash motion regression.

Runs tests/splash-reduced-motion-test.html twice in headless Chrome, the
readiness fixture four times, and the live index.html boot:

- with prefers-reduced-motion emulated through the DevTools protocol, so the
  splash boots as a reduced-motion player would see it;
- with the in-app Calm class on <html> and no OS emulation, because Calm is a
  separate switch that has to reach the splash too; this run also seeds a
  remembered plate and uses a 568x320 landscape viewport, so the painted-art
  layout is checked at its tightest.

It also boots the real index.html in a test iframe with a seeded v2 save and
the same media emulation, so the live boot's splash is checked against the
actual app path rather than only the title-only fixture.

The readiness fixture proves the splash follows a supplied sprite-data signal,
does not skip its minimum display when data is already ready, keeps waiting
past that minimum for slow data or a deferred wait, and releases through its
safety timer when the signal never settles.

Each run asserts that nothing animates, that the title reaches readiness on the
short budget, that the loading copy clears, that the Android native splash is
released when the title paints, and that Escape still dismisses the splash.

The reduced-motion minimum is driven by a controlled Date.now() clock, so a
loaded parallel renderer cannot turn its 419ms/420ms boundary into a
wall-clock race.

    python tests/run_splash_reduced_motion_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_splash_reduced_motion_test.py
"""

import sys

from run_page_test import main


def run(page, label, emulate_media=None, viewport=None):
    return main(
        page,
        label,
        default_timeout=60,
        realtime=True,
        emulate_media=emulate_media,
        viewport=viewport,
    )


if __name__ == '__main__':
    failed = 0
    failed |= run(
        '/tests/splash-reduced-motion-test.html',
        'splash reduced-motion test',
        (('prefers-reduced-motion', 'reduce'), ('forced-colors', 'active')),
    )
    # Compact landscape: the painted plate still hides the crest and icon row.
    failed |= run(
        '/tests/splash-reduced-motion-test.html?calm=1&plate=1',
        'splash calm and plate test',
        viewport=(568, 320),
    )
    failed |= run(
        '/tests/splash-readiness-test.html?scenario=fast',
        'splash readiness fast test',
    )
    failed |= run(
        '/tests/splash-readiness-test.html?scenario=slow',
        'splash readiness slow test',
    )
    failed |= run(
        '/tests/splash-readiness-test.html?scenario=waits',
        'splash readiness waits test',
    )
    failed |= run(
        '/tests/splash-readiness-test.html?scenario=safety',
        'splash readiness safety test',
    )
    failed |= run(
        '/tests/splash-live-boot-test.html',
        'splash live index boot test',
        (('prefers-reduced-motion', 'reduce'),),
    )
    sys.exit(1 if failed else 0)
