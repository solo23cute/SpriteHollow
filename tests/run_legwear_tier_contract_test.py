#!/usr/bin/env python
"""Fast legwear tier selector-contract QA.

Loads boot-detail.css and proves the shared selector inventory rejects a new
tier-sensitive selector. This does not render the full legwear matrix.

    python tests/run_legwear_tier_contract_test.py
    python tests/run_legwear_tier_contract_test.py --timeout 60
    CHROME_BIN="/path/to/chrome" python tests/run_legwear_tier_contract_test.py
"""

import sys

from run_page_test import main


if __name__ == '__main__':
    sys.exit(main(
        '/tests/legwear-tier-contract-test.html',
        'legwear tier selector contract QA',
        default_timeout=60,
        virtual_time_budget=15000,
    ))
