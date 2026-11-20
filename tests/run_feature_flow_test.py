#!/usr/bin/env python
"""Browser flow for the five-part feature pass.

Boots the real index.html and exercises the parts that only exist at runtime:
per-game score records raised and saved by Actions.finishGame, the best score in
every game header, a menu that fills the screen, send-all-home, the custom
seasons (manual only, real weather pools, calendar intact), the deeper Vault
rotation and the live biweekly challenge event.

The static side — wiring, class names, counts and the cache buster — is pinned by
tests/run_feature_contract_test.py.

    python tests/run_feature_flow_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_feature_flow_test.py
"""

import sys

from run_page_test import main


if __name__ == '__main__':
    sys.exit(main(
        '/tests/feature-flow-test.html',
        'feature flow test',
        default_timeout=90,
        realtime=True,
        viewport=(390, 844),
    ))
