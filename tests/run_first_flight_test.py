#!/usr/bin/env python
"""First Flight model regression.

Runs tests/first-flight-test.html in headless Chrome (or Edge) with a throwaway
profile. The page loads src/first-flight.js, the local funnel module, the test
file, and its fixture saves, then publishes the result for the shared runner.

    python tests/run_first_flight_test.py
    python tests/run_first_flight_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_first_flight_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/first-flight-test.html', 'first flight model test'))
