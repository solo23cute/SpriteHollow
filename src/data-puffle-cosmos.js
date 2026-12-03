/* The Millionfold Cosmos and the Puffle Ages — the million-scale layers.

   These used to sit inside data-puffle-universe.js and made the 9,000-species
   roster read like two catalogues stapled together. They live here instead: a
   bloodline, world, dish and galaxy are pure functions of a number, and an age
   is looked up from a level, so neither layer mints a species and neither needs
   a save to store more than the number.

   Load this after data-puffle-universe.js: a bloodline's seed, likes and
   dislikes come from that file's tables. Nothing here reads them at load time,
   so the module itself defines cleanly on its own. */


/* ---- The Millionfold Cosmos -------------------------------------------------
   A million bloodlines, ten thousand worlds and four hundred dishes, all minted
   from their number. 100 x 100 x 100 name tokens give exactly 1,000,000 distinct
   family names, so the population is a count rather than a table: nothing is
   stored, nothing repeats, and #999,999 is the same family on every device.
   Everything hangs off the same world the catalogue uses - the ten elements and
   the planets - so the cosmos reads like the Hollow instead of a second game. */

const PUFFLE_COSMOS_TOTAL = 1000000;
const PUFFLE_COSMOS_GALAXIES = 100;
const PUFFLE_COSMOS_WORLDS = 10000;
const PUFFLE_COSMOS_DISHES = 400;

const COSMOS_STEMS = ['Star', 'Moon', 'Nova', 'Void', 'Frost', 'Ember', 'Tide', 'Grove', 'Storm', 'Prism'];
const COSMOS_SUFFIX_A = ['', 'a', 'ion', 'is', 'yx', 'ora', 'ine', 'ath', 'ul', 'eth'];
/* B and C never take the empty suffix, so a family is never "Star Star Star":
   every position produces a different token and the three positions stay
   independent for the 100 x 100 x 100 = 1,000,000 count. */
const COSMOS_SUFFIX_B = ['en', 'ar', 'um', 'elle', 'oth', 'ix', 'une', 'ael', 'ys', 'or'];
const COSMOS_SUFFIX_C = ['ic', 'al', 'ine', 'or', 'ara', 'eon', 'ith', 'us', 'ym', 'ath'];

/* 100 tokens per position; three positions make the million. */
function cosmosTokens(suffixes) {
  const out = [];
  COSMOS_STEMS.forEach((stem) => suffixes.forEach((suffix) => out.push(stem + suffix)));
  return out;
}
const COSMOS_A = cosmosTokens(COSMOS_SUFFIX_A);
const COSMOS_B = cosmosTokens(COSMOS_SUFFIX_B);
const COSMOS_C = cosmosTokens(COSMOS_SUFFIX_C);

const COSMOS_ELEMENTS = ['star', 'moon', 'crystal', 'void', 'frost', 'ember', 'tide', 'grove', 'storm', 'prism'];
const COSMOS_ELEMENT_KIT = {
  star: 'cosmic', moon: 'mystic', crystal: 'elemental', void: 'cosmic', frost: 'elemental',
  ember: 'elemental', tide: 'elemental', grove: 'mystic', storm: 'elemental', prism: 'divine',
};
const COSMOS_PERSONALITIES = ['Curious', 'Fierce', 'Gentle', 'Proud', 'Sly', 'Loyal', 'Dreamy', 'Restless', 'Patient', 'Wild', 'Kind', 'Stubborn'];
const COSMOS_POWERS = ['Surge', 'Bloom', 'Ward', 'Storm', 'Halo', 'Rift', 'Chorus', 'Ember', 'Veil', 'Song'];
const COSMOS_DISH_BASES = ['Moonberry', 'Starfruit', 'Crystal', 'Ember', 'Tide', 'Grove', 'Storm', 'Prism', 'Void', 'Nova', 'Honey', 'Frost', 'Solar', 'Lunar', 'Comet', 'Dusk', 'Dawn', 'Mist', 'Coral', 'Amber'];
const COSMOS_DISH_STYLES = ['Tart', 'Pie', 'Stew', 'Sorbet', 'Broth', 'Cake', 'Roll', 'Jam', 'Fizz', 'Latte', 'Pudding', 'Skewer', 'Bun', 'Cream', 'Tea', 'Crisp', 'Muffin', 'Soup', 'Gelato', 'Toast'];
const COSMOS_DISH_KINDS = ['meal', 'drink', 'snack'];

const cosmosCache = new Map();
function cosmosMemo(key, build) {
  if (cosmosCache.has(key)) return cosmosCache.get(key);
  const value = build();
  cosmosCache.set(key, value);
  return value;
}

/* Every cosmos lookup accepts any integer and folds it into its own range; one
   helper keeps families, worlds, dishes and galaxies on the same rule. */
function cosmosIndex(id, size) {
  return (Math.max(1, Math.floor(Number(id) || 1)) - 1) % size;
}

function cosmosName(id) {
  const n = cosmosIndex(id, PUFFLE_COSMOS_TOTAL);
  const a = COSMOS_A[n % 100];
  const b = COSMOS_B[Math.floor(n / 100) % 100];
  const c = COSMOS_C[Math.floor(n / 10000) % 100];
  return `${a} ${b} ${c}`.trim();
}

function cosmosGalaxy(id) {
  const n = cosmosIndex(id, PUFFLE_COSMOS_GALAXIES);
  return { id: n + 1, name: `${COSMOS_A[n]} Spiral`, element: COSMOS_ELEMENTS[n % COSMOS_ELEMENTS.length] };
}

function cosmosWorld(id) {
  const n = cosmosIndex(id, PUFFLE_COSMOS_WORLDS);
  return cosmosMemo(`w${n}`, () => {
    const galaxy = cosmosGalaxy(Math.floor(n / 100) + 1);
    const planet = `${COSMOS_B[n % 100].trim() || 'Quiet'} ${['Reach', 'Deep', 'Haven', 'Drift', 'Cradle'][n % 5]}`;
    return {
      id: n + 1,
      name: planet,
      galaxy: galaxy.name,
      galaxyId: galaxy.id,
      element: COSMOS_ELEMENTS[n % COSMOS_ELEMENTS.length],
      /* Every world feeds its visitors: one meal, one drink, one snack. */
      /* Built inline rather than through cosmosDish, which reaches for a world
         of its own - a meal must never recurse back into cosmosWorld. */
      meal: `${COSMOS_DISH_BASES[n % 20]} ${COSMOS_DISH_STYLES[(n * 3) % 20]}`,
      drink: `${COSMOS_A[(n * 3) % 100]} Fizz`,
      snack: `${COSMOS_DISH_BASES[n % 20]} Crisp`,
    };
  });
}

function cosmosDish(id) {
  const n = cosmosIndex(id, PUFFLE_COSMOS_DISHES);
  return cosmosMemo(`d${n}`, () => {
    const base = COSMOS_DISH_BASES[n % COSMOS_DISH_BASES.length];
    const style = COSMOS_DISH_STYLES[Math.floor(n / 20) % COSMOS_DISH_STYLES.length];
    const kind = COSMOS_DISH_KINDS[n % COSMOS_DISH_KINDS.length];
    const world = cosmosWorld((n * 37) + 1);
    return { id: n + 1, name: `${base} ${style}`, kind, world: world.name, galaxy: world.galaxy };
  });
}

function cosmosFamily(id) {
  const n = cosmosIndex(id, PUFFLE_COSMOS_TOTAL);
  return cosmosMemo(`f${n}`, () => {
    const seed = puffleUniverseHash(n + 1);
    const element = COSMOS_ELEMENTS[n % COSMOS_ELEMENTS.length];
    const world = cosmosWorld(n + 1);
    const personality = COSMOS_PERSONALITIES[seed % COSMOS_PERSONALITIES.length];
    const power = `${COSMOS_STEMS[seed % 10]} ${COSMOS_POWERS[(seed >>> 4) % COSMOS_POWERS.length]}`;
    const name = cosmosName(n + 1);
    return {
      id: n + 1,
      number: '#' + String(n + 1).padStart(7, '0'),
      name,
      element,
      kit: COSMOS_ELEMENT_KIT[element],
      world: world.name,
      galaxy: world.galaxy,
      personality,
      likes: [PUFFLE_UNIVERSE_LIKES[seed % 10], PUFFLE_UNIVERSE_LIKES[(seed >>> 5) % 10]],
      dislikes: [PUFFLE_UNIVERSE_DISLIKES[(seed >>> 9) % 10]],
      power,
      lore: `The ${name} bloodline keeps ${world.name} in the ${world.galaxy} and answers only to the ${personality.toLowerCase()} ones. Its ${power} is strongest on the day its star passes the Hollow.`,
      /* A bloodline is the family and its power; two overlapping bloodlines
         therefore always share an ancestor. */
      bloodline: `${name} · ${power}`,
    };
  });
}

/* A power is a function of both families, so the same pair always answers the
   same way and no combination is ever stored. */
function cosmosPower(aId, bId) {
  const a = cosmosFamily(aId);
  const b = cosmosFamily(bId);
  const seed = puffleUniverseHash(a.id * 7919 + b.id);
  const name = `${a.element[0].toUpperCase()}${a.element.slice(1)}${b.element} ${COSMOS_POWERS[seed % COSMOS_POWERS.length]}`;
  return {
    name,
    of: [a.name, b.name],
    elements: [a.element, b.element],
    kind: `Fusion of ${a.power} and ${b.power}`,
    lore: `${name} appears only where the ${a.name} and ${b.name} bloodlines meet, and it fades the moment either family forgets the other.`,
  };
}

/* Favourites move with the calendar: the same species prefers a different dish
   each day of the cycle, and every id walks the menu at its own offset. */
function cosmosFavourite(id, tick = null) {
  const day = tick === null || tick === undefined
    ? Math.floor(Date.now() / 86400000)
    : Math.floor(Number(tick) || 0);
  const n = cosmosIndex(id, PUFFLE_COSMOS_TOTAL);
  const dish = cosmosDish(((n * 13) + day * 29) % PUFFLE_COSMOS_DISHES);
  return { day, dish: dish.name, kind: dish.kind, world: dish.world };
}

function cosmosCounts() {
  return {
    families: PUFFLE_COSMOS_TOTAL,
    worlds: PUFFLE_COSMOS_WORLDS,
    galaxies: PUFFLE_COSMOS_GALAXIES,
    dishes: PUFFLE_COSMOS_DISHES,
    bloodlines: PUFFLE_COSMOS_TOTAL,
    kingdoms: PUFFLE_COSMOS_TOTAL,
    types: COSMOS_ELEMENTS.length * COSMOS_PERSONALITIES.length,
  };
}

/* ---- The Puffle Ages --------------------------------------------------------
   The growth ladder from the design brief: the 25 level-banded ages (Spark
   through the Galaxy Sovereign), then the 14 secret evolutions and the
   one-of-a-kind First Puff, and a scalable Ultra-Ascended rank beyond First
   Puff so the ladder can hold the millions of ranks the setting describes
   without listing them.

   Ages are data; a level looks one up. `unique` marks an age the world may hold
   only once (First Puff), and `puffleAgeFor` never returns it. */

/* The seven sections the ladder reads in, in order, with the names the pages
   print. Ages carry the key; this one table names the sections so no page
   invents its own list. */
const PUFFLE_AGE_GROUPS = [
  ['Basic', 'Early ages'],
  ['Ancient', 'Ancient ages'],
  ['Mythic', 'Mythic ages'],
  ['Legendary', 'Legendary ages'],
  ['Ascension', 'Millionth-Age Ascensions'],
  ['Secret', 'Secret Evolutions'],
  ['Divine', 'Divine'],
].map(([key, label]) => ({ key, label }));

/* Each row: name, first level, last level, section, ability, effects, unique. */
const PUFFLE_AGES = [
  /* Early ages */
  ['Spark', 0, 1, 'Basic', 'Tiny Glow', ['Emits light in dark areas', 'Reveals hidden seeds']],
  ['Pufflet', 2, 10, 'Basic', 'Curious Bounce', ['Jumps over small obstacles', 'Finds extra collectibles']],
  ['Sproutpuff', 11, 50, 'Basic', 'Green Thumb', ['Plants flowers instantly', 'Speeds up crop growth']],
  ['Young Puffle', 51, 100, 'Basic', 'Swift Dash', ['20% faster movement', 'Reduced stamina use']],
  ['Puffle', 101, 200, 'Basic', 'Resource Sense', ['Highlights nearby crafting materials', 'Better gathering yields']],
  ['Bloompuff', 201, 500, 'Basic', "Nature's Blessing", ['Flowers bloom around them', 'Allies regenerate energy']],
  ['Grandpuff', 501, 1000, 'Basic', 'Wise Guidance', ['Grants XP bonuses', 'Unlocks mentoring quests']],
  /* Ancient ages */
  ['Starpuff', 1001, 5000, 'Ancient', 'Falling Star', ['Reveals treasures', 'Summons starlight']],
  ['Ancient Puff', 5001, 8999, 'Ancient', 'Ancient Memory', ['Reveals hidden ruins', 'Finds forgotten artifacts']],
  ['Eternal Puff', 9000, 14999, 'Ancient', 'Timeless Spirit', ['Ages slowly', 'Removes status effects']],
  /* Mythic ages */
  ['Celestial Puff', 15000, 24999, 'Mythic', 'Celestial Wings', ['Temporary flight', 'Access sky islands']],
  ['Astral Puff', 25000, 49999, 'Mythic', 'Astral Projection', ['Explore remotely', 'Scout distant locations']],
  ['Void Puff', 50000, 99999, 'Mythic', 'Shadow Slip', ['Pass through barriers', 'Teleport short distances']],
  ['Genesis Puff', 100000, 249999, 'Mythic', 'Life Seed', ['Instantly create trees', 'Restore nature']],
  /* Legendary ages */
  ['Epoch Puff', 250000, 499999, 'Legendary', 'Time Echo', ['View area history', 'Reveal past events']],
  ['Infinity Puff', 500000, 999999, 'Legendary', 'Endless Energy', ['Unlimited sprint', 'Infinite stamina bursts']],
  /* Millionth-age ascensions */
  ['Origin Puff', 1000000, 1999999, 'Ascension', 'Creation Touch', ['Instantly crafts basic items', 'Reveals hidden resources']],
  ['Forest Sovereign', 2000000, 2999999, 'Ascension', 'Forest Birth', ['Creates forests instantly', 'Summons woodland companions']],
  ['River Sovereign', 3000000, 3999999, 'Ascension', 'Living Waters', ['Creates rivers and lakes', 'Controls water flow']],
  ['Mountain Sovereign', 4000000, 4999999, 'Ascension', 'Earthrise', ['Raises hills and mountains', 'Uncovers rare minerals']],
  ['Storm Sovereign', 5000000, 5999999, 'Ascension', 'Tempest Crown', ['Controls rain and lightning', 'Accelerates crop growth']],
  ['Season Sovereign', 6000000, 6999999, 'Ascension', 'Wheel of Seasons', ['Changes seasons at will', 'Unlocks seasonal events']],
  ['Sky Sovereign', 7000000, 7999999, 'Ascension', 'Kingdom of Clouds', ['Permanent flight', 'Creates floating islands']],
  ['Star Sovereign', 8000000, 8999999, 'Ascension', 'Constellation Command', ['Commands constellations', 'Calls meteor showers']],
  ['Galaxy Sovereign', 9000000, 9999999, 'Ascension', 'Realm Gateway', ['Opens portals between realms', 'Summons cosmic creatures']],
  /* Secret evolutions */
  ['Prime Puff', 10000000, 19999999, 'Secret', 'Prime Knowledge', ['Doubles village prosperity', 'Enhances all nearby Puffles']],
  ['Nebula Puff', 20000000, 29999999, 'Secret', 'Star Forge', ['Creates stars', 'Generates stardust resources']],
  ['Constellation Puff', 30000000, 39999999, 'Secret', 'Celestial Mapping', ['Rewrites star patterns', 'Unlocks celestial quests']],
  ['Black Hole Puff', 40000000, 49999999, 'Secret', 'Singularity Core', ['Compresses resources into rare materials', 'Teleports instantly']],
  ['Supernova Puff', 50000000, 99999999, 'Secret', 'Stellar Burst', ['Massive power burst', 'Instantly restores damaged biomes']],
  ['Omni Puff', 100000000, 999999999, 'Secret', 'Omnivision', ['Reveals everything on the map', 'Unlimited realm travel']],
  ['Cosmos Puff', 1000000000, 9999999999, 'Secret', 'Galaxy Creation', ['Creates galaxies', 'Generates star systems']],
  ['Dream Puff', 10000000000, 99999999999, 'Secret', 'Dreamwalk', ['Creates dream worlds', 'Shapes imagination realms']],
  ['Mythic Puff', 100000000000, 999999999999, 'Secret', 'Legend Awakening', ['Summons legendary beings', 'Doubles all stats']],
  ['Creator Puff', 1000000000000, 9999999999999, 'Secret', 'World Builder', ['Creates entire worlds from nothing', 'Generates species and biomes']],
  ['Sprite Hollow Guardian', 10000000000000, 99999999999999, 'Secret', 'Eternal Protection', ['Protects all realms simultaneously', 'Prevents disasters']],
  ['Worldheart Puff', 100000000000000, 999999999999999, 'Secret', 'Heart of Creation', ['Powers every magical source in Sprite Hollow', 'Restores dying worlds']],
  ['Multiverse Puff', 1000000000000000, 9999999999999999, 'Secret', 'Infinite Paths', ['Creates alternate universes', 'Travels between realities']],
  ['Infinity Puff Supreme', 10000000000000000, 99999999999999999, 'Secret', 'Infinite Existence', ['Exists in every universe', 'Uses powers simultaneously']],
  /* The one-of-a-kind age */
  ['First Puff', null, null, 'Divine', 'Origin of All', [
    'Possesses every previous ability',
    'Controls time, space, life, weather, dreams, stars and creation',
    'Revives entire worlds instantly',
    'Creates or removes realms',
    'Summons Ancient Spirits',
    'Unlocks Origin Hollow',
    'Passive 100% luck',
    'Passive friendship with all creatures',
    'Reality manipulation',
    'Cosmic resurrection',
    'Sprite Hollow Reborn prestige ability',
  ], true],
].map(([name, min, max, group, ability, effects, unique], index) => ({
  index: index + 1,
  key: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  name,
  min,
  max,
  group,
  ability,
  effects,
  unique: !!unique,
}));

/* A band is the age's own floor and ceiling; the table already stores both, so
   nothing has to reach into the next row or subtract one at quadrillion scale. */
PUFFLE_AGES.forEach((age) => {
  age.band = age.unique || age.min === null ? 'Age unknown' : `${puffleAgeNumber(age.min)}–${puffleAgeNumber(age.max)}`;
});

function puffleAgeUnit(n, size, suffix) {
  return `${parseFloat((n / size).toFixed(1))}${suffix}`;
}

function puffleAgeNumber(value) {
  const n = Number(value) || 0;
  /* Past sextillions a suffix stops reading as a year count, so the magnitude
     keeps its mantissa instead of rounding 9×10^23 up to 10^24. */
  if (n >= 1e21) {
    const exponent = Math.floor(Math.log10(n));
    return `${parseFloat((n / (10 ** exponent)).toFixed(1))}×10^${exponent}`;
  }
  if (n >= 1e18) return puffleAgeUnit(n, 1e18, 'Qi');
  if (n >= 1e15) return puffleAgeUnit(n, 1e15, 'Q');
  if (n >= 1e12) return puffleAgeUnit(n, 1e12, 'T');
  if (n >= 1e9) return puffleAgeUnit(n, 1e9, 'B');
  if (n >= 1e6) return puffleAgeUnit(n, 1e6, 'M');
  if (n >= 1000) return n.toLocaleString('en-US');
  return String(n);
}

/* Age by level: the last band the level has reached. The First Puff has no band,
   so it is never returned here - it is the one-of-a-kind age. */
function puffleAgeFor(level) {
  const n = Math.max(0, Math.floor(Number(level) || 0));
  let found = PUFFLE_AGES[0];
  for (const age of PUFFLE_AGES) {
    if (age.unique || age.min === null) continue;
    if (n < age.min) break;
    found = age;
  }
  return found;
}

/* ---- Ultra-Ascended ranks beyond First Puff --------------------------------
   The setting keeps climbing after the First Puff: rank 26 is 2nd Puff, rank 27
   the 3rd, up to rank 9,000,024 (the Last Puff). Ranks are not stored, only
   computed, and each carries the same +1% per rank bonus rule. */
const PUFFLE_ULTRA_FIRST = 26;
const PUFFLE_ULTRA_LAST = 9000024;
const PUFFLE_ULTRA_STEP_YEARS = 1e17; /* one rank per 100 quadrillion years */
const PUFFLE_CREATION_TIERS = ['Forest Creator', 'River Creator', 'Mountain Creator', 'Sky Creator', 'Star Creator', 'Galaxy Creator', 'Universe Creator', 'Multiverse Creator', 'Sprite Hollow Architect'];
const PUFFLE_SMALL_ORDINALS = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth'];

function puffleOrdinal(n) {
  const value = Math.max(1, Math.floor(Number(n) || 1));
  if (value < PUFFLE_SMALL_ORDINALS.length) return PUFFLE_SMALL_ORDINALS[value];
  const rest = value % 100;
  const suffix = rest >= 11 && rest <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[value % 10] || 'th');
  return `${value.toLocaleString('en-US')}${suffix}`;
}

function puffleUltraRank(rank) {
  const r = Math.max(PUFFLE_ULTRA_FIRST, Math.min(PUFFLE_ULTRA_LAST, Math.floor(Number(rank) || PUFFLE_ULTRA_FIRST)));
  const step = r - PUFFLE_ULTRA_FIRST + 1; /* first ultra rank is the 2nd Puff */
  const years = PUFFLE_ULTRA_STEP_YEARS * step;
  const creationTier = Math.floor(r / 1000000) - 1;
  return {
    rank: r,
    name: r === PUFFLE_ULTRA_LAST ? 'The Last Puff' : `${puffleOrdinal(step + 1)} Puff`,
    years,
    band: `${puffleAgeNumber(years)}+`,
    bonuses: {
      luck: step,
      friendship: step,
      harvest: step,
      speed: step,
      abilityPoints: step,
    },
    unlocks: {
      aura: r % 100 === 0,
      biome: r % 1000 === 0,
      weather: r % 10000 === 0,
      realm: r % 100000 === 0,
      creationTier: r % 1000000 === 0 ? (PUFFLE_CREATION_TIERS[creationTier] || null) : null,
    },
  };
}

if (typeof window !== 'undefined') {
  window.PUFFLE_COSMOS = {
    counts: cosmosCounts,
    family: cosmosFamily,
    world: cosmosWorld,
    galaxy: cosmosGalaxy,
    dish: cosmosDish,
    power: cosmosPower,
    favourite: cosmosFavourite,
    elements: COSMOS_ELEMENTS,
    personalities: COSMOS_PERSONALITIES,
    kinds: COSMOS_DISH_KINDS,
    ages: PUFFLE_AGES,
    ageFor: puffleAgeFor,
    ageGroups: PUFFLE_AGE_GROUPS,
    ultraRank: puffleUltraRank,
    ultraFirst: PUFFLE_ULTRA_FIRST,
    ultraLast: PUFFLE_ULTRA_LAST,
    creationTiers: PUFFLE_CREATION_TIERS,
  };
}
