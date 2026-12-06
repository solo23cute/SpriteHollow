#!/usr/bin/env python
"""Hollowdex ledger across every local Hollow.

The game keeps four save slots, and the live save is only the active one. The
Hollowdex ledger must count records from all of them once each, skip the active
slot copy, and fall back to a single-Hollow line when there is only one.

    python tests/run_hollowdex_ledger_test.py
    python tests/run_hollowdex_ledger_test.py --timeout 120
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/hollowdex-ledger-test.html', 'hollowdex ledger test', default_timeout=120))
