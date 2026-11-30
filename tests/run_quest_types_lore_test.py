#!/usr/bin/env python
"""Slice 20-21 regression test.

Runs tests/quest-types-lore-test.html in headless Chrome. The checks cover the
eight quest types, the one-board lifecycle, care gates, weekly caps, once-only
seats, the six-field lore engine, and the 23-field companion codex on the
existing collection detail.

    python tests/run_quest_types_lore_test.py
    python tests/run_quest_types_lore_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_quest_types_lore_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/quest-types-lore-test.html', 'quest types and lore test', default_timeout=180, clock='today'))
