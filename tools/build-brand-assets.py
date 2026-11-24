"""Compose every Sprite Hollow brand surface from one tracked master.

The launcher icon was made by scripts in the gitignored .artifacts folder, so a
fresh clone can check the art but cannot rebuild any of it, and the icon, the
PWA icons and the notification silhouette had no shared source. This reads
`assets/brand/puffle.png` - the master the icon was approved from - and derives
the surfaces that follow from it, printing a hash for each so a diff is visible
before anything is written.

    python tools/build-brand-assets.py                  # previews only
    python tools/build-brand-assets.py --write          # brand/PWA icons
    python tools/build-brand-assets.py --write --android  # + the launcher layers
    python tools/build-brand-assets.py --title          # + title/splash previews

The launcher foreground is the master itself, and the eyes and monochrome face
are already in it; the themed layer here is regenerated from the master so a
rebuilt set cannot drift from the art that was reviewed.
"""

import argparse
import hashlib
import importlib.util
import json
import pathlib

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parents[1]
BRAND = ROOT / 'assets' / 'brand'
MASTER = BRAND / 'puffle.png'
PALETTE = BRAND / 'palette.json'
OUT = ROOT / '.artifacts' / 'brand'
CANVAS = 512
SOLID = 200

PLATE = ROOT / 'android/res/drawable/ic_launcher_background.png'
FOREGROUND = ROOT / 'android/res/drawable/ic_launcher_foreground.png'
MONOCHROME = ROOT / 'android/res/drawable/ic_launcher_monochrome.png'
NOTIFICATION = ROOT / 'android/res/drawable-nodpi/ic_notification.png'
TITLE = ROOT / 'assets/title-screen/puffle-mascot.png'
SPLASH = ROOT / 'android/res/drawable-nodpi/splash_puffle.png'
SPLASH_ICON = ROOT / 'android/res/drawable-nodpi/splash_icon.png'

# Where the master sits inside the 108dp adaptive layer. These are the values
# the shipped icon uses: the body fills 58% of the canvas, nudged down so the
# crest has room under the mask.
ICON_FILL = 0.58
ICON_CY = 250
TITLE_FILL = 0.94


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12] if path.exists() else 'missing'


def load(path):
    return Image.open(path).convert('RGBA')


def palette_of(art):
    """The handful of colours the brand is built from, read off the master."""
    px = art.load()
    counts = {}
    for y in range(art.height):
        for x in range(art.width):
            r, g, b, a = px[x, y]
            if a > 200:
                counts[(r, g, b)] = counts.get((r, g, b), 0) + 1
    # The outline is the most common colour in the art, so the body is picked by
    # hue instead: the puffle is blue-green, the ink and the rims are not.
    bluish = [(c, n) for c, n in counts.items()
              if c[2] > 150 and c[1] > 120 and c[0] < 200 and sum(c) > 350]
    body = max(bluish, key=lambda kv: kv[1])[0] if bluish else (0, 0, 0)
    light = max(((c, n) for c, n in counts.items() if n >= 200), key=lambda kv: sum(kv[0]))[0]
    ink = min(((c, n) for c, n in counts.items() if n >= 500), key=lambda kv: sum(kv[0]))[0]
    rim = max(((c, n) for c, n in counts.items() if n >= 100),
              key=lambda kv: kv[0][0] - kv[0][1])[0]
    plate = load(PLATE).getpixel((CANVAS // 2, 40))[:3]
    return {
        'body': '#%02X%02X%02X' % body,
        'light': '#%02X%02X%02X' % light,
        'ink': '#%02X%02X%02X' % ink,
        'rim': '#%02X%02X%02X' % rim,
        'plate': '#%02X%02X%02X' % plate,
        'merge': 'materials the sprite inherits from its element, so the icon uses the merge colours',
    }


def mono_tool():
    """The proven face-cutter, so this composer cannot invent its own geometry.

    Its ink() reads the shipped foreground; the audit pins that file to the
    master pixel for pixel, so the face is the master's face either way.
    """
    spec = importlib.util.spec_from_file_location(
        'mono_tool', ROOT / 'tools' / 'build-launcher-monochrome.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def fit(art, side, fill, cy=None):
    scale = (side * fill) / art.height
    sized = art.resize((max(1, round(art.width * scale)), max(1, round(art.height * scale))),
                       Image.LANCZOS)
    canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    y = (side - sized.height) // 2 if cy is None else round(cy - sized.height / 2)
    canvas.alpha_composite(sized, ((side - sized.width) // 2, y))
    return canvas


def circular(im, ratio=0.5):
    mask = Image.new('L', im.size, 0)
    r = im.width * ratio
    ImageDraw.Draw(mask).ellipse((im.width / 2 - r, im.height / 2 - r,
                                  im.width / 2 + r, im.height / 2 + r), fill=255)
    out = im.copy()
    out.putalpha(Image.composite(im.getchannel('A'), Image.new('L', im.size, 0), mask))
    return out


def maskable(art, side, fill=ICON_FILL, cy=None):
    """Plate behind the art, opaque, the way a store or a PWA wants it."""
    plate = Image.open(PLATE).convert('RGBA')
    canvas = plate.copy()
    canvas.alpha_composite(fit(art, CANVAS, fill, cy))
    if side != CANVAS:
        canvas = canvas.resize((side, side), Image.LANCZOS)
    return canvas.convert('RGB')


def themed_layer(art):
    """White silhouette with the master's face cut out, for the themed icon.

    The silhouette itself is a separate render, so it is taken from the layer
    on disk and only the face is re-derived from the master. Rebuilding from an
    unchanged master therefore reproduces the packaged layer exactly.
    """
    tool = mono_tool()
    base = load(MONOCHROME)
    fg = load(FOREGROUND)
    # The silhouette's widest row is measured on a filled silhouette: once the
    # face is cut, the equator row is full of holes and the ratio would shrink,
    # so a second run would cut a smaller face than the first one did.
    seed = tool.holes(base, tool.scale_of(fg, base), 1)
    filled = Image.new('RGBA', (CANVAS, CANVAS), (255, 255, 255, 255))
    filled.putalpha(ImageChops.lighter(base.getchannel('A'), seed))
    factor = tool.scale_of(fg, filled)
    cut = tool.holes(filled, factor, 1)
    return tool.layer(base, cut), cut


def notification(art, cut_512):
    """The 96px status-bar silhouette, with the same face cut into it."""
    base = load(NOTIFICATION)
    side = base.width
    cut = cut_512.resize((side, side), Image.LANCZOS).point(lambda v: 255 if v >= 110 else 0)
    cut = ImageChops.darker(cut, base.getchannel('A').point(lambda v: 255 if v >= 250 else 0))
    out = Image.new('RGBA', (side, side), (255, 255, 255, 255))
    out.putalpha(ImageChops.subtract(base.getchannel('A'), cut))
    return out


def title_art(art):
    plate = Image.open(PLATE).convert('RGBA')
    canvas = Image.new('RGBA', (384, 384), (0, 0, 0, 0))
    canvas.alpha_composite(fit(art, 384, TITLE_FILL))
    return canvas


def splash_parts(art):
    """The 384 title and the 1152 splash canvas the platform draws it in."""
    title = title_art(art)
    icon = Image.new('RGBA', (1152, 1152), (0, 0, 0, 0))
    big = title.resize((512, 512), Image.LANCZOS)
    icon.paste(big, (320, 320), big)
    return title, icon


def main():
    parser = argparse.ArgumentParser(description='Compose the brand surfaces from the master.')
    parser.add_argument('--write', action='store_true', help='write the brand and PWA icons')
    parser.add_argument('--android', action='store_true', help='also rewrite the launcher layers')
    parser.add_argument('--title', action='store_true', help='also preview the title and splash')
    args = parser.parse_args()

    if not MASTER.exists():
        raise SystemExit('missing master: %s' % MASTER.relative_to(ROOT))
    art = load(MASTER)
    OUT.mkdir(parents=True, exist_ok=True)

    palette = palette_of(art)
    themed, cut = themed_layer(art)
    outputs = {
        'assets/brand/icon-192.png': maskable(art, 192, cy=ICON_CY * 192 / CANVAS),
        'assets/brand/icon-512.png': maskable(art, 512, cy=ICON_CY),
        'android/res/drawable/ic_launcher_foreground.png': art,
        'android/res/drawable/ic_launcher_monochrome.png': themed,
        'android/res/drawable-nodpi/ic_notification.png': notification(art, cut),
    }
    if args.title:
        title, icon = splash_parts(art)
        outputs['assets/title-screen/puffle-mascot.png'] = title
        outputs['android/res/drawable-nodpi/splash_puffle.png'] = title
        outputs['android/res/drawable-nodpi/splash_icon.png'] = icon

    brand_outputs = [k for k in outputs if k.startswith('assets/brand/')]
    android_outputs = [k for k in outputs if k.startswith('android/')]

    for rel, image in outputs.items():
        path = ROOT / rel
        mode = 'RGB' if rel.endswith(('icon-192.png', 'icon-512.png')) else 'RGBA'
        OUT.mkdir(parents=True, exist_ok=True)
        preview = image.convert(mode)
        preview.save(OUT / rel.replace('/', '_'))
        digest = hashlib.sha256((OUT / rel.replace('/', '_')).read_bytes()).hexdigest()[:12]
        # Compare pixels, not files: PIL re-encodes, so byte equality says nothing
        # about whether the art changed.
        if not path.exists():
            state = 'new'
        else:
            before = Image.open(path).convert('RGBA')
            diff = ImageChops.difference(before, preview.convert('RGBA'))
            raw = diff.tobytes()
            count = sum(1 for i in range(0, len(raw), 4) if raw[i:i + 4] != b'\x00\x00\x00\x00')
            state = 'same' if count == 0 else 'changed %dpx' % count
        print('%-58s %-12s %s' % (rel, state, digest))

    if args.write:
        for rel in brand_outputs:
            outputs[rel].convert('RGB').save(ROOT / rel)
        PALETTE.write_text(json.dumps(palette, indent=2) + '\n', encoding='utf-8')
        print('wrote %d brand files and %s' % (len(brand_outputs), PALETTE.relative_to(ROOT)))
    if args.write and args.android:
        for rel in android_outputs:
            outputs[rel].save(ROOT / rel)
        print('wrote %d android layers; re-run tools/check-brand-assets.py --update to re-lock them'
              % len(android_outputs))
    if not args.write:
        print('previews only; pass --write for brand/PWA files (and --android for the launcher layers)')


if __name__ == '__main__':
    main()
