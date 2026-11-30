"""Audit every Sprite Hollow brand surface, and lock the set with a manifest.

The icon, the PWA icons, the Windows taskbar icon, the themed layer and the
notification silhouette are all built from one master, but nothing noticed when
one of them drifted or a rebuild swapped the art underneath a reviewed icon. This checks each surface's
size and mode, proves the launcher art still is the tracked master, verifies the
PWA manifest points at real icons of the size it claims, measures whether the
face survives a launcher-sized downscale, and compares every file against
`assets/brand/manifest.json` so a changed brand file is a deliberate commit.

    python tools/check-brand-assets.py
    python tools/check-brand-assets.py --update     # re-lock after a change

Exit 0 means the whole set is in step; a FAIL names the file and the reason.
"""

import argparse
import hashlib
import importlib.util
import json
import pathlib
import sys

from PIL import Image, ImageChops

ROOT = pathlib.Path(__file__).resolve().parents[1]
BRAND = ROOT / 'assets' / 'brand'
MASTER = BRAND / 'puffle.png'
PALETTE = BRAND / 'palette.json'
MANIFEST = BRAND / 'manifest.json'
WEB_MANIFEST = ROOT / 'manifest.webmanifest'
TASKBAR = 'favicon.ico'
SOLID = 200
SAFE_R = 512 / 2 * 66 / 108

# path, width, height, allowed modes, note
SURFACES = (
    ('android/res/drawable/ic_launcher_foreground.png', 512, 512, ('RGBA',), 'adaptive foreground'),
    ('android/res/drawable/ic_launcher_monochrome.png', 512, 512, ('RGBA',), 'themed layer'),
    ('android/res/drawable/ic_launcher_background.png', 512, 512, ('RGBA',), 'adaptive plate'),
    ('android/res/mipmap-anydpi/ic_launcher.png', 512, 512, ('RGBA',), 'legacy icon'),
    ('android/res/drawable-nodpi/ic_notification.png', 96, 96, ('RGBA',), 'status-bar icon'),
    ('android/res/drawable-nodpi/splash_puffle.png', 384, 384, ('RGBA',), 'starting window'),
    ('android/res/drawable-nodpi/splash_icon.png', 1152, 1152, ('RGBA',), 'Android 12 splash'),
    ('assets/title-screen/puffle-mascot.png', 384, 384, ('RGBA',), 'title screen'),
    ('icon.png', 512, 512, ('RGB', 'RGBA'), 'apple-touch / PNG fallback'),
    ('assets/brand/icon-192.png', 192, 192, ('RGB', 'RGBA'), 'PWA 192'),
    ('assets/brand/icon-512.png', 512, 512, ('RGB', 'RGBA'), 'PWA 512'),
    # Play's 512 slot refuses a 24-bit PNG, so this surface is an opaque picture
    # carried in a 32-bit file; the feature graphic below stays 24-bit.
    ('store/play-icon-512.png', 512, 512, ('RGBA',), 'store icon'),
    ('store/feature-graphic-1024x500.png', 1024, 500, ('RGB',), 'feature graphic'),
    ('assets/brand/social-card-1200x630.png', 1200, 630, ('RGB',), 'share card'),
    # Palette-encoded on purpose: flat art on a gradient plate compresses to a
    # quarter of the bytes with no visible difference, and P carries no alpha.
    ('assets/brand/atlas-card-1200x630.png', 1200, 630, ('RGB', 'P'), 'atlas share card'),
    ('assets/brand/puffle.png', 512, 512, ('RGBA',), 'master art'),
)

FACE_LAYERS = ('android/res/drawable/ic_launcher_monochrome.png',
               'android/res/drawable-nodpi/ic_notification.png')
LEGACY = 'android/res/mipmap-anydpi/ic_launcher.png'
BRAND_TOOL = ROOT / 'tools' / 'build-brand-assets.py'
LOCKED = tuple(rel for rel, *_ in SURFACES) + (TASKBAR,)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def luma(rgb):
    def channel(v):
        v = v / 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = (channel(v) for v in rgb[:3])
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    hi, lo = max(luma(a), luma(b)), min(luma(a), luma(b))
    return (hi + 0.05) / (lo + 0.05)


def interior_holes(im):
    """Transparent pixels inside the silhouette: the face, wherever it sits."""
    alpha = im.convert('RGBA').split()[3]
    w, h = alpha.size
    clear = [[alpha.getpixel((x, y)) < SOLID for x in range(w)] for y in range(h)]
    outside = [[False] * w for _ in range(h)]
    stack = [(x, y) for y in (0, h - 1) for x in range(w) if clear[y][x]]
    stack += [(x, y) for x in (0, w - 1) for y in range(h) if clear[y][x]]
    for x, y in stack:
        outside[y][x] = True
    while stack:
        x, y = stack.pop()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and clear[ny][nx] and not outside[ny][nx]:
                outside[ny][nx] = True
                stack.append((nx, ny))
    solid = sum(1 for y in range(h) for x in range(w) if not clear[y][x])
    holes = sum(1 for y in range(h) for x in range(w) if clear[y][x] and not outside[y][x])
    return 100.0 * holes / solid if solid else 0.0


def face_at_size(path, side):
    """Do the face holes survive a launcher-sized downscale?"""
    im = Image.open(path).convert('RGBA')
    return interior_holes(im.resize((side, side), Image.LANCZOS))


def icon_eye_contrast():
    """Eye ink against the face at 32px, the size a settings list draws."""
    plate = Image.open(ROOT / 'android/res/drawable/ic_launcher_background.png').convert('RGBA')
    fg = Image.open(ROOT / 'android/res/drawable/ic_launcher_foreground.png').convert('RGBA')
    flat = Image.alpha_composite(plate, fg).resize((32, 32), Image.LANCZOS).convert('RGB')
    px = flat.load()
    ink = [px[x, y] for y in range(32) for x in range(32) if max(px[x, y]) < 90]
    body = [px[x, y] for y in range(32) for x in range(32)
            if px[x, y][2] > 170 and px[x, y][1] > 150 and px[x, y][0] < 200]
    if not ink or not body:
        return 0.0
    mean = lambda rows: tuple(sum(c[i] for c in rows) / len(rows) for i in range(3))
    return contrast(mean(ink), mean(body))


def brand_tool():
    spec = importlib.util.spec_from_file_location('brand_tool', BRAND_TOOL)
    tool = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(tool)
    return tool


def legacy_divergence():
    """Pixels in which the shipped legacy icon differs from the composer's output.

    The legacy icon has no independent art of its own: it is the master at a
    1.52x scale over the plate. Comparing bytes is only meaningful once the
    composer owns the file, which it now does.
    """
    shipped_path = ROOT / LEGACY
    if not shipped_path.is_file():
        return None
    derived = brand_tool().legacy_icon(
        Image.open(ROOT / 'assets' / 'brand' / 'puffle.png').convert('RGBA')).convert('RGBA')
    shipped = Image.open(shipped_path).convert('RGBA')
    if shipped.size != derived.size:
        return -1
    raw = ImageChops.difference(shipped, derived).tobytes()
    return sum(1 for i in range(0, len(raw), 4) if raw[i:i + 4] != b'\x00\x00\x00\x00')


def store_divergence():
    """Whether the shipped store art is still what the master composes.

    The manifest lock only proves the files did not change; it cannot tell that
    they were ever the master's output. This rebuilds both from the master and
    compares pixels, so a listing image edited in place is caught even if the
    manifest was re-locked with it.
    """
    tool = brand_tool()
    art = Image.open(tool.MASTER).convert('RGBA')
    for rel, image in tool.store_assets(art).items():
        path = ROOT / rel
        if not path.is_file():
            return ['%s is missing' % rel]
        shipped = Image.open(path).convert('RGB')
        derived = image.convert('RGB')
        if shipped.size != derived.size:
            return ['%s is %dx%d, the composer builds %dx%d'
                    % (rel, shipped.width, shipped.height, derived.width, derived.height)]
        raw = ImageChops.difference(shipped, derived).tobytes()
        if any(raw[i:i + 3] != b'\x00\x00\x00' for i in range(0, len(raw), 3)):
            return ['%s no longer matches the master; rebuild it with '
                    'python tools/build-brand-assets.py --write --store' % rel]
    return []


def atlas_divergence():
    """Whether the shipped atlas card is still what the master composes.

    The manifest lock only proves the file did not change; this rebuilds the
    card, palette-encodes it the way it ships, and compares pixels, so a card
    that was re-locked after drifting from the master is still refused.
    """
    tool = brand_tool()
    art = Image.open(tool.MASTER).convert('RGBA')
    path = ROOT / tool.ATLAS
    if not path.is_file():
        return ['%s is missing' % tool.ATLAS]
    derived = tool.finalize(tool.ATLAS, tool.atlas_card(art))
    shipped = Image.open(path).convert('RGB')
    if shipped.size != derived.size:
        return ['%s is %dx%d, the composer builds %dx%d'
                % (tool.ATLAS, shipped.width, shipped.height, derived.width, derived.height)]
    if ImageChops.difference(shipped, derived.convert('RGB')).getbbox() is not None:
        return ['%s no longer matches the master; rebuild it with '
                'python tools/build-brand-assets.py --write' % tool.ATLAS]
    return []


def title_divergence():
    """How far the shipped title art is from a title built from the icon master.

    Reported, not failed: the title screen still draws its own puffle, and a
    future turn may prefer that. The number keeps the gap visible instead of
    letting two faces drift apart unnoticed.
    """
    shipped_path = ROOT / 'assets' / 'title-screen' / 'puffle-mascot.png'
    if not shipped_path.is_file():
        return None
    tool = brand_tool()
    derived = tool.splash_parts(Image.open(tool.MASTER).convert('RGBA'))[0].convert('RGBA')
    shipped = Image.open(shipped_path).convert('RGBA')
    if shipped.size != derived.size:
        return 100.0
    raw = ImageChops.difference(shipped, derived).tobytes()
    changed = sum(1 for i in range(0, len(raw), 4) if raw[i:i + 4] != b'\x00\x00\x00\x00')
    return 100.0 * changed / (shipped.width * shipped.height)


def taskbar_problems():
    """The Windows icon must be an ICO with every expected frame, from the master."""
    path = ROOT / TASKBAR
    if not path.is_file():
        return ['favicon.ico is missing']
    tool = brand_tool()
    expected = {(side, side) for side in tool.TASKBAR_SIZES}
    im = Image.open(path)
    if im.format != 'ICO':
        return ['favicon.ico is %s, expected ICO' % im.format]
    actual = set(im.info.get('sizes') or [])
    problems = []
    if actual != expected:
        missing = sorted(expected - actual)
        extra = sorted(actual - expected)
        problems.append('favicon.ico frames are %s, expected %s (missing %s, extra %s)'
                        % (sorted(actual), sorted(expected), missing, extra))
        return problems
    derived = tool.taskbar_icon(Image.open(tool.MASTER).convert('RGBA'))
    for side in sorted(tool.TASKBAR_SIZES):
        frame = im.ico.getimage((side, side)).convert('RGBA')
        want = derived.resize((side, side), Image.LANCZOS)
        if ImageChops.difference(frame, want).getbbox() is not None:
            problems.append('favicon.ico %dpx frame no longer matches the master' % side)
    return problems


def check_web_manifest():
    problems = []
    if not WEB_MANIFEST.exists():
        return ['manifest.webmanifest is missing']
    data = json.loads(WEB_MANIFEST.read_text(encoding='utf-8'))
    icons = data.get('icons') or []
    if not icons:
        problems.append('the web manifest lists no icons')
    for entry in icons:
        src = entry.get('src', '').split('?')[0]
        path = ROOT / src
        if not path.is_file():
            problems.append('%s: %s does not exist' % (WEB_MANIFEST.name, src))
            continue
        claimed = entry.get('sizes', '')
        im = Image.open(path)
        actual = '%dx%d' % im.size
        if claimed and claimed != actual:
            problems.append('%s: %s claims %s but is %s' % (WEB_MANIFEST.name, src, claimed, actual))
        if 'maskable' in entry.get('purpose', '') and im.mode == 'RGBA':
            if im.convert('RGBA').split()[3].getextrema()[0] < 255:
                problems.append('%s: maskable %s has see-through corners' % (WEB_MANIFEST.name, src))
    return problems


def audit(manifest_path):
    failures = []
    checks = 0

    for rel, width, height, modes, note in SURFACES:
        checks += 1
        path = ROOT / rel
        if not path.is_file():
            failures.append('%s: missing (%s)' % (rel, note))
            continue
        im = Image.open(path)
        if im.size != (width, height):
            failures.append('%s: %dx%d, expected %dx%d' % (rel, im.size[0], im.size[1], width, height))
            continue
        if im.mode not in modes:
            failures.append('%s: %s, expected %s' % (rel, im.mode, '/'.join(modes)))
        print('ok   %-52s %4dx%-4d %-5s %s' % (rel, width, height, im.mode, note))

    checks += 1
    master = ROOT / 'assets' / 'brand' / 'puffle.png'
    fg = ROOT / 'android/res/drawable/ic_launcher_foreground.png'
    if master.exists() and fg.exists():
        if ImageChops.difference(Image.open(master).convert('RGBA'),
                                 Image.open(fg).convert('RGBA')).getbbox() is not None:
            failures.append('ic_launcher_foreground.png no longer matches assets/brand/puffle.png: '
                            'the icon art left the master without being re-approved')
        else:
            print('ok   %-52s matches the tracked master' % 'launcher art')

    for rel in FACE_LAYERS:
        checks += 1
        path = ROOT / rel
        if not path.is_file():
            continue
        share = interior_holes(Image.open(path).convert('RGBA'))
        if share < 2.0:
            failures.append('%s: %.1f%% face holes - this silhouette is a blob' % (rel, share))
        else:
            print('ok   %-52s face cut-outs cover %.1f%%' % (rel.split('/')[-1], share))

    checks += 1
    at32 = face_at_size(ROOT / 'android/res/drawable/ic_launcher_monochrome.png', 32)
    if at32 < 0.8:
        failures.append('the themed face disappears at 32px (%.2f%% of the silhouette)' % at32)
    else:
        print('ok   %-52s face survives 32px (%.1f%%)' % ('themed layer at 48dp', at32))

    checks += 1
    at24 = face_at_size(ROOT / 'android/res/drawable-nodpi/ic_notification.png', 24)
    if at24 < 0.8:
        failures.append('the notification silhouette loses its face at 24px (%.2f%%)' % at24)
    else:
        print('ok   %-52s face survives 24px (%.1f%%)' % ('notification icon', at24))

    checks += 1
    divergence = title_divergence()
    if divergence is None:
        failures.append('cannot compare the title art with the icon master')
    else:
        print('note %-52s %.0f%% of pixels differ; the title still draws its own puffle'
              % ('title art vs the icon master', divergence))

    checks += 1
    changed = legacy_divergence()
    if changed is None:
        failures.append('android/res/mipmap-anydpi/ic_launcher.png is missing')
    elif changed < 0:
        failures.append('the legacy icon is not the size the composer builds')
    elif changed:
        failures.append('the legacy icon differs from the master in %d pixels; rebuild it with '
                        'python tools/build-brand-assets.py --write' % changed)
    else:
        print('ok   %-52s identical to the composer output' % 'legacy icon')

    checks += 1
    store_problems = store_divergence()
    if store_problems:
        failures.extend(store_problems)
    else:
        print('ok   %-52s both match the master' % 'store art')

    checks += 1
    atlas_problems = atlas_divergence()
    if atlas_problems:
        failures.extend(atlas_problems)
    else:
        print('ok   %-52s matches the master' % 'atlas share card')

    checks += 1
    ratio = icon_eye_contrast()
    if ratio < 1.4:
        failures.append('the icon eyes fall to %.2f:1 against the face at 32px' % ratio)
    else:
        print('ok   %-52s eyes hold %.2f:1 at 32px' % ('colour icon', ratio))

    checks += 1
    wrong = check_web_manifest()
    failures.extend(wrong)
    if not wrong:
        print('ok   %-52s every icon exists at its claimed size' % 'manifest.webmanifest')

    checks += 1
    wrong = taskbar_problems()
    failures.extend(wrong)
    if not wrong:
        print('ok   %-52s every frame matches the master' % 'favicon.ico')

    checks += 1
    palette_file = PALETTE
    if palette_file.exists():
        palette = json.loads(palette_file.read_text(encoding='utf-8'))
        if master.exists():
            mp = Image.open(master).convert('RGBA')
            counts = {}
            px = mp.load()
            for y in range(mp.height):
                for x in range(mp.width):
                    r, g, b, a = px[x, y]
                    if a > 200:
                        counts[(r, g, b)] = counts.get((r, g, b), 0) + 1
            bluish = [(c, n) for c, n in counts.items()
                      if c[2] > 150 and c[1] > 120 and c[0] < 200 and sum(c) > 350]
            body = max(bluish, key=lambda kv: kv[1])[0] if bluish else (0, 0, 0)
            want = tuple(int(palette['body'][i:i + 2], 16) for i in (1, 3, 5))
            if max(abs(a - b) for a, b in zip(body, want)) > 8:
                failures.append('%s: body %s no longer matches the art (%s)'
                                % ('palette.json', palette['body'], '#%02X%02X%02X' % body))
            else:
                print('ok   %-52s body colour matches the art' % 'palette.json')
    else:
        failures.append('assets/brand/palette.json is missing')

    checks += 1
    lock = {}
    if manifest_path.exists():
        lock = json.loads(manifest_path.read_text(encoding='utf-8'))
    drift = []
    for rel in LOCKED:
        path = ROOT / rel
        if not path.is_file():
            continue
        digest = sha(path)
        recorded = (lock.get('files') or {}).get(rel, {}).get('sha256')
        if recorded is None:
            drift.append('%s is not in %s' % (rel, manifest_path.relative_to(ROOT)))
        elif recorded != digest:
            drift.append('%s changed since the manifest was written' % rel)
    if drift:
        failures.extend(drift[:6])
    else:
        print('ok   %-52s %d files locked' % (manifest_path.name, len(lock.get('files') or {})))

    print('\n%d surfaces, %d checks, %d problem(s)' % (len(LOCKED), checks, len(failures)))
    for line in failures:
        print('FAIL ' + line)
    return failures


def update(manifest_path):
    files = {}
    for rel in LOCKED:
        path = ROOT / rel
        if not path.is_file():
            continue
        im = Image.open(path)
        size = '%dx%d' % im.size
        if rel == TASKBAR:
            size = 'multi 16-256'
        files[rel] = {'sha256': sha(path), 'bytes': path.stat().st_size,
                      'size': size, 'mode': im.mode}
    manifest_path.write_text(json.dumps({'schema': 1, 'files': files}, indent=2) + '\n',
                             encoding='utf-8')
    print('locked %d files in %s' % (len(files), manifest_path.relative_to(ROOT)))


def main():
    parser = argparse.ArgumentParser(description='Audit the brand surfaces.')
    parser.add_argument('--update', action='store_true', help='re-lock the manifest')
    parser.add_argument('--manifest', default=str(MANIFEST), help='manifest to compare against')
    args = parser.parse_args()
    manifest_path = pathlib.Path(args.manifest)
    if not manifest_path.is_absolute():
        manifest_path = ROOT / manifest_path
    if args.update:
        update(manifest_path)
    failures = audit(manifest_path)
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
