#!/usr/bin/env python
"""Collection live-refresh mounted-card regression.

Boots the real game headlessly with a disposable save, loads both Collection
grids past their first LazyGrid batch, changes active and retired sprites to
resting and to a finish, moves a lower card to the front with a level-up,
exercises element-filter and search resets (full batch, totals, scroll, empty
state, and clearing back), retires the focused card to check the focus
fallback, carries one sprite through retirement and back, then verifies a burst
of arrivals mounts only one capped batch and a two-hatch commit on a fully
mounted grid loads both arrivals without evicting mounted cards. Each refresh
must keep unchanged cards on their original DOM nodes, with focus and scroll
anchor intact.

    python tests/run_collection_live_refresh_test.py
    python tests/run_collection_live_refresh_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_collection_live_refresh_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/collection-live-refresh-test.html', 'collection live refresh', default_timeout=90))
