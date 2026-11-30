# First Flight design of record

**Status:** Locked before implementation. This is the authoritative spec; the
[`first-flight-milestone-ladder.md`](first-flight-milestone-ladder.md) is its
measurement plan. If they disagree, this document wins.

## Locked decisions

| ID | Decision | Chosen value |
|---|---|---|
| **D1** | Target duration | **30:00 ceiling** for the guided first session |
| **D2** | Coin cap | **200 coins total per completed game payout** |
| **D3** | Bathe pacing | **20-second per-sprite cooldown; 8 XP + 3 coins per rewarded bath** |
| **D4** | Starting coins | **215 coins** |
| **D5** | Guaranteed first hybrid | **Yes: first merge is free and guaranteed to produce a hybrid** |
| **D6** | Completion reward | **250 coins + 1 snack** |
| **D7** | Day-1 task pin | **Pin “Give a bubble bath” (`baths`, goal 1, 26 coins, 16 XP) into the first daily board** |

## Why these values

**D1 — 30-minute ceiling.** The stress test found a care-only run finishes in
about six minutes and a game-assisted run in under five. Thirty minutes is a
ceiling with room for reading, hatching, exploration, and the merge—not an
artificial minimum. Deadlines are 3 / 6 / 9 / 12 / 24 / 30 minutes. A five-minute
run is an expert speedrun, not a second product target; if median completion
falls below ten minutes, add a gate rather than relabeling the target.

**D2 — 200-coin game cap.** Five thousand coins per game made one match worth
more than the entire ladder. A completed game or walk is capped at 200 coins
total, including score, rarity, and event multipliers. The base formula remains
`100 + 10 × score`, then the total cap is applied. This makes one walk pay about
200 coins, keeps a game near one care block, and preserves the ladder’s
350-coin pre-reward budget in the 30-minute path. The cap is global; it is not a
special First Flight-only rule.

**D3 — 20-second bath cooldown.** Bathing previously paid 8 XP per tap, enough
to supply the 134 XP needed after hatching almost immediately. A rewarded bath
still gives 8 XP and 3 coins; the 20-second per-sprite cooldown grants no XP,
coins, or bath-count credit. This makes 17 baths per sprite take about 5:40 of
cooldown time. Lowering the reward instead was rejected because it would make
bathing weaker than rub/pet care rather than merely slower.

**D4 — 215 starting coins.** The starter egg is free and the ladder requires no
purchase. 215 coins covers early cheap food or a small buffer without buying a
premium egg, and combines with hatch and care income to reach the 350-coin
pre-reward budget. Zero would create soft-lock risk; a larger wallet would
remove the early economy.

**D5 — Guaranteed first hybrid.** The first merge is free and guaranteed to
produce a hybrid. This removes the coin gate and RNG disappointment from the
fusion lesson. The waiver is consumed once, during First Flight only; later
merges use the normal fee and odds.

**D6 — 250 coins and one snack.** The reward is 250 coins plus one snack, with
no XP. It is roughly one starting wallet and below the 200-coin game cap:
meaningful without funding the next tier. XP would distort the ladder’s pacing.

**D7 — Day-1 bath task pin.** The first daily board after enrollment must
include the existing “Give a bubble bath” task: goal 1, 26 coins, 16 XP. The
other three slots remain normal. This gives a free, deterministic task matching
step 2, avoids day-1 task RNG, and teaches claiming. If the board already exists,
replace one unclaimed non-bath slot; otherwise apply the pin to the next board.
Subsequent days use the normal rotation.

## Acceptance

- A fresh save starts with 215 coins and a free starter egg.
- A game completed during First Flight pays no more than 200 coins total.
- A second bath inside 20 seconds grants no XP, coins, or bath count.
- The first merge costs 0 and produces a hybrid.
- The fusion egg hatches before First Flight completes.
- Claiming First Flight grants 250 coins and one snack, once.
- The first daily board contains the baths task with goal 1, 26 coins, and 16 XP.
- The 30-minute ladder completes with the step budgets in the milestone doc.

**Implementation status:** Phase 0 implements D2, D3, and D4. Phase 1 adds the
pure seven-step First Flight model, eligibility, sanitizing, and the first-merge
hybrid helper. The final step waits for that fusion child to hatch. D5 and D6
already match current mechanics. D7 is implemented: `flightBegin` pins the bath
task into the first daily board, replacing one unclaimed slot, and a pin that
finds every slot claimed carries to the next board.
