#!/usr/bin/env python
"""Headless sprite-loader regression test with a temporary broken definition."""
import json
import sys
from pathlib import Path
from run_page_test import main

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "tests" / "fixtures" / "broken_definition.json"
TARGET = ROOT / "assets" / "sprite_hollow_broken_definition.json"
INDEX = ROOT / "assets" / "sprite_hollow_index.json"
ENTRY = "assets/sprite_hollow_broken_definition.json"

if __name__ == "__main__":
    original_index = INDEX.read_bytes()
    try:
        TARGET.write_bytes(FIXTURE.read_bytes())
        data = json.loads(original_index)
        species = data.setdefault("species", [])
        if ENTRY not in species:
            species.append(ENTRY)
        INDEX.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
        status = main(
            "/tests/sprite-loader-test.html",
            "sprite loader",
            default_timeout=90,
            virtual_time_budget=45000,
        )
    finally:
        INDEX.write_bytes(original_index)
        if TARGET.exists():
            TARGET.unlink()
    sys.exit(status)
