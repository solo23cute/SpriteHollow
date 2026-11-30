/* Ascension — the age × rarity ladder.

   The Hollow already grows a sprite through its own growth stages (Baby …
   Celestial Mythic, from level). Ascension is a second, orthogonal axis: how
   old the creature itself is in the world, and how rare its line is. A full
   rank is `[RARITY + AGE]` — "Legendary Mature", "Mythic Elder", and the four
   secret rarities that are only ever reached by ascending.

   Everything here is derived from facts the save already keeps: a sprite's
   `born` timestamp, its element tier, its bond, guardian wins and the Farwild
   codex. Only the ascension itself (`state.ascension.paths`) is stored. */

const ASCENSION_VERSION = 1;
const ASCENSION_DAY_MS = 86400000;
const ASCENSION_PATH_CAP = 500;

/* Six ages. The caps are the brief's own windows, in days. */
const ASCENSION_STAGES = [
  { key: 'sparkling', name: 'Sparkling', icon: '✨', days: 0, cap: 8, mult: 0, blurb: 'New light, still deciding what to be.' },
  { key: 'sprout', name: 'Sprout', icon: '🌱', days: 8, cap: 31, mult: 0.1, blurb: 'Curious, clumsy, and growing faster than the garden.' },
  { key: 'adolescent', name: 'Adolescent', icon: '🌿', days: 31, cap: 91, mult: 0.25, blurb: 'All edges and opinions, with the first real magic in it.' },
  { key: 'mature', name: 'Mature', icon: '🌳', days: 91, cap: 183, mult: 0.5, blurb: 'Settled into its shape, and stronger for it.' },
  { key: 'elder', name: 'Elder', icon: '🍂', days: 183, cap: 366, mult: 0.75, blurb: 'Patient, storied, and quietly the most dangerous thing in the room.' },
  { key: 'ancient', name: 'Ancient', icon: '🗿', days: 366, cap: null, mult: 1, blurb: 'Older than most roads. The Hollow bends a little around it.' },
];
const ASCENSION_STAGES_BY_KEY = ASCENSION_STAGES.reduce((map, stage) => { map[stage.key] = stage; return map; }, {});

/* Twelve ranks: the eight a line can be born at, and the four only reached by
   ascending. The percentages are the rarity scale the codex cites for
   reference; no spawn or hatch roll reads them. A sprite's rank comes from
   its own tier/line, and the four secret rows are ascension-only. */
const ASCENSION_RARITIES = {
  common: { key: 'common', name: 'Common', icon: '◇', spawn: 40, mult: 1, stars: 1, accent: '#b9c6d4', effect: 'Soft motes.' },
  uncommon: { key: 'uncommon', name: 'Uncommon', icon: '◆', spawn: 25, mult: 1.2, stars: 2, accent: '#46c46e', effect: 'A clean green shimmer.' },
  rare: { key: 'rare', name: 'Rare', icon: '💎', spawn: 15, mult: 1.5, stars: 3, accent: '#4c8dff', effect: 'Crystal facets catch the light.' },
  epic: { key: 'epic', name: 'Epic', icon: '👑', spawn: 10, mult: 2, stars: 4, accent: '#a46bff', effect: 'A slow violet halo.' },
  legendary: { key: 'legendary', name: 'Legendary', icon: '⭐', spawn: 6, mult: 3, stars: 5, accent: '#ffc94d', effect: 'Golden particles.' },
  mythic: { key: 'mythic', name: 'Mythic', icon: '✨', spawn: 3, mult: 5, stars: 6, accent: '#ff6fa8', effect: 'Floating runes.' },
  celestial: { key: 'celestial', name: 'Celestial', icon: '🌌', spawn: 0.8, mult: 8, stars: 7, accent: '#8be9ff', effect: 'Constellation aura.' },
  divine: { key: 'divine', name: 'Divine', icon: '🪽', spawn: 0.2, mult: 10, stars: 8, accent: '#ffe6a3', effect: 'Reality distortion at the edges.' },
  voidborn: { key: 'voidborn', name: 'Voidborn', icon: '🕳️', spawn: 0.05, mult: 20, stars: 9, accent: '#7d6cff', secret: true, effect: 'Void storms.' },
  dreamwalker: { key: 'dreamwalker', name: 'Dreamwalker', icon: '🌙', spawn: 0.02, mult: 30, stars: 10, accent: '#b69cff', secret: true, effect: 'Dream mist.' },
  creator: { key: 'creator', name: 'Creator', icon: '🌀', spawn: 0.01, mult: 50, stars: 11, accent: '#ff9ec7', secret: true, effect: 'Creation energy.' },
  firsthollow: { key: 'firsthollow', name: 'The First Hollow', icon: '🪐', spawn: 0.001, mult: 100, stars: 12, accent: '#ffd166', secret: true, effect: 'World-shaping aura.' },
};
const ASCENSION_RARITY_KEYS = Object.keys(ASCENSION_RARITIES);
/* The eight a fresh line can be born at; the last four need an ascension. */
const ASCENSION_HATCH_KEYS = ASCENSION_RARITY_KEYS.filter((key) => !ASCENSION_RARITIES[key].secret);

/* The brief's 22 elements, each anchored to the Hollow element that paints it.
   `game` is used to read a sprite's own element; `root` names its abilities. */
const ASCENSION_ELEMENTS = {
  fire: { key: 'fire', name: 'Fire', icon: '🔥', game: ['ember', 'fire', 'burntpb'], root: 'Ember', verb: 'burns' },
  water: { key: 'water', name: 'Water', icon: '💧', game: ['tide', 'water', 'splash', 'pond'], root: 'Tide', verb: 'floods' },
  earth: { key: 'earth', name: 'Earth', icon: '🪨', game: ['earth', 'rock', 'stone', 'muddy'], root: 'Stone', verb: 'shakes' },
  wind: { key: 'wind', name: 'Wind', icon: '🌪️', game: ['gale', 'air', 'cloud', 'breeze'], root: 'Gale', verb: 'scatters' },
  nature: { key: 'nature', name: 'Nature', icon: '🌿', game: ['bloom', 'mushroom', 'apple', 'banana'], root: 'Bloom', verb: 'overgrows' },
  ice: { key: 'ice', name: 'Ice', icon: '❄️', game: ['frost', 'ice', 'frozen', 'snow'], root: 'Frost', verb: 'freezes' },
  lightning: { key: 'lightning', name: 'Lightning', icon: '⚡', game: ['volt', 'stormscout'], root: 'Volt', verb: 'arcs' },
  metal: { key: 'metal', name: 'Metal', icon: '⚙️', game: ['bullet', 'killswitch', 'blaster'], root: 'Iron', verb: 'rings' },
  crystal: { key: 'crystal', name: 'Crystal', icon: '💠', game: ['crystal', 'cube'], root: 'Prism', verb: 'refracts' },
  light: { key: 'light', name: 'Light', icon: '☀️', game: ['radiant', 'angel', 'sun'], root: 'Dawn', verb: 'blazes' },
  shadow: { key: 'shadow', name: 'Shadow', icon: '🌑', game: ['dusk', 'shadow', 'skull', 'death'], root: 'Dusk', verb: 'eclipses' },
  dream: { key: 'dream', name: 'Dream', icon: '💤', game: ['dream', 'dreameater', 'pillow'], root: 'Dream', verb: 'unravels' },
  spirit: { key: 'spirit', name: 'Spirit', icon: '🕯️', game: ['ghost', 'undead', 'phantom', 'spookydash'], root: 'Spirit', verb: 'haunts' },
  cosmic: { key: 'cosmic', name: 'Cosmic', icon: '🌌', game: ['aura', 'king', 'queen', 'lootllama'], root: 'Star', verb: 'falls' },
  sound: { key: 'sound', name: 'Sound', icon: '🎵', game: ['jazz'], root: 'Echo', verb: 'resonates' },
  time: { key: 'time', name: 'Time', icon: '⏳', game: ['death', 'grim'], root: 'Hour', verb: 'rewinds' },
  gravity: { key: 'gravity', name: 'Gravity', icon: '🪐', game: ['boss', 'crown'], root: 'Weight', verb: 'presses' },
  void: { key: 'void', name: 'Void', icon: '🕳️', game: ['shadow', 'death', 'phantom'], root: 'Null', verb: 'erases' },
  chaos: { key: 'chaos', name: 'Chaos', icon: '🎲', game: ['darkjoker', 'punk'], root: 'Wild', verb: 'scrambles' },
  aether: { key: 'aether', name: 'Aether', icon: '✨', game: ['radiant', 'angel', 'star'], root: 'Aether', verb: 'unmakes' },
  astral: { key: 'astral', name: 'Astral', icon: '🌠', game: ['aura', 'star', 'comet'], root: 'Astral', verb: 'drifts' },
  poison: { key: 'poison', name: 'Poison', icon: '☠️', game: ['mushroom', 'slime', 'spider'], root: 'Venom', verb: 'seeps' },
  blood: { key: 'blood', name: 'Blood', icon: '🩸', game: ['vampire', 'werewolf', 'skull'], root: 'Crimson', verb: 'drinks' },
  tech: { key: 'tech', name: 'Tech', icon: '🖥️', game: ['megaman', 'cube', 'killswitch'], root: 'Circuit', verb: 'overclocks' },
  rune: { key: 'rune', name: 'Rune', icon: 'ᚱ', game: ['crystal', 'grim', 'shadow'], root: 'Rune', verb: 'inscribes' },
  plasma: { key: 'plasma', name: 'Plasma', icon: '🔆', game: ['volt', 'radiant', 'stormscout'], root: 'Plasma', verb: 'flares' },
  solar: { key: 'solar', name: 'Solar', icon: '🌞', game: ['radiant', 'angel', 'fire'], root: 'Solar', verb: 'dawns' },
  lunar: { key: 'lunar', name: 'Lunar', icon: '🌛', game: ['dream', 'night', 'moonlit'], root: 'Lunar', verb: 'waxes' },
  storm: { key: 'storm', name: 'Storm', icon: '⛈️', game: ['gale', 'volt', 'cloud'], root: 'Storm', verb: 'breaks' },
  arcane: { key: 'arcane', name: 'Arcane', icon: '🪄', game: ['crystal', 'king', 'crown'], root: 'Arcane', verb: 'unravels' },
};
const ASCENSION_ELEMENT_KEYS = Object.keys(ASCENSION_ELEMENTS);

const ASCENSION_MUTATIONS = [
  { key: 'albino', name: 'Albino', icon: '🤍', blurb: 'Snow-pale, with rose where the markings should be.' },
  { key: 'golden', name: 'Golden', icon: '🌟', blurb: 'A once-in-a-line gold cast over the whole coat.' },
  { key: 'shadowborn', name: 'Shadowborn', icon: '🌑', blurb: 'Its shadow moves a half-second late.' },
  { key: 'crystalized', name: 'Crystalized', icon: '💠', blurb: 'Facets push through the fur and stay.' },
  { key: 'cosmic', name: 'Cosmic', icon: '🌌', blurb: 'Small constellations turn slowly under the skin.' },
  { key: 'astral', name: 'Astral', icon: '🌠', blurb: 'It leaves a trail of star-dust when it moves.' },
  { key: 'titan', name: 'Titan', icon: '🗿', blurb: 'A head taller than its line has any right to be.' },
  { key: 'miniature', name: 'Miniature', icon: '🐭', blurb: 'Everything about it is exactly half-size.' },
  { key: 'ghostly', name: 'Ghostly', icon: '👻', blurb: 'Pale enough to see the grass through.' },
  { key: 'prismatic', name: 'Prismatic', icon: '🌈', blurb: 'The coat splits light into every colour at once.' },
  { key: 'ancientmarked', name: 'Ancient Marked', icon: '🗿', blurb: 'Old script settles into the fur like a birthmark.' },
];
const ASCENSION_MUTATIONS_BY_KEY = ASCENSION_MUTATIONS.reduce((map, row) => { map[row.key] = row; return map; }, {});

/* Titles from the brief, keyed rarity:stage. Anything not named here keeps its
   plain rank; the table never invents a title for a rank it was not given. */
const ASCENSION_TITLES = {
  'legendary:ancient': 'The Hollow Lord',
  'mythic:ancient': 'The Eternal Sage',
  'celestial:ancient': 'Starborn Warden',
  'divine:ancient': 'Hollow Monarch',
  'voidborn:ancient': 'Abyss Sovereign',
  'dreamwalker:ancient': 'Dream King',
  'creator:ancient': 'Architect of Hollows',
  'firsthollow:ancient': 'Origin of All Sprites',
};

/* Four secret paths. Each requirement is a fact the game already records, and
   `relic` names the thing the brief asks for plus where the Hollow keeps it. */
const ASCENSION_SECRET_PATHS = [
  {
    key: 'void', name: 'Void Path', icon: '🕳️', rarity: 'voidborn',
    relic: { key: 'voidrelic', name: 'Void Relic', icon: '🕳️', source: 'Win a Shadow guardian duel.' },
    blurb: 'Walk into the dark on purpose, and come back wearing it.',
    requirements: ['Ancient age', 'Shadow element', 'Void Relic'],
  },
  {
    key: 'dream', name: 'Dream Path', icon: '🌙', rarity: 'dreamwalker',
    relic: { key: 'dreamcrystal', name: 'Dream Crystal', icon: '🔮', source: 'Win a Dream guardian duel.' },
    blurb: 'Learn the road that only exists while someone is asleep.',
    requirements: ['Ancient age', 'Dream element', 'Dream Crystal'],
  },
  {
    key: 'creator', name: 'Creator Path', icon: '🌀', rarity: 'creator',
    relic: { key: 'creatorrelic', name: 'Creator Relic', icon: '🌀', source: 'Record all 11 Farwild dimensions.' },
    blurb: 'Chart every dimension, and the dimensions start charting you.',
    requirements: ['Ancient age', 'Maximum friendship (100 bond)', 'Creator Relic'],
  },
  {
    key: 'first', name: 'First Hollow Path', icon: '🪐', rarity: 'firsthollow',
    relic: { key: 'hollowrelic', name: 'Hollow Relic', icon: '🪐', source: 'Complete every trial: 11 dimensions and 10 duels.' },
    blurb: 'The oldest name in the Hollow is not a title. It is a door.',
    requirements: ['Creator ascension', 'Ancient age', 'All trials completed'],
  },
];
const ASCENSION_PATH_KEYS = ASCENSION_SECRET_PATHS.map((path) => path.key);
const ASCENSION_PATHS_BY_KEY = ASCENSION_SECRET_PATHS.reduce((map, path) => { map[path.key] = path; return map; }, {});

/* A sprite's base rarity for the Ascension model is the ladder slot its own
   tier maps onto, so a Secret line stops reading as Celestial. */
function ascensionBaseRarityKeyForSprite(sprite) {
  if (typeof tierRarityKeyForSprite === 'function') return tierRarityKeyForSprite(sprite);
  const stars = typeof spriteRarity === 'function' && sprite ? Number((spriteRarity(sprite) || {}).stars) || 1 : 1;
  return ascensionBaseRarityKey(stars);
}

/* ---------------- the flagship creature ---------------- */

const ASCENSION_FLAGSHIP = {
  id: 'vaeloryn',
  name: 'Vaeloryn',
  nickname: 'The Lantern Between Worlds',
  species: 'Hollow Sovereign',
  gender: 'Manifest — they/them',
  elements: ['aether', 'astral'],
  personality: ['Wise', 'Kind', 'Guardian'],
  habitat: 'The Farwild’s landing fields — the quiet ring of grass between one sector and the next.',
  affinity: 'Light that has been somewhere, and come back changed.',
  temperament: 'Serene until something threatens a small creature, then catastrophically direct.',
  food: 'Cloud Feast',
  season: 'Winter',
  moon: 'The Hollow Moon — the first new moon of the year',
  stage: 'ancient',
  rarity: 'firsthollow',
  origin: 'Vaeloryn was not hatched. The first chart of the Farwild folded itself into a shape small enough to be kind, and the shape woke up in the grass between two sectors. It has been walking home ever since, and every world it passes through is a little more itself for the visit. It remembers the Hollow before the Hollow had a name; it is too polite to say so.',
  appearance: {
    height: '2.4 m at the crown, 1.7 m at the shoulder',
    weight: 'Unmeasured — the scales read “a small star” and give up',
    body: 'Long-limbed, low-slung, built like a deer that learned architecture',
    eyes: 'Seven lights in a slow ring, each one a different remembered sky',
    aura: 'Warm gold at rest; the colour of an old map when it is angry',
    coat: 'Woven light over pale root-fibre — no fur, no scales, no feathers',
    wings: 'Two lattice wings charted with the eleven dimensions, folded when calm',
    tail: 'A single comet thread that always points at the nearest unvisited world',
    horns: 'A crown of broken arch, worn like a hat it was given and never explained',
    markings: 'The eleven dimensions, in order, from shoulder to flank',
    glow: 'A low lantern-heart glow that brightens when a sprite is lost',
    particles: 'Drifting chart-dust and the occasional small aurora',
    idle: 'It breathes out, and the grass around it briefly grows a season older.',
    extras: ['World-shaping aura', 'Constellation halo', 'Reality distortion at the edges', 'Golden particles', 'Floating runes'],
  },
  mutations: ['astral', 'prismatic', 'ancientmarked'],
  baseStats: { health: 12400, mana: 9800, attack: 7200, magic: 12800, defense: 8100, resistance: 9400, agility: 7600, speed: 8900, intelligence: 13100, wisdom: 14200, luck: 11100, charm: 10400, affinity: 15000 },
  abilities: [
    { kind: 'Passive', name: 'Lantern Heart', blurb: 'Every creature in its sector gains luck while Vaeloryn is calm. The effect grows with its age, not its temper.' },
    { kind: 'Basic', name: 'Hollowlight', blurb: 'A thin beam of remembered morning. Harmless to anything that has not earned it.' },
    { kind: 'Advanced', name: 'Sector Bloom', blurb: 'The ground remembers a better version of itself and becomes it — cover, water and shade in one breath.' },
    { kind: 'Signature', name: 'The Chart That Remembers', blurb: 'Calls up the echoes of three worlds already discovered. Each echo fights the way its world does.' },
    { kind: 'Ultimate', name: 'First Dawn, Again', blurb: 'Resets the field to its first morning: wounds closed, positions reset, and one promise kept for free.' },
    { kind: 'Ancient', name: 'The Hollow Remembers Its Name', blurb: 'Speaks the Hollow’s first name. Every world it has ever charted answers at once.' },
  ],
  evolution: [
    { stage: 'sparkling', name: 'Wick', blurb: 'A mote of chart-light that follows whoever is carrying the map.' },
    { stage: 'sprout', name: 'Lumil', blurb: 'A small four-legged lantern with too many questions.' },
    { stage: 'adolescent', name: 'Vaeli', blurb: 'Wings unfold for the first time, and immediately get stuck in a door.' },
    { stage: 'mature', name: 'Vaeloryn', blurb: 'The lantern settles into a body, and the body settles into a purpose.' },
    { stage: 'elder', name: 'Vaeloryn the Charted', blurb: 'Every dimension it has visited appears as a mark on its flank.' },
    { stage: 'ancient', name: 'Vaeloryn, the First Hollow', blurb: 'The title and the creature agree at last.' },
  ],
  titles: ['Origin of All Sprites', 'The Hollow Lord', 'Hollow Monarch', 'Abyss Sovereign', 'Dream King', 'Architect of Hollows'],
  collection: {
    number: '0001 / 0001',
    set: 'Hollow Origins',
    trade: 'Not tradeable — it chooses where it lives',
    market: 'Priceless (last recorded offer: a small moon)',
    discovered: 'The First Dawn, before the calendar',
    region: 'The Farwild — the ring between sectors',
    difficulty: 'Impossible. It chooses you, and only once.',
    rating: '★★★★★ Origin',
  },
  lore: {
    history: 'Before the first sprite hatched there was a chart with no paper, and the chart was bored. It counted the worlds it could imagine, found the count endless, and was delighted. Vaeloryn is what that delight looks like when it takes a walk.',
    creation: 'It is not a maker. It is the thing that made makers possible: it left the first door open, the first road short, and the first morning warm enough to try again.',
    legends: 'The oldest story in the Hollow is told in eleven parts, one per dimension. In each part Vaeloryn arrives somewhere new, is mistaken for a lamp, and stays for dinner. In every version it leaves the table with more people than it sat down with.',
    battles: 'It has fought exactly twice. Once against the thing that wanted the Hollow empty, and once against a friend who was having a very bad century. It apologised after both, and it won.',
    habitatLore: 'The landing fields grow in a ring around it. Grass that has been stood on by Vaeloryn grows back with a small map of a place nobody has been yet.',
    culture: 'Every culture in the Hollow has a different name for it, and every name translates to “the one who waits for us to catch up”. It answers to all of them, including the rude ones.',
    relationships: 'Dragons treat it as a colleague. Spirits treat it as a door. Machines treat it as a firmware update. Small creatures treat it as a warm rock, which it considers the highest compliment available.',
    role: 'It is the Hollow’s proof that a world is not finished. When a player charts a new sector, Vaeloryn is the reason the grass was already there.',
  },
};

/* Vaeloryn's card claims a lifetime multiplier, so its displayed stats apply
   it: the recorded numbers are the base, not the final block. */
function ascensionFlagshipStats() {
  return ascensionStats(ASCENSION_FLAGSHIP.baseStats, ASCENSION_FLAGSHIP.rarity, ASCENSION_FLAGSHIP.stage);
}

/* ---------------- derivation ---------------- */

const ASCENSION_STAT_META = {
  health: { label: 'Health', icon: '❤️' },
  mana: { label: 'Mana', icon: '🔷' },
  attack: { label: 'Attack', icon: '⚔️' },
  magic: { label: 'Magic', icon: '🔮' },
  defense: { label: 'Defense', icon: '🛡️' },
  resistance: { label: 'Resistance', icon: '🧿' },
  agility: { label: 'Agility', icon: '🌀' },
  speed: { label: 'Speed', icon: '💨' },
  intelligence: { label: 'Intelligence', icon: '🧠' },
  wisdom: { label: 'Wisdom', icon: '📜' },
  luck: { label: 'Luck', icon: '🍀' },
  charm: { label: 'Charm', icon: '💫' },
  affinity: { label: 'Affinity', icon: '🪢' },
};
const ASCENSION_STAT_KEYS = Object.keys(ASCENSION_STAT_META);
const ASCENSION_STAT_RANGE = {
  health: [60, 95], mana: [40, 80], attack: [30, 62], magic: [38, 74], defense: [32, 66],
  resistance: [30, 64], agility: [26, 58], speed: [28, 60], intelligence: [30, 66],
  wisdom: [32, 68], luck: [18, 48], charm: [20, 52], affinity: [40, 82],
};

function ascensionHash(text) {
  let h = 2166136261;
  const s = String(text);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function ascensionRng(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ascensionStageForDays(days) {
  const age = Math.max(0, Number(days) || 0);
  for (let i = 0; i < ASCENSION_STAGES.length; i += 1) {
    const stage = ASCENSION_STAGES[i];
    if (stage.cap === null || age < stage.cap) return stage;
  }
  return ASCENSION_STAGES[ASCENSION_STAGES.length - 1];
}

function ascensionStageForBorn(born, now) {
  const start = Number(born) || 0;
  if (start <= 0) return ASCENSION_STAGES_BY_KEY.sparkling;
  const end = Number(now) || Date.now();
  return ascensionStageForDays(Math.max(0, end - start) / ASCENSION_DAY_MS);
}

function ascensionBaseRarityKey(stars) {
  const value = Math.max(1, Math.floor(Number(stars) || 1));
  return ASCENSION_HATCH_KEYS[Math.min(ASCENSION_HATCH_KEYS.length - 1, value - 1)];
}

function ascensionStage(keys) {
  return ASCENSION_STAGES_BY_KEY[keys] || ASCENSION_STAGES_BY_KEY.sparkling;
}

function ascensionRank(rarityKey, stageKey) {
  const rarity = ASCENSION_RARITIES[rarityKey] || ASCENSION_RARITIES.common;
  const stage = ascensionStage(stageKey);
  const title = ASCENSION_TITLES[`${rarity.key}:${stage.key}`] || '';
  const label = rarity.key === 'firsthollow' ? 'The First Hollow' : `${rarity.name} ${stage.name}`;
  return {
    key: `${rarity.key}:${stage.key}`,
    label,
    title,
    rarity,
    stage,
    mult: rarity.mult * (1 + stage.mult),
  };
}

function ascensionBaseStats(seed, bias) {
  const rng = ascensionRng(ascensionHash(`ascension|${seed}`));
  const out = {};
  ASCENSION_STAT_KEYS.forEach((key) => {
    const range = ASCENSION_STAT_RANGE[key];
    const roll = range[0] + (range[1] - range[0]) * rng();
    out[key] = Math.max(1, Math.round(roll * (Number(bias) || 1)));
  });
  return out;
}

/* Base × rarity × age. Every stat shares the same two multipliers, so a rank's
   numbers stay legible: "Legendary Mature" is exactly 4.5× its own base. */
function ascensionStats(baseOrSeed, rarityKey, stageKey, bias) {
  const base = baseOrSeed && typeof baseOrSeed === 'object'
    ? baseOrSeed
    : ascensionBaseStats(baseOrSeed, bias);
  const rank = ascensionRank(rarityKey, stageKey);
  const values = {};
  const rows = ASCENSION_STAT_KEYS.map((key) => {
    const value = Math.max(1, Math.round((Number(base[key]) || 1) * rank.mult));
    values[key] = value;
    return { key, label: ASCENSION_STAT_META[key].label, icon: ASCENSION_STAT_META[key].icon, value, base: Number(base[key]) || 1 };
  });
  return { rank, rows, values, mult: rank.mult };
}

/* A deterministic mutation roll: nothing below Rare carries one, and the roll
   is a property of the creature, so it never changes between two renders. */
function ascensionMutationFor(seed, rarityKey) {
  const rarity = ASCENSION_RARITIES[rarityKey] || ASCENSION_RARITIES.common;
  if (rarity.stars < 3) return null;
  const chance = Math.min(0.75, 0.12 + rarity.stars * 0.06);
  const rng = ascensionRng(ascensionHash(`mutation|${seed}|${rarity.key}`));
  if (rng() > chance) return null;
  return ASCENSION_MUTATIONS[Math.floor(rng() * ASCENSION_MUTATIONS.length) % ASCENSION_MUTATIONS.length];
}

function ascensionValidPath(value) {
  return typeof value === 'string' && ASCENSION_PATH_KEYS.includes(value);
}

function ascensionClean(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const paths = {};
  let firstSeat = '';
  const saved = src.paths && typeof src.paths === 'object' ? src.paths : {};
  Object.keys(saved).slice(0, ASCENSION_PATH_CAP).forEach((id) => {
    const key = saved[id];
    if (!id || !ascensionValidPath(key)) return;
    /* Tier 1000 holds one creature. Ascension refuses a second seat; a save
       that already carries two is cleaned down to its first holder on load. */
    if (key === 'first') {
      if (firstSeat) return;
      firstSeat = id;
    }
    paths[id] = key;
  });
  const seen = [];
  (Array.isArray(src.seen) ? src.seen : []).forEach((key) => {
    if (ASCENSION_PATH_KEYS.includes(key) && !seen.includes(key)) seen.push(key);
  });
  return { v: ASCENSION_VERSION, paths, seen };
}

/* Requirement checklist for a secret path. `facts` is plain data, so the same
   function serves the screen, the action and the test. */
function ascensionPathState(pathKey, facts) {
  const path = ASCENSION_PATHS_BY_KEY[pathKey];
  if (!path) return null;
  const data = facts && typeof facts === 'object' ? facts : {};
  const stage = data.stage && data.stage.key ? data.stage : ascensionStage(data.stage || '');
  const elementKey = data.element || '';
  const element = ASCENSION_ELEMENTS[elementKey] || null;
  const bond = Math.max(0, Math.floor(Number(data.bond) || 0));
  const guardians = data.guardians && typeof data.guardians === 'object' ? data.guardians : {};
  const dimensions = Math.max(0, Math.floor(Number(data.dimensions) || 0));
  const duels = Math.max(0, Math.floor(Number(data.duels) || 0));
  const requirements = [];
  const push = (label, met, detail) => requirements.push({ label, met: !!met, detail: detail || '' });

  if (path.key === 'void' || path.key === 'dream') {
    const want = path.key === 'void' ? ['shadow', 'void'] : ['dream'];
    const guardianKey = path.key === 'void' ? 'shadow' : 'dream';
    push('Ancient age', stage.key === 'ancient', stage.name);
    push(`${path.key === 'void' ? 'Shadow' : 'Dream'} element`, want.includes(elementKey), element ? element.name : 'no element');
    push(path.relic.name, (Number(guardians[guardianKey]) || 0) > 0, path.relic.source);
  } else if (path.key === 'creator') {
    push('Ancient age', stage.key === 'ancient', stage.name);
    push('Maximum friendship', bond >= 100, `bond ${bond}/100`);
    push(path.relic.name, dimensions >= 11, `${dimensions}/11 dimensions`);
  } else if (path.key === 'first') {
    push('Creator ascension', data.creator === true, data.creator ? 'creator path taken' : 'creator path needed');
    push('Ancient age', stage.key === 'ancient', stage.name);
    push('All trials completed', dimensions >= 11 && duels >= 10, `${dimensions}/11 dimensions · ${duels}/10 duels`);
  }
  return {
    path,
    requirements,
    ready: requirements.length > 0 && requirements.every((row) => row.met),
  };
}
