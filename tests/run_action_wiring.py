#!/usr/bin/env python
"""Release-gate wiring check: the game only defines actions it can reach.

A feature can ship as a label with no way to use it. The favourite toy and game
sat on the detail sheet for a release doing exactly that, and nothing in the
gate noticed. This reads the ``Actions`` object out of ``src/state.js`` and
counts references in ``src`` and ``tests``; an action nothing calls fails unless
it is listed in ``tests/action-wiring-baseline.json``, the leftovers that were
already unused when this check was added.

    python tests/run_action_wiring.py
"""

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASELINE = ROOT / "tests" / "action-wiring-baseline.json"
STATE = ROOT / "src" / "state.js"
SHEET = ROOT / "src" / "screens" / "collection.js"


def action_block() -> tuple[str, str]:
    text = STATE.read_text(encoding="utf-8", errors="replace")
    start = text.index("const Actions = {")
    block = text[start:]
    end = block.index("\n};")
    return text, block[:end]


def corpus() -> dict[Path, str]:
    """Everything that could call an action, minus the built bundle."""
    files = [p for p in (ROOT / "src").rglob("*.js") if "boot" not in p.parts or p.name != "core.min.js"]
    files += list((ROOT / "tests").glob("*.test.js"))
    files += list((ROOT / "tests").glob("*.html"))
    files += list((ROOT / "tests").glob("run_*.py"))
    return {path: path.read_text(encoding="utf-8", errors="replace") for path in files}


def main() -> int:
    _, block = action_block()
    names = re.findall(r"^  ([A-Za-z][A-Za-z0-9_]*)\([^)]*\)\s*\{", block, re.M)
    sources = corpus()
    baseline = set()
    if BASELINE.exists():
        baseline = set(json.loads(BASELINE.read_text(encoding="utf-8")).get("unused", []))

    # One pass over the corpus: one scan per action meant 127 sweeps of
    # 7.5 MB and took most of a minute, in every gate run.
    called = set()
    reference = re.compile(r"\b(?:Actions|this)\.([A-Za-z][A-Za-z0-9_]*)")
    for body in sources.values():
        called.update(reference.findall(body))
    wired = [name for name in names if name in called]
    unused = [name for name in names if name not in called]

    new_unused = [name for name in unused if name not in baseline]
    stale = [name for name in baseline if name not in unused]
    missing = [name for name in baseline if name not in names]

    checks = [
        (bool(names), "the Actions object parses", "%d actions" % len(names)),
        (not new_unused, "every Actions method is reachable from UI or tests",
         ", ".join(new_unused) or "%d wired - %d known-unused" % (len(wired), len(unused))),
        (not stale, "the wiring baseline holds only unused actions", ", ".join(stale)),
        (not missing, "baseline entries are real Actions methods", ", ".join(missing)),
        # The comfort work is why this check exists: the action that uses a
        # puffle's favourite toy or game has to stay wired to a sheet button.
        ("playFavourite" in wired, "the favourite toy and game action stays wired", "playFavourite"),
        (all("puffleFetchToy(" in (ROOT / path).read_text(encoding="utf-8", errors="replace")
             for path in ("src/state.js", "src/screens/hollow.js", "src/games-pets-more.js")),
         "both fetch games throw the puffle's own toy", "puffleFetchToy"),
        ("data-comfort-play" in SHEET.read_text(encoding="utf-8", errors="replace"),
         "the sheet keeps the buttons that call it", "data-comfort-play"),
    ]

    for ok, label, detail in checks:
        print(("PASS " if ok else "FAIL ") + label + (" - " + detail if detail else ""))
    failed = [entry for entry in checks if not entry[0]]
    print("\n%d checks | %d passed | %d failed" % (len(checks), len(checks) - len(failed), len(failed)))
    print("OVERALL: " + ("PASS" if not failed else "FAIL"))
    return 0 if not failed else 1


if __name__ == "__main__":
    sys.exit(main())
