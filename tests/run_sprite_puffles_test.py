#!/usr/bin/env python
"""Sprite Puffles collection regression.

Boots the real game and lazy-loads the three Sprite Puffles modules the way the
Collection button does, then checks the 759-row catalogue, all 23 variants, the
daily rifts, care/evolution/mastery, variant switching, all collection tracks,
sound motifs and localStorage persistence. No server needs to be running first.

    python tests/run_sprite_puffles_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_sprite_puffles_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/sprite-puffles-test.html', 'Sprite Puffles collection test',
                  default_timeout=240))
