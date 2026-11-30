/* Reward-ledger claims for v3.

   `claimReward` is the pure commit marker: the ledger entry is written in the
   same validated payload as the grants, and a retry sees the entry and pays
   nothing. `claimAndWrite` is the small storage wrapper that writes one live
   v3 payload and restores the previous bytes if the readback fails. */

(function (root) {
  'use strict';

  const SAVE_KEY_V3 = 'sprite-hollow.save.v3';
  const LEVEL_FIVE = root.SaveSchemaV3.CONVERTED_CLAIM;
  const MAX_COINS = root.SaveSchemaV3.LIMITS.MAX_COINS;
  const MAX_POINTS = root.SaveSchemaV3.LIMITS.MAX_POINTS;
  const MAX_DROPS = 999999;
  const MAX_RECENT = 50;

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

  function bundleFor(id) {
    return root.RewardBundles && typeof root.RewardBundles.get === 'function'
      ? root.RewardBundles.get(id)
      : null;
  }

  function claimStatus(save, bundleId) {
    const bundle = bundleFor(bundleId);
    if (!bundle) return { ok: false, status: 'unknown-bundle', reason: 'unknown-bundle', bundle: null };
    if (!isPlainObject(save) || !isPlainObject(save.progression) || !isPlainObject(save.rewards)) {
      return { ok: false, status: 'invalid-save', reason: 'invalid-save', bundle };
    }
    if (save.rewards.claims && save.rewards.claims[bundleId]) {
      return { ok: true, status: 'claimed', reason: 'claimed', bundle, claimed: true };
    }
    const level = integer(save.progression.level, 1);
    const need = integer(bundle.eligibility && bundle.eligibility.level, 1);
    if (level < need) return { ok: false, status: 'locked', reason: 'locked', bundle, need, level };
    return { ok: true, status: 'available', reason: 'available', bundle, need, level };
  }

  function ensureLongGame(save) {
    if (!isPlainObject(save.longGame)) save.longGame = root.longGameClean(null);
    if (!isPlainObject(save.longGame.drops)) save.longGame.drops = {};
    if (!Array.isArray(save.longGame.discovered)) save.longGame.discovered = [];
    return save.longGame;
  }

  function addDrop(save, key, count = 1) {
    const item = typeof root.longGameItem === 'function' ? root.longGameItem(key) : { key };
    if (!item || !item.key) throw new Error(`Unknown long-game item: ${key}`);
    const long = ensureLongGame(save);
    const amount = Math.max(1, integer(count, 1));
    long.drops[item.key] = Math.min(MAX_DROPS, integer(long.drops[item.key], 0) + amount);
    if (!long.discovered.includes(item.key)) long.discovered.push(item.key);
    long.lastDrop = item.key;
    return item.key;
  }

  function addCoins(save, amount) {
    const coins = integer(save.coins, 0);
    const next = coins + Math.max(0, integer(amount, 0));
    if (next > MAX_COINS) throw new Error('The coin balance would exceed the v3 cap.');
    save.coins = next;
  }

  function addAttributePoint(save, amount) {
    const points = save.progression.points;
    const next = integer(points.attribute, 0) + Math.max(0, integer(amount, 0));
    if (next > MAX_POINTS) throw new Error('The attribute-point balance would exceed the v3 cap.');
    points.attribute = next;
  }

  function addUnlock(save, id) {
    if (typeof id !== 'string' || !root.SaveSchemaV3.isValidUnlockId(id)) {
      throw new Error(`Invalid unlock ID: ${id}`);
    }
    if (!Array.isArray(save.progression.unlocks)) save.progression.unlocks = [];
    if (!save.progression.unlocks.includes(id)) save.progression.unlocks.push(id);
  }

  function hashSeed(value) {
    let hash = 0x811c9dc5;
    const text = String(value || '');
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash >>> 0;
  }

  function mulberry32(seed) {
    let value = seed >>> 0;
    return function next() {
      value = (value + 0x6d2b79f5) >>> 0;
      let t = value;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function dropPool(options = {}) {
    if (Array.isArray(options.dropTable) && options.dropTable.length) {
      return options.dropTable.map((entry) => (typeof entry === 'string' ? { key: entry } : entry))
        .filter((entry) => entry && entry.key);
    }
    if (Array.isArray(root.LONG_GAME_ITEMS) && root.LONG_GAME_ITEMS.length) {
      return root.LONG_GAME_ITEMS.filter((entry) => entry && entry.key);
    }
    if (isPlainObject(root.LONG_GAME_ITEM_BY_KEY)) {
      return Object.keys(root.LONG_GAME_ITEM_BY_KEY).map((key) => ({ key }));
    }
    return ['dewberry', 'sunseed', 'moonpetal', 'emberglass', 'tidepearl', 'honeyclay'].map((key) => ({ key }));
  }

  function deterministicDrops(save, bundle, options = {}) {
    const grant = (bundle.grants || []).find((row) => row && row.kind === 'drop');
    if (!grant) return [];
    const rolls = Math.max(0, integer(grant.rolls, 0));
    const rng = mulberry32(hashSeed(`${save.seed}:${bundle.id}`));
    const pool = dropPool(options);
    const level = integer(save.progression.level, 1);
    const drops = [];
    for (let i = 0; i < rolls; i += 1) {
      let item = null;
      if (typeof root.longGameRollDrop === 'function' && Array.isArray(root.LONG_GAME_ITEMS)) {
        item = root.longGameRollDrop(rng, level, 'game');
      }
      if (!item) item = pool[Math.floor(rng() * pool.length) % pool.length];
      if (item && item.key) drops.push(item.key);
    }
    return drops;
  }

  function applyGrant(save, bundle, grant, options, drops) {
    if (grant.kind === 'currency' && grant.id === 'currency:coins') {
      addCoins(save, grant.amount);
      return;
    }
    if (grant.kind === 'progression' && grant.id === 'progression:attribute-point') {
      addAttributePoint(save, grant.amount);
      return;
    }
    if (grant.kind === 'item') {
      const key = String(grant.id || '').replace(/^item:/, '');
      addDrop(save, key, grant.amount);
      return;
    }
    if (grant.kind === 'drop') {
      const rolled = deterministicDrops(save, bundle, options);
      rolled.forEach((key) => addDrop(save, key, 1));
      drops.push(...rolled);
      return;
    }
    if (grant.kind === 'unlock') {
      addUnlock(save, grant.id);
      return;
    }
    throw new Error(`Unsupported reward grant: ${grant.kind}`);
  }

  function claimRecord(bundle, options = {}) {
    return {
      bundleVersion: integer(bundle.version, 1),
      at: Math.max(0, integer(options.now, 0)),
      source: bundle.source,
      grantsHash: root.SaveSchemaV3.checksum(JSON.stringify(bundle.grants || [])),
    };
  }

  function addMilestoneRange(save, level) {
    const claimed = save.progression.claimed;
    if (!Array.isArray(claimed.milestoneRanges)) claimed.milestoneRanges = [];
    claimed.milestoneRanges.push([level, level]);
    claimed.milestoneRanges = root.SaveSchemaV3.mergeRanges(claimed.milestoneRanges);
    claimed.lastClaimId = root.SaveSchemaV3.milestoneClaimId(level);
  }

  function claimReward(save, bundleId, options = {}) {
    const bundle = bundleFor(bundleId);
    if (!bundle) return { ok: false, reason: 'unknown-bundle', status: 'unknown-bundle', bundle: null };
    if (!isPlainObject(save) || !isPlainObject(save.progression) || !isPlainObject(save.rewards)) {
      return { ok: false, reason: 'invalid-save', status: 'invalid-save', bundle };
    }
    if (save.rewards.claims && save.rewards.claims[bundleId]) {
      return { ok: false, reason: 'claimed', status: 'claimed', bundle, save };
    }
    const level = integer(save.progression.level, 1);
    const need = integer(bundle.eligibility && bundle.eligibility.level, 1);
    if (level < need) return { ok: false, reason: 'locked', status: 'locked', bundle, need, level };

    const draft = clone(save);
    const drops = [];
    try {
      (bundle.grants || []).forEach((grant) => applyGrant(draft, bundle, grant, options, drops));
      draft.rewards.claims[bundleId] = claimRecord(bundle, options);
      draft.rewards.recent = Array.from(new Set([bundleId, ...(Array.isArray(draft.rewards.recent) ? draft.rewards.recent : [])]))
        .slice(0, MAX_RECENT);
      addMilestoneRange(draft, need);
    } catch (error) {
      return {
        ok: false,
        reason: 'grant-failed',
        status: 'grant-failed',
        error: error && error.message ? error.message : 'A reward grant failed.',
        bundle,
      };
    }

    const checked = root.SaveSchemaV3.normalize(draft, { now: options.now });
    if (!checked.ok) {
      return {
        ok: false,
        reason: 'invalid-save',
        status: checked.status || 'invalid-save',
        error: checked.error || 'The claimed save did not validate.',
        bundle,
        warnings: checked.warnings || [],
      };
    }
    return {
      ok: true,
      reason: 'claimed',
      status: checked.status === 'repair-needed' ? 'repair-needed' : 'ok',
      bundle,
      save: checked.save,
      drops,
      warnings: checked.warnings || [],
    };
  }

  function storageOf(storage) {
    if (storage) return storage;
    try { return root.localStorage || null; } catch (err) { return null; }
  }

  function claimAndWrite(storage, save, bundleId, options = {}) {
    const box = storageOf(storage);
    if (!box) return { ok: false, reason: 'write-failed', status: 'write-failed', bundle: bundleFor(bundleId), save };
    let previous = null;
    try { previous = box.getItem(SAVE_KEY_V3); } catch (err) { /* blocked read */ }
    const claimed = claimReward(save, bundleId, options);
    if (!claimed.ok) return claimed;
    const raw = JSON.stringify(claimed.save);
    try {
      box.setItem(SAVE_KEY_V3, raw);
      const readback = box.getItem(SAVE_KEY_V3);
      const checked = readback === raw ? root.SaveSchemaV3.parse(readback) : null;
      if (!checked || !checked.ok) throw new Error('The v3 readback did not validate.');
      return Object.assign({}, claimed, { save: checked.save });
    } catch (error) {
      try {
        if (previous === null) box.removeItem(SAVE_KEY_V3);
        else box.setItem(SAVE_KEY_V3, previous);
      } catch (restoreError) { /* the caller still sees the original state */ }
      return {
        ok: false,
        reason: 'write-failed',
        status: 'write-failed',
        error: error && error.message ? error.message : 'The reward could not be saved.',
        bundle: claimed.bundle,
        save,
      };
    }
  }

  const SaveV3Rewards = Object.freeze({
    SAVE_KEY_V3,
    LEVEL_FIVE,
    claimIdFor: root.SaveSchemaV3.milestoneClaimId,
    claimStatus,
    deterministicDrops,
    claimReward,
    claimAndWrite,
  });

  root.SaveV3Rewards = SaveV3Rewards;
})(typeof globalThis !== 'undefined' ? globalThis : this);
