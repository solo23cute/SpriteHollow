/* Runs inside the real game frame after boot.

   The seven candy kingdoms from the design must be playable lines, not a list:
   every named variant is a hatchable root with its own egg, its own line, a
   rarity ladder, the family frame, a species family and a home in the Hollow. */

async function runCandyFamilyTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  try {
    const families = ['cottoncandy', 'chocolate', 'gummy', 'marshmallow', 'lollipop', 'icecream', 'soda'];
    const chains = Object.values(window.PUFFLE_EVOLUTION_CHAINS);
    const byFamily = (family) => chains.filter((chain) => chain && chain.family === family);

    check('the seven candy families are registered',
      families.every((family) => !!PUFFLE_EVOLUTION_FAMILIES[family]),
      families.filter((family) => !PUFFLE_EVOLUTION_FAMILIES[family]).join(', ') || families.length + ' families');

    const missing = families.filter((family) => byFamily(family).length === 0);
    check('every candy family owns evolution lines', missing.length === 0, missing.join(', '));

    /* gummy already had two lines before this family expansion, so each
       family only has to hold at least its own named variants. */
    const wanted = { cottoncandy: 10, chocolate: 9, gummy: 8, marshmallow: 7, lollipop: 6, icecream: 6, soda: 6 };
    const short = families.filter((family) => byFamily(family).length < wanted[family]);
    const variants = families.reduce((sum, family) => sum + byFamily(family).length, 0);
    check('all 52 named candy variants are hatchable lines', short.length === 0 && variants >= 52,
      `${variants} lines · short ${short.map((family) => `${family}:${byFamily(family).length}/${wanted[family]}`).join(', ')}`);

    const roots = families.flatMap((family) => byFamily(family).map((chain) => chain.key));
    const notEggs = roots.filter((key) => !ELEMENTS[key] || !ELEMENT_KEYS.includes(key)
      || !TYPE_EGG_SPECIES.includes(key) || !(TYPE_EGG_PRICE[key] > 0));
    check('every candy root is a hatchable type egg', notEggs.length === 0, notEggs.join(', '));
    const notWild = roots.filter((key) => !WILD_SPECIES.includes(key));
    check('every candy root can be met in the wild', notWild.length === 0, notWild.join(', '));

    const notFrame = roots.filter((key) => (typeof elementFrameKey === 'function' ? elementFrameKey(key) : null)
      !== (window.puffleEvolutionLine(key) || {}).family);
    check('every candy root resolves its family frame', notFrame.length === 0, notFrame.slice(0, 4).join(', '));

    const tiers = new Set();
    families.forEach((family) => byFamily(family).forEach((chain) => (chain.rarity || []).forEach((key) => tiers.add(key))));
    check('the candy ladders reach the high rarity tiers',
      ['legendary', 'mythic', 'secret', 'ultra'].every((key) => tiers.has(key)),
      [...tiers].join(', '));
    check('the candy ladders only name real rarity tiers',
      [...tiers].every((key) => !!PUFFLE_RARITY_BY_KEY[key]),
      [...tiers].filter((key) => !PUFFLE_RARITY_BY_KEY[key]).join(', '));

    const source = async (path) => (await fetch(path)).text();
    const groups = await source('/src/data-species-families.js');
    const missingGroups = ['candy-cotton-candy', 'candy-chocolate', 'candy-gummy', 'candy-marshmallow',
      'candy-lollipop', 'candy-ice-cream', 'candy-soda'].filter((id) => !groups.includes(`id: "${id}"`));
    check('every candy family is in the species taxonomy', missingGroups.length === 0, missingGroups.join(', '));

    /* The named candy eggs ride on the tier shelves as shell names, one rank
       each. The canonical shelf is one tier egg per rank; a named candy egg
       that became a tier egg of its own would put two products in that rank. */
    const candyEggs = {
      Candy: 'common', Cotton: 'uncommon', Chocolate: 'rare', Marshmallow: 'epic',
      Crystal: 'legendary', Neon: 'mythic', Rainbow: 'ultra', Void: 'secret',
      Eclipse: 'ancient', Celestial: 'celestial', Cosmic: 'cosmic',
      Creator: 'creator', Reality: 'reality_emperor',
    };
    const misplacedEggs = Object.entries(candyEggs).filter(([name, rank]) => {
      const shells = typeof tierEggShells === 'function' ? tierEggShells(rank) : [];
      return !shells.includes(`${name} Egg`);
    });
    check('every named candy egg sits on its rarity tier',
      misplacedEggs.length === 0,
      misplacedEggs.map(([name, rank]) => `${name} Egg → ${rank}`).join(', ')
        || Object.keys(candyEggs).length + ' eggs');

    const shellsSeen = Object.entries(candyEggs).flatMap(([name, rank]) =>
      (typeof tierEggShells === 'function' ? tierEggShells(rank) : [])
        .filter((shell) => shell === `${name} Egg`).map(() => `${name}:${rank}`));
    check('no named candy egg is sold at two ranks',
      shellsSeen.length === Object.keys(candyEggs).length
        && new Set(shellsSeen).size === shellsSeen.length,
      shellsSeen.join(', '));

    const tierEggKeys = typeof TIER_EGG_META === 'object' && TIER_EGG_META ? Object.keys(TIER_EGG_META) : [];
    const candyNames = new Set(Object.keys(candyEggs).map((name) => `${name} Egg`));
    const pricedRanks = RARITY_TIER_ORDER.filter((key) => Number(RARITY_SPEC[key] && RARITY_SPEC[key].price) > 0);
    check('the canonical one-egg-per-rank shelf is untouched',
      tierEggKeys.length === pricedRanks.length
        && tierEggKeys.every((key) => TIER_EGG_META[key].id === key && !candyNames.has(TIER_EGG_META[key].name)),
      `${tierEggKeys.length} tier eggs for ${pricedRanks.length} ranks · ${candyNames.size} candy shells`);

    check('the candy event skies are real weathers',
      ['atomiccandystorm', 'candyeclipse', 'chaosaurora', 'realityfracture']
        .every((key) => !!WEATHERS[key] && WEATHER_KEYS.includes(key)),
      ['atomiccandystorm', 'candyeclipse', 'chaosaurora', 'realityfracture'].filter((key) => !WEATHERS[key]).join(', '));

    /* Biome hooks: every kingdom has its own place in the Hollow, that place
       is one of its habitats, and the whole variant ladder lives there, so the
       candy rarities are reached by travelling instead of only by eggs. */
    const biomes = {
      cottoncandy: 'candy-cotton-clouds',
      chocolate: 'candy-chocolate-foundry',
      gummy: 'candy-gummy-grove',
      marshmallow: 'candy-marshmallow-meadows',
      lollipop: 'candy-lollipop-spires',
      icecream: 'candy-sundae-summit',
      soda: 'candy-soda-springs',
    };
    const missingBiomes = families.filter((family) => !SCENES[biomes[family]]);
    check('every candy family owns a biome', missingBiomes.length === 0, missingBiomes.join(', '));
    const notGifted = families.filter((family) => {
      const scene = SCENES[biomes[family]];
      return !scene || scene.gift !== true || scene.unlocked !== false;
    });
    check('every candy biome opens as a gift region', notGifted.length === 0, notGifted.join(', '));

    const unhoused = families.flatMap((family) => {
      const scene = SCENES[biomes[family]];
      const members = scene && Array.isArray(scene.species) ? scene.species : [];
      return byFamily(family).filter((chain) => !members.includes(chain.key)).map((chain) => chain.key);
    });
    check('every candy variant lives in its family biome', unhoused.length === 0, unhoused.slice(0, 6).join(', '));

    const badHabitats = families.filter((family) =>
      !(PUFFLE_EVOLUTION_FAMILIES[family].habitats || []).includes(biomes[family]));
    check('every candy family counts its biome as a habitat', badHabitats.length === 0, badHabitats.join(', '));

    const missingQuest = families.filter((family) => !BIOME_QUESTS[biomes[family]]);
    check('every candy biome has a questline', missingQuest.length === 0, missingQuest.join(', '));
    const shortQuest = families.filter((family) =>
      ((BIOME_QUESTS[biomes[family]] || {}).steps || []).length < 4);
    check('every candy questline runs as a full story', shortQuest.length === 0,
      shortQuest.map((family) =>
        `${family}:${((BIOME_QUESTS[biomes[family]] || {}).steps || []).length}`).join(', '));

    /* The closing chapter names the family's rarest named variant, so the top
       of each candy ladder is a quest reward rather than an egg-only shelf. */
    const weakFinale = families.filter((family) => {
      const quest = BIOME_QUESTS[biomes[family]];
      const rarestName = CANDY_FAMILY_VARIANTS[family][CANDY_FAMILY_VARIANTS[family].length - 1];
      const rarest = byFamily(family).find((chain) => chain.stages[0] === `${rarestName} Puffle`);
      if (!quest || !rarest) return true;
      const finale = quest.steps[quest.steps.length - 1].text;
      return !finale.includes(rarestName);
    });
    check('every candy questline ends on its rarest variant',
      weakFinale.length === 0,
      weakFinale.map((family) => {
        const quest = BIOME_QUESTS[biomes[family]];
        return `${family}:${quest ? quest.steps[quest.steps.length - 1].text : 'no quest'}`;
      }).join(' | '));

    /* The homes live in a lazy route chunk, so read the shipped source. */
    const homes = await source('/src/screens/senthome.js');
    const missingHomes = families.filter((family) => {
      const firstVariant = CANDY_FAMILY_VARIANTS[family][0];
      const root = (byFamily(family).find((chain) => chain.stages[0] === `${firstVariant} Puffle`) || {}).key;
      return !root || !new RegExp(`${root}: \\{`).test(homes);
    });
    check('every candy family has a species home', missingHomes.length === 0, missingHomes.join(', '));
  } catch (err) {
    check('candy family regression completed', false, err && err.message ? err.message : String(err));
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
