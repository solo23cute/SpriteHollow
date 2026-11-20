#!/usr/bin/env python
"""Frame coverage walk for the shell controls.

Boots the real app with a disposable save, visits every main tab, opens the
Studio header button, exposes the new frame-contrast warning, and scans each
rendered action control for its own painted frame pseudo-element.

The same walk runs four ways:
- a phone and a desktop window in normal motion;
- the operating system's prefers-reduced-motion preference;
- the in-app Calm setting, which uses html/body.reduce-motion instead of the
  media query.
Every reduced run requires each discovered frame to exist but stop moving, and
checks the new Frame Studio contrast controls specifically.

    python tests/run_frame_coverage_test.py
    python tests/run_frame_coverage_test.py --timeout 120
    CHROME_BIN="/path/to/chrome" python tests/run_frame_coverage_test.py
"""

import sys

from run_page_test import main


def run(label, query='', viewport=(390, 844), reduced=False):
    return main(
        '/tests/frame-coverage-test.html' + query,
        label,
        default_timeout=120,
        realtime=True,
        viewport=viewport,
        emulate_media=(('prefers-reduced-motion', 'reduce' if reduced else 'no-preference'),),
    )


if __name__ == '__main__':
    failed = 0
    failed |= run('frame coverage phone')
    failed |= run('frame coverage desktop', viewport=(1280, 900))
    failed |= run('frame coverage reduced motion', reduced=True)
    failed |= run('frame coverage Calm setting', query='?calm=1')
    sys.exit(1 if failed else 0)
