#!/usr/bin/env python
"""Cafe economy and description regression.

Boots the real game headlessly and checks that no cafe food is strictly
dominated by another food, that its description lists every non-XP effect,
that candy prices stay in their intended band, and that existing cafe stock
still hydrates under the stable ids.

    python tests/run_cafe_economy_test.py
    python tests/run_cafe_economy_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_cafe_economy_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/game-page-test.html?case=cafe-economy', 'cafe economy', default_timeout=90))
