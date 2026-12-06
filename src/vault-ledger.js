/* Vault record ledger: one audit of the records a save claims to hold.

   A Vault puffle's printed sheet is its battle identity, and the record number
   is its provenance. Both can drift without an error: an old backup can lack
   the sheet, a restored or hand-edited save can carry the wrong numbers, and a
   past hatch can leave two sprites stamped with the same record. The codex page
   rebuilds only an incomplete sheet, and only when that page is opened. This
   ledger is the game-side view of the same facts: it names every missing or
   mismatched sheet, every duplicate record and every vault-looking id with no
   number, then repairs only what the deterministic roll can prove. Duplicates
   and unnumbered sprites are reported, never deleted: a record is still a
   puffle the player keeps. */

const VAULT_SHEET_KEYS = Object.freeze(['hp', 'attack', 'magic', 'defense', 'resistance', 'speed', 'luck']);

function vaultSheetComplete(sheet) {
  if (!sheet || typeof sheet !== 'object') return false;
  return VAULT_SHEET_KEYS.every((key) => {
    const value = Number(sheet[key]);
    return Number.isFinite(value) && value > 0;
  });
}

function vaultSheetMatches(sheet, record) {
  if (!vaultSheetComplete(sheet) || !record) return false;
  return Number(sheet.number) === Number(record.sheet.number)
    && sheet.tier === record.sheet.tier
    && VAULT_SHEET_KEYS.every((key) => Number(sheet[key]) === Number(record.sheet[key]));
}

/* A sprite can carry its record in four places (stamp, sheet number, label or
   id), so a save with a dropped stamp still counts as a Vault record. */
function vaultLooksLikeRecord(sprite) {
  if (!sprite || typeof sprite !== 'object') return false;
  if (Number(sprite.vaultNumber) > 0) return true;
  if (sprite.hollowdex && Number(sprite.hollowdex.number) > 0) return true;
  if (/^sp_vault_/.test(String(sprite.id || ''))) return true;
  return /^Vault\s*#/i.test(String(sprite.eggLabel || ''));
}

function auditVaultRecords(source = state) {
  const sprites = Array.isArray(source && source.sprites) ? source.sprites : [];
  const numbers = new Set();
  const byNumber = new Map();
  const missing = [];
  const mismatched = [];
  const unknown = [];
  let total = 0;
  sprites.forEach((sprite) => {
    if (!vaultLooksLikeRecord(sprite)) return;
    total += 1;
    const number = typeof vaultNumberForSprite === 'function' ? vaultNumberForSprite(sprite) : null;
    if (!number) {
      unknown.push({ id: sprite.id || '(no id)', label: sprite.eggLabel || null });
      return;
    }
    numbers.add(number);
    if (!byNumber.has(number)) byNumber.set(number, []);
    byNumber.get(number).push(sprite.id || '(no id)');
    const record = typeof vaultRecordFor === 'function' ? vaultRecordFor(number) : null;
    if (!record) {
      unknown.push({ id: sprite.id || '(no id)', label: sprite.eggLabel || null });
      return;
    }
    if (!vaultSheetComplete(sprite.hollowdex)) {
      missing.push({ id: sprite.id || '(no id)', number });
      return;
    }
    if (!vaultSheetMatches(sprite.hollowdex, record)) {
      mismatched.push({ id: sprite.id || '(no id)', number });
    }
  });
  const duplicates = [...byNumber.entries()]
    .filter(([, ids]) => ids.length > 1)
    .map(([number, ids]) => ({ number, ids }));
  return {
    total,
    records: numbers.size,
    missing,
    mismatched,
    duplicates,
    unknown,
    repairable: missing.length + mismatched.length,
    healthy: missing.length === 0 && mismatched.length === 0 && duplicates.length === 0 && unknown.length === 0,
  };
}

/* Rebuild the sheets the roll can prove, and stamp the record number back on a
   sprite that only carried it in its sheet. Every other issue is left for the
   player to see; an audit never removes a puffle. */
function repairVaultRecords(source = state) {
  const audit = auditVaultRecords(source);
  const sprites = Array.isArray(source && source.sprites) ? source.sprites : [];
  const byId = new Map();
  sprites.forEach((sprite) => { if (sprite && sprite.id) byId.set(sprite.id, sprite); });
  let repaired = 0;
  audit.missing.concat(audit.mismatched).forEach((row) => {
    const sprite = byId.get(row.id);
    const record = typeof vaultRecordFor === 'function' ? vaultRecordFor(row.number) : null;
    if (!sprite || !record) return;
    sprite.hollowdex = { ...record.sheet, number: row.number };
    sprite.vaultNumber = row.number;
    repaired += 1;
  });
  if (repaired && typeof commit === 'function' && typeof state !== 'undefined' && source === state) {
    commit('repairVaultRecords', { repaired });
  }
  const after = auditVaultRecords(source);
  return { repaired, before: audit, after };
}

window.VaultLedger = Object.freeze({
  SHEET_KEYS: VAULT_SHEET_KEYS,
  audit: auditVaultRecords,
  repair: repairVaultRecords,
  sheetComplete: vaultSheetComplete,
  sheetMatches: vaultSheetMatches,
});
