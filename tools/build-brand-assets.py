"""Compose the brand surfaces that are not implemented as their own art.

`assets/brand/puffle.png` is the master the launcher icon was approved from.
This derives the surfaces that follow from it - the PWA icons, the multi-size
Windows taskbar icon, the atlas share card, the palette, and optionally the
title screen and splash - so they cannot drift from the icon while being
hand-made in different places.

The launcher layers themselves are not composed here: their faces are owned by
`tools/fix-launcher-eyes.py` (colour art) and `tools/build-launcher-monochrome.py`
(themed layer), each of which regenerates its own file from the master. This
tool reports when the shipped brand files no longer match what the master would
produce, pixel for pixel.

The legacy `mipmap-anydpi/ic_launcher.png` is composed here: it is the art at
1.52x over the plate, and `tools/check-brand-assets.py` proves the shipped file
is exactly this output.

    python tools/build-brand-assets.py                  # previews only
    python tools/build-brand-assets.py --write          # icons, atlas card + palette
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
TASKBAR = 'favicon.ico'
# Windows taskbar/tab frames: 32px at 100%, 40px at 125%, 48px at 150%, plus
# the tab and high-DPI sizes. 256 is the largest an ICO frame may be.
TASKBAR_SIZES = (16, 20, 24, 32, 40, 48, 64, 128, 256)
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
# 24-bit, which is why only the icon is taken out of OPAQUE. The atlas card is
# not listed: finalize() palette-encodes it, so it never asks mode_of().
OPAQUE = ICONS + (STORE[1],) + (SOCIAL,)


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


def write_surface(rel, image, path):
    """Write one final surface, preserving an ICO's frame ladder."""
    path.parent.mkdir(parents=True, exist_ok=True)
    image = finalize(rel, image)
    if rel == TASKBAR:
        image.save(path, format='ICO', sizes=[(side, side) for side in TASKBAR_SIZES])
    elif rel == ATLAS:
        image.save(path, optimize=True)
    else:
        image.save(path)


def load(path):
    return Image.open(path).convert('RGBA')


def plate_gradient(width, height):
    """The icon plate's vertical gradient, painted at a surface's own size."""
    plate = load(PLATE)
    top = plate.getpixel((CANVAS // 2, 12))[:3]
    bottom = plate.getpixel((CANVAS // 2, CANVAS - 12))[:3]
    canvas = Image.new('RGB', (width, height))
    draw = ImageDraw.Draw(canvas)
    for y in range(height):
        t = y / (height - 1)
        draw.line([(0, y), (width, y)],
                  fill=tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    return canvas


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


def taskbar_icon(art):
    """Windows taskbar/browser icon on the same plate and crop as the PWA icon.

    The ICO carries the sizes Windows actually asks for, so a pinned tab or
    taskbar shortcut does not rescale the 512px PNG down on every launch.
    """
    return maskable(art, 256, cy=ICON_CY * 256 / CANVAS).convert('RGBA')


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
    banner = plate_gradient(1024, 500)
    sprite = fit(art, 1024, 0.41, cy=250)
    banner.paste(sprite, (0, 0), sprite)
    return {STORE[0]: maskable(art, 512, cy=ICON_CY), STORE[1]: banner}


def social_card(art):
    """The 1200x630 link preview a chat client or social site rasterises itself.

    Same plate gradient and centred puffle as the store banner: a share card made
    of a screenshot would age with the UI, and the text in the preview comes from
    the page's own metadata.
    """
    card = plate_gradient(1200, 630)
    sprite = fit(art, 1200, 0.62, cy=315)
    card.paste(sprite, (0, 0), sprite)
    return card


def atlas_card(art, palette=None):
    """The 1200x630 preview for `/atlas`, built from the master like every icon.

    The atlas is the one page whose body text a crawler actually reads, so its
    card shows what the page is about. That page is a rarity ladder, not a chart:
    the card draws one in perspective, with rails that converge, rungs that
    shorten and compress as they climb, and a jewel on every tier. The puffle
    stands on the bottom rung instead of floating beside the ladder.

    Every colour comes from `palette_of(art)`, and every shape is composed
    around the master itself, so the card stays inside the brand audit. Text
    stays off the art: the preview carries the page's own title and description,
    and baked-in words would age with the copy.
    """
    palette = palette or palette_of(art)

    def rgb(key):
        return tuple(int(palette[key][i:i + 2], 16) for i in (1, 3, 5))

    def mix(a, b, t):
        t = max(0.0, min(1.0, t))
        return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))

    body, light, ink, rim = rgb('body'), rgb('light'), rgb('ink'), rgb('rim')
    scale = 3
    width, height = 1200 * scale, 630 * scale

    card = plate_gradient(width, height).convert('RGBA')
    draw = ImageDraw.Draw(card)

    # The 96px falloff is the same for every glow of a given strength, so it is
    # built once per strength and resized to each stamp.
    falloff = {}

    def glow_mask(strength):
        mask = falloff.get(strength)
        if mask is None:
            size = 96
            mask = Image.new('L', (size, size))
            px = mask.load()
            centre = (size - 1) / 2
            for py in range(size):
                dy = (py - centre) / centre
                for pxx in range(size):
                    dx = (pxx - centre) / centre
                    d = (dx * dx + dy * dy) ** 0.5
                    px[pxx, py] = max(0, round((1 - min(1.0, d)) ** 2 * strength))
            falloff[strength] = mask
        return mask

    def soft_glow(cx, cy, rx, ry, colour, strength):
        """A cheap radial wash, composited before the line work."""
        box = (max(1, round(rx * 2)), max(1, round(ry * 2)))
        stamp = Image.new('RGBA', box, colour + (0,))
        stamp.putalpha(glow_mask(strength).resize(box, Image.LANCZOS))
        card.alpha_composite(stamp, (round(cx - rx), round(cy - ry)))

    def sparkle(draw, cx, cy, radius, colour, alpha=255):
        points = [
            (cx, cy - radius),
            (cx + radius * 0.22, cy - radius * 0.22),
            (cx + radius, cy),
            (cx + radius * 0.22, cy + radius * 0.22),
            (cx, cy + radius),
            (cx - radius * 0.22, cy + radius * 0.22),
            (cx - radius, cy),
            (cx - radius * 0.22, cy - radius * 0.22),
        ]
        draw.polygon(points, fill=colour + (alpha,))

    def smooth_path(points, steps=18):
        """Catmull-Rom through the rung ends, so a rail is a curve, not a ruler."""
        padded = [points[0]] + list(points) + [points[-1]]
        out = []
        for index in range(1, len(padded) - 2):
            p0, p1, p2, p3 = padded[index - 1:index + 3]
            for step in range(steps):
                t = step / steps
                t2, t3 = t * t, t * t * t
                out.append((
                    0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t
                           + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2
                           + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
                    0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t
                           + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2
                           + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
                ))
        out.append(points[-1])
        return [(round(x), round(y)) for x, y in out]

    # The flare behind the puffle and the white-hot top of the ladder give the
    # card its reading order: the character, then the climb. The ladder rises
    # out of that pool of light instead of sitting in a separate column.
    soft_glow(320 * scale, 360 * scale, 300 * scale, 270 * scale, body, 52)
    soft_glow(915 * scale, 155 * scale, 210 * scale, 180 * scale, light, 48)
    soft_glow(930 * scale, 520 * scale, 180 * scale, 120 * scale, rim, 26)

    # Faint orbits and a sparse star field keep the plate from reading as a
    # blank backdrop without turning the card into noise.
    ring = [body + (26,), rim + (22,)]
    for inset, colour in zip((0, 38), ring):
        draw.ellipse((int(280 * scale) + inset, int(40 * scale) + inset,
                      int(900 * scale) - inset, int(660 * scale) - inset),
                     outline=colour, width=max(1, 2 * scale // 2))
    for sx, sy, radius, colour, alpha in (
        (150, 145, 11, light, 150), (520, 92, 6, body, 150),
        (1070, 286, 9, rim, 130), (1124, 464, 6, light, 120),
        (735, 585, 5, body, 110), (1010, 100, 5, rim, 120),
        (205, 545, 7, body, 120), (860, 555, 5, rim, 100),
    ):
        sparkle(draw, sx * scale, sy * scale, radius * scale, colour, alpha)

    # Rungs are laid out in perspective: the lower tiers are wide and close, the
    # top tiers short and packed together. The values are fixed so every rebuild
    # from the same master is identical.
    rungs = (
        # centre y, left x, right x, height
        (552, 390, 930, 26),
        (472, 470, 935, 23),
        (398, 540, 940, 21),
        (330, 615, 945, 19),
        (268, 685, 950, 17),
        (213, 745, 955, 15),
        (165, 800, 960, 13),
    )
    left_edge = [(x, y) for y, x, _, _ in rungs]
    right_edge = [(x, y) for y, _, x, _ in rungs]
    rails = ((smooth_path(left_edge), body), (smooth_path(right_edge), mix(body, light, 0.22)))
    for points, colour in rails:
        path = [(x * scale, y * scale) for x, y in points]
        shadow = [(x + 5 * scale, y + 6 * scale) for x, y in path]
        draw.line(shadow, fill=ink + (90,), width=round(13 * scale), joint='curve')
        draw.line(path, fill=colour + (205,), width=round(13 * scale), joint='curve')
        highlight = [(x - 1 * scale, y - 2 * scale) for x, y in path]
        draw.line(highlight, fill=mix(colour, light, 0.55) + (105,),
                  width=round(4 * scale), joint='curve')

    for index, (y, left, right, thick) in enumerate(rungs):
        t = index / (len(rungs) - 1)
        colour = mix(rim, body, t * 2) if t < 0.5 else mix(body, light, (t - 0.5) * 2)
        top_y = y - thick / 2
        draw.rounded_rectangle(
            (left * scale + 6 * scale, (top_y + 6) * scale,
             right * scale + 6 * scale, (top_y + thick + 6) * scale),
            radius=round(thick * scale / 2), fill=ink + (95,))
        draw.rounded_rectangle(
            (left * scale, top_y * scale, right * scale, (top_y + thick) * scale),
            radius=round(thick * scale / 2), fill=colour + (255,))
        draw.rounded_rectangle(
            ((left + 1) * scale, (top_y + 2) * scale,
             (right - 1) * scale, (top_y + max(4, thick * 0.42)) * scale),
            radius=round(max(2, thick * 0.21) * scale),
            fill=mix(colour, light, 0.48) + (150,))

        # One jewel per tier, set slightly in from the rail so the bottom one
        # clears the puffle. Its size climbs with the tier and its halo is the
        # only strong glow in the middle of the card.
        gem_x = left + (right - left) * 0.18
        gem_r = 16 + index * 2.4
        soft_glow(gem_x * scale, y * scale, gem_r * 3.2 * scale,
                  gem_r * 2.5 * scale, mix(colour, light, 0.45), 70)
        diamond = [
            (gem_x * scale, (y - gem_r) * scale),
            ((gem_x + gem_r * 0.72) * scale, (y - gem_r * 0.18) * scale),
            ((gem_x + gem_r * 0.54) * scale, (y + gem_r * 0.56) * scale),
            (gem_x * scale, (y + gem_r) * scale),
            ((gem_x - gem_r * 0.54) * scale, (y + gem_r * 0.56) * scale),
            ((gem_x - gem_r * 0.72) * scale, (y - gem_r * 0.18) * scale),
        ]
        draw.polygon(diamond, fill=mix(colour, light, 0.52) + (255,), outline=ink + (190,))
        draw.line([(gem_x * scale, (y - gem_r * 0.8) * scale),
                   (gem_x * scale, (y + gem_r * 0.65) * scale)],
                  fill=light + (170,), width=max(1, round(1.2 * scale)))

    # The master sits on the wide bottom rung, with its own shadow landing on the
    # step. The puffle is part of the ladder now, not a stranded thumbnail.
    shadow = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadow)
    shadow_draw.ellipse((205 * scale, 530 * scale, 495 * scale, 577 * scale),
                        fill=ink + (105,))
    card.alpha_composite(shadow)

    side = 760 * scale
    sprite = fit(art, side, 0.80, cy=445 * scale)
    card.alpha_composite(sprite, (round(350 * scale - side / 2), 0))

    # A single bright spark above the tallest tier marks the top of the climb.
    sparkle(draw, 866 * scale, 105 * scale, 15 * scale, light, 210)
    sparkle(draw, 795 * scale, 145 * scale, 6 * scale, rim, 150)
    return card.convert('RGB').resize((1200, 630), Image.LANCZOS)


def report(rel, image):
    """Preview one surface and say how it compares with the file on disk."""
    OUT.mkdir(parents=True, exist_ok=True)
    preview_path = OUT / rel.replace('/', '_')
    write_surface(rel, image, preview_path)
    digest = hashlib.sha256(preview_path.read_bytes()).hexdigest()[:12]
    path = ROOT / rel
    if not path.exists():
        state = 'new'
    else:
        # Pixels, not bytes: PIL re-encodes, so equal files prove nothing.
        diff = ImageChops.difference(load(path), load(preview_path).convert('RGBA'))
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
    args = parser.parse_args()

    if not MASTER.exists():
        raise SystemExit('missing master: %s' % MASTER.relative_to(ROOT))
    art = load(MASTER)
    palette = palette_of(art)

    outputs = {ICONS[0]: maskable(art, 192, cy=ICON_CY * 192 / CANVAS),
               ICONS[1]: maskable(art, 512, cy=ICON_CY),
               TASKBAR: taskbar_icon(art),
               LEGACY: legacy_icon(art),
               ATLAS: atlas_card(art, palette)}
    if args.title:
        title, icon = splash_parts(art)
        outputs.update({TITLE: title, SPLASH: title, SPLASH_ICON: icon})
    if args.store:
        outputs.update(store_assets(art))
    if args.social:
        outputs[SOCIAL] = social_card(art)

    for rel, image in outputs.items():
        report(rel, image)

    if not args.write:
        print('previews only; pass --write for the brand files%s'
              % (' and the title art' if args.title else ''))
        return

    for rel, image in outputs.items():
        write_surface(rel, image, ROOT / rel)
    PALETTE.write_text(json.dumps(palette, indent=2) + '\n', encoding='utf-8')
    print('wrote %d surfaces and %s' % (len(outputs), PALETTE.relative_to(ROOT)))


if __name__ == '__main__':
    main()
