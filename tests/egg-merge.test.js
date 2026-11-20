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
       the sources are read to prove each one is built from it rather than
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
    /* Any construction that reads the gate counts: a template literal, string
       concatenation, or a helper called with the constant. So find the
       expression around each piece of copy and require MERGE_LEVEL to appear
       in it, or in the body of a helper it calls. A number written into that
       expression fails, which is what re-hardcoding the gate looks like. */
    const expressionAround = (source, anchor) => {
      const at = source.indexOf(anchor);
      if (at < 0) return '';
      let start = at;
      while (start > 0 && !'([{;,=\n'.includes(source[start - 1])) start -= 1;
      let end = at;
      while (end < source.length && !')]};,\n'.includes(source[end])) end += 1;
      return source.slice(start, end + 1);
    };
    /* A helper counts only if its own body reads the gate. A fixed window of
       characters after the definition would sweep up unrelated code that names
       MERGE_LEVEL, letting a helper that returns 3 pass the check. */
    const closingIndex = (source, open) => {
      let depth = 0;
      for (let i = open; i < source.length; i += 1) {
        const ch = source[i];
        if (ch === '"' || ch === "'" || ch === '`') {
          i += 1;
          while (i < source.length && source[i] !== ch) i += source[i] === '\\' ? 2 : 1;
        } else if (ch === '(' || ch === '{' || ch === '[') depth += 1;
        else if (ch === ')' || ch === '}' || ch === ']') {
          depth -= 1;
          if (depth === 0) return i;
        }
      }
      return -1;
    };
    const helperBody = (source, name) => {
      const declaration = new RegExp(`\\b(?:function\\s+${name}|(?:const|let|var)\\s+${name}\\s*=)`).exec(source);
      if (!declaration) return '';
      let i = declaration.index + declaration[0].length;
      const skipSpace = () => { while (i < source.length && /\s/.test(source[i])) i += 1; };
      if (/function\s/.test(declaration[0])) {
        while (i < source.length && source[i] !== '(') i += 1;
        const close = closingIndex(source, i);
        if (close < 0) return '';
        i = close + 1;
      }
      skipSpace();
      if (source.startsWith('function', i)) {
        while (i < source.length && source[i] !== '(') i += 1;
        i = closingIndex(source, i) + 1;
        skipSpace();
      } else if (source[i] === '(') {
        i = closingIndex(source, i) + 1;
        skipSpace();
      } else if (/^[A-Za-z_$][\w$]*\s*=>/.test(source.slice(i, i + 80))) {
        i += /^[A-Za-z_$][\w$]*/.exec(source.slice(i))[0].length;
        skipSpace();
      }
      if (source.startsWith('=>', i)) { i += 2; skipSpace(); }
      if (i >= source.length) return '';
      if (source[i] === '{') {
        const close = closingIndex(source, i);
        return close < 0 ? source.slice(i) : source.slice(i, close + 1);
      }
      let end = i;
      while (end < source.length && source[end] !== ';') {
        const ch = source[end];
        if (ch === '"' || ch === "'" || ch === '`') {
          end += 1;
          while (end < source.length && source[end] !== ch) end += source[end] === '\\' ? 2 : 1;
        }
        end += 1;
      }
      return source.slice(i, end);
    };
    const helperReadsGate = (source, name) => /\bMERGE_LEVEL\b/.test(helperBody(source, name));
    const gateCopy = (source, anchor) => {
      const expression = expressionAround(source, anchor);
      if (!expression) return `no copy reading ${JSON.stringify(anchor)}`;
      if (/[0-9]/.test(expression)) return `a number is written into ${JSON.stringify(expression.trim())}`;
      if (/\bMERGE_LEVEL\b/.test(expression)) return '';
      const calls = [...expression.matchAll(/([A-Za-z_$][\w$]*)\s*\(/g)].map((match) => match[1]);
      return calls.some((name) => helperReadsGate(source, name))
        ? '' : `${JSON.stringify(expression.trim())} never reads MERGE_LEVEL`;
    };
    const stateCopy = stateSource ? gateCopy(stateSource, 'must be level ') : 'could not read src/state.js';
    const titleCopy = flightSource ? gateCopy(flightSource, 'Get both to level ') : 'could not read src/first-flight.js';
    const blurbCopy = flightSource ? gateCopy(flightSource, 'both reach level ') : 'could not read src/first-flight.js';
    check('the merge error interpolates MERGE_LEVEL',
      !stateCopy && !/must be level \d+ to merge/.test(stateSource),
      stateCopy || 'read src/state.js');
    check('the pair step copy interpolates MERGE_LEVEL',
      !titleCopy && !blurbCopy && !/\b(?:Get both to level|both reach level) \d+/.test(flightSource),
      titleCopy || blurbCopy || 'read src/first-flight.js');
  } catch (err) {
    check('egg merge regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
