/* The 1,000-tier ladder.

   Ascension (src/data-ascension.js) answers "how old and how rare is this
   creature right now", in six coarse ages. The ladder is the canon those six
   sit inside: ten precise ages × ten rarities = tiers 1-100, nine ascension
   bands of 100, and tier 1000, which only one creature in a save may hold.

   Coarse (Ascension)          Precise (ladder)
   Sparkling                   Sparkling
   Sprout                      Sprout
   Adolescent                  Budding, Youngling
   Mature                      Adolescent, Teen
   Elder                       Mature, Veteran
   Ancient                     Elder, Ancient

   Everything here is pure data and pure functions: no save slice, no derived
   values written down. A tier is a number computed from facts the save already
   keeps (born, element, bond, ascension path). */

const TIER_TOTAL = 1000;
const TIER_DAY_MS = 86400000;

const TIER_AGES = [
  { index: 1, key: 'sparkling', name: 'Sparkling', icon: '✨', cap: 8, mult: 0, blurb: 'New light, still deciding what to be.' },
  { index: 2, key: 'sprout', name: 'Sprout', icon: '🌱', cap: 31, mult: 0.1, blurb: 'Curious, clumsy, and growing faster than the garden.' },
  { index: 3, key: 'budding', name: 'Budding', icon: '🪴', cap: 61, mult: 0.2, blurb: 'The first real shape, still soft at the edges.' },
  { index: 4, key: 'youngling', name: 'Youngling', icon: '🐣', cap: 91, mult: 0.3, blurb: 'Everything is a game and every game is a lesson.' },
  { index: 5, key: 'adolescent', name: 'Adolescent', icon: '🌿', cap: 151, mult: 0.4, blurb: 'All edges and opinions, with the first real magic in it.' },
  { index: 6, key: 'teen', name: 'Teen', icon: '🌾', cap: 183, mult: 0.5, blurb: 'Long legs, longer silences, sudden certainty.' },
  { index: 7, key: 'mature', name: 'Mature', icon: '🌳', cap: 271, mult: 0.6, blurb: 'Settled into its shape, and stronger for it.' },
  { index: 8, key: 'veteran', name: 'Veteran', icon: '🎖️', cap: 366, mult: 0.75, blurb: 'Has been through a season and come out with opinions.' },
  { index: 9, key: 'elder', name: 'Elder', icon: '🍂', cap: 730, mult: 0.9, blurb: 'Patient, storied, and quietly the most dangerous thing in the room.' },
  { index: 10, key: 'ancient', name: 'Ancient', icon: '🗿', cap: null, mult: 1, blurb: 'Older than most roads. The Hollow bends a little around it.' },
];
const TIER_AGE_KEYS = TIER_AGES.map((age) => age.key);
const TIER_AGES_BY_KEY = TIER_AGES.reduce((map, age) => { map[age.key] = age; return map; }, {});

const TIER_RARITIES = [
  { index: 1, key: 'common', name: 'Common', icon: '◇', mult: 1, accent: '#b9c6d4', effect: 'Small glow', passives: 1, actives: 0, ultimates: 0 },
  { index: 2, key: 'uncommon', name: 'Uncommon', icon: '◆', mult: 1.2, accent: '#46c46e', effect: 'Coloured aura', passives: 1, actives: 1, ultimates: 0 },
  { index: 3, key: 'rare', name: 'Rare', icon: '💎', mult: 1.5, accent: '#4c8dff', effect: 'Particle effects', passives: 1, actives: 2, ultimates: 0 },
  { index: 4, key: 'epic', name: 'Epic', icon: '👑', mult: 2, accent: '#a46bff', effect: 'Wing trails', passives: 2, actives: 3, ultimates: 0 },
  { index: 5, key: 'legendary', name: 'Legendary', icon: '⭐', mult: 3, accent: '#ffc94d', effect: 'Golden effects', passives: 3, actives: 2, ultimates: 1 },
  { index: 6, key: 'mythic', name: 'Mythic', icon: '✨', mult: 5, accent: '#ff6fa8', effect: 'Floating runes', passives: 4, actives: 2, ultimates: 2 },
  { index: 7, key: 'celestial', name: 'Celestial', icon: '🌌', mult: 8, accent: '#8be9ff', effect: 'Constellation aura', passives: 5, actives: 2, ultimates: 3 },
  { index: 8, key: 'divine', name: 'Divine', icon: '🪽', mult: 12, accent: '#ffe6a3', effect: 'Reality distortions', passives: 6, actives: 2, ultimates: 4 },
  { index: 9, key: 'primordial', name: 'Primordial', icon: '🌋', mult: 20, accent: '#ff9060', effect: 'Creation symbols', passives: 7, actives: 2, ultimates: 5 },
  { index: 10, key: 'eternal', name: 'Eternal', icon: '♾️', mult: 35, accent: '#c0a6ff', effect: 'Time manipulation effects', passives: 8, actives: 2, ultimates: 6 },
];
const TIER_RARITY_KEYS = TIER_RARITIES.map((rarity) => rarity.key);
const TIER_RARITIES_BY_KEY = TIER_RARITIES.reduce((map, rarity) => { map[rarity.key] = rarity; return map; }, {});

/* Ten ranges plus the single seat, each with its own titles and endgame.
   `grades` is how many steps each title holds: classes step 10 at a time,
   ascended titles 20 at a time. Beyond is one grade short of a full hundred,
   because tier 1000 belongs to The First Hollow alone. */
const TIER_BANDS = [
  {
    key: 'mortal', from: 1, to: 100, name: 'Mortal Evolution', icon: '🌱', accent: '#7ee787',
    blurb: 'Ten ages × ten rarities. Every creature that is born is born somewhere in here.',
    visuals: ['Small glow', 'Coloured aura', 'Particle effects', 'Wing trails', 'Golden effects', 'Floating runes', 'Constellation aura', 'Reality distortions', 'Creation symbols', 'Time manipulation'],
    endgame: 'Story, Adventure and Open World',
  },
  {
    key: 'hollow', from: 101, to: 200, name: 'Hollow Ascension', icon: '🛡️', accent: '#ffd166',
    blurb: 'The Hollow itself starts handing out rank. Ten classes, each with ten ranks.',
    titles: ['Guardian', 'Sentinel', 'Warden', 'Champion', 'Knight', 'Lord', 'Overlord', 'Sovereign', 'Emperor', 'Hollow King'], grades: 10,
    visuals: ['Gold rank sigils', 'Banner trails', 'Shield glints', 'Hollow crown'],
    endgame: 'Guild Wars, Kingdom Builder, PvP Arena',
  },
  {
    key: 'void', from: 201, to: 300, name: 'Void Ascension', icon: '🕳️', accent: '#7d6cff',
    blurb: 'Reality corruption. The ladder starts taking things away and giving back power.',
    titles: ['Voidborn', 'Abyssal', 'Void Lord', 'Reality Breaker', 'Abyss Sovereign'], grades: 20,
    abilities: ['Void Pulse', 'Dark Horizon', 'Abyss Rift', 'Endless Hunger', 'Reality Collapse'],
    visuals: ['Black lightning', 'Floating void fragments', 'Broken reality', 'Dark stars'],
    endgame: 'Void Wars, Dimension Raids, World Bosses',
  },
  {
    key: 'dream', from: 301, to: 400, name: 'Dream Ascension', icon: '🌙', accent: '#b69cff',
    blurb: 'The Dream Realm, where the road only exists while someone is asleep.',
    titles: ['Dreamwalker', 'Dream Lord', 'Lucid Monarch', 'Nightmare Weaver', 'Dream King'], grades: 20,
    abilities: ['Dream Mist', 'Sleep Song', 'Lucid Shift', 'Nightmare Prison', 'Dreamstorm'],
    visuals: ['Moon particles', 'Aurora wings', 'Floating clouds', 'Dream butterflies'],
    endgame: 'Dream Trials, Legendary Hunts, Ascension Towers',
  },
  {
    key: 'creator', from: 401, to: 500, name: 'Creator Ascension', icon: '🌀', accent: '#ff9ec7',
    blurb: 'Making things is no longer a metaphor. The ladder becomes a workshop.',
    titles: ['Creator', 'Genesis Lord', 'World Shaper', 'Life Weaver', 'Creation Monarch'], grades: 20,
    abilities: ['Create Life', 'Generate Species', 'Genesis Nova', 'Divine Forge', 'Creation Pulse'],
    visuals: ['Galaxy particles', 'Creation symbols', 'Living constellations', 'Energy rings'],
    endgame: 'Creator Trials, Creature Breeding, Kingdom Builder',
  },
  {
    key: 'cosmic', from: 501, to: 600, name: 'Cosmic Ascension', icon: '🌌', accent: '#8be9ff',
    blurb: 'Scale stops being a limit and starts being a hobby.',
    titles: ['Star Keeper', 'Galaxy Lord', 'Nebula King', 'Solar Emperor', 'Cosmic Sovereign'], grades: 20,
    abilities: ['Supernova', 'Solar Flare', 'Galaxy Rift', 'Gravity Break', 'Starfall'],
    visuals: ['Orbiting planets', 'Black holes', 'Living stars', 'Constellation trails'],
    endgame: 'Dimension Raids, Origin Events, Multiverse Conquests',
  },
  {
    key: 'multiverse', from: 601, to: 700, name: 'Multiverse Ascension', icon: '🌀', accent: '#ff6fa8',
    blurb: 'Every version of the creature is standing here at once, and all of them are annoyed.',
    titles: ['Timeline Walker', 'Dimension King', 'Reality Hopper', 'Infinite Traveler', 'Multiverse Monarch'], grades: 20,
    abilities: ['Timeline Split', 'Quantum Shift', 'Parallel Self', 'Reality Merge', 'Infinite Echo'],
    visuals: ['Multiple versions of self', 'Dimensional portals', 'Timeline shards', 'Mirror realities'],
    endgame: 'Multiverse Conquests, Architect Battles, Tournament Mode',
  },
  {
    key: 'origin', from: 701, to: 800, name: 'Origin Ascension', icon: '🔥', accent: '#ffc46b',
    blurb: 'The first fire, still burning, with opinions about how it should be used.',
    titles: ['Origin Keeper', 'First Guardian', 'Ancient Flame', 'World Seed', 'Origin Lord'], grades: 20,
    abilities: ['Origin Pulse', 'Ancient Authority', 'Genesis Fire', 'World Seed', 'First Light'],
    visuals: ['Ancient runes', 'Primordial energy', 'Creation echoes', 'Origin flames'],
    endgame: 'Origin Events, First Hollow Questline, Beyond Challenges',
  },
  {
    key: 'architect', from: 801, to: 900, name: 'Architect Ascension', icon: '📐', accent: '#9fe8d0',
    blurb: 'Not a creature in a world. A creature that keeps accidentally making them.',
    titles: ['World Builder', 'Realm Maker', 'Dimension Architect', 'Universe Sculptor', 'Architect Supreme'], grades: 20,
    abilities: ['Dimension Forge', 'Realm Construction', 'World Design', 'Universe Rewrite', 'Infinite Blueprint'],
    visuals: ['Floating worlds', 'Reality structures', 'Living symbols', 'Architect glyphs'],
    endgame: 'Architect Battles, Creator Challenges, Beyond Challenges',
  },
  {
    key: 'beyond', from: 901, to: 999, name: 'Beyond Ascension', icon: '♾️', accent: '#e0c0ff',
    blurb: 'Ninety-nine steps past the last title anyone agreed on.',
    titles: ['Infinite One', 'Timeless Monarch', 'Absolute Hollow', 'Eternal Ascendant', 'Beyond Reality'], grades: 20,
    abilities: ['Rewrite Fate', 'Absolute Will', 'Infinite Evolution', 'Eternal Command', 'Reality Author'],
    visuals: ['Living concepts', 'Time storms', 'Reality waves', 'Infinite aura'],
    endgame: 'Beyond Challenges, Ascension Trials, World Events',
  },
  {
    key: 'firsthollow', from: 1000, to: 1000, name: 'The First Hollow', icon: '🪐', accent: '#ffd166', unique: true,
    blurb: 'One tier. One seat. Whoever is standing in it is the Hollow.',
    titles: ['The First Hollow'], grades: 1,
    abilities: ['Absolute Genesis', 'Reality Author', 'Infinite Evolution', 'Origin Pulse', 'Hollow Command', 'Eternal Memory', 'World Creation', 'Species Genesis'],
    visuals: ['Every element active', 'All rarity effects combined', 'Infinite wings', 'Galaxy body', 'Constellation aura', 'Reality distortion', 'Origin flames', 'Creation rings', 'Living universe effects'],
    endgame: 'The First Hollow Campaign',
  },
];
const TIER_BANDS_BY_KEY = TIER_BANDS.reduce((map, band) => { map[band.key] = band; return map; }, {});

const TIER_BIOMES = ['Hollow Forest', 'Crystal Desert', 'Dream Marsh', 'Void Wasteland', 'Celestial Peaks', 'Shadow Realm',
  'Ancient Jungle', 'Clockwork Kingdom', 'Aether Ocean', 'Lost Citadel', 'Origin Nexus', 'Multiverse Rift',
  'Creator Sanctum', 'Eternal Frontier'];

const TIER_MODES = ['Story Mode', 'Adventure Mode', 'Open World Mode', 'Raid Mode', 'Dungeon Mode', 'Guild Wars',
  'PvP Arena', 'Kingdom Builder', 'Creature Breeding', 'Tournament Mode', 'Creator Trials', 'Ascension Trials',
  'First Hollow Questline'];

const TIER_QUEST_TYPES = ['Story Quests', 'World Quests', 'Legend Quests', 'Guild Quests', 'Daily Quests',
  'Weekly Quests', 'Creator Quests', 'Ascension Quests', 'Relic Hunts', 'World Events'];

const TIER_ENDGAME = ['World Bosses', 'Guild Kingdoms', 'Legendary Hunts', 'Ascension Towers', 'Dimension Raids',
  'Void Wars', 'Dream Trials', 'Creator Challenges', 'Multiverse Conquests', 'Origin Events', 'Architect Battles',
  'Beyond Challenges', 'The First Hollow Campaign'];

const TIER_LORE_ERAS = [
  { key: 'origin', name: 'Origin Story', icon: '🔥', text: 'Before the first name there was a fire with nobody tending it. It learned to keep itself going, and the keeping became the Hollow.' },
  { key: 'ancient', name: 'Ancient History', icon: '🏛️', text: 'The first kingdoms were built on the eleven landing fields of the Farwild, each one around a door that only opened for someone leaving.' },
  { key: 'mythology', name: 'Mythology', icon: '🌙', text: 'Every culture tells the same story differently: something enormous was kind to a small creature once, and the small creature never stopped telling people.' },
  { key: 'civilizations', name: 'Civilizations', icon: '🪶', text: 'The Hushkeepers kept recipes instead of laws. The Ashwalkers kept winters. The Night Market kept nothing and still knows everything.' },
  { key: 'kingdoms', name: 'Kingdoms', icon: '🏰', text: 'Nine kingdoms, one for each ascended band, and a tenth that is only ever referred to as "the seat".' },
  { key: 'wars', name: 'Legendary Wars', icon: '⚔️', text: 'The Hollow has fought twice. The first war was against emptiness. The second was against a very good argument, and the Hollow only just won.' },
  { key: 'creator', name: 'The Creator Era', icon: '🌀', text: 'When creatures learned to make creatures, the ladder grew its first ascended rung. The Creator Ascension remembers being surprised.' },
  { key: 'void', name: 'The Void Collapse', icon: '🕳️', text: 'A hundred tiers fell out of the world in one afternoon. They came back upside down, and the Voidband has been slightly wrong ever since.' },
  { key: 'dream', name: 'The Dream Age', icon: '💤', text: 'For one season nobody in the Hollow could tell whether they were awake, so everyone agreed to be polite about it.' },
  { key: 'ascension', name: 'The Ascension Epoch', icon: '✨', text: 'The age the game is in now: the ladder is open, the bands are charted, and every small creature can see how far up it goes.' },
  { key: 'firsthollow', name: 'The Rise of The First Hollow', icon: '🪐', text: 'It is not a rumour. Somebody is standing in tier 1000, and the ladder has started behaving like it has a landlord.' },
];

/* Ability scaling is a property of rarity, so the ladder and the creature card
   read the same numbers. Ascended tiers add the four ascended ability groups. */
function tierAbilityGrants(rarityKey) {
  const rarity = TIER_RARITIES_BY_KEY[rarityKey] || TIER_RARITIES_BY_KEY.common;
  return {
    passives: rarity.passives,
    actives: rarity.actives,
    ultimates: rarity.ultimates,
    ancient: rarity.index >= 9 ? 2 : rarity.index >= 8 ? 1 : 0,
    domain: rarity.index >= 9 ? 1 : 0,
    world: rarity.index >= 10 ? 1 : 0,
    kingdom: rarity.index >= 10 ? 1 : 0,
    raid: rarity.index >= 7 ? 1 : 0,
  };
}

const TIER_ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];

function tierRoman(n) {
  const value = Math.max(1, Math.min(20, Math.floor(Number(n) || 1)));
  return TIER_ROMAN[value];
}

function tierAgeForDays(days) {
  const age = Math.max(0, Number(days) || 0);
  for (let i = 0; i < TIER_AGES.length; i += 1) {
    const row = TIER_AGES[i];
    if (row.cap === null || age < row.cap) return row;
  }
  return TIER_AGES[TIER_AGES.length - 1];
}

function tierAgeForBorn(born, now) {
  const start = Number(born) || 0;
  if (start <= 0) return TIER_AGES[0];
  return tierAgeForDays(Math.max(0, (Number(now) || Date.now()) - start) / TIER_DAY_MS);
}

/* The Hollow's own rarity ladder is finer than the ten ladder rarities, so each
   named tier maps onto the slot it belongs to. The rank label always keeps the
   creature's own rarity name, so a Secret line reads "Secret Ancient" and not
   the name of the slot it borrowed. */
const TIER_GAME_RARITY_SLOTS = {
  common: 'common', uncommon: 'uncommon', rare: 'rare', epic: 'epic',
  legendary: 'legendary', mythic: 'mythic',
  ultra: 'celestial', secret: 'celestial',
  celestial: 'divine', divine: 'primordial',
  eternal: 'eternal', ultra_secret: 'eternal',
};

function tierGameRarityKeyFor(sprite) {
  if (!sprite) return '';
  if (typeof spriteRarityKey === 'function') {
    const key = spriteRarityKey(sprite);
    if (key) return String(key);
  }
  const row = typeof spriteRarity === 'function' ? spriteRarity(sprite) : null;
  return row && row.key ? String(row.key) : '';
}

function tierGameRarityNameFor(sprite) {
  const row = typeof spriteRarity === 'function' && sprite ? spriteRarity(sprite) : null;
  return row && row.name ? String(row.name) : '';
}

function tierSlotForKey(key) {
  if (TIER_GAME_RARITY_SLOTS[key]) return TIER_GAME_RARITY_SLOTS[key];
  const order = typeof RARITY_TIER_ORDER !== 'undefined' && Array.isArray(RARITY_TIER_ORDER) ? RARITY_TIER_ORDER : null;
  if (order && order.length > 1) {
    const at = order.indexOf(key);
    if (at >= 0) {
      const slot = Math.min(TIER_RARITY_KEYS.length - 1,
        Math.floor((at / (order.length - 1)) * TIER_RARITY_KEYS.length));
      return TIER_RARITY_KEYS[slot];
    }
  }
  return '';
}

function tierBaseNumber(ageKey, rarityKey) {
  const age = TIER_AGES_BY_KEY[ageKey];
  const rarity = TIER_RARITIES_BY_KEY[rarityKey];
  if (!age || !rarity) return 0;
  return (age.index - 1) * 10 + rarity.index;
}

function tierBandFor(tier) {
  const value = Math.max(1, Math.min(TIER_TOTAL, Math.floor(Number(tier) || 1)));
  for (let i = 0; i < TIER_BANDS.length; i += 1) {
    const band = TIER_BANDS[i];
    if (value >= band.from && value <= band.to) return band;
  }
  return TIER_BANDS[0];
}

/* Resolve any number 1-1000 into its band, title and grade. The mortal band
   reads its own age and rarity instead of a title + grade. */
function tierRank(tier, displayName) {
  const value = Math.max(1, Math.min(TIER_TOTAL, Math.floor(Number(tier) || 1)));
  const band = tierBandFor(value);
  if (band.key === 'firsthollow') {
    return { tier: value, band, title: 'The First Hollow', grade: 1, gradeLabel: '', label: 'The First Hollow', unique: true };
  }
  if (band.key === 'mortal') {
    const offset = value - 1;
    const age = TIER_AGES[Math.floor(offset / 10)];
    const rarity = TIER_RARITIES[offset % 10];
    const name = displayName ? String(displayName) : rarity.name;
    return {
      tier: value, band, title: `${name} ${age.name}`, grade: 0, gradeLabel: '',
      label: `${name} ${age.name}`, age, rarity, rarityName: name,
    };
  }
  const offset = value - band.from;
  const titleIndex = Math.min(band.titles.length - 1, Math.floor(offset / band.grades));
  const grade = (offset % band.grades) + 1;
  const title = band.titles[titleIndex];
  return {
    tier: value, band, title, grade, gradeLabel: tierRoman(grade),
    label: `${title} ${tierRoman(grade)}`,
  };
}

/* Which band a secret ascension path enters, and how deep into it a creature
   stands. Bond is the only depth fact the save already keeps (0-100), so it
   maps cleanly onto the 20 grades of an ascended title. */
const TIER_PATH_BANDS = { void: 'void', dream: 'dream', creator: 'creator', first: 'firsthollow' };

function tierForSprite(sprite, now, pathKey) {
  if (!sprite) return null;
  const age = tierAgeForBorn(sprite.born, now);
  /* Cindralith is authored into the Origin band rather than derived from an
     egg line. The flag is tiny but it is what makes the vigil's reward the
     creature on the card, not a stand-in at some other tier. */
  if (sprite.cindralith) return { tier: 745, rank: tierRank(745), age, cindralith: true };
  const path = pathKey || null;
  if (path === 'first') {
    return { tier: TIER_TOTAL, rank: tierRank(TIER_TOTAL), age };
  }
  if (path && TIER_PATH_BANDS[path] && TIER_PATH_BANDS[path] !== 'firsthollow') {
    const band = TIER_BANDS_BY_KEY[TIER_PATH_BANDS[path]];
    const bond = Math.max(0, Math.min(100, Math.floor(Number(sprite.bond) || 0)));
    const grade = 1 + Math.min(19, Math.floor(bond / 5));
    const tier = band.from + grade - 1;
    return { tier, rank: tierRank(tier), age };
  }
  const rarityKey = tierRarityKeyForSprite(sprite);
  const tier = tierBaseNumber(age.key, rarityKey);
  const rarityName = tierGameRarityNameFor(sprite) || (TIER_RARITIES_BY_KEY[rarityKey] || {}).name || '';
  return { tier, rank: tierRank(tier, rarityName), age };
}

/* A sprite's line rarity, expressed on the ladder's ten-rarity scale. */
function tierRarityKeyForSprite(sprite) {
  const slot = tierSlotForKey(tierGameRarityKeyFor(sprite));
  if (slot) return slot;
  /* Standalone pages may only have a star count; older callers still work. */
  const stars = typeof spriteRarity === 'function' && sprite ? Number((spriteRarity(sprite) || {}).stars) || 1 : 1;
  return TIER_RARITY_KEYS[Math.max(0, Math.min(TIER_RARITY_KEYS.length - 1, stars - 1))];
}

/* Seventeen stats. Base values are deterministic per creature; multipliers are
   the ladder's own age and rarity tables. */
const TIER_STAT_KEYS = ['health', 'mana', 'attack', 'magic', 'defense', 'resistance', 'speed', 'agility',
  'luck', 'charm', 'wisdom', 'intelligence', 'prestige', 'friendship', 'soul', 'ascension', 'influence'];
const TIER_STAT_META = {
  health: { label: 'Health', icon: '❤️' }, mana: { label: 'Mana', icon: '🔷' }, attack: { label: 'Attack', icon: '⚔️' },
  magic: { label: 'Magic', icon: '🔮' }, defense: { label: 'Defense', icon: '🛡️' }, resistance: { label: 'Resistance', icon: '🧿' },
  speed: { label: 'Speed', icon: '💨' }, agility: { label: 'Agility', icon: '🌀' }, luck: { label: 'Luck', icon: '🍀' },
  charm: { label: 'Charm', icon: '💫' }, wisdom: { label: 'Wisdom', icon: '📜' }, intelligence: { label: 'Intelligence', icon: '🧠' },
  prestige: { label: 'Prestige', icon: '🏅' }, friendship: { label: 'Friendship', icon: '🤝' }, soul: { label: 'Soul Power', icon: '🔥' },
  ascension: { label: 'Ascension Power', icon: '✨' }, influence: { label: 'World Influence', icon: '🌍' },
};
const TIER_STAT_RANGE = {
  health: [80, 120], mana: [50, 90], attack: [34, 66], magic: [44, 82], defense: [38, 72], resistance: [34, 70],
  speed: [26, 58], agility: [24, 56], luck: [16, 44], charm: [20, 50], wisdom: [34, 70], intelligence: [32, 66],
  prestige: [10, 30], friendship: [30, 60], soul: [40, 80], ascension: [8, 26], influence: [6, 22],
};

function tierHash(text) {
  let h = 2166136261;
  const s = String(text);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function tierRng(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function tierBaseStats(seed) {
  const rng = tierRng(tierHash(`tier|${seed}`));
  const out = {};
  TIER_STAT_KEYS.forEach((key) => {
    const range = TIER_STAT_RANGE[key];
    out[key] = Math.round(range[0] + (range[1] - range[0]) * rng());
  });
  return out;
}

function tierStats(baseOrSeed, ageKey, rarityKey) {
  const age = TIER_AGES_BY_KEY[ageKey] || TIER_AGES[0];
  const rarity = TIER_RARITIES_BY_KEY[rarityKey] || TIER_RARITIES[0];
  const base = baseOrSeed && typeof baseOrSeed === 'object' ? baseOrSeed : tierBaseStats(baseOrSeed);
  const mult = rarity.mult * (1 + age.mult);
  const values = {};
  const rows = TIER_STAT_KEYS.map((key) => {
    const value = Math.max(1, Math.round((Number(base[key]) || 1) * mult));
    values[key] = value;
    return { key, label: TIER_STAT_META[key].label, icon: TIER_STAT_META[key].icon, value };
  });
  return { mult, rows, values };
}

/* Exactly one save may hold tier 1000. Returns the sprite id already in the
   seat, or null. */
function tierFirstHollowHolder(paths) {
  const map = paths && typeof paths === 'object' ? paths : {};
  const keys = Object.keys(map);
  for (let i = 0; i < keys.length; i += 1) if (map[keys[i]] === 'first') return keys[i];
  return null;
}

/* ---------------- the generated creature ---------------- */

const TIER_CREATURE = {
  id: 'cindralith',
  name: 'Cindralith',
  nickname: 'The Last Lantern of the Origin',
  species: 'Ashborn Sovereign',
  gender: 'She / it — a voice that arrives before the body',
  tier: 745,
  age: 'ancient',
  rarity: 'eternal',
  elements: ['fire', 'arcane'],
  personality: ['Noble', 'Protective', 'Strategist'],
  habitat: 'The Origin Nexus, where the first fire is kept in a lantern that has no wick.',
  affinity: 'Fire that remembers being the only light in the room.',
  temperament: 'Formal, patient, and absolutely unwilling to let a small creature be cold.',
  food: 'Solar Curry',
  season: 'Summer',
  moon: 'The Ember Moon — the first full moon after the longest day',
  origin: 'Cindralith is what is left of the first fire after it was given a name. When the Origin Nexus was built around the lantern, the flame inside learned the shape of the builders, then the shape of their children, and then a shape of its own that could walk. It has been the lantern’s keeper ever since, on the theory that the flame should not be left alone in a room for another age.',
  appearance: {
    height: '3.1 m at the shoulder, and taller when the wings are open',
    weight: '1,900 lb of ash and heat, most of it optional',
    body: 'A long-legged phoenix built like a cathedral — vaulted ribs, narrow hips, a chest full of light',
    eyes: 'Two banked coals behind a lattice of gold; they brighten when it is listening',
    aura: 'A low red-gold pressure that makes nearby shadows point the wrong way',
    coat: 'Ash-feather over living ember, layered like roof tiles',
    wings: 'Four — two feathered, two made of slow flame that leaves an afterimage',
    tail: 'A plume that splits into nine ribbons, each one a different recorded fire',
    horns: 'A single curved horn of cooled magma, worn smooth by two centuries of children holding it',
    markings: 'Origin runes in a spiral from chest to tail-tip; they rearrange when it is thinking',
    glow: 'Warm enough to read by, bright enough to be seen from the next sector',
    particles: 'Embers that drift upward and become brief, tiny constellations',
    idle: 'It exhales, and the air in front of it briefly shows a place that burned down and grew back.',
    extras: ['Origin flames', 'Ancient runes', 'Primordial energy', 'Creation echoes', 'Living constellations'],
  },
  visuals: {
    rarity: 'Time manipulation effects',
    band: 'Ancient runes, primordial energy, creation echoes and origin flames',
    combat: ['Nine-Ribbon Flare', 'Lantern Bloom', 'Ash Reversal'],
    idleFx: 'Embers rise, pause, and rewind into the lantern.',
  },
  baseStats: {
    health: 18600, mana: 15200, attack: 11400, magic: 19800, defense: 13900, resistance: 16100,
    speed: 11200, agility: 10600, luck: 9800, charm: 14100, wisdom: 20400, intelligence: 17300,
    prestige: 16200, friendship: 18800, soul: 21100, ascension: 19400, influence: 22600,
  },
  passives: [
    { name: 'Lantern Law', blurb: 'Nothing in Cindralith’s domain may freeze. Cold damage is converted into warmth for the nearest ally.' },
    { name: 'Ash Memory', blurb: 'Every fire it has ever seen is recorded. It can reproduce any of them once, exactly, including the ones it regrets.' },
    { name: 'First Light', blurb: 'At the start of a raid, all allies gain a shield equal to Cindralith’s Wisdom.' },
    { name: 'Origin Authority', blurb: 'Origin-band abilities cost 30% less and cannot be reflected.' },
    { name: 'Warm Hands', blurb: 'Small creatures in the party cannot be one-shot. They survive at 1 HP once per battle.' },
    { name: 'Nine Ribbons', blurb: 'For each ribbon still burning, Cindralith’s Magic and Resistance rise by 4%.' },
    { name: 'Unbroken Keeper', blurb: 'If it would be removed from the field, it returns at the start of the next round with half Health.' },
    { name: 'Hollow Hospitality', blurb: 'Enemies that surrender are healed and released. This has never once been a mistake.' },
  ],
  abilities: [
    { kind: 'Active', name: 'Ember Verdict', blurb: 'A line of fire that judges rather than burns — damage scales with the target’s own Attack.' },
    { kind: 'Active', name: 'Lantern Bloom', blurb: 'Opens the lantern. Every ally is healed; every enemy is marked with a ribbon of light.' },
    { kind: 'Active', name: 'Ash Reversal', blurb: 'Rewinds the last three seconds of the field, undoing one enemy action and keeping its own.' },
    { kind: 'Active', name: 'Nine-Ribbon Flare', blurb: 'Spends the ribbons: nine strikes, one per recorded fire, each in a different element.' },
    { kind: 'Ancient', name: 'The First Fire, Remembered', blurb: 'Calls up the original flame. For three rounds, all fire damage in the raid is doubled and cannot be resisted.' },
    { kind: 'Domain', name: 'Nexus of the Hearth', blurb: 'Claims the battlefield as the Origin Nexus: allies regenerate, enemies lose their immunities, and the ground is warm.' },
    { kind: 'World', name: 'Let There Be Warmth', blurb: 'A world effect. For the rest of the raid, every creature — including enemies — takes 20% less cold damage.' },
    { kind: 'Kingdom', name: 'Hearthkeeper’s Banner', blurb: 'Kingdom buff. All guild creatures gain +15% Friendship gain and +10% raid rewards while Cindralith is seated.' },
    { kind: 'Raid', name: 'Lanternfall', blurb: 'Raid ability. Marks a world boss and opens a safe hearth for the raid: allies may retreat to it once without losing loot.' },
  ],
  ultimates: [
    { name: 'Genesis Fire', blurb: 'Rebuilds the battlefield from its first morning. Fallen allies return at 50% Health; the boss keeps its damage.' },
    { name: 'Origin Pulse', blurb: 'A pulse of the first fire. Ignores defense, resistance and every immunity the target has ever claimed.' },
    { name: 'World Seed', blurb: 'Plants a seed of the Origin. Three rounds later it blooms into a terrain that heals allies and burns nothing.' },
    { name: 'Eternal Memory', blurb: 'For one round, every creature on the field remembers every hit it has ever taken. Damage is dealt once, to the correct target, no matter where it is standing.' },
    { name: 'Reality Author', blurb: 'Rewrites one rule of the encounter for three rounds — chosen from a short list that does not include "the boss wins".' },
    { name: 'Last Lantern', blurb: 'If the raid would wipe, it does not. Cindralith takes the damage instead, survives at 1 HP, and the lantern goes out until the next dawn.' },
  ],
  evolution: [
    { name: 'Cind', blurb: 'A coal that follows the warmest person in the room.' },
    { name: 'Cindra', blurb: 'A chick made of ash, sneezing sparks.' },
    { name: 'Cindrel', blurb: 'Learns that fire can be carried instead of thrown.' },
    { name: 'Cindral', blurb: 'The first ribbon appears, and immediately gets tangled.' },
    { name: 'Cindralis', blurb: 'Two wings, four opinions, one very singed library.' },
    { name: 'Cindralith', blurb: 'The name sticks. So does the responsibility.' },
    { name: 'Cindralith the Kept', blurb: 'Keeper of the lantern, keeper of the hearth, keeper of everybody.' },
    { name: 'Cindralith of Nine Fires', blurb: 'Nine ribbons, nine recorded fires, nine reasons to be careful.' },
    { name: 'Cindralith, Ash Sovereign', blurb: 'The ash remembers what the flame forgot.' },
    { name: 'Cindralith, the Last Lantern', blurb: 'The origin flame and its keeper agree to be the same thing.' },
  ],
  ascensionPath: [
    { band: 'Mortal Evolution', tier: 100, note: 'Eternal Ancient — the top of the mortal ladder.' },
    { band: 'Hollow Ascension', tier: 200, note: 'Hollow King X. Offered the throne, declined it, kept the lantern.' },
    { band: 'Void Ascension', tier: 300, note: 'Abyss Sovereign XX by right of having walked into the dark and lit it.' },
    { band: 'Dream Ascension', tier: 400, note: 'Dream King — the only fire that is welcome in the Dream Realm.' },
    { band: 'Creator Ascension', tier: 500, note: 'Creation Monarch. Made exactly one thing: a warmer room.' },
    { band: 'Cosmic Ascension', tier: 600, note: 'Cosmic Sovereign. Holds a star in the lantern on cold nights.' },
    { band: 'Multiverse Ascension', tier: 700, note: 'Multiverse Monarch. Every version of it is keeping the same lantern.' },
    { band: 'Origin Ascension', tier: 745, note: 'Ancient Flame V — the seat it actually chose.' },
  ],
  mutations: ['golden', 'ancientmarked', 'prismatic'],
  breeding: {
    partners: ['Vaeloryn', 'Somnivelle, the Lucid Monarch', 'Aurex, the Blueprint', 'Nyxeth, the Voidborn'],
    inherits: ['Fire element at 100%', 'Origin runes at 60%', 'Nine-Ribbon passive at 25%'],
    newElements: ['Solar', 'Arcane', 'Aether'],
    variants: ['Ash Albino', 'Ember Golden', 'Primordial Marked'],
    compatibility: 'Legendary+ Fire, Light or Arcane lines; refuses any pairing that would put a creature in a cold room.',
  },
  collection: {
    number: '0745 / 1000',
    set: 'Origin Ascension',
    trade: 'Tradeable once per save — a lantern is lent, not sold',
    market: '6,400,000 coins (last recorded)',
    discovered: 'The first long night of the Ascension Epoch',
    region: 'Origin Nexus',
    difficulty: 'Extreme — it must choose to be found',
    rating: '★★★★★ Origin',
  },
  pvp: { rating: 1840, tier: 'Origin', role: 'Anchor / anti-burst', notes: 'Wins by not dying and by making the enemy’s best turn happen twice, once wrongly.' },
  raid: { rating: 1960, tier: 'S++', role: 'Healer / rule-breaker', notes: 'The only creature that can undo a raid wipe without resetting the encounter.' },
  kingdom: { role: 'Hearthkeeper', buff: '+15% Friendship, +10% raid rewards, no cold damage in the kingdom', seat: 'Origin Nexus' },
  worldImpact: 94,
  endgame: 'Origin Events · First Hollow Questline · Architect Battles · Beyond Challenges. Cannot enter the First Hollow Campaign as a protagonist — it is the one who keeps the lantern for whoever does.',
  lore: {
    origin: 'The first fire was not lit. It was already there when the Origin Nexus was still a hole in the world, and it stayed because leaving would have meant leaving the dark alone. Cindralith is that decision, given feathers.',
    history: 'It has been the keeper of the Origin lantern through the Creator Era, the Void Collapse and the Dream Age. It remembers the collapse as "a very long afternoon in which the floor kept being somewhere else".',
    mythology: 'Every hearth in the Hollow is said to hold a ribbon of Cindralith’s tail. This is not true. It is, however, why people are polite to their own fires.',
    civilizations: 'The Ashwalkers call it the Last Lantern. The Hushkeepers call it the only recipe they never wrote down. The Night Market calls it a fire hazard and rents it a stall anyway.',
    kingdoms: 'It declines thrones. It has been offered the Hollow King’s seat nine times, the Cosmic Sovereign’s once, and the Origin Lord’s twice, and has kept the lantern every time.',
    wars: 'In the Void Collapse it held the Origin Nexus alone for eleven days. The Void band still lists that as its own defeat, which Cindralith has never corrected.',
    relationships: 'Vaeloryn is the only creature it treats as an equal. Dragons borrow fire from it and always return it. Robots ask it questions about warmth that it answers very patiently.',
    role: 'It is the reason the Origin Ascension band has a hearth instead of a throne. When a raid wipes, Cindralith is the reason there is somewhere to come back to.',
  },
};
