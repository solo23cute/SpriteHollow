#!/usr/bin/env python
"""Club Penguin puffle evolution regression test.

Runs tests/cp-puffle-evolution-test.html in headless Chrome. The checks cover
all twelve classic puffle forms, diet mapping and gating, the real detail-sheet
picker, the rendered puffle layers, and save hydration.

    python tests/run_cp_puffle_evolution_test.py
    python tests/run_cp_puffle_evolution_test.py --timeout 140
    CHROME_BIN="/path/to/chrome" python tests/run_cp_puffle_evolution_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/cp-puffle-evolution-test.html', 'Club Penguin puffle evolution test', default_timeout=140))
