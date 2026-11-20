#!/usr/bin/env python
"""The splash side of the shared grove's guards.

The card layout test checks that the loading card's treeline paints before its
world tree and that its crowns take the shared catch-light animation; the title
contract only greps the stylesheet for both rules, so the splash could read the
other way round without any suite noticing. This mounts the real boot splash and
asserts the same two properties, at the phone width and at a desktop width —
the splash's grove band is 44vh (capped at 228px), which is what made the
treeline read differently on a wide window.

    python tests/run_splash_grove_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_splash_grove_test.py
"""

import sys

from run_page_test import main

SIZES = (
    (390, 844, 'phone'),
    # A window just under the wide breakpoint is the one case where the near copy
    # is stretched: its width is wide enough to outgrow the cap, so this is where
    # the cap actually decides the treeline's scale.
    (900, 900, 'narrow desktop'),
    (1440, 900, 'desktop'),
)


if __name__ == '__main__':
    failed = 0
    for width, height, label in SIZES:
        failed |= main(
            '/tests/splash-grove-test.html',
            f'splash grove {label}',
            default_timeout=60,
            realtime=True,
            viewport=(width, height),
        )
    sys.exit(1 if failed else 0)
