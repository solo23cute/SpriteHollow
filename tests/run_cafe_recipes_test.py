#!/usr/bin/env python
"""Cafe recipe loop regression.

Boots the real game headlessly and verifies the three Club recipe unlocks,
their free first serving, the unchanged normal reward payload, persistence,
and the legacy-save grandfather path.

    python tests/run_cafe_recipes_test.py
    python tests/run_cafe_recipes_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_cafe_recipes_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/game-page-test.html?case=cafe-recipes', 'cafe recipes', default_timeout=90))
