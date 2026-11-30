#!/usr/bin/env python
"""v3 save shell regression.

Runs tests/save-v3-test.html in headless Chrome. The checks cover the pure v3
schema and defaults, copy-on-write v2 migration, fixture byte/checksum locks,
and the level-5 reward ledger including deterministic drops and idempotency.

    python tests/run_save_v3_test.py
    python tests/run_save_v3_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_save_v3_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/save-v3-test.html', 'save v3 test', default_timeout=120, clock='today'))
