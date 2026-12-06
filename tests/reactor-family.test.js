/* Runs inside the real game frame after boot with a disposable save.

   The Radioactive Rock Candy family must reach every system the game already
   has: evolution lines and type eggs, all twelve rarity tiers, the ability
   tree and its frame/idle alias, the four reactor biomes and their quests,
   weather, hatch mutations, the Reactor bloodline and its species home. */

async function runReactorFamilyTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    const chains = Object.values(window.PUFFLE_EVOLUTION_CHAINS)
      .filter((chain) => chain && chain.family === 'rockcandy');
    const variants = ['Sugar Quartz Puffle', 'Strawberry Crystal Puffle', 'Lemon Quartz Puffle',
      'Blueberry Geode Puffle', 'Uranium Sugar Puffle', 'Nuclear Quartz Puffle',
      'Toxic Candy Boulder Puffle', 'Reactor Geode Puffle', 'Gamma Crystal Puffle'];

    check('the family owns one line per rock candy variant',
      chains.length === 9 && variants.every((name) => chains.some((chain) => chain.stages[0] === name)),
      `${chains.length} lines · ${chains.map((chain) => chain.stages[0]).join(', ')}`);

    const heart = chains.find((chain) => chain.stages[0] === 'Sugar Quartz Puffle');
    check('the reactor heart climbs through its named forms',
      !!heart && heart.stages.join(' > ') === 'Sugar Quartz Puffle > Crystal Geode Puffle > Nuclear Crystal Puffle > '
        + 'Gamma Crystal Titan > Creator Reactor Sovereign',
      heart && heart.stages.join(' > '));

    /* Every root is a real element, so it can be hatched, met in the wild and
       found in a habitat instead of only being drawn on a page. */
    const roots = chains.map((chain) => chain.key);
    const notElements = roots.filter((key) => !ELEMENTS[key]);
    check('every rock candy root is a registered element', notElements.length === 0, notElements.join(', '));
    const notEggs = roots.filter((key) => !ELEMENT_KEYS.includes(key) || !TYPE_EGG_SPECIES.includes(key)
      || !(TYPE_EGG_PRICE[key] > 0));
    check('every root is a hatchable type egg', notEggs.length === 0, notEggs.join(', '));
    const notWild = roots.filter((key) => !WILD_SPECIES.includes(key));
    check('every root can appear in the wild', notWild.length === 0, notWild.join(', '));

    /* "All rarity types": the family's stages together must cover the whole
       twelve-step ladder, not a comfortable middle slice of it. */
    const touched = new Set();
    chains.forEach((chain) => (chain.rarity || []).forEach((key) => touched.add(key)));
    const allTiers = PUFFLE_RARITY_TIERS.map((tier) => tier.key);
    const missingTiers = allTiers.filter((key) => !touched.has(key));
    check('the family covers every rarity tier in the game',
      allTiers.length === 12 && missingTiers.length === 0,
      `${touched.size}/${allTiers.length} · missing ${missingTiers.join(', ') || 'none'}`);
    const unknownTiers = [...touched].filter((key) => !PUFFLE_RARITY_BY_KEY[key]);
    check('every rarity named by the family exists', unknownTiers.length === 0, unknownTiers.join(', '));

    /* The element alias is what gives the family its frame, its idle animation
       and its ability tree; without it the hatch fights with nothing. */
    const frameKeys = roots.map((key) => (typeof elementFrameKey === 'function' ? elementFrameKey(key) : null));
    check('every root resolves the rock candy frame', frameKeys.every((key) => key === 'rockcandy'),
      frameKeys.join(', '));
    const tree = window.ABILITY_PATHS && window.ABILITY_PATHS.rockcandy;
    check('the family owns its ability tree', !!tree && (tree.branches || []).length === 3
      && tree.branches.every((branch) => branch.t1 && branch.t2), tree && `${tree.branches.length} branches`);
    check('the tree carries the family signature skills',
      !!tree && tree.base.name === 'Crystal Shield'
        && tree.branches.some((branch) => branch.t1.name === 'Atomic Crystal Blast')
        && tree.branches.some((branch) => branch.t2.name === 'Living Geode Shell'),
      tree && tree.branches.map((branch) => branch.t1.name).join(' · '));
    check('the ability tree has its mastery and secret mutation',
      !!(window.ABILITY_MASTERIES && window.ABILITY_MASTERIES.rockcandy)
        && !!(window.SECRET_MUTATIONS && window.SECRET_MUTATIONS.rockcandy),
      window.SECRET_MUTATIONS && window.SECRET_MUTATIONS.rockcandy && window.SECRET_MUTATIONS.rockcandy.name);

    /* The four exclusive biomes, their quests and the family's weather. */
    const biomes = ['exotic-reactor-canyon', 'exotic-nuclear-caverns', 'exotic-toxic-valley', 'exotic-meltdown-basin'];
    const missingBiomes = biomes.filter((key) => !SCENES[key]);
    check('all four reactor biomes are places in the Hollow', missingBiomes.length === 0, missingBiomes.join(', '));
    const missingQuest = biomes.filter((key) => !BIOME_QUESTS[key]);
    check('every reactor biome has a quest', missingQuest.length === 0, missingQuest.join(', '));
    const heartQuest = BIOME_QUESTS['exotic-reactor-canyon'];
    check('the Reactor Heart runs all five chapters',
      !!heartQuest && heartQuest.steps.length === 5
        && /Ancient Reactor Crystal/.test(heartQuest.steps[0].text)
        && /Gamma Crystal Puffle/.test(heartQuest.steps[4].text),
      heartQuest && heartQuest.steps.map((step) => step.text).join(' | '));
    const weathers = ['atomicrain', 'crystalfallout', 'gammastorm', 'neonaurora'];
    const missingWeather = weathers.filter((key) => !WEATHERS[key] || !WEATHER_KEYS.includes(key));
    check('the reactor weathers are real skies', missingWeather.length === 0, missingWeather.join(', '));

    /* Mutations, bloodline and the family's home buildings. */
    const mutations = ['crystalhorns', 'glowyeyes', 'crystaltail', 'doublespikes', 'floatingcrystal',
      'energycore', 'crystalwings', 'dualreactor', 'crystalcrown', 'cosmiccore', 'nuclearhalo',
      'constellations'];
    const badMutation = mutations.filter((key) => {
      const row = typeof hatchMutationFor === 'function' ? hatchMutationFor(key) : null;
      return !row || !PALETTES[row.palette] || !MUTATIONS.some((row2) => row2.palette === row.palette);
    });
    check('every rock candy mutation hatches with a palette', badMutation.length === 0, badMutation.join(', '));

    /* The kingdom and home tables live in lazy route chunks, so the frame does
       not carry them. Read the shipped sources instead of pretending a missing
       global is a pass. */
    const source = async (path) => (await fetch(path)).text();
    const kingdom = await source('/src/data-kingdom.js');
    check('the Reactor bloodline is in the kingdom',
      /key: 'reactorblood', name: 'Reactor Bloodline'/.test(kingdom) && /mutation chance/i.test(kingdom),
      kingdom.includes('reactorblood') ? 'reactorblood found' : 'missing');

    const senthome = await source('/src/screens/senthome.js');
    const buildings = ['Reactor Nursery', 'Crystal Hatchery', 'Geode Laboratory', 'Reactor Observatory'];
    check('the family buildings are built as its species home',
      /evo_sugar_quartz_puffle: \{/.test(senthome) && buildings.every((name) => senthome.includes(name)),
      buildings.filter((name) => !senthome.includes(name)).join(', ') || 'all four buildings');
  } catch (err) {
    check('reactor family regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
