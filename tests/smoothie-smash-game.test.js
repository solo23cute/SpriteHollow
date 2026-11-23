/* Smoothie Smash: open the arcade game, jump on a real ingredient, serve all
   three recipe types, then confirm each made food reaches the pantry. */

async function runSmoothieSmashGameTest() {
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

  const api = () => window.__smoothieSmashTest;
  const expectedFoods = {
    tropical: ['mango', 'coconut'],
    coffee: ['espresso', 'horchata'],
    snack: ['starfruit', 'peach'],
  };
  const allRewards = ['mango', 'coconut', 'espresso', 'horchata', 'starfruit', 'peach'];

  try {
    check('Smoothie Smash is the smoothie arcade game',
      typeof GAME_INFO !== 'undefined' && GAME_INFO.smoothie
      && GAME_INFO.smoothie.title === 'Smoothie Smash',
      GAME_INFO && GAME_INFO.smoothie ? GAME_INFO.smoothie.title : 'missing');

    App.go('play');
    const cardReady = await waitFor(() => document.querySelector('[data-game="smoothie"]'));
    check('the Play screen shows the Smoothie Smash card', cardReady);
    document.querySelector('[data-game="smoothie"]')?.click();
    const opened = await waitFor(() => document.querySelector('.smash-wrap') && api());
    check('the smoothie kitchen opens with a player', opened);

    check('the kitchen has a recipe card, blender, fruit, and controls',
      !!document.querySelector('[data-smash-recipe-name]')
      && !!document.querySelector('[data-smash-cup-icon]')
      && !!document.querySelector('.smash-fruit')
      && !!document.querySelector('[data-smash-jump]'));

    const start = api()?.state();
    check('the first order starts with three ingredients', start?.ingredients.length === 3,
      start ? start.ingredients.join(', ') : 'missing');
    /* The first order is a fruit, coffee or snack blend, so compare the reward
       line against that recipe's own pantry entries instead of fruit names. */
    const rewardText = document.querySelector('[data-smash-reward]')?.textContent || 'missing';
    const firstRewardNames = (expectedFoods[start?.recipe] || [])
      .map((key) => (typeof FOODS !== 'undefined' && FOODS[key] ? FOODS[key].name : key))
      .filter(Boolean);
    check('the recipe names real pantry rewards',
      firstRewardNames.length > 0 && firstRewardNames.every((name) => rewardText.includes(name)
        || rewardText.includes(name.split(' ').pop())),
      `${start?.recipe || 'missing'} -> ${rewardText}`);
    check('the counter starts with fruit to stomp', (start?.fruits.length || 0) >= 4,
      String(start?.fruits.length));

    const beforeMove = api()?.state().player.x;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await sleep(220);
    document.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowRight', bubbles: true }));
    check('moving right moves the sprite', (api()?.state().player.x || 0) > beforeMove,
      `${beforeMove} -> ${api()?.state().player.x}`);

    const firstKey = api()?.state().ingredients.find((key) => !api()?.state().collected.includes(key));
    const stompX = api()?.state().player.x;
    const collectedBeforeStomp = api()?.state().collected.length || 0;
    const beforeJump = api()?.state().player.y;
    api()?.place(firstKey, stompX, 21);
    const stompJumped = api()?.jump();
    const inAir = await waitFor(() => (api()?.state().player.y || 0) > beforeJump + 2, 1000);
    check('jumping lifts the sprite off the counter', stompJumped && inAir,
      `${beforeJump} -> ${api()?.state().player.y}`);
    const stomped = await waitFor(() => (api()?.state().collected.length || 0) > collectedBeforeStomp, 2600);
    check('landing on an ingredient stomps it into the recipe', stomped,
      `${firstKey} · collected ${JSON.stringify(api()?.state().collected)}`);

    const firstRecipeKey = api()?.state().recipe;
    for (const key of api()?.state().ingredients || []) {
      if (!api()?.state().collected.includes(key)) api()?.collect(key);
    }
    const firstServed = await waitFor(() => (api()?.state().served || 0) >= 1, 3500);
    check('a full recipe blends and is served', firstServed, String(api()?.state().served));
    check('the first served recipe has its expected foods',
      (expectedFoods[firstRecipeKey] || []).every((key) => (api()?.state().rewards || []).includes(key)),
      `${firstRecipeKey} -> ${JSON.stringify(api()?.state().rewards)}`);

    for (let order = 2; order <= 3; order += 1) {
      await waitFor(() => api()?.state().phase === 'play' && api()?.state().order === order, 3500);
      const ingredients = api()?.state().ingredients || [];
      ingredients.forEach((key) => api()?.collect(key));
      const served = await waitFor(() => (api()?.state().served || 0) >= order, 3500);
      check(`order ${order} can be served`, served, `served ${api()?.state().served}`);
    }

    check('all three recipe types award their foods',
      allRewards.every((key) => (api()?.state().rewards || []).includes(key)),
      JSON.stringify(api()?.state().rewards));

    const resultReady = await waitFor(() => document.querySelector('.game-result'), 4000);
    check('finishing three orders opens the result card', resultReady);
    const resultText = document.querySelector('.game-result')?.textContent || '';
    check('the result names the served recipe foods',
      /Mango Slice/i.test(resultText) && /Moon Espresso/i.test(resultText) && /Star Fruit/i.test(resultText),
      resultText.slice(-180));
    check('the result keeps the generic pantry and snack rewards',
      /Pantry Food/i.test(resultText) && /Snack Gift/i.test(resultText),
      resultText.slice(-180));

    const beforeFoods = {};
    allRewards.forEach((key) => { beforeFoods[key] = foodCount(key); });
    const gamesBefore = state.stats.games || 0;
    document.querySelector('[data-collect]')?.click();
    await sleep(700);

    check('collecting adds every recipe food to the pantry',
      allRewards.every((key) => foodCount(key) > beforeFoods[key]),
      allRewards.map((key) => `${key}: ${beforeFoods[key]} -> ${foodCount(key)}`).join(', '));
    check('collecting counts as a completed game', (state.stats.games || 0) === gamesBefore + 1,
      `${gamesBefore} -> ${state.stats.games}`);
    check('the Smoothie Smash best score is recorded',
      typeof GameScores !== 'undefined' && GameScores.best(state, 'smoothie') > 0,
      typeof GameScores !== 'undefined' ? GameScores.best(state, 'smoothie') : 'missing');
    check('the smoothie debug hook is removed when the game closes', !window.__smoothieSmashTest);

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    check('smoothie smash game test ran', false, err && err.message ? err.message : String(err));
    return { pass: false, checks };
  }
}
