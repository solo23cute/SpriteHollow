/* Weapon Trial regression.

   The trial is the first playable consumer of world content. It must open from
   the real Play hub, read the active sprite's canonical weapon/region/boss, let
   the player fight, and record those three IDs on a win. */

async function runWeaponTrialTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (test, ms = 5000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      const found = test();
      if (found) return found;
      await sleep(30);
    }
    return null;
  };

  try {
    const sprite = activeSprite();
    const resolved = tierForSprite(sprite);
    const weapon = worldRecordFor('weapon', resolved.tier);
    const region = worldRecordFor('region', resolved.tier);
    const boss = worldRecordFor('boss', resolved.tier);
    add('the active sprite resolves a tier weapon, region and boss',
      !!sprite && !!resolved && !!weapon && !!region && !!boss,
      resolved ? `tier ${resolved.tier}` : 'no tier');

    /* The harness becomes ready as soon as the world functions exist, which is
       before the shell has mounted. A route change made then is swallowed. */
    for (let i = 0; i < 100 && (!App.ready || !document.querySelector('#screen')); i += 1) await sleep(100);
    App.go('hollow');
    await sleep(80);
    App.go('play');
    const card = await waitFor(() => document.querySelector('[data-game="weapontrial"]'));
    const cardKeys = [...document.querySelectorAll('[data-game]')].map((node) => node.dataset.game);
    add('the Play hub lists the Weapon Trial', !!card, card ? card.textContent.trim().slice(0, 70) : `missing card · ${cardKeys.length} cards: ${cardKeys.slice(0, 8).join(', ')} · screen ${state.screen}`);
    if (!card) throw new Error('Weapon Trial card did not render');
    card.click();

    const overlay = await waitFor(() => document.querySelector('.game-overlay'));
    add('the trial uses the active sprite tier weapon, region and boss',
      !!overlay && [weapon.name, region.name, boss.name].every((name) => overlay.textContent.includes(name)),
      overlay ? `tier ${resolved.tier}` : 'no overlay');
    const actions = overlay ? [...overlay.querySelectorAll('[data-wt-action]')] : [];
    add('the trial offers three stances',
      actions.length === 3 && ['strike', 'focus', 'guard'].every((kind) => actions.some((button) => button.dataset.wtAction === kind)),
      actions.map((button) => button.dataset.wtAction).join(', '));

    let tries = 0;
    while (!document.querySelector('.game-result') && tries < 15) {
      const strike = document.querySelector('[data-wt-action="strike"]');
      if (!strike) break;
      strike.click();
      tries += 1;
      await sleep(35);
    }
    const result = document.querySelector('.game-result');
    add('winning the trial records the weapon, region and boss',
      !!result && !!state.worldContent && [weapon.id, region.id, boss.id].every((id) => state.worldContent.discovered.includes(id)),
      result ? `${tries} strikes · ${state.worldContent ? state.worldContent.discovered.length : 0} discoveries` : `no result after ${tries} strikes`);
    add('the result names the trial weapon and region',
      !!result && result.textContent.includes(weapon.name) && result.textContent.includes(region.name),
      result ? result.textContent.replace(/\s+/g, ' ').trim().slice(0, 100) : 'no result');

    document.querySelectorAll('.game-overlay [data-quit]').forEach((button) => button.click());
  } catch (err) {
    add('the Weapon Trial runs without an error', false, err && err.message ? err.message : String(err));
    document.querySelectorAll('.game-overlay [data-quit]').forEach((button) => button.click());
  }

  return {
    pass: checks.every((check) => check.ok),
    checks,
  };
}
