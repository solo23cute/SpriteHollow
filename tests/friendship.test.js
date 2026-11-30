/* Focused checks for Slice 16. The page boots the real game with a seeded
   sprite, then exercises the same hydration boundary an imported save uses,
   the pure formulas with fixed context, and the care and bond sheets. */

async function runFriendshipTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    add('the friendship table ships six meters',
      Array.isArray(FRIENDSHIP_METERS) && FRIENDSHIP_METERS.length === 6
      && ['care', 'trust', 'happiness', 'socialization', 'training', 'housing']
        .every((key) => FRIENDSHIP_METERS.some((meter) => meter.key === key)),
      FRIENDSHIP_METERS.map((meter) => meter.key).join(','));

    const weightSum = Object.values(FRIENDSHIP_WEIGHTS).reduce((sum, value) => sum + value, 0);
    add('the six weights sum to one',
      Math.abs(weightSum - 1) < 0.000001,
      String(weightSum));

    add('the reward ladder runs from 10 to 100 in ten steps',
      FRIENDSHIP_REWARDS.length === 10
      && FRIENDSHIP_REWARDS.every((reward, index) => reward.at === (index + 1) * 10)
      && FRIENDSHIP_REWARDS.every((reward) => FRIENDSHIP_METER_BY_KEY[reward.meter])
      && new Set(FRIENDSHIP_REWARDS.map((reward) => reward.meter)).size === 6
      && FRIENDSHIP_REWARDS[FRIENDSHIP_REWARDS.length - 1].name === 'Hollowbonded',
      FRIENDSHIP_REWARDS.map((reward) => `${reward.at}:${reward.name}`).join(' · '));

    add('the care meter is labelled apart from the 17-stat friendship',
      FRIENDSHIP_METER_BY_KEY.care.name === 'Friendship (care)',
      FRIENDSHIP_METER_BY_KEY.care.name);

    const seeded = findSprite('friendship-pip');
    add('the game boots with the seeded friendship facts',
      !!seeded && seeded.careHappyDays === 12 && seeded.carePerfectDays === 3650,
      seeded ? `${seeded.careHappyDays}/${seeded.carePerfectDays}` : 'no seeded sprite');

    add('hydration keeps only valid, unique memory IDs',
      !!seeded && seeded.memories.length === 2
      && seeded.memories.includes('first-welcome')
      && seeded.memories.includes('shared-snack')
      && !seeded.memories.includes('bad id!'),
      seeded ? seeded.memories.join(',') : 'no seeded sprite');

    add('hydration deduplicates life-event IDs and drops blanks',
      !!seeded && seeded.lifeEvents.length === 1 && seeded.lifeEvents[0] === 'met-keeper',
      seeded ? seeded.lifeEvents.join(',') : 'no seeded sprite');

    const bare = hydrateSave({
      v: 2,
      started: true,
      sprites: [{
        id: 'friendship-bare',
        name: 'Bare',
        element: 'bloom',
        level: 1,
        bond: 0,
        needs: { hunger: 70, energy: 70, joy: 70, clean: 70 },
      }],
    });
    const bareSprite = bare.sprites.find((sprite) => sprite.id === 'friendship-bare');
    add('a save without friendship fields hydrates to safe zeroes and empty lists',
      !!bareSprite && bareSprite.careHappyDays === 0 && bareSprite.carePerfectDays === 0
      && Array.isArray(bareSprite.memories) && bareSprite.memories.length === 0
      && Array.isArray(bareSprite.lifeEvents) && bareSprite.lifeEvents.length === 0,
      bareSprite ? JSON.stringify({
        happy: bareSprite.careHappyDays,
        perfect: bareSprite.carePerfectDays,
        memories: bareSprite.memories,
        lifeEvents: bareSprite.lifeEvents,
      }) : 'no bare sprite');

    const malformed = hydrateSave({
      v: 2,
      started: true,
      sprites: [{
        id: 'friendship-malformed',
        name: 'Malformed',
        element: 'bloom',
        level: 1,
        bond: 0,
        needs: { hunger: 70, energy: 70, joy: 70, clean: 70 },
        careHappyDays: -9,
        carePerfectDays: Infinity,
        memories: 'not-an-array',
        lifeEvents: ['ok', 'ok', 'bad id!', null, 42],
      }],
    });
    const malformedSprite = malformed.sprites.find((sprite) => sprite.id === 'friendship-malformed');
    add('malformed friendship fields fall back safely',
      !!malformedSprite && malformedSprite.careHappyDays === 0 && malformedSprite.carePerfectDays === 0
      && malformedSprite.memories.length === 0
      && malformedSprite.lifeEvents.length === 1 && malformedSprite.lifeEvents[0] === 'ok',
      malformedSprite ? JSON.stringify({
        happy: malformedSprite.careHappyDays,
        perfect: malformedSprite.carePerfectDays,
        memories: malformedSprite.memories,
        lifeEvents: malformedSprite.lifeEvents,
      }) : 'no malformed sprite');

    const manyIds = Array.from({ length: 240 }, (_, index) => `memory-${index}`);
    const capped = normalizeSprite({
      id: 'friendship-capped',
      element: 'bloom',
      level: 1,
      bond: 0,
      needs: { hunger: 70, energy: 70, joy: 70, clean: 70 },
      memories: manyIds,
      lifeEvents: manyIds,
    });
    add('memory and life-event lists are capped at 200 IDs',
      capped.memories.length === 200 && capped.lifeEvents.length === 200,
      `${capped.memories.length}/${capped.lifeEvents.length}`);

    const controlled = {
      id: 'friendship-math',
      level: 100,
      bond: 80,
      needs: { hunger: 70, energy: 90, joy: 80, clean: 100 },
      careStreak: 20,
    };
    const context = { socialGraph: 0, chats: 50, habitatMatch: 1, decorCount: 10 };
    const profile = friendshipProfileFor(controlled, context);
    const valueOf = (key) => (profile.meters.find((meter) => meter.key === key) || {}).value;
    add('the six formulas resolve to their documented values',
      !!profile
      && valueOf('care') === 80
      && valueOf('trust') === 82
      && valueOf('happiness') === 87
      && valueOf('socialization') === 68
      && valueOf('training') === 12
      && valueOf('housing') === 88,
      profile ? profile.meters.map((meter) => `${meter.key}:${meter.value}`).join(' · ') : 'no profile');

    add('the weighted overall score is 74',
      !!profile && profile.overall === 74 && overallScoreFor(controlled, context) === 74,
      profile ? String(profile.overall) : 'no profile');

    const clamped = friendshipProfileFor({
      id: 'friendship-clamped',
      level: 1,
      bond: 999,
      needs: { joy: -40, energy: 999, clean: -100 },
      careStreak: -5,
    }, { socialGraph: 9, chats: 9999, habitatMatch: 9, decorCount: 999 });
    add('every meter and Overall clamp to 0-100',
      !!clamped && clamped.overall >= 0 && clamped.overall <= 100
      && clamped.meters.every((meter) => meter.value >= 0 && meter.value <= 100),
      clamped ? `${clamped.overall}/${clamped.meters.map((meter) => meter.value).join(',')}` : 'no profile');

    add('a single meter can be read by key',
      friendshipMeterFor(controlled, 'training', context)?.value === 12
      && friendshipMeterFor(controlled, 'missing', context) === null);

    const rewards = friendshipRewardsFor(controlled, context);
    add('the reward ledger states every threshold on one of the six meters',
      rewards.reached.length === 7
      && rewards.rows.length === 10
      && rewards.rows.every((reward) => FRIENDSHIP_METER_BY_KEY[reward.meter] && reward.meterName)
      && rewards.next?.key === 'kingdom-friend'
      && rewards.next?.meter === 'socialization'
      && rewards.toNext === 2,
      `${rewards.reached.length}/${rewards.next?.key || 'complete'}/${rewards.next?.meterName || '-'}/${rewards.toNext}`);

    const active = findSprite(state.activeId) || activeSprite();
    openCareCodex({ spriteId: active.id });
    const careDash = document.querySelector('[data-friendship-dashboard]');
    const careMeters = careDash ? Array.from(careDash.querySelectorAll('[data-friendship-meter]')) : [];
    const careLabel = careMeters.find((row) => row.dataset.friendshipMeter === 'care');
    const careNext = friendshipRewardsFor(active).next;
    add('the care codex renders the friendship dashboard',
      !!careDash && careMeters.length === 6
      && careDash.dataset.friendshipOverall === String(overallScoreFor(active)),
      careDash ? `${careMeters.length} meters / ${careDash.dataset.friendshipOverall}` : 'no dashboard');
    add('the care dashboard labels care without colliding with the 17-stat friendship',
      !!careLabel && careLabel.textContent.includes('Friendship (care)'),
      careLabel ? careLabel.textContent.trim() : 'no care meter');
    add('the care dashboard prints the next reward',
      !!careDash && !!careNext && careDash.textContent.includes(careNext.name),
      careNext ? careNext.name : 'no next reward');
    const rewardChips = careDash ? Array.from(careDash.querySelectorAll('[data-friendship-reward]')) : [];
    add('the care dashboard states all ten rewards on their meters',
      rewardChips.length === 10
      && rewardChips.every((chip) => FRIENDSHIP_METER_BY_KEY[chip.dataset.friendshipRewardMeter] && chip.dataset.friendshipRewardAt),
      rewardChips.length ? `${rewardChips.length} rewards` : 'no reward chips');

    if (typeof closeAllOverlays === 'function') closeAllOverlays();
    openBondCodex({ spriteId: active.id });
    const bondDash = document.querySelector('[data-friendship-dashboard]');
    const bondMeters = bondDash ? Array.from(bondDash.querySelectorAll('[data-friendship-meter]')) : [];
    add('the bond codex renders the same friendship dashboard',
      !!bondDash && bondMeters.length === 6
      && bondDash.dataset.friendshipOverall === String(overallScoreFor(active)),
      bondDash ? `${bondMeters.length} meters / ${bondDash.dataset.friendshipOverall}` : 'no dashboard');
    add('the bond dashboard shows the overall score and all six meter values',
      !!bondDash
      && bondDash.textContent.includes(`Overall ${overallScoreFor(active)}%`)
      && bondMeters.every((row) => /^\d+$/.test(row.dataset.friendshipValue || '')),
      bondDash ? bondMeters.map((row) => `${row.dataset.friendshipMeter}:${row.dataset.friendshipValue}`).join(' · ') : 'no dashboard');
    if (typeof closeAllOverlays === 'function') closeAllOverlays();
  } catch (err) {
    add('friendship test crashed', false, err && err.stack ? err.stack : err);
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
