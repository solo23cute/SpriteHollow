#!/usr/bin/env python
"""Legwear tier measurement QA against real screens.

Boots the real game with a disposable save and samples the sprites the Hollow,
Codex and Roster screens paint, plus padded and bordered fixtures, to prove the
tier observer measures the unrotated CSS box rather than the rotated bounding box
the idle motion produces.

    python tests/run_legwear_tier_measurement_test.py
    python tests/run_legwear_tier_measurement_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_legwear_tier_measurement_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/game-page-test.html?case=legwear-tier-measurement',
        'legwear tier real-screen measurement QA',
        default_timeout=180,
        realtime=True,
    ))
