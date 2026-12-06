#!/usr/bin/env python
"""Constellation data drift regression test.

The page loads the game's own data scripts from index.html and checks every
constellation route against ELEMENTS, TYPE_EGG_PRICE, COMBOS, HYBRID_LINES,
HYBRID_SPECIALS, and TRIBRID_NAMES. It publishes its result through the shared
headless runner instead of opening the user's default browser.

    python tests/run_constellation_data_drift_test.py [--timeout 120]
"""

import sys

from run_page_test import main


if __name__ == '__main__':
    sys.exit(main('/tests/constellation-data-drift-test.html',
                  'constellation data drift', default_timeout=120, realtime=True))
