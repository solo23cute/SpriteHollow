#!/usr/bin/env python
"""Egg merge regression.

Two eggs must fuse into one hatched puffle of a new breed, consume both shells,
and reject an egg paired with a hatched sprite.

    python tests/run_egg_merge_test.py
    python tests/run_egg_merge_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_egg_merge_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/game-page-test.html?case=egg-merge',
        'egg merge test',
        default_timeout=150,
        realtime=True,
    ))
