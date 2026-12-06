#!/usr/bin/env python
"""Pet care regression: daily wish, needs forecast and inherited bond.

    python tests/run_pet_care_test.py
    python tests/run_pet_care_test.py --timeout 180
    CHROME_BIN="/path/to/chrome" python tests/run_pet_care_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/game-page-test.html?case=pet-care',
        'pet care test',
        default_timeout=150,
        realtime=True,
    ))
