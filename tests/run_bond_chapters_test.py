#!/usr/bin/env python
"""Bond chapter and Story shelf regression.

    python tests/run_bond_chapters_test.py
    python tests/run_bond_chapters_test.py --timeout 140
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/bond-chapters-test.html', 'Bond chapters test', default_timeout=140))
