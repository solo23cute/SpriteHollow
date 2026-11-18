#!/usr/bin/env python
"""Coin bank regression: delete the save or start over, keep the coins.

Boots the real game with a seeded save, removes every save key except the wallet
record, and checks the fresh Hollow has no sprites or progress but exactly the
banked coins. Then repeats the guarantee through the in-app Start over path,
which writes a fresh save and reloads the frame.

    python tests/run_coin_bank_test.py
    python tests/run_coin_bank_test.py --timeout 150
    CHROME_BIN="/path/to/chrome" python tests/run_coin_bank_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/coin-bank-test.html',
        'coin bank test',
        default_timeout=150,
        virtual_time_budget=90000,
    ))
