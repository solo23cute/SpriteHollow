#!/usr/bin/env python
"""Optional Monarch trial regression.

    python tests/run_monarch_trial_test.py
    python tests/run_monarch_trial_test.py --timeout 180
    CHROME_BIN="/path/to/chrome" python tests/run_monarch_trial_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/game-page-test.html?case=monarch-trial',
        'monarch trial test',
        default_timeout=180,
        realtime=True,
    ))
