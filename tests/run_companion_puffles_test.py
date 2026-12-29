#!/usr/bin/env python
"""Companion Puffles rollout regression.

    python tests/run_companion_puffles_test.py
    python tests/run_companion_puffles_test.py --timeout 140
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/companion-puffles-test.html', 'Companion Puffles test', default_timeout=140))
