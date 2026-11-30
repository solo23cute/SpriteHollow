#!/usr/bin/env python
"""Keeper XP activity regression.

Boots the real game with a disposable save and checks that every activity which
pays sprite XP also moves the account's Keeper total. Tasks are checked for
their fixed Keeper reward so the new conversion cannot pay them twice.

    python tests/run_keeper_activity_xp_test.py
    python tests/run_keeper_activity_xp_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_keeper_activity_xp_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/keeper-activity-xp-test.html', 'Keeper activity XP test'))
