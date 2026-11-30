/* 1,000-tier ladder regression test. Pure data: the ten ages, ten rarities,
   the 100 base tiers, every band up to the single seat at 1000, the ability
   scaling table, the 17 stats and the Origin creature at tier 745. */
function runTiersTest() {
  const checks = [];
  const add = (name, ok, detail) => checks.push({ name, ok: !!ok, detail: detail || '' });
  try {
    /* ---------------- ages and rarities ---------------- */
    add('ten precise ages inside the six coarse Ascension ages',
      TIER_AGES.length === 10 && TIER_AGE_KEYS.join(',') === 'sparkling,sprout,budding,youngling,adolescent,teen,mature,veteran,elder,ancient'
        && ASCENSION_STAGES.length === 6,
      TIER_AGE_KEYS.join(','));
    const caps = TIER_AGES.map((age) => age.cap);
    add('age windows run in order and end open',
      caps[caps.length - 1] === null
        && caps.slice(0, -1).every((cap, index) => cap > (index ? caps[index - 1] : 0)),
      JSON.stringify(caps));
    add('age multipliers match the brief',
      TIER_AGES.map((age) => Math.round(age.mult * 100)).join(',') === '0,10,20,30,40,50,60,75,90,100',
      TIER_AGES.map((age) => age.mult).join(','));
    add('ten rarities with the brief’s multipliers',
      TIER_RARITIES.length === 10
        && TIER_RARITIES.map((rarity) => `${rarity.name} x${rarity.mult}`).join(' · ')
          === 'Common x1 · Uncommon x1.2 · Rare x1.5 · Epic x2 · Legendary x3 · Mythic x5 · Celestial x8 · Divine x12 · Primordial x20 · Eternal x35',
      TIER_RARITIES.map((rarity) => rarity.mult).join(','));
    add('each rarity carries its own visual effect',
      TIER_RARITIES.map((rarity) => rarity.effect).join(' · ')
        === 'Small glow · Coloured aura · Particle effects · Wing trails · Golden effects · Floating runes · Constellation aura · Reality distortions · Creation symbols · Time manipulation effects',
      '10 effects');

    /* ---------------- the base 100 ---------------- */
    const baseTiers = [];
    TIER_AGES.forEach((age) => TIER_RARITIES.forEach((rarity) => baseTiers.push(tierBaseNumber(age.key, rarity.key))));
    add('the mortal ladder is exactly tiers 1-100, with no repeats',
      baseTiers.length === 100 && new Set(baseTiers).size === 100
        && Math.min.apply(null, baseTiers) === 1 && Math.max.apply(null, baseTiers) === 100,
      `${new Set(baseTiers).size} tiers`);
    add('tier 1 is Common Sparkling and tier 100 is Eternal Ancient',
      tierRank(1).label === 'Common Sparkling' && tierRank(100).label === 'Eternal Ancient'
        && tierRank(1).age.key === 'sparkling' && tierRank(100).rarity.key === 'eternal',
      `${tierRank(1).label} / ${tierRank(100).label}`);

    /* ---------------- bands ---------------- */
    add('eleven bands cover 1-1000 with no gap or overlap',
      TIER_BANDS.length === 11
        && TIER_BANDS[0].from === 1 && TIER_BANDS[TIER_BANDS.length - 1].to === 1000
        && TIER_BANDS.every((band, index) => index === 0 || band.from === TIER_BANDS[index - 1].to + 1)
        && TIER_BANDS.reduce((sum, band) => sum + (band.to - band.from + 1), 0) === 1000,
      TIER_BANDS.map((band) => `${band.from}-${band.to}`).join(' '));
    add('every band but Beyond fills a hundred tiers',
      TIER_BANDS.filter((band) => band.key !== 'beyond' && band.key !== 'firsthollow')
        .every((band) => band.to - band.from + 1 === 100)
        && TIER_BANDS_BY_KEY.beyond.to - TIER_BANDS_BY_KEY.beyond.from + 1 === 99,
      '100 × 9 + 99 + 1');
    add('every band names its endgame and visuals',
      TIER_BANDS.every((band) => band.endgame && band.visuals.length > 0 && band.blurb),
      TIER_BANDS.map((band) => band.key).join(','));

    const gradeChecks = [
      [101, 'Guardian I'], [110, 'Guardian X'], [111, 'Sentinel I'], [200, 'Hollow King X'],
      [201, 'Voidborn I'], [300, 'Abyss Sovereign XX'], [301, 'Dreamwalker I'], [400, 'Dream King XX'],
      [401, 'Creator I'], [500, 'Creation Monarch XX'], [501, 'Star Keeper I'], [600, 'Cosmic Sovereign XX'],
      [601, 'Timeline Walker I'], [700, 'Multiverse Monarch XX'], [701, 'Origin Keeper I'], [800, 'Origin Lord XX'],
      [801, 'World Builder I'], [900, 'Architect Supreme XX'], [901, 'Infinite One I'], [999, 'Beyond Reality XIX'],
    ];
    const wrongGrades = gradeChecks.filter(([tier, label]) => tierRank(tier).label !== label);
    add('every band edge resolves to the right title and grade',
      wrongGrades.length === 0,
      wrongGrades.map(([tier]) => tier).join(','));
    add('tier 1000 is the one unique seat',
      tierRank(1000).unique === true && tierRank(1000).label === 'The First Hollow'
        && TIER_BANDS_BY_KEY.firsthollow.from === 1000 && TIER_BANDS_BY_KEY.firsthollow.to === 1000
        && tierRank(1001).tier === 1000 && tierRank(0).tier === 1,
      tierRank(1000).label);
    add('roman grades run I to XX',
      [1, 4, 9, 14, 19, 20].map((n) => tierRoman(n)).join(' ') === 'I IV IX XIV XIX XX'
        && tierRoman(0) === 'I' && tierRoman(99) === 'XX',
      'I … XX');

    /* ---------------- ability scaling ---------------- */
    const grants = TIER_RARITIES.map((rarity) => {
      const row = tierAbilityGrants(rarity.key);
      return `${row.passives}/${row.actives}/${row.ultimates}`;
    });
    add('ability counts scale from 1 passive to 8 passives and 6 ultimates',
      grants.join(' ') === '1/0/0 1/1/0 1/2/0 2/3/0 3/2/1 4/2/2 5/2/3 6/2/4 7/2/5 8/2/6',
      grants.join(' '));
    add('ascended rarities unlock ancient, domain, world, kingdom and raid powers',
      tierAbilityGrants('eternal').ancient === 2 && tierAbilityGrants('eternal').domain === 1
        && tierAbilityGrants('eternal').world === 1 && tierAbilityGrants('eternal').kingdom === 1
        && tierAbilityGrants('eternal').raid === 1
        && tierAbilityGrants('legendary').ancient === 0 && tierAbilityGrants('divine').ancient === 1,
      JSON.stringify(tierAbilityGrants('eternal')));

    /* ---------------- stats ---------------- */
    add('seventeen stats are defined and labelled',
      TIER_STAT_KEYS.length === 17 && TIER_STAT_KEYS.every((key) => TIER_STAT_META[key] && TIER_STAT_META[key].label),
      TIER_STAT_KEYS.join(','));
    const legendaryMature = tierStats(4242, 'mature', 'legendary');
    const legendaryMatureAgain = tierStats(4242, 'mature', 'legendary');
    const base4242 = tierBaseStats(4242);
    add('tier stats are deterministic and multiply age by rarity',
      JSON.stringify(legendaryMature) === JSON.stringify(legendaryMatureAgain)
        && Math.abs(legendaryMature.mult - 4.8) < 1e-9
        && legendaryMature.rows.length === 17
        && legendaryMature.rows.every((row) => row.value === Math.round(base4242[row.key] * 4.8)),
      `x${legendaryMature.mult}`);
    const lowest = tierStats(4242, 'sparkling', 'common');
    const highest = tierStats(4242, 'ancient', 'eternal');
    add('every stat grows from Common Sparkling to Eternal Ancient',
      TIER_STAT_KEYS.every((key) => highest.values[key] > lowest.values[key] && lowest.values[key] > 0),
      `${lowest.values.health} -> ${highest.values.health} HP`);

    /* ---------------- sprite tiers ---------------- */
    const now = 1_700_000_000_000;
    const day = 86400000;
    const ancient = tierForSprite({ id: 'a', born: now - 800 * day, bond: 100, stars: 10 }, now, null);
    const teenage = tierForSprite({ id: 'b', born: now - 100 * day, stars: 3 }, now, null);
    add('a sprite’s tier comes from its precise age and its line',
      ancient.age.key === 'ancient' && ancient.tier === 100 && ancient.rank.label === 'Eternal Ancient'
        && teenage.age.key === 'adolescent' && teenage.tier === 43,
      `ancient T${ancient.tier} · 100d T${teenage.tier}`);
    const hundredDays = { id: 'h', born: now - 100 * day, rarityKey: 'common', rarityName: 'Common' };
    const hundredTier = tierForSprite(hundredDays, now, null);
    add('a 100-day sprite is Adolescent on the ladder, not the coarse Mature',
      hundredTier.age.key === 'adolescent' && hundredTier.tier === 41
        && hundredTier.rank.label === 'Common Adolescent'
        && ascensionStageForBorn(hundredDays.born, now).key === 'mature',
      `${hundredTier.rank.label} · coarse ${ascensionStageForBorn(hundredDays.born, now).name}`);
    add('an ascended sprite enters its band and climbs with bond',
      tierForSprite({ id: 'v', born: now - 800 * day, bond: 0 }, now, 'void').tier === 201
        && tierForSprite({ id: 'v', born: now - 800 * day, bond: 100 }, now, 'void').tier === 220
        && tierForSprite({ id: 'd', born: now - 800 * day, bond: 50 }, now, 'dream').tier === 311
        && tierForSprite({ id: 'c', born: now - 800 * day, bond: 100 }, now, 'creator').tier === 420
        && tierForSprite({ id: 'f', born: now - 800 * day, bond: 100 }, now, 'first').tier === 1000,
      '201 / 220 / 311 / 420 / 1000');
    add('the First Hollow seat can have one holder',
      tierFirstHollowHolder({ a: 'void', b: 'first', c: 'first' }) === 'b'
        && tierFirstHollowHolder({ a: 'void' }) === null
        && tierFirstHollowHolder(null) === null,
      'first holder wins');

    /* A line's own rarity decides its slot, but the rank keeps its name. */
    const secretLine = tierForSprite({ id: 's', born: now - 800 * day, rarityKey: 'secret', rarityName: 'Secret' }, now, null);
    const ultraLine = tierForSprite({ id: 'u', born: now - 800 * day, rarityKey: 'ultra_secret', rarityName: 'Ultra Secret' }, now, null);
    const divineLine = tierForSprite({ id: 'd', born: now - 800 * day, rarityKey: 'divine', rarityName: 'Divine' }, now, null);
    add('a Secret line keeps its own name in the rank',
      secretLine.tier === 97 && secretLine.rank.label === 'Secret Ancient'
        && ultraLine.tier === 100 && ultraLine.rank.label === 'Ultra Secret Ancient'
        && divineLine.tier === 99 && divineLine.rank.label === 'Divine Ancient'
        && tierRank(97).label === 'Celestial Ancient',
      `${secretLine.rank.label} · ${ultraLine.rank.label}`);

    /* ---------------- the Origin creature ---------------- */
    const creature = TIER_CREATURE;
    const rank = tierRank(creature.tier);
    add('the Origin creature sits at tier 745, Ancient Flame V',
      creature.tier === 745 && rank.label === 'Ancient Flame V'
        && rank.title === 'Ancient Flame' && rank.grade === 5 && rank.band.key === 'origin',
      `${creature.name} · T${creature.tier} · ${rank.label}`);
    add('its elements, mutations and evolution are all real rows',
      creature.elements.every((key) => ASCENSION_ELEMENTS[key])
        && creature.mutations.every((key) => ASCENSION_MUTATIONS_BY_KEY[key])
        && creature.evolution.length === TIER_AGES.length
        && creature.evolution.every((row) => row.name && row.blurb)
        && creature.ascensionPath.length === 8,
      `${creature.elements.join('+')} · ${creature.evolution.length} forms`);
    add('its stats are complete and above a mortal creature’s',
      TIER_STAT_KEYS.every((key) => creature.baseStats[key] > 0)
        && Object.keys(creature.baseStats).length === 17
        && TIER_STAT_KEYS.every((key) => creature.baseStats[key] > highest.values[key]),
      `${creature.baseStats.health} HP`);
    add('it carries eight passives, six ultimates and the ascended ability groups',
      creature.passives.length === 8 && creature.ultimates.length === 6
        && ['Ancient', 'Domain', 'World', 'Kingdom', 'Raid'].every((kind) => creature.abilities.some((row) => row.kind === kind)),
      `${creature.passives.length} passives · ${creature.abilities.length} abilities · ${creature.ultimates.length} ultimates`);
    add('its breeding, collection, ratings and lore are filled in',
      creature.breeding.partners.length >= 4 && creature.breeding.inherits.length >= 3
        && creature.breeding.newElements.length >= 3 && creature.breeding.variants.length >= 3
        && creature.collection.number && creature.collection.rating
        && creature.pvp.rating > 0 && creature.raid.rating > 0 && creature.kingdom.role
        && creature.worldImpact > 0 && !!creature.endgame
        && Object.keys(creature.lore).length === 8,
      `PvP ${creature.pvp.rating} · Raid ${creature.raid.rating} · impact ${creature.worldImpact}`);

    /* ---------------- world tables ---------------- */
    add('the world tables are stocked',
      TIER_BIOMES.length === 14 && TIER_MODES.length === 13 && TIER_QUEST_TYPES.length === 10
        && TIER_ENDGAME.length === 13 && TIER_LORE_ERAS.length === 11
        && TIER_LORE_ERAS.every((era) => era.name && era.text && era.icon),
      `${TIER_BIOMES.length} biomes · ${TIER_MODES.length} modes · ${TIER_ENDGAME.length} endgame activities`);

    /* ---------------- the Band Table ---------------- */
    add('every playable band has a raid, rival and seal',
      BAND_TABLE_TRIALS.length === 10
        && BAND_TABLE_TRIALS.every((row) => TIER_BANDS_BY_KEY[row.key] && row.key !== 'firsthollow')
        && BAND_TABLE_TRIALS.every((row) => row.boss && row.rival && row.seal && row.raidHp > 0 && row.pvpHp > 0 && row.rewardCoins > 0),
      BAND_TABLE_TRIALS.map((row) => row.key).join(','));
    const cleanTable = bandTableClean({
      trials: { origin: { raidWins: 2, raidBest: 900, pvpWins: 3, pvpLosses: 1, pvpRating: 1800 }, mortal: { raidWins: -4, pvpRating: 9000 } },
      seals: ['mortal', 'void', 'mortal', 'not-a-band'],
      cindralith: true,
    });
    add('the Band Table cleaner keeps earned facts and drops junk',
      cleanTable.trials.origin.raidWins === 2 && cleanTable.trials.origin.raidBest === 900
        && cleanTable.trials.mortal.raidWins === 0 && cleanTable.trials.mortal.pvpRating === BAND_TABLE_MAX_RATING
        && cleanTable.seals.join(',') === 'mortal,void' && cleanTable.cindralith === true,
      `${cleanTable.seals.join('+')} · ${cleanTable.trials.origin.raidWins} Origin clears`);
    const mortalRung = bandTableNextRung(hundredDays, now, null);
    const voidRung = bandTableNextRung({ id: 'v', born: now - 800 * day, bond: 0 }, now, 'void');
    add('the next rung names the next tier and what raises it',
      mortalRung.tier === 42 && mortalRung.need === 'Age or a rarer line'
        && voidRung.current === 201 && voidRung.tier === 202 && /Bond 5/.test(voidRung.need),
      `T${mortalRung.current}->${mortalRung.tier} · T${voidRung.current}->${voidRung.tier}`);
    const creatorSprite = { id: 'creator', born: now - 800 * day, bond: 50 };
    const vigil = bandTableCindralithStatus({
      bandTable: { trials: { creator: { raidWins: 1 } }, seals: ['mortal', 'hollow', 'void'] },
      sprites: [creatorSprite],
      ascension: { paths: { creator: 'creator' } },
    }, now);
    add('Cindralith’s vigil is reachable from the Creator band',
      vigil.ready && vigil.highest === 411
        && vigil.requirements.every((row) => row.met)
        && !vigil.claimed,
      `T${vigil.highest} · ${vigil.requirements.filter((row) => row.met).length}/3 met`);
    const cindralith = tierForSprite({ id: 'c', cindralith: true, born: now - 800 * day }, now, null);
    add('Cindralith keeps its authored tier when it is owned',
      cindralith.tier === 745 && cindralith.rank.label === 'Ancient Flame V'
        && cindralith.rank.band.key === 'origin' && cindralith.cindralith === true,
      `T${cindralith.tier} · ${cindralith.rank.label}`);
    const weekA = bandTableWeeklyModifier(Date.UTC(2026, 10, 29, 12));
    const weekB = bandTableWeeklyModifier(Date.UTC(2026, 10, 29, 23));
    const weekC = bandTableWeeklyModifier(Date.UTC(2026, 11, 6, 12));
    add('the Band Table rotates one deterministic rule per week',
      BAND_TABLE_WEEKLY.length === 5 && BAND_TABLE_WEEKLY.every((row) => row.key && row.name && row.icon && row.blurb)
        && weekA.key === weekB.key && weekA.key !== weekC.key && weekC.index === weekA.index + 1,
      `${weekA.icon} ${weekA.name} -> ${weekC.icon} ${weekC.name}`);
  } catch (err) {
    add('tier checks completed', false, err && err.message ? err.message : String(err));
  }
  return { pass: checks.every((check) => check.ok), checks };
}
