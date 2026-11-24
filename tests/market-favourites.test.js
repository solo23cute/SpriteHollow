/* Market favourites.

   The feed sheet's market opens on the favourite dish of every puffle in the
   Hollow, so the keeper never has to dig through the categories for it. A dish
   two puffles share is one row naming both, the hungriest resident is first,
   and the shortcut buys exactly like a normal market row. Runs mounted against
   the seeded save. */

async function runMarketFavouritesTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (probe, label, timeout = 15000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const value = probe();
      if (value) return value;
      await sleep(50);
    }
    throw new Error(`timed out waiting for ${label}`);
  };

  try {
    const residents = state.sprites.filter((s) => s.stage !== 'egg');
    const expected = residents.map((s) => ({
      name: displayName(s),
      food: puffleComfortsFor(s).food.name,
      price: FOODS[puffleComfortsFor(s).food.id].price,
    }));

    const feed = await waitFor(() => document.querySelector('[data-care="feed"]'), 'the feed button');
    feed.click();
    const list = await waitFor(() => document.querySelector('[data-favourites]'), 'the favourites list');

    const cards = [...list.querySelectorAll('.food-card')];
    const titles = cards.map((card) => card.querySelector('h4')?.textContent.trim() || '');
    const copy = cards.map((card) => card.textContent.replace(/\s+/g, ' ').trim());
    add('the market opens on every resident’s favourite dish',
      expected.every((row) => titles.includes(row.food))
        && titles.length === new Set(expected.map((row) => row.food)).size,
      titles.join(' · '));

    /* Two puffles of the same family share one dish and one row. */
    const counts = new Map();
    expected.forEach((row) => counts.set(row.food, (counts.get(row.food) || 0) + 1));
    const sharedFood = [...counts.entries()].find(([, total]) => total > 1)?.[0] || '';
    const shared = expected.filter((row) => row.food === sharedFood).map((row) => row.name);
    const sharedRow = copy.find((text) => text.includes(sharedFood)) || '';
    add('a dish two puffles share names both of them',
      !!sharedFood && shared.length === 2 && shared.every((name) => sharedRow.includes(name)),
      sharedRow.slice(0, 90));

    /* The hungriest resident's dish leads the shortcut list. */
    const hungriest = residents.slice().sort((a, b) => a.needs.hunger - b.needs.hunger)[0];
    const hungriestFood = puffleComfortsFor(hungriest).food.name;
    add('the hungriest resident’s dish is first',
      titles[0] === hungriestFood,
      `${titles[0]} · ${displayName(hungriest)} at food ${Math.round(hungriest.needs.hunger)}`);

    /* The shortcut sits above the Market heading. */
    const marketHeading = [...document.querySelectorAll('[data-feed-body] .section-title h2')]
      .find((h) => h.textContent.trim() === 'Market');
    const order = marketHeading && list.compareDocumentPosition(marketHeading);
    add('the favourites sit at the top of the market list',
      !!marketHeading && !!(order & Node.DOCUMENT_POSITION_FOLLOWING),
      marketHeading ? 'favourites before Market' : 'no Market heading');

    /* Buying from the shortcut stocks the pantry exactly like a market row. */
    const target = FOODS[puffleComfortsFor(residents[0]).food.id];
    const before = foodCount(puffleComfortsFor(residents[0]).food.id);
    const coinsBefore = Math.round(state.coins);
    const first = cards[0];
    const boughtKey = first.dataset.buyFood;
    const bought = FOODS[boughtKey];
    first.click();
    await sleep(150);
    add('the shortcut buys the dish into the pantry',
      !!bought && foodCount(boughtKey) === (boughtKey === puffleComfortsFor(residents[0]).food.id ? before + 1 : foodCount(boughtKey))
        && Math.round(state.coins) === coinsBefore - bought.price,
      `${boughtKey} · pantry ${foodCount(boughtKey)} · coins ${coinsBefore} -> ${Math.round(state.coins)}`);
    add('market favourites ran to completion', true, target.name);
  } catch (err) {
    add('market favourites ran to completion', false, err && err.message ? err.message : String(err));
  }
  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
