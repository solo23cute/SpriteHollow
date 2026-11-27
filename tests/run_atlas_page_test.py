"""Rarity Atlas page regression.

Boots the real game, rebuilds atlas.html from the live tables in the page and
fails when the committed file differs, so the published atlas cannot fall
behind the data it describes.

    python tests/run_atlas_page_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_atlas_page_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/atlas-page-test.html', 'rarity atlas page', default_timeout=180))
