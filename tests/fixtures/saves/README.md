# Save fixtures

`legacy-compat-current.json` is the archived v2 save used by the schema
regression. The game has always written `sprite-hollow.save.v2` with `v: 2`;
there are no real v0 or v1 saves to migrate.

The schema test also normalizes the archived v2 fixtures under
`tests/fixtures/constellations/` (empty, partial, and fusion-ready saves).

The same archived save is covered in the three formats accepted by
`parseSaveCode()`:

- `legacy-compat-current.json` — raw JSON.
- `legacy-compat-current.sh-save-1.txt` — `SH-save-1:` followed by base64 JSON.
- `legacy-compat-current.sh-save-2.txt` — `SH-save-2:` followed by base64 of raw DEFLATE
  (`deflate-raw`) bytes.

All three decode to the same v2 envelope. `legacy-compat-leaf-home.json` and
`legacy-compat-weather-off.json` cover the two legacy field shapes that the
single pre-v2 compatibility pass folds: leaf-home cooldowns become
`speciesHomes`, and the boolean `world.weatherOff` becomes `world.weather: "off"`.
They are still v2 envelopes; they are not v0 or v1 fixtures.

`legacy-compat-broken.json` remains the invalid-shape case used to check that a
non-array `sprites` field is rejected.

There is no version-step migration chain. A future schema change must add a
captured fixture from a real affected save before introducing a new version and
migration step.
