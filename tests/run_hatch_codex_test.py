"""Hatch Codex sheet regression.

Boots the real game headlessly with a disposable save and opens the Hatch Codex,
checking that every band, ladder and live marker renders.

    python tests/run_hatch_codex_test.py
    python tests/run_hatch_codex_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_hatch_codex_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/hatch-codex-test.html', 'hatch codex sheet', default_timeout=120))
