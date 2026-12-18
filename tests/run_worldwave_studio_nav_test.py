#!/usr/bin/env python3
"""Guard the World Habitats guide's Studio navigation action."""
from pathlib import Path
import hashlib
import json
ROOT = Path(__file__).resolve().parents[1]
source = (ROOT / "src/wiki-expansion2.js").read_text(encoding="utf-8")
bundle = (ROOT / "src/boot/route-codex.min.js").read_text(encoding="utf-8")
index = (ROOT / "index.html").read_text(encoding="utf-8")
manifest = json.loads((ROOT / "tools/boot-bundle.json").read_text(encoding="utf-8"))
checks = [
 ("source guide opens Studio overlay", "close(); App.openStudio();" in source and "App.go('studio')" not in source),
 ("packaged codex route opens Studio overlay", "close();App.openStudio();" in bundle and "App.go('studio')" not in bundle),
]
digest = hashlib.sha256((ROOT / "src/boot/route-codex.min.js").read_bytes()).hexdigest()
checks.extend([
 ("codex bundle manifest hash matches", manifest["bundles"]["codex"]["sha256"] == digest),
 ("index cache key matches codex bundle", f"route-codex.min.js?v={digest[:10]}" in index),
])
for name,ok in checks: print(("PASS " if ok else "FAIL ")+name)
print(f"OVERALL: {'PASS' if all(ok for _,ok in checks) else 'FAIL'}")
raise SystemExit(0 if all(ok for _,ok in checks) else 1)
