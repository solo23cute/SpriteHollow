#!/usr/bin/env python
"""Native breed index parity.

Boots the game, loads the codex route and checks the wiki's A–Z index against
the shared row list, then proves the atlas tier and band sections still carry
every one of those rows.

    python tests/run_native_breed_index_test.py
    python tests/run_native_breed_index_test.py --timeout 120
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/native-breed-index-test.html', 'Native breed index', default_timeout=120))
