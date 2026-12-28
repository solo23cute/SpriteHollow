/* Coin bank regression: delete the save file or start over, keep the wallet.

   Boots the real game with a seeded Hollow, lets the bank mirror its wallet,
   then simulates a closed app and removes every save key except the wallet
   record. A second, fresh boot must open a new Hollow with no sprites or
   progress — and exactly the coins that were banked, not the 215 starter
   balance and not a rounded or clamped value. The same guarantee is then
   checked through the in-app Start over path, which replaces the save and
   reloads the frame. */

const COIN_BANK_KEY = 'sprite-hollow.coin-bank.v1';
const COIN_BANK_SAVE_KEY = 'sprite-hollow.save.v2';
const COIN_BANK_SEEDED = 1234;

const coinBankSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function coinBankRead() {
  try {
    const parsed = JSON.parse(localStorage.getItem(COIN_BANK_KEY) || '{}');
    return Math.max(0, Math.floor(Number(parsed && parsed.coins) || 0));
  } catch { return 0; }
}

function coinBankSeedSave() {
  return {
    v: 2,
    started: true,
    coins: COIN_BANK_SEEDED,
    sprites: [{ id: 'coinbank-sprite', element: 'bloom', stage: 'adult', level: 20, bond: 60 }],
    activeId: 'coinbank-sprite',
    theme: { scene: 'grove' },
  };
}

function coinBankFrame() {
  const frame = document.createElement('iframe');
  frame.title = 'Sprite Hollow coin bank regression';
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = 'position:fixed;width:420px;height:900px;left:-10000px;top:0;border:0';
  document.body.appendChild(frame);
  frame.src = 'index.html';
  return frame;
}

/* Wait past the boot loading screen, which clears #app when it finishes. */
async function coinBankBoot(frame) {
  /* A cold boot can pass 24s under a loaded CI browser. Keep the check
     bounded, but do not call a slow boot a failed wallet restore. */
  const until = Date.now() + 45000;
  while (Date.now() < until) {
    try {
      const doc = frame.contentDocument;
      const shellMounted = doc.getElementById('app')?.children.length > 0;
      const title = doc.querySelector('.boot-screen.sh-title');
      const titleMounted = !!title && title.classList.contains('is-ready');
      /* A first-run Hollow stays on the title screen, which is itself a
         .boot-screen; only an unfinished loading card should fail the boot. */
      const bootDone = !doc.querySelector('.boot-screen') || titleMounted;
      if (doc.readyState === 'complete'
        && frame.contentWindow.eval('typeof state !== "undefined" && typeof App !== "undefined"')
        && bootDone && (shellMounted || titleMounted)) {
        return true;
      }
    } catch (err) { /* the frame is still loading */ }
    await coinBankSleep(80);
  }
  return false;
}

/* Actions.reset writes the fresh save and reloads the frame. Wait for the old
   document to disappear, then for the new one to finish booting. */
async function coinBankBootAfterReset(frame, previousTimeOrigin) {
  const until = Date.now() + 45000;
  while (Date.now() < until) {
    try {
      const currentTimeOrigin = frame.contentWindow.performance.timeOrigin;
      if (Number.isFinite(currentTimeOrigin) && currentTimeOrigin > previousTimeOrigin
        && await coinBankBoot(frame)) return true;
    } catch (err) { /* the frame is navigating */ }
    await coinBankSleep(100);
  }
  return false;
}

async function runCoinBankTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const result = () => ({ pass: checks.length > 0 && checks.every((entry) => entry.ok), checks });

  try {
    localStorage.clear();
    localStorage.setItem(COIN_BANK_SAVE_KEY, JSON.stringify(coinBankSeedSave()));

    const first = coinBankFrame();
    const booted = await coinBankBoot(first);
    check('the game boots with a seeded save', booted);
    if (!booted) return result();
    const w = first.contentWindow;

    check('the seeded wallet loads', w.eval('state.coins') === COIN_BANK_SEEDED, w.eval('state.coins'));
    check('the bank mirrors the wallet', coinBankRead() === COIN_BANK_SEEDED, localStorage.getItem(COIN_BANK_KEY));
    check('the bank lives outside the save', localStorage.getItem(COIN_BANK_KEY) !== null
      && localStorage.getItem(COIN_BANK_KEY).indexOf('coins') >= 0);

    /* A real deletion happens with the app closed. Lock saves in the live frame
       first so a pagehide/beforeunload write cannot put the Hollow back. */
    w.eval('lockSaves()');
    Object.keys(localStorage).forEach((key) => {
      if (key.indexOf('sprite-hollow.') === 0 && key !== COIN_BANK_KEY) localStorage.removeItem(key);
    });
    /* The rolling copies now live in IndexedDB. Deleting the save with the app
       closed must delete those too, or their presence is a recovery, not a
       first run. */
    await w.SaveArchive.clear();
    check('every save key except the bank is gone',
      localStorage.getItem(COIN_BANK_SAVE_KEY) === null && coinBankRead() === COIN_BANK_SEEDED,
      localStorage.getItem(COIN_BANK_SAVE_KEY));

    const second = coinBankFrame();
    const rebooted = await coinBankBoot(second);
    check('a fresh Hollow boots after the save is deleted', rebooted,
      rebooted ? '' : (second.contentDocument?.body?.innerText || 'no document').slice(0, 240));
    if (!rebooted) return result();
    const w2 = second.contentWindow;

    check('sprites and progress are wiped',
      w2.eval('state.sprites.length') === 0 && w2.eval('state.started') === false,
      w2.eval('JSON.stringify({ sprites: state.sprites.length, started: state.started })'));
    check('coins survive the deleted save exactly',
      w2.eval('state.coins') === COIN_BANK_SEEDED,
      `${COIN_BANK_SEEDED} -> ${w2.eval('state.coins')}`);
    check('the bank still holds the kept coins', coinBankRead() === COIN_BANK_SEEDED, coinBankRead());
    /* The first save is scheduled shortly after the shell mounts. Give that
       write its window instead of racing it on a slow machine. */
    for (let attempt = 0; attempt < 40 && !localStorage.getItem(COIN_BANK_SAVE_KEY); attempt += 1) {
      await coinBankSleep(100);
    }
    const freshSaveRaw = localStorage.getItem(COIN_BANK_SAVE_KEY);
    const freshSaved = JSON.parse(freshSaveRaw || '{}');
    check('the fresh save stores the kept coins', freshSaved.coins === COIN_BANK_SEEDED,
      freshSaveRaw ? freshSaved.coins : 'save key missing');

    /* The in-app Start over path must bank the wallet too. Give it a seeded
       Hollow in its own frame so this is independent of the delete path. */
    w2.eval('lockSaves()');
    localStorage.setItem(COIN_BANK_SAVE_KEY, JSON.stringify(coinBankSeedSave()));
    const third = coinBankFrame();
    const resetReady = await coinBankBoot(third);
    check('a seeded Hollow boots before Start over', resetReady);
    if (resetReady) {
      const w3 = third.contentWindow;
      check('the Start over Hollow loads its save',
        w3.eval('state.coins') === COIN_BANK_SEEDED && w3.eval('state.sprites.length') === 1,
        w3.eval('JSON.stringify({ coins: state.coins, sprites: state.sprites.length })'));
      const previousTimeOrigin = third.contentWindow.performance.timeOrigin;
      try { w3.eval('Actions.reset()'); } catch (err) { /* the reload tears down the context */ }
      const resetBooted = await coinBankBootAfterReset(third, previousTimeOrigin);
      check('Start over boots a new Hollow', resetBooted);
      if (resetBooted) {
        const w4 = third.contentWindow;
        check('Start over reloaded the app', w4.eval('typeof window.__coinBankResetMarker') === 'undefined');
        check('Start over wiped the old Hollow',
          w4.eval('state.sprites.length') === 0 && w4.eval('state.started') === false,
          w4.eval('JSON.stringify({ sprites: state.sprites.length, started: state.started })'));
        check('coins survive Start over exactly',
          w4.eval('state.coins') === COIN_BANK_SEEDED,
          `${COIN_BANK_SEEDED} -> ${w4.eval('state.coins')}`);
        check('the bank still holds the reset coins', coinBankRead() === COIN_BANK_SEEDED, coinBankRead());
        const resetSaved = JSON.parse(localStorage.getItem(COIN_BANK_SAVE_KEY) || '{}');
        check('the reset save stores the kept coins', resetSaved.coins === COIN_BANK_SEEDED, resetSaved.coins);
      }
    }
  } catch (err) {
    check('coin bank regression completed', false, err && err.message ? err.message : String(err));
  }

  return result();
}
