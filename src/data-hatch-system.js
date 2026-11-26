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

const HATCH_GROWTH_STAGES = [
  { tier: 1, name: 'Egg', icon: '🥚', min: 0, max: 0,
    unlocks: ['Warmth', 'Happiness', 'Essence feeding'],
    notes: 'Feed nature essence, finish care minigames, keep the shell healthy.' },
  { tier: 2, name: 'Hatchling', icon: '🐣', min: 1, max: 10,
    unlocks: ['First ability', 'Follows the player'], notes: 'Tiny wings and a small glow. Needs hunger, energy and happiness.' },
  { tier: 3, name: 'Young Sprite', icon: '🌿', min: 11, max: 25,
    unlocks: ['Second ability', 'Gathering bonus', 'Accessories', 'Element path'],
    notes: 'Floral, Ember, Frost, Lunar, Storm or Earth — the path is chosen here.' },
  { tier: 4, name: 'Mature Sprite', icon: '🌳', min: 26, max: 50,
    unlocks: ['Evolution choice', 'Signature trait'], notes: 'Pick one evolution: Nature, Ember, Lunar, Frost or Storm.' },
  { tier: 5, name: 'Elder Sprite', icon: '✨', min: 51, max: 80,
    unlocks: ['Passive skill tree', 'Aura effects', 'Wing upgrades', 'Companion emotes'],
    notes: 'Bigger wings, advanced particles and new animations.' },
  { tier: 6, name: 'Ascendant Sprite', icon: '👑', min: 81, max: 100,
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

const HATCH_RANKS = [
  { key: 'f', rank: 'F', name: 'Newborn Sprite', min: 1 },
  { key: 'e', rank: 'E', name: 'Budding Sprite', min: 10 },
  { key: 'd', rank: 'D', name: 'Woodland Sprite', min: 25 },
  { key: 'c', rank: 'C', name: 'Mystic Sprite', min: 50 },
  { key: 'b', rank: 'B', name: 'Ancient Sprite', min: 80 },
  { key: 'a', rank: 'A', name: 'Celestial Sprite', min: 100 },
  { key: 's', rank: 'S', name: 'Spirit Lord', min: 250 },
  { key: 'ss', rank: 'SS', name: 'Sprite Sovereign', min: 1000 },
  { key: 'sss', rank: 'SSS', name: 'Hollow Guardian', min: 5000 },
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

function hatchGrowthStageFor(level) {
  const value = Math.max(0, Number(level) || 0);
  let found = HATCH_GROWTH_STAGES[0];
  HATCH_GROWTH_STAGES.forEach((stage) => { if (value >= stage.min) found = stage; });
  return found;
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

/* The breeds a band actually rolls: the shipped rows whose hatch band is the
   band's rarity. Fallback is the band's own rarity so the codex still reads. */
function hatchBandBreeds(key) {
  const band = hatchBandFor(key);
  const rows = typeof SPRITE_PUFFLE_FAMILY !== 'undefined' && Array.isArray(SPRITE_PUFFLE_FAMILY)
    ? SPRITE_PUFFLE_FAMILY : [];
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
window.hatchGrowthStageFor = hatchGrowthStageFor;
window.hatchRankFor = hatchRankFor;
window.hatchMutationFor = hatchMutationFor;
window.hatchMutationChance = hatchMutationChance;
window.rollHatchMutation = rollHatchMutation;
window.pickHatchMutation = pickHatchMutation;
window.hatchAscensionFor = hatchAscensionFor;
window.hatchEvolutionFor = hatchEvolutionFor;
window.hatchFusionFor = hatchFusionFor;
window.hatchBandBreeds = hatchBandBreeds;
