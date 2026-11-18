#!/usr/bin/env python
"""First Flight Nest completion card regression.

Boots the real game, opens the Nest, performs a first fusion, and checks that the
First Flight completion/claim card appears there and disappears after claiming.

    python tests/run_first_flight_nest_card_test.py
    python tests/run_first_flight_nest_card_test.py --timeout 120
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/first-flight-nest-card-test.html', 'first flight nest completion card test'))
