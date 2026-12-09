#!/usr/bin/env python
"""Sprite Puffles collection regression.

Boots the real game and lazy-loads the three Sprite Puffles modules the way the
Collection button does, then checks the 1,035-row catalogue, 45 species, 23
families, 14 textures, 21 customisation groups, seven evolutions, daily rifts,
care, secret combinations, both views, all tracks, sound and persistence.
No server needs to be running first.

    python tests/run_sprite_puffles_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_sprite_puffles_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/sprite-puffles-test.html', 'Sprite Puffles collection test',
                  default_timeout=240))
