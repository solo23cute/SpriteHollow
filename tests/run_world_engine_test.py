#!/usr/bin/env python
"""World Engine regression test.

Runs tests/world-engine-test.html in headless Chrome. The checks cover the
32-field creature contract, unique names for all 1,000 tiers, live-rank wiring,
the printed power formula, combat/element/calendar rules, ability scaling,
mutations, the nine world records and the shared tier-1000 seat.

    python tests/run_world_engine_test.py
    python tests/run_world_engine_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_world_engine_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/world-engine-test.html', 'world engine test', default_timeout=180))
