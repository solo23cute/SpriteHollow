/* Pure checks for the World Engine creature contract and the world systems
   layer. The page loads the live ladder, the authored world rows, the systems
   rules and the World Engine, so a failure points at the model rather than a
   screen. */

async function runWorldEngineTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const keyTiers = [1, 10, 50, 100, 101, 150, 200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 745, 800, 801, 900, 901, 999, 1000];

  try {
    add('World Engine data and generator are available',
      typeof worldEngineProfileFor === 'function' && typeof worldEngineProfileText === 'function'
      && Array.isArray(WORLD_ENGINE_FIELDS) && Array.isArray(WORLD_ENGINE_ELEMENTS)
      && WORLD_ENGINE_ELEMENTS.length === 30,
      `${WORLD_ENGINE_FIELDS.length} fields · ${WORLD_ENGINE_ELEMENTS.length} elements`);

    const expectedFields = ['profile', 'tierNumber', 'ageStage', 'rarityTier', 'ascensionTier', 'elements',
      'personality', 'appearance', 'visualEffects', 'stats', 'powerScore', 'abilities', 'passiveSkills',
      'ultimateSkills', 'mutations', 'equipment', 'skillTrees', 'evolutionLine', 'breedingData',
      'housingPreference', 'kingdomRole', 'pvpRating', 'raidRating', 'marketValue', 'collectionValue',
      'titles', 'achievements', 'region', 'faction', 'questHooks', 'worldImpact', 'fullLore'];
    add('the 32-field creature contract is complete',
      WORLD_ENGINE_FIELDS.length === 32
      && WORLD_ENGINE_FIELDS.every((field, index) => field.key === expectedFields[index]),
      WORLD_ENGINE_FIELDS.map((field) => field.key).join(','));

    add('every key tier resolves a 32-field profile',
      keyTiers.every((tier) => {
        const profile = worldEngineProfileFor(tier);
        return profile && profile.tier === tier && profile.fields.length === 32
          && profile.fields.every((field) => typeof field.value === 'string' && field.value.trim().length > 0);
      }),
      `${keyTiers.length} tiers`);

    const names = new Set();
    for (let tier = 1; tier <= 1000; tier += 1) names.add(worldEngineNameFor(tier));
    add('all 1,000 creature names are unique',
      names.size === 1000,
      `${names.size}/1000 unique`);

    add('the profile reads the live tier ladder',
      keyTiers.every((tier) => {
        const profile = worldEngineProfileFor(tier);
        const rank = tierRank(tier);
        const band = tierBandFor(tier);
        return profile.band.key === band.key && profile.rank.label === rank.label
          && profile.tier === rank.tier;
      }),
      'band/rank/tier');

    add('the 17-stat block is derived and power follows the printed formula',
      keyTiers.every((tier) => {
        const profile = worldEngineProfileFor(tier);
        return profile.statRows.length === 17
          && Object.keys(profile.stats).length === 17
          && profile.powerScore === worldEnginePowerFor(profile.stats)
          && profile.powerScore > 0;
      }),
      '17 stats · formula');

    add('ability counts follow the rarity ladder',
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((tier) => {
        const profile = worldEngineProfileFor(tier);
        return profile.passives.length === profile.counts.passives
          && profile.abilities.length === profile.counts.actives
          && profile.ultimates.length === profile.counts.ultimates;
      }),
      'common through eternal');

    add('mutations come from the named variants',
      keyTiers.every((tier) => {
        const profile = worldEngineProfileFor(tier);
        return profile.mutationRows.length >= 1
          && profile.mutationRows.every((row) => WORLD_ENGINE_MUTATIONS.some((known) => known.name === row.name));
      }),
      `${WORLD_ENGINE_MUTATIONS.length} variants`);

    add('every profile carries all nine world records',
      keyTiers.every((tier) => worldEngineProfileFor(tier).records.length === 9),
      '9 categories');

    add('the profile is deterministic',
      JSON.stringify(worldEngineProfileFor(745)) === JSON.stringify(worldEngineProfileFor(745)),
      'tier 745');

    const first = worldEngineProfileFor(1000);
    add('tier 1000 is the shared seat, not a second ladder',
      first.name === 'The First Hollow' && first.elements.length === 30
      && first.statRows.every((row) => row.value === 1000000)
      && first.powerScore === worldEnginePowerFor(first.stats)
      && first.powerScore > 1000000
      && first.records.length === 9
      && new Set(first.records.map((record) => record.id)).size === 1
      && first.counts.passives === 8 && first.counts.actives === 8 && first.counts.ultimates === 6
      && first.titleRows.includes('Origin of All Sprites'),
      `${first.name} · ${first.elements.length} elements · ${first.powerScore}`);

    let badCopy = null;
    for (const tier of keyTiers) {
      const profile = worldEngineProfileFor(tier);
      const text = worldEngineProfileText(profile);
      const missing = WORLD_ENGINE_FIELDS.find((field) => !text.includes(`${field.label}:`));
      if (missing) { badCopy = `tier ${tier}: missing ${missing.label}`; break; }
      const marker = text.includes('undefined') ? 'undefined' : text.includes('[object Object]') ? '[object Object]' : '';
      if (marker) {
        const line = text.split('\n').find((row) => row.includes(marker)) || marker;
        badCopy = `tier ${tier}: ${line.slice(0, 180)}`;
        break;
      }
    }
    add('the copy text contains all 32 labels and no undefined values',
      !badCopy,
      badCopy || 'copy text');

    add('the collection line tracks filed records without a new save slice',
      keyTiers.every((tier) => {
        const profile = worldEngineProfileFor(tier);
        return profile.collection.total === 9 && profile.collection.filed >= 0
          && profile.collection.filed <= 9 && profile.collection.text.includes('world records');
      }),
      'filed/9');

    add('record values have a stable string form',
      worldEngineRecordValue(['a', 'b']) === 'a · b'
      && worldEngineRecordValue({ one: 1, two: 2 }) === 'one: 1 · two: 2'
      && worldEngineRecordValue('x') === 'x',
      'array/object/string');

    add('the element counter answers strong, weak and neutral',
      worldElementCounter('Fire', 'Nature') === 1.5
      && worldElementCounter('Nature', 'Fire') === 0.75
      && worldElementCounter('Aether', 'Fire') === 1.5
      && worldElementCounter('Fire', 'Aether') === 0.75
      && worldElementCounter('Fire', 'Fire') === 1,
      '1.5 / 0.75 / 1');

    add('combat forecast respects caps and minimum damage',
      keyTiers.every((tier) => {
        const profile = worldEngineProfileFor(tier);
        const combat = worldCombatFor(profile);
        return combat.physical >= 1 && combat.magical >= 1
          && combat.critChance >= 0 && combat.critChance <= 75
          && combat.dodge >= 0 && combat.dodge <= 40
          && combat.bossDodge >= 0 && combat.bossDodge <= 15
          && !!combat.rank && !!combat.status;
      }),
      'caps / minimum 1');

    const systems = worldSystemSections(worldEngineProfileFor(745));
    add('the systems catalogue is complete and resolves against a tier',
      systems.length === 12
      && systems.every((section) => section.name && section.rows.length > 0)
      && typeof worldSystemsSummary === 'function'
      && worldSystemsSummary().systems === 12,
      `${systems.length} systems`);

    const calendar = worldCalendarFor(new Date(2026, 10, 29));
    add('the world calendar resolves a season and weather',
      !!calendar.season && !!calendar.weather
      && WORLD_SEASONS.some((row) => row.key === calendar.season.key)
      && WORLD_WEATHERS.some((row) => row.key === calendar.weather.key),
      `${calendar.season.name} · ${calendar.weather.name}`);
  } catch (err) {
    add('World Engine test crashed', false, err && err.stack ? err.stack : err);
  }

  return { pass: checks.every((check) => check.ok), checks };
}
