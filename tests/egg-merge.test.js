/* Runs inside the real game frame after boot with a disposable save.

   Egg merging trades two shells for one hatched puffle of a new breed. An egg
   and a hatched sprite are not a valid pair. */

async function runEggMergeTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  try {
    const first = findSprite('egg-merge-first');
    const second = findSprite('egg-merge-second');
    const grown = findSprite('egg-merge-grown');
    if (!first || !second || !grown) throw new Error('egg merge fixture is incomplete');
    const breeds = [first.breed, second.breed];

    const mismatch = Actions.previewMerge(first.id, grown.id);
    check('an egg and a hatched sprite are rejected',
      mismatch.error === 'Merge two eggs or two hatched sprites.', mismatch.error || 'no error');

    /* An egg merge is not a fusion, so it must neither use nor spend the
       First Flight fusion waiver. */
    state.flight = { startedAt: Date.now() };
    const waiverHeld = firstFlightMergeWaived();
    const coinsBefore = state.coins;
    const before = state.sprites.length;
    const preview = Actions.previewMerge(first.id, second.id);
    check('an egg merge leaves First Flight unspent',
      waiverHeld && preview.waived === false,
      preview.error || `waived=${preview.waived}`);
    const previewWhy = preview.why || {};
    check('an egg merge records why the child rolled',
      !!previewWhy.type?.from && !!previewWhy.palette?.palette
        && previewWhy.type.element === preview.child?.element
        && previewWhy.palette.palette === preview.child?.palette,
      `${previewWhy.type?.from || '?'} / ${previewWhy.palette?.kind || '?'}`);
    check('the egg-merge breed rule excludes both parents',
      previewWhy.breed?.kind === 'new-egg-merge'
        && !!previewWhy.breed.breed
        && (previewWhy.breed.excluded || []).includes(first.breed)
        && (previewWhy.breed.excluded || []).includes(second.breed)
        && !(previewWhy.breed.excluded || []).includes(previewWhy.breed.breed),
      `${previewWhy.breed?.breed || '?'} excluded ${(previewWhy.breed?.excluded || []).join(', ')}`);
    const eggMergeWhy = typeof mergeWhyHTML === 'function' ? mergeWhyHTML(preview, previewWhy) : '';
    check('the egg merge explanation contains the new-breed rule',
      eggMergeWhy.includes('data-merge-why') && eggMergeWhy.includes('new breed roll'));

    /* Exercise the real modal: choose both eggs through the Nest picker, open
       the preview, and assert the breakdown was inserted into the result. */
    App.go('nest');
    for (let attempt = 0; attempt < 80 && !document.querySelector('#nest-merge'); attempt += 1) await sleep(50);
    document.querySelector('[data-slot="a"]')?.click();
    for (let attempt = 0; attempt < 40 && !document.querySelector(`[data-pick="${first.id}"]`); attempt += 1) await sleep(50);
    document.querySelector(`[data-pick="${first.id}"]`)?.click();
    await sleep(40);
    document.querySelector('[data-slot="b"]')?.click();
    for (let attempt = 0; attempt < 40 && !document.querySelector(`[data-pick="${second.id}"]`); attempt += 1) await sleep(50);
    document.querySelector(`[data-pick="${second.id}"]`)?.click();
    await sleep(40);
    document.querySelector('[data-fuse]')?.click();
    for (let attempt = 0; attempt < 60 && !document.querySelector('[data-merge-why]'); attempt += 1) await sleep(50);
    const modalWhy = document.querySelector('[data-merge-why]');
    check('the egg merge result modal shows the why breakdown',
      !!modalWhy && modalWhy.textContent.includes('Why this result')
        && modalWhy.textContent.includes('Breed') && modalWhy.textContent.includes('new breed roll'),
      modalWhy ? modalWhy.textContent.slice(0, 160) : 'no breakdown');
    document.querySelector('.overlay [data-close]')?.click();
    await sleep(40);

    const result = preview.error ? null : Actions.completeMerge(first.id, second.id, preview.child);
    const child = result && result.child;
    check('two eggs fuse into one hatched puffle',
      !!result && result.ok && result.eggMerge && child
        && child.stage !== 'egg'
        && child.hatch === 100
        && state.sprites.length === before - 1
        && state.sprites.filter((sprite) => sprite.id === child.id).length === 1,
      result ? `${state.sprites.length} sprites · ${child?.stage}` : preview.error);
    check('the two shells are consumed',
      !!result && result.ok && !findSprite(first.id) && !findSprite(second.id),
      result?.ok ? `${first.id}, ${second.id}` : 'merge failed');
    check('the child breed differs from both shells',
      !!child && !breeds.includes(child.breed),
      child ? `${breeds.join(' + ')} -> ${child.breed}` : 'no child');
    check('an egg merge charges its quoted cost',
      !!result && state.coins === coinsBefore - preview.cost && !state.flight.waiverUsed,
      result ? `${coinsBefore} -> ${state.coins} · waiverUsed=${!!state.flight.waiverUsed}` : preview.error);
    check('the egg-merge explanation names the actual child breed',
      !!child && previewWhy.breed?.breed === child.breed,
      child ? `${previewWhy.breed?.breed} / ${child.breed}` : 'no child');

    const mate = makeSprite({ element: 'tide', breed: 'sprig', stage: 'elder', level: 10, name: 'Tide Mate', palette: 'aurora' });
    state.sprites.push(mate);
    const normal = Actions.previewMerge(grown.id, mate.id);
    check('a normal merge also records actual parent rolls',
      !!normal.why?.type?.from && !!normal.why?.breed?.kind && !!normal.why?.palette?.kind
        && normal.why.type.element === normal.child?.element
        && normal.why.breed.breed === normal.child?.breed
        && normal.why.palette.palette === normal.child?.palette,
      normal.error || `${normal.why?.type?.from || '?'} / ${normal.why?.breed?.kind || '?'} / ${normal.why?.palette?.kind || '?'}`);
    const normalWhy = typeof mergeWhyHTML === 'function' ? mergeWhyHTML(normal, normal.why) : '';
    check('a normal merge explains its type, breed and palette',
      normalWhy.includes('data-merge-why')
        && normalWhy.includes('>Type<')
        && normalWhy.includes('>Breed<')
        && normalWhy.includes('>Palette<'));

    /* The gate's number lives in one place. The merge refusal and the pair
       step's copy read MERGE_LEVEL, so raising the gate cannot leave a "level
       3" behind: the rendered strings are compared against the constant, and
       the sources are read to prove each one interpolates it rather than
       repeating a number that happens to equal it today. */
    const gate = FirstFlight.MERGE_LEVEL;
    const pairStep = FirstFlight.STEPS.find((step) => step.id === 'level_pair');
    check('the pair step quotes the merge gate',
      !!pairStep
        && pairStep.title === `Get both to level ${gate}`
        && pairStep.blurb.includes(`both reach level ${gate} together`),
      pairStep ? `${pairStep.title} / ${pairStep.blurb}` : 'no level_pair step');

    const below = [1, 2].map((n) => makeSprite({
      element: 'tide', breed: 'sprig', stage: 'elder', level: gate - 1, name: `Below Gate ${n}`, palette: 'aurora',
    }));
    state.sprites.push(...below);
    const gated = Actions.previewMerge(below[0].id, below[1].id);
    check('a pair below the gate is refused at the constant',
      gated.error === `Both sprites must be level ${gate} to merge.`,
      gated.error || 'merge allowed below the gate');

    const sources = {};
    for (const file of ['src/state.js', 'src/first-flight.js']) {
      const response = await fetch(`/${file}`, { cache: 'no-store' });
      sources[file] = response.ok ? await response.text() : '';
    }
    const stateSource = sources['src/state.js'];
    const flightSource = sources['src/first-flight.js'];
    check('the merge error interpolates MERGE_LEVEL',
      stateSource.includes('must be level ${MERGE_LEVEL} to merge')
        && !/must be level \d+ to merge/.test(stateSource),
      stateSource ? 'read src/state.js' : 'could not read src/state.js');
    check('the pair step copy interpolates MERGE_LEVEL',
      flightSource.includes('Get both to level ${MERGE_LEVEL}')
        && flightSource.includes('both reach level ${MERGE_LEVEL} together')
        && !/\b(?:Get both to level|both reach level) \d+/.test(flightSource),
      flightSource ? 'read src/first-flight.js' : 'could not read src/first-flight.js');
  } catch (err) {
    check('egg merge regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
