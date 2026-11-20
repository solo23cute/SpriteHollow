#!/usr/bin/env python
"""Frame Studio named presets and share-code regression.

Boots a disposable Hollow with one seeded preset, saves two more, exports one,
imports it back after deletion, and checks Daily auto/Custom colours still
behave as before.

    python tests/run_frame_presets_test.py
    python tests/run_frame_presets_test.py --timeout 140
    CHROME_BIN="/path/to/chrome" python tests/run_frame_presets_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/frame-presets-test.html', 'Frame presets regression', default_timeout=120))
