#!/usr/bin/env python
"""Club best-score and medal regression.

Boots the real game headlessly and verifies the three Club medal ladders,
Activities card copy, result copy, per-game best persistence, and save merging.

    python tests/run_club_medals_test.py
    python tests/run_club_medals_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_club_medals_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/game-page-test.html?case=club-medals', 'club medals', default_timeout=90))
