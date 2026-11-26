#!/usr/bin/env python
"""Sprite Ruffle kingdom integrity check.

Boots the real game headlessly and proves the largest family table in the game
hangs together: nine ranks and forty-two families, every breed resolving its
family's palette, homes, signature ability and four tastes, every stored colour
equal to its tier's, and the kingdom sheet plus family card reaching all 76.

    python tests/run_sprite_ruffle_family_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/sprite-ruffle-family-test.html', 'sprite ruffle kingdom integrity test'))
