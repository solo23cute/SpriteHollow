"""Build the 16 x 16 Sprite Puffle master sheet.

One 1024 x 1024 transparent atlas holds every body, tail, eye, mouth and FX
cell. The body rows are rendered from the shared Puffle rig, so the atlas keeps
the same cloud silhouette as the rest of the family. Rows 13-16 are separate
overlay layers: a tail, a pair of eyes, a mouth and an FX particle sheet.

The breed variants are not baked into the atlas. `puffle-master-palettes.json`
holds the eleven family palettes and `puffle-master-sheet.json` names the FX
override for each breed, so every breed addresses the same 256 frames.
"""

import json
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
from make_lumi_pack import draw_lumi  # noqa: E402

CELL = 64
COLUMNS = 16
ROWS = 16
SHEET_SIZE = CELL * COLUMNS
ART = ROOT / 'assets' / 'lumi' / 'art' / 'puffle-master-sheet-64.png'
MANIFEST = ROOT / 'assets' / 'lumi' / 'puffle-master-sheet.json'
PALETTES = ROOT / 'assets' / 'lumi' / 'puffle-master-palettes.json'
PREVIEW = ROOT / 'assets' / 'lumi' / 'art' / 'puffle-master-sheet-64-preview.png'

# The base sheet is painted in the original Sprite Puffle's cream coat. A
# runtime palette swaps colour; the shading stays in the same family range.
BASE_PALETTE = {
    'body': '#FFF3DC',
    'wing': '#CDEEDD',
    'eye': '#5CBFA0',
    'deep': '#2F6E5A',
    'dark': '#203F35',
}
SCALE = 0.70
AMP = 1.9

BREED_PALETTES = {
    'sp_sprite': {
        'name': 'Sprite Puffle', 'tier': 'common', 'motif': 'cloud',
        'body': '#FFF3DC', 'secondary': '#CDEEDD', 'belly': '#FFFDF5',
        'iris': '#5CBFA0', 'eyeShadow': '#2F6E5A', 'accent': '#8FD8C0',
        'accentLight': '#D8FFF1', 'pads': '#F4C9D4',
    },
    'sp_blossom': {
        'name': 'Blossom Puffle', 'tier': 'uncommon', 'motif': 'petal',
        'body': '#FFC2DE', 'secondary': '#FFF0F6', 'belly': '#FFFFFF',
        'iris': '#E86AA6', 'eyeShadow': '#8C2B5F', 'accent': '#F78FBF',
        'accentLight': '#FFD0E8', 'pads': '#FFE1EC',
    },
    'sp_frost': {
        'name': 'Frost Puffle', 'tier': 'rare', 'motif': 'ice',
        'body': '#E8F8FF', 'secondary': '#FFFFFF', 'belly': '#FFFFFF',
        'iris': '#5CC8F5', 'eyeShadow': '#2F6E9B', 'accent': '#9FDDF5',
        'accentLight': '#E8FBFF', 'pads': '#F4D5E2',
    },
    'sp_sunbeam': {
        'name': 'Sunbeam Puffle', 'tier': 'rare', 'motif': 'sun',
        'body': '#FFE9B8', 'secondary': '#FFF6D8', 'belly': '#FFFDF0',
        'iris': '#E89A18', 'eyeShadow': '#8A5A00', 'accent': '#FFC44D',
        'accentLight': '#FFF0B8', 'pads': '#FFD9B8',
    },
    'sp_moonmist': {
        'name': 'Moonmist Puffle', 'tier': 'epic', 'motif': 'moon',
        'body': '#E6E4F5', 'secondary': '#C9B8F0', 'belly': '#F8F6FF',
        'iris': '#9B7BE0', 'eyeShadow': '#5A3F8C', 'accent': '#B8A0E8',
        'accentLight': '#E8DEFF', 'pads': '#E8D8F8',
    },
    'sp_forest': {
        'name': 'Forest Puffle', 'tier': 'epic', 'motif': 'leaf',
        'body': '#CDE8C0', 'secondary': '#EAF7DF', 'belly': '#F7FFF1',
        'iris': '#4C8A3F', 'eyeShadow': '#2F5C2A', 'accent': '#7FB36A',
        'accentLight': '#C9F0B8', 'pads': '#D8C0A8',
    },
    'sp_bubble': {
        'name': 'Bubble Puffle', 'tier': 'epic', 'motif': 'drop',
        'body': '#BDEFFF', 'secondary': '#E8FBFF', 'belly': '#F4FDFF',
        'iris': '#3FAED0', 'eyeShadow': '#2F7A96', 'accent': '#8CDFF5',
        'accentLight': '#D8F8FF', 'pads': '#D8F0F8',
    },
    'sp_storm': {
        'name': 'Storm Puffle', 'tier': 'legendary', 'motif': 'bolt',
        'body': '#6B7182', 'secondary': '#9AA3B8', 'belly': '#C8D0E0',
        'iris': '#4FC8FF', 'eyeShadow': '#2E3442', 'accent': '#5C6B85',
        'accentLight': '#8FE8FF', 'pads': '#B8C0D0',
    },
    'sp_dream': {
        'name': 'Dream Puffle', 'tier': 'legendary', 'motif': 'halo',
        'body': '#E8D6FF', 'secondary': '#C9B8F0', 'belly': '#FFF0FF',
        'iris': '#D8A8FF', 'eyeShadow': '#5A3E8C', 'accent': '#B8A0E8',
        'accentLight': '#FFD8FF', 'pads': '#FFD6F0',
    },
    'sp_rainbow': {
        'name': 'Rainbow Puffle', 'tier': 'mythic', 'motif': 'rainbow',
        'body': '#FFF7FF', 'secondary': '#FFD1F0', 'belly': '#FFFFFF',
        'iris': '#8CFFF2', 'eyeShadow': '#6B4A8C', 'accent': '#B18CFF',
        'accentLight': '#FFD1F0', 'pads': '#FFE0FF', 'gold': '#FFF2B8',
    },
    'sp_ancient': {
        'name': 'Ancient Celestial Puffle', 'tier': 'divine', 'motif': 'star',
        'body': '#FFE9A8', 'secondary': '#FFF6D8', 'belly': '#FFFDF0',
        'iris': '#FFD166', 'eyeShadow': '#8A6A1E', 'accent': '#FFC94D',
        'accentLight': '#FFF2B8', 'pads': '#FFE8C9', 'gold': '#FFF2B8',
    },
}

# Only the eight particle sheets on row 16 exist as art. Breeds whose brief asks
# for rays, leaves, bubbles or constellations use the closest particle sheet
# with their own motif name and tint, which keeps the atlas at 256 cells.
FX_OVERRIDES = {
    'sp_sprite': {'clip': 'sparkleFx', 'motif': 'cloudMotes', 'tint': '#D8FFF1'},
    'sp_blossom': {'clip': 'petalsFx', 'motif': 'petals', 'tint': '#F78FBF'},
    'sp_frost': {'clip': 'snowflakesFx', 'motif': 'snowflakes', 'tint': '#E8FBFF'},
    'sp_sunbeam': {'clip': 'starFx', 'motif': 'sunRays', 'tint': '#FFD166'},
    'sp_moonmist': {'clip': 'starFx', 'motif': 'moonMotes', 'tint': '#C9B8F0'},
    'sp_forest': {'clip': 'petalsFx', 'motif': 'leaves', 'tint': '#7FB36A'},
    'sp_bubble': {'clip': 'sparkleFx', 'motif': 'bubbles', 'tint': '#8CDFF5'},
    'sp_storm': {'clip': 'lightningFx', 'motif': 'lightning', 'tint': '#4FC8FF'},
    'sp_dream': {'clip': 'starFx', 'motif': 'stars', 'tint': '#D8A8FF'},
    'sp_rainbow': {'clip': 'rainbowFx', 'motif': 'rainbowTrail', 'tint': '#FFD1F0'},
    'sp_ancient': {'clip': 'starFx', 'motif': 'constellations', 'tint': '#FFF2B8'},
}


def body_frame(anim, index, count, expression='happy', yaw=0.0, scale=SCALE, eye_shift=0.0, hearts=0):
    return {
        'kind': 'body', 'anim': anim, 'index': index, 'count': count,
        'expression': expression, 'yaw': yaw, 'scale': scale,
        'eye_shift': eye_shift, 'hearts': hearts,
    }


def clip(name, label, frames, fps, loop=False):
    return {'name': name, 'label': label, 'fps': fps, 'loop': loop, 'frames': frames}


BODY_ROWS = [
    [
        clip('idle', 'Idle', [body_frame('idle', i, 8, 'cute_smile') for i in range(8)], 8, True),
        clip('blink', 'Blink', [body_frame('blink', i, 4, 'happy') for i in range(4)], 10),
        clip('lookAround', 'Look Around', [
            body_frame('idle', 0, 8, 'surprised', eye_shift=shift)
            for shift in (-1.0, -0.45, 0.45, 1.0)
        ], 5, True),
    ],
    [
        clip('squish', 'Squish', [
            body_frame('celebrate', i, 8, 'happy', scale=scale)
            for i, scale in enumerate((0.68, 0.62, 0.64, 0.70))
        ], 10),
        clip('happyPuff', 'Happy Puff', [body_frame('celebrate', i, 8, 'super_happy') for i in range(4, 8)], 12),
        clip('tailWag', 'Tail Wag', [
            body_frame('idle', i, 8, 'happy', yaw=yaw)
            for i, yaw in ((1, -12), (3, 12), (5, -12), (7, 12))
        ], 8, True),
        clip('heartEmit', 'Heart Emit', [
            body_frame('celebrate', i, 8, 'blushing', hearts=1 + (n % 2))
            for n, i in enumerate((0, 2, 4, 6))
        ], 8),
    ],
    [
        clip('fallOver', 'Fall Over', [
            body_frame('hurt', index, 3, expression, yaw=yaw, scale=scale)
            for index, expression, yaw, scale in (
                (0, 'surprised', 0, 0.70), (1, 'sleepy', 25, 0.66),
                (2, 'sleepy', 60, 0.60), (0, 'sleepy', 90, 0.62),
            )
        ], 8),
        clip('rollLeft', 'Roll Left', [
            body_frame('idle', 0, 8, 'happy', yaw=yaw)
            for yaw in (45, 90, 135, 180)
        ], 10),
        clip('rollRight', 'Roll Right', [
            body_frame('idle', 0, 8, 'happy', yaw=yaw)
            for yaw in (-45, -90, -135, -180)
        ], 10),
        clip('fluffBurst', 'Fluff Burst', [
            body_frame('evolve', i, 12, 'victory', scale=scale)
            for i, scale in enumerate((0.72, 0.78, 0.84, 0.90))
        ], 10),
    ],
    [
        clip('noticeFood', 'Notice Food', [
            body_frame('idle', i, 8, expression)
            for i, expression in ((0, 'surprised'), (1, 'confused'), (2, 'excited'), (0, 'excited'))
        ], 7),
        clip('chomp', 'Chomp', [body_frame('eat', i, 8, 'happy') for i in range(4)], 10),
        clip('chew', 'Chew', [body_frame('eat', i, 8, 'cute_smile') for i in range(4, 8)], 8, True),
        clip('celebrateFeed', 'Celebrate', [body_frame('celebrate', i, 8, 'super_happy') for i in range(4)], 12),
    ],
    [
        clip('walk', 'Walk', [body_frame('walk', i, 8, 'happy') for i in range(4)], 10, True),
        clip('run', 'Run', [body_frame('run', i, 8, 'excited') for i in range(4)], 16, True),
        clip('jump', 'Jump', [body_frame('jump', i, 6, 'surprised') for i in range(4)], 10),
        clip('land', 'Land', [
            body_frame('jump', index, 6, expression)
            for index, expression in ((4, 'surprised'), (5, 'surprised'), (0, 'happy'), (1, 'happy'))
        ], 10),
    ],
    [
        clip('playReady', 'Ready', [
            body_frame('idle', i, 8, 'excited') for i in (0, 2, 0, 2)
        ], 6),
        clip('leap', 'Leap', [body_frame('jump', i, 6, 'super_happy') for i in range(4)], 12),
        clip('catch', 'Catch', [
            body_frame('celebrate', i, 8, 'super_happy') for i in (2, 4, 6, 0)
        ], 12),
        clip('victorySpin', 'Victory Spin', [
            body_frame('evolve', i, 12, 'victory', yaw=yaw)
            for i, yaw in ((0, 0), (2, 90), (4, 180), (6, -90))
        ], 10),
    ],
    [
        clip('yawn', 'Yawn', [body_frame('sleep', i, 4, 'sleepy') for i in range(4)], 6),
        clip('curl', 'Curl', [body_frame('sleep', i, 4, 'sleepy', scale=0.64) for i in range(4)], 6),
        clip('sleepLoop', 'Sleep Loop', [body_frame('sleep', i, 4, 'sleepy') for i in range(4)], 3, True),
        clip('dreaming', 'Dreaming', [body_frame('sleep', i, 4, 'blushing') for i in range(4)], 4, True),
    ],
    [
        clip('noticePlayer', 'Notice Player', [body_frame('idle', i, 8, 'surprised') for i in range(4)], 6),
        clip('wave', 'Wave', [body_frame('celebrate', i, 8, 'happy') for i in range(4)], 10),
        clip('hop', 'Hop', [body_frame('jump', i, 6, 'super_happy') for i in range(4)], 10),
        clip('welcomeHeart', 'Welcome Heart', [
            body_frame('celebrate', i, 8, 'blushing', hearts=2) for i in (0, 2, 4, 6)
        ], 8),
    ],
    [
        clip('sad', 'Sad', [body_frame('idle', i, 8, 'sad') for i in range(4)], 4, True),
        clip('lonely', 'Lonely', [body_frame('idle', i, 8, 'sad', yaw=25) for i in range(4)], 4, True),
        clip('excited', 'Excited', [body_frame('idle', i, 8, 'excited') for i in range(4)], 8, True),
        clip('surprised', 'Surprised', [body_frame('idle', i, 8, 'surprised') for i in range(4)], 6, True),
    ],
    [
        clip('glow', 'Glow', [body_frame('evolve', i, 12, 'determined') for i in range(4)], 8),
        clip('ascend', 'Ascend', [body_frame('evolve', i, 12, 'victory') for i in range(4, 8)], 10),
        clip('transform', 'Transform', [body_frame('evolve', i, 12, 'super_happy') for i in range(8, 12)], 8),
        clip('levelCelebrate', 'Celebrate', [
            body_frame('celebrate', i, 8, 'victory') for i in (3, 5, 7, 1)
        ], 12),
    ],
    [
        clip('expand', 'Expand', [
            body_frame('celebrate', i, 8, 'super_happy', scale=scale)
            for i, scale in enumerate((0.70, 0.76, 0.82, 0.88))
        ], 10),
        clip('expandMore', 'Expand More', [
            body_frame('celebrate', i, 8, 'super_happy', scale=scale)
            for i, scale in enumerate((0.90, 0.96, 1.02, 1.08))
        ], 10),
        clip('cloudForm', 'Cloud Form', [
            body_frame('idle', i, 8, 'cute_smile', scale=0.92) for i in (0, 2, 4, 6)
        ], 6, True),
        clip('megaFloof', 'Mega Floof', [
            body_frame('idle', i, 8, 'victory', scale=1.00) for i in (1, 3, 5, 7)
        ], 5, True),
    ],
    [
        clip('cutePose', 'Cute Pose', [
            body_frame('idle', i, 8, 'cute_smile') for i in (0, 2, 4, 6)
        ], 4, True),
        clip('heroPose', 'Hero Pose', [
            body_frame('idle', i, 8, 'determined', yaw=20, scale=0.76) for i in (0, 1, 0, 1)
        ], 4, True),
        clip('sleepyPose', 'Sleepy Pose', [body_frame('sleep', i, 4, 'sleepy') for i in range(4)], 4, True),
        clip('legendaryPose', 'Legendary Pose', [
            body_frame('evolve', i, 12, 'victory', scale=0.82) for i in (0, 2, 4, 6)
        ], 4, True),
    ],
]

TAIL_ROWS = [
    ('tailCenter', 'Tail Center', [(0, 0), (1, 4), (2, 0), (3, -4)]),
    ('tailLeft', 'Tail Left', [(0, -8), (1, -14), (2, -8), (3, -2)]),
    ('tailRight', 'Tail Right', [(0, 8), (1, 14), (2, 8), (3, 2)]),
    ('tailBounce', 'Tail Bounce', [(0, 0), (1, 10), (2, 0), (3, -6)]),
]

EYE_STATES = [
    ('eyeOpen', 'Open', 'open'), ('eyeHalf', 'Half', 'half'),
    ('eyeClosed', 'Closed', 'closed'), ('eyeHappy', 'Happy', 'happy'),
    ('eyeStar', 'Star Eyes', 'star'), ('eyeSleepy', 'Sleepy', 'sleepy'),
    ('eyeSad', 'Sad', 'sad'), ('eyeSurprised', 'Surprised', 'surprised'),
]

MOUTH_STATES = [
    ('mouthSmile', 'Smile', 'smile'), ('mouthOpen', 'Open', 'open'),
    ('mouthLaugh', 'Laugh', 'laugh'), ('mouthYawn', 'Yawn', 'yawn'),
    ('mouthNom', 'Nom', 'nom'), ('mouthSleep', 'Sleep', 'sleep'),
    ('mouthSad', 'Sad', 'sad'), ('mouthGasp', 'Gasp', 'gasp'),
]

FX_STATES = [
    ('heartFx', 'Heart FX', 'heart'), ('sparkleFx', 'Sparkle FX', 'sparkle'),
    ('fluffFx', 'Fluff FX', 'fluff'), ('starFx', 'Star FX', 'star'),
    ('petalsFx', 'Petals', 'petals'), ('snowflakesFx', 'Snowflakes', 'snowflakes'),
    ('lightningFx', 'Lightning', 'lightning'), ('rainbowFx', 'Rainbow FX', 'rainbow'),
]


def rgb(value):
    value = value.lstrip('#')
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))


def tint(color, alpha=255):
    return rgb(color) + (alpha,)


def draw_heart(layer, x, y, size, color):
    draw = ImageDraw.Draw(layer, 'RGBA')
    draw.ellipse((x - size, y - size * 0.9, x, y + size * 0.1), fill=color)
    draw.ellipse((x, y - size * 0.9, x + size, y + size * 0.1), fill=color)
    draw.polygon([(x - size, y - size * 0.1), (x + size, y - size * 0.1), (x, y + size)], fill=color)


def draw_star(draw, x, y, size, color):
    points = []
    for i in range(8):
        angle = math.pi / 4 * i
        radius = size if i % 2 == 0 else size * 0.34
        points.append((x + math.cos(angle) * radius, y + math.sin(angle) * radius))
    draw.polygon(points, fill=color)


def render_body_frame(spec):
    art = draw_lumi(
        'lumi_sprite', spec['anim'], spec['index'], spec['count'],
        amp=AMP, scale=spec['scale'], kit='round', yaw=spec['yaw'],
        palette=BASE_PALETTE, expression=spec['expression'],
        eye_shift=spec['eye_shift'],
    ).resize((CELL, CELL), Image.LANCZOS)
    hearts = spec.get('hearts') or 0
    if hearts:
        accent = tint('#FF9EC7', 230)
        for n in range(hearts):
            draw_heart(art, 47 + n * 6, 13 - n * 5, 3.2, accent)
    return art


def draw_tail(mode, phase, sway):
    layer = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer, 'RGBA')
    base = tint(BASE_PALETTE['body'])
    light = tint(BASE_PALETTE['wing'])
    deep = tint(BASE_PALETTE['deep'], 210)
    cx, cy = 46, 34 + (6 if phase == 1 else 0) + sway * 0.35
    if mode == 'left':
        cx = 18
    if mode == 'bounce':
        cy -= 4 + (5 if phase % 2 else 0)
    # A cloud tail: dark under-puffs, cream body puffs, then bright tips.
    for dx, dy, r in ((-7, 3, 10), (0, 0, 12), (8, 4, 10), (3, 11, 9), (-5, 11, 8)):
        draw.ellipse((cx + dx - r, cy + dy - r, cx + dx + r, cy + dy + r), fill=deep)
    for dx, dy, r in ((-7, 2, 8), (0, -1, 10), (8, 3, 8), (3, 9, 7), (-5, 9, 6)):
        draw.ellipse((cx + dx - r, cy + dy - r, cx + dx + r, cy + dy + r), fill=base)
    for dx, dy, r in ((-5, 0, 3.2), (2, -4, 4.2), (9, 1, 3.2), (1, 7, 2.6)):
        draw.ellipse((cx + dx - r, cy + dy - r, cx + dx + r, cy + dy + r), fill=light)
    if mode == 'right':
        layer = layer.transpose(Image.FLIP_LEFT_RIGHT)
    return layer


def draw_eye_state(state):
    layer = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer, 'RGBA')
    ink = tint(BASE_PALETTE['dark'], 235)
    iris = tint(BASE_PALETTE['eye'])
    white = (255, 255, 255, 245)
    pink = (255, 158, 199, 235)
    for x in (22, 42):
        if state in ('closed', 'happy'):
            draw.arc((x - 7, 25, x + 7, 35), 200, 340, fill=ink, width=2)
            continue
        if state == 'sleepy':
            draw.arc((x - 7, 25, x + 7, 35), 20, 160, fill=ink, width=2)
            continue
        if state == 'sad':
            draw.arc((x - 7, 23, x + 7, 34), 200, 340, fill=ink, width=2)
            draw.line((x - 7, 22, x + 7, 25), fill=ink, width=1)
            continue
        size = 8 if state == 'surprised' else 7
        draw.ellipse((x - size, 28 - size, x + size, 28 + size), fill=white, outline=ink, width=1)
        if state == 'star':
            draw_star(draw, x, 28, 5, tint('#FFD166'))
            continue
        if state == 'half':
            draw.rectangle((x - size, 20, x + size, 28), fill=(255, 255, 255, 255))
            draw.arc((x - size, 20, x + size, 36), 0, 180, fill=ink, width=1)
            continue
        draw.ellipse((x - 4, 25, x + 4, 33), fill=iris)
        draw.ellipse((x - 2, 27, x + 2, 33), fill=ink)
        draw.ellipse((x - 2, 25, x + 2, 28), fill=(255, 255, 255, 245))
    if state == 'sad':
        draw.ellipse((16, 37, 22, 39), fill=pink)
        draw.ellipse((42, 37, 48, 39), fill=pink)
    return layer


def draw_mouth_state(state):
    layer = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer, 'RGBA')
    ink = tint(BASE_PALETTE['dark'], 235)
    pink = (255, 158, 199, 235)
    if state == 'smile':
        draw.arc((25, 37, 39, 47), 20, 160, fill=ink, width=2)
    elif state == 'open':
        draw.ellipse((27, 39, 37, 47), fill=ink)
        draw.ellipse((29, 43, 35, 47), fill=pink)
    elif state == 'laugh':
        draw.ellipse((24, 38, 40, 48), fill=ink)
        draw.ellipse((27, 43, 37, 48), fill=pink)
        draw.line((25, 41, 39, 41), fill=(255, 255, 255, 220), width=1)
    elif state == 'yawn':
        draw.ellipse((27, 37, 37, 49), fill=ink)
        draw.ellipse((29, 44, 35, 49), fill=pink)
    elif state == 'nom':
        draw.ellipse((26, 39, 38, 45), fill=ink)
        draw.line((27, 42, 37, 42), fill=(255, 255, 255, 220), width=1)
    elif state == 'sleep':
        draw.arc((28, 39, 36, 45), 20, 160, fill=ink, width=2)
        draw.ellipse((34, 43, 36, 45), fill=(180, 220, 255, 180))
    elif state == 'sad':
        draw.arc((26, 42, 38, 49), 200, 340, fill=ink, width=2)
    elif state == 'gasp':
        draw.ellipse((29, 38, 35, 47), fill=ink)
    return layer


def draw_fx(kind, phase):
    layer = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer, 'RGBA')
    gold = (255, 209, 102, 235)
    pink = (255, 158, 199, 235)
    white = (255, 255, 255, 230)
    cyan = (140, 223, 245, 225)
    green = (127, 179, 106, 225)
    t = phase / 4 * math.pi * 2
    if kind == 'heart':
        for n in range(3):
            draw_heart(layer, 18 + n * 14, 36 + math.sin(t + n) * 5, 4, pink)
    elif kind == 'sparkle':
        for n in range(4):
            draw_star(draw, 16 + n * 10, 34 + math.cos(t + n) * 7, 3.5, gold)
    elif kind == 'fluff':
        for n in range(5):
            x, y, r = 16 + n * 8, 38 + math.sin(t + n * 1.4) * 6, 4
            draw.ellipse((x - r, y - r, x + r, y + r), fill=(255, 253, 245, 200))
    elif kind == 'star':
        for n in range(3):
            draw_star(draw, 15 + n * 16, 34 + math.sin(t + n) * 8, 4.5, gold)
    elif kind == 'petals':
        for n in range(4):
            x, y = 14 + n * 11, 36 + math.cos(t + n) * 7
            draw.ellipse((x - 4, y - 2, x + 4, y + 2), fill=pink if n % 2 else green)
    elif kind == 'snowflakes':
        for n in range(3):
            x, y = 16 + n * 15, 34 + math.sin(t + n) * 7
            for arm in range(3):
                a = math.pi / 3 * arm
                draw.line((x - math.cos(a) * 4, y - math.sin(a) * 4,
                           x + math.cos(a) * 4, y + math.sin(a) * 4), fill=white, width=1)
    elif kind == 'lightning':
        for n in range(2):
            x, y = 20 + n * 20, 30 + math.sin(t + n) * 4
            draw.line((x, y, x + 4, y + 8, x - 1, y + 8, x + 4, y + 16), fill=gold, width=2)
    elif kind == 'rainbow':
        for n, color in enumerate(((255, 107, 107), (255, 209, 102), (107, 211, 154), (108, 180, 255))):
            draw.arc((12, 28 + n, 52, 56 + n), 200, 340, fill=color + (225,), width=2)
    return layer


def build_layer_rows(sheet):
    clips = []
    row = 12
    # Tail: four 4-frame clips.
    for col, (name, label, phases) in enumerate(TAIL_ROWS):
        for n, (phase, sway) in enumerate(phases):
            index = row * COLUMNS + col * 4 + n
            sheet.alpha_composite(draw_tail(name.replace('tail', '').lower(), phase, sway),
                                  ((index % COLUMNS) * CELL, (index // COLUMNS) * CELL))
        clips.append({'name': name, 'label': label, 'kind': 'tail', 'row': row + 1,
                      'start': row * COLUMNS + col * 4,
                      'frames': list(range(row * COLUMNS + col * 4, row * COLUMNS + col * 4 + 4)),
                      'fps': 8, 'loop': True})
    # The frame numbers in the brief pack eyes and mouths into row 14 and let
    # the eight four-frame FX clips run across rows 15-16: 209-216, 217-224,
    # 225-256. The named rows in the brief are conceptual, not grid rows.
    row = 13
    for col, (name, label, state) in enumerate(EYE_STATES):
        index = row * COLUMNS + col
        sheet.alpha_composite(draw_eye_state(state), ((index % COLUMNS) * CELL, (index // COLUMNS) * CELL))
        clips.append({'name': name, 'label': label, 'kind': 'eyes', 'state': state,
                      'row': row + 1, 'start': index, 'frames': [index], 'fps': 1, 'loop': False})
    for col, (name, label, state) in enumerate(MOUTH_STATES):
        index = row * COLUMNS + len(EYE_STATES) + col
        sheet.alpha_composite(draw_mouth_state(state), ((index % COLUMNS) * CELL, (index // COLUMNS) * CELL))
        clips.append({'name': name, 'label': label, 'kind': 'mouth', 'state': state,
                      'row': row + 1, 'start': index, 'frames': [index], 'fps': 1, 'loop': False})
    for col, (name, label, kind) in enumerate(FX_STATES):
        indices = list(range(224 + col * 4, 224 + col * 4 + 4))
        for n, index in enumerate(indices):
            sheet.alpha_composite(draw_fx(kind, n),
                                  ((index % COLUMNS) * CELL, (index // COLUMNS) * CELL))
        clips.append({'name': name, 'label': label, 'kind': 'fx', 'motif': kind,
                      'row': (indices[0] // COLUMNS) + 1, 'start': indices[0], 'frames': indices,
                      'fps': 10, 'loop': True})
    return clips


def build_manifest(clips):
    return {
        'version': 1,
        'name': 'Sprite Puffle Master Sprite Sheet',
        'description': '16 x 16 grid of 64 px cells. One base body shared by all eleven breeds; breed colour comes from the palette file and breed FX from fxOverrides.',
        'image': ART.relative_to(ROOT).as_posix(),
        'paletteFile': PALETTES.relative_to(ROOT).as_posix(),
        'cell': {'width': CELL, 'height': CELL},
        'columns': COLUMNS,
        'rows': ROWS,
        'slots': COLUMNS * ROWS,
        'size': {'width': SHEET_SIZE, 'height': SHEET_SIZE},
        'background': 'transparent',
        'layers': {
            'body': {'row': 1, 'slots': [1, 192]},
            'tail': {'row': 13, 'slots': [193, 208]},
            'eyes': {'row': 14, 'slots': [209, 216]},
            'mouth': {'row': 14, 'slots': [217, 224]},
            'fx': {'rows': [15, 16], 'slots': [225, 256]},
        },
        'clips': {entry['name']: {**entry, 'slots': [i + 1 for i in entry['frames']]} for entry in clips},
        'fxOverrides': FX_OVERRIDES,
    }


def validate(sheet, clips):
    assert sheet.size == (SHEET_SIZE, SHEET_SIZE), sheet.size
    assert len(clips) == 75, len(clips)
    used = []
    for entry in clips:
        assert 1 <= entry['row'] <= ROWS
        for index in entry['frames']:
            assert 0 <= index < COLUMNS * ROWS, (entry['name'], index)
            used.append(index)
    assert sorted(used) == list(range(COLUMNS * ROWS)), (len(used), len(set(used)))
    for name, palette in BREED_PALETTES.items():
        for key in ('body', 'secondary', 'belly', 'iris', 'eyeShadow', 'accent', 'accentLight'):
            assert palette.get(key), (name, key)
        assert palette['tier'] in {'common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'divine'}
    assert len(FX_OVERRIDES) == len(BREED_PALETTES)


def main():
    sheet = Image.new('RGBA', (SHEET_SIZE, SHEET_SIZE), (0, 0, 0, 0))
    clips = []
    for row, row_clips in enumerate(BODY_ROWS):
        assert sum(len(entry['frames']) for entry in row_clips) == COLUMNS, (row, row_clips)
        col = 0
        for entry in row_clips:
            indices = list(range(row * COLUMNS + col, row * COLUMNS + col + len(entry['frames'])))
            for index, spec in zip(indices, entry['frames']):
                frame = render_body_frame(spec)
                sheet.alpha_composite(frame, ((index % COLUMNS) * CELL, (index // COLUMNS) * CELL))
            clips.append({
                'name': entry['name'], 'label': entry['label'], 'kind': 'body',
                'row': row + 1, 'start': indices[0], 'frames': indices,
                'fps': entry['fps'], 'loop': entry['loop'],
            })
            col += len(entry['frames'])
        assert col == COLUMNS, (row, col)
    clips.extend(build_layer_rows(sheet))
    validate(sheet, clips)
    sheet.save(ART)

    PALETTES.write_text(json.dumps({
        'version': 1,
        'note': 'Palette files for the shared puffle master sheet. Paint or tint the base atlas with these exact colours; no per-breed sheet is needed.',
        'palettes': BREED_PALETTES,
    }, indent=2) + '\n', encoding='utf-8')
    MANIFEST.write_text(json.dumps(build_manifest(clips), indent=2) + '\n', encoding='utf-8')

    preview = Image.new('RGBA', (SHEET_SIZE, SHEET_SIZE), (26, 23, 44, 255))
    preview.alpha_composite(sheet)
    preview.save(PREVIEW)
    print(f'wrote {ART.relative_to(ROOT)} {sheet.size[0]}x{sheet.size[1]}')
    print(f'clips {len(clips)} · slots {COLUMNS * ROWS} · palettes {len(BREED_PALETTES)}')
    print(f'wrote {MANIFEST.relative_to(ROOT)} and {PALETTES.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
