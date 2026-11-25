#!/usr/bin/env python
"""Guard the launcher icon's art, including the puffle's eyes.

The icon is a raster build product, so a rebuild from the rig can quietly
replace the eyes with the old dot-in-a-rim face and nothing in the suite would
notice. This runs the shipped icon through tools/check-launcher-icon.py, reads
the eye coverage itself, and proves the check refuses a dot eye by handing it a
fixture built from the old shape.

    python tests/run_launcher_icon_test.py
"""

import importlib.util
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
TOOL = ROOT / 'tools' / 'check-launcher-icon.py'
RES = ROOT / 'android' / 'res'
FOREGROUND = RES / 'drawable' / 'ic_launcher_foreground.png'
FAILURES = []


def check(name, ok, detail=''):
    print('%s %s%s' % ('PASS' if ok else 'FAIL', name, (' - ' + detail) if detail else ''))
    if not ok:
        FAILURES.append(name)
    return ok


def load_checker():
    spec = importlib.util.spec_from_file_location('launcher_icon_checker', TOOL)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def run(section=None, res=None):
    command = [sys.executable, str(TOOL)]
    if section:
        command += ['--only', section]
    if res:
        command += ['--res', str(res)]
    return subprocess.run(command, cwd=str(ROOT), capture_output=True, text=True,
                          encoding='utf-8', errors='replace')


def mono_res(tmp, holes=(), square=False):
    """A res folder whose themed layer is a silhouette with the given holes.

    `square` gives a body that fully contains the holes: an ellipse leaves a
    rectangle's corners outside the silhouette, where they are just background
    and never count as holes.
    """
    target = Path(tmp) / 'res'
    (target / 'drawable').mkdir(parents=True)
    (target / 'mipmap-anydpi').mkdir(parents=True)
    for rel in ('drawable/ic_launcher_foreground.png', 'drawable/ic_launcher_background.png',
                'mipmap-anydpi/ic_launcher.png'):
        (target / rel).write_bytes((RES / rel).read_bytes())
    mono = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
    draw = ImageDraw.Draw(mono)
    if square:
        draw.rectangle((120, 120, 392, 392), fill=(255, 255, 255, 255))
    else:
        draw.ellipse((118, 112, 394, 388), fill=(255, 255, 255, 255))
    for x0, y0, w, h in holes:
        draw.rectangle((x0, y0, x0 + w, y0 + h), fill=(0, 0, 0, 0))
    mono.save(target / 'drawable' / 'ic_launcher_monochrome.png')
    return target


# Four 90px holes in a 272px square body: about 44% of the silhouette, past a face.
SWISS = ((140, 140, 90, 90), (270, 140, 90, 90), (140, 270, 90, 90), (270, 270, 90, 90))


def dot_eye_res(tmp):
    """A res folder whose foreground has the old 19px pupil inside a 59x70 rim."""
    target = Path(tmp) / 'res'
    (target / 'drawable').mkdir(parents=True)
    (target / 'mipmap-anydpi').mkdir(parents=True)
    for rel in ('drawable/ic_launcher_monochrome.png', 'drawable/ic_launcher_background.png',
                'mipmap-anydpi/ic_launcher.png'):
        (target / rel).write_bytes((RES / rel).read_bytes())

    icon = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
    d = ImageDraw.Draw(icon)
    d.ellipse((116, 110, 396, 390), fill=(127, 212, 245, 255))
    for x0 in (184, 267):
        d.ellipse((x0, 221, x0 + 58, 290), outline=(245, 114, 163, 255), width=5)
        cx = x0 + 29
        d.ellipse((cx - 9, 246, cx + 9, 264), fill=(36, 21, 64, 255))
    icon.save(target / 'drawable' / 'ic_launcher_foreground.png')
    return target


def main():
    checker = load_checker()

    shipped = run('mask')
    check('the launcher icon layers fit the adaptive icon mask', shipped.returncode == 0,
          (shipped.stdout + shipped.stderr).strip().splitlines()[-1] if shipped.stdout.strip() else '')

    copies = checker.eye_paths(RES)
    thin, detail = [], []
    for label, path in copies:
        shares, count = checker.eye_shares(path)
        low = min(shares) if shares else 0.0
        detail.append('%s %d rims at %s' % (
            label.split('/')[-1], count, ' and '.join('%.0f%%' % value for value in (shares or []))))
        if count != 2 or low < checker.MIN_EYE_SHARE:
            thin.append(label)
    # Three copies carry the face; a dropped copy would otherwise pass quietly.
    check('the launcher eye fills its rim on every icon copy',
          len(copies) == 3 and not thin,
          '; '.join(detail) if copies else 'no icon copies found')

    share, blobs = checker.face_holes(RES / 'drawable' / 'ic_launcher_monochrome.png') or (0.0, 0)
    check('the themed layer keeps the puffle face',
          share >= checker.MIN_FACE_SHARE and blobs >= 2,
          '%.1f%% of the silhouette cut in %d holes' % (share, blobs))

    with tempfile.TemporaryDirectory(prefix='sprite-hollow-icon-') as tmp:
        refused = run('eyes', dot_eye_res(tmp))
    text = refused.stdout + refused.stderr
    check('a dot-in-a-rim icon is refused',
          refused.returncode != 0 and 'dot eyes' in text,
          'the fixture was accepted' if refused.returncode == 0 else '')

    with tempfile.TemporaryDirectory(prefix='sprite-hollow-mono-') as tmp:
        blank = run('face', mono_res(tmp))
    check('a blank themed layer is refused',
          blank.returncode != 0 and 'blob' in blank.stdout + blank.stderr,
          'the fixture was accepted' if blank.returncode == 0 else '')

    with tempfile.TemporaryDirectory(prefix='sprite-hollow-swiss-') as tmp:
        swiss = run('face', mono_res(tmp, SWISS, square=True))
    check('a silhouette that is mostly holes is refused',
          swiss.returncode != 0 and 'more than a face' in swiss.stdout + swiss.stderr,
          'the fixture was accepted' if swiss.returncode == 0 else '')

    print('OVERALL: %s' % ('FAIL' if FAILURES else 'PASS'))
    return 1 if FAILURES else 0


if __name__ == '__main__':
    sys.exit(main())
