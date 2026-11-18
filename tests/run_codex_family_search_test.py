#!/usr/bin/env python
"""Codex family search regression.

Searching a species family label must return exactly that family, render only
its members, and clear back to the full type roster.

    python tests/run_codex_family_search_test.py
    python tests/run_codex_family_search_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_codex_family_search_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/game-page-test.html?case=codex-family-search', 'Codex family search test'))
