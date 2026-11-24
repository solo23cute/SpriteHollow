#!/usr/bin/env python
"""Collection Constellations UI regression.

Checks the Collection strip, detail sheet routes, atlas, Codex entry, the
retired claim-field cleanup, and the empty/all-complete fallbacks, against a
seeded save with a finished habitat chart and a near-finished one.

It runs through the shared headless harness rather than a normal browser tab:
a tab can answer from its own cache and grade an older copy of the checks, and
a background tab has its timers throttled, so a 6s wait for a mounted strip
could fail on a slow paint rather than on the code.

    python tests/run_constellations_ui_test.py
    python tests/run_constellations_ui_test.py --timeout 240
    CHROME_BIN="/path/to/chrome" python tests/run_constellations_ui_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/constellations-ui-test.html',
        'constellation ui test',
        default_timeout=240,
        realtime=True,
    ))
