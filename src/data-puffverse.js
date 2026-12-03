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

/* The 9,000-species frontier is three named lines in strict rotation, so it is
   exactly 3,000 Puffles, 3,000 Muffles and 3,000 Ruffles rather than one list
   with a word on the end. Each line owns its own ten name endings (so the same
   family ordinal coins three different names), its own accent colour for the
   second half of the palette, and its own silhouette note for the row. The
   1,000 founding species keep the ten canon endings and take no line: their
   names are pinned by the catalog fingerprint. */
const PUFFVERSE_LINES = [
  {
    key: 'puffle', name: 'Puffle', icon: '🐾', accent: '#ffe6a7',
    note: 'cloud-soft, round and weightless',
    ends: ['puff', 'fluff', 'puffle', 'puffin', 'poof', 'floof', 'puffet', 'puffly', 'fluffet', 'puffball'],
  },
  {
    key: 'muffle', name: 'Muffle', icon: '🧣', accent: '#c7d4ff',
    note: 'wrapped to the ears in its own fluff',
    ends: ['muff', 'muffle', 'muffin', 'muffet', 'muffly', 'muffball', 'muffkin', 'muffoon', 'muffs', 'mumph'],
  },
  {
    key: 'ruffle', name: 'Ruffle', icon: '🌾', accent: '#ffc7d8',
    note: 'wears a ruff of standing fur',
    ends: ['ruff', 'ruffle', 'ruffet', 'ruffly', 'ruffball', 'ruffkin', 'ruffoon', 'ruffs', 'rufflet', 'ruffleback'],
  },
];

/* Founding IDs have no line. Frontier IDs take the three in rotation, which is
   what makes the split exactly even. */
function puffverseLineFor(id) {
  if (id <= PUFFVERSE_FOUNDING) return null;
  return PUFFVERSE_LINES[(id - PUFFVERSE_FOUNDING - 1) % PUFFVERSE_LINES.length];
}

/* Coin the family's `ordinal`-th name: root x end pairs first, then a consonant
   between root and end, then a letter suffix. Enumerating per family rather
   than per ID is what keeps names distinct and short - 40 species cannot
   exhaust 50 pairs, so every founding name is two clean syllables (Starpuff)
   and the frontier continues where the founding set stopped (Omegalpuff). */
function puffverseCoinedName(family, ordinal, lineKey) {
  const roots = family.roots;
  /* A frontier line brings its own ten endings; the founding set keeps the
     canon ten so its pinned names do not move. */
  const line = lineKey ? PUFFVERSE_LINES.find((row) => row.key === lineKey) : null;
  const ends = line ? line.ends : PUFFVERSE_NAME_ENDS;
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
  /* `price` is Stardust for one egg of that tier and `egg` is the shell it is
     sold in. Crowns are not sold at all (see PUFFVERSE_RULERS), so their entry
     price is zero and no tier price applies to them. */
  { key: 'common', name: 'Common', stars: 1, population: 400, rule: 'Earth colours', price: 45, egg: 'common' },
  { key: 'uncommon', name: 'Uncommon', stars: 2, population: 250, rule: 'Nature colours', price: 70, egg: 'clover' },
  { key: 'rare', name: 'Rare', stars: 3, population: 150, rule: 'Crystal colours', price: 135, egg: 'prism' },
  { key: 'epic', name: 'Epic', stars: 4, population: 100, rule: 'Neon colours', price: 210, egg: 'opal' },
  { key: 'legendary', name: 'Legendary', stars: 5, population: 60, rule: 'Elemental glow', price: 320, egg: 'mythic' },
  { key: 'mythic', name: 'Mythic', stars: 6, population: 25, rule: 'Rainbow colours', price: 480, egg: 'mythic' },
  { key: 'ancient', name: 'Ancient', stars: 7, population: 10, rule: 'Galaxy colours', price: 700, egg: 'mythic' },
  { key: 'cosmic', name: 'Cosmic', stars: 8, population: 4, rule: 'Living light', price: 950, egg: 'mythic' },
  { key: 'creator', name: 'Creator', stars: 9, population: 1, rule: 'Constantly shifting colours', price: 2500, egg: 'mythic' },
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

/* 26 families. `element` is a real key in ELEMENTS, so the art exists; the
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
  /* Two elements in one coat: the fur is frost, the core is ember. The element
     stays `frost` because every sprite is drawn from one element; the hybrid
     reads from the palette instead, which is what the row and the portrait
     actually show. */
  { key: 'winterfire', name: 'Winterfire', icon: '❄️🔥', region: 'crystal-tundra', element: 'frost', accent: '#a8ecff', accent2: '#ff9d4d', trait: 'burns cold and freezes warm', roots: ['Winter', 'Frost', 'Cinder', 'Chill', 'Sleet'] },
];

/* A family's position decides where its endings start, so neighbouring IDs do
   not share a syllable. */
const PUFFVERSE_FAMILY_ORDER = new Map(PUFFVERSE_FAMILIES.map((family, index) => [family.key, index]));

/* The four cosmic rulers are canon, not generated: their IDs, names, families,
   courts and powers. They are not sold - `need` is the court condition, the
   number of distinct species from the ruler's own family the Nest must keep
   before the crown will answer. A crown is earned, and the Creator asks for
   more of its court than the other three. */
const PUFFVERSE_RULERS = {
  997: { name: 'Auroruff', family: 'aurora', court: 'Aurora Peaks', need: 8, power: 'Controls every colour the sky can hold.' },
  998: { name: 'Eclipsebun', family: 'void', court: 'Eclipse Citadel', need: 8, power: 'Balances light and darkness without choosing a side.' },
  999: { name: 'Chronofloof', family: 'time', court: 'Time Citadel', need: 8, power: 'Walks any hour it likes, including ones that never happened.' },
  1000: { name: 'Infinity Puff', family: 'infinity', court: 'Nexus Dimension', need: 12, power: 'Copies any power from the other 999 species; its colour never settles.' },
};

/* Ten families carry five hand-written forms from the design doc - the same
   five-form spine the kits unlock on, one line per form. It hangs off the
   family, because a family is what was authored; the catalogue still generates
   each species' own rungs, so a species reads its family's forms beside them. */
const PUFFVERSE_AUTHORED_FORM_NAMES = ['Baby', 'Teen', 'Adult', 'Elder', 'Ascended'];
const PUFFVERSE_AUTHORED_FORMS = {
  dream: ['Drowsy puff, starry yawn', 'Dream-mist trail, half-lidded', 'Sleep-sigil halo, drifting', 'Nightmare-ward mantle, moon bed', "Walks in other people's dreams"],
  candy: ['Sugar-puff, gumdrop tail', 'Frosted stripes, candy horns', 'Sprinkle fluff, wrapper ruff', 'Gingerbread crown, syrup aura', 'Living confection, endless sweets'],
  jungle: ['Leaf-wrapped puff', 'Vine bracelets, frog-green tips', 'Canopy mantle, parrot feathers', 'Temple markings, moss beard', 'Walking rainforest, rain follows'],
  music: ['Humming puff, one-note tail', 'Bell ears, tapping paws', 'Clef markings, chord aura', "Conductor's mane, silent beat", 'Sings rooms into being'],
  tech: ['Brass puff with a winding key', 'Gear nubs, lit lens eye', 'Clockwork plates, antenna tail', 'Steam-vent mantle, copper crown', 'Self-winding machine, runs the workshop'],
  dino: ['Pebble-shell puff, tiny tail', 'First plates, blunt horn', 'Ridge plates, thumping tail', 'Bone crest, canyon stride', 'Gentle titan, footsteps like weather'],
  time: ['Hourglass puff, sand inside', 'Clock-hand ears, ticking glow', 'Gear halo, seconds trailing', 'Pendulum core, ages in its fur', 'Lives a minute ahead of everyone'],
  royal: ['Velvet puff, paper crown', 'Scepter tail, ermine trim', 'Crown jewels, throne-hum', 'Regal mantle, court of fluff', 'Crowned sovereign of a very small kingdom'],
  chaos: ['Wobbly puff, colours arguing', 'Random sparks, mismatched eyes', 'Reality hiccups around it', 'Impossible geometry, rule-breaking aura', 'Does the one thing nobody predicted'],
  space: ['Pebble with a thin ring', 'First orbit, comet tail', 'Ring system, vacuum hum', 'Nebula mantle, gravity well', 'Carries a small solar system'],
};

function puffverseFamilyForms(familyKey) {
  const rows = PUFFVERSE_AUTHORED_FORMS[familyKey];
  if (!rows) return null;
  return rows.map((text, index) => ({ name: PUFFVERSE_AUTHORED_FORM_NAMES[index], text }));
}

/* One table per concept: a tier is a row here, not four maps keyed by the same
   nine words. It carries everything a tier says about a creature - its slots
   and words, the title it earns at Ascended, and how much light it sheds in
   the list. The numbers stay in the core stat module, so this table can never
   disagree with a duel about what a tier is worth. */
const PUFFVERSE_RARITY = {
  common: { slots: 1, motes: 0, title: 'Keeper of the Hearth', passive: '+2% resource gathering', ultimate: 'Element burst I' },
  uncommon: { slots: 2, motes: 2, title: 'Warden of the Green', passive: '+5% gathering, +5% experience', ultimate: null },
  rare: { slots: 2, motes: 3, title: 'Shardbearer', passive: '+10% magic find, +10% bond growth', ultimate: null },
  epic: { slots: 2, motes: 4, title: 'Neon Oracle', passive: 'Double jump aura, bonus loot', ultimate: null },
  legendary: { slots: 3, motes: 5, title: 'Elemental Sovereign', passive: 'Nearby allies gain its buffs', ultimate: 'Elemental transformation' },
  mythic: { slots: 4, motes: 6, title: 'Terrain Whisperer', passive: 'Alters the terrain nearby', ultimate: 'Terrain awakening' },
  ancient: { slots: 4, motes: 8, title: 'Walker of Old Roads', passive: 'Leaves a trail the Hollow remembers', ultimate: 'Ancient awakening' },
  cosmic: { slots: 5, motes: 10, title: 'Skybender', passive: 'Bends weather and gravity a little', ultimate: 'Cosmic ascension' },
  creator: { slots: 5, motes: 12, title: 'Architect of Hollows', passive: 'Reality-tier effects: weather, portals, hidden places', ultimate: 'World ability' },
};
function puffverseRarity(tierKey) {
  const key = PUFFVERSE_RARITY[tierKey] ? tierKey : 'common';
  const row = PUFFVERSE_RARITY[key];
  return {
    key,
    modifier: Number(PUFFVERSE_TIER_MODIFIER[key]) || 0,
    slots: row.slots,
    motes: row.motes,
    title: row.title,
    passive: row.passive,
    ultimate: row.ultimate,
  };
}

/* Six allowed slots per family, unlocked by the five-form spine: the passive
   and the first ability at Baby, then one per form, and the ultimate at
   Ascended. Kits hang off the family rather than the species - 1,000 generated
   species cannot each hold a hand-written kit, and the family is what gives a
   creature its combat identity (Fire is DPS, Ice is control, Nature heals).
   The spine is the stat module's, so a slot and a stat block cannot disagree
   about what "Ascended" means. */
/* Canonical ability names, one vocabulary per slot. A family list may name an
   upgrade of an existing slot (Fire's Flame Dash / Fireball / Inferno Field /
   Phoenix Nova hang off A2 / A1 / A3 and the ultimate) but never a second base
   ability: the design doc records the mapping, and combat code reads this table. */
const PUFFVERSE_KITS = {
  fire: { name: 'Fire', icon: '🔥', role: 'DPS',
    passive: ['Warm Spark', '+5% fire damage'],
    slots: [['Ember Toss', 'Small fire projectile'], ['Flame Roll', 'Dash attack'], ['Fire Ring', 'Damages nearby enemies'], ['Burning Trail', 'Leaves fire behind']],
    ultimate: ['Inferno Burst', 'Massive explosion'] },
  ice: { name: 'Ice', icon: '❄️', role: 'Control',
    passive: ['Frost Fur', 'Resists fire damage'],
    slots: [['Ice Pebble', 'Ice projectile'], ['Frost Shield', 'Protective barrier'], ['Snow Drift', 'Slows enemies'], ['Ice Spikes', 'Ground trap']],
    ultimate: ['Blizzard Call', 'Summons a snowstorm'] },
  winterfire: { name: 'Winterfire', icon: '❄️🔥', role: 'Hybrid',
    passive: ['Frostflame', 'Fire and ice both gain power'],
    slots: [['Blue Flame', 'Frost damage'], ['Frozen Sparks', 'Slows attackers'], ['Flame Blizzard', 'Area attack'], ['Crystal Fire', 'Piercing attack']],
    ultimate: ['Frostfire Dominion', 'Elemental storm'] },
  nature: { name: 'Nature', icon: '🌿', role: 'Healer',
    passive: ['Natural Growth', 'Stronger healing'],
    slots: [['Seed Shot', 'Nature projectile'], ['Healing Dew', 'Team heal'], ['Vine Grab', 'Roots enemies'], ['Bloom Burst', 'Area heal']],
    ultimate: ['Forest Awakening', 'Summons giant flowers'] },
  water: { name: 'Water', icon: '🌊', role: 'Support',
    passive: ['Ocean Blessing', 'Faster healing'],
    slots: [['Bubble Shot', 'Water projectile'], ['Healing Wave', 'Team recovery'], ['Coral Shield', 'Damage absorption'], ['Sea Burst', 'Knockback']],
    ultimate: ['Tidal Bloom', 'Ocean explosion'] },
  wind: { name: 'Wind', icon: '🌪️', role: 'Mobility',
    passive: ['Light Weight', 'Increased speed'],
    slots: [['Wind Puff', 'Knockback'], ['Air Dash', 'Quick movement'], ['Gust Wall', 'Blocks projectiles'], ['Tornado Spin', 'Area attack']],
    ultimate: ['Hurricane Dance', 'Large cyclone'] },
  lightning: { name: 'Lightning', icon: '⚡', role: 'Burst',
    passive: ['Static Charge', 'Bonus critical chance'],
    slots: [['Spark Shot', 'Electric projectile'], ['Shock Burst', 'Area stun'], ['Chain Lightning', 'Hits several targets'], ['Thunder Dash', 'Speed attack']],
    ultimate: ['Lightning Storm', 'Sky attack'] },
  crystal: { name: 'Crystal', icon: '💎', role: 'Defence',
    passive: ['Gem Body', 'Extra defence'],
    slots: [['Crystal Shard', 'Projectile'], ['Reflective Shield', 'Reflects damage'], ['Gem Burst', 'Explosion'], ['Crystal Wall', 'Creates terrain']],
    ultimate: ['Crystal Cathedral', 'Battlefield-wide buff'] },
  cosmic: { name: 'Cosmic', icon: '🌌', role: 'Utility',
    passive: ['Star Blessing', 'Increased XP'],
    slots: [['Star Bolt', 'Magic projectile'], ['Moon Shield', 'Damage protection'], ['Comet Strike', 'Falling star'], ['Galaxy Pulse', 'Area cosmic damage']],
    ultimate: ['Celestial Ascension', 'Star-powered form'] },
  shadow: { name: 'Shadow', icon: '🌙', role: 'Assassin',
    passive: ['Darkness Feed', 'Gains power in shadow'],
    slots: [['Void Orb', 'Shadow projectile'], ['Shadow Step', 'Teleport'], ['Abyss Flame', 'Damage field'], ['Rift Tear', 'Opens a small rift']],
    ultimate: ['Void Sovereign', 'Shadow transformation'] },
  spirit: { name: 'Spirit', icon: '👻', role: 'Summoner',
    passive: ['Ethereal Form', 'Passes through hazards'],
    slots: [['Spirit Bolt', 'Ghost attack'], ['Soul Shield', 'Protection'], ['Wisp Swarm', 'Summons wisps'], ['Guardian Spirit', 'Summons a protector']],
    ultimate: ['Hollow Deity Form', 'Spirit transformation'] },
  divine: { name: 'Divine', icon: '🌈', role: 'Endgame',
    passive: ['Infinite Spark', 'Gradually gains power'],
    slots: [['Galaxy Burst', 'Cosmic attack'], ['Reality Shift', 'Random beneficial effect'], ['Infinity Gate', 'Portal creation'], ['Timeline Echo', 'Repeats the last skill']],
    ultimate: ['Infinite Horizon', 'Alters the battlefield'] },
};

/* Which kit a catalogue family fights with. Families without a hand-written
   kit borrow the one that matches what they are: a Desert family defends like
   Crystal, a Tech family bursts like Lightning, a Dragon family burns. */
const PUFFVERSE_FAMILY_KIT = {
  celestuff: 'cosmic', bloom: 'nature', volt: 'lightning', frost: 'ice', ember: 'fire',
  dream: 'cosmic', void: 'shadow', tidal: 'water', candy: 'nature', sky: 'wind',
  crystal: 'crystal', jungle: 'nature', desert: 'crystal', storm: 'wind', music: 'lightning',
  tech: 'lightning', spirit: 'spirit', dino: 'nature', dragon: 'fire', aurora: 'cosmic',
  time: 'cosmic', space: 'cosmic', royal: 'divine', chaos: 'shadow', infinity: 'divine',
  winterfire: 'winterfire',
};

/* One kit, resolved to slots that each name the form that unlocks them. */
function puffverseKit(familyKey) {
  const key = PUFFVERSE_FAMILY_KIT[familyKey] || '';
  const kit = PUFFVERSE_KITS[key];
  if (!kit) return null;
  const spine = PUFFVERSE_STAT_STAGE_KEYS;
  const [passiveName, passiveEffect] = kit.passive;
  const [ultimateName, ultimateEffect] = kit.ultimate;
  return {
    key,
    name: kit.name,
    icon: kit.icon,
    role: kit.role,
    passive: { name: passiveName, effect: passiveEffect, stage: spine[0] },
    slots: kit.slots.map(([name, effect], index) => ({ name, effect, stage: spine[index] })),
    ultimate: { name: ultimateName, effect: ultimateEffect, stage: spine[spine.length - 1] },
  };
}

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
function puffverseEntry(id, name, line = null) {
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
    /* Crowns carry no Stardust price: `hatchable` is what the shop asks, and
       a crown has to be claimed at court instead. */
    price: ruler ? 0 : (tier.price || 0),
    eggTier: tier.egg || 'common',
    name,
    /* A frontier species names its line; a founding one has none, so nothing
       in the first 1,000 changes shape. The line also owns the second palette
       colour, which is what makes a Muffle read differently from a Puffle of
       the same family at a glance. */
    line: line ? line.key : null,
    lineName: line ? line.name : null,
    lineIcon: line ? line.icon : null,
    lineNote: line ? line.note : null,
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
    palette: { primary: family.accent, secondary: line ? line.accent : family.accent2 },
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
    const line = puffverseLineFor(id);
    let name = ruler ? ruler.name : '';
    if (!name) {
      const minted = PUFFVERSE_FAMILY_MINTED[family.key] || 0;
      for (let attempt = 0; attempt < 60; attempt += 1) {
        const candidate = puffverseCoinedName(family, minted + attempt, line ? line.key : '');
        if (!PUFFVERSE_TAKEN.has(candidate)) {
          name = candidate;
          break;
        }
      }
      PUFFVERSE_FAMILY_MINTED[family.key] = minted + 1;
      if (!name) name = `${family.name}${puffverseNumber(id)}`;
    }
    PUFFVERSE_TAKEN.add(name);
    PUFFVERSE_CATALOG.push(puffverseEntry(id, name, line));
  }
  return PUFFVERSE_CATALOG;
}

/* Every ordinary species with a price is sellable. A species with no price is
   refused by the shop; crowns are refused there by design and claimed at court. */
function puffverseHatchable(entry) {
  return !!entry && Number(entry.price) > 0;
}

/* Standing at a crown's court: how many distinct species of the ruler's own
   family the Nest keeps. Read from the sprites every time, so there is no
   second counter to drift, and only the crown itself asks the question. */
function puffverseCourt(entry) {
  if (!entry || !entry.ruler) return null;
  const ruler = PUFFVERSE_RULERS[entry.id] || {};
  const family = PUFFVERSE_FAMILIES.find((row) => row.key === entry.family);
  const need = Math.max(0, Number(ruler.need) || 0);
  const owned = puffverseOwned();
  const have = Object.keys(owned).reduce((count, key) => {
    const id = Math.floor(Number(key) || 0);
    if (id < 1 || id > PUFFVERSE_MAX) return count;
    const species = puffverseSpecies(id);
    return species && species.family === entry.family ? count + 1 : count;
  }, 0);
  return {
    need,
    have,
    met: have >= need,
    family: entry.family,
    familyName: family ? family.name : entry.familyName,
  };
}

/* Art that belongs to the species rather than to the keeper: Winterfire's
   flame rim, snowflake markings and ember core. Pure from the id - no saved
   field, no first-render state - and null for every other family, so a sprite
   keeps whatever pattern its player chose. Reads the family rule directly, so
   it never mints a catalogue entry to draw a fur. */
function puffverseMarkingFor(sprite) {
  if (!sprite || !sprite.speciesId) return null;
  const id = Math.floor(Number(sprite.speciesId) || 0);
  if (id < 1) return null;
  const family = puffverseFamilyFor(id);
  return family && family.key === 'winterfire' ? 'winterfire' : null;
}

/* The one ownership rule, shared by the shop and the breeding bench: a crown
   is a single creature, everything else can be kept again. The predicate
   itself lives on the core stat module so a merge can ask it without pulling
   this whole catalogue in. */
function puffverseCanOwn(entry) {
  return !!entry && puffverseCanOwnSpecies(entry.id, puffverseOwned());
}

/* Motes are laid out from the species' own hash, so a row's drift is stable
   across repaints and two rows never shimmer in lockstep. The count is the
   rarity's; the CSS owns the motion and hides all of it under reduced motion. */
function puffverseMotesHTML(entry) {
  const motes = puffverseRarity(entry && entry.tier).motes;
  if (!motes) return '';
  const specks = [];
  for (let index = 0; index < motes; index += 1) {
    const seed = puffverseHash(entry.id, 41 + index);
    const left = 4 + (seed % 92);
    const delay = ((seed >>> 8) % 280) / 100;
    const drift = ((seed >>> 16) % 11) - 5;
    specks.push(`<i style="left:${left}%;animation-delay:${delay.toFixed(2)}s;--kp-mote-drift:${drift}px"></i>`);
  }
  return `<span class="kp-pv-motes" aria-hidden="true" data-kp-pv-motes="${motes}">${specks.join('')}</span>`;
}

/* Ascension owns expression, not numbers. The tier already sets the budget, so
   the top of a line earns the title its rarity row names rather than a second
   multiplier; the mount is the only channel allowed to touch stats (through
   spriteTraitMods), which is why nothing here returns a number. */
function puffverseAscensionTrait(tierKey) {
  const rarity = puffverseRarity(tierKey);
  return { key: rarity.key, title: rarity.title, channel: 'text' };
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
  const line = options.line && options.line !== 'all' ? String(options.line) : '';
  const raw = String(options.query || '').trim();
  const query = raw.toLowerCase();
  const passes = (entry) => (!tier || entry.tier === tier)
    && (!region || entry.region === region)
    && (!family || entry.family === family)
    && (!line || entry.line === line);
  /* A line filter browses the 9,000-species frontier, which is where lines
     live. Scanning it is the only way to reach a Puffle by name, since the
     founding catalog has none. */
  if (line) {
    const rows = [];
    for (let id = PUFFVERSE_FOUNDING + 1; id <= PUFFVERSE_MAX; id += 1) {
      const entry = puffverseSpecies(id);
      if (!passes(entry)) continue;
      if (query && !entry.name.toLowerCase().includes(query) && !entry.number.includes(query)) continue;
      rows.push(entry);
    }
    return rows;
  }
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
  Object.values(PUFFVERSE_KITS),
  Object.values(PUFFVERSE_RARITY),
  Object.values(PUFFVERSE_AUTHORED_FORMS),
  PUFFVERSE_NAME_ENDS, PUFFVERSE_NAME_MIDS, PUFFVERSE_NAME_BRIDGES].forEach((table) => Object.freeze(table));
PUFFVERSE_LINES.forEach((line) => { Object.freeze(line.ends); Object.freeze(line); });
Object.freeze(PUFFVERSE_LINES);
Object.values(PUFFVERSE_RULERS).forEach((ruler) => Object.freeze(ruler));

if (typeof window !== 'undefined') {
  window.PUFFVERSE = {
    founding: PUFFVERSE_FOUNDING,
    frontier: PUFFVERSE_MAX - PUFFVERSE_FOUNDING,
    lines: PUFFVERSE_LINES,
    lineFor: puffverseLineFor,
    regions: PUFFVERSE_REGIONS,
    families: PUFFVERSE_FAMILIES,
    tiers: PUFFVERSE_TIERS,
    forms: PUFFVERSE_FORMS,
    species: puffverseSpecies,
    hatchable: puffverseHatchable,
    canOwn: puffverseCanOwn,
    court: puffverseCourt,
    owned: puffverseOwned,
    motes: puffverseMotesHTML,
    ascensionTrait: puffverseAscensionTrait,
    catalog: puffverseCatalog,
    tallies: puffverseTallies,
    matches: puffverseMatches,
    kit: puffverseKit,
    familyForms: puffverseFamilyForms,
    rarity: puffverseRarity,
    stats: puffverseStatBlock,
    kits: PUFFVERSE_KITS,
  };
}
