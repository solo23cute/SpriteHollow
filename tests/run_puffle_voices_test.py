#!/usr/bin/env python
"""Puffle voices and spoken guidance.

Boots the real game headlessly with a disposable save and checks that two
puffles of the same species sound different, a young puffle is pitched above its
grown self, and both chat and the Hollow name the favourite snack, favourite toy
and the need that wants fixing.

    python tests/run_puffle_voices_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/puffle-voices-test.html', 'puffle voices test'))
