#!/usr/bin/env python
"""Save schema regression test.

Runs tests/save-schema-test.html in headless Chrome. The checks cover the one
pre-v2 legacy compatibility migration for leaf homes and weatherOff, v2
normalization, validation, version rejection, malformed-input handling, and the
three save-code formats against the legacy-compat current save fixture.

    python tests/run_save_schema_test.py
    python tests/run_save_schema_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_save_schema_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/save-schema-test.html', 'save schema test', default_timeout=120))
