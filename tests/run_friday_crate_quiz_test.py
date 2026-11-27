#!/usr/bin/env python
"""Friday crate and every-other-day type quiz regression.

Boots the real game with three sprites - one named after its type and one whose
name is also a type name - and drives the Today type quiz plus the Friday weekly
crate through a wrong answer, a correct answer, the full locked-secret picker,
an explicit claim, stale-selection rejection, the empty Vault and both languages.

    python tests/run_friday_crate_quiz_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_friday_crate_quiz_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main(
        '/tests/friday-crate-quiz-test.html',
        'Friday crate and type quiz test',
        default_timeout=120,
        realtime=True,
        viewport=(390, 844),
        clock='today',
    ))
