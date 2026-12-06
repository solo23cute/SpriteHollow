# Pet systems — new follow-ups

Ranked by value to a keeper. None of these repeat the Hollowdex/Vault list in
`vault-followups.md`. Items 1–3 are started in this pass; the rest are scoped to
a first slice, not built.

| # | Idea | Why it is worth doing | First slice | Status |
| --- | --- | --- | --- | --- |
| 1 | **Daily wish per pet** | A 100-pet Hollow has no reason to open one specific pet today. One small ask a day (a cuddle, a snack, fetch, a nap) points the keeper at a pet and teaches the care verbs. | `careDailyWishFor()` (id + local day hash, stable across reloads), awarded once through `recordCare()`. | Shipped |
| 2 | **Needs forecast** | The bars drain silently; a keeper finds out a pet is starving after the fact. Showing “hungry in ~3h” uses the tick's own rates and turns maintenance into planning. | `careForecastFor()` + `careEtaLabel()`, printed in the care card. | Shipped |
| 3 | **Inherited bond** | Breeding now passes stats and genes; the emotional half of a pet was still reset to zero. A line that has been cared for should start warmer. | `bloodline.bond` = 20% of the parents' average, capped 20; child starts there. | Shipped |
| 4 | **Retired mentors** | `Actions.retire()` exists and retired pets then do nothing but block XP. Let an elder mentor one younger pet for a small XP bonus, so retiring is a role rather than a deletion. | A `mentorId` on the young pet, +10% XP while it is set and the mentor is retired; show it on both care cards. | Scoped |
| 5 | **Pet milestone diary** | `careLog` keeps the last 24 actions, not the moments a keeper remembers. A per-pet story (first merge, first illness cured, bond rung, first evolution) makes a long save readable. | `sprite.story` entries `{day, key, text}` capped at 30, sanitized in `normalizeSprite`; render in the collection detail. | Scoped |
| 6 | **Nest buddy playdates** | Pets only have a relationship with the keeper. Two nest pets that play together could build a mutual bond that pays a small team bonus in duels. | `sprite.buddies = { [id]: points }` from the existing `playCatch` path; a “Playdate” button on the nest card. | Scoped |
| 7 | **Bedtime routine** | Sleep exists (cycles, dreams, `isBedtime`) but has no rhythm: any nap is as good as any other. A consistent night-time bed routine could pay bonus energy and bond. | Track `lastBedKey` and pay a small bonus when the pet is put to bed during the night phase two days running. | Scoped |
| 8 | **Illness cause and prevention** | Sickness already has remedies, a doctor and contagion, but the player is rarely told *why* this pet got ill. A cause line (“caught it from Moss”, “out in the rain”) makes the system teachable. | `illness.cause` stamped at onset (`weather`, `contagion`, `food`), printed in the sick card with the matching prevention tip. | Scoped |
| 9 | **Acquired tastes** | Likes and dislikes are fixed per species, so a disliked dish stays disliked forever. Repeated exposure softening a dislike gives feeding a long arc. | `sprite.tastes = { [foodId]: count }`, dislike drops after 5 feedings; fold into `isDislikedFood()`. | Scoped |
| 10 | **Care plan (“do this next”)** | The care card reports a state, not an action. A ranked next-action list derived from the forecast would make the card answer “what now?”. | Derive from `careForecastFor()` + lowest bar; one button per row. | Scoped |
