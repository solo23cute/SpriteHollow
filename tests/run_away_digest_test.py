#!/usr/bin/env python
"""While-you-were-away digest: the returning-session card and its repair.

Seeds a save whose last tick is three hours old, boots the game, and checks the
digest reports the care drained from the sprite that was out, the at-home sprite
that lost nothing, the care streak that can no longer continue, the hotel coins
that accrued and the egg that is ready. Then repairs the worst sprite with its
one button and reloads with a two-minute gap to prove a refresh stays quiet.

    python tests/run_away_digest_test.py
    python tests/run_away_digest_test.py --timeout 180
    CHROME_BIN="/path/to/chrome" python tests/run_away_digest_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/away-digest-test.html',
        'away digest test',
        default_timeout=180,
        virtual_time_budget=120000,
    ))
