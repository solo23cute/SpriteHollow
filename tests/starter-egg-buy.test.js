/* Runs inside the real game frame. The parent seeds a disposable save, runs
   this file for the purchase/hatch pass, reloads the same save, and runs it
   again for the persistence pass. Each boot starts with fresh checks. */

const starterSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const starterWaitFor = async (probe, label, timeout = 12000) => {
  const start = Date.now();
  let lastError = null;
  while (Date.now() - start < timeout) {
    try {
      const value = probe();
      if (value) return value;
    } catch (err) {
      lastError = err;
    }
    await starterSleep(50);
  }
  throw new Error(`timed out waiting for ${label}${lastError ? ` (${lastError.message})` : ''}`);
};

const starterText = (node) => (node && node.textContent ? node.textContent.trim() : '');
const splashCard = () => document.querySelector('[data-starter-key="splash"]');
const FROZEN_EGG_ID = 'regression-frozen-starter';

/* Keep the hatch out of localStorage until the frame is unloaded. The test
   then proves the real pagehide/beforeunload close path wrote it, rather than
   a save forced by the first pass. */
const starterCancelPendingSave = () => {
  if (typeof saveTimer !== 'undefined' && saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
};

/* The visible contract of an owned step: class, label, and no longer buyable. */
const starterIsOwned = (card) => !!card
  && card.classList.contains('owned')
  && starterText(card.querySelector('.starter-state')) === 'Owned'
  && !!card.disabled;

const starterDisplayedPrice = (card) => {
  const match = String(starterText(card && card.querySelector('small'))).match(/([\d,]+)\s*🪙/);
  return match ? Number(match[1].replace(/,/g, '')) : 0;
};

const starterChecks = [];
const starterCheck = (name, ok, detail = '') => {
  starterChecks.push({ name, ok: !!ok, detail: String(detail || '') });
};
const starterResult = (snapshot) => ({
  pass: starterChecks.length > 0 && starterChecks.every((entry) => entry.ok),
  checks: starterChecks,
  ...(snapshot ? { snapshot } : {}),
});

async function runStarterEggBuyTest() {
  let snapshot = null;

  try {
    await starterWaitFor(() => document.querySelector('[data-tab="nest"]'), 'app navigation');
    document.querySelector('[data-tab="nest"]').click();

    const card = await starterWaitFor(splashCard, 'splash starter step');
    const price = starterDisplayedPrice(card);
    const beforeCoins = state.coins;

    starterCheck('starter card starts unowned with a price',
      !starterIsOwned(card) && price > 0,
      `${starterText(card.querySelector('.starter-state'))} at ${price}`);

    /* The row disables on the first commit, but a double-tap can reach the
       listener twice before the repaint. Only one egg and one charge may land. */
    card.click();
    card.click();
    const splashEggs = state.sprites.filter((sprite) => sprite.stage === 'egg' && sprite.element === 'splash');

    starterCheck('buying the starter deducts its price',
      beforeCoins - state.coins === price,
      `${beforeCoins} -> ${state.coins}, price ${price}`);
    starterCheck('a double tap buys exactly one splash egg', splashEggs.length === 1, String(splashEggs.length));

    const ownedCard = await starterWaitFor(() => (starterIsOwned(splashCard()) ? splashCard() : null), 'owned starter step');
    starterCheck('starter step reads Owned after purchase', starterIsOwned(ownedCard), starterText(ownedCard.querySelector('.starter-state')));

    /* The purchased breed is random. The Chill Stone warms every breed, so use
       it instead of switching the cold-hatch rule off just for this pass. */
    Actions.setIncubator('chill');

    /* Walk the real hatch flow: warm the bought egg to 100%, hatch, adopt. */
    const eggId = splashEggs[0].id;
    let warmTaps = 0;
    while (findSprite(eggId).hatch < 100) {
      const warmButton = document.querySelector('.overlay.center .modal [data-warm]');
      if (!warmButton) throw new Error('warming control disappeared before the egg was ready');
      warmButton.click();
      warmTaps += 1;
      if (warmTaps > 30) throw new Error(`egg reached only ${findSprite(eggId).hatch}% in 30 taps`);
      await starterSleep(20);
    }
    const warmedEgg = findSprite(eggId);
    starterCheck('warm taps reach 100% while it is still an egg',
      warmedEgg.stage === 'egg' && warmedEgg.hatch === 100,
      `${warmTaps} taps, ${warmedEgg.stage} at ${warmedEgg.hatch}%`);

    const hatchButton = await starterWaitFor(
      () => document.querySelector('.overlay.center .modal [data-hatch]:not([disabled])'),
      'enabled hatch button',
    );
    const hatchesBefore = Number(state.stats.hatches) || 0;
    hatchButton.click();
    starterCancelPendingSave();

    const completedModal = await starterWaitFor(() => {
      const current = document.querySelector('.overlay.center .modal');
      return current && current.querySelector('.hatched') ? current : null;
    }, 'hatched view');
    const hatchedSprite = findSprite(eggId);
    starterCheck('hatching turns the egg into a sprite',
      hatchedSprite.stage !== 'egg' && hatchedSprite.hatch === 100,
      `${hatchedSprite.stage} at ${hatchedSprite.hatch}%`);
    starterCheck('hatch is recorded once',
      (Number(state.stats.hatches) || 0) === hatchesBefore + 1,
      `${hatchesBefore} -> ${state.stats.hatches}`);

    const activeBefore = state.activeId;
    const adoptedName = 'Splashy';
    completedModal.querySelector('#hatch-name').value = adoptedName;
    completedModal.querySelector('[data-adopt]').click();
    starterCancelPendingSave();
    await starterWaitFor(() => !document.querySelector('.overlay.center .modal'), 'hatch modal to close');
    starterCheck('adopting saves the name and makes the hatch active',
      state.activeId === eggId && findSprite(eggId).name === adoptedName,
      `${activeBefore} -> ${state.activeId} · ${findSprite(eggId).name}`);

    document.querySelector('[data-tab="nest"]').click();
    const finalCard = await starterWaitFor(splashCard, 'starter step after hatch');
    starterCheck('starter step stays Owned after hatching', starterIsOwned(finalCard), starterText(finalCard.querySelector('.starter-state')));

    starterCancelPendingSave();
    const savedBeforeReload = JSON.parse(localStorage.getItem('sprite-hollow.save.v2') || '{}');
    const spriteBeforeReload = (savedBeforeReload.sprites || []).find((entry) => entry.id === eggId);
    starterCheck('the hatch is not saved before the close path',
      !spriteBeforeReload || spriteBeforeReload.stage === 'egg',
      spriteBeforeReload ? spriteBeforeReload.stage : 'no saved sprite yet');

    snapshot = {
      spriteId: eggId,
      name: findSprite(eggId).name,
      sprites: state.sprites.length,
      hatches: Number(state.stats.hatches) || 0,
    };
  } catch (err) {
    starterCheck('starter egg purchase and hatch test completed', false, err && err.message ? err.message : String(err));
  }

  return starterResult(snapshot);
}

/* Second pass, after the game has been reloaded with the same save. */
async function runStarterEggPersistenceTest(snapshot) {
  try {
    if (!snapshot || !snapshot.spriteId) throw new Error('no snapshot from the first pass');
    await starterWaitFor(() => document.querySelector('[data-tab="nest"]'), 'app navigation after reload');

    const sprite = findSprite(snapshot.spriteId);
    starterCheck('hatched sprite survives the reload',
      !!sprite && sprite.stage !== 'egg' && sprite.hatch === 100,
      sprite ? `${sprite.element} ${sprite.stage} at ${sprite.hatch}%` : 'missing');
    starterCheck('the adopted name survives the reload',
      !!sprite && sprite.name === snapshot.name,
      `${snapshot.name} -> ${sprite ? sprite.name : 'missing'}`);

    starterCheck('the adopted sprite is still active after reload',
      state.activeId === snapshot.spriteId,
      `${snapshot.spriteId} -> ${state.activeId}`);

    const splashEggs = state.sprites.filter((entry) => entry.stage === 'egg' && entry.element === 'splash');
    starterCheck('reload keeps the sprite count and no splash egg',
      state.sprites.length === snapshot.sprites && splashEggs.length === 0,
      `${snapshot.sprites} -> ${state.sprites.length}, ${splashEggs.length} eggs`);

    const saved = JSON.parse(localStorage.getItem('sprite-hollow.save.v2') || '{}');
    const savedSprite = (saved.sprites || []).find((entry) => entry.id === snapshot.spriteId);
    starterCheck('the save stores the sprite, not an egg',
      !!savedSprite && savedSprite.stage !== 'egg',
      savedSprite ? savedSprite.stage : 'missing');

    document.querySelector('[data-tab="nest"]').click();
    const card = await starterWaitFor(splashCard, 'starter step after reload');
    starterCheck('starter step is still Owned after reload', starterIsOwned(card), starterText(card.querySelector('.starter-state')));
    starterCheck('hatch count survives the reload',
      (Number(state.stats.hatches) || 0) === snapshot.hatches,
      `${snapshot.hatches} -> ${state.stats.hatches}`);

    /* Saves are not close-only: the normal debounce must write a rename too. */
    Actions.rename(snapshot.spriteId, 'Evening');
    await starterSleep(320);
    const savedName = () => {
      const saved = JSON.parse(localStorage.getItem('sprite-hollow.save.v2') || '{}');
      return (saved.sprites || []).find((entry) => entry.id === snapshot.spriteId)?.name || '';
    };
    starterCheck('the normal debounced save writes a rename without a close',
      savedName() === 'Evening',
      savedName() || 'missing');

    /* Mobile close is a visibility change, not an unload. Hide the page with a
       pending rename and the close-path writer must flush it. */
    Actions.rename(snapshot.spriteId, 'Nightlight');
    starterCancelPendingSave();
    const savedBeforeHide = savedName();
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
    await starterSleep(20);
    const savedAfterHide = savedName();
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
    starterCheck('hiding the page flushes a pending save',
      savedAfterHide === 'Nightlight' && savedBeforeHide !== 'Nightlight',
      `${savedBeforeHide || 'missing'} -> ${savedAfterHide || 'missing'}`);
  } catch (err) {
    starterCheck('starter persistence after reload completed', false, err && err.message ? err.message : String(err));
  }

  /* The cold gate is a separate concern from persistence, so run it even if
     a reload assertion above failed. */
  await runStarterEggColdHatchTest();
  return starterResult();
}

/* The disposable save carries one frozen starter-path egg so the cold-hatch
   gate runs through the real hatch modal, not only through Actions.warmEgg. */
async function runStarterEggColdHatchTest() {
  try {
    await starterWaitFor(() => document.querySelector('[data-tab="nest"]'), 'Nest for frozen egg');
    document.querySelector('[data-tab="nest"]').click();
    Actions.setIncubator('warm');
    App.openHatch(FROZEN_EGG_ID);

    const modal = await starterWaitFor(() => {
      const current = document.querySelector('.overlay.center .modal');
      return current && current.querySelector('[data-chill]') ? current : null;
    }, 'frozen starter cold note');
    const note = modal.querySelector('.hatch-cold');
    starterCheck('frozen starter egg shows the Chill Stone note',
      /Chill Stone/i.test(starterText(note)),
      starterText(note).replace(/\s+/g, ' '));

    const before = findSprite(FROZEN_EGG_ID).hatch;
    modal.querySelector('[data-warm]').click();
    await starterSleep(40);
    const blocked = findSprite(FROZEN_EGG_ID).hatch;
    starterCheck('warm taps do nothing before the Chill Stone',
      blocked === before,
      `${before} -> ${blocked}`);

    modal.querySelector('[data-chill]').click();
    const warmAfterSwitch = await starterWaitFor(
      () => activeIncubator().key === 'chill' && !modal.querySelector('.hatch-cold')
        ? modal.querySelector('[data-warm]') : null,
      'Chill Stone switch',
    );
    starterCheck('the Chill Stone switch changes the Nest and clears the note',
      activeIncubator().key === 'chill' && !modal.querySelector('.hatch-cold'),
      activeIncubator().name);

    warmAfterSwitch.click();
    const warmed = await starterWaitFor(() => {
      const hatch = findSprite(FROZEN_EGG_ID).hatch;
      return hatch > blocked ? hatch : 0;
    }, 'warming after the Chill Stone');
    starterCheck('the Chill Stone unblocks warming',
      warmed > blocked,
      `${blocked} -> ${warmed}`);
  } catch (err) {
    starterCheck('frozen starter egg case completed', false, err && err.message ? err.message : String(err));
  }

  return starterResult();
}
