#!/usr/bin/env python
"""First Flight economy regression.

Boots the real game with a disposable save and checks the game payout base cap
and the per-sprite bath cooldown.

    python tests/run_first_flight_economy_test.py
    python tests/run_first_flight_economy_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_first_flight_economy_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/first-flight-economy-test.html', 'first flight economy test'))
