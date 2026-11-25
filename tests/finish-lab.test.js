/* Runs inside the real game frame after boot with a disposable save.

   The Finish Lab is a lazy family x style row matrix with one column per finish.
   This checks the Codex entry point, the initial virtual window, renderer reuse,
   family-scope switching, and adding/removing a style. */

async function runFinishLabTest() {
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
      } catch (err) {
        lastError = err;
      }
      await sleep(50);
    }
    throw new Error(`timed out waiting for ${label}${lastError ? ` (${lastError.message})` : ''}`);
  };

  try {
    await waitFor(() => document.querySelector('[data-tab="codex"]'), 'app navigation');
    document.querySelector('[data-tab="codex"]').click();
    const labButton = await waitFor(() => document.querySelector('[data-open-finish-lab]'), 'Codex Finish Lab tile');
    labButton.click();

    const lab = await waitFor(() => document.querySelector('[data-finish-lab]'), 'Finish Lab sheet');
    const gridBox = lab.querySelector('[data-lab-grid]');
    const styleChips = lab.querySelector('[data-lab-style-chips]');
    const rows = () => [...gridBox.querySelectorAll('[data-lab-row]')];
    const totalRows = () => Number(lab.dataset.labRows || 0);
    const visibleRows = () => Number(lab.dataset.labVisible || 0);

    await waitFor(() => rows().length > 0, 'first Finish Lab batch');
    const styleCount = styleChips.querySelectorAll('[data-lab-style-chip]').length;
    check('the Finish Lab opens from the Codex with a full family matrix',
      totalRows() === SPRITE_PUFFLE_FAMILY.length * styleCount,
      `${totalRows()} rows · ${SPRITE_PUFFLE_FAMILY.length} breeds × ${styleCount} styles`);
    check('only the first virtual batch mounts',
      visibleRows() > 0 && visibleRows() < totalRows() && rows().length === visibleRows(),
      `${visibleRows()} mounted of ${totalRows()}`);

    const firstRow = rows()[0];
    check('a matrix row has one cell for every finish plus None',
      firstRow?.querySelectorAll('[data-lab-cell]').length === FINISH_KEYS.length + 1,
      `${firstRow?.querySelectorAll('[data-lab-cell]').length || 0} cells`);
    check('matrix cells use the existing sprite renderer',
      firstRow?.querySelectorAll('.finish-lab-cell svg').length === FINISH_KEYS.length + 1,
      `${firstRow?.querySelectorAll('.finish-lab-cell svg').length || 0} rendered SVGs`);

    const puffleTotal = totalRows();
    /* The two scopes are one row per breed and one row per species family, so
       neither is guaranteed to be the bigger list. What matters is that the
       switch rebuilds the grid through the same lazy path, not which scope has
       more rows. */
    lab.querySelector('[data-lab-scope="codex"]').click();
    await waitFor(() => totalRows() !== puffleTotal, 'All Codex families scope');
    check('switching the family scope rebuilds rows through the same lazy grid',
      totalRows() !== puffleTotal && totalRows() > 0 && rows().length < totalRows(),
      `${puffleTotal} Puffle rows → ${totalRows()} Codex-family rows`);

    const beforeStyle = totalRows();
    const styleAdd = lab.querySelector('[data-lab-style-add]');
    styleAdd.value = 'galaxy';
    styleAdd.dispatchEvent(new Event('change', { bubbles: true }));
    await waitFor(() => totalRows() > beforeStyle, 'added style row set');
    check('adding a style expands the matrix without rendering every row',
      totalRows() > beforeStyle && rows().length < totalRows(),
      `${beforeStyle} → ${totalRows()} rows · ${rows().length} mounted`);

    lab.querySelector('[data-lab-remove-style="galaxy"]').click();
    await waitFor(() => totalRows() === beforeStyle, 'removed style row set');
    check('removing a style returns the matrix to its prior row count',
      totalRows() === beforeStyle,
      `${totalRows()} rows`);

    document.querySelector('.overlay [data-close]')?.click();
    await waitFor(() => !document.querySelector('[data-finish-lab]'), 'Finish Lab close');
    check('closing the Finish Lab removes the sheet', !document.querySelector('[data-finish-lab]'));
  } catch (err) {
    check('Finish Lab regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
