# First Flight milestone ladder

This document turns the First Flight pacing stress test into a concrete,
checkable ladder. It uses the live mechanics rather than round design numbers.
The authoritative decisions are locked in
[`first-flight-design-of-record.md`](first-flight-design-of-record.md); this
document is the measurement plan.

## Assumptions

- Fresh save: **215 coins**, one free starter egg, no purchases required.
- Base XP only: no habitat, breed, gene, holiday, weekend, task, or gift
  bonuses. These can only make the ladder faster.
- The target player does **not** claim daily tasks, open random gifts, or buy
  food. The ladder must not depend on those randomized faucets.
- Starter and gift sprites are treated as Common; the gift costs nothing.
- Hatching means 100% warmed and hatched.
- The First Flight merge fee is waived and the first fusion is guaranteed.
- The First Flight completion reward is **250 coins + 1 snack**.

## Real constants

| Mechanic | Value | Source |
|---|---:|---|
| Starting coins | 215 | `startGame()` |
| Game/walk payout cap | **200 total coins** | `gameCoinPayout()` |
| XP needed, level 1 → 2 | 68 | `xpNeeded(1)` |
| XP needed, level 2 → 3 | 86 | `xpNeeded(2)` |
| Total XP to level 3 | **154** | `xpNeeded` sum |
| Hatch reward | **20 XP + 10 coins** | `hatchEgg()` |
| Bath reward | **8 XP + 3 coins**, 20s cooldown | `bathe()` |
| Belly rub reward | **6 XP + 2 coins**, 5s cooldown | `rubBelly()` |
| Pet reward | **1 XP + 1 coin**, 3.2s cooldown | `pet()` |
| Gift egg starting warmth | 40% | `FirstFlight.GIFT_EGG_HATCH` |
| First fusion fee | **0** | `firstFlightMergeWaived()` |
| First Flight reward | **250 coins + 1 snack** | `FirstFlight.REWARD` |

The level-pair step therefore needs **134 XP per sprite after hatching**, or
**268 XP across the two sprites**.

## 30-minute ladder (care-first)

This is the recommended normal path: no games, no purchases, no task claims.

| # | Step | Deadline | Action budget | Starter XP | Gift XP | Coins delta | Coins after |
|---:|---|---:|---|---:|---:|---:|---:|
| 1 | Hatch starter | 0:03 | Warm starter to 100%; hatch | +20 | — | +10 | 225 |
| 2 | Care once | 0:06 | One bath on the starter | +8 | — | +3 | 228 |
| 3 | Take gift egg | 0:09 | Claim the free gift egg | — | — | 0 | 228 |
| 4 | Hatch second | 0:12 | Warm gift egg from 40% to 100%; hatch | — | +20 | +10 | 238 |
| 5 | Level both to 3 | 0:24 | **17 baths on each sprite** (34 baths) | +136 | +136 | +102 | 340 |
| 6 | First fusion | 0:30 | Merge; fee waived | — | — | 0 | 340 |
| 7 | Meet fusion | 0:30 | Warm the fusion egg; hatch | — | — | +10 | 350 |
| — | Claim reward | 0:30 | Claim First Flight | — | — | +250 | **600** |

XP check:

- Starter: `20 + 8 + 136 = 164` XP, above the 154 needed for level 3.
- Gift: `20 + 136 = 156` XP, above the 154 needed for level 3.
- Combined level-pair XP: `268` required, `272` supplied by the 34 baths.
- Surplus: 8 XP on the starter, 2 XP on the gift.

The 34 baths take about 5:40 of active cooldown time when alternating the two
sprite cooldowns (18 cooldown cycles of 20 seconds). The remaining time is
hatching, reading, and the merge. The 30-minute target is therefore a **ceiling
with generous slack**, not a forced minimum.

If the step-5 game CTA is followed instead, use **one game on the starter**,
**one belly rub on the starter**, and **17 baths on the gift** (18 baths total,
including the care-step bath). That gives the starter `20 + 8 + 120 + 6 = 154`
XP and the gift `20 + 136 = 156` XP. Under D2, the game is capped at **200 total
coins**, so the budget becomes **501 coins before reward / 751 after reward**.
The game does not change the XP thresholds; it changes the coin budget and
removes most of the care actions.

## 5-minute ladder (care-only speedrun)

Same seven steps and the same 154-XP threshold. Only the care mix and deadlines
change. Belly rubs replace baths because they produce more XP per second.

| # | Step | Deadline | Action budget | Starter XP | Gift XP | Coins delta | Coins after |
|---:|---|---:|---|---:|---:|---:|---:|
| 1 | Hatch starter | 0:00:30 | Warm and hatch | +20 | — | +10 | 225 |
| 2 | Care once | 0:01:00 | One bath on the starter | +8 | — | +3 | 228 |
| 3 | Take gift egg | 0:01:30 | Claim the free gift egg | — | — | 0 | 228 |
| 4 | Hatch second | 0:02:00 | Warm and hatch | — | +20 | +10 | 238 |
| 5 | Level both to 3 | 0:04:15 | **23 belly rubs on each sprite** (46 rubs) | +138 | +138 | +92 | 330 |
| 6 | First fusion | 0:05:00 | Merge; fee waived | — | — | 0 | 330 |
| 7 | Meet fusion | 0:05:00 | Warm the fusion egg; hatch | — | — | +10 | 340 |
| — | Claim reward | 0:05:00 | Claim First Flight | — | — | +250 | **590** |

XP check:

- Starter: `20 + 8 + 138 = 166` XP.
- Gift: `20 + 138 = 158` XP.
- Combined level-pair XP: `268` required, `276` supplied by the 46 rubs.
- Surplus: 12 XP on the starter, 4 XP on the gift.

The 46 rubs take about 1:55 of cooldown time when alternating the two sprites
(23 cooldown cycles of 5 seconds). The 5-minute target is tight but feasible
without games, purchases, tasks, or gifts.

## Optional 5-minute game shortcut

The level-pair CTA says “Play a sprite game.” If a player uses the shortcut,
play **one 20-second game per sprite**, then use **3 belly rubs on each** and
the normal one-bath care step:

| Item | 5-minute care-only | 5-minute game shortcut |
|---|---:|---:|
| Games | 0 | 2 |
| Belly rubs | 46 | 6 |
| Baths | 1 | 1 |
| Level-pair XP | 276 from rubs | 240 from games + 36 from rubs |
| Starter XP after hatch/care | 166 | 166 |
| Gift XP after hatch | 158 | 158 |
| Coins before reward | 340 | **660** (D2 cap) |
| Coins after reward | 590 | **910** |

Each game is capped at 200 total coins by D2, including rarity. Without that
cap, the current live Common payout would add 1,500 coins per game and turn this
into a 4,000-coin shortcut. This is the point where the 5-minute target stops
being a care ladder and becomes a game-XP shortcut; coins are deliberately
capped.

## Which numbers change between 30 minutes and 5 minutes

| Number | 30-minute ladder | 5-minute care ladder | Changes? |
|---|---:|---:|---|
| Step count | 7 | 7 | No |
| XP to level 3 per sprite | 154 | 154 | No |
| Hatch XP per sprite | 20 | 20 | No |
| Care-action XP | 8 (bath) | 8 (bath) | No |
| Level-pair XP | 268 | 268 | No |
| Baths | 35 total | 1 total | **Yes** |
| Belly rubs | 0 | 46 | **Yes** |
| Step 5 active cooldown time | ~5:40 | ~1:55 | **Yes** |
| Coins before reward | 350 | 340 | **Yes, −10** |
| Coins after reward | 600 | 590 | **Yes, −10** |
| Deadlines | 3 / 6 / 9 / 12 / 24 / 30 / 30 min | 0:30 / 1 / 1:30 / 2 / 4:15 / 5 / 5 min | **Yes** |
| Games | 0 | 0 (or 2 with shortcut) | Only if shortcut used |
| Game coin budget | 0 | 0 (or 400 with D2) | Only if shortcut used |

### What does not need to change

The XP curve, hatch reward, merge waiver, step order, and 250-coin completion
reward can stay exactly as they are. A 5-minute target is reached by changing
the **time budget and the care-action mix**, not by changing the level-3
threshold.

### What must change if 30 minutes is meant to be enforced

The current ladder is already reachable well inside 30 minutes. The largest
XP shortcut is a game: one game supplies 120 XP, nearly the 134 XP a hatched
sprite still needs. D2 caps the coins but not the XP, so two games still finish
the level-pair step in under a minute (for 400 capped coins total).

If 30 minutes is a real **floor** rather than a ceiling, no per-step XP or coin
budget can enforce it by itself: the bath-only path is already about six minutes
of active cooldown time, and one game can replace most of the level-pair work.
A 30-minute floor needs a time gate, a higher level-pair requirement, or a
care-action budget that is consumed over the session.

If the narrower goal is to stop games from collapsing the XP ladder, cap game
XP to roughly **30 per game** during First Flight instead of 120. Keep D2's
200-coin total cap. Games then become a small assist rather than a skip.

For the 5-minute target, the higher game XP should remain. That is the only
number set that needs a separate 5-minute table; the XP thresholds themselves
do not move.

## Stress-test assertions

A ladder is on pace when, at the 30-minute checkpoint:

- both sprites are level 3 or higher;
- `stats.merges >= 1`;
- the fusion child is hatched;
- coins are at least **350 before reward** and **600 after reward** on the
  care-first path;
- no required purchase was made.

At the 5-minute checkpoint, the same completion checks apply, with coins at
**340 before reward** and **590 after reward** on the care-only path. A run
using the game shortcut should be reported separately; under D2 it lands at
**660 before reward** and **910 after reward**.
