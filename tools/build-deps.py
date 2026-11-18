#!/usr/bin/env python
"""Verify the pinned JavaScript minifier before building or releasing.

The boot bundles are generated with rjsmin. Running a different version can
change the minified bytes, so CI installs the pin from requirements-build.txt
and the release scripts refuse to package a bundle made with anything else.

    python tools/build-deps.py
"""

import importlib.metadata
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REQUIREMENTS = ROOT / 'requirements-build.txt'


def pinned_version():
    match = re.search(r'^rjsmin==(\S+)$', REQUIREMENTS.read_text(encoding='utf-8'), re.M)
    if not match:
        raise SystemExit('requirements-build.txt does not pin rjsmin')
    return match.group(1)


def main():
    want = pinned_version()
    try:
        have = importlib.metadata.version('rjsmin')
    except importlib.metadata.PackageNotFoundError:
        have = None
    if have != want:
        raise SystemExit(
            'rjsmin %s is required (found %s); run: python -m pip install -r requirements-build.txt'
            % (want, have or 'none'))
    print('rjsmin %s (pinned)' % have)


if __name__ == '__main__':
    sys.exit(main())
