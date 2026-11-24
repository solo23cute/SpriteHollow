/* Runs inside the real game frame after boot with a disposable save.

   The band pool is a data question, and the audit already checks its shape.
   What can only fail at runtime is the purchase: an Ultra Tier Egg must hatch
   one of the four species that own Ultra (not a random low-rank species raised
   to Ultra), a band no species owns must refuse without taking coins, and the
   cards for those bands must route to the shop that does sell them. */

async function runTierEggBandTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const coins = () => Number(state.coins);
  const priceOf = (key) => Number(TIER_EGG_META[key].price);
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

  try {
    const ultraPool = tierEggBandPool('ultra');
    check('the Ultra band owns the species its egg sells',
      ultraPool.length > 0 && ultraPool.every((key) => typeEggRarity(key) === 'ultra'),
      `${ultraPool.length} species · ${ultraPool.join(', ')}`);

    /* The band roster is read live, so a species that registers after the data
       files load still has a band; anything without one can never be hatched. */
    const secrets = new Set(typeof SECRET_SPECIES !== 'undefined' ? SECRET_SPECIES : []);
    const guardianKeys = new Set((typeof CUSTOM_GUARDIANS !== 'undefined' ? CUSTOM_GUARDIANS : []).map((entry) => entry && entry.key));
    const bands = Object.keys(TIER_EGG_META);
    const banded = new Set(bands.flatMap((band) => tierEggBandPool(band)));
    const unbanded = ELEMENT_KEYS.filter((key) => ELEMENTS[key]
      && !secrets.has(key) && !guardianKeys.has(key)
      && TIER_EGG_META[typeEggRarity(key)] && !banded.has(key));
    check('every purchasable species has a band to hatch from',
      unbanded.length === 0 && banded.size > 0,
      unbanded.length ? unbanded.slice(0, 8).join(', ') : `${banded.size} species across ${bands.length} bands`);

    const before = coins();
    const bought = [];
    for (let i = 0; i < 12; i += 1) {
      const result = Actions.buyTierEgg('ultra');
      if (!result.ok) {
        bought.push(`buy ${i + 1}: ${result.reason || 'failed'}`);
        break;
      }
      bought.push(result.egg);
    }
    const eggs = bought.filter((entry) => typeof entry === 'object');
    const offBand = eggs.filter((egg) => !ultraPool.includes(egg.element) || typeEggRarity(egg.element) !== 'ultra');
    const wrongHatchRank = eggs.filter((egg) => spriteRarityKey(egg) !== 'ultra');
    check('buying an Ultra Tier Egg hatches a species from the Ultra band',
      eggs.length === 12 && offBand.length === 0 && wrongHatchRank.length === 0,
      offBand.length
        ? offBand.map((egg) => `${egg.element} (${typeEggRarity(egg.element)})`).join(', ')
        : wrongHatchRank.length
          ? wrongHatchRank.map((egg) => `${egg.element} hatches as ${spriteRarityKey(egg)}`).join(', ')
          : `${eggs.length} eggs · ${[...new Set(eggs.map((egg) => egg.element))].join(', ')}`);

    const firstFill = eggs.slice(0, ultraPool.length).map((egg) => egg.element);
    check('a band egg fills the band before repeating',
      new Set(firstFill).size === ultraPool.length && ultraPool.every((key) => firstFill.includes(key)),
      `${firstFill.length} eggs · ${firstFill.join(', ')}`);

    const spent = before - coins();
    check('an Ultra Tier Egg charges exactly its price',
      spent === priceOf('ultra') * eggs.length,
      `${spent} coins for ${eggs.length} eggs at ${priceOf('ultra')}`);

    const celestialPool = tierEggBandPool('celestial');
    const coinsBefore = coins();
    const spritesBefore = state.sprites.length;
    const refuse = Actions.buyTierEgg('celestial');
    check('a band no species owns returns empty and charges nothing',
      celestialPool.length === 0
        && refuse.ok === false
        && refuse.reason === 'empty'
        && coins() === coinsBefore
        && state.sprites.length === spritesBefore,
      `pool ${celestialPool.length} · ${refuse.ok ? 'bought' : refuse.reason} · coins ${coinsBefore} -> ${coins()}`);

    /* A sold-out card must not be a dead end. Celestial and Eternal species are
       still sold one at a time at apex prices, so each card selects its rank on
       the shelf below instead of sitting disabled at a price nothing sells. */
    const nestTab = await waitFor(() => document.querySelector('[data-tab="nest"]'), 'nest tab');
    nestTab.click();
    const redirects = await waitFor(() => {
      const list = [...document.querySelectorAll('#nest-tier-shop [data-apex-tier]')];
      return list.length >= 2 ? list : null;
    }, 'apex redirect cards');
    const ultraCard = document.querySelector('#nest-tier-shop [data-buy-tier="ultra"]');
    check('the band card reports how much of the band is still unowned',
      !!ultraCard && /band complete · dupes only/.test(ultraCard.textContent || ''),
      ultraCard ? (ultraCard.textContent || '').trim().replace(/\s+/g, ' ') : 'no Ultra card');

    const secretCard = document.querySelector('#nest-tier-shop [data-buy-tier="secret"]');
    check('a band of a thousand species is sold as a wide band',
      !!secretCard && /wide band/i.test(secretCard.textContent || '')
        && !/wide band/i.test(ultraCard.textContent || ''),
      secretCard ? (secretCard.textContent || '').trim().replace(/\s+/g, ' ') : 'no Secret card');

    const routed = redirects.map((card) => card.dataset.apexTier);
    check('the Celestial and Eternal cards offer the apex route instead of sitting disabled',
      routed.includes('celestial') && routed.includes('eternal')
        && redirects.every((card) => card.disabled === false && /apex/i.test(card.textContent || '')),
      `${routed.join(', ')} · ${redirects.every((card) => card.disabled === false) ? 'all enabled' : 'some disabled'}`);

    const shelf = [];
    let shelfOk = true;
    for (const band of ['celestial', 'eternal']) {
      const card = redirects.find((entry) => entry.dataset.apexTier === band);
      if (!card) { shelfOk = false; shelf.push(`${band}: no card`); continue; }
      card.click();
      const eggsForBand = await waitFor(() => {
        const list = [...document.querySelectorAll(`#nest-type-shop [data-buy-type][data-buy-rank="${band}"]`)];
        return list.length ? list : null;
      }, `${band} apex eggs`);
      const first = eggsForBand[0];
      const species = first.dataset.buyType;
      const price = typeEggApexPrice(species, band).toLocaleString();
      const ok = eggsForBand.every((entry) => entry.dataset.buyRank === band)
        && first.textContent.includes(price);
      shelfOk = shelfOk && ok;
      shelf.push(`${band}: ${eggsForBand.length} cards at ${price}`);
    }
    check('both sold-out bands redirect to apex-priced species eggs',
      shelfOk,
      shelf.join(' · '));
  } catch (err) {
    const detail = err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : (err && err.message ? err.message : String(err));
    check('tier egg band regression completed', false, detail);
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
