/* Pure v3 schema/defaults checks. No game boot and no storage are used. */

async function runSaveV3SchemaTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const fixture = async (name) => {
    const response = await fetch(`/tests/fixtures/saves/v3/${name}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`could not load ${name}: HTTP ${response.status}`);
    return response.json();
  };
  const fixtureText = async (name) => {
    const response = await fetch(`/tests/fixtures/saves/v3/${name}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`could not load ${name}: HTTP ${response.status}`);
    return response.text();
  };
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const seed = `sh_${'a'.repeat(32)}`;

  try {
    const schema = globalThis.SaveSchemaV3;
    add('v3 module is exported', !!schema);
    if (!schema) return { pass: false, checks };
    add('v3 module is frozen', Object.isFrozen(schema));
    add('v3 version is 3', schema.VERSION === 3, String(schema.VERSION));
    add('content version is frozen at 2026.11', schema.CONTENT_VERSION === '2026.11', schema.CONTENT_VERSION);
    add('status table includes future-content', schema.STATUS.FUTURE_CONTENT === 'future-content');

    const fresh = schema.defaults({ seed, now: 123 });
    add('fresh defaults are v3', fresh.v === 3 && fresh.seed === seed, JSON.stringify({ v: fresh.v, seed: fresh.seed }));
    add('fresh defaults use 215 coins', fresh.coins === 215, String(fresh.coins));
    add('fresh defaults have no migration', fresh.migration === null);
    add('fresh defaults start Keeper at level 1', fresh.progression.level === 1 && fresh.progression.xp === 0 && fresh.progression.lifetimeXp === 0);
    add('fresh defaults have an empty ledger', fresh.rewards.v === 1 && Object.keys(fresh.rewards.claims).length === 0);
    add('fresh defaults do not emit reserved domains',
      ['profile', 'wallet', 'collections', 'drops', 'quests', 'cooking', 'farming', 'pets', 'housing', 'endgame']
        .every((key) => !Object.prototype.hasOwnProperty.call(fresh, key)));
    add('fresh defaults validate', schema.validate(fresh).ok);

    let generatedCalls = 0;
    const generated = schema.generateSeed({
      getRandomValues(bytes) {
        generatedCalls += 1;
        for (let i = 0; i < bytes.length; i += 1) bytes[i] = i;
      },
    });
    add('generated seed is 32 lowercase hex characters', /^sh_[0-9a-f]{32}$/.test(generated), generated);
    add('generated seed uses 16 crypto bytes', generatedCalls === 1, String(generatedCalls));
    let seedRefused = false;
    try { schema.generateSeed({}); } catch (err) { seedRefused = /getRandomValues/.test(err.message); }
    add('seed generation refuses a device without crypto', seedRefused);

    const freshRaw = await fixtureText('fresh-v3.json');
    const parsed = schema.parse(freshRaw);
    add('a valid v3 fixture parses', parsed.ok && parsed.status === 'ok', parsed.error || parsed.status);
    add('a valid v3 fixture keeps its seed', parsed.ok && parsed.save.seed === 'sh_4f8c2a91d7e04b6a9c1f3e5d7b9a2c40');
    add('a valid v3 fixture has no warnings', parsed.ok && parsed.warnings.length === 0, (parsed.warnings || []).join('; '));

    const rawV2 = await fixtureText('fresh-v2.json');
    const asV2 = schema.parse(rawV2);
    add('v2 is rejected by the v3 reader', !asV2.ok && asV2.status === schema.STATUS.UNSUPPORTED_VERSION, asV2.error);
    const future = clone(parsed.save);
    future.v = 4;
    add('v4 is future-version', !schema.normalize(future).ok && schema.normalize(future).status === schema.STATUS.FUTURE_VERSION);
    const futureContent = clone(parsed.save);
    futureContent.contentVersion = '2027.01';
    const futureResult = schema.normalize(futureContent);
    add('newer content is future-content', !futureResult.ok && futureResult.status === schema.STATUS.FUTURE_CONTENT, futureResult.error);
    const noSeed = clone(parsed.save);
    delete noSeed.seed;
    const noSeedResult = schema.normalize(noSeed);
    add('an existing v3 save without a seed is refused', !noSeedResult.ok && noSeedResult.status === schema.STATUS.INVALID_SEED);
    const badClaim = clone(parsed.save);
    badClaim.rewards.claims['reward:keeper:milestone:5'] = 'paid';
    const badClaimResult = schema.normalize(badClaim);
    add('a malformed claim record is a hard error', !badClaimResult.ok && badClaimResult.status === schema.STATUS.INVALID_CLAIM, badClaimResult.error);
    const noProgression = clone(parsed.save);
    delete noProgression.progression;
    const noProgressionResult = schema.normalize(noProgression);
    add('missing progression is invalid-shape', !noProgressionResult.ok && noProgressionResult.status === schema.STATUS.INVALID_SHAPE);

    add('empty text is empty', schema.parse('   ').status === schema.STATUS.EMPTY);
    add('bad JSON is invalid-json', schema.parse('{no').status === schema.STATUS.INVALID_JSON);
    add('a non-object root is invalid-input', schema.parse('[]').status === schema.STATUS.INVALID_INPUT);

    const bounds = clone(parsed.save);
    bounds.coins = -1;
    add('negative coins are invalid', !schema.normalize(bounds).ok);
    const floatCoins = clone(parsed.save);
    floatCoins.coins = 1.5;
    add('floating coins are invalid', !schema.normalize(floatCoins).ok);
    const badLevel = clone(parsed.save);
    badLevel.progression.level = 0;
    add('level 0 is invalid', !schema.normalize(badLevel).ok);
    const badAlloc = clone(parsed.save);
    badAlloc.progression.allocations.health = -1;
    add('negative allocations are invalid', !schema.normalize(badAlloc).ok);
    const badRange = clone(parsed.save);
    badRange.progression.level = 5;
    badRange.progression.claimed.milestoneRanges = [[5, 10]];
    const badRangeResult = schema.normalize(badRange);
    add('ranges above the level are repaired with a warning',
      badRangeResult.ok && badRangeResult.status === schema.STATUS.REPAIR_NEEDED
        && JSON.stringify(badRangeResult.save.progression.claimed.milestoneRanges) === '[]',
      JSON.stringify(badRangeResult.save && badRangeResult.save.progression.claimed.milestoneRanges));

    const repaired = clone(parsed.save);
    repaired.progression.unknown = true;
    repaired.rewards.recent = ['reward:missing'];
    const repairedResult = schema.normalize(repaired);
    add('unknown nested fields are dropped with warnings',
      repairedResult.ok && repairedResult.status === schema.STATUS.REPAIR_NEEDED
        && !Object.prototype.hasOwnProperty.call(repairedResult.save.progression, 'unknown')
        && repairedResult.save.rewards.recent.length === 0,
      repairedResult.warnings.join('; '));
    add('normalisation does not mutate its input', JSON.stringify(repaired).includes('"unknown":true'));

    const ranges = clone(parsed.save);
    ranges.progression.level = 12;
    ranges.progression.claimed.milestoneRanges = [[10, 10], [5, 5], [5, 5], [6, 9]];
    const rangeResult = schema.normalize(ranges);
    add('ranges are sorted and contiguous neighbours merge',
      rangeResult.ok && JSON.stringify(rangeResult.save.progression.claimed.milestoneRanges) === '[[5,10]]',
      JSON.stringify(rangeResult.save && rangeResult.save.progression.claimed.milestoneRanges));
    add('exact claim points expand back to the claimed levels',
      JSON.stringify(schema.claimsFromRanges([[5, 5], [10, 10]])) === '[5,10]');
    add('claim points make exact one-level ranges',
      JSON.stringify(schema.rangesFromClaims([5, 10, 5])) === '[[5,5],[10,10]]');

    const ledgerOnly = clone(parsed.save);
    ledgerOnly.progression.level = 5;
    ledgerOnly.rewards.claims['reward:keeper:milestone:5'] = { bundleVersion: 1, at: 0, source: 'migration', grantsHash: null };
    const ledgerOnlyResult = schema.normalize(ledgerOnly);
    add('a converted ledger entry repairs a missing range without paying',
      ledgerOnlyResult.ok && ledgerOnlyResult.status === schema.STATUS.REPAIR_NEEDED
        && JSON.stringify(ledgerOnlyResult.save.progression.claimed.milestoneRanges) === '[[5,5]]'
        && ledgerOnlyResult.save.coins === ledgerOnly.coins,
      ledgerOnlyResult.warnings.join('; '));

    const rangeOnly = clone(parsed.save);
    rangeOnly.progression.level = 5;
    rangeOnly.progression.claimed.milestoneRanges = [[5, 5]];
    const rangeOnlyResult = schema.normalize(rangeOnly);
    add('a converted range repairs a missing ledger entry without paying',
      rangeOnlyResult.ok && rangeOnlyResult.status === schema.STATUS.REPAIR_NEEDED
        && rangeOnlyResult.save.rewards.claims['reward:keeper:milestone:5'].source === 'system'
        && rangeOnlyResult.save.coins === rangeOnly.coins,
      rangeOnlyResult.warnings.join('; '));

    add('claim IDs validate', schema.isValidClaimId('reward:keeper:milestone:5') && !schema.isValidClaimId('keeper:5'));
    add('stable unlock IDs validate', schema.isValidUnlockId('title:meadow-scout') && schema.isValidUnlockId('cosmetic:badge-meadow'));
    add('stage IDs validate', schema.isValidStageId('stage:keeper') && !schema.isValidStageId('keeper'));
    add('reality IDs validate', schema.isValidRealityId('reality:root') && !schema.isValidRealityId('root'));
    add('checksum format is locked', schema.checksum('abc') === 'fnv1a32:1a47e90b:3', schema.checksum('abc'));
    add('projected unknown claims are flagged',
      schema.projectClaims({ rewards: { claims: { 'reward:unknown:thing': {} } } })[0].known === false);

    add('status codes are complete',
      ['ok', 'empty', 'invalid-json', 'invalid-input', 'invalid-version', 'unsupported-version',
        'future-version', 'future-content', 'invalid-shape', 'invalid-seed', 'invalid-claim',
        'repair-needed', 'write-failed'].every((key) => typeof schema.STATUS[key.toUpperCase().replace(/-/g, '_')] === 'string'));
  } catch (err) {
    add('v3 schema test ran to completion', false, err && err.message ? err.message : String(err));
  }
  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
