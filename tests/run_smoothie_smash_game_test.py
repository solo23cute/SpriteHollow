#!/usr/bin/env python
"""Smoothie Smash regression.

Opens the smoothie arcade game, jumps on an ingredient, serves all three
recipe types, and confirms each recipe food reaches the pantry.

    python tests/run_smoothie_smash_game_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/smoothie-smash-game-test.html',
        'Smoothie Smash test',
        default_timeout=120,
        realtime=True,
        viewport=(390, 844),
    ))
