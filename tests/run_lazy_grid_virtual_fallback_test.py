#!/usr/bin/env python
"""Virtual LazyGrid fallback regression.

Boots the real game headlessly with a disposable save, removes
IntersectionObserver, and verifies that a virtual LazyGrid shows a labeled
manual button that loads the next batch.

    python tests/run_lazy_grid_virtual_fallback_test.py
    python tests/run_lazy_grid_virtual_fallback_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_lazy_grid_virtual_fallback_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/lazy-grid-virtual-fallback-test.html', 'lazy grid virtual fallback', default_timeout=90))
