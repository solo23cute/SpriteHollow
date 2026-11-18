"""Build the Void Crystal dark-mode icon sheet for Sprite Hollow.

Outputs assets/void-crystal/void-crystal-icons.svg (64 icons on an 8x8 grid,
transparent background) and a preview page that renders it on the dark app
background with a legend.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "void-crystal"
OUT.mkdir(parents=True, exist_ok=True)

BG = "#0B1020"
SURFACE = "#151B31"
CRYSTAL = "#7C5CFF"
GLOW = "#5CE1E6"
GOLD = "#FFD166"
VOID = "#24123A"
TEXT = "#F8FAFF"
OK = "#5BF2A5"
DANGER = "#FF6B8A"
SILVER = "#C9D4E8"
BLUE = "#4FA8FF"

RARITY = {
    "common": SILVER,
    "uncommon": OK,
    "rare": BLUE,
    "epic": CRYSTAL,
    "legendary": GOLD,
    "mythic": DANGER,
    "celestial": "url(#gRainbow)",
    "hollowborn": VOID,
}

items = []  # (id, label, body)


def add(id_, label, body):
    items.append((id_, label, body.strip()))


def gem(cx, cy, r, fill, stroke=None, sw=0):
    s = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
    return (f'<path d="M{cx} {cy - r} L{cx + r} {cy} L{cx} {cy + r} L{cx - r} {cy} Z" '
            f'fill="{fill}"{s}/>')


# ---------------------------------------------------------------- UI (18)
add("ui-home", "Home crystal cottage", f"""
<path d="M32 12 L56 32 H8 Z" fill="url(#gCrystal)"/>
<rect x="14" y="32" width="36" height="22" rx="5" fill="{SURFACE}" stroke="{GLOW}" stroke-width="2"/>
<rect x="27" y="40" width="10" height="14" rx="5" fill="url(#gCyan)"/>
{gem(32, 6, 6, GOLD, TEXT, 0.6)}
""")

add("ui-codex", "SpriteDex magical book", f"""
<path d="M32 16C24 10 12 10 8 13v31c4-3 16-3 24 3z" fill="{SURFACE}" stroke="{GLOW}" stroke-width="2"/>
<path d="M32 16c8-6 20-6 24-3v31c-4-3-16-3-24 3z" fill="{SURFACE}" stroke="{GLOW}" stroke-width="2"/>
<path d="M14 24h10M14 31h10M40 24h10M40 31h10" stroke="{TEXT}" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>
{gem(32, 9, 5, "url(#gCrystal)", TEXT, 0.5)}
""")

add("ui-adventure", "Adventure sword and staff", f"""
<g stroke-linecap="round">
<path d="M18 50 L44 18" stroke="{GLOW}" stroke-width="4"/>
<path d="M26 54 L48 26" stroke="url(#gCrystal)" stroke-width="4"/>
<path d="M38 18 L48 8" stroke="{TEXT}" stroke-width="3" stroke-opacity=".8"/>
<path d="M20 42 L28 50" stroke="{GOLD}" stroke-width="3"/>
</g>
{gem(48, 10, 5, GLOW)}
{gem(20, 52, 4, GOLD)}
""")

add("ui-evolution", "Evolution spiral", f"""
<path d="M32 10a22 22 0 1 1-21 28" fill="none" stroke="url(#gCrystal)" stroke-width="4" stroke-linecap="round"/>
<path d="M32 18a14 14 0 1 1-13 18" fill="none" stroke="{GLOW}" stroke-width="3.2" stroke-linecap="round"/>
<path d="M32 26a6 6 0 1 1-5 8" fill="none" stroke="{GOLD}" stroke-width="2.6" stroke-linecap="round"/>
{gem(36, 54, 5, GOLD)}
""")

add("ui-habitat", "Habitat crystal island", f"""
<path d="M14 42 32 58 50 42Z" fill="url(#gVoid)" stroke="{GLOW}" stroke-width="2.4"/>
<ellipse cx="32" cy="42" rx="26" ry="8" fill="{SURFACE}" stroke="{GLOW}" stroke-width="2.6"/>
<path d="M32 4 43 28 32 38 21 28Z" fill="url(#gCrystal)" stroke="{TEXT}" stroke-width="1.8" stroke-opacity=".85"/>
<path d="M11 22 16 40 6 40Z" fill="{GLOW}"/>
<path d="M53 24 58 40 48 40Z" fill="{CRYSTAL}"/>
""")

add("ui-shop", "Shop treasure chest", f"""
<path d="M8 30c0-9 10-14 24-14s24 5 24 14" fill="{VOID}" stroke="{GOLD}" stroke-width="2.4"/>
<rect x="8" y="30" width="48" height="22" rx="5" fill="{SURFACE}" stroke="{GOLD}" stroke-width="2.4"/>
<rect x="27" y="32" width="10" height="12" rx="3" fill="{GOLD}"/>
<path d="M8 39h18M38 39h18" stroke="{GOLD}" stroke-opacity=".6" stroke-width="2"/>
""")

add("ui-inventory", "Inventory backpack", f"""
<rect x="14" y="22" width="36" height="30" rx="9" fill="{SURFACE}" stroke="{GLOW}" stroke-width="2.2"/>
<path d="M24 22v-4a8 8 0 0 1 16 0v4" fill="none" stroke="{GLOW}" stroke-width="2.2"/>
<rect x="22" y="34" width="20" height="12" rx="4" fill="url(#gCrystal)" opacity=".85"/>
<circle cx="32" cy="40" r="2" fill="{TEXT}"/>
""")

add("ui-quests", "Quests scroll", f"""
<path d="M17 12h26a7 7 0 0 1 7 7v33a7 7 0 0 1-7 7H17z" fill="{SURFACE}" stroke="{GOLD}" stroke-width="2.2"/>
<path d="M17 12a6 6 0 0 0 0 12h5M17 52a6 6 0 0 1 0-12h5" fill="none" stroke="{GOLD}" stroke-width="2.2"/>
<path d="M26 26h16M26 33h16M26 40h10" stroke="{TEXT}" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>
""")

add("ui-mail", "Mail crystal envelope", f"""
<rect x="7" y="17" width="50" height="30" rx="6" fill="{SURFACE}" stroke="{GLOW}" stroke-width="2.2"/>
<path d="M8 23 32 39 56 23" fill="none" stroke="url(#gCyan)" stroke-width="3" stroke-linejoin="round"/>
<circle cx="32" cy="40" r="6" fill="url(#gCrystal)"/>
""")

add("ui-friends", "Friends sprite group", f"""
<circle cx="32" cy="22" r="9" fill="url(#gCrystal)"/>
<circle cx="15" cy="34" r="6.5" fill="{GLOW}"/>
<circle cx="49" cy="34" r="6.5" fill="{CRYSTAL}"/>
<path d="M22 54c0-6 4-10 10-10s10 4 10 10z" fill="url(#gCyan)" opacity=".85"/>
<path d="M6 52c0-5 3-8 9-8M58 52c0-5-3-8-9-8" fill="none" stroke="{TEXT}" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/>
""")

add("ui-settings", "Settings crystal gear", f"""
<g fill="{SURFACE}" stroke="{GLOW}" stroke-width="2">
{''.join(f'<rect x="29" y="4" width="6" height="12" rx="2" transform="rotate({a} 32 32)"/>' for a in range(0, 360, 45))}
<circle cx="32" cy="32" r="17" fill="{SURFACE}" stroke="{GLOW}" stroke-width="2"/>
</g>
{gem(32, 32, 7, "url(#gCrystal)", TEXT, 0.6)}
""")

add("ui-events", "Events glowing calendar", f"""
<rect x="7" y="14" width="50" height="40" rx="7" fill="{SURFACE}" stroke="{GLOW}" stroke-width="2.2"/>
<path d="M7 27h50" stroke="{GLOW}" stroke-width="2"/>
<rect x="17" y="8" width="5" height="12" rx="2.5" fill="{CRYSTAL}"/>
<rect x="42" y="8" width="5" height="12" rx="2.5" fill="{CRYSTAL}"/>
<path d="M32 33l3.4 7 7.6 1-5.5 5.4 1.3 7.6L32 50.6 25.2 54l1.3-7.6L21 41l7.6-1z" fill="{GOLD}"/>
""")

add("ui-achievements", "Achievements crown", f"""
<path d="M9 44 13 18l11 11 8-15 8 15 11-11 4 26z" fill="url(#gGold)" stroke="{GOLD}" stroke-width="2"/>
<rect x="9" y="44" width="46" height="8" rx="4" fill="{GOLD}"/>
<circle cx="20" cy="30" r="2.6" fill="{DANGER}"/>
<circle cx="32" cy="24" r="2.6" fill="{GLOW}"/>
<circle cx="44" cy="30" r="2.6" fill="{OK}"/>
""")

add("ui-leaderboard", "Leaderboard trophy", f"""
<path d="M20 10h24v12a12 12 0 0 1-24 0z" fill="url(#gGold)"/>
<path d="M20 15h-6a9 9 0 0 0 9 9M44 15h6a9 9 0 0 1-9 9" fill="none" stroke="{GOLD}" stroke-width="2.2"/>
<rect x="28" y="33" width="8" height="11" rx="2" fill="{GOLD}"/>
<rect x="19" y="44" width="26" height="7" rx="3" fill="url(#gCrystal)"/>
<path d="M32 12l1.6 3.4 3.4.4-2.5 2.4.7 3.4-3.2-1.8-3.2 1.8.7-3.4-2.5-2.4 3.4-.4z" fill="{TEXT}" opacity=".9"/>
""")

add("ui-battle", "Battle crossed weapons", f"""
<g stroke-linecap="round">
<path d="M14 50 46 16" stroke="{GLOW}" stroke-width="5"/>
<path d="M50 50 18 16" stroke="{CRYSTAL}" stroke-width="5"/>
<path d="M38 14 48 8 46 20Z" fill="{TEXT}" opacity=".85"/>
<path d="M26 14 16 8 18 20Z" fill="{TEXT}" opacity=".85"/>
</g>
{gem(32, 38, 6, DANGER, TEXT, 0.7)}
""")

add("ui-breeding", "Breeding magical egg", f"""
<ellipse cx="32" cy="34" rx="18" ry="22" fill="url(#gCrystal)"/>
<path d="M20 32l8 5-6 5 11 4-5 8" fill="none" stroke="{TEXT}" stroke-opacity=".9" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M32 8c3 4 3 8 0 12-3-4-3-8 0-12z" fill="{GLOW}"/>
<circle cx="44" cy="22" r="2.4" fill="{GLOW}"/>
<circle cx="20" cy="20" r="1.8" fill="{GOLD}"/>
""")

add("ui-summon", "Summon wishing tree", f"""
<rect x="28" y="36" width="8" height="18" rx="3" fill="{VOID}" stroke="{CRYSTAL}" stroke-width="1.6"/>
<circle cx="32" cy="26" r="14" fill="url(#gCrystal)" opacity=".9"/>
<circle cx="20" cy="30" r="8" fill="{CRYSTAL}" opacity=".75"/>
<circle cx="44" cy="30" r="8" fill="{GLOW}" opacity=".65"/>
<path d="M32 6l2.6 6 6 1.2-4.4 4.4 1 6-5.2-3-5.2 3 1-6L23.4 13l6-1.2z" fill="{GOLD}"/>
""")

add("ui-profile", "Profile crystal portrait", f"""
<rect x="9" y="9" width="46" height="46" rx="12" fill="{SURFACE}" stroke="{GLOW}" stroke-width="2.2"/>
<circle cx="32" cy="27" r="8.5" fill="url(#gCrystal)"/>
<path d="M18 48c2-8 8-12 14-12s12 4 14 12z" fill="url(#gCyan)" opacity=".85"/>
""")

# ---------------------------------------------------------- currency (6)
add("cur-spirit", "Spirit crystal", f"""
<ellipse cx="28" cy="48" rx="20" ry="5" fill="{GLOW}" opacity=".22"/>
<path d="M22 46 26 16 34 46Z" fill="url(#gCrystal)" stroke="{GLOW}" stroke-width="1.8"/>
<path d="M32 48 36 24 44 48Z" fill="{GLOW}" opacity=".85"/>
<path d="M12 46 16 26 22 46Z" fill="{CRYSTAL}" opacity=".8"/>
<rect x="10" y="46" width="36" height="4" rx="2" fill="{TEXT}" opacity=".25"/>
{gem(34, 12, 3.4, GOLD)}
""")

add("cur-spore", "Dream spore", f"""
<path d="M10 32a22 22 0 0 1 44 0z" fill="url(#gCrystal)"/>
<rect x="26" y="32" width="12" height="20" rx="5" fill="{SURFACE}" stroke="{GLOW}" stroke-width="1.8"/>
<circle cx="24" cy="24" r="3.4" fill="{GLOW}"/>
<circle cx="38" cy="20" r="2.6" fill="{GLOW}"/>
<circle cx="32" cy="28" r="2.2" fill="{TEXT}" opacity=".8"/>
<circle cx="12" cy="12" r="2" fill="{GOLD}"/>
<circle cx="52" cy="10" r="1.6" fill="{GOLD}"/>
""")

add("cur-seed", "Celestial seed", f"""
<path d="M30 58C18 58 12 48 12 38 12 27 22 17 30 9c8 8 18 18 18 29 0 10-6 20-18 20z" fill="url(#gGold)" stroke="{TEXT}" stroke-width="1.8" stroke-opacity=".6"/>
<path d="M30 14V4" stroke="{OK}" stroke-width="4.5" stroke-linecap="round"/>
<path d="M30 9C22 9 17 5 17 0c7 0 11 4 13 9z" fill="{OK}"/>
<path d="M23 38c0-6 3-10 7-13" stroke="{TEXT}" stroke-opacity=".38" stroke-width="3" stroke-linecap="round"/>
{gem(49, 27, 5, GLOW, TEXT, 1)}
""")

add("cur-coins", "Gold coins", f"""
<ellipse cx="32" cy="44" rx="20" ry="8" fill="{GOLD}" opacity=".55"/>
<ellipse cx="32" cy="36" rx="20" ry="8" fill="url(#gGold)" stroke="{GOLD}" stroke-width="1.6"/>
<ellipse cx="32" cy="27" rx="20" ry="8" fill="url(#gGold)" stroke="{GOLD}" stroke-width="1.6"/>
<ellipse cx="32" cy="18" rx="20" ry="8" fill="url(#gGold)" stroke="{TEXT}" stroke-opacity=".5" stroke-width="1.2"/>
{gem(32, 18, 4, VOID, GOLD, 0.8)}
""")

add("cur-moon", "Moon gems", f"""
<circle cx="30" cy="30" r="22" fill="url(#gCyan)" opacity=".16"/>
<path d="M40 8a22 22 0 1 0 0 44 18 18 0 0 1 0-44z" fill="url(#gCyan)" stroke="{TEXT}" stroke-width="1.4" stroke-opacity=".7"/>
<path d="M36 26l4 5-4 5-4-5z" fill="{BG}" opacity=".9"/>
{gem(48, 44, 7, "url(#gCrystal)", TEXT, 1)}
{gem(19, 13, 4.5, GOLD)}
""")

add("cur-shard", "Void shards", f"""
<path d="M14 54 21 16 29 54Z" fill="url(#gCrystal)" stroke="{TEXT}" stroke-width="1.8" stroke-opacity=".75"/>
<path d="M27 56 35 22 43 56Z" fill="url(#gCyan)" stroke="{TEXT}" stroke-width="1.6" stroke-opacity=".7"/>
<path d="M41 54 47 32 54 54Z" fill="{GLOW}" stroke="{TEXT}" stroke-width="1.6" stroke-opacity=".8"/>
<rect x="10" y="54" width="46" height="4" rx="2" fill="{GLOW}" opacity=".45"/>
{gem(50, 12, 4.5, GLOW)}
""")

# ------------------------------------------------------------ rarity (8)
for key, color in RARITY.items():
    ring = TEXT if key != "hollowborn" else GLOW
    add(f"rar-{key}", f"Rarity badge - {key}", f"""
<path d="M32 5 55 13v17c0 15-10 24-23 29C19 54 9 45 9 30V13z" fill="{color}" stroke="{ring}" stroke-width="1.6" stroke-opacity=".8"/>
<path d="M32 13 49 19v11c0 11-7 18-17 22-10-4-17-11-17-22V19z" fill="{BG}" opacity=".55"/>
{gem(32, 30, 7, color, TEXT, 1)}
""")

# ----------------------------------------------------------- buttons (12)
BUTTONS = [
    ("btn-play", "Play", "url(#gCrystal)", GLOW),
    ("btn-claim", "Claim", "url(#gGold)", GOLD),
    ("btn-collect", "Collect all", "url(#gCrystal)", GLOW),
    ("btn-summon", "Summon", "url(#gVoid)", CRYSTAL),
    ("btn-evolve", "Evolve", "url(#gCyan)", GLOW),
    ("btn-feed", "Feed", "url(#gGold)", GOLD),
    ("btn-shop", "Shop now", "url(#gCrystal)", GLOW),
    ("btn-equip", "Equip", "url(#gCyan)", GLOW),
    ("btn-upgrade", "Upgrade", "url(#gGold)", GOLD),
    ("btn-continue", "Continue", "url(#gCrystal)", GLOW),
    ("btn-back", "Back", "url(#gVoid)", CRYSTAL),
    ("btn-close", "Close", "url(#gVoid)", DANGER),
]
for bid, label, fill, rim in BUTTONS:
    size = 13 if len(label) <= 6 else 11
    add(bid, f"Button - {label}", f"""
<rect x="4" y="19" width="56" height="26" rx="13" fill="{fill}" stroke="{rim}" stroke-width="1.6"/>
<rect x="8" y="23" width="48" height="8" rx="4" fill="{TEXT}" opacity=".12"/>
<text x="32" y="33" font-family="Trebuchet MS, Verdana, sans-serif" font-size="{size}" font-weight="800" fill="{TEXT}" text-anchor="middle">{label}</text>
""")

# ------------------------------------------------------- hollowborn (8)
add("hb-crown", "Hollowborn void crown", f"""
<path d="M10 46 14 20l10 10 8-14 8 14 10-10 4 26z" fill="{VOID}" stroke="{GLOW}" stroke-width="2"/>
<path d="M22 44 26 28M32 44V26M42 44 38 28" stroke="{GLOW}" stroke-opacity=".85" stroke-width="1.6"/>
<rect x="10" y="46" width="44" height="7" rx="3.5" fill="{VOID}" stroke="{CRYSTAL}" stroke-width="1.6"/>
{gem(32, 22, 3, GLOW)}
""")

add("hb-portal", "Abyss portal", f"""
<ellipse cx="32" cy="32" rx="12" ry="24" fill="{BG}" stroke="{CRYSTAL}" stroke-width="2"/>
<ellipse cx="32" cy="32" rx="7" ry="17" fill="{VOID}" stroke="{GLOW}" stroke-width="1.6"/>
<ellipse cx="32" cy="32" rx="3" ry="9" fill="{GLOW}" opacity=".85"/>
<path d="M8 32c4-8 8-12 12-14M56 32c-4 8-8 12-12 14" fill="none" stroke="{CRYSTAL}" stroke-opacity=".6" stroke-width="1.6"/>
""")

add("hb-key", "Hollow key", f"""
<circle cx="32" cy="18" r="10" fill="none" stroke="{GLOW}" stroke-width="3.2"/>
<circle cx="32" cy="18" r="4" fill="{VOID}" stroke="{CRYSTAL}" stroke-width="1.6"/>
<path d="M32 28v24M32 44h10M32 37h8" stroke="{GLOW}" stroke-width="3.2" stroke-linecap="round"/>
""")

add("hb-relic", "Forgotten relic", f"""
<path d="M32 8 52 24 44 52H20L12 24Z" fill="url(#gVoid)" stroke="{GLOW}" stroke-width="2.2"/>
<path d="M32 16v26M22 26l20 16M42 26 22 42" stroke="{TEXT}" stroke-opacity=".6" stroke-width="1.8"/>
{gem(32, 33, 6, GLOW, TEXT, 0.8)}
""")

add("hb-eclipse", "Eclipse symbol", f"""
<circle cx="32" cy="32" r="21" fill="url(#gCyan)" opacity=".2"/>
<circle cx="32" cy="32" r="20" fill="{VOID}" stroke="{GLOW}" stroke-width="2.6"/>
<path d="M32 12a20 20 0 0 1 0 40 14 14 0 0 0 0-40z" fill="{BG}" stroke="{CRYSTAL}" stroke-width="1.6"/>
<circle cx="24" cy="26" r="2" fill="{GLOW}"/><circle cx="46" cy="40" r="1.6" fill="{GLOW}"/>
""")

add("hb-eye", "Cosmic eye", f"""
<path d="M6 32c8-11 17-16 26-16s18 5 26 16c-8 11-17 16-26 16S14 43 6 32z" fill="{VOID}" stroke="{GLOW}" stroke-width="2"/>
<circle cx="32" cy="32" r="11" fill="{BG}" stroke="{CRYSTAL}" stroke-width="1.8"/>
<circle cx="32" cy="32" r="6" fill="url(#gCyan)"/>
<circle cx="32" cy="32" r="2.4" fill="{VOID}"/>
<circle cx="29" cy="28" r="1.6" fill="{TEXT}" opacity=".9"/>
""")

add("hb-rune", "Ancient rune", f"""
<rect x="10" y="10" width="44" height="44" rx="10" fill="{VOID}" stroke="{CRYSTAL}" stroke-width="2"/>
<path d="M22 44V20l20 24V20" fill="none" stroke="{GLOW}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M22 32h20" stroke="{GLOW}" stroke-opacity=".55" stroke-width="1.8"/>
""")

add("hb-badge", "Ultimate hollowborn badge", f"""
<path d="M32 4 54 13v17c0 16-10 25-22 30C20 55 10 46 10 30V13z" fill="url(#gVoid)" stroke="{GLOW}" stroke-width="2.4"/>
<path d="M32 13 47 19v11c0 12-7 19-15 23-8-4-15-11-15-23V19z" fill="{BG}" opacity=".5"/>
<path d="M32 20l3.6 7.4 8.4.9-6.2 5.5 1.7 8-7.5-4.4-7.5 4.4 1.7-8-6.2-5.5 8.4-.9z" fill="{GLOW}" opacity=".9"/>
""")

# ------------------------------------------ pack extras (app + states) (5)
add("app-icon", "App icon - royal hollow puff", f"""
<rect x="2" y="2" width="60" height="60" rx="16" fill="{BG}"/>
<rect x="2" y="2" width="60" height="60" rx="16" fill="url(#gVoidGlow)" opacity=".8"/>
<path d="M12 30c-4 6-4 14 2 18M52 30c4 6 4 14-2 18" fill="none" stroke="{GLOW}" stroke-opacity=".8" stroke-width="2.4" stroke-linecap="round"/>
<circle cx="32" cy="38" r="15" fill="{TEXT}"/>
<circle cx="22" cy="26" r="6" fill="{TEXT}"/><circle cx="42" cy="26" r="6" fill="{TEXT}"/>
<circle cx="26" cy="36" r="3" fill="{GLOW}"/><circle cx="38" cy="36" r="3" fill="{GLOW}"/>
<path d="M27 45q5 4 10 0" stroke="{BG}" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M18 20 21 8 27 16 32 6 37 16 43 8 46 20z" fill="url(#gCrystal)" stroke="{GLOW}" stroke-width="1.2"/>
{gem(32, 15, 2.4, GLOW)}
""")

add("app-icon-void", "App icon - hollowborn variant", f"""
<rect x="2" y="2" width="60" height="60" rx="16" fill="{VOID}"/>
<rect x="2" y="2" width="60" height="60" rx="16" fill="url(#gVoidGlow)" opacity=".9"/>
<circle cx="32" cy="36" r="15" fill="#2E1B4A" stroke="{GLOW}" stroke-width="1.6"/>
<circle cx="26" cy="34" r="3" fill="{GLOW}"/><circle cx="38" cy="34" r="3" fill="{GLOW}"/>
<path d="M20 20 24 8 30 16 32 6 34 16 40 8 44 20z" fill="{BG}" stroke="{GLOW}" stroke-width="1.4"/>
<path d="M24 44h16" stroke="{GLOW}" stroke-width="2" stroke-linecap="round"/>
""")

add("logo-crest", "Sprite Hollow crest", f"""
<path d="M32 4 56 14v18c0 16-11 25-24 30C19 57 8 48 8 32V14z" fill="{VOID}" stroke="{GLOW}" stroke-width="2"/>
<path d="M32 14l14 6v10c0 11-7 18-14 21-7-3-14-10-14-21V20z" fill="{BG}" opacity=".6"/>
{gem(32, 30, 9, "url(#gCrystal)", GLOW, 1.2)}
<path d="M18 46h28" stroke="{CRYSTAL}" stroke-opacity=".7" stroke-width="1.6"/>
""")

add("state-locked", "State - locked", f"""
<rect x="12" y="28" width="40" height="28" rx="8" fill="{SURFACE}" stroke="{GLOW}" stroke-width="2"/>
<path d="M22 28v-7a10 10 0 0 1 20 0v7" fill="none" stroke="{GLOW}" stroke-width="3"/>
<circle cx="32" cy="40" r="4" fill="{GLOW}"/>
<rect x="30" y="42" width="4" height="8" rx="2" fill="{GLOW}"/>
""")

add("state-new", "State - new", f"""
<path d="M32 6l5.5 12.5L50 24l-9.5 9 2.6 13.5L32 40l-11.1 6.5L23.5 33 14 24l12.5-5.5z" fill="{GOLD}"/>
<path d="M32 6l5.5 12.5L50 24l-9.5 9 2.6 13.5L32 40z" fill="{TEXT}" opacity=".18"/>
<circle cx="32" cy="26" r="4" fill="{BG}" opacity=".5"/>
""")

add("state-timer", "State - timer", f"""
<circle cx="32" cy="34" r="20" fill="{SURFACE}" stroke="{GLOW}" stroke-width="2.6"/>
<path d="M32 34V22M32 34l9 6" stroke="{GLOW}" stroke-width="3" stroke-linecap="round"/>
<rect x="27" y="6" width="10" height="5" rx="2.5" fill="{GLOW}"/>
<path d="M32 10v4" stroke="{GLOW}" stroke-width="2.4"/>
""")

add("state-energy", "State - energy", f"""
<path d="M36 4 16 36h12l-4 24 20-32H32z" fill="url(#gGold)" stroke="{GOLD}" stroke-width="1.6"/>
<path d="M36 4 16 36h12" fill="{TEXT}" opacity=".18"/>
""")

add("ui-daily", "Daily crystal gift", f"""
<rect x="10" y="28" width="44" height="26" rx="6" fill="{SURFACE}" stroke="{GLOW}" stroke-width="2"/>
<rect x="6" y="20" width="52" height="10" rx="5" fill="url(#gCrystal)"/>
<path d="M32 20v34" stroke="{GLOW}" stroke-width="2"/>
<path d="M32 20c-8 0-12-4-12-8s8-4 12 8c4-12 12-12 12-8s-4 8-12 8z" fill="{GOLD}"/>
""")

add("ui-map", "Realm map crystal compass", f"""
<path d="M32 4 56 16v32L32 60 8 48V16z" fill="{SURFACE}" stroke="{GLOW}" stroke-width="2"/>
<path d="M32 4v56M8 16l48 32M56 16L8 48" stroke="{GLOW}" stroke-opacity=".35" stroke-width="1.4"/>
{gem(32, 30, 8, "url(#gCrystal)", TEXT, 0.8)}
<path d="M32 18v6M32 36v6" stroke="{GOLD}" stroke-width="2"/>
""")

add("ui-vault", "Crystal storage vault", f"""
<rect x="8" y="16" width="48" height="32" rx="8" fill="{SURFACE}" stroke="{CRYSTAL}" stroke-width="2"/>
<circle cx="32" cy="32" r="11" fill="{VOID}" stroke="{GLOW}" stroke-width="2"/>
<path d="M32 22v-6M32 48v-6M20 32h-6M48 32h6" stroke="{GLOW}" stroke-width="1.8"/>
{gem(32, 32, 4, GLOW)}
""")

add("btn-primary", "Button - primary crystal", f"""
<rect x="3" y="17" width="58" height="30" rx="15" fill="url(#gCrystal)" stroke="{GLOW}" stroke-width="1.8"/>
<rect x="7" y="21" width="50" height="10" rx="5" fill="{TEXT}" opacity=".16"/>
{gem(32, 32, 6, TEXT, BG, 1.2)}
""")

add("btn-danger", "Button - danger", f"""
<rect x="4" y="19" width="56" height="26" rx="13" fill="{DANGER}" opacity=".92" stroke="{TEXT}" stroke-width="1.2" stroke-opacity=".45"/>
<rect x="8" y="23" width="48" height="8" rx="4" fill="{TEXT}" opacity=".14"/>
<path d="M26 32h12M32 26v12" stroke="{TEXT}" stroke-width="2.6" stroke-linecap="round"/>
""")

# ----------------------------------------------------------- sheet build
CELL = 128
COLS = 8
ROWS = (len(items) + COLS - 1) // COLS
W, H = COLS * CELL, ROWS * CELL

uses = "\n".join(
    f'  <use href="#{id_}" x="{(i % COLS) * CELL}" y="{(i // COLS) * CELL}" width="{CELL}" height="{CELL}"/>'
    for i, (id_, _, _) in enumerate(items))

symbols = "\n".join(
    f'  <symbol id="{id_}" viewBox="0 0 64 64">{body}</symbol>'
    for id_, _, body in items)

svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
  <title>Sprite Hollow - Void Crystal dark-mode icon sheet</title>
  <desc>{len(items)} icons, {COLS}x{ROWS} grid, transparent background. Palette: background {BG}, surface {SURFACE}, crystal {CRYSTAL}, glow {GLOW}, gold {GOLD}, void {VOID}, text {TEXT}, success {OK}, danger {DANGER}.</desc>
  <defs>
    <linearGradient id="gCrystal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{CRYSTAL}"/><stop offset="1" stop-color="{GLOW}"/>
    </linearGradient>
    <linearGradient id="gCyan" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{GLOW}"/><stop offset="1" stop-color="{TEXT}"/>
    </linearGradient>
    <linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{GOLD}"/><stop offset="1" stop-color="#FF9F43"/>
    </linearGradient>
    <linearGradient id="gVoid" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{CRYSTAL}"/><stop offset="1" stop-color="{VOID}"/>
    </linearGradient>
    <radialGradient id="gVoidGlow" cx="50%" cy="20%" r="80%">
      <stop offset="0" stop-color="{CRYSTAL}" stop-opacity=".55"/><stop offset="1" stop-color="{BG}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gRainbow" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{CRYSTAL}"/><stop offset=".35" stop-color="{GLOW}"/>
      <stop offset=".6" stop-color="{OK}"/><stop offset=".8" stop-color="{GOLD}"/>
      <stop offset="1" stop-color="{DANGER}"/>
    </linearGradient>
{symbols}
  </defs>
{uses}
</svg>
"""
(OUT / "void-crystal-icons.svg").write_text(svg, encoding="utf-8")

legend = "\n".join(
    f'      <li><span>{i + 1:02d}</span> {label}</li>' for i, (_, label, _) in enumerate(items))

preview = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Void Crystal icon sheet</title>
<style>
  :root {{ color-scheme: dark; }}
  body {{ margin: 0; background: {BG}; color: {TEXT}; font: 14px/1.4 Trebuchet MS, Verdana, sans-serif; }}
  main {{ display: flex; gap: 28px; padding: 24px; align-items: flex-start; }}
  .sheet {{ background: {BG}; border: 1px solid #26304f; border-radius: 18px; padding: 12px; }}
  .sheet img {{ display: block; width: {W}px; height: {H}px; }}
  h1 {{ font-size: 16px; margin: 0 0 10px; letter-spacing: .02em; }}
  ol {{ list-style: none; margin: 0; padding: 0; columns: 2; column-gap: 26px; font-size: 12px; }}
  li {{ padding: 2px 0; color: #c8d2ee; }}
  li span {{ color: {GLOW}; font-weight: 700; margin-right: 6px; }}
  .checker {{ background:
      repeating-conic-gradient(#101731 0% 25%, #0d1428 0% 50%) 50% / 32px 32px; }}
</style></head>
<body><main>
  <section class="sheet checker"><img src="void-crystal-icons.svg" alt="Void Crystal icon sheet"></section>
  <section><h1>Void Crystal sheet - {len(items)} icons</h1><ol>
{legend}
  </ol></section>
</main></body></html>
"""
(OUT / "preview.html").write_text(preview, encoding="utf-8")
print(f"wrote {len(items)} icons to {OUT.relative_to(ROOT)}/void-crystal-icons.svg ({W}x{H}, {COLS}x{ROWS})")
