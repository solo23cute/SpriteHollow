#!/usr/bin/env python
"""Cross-device save conflict chooser regression.

Checks comparison summaries, the conservative merged save, schema validity, and
that the real save-code restore path opens the chooser before changing anything.

    python tests/run_save_conflict_test.py
    python tests/run_save_conflict_test.py --timeout 150
    CHROME_BIN="/path/to/chrome" python tests/run_save_conflict_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/save-conflict-test.html', 'save conflict test'))
