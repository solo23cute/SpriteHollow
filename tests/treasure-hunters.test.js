/* Treasure Hunters season wiring.

   The season is one family record that four other places read: the collection
   family, the collection wave, the collection flag the two secret keepers count,
   and the Vault records themselves. Each of those used to be a separate list, so
   this suite pins them to the roster above: a new season row is added here, in
   the family, and nowhere else, and a gate that drifts from the roster fails
   loudly instead of silently never opening.

   Data-only, so it runs in milliseconds. */

async function runTreasureHuntersTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const short = (list) => (list.length ? list.slice(0, 6).join(' · ') : '');

  const FAMILY_ID = 'treasure-hunters';
  const FLAG = 'treasureHunter';
  /* The season roster, in the order the family records it. This is the pin: the
     family, the flag, the wave count and both gates have to agree with it. */
  const ROSTER = [
    'sp_halfpeeld', 'sp_repete', 'sp_barryofish', 'sp_chester', 'sp_exmarks',
    'sp_wayfinder', 'sp_kelper', 'sp_sweetdreams', 'sp_lilsquibbly', 'sp_lilflacko',
    'sp_plundarrgh', 'sp_transpondersnail',
    'sp_puggie', 'sp_llamito', 'sp_jelly', 'sp_chicko', 'sp_burnie',
  ];

  try {
    const family = typeof SPECIES_FAMILY_BY_ID !== 'undefined' && SPECIES_FAMILY_BY_ID.get
      ? SPECIES_FAMILY_BY_ID.get(FAMILY_ID)
      : (typeof SPECIES_FAMILY_GROUPS !== 'undefined' ? SPECIES_FAMILY_GROUPS.find((entry) => entry.id === FAMILY_ID) : null);
    const familySpecies = family && Array.isArray(family.species) ? family.species : [];
    add('the season family records exactly the seventeen sprites',
      !!family && family.label === 'Treasure Hunters'
        && familySpecies.length === ROSTER.length
        && ROSTER.every((key) => familySpecies.includes(key)),
      !family ? 'no family record'
        : `${family.label} · ${familySpecies.length} species${familySpecies.length !== ROSTER.length ? ' · expected ' + ROSTER.length : ''}`);

    /* The flag is what the gates count, so it has to live on the record. */
    add('the family names the collection flag its sprites carry',
      !!family && family.flag === FLAG,
      family ? `flag ${family.flag || 'unset'}` : 'no family record');

    const rows = typeof SPRITE_PUFFLE_FAMILY !== 'undefined' && Array.isArray(SPRITE_PUFFLE_FAMILY)
      ? SPRITE_PUFFLE_FAMILY : [];
    const missingRows = ROSTER.filter((key) => !rows.some((row) => row.key === key));
    add('every season sprite is a Sprite Puffle row', missingRows.length === 0,
      short(missingRows) || `${ROSTER.length} rows`);

    const elements = typeof ELEMENTS === 'object' && ELEMENTS ? ELEMENTS : {};
    const genePower = (key) => (typeof GENE_POWERS === 'object' && GENE_POWERS ? GENE_POWERS[key] : null);
    const unflagged = ROSTER.filter((key) => !elements[key] || !elements[key][FLAG]);
    const flagged = Object.keys(elements).filter((key) => elements[key] && elements[key][FLAG]);
    const strays = flagged.filter((key) => !ROSTER.includes(key));
    add('the collection flag marks the seventeen and nothing else',
      unflagged.length === 0 && strays.length === 0 && flagged.length === ROSTER.length,
      `${flagged.length} flagged${unflagged.length ? ' · missing ' + short(unflagged) : ''}${strays.length ? ' · stray ' + short(strays) : ''}`);

    /* The wave reads its label and count from the family binding, so a roster
       edit moves the collection entry with it. */
    const waves = typeof COLLECTION_WAVES !== 'undefined' && Array.isArray(COLLECTION_WAVES) ? COLLECTION_WAVES : [];
    const waveEntries = waves.filter((entry) => entry.family === FAMILY_ID);
    const wave = waveEntries[0] || null;
    const waveCount = wave && typeof wave.count === 'function' ? wave.count() : -1;
    add('the collection wave counts the family',
      !!wave && waveEntries.length === 1 && wave.label === 'Treasure Hunters'
        && waveCount === ROSTER.length && typeof wave.icon === 'string' && !!wave.note,
      !wave ? 'no wave' : `${wave.label} · ${waveCount} counted${waveEntries.length !== 1 ? ' · ' + waveEntries.length + ' waves' : ''}`);

    /* The family has to be reachable from the sprite, not just listed here: a
       breed sheet links every claimed family's wave. The five that were already
       on the island family keep that chip as well. */
    const panelFor = (key) => (typeof spritePuffleFamilyPanelHTML === 'function'
      ? spritePuffleFamilyPanelHTML({ id: 'probe-' + key, element: key, breed: 'puff', stage: 'baby' })
      : '');
    const noChip = ROSTER.filter((key) => !panelFor(key).includes('data-family-wave="treasure-hunters"'));
    const shared = ['sp_puggie', 'sp_llamito', 'sp_jelly', 'sp_chicko', 'sp_burnie'];
    const lostIsland = shared.filter((key) => !panelFor(key).includes('data-family-wave="steal-a-sprite"'));
    add('every season sprite links its own wave from its breed sheet',
      noChip.length === 0 && lostIsland.length === 0,
      `${ROSTER.length - noChip.length} season chips${lostIsland.length ? ' · island chip lost: ' + short(lostIsland) : ''}`);

    /* The 8 and 17 pair, the way the Legacy wave gates Season Keeper and Rift
       Champion at 8 and 16. */
    const meta = typeof SECRET_SPECIES_META === 'object' && SECRET_SPECIES_META ? SECRET_SPECIES_META : {};
    const gated = Object.entries(meta).filter(([, entry]) => entry && entry.collectionSecret && entry.collectionSecret.flag === FLAG);
    const counts = gated.map(([, entry]) => entry.collectionSecret.count).sort((a, b) => a - b);
    add('two secret keepers gate on the flag at 8 and 17',
      counts.length === 2 && counts[0] === 8 && counts[1] === ROSTER.length,
      counts.length ? `${counts.join(' & ')}` : 'no gated keepers');

    const top = gated.find(([, entry]) => entry.collectionSecret.count === ROSTER.length);
    const secrets = typeof SECRET_SPECIES !== 'undefined' && Array.isArray(SECRET_SPECIES) ? SECRET_SPECIES : [];
    const exotics = typeof SECRET_EXOTIC_SPECIES !== 'undefined' && Array.isArray(SECRET_EXOTIC_SPECIES) ? SECRET_EXOTIC_SPECIES : [];
    add('the seventeenth reward is the exotic one',
      !!top && top[1].exotic === true && exotics.includes(top[0]),
      top ? `${top[1].name}${top[1].exotic ? ' · exotic' : ' · not exotic'}` : 'no seventeen-count keeper');

    /* A clue is the only place a player is told the threshold, so it has to
       carry the count and the roster it counts. */
    const badClues = gated.filter(([, entry]) => {
      const clue = String(entry.clue || '');
      return !clue.includes('Treasure Hunters') || !clue.includes(String(entry.collectionSecret.count));
    });
    add('each keeper clue names its count and the family',
      gated.length === 2 && badClues.length === 0,
      badClues.length ? short(badClues.map(([key]) => key)) : `${gated.length} clues`);

    const unregistered = gated.filter(([key]) => !secrets.includes(key) || !elements[key]
      || elements[key].secret !== true || !elements[key].name);
    add('both keepers are registered Vault species',
      gated.length === 2 && unregistered.length === 0,
      short(unregistered.map(([key]) => key)) || `${gated.length} registered`);

    /* The season's base sprites sell the Fortune and Cursed finishes, so their
       Sprite Puffle versions sell them too, registered the way the gold shells
       are: one variant per base, the key the family then the base key. */
    const missingShells = [];
    const badShellKeys = [];
    const shellFamilies = ['gold', 'fortune', 'cursed'];
    ROSTER.forEach((baseKey) => {
      shellFamilies.forEach((familyKey) => {
        const shellKey = familyKey + baseKey;
        const shell = elements[shellKey];
        const claims = Object.keys(elements)
          .filter((key) => elements[key].variantOf === baseKey && elements[key].variantFamily === familyKey);
        if (!shell) { badShellKeys.push(shellKey + ': missing'); return; }
        if (shellKey !== familyKey + baseKey || claims.length !== 1 || claims[0] !== shellKey) {
          badShellKeys.push(`${shellKey}: ${claims.join(',') || 'none'}`);
        }
        if (familyKey === 'gold') return;
        if (shell.variantOf !== baseKey || shell.variantFamily !== familyKey) missingShells.push(shellKey + ': copy');
        if (!shell.puffleElement || !shell.puffleStyle) missingShells.push(shellKey + ': puffle');
        const expectName = (familyKey === 'fortune' ? 'Fortune ' : 'Cursed ') + String((elements[baseKey] || {}).name || '');
        if (String(shell.name || '') !== expectName) missingShells.push(`${shellKey}: name ${shell.name}`);
        if (!(typeof TYPE_EGG_SPECIES !== 'undefined' && TYPE_EGG_SPECIES.includes(shellKey))) missingShells.push(shellKey + ': egg');
      });
    });
    add('every season sprite sells a Fortune and a Cursed shell',
      missingShells.length === 0 && badShellKeys.length === 0,
      short([...missingShells, ...badShellKeys]) || `${ROSTER.length * 3} shells`);

    /* The shelf finds a finish the same way it finds goldsp_: the family key and
       the base key joined with no separator, so no camel hump creeps in. */
    const oddKeys = Object.keys(elements)
      .filter((key) => elements[key].variantFamily === 'fortune' || elements[key].variantFamily === 'cursed')
      .filter((key) => /^sp_/.test(String(elements[key].variantOf || '')))
      .filter((key) => key !== elements[key].variantFamily + elements[key].variantOf);
    add('the finish keys keep the gold shell naming', oddKeys.length === 0, short(oddKeys) || `${ROSTER.length * 2} season finishes`);

    /* Each of the twelve is hatched from a Fortnite sprite, and the commit that
       added them says the puffle takes its sprite's power. It does not: the
       puffle power is a tuned sibling. The pointer names which sprite it follows
       and the pairing has to stay a sibling, not collapse into a copy. */
    const spriteHatched = ROSTER.filter((key) => elements[key.replace(/^sp_/, '')]);
    const genePointers = spriteHatched.map((key) => {
      const row = rows.find((entry) => entry.key === key) || null;
      const base = key.replace(/^sp_/, '');
      const power = genePower(key);
      const basePower = genePower(base);
      return { key, base, row, power, basePower };
    });
    const unpinned = genePointers.filter((entry) => !entry.row || !entry.row.geneOf
      || entry.row.geneOf !== entry.base || !entry.power || entry.power.geneOf !== entry.base
      || !entry.basePower);
    add('every season puffle names the sprite power its gene follows',
      spriteHatched.length === 12 && unpinned.length === 0,
      short(unpinned.map((entry) => entry.key)) || `${spriteHatched.length} pointers`);

    const copies = [];
    const orphans = [];
    genePointers.forEach((entry) => {
      if (!entry.power || !entry.basePower) return;
      if (entry.power.siblingPower !== entry.basePower.name) orphans.push(entry.key);
      const sameEffect = JSON.stringify(entry.power.effect) === JSON.stringify(entry.basePower.effect);
      if (sameEffect || entry.power.name === entry.basePower.name) copies.push(entry.key);
    });
    add('each puffle power is a tuned sibling, never a copy of its sprite',
      copies.length === 0 && orphans.length === 0,
      short([...copies, ...orphans]) || `${genePointers.length} siblings`);

    /* A season sprite no egg and no wild pool can produce would be a gate that
       never opens. */
    const egg = typeof TYPE_EGG_SPECIES !== 'undefined' ? TYPE_EGG_SPECIES : [];
    const wild = typeof WILD_SPECIES !== 'undefined' ? WILD_SPECIES : [];
    const unobtainable = ROSTER.filter((key) => !egg.includes(key) && !wild.includes(key));
    add('every season sprite has an acquisition path', unobtainable.length === 0,
      short(unobtainable) || `${ROSTER.length} egg or wild`);
  } catch (err) {
    add('treasure hunters audit completed', false, err && err.stack ? err.stack : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
