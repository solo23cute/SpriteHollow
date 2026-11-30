#!/usr/bin/env python
"""Living World regression.

Boots the real game headlessly and checks the layer that joins the 23-field
companion codex to care, daily routine, memories, soul bond, family and the
1,000-tier world. The soul-bond gates are asserted exactly: 1000 friendship,
100 trust, 100 loyalty and perfect care.

    python tests/run_living_world_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_living_world_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/living-world-test.html', 'living world test'))
