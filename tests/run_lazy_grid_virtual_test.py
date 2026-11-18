#!/usr/bin/env python
"""Virtual LazyGrid regression.

Boots the real game headlessly with a disposable save, opens a sheet with a
virtual LazyGrid, loads several batches, verifies that the top trim preserves
the first visible card, loads earlier cards at scrollTop 0, and closes the
sheet without moving the background screen.

    python tests/run_lazy_grid_virtual_test.py
    python tests/run_lazy_grid_virtual_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_lazy_grid_virtual_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/lazy-grid-virtual-test.html', 'lazy grid virtual', default_timeout=90))
