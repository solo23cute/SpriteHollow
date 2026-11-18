/* Runs inside the real game frame. The Compass search must find a species, a
   scene, a game, and a Wiki entry in one box and reach each of them in one
   click. */

async function runHollowCompassSearchTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const sheet = () => document.querySelector('.sheet');
  const rows = () => document.querySelectorAll('[data-compass-results] [data-compass-kind]');
  const trigger = () => document.querySelector('[data-compass-search]');

  const openCompass = async () => {
    trigger().click();
    for (let attempt = 0; attempt < 40 && !document.querySelector('[data-compass-input]'); attempt += 1) await sleep(50);
    return document.querySelector('[data-compass-input]');
  };
  const typeQuery = async (input, text) => {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await sleep(120);
  };

  try {
    for (let attempt = 0; attempt < 120 && !trigger(); attempt += 1) await sleep(100);
    check('the topbar has a compass search button', !!trigger());

    const game = HollowCompassSearch.search('treat catch');
    check('a game is found by its name',
      !!game[0] && game[0].kind === 'game' && game[0].id === 'catch',
      game[0] ? `${game[0].kind}:${game[0].id}` : 'none');

    const scene = HollowCompassSearch.search('sunny grove');
    check('a scene is found by its name',
      !!scene[0] && scene[0].kind === 'scene' && scene[0].id === 'grove',
      scene[0] ? `${scene[0].kind}:${scene[0].id}` : 'none');

    const species = HollowCompassSearch.search('bloom');
    check('a species is found by its name',
      species.some((entry) => entry.kind === 'species' && entry.id === 'bloom'),
      species.slice(0, 3).map((entry) => entry.kind).join(','));

    check('results stay compact', HollowCompassSearch.search('a').length <= HollowCompassSearch.LIMIT,
      String(HollowCompassSearch.search('a').length));
    check('every kind has a direct action label',
      ['species', 'scene', 'game', 'wiki'].every((kind) => !!HollowCompassSearch.actionLabel(kind)));

    let input = await openCompass();
    check('the compass opens a compact sheet', !!input && sheet().textContent.includes('Hollow Compass'));

    await typeQuery(input, 'grove');
    check('typing filters to the scene', rows().length > 0
      && rows()[0].dataset.compassKind === 'scene'
      && rows()[0].dataset.compassId === 'grove',
      Array.from(rows()).slice(0, 3).map((row) => `${row.dataset.compassKind}:${row.dataset.compassId}`).join(','));
    check('the hint hides while there are results',
      document.querySelector('[data-compass-hint]').hidden === true);

    document.querySelector('[data-compass-results] [data-compass-kind="scene"]').click();
    await sleep(200);
    check('a scene result travels in one click', state.theme.scene === 'grove', String(state.theme.scene));
    check('the compass closes after travelling', !document.querySelector('.sheet'));

    input = await openCompass();
    await typeQuery(input, 'zzzznotathing');
    check('an empty result set shows the hint', rows().length === 0
      && document.querySelector('[data-compass-hint]').hidden === false);

    await ensureRoute('codex');
    const wiki = HollowCompassSearch.search('merging');
    check('a Wiki entry is found once the codex chunk is loaded',
      wiki.some((entry) => entry.kind === 'wiki' && entry.id === 'merging'),
      wiki.slice(0, 3).map((entry) => `${entry.kind}:${entry.id}`).join(','));

    await typeQuery(input, 'merging');
    const wikiRow = document.querySelector('[data-compass-results] [data-compass-kind="wiki"]');
    check('the Wiki result is offered in the same list', !!wikiRow && wikiRow.dataset.compassId === 'merging');
    if (wikiRow) wikiRow.click();
    await sleep(250);
    check('the Wiki entry opens its guide', !!document.querySelector('.sheet')
      && document.querySelector('.sheet').textContent.includes('Merging'),
      sheet() ? sheet().textContent.slice(0, 60) : 'no sheet');

    document.querySelector('.overlay [data-close]')?.click();
    await sleep(120);
    input = await openCompass();
    await typeQuery(input, 'bloom');
    document.querySelector('[data-compass-results] [data-compass-kind="species"]').click();
    await sleep(250);
    check('a species result opens its file', !!document.querySelector('.sheet')
      && document.querySelector('.sheet').textContent.includes('Bloom'),
      sheet() ? sheet().textContent.slice(0, 60) : 'no sheet');

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    check('hollow compass search test ran', false, err && err.message ? err.message : String(err));
    return { pass: false, checks };
  }
}
