#!/usr/bin/env python
"""Check that a built APK really carries the version being released.

release.sh used to bump the version, build, and commit without ever asking the
binary what version it was, so a build that quietly failed to pick up the bump
was committed under the new tag. This refuses that trade.

    python android/verify-apk.py SpriteHollow-release.apk 4.9.50 178

Exit status is 0 only when both versionName and versionCode match. A missing
aapt2 or an APK whose badging cannot be read is a failure, not a pass: the
guard exists to stop unverifiable builds from being committed.
"""

import os
import re
import subprocess
import sys


def find_aapt():
    sdk = os.environ.get('ANDROID_SDK_ROOT') or os.environ.get('ANDROID_HOME') or ''
    tools = os.path.join(sdk, 'build-tools')
    if not os.path.isdir(tools):
        return None
    for name in sorted(os.listdir(tools), reverse=True):
        for binary in ('aapt2.exe', 'aapt2'):
            candidate = os.path.join(tools, name, binary)
            if os.path.exists(candidate):
                return candidate
    return None


def main(argv):
    if len(argv) != 3:
        print('Usage: python android/verify-apk.py <apk> <versionName> <versionCode>', file=sys.stderr)
        return 2
    apk, wanted_name, wanted_code = argv

    if not os.path.exists(apk):
        print('%s does not exist; nothing was committed.' % apk, file=sys.stderr)
        return 1
    aapt = find_aapt()
    if not aapt:
        print('Cannot find aapt2 under $ANDROID_SDK_ROOT/build-tools; set the SDK path so the '
              'build can be verified. Nothing was committed.', file=sys.stderr)
        return 1

    result = subprocess.run([aapt, 'dump', 'badging', apk], capture_output=True)
    if result.returncode != 0:
        print('aapt2 could not read %s; nothing was committed.' % apk, file=sys.stderr)
        return 1
    text = result.stdout.decode('utf-8', 'replace')
    name = re.search(r"versionName='([^']*)'", text)
    code = re.search(r"versionCode='([^']*)'", text)
    if not name or not code:
        print('No versionName/versionCode in %s; nothing was committed.' % apk, file=sys.stderr)
        return 1

    if name.group(1) != wanted_name or code.group(1) != wanted_code:
        print('Refusing to commit: %s is %s (versionCode %s), but this release is %s (versionCode %s).'
              % (os.path.basename(apk), name.group(1), code.group(1), wanted_name, wanted_code),
              file=sys.stderr)
        print('The build did not pick up the version bump. Nothing was committed or tagged.',
              file=sys.stderr)
        return 1

    print('    %s reports %s (versionCode %s)' % (os.path.basename(apk), name.group(1), code.group(1)))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
