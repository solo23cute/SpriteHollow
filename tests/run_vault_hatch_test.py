#!/usr/bin/env python
"""Vault hatch into a real Hollow save.

A puffle hatched on the Everything Vault page must land in the game's own
sprite-hollow.save.v2 payload and survive the game's boot. This suite seeds a
disposable save, hatches from codex.html, and boots index.html from the result.

    python tests/run_vault_hatch_test.py
    python tests/run_vault_hatch_test.py --timeout 300
    CHROME_BIN="/path/to/chrome" python tests/run_vault_hatch_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/codex-hatch-test.html', 'Vault hatch save test', default_timeout=300, realtime=True))
