#!/usr/bin/env python
"""Radioactive Rock Candy family regression across eggs, tiers, rarity, biomes, weather, bloodline and home.

    python tests/run_reactor_family_test.py
    python tests/run_reactor_family_test.py --timeout 180
    CHROME_BIN="/path/to/chrome" python tests/run_reactor_family_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/game-page-test.html?case=reactor-family',
        'radioactive rock candy family test',
        default_timeout=150,
        realtime=True,
    ))
