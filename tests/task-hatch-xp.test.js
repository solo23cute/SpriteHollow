/* Runs inside the real game frame. Covers the XP routing traps: task and game
   rewards going only to the active sprite, task XP being dropped when the only
   sprite is an egg, hatch XP going to the wrong sprite, and shared task and
   game XP actually carrying both merge parents to the level 3 that First
   Flight's pair step needs. The split only applies while a sprite is still
   below the level 3 merge gate, half goes to the sprite closest to it, and
   walks and sports share it the same way as tasks and games. */

async function runTaskHatchXpTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    ensureDaily();
    const grown = findSprite('xp-grow');
    const partner = findSprite('xp-partner');
    const firstEgg = findSprite('xp-egg-one');
    const secondEgg = findSprite('xp-egg-two');
    if (!grown || !partner || !firstEgg || !secondEgg) throw new Error('XP test sprites were not loaded');

    /* Task XP must fall through an egg active sprite to a grown sprite. */
    const firstTask = state.daily.tasks[0];
    state.daily.counters[firstTask.stat] = firstTask.goal;
    state.activeId = firstEgg.id;
    const grownXpBefore = grown.xp;
    const partnerXpBefore = partner.xp;
    const firstClaim = Actions.claimTask(firstTask.id);
    check('task XP falls back from an egg active sprite',
      firstClaim.ok && grown.xp > grownXpBefore,
      `${grownXpBefore} -> ${grown.xp}`);
    check('task XP also reaches the other merge partner',
      partner.xp > partnerXpBefore,
      `${partnerXpBefore} -> ${partner.xp}`);
    check('task XP is not queued on an egg when a grown sprite exists',
      (firstEgg.pendingXp || 0) === 0,
      String(firstEgg.pendingXp || 0));

    /* Game XP follows the same split, so a game cannot leave the partner behind. */
    state.activeId = grown.id;
    const gameGrownBefore = grown.xp;
    const gamePartnerBefore = partner.xp;
    const gameGrownLevel = grown.level;
    const gamePartnerLevel = partner.level;
    const game = Actions.finishGame({ game: 'catch', score: 90, coins: 0, xp: 25, joy: 16 });
    check('game XP reaches the active sprite',
      game && (grown.level > gameGrownLevel || grown.xp > gameGrownBefore),
      `${gameGrownBefore} -> ${grown.xp}`);
    check('game XP also reaches the other merge partner',
      partner.level > gamePartnerLevel || partner.xp > gamePartnerBefore,
      `${gamePartnerBefore} -> ${partner.xp}`);

    /* The First Flight "get both to level 3" step must be reachable from the
       shared task and game XP alone. If the partner only gains a token amount
       the pair cannot merge and the tutorial dead-ends, so assert the actual
       level, not just a rising XP number. */
    state.activeId = grown.id;
    /* Leave the last daily task unclaimed: the only-egg check below needs one. */
    const reservedTask = state.daily.tasks[state.daily.tasks.length - 1];
    state.daily.tasks.forEach((task) => {
      if (task.claimed || task === reservedTask) return;
      state.daily.counters[task.stat] = task.goal;
      Actions.claimTask(task.id);
    });
    for (let round = 0; round < 8 && (grown.level < 3 || partner.level < 3); round += 1) {
      Actions.finishGame({ game: 'catch', score: 40, coins: 0, xp: 25, joy: 0 });
    }
    check('shared task and game XP lift the starter to level 3',
      grown.level >= 3,
      `level ${grown.level} · ${grown.xp} XP`);
    check('shared task and game XP lift the merge partner to level 3',
      partner.level >= 3,
      `level ${partner.level} · ${partner.xp} XP`);
    const pairStep = FirstFlight.progressFromSave(state).steps.find((step) => step.id === 'level_pair');
    check('both level 3 sprites satisfy the First Flight pair step',
      !!(pairStep && pairStep.done),
      pairStep ? `done ${pairStep.done}` : 'missing step');
    const mergePreview = Actions.previewMerge(grown.id, partner.id);
    check('the merge preview accepts the leveled pair',
      !mergePreview.error,
      mergePreview.error || 'ready to merge');

    /* Scope: sharing only raises a pair still climbing to the gate. With every
       sprite at level 3+, there is no merge partner left to carry. */
    const gatePartnerXp = partner.xp;
    const gatePartnerLevel = partner.level;
    awardXpWithPartner(grown, 40);
    check('a pair already at the merge gate keeps the award on the primary',
      partner.level === gatePartnerLevel && partner.xp === gatePartnerXp,
      `${gatePartnerLevel} · ${gatePartnerXp} -> ${partner.level} · ${partner.xp}`);

    /* Ordering: among several candidates, half follows the closest to level 3. */
    const near = { id: 'xp-near', name: 'Near', element: 'normal', stage: 'baby', breed: 'puff', level: 2, xp: 10, gen: 0, hatch: 100, born: 1, needs: { hunger: 70, energy: 70, joy: 70, clean: 70 } };
    const far = { id: 'xp-far', name: 'Far', element: 'normal', stage: 'baby', breed: 'puff', level: 1, xp: 10, gen: 0, hatch: 100, born: 1, needs: { hunger: 70, energy: 70, joy: 70, clean: 70 } };
    state.sprites.push(near, far);
    const nearBefore = near.xp;
    const farBefore = far.xp;
    awardXpWithPartner(grown, 40);
    check('the split prefers the sprite closest to level 3',
      (near.level > 2 || near.xp > nearBefore) && far.level === 1 && far.xp === farBefore,
      `near ${near.level} · ${near.xp}, far ${far.level} · ${far.xp}`);
    state.sprites = state.sprites.filter((s) => s !== near && s !== far);

    /* Walk and sport sessions are game paths too; half must follow the same
       merge partner so a trail or sport run cannot leave it behind. */
    const walkMate = { id: 'xp-walk', name: 'Walk Mate', element: 'normal', stage: 'baby', breed: 'puff', level: 1, xp: 0, gen: 0, hatch: 100, born: 1, needs: { hunger: 70, energy: 70, joy: 70, clean: 70 } };
    state.sprites.push(walkMate);
    const walk = Actions.finishWalk({ route: 'walk', score: 20, distance: 120, xp: 40 });
    check('walk XP also reaches the merge partner',
      walk.ok && (walkMate.level > 1 || walkMate.xp > 0),
      walk.ok ? `${walkMate.level} · ${walkMate.xp}` : walk.reason);
    state.sprites = state.sprites.filter((s) => s !== walkMate);

    const sportMate = { id: 'xp-sport', name: 'Sport Mate', element: 'normal', stage: 'baby', breed: 'puff', level: 1, xp: 0, gen: 0, hatch: 100, born: 1, needs: { hunger: 70, energy: 70, joy: 70, clean: 70 } };
    state.sprites.push(sportMate);
    const sport = Actions.finishSport({ game: 'hoop', score: 40, xp: 40 });
    check('sport XP also reaches the merge partner',
      sport.ok && (sportMate.level > 1 || sportMate.xp > 0),
      sport.ok ? `${sportMate.level} · ${sportMate.xp}` : sport.reason);
    state.sprites = state.sprites.filter((s) => s !== sportMate);

    /* Hatch XP belongs to the new hatchling even when another sprite is active. */
    const grownXpAtHatch = grown.xp;
    state.activeId = grown.id;
    const firstHatch = Actions.hatchEgg(firstEgg.id);
    check('hatch XP lands on the hatchling',
      firstHatch.ok && firstEgg.stage !== 'egg' && firstEgg.xp > 0,
      `${firstEgg.stage} · ${firstEgg.xp} XP`);
    check('hatch XP does not go to the active sprite',
      grown.xp === grownXpAtHatch,
      `${grownXpAtHatch} -> ${grown.xp}`);

    /* With no grown sprite, task XP is banked on the egg and applied on hatch. */
    state.sprites = [secondEgg];
    state.activeId = null;
    const secondTask = reservedTask;
    state.daily.counters[secondTask.stat] = secondTask.goal;
    const secondClaim = Actions.claimTask(secondTask.id);
    const queued = Math.max(0, Number(secondEgg.pendingXp) || 0);
    check('task XP queues on the only egg instead of disappearing',
      secondClaim.ok && queued >= (secondTask.xp || 15),
      `${queued} queued · task ${secondTask.xp || 15}`);

    const secondHatch = Actions.hatchEgg(secondEgg.id);
    /* Hatch XP plus the banked task XP can cross level 1, which carries the
       remainder into level 2. Count that as applied instead of demanding the
       raw XP total survive the level-up. */
    check('queued task XP applies when the egg hatches',
      secondHatch.ok && secondEgg.stage !== 'egg'
        && (secondEgg.level > 1 || secondEgg.xp > 20)
        && (secondEgg.pendingXp || 0) === 0,
      `level ${secondEgg.level} · ${secondEgg.xp} XP · ${secondEgg.pendingXp || 0} pending`);
  } catch (err) {
    check('task and hatch XP regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
