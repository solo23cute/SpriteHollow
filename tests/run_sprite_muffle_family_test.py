#!/usr/bin/env python
"""Sprite Muffle family integrity check.

Boots the real game headlessly and proves the new species hangs together: eight
clans of three breeds, every ability resolving in the shared ability table with
an aura that paints, every habitat naming a scene that lists the breed, every
stored colour equal to its tier's, every breed registered in the species, egg,
gene and family tables, and the clan sheet plus family card reaching all of it.

    python tests/run_sprite_muffle_family_test.py
"""

import sys

from run_page_test import main

if __name__ == '__main__':
    sys.exit(main('/tests/sprite-muffle-family-test.html', 'sprite muffle family integrity test'))
