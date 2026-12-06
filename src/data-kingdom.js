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
    key: 'reactorblood', name: 'Reactor Bloodline', icon: '☢️', family: 'crystal', level: 125,
    accent: SPRITE_KINGDOM_PALETTE.cyan,
    effect: 'Increased mutation chance, radiation immunity, growing crystal plates and a nuclear halo at the crown.',
    inherit: 'Two Reactor parents always pass it. A Reactor and a plain partner pass it at Child level; a gamma hatch always carries it.',
    lore: 'The reactor line was sealed under the Candy Reactor until the Crystal Core came back on. Its keepers do not glow because they are warm; they glow because they are working.',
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
    parents: ['cloud', 'forest'], level: 10,
    colors: [SPRITE_KINGDOM_PALETTE.blue, SPRITE_KINGDOM_PALETTE.green],
    requirement: 'Cloud and Forest both at Child (Lv 10)',
    blurb: 'A cloud that learned to garden. Sky Blossoms leave a trail of tiny flowers that fade into mist by morning.',
  },
  {
    id: 'galaxy-dream', name: 'Galaxy Dream Puffle', icon: '🌌💫',
    parents: ['aurora', 'nebula'], level: 25,
    colors: [SPRITE_KINGDOM_PALETTE.purple, SPRITE_KINGDOM_PALETTE.pink],
    requirement: 'Aurora and Rainbow Nebula both at Teen (Lv 25)',
    blurb: 'A dream with its own weather. Galaxy Dreams nap in orbit and wake with new colours in their fur.',
  },
  {
    id: 'sunlight-oracle', name: 'Sunlight Oracle Puffle', icon: '☀️🔮',
    parents: ['solar', 'aurora'], level: 50,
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

/* ---- Puffle kingdoms -------------------------------------------------------
   Every Sprite Puffle family already owns a place (its habitat) and a coat (its
   style), so each family becomes its own kingdom without new art: the habitat
   names it, the coat supplies three colours, and an element archetype supplies
   the versus. Generated from the family table, so a new puffle joins the map by
   being authored once, and the seven hand-written Kingdom families keep their
   own regions above it. */
const PUFFLE_ARCHETYPES = Object.freeze([
  { key: 'ember', name: 'Ember', beats: 'bloom' },
  { key: 'bloom', name: 'Bloom', beats: 'tide' },
  { key: 'tide', name: 'Tide', beats: 'storm' },
  { key: 'storm', name: 'Storm', beats: 'frost' },
  { key: 'frost', name: 'Frost', beats: 'light' },
  { key: 'light', name: 'Light', beats: 'shadow' },
  { key: 'shadow', name: 'Shadow', beats: 'arcane' },
  { key: 'arcane', name: 'Arcane', beats: 'ember' },
]);

/* One line per authored puffleElement; an unknown element falls back to arcane
   so a new row still gets a kingdom instead of a blank versus. */
const PUFFLE_ELEMENT_ARCHETYPE = Object.freeze({
  Abyssal: 'shadow', Air: 'storm', Bloomlight: 'bloom', Bramble: 'bloom', Celestial: 'light',
  Clockwork: 'arcane', Comet: 'light', Cometfall: 'light', Cosmic: 'arcane', Creation: 'arcane',
  Crystal: 'frost', Dream: 'arcane', Drowse: 'arcane', Earth: 'bloom', Echo: 'storm',
  Electric: 'storm', Ember: 'ember', Evershine: 'light', Fire: 'ember', Firstword: 'arcane',
  Flower: 'bloom', Forgefire: 'ember', Frostwave: 'frost', Gilding: 'light', Glass: 'frost',
  Glasswork: 'frost', Godlight: 'light', Gold: 'light', Grass: 'bloom', Halo: 'light',
  Hearth: 'ember', Honey: 'bloom', Ice: 'frost', Lantern: 'light', Lifeheart: 'bloom',
  Light: 'light', Lightning: 'storm', Metal: 'arcane', Moon: 'shadow', Moss: 'bloom',
  Music: 'arcane', Nature: 'bloom', Nebula: 'arcane', Nightfall: 'shadow', Obsidian: 'shadow',
  Omni: 'arcane', Overdrive: 'storm', Patchwork: 'arcane', Plasma: 'storm', Prism: 'light',
  Pulse: 'storm', Puppetry: 'shadow', Quill: 'arcane', Rainbow: 'light', Rattle: 'shadow',
  Rune: 'arcane', Shadow: 'shadow', Signal: 'storm', Spirit: 'shadow', Star: 'light',
  Storm: 'storm', Sun: 'ember', Time: 'arcane', Titanroot: 'bloom', Updraft: 'storm',
  Void: 'shadow', Voidcrystal: 'shadow', Water: 'tide', Wick: 'ember', Wind: 'storm',
});

const puffleKingdomCache = { rows: null };

function puffleArchetype(element) {
  return PUFFLE_ELEMENT_ARCHETYPE[element] || 'arcane';
}

function puffleKingdomHash(text) {
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
  return hash;
}

function puffleKingdoms() {
  if (puffleKingdomCache.rows) return puffleKingdomCache.rows;
  if (typeof SPRITE_PUFFLE_FAMILY === 'undefined' || !Array.isArray(SPRITE_PUFFLE_FAMILY)) return [];
  const seen = new Map();
  const rows = SPRITE_PUFFLE_FAMILY.map((row, index) => {
    const habitat = row.habitatLabel || 'Wandering Meadow';
    const short = String(row.name || '').replace(/\s+Puffle$/i, '');
    const used = (seen.get(habitat) || 0) + 1;
    seen.set(habitat, used);
    const style = row.style || {};
    return {
      key: row.key,
      name: used === 1 ? habitat : `${habitat} · ${short}`,
      family: row.name || 'Sprite Puffle',
      icon: row.icon || '🐾',
      element: row.puffleElement || 'Nature',
      archetype: puffleArchetype(row.puffleElement),
      accent: style.primary || '#cbd5ff',
      accent2: style.secondary || '#8ab4ff',
      glow: style.iris || style.primary || '#cbd5ff',
      /* Every kingdom hatches from an egg too: the Universe egg matrix gives
         each one a class, a rarity band and a colour finish from its index. */
      egg: typeof PUFFLE_UNIVERSE !== 'undefined' ? PUFFLE_UNIVERSE.kingdomEgg(index) : null,
    };
  });
  /* The versus is the archetype that beats this kingdom's own, so a rivalry
     points both ways round the ring instead of everyone naming one bully. */
  const byArchetype = new Map();
  rows.forEach((row) => {
    if (!byArchetype.has(row.archetype)) byArchetype.set(row.archetype, []);
    byArchetype.get(row.archetype).push(row);
  });
  rows.forEach((row) => {
    const rival = PUFFLE_ARCHETYPES.find((entry) => entry.beats === row.archetype) || PUFFLE_ARCHETYPES[0];
    const pool = byArchetype.get(rival.key) || rows;
    const pick = pool[puffleKingdomHash(row.key) % pool.length] || rows[0];
    row.versus = {
      key: pick.key,
      name: pick.name,
      icon: pick.icon,
      archetype: rival.name,
      accent: pick.accent,
      accent2: pick.accent2,
    };
  });
  puffleKingdomCache.rows = rows;
  return rows;
}

function puffleKingdomCard(kingdom) {
  return `<article class="kp-pk" data-kp-pk="${kingdom.key}" style="--kp-accent:${kingdom.accent};--kp-accent2:${kingdom.accent2};--kp-glow:${kingdom.glow}">
      <span class="kp-pk-icon" aria-hidden="true">${kingdom.icon}</span>
      <b>${kingdomEscape(kingdom.name)}</b>
      <small>${kingdomEscape(kingdom.family)} · ${kingdomEscape(kingdom.element)}</small>
      <span class="kp-pk-colours" aria-hidden="true"><i style="background:${kingdom.accent}"></i><i style="background:${kingdom.accent2}"></i><i style="background:${kingdom.glow}"></i></span>
      <span class="kp-pk-vs">VS ${kingdomEscape(kingdom.versus.name)} <em>${kingdomEscape(kingdom.versus.archetype)}</em></span>
      ${kingdom.egg ? `<span class="kp-pk-egg">🥚 ${kingdomEscape(kingdom.egg.name)} · ${kingdomEscape(kingdom.egg.colour)}</span>` : ''}
    </article>`;
}

/* 873 kingdoms is a map, not a screen: rendering all of them cost 771 ms to
   paint on a desktop, so the tab shows a page at a time and filters by name. */
const PUFFLE_KINGDOM_PAGE = 60;
const kingdomPuffleView = { query: '', limit: PUFFLE_KINGDOM_PAGE };

function puffleKingdomsMatching() {
  const query = kingdomPuffleView.query.trim().toLowerCase();
  const all = puffleKingdoms();
  if (!query) return all;
  return all.filter((row) => `${row.name} ${row.family} ${row.element} ${row.archetype} ${row.versus.name}`
    .toLowerCase().includes(query));
}

function puffleKingdomsBodyHTML() {
  const all = puffleKingdoms();
  const matched = puffleKingdomsMatching();
  const shown = matched.slice(0, kingdomPuffleView.limit);
  const more = matched.length - shown.length;
  return `<div class="kp-pk-count" data-kp-pk-count>${matched.length} kingdom${matched.length === 1 ? '' : 's'} ${kingdomPuffleView.query.trim() ? 'match' : 'in the map'} &middot; showing ${shown.length} of ${all.length}</div>
    <div class="kp-pk-grid" data-kp-pk-grid>${shown.map(puffleKingdomCard).join('') || '<p class="kp-note">No kingdom matches that habitat, family or element.</p>'}</div>
    ${more > 0 ? `<button class="btn btn-soft btn-sm" type="button" data-kp-pk-more>Show ${Math.min(PUFFLE_KINGDOM_PAGE, more)} more</button>` : ''}`;
}

function puffleKingdomsHTML() {
  const kingdoms = puffleKingdoms();
  if (!kingdoms.length) return '';
  return `<div class="kp-section-head"><h3>Puffle kingdoms</h3><p>Every one of the ${kingdoms.length} Sprite Puffle families keeps its own kingdom: the habitat it names, the three colours of its coat, and a versus against the kingdom whose element beats its own.</p></div>
      <div class="kp-pk-search"><input type="search" data-kp-pk-query aria-label="Search Puffle kingdoms" placeholder="Search a habitat, family or element" value="${kingdomEscape(kingdomPuffleView.query)}"></div>
      <div data-kp-pk-body>${puffleKingdomsBodyHTML()}</div>`;
}

/* ---- Sprite Puffle Universe -----------------------------------------------
   The 9,000-species world-building layer from data-puffle-universe.js, beside
   the 873 kingdoms. It is its own generator, so the pinned Puffverse catalog
   stays exactly as it was; only this section reads it. */
const PUFFLE_UNIVERSE_PAGE = 24;
const puffleUniverseView = { query: '', band: '', limit: PUFFLE_UNIVERSE_PAGE, confirm: 0 };

function puffleUniverseMatches() {
  if (typeof PUFFLE_UNIVERSE === 'undefined') return [];
  const query = puffleUniverseView.query.trim().toLowerCase();
  const band = puffleUniverseView.band;
  const all = band ? PUFFLE_UNIVERSE.all().filter((row) => row.rarity === band) : PUFFLE_UNIVERSE.all();
  if (!query) return all;
  return all.filter((row) => `${row.name} ${row.number} ${row.family} ${row.rarityName} ${row.eggName} ${row.ability} ${row.kind} ${row.colour}`
    .toLowerCase().includes(query));
}

/* The card badges and the header total read the universe module's one held map,
   so the tab cannot disagree with the collection about what is owned. */
function puffleUniverseKept() {
  return typeof PUFFLE_UNIVERSE !== 'undefined' && PUFFLE_UNIVERSE.held
    ? PUFFLE_UNIVERSE.held()
    : new Map();
}

function puffleUniverseFoundToday() {
  const day = new Date().toISOString().slice(0, 10);
  return typeof state !== 'undefined' && Array.isArray(state.sprites)
    && state.sprites.some((sprite) => sprite && sprite.found === day);
}

/* Consecutive days with a find, read from the hatchlings' own `found` dates:
   there is no counter to inflate and a missed day ends the run. */
function puffleFindStreak(today = new Date(), dates = null) {
  const held = new Set(dates || (typeof state !== 'undefined' && Array.isArray(state.sprites)
    ? state.sprites.map((sprite) => sprite && sprite.found).filter(Boolean) : []));
  const cursor = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  let streak = 0;
  while (held.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

function puffleUniverseCard(row, kept = new Map(), crests = new Set()) {
  const held = kept.get(row.id) || 0;
  return `<article class="kp-pu" data-kp-pu="${row.id}" style="--kp-accent:${row.accent};--kp-accent2:${row.accent2}">
      <div class="kp-pu-head"><span class="kp-pu-num">${row.number}</span><b>${kingdomEscape(row.name)}</b><span class="kp-pu-rarity">${kingdomEscape(row.rarityName)} · Tier ${row.tier}</span>${crests.has(row.familyId) ? ` <span class="kp-pu-crest" title="${kingdomEscape(row.family)} sigil">${PUFFLE_UNIVERSE.sigil(row.familyId, 14)}</span>` : ''}</div>
      <small>${row.familyIcon} ${kingdomEscape(row.family)} · ${kingdomEscape(row.kind)}${row.hybridName ? ` (${kingdomEscape(row.hybridName)})` : ''}${held ? ` · <b class="kp-pu-kept">✓ in Nest${held > 1 ? ` ×${held}` : ''}</b>` : ''}</small>
      <small class="kp-pu-egg-line"><span class="kp-pu-shell" style="--kp-s1:${row.shell};--kp-s2:${row.shell2}" aria-hidden="true"></span>${kingdomEscape(row.eggMark)} ${kingdomEscape(row.eggName)} · ${kingdomEscape(row.eggColour)}, egg tier ${row.eggTier}</small>
      <small>${kingdomEscape(row.colour)} · ${kingdomEscape(row.ability)} · likes ${row.likes.map(kingdomEscape).join(', ')} · favourite ${kingdomEscape(row.favourite)}</small>
      <span class="kp-pu-evo">${row.evolution.map((stage) => kingdomEscape(stage.name)).join(' → ')}</span>
      <span class="kp-pu-trial">Trial of ${kingdomEscape(row.trial.site)}: ${row.trial.objectives.map(kingdomEscape).join(' · ')}</span>
      <button class="btn btn-soft btn-sm kp-pu-hatch" type="button" data-kp-pu-hatch="${row.id}"${held ? ` data-kp-pu-held="${held}"` : ''} aria-label="Buy the ${kingdomEscape(row.eggName)} to hatch ${kingdomEscape(row.name)}">🥚 ${held ? (puffleUniverseView.confirm === row.id ? 'Tap again to hatch another' : 'Hatch another') : kingdomEscape(row.eggName)} · ${((TIER_EGG_META[row.rarity] || {}).price || 0).toLocaleString()} ✨</button>
    </article>`;
}

function puffleUniverseBodyHTML() {
  const matched = puffleUniverseMatches();
  const shown = matched.slice(0, puffleUniverseView.limit);
  const kept = puffleUniverseKept();
  const crests = typeof PUFFLE_UNIVERSE.crests === 'function' ? PUFFLE_UNIVERSE.crests() : new Set();
  const more = matched.length - shown.length;
  return `    <div class="kp-pu-count" data-kp-pu-count>${matched.length.toLocaleString()} sprite puffle${matched.length === 1 ? '' : 's'} ${puffleUniverseView.query.trim() ? 'match' : 'in the universe'} &middot; showing ${shown.length.toLocaleString()} &middot; ${kept.size.toLocaleString()} in the Nest</div>
    <div class="kp-pu-grid" data-kp-pu-grid>${shown.map((row) => puffleUniverseCard(row, kept, crests)).join('') || '<p class="kp-note">No sprite puffle matches that name, family, rarity, egg or ability.</p>'}</div>
    ${more > 0 ? `<button class="btn btn-soft btn-sm" type="button" data-kp-pu-more>Show ${Math.min(PUFFLE_UNIVERSE_PAGE, more)} more</button>` : ''}`;
}

/* The find and the uncharted pull are the two surprises left in the universe,
   so they get a card that names what arrived rather than a line in the toast
   tray. The species is read from the action's own result, never re-rolled. */
function puffleUniverseRevealSheet(res, source) {
  if (typeof openSheet !== 'function' || !res || !res.species) return;
  const row = res.species;
  let sheet = null;
  sheet = openSheet({
    key: 'universe-reveal',
    title: source === 'uncharted' ? '🎲 Uncharted egg' : "🎁 Today's find",
    sub: `${row.number} · ${row.rarityName} · ${row.family}`,
    body: `<div class="kp-reveal" data-kp-pu-reveal="${row.id}" style="--kp-accent:${row.accent};--kp-accent2:${row.accent2}">
      <span class="kp-pu-shell kp-reveal-shell" style="--kp-s1:${row.shell};--kp-s2:${row.shell2}" aria-hidden="true"></span>
      <b>${kingdomEscape(row.name)}</b>
      <small>${kingdomEscape(row.eggMark)} ${kingdomEscape(row.eggName)} · ${kingdomEscape(row.eggColour)}</small>
      <small>${kingdomEscape(row.element)} · ${kingdomEscape(row.ability)} · ${kingdomEscape(row.colour)}</small>
      <p class="kp-lore">${kingdomEscape(row.lore)}</p>
      <button class="btn btn-soft btn-sm" type="button" data-kp-pu-nest>Open the Nest to hatch it</button>
    </div>`,
    onMount: (overlay) => {
      const go = overlay.querySelector('[data-kp-pu-nest]');
      if (!go) return;
      go.addEventListener('click', () => {
        if (sheet && typeof sheet.close === 'function') sheet.close();
        if (typeof App !== 'undefined' && typeof App.go === 'function') App.go('nest');
      });
    },
  });
}

function puffleUniverseHTML() {
  if (typeof PUFFLE_UNIVERSE === 'undefined') return '';
  const cosmos = typeof PUFFLE_COSMOS !== 'undefined' ? PUFFLE_COSMOS : null;
  const cosmosCounts = cosmos ? cosmos.counts() : null;
  const crests = typeof PUFFLE_UNIVERSE.crests === 'function' ? PUFFLE_UNIVERSE.crests() : new Set();
  const sigilRow = crests.size
    ? `<div class="kp-section-head"><h3>Family sigils</h3><p>${crests.size} of ${PUFFLE_UNIVERSE.families.length} families finished. A family pays its Core, 900 Stardust and the crest below, the first time its whole 30-species row is in your Nest.</p></div>
      <div class="kp-sigil-row" data-kp-sigils>${[...crests].slice(0, 12).map((id) => { const family = PUFFLE_UNIVERSE.family(id); return `<span class="kp-sigil-cell">${PUFFLE_UNIVERSE.sigil(id, 34)}<small>${kingdomEscape(family.name)}</small></span>`; }).join('')}${crests.size > 12 ? `<span class="kp-sigil-cell kp-sigil-more">+${crests.size - 12}</span>` : ''}</div>`
    : '';
  const crowned = typeof state !== 'undefined' && !!state.universeCrown;
  const crownRow = crowned
    ? `<div class="kp-section-head" data-universe-crown><h3>👑 Cosmos Crown</h3><p>Every one of the ${PUFFLE_UNIVERSE.families.length} families is complete. The Crown was paid once, the day the last row formed.</p></div>`
    : '';
  const cosmosLine = cosmos
    ? `<div class="kp-section-head"><h3>The ${cosmos.ages.length} Puffle Ages</h3><p>From Spark at level 0 through the Millionth-Age Sovereigns and the secret evolutions to the one-of-a-kind First Puff. Beyond it the Ultra-Ascended ladder runs to The Last Puff at rank 9,000,024, each rank worth +1% luck, friendship, harvest, speed and an ability point.</p></div>
      <div class="kp-atlas-link"><span><b>The Millionfold Cosmos</b><small>${cosmosCounts.families.toLocaleString()} bloodlines, ${cosmosCounts.worlds.toLocaleString()} worlds and ${cosmosCounts.dishes} dishes, plus the whole age ladder.</small></span><a class="btn btn-soft btn-sm" href="cosmos.html">🌌 Open the cosmos page</a></div>`
    : '';
  const near = PUFFLE_UNIVERSE.nearComplete(3);
  const familyProgress = PUFFLE_UNIVERSE.progress();
  const nearRow = near.length
    ? `<div class="kp-section-head"><h3>Families near finished</h3><p>${familyProgress.familiesComplete} of ${PUFFLE_UNIVERSE.families.length} families complete. A family's 30 species earn its Core and Sigil; tap one to show its row.</p></div>
      <div class="kp-pu-near" data-kp-pu-near>${near.map((row) => `<button class="kp-pu-near-chip" type="button" data-kp-pu-family="${row.family.id}" data-kp-pu-family-name="${kingdomEscape(row.family.name)}"><b>${kingdomEscape(row.family.name)}</b><small>${row.owned}/${row.total}</small></button>`).join('')}</div>`
    : `<p class="kp-pu-eggs">${familyProgress.familiesComplete} of ${PUFFLE_UNIVERSE.families.length} families complete. Hatch any Sprite Puffle to start its family's row.</p>`;
  const bands = PUFFLE_UNIVERSE.rarityCounts().map((band) => `<button class="kp-pu-band${puffleUniverseView.band === band.key ? ' is-on' : ''}" type="button" data-kp-pu-band="${kingdomEscape(band.key)}" aria-pressed="${puffleUniverseView.band === band.key}"><b>${kingdomEscape(band.name)}</b><small>${band.rate}%</small></button>`).join('');
  return `<div class="kp-section-head"><h3>Sprite Puffle Universe</h3><p>${PUFFLE_UNIVERSE.total.toLocaleString()} sprite puffles across ${PUFFLE_UNIVERSE.families.length} families, ${PUFFLE_UNIVERSE.rarities.length} rarity bands, each one rung of the archive's own rarity ladder. Every one is minted from its number: family, breed, hybrid or tri-brid, egg, colour, ability, favourite food, five-stage evolution and its family's trial.</p></div>
      <div class="kp-pu-bands" data-kp-pu-bands>${bands}</div>
      <p class="kp-pu-eggs">${PUFFLE_UNIVERSE.eggCount.toLocaleString()} egg variants: ${PUFFLE_UNIVERSE.eggClasses.length} classes × ${PUFFLE_UNIVERSE.rarities.length} rarities × ${PUFFLE_UNIVERSE.eggVariants.length} colour finishes. A family hatches the class its element names, at whatever band its species rolled, and each of the 873 Puffle kingdoms carries one of them.</p>
      ${cosmosLine}
      ${crownRow}
      ${sigilRow}
      ${nearRow}
      <div class="kp-pu-search"><input type="search" data-kp-pu-query aria-label="Search sprite puffles" placeholder="Search a name, family, rarity, egg or ability" value="${kingdomEscape(puffleUniverseView.query)}"></div>
      ${(() => {
        const found = puffleUniverseFoundToday();
        const streak = puffleFindStreak();
        return `<div class="kp-pu-find-row"><button class="btn btn-soft btn-sm" type="button" data-kp-pu-find${found ? ' disabled title="The next find unlocks at 00:00 UTC."' : ''}>${found ? '✓ Today\'s egg found' : '🎁 Find today\'s egg'}</button><small>${found ? 'The next find unlocks at 00:00 UTC.' : 'One free universe egg a day, rolled at the spec\'s own rarity rates.'}${streak >= 2 ? ` ${streak} days running.` : ''}</small></div>`;
      })()}
      <div class="kp-pu-find-row"><button class="btn btn-soft btn-sm" type="button" data-kp-pu-uncharted>🎲 Uncharted egg · ${(PUFFLE_UNIVERSE.unchartedPrice || 600).toLocaleString()} ✨</button><small>Always a species you do not hold yet; families you have started come first.</small></div>
      <div data-kp-pu-body>${puffleUniverseBodyHTML()}</div>`;
}

const SPRITE_KINGDOM_STRUCTURES = Object.freeze([
  { id: 'hatchery', name: 'Hatchery', icon: '🥚', families: 1, constellations: 0, effect: 'One warm nest and a shared incubation glow.', tiers: ['Woven Nest', 'Cloud Incubator', 'Starforged Hatchery'] },
  { id: 'family-home', name: 'Family Home', icon: '🏡', families: 2, constellations: 0, effect: 'Family beds, a pantry shelf and a tree wall.', tiers: ['Cottage', 'Sky Lodge', 'Ancestral Manor'] },
  { id: 'garden', name: 'Garden', icon: '🌱', families: 2, constellations: 1, effect: 'Grows family treats and constellation seeds.', tiers: ['Herb Patch', 'Moon Garden', 'Celestial Arboretum'] },
  { id: 'habitat-pod', name: 'Habitat Pod', icon: '🫧', families: 3, constellations: 1, effect: 'A second biome for visiting families.', tiers: ['Moss Pod', 'Tide Pod', 'Aurora Pod'] },
  { id: 'training-area', name: 'Training Area', icon: '🎯', families: 4, constellations: 2, effect: 'Star Challenge practice and faster level growth.', tiers: ['Cloud Ring', 'Wind Course', 'Grand Celestial Arena'] },
  { id: 'crystal-mine', name: 'Crystal Mine', icon: '💎', families: 5, constellations: 2, effect: 'Moon Crystals and Solar Gems for upgrades.', tiers: ['Shallow Seam', 'Prism Shaft', 'Starheart Mine'] },
  { id: 'star-tower', name: 'Star Tower', icon: '🗼', families: 6, constellations: 3, effect: 'Reads nearby constellations and reveals sky roads.', tiers: ['Watchtower', 'Astral Spire', 'Orion Lighthouse'] },
  { id: 'constellation-shrine', name: 'Constellation Shrine', icon: '🌌', families: 6, constellations: 5, effect: 'Holds a charted constellation and its blessing.', tiers: ['Stone Circle', 'Starlit Shrine', 'Network Nexus'] },
  /* Its families and charts are already at seven, so the default "one more
     family, one more chart" ladder has nothing to climb: every rung would read
     7/7 and the castle would jump from locked to 3/3. Its rungs are the seven
     families' levels instead — the castle opens on the whole network, then
     widens twice more as the families themselves grow. */
  { id: 'royal-castle', name: 'Royal Castle', icon: '👑', families: 7, constellations: 7, effect: 'The Grand Sprite Keeper’s seat and the endgame gate.', tiers: ['Royal Hall', 'Crown Keep', 'Celestial Palace'], gates: [{ families: 7, constellations: 7 }, { families: 7, constellations: 7, level: 50 }, { families: 7, constellations: 7, level: 100 }] },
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

/* The Story tab carried five unrelated systems in one scroll: chapters, six
 * quest groups, four courts, seven cosmetic sets and ten endgame goals. The
 * rail below gives each its own panel so a visit lands on the thing you came
 * for instead of 2,000 pixels of everything. */
const SPRITE_KINGDOM_STORY_TABS = Object.freeze([
  { key: 'chapters', label: 'Chapters', icon: '📖' },
  { key: 'quests', label: 'Quests', icon: '📜' },
  { key: 'courts', label: 'Courts', icon: '🍂' },
  { key: 'cosmetics', label: 'Cosmetics', icon: '✨' },
  { key: 'goals', label: 'Goals', icon: '🏆' },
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

/* Every structure advertises three tiers, so each tier needs its own threshold
 * or the ladder is decorative past the first rung. Tier 1 is the structure's
 * authored requirement; each further tier asks for one more family and one more
 * chart, capped at the seven of each.
 *
 * A structure already at seven and seven has no room left on those axes (the
 * Royal Castle), so it declares ``gates``: an explicit requirement per tier.
 * `level` widens the same ladder onto the seven families' levels instead. */
function kingdomStructureGate(structure, tier) {
  const base = structure || { families: 7, constellations: 7 };
  const explicit = (Array.isArray(base.gates) ? base.gates[tier - 1] : null) || {};
  const count = (value) => Math.min(7, Math.max(0, Number(value) || 0));
  const ladder = (key) => count(key in explicit ? explicit[key] : Number(base[key]) + tier - 1);
  return {
    families: ladder('families'),
    constellations: ladder('constellations'),
    level: Math.max(0, Number(explicit.level) || 0),
  };
}

function kingdomStructureTier(structure) {
  if (!structure || !kingdomStructureOpen(structure)) return 0;
  const met = kingdomFamiliesMet();
  const charted = kingdomChartedCount();
  const reach = (tier) => {
    const gate = kingdomStructureGate(structure, tier);
    if (met < gate.families || charted < gate.constellations) return false;
    if (!gate.level) return true;
    return SPRITE_KINGDOM_FAMILIES.every((family) => kingdomFamilyBest(family) >= gate.level);
  };
  if (reach(3)) return 3;
  if (reach(2)) return 2;
  return 1;
}

/* A hybrid is breedable once both of its families reach the recipe's level.
 * One status object feeds the card and the suite, so the badge cannot disagree
 * with the bars above it. */
function kingdomHybridStatus(hybrid) {
  const need = Math.max(1, Number(hybrid && hybrid.level) || 1);
  const rows = (hybrid && Array.isArray(hybrid.parents) ? hybrid.parents : []).map((id) => {
    const family = kingdomFamilyFor(id);
    return { id, family, best: family ? kingdomFamilyBest(family) : 0 };
  });
  const ready = rows.length === 2 && rows.every((row) => !!row.family && row.best >= need);
  return { need, rows, ready };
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

/* The hub catalogues six panels of content; without this it never says which
 * door is nearest. Measure every locked thing by what it still asks for and
 * surface the smallest gap, so a visit always ends on a next step. */
function kingdomNextUnlock() {
  const met = kingdomFamiliesMet();
  const charted = kingdomChartedCount();
  const options = [];
  SPRITE_KINGDOM_FAMILIES.forEach((family) => {
    const best = kingdomFamilyBest(family);
    /* A family nobody has hatched has no level to raise: its next step is the
       egg, not "Lv 1". */
    if (!kingdomFamilyMet(family)) {
      options.push({
        gap: 1, accent: family.accent, icon: family.icon,
        title: `Meet the ${family.short} family`, note: `Hatch a ${family.baseName} egg in the Nest`,
        tab: 'families',
      });
      return;
    }
    const form = SPRITE_KINGDOM_FORMS.find((candidate) => best < candidate.level);
    if (!form) return;
    options.push({
      gap: form.level - best, accent: family.accent, icon: family.icon,
      title: `${family.short} reaches ${form.name}`, note: `Lv ${form.level} · ${form.level - best} level${form.level - best === 1 ? '' : 's'} to go`,
      tab: 'families',
    });
  });
  SPRITE_KINGDOM_CONSTELLATIONS.forEach((constellation) => {
    if (kingdomConstellationOpen(constellation)) return;
    const family = kingdomFamilyFor(constellation.family);
    const best = family ? kingdomFamilyBest(family) : 0;
    const gap = Math.max(1, constellation.level - best);
    options.push({
      gap, accent: constellation.accent, icon: constellation.icon,
      title: `Chart ${constellation.name}`, note: `${family ? family.short : 'Family'} Lv ${constellation.level} · ${gap} level${gap === 1 ? '' : 's'} to go`,
      tab: 'constellations',
    });
  });
  SPRITE_KINGDOM_CHAPTERS.forEach((chapter) => {
    if (kingdomChapterOpen(chapter)) return;
    const gap = chapter.n <= 8
      ? Math.max(1, (chapter.n - 1) - met)
      : Math.max(1, 7 - met, (chapter.n === 9 ? 4 : 7) - charted);
    options.push({
      gap, accent: SPRITE_KINGDOM_PALETTE.gold, icon: chapter.icon,
      title: `Chapter ${chapter.n}: ${chapter.title}`, note: chapter.requirement, tab: 'story',
    });
  });
  SPRITE_KINGDOM_STRUCTURES.forEach((structure) => {
    if (kingdomStructureOpen(structure)) return;
    const gap = Math.max(1, structure.families - met, structure.constellations - charted);
    options.push({
      gap, accent: SPRITE_KINGDOM_PALETTE.green, icon: structure.icon,
      title: `Restore the ${structure.name}`, note: `${structure.families} families · ${structure.constellations} charts`, tab: 'kingdom',
    });
  });
  /* Built families -> charts -> chapters -> structures, so the stable sort's
     tiebreak is already the order the hub wants. */
  options.sort((a, b) => a.gap - b.gap);
  return options[0] || null;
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

/* One hatch button for both cards. The hub used to offer an enabled primary
 * "Hatch egg · 1,200" at 300 Stardust: the action refused with a generic
 * toast and the card never said what was missing. Disable it and name the
 * gap, so the price reads as a price and not as a broken button. */
function kingdomHatchButton(family, price, label) {
  const short = price ? Math.max(0, price - kingdomCoins()) : 0;
  const attrs = !price
    ? ' disabled title="This egg is not sold in the Nest yet"'
    : short
      ? ` disabled title="Need ${short.toLocaleString()} more Stardust" aria-label="${label} - need ${short.toLocaleString()} more Stardust"`
      : '';
  return `<button class="btn btn-sm btn-primary" type="button" data-kp-hatch="${family.id}"${attrs}>${label}</button>`;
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
          <p class="kp-base">Anchored to ${kingdomEscape(family.baseName)} · ${met ? `${hatched} hatched${eggs ? ` · ${eggs} egg${eggs === 1 ? '' : 's'}` : ''}` : kingdomLabel('kp.status.notMet', 'not met yet')}</p>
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
        ${kingdomHatchButton(family, price, `🥚 ${met ? 'Hatch another' : 'Hatch egg'}${price ? ` · ${price.toLocaleString()}` : ''}`)}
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
        <span class="kp-chip">${met ? '✅ Family met' : '🌱 Waiting for its Keeper'} · ${!price ? 'not sold in the Nest yet' : kingdomCoins() >= price ? 'affordable' : `need ${(price - kingdomCoins()).toLocaleString()} more Stardust`}</span>
        ${kingdomHatchButton(family, price, 'Hatch in the Nest')}
      </div>
    </div>
  </article>`;
}

function kingdomBloodlineCard(line) {
  const family = kingdomFamilyFor(line.family);
  const best = family ? kingdomFamilyBest(family) : 0;
  const found = kingdomBloodlineFound(line.key);
  return `<article class="kp-bloodline${found ? ' is-found' : ''}" style="--kp-accent:${line.accent}">
    <div class="between"><h3>${line.icon} ${kingdomEscape(line.name)}</h3><span class="kp-tier" style="--kp-tier:${line.accent}">${found ? kingdomLabel('kp.status.found', 'Found') : kingdomLabel('kp.status.dormant', 'Dormant')}</span></div>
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
    <div class="between"><h3>${constellation.icon} ${kingdomEscape(constellation.name)}</h3><span class="kp-tier" style="--kp-tier:${constellation.accent}">${open ? kingdomLabel('kp.status.charted', 'Charted') : kingdomLabel('kp.status.uncharted', 'Uncharted')}</span></div>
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
      <span class="kp-chip">${open ? kingdomLabel('kp.status.open', 'Open') : kingdomEscape(region.unlock)}</span>
    </div>`;
  }).join('');
}

function kingdomStructuresHTML() {
  return SPRITE_KINGDOM_STRUCTURES.map((structure) => {
    const open = kingdomStructureOpen(structure);
    const tier = kingdomStructureTier(structure);
    return `<div class="kp-structure${open ? ' is-open' : ''}" data-kp-structure="${structure.id}" data-kp-tier="${tier}">
      <div class="between"><b>${open ? structure.icon : '🔒'} ${kingdomEscape(structure.name)}</b><span class="kp-chip">${open ? `${tier}/3 tiers` : `${structure.families} families · ${structure.constellations} charts`}</span></div>
      <p>${kingdomEscape(structure.effect)}</p>
      <div class="kp-tier-track">${structure.tiers.map((name, index) => `<span class="${index < tier ? 'on' : ''}">${kingdomEscape(name)}</span>`).join('')}</div>
    </div>`;
  }).join('');
}

function kingdomHybridCard(hybrid) {
  const { need, rows, ready } = kingdomHybridStatus(hybrid);
  return `<article class="kp-hybrid${ready ? ' is-ready' : ''}" style="--kp-accent:${hybrid.colors[0]};--kp-accent2:${hybrid.colors[1]}" data-kp-hybrid="${hybrid.id}">
    <div class="between"><h3>${hybrid.icon} ${kingdomEscape(hybrid.name)}</h3><span class="kp-tier" style="--kp-tier:${hybrid.colors[0]}">${ready ? kingdomLabel('kp.status.ready', 'Ready') : kingdomLabel('kp.status.breeding', 'Breeding')}</span></div>
    <p>${kingdomEscape(hybrid.blurb)}</p>
    <div class="kp-hybrid-parents">${rows.map((row) => {
      const met = !!row.family && row.best >= need;
      return `<span class="kp-hybrid-parent${met ? ' is-met' : ''}" style="--kp-accent:${row.family ? row.family.accent : hybrid.colors[0]}">
        <b>${row.family ? `${row.family.icon} ${kingdomEscape(row.family.short)}` : kingdomEscape(row.id)}</b>
        <small>Lv ${Math.min(row.best, need)} / ${need}${met ? ' ✓' : ''}</small>
        ${kingdomBar(Math.min(row.best, need), need)}
      </span>`;
    }).join('')}</div>
    <div class="between kp-hybrid-foot">
      <span class="kp-chip">${kingdomEscape(hybrid.requirement)}</span>
      ${ready ? '<button class="btn btn-sm btn-primary" type="button" data-kp-breed>🧬 Breed in the Nursery</button>' : ''}
    </div>
  </article>`;
}

/* A second hand-written group list hid any group added to the table and drew
 * an empty "0/0 complete" block for any it named that had no quests. */
function kingdomQuestGroups() {
  return SPRITE_KINGDOM_QUESTS.reduce((groups, quest) => {
    if (!quest.group || groups.includes(quest.group)) return groups;
    return groups.concat(quest.group);
  }, []);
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
      <span class="kp-chapter-copy"><b>Chapter ${chapter.n} · ${kingdomEscape(chapter.title)}</b><small>${kingdomEscape(chapter.blurb)}</small><em>${open ? kingdomLabel('kp.status.unlocked', 'Unlocked') : kingdomEscape(chapter.requirement)} · ${kingdomEscape(chapter.unlock)}</em></span>
    </li>`;
  }).join('')}</ol>`;
}

function kingdomEventsHTML() {
  const month = new Date().getMonth();
  return SPRITE_KINGDOM_EVENTS.map((event) => {
    const live = event.months.includes(month);
    return `<div class="kp-event${live ? ' is-live' : ''}" style="--kp-accent:${event.accent}">
      <div class="between"><b>${event.icon} ${kingdomEscape(event.name)}</b><span class="kp-chip">${live ? kingdomLabel('kp.status.live', 'Live now') : kingdomLabel('kp.status.offSeason', 'Out of season')}</span></div>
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

function kingdomNextHTML() {
  const next = kingdomNextUnlock();
  if (!next) {
    return `<div class="kp-next is-done">
      <span class="kp-next-icon">🏆</span>
      <span class="kp-next-copy"><small>Next sky road</small><b>The Celestial Network is whole</b><em>Every family, chart, chapter and structure is open.</em></span>
    </div>`;
  }
  return `<div class="kp-next" style="--kp-accent:${next.accent}">
    <span class="kp-next-icon">${next.icon}</span>
    <span class="kp-next-copy"><small>Next sky road</small><b>${kingdomEscape(next.title)}</b><em>${kingdomEscape(next.note)}</em></span>
    <button class="btn btn-sm btn-soft" type="button" data-kp-goto="${next.tab}">Open</button>
  </div>`;
}

function kingdomHeroHTML() {
  const rank = kingdomRank();
  const score = kingdomScore();
  /* Denominators read the tables: a family, chart, chapter or structure added
     to the data used to leave the hero quietly wrong. This comment lives here,
     outside the template, because inside one it prints as visible text. */
  return `<section class="kp-hero">
    <div class="kp-hero-glow" aria-hidden="true"></div>
    <div class="kp-hero-top">
      <span class="kp-crown" aria-hidden="true">👑</span>
      <div><div class="kp-kicker">The Grand Celestial Network</div><h2>Sprite Puffle Kingdom</h2><p>Hatch constellation eggs, raise seven families, chart the broken sky and become the Grand Sprite Keeper.</p></div>
      <span class="kp-rank">${rank.icon} ${kingdomEscape(rank.name)}</span>
    </div>
    <div class="kp-hero-meter"><div class="between"><span>${kingdomEscape(rank.blurb)}</span><b>${score}%</b></div>${kingdomBar(score, 100)}</div>
    <div class="kp-hero-stats">
      <span><b>${kingdomFamiliesMet()}/${SPRITE_KINGDOM_FAMILIES.length}</b><small>families met</small></span>
      <span><b>${kingdomChartedCount()}/${SPRITE_KINGDOM_CONSTELLATIONS.length}</b><small>constellations</small></span>
      <span><b>${kingdomBloodlineCount()}/${SPRITE_KINGDOM_BLOODLINES.length}</b><small>bloodlines</small></span>
      <span><b>${kingdomChapterCount()}/${SPRITE_KINGDOM_CHAPTERS.length}</b><small>chapters</small></span>
      <span><b>${kingdomStructureCount()}/${SPRITE_KINGDOM_STRUCTURES.length}</b><small>structures</small></span>
    </div>
    ${kingdomNextHTML()}
    <div class="kp-wallet">${kingdomWallet().map((row) => `<span title="${kingdomEscape(row.note)}"><i>${row.icon}</i><b>${Math.max(0, row.value).toLocaleString()}</b><small>${kingdomEscape(row.label)}</small></span>`).join('')}</div>
  </section>`;
}

/* The hub's rails follow the app's language setting (en/es/fr), like the bottom
 * nav and the tour. A route loaded outside the app has no translator, so the
 * authored English label is the fallback rather than a raw key. */
function kingdomLabel(key, fallback) {
  if (typeof t !== 'function') return fallback;
  const text = t(key);
  return text === key ? fallback : text;
}

function kingdomTabsHTML(active) {
  const tabs = [
    ['families', '🐾', 'Families'], ['eggs', '🥚', 'Eggs'], ['bloodlines', '🧬', 'Bloodlines'],
    ['constellations', '🌌', 'Sky Charts'], ['kingdom', '🏰', 'Kingdom'], ['story', '📖', 'Story'],
    ['puffverse', '🌍', 'Puffverse'],
  ];
  return `<nav class="kp-tabs" role="tablist" aria-label="Sprite Puffle Kingdom sections">${tabs.map(([key, icon, label]) => {
    const on = key === active;
    return `<button type="button" role="tab" id="kp-tab-${key}" aria-controls="kp-panel" aria-selected="${on}" tabindex="${on ? 0 : -1}" class="${on ? 'on' : ''}" data-kp-tab="${key}"><span>${icon}</span>${kingdomLabel(`kp.tab.${key}`, label)}</button>`;
  }).join('')}</nav>`;
}

function kingdomStoryTabsHTML(active) {
  return `<nav class="kp-subtabs" role="tablist" aria-label="Story sections">${SPRITE_KINGDOM_STORY_TABS.map(({ key, icon, label }) => {
    const on = key === active;
    return `<button type="button" role="tab" id="kp-story-tab-${key}" aria-controls="kp-story-panel" aria-selected="${on}" tabindex="${on ? 0 : -1}" class="${on ? 'on' : ''}" data-kp-story="${key}"><span>${icon}</span>${kingdomLabel(`kp.story.${key}`, label)}</button>`;
  }).join('')}</nav>`;
}

function kingdomStoryBodyHTML(sub) {
  if (sub === 'quests') {
    const done = SPRITE_KINGDOM_QUESTS.filter((quest) => kingdomQuestProgress(quest).done).length;
    return `<div class="kp-section-head"><h3>Quests</h3><p>Main quests advance the chapters. Daily, weekly, family, constellation and royal quests keep the kingdom moving — ${done} of ${SPRITE_KINGDOM_QUESTS.length} complete.</p></div>
      <div class="kp-quests">${kingdomQuestGroups().map(kingdomQuestHTML).join('')}</div>`;
  }
  if (sub === 'courts') {
    return `<div class="kp-section-head"><h3>Seasonal courts</h3><p>Each season brings an exclusive Puffle line to the Kingdom. One court is live at a time.</p></div>
      <div class="kp-events">${kingdomEventsHTML()}</div>`;
  }
  if (sub === 'cosmetics') {
    return `<div class="kp-section-head"><h3>Cosmetics</h3><p>Pure customization. No cosmetic changes a stat, a hatch rate or a quest reward.</p></div>
      <div class="kp-cosmetics">${kingdomCosmeticsHTML()}</div>`;
  }
  if (sub === 'goals') {
    const done = SPRITE_KINGDOM_GOALS.filter((goal) => Number(goal.progress()) >= Math.max(1, Number(goal.total()) || 1)).length;
    return `<div class="kp-section-head"><h3>Ultimate goals</h3><p>The long collection — ${done} of ${SPRITE_KINGDOM_GOALS.length} complete. Every goal reads the save you already have.</p></div>
      <div class="kp-goals">${kingdomGoalsHTML()}</div>`;
  }
  return `<div class="kp-subhead"><b>Story chapters</b><span>${kingdomChapterCount()}/10 unlocked</span></div>${kingdomChapterHTML()}`;
}

/* ---- Puffverse ------------------------------------------------------------
   A seventh hub tab over src/data-puffverse.js. The catalog is 1,000 entries
   generated from their IDs, so the panel never carries 1,000 rows of copy: it
   filters, then renders only the page you are looking at. */
const puffverseView = { tier: 'all', region: 'all', family: 'all', line: 'all', query: '', kept: false, sort: 'number', limit: 40, portrait: 'sprite' };

function puffverseReady() {
  return typeof PUFFVERSE !== 'undefined' && Array.isArray(PUFFVERSE.families);
}

function puffverseStars(entry) {
  return `<span class="kp-pv-stars" aria-label="${entry.stars} of 9 stars">${'\u2605'.repeat(entry.stars)}</span>`;
}

/* A crown answers to its court, not the purse: the card says how much of the
   ruler's family is kept, and only offers the claim once the court is full. */
function puffverseCourtHTML(entry) {
  const court = PUFFVERSE.court(entry);
  if (!court) return '';
  const label = court.met ? 'Claim crown' : `Court &middot; ${court.have}/${court.need}`;
  const title = court.met
    ? `${entry.name} will hold court here`
    : `Keep ${court.need} ${court.familyName} species to call ${entry.name} to court (${court.have}/${court.need})`;
  return `<button class="btn ${court.met ? 'btn-primary' : 'btn-soft'} btn-sm" type="button" data-kp-pv-court="${entry.id}"${court.met ? '' : ' disabled'} title="${kingdomEscape(title)}">${label}</button>`;
}

/* One action per species, shared by the list rows and the crown cards: what you
   already hold, a court to keep, an egg you can buy, or a note that it has no
   price. */
function puffverseBuyHTML(entry, owned) {
  const kept = owned[entry.id] || 0;
  if (kept) return `<span class="kp-pv-owned">In the Nest${kept > 1 ? ` &times;${kept}` : ''}</span>`;
  if (entry.ruler) return puffverseCourtHTML(entry);
  if (!PUFFVERSE.hatchable(entry)) return '<span class="kp-chip">Event only</span>';
  const short = Math.max(0, entry.price - kingdomCoins());
  if (short) {
    return `<button class="btn btn-primary btn-sm" type="button" data-kp-pv-buy="${entry.id}" disabled title="Need ${short.toLocaleString()} more Stardust">${entry.price.toLocaleString()} &middot; short ${short.toLocaleString()}</button>`;
  }
  return `<button class="btn btn-primary btn-sm" type="button" data-kp-pv-buy="${entry.id}" title="Hatch ${kingdomEscape(entry.name)} for ${entry.price.toLocaleString()} Stardust">Hatch &middot; ${entry.price.toLocaleString()}</button>`;
}

/* The catalogue's rungs are the game's own stage thresholds (1/10/25/100/500/
   2500), so each form names the stage the sprite will actually become. */
/* The HUD's own name for a stage key, in one place: the form rung and the kit
   slot both have to print it, and neither should carry its own guard. */
function puffverseStageLabel(stage) {
  return (typeof STAGE_LABELS === 'object' && STAGE_LABELS[stage]) || stage || '';
}

function puffverseFormHTML(form) {
  const stage = typeof stageForLevel === 'function' ? stageForLevel(form.level) : '';
  const stageLabel = puffverseStageLabel(stage);
  return `<span class="kp-pv-form"><b>${kingdomEscape(form.name)}</b><small>Lv ${form.level}${stageLabel ? ` &middot; ${kingdomEscape(stageLabel)}` : ''}</small></span>`;
}

/* The family's kit, in the order a keeper meets it: every slot names the form
   that unlocks it, so the row reads as a progression and not a stat block. */
function puffverseKitHTML(entry) {
  const kit = PUFFVERSE.kit(entry.family);
  if (!kit) return '';
  const slot = (name, text, stage) => `<div class="kp-pv-kit-slot"><b>${name}</b> ${kingdomEscape(text)}<em>${kingdomEscape(puffverseStageLabel(stage))}</em></div>`;
  const moves = kit.slots.map((move, index) => slot(`A${index + 1}`, `${move.name} · ${move.effect}`, move.stage)).join('');
  return `<div class="kp-pv-kit" data-kp-pv-kit="${kit.key}">
      <div class="kp-pv-kit-head">${kit.icon} ${kingdomEscape(kit.name)} kit <span>${kingdomEscape(kit.role)}</span></div>
      ${slot('Passive', `${kit.passive.name} · ${kit.passive.effect}`, kit.passive.stage)}${moves}${slot('Ultimate', `${kit.ultimate.name} · ${kit.ultimate.effect}`, kit.ultimate.stage)}
    </div>`;
}

/* A few families carry five forms written by hand in the design doc. The rung
   list above is the species' own growth; this is the family's, so it reads the
   same for every species that inherits it. Generated families have none. */
function puffverseFamilyFormsHTML(entry) {
  const forms = PUFFVERSE.familyForms(entry.family);
  if (!forms) return '';
  const rows = forms.map((form) => `<span class="kp-pv-form"><b>${kingdomEscape(form.name)}</b><small>${kingdomEscape(form.text)}</small></span>`).join('');
  return `<div class="kp-pv-forms kp-pv-family-forms" data-kp-pv-family-forms="${entry.family}">${rows}</div>`;
}

/* What the tier actually buys: the stat line at both ends of the ladder, the
   passive it hands over and the slots it opens. Rarity that only repaints a
   card is a lie, so the row states the numbers. */
function puffverseRarityHTML(entry) {
  const rarity = PUFFVERSE.rarity(entry.tier);
  const baby = PUFFVERSE.stats(entry.tier, 'baby');
  const apex = PUFFVERSE.stats(entry.tier, 'apex');
  const line = (label, text) => `<div class="kp-pv-rarity-line"><b>${label}</b> ${kingdomEscape(text)}</div>`;
  const spread = (block) => `${block.hp} HP · ${block.atk} ATK · ${block.mag} MAG · ${block.def} DEF · ${block.spd} SPD`;
  return `<div class="kp-pv-rarity" data-kp-pv-rarity="${entry.tier}">
      <div class="kp-pv-rarity-head">Rarity <b>+${rarity.modifier}% stats</b> <span>${rarity.slots} active slot${rarity.slots === 1 ? '' : 's'}${rarity.ultimate ? ` · ${kingdomEscape(rarity.ultimate)}` : ''}</span></div>
      ${line('Passive', rarity.passive)}
      ${line('Baby', spread(baby))}
      ${line('Ascended', `${spread(apex)} · ${PUFFVERSE.ascensionTrait(entry.tier).title}`)}
    </div>`;
}

/* How much of each family the Nest already holds: one pass, shared by the
   filter list and the completion meter so they cannot disagree. */
function puffverseKeptByFamily() {
  return Object.keys(PUFFVERSE.owned()).reduce((rows, id) => {
    const entry = PUFFVERSE.species(Number(id));
    if (entry) rows[entry.family] = (rows[entry.family] || 0) + 1;
    return rows;
  }, {});
}

/* A row's portrait is the species' own egg shell, drawn by the art the Nest
   already ships: no new drawing, and the catalogue stops being a colour bar.
   Cached per species, because a page shows 40 rows and every keystroke repaints. */
const puffversePortraitCache = new Map();
/* A bounded cache, because one sprite portrait carries ~13.6 KB of markup: every
   species a player filters through would otherwise stay resident for the rest
   of the session. Two full family pages are ~76 entries, so the cap leaves room
   for those and evicts the oldest beyond it. */
const PUFFVERSE_PORTRAIT_CACHE_MAX = 120;
/* The sprite-portrait prototype: families listed here draw the real creature
   (Winterfire, then its warm half Ember); everyone else keeps the egg. The
   filter bar's Sprite/Swatch chip flips the whole list back, so the two are
   comparable. */
const PUFFVERSE_PORTRAIT_FAMILIES = ['winterfire', 'ember'];

/* A portrait sprite is a pure function of the entry and the surface it is drawn
   on: its own id (the renderer's clip and gradient ids are derived from it, so
   forty rows cannot collide - and a species shown twice, as a row and as a
   crown card, does not collide with itself), its species id (so the species'
   own markings follow it) and the family's two-tone palette. Nothing is saved
   and nothing is rolled. */
function puffversePortraitSprite(entry, surface) {
  return {
    id: `pv-s-${surface}-${entry.id}`,
    speciesId: entry.id,
    element: entry.element,
    stage: 'baby',
    level: 1,
    name: entry.name,
    palette: 'custom',
    custom: {
      body: entry.palette.primary,
      light: entry.palette.primary,
      deep: entry.palette.secondary,
      accent: entry.palette.secondary,
      belly: entry.palette.primary,
    },
  };
}

function puffversePortraitHTML(entry, surface = 'row') {
  const asSprite = typeof spriteSVG === 'function'
    && puffverseView.portrait !== 'swatch'
    && PUFFVERSE_PORTRAIT_FAMILIES.includes(entry.family);
  if (!asSprite && typeof eggSVG !== 'function') return '';
  /* The mode and the surface are part of the key: flipping to the swatch must
     not read a sprite out of the cache, and a crown card must not reuse the
     row's markup with the row's ids in it. */
  const key = `${surface}-${asSprite ? 's' : 'e'}-${entry.id}`;
  let svg = puffversePortraitCache.get(key);
  if (svg === undefined) {
    /* vectorOnly keeps this on the parametric puffle art: the Lumi sheet path
       returns a whole frame sheet (388 KB and ~87 ids per portrait) which is
       neither cacheable nor safe to inline forty times. */
    svg = asSprite
      ? spriteSVG(puffversePortraitSprite(entry, surface), { still: true, vectorOnly: true })
      : eggSVG({
        id: `pv-${surface}-${entry.id}`,
        element: entry.element,
        palette: entry.palette,
        rarityBoost: Math.max(0, Number(entry.stars) - 1),
        hatch: 0,
      }, { progress: 0 });
    puffversePortraitCache.set(key, svg);
    if (puffversePortraitCache.size > PUFFVERSE_PORTRAIT_CACHE_MAX) {
      puffversePortraitCache.delete(puffversePortraitCache.keys().next().value);
    }
  }
  return `<span class="kp-pv-portrait" aria-hidden="true" data-kp-pv-portrait="${entry.id}"${asSprite ? ' data-kp-pv-portrait-art="sprite"' : ''}>${svg}</span>`;
}

/* One comparator per order; catalog order is the fallback so a stable list is
   never an accident of the sort. */
function puffverseSortCompare(sort) {
  if (sort === 'price') return (a, b) => a.price - b.price || a.id - b.id;
  if (sort === 'stars') return (a, b) => b.stars - a.stars || a.id - b.id;
  if (sort === 'name') return (a, b) => a.name.localeCompare(b.name) || a.id - b.id;
  return null;
}

function puffverseRowHTML(entry, owned = PUFFVERSE.owned()) {
  const forms = entry.forms.map(puffverseFormHTML).join('');
  const action = puffverseBuyHTML(entry, owned);
  return `<details class="kp-pv-row" data-kp-pv="${entry.id}" style="--kp-accent:${entry.palette.primary};--kp-accent2:${entry.palette.secondary}">
    <summary>
      ${puffversePortraitHTML(entry)}
      ${PUFFVERSE.motes(entry)}
      <span class="kp-pv-num">${entry.number}</span>
      <span class="kp-pv-name">${kingdomEscape(entry.name)}</span>
      <button type="button" class="kp-pv-chipbtn" data-kp-pv-family-chip="${entry.family}" title="Show only ${kingdomEscape(entry.familyName)}">${entry.familyIcon} ${kingdomEscape(entry.familyName)}</button>
      ${puffverseStars(entry)}
      <button type="button" class="kp-pv-chipbtn kp-pv-region" data-kp-pv-region-chip="${entry.region}" title="Show only ${kingdomEscape(entry.regionName)}">${entry.regionIcon} ${kingdomEscape(entry.regionName)}</button>
      ${owned[entry.id] ? `<span class="kp-pv-kept" title="In the Nest">&#10003;${owned[entry.id] > 1 ? ` &times;${owned[entry.id]}` : ''}</span>` : ''}
    </summary>
    <div class="kp-pv-body">
      <p class="kp-lore">${kingdomEscape(entry.lore)}</p>
      <div class="kp-pv-facts">
        <span>Element <b>${kingdomEscape(entry.element)}</b></span>
        <span>Power <b>${entry.stat.power}</b></span>
        <span>Care <b>${entry.stat.care}/5</b></span>
        <span>Bond <b>${entry.stat.bond}/5</b></span>
        <span>Shine <b>${entry.stat.shine}%</b></span>
        <span>Colour law <b>${kingdomEscape(entry.tierRule)}</b></span>
        <span>Egg <b>${entry.price ? `${entry.price.toLocaleString()} Stardust` : 'not sold'}</b></span>
      </div>
      <div class="kp-pv-forms">${forms}</div>
      ${puffverseKitHTML(entry)}
      ${puffverseFamilyFormsHTML(entry)}
      ${puffverseRarityHTML(entry)}
      <div class="kp-pv-buyrow">${action}</div>
    </div>
  </details>`;
}

function puffverseListHTML() {
  const owned = PUFFVERSE.owned();
  const matched = PUFFVERSE.matches(puffverseView);
  /* "Kept only" is a lens on the same filter, not another query: the catalogue
     doubles as the dex, and the count says how much of it is in the Nest. */
  const rows = puffverseView.kept ? matched.filter((entry) => owned[entry.id]) : matched.slice();
  const compare = puffverseSortCompare(puffverseView.sort);
  if (compare) rows.sort(compare);
  const shown = rows.slice(0, puffverseView.limit);
  const more = rows.length - shown.length;
  const keptTotal = Object.keys(owned).length;
  const empty = puffverseView.kept
    ? '<p class="kp-note">Nothing you keep matches that filter yet. Hatch one from the full list and it will appear here.</p>'
    : '<p class="kp-note">No species match that filter. Try a name, a tier, a family, or a #number up to #10000 to mint a frontier species.</p>';
  return `<div class="kp-pv-count" data-kp-pv-count>${rows.length} species ${puffverseView.kept ? 'kept' : 'match'} &middot; showing ${shown.length} &middot; ${keptTotal} in the Nest &middot; ${kingdomCoins().toLocaleString()} Stardust</div>
    <div class="kp-pv-list" data-kp-pv-list>${shown.map((entry) => puffverseRowHTML(entry, owned)).join('') || empty}</div>
    ${more > 0 ? `<button class="btn btn-soft btn-sm" type="button" data-kp-pv-more>Show ${Math.min(40, more)} more</button>` : ''}`;
}

function puffverseFiltersHTML() {
  const tallies = PUFFVERSE.tallies();
  const tiers = [{ key: 'all', name: kingdomLabel('kp.pv.tier.all', 'All'), count: tallies.total }].concat(tallies.tiers);
  const chips = tiers.map((tier) => {
    const on = puffverseView.tier === tier.key;
    const name = tier.key === 'all' ? tier.name : kingdomLabel(`kp.pv.tier.${tier.key}`, tier.name);
    return `<button type="button" class="kp-pv-tier${on ? ' on' : ''}" data-kp-pv-tier="${tier.key}" aria-pressed="${on}">${kingdomEscape(name)} <small>${tier.count}</small></button>`;
  }).join('');
  /* The frontier's three lines. A line chip browses the 9,000-species frontier, so
     the count on it is the frontier split, not a slice of the founding catalog. */
  const lines = Array.isArray(PUFFVERSE.lines) ? PUFFVERSE.lines : [];
  const perLine = lines.length ? Math.floor((Number(PUFFVERSE.frontier) || 0) / lines.length) : 0;
  const lineChips = lines.map((line) => {
    const on = puffverseView.line === line.key;
    return `<button type="button" class="kp-pv-tier${on ? ' on' : ''}" data-kp-pv-line="${line.key}" aria-pressed="${on}" title="${kingdomEscape(line.note)}">${line.icon} ${kingdomEscape(line.name)} <small>${perLine.toLocaleString()}</small></button>`;
  }).join('');
  const regions = [`<option value="all">All ${tallies.regions.length} regions</option>`]
    .concat(tallies.regions.map((region) => `<option value="${region.key}"${puffverseView.region === region.key ? ' selected' : ''}>${kingdomEscape(region.name)} &middot; ${region.count}</option>`))
    .join('');
  /* Each family option carries how much of it is already in the Nest, so the
     filter doubles as a progress list. */
  /* One pass over what the Nest holds, not one scan per family. */
  const keptByFamily = puffverseKeptByFamily();
  const families = [`<option value="all">All ${tallies.families.length} families</option>`]
    .concat(tallies.families.map((family) => {
      const kept = keptByFamily[family.key] || 0;
      return `<option value="${family.key}"${puffverseView.family === family.key ? ' selected' : ''}>${kingdomEscape(family.name)} &middot; ${family.count}${kept ? ` &middot; ${kept} kept` : ''}</option>`;
    })).join('');
  const keptOn = !!puffverseView.kept;
  /* The chip names the mode it is in, and it is copy like the tier chips: a
     translated hub that says "Swatch" is only half translated. */
  const portraitMode = puffverseView.portrait === 'swatch';
  const portraitLabel = portraitMode
    ? kingdomLabel('kp.pv.swatch', 'Swatch')
    : kingdomLabel('kp.pv.sprite', 'Sprite');
  return `<div class="kp-pv-filters" data-kp-pv-filters>
    <div class="kp-pv-tiers" role="group" aria-label="Filter by rarity tier">${chips}</div>
    <div class="kp-pv-tiers" role="group" aria-label="Filter by species line">${lineChips}</div>
    <div class="kp-pv-tiers" role="group" aria-label="List actions"><button type="button" class="kp-pv-tier${keptOn ? ' on' : ''}" data-kp-pv-kept aria-pressed="${keptOn}">${kingdomEscape(kingdomLabel('kp.pv.kept', 'Kept only'))}</button><button type="button" class="kp-pv-tier${portraitMode ? ' on' : ''}" data-kp-pv-portrait-mode aria-pressed="${portraitMode}" title="Swap the prototype family's sprite portrait for the egg swatch">${kingdomEscape(portraitLabel)}</button></div>
    <div class="kp-pv-controls">
      <input type="search" data-kp-pv-query aria-label="Search species by name or number" placeholder="Search name or #id" value="${kingdomEscape(puffverseView.query)}">
      <select data-kp-pv-region aria-label="Filter by region">${regions}</select>
      <select data-kp-pv-family aria-label="Filter by grand family">${families}</select>
      <select data-kp-pv-sort aria-label="Sort species">${[['number', 'Catalog order'], ['price', 'Cheapest first'], ['stars', 'Rarest first'], ['name', 'A to Z']].map(([value, label]) => `<option value="${value}"${(puffverseView.sort || 'number') === value ? ' selected' : ''}>${label}</option>`).join('')}</select>
      <button class="btn btn-soft btn-sm" type="button" data-kp-pv-lucky title="Jump to a species you have not kept yet">${kingdomEscape(kingdomLabel('kp.pv.lucky', 'Find me one'))}</button>
    </div>
  </div>`;
}

function puffverseStatsHTML() {
  const tallies = PUFFVERSE.tallies();
  const owned = PUFFVERSE.owned();
  const species = Object.keys(owned).length;
  const keptByFamily = puffverseKeptByFamily();
  const complete = tallies.families.filter((family) => family.count > 0 && (keptByFamily[family.key] || 0) >= family.count).length;
  return `<div class="kp-pv-stats" data-kp-pv-stats>
      <span><b>${tallies.total}</b><small>founding species</small></span>
      <span><b>${(Number(PUFFVERSE.frontier) || 0).toLocaleString()}</b><small>frontier species</small></span>
      <span><b>${tallies.families.length}</b><small>grand families</small></span>
      <span><b>${tallies.regions.length}</b><small>regions</small></span>
      <span><b>${species}</b><small>in your Nest</small></span>
      <span><b>${complete}/${tallies.families.length}</b><small>families complete</small></span>
    </div>`;
}

function kingdomPuffverseHTML() {
  if (!puffverseReady()) {
    return '<div class="kp-note">The Puffverse catalog has not loaded yet. Reload the Hollow to try again.</div>';
  }
  const rulers = [997, 998, 999, 1000].map((id) => PUFFVERSE.species(id));
  const owned = PUFFVERSE.owned();
  return `<div class="kp-section-head"><h3>The Puffverse</h3><p>${PUFFVERSE.founding} founding species across ${PUFFVERSE.tallies().families.length} grand families and ${PUFFVERSE.tallies().regions.length} regions, from the Cosmic Crown to the Nexus Dimension. Every entry is minted from its number, so the same #id is the same creature on every device. Every ordinary species can be hatched straight from this page; the four crowns are not sold at all - they hold court, and answer once you keep enough of their own family.</p></div>
    ${puffverseStatsHTML()}
    <div class="kp-subhead"><b>Four cosmic rulers</b><span>#0997 - #1000</span></div>
    <div class="kp-pv-rulers">${rulers.map((entry) => `<article class="kp-pv-ruler" style="--kp-accent:${entry.palette.primary};--kp-accent2:${entry.palette.secondary}">
      ${puffversePortraitHTML(entry, 'ruler')}
      <span class="kp-pv-num">${entry.number}</span>
      <b>${kingdomEscape(entry.name)}</b>
      <small>${entry.familyIcon} ${kingdomEscape(entry.familyName)} &middot; ${entry.tierName}</small>
      <small>${entry.regionIcon} ${kingdomEscape(entry.court || entry.regionName)}</small>
      <p>${kingdomEscape(entry.power || entry.lore)}</p>
      <div class="kp-pv-buyrow">${puffverseBuyHTML(entry, owned)}</div>
    </article>`).join('')}</div>
    ${puffverseFiltersHTML()}
    <div data-kp-pv-results>${puffverseListHTML()}</div>`;
}

/* Filters repaint only the results, so the search box keeps its focus and the
   caret while you type. */
function wirePuffverse(panel) {
  if (!panel || !puffverseReady()) return;
  /* paint() replaces the panel's markup but not the element itself, so wiring
     on every paint would stack click handlers - and a stacked Hatch handler
     buys two eggs for one tap. */
  if (panel.dataset.kpPvWired) return;
  panel.dataset.kpPvWired = '1';
  /* Repaints the results and the counts together: buying an egg changes the
     Stardust line and the "in your Nest" tally, not just the row. */
  /* The crown cards sit above the results, and anything that changes the Nest
     can change a court: buying the last missing family species has to turn a
     "Court 11/12" into a claim, not leave the button stale until the tab is
     reopened. */
  const repaintCrowns = () => {
    panel.querySelectorAll('.kp-pv-ruler').forEach((card) => {
      const action = card.querySelector('[data-kp-pv-court]') || card.querySelector('[data-kp-pv-buy]');
      const id = Number(action && action.dataset ? (action.dataset.kpPvCourt || action.dataset.kpPvBuy) : 0);
      const row = card.querySelector('.kp-pv-buyrow');
      if (row && id) row.innerHTML = puffverseBuyHTML(PUFFVERSE.species(id), PUFFVERSE.owned());
    });
  };
  const repaint = () => {
    const results = panel.querySelector('[data-kp-pv-results]');
    if (results) results.innerHTML = puffverseListHTML();
    const stats = panel.querySelector('[data-kp-pv-stats]');
    if (stats) stats.outerHTML = puffverseStatsHTML();
    repaintCrowns();
    panel.querySelectorAll('[data-kp-pv-tier]').forEach((button) => {
      const on = button.dataset.kpPvTier === puffverseView.tier;
      button.classList.toggle('on', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    panel.querySelectorAll('[data-kp-pv-line]').forEach((button) => {
      const on = button.dataset.kpPvLine === puffverseView.line;
      button.classList.toggle('on', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  };
  /* Chip clicks set filters that also live in the selects, so those paths
     rebuild the filter bar; typing and the selects already match the DOM. */
  const refreshFilters = () => {
    const host = panel.querySelector('[data-kp-pv-filters]');
    if (host) host.outerHTML = puffverseFiltersHTML();
  };
  const reset = (patch, syncFilters = false) => {
    Object.assign(puffverseView, patch, { limit: 40 });
    if (syncFilters) refreshFilters();
    repaint();
  };
  panel.addEventListener('click', (event) => {
    /* A line chip is a lens on the frontier, so choosing one leaves the founding
       catalog and choosing it again returns. */
    const lineChip = event.target.closest('[data-kp-pv-line]');
    if (lineChip) {
      const key = lineChip.dataset.kpPvLine;
      reset({ line: puffverseView.line === key ? 'all' : key }, true);
      return;
    }
    const tier = event.target.closest('[data-kp-pv-tier]');
    if (tier) {
      reset({ tier: tier.dataset.kpPvTier });
      return;
    }
    /* The mode chip's own attribute, not the one every portrait carries: a
       portrait sits inside the row's summary, so matching it here turned a tap
       meant to open the row into a flip of the whole list. */
    if (event.target.closest('[data-kp-pv-portrait-mode]')) {
      reset({ portrait: puffverseView.portrait === 'swatch' ? 'sprite' : 'swatch' }, true);
      return;
    }
    if (event.target.closest('[data-kp-pv-kept]')) {
      reset({ kept: !puffverseView.kept }, true);
      return;
    }
    const familyChip = event.target.closest('[data-kp-pv-family-chip]');
    if (familyChip) {
      reset({ family: familyChip.dataset.kpPvFamilyChip }, true);
      return;
    }
    const regionChip = event.target.closest('[data-kp-pv-region-chip]');
    if (regionChip) {
      reset({ region: regionChip.dataset.kpPvRegionChip }, true);
      return;
    }
    if (event.target.closest('[data-kp-pv-lucky]')) {
      const owned = PUFFVERSE.owned();
      const pool = PUFFVERSE.matches({
        tier: puffverseView.tier,
        region: puffverseView.region,
        family: puffverseView.family,
        line: puffverseView.line,
      }).filter((entry) => !owned[entry.id]);
      if (pool.length) {
        reset({ kept: false, query: pool[Math.floor(Math.random() * pool.length)].number }, true);
      }
      return;
    }
    const court = event.target.closest('[data-kp-pv-court]');
    if (court) {
      if (typeof Actions === 'undefined' || !Actions.claimCrown) return;
      const res = Actions.claimCrown(Number(court.dataset.kpPvCourt));
      if (!res || !res.ok) return;
      if (typeof toast === 'function') toast(`${res.egg.name} has taken the court.`, '\u{1F451}');
      const hero = document.querySelector('.kp-hero');
      if (hero) hero.outerHTML = kingdomHeroHTML();
      repaint();
      return;
    }
    const buy = event.target.closest('[data-kp-pv-buy]');
    if (buy) {
      if (typeof Actions === 'undefined' || !Actions.buyPuffverseEgg) return;
      const res = Actions.buyPuffverseEgg(Number(buy.dataset.kpPvBuy));
      if (res && res.ok) {
        if (typeof toast === 'function') toast(`${res.egg.name} egg is in your Nest.`, '\u{1F95A}');
        const hero = document.querySelector('.kp-hero');
        if (hero) hero.outerHTML = kingdomHeroHTML();
        repaint();
      }
      return;
    }
    if (event.target.closest('[data-kp-pv-more]')) {
      puffverseView.limit += 40;
      repaint();
    }
  });
  panel.addEventListener('input', (event) => {
    if (!event.target.matches('[data-kp-pv-query]')) return;
    reset({ query: event.target.value });
  });
  panel.addEventListener('change', (event) => {
    if (event.target.matches('[data-kp-pv-sort]')) {
      reset({ sort: event.target.value });
      return;
    }
    if (event.target.matches('[data-kp-pv-region]')) {
      reset({ region: event.target.value });
      return;
    }
    if (event.target.matches('[data-kp-pv-family]')) reset({ family: event.target.value });
  });
}

function kingdomPanelHTML(tab, story = 'chapters') {
  if (tab === 'puffverse') return kingdomPuffverseHTML();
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
      <div class="kp-hybrids">${SPRITE_KINGDOM_HYBRIDS.map(kingdomHybridCard).join('')}</div>`;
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
      ${puffleKingdomsHTML()}
      ${puffleUniverseHTML()}
      <div class="kp-section-head"><h3>Star Challenges</h3><p>No combat in the Kingdom. Families compete through flying races, talent shows, puzzle solving, light performances and constellation mastery.</p></div>
      <div class="kp-challenges">
        ${[['🪽', 'Flying races', 'Speed and trust'], ['🎭', 'Talent shows', 'Personality and flair'], ['🧩', 'Puzzle solving', 'Cleverness and patience'], ['💡', 'Light performances', 'Aurora and solar control'], ['🌌', 'Constellation mastery', 'Chart every star']].map(([icon, name, note]) => `<span class="kp-challenge"><i>${icon}</i><b>${name}</b><small>${note}</small></span>`).join('')}
      </div>`;
  }
  if (tab === 'story') {
    const sub = SPRITE_KINGDOM_STORY_TABS.some((row) => row.key === story) ? story : 'chapters';
    return `<div class="kp-story-intro"><div class="kp-kicker">The Great Stardrift</div><h3>The night the sky broke</h3><p>Long ago the Great Celestial Network joined every island of Sprite Hollow. A disaster called the Great Stardrift shattered the constellations, scattered the floating islands and swallowed the ancient bloodlines. A Divine Egg has fallen into your hands. Restore the network, one family at a time.</p></div>
      ${kingdomStoryTabsHTML(sub)}
      <div class="kp-story-panel" id="kp-story-panel" role="tabpanel" tabindex="0" aria-labelledby="kp-story-tab-${sub}" data-kp-storypanel>${kingdomStoryBodyHTML(sub)}</div>`;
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

function kingdomSheetBody(tab = 'families', story = 'chapters') {
  return `<div class="kp-shell">${kingdomHeroHTML()}${kingdomTabsHTML(tab)}<div class="kp-panel" id="kp-panel" role="tabpanel" tabindex="0" aria-labelledby="kp-tab-${tab}" data-kp-panel>${kingdomPanelHTML(tab, story)}</div></div>`;
}

function kingdomHatchFamily(id, onDone) {
  const family = kingdomFamilyFor(id);
  if (!family) return;
  const price = kingdomEggPrice(family);
  if (!price || typeof Actions === 'undefined' || typeof Actions.buyTypeEgg !== 'function') {
    if (typeof toast === 'function') toast('That egg is not in the Nest yet.', '🥚');
    return;
  }
  /* The action's own refusal says "Not enough coins"; the hub can say how
   * many, before it spends a confirmation dialog asking for something
   * impossible. */
  const short = price - kingdomCoins();
  if (short > 0) {
    if (typeof toast === 'function') toast(`Need ${short.toLocaleString()} more Stardust for that egg.`, '✨');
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

/* Session memory for the hub. Both entry points (the Home card and the
 * Collection) open it with no arguments, so without this every visit
 * restarts on Families even if the player was reading Sky Charts. It is
 * deliberately session-scoped: the save schema is untouched. */
let kingdomLastView = { tab: 'families', story: 'chapters' };

function openSpriteKingdom(tab = null, story = null) {
  if (typeof openSheet !== 'function') return null;
  const tabKeys = ['families', 'eggs', 'bloodlines', 'constellations', 'kingdom', 'story', 'puffverse'];
  let active = tabKeys.includes(tab) ? tab : kingdomLastView.tab;
  /* The Story rail keeps its last section while the sheet is open. */
  let storySub = SPRITE_KINGDOM_STORY_TABS.some((row) => row.key === story) ? story : kingdomLastView.story;
  kingdomLastView = { tab: active, story: storySub };
  const { overlay, close } = openSheet({
    /* Singleton hub: a second tap replaces the sheet instead of stacking one. */
    key: 'kingdom',
    title: '🌌 Sprite Puffle Kingdom',
    sub: 'Seven families · constellation eggs · bloodlines · floating kingdom',
    body: kingdomSheetBody(active, storySub),
    onMount: (overlay) => {
      /* The sheet stops bubbling clicks before they reach the overlay, so the
         delegated listener belongs on the sheet itself. */
      const root = overlay.querySelector('.sheet') || overlay;
      const reveal = () => {
        const panel = root.querySelector('[data-kp-panel]');
        if (panel && panel.scrollIntoView) panel.scrollIntoView({ block: 'nearest' });
      };
      const paint = () => {
        const panel = root.querySelector('[data-kp-panel]');
        if (panel) {
          panel.innerHTML = kingdomPanelHTML(active, storySub);
          panel.setAttribute('aria-labelledby', `kp-tab-${active}`);
          if (active === 'puffverse') wirePuffverse(panel);
        }
        root.querySelectorAll('[data-kp-tab]').forEach((button) => {
          const on = button.dataset.kpTab === active;
          button.classList.toggle('on', on);
          button.setAttribute('aria-selected', on ? 'true' : 'false');
          /* One tab in the tab order: the active one, as the tablist pattern asks. */
          button.setAttribute('tabindex', on ? '0' : '-1');
        });
      };
      /* One path for every navigation: the outer rail, the Story rail and the
         hero's jump all change state, repaint and hold the scroll. */
      /* The sheet body was rendered before onMount ran, so a hub opened straight
         on the Puffverse needs the same wiring paint() gives later switches. */
      if (active === 'puffverse') wirePuffverse(root.querySelector('[data-kp-panel]'));
      const select = (tab, sub) => {
        if (tab) active = tab;
        if (sub) storySub = sub;
        kingdomLastView = { tab: active, story: storySub };
        paint();
        reveal();
      };
      /* The tablist pattern expects arrow keys, Home and End to walk the tabs. */
      root.addEventListener('keydown', (event) => {
        const focus = document.activeElement;
        if (!focus) return;
        /* The Story rail is a second tablist, so arrows walk whichever rail
           holds the focus. */
        const rail = focus.closest('[data-kp-story]') ? '[data-kp-story]' : '[data-kp-tab]';
        const tabs = Array.from(root.querySelectorAll(rail));
        const index = tabs.indexOf(focus);
        if (index < 0) return;
        let target = null;
        if (event.key === 'ArrowRight') target = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') target = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') target = 0;
        else if (event.key === 'End') target = tabs.length - 1;
        if (target === null) return;
        event.preventDefault();
        tabs[target].focus();
        tabs[target].click();
      });
      /* The Puffle kingdom map pages and filters without repainting the tab:
         a keystroke must not lose the caret, and Show more must not jump the
         scroll back to the top of 60 cards. */
      const repaintPuffleKingdoms = () => {
        const body = root.querySelector('[data-kp-pk-body]');
        if (body) body.innerHTML = puffleKingdomsBodyHTML();
      };
      /* The find row lives in the panel header, above the body a repaint
         rebuilds, so without this the button kept offering a find the action
         would then refuse: the daily limit has to be visible before the press. */
      const paintUniverseFind = () => {
        const button = root.querySelector('[data-kp-pu-find]');
        if (!button) return;
        const found = puffleUniverseFoundToday();
        button.disabled = found;
        button.textContent = found ? '✓ Today\'s egg found' : '🎁 Find today\'s egg';
      };
      const repaintPuffleUniverse = () => {
        const body = root.querySelector('[data-kp-pu-body]');
        if (body) body.innerHTML = puffleUniverseBodyHTML();
        paintUniverseFind();
      };
      root.addEventListener('input', (event) => {
        if (event.target.closest('[data-kp-pk-query]')) {
          kingdomPuffleView.query = event.target.value;
          kingdomPuffleView.limit = PUFFLE_KINGDOM_PAGE;
          repaintPuffleKingdoms();
          return;
        }
        if (event.target.closest('[data-kp-pu-query]')) {
          puffleUniverseView.query = event.target.value;
          puffleUniverseView.limit = PUFFLE_UNIVERSE_PAGE;
          repaintPuffleUniverse();
        }
      });
      root.addEventListener('click', (event) => {
        if (event.target.closest('[data-kp-pk-more]')) {
          kingdomPuffleView.limit += PUFFLE_KINGDOM_PAGE;
          repaintPuffleKingdoms();
          return;
        }
        if (event.target.closest('[data-kp-pu-more]')) {
          puffleUniverseView.limit += PUFFLE_UNIVERSE_PAGE;
          repaintPuffleUniverse();
          return;
        }
        const universeHatch = event.target.closest('[data-kp-pu-hatch]');
        if (universeHatch) {
          if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
          const id = Number(universeHatch.dataset.kpPuHatch);
          const confirm = puffleUniverseView.confirm === id;
          puffleUniverseView.confirm = 0;
          const res = typeof Actions !== 'undefined' && Actions.buyUniverseEgg
            ? Actions.buyUniverseEgg(id, { confirm })
            : { ok: false, reason: 'missing' };
          if (res.ok) toast(`${res.species.name}'s egg joined the Nest \u00b7 ${res.price.toLocaleString()} Stardust.`, '\ud83e\udd5a');
          /* A held species arms its own button for the second tap instead of
             spending on the first one; the action has already explained why. */
          else if (res.reason === 'held') puffleUniverseView.confirm = id;
          else if (res.reason === 'coins') toast('Not enough Stardust for that egg.', '\u2728');
          repaintPuffleUniverse();
          return;
        }
        const bandButton = event.target.closest('[data-kp-pu-band]');
        if (bandButton) {
          const key = bandButton.dataset.kpPuBand;
          puffleUniverseView.band = puffleUniverseView.band === key ? '' : key;
          puffleUniverseView.limit = PUFFLE_UNIVERSE_PAGE;
          root.querySelectorAll('[data-kp-pu-band]').forEach((button) => {
            const on = button.dataset.kpPuBand === puffleUniverseView.band;
            button.classList.toggle('is-on', on);
            button.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          repaintPuffleUniverse();
          return;
        }
        const familyChip = event.target.closest('[data-kp-pu-family]');
        if (familyChip) {
          /* Jumping to a family clears the band so the row cannot be hidden by
             a rarity filter the player forgot was on. */
          const name = familyChip.dataset.kpPuFamilyName || '';
          puffleUniverseView.query = name;
          puffleUniverseView.band = '';
          puffleUniverseView.limit = PUFFLE_UNIVERSE_PAGE;
          const input = root.querySelector('[data-kp-pu-query]');
          if (input) input.value = name;
          root.querySelectorAll('[data-kp-pu-band]').forEach((button) => {
            button.classList.remove('is-on');
            button.setAttribute('aria-pressed', 'false');
          });
          repaintPuffleUniverse();
          return;
        }
        if (event.target.closest('[data-kp-pu-find]')) {
          const res = typeof Actions !== 'undefined' && Actions.findUniverseEgg
            ? Actions.findUniverseEgg()
            : { ok: false, reason: 'missing' };
          if (res.ok) puffleUniverseRevealSheet(res, 'find');
          else if (res.reason === 'found') toast("Today's find is already in the Nest.", '\ud83c\udf81');
          repaintPuffleUniverse();
          return;
        }
        if (event.target.closest('[data-kp-pu-uncharted]')) {
          const res = typeof Actions !== 'undefined' && Actions.buyUnchartedEgg
            ? Actions.buyUnchartedEgg()
            : { ok: false, reason: 'missing' };
          if (res.ok) puffleUniverseRevealSheet(res, 'uncharted');
          else if (res.reason === 'complete') toast('Every universe species is already in your Nest.', '🌌');
          repaintPuffleUniverse();
          return;
        }
        const tabButton = event.target.closest('[data-kp-tab]');
        const storyButton = event.target.closest('[data-kp-story]');
        const jump = event.target.closest('[data-kp-goto]');
        if (tabButton || storyButton || jump) {
          if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
          if (tabButton) select(tabButton.dataset.kpTab);
          else if (storyButton) select(null, storyButton.dataset.kpStory);
          else select(jump.dataset.kpGoto);
          return;
        }
        const breed = event.target.closest('[data-kp-breed]');
        if (breed) {
          if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
          close();
          if (typeof App !== 'undefined' && App.go) App.go('nest');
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
        const atlasButton = event.target.closest('[data-kp-atlas]');
        if (atlasButton) {
          if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
          close();
          setTimeout(() => {
            if (typeof openConstellationAtlas === 'function') openConstellationAtlas();
          }, 160);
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
    storyTabs: SPRITE_KINGDOM_STORY_TABS,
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
    /* Read helpers the hub already uses, exposed so a caller (and the suite)
       reads progress through the same functions the cards render from. */
    lastView: () => Object.assign({}, kingdomLastView),
    questGroups: kingdomQuestGroups,
    structureTier: kingdomStructureTier,
    structureGate: kingdomStructureGate,
    hybridStatus: kingdomHybridStatus,
    eggPrice: kingdomEggPrice,
    progress: () => ({
      score: kingdomScore(), rank: kingdomRank(), families: kingdomFamiliesMet(),
      constellations: kingdomChartedCount(), bloodlines: kingdomBloodlineCount(),
      chapters: kingdomChapterCount(), structures: kingdomStructureCount(),
      regions: kingdomRegionCount(),
    }),
  };
  window.SPRITE_KINGDOM_FAMILIES = SPRITE_KINGDOM_FAMILIES;
  window.SPRITE_KINGDOM_CHAPTERS = SPRITE_KINGDOM_CHAPTERS;
  window.SPRITE_KINGDOM_STRUCTURES = SPRITE_KINGDOM_STRUCTURES;
  window.SPRITE_KINGDOM_FORMS = SPRITE_KINGDOM_FORMS;
  window.SPRITE_KINGDOM_BLOODLINES = SPRITE_KINGDOM_BLOODLINES;
  window.SPRITE_KINGDOM_CONSTELLATIONS = SPRITE_KINGDOM_CONSTELLATIONS;
  window.kingdomFamilyFor = kingdomFamilyFor;
  window.kingdomQuestProgress = kingdomQuestProgress;
  window.kingdomSheetBody = kingdomSheetBody;
  window.kingdomHatchFamily = kingdomHatchFamily;
  window.kingdomPuffverseHTML = kingdomPuffverseHTML;
  window.openSpriteKingdom = openSpriteKingdom;
}
