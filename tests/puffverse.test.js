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
