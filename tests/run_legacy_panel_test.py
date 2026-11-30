#!/usr/bin/env python
"""Legacy panel booted integration.

Boots the real game on the Hollow screen, opens District Quests through the
Legacy panel trigger, claims one ready mastery milestone and one ready endless
contract through their buttons, and proves neither claim can pay twice.

    python tests/run_legacy_panel_test.py
    python tests/run_legacy_panel_test.py --timeout 120
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/legacy-panel-test.html', 'Legacy panel test', default_timeout=120, clock='today'))
