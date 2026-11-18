#!/usr/bin/env python
"""New phone handoff regression.

Boots the real game with a disposable Hollow, then checks the local handoff
model, the reminder card, the two-step sheet, the packed save code and the
restore preview that hands off to the existing save comparison.

    python tests/run_new_phone_handoff_test.py
    python tests/run_new_phone_handoff_test.py --timeout 120
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/new-phone-handoff-test.html', 'new phone handoff test', default_timeout=120))
