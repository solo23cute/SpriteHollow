#!/usr/bin/env python
"""Nest egg queue and batch hatch regression.

Boots the real game, opens the Nest, verifies the single-egg flow still works,
warms the waiting queue, batch-hatches every ready egg, and checks the summary.

    python tests/run_batch_hatch_test.py
    python tests/run_batch_hatch_test.py --timeout 140
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/batch-hatch-test.html', 'Nest batch hatch test', default_timeout=140))
