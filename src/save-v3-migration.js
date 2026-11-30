/* One-time, copy-on-write v2 -> v3 migration.

   The v2 key is read once and never written by this module. The draft is
   staged at `sprite-hollow.save.v3.pending`, read back and checked before it is
   promoted to `sprite-hollow.save.v3`. The live v2 bytes remain the rollback
   image, unchanged. A failed migration records a receipt and leaves v2 live. */

(function (root) {
  'use strict';

  const SAVE_KEY_V2 = 'sprite-hollow.save.v2';
  const SAVE_KEY_V3 = 'sprite-hollow.save.v3';
  const PENDING_KEY = 'sprite-hollow.save.v3.pending';
  const MIGRATION_META_KEY = 'sprite-hollow.migrate.v3';
  const QUARANTINE_PREFIX = 'sprite-hollow.quarantine.';
  const ENGINE = (root.SaveSchemaV3 && root.SaveSchemaV3.ENGINE) || 'v2-to-v3.0';
  const CONVERTED_MILESTONE = root.SaveSchemaV3.CONVERTED_MILESTONE;
  const CONVERTED_CLAIM = root.SaveSchemaV3.CONVERTED_CLAIM;
  const SEED = /^sh_[0-9a-f]{32}$/;

  function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function integer(value, fallback = 0) {
    const n = Number(value);
    return Number.isSafeInteger(n) ? n : fallback;
  }

  function bounded(value, min, max, fallback) {
    const n = integer(value, fallback);
    return n < min || n > max ? fallback : n;
  }

  function text(value, fallback = '') {
    return typeof value === 'string' ? value : fallback;
  }

  function storageOf(storage) {
    if (storage) return storage;
    try { return root.localStorage || null; } catch (err) { return null; }
  }

  function readKey(storage, key) {
    const box = storageOf(storage);
    if (!box) return null;
    try { return box.getItem(key); } catch (err) { return null; }
  }

  function writeKey(storage, key, value) {
    const box = storageOf(storage);
    if (!box) return false;
    try {
      box.setItem(key, value);
      return true;
    } catch (err) {
      return false;
    }
  }

  function removeKey(storage, key) {
    const box = storageOf(storage);
    if (!box) return false;
    try {
      box.removeItem(key);
      return true;
    } catch (err) {
      return false;
    }
  }

  function checksum(raw) {
    return root.SaveSchemaV3.checksum(raw);
  }

  function sourceBytes(raw) {
    const value = checksum(raw);
    return integer(value.split(':')[2], 0);
  }

  function seedFor(options = {}) {
    if (typeof options.seed === 'string' && SEED.test(options.seed)) return options.seed;
    return root.SaveSchemaV3.generateSeed(options.crypto);
  }

  function contentVersion(options = {}) {
    return typeof options.contentVersion === 'string'
      ? options.contentVersion
      : root.SaveSchemaV3.CONTENT_VERSION;
  }

  function slugify(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 72);
  }

  /* The v2 Keeper belongs to long-game data, so migration reuses its cleaner
     rather than keeping a second copy of the level, XP and claim rules. */
  function keeperFacts(v2) {
    const long = isPlainObject(v2.longGame) ? v2.longGame : {};
    /* The v2 game seeds a missing Keeper from lifetime play; the migration has
       to use the same seed or the same save gains a different progression
       depending on which reader loaded it. */
    const seedXp = typeof root.longGameLegacyXp === 'function'
      ? root.longGameLegacyXp(v2.stats)
      : 0;
    const keeper = root.keeperClean(isPlainObject(long.keeper) ? long.keeper : null, seedXp);
    const titles = keeper.claims
      .map((level) => root.keeperMilestoneFor(level))
      .filter(Boolean)
      .map((row) => `title:${slugify(row.title)}`)
      .filter((id) => /^title:[a-z0-9][a-z0-9-]{0,79}$/.test(id));
    const unlocks = Array.from(new Set([
      ...keeper.cosmetics.map((key) => `cosmetic:${key}`),
      ...titles,
    ]));
    const spent = root.KEEPER_STAT_KEYS.reduce((sum, key) => sum + keeper.allocations[key], 0);
    return {
      level: keeper.level,
      xp: keeper.xp,
      lifetimeXp: keeper.totalXp,
      allocations: keeper.allocations,
      spent,
      statPoints: keeper.statPoints,
      attributePoints: Math.max(0, keeper.statPoints - spent),
      claims: keeper.claims,
      cosmetics: keeper.cosmetics,
      unlocks,
    };
  }

  function buildDraft(v2, options = {}) {
    if (!isPlainObject(v2)) throw new Error('The v2 save must be an object.');
    const facts = keeperFacts(v2);
    const draft = clone(v2);
    draft.v = 3;
    draft.contentVersion = contentVersion(options);
    draft.seed = seedFor(options);
    draft.migration = {
      from: 2,
      to: 3,
      at: bounded(options.now, 0, Number.MAX_SAFE_INTEGER, 0),
      sourceKey: SAVE_KEY_V2,
      sourceChecksum: text(options.sourceChecksum, checksum(JSON.stringify(v2))),
      sourceBytes: bounded(options.sourceBytes, 0, Number.MAX_SAFE_INTEGER, sourceBytes(JSON.stringify(v2))),
      engine: text(options.engine, ENGINE),
      attempt: Math.max(1, integer(options.attempt, 1)),
      status: 'complete',
    };
    const ranges = root.SaveSchemaV3.rangesFromClaims(facts.claims);
    const claims = {};
    if (facts.claims.includes(CONVERTED_MILESTONE)) {
      claims[CONVERTED_CLAIM] = {
        bundleVersion: 1,
        at: 0,
        source: 'migration',
        grantsHash: null,
      };
    }
    const progression = root.SaveSchemaV3.defaultProgression();
    progression.level = facts.level;
    progression.xp = facts.xp;
    progression.lifetimeXp = facts.lifetimeXp;
    progression.points.attribute = facts.attributePoints;
    progression.allocations = facts.allocations;
    progression.unlocks = facts.unlocks;
    progression.claimed.milestoneRanges = ranges;
    progression.claimed.lastClaimId = facts.claims.includes(CONVERTED_MILESTONE) ? CONVERTED_CLAIM : null;
    draft.progression = progression;

    const rewards = root.SaveSchemaV3.defaultRewards();
    rewards.claims = claims;
    rewards.recent = facts.claims.includes(CONVERTED_MILESTONE) ? [CONVERTED_CLAIM] : [];
    draft.rewards = rewards;
    return { draft, facts };
  }

  function receipt(status, options = {}) {
    return {
      status,
      at: bounded(options.now, 0, Number.MAX_SAFE_INTEGER, 0),
      engine: text(options.engine, ENGINE),
      sourceChecksum: text(options.sourceChecksum, ''),
      sourceBytes: bounded(options.sourceBytes, 0, Number.MAX_SAFE_INTEGER, 0),
      attempt: Math.max(1, integer(options.attempt, 1)),
      stage: text(options.stage, ''),
      reason: text(options.reason, ''),
      restoreKey: text(options.restoreKey, ''),
    };
  }

  function failure(status, error, extra = {}) {
    return Object.assign({
      ok: false,
      status,
      error,
      errors: [error],
      save: null,
      fromVersion: 2,
      toVersion: 3,
      changed: false,
      warnings: [],
      receipt: receipt('failed', extra),
    }, extra);
  }

  function migrateV2ToV3(raw, options = {}) {
    if (typeof raw !== 'string' || !raw.trim()) {
      return failure('empty', 'There is no v2 save to migrate.', options);
    }
    const sourceChecksum = checksum(raw);
    const bytes = sourceBytes(raw);
    const checked = root.SaveSchema && typeof root.SaveSchema.parse === 'function'
      ? root.SaveSchema.parse(raw)
      : null;
    if (!checked) return failure('v2-reader-missing', 'The v2 schema reader is not available.', options);
    if (!checked.ok) {
      return failure('v2-unreadable', checked.error || 'The v2 save is not readable.', Object.assign({}, options, {
        sourceChecksum,
        sourceBytes: bytes,
        stage: 'read-v2',
      }));
    }
    let built;
    try {
      built = buildDraft(checked.save, Object.assign({}, options, {
        sourceChecksum,
        sourceBytes: bytes,
      }));
    } catch (error) {
      return failure('invalid-draft', error && error.message ? error.message : 'The v3 draft could not be built.', Object.assign({}, options, {
        sourceChecksum,
        sourceBytes: bytes,
        stage: 'build-draft',
      }));
    }
    const result = root.SaveSchemaV3.normalize(built.draft, { now: options.now });
    if (!result.ok) {
      return failure(result.status || 'invalid-shape', result.error || 'The v3 draft did not validate.', Object.assign({}, options, {
        sourceChecksum,
        sourceBytes: bytes,
        stage: 'validate-draft',
        errors: result.errors || [],
        warnings: result.warnings || [],
      }));
    }
    const receiptData = receipt('complete', Object.assign({}, options, {
      sourceChecksum,
      sourceBytes: bytes,
      stage: 'complete',
    }));
    receiptData.facts = {
      level: built.facts.level,
      claims: built.facts.claims.slice(),
      rewardClaims: Object.keys(result.save.rewards.claims).length,
    };
    return {
      ok: true,
      status: 'ok',
      error: '',
      errors: [],
      save: result.save,
      fromVersion: 2,
      toVersion: 3,
      changed: true,
      warnings: result.warnings || [],
      sourceChecksum,
      sourceBytes: bytes,
      receipt: receiptData,
    };
  }

  function quarantineV3(storage, raw, reason = '', at = 0) {
    const key = `${QUARANTINE_PREFIX}v3.${bounded(at, 0, Number.MAX_SAFE_INTEGER, 0)}`;
    if (typeof raw === 'string') writeKey(storage, key, raw);
    return key;
  }

  function writeV3Pending(storage, save) {
    const raw = typeof save === 'string' ? save : JSON.stringify(save);
    if (!writeKey(storage, PENDING_KEY, raw)) return { ok: false, status: 'write-failed', key: PENDING_KEY, raw };
    const readback = readKey(storage, PENDING_KEY);
    if (readback !== raw) return { ok: false, status: 'readback-failed', key: PENDING_KEY, raw };
    return { ok: true, status: 'ok', key: PENDING_KEY, raw, checksum: checksum(raw), bytes: sourceBytes(raw) };
  }

  function readBackV3(raw) {
    if (typeof raw !== 'string') return { ok: false, status: 'empty', error: 'No v3 payload to read.' };
    return root.SaveSchemaV3.parse(raw);
  }

  function promoteV3Pending(storage, options = {}) {
    const raw = readKey(storage, PENDING_KEY);
    if (!raw) return { ok: false, status: 'empty', error: 'No pending v3 save.' };
    const checked = readBackV3(raw);
    if (!checked.ok) {
      quarantineV3(storage, raw, checked.error || 'pending v3 did not validate', options.now);
      removeKey(storage, PENDING_KEY);
      const failed = receipt('failed', Object.assign({}, options, {
        stage: 'pending-readback',
        reason: checked.error || 'pending v3 did not validate',
      }));
      writeKey(storage, MIGRATION_META_KEY, JSON.stringify(failed));
      return { ok: false, status: checked.status || 'invalid-shape', error: checked.error, receipt: failed };
    }
    if (!writeKey(storage, SAVE_KEY_V3, raw)) {
      const failed = receipt('failed', Object.assign({}, options, {
        stage: 'live-write',
        reason: 'The validated v3 save could not be written.',
      }));
      writeKey(storage, MIGRATION_META_KEY, JSON.stringify(failed));
      return { ok: false, status: 'write-failed', error: failed.reason, receipt: failed };
    }
    const live = readKey(storage, SAVE_KEY_V3);
    const liveChecked = readBackV3(live);
    if (live !== raw || !liveChecked.ok) {
      quarantineV3(storage, live, 'live v3 readback failed', options.now);
      removeKey(storage, SAVE_KEY_V3);
      const failed = receipt('failed', Object.assign({}, options, {
        stage: 'live-readback',
        reason: liveChecked.error || 'live v3 readback did not match',
      }));
      writeKey(storage, MIGRATION_META_KEY, JSON.stringify(failed));
      return { ok: false, status: 'readback-failed', error: failed.reason, receipt: failed };
    }
    removeKey(storage, PENDING_KEY);
    const complete = receipt('complete', Object.assign({}, options, { stage: 'complete' }));
    writeKey(storage, MIGRATION_META_KEY, JSON.stringify(complete));
    return { ok: true, status: 'ok', save: liveChecked.save, raw: live, receipt: complete };
  }

  function restorePoint(raw, options = {}) {
    if (typeof options.restorePoint === 'function') {
      try { return options.restorePoint(raw, 'pre-v3'); } catch (err) { /* fall through */ }
    }
    if (root.SaveIntegrity && typeof root.SaveIntegrity.createRestorePoint === 'function') {
      try { return root.SaveIntegrity.createRestorePoint(raw, 'pre-v3'); } catch (err) { /* v2 itself is still frozen */ }
    }
    return null;
  }

  function migrateV2ToV3Store(storage, options = {}) {
    const v2raw = readKey(storage, SAVE_KEY_V2);
    if (!v2raw) return failure('empty', 'There is no v2 save to migrate.', options);
    const existingRaw = readKey(storage, SAVE_KEY_V3);
    const existing = readBackV3(existingRaw);
    if (existing.ok) {
      const conflict = v3Conflict(v2raw, existingRaw);
      if (conflict.conflict) {
        return {
          ok: false,
          status: 'conflict',
          error: 'The v2 save was written after the v3 migration; choose which copy to keep.',
          save: null,
          conflict,
          warnings: [],
        };
      }
      return { ok: true, status: 'already-v3', save: existing.save, skipped: true, warnings: existing.warnings || [] };
    }
    if (existingRaw) {
      const quarantineKey = quarantineV3(storage, existingRaw, existing.error || 'v3 did not validate', options.now);
      const failed = receipt('failed', Object.assign({}, options, {
        stage: 'read-v3',
        reason: existing.error || 'v3 did not validate',
      }));
      writeKey(storage, MIGRATION_META_KEY, JSON.stringify(failed));
      return {
        ok: false,
        status: 'v3-unreadable',
        error: existing.error || 'The live v3 save is not readable; v2 remains live.',
        quarantineKey,
        receipt: failed,
        warnings: existing.warnings || [],
      };
    }
    const migrated = migrateV2ToV3(v2raw, options);
    if (!migrated.ok) {
      writeKey(storage, MIGRATION_META_KEY, JSON.stringify(migrated.receipt));
      return migrated;
    }
    const restoreKey = restorePoint(v2raw, options);
    const pending = writeV3Pending(storage, migrated.save);
    if (!pending.ok) {
      quarantineV3(storage, pending.raw, pending.status, options.now);
      removeKey(storage, PENDING_KEY);
      const failed = receipt('failed', Object.assign({}, options, {
        stage: 'pending-write',
        reason: pending.status,
        sourceChecksum: migrated.sourceChecksum,
        sourceBytes: migrated.sourceBytes,
      }));
      writeKey(storage, MIGRATION_META_KEY, JSON.stringify(failed));
      return Object.assign({}, migrated, { ok: false, status: 'write-failed', error: failed.reason, receipt: failed });
    }
    const promoted = promoteV3Pending(storage, Object.assign({}, options, {
      sourceChecksum: migrated.sourceChecksum,
      sourceBytes: migrated.sourceBytes,
    }));
    if (!promoted.ok) {
      return Object.assign({}, migrated, {
        ok: false,
        status: promoted.status || 'write-failed',
        error: promoted.error || 'The v3 save could not be promoted.',
        receipt: promoted.receipt || migrated.receipt,
      });
    }
    const complete = Object.assign({}, promoted.receipt, {
      sourceChecksum: migrated.sourceChecksum,
      sourceBytes: migrated.sourceBytes,
      restoreKey: restoreKey || '',
      facts: migrated.receipt.facts,
    });
    writeKey(storage, MIGRATION_META_KEY, JSON.stringify(complete));
    return Object.assign({}, migrated, {
      save: promoted.save,
      receipt: complete,
      storage: {
        v2Key: SAVE_KEY_V2,
        v3Key: SAVE_KEY_V3,
        pendingKey: PENDING_KEY,
        metaKey: MIGRATION_META_KEY,
        restoreKey: restoreKey || null,
      },
    });
  }

  /* Read-only status for the shadow phase. The v2 key stays authoritative;
     this only says whether a copy can be staged, is already staged, or has
     drifted because v2 was written after the copy. */
  function shadowStatus(storage) {
    const v2raw = readKey(storage, SAVE_KEY_V2);
    const v3raw = readKey(storage, SAVE_KEY_V3);
    const metaRaw = readKey(storage, MIGRATION_META_KEY);
    const v2 = v2raw && root.SaveSchema && typeof root.SaveSchema.parse === 'function'
      ? root.SaveSchema.parse(v2raw) : null;
    const v3 = v3raw ? readBackV3(v3raw) : null;
    const conflict = v2raw && v3raw ? v3Conflict(v2raw, v3raw) : null;
    let meta = null;
    if (metaRaw) {
      try { meta = JSON.parse(metaRaw); } catch (err) { meta = null; }
    }
    const v2Readable = !!(v2 && v2.ok);
    const v3Readable = !!(v3 && v3.ok);
    const v3Present = !!v3raw;
    const v2Present = !!v2raw;
    const canStage = v2Present && v2Readable && !v3Present;
    let status = 'missing-v2';
    if (v2Present && !v2Readable) status = 'v2-unreadable';
    else if (canStage) status = 'ready-to-stage';
    else if (v3Present && !v3Readable) status = 'v3-unreadable';
    else if (v3Present && conflict && conflict.conflict) status = 'staged-with-conflict';
    else if (v3Present) status = 'staged';
    return {
      v2Present,
      v3Present,
      v2Readable,
      v3Readable,
      v3Status: v3 && v3.status ? v3.status : '',
      canStage,
      status,
      conflict: !!(conflict && conflict.conflict),
      conflictReason: conflict ? conflict.reason : '',
      v2SavedAt: conflict ? conflict.v2SavedAt : 0,
      v3At: conflict ? conflict.v3At : 0,
      meta: meta && typeof meta === 'object' ? meta : null,
    };
  }

  function v3Conflict(v2raw, v3raw) {
    const v2 = root.SaveSchema && typeof root.SaveSchema.parse === 'function' ? root.SaveSchema.parse(v2raw) : null;
    const v3 = readBackV3(v3raw);
    if (!v2 || !v2.ok || !v3.ok) {
      return { conflict: false, reason: 'unreadable', v2: v2 && v2.ok ? v2.save : null, v3: v3.ok ? v3.save : null };
    }
    const v2SavedAt = integer(v2.save.savedAt, 0);
    const v3At = integer(v3.save.migration && v3.save.migration.at, 0);
    return {
      conflict: v2SavedAt > v3At,
      reason: v2SavedAt > v3At ? 'v2-newer' : 'v3-newest',
      v2SavedAt,
      v3At,
      choices: ['v3', 'v2', 'export'],
      v2: v2.save,
      v3: v3.save,
    };
  }

  const SaveV3Migration = Object.freeze({
    SAVE_KEY_V2,
    SAVE_KEY_V3,
    PENDING_KEY,
    MIGRATION_META_KEY,
    QUARANTINE_PREFIX,
    ENGINE,
    CONVERTED_MILESTONE,
    CONVERTED_CLAIM,
    checksum,
    sourceBytes,
    keeperFacts,
    buildDraft,
    migrateV2ToV3,
    migrateV2ToV3Store,
    quarantineV3,
    writeV3Pending,
    readBackV3,
    promoteV3Pending,
    v3Conflict,
    shadowStatus,
    readKey,
    writeKey,
    removeKey,
  });

  root.SaveV3Migration = SaveV3Migration;
})(typeof globalThis !== 'undefined' ? globalThis : this);
