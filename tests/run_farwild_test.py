#!/usr/bin/env python
"""Farwild regression test.

Runs tests/farwild-test.html in headless Chrome. The checks cover the world
expansion tables (dimensions, planet kinds, cuisines, dish styles), that every
generated planet draws on real scenes/species/foods, deterministic sectors,
discovery IDs, save cleaning and derived ranks.

    python tests/run_farwild_test.py
    python tests/run_farwild_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_farwild_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/farwild-test.html', 'farwild test', default_timeout=120, clock='today'))
