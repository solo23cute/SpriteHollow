/* Runs inside the real game frame after boot with a disposable save.

   Covers the Nest purchase guard: a one-tap cheap buy, high-value confirmation,
   the always-confirm rule for permanent incubators, exact charges and refunds,
   the 8-second undo window, and refusing undo after the egg hatches. */

async function runHighValuePurchaseTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (probe, label, timeout = 12000) => {
    const start = Date.now();
    let lastError = null;
    while (Date.now() - start < timeout) {
      try {
        const value = probe();
        if (value) return value;
      } catch (err) {
        lastError = err;
      }
      await sleep(60);
    }
    throw new Error(`timed out waiting for ${label}${lastError ? ` (${lastError.message})` : ''}`);
  };
  const eggsOwned = (element) => state.sprites.filter((sprite) => sprite.stage === 'egg' && sprite.element === element).length;
  const eggTotal = () => state.sprites.filter((sprite) => sprite.stage === 'egg').length;
  const apexCard = () => document.querySelector('#nest-type-shop [data-buy-type="ember"][data-buy-rank="celestial"]');
  const confirmOpen = () => document.querySelector('[data-yes]');
  const confirmText = () => confirmOpen()?.closest('.overlay')?.textContent || '';
  /* The button leaves the offered state when the toast starts fading. */
  const undoOffered = () => {
    const buttons = [...document.querySelectorAll('[data-toast-action]')];
    const button = buttons[buttons.length - 1] || null;
    return button && !button.closest('.toast')?.classList.contains('out') ? button : null;
  };
  const click = (selector) => {
    const node = document.querySelector(selector);
    if (!node) throw new Error(`missing ${selector}`);
    node.click();
  };
  const openConfirm = async (open, label) => {
    await open();
    await waitFor(confirmOpen, `${label} confirmation`);
    return confirmText();
  };
  const cancelConfirm = async () => {
    click('[data-no]');
    await waitFor(() => !confirmOpen(), 'confirmation to close');
  };
  const submitConfirm = async () => {
    click('[data-yes]');
    await waitFor(() => !confirmOpen(), 'confirmation to submit');
  };
  const useUndo = async (label, removedProbe) => {
    const button = await waitFor(undoOffered, `${label} undo button`);
    button.click();
    await waitFor(removedProbe, `${label} undo`);
  };
  const closeAll = () => closeAllOverlays();
  /* The Apex and tier eggs use different handlers but the same guard. Run the
     full confirm/cancel/charge/undo contract once for each path. */
  const exerciseGuardedEgg = async ({ label, selector, price, count, title = null }) => {
    const coins = state.coins;
    const eggs = count();
    const text = await openConfirm(() => click(selector), label);
    check(`${label} asks before spending`,
      text.includes(price.toLocaleString()) && (!title || title.test(text)),
      text.trim());

    await cancelConfirm();
    check(`cancelling ${label} spends nothing`,
      state.coins === coins && count() === eggs,
      `${state.coins} coins · ${count()} eggs`);

    const beforeIds = new Set(state.sprites.map((sprite) => sprite.id));
    await openConfirm(() => click(selector), `${label} again`);
    await submitConfirm();
    const purchased = await waitFor(
      () => state.sprites.find((sprite) => sprite.stage === 'egg' && !beforeIds.has(sprite.id)),
      `${label} purchase`,
    );
    check(`confirming ${label} charges exactly its price`,
      state.coins === coins - price,
      `${coins} -> ${state.coins} · price ${price.toLocaleString()}`);

    await useUndo(label, () => count() === eggs);
    check(`undoing ${label} refunds the coins`,
      state.coins === coins,
      `${state.coins} coins`);

    /* The first undo removed the egg and paid once. A repeat must not pay again. */
    const secondUndo = Actions.undoEggPurchase([purchased.id], price);
    check(`a second undo cannot refund ${label} twice`,
      !secondUndo.ok
        && state.coins === coins
        && !state.sprites.some((sprite) => sprite.id === purchased.id),
      `ok ${secondUndo.ok} · ${state.coins} coins`);
    closeAll();
  };

  try {
    await waitFor(() => typeof Actions !== 'undefined' && typeof App !== 'undefined', 'app boot');
    App.go('nest');
    await waitFor(() => document.querySelector('[data-incubator="warmer"]'), 'incubator row');

    /* Apex type egg: 8,090 coins at Celestial. */
    const apexSelector = '#nest-type-shop [data-buy-type="ember"][data-buy-rank="celestial"]';
    const apexPrice = typeEggApexPrice('ember', 'celestial');
    openApexTypeEgg('ember', 'celestial');
    await waitFor(apexCard, 'Celestial Ember card');
    await exerciseGuardedEgg({
      label: 'a high-value type egg',
      selector: apexSelector,
      price: apexPrice,
      count: () => eggsOwned('ember'),
      title: /Celestial/i,
    });

    /* Warmer is above the guard threshold; the cheaper Crystal Prism is still
       permanent, so it opts into confirmation regardless of price. */
    const previousIncubator = getIncubatorState().active;
    for (const entry of [
      { key: 'warmer', label: 'a high-value incubator' },
      { key: 'crystal', label: 'a cheap permanent incubator' },
    ]) {
      const incubator = INCUBATOR_TYPES[entry.key];
      const coins = state.coins;
      const text = await openConfirm(
        () => click(`[data-incubator="${entry.key}"]`),
        `${entry.key} incubator`,
      );
      check(`${entry.label} asks before installing`,
        text.includes(incubator.cost.toLocaleString()),
        text.trim());

      await cancelConfirm();
      check(`cancelling the ${entry.key} leaves it locked and coins untouched`,
        !getIncubatorState()[entry.key] && state.coins === coins,
        `${state.coins} coins`);

      await openConfirm(
        () => click(`[data-incubator="${entry.key}"]`),
        `${entry.key} incubator again`,
      );
      await submitConfirm();
      await waitFor(() => getIncubatorState()[entry.key], `${entry.key} install`);
      check(`confirming installs the ${entry.key} for its cost`,
        getIncubatorState().active === entry.key && state.coins === coins - incubator.cost,
        `${coins} -> ${state.coins} · ${getIncubatorState().active}`);

      await useUndo(entry.key, () => !getIncubatorState()[entry.key]);
      check(`undo refunds the ${entry.key} and restores ${previousIncubator}`,
        state.coins === coins && getIncubatorState().active === previousIncubator,
        `${state.coins} coins · ${getIncubatorState().active}`);
    }

    /* The undo window is 8 seconds. Keep wide margins: still there at 7s,
       certainly gone after another 2.5s. */
    closeAll();
    await waitFor(apexCard, 'Celestial Ember card for the timer');
    const timerEggs = eggsOwned('ember');
    await openConfirm(() => click(apexSelector), 'Celestial Ember for the timer');
    await submitConfirm();
    await waitFor(() => eggsOwned('ember') === timerEggs + 1, 'timer egg purchase');
    await waitFor(undoOffered, 'undo button for the timer');
    await sleep(7000);
    check('undo is still offered inside the 8-second window', !!undoOffered());
    await sleep(2500);
    check('the undo window closes on its own and keeps the egg',
      !undoOffered() && eggsOwned('ember') === timerEggs + 1,
      `${eggsOwned('ember')} eggs`);

    /* A cheap wild egg is below the guard threshold and buys without a modal. */
    closeAll();
    await waitFor(() => document.querySelector('[data-buy="common"]'), 'cheap wild egg');
    const cheapPrice = EGG_TIERS.common.price;
    const cheapCoins = state.coins;
    const cheapEggs = eggTotal();
    click('[data-buy="common"]');
    await waitFor(() => eggTotal() === cheapEggs + 1, 'cheap egg purchase');
    check('a cheap purchase buys in one tap',
      !confirmOpen() && state.coins === cheapCoins - cheapPrice,
      `${cheapCoins} -> ${state.coins} · confirm ${!!confirmOpen()}`);

    /* The cheapest tier egg that still crosses the guard threshold: exercise
       its distinct card path through cancel, purchase and undo. Which tier sits
       just over the line moves whenever the egg ladder is repriced, so it is
       read from the live table instead of named. Buy one more of them
       afterwards as setup for the post-hatch undo refusal. */
    const guardFloor = typeof HIGH_VALUE_PRICE === 'number' ? HIGH_VALUE_PRICE : 500;
    const guardedTier = RARITY_TIER_ORDER
      .filter((key) => Number(TIER_EGG_META[key] && TIER_EGG_META[key].price) >= guardFloor
        && tierEggBandPool(key).length > 0)
      .sort((a, b) => TIER_EGG_META[a].price - TIER_EGG_META[b].price)[0];
    const guardSelector = `[data-buy-tier="${guardedTier}"]`;
    const guardedName = TYPE_EGG_RARITIES[guardedTier].name;
    closeAll();
    await waitFor(() => document.querySelector(guardSelector), `${guardedName} tier egg`);
    const guardPrice = TIER_EGG_META[guardedTier].price;
    await exerciseGuardedEgg({
      label: `a ${guardedName} tier egg`,
      selector: guardSelector,
      price: guardPrice,
      count: eggTotal,
    });

    closeAll();
    const keptEggs = new Set(state.sprites.map((sprite) => sprite.id));
    await openConfirm(() => click(guardSelector), `${guardedName} tier egg for the hatch`);
    await submitConfirm();
    const purchased = await waitFor(
      () => state.sprites.find((sprite) => sprite.stage === 'egg' && !keptEggs.has(sprite.id)),
      `purchased ${guardedName} egg`,
    );

    await waitFor(undoOffered, `${guardedName} tier undo button`);
    closeAll();
    purchased.hatch = 100;
    const hatched = Actions.hatchEgg(purchased.id);
    check('the purchased egg hatches into a baby before undo',
      !!hatched && hatched.ok && purchased.stage === 'baby',
      hatched && hatched.ok ? purchased.stage : 'hatch failed');

    const coinsAfterHatch = state.coins;
    const refusedUndo = await waitFor(undoOffered, `${guardedName} tier undo after hatching`);
    refusedUndo.click();
    await waitFor(
      () => [...document.querySelectorAll('.toast')].some((toast) => /no longer be undone/i.test(toast.textContent)),
      'refused undo notice',
    );
    const keptEgg = state.sprites.find((sprite) => sprite.id === purchased.id);
    check('undo is refused after the egg hatches',
      state.coins === coinsAfterHatch && keptEgg?.stage === 'baby',
      `coins stayed at ${state.coins} after a ${guardPrice} purchase · stage ${keptEgg?.stage || 'missing'}`);
  } catch (err) {
    check('high-value purchase guard regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
