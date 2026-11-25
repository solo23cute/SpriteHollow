#!/usr/bin/env python
"""Sprite data reference audit.

Walks the live species, ability, hybrid and family registries in a headless
browser and reports every dangling reference: species with no ability, abilities
with no species or no effect, hybrid couples naming a parent that does not
exist, families listing ghosts or doubling a member, and thin species records.

    python tests/run_sprite_data_audit_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/sprite-data-audit-test.html', 'sprite data reference audit'))
