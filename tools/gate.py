#!/usr/bin/env python3
"""Run the browser test gate in one command.

Every ``tests/run_*.py`` boots the real game in headless Chrome, prints
``PASS``/``FAIL`` lines and an ``OVERALL:`` verdict. This runs all of them,
preflights the boot bundle so a suite cannot test stale code, prints one line
per suite with the failing check names, and exits non-zero if anything failed.

A suite that owes an ``OVERALL:`` verdict (the browser suites, plus the
Python-only checks that print one) passes only on ``OVERALL: PASS``. Exit 0
with no ``FAIL`` line is not enough: a browser suite that dies after its first
PASS line exits 0 with partial output and used to be marked green. The purely
Python checks with no verdict still just need exit 0, no ``FAIL``, and a PASS.

    python tools/gate.py                    # every suite
    python tools/gate.py --list             # suite names only
    python tools/gate.py --only cp,save     # substring match on the name
    python tools/gate.py --jobs 4           # four suites at a time
    python tools/gate.py --timeout 900      # seconds per suite

The bundle preflight matters: ``tests`` load ``src/boot/core.min.js``, so a
stale bundle means every suite is grading yesterday's code and passing.
"""

from __future__ import annotations

import argparse
import ast
import json
import os
import re
import shutil
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TESTS = ROOT / "tests"
BUNDLER = ROOT / "tools" / "boot-bundle.py"
JS_PARSE = ROOT / "tools" / "js-parse.py"
CHROME_CANDIDATES = (
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
)


def suite_name(runner: Path) -> str:
    stem = runner.stem
    if stem.startswith("run_"):
        stem = stem[4:]
    if stem.endswith("_test"):
        stem = stem[:-5]
    return stem


# Shared harness modules, not suites: they import into a runner and print no
# verdict of their own, so running them directly proves nothing.
HARNESS = {"run_page_test.py"}

# Measurement harnesses: they print a table and deliberately do not judge the
# numbers (see their docstrings), so there is no PASS line to demand. They still
# have to finish cleanly: exit 0, no FAIL line, and something on stdout. Without
# this set the performance rig was the gate's one permanent red, which taught
# everyone to ignore a red.
REPORT_ONLY = {"large_save_perf"}

# Checks that must actually run, not merely pass: a suite that quietly drops
# one still reports PASS for the suite. Each entry names a check its suite
# has to print, so a deleted or renamed guard shows up in the release
# summary instead of disappearing with it.
REQUIRED_CHECKS = {
    "content_audit": [
        "every family names a real pantry dish and feeds it",
        "every breed has an acquisition path",
        "every species has an acquisition path",
        "every guardian-only species is on a guardian bench",
    ],
    "puffle_roster": [
        "every breed carries the full family shape",
        "every breed has a complete rarity badge",
        "every breed rarity names a tier the game knows",
        "every habitat names a real scene or biome",
        "no two breeds share a name, Titan, gene or look",
        "the invented-tier family says so in its record",
        "the invented-tier wave shows the note on the collection entry",
        "the invented-tier breed sheet says the tier is ours",
        "a family never charges less for a higher tier",
    ],
    "type_egg_family": [
        "the family browser virtualizes its initial window",
        "the picker settles from a real entrance animation, not a missing one",
        "the family search field stays fixed while the options grid scrolls",
        "the family picker scrolls inside its options grid",
        "a chosen family survives leaving and returning to the Nest",
    ],
    "sprite_data_audit": [
        "every species has an ability",
        "every ability belongs to a species",
        "every ability has a name, a description and numeric effect",
        "every elemental-family species resolves an ability path",
        "every elemental-family species resolves a canonical element frame",
        "every ability path branch has a tier 1 and tier 2",
        "every ability path element has a mastery",
        "every ability path element has a secret mutation",
        "every hybrid couple names two real parents",
        "every hybrid couple has a name",
        "every family member is a real species",
        "no species family is empty",
        "no species belongs to two families",
        "every species belongs to a family",
        "every species record has a name and a palette",
        "every species has a Titan name",
    ],
    "tier_egg_band": [
        "buying an Ultra Tier Egg hatches a species from the Ultra band",
        "a band egg fills the band before repeating",
        "every sold band hatches a species that owns its rank",
        "a deep band sells a rotating window of species",
        "a pinned species is in the window without widening it",
        "a pinned window still keeps the named-species ceiling",
        "a pin is refused outside its band and on a whole-pool band",
        "the shop window carries the pinned species",
        "a stale pin falls out of its band",
        "a pinned species is sold outright at its named price",
        "the named price falls to one egg when the pin is all that is left",
        "a named purchase refuses a species you already own",
        "an unpinned named species cannot be bought",
        "the pin row offers the named purchase at its ceiling",
        "a pinned secret is featured in the shop card",
        "a band no species owns returns empty and charges nothing",
        "every purchasable species has exactly one band",
        "band cards label a finished band and a wide band",
        "no shipped band is sold out",
    ],
    "puffle_comforts": [
        "a family that names a favourite toy always brings it",
    ],
    "market_favourites": [
        "the market opens on every puffle’s favourite dish",
        "a secret species is not on the shopping list",
        "a dish two puffles share names both of them",
        "the hungriest resident’s dish is first",
        "the favourites sit at the top of the market list",
        "searching the feed sheet narrows both lists",
        "one tap on a favourite buys the dish and feeds that puffle",
        "a stocked favourite is fed without buying another",
        "a full resident is not charged for its favourite",
        "one tap from its own sheet feeds and closes the sheet",
        "stocking every favourite buys each missing dish once",
        "a stocked Hollow is not charged again",
    ],
    "puffle_voices": [
        "two puffles of the same species still have different voices",
        "a young puffle sounds higher than its grown self",
        "the guide names the favourite snack, toy and need",
        "chat answers what the puffle needs with its favourites",
        "the chat greeting names the snack when the puffle is hungry",
        "the Hollow line names the snack when hunger is low",
        "the browser voice never adopts itself as the phone bridge",
        "the puffle speaks its line in its own voice",
        "puffles take different installed voices when the device has them",
    ],
    "hotel_service": [
        "the Hollow hotel chip opens the hotel screen",
        "room service keeps the course you were browsing",
        "one tap on the hotel menu places one order",
        "ordering keeps the player where they were scrolled",
        "check-out keeps a home move made during the stay",
        "the hotel hero names the room the guest actually holds",
        "room service spans every course the Hollow cooks",
        "a stocked dish only pays the tray fee",
        "a loaded save repairs rooms that collide or leave the floor",
        "a loaded floor keeps only real guests and real rooms",
        "a guest checks in with every need met",
        "a checked-in guest is fed and rested by the floor",
        "the hotel desk checks a guest in and back out",
        "the service game pays the plates it carried",
        "a stay before dawn is still served by the floor",
        "a stay past dawn checks itself out and frees the room",
        "dawn checkout leaves a tip and a toast",
        "an ended stay stops topping the bars up for free",
    ],
    "cp_puffle_evolution": [
        "the early years run baby, toddler, child, juvenile and teen",
        "a trail stage-up lands on the age the level earned",
        "a trail stage-up still advances one age from a young sprite",
    ],
    "check_registry": [
        "every required check is still printed by its suite",
    ],

    "launcher_icon": [
        "the launcher icon layers fit the adaptive icon mask",
        "the launcher eye fills its rim on every icon copy",
        "the themed layer keeps the puffle face",
        "a dot-in-a-rim icon is refused",
        "a blank themed layer is refused",
        "a silhouette that is mostly holes is refused",
    ],
    "brand_assets": [
        "every brand surface is the size the launcher draws",
        "the launcher art still matches the tracked master",
        "the themed face survives a 32px icon",
        "the web manifest points at real icons",
        "a drifted brand file is refused",
    ],

    "event_vigil": [
        "every event preset names the mote its vigil catches",
        "the Starlight Vigil is the preset that can be played",
        "a vigil short of the target files nothing",
        "a vigil at the target is kept for the day",
        "a second vigil the same day adds no second badge",
        "a vigil cannot be kept under another event",
        "the vigil opens with the live event own motes",
        "the Hollow chip names today vigil state",
    ],

    "rarity_tier_coverage": [
        "every boosted rank still matches the saved ladder snapshot",
        "inserting a tier leaves every boosted rank on the same tier",
        "every spec rank is unique, step-aligned and increasing",
        "no band costs more than 120,000 coins for a named species",
        "every band still charges its shipped price",
    ],
}


def parsed_checks(output: str) -> dict[str, tuple[bool, str]]:
    """Every ``PASS``/``FAIL`` line a suite printed, keyed by check name."""
    found: dict[str, tuple[bool, str]] = {}
    for raw in (output or "").splitlines():
        line = raw.strip()
        for tag, ok in (("PASS ", True), ("FAIL ", False)):
            if line.startswith(tag):
                # Suites separate the check from its detail with an em dash
                # or a plain hyphen; both have to parse or a real failure
                # reads as a check that never ran.
                parts = re.split(r"\s+[\u2014\u2013-]\s+", line[len(tag):], maxsplit=1)
                name = parts[0].strip()
                detail = parts[1].strip() if len(parts) > 1 else ""
                # A check that reports twice keeps the worse verdict, so a
                # later PASS cannot paper over an earlier failure.
                previous = found.get(name)
                if previous is None or (previous[0] and not ok):
                    found[name] = (ok, detail)
                break
    return found



def discover() -> list[Path]:
    return sorted(
        (path for path in TESTS.glob("run_*.py") if path.name not in HARNESS),
        key=lambda path: path.name,
    )


def chrome_env() -> dict:
    """Runners look for CHROME_BIN; fill it in so the gate just works."""
    env = dict(os.environ)
    if env.get("CHROME_BIN"):
        return env
    for candidate in CHROME_CANDIDATES:
        if Path(candidate).exists():
            env["CHROME_BIN"] = candidate
            return env
    found = shutil.which("google-chrome") or shutil.which("chromium") or shutil.which("chrome")
    if found:
        env["CHROME_BIN"] = found
    return env


def preflight(env: dict) -> bool:
    # A syntax error in one file fails every check its suite owns, so it is
    # caught here, before a browser boots, and named by file instead.
    parse = subprocess.run(
        [sys.executable, str(JS_PARSE)],
        cwd=str(ROOT), env=env, capture_output=True, text=True,
        encoding="utf-8", errors="replace",
    )
    parse_output = ((parse.stdout or "") + (parse.stderr or "")).strip()
    if parse.returncode != 0:
        print("GATE BLOCKED: a source or test script does not parse, so its suite would report every check as missing.")
        print(parse_output[:2000])
        print("Fix the syntax error, then rerun.")
        return False
    if "SKIP" in parse_output:
        print(parse_output)
    check = subprocess.run(
        [sys.executable, str(BUNDLER), "--check"],
        cwd=str(ROOT), env=env, capture_output=True, text=True,
        encoding="utf-8", errors="replace",
    )
    if check.returncode == 0:
        return True
    print("GATE BLOCKED: the boot bundle is stale, so every suite would grade old code.")
    print(((check.stdout or "") + (check.stderr or "")).strip()[:2000])
    print("Fix it with: python tools/boot-bundle.py")
    return False


VERDICT = "OVERALL"


def owes_verdict(runner: Path) -> bool:
    """Does this suite have to end on an ``OVERALL:`` verdict?

    Read from the runner itself, not its output: the suites that skip the
    verdict are exactly the ones whose truncated output would otherwise look
    green, so the decision cannot wait for a verdict to appear. Two shapes
    count: an import of the shared browser harness (``tests/run_page_test.py``,
    which prints the line through ``print_report``), or a ``print`` call that
    carries the word itself. Matching the source text would also catch runners
    that only mention the harness in prose, like the performance rig.
    """
    try:
        tree = ast.parse(runner.read_text(encoding="utf-8", errors="replace"))
    except SyntaxError:
        return False
    for node in ast.walk(tree):
        if isinstance(node, ast.ImportFrom) and node.module == "run_page_test":
            return True
        if isinstance(node, ast.Import) and any(alias.name == "run_page_test" for alias in node.names):
            return True
        if isinstance(node, ast.Call) and (getattr(node.func, "id", None) or getattr(node.func, "attr", None)) == "print":
            for arg in node.args:
                for inner in ast.walk(arg):
                    if isinstance(inner, ast.Constant) and isinstance(inner.value, str) and VERDICT in inner.value:
                        return True
    return False


def verdict(output: str) -> str | None:
    """The last ``OVERALL: <result>`` the suite printed, if any."""
    lines = [line.strip() for line in (output or "").splitlines() if line.strip().startswith(VERDICT)]
    if not lines:
        return None
    words = lines[-1].split()
    return words[1].upper() if len(words) > 1 else ""


def failure_lines(output: str, limit: int = 3) -> list[str]:
    lines = [line.strip() for line in (output or "").splitlines() if line.strip().startswith("FAIL ")]
    if not lines:
        tail = [line.strip() for line in (output or "").splitlines() if line.strip()]
        lines = tail[-limit:]
    return lines[:limit]


def run_suite(runner: Path, env: dict, timeout: float, strict: bool, report_only: bool = False) -> tuple[bool, str, float]:
    started = time.time()
    try:
        # Suites print UTF-8 (emoji in check details); Windows would otherwise
        # kill the reader thread on cp1252 and lose the failure text.
        proc = subprocess.run(
            [sys.executable, str(runner)],
            cwd=str(ROOT), env=env, capture_output=True, text=True, timeout=timeout,
            encoding="utf-8", errors="replace",
        )
        output = (proc.stdout or "") + (proc.stderr or "")
        # Trust neither the exit code alone nor the presence of the word PASS: a
        # suite that exits 0 while printing a FAIL line is a failure, and a
        # browser suite that dies mid-run exits 0 on a partial transcript. Those
        # suites owe an OVERALL verdict, so only OVERALL: PASS counts.
        has_fail_line = any(line.strip().startswith("FAIL ") for line in output.splitlines())
        if proc.returncode != 0 or has_fail_line:
            ok = False
        elif report_only:
            # A report-only harness proves it ran by printing its table.
            ok = bool(output.strip())
        elif strict:
            result = verdict(output)
            ok = result == "PASS"
            # Name the reason in the report: exit 0 with no summary means the run
            # died mid-flight, which used to look exactly like a green suite.
            if result is None:
                output = output.rstrip() + """
FAIL no OVERALL verdict: the run ended before its summary
"""
        else:
            ok = "PASS" in output
        return ok, output, time.time() - started
    except subprocess.TimeoutExpired:
        return False, "FAIL timed out after %ds" % timeout, time.time() - started


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description="Run the Sprite Hollow test gate.")
    parser.add_argument("--list", action="store_true", help="print suite names and exit")
    parser.add_argument("--only", default="", help="comma-separated substrings matched against suite names")
    parser.add_argument("--jobs", type=int, default=1, help="suites to run at once (default 1; parallel runs can make timing-sensitive suites flake)")
    parser.add_argument("--timeout", type=float, default=600.0, help="seconds allowed per suite")
    parser.add_argument("--no-preflight", action="store_true", help="skip the boot bundle check")
    parser.add_argument("--report", default=".artifacts/gate/report.json", help="write a JSON report here")
    args = parser.parse_args(argv)
    # Suite details carry emoji and the odd replacement character; Windows
    # consoles default to cp1252 and would raise mid-report.
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except AttributeError:  # pragma: no cover - very old interpreters
        pass

    runners = discover()
    if args.only:
        wanted = [part.strip().lower() for part in args.only.split(",") if part.strip()]
        runners = [path for path in runners if any(word in suite_name(path).lower() for word in wanted)]
    if not runners:
        print("no suites matched")
        return 2
    if args.list:
        for path in runners:
            print(suite_name(path))
        return 0

    env = chrome_env()
    if not args.no_preflight and not preflight(env):
        return 2

    width = max(len(suite_name(path)) for path in runners)
    jobs = max(1, args.jobs)
    started = time.time()
    results: dict[str, tuple[bool, str, float]] = {}
    runner_of: dict[str, Path] = {}

    def record(path: Path) -> None:
        name = suite_name(path)
        report_only = name in REPORT_ONLY
        ok, output, seconds = run_suite(path, env, args.timeout, owes_verdict(path), report_only)
        results[name] = (ok, output, seconds)
        runner_of[name] = path
        print("%s  %-*s  %6.1fs%s" % (
            "PASS" if ok else "FAIL", width, name, seconds, "  (report only)" if report_only else "",
        ), flush=True)

    if jobs == 1:
        for path in runners:
            record(path)
    else:
        # Reports arrive in completion order; each suite owns its own server and
        # browser, so they do not share ports.
        with ThreadPoolExecutor(max_workers=jobs) as pool:
            list(pool.map(record, runners))

    key_rows: list[tuple[str, str, bool, str]] = []
    for name, wanted in REQUIRED_CHECKS.items():
        if name not in results:
            continue
        ok, output, seconds = results[name]
        parsed = parsed_checks(output)
        missed = [check for check in wanted if check not in parsed]
        # A suite that printed nothing at all did not remove one guard: it died
        # before running (a parse error, a browser that never booted). Report
        # that once instead of calling each of its checks a missing guard.
        why = ("the suite printed no checks at all - it crashed or never booted"
               if not parsed else "the suite stopped before this check")
        for check in wanted:
            if check in missed:
                key_rows.append((name, check, False, why))
            else:
                passed, detail = parsed[check]
                key_rows.append((name, check, passed, detail))
        if missed:
            output = output.rstrip() + "".join(
                "%sFAIL required check missing: %s (%s)%s" % (chr(10), check, why, chr(10))
                for check in missed
            )
            results[name] = (False, output, seconds)

    failed = [name for name, (ok, _, _) in results.items() if not ok]
    for name in failed:
        output = results[name][1]
        print("\n%s" % name)
        for line in failure_lines(output):
            print("  " + line)
        # Point at the file that actually ran: the old hint rebuilt the name and
        # pointed at a runner that may not exist (the performance rig is
        # run_large_save_perf.py, not run_large_save_perf_test.py).
        hint = runner_of[name].relative_to(ROOT).as_posix() if name in runner_of else "tests/run_%s_test.py" % name
        print("  rerun: python %s" % hint)

    total = time.time() - started
    # A release is audited after the fact: the console text scrolls out of reach,
    # so the same verdict is written where CI and a later reviewer can read it.
    if args.report:
        report_path = ROOT / args.report
        report_path.parent.mkdir(parents=True, exist_ok=True)
        report = {
            "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "totalSeconds": round(total, 1),
            "suites": [
                {"name": name, "ok": ok, "seconds": round(seconds, 1)}
                for name, (ok, _, seconds) in sorted(results.items())
            ],
            "checks": [
                {"suite": suite, "name": check, "ok": ok, "detail": detail}
                for suite, check, ok, detail in key_rows
            ],
            "passed": len(results) - len(failed),
            "failed": failed,
            "verdict": "PASS" if not failed else "FAIL",
        }
        report_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
        print("report: %s" % report_path.relative_to(ROOT).as_posix())
    if key_rows:
        print("\nkey checks:")
        for suite, check, ok, detail in key_rows:
            print("  %s  %s  %s%s" % (
                "PASS" if ok else "FAIL", suite, check, (" — " + detail) if detail else "",
            ))

    print("\n%d suites | %d passed | %d failed | %.1fs" % (len(results), len(results) - len(failed), len(failed), total))
    if failed:
        print("FAILED: %s" % ", ".join(failed))
        return 1
    print("gate: PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
