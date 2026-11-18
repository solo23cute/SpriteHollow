#!/usr/bin/env python3
"""First Flight timing harness.

Replays the seven-step ladder against the save fixtures and prints the taps, XP,
coins, cooldowns, and mechanical time floor for each step. It uses the live
economy values from the First Flight design record and the live warming rule
(7-12 base warmth, multiplied by the free Warm Lamp's 1.5x).

This is deliberately a terminal tool: no DOM, storage, UI, or game boot. It is
meant to answer "how long is this ladder, really?" before the card exists.

    python tools/first_flight_timing.py
    python tools/first_flight_timing.py --path all
    python tools/first_flight_timing.py --json
"""

from __future__ import annotations

import argparse
import json
import sys
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
FIXTURE_DIR = ROOT / "tests" / "fixtures" / "first-flight"

# Live mechanics, also recorded in docs/first-flight-milestone-ladder.md.
XP_NEEDED = {1: 68, 2: 86}
XP_TO_LEVEL_3 = XP_NEEDED[1] + XP_NEEDED[2]  # 154
HATCH_XP = 20
HATCH_COINS = 10
BATH_XP = 8
BATH_COINS = 3
BATH_COOLDOWN_SECONDS = 20
RUB_XP = 6
RUB_COINS = 2
RUB_COOLDOWN_SECONDS = 5
GAME_XP = 120  # finishGame(): max(120, xp * 4)
GAME_COINS = 200  # D2 total cap
GAME_SECONDS = 20
GIFT_WARMTH = 40
REWARD_COINS = 250
REWARD_SNACKS = 1
STARTING_COINS = 215
TAP_SECONDS = 1.0

# Default free Warm Lamp: 1.5x. warmEgg() rolls 7-12 base, then rounds.
# The unlucky tap is 11%, the lucky tap is 18%, and the expected gain is 14.25%.
WARM_GAIN_MIN = 11
WARM_GAIN_MAX = 18
WARM_GAIN_EXPECTED = 14.25

FIXTURE_NAMES = [
    "fresh-save", "starter-hatched", "care-complete", "gift-claimed",
    "second-hatched", "level-pair-ready", "fusion-egg", "complete-unclaimed",
    "complete-claimed", "veteran-migrated", "settled-hollow",
]

STEP_TITLES = {
    "hatch_starter": "Hatch starter",
    "care_once": "Say hello",
    "gift_egg": "Take gift egg",
    "hatch_second": "Hatch second",
    "level_pair": "Level both to 3",
    "merge": "First fusion",
    "hatch_fusion": "Meet fusion",
    "claim": "Claim reward",
}


@dataclass
class Step:
    id: str
    title: str
    actions: str
    taps: int
    warm_taps: int = 0
    games: int = 0
    xp_starter: int = 0
    xp_gift: int = 0
    coins: int = 0
    cooldown_seconds: int = 0
    note: str = ""


@dataclass
class Scenario:
    id: str
    label: str
    target_seconds: int
    steps: list[Step] = field(default_factory=list)
    total_taps: int = 0
    total_games: int = 0
    cooldown_floor: int = 0
    action_floor: int = 0
    floor_seconds: int = 0
    coins_before_reward: int = 0
    coins_after_reward: int = 0
    xp_starter: int = 0
    xp_gift: int = 0
    level_starter: int = 0
    level_gift: int = 0
    carry_starter: int = 0
    carry_gift: int = 0
    fixture_note: str = ""

    @property
    def slack_seconds(self) -> int:
        return self.target_seconds - self.floor_seconds


def ceil_div(a: int, b: int) -> int:
    return max(0, (a + b - 1) // b)


def warm_taps(start: int, gain: int) -> int:
    return ceil_div(100 - start, gain)


def add_xp(level: int, xp: int, amount: int) -> tuple[int, int]:
    """Apply XP through level 3, preserving the carry into level 3."""
    xp += max(0, amount)
    while level < 3 and xp >= XP_NEEDED[level]:
        xp -= XP_NEEDED[level]
        level += 1
    return level, xp


def format_seconds(seconds: int | float) -> str:
    total = max(0, int(round(seconds)))
    minutes, secs = divmod(total, 60)
    return f"{minutes}:{secs:02d}"


def format_delta(value: int) -> str:
    return f"+{value}" if value else "0"


def scene_plan(scenario_id: str) -> dict[str, Any]:
    if scenario_id == "care-30":
        return {"name": "30m care-first", "target": 1800, "care": "bath",
                "game_starter": 0, "game_gift": 0, "fixture": "34 baths / 272 XP / 340 coins"}
    if scenario_id == "care-5":
        return {"name": "5m care-only", "target": 300, "care": "rub",
                "game_starter": 0, "game_gift": 0, "fixture": "46 rubs / 276 XP / 330 coins"}
    if scenario_id == "game-30":
        return {"name": "30m game CTA", "target": 1800, "care": "mixed",
                "game_starter": 1, "game_gift": 0, "fixture": "1 game + 1 rub + 17 baths / 491 coins"}
    if scenario_id == "game-5":
        return {"name": "5m game shortcut", "target": 300, "care": "rub",
                "game_starter": 1, "game_gift": 1, "fixture": "2 games + 6 rubs / 650 coins"}
    raise ValueError(f"unknown scenario: {scenario_id}")


def care_action(scenario_id: str, sprite: str) -> str:
    if scenario_id in ("care-30",):
        return "bath"
    if scenario_id in ("care-5", "game-5"):
        return "rub"
    # The 30m game CTA uses one game and one rub on the starter, then baths.
    return "rub" if sprite == "starter" else "bath"


def care_values(kind: str) -> tuple[int, int, int]:
    if kind == "bath":
        return BATH_XP, BATH_COINS, BATH_COOLDOWN_SECONDS
    return RUB_XP, RUB_COINS, RUB_COOLDOWN_SECONDS


def build_scenario(scenario_id: str) -> Scenario:
    plan = scene_plan(scenario_id)
    scenario = Scenario(id=scenario_id, label=plan["name"], target_seconds=plan["target"])

    # Step 1: hatch the starter from 0%.
    starter_warm = warm_taps(0, WARM_GAIN_MIN)
    scenario.steps.append(Step(
        "hatch_starter", STEP_TITLES["hatch_starter"],
        f"warm {starter_warm} (range {warm_taps(0, WARM_GAIN_MAX)}-{starter_warm}) + hatch 1",
        taps=starter_warm + 1, warm_taps=starter_warm, xp_starter=HATCH_XP,
        coins=HATCH_COINS,
        note="Warm Lamp 1.5x; budget uses the unlucky 11% tap.",
    ))

    # Step 2: one bath on the starter. It also supplies the care-check step.
    scenario.steps.append(Step(
        "care_once", STEP_TITLES["care_once"], "bath 1",
        taps=1, xp_starter=BATH_XP, coins=BATH_COINS,
        cooldown_seconds=BATH_COOLDOWN_SECONDS,
        note="A bath is the ladder's fixed care action; any care action would complete the step.",
    ))

    # Step 3: the free gift egg is one claim.
    scenario.steps.append(Step(
        "gift_egg", STEP_TITLES["gift_egg"], "claim gift 1",
        taps=1, note="Gift arrives at 40% warmth.",
    ))

    # Step 4: warm the gift from 40% and hatch it.
    gift_warm = warm_taps(GIFT_WARMTH, WARM_GAIN_MIN)
    scenario.steps.append(Step(
        "hatch_second", STEP_TITLES["hatch_second"],
        f"warm {gift_warm} (range {warm_taps(GIFT_WARMTH, WARM_GAIN_MAX)}-{gift_warm}) + hatch 1",
        taps=gift_warm + 1, warm_taps=gift_warm, xp_gift=HATCH_XP,
        coins=HATCH_COINS,
        note="40% -> 100%.",
    ))

    # Step 5: solve the exact remaining XP for each sprite. Games are counted
    # as one 20-second action; in-game taps are deliberately not guessed.
    starter_xp = HATCH_XP + BATH_XP
    gift_xp = HATCH_XP
    starter_games = plan["game_starter"]
    gift_games = plan["game_gift"]
    starter_xp += starter_games * GAME_XP
    gift_xp += gift_games * GAME_XP
    starter_level, starter_carry = add_xp(1, 0, starter_xp)
    gift_level, gift_carry = add_xp(1, 0, gift_xp)

    starter_kind = care_action(scenario_id, "starter")
    gift_kind = care_action(scenario_id, "gift")
    sx, sc, _scd = care_values(starter_kind)
    gx, gc, _gcd = care_values(gift_kind)
    starter_actions = ceil_div(max(0, XP_TO_LEVEL_3 - starter_xp), sx) if starter_xp < XP_TO_LEVEL_3 else 0
    gift_actions = ceil_div(max(0, XP_TO_LEVEL_3 - gift_xp), gx) if gift_xp < XP_TO_LEVEL_3 else 0
    starter_gain = starter_actions * sx
    gift_gain = gift_actions * gx
    starter_xp += starter_gain
    gift_xp += gift_gain
    starter_level, starter_carry = add_xp(1, 0, starter_xp)
    gift_level, gift_carry = add_xp(1, 0, gift_xp)

    care_bits = []
    if starter_games:
        care_bits.append(f"game {starter_games} S")
    if gift_games:
        care_bits.append(f"game {gift_games} G")
    if starter_actions:
        care_bits.append(f"{starter_actions} {starter_kind} S")
    if gift_actions:
        care_bits.append(f"{gift_actions} {gift_kind} G")
    step5_cooldown = max(
        starter_actions if starter_kind == "bath" else 0,
        gift_actions if gift_kind == "bath" else 0,
    ) * BATH_COOLDOWN_SECONDS
    step5_cooldown = max(
        step5_cooldown,
        max(
            starter_actions if starter_kind == "rub" else 0,
            gift_actions if gift_kind == "rub" else 0,
        ) * RUB_COOLDOWN_SECONDS,
    )
    scenario.steps.append(Step(
        "level_pair", STEP_TITLES["level_pair"], " + ".join(care_bits),
        taps=starter_actions + gift_actions, games=starter_games + gift_games,
        xp_starter=starter_gain + starter_games * GAME_XP,
        xp_gift=gift_gain + gift_games * GAME_XP,
        coins=starter_actions * sc + gift_actions * gc + (starter_games + gift_games) * GAME_COINS,
        cooldown_seconds=step5_cooldown,
        note=f"Solved exact XP; {plan['fixture']} is the ladder fixture budget.",
    ))

    # Step 6, the fusion hatch, and the reward.
    scenario.steps.append(Step(
        "merge", STEP_TITLES["merge"], "fuse 1", taps=1,
        note="Fee waived; guaranteed hybrid; no step XP.",
    ))
    fusion_warm = warm_taps(0, WARM_GAIN_MIN)
    scenario.steps.append(Step(
        "hatch_fusion", STEP_TITLES["hatch_fusion"],
        f"warm {fusion_warm} (range {warm_taps(0, WARM_GAIN_MAX)}-{fusion_warm}) + hatch 1",
        taps=fusion_warm + 1, warm_taps=fusion_warm,
        coins=HATCH_COINS,
        note="The first fusion egg starts cold; the hatch pays the normal hatch coins.",
    ))
    scenario.steps.append(Step(
        "claim", STEP_TITLES["claim"], "claim 1", taps=1, coins=REWARD_COINS,
        note=f"+{REWARD_SNACKS} snack; no XP.",
    ))

    scenario.total_taps = sum(step.taps for step in scenario.steps)
    scenario.total_games = sum(step.games for step in scenario.steps)
    scenario.cooldown_floor = max(
        max((step.cooldown_seconds for step in scenario.steps), default=0),
        scenario.total_games * GAME_SECONDS,
    )
    scenario.action_floor = int(scenario.total_taps * TAP_SECONDS) + scenario.total_games * GAME_SECONDS
    scenario.floor_seconds = max(scenario.cooldown_floor, scenario.action_floor)
    scenario.coins_before_reward = STARTING_COINS + sum(step.coins for step in scenario.steps if step.id != "claim")
    scenario.coins_after_reward = scenario.coins_before_reward + REWARD_COINS
    scenario.xp_starter = HATCH_XP + BATH_XP + starter_gain + starter_games * GAME_XP
    scenario.xp_gift = HATCH_XP + gift_gain + gift_games * GAME_XP
    scenario.level_starter = starter_level
    scenario.level_gift = gift_level
    scenario.carry_starter = starter_carry
    scenario.carry_gift = gift_carry
    scenario.fixture_note = plan["fixture"]
    return scenario


def load_fixtures() -> dict[str, dict[str, Any]]:
    fixtures: dict[str, dict[str, Any]] = {}
    for name in FIXTURE_NAMES:
        path = FIXTURE_DIR / f"{name}.json"
        with path.open(encoding="utf-8") as handle:
            fixtures[name] = json.load(handle)
    return fixtures


def stats(save: dict[str, Any]) -> dict[str, Any]:
    value = save.get("stats")
    return value if isinstance(value, dict) else {}


def flight(save: dict[str, Any]) -> dict[str, Any]:
    value = save.get("flight")
    return value if isinstance(value, dict) else {}


def sprites(save: dict[str, Any]) -> list[dict[str, Any]]:
    value = save.get("sprites")
    return [s for s in value if isinstance(s, dict)] if isinstance(value, list) else []


def grown(save: dict[str, Any]) -> list[dict[str, Any]]:
    return [s for s in sprites(save) if s.get("stage") != "none" and s.get("stage") != "egg" and not s.get("retired")]


def care_count(save: dict[str, Any]) -> int:
    st = stats(save)
    return sum(int(st.get(key) or 0) for key in ("pets", "feeds", "baths", "chats", "rubs"))


def merge_ready(save: dict[str, Any]) -> bool:
    ready = [s for s in grown(save) if int(s.get("level") or 0) >= 3]
    return len(ready) >= 2


def step_done(save: dict[str, Any], step_id: str) -> bool:
    st = stats(save)
    fl = flight(save)
    if step_id == "hatch_starter":
        return int(st.get("hatches") or 0) >= 1
    if step_id == "care_once":
        return care_count(save) >= 1
    if step_id == "gift_egg":
        return bool(fl.get("giftClaimed"))
    if step_id == "hatch_second":
        return int(st.get("hatches") or 0) >= 2
    if step_id == "level_pair":
        return merge_ready(save)
    if step_id == "merge":
        return int(st.get("merges") or 0) >= 1
    if step_id == "hatch_fusion":
        fusion_id = fl.get("fusionId")
        child = next((s for s in sprites(save) if s.get("id") == fusion_id), None) if fusion_id else None
        if child:
            return child.get("stage") != "egg"
        return int(st.get("merges") or 0) >= 1 and int(st.get("hatches") or 0) >= 3
    return False


def eligible(save: dict[str, Any]) -> bool:
    return bool(save.get("started")) and not flight(save).get("migrated") and not flight(save).get("skipped") \
        and int(stats(save).get("merges") or 0) < 2


def fixture_checks(fixtures: dict[str, dict[str, Any]]) -> list[tuple[bool, str]]:
    checks: list[tuple[bool, str]] = []
    for name in FIXTURE_NAMES:
        checks.append((name in fixtures, f"fixture loads: {name}"))

    chain = [
        ("fresh-save", "starter-hatched", "hatch_starter"),
        ("starter-hatched", "care-complete", "care_once"),
        ("care-complete", "gift-claimed", "gift_egg"),
        ("gift-claimed", "second-hatched", "hatch_second"),
        ("second-hatched", "level-pair-ready", "level_pair"),
        ("level-pair-ready", "fusion-egg", "merge"),
        ("fusion-egg", "complete-unclaimed", "hatch_fusion"),
    ]
    for before_name, after_name, step_id in chain:
        before = fixtures[before_name]
        after = fixtures[after_name]
        checks.append((
            step_done(after, step_id) and not step_done(before, step_id),
            f"checkpoint {before_name} -> {after_name}: {step_id}",
        ))

    expected_coins = {
        "fresh-save": 215,
        "starter-hatched": 225,
        "care-complete": 228,
        "gift-claimed": 228,
        "second-hatched": 238,
        "level-pair-ready": 340,
        "complete-unclaimed": 350,
        "complete-claimed": 600,
    }
    for name, coins in expected_coins.items():
        checks.append((int(fixtures[name].get("coins") or 0) == coins, f"fixture coins: {name} = {coins}"))

    gift_egg = next((s for s in sprites(fixtures["gift-claimed"]) if s.get("id") == "gift-egg"), None)
    checks.append((bool(gift_egg) and int(gift_egg.get("hatch") or 0) == GIFT_WARMTH,
                   f"gift egg starts at {GIFT_WARMTH}% warmth"))
    checks.append((eligible(fixtures["fresh-save"]), "fresh-save is eligible"))
    checks.append((eligible(fixtures["complete-unclaimed"]), "complete-unclaimed is claimable"))
    checks.append((bool(flight(fixtures["complete-unclaimed"]).get("waiverUsed")), "first merge used the waiver"))
    checks.append((bool(flight(fixtures["complete-claimed"]).get("claimed")), "complete-claimed is claimed"))
    checks.append((not eligible(fixtures["veteran-migrated"]), "veteran-migrated is ineligible"))
    checks.append((not eligible(fixtures["settled-hollow"]), "settled-hollow is ineligible"))
    checks.append((
        int(fixtures["level-pair-ready"]["coins"]) == 340
        and int(stats(fixtures["level-pair-ready"]).get("baths") or 0) == 35,
        "level-pair-ready is the documented 34-bath ladder snapshot",
    ))
    checks.append((
        int(fixtures["complete-claimed"]["coins"]) == 600,
        "complete-claimed ends at 600 coins",
    ))
    return checks


def print_assumptions() -> None:
    print("ASSUMPTIONS")
    print(f"  XP to level 3: {XP_NEEDED[1]} + {XP_NEEDED[2]} = {XP_TO_LEVEL_3} per sprite.")
    print(f"  Hatch: {HATCH_XP} XP + {HATCH_COINS} coins; bath: {BATH_XP} XP + {BATH_COINS} coins ({BATH_COOLDOWN_SECONDS}s cooldown);")
    print(f"  rub: {RUB_XP} XP + {RUB_COINS} coins ({RUB_COOLDOWN_SECONDS}s cooldown); game: {GAME_XP} XP, {GAME_SECONDS}s, {GAME_COINS}-coin D2 cap.")
    print(f"  Warm taps use the default free Warm Lamp (1.5x): unlucky {WARM_GAIN_MIN}% per tap, lucky {WARM_GAIN_MAX}%.")
    print(f"  Budget uses the unlucky tap; expected tap is {WARM_GAIN_EXPECTED:.2f}%.")
    print(f"  One tap = {TAP_SECONDS:.1f}s; games are separate 20s actions. Navigation and modal selection are not counted.")
    print("  Base XP only: no habitat, breed, gene, task, holiday, weekend, or gift bonuses.")
    print()


def print_summary(scenarios: list[Scenario]) -> None:
    print("SUMMARY (required actions, unlucky warm taps; fixture budgets in the note below)")
    header = f"{'PATH':<18} {'TARGET':>7} {'FLOOR':>7} {'SLACK':>7} {'TAPS':>5} {'GAMES':>5} {'XP S/G':>10} {'COINS':>13}"
    print(header)
    print("-" * len(header))
    for scenario in scenarios:
        xp = f"{scenario.xp_starter}/{scenario.xp_gift}"
        coins = f"{scenario.coins_before_reward}->{scenario.coins_after_reward}"
        print(
            f"{scenario.label:<18} {format_seconds(scenario.target_seconds):>7} "
            f"{format_seconds(scenario.floor_seconds):>7} {format_seconds(scenario.slack_seconds):>7} "
            f"{scenario.total_taps:>5} {scenario.total_games:>5} {xp:>10} {coins:>13}"
        )
    print()
    print("  FLOOR = max(cooldown-critical path, taps + game time). It excludes reading, navigation, and in-game taps.")
    print("  The solved minimum may finish below the ladder fixture's coin/XP snapshot:")
    for scenario in scenarios:
        print(f"    {scenario.label}: fixture budget {scenario.fixture_note}; "
              f"minimum ends at {scenario.coins_before_reward} coins / {scenario.xp_starter}+{scenario.xp_gift} XP.")
    print()


def print_detail(scenario: Scenario) -> None:
    print(f"DETAIL: {scenario.label}")
    header = f"{'STEP':<19} {'ACTIONS':<38} {'TAPS':>4} {'GAME':>4} {'XP S/G':>10} {'COINS':>7} {'COOLDOWN':>8}"
    print(header)
    print("-" * len(header))
    for step in scenario.steps:
        xp = f"{format_delta(step.xp_starter)}/{format_delta(step.xp_gift)}" if step.xp_starter or step.xp_gift else "-"
        cooldown = format_seconds(step.cooldown_seconds) if step.cooldown_seconds else "-"
        print(
            f"{step.title:<19} {step.actions:<38} {step.taps:>4} {step.games:>4} "
            f"{xp:>10} {format_delta(step.coins):>7} {cooldown:>8}"
        )
        if step.note:
            print(f"{'':<19} {step.note}")
    print("-" * len(header))
    print(
        f"{'TOTAL':<19} {'':<38} {scenario.total_taps:>4} {scenario.total_games:>4} "
        f"{scenario.xp_starter}/{scenario.xp_gift:<7} "
        f"{scenario.coins_before_reward:>7} {format_seconds(scenario.cooldown_floor):>8}"
    )
    print(f"  Final levels: starter {scenario.level_starter} (+{scenario.carry_starter} XP); "
          f"gift {scenario.level_gift} (+{scenario.carry_gift} XP).")
    print(f"  Floor {format_seconds(scenario.floor_seconds)} / target {format_seconds(scenario.target_seconds)} "
          f"= {format_seconds(scenario.slack_seconds)} slack.")
    print()


def print_checks(checks: list[tuple[bool, str]]) -> None:
    print("FIXTURE CHECKPOINTS")
    for ok, label in checks:
        print(f"  {'PASS' if ok else 'FAIL'}  {label}")
    passed = sum(1 for ok, _ in checks if ok)
    print(f"  {passed}/{len(checks)} checks passed.")
    print("  Note: level-pair-ready is the 34-bath ladder fixture; the exact minimum is 33 baths.")
    print()


def as_json(scenarios: list[Scenario], checks: list[tuple[bool, str]]) -> str:
    payload = {
        "assumptions": {
            "xpToLevel3": XP_TO_LEVEL_3,
            "tapSeconds": TAP_SECONDS,
            "warmGainMin": WARM_GAIN_MIN,
            "warmGainMax": WARM_GAIN_MAX,
            "tapCounting": "state-changing actions; navigation and in-game taps excluded",
        },
        "scenarios": [asdict(scenario) for scenario in scenarios],
        "checks": [{"ok": ok, "label": label} for ok, label in checks],
    }
    return json.dumps(payload, indent=2)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--path", choices=["care-30", "care-5", "game-30", "game-5", "all"],
        default="care-30", help="scenario to detail (default: care-30)",
    )
    parser.add_argument("--json", action="store_true", help="emit machine-readable JSON")
    parser.add_argument("--check", action="store_true", help="only print fixture checks")
    args = parser.parse_args(argv)

    fixtures = load_fixtures()
    checks = fixture_checks(fixtures)
    scenarios = [build_scenario(key) for key in ("care-30", "care-5", "game-30", "game-5")]

    if args.json:
        print(as_json(scenarios, checks))
        return 0 if all(ok for ok, _ in checks) else 1

    if args.check:
        print_checks(checks)
        return 0 if all(ok for ok, _ in checks) else 1

    print("FIRST FLIGHT TIMING HARNESS")
    print("Pure replay: fixtures -> ladder math -> taps / XP / cooldown floor.")
    print()
    print_assumptions()
    print_summary(scenarios)
    print_checks(checks)
    selected = scenarios if args.path == "all" else [scenario for scenario in scenarios if scenario.id == args.path]
    for scenario in selected:
        print_detail(scenario)

    failed = [label for ok, label in checks if not ok]
    if failed:
        print("FAILED CHECKS")
        for label in failed:
            print(f"  - {label}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
