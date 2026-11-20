#!/usr/bin/env python
"""Rolling backups, restore points, quarantine, save recovery, and coin bank.

Runs the pure SaveIntegrity checks in a page, then boots the real game with a
healthy save to create a backup and a restore point, with a deliberately
truncated live save to prove boot shows recovery without overwriting it, with
no readable copy to exercise Start over, and with a readable copy behind a
quota error. The same page checks unsupported SH-save-2 codes, exact pre-image
preservation, and that reset leaves slots, backups, quarantine and cloud data
alone.

The coin bank page is part of this suite: deleting every save key must open a
fresh Hollow that still has the exact banked coins. Keeping the two pages under
one runner means the save contract cannot lose either half. No server needs to
be running first.

    python tests/run_save_integrity_test.py
    python tests/run_save_integrity_test.py --timeout 240
    CHROME_BIN="/path/to/chrome" python tests/run_save_integrity_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    status = main(
        '/tests/save-integrity-test.html',
        'save integrity test',
        default_timeout=300,
        virtual_time_budget=240000,
    )
    bank = main(
        '/tests/coin-bank-test.html',
        'coin bank test',
        default_timeout=300,
        virtual_time_budget=240000,
    )
    sys.exit(status or bank)
