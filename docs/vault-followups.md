# Everything Vault — ranked follow-ups

The vault page (`codex.html`) is a destination, not yet part of a save. These are
the next pieces, ranked by value. Four are shipped; the rest have their first
step written down so the next change can start from here.

Status legend: **shipped** · **open** (first step recorded, no code yet).

| # | Follow-up | Why | Status |
| --- | --- | --- | --- |
| 1 | Vault eggs hatch into a real Hollow save | The vault's puffles should be keepable in the game, not just the page | shipped (writes the v2 save) |
| 2 | Shareable puffle links | A link per puffle makes 20,000 records sendable | shipped (deep link + copy) |
| 3 | Field-token search | 20,000 records need `mood:`/`breed:` narrowing | shipped |
| 4 | Vault census on the Families tab | Shows coverage instead of claiming it | shipped |
| 5 | Vault of the day | A daily reason to return; ties to a home card later | shipped (page only) |
| 6 | Save export / import | Carry hatched puffles between devices with no account | open |
| 7 | Per-puffle share image | A link needs a picture; the card is the unit | open |
| 8 | Accessibility pass | Blink/emote now honour reduced motion; keyboard care and labels still open | shipped (reduced motion) |
| 9 | Lazy art and virtualized grid | 20,000 records and 48 SVGs per page is heavy on phones | open |
| 10 | Offline vault | Static, deterministic content that can work with no network | open |
| 11 | Shared renderer with the game | One face in three places will drift | open |
| 12 | Vault egg economy | Daily-limited eggs give hatching stakes without pay-to-win | open |

## First steps

1. **Egg bridge.** Shipped: `codex.html` writes the puffle straight into
   `sprite-hollow.save.v2` with a vault-derived id, mirrors the active slot, and
   `tests/run_vault_hatch_test.py` proves a seeded disposable save boots in the
   game with the puffle in the Nest. A vault-only breed still has to be
   registered in `BREEDS` before it can hatch.
2. **Share images.** Rasterize the card SVG to a 1200×630 canvas in the page and
   offer a download; no server needed.
6. **Passport.** Export `sh_vault_hatched` as JSON with each puffle's seed; import
   validates the seed and rebuilds the same puffle before adding it.
7. **Keyboard care.** Pat/Hatch/care buttons already are buttons; add a focus
   style, arrow-key movement across the state row, and announce the reaction line
   in a live region.
9. **Performance.** Build each tab's records on first use instead of all 20,000 at
   load, then feed the grid from an IntersectionObserver like the game's LazyGrid.
10. **Offline.** Precache `codex.html`, `codex-breeds.js` and the shared CSS in the
    service worker with a network-first shell.
11. **Shared renderer.** Extract the eye/brow/mouth code into one module, with the
    expression table as data both the page and `src/sprites.js` read.
12. **Economy.** One free vault egg per day, extra from play; the contents are the
    deterministic puffle for (day, save), so the roll is fair and checkable.
