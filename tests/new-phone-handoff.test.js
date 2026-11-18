/* New phone handoff regression: local model bookkeeping, the Hollow reminder,
   the two-step sheet, the packed save code and the restore preview. */

async function runNewPhoneHandoffTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (probe, label, timeout = 12000) => {
    const start = Date.now();
    let lastError = null;
    while (Date.now() - start < timeout) {
      try {
        const value = probe();
        if (value) return value;
      } catch (err) { lastError = err; }
      await sleep(50);
    }
    throw new Error(`timed out waiting for ${label}${lastError ? ` (${lastError.message})` : ''}`);
  };

  try {
    const SH = window.SaveHandoff;
    check('SaveHandoff model is available', !!SH && SH.VERSION === 1);
    check('bookkeeping has its own local key',
      SH.KEY === 'sprite-hollow.handoff.v1' && SH.REMIND_AFTER === 14 * 24 * 60 * 60 * 1000 && SH.MIN_SPRITES === 3,
      `${SH.KEY} · ${SH.REMIND_AFTER}`);
    check('handoff bookkeeping stays out of the save',
      !Object.prototype.hasOwnProperty.call(state, 'handoff'));

    localStorage.removeItem(SH.KEY);
    const view = SH.preview(state);
    check('preview reads the live Hollow',
      !!view && view.hollowName === 'Handoff Hollow' && view.sprites === 4
      && view.eggs === 1 && view.grown === 3 && view.coins === 1500,
      JSON.stringify(view));
    check('preview refuses anything that is not a save',
      SH.preview(null) === null && SH.preview({ sprites: [] }) === null
      && SH.preview({ sprites: [], theme: {} }) === null);

    const note = SH.noteFor(state);
    check('a Hollow with no export is reminded',
      note.due === true && note.reason === 'never' && /off this phone/i.test(note.headline),
      note.headline);
    const thin = SH.noteFor({ started: true, theme: { scene: 'grove' }, sprites: [{ id: 'one', stage: 'baby' }] });
    check('a Hollow with one sprite is left alone', thin.due === false && thin.reason === 'empty', thin.reason);

    /* The reminder card lives on the Hollow, not in a modal. */
    App.go('hollow');
    const nudge = await waitFor(() => {
      const host = document.querySelector('[data-handoff-nudge]');
      return host && host.querySelector('.handoff-card') ? host : null;
    }, 'handoff reminder');
    check('the Hollow shows the reminder card', /only on this phone/i.test(nudge.textContent));
    check('the reminder offers send and put-away',
      !!nudge.querySelector('[data-handoff-open]') && !!nudge.querySelector('[data-handoff-later]'));

    nudge.querySelector('[data-handoff-open]').click();
    await waitFor(() => document.querySelector('[data-sheet-key="save-handoff"] [data-handoff-pane]'), 'handoff sheet');
    const code = await waitFor(() => {
      const field = document.querySelector('[data-handoff-code]');
      return field && field.value ? field.value : null;
    }, 'handoff save code');
    check('one tap packs the existing save code', /^SH-save-[12]:/.test(code), `${code.slice(0, 10)}… ${code.length} chars`);
    check('the send step offers send, copy and a file',
      !!document.querySelector('[data-handoff-send]') && !!document.querySelector('[data-handoff-copy]')
      && !!document.querySelector('[data-handoff-download]'));
    check('the send step says why a QR square is not used',
      !!document.querySelector('[data-handoff-qr]') && /qr/i.test(document.querySelector('[data-handoff-qr]').textContent));

    const parsed = await SH.previewFromCode(code);
    check('previewFromCode reads the packed code',
      parsed.ok === true && parsed.preview.sprites === 4 && parsed.preview.coins === 1500 && parsed.preview.eggs === 1,
      parsed.ok ? '' : parsed.error);
    const broken = await SH.previewFromCode('SH-save-2:notbase64');
    check('previewFromCode explains a broken code', broken.ok === false && !!broken.error, broken.error);

    /* Step 2: paste a code, read the preview, then defer to the comparison. */
    document.querySelector('[data-handoff-tab="receive"]').click();
    const input = await waitFor(() => document.querySelector('[data-handoff-input]'), 'receive box');
    check('restore waits for a code', document.querySelector('[data-handoff-restore]').disabled === true);

    input.value = 'definitely not a save';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await waitFor(() => {
      const line = document.querySelector('[data-handoff-note]');
      return line && /read|damaged|not a Sprite Hollow save/i.test(line.textContent) ? line : null;
    }, 'bad code message');
    check('a bad code is refused with a reason',
      document.querySelector('[data-handoff-restore]').disabled === true
      && !document.querySelector('[data-handoff-preview] .handoff-preview'));

    input.value = code;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const card = await waitFor(() => document.querySelector('[data-handoff-preview] .handoff-preview'), 'restore preview');
    const facts = [...card.querySelectorAll('.handoff-facts b')].map((cell) => cell.textContent).join(',');
    check('the preview names the Hollow and its counts',
      /Handoff Hollow/.test(card.textContent) && facts === '4,1,3,4'
      && card.textContent.includes(state.coins.toLocaleString()),
      `${facts} · ${card.textContent.replace(/\s+/g, ' ').slice(0, 120)}`);
    check('the preview names eggs, grown sprites and coins',
      /eggs/i.test(card.textContent) && /grown/i.test(card.textContent) && /coins/i.test(card.textContent));
    check('review becomes available once a code is read',
      document.querySelector('[data-handoff-restore]').disabled === false);

    const before = state.sprites.length;
    document.querySelector('[data-handoff-restore]').click();
    const chooser = await waitFor(() => document.querySelector('[data-save-conflict]'), 'save comparison');
    check('review hands off to the existing save comparison',
      /Nothing has changed yet/.test(chooser.textContent)
      && !!document.querySelector('[data-save-conflict-merge]'));
    check('the handoff sheet closes behind the comparison',
      !document.querySelector('[data-sheet-key="save-handoff"]'));
    document.querySelector('[data-save-conflict-keep]').click();
    await sleep(160);
    check('keeping this device changed nothing',
      state.sprites.length === before && !document.querySelector('[data-save-conflict]'));

    /* Hollow Health is the other entry point, and it reports whether a copy
       has ever left this device. */
    openHollowHealth();
    const healthButton = await waitFor(() => document.querySelector('[data-health-handoff]'), 'health handoff entry');
    check('Hollow Health offers the new-phone handoff', !!healthButton);
    check('Hollow Health says whether a copy has left the device',
      /No save copy has left this device yet/i.test(document.querySelector('[data-sheet-key="hollow-health"]').textContent));
    healthButton.click();
    await waitFor(() => document.querySelector('[data-sheet-key="save-handoff"] [data-handoff-pane]'), 'handoff from health');
    check('the health entry opens the handoff on step 1', !!document.querySelector('[data-handoff-send]'));
    document.querySelector('[data-sheet-key="save-handoff"] [data-close]').click();
    await sleep(120);
    check('the handoff closes cleanly', !document.querySelector('[data-sheet-key="save-handoff"]'));

    /* Bookkeeping: an export quiets the reminder for two weeks, a put-away
       does the same, and either expires. */
    SH.recordExport();
    const afterExport = SH.noteFor(state);
    check('an export quiets the reminder', afterExport.due === false && afterExport.reason === 'fresh', afterExport.reason);
    const overdue = SH.noteFor(state, Date.now() + SH.REMIND_AFTER + 1000);
    check('a stale copy is reminded again after two weeks',
      overdue.due === true && overdue.reason === 'stale' && /fresh save code/i.test(overdue.headline),
      overdue.headline);

    SH.dismiss();
    const afterDismiss = SH.noteFor(state);
    check('putting the reminder away quiets it', afterDismiss.due === false && afterDismiss.reason === 'dismissed', afterDismiss.reason);
    check('a put-away is temporary',
      SH.noteFor(state, Date.now() + SH.REMIND_AFTER + 1000).due === true);

    App.refresh();
    await sleep(200);
    check('the put-away card leaves the Hollow',
      (document.querySelector('[data-handoff-nudge]') || {}).innerHTML === '');

    const memory = {
      data: {},
      getItem(key) { return Object.prototype.hasOwnProperty.call(this.data, key) ? this.data[key] : null; },
      setItem(key, value) { this.data[key] = String(value); },
      removeItem(key) { delete this.data[key]; },
    };
    SH.dismiss(5000, memory);
    SH.recordRestore(6000, memory);
    check('a restore clears the put-away',
      SH.read(memory).dismissedAt === 0 && SH.read(memory).lastRestoreAt === 6000,
      JSON.stringify(SH.read(memory)));
  } catch (err) {
    checks.push({ name: 'new phone handoff suite ran', ok: false, detail: err && err.message ? err.message : String(err) });
  }
  return { pass: checks.every((check) => check.ok), checks };
}
