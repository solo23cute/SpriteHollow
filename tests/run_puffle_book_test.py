#!/usr/bin/env python
"""Puffle & Squishy Puffle Collection regression.

Boots the real game and opens the puffle book from the Collection entry point's
module, then checks the 276-row catalogue, the daily scout, care and evolution,
body/colour/name/favourite customisation, animation choices, a secret
combination and localStorage persistence. No server needs to be running first.

    python tests/run_puffle_book_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_puffle_book_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/puffle-book-test.html', 'puffle book collection test',
                  default_timeout=180))
