/* Spirit page regression.

   Runs in the real game frame with one seeded sprite. The three checks are the
   behaviours that broke before: the bars must read stored hunger/energy (not
   the display words food/rest), Play must open the Play screen, and the
   portrait must run the same pet action as the Hollow. */

async function runSpiritPageTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (test, label, timeout = 6000) => {
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
      try {
        if (test()) return true;
      } catch (error) { /* keep waiting while the screen mounts */ }
      await sleep(50);
    }
    throw new Error(`timed out waiting for ${label}`);
  };
  const spiritPage = () => document.querySelector('#screen.is-spirit [data-spirit-page]');
  const openSpirit = async () => {
    /* The shell can still be settling when a page test starts, and App.go is a
       no-op until state.started is true. Retry the route rather than assuming
       the first call mounts. */
    const deadline = Date.now() + 8000;
    while (Date.now() < deadline) {
      try {
        if (!spiritPage() && state.started) App.go('spirit');
        if (spiritPage()) return;
      } catch (error) { /* keep waiting while the shell finishes booting */ }
      await sleep(50);
    }
    throw new Error(`timed out waiting for the Spirit page (started=${!!state.started}, ready=${!!App.ready}, tab=${App.tab})`);
  };

  try {
    const sprite = findSprite('spirit-page-pet');
    add('the seeded Spirit sprite is active', !!sprite && activeSprite() && activeSprite().id === sprite.id,
      sprite ? sprite.id : 'missing');

    await openSpirit();
    add('the Spirit page opens', !!document.querySelector('[data-spirit-page]'), 'Keeper page mounted');

    const needRows = [...document.querySelectorAll('.spirit-page-needs .need')].map((row) => ({
      label: row.querySelector('.need-label span')?.textContent.trim() || '',
      value: row.querySelector('.need-label b')?.textContent.trim() || '',
      width: row.querySelector('.bar i')?.style.width || '',
    }));
    const food = needRows.find((row) => row.label === 'Food') || {};
    const rest = needRows.find((row) => row.label === 'Rest') || {};
    const activeNeeds = activeSprite().needs || {};
    const widthOf = (value) => parseFloat(String(value || '').replace('%', ''));
    add('the Food bar reads the active sprite’s hunger',
      food.label === 'Food'
        && Number(food.value) === Math.round(Number(activeNeeds.hunger))
        && Math.abs(widthOf(food.width) - Number(activeNeeds.hunger)) < 0.01,
      `${food.value} · ${food.width} · stored ${activeNeeds.hunger}`);
    add('the Rest bar reads the active sprite’s energy',
      rest.label === 'Rest'
        && Number(rest.value) === Math.round(Number(activeNeeds.energy))
        && Math.abs(widthOf(rest.width) - Number(activeNeeds.energy)) < 0.01,
      `${rest.value} · ${rest.width} · stored ${activeNeeds.energy}`);

    document.querySelector('[data-spirit-act="play"]')?.click();
    await waitFor(() => App.tab === 'play' && document.querySelector('[data-play-coins]'), 'the Play screen');
    add('Play opens the Play screen',
      App.tab === 'play'
        && !!document.querySelector('[data-play-coins]')
        && !document.querySelector('#screen.is-spirit'),
      `tab=${App.tab} · play screen=${!!document.querySelector('[data-play-coins]')}`);

    await openSpirit();
    const petButton = document.querySelector('[data-spirit-pet]');
    add('the Spirit portrait is tappable', !!petButton && !petButton.disabled);
    if (petButton) {
      sprite.lastPet = 0;
      const before = {
        pets: Number(state.stats && state.stats.pets) || 0,
        joy: Number(sprite.needs.joy) || 0,
        bond: Number(sprite.bond) || 0,
      };
      petButton.click();
      await waitFor(() => (Number(state.stats && state.stats.pets) || 0) > before.pets, 'the pet action');
      add('tapping the portrait pets the active sprite',
        (Number(state.stats.pets) || 0) === before.pets + 1
          && Number(sprite.needs.joy) > before.joy
          && Number(sprite.bond) > before.bond,
        `pets ${before.pets} → ${state.stats.pets} · joy ${before.joy} → ${sprite.needs.joy} · bond ${before.bond} → ${sprite.bond}`);
      add('the Spirit page repaints after petting', !!document.querySelector('[data-spirit-page]'));
    }
  } catch (error) {
    add('the Spirit page checks run', false, error && error.stack ? error.stack : String(error));
  }

  return { pass: checks.length >= 6 && checks.every((check) => check.ok), checks };
}
