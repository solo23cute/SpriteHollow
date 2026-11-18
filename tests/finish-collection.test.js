/* Runs inside the real game frame after boot with a disposable save.

   The finish collection slice lives on Collection and Codex. This checks the
   per-finish owned counts, the exact drop shares, and both filters against a
   seed with active and retired finishes. */

async function runFinishCollectionTest() {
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
  const idsIn = (selector) => [...document.querySelectorAll(`${selector} [data-sprite]`)]
    .map((card) => card.dataset.sprite)
    .sort();
  const countText = (selector) => Number((document.querySelector(selector)?.textContent.match(/^(\d+)/) || [])[1] || 0);

  try {
    await waitFor(() => document.querySelector('[data-tab="collection"]'), 'app navigation');
    document.querySelector('[data-tab="collection"]').click();
    const finishFilters = await waitFor(
      () => document.querySelector('[data-finish-filters]'),
      'Collection finish filters',
    );
    const finishButton = (key) => finishFilters.querySelector(`[data-finish-filter="${key}"]`);
    const ownedFor = (key) => Number(finishButton(key)?.dataset.finishOwned || 0);
    const oddsFor = (key) => finishFilters.querySelector(`[data-finish-odds="${key}"]`)?.textContent.trim() || '';

    check('Collection counts every owned finish, including retired sprites',
      ownedFor('all') === 6
        && ownedFor('gold') === 3
        && ownedFor('gummy') === 1
        && ownedFor('cursed') === 1
        && ownedFor('none') === 1,
      `all=${ownedFor('all')} · gold=${ownedFor('gold')} · gummy=${ownedFor('gummy')} · cursed=${ownedFor('cursed')} · none=${ownedFor('none')}`);

    const odds = [...finishFilters.querySelectorAll('[data-finish-odds]')]
      .map((node) => Number.parseFloat(node.textContent));
    check('Collection shows exact finish-drop shares that total 100%',
      oddsFor('gold') === '21%'
        && oddsFor('gummy') === '17%'
        && oddsFor('cursed') === '1%'
        && odds.length === FINISH_KEYS.length
        && Math.abs(odds.reduce((sum, value) => sum + value, 0) - 100) < 0.001,
      `gold=${oddsFor('gold')} · gummy=${oddsFor('gummy')} · cursed=${oddsFor('cursed')} · sum=${odds.reduce((sum, value) => sum + value, 0)}`);

    finishButton('gold').click();
    await waitFor(() => idsIn('[data-grid]').length === 2
      && idsIn('[data-retired-grid]').length === 1, 'Collection gold filter');
    check('Collection finish filter narrows active and retired cards to Gold',
      idsIn('[data-grid]').join(',') === 'finish-gold-bloom,finish-gold-normal'
        && idsIn('[data-retired-grid]').join(',') === 'finish-gold-retired',
      `${idsIn('[data-grid]').join(',')} · retired ${idsIn('[data-retired-grid]').join(',')}`);

    finishButton('none').click();
    await waitFor(() => idsIn('[data-grid]').length === 1
      && document.querySelector('[data-retired]')?.hidden, 'Collection no-finish filter');
    check('Collection None filter shows unfinished sprites and hides empty retirement',
      idsIn('[data-grid]').join(',') === 'finish-none-bloom'
        && document.querySelector('[data-retired]')?.hidden === true,
      idsIn('[data-grid]').join(',') || 'no cards');

    finishButton('all').click();
    await waitFor(() => idsIn('[data-grid]').length === 5
      && idsIn('[data-retired-grid]').length === 1, 'Collection finish reset');
    check('clearing the Collection finish filter restores every card',
      idsIn('[data-grid]').length === 5 && idsIn('[data-retired-grid]').length === 1,
      `${idsIn('[data-grid]').length} active · ${idsIn('[data-retired-grid]').length} retired`);

    document.querySelector('[data-tab="codex"]').click();
    const codexFilters = await waitFor(
      () => document.querySelector('[data-codex-finish-filters]'),
      'Codex finish filters',
    );
    const codexButton = (key) => codexFilters.querySelector(`[data-codex-finish="${key}"]`);
    const codexCount = document.querySelector('[data-codex-count]');
    const baseline = codexCount.textContent;
    const goldCard = document.querySelector('[data-finish-card="gold"]');

    check('Codex finish cards show owned counts and exact odds',
      Number(codexButton('gold')?.dataset.finishOwned || 0) === 3
        && goldCard?.querySelector('[data-finish-owned]')?.textContent.trim() === 'Owned × 3'
        && goldCard?.querySelector('[data-finish-odds]')?.textContent.trim() === '21% of finish drops'
        && Number(codexButton('cursed')?.dataset.finishOwned || 0) === 1,
      `gold=${codexButton('gold')?.dataset.finishOwned || 0} · ${goldCard?.querySelector('[data-finish-odds]')?.textContent.trim() || 'no odds'}`);

    codexButton('gold').click();
    await waitFor(() => countText('[data-codex-count]') === 3
      && document.querySelectorAll('[data-codex-grid] [data-type]').length === 3, 'Codex gold filter');
    const filteredTypes = [...document.querySelectorAll('[data-codex-grid] [data-type]')]
      .map((card) => card.dataset.type)
      .sort();
    check('Codex finish filter shows the types owned with that finish',
      filteredTypes.join(',') === 'bloom,ember,normal'
        && codexCount.textContent.trim() === '3 types',
      `${filteredTypes.join(',')} · ${codexCount.textContent.trim()}`);

    codexButton('all').click();
    await waitFor(() => codexCount.textContent === baseline, 'Codex finish reset');
    check('clearing the Codex finish filter restores the full type roster',
      codexCount.textContent === baseline && countText('[data-codex-count]') > 3,
      baseline);
  } catch (err) {
    check('finish collection regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
