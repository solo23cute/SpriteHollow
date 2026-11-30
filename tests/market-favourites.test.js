/* Market favourites.

   The feed sheet's market opens on the favourite dish of every puffle in the
   Hollow, so the keeper never has to dig through the categories for it. A dish
   two puffles share is one row naming both, the hungriest resident is first,
   secret species are not on the list, and one tap buys and feeds the puffle who
   loves the dish. Runs mounted against the seeded save. */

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
    /* Only puffles shop here: a secret species can have a comfort table, but it
       is not a resident whose dinner the keeper is stocking. */
    const residents = state.sprites.filter((s) => s.stage !== 'egg'
      && !(typeof SECRET_SPECIES_META !== 'undefined' && SECRET_SPECIES_META[s.element]));
    const expected = residents.map((s) => ({ name: displayName(s), food: puffleComfortsFor(s).food.name }));

    const careDoor = await waitFor(() => document.querySelector('[data-care-open]'), 'the Care button');
    careDoor.click();
    const feed = await waitFor(() => document.querySelector('[data-care="feed"]'), 'the feed button');
    feed.click();
    const list = await waitFor(() => document.querySelector('[data-favourites]'), 'the favourites list');

    const cards = [...list.querySelectorAll('.food-card')];
    const titles = cards.map((card) => card.querySelector('h4')?.textContent.trim() || '');
    const copy = cards.map((card) => card.textContent.replace(/\s+/g, ' ').trim());
    add('the market opens on every puffle’s favourite dish',
      expected.every((row) => titles.includes(row.food))
        && titles.length === new Set(expected.map((row) => row.food)).size,
      titles.join(' · '));

    const secret = state.sprites.find((s) => s.stage !== 'egg'
      && typeof SECRET_SPECIES_META !== 'undefined' && SECRET_SPECIES_META[s.element]);
    add('a secret species is not on the shopping list',
      !!secret && !titles.includes(puffleComfortsFor(secret).food.name),
      secret ? `${displayName(secret)} · ${puffleComfortsFor(secret).food.name}` : 'no secret species seeded');

    /* Two puffles of the same family share one dish and one row. */
    const counts = new Map();
    expected.forEach((row) => counts.set(row.food, (counts.get(row.food) || 0) + 1));
    const sharedFood = [...counts.entries()].find(([, total]) => total > 1)?.[0] || '';
    const shared = expected.filter((row) => row.food === sharedFood).map((row) => row.name);
    const sharedRow = copy.find((text) => text.includes(sharedFood)) || '';
    add('a dish two puffles share names both of them',
      !!sharedFood && shared.length === 2 && shared.every((name) => sharedRow.includes(name)),
      sharedRow.slice(0, 90));

    /* The hungriest puffle's dish leads the shortcut list. */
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

    /* One query narrows the pantry and the market together; clearing it brings
       the whole sheet back. */
    const searchInput = document.querySelector('[data-feed-search]');
    const allCards = document.querySelectorAll('[data-feed-body] .food-card').length;
    searchInput.value = 'honeycomb';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    await sleep(90);
    const narrowed = [...document.querySelectorAll('[data-feed-body] .food-card h4')]
      .map((h) => h.textContent.trim());
    searchInput.value = '';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    await sleep(90);
    const restoredCards = document.querySelectorAll('[data-feed-body] .food-card').length;
    add('searching the feed sheet narrows both lists',
      allCards > 1 && narrowed.length > 0
        && narrowed.every((name) => name.toLowerCase().includes('honeycomb'))
        && restoredCards === allCards,
      `${allCards} cards · ${narrowed.join(' · ')} · back to ${restoredCards}`);

    /* One tap on a favourites row stocks the dish and feeds the puffle who
       loves it. The sheet is opened on a different resident, so the row has to
       reach past the open guest, and the pantry starts empty. */
    const closeSheet = () => document.querySelector('.sheet [data-close]')?.click();
    const openFavourites = async () => {
      closeSheet();
      await sleep(150);
      document.querySelector('[data-care-open]')?.click();
      await sleep(250);
      document.querySelector('[data-care="feed"]')?.click();
      await sleep(250);
      return document.querySelector('[data-favourites]');
    };
    const hungry = state.sprites.find((row) => row.id === 'market-hungry');
    const openGuest = state.sprites.find((row) => row.id === 'market-full');
    const hungryKey = puffleComfortsFor(hungry).food.id;
    const hungryPrice = FOODS[hungryKey].price;
    addFoodRaw(hungryKey, -foodCount(hungryKey));
    hungry.needs.hunger = 20;
    openGuest.needs.hunger = 40;
    /* A tick can land during the tap and shave a fraction off a bar, so the
       untouched puffle is compared against its own starting value, not 40. */
    const openGuestBefore = openGuest.needs.hunger;
    Actions.setActive(openGuest.id);
    let fav = await openFavourites();
    const coinsBeforeTap = Math.round(state.coins);
    const foodSpentBeforeTap = state.stats.foodSpent || 0;
    fav?.querySelector(`[data-feed-favourite="${hungryKey}"]`)?.click();
    /* The click charges synchronously; the sleep is only for the sheet. The
       charge is read off the food ledger, not the wallet: the same tick can pay
       care rewards (12 a level-up), so a wallet delta is the dish minus what the
       puffle earned. The wallet is still bounded below - a purchase can never
       take more than the dish's price out of it. */
    const coinsAfterTap = Math.round(state.coins);
    const chargedTap = (state.stats.foodSpent || 0) - foodSpentBeforeTap;
    await sleep(350);
    add('one tap on a favourite buys the dish and feeds that puffle',
      chargedTap === hungryPrice
        && coinsAfterTap >= coinsBeforeTap - hungryPrice
        && hungry.needs.hunger > 20 && foodCount(hungryKey) === 0
        && openGuest.needs.hunger <= openGuestBefore
        && !!document.querySelector('[data-favourites]'),
      `${FOODS[hungryKey].name} · charged ${chargedTap} of ${hungryPrice} · coins ${coinsBeforeTap} -> ${coinsAfterTap} · pantry ${foodCount(hungryKey)} · ${displayName(hungry)} food 20 -> ${Math.round(hungry.needs.hunger)} · ${displayName(openGuest)} ${openGuestBefore.toFixed(2)} -> ${openGuest.needs.hunger.toFixed(2)} · sheet ${document.querySelector('[data-favourites]') ? 'open' : 'closed'}`);

    /* A dish already in the pantry is carried over without a second charge. */
    addFoodRaw(hungryKey, 1);
    hungry.needs.hunger = 30;
    const coinsStocked = Math.round(state.coins);
    const foodSpentBeforeStocked = state.stats.foodSpent || 0;
    document.querySelector(`[data-feed-favourite="${hungryKey}"]`)?.click();
    const coinsStockedAfter = Math.round(state.coins);
    const chargedStocked = (state.stats.foodSpent || 0) - foodSpentBeforeStocked;
    await sleep(350);
    /* A pantry dish is carried over without a charge. Feeding still pays care
       XP, so a level-up can raise the wallet in the same tick; the ledger, not
       the wallet, proves the dish was not bought a second time. */
    add('a stocked favourite is fed without buying another',
      chargedStocked === 0 && coinsStockedAfter >= coinsStocked
        && foodCount(hungryKey) === 0 && hungry.needs.hunger > 30,
      `coins ${coinsStocked} -> ${coinsStockedAfter} · charged ${chargedStocked} · pantry ${foodCount(hungryKey)} · food 30 -> ${Math.round(hungry.needs.hunger)}`);

    /* A guest who cannot eat is told so and nothing is bought. */
    hungry.needs.hunger = 100;
    const coinsFull = Math.round(state.coins);
    const pantryFull = foodCount(hungryKey);
    document.querySelector(`[data-feed-favourite="${hungryKey}"]`)?.click();
    await sleep(300);
    add('a full resident is not charged for its favourite',
      Math.round(state.coins) === coinsFull && foodCount(hungryKey) === pantryFull,
      `coins ${coinsFull} -> ${Math.round(state.coins)} · pantry ${pantryFull} -> ${foodCount(hungryKey)}`);

    /* Feeding the puffle whose sheet is open is the normal feed: the sheet
       closes and the bite plays on the stage. */
    hungry.needs.hunger = 20;
    Actions.setActive(hungry.id);
    fav = await openFavourites();
    const coinsGuest = Math.round(state.coins);
    const foodSpentBeforeGuest = state.stats.foodSpent || 0;
    fav?.querySelector(`[data-feed-favourite="${hungryKey}"]`)?.click();
    const coinsGuestAfter = Math.round(state.coins);
    const chargedGuest = (state.stats.foodSpent || 0) - foodSpentBeforeGuest;
    await sleep(450);
    /* Feeding the resident you are with is a care action: the purchase and the
       care rewards land in the same tick, so the wallet can even rise (a level-up
       pays 12). The charge is asserted against the food ledger - exactly the
       shelf price - and the wallet only against the most a purchase can take. */
    add('one tap from its own sheet feeds and closes the sheet',
      !document.querySelector('.sheet') && chargedGuest === hungryPrice
        && coinsGuestAfter >= coinsGuest - hungryPrice
        && hungry.needs.hunger > 20,
      `sheet ${document.querySelector('.sheet') ? 'open' : 'closed'} · ${FOODS[hungryKey].name} costs ${hungryPrice}, charged ${chargedGuest}`
        + ` · coins ${coinsGuest} -> ${coinsGuestAfter} · food 20 -> ${Math.round(hungry.needs.hunger)}`);
    /* Stocking the whole Hollow buys each missing favourite once — secret
       species excluded — and charges nothing when everything is stocked. */
    const openGuestKey = puffleComfortsFor(openGuest).food.id;
    const secretKey = puffleComfortsFor(secret).food.id;
    [hungryKey, openGuestKey, secretKey].forEach((key) => addFoodRaw(key, -foodCount(key)));
    const stockCoins = Math.round(state.coins);
    const stock = Actions.stockFavourites();
    const expectedSpend = FOODS[hungryKey].price + FOODS[openGuestKey].price;
    add('stocking every favourite buys each missing dish once',
      stock.bought.length === 2 && stock.spent === expectedSpend
        && foodCount(hungryKey) === 1 && foodCount(openGuestKey) === 1
        && foodCount(secretKey) === 0
        && Math.round(state.coins) === stockCoins - expectedSpend,
      `${stock.bought.join(' ')} · ${stock.spent} coins · coins ${stockCoins} -> ${Math.round(state.coins)}`);
    const stockedAgain = Actions.stockFavourites();
    add('a stocked Hollow is not charged again',
      stockedAgain.bought.length === 0 && stockedAgain.spent === 0
        && Math.round(state.coins) === stockCoins - expectedSpend,
      `${stockedAgain.bought.length} bought · coins ${Math.round(state.coins)}`);
    add('market favourites ran to completion', true, titles[0] || 'no dishes');
  } catch (err) {
    add('market favourites ran to completion', false, err && err.message ? err.message : String(err));
  }
  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
