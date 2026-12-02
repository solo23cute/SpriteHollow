/* The Puffverse — a 1,000-species founding catalog with an endless frontier.
 *
 * The point of this file is that no species is hand-written. Every entry is a
 * pure function of its ID: the same #0427 is the same name, family, region,
 * tier, palette and lore on every device and every run, and asking for #1500
 * mints a new species instead of failing. That is what makes the catalog
 * extendable forever without a 1,000-row table, and why it can be tested as
 * data rather than as copy.
 *
 * Everything it invents hangs off the world that already exists:
 *   - the 25 families map onto real ELEMENTS, so a species can be drawn with
 *     the game's own art instead of imaginary assets;
 *   - the 9 tiers carry the SPEC's population quota (400/250/150/100/60/25/10/4/1)
 *     and the colour rule each tier follows;
 *   - the 11 regions are the world map, and each family calls one home.
 *
 * Names are coined from the family's own syllables in a fixed order, one
 * sequence per family, so the catalog is stable and no name repeats.
 */

const PUFFVERSE_FOUNDING = 1000;
/* Thousands of frontier species are useful; a million is a frozen tab. An ID
   past this cap is refused loudly rather than built. */
const PUFFVERSE_MAX = PUFFVERSE_FOUNDING + 9000;
const PUFFVERSE_NAME_ENDS = ['puff', 'fluff', 'nib', 'oodle', 'ibble', 'mallow', 'bun', 'whisk', 'tail', 'bee'];
/* A bridge is only needed once a family has spent all 50 root x end pairs, and
   only between two consonants: a vowel-ending root takes a consonant
   (Omegalpuff), a consonant-ending root a vowel (Starapuff), and a
   vowel-initial ending needs none at all (Endlessoodle). Ten of each open 400
   clean names per family, which covers every species the #10000 cap can mint. */
const PUFFVERSE_NAME_MIDS = ['l', 'r', 'n', 'v', 'z', 'k', 'm', 'd', 'g', 'b'];
const PUFFVERSE_NAME_BRIDGES = ['a', 'e', 'i', 'o', 'u', 'ya', 'wa', 'ia', 'yo', 'we'];

/* Coin the family's `ordinal`-th name: root x end pairs first, then a consonant
   between root and end, then a letter suffix. Enumerating per family rather
   than per ID is what keeps names distinct and short - 40 species cannot
   exhaust 50 pairs, so every founding name is two clean syllables (Starpuff)
   and the frontier continues where the founding set stopped (Omegalpuff). */
function puffverseCoinedName(family, ordinal) {
  const roots = family.roots;
  const ends = PUFFVERSE_NAME_ENDS;
  const pairs = roots.length * ends.length;
  /* Each family starts its endings at a different point, so IDs 25 apart (the
     same ordinal in the family) do not all rhyme: without the shift, every
     block of 25 species shares one ending (Moonwhisk, Petalwhisk, ...). */
  const phase = PUFFVERSE_FAMILY_ORDER.get(family.key) || 0;
  if (ordinal < pairs) {
    return roots[ordinal % roots.length] + ends[(Math.floor(ordinal / roots.length) + phase) % ends.length];
  }
  const deep = ordinal - pairs;
  const root = roots[deep % roots.length];
  const end = ends[(Math.floor(deep / roots.length) + phase) % ends.length];
  if (/^[aeiou]/i.test(end)) return root + end;
  const pool = /[aeiou]$/i.test(root) ? PUFFVERSE_NAME_MIDS : PUFFVERSE_NAME_BRIDGES;
  const bridge = pool[Math.floor(deep / (roots.length * ends.length)) % pool.length];
  return root + bridge + end;
}

const PUFFVERSE_REGIONS = [
  { key: 'cosmic-crown', name: 'Cosmic Crown', icon: '🌌', accent: '#8ab4ff', place: 'in the Cosmic Crown' },
  { key: 'sky-kingdom', name: 'Sky Kingdom', icon: '☁️', accent: '#9fd6ff', place: 'above the Sky Kingdom' },
  { key: 'aurora-peaks', name: 'Aurora Peaks', icon: '🌠', accent: '#7ef0c8', place: 'on the Aurora Peaks' },
  { key: 'blossom-realm', name: 'Blossom Realm', icon: '🌿', accent: '#8fd98f', place: 'in the Blossom Realm' },
  { key: 'thunder-frontier', name: 'Thunder Frontier', icon: '⚡', accent: '#ffd75e', place: 'along the Thunder Frontier' },
  { key: 'sweetopia', name: 'Sweetopia', icon: '🍭', accent: '#ff9ec4', place: 'in Sweetopia' },
  { key: 'emberlands', name: 'Emberlands', icon: '🔥', accent: '#ff8a5c', place: 'in the Emberlands' },
  { key: 'dreamwood', name: 'Dreamwood', icon: '🌙', accent: '#b39dff', place: 'in the Dreamwood' },
  { key: 'crystal-tundra', name: 'Crystal Tundra', icon: '❄️', accent: '#8fe4f0', place: 'across the Crystal Tundra' },
  { key: 'sapphire-ocean', name: 'Sapphire Ocean', icon: '🌊', accent: '#5aa9e6', place: 'in the Sapphire Ocean' },
  { key: 'nexus-dimension', name: 'Nexus Dimension', icon: '🌀', accent: '#c9a7ff', place: 'inside the Nexus Dimension' },
];

/* Nine tiers, in ascending rarity, with the exact population the spec gives.
   `rule` is the colour law the tier's species obey. */
const PUFFVERSE_TIERS = [
  /* `price` is Stardust for one egg of that tier; `egg` is the shell it is sold
     in. Rulers carry their own crown price (see PUFFVERSE_RULERS), which
     overrides the tier, so #1000 is priced once, in one place. */
  { key: 'common', name: 'Common', stars: 1, population: 400, accent: '#a8896b', rule: 'Earth colours', price: 45, egg: 'common' },
  { key: 'uncommon', name: 'Uncommon', stars: 2, population: 250, accent: '#7fb069', rule: 'Nature colours', price: 70, egg: 'clover' },
  { key: 'rare', name: 'Rare', stars: 3, population: 150, accent: '#5aa9e6', rule: 'Crystal colours', price: 135, egg: 'prism' },
  { key: 'epic', name: 'Epic', stars: 4, population: 100, accent: '#a06cd5', rule: 'Neon colours', price: 210, egg: 'opal' },
  { key: 'legendary', name: 'Legendary', stars: 5, population: 60, accent: '#ef6f6c', rule: 'Elemental glow', price: 320, egg: 'mythic' },
  { key: 'mythic', name: 'Mythic', stars: 6, population: 25, accent: '#f4b942', rule: 'Rainbow colours', price: 480, egg: 'mythic' },
  { key: 'ancient', name: 'Ancient', stars: 7, population: 10, accent: '#4dd0e1', rule: 'Galaxy colours', price: 700, egg: 'mythic' },
  { key: 'cosmic', name: 'Cosmic', stars: 8, population: 4, accent: '#8ab4ff', rule: 'Living light', price: 950, egg: 'mythic' },
  { key: 'creator', name: 'Creator', stars: 9, population: 1, accent: '#ffffff', rule: 'Constantly shifting colours', price: 2500, egg: 'mythic' },
];

/* The growth ladder from the spec. A tier decides how far a species may climb:
   everyone reaches Elder, Legendary and above reach Titan, Mythic and above
   reach their Mythic form. */
const PUFFVERSE_FORMS = [
  { key: 'baby', name: 'Baby', level: 1, note: 'Tiny fluff ball with one basic power' },
  { key: 'sprite', name: 'Sprite', level: 10, note: 'Learns the elemental power of its family' },
  { key: 'guardian', name: 'Guardian', level: 25, note: 'Protects the habitat it calls home' },
  { key: 'elder', name: 'Elder', level: 100, note: 'Leads its species' },
  { key: 'titan', name: 'Titan', level: 500, note: 'Region boss' },
  { key: 'mythic', name: 'Mythic', level: 2500, note: 'Only a few of these exist' },
];

/* 25 families. `element` is a real key in ELEMENTS, so the art exists; the two
   families that share one share a palette, not a species. */
const PUFFVERSE_FAMILIES = [
  { key: 'celestuff', name: 'Celestuff', icon: '✨', region: 'cosmic-crown', element: 'radiant', accent: '#cbd5ff', accent2: '#8ab4ff', trait: 'charts the sky from a nest of starlight', roots: ['Star', 'Moon', 'Comet', 'Nebula', 'Sol'] },
  { key: 'bloom', name: 'Bloom', icon: '🌸', region: 'blossom-realm', element: 'bloom', accent: '#8fd98f', accent2: '#f4a6c8', trait: 'grows a garden wherever it sleeps', roots: ['Fern', 'Petal', 'Rosy', 'Moss', 'Briar'] },
  { key: 'volt', name: 'Volt', icon: '⚡', region: 'thunder-frontier', element: 'volt', accent: '#ffd75e', accent2: '#fff3a8', trait: 'stores a storm in its fluff', roots: ['Zap', 'Spark', 'Volt', 'Jolt', 'Amp'] },
  { key: 'frost', name: 'Frost', icon: '❄️', region: 'crystal-tundra', element: 'frost', accent: '#8fe4f0', accent2: '#dff7ff', trait: 'leaves a lace of ice behind it', roots: ['Snow', 'Frost', 'Glacier', 'Flurry', 'Icicle'] },
  { key: 'ember', name: 'Ember', icon: '🔥', region: 'emberlands', element: 'ember', accent: '#ff8a5c', accent2: '#ffd166', trait: 'hatches warm and never cools', roots: ['Ember', 'Cinder', 'Magma', 'Blaze', 'Scorch'] },
  { key: 'dream', name: 'Dream', icon: '🌙', region: 'dreamwood', element: 'dream', accent: '#b39dff', accent2: '#ffe6a7', trait: 'collects the dreams of other sprites', roots: ['Dream', 'Drowse', 'Lull', 'Reverie', 'Snooze'] },
  { key: 'void', name: 'Void', icon: '🕳️', region: 'cosmic-crown', element: 'shadow', accent: '#8b7bd8', accent2: '#2b2140', trait: 'opens a small door to somewhere else', roots: ['Void', 'Umbra', 'Rift', 'Gloom', 'Null'] },
  { key: 'tidal', name: 'Tidal', icon: '🌊', region: 'sapphire-ocean', element: 'tide', accent: '#5aa9e6', accent2: '#a8e6ff', trait: 'carries a tide in its belly', roots: ['Tide', 'Coral', 'Wave', 'Brine', 'Reef'] },
  { key: 'candy', name: 'Candy', icon: '🍭', region: 'sweetopia', element: 'candy', accent: '#ff9ec4', accent2: '#fff0b8', trait: 'smells faintly of whatever it last ate', roots: ['Sugar', 'Taffy', 'Fudge', 'Gumdrop', 'Sherbet'] },
  { key: 'sky', name: 'Sky', icon: '☁️', region: 'sky-kingdom', element: 'cloud', accent: '#9fd6ff', accent2: '#f2fbff', trait: 'floats a little higher than it means to', roots: ['Cloud', 'Breeze', 'Gust', 'Zephyr', 'Mist'] },
  { key: 'crystal', name: 'Crystal', icon: '💎', region: 'crystal-tundra', element: 'crystal', accent: '#8fe4f0', accent2: '#e6d7ff', trait: 'grows a new facet for every year', roots: ['Quartz', 'Prism', 'Geode', 'Shard', 'Opal'] },
  { key: 'jungle', name: 'Jungle', icon: '🌴', region: 'blossom-realm', element: 'frog', accent: '#6fbf73', accent2: '#ffe066', trait: 'knows every branch in the canopy', roots: ['Vine', 'Canopy', 'Mango', 'Orchid', 'Jaguar'] },
  { key: 'desert', name: 'Desert', icon: '🏜️', region: 'emberlands', element: 'earth', accent: '#e3b778', accent2: '#ffd9a0', trait: 'sleeps through the hottest noon', roots: ['Dune', 'Cactus', 'Mirage', 'Dust', 'Sirocco'] },
  { key: 'storm', name: 'Storm', icon: '🌩️', region: 'thunder-frontier', element: 'gale', accent: '#8fa8ff', accent2: '#c3f0ff', trait: 'wears the weather it just came through', roots: ['Thunder', 'Squall', 'Tempest', 'Bolt', 'Cyclone'] },
  { key: 'music', name: 'Music', icon: '🎵', region: 'sweetopia', element: 'jazz', accent: '#ffb86b', accent2: '#ffe9c7', trait: 'hums the song of the place it was hatched', roots: ['Melody', 'Chime', 'Tempo', 'Lyric', 'Basso'] },
  { key: 'tech', name: 'Tech', icon: '🤖', region: 'thunder-frontier', element: 'megaman', accent: '#7fe0d0', accent2: '#b8c7ff', trait: 'tinkers with anything left alone', roots: ['Circuit', 'Gear', 'Pixel', 'Servo', 'Widget'] },
  { key: 'spirit', name: 'Spirit', icon: '👻', region: 'dreamwood', element: 'ghost', accent: '#c9b8ff', accent2: '#f0e8ff', trait: 'is only half in the room', roots: ['Wisp', 'Phantom', 'Haunt', 'Soul', 'Shade'] },
  { key: 'dino', name: 'Dino', icon: '🦕', region: 'blossom-realm', element: 'klombo', accent: '#9ccc65', accent2: '#dcedc8', trait: 'remembers a much older forest', roots: ['Raptor', 'Claw', 'Fossil', 'Roar', 'Rex'] },
  { key: 'dragon', name: 'Dragon', icon: '🐉', region: 'emberlands', element: 'dragon', accent: '#ff7a59', accent2: '#ffd166', trait: 'guards a hoard of one small thing', roots: ['Drake', 'Wyrm', 'Scale', 'Fume', 'Talon'] },
  { key: 'aurora', name: 'Aurora', icon: '🌠', region: 'aurora-peaks', element: 'aura', accent: '#7ef0c8', accent2: '#c7a6ff', trait: 'paints the sky when it stretches', roots: ['Aurora', 'Borealis', 'Lumine', 'Veil', 'Glimmer'] },
  { key: 'time', name: 'Time', icon: '⏳', region: 'nexus-dimension', element: 'zeropoint', accent: '#c9a7ff', accent2: '#8fe4f0', trait: 'arrives slightly before itself', roots: ['Tick', 'Chrono', 'Hour', 'Echo', 'Lapse'] },
  { key: 'space', name: 'Space', icon: '🪐', region: 'cosmic-crown', element: 'normal', accent: '#8ab4ff', accent2: '#2b2140', trait: 'drifts between two quiet stars', roots: ['Orbit', 'Astro', 'Lunar', 'Quasar', 'Pulsar'] },
  { key: 'royal', name: 'Royal', icon: '👑', region: 'sky-kingdom', element: 'crown', accent: '#ffd75e', accent2: '#fff6c9', trait: 'holds court over a very small kingdom', roots: ['Regal', 'Crown', 'Scepter', 'Throne', 'Baron'] },
  { key: 'chaos', name: 'Chaos', icon: '🌀', region: 'nexus-dimension', element: 'punk', accent: '#ff7ad9', accent2: '#7fffe1', trait: 'does the one thing nobody predicted', roots: ['Chaos', 'Jumble', 'Ruckus', 'Fizz', 'Mayhem'] },
  { key: 'infinity', name: 'Infinity', icon: '♾️', region: 'nexus-dimension', element: 'radiant', accent: '#ffffff', accent2: '#8ab4ff', trait: 'holds every colour at once', roots: ['Omega', 'Aeon', 'Eon', 'Endless', 'Boundless'] },
];

/* A family's position decides where its endings start, so neighbouring IDs do
   not share a syllable. */
const PUFFVERSE_FAMILY_ORDER = new Map(PUFFVERSE_FAMILIES.map((family, index) => [family.key, index]));

/* The four cosmic rulers are canon, not generated: their IDs, names, families,
   courts, powers and the crown price each one costs to hatch. */
const PUFFVERSE_RULERS = {
  997: { name: 'Auroruff', family: 'aurora', court: 'Aurora Peaks', price: 1200, power: 'Controls every colour the sky can hold.' },
  998: { name: 'Eclipsebun', family: 'void', court: 'Eclipse Citadel', price: 1200, power: 'Balances light and darkness without choosing a side.' },
  999: { name: 'Chronofloof', family: 'time', court: 'Time Citadel', price: 1500, power: 'Walks any hour it likes, including ones that never happened.' },
  1000: { name: 'Infinity Puff', family: 'infinity', court: 'Nexus Dimension', price: 2500, power: 'Copies any power from the other 999 species; its colour never settles.' },
};

const PUFFVERSE_LORE_TAIL = [
  'Keepers say it hums when the sky is about to change.',
  'It has never been seen asleep, only pretending.',
  'A single one has been known to reorganise a whole shelf of eggs.',
  'Its fluff keeps the temperature of the last good day.',
  'It follows anyone who whistles the right three notes.',
];

function puffverseMix(seed) {
  let value = (Number(seed) || 0) >>> 0;
  value ^= value >>> 16;
  value = Math.imul(value, 0x7feb352d) >>> 0;
  value ^= value >>> 15;
  value = Math.imul(value, 0x846ca68b) >>> 0;
  value ^= value >>> 16;
  return value >>> 0;
}

function puffverseHash(id, salt) {
  return puffverseMix(puffverseMix(id) + (Number(salt) || 0) * 2654435761);
}

function puffverseNumber(id) {
  return '#' + String(id).padStart(4, '0');
}

/* Tier by population block: the spec's table is the authority, so the first 400
   IDs are Common and the last one is the Creator. Frontier IDs (past 1,000)
   cycle through the same nine tiers so an endless catalog still has rarity. */
function puffverseTierIndex(id) {
  if (id > PUFFVERSE_FOUNDING) return (id - PUFFVERSE_FOUNDING - 1) % PUFFVERSE_TIERS.length;
  let floor = 1;
  for (let index = 0; index < PUFFVERSE_TIERS.length; index += 1) {
    const ceiling = floor + PUFFVERSE_TIERS[index].population - 1;
    if (id <= ceiling) return index;
    floor = ceiling + 1;
  }
  return PUFFVERSE_TIERS.length - 1;
}

function puffverseFamilyFor(id) {
  const ruler = PUFFVERSE_RULERS[id];
  if (ruler) return PUFFVERSE_FAMILIES.find((family) => family.key === ruler.family) || PUFFVERSE_FAMILIES[0];
  return PUFFVERSE_FAMILIES[(id - 1) % PUFFVERSE_FAMILIES.length];
}

function puffverseFormsFor(tierIndex) {
  const depth = tierIndex >= 5 ? 6 : tierIndex >= 4 ? 5 : 4;
  return PUFFVERSE_FORMS.slice(0, depth);
}

/* Builds one entry from its ID alone. `name` is passed in because the coin
   order depends on which names are already taken. */
function puffverseEntry(id, name) {
  const tierIndex = puffverseTierIndex(id);
  const tier = PUFFVERSE_TIERS[tierIndex];
  const family = puffverseFamilyFor(id);
  const region = PUFFVERSE_REGIONS.find((row) => row.key === family.region) || PUFFVERSE_REGIONS[0];
  const ruler = PUFFVERSE_RULERS[id] || null;
  const seed = puffverseHash(id, 7);
  const forms = puffverseFormsFor(tierIndex).map((form) => ({ key: form.key, name: form.name, level: form.level }));
  const lore = ruler
    ? `${name} ${ruler.power} It holds court at the ${ruler.court}.`
    : `${name} ${family.trait} ${region.place}. ${PUFFVERSE_LORE_TAIL[seed % PUFFVERSE_LORE_TAIL.length]}`;
  return {
    id,
    number: puffverseNumber(id),
    price: ruler ? (ruler.price || 0) : (tier.price || 0),
    eggTier: tier.egg || 'common',
    name,
    family: family.key,
    familyName: family.name,
    familyIcon: family.icon,
    region: region.key,
    regionName: region.name,
    regionIcon: region.icon,
    tier: tier.key,
    tierName: tier.name,
    stars: tier.stars,
    tierRule: tier.rule,
    element: family.element,
    palette: { primary: family.accent, secondary: family.accent2 },
    stat: {
      power: Math.min(99, 12 + tierIndex * 9 + (seed % 9)),
      care: 1 + (puffverseHash(id, 11) % 5),
      bond: 1 + (puffverseHash(id, 13) % 5),
      shine: 10 + (puffverseHash(id, 17) % 90),
    },
    forms,
    lore,
    ruler: !!ruler,
    court: ruler ? ruler.court : null,
    power: ruler ? ruler.power : null,
  };
}

/* The catalog is filled in ID order so the used-name set is meaningful. A
   collision steps to the next syllable pair; every step is deterministic, so
   two players build the same names. */
const PUFFVERSE_CATALOG = [];
const PUFFVERSE_TAKEN = new Set(Object.values(PUFFVERSE_RULERS).map((ruler) => ruler.name));
/* How many names each family has coined, so the next species continues that
   family's own sequence instead of restarting it. */
const PUFFVERSE_FAMILY_MINTED = {};

function puffverseEnsure(limit) {
  const target = Math.max(0, Math.floor(Number(limit) || 0));
  while (PUFFVERSE_CATALOG.length < target) {
    const id = PUFFVERSE_CATALOG.length + 1;
    const family = puffverseFamilyFor(id);
    const ruler = PUFFVERSE_RULERS[id];
    let name = ruler ? ruler.name : '';
    if (!name) {
      const minted = PUFFVERSE_FAMILY_MINTED[family.key] || 0;
      for (let attempt = 0; attempt < 60; attempt += 1) {
        const candidate = puffverseCoinedName(family, minted + attempt);
        if (!PUFFVERSE_TAKEN.has(candidate)) {
          name = candidate;
          break;
        }
      }
      PUFFVERSE_FAMILY_MINTED[family.key] = minted + 1;
      if (!name) name = `${family.name}${puffverseNumber(id)}`;
    }
    PUFFVERSE_TAKEN.add(name);
    PUFFVERSE_CATALOG.push(puffverseEntry(id, name));
  }
  return PUFFVERSE_CATALOG;
}

/* Every species with a price is sellable, crowns included. A species with no
   price is refused rather than given away. */
function puffverseHatchable(entry) {
  return !!entry && Number(entry.price) > 0;
}

/* How many of each species the Hollow holds, read from the sprites so there
   is no second dex to keep in sync. */
function puffverseOwned() {
  const counts = {};
  if (typeof state === 'undefined' || !Array.isArray(state.sprites)) return counts;
  state.sprites.forEach((sprite) => {
    const id = Math.floor(Number(sprite && sprite.speciesId) || 0);
    if (id > 0) counts[id] = (counts[id] || 0) + 1;
  });
  return counts;
}

function puffverseSpecies(id) {
  const index = Math.max(1, Math.floor(Number(id) || 0));
  if (index > PUFFVERSE_MAX) {
    throw new RangeError(`Puffverse species #${index} is past the minted frontier (#${PUFFVERSE_MAX}).`);
  }
  return puffverseEnsure(index)[index - 1];
}

/* Always a snapshot: the backing array keeps growing as the frontier is minted,
   and a caller that held a reference would silently see later species appear. */
function puffverseCatalog(limit = PUFFVERSE_FOUNDING) {
  const size = Math.max(0, Math.floor(Number(limit) || 0));
  return puffverseEnsure(size).slice(0, size);
}

let puffverseTallyCache = null;

function puffverseTallies() {
  if (puffverseTallyCache) return puffverseTallyCache;
  const catalog = puffverseCatalog(PUFFVERSE_FOUNDING);
  const count = (key) => catalog.reduce((rows, entry) => {
    rows[entry[key]] = (rows[entry[key]] || 0) + 1;
    return rows;
  }, {});
  const byFamily = count('family');
  const byRegion = count('region');
  const byTier = count('tier');
  puffverseTallyCache = {
    total: catalog.length,
    families: PUFFVERSE_FAMILIES.map((family) => ({ key: family.key, name: family.name, icon: family.icon, count: byFamily[family.key] || 0 })),
    regions: PUFFVERSE_REGIONS.map((region) => ({ key: region.key, name: region.name, icon: region.icon, count: byRegion[region.key] || 0 })),
    tiers: PUFFVERSE_TIERS.map((tier) => ({ key: tier.key, name: tier.name, stars: tier.stars, count: byTier[tier.key] || 0 })),
  };
  return puffverseTallyCache;
}

/* One filter for the panel and the suite: tier, region and a name/#id query. */
function puffverseMatches(options = {}) {
  const tier = options.tier && options.tier !== 'all' ? String(options.tier) : '';
  const region = options.region && options.region !== 'all' ? String(options.region) : '';
  const family = options.family && options.family !== 'all' ? String(options.family) : '';
  const raw = String(options.query || '').trim();
  const query = raw.toLowerCase();
  const passes = (entry) => (!tier || entry.tier === tier)
    && (!region || entry.region === region)
    && (!family || entry.family === family);
  /* A #number past the founding set names a frontier species directly. */
  const frontierId = /^#?\d{1,5}$/.test(raw) ? Number(raw.replace('#', '')) : 0;
  if (frontierId > PUFFVERSE_FOUNDING && frontierId <= PUFFVERSE_MAX) {
    const entry = puffverseSpecies(frontierId);
    return passes(entry) ? [entry] : [];
  }
  return puffverseCatalog(PUFFVERSE_FOUNDING).filter((entry) => {
    if (!passes(entry)) return false;
    if (!query) return true;
    return entry.name.toLowerCase().includes(query) || entry.number.includes(query) || String(entry.id) === query.replace('#', '');
  });
}

/* The tables are canon: freeze them so no screen can edit the catalog. */
[PUFFVERSE_REGIONS, PUFFVERSE_TIERS, PUFFVERSE_FAMILIES, PUFFVERSE_FORMS,
  PUFFVERSE_NAME_ENDS, PUFFVERSE_NAME_MIDS, PUFFVERSE_NAME_BRIDGES].forEach((table) => Object.freeze(table));
Object.values(PUFFVERSE_RULERS).forEach((ruler) => Object.freeze(ruler));

if (typeof window !== 'undefined') {
  window.PUFFVERSE = {
    founding: PUFFVERSE_FOUNDING,
    regions: PUFFVERSE_REGIONS,
    families: PUFFVERSE_FAMILIES,
    tiers: PUFFVERSE_TIERS,
    forms: PUFFVERSE_FORMS,
    species: puffverseSpecies,
    hatchable: puffverseHatchable,
    owned: puffverseOwned,
    catalog: puffverseCatalog,
    tallies: puffverseTallies,
    matches: puffverseMatches,
  };
}
