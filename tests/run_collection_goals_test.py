#!/usr/bin/env python
"""Collection next-goal rail regression.

Boots the real game headlessly with a disposable save and checks the four
compact completion targets, their progress, and their deep links without
restoring the removed family picker.

    python tests/run_collection_goals_test.py
    python tests/run_collection_goals_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_collection_goals_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/collection-goals-test.html', 'collection next goals test'))
