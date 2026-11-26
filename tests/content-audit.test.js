/* Content integrity audit for the runtime content tables.
   Loaded inside the game page after all data waves have registered, so it sees
   the same ELEMENTS/GENE_POWERS/TITAN_NAMES tables the app uses. */

function runContentAudit() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const normalize = (value) => String(value == null ? '' : value).trim();
  const summarize = (items, limit = 6) => {
    const list = Array.isArray(items) ? items : [];
    if (!list.length) return '';
    return list.slice(0, limit).join(', ') + (list.length > limit ? ` (+${list.length - limit} more)` : '');
  };
  const isObject = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
  const badText = (value) => !normalize(value) || /\bundefined\b|\bNaN\b/.test(String(value));

  try {
    const hasCore = typeof ELEMENTS !== 'undefined'
      && typeof GENE_POWERS !== 'undefined'
      && typeof TITAN_NAMES !== 'undefined'
      && typeof TYPE_EGG_SPECIES !== 'undefined'
      && typeof TYPE_EGG_BASE_PRICE !== 'undefined'
      && typeof TYPE_EGG_PRICE !== 'undefined'
      && typeof TYPE_EGG_RARITIES !== 'undefined'
      && typeof SPECIES_FAMILY_GROUPS !== 'undefined'
      && typeof speciesFamilyFor === 'function'
      && typeof speciesFamilyLabel === 'function'
      && typeof WEATHERS !== 'undefined'
      && typeof SEASONS !== 'undefined'
      && typeof CLIMATES !== 'undefined'
      && typeof EVENT_PRESETS !== 'undefined'
      && typeof window.PUFFLE_EVOLUTION_CHAINS !== 'undefined';
    add('content tables load', hasCore);
    if (!hasCore) return { pass: false, checks };

    const elementKeys = Object.keys(ELEMENTS);
    const elementSet = new Set(elementKeys);
    const geneKeys = Object.keys(GENE_POWERS);
    const titanKeys = Object.keys(TITAN_NAMES);
    const eggRoster = Array.isArray(TYPE_EGG_SPECIES) ? TYPE_EGG_SPECIES : [];
    const eggSet = new Set(eggRoster);
    const chainMap = window.PUFFLE_EVOLUTION_CHAINS;
    const chains = Object.values(chainMap);

    add('species table has entries', elementKeys.length > 0, `${elementKeys.length} species`);
    add('element keys are unique', elementSet.size === elementKeys.length, `${elementKeys.length - elementSet.size} duplicate keys`);

    const familyGroups = Array.isArray(SPECIES_FAMILY_GROUPS) ? SPECIES_FAMILY_GROUPS : [];
    const familyIds = new Set();
    const familyLabels = new Set();
    const familySpeciesCounts = new Map();
    const badFamilies = [];
    familyGroups.forEach((family, index) => {
      const id = normalize(family && family.id);
      const label = normalize(family && family.label);
      if (!isObject(family)) {
        badFamilies.push(`#${index} (not an object)`);
        return;
      }
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) badFamilies.push(`${id || `#${index}`} (bad id)`);
      if (badText(label)) badFamilies.push(`${id || `#${index}`} (blank label)`);
      if (familyIds.has(id)) badFamilies.push(`${id} (duplicate id)`);
      if (familyLabels.has(label.toLowerCase())) badFamilies.push(`${label} (duplicate label)`);
      familyIds.add(id);
      familyLabels.add(label.toLowerCase());
      if (!Array.isArray(family.species) || !family.species.length) {
        badFamilies.push(`${id} (no species)`);
        return;
      }
      const seenSpecies = new Set();
      family.species.forEach((species) => {
        if (!normalize(species)) badFamilies.push(`${id} (blank species)`);
        if (seenSpecies.has(species)) badFamilies.push(`${id} (repeats ${species})`);
        seenSpecies.add(species);
        familySpeciesCounts.set(species, (familySpeciesCounts.get(species) || 0) + 1);
      });
      if (speciesFamilyLabel(id) !== family.label) badFamilies.push(`${id} (label lookup)`);
    });
    add('species family definitions are unique and complete', familyGroups.length > 0 && badFamilies.length === 0, `${familyGroups.length} families · ${familySpeciesCounts.size} species · ${summarize(badFamilies, 8)}`);

    const unassignedSpecies = elementKeys.filter((key) => !speciesFamilyFor(key));
    const unknownFamilySpecies = [...familySpeciesCounts.keys()].filter((key) => !elementSet.has(key));
    add('every species belongs to a family', unassignedSpecies.length === 0 && unknownFamilySpecies.length === 0, summarize([...unassignedSpecies, ...unknownFamilySpecies], 8) || `${elementKeys.length} species · ${familyGroups.length} families`);

    /* A sprite may sit on its habitat family and on a season roster at once - the
       five Treasure Hunters that were island Sprite Puffles read as both - so a
       species can be claimed more than once. What must hold is that each family
       lists it once (the loop above reports repeats) and that a multiply claimed
       sprite really resolves through every family that names it. */
    const multiClaimed = [...familySpeciesCounts].filter(([, count]) => count > 1);
    const brokenClaims = multiClaimed
      .filter(([species]) => {
        const claims = typeof speciesFamiliesFor === 'function' ? speciesFamiliesFor(species) : [];
        return claims.filter((family) => family.species.includes(species)).length !== familySpeciesCounts.get(species);
      })
      .map(([species]) => species);
    add('a species in more than one family reads as a member of each', brokenClaims.length === 0, summarize(brokenClaims, 6) || `${multiClaimed.length} multiply claimed`);

    const unassignedEggs = eggRoster.filter((key) => !speciesFamilyFor(key));
    add('every type egg has a family', unassignedEggs.length === 0, summarize(unassignedEggs, 8));

    const typeEggFamilyIds = new Set(eggRoster.map((key) => speciesFamilyFor(key)?.id).filter(Boolean));
    /* Two species families ship only by scene, gift or vault and are not sold as
       type eggs, so this is a coverage floor rather than all families. It exists
       so a family that loses its eggs, or a new one that arrives without any,
       shows up here instead of as an unbuyable lineup. */
    const eggFamilyFloor = 128;
    add('type eggs span the species families that sell them', typeEggFamilyIds.size >= eggFamilyFloor,
      `${typeEggFamilyIds.size} of ${familyGroups.length} families · floor ${eggFamilyFloor}`);

    const missingGenes = elementKeys.filter((key) => !GENE_POWERS[key]);
    const extraGenes = geneKeys.filter((key) => !ELEMENTS[key]);
    add('every species has a gene key', missingGenes.length === 0, summarize(missingGenes));
    add('every gene key maps to a species', extraGenes.length === 0, summarize(extraGenes));

    const missingTitans = elementKeys.filter((key) => !TITAN_NAMES[key]);
    const extraTitans = titanKeys.filter((key) => !ELEMENTS[key]);
    add('every species has a Titan name', missingTitans.length === 0, summarize(missingTitans));
    add('every Titan maps to a species', extraTitans.length === 0, summarize(extraTitans));

    const badGenes = [];
    geneKeys.forEach((key) => {
      const gene = GENE_POWERS[key];
      if (!isObject(gene)) {
        badGenes.push(`${key} (not an object)`);
        return;
      }
      if (badText(gene.name) || badText(gene.icon) || badText(gene.desc)) {
        badGenes.push(`${key} (incomplete label)`);
      }
      if (!isObject(gene.effect) || !Object.keys(gene.effect).length) {
        badGenes.push(`${key} (empty effect)`);
        return;
      }
      const badEffects = Object.entries(gene.effect)
        .filter(([, value]) => typeof value !== 'number' || !Number.isFinite(value) || value <= 0)
        .map(([effect]) => effect);
      if (badEffects.length) badGenes.push(`${key} (${badEffects.join('/')})`);
    });
    add('gene definitions are complete and numeric', badGenes.length === 0, summarize(badGenes, 8));

    const badTitans = elementKeys.filter((key) => badText(TITAN_NAMES[key]));
    add('Titan names are non-empty', badTitans.length === 0, summarize(badTitans));

    const duplicateEggs = eggRoster.filter((key, index) => eggRoster.indexOf(key) !== index);
    add('type egg roster has no duplicates', duplicateEggs.length === 0, summarize(duplicateEggs));

    const badEggEntries = eggRoster.filter((key) => {
      const base = Number(TYPE_EGG_BASE_PRICE[key]);
      const price = Number(TYPE_EGG_PRICE[key]);
      return !ELEMENTS[key]
        || !Number.isFinite(base)
        || !Number.isFinite(price)
        || base <= 0
        || price <= 0
        || price % 5 !== 0
        || (typeof SECRET_SPECIES !== 'undefined' && SECRET_SPECIES.includes(key))
        || key === (typeof MASTER_CHEAT_SPECIES !== 'undefined' ? MASTER_CHEAT_SPECIES : '');
    });
    add('type eggs have species, base prices, sale prices and no Vault keepers', badEggEntries.length === 0, summarize(badEggEntries, 8));

    const badEggRarity = eggRoster.filter((key) => {
      const rarity = typeof typeEggRarity === 'function' ? typeEggRarity(key) : '';
      return !rarity || !TYPE_EGG_RARITIES[rarity];
    });
    add('every type egg resolves to a rarity tier', badEggRarity.length === 0, summarize(badEggRarity));
    /* The wiki band line came from a ternary in the screen, so Ultra fell into
       the apex branch and described itself as above Master. It reads the spec
       now, and this fails if a tier ships without its own band text. */
    const missingBands = (typeof RARITY_TIER_ORDER !== 'undefined' ? RARITY_TIER_ORDER : [])
      .filter((key) => !(typeof RARITY_SPEC !== 'undefined' && RARITY_SPEC[key] && String(RARITY_SPEC[key].wikiBand || '').trim()));
    add('every rarity tier names its own wiki band',
      typeof RARITY_SPEC !== 'undefined' && Object.keys(RARITY_SPEC || {}).length > 0 && missingBands.length === 0,
      missingBands.length ? summarize(missingBands, 8) : `${Object.keys(RARITY_SPEC || {}).length} spec tiers`);
    /* Every breed must resolve at least one acquisition path: a priced type
       egg, a wild draw, a scene member or the summon banner. A breed that names
       a species with none of those is content that ships and never plays; the
       sheet's species had none until they got elements. A breed without a
       species is an appearance the hatch roller assigns, so it is reachable only
       as a random variant and is reported separately instead of as dead. */
    const sceneSpecies = new Set();
    Object.values(SCENES).forEach((scene) => {
      (scene && Array.isArray(scene.species) ? scene.species : []).forEach((key) => sceneSpecies.add(key));
    });
    const wildSet = new Set(typeof WILD_SPECIES !== 'undefined' && Array.isArray(WILD_SPECIES) ? WILD_SPECIES : []);
    const summonSet = new Set();
    if (typeof summonBannerPool === 'function') {
      try {
        const banner = summonBannerPool();
        const roster = banner && Array.isArray(banner.roster) ? banner.roster : [];
        roster.forEach((key) => summonSet.add(key));
      } catch (err) { /* the banner needs a saved pity meter on some builds */ }
    }
    /* The old fallback put every type egg in the summon pool when the banner
       could not be read, which made the summon route true by default. A route
       only counts when the banner actually lists the species. */
    const breedKeys = Object.keys(typeof BREEDS !== 'undefined' ? BREEDS : {});
    const speciesBreeds = breedKeys.filter((key) => BREEDS[key] && BREEDS[key].species);
    const appearanceBreeds = breedKeys.filter((key) => speciesBreeds.indexOf(key) < 0);
    const breedPaths = (key) => {
      const paths = [];
      if (ELEMENTS[key] && eggSet.has(key) && Number(TYPE_EGG_PRICE[key]) > 0) paths.push('type egg');
      if (wildSet.has(key)) paths.push('wild');
      if (sceneSpecies.has(key)) paths.push('scene');
      if (summonSet.has(key)) paths.push('summon');
      if (typeof isSecretSpecies === 'function' && isSecretSpecies(key)) paths.push('vault');
      if (paths.length === 0 && speciesBreeds.indexOf(key) < 0) paths.push('variant');
      return paths;
    };
    const routeCounts = { 'type egg': 0, wild: 0, scene: 0, summon: 0, vault: 0, variant: 0 };
    const deadBreeds = [];
    breedKeys.forEach((key) => {
      const paths = breedPaths(key);
      if (!paths.length) deadBreeds.push(key);
      paths.forEach((path) => { routeCounts[path] += 1; });
    });
    const variantOnly = appearanceBreeds.filter((key) => breedPaths(key).length === 1 && breedPaths(key)[0] === 'variant');
    /* An element with no forced breed hatches as a random appearance, which is
       how a sheet species used to arrive as a plain pillow. */
    const wrongForced = speciesBreeds.filter((key) => !ELEMENTS[key] || ELEMENTS[key].forcedBreed !== key);
    const wrongHatch = typeof defaultBreedFor === 'function'
      ? speciesBreeds.filter((key) => ELEMENTS[key] && defaultBreedFor(key) !== key)
      : [];
    add('every breed has an acquisition path',
      deadBreeds.length === 0 && wrongForced.length === 0 && wrongHatch.length === 0,
      summarize([
        ...deadBreeds.map((key) => `${key} (${speciesBreeds.indexOf(key) < 0 ? 'appearance' : 'species'} breed, no route)`),
        ...wrongForced.map((key) => `${key} (element does not force its breed)`),
        ...wrongHatch.map((key) => `${key} (hatches as ${defaultBreedFor(key)})`),
      ], 10)
        || `${breedKeys.length} breeds · ${speciesBreeds.length} species (${routeCounts['type egg']} egg, ${routeCounts.wild} wild, ${routeCounts.scene} scene, ${routeCounts.summon} summon) · ${variantOnly.length} appearance-only`);
    /* Every species, not just every breed, must resolve at least one route:
       a priced type egg, the wild pool, a scene member, the summon banner,
       the Vault or the Master Cheat. This walks ELEMENTS as well as the
       breeds that declare a species, so content that exists only as a breed
       (the 29 archive species before they got elements) is named here instead
       of hiding outside a breed-only walk. */
    const speciesPaths = (key) => {
      const paths = [];
      if (ELEMENTS[key] && eggSet.has(key) && Number(TYPE_EGG_PRICE[key]) > 0) paths.push('type egg');
      if (wildSet.has(key)) paths.push('wild');
      if (sceneSpecies.has(key)) paths.push('scene');
      if (summonSet.has(key)) paths.push('summon');
      if (typeof isSecretSpecies === 'function' && isSecretSpecies(key)) paths.push('vault');
      if (typeof MASTER_CHEAT_SPECIES !== 'undefined' && key === MASTER_CHEAT_SPECIES) paths.push('master cheat');
      return paths;
    };
    const speciesRoster = [...new Set([...elementKeys, ...speciesBreeds])];
    const speciesRoutes = { 'type egg': 0, wild: 0, scene: 0, summon: 0, vault: 0, 'master cheat': 0 };
    /* Custom guardians are earned, not hatched: a duel-win milestone adds them
       to the guardian bench, where they guard biomes. They are content that
       plays without ever being owned, so they are named and exempt here rather
       than quietly failing a check nobody can satisfy. */
    const guardianOnly = new Set((typeof CUSTOM_GUARDIANS !== 'undefined' && Array.isArray(CUSTOM_GUARDIANS) ? CUSTOM_GUARDIANS : [])
      .map((guardian) => guardian && guardian.key).filter(Boolean));
    const unreachableSpecies = [];
    const guardianSpecies = [];
    const guardianSpeciesKeys = [];
    speciesRoster.forEach((key) => {
      const paths = speciesPaths(key);
      if (!paths.length) {
        if (guardianOnly.has(key)) guardianSpeciesKeys.push(key);
        (guardianOnly.has(key) ? guardianSpecies : unreachableSpecies)
          .push(`${key} (${ELEMENTS[key] ? 'no route' : 'breed-only, no element'})`);
      }
      paths.forEach((path) => { speciesRoutes[path] += 1; });
    });
    add('every species has an acquisition path',
      unreachableSpecies.length === 0,
      summarize(unreachableSpecies, 12)
        || `${speciesRoster.length} species (${speciesRoutes['type egg']} egg, ${speciesRoutes.wild} wild, ${speciesRoutes.scene} scene, ${speciesRoutes.summon} summon, ${speciesRoutes.vault} vault, ${speciesRoutes['master cheat']} master cheat) · guardian-only: ${guardianSpecies.length || 'none'}`);
    /* The guardian exemption is only honest while the guardian is on a bench a
       scene can draw from; otherwise it is a species nobody can ever meet. */
    /* Unlocking a guardian puts it on the roaming bench and every scene pool,
       so the exemption is only honest if that wiring still reaches every one. */
    if (typeof syncCustomGuardians === 'function') syncCustomGuardians(guardianSpeciesKeys);
    const guardianBench = new Set([
      ...(typeof GUARDIAN_ROAMING !== 'undefined' && Array.isArray(GUARDIAN_ROAMING) ? GUARDIAN_ROAMING : []),
      ...Object.values(typeof GUARDIAN_POOLS !== 'undefined' ? GUARDIAN_POOLS : {}).flat(),
    ]);
    const offBench = guardianSpeciesKeys.filter((key) => !guardianBench.has(key));
    add('every guardian-only species is on a guardian bench',
      offBench.length === 0,
      offBench.length ? summarize(offBench, 8) : `${guardianSpeciesKeys.length} guardians guard a scene`);

    const basePriceKeys = Object.keys(TYPE_EGG_BASE_PRICE);
    const salePriceKeys = Object.keys(TYPE_EGG_PRICE);
    const pricedWithoutSpecies = basePriceKeys.filter((key) => !ELEMENTS[key]);
    add('every priced egg belongs to a species', pricedWithoutSpecies.length === 0, summarize(pricedWithoutSpecies));
    const priceMismatch = Array.from(new Set([
      ...basePriceKeys.filter((key) => TYPE_EGG_PRICE[key] == null).map((key) => `${key} (no sale price)`),
      ...salePriceKeys.filter((key) => TYPE_EGG_BASE_PRICE[key] == null).map((key) => `${key} (no base price)`),
    ]));
    add('base and sale price tables cover the same species', priceMismatch.length === 0, summarize(priceMismatch));

    const evolutionFamilies = typeof PUFFLE_EVOLUTION_FAMILIES !== 'undefined' ? PUFFLE_EVOLUTION_FAMILIES : {};
    const mismatchedChains = Object.entries(chainMap)
      .filter(([mapKey, chain]) => !isObject(chain) || mapKey !== chain.key)
      .map(([mapKey]) => mapKey);
    add('evolution chains are registered under their root keys', mismatchedChains.length === 0, summarize(mismatchedChains));
    const badChains = [];
    const chainKeys = new Set();
    chains.forEach((chain) => {
      if (!isObject(chain) || !chain.key) {
        badChains.push('missing chain key');
        return;
      }
      if (chainKeys.has(chain.key)) badChains.push(`${chain.key} (duplicate)`);
      chainKeys.add(chain.key);
      if (!ELEMENTS[chain.key]) badChains.push(`${chain.key} (missing root species)`);
      if (!eggSet.has(chain.key)) badChains.push(`${chain.key} (root is not a type egg)`);
      if (!GENE_POWERS[chain.key]) badChains.push(`${chain.key} (missing gene)`);
      if (!TITAN_NAMES[chain.key]) badChains.push(`${chain.key} (missing Titan)`);
      if (!evolutionFamilies[chain.family]) badChains.push(`${chain.key} (missing family ${chain.family})`);
      if (!Array.isArray(chain.stages) || chain.stages.length < 4 || chain.stages.length > 5) {
        badChains.push(`${chain.key} (stage count)`);
        return;
      }
      if (chain.stages.some((stage) => !normalize(stage))) badChains.push(`${chain.key} (blank stage)`);
      if (new Set(chain.stages.map((stage) => normalize(stage).toLowerCase())).size !== chain.stages.length) {
        badChains.push(`${chain.key} (duplicate stage)`);
      }
      if (chain.rarity != null && (!Array.isArray(chain.rarity) || chain.rarity.length !== chain.stages.length || chain.rarity.some((rarity) => !TYPE_EGG_RARITIES[rarity]))) {
        badChains.push(`${chain.key} (rarity sequence)`);
      }
    });
    add('evolution chains have hatchable roots, families, stages and Titan/gene entries', badChains.length === 0, summarize(badChains, 8));

    /* Every family is a five-form ladder: the twelve life stages split into five
       named forms, so a chain with four names would leave the ascension stage
       unnamed and the ladder would not change name at the top of a life. */
    const wrongFormCounts = chains
      .map((chain) => {
        const stages = isObject(chain) && Array.isArray(chain.stages) ? chain.stages : [];
        const named = stages.filter((stage) => !badText(stage)).length;
        if (stages.length === 5 && named === 5) return null;
        return `${(isObject(chain) && chain.key) || '?'} (${named} of ${stages.length} named)`;
      })
      .filter(Boolean);
    add('every evolution family has five named forms', wrongFormCounts.length === 0, wrongFormCounts.length ? summarize(wrongFormCounts, 8) : `${chains.length} ladders`);

    const badFamily = Object.entries(evolutionFamilies).filter(([, family]) => {
      if (!isObject(family) || !isObject(family.gene) || !isObject(family.gene.effect)) return true;
      if (!Array.isArray(family.habitats) || family.habitats.some((scene) => typeof SCENES === 'undefined' || !SCENES[scene])) return true;
      return false;
    }).map(([key]) => key);
    add('evolution families have genes and real habitats', badFamily.length === 0, summarize(badFamily));

    const weatherKeys = Object.keys(WEATHERS);
    const badWeatherDefs = weatherKeys.filter((key) => {
      const weather = WEATHERS[key];
      if (!isObject(weather) || weather.key !== key || badText(weather.name) || badText(weather.icon)) return true;
      return Object.keys(weather.seasonBoost || {}).some((season) => !SEASONS[season]);
    });
    add('weather definitions are complete', badWeatherDefs.length === 0, summarize(badWeatherDefs));

    const emptySeasonPools = Object.entries(SEASONS)
      .filter(([, row]) => !Array.isArray(row.weather) || !row.weather.length)
      .map(([season]) => season);
    add('every season has a weather pool', emptySeasonPools.length === 0, summarize(emptySeasonPools));

    const weatherRefs = [];
    Object.entries(SEASONS).forEach(([season, row]) => {
      (Array.isArray(row.weather) ? row.weather : []).forEach((key) => {
        if (!WEATHERS[key]) weatherRefs.push(`season ${season}: ${key}`);
      });
    });
    Object.entries(CLIMATES).forEach(([climate, row]) => {
      ['bias', 'extra'].forEach((field) => {
        Object.keys(row[field] || {}).forEach((key) => {
          if (!WEATHERS[key]) weatherRefs.push(`climate ${climate}.${field}: ${key}`);
        });
      });
    });
    Object.entries(EVENT_PRESETS).forEach(([preset, row]) => {
      if (!WEATHERS[row.weather]) weatherRefs.push(`preset ${preset}: ${row.weather}`);
    });
    if (typeof BIOME_SCENE_AMBIENCE !== 'undefined') {
      Object.entries(BIOME_SCENE_AMBIENCE).forEach(([scene, row]) => {
        if (row.weather && !WEATHERS[row.weather]) weatherRefs.push(`ambience ${scene}: ${row.weather}`);
        if (typeof SCENES !== 'undefined' && !SCENES[scene]) weatherRefs.push(`ambience scene ${scene}`);
      });
    }
    add('season, climate, event and ambience weather references resolve', weatherRefs.length === 0, summarize(weatherRefs, 8));

    const badRolls = [];
    if (typeof weatherFor === 'function') {
      const slots = [0, 1, 12, 999, 123456];
      Object.keys(SEASONS).forEach((season) => {
        Object.keys(CLIMATES).forEach((climate) => {
          slots.forEach((slot) => {
            const weather = weatherFor(season, climate, slot);
            if (!weather || !WEATHERS[weather.key]) badRolls.push(`${season}/${climate}/${slot}`);
          });
        });
      });
    }
    add('auto weather resolves for every season and climate', badRolls.length === 0, summarize(badRolls, 8));

    const finishKeys = typeof FINISH_KEYS !== 'undefined' ? FINISH_KEYS : [];
    const expectedFinishes = ['gold', 'gummy', 'galaxy', 'holofoil', 'cube', 'quack', 'gem', 'cheat', 'hacker', 'hunter', 'trick', 'fortune', 'cursed'];
    const missingFinishes = expectedFinishes.filter((key) => !finishKeys.includes(key));
    add('all requested finishes are registered', missingFinishes.length === 0 && finishKeys.length === expectedFinishes.length, summarize(missingFinishes));

    const badFinishDefs = finishKeys.filter((key) => {
      const finish = FINISHES[key];
      if (!isObject(finish) || badText(finish.name) || badText(finish.icon) || badText(finish.bonus) || badText(finish.desc)) return true;
      if (!isObject(finish.effect) || !Object.keys(finish.effect).length) return true;
      return ['body', 'light', 'deep', 'accent', 'belly'].some((field) => !/^#[0-9a-f]{6}$/i.test(String(finish[field] || '')));
    });
    add('finishes have palettes, descriptions, bonuses and effects', badFinishDefs.length === 0, summarize(badFinishDefs));

    const weightTotal = finishKeys.reduce((total, key) => total + (Number(FINISH_WEIGHTS[key]) || 0), 0);
    add('finish weights total 100 and cover every finish', weightTotal === 100 && finishKeys.every((key) => FINISH_WEIGHTS[key] > 0), `${weightTotal}`);

    const c = { body: '#ffffff', light: '#ffffff', deep: '#000000', accent: '#ffffff' };
    const missingFinishArt = finishKeys.filter((key) => {
      if (typeof finishMarkup !== 'function') return true;
      return !String(finishMarkup({ variant: key, element: 'bloom' }, c, 'audit-clip') || '').includes('<');
    });
    add('every finish has a visible overlay', missingFinishArt.length === 0, summarize(missingFinishArt));

    /* A named variant's signature art already contains its matching finish
       motif. Every species using that variantStyle must draw the signature
       exactly once, with no generic finish layer, while an ordinary species
       carrying the same finish still gets the generic overlay. */
    const signatureFinishes = [
      ['hacker', 'M29 42h62l-4 17H33Z', 'variant-hacker'],
      ['cheat', 'M14 40h92', 'variant-cheat'],
      ['hunter', '<circle cx="60" cy="62" r="38"', 'variant-hunter'],
      ['fortune', 'cx="95" cy="38" r="11"', 'variant-fortune'],
      ['trick', 'M18 30l5 8 8-4', 'trick-signature'],
    ];
    const occurrences = (text, needle) => String(text).split(needle).length - 1;
    const variantSamples = (key) => Object.keys(ELEMENTS)
      .filter((candidate) => ELEMENTS[candidate].variantStyle === key)
      .map((element) => {
        const sample = { id: `audit-${key}-${element}`, element, breed: 'puff', stage: 'baby', variant: key, level: 1, bond: 10, accessory: 'none', born: 0 };
        const palette = typeof basePalette === 'function' ? basePalette(sample) : null;
        return {
          element,
          body: palette ? palette.body : '',
          svg: String(typeof spriteSVG === 'function' ? spriteSVG(sample) : ''),
        };
      });
    const badSignatureFinishes = [];
    signatureFinishes.forEach(([key, marker, signatureClass]) => {
      const samples = variantSamples(key);
      if (!samples.length) {
        badSignatureFinishes.push(`${key} (no species)`);
        return;
      }
      const plain = String(typeof spriteSVG === 'function'
        ? spriteSVG({ id: `audit-plain-${key}`, element: 'bloom', breed: 'puff', stage: 'baby', variant: key, level: 1, bond: 10, accessory: 'none', born: 0 })
        : '');
      if (!plain.includes(marker)) badSignatureFinishes.push(`${key} (plain finish missing)`);
      samples.forEach((sample) => {
        if (occurrences(sample.svg, signatureClass) !== 1) badSignatureFinishes.push(`${key}/${sample.element} (signature count)`);
        if (sample.svg.includes(marker)) badSignatureFinishes.push(`${key}/${sample.element} (finish drawn twice)`);
        if (sample.body !== FINISHES[key].body) badSignatureFinishes.push(`${key}/${sample.element} (finish palette missing)`);
      });
    });
    add('named variants draw one matching finish overlay', badSignatureFinishes.length === 0, summarize(badSignatureFinishes, 8));

    const puffleSample = {
      id: 'audit-puffle', element: 'sp_sprite', breed: 'puff', stage: 'sprite', name: 'Sprite Puffle',
      level: 3, bond: 10, accessory: 'none', born: 0,
    };
    const familySheet = typeof spritePuffleFamilyPanelHTML === 'function' ? spritePuffleFamilyPanelHTML(puffleSample) : '';
    const missingPuffleFinishes = finishKeys.filter((key) => !familySheet.includes(`data-family-finish="${key}"`));
    add('Sprite Puffle family sheet exposes every finish', !!familySheet && !missingPuffleFinishes.length && familySheet.includes('data-family-finish=""'), summarize(missingPuffleFinishes));

    /* Every family style must carry its own face. A missing entry does not fail
       loudly at runtime: spriteTraits falls back to round ears and a rolled eye,
       so the whole family silently reads like every other one. */
    const familyStyles = typeof SPRITE_PUFFLE_FAMILY !== 'undefined' && Array.isArray(SPRITE_PUFFLE_FAMILY) ? SPRITE_PUFFLE_FAMILY : [];
    const faceTable = isObject(window.SPRITE_PUFFLE_FACES) ? window.SPRITE_PUFFLE_FACES : {};
    const earStyles = typeof EAR_STYLES !== 'undefined' && isObject(EAR_STYLES) ? EAR_STYLES : {};
    const eyeStyles = typeof EYE_STYLES !== 'undefined' && isObject(EYE_STYLES) ? EYE_STYLES : {};
    const faceProblems = [];
    familyStyles.forEach((row) => {
      const key = row && row.key;
      const face = key ? faceTable[key] : null;
      if (!isObject(face)) { faceProblems.push(`${key || '?'} (no face)`); return; }
      if (!earStyles[face.ear]) faceProblems.push(`${key} ear ${face.ear || '?'}`);
      if (!eyeStyles[face.eye]) faceProblems.push(`${key} eye ${face.eye || '?'}`);
    });
    const knownStyles = new Set(familyStyles.map((row) => row && row.key));
    Object.keys(faceTable).forEach((key) => { if (!knownStyles.has(key)) faceProblems.push(`${key} (unknown style)`); });
    add('every Sprite Puffle style has valid ears and eyes',
      familyStyles.length > 0 && faceProblems.length === 0 && Object.keys(faceTable).length === familyStyles.length,
      summarize(faceProblems, 8) || `${familyStyles.length} styles · ${Object.keys(earStyles).length} ear shapes · ${Object.keys(eyeStyles).length} eye styles`);

    /* The family card prints its fluff attributes straight off row.stats. A row
       without them threw inside Object.keys and that sprite's whole card failed
       to render in the game, so both the numbers and a rendering card are
       required here. */
    const statKeys = ['fluffiness', 'cuddliness', 'magic', 'joy', 'luck'];
    const statProblems = [];
    const cardProblems = [];
    familyStyles.forEach((row) => {
      const key = row && row.key;
      const stats = (row && row.stats) || {};
      statKeys.forEach((stat) => {
        const value = stats[stat];
        if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 100) {
          statProblems.push(`${key || '?'} ${stat}=${value}`);
        }
      });
      if (key && typeof spritePuffleFamilyPanelHTML === 'function') {
        try {
          const html = spritePuffleFamilyPanelHTML({ id: `audit-${key}`, element: key, breed: 'puff', stage: 'adult' });
          if (!html || !html.includes('family-stat')) cardProblems.push(`${key} (no stat bars)`);
        } catch (error) {
          cardProblems.push(`${key} (${(error && error.message) || error})`);
        }
      }
    });
    add('every family carries fluff stats and renders its card',
      familyStyles.length > 0 && statProblems.length === 0 && cardProblems.length === 0,
      summarize(statProblems.concat(cardProblems), 8) || `${familyStyles.length} family cards render`);

    /* The sheet prints the dish and the feeding bonus pays for it from the
       same field only when the family names something the pantry sells; a
       stale name silently fell back to a hashed dish and the two disagreed. */
    const pantryNames = new Set(Object.keys(FOODS || {}).map((id) => FOODS[id] && FOODS[id].name));
    const dishProblems = [];
    familyStyles.forEach((row) => {
      const key = row && row.key;
      if (!pantryNames.has(row && row.likes)) { dishProblems.push(`${key} (${row && row.likes} is not a pantry item)`); return; }
      const comforts = typeof puffleComfortsFor === 'function'
        ? puffleComfortsFor({ element: key, breed: 'puff', stage: 'adult' }) : null;
      const dish = comforts && comforts.food ? comforts.food.name : 'none';
      if (dish !== row.likes) dishProblems.push(`${key} (panel says ${row.likes}, feeds ${dish})`);
    });
    add('every family names a real pantry dish and feeds it',
      familyStyles.length > 0 && dishProblems.length === 0,
      summarize(dishProblems, 8) || `${familyStyles.length} family dishes match the pantry`);

    /* A family's element is its hidden style id, so the element aliases are what
       give it a frame animation, an idle animation and an ability path. Without
       the alias the creature fights with no signature ability and idles with no
       animation, and nothing throws, so the audit has to go looking for it. */
    const familyElementProblems = [];
    familyStyles.forEach((row) => {
      const raw = row && row.element;
      const element = raw && typeof window.elementFrameKey === 'function' ? window.elementFrameKey(raw) : null;
      if (!element) { familyElementProblems.push(`${(row && row.key) || '?'} (${raw || 'no element'})`); return; }
      if (!isObject(window.ABILITY_PATHS) || !isObject(window.ABILITY_PATHS[element])) familyElementProblems.push(`${row.key} (${element} has no ability path)`);
      if (!isObject(window.ELEMENT_IDLE_ANIMATIONS) || !window.ELEMENT_IDLE_ANIMATIONS[element]) familyElementProblems.push(`${row.key} (${element} has no idle animation)`);
    });
    add('every Sprite Puffle family resolves an element, an idle animation and an ability path',
      familyStyles.length > 0 && familyElementProblems.length === 0,
      summarize(familyElementProblems, 8) || `${familyStyles.length} families · ${Object.keys(window.ABILITY_PATHS || {}).length} ability paths`);

    /* A rarity tier missing from the ability ladder indexes as Common, so the
       creature silently loses its mastery and its secret mutation. */
    const rarityTierRows = typeof PUFFLE_RARITY_TIERS !== 'undefined' && Array.isArray(PUFFLE_RARITY_TIERS) ? PUFFLE_RARITY_TIERS : [];
    const abilityOrder = Array.isArray(window.ABILITY_RARITY_ORDER) ? window.ABILITY_RARITY_ORDER : [];
    const unrankedTiers = rarityTierRows.map((tier) => tier && tier.key).filter((key) => !key || !abilityOrder.includes(key));
    add('every rarity tier is ranked by the ability ladder',
      rarityTierRows.length > 0 && abilityOrder.length > 0 && unrankedTiers.length === 0,
      summarize(unrankedTiers, 8) || `${rarityTierRows.length} tiers · ${abilityOrder.length} ranks`);

    /* A hand-written achievement shelf for a game with no listing is
       unreachable rewards: nothing in the menu can ever award it. */
    const shelfKeys = typeof WAVE_GAME_ACHIEVEMENTS !== 'undefined' && isObject(WAVE_GAME_ACHIEVEMENTS)
      ? Object.keys(WAVE_GAME_ACHIEVEMENTS) : [];
    const badShelves = shelfKeys.filter((key) => typeof GAME_INFO === 'undefined' || !isObject(GAME_INFO[key]));
    add('every hand-written game shelf belongs to a listed game',
      shelfKeys.length > 0 && badShelves.length === 0,
      summarize(badShelves, 8) || `${shelfKeys.length} shelves listed`);

    /* Six care states per sprite, each with its own rhythm. A sprite that fell
       back to one generic cycle would still look alive, so this pins the state
       names and the per-sprite variety separately. */
    const animStates = window.SPRITE_ANIM_STATES || [];
    const animBreeds = typeof BREEDS !== 'undefined' ? Object.keys(BREEDS) : [];
    const animSamples = (animBreeds.length ? animBreeds : ['basic_sprite']).slice(0, 40)
      .map((breed, index) => ({ id: `anim-probe-${index}`, breed, stage: 'adult' }));
    const badStates = [];
    animSamples.forEach((sample) => {
      animStates.forEach((state) => {
        const expr = state === 'sleep' ? 'sleep' : state === 'eat' ? 'eat' : 'idle';
        const profile = window.spriteAnimProfile(sample, expr, state);
        if (!profile || profile.state !== state || !(profile.dur > 0)) badStates.push(`${sample.breed}:${state}`);
      });
    });
    const idleProfiles = new Set(animSamples.map((sample) => `${window.spriteAnimProfile(sample, 'idle').key}@${window.spriteAnimProfile(sample, 'idle').dur}`));
    add('every sprite animates all six care states',
      animStates.length === 6 && animSamples.length > 0 && badStates.length === 0,
      summarize(badStates, 6) || `${animSamples.length} sprites · ${animStates.join(', ')}`);
    add('care animations are unique per sprite',
      idleProfiles.size >= Math.max(1, Math.round(animSamples.length * 0.9)),
      `${idleProfiles.size} distinct rhythms across ${animSamples.length} sprites`);

    const probeBreed = animSamples[0].breed;
    const idleSvg = window.spriteSVG({ id: 'anim-probe-idle', breed: probeBreed, stage: 'adult' }, { expr: 'idle' });
    const sleepSvg = window.spriteSVG({ id: 'anim-probe-sleep', breed: probeBreed, stage: 'adult' }, { expr: 'sleep' });
    add('the rendered sprite carries its animation profile',
      /data-anim="idle"/.test(idleSvg) && /data-anim-key=/.test(idleSvg) && /--anim-dur:/.test(idleSvg),
      (idleSvg.match(/data-anim-key="[^"]+"/) || ['missing'])[0]);
    add('a sleeping sprite renders its own sleep cycle and props',
      /data-anim="sleep"/.test(sleepSvg) && /care-prop-sleep/.test(sleepSvg)
        && /care-prop-eat/.test(idleSvg) && /care-prop-drink/.test(idleSvg),
      `${(sleepSvg.match(/data-anim-key="[^"]+"/) || ['missing'])[0]} · props ${/care-prop-eat/.test(idleSvg) ? 'eat' : 'no eat'}/${/care-prop-drink/.test(idleSvg) ? 'drink' : 'no drink'}`);

    /* Markup alone proves nothing: the stylesheet has to actually select each
       state, or every pet keeps the old idle cycle. */
    const probeHost = document.createElement('div');
    probeHost.setAttribute('style', 'position:fixed;left:-9999px;top:0;width:120px;height:120px');
    document.body.appendChild(probeHost);
    probeHost.innerHTML = idleSvg;
    const idleAnimation = getComputedStyle(probeHost.querySelector('svg.sprite-motion')).animationName;
    const idleDuration = getComputedStyle(probeHost.querySelector('svg.sprite-motion')).animationDuration;
    /* The feed action switches data-anim on a live node, so the props have to
       already be in the document and only change opacity. */
    probeHost.innerHTML = sleepSvg;
    const live = probeHost.querySelector('svg.sprite-motion');
    live.querySelectorAll('.care-prop').forEach((node) => { node.style.transition = 'none'; });
    live.dataset.anim = 'sleep';
    const sleepAnimation = getComputedStyle(live).animationName;
    const sleepOpacity = getComputedStyle(live.querySelector('.care-prop-sleep')).opacity;
    const hiddenEatOpacity = getComputedStyle(live.querySelector('.care-prop-eat')).opacity;
    live.dataset.anim = 'eat';
    const eatAnimation = getComputedStyle(live).animationName;
    const eatOpacity = getComputedStyle(live.querySelector('.care-prop-eat')).opacity;
    const hiddenSleepOpacity = getComputedStyle(live.querySelector('.care-prop-sleep')).opacity;
    const wrapperAnimations = [...live.querySelectorAll('.care-prop')].map((node) => getComputedStyle(node).animationName);
    probeHost.remove();
    add('each care state drives its own keyframes',
      idleAnimation === 'spriteAnimIdle' && sleepAnimation === 'spriteAnimSleep' && eatAnimation === 'spriteAnimEat'
        && idleDuration !== '0s',
      `${idleAnimation} ${idleDuration} / ${sleepAnimation} / ${eatAnimation}`);
    add('care props follow the live state',
      sleepOpacity === '1' && hiddenEatOpacity === '0' && eatOpacity === '1' && hiddenSleepOpacity === '0',
      `sleep ${sleepOpacity}, eat ${hiddenEatOpacity} then eat ${eatOpacity}, sleep ${hiddenSleepOpacity}`);
    /* A prop wrapper must be driven only by the state rules. Sharing a class
       with the art inside it (care-hearts, care-bubble) let a twinkle animation
       animate the wrapper's own opacity, which is invisible to markup checks. */
    add('prop wrappers are not animated themselves',
      wrapperAnimations.length >= 3 && wrapperAnimations.every((name) => name === 'none'),
      wrapperAnimations.join(', ') || 'no wrappers');

    /* The stage repaints, so a care state has to live on the sprite. */
    const drinkingSprite = { id: 'anim-probe-drink', breed: probeBreed, stage: 'adult', careAnim: 'drink', careAnimUntil: Date.now() + 5000 };
    const drinkSvg = window.spriteSVG(drinkingSprite, { expr: 'idle' });
    const expiredSprite = { id: 'anim-probe-expired', breed: probeBreed, stage: 'adult', careAnim: 'drink', careAnimUntil: Date.now() - 1 };
    const expiredSvg = window.spriteSVG(expiredSprite, { expr: 'idle' });
    add('a care action on the sprite outranks the resting face',
      /data-anim="drink"/.test(drinkSvg) && /care-prop-drink/.test(drinkSvg) && /data-anim="idle"/.test(expiredSvg),
      `drink ${(drinkSvg.match(/data-anim="[^"]+"/) || ['missing'])[0]} / expired ${(expiredSvg.match(/data-anim="[^"]+"/) || ['missing'])[0]}`);

    /* Thumbnails never change state, so they must not carry the care payload. */
    const thumbSvg = window.spriteSVG({ id: 'anim-probe-thumb', breed: probeBreed, stage: 'adult' }, { expr: 'happy', still: true });
    add('still thumbnails carry no care props or timing variables',
      !/care-prop/.test(thumbSvg) && !/--anim-dur:/.test(thumbSvg) && /care-prop/.test(idleSvg),
      `${thumbSvg.length} bytes vs ${idleSvg.length} live`);

    const archiveHTML = typeof puffleArchiveHTML === 'function' ? puffleArchiveHTML() : '';
    const archiveFamilies = typeof PUFFLE_ARCHIVE !== 'undefined' && Array.isArray(PUFFLE_ARCHIVE.families) ? PUFFLE_ARCHIVE.families : [];
    const archiveTiers = typeof PUFFLE_ARCHIVE !== 'undefined' && Array.isArray(PUFFLE_ARCHIVE.tiers) ? PUFFLE_ARCHIVE.tiers : [];
    const missingArchiveFamilyProgress = archiveFamilies.filter((family) => !archiveHTML.includes(`data-puffle-family-progress="${family.key}"`));
    const missingArchiveTierProgress = archiveTiers.filter((tier) => !archiveHTML.includes(`data-puffle-tier-progress="${tier.key}"`));
    const missingArchiveFamilyMatch = archiveFamilies.filter((family) => !archiveHTML.includes(`data-puffle-family-match="${family.key}"`));
    const missingArchiveFamilyCount = archiveFamilies.filter((family) => !archiveHTML.includes(`data-puffle-family-count="${family.key}"`));
    add('Puffle archive rows expose owned progress, rarity totals and Missing only',
      !!archiveHTML && archiveHTML.includes('data-puffle-archive-missing')
        && !missingArchiveFamilyProgress.length && !missingArchiveTierProgress.length,
      summarize([...missingArchiveFamilyProgress.map((family) => family.key), ...missingArchiveTierProgress.map((tier) => tier.key)], 8));
    add('Puffle archive exposes family/form search and per-family match notes',
      !!archiveHTML && archiveHTML.includes('data-puffle-archive-search')
        && archiveHTML.includes('data-puffle-archive-empty') && !missingArchiveFamilyMatch.length,
      summarize(missingArchiveFamilyMatch.map((family) => family.key), 8));
    add('Puffle archive exposes Show/Rank filters and filtered family counts',
      !!archiveHTML && archiveHTML.includes('data-puffle-show="all"')
        && archiveHTML.includes('data-puffle-rank="all"')
        && archiveHTML.includes('data-puffle-member=') && !missingArchiveFamilyCount.length,
      summarize(missingArchiveFamilyCount.map((family) => family.key), 8));
    /* Role voices and the named cast. A voice is only usable if every beat has
       a line, and a cast member is only reachable if its region is a real travel
       scene, so a typo in either table fails a suite instead of going silent. */
    const voiceTypes = typeof window.PUFFLE_VOICE_TYPES !== 'undefined' && isObject(window.PUFFLE_VOICE_TYPES) ? window.PUFFLE_VOICE_TYPES : {};
    const voiceKeys = Object.keys(voiceTypes);
    const voiceSet = new Set(voiceKeys);
    const voiceBeats = ['greet', 'idle', 'friend', 'best', 'quest', 'hatch', 'grow'];
    const badVoices = [];
    add('voice types load', voiceKeys.length > 0, `${voiceKeys.length} voices`);
    voiceKeys.forEach((key) => {
      const voice = voiceTypes[key];
      if (!isObject(voice)) { badVoices.push(`${key} (not an object)`); return; }
      if (voice.key !== key) badVoices.push(`${key} (key label)`);
      if (badText(voice.name) || badText(voice.icon)) badVoices.push(`${key} (blank name or icon)`);
      if (!Array.isArray(voice.loves) || !voice.loves.length || voice.loves.some(badText)) badVoices.push(`${key} (blank love)`);
      voiceBeats.forEach((beat) => {
        const lines = isObject(voice.lines) ? voice.lines[beat] : null;
        if (!Array.isArray(lines) || !lines.length) { badVoices.push(`${key}.${beat} (missing)`); return; }
        if (lines.some(badText)) badVoices.push(`${key}.${beat} (blank line)`);
      });
    });
    add('every voice key has a name and every beat has a line', badVoices.length === 0, summarize(badVoices, 8));

    const traitVoices = isObject(window.PUFFLE_VOICE_BY_TRAIT) ? window.PUFFLE_VOICE_BY_TRAIT : {};
    const familyVoices = isObject(window.PUFFLE_VOICE_FAMILIES) ? window.PUFFLE_VOICE_FAMILIES : {};
    const badVoiceMaps = [];
    Object.entries(traitVoices).forEach(([trait, voiceKey]) => { if (!voiceSet.has(voiceKey)) badVoiceMaps.push(`trait ${trait} -> ${voiceKey || '?'}`); });
    Object.entries(familyVoices).forEach(([family, voiceKey]) => { if (!voiceSet.has(voiceKey)) badVoiceMaps.push(`family ${family} -> ${voiceKey || '?'}`); });
    add('voice trait and family maps point at real voices', Object.keys(traitVoices).length > 0 && badVoiceMaps.length === 0, summarize(badVoiceMaps, 8));

    const contextTable = isObject(window.PUFFLE_VOICE_CONTEXT) ? window.PUFFLE_VOICE_CONTEXT : {};
    const contextKeys = Object.keys(contextTable);
    const badContext = contextKeys
      .filter((kind) => !Array.isArray(contextTable[kind]) || !contextTable[kind].length || contextTable[kind].some(badText));
    const requiredContext = ['helped', 'gifts', 'ignored', 'festival', 'rain', 'snow'];
    const missingContext = requiredContext.filter((kind) => !contextKeys.includes(kind));
    add('every context kind has a spoken line', contextKeys.length > 0 && badContext.length === 0 && missingContext.length === 0, summarize([...badContext, ...missingContext.map((kind) => `${kind} (missing)`)], 8) || `${contextKeys.length} kinds`);

    /* The bond ladder is spoken as well as displayed, so every rung a player can
       reach needs its own lines. */
    const tierLines = isObject(window.PUFFLE_TIER_LINES) ? window.PUFFLE_TIER_LINES : {};
    const tierTable = Array.isArray(window.PUFFLE_RELATIONSHIP_TIERS) ? window.PUFFLE_RELATIONSHIP_TIERS : [];
    const badTiers = tierTable
      .filter((tier) => !isObject(tier) || !Array.isArray(tierLines[tier.key]) || tierLines[tier.key].length < 2 || tierLines[tier.key].some(badText))
      .map((tier) => (isObject(tier) ? tier.key : '?'));
    add('every bond tier speaks in its own lines', tierTable.length > 0 && badTiers.length === 0, summarize(badTiers, 8) || `${tierTable.length} tiers`);

    /* A trait should be audible as well as mechanical. */
    const quirks = isObject(window.PUFFLE_QUIRK_LINES) ? window.PUFFLE_QUIRK_LINES : {};
    const traitKeys = Array.isArray(window.PUFFLE_PERSONALITY_KEYS) ? window.PUFFLE_PERSONALITY_KEYS : Object.keys(window.PUFFLE_PERSONALITY_TRAITS || {});
    const badQuirks = traitKeys.filter((key) => !Array.isArray(quirks[key]) || quirks[key].length < 2 || quirks[key].some(badText));
    add('every personality has a spoken quirk', traitKeys.length > 0 && badQuirks.length === 0, summarize(badQuirks, 8) || `${traitKeys.length} traits`);

    /* The 19 elemental families each leave a named relic when a region is done. */
    const relics = isObject(window.SPRITE_PUFFLE_FAMILY_RELICS) ? window.SPRITE_PUFFLE_FAMILY_RELICS : {};
    const relicKeys = ['sp_fire', 'sp_water', 'sp_nature', 'sp_lightning', 'sp_ice', 'sp_air', 'sp_earth', 'sp_light', 'sp_shadow', 'sp_crystal', 'sp_plasma', 'sp_frostwave', 'sp_bloomlight', 'sp_voidcrystal', 'sp_titanroot', 'sp_abyssal', 'sp_celestialprism', 'sp_lifeheart', 'sp_omnitype'];
    const badRelics = relicKeys.filter((key) => !isObject(relics[key]) || badText(relics[key].item) || badText(relics[key].line) || !(Number(relics[key].coins) > 0));
    add('every elemental family has a quest relic', badRelics.length === 0, summarize(badRelics, 8) || `${relicKeys.length} relics`);

    const cast = Array.isArray(window.SPRITE_HOLLOW_VOICES) ? window.SPRITE_HOLLOW_VOICES : [];
    const castIds = new Set();
    const badCast = [];
    const badCastRegions = [];
    const sceneTable = typeof SCENES !== 'undefined' && isObject(SCENES) ? SCENES : {};
    add('cast voices load', cast.length > 0, `${cast.length} cast members`);
    cast.forEach((entry) => {
      if (!isObject(entry)) { badCast.push('(not an object)'); return; }
      const id = normalize(entry.id);
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) badCast.push(`${id || '?'} (bad id)`);
      if (castIds.has(id)) badCast.push(`${id} (duplicate id)`);
      castIds.add(id);
      if (badText(entry.name) || badText(entry.role)) badCast.push(`${id || '?'} (blank name or role)`);
      if (!voiceSet.has(entry.voice)) badCast.push(`${id || '?'} (unknown voice ${entry.voice || '?'})`);
      if (!isObject(entry.beats) || !Object.keys(entry.beats).length) badCast.push(`${id || '?'} (no beats)`);
      else {
        const silent = Object.entries(entry.beats).filter(([, line]) => badText(line)).map(([beat]) => beat);
        if (silent.length) badCast.push(`${id || '?'} (blank beat ${silent[0]})`);
      }
      const regionKey = normalize(entry.region);
      if (!regionKey || !sceneTable[regionKey]) badCastRegions.push(`${id || '?'} -> ${regionKey || '(none)'}`);
    });
    add('cast ids are unique and every cast member speaks', cast.length > 0 && badCast.length === 0, summarize(badCast, 8) || `${castIds.size} ids`);
    add('every cast region is a real travel scene', cast.length > 0 && badCastRegions.length === 0, summarize(badCastRegions, 8));

    /* The four Hollow Eclipse enemies are spoken on their region's quest card,
       so an enemy whose region has no quest line can never be met. */
    const enemyRegions = cast.filter((entry) => isObject(entry) && entry.enemy).map((entry) => normalize(entry.region));
    const missingEnemyQuests = enemyRegions
      .filter((key) => typeof BIOME_QUESTS === 'undefined' || !BIOME_QUESTS[key]);
    add('region leaders acknowledge your companion',
      cast.filter((entry) => entry && entry.leader && typeof entry.companion === 'string' && entry.companion.includes('{name}')).length >= 9,
      `${cast.filter((entry) => entry && entry.leader && typeof entry.companion === 'string').length} leader lines`);

    add('every Hollow Eclipse enemy has a region quest card',
      enemyRegions.length > 0 && missingEnemyQuests.length === 0,
      summarize(missingEnemyQuests, 8) || `${enemyRegions.length} enemy regions`);
  } catch (err) {
    add('audit ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}

if (typeof window !== 'undefined') window.runContentAudit = runContentAudit;
