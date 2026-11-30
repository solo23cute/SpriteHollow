#!/usr/bin/env python
"""Tier egg band purchase regression.

Boots the real game headlessly with a disposable save and buys from the band
shop: an Ultra Tier Egg must hatch one of the species that own Ultra, and a
band no species owns (Celestial) must return ``empty`` without spending coins.

    python tests/run_tier_egg_band_test.py
    python tests/run_tier_egg_band_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_tier_egg_band_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    # The sweep walks every band and the bands now hold several breeds each, so
    # the shop pass takes longer than the 90s default it was written under.
    sys.exit(main('/tests/tier-egg-band-test.html', 'tier egg band test', default_timeout=300, clock='today'))
