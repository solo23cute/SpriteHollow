/* Vault record audit and repair.

   The ledger must find every way a record can drift — a dropped sheet, a sheet
   that belongs to another roll, two sprites stamped with one number, a
   vault-looking id with no number — repair only what the record can prove, and
   keep every puffle in the Nest. */

async function runVaultLedgerTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (probe, label, timeout = 12000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const value = probe();
      if (value) return value;
      await sleep(50);
    }
    throw new Error(`timed out waiting for ${label}`);
  };
  const SHEET_KEYS = ['hp', 'attack', 'magic', 'defense', 'resistance', 'speed', 'luck'];
  const matches = (sheet, record) => !!sheet && Number(sheet.number) === Number(record.sheet.number)
    && sheet.tier === record.sheet.tier
    && SHEET_KEYS.every((key) => Number(sheet[key]) === Number(record.sheet[key]));

  try {
    check('the vault ledger is loaded', !!window.VaultLedger
      && typeof VaultLedger.audit === 'function' && typeof VaultLedger.repair === 'function');

    const goodRecord = vaultRecordFor(3358);
    const missingRecord = vaultRecordFor(123);
    const mismatchedRecord = vaultRecordFor(500);
    const shell = (record, extra = {}) => normalizeSprite({
      id: `sp_vault_${String(record.number).padStart(5, '0')}`,
      name: record.name,
      eggLabel: `Vault #${String(record.number).padStart(5, '0')}`,
      vaultNumber: record.number,
      element: record.element,
      breed: record.breed,
      stage: 'baby',
      level: 1,
      hatch: 100,
      needs: { hunger: 70, energy: 70, joy: 70, clean: 70 },
      hollowdex: { ...record.sheet },
      ...extra,
    });
    const good = shell(goodRecord);
    const missing = shell(missingRecord);
    missing.hollowdex = null;
    const mismatched = shell(mismatchedRecord);
    mismatched.hollowdex = { ...mismatchedRecord.sheet, hp: Number(mismatchedRecord.sheet.hp) + 7 };
    const duplicate = shell(goodRecord, { id: 'sp_vault_03358_copy', name: 'Copy' });
    const unknown = normalizeSprite({ id: 'sp_vault_broken', name: 'Broken', stage: 'baby' });
    state.sprites.push(good, missing, mismatched, duplicate, unknown);
    const spritesBefore = state.sprites.length;

    const audit = VaultLedger.audit(state);
    check('the audit counts vault-looking sprites',
      audit.total === 5 && audit.records === 3,
      `${audit.total} sprites · ${audit.records} records`);
    check('the audit names the dropped sheet',
      audit.missing.length === 1 && audit.missing[0].number === 123,
      JSON.stringify(audit.missing));
    check('the audit names the mismatched sheet',
      audit.mismatched.length === 1 && audit.mismatched[0].number === 500,
      JSON.stringify(audit.mismatched));
    check('the audit names the duplicate record',
      audit.duplicates.length === 1 && audit.duplicates[0].number === 3358
        && audit.duplicates[0].ids.length === 2,
      JSON.stringify(audit.duplicates));
    check('the audit names the unnumbered vault sprite',
      audit.unknown.length === 1 && audit.unknown[0].id === 'sp_vault_broken',
      JSON.stringify(audit.unknown));
    check('the audit offers exactly the sheets it can rebuild',
      audit.repairable === 2 && audit.healthy === false,
      `${audit.repairable} repairable`);

    /* The health screen is the player-facing route. */
    openHollowHealth();
    const card = await waitFor(() => document.querySelector('[data-health-vault]'), 'vault ledger card');
    check('Hollow Health shows the Vault record card',
      /2 sheets can be rebuilt/.test(card.textContent)
        && /1 duplicate record/.test(card.textContent)
        && /1 unnumbered Vault sprite/.test(card.textContent),
      card.textContent.replace(/\s+/g, ' ').slice(0, 140));
    const button = card.querySelector('[data-health-vault-repair]');
    check('the health card offers a sheet rebuild', !!button,
      button ? button.textContent : 'missing');
    if (button) button.click();

    const repaired = VaultLedger.audit(state);
    check('repair rebuilds every sheet the record can prove',
      repaired.repairable === 0 && repaired.missing.length === 0 && repaired.mismatched.length === 0,
      `${repaired.repairable} left`);
    check('the rebuilt sheet matches the missing record',
      matches(missing.hollowdex, missingRecord),
      JSON.stringify(missing.hollowdex));
    check('the rebuilt sheet matches the mismatched record',
      matches(mismatched.hollowdex, mismatchedRecord),
      JSON.stringify(mismatched.hollowdex));
    check('the good record is left alone', matches(good.hollowdex, goodRecord));
    check('a repair never deletes a puffle', state.sprites.length === spritesBefore,
      `${state.sprites.length} of ${spritesBefore}`);
    check('duplicates stay reported instead of removed',
      repaired.duplicates.length === 1 && state.sprites.includes(duplicate),
      `${repaired.duplicates.length} duplicate group`);
    check('an unnumbered vault sprite stays reported',
      repaired.unknown.length === 1 && state.sprites.includes(unknown));

    await sleep(400);
    saveState(true);
    await sleep(250);
    let live = null;
    try { live = JSON.parse(localStorage.getItem('sprite-hollow.save.v2') || 'null'); } catch (err) { live = null; }
    const savedMissing = live && (live.sprites || []).find((sprite) => sprite && sprite.id === missing.id);
    const savedMismatched = live && (live.sprites || []).find((sprite) => sprite && sprite.id === mismatched.id);
    check('the rebuilt sheets are written to the save',
      matches(savedMissing && savedMissing.hollowdex, missingRecord)
        && matches(savedMismatched && savedMismatched.hollowdex, mismatchedRecord),
      savedMissing ? `#123 hp ${savedMissing.hollowdex && savedMissing.hollowdex.hp}` : 'missing');
  } catch (err) {
    checks.push({ name: 'vault ledger suite ran', ok: false, detail: err && err.message ? err.message : String(err) });
  }
  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
