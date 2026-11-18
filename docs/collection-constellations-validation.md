# Collection Constellations — design validation against live data

Design-only. The concrete 19-seed wiring table is [`collection-constellations-data.json`](collection-constellations-data.json);
it is not loaded by the game, and no UI or save fields were added. This document validates the
design (down from 21 candidates) against the tables the game actually ships.

## Verdict

| Outcome | Count |
|---|---|
| Seeds retained as designed | 13 |
| Seeds retained only with a stated revision | 6 |
| Candidates cut | 2 |
| Members with no acquisition route | 1 (`hy origin-nexus`) |
| Members with no habitat membership in their assigned scene | 3 (Coral Reef draft) |

The six revisions are the four locked-scene habitat seeds (7–10) and the two fusion tiers (18–19).

Every retained member resolves to a purchasable type-egg species or to a fusion product with a
real parent pair/part list. Every retained route lands on an existing `Actions.*` call.

## Wiring table

`collection-constellations-data.json` is the single source table for the 19 seeds. Each row keeps
the real keys the game uses:

- `scene` is a `SCENES` key, or `null` for a fusion seed.
- `egg` is the anchor `ELEMENTS` key for the type egg that always has an exact purchase route.
- `members[].key` is an `ELEMENTS` key for `kind: "species"`, a `sprite.hybrid` name for
  `kind: "form"`, or a `COMBOS` id for `kind: "combo"`.
- `pair` is the two-element recipe for a bloodline, signature, or secret form; `parts` is the
  three-element recipe for a celestial form.

Fusion outcomes remain rolls. The table fixes the members and recipes, not a guaranteed result.

## Method

The design was checked against the same 203 scripts `index.html` loads, in a throwaway page that
loaded those scripts without booting the game (no save read or write). Facts gathered from the
live globals rather than from reading source by eye:

- `ELEMENTS` 7,798 keys; `TYPE_EGG_SPECIES` 7,754; `SCENES` 71.
- `TYPE_EGG_SPECIES` has **0** entries without a `TYPE_EGG_PRICE` value.
- 36 `ELEMENTS` have no price; all 36 are `SECRET_SPECIES`, and 0 secrets are in `TYPE_EGG_SPECIES`.
- `HYBRID_SPECIES` 41 forms: 40 reachable, 1 not (`Origin Nexus Puffle`).
- `COMBOS` 11: 10 with a valid `pair`, all 10 present in `BREEDING_PAIRS`; 1 with `pair: null`.
- `HYBRID_LINES` 5 lines (30 stage names), all `pair` keys present in `ELEMENTS`.
- `HYBRID_SPECIALS` 11: 5 secret (all pairs valid), 5 celestial (all part lists valid), 1 creator
  (no pair, no parts).

## Route vocabulary (exact actions)

| Route | Exact call | Preconditions found in code |
|---|---|---|
| Type egg | `Actions.buyTypeEgg(elementKey)` | `ELEMENTS[key]` and `TYPE_EGG_PRICE[key]` must exist; deducts price; pushes an egg |
| Hatch | `Actions.hatchEgg(spriteId)` | stage `egg`, `hatch >= 100` |
| Placement | `Actions.setHome(spriteId, sceneKey)` | `SCENES[sceneKey]` must exist; no unlock check inside the action |
| Placement (auto) | `Actions.sendHome(spriteId)` | sprite not egg/retired, not already home |
| Habitation UI gate | `homeScenePool()` | scene must be `unlocked !== false` **or** in `state.unlockedScenes` |
| Scene unlock | `Actions.claimGift()` | 24% of claims unlock a random locked `GIFT_SCENES` entry |
| Fusion | `Actions.previewMerge(aId, bId)` → `Actions.completeMerge(aId, bId, child, child2)` | both level ≥ 3, rested, egg stage not allowed, `mergeCost` coins |
| Signature combos | same merge; child gets `special` = `COMBOS.id` | combo roll 4%–34%, rising with total merges |
| Hybrid line | same merge; child gets `hybrid` name | ~45% when a hybrid name exists, 100% when a combo also rolled |
| Celestial triads | same merge via `tribridFor` | one parent must be a hybrid with exactly 2 `hybridParents`, other parent plain; 40% |

Locked habitats are real but not blocking: `aurora`, `crystal`, `reef`, `savanna` (and the other
`gift: true` scenes) are all in `GIFT_SCENES`, so `Actions.claimGift()` can unlock them. That unlock
is only a 24% roll, however, so the four locked-scene seeds below are revised to be egg-first and
scene-conditional rather than carrying an exact travel step. Their egg routes remain exact.

## Retained — habitat-anchored seeds (10; 6 as designed, 4 revised)

All members below were individually confirmed as `TYPE_EGG_SPECIES` members with a live
`TYPE_EGG_PRICE`, and confirmed present in the listed `SCENES[].species` array.

| # | Seed | Scene | Members (key · price) |
|---|---|---|---|
| 1 | Meadow Kin | `grove` (open) | bunny 55 · frog 65 · pig 65 · cow 65 · cat 70 |
| 2 | Moonlit Haunt | `night` (open) | ghost 140 · bat 90 · owl 95 · spider 90 · pumpkin 100 |
| 3 | Tidepool Shallows | `tide` (open) | fish 55 · crab 55 · starfish 90 · duck 90 · penguin 90 |
| 4 | Ember Forge Kin | `ember` (open) | ember 70 · fire 90 · ace 275 · firefang 165 · pumpkin 100 |
| 5 | Sugar Kitchen | `sugar` (open) | candy 55 · cocoa 70 · cherry 90 · banana 65 · pizza 70 |
| 6 | Dream Conservatory | `dream` (open) | dream 140 · pillow 55 · panda 130 · angel 150 · owl 95 |
| 7 | Coral Reef Drifters | `reef` (locked) † | shark 150 · dolphin 130 · starfish 90 · crab 55 · duck 90 · captainx 240 |
| 8 | Cavern Gleam | `crystal` (locked) † | rock 45 · stone 55 · crystal 130 · slime 55 · snake 130 |
| 9 | Aurora Ridge Wanderers | `aurora` (locked) † | frost 70 · ice 95 · gale 90 · elk 130 · penguin 90 |
| 10 | Golden Savanna Herd | `savanna` (locked) † | lion 220 · tiger 140 · deer 250 · bull 95 · sheep 55 |

Routes per member: `Actions.buyTypeEgg(key)` → `Actions.hatchEgg(id)` → `Actions.setHome(id, scene)`.
That egg route is exact for every habitat seed. Ownership is counted from the species in the save,
not from home placement, so a chart can be completed without visiting its scene.

**† Revised — seeds 7–10 are "egg-first, scene-conditional", not "exact travel".** The scene
unlock is a 24% roll from `Actions.claimGift()` and can land on any locked `GIFT_SCENES` entry, so
it is not a deterministic step toward a particular seed. Do not present travel to `reef`,
`crystal`, `aurora`, or `savanna` as guaranteed, and do not make scene access a completion
requirement. Treat the scene unlock as a wildcard bonus, not a checklist step. Until
`state.unlockedScenes` contains the scene, show travel as conditional; after it is unlocked,
travel and placement are exact. Buying and hatching the anchor egg stays the guaranteed path.

## Retained — fusion seeds (7 as designed)

### 11–15. Elemental bloodlines (six stages each)

| # | Seed | Parents (price) | Products (all reachable in `HYBRID_LINES_BY_PAIR`) |
|---|---|---|---|
| 11 | Fire & Earth | earth 55 + fire 90 | Emberstone, Lava, Magma, Volcano, Caldera, Worldforge Puffle |
| 12 | Water & Ice | frost 70 + tide 70 | Snowdrop, Chillwave, Frosttide, Glacierwave, Polar King, Eternal Tide Puffle |
| 13 | Electric & Wind | gale 90 + volt 95 | Static Breeze, Thunder Gust, Tempest, Cyclostorm, Skybreaker, Tempest God Puffle |
| 14 | Nature & Light | bloom 70 + radiant 70 | Glowseed, Dawnpetal, Sunbloom, Radiant Grove, Solstice King, Worldlight Puffle |
| 15 | Crystal & Metal | puffle_crystal 95 + puffle_alloy 95 | Gemgear, Steel Quartz, Alloy Crystal, Titanium Gemlord, Forge Emperor, Celestial Forge Monarch Puffle |

Route: `Actions.completeMerge(earthId, fireId, child)` with both parents level ≥ 3. Outcome is
probabilistic (tier weights: common 54 / rare 24 / epic 11 / legendary 6 / mythic 3.5 / divine 1.5),
so a constellation must show line progress, not a guaranteed single name.

### 16. Signature Fusions — Classic Six

`ember+tide` Steam Sovereign · `dusk+ember` Eclipse Crown · `dusk+radiant` Twilight Halo ·
`tide+volt` Storm Chime · `frost+tide` Glacier Bloom · `bloom+radiant` Solstice Song

All six are `COMBOS` entries with valid pairs, present in `BREEDING_PAIRS`, and set
`child.special` on a 4%–34% combo roll (`mergeOdds().combo`).

### 17. Signature Fusions — Franchise Four

`ace+tide` Steam Fist · `cuddle+bear` Team Hug · `captainx+tide` High Tide · `geno+shadow` Blackout

Same mechanics. Kept separate from 16 because the parents are crossover characters, not elemental
types, so the set reads as a crossover shelf rather than an elemental one.

## Retained with revision — fusion seeds (2)

### 18. Secret Fusions — luck tier, not a completion goal

eclipse (`radiant` + `shadow`) · stormfire (`fire` + `puffle_volt`) · bloomtide (`bloom` + `water`) ·
ironroot (`puffle_alloy` + `puffle_bloom`) · venomfrost (`puffle_venom` + `ice`)

All five pairs resolve in `ELEMENTS` and are keyed in `HYBRID_SECRETS_BY_PAIR`. Revision: these are
**not** deterministic unlocks. `hybridRollFor` grants them at `min(0.12, 0.02 + merges × 0.002)`,
then the child only takes the hybrid name on the normal ~45% branch. A constellation that implies
"collect all five" as a completable checklist would be lying; keep them as an odds-driven wildcard
tier excluded from completion percentage.

The seed is marked `completable: false`. Its detail sheet still lists owned and missing forms, but
`complete` is always false and `ratio` is `null`. `analyze()` excludes the seed and its five members
from completion totals (18 tracked seeds / 96 tracked members), and the atlas labels it
"luck tier · cannot be completed" rather than showing a completion bar.

Two further notes that shaped the revision:

- `shadow` is the Sonic crossover character (`parentTypes: ["Video game icons"]`, habitat `neon`),
  not an elemental shadow type. "Eclipse Puffle" therefore reads as Light + Sonic. Route-valid,
  theme-invalid — moved out of an elemental set and left here only as an odds entry.
- All five carry `breedable: false` yet are still rollable; the flag describes the line, not reachability.

### 19. Celestial Triads — revised to require a prerequisite step

nova (`ember`, `radiant`, `puffle_volt`) · tempest-bloom (`gale`, `bloom`, `water`) ·
eclipse-crystal (`dusk`, `radiant`, `crystal`) · forge-titan (`puffle_alloy`, `earth`, `fire`) ·
toxic-abyss (`dusk`, `tide`, `venom`)

All five part lists are valid element keys and all were pushed into `TRIBRID_RECIPES` /
`TRIBRID_NAMES` (14 tribrid names total). Revision: each member needs a **pre-built 2-element hybrid
of two of its three parts** before `tribridFor` can match; the merge that completes it succeeds on a
40% roll. The design must show the prerequisite hybrid, not a one-step recipe.

## Cut (2)

| Candidate | Why it fails |
|---|---|
| **Origin Nexus / Creator constellation** | `Origin Nexus Puffle` is the single `HYBRID_SPECIES` entry with no route: `pair: null`, no `parts`, `breedable: false`, absent from `HYBRID_LINES_BY_PAIR`, `HYBRID_SECRETS_BY_PAIR`, `TRIBRID_RECIPES` and `COMBOS`. Nothing in the game can produce it. |
| **Prismheart constellation** | `prismheart` has `pair: null` and is absent from `BREEDING_PAIRS`. Its only appearance in a merge is the fallback `pick(COMBOS.filter(c => !c.pair))` when a combo roll fires on a pair with no matching combo — no parent membership at all, so it cannot define a set. |

Draft members cut before acceptance: `jellyfish`, `seahorse`, `pufferfish` from Coral Reef. They are
collectible (egg 140/130/100) but their habitat memberships are `tide`/`dream`, `tide`/`crystal`,
`tide`/`ember` — none includes `reef`. Replaced with `starfish`, `crab`, `duck`, `captainx`.

## Do not claim

- No purchase, hatch, merge, or `setHome` was executed; validation is table/membership level only.
- Hybrid and combo outcomes are rolls. Only the *action* is exact, not the result.
- Secret species (36) are excluded from `TYPE_EGG_SPECIES` and have no `TYPE_EGG_PRICE`. They are
  not valid constellation members via the egg route, even though `Actions.buyTypeEgg` would not
  itself reject them.
- `setHome` performs no unlock check; only `homeScenePool()` gates the picker. Any constellation UI
  that shows a locked habitat as reachable must go through `Actions.claimGift()` first.
