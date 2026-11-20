/* Ember & Tide Temple: launch, character switching, movement input, matching
   hazards, the pressure-plate gate, three room transitions, and the pantry
   reward when the finished run is collected. */

async function runElementalTempleGameTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function waitFor(test, budget = 9000) {
    const deadline = Date.now() + budget;
    while (Date.now() < deadline) {
      if (test()) return true;
      await sleep(50);
    }
    return false;
  }

  const api = () => window.__templeTest;
  const press = (key, code = key) => window.dispatchEvent(new KeyboardEvent('keydown', { key, code, bubbles: true }));
  const release = (key, code = key) => window.dispatchEvent(new KeyboardEvent('keyup', { key, code, bubbles: true }));

  try {
    check('the temple game is registered with the game catalog',
      typeof GAME_INFO !== 'undefined' && !!GAME_INFO.temple
      && GAME_INFO.temple.title === 'Ember & Tide Temple',
      GAME_INFO && GAME_INFO.temple ? GAME_INFO.temple.title : 'missing');

    App.go('hollow');
    App.go('play');
    const cardReady = await waitFor(() => document.querySelector('[data-game="temple"]'));
    check('the Play screen shows the temple game card', cardReady);
    document.querySelector('[data-game="temple"]').click();
    const opened = await waitFor(() => document.querySelector('.temple-wrap') && api());
    check('the temple game opens in the game session', opened);
    check('the temple canvas has a drawing surface',
      !!document.querySelector('[data-temple-canvas]') && document.querySelector('[data-temple-canvas]').width > 0);
    check('the first room starts with both characters',
      !!api()?.state().characters.ember && !!api()?.state().characters.tide);

    press('q', 'KeyQ');
    await sleep(120);
    check('keyboard switch changes the active character', api()?.state().active === 'tide', api()?.state().active);
    release('q', 'KeyQ');

    press('q', 'KeyQ');
    await sleep(80);
    const before = api()?.state().characters.ember.x || 0;
    press('ArrowRight', 'ArrowRight');
    await sleep(260);
    release('ArrowRight', 'ArrowRight');
    const after = api()?.state().characters.ember.x || 0;
    check('held movement keys move the active character', after > before + 0.15, before.toFixed(2) + ' -> ' + after.toFixed(2));

    await sleep(250);
    const yBefore = api()?.state().characters.ember.y || 0;
    press(' ', 'Space');
    await sleep(160);
    release(' ', 'Space');
    const yAfter = api()?.state().characters.ember.y || 0;
    check('jump lifts the active character off the floor', yAfter < yBefore - 0.1, yBefore.toFixed(2) + ' -> ' + yAfter.toFixed(2));

    const fallsBefore = api()?.state().falls || 0;
    api()?.place('tide', 6, 7);
    await sleep(260);
    check('a sprite touching the wrong element is reset', (api()?.state().falls || 0) === fallsBefore + 1,
      fallsBefore + ' -> ' + api()?.state().falls);

    const gemsBefore = api()?.state().gems || 0;
    api()?.place('ember', 4, 4);
    await sleep(260);
    check('a matching elemental gem is collected', (api()?.state().gems || 0) === gemsBefore + 1,
      gemsBefore + ' -> ' + api()?.state().gems);

    api()?.place('ember', 9, 7);
    api()?.place('tide', 1, 7);
    await waitFor(() => api()?.state().level === 2, 3000);
    check('both matching doors clear the first room and load the next', api()?.state().level === 2, api()?.state().level);

    check('the second room starts with a sealed gate', api()?.state().gateOpen === false);
    api()?.place('ember', 3, 7);
    await sleep(260);
    check('the pressure plate opens the sealed gate', api()?.state().gateOpen === true);

    api()?.place('ember', 9, 7);
    api()?.place('tide', 1, 7);
    await waitFor(() => api()?.state().level === 3, 3000);
    check('the second room advances to the third', api()?.state().level === 3, api()?.state().level);

    api()?.place('ember', 3, 7);
    await sleep(220);
    check('the third room gate can be opened', api()?.state().gateOpen === true);
    api()?.place('ember', 10, 7);
    api()?.place('tide', 1, 7);
    const resultReady = await waitFor(() => document.querySelector('.game-result'), 4000);
    check('all three rooms finish the temple run', resultReady);
    check('the temple result shows the normal pantry reward',
      /Pantry Foods/.test(document.querySelector('.game-result')?.textContent || ''),
      document.querySelector('.game-result')?.textContent?.slice(-100) || 'missing');

    const foodsBefore = foodTotal();
    const gamesBefore = state.stats.games;
    document.querySelector('[data-collect]')?.click();
    await sleep(700);
    check('collecting the temple run adds free pantry food', foodTotal() > foodsBefore, foodsBefore + ' -> ' + foodTotal());
    check('collecting the temple run completes a game session', state.stats.games === gamesBefore + 1,
      gamesBefore + ' -> ' + state.stats.games);
    check('the temple score is recorded', typeof GameScores !== 'undefined' && GameScores.best(state, 'temple') > 0,
      typeof GameScores !== 'undefined' ? GameScores.best(state, 'temple') : 'missing');
    check('the temple debug hook is removed when the game closes', !window.__templeTest);

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    check('temple game test ran', false, err && err.message ? err.message : String(err));
    return { pass: false, checks };
  }
}
