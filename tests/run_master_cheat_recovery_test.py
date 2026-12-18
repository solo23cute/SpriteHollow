#!/usr/bin/env python
"""Master Cheat legacy-save recovery regression."""
import sys
from run_page_test import main
if __name__ == '__main__':
    sys.exit(main('/tests/master-cheat-recovery-test.html', 'Master Cheat legacy-save recovery', default_timeout=120, realtime=True))
