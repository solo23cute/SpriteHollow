/* Rarity as a collection dimension.

   The tier chips and the rarity sort must both follow RARITY_TIER_ORDER, and
   the ladder strip in the sprite detail sheet must show that order — including
   that master sits above legendary, which nothing in the UI stated before. */

async function runCollectionTierFilterTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (probe, label, timeout = 12000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const value = probe();
      if (value) return value;
      await sleep(80);
    }
    throw new Error(`timed out waiting for ${label}`);
  };
  const cards = () => [...document.querySelectorAll('[data-grid] .sprite-card')];

  try {
    const order = RARITY_TIER_ORDER.slice();
    closeAllOverlays();
    const tab = await waitFor(() => document.querySelector('[data-tab="collection"]'), 'collection tab');
    tab.click();
    await waitFor(() => document.querySelector('.sprite-card'), 'collection cards');
    await sleep(300);

    const chipKeys = [...document.querySelectorAll('[data-tier-filter]')].map((btn) => btn.dataset.tierFilter);
    const tiersOnly = chipKeys.slice(1);
    add('the tier filter row starts with All', chipKeys[0] === 'all', chipKeys.join(' '));
    add('the tier chips follow RARITY_TIER_ORDER', tiersOnly.every((key, i) => i === 0 || order.indexOf(tiersOnly[i - 1]) < order.indexOf(key)),
      tiersOnly.join(' '));
    add('the tier chips list only tiers the save owns',
      tiersOnly.length > 0 && tiersOnly.every((key) => order.includes(key) && tierKeyOwned(key)),
      tiersOnly.map((key) => `${key}:${tierKeyOwned(key)}`).join(' '));

    document.querySelector('[data-tier-filter="legendary"]').click();
    await waitFor(() => cards().length && cards().every((card) => card.dataset.rarity === 'legendary'), 'legendary filter');
    add('the legendary chip narrows the grid to legendary cards',
      cards().length === 1 && cards().every((card) => card.dataset.rarity === 'legendary'),
      `${cards().length} cards`);

    document.querySelector('[data-tier-filter="all"]').click();
    await waitFor(() => cards().length === 3, 'filter reset');
    add('All tiers restores every card', cards().length === 3, `${cards().length} cards`);

    /* The filter chain now runs over the retirement home and the egg row as
       well, so a Master filter can never deny a resting Master below it. */
    const retiredCards = () => [...document.querySelectorAll('[data-retired-grid] .sprite-card')];
    const eggCards = () => [...document.querySelectorAll('[data-eggs] .egg-card')];
    add('the seed carries a retired sprite and an egg',
      retiredCards().length === 1 && eggCards().length === 1,
      `${retiredCards().length} resting · ${eggCards().length} eggs`);

    document.querySelector('[data-tier-filter="legendary"]').click();
    await waitFor(() => retiredCards().length === 1 && cards().every((card) => card.dataset.rarity === 'legendary'), 'legendary across lists');
    add('the tier filter narrows the retirement home too',
      retiredCards().length === 1 && retiredCards().every((card) => card.dataset.rarity === 'legendary'),
      `${retiredCards().length} resting cards`);
    add('the tier filter hides eggs of other tiers', eggCards().length === 0, `${eggCards().length} eggs`);
    add('the header counts what the filter shows',
      /1 of 3 sprites/.test(document.querySelector('[data-count]').textContent),
      document.querySelector('[data-count]').textContent);

    document.querySelector('[data-tier-filter="all"]').click();
    await waitFor(() => cards().length === 3 && eggCards().length === 1, 'tier reset');
    document.querySelector('[data-filter="shadow"]').click();
    await waitFor(() => cards().length === 1, 'element filter');
    add('the element filter reaches the retirement home and the egg row',
      retiredCards().length === 0 && eggCards().length === 0,
      `${retiredCards().length} resting · ${eggCards().length} eggs`);
    document.querySelector('[data-filter="all"]').click();
    await waitFor(() => cards().length === 3 && eggCards().length === 1, 'element reset');

    const search = document.querySelector('[data-sprite-search]');
    search.value = 'Oldking';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => document.querySelector('[data-grid] .empty-state'), 'empty state');
    const empty = document.querySelector('[data-grid] .empty-state');
    add('the empty state no longer admits an active/retired split',
      !/no active/i.test(empty.textContent), empty.textContent.replace(/\s+/g, ' ').slice(0, 110));
    add('the empty state points at the resting match below',
      /1 resting sprite matches below/i.test(empty.textContent),
      empty.textContent.replace(/\s+/g, ' ').slice(0, 110));
    add('the search reaches the retirement home', retiredCards().length === 1, `${retiredCards().length} resting cards`);
    add('the search hides eggs that do not match', eggCards().length === 0, `${eggCards().length} eggs`);
    search.value = '';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => cards().length === 3 && eggCards().length === 1, 'search reset');

    const select = document.querySelector('[data-tier-sort]');
    add('the sort control defaults to level and offers a rarity order', !!select
      && select.value === 'level'
      && [...select.options].some((option) => option.value === 'rarity-desc'),
      select ? `${select.value} · ${[...select.options].map((option) => option.value).join(' ')}` : 'missing');

    select.value = 'rarity-desc';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await sleep(600);
    let ranks = cards().map((card) => order.indexOf(card.dataset.rarity));
    add('rarity high-to-low lists the top tier first',
      ranks.length === 3 && ranks.every((rank, i) => i === 0 || ranks[i - 1] >= rank), ranks.join(' '));


    const first = cards()[0];
    const expectedTier = first.dataset.rarity;
    first.click();
    await waitFor(() => document.querySelector('.rarity-ladder'), 'rarity ladder strip');

    const steps = [...document.querySelectorAll('.rarity-ladder .rl-step')];
    const stepKeys = steps.map((step) => step.dataset.ladderTier);
    add('the ladder strip has one rung per tier', steps.length === order.length, `${steps.length} rungs vs ${order.length} tiers`);
    add('the rungs are laid out in RARITY_TIER_ORDER', stepKeys.join(' ') === order.join(' '), stepKeys.join(' '));
    add('master sits above legendary in the strip',
      stepKeys.indexOf('master') > stepKeys.indexOf('legendary'),
      `legendary ${stepKeys.indexOf('legendary')} · master ${stepKeys.indexOf('master')}`);
    add('every rung carries its tier colour',
      steps.every((step) => /rgb|#/.test(getComputedStyle(step).getPropertyValue('--tier').trim())),
      steps.slice(0, 3).map((step) => getComputedStyle(step).getPropertyValue('--tier').trim()).join(' '));

    const lit = steps.filter((step) => step.classList.contains('on'));
    add('exactly one rung is lit', lit.length === 1, `${lit.length} lit`);
    add('the lit rung is the sprite\'s own tier', lit[0]?.dataset.ladderTier === expectedTier,
      `${lit[0]?.dataset.ladderTier || 'none'} vs ${expectedTier}`);
    add('the strip reports the rung position',
      (document.querySelector('.rarity-ladder-head')?.textContent || '').includes(`of ${order.length}`),
      document.querySelector('.rarity-ladder-head')?.textContent?.trim());
    closeAllOverlays();
    await sleep(250);

    /* The lens now lives in the save: pick a tier and a sort, leave the screen,
       come back, and both should still be in force. */
    document.querySelector('[data-tier-filter="legendary"]').click();
    await sleep(150);
    const sortControl = document.querySelector('[data-tier-sort]');
    sortControl.value = 'rarity-desc';
    sortControl.dispatchEvent(new Event('change', { bubbles: true }));
    await sleep(250);
    add('the tier and sort are written to the save',
      state.collection?.tier === 'legendary' && state.collection?.sort === 'rarity-desc',
      JSON.stringify(state.collection));
    const storedSave = localStorage.getItem('sprite-hollow.save.v2') || '';
    add('the choice is in the stored payload, not just in memory',
      storedSave.includes('"collection"') && storedSave.includes('"legendary"')
        && storedSave.includes('"rarity-desc"'),
      `${storedSave.length} bytes stored`);

    document.querySelector('[data-tab="hollow"]').click();
    await sleep(300);
    document.querySelector('[data-tab="collection"]').click();
    await waitFor(() => cards().length === 1, 'collection remount with the saved filter');
    add('the tier chip is still on after leaving and returning',
      document.querySelector('[data-tier-filter="legendary"]')?.classList.contains('on') === true,
      document.querySelector('[data-tier-filter].on')?.dataset.tierFilter || 'no chip on');
    add('the grid is still narrowed after leaving and returning',
      cards().length === 1 && cards().every((card) => card.dataset.rarity === 'legendary'),
      `${cards().length} cards`);
    add('the sort survives the visit too',
      document.querySelector('[data-tier-sort]')?.value === 'rarity-desc',
      document.querySelector('[data-tier-sort]')?.value || 'no select');

    /* A hatch into a tier the save did not own must add its chip while the
       screen is mounted, in ladder position, without a remount. */
    const ownedNow = new Set(state.sprites.filter((sprite) => sprite.stage !== 'egg').map(spriteRarityKey));
    const freshKey = ELEMENT_KEYS.find((key) => !ownedNow.has(typeEggRarity(key))) || null;
    const freshTier = freshKey ? typeEggRarity(freshKey) : null;
    add('the save has an unowned tier to hatch into', !!freshKey && !!freshTier,
      `${freshKey || 'none'} → ${freshTier || 'none'}`);
    const freshEgg = makeSprite({ element: freshKey, breed: 'puff', stage: 'egg', hatch: 100, name: 'Fresh Tier Test' });
    state.sprites.push(freshEgg);
    const hatch = Actions.hatchEggs([freshEgg.id]);
    await waitFor(() => document.querySelector(`[data-tier-filter="${freshTier}"]`), 'new tier chip');
    add('a hatch into a new tier adds its chip without reopening the screen',
      hatch.ok === true && !!document.querySelector(`[data-tier-filter="${freshTier}"]`),
      document.querySelector(`[data-tier-filter="${freshTier}"]`)?.textContent.trim() || 'no chip');
    const chipKeysAfter = [...document.querySelectorAll('[data-tier-filter]')].map((btn) => btn.dataset.tierFilter).slice(1);
    add('the new chip lands in ladder order',
      chipKeysAfter.every((key, i) => i === 0 || RARITY_TIER_ORDER.indexOf(chipKeysAfter[i - 1]) < RARITY_TIER_ORDER.indexOf(key)),
      chipKeysAfter.join(' '));
  } catch (err) {
    add('the tier filter test ran to completion', false, err && err.message ? err.message : String(err));
  }

  function tierKeyOwned(key) {
    return typeof state !== 'undefined' && state.sprites.some((sprite) => sprite.stage !== 'egg' && spriteRarityKey(sprite) === key);
  }

  return { pass: checks.every((check) => check.ok), checks };
}
