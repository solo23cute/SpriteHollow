#!/usr/bin/env python
"""Slam Dunk regression.

Opens the basketball sport and checks the leap, rim-timed slam, miss state,
score, result panel, and collected sport rewards.

    python tests/run_slam_dunk_game_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/slam-dunk-game-test.html',
        'Slam Dunk test',
        default_timeout=120,
        realtime=True,
        viewport=(390, 844),
    ))
