/* Runs inside the real game frame after boot with a disposable save.

   The band pool is a data question, and the audit already checks its shape.
   What can only fail at runtime is the purchase and the cards: every sold band
   must hatch a species that owns that band rather than a random low-rank
   species boosted to it, a band no species owns must refuse without taking
   coins, and the cards for those bands must reach the shop that does sell
   them. */

async function runTierEggBandTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const coins = () => Number(state.coins);
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (probe, label, timeout = 12000) => {
    const start = Date.now();
    let last = null;
    while (Date.now() - start < timeout) {
      try {
        const value = probe();
        if (value) return value;
      } catch (err) { last = err; }
      await sleep(50);
    }
    throw new Error(`timed out waiting for ${label}${last ? ` (${last.message})` : ''}`);
  };
  const textOf = (node) => (node && node.textContent ? node.textContent.trim().replace(/\s+/g, ' ') : '');
  const isEmptyBand = (band) => tierEggBandPool(band).length === 0;

  try {
    /* The band roster is read live, so a species that registers after the data
       files load still has a band; anything without one can never be hatched. */
    const secrets = new Set(typeof SECRET_SPECIES !== 'undefined' ? SECRET_SPECIES : []);
    const guardianKeys = new Set((typeof CUSTOM_GUARDIANS !== 'undefined' ? CUSTOM_GUARDIANS : []).map((entry) => entry && entry.key));
    const bands = Object.keys(TIER_EGG_META);
    /* The tripwire follows the whole shelf, not just the original sixteen. */
    const expectedBands = 125;
    const bandCounts = new Map();
    bands.forEach((band) => tierEggBandPool(band).forEach((key) => bandCounts.set(key, (bandCounts.get(key) || 0) + 1)));
    const unbanded = ELEMENT_KEYS.filter((key) => ELEMENTS[key]
      && !secrets.has(key) && !guardianKeys.has(key)
      && TIER_EGG_META[typeEggRarity(key)] && !bandCounts.has(key));
    const duplicated = [...bandCounts].filter(([, count]) => count > 1).map(([key]) => key);
    check('every purchasable species has exactly one band',
      unbanded.length === 0 && duplicated.length === 0 && bandCounts.size > 0,
      unbanded.length ? `no band: ${unbanded.slice(0, 8).join(', ')}`
        : duplicated.length ? `several bands: ${duplicated.slice(0, 8).join(', ')}`
          : `${bandCounts.size} species across ${bands.length} bands`);

    /* Every rarity-band tier egg sells at least two named shells, not one
       shell each. The first name is the shell that band always had, so an old
       shelf label still reads the same; the second name is new, and no two
       bands share one. */
    const shellBands = bands.filter((band) => typeof tierEggShells === 'function'
      && tierEggShells(band).length > 1);
    const rosters = shellBands.map((band) => tierEggShells(band));
    const shellNames = rosters.flat();
    const rosterProblems = shellBands.filter((band, i) => rosters[i].length < 2
      || new Set(rosters[i]).size !== rosters[i].length
      || rosters[i].some((name) => typeof name !== 'string' || !name.trim())
      || rosters[i][0] !== (TYPE_EGG_RARITIES[band] && TYPE_EGG_RARITIES[band].eggName));
    check('every rarity band sells several named shells',
      bands.length === expectedBands && shellBands.length === bands.length
        && rosterProblems.length === 0
        && new Set(shellNames).size === shellNames.length,
      `${shellBands.length} bands · ${shellNames.length} shells · min ${Math.min(...rosters.map((roster) => roster.length))} each`);

    /* The Covenant tiers above the core sixteen are content, not a generated
       fallback: every sold band must carry its own authored roster, with the
       original shell still first and at least one second shell. */
    const authoredGaps = bands.filter((band) => {
      const spec = typeof RARITY_SPEC !== 'undefined' ? RARITY_SPEC[band] : null;
      return !spec || !Array.isArray(spec.eggShells)
        || spec.eggShells.length < 2 || spec.eggShells[0] !== spec.eggName;
    });
    check('every rarity band authors its shell roster',
      bands.length === expectedBands && authoredGaps.length === 0,
      authoredGaps.length ? `missing: ${authoredGaps.slice(0, 8).join(', ')}`
        : `${bands.length} bands with explicit eggShells`);

    /* The extra shells are labels, not a second pool: buying a band's whole
       roster hatches that band every time, labels the eggs with that band's
       shells in order, and still charges the shelf price. The purchases are
       put back so the fixtures below read the same wallet and Hollow. */
    const shellWallet = state.coins;
    const shellPity = state.eggPity;
    const shellSpriteCount = state.sprites.length;
    const shellDraws = [];
    let shellPoolOk = shellBands.length === bands.length;
    shellBands.forEach((band) => {
      const shells = tierEggShells(band);
      const pool = tierEggBandPool(band);
      const price = Number(TIER_EGG_META[band].price);
      state.coins = price * shells.length;
      const labels = [];
      for (let i = 0; i < shells.length; i += 1) {
        /* A due guarantee would hatch another band's species, which is the
           pity contract, not this one; start each draw with a clean streak. */
        state.eggPity = { rare: 0, epic: 0, legendary: 0, mythic: 0 };
        const result = Actions.buyTierEgg(band);
        const ok = result.ok
          && typeEggRarity(result.egg.element) === band
          && pool.includes(result.egg.element)
          && shells.includes(result.egg.eggLabel)
          && state.coins === price * (shells.length - i - 1);
        if (!ok) {
          shellPoolOk = false;
          shellDraws.push(`${band}: ${result.reason || `${result.egg.element} in ${result.egg.eggLabel}`}`);
          break;
        }
        labels.push(result.egg.eggLabel);
      }
      if (labels.length === shells.length && new Set(labels).size === shells.length) {
        shellDraws.push(`${band} ${labels.join(' / ')}`);
      } else if (shellPoolOk) {
        shellPoolOk = false;
        shellDraws.push(`${band} ${labels.join(' / ')} repeated or short`);
      }
    });
    state.coins = shellWallet;
    state.eggPity = shellPity;
    state.sprites.splice(shellSpriteCount);
    check('every band shell draws from that band’s own pool',
      shellPoolOk,
      shellPoolOk ? `${shellBands.length} bands · ${shellNames.length} labels · shelf price held`
        : shellDraws.slice(0, 5).join(' · '));

    /* Ownership is a set, and the next purchase fills the first gap. This is
       what turns a cosmetic roster into a small collection: a shell kept from
       an earlier shelf cannot make the shop skip a missing one. */
    const cleanShellBand = bands.find((band) => tierEggShellStats(band).ownedCount === 0
      && tierEggShells(band).length >= 3);
    const statSprites = state.sprites.length;
    let shellGapStats = null;
    if (cleanShellBand) {
      const missing = tierEggShellStats(cleanShellBand).missing;
      const specimen = tierEggBandPool(cleanShellBand)[0];
      state.sprites.push(
        { element: specimen, eggLabel: missing[0] },
        { element: specimen, eggLabel: missing[2] },
      );
      shellGapStats = tierEggShellStats(cleanShellBand);
    }
    state.sprites.splice(statSprites);
    check('shell progress counts owned labels and fills the first gap',
      !!cleanShellBand && !!shellGapStats
        && shellGapStats.ownedCount === 2
        && shellGapStats.next === tierEggShellStats(cleanShellBand).missing[1]
        && shellGapStats.total === tierEggShells(cleanShellBand).length,
      cleanShellBand
        ? `${cleanShellBand}: ${shellGapStats.ownedCount}/${shellGapStats.total} · next ${shellGapStats.next}`
        : 'no band with an empty shell roster');

    /* Once every shell is owned, the next purchase wraps to the first shell
       and a duplicate advances by one. The cycle lives entirely in the kept
       egg labels, so there is no shell cursor to save or migrate. */
    const cycleSprites = state.sprites.length;
    let cycleOk = false;
    if (cleanShellBand) {
      const shells = tierEggShells(cleanShellBand);
      const specimen = tierEggBandPool(cleanShellBand)[0];
      state.sprites.push(...shells.map((eggLabel) => ({ element: specimen, eggLabel })));
      const complete = tierEggShellStats(cleanShellBand);
      state.sprites.push({ element: specimen, eggLabel: shells[0] });
      const afterDuplicate = tierEggShellStats(cleanShellBand);
      cycleOk = complete.next === shells[0] && afterDuplicate.next === shells[1];
    }
    state.sprites.splice(cycleSprites);
    check('a complete shell roster cycles from the kept labels',
      cycleOk, cleanShellBand ? tierEggShells(cleanShellBand).join(' → ') : 'no shell band');

    /* A chosen shell is a valid purchase on the paid band. The gallery uses
       this path, so the label on the new egg is the shell the player tapped,
       not whichever slot the default cycle would have reached. */
    const pickWallet = state.coins;
    const pickPity = state.eggPity;
    const pickSprites = state.sprites.length;
    const pickBand = cleanShellBand || 'common';
    const pickShells = tierEggShells(pickBand);
    const pickedShell = pickShells[2] || pickShells[0];
    state.coins = Number(TIER_EGG_META[pickBand].price);
    state.eggPity = { rare: 0, epic: 0, legendary: 0, mythic: 0 };
    const picked = Actions.buyTierEgg(pickBand, pickedShell);
    state.coins = pickWallet;
    state.eggPity = pickPity;
    state.sprites.splice(pickSprites);
    check('a band purchase can choose the shell it wears',
      picked.ok && picked.egg.eggLabel === pickedShell
        && typeEggRarity(picked.egg.element) === pickBand,
      `${pickBand} · ${picked.ok ? picked.egg.eggLabel : picked.reason}`);

    const ultraPool = tierEggBandPool('ultra');
    const price = Number(TIER_EGG_META.ultra.price);
    /* One egg per species in the live band: the fixture is the purchase it
       makes, so a mispriced Ultra egg shows up as a wallet that cannot finish
       or one that has money left over, and the band may grow without the
       fixture silently buying only part of it. */
    state.coins = price * ultraPool.length;
    const coinsBefore = coins();
    const eggs = [];
    for (let i = 0; i < ultraPool.length; i += 1) {
      const result = Actions.buyTierEgg('ultra');
      if (!result.ok) break;
      eggs.push(result.egg);
    }
    /* Read the rank itself, not membership in ultraPool: the pool is what the
       buggy filter produced, so asking it to confirm its own output is a check
       that cannot fail. */
    const offBand = eggs.filter((egg) => typeEggRarity(egg.element) !== 'ultra');
    const spent = coinsBefore - coins();
    check('buying an Ultra Tier Egg hatches a species from the Ultra band',
      eggs.length === ultraPool.length
        && offBand.length === 0
        && spent === price * eggs.length
        && coins() === 0,
      offBand.length
        ? offBand.map((egg) => `${egg.element} (${typeEggRarity(egg.element)})`).join(', ')
        : `${eggs.length} eggs at ${price} · ${spent} coins · ${[...new Set(eggs.map((egg) => egg.element))].join(', ')}`);

    const firstFill = eggs.slice(0, ultraPool.length).map((egg) => egg.element);
    check('a band egg fills the band before repeating',
      new Set(firstFill).size === ultraPool.length && ultraPool.every((key) => firstFill.includes(key)),
      `${firstFill.length} eggs · ${firstFill.join(', ')}`);

    /* One purchase per band, so a band that silently draws from the ranks below
       it cannot hide behind Ultra being right. The wallet is the shelf's own
       price list — one egg from every stocked band — rather than a deep purse:
       the fixture must end at exactly zero. A free egg, a silent discount, or
       an inflated price fails here instead of vanishing into a wallet nothing
       could ever spend. */
    const stocked = bands.filter((band) => !isEmptyBand(band));
    const sweepCost = stocked.reduce((sum, band) => sum + Number(TIER_EGG_META[band].price), 0);
    state.coins = sweepCost;
    const sweep = [];
    let sweepOk = sweepCost > 0;
    for (const band of stocked) {
      const tierPrice = Number(TIER_EGG_META[band].price);
      const before = coins();
      const result = Actions.buyTierEgg(band);
      const rank = result.ok ? typeEggRarity(result.egg.element) : null;
      const charged = before - coins();
      const ok = result.ok && rank === band && charged === tierPrice;
      sweepOk = sweepOk && ok;
      sweep.push(`${band}: ${result.ok ? `${result.egg.element} ${rank} ${charged}` : result.reason}`);
    }
    check('every sold band hatches a species that owns its rank',
      sweepOk && sweep.length === bands.length,
      `${sweepCost.toLocaleString()} coins for ${stocked.length} bands · ${sweep.join(' · ')}`);
    check('one egg from every band costs exactly the shelf price list',
      sweepCost > 0 && stocked.length === bands.length && coins() === 0,
      `spent ${sweepCost.toLocaleString()} · ${coins()} left of ${sweepCost.toLocaleString()} · ${stocked.length} bands`);

    /* Spending to the coin is the only moment the insufficient-funds guard can
       be seen: the purchase has to be refused and mint nothing, rather than
       lean on addCoinsRaw's clamp at zero and hand over a free egg. */
    const brokeSprites = state.sprites.length;
    const broke = Actions.buyTierEgg(stocked[0]);
    check('an empty wallet is refused without minting an egg',
      broke.ok === false && broke.reason === 'coins'
        && coins() === 0 && state.sprites.length === brokeSprites,
      `${broke.reason || 'bought'} · coins ${coins()} · sprites ${state.sprites.length - brokeSprites}`);

    /* Every shipped band owns a species, which is why the tier card no longer
       offers a sold-out redirect. If a band empties, this fails and the card
       contract needs another look. */
    const emptyBands = bands.filter((band) => isEmptyBand(band));
    check('no shipped band is sold out', emptyBands.length === 0,
      emptyBands.length ? `empty: ${emptyBands.join(' ')}` : `${bands.length} bands stocked`);

    /* A deep band has to sell a window, or one named species costs the whole
       catalogue; the window must rotate or species never come round. */
    const cap = typeof TIER_BAND_FEATURED !== 'undefined' ? TIER_BAND_FEATURED : 32;
    const budget = typeof TIER_BAND_NAMED_BUDGET !== 'undefined' ? TIER_BAND_NAMED_BUDGET : 120000;
    /* A pool of 32 or fewer is always sold whole, however expensive it is:
       that is the shop's rule, so only larger pools need a rotating window. */
    const deepBands = bands.filter((band) => tierEggBandPool(band).length > cap
      && Number(TIER_EGG_META[band].price) * tierEggBandPool(band).length > budget);
    const windows = [];
    let windowOk = deepBands.length > 0;
    deepBands.forEach((band) => {
      const pool = tierEggBandPool(band);
      const windowPool = tierEggFeaturedPool(band);
      const week = new Set();
      for (let i = 0; i < 7; i += 1) {
        week.add(tierEggFeaturedPool(band, new Date(Date.now() + i * 86400000)).slice().sort().join('|'));
      }
      const ok = windowPool.length <= cap
        && windowPool.every((key) => pool.includes(key))
        && week.size === 7;
      windowOk = windowOk && ok;
      windows.push(`${band}: ${windowPool.length}/${pool.length} · ${week.size} windows a week`);
    });
    const wholeBands = bands.filter((band) => !deepBands.includes(band) && tierEggBandPool(band).length > cap);
    const unexpectedWindows = wholeBands.filter((band) => tierEggFeaturedPool(band).length !== tierEggBandPool(band).length);
    check('a deep band sells a rotating window of species',
      windowOk && deepBands.length > 0 && unexpectedWindows.length === 0,
      `${windows.join(' · ')} · whole pool kept: ${wholeBands.join(' ') || 'none'}`);

    /* A pin is the way out of the rotation: the chosen species is in today's
       window, and it takes a slot rather than adding a 33rd, so the ceiling on
       a named species does not move. */
    const pinNotes = [];
    const costNotes = [];
    const pinTargets = {};
    let pinOk = deepBands.length > 0;
    let ceilingOk = deepBands.length > 0;
    deepBands.forEach((band) => {
      const pool = tierEggBandPool(band);
      const price = Number(TIER_EGG_META[band].price);
      const plain = tierEggFeaturedPool(band, new Date(), null);
      const nameOf = (key) => (ELEMENTS[key] && ELEMENTS[key].name) || key;
      const outsider = pool.find((key) => !plain.includes(key));
      if (!outsider) {
        pinOk = false;
        pinNotes.push(`${band}: the window already covers the band`);
        return;
      }
      pinTargets[band] = outsider;
      const pinned = tierEggFeaturedPool(band, new Date(), outsider);
      const added = pinned.filter((key) => !plain.includes(key));
      const dropped = plain.filter((key) => !pinned.includes(key));
      /* The ceiling is what one named species costs, at its worst: an empty
         window. The live price can only be lower, because it tracks what the
         player still has left to find. */
      const worst = Math.round(price * (cap + 1) / 2);
      const live = tierBandNamedPrice(band);
      pinOk = pinOk
        && pinned.length === plain.length
        && pinned.length === cap
        && pinned.includes(outsider)
        && added.length === 1
        && dropped.length === 1
        && pinned.every((key) => pool.includes(key));
      ceilingOk = ceilingOk && worst <= budget && live > 0 && live <= worst;
      pinNotes.push(`${band}: ${nameOf(outsider)} in ${pinned.length} slots`);
      costNotes.push(`${band} ${live.toLocaleString()} of ${worst.toLocaleString()}`);
    });
    check('a pinned species is in the window without widening it', pinOk, pinNotes.join(' · '));
    check('a pinned window still keeps the named-species ceiling',
      ceilingOk && costNotes.length === deepBands.length,
      `ceiling ${budget.toLocaleString()} coins · ${costNotes.join(' · ')}`);

    const secretOutsider = pinTargets.secret;
    const commonSpecies = tierEggBandPool('common')[0];
    const crossBandPin = Actions.pinBandSpecies('secret', commonSpecies);
    const wholePool = Actions.pinBandSpecies('common', commonSpecies);
    check('a pin is refused outside its band and on a whole-pool band',
      !crossBandPin.ok && crossBandPin.reason === 'missing' && !wholePool.ok && wholePool.reason === 'not-windowed',
      `${crossBandPin.reason || 'accepted'} / ${wholePool.reason || 'accepted'} · ${commonSpecies}`);

    const pinnedSecret = secretOutsider ? Actions.pinBandSpecies('secret', secretOutsider) : { ok: false, reason: 'no outsider' };
    const liveWindow = tierEggFeaturedPool('secret');
    check('the shop window carries the pinned species',
      !!secretOutsider && pinnedSecret.ok && liveWindow.includes(secretOutsider) && liveWindow.length === cap,
      `${secretOutsider || 'none'} · ${liveWindow.length} slots`);
    Actions.unpinBandSpecies('secret');

    /* The pin is read at draw time, so a save that names a species outside the
       band cannot smuggle it into the window or into a purchased egg. */
    const savedPins = { ...(state.tierPins || {}) };
    state.tierPins = { ...savedPins, secret: tierEggBandPool('common')[0] };
    const staleDropped = bandPinFor('secret') === null
      && !tierEggFeaturedPool('secret').includes(state.tierPins.secret);
    state.tierPins = savedPins;
    check('a stale pin falls out of its band', staleDropped, `bandPinFor(secret) = ${String(bandPinFor('secret'))}`);

    /* A pin keeps a species on sale but does not weight the draw, so it is also
       bought outright for what rolling it still averages: (left + 1) / 2 eggs,
       where `left` is what the window still owes this player. Both numbers are
       computed here from the window, never read back from the purchase. */
    /* The sweep spent the wallet to zero on purpose. The named buy below is
       priced at most at the documented ceiling, so the fixture for it is that
       ceiling rather than a purse that could absorb a wrong price. */
    state.coins = budget;
    const unpinnedBuy = Actions.buyBandNamed('epic');
    const ownedNow = new Set(state.sprites.map((sprite) => sprite.element).filter(Boolean));
    const plainSecret = tierEggFeaturedPool('secret', new Date(), null);
    const namedTarget = tierEggBandPool('secret')
      .find((key) => !plainSecret.includes(key) && !ownedNow.has(key));
    const pinForNamed = namedTarget ? Actions.pinBandSpecies('secret', namedTarget) : { ok: false };
    const namedWindow = tierEggFeaturedPool('secret');
    const leftNow = namedWindow.filter((key) => !ownedNow.has(key)).length;
    const eggPrice = Number(TIER_EGG_META.secret.price);
    const namedPrice = Math.round(eggPrice * (leftNow + 1) / 2);

    /* With the pin the only species left in the window, the purchase is one
       egg: the price has to fall with the collection, not stay at the
       empty-window average. */
    const spritesBeforeFloor = state.sprites;
    state.sprites = spritesBeforeFloor.concat(namedWindow
      .filter((key) => key !== namedTarget && !ownedNow.has(key))
      .map((key) => ({ element: key })));
    const lastOnePrice = tierBandNamedPrice('secret');
    state.sprites = spritesBeforeFloor;
    check('the named price falls to one egg when the pin is all that is left',
      leftNow > 1 && lastOnePrice === eggPrice,
      `${lastOnePrice.toLocaleString()} with 1 left · ${namedPrice.toLocaleString()} with ${leftNow} left of ${namedWindow.length}`);

    const namedBefore = coins();
    const spritesBeforeNamed = state.sprites.length;
    const namedRes = pinForNamed.ok ? Actions.buyBandNamed('secret') : { ok: false, reason: 'no pin' };
    const namedCharged = namedBefore - coins();
    check('a pinned species is sold outright at its named price',
      !!namedTarget && pinForNamed.ok && namedRes.ok
        && namedRes.egg.element === namedTarget
        && typeEggRarity(namedRes.egg.element) === 'secret'
        && namedCharged === namedPrice
        && namedPrice >= eggPrice
        && namedPrice <= budget
        && state.sprites.length === spritesBeforeNamed + 1,
      `${namedTarget || 'none'} · ${namedCharged.toLocaleString()} charged of ${namedPrice.toLocaleString()} · ${leftNow} of ${namedWindow.length} left`);

    /* Duplicates are what the band egg sells at one egg each; a named purchase
       of a species already owned would undercut that roll. */
    const duplicateBefore = coins();
    const duplicateBuy = Actions.buyBandNamed('secret');
    check('a named purchase refuses a species you already own',
      duplicateBuy.ok === false && duplicateBuy.reason === 'owned' && coins() === duplicateBefore,
      `${duplicateBuy.reason || 'bought'} · coins ${duplicateBefore} -> ${coins()}`);
    check('an unpinned named species cannot be bought',
      unpinnedBuy.ok === false && unpinnedBuy.reason === 'no-pin',
      `${unpinnedBuy.reason || 'bought'}`);
    Actions.unpinBandSpecies('secret');

    /* A rank no species owns has no roll to sell, and no shipped band is empty
       now that every tier has its own family. Empty the whole God band for the
       length of the check and put it back: the refusal has to hold for a rank
       whose roster has not shipped yet, however many species it will hold. */
    const godRoster = tierEggBandPool('god');
    const godRarities = godRoster.map((key) => [key, ELEMENTS[key].eggRarity]);
    godRoster.forEach((key) => { delete ELEMENTS[key].eggRarity; });
    const emptyBefore = coins();
    const emptySprites = state.sprites.length;
    const emptyRes = Actions.buyTierEgg('god');
    const godEmptied = isEmptyBand('god');
    godRarities.forEach(([key, rarity]) => { ELEMENTS[key].eggRarity = rarity; });
    check('a band no species owns returns empty and charges nothing',
      godRoster.length > 0 && godEmptied && emptyRes.ok === false && emptyRes.reason === 'empty'
        && coins() === emptyBefore && state.sprites.length === emptySprites,
      `${godRoster.length} god species emptied · ${emptyRes.reason || 'bought'} · coins ${emptyBefore} -> ${coins()}`);

    /* Pity is the saved streak, not a label on the shelf: a band egg steps every
       band above it, and the egg that lands a band clears that band and the ones
       below it. A due guarantee has to be paid by the next band egg. */
    const commonPrice = Number(TIER_EGG_META.common.price);
    state.eggPity = { rare: 0, epic: 0, legendary: 0, mythic: 0 };
    state.coins = commonPrice * 2;
    const pitySteps = [Actions.buyTierEgg('common'), Actions.buyTierEgg('common')];
    check('a band egg steps every band above it',
      pitySteps.every((res) => res.ok && spriteRarityKey(res.egg) === 'common')
        && state.eggPity.rare === 2 && state.eggPity.epic === 2
        && state.eggPity.legendary === 2 && state.eggPity.mythic === 2,
      JSON.stringify(state.eggPity));

    state.eggPity = { rare: 14, epic: 0, legendary: 0, mythic: 0 };
    state.coins = commonPrice * 2;
    const pityDry = Actions.buyTierEgg('common');
    const afterDry = { ...state.eggPity };
    const pityForced = Actions.buyTierEgg('common');
    const forcedBand = pityForced.ok ? spriteRarityKey(pityForced.egg) : '';
    const rareRank = RARITY_TIER_ORDER.indexOf('rare');
    check('a due guarantee lifts the next band egg to its band and resets it',
      pityDry.ok && pityForced.ok && afterDry.rare === 15
        && RARITY_TIER_ORDER.indexOf(forcedBand) >= rareRank
        && state.eggPity.rare === 0 && state.eggPity.epic === 2,
      `${forcedBand || 'none'} at boost ${pityForced.ok ? pityForced.boost : '?'} · ${JSON.stringify(state.eggPity)}`);
    check('a guaranteed egg wears the shell of the band it actually hatched',
      !!pityForced.ok && tierEggShells(forcedBand).includes(pityForced.egg.eggLabel),
      `${forcedBand || 'none'} · ${pityForced.ok ? pityForced.egg.eggLabel : 'no egg'}`);
    check('the purchase reports when a guarantee paid it',
      pitySteps[0].pityPaid === null && pityDry.pityPaid === null && pityForced.pityPaid === 'rare',
      `plain ${pityDry.pityPaid} · guaranteed ${pityForced.pityPaid}`);

    /* The shop prints the same counter the purchase steps, so these two numbers
       are read from one place: 12 opened puts Rare three eggs away, and 50
       opened makes Epic due now. */
    state.eggPity = { rare: 12, epic: 50, legendary: 0, mythic: 0 };

    const nestTab = await waitFor(() => document.querySelector('[data-tab="nest"]'), 'nest tab');
    nestTab.click();
    await waitFor(() => document.querySelector('#nest-tier-shop [data-buy-tier="ultra"]'), 'tier shop');

    const ultraCard = document.querySelector('#nest-tier-shop [data-buy-tier="ultra"]');
    const secretCard = document.querySelector('#nest-tier-shop [data-buy-tier="secret"]');
    const mountedCards = document.querySelectorAll('#nest-tier-shop [data-buy-tier]').length;
    check('the tier shop mounts a first batch instead of all 125 cards',
      mountedCards < RARITY_TIER_ORDER.length,
      `${mountedCards} of ${RARITY_TIER_ORDER.length} cards`);
    check('band cards label a finished band and a wide band',
      /band complete · dupes only/.test(textOf(ultraCard))
        && /featured/i.test(textOf(secretCard))
        && /featured today/i.test(textOf(secretCard))
        && !/featured/i.test(textOf(ultraCard)),
      `ultra "${textOf(ultraCard)}" · secret "${textOf(secretCard)}"`);
    check('a band card shows shell progress and the next shell',
      new RegExp(`\\/${tierEggShells('ultra').length} shells · next`).test(textOf(ultraCard)),
      textOf(ultraCard));
    const coinsBeforeFilter = state.coins;
    state.coins = 100000;
    document.querySelector('[data-tier-mode="affordable"]')?.click();
    const affordableCount = document.querySelector('[data-tier-shop-count]');
    const affordableText = affordableCount ? affordableCount.textContent : '';
    check('the shelf can narrow to bands the wallet can afford',
      / of \d+ bands/.test(affordableText)
        && Number.parseInt(affordableText, 10) > 0
        && Number.parseInt(affordableText, 10) < RARITY_TIER_ORDER.length
        && document.querySelector('[data-tier-mode="affordable"]')?.getAttribute('aria-pressed') === 'true',
      affordableText);
    state.coins = coinsBeforeFilter;
    document.querySelector('[data-tier-mode="all"]')?.click();

    /* The roster is not hover-only: the sheet has to list a band's shells on
       touch, mark what is owned, and offer the shell itself as the purchase. */
    document.querySelector('[data-tier-shells]')?.click();
    const shellRow = await waitFor(() => document.querySelector('[data-shell-band="rare"]'), 'tier shell gallery');
    check('the shell gallery lists a band’s roster and purchase target',
      !!shellRow
        && textOf(shellRow).includes(tierEggShells('rare')[0])
        && /\d+\/\d+ shells/.test(textOf(shellRow))
        && !!shellRow.querySelector('[data-buy-shell]'),
      shellRow ? textOf(shellRow) : 'no shell row');
    document.querySelector('[data-tier-shell-missing]')?.click();
    const missingRow = document.querySelector('[data-shell-band="rare"]');
    check('the shell gallery can hide the shells already owned',
      !!missingRow
        && !missingRow.querySelector('.tier-shell-chip.is-owned')
        && /missing/.test(textOf(missingRow))
        && document.querySelector('[data-tier-shell-missing]')?.getAttribute('aria-pressed') === 'true',
      missingRow ? textOf(missingRow) : 'no missing-shell row');
    document.querySelector('[data-tier-shell-missing]')?.click();
    document.querySelector('.sheet [data-close]')?.click();
    await waitFor(() => !document.querySelector('[data-shell-band="rare"]'), 'the shell gallery to close');

    const rareCard = document.querySelector('#nest-tier-shop [data-buy-tier="rare"]');
    const epicCard = document.querySelector('#nest-tier-shop [data-buy-tier="epic"]');
    check('the band shop prints the guarantee countdown and a ready band',
      !!rareCard && !!epicCard
        && /guaranteed in 3/.test(textOf(rareCard))
        && /guaranteed next egg/.test(textOf(epicCard)),
      `rare "${textOf(rareCard)}" · epic "${textOf(epicCard)}"`);

    /* The pin has to be reachable from the shop itself, not only from a save.
       Open the picker, take the first offer, and the Secret card must name it. */
    const pinButton = document.querySelector('#nest-tier-pins [data-pin-open="secret"]');
    pinButton?.click();
    const pickRow = await waitFor(() => document.querySelector('[data-pin-list] [data-pin-pick]'), 'the pin picker');
    const pickKey = pickRow.dataset.pinPick;
    pickRow.click();
    await waitFor(() => bandPinFor('secret') === pickKey, 'the pin to save');
    const pinnedCard = await waitFor(() => document.querySelector('#nest-tier-shop [data-buy-tier="secret"]'), 'the repainted secret card');
    const pinnedWindowNow = tierEggFeaturedPool('secret');
    const pickName = (ELEMENTS[pickKey] && ELEMENTS[pickKey].name) || pickKey;
    check('a pinned secret is featured in the shop card',
      bandPinFor('secret') === pickKey
        && pinnedWindowNow.includes(pickKey)
        && pinnedWindowNow.length === cap
        && textOf(pinnedCard).includes(pickName)
        && /📌/.test(textOf(pinnedCard)),
      `${pickName} · ${pinnedWindowNow.length} slots · "${textOf(pinnedCard)}"`);
    Actions.unpinBandSpecies('secret');

    /* The named purchase has to be reachable from the pin itself, at the price
       the band promises rather than a number the row happens to render. */
    const chipTarget = tierEggBandPool('secret')
      .find((key) => !new Set(state.sprites.map((sprite) => sprite.element)).has(key));
    const chipPin = chipTarget ? Actions.pinBandSpecies('secret', chipTarget) : { ok: false };
    const buyChip = chipPin.ok
      ? await waitFor(() => document.querySelector('#nest-tier-pins [data-pin-buy="secret"]'), 'the named buy chip')
      : null;
    const chipOwned = new Set(state.sprites.map((sprite) => sprite.element).filter(Boolean));
    const chipLeft = tierEggFeaturedPool('secret').filter((key) => !chipOwned.has(key)).length;
    const chipCost = Math.round(Number(TIER_EGG_META.secret.price) * (chipLeft + 1) / 2);
    check('the pin row offers the named purchase at its ceiling',
      !!buyChip && chipLeft > 0 && textOf(buyChip).includes(chipCost.toLocaleString()) && chipCost <= budget,
      `${chipTarget || 'none'} · "${textOf(buyChip)}" · expected ${chipCost.toLocaleString()} with ${chipLeft} left`);
    Actions.unpinBandSpecies('secret');

    /* The streak is save state, so it has to survive the envelope: the current
       save round-trips, a save written before this field existed starts every
       band at zero, and a hand-edited counter is clamped to its threshold. */
    const roundTripRaw = JSON.parse(saveStorageString(state));
    const roundTrip = hydrateSave(roundTripRaw);
    const legacyRaw = JSON.parse(saveStorageString(state));
    delete legacyRaw.eggPity;
    const legacyPity = hydrateSave(legacyRaw);
    const junkPity = hydrateSave(Object.assign(JSON.parse(saveStorageString(state)), {
      eggPity: { rare: 999, epic: -3, legendary: 'x', mythic: 2.6, bogus: 7 },
    }));
    check('egg pity survives the save round-trip and an old save starts clean',
      !!roundTripRaw.eggPity && roundTrip.eggPity.rare === state.eggPity.rare
        && roundTrip.eggPity.epic === state.eggPity.epic
        && legacyPity.eggPity.rare === 0 && legacyPity.eggPity.mythic === 0
        && junkPity.eggPity.rare === 15 && junkPity.eggPity.epic === 0
        && junkPity.eggPity.mythic === 2 && junkPity.eggPity.bogus === undefined,
      `saved ${JSON.stringify(roundTripRaw.eggPity)} · old ${JSON.stringify(legacyPity.eggPity)} · junk ${JSON.stringify(junkPity.eggPity)}`);

    /* The receipt. guardedPurchase is the one place a paid purchase writes its
       toast, so both cases are read from the toast the player actually sees: a
       guarantee that fired must name its band, and an ordinary purchase must
       stay quiet about pity entirely. */
    const receiptToast = async (pityPaid) => {
      const read = () => {
        const nodes = document.querySelectorAll('.toast');
        return nodes.length ? nodes[nodes.length - 1].textContent : '';
      };
      /* Earlier checks spend the wallet down, and the guard refuses a purchase
         it cannot pay for, so the receipt test borrows a coin purse. */
      const wallet = state.coins;
      state.coins = Math.max(Number(wallet) || 0, 10);
      try {
        await guardedPurchase('Rare Egg', 1, () => ({
          ok: true,
          egg: { id: `receipt-${pityPaid || 'plain'}`, shiny: false },
          price: 1,
          pityPaid,
        }), () => ({ ok: true }));
      } finally {
        state.coins = wallet;
      }
      const text = read();
      document.querySelectorAll('.toast').forEach((node) => node.remove());
      return text;
    };

    const pityToast = await receiptToast('rare');
    check('a fired pity names its band in the purchase toast',
      pityToast.includes('🎯 pity paid: rare guaranteed'),
      pityToast || 'no toast');

    const plainToast = await receiptToast(null);
    check('an ordinary purchase toast says nothing about pity',
      !!plainToast && plainToast.includes('Rare Egg joined the Nest')
        && !/pity/i.test(plainToast) && !plainToast.includes('🎯'),
      plainToast || 'no toast');

  } catch (err) {
    const detail = err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : (err && err.message ? err.message : String(err));
    check('tier egg band regression completed', false, detail);
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
