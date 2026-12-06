#!/usr/bin/env python
"""Vault record audit and repair.

A disposable Hollow is seeded with a good Vault record, a missing sheet, a
mismatched sheet, a duplicate record and an unnumbered vault-looking sprite.
The game-side ledger must name each one, rebuild only what the record proves,
and leave duplicates and unknown sprites in the Nest.

    python tests/run_vault_ledger_test.py
    python tests/run_vault_ledger_test.py --timeout 120
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/vault-ledger-test.html', 'vault ledger test', default_timeout=120))
