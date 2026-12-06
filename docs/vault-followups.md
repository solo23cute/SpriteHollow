# Hollowdex & Sprite Hollow — ranked follow-ups

Ranked by what a player gets, across both surfaces: the Everything Vault and
Hollowdex pages, and the game the records hatch into. **Shipped** marks work in
this tree; **started** marks a first slice in code with the rest recorded;
**open** is a first step with no code yet.

| # | Follow-up | Why it is worth doing | Status |
| --- | --- | --- | --- |
| 1 | Every record opens and hatches | Half the catalogue was unreachable: the stage only read the Vault tab, and no grid card could be opened. Base puffles now stage, deep-link, share and hatch under their own ids. | shipped |
| 2 | Provenance that survives | A hatch made before the battle sheet existed, or restored from an old backup, silently fell back to generic element stats. The sheet is now rebuilt from the record number on load, and a gate proves every minted number fits the game's caps. | shipped |
| 3 | The Monarch trial | The showcase printed the Monarch's 999,999,999 HP spec but nothing could fight it. Shipped: the Hollowdex block's **⚔️ Challenge the Monarch** opens `index.html#monarch-trial`, which fights a duel opponent parsed from the shared `src/monarch-record.js` spec (never summoning `#10000000`) and pays the First Puffle relic once. Optional: nothing gates on it. | shipped |
| 4 | Record-class duels | A printed sheet is orders of magnitude above an ordinary pet, so every duel was a guaranteed win. Shipped: `puffleDuelMatchup()` lifts a lower-band opponent's resolve pool and power to the player's own (a 1M-HP record now needs 4 clean hits and faces a rival that needs 4 back), the Hollow Duel picker and stage use the matched profile, the card table is printed at the pet's band, and the result card names the class. | shipped |
| 5 | The record card in the sprite sheet | The seven stats change fights now, but the game showed them nowhere. The companion codex's Combat row now opens with the record number and tier, so the cause is visible beside the pet. | shipped |
| 6 | Hollowdex ledger and coverage marks | The save knows which records were hatched; the Hollowdex page now shows the player's own slice (count, tier spread, strongest sheet) across **every local Hollow**, not only the live save. Milestone rewards are the next step. | started |
| 7 | The Vault gate in the Nest | Hatching still means leaving the game for a page. Shipped: the Nest prints the next unminted record's name, tier and sheet, and mints it as an egg for coins from a shared `src/vault-records.js` roll that `tests/run_vault_gate_test.py` compares with `codex.html`'s live `__everything.VAULT`. | shipped |
| 8 | Per-puffle share image | A link needs a picture; the card is the unit. Rasterize the card SVG to 1200×630 in-page, no server. | open |
| 9 | Save passport (export / import) | Carries minted and hatched records between devices with no account, and makes idea 2's repair matter on a fresh install. Shipped: Save backup's **🛂 Vault passport** exports Vault records as JSON (record number, roll seed, sprite or egg snapshot, printed sheet) and imports only the missing records into the Hollow already on the device. `tests/run_save_passport_test.py` moves #03358 and a minted egg from one disposable save to another, reloads, and proves the seven-number sheet survives. | shipped |
| 10 | Batch hatch | Hatching a team one record at a time is the slowest part of using the vault; select several and write them in one save pass. | open |
| 11 | Lazy art and a virtualized grid | 20,000 records and 48 SVGs per page is heavy on phones; build a tab's records on first use and feed the grid from an observer. | open |
| 12 | Offline vault | Static, deterministic content that should open with no network; precache the page, breeds data and shared CSS. | open |
| 13 | Shared face renderer | One face drawn in three places will drift; extract the eye/brow/mouth code and the expression table as shared data. | open |
| 14 | Vault egg economy | One free record egg a day, extra from play; the contents are deterministic for (day, save), so the roll is fair and checkable. | open |

## First steps

1. **Reachability.** Shipped: `showStage(index, tab)` reads the tab's rows, grid
   cards carry `data-open` and open on click or Enter/Space, hashes are
   `#p#####` (Vault) and `#b#####` (Base), and hatches are `sp_vault_#####` or
   `sp_base_#####` with a matching `Vault #`/`Base #` label.
2. **Provenance.** Shipped: `repairHollowSheets()` rebuilds an incomplete
   `hollowdex` block from the record and writes the save (and the active slot)
   once, skipping a save that is mid-write. `tests/codex-hatch-test.html` seeds a
   pre-bridge sprite, boots the vault over it, and asserts the rebuilt numbers
   match the record; the same suite walks all 20,000 records against the caps
   `normalizeHollowdexStats()` enforces.
3. **Monarch trial.** Shipped: `src/monarch-record.js` owns the printed core
   strings (`999,999,999` HP, `999,999` combat line, `Infinite` luck → the 9,999
   sheet cap), and both `hollowdex.html` and the game read it. The block's
   Challenge button links to `index.html#monarch-trial`; `openMonarchTrial()`
   builds a `PUFFLE_BRUTE_PROFILE`-shaped Chromatic-class opponent from those
   stats and starts the Hollow Duel directly, with no sprite `#10000000` in the
   save. A win pays the First Puffle relic once (`Actions.claimMonarchRelic()`),
   and the trial is optional: no progress, unlock or screen waits on it.
4. **Record class.** Shipped: `hollowdexRecordClass()` maps a sheet to the vault
   HP ladder and `puffleBattleProfile` carries `recordClass`; a mismatch is
   lifted by `puffleDuelMatchup()` and named in one note on the picker chip, the
   duel stage and the result card. Two ordinary pets are never marked.
5. **Record card.** Shipped: `codexRecordLine()` prefixes the Combat row with
   `Vault record #03358 · Radioactive` (or `Base …`), and the existing row still
   prints HP/ATK/DEF/MAG/SPD/RES/LCK and Power.
6. **Ledger.** Started: the Hollowdex page reads `sprite-hollow.save.v2` and
   prints "N of 20,000 records hatched · tier spread · strongest sheet". Next:
   pay a milestone every 10 records from the game's own save (`window.` ledger
   helper so both surfaces share one count).
7. **Gate.** Shipped: `src/vault-records.js` repeats the page's
   `hash`/`mulberry32` stream, tier ladder and stat bands, so a number always
   mints the same name, look, needs and sheet. `Actions.mintVaultEgg()` charges
   `150 + tier rank × 50`, stamps `vaultNumber` and the printed `hollowdex` on a
   `stage:'egg'` sprite, and skips every number already in the save (by stamp,
   sheet, label or `sp_vault_#####` id). The suite mints `#00001` twice, hatches
   both, reloads through `normalizeSprite()`, and compares the sheet with the
   page's own record.
8. **Share image.** Rasterize the card SVG to a 1200×630 canvas and offer a
   download.
9. **Passport.** Shipped: `src/save-passport.js` exports each Vault record's
   number, roll seed (`vault|N-1`), sprite/egg snapshot and printed sheet as
   JSON. Import validates the seed against the record, rebuilds the puffle or
   egg from the vault roll, re-stamps the seven-number sheet from that record,
   and adds only records the Hollow does not already hold. The Save backup
   sheet's **🛂 Vault passport** carries it; `tests/run_save_passport_test.py`
   proves the round trip for a hatched puffle and a minted egg across two
   disposable saves, a reload, a duplicate import and a tampered sheet.
10. **Batch hatch.** Multi-select on the grid, one save read/write, one summary
    of what landed in the Nest.
11. **Performance.** Build each tab's records on first use, then feed the grid
    from an IntersectionObserver like the game's LazyGrid.
12. **Offline.** Precache `codex.html`, `codex-breeds.js` and the shared CSS in
    the service worker with a network-first shell.
13. **Shared renderer.** Extract the eye/brow/mouth code into one module, with
    the expression table as data both the page and `src/sprites.js` read.
14. **Economy.** One free vault egg per day, extra from play; the contents are
    the deterministic puffle for (day, save).

## New follow-ups (none of the above)

Ranked by value to a player, with the first slice noted. Items 1–3 are started
in this pass; the rest are scoped, not built.

| # | Idea | Why it matters | First slice |
| --- | --- | --- | --- |
| 1 | **Mutation levels that fight** | Breeding now prints a level, but a number nobody can use is decoration. Each level lifts the battle line 3% (cap 9), so a dynasty reads as stronger in duels. | Shipped: `puffleBattleProfile().mutationLevel`, covered by `run_breed_inherit_test`. |
| 2 | **Pedigree card for every bred puffle** | Inheritance is invisible beyond one codex row; players cannot see who the parents were once they are renamed or released. | Shipped: `bloodline.parentInfo` snapshots + `lineageCardHTML` in the collection. |
| 3 | **Vault: only unhatched + In Hollow badge** | 20,000 records with no way to see what is still missing from your Hollow. | Shipped in `codex.html`; covered by `run_vault_hatch_test`. |
| 4 | **One record → battle projection** | Hollowdex numbers, codex numbers and duel numbers are computed in three places and can drift (we already found a tier label and a class band disagreeing). One function plus a drift test. | Compare `record.stats.numbers` against `hollowdexBattleStats` for every record in the hatch suite. |
| 5 | **Record-class matchmaking** | A vault record has a class band (`Mortal … Candy Skull`); duels ignore it, so a record can meet a starter. **Shipped:** `puffleDuelMatchup()` matches pool-to-pool and power-to-power, both duels read it, result cards name the band. | Follow-up: a class-rival button that draws a catalogue record in the same band. |
| 6 | **Hollowdex compare mode** | The catalogue has no way to answer "which of these two is better". Two numbers side by side, stat deltas, same family/rarity highlighted. | A compare row on the stage: pin one record, open another. |
| 7 | **Champion blood, not boss blood** | A child of a 1M-HP record inherits 20–33% of that sheet and trivialises early play. Record parents need a visible tier and a matchmaking consequence. | Stamp `bloodline.tier` from the strongest parent's record class. |
| 8 | **Lineage-aware breeding** | Nothing stops pairing siblings or the same two parents forever; no cost, no diversity signal. | Show shared-parent and sibling badges on the pair page before merging. |
| 9 | **Mutation library** | 13 mutations exist; their odds, levels and what they pass on are not documented anywhere in-game. | One card listing each mutation, its level cap and its visual. |
| 10 | **Dynasty browser** | Bloodlines are one generation deep; a keeper with 200 puffles cannot see family groups. | Group the Nest by shared parent ids and show the largest lines. |
| 11 | **Vault record audit** | A record's sheet is its battle identity, and it can drift without an error: an old backup lacks it, a restored save carries another roll's numbers, a past hatch leaves two sprites stamped with one record. The codex page only rebuilds an incomplete sheet when that page is opened. | **Shipped:** `src/vault-ledger.js` audits every vault-looking sprite in the game and Hollow Health's **Vault records** card rebuilds only what the record proves, while reporting duplicates and unnumbered sprites without deleting a puffle. `tests/run_vault_ledger_test.py` seeds all four failure modes, repairs, and checks the save. |
| 12 | **Vault passport for eggs** | Minting costs coins, and a minted but unhatched egg used to be stranded on the phone it was minted on. | **Shipped:** passports carry eggs with their hatch progress and rebuild them as eggs on import; `run_save_passport_test.py` round-trips a hatched puffle and a minted egg, through a save and a reload. |
| 13 | **Hollowdex across every Hollow** | The game keeps four save slots, but the Hollowdex read only the live save, so a second Hollow's records vanished from coverage and the count was false. | **Shipped:** the ledger reads the live save plus every slot, skips the active slot's duplicate copy, counts each record once and prints a per-Hollow split. `tests/run_hollowdex_ledger_test.py` seeds three Hollows and a corrupt slot. |

## Already shipped before this list

| Follow-up | Notes |
| --- | --- |
| Vault eggs hatch into a real Hollow save | Writes the v2 save with a vault-derived id; proven by `tests/run_vault_hatch_test.py`. |
| Shareable puffle links | Deep link + copy, for both puffle tabs. |
| Field-token search | `mood:`/`breed:`/`tier:` and friends narrow 20,000 records. |
| Vault census on the Families tab | Shows coverage instead of claiming it. |
| Vault of the day | A daily reason to return; page only. |
| Reduced motion | Blink/emote honour it, and cards now open from the keyboard. |
| Hollowdex sheets in battle | A vault hatch's seven core stats drive strike, resolve, crit and Hollow Duel hearts; the showcase prints the Monarch's spec without summoning it. |
