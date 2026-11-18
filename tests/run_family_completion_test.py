#!/usr/bin/env python
"""Family completion model regression.

Runs tests/family-completion-test.html in headless Chrome with a throwaway
profile. The page loads src/family-completion.js and its tests, then publishes
the result for the shared runner.

    python tests/run_family_completion_test.py
    python tests/run_family_completion_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_family_completion_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/family-completion-test.html', 'family completion model test',
                  default_timeout=120, realtime=True))
