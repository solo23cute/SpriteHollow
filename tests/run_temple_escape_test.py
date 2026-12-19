#!/usr/bin/env python3
"""Regression checks for the Temple Escape mini-game artwork and lifecycle."""
from pathlib import Path

source = Path("src/games-mobile-classics.js").read_text(encoding="utf-8")
start = source.index("function openTempleEscapeGame()")
end = source.index("/* ---------------- 2.", start)
temple = source[start:end]
checks = [
    ("Temple stage uses its own layered temple environment", "radial-gradient(ellipse at 50% 15%" in temple and "border:7px ridge #8a6944" in temple),
    ("Temple hero uses the original SVG adventurer", 'shMobileGameArt("adventurer")' in temple),
    ("Jump and slide controls have accessible labels", "aria-label=\"Jump over a ground obstacle\"" in temple and "aria-label=\"Slide under a high obstacle\"" in temple),
    ("Keyboard supports jump and slide", "ArrowUp" in temple and "ArrowDown" in temple and "window.addEventListener('keydown', onTempleKey)" in temple),
    ("A hit obstacle is removed from the stage immediately", temple.count("obs.el.remove();") >= 3),
    ("Action reset timer is cleared when the game closes", "clearTimeout(actionResetTimer)" in temple),
    ("Keyboard listener is removed when the game closes", "window.removeEventListener('keydown', onTempleKey)" in temple),
    ("Animation frame and remaining obstacle nodes are cleaned up", "cancelAnimationFrame(raf)" in temple and "obstacles.forEach((o) => o.el.remove())" in temple),
]
failed = 0
for label, ok in checks:
    print(("PASS" if ok else "FAIL") + " " + label)
    failed += not ok
print(f"Temple Escape regression: {len(checks)-failed} passed, {failed} failed.")
raise SystemExit(1 if failed else 0)
