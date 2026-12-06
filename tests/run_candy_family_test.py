#!/usr/bin/env python
"""Candy kingdom family regression: seven families, 52 hatchable variants, frames and weather.

    python tests/run_candy_family_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_candy_family_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/game-page-test.html?case=candy-family',
        'candy family test',
        default_timeout=150,
        realtime=True,
    ))
