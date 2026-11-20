#!/usr/bin/env python
"""Family personality, skill and theme roll regression.

Boots the real game headlessly with a disposable save and checks that every
element family rolls its personality traits, skills and coat themes from its
own pools while individual sprites still differ from one another.

    python tests/run_puffle_personality_theme_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_puffle_personality_theme_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/puffle-personality-theme-test.html', 'puffle personality and theme test'))
