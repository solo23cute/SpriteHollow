/* Upgrade survival regression.

   A save written by 4.9.95 must still load in 4.9.96: every puffle in it and
   every field on that puffle has to survive normalization, not just the ones a
   screen happens to read. This seeds a v2 save with three puffles carrying a
   wide set of fields, boots the real game, and checks that all three come back
   with their fields intact. */

const UPGRADE_KEY = 'sprite-hollow.save.v2';

const upgradeSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const upgradeSeed = () => {
  const stamp = Date.now();
  const base = {
    v: 2,
    started: true,
    coins: 77,
    lastTick: stamp,
    savedAt: stamp,
    activeId: 'upgrade-1',
    theme: { scene: 'grove', startGate: false },
  };
  const sprite = (id, element, extra = {}) => Object.assign({
    id,
    name: `Puffle ${id}`,
    element,
    breed: 'puff',
    stage: 'adult',
    level: 12,
    xp: 7,
    bond: 44,
    needs: { hunger: 80, energy: 70, joy: 60, clean: 50 },
    shiny: true,
    variant: 'gold',
    special: null,
    speciesId: 42,
    speciesTier: 'ultra',
    vaultNumber: 7,
    gear: 'gear_3',
    careStreak: 4,
    careStreakDay: '2026-12-1',
    careStreakBest: 9,
    careStreakPaid: [1, 3],
    personality: 'sunny',
    mutation: null,
    form: null,
    abilityPath: { element, branch: 'a', at: 2 },
    creatorPath: null,
    custom: { foo: 1 },
    skin: 'classic',
    palette: 'native',
    head: 'breed',
    shape: 'breed',
    ears: 'breed',
    hair: 'none',
    fur: 'puffle',
    furTip: '#ff0000',
    furAccent: '#00ff00',
    furCover: 65,
    wings: null,
    wingColor: null,
    hue: 12,
    hat: 'none',
    scarf: 'none',
    arms: 'nub',
    legs: 'breed',
    eyes: 'breed',
    mouth: 'breed',
    iris: null,
    faceCustom: false,
    nose: 'none',
    pattern: 'plain',
    accessory: 'none',
    outfit: null,
    wardrobeLook: null,
    puffleOutfit: null,
    puffleWardrobeLook: null,
    gender: 'm',
    gen: 2,
    diet: { hearty: 1, sweet: 2, eerie: 0, wild: 3 },
    cuisine: {},
    sugar: 1,
    rarityBoost: 5,
    evolvedAt: 12345,
    atHome: true,
    homeCoins: 9,
    hybrid: null,
    hybridParents: null,
    puffleVariant: null,
  }, extra);
  base.sprites = [
    sprite('upgrade-1', 'bloom'),
    sprite('upgrade-2', 'tide', { shiny: false, variant: null, level: 3 }),
    sprite('upgrade-3', 'ember', { atHome: false, homeCoins: 0, level: 20 }),
  ];
  return base;
};

const upgradeFrame = () => {
  const frame = document.createElement('iframe');
  frame.title = 'Sprite Hollow upgrade survival';
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = 'position:fixed;width:420px;height:900px;left:-10000px;top:0;border:0';
  document.body.appendChild(frame);
  frame.src = 'index.html';
  return frame;
};

const upgradeBoot = async (frame) => {
  const until = Date.now() + 45000;
  while (Date.now() < until) {
    try {
      const doc = frame.contentDocument;
      const shellMounted = doc.getElementById('app')?.children.length > 0;
      const title = doc.querySelector('.boot-screen.sh-title');
      const titleMounted = !!title && title.classList.contains('is-ready');
      const bootDone = !doc.querySelector('.boot-screen') || titleMounted;
      if (doc.readyState === 'complete'
        && frame.contentWindow.eval('typeof state !== "undefined" && typeof App !== "undefined"')
        && bootDone && (shellMounted || titleMounted)) {
        return true;
      }
    } catch (err) { /* the frame is still loading */ }
    await upgradeSleep(80);
  }
  return false;
};

async function runSaveUpgradeTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const result = () => ({ pass: checks.length > 0 && checks.every((entry) => entry.ok), checks });

  try {
    localStorage.clear();
    localStorage.setItem(UPGRADE_KEY, JSON.stringify(upgradeSeed()));

    const frame = upgradeFrame();
    const booted = await upgradeBoot(frame);
    check('the game boots on a 4.9.95 save', booted);
    if (!booted) return result();
    const w = frame.contentWindow;
    const doc = frame.contentDocument;

    const ids = w.eval('state.sprites.map(s => s.id)');
    check('all three puffles survive the load', Array.isArray(ids) && ids.length === 3
      && ids.includes('upgrade-1') && ids.includes('upgrade-2') && ids.includes('upgrade-3'),
      Array.isArray(ids) ? ids.join(', ') : String(ids));

    const seededKeys = Object.keys(upgradeSeed().sprites[0]);
    const loaded = w.eval('state.sprites.find(s => s.id === "upgrade-1")');
    const missing = seededKeys.filter((key) => loaded == null || loaded[key] === undefined);
    check('every seeded field is present after normalization', missing.length === 0,
      missing.length ? `missing: ${missing.join(', ')}` : `${seededKeys.length} fields`);

    check('the active puffle is restored', w.eval('state.activeId') === 'upgrade-1',
      String(w.eval('state.activeId')));
    check('coins survive the upgrade', w.eval('state.coins') === 77,
      String(w.eval('state.coins')));
    check('the shiny flag survives', loaded && loaded.shiny === true, String(loaded && loaded.shiny));
    check('the level survives', loaded && loaded.level === 12, String(loaded && loaded.level));
    check('a nested need survives', loaded && loaded.needs && loaded.needs.hunger === 80,
      JSON.stringify(loaded && loaded.needs));
    check('the gear survives', loaded && loaded.gear === 'gear_3', String(loaded && loaded.gear));
    check('the care streak survives', loaded && loaded.careStreak === 4, String(loaded && loaded.careStreak));
    check('the care streak ledger survives', loaded && Array.isArray(loaded.careStreakPaid)
      && loaded.careStreakPaid.join(',') === '1,3', String(loaded && loaded.careStreakPaid));
    check('the custom object survives', loaded && loaded.custom && loaded.custom.foo === 1,
      JSON.stringify(loaded && loaded.custom));
    check('the diet survives', loaded && loaded.diet && loaded.diet.hearty === 1 && loaded.diet.wild === 3,
      JSON.stringify(loaded && loaded.diet));
    check('the second puffle keeps its own level', (() => {
      const s = w.eval('state.sprites.find(x => x.id === "upgrade-2")');
      return !!s && s.level === 3 && s.shiny === false && s.variant === null;
    })());
    check('the third puffle keeps its at-home state', (() => {
      const s = w.eval('state.sprites.find(x => x.id === "upgrade-3")');
      return !!s && s.atHome === false && s.homeCoins === 0 && s.level === 20;
    })());

  } catch (err) {
    check('upgrade survival test ran to completion', false, err && err.message ? err.message : String(err));
  }

  return result();
}
