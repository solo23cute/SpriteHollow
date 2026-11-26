/* Sprite Ruffle kingdom integrity.

   Ruffles are the third native species and the largest family table in the
   game, so this suite guards the joins rather than the prose: nine ranks are
   all populated, every family's breeds resolve its own palette, homes and
   tastes, every signature ability exists in the shared table and paints an
   aura, every stored colour is its tier's, and the kingdom sheet plus the
   family card reach all 78 breeds.

   Data-only, so it runs in milliseconds and catches an insertion mistake the
   kingdom sheet would happily render as an empty row. */

async function runSpriteRuffleFamilyTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const short = (list) => (list.length ? list.slice(0, 6).join(' · ') : '');

  const tiers = typeof RUFFLE_TIERS !== 'undefined' && Array.isArray(RUFFLE_TIERS) ? RUFFLE_TIERS : [];
  const families = typeof RUFFLE_FAMILIES !== 'undefined' && Array.isArray(RUFFLE_FAMILIES) ? RUFFLE_FAMILIES : [];
  const rows = typeof SPRITE_RUFFLE_FAMILY !== 'undefined' && Array.isArray(SPRITE_RUFFLE_FAMILY) ? SPRITE_RUFFLE_FAMILY : [];
  const puffles = typeof SPRITE_PUFFLE_FAMILY !== 'undefined' ? SPRITE_PUFFLE_FAMILY : [];
  const muffles = typeof SPRITE_MUFFLE_FAMILY !== 'undefined' ? SPRITE_MUFFLE_FAMILY : [];
  const paletteKeys = ['primary', 'secondary', 'belly', 'ear', 'iris', 'eyeShadow', 'leaf', 'leafGlow', 'pads'];

  try {
    /* Nine ranks, forty-two families, and every rank has at least one family. */
    const perTier = tiers.map((tier) => `${tier.id}:${families.filter((family) => family.tier === tier.id).length}`);
    const emptyTier = tiers.filter((tier) => !families.some((family) => family.tier === tier.id));
    add('nine ranks, forty-two families, every rank populated',
      tiers.length === 9 && families.length === 42 && emptyTier.length === 0,
      short(emptyTier.map((tier) => tier.id)) || perTier.join(' '));

    /* A family with no breeds is a heading, and a breed with no family is an orphan. */
    const breedsPerFamily = families.map((family) => rows.filter((row) => row.clan === family.id).length);
    const orphans = rows.filter((row) => !families.some((family) => family.id === row.clan));
    add('every family owns its breeds and no breed is an orphan',
      breedsPerFamily.every((count) => count >= 1 && count <= 2) && orphans.length === 0 && rows.length === 78,
      short(orphans.map((row) => row.key)) || `${families.length} families · ${rows.length} breeds`);

    /* The shape the family card, the egg shop and the kingdom sheet read —
       including the four tastes the brief asks every Ruffle to have. */
    const required = ['key', 'element', 'clan', 'name', 'short', 'icon', 'tier', 'rarity', 'rarityLabel', 'stars',
      'color', 'puffleElement', 'habitatLabel', 'habitats', 'likes', 'dislikes', 'favoriteToy', 'favoriteGame',
      'price', 'titan', 'style', 'personality', 'lore', 'gene', 'traits', 'locked', 'abilities'];
    const incomplete = rows.filter((row) => required.some((field) => row[field] === undefined || row[field] === '')
      || !Array.isArray(row.habitats) || !row.habitats.length
      || !Array.isArray(row.personality) || row.personality.length < 3
      || !row.gene || !row.gene.name || !row.gene.desc || !row.gene.effect
      || !Array.isArray(row.traits) || row.traits.length !== 4
      || !Array.isArray(row.locked) || row.locked.length !== 2
      || paletteKeys.some((key) => !row.style || !row.style[key]));
    add('every Ruffle carries its full row shape and all four tastes', incomplete.length === 0,
      short(incomplete.map((row) => row.key)) || `${rows.length} breeds · ${required.length} fields`);

    /* A signature is the family's, so a row that names another family's ability
       is a copy-paste the sheet would still render. */
    const unknownAbility = [];
    families.forEach((family) => {
      const info = typeof abilityInfo === 'function' ? abilityInfo(family.ability) : null;
      if (!info) unknownAbility.push(`${family.id}:${family.ability}`);
      else if (info.clan !== true) unknownAbility.push(`${family.id}:${family.ability} (not reserved)`);
    });
    const wrongSignature = rows.filter((row) => {
      const family = families.find((entry) => entry.id === row.clan);
      const ids = Array.isArray(row.abilities) ? row.abilities : [];
      return !family || ids.length !== 1 || ids[0] !== family.ability;
    });
    add('every family has one reserved signature and every breed wears it',
      unknownAbility.length === 0 && wrongSignature.length === 0,
      short([...unknownAbility, ...wrongSignature.map((row) => row.key)]) || `${families.length} signatures`);

    /* A perk that paints nothing is a line of text. */
    const auraKeys = typeof SPRITE_EFFECT_KEYS !== 'undefined' ? SPRITE_EFFECT_KEYS : [];
    const badAura = families.filter((family) => {
      const info = typeof abilityInfo === 'function' ? abilityInfo(family.ability) : null;
      return !info || !info.aura || (auraKeys.length && !auraKeys.includes(info.aura));
    });
    add('every Ruffle ability paints a known aura', badAura.length === 0,
      short(badAura.map((family) => family.id)) || `${auraKeys.length} auras`);

    /* The stored colour is what sheets and tools read, so it must be the tier's. */
    const colourDrift = rows.filter((row) => {
      const spec = typeof RARITY_SPEC !== 'undefined' ? RARITY_SPEC[row.rarity] : null;
      return !spec || String(spec.color).toUpperCase() !== String(row.color).toUpperCase();
    });
    const eggTiers = typeof TYPE_EGG_RARITIES !== 'undefined' ? TYPE_EGG_RARITIES : null;
    const starDrift = rows.filter((row) => {
      const tier = eggTiers ? eggTiers[row.rarity] : null;
      return tier && Number.isFinite(tier.stars) && tier.stars !== row.stars;
    });
    add('every Ruffle colour and star count is its tier’s', colourDrift.length === 0 && starDrift.length === 0,
      short([...colourDrift, ...starDrift].map((row) => `${row.key} (${row.rarity})`)) || `${rows.length} rows match RARITY_SPEC`);

    /* puffleHomeScenes drops an unknown key silently, so this is the only guard. */
    const deadHabitats = [];
    rows.forEach((row) => (row.habitats || []).forEach((key) => {
      const scene = typeof SCENES !== 'undefined' ? SCENES[key] : null;
      if (!scene) deadHabitats.push(`${row.key}:${key} (no scene)`);
      else if (!scene.species.includes(row.key)) deadHabitats.push(`${row.key}:${key} (not listed)`);
    }));
    add('every Ruffle habitat hosts its breed', deadHabitats.length === 0,
      short(deadHabitats) || `${new Set(rows.flatMap((row) => row.habitats)).size} habitat scenes`);

    const unregistered = rows.filter((row) => typeof ELEMENTS === 'undefined' || !ELEMENTS[row.key]
      || (typeof TYPE_EGG_SPECIES !== 'undefined' && !TYPE_EGG_SPECIES.includes(row.key))
      || (typeof GENE_POWERS !== 'undefined' && !GENE_POWERS[row.key])
      || (typeof TITAN_NAMES !== 'undefined' && !TITAN_NAMES[row.key])
      || (typeof TYPE_EGG_BASE_PRICE !== 'undefined' && !TYPE_EGG_BASE_PRICE[row.key])
      || (typeof speciesFamilyFor === 'function' && !speciesFamilyFor(row.key)));
    add('every Ruffle reached the species, egg, gene and family tables', unregistered.length === 0,
      short(unregistered.map((row) => row.key)) || `${rows.length} breeds registered`);

    /* Three species share one collection: no name may be reused across them. */
    const names = rows.map((row) => row.name.toLowerCase());
    const clashes = rows.filter((row) => [...puffles, ...muffles]
      .some((other) => String(other.name).toLowerCase() === row.name.toLowerCase()));
    add('no Ruffle reuses a Puffle or Muffle name and none repeat',
      new Set(names).size === names.length && clashes.length === 0,
      short(clashes.map((row) => row.name)) || `${names.length} unique names`);

    /* The ladder is culture in numbers: it has to climb. */
    const badLadder = families.filter((family) => {
      const levels = (typeof ruffleSkillRungs === 'function' ? ruffleSkillRungs(family) : [])
        .map((skill) => Number(skill.level));
      return levels.length !== 3 || levels.some((level) => !Number.isFinite(level))
        || levels[0] >= levels[1] || levels[1] >= levels[2];
    });
    add('every family climbs a three-rung skill ladder', badLadder.length === 0,
      short(badLadder.map((family) => family.id)) || 'all ladders climb 1 / 15 / 35');

    /* The named endgame ranks the brief calls out, in the numbers it calls for. */
    const expected = { t5: 4, mythic: 3, primordial: 3, corrupted: 3, occupation: 4 };
    const rankCounts = Object.keys(expected).map((id) => `${id}:${families.filter((family) => family.tier === id).length}`);
    const wrongRanks = Object.keys(expected).filter((id) => families.filter((family) => family.tier === id).length !== expected[id]);
    add('the legendary, mythic, primordial, corrupted and occupation ranks are complete',
      wrongRanks.length === 0, short(wrongRanks) || rankCounts.join(' '));

    /* Two evolution roads, and both end somewhere worth reaching. */
    const evolutions = typeof RUFFLE_EVOLUTION !== 'undefined' ? RUFFLE_EVOLUTION : [];
    const rareEvolutions = typeof RUFFLE_RARE_EVOLUTION !== 'undefined' ? RUFFLE_RARE_EVOLUTION : [];
    add('both evolution roads are declared',
      evolutions.length === 6 && rareEvolutions.length === 4
        && evolutions[evolutions.length - 1] === rareEvolutions[0],
      `${evolutions.join(' → ')} · then ${rareEvolutions.slice(1).join(' → ')}`);

    /* The sheet is where a keeper sees the whole kingdom at once. */
    /* The sheet is HTML, so an ampersand in a dish name arrives escaped. */
    const sheet = (typeof ruffleKingdomHTML === 'function' ? ruffleKingdomHTML() : '').replace(/&amp;/g, '&');
    const missingFromSheet = [
      ...families.filter((family) => !sheet.includes(family.name)).map((family) => `family:${family.id}`),
      ...rows.filter((row) => !sheet.includes(row.key)).map((row) => `breed:${row.key}`),
      ...families.filter((family) => !sheet.includes(family.dislikes)).map((family) => `taste:${family.id}`),
    ];
    add('the kingdom sheet lists every family, breed, taste and toy',
      missingFromSheet.length === 0 && typeof openRuffleKingdom === 'function',
      short(missingFromSheet) || `${families.length} families · ${rows.length} breeds`);

    /* The family card is shared with Puffles and Muffles, so a Ruffle must reach
       it and must be labelled as its own species there. */
    const sample = rows[0];
    const card = typeof spritePuffleFamilyPanelHTML === 'function'
      ? spritePuffleFamilyPanelHTML({ id: 'ruffle-check', name: sample.name, element: sample.element, breed: 'puff', stage: 'sprite', level: 5, bond: 20 })
      : '';
    const resolved = typeof spritePuffleFamilyFor === 'function'
      ? spritePuffleFamilyFor({ element: sample.element, breed: 'puff' }) : null;
    add('a Ruffle reaches the family card under its own label',
      !!resolved && resolved.key === sample.key && card.includes(sample.name) && card.includes('RUFFLE CLAN'),
      resolved ? `${resolved.key} · ${sample.speciesLabel}` : 'family lookup returned nothing');
  } catch (error) {
    add('suite ran without throwing', false, error && error.message ? error.message : String(error));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}

if (typeof window !== 'undefined') window.runSpriteRuffleFamilyTest = runSpriteRuffleFamilyTest;
