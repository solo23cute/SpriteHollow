#!/usr/bin/env python
"""Boot bundler template-literal regression.

Runs the cases in tests/test_boot_bundle.py through the same runner contract as
the browser suites (a single command, PASS/FAIL, non-zero exit on failure), so
the build check sits in the existing regression list and cannot be forgotten.
No browser is needed; rjsmin must be installed for the bundler import.

    python tests/run_boot_bundle_test.py
"""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from test_boot_bundle import TemplateLiteralTest  # noqa: E402


def main():
    suite = unittest.defaultTestLoader.loadTestsFromTestCase(TemplateLiteralTest)
    result = unittest.TextTestRunner(verbosity=2).run(suite)
    print('OVERALL:', 'PASS' if result.wasSuccessful() else 'FAIL')
    return 0 if result.wasSuccessful() else 1


if __name__ == '__main__':
    sys.exit(main())
