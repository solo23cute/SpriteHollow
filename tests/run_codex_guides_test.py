#!/usr/bin/env python
"""Codex guide render regression.

The Famies dossier and the Harvest Garden are lazy, data-driven guides. This
renders both in the real game frame and checks each one still draws the counts
its own tables provide.

    python tests/run_codex_guides_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_codex_guides_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/game-page-test.html?case=codex-guides', 'Codex guides test'))
