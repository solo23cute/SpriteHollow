/* Farwild regression test. Loads the real Hollow tables, so the check that a
   generated planet uses real species, foods, scenes, climates and weather is
   the same check the game relies on. */
function runFarwildTest() {
  const checks = [];
  const add = (name, ok, detail) => checks.push({ name, ok: !!ok, detail: detail || '' });
  try {
    /* ---------------- tables ---------------- */
    add('eleven dimensions, seventeen planet kinds, twenty-five cuisines',
      FARWILD_DIMENSION_KEYS.length === 11 && FARWILD_WORLD_KEYS.length === 17 && FARWILD_CUISINE_KEYS.length === 25,
      `${FARWILD_DIMENSION_KEYS.length} dimensions · ${FARWILD_WORLD_KEYS.length} worlds · ${FARWILD_CUISINE_KEYS.length} cuisines`);

    add('the dish shelf covers meals, snacks and drinks',
      FARWILD_DISH_KINDS.filter((kind) => kind.group === 'meal').length >= 22
        && FARWILD_DISH_KINDS.filter((kind) => kind.group === 'snack').length >= 15
        && FARWILD_DISH_KINDS.filter((kind) => kind.group === 'drink').length >= 16
        && FARWILD_KIND_KEYS.length === new Set(FARWILD_KIND_KEYS).size,
      FARWILD_DISH_KINDS.map((kind) => kind.group).join(','));

    const badWorldRefs = [];
    FARWILD_WORLD_KEYS.forEach((key) => {
      const world = FARWILD_WORLDS[key];
      world.scenes.forEach((scene) => { if (!SCENES[scene]) badWorldRefs.push(`${key}:scene:${scene}`); });
      world.climates.forEach((row) => { if (!CLIMATES[row]) badWorldRefs.push(`${key}:climate:${row}`); });
      world.weathers.forEach((row) => { if (!WEATHERS[row]) badWorldRefs.push(`${key}:weather:${row}`); });
      world.crops.forEach((row) => { if (!FOODS[row]) badWorldRefs.push(`${key}:crop:${row}`); });
    });
    add('every planet kind points only at real scenes, skies and foods',
      badWorldRefs.length === 0, badWorldRefs.slice(0, 6).join(', '));

    const badDimRefs = [];
    FARWILD_DIMENSION_KEYS.forEach((key) => {
      const dim = FARWILD_DIMENSIONS[key];
      dim.worlds.forEach((row) => { if (!FARWILD_WORLDS[row]) badDimRefs.push(`${key}:world:${row}`); });
      dim.climates.forEach((row) => { if (!CLIMATES[row]) badDimRefs.push(`${key}:climate:${row}`); });
      dim.weathers.forEach((row) => { if (!WEATHERS[row]) badDimRefs.push(`${key}:weather:${row}`); });
    });
    add('every dimension points only at real worlds and skies',
      badDimRefs.length === 0, badDimRefs.slice(0, 6).join(', '));

    const badKinds = FARWILD_DISH_KINDS
      .filter((kind) => !kind.foods.some((key) => FOODS[key]))
      .map((kind) => kind.key);
    add('every dish style can be eaten from the real pantry', badKinds.length === 0, badKinds.join(', '));
    add('every Farwild cuisine belongs to a real world-food region',
      FARWILD_CUISINE_KEYS.every((key) => WORLD_FOOD_REGIONS[FARWILD_CUISINES[key].region]),
      FARWILD_CUISINE_KEYS.map((key) => FARWILD_CUISINES[key].region).join(','));
    add('the apiary harvests a real pantry food', !!FOODS[FARWILD_HIVE_FOOD],
      `${FARWILD_HIVE_FOOD} · ${FOODS[FARWILD_HIVE_FOOD] && FOODS[FARWILD_HIVE_FOOD].name}`);

    /* ---------------- generation ---------------- */
    const one = farwildPlanet(424242);
    const two = farwildPlanet(424242);
    add('a planet is a pure function of its seed',
      JSON.stringify(one) === JSON.stringify(two) && one.seed === 424242,
      `${one.name} · ${one.biome}`);
    add('a different seed generates a different world',
      JSON.stringify(farwildPlanet(424243)) !== JSON.stringify(one),
      farwildPlanet(424243).name);

    const sample = farwildSector(999, 0, 8);
    const sweep = [];
    for (let seed = 1; seed <= 240; seed += 1) sweep.push(farwildPlanet(seed));
    sample.forEach((planet) => sweep.push(planet));

    const broken = [];
    sweep.forEach((planet) => {
      if (!SCENES[planet.scene]) broken.push(`${planet.seed}:scene`);
      if (!CLIMATES[planet.climate]) broken.push(`${planet.seed}:climate`);
      if (!WEATHERS[planet.weather]) broken.push(`${planet.seed}:weather`);
      if (!FARWILD_DIMENSIONS[planet.dimension]) broken.push(`${planet.seed}:dimension`);
      if (!FARWILD_WORLDS[planet.world]) broken.push(`${planet.seed}:world`);
      if (!FARWILD_CUISINES[planet.cuisine]) broken.push(`${planet.seed}:cuisine`);
      if (!FARWILD_CULTURES[planet.culture.key] || !FARWILD_RUINS[planet.ruin.key]) broken.push(`${planet.seed}:lore`);
      if (planet.life.length !== 4 || planet.crops.length !== 3 || planet.dishes.length !== 3) broken.push(`${planet.seed}:shape`);
      planet.life.forEach((row) => {
        if (!ELEMENTS[row.key]) broken.push(`${planet.seed}:life:${row.key}`);
        if (!row.name || !row.role) broken.push(`${planet.seed}:life-shape:${row.key}`);
      });
      planet.crops.forEach((key) => { if (!FOODS[key]) broken.push(`${planet.seed}:crop:${key}`); });
      planet.dishes.forEach((dish, index) => {
        if (!FOODS[dish.foodKey]) broken.push(`${planet.seed}:dish:${dish.foodKey}`);
        if (!dish.name || dish.index !== index) broken.push(`${planet.seed}:dish-name:${index}`);
        if (!FARWILD_CUISINES[dish.cuisine]) broken.push(`${planet.seed}:dish-cuisine:${dish.cuisine}`);
      });
      if (!planet.name || planet.name.length < 4) broken.push(`${planet.seed}:name`);
    });
    add('every generated planet is fully populated from real Hollow content',
      broken.length === 0, `${sweep.length} planets · ${broken.slice(0, 6).join(', ')}`);

    const sectors = farwildSector(777, 3, 8);
    const sectorAgain = farwildSector(777, 3, 8);
    const ids = sectors.map((planet) => planet.id);
    add('a sector is deterministic and its worlds are distinct',
      ids.join(',') === sectorAgain.map((planet) => planet.id).join(',')
        && new Set(ids).size === 8
        && new Set(sectors.map((planet) => planet.name)).size === 8,
      ids.join(','));

    const neighbours = [0, 1, 2, 3, 4].map((sector) => farwildSector(777, sector, 8)[0].id).join(',');
    add('charting the next sector moves the worlds', new Set(neighbours.split(',')).size === 5, neighbours);

    /* ---------------- discovery IDs ---------------- */
    const planet = farwildPlanet(31337);
    const idsForPlanet = farwildPlanetIds(planet);
    const unresolved = idsForPlanet.filter((id) => !farwildDiscoveryDetail(id));
    add('every ID a planet can file resolves back to a record',
      unresolved.length === 0 && new Set(idsForPlanet).size === idsForPlanet.length,
      `${idsForPlanet.length} IDs · ${unresolved.slice(0, 5).join(', ')}`);

    const kindsCovered = new Set(idsForPlanet.map((id) => id.slice(0, id.indexOf(':'))));
    add('a fully surveyed planet fills every codex kind',
      FARWILD_DISCOVERY_KINDS.every((row) => kindsCovered.has(row.key)),
      [...kindsCovered].join(','));

    add('junk discovery IDs are rejected',
      !farwildDiscoveryDetail('') && !farwildDiscoveryDetail('nope') && !farwildDiscoveryDetail('biome:not-a-scene')
        && !farwildDiscoveryDetail('planet:0') && !farwildDiscoveryDetail('dish:31337:99')
        && !farwildDiscoveryDetail('weather:magic') && !farwildDiscoveryDetail('life:not-a-species'),
      'all rejected');

    const dishDetail = farwildDiscoveryDetail(planet.dishes[0].id);
    add('a dish ID rebuilds the same dish name',
      dishDetail && dishDetail.label === planet.dishes[0].name,
      dishDetail && dishDetail.label);

    /* ---------------- save cleaning ---------------- */
    const clean = farwildClean({
      v: 99,
      seed: 123456,
      sector: 7,
      landed: [planet.seed, planet.seed, 0, -4, 'x', 999],
      discoveries: [planet.id, 'dimension:' + planet.dimension, planet.id, 'junk', 'biome:not-a-scene', 'crop:berry'],
      forage: { [planet.seed]: '2026-11-28', bad: '2026-11-28', 12: 'nope', 44: '2026-13-40' },
      landDay: '2026-11-28',
      landPaid: 99,
    });
    add('cleaning keeps real IDs, drops junk and de-duplicates',
      clean.seed === 123456 && clean.sector === 7
        && clean.landed.join(',') === `${planet.seed},999`
        && clean.discoveries.join(',') === `${planet.id},dimension:${planet.dimension},crop:berry`
        && Object.keys(clean.forage).join(',') === String(planet.seed)
        && clean.landDay === '2026-11-28' && clean.landPaid === FARWILD_LAND_DAILY
        && farwildClean({ landDay: '2026-02-30', landPaid: 2 }).landPaid === 0,
      JSON.stringify({ landed: clean.landed, discoveries: clean.discoveries, forage: clean.forage, landPaid: clean.landPaid }));

    const empty = farwildClean(null);
    add('a fresh save gets a positive seed and no progress',
      empty.seed > 0 && empty.sector === 0 && empty.landed.length === 0
        && empty.discoveries.length === 0 && Object.keys(empty.forage).length === 0,
      JSON.stringify(empty));
    add('the save stores IDs and facts only',
      Object.keys(empty).sort().join(',') === 'bosses,codexRewards,discoveries,forage,hives,landDay,landPaid,landed,pens,sector,seed,v'
        && farwildClean({ sector: -9, seed: 5 }).sector === 0,
      Object.keys(empty).join(','));

    /* ---------------- ranks ---------------- */
    const rank0 = farwildRank(0);
    const rank1 = farwildRank(1);
    const rankMid = farwildRank(70);
    const rankTop = farwildRank(2000);
    add('ranks are derived and always rise with discoveries',
      rank0.name === 'Dustwalker' && rank1.total === 1 && rankMid.total === 70
        && rankMid.index > rank1.index && rankTop.index === FARWILD_RANKS.length - 1,
      `${rank0.name} -> ${rankMid.name} -> ${rankTop.name}`);
    add('the last rank has no ceiling and keeps counting',
      rankTop.next === null && rankTop.progress === 1 && farwildRank(9999).tier === rankTop.tier,
      `${rankTop.tier} tiers`);

    /* ---------------- landing faucet ---------------- */
    const saved = farwildClean({ seed: 24680, sector: 0 });
    state.farwild = saved;
    state.theme.scene = 'grove';
    farwildCoins = 0;
    farwildXp = 0;
    farwildThemeOptions.length = 0;
    const landings = farwildSector(saved.seed, 0, FARWILD_SECTOR_SIZE).map((row) => Farwild.land(row.seed));
    add('new landings stop paying after the daily allowance',
      landings.filter((row) => row.coins === FARWILD_LAND_COINS).length === FARWILD_LAND_DAILY
        && landings.slice(FARWILD_LAND_DAILY).every((row) => row.first && row.coins === 0)
        && farwildCoins === FARWILD_LAND_COINS * FARWILD_LAND_DAILY
        && farwildXp === FARWILD_LAND_XP * FARWILD_LAND_DAILY,
      `${farwildCoins} coins · ${farwildXp} XP · ${saved.landPaid}/${FARWILD_LAND_DAILY}`);
    add('a Farwild landing never pays the district-travel reward',
      farwildThemeOptions.length > 0 && farwildThemeOptions.every((options) => options && options.reward === false),
      `${farwildThemeOptions.length} scene changes`);

    /* ---------------- expansion loops ---------------- */
    const firstPlanet = farwildSector(saved.seed, 0, FARWILD_SECTOR_SIZE)[0];
    const beforeSurvey = farwildCoins;
    const survey = Farwild.survey(firstPlanet.seed);
    add('the first survey of a biome pays its one-time bounty',
      survey.ok && survey.biomeBonus === FARWILD_BIOME_COINS && farwildCoins - beforeSurvey === FARWILD_BIOME_COINS,
      `${survey.biomeBonus} bonus · ${farwildCoins - beforeSurvey} coins`);

    const lifeA = Farwild.study(firstPlanet.seed, firstPlanet.life[0].key);
    const lifeB = Farwild.study(firstPlanet.seed, firstPlanet.life[1].key);
    const penA = Farwild.pen(firstPlanet.seed, firstPlanet.life[0].key);
    const penB = Farwild.pen(firstPlanet.seed, firstPlanet.life[1].key);
    add('a studied species can join a ranch pen and deepen forage',
      lifeA.first && lifeB.first && penA.ok && penB.ok
        && state.farwild.pens.length === 2
        && Farwild.forage(firstPlanet.seed).amount === 2,
      `${state.farwild.pens.length} pens · forage +${Math.floor(state.farwild.pens.length / 2)}`);

    let hivePlanet = null;
    for (let seed = 1; seed <= 900 && !hivePlanet; seed += 1) {
      const candidate = farwildPlanet(seed);
      if (farwildPlanetHasHive(candidate)) hivePlanet = candidate;
    }
    const hiveDay = new Date('2026-11-29T12:00:00');
    Farwild.land(hivePlanet.seed);
    const honeyBefore = Number(state.inventory.foods[FARWILD_HIVE_FOOD]) || 0;
    const bees = Farwild.keepBees(hivePlanet.seed, hiveDay);
    const beesAgain = Farwild.keepBees(hivePlanet.seed, hiveDay);
    add('an apiary yields honey once per local day',
      !!hivePlanet && bees.ok && beesAgain.ok === false && beesAgain.reason === 'today'
        && Number(state.inventory.foods[FARWILD_HIVE_FOOD]) === honeyBefore + 1,
      `${hivePlanet.name} · honey ${honeyBefore} -> ${Number(state.inventory.foods[FARWILD_HIVE_FOOD]) || 0}`);

    const codexBefore = farwildCoins;
    const codex = Farwild.claimCodex();
    add('codex milestones pay once and never again',
      codex.ok && codex.coins > 0 && farwildCoins - codexBefore === codex.coins
        && state.farwild.codexRewards.length === codex.claimed.length
        && Farwild.claimCodex().ok === false,
      `${codex.claimed.length} milestone(s) · +${codex.coins} coins`);

    Farwild.study(firstPlanet.seed, firstPlanet.life[2].key);
    const bossDish = firstPlanet.dishes[0];
    addFoodRaw(bossDish.foodKey, 1);
    Farwild.taste(firstPlanet.seed, 0);
    const bossBefore = farwildCoins;
    const boss = Farwild.faceBoss();
    add('a scouted sector boss pays once and marks the sector',
      boss.ok && boss.coins > 0 && farwildCoins - bossBefore === boss.coins
        && state.farwild.bosses.includes(state.farwild.sector)
        && Farwild.faceBoss().ok === false,
      `${boss.boss.name} · +${boss.coins} coins`);

    const share = Farwild.shareText(firstPlanet.seed);
    const sectorShare = Farwild.sectorShareText();
    add('a planet and a sector share a deterministic expedition note',
      share === Farwild.shareText(firstPlanet.seed) && share.includes(firstPlanet.name)
        && share.includes(`planet ${firstPlanet.seed}`) && sectorShare.includes(`sector ${state.farwild.sector + 1}`),
      `${share.split('\n').length} lines · ${sectorShare.split('\n').length} sector lines`);
  } catch (err) {
    add('farwild checks completed', false, err && err.message ? err.message : String(err));
  }
  return { pass: checks.every((check) => check.ok), checks };
}
