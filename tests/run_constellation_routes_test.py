#!/usr/bin/env python
"""Headless constellation routing regression test."""
import sys
from run_page_test import main

if __name__ == "__main__":
    sys.exit(main(
        "/tests/constellation-routes-test.html",
        "constellation routes",
        default_timeout=90,
        virtual_time_budget=45000,
    ))
