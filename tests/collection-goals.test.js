/* Runs inside the real game frame after boot with a disposable save. */

async function runCollectionGoalsTest() {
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
  const closeAll = () => { for (let i = 0; i < 4; i += 1) closeTopOverlay(); };
  const textOf = (node) => (node && node.textContent ? node.textContent.trim() : '');

  try {
    await waitFor(() => document.querySelector('[data-tab="collection"]'), 'app navigation');
    document.querySelector('[data-tab="collection"]').click();
    const rail = await waitFor(() => document.querySelector('[data-collection-goals] .goal-card'), 'next-goal rail');
    const cards = [...document.querySelectorAll('[data-goal-kind]')];
    const kinds = cards.map((card) => card.dataset.goalKind);
    check('the rail shows family, chart, biome, and egg goals',
      cards.length === 4 && ['family', 'constellation', 'biome', 'egg'].every((kind) => kinds.includes(kind)),
      kinds.join(' · '));

    check('every goal card carries progress and a next target',
      cards.every((card) => card.dataset.goalId
        && card.querySelector('.gc-count')
        && card.querySelector('.gc-bar i')
        && card.querySelector('.gc-note')),
      cards.map((card) => `${card.dataset.goalKind}:${card.dataset.goalId}`).join(' · '));

    const family = cards.find((card) => card.dataset.goalKind === 'family');
    const familyId = family && family.dataset.goalId;
    const familyName = familyId && ELEMENTS[familyId] ? ELEMENTS[familyId].name : '';
    family.click();
    await waitFor(() => document.querySelector('.overlay .sheet'), 'family target sheet');
    check('the family goal opens the next missing type, not a family picker',
      !!familyName && textOf(document.querySelector('.overlay .sheet')).includes(familyName)
        && !document.querySelector('[data-type-family-toggle]')
        && !document.querySelector('[data-type-family-browser]')
        && !document.querySelector('[data-type-family-option]'),
      `${familyId} · ${familyName}`);
    closeAll();
    await waitFor(() => !document.querySelector('.overlay'), 'family sheet close');

    const chart = cards.find((card) => card.dataset.goalKind === 'constellation');
    const chartName = textOf(chart.querySelector('.gc-title'));
    chart.click();
    await waitFor(() => document.querySelector('.overlay .sheet'), 'constellation target sheet');
    check('the chart goal opens its constellation sheet',
      !!chartName && textOf(document.querySelector('.overlay .sheet')).includes(chartName),
      chartName);
    closeAll();
    await waitFor(() => !document.querySelector('.overlay'), 'chart sheet close');

    const biome = cards.find((card) => card.dataset.goalKind === 'biome');
    const biomeName = textOf(biome.querySelector('.gc-title'));
    biome.click();
    await waitFor(() => document.querySelector('.overlay .sheet'), 'biome target sheet');
    check('the biome goal opens the focused atlas',
      !!biomeName && textOf(document.querySelector('.overlay .sheet')).includes(biomeName),
      biomeName);
    closeAll();
    await waitFor(() => !document.querySelector('.overlay'), 'biome sheet close');

    const egg = cards.find((card) => card.dataset.goalKind === 'egg');
    const eggId = egg.dataset.goalId;
    egg.click();
    const eggCard = await waitFor(
      () => document.querySelector(`#nest-type-shop [data-buy-type="${eggId}"]`),
      'pinned type egg',
    );
    check('the egg goal pins the next missing egg in the Nest',
      App.tab === 'nest' && !!eggCard && !!document.querySelector('#nest-apex-quick'),
      `${eggId} · ${App.tab}`);
    check('opening a goal does not add a family filter to the rail',
      !document.querySelector('[data-collection-goals] [data-type-family-toggle]')
        && !document.querySelector('[data-collection-goals] select'));

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    checks.push({ name: 'collection next-goal regression completed', ok: false, detail: err && err.message ? err.message : String(err) });
    return { pass: false, checks };
  }
}
