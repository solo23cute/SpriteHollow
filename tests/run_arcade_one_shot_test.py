#!/usr/bin/env python3
"""Regression checks for one-shot arcade mini-game rewards and cleanup."""
from pathlib import Path

source = Path("src/games-mobile-classics.js").read_text(encoding="utf-8")

def section(start, end):
    a = source.index(start)
    b = source.index(end, a)
    return source[a:b]

pool = section("function openEightBallGame()", "/* ---------------- 3.")
sling = section("function openSlingshotGame()", "/* ---------------- 4.")
checks = [
    ("Pool game ignores repeated shots after the first", "if (completed) return;" in pool and "completed = true;" in pool),
    ("Pool game disables the cue ball after its shot", "cueBall.style.pointerEvents = 'none';" in pool),
    ("Pool game clears pending reward timers on close", "shell.addCleanup(() => timers.forEach(clearTimeout));" in pool),
    ("Slingshot ignores repeated launches after the first", "if (completed) return;" in sling and "completed = true;" in sling),
    ("Slingshot disables the bird after launch", "bird.style.pointerEvents = 'none';" in sling),
    ("Slingshot clears pending reward timers on close", "shell.addCleanup(() => timers.forEach(clearTimeout));" in sling),
]
failed = 0
for label, ok in checks:
    print(("PASS" if ok else "FAIL") + " " + label)
    failed += not ok
print(f"Arcade one-shot regression: {len(checks)-failed} passed, {failed} failed.")
raise SystemExit(1 if failed else 0)
