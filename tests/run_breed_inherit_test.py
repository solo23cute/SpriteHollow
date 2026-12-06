#!/usr/bin/env python
"""Breeding inheritance regression.

A merge must print a deterministic heir from its two parents and pass on genes,
species talents, habits, powers, mutation level and a share of the parents'
stats, all of which must survive a save round-trip and reach the battle profile.

    python tests/run_breed_inherit_test.py
    python tests/run_breed_inherit_test.py --timeout 180
    CHROME_BIN="/path/to/chrome" python tests/run_breed_inherit_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/game-page-test.html?case=breed-inherit',
        'breeding inheritance test',
        default_timeout=150,
        realtime=True,
    ))
