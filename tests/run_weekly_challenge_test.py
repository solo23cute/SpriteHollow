#!/usr/bin/env python
"""Weekly challenge regression.

Boots the real game with a disposable save, then checks the featured game's
three medal thresholds, the local weekly best, the week reset, the share line,
and the card on the Activities screen.

    python tests/run_weekly_challenge_test.py
    python tests/run_weekly_challenge_test.py --timeout 120
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/weekly-challenge-test.html',
        'weekly challenge test',
        default_timeout=150,
        realtime=True,
        # "now + 1 hour is the same week" only holds if the run is not within an
        # hour of midnight, so the suite's own boundary is pinned to noon.
        clock='today',
    ))
