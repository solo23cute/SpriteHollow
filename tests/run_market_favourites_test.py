#!/usr/bin/env python
"""Market favourites at the top of the feed market.

Boots the real game headlessly with a disposable save, opens the feed sheet and
checks that every resident puffle's favourite dish leads the market, that a
shared dish is one row naming both puffles, that the hungriest dish comes first,
and that the shortcut buys into the pantry like any other market row.

    python tests/run_market_favourites_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/market-favourites-test.html', 'market favourites test'))
