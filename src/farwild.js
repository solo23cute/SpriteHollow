/* The Farwild — game actions.

   Save shape (state.farwild):
   { v, seed, sector, landed, discoveries, forage, hives, pens, bosses,
     codexRewards, landDay, landPaid }.
   `discoveries` holds IDs only; `landed` holds planet seeds; `forage` and
   `hives` remember a local day per planet; `pens` holds `seed:species` keys;
   `bosses` holds cleared sector indices; `codexRewards` holds claimed milestone
   thresholds. Nothing derived (ranks, counts, planet details) is stored. */

function farwildSave() {
  if (!state.farwild || typeof state.farwild !== 'object') state.farwild = farwildClean(null);
  const saved = state.farwild;
  /* A save cleaned by an older build can reach an action before it is merged;
     give the expansion slices their empty shapes rather than throwing. */
  if (!Array.isArray(saved.pens)) saved.pens = [];
  if (!Array.isArray(saved.bosses)) saved.bosses = [];
  if (!Array.isArray(saved.codexRewards)) saved.codexRewards = [];
  if (!saved.hives || typeof saved.hives !== 'object') saved.hives = {};
  return saved;
}

function farwildDayKey(now) {
  const date = now instanceof Date ? now : new Date(now || Date.now());
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function farwildLandRewardsLeft(saved) {
  const current = saved && typeof saved === 'object' ? saved : farwildSave();
  const paid = current.landDay === farwildDayKey()
    ? Math.max(0, Math.floor(Number(current.landPaid) || 0))
    : 0;
  return Math.max(0, FARWILD_LAND_DAILY - paid);
}

function farwildCommit(action, detail) {
  if (typeof commit === 'function') commit('farwild', { action, ...(detail || {}) });
}

function farwildNote(id) {
  const saved = farwildSave();
  if (!id || saved.discoveries.includes(id)) return false;
  if (saved.discoveries.length >= FARWILD_DISCOVERY_CAP) return false;
  if (!farwildDiscoveryDetail(id)) return false;
  saved.discoveries.push(id);
  /* A biome is a place, not a collectible: filing its first survey pays the
     one-time bounty here so every route that records a biome agrees. */
  if (id.startsWith('biome:')) {
    if (typeof addCoinsRaw === 'function') addCoinsRaw(FARWILD_BIOME_COINS);
    if (typeof awardKeeperXpRaw === 'function') awardKeeperXpRaw(FARWILD_BIOME_XP, 'exploration');
  }
  return true;
}

function farwildCounts() {
  const saved = farwildSave();
  const counts = { total: saved.discoveries.length };
  FARWILD_DISCOVERY_KINDS.forEach((row) => { counts[row.key] = 0; });
  saved.discoveries.forEach((id) => {
    const kind = id.slice(0, id.indexOf(':'));
    if (Object.prototype.hasOwnProperty.call(counts, kind)) counts[kind] += 1;
  });
  return counts;
}

function farwildBossProgress(saved, boss) {
  const planets = farwildSector(saved.seed, saved.sector, FARWILD_SECTOR_SIZE);
  const landed = planets.filter((planet) => saved.landed.includes(planet.seed)).length;
  const studied = new Set();
  const tasted = new Set();
  planets.forEach((planet) => {
    if (!saved.landed.includes(planet.seed)) return;
    planet.life.forEach((row) => {
      if (saved.discoveries.includes(`life:${row.key}`)) studied.add(row.key);
    });
    planet.dishes.forEach((dish) => {
      if (saved.discoveries.includes(dish.id)) tasted.add(dish.id);
    });
  });
  const progress = { landed, studied: studied.size, tasted: tasted.size };
  const need = {
    landed: Math.max(0, boss.requirement.landed - progress.landed),
    studied: Math.max(0, boss.requirement.studied - progress.studied),
    tasted: Math.max(0, boss.requirement.tasted - progress.tasted),
  };
  return { ...progress, need, ready: need.landed === 0 && need.studied === 0 && need.tasted === 0 };
}

function farwildCodexStatus(saved) {
  const count = saved.discoveries.length;
  const claimed = new Set(saved.codexRewards || []);
  const claimable = FARWILD_CODEX_REWARDS.filter((row) => count >= row.at && !claimed.has(row.at));
  const next = FARWILD_CODEX_REWARDS.find((row) => !claimed.has(row.at)) || null;
  return { count, claimable, next, claimed: claimed.size };
}

const Farwild = {
  save: farwildSave,

  planet(seed) {
    return farwildPlanet(seed);
  },

  planets() {
    const saved = farwildSave();
    return farwildSector(saved.seed, saved.sector, FARWILD_SECTOR_SIZE);
  },

  sector() {
    const saved = farwildSave();
    return { seed: saved.seed, index: saved.sector, planets: farwildSector(saved.seed, saved.sector, FARWILD_SECTOR_SIZE) };
  },

  rank() {
    return farwildRank(farwildSave().discoveries.length);
  },

  counts: farwildCounts,

  discovered(id) {
    return farwildSave().discoveries.includes(id);
  },

  landed(seed) {
    return farwildSave().landed.includes(Math.floor(Number(seed) || 0));
  },

  chart() {
    const saved = farwildSave();
    saved.sector += 1;
    farwildCommit('chart', { sector: saved.sector });
    return { ok: true, sector: saved.sector, planets: farwildSector(saved.seed, saved.sector, FARWILD_SECTOR_SIZE) };
  },

  back() {
    const saved = farwildSave();
    if (saved.sector <= 0) return { ok: false, reason: 'first' };
    saved.sector -= 1;
    farwildCommit('back', { sector: saved.sector });
    return { ok: true, sector: saved.sector, planets: farwildSector(saved.seed, saved.sector, FARWILD_SECTOR_SIZE) };
  },

  /* Landing is the one action that changes the Hollow itself: the planet's
     scene, climate and sky become the live scene, climate and sky. */
  land(seed) {
    const planet = farwildPlanet(seed);
    const saved = farwildSave();
    const first = !saved.landed.includes(planet.seed);
    if (first) saved.landed.push(planet.seed);

    if (typeof Actions !== 'undefined' && Actions) {
      if (state.theme && state.theme.scene !== planet.scene && typeof Actions.setTheme === 'function') {
        /* Farwild landings set the scene but do not pay the district-travel
           reward: charting is endless, so that would be a second faucet. */
        Actions.setTheme({ scene: planet.scene }, { reward: false });
      }
      if (typeof Actions.setClimate === 'function') Actions.setClimate(planet.climate);
      if (typeof Actions.setWeather === 'function') Actions.setWeather(planet.weather);
    }

    const day = farwildDayKey();
    if (saved.landDay !== day) { saved.landDay = day; saved.landPaid = 0; }
    let paid = false;
    if (first) {
      farwildNote(planet.id);
      farwildNote(`dimension:${planet.dimension}`);
      if (saved.landPaid < FARWILD_LAND_DAILY) {
        saved.landPaid += 1;
        if (typeof addCoinsRaw === 'function') addCoinsRaw(FARWILD_LAND_COINS);
        if (typeof awardKeeperXpRaw === 'function') awardKeeperXpRaw(FARWILD_LAND_XP, 'exploration');
        paid = true;
      }
    }
    farwildCommit('land', { planet: planet.seed, first, paid });
    return { ok: true, planet, first, coins: paid ? FARWILD_LAND_COINS : 0, xp: paid ? FARWILD_LAND_XP : 0 };
  },

  /* Surveying records what the planet actually is: its biome, climate, sky,
     culture and the ruin you can see from the landing field. */
  survey(seed) {
    const planet = farwildPlanet(seed);
    const saved = farwildSave();
    if (!saved.landed.includes(planet.seed)) return { ok: false, reason: 'land' };
    const ids = [
      `biome:${planet.scene}`,
      `climate:${planet.climate}`,
      `weather:${planet.weather}`,
      `cuisine:${planet.cuisine}`,
      `culture:${planet.culture.key}`,
      `ruin:${planet.ruin.key}`,
    ];
    const found = ids.filter((id) => farwildNote(id));
    const biomeBonus = found.filter((id) => id.startsWith('biome:')).length * FARWILD_BIOME_COINS;
    if (found.length) {
      if (typeof awardKeeperXpRaw === 'function') awardKeeperXpRaw(2 * found.length, 'exploration');
      farwildCommit('survey', { planet: planet.seed, found: found.length, biomeBonus });
    }
    return { ok: true, planet, found: found.length, ids: found, biomeBonus };
  },

  study(seed, speciesKey) {
    const planet = farwildPlanet(seed);
    const saved = farwildSave();
    if (!saved.landed.includes(planet.seed)) return { ok: false, reason: 'land' };
    const life = planet.life.find((row) => row.key === speciesKey);
    if (!life) return { ok: false, reason: 'species' };
    const fresh = farwildNote(`life:${life.key}`);
    if (fresh) {
      if (typeof awardKeeperXpRaw === 'function') awardKeeperXpRaw(4, 'exploration');
      farwildCommit('study', { planet: planet.seed, species: life.key });
    }
    return { ok: true, life, first: fresh };
  },

  /* One wild harvest per planet per local day. The crop is drawn from the
     planet's own food list, so the pantry fills with real FOODS keys. */
  forage(seed, now) {
    const planet = farwildPlanet(seed);
    const saved = farwildSave();
    if (!saved.landed.includes(planet.seed)) return { ok: false, reason: 'land' };
    const day = farwildDayKey(now);
    if (saved.forage[planet.seed] === day) return { ok: false, reason: 'today', planet };
    const crop = planet.crops[farwildHash(`forage|${planet.seed}|${day}`) % planet.crops.length];
    if (!crop) return { ok: false, reason: 'crop' };
    /* Every two penned species make the ranch's forage basket one unit deeper. */
    const amount = 1 + Math.floor((Array.isArray(saved.pens) ? saved.pens.length : 0) / 2);
    if (typeof addFoodRaw === 'function') addFoodRaw(crop, amount);
    saved.forage[planet.seed] = day;
    const fresh = farwildNote(`crop:${crop}`);
    const biomeFresh = farwildNote(`biome:${planet.scene}`);
    if (typeof awardKeeperXpRaw === 'function') awardKeeperXpRaw(3, 'exploration');
    farwildCommit('forage', { planet: planet.seed, crop, amount });
    return {
      ok: true, planet, crop, amount,
      food: FOODS[crop] || null,
      first: fresh,
      biomeBonus: biomeFresh ? FARWILD_BIOME_COINS : 0,
    };
  },

  /* Tasting spends one of the dish's real pantry foods and files the recipe. */
  taste(seed, index) {
    const planet = farwildPlanet(seed);
    const saved = farwildSave();
    if (!saved.landed.includes(planet.seed)) return { ok: false, reason: 'land' };
    const dish = planet.dishes[Math.floor(Number(index) || 0)];
    if (!dish) return { ok: false, reason: 'dish' };
    const have = typeof foodCount === 'function'
      ? foodCount(dish.foodKey)
      : Number(state.inventory && state.inventory.foods ? state.inventory.foods[dish.foodKey] : 0) || 0;
    if (have < 1) return { ok: false, reason: 'food', dish, need: dish.foodKey };
    if (typeof addFoodRaw === 'function') addFoodRaw(dish.foodKey, -1);
    const fresh = farwildNote(dish.id);
    if (fresh) {
      farwildNote(`cuisine:${dish.cuisine}`);
      if (typeof awardKeeperXpRaw === 'function') awardKeeperXpRaw(6, 'exploration');
    }
    farwildCommit('taste', { planet: planet.seed, dish: dish.id });
    return { ok: true, dish, first: fresh };
  },

  /* A pen keeps one studied species. The ranch does not store a copy of the
     species: the seed and key rebuild it, and every two pens deepen forage. */
  pen(seed, speciesKey) {
    const planet = farwildPlanet(seed);
    const saved = farwildSave();
    if (!saved.landed.includes(planet.seed)) return { ok: false, reason: 'land' };
    if (!planet.life.some((row) => row.key === speciesKey)) return { ok: false, reason: 'species' };
    if (!saved.discoveries.includes(`life:${speciesKey}`)) return { ok: false, reason: 'study' };
    const key = `${planet.seed}:${speciesKey}`;
    if (saved.pens.includes(key)) return { ok: false, reason: 'penned' };
    if (saved.pens.length >= FARWILD_PEN_CAP) return { ok: false, reason: 'cap' };
    saved.pens.push(key);
    farwildCommit('pen', { planet: planet.seed, species: speciesKey });
    return { ok: true, key, pens: saved.pens.slice(), forageBonus: Math.floor(saved.pens.length / 2) };
  },

  unpen(seed, speciesKey) {
    const saved = farwildSave();
    const key = `${Math.floor(Number(seed) || 0)}:${speciesKey}`;
    const at = saved.pens.indexOf(key);
    if (at < 0) return { ok: false, reason: 'empty' };
    saved.pens.splice(at, 1);
    farwildCommit('unpen', { key });
    return { ok: true, pens: saved.pens.slice(), forageBonus: Math.floor(saved.pens.length / 2) };
  },

  /* Apiaries are a planet's pollinators, not a global faucet: keep the bees
     once per local day and carry home real honey. */
  keepBees(seed, now) {
    const planet = farwildPlanet(seed);
    const saved = farwildSave();
    if (!saved.landed.includes(planet.seed)) return { ok: false, reason: 'land' };
    if (!farwildPlanetHasHive(planet)) return { ok: false, reason: 'bees' };
    const day = farwildDayKey(now);
    if (saved.hives[planet.seed] === day) return { ok: false, reason: 'today', planet };
    if (typeof addFoodRaw === 'function') addFoodRaw(FARWILD_HIVE_FOOD, 1);
    if (typeof addCoinsRaw === 'function') addCoinsRaw(FARWILD_HIVE_COINS);
    if (typeof awardKeeperXpRaw === 'function') awardKeeperXpRaw(FARWILD_HIVE_XP, 'exploration');
    saved.hives[planet.seed] = day;
    const fresh = farwildNote(`crop:${FARWILD_HIVE_FOOD}`);
    farwildCommit('bees', { planet: planet.seed, crop: FARWILD_HIVE_FOOD });
    return { ok: true, planet, food: FOODS[FARWILD_HIVE_FOOD] || null, coins: FARWILD_HIVE_COINS, first: fresh };
  },

  boss() {
    const saved = farwildSave();
    const boss = farwildSectorBoss(saved.seed, saved.sector);
    return { ...boss, progress: farwildBossProgress(saved, boss), defeated: saved.bosses.includes(saved.sector) };
  },

  faceBoss() {
    const saved = farwildSave();
    const boss = farwildSectorBoss(saved.seed, saved.sector);
    const progress = farwildBossProgress(saved, boss);
    if (saved.bosses.includes(saved.sector)) return { ok: false, reason: 'already', boss, progress };
    if (!progress.ready) return { ok: false, reason: 'trial', boss, progress };
    saved.bosses.push(saved.sector);
    if (typeof addCoinsRaw === 'function') addCoinsRaw(boss.reward.coins);
    if (typeof awardKeeperXpRaw === 'function') awardKeeperXpRaw(boss.reward.xp, 'exploration');
    farwildCommit('boss', { sector: saved.sector, coins: boss.reward.coins });
    return { ok: true, boss, progress, coins: boss.reward.coins, xp: boss.reward.xp };
  },

  codex() {
    return farwildCodexStatus(farwildSave());
  },

  claimCodex() {
    const saved = farwildSave();
    const status = farwildCodexStatus(saved);
    if (!status.claimable.length) return { ok: false, reason: 'none', status };
    let coins = 0;
    let xp = 0;
    const claimed = status.claimable.map((row) => {
      saved.codexRewards.push(row.at);
      coins += row.coins;
      xp += row.xp;
      return row.at;
    });
    if (typeof addCoinsRaw === 'function') addCoinsRaw(coins);
    if (typeof awardKeeperXpRaw === 'function') awardKeeperXpRaw(xp, 'exploration');
    farwildCommit('codex', { claimed, coins });
    return { ok: true, claimed, coins, xp };
  },

  shareText(seed) {
    const planet = farwildPlanet(seed);
    const saved = farwildSave();
    return [
      `${planet.icon} ${planet.name}`,
      `${planet.dimensionIcon} ${planet.dimensionName} · ${planet.biomeIcon} ${planet.biome}`,
      `${planet.climateIcon} ${planet.climateName} · ${planet.weatherIcon} ${planet.weatherName}`,
      planet.worldBlurb,
      `Farwild seed ${saved.seed} · sector ${saved.sector + 1} · planet ${planet.seed}`,
      `${FARWILD_SHARE_URL} · Sprite Hollow`,
    ].join('\n');
  },

  sectorShareText() {
    const saved = farwildSave();
    const planets = farwildSector(saved.seed, saved.sector, FARWILD_SECTOR_SIZE);
    return [
      `🌌 Farwild sector ${saved.sector + 1}`,
      ...planets.slice(0, 3).map((planet) => `${planet.icon} ${planet.name} · ${planet.biome}`),
      `Seed ${saved.seed} · sector ${saved.sector + 1}`,
      `${FARWILD_SHARE_URL} · Sprite Hollow`,
    ].join('\n');
  },

  detail(id) {
    return farwildDiscoveryDetail(id);
  },
};

if (typeof window !== 'undefined') window.Farwild = Farwild;
