#!/usr/bin/env python
"""Event vigil regression.

Boots the real game headlessly with a disposable save and plays the playable
half of an event preset: a run short of the target must file nothing, a kept
run must file the badge once for the day, a stale preset must be refused, and
the game itself must open wearing the live event's name and motes.

The suite opens a live game overlay and reads it back, so it runs on the wall
clock: virtual time never delivers the frames a mounted overlay expects.

    python tests/run_event_vigil_test.py
    python tests/run_event_vigil_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_event_vigil_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/event-vigil-test.html',
        'event vigil test',
        default_timeout=120,
        realtime=True,
        clock='today',
    ))
