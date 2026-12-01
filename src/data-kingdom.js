/* Sprite Puffle Kingdom — the celestial layer over the Hollow.
 *
 * This file is deliberately additive: it does not create new ELEMENT_KEYS or
 * new type-egg bands. The shipped ladder is a one-species-per-band contract
 * (every purchasable species owns exactly one of the 125 bands), so a second
 * roster bolted onto it would break hatching, the Nest shelf and the rarity
 * audits. Instead the Kingdom is its own progression hub over the real game:
 * seven constellation families, each grounded in a shipped species, seven
 * authored eggs with their own shells and incubation windows, five bloodlines,
 * hybrid recipes, constellations, regions, structures, chapters, quests,
 * seasonal courts and endgame goals. Hatching a Kingdom egg buys the real
 * family egg through the Nest, so every reward lands in the current save.
 */

const SPRITE_KINGDOM_PALETTE = Object.freeze({
  cyan: '#22D3EE',
  purple: '#8B5CF6',
  pink: '#EC4899',
  gold: '#FDE047',
  indigo: '#312E81',
  green: '#34D399',
  orange: '#FB923C',
  blue: '#60A5FA',
});

const SPRITE_KINGDOM_FORMS = Object.freeze([
  { key: 'hatchling', name: 'Hatchling', level: 1, icon: '🥚', perk: 'First animations, family crest and a constellation glow.' },
  { key: 'child', name: 'Child', level: 10, icon: '🐾', perk: 'New idle animations, a second power and a family scarf.' },
  { key: 'teen', name: 'Teen', level: 25, icon: '✨', perk: 'Larger form, brighter trail and the first constellation cosmetic.' },
  { key: 'adult', name: 'Adult', level: 50, icon: '🌟', perk: 'Full-size wings, advanced powers and a family banner.' },
  { key: 'elder', name: 'Elder', level: 75, icon: '🪐', perk: 'Elder aura, orbiting lights and a royal questline.' },
  { key: 'royal', name: 'Royal Form', level: 100, icon: '👑', perk: 'Royal celestial form, crown, gold pathway and bloodline mastery.' },
]);

/* Each family is anchored to a real, hatchable species. `base` is the species
 * whose egg the Kingdom hatch button buys, so the family's progress always
 * comes from the player's actual collection rather than a parallel pet table. */
const SPRITE_KINGDOM_FAMILIES = Object.freeze([
  {
    id: 'cloud',
    name: 'Cloud Family',
    short: 'Cloud',
    icon: '☁️',
    tierLabel: 'Common',
    theme: 'Friendship · Adventure · Air',
    blurb: 'The first family a new Keeper meets. Cloud Puffles drift between islands on warm currents, carrying messages and lending courage to anyone who feels small.',
    base: 'sp_sprite',
    baseName: 'Sprite Puffle',
    accent: SPRITE_KINGDOM_PALETTE.blue,
    accent2: SPRITE_KINGDOM_PALETTE.cyan,
    bloodline: 'starblood',
    egg: {
      name: 'Cloud Egg', rarity: 'Common', time: '5 min',
      shell: '#BFE8FF', shell2: '#FFFFFF', glow: SPRITE_KINGDOM_PALETTE.blue,
      pattern: 'White cloud swirls', particles: 'Soft cloud puffs',
      effect: 'Pastel shell with small sparkles',
      marking: 'A cloud curl stamped over the hatch seam',
      source: 'Starter story, Cloud Haven and daily exploration',
    },
    lore: 'Cloud eggs are light enough to float in a cupped hand. Keepers say the shell hums when its Puffle is dreaming about flying.',
  },
  {
    id: 'forest',
    name: 'Forest Family',
    short: 'Forest',
    icon: '🌳',
    tierLabel: 'Uncommon',
    theme: 'Nature · Healing · Growth',
    blurb: 'Forest Puffles are the Hollow’s gardeners and healers. Moss grows where they sleep, and a single pawprint can bring a forgotten path back into bloom.',
    base: 'sp_forest',
    baseName: 'Forest Puffle',
    accent: SPRITE_KINGDOM_PALETTE.green,
    accent2: SPRITE_KINGDOM_PALETTE.gold,
    bloodline: 'starblood',
    egg: {
      name: 'Forest Egg', rarity: 'Uncommon', time: '30 min',
      shell: '#7BE0B0', shell2: '#F6E7A8', glow: SPRITE_KINGDOM_PALETTE.green,
      pattern: 'Golden leaves', particles: 'Drifting seeds',
      effect: 'Decorative leaf markings and an enhanced green glow',
      marking: 'A ring of tiny leaves around the crown',
      source: 'Emerald Grove, garden chores and Chapter 3',
    },
    lore: 'A Forest egg smells of rain on warm bark. Its shell keeps a faint map of every grove the family has ever restored.',
  },
  {
    id: 'ocean',
    name: 'Ocean Family',
    short: 'Ocean',
    icon: '🌊',
    tierLabel: 'Rare',
    theme: 'Discovery · Water · Treasure',
    blurb: 'Ocean Puffles chart the Crystal Sea and bring back stories instead of treasure. Their bubbles hold songs from islands no one has visited in centuries.',
    base: 'sp_bubble',
    baseName: 'Bubble Puffle',
    accent: SPRITE_KINGDOM_PALETTE.cyan,
    accent2: SPRITE_KINGDOM_PALETTE.blue,
    bloodline: 'aurorablood',
    egg: {
      name: 'Ocean Egg', rarity: 'Rare', time: '2 hrs',
      shell: '#6EE7F9', shell2: '#1D4ED8', glow: SPRITE_KINGDOM_PALETTE.cyan,
      pattern: 'Animated wave patterns', particles: 'Rising sea-glass bubbles',
      effect: 'Crystal ridges and a moving tide line',
      marking: 'A spiral shell sigil in the family blue',
      source: 'Crystal Ocean, expeditions and Chapter 4',
    },
    lore: 'Ocean eggs are cool and faintly salty. If you hold one to your ear, the tide inside is always coming in.',
  },
  {
    id: 'aurora',
    name: 'Aurora Family',
    short: 'Aurora',
    icon: '🌌',
    tierLabel: 'Epic',
    theme: 'Dreams · Magic · Stars',
    blurb: 'Aurora Puffles sleep in the sky and wake in the Hollow. They collect half-finished dreams and braid them into ribbons of light that keep the cold islands warm.',
    base: 'sp_dream',
    baseName: 'Dream Puffle',
    accent: SPRITE_KINGDOM_PALETTE.purple,
    accent2: SPRITE_KINGDOM_PALETTE.cyan,
    bloodline: 'aurorablood',
    egg: {
      name: 'Aurora Egg', rarity: 'Epic', time: '8 hrs',
      shell: '#A78BFA', shell2: '#67E8F9', glow: SPRITE_KINGDOM_PALETTE.purple,
      pattern: 'Moving aurora light textures', particles: 'Slow falling stars',
      effect: 'Constellation lines and orbiting light motes',
      marking: 'A four-point star with a ribbon tail',
      source: 'Aurora Peaks, constellation shrines and Chapter 5',
    },
    lore: 'The shell of an Aurora egg changes colour depending on who is holding it. No two Keepers have ever described the same shade.',
  },
  {
    id: 'solar',
    name: 'Solar Phoenix Family',
    short: 'Solar Phoenix',
    icon: '☀️',
    tierLabel: 'Legendary',
    theme: 'Courage · Fire · Leadership',
    blurb: 'Solar Phoenix Puffles are the Hollow’s brave hearts. They carry a coal of morning light in their chests and share it freely, even when the sky is at its darkest.',
    base: 'sp_phoenix',
    baseName: 'Phoenix Puffle',
    accent: SPRITE_KINGDOM_PALETTE.orange,
    accent2: SPRITE_KINGDOM_PALETTE.gold,
    bloodline: 'solarblood',
    egg: {
      name: 'Solar Phoenix Egg', rarity: 'Legendary', time: '24 hrs',
      shell: '#F59E0B', shell2: '#7F1D1D', glow: SPRITE_KINGDOM_PALETTE.orange,
      pattern: 'Molten gold veins', particles: 'Rising embers',
      effect: 'Energy rings, ruby crystal veins and a heat shimmer',
      marking: 'A phoenix feather pressed into the shell',
      source: 'Solar Sanctuary, story trials and Chapter 6',
    },
    lore: 'A Solar Phoenix egg is warm long after it leaves the sun. The ruby veins across its shell pulse in time with the hatchling’s first heartbeat.',
  },
  {
    id: 'nebula',
    name: 'Rainbow Nebula Family',
    short: 'Rainbow Nebula',
    icon: '🌈',
    tierLabel: 'Mythic',
    theme: 'Creativity · Imagination · Cosmic energy',
    blurb: 'Rainbow Nebula Puffles are living stories. They rearrange the colours of the sky when they play and have been known to invent entire constellations just to make a friend laugh.',
    base: 'sp_rainbow',
    baseName: 'Rainbow Puffle',
    accent: SPRITE_KINGDOM_PALETTE.pink,
    accent2: SPRITE_KINGDOM_PALETTE.purple,
    bloodline: 'cosmicblood',
    egg: {
      name: 'Rainbow Nebula Egg', rarity: 'Mythic', time: '48 hrs',
      shell: '#EC4899', shell2: '#312E81', glow: SPRITE_KINGDOM_PALETTE.pink,
      pattern: 'Shifting rainbow galaxy', particles: 'Orbiting colour sparks',
      effect: 'A living galaxy texture that never repeats',
      marking: 'Seven tiny stars in a rainbow arc',
      source: 'Nebula Gardens, mythic trials and Chapter 7',
    },
    lore: 'Looking too long into a Rainbow Nebula egg is said to give a Keeper ideas. The ideas are usually about painting the house.',
  },
  {
    id: 'royal',
    name: 'Constellation Royal Family',
    short: 'Constellation Royal',
    icon: '👑',
    tierLabel: 'Divine',
    theme: 'Destiny · Ancient magic · Celestial balance',
    blurb: 'The Constellation Royal family remembers the Great Celestial Network. They are the keepers of the broken crown and the last bloodline that can relight the sky roads.',
    base: 'sp_ancient',
    baseName: 'Ancient Celestial Puffle',
    accent: SPRITE_KINGDOM_PALETTE.gold,
    accent2: SPRITE_KINGDOM_PALETTE.indigo,
    bloodline: 'divineblood',
    egg: {
      name: 'Constellation Royal Egg', rarity: 'Divine', time: '72 hrs',
      shell: '#111033', shell2: '#FDE047', glow: SPRITE_KINGDOM_PALETTE.gold,
      pattern: 'Animated golden constellations', particles: 'Slow celestial pathways',
      effect: 'Cosmic black shell with gold star roads that move',
      marking: 'The royal crown and seven linked stars',
      source: 'Celestial Kingdom, the broken crown and Chapter 8',
    },
    lore: 'A Royal egg is heavy with quiet. Its constellations turn only when a Keeper makes a promise they intend to keep.',
  },
]);

const SPRITE_KINGDOM_BLOODLINES = Object.freeze([
  {
    key: 'starblood', name: 'Starblood', icon: '✨', family: 'cloud', level: 10,
    accent: SPRITE_KINGDOM_PALETTE.blue,
    effect: 'Extra sparkle effects on every step, plus a brighter family crest.',
    inherit: 'Two Starblood parents always pass Starblood. A Starblood and a plain partner pass it at Child level.',
    lore: 'The oldest known line. Starblood Puffles are said to carry a piece of the first night sky in their fluff.',
  },
  {
    key: 'aurorablood', name: 'Aurorablood', icon: '🌌', family: 'aurora', level: 25,
    accent: SPRITE_KINGDOM_PALETTE.cyan,
    effect: 'Aurora trails follow the Puffle and change colour with its mood.',
    inherit: 'Aurorablood is carried by the rarer parent. It surfaces at Teen level unless both parents share it.',
    lore: 'Aurorablood families remember dreams together. Elders can describe a dream their great-grandparent had before they hatched.',
  },
  {
    key: 'solarblood', name: 'Solarblood', icon: '🔥', family: 'solar', level: 50,
    accent: SPRITE_KINGDOM_PALETTE.orange,
    effect: 'Golden flames crown the Puffle during play and light the way at night.',
    inherit: 'Solarblood skips a generation when paired with a non-solar line, returning in the grandchild.',
    lore: 'Solarblood is the courage line. Its Keepers are the ones who volunteer first and apologize last.',
  },
  {
    key: 'cosmicblood', name: 'Cosmicblood', icon: '🪐', family: 'nebula', level: 75,
    accent: SPRITE_KINGDOM_PALETTE.purple,
    effect: 'Orbiting stars circle the Puffle and arrange themselves into its family banner.',
    inherit: 'Cosmicblood is rare in a first pairing and certain in a second generation of Nebula kin.',
    lore: 'Cosmicblood families can name a star before it is visible. Astronomers have learned not to argue.',
  },
  {
    key: 'divineblood', name: 'Divineblood', icon: '👑', family: 'royal', level: 100,
    accent: SPRITE_KINGDOM_PALETTE.gold,
    effect: 'Extremely rare celestial powers: a royal halo, gold pathways and a constellation crown.',
    inherit: 'Only two Divineblood parents, or a Royal Form at level 100, can pass Divineblood on.',
    lore: 'The bloodline of the Grand Sprite Keepers. It was thought lost in the Great Stardrift; a Keeper who raises a Royal to level 100 proves it was only sleeping.',
  },
]);

const SPRITE_KINGDOM_HYBRIDS = Object.freeze([
  {
    id: 'sky-blossom', name: 'Sky Blossom Puffle', icon: '🌸☁️',
    parents: ['cloud', 'forest'],
    colors: [SPRITE_KINGDOM_PALETTE.blue, SPRITE_KINGDOM_PALETTE.green],
    requirement: 'Cloud and Forest both at Child (Lv 10)',
    blurb: 'A cloud that learned to garden. Sky Blossoms leave a trail of tiny flowers that fade into mist by morning.',
  },
  {
    id: 'galaxy-dream', name: 'Galaxy Dream Puffle', icon: '🌌💫',
    parents: ['aurora', 'nebula'],
    colors: [SPRITE_KINGDOM_PALETTE.purple, SPRITE_KINGDOM_PALETTE.pink],
    requirement: 'Aurora and Rainbow Nebula both at Teen (Lv 25)',
    blurb: 'A dream with its own weather. Galaxy Dreams nap in orbit and wake with new colours in their fur.',
  },
  {
    id: 'sunlight-oracle', name: 'Sunlight Oracle Puffle', icon: '☀️🔮',
    parents: ['solar', 'aurora'],
    colors: [SPRITE_KINGDOM_PALETTE.orange, SPRITE_KINGDOM_PALETTE.cyan],
    requirement: 'Solar Phoenix and Aurora both at Adult (Lv 50)',
    blurb: 'The Oracle reads the future in sunbeams. It is never wrong, but it often answers a kinder question than the one asked.',
  },
]);

const SPRITE_KINGDOM_CONSTELLATIONS = Object.freeze([
  {
    id: 'orion', name: 'Orion', icon: '🏹', family: 'cloud', level: 10,
    theme: 'The Hunter’s Path', accent: SPRITE_KINGDOM_PALETTE.blue,
    points: [[12, 46], [28, 28], [44, 34], [58, 16], [70, 38], [84, 24], [90, 50]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [2, 4]],
    reward: 'Cloud eggs, a Star Tower blueprint and Chapter 2.',
    lore: 'Orion was the first constellation the old Keepers rebuilt. Its path is a walking route between the first three sky islands.',
  },
  {
    id: 'lyra', name: 'Lyra', icon: '🎵', family: 'aurora', level: 10,
    theme: 'Celestial Music', accent: SPRITE_KINGDOM_PALETTE.cyan,
    points: [[16, 18], [32, 38], [46, 22], [62, 40], [78, 20], [86, 46]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 3]],
    reward: 'Aurora eggs, the Lyra chime and Chapter 5.',
    lore: 'Lyra keeps the Hollow’s oldest song. Every hatchling hears it once, and forgets it by morning unless someone sings it back.',
  },
  {
    id: 'pegasus', name: 'Pegasus', icon: '🪽', family: 'forest', level: 25,
    theme: 'Cloud Bridges', accent: SPRITE_KINGDOM_PALETTE.green,
    points: [[10, 40], [26, 24], [42, 30], [54, 18], [66, 30], [82, 20], [92, 42]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [1, 4]],
    reward: 'Forest eggs, the Pegasus bridge and a new island road.',
    lore: 'Pegasus is a map disguised as a constellation. Its wings mark the safe crossings between the Emerald Grove and the high meadows.',
  },
  {
    id: 'draco', name: 'Draco', icon: '🐉', family: 'royal', level: 25,
    theme: 'Ancient Star Tablets', accent: SPRITE_KINGDOM_PALETTE.purple,
    points: [[18, 14], [34, 26], [48, 18], [60, 32], [76, 26], [86, 44], [64, 50]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
    reward: 'Royal eggs, a Star Tower upgrade and the Draco tablet.',
    lore: 'Draco coils around the oldest star tablet in the Hollow. The tablet is blank until a Royal Puffle reads it aloud.',
  },
  {
    id: 'phoenix', name: 'Phoenix', icon: '🔥', family: 'solar', level: 25,
    theme: 'The Solar Sanctuary', accent: SPRITE_KINGDOM_PALETTE.orange,
    points: [[14, 44], [28, 28], [44, 38], [56, 20], [70, 34], [84, 22], [88, 48]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [2, 4]],
    reward: 'Solar Phoenix eggs, the solar forge and Chapter 6.',
    lore: 'Phoenix is the only constellation that changes season. In winter it folds its wings; in summer it burns all the way to the horizon.',
  },
  {
    id: 'andromeda', name: 'Andromeda', icon: '🌠', family: 'nebula', level: 25,
    theme: 'The Nebula Gardens', accent: SPRITE_KINGDOM_PALETTE.pink,
    points: [[8, 32], [24, 18], [40, 28], [54, 14], [68, 28], [82, 18], [94, 36], [58, 46]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 2]],
    reward: 'Rainbow Nebula eggs, a Nebula Garden and Chapter 7.',
    lore: 'Andromeda is a garden seen from above. Its stars are the flowers, and the dark spaces are the paths between them.',
  },
  {
    id: 'cygnus', name: 'Cygnus', icon: '🦢', family: 'ocean', level: 10,
    theme: 'The Celestial Network', accent: SPRITE_KINGDOM_PALETTE.gold,
    points: [[12, 36], [28, 20], [44, 30], [58, 16], [72, 30], [86, 22], [90, 48]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [2, 6]],
    reward: 'The Grand Convergence, the Royal Castle and the Infinite Sky Realm.',
    lore: 'Cygnus is the constellation that connects all the others. When its last star relights, the sky roads open and the Hollow is whole again.',
  },
]);

const SPRITE_KINGDOM_REGIONS = Object.freeze([
  {
    id: 'cloud-haven', name: 'Cloud Haven', icon: '☁️', tier: 'Common',
    accent: SPRITE_KINGDOM_PALETTE.blue, families: ['cloud'],
    unlock: 'Starter region', blurb: 'Warm cloud terraces, beginner hatcheries and the first sky road.',
  },
  {
    id: 'emerald-grove', name: 'Emerald Grove', icon: '🌳', tier: 'Uncommon',
    accent: SPRITE_KINGDOM_PALETTE.green, families: ['forest'],
    unlock: 'Meet the Forest family', blurb: 'A forest homeland grown on the back of a sleeping island.',
  },
  {
    id: 'crystal-ocean', name: 'Crystal Ocean', icon: '🌊', tier: 'Rare',
    accent: SPRITE_KINGDOM_PALETTE.cyan, families: ['ocean'],
    unlock: 'Meet the Ocean family', blurb: 'A sea held in a crystal bowl, with tides that answer the moon.',
  },
  {
    id: 'aurora-peaks', name: 'Aurora Peaks', icon: '🏔️', tier: 'Epic',
    accent: SPRITE_KINGDOM_PALETTE.purple, families: ['aurora'],
    unlock: 'Meet Aurora and chart 2 constellations', blurb: 'Ridge lights, dream observatories and the Lyra shrine.',
  },
  {
    id: 'solar-sanctuary', name: 'Solar Sanctuary', icon: '🌅', tier: 'Legendary',
    accent: SPRITE_KINGDOM_PALETTE.orange, families: ['solar'],
    unlock: 'Meet Solar Phoenix and chart 3 constellations', blurb: 'A warm plateau where the sun rests between seasons.',
  },
  {
    id: 'nebula-gardens', name: 'Nebula Gardens', icon: '🌈', tier: 'Mythic',
    accent: SPRITE_KINGDOM_PALETTE.pink, families: ['nebula'],
    unlock: 'Meet Rainbow Nebula and chart 5 constellations', blurb: 'Impossible gardens planted in the colours between stars.',
  },
  {
    id: 'celestial-kingdom', name: 'Celestial Kingdom', icon: '👑', tier: 'Divine',
    accent: SPRITE_KINGDOM_PALETTE.gold, families: ['royal'],
    unlock: 'Meet Constellation Royal and chart all 7 constellations', blurb: 'The broken crown, the royal castle and the road to the Infinite Sky Realm.',
  },
]);

const SPRITE_KINGDOM_STRUCTURES = Object.freeze([
  { id: 'hatchery', name: 'Hatchery', icon: '🥚', families: 1, constellations: 0, effect: 'One warm nest and a shared incubation glow.', tiers: ['Woven Nest', 'Cloud Incubator', 'Starforged Hatchery'] },
  { id: 'family-home', name: 'Family Home', icon: '🏡', families: 2, constellations: 0, effect: 'Family beds, a pantry shelf and a tree wall.', tiers: ['Cottage', 'Sky Lodge', 'Ancestral Manor'] },
  { id: 'garden', name: 'Garden', icon: '🌱', families: 2, constellations: 1, effect: 'Grows family treats and constellation seeds.', tiers: ['Herb Patch', 'Moon Garden', 'Celestial Arboretum'] },
  { id: 'habitat-pod', name: 'Habitat Pod', icon: '🫧', families: 3, constellations: 1, effect: 'A second biome for visiting families.', tiers: ['Moss Pod', 'Tide Pod', 'Aurora Pod'] },
  { id: 'training-area', name: 'Training Area', icon: '🎯', families: 4, constellations: 2, effect: 'Star Challenge practice and faster level growth.', tiers: ['Cloud Ring', 'Wind Course', 'Grand Celestial Arena'] },
  { id: 'crystal-mine', name: 'Crystal Mine', icon: '💎', families: 5, constellations: 2, effect: 'Moon Crystals and Solar Gems for upgrades.', tiers: ['Shallow Seam', 'Prism Shaft', 'Starheart Mine'] },
  { id: 'star-tower', name: 'Star Tower', icon: '🗼', families: 6, constellations: 3, effect: 'Reads nearby constellations and reveals sky roads.', tiers: ['Watchtower', 'Astral Spire', 'Orion Lighthouse'] },
  { id: 'constellation-shrine', name: 'Constellation Shrine', icon: '🌌', families: 6, constellations: 5, effect: 'Holds a charted constellation and its blessing.', tiers: ['Stone Circle', 'Starlit Shrine', 'Network Nexus'] },
  { id: 'royal-castle', name: 'Royal Castle', icon: '👑', families: 7, constellations: 7, effect: 'The Grand Sprite Keeper’s seat and the endgame gate.', tiers: ['Royal Hall', 'Crown Keep', 'Celestial Palace'] },
]);

const SPRITE_KINGDOM_CHAPTERS = Object.freeze([
  { n: 1, title: 'The First Hatchling', icon: '🥚', unlock: 'Starter Egg · First Habitat', requirement: 'Always open', blurb: 'A Divine Egg falls through the clouds and chooses a new Keeper.' },
  { n: 2, title: 'Echoes of the Stars', icon: '✨', unlock: 'Exploration · Star Fragments', requirement: 'Meet 1 family', blurb: 'The first constellation speaks in a voice only the hatchling can hear.' },
  { n: 3, title: 'The Lost Grove', icon: '🌳', unlock: 'Forest Family', requirement: 'Meet 2 families', blurb: 'A road of moss leads to a grove that has been waiting for a gardener.' },
  { n: 4, title: 'Secrets Beneath the Crystal Sea', icon: '🌊', unlock: 'Ocean Family', requirement: 'Meet 3 families', blurb: 'The tide pulls back and shows a city made of sea-glass.' },
  { n: 5, title: 'The Aurora Awakens', icon: '🌌', unlock: 'Aurora Family', requirement: 'Meet 4 families', blurb: 'The northern lights bend into a doorway, and the doorway is dreaming.' },
  { n: 6, title: 'Flames of the Solar Sanctuary', icon: '☀️', unlock: 'Solar Phoenix Family', requirement: 'Meet 5 families', blurb: 'A phoenix remembers a Keeper who has not been born yet.' },
  { n: 7, title: 'The Nebula Gardens', icon: '🌈', unlock: 'Mythic Family', requirement: 'Meet 6 families', blurb: 'The gardens grow in colours that have no names in the Hollow.' },
  { n: 8, title: 'The Celestial Kingdom', icon: '👑', unlock: 'Divine Family', requirement: 'Meet 7 families', blurb: 'The broken crown is found, and it recognizes the hatchling.' },
  { n: 9, title: 'The Broken Crown', icon: '🜲', unlock: 'Lost royal relics', requirement: 'Chart 4 constellations', blurb: 'Every relic is a memory. Every memory is a piece of the old network.' },
  { n: 10, title: 'The Grand Convergence', icon: '🌠', unlock: 'Restore all constellations · Grand Sprite Keeper', requirement: 'Chart all 7 constellations', blurb: 'The sky roads relight, the islands rejoin, and the Hollow remembers its name.' },
]);

const SPRITE_KINGDOM_QUESTS = Object.freeze([
  { id: 'main-road', group: 'Main', title: 'Follow the Stardrift road', icon: '📖', stat: 'chapters', goal: 10, reward: 'Regions, buildings, eggs and story Puffles.' },
  { id: 'daily-hatch', group: 'Daily', title: 'Hatch an egg', icon: '🥚', stat: 'hatches', goal: 1, reward: '120 Stardust and a star fragment.' },
  { id: 'daily-feed', group: 'Daily', title: 'Feed 5 Puffles', icon: '🍎', stat: 'feeds', goal: 5, reward: '160 Stardust and a family treat.' },
  { id: 'daily-earn', group: 'Daily', title: 'Collect 250 Stardust', icon: '✨', stat: 'earned', goal: 250, reward: 'A Moon Crystal shard.' },
  { id: 'daily-expedition', group: 'Daily', title: 'Complete an expedition', icon: '🧭', stat: 'travels', goal: 1, reward: 'A region map and 180 Stardust.' },
  { id: 'weekly-level', group: 'Weekly', title: 'Raise a Puffle to level 25', icon: '📈', stat: 'bestLevel', goal: 25, reward: 'Solar Gem and a training boost.' },
  { id: 'weekly-species', group: 'Weekly', title: 'Discover a new family', icon: '🐾', stat: 'familiesMet', goal: 3, reward: 'A family banner and 500 Stardust.' },
  { id: 'weekly-build', group: 'Weekly', title: 'Restore a kingdom structure', icon: '🏗️', stat: 'structures', goal: 3, reward: 'A Moon Crystal and a build token.' },
  { id: 'family-reunion', group: 'Family', title: 'Family Reunion', icon: '👨‍👩‍👧‍👦', stat: 'bestLevel', goal: 50, reward: 'A family portrait and ancestry record.' },
  { id: 'lost-ancestor', group: 'Family', title: 'Lost Ancestor', icon: '🕯️', stat: 'bloodlines', goal: 3, reward: 'A bloodline relic and a royal story.' },
  { id: 'generations-light', group: 'Family', title: 'Generations of Light', icon: '🌟', stat: 'generations', goal: 3, reward: 'A constellation trail and family title.' },
  { id: 'orion-path', group: 'Constellation', title: 'Restore the Hunter’s Path', icon: '🏹', stat: 'constellations', goal: 1, reward: 'Orion’s blessing and a Star Tower blueprint.' },
  { id: 'lyra-music', group: 'Constellation', title: 'Recover the lost celestial music', icon: '🎵', stat: 'constellations', goal: 2, reward: 'The Lyra chime and an Aurora egg.' },
  { id: 'pegasus-bridges', group: 'Constellation', title: 'Repair the cloud bridges', icon: '🪽', stat: 'constellations', goal: 3, reward: 'A new island road and a Pegasus banner.' },
  { id: 'draco-tablets', group: 'Constellation', title: 'Decode the ancient star tablets', icon: '🐉', stat: 'constellations', goal: 4, reward: 'A Royal tablet and a Star Tower upgrade.' },
  { id: 'phoenix-forge', group: 'Constellation', title: 'Relight the solar forge', icon: '🔥', stat: 'constellations', goal: 5, reward: 'A Solar Gem and a phoenix crown.' },
  { id: 'andromeda-garden', group: 'Constellation', title: 'Plant the Nebula Garden', icon: '🌠', stat: 'constellations', goal: 6, reward: 'A Nebula Garden and a rainbow trail.' },
  { id: 'cygnus-network', group: 'Constellation', title: 'Restore the Celestial Network', icon: '🌌', stat: 'constellations', goal: 7, reward: 'The Grand Convergence and the Infinite Sky Realm.' },
  { id: 'royal-bloodline', group: 'Royal', title: 'Awaken the Divineblood', icon: '👑', stat: 'bloodlines', goal: 5, reward: 'Royal cosmetics and a Divine form.' },
  { id: 'royal-crown', group: 'Royal', title: 'Recover the broken crown', icon: '🜲', stat: 'chapters', goal: 9, reward: 'The crown, a royal Puffle and a celestial power.' },
]);

const SPRITE_KINGDOM_EVENTS = Object.freeze([
  { name: 'Spring Bloom Festival', icon: '🌸', months: [2, 3, 4], exclusive: 'Blossom Puffles', accent: SPRITE_KINGDOM_PALETTE.green, blurb: 'Petals fall upward for one week, and every garden grows a little faster.' },
  { name: 'Summer Sun Celebration', icon: '☀️', months: [5, 6, 7], exclusive: 'Sunbeam Puffles', accent: SPRITE_KINGDOM_PALETTE.orange, blurb: 'The Solar Sanctuary opens its gates and the sky stays gold past midnight.' },
  { name: 'Aurora Night Festival', icon: '🌌', months: [8, 9, 10], exclusive: 'Dreamlight Puffles', accent: SPRITE_KINGDOM_PALETTE.purple, blurb: 'The aurora comes low enough to walk through, and dreams leave footprints.' },
  { name: 'Winter Starfall', icon: '❄️', months: [11, 0, 1], exclusive: 'Frost Crystal Puffles', accent: SPRITE_KINGDOM_PALETTE.cyan, blurb: 'Stars fall softly as snow and gather in the hatchery windows.' },
]);

const SPRITE_KINGDOM_COSMETICS = Object.freeze([
  { category: 'Crowns', icon: '👑', items: ['Cloud Circlet', 'Solar Diadem', 'Constellation Crown'], unlock: 'Family levels and royal chapters' },
  { category: 'Wings', icon: '🪽', items: ['Petal Wings', 'Tide Wings', 'Aurora Wings'], unlock: 'Adult forms and constellation charts' },
  { category: 'Scarves', icon: '🧣', items: ['Grove Scarf', 'Nebula Scarf', 'Royal Mantle'], unlock: 'Family quests and seasonal events' },
  { category: 'Auras', icon: '✨', items: ['Starblood Sparkle', 'Solar Halo', 'Divine Halo'], unlock: 'Bloodline discoveries' },
  { category: 'Titles', icon: '🏅', items: ['Sky Gardener', 'Star Cartographer', 'Grand Sprite Keeper'], unlock: 'Story chapters and endgame goals' },
  { category: 'Constellation Trails', icon: '🌠', items: ['Orion Trail', 'Lyra Trail', 'Cygnus Trail'], unlock: 'Charting each constellation' },
  { category: 'Family Banners', icon: '🚩', items: ['Cloud Banner', 'Forest Banner', 'Royal Banner'], unlock: 'Meeting each family' },
]);

const SPRITE_KINGDOM_GOALS = Object.freeze([
  { id: 'every-puffle', label: 'Discover every Sprite Puffle', icon: '🐾', progress: () => kingdomUniqueElements(SPRITE_PUFFLE_FAMILY.map((row) => row.key)), total: () => (typeof SPRITE_PUFFLE_FAMILY !== 'undefined' ? SPRITE_PUFFLE_FAMILY.length : 0) },
  { id: 'every-egg', label: 'Unlock every egg', icon: '🥚', progress: () => kingdomUniqueElements(TYPE_EGG_SPECIES), total: () => (typeof TYPE_EGG_SPECIES !== 'undefined' ? TYPE_EGG_SPECIES.length : 0) },
  { id: 'every-constellation', label: 'Complete every constellation', icon: '🌌', progress: () => kingdomChartedCount(), total: () => SPRITE_KINGDOM_CONSTELLATIONS.length },
  { id: 'ultimate-kingdom', label: 'Build the ultimate kingdom', icon: '🏰', progress: () => kingdomStructureCount(), total: () => SPRITE_KINGDOM_STRUCTURES.length },
  { id: 'divine-bloodline', label: 'Obtain a Divine bloodline', icon: '👑', progress: () => (kingdomBloodlineFound('divineblood') ? 1 : 0), total: () => 1 },
  { id: 'max-family-tree', label: 'Max every family tree', icon: '🌳', progress: () => SPRITE_KINGDOM_FAMILIES.filter((family) => kingdomFamilyBest(family) >= 100).length, total: () => SPRITE_KINGDOM_FAMILIES.length },
  { id: 'mythic-variants', label: 'Collect Mythic variants', icon: '✨', progress: () => kingdomOwnedRarities(['mythic']), total: () => 1 },
  { id: 'divine-variants', label: 'Collect Divine variants', icon: '💠', progress: () => kingdomOwnedRarities(['divine']), total: () => 1 },
  { id: 'grand-keeper', label: 'Reach Grand Sprite Keeper', icon: '🏆', progress: () => (kingdomRank().key === 'grand' ? 1 : 0), total: () => 1 },
  { id: 'celestial-network', label: 'Restore the entire Celestial Network', icon: '🌠', progress: () => (kingdomChartedCount() >= 7 && kingdomChapterCount() >= 10 ? 1 : 0), total: () => 1 },
]);

/* ---------------------------------------------------------------------------
   Save-derived progress. Nothing here writes to the save: every number is read
   from sprites, stats and coins the game already keeps.
   ------------------------------------------------------------------------- */

function kingdomSprites() {
  try {
    return typeof state !== 'undefined' && Array.isArray(state.sprites) ? state.sprites : [];
  } catch (err) {
    return [];
  }
}

function kingdomStats() {
  try {
    return typeof state !== 'undefined' && state.stats && typeof state.stats === 'object' ? state.stats : {};
  } catch (err) {
    return {};
  }
}

function kingdomCoins() {
  try {
    return Math.max(0, Number(state && state.coins) || 0);
  } catch (err) {
    return 0;
  }
}

function kingdomFamilyFor(id) {
  return SPRITE_KINGDOM_FAMILIES.find((family) => family.id === id) || null;
}

function kingdomFamilySprites(family) {
  if (!family) return [];
  return kingdomSprites().filter((sprite) => sprite && sprite.element === family.base);
}

function kingdomFamilyEggs(family) {
  return kingdomFamilySprites(family).filter((sprite) => sprite.stage === 'egg');
}

function kingdomFamilyHatched(family) {
  return kingdomFamilySprites(family).filter((sprite) => sprite.stage !== 'egg');
}

function kingdomFamilyBest(family) {
  return kingdomFamilyHatched(family).reduce((best, sprite) => Math.max(best, Number(sprite.level) || 1), 0);
}

function kingdomFamilyGenerations(family) {
  const rows = kingdomFamilyHatched(family);
  return rows.reduce((best, sprite) => Math.max(best, Math.max(1, Number(sprite.gen) || 1)), 0);
}

function kingdomFamilyMet(family) {
  return kingdomFamilySprites(family).length > 0;
}

function kingdomFamilyForms(family) {
  const best = kingdomFamilyBest(family);
  return SPRITE_KINGDOM_FORMS.filter((form) => best >= form.level).length;
}

function kingdomFamiliesMet() {
  return SPRITE_KINGDOM_FAMILIES.filter(kingdomFamilyMet).length;
}

function kingdomBloodlineFound(key) {
  const line = SPRITE_KINGDOM_BLOODLINES.find((bloodline) => bloodline.key === key);
  if (!line) return false;
  const family = kingdomFamilyFor(line.family);
  return !!family && kingdomFamilyBest(family) >= line.level;
}

function kingdomBloodlineCount() {
  return SPRITE_KINGDOM_BLOODLINES.filter((bloodline) => kingdomBloodlineFound(bloodline.key)).length;
}

function kingdomConstellationOpen(constellation) {
  const family = kingdomFamilyFor(constellation.family);
  return !!family && kingdomFamilyBest(family) >= constellation.level;
}

function kingdomChartedCount() {
  return SPRITE_KINGDOM_CONSTELLATIONS.filter(kingdomConstellationOpen).length;
}

function kingdomRegionOpen(region) {
  const met = kingdomFamiliesMet();
  const charted = kingdomChartedCount();
  if (region.id === 'cloud-haven') return true;
  if (region.id === 'emerald-grove') return met >= 2;
  if (region.id === 'crystal-ocean') return met >= 3;
  if (region.id === 'aurora-peaks') return met >= 4 && charted >= 2;
  if (region.id === 'solar-sanctuary') return met >= 5 && charted >= 3;
  if (region.id === 'nebula-gardens') return met >= 6 && charted >= 5;
  if (region.id === 'celestial-kingdom') return met >= 7 && charted >= 7;
  return false;
}

function kingdomRegionCount() {
  return SPRITE_KINGDOM_REGIONS.filter(kingdomRegionOpen).length;
}

function kingdomStructureOpen(structure) {
  return kingdomFamiliesMet() >= structure.families && kingdomChartedCount() >= structure.constellations;
}

function kingdomStructureCount() {
  return SPRITE_KINGDOM_STRUCTURES.filter(kingdomStructureOpen).length;
}

function kingdomChapterOpen(chapter) {
  const met = kingdomFamiliesMet();
  const charted = kingdomChartedCount();
  if (chapter.n === 1) return true;
  if (chapter.n <= 8) return met >= chapter.n - 1;
  if (chapter.n === 9) return met >= 7 && charted >= 4;
  return met >= 7 && charted >= 7;
}

function kingdomChapterCount() {
  return SPRITE_KINGDOM_CHAPTERS.filter(kingdomChapterOpen).length;
}

function kingdomUniqueElements(keys) {
  const owned = new Set(kingdomSprites().map((sprite) => sprite && sprite.element).filter(Boolean));
  return (Array.isArray(keys) ? keys : []).filter((key) => owned.has(key)).length;
}

function kingdomOwnedRarities(rarities) {
  if (typeof SPRITE_PUFFLE_FAMILY === 'undefined' || !Array.isArray(SPRITE_PUFFLE_FAMILY)) return 0;
  const wanted = new Set(rarities);
  const owned = new Set(kingdomSprites().map((sprite) => sprite && sprite.element).filter(Boolean));
  return SPRITE_PUFFLE_FAMILY.filter((row) => owned.has(row.key) && wanted.has(row.eggRarity || row.rarity)).length;
}

function kingdomBestLevel() {
  return kingdomSprites().reduce((best, sprite) => Math.max(best, Number(sprite.level) || 0), 0);
}

function kingdomGenerations() {
  return kingdomSprites().reduce((best, sprite) => Math.max(best, Math.max(1, Number(sprite.gen) || 1)), 0);
}

function kingdomQuestProgress(quest) {
  if (!quest) return { have: 0, need: 1, pct: 0, done: false };
  const stats = kingdomStats();
  let have = 0;
  if (quest.stat === 'chapters') have = kingdomChapterCount();
  else if (quest.stat === 'familiesMet') have = kingdomFamiliesMet();
  else if (quest.stat === 'bestLevel') have = kingdomBestLevel();
  else if (quest.stat === 'structures') have = kingdomStructureCount();
  else if (quest.stat === 'bloodlines') have = kingdomBloodlineCount();
  else if (quest.stat === 'generations') have = kingdomGenerations();
  else if (quest.stat === 'constellations') have = kingdomChartedCount();
  else have = Number(stats[quest.stat]) || 0;
  const need = Math.max(1, Number(quest.goal) || 1);
  const pct = Math.max(0, Math.min(100, Math.round((have / need) * 100)));
  return { have, need, pct, done: have >= need };
}

function kingdomScore() {
  const familyPart = (kingdomFamiliesMet() / SPRITE_KINGDOM_FAMILIES.length) * 30;
  const chartPart = (kingdomChartedCount() / SPRITE_KINGDOM_CONSTELLATIONS.length) * 24;
  const chapterPart = (kingdomChapterCount() / SPRITE_KINGDOM_CHAPTERS.length) * 20;
  const bloodPart = (kingdomBloodlineCount() / SPRITE_KINGDOM_BLOODLINES.length) * 14;
  const buildPart = (kingdomStructureCount() / SPRITE_KINGDOM_STRUCTURES.length) * 12;
  return Math.max(0, Math.min(100, Math.round(familyPart + chartPart + chapterPart + bloodPart + buildPart)));
}

function kingdomRank() {
  const score = kingdomScore();
  if (score >= 95) return { key: 'grand', name: 'Grand Sprite Keeper', icon: '👑', blurb: 'The sky roads answer when you call.' };
  if (score >= 78) return { key: 'celestial', name: 'Celestial Sovereign', icon: '🌠', blurb: 'The constellations know your name.' };
  if (score >= 58) return { key: 'royal', name: 'Royal Keeper', icon: '🏰', blurb: 'A kingdom is taking shape around you.' };
  if (score >= 36) return { key: 'starcartographer', name: 'Star Cartographer', icon: '🧭', blurb: 'The broken roads are beginning to make sense.' };
  if (score >= 16) return { key: 'grower', name: 'Sky Gardener', icon: '🌱', blurb: 'Your first families have found their feet.' };
  return { key: 'new', name: 'New Sprite Keeper', icon: '✨', blurb: 'A Divine Egg is waiting for you.' };
}

function kingdomWallet() {
  const stats = kingdomStats();
  return [
    { label: 'Stardust', value: kingdomCoins(), icon: '✨', note: 'coins in the Hollow' },
    { label: 'Moon Crystals', value: Math.floor((Number(stats.earned) || 0) / 500), icon: '💎', note: 'earned through care' },
    { label: 'Solar Gems', value: kingdomFamiliesMet(), icon: '🔆', note: 'one per family met' },
    { label: 'Celestial Crowns', value: kingdomChartedCount(), icon: '👑', note: 'one per constellation' },
    { label: 'Royal Stars', value: kingdomChapterCount(), icon: '🌟', note: 'one per chapter' },
  ];
}

function kingdomEggPrice(family) {
  if (!family || typeof TYPE_EGG_PRICE === 'undefined') return 0;
  return Number(TYPE_EGG_PRICE[family.base] || TYPE_EGG_BASE_PRICE && TYPE_EGG_BASE_PRICE[family.base] || 0) || 0;
}

function kingdomEscape(value) {
  return typeof esc === 'function'
    ? esc(value)
    : String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function kingdomBar(have, need, className = '') {
  const total = Math.max(1, Number(need) || 1);
  const value = Math.max(0, Math.min(total, Number(have) || 0));
  const pct = Math.round((value / total) * 100);
  return `<span class="kp-bar ${className}" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${value}" aria-label="${value} of ${total}"><i style="width:${pct}%"></i></span>`;
}

function kingdomEggArt(family, large = false) {
  if (!family || !family.egg) return '';
  const egg = family.egg;
  return `<span class="kp-egg${large ? ' kp-egg-lg' : ''}" style="--kp-shell:${egg.shell};--kp-shell2:${egg.shell2};--kp-glow:${egg.glow}" aria-hidden="true">
    <i class="kp-egg-shine"></i>
    <i class="kp-egg-star kp-s1"></i><i class="kp-egg-star kp-s2"></i><i class="kp-egg-star kp-s3"></i>
    <i class="kp-egg-mark">${family.icon}</i>
  </span>`;
}

function kingdomStarsArt(constellation) {
  if (!constellation) return '';
  const points = Array.isArray(constellation.points) ? constellation.points : [];
  const links = Array.isArray(constellation.links) ? constellation.links : [];
  const lines = links.map(([a, b]) => {
    const from = points[a];
    const to = points[b];
    if (!from || !to) return '';
    return `<line x1="${from[0]}" y1="${from[1]}" x2="${to[0]}" y2="${to[1]}" />`;
  }).join('');
  const dots = points.map(([x, y], index) => `<circle cx="${x}" cy="${y}" r="${index === 3 ? 2.6 : 1.9}" />`).join('');
  return `<svg class="kp-stars" viewBox="0 0 100 60" role="img" aria-label="${kingdomEscape(constellation.name)} constellation" style="--kp-star:${constellation.accent}">
    <g class="kp-star-lines">${lines}</g><g class="kp-star-dots">${dots}</g>
  </svg>`;
}

function kingdomFamilyCard(family) {
  const best = kingdomFamilyBest(family);
  const eggs = kingdomFamilyEggs(family).length;
  const owned = kingdomFamilyHatched(family);
  const hatched = owned.length;
  const forms = kingdomFamilyForms(family);
  const met = kingdomFamilyMet(family);
  const price = kingdomEggPrice(family);
  const bloodline = SPRITE_KINGDOM_BLOODLINES.find((line) => line.key === family.bloodline);
  const bloodFound = bloodline ? kingdomBloodlineFound(bloodline.key) : false;
  /* The card used to dead-end: it showed a level and a hatch price, but the
     sprite you already own was unreachable. Lead with the real one. */
  const lead = owned.slice().sort((a, b) => (Number(b.level) || 1) - (Number(a.level) || 1))[0] || null;
  const leadName = lead
    ? kingdomEscape(typeof displayName === 'function' ? displayName(lead) : (lead.name || 'your sprite'))
    : '';
  return `<article class="kp-family${met ? ' is-met' : ''}" data-kp-family="${family.id}" style="--kp-accent:${family.accent};--kp-accent2:${family.accent2}">
    <div class="kp-family-head">
      <div class="kp-family-title">
        ${kingdomEggArt(family)}
        <div>
          <div class="kp-kicker">${family.tierLabel} · ${kingdomEscape(family.theme)}</div>
          <h3>${family.icon} ${kingdomEscape(family.name)}</h3>
          <p class="kp-base">Anchored to ${kingdomEscape(family.baseName)} · ${met ? `${hatched} hatched${eggs ? ` · ${eggs} egg${eggs === 1 ? '' : 's'}` : ''}` : 'not met yet'}</p>
        </div>
      </div>
      <span class="kp-tier" style="--kp-tier:${family.accent}">${family.egg.rarity}</span>
    </div>
    <p class="kp-lore">${kingdomEscape(family.blurb)}</p>
    <div class="kp-family-meter">
      <div class="between"><span class="kp-label">Royal form progress</span><b>${best} / 100</b></div>
      ${kingdomBar(best, 100)}
    </div>
    <div class="kp-forms" aria-label="${kingdomEscape(family.name)} growth forms">
      ${SPRITE_KINGDOM_FORMS.map((form) => {
        const open = best >= form.level;
        return `<span class="kp-form${open ? ' is-open' : ''}" title="${kingdomEscape(form.perk)}">
          <i>${open ? form.icon : '🔒'}</i><b>${kingdomEscape(form.name)}</b><small>Lv ${form.level}</small>
        </span>`;
      }).join('')}
    </div>
    <div class="kp-family-foot">
      <span class="kp-chip" style="--kp-chip:${family.accent}">${bloodline ? `${bloodline.icon} ${kingdomEscape(bloodline.name)}` : 'No bloodline'}${bloodFound ? ' · found' : ''}</span>
      <span class="kp-chip">🌳 ${Math.max(1, kingdomFamilyGenerations(family))} gen · ${forms}/6 forms</span>
      <span class="kp-foot-actions">
        ${lead
          ? `<button class="btn btn-sm btn-soft" type="button" data-kp-open="${lead.id}" title="Open ${leadName}" aria-label="Open ${leadName}">👀 Open</button>`
          : `<button class="btn btn-sm btn-soft" type="button" data-kp-nest="${family.id}" aria-label="Open the Nest to hatch one">🥚 Nest</button>`}
        <button class="btn btn-sm btn-primary" type="button" data-kp-hatch="${family.id}"${price ? '' : ' disabled'}>
          🥚 ${met ? 'Hatch another' : 'Hatch egg'}${price ? ` · ${price.toLocaleString()}` : ''}
        </button>
      </span>
    </div>
  </article>`;
}

function kingdomEggCard(family) {
  const egg = family.egg;
  const met = kingdomFamilyMet(family);
  const price = kingdomEggPrice(family);
  return `<article class="kp-egg-card" style="--kp-accent:${family.accent};--kp-accent2:${family.accent2}">
    <div class="kp-egg-stage">${kingdomEggArt(family, true)}</div>
    <div class="kp-egg-copy">
      <div class="between"><h3>${family.icon} ${kingdomEscape(egg.name)}</h3><span class="kp-tier" style="--kp-tier:${family.accent}">${egg.rarity}</span></div>
      <p class="kp-base">${kingdomEscape(family.name)} · ${kingdomEscape(egg.time)} incubation</p>
      <dl class="kp-egg-facts">
        <div><dt>Shell</dt><dd>${kingdomEscape(egg.pattern)}</dd></div>
        <div><dt>Glow</dt><dd>${kingdomEscape(egg.effect)}</dd></div>
        <div><dt>Particles</dt><dd>${kingdomEscape(egg.particles)}</dd></div>
        <div><dt>Marking</dt><dd>${kingdomEscape(egg.marking)}</dd></div>
        <div><dt>Source</dt><dd>${kingdomEscape(egg.source)}</dd></div>
      </dl>
      <div class="between kp-egg-actions">
        <span class="kp-chip">${met ? '✅ Family met' : '🌱 Waiting for its Keeper'} · ${kingdomCoins() >= price && price ? 'affordable' : `${price ? price.toLocaleString() : '—'} Stardust`}</span>
        <button class="btn btn-sm btn-primary" type="button" data-kp-hatch="${family.id}"${price ? '' : ' disabled'}>Hatch in the Nest</button>
      </div>
    </div>
  </article>`;
}

function kingdomBloodlineCard(line) {
  const family = kingdomFamilyFor(line.family);
  const best = family ? kingdomFamilyBest(family) : 0;
  const found = kingdomBloodlineFound(line.key);
  return `<article class="kp-bloodline${found ? ' is-found' : ''}" style="--kp-accent:${line.accent}">
    <div class="between"><h3>${line.icon} ${kingdomEscape(line.name)}</h3><span class="kp-tier" style="--kp-tier:${line.accent}">${found ? 'Found' : 'Dormant'}</span></div>
    <p class="kp-lore">${kingdomEscape(line.lore)}</p>
    <div class="kp-family-meter"><div class="between"><span class="kp-label">${family ? kingdomEscape(family.name) : 'Family'} bond</span><b>${best} / ${line.level}</b></div>${kingdomBar(best, line.level)}</div>
    <div class="kp-fact"><span>Power</span><b>${kingdomEscape(line.effect)}</b></div>
    <div class="kp-fact"><span>Inheritance</span><b>${kingdomEscape(line.inherit)}</b></div>
  </article>`;
}

function kingdomConstellationCard(constellation) {
  const open = kingdomConstellationOpen(constellation);
  const family = kingdomFamilyFor(constellation.family);
  const best = family ? kingdomFamilyBest(family) : 0;
  return `<article class="kp-constellation${open ? ' is-open' : ''}" style="--kp-accent:${constellation.accent}">
    <div class="kp-constellation-art">${kingdomStarsArt(constellation)}</div>
    <div class="between"><h3>${constellation.icon} ${kingdomEscape(constellation.name)}</h3><span class="kp-tier" style="--kp-tier:${constellation.accent}">${open ? 'Charted' : 'Uncharted'}</span></div>
    <p class="kp-base">${kingdomEscape(constellation.theme)}${family ? ` · ${kingdomEscape(family.name)}` : ''}</p>
    <p class="kp-lore">${kingdomEscape(constellation.lore)}</p>
    <div class="kp-family-meter"><div class="between"><span class="kp-label">Family level</span><b>${best} / ${constellation.level}</b></div>${kingdomBar(best, constellation.level)}</div>
    <div class="kp-fact"><span>Unlocks</span><b>${kingdomEscape(constellation.reward)}</b></div>
  </article>`;
}

function kingdomRegionHTML() {
  return SPRITE_KINGDOM_REGIONS.map((region) => {
    const open = kingdomRegionOpen(region);
    return `<div class="kp-row${open ? ' is-open' : ''}" style="--kp-accent:${region.accent}">
      <span class="kp-row-icon">${open ? region.icon : '🔒'}</span>
      <span class="kp-row-copy"><b>${kingdomEscape(region.name)}</b><small>${kingdomEscape(region.blurb)}</small></span>
      <span class="kp-chip">${open ? 'Open' : kingdomEscape(region.unlock)}</span>
    </div>`;
  }).join('');
}

function kingdomStructuresHTML() {
  return SPRITE_KINGDOM_STRUCTURES.map((structure) => {
    const open = kingdomStructureOpen(structure);
    return `<div class="kp-structure${open ? ' is-open' : ''}">
      <div class="between"><b>${open ? structure.icon : '🔒'} ${kingdomEscape(structure.name)}</b><span class="kp-chip">${open ? 'Restored' : `${structure.families} families · ${structure.constellations} charts`}</span></div>
      <p>${kingdomEscape(structure.effect)}</p>
      <div class="kp-tier-track">${structure.tiers.map((tier, index) => `<span class="${open && index === 0 ? 'on' : ''}">${kingdomEscape(tier)}</span>`).join('')}</div>
    </div>`;
  }).join('');
}

function kingdomQuestHTML(group) {
  const rows = SPRITE_KINGDOM_QUESTS.filter((quest) => quest.group === group);
  return `<div class="kp-quest-group"><div class="kp-subhead"><b>${kingdomEscape(group)} quests</b><span>${rows.filter((quest) => kingdomQuestProgress(quest).done).length}/${rows.length} complete</span></div>
    ${rows.map((quest) => {
      const progress = kingdomQuestProgress(quest);
      return `<div class="kp-quest${progress.done ? ' is-done' : ''}">
        <span class="kp-quest-icon">${quest.icon}</span>
        <span class="kp-quest-copy"><b>${kingdomEscape(quest.title)}</b><small>${kingdomEscape(quest.reward)}</small>${kingdomBar(progress.have, progress.need)}</span>
        <span class="kp-quest-count">${Math.min(progress.have, progress.need).toLocaleString()}/${progress.need.toLocaleString()}</span>
      </div>`;
    }).join('')}
  </div>`;
}

function kingdomChapterHTML() {
  return `<ol class="kp-chapters">${SPRITE_KINGDOM_CHAPTERS.map((chapter) => {
    const open = kingdomChapterOpen(chapter);
    return `<li class="${open ? 'is-open' : ''}">
      <span class="kp-chapter-dot">${open ? chapter.icon : chapter.n}</span>
      <span class="kp-chapter-copy"><b>Chapter ${chapter.n} · ${kingdomEscape(chapter.title)}</b><small>${kingdomEscape(chapter.blurb)}</small><em>${open ? 'Unlocked' : kingdomEscape(chapter.requirement)} · ${kingdomEscape(chapter.unlock)}</em></span>
    </li>`;
  }).join('')}</ol>`;
}

function kingdomEventsHTML() {
  const month = new Date().getMonth();
  return SPRITE_KINGDOM_EVENTS.map((event) => {
    const live = event.months.includes(month);
    return `<div class="kp-event${live ? ' is-live' : ''}" style="--kp-accent:${event.accent}">
      <div class="between"><b>${event.icon} ${kingdomEscape(event.name)}</b><span class="kp-chip">${live ? 'Live now' : 'Out of season'}</span></div>
      <p>${kingdomEscape(event.blurb)}</p>
      <span class="kp-chip">${event.icon} ${kingdomEscape(event.exclusive)}</span>
    </div>`;
  }).join('');
}

function kingdomCosmeticsHTML() {
  return SPRITE_KINGDOM_COSMETICS.map((group) => `<div class="kp-cosmetic">
    <div class="between"><b>${group.icon} ${kingdomEscape(group.category)}</b><span class="kp-chip">${kingdomEscape(group.unlock)}</span></div>
    <div class="kp-cosmetic-list">${group.items.map((item) => `<span>${kingdomEscape(item)}</span>`).join('')}</div>
  </div>`).join('');
}

function kingdomGoalsHTML() {
  return SPRITE_KINGDOM_GOALS.map((goal) => {
    const total = Math.max(1, Number(goal.total()) || 1);
    const have = Math.max(0, Math.min(total, Number(goal.progress()) || 0));
    return `<div class="kp-goal${have >= total ? ' is-done' : ''}">
      <span class="kp-goal-icon">${have >= total ? '✅' : goal.icon}</span>
      <span class="kp-goal-copy"><b>${kingdomEscape(goal.label)}</b>${kingdomBar(have, total)}</span>
      <span class="kp-goal-count">${have.toLocaleString()}/${total.toLocaleString()}</span>
    </div>`;
  }).join('');
}

function kingdomHeroHTML() {
  const rank = kingdomRank();
  const score = kingdomScore();
  return `<section class="kp-hero">
    <div class="kp-hero-glow" aria-hidden="true"></div>
    <div class="kp-hero-top">
      <span class="kp-crown" aria-hidden="true">👑</span>
      <div><div class="kp-kicker">The Grand Celestial Network</div><h2>Sprite Puffle Kingdom</h2><p>Hatch constellation eggs, raise seven families, chart the broken sky and become the Grand Sprite Keeper.</p></div>
      <span class="kp-rank">${rank.icon} ${kingdomEscape(rank.name)}</span>
    </div>
    <div class="kp-hero-meter"><div class="between"><span>${kingdomEscape(rank.blurb)}</span><b>${score}%</b></div>${kingdomBar(score, 100)}</div>
    <div class="kp-hero-stats">
      <span><b>${kingdomFamiliesMet()}/7</b><small>families met</small></span>
      <span><b>${kingdomChartedCount()}/7</b><small>constellations</small></span>
      <span><b>${kingdomBloodlineCount()}/5</b><small>bloodlines</small></span>
      <span><b>${kingdomChapterCount()}/10</b><small>chapters</small></span>
      <span><b>${kingdomStructureCount()}/9</b><small>structures</small></span>
    </div>
    <div class="kp-wallet">${kingdomWallet().map((row) => `<span title="${kingdomEscape(row.note)}"><i>${row.icon}</i><b>${Math.max(0, row.value).toLocaleString()}</b><small>${kingdomEscape(row.label)}</small></span>`).join('')}</div>
  </section>`;
}

function kingdomTabsHTML(active) {
  const tabs = [
    ['families', '🐾', 'Families'], ['eggs', '🥚', 'Eggs'], ['bloodlines', '🧬', 'Bloodlines'],
    ['constellations', '🌌', 'Sky Charts'], ['kingdom', '🏰', 'Kingdom'], ['story', '📖', 'Story'],
  ];
  return `<nav class="kp-tabs" role="tablist" aria-label="Sprite Puffle Kingdom sections">${tabs.map(([key, icon, label]) =>
    `<button type="button" role="tab" aria-selected="${key === active}" class="${key === active ? 'on' : ''}" data-kp-tab="${key}"><span>${icon}</span>${label}</button>`).join('')}</nav>`;
}

function kingdomPanelHTML(tab) {
  if (tab === 'eggs') {
    return `<div class="kp-section-head"><h3>Constellation eggs</h3><p>Every family egg is a real type egg in the Nest. The Kingdom shell art is the constellation treatment; hatching buys the family's egg and sends it to your nest.</p></div>
      <div class="kp-eggs">${SPRITE_KINGDOM_FAMILIES.map(kingdomEggCard).join('')}</div>
      <div class="kp-note">Hatch windows are the constellation incubation times. The Nest's own warming still applies, so a tap or a cozy nest can finish the job.</div>`;
  }
  if (tab === 'bloodlines') {
    const found = kingdomBloodlineCount();
    return `<div class="kp-section-head"><h3>Bloodlines</h3><p>${found} of ${SPRITE_KINGDOM_BLOODLINES.length} bloodlines awakened. Bloodlines pass through generations and add sparkle, trails, flames, orbiting stars or celestial powers.</p></div>
      <div class="kp-bloodlines">${SPRITE_KINGDOM_BLOODLINES.map(kingdomBloodlineCard).join('')}</div>
      <div class="kp-section-head"><h3>Secret hybrids</h3><p>These recipes are also registered as breeding pairs in the Hollow, so the existing Nursery can discover them.</p></div>
      <div class="kp-hybrids">${SPRITE_KINGDOM_HYBRIDS.map((hybrid) => `<article class="kp-hybrid" style="--kp-accent:${hybrid.colors[0]};--kp-accent2:${hybrid.colors[1]}">
        <div class="between"><h3>${hybrid.icon} ${kingdomEscape(hybrid.name)}</h3><span class="kp-chip">${hybrid.parents.map((id) => kingdomEscape((kingdomFamilyFor(id) || {}).short || id)).join(' + ')}</span></div>
        <p>${kingdomEscape(hybrid.blurb)}</p>
        <span class="kp-chip">${kingdomEscape(hybrid.requirement)}</span>
      </article>`).join('')}</div>`;
  }
  if (tab === 'constellations') {
    /* Two constellation systems ship side by side: these seven Kingdom sky
       charts, and the collection atlas's seed checklist. Say which is which and
       hand the player over, so "how many have I charted?" has one answer per
       screen instead of two competing counts. */
    const seeds = typeof Constellations !== 'undefined' && Array.isArray(Constellations.SEEDS)
      ? Constellations.SEEDS.length
      : 0;
    return `<div class="kp-section-head"><h3>The seven sky charts</h3><p>These are the Kingdom's own charts — one per family, unlocked by raising that family. Charting all seven relights the Celestial Network and opens the Infinite Sky Realm.</p></div>
      <div class="kp-atlas-link"><span><b>${seeds ? `${seeds} collection constellations` : 'The collection constellations'}</b><small>Habitat families, fusion bloodlines and signature forms. They are charted by what your sprites own, and counted in the Collection atlas.</small></span><button class="btn btn-soft btn-sm" type="button" data-kp-atlas>🌠 Open the atlas</button></div>
      <div class="kp-constellations">${SPRITE_KINGDOM_CONSTELLATIONS.map(kingdomConstellationCard).join('')}</div>`;
  }
  if (tab === 'kingdom') {
    return `<div class="kp-section-head"><h3>Floating kingdom</h3><p>${kingdomRegionCount()} of ${SPRITE_KINGDOM_REGIONS.length} regions open · ${kingdomStructureCount()} of ${SPRITE_KINGDOM_STRUCTURES.length} structures restored. Everything grows from families, charts and care you already have.</p></div>
      <div class="kp-columns">
        <section class="kp-column"><div class="kp-subhead"><b>Regions</b><span>Sky roads</span></div><div class="kp-rows">${kingdomRegionHTML()}</div></section>
        <section class="kp-column"><div class="kp-subhead"><b>Structures</b><span>Three tiers each</span></div><div class="kp-structures">${kingdomStructuresHTML()}</div></section>
      </div>
      <div class="kp-section-head"><h3>Star Challenges</h3><p>No combat in the Kingdom. Families compete through flying races, talent shows, puzzle solving, light performances and constellation mastery.</p></div>
      <div class="kp-challenges">
        ${[['🪽', 'Flying races', 'Speed and trust'], ['🎭', 'Talent shows', 'Personality and flair'], ['🧩', 'Puzzle solving', 'Cleverness and patience'], ['💡', 'Light performances', 'Aurora and solar control'], ['🌌', 'Constellation mastery', 'Chart every star']].map(([icon, name, note]) => `<span class="kp-challenge"><i>${icon}</i><b>${name}</b><small>${note}</small></span>`).join('')}
      </div>`;
  }
  if (tab === 'story') {
    return `<div class="kp-story-intro"><div class="kp-kicker">The Great Stardrift</div><h3>The night the sky broke</h3><p>Long ago the Great Celestial Network joined every island of Sprite Hollow. A disaster called the Great Stardrift shattered the constellations, scattered the floating islands and swallowed the ancient bloodlines. A Divine Egg has fallen into your hands. Restore the network, one family at a time.</p></div>
      <div class="kp-subhead"><b>Story chapters</b><span>${kingdomChapterCount()}/10 unlocked</span></div>
      ${kingdomChapterHTML()}
      <div class="kp-section-head"><h3>Quests</h3><p>Main quests advance the chapters. Daily, weekly, family, constellation and royal quests keep the kingdom moving.</p></div>
      <div class="kp-quests">${['Main', 'Daily', 'Weekly', 'Family', 'Constellation', 'Royal'].map(kingdomQuestHTML).join('')}</div>
      <div class="kp-section-head"><h3>Seasonal courts</h3><p>Each season brings an exclusive Puffle line to the Kingdom.</p></div>
      <div class="kp-events">${kingdomEventsHTML()}</div>
      <div class="kp-section-head"><h3>Cosmetics</h3><p>Pure customization. No cosmetic changes a stat, a hatch rate or a quest reward.</p></div>
      <div class="kp-cosmetics">${kingdomCosmeticsHTML()}</div>
      <div class="kp-section-head"><h3>Ultimate goals</h3><p>The long collection. Every goal reads the save you already have.</p></div>
      <div class="kp-goals">${kingdomGoalsHTML()}</div>
    `;
  }
  return `<div class="kp-section-head"><h3>Seven constellation families</h3><p>Each family grows through Hatchling, Child, Teen, Adult, Elder and Royal Form. Their real eggs live in the Nest, and their levels unlock bloodlines, chapters and sky roads.</p></div>
    <div class="kp-families">${SPRITE_KINGDOM_FAMILIES.map(kingdomFamilyCard).join('')}</div>
    <div class="kp-section-head"><h3>Family trees</h3><p>The Hollow already records parents, generations and bonds. The Kingdom adds a family ledger on top: raise a line to Elder and Royal Form to complete its record.</p></div>
    <div class="kp-tree-list">${SPRITE_KINGDOM_FAMILIES.map((family) => {
      const rows = kingdomFamilyHatched(family);
      const gens = Math.max(1, kingdomFamilyGenerations(family));
      const best = kingdomFamilyBest(family);
      return `<div class="kp-tree${rows.length ? ' is-met' : ''}"><span>${family.icon}</span><span><b>${kingdomEscape(family.name)}</b><small>${rows.length} kin · ${gens} generation${gens === 1 ? '' : 's'} · best Lv ${best}</small></span><span class="kp-chip">${rows.length >= 3 && gens >= 2 ? 'Record growing' : 'Start a line'}</span></div>`;
    }).join('')}</div>`;
}

function kingdomSheetBody(tab = 'families') {
  return `<div class="kp-shell">${kingdomHeroHTML()}${kingdomTabsHTML(tab)}<div class="kp-panel" data-kp-panel>${kingdomPanelHTML(tab)}</div></div>`;
}

function kingdomHatchFamily(id, onDone) {
  const family = kingdomFamilyFor(id);
  if (!family) return;
  const price = kingdomEggPrice(family);
  if (!price || typeof Actions === 'undefined' || typeof Actions.buyTypeEgg !== 'function') {
    if (typeof toast === 'function') toast('That egg is not in the Nest yet.', '🥚');
    return;
  }
  const buy = () => {
    const result = Actions.buyTypeEgg(family.base);
    if (!result || !result.ok) return;
    if (typeof toastAction === 'function' && typeof App !== 'undefined' && typeof App.go === 'function') {
      toastAction(`${family.egg.name} joined your Nest.`, '🥚', 'Open Nest', () => App.go('nest'));
    } else if (typeof toast === 'function') {
      toast(`${family.egg.name} joined your Nest.`, '🥚');
    }
    if (typeof onDone === 'function') onDone(result);
  };
  if (price >= 500 && typeof confirmModal === 'function') {
    confirmModal(`Hatch a ${family.egg.name}?`, `${family.egg.name} costs ${price.toLocaleString()} Stardust and joins your Nest as a real egg.`, `Hatch for ${price.toLocaleString()}`)
      .then((yes) => { if (yes) buy(); });
    return;
  }
  buy();
}

function openSpriteKingdom(tab = 'families') {
  if (typeof openSheet !== 'function') return null;
  let active = ['families', 'eggs', 'bloodlines', 'constellations', 'kingdom', 'story'].includes(tab) ? tab : 'families';
  const { overlay, close } = openSheet({
    /* Singleton hub: a second tap replaces the sheet instead of stacking one. */
    key: 'kingdom',
    title: '🌌 Sprite Puffle Kingdom',
    sub: 'Seven families · constellation eggs · bloodlines · floating kingdom',
    body: kingdomSheetBody(active),
    onMount: (overlay) => {
      /* The sheet stops bubbling clicks before they reach the overlay, so the
         delegated listener belongs on the sheet itself. */
      const root = overlay.querySelector('.sheet') || overlay;
      const paint = () => {
        const panel = root.querySelector('[data-kp-panel]');
        if (panel) panel.innerHTML = kingdomPanelHTML(active);
        root.querySelectorAll('[data-kp-tab]').forEach((button) => {
          const on = button.dataset.kpTab === active;
          button.classList.toggle('on', on);
          button.setAttribute('aria-selected', on ? 'true' : 'false');
        });
      };
      root.addEventListener('click', (event) => {
        const tabButton = event.target.closest('[data-kp-tab]');
        if (tabButton) {
          active = tabButton.dataset.kpTab;
          if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
          paint();
          const panel = root.querySelector('[data-kp-panel]');
          if (panel && panel.scrollIntoView) panel.scrollIntoView({ block: 'nearest' });
          return;
        }
        const atlasButton = event.target.closest('[data-kp-atlas]');
        if (atlasButton) {
          if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
          close();
          setTimeout(() => {
            if (typeof openConstellationAtlas === 'function') openConstellationAtlas();
          }, 160);
          return;
        }
        const openSprite = event.target.closest('[data-kp-open]');
        if (openSprite) {
          if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
          const id = openSprite.dataset.kpOpen;
          close();
          setTimeout(() => {
            if (typeof App !== 'undefined' && App.openDetail) App.openDetail(id);
          }, 40);
          return;
        }
        const nestButton = event.target.closest('[data-kp-nest]');
        if (nestButton) {
          if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
          close();
          if (typeof App !== 'undefined' && App.go) App.go('nest');
          return;
        }
        const hatch = event.target.closest('[data-kp-hatch]');
        if (hatch) {
          if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
          kingdomHatchFamily(hatch.dataset.kpHatch, () => {
            paint();
            const hero = root.querySelector('.kp-hero');
            if (hero) hero.outerHTML = kingdomHeroHTML();
          });
        }
      });
    },
  });
  return { overlay, close };
}

if (typeof window !== 'undefined') {
  window.SPRITE_KINGDOM = {
    palette: SPRITE_KINGDOM_PALETTE,
    forms: SPRITE_KINGDOM_FORMS,
    families: SPRITE_KINGDOM_FAMILIES,
    bloodlines: SPRITE_KINGDOM_BLOODLINES,
    hybrids: SPRITE_KINGDOM_HYBRIDS,
    constellations: SPRITE_KINGDOM_CONSTELLATIONS,
    regions: SPRITE_KINGDOM_REGIONS,
    structures: SPRITE_KINGDOM_STRUCTURES,
    chapters: SPRITE_KINGDOM_CHAPTERS,
    quests: SPRITE_KINGDOM_QUESTS,
    events: SPRITE_KINGDOM_EVENTS,
    cosmetics: SPRITE_KINGDOM_COSMETICS,
    goals: SPRITE_KINGDOM_GOALS,
    progress: () => ({
      score: kingdomScore(), rank: kingdomRank(), families: kingdomFamiliesMet(),
      constellations: kingdomChartedCount(), bloodlines: kingdomBloodlineCount(),
      chapters: kingdomChapterCount(), structures: kingdomStructureCount(),
      regions: kingdomRegionCount(),
    }),
  };
  window.SPRITE_KINGDOM_FAMILIES = SPRITE_KINGDOM_FAMILIES;
  window.SPRITE_KINGDOM_FORMS = SPRITE_KINGDOM_FORMS;
  window.SPRITE_KINGDOM_BLOODLINES = SPRITE_KINGDOM_BLOODLINES;
  window.SPRITE_KINGDOM_CONSTELLATIONS = SPRITE_KINGDOM_CONSTELLATIONS;
  window.kingdomFamilyFor = kingdomFamilyFor;
  window.kingdomQuestProgress = kingdomQuestProgress;
  window.kingdomSheetBody = kingdomSheetBody;
  window.kingdomHatchFamily = kingdomHatchFamily;
  window.openSpriteKingdom = openSpriteKingdom;
}
