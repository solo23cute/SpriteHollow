#!/usr/bin/env python
"""Puffle Creatures evolution regression test.

Runs tests/cp-puffle-creature-evolution-test.html in headless Chrome. The checks
cover the eight later Club Penguin creatures, their diet mapping and gating, the
real detail-sheet picker, rendered creature layers, and save hydration.

    python tests/run_cp_puffle_creature_evolution_test.py
    python tests/run_cp_puffle_creature_evolution_test.py --timeout 140
    CHROME_BIN="/path/to/chrome" python tests/run_cp_puffle_creature_evolution_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/cp-puffle-creature-evolution-test.html', 'Puffle Creatures evolution test', default_timeout=140))
