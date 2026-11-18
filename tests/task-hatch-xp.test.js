/* Runs inside the real game frame. Covers the XP routing traps: task and game
   rewards going only to the active sprite, task XP being dropped when the only
   sprite is an egg, and hatch XP going to the wrong sprite. */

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
    const secondTask = state.daily.tasks[1];
    state.daily.counters[secondTask.stat] = secondTask.goal;
    const secondClaim = Actions.claimTask(secondTask.id);
    const queued = Math.max(0, Number(secondEgg.pendingXp) || 0);
    check('task XP queues on the only egg instead of disappearing',
      secondClaim.ok && queued >= (secondTask.xp || 15),
      `${queued} queued · task ${secondTask.xp || 15}`);

    const secondHatch = Actions.hatchEgg(secondEgg.id);
    check('queued task XP applies when the egg hatches',
      secondHatch.ok && secondEgg.stage !== 'egg' && secondEgg.xp > 20 && (secondEgg.pendingXp || 0) === 0,
      `${secondEgg.xp} XP · ${secondEgg.pendingXp || 0} pending`);
  } catch (err) {
    check('task and hatch XP regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
