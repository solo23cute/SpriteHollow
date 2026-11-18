#!/usr/bin/env python
"""Direct LazyGrid.refresh regression.

Exercises the shared helper without the Collection integration: keyed cards
survive reorders and removals, duplicate keys take the rebuild fallback, a
grid without keys takes the same fallback while preserving scroll position,
and an arrival burst mounts at most one extra batch.

    python tests/run_lazy_grid_refresh_test.py
    python tests/run_lazy_grid_refresh_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_lazy_grid_refresh_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/lazy-grid-refresh-test.html', 'lazy grid refresh', default_timeout=90))
