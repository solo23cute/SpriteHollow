#!/usr/bin/env python
"""Sprite Puffle family picker to Photo Mode sync regression.

Boots the real game headlessly with a disposable save, opens the one Sprite
Puffle, selects a style, finish and cosmetic in the family sheet, then opens
Photo Mode. The handoff must carry those exact three choices, the portrait
must render all three, and switching a photo frame must keep them. It then
reopens the sheet, clears the finish to None, and checks Photo Mode receives
an explicit empty finish instead of falling back to the Sprite Puffle's own
Gold finish.

    python tests/run_puffle_photo_sync_test.py
    python tests/run_puffle_photo_sync_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_puffle_photo_sync_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/puffle-photo-sync-test.html', 'puffle photo sync', default_timeout=90))
