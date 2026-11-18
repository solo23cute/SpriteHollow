#!/usr/bin/env python
"""Second Flight regression.

Boots the real game with a disposable save whose First Flight is already
claimed, then checks the inline path picker, the one derived action per path,
the in-place progress count, and dismissal. No sheet or modal is involved.

    python tests/run_second_flight_test.py
    python tests/run_second_flight_test.py --timeout 120
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/second-flight-test.html', 'second flight test', default_timeout=120))
