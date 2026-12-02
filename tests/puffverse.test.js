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

    add('kit slots unlock with the five forms',
      P.kit('ember').slots.map((slot) => slot.stage).join(',') === 'baby,sprite,midadult,elder'
      && P.kit('ember').ultimate.stage === 'apex',
      `${P.kit('ember').slots.map((slot) => slot.stage).join(',')} then ${P.kit('ember').ultimate.stage}`);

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

    add('the crown cards are buyable too',
      [...document.querySelectorAll('.kp-pv-ruler')]
        .every((card) => card.querySelector('[data-kp-pv-buy], .kp-pv-owned')),
      '4 crown cards');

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

    add('every species in the catalog has a price',
      catalog.every((entry) => entry.price > 0 && PUFFVERSE.hatchable(entry)),
      `${catalog.filter((entry) => PUFFVERSE.hatchable(entry)).length} of ${catalog.length} sellable`);

    add('a crown species costs its own price',
      P.species(1000).price === 2500 && P.species(997).price === 1200 && P.species(1).price === 45,
      `#1000 ${P.species(1000).price} · #0997 ${P.species(997).price} · #0001 ${P.species(1).price}`);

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
    const crown = Actions.buyPuffverseEgg(1000);
    add('the Creator can be hatched like any other species',
      !!crown.ok && crown.egg.speciesId === 1000 && state.coins === creatorBefore - 2500
      && crown.egg.rarityBoost === Math.min(RARITY_BOOST_MAX, P.species(1000).stars - 1),
      crown.ok ? `${crown.egg.name} · rarity +${crown.egg.rarityBoost} · ${state.coins} Stardust left` : String(crown.reason));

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

    state.coins = 2000;
    const crownBefore = state.coins;
    const crownEgg = Actions.buyPuffverseEgg(997);
    add('a crown egg arrives shiny',
      !!crownEgg.ok && crownEgg.egg.shiny === true && state.coins === crownBefore - P.species(997).price,
      crownEgg.ok ? `${crownEgg.egg.name} · shiny · coins ${state.coins}` : String(crownEgg.reason));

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
