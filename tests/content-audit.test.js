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
      family.species.forEach((species) => {
        if (!normalize(species)) badFamilies.push(`${id} (blank species)`);
        familySpeciesCounts.set(species, (familySpeciesCounts.get(species) || 0) + 1);
      });
      if (speciesFamilyLabel(id) !== family.label) badFamilies.push(`${id} (label lookup)`);
    });
    add('species family definitions are unique and complete', familyGroups.length > 0 && badFamilies.length === 0, `${familyGroups.length} families · ${familySpeciesCounts.size} species · ${summarize(badFamilies, 8)}`);

    const duplicateFamilySpecies = [...familySpeciesCounts]
      .filter(([, count]) => count !== 1)
      .map(([species, count]) => `${species} ×${count}`);
    const unassignedSpecies = elementKeys.filter((key) => !speciesFamilyFor(key));
    const unknownFamilySpecies = [...familySpeciesCounts.keys()].filter((key) => !elementSet.has(key));
    add('every species belongs to exactly one family', unassignedSpecies.length === 0 && duplicateFamilySpecies.length === 0 && unknownFamilySpecies.length === 0, summarize([...unassignedSpecies, ...duplicateFamilySpecies, ...unknownFamilySpecies], 8));

    const unassignedEggs = eggRoster.filter((key) => !speciesFamilyFor(key));
    add('every type egg has a family', unassignedEggs.length === 0, summarize(unassignedEggs, 8));

    const typeEggFamilyIds = new Set(eggRoster.map((key) => speciesFamilyFor(key)?.id).filter(Boolean));
    add('type eggs span the expected 124 families', typeEggFamilyIds.size === 124, `${typeEggFamilyIds.size} families`);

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
  } catch (err) {
    add('audit ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}

if (typeof window !== 'undefined') window.runContentAudit = runContentAudit;
