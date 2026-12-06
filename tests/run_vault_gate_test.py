#!/usr/bin/env python
"""Vault gate determinism regression.

    python tests/run_vault_gate_test.py
    python tests/run_vault_gate_test.py --timeout 180
    CHROME_BIN="/path/to/chrome" python tests/run_vault_gate_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/game-page-test.html?case=vault-gate',
        'vault gate determinism test',
        default_timeout=180,
        realtime=True,
    ))
