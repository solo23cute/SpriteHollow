"""Compose the brand surfaces that are not implemented as their own art.

`assets/brand/puffle.png` is the master the launcher icon was approved from.
This derives the surfaces that follow from it - the PWA icons, the palette, and
optionally the title screen and splash - so they cannot drift from the icon
while being hand-made in three different places.

The launcher layers themselves are not composed here: their faces are owned by
`tools/fix-launcher-eyes.py` (colour art) and `tools/build-launcher-monochrome.py`
(themed layer), each of which regenerates its own file from the master. This
tool reports when the shipped brand files no longer match what the master would
produce, pixel for pixel.

The legacy `mipmap-anydpi/ic_launcher.png` is composed here: it is the art at
1.52x over the plate, and `tools/check-brand-assets.py` proves the shipped file
is exactly this output.

    python tools/build-brand-assets.py                  # previews only
    python tools/build-brand-assets.py --write          # brand/PWA icons + palette
    python tools/build-brand-assets.py --title          # + title/splash previews
    python tools/build-brand-assets.py --write --title  # + write those too
    python tools/build-brand-assets.py --store          # + store listing art
"""

import argparse
import hashlib
import json
import pathlib

from PIL import Image, ImageChops, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parents[1]
BRAND = ROOT / 'assets' / 'brand'
MASTER = BRAND / 'puffle.png'
PALETTE = BRAND / 'palette.json'
OUT = ROOT / '.artifacts' / 'brand'
CANVAS = 512
PLATE = ROOT / 'android/res/drawable/ic_launcher_background.png'

# Where the master sits inside the 108dp adaptive layer, matching the shipped
# icon: the body fills 58% of the canvas, nudged down so the crest has room
# under the mask.
ICON_FILL = 0.58
ICON_CY = 250
TITLE_FILL = 0.94

TITLE = 'assets/title-screen/puffle-mascot.png'
SPLASH = 'android/res/drawable-nodpi/splash_puffle.png'
SPLASH_ICON = 'android/res/drawable-nodpi/splash_icon.png'
ICONS = ('assets/brand/icon-192.png', 'assets/brand/icon-512.png')
STORE = ('store/play-icon-512.png', 'store/feature-graphic-1024x500.png')
SOCIAL = 'assets/brand/social-card-1200x630.png'
ATLAS = 'assets/brand/atlas-card-1200x630.png'
LEGACY = 'android/res/mipmap-anydpi/ic_launcher.png'

# The pre-adaptive icon draws the art 1.52x its size in the adaptive foreground,
# with the plate full-bleed behind it. Both numbers are measured from the two eye
# rims: 89px apart in the legacy art against 59px in the foreground gives the
# scale, and the left rim's x/y gives where the scaled art sits. Without them
# the legacy copy could only be rebuilt by guessing.
LEGACY_SCALE = 1.5181
LEGACY_OFFSET = (-131, -136)
# Surfaces a store, a share card or an install prompt rasterises itself: no
# alpha, full bleed. The 512 store icon is the exception to half of that: Play
# wants an opaque picture carried in a 32-bit PNG, so its pixels stay full bleed
# but the file keeps an (all-255) alpha channel. A 24-bit upload is refused with
# "Your app icon must be a 32-bit PNG"; the 1024x500 feature graphic must stay
# 24-bit, which is why only the icon is taken out of OPAQUE.
OPAQUE = ICONS + (STORE[1],) + (SOCIAL, ATLAS)


def mode_of(rel):
    return 'RGB' if rel in OPAQUE else 'RGBA'


def finalize(rel, image):
    """The image as it is written: the atlas card is palette-encoded.

    It is flat art on a gradient plate, so 256 colours with dithering are
    visually indistinguishable from the 13k-colour original (mean error about
    one level in 255) at a quarter of the bytes. A share card is fetched by
    crawlers and social scrapers, never drawn into the page, so the RGB palette
    buys nothing.
    """
    if rel == ATLAS:
        return image.convert('RGB').quantize(
            colors=256, method=Image.MEDIANCUT, dither=Image.FLOYDSTEINBERG)
    return image.convert(mode_of(rel))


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


def fit(art, side, fill, cy=None):
    scale = (side * fill) / art.height
    sized = art.resize((max(1, round(art.width * scale)), max(1, round(art.height * scale))),
                       Image.LANCZOS)
    canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    y = (side - sized.height) // 2 if cy is None else round(cy - sized.height / 2)
    canvas.alpha_composite(sized, ((side - sized.width) // 2, y))
    return canvas


def maskable(art, side, cy=None):
    """Plate behind the art, opaque, the way a store or an install prompt wants."""
    canvas = load(PLATE)
    canvas.alpha_composite(fit(art, CANVAS, ICON_FILL, cy))
    if side != CANVAS:
        canvas = canvas.resize((side, side), Image.LANCZOS)
    return canvas.convert('RGB')


def splash_parts(art):
    """The 384 title art and the 1152 splash canvas the platform draws it in."""
    title = fit(art, 384, TITLE_FILL)
    icon = Image.new('RGBA', (1152, 1152), (0, 0, 0, 0))
    big = title.resize((512, 512), Image.LANCZOS)
    icon.paste(big, (320, 320), big)
    return title, icon


def legacy_icon(art):
    """The pre-adaptive icon: the master's art at the legacy scale over its plate."""
    scaled = art.resize((round(CANVAS * LEGACY_SCALE), round(CANVAS * LEGACY_SCALE)),
                        Image.LANCZOS)
    canvas = load(PLATE)
    canvas.alpha_composite(scaled, LEGACY_OFFSET)
    return canvas


def store_assets(art):
    """Store listing art: the 512 icon and a 1024x500 feature graphic.

    Both are flattened over the icon plate, so no pixel is transparent. The
    banner is written as 24-bit (Play asks for no alpha there); the icon is
    written as 32-bit with an all-opaque alpha channel, because Play's 512 slot
    rejects 24-bit PNGs. The banner is the plate's own gradient with the puffle
    centred, not a stretched screenshot: a listing image that changes with the
    UI ages badly.
    """
    plate = load(PLATE)
    top = plate.getpixel((CANVAS // 2, 12))[:3]
    bottom = plate.getpixel((CANVAS // 2, CANVAS - 12))[:3]
    banner = Image.new('RGB', (1024, 500))
    draw = ImageDraw.Draw(banner)
    for y in range(500):
        t = y / 499
        draw.line([(0, y), (1024, y)],
                  fill=tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    sprite = fit(art, 1024, 0.41, cy=250)
    banner.paste(sprite, (0, 0), sprite)
    return {STORE[0]: maskable(art, 512, cy=ICON_CY), STORE[1]: banner}


def social_card(art):
    """The 1200x630 link preview a chat client or social site rasterises itself.

    Same plate gradient and centred puffle as the store banner: a share card made
    of a screenshot would age with the UI, and the text in the preview comes from
    the page's own metadata.
    """
    plate = load(PLATE)
    top = plate.getpixel((CANVAS // 2, 12))[:3]
    bottom = plate.getpixel((CANVAS // 2, CANVAS - 12))[:3]
    card = Image.new('RGB', (1200, 630))
    draw = ImageDraw.Draw(card)
    for y in range(630):
        t = y / 629
        draw.line([(0, y), (1200, y)],
                  fill=tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    sprite = fit(art, 1200, 0.62, cy=315)
    card.paste(sprite, (0, 0), sprite)
    return card


def atlas_card(art):
    """The 1200x630 preview for `/atlas`, built from the master like every icon.

    The atlas is the one page whose body text a crawler actually reads, so its
    card shows what the page is about: the rarity ladder, as rungs rising from
    the master's rim colour to its light, with the puffle beside them. Text
    stays off the art, as on the site card: the preview carries the page's own
    title and description, and baked-in words would age with the copy.
    """
    palette = palette_of(art)

    def rgb(key):
        return tuple(int(palette[key][i:i + 2], 16) for i in (1, 3, 5))

    plate = load(PLATE)
    top = plate.getpixel((CANVAS // 2, 12))[:3]
    bottom = plate.getpixel((CANVAS // 2, CANVAS - 12))[:3]
    card = Image.new('RGB', (1200, 630))
    draw = ImageDraw.Draw(card)
    for y in range(630):
        t = y / 629
        draw.line([(0, y), (1200, y)],
                  fill=tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))

    low, high = rgb('rim'), rgb('light')
    rung_top, rung_gap, rungs = 150, 52, 7
    for index in range(rungs):
        t = index / (rungs - 1)
        colour = tuple(round(low[i] + (high[i] - low[i]) * t) for i in range(3))
        y = rung_top + index * rung_gap
        draw.rounded_rectangle((700, y, 1120, y + 18), radius=9, fill=colour)
    draw.rounded_rectangle((700, rung_top, 712, rung_top + (rungs - 1) * rung_gap + 18),
                           radius=6, fill=rgb('body'))
    draw.rounded_rectangle((1108, rung_top, 1120, rung_top + (rungs - 1) * rung_gap + 18),
                           radius=6, fill=rgb('body'))

    sprite = fit(art, 630, 0.74, cy=315)
    card.paste(sprite, (-40, 0), sprite)
    return card


def report(rel, image):
    """Preview one surface and say how it compares with the file on disk."""
    OUT.mkdir(parents=True, exist_ok=True)
    preview = finalize(rel, image)
    preview.save(OUT / rel.replace('/', '_'), optimize=True)
    digest = hashlib.sha256((OUT / rel.replace('/', '_')).read_bytes()).hexdigest()[:12]
    path = ROOT / rel
    if not path.exists():
        state = 'new'
    else:
        # Pixels, not bytes: PIL re-encodes, so equal files prove nothing.
        diff = ImageChops.difference(load(path), preview.convert('RGBA'))
        raw = diff.tobytes()
        count = sum(1 for i in range(0, len(raw), 4) if raw[i:i + 4] != b'\x00\x00\x00\x00')
        state = 'same' if count == 0 else 'changed %dpx' % count
    print('%-58s %-12s %s' % (rel, state, digest))


def main():
    parser = argparse.ArgumentParser(description='Compose the brand surfaces from the master.')
    parser.add_argument('--write', action='store_true', help='write the brand and PWA icons')
    parser.add_argument('--title', action='store_true', help='include the title and splash')
    parser.add_argument('--store', action='store_true', help='include the store listing art')
    parser.add_argument('--social', action='store_true', help='include the 1200x630 share card')
    parser.add_argument('--atlas', action='store_true', help='include the atlas 1200x630 card')
    args = parser.parse_args()

    if not MASTER.exists():
        raise SystemExit('missing master: %s' % MASTER.relative_to(ROOT))
    art = load(MASTER)
    palette = palette_of(art)

    outputs = {ICONS[0]: maskable(art, 192, cy=ICON_CY * 192 / CANVAS),
               ICONS[1]: maskable(art, 512, cy=ICON_CY),
               LEGACY: legacy_icon(art)}
    if args.title:
        title, icon = splash_parts(art)
        outputs.update({TITLE: title, SPLASH: title, SPLASH_ICON: icon})
    if args.store:
        outputs.update(store_assets(art))
    if args.social:
        outputs[SOCIAL] = social_card(art)
    if args.atlas:
        outputs[ATLAS] = atlas_card(art)

    for rel, image in outputs.items():
        report(rel, image)

    if not args.write:
        print('previews only; pass --write for the brand files%s'
              % (' and the title art' if args.title else ''))
        return

    for rel, image in outputs.items():
        target = ROOT / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        image = finalize(rel, image)
        image.save(target, optimize=True) if rel == ATLAS else image.save(target)
    PALETTE.write_text(json.dumps(palette, indent=2) + '\n', encoding='utf-8')
    print('wrote %d surfaces and %s' % (len(outputs), PALETTE.relative_to(ROOT)))


if __name__ == '__main__':
    main()
