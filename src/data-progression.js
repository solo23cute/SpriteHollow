/* Ultimate progression.

   Three ladders run side by side: the rarity ladder in data-rarity-colors.js,
   the ability tiers and the gear tiers here. The rarity ladder is the clock — a
   creature's position on it picks one ability tier and one gear tier — so the
   rows below are built from two name lists, never hand-numbered twice.

   Rows are built once at load. Accessors clamp, so a rank past either end
   answers with the last rung instead of undefined. */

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

/* One length for both ladders: the audit fails if the lists disagree, and the
   save's gear keys are bounded by the same number. */
const PROGRESSION_TIER_COUNT = ABILITY_TIER_NAMES.length;

/* The rung's only number: every ability or gear effect derives from it, so a
   row cannot outgrow the name it prints. */
function buildProgressionLadder(names, step) {
  return names.map((name, index) => ({
    rank: index + 1,
    name,
    power: Math.round((1 + (index + 1) * step) * 1000) / 1000,
  }));
}

const ABILITY_TIER_LADDER = buildProgressionLadder(ABILITY_TIER_NAMES, 0.045);
const GEAR_TIER_LADDER = buildProgressionLadder(GEAR_TIER_NAMES, 0.06);

/* Ranks are 1-based and the ladders are dense, so the clamp is all an accessor
   needs: one array index, no rank-to-row table beside the ladder. */
function clampTierRank(rank) {
  const value = Math.round(Number(rank) || 1);
  return Math.max(1, Math.min(PROGRESSION_TIER_COUNT, value));
}

function abilityTierAt(rank) {
  return ABILITY_TIER_LADDER[clampTierRank(rank) - 1];
}

function gearTierAt(rank) {
  return GEAR_TIER_LADDER[clampTierRank(rank) - 1];
}

/* ---------------- gear items ----------------
   One wearable per rung, built from the ladder row it belongs to. A rung taken
   off the ladder takes its item with it. */

const GEAR_KINDS = [
  { name: 'Greatsword', icon: '\u2694\uFE0F' },
  { name: 'Staff', icon: '\u{1FA84}' },
  { name: 'Blade', icon: '\u{1F5E1}\uFE0F' },
  { name: 'Wings', icon: '\u{1FABD}' },
  { name: 'Titan Armor', icon: '\u{1F6E1}\uFE0F' },
  { name: 'Crown', icon: '\u{1F451}' },
  { name: 'Relic', icon: '\u{1F3FA}' },
  { name: 'Artifact', icon: '\u{1F9FF}' },
  { name: 'Orb', icon: '\u{1F52E}' },
];
/* Ladder power runs 1.06 to 8.5, which straight into a fight would multiply a
   top-rarity creature's attack eightfold. The weight turns that into a bounded
   bonus — about +22% at the top rung, +0.2% at the first — so gear is felt next
   to a personality rather than replacing it. */
const GEAR_POWER_WEIGHT = 0.03;

function gearStatsFor(row) {
  const bonus = Math.max(0, (Number(row.power) || 1) - 1) * GEAR_POWER_WEIGHT;
  return { atk: 1 + bonus, mag: 1 + bonus, def: 1 + bonus * 0.8, spd: 1 + bonus * 0.5 };
}

function gearItemForRank(rank) {
  const clean = clampTierRank(rank);
  const row = gearTierAt(clean);
  const kind = GEAR_KINDS[(clean - 1) % GEAR_KINDS.length];
  return {
    key: `gear_${clean}`,
    rank: clean,
    rung: row.rank,
    name: row.name,
    title: `${row.name} ${kind.name}`,
    icon: kind.icon,
    stats: gearStatsFor(row),
  };
}

const GEAR_ITEMS = Object.fromEntries(GEAR_TIER_LADDER.map((row) => {
  const item = gearItemForRank(row.rank);
  return [item.key, item];
}));

/* The rarity ladder is the clock. A tier's position on it (not its raw rank,
   which has gaps) decides the matching ability and gear tier. */
function progressionIndexForRarity(rarityKey) {
  const ladder = typeof RARITY_TIER_ORDER !== 'undefined' && Array.isArray(RARITY_TIER_ORDER) ? RARITY_TIER_ORDER : [];
  const index = ladder.indexOf(rarityKey);
  if (index < 0 || ladder.length <= 1) return 1;
  /* index/length is a closed 0..1 ratio, so the result already sits inside the
     ladder; only an unknown rarity needed the guard above. */
  return 1 + Math.round((index / (ladder.length - 1)) * (PROGRESSION_TIER_COUNT - 1));
}

function gearTierForRarity(rarityKey) {
  return gearTierAt(progressionIndexForRarity(rarityKey));
}

/* A drop lands on the pet's own rung, or one below on a dull roll: the ladder
   is walked, so a lucky find can never jump past the creature's own tier. */
function gearDropFor(sprite, roll = Math.random()) {
  if (!sprite) return null;
  const rarityKey = typeof spriteRarityKey === 'function' ? spriteRarityKey(sprite) : 'common';
  const rung = Math.max(1, gearTierForRarity(rarityKey).rank - (roll < 0.75 ? 0 : 1));
  return gearItemForRank(rung);
}

function gearEquipMods(sprite) {
  const item = sprite && sprite.gear ? GEAR_ITEMS[sprite.gear] : null;
  return item ? { ...item.stats } : null;
}

/* ---------------- climbing the gear ladder ----------------
   A drop lands on the creature's own rung, so without a way up the ladder a
   common pet would collect rung #1 forever (state.gear caps a stack at 99).
   Three copies of a rung combine into one of the next, one rung at a time: the
   sink is the ladder itself, and no roll can jump a creature past its rarity,
   only its spare pieces can. */
const GEAR_UPGRADE_COPIES = 3;

function gearUpgradeFor(key, owned = 0) {
  const item = GEAR_ITEMS[key];
  if (!item) return null;
  const have = Math.max(0, Math.floor(Number(owned) || 0));
  const copies = Math.min(have, GEAR_UPGRADE_COPIES);
  const top = item.rank >= PROGRESSION_TIER_COUNT;
  return {
    ok: !top && copies >= GEAR_UPGRADE_COPIES,
    reason: top ? 'top' : (copies >= GEAR_UPGRADE_COPIES ? null : 'copies'),
    from: item,
    to: top ? item : gearItemForRank(item.rank + 1),
    copies,
    need: GEAR_UPGRADE_COPIES,
  };
}

/* Where a creature sits on the one ladder, and what the rung above it would
   name. The card prints this, so a rung is a position a player can read rather
   than two tier names buried in the ability panel. */
function progressionRungFor(sprite) {
  const rarity = typeof spriteRarityKey === 'function' && sprite ? spriteRarityKey(sprite) : 'common';
  const rank = progressionIndexForRarity(rarity);
  const ability = abilityTierAt(rank);
  const gear = gearTierAt(rank);
  const top = rank >= PROGRESSION_TIER_COUNT;
  return {
    rarity,
    rank,
    ability: ability.name,
    gear: gear.name,
    power: gear.power,
    top,
    next: top ? null : {
      rank: rank + 1,
      ability: abilityTierAt(rank + 1).name,
      gear: gearTierAt(rank + 1).name,
    },
  };
}

window.PROGRESSION_TIER_COUNT = PROGRESSION_TIER_COUNT;
window.ABILITY_TIER_LADDER = ABILITY_TIER_LADDER;
window.GEAR_TIER_LADDER = GEAR_TIER_LADDER;
window.abilityTierAt = abilityTierAt;
window.gearTierAt = gearTierAt;
window.gearTierForRarity = gearTierForRarity;
window.progressionIndexForRarity = progressionIndexForRarity;
window.GEAR_ITEMS = GEAR_ITEMS;
window.gearDropFor = gearDropFor;
window.gearEquipMods = gearEquipMods;
window.GEAR_UPGRADE_COPIES = GEAR_UPGRADE_COPIES;
window.gearUpgradeFor = gearUpgradeFor;
window.progressionRungFor = progressionRungFor;
