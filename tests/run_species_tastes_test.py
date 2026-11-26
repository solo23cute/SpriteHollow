#!/usr/bin/env python
"""Species tastes and play parity.

Proves the Ruffle taste table reaches the game: the loved dish is a real food
key, feeding it reports a favourite, the refused dish is reported and costs Joy,
the family's own minigame pays the finishing bonus, and both new species accept
care and hatch from a band egg.

    python tests/run_species_tastes_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/species-tastes-test.html', 'species tastes and play parity', realtime=True))
