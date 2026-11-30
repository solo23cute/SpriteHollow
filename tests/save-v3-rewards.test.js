/* Level-5 reward ledger checks: locked/claimed/unknown, deterministic drops,
   idempotency, ledger repair, and a failed write leaving state unchanged. */

async function runSaveV3RewardsTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const fixture = async (name) => {
    const response = await fetch(`/tests/fixtures/saves/v3/${name}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`could not load ${name}: HTTP ${response.status}`);
    return response.json();
  };
  const text = async (name) => {
    const response = await fetch(`/tests/fixtures/saves/v3/${name}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`could not load ${name}: HTTP ${response.status}`);
    return response.text();
  };
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const seed = `sh_${'c'.repeat(32)}`;

  function fakeStorage(initial = {}, options = {}) {
    const map = new Map(Object.entries(initial));
    const writes = [];
    return {
      writes,
      getItem(key) { return map.has(key) ? map.get(key) : null; },
      setItem(key, value) {
        writes.push(key);
        if (options.failWrites) throw new Error('quota');
        map.set(key, String(value));
      },
      removeItem(key) {
        writes.push(key);
        if (options.failWrites) throw new Error('quota');
        map.delete(key);
      },
      has(key) { return map.has(key); },
      value(key) { return map.has(key) ? map.get(key) : null; },
    };
  }

  async function saveAtLevel(level) {
    const fresh = clone(await fixture('fresh-v3.json'));
    fresh.seed = seed;
    fresh.progression.level = level;
    return globalThis.SaveSchemaV3.normalize(fresh).save;
  }

  try {
    const schema = globalThis.SaveSchemaV3;
    const bundles = globalThis.RewardBundles;
    const rewards = globalThis.SaveV3Rewards;
    const migration = globalThis.SaveV3Migration;
    add('reward modules are exported', !!schema && !!bundles && !!rewards && !!migration);
    if (!schema || !bundles || !rewards || !migration) return { pass: false, checks };
    add('reward modules are frozen', Object.isFrozen(bundles) && Object.isFrozen(rewards));

    const bundle = bundles.get(bundles.LEVEL_FIVE_ID);
    add('the level-5 bundle is registered', !!bundle && bundle.id === 'reward:keeper:milestone:5');
    add('the level-5 bundle validates', bundles.validate(bundle).ok, bundles.validate(bundle).errors.join('; '));
    add('the level-5 bundle grants coins, a point, an item, drops and two unlocks',
      bundle.grants.some((grant) => grant.kind === 'currency' && grant.id === 'currency:coins' && grant.amount === 300)
        && bundle.grants.some((grant) => grant.kind === 'progression' && grant.id === 'progression:attribute-point' && grant.amount === 1)
        && bundle.grants.some((grant) => grant.kind === 'item' && grant.id === 'item:dewberry' && grant.amount === 1)
        && bundle.grants.some((grant) => grant.kind === 'drop' && grant.rolls === 3)
        && bundle.grants.some((grant) => grant.kind === 'unlock' && grant.id === 'title:meadow-scout')
        && bundle.grants.some((grant) => grant.kind === 'unlock' && grant.id === 'cosmetic:badge-meadow'));
    add('an unknown bundle is refused', rewards.claimStatus(await saveAtLevel(5), 'reward:missing').status === 'unknown-bundle');

    const lockedSave = await saveAtLevel(4);
    const locked = rewards.claimReward(lockedSave, bundle.id, { now: 50 });
    add('level 4 is locked at need 5', !locked.ok && locked.reason === 'locked' && locked.need === 5);
    add('a locked claim does not mutate the save', JSON.stringify(lockedSave) === JSON.stringify(locked.save || lockedSave));

    const availableSave = await saveAtLevel(5);
    const before = JSON.stringify(availableSave);
    const claimed = rewards.claimReward(availableSave, bundle.id, { now: 1234 });
    add('level 5 claims successfully', claimed.ok && claimed.reason === 'claimed', claimed.error || claimed.reason);
    add('claiming does not mutate its input', JSON.stringify(availableSave) === before);
    add('claim adds 300 coins', claimed.ok && claimed.save.coins === availableSave.coins + 300, String(claimed.save && claimed.save.coins));
    add('claim adds one unspent attribute point', claimed.ok && claimed.save.progression.points.attribute === 1);
    add('claim adds the keepsake and three drop rolls', claimed.ok && claimed.drops.length === 3
      && (claimed.save.longGame.drops.dewberry || 0) >= 1,
      JSON.stringify(claimed.drops));
    add('claim seeds a current long-game save with a Keeper',
      claimed.ok && claimed.save.longGame.v === 2 && !!claimed.save.longGame.keeper,
      JSON.stringify(claimed.save.longGame && claimed.save.longGame.v));
    add('claim unlocks the title and cosmetic',
      claimed.ok && claimed.save.progression.unlocks.includes('title:meadow-scout')
        && claimed.save.progression.unlocks.includes('cosmetic:badge-meadow'));
    add('claim writes the exact milestone range',
      claimed.ok && JSON.stringify(claimed.save.progression.claimed.milestoneRanges) === '[[5,5]]');
    add('claim writes a ledger record with an audit hash',
      claimed.ok && claimed.save.rewards.claims[bundle.id].source === 'keeper'
        && claimed.save.rewards.claims[bundle.id].at === 1234
        && /^fnv1a32:[0-9a-f]{8}:\d+$/.test(claimed.save.rewards.claims[bundle.id].grantsHash));
    add('claim is recent and valid v3', claimed.ok && claimed.save.rewards.recent[0] === bundle.id
      && schema.parse(JSON.stringify(claimed.save)).ok);

    const again = rewards.claimReward(claimed.save, bundle.id, { now: 9999 });
    add('a second claim is idempotent', !again.ok && again.reason === 'claimed'
      && JSON.stringify(again.save) === JSON.stringify(claimed.save));
    add('claimStatus reports the paid bundle', rewards.claimStatus(claimed.save, bundle.id).status === 'claimed');

    const sameSeedA = rewards.deterministicDrops(availableSave, bundle);
    const sameSeedB = rewards.deterministicDrops(availableSave, bundle);
    add('the three drops are deterministic from seed and claim ID',
      JSON.stringify(sameSeedA) === JSON.stringify(sameSeedB) && sameSeedA.length === 3,
      JSON.stringify(sameSeedA));
    const otherSeed = clone(availableSave);
    otherSeed.seed = `sh_${'d'.repeat(32)}`;
    const otherDrops = rewards.deterministicDrops(otherSeed, bundle);
    add('a different seed still produces three valid drops', otherDrops.length === 3
      && otherDrops.every((key) => typeof key === 'string' && key), JSON.stringify(otherDrops));

    const fullCoins = clone(availableSave);
    fullCoins.coins = schema.LIMITS.MAX_COINS;
    const rejected = rewards.claimReward(fullCoins, bundle.id, { now: 1 });
    add('a grant that would exceed the coin cap fails without partial payment',
      !rejected.ok && rejected.reason === 'grant-failed');
    add('a failed grant leaves the input unchanged', JSON.stringify(fullCoins).includes(`"coins":${schema.LIMITS.MAX_COINS}`));

    const failingStorage = fakeStorage({}, { failWrites: true });
    const failedWrite = rewards.claimAndWrite(failingStorage, availableSave, bundle.id, { now: 12 });
    add('a failed write reports write-failed', !failedWrite.ok && failedWrite.reason === 'write-failed');
    add('a failed write leaves the caller state unchanged',
      JSON.stringify(failedWrite.save) === JSON.stringify(availableSave));
    add('a failed write does not touch v2', !failingStorage.writes.includes(migration.SAVE_KEY_V2));

    const storage = fakeStorage({ [migration.SAVE_KEY_V3]: JSON.stringify(availableSave) });
    const written = rewards.claimAndWrite(storage, availableSave, bundle.id, { now: 77 });
    add('claimAndWrite persists one valid v3 payload', written.ok
      && schema.parse(storage.value(migration.SAVE_KEY_V3)).ok);
    add('claimAndWrite never writes the v2 key', !storage.writes.includes(migration.SAVE_KEY_V2));
    add('claimAndWrite leaves the paid ledger on disk',
      schema.parse(storage.value(migration.SAVE_KEY_V3)).save.rewards.claims[bundle.id].at === 77);

    const migrated = migration.migrateV2ToV3(await text('keeper-5-claimed-v2.json'), { seed, now: 2000 });
    add('a migrated level-5 claim is already paid',
      migrated.ok && rewards.claimReward(migrated.save, bundle.id, { now: 3000 }).reason === 'claimed');
    const migratedAgain = rewards.claimReward(migrated.save, bundle.id, { now: 3000 });
    add('a migrated level-5 claim cannot pay twice', migratedAgain.save.coins === migrated.save.coins);

    const ledgerOnly = clone(availableSave);
    ledgerOnly.rewards.claims[bundle.id] = { bundleVersion: 1, at: 0, source: 'system', grantsHash: null };
    const repairedLedger = schema.normalize(ledgerOnly);
    add('a ledger-only level-5 entry repairs its range without paying',
      repairedLedger.ok && repairedLedger.save.coins === availableSave.coins
        && JSON.stringify(repairedLedger.save.progression.claimed.milestoneRanges) === '[[5,5]]',
      repairedLedger.error || (repairedLedger.warnings || []).join('; '));
    add('the repaired ledger claim is now idempotent',
      rewards.claimReward(repairedLedger.save, bundle.id, { now: 1 }).reason === 'claimed');

    const rangeOnly = clone(availableSave);
    rangeOnly.progression.claimed.milestoneRanges = [[5, 5]];
    const repairedRange = schema.normalize(rangeOnly);
    add('a range-only level-5 claim repairs its ledger without paying',
      repairedRange.ok && repairedRange.save.coins === availableSave.coins
        && repairedRange.save.rewards.claims[bundle.id].source === 'system');
    add('the repaired range claim is now idempotent',
      rewards.claimReward(repairedRange.save, bundle.id, { now: 1 }).reason === 'claimed');

    add('a malformed ledger record is a hard parse error', (() => {
      const bad = clone(availableSave);
      bad.rewards.claims[bundle.id] = 'paid';
      const result = schema.normalize(bad);
      return !result.ok && result.status === schema.STATUS.INVALID_CLAIM;
    })());
  } catch (err) {
    add('v3 rewards test ran to completion', false, err && err.message ? err.message : String(err));
  }
  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
