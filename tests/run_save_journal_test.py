#!/usr/bin/env python
"""Save-operation journal and alternating live-generation regression.

Checks the pure journal resolver phases and a real boot that finishes an
interrupted slot switch before state is inspected.

    python tests/run_save_journal_test.py
    python tests/run_save_journal_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_save_journal_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/save-journal-test.html',
        'save journal regression',
        default_timeout=120,
        virtual_time_budget=60000,
    ))
