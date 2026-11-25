"""Look at Sprite Hollow's launcher icon on a real device or emulator.

The icon has been verified as pixels in an APK and as previews on this machine,
which is not the same as the launcher drawing it. This installs the release
build, opens the app drawer, finds the app's tile by its label, and saves both
the full screen and a crop of the icon. If the launcher has a themed-icons
control it flips it and shoots again; if it does not, it says so instead of
pretending the themed icon was seen.

    python tools/device-icon-check.py                       # current device
    python tools/device-icon-check.py SpriteHollow-release.apk
    python tools/device-icon-check.py --avd Medium_Phone_API_37.0

Screenshots land in .artifacts/device/. Nothing is written to the device except
the APK install and, if the toggle exists, that launcher setting.
"""

import argparse
import os
import pathlib
import re
import subprocess
import sys
import time

from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / '.artifacts' / 'device'
LABEL = 'Sprite Hollow'
WALLPAPER_PICKER = 'com.google.android.apps.wallpaper/.picker.CategoryPickerActivity'


def sdk_root():
    for key in ('ANDROID_SDK_ROOT', 'ANDROID_HOME'):
        value = os.environ.get(key)
        if value:
            return pathlib.Path(value)
    return pathlib.Path.home() / 'AppData' / 'Local' / 'Android' / 'Sdk'


def adb_path():
    explicit = os.environ.get('ADB')
    if explicit and pathlib.Path(explicit).exists():
        return explicit
    for name in ('adb.exe', 'adb'):
        candidate = sdk_root() / 'platform-tools' / name
        if candidate.exists():
            return str(candidate)
    found = subprocess.run(['where' if os.name == 'nt' else 'which', 'adb'],
                           capture_output=True, text=True)
    return found.stdout.strip().splitlines()[0] if found.stdout.strip() else None


class Device:
    def __init__(self, adb, serial=None):
        self.adb = adb
        self.serial = serial
        self.env = dict(os.environ, MSYS_NO_PATHCONV='1')

    def run(self, *args, timeout=120):
        command = [self.adb] + (['-s', self.serial] if self.serial else []) + list(args)
        return subprocess.run(command, capture_output=True, text=True,
                              encoding='utf-8', errors='replace', timeout=timeout,
                              env=self.env)

    def shell(self, *args):
        return self.run('shell', *args)

    def screenshot(self, name):
        """screencap is a PNG byte stream, so it is captured as bytes, not text."""
        OUT.mkdir(parents=True, exist_ok=True)
        path = OUT / name
        command = [self.adb] + (['-s', self.serial] if self.serial else []) \
            + ['exec-out', 'screencap', '-p']
        with open(path, 'wb') as handle:
            result = subprocess.run(command, stdout=handle, stderr=subprocess.PIPE,
                                    timeout=120, env=self.env)
        if result.returncode != 0 or path.stat().st_size < 1024:
            raise SystemExit('screencap failed: %s' % result.stderr.decode('utf-8', 'replace'))
        return path

    def nodes(self):
        self.shell('uiautomator', 'dump', '/sdcard/ui.xml')
        xml = self.shell('cat', '/sdcard/ui.xml').stdout
        out = []
        for node in re.findall(r'<node[^>]+>', xml):
            label = re.search(r'text="([^"]*)"', node)
            bounds = re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', node)
            if label and label.group(1) and bounds:
                out.append((label.group(1), tuple(int(v) for v in bounds.groups())))
        return out

    def wait_boot(self, limit=240):
        deadline = time.time() + limit
        while time.time() < deadline:
            if self.shell('getprop', 'sys.boot_completed').stdout.strip() == '1':
                return True
            time.sleep(5)
        return False


def boot_avd(adb, name):
    emulator = sdk_root() / 'emulator' / ('emulator.exe' if os.name == 'nt' else 'emulator')
    if not emulator.exists():
        raise SystemExit('no emulator binary under %s' % sdk_root())
    log = ROOT / '.artifacts' / 'emulator.log'
    log.parent.mkdir(parents=True, exist_ok=True)
    print('booting %s (log: %s)' % (name, log.relative_to(ROOT)))
    with open(log, 'wb') as handle:
        subprocess.Popen([str(emulator), '-avd', name, '-no-window', '-no-audio',
                          '-no-boot-anim', '-gpu', 'swiftshader_indirect', '-no-snapshot-save'],
                         stdout=handle, stderr=handle, env=dict(os.environ,
                         ANDROID_SDK_ROOT=str(sdk_root()), ANDROID_HOME=str(sdk_root())))


def attached(adb):
    listing = subprocess.run([adb, 'devices'], capture_output=True, text=True).stdout
    for line in listing.splitlines()[1:]:
        parts = line.split()
        if len(parts) >= 2 and parts[1] == 'device':
            return parts[0]
    return None


def crop_tile(screen, tile_box, name):
    """Crop the launcher tile the node gives us, plus the icon in its upper part.

    The launcher reports the whole tile (icon and label) as one node, so its
    bounds are the honest crop; deriving a box from the label's own edges picks
    up whatever sits beside it.
    """
    left, top, right, bottom = tile_box
    tile = screen.crop((left, top, right, bottom))
    path = OUT / name
    tile.convert('RGB').save(path, quality=92)
    icon_bottom = top + max(1, round((bottom - top) * 0.74))
    icon = screen.crop((left, top, right, icon_bottom)).resize(
        ((right - left) * 2, (icon_bottom - top) * 2), Image.LANCZOS)
    icon_path = OUT / name.replace('.jpg', '-icon.jpg')
    icon.convert('RGB').save(icon_path, quality=92)
    return path, icon_path


def main():
    parser = argparse.ArgumentParser(description='Screenshot the launcher icon on a device.')
    parser.add_argument('apk', nargs='?', help='APK to install first')
    parser.add_argument('--avd', help='boot this AVD when no device is attached')
    parser.add_argument('--themed', action='store_true',
                        help='also try to enable themed icons and shoot the drawer again')
    args = parser.parse_args()

    adb = adb_path()
    if not adb:
        raise SystemExit('adb not found: set ANDROID_SDK_ROOT or ADB')

    serial = attached(adb)
    if not serial:
        if not args.avd:
            raise SystemExit('no device attached; pass --avd or start one')
        boot_avd(adb, args.avd)
        device = Device(adb)
        if not device.wait_boot():
            raise SystemExit('the AVD did not finish booting')
        serial = attached(adb)
        if not serial:
            raise SystemExit('the AVD booted but adb does not list it')
    device = Device(adb, serial)

    model = device.shell('getprop', 'ro.product.model').stdout.strip()
    release = device.shell('getprop', 'ro.build.version.release').stdout.strip()
    sdk = device.shell('getprop', 'ro.build.version.sdk').stdout.strip()
    print('device: %s on Android %s (API %s)' % (model or '?', release or '?', sdk or '?'))

    if args.apk:
        installed = device.run('install', '-r', str(pathlib.Path(args.apk).resolve()))
        print('install: %s' % ('ok' if installed.returncode == 0 else installed.stdout.strip()))
        if installed.returncode != 0:
            return 1

    def drawer_tile():
        """Open the drawer and return the tile's bounds, with a settled screen."""
        device.shell('input', 'keyevent', 'KEYCODE_HOME')
        time.sleep(1)
        device.shell('input', 'keyevent', '284')       # KEYCODE_ALL_APPS
        time.sleep(4)
        return next((box for text, box in device.nodes() if text.strip() == LABEL), None)

    label = drawer_tile()
    screen_path = device.screenshot('drawer.png')
    screen = Image.open(screen_path).convert('RGB')
    if not label:
        print('%s is not in the app drawer; is the package installed?' % LABEL)
        print('full screen kept at %s' % screen_path.relative_to(ROOT))
        return 1
    tile, icon = crop_tile(screen, label, 'icon-tile.jpg')
    print('colour icon: %s and %s' % (icon.relative_to(ROOT), tile.relative_to(ROOT)))

    if not args.themed:
        print('themed icon not checked; pass --themed to try enabling it')
        return 0

    device.shell('am', 'start', '-n', WALLPAPER_PICKER)
    time.sleep(4)
    toggle = next((box for text, box in device.nodes() if 'themed icon' in text.lower()), None)
    if not toggle:
        print('themed icon: this launcher has no "Themed icons" control, so the tinted icon '
              'cannot be seen here (checked Wallpaper & style)')
        return 0
    device.shell('input', 'tap', str((toggle[0] + toggle[2]) // 2), str((toggle[1] + toggle[3]) // 2))
    time.sleep(3)
    themed_box = drawer_tile() or label
    themed_path = device.screenshot('drawer-themed.png')
    themed = Image.open(themed_path).convert('RGB')
    themed_tile, themed_icon = crop_tile(themed, themed_box, 'icon-tile-themed.jpg')
    print('themed icon: %s and %s' % (themed_icon.relative_to(ROOT), themed_tile.relative_to(ROOT)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
