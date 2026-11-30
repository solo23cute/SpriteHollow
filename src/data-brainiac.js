/* Brainiac and the Famies ladder: the Constellation Nexus dossier.
   Codex-only content (lazy chunk), so it costs the boot bundle nothing. */

const BRAINIAC_SPEC = {
  key: 'brainiac',
  name: 'Brainiac',
  title: 'Omnicolor Ascendant',
  icon: '🧠',
  rarity: 'ultimate',
  ranks: ['Common', 'Rare', 'Epic', 'Legendary', 'Mythical', 'Ultimate', 'Ultimate+', 'Ascendant', 'Transcendent', 'Infinite'],
  family: 'Famies',
  subclass: 'Ancient Hollow Famies · Supreme Guardian',
  element: 'All 27 Elements',
  alignment: 'Neutral Cosmic Guardian',
  origin: 'Constellation Nexus',
  role: 'Support / Mage / Summoner',
  threat: 'Celestial',
  celestialRank: 'Infinite',
  maxLevel: 999,
  power: '∞',
  difficulty: 5,
  collector: 5,
  finalForm: 'Brainiac: Omnicolor Ascendant',
  lore: 'Brainiac is the first Hollow Sprite Puffle ever born from the Constellation Nexus. While all other Famies mastered a single path, Brainiac mastered every path. It studied every element, every family, every timeline, every constellation, and every source of knowledge across existence. Legends claim Brainiac contains a living cosmic archive holding the complete history of all dimensions. Its crystal crown records every star born and every star that fades. Only one true Brainiac exists across the multiverse, making it the rarest Famies ever discovered.',
  design: 'A floating hollow puffle with giant intelligent glowing eyes, soft cosmic fur made of living stars, a giant floating crystal crown, constellation wings, psychic rune rings, a transparent hollow core filled with galaxies and swirling nebulae, and a radiant omnicolor aura that never settles on one colour.',
  strengths: ['All-element attacks', 'Team buffs', 'Enemy analysis', 'Healing', 'Summoning', 'Reality control'],
  weaknesses: ['Low physical defense', 'Requires energy management'],
};

const FAMIES_TIERS = [
  {
    key: 'common', name: 'Common Famies', glow: 'White', glowColor: '#F8FAFC', maxLevel: 20,
    blurb: 'Small beginner creatures that follow a keeper home and learn the first spark of an element.',
    members: [
      { name: 'Leafling', icon: '🌱' }, { name: 'Pebblit', icon: '🪨' }, { name: 'Pufflet', icon: '☁️' },
      { name: 'Aquabub', icon: '💧' }, { name: 'Sparky', icon: '⚡' },
    ],
  },
  {
    key: 'rare', name: 'Rare Famies', glow: 'Blue', glowColor: '#60A5FA', maxLevel: 40,
    blurb: 'More powerful variants with a settled element and a first named ability.',
    members: [
      { name: 'Crystal Puff', icon: '💎' }, { name: 'Ember Tuff', icon: '🔥' },
      { name: 'Wind Hopper', icon: '🌪️' }, { name: 'Aqua Mystic', icon: '🔮' },
    ],
  },
  {
    key: 'epic', name: 'Epic Famies', glow: 'Purple', glowColor: '#A78BFA', maxLevel: 60,
    blurb: 'Advanced elemental defenders that hold a habitat line on their own.',
    members: [
      { name: 'Stormfang', icon: '⛈️' }, { name: 'Lunar Bun', icon: '🌙' },
      { name: 'Coral Mage', icon: '🪸' }, { name: 'Frost Bloom', icon: '❄️' },
    ],
  },
  {
    key: 'legendary', name: 'Legendary Famies', glow: 'Gold', glowColor: '#FFD166', maxLevel: 80,
    blurb: 'Ancient protectors whose names are carved into the Constellation roads.',
    members: [
      { name: 'Sun King Leo', icon: '🦁' }, { name: 'Ocean Titan', icon: '🌊' },
      { name: 'Thunder Wyrm', icon: '🐉' }, { name: 'Celestial Fox', icon: '🦊' },
    ],
  },
  {
    key: 'mythical', name: 'Mythical Famies', glow: 'Rainbow', glowColor: '#F0ABFC', maxLevel: 100,
    blurb: 'Near-godlike beings that bend a whole element rather than wield it.',
    members: [
      { name: 'Astral Griffin', icon: '🦅' }, { name: 'World Tree Guardian', icon: '🌳' },
      { name: 'Void Seraph', icon: '😇' }, { name: 'Eternal Phoenix', icon: '🔥' },
    ],
  },
  {
    key: 'ultimate', name: 'Ultimate Famies', glow: 'Living Constellation Energy', glowColor: '#7DD3FC', maxLevel: 999,
    blurb: 'The rarest existence: a family that has stopped being one creature and become a place.',
    members: [
      { name: 'Brainiac', icon: '🧠' }, { name: 'Omni Dragon', icon: '🐲' },
      { name: 'Stellar Emperor', icon: '👑' }, { name: 'Cosmic Kraken', icon: '🐙' },
    ],
  },
];

const BRAINIAC_ELEMENTS = [
  { key: 'fire', name: 'Fire', icon: '🔥', basic: true, abilities: ['Flame Burst', 'Meteor Crash', 'Solar Burn'] },
  { key: 'water', name: 'Water', icon: '💧', basic: true, abilities: ['Healing Spring', 'Tsunami Ring', 'Ocean Beam'] },
  { key: 'nature', name: 'Nature', icon: '🌱', basic: true, abilities: ['Thorn Growth', 'Ancient Roots', 'Forest Blessing'] },
  { key: 'lightning', name: 'Lightning', icon: '⚡', basic: true, abilities: ['Thunder Pulse', 'Chain Storm', 'Voltage Nova'] },
  { key: 'ice', name: 'Ice', icon: '❄️', basic: true, abilities: ['Frost Prison', 'Blizzard Sphere', 'Absolute Zero'] },
  { key: 'wind', name: 'Wind', icon: '🌪️', basic: true, abilities: ['Cyclone Rush', 'Air Shield', 'Sky Dance'] },
  { key: 'earth', name: 'Earth', icon: '🌍', basic: true, abilities: ['Crystal Wall', 'Quake Slam', 'Mountain Breaker'] },
  { key: 'light', name: 'Light', icon: '☀️', basic: true, abilities: ['Holy Beam', 'Divine Shield', 'Radiance Nova'] },
  { key: 'dark', name: 'Dark', icon: '🌑', basic: true, abilities: ['Shadow Rift', 'Eclipse Burst', 'Void Pulse'] },
  { key: 'cosmic', name: 'Cosmic', icon: '🌌', basic: false, abilities: ['Starfall', 'Galaxy Beam', 'Universe Collapse'] },
  { key: 'constellation', name: 'Constellation', icon: '🌠', basic: false, abilities: ['Constellation Link', 'Star Map', 'Nebula Net'] },
  { key: 'psychic', name: 'Psychic', icon: '🧠', basic: false, abilities: ['Mind Blast', 'Telepathy', 'Brainwave Cannon'] },
  { key: 'spirit', name: 'Spirit', icon: '👻', basic: false, abilities: ['Soul Heal', 'Ancestor Call', 'Spirit Link'] },
  { key: 'time', name: 'Time', icon: '⏳', basic: false, abilities: ['Time Stop', 'Future Sight', 'Temporal Shift'] },
  { key: 'space', name: 'Space', icon: '🌀', basic: false, abilities: ['Warp Dash', 'Spatial Tear', 'Dimension Lock'] },
  { key: 'chaos', name: 'Chaos', icon: '🎭', basic: false, abilities: ['Glitch Storm', 'Reality Break', 'Chaos Nova'] },
  { key: 'harmony', name: 'Harmony', icon: '⚖️', basic: false, abilities: ['Balance Aura', 'Universal Peace', 'Harmony Pulse'] },
  { key: 'crystal', name: 'Crystal', icon: '💎', basic: false, abilities: ['Prism Lance', 'Geode Guard', 'Crystal Choir'] },
  { key: 'arcane', name: 'Arcane', icon: '🔮', basic: false, abilities: ['Rune Seal', 'Arcane Torrent', 'Grand Grimoire'] },
  { key: 'lunar', name: 'Lunar', icon: '🌙', basic: false, abilities: ['Moonfall', 'Tidal Pull', 'Eclipse Veil'] },
  { key: 'solar', name: 'Solar', icon: '☄️', basic: false, abilities: ['Sunlance', 'Corona Bloom', 'Daybreak'] },
  { key: 'prism', name: 'Prism', icon: '🌈', basic: false, abilities: ['Spectrum Split', 'Refraction Field', 'Rainbow Rend'] },
  { key: 'celestial', name: 'Celestial', icon: '✨', basic: false, abilities: ['Celestial Chorus', 'Halo Break', 'Ascendant Dawn'] },
  { key: 'infinity', name: 'Infinity', icon: '♾️', basic: false, abilities: ['Endless Loop', 'Boundless', 'Singularity Heart'] },
  { key: 'metal', name: 'Metal', icon: '⚙️', basic: false, abilities: ['Iron Verdict', 'Alloy Guard', 'Gilded Guillotine'] },
  { key: 'sound', name: 'Sound', icon: '🔊', basic: false, abilities: ['Sonic Bloom', 'Resonance Field', 'Final Chord'] },
  { key: 'void', name: 'Void', icon: '⚫', basic: false, abilities: ['Null Pulse', 'Event Horizon', 'Empty Throne'] },
];

const BRAINIAC_FAMILIES = [
  { name: 'Hollow', icon: '🕳️', desc: 'Void energy surrounding the body and ancient cosmic wisdom.' },
  { name: 'Beast', icon: '🐾', desc: 'Golden claws and a primal aura.' },
  { name: 'Dragon', icon: '🐉', desc: 'Celestial dragon wings, scales and ancient breath.' },
  { name: 'Spirit', icon: '👻', desc: 'Floating souls and a ghostly glow.' },
  { name: 'Crystal', icon: '💎', desc: 'Living gemstone armor.' },
  { name: 'Machine', icon: '🤖', desc: 'Neon holographic circuitry.' },
  { name: 'Elemental', icon: '🔥', desc: 'Orbital elemental icons for every force.' },
  { name: 'Nature', icon: '🌿', desc: 'Blooming flowers, vines and living seasons.' },
  { name: 'Ancient', icon: '🗿', desc: 'Massive glowing runes.' },
  { name: 'Guardian', icon: '🛡️', desc: 'Radiant protective armor.' },
  { name: 'Celestial', icon: '✨', desc: 'A divine starlight aura.' },
  { name: 'Cosmic', icon: '🌌', desc: 'Living galaxies orbiting the body.' },
  { name: 'Constellation', icon: '🌠', desc: 'A body made of connected stars.' },
  { name: 'Royal', icon: '👑', desc: 'A floating crystal crown and throne aura.' },
  { name: 'Arcane', icon: '🔮', desc: 'Magical spell circles.' },
  { name: 'Mystic', icon: '🪬', desc: 'Floating enchanted relics.' },
];

const BRAINIAC_OMNICOLOR = [
  { name: 'Crimson Red', color: '#FF4D4D' }, { name: 'Lava Orange', color: '#FF8A3D' },
  { name: 'Amber', color: '#FFB020' }, { name: 'Golden Yellow', color: '#FFD166' },
  { name: 'Electric Yellow', color: '#FFE14D' }, { name: 'Emerald Green', color: '#22C55E' },
  { name: 'Nature Green', color: '#5EE58A' }, { name: 'Teal', color: '#2DD4BF' },
  { name: 'Aqua', color: '#4DE1E8' }, { name: 'Cyan', color: '#22D3EE' },
  { name: 'Ocean Blue', color: '#3B82F6' }, { name: 'Sapphire', color: '#2563EB' },
  { name: 'Ice Blue', color: '#7DD3FC' }, { name: 'Sky Blue', color: '#93C5FD' },
  { name: 'Indigo', color: '#6366F1' }, { name: 'Cosmic Blue', color: '#1E3A8A' },
  { name: 'Nebula Purple', color: '#7C3AED' }, { name: 'Violet', color: '#8B5CF6' },
  { name: 'Magenta', color: '#E879F9' }, { name: 'Rose Pink', color: '#F472B6' },
  { name: 'Pearl White', color: '#FDF2F8' }, { name: 'Silver', color: '#CBD5E1' },
  { name: 'Diamond White', color: '#F8FAFC' }, { name: 'Gold', color: '#FFD700' },
  { name: 'Rainbow Prism', color: '#F0ABFC' }, { name: 'Aurora Gradient', color: '#5EEAD4' },
  { name: 'Galaxy Gradient', color: '#312E81' },
];


const BRAINIAC_CYCLE = [
  { name: 'Fire Red', color: '#FF4D4D' }, { name: 'Lava Orange', color: '#FF8A3D' },
  { name: 'Electric Yellow', color: '#FFE14D' }, { name: 'Nature Green', color: '#5EE58A' },
  { name: 'Aqua Cyan', color: '#4DE1E8' }, { name: 'Ice Blue', color: '#7DD3FC' },
  { name: 'Cosmic Blue', color: '#3B82F6' }, { name: 'Indigo', color: '#6366F1' },
  { name: 'Purple', color: '#A855F7' }, { name: 'Pink', color: '#F472B6' },
  { name: 'Gold', color: '#FFD166' }, { name: 'Rainbow', color: '#F0ABFC' },
  { name: 'White Flash', color: '#FFFFFF' },
];

const BRAINIAC_STAGES = [
  { stage: 1, name: 'Baby Hollow Puff', icon: '🌱', ability: 'Spark Thought', blurb: 'A tiny cosmic puff with small glowing eyes and a single floating star.' },
  { stage: 2, name: 'Wise Puff', icon: '🔮', ability: 'Mind Wave', blurb: 'A larger body, a small psychic aura, and the first floating crystal fragments.' },
  { stage: 3, name: 'Arcane Brain Puff', icon: '📖', ability: 'Element Chain', blurb: 'Ancient runes appear, elemental symbols orbit the body, and psychic power wakes up.' },
  { stage: 4, name: 'Brainiac', icon: '🧠', ability: 'Universal Knowledge', blurb: 'Ultimate Hollow Sprite Puffle, master of every element, keeper of universal knowledge.' },
  { stage: 5, name: 'Brainiac: Omnicolor Ascendant', icon: '🌈', ability: 'Hollow Nova', blurb: 'The final form: embodiment of all families, all elements and all cosmic forces, cycling through every colour forever.' },
];

const BRAINIAC_PASSIVES = [
  { name: 'Infinite Intelligence', icon: '♾️', desc: 'Learns skills instantly.' },
  { name: 'Cosmic Database', icon: '🗂️', desc: 'Reveals all enemy weaknesses.' },
  { name: 'Hollow Mind', icon: '🫧', desc: 'Immune to mind control.' },
  { name: 'Omniversal Archive', icon: '🌌', desc: 'Contains universal knowledge.' },
  { name: 'Eternal Analysis', icon: '🔭', desc: 'Predicts future actions.' },
];

const BRAINIAC_ULTIMATES = [
  { name: 'Brainwave Cannon', icon: '🧠', desc: 'A massive psychic laser attack.' },
  { name: 'Constellation Link', icon: '🌌', desc: 'Empowers nearby Famies.' },
  { name: 'Elemental Overdrive', icon: '🌈', desc: 'Activates every element at once.' },
  { name: 'Library of Eternity', icon: '📚', desc: 'Summons cosmic books and knowledge spirits.' },
  { name: 'Cosmic Calculation', icon: '🔭', desc: 'Predicts enemy actions before they happen.' },
  { name: 'Reality Rewrite', icon: '🎭', desc: 'Alters battlefield physics.' },
  { name: 'Prismatic Ascension', icon: '🌈', desc: 'Transforms into pure rainbow energy.' },
  { name: 'Infinity Pulse', icon: '♾️', desc: 'Channels all dimensions at once.' },
  { name: 'Hollow Nova', icon: '💥', signature: true, desc: 'A giant rainbow constellation sphere forms around Brainiac. Every element, family and cosmic force merges, the sphere collapses into a singularity, and a rainbow supernova erupts across the battlefield. Damage type: all elements · all families · cosmic · ultimate exclusive.' },
];

const BRAINIAC_POSES = [
  'Front idle', 'Front happy', 'Front sad', 'Front angry', 'Front sleep', 'Front hurt', 'Front shocked',
  'Thinking pose', 'Magic cast pose', 'Psychic pose', 'Attack pose', 'Flying pose', 'Hover pose',
  'Victory pose', 'Side view', 'Back view', 'Elemental Overdrive', 'Constellation Link',
  'Hollow Nova', 'Ascendant transformation', 'Omnicolor Ascendant',
];

const BRAINIAC_ASSETS = [
  'Crystal crown', 'Constellation wings', 'Rainbow aura', 'Galaxy core', 'Floating halo',
  'Psychic rings', 'Family sigils', 'Elemental symbols', 'Rune circles', 'Constellation map',
  'Floating crystals', 'Cosmic books', 'Aurora trails', 'Energy orbs', 'Particle effects',
];

const BRAINIAC_AURAS = [
  { name: 'Fire', icon: '🔥' }, { name: 'Lightning', icon: '⚡' }, { name: 'Nature', icon: '🌿' },
  { name: 'Water', icon: '💧' }, { name: 'Earth', icon: '🌍' }, { name: 'Wind', icon: '🌪️' },
  { name: 'Ice', icon: '❄️' }, { name: 'Psychic', icon: '🧠' }, { name: 'Dark', icon: '🌑' },
  { name: 'Light', icon: '☀️' }, { name: 'Constellation', icon: '🌠' }, { name: 'Full rainbow cosmic', icon: '🌈' },
];

const BRAINIAC_EFFECTS = [
  'Fire embers', 'Magma sparks', 'Flowing water rings', 'Ocean currents', 'Floating leaves',
  'Blooming flowers', 'Vines', 'Lightning bolts', 'Electrical arcs', 'Snowflakes', 'Ice crystals',
  'Wind spirals', 'Floating rocks', 'Earth crystals', 'Holy feathers', 'Light halos', 'Dark shadows',
  'Psychic runes', 'Spirit wisps', 'Cosmic dust', 'Galaxy swirls', 'Nebula particles', 'Starfields',
  'Prismatic rainbows', 'Aurora waves', 'Constellation connections', 'Solar flares', 'Moonlight energy',
  'Time fragments', 'Reality distortions', 'Space tears', 'Chaos energy', 'Harmony waves',
  'Crystal shards', 'Infinity symbols',
];
