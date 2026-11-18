#!/usr/bin/env python
"""Hollow Compass fixture and live-Home regression.

The page checks the pure builder against fixture saves, then boots the real game
and verifies the Home strip, the family/atlas/vault focus hooks, and all four
deep-link targets. No server needs to be running first.

    python tests/run_hollow_compass_test.py
    python tests/run_hollow_compass_test.py --timeout 140
    CHROME_BIN="/path/to/chrome" python tests/run_hollow_compass_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/hollow-compass-test.html', 'Hollow Compass test', default_timeout=140))
