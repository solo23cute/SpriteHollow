#!/usr/bin/env python
"""Creator Forge regression: deterministic rolls, real registration, Codex ledger.

    python tests/run_puffle_forge_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_puffle_forge_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/game-page-test.html?case=puffle-forge',
        'puffle forge test',
        default_timeout=150,
        realtime=True,
    ))
