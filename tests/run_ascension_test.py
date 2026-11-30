#!/usr/bin/env python
"""Ascension regression test.

Runs tests/ascension-test.html in headless Chrome. The checks cover the age
ladder, the twelve rarity ranks and their spawn/stat multipliers, the 22
elements anchored to real Hollow elements, mutations, the four secret paths,
save cleaning and the complete flagship creature.

    python tests/run_ascension_test.py
    python tests/run_ascension_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_ascension_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/ascension-test.html', 'ascension test', default_timeout=120))
