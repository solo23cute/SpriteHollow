/* Runs inside the real game frame after boot with a disposable save.

   The optional Monarch trial: the Hollowdex block's Challenge entry must open a
   duel built from the Monarch's printed spec (999,999,999 HP and the 999,999
   combat line), without ever summoning sprite #10000000. The trial pays the
   First Puffle relic once, and the Hollowdex block must print the same spec. */

async function runMonarchTrialTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    check('the shared Monarch record is loaded',
      !!window.MonarchRecord && typeof window.monarchRecord === 'function'
        && typeof window.openMonarchTrial === 'function');

    const printed = monarchRecord();
    const sheet = MonarchRecord.sheet();
    check('the showcase HP string parses to 999,999,999',
      printed.stats.core.HP === '999,999,999' && sheet.hp === 999999999,
      `${printed.stats.core.HP} -> ${sheet.hp}`);
    check('the printed combat line parses',
      sheet.attack === 999999 && sheet.magic === 999999 && sheet.defense === 999999
        && sheet.resistance === 999999 && sheet.speed === 999999,
      [sheet.attack, sheet.magic, sheet.defense, sheet.resistance, sheet.speed].join('/'));
    check('Infinite luck uses the sheet cap', sheet.luck === 9999, String(sheet.luck));
    check('the trial sheet is legal for the save normalizer',
      !!normalizeHollowdexStats(sheet), 'normalizeHollowdexStats kept it');

    const profile = MonarchRecord.profile();
    check('the duel opponent is built from the printed sheet',
      profile.hp === 999999999 && profile.atk === 999999 && profile.mag === 999999
        && profile.def === 999999 && profile.res === 999999 && profile.spd === 999999,
      `${profile.hp} HP · ${profile.atk} ATK`);
    check('the opponent sits in the top record class',
      puffleDuelClass(profile).name === 'Chromatic', puffleDuelClass(profile).name);

    /* Opening the trial must not add the Monarch (or any sprite) to the save. */
    const before = state.sprites.length;
    const opened = openMonarchTrial();
    check('the trial opens', opened.ok, opened.reason || 'duel');
    let stage = null;
    const started = Date.now();
    while (Date.now() - started < 6000) {
      stage = document.querySelector('.duel-stage');
      if (stage) break;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    check('the duel stage renders the Monarch',
      !!stage && /The Hollowspike Infinity Monarch/.test(stage.textContent),
      stage ? stage.textContent.replace(/\s+/g, ' ').slice(0, 80) : 'missing');
    check('the stage names the class gap',
      !!stage && /Chromatic/.test(stage.textContent) && /above your band/.test(stage.textContent),
      stage && stage.querySelector('[data-duel-class]')
        ? stage.querySelector('[data-duel-class]').textContent : 'no class note');
    check('the trial never summons #10000000',
      state.sprites.length === before
        && !state.sprites.some((s) => s && s.element === MONARCH_SPECIES)
        && !state.sprites.some((s) => s && s.hollowdex && s.hollowdex.number === 10000000),
      `${state.sprites.length} sprites`);

    /* The relic is the one-win reward and must not be farmable. */
    const first = Actions.claimMonarchRelic();
    const second = Actions.claimMonarchRelic();
    check('the First Puffle relic is paid once',
      first.ok && first.relic.name === 'The First Puffle' && first.coins > 0
        && second.ok === false && state.monarchRelic === true,
      first.ok ? `${first.coins} coins` : first.reason);
    saveState(true);
    const reloaded = loadState();
    check('the relic survives a reload',
      reloaded.monarchRelic === true && reloaded.monarchRelicAt > 0,
      reloaded.monarchRelic ? 'kept' : 'lost');

    /* The page's Monarch block must offer the trial and print the same spec. */
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:absolute;width:1px;height:1px;left:-9999px;top:-9999px';
    frame.src = '/hollowdex.html';
    document.body.appendChild(frame);
    const pageStarted = Date.now();
    let panels = null;
    while (Date.now() - pageStarted < 20000) {
      const win = frame.contentWindow;
      const doc = win && win.document;
      panels = doc && doc.getElementById('monarch-panels');
      if (panels && /999,999,999/.test(panels.textContent)) break;
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
    const pageWin = frame.contentWindow;
    const pageDoc = pageWin && pageWin.document;
    check('the Hollowdex Monarch block prints the same HP spec',
      !!panels && /999,999,999 HP/.test(panels.textContent),
      panels ? panels.textContent.replace(/\s+/g, ' ').slice(0, 60) : 'missing');
    check('the Hollowdex page reads the shared spec',
      !!pageWin.MonarchRecord && pageWin.MonarchRecord.CORE.HP === '999,999,999');
    const button = pageDoc && pageDoc.getElementById('monarch-trial');
    check('the Monarch block offers the challenge',
      !!button && /Challenge the Monarch/.test(button.textContent),
      button ? button.textContent.trim() : 'missing');
    frame.remove();
  } catch (err) {
    check('Monarch trial regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
