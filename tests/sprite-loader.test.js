/* Sprite loader test. The runner copies tests/fixtures/broken_definition.json
   into assets/ and lists it in the index, so the loader really does walk a
   broken file on disk; these assertions then check that it is rejected loudly,
   that the healthy species still load, and that an archive-rarity species
   (broken_sprite, an Ultra) is accepted and registered. */

async function runSpriteLoaderTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    await spriteDataLoad();
    const errors = Array.isArray(SPRITE_DATA.errors) ? SPRITE_DATA.errors.map(String) : [];
    const broken = errors.filter((line) => line.indexOf('sprite_hollow_broken_definition') >= 0);

    add('broken file is reported', broken.length >= 1, broken[0] || 'no error recorded for the broken file');
    add('rejection names the bad rarity', broken.some((line) => /rarity/.test(line)), broken.find((line) => /rarity/.test(line)) || 'no rarity message');
    add('rejection names the unknown ability', broken.some((line) => /not_a_real_ability/.test(line)), broken.find((line) => /ability/.test(line)) || 'no ability message');
    add(
      'broken definition is not playable',
      !SPRITE_DATA.species.broken_definition && !(typeof BREEDS !== 'undefined' && BREEDS.broken_definition),
      SPRITE_DATA.species.broken_definition ? 'broken_definition was registered anyway' : ''
    );
    add('healthy species still load', Object.keys(SPRITE_DATA.species).length >= 28, Object.keys(SPRITE_DATA.species).length + ' species loaded');

    const ultra = SPRITE_DATA.species.broken_sprite;
    add('the ultra species loads and is playable',
      !!ultra && ultra.rarity === 'ultra' && Array.isArray(ultra.abilities)
        && ultra.abilities.length > 0 && ultra.abilities.every((ability) => !!(typeof ABILITY_TABLE !== 'undefined' && ABILITY_TABLE[ability])),
      ultra ? `${ultra.id} · ${ultra.rarity} · ${ultra.abilities.join(', ')}` : 'broken_sprite did not load');

    const good = validateSpeciesFile({ id: 'good_sprite', rarity: 'rare', abilities: ['float'] }, 'assets/sprite_hollow_good_sprite.json');
    add('a valid definition passes', good.length === 0, good.join('; '));

    const ultraOk = validateSpeciesFile({ id: 'ultra_sprite', rarity: 'ultra', abilities: ['float'] }, 'assets/sprite_hollow_ultra_sprite.json');
    add('ultra is an accepted archive rarity', ultraOk.length === 0, ultraOk.join('; '));

    const bad = validateSpeciesFile({ id: 'bad_sprite', rarity: 'unobtainium', abilities: ['float'] }, 'assets/sprite_hollow_bad_sprite.json');
    add('an invalid definition fails', bad.length >= 1, bad.join('; '));

    const mismatch = validateSpeciesFile({ id: 'wrong_sprite', rarity: 'rare', abilities: ['float'] }, 'assets/sprite_hollow_right_sprite.json');
    add('an id/filename mismatch fails', mismatch.length >= 1, mismatch.join('; '));
  } catch (err) {
    add('loader ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
