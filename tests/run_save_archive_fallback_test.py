#!/usr/bin/env python
"""IndexedDB-unavailable fallback for the save archive.

With IndexedDB disabled, no legacy archive key may be deleted, SaveIntegrity
must keep reading those copies, and the image cap must stay at 96 KB.

    python tests/run_save_archive_fallback_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_save_archive_fallback_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/save-archive-fallback-test.html',
        'save archive fallback test',
        default_timeout=60,
        virtual_time_budget=20000,
    ))
