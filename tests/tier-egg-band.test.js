/* Runs inside the real game frame after boot with a disposable save.

   The band pool is a data question, and the audit already checks its shape.
   What can only fail at runtime is the purchase: an Ultra Tier Egg must hatch
   one of the four species that own Ultra (not a random low-rank species raised
   to Ultra), and a band no species owns must refuse without taking coins. */

async function runTierEggBandTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const coins = () => Number(state.coins);
  const priceOf = (key) => Number(TIER_EGG_META[key].price);

  try {
    const ultraPool = tierEggBandPool('ultra');
    check('the Ultra band owns the species its egg sells',
      ultraPool.length > 0 && ultraPool.every((key) => typeEggRarity(key) === 'ultra'),
      `${ultraPool.length} species · ${ultraPool.join(', ')}`);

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
  } catch (err) {
    const detail = err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : (err && err.message ? err.message : String(err));
    check('tier egg band regression completed', false, detail);
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
