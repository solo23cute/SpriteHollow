#!/usr/bin/env python
"""IndexedDB save archive migration and boot-recovery regression.

Verifies that legacy backup, restore-point and quarantine keys are copied into
IndexedDB, read back, and only then removed; that the synchronous recovery API
reads the hydrated archive; that the image cap stays at 96 KB until migration
and hot-usage checks pass; and that boot recovery awaits the archive before
deciding a missing live save is a first run.

    python tests/run_save_archive_test.py
    python tests/run_save_archive_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_save_archive_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/save-archive-test.html',
        'save archive migration test',
        default_timeout=120,
        virtual_time_budget=60000,
        realtime=True,
    ))
