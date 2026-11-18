/* Pure routing checks. The public surface is the frozen route table plus
   planFor(); these checks drive the planner from fixture saves and verify the
   exact egg, habitat and fusion focuses it returns. */

async function runConstellationRoutesTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const loadFixture = async (name) => {
    const response = await fetch(`/tests/fixtures/constellations/${name}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`could not load ${name}: HTTP ${response.status}`);
    return response.json();
  };
  const clone = (value) => JSON.parse(JSON.stringify(value));

  const PRICES = {
    bunny: 55, frog: 65, pig: 65, cow: 65, cat: 70,
    ghost: 140, bat: 90, owl: 95, spider: 90, pumpkin: 100,
    fish: 55, crab: 55, starfish: 90, duck: 90, penguin: 90,
    earth: 55, fire: 90, frost: 70, tide: 70, gale: 90, volt: 95,
    bloom: 70, radiant: 70, puffle_crystal: 95, puffle_alloy: 95,
    ember: 70, ace: 275, tiger: 140,
  };
  const ENV = {
    priceOf: (key) => (PRICES[key] === undefined ? null : PRICES[key]),
    nameOf: (key) => key.toUpperCase(),
    rarityOf: () => 'common',
    scene: (key) => ({
      grove: { name: 'Sunny Grove', species: ['bunny', 'frog', 'pig', 'cow', 'cat', 'dog'] },
      ember: { name: 'Ember Forge', species: ['ember', 'fire', 'ace', 'firefang', 'pumpkin'] },
      tide: { name: 'Tidepool', species: ['fish', 'crab', 'starfish', 'duck', 'penguin'] },
      night: { name: 'Moon Hollow', species: ['ghost', 'bat', 'owl', 'spider', 'pumpkin'] },
    }[key] || null),
  };

  try {
    const C = globalThis.Constellations;
    const R = globalThis.ConstellationRoutes;
    add('routing module is exported', !!R);
    add('constellation data is available', !!C);
    if (!R || !C) return { pass: false, checks };

    add('routing public API stays minimal',
      Object.isFrozen(R) && Object.keys(R).sort().join(',') === 'ROUTES,planFor');
    add('routes are deeply frozen', Object.isFrozen(R.ROUTES) && Object.isFrozen(R.ROUTES[0]));

    /* ---- route table ---- */
    const routeOf = (id) => R.ROUTES.find((route) => route.seedId === id) || null;
    add('19 routes ship', R.ROUTES.length === 19, String(R.ROUTES.length));
    add('every seed has a route and every route names a seed',
      C.SEEDS.every((seed) => !!routeOf(seed.id))
      && R.ROUTES.every((route) => !!C.seedById(route.seedId)));
    add('route ids are unique', new Set(R.ROUTES.map((route) => route.seedId)).size === R.ROUTES.length);

    const habitatRoutes = R.ROUTES.filter((route) => route.habitat);
    const fusionRoutes = R.ROUTES.filter((route) => route.fusion);
    add('10 habitat and 9 fusion routes match the seeds',
      habitatRoutes.length === 10 && fusionRoutes.length === 9,
      JSON.stringify({ habitat: habitatRoutes.length, fusion: fusionRoutes.length }));
    add('habitat routes keep their seed scene',
      habitatRoutes.every((route) => C.seedById(route.seedId).scene === route.habitat.scene));

    const productsOf = (route) => (
      route.fusion ? (route.fusion.kind === 'celestial' ? route.fusion.triads : route.fusion.products) : []
    );
    add('fusion products cover their whole seed', fusionRoutes.every((route) => {
      const members = C.seedById(route.seedId).members.map((member) => member.key);
      return productsOf(route).length === members.length
        && productsOf(route).every((entry) => members.includes(entry.key));
    }));
    add('every fusion recipe uses distinct elements', fusionRoutes.every((route) => (
      route.fusion.kind === 'celestial'
        ? route.fusion.triads.every((triad) => new Set(triad.parts).size === 3)
        : route.fusion.products.every((entry) => entry.pair.length === 2 && entry.pair[0] !== entry.pair[1])
    )));
    add('bloodline routes carry six stages',
      fusionRoutes.filter((route) => route.fusion.kind === 'bloodline').every((route) => route.fusion.products.length === 6));
    add('no route names an unreachable form', R.ROUTES.every((route) => (
      productsOf(route).every((entry) => entry.key !== 'Origin Nexus Puffle')
    )));

    /* ---- egg and habitat plans ---- */
    const partial = await loadFixture('meadow-partial.json');
    const full = await loadFixture('meadow-complete.json');
    const meadow = R.planFor(partial, 'meadow-kin', { env: ENV });
    add('plan output carries only focused routes', Object.keys(meadow).sort().join(',') === 'egg,fusion,habitat,seedId');
    add('egg focus targets the first missing species', meadow.egg.species === 'cow', meadow.egg.species);
    add('egg focus reuses buyTypeEgg', meadow.egg.action === 'Actions.buyTypeEgg' && meadow.egg.args.join(',') === 'cow');
    add('egg focus deep-links through the base rank', meadow.egg.ui === 'openApexTypeEgg' && meadow.egg.uiArgs.join(',') === 'cow,base');
    add('egg focus reads the live price and affordability',
      meadow.egg.price === 65 && meadow.egg.affordable === true, JSON.stringify({ price: meadow.egg.price, affordable: meadow.egg.affordable }));
    add('egg focus is deterministic and marks missing members',
      meadow.egg.certainty === 'exact' && meadow.egg.missing === true);

    const fullEgg = R.planFor(full, 'meadow-kin', { env: ENV }).egg;
    add('a complete seed falls back to its anchor', fullEgg.species === 'bunny' && !fullEgg.missing);

    const fire = R.planFor({ sprites: [] }, 'fire-and-earth', { env: ENV });
    add('fusion egg focus starts with the first parent', fire.egg.species === 'earth');
    const earthOwned = { sprites: [{ id: 'e', element: 'earth', stage: 'baby', level: 4 }] };
    add('fusion egg focus moves to the missing parent', R.planFor(earthOwned, 'fire-and-earth', { env: ENV }).egg.species === 'fire');

    const habitat = meadow.habitat;
    add('habitat focus names the scene', habitat.scene === 'grove' && habitat.sceneName === 'Sunny Grove');
    add('habitat focus lists the seed roster in order', habitat.roster.map((entry) => entry.key).join(',') === 'bunny,frog,pig,cow,cat');
    add('habitat focus marks owned members', habitat.owned === 3 && habitat.total === 5);
    add('habitat focus confirms scene membership', habitat.allInScene === true);
    add('habitat travel reuses setTheme and lands in the Hollow',
      habitat.travel.action === 'Actions.setTheme'
      && JSON.stringify(habitat.travel.args) === JSON.stringify([{ scene: 'grove' }])
      && habitat.travel.ui === 'App.go' && habitat.travel.uiArgs.join(',') === 'hollow');
    add('habitat placement reuses setHome', habitat.placement.action === 'Actions.setHome' && habitat.placement.scene === 'grove');
    add('habitat plan travels only when needed',
      meadow.habitat.needsTravel === true
      && R.planFor(Object.assign(clone(partial), { theme: { scene: 'grove' } }), 'meadow-kin', { env: ENV }).habitat.needsTravel === false);
    add('fusion seeds have no habitat focus', fire.habitat === null);

    const poor = clone(partial);
    poor.coins = 10;
    add('plan reports an unaffordable egg', R.planFor(poor, 'meadow-kin', { env: ENV }).egg.affordable === false);

    /* ---- fusion plans ---- */
    const ready = await loadFixture('fusion-ready.json');
    const fusion = R.planFor(ready, 'fire-and-earth', { env: ENV, merges: 0, now: 1000 }).fusion;
    add('fusion selects the first incomplete product', fusion.product === 'Emberstone Puffle');
    add('fusion preselects the real parent pair', fusion.pair.join('+') === 'earth+fire' && fusion.pairKey === 'earth+fire');
    add('fusion preselects concrete sprite ids', fusion.args.join(',') === 'earth-1,fire-1');
    add('fusion reports readiness and reuses merge actions',
      fusion.ready === true && fusion.blocked.length === 0
      && fusion.action === 'Actions.previewMerge' && fusion.commit === 'Actions.completeMerge');
    add('fusion opens the breeding entry for that pair', fusion.ui === 'openBreedingEntry' && fusion.uiArgs.join(',') === 'earth+fire');
    add('fusion is never marked deterministic and states the hybrid roll',
      fusion.certainty === 'chance' && fusion.probability.deterministic === false
      && fusion.probability.hybridChance === 0.45 && fusion.probability.percent === 45);

    const blockedSave = await loadFixture('fusion-blocked.json');
    const blocked = R.planFor(blockedSave, 'fire-and-earth', { env: ENV, merges: 0, now: 1000 }).fusion;
    add('blocked fusion refuses to preselect ids', blocked.ready === false && blocked.args === null);
    add('blocked fusion names the under-levelled and resting parents',
      blocked.blocked.includes('level-earth') && blocked.blocked.includes('resting-fire'));
    add('rest clears once the clock passes',
      !R.planFor(blockedSave, 'fire-and-earth', { env: ENV, now: 20000 }).fusion.blocked.includes('resting-fire'));

    const combo = R.planFor({ sprites: [] }, 'signature-classic', { env: ENV, merges: 0 }).fusion;
    add('signature fusion picks the first missing combo', combo.product === 'steam-sovereign' && combo.pairKey === 'ember+tide');
    add('signature combo odds start at four percent',
      combo.probability.chance === 0.04 && combo.probability.percent === 4);
    add('signature combo odds cap at 34 percent',
      R.planFor({ sprites: [] }, 'signature-classic', { env: ENV, merges: 40 }).fusion.probability.chance === 0.34);

    const secret = R.planFor({ sprites: [] }, 'secret-fusions', { env: ENV, merges: 0 }).fusion;
    add('secret odds describe the two-step roll',
      secret.probability.kind === 'secret' && secret.probability.chance === 0.02
      && secret.probability.effective === 0.02 * 0.45);
    add('secret odds rise with merges but stay a wildcard',
      secret.probability.percent < 6
      && R.planFor({ sprites: [] }, 'secret-fusions', { env: ENV, merges: 100 }).fusion.probability.chance === 0.12);
    const secretProgress = C.progressFor('secret-fusions', C.ownershipFromSave({ sprites: [] }));
    add('Secret Fusions stays non-completable in progress',
      secretProgress.completable === false && secretProgress.ratio === null && secretProgress.complete === false);

    const celestial = R.planFor(ready, 'celestial-triads', { env: ENV, merges: 0, now: 1000 }).fusion;
    add('celestial fusion preselects the hybrid plus plain third', celestial.product === 'Nova Puffle' && celestial.args.join(',') === 'hybrid-1,plain-1');
    add('celestial fusion records its parts', celestial.parts.join('+') === 'ember+radiant+puffle_volt');
    add('celestial fusion requires a hybrid parent',
      celestial.probability.requiresHybridParent === true && celestial.probability.chance === 0.4);
    add('celestial fusion needs a real two-element hybrid',
      celestial.parents[0].hybridParent === true && celestial.parents[1].hybridParent === false);
    const noTriad = R.planFor({ sprites: [] }, 'celestial-triads', { env: ENV }).fusion;
    add('celestial fusion reports missing prerequisites',
      noTriad.ready === false && noTriad.blocked.includes('hybrid-parent'));

    /* ---- plan boundaries ---- */
    add('unknown seeds plan to null', R.planFor(partial, 'nope', { env: ENV }) === null);
    const before = JSON.stringify(partial);
    R.planFor(partial, 'meadow-kin', { env: ENV });
    add('planning does not mutate the save', JSON.stringify(partial) === before);
  } catch (err) {
    add('constellation routing test ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
