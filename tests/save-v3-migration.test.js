/* v2 -> v3 copy-on-write migration checks. The v2 fixture bytes are read once
   and are never the destination of a write. */

async function runSaveV3MigrationTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const fixture = async (name) => {
    const response = await fetch(`/tests/fixtures/saves/v3/${name}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`could not load ${name}: HTTP ${response.status}`);
    return response.text();
  };
  const fixtureJson = async (name) => JSON.parse(await fixture(name));
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const seed = `sh_${'b'.repeat(32)}`;
  const now = 1764374400000;

  function fakeStorage(initial = {}) {
    const map = new Map(Object.entries(initial));
    const writes = [];
    return {
      writes,
      getItem(key) { return map.has(key) ? map.get(key) : null; },
      setItem(key, value) { writes.push(key); map.set(key, String(value)); },
      removeItem(key) { writes.push(key); map.delete(key); },
      has(key) { return map.has(key); },
      value(key) { return map.has(key) ? map.get(key) : null; },
      keys() { return Array.from(map.keys()); },
    };
  }

  try {
    const migration = globalThis.SaveV3Migration;
    const v2Schema = globalThis.SaveSchema;
    const v3Schema = globalThis.SaveSchemaV3;
    add('migration module is exported', !!migration && !!v2Schema && !!v3Schema);
    if (!migration || !v2Schema || !v3Schema) return { pass: false, checks };
    add('migration module is frozen', Object.isFrozen(migration));
    add('v3 keys are separate from v2',
      migration.SAVE_KEY_V3 === 'sprite-hollow.save.v3'
        && migration.PENDING_KEY === 'sprite-hollow.save.v3.pending'
        && migration.SAVE_KEY_V2 === 'sprite-hollow.save.v2');

    const manifest = await fixtureJson('manifest.json');
    const names = Object.keys(manifest.files).filter((name) => name !== 'manifest.json'
      && (name.endsWith('.json') || name.endsWith('.txt')));
    const raws = {};
    for (const name of names) raws[name] = await fixture(name);
    add('fixture manifest locks every fixture byte length',
      names.every((name) => raws[name].length === manifest.files[name].bytes),
      names.filter((name) => raws[name].length !== manifest.files[name].bytes).join(', '));
    add('fixture manifest checksums match the pure checksum',
      names.every((name) => v3Schema.checksum(raws[name]) === manifest.files[name].fnv1a32),
      names.filter((name) => v3Schema.checksum(raws[name]) !== manifest.files[name].fnv1a32).join(', '));

    const validV2 = ['fresh-v2.json', 'keeper-5-claimed-v2.json', 'keeper-12-unclaimed-10-v2.json',
      'keeper-all-claimed-v2.json', 'legacy-leaf-home-v2.json', 'legacy-weather-off-v2.json'];
    add('every valid v2 fixture passes the v2 reader',
      validV2.every((name) => {
        const result = v2Schema.parse(raws[name]);
        return result.ok && result.fromVersion === 2;
      }),
      validV2.filter((name) => !v2Schema.parse(raws[name]).ok).join(', '));

    const migrated = {};
    for (const name of validV2) {
      const result = migration.migrateV2ToV3(raws[name], { seed, now, attempt: 1 });
      migrated[name] = result;
      add(`${name} migrates`, result.ok, result.error || '');
      if (!result.ok) continue;
      add(`${name} becomes v3`, result.save.v === 3 && result.save.seed === seed);
      add(`${name} records a complete migration receipt`,
        result.save.migration.from === 2 && result.save.migration.to === 3
          && result.save.migration.at === now && result.save.migration.status === 'complete'
          && result.save.migration.engine === 'v2-to-v3.0'
          && result.save.migration.attempt === 1);
      add(`${name} hashes the exact v2 bytes`,
        result.sourceChecksum === v3Schema.checksum(raws[name])
          && result.receipt.sourceChecksum === result.sourceChecksum
          && result.sourceBytes === manifest.files[name].bytes);
      const reparsed = v3Schema.parse(JSON.stringify(result.save));
      add(`${name} survives a v3 round-trip`, reparsed.ok, reparsed.error || '');
      const v2 = v2Schema.parse(raws[name]);
      add(`${name} keeps every v2 root key`,
        Object.keys(v2.save).every((key) => Object.prototype.hasOwnProperty.call(result.save, key)),
        Object.keys(v2.save).filter((key) => !Object.prototype.hasOwnProperty.call(result.save, key)).join(', '));
      add(`${name} does not add reserved empty domains`,
        ['profile', 'wallet', 'collections', 'drops', 'quests', 'cooking', 'farming', 'pets', 'housing', 'endgame']
          .every((key) => !Object.prototype.hasOwnProperty.call(result.save, key)));
    }

    const fresh = migrated['fresh-v2.json'];
    add('a v2 save with no Keeper starts v3 at level 1 with its lifetime seed',
      fresh.ok && fresh.save.progression.level === 1 && fresh.save.progression.xp === 44
        && fresh.save.progression.lifetimeXp === 44 && fresh.save.rewards.recent.length === 0);
    add('a v2 save with no Keeper has no paid ledger entries', fresh.ok && Object.keys(fresh.save.rewards.claims).length === 0);

    const claimed = migrated['keeper-5-claimed-v2.json'];
    add('Keeper level 5 maps to progression',
      claimed.ok && claimed.save.progression.level === 5 && claimed.save.progression.xp === 10
        && claimed.save.progression.lifetimeXp === 812);
    add('claimed level 5 writes the exact milestone range',
      claimed.ok && JSON.stringify(claimed.save.progression.claimed.milestoneRanges) === '[[5,5]]');
    add('claimed level 5 seeds the ledger once',
      claimed.ok && claimed.save.rewards.claims['reward:keeper:milestone:5'].source === 'migration'
        && claimed.save.rewards.claims['reward:keeper:milestone:5'].at === 0
        && claimed.save.rewards.recent[0] === 'reward:keeper:milestone:5');
    add('claimed level 5 derives its title and cosmetic unlock',
      claimed.ok && claimed.save.progression.unlocks.includes('title:meadow-scout')
        && claimed.save.progression.unlocks.includes('cosmetic:badge-meadow'));
    add('unclaimed milestone levels do not get ledger entries',
      claimed.ok && Object.keys(claimed.save.rewards.claims).length === 1);

    const mid = migrated['keeper-12-unclaimed-10-v2.json'];
    add('level 12 keeps its XP and carries spent allocations',
      mid.ok && mid.save.progression.level === 12 && mid.save.progression.xp === 20
        && mid.save.progression.lifetimeXp === 1600
        && mid.save.progression.allocations.health === 1
        && mid.save.progression.allocations.damage === 1
        && mid.save.progression.points.attribute === 1);
    add('unclaimed level 10 is not converted into a ledger claim',
      mid.ok && !mid.save.rewards.claims['reward:keeper:milestone:10']
        && JSON.stringify(mid.save.progression.claimed.milestoneRanges) === '[[5,5]]');

    const high = migrated['keeper-all-claimed-v2.json'];
    add('a high-level save keeps every exact milestone range',
      high.ok && JSON.stringify(high.save.progression.claimed.milestoneRanges) === '[[5,5],[10,10],[25,25],[50,50],[500000,500000]]',
      JSON.stringify(high.save && high.save.progression.claimed.milestoneRanges));
    add('only the level-5 milestone becomes a reward bundle',
      high.ok && Object.keys(high.save.rewards.claims).length === 1
        && !!high.save.rewards.claims['reward:keeper:milestone:5']
        && !high.save.rewards.claims['reward:keeper:milestone:10']);
    add('all claimed titles are retained as unlocks',
      high.ok && ['title:meadow-scout', 'title:hollow-ranger', 'title:relic-seeker', 'title:hollow-champion', 'title:the-infinite-keeper']
        .every((id) => high.save.progression.unlocks.includes(id)));

    const leaf = migrated['legacy-leaf-home-v2.json'];
    add('legacy leaf homes are folded once by the v2 reader',
      leaf.ok && !Object.prototype.hasOwnProperty.call(leaf.save, 'leafHomes')
        && leaf.save.speciesHomes['current-bloom'].tier === 'heartwood'
        && leaf.save.speciesHomes['current-bloom'].taps.fruit === 1200);
    const weather = migrated['legacy-weather-off-v2.json'];
    add('legacy weatherOff is folded once by the v2 reader',
      weather.ok && weather.save.world.weather === 'off'
        && !Object.prototype.hasOwnProperty.call(weather.save.world, 'weatherOff'));

    const v2Before = raws['keeper-5-claimed-v2.json'];
    migration.migrateV2ToV3(v2Before, { seed, now });
    add('migration does not mutate the raw v2 string', raws['keeper-5-claimed-v2.json'] === v2Before);
    const v2Object = v2Schema.parse(v2Before).save;
    const objectBefore = JSON.stringify(v2Object);
    migration.keeperFacts(v2Object);
    add('migration does not mutate the parsed v2 object', JSON.stringify(v2Object) === objectBefore);

    const withUnknown = JSON.parse(raws['keeper-5-claimed-v2.json']);
    withUnknown.customTop = { kept: true };
    const unknownResult = migration.migrateV2ToV3(JSON.stringify(withUnknown), { seed, now });
    add('unknown top-level v2 keys are preserved',
      unknownResult.ok && unknownResult.save.customTop && unknownResult.save.customTop.kept === true);

    const storage = fakeStorage({ [migration.SAVE_KEY_V2]: raws['keeper-5-claimed-v2.json'] });
    let restore = null;
    const stored = migration.migrateV2ToV3Store(storage, {
      seed, now,
      restorePoint(raw, label) { restore = { raw, label }; return 'restore:pre-v3'; },
    });
    add('store migration succeeds', stored.ok && stored.status === 'ok', stored.error || stored.status);
    add('store migration leaves the v2 bytes untouched',
      storage.value(migration.SAVE_KEY_V2) === raws['keeper-5-claimed-v2.json']);
    add('store migration never writes the v2 key',
      !storage.writes.includes(migration.SAVE_KEY_V2), storage.writes.join(', '));
    add('store migration creates a pre-v3 restore point', restore && restore.label === 'pre-v3'
      && restore.raw === raws['keeper-5-claimed-v2.json']);
    add('store migration removes the pending key', !storage.has(migration.PENDING_KEY));
    add('store migration leaves a valid live v3 key', !!storage.value(migration.SAVE_KEY_V3)
      && v3Schema.parse(storage.value(migration.SAVE_KEY_V3)).ok);
    add('store migration records a complete receipt', (() => {
      const receipt = JSON.parse(storage.value(migration.MIGRATION_META_KEY) || '{}');
      return receipt.status === 'complete' && receipt.sourceChecksum === stored.sourceChecksum;
    })());

    const shadow = migration.shadowStatus(storage);
    add('shadow status reports both sides after staging',
      shadow.v2Present && shadow.v3Present && shadow.v2Readable && shadow.v3Readable
        && shadow.status === 'staged' && shadow.canStage === false);
    const ready = migration.shadowStatus(fakeStorage({ [migration.SAVE_KEY_V2]: raws['keeper-5-claimed-v2.json'] }));
    add('shadow status says a fresh v2 can be staged',
      ready.status === 'ready-to-stage' && ready.canStage === true && !ready.v3Present);
    const unreadable = migration.shadowStatus(fakeStorage({ [migration.SAVE_KEY_V2]: raws['corrupt-v2.txt'] }));
    add('shadow status refuses an unreadable v2',
      unreadable.status === 'v2-unreadable' && unreadable.canStage === false);

    const second = migration.migrateV2ToV3Store(storage, { seed: `sh_${'c'.repeat(32)}`, now: now + 10 });
    add('a valid live v3 is not migrated again', second.ok && second.status === 'already-v3' && second.skipped === true);
    add('a second migration does not change the live v3 bytes',
      v3Schema.parse(storage.value(migration.SAVE_KEY_V3)).ok
        && JSON.stringify(v3Schema.parse(storage.value(migration.SAVE_KEY_V3)).save) === JSON.stringify(stored.save));

    const newerV2 = JSON.parse(raws['keeper-5-claimed-v2.json']);
    newerV2.savedAt = now + 5000;
    storage.setItem(migration.SAVE_KEY_V2, JSON.stringify(newerV2));
    const conflict = migration.migrateV2ToV3Store(storage, { seed, now: now + 10000 });
    add('a v2 written after migration raises the conflict rule',
      !conflict.ok && conflict.status === 'conflict' && conflict.conflict.conflict === true,
      JSON.stringify(conflict.conflict || conflict));
    const drifted = migration.shadowStatus(storage);
    add('shadow status reports a v2 written after the copy',
      drifted.status === 'staged-with-conflict' && drifted.conflict === true
        && drifted.conflictReason === 'v2-newer' && drifted.canStage === false);
    add('the conflict surface offers both copies and export',
      conflict.conflict.choices.join(',') === 'v3,v2,export');

    const pendingStorage = fakeStorage({
      [migration.PENDING_KEY]: raws['corrupt-v3.txt'],
    });
    const pending = migration.promoteV3Pending(pendingStorage, { now: now + 20000 });
    add('a malformed pending payload is quarantined, not promoted',
      !pending.ok && pending.status === 'invalid-claim' && !pendingStorage.has(migration.PENDING_KEY));
    add('a malformed pending payload leaves a failed receipt',
      JSON.parse(pendingStorage.value(migration.MIGRATION_META_KEY) || '{}').status === 'failed');
    add('a malformed pending payload leaves a quarantine copy',
      pendingStorage.keys().some((key) => key.startsWith(migration.QUARANTINE_PREFIX)));

    const corruptV2 = fakeStorage({ [migration.SAVE_KEY_V2]: raws['corrupt-v2.txt'] });
    const refused = migration.migrateV2ToV3Store(corruptV2, { seed, now });
    add('corrupt v2 fails without creating v3',
      !refused.ok && refused.status === 'v2-unreadable'
        && !corruptV2.has(migration.SAVE_KEY_V3) && !corruptV2.has(migration.PENDING_KEY));
    add('corrupt v3 is a hard invalid-claim', (() => {
      const result = v3Schema.parse(raws['corrupt-v3.txt']);
      return !result.ok && result.status === v3Schema.STATUS.INVALID_CLAIM;
    })());
    const corruptV3 = fakeStorage({
      [migration.SAVE_KEY_V2]: raws['keeper-5-claimed-v2.json'],
      [migration.SAVE_KEY_V3]: raws['corrupt-v3.txt'],
    });
    const unreadableV3 = migration.migrateV2ToV3Store(corruptV3, { seed, now });
    add('an unreadable live v3 is quarantined before v2 fallback',
      !unreadableV3.ok && unreadableV3.status === 'v3-unreadable'
        && corruptV3.keys().some((key) => key.startsWith(migration.QUARANTINE_PREFIX))
        && corruptV3.value(migration.SAVE_KEY_V3) === raws['corrupt-v3.txt']
        && corruptV3.value(migration.SAVE_KEY_V2) === raws['keeper-5-claimed-v2.json']);
    add('the v3 reader never reuses the v2 key', migration.SAVE_KEY_V3 !== migration.SAVE_KEY_V2);
  } catch (err) {
    add('v3 migration test ran to completion', false, err && err.message ? err.message : String(err));
  }
  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
