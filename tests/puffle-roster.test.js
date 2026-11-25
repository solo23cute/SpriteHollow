/* Puffle roster integrity.

   The roster is hand-edited data spread over five tables that must agree: the
   family rows, the chart motifs, the ear/eye faces, the element aliases, and
   the pantry, toy and game lists the rows point at. A row that names a scene
   nobody built, a dish nobody sells or a motif nobody draws still loads, still
   hatches and still renders — it just quietly loses its habitat, its favourite
   or its headpiece. This suite reads the shipped tables and proves every
   reference resolves before a wave ships.

   Everything here is data-only, so it runs in milliseconds and catches the
   insertion mistakes a screenshot never shows. */

async function runPuffleRosterTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const short = (list) => (list.length ? list.slice(0, 6).join(' · ') : '');

  const rows = typeof SPRITE_PUFFLE_FAMILY !== 'undefined' && Array.isArray(SPRITE_PUFFLE_FAMILY)
    ? SPRITE_PUFFLE_FAMILY : [];
  const families = typeof SPECIES_FAMILY_GROUPS !== 'undefined' && Array.isArray(SPECIES_FAMILY_GROUPS)
    ? SPECIES_FAMILY_GROUPS : [];
  const waves = typeof COLLECTION_WAVES !== 'undefined' && Array.isArray(COLLECTION_WAVES)
    ? COLLECTION_WAVES : [];
  const commonTiers = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
  const paletteKeys = ['primary', 'secondary', 'belly', 'ear', 'iris', 'eyeShadow', 'leaf', 'leafGlow', 'pads'];

  try {
    add('the Sprite Puffle family table is loaded', rows.length >= 100, `${rows.length} breeds`);

    /* The row shape every renderer, sheet and egg reads. A missing `stats` or a
       short `traits` list throws deep inside a screen, long after the row
       looked fine in the file. */
    const requiredFields = ['key', 'element', 'name', 'short', 'icon', 'tier', 'rarity', 'rarityLabel', 'stars',
      'color', 'puffleElement', 'habitatLabel', 'habitats', 'likes', 'price', 'titan', 'style', 'personality',
      'lore', 'stats', 'gene', 'traits', 'locked'];
    const incomplete = rows.filter((row) => requiredFields.some((field) => row[field] === undefined || row[field] === '')
      || !Array.isArray(row.habitats) || row.habitats.length === 0
      || !Array.isArray(row.personality) || row.personality.length < 3
      || !row.stats || typeof row.stats !== 'object'
      || !row.gene || !row.gene.name || !row.gene.desc || !row.gene.effect
      || !Array.isArray(row.traits) || row.traits.length !== 4
      || !Array.isArray(row.locked) || row.locked.length !== 2
      || paletteKeys.some((key) => !row.style || !row.style[key]));
    add('every breed carries the full family shape', incomplete.length === 0,
      short(incomplete.map((row) => row.key)) || `${rows.length} breeds · ${requiredFields.length} fields`);

    /* The family sheet and Photo Mode draw this badge straight from the row, so
       the thing worth guarding is the badge the sheet would actually receive.
       Five rows carry flavour rarity names (Exotic, Master, Celestial, Eternal,
       God) that the puffle ladder has no entry for: the badge still renders, and
       only the tier blurb is blank. Keep that visible here rather than hidden. */
    const badRarityBadge = rows.filter((row) => {
      const badge = typeof spritePuffleFamilyRarity === 'function' ? spritePuffleFamilyRarity(row) : null;
      return !badge || !badge.name || !Number.isFinite(badge.stars) || !/^#[0-9a-f]{6}$/i.test(String(badge.color || ''));
    });
    add('every breed has a complete rarity badge', badRarityBadge.length === 0,
      short(badRarityBadge.map((row) => row.key)) || `${rows.length} badges`);

    /* Five breeds use the catalog ladder's apex names (Exotic, Master, Celestial,
       Eternal, God) rather than a puffle tier. Those are real rarities the rest
       of the game prices and colours, so the check asks both ladders — a name
       neither ladder knows is the real insertion mistake. */
    const unladdered = rows.filter((row) => {
      const puffleTier = typeof puffleRarityTier === 'function' ? puffleRarityTier(row.rarity) : null;
      const catalogTier = typeof RARITY_SPEC === 'object' && RARITY_SPEC ? RARITY_SPEC[row.rarity] : null;
      return !puffleTier && !catalogTier;
    });
    add('every breed rarity names a tier the game knows', unladdered.length === 0,
      short(unladdered.map((row) => `${row.key} (${row.rarity})`)) || `${rows.length} rarities`);

    const badStars = rows.filter((row) => !Number.isInteger(row.stars) || row.stars < 1 || row.stars > 12);
    add('every star count sits on the ladder', badStars.length === 0,
      short(badStars.map((row) => `${row.key} (${row.stars}★)`)));

    /* Habitats are scene keys, and biomes register themselves into SCENES, so a
       single lookup covers both worlds. */
    const deadHabitats = [];
    rows.forEach((row) => row.habitats.forEach((key) => {
      if (typeof SCENES === 'undefined' || !SCENES[key]) deadHabitats.push(`${row.key}:${key}`);
    }));
    add('every habitat names a real scene or biome', deadHabitats.length === 0, short(deadHabitats));

    const dishNames = new Set(Object.keys(FOODS || {}).map((id) => FOODS[id] && FOODS[id].name));
    const offShelf = rows.filter((row) => !dishNames.has(row.likes));
    add('every favourite dish is one the pantry sells', offShelf.length === 0,
      short(offShelf.map((row) => `${row.key} (${row.likes})`)) || `${dishNames.size} dishes`);

    const wrongDish = rows.filter((row) => {
      const set = typeof puffleComfortsFor === 'function'
        ? puffleComfortsFor({ element: row.key, breed: 'puff', stage: 'baby', level: 1 }) : null;
      return !set || !set.food || set.food.name !== row.likes;
    });
    add('every favourite dish is the dish its sheet feeds', wrongDish.length === 0,
      short(wrongDish.map((row) => `${row.key} (${row.likes})`)));

    const toyNames = new Set((typeof PUFFLE_TOYS !== 'undefined' ? PUFFLE_TOYS : []).map((toy) => toy.name));
    const gameNames = new Set((typeof PUFFLE_GAMES !== 'undefined' ? PUFFLE_GAMES : []).map((game) => game.name));
    const offTable = [];
    rows.forEach((row) => {
      if (row.favoriteToy && !toyNames.has(row.favoriteToy)) offTable.push(`${row.key}:${row.favoriteToy}`);
      if (row.favoriteGame && !gameNames.has(row.favoriteGame)) offTable.push(`${row.key}:${row.favoriteGame}`);
    });
    add('every named toy and game is on the comfort table', offTable.length === 0, short(offTable));

    const noMotif = rows.filter((row) => typeof SPRITE_PUFFLE_FAMILY_MOTIFS === 'undefined'
      || !SPRITE_PUFFLE_FAMILY_MOTIFS[row.key]);
    add('every breed draws a chart motif', noMotif.length === 0, short(noMotif.map((row) => row.key)));

    const badFace = rows.filter((row) => {
      const face = typeof SPRITE_PUFFLE_FACES !== 'undefined' ? SPRITE_PUFFLE_FACES[row.key] : null;
      return !face || !EAR_STYLES[face.ear] || !EYE_STYLES[face.eye];
    });
    add('every breed has a face from the ear and eye tables', badFace.length === 0,
      short(badFace.map((row) => row.key)));

    const noFrame = rows.filter((row) => {
      const alias = typeof SPRITE_FAMILY_ELEMENT_ALIASES !== 'undefined'
        ? SPRITE_FAMILY_ELEMENT_ALIASES[row.key] : null;
      const frame = typeof elementFrameAnimation === 'function' ? elementFrameAnimation(row.key) : null;
      return !alias || !frame;
    });
    add('every breed maps to a real elemental frame', noFrame.length === 0, short(noFrame.map((row) => row.key)));

    /* Copy-paste is the insertion hazard: two rows that share a Titan, a gene or
       a palette are almost always one row pasted twice and half edited. */
    const duplicates = (valueOf) => {
      const seen = new Map();
      const dupes = [];
      rows.forEach((row) => {
        const value = valueOf(row);
        if (!value) return;
        if (seen.has(value)) dupes.push(`${seen.get(value)}/${row.key}`);
        else seen.set(value, row.key);
      });
      return dupes;
    };
    const copies = [
      ...duplicates((row) => row.name), ...duplicates((row) => row.titan),
      ...duplicates((row) => row.gene && row.gene.name), ...duplicates((row) => JSON.stringify(row.style)),
    ];
    add('no two breeds share a name, Titan, gene or look', copies.length === 0, short(copies));
    const twinLore = duplicates((row) => row.lore);
    add('no two breeds share a lore entry', twinLore.length === 0, short(twinLore));

    /* New waves land by editing the family list, so the roster itself has to
       stay a partition: one family per breed, every member a real row. */
    const familyOf = new Map();
    families.forEach((family) => (family.species || []).forEach((key) => {
      familyOf.set(key, familyOf.has(key) ? 'MULTI' : family.id);
    }));
    const unfamilied = rows.filter((row) => !familyOf.get(row.key)).map((row) => row.key);
    const doubleFamilied = rows.filter((row) => familyOf.get(row.key) === 'MULTI').map((row) => row.key);
    add('every breed sits in exactly one species family', unfamilied.length === 0 && doubleFamilied.length === 0,
      short([...unfamilied, ...doubleFamilied]));

    const badFamilies = families.filter((family, index) => !family.id || !family.label
      || !Array.isArray(family.species) || family.species.length === 0
      || families.findIndex((other) => other.id === family.id) !== index
      || families.findIndex((other) => other.label === family.label) !== index);
    add('every species family has a unique id, label and roster', badFamilies.length === 0,
      short(badFamilies.map((family) => family.id)) || `${families.length} families`);

    const malformedWaves = waves.filter((wave) => !wave.key || !wave.label || !wave.icon || !wave.group || !wave.note
      || typeof wave.count !== 'function' || !Number.isFinite(wave.count()) || wave.count() < 0);
    const waveKeys = new Set(waves.map((wave) => wave.key));
    add('every collection wave is complete and counts itself',
      malformedWaves.length === 0 && waveKeys.size === waves.length && waves.length >= 20,
      short(malformedWaves.map((wave) => wave.key)) || `${waves.length} waves`);

    /* Steal a Sprite publishes no rarities or abilities, so the nine breeds that
       borrow its names carry tiers this project invented. That has to be visible
       in the game, not only in a file comment: the family record owns the note
       and the collection entry and the breed sheet both show it. */
    const modeFamily = families.find((family) => family.id === 'steal-a-sprite');
    add('the invented-tier family says so in its record',
      !!modeFamily && typeof modeFamily.source === 'string'
        && /publishes no rarities or abilities/.test(modeFamily.source),
      modeFamily ? modeFamily.source : 'no steal-a-sprite family');

    const modeWave = waves.find((wave) => wave.key === 'steal-a-sprite');
    const chipHTML = typeof collectionWaveChipsHTML === 'function' ? collectionWaveChipsHTML() : '';
    const rowHTML = typeof collectionWaveRowsHTML === 'function' ? collectionWaveRowsHTML() : '';
    add('the invented-tier wave shows the note on the collection entry',
      !!modeWave && modeWave.family === 'steal-a-sprite'
        && chipHTML.includes('⚑ our tiers')
        && rowHTML.includes('publishes no rarities or abilities'),
      modeWave ? `${modeWave.label} · badge ${chipHTML.includes('⚑ our tiers') ? 'shown' : 'missing'}` : 'no wave');

    let modeSheet = '';
    try {
      const modeSprite = (typeof state !== 'undefined' && Array.isArray(state.sprites))
        ? state.sprites.find((sprite) => sprite.element === 'sp_puggie') : null;
      modeSheet = modeSprite && typeof spritePuffleFamilyPanelHTML === 'function'
        ? spritePuffleFamilyPanelHTML(modeSprite) : '';
    } catch (err) {
      modeSheet = `threw: ${err && err.message ? err.message : err}`;
    }
    add('the invented-tier breed sheet says the tier is ours',
      modeSheet.includes('data-family-source') && modeSheet.includes('publishes no rarities or abilities'),
      modeSheet.startsWith('threw:') ? modeSheet : (modeSheet ? 'sheet carries the note' : 'no sheet'));

    /* A family's ladder should read upward: the rarer the breed, the more the
       egg costs. A new row priced by feel breaks the ladder for its family. */
    const inversions = [];
    families.forEach((family) => {
      const members = (family.species || [])
        .map((key) => rows.find((row) => row.key === key))
        .filter((row) => row && commonTiers.includes(row.tier) && Number.isFinite(row.price))
        .sort((a, b) => commonTiers.indexOf(a.tier) - commonTiers.indexOf(b.tier));
      for (let index = 1; index < members.length; index += 1) {
        const lower = members[index - 1];
        const higher = members[index];
        if (commonTiers.indexOf(higher.tier) > commonTiers.indexOf(lower.tier) && higher.price < lower.price) {
          inversions.push(`${family.id}: ${lower.key} ${lower.price} → ${higher.key} ${higher.price}`);
        }
      }
    });
    add('a family never charges less for a higher tier', inversions.length === 0, short(inversions));
  } catch (err) {
    add('puffle roster audit completed', false, err && err.stack ? err.stack : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
