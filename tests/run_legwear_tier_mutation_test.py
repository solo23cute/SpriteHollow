#!/usr/bin/env python
"""Small sampled legwear-tier mutation QA.

Runs one 34px back fixture with the real tier stylesheet, then proves the
visibility and raster checks fail after removing or altering tier declarations.
This is separate from the exhaustive legwear matrix.

    python tests/run_legwear_tier_mutation_test.py
    python tests/run_legwear_tier_mutation_test.py --timeout 90
    CHROME_BIN="/path/to/chrome" python tests/run_legwear_tier_mutation_test.py
"""

import sys

from run_page_test import main


if __name__ == '__main__':
    sys.exit(main(
        '/tests/legwear-tier-mutation-test.html',
        'legwear tier sampled mutation QA',
        default_timeout=120,
        realtime=True,
    ))
