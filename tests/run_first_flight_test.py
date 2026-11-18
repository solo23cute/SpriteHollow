#!/usr/bin/env python
"""First Flight model regression.

Runs tests/first-flight-test.html in headless Chrome (or Edge) with a throwaway
profile. The page loads src/first-flight.js, the local funnel module, the test
file, and its fixture saves, then publishes the result for the shared runner.

The page is polled over the DevTools protocol (realtime=True) rather than
snapshotted with --dump-dom, so the run reports the result the page publishes
and closes its browser instead of waiting on a dump that may never arrive.

    python tests/run_first_flight_test.py
    python tests/run_first_flight_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_first_flight_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/first-flight-test.html', 'first flight model test',
                  default_timeout=120, realtime=True))
