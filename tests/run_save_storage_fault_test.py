#!/usr/bin/env python
"""Fault injection for the revised save storage layout.

Runs the IndexedDB-backed suite with quota, migration, slot-switch, journal and
eviction faults, then runs the same page with IndexedDB unavailable to check the
localStorage fallback and title-image reference cleanup.

    python tests/run_save_storage_fault_test.py
    python tests/run_save_storage_fault_test.py --timeout 150
    CHROME_BIN="/path/to/chrome" python tests/run_save_storage_fault_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    status = main(
        '/tests/save-storage-fault-test.html',
        'save storage fault injection test',
        default_timeout=150,
        realtime=True,
    )
    fallback = main(
        '/tests/save-storage-fault-test.html?idb=off',
        'save storage unavailable test',
        default_timeout=60,
        virtual_time_budget=20000,
    )
    sys.exit(status or fallback)
