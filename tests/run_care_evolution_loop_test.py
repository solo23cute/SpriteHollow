#!/usr/bin/env python
"""The smallest care-to-evolution vertical slice.

Runs tests/care-evolution-loop-test.html in headless Chrome. A real care action
must advance the daily care gates, grant the first-home memory, make the Ancient
Variant ready, and commit through the existing evolution writer.

    python tests/run_care_evolution_loop_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_care_evolution_loop_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/care-evolution-loop-test.html', 'care evolution loop test', default_timeout=180))
