/* Pure v3 save schema, defaults and validation.

   This file deliberately has no DOM, storage, clock, network or game-data
   dependency. The v3 save is still a v2 payload: every v2 root key stays where
   it was, and the v3 envelope adds only the seed, migration receipt,
   progression and reward ledger.

   `SaveSchema` remains the v2 reader and is not changed by this file. A v3
   payload is read through this module only; a v2 payload is read through
   SaveSchema and then moved by save-v3-migration.js. */

(function (root) {
  'use strict';

  const VERSION = 3;
  const CONTENT_VERSION = '2026.11';
  const ENGINE = 'v2-to-v3.0';
  const MAX_SAFE = Number.MAX_SAFE_INTEGER;
  const MAX_COINS = 1000000000000;
  const MAX_LEVEL = 1000000000;
  const MAX_POINTS = 1000000000;
  const MAX_MASTERY = 1000000;
  const MAX_UNLOCKS = 1000;
  const MAX_RANGES = 256;
  const MAX_CLAIMS = 2000;
  const MAX_RECENT = 50;
  const CLAIM_ID = /^reward:[a-z0-9][a-z0-9:_-]{0,95}$/;
  const STAGE_ID = /^stage:[a-z0-9][a-z0-9:_-]{0,63}$/;
  const REALITY_ID = /^reality:[a-z0-9][a-z0-9:_-]{0,63}$/;
  const UNLOCK_ID = /^[a-z]+:[a-z0-9][a-z0-9:_-]{0,79}$/;
  const SEED = /^sh_[0-9a-f]{32}$/;
  const CONTENT = /^\d{4}\.\d{2}(\.\d{1,3})?$/;
  const GRANTS_HASH = /^fnv1a32:[0-9a-f]{8}:\d+$/;
  const CLAIM_SOURCES = ['migration', 'keeper', 'quest', 'drop', 'event', 'collection', 'system'];
  const KEEPER_ALLOCATIONS = ['health', 'damage', 'mana', 'stamina'];
  const KEEPER_POINTS = ['skill', 'talent', 'attribute'];
  const MASTERY_KEYS = ['cooking', 'gardening', 'fishing'];
  const CONVERTED_MILESTONE = 5;
  function milestoneClaimId(level) {
    const value = Math.max(1, Math.floor(Number(level) || 1));
    return `reward:keeper:milestone:${value}`;
  }
  const CONVERTED_CLAIM = milestoneClaimId(CONVERTED_MILESTONE);

  const STATUS = Object.freeze({
    OK: 'ok',
    EMPTY: 'empty',
    INVALID_JSON: 'invalid-json',
    INVALID_INPUT: 'invalid-input',
    INVALID_VERSION: 'invalid-version',
    UNSUPPORTED_VERSION: 'unsupported-version',
    FUTURE_VERSION: 'future-version',
    FUTURE_CONTENT: 'future-content',
    INVALID_SHAPE: 'invalid-shape',
    INVALID_SEED: 'invalid-seed',
    INVALID_CLAIM: 'invalid-claim',
    REPAIR_NEEDED: 'repair-needed',
    WRITE_FAILED: 'write-failed',
  });

  function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function integer(value) {
    const n = Number(value);
    return Number.isSafeInteger(n) ? n : null;
  }

  function bounded(value, min, max, fallback) {
    const n = integer(value);
    if (n === null || n < min || n > max) return fallback;
    return n;
  }

  function text(value) {
    return typeof value === 'string' ? value : '';
  }

  function versionOf(value) {
    if (!isPlainObject(value)) return null;
    const raw = value.v;
    if (raw === undefined || raw === null || raw === '') return null;
    if (typeof raw === 'number') return Number.isInteger(raw) && raw >= 0 ? raw : null;
    if (typeof raw === 'string' && /^\d+$/.test(raw.trim())) return Number(raw.trim());
    return null;
  }

  function compareContent(a, b) {
    const left = String(a || '').split('.').map((part) => Number(part) || 0);
    const right = String(b || '').split('.').map((part) => Number(part) || 0);
    const length = Math.max(left.length, right.length);
    for (let i = 0; i < length; i += 1) {
      const diff = (left[i] || 0) - (right[i] || 0);
      if (diff) return diff;
    }
    return 0;
  }

  function bytesOf(raw) {
    if (typeof TextEncoder === 'function') return new TextEncoder().encode(raw);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i) & 0xff;
    return out;
  }

  /* FNV-1a over the UTF-8 bytes, with the byte length kept beside the digest.
     The length makes a truncated copy fail even before the digest is compared. */
  function checksum(raw) {
    const bytes = bytesOf(String(raw));
    let hash = 0x811c9dc5;
    for (let i = 0; i < bytes.length; i += 1) {
      hash ^= bytes[i];
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return `fnv1a32:${hash.toString(16).padStart(8, '0')}:${bytes.length}`;
  }

  function generateSeed(cryptoSource) {
    const source = cryptoSource || root.crypto;
    if (!source || typeof source.getRandomValues !== 'function') {
      throw new Error('crypto.getRandomValues is required to create a v3 save seed.');
    }
    const bytes = new Uint8Array(16);
    source.getRandomValues(bytes);
    let seed = 'sh_';
    for (let i = 0; i < bytes.length; i += 1) seed += bytes[i].toString(16).padStart(2, '0');
    return seed;
  }

  function defaultProgression() {
    return {
      v: 1,
      track: 'keeper',
      level: 1,
      xp: 0,
      lifetimeXp: 0,
      stageId: 'stage:keeper',
      points: { skill: 0, talent: 0, attribute: 0 },
      allocations: { health: 0, damage: 0, mana: 0, stamina: 0 },
      unlocks: [],
      claimed: { milestoneRanges: [], lastClaimId: null },
      mastery: { cooking: 0, gardening: 0, fishing: 0 },
      ascension: { tier: 0, legacy: 0, realityId: 'reality:root' },
    };
  }

  function defaultRewards() {
    return { v: 1, claims: {}, recent: [] };
  }

  function defaultMigration() {
    return null;
  }

  function defaults(options = {}) {
    const now = integer(options.now) || 0;
    const base = isPlainObject(options.base) ? clone(options.base) : {};
    const seed = typeof options.seed === 'string' && SEED.test(options.seed)
      ? options.seed
      : generateSeed(options.crypto);
    const draft = Object.assign({
      started: false,
      createdAt: now,
      savedAt: now,
      hollowName: 'Mosslight Hollow',
      coins: 215,
      sprites: [],
      activeId: null,
      theme: { scene: 'grove' },
    }, base, {
      v: VERSION,
      contentVersion: typeof options.contentVersion === 'string' ? options.contentVersion : CONTENT_VERSION,
      seed,
      migration: defaultMigration(),
      progression: defaultProgression(),
      rewards: defaultRewards(),
    });
    const result = normalize(draft, { now });
    return result.ok ? result.save : draft;
  }

  function isValidClaimId(value) {
    return typeof value === 'string' && value.length <= 96 && CLAIM_ID.test(value);
  }

  function isValidStageId(value) {
    return typeof value === 'string' && value.length <= 70 && STAGE_ID.test(value);
  }

  function isValidRealityId(value) {
    return typeof value === 'string' && value.length <= 70 && REALITY_ID.test(value);
  }

  function isValidUnlockId(value) {
    return typeof value === 'string' && value.length <= 86 && UNLOCK_ID.test(value);
  }

  function isItemId(value) {
    return typeof value === 'string' && /^item:[a-z0-9][a-z0-9:_-]{0,79}$/.test(value);
  }

  function isTitleId(value) {
    return typeof value === 'string' && /^title:[a-z0-9][a-z0-9-]{0,79}$/.test(value);
  }

  function isCosmeticId(value) {
    return typeof value === 'string' && /^cosmetic:[a-z0-9][a-z0-9:_-]{0,79}$/.test(value);
  }

  function rangesFromClaims(claims) {
    const levels = Array.from(new Set((Array.isArray(claims) ? claims : [])
      .map((value) => integer(value))
      .filter((value) => value !== null && value >= 1)))
      .sort((a, b) => a - b);
    return levels.map((level) => [level, level]);
  }

  function mergeRanges(ranges) {
    const clean = (Array.isArray(ranges) ? ranges : [])
      .filter((pair) => Array.isArray(pair) && pair.length === 2)
      .map((pair) => [integer(pair[0]), integer(pair[1])])
      .filter((pair) => pair[0] !== null && pair[1] !== null && pair[0] >= 1 && pair[1] >= pair[0])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const merged = [];
    clean.forEach((pair) => {
      const last = merged[merged.length - 1];
      if (last && pair[0] <= last[1] + 1) last[1] = Math.max(last[1], pair[1]);
      else merged.push(pair);
    });
    return merged;
  }

  function claimsFromRanges(ranges) {
    const levels = [];
    mergeRanges(ranges).forEach(([start, end]) => {
      for (let level = start; level <= end && levels.length < 100000; level += 1) levels.push(level);
    });
    return levels;
  }

  function normalizeRanges(raw, level, warnings, path) {
    if (!Array.isArray(raw)) {
      if (raw !== undefined) warnings.push(`${path} is not an array; using an empty list.`);
      return [];
    }
    const valid = [];
    raw.forEach((pair, index) => {
      if (!Array.isArray(pair) || pair.length !== 2) {
        warnings.push(`${path}[${index}] is not a [start,end] pair; dropped.`);
        return;
      }
      const start = integer(pair[0]);
      const end = integer(pair[1]);
      if (start === null || end === null || start < 1 || end < start) {
        warnings.push(`${path}[${index}] is not a valid milestone range; dropped.`);
        return;
      }
      if (start > level || end > level) {
        warnings.push(`${path}[${index}] is above level ${level}; dropped.`);
        return;
      }
      valid.push([start, end]);
    });
    const merged = mergeRanges(valid);
    if (merged.length > MAX_RANGES) {
      warnings.push(`${path} had ${merged.length} ranges; only the first ${MAX_RANGES} are kept.`);
      return merged.slice(0, MAX_RANGES);
    }
    return merged;
  }

  function normalizeProgression(raw, warnings, errors) {
    if (!isPlainObject(raw)) {
      errors.push('progression must be an object.');
      return defaultProgression();
    }
    const out = defaultProgression();
    const source = raw;
    const version = source.v === undefined ? 1 : integer(source.v);
    if (version !== 1) errors.push('progression.v must equal 1.');
    else out.v = 1;
    if (source.track === undefined) {
      warnings.push('progression.track is missing; using keeper.');
    } else if (source.track !== 'keeper') {
      errors.push('progression.track must be keeper in v3.0.');
    }
    const level = source.level === undefined ? 1 : bounded(source.level, 1, MAX_LEVEL, null);
    if (level === null) errors.push(`progression.level must be an integer from 1 to ${MAX_LEVEL}.`);
    else out.level = level;

    const xp = source.xp === undefined ? 0 : bounded(source.xp, 0, MAX_SAFE, null);
    if (xp === null) errors.push('progression.xp must be a safe non-negative integer.');
    else out.xp = xp;

    const lifetime = source.lifetimeXp === undefined ? out.xp : bounded(source.lifetimeXp, 0, MAX_SAFE, null);
    if (lifetime === null) errors.push('progression.lifetimeXp must be a safe non-negative integer.');
    else if (lifetime < out.xp) {
      warnings.push('progression.lifetimeXp was below xp; raised to xp.');
      out.lifetimeXp = out.xp;
    } else out.lifetimeXp = lifetime;

    if (source.stageId === undefined) warnings.push('progression.stageId is missing; using stage:keeper.');
    else if (!isValidStageId(source.stageId)) {
      warnings.push('progression.stageId is not a stage ID; using stage:keeper.');
    } else if (source.stageId !== 'stage:keeper') {
      warnings.push(`progression.stageId ${source.stageId} is not known in v3.0; using stage:keeper.`);
    }

    const points = isPlainObject(source.points) ? source.points : {};
    if (source.points !== undefined && !isPlainObject(source.points)) warnings.push('progression.points is not an object; using zeroes.');
    KEEPER_POINTS.forEach((key) => {
      const value = points[key] === undefined ? 0 : bounded(points[key], 0, MAX_POINTS, null);
      if (value === null) errors.push(`progression.points.${key} must be an integer from 0 to ${MAX_POINTS}.`);
      else out.points[key] = value;
    });
    Object.keys(points).forEach((key) => {
      if (!KEEPER_POINTS.includes(key)) warnings.push(`progression.points.${key} is unknown; dropped.`);
    });

    const allocations = isPlainObject(source.allocations) ? source.allocations : {};
    if (source.allocations !== undefined && !isPlainObject(source.allocations)) warnings.push('progression.allocations is not an object; using zeroes.');
    KEEPER_ALLOCATIONS.forEach((key) => {
      const value = allocations[key] === undefined ? 0 : bounded(allocations[key], 0, MAX_POINTS, null);
      if (value === null) errors.push(`progression.allocations.${key} must be an integer from 0 to ${MAX_POINTS}.`);
      else out.allocations[key] = value;
    });
    Object.keys(allocations).forEach((key) => {
      if (!KEEPER_ALLOCATIONS.includes(key)) warnings.push(`progression.allocations.${key} is unknown; dropped.`);
    });

    if (!Array.isArray(source.unlocks)) {
      if (source.unlocks !== undefined) warnings.push('progression.unlocks is not an array; using an empty list.');
    } else {
      const seen = new Set();
      source.unlocks.forEach((value, index) => {
        if (typeof value !== 'string' || !isValidUnlockId(value)) {
          warnings.push(`progression.unlocks[${index}] is not a stable unlock ID; dropped.`);
          return;
        }
        if (seen.has(value)) {
          warnings.push(`progression.unlocks[${index}] repeats ${value}; dropped.`);
          return;
        }
        seen.add(value);
        if (out.unlocks.length < MAX_UNLOCKS) out.unlocks.push(value);
      });
      if (out.unlocks.length >= MAX_UNLOCKS && source.unlocks.length > MAX_UNLOCKS) {
        warnings.push(`progression.unlocks is capped at ${MAX_UNLOCKS}.`);
      }
    }

    const claimed = isPlainObject(source.claimed) ? source.claimed : {};
    if (source.claimed !== undefined && !isPlainObject(source.claimed)) warnings.push('progression.claimed is not an object; using default claims.');
    out.claimed.milestoneRanges = normalizeRanges(
      claimed.milestoneRanges === undefined ? [] : claimed.milestoneRanges,
      out.level,
      warnings,
      'progression.claimed.milestoneRanges',
    );
    if (claimed.lastClaimId === undefined || claimed.lastClaimId === null) out.claimed.lastClaimId = null;
    else if (isValidClaimId(claimed.lastClaimId)) out.claimed.lastClaimId = claimed.lastClaimId;
    else {
      warnings.push('progression.claimed.lastClaimId is not a claim ID; cleared.');
      out.claimed.lastClaimId = null;
    }
    Object.keys(claimed).forEach((key) => {
      if (key !== 'milestoneRanges' && key !== 'lastClaimId') warnings.push(`progression.claimed.${key} is unknown; dropped.`);
    });

    const mastery = isPlainObject(source.mastery) ? source.mastery : {};
    if (source.mastery !== undefined && !isPlainObject(source.mastery)) warnings.push('progression.mastery is not an object; using zeroes.');
    MASTERY_KEYS.forEach((key) => {
      const value = mastery[key] === undefined ? 0 : bounded(mastery[key], 0, MAX_MASTERY, null);
      if (value === null) errors.push(`progression.mastery.${key} must be an integer from 0 to ${MAX_MASTERY}.`);
      else out.mastery[key] = value;
    });
    Object.keys(mastery).forEach((key) => {
      if (!MASTERY_KEYS.includes(key)) warnings.push(`progression.mastery.${key} is unknown; dropped.`);
    });

    const ascension = isPlainObject(source.ascension) ? source.ascension : {};
    if (source.ascension !== undefined && !isPlainObject(source.ascension)) warnings.push('progression.ascension is not an object; using defaults.');
    const tier = ascension.tier === undefined ? 0 : bounded(ascension.tier, 0, 100, null);
    if (tier === null) errors.push('progression.ascension.tier must be an integer from 0 to 100.');
    else out.ascension.tier = tier;
    const legacy = ascension.legacy === undefined ? 0 : bounded(ascension.legacy, 0, MAX_SAFE, null);
    if (legacy === null) errors.push('progression.ascension.legacy must be a safe non-negative integer.');
    else out.ascension.legacy = legacy;
    if (ascension.realityId === undefined) out.ascension.realityId = 'reality:root';
    else if (!isValidRealityId(ascension.realityId)) {
      warnings.push('progression.ascension.realityId is not a reality ID; using reality:root.');
      out.ascension.realityId = 'reality:root';
    } else out.ascension.realityId = ascension.realityId;
    Object.keys(ascension).forEach((key) => {
      if (!['tier', 'legacy', 'realityId'].includes(key)) warnings.push(`progression.ascension.${key} is unknown; dropped.`);
    });

    Object.keys(source).forEach((key) => {
      if (!['v', 'track', 'level', 'xp', 'lifetimeXp', 'stageId', 'points', 'allocations', 'unlocks', 'claimed', 'mastery', 'ascension'].includes(key)) {
        warnings.push(`progression.${key} is unknown; dropped.`);
      }
    });
    return out;
  }

  function normalizeClaimRecord(raw, id, warnings, claimErrors) {
    if (!isPlainObject(raw)) {
      claimErrors.push(`rewards.claims["${id}"] must be an object.`);
      return null;
    }
    const out = { bundleVersion: 1, at: 0, source: 'system', grantsHash: null };
    const bundleVersion = raw.bundleVersion === undefined ? 1 : integer(raw.bundleVersion);
    if (bundleVersion === null || bundleVersion < 1 || bundleVersion > 999) {
      claimErrors.push(`rewards.claims["${id}"].bundleVersion must be an integer from 1 to 999.`);
    } else out.bundleVersion = bundleVersion;
    const at = raw.at === undefined ? 0 : bounded(raw.at, 0, MAX_SAFE, null);
    if (at === null) claimErrors.push(`rewards.claims["${id}"].at must be a safe non-negative integer.`);
    else out.at = at;
    if (raw.source === undefined) warnings.push(`rewards.claims["${id}"].source is missing; using system.`);
    else if (!CLAIM_SOURCES.includes(raw.source)) claimErrors.push(`rewards.claims["${id}"].source is not a known source.`);
    else out.source = raw.source;
    if (raw.grantsHash === undefined || raw.grantsHash === null) out.grantsHash = null;
    else if (typeof raw.grantsHash === 'string' && GRANTS_HASH.test(raw.grantsHash)) out.grantsHash = raw.grantsHash;
    else claimErrors.push(`rewards.claims["${id}"].grantsHash is not a valid audit hash.`);
    Object.keys(raw).forEach((key) => {
      if (!['bundleVersion', 'at', 'source', 'grantsHash'].includes(key)) warnings.push(`rewards.claims["${id}"].${key} is unknown; dropped.`);
    });
    return out;
  }

  function normalizeRewards(raw, warnings, errors, claimErrors) {
    if (!isPlainObject(raw)) {
      errors.push('rewards must be an object.');
      return defaultRewards();
    }
    const out = defaultRewards();
    const version = raw.v === undefined ? 1 : integer(raw.v);
    if (version !== 1) errors.push('rewards.v must equal 1.');
    if (!isPlainObject(raw.claims)) {
      errors.push('rewards.claims must be an object map.');
      return out;
    }
    const ids = Object.keys(raw.claims);
    if (ids.length > MAX_CLAIMS) errors.push(`rewards.claims has ${ids.length} entries; the maximum is ${MAX_CLAIMS}.`);
    ids.slice(0, MAX_CLAIMS).forEach((id) => {
      if (!isValidClaimId(id)) {
        claimErrors.push(`rewards.claims has an invalid claim ID: ${id}`);
        return;
      }
      const record = normalizeClaimRecord(raw.claims[id], id, warnings, claimErrors);
      if (record) out.claims[id] = record;
    });
    if (!Array.isArray(raw.recent)) {
      if (raw.recent !== undefined) warnings.push('rewards.recent is not an array; using an empty list.');
    } else {
      const seen = new Set();
      raw.recent.forEach((id, index) => {
        if (typeof id !== 'string' || !out.claims[id]) {
          warnings.push(`rewards.recent[${index}] is not a claim in this ledger; dropped.`);
          return;
        }
        if (seen.has(id)) {
          warnings.push(`rewards.recent[${index}] repeats ${id}; dropped.`);
          return;
        }
        seen.add(id);
        if (out.recent.length < MAX_RECENT) out.recent.push(id);
      });
      if (raw.recent.length > MAX_RECENT) warnings.push(`rewards.recent is capped at ${MAX_RECENT}.`);
    }
    Object.keys(raw).forEach((key) => {
      if (!['v', 'claims', 'recent'].includes(key)) warnings.push(`rewards.${key} is unknown; dropped.`);
    });
    return out;
  }

  function normalizeMigration(raw, warnings, errors) {
    if (raw === undefined || raw === null) return null;
    if (!isPlainObject(raw)) {
      errors.push('migration must be an object or null.');
      return null;
    }
    if (raw.from !== 2 || raw.to !== 3) errors.push('migration must record from 2 to 3.');
    if (raw.status !== 'complete') errors.push('migration.status must be complete on a live v3 save.');
    const at = raw.at === undefined ? 0 : bounded(raw.at, 0, MAX_SAFE, null);
    if (at === null) errors.push('migration.at must be a safe non-negative integer.');
    if (raw.sourceKey !== undefined && typeof raw.sourceKey !== 'string') errors.push('migration.sourceKey must be a string.');
    if (raw.sourceChecksum !== undefined && !GRANTS_HASH.test(String(raw.sourceChecksum))) {
      errors.push('migration.sourceChecksum must be an fnv1a32 checksum.');
    }
    if (raw.sourceBytes !== undefined && bounded(raw.sourceBytes, 0, MAX_SAFE, null) === null) {
      errors.push('migration.sourceBytes must be a safe non-negative integer.');
    }
    if (raw.engine !== undefined && typeof raw.engine !== 'string') errors.push('migration.engine must be a string.');
    if (raw.attempt !== undefined && bounded(raw.attempt, 1, MAX_SAFE, null) === null) {
      errors.push('migration.attempt must be a positive integer.');
    }
    return {
      from: 2,
      to: 3,
      at: at === null ? 0 : at,
      sourceKey: typeof raw.sourceKey === 'string' ? raw.sourceKey : 'sprite-hollow.save.v2',
      sourceChecksum: typeof raw.sourceChecksum === 'string' ? raw.sourceChecksum : null,
      sourceBytes: bounded(raw.sourceBytes, 0, MAX_SAFE, 0) || 0,
      engine: typeof raw.engine === 'string' ? raw.engine : ENGINE,
      attempt: bounded(raw.attempt, 1, MAX_SAFE, 1) || 1,
      status: raw.status === 'complete' ? 'complete' : 'complete',
    };
  }

  /* Converted milestones are paid by both a progression range and a ledger
     entry. Repair either side from the other without paying anything: the
     ledger remains the payment guard and the range remains the record. */
  function reconcileConvertedMilestones(save, warnings) {
    let changed = false;
    const ranges = save.progression.claimed.milestoneRanges;
    const level = save.progression.level;
    const hasRange = ranges.some(([start, end]) => start <= CONVERTED_MILESTONE && CONVERTED_MILESTONE <= end);
    const hasClaim = !!save.rewards.claims[CONVERTED_CLAIM];
    if (hasClaim && !hasRange && level >= CONVERTED_MILESTONE) {
      ranges.push([CONVERTED_MILESTONE, CONVERTED_MILESTONE]);
      save.progression.claimed.milestoneRanges = mergeRanges(ranges);
      warnings.push('The level-5 ledger entry had no milestone range; repaired the range without paying.');
      changed = true;
    }
    if (hasRange && !hasClaim) {
      save.rewards.claims[CONVERTED_CLAIM] = {
        bundleVersion: 1,
        at: 0,
        source: 'system',
        grantsHash: null,
      };
      warnings.push('The level-5 milestone range had no ledger entry; repaired the ledger without paying.');
      changed = true;
    }
    if (save.rewards.claims[CONVERTED_CLAIM] && !save.progression.claimed.lastClaimId) {
      save.progression.claimed.lastClaimId = CONVERTED_CLAIM;
      changed = true;
    }
    return changed;
  }

  function fail(status, error, extra) {
    return Object.assign({
      ok: false,
      status,
      error: String(error || status),
      errors: [String(error || status)],
      save: null,
      fromVersion: null,
      toVersion: VERSION,
      changed: false,
      warnings: [],
    }, extra || {});
  }

  function normalize(input, options = {}) {
    if (!isPlainObject(input)) return fail(STATUS.INVALID_INPUT, 'A save must be a JSON object.');

    const fromVersion = versionOf(input);
    if (fromVersion === null) return fail(STATUS.INVALID_VERSION, 'The save version is missing or is not a whole number.');
    if (fromVersion > VERSION) {
      return fail(STATUS.FUTURE_VERSION, `This save is version ${fromVersion}; this build understands up to version ${VERSION}.`, { fromVersion });
    }
    if (fromVersion < VERSION) {
      return fail(STATUS.UNSUPPORTED_VERSION, `This save is version ${fromVersion}; this build only reads version ${VERSION} saves.`, { fromVersion });
    }

    let save;
    try {
      save = clone(input);
    } catch (error) {
      return fail(STATUS.INVALID_INPUT, error && error.message ? error.message : 'The save could not be copied.', { fromVersion });
    }

    const warnings = [];
    const errors = [];
    const claimErrors = [];
    const sourceKeys = Object.keys(input);

    if (input.contentVersion === undefined) {
      warnings.push(`contentVersion is missing; using ${CONTENT_VERSION}.`);
      save.contentVersion = CONTENT_VERSION;
    } else if (typeof input.contentVersion !== 'string' || !CONTENT.test(input.contentVersion)) {
      errors.push('contentVersion must look like YYYY.MM or YYYY.MM.patch.');
    } else if (compareContent(input.contentVersion, CONTENT_VERSION) > 0) {
      return fail(STATUS.FUTURE_CONTENT, `This save needs content ${input.contentVersion}; this build understands ${CONTENT_VERSION}.`, { fromVersion });
    }

    if (typeof input.seed !== 'string' || !SEED.test(input.seed)) {
      return fail(STATUS.INVALID_SEED, 'An existing v3 save must carry a valid sh_ seed; it is never regenerated.', { fromVersion, warnings });
    }

    save.migration = normalizeMigration(input.migration, warnings, errors);

    if (!isPlainObject(input.progression)) {
      errors.push('progression must be an object.');
    } else {
      save.progression = normalizeProgression(input.progression, warnings, errors);
    }
    if (!isPlainObject(input.rewards)) {
      errors.push('rewards must be an object.');
    } else {
      save.rewards = normalizeRewards(input.rewards, warnings, errors, claimErrors);
    }

    if (!Array.isArray(input.sprites)) {
      errors.push('sprites must be an array.');
    } else {
      input.sprites.forEach((sprite, index) => {
        if (!isPlainObject(sprite)) errors.push(`sprites[${index}] must be an object.`);
      });
    }
    if (!isPlainObject(input.theme)) errors.push('theme must be an object.');

    const coins = input.coins === undefined ? 0 : bounded(input.coins, 0, MAX_COINS, null);
    if (coins === null) errors.push(`coins must be an integer from 0 to ${MAX_COINS}.`);
    else save.coins = coins;
    ['createdAt', 'savedAt'].forEach((key) => {
      if (input[key] === undefined) {
        warnings.push(`${key} is missing; using 0.`);
        save[key] = 0;
      } else if (bounded(input[key], 0, MAX_SAFE, null) === null) {
        errors.push(`${key} must be a safe non-negative integer.`);
      }
    });

    if (claimErrors.length) {
      return fail(STATUS.INVALID_CLAIM, claimErrors.join(' '), {
        fromVersion,
        errors: errors.concat(claimErrors),
        warnings,
      });
    }
    if (errors.length) {
      return fail(STATUS.INVALID_SHAPE, errors.join(' '), { fromVersion, errors, warnings });
    }

    const repaired = reconcileConvertedMilestones(save, warnings);
    const changed = repaired
      || input.v !== VERSION
      || input.contentVersion !== save.contentVersion
      || JSON.stringify(input.progression) !== JSON.stringify(save.progression)
      || JSON.stringify(input.rewards) !== JSON.stringify(save.rewards);

    /* Unknown top-level keys stay exactly where they were; only the v3-owned
       nested domains are normalised. */
    sourceKeys.forEach((key) => {
      if (!(key in save)) save[key] = clone(input[key]);
    });

    return {
      ok: true,
      status: warnings.length ? STATUS.REPAIR_NEEDED : STATUS.OK,
      save,
      fromVersion,
      toVersion: VERSION,
      changed: changed || warnings.length > 0,
      warnings,
      errors: [],
    };
  }

  function validate(input) {
    const result = normalize(input);
    if (!result.ok) return { ok: false, errors: result.errors || [result.error], warnings: result.warnings || [] };
    return { ok: true, errors: [], warnings: result.warnings || [] };
  }

  function parse(raw, options = {}) {
    if (typeof raw !== 'string') return fail(STATUS.INVALID_INPUT, 'Raw save data must be a string.');
    if (!raw.trim()) return fail(STATUS.EMPTY, 'There is no save data to read.');
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      return fail(STATUS.INVALID_JSON, error && error.message ? error.message : 'The save is not valid JSON.');
    }
    const normalized = normalize(parsed, options);
    if (!normalized.ok) return normalized;
    return Object.assign({}, normalized, { validation: validate(normalized.save) });
  }

  /* Project the ledger for diagnostics. Unknown IDs are retained but flagged;
     they never pay and never block a known bundle. */
  function projectClaims(save) {
    const claims = isPlainObject(save && save.rewards && save.rewards.claims) ? save.rewards.claims : {};
    return Object.keys(claims).map((id) => ({
      id,
      record: claims[id],
      known: !!(root.RewardBundles && typeof root.RewardBundles.get === 'function' && root.RewardBundles.get(id)),
    }));
  }

  const SaveSchemaV3 = Object.freeze({
    VERSION,
    CONTENT_VERSION,
    ENGINE,
    STATUS,
    LIMITS: Object.freeze({
      MAX_SAFE,
      MAX_COINS,
      MAX_LEVEL,
      MAX_POINTS,
      MAX_MASTERY,
      MAX_UNLOCKS,
      MAX_RANGES,
      MAX_CLAIMS,
      MAX_RECENT,
    }),
    defaultProgression,
    defaultRewards,
    defaultMigration,
    defaults,
    generateSeed,
    checksum,
    versionOf,
    validate,
    normalize,
    parse,
    isPlainObject,
    isValidClaimId,
    isValidStageId,
    isValidRealityId,
    isValidUnlockId,
    isItemId,
    isTitleId,
    isCosmeticId,
    CONVERTED_MILESTONE,
    CONVERTED_CLAIM,
    milestoneClaimId,
    rangesFromClaims,
    mergeRanges,
    claimsFromRanges,
    reconcileConvertedMilestones,
    projectClaims,
  });

  root.SaveSchemaV3 = SaveSchemaV3;
})(typeof globalThis !== 'undefined' ? globalThis : this);
