/* Flappy Pet + full-board layout regression.

   Flappy's scoring used to depend on the bird happening to be inside a pipe's
   top percentage during one narrow x window, and a collision subtracted a
   point instead of costing a life. The deterministic test hooks pause the
   loop, place a gate, and step time so the score and life rules are exact.

   The layout half opens the games that used a fixed 240-270px stage inside the
   now full-screen game board and proves the stage fills it. */

async function runFlappyPetTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (test, label, timeout = 6000) => {
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
      try {
        if (test()) return true;
      } catch (error) { /* keep polling while a screen mounts */ }
      await sleep(40);
    }
    throw new Error(`timed out waiting for ${label}`);
  };
  const closeGame = async () => {
    document.querySelector('.game-overlay [data-quit]')?.click();
    await waitFor(() => !document.querySelector('.game-overlay'), 'the game to close');
  };
  const openFromPlay = async (kind) => {
    App.go('play');
    await waitFor(() => document.querySelector(`[data-game="${kind}"]`), `${kind} on the Play screen`);
    document.querySelector(`[data-game="${kind}"]`).click();
    await waitFor(() => document.querySelector('.game-overlay [data-board] [data-flappy-lives], .game-overlay [data-board] > *'),
      `${kind} to open`);
    return document.querySelector('.game-overlay');
  };

  try {
    App.go('play');
    const flappyCard = await waitFor(() => document.querySelector('[data-game="flappypet"]'), 'the Flappy Pet card');
    add('the Play screen lists Flappy Pet', flappyCard && GAME_INFO.flappypet.title === 'Flappy Pet');
    document.querySelector('[data-game="flappypet"]').click();
    await waitFor(() => document.querySelector('.flappy-stage') && window.__flappyTest, 'the Flappy stage');
    const stage = document.querySelector('.flappy-stage');
    const board = document.querySelector('.game-board');
    const br = board.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    add('Flappy Pet opens with a full-height stage',
      sr.height >= br.height - 2 && Math.abs(sr.top - br.top) <= 2,
      `board ${Math.round(br.height)} · stage ${Math.round(sr.height)}`);

    const mini = document.querySelector('.game-pet-mini');
    const mr = mini.getBoundingClientRect();
    add('the decorative pet sits in the board corner, not in the stage flow',
      mr.left > br.left + br.width * 0.5 && mr.bottom > br.bottom - 8,
      `board ${Math.round(br.x)},${Math.round(br.y)} ${Math.round(br.width)}×${Math.round(br.height)} · pet ${Math.round(mr.left)},${Math.round(mr.top)}`);

    const api = window.__flappyTest;
    api.pause();
    api.setBird(42);
    api.spawn(30, 30, 30);
    api.step(0.9);
    let state = api.state();
    add('flying through a gate scores a point', state.score === 1,
      `score ${state.score} · pipes ${JSON.stringify(state.pipes)}`);
    add('the scoreboard shows the gate point', document.querySelector('[data-score]')?.textContent === '1',
      document.querySelector('[data-score]')?.textContent || 'missing');

    const scoreBeforeHit = state.score;
    const livesBeforeHit = state.lives;
    api.setBird(42);
    api.spawn(30, 5, 15);
    api.step(0.1);
    state = api.state();
    add('hitting a gate costs a life and keeps the score',
      state.lives === livesBeforeHit - 1 && state.score === scoreBeforeHit,
      `lives ${livesBeforeHit} → ${state.lives} · score ${scoreBeforeHit} → ${state.score}`);

    api.setBird(42);
    api.spawn(30, 5, 15);
    api.step(0.1);
    api.setBird(42);
    api.spawn(30, 5, 15);
    api.step(0.1);
    const resultReady = await waitFor(() => document.querySelector('.game-result'), 'the Flappy result', 2000);
    add('three hits end the run and show the result',
      resultReady && /Flappy|flying|cloud/i.test(document.querySelector('.game-result')?.textContent || ''),
      document.querySelector('.game-result')?.textContent?.slice(-120) || 'missing');
    add('the result keeps the points already scored',
      state.score === 1 && document.querySelector('.game-result')?.textContent?.includes('1'),
      `score ${state.score}`);
    await closeGame();

    const fullBleed = ['cookierun', 'sausagerun', 'galaxia', 'dancingroad', 'templeescape', 'eightballpool', 'slingshot', 'snakeslither', 'plantdefense', 'magictiles', 'rollingball', 'starlane', 'portalmatch', 'weapontrial', 'eggmatch', 'shellshine', 'emberrush', 'hotelrush', 'pulse', 'copycat', 'petslice'];
    const short = [];
    for (const kind of fullBleed) {
      try {
        const overlay = await openFromPlay(kind);
        const b = overlay.querySelector('.game-board').getBoundingClientRect();
        const s = overlay.querySelector('.game-board')?.firstElementChild?.getBoundingClientRect();
        if (!s || s.height < b.height - 28 || s.top - b.top > 12) {
          short.push(`${kind} ${Math.round(s ? s.height : 0)}/${Math.round(b.height)}`);
        }
        await closeGame();
      } catch (error) {
        short.push(`${kind}: ${error.message}`);
        document.querySelector('.game-overlay [data-quit]')?.click();
        await sleep(100);
      }
    }
    add('every full-bleed mini-game stage fills the board', short.length === 0, short.join(' · ') || `${fullBleed.length} stages`);
  } catch (error) {
    add('the Flappy Pet checks run', false, error && error.stack ? error.stack : String(error));
  }

  return { pass: checks.length >= 7 && checks.every((check) => check.ok), checks };
}
