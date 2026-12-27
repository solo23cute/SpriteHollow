#!/usr/bin/env python
"""Headless constellation membership regression test."""
import sys
from run_page_test import main

if __name__ == "__main__":
    sys.exit(main(
        "/tests/constellations-test.html",
        "constellation membership",
        default_timeout=90,
        virtual_time_budget=45000,
    ))
