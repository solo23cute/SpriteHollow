#!/usr/bin/env python
"""Element Card Duel regression.

Opens the card duel from the Play shelf and plays all three rounds, checking
the hidden opponent reveal, the round result, and the pantry food payout when
the finished game is collected.

    python tests/run_card_duel_game_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_card_duel_game_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/card-duel-game-test.html',
        'Element Card Duel test',
        default_timeout=120,
        realtime=True,
        viewport=(390, 844),
    ))
