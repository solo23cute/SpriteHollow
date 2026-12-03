#!/usr/bin/env python
"""Audit every sprite field the game writes against the save normalizer.

``normalizeSprite()`` in ``src/state.js`` is an explicit whitelist: it builds a
fresh object, so a field it does not name is silently dropped on the next load.
That is exactly how the Sprite Puffle Universe lost its collection progress, the
sickness clock lost its exposure and cooldowns, and the hatch notice repeated
after every reload. This walks the source for writes such as ``s.foo = …`` on a
sprite-shaped variable and reports any that the whitelist does not keep.

A field that is genuinely transient (a running animation, a 5-second cooldown)
belongs in TRANSIENT with its reason. Anything else that shows up here is data
loss for the player.

    python tools/sprite-field-audit.py
    python tools/sprite-field-audit.py --check   # exit 1 on an unexplained field
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STATE = ROOT / "src" / "state.js"
SRC = ROOT / "src"

# Variables that hold a sprite in this codebase. `s` and `sprite` carry most of
# the writes; the rest name the same object at a call site.
SPRITE_VARS = r"(?:s|sprite|sp|hatchling|puff|pet)"
WRITE = re.compile(rf"\b{SPRITE_VARS}\.([A-Za-z_$][\w$]*)\s*(?:=(?!=)|\+=|-=|\+\+|--)")

# Reasons a written field is allowed to be missing from the whitelist.
TRANSIENT = {
    "careAnim": "the care animation currently playing, rebuilt on the next paint",
    "careAnimUntil": "when that animation ends, recomputed from its own run",
    "lastRub": "a five-second petting cooldown; a reload may hand it back",
}

# Things the scan cannot tell apart from a sprite write.
NOT_A_SPRITE = {
    "garment": "a wardrobe slot property on a patch, not a sprite field",
    "type": "a local loop variable in a game file, not a sprite",
}


def whitelist() -> set[str]:
    """The keys ``normalizeSprite`` keeps, including shorthand properties."""
    text = STATE.read_text(encoding="utf-8")
    start = text.index("function normalizeSprite(raw)")
    end = text.index("\n  };", start)
    block = text[start:end]
    keys = set(re.findall(r"^\s{4}([A-Za-z_$][\w$]*)\s*:", block, re.M))
    keys |= set(re.findall(r"^\s{4}([A-Za-z_$][\w$]*),\s*$", block, re.M))
    return keys


def written() -> dict[str, set[str]]:
    fields: dict[str, set[str]] = {}
    for path in SRC.rglob("*.js"):
        if path.parts[1] == "boot":
            continue
        for match in WRITE.finditer(path.read_text(encoding="utf-8", errors="ignore")):
            fields.setdefault(match.group(1), set()).add(path.name)
    return fields


def audit() -> list[tuple[str, str, str]]:
    kept = whitelist()
    offenders = []
    for name, files in sorted(written().items()):
        if name in kept or name in TRANSIENT or name in NOT_A_SPRITE:
            continue
        offenders.append((name, ", ".join(sorted(files)), "written but never kept"))
    return offenders


def main(argv: list[str]) -> int:
    check = "--check" in argv
    offenders = audit()
    for name, files, reason in offenders:
        print(f"{name}: {reason} — {files}")
    if not offenders:
        print(f"sprite fields: every written field is kept by the save normalizer "
              f"({len(whitelist())} kept, {len(TRANSIENT)} declared transient)")
        return 0
    if check:
        print("\nA field written on a sprite is dropped by normalizeSprite, so it "
              "vanishes on reload.")
        print("Persist it in src/state.js, or declare it transient here with a reason.")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
