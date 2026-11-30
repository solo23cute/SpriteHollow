/* Pure checks for the world-content schema and the 1,000-tier generator.
   Src under test: src/data-world-content.js and src/world-content.js. This page
   loads only the live ladder, the authored rows and the generator, so a failure
   names the data/maths rather than a boot screen. */

async function runWorldContentTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const keyTiers = [1, 50, 100, 101, 200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 650, 700, 701, 745, 800, 801, 900, 901, 999, 1000];

  try {
    add('world-content data and generator are available',
      typeof worldRecordFor === 'function' && typeof worldRecordsForTier === 'function'
      && typeof worldContentClean === 'function' && Array.isArray(WORLD_BANDS));

    add('the 32-field schema is complete',
      Array.isArray(WORLD_CONTENT_FIELDS) && WORLD_CONTENT_FIELDS.length === 32
      && WORLD_CONTENT_FIELDS[0] === 'profile' && WORLD_CONTENT_FIELDS[31] === 'fullLore',
      WORLD_CONTENT_FIELDS.length);

    add('every required category is present',
      ['weapon', 'item', 'region', 'npc', 'kingdom', 'event', 'boss', 'civilization', 'faction']
        .every((category) => WORLD_CONTENT_CATEGORIES.includes(category) && worldRecordFor(category, 1)),
      WORLD_CONTENT_CATEGORIES.join(','));

    add('every key tier resolves all nine categories',
      keyTiers.every((tier) => worldRecordsForTier(tier).length === 9),
      keyTiers.join(','));

    const weaponNames = new Set();
    const weaponIds = new Set();
    const itemNames = new Set();
    const itemIds = new Set();
    for (let tier = 1; tier < 1000; tier += 1) {
      const weapon = worldRecordFor('weapon', tier);
      const item = worldRecordFor('item', tier);
      weaponNames.add(weapon.name);
      weaponIds.add(weapon.id);
      itemNames.add(item.name);
      itemIds.add(item.id);
    }
    add('weapon and item names are unique across 999 tiers',
      weaponNames.size === 999 && itemNames.size === 999,
      `${weaponNames.size}/${itemNames.size}`);
    add('weapon and item IDs are unique across 999 tiers',
      weaponIds.size === 999 && itemIds.size === 999,
      `${weaponIds.size}/${itemIds.size}`);

    const region650 = worldRecordFor('region', 650);
    const region699 = worldRecordFor('region', 699);
    const region600 = worldRecordFor('region', 600);
    add('anchor records stay stable inside a band',
      region650.id === region699.id && region650.name === region699.name
      && region650.id !== region600.id,
      `${region650.id} / ${region650.name}`);

    const shared = worldRecordsForTier(1000);
    add('tier 1000 is one shared first hollow record',
      shared.length === 9 && new Set(shared.map((row) => row.id)).size === 1
      && shared.every((row) => row.sharedSeat && row.powerScore === 1000000
        && Array.isArray(row.facets) && row.facets.length === 9),
      shared.map((row) => row.id).join(','));

    add('every record carries all 32 fields',
      keyTiers.every((tier) => worldRecordsForTier(tier).every((record) =>
        WORLD_CONTENT_FIELDS.every((field) => Object.prototype.hasOwnProperty.call(record, field)
          && record[field] !== undefined && record[field] !== null && record[field] !== ''))),
      `${keyTiers.length} tiers`);

    add('every record carries the six lore fields',
      keyTiers.every((tier) => worldRecordsForTier(tier).every((record) => {
        const lore = record.lore || {};
        return ['origin', 'history', 'relationships', 'factions', 'events', 'impact']
          .every((field) => typeof lore[field] === 'string' && lore[field].length > 0);
      })),
      'origin/history/relationships/factions/events/impact');

    const rank650 = tierRank(650);
    const band650 = tierBandFor(650);
    const record650 = worldRecordFor('weapon', 650);
    add('the generator reads the live tier ladder',
      record650.tierNumber === 650 && record650.bandKey === band650.key
      && record650.tierNumber === rank650.tier,
      `${record650.bandKey} ${record650.tierNumber}`);

    const sprite = { born: Date.now() - 50 * 86400000, bond: 50 };
    const spriteRecords = worldRecordsForSprite(sprite);
    const spriteTier = tierForSprite(sprite).tier;
    add('the sprite bridge derives records from tierForSprite',
      spriteRecords.length === 9 && spriteRecords.every((record) => record.tierNumber === spriteTier),
      `tier ${spriteTier}`);

    add('world record lookup accepts only real IDs',
      worldRecordForId('world:weapon:650') && worldRecordForId('world:region:dream')
      && worldRecordForId('world:firsthollow:1000')
      && !worldRecordForId('world:weapon:junk') && !worldRecordForId('world:region:650')
      && !worldRecordForId('world:junk:1'),
      'weapon/region/firsthollow');

    const clean = worldContentClean({
      discovered: ['world:weapon:650', 'world:region:dream', 'junk', 'world:weapon:650', 'world:region:650'],
    });
    add('world save cleaning keeps real discovered IDs',
      clean.v === WORLD_CONTENT_VERSION && clean.discovered.length === 2
      && clean.discovered.includes('world:weapon:650')
      && clean.discovered.includes('world:region:dream'),
      clean.discovered.join(','));

    const oldSave = worldContentClean(null);
    const malformed = worldContentClean({ discovered: 'nope' });
    add('world save cleaning survives an old save with no world content',
      oldSave.v === WORLD_CONTENT_VERSION && oldSave.discovered.length === 0
      && malformed.v === WORLD_CONTENT_VERSION && malformed.discovered.length === 0,
      JSON.stringify({ oldSave, malformed }));

    const counts = worldCategoryCounts();
    add('counts match the authored content volume',
      counts.weapon === 1000 && counts.item === 1000
      && ['region', 'npc', 'kingdom', 'event', 'boss', 'civilization', 'faction']
        .every((category) => counts[category] === 11),
      JSON.stringify(counts));
  } catch (err) {
    add('world-content test crashed', false, err && err.stack ? err.stack : err);
  }

  return { pass: checks.every((check) => check.ok), checks };
}
