/* Slam Dunk: open the basketball sport, leap, slam at the rim, confirm the
   ball goes through for points, confirm an early slam misses, and collect the
   finished run's sport rewards. */

async function runSlamDunkGameTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function waitFor(test, budget = 9000) {
    const deadline = Date.now() + budget;
    while (Date.now() < deadline) {
      if (test()) return true;
      await sleep(40);
    }
    return false;
  }

  const api = () => window.__slamTest;

  try {
    check('the basketball sport is registered as Slam Dunk',
      typeof GAME_INFO !== 'undefined' && !!GAME_INFO.hoop
      && GAME_INFO.hoop.title === 'Slam Dunk',
      GAME_INFO && GAME_INFO.hoop ? GAME_INFO.hoop.title : 'missing');

    App.go('hollow');
    App.go('play');
    const cardReady = await waitFor(() => document.querySelector('[data-game="hoop"]'));
    check('the Play screen shows the basketball card', cardReady);
    document.querySelector('[data-game="hoop"]')?.click();
    const opened = await waitFor(() => document.querySelector('.slam-wrap') && api());
    check('the Slam Dunk court opens in the sports session', opened);
    check('the court has a player, ball, rim, and net',
      !!document.querySelector('[data-slam-player]')
      && !!document.querySelector('[data-slam-ball]')
      && !!document.querySelector('[data-slam-rim]')
      && !!document.querySelector('[data-slam-net]'));
    check('the scoreboard starts at zero',
      document.querySelector('[data-slam-score]')?.textContent === '0'
      && document.querySelector('[data-slam-attempt]')?.textContent === '0 / 8');

    document.querySelector('[data-slam-jump]')?.click();
    const flightReady = await waitFor(() => api()?.state().phase === 'flight' && api()?.state().flight > 0.84);
    check('jumping starts the leap to the rim', flightReady, api()?.state().phase + ' @ ' + api()?.state().flight);
    const flightState = api()?.state();
    check('the ball rises toward the hoop', flightState?.ball.x > 30 && flightState?.ball.y > 20,
      flightState ? `${flightState.ball.x.toFixed(1)}, ${flightState.ball.y.toFixed(1)}` : 'missing');
    document.querySelector('[data-slam-slam]')?.click();
    const slammed = await waitFor(() => api()?.state().phase === 'slam', 800);
    check('a well-timed slam puts the ball through the hoop', slammed, api()?.state().phase);
    check('the slam awards 2 or 3 points', (api()?.state().score || 0) >= 2 && (api()?.state().score || 0) <= 3,
      String(api()?.state().score));
    check('the slam counts as a made dunk', api()?.state().made === 1, String(api()?.state().made));
    check('the ball finishes inside the rim area',
      Math.abs((api()?.state().ball.x || 0) - (api()?.state().rim.x || 0)) < 5
      && Math.abs((api()?.state().ball.y || 0) - (api()?.state().rim.y || 0)) < 12,
      JSON.stringify(api()?.state().ball) + ' rim ' + JSON.stringify(api()?.state().rim));

    await waitFor(() => api()?.state().phase === 'idle', 3000);
    const scoreAfterMake = api()?.state().score || 0;
    document.querySelector('[data-slam-jump]')?.click();
    await sleep(35);
    document.querySelector('[data-slam-slam]')?.click();
    const missed = await waitFor(() => api()?.state().phase === 'miss', 800);
    check('an early slam misses the hoop', missed, api()?.state().phase);
    check('a miss does not add points', api()?.state().score === scoreAfterMake,
      `${scoreAfterMake} -> ${api()?.state().score}`);

    await waitFor(() => api()?.state().phase === 'idle', 3000);
    api()?.finish();
    const resultReady = await waitFor(() => document.querySelector('.game-result'), 3000);
    check('finishing the basketball run shows the sport result', resultReady);
    check('the result reports a slam dunk score',
      /dunk/i.test(document.querySelector('.game-result')?.textContent || ''),
      document.querySelector('.game-result')?.textContent?.slice(-120) || 'missing');
    check('the result includes pantry food',
      /Pantry food|pantry food/i.test(document.querySelector('.game-result')?.textContent || ''),
      document.querySelector('.game-result')?.textContent?.slice(-120) || 'missing');

    const foodsBefore = foodTotal();
    const sportsBefore = state.stats.sports || 0;
    document.querySelector('[data-collect]')?.click();
    await sleep(700);
    check('collecting the slam dunk adds pantry food', foodTotal() > foodsBefore, foodsBefore + ' -> ' + foodTotal());
    check('collecting the slam dunk completes a sports session', (state.stats.sports || 0) === sportsBefore + 1,
      sportsBefore + ' -> ' + state.stats.sports);
    check('the basketball best score is recorded',
      typeof GameScores !== 'undefined' && GameScores.best(state, 'hoop') > 0,
      typeof GameScores !== 'undefined' ? GameScores.best(state, 'hoop') : 'missing');
    check('the slam debug hook is removed when the game closes', !window.__slamTest);

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    check('slam dunk game test ran', false, err && err.message ? err.message : String(err));
    return { pass: false, checks };
  }
}
