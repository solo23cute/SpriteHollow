#!/usr/bin/env python
"""Game payout copy audit.

Boots the real game with a high-rarity sprite, then checks that the advertised
payout matches gameCoinPayout and the 200-coin cap everywhere it is quoted: the
Activities screen, every game card, the apex tier cards, and the Wiki section.

    python tests/run_game_payout_copy_test.py
    python tests/run_game_payout_copy_test.py --timeout 120
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/game-payout-copy-test.html',
        'game payout copy audit',
        default_timeout=150,
        realtime=True,
    ))
