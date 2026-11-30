/* Pure reward-bundle registry.

   A bundle is content data, never save state. The first v3 bundle is the
   existing Keeper level-5 "Meadow Scout" milestone: its values are unchanged,
   but the claim is now guarded by the shared reward ledger. Only the level-5
   milestone is converted in v3.0; the other Keeper milestones stay on the old
   path until the pilot is green. */

(function (root) {
  'use strict';

  const LEVEL_FIVE_ID = root.SaveSchemaV3.CONVERTED_CLAIM;
  const VERSION = 1;

  const LEVEL_FIVE = Object.freeze({
    id: LEVEL_FIVE_ID,
    version: VERSION,
    once: true,
    source: 'keeper',
    eligibility: Object.freeze({ kind: 'progression-level', level: 5 }),
    grants: Object.freeze([
      Object.freeze({ kind: 'currency', id: 'currency:coins', amount: 300 }),
      Object.freeze({ kind: 'progression', id: 'progression:attribute-point', amount: 1 }),
      Object.freeze({ kind: 'item', id: 'item:dewberry', amount: 1 }),
      Object.freeze({ kind: 'drop', id: 'drop:long-game', rolls: 3 }),
      Object.freeze({ kind: 'unlock', id: 'title:meadow-scout' }),
      Object.freeze({ kind: 'unlock', id: 'cosmetic:badge-meadow' }),
    ]),
  });

  const BUNDLES = Object.freeze({
    [LEVEL_FIVE_ID]: LEVEL_FIVE,
  });

  const GRANT_KINDS = Object.freeze(['currency', 'progression', 'item', 'drop', 'unlock']);

  function get(id) {
    return Object.prototype.hasOwnProperty.call(BUNDLES, id) ? BUNDLES[id] : null;
  }

  function all() {
    return Object.keys(BUNDLES).map((id) => BUNDLES[id]);
  }

  function validate(bundle) {
    const errors = [];
    if (!bundle || typeof bundle !== 'object' || Array.isArray(bundle)) {
      return { ok: false, errors: ['A bundle must be an object.'] };
    }
    if (typeof bundle.id !== 'string' || !/^reward:[a-z0-9][a-z0-9:_-]{0,95}$/.test(bundle.id)) {
      errors.push('bundle.id must be a stable reward ID.');
    }
    if (!Number.isInteger(bundle.version) || bundle.version < 1 || bundle.version > 999) {
      errors.push('bundle.version must be an integer from 1 to 999.');
    }
    if (bundle.once !== true) errors.push('bundle.once must be true in v3.0.');
    if (!['keeper', 'quest', 'drop', 'event', 'collection', 'system'].includes(bundle.source)) {
      errors.push('bundle.source is not a known source.');
    }
    if (!bundle.eligibility || bundle.eligibility.kind !== 'progression-level'
        || !Number.isInteger(bundle.eligibility.level) || bundle.eligibility.level < 1) {
      errors.push('bundle.eligibility must name a positive progression level.');
    }
    if (!Array.isArray(bundle.grants) || !bundle.grants.length) {
      errors.push('bundle.grants must be a non-empty array.');
    } else {
      bundle.grants.forEach((grant, index) => {
        if (!grant || typeof grant !== 'object' || Array.isArray(grant)) {
          errors.push(`bundle.grants[${index}] must be an object.`);
          return;
        }
        if (!GRANT_KINDS.includes(grant.kind)) {
          errors.push(`bundle.grants[${index}].kind is not known.`);
          return;
        }
        if (typeof grant.id !== 'string' || !grant.id) {
          errors.push(`bundle.grants[${index}].id is missing.`);
        }
        if (grant.kind === 'drop') {
          if (!Number.isInteger(grant.rolls) || grant.rolls < 1) errors.push(`bundle.grants[${index}].rolls must be positive.`);
        } else if (grant.kind === 'unlock') {
          if (typeof grant.id !== 'string') errors.push(`bundle.grants[${index}].id must be a string.`);
        } else if (!Number.isInteger(grant.amount) || grant.amount < 1) {
          errors.push(`bundle.grants[${index}].amount must be positive.`);
        }
      });
    }
    return { ok: errors.length === 0, errors };
  }

  const RewardBundles = Object.freeze({
    VERSION,
    LEVEL_FIVE_ID,
    GRANT_KINDS,
    get,
    all,
    validate,
  });

  root.RewardBundles = RewardBundles;
})(typeof globalThis !== 'undefined' ? globalThis : this);
