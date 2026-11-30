#!/usr/bin/env python
"""Spirit page regression.

Opens the Keeper's page in the real game frame and checks the three behaviours
that are easy to regress: the need bars read the active sprite's stored
hunger/energy, Play leaves for the Play screen, and tapping the portrait pets
the active sprite. The test drives the actual DOM controls, not a copy of the
page markup.

    python tests/run_spirit_page_test.py
    python tools/gate.py --only spirit_page
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/spirit-page-test.html', 'spirit page regression'))
