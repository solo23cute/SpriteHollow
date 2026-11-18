/* Content reachability validator.

   Loaded after the game's data scripts. It checks the shipped content tables,
   not a hand-copied list: every named hybrid form must have a two-element pair
   or a three-element triad, every one of those keys must resolve in ELEMENTS,
   every scene member must have a purchase or Vault route, and every type egg
   must have a positive sale price. The report names unreachable forms instead
   of silently excluding them. */

function validateContentReachability(source) {
  const content = source && typeof source === 'object' ? source : {};
  const elements = content.elements && typeof content.elements === 'object' ? content.elements : {};
  const typeEggSpecies = Array.isArray(content.typeEggSpecies) ? content.typeEggSpecies : [];
  const typeEggPrice = content.typeEggPrice && typeof content.typeEggPrice === 'object' ? content.typeEggPrice : {};
  const scenes = content.scenes && typeof content.scenes === 'object' ? content.scenes : {};
  const hybridSpecies = Array.isArray(content.hybridSpecies) ? content.hybridSpecies : [];
  const combos = Array.isArray(content.combos) ? content.combos : [];
  const hybridNames = content.hybridNames && typeof content.hybridNames === 'object' ? content.hybridNames : {};
  const hybridLines = Array.isArray(content.hybridLines) ? content.hybridLines : [];
  const hybridSpecials = Array.isArray(content.hybridSpecials) ? content.hybridSpecials : [];
  const hybridLinesByPair = content.hybridLinesByPair && typeof content.hybridLinesByPair === 'object' ? content.hybridLinesByPair : {};
  const hybridSecretsByPair = content.hybridSecretsByPair && typeof content.hybridSecretsByPair === 'object' ? content.hybridSecretsByPair : {};
  const tribridNames = content.tribridNames && typeof content.tribridNames === 'object' ? content.tribridNames : {};
  const tribridRecipes = Array.isArray(content.tribridRecipes) ? content.tribridRecipes : [];
  const secretSpecies = Array.isArray(content.secretSpecies) ? content.secretSpecies : [];
  const secretSpeciesMeta = content.secretSpeciesMeta && typeof content.secretSpeciesMeta === 'object' ? content.secretSpeciesMeta : {};

  const eggSet = new Set(typeEggSpecies);
  const secretSet = new Set(secretSpecies);
  const elementSet = new Set(Object.keys(elements));
  const priceOf = (key) => {
    const price = Number(typeEggPrice[key]);
    return Number.isFinite(price) && price > 0 ? price : null;
  };

  const recipeList = (value) => {
    if (Array.isArray(value)) return value.slice();
    if (typeof value === 'string' && value) return value.split('+');
    return [];
  };
  const recipeKey = (parts) => parts.slice().sort().join('+');
  const validPair = (parts) => parts.length === 2
    && parts.every((part) => typeof part === 'string' && !!part && elementSet.has(part))
    && parts[0] !== parts[1];
  const validTriad = (parts) => parts.length === 3
    && parts.every((part) => typeof part === 'string' && !!part && elementSet.has(part))
    && new Set(parts).size === 3;

  const unreachableForms = [];
  const unregisteredRecipes = [];
  const missingPairKeys = new Map();

  const notePairKeys = (sourceLabel, value) => {
    recipeList(value).forEach((key) => {
      if (!key) {
        if (!missingPairKeys.has('(blank)')) missingPairKeys.set('(blank)', sourceLabel);
        return;
      }
      if (!elementSet.has(key) && !missingPairKeys.has(key)) missingPairKeys.set(key, sourceLabel);
    });
  };

  const formLabel = (entry, kind) => {
    const name = entry && (entry.name || entry.key || entry.id);
    const tier = entry && entry.tier ? `, ${entry.tier}` : '';
    return `${name || 'unnamed form'} (${kind}${tier})`;
  };

  hybridSpecies.forEach((entry) => {
    const label = formLabel(entry, entry && entry.line ? 'line' : 'form');
    const pair = recipeList(entry && entry.pair);
    const triad = recipeList(entry && entry.parts);
    notePairKeys(`${label} pair`, entry && entry.pair);
    notePairKeys(`${label} triad`, entry && entry.parts);

    const hasPair = validPair(pair);
    const hasTriad = validTriad(triad);
    if (!hasPair && !hasTriad) {
      const reason = pair.length || triad.length ? 'pair/triad does not resolve to two or three ELEMENTS' : 'no pair or triad';
      unreachableForms.push({ label, kind: 'form', reason });
      return;
    }
    if (hasPair) {
      const key = recipeKey(pair);
      const lineRoute = hybridLinesByPair[key];
      const secretRoute = hybridSecretsByPair[key];
      if (!lineRoute && !secretRoute) {
        unregisteredRecipes.push(`${label} pair ${key} has no HYBRID_LINES_BY_PAIR or HYBRID_SECRETS_BY_PAIR entry`);
      }
    }
    if (hasTriad) {
      const key = recipeKey(triad);
      const recipe = tribridNames[key] || tribridRecipes.some((row) => row && recipeKey(recipeList(row.parts)) === key);
      if (!recipe) unregisteredRecipes.push(`${label} triad ${key} has no TRIBRID_RECIPES entry`);
    }
  });

  combos.forEach((entry) => {
    const label = formLabel(entry, 'combo');
    const pair = recipeList(entry && entry.pair);
    notePairKeys(`${label} pair`, entry && entry.pair);
    if (!validPair(pair)) {
      unreachableForms.push({ label, kind: 'combo', reason: pair.length ? 'pair does not resolve to two ELEMENTS' : 'no pair' });
    }
  });

  hybridLines.forEach((line) => notePairKeys(`HYBRID_LINES ${line && (line.id || line.name) || 'unnamed'}`, line && line.pair));
  hybridSpecials.forEach((entry) => {
    notePairKeys(`HYBRID_SPECIALS ${entry && entry.name || 'unnamed'} pair`, entry && entry.pair);
    notePairKeys(`HYBRID_SPECIALS ${entry && entry.name || 'unnamed'} triad`, entry && entry.parts);
  });
  tribridRecipes.forEach((entry) => notePairKeys(`TRIBRID_RECIPES ${entry && entry.name || 'unnamed'}`, entry && entry.parts));
  Object.keys(hybridNames).forEach((key) => notePairKeys(`HYBRID_NAMES ${key}`, key));
  Object.keys(hybridLinesByPair).forEach((key) => notePairKeys(`HYBRID_LINES_BY_PAIR ${key}`, key));
  Object.keys(hybridSecretsByPair).forEach((key) => notePairKeys(`HYBRID_SECRETS_BY_PAIR ${key}`, key));

  const acquisitionRoute = (key) => {
    if (!elementSet.has(key)) return null;
    const price = priceOf(key);
    if (eggSet.has(key) && price !== null) return { kind: 'type-egg', price };
    const meta = secretSpeciesMeta[key];
    if (secretSet.has(key) && meta && (meta.clue || meta.collectionSecret || meta.vaultWindow || meta.door)) {
      return { kind: 'vault' };
    }
    return null;
  };

  const sceneRouteFailures = [];
  const routeCounts = { 'type-egg': 0, vault: 0 };
  Object.entries(scenes).forEach(([sceneKey, scene]) => {
    const members = scene && Array.isArray(scene.species) ? scene.species : [];
    members.forEach((key) => {
      const route = acquisitionRoute(key);
      if (!route) {
        const reason = !elementSet.has(key)
          ? 'no ELEMENTS entry'
          : eggSet.has(key)
            ? 'type egg has no positive TYPE_EGG_PRICE'
            : secretSet.has(key)
              ? 'secret has no Vault acquisition metadata'
              : 'not a priced type egg';
        sceneRouteFailures.push(`${sceneKey}:${key} (${reason})`);
        return;
      }
      routeCounts[route.kind] = (routeCounts[route.kind] || 0) + 1;
    });
  });

  const unpricedEggs = typeEggSpecies
    .filter((key) => priceOf(key) === null)
    .map((key) => `${key}${elementSet.has(key) ? '' : ' (no ELEMENTS entry)'}`);

  const violations = {
    unreachableForms,
    missingPairKeys: [...missingPairKeys.entries()].map(([key, sourceLabel]) => ({ key, source: sourceLabel })),
    sceneRouteFailures,
    unpricedEggs,
    unregisteredRecipes,
  };

  return {
    pass: Object.values(violations).every((list) => list.length === 0),
    violations,
    summary: {
      elements: elementSet.size,
      hybridForms: hybridSpecies.length,
      combos: combos.length,
      scenes: Object.keys(scenes).length,
      typeEggSpecies: typeEggSpecies.length,
      sceneRoutes: routeCounts,
    },
  };
}

function runContentReachabilityTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const summarize = (items, limit = 8) => {
    const list = Array.isArray(items) ? items : [];
    if (!list.length) return '';
    return list.slice(0, limit).join('; ') + (list.length > limit ? ` (+${list.length - limit} more)` : '');
  };

  let report = null;
  try {
    /* Boot calls ensureTypeEggRoster() after the later data waves register
       their base prices. Mirror that fill here so this data-only page sees the
       same buyable roster the running game does. */
    const bootTypeEggRoster = (() => {
      const roster = new Set(typeof TYPE_EGG_SPECIES !== 'undefined' ? TYPE_EGG_SPECIES : []);
      const basePrices = typeof TYPE_EGG_BASE_PRICE !== 'undefined' ? TYPE_EGG_BASE_PRICE : {};
      const secrets = typeof SECRET_SPECIES !== 'undefined' ? SECRET_SPECIES : [];
      const master = typeof MASTER_CHEAT_SPECIES !== 'undefined' ? MASTER_CHEAT_SPECIES : '';
      Object.keys(basePrices || {}).forEach((key) => {
        if (!ELEMENTS[key] || Number(basePrices[key]) <= 0 || key === master || secrets.includes(key)) return;
        roster.add(key);
      });
      return [...roster];
    })();
    const source = {
      elements: typeof ELEMENTS !== 'undefined' ? ELEMENTS : null,
      typeEggSpecies: bootTypeEggRoster,
      typeEggPrice: typeof TYPE_EGG_PRICE !== 'undefined' ? TYPE_EGG_PRICE : null,
      scenes: typeof SCENES !== 'undefined' ? SCENES : null,
      hybridSpecies: typeof HYBRID_SPECIES !== 'undefined' ? HYBRID_SPECIES : null,
      combos: typeof COMBOS !== 'undefined' ? COMBOS : null,
      hybridNames: typeof HYBRID_NAMES !== 'undefined' ? HYBRID_NAMES : null,
      hybridLines: typeof HYBRID_LINES !== 'undefined' ? HYBRID_LINES : null,
      hybridSpecials: typeof HYBRID_SPECIALS !== 'undefined' ? HYBRID_SPECIALS : null,
      hybridLinesByPair: typeof HYBRID_LINES_BY_PAIR !== 'undefined' ? HYBRID_LINES_BY_PAIR : null,
      hybridSecretsByPair: typeof HYBRID_SECRETS_BY_PAIR !== 'undefined' ? HYBRID_SECRETS_BY_PAIR : null,
      tribridNames: typeof TRIBRID_NAMES !== 'undefined' ? TRIBRID_NAMES : null,
      tribridRecipes: typeof TRIBRID_RECIPES !== 'undefined' ? TRIBRID_RECIPES : null,
      secretSpecies: typeof SECRET_SPECIES !== 'undefined' ? SECRET_SPECIES : null,
      secretSpeciesMeta: typeof SECRET_SPECIES_META !== 'undefined' ? SECRET_SPECIES_META : null,
    };
    const hasCore = source.elements
      && Object.keys(source.elements).length
      && source.typeEggSpecies
      && source.typeEggSpecies.length
      && source.scenes
      && Object.keys(source.scenes).length
      && source.hybridSpecies
      && source.hybridSpecies.length;
    add('reachability content tables load', hasCore, hasCore ? '' : 'ELEMENTS, TYPE_EGG_SPECIES, SCENES or HYBRID_SPECIES is empty');
    if (!hasCore) return { pass: false, checks };

    report = validateContentReachability(source);
    const v = report.violations;
    add('every hybrid form has a pair or triad', v.unreachableForms.length === 0,
      summarize(v.unreachableForms.map((entry) => `${entry.label}: ${entry.reason}`)));
    add('every pair and triad key resolves in ELEMENTS', v.missingPairKeys.length === 0,
      summarize(v.missingPairKeys.map((entry) => `${entry.key} (${entry.source})`), 40));
    add('every hybrid pair or triad has a live route', v.unregisteredRecipes.length === 0,
      summarize(v.unregisteredRecipes));
    add('every scene member has an acquisition route', v.sceneRouteFailures.length === 0,
      `${summarize(v.sceneRouteFailures)}${v.sceneRouteFailures.length ? ' · ' : ''}${JSON.stringify(report.summary.sceneRoutes)}`);
    add('every type-egg species has a positive price', v.unpricedEggs.length === 0,
      summarize(v.unpricedEggs));

    const summary = report.summary;
    add('reachability counts are non-empty', summary.elements > 0
      && summary.hybridForms > 0
      && summary.combos > 0
      && summary.scenes > 0
      && summary.typeEggSpecies > 0,
      `${summary.hybridForms} hybrid forms · ${summary.combos} combos · ${summary.scenes} scenes · ${summary.typeEggSpecies} type eggs`);

    /* Prove each rule independently of the live data. A future content fix
       should not quietly turn a rule into a no-op. */
    const probe = validateContentReachability({
      elements: { alpha: {}, beta: {}, gamma: {}, sceneOnly: {} },
      typeEggSpecies: ['alpha', 'gamma'],
      typeEggPrice: { alpha: 50 },
      scenes: { probe: { species: ['alpha', 'sceneOnly'] } },
      hybridSpecies: [
        { key: 'probe-no-pair', name: 'Probe No Pair', pair: null },
        { key: 'probe-good', name: 'Probe Good', pair: 'alpha+beta' },
      ],
      combos: [{ id: 'probe-no-pair-combo', name: 'Probe No Pair Combo', pair: null }],
      hybridNames: { 'missing+key': 'Probe Dead Name' },
      hybridLines: [{ id: 'probe-good', pair: ['alpha', 'beta'] }],
      hybridLinesByPair: { 'alpha+beta': [] },
    });
    add('validator catches a form without a pair or triad', probe.violations.unreachableForms.length === 2,
      probe.violations.unreachableForms.map((entry) => entry.label).join('; '));
    add('validator catches a pair key missing from ELEMENTS', probe.violations.missingPairKeys.some((entry) => entry.key === 'missing'),
      probe.violations.missingPairKeys.map((entry) => entry.key).join('; '));
    add('validator catches a scene member without an acquisition route',
      probe.violations.sceneRouteFailures.some((entry) => entry.includes('sceneOnly')),
      probe.violations.sceneRouteFailures.join('; '));
    add('validator catches a type-egg species without a price',
      probe.violations.unpricedEggs.some((entry) => entry.startsWith('gamma')),
      probe.violations.unpricedEggs.join('; '));
  } catch (err) {
    add('content reachability validator ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}

if (typeof window !== 'undefined') {
  window.validateContentReachability = validateContentReachability;
  window.runContentReachabilityTest = runContentReachabilityTest;
}
