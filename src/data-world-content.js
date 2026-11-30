/* World content: the authored anchors and the shape every generated record
   fills. This module is pure data. The generator lives in world-content.js and
   reads the live tier ladder from data-tiers.js, so a tier is never duplicated
   here.

   Weapons and items are per-tier records: one canonical weapon and one item
   for every tier 1-999, plus the shared First Hollow facet at 1000. Regions,
   NPCs, kingdoms, events, bosses, civilizations and factions are band anchors:
   one authored record per band, reused by every tier inside that band. That is
   what keeps 1,000 tiers from becoming 1,000 disconnected nouns. */

const WORLD_CONTENT_VERSION = 1;
const WORLD_CONTENT_DISCOVERY_CAP = 5000;

const WORLD_CONTENT_CATEGORIES = [
  'weapon', 'item', 'region', 'npc', 'kingdom', 'event', 'boss', 'civilization', 'faction',
];

/* The 32-field contract from Volume II, in the requested order. */
const WORLD_CONTENT_FIELDS = [
  'profile', 'tierNumber', 'ageStage', 'rarityTier', 'ascensionTier', 'elements',
  'personality', 'appearance', 'visualEffects', 'stats', 'powerScore', 'abilities',
  'passiveSkills', 'ultimateSkills', 'mutations', 'equipment', 'skillTrees',
  'evolutionLine', 'breedingData', 'housingPreference', 'kingdomRole', 'pvpRating',
  'raidRating', 'marketValue', 'collectionValue', 'titles', 'achievements', 'region',
  'faction', 'questHooks', 'worldImpact', 'fullLore',
];

const WORLD_CONTENT_CATEGORY_META = {
  weapon: { label: 'Weapons', singular: 'Weapon', icon: '⚔️', perTier: true, roleFactor: 1, noun: 'weapon' },
  item: { label: 'Items', singular: 'Item', icon: '🎒', perTier: true, roleFactor: 0.9, noun: 'item' },
  region: { label: 'Regions', singular: 'Region', icon: '🗺️', perTier: false, roleFactor: 0.85, noun: 'frontier' },
  npc: { label: 'NPCs', singular: 'NPC', icon: '🧭', perTier: false, roleFactor: 0.7, noun: 'resident' },
  kingdom: { label: 'Kingdoms', singular: 'Kingdom', icon: '🏰', perTier: false, roleFactor: 0.85, noun: 'seat' },
  event: { label: 'Events', singular: 'Event', icon: '🎭', perTier: false, roleFactor: 0.9, noun: 'event' },
  boss: { label: 'Bosses', singular: 'Boss', icon: '👑', perTier: false, roleFactor: 1, noun: 'boss' },
  civilization: { label: 'Civilizations', singular: 'Civilization', icon: '🪶', perTier: false, roleFactor: 0.9, noun: 'people' },
  faction: { label: 'Factions', singular: 'Faction', icon: '🚩', perTier: false, roleFactor: 0.7, noun: 'allegiance' },
};

const WORLD_ARCHETYPES = [
  { key: 'repeater', name: 'Repeater', verb: 'answers', stat: 'attack' },
  { key: 'blade', name: 'Blade', verb: 'settles', stat: 'attack' },
  { key: 'staff', name: 'Staff', verb: 'remembers', stat: 'magic' },
  { key: 'bow', name: 'Bow', verb: 'listens', stat: 'speed' },
  { key: 'shield', name: 'Shield', verb: 'holds', stat: 'defense' },
  { key: 'lantern', name: 'Lantern', verb: 'keeps', stat: 'wisdom' },
  { key: 'fan', name: 'Fan', verb: 'turns', stat: 'agility' },
  { key: 'hammer', name: 'Hammer', verb: 'builds', stat: 'strength' },
  { key: 'flute', name: 'Flute', verb: 'calls', stat: 'charm' },
  { key: 'compass', name: 'Compass', verb: 'points', stat: 'luck' },
  { key: 'scythe', name: 'Scythe', verb: 'ends', stat: 'attack' },
  { key: 'lance', name: 'Lance', verb: 'reaches', stat: 'attack' },
  { key: 'edge', name: 'Edge', verb: 'finishes', stat: 'attack' },
  { key: 'spear', name: 'Spear', verb: 'keeps', stat: 'attack' },
];

const WORLD_ITEM_TYPES = [
  { key: 'charm', name: 'Charm', use: 'keeps a promise' },
  { key: 'relic', name: 'Relic', use: 'remembers a place' },
  { key: 'token', name: 'Token', use: 'opens a door' },
  { key: 'reagent', name: 'Reagent', use: 'changes a recipe' },
  { key: 'tool', name: 'Tool', use: 'makes a home' },
  { key: 'map', name: 'Map', use: 'shortens a road' },
  { key: 'keepsake', name: 'Keepsake', use: 'holds a memory' },
  { key: 'key', name: 'Key', use: 'opens the door you did not choose' },
];

const WORLD_MUTATIONS = [
  { key: 'gilded', name: 'Gilded', blurb: 'Gold settles into the seams and stays.' },
  { key: 'mossgrown', name: 'Mossgrown', blurb: 'Something small has decided to live here.' },
  { key: 'starlit', name: 'Starlit', blurb: 'A few stars follow it at night.' },
  { key: 'hollowmarked', name: 'Hollowmarked', blurb: 'The Hollow has written its name on it.' },
  { key: 'weathered', name: 'Weathered', blurb: 'Every season has left a line.' },
  { key: 'kindled', name: 'Kindled', blurb: 'It is warm even when it should not be.' },
];

/* One authored row per band. The names are canon anchors; the generator adds
   the tier's rank, grade and local detail around them. */
const WORLD_BANDS = [
  {
    key: 'mortal', name: 'Mortal Evolution', icon: '🌱',
    region: { name: 'The Lantern Road', icon: '🏮', biome: 'grove', blurb: 'A road of small lights that begins at the first door and refuses to end.' },
    kingdom: { name: 'The First Hearth', icon: '🔥', seat: 'Lantern Road', role: 'Frontier hearth' },
    faction: { name: 'The Lantern Road', icon: '🏮', creed: 'Leave a light for whoever comes next.' },
    civilization: { name: 'The Hearthfolk', icon: '🪶', trait: 'They keep recipes instead of laws.' },
    npc: { name: 'Marrow the Keeper', title: 'Keeper of the First Door', role: 'Mentor and first quest giver' },
    boss: { name: 'The First Warden', title: 'Warden of the First Morning', role: 'Tutorial guardian' },
    event: { name: 'The First Harvest', icon: '🌾', role: 'Origin event' },
    weapon: { family: 'Lantern Road', archetype: 'repeater', form: 'Walking Staff', material: 'sunwood', trait: 'It keeps a small light at the tip.' },
    item: { set: 'Hearthfolk', type: 'charm', form: 'First Key', material: 'amber', trait: 'It opens the door you already own.' },
    visuals: ['soft lantern glow', 'warm dust', 'a road that appears one step ahead'],
  },
  {
    key: 'hollow', name: 'Hollow Ascension', icon: '🛡️',
    region: { name: 'The Hollow Court', icon: '🏰', biome: 'hollow', blurb: 'A court built around a table long enough for everyone who ever kept a promise.' },
    kingdom: { name: 'The Hollow Court', icon: '👑', seat: 'The Long Table', role: 'Crowned kingdom' },
    faction: { name: 'The Crownsworn', icon: '🛡️', creed: 'A crown is a promise with witnesses.' },
    civilization: { name: 'The Hushkeepers', icon: '📜', trait: 'They keep winters in ledgers and recipes in trust.' },
    npc: { name: 'Queen Veyra', title: 'Queen of the First Court', role: 'Sovereign and patron' },
    boss: { name: 'The Hollow King', title: 'The Crown That Waited', role: 'Court trial boss' },
    event: { name: 'The Coronation', icon: '👑', role: 'Kingdom event' },
    weapon: { family: 'Hollow Court', archetype: 'blade', form: 'Oathblade', material: 'crownsteel', trait: 'It rings once for every promise kept.' },
    item: { set: 'Crownsworn', type: 'token', form: 'Banner Ring', material: 'gold', trait: 'It remembers which table it belongs to.' },
    visuals: ['gold rank sigils', 'banner trails', 'shield glints'],
  },
  {
    key: 'void', name: 'Void Ascension', icon: '🕳️',
    region: { name: 'The Unwritten Reach', icon: '🕳️', biome: 'void', blurb: 'A frontier where the map is blank because the map is still deciding.' },
    kingdom: { name: 'The Void Regency', icon: '🌑', seat: 'The Empty Throne', role: 'Regency without a ruler' },
    faction: { name: 'The Null Choir', icon: '🎼', creed: 'What is not sung cannot be taken.' },
    civilization: { name: 'The Ashwalkers', icon: '🌋', trait: 'They keep winters and walk toward the cold.' },
    npc: { name: 'The Quiet Exile', title: 'The One Who Left the Song', role: 'Exile and reluctant guide' },
    boss: { name: 'The Unmaking', title: 'The Shape of No Shape', role: 'Void trial boss' },
    event: { name: 'The Void Collapse', icon: '💥', role: 'World event' },
    weapon: { family: 'Null Choir', archetype: 'scythe', form: 'Silence Scythe', material: 'voidglass', trait: 'It cuts the sound before the thing.' },
    item: { set: 'Void Regency', type: 'relic', form: 'Negative Crown', material: 'voidstone', trait: 'It casts a shadow with no owner.' },
    visuals: ['black lightning', 'floating void fragments', 'broken reality'],
  },
  {
    key: 'dream', name: 'Dream Ascension', icon: '🌙',
    region: { name: 'The Dreaming Coast', icon: '🌙', biome: 'dream', blurb: 'A coast that only exists while someone is asleep, and is polite about it.' },
    kingdom: { name: 'The Dream Court', icon: '💤', seat: 'The Sleeping Throne', role: 'Crowned dream kingdom' },
    faction: { name: 'The Moth Court', icon: '🦋', creed: 'Every dream is a door; knock softly.' },
    civilization: { name: 'The Night Market', icon: '🏮', trait: 'They keep nothing and still know everything.' },
    npc: { name: 'Archivist Sable', title: 'Archivist of the Unfinished', role: 'Lore keeper and quest giver' },
    boss: { name: 'The Lucid Monarch', title: 'The Dream That Refused to Wake', role: 'Dream trial boss' },
    event: { name: 'The Dream Age', icon: '💭', role: 'Era event' },
    weapon: { family: 'Moth Court', archetype: 'fan', form: 'Moon Fan', material: 'dreamsilk', trait: 'It unfolds into a sky that is not there.' },
    item: { set: 'Dream Court', type: 'keepsake', form: 'Loom of Hours', material: 'moonspun', trait: 'It weaves a night into a single thread.' },
    visuals: ['moon particles', 'aurora wings', 'floating clouds'],
  },
  {
    key: 'creator', name: 'Creator Ascension', icon: '🌀',
    region: { name: 'The Workshop Coast', icon: '🌀', biome: 'creator', blurb: 'A coast made of half-finished worlds and very confident sketches.' },
    kingdom: { name: 'The Genesis Assembly', icon: '⚙️', seat: 'The First Bench', role: 'Crowned maker kingdom' },
    faction: { name: 'The Makers', icon: '🔨', creed: 'Make it kind, then make it work.' },
    civilization: { name: 'The First Draft', icon: '📐', trait: 'They believe every thing deserves a second version.' },
    npc: { name: 'The Apprentice', title: 'Apprentice of the First Bench', role: 'Crafter and quest giver' },
    boss: { name: 'The First Draft', title: 'The Thing That Was Almost Right', role: 'Creator trial boss' },
    event: { name: 'The Creator Era', icon: '🌀', role: 'Era event' },
    weapon: { family: 'Genesis Assembly', archetype: 'hammer', form: 'Genesis Hammer', material: 'star-iron', trait: 'It builds the thing it hits.' },
    item: { set: 'Makers', type: 'tool', form: 'First Tool', material: 'worldwood', trait: 'It is always the right tool for the wrong job.' },
    visuals: ['galaxy particles', 'creation symbols', 'living constellations'],
  },
  {
    key: 'cosmic', name: 'Cosmic Ascension', icon: '🌌',
    region: { name: 'The Starfall Reach', icon: '🌌', biome: 'cosmic', blurb: 'A reach where the roads are orbits and the weather is a scheduled event.' },
    kingdom: { name: 'The Star Regency', icon: '⭐', seat: 'The Orrery', role: 'Crowned star kingdom' },
    faction: { name: 'The Star Choir', icon: '🎶', creed: 'Every star gets a verse, even the quiet ones.' },
    civilization: { name: 'The Navigators', icon: '🧭', trait: 'They measure distance in stories.' },
    npc: { name: 'The Navigator', title: 'Navigator of the Long Way Home', role: 'Guide and cartographer' },
    boss: { name: 'The Star-Eater', title: 'The Hunger Between Orbits', role: 'Cosmic raid boss' },
    event: { name: 'The Long Night', icon: '🌑', role: 'Cosmic event' },
    weapon: { family: 'Star Regency', archetype: 'lance', form: 'Orbit Lance', material: 'comet-iron', trait: 'It returns to the hand that threw it, eventually.' },
    item: { set: 'Star Choir', type: 'map', form: 'Chart of Eleven', material: 'starmap', trait: 'It shows the way home, not the way there.' },
    visuals: ['orbiting planets', 'black holes', 'living stars'],
  },
  {
    key: 'multiverse', name: 'Multiverse Ascension', icon: '🌀',
    region: { name: 'The Mirror Marches', icon: '🪞', biome: 'multiverse', blurb: 'A march where every horizon is a door and every door is slightly late.' },
    kingdom: { name: 'The Concord of Mirrors', icon: '🪞', seat: 'The Hall of Selves', role: 'Crowned multiverse kingdom' },
    faction: { name: 'The Echoes', icon: '🔁', creed: 'Every choice deserves a witness.' },
    civilization: { name: 'The Mirrorborn', icon: '🪞', trait: 'They remember the lives they did not live.' },
    npc: { name: 'The Mirror Twin', title: 'The One Who Stayed', role: 'Rival and ally' },
    boss: { name: 'The Infinite Self', title: 'The Version That Chose Otherwise', role: 'Multiverse trial boss' },
    event: { name: 'The Mirror War', icon: '⚔️', role: 'Multiverse event' },
    weapon: { family: 'Concord', archetype: 'blade', form: 'Mirror Blade', material: 'reflection-steel', trait: 'It shows the cut before it lands.' },
    item: { set: 'Echoes', type: 'key', form: 'Echo Key', material: 'mirrorglass', trait: 'It opens the door you did not choose.' },
    visuals: ['multiple versions of self', 'dimensional portals', 'timeline shards'],
  },
  {
    key: 'origin', name: 'Origin Ascension', icon: '🔥',
    region: { name: 'The First Flame', icon: '🔥', biome: 'origin', blurb: 'A frontier around a fire that was already burning before the first name.' },
    kingdom: { name: 'The First Flame', icon: '🕯️', seat: 'The Lantern Without a Wick', role: 'Crowned origin kingdom' },
    faction: { name: 'The Emberkeepers', icon: '🔥', creed: 'Do not let the first fire be used as a weapon.' },
    civilization: { name: 'The Ashwalkers', icon: '🌋', trait: 'They keep the winters that the fire survived.' },
    npc: { name: 'The First Flame', title: 'The Fire That Stayed', role: 'Origin witness' },
    boss: { name: 'The Ash Sovereign', title: 'The Fire That Learned to Rule', role: 'Origin raid boss' },
    event: { name: 'The Origin Epoch', icon: '🌋', role: 'Era event' },
    weapon: { family: 'First Flame', archetype: 'spear', form: 'Origin Spear', material: 'first-ember', trait: 'It warms the hand that carries it and no one else.' },
    item: { set: 'Emberkeepers', type: 'relic', form: 'Coal of the First Fire', material: 'origin-coal', trait: 'It is still burning, and always will be.' },
    visuals: ['ancient runes', 'primordial energy', 'origin flames'],
  },
  {
    key: 'architect', name: 'Architect Ascension', icon: '📐',
    region: { name: 'The Unbuilt Country', icon: '📐', biome: 'architect', blurb: 'A country that exists as a blueprint and is very patient about it.' },
    kingdom: { name: 'The Architect’s Table', icon: '📐', seat: 'The Infinite Blueprint', role: 'Crowned architect kingdom' },
    faction: { name: 'The Geometry', icon: '📐', creed: 'A world is a promise with corners.' },
    civilization: { name: 'The Unbuilt', icon: '📜', trait: 'They are the people a world is about to have.' },
    npc: { name: 'The Blueprint', title: 'The Plan That Learned to Ask', role: 'Architect guide' },
    boss: { name: 'The Unbuilt', title: 'The World That Refused Its Plan', role: 'Architect trial boss' },
    event: { name: 'The Architect’s Trial', icon: '📐', role: 'Architect event' },
    weapon: { family: 'Architect’s Table', archetype: 'compass', form: 'World Compass', material: 'blueprint-bronze', trait: 'It points at the load-bearing wall of any world.' },
    item: { set: 'Geometry', type: 'tool', form: 'Infinite Blueprint', material: 'living-paper', trait: 'It redraws itself when you are not looking.' },
    visuals: ['floating worlds', 'reality structures', 'architect glyphs'],
  },
  {
    key: 'beyond', name: 'Beyond Ascension', icon: '♾️',
    region: { name: 'The Open Horizon', icon: '♾️', biome: 'beyond', blurb: 'A horizon with no far side, which is either a promise or a warning.' },
    kingdom: { name: 'The Open Horizon', icon: '🌅', seat: 'The Last Door', role: 'Crowned beyond kingdom' },
    faction: { name: 'The Unbound', icon: '🕊️', creed: 'No ladder is the last ladder.' },
    civilization: { name: 'The Beyonders', icon: '♾️', trait: 'They remember the shape of the world before it had edges.' },
    npc: { name: 'The Cartographer', title: 'Cartographer of the Last Door', role: 'Beyond guide' },
    boss: { name: 'The Last Question', title: 'The Question With No Door', role: 'Beyond raid boss' },
    event: { name: 'The Last Door', icon: '🚪', role: 'Beyond event' },
    weapon: { family: 'Open Horizon', archetype: 'edge', form: 'Horizon Edge', material: 'edge-light', trait: 'It cuts only what is finished.' },
    item: { set: 'Unbound', type: 'map', form: 'Map With No Edges', material: 'horizon-silk', trait: 'It is always larger when you unfold it.' },
    visuals: ['living concepts', 'time storms', 'infinite aura'],
  },
  {
    key: 'firsthollow', name: 'The First Hollow', icon: '🪐',
    region: { name: 'The First Hollow', icon: '🪐', biome: 'firsthollow', blurb: 'One seat, one door, and every category standing in the same room.' },
    kingdom: { name: 'The Seat', icon: '🪐', seat: 'The First Hollow', role: 'The tenth seat, not a kingdom' },
    faction: { name: 'The First Name', icon: '📛', creed: 'A name is a door, not a throne.' },
    civilization: { name: 'The One', icon: '🪐', trait: 'The first people, the last people, and everyone in between.' },
    npc: { name: 'The First Hollow', title: 'The One Who Stayed', role: 'The shared capstone' },
    boss: { name: 'The First Hollow', title: 'The Last Door', role: 'The shared capstone' },
    event: { name: 'The First Hollow Myth', icon: '📖', role: 'Origin myth' },
    weapon: { family: 'The Hollow', archetype: 'lantern', form: 'First Lantern', material: 'first-light', trait: 'It lights the door and never the throne.' },
    item: { set: 'The First Name', type: 'keepsake', form: 'The First Name', material: 'memory', trait: 'It is the one thing that cannot be sold.' },
    visuals: ['every element active', 'all rarity effects combined', 'a door where the heart should be'],
  },
];

const WORLD_BANDS_BY_KEY = WORLD_BANDS.reduce((map, row) => {
  map[row.key] = row;
  return map;
}, {});

const WORLD_CONTENT_SAVE_DEFAULT = Object.freeze({ v: WORLD_CONTENT_VERSION, discovered: [] });

if (typeof window !== 'undefined') {
  window.WORLD_CONTENT_VERSION = WORLD_CONTENT_VERSION;
  window.WORLD_CONTENT_DISCOVERY_CAP = WORLD_CONTENT_DISCOVERY_CAP;
  window.WORLD_CONTENT_CATEGORIES = WORLD_CONTENT_CATEGORIES;
  window.WORLD_CONTENT_FIELDS = WORLD_CONTENT_FIELDS;
  window.WORLD_CONTENT_CATEGORY_META = WORLD_CONTENT_CATEGORY_META;
  window.WORLD_ARCHETYPES = WORLD_ARCHETYPES;
  window.WORLD_ITEM_TYPES = WORLD_ITEM_TYPES;
  window.WORLD_MUTATIONS = WORLD_MUTATIONS;
  window.WORLD_BANDS = WORLD_BANDS;
  window.WORLD_BANDS_BY_KEY = WORLD_BANDS_BY_KEY;
  window.WORLD_CONTENT_SAVE_DEFAULT = WORLD_CONTENT_SAVE_DEFAULT;
}
