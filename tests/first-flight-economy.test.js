/* Runs inside the real game frame after boot. Covers the Phase 0 economy:
   the 200-coin game cap, the 215-coin start, bath pacing, and whether level 3
   is reachable through normal taps rather than one action. */

async function runFirstFlightEconomyTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    const rules = FIRST_FLIGHT_RULES;
    check('phase 0 constants are present',
      rules.STARTING_COINS === 215 && rules.GAME_COIN_CAP === 200
        && rules.BATH_COOLDOWN_MS === 20000 && rules.BATH_XP === 8,
      `${rules.STARTING_COINS} start · ${rules.GAME_COIN_CAP} cap`);
    check('a fresh save starts with 215 coins',
      freshState().coins === 215,
      String(freshState().coins));

    /* Game payouts: the old flat 5,000 is gone and the total payout, including
       rarity/effects, cannot exceed the Phase 0 cap. */
    const basePayout = gameCoinBase(0);
    const cappedPayout = gameCoinBase(9999);
    check('game base starts near the First Flight reward instead of 5,000',
      basePayout === rules.GAME_COIN_BASE && basePayout < 5000,
      `${basePayout} base coins`);
    check('game base and total payout are capped at 200',
      cappedPayout === rules.GAME_COIN_CAP
        && gameCoinPayout(9999).payout === rules.GAME_COIN_CAP,
      `${basePayout} -> ${cappedPayout} · ${gameCoinPayout(9999).payout} total`);

    /* Start from a zero balance so the startGame floor is the thing being
       measured, then use the seeded adult for the walk and care checks. */
    state.coins = 0;
    Actions.startGame('bloom', 'puff');
    check('startGame raises a fresh wallet to 215',
      state.coins === 215,
      `${state.coins} coins`);

    const sprite = findSprite('economy-pip');
    if (!sprite) throw new Error('economy test sprite was not loaded');

    const walk = Actions.finishWalk({ route: 'walk', score: 20, distance: 120 });
    check('one Hollow Stroll pays about 200 coins',
      walk.ok && walk.coins >= 150 && walk.coins <= 250,
      `${walk.coins} coins`);
    check('walk payout respects the total cap',
      walk.coins <= rules.GAME_COIN_CAP,
      `${walk.coins} / ${rules.GAME_COIN_CAP}`);

    const start = {
      level: sprite.level,
      xp: sprite.xp,
      coins: state.coins,
      baths: state.stats.baths,
    };

    sprite.level = 1;
    sprite.xp = 0;
    sprite.lastBath = 0;
    const first = Actions.bathe(sprite.id);
    const afterFirst = {
      level: sprite.level,
      xp: sprite.xp,
      coins: state.coins,
      baths: state.stats.baths,
    };
    /* A level-up pays 12 coins on top of the bath's own 3. That is earned by
       the bath's XP, not a second bath reward, so the exact ledger is bath
       coins plus one level-up grant per level crossed. */
    const bathLevelCoins = 12 * Math.max(0, afterFirst.level - 1);
    check('first bath still grants XP and counts',
      first.ok && !first.cooled
        && (afterFirst.level > 1 || afterFirst.xp > 0)
        && afterFirst.coins === start.coins + rules.BATH_COINS + bathLevelCoins
        && afterFirst.baths === start.baths + 1,
      `${first.xp} XP · coins ${start.coins}->${afterFirst.coins} (action ${first.coins}, level coins ${bathLevelCoins}) · baths ${start.baths}->${afterFirst.baths} · ok ${first.ok} cooled ${first.cooled}`);
    check('one bath is not enough for level 3',
      sprite.level < 3,
      `level ${sprite.level}`);

    const second = Actions.bathe(sprite.id);
    check('a second bath is cooled down',
      second.ok && second.cooled === true && second.cooldown > 0,
      `${second.cooldown} ms remaining`);
    check('the cooldown blocks XP, coins, and bath count',
      sprite.level === afterFirst.level
        && sprite.xp === afterFirst.xp
        && state.coins === afterFirst.coins
        && state.stats.baths === afterFirst.baths,
      `${state.stats.baths} baths`);

    sprite.lastBath = Date.now() - BATH_COOLDOWN_MS - 100;
    const third = Actions.bathe(sprite.id);
    check('bathing resumes after the cooldown',
      third.ok && !third.cooled && state.stats.baths === start.baths + 2,
      `${state.stats.baths} baths`);

    /* A bath is a care action, not only a meter refill: it has to reach the
       codex's care loop, which is what the detail card reads. */
    check('a bath lands in the care loop',
      Array.isArray(sprite.careLog) && sprite.careLog.some((row) => row.key === 'wash')
        && Number(sprite.careStreak) >= 1
        && Number.isFinite(sprite.careScore) && Number.isFinite(sprite.careAura)
        && typeof careStateFor === 'function' && sprite.careState === careStateFor(sprite).key,
      `${sprite.careLog ? sprite.careLog.length : 0} logged · streak ${sprite.careStreak} · ${sprite.careState}`);
    /* The ladder is a payout: the first rung lands in the pantry, and the bath's
       own coins are untouched by it. */
    check('the first streak rung pays its snacks',
      Array.isArray(sprite.careStreakPaid) && sprite.careStreakPaid.includes(1)
        && typeof snackCount === 'function' && snackCount('honey') >= 3,
      `${typeof snackCount === 'function' ? snackCount('honey') : 0} honey · paid ${(sprite.careStreakPaid || []).join(',')}`);

    sprite.lastHairBrush = 0;
    Actions.brushHair(sprite.id);
    check('brushing lands in the same care log',
      Array.isArray(sprite.careLog) && sprite.careLog[0] && sprite.careLog[0].key === 'brush'
        && sprite.careCounts && sprite.careCounts.brush >= 1,
      `${sprite.careLog && sprite.careLog[0] ? sprite.careLog[0].key : 'none'} on top · ${sprite.careCounts ? sprite.careCounts.brush : 0} brushes`);

    /* Two baths and the brush have already happened. Count every care tap,
       not only the baths, because the brush also pays care XP. */
    let taps = 2;
    let careTaps = 3;
    while (sprite.level < 3 && taps < 40) {
      sprite.lastBath = 0;
      const res = Actions.bathe(sprite.id);
      if (!res.ok || res.cooled) break;
      taps += 1;
      careTaps += 1;
    }
    check('level 3 costs repeated care taps',
      sprite.level >= 3 && careTaps >= 4,
      `${careTaps} care taps · ${taps} baths · level ${sprite.level} · ${sprite.xp} xp`);

    const normalized = normalizeSprite(Object.assign({}, sprite, { lastBath: 123456789 }));
    check('the bath cooldown survives save normalization',
      normalized.lastBath === 123456789,
      String(normalized.lastBath));
    check('the care loop survives save normalization',
      Array.isArray(normalized.careLog) && normalized.careLog.length === sprite.careLog.length
        && normalized.careStreak === sprite.careStreak
        && normalized.careState === sprite.careState
        && normalized.careAura === sprite.careAura
        && Object.keys(normalized.careCounts).length >= 2,
      `${normalized.careLog.length} logged · streak ${normalized.careStreak} · ${normalized.careState} · aura ${normalized.careAura}`);

    /* D7: enrollment pins the shipped bath task into the first board. The pin
       replaces one unclaimed slot, never adds a fifth, and leaves a claimed
       slot alone. A board that already rolled the bath task is left intact. */
    const bathSlots = (tasks) => (tasks || []).filter((task) => task
      && (task.id === 'baths' || task.stat === 'baths'));
    const pinnedBoard = [
      { id: 'pets', stat: 'pets', goal: 8, reward: 30, xp: 18, claimed: true },
      { id: 'feeds', stat: 'feeds', goal: 3, reward: 32, xp: 20, claimed: false },
      { id: 'chats', stat: 'chats', goal: 2, reward: 28, xp: 18, claimed: false },
      { id: 'naps', stat: 'naps', goal: 1, reward: 26, xp: 16, claimed: false },
    ];
    const pin = pinFirstFlightBathTask(pinnedBoard);
    const liveBath = pinnedBoard.find((task) => task.id === 'baths');
    check('the day-1 pin replaces one unclaimed slot',
      pin.ok && pin.index === 1 && pinnedBoard[0].id === 'pets' && pinnedBoard[0].claimed
        && pinnedBoard.length === 4 && bathSlots(pinnedBoard).length === 1,
      `index ${pin.index} · ${pinnedBoard.map((task) => task.id).join(' / ')}`);
    check('the pinned bath task is the shipped task, unclaimed',
      !!liveBath && liveBath.goal === 1 && liveBath.reward === 26 && liveBath.xp === 16
        && liveBath.label === 'Give a bubble bath' && liveBath.claimed === false,
      liveBath ? `${liveBath.label} · goal ${liveBath.goal} · ${liveBath.reward} coins · ${liveBath.xp} XP` : 'missing');
    const boardBefore = JSON.stringify(pinnedBoard);
    const again = pinFirstFlightBathTask(pinnedBoard);
    check('pinning an existing bath board does not add a slot',
      again.ok && again.already && JSON.stringify(pinnedBoard) === boardBefore,
      `${bathSlots(pinnedBoard).length} bath slot`);
    const fullBoard = [
      { id: 'pets', stat: 'pets', goal: 8, reward: 30, xp: 18, claimed: true },
      { id: 'feeds', stat: 'feeds', goal: 3, reward: 32, xp: 20, claimed: true },
      { id: 'chats', stat: 'chats', goal: 2, reward: 28, xp: 18, claimed: true },
      { id: 'naps', stat: 'naps', goal: 1, reward: 26, xp: 16, claimed: true },
    ];
    const fullPin = pinFirstFlightBathTask(fullBoard);
    check('an all-claimed board leaves the pin pending instead of stealing a slot',
      fullPin.ok === false && fullPin.reason === 'full' && fullBoard.length === 4
        && !fullBoard.some((task) => task.id === 'baths'),
      fullPin.reason || 'replaced');

    /* The seeded regression save predates First Flight and is therefore marked
       migrated. Reset that one flag so this is a real eligible enrollment. */
    state.flight = FirstFlight.sanitize({});
    state.stats.merges = 0;
    const began = Actions.flightBegin();
    const liveBaths = bathSlots(state.daily && state.daily.tasks);
    check('enrolling in First Flight pins the bath task into the live day-1 board',
      began.ok && liveBaths.length === 1 && liveBaths[0].goal === 1 && liveBaths[0].reward === 26
        && liveBaths[0].xp === 16 && state.flight.bathTaskPinned === true
        && state.flight.bathTaskPinPending === false,
      `${began.reason || 'began'} · ${liveBaths.length} bath slot · pinned ${state.flight.bathTaskPinned}`);

    state.flight.bathTaskPinned = false;
    state.flight.bathTaskPinPending = true;
    state.daily = null;
    ensureDaily();
    const nextBaths = bathSlots(state.daily.tasks);
    check('a pending pin lands on the next daily board',
      nextBaths.length === 1 && nextBaths[0].goal === 1 && nextBaths[0].reward === 26
        && nextBaths[0].xp === 16 && state.flight.bathTaskPinned === true
        && state.flight.bathTaskPinPending === false,
      `${nextBaths.length} bath slot · pinned ${state.flight.bathTaskPinned}`);
  } catch (err) {
    check('first flight economy regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
