#!/usr/bin/env python
"""Content reachability regression test.

Loads the game's data scripts in headless Chrome (or Edge) and checks that every
hybrid form has a pair or triad, every recipe key resolves in ELEMENTS, every
scene member has a type-egg or Vault route, and every type-egg species has a
positive price. No server needs to be running first.

    python tests/run_content_reachability_test.py
    python tests/run_content_reachability_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_content_reachability_test.py
"""

import sys

from run_page_test import main


if __name__ == '__main__':
    sys.exit(main('/tests/content-reachability-test.html', 'content reachability test', 120))
