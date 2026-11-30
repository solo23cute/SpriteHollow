#!/usr/bin/env python
"""Keep the brand surfaces in step, and keep the audit honest.

Every surface - launcher icon, themed layer, notification silhouette, splash,
title mascot, PWA icons - is derived from `assets/brand/puffle.png`. These
checks read the shipped set the same way a release does, then prove the audit
would actually refuse a file that drifted, so "all green" means something.

    python tests/run_brand_assets_test.py
"""

import importlib.util
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parents[1]
TOOL = ROOT / 'tools' / 'check-brand-assets.py'
MANIFEST = ROOT / 'assets' / 'brand' / 'manifest.json'
MASTER = ROOT / 'assets' / 'brand' / 'puffle.png'
FOREGROUND = ROOT / 'android' / 'res' / 'drawable' / 'ic_launcher_foreground.png'
MONO = ROOT / 'android' / 'res' / 'drawable' / 'ic_launcher_monochrome.png'
FAILURES = []


def check(name, ok, detail=''):
    print('%s %s%s' % ('PASS' if ok else 'FAIL', name, (' - ' + detail) if detail else ''))
    if not ok:
        FAILURES.append(name)
    return ok


def load_audit():
    spec = importlib.util.spec_from_file_location('brand_audit', TOOL)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def run(manifest=None):
    command = [sys.executable, str(TOOL)] + (['--manifest', str(manifest)] if manifest else [])
    return subprocess.run(command, cwd=str(ROOT), capture_output=True, text=True,
                          encoding='utf-8', errors='replace')


def main():
    audit = load_audit()

    shipped = run()
    tail = (shipped.stdout + shipped.stderr).strip().splitlines()
    check('every brand surface is the size the launcher draws',
          shipped.returncode == 0,
          tail[-1] if tail else 'the audit printed nothing')

    same = (MASTER.is_file() and FOREGROUND.is_file()
            and ImageChops.difference(Image.open(MASTER).convert('RGBA'),
                                      Image.open(FOREGROUND).convert('RGBA')).getbbox() is None)
    check('the launcher art still matches the tracked master', same,
          'the shipped foreground and assets/brand/puffle.png differ' if not same else 'pixel-identical')

    share = audit.face_at_size(MONO, 32)
    check('the themed face survives a 32px icon', share >= 0.8, '%.2f%% at 32px' % share)

    problems = audit.check_web_manifest()
    check('the web manifest points at real icons', not problems, '; '.join(problems[:2]))

    atlas = audit.atlas_divergence()
    check('the atlas share card matches the master', not atlas, '; '.join(atlas[:2]))

    drifted = None
    with tempfile.TemporaryDirectory(prefix='sprite-hollow-brand-') as tmp:
        data = json.loads(MANIFEST.read_text(encoding='utf-8'))
        data['files']['icon.png']['sha256'] = '0' * 64
        stale = Path(tmp) / 'manifest.json'
        stale.write_text(json.dumps(data), encoding='utf-8')
        drifted = run(stale)
    text = drifted.stdout + drifted.stderr
    check('a drifted brand file is refused',
          drifted.returncode != 0 and 'changed since the manifest was written' in text,
          'the stale manifest was accepted' if drifted.returncode == 0 else '')

    print('OVERALL: %s' % ('FAIL' if FAILURES else 'PASS'))
    return 1 if FAILURES else 0


if __name__ == '__main__':
    sys.exit(main())
