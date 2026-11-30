#!/usr/bin/env python
"""Long game regression test.

Runs tests/long-game-test.html in headless Chrome. The checks cover derived
legacy levels, milestone claims, endless contract baselines, source-filtered
drops and save cleaning.

    python tests/run_long_game_test.py
    python tests/run_long_game_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_long_game_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/long-game-test.html', 'long game test', default_timeout=120))
