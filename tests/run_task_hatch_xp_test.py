#!/usr/bin/env python
"""Task, game, and hatch XP regression.

Boots the real game with a disposable save and checks that task and game XP
share with the other merge partner, that the shared XP actually carries both
parents to level 3 so First Flight's pair step can complete, that task XP can
fall through an egg active sprite and queues on an only egg, and that hatch XP
belongs to the hatchling rather than the active sprite.

    python tests/run_task_hatch_xp_test.py
    python tests/run_task_hatch_xp_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_task_hatch_xp_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/task-hatch-xp-test.html', 'task, game, and hatch XP test'))
