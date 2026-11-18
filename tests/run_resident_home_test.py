#!/usr/bin/env python
"""Resident home resolution regression.

GTA 1 residents must resolve to their own districts: London characters to
London Streets, Liberty City characters to Liberty City Docks, and San Andreas
characters to San Andreas Backroads. Each district filter and habitat label
must follow that resolution in the Homes finder.

    python tests/run_resident_home_test.py
    python tests/run_resident_home_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_resident_home_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/game-page-test.html?case=resident-home', 'resident home test'))
