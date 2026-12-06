/* Element Card Duel: the Play card opens a three-round card game, the hidden
   opponent reveals each round, and collecting the result pays pantry food. */

async function runCardDuelGameTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function waitFor(test, budget = 8000) {
    const deadline = Date.now() + budget;
    while (Date.now() < deadline) {
      if (test()) return true;
      await sleep(50);
    }
    return false;
  }

  try {
    check('the card duel is registered with the game catalog',
      typeof GAME_INFO !== 'undefined' && !!GAME_INFO.cardclash
      && GAME_INFO.cardclash.title === 'Element Card Duel',
      GAME_INFO && GAME_INFO.cardclash ? GAME_INFO.cardclash.title : 'missing');

    const readHand = [
      { element: 'ember', power: 5, used: false },
      { element: 'frost', power: 5, used: false },
      { element: 'tide', power: 5, used: false },
    ];
    const firstRead = cardDuelOpponentPick(readHand, ['ember']);
    check('the opponent answers the most recent element with its counter',
      readHand[firstRead]?.element === 'tide', readHand[firstRead]?.element || 'missing');
    const repeatedRead = cardDuelOpponentPick(readHand, ['ember', 'frost', 'ember']);
    check('the opponent counters the player’s repeated favourite',
      readHand[repeatedRead]?.element === 'tide', readHand[repeatedRead]?.element || 'missing');
    const sameElementHand = [
      { element: 'ember', power: 2, used: false },
      { element: 'ember', power: 7, used: false },
    ];
    const fallbackRead = cardDuelOpponentPick(sameElementHand, ['ember']);
    check('without a counter the opponent falls back to its strongest same element',
      fallbackRead === 1, String(fallbackRead));
    const guaranteedHands = Array.from({ length: 40 }, () => cardDuelDeck());
    check('every hand holds all three elements',
      guaranteedHands.every((hand) => new Set(hand.map((card) => card.element)).size === 3),
      guaranteedHands.map((hand) => hand.map((card) => card.element).join('/')).slice(0, 5).join(' | '));

    check('card hands are printed at the record class band',
      cardDuelBandPower(0) === 0 && cardDuelBandPower(11) === 22
        && cardDuelDeck(22).every((card) => card.power >= 23 && card.power <= 31),
      `band 11 offset ${cardDuelBandPower(11)}`);

    App.go('hollow');
    App.go('play');
    const cardReady = await waitFor(() => document.querySelector('[data-game="cardclash"]'));
    check('the Play screen shows the card duel card', cardReady);
    document.querySelector('[data-game="cardclash"]').click();
    const opened = await waitFor(() => document.querySelector('.card-duel'));
    check('the card duel opens in the game session', opened);
    check('the duel starts with five cards',
      document.querySelectorAll('[data-duel-card]').length === 5,
      String(document.querySelectorAll('[data-duel-card]').length));
    check('the duel starts at round one',
      /Round 1/.test(document.querySelector('[data-duel-round]')?.textContent || ''),
      document.querySelector('[data-duel-round]')?.textContent || 'missing');
    check('the hidden opponent starts face down',
      (document.querySelector('[data-duel-arena]')?.textContent || '').includes('Hidden'));
    check('the duel shows a three-round history rail',
      document.querySelectorAll('[data-duel-history] .duel-history-slot').length === 3,
      String(document.querySelectorAll('[data-duel-history] .duel-history-slot').length));

    const originalOpponentPick = cardDuelOpponentPick;
    let opponentReads = 0;
    cardDuelOpponentPick = (...args) => {
      opponentReads += 1;
      return originalOpponentPick(...args);
    };
    for (let round = 1; round <= 3; round += 1) {
      if (document.querySelector('.game-result')) break;
      const enabled = await waitFor(() => document.querySelectorAll('[data-duel-card]:not([disabled])').length > 0);
      check('round ' + round + ' offers a playable card', enabled);
      if (!enabled) break;
      document.querySelector('[data-duel-card]:not([disabled])').click();
      const revealed = await waitFor(() => !(document.querySelector('[data-duel-arena]')?.textContent || '').includes('Hidden'));
      check('round ' + round + ' reveals the opponent card', revealed,
        document.querySelector('[data-duel-arena]')?.textContent || 'missing');
      check('round ' + round + ' reports the elemental result',
        /You win|opponent takes|draw/i.test(document.querySelector('[data-duel-reveal]')?.textContent || ''),
        document.querySelector('[data-duel-reveal]')?.textContent || 'missing');
      if (round < 3) {
        await waitFor(() => document.querySelector('.game-result') || document.querySelectorAll('[data-duel-card]:not([disabled])').length > 0);
      }
    }

    cardDuelOpponentPick = originalOpponentPick;
    const resultReady = await waitFor(() => document.querySelector('.game-result'));
    check('the best-of-three card duel finishes', resultReady);
    check('the duel completes its timer bar',
      document.querySelector('[data-timerbar]')?.style.width === '100%',
      document.querySelector('[data-timerbar]')?.style.width || 'missing');
    check('the duel consults the opponent strategy every round',
      opponentReads >= 2, String(opponentReads));
    check('the duel explains what the opponent read',
      !!document.querySelector('.duel-read-note'),
      document.querySelector('.duel-read-note')?.textContent || 'missing explanation');
    check('the history rail records completed rounds',
      document.querySelectorAll('[data-duel-history] .duel-history-slot:not(.is-pending)').length >= 2,
      String(document.querySelectorAll('[data-duel-history] .duel-history-slot:not(.is-pending)').length));
    const resultText = document.querySelector('.game-result')?.textContent || '';
    check('the result reports how many counters the opponent played',
      /opponent played its counter in \d+ of \d+ rounds/i.test(resultText), resultText.slice(-160));
    check('the result is a normal game reward with pantry food',
      /Pantry Foods/.test(resultText), resultText.slice(-120));
    check('the result card names the record class band the duel was fought at',
      !!document.querySelector('.game-result [data-duel-class]')
        && /class/.test(document.querySelector('.game-result [data-duel-class]').textContent),
      document.querySelector('.game-result [data-duel-class]')?.textContent || 'missing');

    const foodsBefore = foodTotal();
    const gamesBefore = state.stats.games;
    const collect = document.querySelector('[data-collect]');
    check('the finished card duel has a collect button', !!collect);
    const originalFinishGame = Actions.finishGame;
    let finishArgs = null;
    let finishResult = null;
    Actions.finishGame = (options) => {
      finishArgs = options;
      finishResult = originalFinishGame.call(Actions, options);
      return finishResult;
    };
    collect?.click();
    await sleep(700);
    Actions.finishGame = originalFinishGame;
    check('collecting the card duel adds free pantry food', foodTotal() > foodsBefore,
      foodsBefore + ' -> ' + foodTotal());
    check('the card duel asks for a distinct food payout', finishArgs?.distinctFoods === true,
      finishArgs ? String(finishArgs.distinctFoods) : 'missing options');
    const paidFoods = Array.isArray(finishResult?.foods) ? finishResult.foods : [];
    check('the card duel pays different pantry food types',
      paidFoods.length >= 2 && new Set(paidFoods).size === paidFoods.length,
      paidFoods.join(', ') || 'missing payout');
    check('collecting the card duel completes a game session', state.stats.games === gamesBefore + 1,
      gamesBefore + ' -> ' + state.stats.games);
    check('the card duel record is stored',
      typeof GameScores !== 'undefined' && GameScores.best(state, 'cardclash') > 0,
      typeof GameScores !== 'undefined' ? GameScores.best(state, 'cardclash') : 'missing');
    check('the duel overlay closes after collecting', !document.querySelector('.card-duel'));

    let distinctRuns = 0;
    for (let i = 0; i < 25; i += 1) {
      const run = Actions.finishGame({ game: 'cardclash', score: 1, coins: 0, xp: 1, distinctFoods: true });
      const foods = Array.isArray(run.foods) ? run.foods : [];
      if (foods.length >= 2 && new Set(foods).size === foods.length) distinctRuns += 1;
    }
    check('the distinct payout holds across repeated card duel collects', distinctRuns === 25,
      `${distinctRuns}/25 runs had distinct foods`);

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    check('card duel game test ran', false, err && err.message ? err.message : String(err));
    return { pass: false, checks };
  }
}
