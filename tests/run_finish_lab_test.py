#!/usr/bin/env python
"""Finish Lab regression for the Codex comparison matrix.

Boots the real game headlessly and verifies the Codex entry point, the initial
lazy batch, renderer reuse, family-scope switching, and style add/remove.

    python tests/run_finish_lab_test.py
    python tests/run_finish_lab_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_finish_lab_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/game-page-test.html?case=finish-lab', 'finish lab', default_timeout=90))
