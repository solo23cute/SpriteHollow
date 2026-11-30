#!/usr/bin/env python
"""Flappy Pet and full-board layout regression.

Opens Flappy Pet from the Play screen, drives the deterministic game hooks to
pass and hit gates, and checks that the older full-bleed stages fill the board
instead of sitting at a fixed 240px height.

    python tests/run_flappy_pet_test.py
    python tools/gate.py --only flappy_pet
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/flappy-pet-test.html',
        'Flappy Pet regression',
        default_timeout=120,
        realtime=True,
        viewport=(390, 844),
    ))
