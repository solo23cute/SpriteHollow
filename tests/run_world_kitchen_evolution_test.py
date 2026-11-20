#!/usr/bin/env python
"""World Kitchen evolution regression test.

Runs tests/world-kitchen-evolution-test.html in headless Chrome. The checks
cover regional cuisine gain, the regional form picker, save hydration and the
existing diet-evolution path.

    python tests/run_world_kitchen_evolution_test.py
    python tests/run_world_kitchen_evolution_test.py --timeout 140
    CHROME_BIN="/path/to/chrome" python tests/run_world_kitchen_evolution_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/world-kitchen-evolution-test.html', 'World Kitchen evolution test', default_timeout=140))
