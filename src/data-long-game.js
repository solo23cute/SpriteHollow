/* The Hollow Long Game.

   One shared account layer for the systems that continue after a sprite reaches
   MAX_LEVEL. Nothing here mints a second copy of a system the game already has:
   legacy XP is derived from lifetime action counters, collections are IDs of
   real drop items, and contracts read the same counters the daily tasks read.

   The save keeps only player facts: claimed milestone levels, discovered item
   IDs, item counts and the current contract sequence/baseline. Levels, odds,
   rewards and contract rows are derived from this file so content can grow
   without a save migration. */

const LONG_GAME_SAVE_VERSION = 2;
/* The legacy ladder is collection mastery, not the player level: it is derived
   from lifetime counters, it has a ceiling, and its milestones are keepsakes.
   The player's level is the Keeper below, which is stored and uncapped. */
const LONG_GAME_LEVEL_CAP = 100000;

/* Lifetime counters the game already writes. A missing counter is zero, so an
   older save starts at a true level instead of needing a migration. */
const LONG_GAME_STAT_WEIGHTS = {
  games: 14,
  pets: 4,
  feeds: 4,
  baths: 3,
  rubs: 3,
  walks: 8,
  sports: 8,
  hatches: 18,
  merges: 10,
  quests: 40,
  duels: 24,
  purified: 24,
  travels: 3,
  tasksClaimed: 20,
  checkins: 30,
  careGifts: 25,
  arcadeGifts: 25,
  hotelStays: 20,
  doctorVisits: 12,
};

/* Drops are the crafting spine for cooking, farming, pets and the endgame.
   `source` limits which actions can find an item; `family` is the shelf it
   belongs to, not a separate power stat. */
const LONG_GAME_ITEMS = [
  { key: 'moonpetal', name: 'Moonpetal', icon: '🌙', rarity: 'common', family: 'garden', sources: ['care', 'game'], flavor: 'A soft petal that only opens after dusk.' },
  { key: 'dewberry', name: 'Dewberry', icon: '🫐', rarity: 'common', family: 'garden', sources: ['care', 'game'], flavor: 'Tart berries beaded with morning dew.' },
  { key: 'sunseed', name: 'Sunseed', icon: '🌻', rarity: 'common', family: 'garden', sources: ['care', 'game'], flavor: 'A warm seed that turns toward any light.' },
  { key: 'emberglass', name: 'Emberglass', icon: '🔥', rarity: 'uncommon', family: 'forge', sources: ['game'], flavor: 'Cool to the touch, warm in the pocket.' },
  { key: 'tidepearl', name: 'Tidepearl', icon: '🦪', rarity: 'uncommon', family: 'forge', sources: ['game'], flavor: 'It hums when the weather turns.' },
  { key: 'honeyclay', name: 'Honeyclay', icon: '🍯', rarity: 'uncommon', family: 'garden', sources: ['care'], flavor: 'Sweet-smelling clay from the meadow bank.' },
  { key: 'starquartz', name: 'Starquartz', icon: '✨', rarity: 'rare', family: 'relic', sources: ['game', 'care'], flavor: 'A splinter of the Hollow sky.' },
  { key: 'hollowbell', name: 'Hollowbell', icon: '🔔', rarity: 'rare', family: 'relic', sources: ['game'], flavor: 'It rings once for every keeper who finds it.' },
  { key: 'dreamwool', name: 'Dreamwool', icon: '☁️', rarity: 'rare', family: 'pet', sources: ['care'], flavor: 'Warm fleece gathered from a sleeping meadow.' },
  { key: 'prismcore', name: 'Prism Core', icon: '🔮', rarity: 'epic', family: 'relic', sources: ['game'], flavor: 'A living facet that remembers every colour.' },
  { key: 'heartwoodchip', name: 'Heartwood Chip', icon: '🌳', rarity: 'epic', family: 'pet', sources: ['care'], flavor: 'Cut from a branch the Worldheart offered freely.' },
  { key: 'voidbloom', name: 'Voidbloom', icon: '🌌', rarity: 'legendary', family: 'relic', sources: ['game', 'care'], flavor: 'A flower that grows where a shadow used to be.' },
  /* Candy kingdom crops. They are garden items you can plant, so the candy
     biomes feed the pot, the pantry and the breeding table instead of only
     decorating the map. */
  { key: 'glowberry', name: 'Glowberry', icon: '🍇', rarity: 'uncommon', family: 'garden', sources: ['care'], flavor: 'It lights the inside of your pocket all night.' },
  { key: 'sugarcane', name: 'Sugar Cane', icon: '🎋', rarity: 'uncommon', family: 'garden', sources: ['care'], flavor: 'Snaps clean and tastes like the first warm day of spring.' },
  { key: 'marshmallowbush', name: 'Marshmallow Bush', icon: '🍡', rarity: 'rare', family: 'garden', sources: ['care'], flavor: 'The berries are soft enough to sleep on. Do not sleep on them.' },
  { key: 'cocoabean', name: 'Cocoa Bean', icon: '🍫', rarity: 'rare', family: 'garden', sources: ['care'], flavor: 'Bitter on its own, which is why the Hollow bakes.' },
  { key: 'rainbowfruit', name: 'Rainbow Fruit', icon: '🌈', rarity: 'epic', family: 'garden', sources: ['care'], flavor: 'Every slice is a different colour and a different flavour.' },
];

const LONG_GAME_ITEM_BY_KEY = Object.fromEntries(LONG_GAME_ITEMS.map((item) => [item.key, item]));

const LONG_GAME_RARITY_WEIGHT = {
  common: 68,
  uncommon: 24,
  rare: 7,
  epic: 0.9,
  legendary: 0.1,
};

/* Every contract asks for one more of an action the game already tracks. The
   sequence cycles objectives; the target grows only after a full cycle, so no
   single stat is asked to run away from the others. */
const LONG_GAME_CONTRACT_OBJECTIVES = [
  { stat: 'games', verb: 'Finish', unit: 'mini-games', base: 3, step: 2 },
  { stat: 'pets', verb: 'Pet a sprite', unit: 'times', base: 4, step: 2 },
  { stat: 'feeds', verb: 'Feed a sprite', unit: 'times', base: 4, step: 2 },
  { stat: 'walks', verb: 'Take a walk', unit: 'times', base: 2, step: 1 },
  { stat: 'sports', verb: 'Play a sport', unit: 'times', base: 2, step: 1 },
  { stat: 'hatches', verb: 'Hatch an egg', unit: 'times', base: 1, step: 1 },
  { stat: 'quests', verb: 'Finish a district quest line', unit: 'lines', base: 1, step: 1 },
  { stat: 'duels', verb: 'Win a guardian duel', unit: 'duels', base: 1, step: 1 },
];

const LONG_GAME_TITLES = [
  { min: 1, name: 'Hollow Keeper' },
  { min: 10, name: 'Meadow Steward' },
  { min: 25, name: 'Garden Warden' },
  { min: 50, name: 'Relic Reader' },
  { min: 100, name: 'Hollow Historian' },
  { min: 250, name: 'Worldheart Friend' },
  { min: 500, name: 'Long-Game Keeper' },
  { min: 1000, name: 'Hollow Legacy' },
  { min: 5000, name: 'Eternal Steward' },
  { min: 10000, name: 'Hollow Origin' },
  { min: 50000, name: 'Beyond the Hollow' },
  { min: 100000, name: 'The Hundred-Thousandth Morning' },
];

function longGameNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function longGameWhole(value, fallback = 0) {
  return Math.max(0, Math.floor(longGameNumber(value, fallback)));
}

function longGameItem(key) {
  return LONG_GAME_ITEM_BY_KEY[String(key || '')] || null;
}

function longGameLegacyXp(stats = {}) {
  const source = stats && typeof stats === 'object' ? stats : {};
  return Object.entries(LONG_GAME_STAT_WEIGHTS).reduce((sum, [key, weight]) => {
    return sum + longGameWhole(source[key]) * weight;
  }, 0);
}

/* Square-root pacing: the first games move the account quickly, then each new
   level costs a wider band of ordinary play. Level 100,000 is a real cap, not
   an artificial wall that renumbers the sprite ladder. */
function longGameLevelForXp(xp = 0) {
  const points = Math.max(0, longGameNumber(xp));
  return Math.min(LONG_GAME_LEVEL_CAP, Math.floor(Math.sqrt(points)));
}

function longGameXpForLevel(level = 1) {
  const clean = Math.max(0, Math.min(LONG_GAME_LEVEL_CAP, Math.floor(longGameNumber(level))));
  return clean * clean;
}

function longGameLevelInfo(stats = {}) {
  const xp = longGameLegacyXp(stats);
  const level = longGameLevelForXp(xp);
  const floor = longGameXpForLevel(level);
  const next = level >= LONG_GAME_LEVEL_CAP ? null : longGameXpForLevel(level + 1);
  const span = next === null ? 1 : Math.max(1, next - floor);
  return {
    xp,
    level,
    floor,
    next,
    progress: next === null ? 1 : Math.max(0, Math.min(1, (xp - floor) / span)),
    cap: LONG_GAME_LEVEL_CAP,
  };
}

function longGameTitleFor(level = 1) {
  const value = Math.max(0, Math.floor(longGameNumber(level)));
  let found = LONG_GAME_TITLES[0];
  LONG_GAME_TITLES.forEach((row) => { if (value >= row.min) found = row; });
  return found;
}

/* Milestones are every ten account levels. The reward is deterministic from
   the level, so a save cannot claim a richer bundle by editing the claim list:
   the ledger only records which levels were claimed. */
function longGameMilestoneFor(level = 10) {
  const value = Math.max(10, Math.floor(longGameNumber(level) / 10) * 10);
  const band = Math.floor(value / 10);
  const item = LONG_GAME_ITEMS[(band - 1) % LONG_GAME_ITEMS.length];
  return {
    level: value,
    title: value % 50 === 0 ? longGameTitleFor(value).name : null,
    coins: 35 + value * 4,
    drops: 1 + Math.floor(value / 50),
    item: item.key,
  };
}

function longGameMilestonesUpTo(level = 0) {
  const top = Math.min(LONG_GAME_LEVEL_CAP, Math.max(0, Math.floor(longGameNumber(level))));
  const rows = [];
  for (let value = 10; value <= top; value += 10) rows.push(longGameMilestoneFor(value));
  return rows;
}

function longGameUnclaimedMilestones(level = 0, claimed = []) {
  const have = new Set((Array.isArray(claimed) ? claimed : [])
    .map((value) => Math.floor(longGameNumber(value)))
    .filter((value) => value >= 10 && value % 10 === 0));
  return longGameMilestonesUpTo(level).filter((row) => !have.has(row.level));
}

/* A contract records the counter it was issued against. Progress is the
   difference from that baseline, so old play can never pre-complete a new
   contract and a reload resumes exactly where it stopped. */
function longGameContractFor(seq = 0, baseline = 0, stats = {}) {
  const number = Math.max(0, Math.floor(longGameNumber(seq)));
  const objective = LONG_GAME_CONTRACT_OBJECTIVES[number % LONG_GAME_CONTRACT_OBJECTIVES.length];
  const cycle = Math.floor(number / LONG_GAME_CONTRACT_OBJECTIVES.length);
  const need = objective.base + cycle * objective.step;
  const source = stats && typeof stats === 'object' ? stats : {};
  const at = longGameWhole(source[objective.stat]);
  return {
    seq: number,
    stat: objective.stat,
    verb: objective.verb,
    unit: objective.unit,
    need,
    baseline: longGameWhole(baseline, at),
    reward: {
      coins: 30 + number * 4,
      drops: 1 + Math.floor(number / 8),
      item: LONG_GAME_ITEMS[number % LONG_GAME_ITEMS.length].key,
    },
  };
}

function longGameContractProgress(contract, stats = {}) {
  if (!contract || typeof contract !== 'object' || Array.isArray(contract)) return null;
  const baseline = contract.baseline === null || contract.baseline === undefined ? undefined : contract.baseline;
  /* The sequence is the only saved contract fact besides its baseline. The
     objective, target and reward all come from that row, so a stale stat or a
     hand-edited target cannot point progress at the wrong counter. */
  const derived = longGameContractFor(longGameWhole(contract.seq), baseline, stats);
  const have = Math.max(0, longGameWhole((stats || {})[derived.stat]) - derived.baseline);
  return {
    ...derived,
    have: Math.min(have, derived.need),
    raw: have,
    ready: have >= derived.need,
  };
}

/* One roll across the whole table. Rarity weight is shared by the items in
   that rarity, and the source filter is applied before the roll so a care
   action cannot find a game-only relic. */
function longGameRollDrop(rand = Math.random, level = 1, source = 'game') {
  const pool = LONG_GAME_ITEMS.filter((item) => !source || item.sources.includes(source));
  if (!pool.length) return null;
  const bonus = Math.min(2.5, 1 + Math.max(0, longGameNumber(level)) * 0.00008);
  const weights = pool.map((item) => (LONG_GAME_RARITY_WEIGHT[item.rarity] || 1) * (item.rarity === 'common' ? 1 : bonus));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let roll = Math.max(0, Math.min(0.999999, longGameNumber(rand(), 0))) * total;
  for (let index = 0; index < pool.length; index += 1) {
    roll -= weights[index];
    if (roll <= 0) return pool[index];
  }
  return pool[pool.length - 1];
}

function longGameDropChance(source = 'game', level = 1) {
  const base = source === 'care' ? 0.18 : 0.42;
  return Math.min(0.72, base + Math.max(0, longGameNumber(level)) * 0.00004);
}

/* ---------------- Keeper XP ----------------
   The account's one player level. Unlike the legacy collection-mastery track
   this is a real currency: every award is stored, levels are uncapped, and the
   next level's cost is derived from the level number. */
const KEEPER_STAT_KEYS = ['health', 'damage', 'mana', 'stamina'];
const KEEPER_STAT_LABELS = {
  health: { name: 'Health', icon: '❤️', note: 'Raises duel resolve.' },
  damage: { name: 'Damage', icon: '⚔️', note: 'Raises duel strike power.' },
  mana: { name: 'Mana', icon: '🔮', note: 'Raises the Keeper focus bonus.' },
  stamina: { name: 'Stamina', icon: '🥾', note: 'Softens guardian counters.' },
};

const KEEPER_MILESTONES = [
  {
    level: 5, title: 'Meadow Scout', cosmetic: 'badge-meadow', icon: '🌱',
    coins: 300, statPoints: 1, drops: 3, item: 'dewberry', statBoost: { health: 5, damage: 1 },
  },
  {
    level: 10, title: 'Hollow Ranger', cosmetic: 'badge-ranger', icon: '🧭',
    coins: 800, statPoints: 2, drops: 5, item: 'sunseed', statBoost: { health: 10, damage: 2, stamina: 2 },
  },
  {
    level: 25, title: 'Relic Seeker', cosmetic: 'badge-relic', icon: '🔎',
    coins: 2500, statPoints: 4, drops: 8, item: 'starquartz', statBoost: { health: 20, damage: 4, mana: 4 },
  },
  {
    level: 50, title: 'Hollow Champion', cosmetic: 'badge-champion', icon: '🏆',
    coins: 6000, statPoints: 8, drops: 12, item: 'prismcore', statBoost: { health: 40, damage: 8, mana: 8, stamina: 8 },
  },
  {
    level: 500000, title: 'The Infinite Keeper', cosmetic: 'badge-infinite', icon: '♾️',
    coins: 5000000, statPoints: 500, drops: 500, item: 'voidbloom', statBoost: { health: 5000, damage: 1000, mana: 1000, stamina: 1000 },
  },
];

/* The next level costs more, but never resets. The exponent keeps early levels
   quick and late levels meaningful without a hard cap. */
function keeperXpNeeded(level = 1) {
  const clean = Math.max(1, Math.floor(longGameNumber(level, 1)));
  return Math.max(50, Math.floor(60 * Math.pow(clean, 1.32) + 40));
}

/* Every Keeper XP path uses this loop. The stored level is the clock, so a
   runtime award only walks the levels it actually gained; seeding a legacy
   save starts at level 1 and walks the lifetime total once. */
function keeperApplyXp(level = 1, xp = 0, amount = 0) {
  let nextLevel = Math.max(1, Math.floor(longGameNumber(level, 1)));
  let nextXp = Math.max(0, Math.floor(longGameNumber(xp)))
    + Math.max(0, Math.floor(longGameNumber(amount)));
  const from = nextLevel;
  while (nextXp >= keeperXpNeeded(nextLevel) && nextLevel < Number.MAX_SAFE_INTEGER) {
    nextXp -= keeperXpNeeded(nextLevel);
    nextLevel += 1;
  }
  return { level: nextLevel, xp: nextXp, levels: nextLevel - from };
}

function keeperLevelFromTotalXp(totalXp = 0) {
  const applied = keeperApplyXp(1, 0, totalXp);
  return { level: applied.level, xp: applied.xp };
}

function keeperMilestoneFor(level = 0) {
  const value = Math.floor(longGameNumber(level));
  return KEEPER_MILESTONES.find((row) => row.level === value) || null;
}

function keeperMilestonesUpTo(level = 0) {
  const value = Math.max(0, Math.floor(longGameNumber(level)));
  return KEEPER_MILESTONES.filter((row) => row.level <= value);
}

function keeperUnclaimedMilestones(level = 0, claimed = []) {
  const have = new Set((Array.isArray(claimed) ? claimed : []).map((value) => Math.floor(longGameNumber(value))));
  return keeperMilestonesUpTo(level).filter((row) => !have.has(row.level));
}

function keeperMilestoneStats(claimed = [], level = Infinity) {
  const total = { health: 0, damage: 0, mana: 0, stamina: 0 };
  const have = new Set((Array.isArray(claimed) ? claimed : []).map((value) => Math.floor(longGameNumber(value))));
  KEEPER_MILESTONES.forEach((row) => {
    if (!have.has(row.level) || row.level > level) return;
    Object.entries(row.statBoost || {}).forEach(([key, value]) => {
      if (total[key] !== undefined) total[key] += Math.max(0, Math.floor(Number(value) || 0));
    });
  });
  return total;
}

function keeperStats(keeper = {}) {
  const level = Math.max(1, Math.floor(longGameNumber(keeper.level, 1)));
  const allocations = keeper.allocations && typeof keeper.allocations === 'object' ? keeper.allocations : {};
  const milestone = keeperMilestoneStats(keeper.claims, level);
  const alloc = (key) => Math.max(0, Math.floor(longGameNumber(allocations[key])));
  return {
    health: 100 + (level - 1) * 8 + alloc('health') * 10 + milestone.health,
    damage: 10 + (level - 1) * 2 + alloc('damage') * 2 + milestone.damage,
    mana: 50 + (level - 1) * 4 + alloc('mana') * 5 + milestone.mana,
    stamina: 50 + (level - 1) * 3 + alloc('stamina') * 4 + milestone.stamina,
  };
}

function keeperCombatMods(keeper = {}) {
  const stats = keeperStats(keeper);
  return {
    strikeBonus: Math.min(25, Math.floor(stats.damage / 8)),
    resolveBonus: Math.min(80, Math.floor(stats.health / 8)),
    guard: Math.min(6, Math.floor(stats.stamina / 45)),
    focus: Math.min(20, Math.floor(stats.mana / 30)),
  };
}

/* Enemy difficulty and rewards follow the Keeper level, but both are bounded
   by a soft curve so an early level never trivialises a guardian and a very
   high level never turns one bout into a coin printer. */
function keeperScaling(level = 1) {
  const clean = Math.max(1, Math.floor(longGameNumber(level, 1)));
  return {
    enemyHealth: 100 + Math.min(300, Math.floor(clean / 5)),
    rewardBonus: Math.min(750, Math.floor(clean / 2)),
    xpScale: 1 + Math.min(3, clean / 1000),
  };
}

/* Keeper levels are account-wide, so every level after the first improves the
   account's earning rate: 0.5% more sprite XP and 0.25% more activity coins
   per level, each capped at +100%. The bonus is derived from the level, so it
   needs no save field or migration. */
function keeperEarningBonus(level = 1) {
  const steps = Math.max(0, Math.floor(longGameNumber(level, 1)) - 1);
  return {
    xp: Math.min(1, steps * 0.005),
    coins: Math.min(1, steps * 0.0025),
  };
}

function keeperTitleFor(keeper = {}) {
  const claims = Array.isArray(keeper.claims) ? keeper.claims : [];
  const level = Math.max(1, Math.floor(longGameNumber(keeper.level, 1)));
  let found = { title: 'Hollow Keeper', icon: '🏅' };
  KEEPER_MILESTONES.forEach((row) => {
    if (row.level <= level && claims.includes(row.level)) found = { title: row.title, icon: row.icon };
  });
  return found;
}

function keeperClean(raw, seedXp = 0) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : null;
  const seed = Math.max(0, Math.floor(longGameNumber(seedXp)));
  if (!source) {
    const seeded = seed > 0 ? keeperLevelFromTotalXp(seed) : { level: 1, xp: 0 };
    return {
      v: 2,
      totalXp: seed,
      level: seeded.level,
      xp: seeded.xp,
      statPoints: Math.floor(seeded.level / 5),
      allocations: { health: 0, damage: 0, mana: 0, stamina: 0 },
      claims: [],
      cosmetics: [],
      lastSource: null,
      lastLevelAt: 0,
      lastLevelGain: 0,
    };
  }

  const level = Math.max(1, Math.floor(longGameNumber(source.level, 1)));
  const need = keeperXpNeeded(level);
  const xp = Math.max(0, Math.min(need - 1, Math.floor(longGameNumber(source.xp))));
  const totalXp = Math.max(xp, Math.floor(longGameNumber(source.totalXp)));
  const allocations = {};
  KEEPER_STAT_KEYS.forEach((key) => {
    allocations[key] = Math.max(0, Math.floor(longGameNumber(source.allocations && source.allocations[key])));
  });
  const spent = KEEPER_STAT_KEYS.reduce((sum, key) => sum + allocations[key], 0);
  const claims = Array.from(new Set((Array.isArray(source.claims) ? source.claims : [])
    .map((value) => Math.floor(longGameNumber(value)))
    .filter((value) => value <= level && !!keeperMilestoneFor(value))))
    .sort((a, b) => a - b);
  const cosmetics = Array.from(new Set((Array.isArray(source.cosmetics) ? source.cosmetics : [])
    .filter((key) => KEEPER_MILESTONES.some((row) => row.cosmetic === key))));
  return {
    v: 2,
    totalXp,
    level,
    xp,
    statPoints: Math.max(spent, Math.floor(longGameNumber(source.statPoints, Math.floor(level / 5)))),
    allocations,
    claims,
    cosmetics,
    lastSource: typeof source.lastSource === 'string' ? source.lastSource.slice(0, 40) : null,
    lastLevelAt: Math.max(0, Math.floor(longGameNumber(source.lastLevelAt))),
    lastLevelGain: Math.max(0, Math.floor(longGameNumber(source.lastLevelGain))),
  };
}

/* ---------------- Farming ----------------
   Three timed plots fed by garden seed drops or a crop foraged in the Farwild.
   A plot holds one seed, ripens on its own clock, and pays its harvest exactly
   once: the plot is cleared in the same result that carries the reward, so a
   reload or a second tap cannot pay it again. The save keeps the seed and the
   planted time; the ripe time is re-derived from that timestamp on every load,
   never trusted from the file. */
const FARM_PLOT_COUNT = 3;
const FARM_SAVE_VERSION = 1;

const FARM_CROPS = {
  sunseed: {
    seed: 'sunseed',
    name: 'Sunflower Bed',
    icon: '🌻',
    growMs: 2 * 60 * 1000,
    yield: [{ key: 'dewberry', count: 2 }, { key: 'moonpetal', count: 1 }],
  },
  dewberry: {
    seed: 'dewberry',
    name: 'Dewberry Bed',
    icon: '🫐',
    growMs: 5 * 60 * 1000,
    yield: [{ key: 'moonpetal', count: 2 }, { key: 'honeyclay', count: 1 }],
  },
  moonpetal: {
    seed: 'moonpetal',
    name: 'Moonpetal Bed',
    icon: '🌙',
    growMs: 10 * 60 * 1000,
    yield: [{ key: 'sunseed', count: 2 }, { key: 'honeyclay', count: 1 }],
  },
  /* Candy kingdom beds. Each one trades a longer wait for a rarer harvest, so
     the candy crops are worth a plot without beating the garden's first three. */
  glowberry: {
    seed: 'glowberry',
    name: 'Glowberry Bed',
    icon: '🍇',
    growMs: 6 * 60 * 1000,
    yield: [{ key: 'dewberry', count: 2 }, { key: 'honeyclay', count: 1 }],
  },
  sugarcane: {
    seed: 'sugarcane',
    name: 'Sugar Cane Row',
    icon: '🎋',
    growMs: 12 * 60 * 1000,
    yield: [{ key: 'sunseed', count: 2 }, { key: 'moonpetal', count: 1 }],
  },
  marshmallowbush: {
    seed: 'marshmallowbush',
    name: 'Marshmallow Bush',
    icon: '🍡',
    growMs: 15 * 60 * 1000,
    yield: [{ key: 'moonpetal', count: 2 }, { key: 'dewberry', count: 1 }],
  },
  cocoabean: {
    seed: 'cocoabean',
    name: 'Cocoa Row',
    icon: '🍫',
    growMs: 20 * 60 * 1000,
    yield: [{ key: 'honeyclay', count: 2 }, { key: 'emberglass', count: 1 }],
  },
  rainbowfruit: {
    seed: 'rainbowfruit',
    name: 'Rainbow Fruit Tree',
    icon: '🌈',
    growMs: 25 * 60 * 1000,
    yield: [{ key: 'starquartz', count: 1 }, { key: 'glowberry', count: 1 }],
  },
};
const FARM_SEED_KEYS = Object.keys(FARM_CROPS);

/* Farwild crops use the same plots without joining the curated keepsake table.
   A seed key is `farwild:<FOODS key>`; the crop's shelf and price give it a
   distinct timer and harvest. The save stores only that key, so a Farwild plot
   hydrates from FOODS on boot even before the Farwild screen is loaded. */
const FARM_FARWILD_PREFIX = 'farwild:';
const FARM_FARWILD_MINUTES = { produce: 3, veg: 4, meat: 6, meal: 8, dessert: 7, drink: 6, treat: 5, sweet: 5, savory: 6 };

function farmFarwildFoodKey(seedKey) {
  const key = String(seedKey || '');
  if (!key.startsWith(FARM_FARWILD_PREFIX)) return '';
  const foodKey = key.slice(FARM_FARWILD_PREFIX.length);
  return typeof FOODS !== 'undefined' && FOODS[foodKey] ? foodKey : '';
}

function farmFarwildSeedKey(foodKey) {
  if (typeof FOODS === 'undefined' || !FOODS[foodKey]) return '';
  return `${FARM_FARWILD_PREFIX}${foodKey}`;
}

function farmFarwildCrop(foodKey) {
  const food = typeof FOODS !== 'undefined' ? FOODS[foodKey] : null;
  if (!food) return null;
  const price = Math.max(1, Math.floor(longGameNumber(food.price, 4)));
  const baseMinutes = FARM_FARWILD_MINUTES[food.cat] || 5;
  const minutes = baseMinutes + Math.min(6, Math.floor(price / 4));
  const count = Math.max(2, Math.min(4, 1 + Math.floor(price / 5)
    + (food.cat === 'produce' || food.cat === 'veg' ? 1 : 0)));
  return {
    seed: `${FARM_FARWILD_PREFIX}${foodKey}`,
    name: `${food.name} Bed`,
    icon: food.emoji || food.icon || '🌱',
    growMs: minutes * 60 * 1000,
    yield: [{ key: foodKey, count }],
    food: true,
  };
}

function farmCropFor(seedKey) {
  const key = String(seedKey || '');
  if (FARM_CROPS[key]) return FARM_CROPS[key];
  const foodKey = farmFarwildFoodKey(key);
  return foodKey ? farmFarwildCrop(foodKey) : null;
}

function farmNow(now) {
  const value = Number(now);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : Date.now();
}

function farmEmptyPlot() {
  return { seed: null, plantedAt: 0, readyAt: 0 };
}

/* Old saves have no farm and a corrupt one can hold junk rows, unknown seeds,
   NaN times or extra plots. Every case resolves to exactly three plots, and a
   seed planted in the future is dropped instead of parking a plot forever. */
function farmClean(raw, now = Date.now()) {
  const at = farmNow(now);
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const rows = Array.isArray(source.plots) ? source.plots : [];
  const plots = [];
  for (let index = 0; index < FARM_PLOT_COUNT; index += 1) {
    const row = rows[index];
    const crop = row && typeof row === 'object' ? farmCropFor(row.seed) : null;
    const plantedAt = crop ? Math.floor(longGameNumber(row.plantedAt)) : 0;
    if (!crop || plantedAt <= 0 || plantedAt > at + 60 * 1000) {
      plots.push(farmEmptyPlot());
      continue;
    }
    plots.push({ seed: crop.seed, plantedAt, readyAt: plantedAt + crop.growMs });
  }
  return { v: FARM_SAVE_VERSION, plots };
}

function farmPlotInfo(plot, now = Date.now()) {
  const at = farmNow(now);
  const crop = plot && typeof plot === 'object' ? farmCropFor(plot.seed) : null;
  if (!crop) return { state: 'empty', crop: null, remainingMs: 0, readyAt: 0 };
  const plantedAt = Math.floor(longGameNumber(plot.plantedAt));
  const readyAt = plantedAt + crop.growMs;
  const remainingMs = Math.max(0, readyAt - at);
  return { state: remainingMs ? 'growing' : 'ready', crop, remainingMs, readyAt };
}

function farmStock(drops, key) {
  const source = drops && typeof drops === 'object' ? drops : {};
  return Math.max(0, Math.floor(longGameNumber(source[key])));
}

/* Planting spends exactly one seed drop and returns the next farm and drop
   table, so a refusal leaves both untouched. */
function farmPlant(farm, drops, index, seedKey, now = Date.now()) {
  const at = farmNow(now);
  const crop = farmCropFor(seedKey);
  if (!crop) return { ok: false, reason: 'seed' };
  const clean = farmClean(farm, at);
  const slot = Math.floor(longGameNumber(index, -1));
  if (slot < 0 || slot >= FARM_PLOT_COUNT) return { ok: false, reason: 'plot', farm: clean };
  if (clean.plots[slot].seed) return { ok: false, reason: 'occupied', farm: clean };
  const source = drops && typeof drops === 'object' ? drops : {};
  const stock = farmStock(source, crop.seed);
  if (!stock) return { ok: false, reason: 'seeds', farm: clean };
  const nextDrops = { ...source };
  if (stock <= 1) delete nextDrops[crop.seed];
  else nextDrops[crop.seed] = Math.min(999999, stock - 1);
  const plot = { seed: crop.seed, plantedAt: at, readyAt: at + crop.growMs };
  clean.plots[slot] = plot;
  return { ok: true, farm: clean, drops: nextDrops, plot, crop, index: slot };
}

/* The harvest is paid by the same result that clears the plot, so the returned
   farm can never pay twice. Harvesting early returns the untouched farm. */
function farmHarvest(farm, drops, index, now = Date.now()) {
  const at = farmNow(now);
  const clean = farmClean(farm, at);
  const slot = Math.floor(longGameNumber(index, -1));
  if (slot < 0 || slot >= FARM_PLOT_COUNT) return { ok: false, reason: 'plot', farm: clean };
  const plot = clean.plots[slot];
  const crop = plot.seed ? farmCropFor(plot.seed) : null;
  if (!crop) return { ok: false, reason: 'empty', farm: clean };
  const remainingMs = Math.max(0, plot.readyAt - at);
  if (remainingMs) return { ok: false, reason: 'growing', remainingMs, farm: clean };
  const source = drops && typeof drops === 'object' ? drops : {};
  const nextDrops = { ...source };
  const reward = crop.yield.map((row) => {
    const count = Math.max(1, Math.floor(longGameNumber(row.count, 1)));
    /* A garden harvest is a keepsake drop; a Farwild harvest is the crop itself,
       which the state action stocks in the pantry instead of the drop table. */
    if (!crop.food) nextDrops[row.key] = Math.min(999999, farmStock(source, row.key) + count);
    const food = crop.food && typeof FOODS !== 'undefined' ? FOODS[row.key] : null;
    const item = food ? { name: food.name, icon: food.emoji || food.icon || '🍎' } : longGameItem(row.key);
    return { key: row.key, count, item, food: !!crop.food };
  });
  clean.plots[slot] = farmEmptyPlot();
  return { ok: true, farm: clean, drops: nextDrops, reward, crop, index: slot };
}

function longGameClean(raw, seedXp = 0, stats = {}) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const drops = {};
  Object.entries(source.drops && typeof source.drops === 'object' ? source.drops : {}).forEach(([key, count]) => {
    if (!longGameItem(key)) return;
    const value = Math.min(999999, longGameWhole(count));
    if (value > 0) drops[key] = value;
  });
  const discovered = Array.from(new Set([
    ...(Array.isArray(source.discovered) ? source.discovered : []),
    ...Object.keys(drops),
  ].filter((key) => longGameItem(key))));

  const claims = Array.from(new Set((Array.isArray(source.claims) ? source.claims : [])
    .map((value) => longGameWhole(value))
    .filter((value) => value >= 10 && value <= LONG_GAME_LEVEL_CAP && value % 10 === 0)))
    .sort((a, b) => a - b);

  /* Contract rows are content, not save facts. Keep only the sequence and the
     counter baseline; every other field is re-derived from the sequence. An
     older save that only stored `contractSeq` is folded into the same shape,
     and a missing baseline starts from the current counter instead of zero. */
  const rawContract = source.contract && typeof source.contract === 'object' && !Array.isArray(source.contract)
    ? source.contract
    : null;
  const savedSeq = longGameWhole(source.contractSeq);
  const hasContract = !!rawContract || savedSeq > 0;
  const rawSeq = rawContract && rawContract.seq !== null && rawContract.seq !== undefined && rawContract.seq !== ''
    ? Number(rawContract.seq)
    : NaN;
  const seq = Number.isFinite(rawSeq) ? longGameWhole(rawSeq) : savedSeq;
  const objective = LONG_GAME_CONTRACT_OBJECTIVES[seq % LONG_GAME_CONTRACT_OBJECTIVES.length];
  const hasRawBaseline = rawContract && rawContract.baseline !== null
    && rawContract.baseline !== undefined && rawContract.baseline !== '';
  const rawBaseline = hasRawBaseline ? Number(rawContract.baseline) : NaN;
  const contract = hasContract ? {
    seq,
    baseline: Number.isFinite(rawBaseline)
      ? longGameWhole(rawBaseline)
      : longGameWhole((stats || {})[objective.stat]),
  } : null;

  return {
    v: LONG_GAME_SAVE_VERSION,
    keeper: keeperClean(source.keeper, seedXp),
    drops,
    discovered,
    claims,
    contract,
    lastDrop: longGameItem(source.lastDrop) ? source.lastDrop : null,
    farm: farmClean(source.farm),
  };
}

window.LONG_GAME_SAVE_VERSION = LONG_GAME_SAVE_VERSION;
window.LONG_GAME_LEVEL_CAP = LONG_GAME_LEVEL_CAP;
window.KEEPER_STAT_KEYS = KEEPER_STAT_KEYS;
window.KEEPER_STAT_LABELS = KEEPER_STAT_LABELS;
window.KEEPER_MILESTONES = KEEPER_MILESTONES;
window.LONG_GAME_STAT_WEIGHTS = LONG_GAME_STAT_WEIGHTS;
window.LONG_GAME_ITEMS = LONG_GAME_ITEMS;
window.LONG_GAME_ITEM_BY_KEY = LONG_GAME_ITEM_BY_KEY;
window.LONG_GAME_CONTRACT_OBJECTIVES = LONG_GAME_CONTRACT_OBJECTIVES;
window.LONG_GAME_TITLES = LONG_GAME_TITLES;
window.longGameItem = longGameItem;
window.longGameLegacyXp = longGameLegacyXp;
window.longGameLevelForXp = longGameLevelForXp;
window.longGameXpForLevel = longGameXpForLevel;
window.longGameLevelInfo = longGameLevelInfo;
window.longGameTitleFor = longGameTitleFor;
window.longGameMilestoneFor = longGameMilestoneFor;
window.longGameMilestonesUpTo = longGameMilestonesUpTo;
window.longGameUnclaimedMilestones = longGameUnclaimedMilestones;
window.longGameContractFor = longGameContractFor;
window.longGameContractProgress = longGameContractProgress;
window.longGameRollDrop = longGameRollDrop;
window.longGameDropChance = longGameDropChance;
window.keeperXpNeeded = keeperXpNeeded;
window.keeperApplyXp = keeperApplyXp;
window.keeperLevelFromTotalXp = keeperLevelFromTotalXp;
window.keeperMilestoneFor = keeperMilestoneFor;
window.keeperMilestonesUpTo = keeperMilestonesUpTo;
window.keeperUnclaimedMilestones = keeperUnclaimedMilestones;
window.keeperMilestoneStats = keeperMilestoneStats;
window.keeperStats = keeperStats;
window.keeperCombatMods = keeperCombatMods;
window.keeperScaling = keeperScaling;
window.keeperEarningBonus = keeperEarningBonus;
window.keeperTitleFor = keeperTitleFor;
window.keeperClean = keeperClean;
window.longGameClean = longGameClean;
window.FARM_PLOT_COUNT = FARM_PLOT_COUNT;
window.FARM_SAVE_VERSION = FARM_SAVE_VERSION;
window.FARM_CROPS = FARM_CROPS;
window.FARM_SEED_KEYS = FARM_SEED_KEYS;
window.FARM_FARWILD_PREFIX = FARM_FARWILD_PREFIX;
window.farmFarwildFoodKey = farmFarwildFoodKey;
window.farmFarwildSeedKey = farmFarwildSeedKey;
window.farmFarwildCrop = farmFarwildCrop;
window.farmCropFor = farmCropFor;
window.farmClean = farmClean;
window.farmPlotInfo = farmPlotInfo;
window.farmPlant = farmPlant;
window.farmHarvest = farmHarvest;
window.farmEmptyPlot = farmEmptyPlot;
