/* Runs inside the real game frame. Keeper XP is account progression, so every
   activity that pays sprite XP has to move it too: mini-games, trails, sports,
   hotel and grooming games, pass tiers, fetch, and ordinary care. Tasks already
   paid a fixed Keeper reward, so their sprite XP must not be counted twice. */

async function runKeeperActivityXpTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const total = () => keeperProgress().totalXp;

  try {
    ensureDaily();
    const main = findSprite('keeper-main');
    const mate = findSprite('keeper-mate');
    if (!main || !mate) throw new Error('Keeper XP test sprites were not loaded');
    state.activeId = main.id;

    const task = state.daily.tasks[0];
    state.daily.counters[task.stat] = task.goal;
    const taskBefore = total();
    const taskResult = Actions.claimTask(task.id, 'daily');
    check('a task keeps its explicit Keeper reward without a second conversion',
      taskResult.ok && total() - taskBefore === 25,
      taskResult.ok ? `+${total() - taskBefore} Keeper XP` : taskResult.reason);

    let before = total();
    const game = Actions.finishGame({ game: 'catch', score: 20, coins: 0, xp: 10, joy: 4 });
    check('mini-games pay Keeper XP', !!game && total() > before,
      `${before} -> ${total()}`);

    before = total();
    const walk = Actions.finishWalk({ route: 'walk', score: 20, distance: 120, xp: 40 });
    check('walks pay Keeper XP', walk.ok && total() > before,
      walk.ok ? `${before} -> ${total()}` : walk.reason);

    before = total();
    const sport = Actions.finishSport({ game: 'hoop', score: 20, xp: 40 });
    check('sports pay Keeper XP', sport.ok && total() > before,
      sport.ok ? `${before} -> ${total()}` : sport.reason);

    before = total();
    const hotel = Actions.finishHotelService({ score: 30, served: 3, perfect: 2, dishes: [] });
    check('hotel service pays Keeper XP', hotel.ok && total() > before,
      hotel.ok ? `${before} -> ${total()}` : hotel.reason);

    before = total();
    const groom = Actions.finishGroomGame({ score: 24, hair: 6, teeth: 6, perfect: 12 });
    check('grooming games pay Keeper XP', groom.ok && total() > before,
      groom.ok ? `${before} -> ${total()}` : groom.reason);

    before = total();
    const pass = Actions.claimPassTier({ xp: 10 });
    check('pass tiers pay Keeper XP', !!pass && total() > before,
      `${before} -> ${total()}`);

    before = total();
    const fetch = Actions.playCatch(main.id, 'throw', 5);
    check('fetch games pay Keeper XP', fetch.ok && total() > before,
      fetch.ok ? `${before} -> ${total()}` : fetch.reason);

    before = total();
    const pet = Actions.pet(main.id);
    check('ordinary care pays Keeper XP', pet.ok && total() > before,
      pet.ok ? `${before} -> ${total()}` : pet.reason);

    /* Keeper is an account level, not a second pet level: its rewards have to
       reach the active sprite and the wallet without becoming another grind. */
    const keeper = keeperState();
    const savedKeeper = { level: keeper.level, xp: keeper.xp, totalXp: keeper.totalXp };
    const savedMain = { level: main.level, xp: main.xp };
    try {
      keeper.level = 1;
      main.level = 1;
      main.xp = 0;
      addXpRaw(main, 1, { keeper: false, source: 'test' });
      const lowXp = main.xp;
      keeper.level = 201;
      main.level = 1;
      main.xp = 0;
      addXpRaw(main, 1, { keeper: false, source: 'test' });
      const highXp = main.xp;
      check('Keeper level raises sprite XP', highXp > lowXp,
        `level 1: ${lowXp} XP · level 201: ${highXp} XP`);

      keeper.level = 1;
      const lowCoins = keeperCoinReward(100);
      keeper.level = 201;
      const highCoins = keeperCoinReward(100);
      check('Keeper level raises activity coins', highCoins > lowCoins,
        `level 1: ${lowCoins} coins · level 201: ${highCoins} coins`);
      const bonus = keeperProgress().bonus;
      check('Keeper progress reports both earning bonuses',
        bonus.xp > 0 && bonus.coins > 0 && bonus.xp > bonus.coins,
        JSON.stringify(bonus));
    } finally {
      keeper.level = savedKeeper.level;
      keeper.xp = savedKeeper.xp;
      keeper.totalXp = savedKeeper.totalXp;
      main.level = savedMain.level;
      main.xp = savedMain.xp;
    }
  } catch (err) {
    check('Keeper activity XP regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
