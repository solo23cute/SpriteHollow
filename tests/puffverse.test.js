/* The Puffverse catalog: 1,000 generated species and their hub tab.
   No species is hand-written, so these checks test the generator's invariants
   (quotas, contiguity, names, elements, rulers, determinism, the endless
   frontier) and then the panel that browses them. */

async function runPuffverseTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const waitFor = async (test, timeout = 5000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const value = test();
      if (value) return value;
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
    return null;
  };
  try {
    /* The catalog rides the lazy kingdom route, so load it before reading. */
    if (typeof ensureRoute === 'function') await ensureRoute('kingdom');
    const P = window.PUFFVERSE;
    add('the catalog publishes its tables',
      !!P && P.families.length === 26 && P.regions.length === 11 && P.tiers.length === 9,
      P ? `${P.families.length} families / ${P.regions.length} regions / ${P.tiers.length} tiers` : 'missing');
    if (!P) return { pass: false, checks };

    add('the tier populations sum to the founding 1,000',
      P.tiers.reduce((sum, tier) => sum + tier.population, 0) === 1000 && P.founding === 1000,
      P.tiers.map((tier) => tier.population).join('+'));

    const catalog = P.catalog(1000);
    add('the founding catalog is contiguous and whole',
      catalog.length === 1000
      && catalog.every((entry, index) => entry.id === index + 1)
      && new Set(catalog.map((entry) => entry.number)).size === 1000,
      `${catalog.length} entries`);

    const names = new Set(catalog.map((entry) => entry.name));
    add('no two species share a name', names.size === 1000, `${names.size} distinct`);

    add('each rarity tier fills its quota',
      P.tiers.every((tier) => catalog.filter((entry) => entry.tier === tier.key).length === tier.population),
      P.tiers.map((tier) => catalog.filter((entry) => entry.tier === tier.key).length).join(','));

    const tallies = P.tallies();
    add('all 26 families are populated',
      tallies.families.filter((family) => family.count > 0).length === 26
      && tallies.families.every((family) => family.count >= 38),
      tallies.families.map((family) => family.count).join(','));

    add('every family fights with a named kit',
      tallies.families.every((family) => {
        const kit = P.kit(family.key);
        return !!kit && !!kit.passive && kit.slots.length === 4 && !!kit.ultimate;
      }),
      `${tallies.families.filter((family) => P.kit(family.key)).length}/${tallies.families.length} kitted`);

    /* Ten families carry hand-written forms from the design doc; every other
       family is generated. A family is what was authored, so the forms hang
       off it rather than off each species. */
    const authored = ['dream', 'candy', 'jungle', 'music', 'tech', 'dino', 'time', 'royal', 'chaos', 'space'];
    const authoredOk = authored.every((key) => {
      const forms = P.familyForms(key);
      return !!forms && forms.length === 5
        && forms.every((form) => !!form.name && !!form.text)
        && forms[0].name === 'Baby' && forms[4].name === 'Ascended';
    });
    add('ten authored families carry five forms each',
      authoredOk
      && authored.every((key) => P.families.some((family) => family.key === key))
      && P.familyForms('bloom') === null,
      `${authored.length} families × 5 forms · generated families have none`);

    const dreamRow = puffverseRowHTML(P.species(6));
    add('a family with authored forms shows them on its rows',
      /data-kp-pv-family-forms="dream"/.test(dreamRow)
      && /Dream-mist trail, half-lidded/.test(dreamRow)
      && !/data-kp-pv-family-forms/.test(puffverseRowHTML(P.species(2))),
      'dream row has them, bloom row does not');

    /* Winterfire's coat is art, not a palette swap: a flame rim, snowflake
       markings and an ember core, all pure from the species id. */
    const wfSprite = { id: 'wf-art', speciesId: 26, element: 'frost', stage: 'baby', level: 1 };
    const wfArt = spriteSVG(wfSprite);
    const plainArt = spriteSVG({ ...wfSprite, speciesId: 1 });
    /* Portrait prototype: one family draws the real sprite, cached per species,
       with the egg swatch one toggle away. */
    const wfEntry = catalog.find((entry) => entry.family === 'winterfire');
    const spritePortrait = puffversePortraitHTML(wfEntry);
    add('a prototype family draws a sprite portrait',
      /data-kp-pv-portrait-art="sprite"/.test(spritePortrait)
      && /<svg/.test(spritePortrait)
      && /data-winterfire="1"/.test(spritePortrait)
      && puffversePortraitHTML(wfEntry) === spritePortrait,
      `${wfEntry.number} · ${spritePortrait.length} chars, cached`);

    puffverseView.portrait = 'swatch';
    const swatchPortrait = puffversePortraitHTML(wfEntry);
    puffverseView.portrait = 'sprite';
    add('the swatch is one toggle away',
      !/data-kp-pv-portrait-art/.test(swatchPortrait)
      && /<svg/.test(swatchPortrait)
      && swatchPortrait !== spritePortrait,
      `${swatchPortrait.length} chars of egg`);

    /* A species can be drawn on two surfaces at once (a crown card and its row),
       and the renderer derives every clip and gradient id from the portrait's
       own id. Surface-scoped ids keep those two copies from colliding. */
    const portraitIds = (html) => new Set(html.match(/\sid="[^"]+"/g) || []);
    const rowSurfaceIds = portraitIds(puffversePortraitHTML(wfEntry, 'row'));
    const rulerSurfaceIds = portraitIds(puffversePortraitHTML(wfEntry, 'ruler'));
    const sharedSurfaceIds = [...rowSurfaceIds].filter((id) => rulerSurfaceIds.has(id));
    add('the same species drawn twice shares no SVG ids',
      rowSurfaceIds.size > 0 && rulerSurfaceIds.size > 0 && sharedSurfaceIds.length === 0,
      `${rowSurfaceIds.size} row ids · ${rulerSurfaceIds.size} card ids · ${sharedSurfaceIds.length} shared`);

    /* Every sprite portrait is ~13.6 KB of markup, so the cache needs a ceiling:
       a player filtering through the catalogue cannot keep all of it resident. */
    puffversePortraitCache.clear();
    catalog.slice(0, 130).forEach((entry) => puffversePortraitHTML(entry));
    add('the portrait cache is bounded',
      puffversePortraitCache.size === 120,
      `${puffversePortraitCache.size} kept of 130 drawn`);

    /* The measured budget for the tab: forty rows under 320 KB of markup and one
       prototype family under 900 KB, so a family added to the prototype cannot
       quietly double what a page renders. */
    const pageMarkup = puffverseListHTML().length;
    puffverseView.family = 'winterfire';
    const familyMarkup = puffverseListHTML().length;
    puffverseView.family = 'all';
    add('a page of portraits stays inside its markup budget',
      pageMarkup > 0 && pageMarkup < 320000 && familyMarkup < 900000,
      `${Math.round(pageMarkup / 1024)} KB page · ${Math.round(familyMarkup / 1024)} KB family`);

    /* The chip names the mode it is in, and it is copy like the tier chips: a
       translated hub that still says "Swatch" is only half translated. */
    state.theme.language = 'es';
    puffverseView.portrait = 'swatch';
    const spanishFilters = puffverseFiltersHTML();
    puffverseView.portrait = 'sprite';
    state.theme.language = 'en';
    add('the mode chip is translated with the hub',
      /Muestra/.test(spanishFilters) && /aria-pressed="true"/.test(spanishFilters),
      'es · Muestra');

    /* The prototype is a list, not a special case: every family named there
       draws sprites and a family that is not named still draws its egg, so a
       second prototype family is one word, not a branch. */
    const prototypeRows = P.families.map((family) => {
      const entry = catalog.find((row) => row.family === family.key);
      return {
        key: family.key,
        draws: /data-kp-pv-portrait-art="sprite"/.test(puffversePortraitHTML(entry)),
        listed: PUFFVERSE_PORTRAIT_FAMILIES.includes(family.key),
      };
    });
    add('the portrait prototype draws exactly the families it lists',
      prototypeRows.every((row) => row.draws === row.listed),
      `${prototypeRows.filter((row) => row.listed).map((row) => row.key).join(' + ')} of ${prototypeRows.length} families`);

    /* Before inlining forty of them: the clip, gradient and star ids are all
       derived from the portrait sprite's own id, so a page of forty must not
       repeat a single one. */
    const winterfireRows = catalog.filter((entry) => entry.family === 'winterfire');
    const inlineIds = winterfireRows.map((entry) => puffversePortraitHTML(entry)).join('')
      .match(/\sid="[^"]+"/g) || [];
    const repeatedIds = inlineIds.filter((value, index) => inlineIds.indexOf(value) !== index);
    add('inlined sprite portraits share no SVG ids',
      inlineIds.length >= winterfireRows.length * 2 && repeatedIds.length === 0,
      `${inlineIds.length} ids over ${winterfireRows.length} portraits, ${repeatedIds.length} duplicates`);

    add('a Winterfire species wears its own markings',
      /data-winterfire="1"/.test(wfArt)
      && !/data-winterfire/.test(plainArt)
      && !/data-winterfire/.test(spriteSVG({ ...wfSprite, speciesId: null }))
      && spriteSVG(wfSprite) === wfArt,
      `${wfArt.length} vs ${plainArt.length} chars (+${wfArt.length - plainArt.length}), identical across calls`);

    add('every rarity tier changes the numbers, not just the colours',
      P.tiers.every((tier) => {
        const rarity = P.rarity(tier.key);
        const baby = P.stats(tier.key, 'baby');
        return !!rarity && Number.isFinite(rarity.modifier) && baby.hp > 0 && baby.atk > 0;
      })
      && P.stats('creator', 'baby').hp > P.stats('common', 'baby').hp
      && P.stats('mythic', 'apex').hp > P.stats('mythic', 'baby').hp,
      `${P.stats('common', 'baby').hp} -> ${P.stats('creator', 'baby').hp} HP at Baby`);

    add('the stat modifier climbs with the tier ladder',
      P.tiers.map((tier) => P.rarity(tier.key).modifier).join(',') === '0,15,35,60,90,130,160,180,200',
      P.tiers.map((tier) => P.rarity(tier.key).modifier).join(','));

    /* The card's numbers have to be the fight's numbers: a duel reads the same
       tier and form, through the core stat module, not the lazy catalogue. */
    const pvCommonBaby = puffleBattleProfile({ element: 'ember', stage: 'baby', level: 1, speciesId: 5, speciesTier: 'common' });
    const pvCreatorBaby = puffleBattleProfile({ element: 'ember', stage: 'baby', level: 1, speciesId: 1000, speciesTier: 'creator' });
    const pvCreatorApex = puffleBattleProfile({ element: 'ember', stage: 'apex', level: 1, speciesId: 1000, speciesTier: 'creator' });
    const gameCommonBudget = Object.values(PUFFLE_RARITY_STATS.common).reduce((sum, value) => sum + value, 0);
    add('a catalogue sprite fights on its own tier',
      pvCreatorBaby.total > pvCommonBaby.total * 2,
      `${pvCommonBaby.total} -> ${pvCreatorBaby.total} total`);
    add('the form a sprite wears lifts the fight',
      pvCreatorApex.total > pvCreatorBaby.total,
      `${pvCreatorBaby.total} -> ${pvCreatorApex.total} total`);
    add('a Puffverse Baby fights on the game scale, not the card scale',
      Math.abs(pvCommonBaby.total - gameCommonBudget) <= 6,
      `${pvCommonBaby.total} vs game ${gameCommonBudget}`);

    /* The 9x5 fight matrix. Two orders have to hold: every form beats the form
       below it, and every tier beats the tier below it at the same form. The
       two axes are deliberately not ranked against each other - growing a
       Common to its Apex out-fights a fresh Creator - so the check pins the
       orders that matter and prints the crossover instead of forbidding it. */
    const pvLadder = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'ancient', 'cosmic', 'creator'];
    const pvForms = ['baby', 'sprite', 'midadult', 'elder', 'apex'];
    const pvMatrix = pvLadder.map((tier) => pvForms.map((form) => puffverseCombatStats(tier, form).total));
    const formsClimb = pvMatrix.every((row) => row.every((value, index) => index === 0 || value > row[index - 1]));
    const tiersClimb = pvForms.map((_, column) => pvMatrix.map((row) => row[column]))
      .every((column) => column.every((value, index) => index === 0 || value > column[index - 1]));
    add('every form lifts the fight and every tier lifts the form',
      formsClimb && tiersClimb,
      `${pvMatrix[0][0]} (common baby) -> ${pvMatrix[0][4]} (common apex) -> ${pvMatrix[8][4]} (creator apex)`);

    /* Breeding reads the same ladder, so the core's copy of the bands and the
       family elements can never drift away from the catalogue's own tables. */
    add('the core breed bands match the catalogue populations',
      pvLadder.map((tier) => puffverseTierRange(tier).count).join(',') === P.tiers.map((tier) => tier.population).join(','),
      pvLadder.map((tier) => puffverseTierRange(tier).count).join(','));
    add('the core family elements match the catalogue',
      PUFFVERSE_FAMILY_ELEMENTS.length === P.families.length
      && P.families.every((family, index) => family.element === PUFFVERSE_FAMILY_ELEMENTS[index]),
      `${PUFFVERSE_FAMILY_ELEMENTS.length} elements`);

    /* A child may inherit the better parent's tier or the lesser one, never a
       rung above both - otherwise a 70-coin merge would undercut a 2,500-coin
       crown. Every pair, at the edges of the roll. */
    const breaches = pvLadder.flatMap((a, i) => pvLadder.map((b, j) => [a, b, i, j]))
      .filter(([a, b, i, j]) => [0.01, 0.25, 0.79, 0.8, 0.99]
        .some((roll) => pvLadder.indexOf(puffverseBreedTier(a, b, roll)) > Math.max(i, j)));
    add('a breed never out-ranks its better parent', breaches.length === 0,
      breaches.length ? breaches.map(([a, b]) => `${a}x${b}`).join(', ') : `${pvLadder.length ** 2} pairs held`);

    const bredSamples = [0, 0.13, 0.37, 0.5, 0.77, 0.99].map((roll) => puffverseBreedRoll(
      { speciesId: 10, speciesTier: 'common' },
      { speciesId: 900, speciesTier: 'cosmic' },
      0.1, roll, {}));
    add('a bred child is a real species in a tier its parents reached',
      bredSamples.every((bred) => !!bred && P.species(bred.id).tier === bred.tier
        && pvLadder.indexOf(bred.tier) <= pvLadder.indexOf('cosmic')),
      bredSamples.map((bred) => (bred ? `${bred.number} ${bred.tier}` : 'null')).join(', '));

    /* The Creator band holds one ID, so "Creator x Creator" has no second
       species to land on once the crown is already at court. */
    const crownHeld = puffverseBreedRoll(
      { speciesId: 1000, speciesTier: 'creator' },
      { speciesId: 1000, speciesTier: 'creator' }, 0.1, 0.5, { 1000: 1 });
    const crownFree = puffverseBreedRoll(
      { speciesId: 1000, speciesTier: 'creator' },
      { speciesId: 1000, speciesTier: 'creator' }, 0.1, 0.5, {});
    add('a crown already at court cannot be bred twice',
      crownHeld === null && !!crownFree && crownFree.id === 1000 && crownFree.tier === 'creator',
      crownHeld === null ? 'refused once held' : 'bred a second crown');

    /* The merge itself has to use the rule, not just expose it: two catalog
       eggs breed a child that carries a species, its tier and its element. */
    const bredChild = buildChild(
      { element: 'ember', breed: 'puff', stage: 'egg', palette: 'native', pattern: 'plain', speciesId: 2, speciesTier: 'common' },
      { element: 'ember', breed: 'puff', stage: 'egg', palette: 'native', pattern: 'plain', speciesId: 2, speciesTier: 'common' },
      true);
    add('an egg merge breeds a catalog species',
      !!bredChild.speciesId && bredChild.speciesTier === P.species(bredChild.speciesId).tier,
      bredChild.speciesId ? `${bredChild.speciesId} ${bredChild.speciesTier}` : 'no species');
    add('a bred species wears its own family element',
      !!bredChild.speciesId && bredChild.element === P.species(bredChild.speciesId).element,
      `${bredChild.element} vs ${bredChild.speciesId ? P.species(bredChild.speciesId).element : 'none'}`);

    /* The tier has to reach the creature, not just the catalogue row: the power
       list is what the detail card, the codex and the spirit page all show. */
    const tieredSprite = { id: 'tier-card', element: 'radiant', stage: 'baby', speciesId: 1000, speciesTier: 'creator' };
    const tierPower = spritePowers(tieredSprite).find((power) => power.kind === 'Tier');
    const plainPower = spritePowers({ id: 'plain-card', element: 'ember', stage: 'baby' }).find((power) => power.kind === 'Tier');
    add('a creature’s power list names its rarity tier',
      !!tierPower && /Creator/.test(tierPower.name)
      && tierPower.desc.includes(String(puffverseCombatStats('creator', 'baby').total))
      && !plainPower,
      tierPower ? `${tierPower.name} · ${tierPower.desc}` : 'no tier row');

    /* The tier is saved as a cache, so a save written before it existed - or one
       that lost the field - must still fight at its species' tier. */
    const lapsed = puffleBattleProfile({ element: 'ember', stage: 'baby', level: 1, speciesId: 1000 });
    add('a saved species without its tier still fights on it',
      lapsed.tier === 'creator' && lapsed.total === pvCreatorBaby.total,
      `${lapsed.tier || 'no tier'} · ${lapsed.total} vs ${pvCreatorBaby.total}`);

    /* Every surface that describes a fight reads the same profile: the living
       world's Combat row used to quote an element budget while the duel read
       the species' stat block. */
    const cosmicCheck = { id: 'roster-check', element: 'ember', stage: 'teen', level: 30, speciesId: 998 };
    const cosmicFight = puffleBattleProfile(cosmicCheck);
    const combatRow = (typeof livingConnectionsFor === 'function' ? livingConnectionsFor(cosmicCheck) : [])
      .find((row) => row.key === 'combat');
    const elementOnly = Math.round(pufflePower(puffleStatsFor('ember', 1)));
    const cosmicPower = Math.round(pufflePower(cosmicFight));
    add('the living world quotes the fight, not the element',
      !!combatRow && combatRow.value.includes(String(cosmicPower)) && cosmicPower !== elementOnly,
      combatRow ? `${combatRow.value} (element-only ${elementOnly})` : 'no combat row');

    add('kit slots unlock with the five forms',
      P.kit('ember').slots.map((slot) => slot.stage).join(',') === 'baby,sprite,midadult,elder'
      && P.kit('ember').ultimate.stage === 'apex',
      `${P.kit('ember').slots.map((slot) => slot.stage).join(',')} then ${P.kit('ember').ultimate.stage}`);

    /* One spine, and no kit nobody can reach: the catalogue used to carry a
       Seasonal kit with no Seasonal family, and a second copy of the five-form
       list for kits alone. Both are the kind of dead table that grows back. */
    const spine = PUFFVERSE_STAT_STAGE_KEYS;
    const kitReport = tallies.families.map((family) => P.kit(family.key));
    add('every kit is reachable and shares one form spine',
      Object.keys(P.kits).every((kitKey) => kitReport.some((kit) => kit && kit.key === kitKey))
      && kitReport.every((kit) => kit
        && kit.passive.stage === spine[0]
        && kit.slots.map((slot) => slot.stage).join(',') === spine.slice(0, 4).join(',')
        && kit.ultimate.stage === spine[spine.length - 1]),
      `${Object.keys(P.kits).length} kits, ${kitReport.length} families`);

    add('every region hosts species',
      tallies.regions.every((region) => region.count > 0),
      tallies.regions.map((region) => region.count).join(','));

    add('every species maps to a real game element',
      catalog.every((entry) => entry.element && typeof ELEMENTS !== 'undefined' && !!ELEMENTS[entry.element]),
      [...new Set(catalog.map((entry) => entry.element))].length + ' elements');

    const rulers = [997, 998, 999, 1000].map((id) => P.species(id));
    add('the four rulers close the catalog',
      rulers.map((rul) => rul.name).join('|') === 'Auroruff|Eclipsebun|Chronofloof|Infinity Puff'
      && rulers[0].tier === 'cosmic' && rulers[3].tier === 'creator'
      && rulers.every((rul) => rul.ruler && rul.court),
      rulers.map((rul) => `${rul.number} ${rul.name}`).join(' · '));

    add('every species is a pure function of its number',
      JSON.stringify(P.species(427)) === JSON.stringify(P.species(427))
      && P.species(427).number === '#0427',
      P.species(427).name);

    const frontier = P.species(1500);
    add('the frontier keeps minting past #1000',
      frontier.id === 1500 && frontier.number === '#1500' && !!frontier.familyName
      && frontier.forms.length >= 4
      && /^[A-Za-z]+$/.test(frontier.name)
      && JSON.stringify(frontier) === JSON.stringify(P.species(1500)),
      `${frontier.number} ${frontier.name}`);

    /* The 9,000-species frontier is three named lines in strict rotation, so
       it really is 3,000 Puffles, 3,000 Muffles and 3,000 Ruffles, spread over
       every family and every tier. The founding 1,000 keep no line: their
       names are pinned by the fingerprint above. */
    const frontierEntries = [];
    for (let id = P.founding + 1; id <= P.founding + 9000; id += 1) frontierEntries.push(P.species(id));
    const lineCounts = P.lines.map((line) => frontierEntries.filter((entry) => entry.line === line.key).length);
    add('the frontier is 3,000 Puffles, 3,000 Muffles and 3,000 Ruffles',
      P.lines.length === 3 && P.frontier === 9000
      && lineCounts.every((count) => count === 3000)
      && frontierEntries.every((entry) => entry.lineName && entry.lineIcon)
      && catalog.every((entry) => entry.line === null),
      `${P.lines.map((line, index) => `${line.name} ${lineCounts[index]}`).join(' · ')}`);

    add('every line wears its own name endings',
      P.lines.every((line) => frontierEntries
        .filter((entry) => entry.line === line.key)
        .every((entry) => line.ends.some((end) => entry.name.toLowerCase().endsWith(end)))),
      P.lines.map((line) => `${line.name}: ${line.ends[0]}…${line.ends[line.ends.length - 1]}`).join(' · '));

    add('the frontier covers every family and every tier',
      new Set(frontierEntries.map((entry) => entry.family)).size === P.families.length
      && new Set(frontierEntries.map((entry) => entry.tier)).size === P.tiers.length,
      `${new Set(frontierEntries.map((entry) => entry.family)).size} families · ${new Set(frontierEntries.map((entry) => entry.tier)).size} tiers`);

    const everyName = new Set([...catalog, ...frontierEntries].map((entry) => entry.name));
    add('all 10,000 species keep distinct names',
      everyName.size === 10000, `${everyName.size} distinct`);

    const muffles = P.matches({ line: 'muffle' });
    add('one line can be browsed on its own',
      muffles.length === 3000 && muffles.every((entry) => entry.line === 'muffle'),
      `${muffles.length} muffles`);

    add('the panel offers a chip for each line',
      (puffverseFiltersHTML().match(/data-kp-pv-line=/g) || []).length === 3,
      '3 line chips');

    /* ---- the Universe layer: 9,000 species over 300 families -------------- */
    const U = window.PUFFLE_UNIVERSE;
    add('the universe publishes 9,000 species over 300 families',
      !!U && U.total === 9000 && U.families.length === 300
      && new Set(U.families.map((family) => family.name)).size === 300,
      U ? `${U.families.length} families` : 'missing');
    add('the rarity bands sum to 100% over ten tiers',
      U.rarities.reduce((sum, band) => sum + band.rate, 0) === 100 && U.rarities.every((band, i) => band.tier === i + 1),
      U.rarities.map((band) => `${band.name} ${band.rate}%`).join(' · '));

    const universe = U.all();
    const universeNames = new Set(universe.map((row) => row.name));
    add('every universe species carries the full sheet',
      universe.length === 9000 && universe.every((row) => row.family && row.rarityName
        && row.tierName && row.eggName && row.ability && row.favourite
        && row.evolution.length === 5 && row.trial.objectives.length === 3),
      `${universe.length} species`);
    add('universe names are unique across all 9,000',
      universeNames.size === 9000, `${universeNames.size} distinct`);

    const perFamily = U.families.map((family) => universe.filter((row) => row.familyId === family.id).length);
    add('each family holds exactly thirty species',
      perFamily.every((count) => count === 30),
      `${Math.min(...perFamily)}-${Math.max(...perFamily)} per family`);

    const kinds = universe.reduce((acc, row) => { acc[row.kind] = (acc[row.kind] || 0) + 1; return acc; }, {});
    add('hybrids and tri-brids stand beside the pure breeds',
      kinds.Pure > 0 && kinds.Hybrid > 0 && kinds['Tri-Brid'] > 0,
      Object.entries(kinds).map(([key, count]) => `${key} ${count}`).join(' · '));

    /* ---- the eggs are obtainable: buy one, or find one a day -------------- */
    const shelfSpecies = U.species(1);
    state.coins = Math.max(Number(state.coins) || 0, TIER_EGG_META[shelfSpecies.rarity].price);
    const coinsBefore = state.coins;
    const boughtEgg = Actions.buyUniverseEgg(1);
    add('buying a universe egg puts that exact shell in the Nest',
      boughtEgg.ok && boughtEgg.egg.universeId === 1 && boughtEgg.egg.name === shelfSpecies.name
      && boughtEgg.egg.universeRarity === shelfSpecies.rarityName
      && state.coins === coinsBefore - TIER_EGG_META[shelfSpecies.rarity].price,
      boughtEgg.ok ? `${boughtEgg.egg.eggLabel} for ${boughtEgg.price}` : String(boughtEgg.reason));
    if (boughtEgg.ok) boughtEgg.egg.hatch = 100;
    const hatchedEgg = boughtEgg.ok ? Actions.hatchEgg(boughtEgg.egg.id) : { ok: false, reason: 'no-egg' };
    add('universe eggs are priced by the one tier egg list',
      boughtEgg.ok && boughtEgg.price === TIER_EGG_META[shelfSpecies.rarity].price
      && TIER_EGG_META.common.price < TIER_EGG_META.rare.price
      && TIER_EGG_META.rare.price < TIER_EGG_META.celestial.price,
      `${TIER_EGG_META['common'].price} / ${TIER_EGG_META['rare'].price} / ${TIER_EGG_META['celestial'].price}`);

    const heldAgain = Actions.buyUniverseEgg(1);
    state.coins = Math.max(Number(state.coins) || 0, TIER_EGG_META[shelfSpecies.rarity].price);
    const heldConfirmed = Actions.buyUniverseEgg(1, { confirm: true });
    add('a second copy of a held species asks before it spends',
      heldAgain.ok === false && heldAgain.reason === 'held' && heldConfirmed.ok === true,
      `first ${heldAgain.reason || 'bought'} · second ${heldConfirmed.ok ? 'bought' : heldConfirmed.reason}`);

    add('that egg hatches into the species it was named for',
      hatchedEgg.ok && hatchedEgg.sprite.stage !== 'egg' && hatchedEgg.sprite.name === shelfSpecies.name,
      hatchedEgg.ok ? `${hatchedEgg.sprite.name} (${hatchedEgg.sprite.stage})` : String(hatchedEgg.reason));
    const foundEgg = Actions.findUniverseEgg();
    const foundEggAgain = Actions.findUniverseEgg();
    add('a universe egg can also be found, once a day',
      foundEgg.ok && foundEgg.egg.universeId >= 1 && !foundEggAgain.ok && foundEggAgain.reason === 'found',
      foundEgg.ok ? foundEgg.species.name : String(foundEgg.reason));

    /* ---- the generated stage ladder over the level cap --------------------- */
    add('the stage ladder covers the cap exactly',
      MAX_LEVEL === 500000000 && STAGE_LADDER_TOTAL === 10000000
      && STAGE_LADDER_SPAN === 50,
      `${STAGE_LADDER_TOTAL.toLocaleString()} stages · ${MAX_LEVEL.toLocaleString()} levels`);
    add('levels land on one stage each with no remainder',
      stageLadderFor(1).index === 1 && stageLadderFor(50).index === 1
      && stageLadderFor(51).index === 2 && stageLadderFor(500000000).index === 10000000
      && stageLadderFor(500000000).max === 500000000
      && stageLadderFor(25000000).epoch === 'Seedling'
      && stageLadderFor(50000001).epoch === 'Wanderer',
      `${stageLadderFor(1).name} → ${stageLadderFor(500000000).name}`);
    add('the named stages are the first 200 rungs, not extra ones',
      stageLadderFor(10000).index === 200 && stageLadderFor(10000).max === 10000
      && stageLadderSummary().includes('stage 200 of 10,000,000 numbered stages'),
      stageLadderSummary());
    /* A feast past the last named milestone has to step one numbered stage: the
       old target was the cap, which sums 500 million levels and never returns. */
    const feastSprite = (hatchedEgg.ok && hatchedEgg.sprite) || state.sprites.find((s) => s.stage !== 'egg');
    if (feastSprite) {
      const beforeLevel = feastSprite.level;
      const beforeStage = feastSprite.stage;
      feastSprite.level = 10500;
      feastSprite.xp = 0;
      feastSprite.stage = 'celestial';
      const started = Date.now();
      const feast = stageFeastRaw(feastSprite);
      const ms = Date.now() - started;
      add('a Starpath Feast above the named stages steps one numbered stage',
        feast.ok && feast.target === 10501 && feastSprite.level === 10501 && ms < 4000,
        `${beforeLevel} → ${feastSprite.level} in ${ms} ms · target ${feast.target}`);
      feastSprite.level = beforeLevel;
      feastSprite.stage = beforeStage;
      feastSprite.xp = 0;
    }

    /* ---- eggs: every class at every rarity, in three colour finishes ------ */
    const eggMatrix = U.eggs();
    const eggKeys = new Set(eggMatrix.map((egg) => egg.key));
    add('the egg matrix covers every class, rarity and finish',
      eggMatrix.length === 300 && eggKeys.size === 300
      && U.eggCount === eggMatrix.length && U.eggClasses.length === 10
      && new Set(eggMatrix.map((egg) => egg.type)).size === 10
      && new Set(eggMatrix.map((egg) => egg.rarity)).size === 10
      && eggMatrix.every((egg) => egg.shell && egg.shell2 && egg.tier >= 1 && egg.tier <= 10),
      `${eggMatrix.length} eggs · ${new Set(eggMatrix.map((egg) => egg.type)).size} classes`);

    add('every species hatches from an egg of its own rarity',
      universe.every((row) => row.eggRarity === row.rarity && eggKeys.has(row.egg)
        && /^#[0-9a-f]{6}$/i.test(String(row.shell)) && /^#[0-9a-f]{6}$/i.test(String(row.shell2))),
      `${new Set(universe.map((row) => row.eggType)).size} egg classes in use`);

    add('a family hatches one egg class, the one its element names',
      U.families.every((family) => {
        const rows = universe.filter((row) => row.familyId === family.id);
        return rows.length === 30 && new Set(rows.map((row) => row.eggType)).size === 1;
      }),
      `${new Set(U.families.map((family) => family.eggType)).size} classes over 300 families`);

    /* ---- the card says what you hold, and what the shell looks like -------- */
    const shelf = U.species(2);
    state.coins = Math.max(Number(state.coins) || 0, TIER_EGG_META[shelf.rarity].price);
    const shelfEgg = Actions.buyUniverseEgg(2);
    pwQueryGuard: {
      puffleUniverseView.query = shelf.name;
      const html = puffleUniverseBodyHTML();
      puffleUniverseView.query = '';
      add('a kept universe species says so on its card',
        shelfEgg.ok && html.includes('✓ in Nest'), shelfEgg.ok ? 'badge printed' : String(shelfEgg.reason));
      add('the egg line prints its shell pair and finish mark',
        html.includes('kp-pu-shell') && html.includes(shelf.eggMark),
        shelf.eggMark);
    }
    add("the find button is spent once today's egg is in the Nest",
      puffleUniverseHTML().includes(puffleUniverseFoundToday() ? 'disabled' : "Find today's egg"),
      puffleUniverseFoundToday() ? 'disabled' : 'available');

    /* ---- completion: the universe counts where progress is read ----------- */
    const ownedBefore = U.progress().owned;
    state.coins = Math.max(Number(state.coins) || 0, TIER_EGG_META[U.species(3).rarity].price);
    const freshBuy = Actions.buyUniverseEgg(3);
    const progress = U.progress();
    add('completion counts distinct species, not eggs',
      freshBuy.ok === true && U.progress().owned === ownedBefore + 1 && progress.total === 9000,
      `${ownedBefore} → ${U.progress().owned} of ${progress.total}`);
    const familyOne = U.familyProgress(1);
    add('every family is measured out of thirty',
      familyOne.total === 30 && familyOne.owned >= 0 && familyOne.owned <= 30
      && progress.familiesStarted >= 1 && progress.familiesComplete <= 300,
      `${familyOne.owned}/30 in family 1 · ${progress.familiesStarted} started · ${progress.familiesComplete} complete`);
    add('the collection and codex print the universe progress',
      universeProgressHTML().includes(progress.total.toLocaleString())
      && universeFamilyCodexHTML().includes('Sprite Puffle Universe families')
      && (typeof atlasUniverseSectionHTML !== 'function' || atlasUniverseSectionHTML().includes('data-universe-families')),
      'collection · codex · atlas');

    /* ---- the save keeps the universe, its crest and the daily find -------- */
    const savedUniverse = normalizeSprite({
      universeId: 4321, universeName: 'Starflare', universeFamily: 'Star Nebula',
      universeRarity: 'Mythic', universeCrest: 12, found: '2026-12-03',
    });
    add('every universe field the game writes survives a reload',
      savedUniverse.universeId === 4321 && savedUniverse.universeName === 'Starflare'
      && savedUniverse.universeFamily === 'Star Nebula' && savedUniverse.universeRarity === 'Mythic'
      && savedUniverse.universeCrest === 12 && savedUniverse.found === '2026-12-03'
      && normalizeSprite({ universeId: 9001 }).universeId === null
      && normalizeSprite({ universeCrest: 301 }).universeCrest === null
      && normalizeSprite({ found: 'yesterday' }).found === null
      && normalizeSprite({ universeRarity: 'x'.repeat(40) }).universeRarity === null,
      'id, name, family, rarity, crest and the find date');

    /* ---- a family's 30/30 trial pays its Core and stamps its Sigil -------- */
    const sigil = PUFFLE_UNIVERSE.sigil(1);
    add('every family draws its own stable sigil',
      /^<svg/.test(sigil) && sigil === PUFFLE_UNIVERSE.sigil(1)
      && sigil !== PUFFLE_UNIVERSE.sigil(2) && /data-kp-sigil="1"/.test(sigil),
      'family 1 vs family 2');

    /* A family's 30 species are every 300th id: 1, 301, 601 … 8701. */
    for (let slot = 0; slot < 30; slot += 1) {
      const id = 1 + 300 * slot;
      if (!PUFFLE_UNIVERSE.held().has(id)) state.sprites.push(universeEggFor(PUFFLE_UNIVERSE.species(id)));
    }
    const familyEgg = state.sprites.find((s) => s.stage === 'egg' && s.universeId
      && PUFFLE_UNIVERSE.family(s.universeId).id === 1);
    if (familyEgg) familyEgg.hatch = 100;
    const coreBefore = state.coins;
    const crestHatch = familyEgg ? Actions.hatchEgg(familyEgg.id) : { ok: false };
    add('a completed family pays its Core and stamps its Sigil',
      crestHatch.ok === true && PUFFLE_UNIVERSE.crests().has(1)
      && U.progress().crests >= 1 && state.coins >= coreBefore + 900
      && state.sprites.some((s) => s.universeCrest === 1),
      crestHatch.ok ? `crest 1 · +${state.coins - coreBefore} Stardust` : String(crestHatch.reason));

    const crestPanel = kingdomPanelHTML('kingdom');
    add('the hub shows earned sigils and offers the uncharted egg',
      /data-kp-sigils/.test(crestPanel) && /data-kp-pu-uncharted/.test(crestPanel),
      'sigil row · uncharted pull');

    /* ---- the whole universe: the Crown waits for the last family ---------- */
    add('the Cosmos Crown waits for every family and survives a reload',
      universeCrownDue({ familiesComplete: 300 }) === true
      && universeCrownDue({ familiesComplete: 299 }) === false
      && universeCrownDue(null) === false
      && freshState().universeCrown === false
      && hydrateSave({ ...JSON.parse(JSON.stringify(state)), universeCrown: true }).universeCrown === true,
      '300 families · new saves start false · the save keeps it');
    state.universeCrown = true;
    const crownPanel = kingdomPanelHTML('kingdom');
    add('the hub and the collection card name an earned Cosmos Crown',
      /data-universe-crown/.test(crownPanel)
      && /Cosmos Crown/.test(universeProgressHTML())
      && /data-goto-universe/.test(universeProgressHTML()),
      'hub banner · collection line · link to the universe');
    state.universeCrown = false;

    /* ---- the daily find: consecutive days, no counter to inflate ---------- */
    add('the find streak counts only consecutive days',
      puffleFindStreak(new Date('2026-12-03T00:00:00Z'), ['2026-12-03', '2026-12-02', '2026-11-30']) === 2
      && puffleFindStreak(new Date('2026-12-03T00:00:00Z'), ['2026-12-02']) === 0
      && puffleFindStreak(new Date('2026-12-03T00:00:00Z'), []) === 0,
      'today+yesterday=2 · gap ends the run');

    /* ---- a hatched species keeps its name, family and Puffle Age ---------- */
    if (crestHatch.ok && crestHatch.sprite) {
      const chipSprite = crestHatch.sprite;
      const levelBefore = chipSprite.level;
      chipSprite.level = 600;
      openSpriteDetail(chipSprite.id);
      await new Promise((resolve) => setTimeout(resolve, 150));
      const universeChip = document.querySelector('[data-universe-species]');
      const ageChip = document.querySelector('[data-puffle-age]');
      const age = PUFFLE_COSMOS.ageFor(600);
      add('the sprite card names its universe species and Puffle Age',
        !!universeChip && universeChip.dataset.universeSpecies === String(chipSprite.universeId)
        && universeChip.textContent.includes(chipSprite.universeName)
        && universeChip.textContent.includes('🛡️')
        && !!ageChip && ageChip.dataset.puffleAge === age.key
        && ageChip.textContent.includes(age.name),
        universeChip ? `${universeChip.textContent.trim()} · ${ageChip ? ageChip.textContent.trim() : 'no age'}` : 'no universe chip');
      /* The numbered ladder reads on both the card and the sheet, at the same
         rank the Bonds paragraph prints: level 600 is stage 12 of 50-level steps. */
      const detailLadder = document.querySelector('[data-stage-ladder]');
      const ladder = stageLadderFor(600);
      const cardHTML = spriteCardHTML(chipSprite);
      add('the stage ladder reads on the card and the detail sheet',
        !!detailLadder && detailLadder.dataset.stageLadder === String(ladder.index)
        && detailLadder.textContent.includes(`Stage ${ladder.index.toLocaleString('en-US')} of ${ladder.of.toLocaleString('en-US')}`)
        && cardHTML.includes(`data-stage-ladder="${ladder.index}"`)
        && cardHTML.includes('Stage 12')
        && !spriteCardHTML({ ...chipSprite, stage: 'egg' }).includes('data-stage-ladder'),
        detailLadder ? detailLadder.textContent.trim() : 'no ladder chip');
      chipSprite.level = levelBefore;
      if (typeof closeAllOverlays === 'function') closeAllOverlays();
    }

    /* ---- the collection route: never a duplicate -------------------------- */
    state.coins = Math.max(Number(state.coins) || 0, PUFFLE_UNIVERSE.unchartedPrice);
    const heldBeforePull = PUFFLE_UNIVERSE.held();
    const uncharted = Actions.buyUnchartedEgg({ roll: 0.37 });
    add('the uncharted egg always carries a species the Nest does not hold',
      uncharted.ok === true && !!uncharted.species && !heldBeforePull.has(uncharted.species.id)
      && uncharted.price === PUFFLE_UNIVERSE.unchartedPrice
      && PUFFLE_UNIVERSE.held().has(uncharted.species.id),
      uncharted.ok ? `${uncharted.species.number} ${uncharted.species.name} · ${uncharted.price} Stardust` : String(uncharted.reason));

    /* ---- a named species is not merge stock ------------------------------- */
    const namedShell = universeEggFor(U.species(2));
    const plainShell = rollEgg('common');
    state.sprites.push(namedShell, plainShell);
    const mergeTry = Actions.previewMerge(namedShell.id, plainShell.id);
    add('a Sprite Puffle egg refuses to merge away its species',
      !!mergeTry && /named species/.test(String(mergeTry.error || '')), mergeTry && mergeTry.error);
    const mergeDone = Actions.completeMerge(namedShell.id, plainShell.id, rollEgg('common'));
    add('the merge action refuses a named shell even when called directly',
      mergeDone.ok === false && mergeDone.reason === 'universe'
      && state.sprites.includes(namedShell) && state.sprites.includes(plainShell),
      String(mergeDone.reason));

    /* ---- the hub points at the next family to finish ---------------------- */
    const near = U.nearComplete(3);
    add('the hub can name the families closest to finished',
      near.length > 0 && near.length <= 3
      && near.every((row) => row.owned > 0 && row.owned < 30 && row.total === 30 && !!row.family.name)
      && near.every((row, index) => index === 0 || near[index - 1].owned >= row.owned),
      near.map((row) => `${row.family.name} ${row.owned}/30`).join(' · '));
    add('the hub renders those families as a way in',
      /data-kp-pu-near/.test(crestPanel) && /data-kp-pu-family=/.test(crestPanel),
      'family chips in the hub');

    /* ---- a claimed find says when the next one unlocks -------------------- */
    const foundShell = universeEggFor(U.species(3));
    foundShell.found = new Date().toISOString().slice(0, 10);
    state.sprites.push(foundShell);
    add('a claimed find says when the next one unlocks',
      /00:00 UTC/.test(kingdomPanelHTML('kingdom')), 'next-unlock copy shown');

    const kingdomRows = puffleKingdoms();
    const kingdomWithEgg = kingdomRows.filter((kingdom) => kingdom.egg && kingdom.egg.name && kingdom.egg.shell);
    add('every Puffle kingdom carries an egg',
      kingdomRows.length > 0 && kingdomWithEgg.length === kingdomRows.length
      && new Set(kingdomWithEgg.map((kingdom) => kingdom.egg.type)).size === 10,
      `${kingdomWithEgg.length} kingdoms · ${new Set(kingdomWithEgg.map((kingdom) => kingdom.egg.type)).size} egg classes`);

    /* ---- the 25 Puffle Ages --------------------------------------------- */
    const ages = PUFFLE_COSMOS.ages;
    add('the age ladder has 40 ages with abilities and bands',
      ages.length === 40 && ages.every((age, index) => age.index === index + 1
        && age.name && age.ability && age.effects.length >= 1 && age.group),
      `${ages.length} ages · ${new Set(ages.map((age) => age.group)).size} groups`);

    const sections = PUFFLE_COSMOS.ageGroups;
    add('the seven age sections are named once, in ladder order',
      sections.length === 7
      && ages.every((age) => sections.some((section) => section.key === age.group))
      && sections.every((section, index) => index === 0 || sections[index - 1].key !== section.key)
      && sections[0].label === 'Early ages' && sections[6].label === 'Divine',
      sections.map((section) => section.label).join(' · '));

    const bands = ages.filter((age) => !age.unique);
    const bandBreak = bands.findIndex((age, index) => index > 0 && !(age.min > bands[index - 1].min && age.max > age.min));
    add('the age bands climb without overlapping',
      bandBreak === -1,
      bandBreak === -1
        ? `${bands[0].band} → ${bands[bands.length - 1].band}`
        : `${bands[bandBreak - 1].name} ${bands[bandBreak - 1].band} then ${bands[bandBreak].name} ${bands[bandBreak].band}`);

    /* Every age starts the level after the one before it, which is why a band
       can be the age's own min and max instead of reaching into the next row. */
    const gap = bands.findIndex((age, index) => index > 0 && age.min !== bands[index - 1].max + 1);
    add('each age begins the level after the last',
      gap === -1,
      gap === -1 ? '39 contiguous bands' : `${bands[gap - 1].name} ends ${bands[gap - 1].max}, ${bands[gap].name} starts ${bands[gap].min}`);

    add('the First Puff is unique, last and outside the level bands',
      ages[39].unique === true && ages[39].name === 'First Puff'
      && ages[39].band === 'Age unknown' && ages.filter((age) => age.unique).length === 1,
      ages[39].band);

    add('every Millionth-Age ascension has its own sovereign and ability',
      ages[16].name === 'Origin Puff' && ages[16].band === '1M–2M'
      && ages[17].name === 'Forest Sovereign' && ages[24].name === 'Galaxy Sovereign'
      && ages[24].band === '9M–10M'
      && ages.slice(16, 25).every((age) => age.group === 'Ascension' && age.ability.endsWith('')),
      `${ages[16].name} → ${ages[24].name}`);

    add('the secret evolutions climb from Prime Puff to First Puff',
      ages[25].name === 'Prime Puff' && ages[25].band === '10M–20M'
      && ages[37].name === 'Multiverse Puff' && ages[38].name === 'Infinity Puff Supreme',
      `${ages[25].name} → ${ages[38].name}`);

    add('an age is looked up from the level it has reached',
      PUFFLE_COSMOS.ageFor(0).name === 'Spark' && PUFFLE_COSMOS.ageFor(1).name === 'Spark'
      && PUFFLE_COSMOS.ageFor(2).name === 'Pufflet' && PUFFLE_COSMOS.ageFor(100).name === 'Young Puffle'
      && PUFFLE_COSMOS.ageFor(101).name === 'Puffle' && PUFFLE_COSMOS.ageFor(1e13).name === 'Sprite Hollow Guardian'
      && PUFFLE_COSMOS.ageFor(1e15).name === 'Multiverse Puff' && PUFFLE_COSMOS.ageFor(1e13).unique === false,
      `${PUFFLE_COSMOS.ageFor(0).name} → ${PUFFLE_COSMOS.ageFor(1e15).name}`);

    const last = PUFFLE_COSMOS.ultraRank(PUFFLE_COSMOS.ultraLast);
    add('the Ultra-Ascended ladder runs past First Puff to The Last Puff',
      PUFFLE_COSMOS.ultraRank(26).name === 'Second Puff' && PUFFLE_COSMOS.ultraRank(27).name === 'Third Puff'
      && PUFFLE_COSMOS.ultraRank(28).name === 'Fourth Puff'
      && last.rank === 9000024 && last.name === 'The Last Puff'
      && PUFFLE_COSMOS.ultraRank(26).bonuses.luck === 1 && PUFFLE_COSMOS.ultraRank(126).bonuses.harvest === 101
      && PUFFLE_COSMOS.ultraRank(1000000).unlocks.creationTier === 'Forest Creator',
      `${PUFFLE_COSMOS.ultraRank(26).name} → ${last.name} · luck ${PUFFLE_COSMOS.ultraRank(26).bonuses.luck} · harvest126 ${PUFFLE_COSMOS.ultraRank(126).bonuses.harvest} · tier ${PUFFLE_COSMOS.ultraRank(1000000).unlocks.creationTier}`);

    add('the last ultra rank prints its own magnitude, not a rounded one',
      last.band === '9×10^23+', last.band);

    /* ---- the Millionfold Cosmos: a generator, not a table ---------------- */
    const C = PUFFLE_COSMOS;
    const cosmosCounts = C.counts();
    add('the cosmos publishes a million bloodlines and their worlds',
      cosmosCounts.families === 1000000 && cosmosCounts.bloodlines === 1000000
      && cosmosCounts.kingdoms === 1000000 && cosmosCounts.worlds === 10000
      && cosmosCounts.galaxies === 100 && cosmosCounts.dishes === 400,
      `${cosmosCounts.families.toLocaleString()} families · ${cosmosCounts.worlds} worlds · ${cosmosCounts.galaxies} galaxies`);

    const cosmosSample = [1, 2, 100, 10001, 500000, 1000000].map((id) => C.family(id));
    add('cosmos families are deterministic and distinct',
      JSON.stringify(C.family(500000)) === JSON.stringify(cosmosSample[4])
      && new Set(cosmosSample.map((row) => row.name)).size === cosmosSample.length
      && cosmosSample[5].number === '#1000000'
      && cosmosSample.every((row) => row.personality && row.likes.length === 2 && row.dislikes.length === 1
        && row.world && row.galaxy && row.power && row.lore && row.bloodline),
      cosmosSample.map((row) => row.number).join(' '));

    const cosmosWorld = C.world(1);
    add('every world feeds its visitors',
      !!cosmosWorld.meal && !!cosmosWorld.drink && !!cosmosWorld.snack
      && !!cosmosWorld.galaxy && !!cosmosWorld.element,
      `${cosmosWorld.name}: ${cosmosWorld.meal} / ${cosmosWorld.drink} / ${cosmosWorld.snack}`);

    const dishKinds = new Set([1, 2, 3].map((id) => C.dish(id).kind));
    add('meals, drinks and snacks all exist',
      dishKinds.size === 3, [...dishKinds].join(' · '));

    add('a favourite changes with the calendar',
      C.favourite(3, 0).dish !== C.favourite(3, 1).dish,
      `${C.favourite(3, 0).dish} → ${C.favourite(3, 1).dish}`);

    const fusion = C.power(2, 5);
    add('two families fuse into one stable power',
      fusion.of.length === 2 && fusion.elements.length === 2 && !!fusion.name && !!fusion.lore
      && C.power(2, 5).name === fusion.name && C.power(2, 6).name !== fusion.name,
      fusion.name);

    /* The cosmos left the Kingdom hub for its own page; the hub keeps one link
       so the layer is still reachable from the game. */
    const kingdomPanel = kingdomPanelHTML('kingdom');
    add('the cosmos lives on its own page, linked from the Kingdom hub',
      !/data-kp-tab="cosmos"/.test(kingdomSheetBody('kingdom'))
      && /href="cosmos.html"/.test(kingdomPanel)
      && !/data-kp-cosmos-hero/.test(kingdomPanelHTML('cosmos')),
      'one link · no cosmos tab');

    const universePanel = kingdomPanelHTML('kingdom');
    add('the kingdom tab pages the universe',
      (universePanel.match(/data-kp-pu="/g) || []).length === 24
      && /data-kp-pu-more/.test(universePanel),
      '24 cards of 9,000');

    let refused = false;
    try { P.species(10001); } catch (err) { refused = err instanceof RangeError; }
    add('an ID past the minted frontier is refused', refused, 'RangeError');

    add('rarer tiers climb further up the ladder',
      P.species(1).forms.length === 4 && P.species(950).forms.length === 5 && P.species(1000).forms.length === 6,
      `${P.species(1).forms.length}/${P.species(950).forms.length}/${P.species(1000).forms.length} forms`);

    /* ---- the hub tab ---- */
    openSpriteKingdom('puffverse');
    const shell = await waitFor(() => document.querySelector('[data-kp-tab="puffverse"]') && document.querySelector('.kp-pv-row'));
    const rows = document.querySelectorAll('.kp-pv-row').length;
    const rulerCards = document.querySelectorAll('.kp-pv-ruler').length;
    add('the hub lists the catalog and filters it',
      !!shell && rulerCards === 4 && rows === 40,
      `${rulerCards} rulers · ${rows} rows`);

    /* The mode chip and a row's portrait are different controls. The portrait
       sits in the row's summary, so a tap on it has to open the row; sharing
       the chip's attribute made every portrait tap flip the whole list. */
    const modeChip = document.querySelector('[data-kp-pv-portrait-mode]');
    const prototypeRow = [...document.querySelectorAll('.kp-pv-row')]
      .find((node) => node.querySelector('[data-kp-pv-portrait-art="sprite"]'));
    if (prototypeRow) prototypeRow.querySelector('.kp-pv-portrait').click();
    add('a row portrait opens its row instead of flipping the mode',
      !!prototypeRow && prototypeRow.open === true
      && modeChip.getAttribute('aria-pressed') === 'false',
      prototypeRow ? `#${prototypeRow.dataset.kpPv} open · mode ${modeChip.textContent.trim()}` : 'no prototype row');

    add('the crown cards offer a court claim',
      [...document.querySelectorAll('.kp-pv-ruler')]
        .every((card) => card.querySelector('[data-kp-pv-court], .kp-pv-owned'))
      && !document.querySelector('.kp-pv-ruler [data-kp-pv-buy]'),
      '4 crown cards, none on the shelf');

    document.querySelector('[data-kp-pv-tier="creator"]').click();
    const creator = await waitFor(() => {
      const row = document.querySelector('.kp-pv-row');
      return document.querySelectorAll('.kp-pv-row').length === 1 && row && row.textContent.includes('Infinity Puff') ? row : null;
    });
    add('the rarity filter narrows to its quota',
      !!creator, creator ? creator.querySelector('.kp-pv-name').textContent : 'no row');

    document.querySelector('[data-kp-pv-tier="all"]').click();
    const input = await waitFor(() => document.querySelector('[data-kp-pv-query]'));
    input.value = 'Auroruff';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const found = await waitFor(() => {
      const row = document.querySelector('.kp-pv-row');
      return document.querySelectorAll('.kp-pv-row').length === 1 && row && row.textContent.includes('Auroruff') ? row : null;
    });
    add('search finds a species by name', !!found, found ? found.querySelector('.kp-pv-name').textContent : 'no match');

    input.value = '#1500';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const minted = await waitFor(() => {
      const row = document.querySelector('.kp-pv-row');
      return document.querySelectorAll('.kp-pv-row').length === 1
        && row && row.textContent.includes('#1500') && row.textContent.includes(P.species(1500).name) ? row : null;
    });
    add('the panel reaches a frontier species by number',
      !!minted, minted ? minted.querySelector('.kp-pv-name').textContent : 'no row');

    const row = found;
    if (row) row.open = true;
    const forms = row ? await waitFor(() => row.querySelectorAll('.kp-pv-form').length) : 0;
    add('a row expands into its ladder and facts',
      !!forms && forms >= 4 && /Element/.test(row.textContent),
      `${forms || 0} forms`);

    const kitBox = row ? await waitFor(() => row.querySelector('[data-kp-pv-kit]')) : null;
    const rarityBox = row ? await waitFor(() => row.querySelector('[data-kp-pv-rarity]')) : null;
    add('the row states what its rarity buys',
      !!rarityBox && /HP/.test(rarityBox.textContent) && /%/.test(rarityBox.textContent),
      rarityBox ? rarityBox.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) : 'no rarity block');
    add('a row shows the family kit and the form each slot unlocks at',
      !!kitBox && /Ultimate/.test(kitBox.textContent) && kitBox.querySelectorAll('.kp-pv-kit-slot').length === 6
      && /Teen/.test(kitBox.textContent),
      kitBox ? kitBox.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) : 'no kit');

    /* A pinned fingerprint of the founding catalog. Saves and share codes
       reference species by number, so a change to the generator would silently
       repaint every Hollow that holds one. Update this only on purpose. */
    const fingerprint = (() => {
      let hash = 2166136261;
      catalog.forEach((entry) => {
        const text = `${entry.id}|${entry.number}|${entry.name}|${entry.element}|${entry.tier}`;
        for (let i = 0; i < text.length; i += 1) {
          hash ^= text.charCodeAt(i);
          hash = Math.imul(hash, 16777619) >>> 0;
        }
      });
      return hash.toString(16);
    })();
    add('the founding catalog keeps its fingerprint', fingerprint === '746ece25', fingerprint);

    /* ---- invariants that protect a catalog meant to keep growing ---- */
    add('the tables are frozen against edits',
      Object.isFrozen(P.tiers) && Object.isFrozen(P.families) && Object.isFrozen(P.regions),
      'frozen');

    add('every colour is a six-digit hex',
      catalog.every((entry) => ['primary', 'secondary']
        .every((key) => /^#[0-9a-f]{6}$/i.test(String(entry.palette[key] || '')))),
      'all palettes valid');

    add('form ladders climb in level',
      catalog.every((entry) => entry.forms.every((form, index, all) => index === 0 || form.level > all[index - 1].level)),
      'strictly ascending');

    add('the nine tiers keep nine colour laws',
      new Set(P.tiers.map((tier) => tier.rule)).size === 9,
      'distinct');

    add('tier names are registered for translation',
      typeof t === 'function'
      && P.tiers.every((tier) => t(`kp.pv.tier.${tier.key}`) !== `kp.pv.tier.${tier.key}`),
      typeof t === 'function' ? P.tiers.map((tier) => t(`kp.pv.tier.${tier.key}`)).slice(0, 3).join('/') : 'no translator');

    /* ---- hatching ---- */
    state.coins = Math.max(Number(state.coins) || 0, 600);
    const before = state.coins;
    const bought = Actions.buyPuffverseEgg(1);
    add('hatching a catalog egg spends Stardust and tags the sprite',
      !!bought.ok && bought.egg.speciesId === 1 && bought.egg.name === P.species(1).name
      && state.coins === before - P.species(1).price,
      bought.ok ? `${bought.egg.name} · ${before} -> ${state.coins}` : String(bought.reason));

    add('a species identity survives a save round-trip',
      normalizeSprite({ ...bought.egg }).speciesId === 1
      && normalizeSprite({ speciesId: 99999 }).speciesId === null
      && normalizeSprite({ speciesId: 'enamel' }).speciesId === null,
      'kept 1, dropped 99999 and junk');

    const sellable = catalog.filter((entry) => !entry.ruler);
    const crowns = catalog.filter((entry) => entry.ruler);
    add('every ordinary species has a Stardust price',
      sellable.every((entry) => entry.price > 0 && PUFFVERSE.hatchable(entry))
      && crowns.every((entry) => entry.price === 0 && !PUFFVERSE.hatchable(entry)),
      `${sellable.length} sellable · ${crowns.length} crowns off the shelf`);

    add('a crown answers to its court, not the shelf',
      P.species(1000).price === 0 && P.species(997).price === 0
      && P.court(P.species(997)).need > 0
      && P.court(P.species(1000)).need > P.court(P.species(997)).need
      && P.court(P.species(1)) === null,
      `#0997 needs ${P.court(P.species(997)).need} ${P.court(P.species(997)).familyName} · #1000 needs ${P.court(P.species(1000)).need}`);

    const first = P.species(1);
    add('the egg carries its species element and rarity weight',
      bought.egg.element === first.element
      && bought.egg.eggLabel === first.name
      && bought.egg.rarityBoost === Math.min(RARITY_BOOST_MAX, first.stars - 1),
      `${bought.egg.element} · rarity +${bought.egg.rarityBoost}`);

    bought.egg.hatch = 100;
    const hatched = Actions.hatchEgg(bought.egg.id);
    add('the hatched sprite keeps its species name and element',
      !!hatched.ok && bought.egg.stage === 'baby'
      && bought.egg.name === first.name && bought.egg.element === first.element
      && bought.egg.speciesId === 1,
      hatched.ok ? `${bought.egg.name} · ${bought.egg.stage}` : String(hatched.reason));

    state.coins = 3000;
    const creatorBefore = state.coins;
    const creatorBought = Actions.buyPuffverseEgg(1000);
    add('a crown cannot be bought with Stardust',
      creatorBought.ok === false && creatorBought.reason === 'locked' && state.coins === creatorBefore,
      `${creatorBought.reason} · coins ${state.coins}`);

    const creatorCourt = Actions.claimCrown(1000);
    add('a crown is claimed only when its court is kept',
      creatorCourt.ok === false && creatorCourt.reason === 'court'
      && creatorCourt.need > 0 && creatorCourt.have < creatorCourt.need
      && state.coins === creatorBefore,
      `${creatorCourt.have}/${creatorCourt.need} court · coins ${state.coins}`);

    /* Seed the court the way a player would: distinct species of the ruler's
       own family. No Stardust changes hands. */
    const infinity = P.species(1000);
    catalog.filter((entry) => entry.family === infinity.family && !entry.ruler)
      .slice(0, P.court(infinity).need)
      .forEach((entry) => state.sprites.push(makeSprite({
        element: entry.element, stage: 'egg', speciesId: entry.id, speciesTier: entry.tier,
      })));
    const earned = Actions.claimCrown(1000);
    add('a kept court earns the crown, free of Stardust',
      !!earned.ok && earned.egg.speciesId === 1000 && earned.egg.shiny === true
      && earned.egg.rarityBoost === Math.min(RARITY_BOOST_MAX, infinity.stars - 1)
      && state.coins === creatorBefore,
      earned.ok ? `${earned.egg.name} · shiny · coins ${state.coins}` : String(earned.reason));

    const earnedAgain = Actions.claimCrown(1000);
    add('a court ruler cannot be claimed twice',
      earnedAgain.ok === false && earnedAgain.reason === 'unique',
      String(earnedAgain.reason));

    state.coins = 10;
    const broke = Actions.buyPuffverseEgg(2);
    add('a short purse refuses without charging',
      broke.ok === false && broke.reason === 'coins' && state.coins === 10,
      String(broke.reason));
    state.coins = Math.max(Number(state.coins) || 0, 600);

    input.value = '#0001';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const ownedRow = await waitFor(() => {
      const only = document.querySelectorAll('.kp-pv-row');
      return only.length === 1 && only[0].textContent.includes('In the Nest') ? only[0] : null;
    });
    add('the row you own says so', !!ownedRow, ownedRow ? 'In the Nest' : 'no badge');

    /* Tab switches rebuild the panel markup, so every later interaction has to
       re-query its node instead of reusing one found before the switch. */
    const queryBox = (value) => {
      const box = document.querySelector('[data-kp-pv-query]');
      if (!box) return;
      box.value = value;
      box.dispatchEvent(new Event('input', { bubbles: true }));
    };

    /* paint() re-wires the panel on every tab switch, so leaving and coming back
       twice is exactly what used to stack the Hatch handler. */
    queryBox('');
    state.coins = Math.max(Number(state.coins) || 0, 600);
    const eggsBefore = state.sprites.length;
    for (let pass = 0; pass < 2; pass += 1) {
      document.querySelector('[data-kp-tab="families"]').click();
      await waitFor(() => !document.querySelector('.kp-pv-row'));
      document.querySelector('[data-kp-tab="puffverse"]').click();
      await waitFor(() => document.querySelector('.kp-pv-row'));
    }
    const buyButton = await waitFor(() => document.querySelector('[data-kp-pv-buy]:not([disabled])'));
    if (buyButton) buyButton.click();
    await new Promise((resolve) => setTimeout(resolve, 300));
    add('re-entering the tab does not stack hatch handlers',
      state.sprites.length === eggsBefore + 1,
      `${state.sprites.length - eggsBefore} egg(s) for one tap`);

    const firstFamily = P.tallies().families[0];
    const select = await waitFor(() => document.querySelector('[data-kp-pv-family]'));
    select.value = firstFamily.key;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    const familyRows = await waitFor(() => {
      const list = [...document.querySelectorAll('.kp-pv-row')];
      return list.length === Math.min(40, firstFamily.count) ? list : null;
    });
    add('the family filter narrows to one family',
      !!familyRows && familyRows.every((node) => node.textContent.includes(firstFamily.name)),
      familyRows ? `${familyRows.length} rows of ${firstFamily.count}` : 'no rows');

    /* ---- the catalogue as a dex ---- */
    const familyReset = document.querySelector('[data-kp-pv-family]');
    familyReset.value = 'all';
    familyReset.dispatchEvent(new Event('change', { bubbles: true }));
    await waitFor(() => document.querySelectorAll('.kp-pv-row').length === 40);

    const ownedCount = Object.keys(PUFFVERSE.owned()).length;
    document.querySelector('[data-kp-pv-kept]').click();
    const keptRows = await waitFor(() => {
      const list = [...document.querySelectorAll('.kp-pv-row')];
      return list.length === Math.min(40, ownedCount) ? list : null;
    });
    add('the kept lens shows only what is in the Nest',
      !!keptRows && /kept/.test(document.querySelector('[data-kp-pv-count]').textContent),
      keptRows ? `${keptRows.length} of ${ownedCount} kept` : 'no lens');
    document.querySelector('[data-kp-pv-kept]').click();
    await waitFor(() => document.querySelectorAll('.kp-pv-row').length === 40);

    const stageRow = await waitFor(() => document.querySelector('.kp-pv-row'));
    add('every rung names the stage the game uses',
      !!stageRow
      && stageRow.textContent.includes(STAGE_LABELS[stageForLevel(25)])
      && stageRow.textContent.includes(STAGE_LABELS[stageForLevel(100)]),
      `${STAGE_LABELS[stageForLevel(25)]} / ${STAGE_LABELS[stageForLevel(100)]}`);

    const familyChip = await waitFor(() => document.querySelector('[data-kp-pv-family-chip]'));
    const chipFamily = familyChip.dataset.kpPvFamilyChip;
    familyChip.click();
    const chipFamilyRows = await waitFor(() => {
      const list = [...document.querySelectorAll('.kp-pv-row')];
      return list.length && list.every((node) => node.querySelector(`[data-kp-pv-family-chip="${chipFamily}"]`)) ? list : null;
    });
    add('a family chip narrows the catalogue',
      !!chipFamilyRows && document.querySelector('[data-kp-pv-family]').value === chipFamily,
      chipFamilyRows ? `${chipFamilyRows.length} rows` : 'no rows');

    const regionChip = await waitFor(() => document.querySelector('[data-kp-pv-region-chip]'));
    const chipRegion = regionChip.dataset.kpPvRegionChip;
    regionChip.click();
    const chipRegionRows = await waitFor(() => {
      const list = [...document.querySelectorAll('.kp-pv-row')];
      return list.length && list.every((node) => node.querySelector(`[data-kp-pv-region-chip="${chipRegion}"]`)) ? list : null;
    });
    add('a region chip narrows the catalogue',
      !!chipRegionRows && document.querySelector('[data-kp-pv-region]').value === chipRegion,
      chipRegionRows ? `${chipRegionRows.length} rows` : 'no rows');

    const regionReset = document.querySelector('[data-kp-pv-region]');
    regionReset.value = 'all';
    regionReset.dispatchEvent(new Event('change', { bubbles: true }));
    const familyAgain = document.querySelector('[data-kp-pv-family]');
    familyAgain.value = 'all';
    familyAgain.dispatchEvent(new Event('change', { bubbles: true }));
    await waitFor(() => document.querySelectorAll('.kp-pv-row').length === 40);

    document.querySelector('[data-kp-pv-lucky]').click();
    const luckyRow = await waitFor(() => {
      const list = [...document.querySelectorAll('.kp-pv-row')];
      return list.length === 1 ? list[0] : null;
    });
    add('find me one lands on a species you do not keep',
      !!luckyRow && !PUFFVERSE.owned()[Number(luckyRow.dataset.kpPv)],
      luckyRow ? luckyRow.querySelector('.kp-pv-name').textContent : 'no jump');

    /* Auroruff's court has not been kept, so the crown is still out of reach -
       and no amount of Stardust changes that. */
    state.coins = 2000;
    const crownBefore = state.coins;
    const uncourted = Actions.claimCrown(997);
    add('a crown without its court is refused',
      uncourted.ok === false && uncourted.reason === 'court'
      && uncourted.need > 0 && uncourted.have < uncourted.need
      && state.coins === crownBefore,
      `${uncourted.have}/${uncourted.need} Aurora court · coins ${state.coins}`);

    const portrait = document.querySelector('.kp-pv-row [data-kp-pv-portrait] svg');
    add('every row wears its species shell', !!portrait,
      portrait ? `${document.querySelectorAll('.kp-pv-row [data-kp-pv-portrait] svg').length} shells drawn` : 'no art');

    /* Rarity that repaints a card is a lie, so the list shows the tier's light:
       one table decides how many motes a row sheds, and the row draws exactly
       that many. A Common is still. */
    const moteCounts = P.tiers.map((tier) => P.rarity(tier.key).motes);
    const creatorRow = puffverseRowHTML(P.species(1000));
    add('rarity gives off light in the list',
      moteCounts.every((count, index) => index === 0 || count >= moteCounts[index - 1])
      && /data-kp-pv-motes="12"/.test(creatorRow)
      && !/data-kp-pv-motes/.test(puffverseRowHTML(P.species(1))),
      `${moteCounts.join(',')} motes per tier`);
    add('a row draws the rarity\'s light',
      (creatorRow.match(/<i style="left:/g) || []).length === P.rarity('creator').motes,
      `${(creatorRow.match(/<i style="left:/g) || []).length} specks in a Creator row`);

    /* Breeding reads the tier ladder, so the merge panel has to say which
       tiers are reachable before a player spends two shells on it. */
    const commonEgg = { id: 'bred-a', element: 'ember', breed: 'puff', stage: 'egg', speciesId: 2, speciesTier: 'common' };
    const cosmicEgg = { id: 'bred-b', element: 'ember', breed: 'puff', stage: 'egg', speciesId: 900, speciesTier: 'cosmic' };
    const bredOdds = puffverseBreedOdds(commonEgg, cosmicEgg);
    add('breeding odds name both reachable tiers',
      !!bredOdds && bredOdds.better === 'cosmic' && bredOdds.lesser === 'common'
      && bredOdds.chance === 80 && bredOdds.same === false,
      bredOdds ? `${bredOdds.chance}% ${bredOdds.better} · ${100 - bredOdds.chance}% ${bredOdds.lesser}` : 'no odds');
    const oddsChips = typeof mergeOddsChipsHTML === 'function'
      ? mergeOddsChipsHTML(commonEgg, cosmicEgg, { shine: 20 }) : '';
    add('the merge panel quotes the breeding odds',
      /80% Cosmic/.test(oddsChips) && /20% Common/.test(oddsChips),
      oddsChips || 'no renderer');
    add('a merge of two plain eggs still says new breed',
      typeof mergeOddsChipsHTML === 'function'
      && /New breed/.test(mergeOddsChipsHTML(
        { stage: 'egg', element: 'ember' }, { stage: 'egg', element: 'tide' }, { shine: 20 })),
      'no species parent');

    /* Ascension is a title, not a second multiplier: every tier earns one and
       the row names it at Ascended, where the player actually reads it. */
    add('every tier earns a title at Ascended',
      P.tiers.every((tier) => {
        const trait = P.ascensionTrait(tier.key);
        return !!trait && trait.channel === 'text' && !!trait.title;
      }) && new Set(P.tiers.map((tier) => P.ascensionTrait(tier.key).title)).size === P.tiers.length,
      P.tiers.map((tier) => P.ascensionTrait(tier.key).title).join(' · '));
    add('the row names the title its tier earns',
      /Architect of Hollows/.test(creatorRow),
      'Creator row');

    /* The old note said a Cosmic and a Creator both clamp to one game rarity.
       The ladder is ~200 rungs, so they do not: the boost steps differ and the
       card can show both. This pins the fact instead of the worry. */
    add('no catalogue tier is clamped onto the same game rung',
      RARITY_BOOST_MAX >= 8
      && P.tiers.every((tier) => tier.stars - 1 <= RARITY_BOOST_MAX)
      && P.tiers[7].stars !== P.tiers[8].stars,
      `top boost ${P.tiers[8].stars - 1} of ${RARITY_BOOST_MAX}`);

    /* "Find me one" left the list pinned to a single species; sorting needs
       the whole catalogue back. */
    queryBox('');
    await waitFor(() => document.querySelectorAll('.kp-pv-row').length === 40);

    const sortSelect = document.querySelector('[data-kp-pv-sort]');
    if (sortSelect) {
      sortSelect.value = 'price';
      sortSelect.dispatchEvent(new Event('change', { bubbles: true }));
      const priced = await waitFor(() => {
        const rows = [...document.querySelectorAll('.kp-pv-row')].slice(0, 6);
        return rows.length === 6 ? rows : null;
      });
      const prices = priced ? priced.map((node) => P.species(Number(node.dataset.kpPv)).price) : [];
      add('sorting by price orders the catalogue',
        prices.length === 6 && prices.every((price, index) => index === 0 || price >= prices[index - 1]),
        prices.join(' '));
      const back = document.querySelector('[data-kp-pv-sort]');
      back.value = 'number';
      back.dispatchEvent(new Event('change', { bubbles: true }));
      await waitFor(() => document.querySelectorAll('.kp-pv-row').length === 40);
    } else {
      add('sorting by price orders the catalogue', false, 'no sort control');
    }

    const statsText = document.querySelector('[data-kp-pv-stats]').textContent;
    const keptByFamily = Object.keys(PUFFVERSE.owned()).reduce((rows, id) => {
      const entry = P.species(Number(id));
      if (entry) rows[entry.family] = (rows[entry.family] || 0) + 1;
      return rows;
    }, {});
    const completeFamilies = P.tallies().families.filter((family) => family.count > 0 && (keptByFamily[family.key] || 0) >= family.count).length;
    add('the stats count families complete',
      /families complete/.test(statsText) && statsText.includes(`${completeFamilies}/26`),
      `${completeFamilies}/26 in the panel`);

    /* Two of one species is allowed - breeding needs them - and the row has to
       say so, or a player cannot tell a duplicate from a single. */
    state.coins = Math.max(Number(state.coins) || 0, 400);
    Actions.buyPuffverseEgg(2);
    Actions.buyPuffverseEgg(2);
    const keptTotal2 = PUFFVERSE.owned()[2];
    queryBox('#0002');
    const twiceRow = await waitFor(() => {
      const rows = [...document.querySelectorAll('.kp-pv-row')];
      return rows.length === 1 ? rows[0] : null;
    });
    /* The badge must match the count, not a literal: earlier passes in this
       run may already have hatched one. */
    const badge = twiceRow ? (twiceRow.querySelector('.kp-pv-kept')?.textContent || '') : '';
    add('a species kept twice says so',
      keptTotal2 > 1 && badge.includes(`×${keptTotal2}`),
      badge || 'no badge');
    queryBox('');
    await waitFor(() => document.querySelectorAll('.kp-pv-row').length === 40);

    /* The purchase is only real if it reaches the screen: the card in the Nest
       is the one place a player meets the egg they just bought. */
    const shopEgg = Actions.buyPuffverseEgg(2);
    if (typeof closeAllOverlays === 'function') closeAllOverlays();
    App.go('nest');
    const nestCard = await waitFor(() => (shopEgg.ok
      ? document.querySelector(`#nest-eggs [data-hatch="${shopEgg.egg.id}"]`)
      : null), 8000);
    const nestLabel = nestCard ? (nestCard.querySelector('.ec-name')?.textContent || '').trim() : '';
    /* A card can exist in a closed screen and still never be seen, so the check
       asks for layout: no hidden ancestor, and real width on the Nest card. */
    const nestVisible = !!nestCard && nestCard.offsetParent !== null && nestCard.getBoundingClientRect().width > 0;
    add('a bought egg carries the tier its fight will use',
      shopEgg.ok && shopEgg.egg.speciesTier === PUFFVERSE.species(2).tier,
      shopEgg.ok ? `${shopEgg.egg.speciesTier} for #0002` : String(shopEgg.reason));

    /* The saved tier is a cache: if a rebalance ever changes a species' tier,
       this fails loudly instead of letting the two disagree quietly. */
    const speciesPuffles = state.sprites.filter((sprite) => sprite.speciesId);
    const drifted = speciesPuffles.filter((sprite) => puffleBattleProfile(sprite).tier !== P.species(Number(sprite.speciesId)).tier);
    add('every kept species fights on the tier the catalogue names',
      speciesPuffles.length > 0 && drifted.length === 0,
      `${speciesPuffles.length} species puffles, ${drifted.length} drifted`);

    add('a bought species egg waits in the Nest under its species name',
      nestVisible && nestLabel.includes(shopEgg.egg.name),
      shopEgg.ok ? `${nestLabel || 'no card'}${nestVisible ? '' : ' (not laid out)'} for ${shopEgg.egg.name}` : String(shopEgg.reason));

    if (typeof App !== 'undefined' && App.openDetail) App.openDetail(bought.egg.id);
    const detailChip = await waitFor(() => document.querySelector('[data-species-id="1"]'));
    add('the detail card names the species', !!detailChip,
      detailChip ? detailChip.textContent.trim() : 'no chip');
  } catch (err) {
    add('Puffverse test crashed', false, err && err.stack ? err.stack : err);
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
