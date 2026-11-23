#!/usr/bin/env python
"""Puffle favourite things regression.

Boots the real game headlessly with a disposable save and checks that every
Sprite Puffle family — and every breed, coat and egg in the save — resolves a
complete, stable set of favourite food, drink, treat, toy, game, home biome,
thriving scenes and favourite nook.

    python tests/run_puffle_comforts_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_puffle_comforts_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/puffle-comforts-test.html', 'puffle favourite things test'))
