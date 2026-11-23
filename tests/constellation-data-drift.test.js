/* Constellation route drift checks.

   The HTML runner loads the game's own data scripts from index.html before this
   file. These checks then compare the routing table's copied facts with the real
   tables: element keys, egg prices, combo ids, hybrid line stages, secret and
   celestial specials, and the tribrid registry. */

async function runConstellationDataDriftTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const list = (value) => (Array.isArray(value) ? value : []);
  const keyOf = (parts) => list(parts).slice().sort().join('+');
  const routeList = globalThis.ConstellationRoutes && Array.isArray(globalThis.ConstellationRoutes.ROUTES)
    ? globalThis.ConstellationRoutes.ROUTES
    : [];
  const elements = typeof ELEMENTS !== 'undefined' && ELEMENTS ? ELEMENTS : {};
  const prices = typeof TYPE_EGG_PRICE !== 'undefined' && TYPE_EGG_PRICE ? TYPE_EGG_PRICE : {};
  const combos = list(typeof COMBOS !== 'undefined' ? COMBOS : null);
  const lines = list(typeof HYBRID_LINES !== 'undefined' ? HYBRID_LINES : null);
  const linesByPair = typeof HYBRID_LINES_BY_PAIR !== 'undefined' && HYBRID_LINES_BY_PAIR ? HYBRID_LINES_BY_PAIR : {};
  const hybridSpecies = list(typeof HYBRID_SPECIES !== 'undefined' ? HYBRID_SPECIES : null);
  const specials = list(typeof HYBRID_SPECIALS !== 'undefined' ? HYBRID_SPECIALS : null);
  const tribridNames = typeof TRIBRID_NAMES !== 'undefined' && TRIBRID_NAMES ? TRIBRID_NAMES : {};

  try {
    add('game data globals loaded from the shipped data scripts',
      Object.keys(elements).length > 0
      && Object.keys(prices).length > 0
      && combos.length > 0
      && lines.length > 0
      && specials.length > 0,
      JSON.stringify({
        elements: Object.keys(elements).length,
        prices: Object.keys(prices).length,
        combos: combos.length,
        lines: lines.length,
        specials: specials.length,
        tribrids: Object.keys(tribridNames).length,
      }));
    add('constellation routing modules are loaded',
      !!globalThis.Constellations && !!globalThis.ConstellationRoutes);

    if (!globalThis.Constellations || !globalThis.ConstellationRoutes) {
      return { pass: false, checks };
    }

    const owners = globalThis.Constellations;
    const hybridNames = new Set([
      ...hybridSpecies.map((entry) => entry.name),
      ...lines.flatMap((line) => list(line.stages).map((stage) => list(stage)[0])),
      ...specials.map((special) => special.name),
    ].filter(Boolean));
    const memberPools = {
      species: new Set(Object.keys(elements)),
      form: hybridNames,
      combo: new Set(combos.map((combo) => combo.id)),
    };
    const missingMembers = [];
    let memberCount = 0;
    owners.SEEDS.forEach((seed) => {
      list(seed.members).forEach((member) => {
        memberCount += 1;
        const pool = memberPools[member.kind];
        if (!pool || !pool.has(member.key)) {
          missingMembers.push(`${seed.id}:${member.kind}:${member.key}`);
        }
      });
    });
    add('all 19 seed member lists are present',
      owners.SEEDS.length === 19 && memberCount === 101,
      JSON.stringify({ seeds: owners.SEEDS.length, members: memberCount }));
    add('every seed member resolves in live element, hybrid, or combo data',
      missingMembers.length === 0,
      missingMembers.slice(0, 12).join(', '));

    add('route table covers every seed and names a real seed',
      routeList.length === owners.SEEDS.length
      && owners.SEEDS.every((seed) => routeList.some((route) => route.seedId === seed.id))
      && routeList.every((route) => !!owners.seedById(route.seedId)),
      String(routeList.length));

    const unresolvedParts = [];
    routeList.forEach((route) => {
      const fusion = route.fusion;
      if (!fusion) return;
      const products = fusion.kind === 'celestial' ? list(fusion.triads) : list(fusion.products);
      products.forEach((product) => {
        const parts = fusion.kind === 'celestial' ? product.parts : product.pair;
        list(parts).forEach((part) => {
          if (!elements[part]) unresolvedParts.push(`${route.seedId}:${product.key}:${part}`);
        });
      });
    });
    add('every fusion pair and triad part resolves in ELEMENTS',
      unresolvedParts.length === 0,
      unresolvedParts.slice(0, 12).join(', '));

    const badLineProducts = [];
    const mismatchedLinePairs = [];
    routeList.filter((route) => route.fusion && route.fusion.kind === 'bloodline').forEach((route) => {
      route.fusion.products.forEach((product) => {
        const line = lines.find((entry) => entry.stages.some((stage) => stage[0] === product.key));
        if (!line) {
          badLineProducts.push(`${route.seedId}:${product.key}`);
          return;
        }
        if (keyOf(line.pair) !== keyOf(product.pair) || !linesByPair[keyOf(product.pair)]) {
          mismatchedLinePairs.push(`${route.seedId}:${product.key}`);
        }
      });
    });
    add('every bloodline product exists in HYBRID_LINES',
      badLineProducts.length === 0,
      badLineProducts.slice(0, 12).join(', '));
    add('every bloodline pair matches HYBRID_LINES and HYBRID_LINES_BY_PAIR',
      mismatchedLinePairs.length === 0,
      mismatchedLinePairs.slice(0, 12).join(', '));

    const badComboProducts = [];
    const mismatchedComboPairs = [];
    routeList.filter((route) => route.fusion && route.fusion.kind === 'combo').forEach((route) => {
      route.fusion.products.forEach((product) => {
        const combo = combos.find((entry) => entry.id === product.key);
        if (!combo) {
          badComboProducts.push(`${route.seedId}:${product.key}`);
          return;
        }
        if (keyOf(combo.pair) !== keyOf(product.pair)) {
          mismatchedComboPairs.push(`${route.seedId}:${product.key}`);
        }
      });
    });
    add('every signature product exists in COMBOS',
      badComboProducts.length === 0,
      badComboProducts.slice(0, 12).join(', '));
    add('every signature pair matches its COMBOS entry',
      mismatchedComboPairs.length === 0,
      mismatchedComboPairs.slice(0, 12).join(', '));

    const badSecretProducts = [];
    const mismatchedSecretPairs = [];
    routeList.filter((route) => route.fusion && route.fusion.kind === 'secret').forEach((route) => {
      route.fusion.products.forEach((product) => {
        const special = specials.find((entry) => entry.name === product.key && entry.tier === 'secret');
        if (!special) {
          badSecretProducts.push(`${route.seedId}:${product.key}`);
          return;
        }
        if (keyOf(special.pair) !== keyOf(product.pair)) {
          mismatchedSecretPairs.push(`${route.seedId}:${product.key}`);
        }
      });
    });
    add('every secret product exists in HYBRID_SPECIALS',
      badSecretProducts.length === 0,
      badSecretProducts.slice(0, 12).join(', '));
    add('every secret pair matches its HYBRID_SPECIALS entry',
      mismatchedSecretPairs.length === 0,
      mismatchedSecretPairs.slice(0, 12).join(', '));

    const badCelestialProducts = [];
    const mismatchedCelestialParts = [];
    const missingTribridRecipes = [];
    routeList.filter((route) => route.fusion && route.fusion.kind === 'celestial').forEach((route) => {
      route.fusion.triads.forEach((product) => {
        const special = specials.find((entry) => entry.name === product.key && entry.tier === 'celestial');
        if (!special) {
          badCelestialProducts.push(`${route.seedId}:${product.key}`);
          return;
        }
        if (keyOf(special.parts) !== keyOf(product.parts)) {
          mismatchedCelestialParts.push(`${route.seedId}:${product.key}`);
        }
        if (tribridNames[keyOf(product.parts)] !== product.key) {
          missingTribridRecipes.push(`${route.seedId}:${product.key}`);
        }
      });
    });
    add('every celestial product exists in HYBRID_SPECIALS',
      badCelestialProducts.length === 0,
      badCelestialProducts.slice(0, 12).join(', '));
    add('every celestial part list matches its HYBRID_SPECIALS entry',
      mismatchedCelestialParts.length === 0,
      mismatchedCelestialParts.slice(0, 12).join(', '));
    add('every celestial product is registered in TRIBRID_NAMES',
      missingTribridRecipes.length === 0,
      missingTribridRecipes.slice(0, 12).join(', '));

    /* Celestial and creator forms each register a tribrid recipe under their
       sorted part triple. Two forms on the same triple mean the later
       registration silently owns the key and the earlier one can never be
       crafted, so the triples are held apart and every name owns its key. */
    const fusionSpecialRecipes = specials.filter((entry) => entry
      && (entry.tier === 'celestial' || entry.tier === 'creator')
      && Array.isArray(entry.parts) && entry.parts.length === 3);
    const tripleOwners = new Map();
    const tripleCollisions = [];
    fusionSpecialRecipes.forEach((entry) => {
      const key = keyOf(entry.parts);
      if (tripleOwners.has(key)) tripleCollisions.push(`${tripleOwners.get(key)} / ${entry.name} -> ${key}`);
      else tripleOwners.set(key, entry.name);
    });
    add('no two celestial or creator recipes share a part triple',
      tripleCollisions.length === 0, tripleCollisions.slice(0, 8).join(' | '));
    const shadowedFusionRecipes = fusionSpecialRecipes.filter((entry) => tribridNames[keyOf(entry.parts)] !== entry.name);
    add('every celestial and creator recipe owns its own tribrid name',
      shadowedFusionRecipes.length === 0,
      shadowedFusionRecipes.map((entry) => `${entry.name} -> ${tribridNames[keyOf(entry.parts)] || 'missing'}`).slice(0, 8).join(' | '));
    add('every celestial and creator recipe has a distinct registration',
      fusionSpecialRecipes.length === tripleOwners.size,
      `${fusionSpecialRecipes.length} recipes / ${tripleOwners.size} triples`);

    const unpricedCandidates = [];
    routeList.forEach((route) => {
      const seed = owners.seedById(route.seedId);
      const candidates = new Set();
      if (seed) seed.members.forEach((member) => { if (member.kind === 'species') candidates.add(member.key); });
      if (route.fusion) {
        if (route.fusion.kind === 'celestial') {
          route.fusion.triads.forEach((product) => product.parts.forEach((part) => candidates.add(part)));
        } else {
          route.fusion.products.forEach((product) => product.pair.forEach((part) => candidates.add(part)));
        }
      }
      candidates.add(route.egg);
      candidates.forEach((key) => {
        if (!elements[key] || !Number.isFinite(Number(prices[key])) || Number(prices[key]) <= 0) {
          unpricedCandidates.push(`${route.seedId}:${key}`);
        }
      });
    });
    add('every possible egg focus has a TYPE_EGG_PRICE',
      unpricedCandidates.length === 0,
      unpricedCandidates.slice(0, 12).join(', '));

    const missingAnchors = routeList.filter((route) => !elements[route.egg] || !prices[route.egg]);
    add('every route anchor egg is a priced ELEMENTS entry',
      missingAnchors.length === 0,
      missingAnchors.map((route) => `${route.seedId}:${route.egg}`).slice(0, 12).join(', '));

    const scenes = typeof SCENES !== 'undefined' && SCENES ? SCENES : {};
    const env = {
      priceOf: (key) => (Number.isFinite(Number(prices[key])) ? Number(prices[key]) : null),
      nameOf: (key) => (elements[key] && elements[key].name) || key,
      rarityOf: () => 'common',
      scene: (key) => scenes[key] || null,
    };
    const unpricedFocus = [];
    routeList.forEach((route) => {
      const plan = globalThis.ConstellationRoutes.planFor({ sprites: [] }, route.seedId, { env });
      const focus = plan && plan.egg;
      if (!focus || !Number.isFinite(Number(focus.price)) || Number(focus.price) <= 0) {
        unpricedFocus.push(`${route.seedId}:${focus ? focus.species : 'null'}`);
      }
    });
    add('every route plans a priced egg',
      unpricedFocus.length === 0,
      unpricedFocus.slice(0, 12).join(', '));

  } catch (err) {
    add('constellation data drift test ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
