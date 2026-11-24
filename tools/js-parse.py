#!/usr/bin/env python3
"""Parse every source and test script before the gate runs a suite.

A JavaScript syntax error does not fail one check. The file never executes, so
every check its suite owns comes back as "did not run" and a one-line typo
looks like a dozen broken guards after a full suite cycle. This preflight parses
each file once and names the file and the error instead.

    python tools/js-parse.py                 # src and tests
    python tools/js-parse.py src/data.js     # just these files

Uses bun or node, whichever is on PATH (FREEBUFF_BUN first, because the Desktop
ships its own). With no JS runtime installed it prints SKIP and exits 0: a
missing runtime is not a defect in the code.

Parsing is ``new Function(source)``: it compiles without running, so nothing in
the file executes. That wraps each file in its own function scope, which is
enough for a syntax error inside a file but not for a name that collides across
two files; the browser catches those when the real scripts load.
"""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Compile-only check: new Function parses and discards, so no test or source
# side effect runs during a preflight.
SCRIPT = """
const fs = require('fs');
const files = (process.env.SH_PARSE_FILES || '').split('\\n').filter(Boolean);
let bad = 0;
for (const file of files) {
  try {
    new Function(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    bad += 1;
    console.log('FAIL ' + file + ' - ' + ((err && err.message) || String(err)));
  }
}
if (!bad) console.log('PASS ' + files.length + ' scripts parse');
process.exit(bad ? 1 : 0);
"""


def scripts() -> list[Path]:
    found = sorted((ROOT / "src").rglob("*.js")) + sorted((ROOT / "tests").glob("*.js"))
    return [path for path in found if path.is_file()]


def runtime() -> str | None:
    env = os.environ.get("FREEBUFF_BUN")
    if env and Path(env).is_file():
        return env
    for name in ("bun", "node"):
        found = shutil.which(name)
        if found:
            return found
    return None


def main(argv: list[str]) -> int:
    files = [Path(arg).resolve() for arg in argv] or scripts()
    if not files:
        print("SKIP no scripts found to parse")
        return 0
    binary = runtime()
    if not binary:
        print("SKIP no bun or node on PATH, so JS syntax cannot be checked without a browser")
        return 0
    env = dict(os.environ)
    # Newline-joined relative paths: a Windows command line has no room for
    # hundreds of arguments, and the relative form keeps the report short.
    env["SH_PARSE_FILES"] = "\n".join(
        path.relative_to(ROOT).as_posix() if path.is_relative_to(ROOT) else str(path)
        for path in files
    )
    proc = subprocess.run(
        [binary, "-e", SCRIPT],
        cwd=str(ROOT), env=env, capture_output=True, text=True,
        encoding="utf-8", errors="replace",
    )
    output = ((proc.stdout or "") + (proc.stderr or "")).strip()
    if output:
        print(output)
    if proc.returncode != 0 and not output:
        print("FAIL the parser exited %d without naming a file" % proc.returncode)
    return proc.returncode


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
