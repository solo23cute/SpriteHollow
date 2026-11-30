#!/usr/bin/env python
"""World-content regression test.

Runs tests/world-content-test.html in headless Chrome. The checks cover the
32-field schema, the 1,000-tier generator, band anchors, tier 1000, the sprite
bridge and save cleaning.

    python tests/run_world_content_test.py
    python tests/run_world_content_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_world_content_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    status = main('/tests/world-content-test.html', 'world content test', default_timeout=120)
    hydrate = main(
        '/tests/world-content-hydrate-test.html',
        'world content hydrate test',
        default_timeout=180,
    )
    sys.exit(status or hydrate)
