#!/usr/bin/env python
"""Event preset regression.

Saved badges store only their key, so the preset table has to keep resolving
that key to the visible name and badge. The suite boots the real game with a
disposable save and reads the table in it: the Starlight Vigil keeps its name
under the Celestial badge, the legacy ``starlight`` key still resolves, and the
genesis preset still answers to Genesis Dawn.

It runs through the shared headless harness rather than a normal browser tab:
a tab can answer from its own cache and grade an older copy of the checks.

    python tests/run_event_presets_test.py
    python tests/run_event_presets_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_event_presets_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/event-presets-test.html',
        'event preset test',
        default_timeout=120,
        realtime=True,
    ))
