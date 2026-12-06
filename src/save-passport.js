/* Save passport: a records-only transfer for Everything Vault puffles and eggs.

   Whole-save codes replace a Hollow. A passport adds the Vault puffles it
   carries to whatever Hollow is already on the device, so a minted or hatched
   record can cross from one phone to another without an account and without
   bringing coins, streaks, rooms or quest progress along. Each entry names the record number
   and its deterministic roll seed, keeps a sprite snapshot for the puffle's
   current look and care, and carries the printed sheet. An import rebuilds the
   record from the vault roll, re-stamps the seven-number sheet from that
   record (never from the pasted text) and only then adds the puffle, so a
   damaged or hand-edited sheet cannot arrive as a fake battle record. */

const SAVE_PASSPORT_FORMAT = 'sprite-hollow-passport';
const SAVE_PASSPORT_VERSION = 1;
const SAVE_PASSPORT_MAX = 10000;

function passportRecordCount() {
  return typeof VAULT_RECORD_COUNT !== 'undefined' ? VAULT_RECORD_COUNT : 10000;
}

/* The same seed src/vault-records.js hashes: record N rolls from `vault|N-1`. */
function passportSeedFor(number) {
  return `vault|${Math.max(0, Math.floor(Number(number) || 0) - 1)}`;
}

function passportVaultId(number) {
  return `sp_vault_${String(number).padStart(5, '0')}`;
}

function passportSheetFor(sprite, record) {
  const sheet = typeof normalizeHollowdexStats === 'function'
    ? normalizeHollowdexStats(sprite && sprite.hollowdex)
    : null;
  if (sheet) return sheet;
  return record ? { ...record.sheet } : null;
}

/* The snapshot is run through the save normalizer so a passport only ever
   carries fields this build keeps on a sprite. */
function passportSpriteSnapshot(sprite) {
  try {
    return typeof normalizeSprite === 'function'
      ? normalizeSprite(JSON.parse(JSON.stringify(sprite)))
      : JSON.parse(JSON.stringify(sprite));
  } catch (err) {
    return null;
  }
}

function savePassportPuffles(source = state) {
  const sprites = Array.isArray(source && source.sprites) ? source.sprites : [];
  const seen = {};
  const rows = [];
  sprites.forEach((sprite) => {
    if (!sprite) return;
    const number = typeof vaultNumberForSprite === 'function' ? vaultNumberForSprite(sprite) : null;
    if (!number || seen[number]) return;
    seen[number] = true;
    const record = typeof vaultRecordFor === 'function' ? vaultRecordFor(number) : null;
    rows.push({
      number,
      seed: passportSeedFor(number),
      stage: sprite.stage === 'egg' ? 'egg' : 'hatched',
      name: (sprite.name && String(sprite.name)) || (record && record.name) || `Vault #${number}`,
      tier: record ? record.tier : null,
      sheet: passportSheetFor(sprite, record),
      sprite: passportSpriteSnapshot(sprite),
    });
  });
  return rows;
}

function buildSavePassport(source = state) {
  const puffles = savePassportPuffles(source);
  return {
    format: SAVE_PASSPORT_FORMAT,
    version: SAVE_PASSPORT_VERSION,
    app: typeof APP_VERSION !== 'undefined' ? APP_VERSION : null,
    exportedAt: new Date().toISOString(),
    hollow: source && source.hollowName ? source.hollowName : null,
    count: puffles.length,
    puffles,
  };
}

function encodeSavePassport(source = state) {
  return JSON.stringify(buildSavePassport(source));
}

/* Read a passport without touching the Hollow. Bad structure is an error; a
   single bad entry is dropped and counted, so one hand-edited row cannot stop
   the other records from travelling. */
function parseSavePassport(text) {
  const source = String(text || '').trim();
  if (!source) throw new Error('Paste a passport, or choose a file, first.');
  const limit = typeof SAVE_CODE_MAX === 'number' ? SAVE_CODE_MAX : 12 * 1024 * 1024;
  if (source.length > limit) throw new Error('That file is too big to be a Hollow passport.');
  let parsed;
  try {
    parsed = JSON.parse(source);
  } catch (err) {
    throw new Error('That passport is not readable JSON.');
  }
  if (!parsed || typeof parsed !== 'object' || parsed.format !== SAVE_PASSPORT_FORMAT) {
    throw new Error('That is not a Sprite Hollow passport.');
  }
  if (Math.floor(Number(parsed.version)) !== SAVE_PASSPORT_VERSION) {
    throw new Error('That passport comes from a different version of Sprite Hollow.');
  }
  if (!Array.isArray(parsed.puffles)) throw new Error('That passport has no puffles in it.');
  if (parsed.puffles.length > SAVE_PASSPORT_MAX) {
    throw new Error('That passport lists more puffles than the Vault has records.');
  }
  const count = passportRecordCount();
  const seen = {};
  const puffles = [];
  let rejected = 0;
  parsed.puffles.forEach((row) => {
    const number = Math.floor(Number(row && row.number));
    const valid = number >= 1 && number <= count
      && row.seed === passportSeedFor(number);
    if (!valid) {
      rejected += 1;
      return;
    }
    if (seen[number]) return;
    seen[number] = true;
    puffles.push({
      number,
      seed: passportSeedFor(number),
      stage: row.stage === 'egg' ? 'egg' : 'hatched',
      name: typeof row.name === 'string' ? row.name.slice(0, 40) : '',
      tier: typeof row.tier === 'string' ? row.tier.slice(0, 24) : null,
      sheet: typeof normalizeHollowdexStats === 'function' ? normalizeHollowdexStats(row.sheet) : null,
      sprite: row.sprite && typeof row.sprite === 'object' ? row.sprite : null,
    });
  });
  if (!puffles.length) {
    throw new Error(rejected
      ? 'No puffle in that passport is a real Vault record.'
      : 'That passport is empty.');
  }
  return {
    format: SAVE_PASSPORT_FORMAT,
    version: SAVE_PASSPORT_VERSION,
    exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : null,
    hollow: typeof parsed.hollow === 'string' ? parsed.hollow.slice(0, 40) : null,
    puffles,
    rejected,
  };
}

/* Rebuild one record as a living puffle: identity from the vault roll, the
   saved stage/level/needs/name when the snapshot belongs to this record, and
   the printed sheet always re-stamped from the record. */
function passportRecordSprite(entry) {
  const number = entry.number;
  const record = typeof vaultRecordFor === 'function' ? vaultRecordFor(number) : null;
  if (!record) return null;
  const saved = entry.sprite && typeof entry.sprite === 'object'
    && typeof normalizeSprite === 'function' ? normalizeSprite(entry.sprite) : null;
  const ownSnapshot = saved && typeof vaultNumberForSprite === 'function'
    && vaultNumberForSprite(saved) === number ? saved : null;
  /* A minted egg is a paid record too. It travels as an egg with its hatch
     progress, not as a free hatched puffle. */
  const egg = entry.stage === 'egg' || !!(ownSnapshot && ownSnapshot.stage === 'egg');
  const base = makeSprite({
    id: passportVaultId(number),
    name: record.name,
    eggLabel: `Vault #${String(number).padStart(5, '0')}`,
    stage: 'baby',
    hatch: 100,
    element: ELEMENTS[record.element] ? record.element : 'bloom',
    breed: BREEDS[record.breed] ? record.breed : 'puff',
    pattern: PATTERNS[record.pattern] ? record.pattern : 'plain',
    accessory: ACCESSORIES[record.accessory] ? record.accessory : 'none',
    personality: PERSONALITIES[record.personality] ? record.personality : 'sunny',
    variant: record.variant,
    fur: FUR_STYLES[record.furKey] ? record.furKey : 'puffle',
    palette: 'native',
    /* The shell is minted, not rolled: the record always arrives with the
       same coat, size and pronouns, and never a surprise shiny. */
    gender: GENDER_KEYS[number % GENDER_KEYS.length],
    size: SIZE_KEYS[number % SIZE_KEYS.length],
    shiny: false,
    shinyRolled: true,
    needs: {
      hunger: record.needs.food,
      energy: record.needs.rest,
      joy: record.needs.joy,
      clean: record.needs.clean
    }
  });
  const sprite = normalizeSprite({
    ...base,
    ...(ownSnapshot || {}),
    id: base.id,
    name: (ownSnapshot && ownSnapshot.name) || entry.name || base.name,
    stage: egg ? 'egg' : (ownSnapshot && ownSnapshot.stage && ownSnapshot.stage !== 'egg' ? ownSnapshot.stage : 'baby'),
    level: egg ? 1 : Math.max(1, Number(ownSnapshot && ownSnapshot.level) || base.level),
    hatch: egg ? Math.max(0, Math.min(99, Number(ownSnapshot && ownSnapshot.hatch) || 0)) : 100,
    needs: (ownSnapshot && ownSnapshot.needs) || base.needs,
    vaultNumber: number,
    eggLabel: base.eggLabel,
    hollowdex: { ...record.sheet, number }
  });
  sprite.hollowdex = { ...record.sheet, number };
  sprite.vaultNumber = number;
  sprite.eggLabel = base.eggLabel;
  return sprite;
}

function savePassportSummary(passport, target = state) {
  const sprites = Array.isArray(target && target.sprites) ? target.sprites : [];
  const present = new Set(sprites
    .map((sprite) => (typeof vaultNumberForSprite === 'function' ? vaultNumberForSprite(sprite) : null))
    .filter(Boolean));
  const numbers = (passport && Array.isArray(passport.puffles) ? passport.puffles : []).map((row) => row.number);
  return {
    total: numbers.length,
    add: numbers.filter((number) => !present.has(number)).length,
    skipped: numbers.filter((number) => present.has(number)).length,
  };
}

/* Add a passport's puffles to this Hollow. Existing records are never replaced
   or duplicated; coins, rooms and the rest of the save are untouched. */
function importSavePassport(passportOrText, options = {}) {
  if (typeof savesLocked === 'function' && savesLocked()) {
    return { ok: false, reason: 'locked', error: 'Finish save recovery before importing a passport.', added: 0, skipped: [], repaired: 0 };
  }
  let passport = passportOrText;
  if (typeof passportOrText === 'string') {
    try {
      passport = parseSavePassport(passportOrText);
    } catch (err) {
      return { ok: false, reason: 'invalid', error: err.message || 'That passport could not be read.', added: 0, skipped: [], repaired: 0 };
    }
  }
  if (!passport || !Array.isArray(passport.puffles)) {
    return { ok: false, reason: 'invalid', error: 'That is not a Sprite Hollow passport.', added: 0, skipped: [], repaired: 0 };
  }
  const present = new Set(state.sprites
    .map((sprite) => (typeof vaultNumberForSprite === 'function' ? vaultNumberForSprite(sprite) : null))
    .filter(Boolean));
  const added = [];
  const skipped = [];
  const sheetKeys = ['hp', 'attack', 'magic', 'defense', 'resistance', 'speed', 'luck'];
  let addedEggs = 0;
  let repaired = 0;
  passport.puffles.forEach((entry) => {
    if (present.has(entry.number)) {
      skipped.push(entry.number);
      return;
    }
    const record = typeof vaultRecordFor === 'function' ? vaultRecordFor(entry.number) : null;
    if (!record) {
      skipped.push(entry.number);
      return;
    }
    const sprite = passportRecordSprite(entry);
    if (!sprite) {
      skipped.push(entry.number);
      return;
    }
    /* A sheet that does not match the record is rebuilt, not rejected: an old
       export may predate provenance repair, and the record is the authority. */
    const claimed = entry.sheet;
    if (!claimed || sheetKeys.some((key) => Number(claimed[key]) !== Number(record.sheet[key]))) {
      repaired += 1;
    }
    if (state.sprites.some((other) => other && other.id === sprite.id)) sprite.id = uid('sp');
    state.sprites.push(sprite);
    present.add(entry.number);
    added.push(sprite);
    if (sprite.stage === 'egg') addedEggs += 1;
  });
  if (added.length) {
    if (!state.started) state.started = true;
    const firstHatched = added.find((sprite) => sprite.stage !== 'egg');
    if (!state.activeId && firstHatched) state.activeId = firstHatched.id;
    commit('passportImport', {
      added: added.length,
      eggs: addedEggs,
      skipped: skipped.length,
      numbers: added.map((sprite) => sprite.vaultNumber),
    });
    if (options.immediate && typeof saveState === 'function') saveState(true);
  }
  return {
    ok: true,
    added: added.length,
    eggs: addedEggs,
    repaired,
    skipped,
    sprites: added,
    names: added.map((sprite) => sprite.name || `Vault #${sprite.vaultNumber}`),
    passport,
  };
}

function openSavePassport(options = {}) {
  if (typeof openSheet !== 'function') return null;
  const rows = savePassportPuffles(state);
  const field = 'width:100%;min-height:96px;padding:10px 12px;border-radius:13px;background:rgba(255,255,255,.06);border:1px solid var(--line);color:var(--text);font-size:11px;line-height:1.5;word-break:break-all;resize:vertical;outline:none';
  const eggCount = rows.filter((row) => row.stage === 'egg').length;
  const countLabel = `${rows.length} Vault record${rows.length === 1 ? '' : 's'}`
    + (eggCount ? ` (${rows.length - eggCount} hatched · ${eggCount} egg${eggCount === 1 ? '' : 's'})` : '');
  const sheet = openSheet({
    key: 'save-passport',
    title: '🛂 Save passport',
    sub: `${countLabel} · no account needed`,
    body: `
      <div class="card" style="padding:12px">
        <div class="between"><b>Vault records only</b><span class="chip">${rows.length}</span></div>
        <p class="tiny muted" style="margin:5px 0 0;line-height:1.5">A passport carries the Vault records you minted or hatched — puffles with their record numbers, looks and battle sheets, and eggs with their hatch progress — so a record you paid for cannot be stranded on one phone. It <b>adds</b> them to the Hollow on the other device — coins, rooms, streaks and the rest of the save stay behind.</p>
      </div>

      <div class="section-title"><h2>Export</h2><span data-passport-size>${rows.length ? 'ready' : 'no records yet'}</span></div>
      <textarea data-passport-code readonly aria-label="Your Vault passport" placeholder="${rows.length ? 'Packing your passport…' : 'Mint or hatch a Vault record in the Nest first.'}" style="${field}"${rows.length ? '' : ' disabled'}>${rows.length ? '' : ''}</textarea>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">
        <button class="btn btn-primary btn-sm" data-passport-copy${rows.length ? '' : ' disabled'}>Copy passport</button>
        <button class="btn btn-soft btn-sm" data-passport-download${rows.length ? '' : ' disabled'}>Download file</button>
      </div>

      <div class="section-title"><h2>Import</h2><span>adds, never replaces</span></div>
      <textarea data-passport-input aria-label="Paste a Vault passport" placeholder="Paste a passport here…" style="${field}"></textarea>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">
        <button class="btn btn-gold btn-sm" data-passport-import>Add these puffles</button>
        <label class="btn btn-soft btn-sm" style="cursor:pointer;margin:0">Choose a file<input type="file" accept=".json,.txt,application/json,text/plain" data-passport-file hidden></label>
      </div>
      <p class="tiny muted" data-passport-note style="margin:8px 2px 0;line-height:1.5">Records you already have are skipped, so importing the same passport twice cannot duplicate a puffle. A sheet that does not match its record is rebuilt from the Vault.</p>`,
    onMount: (root, close) => {
      const out = root.querySelector('[data-passport-code]');
      const size = root.querySelector('[data-passport-size]');
      const copyBtn = root.querySelector('[data-passport-copy]');
      const fileBtn = root.querySelector('[data-passport-download]');
      const input = root.querySelector('[data-passport-input]');
      const importBtn = root.querySelector('[data-passport-import]');
      const note = root.querySelector('[data-passport-note]');
      let code = rows.length ? encodeSavePassport(state) : '';
      if (out && code) {
        out.value = code;
        size.textContent = `${Math.max(1, Math.round(code.length / 1024))} KB · ${rows.length} record${rows.length === 1 ? '' : 's'}`;
      }
      const refreshExport = () => {
        const next = savePassportPuffles(state);
        code = next.length ? encodeSavePassport(state) : '';
        if (out) out.value = code;
        if (size) size.textContent = next.length ? `${Math.max(1, Math.round(code.length / 1024))} KB · ${next.length} record${next.length === 1 ? '' : 's'}` : 'no records yet';
        [copyBtn, fileBtn].forEach((button) => { if (button) button.disabled = !next.length; });
      };
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          if (!code) return;
          const copied = await copyToClipboard(code);
          if (copied || copyFromField(out)) toast('Passport copied.', '🛂');
          else toast('Select the passport and copy it by hand.', '🛂');
        });
      }
      if (fileBtn) {
        fileBtn.addEventListener('click', () => {
          if (!code) return;
          const stamp = new Date().toISOString().slice(0, 10);
          if (!downloadSaveCode(code, `sprite-hollow-passport-${stamp}.json`)) {
            toast('This device will not save files. Use Copy passport instead.', '⚠️');
          }
        });
      }
      const runImport = (text) => {
        const result = importSavePassport(text);
        if (!result.ok) {
          note.textContent = result.error || 'That passport could not be read.';
          toast(note.textContent, '⚠️');
          return result;
        }
        const parts = [];
        const puffles = result.added - result.eggs;
        if (puffles) parts.push(`${puffles} puffle${puffles === 1 ? '' : 's'} joined this Hollow`);
        if (result.eggs) parts.push(`${result.eggs} egg${result.eggs === 1 ? '' : 's'} joined the Nest`);
        if (!result.added) parts.push('Every record in that passport is already here');
        if (result.skipped.length) parts.push(`${result.skipped.length} already here`);
        if (result.repaired) parts.push(`${result.repaired} sheet${result.repaired === 1 ? '' : 's'} rebuilt from the Vault record`);
        note.textContent = `${parts.join(' · ')}.`;
        toast(result.added ? 'Vault passport read. New records are in the Nest.' : 'Nothing new in that passport.', '🛂');
        refreshExport();
        return result;
      };
      if (importBtn) {
        importBtn.addEventListener('click', () => runImport(input ? input.value : ''));
      }
      const fileInput = root.querySelector('[data-passport-file]');
      if (fileInput) {
        fileInput.addEventListener('change', async (event) => {
          const file = event.target.files && event.target.files[0];
          if (!file) return;
          try {
            runImport(await file.text());
          } catch (err) {
            note.textContent = err && err.message ? err.message : 'That file is not a Hollow passport.';
            toast(note.textContent, '⚠️');
          } finally {
            event.target.value = '';
          }
        });
      }
    },
  });
  return sheet;
}

window.SavePassport = Object.freeze({
  FORMAT: SAVE_PASSPORT_FORMAT,
  VERSION: SAVE_PASSPORT_VERSION,
  seedFor: passportSeedFor,
  build: buildSavePassport,
  encode: encodeSavePassport,
  parse: parseSavePassport,
  puffles: savePassportPuffles,
  summary: savePassportSummary,
  import: importSavePassport,
  open: openSavePassport,
});
