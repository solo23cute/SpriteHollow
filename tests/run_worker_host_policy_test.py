"""Worker host policy regression.

Runs sites/worker.js in Chrome against a faked asset binding and grades the
three decisions a deploy cannot get wrong: the duplicate-host noindex header,
the 301 to the canonical host, and the SPA 404 fallback mode. The second and
third ship behind constants that are off, so the suite imports the shipped
source twice more with each constant flipped - the direction the DNS swap takes.

    python tests/run_worker_host_policy_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_worker_host_policy_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    # Realtime: the page awaits module imports before it publishes, which the
    # virtual-time DOM dump can return before it finishes.
    sys.exit(main('/tests/worker-host-policy-test.html', 'worker host policy',
                  default_timeout=90, realtime=True))
