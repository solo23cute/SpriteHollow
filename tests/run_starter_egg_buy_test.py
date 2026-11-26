#!/usr/bin/env python
"""Starter egg purchase and hatch regression.

Boots the real game in headless Chrome (or Edge) with a temporary browser
profile, seeds a disposable save, buys the missing Splash starter egg, warms
and hatches it, and checks the coin deduction, hatch flow, and Collected starter
step before and after hatching. No server needs to be running first.

    python tests/run_starter_egg_buy_test.py
    python tests/run_starter_egg_buy_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_starter_egg_buy_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    # The ladder is 125 bands, so this page warms and hatches through a much
    # larger catalogue than the 30-band version the 90s default was set for.
    sys.exit(main('/tests/starter-egg-buy-test.html', 'starter egg purchase and hatch test',
                  default_timeout=240))
