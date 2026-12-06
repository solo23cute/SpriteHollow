/* Egg hatch, growth, mutation, ascension and fusion system.

   The egg bands here sit on the shipped rarity ladder: every band names the
   puffle rarity it rolls from, so a Common Egg is exactly a Common tier egg and
   a Secret Egg is exactly the top of the ladder. Nothing renumbers a tier.
   Contents list the brief's sprite names and resolve to the breeds that
   actually sit in that band, so the codex can always show a real hatch line. */

const HATCH_EGG_BANDS = [
  { key: 'common', name: 'Common Egg', icon: '🤍', chance: 60, rarity: 'common',
    bonuses: ['Standard growth', 'Basic abilities'],
    contents: [{ name: 'Leaf Sprite', weight: 35 }, { name: 'Dew Sprite', weight: 30 }, { name: 'Mushroom Sprite', weight: 20 }, { name: 'Acorn Sprite', weight: 15 }] },
  { key: 'uncommon', name: 'Uncommon Egg', icon: '💚', chance: 25, rarity: 'uncommon',
    bonuses: ['+10% growth speed', 'Extra cosmetic slots'],
    contents: [{ name: 'Flower Sprite', weight: 30 }, { name: 'Honey Sprite', weight: 25 }, { name: 'Fern Sprite', weight: 25 }, { name: 'Butterfly Sprite', weight: 20 }] },
  { key: 'rare', name: 'Rare Egg', icon: '💙', chance: 10, rarity: 'rare',
    bonuses: ['Special effects', 'Rare skills'],
    contents: [{ name: 'Lunar Sprite', weight: 30 }, { name: 'Crystal Sprite', weight: 25 }, { name: 'Wind Sprite', weight: 25 }, { name: 'Storm Sprite', weight: 20 }] },
  { key: 'epic', name: 'Epic Egg', icon: '💜', chance: 4, rarity: 'epic',
    bonuses: ['Exclusive evolution paths', 'Better stats'],
    contents: [{ name: 'Sun Sprite', weight: 30 }, { name: 'Frost Sprite', weight: 25 }, { name: 'Ember Sprite', weight: 25 }, { name: 'Blossom Guardian', weight: 20 }] },
  { key: 'legendary', name: 'Legendary Egg', icon: '🧡', chance: 0.9, rarity: 'legendary',
    bonuses: ['Legendary ability', 'Unique wings', 'Exclusive titles'],
    contents: [{ name: 'Phoenix Sprite', weight: 35 }, { name: 'Ancient Treant Sprite', weight: 25 }, { name: 'Eclipse Sprite', weight: 25 }, { name: 'Celestial Sprite', weight: 15 }] },
  { key: 'mythic', name: 'Mythic Egg', icon: '❤️', chance: 0.09, rarity: 'mythic',
    bonuses: ['Mythic transformations', 'Exclusive questline', 'Special visual effects'],
    contents: [{ name: 'Starborn Sprite', weight: 40 }, { name: 'Dreamweaver Sprite', weight: 25 }, { name: 'Voidlight Sprite', weight: 20 }, { name: 'Hollow Guardian Sprite', weight: 15 }] },
  { key: 'secret', name: 'Secret Egg', icon: '🌈', chance: 0.01, rarity: 'secret', hidden: true,
    bonuses: ['Secret abilities', 'Server announcement', 'Ultimate cosmetics'],
    contents: [{ name: 'Rainbow Sovereign', weight: 34 }, { name: 'Cosmic Fairy Queen', weight: 33 }, { name: 'Ancient Hollow Spirit', weight: 33 }] },
];

const HATCH_PITY_RULES = [
  { key: 'rare', name: 'Rare', eggs: 15 },
  { key: 'epic', name: 'Epic', eggs: 50 },
  { key: 'legendary', name: 'Legendary', eggs: 150 },
  { key: 'mythic', name: 'Mythic', eggs: 500 },
];

/* The six growth tiers are a reading of the one stage ladder, not a second
   ladder: each tier names the STAGE_ORDER stages it covers, and the levels it
   prints are those stages' own levels. A sprite's tier is decided by its stage,
   so the codex, the card and the level-up rule can never name different growth
   for the same sprite. */
const HATCH_GROWTH_STAGES = [
  { tier: 1, name: 'Egg', icon: '🥚', stages: [],
    unlocks: ['Warmth', 'Happiness', 'Essence feeding'],
    notes: 'Feed nature essence, finish care minigames, keep the shell healthy.' },
  { tier: 2, name: 'Hatchling', icon: '🐣', stages: ['baby', 'toddler', 'child'],
    unlocks: ['First ability', 'Follows the player'], notes: 'Tiny wings and a small glow. Needs hunger, energy and happiness.' },
  { tier: 3, name: 'Young Sprite', icon: '🌿', stages: ['juvenile', 'sprite', 'youngadult'],
    unlocks: ['Second ability', 'Gathering bonus', 'Accessories', 'Element path'],
    notes: 'Floral, Ember, Frost, Lunar, Storm or Earth — the path is chosen here.' },
  { tier: 4, name: 'Mature Sprite', icon: '🌳', stages: ['midadult', 'highadult'],
    unlocks: ['Evolution choice', 'Signature trait'], notes: 'Pick one evolution: Nature, Ember, Lunar, Frost or Storm.' },
  { tier: 5, name: 'Elder Sprite', icon: '✨', stages: ['elder', 'ancient', 'sensei'],
    unlocks: ['Passive skill tree', 'Aura effects', 'Wing upgrades', 'Companion emotes'],
    notes: 'Bigger wings, advanced particles and new animations.' },
  { tier: 6, name: 'Ascendant Sprite', icon: '👑', stages: ['apex', 'omni', 'celestial'],
    unlocks: ['Ultimate ability', 'Legendary appearance', 'Mount animation'], notes: 'The final evolution forms live here.' },
];

const HATCH_EVOLUTION_PATHS = [
  { key: 'nature', name: 'Nature Sprite', icon: '🌳', traits: ['Healing aura', 'Harvest bonus'], form: 'Ancient Forest Guardian' },
  { key: 'ember', name: 'Ember Sprite', icon: '🔥', traits: ['Fire damage skills', 'Burning trail'], form: 'Phoenix Spirit' },
  { key: 'lunar', name: 'Lunar Sprite', icon: '🌙', traits: ['Teleport blink', 'Night vision'], form: 'Moon Sovereign' },
  { key: 'frost', name: 'Frost Sprite', icon: '❄️', traits: ['Slows enemies', 'Ice shield'], form: 'Crystal Empress' },
  { key: 'storm', name: 'Storm Sprite', icon: '⚡', traits: ['Movement speed', 'Lightning attacks'], form: 'Tempest King' },
  { key: 'celestial', name: 'Celestial Sprite', icon: '🌌', traits: ['Starfall', 'Reality step'], form: 'Celestial Weaver' },
];

/* A rank is a milestone, not a label: each one pays once, the first time a
   creature's level crosses its threshold. hatchRankPayout() reports the rungs a
   level-up crossed so the award can be paid from the level-up that earned it. */
const HATCH_RANKS = [
  { key: 'f', rank: 'F', name: 'Newborn Sprite', min: 1, coins: 0 },
  { key: 'e', rank: 'E', name: 'Budding Sprite', min: 10, coins: 40 },
  { key: 'd', rank: 'D', name: 'Woodland Sprite', min: 25, coins: 120 },
  { key: 'c', rank: 'C', name: 'Mystic Sprite', min: 50, coins: 300 },
  { key: 'b', rank: 'B', name: 'Ancient Sprite', min: 80, coins: 800 },
  { key: 'a', rank: 'A', name: 'Celestial Sprite', min: 100, coins: 2000 },
  { key: 's', rank: 'S', name: 'Spirit Lord', min: 250, coins: 5000 },
  { key: 'ss', rank: 'SS', name: 'Sprite Sovereign', min: 1000, coins: 12000 },
  { key: 'sss', rank: 'SSS', name: 'Hollow Guardian', min: 5000, coins: 30000 },
];

const HATCH_MUTATIONS = [
  { key: 'golden', name: 'Golden', icon: '🟡', odds: 100, tier: 'common', palette: 'golden', effect: '+10% stats' },
  { key: 'silver', name: 'Silver', icon: '⚪', odds: 50, tier: 'common', palette: 'silver', effect: '+5% growth speed' },
  { key: 'twintails', name: 'Twin Tails', icon: '🎀', odds: 75, tier: 'common', palette: 'twintails', effect: 'Cosmetic only' },
  { key: 'rainbowaura', name: 'Rainbow Aura', icon: '🌈', odds: 500, tier: 'rare', palette: 'rainbowaura', effect: 'Prismatic aura and colour shift' },
  { key: 'crystalwings', name: 'Crystal Wings', icon: '💎', odds: 1000, tier: 'rare', palette: 'crystalwings', effect: 'Wings cut from crystal' },
  { key: 'shadowborn', name: 'Shadowborn', icon: '🌑', odds: 2000, tier: 'rare', palette: 'shadowborn', effect: 'Shadow coat and night buffs' },
  { key: 'prismatic', name: 'Prismatic', icon: '🔺', odds: 5000, tier: 'rare', palette: 'prismatic', effect: 'Every colour at once' },
  { key: 'hollowborn', name: 'Hollowborn', icon: '🌌', odds: 10000, tier: 'secret', palette: 'hollowborn', effect: 'Exclusive title, black-purple aura, hidden dialogue, secret evolution' },
  /* Radioactive Rock Candy mutations: one per mutation tier the family spec
     names, so a candy hatch can grow horns, shards, a shell or a halo. */
  { key: 'crystalhorns', name: 'Crystal Horns', icon: '🪨', odds: 140, tier: 'common', palette: 'crystalhorns', effect: 'Extra crystal horns' },
  { key: 'floatingcrystal', name: 'Floating Crystal Fragments', icon: '💠', odds: 1200, tier: 'rare', palette: 'floatingcrystal', effect: 'Crystal fragments orbit the puffle' },
  { key: 'geodeshell', name: 'Living Geode Shell', icon: '💎', odds: 6000, tier: 'epic', palette: 'geodeshell', effect: 'A living geode shell' },
  { key: 'glowyeyes', name: 'Glowing Eyes', icon: '👁️', odds: 200, tier: 'common', palette: 'glowyeyes', effect: 'Reactor-lit eyes' },
  { key: 'crystaltail', name: 'Crystal Tail', icon: '🪄', odds: 280, tier: 'common', palette: 'crystaltail', effect: 'A tail of grown crystal' },
  { key: 'doublespikes', name: 'Double Crystal Spikes', icon: '🔻', odds: 420, tier: 'common', palette: 'doublespikes', effect: 'A second row of crystal spikes' },
  { key: 'energycore', name: 'Energy Core Visible', icon: '🔆', odds: 1800, tier: 'rare', palette: 'energycore', effect: 'Its reactor core shows through' },
  { key: 'dualreactor', name: 'Dual Reactor Hearts', icon: '💗', odds: 4200, tier: 'epic', palette: 'dualreactor', effect: 'Two reactor hearts beat in time' },
  { key: 'crystalcrown', name: 'Crystal Crown', icon: '👑', odds: 7000, tier: 'epic', palette: 'crystalcrown', effect: 'A crown of candy crystal' },
  { key: 'cosmiccore', name: 'Cosmic Reactor Core', icon: '🌠', odds: 12000, tier: 'mythic', palette: 'cosmiccore', effect: 'A star core spins inside' },
  { key: 'nuclearhalo', name: 'Nuclear Halo', icon: '☢️', odds: 20000, tier: 'mythic', palette: 'nuclearhalo', effect: 'A reactor halo and a stronger mutation roll' },
  { key: 'constellations', name: 'Living Crystal Constellations', icon: '✨', odds: 30000, tier: 'mythic', palette: 'constellations', effect: 'Crystal stars orbit in living constellations' },
];

const HATCH_BIOME_EGGS = [
  { key: 'forest', name: 'Forest Egg', icon: '🌲', location: 'Greenleaf Woods', contains: ['Nature', 'Treant', 'Floral'] },
  { key: 'moon', name: 'Moon Egg', icon: '🌙', location: 'Moonlit Grove', contains: ['Lunar', 'Eclipse', 'Dream'] },
  { key: 'storm', name: 'Storm Egg', icon: '⛈️', location: 'Tempest Peaks', contains: ['Wind', 'Lightning', 'Tempest'] },
  { key: 'frost', name: 'Frost Egg', icon: '❄️', location: 'Crystal Tundra', contains: ['Ice', 'Snow', 'Crystal'] },
  { key: 'hollow', name: 'Hollow Egg', icon: '👻', location: 'The Hollow Core', contains: ['Every rarity', 'Boosted mythic odds'] },
];

const HATCH_ASCENSION_TIERS = [
  { tier: 1, name: 'Ascended I', icon: '🌟', crystals: 1 },
  { tier: 2, name: 'Ascended II', icon: '🌟', crystals: 3 },
  { tier: 3, name: 'Ascended III', icon: '🌟', crystals: 6 },
  { tier: 4, name: 'Eternal Sprite', icon: '♾️', crystals: 12 },
  { tier: 5, name: 'Hollow Legend', icon: '👻', crystals: 24 },
];

const HATCH_ASCENSION_REQUIREMENTS = [
  'Level 100 sprite', 'Ascension Crystal', 'Ascension quest complete',
];

const HATCH_ASCENSION_REWARDS = [
  'Permanent stat boost', 'Unique wings', 'Ascended title', 'New skill branch',
];

const HATCH_FUSION_RECIPES = [
  { parts: ['nature', 'lunar', 'storm'], egg: 'Celestial Grove Egg', icon: '🌌' },
  { parts: ['frost', 'crystal', 'lunar'], egg: 'Aurora Egg', icon: '🌠' },
  { parts: ['ember', 'storm', 'solar'], egg: 'Phoenix Tempest Egg', icon: '🔥' },
];

const HATCH_FUSION_OUTCOMES = ['Hybrid sprite', 'Mythic sprite', 'Secret evolution'];

const HATCH_ENDGAME_CHASES = [
  { label: 'Mythic + Prismatic', odds: '~1 in 500,000' },
  { label: 'Mythic + Hollowborn', odds: '~1 in 1,000,000' },
  { label: 'Secret + Hollowborn', odds: 'Server legend' },
];

/* ------------------------------------------------------------------ *
 * Accessors — every one clamps, so a missing row answers with a band.
 * ------------------------------------------------------------------ */

function hatchBandFor(key) {
  const value = String(key || '').toLowerCase();
  return HATCH_EGG_BANDS.find((band) => band.key === value || band.rarity === value) || HATCH_EGG_BANDS[0];
}

function hatchBandChance(key) {
  return hatchBandFor(key).chance;
}

function hatchPityFor(key) {
  return HATCH_PITY_RULES.find((rule) => rule.key === key) || null;
}

/* The pity rules the codex prints, as a counted guarantee. `eggs` is how many
   eggs have been opened without that band or better since the last one; the
   roll is guaranteed on the threshold egg and the count can never go negative. */
function hatchPityProgress(key, eggs = 0) {
  const rule = hatchPityFor(key);
  if (!rule) return null;
  const spent = Math.max(0, Math.floor(Number(eggs) || 0));
  const remaining = Math.max(0, rule.eggs - spent);
  return {
    key: rule.key,
    name: rule.name,
    eggs: rule.eggs,
    spent,
    remaining,
    ready: remaining === 0,
  };
}

/* The saved counter for each rule: band eggs opened since that band or better.
   An older save has no counters, so every band starts from zero; a hand-edited
   value is clamped to its own threshold, because the counter resets on the egg
   the rule guarantees and can never legitimately pass it. */
function hatchPityClean(raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const out = {};
  HATCH_PITY_RULES.forEach((rule) => {
    out[rule.key] = Math.min(rule.eggs, Math.max(0, Math.floor(Number(source[rule.key]) || 0)));
  });
  return out;
}

/* A band's rung on the shipped ladder. A band the ladder does not name is no
   hit at all, so it can never clear a counter it only stands beside. */
function hatchPityRank(key) {
  const order = typeof RARITY_TIER_ORDER !== 'undefined' && Array.isArray(RARITY_TIER_ORDER) ? RARITY_TIER_ORDER : [];
  return order.indexOf(String(key || ''));
}

/* The highest band whose guarantee is due, or null. One guarantee is paid at a
   time: the highest due band is the one the next band egg is lifted to, and
   that egg clears every band at or below it on the way. */
function hatchPityDue(pity) {
  const counters = hatchPityClean(pity);
  let due = null;
  HATCH_PITY_RULES.forEach((rule) => {
    if (counters[rule.key] >= rule.eggs) due = rule.key;
  });
  return due;
}

/* The counters after one band egg. `bandKey` is the band the shell actually
   hatched at, so a hit clears that band and every band below it, while each
   band above it moves one egg closer to its own guarantee. */
function hatchPityAfter(pity, bandKey) {
  const counters = hatchPityClean(pity);
  const hit = hatchPityRank(bandKey);
  const next = {};
  HATCH_PITY_RULES.forEach((rule) => {
    const ruleRank = hatchPityRank(rule.key);
    const cleared = hit >= 0 && ruleRank >= 0 && hit >= ruleRank;
    next[rule.key] = cleared ? 0 : Math.min(rule.eggs, counters[rule.key] + 1);
  });
  return next;
}

/* The ranks a level-up crossed, each with the coins it pays. The range is
   half-open on the left so a sprite already at a rank is never paid twice for
   standing still, and the rank row itself is the payout. */
function hatchRankPayout(prevLevel, nextLevel) {
  const from = Math.max(0, Number(prevLevel) || 0);
  const to = Math.max(from, Number(nextLevel) || 0);
  return HATCH_RANKS
    .filter((rank) => Number(rank.min) > from && Number(rank.min) <= to)
    .map((rank) => ({ rank, coins: Math.max(0, Number(rank.coins) || 0) }));
}

/* The tier a stage belongs to. The egg is its own tier; every other stage is
   named by exactly one row above, so this is a lookup, not a level comparison. */
function hatchGrowthStageForStage(stage) {
  const key = String(stage || '');
  if (!key || key === 'egg') return HATCH_GROWTH_STAGES[0];
  return HATCH_GROWTH_STAGES.find((row) => row.stages.includes(key)) || HATCH_GROWTH_STAGES[0];
}

/* A level reads the one ladder too: the level picks the stage, the stage picks
   the tier. Pass the sprite's own stage when there is one, so an egg that has
   not levelled yet still reads as the Egg tier. */
function hatchGrowthStageFor(level, stage = null) {
  const value = Math.max(0, Number(level) || 0);
  if (stage) return hatchGrowthStageForStage(stage);
  if (value <= 0) return HATCH_GROWTH_STAGES[0];
  return hatchGrowthStageForStage(typeof stageForLevel === 'function' ? stageForLevel(value) : 'baby');
}

/* The levels a tier prints are the levels of the stages it names. */
function hatchGrowthStageLevels(step) {
  const keys = step && Array.isArray(step.stages) ? step.stages : [];
  const levels = keys
    .map((key) => Number(typeof STAGE_LEVEL !== 'undefined' ? STAGE_LEVEL[key] : 0) || 0)
    .filter((value) => value > 0);
  return levels.length
    ? { min: Math.min(...levels), max: Math.max(...levels) }
    : { min: 0, max: 0 };
}

/* "Baby → Child" for the stages a tier covers. */
function hatchGrowthStageSpan(step) {
  const keys = step && Array.isArray(step.stages) ? step.stages : [];
  if (!keys.length) return 'Hatch';
  const label = (key) => (typeof STAGE_LABELS !== 'undefined' && STAGE_LABELS[key]) || key;
  return keys.length === 1 ? label(keys[0]) : `${label(keys[0])} → ${label(keys[keys.length - 1])}`;
}

function hatchRankFor(level) {
  const value = Math.max(0, Number(level) || 0);
  let found = HATCH_RANKS[0];
  HATCH_RANKS.forEach((rank) => { if (value >= rank.min) found = rank; });
  return found;
}

function hatchMutationFor(key) {
  const value = String(key || '').toLowerCase();
  return HATCH_MUTATIONS.find((mutation) => mutation.key === value) || null;
}

function hatchMutationChance(key) {
  const mutation = hatchMutationFor(key);
  return mutation ? 1 / mutation.odds : 0;
}

/* A single roll over the whole mutation table: the rarest hit wins, so a
   Hollowborn does not also roll Golden. `rand` is injectable for tests. */
function rollHatchMutation(rand = Math.random, bonus = 0) {
  const scale = Math.max(0.0001, 1 + Number(bonus) || 1);
  let hit = null;
  HATCH_MUTATIONS.forEach((mutation) => {
    if (rand() < (1 / mutation.odds) * scale) {
      if (!hit || mutation.odds > hit.odds) hit = mutation;
    }
  });
  return hit;
}

function hatchAscensionFor(count) {
  const value = Math.max(0, Math.floor(Number(count) || 0));
  let found = null;
  HATCH_ASCENSION_TIERS.forEach((tier) => { if (value >= tier.crystals) found = tier; });
  return found;
}

function hatchEvolutionFor(key) {
  const value = String(key || '').toLowerCase();
  return HATCH_EVOLUTION_PATHS.find((path) => path.key === value) || HATCH_EVOLUTION_PATHS[0];
}

function hatchFusionFor(parts = []) {
  const wanted = (Array.isArray(parts) ? parts : []).map((part) => String(part).toLowerCase()).sort();
  return HATCH_FUSION_RECIPES.find((recipe) => recipe.parts.slice().sort().join('|') === wanted.join('|')) || null;
}

/* Every native family table in one list. The Puffle table came first, but the
   Muffle and Ruffle tables use the same row shape and the same rarity keys, so
   anything that reads "the breeds" (the atlas, the band codex) has to read all
   three or silently drop two species. Tables load after this file, so the
   lookups stay dynamic. */
function spriteFamilyRows() {
  const tables = [
    typeof SPRITE_PUFFLE_FAMILY !== 'undefined' ? SPRITE_PUFFLE_FAMILY : [],
    typeof SPRITE_MUFFLE_FAMILY !== 'undefined' ? SPRITE_MUFFLE_FAMILY : [],
    typeof SPRITE_RUFFLE_FAMILY !== 'undefined' ? SPRITE_RUFFLE_FAMILY : [],
  ];
  const seen = new Set();
  return tables.flat().filter((row) => {
    if (!row || !row.key || seen.has(row.key)) return false;
    seen.add(row.key);
    return true;
  });
}

/* Every native family table, duplicates included. The roster above deliberately
   keeps the first row for a repeated key; the contract has to see the repeated
   key itself to report it. */
function spriteFamilyRawRows() {
  return [
    typeof SPRITE_PUFFLE_FAMILY !== 'undefined' ? SPRITE_PUFFLE_FAMILY : [],
    typeof SPRITE_MUFFLE_FAMILY !== 'undefined' ? SPRITE_MUFFLE_FAMILY : [],
    typeof SPRITE_RUFFLE_FAMILY !== 'undefined' ? SPRITE_RUFFLE_FAMILY : [],
  ].flat().filter((row) => row && row.key);
}

/* One contract for every native breed, shared by the roster and the Hatch Codex.
   A breed is content the moment a row exists, so the row has to prove its key,
   name and gene are unique and that a species family claims it. A key may be
   claimed by more than one family on purpose (a season roster and the island
   family can both name it), but one family must not list the same key twice. */
function breedContractReport(rows) {
  const list = Array.isArray(rows) ? rows : spriteFamilyRawRows();
  const seenKeys = new Map();
  const seenNames = new Map();
  const seenGenes = new Map();
  const duplicateKeys = [];
  const duplicateNames = [];
  const duplicateGenes = [];
  const problems = [];
  list.forEach((row) => {
    if (!row || !row.key) {
      problems.push('a breed row has no key');
      return;
    }
    if (seenKeys.has(row.key)) {
      duplicateKeys.push(`${seenKeys.get(row.key)}/${row.key}`);
      problems.push(`${row.key} is defined twice`);
    } else {
      seenKeys.set(row.key, row.key);
    }
    if (!row.name) problems.push(`${row.key} has no name`);
    else if (seenNames.has(row.name)) {
      duplicateNames.push(`${seenNames.get(row.name)}/${row.key}`);
      problems.push(`${row.key} repeats the name ${row.name}`);
    } else {
      seenNames.set(row.name, row.key);
    }
    const geneName = row.gene && row.gene.name;
    if (!geneName) problems.push(`${row.key} has no gene`);
    else if (seenGenes.has(geneName)) {
      duplicateGenes.push(`${seenGenes.get(geneName)}/${row.key}`);
      problems.push(`${row.key} repeats the gene ${geneName}`);
    } else {
      seenGenes.set(geneName, row.key);
    }
  });
  const families = typeof SPECIES_FAMILY_GROUPS !== 'undefined' && Array.isArray(SPECIES_FAMILY_GROUPS)
    ? SPECIES_FAMILY_GROUPS : [];
  const membership = new Map();
  const membershipDuplicates = [];
  families.forEach((family) => {
    const seen = new Set();
    (family.species || []).forEach((key) => {
      if (seen.has(key)) {
        membershipDuplicates.push(`${family.id}/${key}`);
        problems.push(`${family.id} lists ${key} twice`);
      }
      seen.add(key);
      membership.set(key, (membership.get(key) || 0) + 1);
    });
  });
  const unclaimed = [...seenKeys.keys()].filter((key) => !membership.has(key));
  unclaimed.forEach((key) => problems.push(`${key} is in no species family`));
  return {
    ok: problems.length === 0,
    rows: list.length,
    bands: new Set(list.map((row) => row && (row.eggRarity || row.rarity)).filter(Boolean)).size,
    families: families.length,
    names: seenNames.size,
    genes: seenGenes.size,
    duplicateKeys,
    duplicateNames,
    duplicateGenes,
    membershipDuplicates,
    unclaimed,
    problems,
  };
}

/* One canonical A–Z index for every native breed. The atlas and the wiki both
   render this list, so a new Puffle, Muffle or Ruffle reaches both indexes in
   the same order or neither does. Compare by code unit rather than
   localeCompare: generated artifacts have to be byte-identical everywhere. */
function spriteBreedIndexRows() {
  return spriteFamilyRows().slice().sort((a, b) => {
    const an = String(a.name || a.key || '');
    const bn = String(b.name || b.key || '');
    if (an < bn) return -1;
    if (an > bn) return 1;
    return String(a.key || '') < String(b.key || '') ? -1 : String(a.key || '') > String(b.key || '') ? 1 : 0;
  });
}

function spriteBreedTierKey(row) {
  return (row && (row.eggRarity || row.rarity)) || '';
}

/* The breeds a band actually rolls: the shipped rows whose hatch band is the
   band's rarity. Fallback is the band's own rarity so the codex still reads. */
function hatchBandBreeds(key) {
  const band = hatchBandFor(key);
  const rows = spriteFamilyRows();
  const breeds = rows.filter((row) => (row.eggRarity || row.rarity) === band.rarity);
  return breeds.length ? breeds : [];
}

/* The hatch roll, in the form the egg code wants: one MUTATIONS row. The
   named odds decide it; when none of them hit, the older palette mutations
   keep their share instead of the egg hatching plain every time. */
function pickHatchMutation(rand = Math.random) {
  const list = typeof MUTATIONS !== 'undefined' && Array.isArray(MUTATIONS) ? MUTATIONS : [];
  const hit = rollHatchMutation(rand);
  const named = hit ? list.find((row) => row.palette === hit.palette) : null;
  if (named) return named;
  const legacy = list.filter((row) => !HATCH_MUTATIONS.some((mutation) => mutation.palette === row.palette));
  if (!legacy.length) return list[0] || null;
  return legacy[Math.min(legacy.length - 1, Math.floor(rand() * legacy.length))];
}

window.HATCH_EGG_BANDS = HATCH_EGG_BANDS;
window.HATCH_PITY_RULES = HATCH_PITY_RULES;
window.HATCH_GROWTH_STAGES = HATCH_GROWTH_STAGES;
window.HATCH_EVOLUTION_PATHS = HATCH_EVOLUTION_PATHS;
window.HATCH_RANKS = HATCH_RANKS;
window.HATCH_MUTATIONS = HATCH_MUTATIONS;
window.HATCH_BIOME_EGGS = HATCH_BIOME_EGGS;
window.HATCH_ASCENSION_TIERS = HATCH_ASCENSION_TIERS;
window.HATCH_ASCENSION_REQUIREMENTS = HATCH_ASCENSION_REQUIREMENTS;
window.HATCH_ASCENSION_REWARDS = HATCH_ASCENSION_REWARDS;
window.HATCH_FUSION_RECIPES = HATCH_FUSION_RECIPES;
window.HATCH_FUSION_OUTCOMES = HATCH_FUSION_OUTCOMES;
window.HATCH_ENDGAME_CHASES = HATCH_ENDGAME_CHASES;
window.hatchBandFor = hatchBandFor;
window.hatchBandChance = hatchBandChance;
window.hatchPityFor = hatchPityFor;
window.hatchPityProgress = hatchPityProgress;
window.hatchPityClean = hatchPityClean;
window.hatchPityRank = hatchPityRank;
window.hatchPityDue = hatchPityDue;
window.hatchPityAfter = hatchPityAfter;
window.hatchRankPayout = hatchRankPayout;
window.hatchGrowthStageFor = hatchGrowthStageFor;
window.hatchGrowthStageForStage = hatchGrowthStageForStage;
window.hatchGrowthStageLevels = hatchGrowthStageLevels;
window.hatchGrowthStageSpan = hatchGrowthStageSpan;
window.hatchRankFor = hatchRankFor;
window.hatchMutationFor = hatchMutationFor;
window.hatchMutationChance = hatchMutationChance;
window.rollHatchMutation = rollHatchMutation;
window.pickHatchMutation = pickHatchMutation;
window.hatchAscensionFor = hatchAscensionFor;
window.hatchEvolutionFor = hatchEvolutionFor;
window.hatchFusionFor = hatchFusionFor;
window.hatchBandBreeds = hatchBandBreeds;
window.spriteFamilyRows = spriteFamilyRows;
window.spriteFamilyRawRows = spriteFamilyRawRows;
window.breedContractReport = breedContractReport;
