#!/usr/bin/env python
"""Record-class duel matchmaking regression.

    python tests/run_duel_class_test.py
    python tests/run_duel_class_test.py --timeout 180
    CHROME_BIN="/path/to/chrome" python tests/run_duel_class_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/game-page-test.html?case=duel-class',
        'record class duel test',
        default_timeout=150,
        realtime=True,
    ))
