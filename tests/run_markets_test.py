#!/usr/bin/env python
"""Slice 19 market regression test.

Runs tests/markets-test.html in headless Chrome. Checks the three layers, access,
tax/fee sinks, price clamps, tariffs, expiry receipts, safe hydration, the one
market screen, and the refusal to list care-bound or soulbound companions.

    python tests/run_markets_test.py
    python tests/run_markets_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_markets_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/markets-test.html', 'markets test', default_timeout=180))
