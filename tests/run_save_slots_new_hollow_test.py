#!/usr/bin/env python
"""Starting a brand-new Hollow in a save slot.

Checks the real slot module: the Hollow in use is kept in its slot, the chosen
slot becomes a fresh unstarted save, the live save becomes that new Hollow, the
banked coins stay behind, and locked or out-of-range runs change nothing.

    python tests/run_save_slots_new_hollow_test.py
    python tests/run_save_slots_new_hollow_test.py --timeout 120
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/save-slots-new-hollow-test.html',
        'new Hollow in a slot',
        default_timeout=120,
        virtual_time_budget=60000,
    ))
