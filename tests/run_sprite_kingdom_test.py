#!/usr/bin/env python
"""Sprite Puffle Kingdom hub test.

Runs tests/sprite-kingdom-test.html in headless Chrome. The checks open the hub
the way a player does and compare what it renders against the seeded save:
hero counts and score, the tablist and its keyboard pattern, the sky-charts
hand-off to the collection atlas, the three structure tiers, hybrid readiness,
the "next sky road" strip, a real egg purchase through the Nest and the one
live seasonal court.

The seasonal check reads the rendered month, so the suite runs on the shared
calendar shift (``clock='today'``).

    python tests/run_sprite_kingdom_test.py
    python tests/run_sprite_kingdom_test.py --timeout 180
    CHROME_BIN="/path/to/chrome" python tests/run_sprite_kingdom_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/sprite-kingdom-test.html', 'sprite kingdom test',
                  default_timeout=240, clock='today'))
