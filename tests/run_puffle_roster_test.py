#!/usr/bin/env python
"""Puffle roster integrity check.

Boots the real game headlessly and proves the Sprite Puffle roster is internally
consistent: every row has the full family shape, every habitat, dish, toy, game,
motif, face and elemental frame it names resolves, no two rows are copies, each
breed sits in exactly one species family, every collection wave counts itself,
and no family charges less for a rarer breed.

    python tests/run_puffle_roster_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_puffle_roster_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/puffle-roster-test.html', 'puffle roster integrity test'))
