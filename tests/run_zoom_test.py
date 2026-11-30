#!/usr/bin/env python
"""Global screen zoom and auto-fit.

Runs tests/zoom-test.html in headless Chrome. The shared camera must keep the
app and portal inside 320px, 360px, 390px, 412px and tablet widths, while the
fixed minus/plus/Fit controls still change the scale and switch auto mode.

    python tests/run_zoom_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_zoom_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/zoom-test.html',
        'global zoom and auto-fit test',
        default_timeout=180,
        realtime=True,
        viewport=(1000, 1000),
    ))
