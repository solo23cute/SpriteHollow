#!/usr/bin/env python
"""Rarity tier coverage across cues, frames and colours.

Walks RARITY_TIER_ORDER inside the booted game and checks that every tier has a
summon cue, a frame style and a card colour, that no cue is an empty stub or a
copy of another tier, and that no cue is left behind for a tier that no longer
exists.

    python tests/run_rarity_tier_coverage_test.py
    python tests/run_rarity_tier_coverage_test.py --timeout 120
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/rarity-tier-coverage-test.html', 'Rarity tier coverage', default_timeout=120, clock='today'))
