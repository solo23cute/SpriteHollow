#!/usr/bin/env python
"""Exhaustive legwear tier QA.

Renders every leg style, palette, and back-facing turn frame at 34/49/120 in
headless Chrome, then checks computed tier visibility, raster coverage, raster
signatures, and the live ResizeObserver from the bundle index.html loads. No
server needs to be running first. The run uses the wall-clock driver because a
virtual-time budget never produces the frames ResizeObserver delivery needs.

    python tests/run_legwear_tier_test.py
    python tests/run_legwear_tier_test.py --timeout 300
    CHROME_BIN="/path/to/chrome" python tests/run_legwear_tier_test.py
"""

import sys

from run_page_test import main


if __name__ == '__main__':
    sys.exit(main(
        '/tests/legwear-tier-test.html',
        'legwear tier QA',
        # Every leg style, palette and turn frame is rendered in one page. On a
        # loaded machine (a parallel gate) that is far slower than alone, so the
        # page budget is generous; the gate's per-suite budget rises with it.
        default_timeout=1500,
        realtime=True,
    ))
