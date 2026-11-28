/* Puffle roster integrity.

   The roster is hand-edited data spread over five tables that must agree: the
   family rows, the chart motifs, the ear/eye faces, the element aliases, and
   the pantry, toy and game lists the rows point at. This suite keeps only the
   checks that no other suite reads — the per-row shape, the two rarity ladders
   a row names, its stars, its habitats and motifs, duplicate rows, and the
   collection waves. Faces, stats, family id/label uniqueness, the pantry dish
   and the named toy are already guarded by content_audit and puffle_comforts,
   so they are not repeated here.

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
  const puffleRungs = typeof PUFFLE_RARITY_TIERS !== 'undefined' && Array.isArray(PUFFLE_RARITY_TIERS)
    ? PUFFLE_RARITY_TIERS : [];
  const rungOf = (key) => puffleRungs.find((tier) => tier.key === key) || null;
  const eggBandOf = (row) => row.eggRarity || row.rarity;
  const paletteKeys = ['primary', 'secondary', 'belly', 'ear', 'iris', 'eyeShadow', 'leaf', 'leafGlow', 'pads'];
  const commonTiers = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];

  try {
    /* The row shape every renderer, sheet and egg reads. `stats` and the face
       are measured by content_audit, so they are not repeated here. */
    const requiredFields = ['key', 'element', 'name', 'short', 'icon', 'tier', 'rarity', 'rarityLabel', 'stars',
      'puffleElement', 'habitatLabel', 'habitats', 'likes', 'price', 'titan', 'style', 'personality',
      'lore', 'gene', 'traits', 'locked'];
    const incomplete = rows.filter((row) => requiredFields.some((field) => row[field] === undefined || row[field] === '')
      || !Array.isArray(row.habitats) || row.habitats.length === 0
      || !Array.isArray(row.personality) || row.personality.length < 3
      || !row.gene || !row.gene.name || !row.gene.desc || !row.gene.effect
      || !Array.isArray(row.traits) || row.traits.length !== 4
      || !Array.isArray(row.locked) || row.locked.length !== 2
      || paletteKeys.some((key) => !row.style || !row.style[key]));
    add('every breed carries the full family shape', rows.length >= 100 && incomplete.length === 0,
      short(incomplete.map((row) => row.key)) || `${rows.length} breeds · ${requiredFields.length} fields`);

    /* Two ladders meet on every row. A puffle-tier breed must name a puffle
       rung; a wide-ladder breed keeps the same rung in `tier` and `rarity`, so
       a flavour word left in `rarity` cannot silently price the egg as common. */
    const badRung = rows.filter((row) => {
      if (rungOf(row.tier)) return !rungOf(row.rarity);
      return !(typeof RARITY_SPEC === 'object' && RARITY_SPEC) || !RARITY_SPEC[row.rarity] || row.rarity !== row.tier;
    });
    add('every breed rarity resolves on the ladder its tier names', badRung.length === 0,
      short(badRung.map((row) => `${row.key} (${row.tier}/${row.rarity})`))
        || `${rows.filter((row) => rungOf(row.tier)).length} puffle-rung · ${rows.filter((row) => !rungOf(row.tier)).length} wide-ladder`);

    /* The band a breed hatches from is its own field, and the tier-egg shop
       pools by it. An eggRarity the wide ladder does not know sells nothing. */
    const badBand = rows.filter((row) => !(typeof RARITY_SPEC === 'object' && RARITY_SPEC)
      || !RARITY_SPEC[eggBandOf(row)]);
    add('every hatch band resolves on the wide ladder', badBand.length === 0,
      short(badBand.map((row) => `${row.key} (${eggBandOf(row)})`))
        || `${rows.filter((row) => row.eggRarity).length} pinned bands`);

    /* Every band needs a second real choice: a tier with one egg is a dead
       shop row, and two rows with the same name are one species wearing two
       keys. Read all native families, because Muffles and Ruffles share these
       bands too. */
    const nativeRows = spriteFamilyRows();
    const thinTiers = RARITY_TIER_ORDER
      .map((tier) => ({
        tier,
        names: new Set(nativeRows
          .filter((row) => eggBandOf(row) === tier && row.name)
          .map((row) => row.name)).size,
      }))
      .filter((entry) => entry.names < 2);
    add('every rarity tier has at least two distinct named eggs', thinTiers.length === 0,
      short(thinTiers.map((entry) => `${entry.tier}: ${entry.names} named`))
        || `${RARITY_TIER_ORDER.length} tiers, two named eggs each`);

    /* Stars are the rung's stars. A row that shows nine stars on a seven-star
       rung reads as a different rarity on the card than the one it prices at. */
    const badStars = rows.filter((row) => {
      if (!Number.isInteger(row.stars) || row.stars < 1 || row.stars > 12) return true;
      const rung = rungOf(row.rarity);
      return !!rung && row.stars !== rung.stars;
    });
    add('every star count sits on the ladder', badStars.length === 0,
      short(badStars.map((row) => `${row.key} (${row.stars}★ vs ${rungOf(row.rarity) ? rungOf(row.rarity).stars : '?'})`)));

    /* puffleHomeScenes silently drops a dead habitat key and falls back to the
       species' scenes, so puffle_comforts cannot see one. A key that exists but
       has no name or roster is just as dead, so a scene stub fails here too. */
    const deadHabitats = [];
    rows.forEach((row) => row.habitats.forEach((key) => {
      const scene = typeof SCENES !== 'undefined' ? SCENES[key] : null;
      if (!scene) deadHabitats.push(`${row.key}:${key} (no scene)`);
      else if (!scene.name) deadHabitats.push(`${row.key}:${key} (no name)`);
      else if (!Array.isArray(scene.species) || !scene.species.length) deadHabitats.push(`${row.key}:${key} (no roster)`);
    }));
    add('every habitat names a real scene or biome', deadHabitats.length === 0,
      short(deadHabitats) || `${new Set(rows.flatMap((row) => row.habitats)).size} habitat scenes`);

    /* Registration rewrites row.color from the rarity ladder, so a stored
       literal is invisible at runtime and can only drift away from the rung it
       paints as. The file is read directly here and must not keep one at all. */
    let sourceText = '';
    try {
      const response = await fetch('/src/data-sprite-puffle-family.js');
      sourceText = response.ok ? await response.text() : '';
    } catch (err) {
      sourceText = '';
    }
    const familyStart = sourceText.indexOf('const SPRITE_PUFFLE_FAMILY = [');
    const familyEnd = sourceText.indexOf('SPRITE_PUFFLE_FAMILY.forEach', familyStart);
    const storedColours = familyStart >= 0 && familyEnd > familyStart
      ? (sourceText.slice(familyStart, familyEnd).match(/\bcolor\s*:\s*['"]#[0-9A-Fa-f]{6}['"]/g) || [])
      : null;
    add('no breed stores a colour the ladder will overwrite', Array.isArray(storedColours) && storedColours.length === 0,
      Array.isArray(storedColours) ? (storedColours.length + ' stored literals') : 'source file not readable');

    /* The alias a family resolves its frame, idle animation and ability path
       from is derived from the row's own puffleElement. A puffle element name
       with no canonical mapping would silently lose all three, and a hand-copied
       alias could disagree with the element the row names. */
    const canon = typeof PUFFLE_ELEMENT_CANONICAL === 'object' && PUFFLE_ELEMENT_CANONICAL ? PUFFLE_ELEMENT_CANONICAL : {};
    const aliases = typeof SPRITE_FAMILY_ELEMENT_ALIASES === 'object' && SPRITE_FAMILY_ELEMENT_ALIASES
      ? SPRITE_FAMILY_ELEMENT_ALIASES : {};
    const badAlias = rows.filter((row) => {
      const key = row.element || row.key;
      const expected = canon[String(row.puffleElement || '').toLowerCase()];
      return !expected || aliases[key] !== expected;
    });
    add('every family element alias is derived from its puffleElement', rows.length > 0 && badAlias.length === 0,
      short(badAlias.map((row) => `${row.key} (${row.puffleElement})`)) || `${rows.length} aliases`);

    const noMotif = rows.filter((row) => typeof SPRITE_PUFFLE_FAMILY_MOTIFS === 'undefined'
      || !SPRITE_PUFFLE_FAMILY_MOTIFS[row.key]);
    add('every breed draws a chart motif', noMotif.length === 0,
      short(noMotif.map((row) => row.key)) || `${rows.length} motifs`);

    /* Copy-paste is the insertion hazard: two rows that share a Titan, a gene,
       a palette or a lore entry are almost always one row pasted twice and half
       edited. */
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
      ...duplicates((row) => row.lore),
    ];
    add('no two breeds share a name, Titan, gene, look or lore', copies.length === 0, short(copies));

    const malformedWaves = waves.filter((wave) => !wave.key || !wave.label || !wave.icon || !wave.group || !wave.note
      || typeof wave.count !== 'function' || !Number.isFinite(wave.count()) || wave.count() < 0);
    const waveKeys = new Set(waves.map((wave) => wave.key));
    add('every collection wave is complete and counts itself',
      malformedWaves.length === 0 && waveKeys.size === waves.length && waves.length >= 20,
      short(malformedWaves.map((wave) => wave.key)) || `${waves.length} waves`);

    /* A wave may carry a `family` reference. When it does, the family record is
       the only copy of the label and the roster size: a wave that kept its own
       number would drift the day a species joins the family. */
    const familyFor = (id) => families.find((family) => family.id === id) || null;
    const familyWaves = waves.filter((wave) => !!wave.family);
    const driftedWaves = familyWaves.filter((wave) => {
      const family = familyFor(wave.family);
      const label = Object.getOwnPropertyDescriptor(wave, 'label');
      return !family || wave.label !== family.label || wave.count() !== collectionWaveSpeciesCount(family)
        || !label || typeof label.get !== 'function';
    });
    /* The waves that read from a family are named, so one that drops its
       `family` reference cannot pass by shrinking the set this check reads. */
    const familyWaveKeys = ['steal-a-sprite', 'treasure-hunters', 'honey-marshmallow',
      'squishy-marshmallow', 'honey-ice-cube', 'cp-classics'];
    const lostFamilyWaves = familyWaveKeys.filter((key) => !familyWaves.some((wave) => wave.key === key));
    add('every family wave takes its label and count from the family',
      lostFamilyWaves.length === 0 && driftedWaves.length === 0,
      short([...lostFamilyWaves, ...driftedWaves.map((wave) => wave.key)]) || `${familyWaves.length} family waves`);

    const modeWaveRef = waves.find((wave) => wave.key === 'steal-a-sprite');
    const labelDescriptor = modeWaveRef ? Object.getOwnPropertyDescriptor(modeWaveRef, 'label') : null;
    const modeFamilyForWave = modeWaveRef ? familyFor(modeWaveRef.family) : null;
    add('Steal a Sprite reads its label and count straight off the family',
      !!modeWaveRef && !!modeFamilyForWave
        && !!labelDescriptor && typeof labelDescriptor.get === 'function'
        && modeWaveRef.label === modeFamilyForWave.label
        && modeWaveRef.count() === collectionWaveSpeciesCount(modeFamilyForWave),
      modeWaveRef ? `${modeWaveRef.label} · ${modeWaveRef.count()} species` : 'no wave');

    /* The link runs both ways: the breed sheet names the mode that claims it, and
       the wave names the family it derives from, so neither screen needs the
       other to read Steal a Sprite as one roster. */
    let familyCard = '';
    try {
      familyCard = typeof spritePuffleFamilyPanelHTML === 'function'
        ? spritePuffleFamilyPanelHTML({ id: 'wave-link', element: 'sp_puggie', breed: 'puff', stage: 'baby' }) : '';
    } catch (err) {
      familyCard = `threw: ${err && err.message ? err.message : err}`;
    }
    const waveRowText = typeof collectionWaveRowsHTML === 'function' ? collectionWaveRowsHTML() : '';
    const waveChipText = typeof collectionWaveChipsHTML === 'function' ? collectionWaveChipsHTML() : '';
    add('the family card and its wave point at each other',
      familyCard.includes('data-family-wave="steal-a-sprite"')
        && familyCard.includes('Steal a Sprite')
        && waveRowText.includes('data-wave-family="steal-a-sprite"')
        && waveRowText.includes('Steal a Sprite family')
        && waveChipText.includes('data-wave-family="steal-a-sprite"'),
      familyCard.startsWith('threw:') ? familyCard : `${familyCard.includes('data-family-waves') ? 'card links to the wave' : 'card has no wave'}`);

    /* Progress is read from the save, so a wave can say what is left without a
       second ownership rule. Shells never count: a gold copy of a breed must
       not fake progress toward the species it copies. */
    const progressFamily = familyFor('honey-marshmallow');
    const progressSpecies = progressFamily && Array.isArray(progressFamily.species)
      ? progressFamily.species.filter((key) => !(ELEMENTS[key] && ELEMENTS[key].variantOf))
      : [];
    const ownedNone = typeof collectionWaveOwned === 'function' ? collectionWaveOwned('honey-marshmallow', []) : null;
    const ownedPart = typeof collectionWaveOwned === 'function' ? collectionWaveOwned('honey-marshmallow', progressSpecies.slice(0, 2)) : null;
    const ownedAll = typeof collectionWaveOwned === 'function'
      ? collectionWaveOwned('honey-marshmallow', [...progressSpecies, 'pc_honey_shell']) : null;
    add('a wave counts what the save owns and reads a full lineup as complete',
      !!ownedNone && ownedNone.owned === 0 && ownedNone.total === progressSpecies.length && !ownedNone.complete
        && !!ownedPart && ownedPart.owned === 2 && ownedPart.missing.length === progressSpecies.length - 2
        && !!ownedAll && ownedAll.complete && ownedAll.owned === progressSpecies.length,
      `${ownedPart ? `${ownedPart.owned}/${ownedPart.total}` : 'no helper'} · complete ${ownedAll && ownedAll.complete}`);

    /* A roster that announces N species has to render N rows: a family member
       with no breed row would be counted in the sub line and then vanish from
       the lineup, so the sheet and the guard both report the gap. */
    const rosterGaps = familyWaves.map((wave) => ({
      key: wave.key,
      announced: wave.count(),
      rendered: (typeof collectionWaveRoster === 'function' ? collectionWaveRoster(wave.key).rows : []).length,
      missing: (typeof collectionWaveRoster === 'function' ? collectionWaveRoster(wave.key).missingRows : []) || [],
    })).filter((entry) => entry.missing.length || entry.announced !== entry.rendered);
    add('every family wave renders a row for every species it counts',
      rosterGaps.length === 0,
      short(rosterGaps.map((entry) => `${entry.key} ${entry.announced}/${entry.rendered}`)) || `${familyWaves.length} rosters`);

    /* The Codex species sheet shows the same chip, so the archive is a door
       into a lineup and not only a place that names it. */
    const speciesChips = typeof collectionWaveSpeciesChipsHTML === 'function'
      ? collectionWaveSpeciesChipsHTML('sp_puggie') : '';
    add('a species sheet carries the same wave chip as its family card',
      speciesChips.includes('data-family-wave="steal-a-sprite"') && /collected/.test(speciesChips)
        && (typeof collectionWaveRosterSheetHTML === 'function'
          ? collectionWaveRosterSheetHTML('steal-a-sprite').includes('data-wave-progress') : false),
      speciesChips ? speciesChips.replace(/\s+/g, ' ').slice(0, 90) : 'no chips');

    /* The grouping has to be readable, not merely present: the breed card says
       which wave it belongs to, and the wave's own sheet says it is the family
       card and links back to it, so the roster never looks like a second list. */
    const familyChipLabel = (familyCard.match(/data-family-wave="steal-a-sprite"[^>]*>\s*([^<]*)/) || [])[1] || '';
    const rosterSheet = typeof collectionWaveRosterSheetHTML === 'function'
      ? collectionWaveRosterSheetHTML('steal-a-sprite') : '';
    add('the roster and the family card name each other',
      /Part of the Steal a Sprite wave · 9/.test(familyChipLabel)
        && rosterSheet.includes('data-wave-family-open')
        && rosterSheet.includes('This roster is the Steal a Sprite family card')
        && waveRowText.includes('= the Steal a Sprite family')
        && waveRowText.includes('data-wave-family-open'),
      `${familyChipLabel.trim() || 'no label'} · ${rosterSheet.includes('data-wave-family-open') ? 'roster links back' : 'roster does not link back'}`);

    /* The chip is a real control now: it opens the wave's own roster, and that
       roster resolves the same species the wave counts. */
    const roster = typeof collectionWaveRoster === 'function' ? collectionWaveRoster('steal-a-sprite') : null;
    const rosterHTML = typeof collectionWaveRosterHTML === 'function' ? collectionWaveRosterHTML('steal-a-sprite') : '';
    add('a wave chip opens the roster its family counts',
      !!roster && !!roster.family && roster.rows.length === modeWaveRef.count()
        && roster.rows.every((row) => row && row.key) && rosterHTML.includes('data-wave-species')
        && waveChipText.includes('data-wave-key="steal-a-sprite"'),
      roster ? `${roster.rows.length} roster rows vs ${modeWaveRef.count()} counted` : 'no roster');

    /* Steal a Sprite publishes no rarities or abilities, so the nine breeds that
       borrow its names carry tiers this project invented. That has to be visible
       in the game, not only in a file comment: the family record owns the note,
       and both the collection entry and the breed sheet show it. */
    const modeFamily = familyFor('steal-a-sprite');
    const modeWave = waves.find((wave) => wave.key === 'steal-a-sprite');
    const chipHTML = typeof collectionWaveChipsHTML === 'function' ? collectionWaveChipsHTML() : '';
    const rowHTML = typeof collectionWaveRowsHTML === 'function' ? collectionWaveRowsHTML() : '';
    let modeSheet = '';
    try {
      const modeSprite = (typeof state !== 'undefined' && Array.isArray(state.sprites))
        ? state.sprites.find((sprite) => sprite.element === 'sp_puggie') : null;
      modeSheet = modeSprite && typeof spritePuffleFamilyPanelHTML === 'function'
        ? spritePuffleFamilyPanelHTML(modeSprite) : '';
    } catch (err) {
      modeSheet = `threw: ${err && err.message ? err.message : err}`;
    }
    const note = 'publishes no rarities or abilities';
    const recordOk = !!modeFamily && String(modeFamily.source || '').includes(note);
    const entryOk = !!modeWave && modeWave.family === 'steal-a-sprite'
      && chipHTML.includes('⚑ our tiers') && rowHTML.includes(note);
    const sheetOk = modeSheet.includes('data-family-source') && modeSheet.includes(note);
    add('the invented-tier note reaches its record, collection entry and breed sheet',
      recordOk && entryOk && sheetOk,
      `${recordOk ? 'record' : 'NO record'} · ${entryOk ? 'entry' : 'NO entry'} · ${sheetOk ? 'sheet' : (modeSheet.startsWith('threw:') ? modeSheet : 'NO sheet')}`);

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
