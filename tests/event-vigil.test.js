/* Runs inside the real game frame after boot with a disposable save.

   Event presets used to be a sky change and a badge. The vigil is the playable
   half: the live event's own motes surface in a nine-light grid, and reaching
   the target keeps the badge for the day. What can only fail at runtime is the
   gate itself — a short run must file nothing, a kept run must file once, a
   stale preset must be refused, and the game must open wearing the live event
   rather than some default theme. */

async function runEventVigilTest() {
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
  const coins = () => Number(state.coins);
  const badgeCount = (key) => {
    const badges = Array.isArray(state.world && state.world.badges) ? state.world.badges : [];
    const row = badges.find((badge) => badge && badge.key === key);
    return row ? Number(row.count) || 1 : 0;
  };

  try {
    const presets = typeof EVENT_PRESETS === 'object' && EVENT_PRESETS ? EVENT_PRESETS : {};
    const keys = Object.keys(presets);
    const target = typeof EVENT_VIGIL !== 'undefined' ? Number(EVENT_VIGIL.target) || 0 : 0;
    const moteless = keys.filter((key) => !presets[key].mote || !presets[key].vigilBlurb);
    check(
      'every event preset names the mote its vigil catches',
      keys.length === 3 && moteless.length === 0 && target > 0,
      `${keys.map((key) => `${key} ${presets[key].mote}`).join(' · ')} · target ${target}`
    );

    Actions.clearEventPreset();
    const applied = Actions.applyEventPreset('starlight');
    check(
      'the Starlight Vigil is the preset that can be played',
      applied.ok && applied.preset && applied.preset.name === 'Starlight Vigil' && !!applied.preset.mote,
      applied.ok ? `${applied.preset.name} · ${applied.preset.mote}` : String(applied.reason)
    );

    /* The target has to bite: one mote short files nothing and pays nothing. */
    const coinsBeforeShort = coins();
    const shortVigil = Actions.recordVigil('starlight', target - 1);
    const nothingFiled = !(state.world && state.world.vigils && state.world.vigils.starlight);
    check(
      'a vigil short of the target files nothing',
      !shortVigil.ok && shortVigil.reason === 'short' && nothingFiled && coins() === coinsBeforeShort,
      `${shortVigil.reason} · filed ${nothingFiled ? 'nothing' : 'a stamp'} · coins ${coins() - coinsBeforeShort >= 0 ? '+' : ''}${coins() - coinsBeforeShort}`
    );

    const kept = Actions.recordVigil('starlight', target);
    const stamp = state.world && state.world.vigils ? state.world.vigils.starlight : null;
    const shelved = badgeCount('starlight');
    check(
      'a vigil at the target is kept for the day',
      kept.ok && !!kept.kept && !!stamp && stamp.day === dayKey() && shelved > 0,
      `${kept.kept ? 'kept' : String(kept.reason)} · ${stamp ? stamp.day : 'no stamp'} · badge ${shelved}`
    );

    /* A vigil is a nightly ritual, not a badge printer: a second kept run the
       same day updates the best and adds no second badge. */
    const badgeBefore = badgeCount('starlight');
    const coinsBeforeRepeat = coins();
    const repeat = Actions.recordVigil('starlight', target + 6);
    check(
      'a second vigil the same day adds no second badge',
      repeat.ok && !!repeat.already && badgeCount('starlight') === badgeBefore && coins() === coinsBeforeRepeat,
      `badge ${badgeBefore} -> ${badgeCount('starlight')} · coins ${coinsBeforeRepeat} -> ${coins()}`
    );

    /* A key the caller names is not enough: the vigil belongs to the sky up now. */
    Actions.applyEventPreset('prismatic');
    const wrongSky = Actions.recordVigil('starlight', target + 10);
    check(
      'a vigil cannot be kept under another event',
      !wrongSky.ok && wrongSky.reason === 'no-event',
      String(wrongSky.reason)
    );

    /* Opening is the playable path: with no event the game refuses, and with an
       event it wears that event's own name and motes. */
    Actions.clearEventPreset();
    if (typeof openEventVigilGame === 'function') openEventVigilGame('prismatic');
    const noOverlay = !document.querySelector('.game-overlay');
    Actions.applyEventPreset('prismatic');
    const opened = typeof openEventVigilGame === 'function' ? openEventVigilGame('prismatic') : null;
    const overlay = await waitFor(() => document.querySelector('.game-overlay'), 'the vigil overlay');
    const titleNode = overlay.querySelector('.game-head h2');
    const title = titleNode ? titleNode.textContent.trim() : '';
    const motes = [...overlay.querySelectorAll('[data-vigil-mote]')];
    const faces = motes.map((mote) => mote.textContent.trim()).join('');
    check(
      'the vigil opens with the live event own motes',
      noOverlay && !!opened && motes.length === 9 && faces === presets.prismatic.mote.repeat(9) && title === presets.prismatic.name,
      `${title || 'no title'} · ${motes.length} motes · ${faces === presets.prismatic.mote.repeat(9) ? 'all the event mote' : 'wrong mote'}`
    );
    const quit = overlay.querySelector('[data-quit]');
    if (quit) quit.click();

    /* The Hollow chip is the way in, so its label has to follow the day stamp
       rather than say the same thing for every event. */
    Actions.applyEventPreset('starlight');
    const keptLabel = typeof eventVigilChipLabel === 'function' ? eventVigilChipLabel('starlight') : 'missing';
    const freshLabel = typeof eventVigilChipLabel === 'function' ? eventVigilChipLabel('firstlight') : 'missing';
    check(
      'the Hollow chip names today vigil state',
      keptLabel !== freshLabel && /kept/i.test(keptLabel) && /play/i.test(freshLabel),
      `${keptLabel} / ${freshLabel}`
    );
  } catch (err) {
    check('the vigil test ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((item) => item.ok), checks };
}
