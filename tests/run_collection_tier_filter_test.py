#!/usr/bin/env python
"""Collection tier filter, rarity sort and ladder strip.

Boots the real game, opens the Collection, checks the tier chips are built from
RARITY_TIER_ORDER and only list tiers the save owns, filters and sorts by tier,
then opens a sprite and checks the ladder strip renders the whole order with the
sprite's own rung lit.

    python tests/run_collection_tier_filter_test.py
    python tests/run_collection_tier_filter_test.py --timeout 140
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/collection-tier-filter-test.html', 'Collection tier filter and ladder', default_timeout=140))
