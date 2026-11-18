#!/usr/bin/env python
"""Hollow Compass search regression.

Boots the real game with a disposable save, then checks the one global search
box: its hits for a species, scene, game, and Wiki entry, the compact sheet,
and each direct action. The Wiki result arrives after the lazy codex chunk.

    python tests/run_hollow_compass_search_test.py
    python tests/run_hollow_compass_search_test.py --timeout 120
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/hollow-compass-search-test.html', 'hollow compass search test', default_timeout=120))
