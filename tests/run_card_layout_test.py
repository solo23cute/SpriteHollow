#!/usr/bin/env python
"""Every loading-card guard, at every phone shape the card is built for.

One page and one boot per run: the geometry guards (it fills the screen and
does not scroll, nothing collides with or clips the copy, the treeline and the
world tree's canopy sit inside their band and clear of the copy), the painted
weight of the tree with the doubled-dim regression put back, and the two ways
out (Escape, and the close the card returns) all run against the real
index.html with a seeded save.

Sizes: the smallest phone, the two common ones, a short landscape window where
the tagline and action strip are dropped, the 471px portrait window one pixel
past that switch (the shortest band the card draws), a resized desktop window
whose band is too short for its treeline, and a wide desktop. Then reduced
motion, where every idle animation has to stop while the normal runs prove the
other direction; the in-app Calm setting, which reaches the card through
html.reduce-motion rather than the media query; forced colours, where the
operating system owns the palette and the card must not lose the tree layer.

    python tests/run_card_layout_test.py
    CHROME_BIN="/path/to/chrome" python tests/run_card_layout_test.py
"""

import sys

from run_page_test import main

SIZES = (
    (320, 568, 'small phone'),
    (375, 667, 'standard phone'),
    (390, 844, 'tall phone'),
    (844, 390, 'short landscape'),
    # One pixel past the card's `is-short` switch at 470: the tagline and action
    # strip come back and take 52px from the band, so 471 leaves it 124px — the
    # shortest band the card ever draws. The tree's 142vw square used to push the
    # canopy 78px above that band and `overflow: hidden` sliced the crown flat;
    # no other size lands between 390x568 and 844x390, so nothing saw it.
    (390, 471, 'short portrait'),
    # A resized desktop window: wide enough for the mid treeline, but with a band
    # (174px) too short for that copy to span. The edge guard used to skip only
    # bands under 160px, so it would have failed here — at a size it never ran.
    (1024, 600, 'laptop window'),
    # Past 1000px the card switches to the wide three-copy treeline, a branch no
    # other size touches, on the layout a desktop actually gets.
    (1280, 800, 'wide desktop'),
)


if __name__ == '__main__':
    failed = 0
    for width, height, label in SIZES:
        failed |= main(
            '/tests/card-layout-test.html',
            f'card layout {label}',
            default_timeout=90,
            realtime=True,
            viewport=(width, height),
        )
    # The same card with the preference emulated: every idle animation inside
    # the band has to stop, and the normal runs above prove the other direction,
    # so neither can pass by the check going quiet.
    failed |= main(
        '/tests/card-layout-test.html',
        'card layout reduced motion',
        default_timeout=60,
        realtime=True,
        viewport=(390, 844),
        emulate_media=(('prefers-reduced-motion', 'reduce'),),
    )
    # Calm is the in-app setting, not the OS preference: it seeds
    # theme.motion='calm', which makes the app put .reduce-motion on <html> and
    # <body>. Emulating no OS preference here keeps the two paths distinct, and
    # the card still has to mount and the tree still has to paint — a motion
    # setting may quiet animation, never art.
    failed |= main(
        '/tests/card-layout-test.html?calm=1',
        'card layout calm setting',
        default_timeout=60,
        realtime=True,
        viewport=(390, 844),
        emulate_media=(('prefers-reduced-motion', 'no-preference'),),
    )
    # Forced colours: the palette belongs to the operating system, and the card
    # still has to paint a readable tree rather than a vanished one.
    failed |= main(
        '/tests/card-layout-test.html',
        'card layout forced colors',
        default_timeout=60,
        realtime=True,
        viewport=(390, 844),
        emulate_media=(('forced-colors', 'active'),),
    )
    sys.exit(1 if failed else 0)
