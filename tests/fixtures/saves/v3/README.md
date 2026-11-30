# v3 save fixtures

Every `*-v2.json` here is a captured v2 envelope used by the v2 → v3 migration
tests. The v2 files are never rewritten by the migration: the migration reads
them once, stages a v3 draft under `sprite-hollow.save.v3.pending`, and leaves
the original bytes as the rollback image.

- `fresh-v2.json` — an established v2 Hollow with no `longGame.keeper`.
- `keeper-5-claimed-v2.json` — level 5, Meadow Scout claimed, one cosmetic.
- `keeper-12-unclaimed-10-v2.json` — level 12, level 10 still unclaimed, two
  spent allocation points and 900 coins.
- `keeper-all-claimed-v2.json` — level 500,000 with all five Keeper claims.
- `legacy-leaf-home-v2.json` — the legacy leaf-home shape, folded by the v2
  compatibility pass before migration.
- `legacy-weather-off-v2.json` — the legacy boolean `world.weatherOff` shape.
- `corrupt-v2.txt` — truncated v2 JSON for the refusal path.
- `corrupt-v3.txt` — structurally valid v3 with a malformed claim record for
  the quarantine/fallback path.
- `fresh-v3.json` — a valid fresh v3 envelope for the schema tests.

`manifest.json` locks each file's byte length, SHA-256 and the FNV-1a 32
checksum used by `SaveSchemaV3.checksum`. The fixture test fails if a file's
bytes or checksum drift from that manifest.
