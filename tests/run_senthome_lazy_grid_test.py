#!/usr/bin/env python
"""Sent Home LazyGrid repaint and teardown regression.

Mounts the real Sent Home screen with ten sprites at home and thirty away,
repaints it through a Collect action, and then leaves the tab, checking that
each grid disconnects its observers, drops its fallback timer and rebuilds its
batches from the first card every time.

    python tests/run_senthome_lazy_grid_test.py
    python tests/run_senthome_lazy_grid_test.py --timeout 120
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/senthome-lazy-grid-test.html', 'Sent Home LazyGrid repaint', default_timeout=90))
