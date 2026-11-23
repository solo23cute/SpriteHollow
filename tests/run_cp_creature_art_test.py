#!/usr/bin/env python
"""Puffle Creature art gate.

Runs tests/cp-creature-art-test.html in headless Chrome. It judges the drawings
rather than the code path: every species and canon coat has to render a distinct,
complete sprite, the crystal ears and T-Rex crest have to be where the
composition needs them, and every coat's outline has to separate from its body.

    python tests/run_cp_creature_art_test.py
    python tests/run_cp_creature_art_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_cp_creature_art_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/cp-creature-art-test.html', 'Puffle Creature art gate', default_timeout=120))
