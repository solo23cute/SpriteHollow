#!/usr/bin/env python
"""Pure Nest egg-queue and batch-summary regression.

Loads the helper and its pure tests directly, without booting the game.

    python tests/run_nest_queue_test.py
    python tests/run_nest_queue_test.py --timeout 60
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/nest-queue-test.html', 'Nest queue pure test', default_timeout=60))
