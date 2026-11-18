#!/usr/bin/env python
"""Resident picker and egg gift picker regression.

Boots the real game with a disposable save, then checks both virtual pickers:
first batch, observer-driven next batch, scroll-rooted observers, silent-observer
fallback reveal, search/filter resets, empty states, row selection, and
observer/grid cleanup on empty results and close.

    python tests/run_resident_egggift_picker_test.py
    python tests/run_resident_egggift_picker_test.py --timeout 120
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/resident-egggift-picker-test.html', 'resident and egg gift picker regression', default_timeout=90))
