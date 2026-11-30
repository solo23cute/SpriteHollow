#!/usr/bin/env python
"""Friendship regression test.

Runs tests/friendship-test.html in headless Chrome. The checks cover the six
derived meters, their weights and reward ladder, safe hydration of the new
per-sprite fields, and the dashboard rendered by both the care and bond
codices.

    python tests/run_friendship_test.py
    python tests/run_friendship_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_friendship_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/friendship-test.html', 'friendship test', default_timeout=180))
