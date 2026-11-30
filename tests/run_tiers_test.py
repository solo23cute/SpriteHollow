#!/usr/bin/env python
"""1,000-tier ladder regression test.

Runs tests/tiers-test.html in headless Chrome. The checks cover the ten ages,
ten rarities, the 100 base tiers, all nine ascension bands plus the single seat
at tier 1000, ability scaling, the 17 stats and the Origin creature at 745.

    python tests/run_tiers_test.py
    python tests/run_tiers_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_tiers_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/tiers-test.html', 'tier ladder test', default_timeout=120))
