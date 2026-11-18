#!/usr/bin/env python
"""First Flight tour gate regression.

Boots the real game with a disposable save, checks that the First Flight card
is hidden while the induction tour is unseen, then verifies the card repaints
immediately after both finishing and skipping the tour.

    python tests/run_first_flight_tour_gate_test.py
    python tests/run_first_flight_tour_gate_test.py --timeout 120
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/first-flight-tour-gate-test.html', 'first flight tour gate test'))
