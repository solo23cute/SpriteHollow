#!/usr/bin/env python
"""Puffverse catalog test.

Runs tests/puffverse-test.html in headless Chrome. The checks are mostly data:
the nine rarity quotas add to 1,000, every ID is present once, no two of the
1,000 generated names collide, every species maps onto an element the game
already ships, the four rulers occupy #0997-#1000, generation is deterministic
and the frontier keeps minting past #1000. The last four checks drive the hub
tab: its default page, the rarity filter, search and an expanded row.

    python tests/run_puffverse_test.py
    python tests/run_puffverse_test.py --timeout 180
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/puffverse-test.html', 'puffverse test', default_timeout=240))
