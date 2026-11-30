#!/usr/bin/env python
"""Weapon Trial regression.

Boots the real game headlessly, opens the Weapon Trial from the Play hub, fights
the active sprite's tier boss, and checks the weapon, region and boss IDs are
filed as world-content discoveries.

    python tests/run_weapon_trial_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_weapon_trial_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/weapon-trial-test.html', 'weapon trial test'))
