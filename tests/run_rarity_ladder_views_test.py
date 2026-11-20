#!/usr/bin/env python
"""Rarity ladder on the browsing screens.

Opens the Roster and checks the shared ladder strip renders there as a legend in
RARITY_TIER_ORDER with no rung lit, then opens a Codex type sheet and checks the
same strip lights that species' tier — and that both are literally the markup
rarityLadderHTML produces, not a second implementation.

    python tests/run_rarity_ladder_views_test.py
    python tests/run_rarity_ladder_views_test.py --timeout 160
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/rarity-ladder-views-test.html', 'Rarity ladder on roster and codex', default_timeout=160))
