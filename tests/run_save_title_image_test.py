#!/usr/bin/env python
"""Content-addressed title-image storage regression.

Checks IndexedDB deduplication, local save references, boot resolution, and
that save codes and portable/cloud exports still carry the actual image.

    python tests/run_save_title_image_test.py
    python tests/run_save_title_image_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_save_title_image_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/save-title-image-test.html',
        'content-addressed title image test',
        default_timeout=120,
        realtime=True,
    ))