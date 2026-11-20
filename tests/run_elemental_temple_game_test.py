#!/usr/bin/env python
"""Ember & Tide Temple regression.

Opens the two-character puzzle platformer and drives its controls, matching
elemental hazard, elemental gem, pressure-plate gate, three room transitions,
and final pantry reward.

    python tests/run_elemental_temple_game_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/elemental-temple-game-test.html',
        'Ember and Tide Temple test',
        default_timeout=120,
        realtime=True,
        viewport=(390, 844),
    ))
