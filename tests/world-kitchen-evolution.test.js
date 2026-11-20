/* World Kitchen evolution regression.

   This runs inside the real game frame with a disposable save. It checks the
   food-to-affinity path, the regional form choice and the old diet path in the
   same seeded state, so a future change cannot make one evolution track pass by
   quietly breaking the other. */

async function runWorldKitchenEvolutionTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const close = () => {
    if (typeof closeAllOverlays === 'function') closeAllOverlays();
  };
  const dietFormIds = ['dragon', 'fairy', 'ghoul', 'titan', 'leviathan', 'seraph', 'wraith', 'golem'];

  try {
    const regionalForms = Object.values(EVOLUTION_FORMS).filter((form) => form.cuisine);
    const regionalIds = regionalForms.map((form) => form.id);
    const regionKeys = Object.keys(CUISINE_PATHS);

    add('eight World Kitchen cuisines are defined', regionKeys.length === 8, regionKeys.join(', '));
    add('eight regional forms are registered', regionalForms.length === 8, regionalIds.join(', '));
    add('every cuisine has exactly one regional form',
      regionKeys.every((region) => cuisineEvolutionForms(region).length === 1),
      regionKeys.map((region) => `${region}:${cuisineEvolutionForms(region).length}`).join(' · '));
    add('regional form ids are unique',
      new Set(regionalIds).size === regionalIds.length, regionalIds.join(', '));
    add('every regional form names a real cuisine',
      regionalForms.every((form) => CUISINE_PATHS[form.cuisine] && WORLD_FOOD_REGIONS[form.cuisine]));
    add('every regional form has a power and a favourite dish',
      regionalForms.every((form) => form.power && form.power.name && form.favorite && FOODS[form.favorite]));
    add('every regional favourite is a dish from that region',
      regionalForms.every((form) => FOODS[form.favorite].region === form.cuisine),
      regionalForms.map((form) => `${form.id}:${form.favorite}`).join(' · '));
    add('every World Kitchen dish maps to a known cuisine',
      WORLD_FOOD_KEYS.every((key) => !WORLD_FOODS[key].region || CUISINE_PATHS[WORLD_FOODS[key].region]));

    add('the original eight diet forms are still registered',
      dietFormIds.every((id) => EVOLUTION_FORMS[id] && EVOLUTION_FORMS[id].diet && !EVOLUTION_FORMS[id].cuisine),
      dietFormIds.join(', '));
    add('the original diet forms still cover all four paths',
      ['hearty', 'sweet', 'eerie', 'wild'].every((path) => dietFormIds.filter((id) => EVOLUTION_FORMS[id].diet === path).length === 2));

    /* Pure gain checks: no state mutation and no UI dependency. */
    const plain = { cuisine: {} };
    const jollof = cuisineGainRaw(plain, 'jollof');
    add('a World Kitchen dish raises its own regional cuisine',
      jollof && jollof.region === 'africa' && jollof.before === 0 && jollof.after === 1 && jollof.gain === 1,
      JSON.stringify(jollof));
    const feast = cuisineGainRaw({ cuisine: {} }, 'moambe');
    add('a regional feast grants two cuisine points',
      feast && feast.region === 'africa' && feast.after === 2 && feast.gain === 2,
      JSON.stringify(feast));
    add('a non-World dish grants no cuisine',
      cuisineGainRaw({ cuisine: {} }, 'berry') === null);
    add('breed favourites still count as favourites', isFavoriteFood({ breed: 'floof' }, 'pop') === true);
    add('regional forms recognise their own favourite dish',
      isFavoriteFood({ form: 'savanna' }, 'moambe') === true);

    const cuisineSprite = findSprite('cuisine-test');
    const dietSprite = findSprite('diet-test');
    add('both seeded evolution sprouts exist', !!cuisineSprite && !!dietSprite);

    const fed = Actions.feedStock(cuisineSprite.id, 'jollof');
    add('pantry feeding advances cuisine through the real action',
      fed.ok && fed.cuisine && fed.cuisine.region === 'africa'
        && fed.cuisine.before === 11 && fed.cuisine.after === 12,
      JSON.stringify(fed.cuisine || null));
    add('the same feed still advances the old diet path',
      fed.diet && fed.diet.path === 'hearty' && fed.diet.after >= 2 && cuisineSprite.diet.hearty >= 2,
      JSON.stringify(fed.diet || null));

    /* The regional choice must appear on the real sprite-detail sheet. */
    close();
    openSpriteDetail(cuisineSprite.id);
    await sleep(120);
    const cuisineButton = document.querySelector('[data-evolve="savanna"]');
    add('a full regional cuisine exposes its evolve button', !!cuisineButton);
    add('the regional picker does not offer a diet form',
      !!cuisineButton && !document.querySelector('[data-evolve="dragon"]'));

    document.body.classList.add('reduce-motion');
    cuisineButton?.click();
    await sleep(700);
    add('clicking the regional button applies the regional form',
      cuisineSprite.form === 'savanna' && cuisineSprite.size === 'large',
      `form=${cuisineSprite.form} size=${cuisineSprite.size}`);
    add('the regional evolution result names the new form',
      String(document.body.innerText || '').includes('Sunmane'));
    close();
    document.body.classList.remove('reduce-motion');

    /* The diet path must remain a separate, working choice. */
    openSpriteDetail(dietSprite.id);
    await sleep(120);
    const dietButton = document.querySelector('[data-evolve="dragon"]');
    add('the old diet form still exposes its evolve button', !!dietButton);
    add('the diet picker does not offer a regional form',
      !!dietButton && !document.querySelector('[data-evolve="savanna"]'));
    close();

    const wrongTrack = Actions.evolve(dietSprite.id, 'koi');
    add('a regional form rejects a diet-only sprite', wrongTrack.reason === 'cuisine', wrongTrack.reason);
    const dietEvolved = Actions.evolve(dietSprite.id, 'dragon');
    add('the original diet evolution still succeeds with full hearty affinity',
      dietEvolved.ok && dietSprite.form === 'dragon',
      JSON.stringify({ ok: dietEvolved.ok, reason: dietEvolved.reason || null, form: dietSprite.form }));
    close();

    const hydrated = hydrateSave(JSON.parse(JSON.stringify(state)));
    const savedCuisine = hydrated.sprites.find((sprite) => sprite.id === 'cuisine-test');
    const savedDiet = hydrated.sprites.find((sprite) => sprite.id === 'diet-test');
    add('cuisine progress and the regional form survive a save round-trip',
      savedCuisine && savedCuisine.cuisine.africa === 12 && savedCuisine.form === 'savanna');
    add('the old diet affinity and form survive a save round-trip',
      savedDiet && savedDiet.diet.hearty >= 12 && savedDiet.form === 'dragon');

    const legacy = JSON.parse(JSON.stringify(state));
    legacy.sprites.forEach((sprite) => delete sprite.cuisine);
    const hydratedLegacy = hydrateSave(legacy);
    const legacySprite = hydratedLegacy.sprites.find((sprite) => sprite.id === 'diet-test');
    add('older saves without cuisine data gain eight empty cuisines',
      legacySprite && Object.keys(legacySprite.cuisine).length === 8
        && Object.values(legacySprite.cuisine).every((value) => value === 0));
    add('older saves keep their existing diet progress',
      legacySprite && legacySprite.diet.hearty >= 12);
  } catch (err) {
    add('World Kitchen evolution regression completed', false, err && err.stack ? err.stack : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
