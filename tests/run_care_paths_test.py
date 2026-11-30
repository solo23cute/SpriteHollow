#!/usr/bin/env python
"""Care-path regression test.

Runs tests/care-paths-test.html in headless Chrome. The checks cover the four
care-locked paths, the six gates, memory and life-event grants, the impossible
high-level bypass, the Secret reveal threshold, and the care/evolution sheets.

    python tests/run_care_paths_test.py
    python tests/run_care_paths_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_care_paths_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/care-paths-test.html', 'care paths test', default_timeout=180))
