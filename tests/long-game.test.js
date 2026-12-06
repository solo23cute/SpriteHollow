/* Pure checks for the shared long-game layer. These load only the data module,
   so a failure points at the progression/drop/contract maths rather than a boot
   screen. The browser harness page prints the PASS/FAIL lines. */

async function runLongGameTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    add('long-game data module is available', typeof longGameLevelInfo === 'function');
    add('legacy level cap covers one hundred thousand', LONG_GAME_LEVEL_CAP >= 100000, String(LONG_GAME_LEVEL_CAP));
    add('every drop key is unique', new Set(LONG_GAME_ITEMS.map((item) => item.key)).size === LONG_GAME_ITEMS.length);
    add('all long-game families are stocked',
      ['garden', 'forge', 'relic', 'pet'].every((family) => LONG_GAME_ITEMS.some((item) => item.family === family)));
    add('every item has a real action source',
      LONG_GAME_ITEMS.every((item) => item.sources.length > 0 && item.sources.every((source) => source === 'game' || source === 'care')));

    const xp = longGameLegacyXp({ games: 10, pets: 5, quests: 2 });
    add('legacy XP is derived from lifetime counters', xp === 14 * 10 + 4 * 5 + 40 * 2, String(xp));

    const level = longGameLevelInfo({ games: 100 });
    add('legacy level reads the lifetime XP', level.level === Math.floor(Math.sqrt(1400)), JSON.stringify(level));
    add('legacy progress stays inside one level', level.progress >= 0 && level.progress <= 1, String(level.progress));
    add('legacy level is capped', longGameLevelForXp(Number.MAX_SAFE_INTEGER) === LONG_GAME_LEVEL_CAP);
    add('level 100000 is supported', longGameLevelForXp(longGameXpForLevel(100000)) === 100000);

    const milestones = longGameMilestonesUpTo(25);
    add('milestones arrive every ten levels', milestones.length === 2 && milestones[0].level === 10 && milestones[1].level === 20,
      milestones.map((row) => row.level).join(','));
    add('claimed milestones are excluded', longGameUnclaimedMilestones(25, [10]).length === 1);
    add('milestone rewards scale without a save field', longGameMilestoneFor(50).coins > longGameMilestoneFor(10).coins);

    const contract = longGameContractFor(0, 2, { games: 5 });
    const progress = longGameContractProgress(contract, { games: 5 });
    add('contracts measure progress from their baseline', progress.have === 3 && progress.need === 3 && progress.ready,
      JSON.stringify(progress));
    const early = longGameContractProgress(contract, { games: 4 });
    add('old play cannot pre-complete a contract', early.have === 2 && !early.ready, JSON.stringify(early));
    const later = longGameContractFor(8, 0, {});
    add('contracts keep cycling and growing', later.seq === 8 && later.need > longGameContractFor(0, 0, {}).need,
      JSON.stringify(later));

    const gameDrop = longGameRollDrop(() => 0.999999, 1, 'game');
    const careDrop = longGameRollDrop(() => 0.999999, 1, 'care');
    add('drop rolls respect their source', gameDrop.sources.includes('game') && careDrop.sources.includes('care'),
      `${gameDrop.key}/${careDrop.key}`);
    add('drop chance is bounded', longGameDropChance('game', 1) >= 0 && longGameDropChance('game', LONG_GAME_LEVEL_CAP) <= 0.72);
    add('every rarity resolves', ['common', 'uncommon', 'rare', 'epic', 'legendary']
      .every((rarity) => LONG_GAME_ITEMS.some((item) => item.rarity === rarity)));

    add('Keeper XP curve rises with every level', keeperXpNeeded(2) > keeperXpNeeded(1)
      && keeperXpNeeded(50) > keeperXpNeeded(49));
    const levelThreeXp = keeperXpNeeded(1) + keeperXpNeeded(2) + 7;
    const seeded = keeperLevelFromTotalXp(levelThreeXp);
    add('Keeper levels derive from total XP', seeded.level === 3 && seeded.xp === 7, JSON.stringify(seeded));
    add('Keeper levels have no cap', keeperClean({ level: 500000, xp: 0, totalXp: 1 }).level === 500000);
    add('Keeper milestones include the required rungs', KEEPER_MILESTONES.map((row) => row.level).join(',')
      === '5,10,25,50,500000', KEEPER_MILESTONES.map((row) => row.level).join(','));
    const keeperAt50 = keeperClean({ level: 50, xp: 10, totalXp: 99999, statPoints: 10, claims: [5, 25, 999],
      allocations: { damage: 2, junk: 99 }, cosmetics: ['badge-meadow', 'junk'] });
    const keeperBelow = keeperClean({ level: 1, xp: 0, totalXp: 0, claims: [5, 500000] });
    add('Keeper cleaning drops milestones above the current level',
      keeperBelow.claims.length === 0 && keeperStats(keeperBelow).health === 100
        && keeperTitleFor(keeperBelow).title === 'Hollow Keeper',
      JSON.stringify({ claims: keeperBelow.claims, health: keeperStats(keeperBelow).health }));
    add('Keeper cleaning keeps real milestones only', keeperAt50.claims.join(',') === '5,25', keeperAt50.claims.join(','));
    add('Keeper cleaning keeps real cosmetics only', keeperAt50.cosmetics.join(',') === 'badge-meadow', keeperAt50.cosmetics.join(','));
    add('Keeper cleaning keeps valid allocations', keeperAt50.allocations.damage === 2 && !keeperAt50.allocations.junk);
    const keeperStatsAt50 = keeperStats(keeperAt50);
    add('Keeper stats scale from level and allocation', keeperStatsAt50.damage > 10 + 49 * 2
      && keeperStatsAt50.health > 100 + 49 * 8, JSON.stringify(keeperStatsAt50));
    add('Keeper combat mods stay bounded', (() => {
      const mods = keeperCombatMods(keeperAt50);
      return mods.strikeBonus <= 25 && mods.resolveBonus <= 80 && mods.guard <= 6 && mods.focus <= 20;
    })());
    const scaleAtOne = keeperScaling(1);
    const scaleAtHigh = keeperScaling(500000);
    add('enemy difficulty scales with Keeper level', scaleAtHigh.enemyHealth > scaleAtOne.enemyHealth
      && scaleAtHigh.enemyHealth <= 400, JSON.stringify({ scaleAtOne, scaleAtHigh }));
    add('rewards scale with Keeper level but stay bounded', scaleAtHigh.rewardBonus > scaleAtOne.rewardBonus
      && scaleAtHigh.rewardBonus <= 750 && scaleAtHigh.xpScale <= 4, JSON.stringify(scaleAtHigh));
    const earnAtOne = keeperEarningBonus(1);
    const earnAtFifty = keeperEarningBonus(50);
    const earnAtHigh = keeperEarningBonus(500000);
    add('Keeper earning bonuses start at zero', earnAtOne.xp === 0 && earnAtOne.coins === 0,
      JSON.stringify(earnAtOne));
    add('Keeper earning bonuses rise with level', earnAtFifty.xp > 0 && earnAtFifty.coins > 0
      && earnAtFifty.xp > earnAtFifty.coins, JSON.stringify(earnAtFifty));
    add('Keeper earning bonuses stay capped', earnAtHigh.xp === 1 && earnAtHigh.coins === 1,
      JSON.stringify(earnAtHigh));
    const seededLong = longGameClean(null, 500);
    add('a legacy save seeds Keeper XP from lifetime play', seededLong.keeper.totalXp === 500 && seededLong.keeper.level > 1,
      JSON.stringify(seededLong.keeper));

    const clean = longGameClean({
      drops: { moonpetal: 3, not_an_item: 9, sunseed: -2 },
      discovered: ['moonpetal', 'junk'],
      claims: [10, 15, 20, 20, 999999],
      contract: { seq: 4, stat: 'games', baseline: 8, need: 6 },
      lastDrop: 'not_an_item',
    });
    add('save cleaning keeps real item counts', clean.drops.moonpetal === 3 && !clean.drops.not_an_item && !clean.drops.sunseed,
      JSON.stringify(clean.drops));
    add('save cleaning keeps only real discovered IDs', clean.discovered.includes('moonpetal') && !clean.discovered.includes('junk'));
    add('save cleaning keeps only real milestones', clean.claims.join(',') === '10,20', clean.claims.join(','));
    add('save cleaning keeps only the contract sequence and baseline',
      clean.contract && clean.contract.seq === 4 && clean.contract.baseline === 8
        && !Object.prototype.hasOwnProperty.call(clean.contract, 'stat')
        && !Object.prototype.hasOwnProperty.call(clean.contract, 'need')
        && !Object.prototype.hasOwnProperty.call(clean, 'contractSeq'),
      JSON.stringify(clean.contract));
    const cleanedProgress = longGameContractProgress(clean.contract, { sports: 8 });
    add('a cleaned contract ignores stale stat and target fields',
      cleanedProgress && cleanedProgress.stat === 'sports' && cleanedProgress.need === 2
        && cleanedProgress.have === 0 && !cleanedProgress.ready
        && cleanedProgress.reward && cleanedProgress.reward.coins > 0
        && longGameItem(cleanedProgress.reward.item),
      JSON.stringify(cleanedProgress));
    const missingBaseline = longGameClean({ contract: { seq: 0, baseline: null } }, 0, { games: 99 });
    const missingProgress = longGameContractProgress(missingBaseline.contract, { games: 99 });
    add('a contract without a baseline starts from current play',
      missingBaseline.contract.baseline === 99 && missingProgress.have === 0 && !missingProgress.ready,
      JSON.stringify(missingProgress));
    const legacySeq = longGameClean({ contractSeq: 4 }, 0, { sports: 8 });
    add('a contractSeq-only save migrates to the same contract shape',
      legacySeq.contract.seq === 4 && legacySeq.contract.baseline === 8 && !('contractSeq' in legacySeq),
      JSON.stringify(legacySeq.contract));
    const partialContract = longGameClean({ contractSeq: 4, contract: { baseline: 8 } }, 0, { sports: 8 });
    add('a partial old contract keeps its sequence and baseline',
      partialContract.contract.seq === 4 && partialContract.contract.baseline === 8,
      JSON.stringify(partialContract.contract));
    add('an empty save starts clean', longGameClean(null).claims.length === 0 && Object.keys(longGameClean(null).drops).length === 0);
    /* ---------------- Farming ---------------- */
    /* The plot count is the contract; the crop shelf grows with new gardens.
       Every seed must still be a real garden drop and every harvest real. */
    add('farming ships three plots fed by garden seed drops',
      FARM_PLOT_COUNT === 3 && FARM_SEED_KEYS.length >= 3
        && FARM_SEED_KEYS.every((key) => longGameItem(key) && longGameItem(key).family === 'garden')
        && Object.values(FARM_CROPS).every((crop) => crop.growMs > 0 && crop.yield.length > 0
          && crop.yield.every((row) => longGameItem(row.key) && row.count > 0)),
      `${FARM_PLOT_COUNT} plots · ${FARM_SEED_KEYS.join(',')}`);

    const oldFarm = farmClean(null);
    add('an old save starts with three empty plots',
      oldFarm.plots.length === 3 && oldFarm.plots.every((plot) => !plot.seed),
      JSON.stringify(oldFarm));

    const corruptFarm = farmClean({
      plots: [
        { seed: 'sunseed', plantedAt: 'nope', readyAt: Infinity },
        { seed: 'not_a_crop', plantedAt: 1, readyAt: 2 },
        { seed: 'dewberry', plantedAt: 5000, readyAt: -50 },
        { seed: 'moonpetal', plantedAt: 6000, readyAt: 7000 },
        null,
      ],
    }, 100000);
    add('a corrupt farm hydrates to three safe plots',
      corruptFarm.plots.length === 3
        && !corruptFarm.plots[0].seed && !corruptFarm.plots[1].seed
        && corruptFarm.plots[2].seed === 'dewberry'
        && corruptFarm.plots[2].readyAt === 5000 + FARM_CROPS.dewberry.growMs,
      JSON.stringify(corruptFarm.plots));

    const farmAt = 1000000;
    const planted = farmPlant(farmClean(null), { sunseed: 2 }, 0, 'sunseed', farmAt);
    add('planting consumes exactly one seed drop',
      planted.ok && planted.drops.sunseed === 1 && !planted.drops.dewberry
        && planted.farm.plots[0].seed === 'sunseed'
        && planted.farm.plots[0].readyAt === farmAt + FARM_CROPS.sunseed.growMs,
      JSON.stringify({ drops: planted.drops, plot: planted.farm.plots[0] }));
    add('planting refuses a missing seed, an occupied plot and a bad index',
      farmPlant(farmClean(null), {}, 0, 'sunseed', farmAt).reason === 'seeds'
        && farmPlant(planted.farm, planted.drops, 0, 'dewberry', farmAt).reason === 'occupied'
        && farmPlant(farmClean(null), { dewberry: 1 }, 3, 'dewberry', farmAt).reason === 'plot',
      'seeds / occupied / plot');

    const growing = farmHarvest(planted.farm, planted.drops, 0, farmAt + 1000);
    add('a growing plot pays nothing',
      !growing.ok && growing.reason === 'growing' && growing.remainingMs === FARM_CROPS.sunseed.growMs - 1000
        && growing.farm.plots[0].seed === 'sunseed' && planted.drops.sunseed === 1,
      JSON.stringify({ reason: growing.reason, remainingMs: growing.remainingMs }));

    const ripeAt = farmAt + FARM_CROPS.sunseed.growMs;
    const harvested = farmHarvest(planted.farm, planted.drops, 0, ripeAt);
    const again = farmHarvest(harvested.farm, harvested.drops, 0, ripeAt);
    /* A reload re-reads the cleared farm; the save cannot resurrect a harvest. */
    const reloaded = farmHarvest(farmClean(harvested.farm, ripeAt), harvested.drops, 0, ripeAt);
    add('a ripe plot harvests exactly once',
      harvested.ok && !harvested.farm.plots[0].seed
        && harvested.drops.dewberry === 2 && harvested.drops.moonpetal === 1
        && again.ok === false && again.reason === 'empty'
        && reloaded.ok === false && reloaded.reason === 'empty'
        && !reloaded.farm.plots[0].seed,
      `reward ${JSON.stringify(harvested.reward)} · second ${again.reason} · reload ${reloaded.reason}`);

    const savedFarm = longGameClean({ drops: { sunseed: 1 }, farm: { plots: [{ seed: 'sunseed', plantedAt: 10, readyAt: 20 }] } });
    add('longGameClean hydrates a saved farm and a junk farm safely',
      savedFarm.farm.plots.length === 3 && savedFarm.farm.plots[0].seed === 'sunseed'
        && savedFarm.farm.plots[0].readyAt === 10 + FARM_CROPS.sunseed.growMs
        && longGameClean({}).farm.plots.length === 3
        && longGameClean({ farm: 'junk' }).farm.plots.every((plot) => !plot.seed),
      JSON.stringify(savedFarm.farm.plots));

    /* ---------------- Farwild on the farm ---------------- */
    const carrotCrop = farmFarwildCrop('carrot');
    const berryCrop = farmFarwildCrop('berry');
    add('a foraged Farwild crop is a real seed with its own timer and yield',
      !!(FOODS.carrot && FOODS.berry) && carrotCrop && berryCrop
        && carrotCrop.seed === 'farwild:carrot' && carrotCrop.food
        && carrotCrop.growMs === 5 * 60 * 1000 && carrotCrop.yield[0].key === 'carrot'
        && carrotCrop.yield[0].count === 3
        && berryCrop.growMs === 4 * 60 * 1000 && berryCrop.yield[0].count === 2,
      JSON.stringify({ carrot: carrotCrop, berry: berryCrop }));

    const savedFarwild = farmClean({ plots: [{ seed: 'farwild:carrot', plantedAt: 1000 }] }, 100000);
    add('a saved Farwild plot hydrates from FOODS',
      savedFarwild.plots[0].seed === 'farwild:carrot'
        && savedFarwild.plots[0].readyAt === 1000 + carrotCrop.growMs,
      JSON.stringify(savedFarwild.plots[0]));
    add('an unknown Farwild seed is dropped instead of parking a plot',
      !farmClean({ plots: [{ seed: 'farwild:notafood', plantedAt: 1000 }] }, 100000).plots[0].seed
        && !farmCropFor('farwild:notafood'));

    const farPlanted = farmPlant(farmClean(null), { 'farwild:carrot': 1 }, 0, 'farwild:carrot', farmAt);
    add('planting a foraged crop spends exactly one seed',
      farPlanted.ok && !farPlanted.drops['farwild:carrot']
        && farPlanted.farm.plots[0].seed === 'farwild:carrot'
        && farPlanted.plot.readyAt === farmAt + carrotCrop.growMs,
      JSON.stringify({ drops: farPlanted.drops, plot: farPlanted.farm.plots[0] }));

    const farRipeAt = farmAt + carrotCrop.growMs;
    const farHarvested = farmHarvest(farPlanted.farm, farPlanted.drops, 0, farRipeAt);
    add('a Farwild harvest pays its crop once and clears the plot',
      farHarvested.ok && farHarvested.reward.length === 1
        && farHarvested.reward[0].food && farHarvested.reward[0].key === 'carrot'
        && farHarvested.reward[0].count === 3 && farHarvested.reward[0].item.name === FOODS.carrot.name
        && !farHarvested.drops.carrot && !farHarvested.farm.plots[0].seed
        && farmHarvest(farHarvested.farm, farHarvested.drops, 0, farRipeAt).reason === 'empty',
      JSON.stringify(farHarvested.reward));

    const savedFarwildLong = longGameClean({ farm: { plots: [{ seed: 'farwild:carrot', plantedAt: 10 }] } });
    add('longGameClean keeps a Farwild plot without a Farwild drop',
      savedFarwildLong.farm.plots[0].seed === 'farwild:carrot'
        && Object.keys(savedFarwildLong.drops).length === 0,
      JSON.stringify(savedFarwildLong.farm.plots[0]));
  } catch (err) {
    add('long-game checks completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.every((check) => check.ok), checks };
}
