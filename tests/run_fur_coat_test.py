#!/usr/bin/env python
"""Fur coat regression.

Every puffle wears fur: all registered coats draw a fluff layer (including the
old bare 'smooth' coat), new sprites roll a coat from the round ladder, and a
save written before coats existed still renders fur.

    python tests/run_fur_coat_test.py
    python tests/run_fur_coat_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_fur_coat_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/fur-coat-test.html', 'fur coat test'))
