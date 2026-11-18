#!/usr/bin/env python
"""LazyGrid scrolling inside a sheet regression.

Boots the real game headlessly with a disposable save, opens a sheet with a
LazyGrid, scrolls its sheet body, loads the next batch, and checks that the
visible card stays put. The manual fallback must stay hidden while the
IntersectionObserver is active.

    python tests/run_lazy_grid_sheet_test.py
    python tests/run_lazy_grid_sheet_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_lazy_grid_sheet_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/lazy-grid-sheet-test.html', 'lazy grid sheet scroll', default_timeout=90))
