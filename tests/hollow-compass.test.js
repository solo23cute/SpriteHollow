/* Hollow Compass fixture and live-home regression.

   The same page checks the pure builder against fixture saves, then boots the
   real game and verifies the Home strip, its three tracks, and all four deep
   links. */

async function runHollowCompassTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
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
  const textOf = (node) => (node && node.textContent ? node.textContent.trim() : '');
  const loadFixture = async (name) => {
    const response = await fetch(`/tests/fixtures/hollow-compass/${name}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`could not load ${name}: HTTP ${response.status}`);
    return response.json();
  };
  const cardOf = (cards, track) => cards.find((card) => card.track === track) || null;
  const needs = (hunger, energy = 80, joy = 80, clean = 80) => ({ hunger, energy, joy, clean });

  try {
    const C = globalThis.Constellations;
    const H = globalThis.HollowCompass;
    add('the pure builder is exported', !!H);
    add('the builder surface stays minimal', !!H && Object.keys(H).join(',') === 'build');
    add('constellation data is available for the fixtures', !!C);
    if (!H || !C) return { pass: false, checks };

    const BASE_ENV = {
      priceOf: (key) => ({ bunny: 55, frog: 65, pig: 65, cow: 65, cat: 70, ghost: 140, bat: 90, owl: 95, spider: 90, pumpkin: 100 }[key] ?? null),
      nameOf: (key) => (ELEMENTS[key] && ELEMENTS[key].name) || key,
      displayNameOf: (sprite) => sprite.name || 'your sprite',
      constellations: C,
      scenes: SCENES,
      biomes: [{ type: 'dark', scene: 'night', label: 'Dark' }],
      vaultDoors: [],
      travels: 0,
    };
    const EMPTY_CONSTELLATIONS = {
      analyze: () => ({ nearest: [], all: [], totals: { seeds: 0, complete: 0, members: 0, owned: 0 } }),
      seedById: () => null,
      ownershipFromSave: () => ({ species: new Set(), forms: new Set(), combos: new Set() }),
      ownsMember: () => false,
    };
    const EMPTY_ENV = {
      ...BASE_ENV,
      constellations: EMPTY_CONSTELLATIONS,
      scenes: {},
      biomes: [],
      vaultDoors: [],
    };
    const fresh = await loadFixture('fresh.json');
    const partial = await loadFixture('meadow-complete.json');
    const vaultReady = await loadFixture('vault-ready.json');
    const allClear = await loadFixture('all-clear.json');

    /* ---- fixture planner ---- */
    const freshBuilt = H.build(fresh, BASE_ENV);
    const freshCards = freshBuilt.cards;
    const tracks = freshCards.map((card) => card.track);
    add('a fresh save gets exactly three cards', freshCards.length === 3, tracks.join(' · '));
    add('there is only one card per track', new Set(tracks).size === tracks.length, tracks.join(' · '));
    add('the three fixed tracks are collection, care and discovery',
      ['collection', 'care', 'discovery'].every((track) => tracks.includes(track)), tracks.join(' · '));
    add('the old grow/nest card is gone', !tracks.includes('nest'), tracks.join(' · '));
    add('the cards and their targets are deeply frozen',
      Object.isFrozen(freshBuilt.cards) && Object.isFrozen(freshCards[0] && freshCards[0].target));

    const freshChart = cardOf(freshCards, 'collection');
    add('the collection track targets a real incomplete constellation',
      freshChart && freshChart.target.type === 'constellation' && !!C.seedById(freshChart.target.seedId)
        && freshChart.progress.owned < freshChart.progress.total,
      freshChart ? freshChart.target.seedId : 'missing');
    add('collection cards expose their completion score',
      freshChart && freshChart.score >= 0 && freshChart.score <= 100
        && Math.abs(freshChart.score - (freshChart.progress.owned / freshChart.progress.total) * 100) < 0.001,
      freshChart ? freshChart.score.toFixed(2) : 'missing');

    const freshCare = cardOf(freshCards, 'care');
    add('the care track picks the resident with the lowest need',
      freshCare && freshCare.target.type === 'care' && freshCare.target.spriteId === 'fresh-pip'
        && freshCare.need.key === 'hunger' && freshCare.need.value === 34,
      freshCare ? `${freshCare.target.spriteId} · ${freshCare.need.label} ${freshCare.need.value}` : 'missing');
    add('the care score is the inverse of the lowest need',
      freshCare && freshCare.score === 66 && freshCare.progress.value === 34,
      freshCare ? `${freshCare.score} · ${freshCare.progress.value}` : 'missing');
    add('the care card names the resident and the need to address',
      freshCare && freshCare.title.includes('Pip') && freshCare.meta.includes('Food 34/100'),
      freshCare ? `${freshCare.title} · ${freshCare.meta}` : 'missing');

    const freshDiscovery = cardOf(freshCards, 'discovery');
    add('the discovery track links a non-current biome',
      freshDiscovery && freshDiscovery.target.type === 'biome'
        && freshDiscovery.target.scene && freshDiscovery.target.scene !== 'grove',
      freshDiscovery ? freshDiscovery.target.scene : 'missing');

    const partialBuilt = H.build(partial, BASE_ENV);
    const partialTracks = partialBuilt.cards.map((card) => card.track);
    add('a completed Meadow chart is not recommended again',
      !partialBuilt.cards.some((card) => card.track === 'collection' && card.target.seedId === 'meadow-kin'),
      partialTracks.join(' · '));
    add('a save with no low need has no care card', !partialBuilt.cards.some((card) => card.track === 'care'),
      partialTracks.join(' · '));

    const healthy = H.build({
      sprites: [{ id: 'healthy', name: 'Pip', element: 'normal', stage: 'baby', needs: needs(60, 70, 80, 90) }],
    }, EMPTY_ENV);
    add('care is gated when every need is at least 60', healthy.cards.length === 0,
      healthy.cards.map((card) => card.track).join(' · ') || '0 cards');

    const eggOnly = H.build({
      sprites: [{ id: 'egg', name: 'Egg', element: 'normal', stage: 'egg', needs: needs(10) }],
    }, EMPTY_ENV);
    add('unhatched eggs do not receive a care card', eggOnly.cards.length === 0);

    const retiredOnly = H.build({
      sprites: [{ id: 'retired', name: 'Old', element: 'normal', stage: 'adult', retired: true, needs: needs(10) }],
    }, EMPTY_ENV);
    add('retired sprites do not receive a care card', retiredOnly.cards.length === 0);

    const atHomeOnly = H.build({
      sprites: [{ id: 'home', name: 'Homebody', element: 'normal', stage: 'baby', atHome: true, needs: needs(10) }],
    }, EMPTY_ENV);
    add('sprites resting in their own home do not receive a care card', atHomeOnly.cards.length === 0);

    const lowNeed = H.build({
      sprites: [
        { id: 'care-b', name: 'B', element: 'normal', stage: 'baby', needs: needs(42) },
        { id: 'care-a', name: 'A', element: 'normal', stage: 'baby', needs: needs(24) },
      ],
    }, EMPTY_ENV);
    add('care chooses the lower need, not the first resident',
      lowNeed.cards.length === 1 && lowNeed.cards[0].target.spriteId === 'care-a'
        && lowNeed.cards[0].score === 76,
      lowNeed.cards.length ? lowNeed.cards[0].target.spriteId : 'missing');

    const careTie = H.build({
      sprites: [
        { id: 'care-b', name: 'B', element: 'normal', stage: 'baby', needs: needs(30) },
        { id: 'care-a', name: 'A', element: 'normal', stage: 'baby', needs: needs(30) },
      ],
    }, EMPTY_ENV);
    add('equal care scores break deterministically by sprite id',
      careTie.cards.length === 1 && careTie.cards[0].target.spriteId === 'care-a',
      careTie.cards.length ? careTie.cards[0].target.spriteId : 'missing');

    const allClearBuilt = H.build(allClear, {
      ...BASE_ENV,
      constellations: EMPTY_CONSTELLATIONS,
      biomes: [],
    });
    add('completed charts, observed biomes and healthy needs produce no cards',
      allClearBuilt.cards.length === 0,
      `${allClearBuilt.cards.length} cards`);

    const emptyRoutes = H.build({
      sprites: [{ id: 'healthy', name: 'Pip', element: 'normal', stage: 'baby', needs: needs(90) }],
    }, EMPTY_ENV);
    add('no care, chart or discovery route produces no cards', emptyRoutes.cards.length === 0,
      `${emptyRoutes.cards.length} cards`);

    const vaultBuilt = H.build(vaultReady, {
      ...BASE_ENV,
      vaultDoors: [
        { id: 'gv-1', name: 'First Door', travels: 3, coins: 120 },
        { id: 'gv-2', name: 'Tide Door', travels: 6, coins: 180 },
      ],
    });
    const vaultCard = cardOf(vaultBuilt.cards, 'discovery');
    add('the discovery track skips an opened door and targets the next one',
      vaultBuilt.cards.length === 2 && vaultCard && vaultCard.target.type === 'vault'
        && vaultCard.target.doorId === 'gv-2',
      vaultCard ? vaultCard.target.doorId : 'missing');
    add('the vault card reports the travel gap and its progress score',
      vaultCard && vaultCard.cost === 1 && vaultCard.score > 80 && vaultCard.score < 100,
      vaultCard ? `${vaultCard.cost} · ${vaultCard.score.toFixed(2)}` : 'missing');

    const beforeSave = JSON.stringify(fresh);
    const beforeEnv = JSON.stringify(BASE_ENV);
    const first = H.build(fresh, BASE_ENV);
    const second = H.build(fresh, BASE_ENV);
    add('two builds are deterministic', JSON.stringify(first) === JSON.stringify(second));
    add('planning does not mutate the save or environment',
      JSON.stringify(fresh) === beforeSave && JSON.stringify(BASE_ENV) === beforeEnv);

    /* ---- live Home strip and dispatchers ---- */
    add('the live UI helper loaded', typeof hollowCompassStripHtml === 'function' && typeof hollowCompassCards === 'function');
    closeAllOverlays();
    App.go('home');
    await waitFor(() => document.querySelector('[data-hv-body]'), 'home body');
    add('the live home screen mounted', !!document.querySelector('[data-hv-body]'), App.tab);
    add('the live builder produced three cards', typeof hollowCompassCards === 'function' && hollowCompassCards().length === 3,
      typeof hollowCompassCards === 'function' ? `${hollowCompassCards().length} cards` : 'helper missing');
    add('the live home body has room or compass content', !!document.querySelector('.hv-stage') || !!document.querySelector('[data-hollow-compass]'),
      textOf(document.querySelector('[data-hv-body]')).slice(0, 120));
    const navHome = async () => {
      closeAllOverlays();
      App.go('home');
      return waitFor(() => document.querySelector('[data-hollow-compass]'), 'Home Compass strip');
    };
    await navHome();
    const liveCards = [...document.querySelectorAll('[data-hollow-compass] .hc-card')];
    const liveTracks = liveCards.map((card) => card.dataset.compassTrack);
    add('the live Home strip shows exactly three cards', liveCards.length === 3,
      `${liveCards.length} cards`);
    add('the live strip has one collection, care and discovery card',
      ['collection', 'care', 'discovery'].every((track) => liveTracks.includes(track))
        && new Set(liveTracks).size === liveTracks.length, liveTracks.join(' · '));

    const liveCare = liveCards.find((card) => card.dataset.compassTrack === 'care');
    if (liveCare) {
      const target = JSON.parse(liveCare.dataset.compassTarget);
      liveCare.click();
      await waitFor(() => App.tab === 'hollow' && state.activeId === target.spriteId
        && document.querySelector('.sheet [data-care="feed"]'), 'care deep link');
      add('the care card makes its lowest-need resident active and opens the Hollow care dock',
        target.spriteId === 'compass-tired' && App.tab === 'hollow' && state.activeId === target.spriteId
          && !!document.querySelector('.sheet [data-care="feed"]'), target.spriteId);
    } else {
      add('the care card makes its lowest-need resident active and opens the Hollow care dock', false, 'missing care card');
    }

    await navHome();
    const liveChart = document.querySelector('[data-compass-track="collection"]');
    if (liveChart) {
      const target = JSON.parse(liveChart.dataset.compassTarget);
      const seed = C.seedById(target.seedId);
      liveChart.click();
      await waitFor(() => App.tab === 'collection' && document.querySelector('.sheet')
        && textOf(document.querySelector('.sheet')).includes(seed.name), 'constellation deep link');
      add('the collection card navigates to Collection and opens the selected chart',
        App.tab === 'collection' && textOf(document.querySelector('.sheet')).includes(seed.name), seed.name);
    } else {
      add('the collection card navigates to Collection and opens the selected chart', false, 'missing collection card');
    }

    await navHome();
    const liveDiscover = document.querySelector('[data-compass-track="discovery"]');
    if (liveDiscover) {
      const target = JSON.parse(liveDiscover.dataset.compassTarget);
      liveDiscover.click();
      if (target.type === 'biome') {
        await waitFor(() => document.querySelector('[data-biome-travel].focus'), 'focused biome');
        const focused = document.querySelector(`[data-biome-travel="${target.scene}"].focus`);
        add('the discovery card opens the atlas with its biome focused', !!focused, target.scene);
      } else {
        await waitFor(() => document.querySelector('.vault-door.focus'), 'focused vault door');
        add('the discovery card opens the gallery with its door focused', true, target.doorId);
      }
    } else {
      add('the discovery card opens its focused target', false, 'missing discovery card');
    }

    await navHome();
    const careDispatch = openHollowCompassTarget({ type: 'care', spriteId: 'compass-normal' });
    await waitFor(() => App.tab === 'hollow' && state.activeId === 'compass-normal'
      && document.querySelector('.sheet [data-care="feed"]'), 'dispatcher care');
    add('the dispatcher opens a care deep link', careDispatch && App.tab === 'hollow'
      && state.activeId === 'compass-normal');

    await navHome();
    const seed = C.SEEDS.find((entry) => entry.scene === 'night') || C.SEEDS[0];
    const chartDispatch = openHollowCompassTarget({ type: 'constellation', seedId: seed.id });
    await waitFor(() => App.tab === 'collection' && document.querySelector('.sheet')
      && textOf(document.querySelector('.sheet')).includes(seed.name), 'dispatcher constellation');
    add('the dispatcher opens a constellation deep link',
      chartDispatch && App.tab === 'collection' && textOf(document.querySelector('.sheet')).includes(seed.name), seed.id);

    await navHome();
    const biomeDispatch = openHollowCompassTarget({ type: 'biome', scene: 'night' });
    await waitFor(() => document.querySelector('[data-biome-travel="night"].focus'), 'dispatcher biome');
    add('the dispatcher opens the atlas at a requested biome',
      biomeDispatch && !!document.querySelector('[data-biome-travel="night"].focus'));

    await navHome();
    const vaultDispatch = openHollowCompassTarget({ type: 'vault', doorId: 'gv-1' });
    await waitFor(() => document.querySelector('.vault-door.focus'), 'dispatcher vault');
    add('the dispatcher opens the gallery at a requested vault door',
      vaultDispatch && !!document.querySelector('.vault-door.focus button[data-vault-door="gv-1"]'));

    await navHome();
    const finalCards = document.querySelectorAll('[data-hollow-compass] .hc-card');
    add('returning Home keeps the strip capped at three cards', finalCards.length <= 3, `${finalCards.length} cards`);
  } catch (err) {
    add('the Hollow Compass test ran to completion', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.every((check) => check.ok), checks };
}
