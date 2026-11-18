#!/usr/bin/env python
"""Finish collection slice regression for Collection and Codex.

Boots the real game headlessly with a disposable save that owns active and
retired Gold, Gummy, Cursed, and unfinished sprites. Verifies per-finish owned
counts, exact drop shares, and the finish filters on both screens.

    python tests/run_finish_collection_test.py
    python tests/run_finish_collection_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_finish_collection_test.py

"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/game-page-test.html?case=finish-collection', 'finish collection', default_timeout=90))
