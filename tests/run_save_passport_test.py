#!/usr/bin/env python
"""Save passport round trip.

A hatched Everything Vault puffle must leave one disposable Hollow as a
passport and arrive, sheet intact, in a second disposable Hollow with no
account, coins or whole-save restore involved.

    python tests/run_save_passport_test.py
    python tests/run_save_passport_test.py --timeout 180
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/save-passport-test.html', 'save passport test', default_timeout=180))
