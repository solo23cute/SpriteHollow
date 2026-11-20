#!/usr/bin/env python
"""Sprite sickness, medicine and clinic flow.

Boots the real index.html with a seeded save and exercises the whole care
loop against the game's own code: a sprite catches a fever, the thermometer
reads it back and then waits its cooldown, the health sheet and both games
open on that sprite, three spoonfuls settle the fever, a clinic visit cures
outright and restores the needs, the illness survives save + reload, and an
egg, a well-kept sprite and a neglected sprite all behave as the rules say.

The static side — the illness table, prices, the dock wiring and the tick hook —
is pinned by tests/run_sickness_contract_test.py.

    python tests/run_sickness_flow_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_sickness_flow_test.py
"""

import sys

from run_page_test import main


if __name__ == '__main__':
    sys.exit(main(
        '/tests/sickness-flow-test.html',
        'sickness flow test',
        default_timeout=90,
        realtime=True,
        viewport=(390, 844),
    ))
