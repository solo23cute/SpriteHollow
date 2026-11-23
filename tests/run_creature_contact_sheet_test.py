#!/usr/bin/env python3
"""Contact-sheet tool gate.

The sheet is the only view of every coat and family style a person can actually
judge, so the parts they rely on are pinned here: which backdrop a sheet is drawn
on, what each sheet is called, and the contrast numbers written beside the
colours. These are the tool's pure functions, so there is no Chrome and no render.
"""

import importlib.util
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOOL = ROOT / "tools" / "creature-contact-sheet.py"

# The body colour the docstring and SURFACES comment quote numbers for.
WHITE_GHOST_BODY = "#F4F7FF"
# The ladder those comments state, in the order SURFACES lists it.
DOCUMENTED = {"cream": 1.01, "stone": 1.79, "grey": 3.69, "card": 13.87}


def load_tool():
    spec = importlib.util.spec_from_file_location("creature_contact_sheet", TOOL)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def luminance(hex_value):
    channels = [int(hex_value.lstrip("#")[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    linear = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in channels]
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]


def contrast(a, b):
    high, low = sorted((luminance(a), luminance(b)), reverse=True)
    return (high + 0.05) / (low + 0.05)


def main():
    tool = load_tool()
    checks = []

    def add(name, ok, detail=""):
        checks.append((name, bool(ok), str(detail)))

    ladder = {
        name: round(contrast(WHITE_GHOST_BODY, hex_value), 2)
        for name, hex_value in tool.SURFACES.items()
        if name in DOCUMENTED
    }
    add("the documented backdrop ladder is accurate",
        ladder == DOCUMENTED,
        " ".join(f"{name} {ladder.get(name, '?')}" for name in DOCUMENTED))

    add("the audit threshold is the one the docs quote", tool.WEAK_BODY == 1.25,
        f"WEAK_BODY {tool.WEAK_BODY}")

    named = tool.resolve_backdrops("cream,stone,grey,card")
    add("every named backdrop resolves to its own colour",
        [entry["name"] for entry in named] == ["cream", "stone", "grey", "card"]
        and len({entry["surface"] for entry in named}) == 4,
        " ".join(entry["surface"] for entry in named))

    hexed = tool.resolve_backdrops("#808080")
    add("a hex backdrop keeps its label and loses the hash in a file name",
        hexed[0]["name"] == "#808080"
        and tool.sheet_path(Path("sheet.png"), hexed[0]["name"]).name == "sheet-808080.png",
        tool.sheet_path(Path("sheet.png"), hexed[0]["name"]).name)

    try:
        tool.resolve_backdrops("purple")
        bad = "accepted"
    except SystemExit as exit_error:
        bad = str(exit_error.code)
    add("an unknown backdrop fails and names the choices",
        "purple" in bad and "stone" in bad, bad)

    one = tool.sheet_path(Path("sheet.png"))
    tagged = tool.sheet_path(Path("sheet.png"), "card")
    staged = tool.sheet_path(Path("sheet.png"), "card", "sensei")
    add("one sheet keeps the plain name, several take their backdrop and stage",
        (one.name, tagged.name, staged.name) == ("sheet.png", "sheet-card.png", "sheet-card-sensei.png"),
        f"{one.name} {tagged.name} {staged.name}")

    base = {"mode": "coats", "stage": "juvenile", "cell": 156, "sizes": [], "only": [], "expr": "idle", "moods": [], "frame": False}
    grey = tool.baseline_path(dict(base, surface=tool.SURFACES["grey"]))
    hexed_base = tool.baseline_path(dict(base, surface="#808080"))
    stone = tool.baseline_path(dict(base, surface=tool.SURFACES["stone"]))
    add("a baseline is named for its backdrop and shared by its hex",
        "grey" in grey.name and grey == hexed_base and grey != stone,
        f"{grey.name} / {stone.name}")

    failed = [name for name, ok, _ in checks if not ok]
    for name, ok, detail in checks:
        print(f"{'PASS' if ok else 'FAIL'} {name}" + (f" - {detail}" if detail else ""))
    print(f"OVERALL: {'FAIL' if failed else 'PASS'}")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
