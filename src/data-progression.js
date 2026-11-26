/* Ultimate progression.

   Three ladders run side by side: the rarity ladder in data-rarity-colors.js,
   the 120 ability tiers and the 120 gear tiers here. The rarity ladder is the
   clock — a creature's own rank decides which ability tier and which gear tier
   it can reach — so everything below is derived from those two name lists plus
   one colour table, never hand-numbered twice.

   Rows are built once at load. Accessors clamp, so a rank past either end
   answers with the last rung instead of undefined. */

const PROGRESSION_TIER_COUNT = 125;

/* The brief's colour progression: ten bands of ten ranks, each with three
   colours and one glow. A rank inside a band cycles its three colours. */
const PROGRESSION_COLOR_BANDS = [
  { band: 1, label: 'Woodland', from: 1, to: 10, colors: ['#7BA05B', '#8B5E3C', '#A3C585'], glow: 'Soft Nature Glow' },
  { band: 2, label: 'Crystal', from: 11, to: 20, colors: ['#2563EB', '#60A5FA', '#E5E7EB'], glow: 'Magical Spark Aura' },
  { band: 3, label: 'Arcane', from: 21, to: 30, colors: ['#7E22CE', '#A855F7', '#D946EF'], glow: 'Arcane Energy' },
  { band: 4, label: 'Elemental', from: 31, to: 40, colors: ['#F97316', '#DC2626', '#FACC15'], glow: 'Elemental Flame Aura' },
  { band: 5, label: 'Divine', from: 41, to: 50, colors: ['#FFD700', '#D1D5DB', '#FFFFFF'], glow: 'Divine Halo' },
  { band: 6, label: 'Celestial', from: 51, to: 60, colors: ['#22D3EE', '#14B8A6', '#93C5FD'], glow: 'Celestial Light' },
  { band: 7, label: 'Reality', from: 61, to: 70, colors: ['#4C1D95', '#050505', '#312E81'], glow: 'Reality Distortion' },
  { band: 8, label: 'Creator', from: 71, to: 80, colors: ['#D1D5DB', '#FFD700', '#F8FAFC'], glow: 'Creator Aura' },
  { band: 9, label: 'Universal', from: 81, to: 90, colors: ['#FF0080', '#FFD700', '#7C3AED'], glow: 'Universal Energy' },
  { band: 10, label: 'Omniversal', from: 91, to: 120, colors: ['#FF0080', '#00FFFF', '#A855F7'], glow: 'Omniversal Presence' },
];

const ABILITY_TIER_NAMES = [
  'Basic', 'Simple', 'Novice', 'Minor', 'Common', 'Rookie', 'Apprentice', 'Trained', 'Skilled', 'Adept',
  'Veteran', 'Expert', 'Refined', 'Advanced', 'Superior', 'Elite', 'Exceptional', 'Masterwork', 'Heroic', 'Champion',
  'Enchanted', 'Arcane', 'Mystic', 'Sorcerous', 'Runic', 'Hexbound', 'Spiritbound', 'Spellwoven', 'Manaforged', 'Aetheric',
  'Flameborn', 'Frostborn', 'Stormborn', 'Earthshaker', 'Tidal', 'Windwalker', 'Verdant', 'Solar', 'Lunar', 'Eclipse',
  'Legendary', 'Mythic', 'Ancient', 'Forgotten', 'Relic', 'Sacred', 'Divine', 'Exalted', 'Ascended', 'Celestial',
  'Astral', 'Ethereal', 'Cosmic', 'Stellar', 'Nebular', 'Galactic', 'Universal', 'Dimensional', 'Infinite', 'Eternal',
  'Realityforged', 'Voidtouched', 'Paradox', 'Fatebound', 'Chronomancer', 'Temporal', 'Destinyforged', 'Singularity', 'Event Horizon', 'Reality Shaper',
  'Transcendent', 'Omniscient', 'Omnipresent', 'Omnipotent', 'Zenith', 'Apex', 'Infinityborn', 'Beyond', 'Supreme', 'Absolute',
  'Genesis', 'Revelation', 'Dominion', 'Worldshaper', 'Realmkeeper', 'Creator', 'Origin', 'First Flame', 'Prime Creation', 'Architect',
  'Multiversal', 'Hyperversal', 'Outerversal', 'Godforged', 'Titanborn', 'Elder God', 'First One', 'Primordial', 'Alpha', 'Omega',
  'Beyond Omega', 'Beyond Infinity', 'Beyond Reality', 'Beyond Time', 'Beyond Dimension', 'Beyond Creation', 'Beyond Destiny', 'Beyond Existence', 'Omniversal', 'Infinite Supreme',
  'Eternal Supreme', 'Cosmic Emperor', 'Void Emperor', 'Star Emperor', 'Reality Emperor', 'Multiverse Core', 'Universal Origin', 'Eternal Origin', 'Hollowborn Power', 'Hollowborn Origin',
  'Hollowborn Eternal', 'Hollowborn Infinite', 'Hollowborn Absolute', 'Hollowborn Beyond', 'The Hollowborn Origin',
];

const GEAR_TIER_NAMES = [
  'Worn', 'Crude', 'Basic', 'Standard', 'Common', 'Improved', 'Fine', 'Polished', 'Quality', 'Superior',
  'Refined', 'Rare', 'Exceptional', 'Elite', 'Mastercrafted', 'Heroic', 'Champion', 'Epic', 'Mythical', 'Legendary',
  'Ancient', 'Relic', 'Runic', 'Enchanted', 'Arcane', 'Sacred', 'Divine', 'Blessed', 'Exalted', 'Ascendant',
  'Solar', 'Lunar', 'Eclipse', 'Stormforged', 'Frostforged', 'Infernal', 'Verdant', 'Crystal', 'Draconic', 'Phoenix',
  'Titan', 'Celestial', 'Ethereal', 'Astral', 'Cosmic', 'Stellar', 'Nebular', 'Galactic', 'Universal', 'Infinite',
  'Eternal', 'Timeless', 'Chrono', 'Voidforged', 'Riftforged', 'Fateforged', 'Destinyforged', 'Realityforged', 'Worldforged', 'Realmforged',
  'Paradox', 'Singularity', 'Event Horizon', 'Transcendent', 'Apex', 'Zenith', 'Omniscient', 'Omnipotent', 'Omnipresent', 'Absolute',
  'Supreme', 'First Flame', 'Genesis', 'Revelation', 'Dominion', 'Creator', 'Primordial', 'First One', 'Elder God', 'Godforged',
  'Multiversal', 'Hyperversal', 'Outerversal', 'Infinite Supreme', 'Eternal Supreme', 'Reality Emperor', 'Cosmic Emperor', 'Void Emperor', 'Star Emperor', 'Celestial King',
  'Void King', 'Star King', 'Creation King', 'Origin King', 'Hollowborn', 'Hollowborn Relic', 'Hollowborn Artifact', 'Hollowborn Crown', 'Hollowborn Weapon', 'Hollowborn Ascendant',
  'Originforged', 'World Origin', 'Realm Origin', 'Divine Origin', 'Cosmic Origin', 'Infinite Origin', 'Eternal Origin', 'Universal Origin', 'Multiversal Origin', 'Omniversal Origin',
  'Living Artifact', 'Living Relic', 'Living Creation', "Creator's Legacy", "Architect's Relic", 'First Creation', 'True Creation', 'Prime Origin', 'Eternal Hollow', 'Hollowborn Origin',
  'Hollowborn Eternal', 'Hollowborn Infinite', 'Hollowborn Absolute', 'Hollowborn Beyond', 'The Hollowborn Origin',
];

const PROGRESSION_PREFIXES = [
  { key: 'shiny', name: 'Shiny', color: '#FDE68A', glow: 'Sparkle Sheen', mult: 1.05, odds: 0.05, note: 'A plain creature with a brighter coat.' },
  { key: 'golden', name: 'Golden', color: '#FFD700', glow: 'Gold Gleam', mult: 1.08, odds: 0.04, note: 'Gilded from ear to tail.' },
  { key: 'crystal', name: 'Crystal', color: '#A5F3FC', glow: 'Prism Light', mult: 1.1, odds: 0.03, note: 'Cut facets instead of fur.' },
  { key: 'radiant', name: 'Radiant', color: '#FFF7ED', glow: 'Radiant Halo', mult: 1.12, odds: 0.025, note: 'Light leaks out of it when it is happy.' },
  { key: 'blessed', name: 'Blessed', color: '#FEF3C7', glow: 'Soft Blessing', mult: 1.14, odds: 0.02, note: 'Something kind noticed it once.' },
  { key: 'corrupted', name: 'Corrupted', color: '#7F1D1D', glow: 'Bleeding Glow', mult: 1.16, odds: 0.02, note: 'It went somewhere and came back changed.' },
  { key: 'shadow', name: 'Shadow', color: '#1F2937', glow: 'Deep Shade', mult: 1.18, odds: 0.02, note: 'Its shadow arrives a moment first.' },
  { key: 'spectral', name: 'Spectral', color: '#C4B5FD', glow: 'Ghost Light', mult: 1.2, odds: 0.018, note: 'Half of it is somewhere else.' },
  { key: 'ancient', name: 'Ancient', color: '#B45309', glow: 'Old Rune Light', mult: 1.22, odds: 0.016, note: 'Older than the path it walks on.' },
  { key: 'runed', name: 'Runed', color: '#818CF8', glow: 'Runeglow', mult: 1.24, odds: 0.015, note: 'Covered in writing it did not ask for.' },
  { key: 'arcane', name: 'Arcane', color: '#A855F7', glow: 'Arcane Burn', mult: 1.26, odds: 0.014, note: 'Spellwork settled into the fluff.' },
  { key: 'prismatic', name: 'Prismatic', color: '#FF0080', glow: 'Rainbow Split', mult: 1.3, odds: 0.012, note: 'Every angle is a different colour.' },
  { key: 'celestial', name: 'Celestial', color: '#FFE066', glow: 'Star Halo', mult: 1.34, odds: 0.01, note: 'Blessed by a specific constellation.' },
  { key: 'divine', name: 'Divine', color: '#FFFFFF', glow: 'Divine Fire', mult: 1.38, odds: 0.008, note: 'Something is clearly keeping an eye on it.' },
  { key: 'void', name: 'Void', color: '#050505', glow: 'Void Pull', mult: 1.42, odds: 0.006, note: 'Light goes in and does not come out.' },
  { key: 'cosmic', name: 'Cosmic', color: '#7C3AED', glow: 'Galaxy Core', mult: 1.48, odds: 0.005, note: 'Carries its own sky.' },
  { key: 'infinite', name: 'Infinite', color: '#22D3EE', glow: 'Infinity Spiral', mult: 1.54, odds: 0.004, note: 'The tail does not seem to end.' },
  { key: 'eternal', name: 'Eternal', color: '#FACC15', glow: 'Eternal Light', mult: 1.6, odds: 0.003, note: 'Has always been here, as far as it is concerned.' },
  { key: 'ascended', name: 'Ascended', color: '#F8FAFC', glow: 'Ascension Aura', mult: 1.7, odds: 0.002, note: 'Left mortality behind somewhere.' },
  { key: 'hollowborn', name: 'Hollowborn', color: '#FFD700', glow: 'Living Aurora', mult: 1.9, odds: 0.0005, note: 'One of the first spirits, wearing a coat.' },
];

const PROGRESSION_ITEM_KINDS = [
  { key: 'dragon', name: 'Dragon', slot: 'creature' },
  { key: 'wolf', name: 'Wolf Companion', slot: 'creature' },
  { key: 'phoenix', name: 'Phoenix', slot: 'creature' },
  { key: 'greatsword', name: 'Greatsword', slot: 'weapon' },
  { key: 'staff', name: 'Staff', slot: 'weapon' },
  { key: 'blade', name: 'Blade', slot: 'weapon' },
  { key: 'wings', name: 'Wings', slot: 'armor' },
  { key: 'titanarmor', name: 'Titan Armor', slot: 'armor' },
  { key: 'crown', name: 'Crown', slot: 'head' },
  { key: 'relic', name: 'Relic', slot: 'trinket' },
  { key: 'artifact', name: 'Artifact', slot: 'trinket' },
  { key: 'orb', name: 'Orb', slot: 'focus' },
  { key: 'strike', name: 'Meteor Strike', slot: 'ability' },
];

function progressionBandFor(rank) {
  const value = Math.max(1, Math.min(PROGRESSION_TIER_COUNT, Math.round(Number(rank) || 1)));
  return PROGRESSION_COLOR_BANDS.find((band) => value >= band.from && value <= band.to)
    || PROGRESSION_COLOR_BANDS[PROGRESSION_COLOR_BANDS.length - 1];
}

function buildProgressionLadder(names, kind) {
  return names.map((name, index) => {
    const rank = index + 1;
    const band = progressionBandFor(rank);
    const color = band.colors[index % band.colors.length];
    const power = kind === 'ability'
      ? Math.round((1 + rank * 0.045) * 1000) / 1000
      : Math.round((1 + rank * 0.06) * 1000) / 1000;
    return {
      rank,
      key: `${kind}_${index + 1}`,
      name,
      kind,
      band: band.band,
      bandLabel: band.label,
      colors: band.colors.slice(),
      color,
      glow: band.glow,
      power,
      cost: kind === 'gear' ? Math.round(120 * Math.pow(1.062, index)) : Math.round(40 * Math.pow(1.05, index)),
      unlockRank: rank,
      tierLabel: `${name} ${kind === 'ability' ? 'tier' : 'gear tier'}`,
    };
  });
}

const ABILITY_TIER_LADDER = buildProgressionLadder(ABILITY_TIER_NAMES, 'ability');
const GEAR_TIER_LADDER = buildProgressionLadder(GEAR_TIER_NAMES, 'gear');

const ABILITY_TIER_BY_RANK = Object.fromEntries(ABILITY_TIER_LADDER.map((row) => [row.rank, row]));
const GEAR_TIER_BY_RANK = Object.fromEntries(GEAR_TIER_LADDER.map((row) => [row.rank, row]));

function clampTierRank(rank) {
  const value = Math.round(Number(rank) || 1);
  return Math.max(1, Math.min(PROGRESSION_TIER_COUNT, value));
}

function abilityTierAt(rank) {
  return ABILITY_TIER_BY_RANK[clampTierRank(rank)] || ABILITY_TIER_LADDER[0];
}

function gearTierAt(rank) {
  return GEAR_TIER_BY_RANK[clampTierRank(rank)] || GEAR_TIER_LADDER[0];
}

/* ---------------- gear items ----------------
   One wearable per rung, built from the ladder row it belongs to. The row's
   power is the only input to the stats, so an item cannot outgrow the name it
   prints, and a rung taken off the ladder takes its item with it. */

const GEAR_ITEM_SLOTS = ['weapon', 'armor', 'head', 'trinket', 'focus'];
const GEAR_ITEM_KINDS = PROGRESSION_ITEM_KINDS.filter((kind) => GEAR_ITEM_SLOTS.includes(kind.slot));
const GEAR_KIND_ICONS = {
  greatsword: '\u2694\uFE0F', staff: '\u{1FA84}', blade: '\u{1F5E1}\uFE0F', wings: '\u{1FABD}',
  titanarmor: '\u{1F6E1}\uFE0F', crown: '\u{1F451}', relic: '\u{1F3FA}', artifact: '\u{1F9FF}', orb: '\u{1F52E}',
};
/* Ladder power runs 1.06 to 8.5, which straight into a fight would multiply a
   top-rarity creature's attack eightfold. The weight turns that into a bounded
   bonus — about +22% at the top rung, +0.2% at the first — so gear is felt next
   to a personality rather than replacing it. */
const GEAR_POWER_WEIGHT = 0.03;

function gearKeyForRank(rank) {
  return `gear_${clampTierRank(rank)}`;
}

function gearStatsFor(rank) {
  const row = gearTierAt(rank);
  const bonus = Math.max(0, (Number(row.power) || 1) - 1) * GEAR_POWER_WEIGHT;
  return { atk: 1 + bonus, mag: 1 + bonus, def: 1 + bonus * 0.8, spd: 1 + bonus * 0.5 };
}

function gearItemForRank(rank) {
  const clean = clampTierRank(rank);
  const row = gearTierAt(clean);
  const kind = GEAR_ITEM_KINDS[(clean - 1) % GEAR_ITEM_KINDS.length] || GEAR_ITEM_KINDS[0];
  return {
    key: gearKeyForRank(clean),
    rank: clean,
    rung: row.rank,
    name: row.name,
    title: `${row.name} ${kind.name}`,
    slot: kind.slot,
    icon: GEAR_KIND_ICONS[kind.key] || '\u{1F3BD}',
    power: row.power,
    cost: row.cost,
    stats: gearStatsFor(clean),
  };
}

const GEAR_ITEMS = Object.fromEntries(GEAR_TIER_LADDER.map((row) => [gearKeyForRank(row.rank), gearItemForRank(row.rank)]));

/* The creature's own rarity decides which rung can drop: a bath on a Common pet
   cannot pull endgame gear, and a top-rarity pet is not handed tier-1 scraps. */
function gearRungForRarity(rarityKey) {
  const tier = typeof gearTierForRarity === 'function' ? gearTierForRarity(rarityKey) : null;
  return tier ? tier.rank : 1;
}

function gearDropFor(sprite, roll = Math.random()) {
  if (!sprite || !GEAR_ITEM_KINDS.length) return null;
  const rarityKey = typeof rarityTierWithBoost === 'function'
    ? rarityTierWithBoost(sprite.element, sprite.rarityBoost)
    : 'common';
  /* A drop lands on the pet's own rung, or one below on a dull roll: the ladder
     is walked, so a lucky find can never jump past the creature's own tier. */
  const rung = Math.max(1, gearRungForRarity(rarityKey) - (roll < 0.75 ? 0 : 1));
  return gearItemForRank(rung);
}

function gearEquipMods(sprite) {
  const item = sprite && sprite.gear ? GEAR_ITEMS[sprite.gear] : null;
  if (!item) return null;
  return { atk: item.stats.atk, mag: item.stats.mag, def: item.stats.def, spd: item.stats.spd };
}

/* The rarity ladder is the clock. A tier's position on it (not its raw rank,
   which has gaps) decides the matching ability and gear tier. */
function progressionIndexForRarity(rarityKey) {
  const ladder = typeof RARITY_TIER_ORDER !== 'undefined' && Array.isArray(RARITY_TIER_ORDER) ? RARITY_TIER_ORDER : [];
  const index = ladder.indexOf(rarityKey);
  if (index < 0) return 1;
  if (ladder.length <= 1) return 1;
  return clampTierRank(1 + Math.round((index / (ladder.length - 1)) * (PROGRESSION_TIER_COUNT - 1)));
}

function abilityTierForRarity(rarityKey) {
  return abilityTierAt(progressionIndexForRarity(rarityKey));
}

function gearTierForRarity(rarityKey) {
  return gearTierAt(progressionIndexForRarity(rarityKey));
}

function progressionPrefix(prefixKey) {
  const needle = String(prefixKey || '').toLowerCase();
  return PROGRESSION_PREFIXES.find((prefix) => prefix.key === needle || prefix.name.toLowerCase() === needle) || null;
}

function progressionPrefixForRarity(rarityKey) {
  const index = progressionIndexForRarity(rarityKey);
  const step = (PROGRESSION_TIER_COUNT - PROGRESSION_PREFIXES.length) / PROGRESSION_PREFIXES.length;
  const slot = Math.max(0, Math.min(PROGRESSION_PREFIXES.length - 1, Math.floor((index - 1) / step)));
  return PROGRESSION_PREFIXES[slot];
}

function progressionItemKind(kindKey) {
  const needle = String(kindKey || '').toLowerCase();
  return PROGRESSION_ITEM_KINDS.find((kind) => kind.key === needle || kind.name.toLowerCase() === needle) || null;
}

/* The single naming rule behind the example items: prefix, tier, noun. */
function progressionItemName(options) {
  const opts = options || {};
  const prefix = opts.prefix ? progressionPrefix(opts.prefix) : null;
  const kind = opts.kind ? progressionItemKind(opts.kind) : null;
  let tier = null;
  if (opts.tierName) tier = { name: String(opts.tierName) };
  else if (Number.isFinite(Number(opts.abilityRank))) tier = abilityTierAt(opts.abilityRank);
  else if (Number.isFinite(Number(opts.gearRank))) tier = gearTierAt(opts.gearRank);
  else if (opts.rarity) tier = abilityTierForRarity(opts.rarity);
  const words = [prefix && prefix.name, tier && tier.name, (kind && kind.name) || opts.noun]
    .filter((word) => word && String(word).trim());
  return words.join(' ');
}

window.PROGRESSION_TIER_COUNT = PROGRESSION_TIER_COUNT;
window.PROGRESSION_COLOR_BANDS = PROGRESSION_COLOR_BANDS;
window.ABILITY_TIER_LADDER = ABILITY_TIER_LADDER;
window.GEAR_TIER_LADDER = GEAR_TIER_LADDER;
window.PROGRESSION_PREFIXES = PROGRESSION_PREFIXES;
window.PROGRESSION_ITEM_KINDS = PROGRESSION_ITEM_KINDS;
window.abilityTierAt = abilityTierAt;
window.gearTierAt = gearTierAt;
window.abilityTierForRarity = abilityTierForRarity;
window.gearTierForRarity = gearTierForRarity;
window.progressionIndexForRarity = progressionIndexForRarity;
window.progressionPrefixForRarity = progressionPrefixForRarity;
window.progressionItemName = progressionItemName;
window.GEAR_ITEMS = GEAR_ITEMS;
window.GEAR_ITEM_SLOTS = GEAR_ITEM_SLOTS;
window.gearKeyForRank = gearKeyForRank;
window.gearItemForRank = gearItemForRank;
window.gearStatsFor = gearStatsFor;
window.gearDropFor = gearDropFor;
window.gearEquipMods = gearEquipMods;
window.gearRungForRarity = gearRungForRarity;
