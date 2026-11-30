/* Ascension regression test. Pure data: the age ladder, the twelve ranks, the
   multipliers, the flagship creature, stat derivation and the four secret
   paths, all checked against the real Hollow element table. */
function runAscensionTest() {
  const checks = [];
  const add = (name, ok, detail) => checks.push({ name, ok: !!ok, detail: detail || '' });
  try {
    /* ---------------- ages ---------------- */
    const windows = ASCENSION_STAGES.map((stage) => [stage.key, stage.days, stage.cap]);
    add('six age stages in the brief’s day windows',
      ASCENSION_STAGES.length === 6
        && JSON.stringify(windows) === JSON.stringify([
          ['sparkling', 0, 8], ['sprout', 8, 31], ['adolescent', 31, 91],
          ['mature', 91, 183], ['elder', 183, 366], ['ancient', 366, null],
        ]),
      JSON.stringify(windows));

    const boundaries = [
      [0, 'sparkling'], [7.9, 'sparkling'], [8, 'sprout'], [30.9, 'sprout'],
      [31, 'adolescent'], [90.9, 'adolescent'], [91, 'mature'], [182.9, 'mature'],
      [183, 'elder'], [365.9, 'elder'], [366, 'ancient'], [5000, 'ancient'],
    ];
    const wrong = boundaries.filter(([days, key]) => ascensionStageForDays(days).key !== key);
    add('stage boundaries land exactly where the brief says', wrong.length === 0,
      wrong.map(([days]) => days).join(','));

    const now = 1_700_000_000_000;
    add('a sprite’s stage comes from its own birth timestamp',
      ascensionStageForBorn(now - 3 * 86400000, now).key === 'sparkling'
        && ascensionStageForBorn(now - 20 * 86400000, now).key === 'sprout'
        && ascensionStageForBorn(now - 60 * 86400000, now).key === 'adolescent'
        && ascensionStageForBorn(now - 120 * 86400000, now).key === 'mature'
        && ascensionStageForBorn(now - 250 * 86400000, now).key === 'elder'
        && ascensionStageForBorn(now - 400 * 86400000, now).key === 'ancient'
        && ascensionStageForBorn(0, now).key === 'sparkling',
      'all six');

    /* ---------------- ranks ---------------- */
    add('twelve ranks, eight hatchable and four secret',
      ASCENSION_RARITY_KEYS.length === 12 && ASCENSION_HATCH_KEYS.length === 8
        && ASCENSION_RARITY_KEYS.filter((key) => ASCENSION_RARITIES[key].secret).length === 4,
      `${ASCENSION_HATCH_KEYS.length} + ${ASCENSION_RARITY_KEYS.length - ASCENSION_HATCH_KEYS.length}`);

    const hatchChance = ASCENSION_HATCH_KEYS.reduce((sum, key) => sum + ASCENSION_RARITIES[key].spawn, 0);
    add('the reference rarity scale totals 100%',
      Math.abs(hatchChance - 100) < 1e-9,
      `${hatchChance}%`);
    add('secret reference odds match the brief and sit outside the 100%',
      ASCENSION_RARITIES.voidborn.spawn === 0.05 && ASCENSION_RARITIES.dreamwalker.spawn === 0.02
        && ASCENSION_RARITIES.creator.spawn === 0.01 && ASCENSION_RARITIES.firsthollow.spawn === 0.001,
      '0.05 / 0.02 / 0.01 / 0.001');
    add('rarity multipliers match the brief',
      ASCENSION_RARITIES.common.mult === 1 && ASCENSION_RARITIES.uncommon.mult === 1.2
        && ASCENSION_RARITIES.rare.mult === 1.5 && ASCENSION_RARITIES.epic.mult === 2
        && ASCENSION_RARITIES.legendary.mult === 3 && ASCENSION_RARITIES.mythic.mult === 5
        && ASCENSION_RARITIES.celestial.mult === 8 && ASCENSION_RARITIES.divine.mult === 10
        && ASCENSION_RARITIES.voidborn.mult === 20 && ASCENSION_RARITIES.dreamwalker.mult === 30
        && ASCENSION_RARITIES.creator.mult === 50 && ASCENSION_RARITIES.firsthollow.mult === 100,
      ASCENSION_RARITY_KEYS.map((key) => ASCENSION_RARITIES[key].mult).join(','));
    add('age multipliers match the brief',
      ASCENSION_STAGES.map((stage) => Math.round(stage.mult * 100)).join(',') === '0,10,25,50,75,100',
      ASCENSION_STAGES.map((stage) => stage.mult).join(','));

    const labels = ['common:sparkling', 'rare:sprout', 'epic:adolescent', 'legendary:mature', 'mythic:elder', 'divine:ancient']
      .map((pair) => ascensionRank.apply(null, pair.split(':')).label);
    add('a rank reads [RARITY + AGE]',
      labels.join(' · ') === 'Common Sparkling · Rare Sprout · Epic Adolescent · Legendary Mature · Mythic Elder · Divine Ancient',
      labels.join(' · '));
    add('the First Hollow has its own label and no stage suffix',
      ascensionRank('firsthollow', 'ancient').label === 'The First Hollow'
        && ascensionRank('firsthollow', 'sparkling').label === 'The First Hollow',
      ascensionRank('firsthollow', 'ancient').label);
    add('the brief’s titles attach to the right ranks',
      ascensionRank('legendary', 'ancient').title === 'The Hollow Lord'
        && ascensionRank('mythic', 'ancient').title === 'The Eternal Sage'
        && ascensionRank('celestial', 'ancient').title === 'Starborn Warden'
        && ascensionRank('divine', 'ancient').title === 'Hollow Monarch'
        && ascensionRank('voidborn', 'ancient').title === 'Abyss Sovereign'
        && ascensionRank('dreamwalker', 'ancient').title === 'Dream King'
        && ascensionRank('creator', 'ancient').title === 'Architect of Hollows'
        && ascensionRank('firsthollow', 'ancient').title === 'Origin of All Sprites',
      '8 titles');

    /* ---------------- elements, mutations, paths ---------------- */
    add('the brief’s 30 elements are all present',
      ASCENSION_ELEMENT_KEYS.length === 30
        && ['fire', 'water', 'earth', 'wind', 'nature', 'ice', 'lightning', 'metal', 'crystal', 'light',
          'shadow', 'dream', 'spirit', 'cosmic', 'sound', 'time', 'gravity', 'void', 'chaos', 'aether', 'astral',
          'poison', 'blood', 'tech', 'rune', 'plasma', 'solar', 'lunar', 'storm', 'arcane']
          .every((key) => ASCENSION_ELEMENTS[key]),
      `${ASCENSION_ELEMENT_KEYS.length} elements`);

    const deadElements = ASCENSION_ELEMENT_KEYS.filter((key) =>
      !ASCENSION_ELEMENTS[key].game.some((game) => ELEMENTS[game]));
    add('every element is anchored to a real Hollow element', deadElements.length === 0, deadElements.join(','));

    add('all eleven mutation looks are present',
      ASCENSION_MUTATIONS.length === 11
        && ASCENSION_MUTATIONS.every((row) => row.key && row.name && row.blurb),
      `${ASCENSION_MUTATIONS.length} mutations`);

    add('four secret paths with relics and the brief’s requirements',
      ASCENSION_SECRET_PATHS.length === 4
        && ASCENSION_PATH_KEYS.join(',') === 'void,dream,creator,first'
        && ASCENSION_SECRET_PATHS.every((path) => path.relic && path.relic.name && path.requirements.length === 3)
        && ASCENSION_PATHS_BY_KEY.void.rarity === 'voidborn'
        && ASCENSION_PATHS_BY_KEY.first.rarity === 'firsthollow',
      ASCENSION_SECRET_PATHS.map((path) => path.relic.name).join(' · '));

    /* ---------------- flagship creature ---------------- */
    const flag = ASCENSION_FLAGSHIP;
    add('the flagship carries the whole profile',
      !!flag.name && !!flag.nickname && !!flag.species && !!flag.gender && !!flag.origin
        && flag.elements.length === 2 && flag.personality.length >= 1 && !!flag.habitat
        && !!flag.affinity && !!flag.temperament && !!flag.food && !!flag.season && !!flag.moon,
      `${flag.name} · ${flag.species}`);
    add('its appearance covers every listed surface',
      ['height', 'weight', 'body', 'eyes', 'aura', 'wings', 'tail', 'horns', 'markings', 'glow', 'particles', 'idle']
        .every((key) => flag.appearance[key] && String(flag.appearance[key]).length > 3)
        && flag.appearance.coat,
      '13 surfaces');
    add('it has six abilities, one per kind',
      flag.abilities.map((ability) => ability.kind).join(',') === 'Passive,Basic,Advanced,Signature,Ultimate,Ancient'
        && flag.abilities.every((ability) => ability.name && ability.blurb),
      flag.abilities.map((ability) => ability.name).join(','));
    add('its stats cover all thirteen values',
      ASCENSION_STAT_KEYS.every((key) => flag.baseStats[key] > 0)
        && Object.keys(flag.baseStats).length === 13,
      `${Object.keys(flag.baseStats).length} stats`);
    add('its evolution line walks all six ages',
      flag.evolution.map((row) => row.stage).join(',') === ASCENSION_STAGES.map((stage) => stage.key).join(',')
        && flag.evolution.every((row) => row.name && row.blurb),
      flag.evolution.map((row) => row.name).join(' → '));
    add('its collection data is complete',
      ['number', 'set', 'trade', 'market', 'discovered', 'region', 'difficulty', 'rating']
        .every((key) => flag.collection[key]),
      flag.collection.number);
    add('its lore has all eight sections',
      ['history', 'creation', 'legends', 'battles', 'habitatLore', 'culture', 'relationships', 'role']
        .every((key) => flag.lore[key] && flag.lore[key].length > 40)
        && Object.keys(flag.lore).length === 8,
      Object.keys(flag.lore).join(','));
    add('its titles, mutations and elements are all real table rows',
      flag.titles.includes('Origin of All Sprites')
        && flag.mutations.every((key) => ASCENSION_MUTATIONS_BY_KEY[key])
        && flag.elements.every((key) => ASCENSION_ELEMENTS[key])
        && ASCENSION_RARITIES[flag.rarity] && ASCENSION_STAGES_BY_KEY[flag.stage],
      `${flag.titles.length} titles · ${flag.mutations.length} mutations`);

    /* ---------------- stats and mutations ---------------- */
    const statsA = ascensionStats(4242, 'legendary', 'mature');
    const statsB = ascensionStats(4242, 'legendary', 'mature');
    add('stats are deterministic and scale by rarity × age',
      JSON.stringify(statsA) === JSON.stringify(statsB)
        && Math.abs(statsA.mult - 4.5) < 1e-9
        && statsA.rows.length === 13
        && statsA.rows.every((row) => row.value === Math.round(row.base * 4.5)),
      `×${statsA.mult}`);
    const low = ascensionStats(4242, 'common', 'sparkling');
    const high = ascensionStats(4242, 'firsthollow', 'ancient');
    add('every stat grows from Common Sparkling to The First Hollow',
      ASCENSION_STAT_KEYS.every((key) => high.values[key] > low.values[key] && low.values[key] > 0),
      `${low.values.health} -> ${high.values.health} HP`);
    add('a stat block is unique to its seed',
      JSON.stringify(ascensionStats(1, 'rare', 'elder')) !== JSON.stringify(ascensionStats(2, 'rare', 'elder')),
      'two seeds differ');

    const divineRolls = Array.from({ length: 40 }, (_, i) => ascensionMutationFor(i, 'divine'));
    add('mutations start at Rare and stay stable per creature',
      ascensionMutationFor(7, 'common') === null
        && ascensionMutationFor(7, 'uncommon') === null
        && divineRolls.filter(Boolean).length > 0
        && JSON.stringify(ascensionMutationFor(9, 'mythic')) === JSON.stringify(ascensionMutationFor(9, 'mythic'))
        && divineRolls.every((row) => !row || ASCENSION_MUTATIONS_BY_KEY[row.key]),
      `${divineRolls.filter(Boolean).length}/40 divine rolls mutated`);

    /* ---------------- secret path checks ---------------- */
    const ancientShadow = ascensionPathState('void', { stage: 'ancient', element: 'shadow', guardians: { shadow: 2 } });
    const youngShadow = ascensionPathState('void', { stage: 'mature', element: 'shadow', guardians: { shadow: 1 } });
    const noRelic = ascensionPathState('void', { stage: 'ancient', element: 'shadow' });
    add('the Void Path needs Ancient age, Shadow and a Void Relic',
      ancientShadow.ready && !youngShadow.ready && !noRelic.ready
        && noRelic.requirements.find((row) => row.label === 'Void Relic').met === false,
      JSON.stringify(ancientShadow.requirements.map((row) => row.met)));
    add('the Dream Path mirrors it for Dream and a Dream Crystal',
      ascensionPathState('dream', { stage: 'ancient', element: 'dream', guardians: { dream: 1 } }).ready
        && !ascensionPathState('dream', { stage: 'ancient', element: 'dream' }).ready,
      'dream');
    add('the Creator Path needs maximum friendship and eleven dimensions',
      ascensionPathState('creator', { stage: 'ancient', bond: 100, dimensions: 11 }).ready
        && !ascensionPathState('creator', { stage: 'ancient', bond: 99, dimensions: 11 }).ready
        && !ascensionPathState('creator', { stage: 'ancient', bond: 100, dimensions: 10 }).ready,
      'bond + dimensions');
    add('the First Hollow Path needs a Creator ascension and every trial',
      ascensionPathState('first', { stage: 'ancient', creator: true, dimensions: 11, duels: 10 }).ready
        && !ascensionPathState('first', { stage: 'ancient', creator: false, dimensions: 11, duels: 10 }).ready
        && !ascensionPathState('first', { stage: 'ancient', creator: true, dimensions: 11, duels: 9 }).ready,
      'creator + trials');
    add('an unknown path resolves to nothing',
      ascensionPathState('nope', {}) === null && ascensionPathState('', null) === null,
      'rejected');

    /* ---------------- reconciled ladder ---------------- */
    add('a Secret line borrows the celestial slot',
      ascensionBaseRarityKeyForSprite({ stars: 1, rarityKey: 'secret' }) === 'celestial'
        && ascensionBaseRarityKeyForSprite({ stars: 1, rarityKey: 'ultra_secret' }) === 'eternal'
        && ascensionBaseRarityKeyForSprite({ stars: 1, rarityKey: 'mythic' }) === 'mythic',
      'secret -> celestial · ultra secret -> eternal');
    const flagRank = ascensionRank(flag.rarity, flag.stage);
    const flagStats = ascensionFlagshipStats();
    const flagMult = flagRank.rarity.mult * (1 + flagRank.stage.mult);
    add('the flagship card stats apply its claimed multiplier',
      flagMult === 200 && flagStats.rows.length === ASCENSION_STAT_KEYS.length
        && flagStats.rows.every((row) => row.value === Math.round(flag.baseStats[row.key] * flagMult)),
      `x${flagMult}`);

    /* ---------------- save cleaning ---------------- */
    const twoSeats = ascensionClean({ v: 9, paths: { a: 'void', b: 'first', c: 'first', d: 'dream' }, seen: [] });
    const seats = Object.keys(twoSeats.paths).filter((id) => twoSeats.paths[id] === 'first');
    add('a save with two First Hollow paths keeps one seat',
      seats.length === 1 && seats[0] === 'b'
        && tierFirstHollowHolder(twoSeats.paths) === 'b'
        && tierForSprite({ id: 'c', born: 0, bond: 100 }, 1, twoSeats.paths.c || null).tier !== 100,
      seats.join(',') || 'none');
    const clean = ascensionClean({
      v: 9,
      paths: { 1: 'void', 2: 'nonsense', 3: 'first', 4: 7, '': 'dream' },
      seen: ['void', 'void', 'junk', 'creator'],
    });
    add('cleaning keeps real ascensions only',
      clean.v === ASCENSION_VERSION
        && JSON.stringify(clean.paths) === JSON.stringify({ 1: 'void', 3: 'first' })
        && clean.seen.join(',') === 'void,creator',
      JSON.stringify(clean));
    add('a fresh ascension save is empty and typed',
      JSON.stringify(ascensionClean(null)) === JSON.stringify({ v: 1, paths: {}, seen: [] }),
      JSON.stringify(ascensionClean(null)));
  } catch (err) {
    add('ascension checks completed', false, err && err.message ? err.message : String(err));
  }
  return { pass: checks.every((check) => check.ok), checks };
}
