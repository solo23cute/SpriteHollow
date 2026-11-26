#!/usr/bin/env python
"""Install and update nudges at phone width.

Both nudges are fixed overlays in index.html. This suite proves two never show
at once, the visible one clears the tab bar and the care dock, the screen
reserves its height, dismissing releases the next, and no care or navigation
control is under it.

    python tests/run_install_chips_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/install-chips-test.html', 'install and update nudges', realtime=True))
