#!/usr/bin/env python
"""Kingdom hybrid drift test.

Runs tests/kingdom-hybrids-test.html in headless Chrome. The Kingdom hub carries
its own hybrid table while the Nursery breeds from HYBRID_NAMES, and nothing
derives one from the other. The checks load the kingdom route, resolve each
hybrid's family pair to its species pair, and prove the Nursery has the same
pair under the same name - so a fourth hybrid cannot be added to one table
alone.

    python tests/run_kingdom_hybrids_test.py
    python tests/run_kingdom_hybrids_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_kingdom_hybrids_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/kingdom-hybrids-test.html', 'kingdom hybrids test', default_timeout=180))
