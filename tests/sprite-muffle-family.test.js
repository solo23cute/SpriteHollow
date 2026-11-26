/* Sprite Muffle family integrity.

   Sprite Muffles are a second native species with the same row shape as the
   Sprite Puffle family: nine clans, three breeds each, a palette, a gene, four
   traits and a pair of abilities per breed, plus a three-rung skill ladder on
   the clan. This suite proves the tables agree with the game rather than with
   each other: every ability resolves in ABILITY_TABLE, every habitat names a
   scene that actually lists the breed, every stored colour is its tier's, and
   every breed reached the species, egg and family registries.

   Data-only, so it runs in milliseconds and catches an insertion mistake that a
   screenshot never shows. */

async function runSpriteMuffleFamilyTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const short = (list) => (list.length ? list.slice(0, 6).join(' · ') : '');

  const clans = typeof MUFFLE_CLANS !== 'undefined' && Array.isArray(MUFFLE_CLANS) ? MUFFLE_CLANS : [];
  const rows = typeof SPRITE_MUFFLE_FAMILY !== 'undefined' && Array.isArray(SPRITE_MUFFLE_FAMILY) ? SPRITE_MUFFLE_FAMILY : [];
  const puffles = typeof SPRITE_PUFFLE_FAMILY !== 'undefined' && Array.isArray(SPRITE_PUFFLE_FAMILY) ? SPRITE_PUFFLE_FAMILY : [];
  const paletteKeys = ['primary', 'secondary', 'belly', 'ear', 'iris', 'eyeShadow', 'leaf', 'leafGlow', 'pads'];
  const abilitiesOf = (row) => (Array.isArray(row.abilities) ? row.abilities : []);

  try {
    /* A clan with no breeds is a section header, not a culture. */
    const clanIds = clans.map((clan) => clan.id);
    const perClan = clans.map((clan) => rows.filter((row) => row.clan === clan.id).length);
    add('nine clans, three breeds each',
      clans.length === 9 && perClan.every((count) => count === 3) && new Set(clanIds).size === clans.length,
      `${clans.length} clans · ${perClan.join('/')} · ${rows.length} breeds`);

    /* The shape every renderer, sheet, egg and card reads. */
    const requiredFields = ['key', 'element', 'clan', 'name', 'short', 'icon', 'tier', 'rarity', 'rarityLabel',
      'stars', 'color', 'puffleElement', 'habitatLabel', 'habitats', 'likes', 'price', 'titan', 'style',
      'personality', 'lore', 'gene', 'traits', 'locked', 'abilities'];
    const incomplete = rows.filter((row) => requiredFields.some((field) => row[field] === undefined || row[field] === '')
      || !Array.isArray(row.habitats) || !row.habitats.length
      || !Array.isArray(row.personality) || row.personality.length < 3
      || !row.gene || !row.gene.name || !row.gene.desc || !row.gene.effect
      || !Array.isArray(row.traits) || row.traits.length !== 4
      || !Array.isArray(row.locked) || row.locked.length !== 2
      || paletteKeys.some((key) => !row.style || !row.style[key]));
    add('every breed carries the full family shape', rows.length === 27 && incomplete.length === 0,
      short(incomplete.map((row) => row.key)) || `${rows.length} breeds · ${requiredFields.length} fields`);

    /* An ability id that is not in the table is a label with no perk behind it,
       because the care maths only reads the table. */
    const unknownAbility = [];
    clans.forEach((clan) => {
      if (typeof abilityInfo !== 'function' || !abilityInfo(clan.ability)) unknownAbility.push(`${clan.id}:${clan.ability}`);
      if (typeof abilityInfo !== 'function' || !abilityInfo(clan.skill)) unknownAbility.push(`${clan.id}:${clan.skill}`);
      (clan.skills || []).forEach((skill) => { if (!skill.name || !skill.blurb || !(skill.level > 0)) unknownAbility.push(`${clan.id}:${skill.name || '?'}`); });
    });
    rows.forEach((row) => abilitiesOf(row).forEach((id) => {
      if (typeof abilityInfo !== 'function' || !abilityInfo(id)) unknownAbility.push(`${row.key}:${id}`);
    }));
    add('every clan ability exists in the ability table', unknownAbility.length === 0,
      short(unknownAbility) || `${clans.length} signatures · ${clans.length} skills`);

    /* Every perk has to paint something, or the ability is a line of text. */
    const effectKeys = typeof SPRITE_EFFECT_KEYS !== 'undefined' ? SPRITE_EFFECT_KEYS : [];
    const badAura = [];
    clans.forEach((clan) => {
      [clan.ability, clan.skill].forEach((id) => {
        const info = typeof abilityInfo === 'function' ? abilityInfo(id) : null;
        if (info && (!info.aura || (effectKeys.length && !effectKeys.includes(info.aura)))) badAura.push(`${clan.id}:${id}=${info.aura}`);
      });
    });
    add('every muffle ability paints a known aura', badAura.length === 0, short(badAura) || `${effectKeys.length} auras`);

    const wrongPair = rows.filter((row) => {
      const clan = clans.find((entry) => entry.id === row.clan);
      const ids = abilitiesOf(row);
      return !clan || ids.length !== 2 || ids[0] !== clan.ability || ids[1] !== clan.skill;
    });
    add('every breed carries its clan’s ability pair', wrongPair.length === 0,
      short(wrongPair.map((row) => row.key)) || 'signature + first skill on every row');

    /* The stored colour is read by sheets and tools, so it has to be the
       tier's colour even though registration also normalises the badge. */
    const colourDrift = rows.filter((row) => {
      const spec = typeof RARITY_SPEC !== 'undefined' ? RARITY_SPEC[row.rarity] : null;
      return !spec || String(spec.color).toUpperCase() !== String(row.color).toUpperCase();
    });
    const starTiers = typeof TYPE_EGG_RARITIES !== 'undefined' ? TYPE_EGG_RARITIES : null;
    const starDrift = rows.filter((row) => {
      const tier = starTiers ? starTiers[row.rarity] : null;
      return tier && Number.isFinite(tier.stars) && tier.stars !== row.stars;
    });
    add('every breed colour and star count is its tier’s', colourDrift.length === 0 && starDrift.length === 0,
      short([...colourDrift, ...starDrift].map((row) => `${row.key} (${row.rarity})`)) || `${rows.length} rows match RARITY_SPEC`);

    /* puffleHomeScenes drops an unknown key silently, so the roster check is the
       only place a habitat pointing nowhere is caught. */
    const deadHabitats = [];
    rows.forEach((row) => (row.habitats || []).forEach((key) => {
      const scene = typeof SCENES !== 'undefined' ? SCENES[key] : null;
      if (!scene) deadHabitats.push(`${row.key}:${key} (no scene)`);
      else if (!scene.species.includes(row.key)) deadHabitats.push(`${row.key}:${key} (not listed)`);
    }));
    add('every muffle habitat hosts its breed', deadHabitats.length === 0,
      short(deadHabitats) || `${new Set(rows.flatMap((row) => row.habitats)).size} habitat scenes`);

    /* Registration is what makes a breed hatchable, breedable and visible. */
    const unregistered = rows.filter((row) => typeof ELEMENTS === 'undefined' || !ELEMENTS[row.key]
      || (typeof TYPE_EGG_SPECIES !== 'undefined' && !TYPE_EGG_SPECIES.includes(row.key))
      || (typeof GENE_POWERS !== 'undefined' && !GENE_POWERS[row.key])
      || (typeof TITAN_NAMES !== 'undefined' && !TITAN_NAMES[row.key])
      || (typeof TYPE_EGG_BASE_PRICE !== 'undefined' && !TYPE_EGG_BASE_PRICE[row.key])
      || (typeof speciesFamilyFor === 'function' && !speciesFamilyFor(row.key)));
    add('every breed reached the species, egg, gene and family tables', unregistered.length === 0,
      short(unregistered.map((row) => row.key)) || `${rows.length} breeds registered`);

    /* Two species sharing a name would read as one recolour of the other. */
    const names = rows.map((row) => row.name.toLowerCase());
    const clashes = rows.filter((row) => puffles.some((puffle) => puffle.name.toLowerCase() === row.name.toLowerCase()));
    add('no muffle reuses a puffle name and no two muffles share one',
      new Set(names).size === names.length && clashes.length === 0,
      short(clashes.map((row) => row.name)) || `${names.length} unique names`);

    /* The ladder is the clan's culture in numbers: it has to climb. */
    const badLadder = clans.filter((clan) => {
      const levels = (clan.skills || []).map((skill) => Number(skill.level));
      return levels.length !== 3 || levels.some((level) => !Number.isFinite(level)) || levels[0] >= levels[1] || levels[1] >= levels[2];
    });
    add('every clan climbs a three-rung skill ladder', badLadder.length === 0,
      short(badLadder.map((clan) => clan.id)) || clans.map((clan) => `${clan.id} ${clan.skills.map((skill) => skill.level).join('/')}`).slice(0, 3).join(' · '));

    /* A clan ability is the clan's, not a random breed's perk. Adding sixteen
       entries to the shared table once re-rolled every existing breed's kit
       ability through the hash plans, which changed unrelated care payouts;
       the clan flag is what keeps a new species from moving old ones. */
    const clanAbilityIds = new Set(clans.flatMap((clan) => [clan.ability, clan.skill]));
    const unflagged = [...clanAbilityIds].filter((id) => {
      const info = typeof abilityInfo === 'function' ? abilityInfo(id) : null;
      return !info || info.clan !== true;
    });
    const planned = typeof lumiAbilityPlan === 'function' ? [...lumiAbilityPlan().values()] : [];
    const leaked = [
      ...planned.filter((id) => clanAbilityIds.has(id)).map((id) => `plan:${id}`),
      ...(typeof BREEDS === 'object' && BREEDS
        ? Object.keys(BREEDS).filter((key) => (BREEDS[key].abilities || []).some((id) => clanAbilityIds.has(id))).map((key) => `breed:${key}`)
        : []),
    ];
    add('clan abilities stay with their clans', unflagged.length === 0 && leaked.length === 0,
      short([...unflagged.map((id) => `flag:${id}`), ...leaked]) || `${clanAbilityIds.size} reserved abilities · ${planned.length} kit breeds planned`);

    /* The sheet is the only place a player sees all nine clans at once. */
    const sheet = typeof muffleClanSheetHTML === 'function' ? muffleClanSheetHTML() : '';
    const missingFromSheet = [
      ...clans.filter((clan) => !sheet.includes(clan.name)).map((clan) => `clan:${clan.id}`),
      ...rows.filter((row) => !sheet.includes(row.key)).map((row) => `breed:${row.key}`),
    ];
    add('the clan sheet lists every clan and every breed',
      missingFromSheet.length === 0 && typeof openMuffleClans === 'function',
      short(missingFromSheet) || `${clans.length} clans · ${rows.length} breeds`);

    /* The family card is shared with the puffle roster, so a Muffle must reach
       it and must be labelled as its own species on it. */
    const sample = rows[0];
    const card = typeof spritePuffleFamilyPanelHTML === 'function'
      ? spritePuffleFamilyPanelHTML({ id: 'muffle-check', name: sample.name, element: sample.element, breed: 'puff', stage: 'sprite', level: 5, bond: 20 })
      : '';
    const resolved = typeof spritePuffleFamilyFor === 'function'
      ? spritePuffleFamilyFor({ element: sample.element, breed: 'puff' }) : null;
    add('a muffle reaches the family card under its own label',
      !!resolved && resolved.key === sample.key && card.includes(sample.name) && card.includes('SPRITE MUFFLE CLAN'),
      resolved ? `${resolved.key} · ${sample.speciesLabel}` : 'family lookup returned nothing');
  } catch (error) {
    add('suite ran without throwing', false, error && error.message ? error.message : String(error));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}

if (typeof window !== 'undefined') window.runSpriteMuffleFamilyTest = runSpriteMuffleFamilyTest;
