#!/usr/bin/env python
"""Type-egg search, rank and ownership filters, and starter purchase regression.

Boots the real game headlessly with a disposable save and checks the Nest's
search, owned/missing and rank filters, the windowed shelf, a starter purchase
and a deep-linked egg. No server needs to be running first.

    python tests/run_type_egg_family_test.py
    python tests/run_type_egg_family_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_type_egg_family_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/type-egg-family-test.html', 'type egg filter test'))
