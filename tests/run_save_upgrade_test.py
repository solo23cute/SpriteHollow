#!/usr/bin/env python
"""Save upgrade survival regression.

Seeds a v2 save written by 4.9.95 with three puffles carrying a wide set of
fields, boots the real game, and checks that every puffle and field survives
normalization into 4.9.96.

    python tests/run_save_upgrade_test.py
    python tests/run_save_upgrade_test.py --timeout 180
    CHROME_BIN="/path/to/chrome" python tests/run_save_upgrade_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/save-upgrade-test.html', 'save upgrade survival test', default_timeout=180))
