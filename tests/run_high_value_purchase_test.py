#!/usr/bin/env python
"""Nest purchase guard regression.

High-value eggs and every permanent incubator unlock must ask before spending,
cancel without a charge, confirm at the listed price, and offer an 8-second undo
that removes the egg or uninstalls the incubator and refunds the coins.

    python tests/run_high_value_purchase_test.py
    python tests/run_high_value_purchase_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_high_value_purchase_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/high-value-purchase-test.html', 'high-value purchase test', default_timeout=120))
