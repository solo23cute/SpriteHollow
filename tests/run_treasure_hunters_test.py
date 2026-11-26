#!/usr/bin/env python
"""Treasure Hunters season wiring.

Boots the real game headlessly and pins the season to one record: the family
roster, the collection flag its sprites carry, the collection wave that counts
it, and the two secret keepers gated at 8 and 17 the way the Fortnite Legacy
pair is gated at 8 and 16.

    python tests/run_treasure_hunters_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_treasure_hunters_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/treasure-hunters-test.html', 'treasure hunters season wiring'))
