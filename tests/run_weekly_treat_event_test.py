#!/usr/bin/env python
"""Free Treat Week regression.

Boots the real game with an active puffle and drives the alternating treat week,
all seven daily categories, puffle-favorite selection, one free pantry food per
day, rest-week rejection, and the weekly-challenge card.

    python tests/run_weekly_treat_event_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_weekly_treat_event_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/weekly-treat-event-test.html',
        'Free Treat Week test',
        default_timeout=120,
        realtime=True,
        viewport=(390, 844),
        clock='today',
    ))
