#!/usr/bin/env python
"""Trim and encode the copied Lumi art before Gradle packages it.

The web build keeps every source sheet and reference image. The APK only needs
what the game can actually request: the painted kit sheets, their card thumbs,
and the two atlases the sprite renderer loads. Every kit keeps its 128 px sheet
because the 64 px tier is visibly soft at phone pixel density; the package does
not carry the unused 64/32 px duplicates. Unused source-art folders and contact
sheets are removed.

The remaining 128 px kit sheets and thumbs are re-encoded as lossless WebP. The
conversion is checked pixel-for-pixel before the PNG original is removed, so an
encoder change cannot quietly alter the art. The APK manifest points the runtime
at the WebP files; the source tree keeps PNGs for browser and art tooling.

    python android/shrink-lumi-assets.py android/assets/www/assets/lumi
"""

import shutil
import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError as exc:  # Pillow ships with the art tools, not the Android SDK
    raise SystemExit('Pillow is required to encode lossless WebP kit art: %s' % exc)

# Files under assets/lumi/art that the runtime loads. Keep in sync with the
# release guards in android/app/build.gradle.kts and android/verify-apk.py.
KEEP_ART = {
    'puffle-elemental-atlas.png',
    'puffle-master-sheet-64.png',
}

KIT_WEBP = ('sheet', 'thumb')


def gone(path):
    if path.is_dir():
        shutil.rmtree(path)
    elif path.exists():
        path.unlink()


def encode_lossless(folder, name):
    """Write one kit image as lossless WebP and verify its exact RGBA pixels."""
    src = folder / f'{name}.png'
    dest = folder / f'{name}.webp'
    if not src.exists():
        if dest.exists():
            return False
        raise SystemExit('Missing kit art: %s' % src)

    with Image.open(src) as image:
        image.load()
        exact = image.convert('RGBA')
    temp = folder / f'.{name}.tmp.webp'
    exact.save(temp, 'WEBP', lossless=True, quality=100, method=4, exact=True)

    with Image.open(temp) as image:
        image.load()
        decoded = image.convert('RGBA')
    if decoded.size != exact.size or decoded.tobytes() != exact.tobytes():
        gone(temp)
        raise SystemExit('Lossless WebP conversion changed pixels: %s' % src)

    temp.replace(dest)
    src.unlink()
    return True


def main(root):
    root = Path(root)
    if not root.is_dir():
        raise SystemExit('Missing copied Lumi assets: %s' % root)

    # The eleven `*_lumi` folders are unpainted source sheets; the game reads
    # the kit sheets and the elemental atlas instead.
    for child in root.iterdir():
        if child.is_dir() and child.name.endswith('_lumi'):
            gone(child)

    art = root / 'art'
    if art.is_dir():
        for child in art.iterdir():
            if child.name not in KEEP_ART:
                gone(child)

    gone(root / 'preview.png')
    gone(root / 'sheet-contact.png')

    kits = root / 'kits'
    converted = 0
    if kits.is_dir():
        for folder in sorted(kits.iterdir()):
            if not folder.is_dir():
                continue
            # Every slot keeps its 128 px sheet; only the unused lower tiers go.
            gone(folder / 'sheet@64.png')
            gone(folder / 'sheet@32.png')
            for name in KIT_WEBP:
                if encode_lossless(folder, name):
                    converted += 1

    print('shrank packaged Lumi assets; encoded %d lossless WebP kit images' % converted)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'android/assets/www/assets/lumi')
