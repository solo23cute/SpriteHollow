/* The Sprite Puffle family: a growing lineup of breeds sharing one cloud-soft
   silhouette, from the common woodland companion to the divine Ancient Celestial.

   Each row owns a hidden puffle style, so the chart art gives it a matching
   headpiece and aura while the family keeps its own pastel palette. Species are
   registered like every other wave, which makes them hatchable, breedable,
   placeable and visible in the collection without a second creature system. */

const SPRITE_PUFFLE_FAMILY = [
  {
    key: 'sp_sprite', element: 'sp_sprite', name: 'Sprite Puffle', short: 'Sprite', icon: '☁️',
    tier: 'common', rarity: 'common', rarityLabel: 'Common', stars: 1,
    puffleElement: 'Wind', habitatLabel: 'Mosslight Hollow', habitats: ['grove', 'mycelium'],
    likes: 'Cloud Cupcake', price: 70, titan: 'Cloudsoft Sovereign',
    style: { primary: '#FFF3DC', secondary: '#CDEEDD', belly: '#FFFDF5', ear: '#E2F7EE', iris: '#5CBFA0', eyeShadow: '#2F6E5A', leaf: '#8FD8C0', leafGlow: '#D8FFF1', pads: '#F4C9D4' },
    personality: ['🌱 Friendly', '✨ Curious', '☁️ Gentle', '🎾 Playful'],
    lore: 'The original fluffy companion. Sprite Puffles drift through the mosslit hollows on paws that barely touch the ground, collecting warm little sparkles in their cream-white coats. They are the first Puffle most keepers meet, and the one that never quite stops following you home.',
    stats: { fluffiness: 72, cuddliness: 80, magic: 55, joy: 78, luck: 60 },
    gene: { name: 'Cloudsoft', icon: '☁️', desc: 'Joy fades 8% slower and gifts arrive 10% sooner.', effect: { joyMod: 0.92, giftSpeed: 1.1 } },
    traits: [
      { name: 'Cloud Nap', icon: '💤', level: 1, bond: 0 },
      { name: 'Soft Landing', icon: '🍃', level: 5, bond: 10 },
      { name: 'Pocket Fluff', icon: '🧶', level: 12, bond: 30 },
      { name: 'Lucky Companion', icon: '🍀', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Sky Hop', icon: '🌈', level: 30, bond: 0 },
      { name: 'Wish Cloud', icon: '✨', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_blossom', element: 'sp_blossom', name: 'Blossom Puffle', short: 'Blossom', icon: '🌸',
    tier: 'uncommon', rarity: 'uncommon', rarityLabel: 'Uncommon', stars: 2,
    puffleElement: 'Flower', habitatLabel: 'Petal Grove', habitats: ['grove', 'sugar'],
    likes: 'Honeycomb Cake', price: 90, titan: 'Blossomheart Guardian',
    style: { primary: '#FFC2DE', secondary: '#FFF0F6', belly: '#FFFFFF', ear: '#FFD8EA', iris: '#E86AA6', eyeShadow: '#8C2B5F', leaf: '#F78FBF', leafGlow: '#FFD0E8', pads: '#FFE1EC' },
    personality: ['🌺 Romantic', '🌿 Garden-hearted', '🐝 Collects flowers', '✨ Gentle'],
    lore: 'Blossom Puffles carry entire springs inside their fluff. Cherry petals catch in the curls behind their ears, and every step leaves a faint petal trail as though the grove is reluctant to see them go. They spend whole afternoons arranging flowers nobody asked them to arrange.',
    stats: { fluffiness: 84, cuddliness: 82, magic: 70, joy: 88, luck: 66 },
    gene: { name: 'Petalfall', icon: '🌸', desc: 'Pets build +20% bond and joy fades 10% slower.', effect: { petBond: 1.2, joyMod: 0.9 } },
    traits: [
      { name: 'Petal Trail', icon: '🌸', level: 1, bond: 0 },
      { name: 'Flower Ears', icon: '🌷', level: 5, bond: 10 },
      { name: 'Blossom Cache', icon: '🌼', level: 12, bond: 30 },
      { name: 'Spring Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Cherry Veil', icon: '🌸', level: 30, bond: 0 },
      { name: 'Garden Sovereign', icon: '🌺', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_frost', element: 'sp_frost', name: 'Frost Puffle', short: 'Frost', icon: '❄️',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Ice', habitatLabel: 'Frostmere', habitats: ['biome-ice', 'aurora'],
    likes: 'Warm Soup', price: 105, titan: 'Winterlight Sovereign',
    style: { primary: '#E8F8FF', secondary: '#FFFFFF', belly: '#FFFFFF', ear: '#D8F3FF', iris: '#5CC8F5', eyeShadow: '#2F6E9B', leaf: '#9FDDF5', leafGlow: '#E8FBFF', pads: '#F4D5E2' },
    personality: ['🌨️ Calm', '💤 Sleepy', '❄️ Patient', '🫧 Quiet'],
    lore: 'A snow cloud that learned to purr. Frost Puffles sleep in the coldest corner they can find and wake with tiny crystals caught in their fur tips. They leave snowflakes behind without meaning to, and seem faintly embarrassed when anyone points it out.',
    stats: { fluffiness: 90, cuddliness: 74, magic: 76, joy: 62, luck: 58 },
    gene: { name: 'Rimecoat', icon: '❄️', desc: 'Needs fade 12% slower and energy fades 10% slower.', effect: { needSlow: 0.88, energyDecay: 0.9 } },
    traits: [
      { name: 'Crystal Tips', icon: '❄️', level: 1, bond: 0 },
      { name: 'Snowprint', icon: '🐾', level: 5, bond: 10 },
      { name: 'Deep Nap', icon: '💤', level: 12, bond: 30 },
      { name: 'Winter Coat', icon: '🧊', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Frozen Halo', icon: '❄️', level: 30, bond: 0 },
      { name: 'Everwinter', icon: '🌨️', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_sunbeam', element: 'sp_sunbeam', name: 'Sunbeam Puffle', short: 'Sunbeam', icon: '☀️',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Sun', habitatLabel: 'Sunmeadow', habitats: ['savanna', 'aurora'],
    likes: 'Sun Nectar', price: 105, titan: 'Sunhalo Emperor',
    style: { primary: '#FFE9B8', secondary: '#FFF6D8', belly: '#FFFDF0', ear: '#FFDFA0', iris: '#E89A18', eyeShadow: '#8A5A00', leaf: '#FFC44D', leafGlow: '#FFF0B8', pads: '#FFD9B8' },
    personality: ['☀️ Cheerful', '⚡ Energetic', '🌻 Warm', '✨ Hopeful'],
    lore: 'Sunbeam Puffles are a pocket sunrise with a tail. Their cream coats warm up in direct light until the fur glows softly, and the tip of the tail throws tiny golden sparks when they run. They greet every morning as though it were a personal achievement.',
    stats: { fluffiness: 80, cuddliness: 78, magic: 72, joy: 96, luck: 70 },
    gene: { name: 'Daybreak', icon: '🌞', desc: 'Day games pay +5 coins and XP gains +8%.', effect: { dayCoins: 5, xp: 1.08 } },
    traits: [
      { name: 'Sunlit Fur', icon: '☀️', level: 1, bond: 0 },
      { name: 'Morning Spark', icon: '✨', level: 5, bond: 10 },
      { name: 'Warm Paws', icon: '🌻', level: 12, bond: 30 },
      { name: 'Golden Tail', icon: '🌟', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Noon Halo', icon: '☀️', level: 30, bond: 0 },
      { name: 'Little Sun', icon: '🌞', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_moonmist', element: 'sp_moonmist', name: 'Moonmist Puffle', short: 'Moonmist', icon: '🌙',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Moon', habitatLabel: 'Moonmist Grove', habitats: ['night', 'dream'],
    likes: 'Moon Berry', price: 130, titan: 'Crescent Sovereign',
    style: { primary: '#E6E4F5', secondary: '#C9B8F0', belly: '#F8F6FF', ear: '#D8CDF5', iris: '#9B7BE0', eyeShadow: '#5A3F8C', leaf: '#B8A0E8', leafGlow: '#E8DEFF', pads: '#E8D8F8' },
    personality: ['🌙 Quiet', '🔮 Mysterious', '🌌 Dreamy', '🦉 Night owl'],
    lore: 'Moonmist Puffles only stir when the hollow turns blue. Their silver-white fur holds a lavender glow, and the fluff of their tail curls into a crescent even when they sleep. Floating motes follow them like very small, very sleepy moons.',
    stats: { fluffiness: 86, cuddliness: 70, magic: 92, joy: 68, luck: 76 },
    gene: { name: 'Moon Tide', icon: '🌙', desc: 'Night games pay +5 coins and energy fades 15% slower.', effect: { nightCoins: 5, energyDecay: 0.85 } },
    traits: [
      { name: 'Crescent Tail', icon: '🌙', level: 1, bond: 0 },
      { name: 'Moon Motes', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Eyes', icon: '🦉', level: 12, bond: 30 },
      { name: 'Lavender Glow', icon: '🔮', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Mist Walk', icon: '🌫️', level: 30, bond: 0 },
      { name: 'Eclipse Song', icon: '🌑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_forest', element: 'sp_forest', name: 'Forest Puffle', short: 'Forest', icon: '🌿',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Grass', habitatLabel: 'Mycelium Wilds', habitats: ['grove', 'mycelium'],
    likes: 'Moon Berry', price: 130, titan: 'Deeproot Colossus',
    style: { primary: '#CDE8C0', secondary: '#EAF7DF', belly: '#F7FFF1', ear: '#BCE0AC', iris: '#4C8A3F', eyeShadow: '#2F5C2A', leaf: '#7FB36A', leafGlow: '#C9F0B8', pads: '#D8C0A8' },
    personality: ['🛡️ Protective', '🌱 Patient', '🍄 Grounded', '🌳 Loyal'],
    lore: 'Forest Puffles are the quiet wardens of the undergrowth. Mushrooms nest in their mossy fluff, leaf-shaped tufts fan out along the tail, and woodland sparkles gather where they sit. They plant themselves beside anyone smaller and refuse to move until the danger passes.',
    stats: { fluffiness: 88, cuddliness: 76, magic: 74, joy: 72, luck: 82 },
    gene: { name: 'Wild Growth', icon: '🌿', desc: 'XP gains +8% and joy fades 8% slower.', effect: { xp: 1.08, joyMod: 0.92 } },
    traits: [
      { name: 'Mushroom Fluff', icon: '🍄', level: 1, bond: 0 },
      { name: 'Leaf Tufts', icon: '🍃', level: 5, bond: 10 },
      { name: 'Rooted', icon: '🌳', level: 12, bond: 30 },
      { name: 'Grove Warden', icon: '🛡️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Mycelium Path', icon: '🍄', level: 30, bond: 0 },
      { name: 'Worldroot', icon: '🌳', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_bubble', element: 'sp_bubble', name: 'Bubble Puffle', short: 'Bubble', icon: '🫧',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Water', habitatLabel: 'Tideglass Pool', habitats: ['tide', 'crystal'],
    likes: 'Coconut Water', price: 130, titan: 'Tidelight Sovereign',
    style: { primary: '#BDEFFF', secondary: '#E8FBFF', belly: '#F4FDFF', ear: '#CFF2FF', iris: '#3FAED0', eyeShadow: '#2F7A96', leaf: '#8CDFF5', leafGlow: '#D8F8FF', pads: '#D8F0F8' },
    personality: ['🫧 Playful', '💦 Mischievous', '🌊 Curious', '🐚 Gentle'],
    lore: 'Bubble Puffles are a splash that decided to stay. Their aqua fur has soft, semi-transparent edges, and a thin trail of bubbles follows them across the hollow. They think puddles are for jumping in and have never once been wrong about this.',
    stats: { fluffiness: 82, cuddliness: 80, magic: 78, joy: 90, luck: 72 },
    gene: { name: 'Riptide', icon: '🌊', desc: 'Games pay +3 coins and needs fade 8% slower.', effect: { gameCoins: 3, needSlow: 0.92 } },
    traits: [
      { name: 'Bubble Trail', icon: '🫧', level: 1, bond: 0 },
      { name: 'Splash Step', icon: '💦', level: 5, bond: 10 },
      { name: 'Tide Edges', icon: '🌊', level: 12, bond: 30 },
      { name: 'Pearl Coat', icon: '🐚', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Pool Portal', icon: '🌀', level: 30, bond: 0 },
      { name: 'Tideheart', icon: '💙', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_storm', element: 'sp_storm', name: 'Storm Puffle', short: 'Storm', icon: '⚡',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Storm', habitatLabel: 'Thunderpeak', habitats: ['aurora', 'ember'],
    likes: 'Star Pop', price: 175, titan: 'Tempest Crown Warden',
    style: { primary: '#6B7182', secondary: '#9AA3B8', belly: '#C8D0E0', ear: '#828BA0', iris: '#4FC8FF', eyeShadow: '#2E3442', leaf: '#5C6B85', leafGlow: '#8FE8FF', pads: '#B8C0D0' },
    personality: ['⚡ Hyperactive', '🌩️ Bold', '💥 Loud', '🖤 Loyal'],
    lore: 'Storm Puffles arrive with a crackle and leave with the curtains smoking slightly. Their dark cloud fur is stitched with electric blue, the tail forks like a lightning strike, and tiny sparks jump between the curls when they get excited. They are always excited.',
    stats: { fluffiness: 78, cuddliness: 64, magic: 90, joy: 94, luck: 68 },
    gene: { name: 'Stormhead', icon: '⛈️', desc: 'Night games pay +4 coins and joy fades 10% slower.', effect: { nightCoins: 4, joyMod: 0.9 } },
    traits: [
      { name: 'Spark Curls', icon: '⚡', level: 1, bond: 0 },
      { name: 'Forked Tail', icon: '🌩️', level: 5, bond: 10 },
      { name: 'Static Purr', icon: '🔊', level: 12, bond: 30 },
      { name: 'Storm Charge', icon: '💥', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Thunder Step', icon: '🌩️', level: 30, bond: 0 },
      { name: 'Tempest Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_dream', element: 'sp_dream', name: 'Dream Puffle', short: 'Dream', icon: '✨',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Dream', habitatLabel: 'Slumberland', habitats: ['dream', 'night'],
    likes: 'Moon Berry', price: 175, titan: 'Slumberland Warden',
    style: { primary: '#E8D6FF', secondary: '#C9B8F0', belly: '#FFF0FF', ear: '#DCC8FF', iris: '#D8A8FF', eyeShadow: '#5A3E8C', leaf: '#B8A0E8', leafGlow: '#FFD8FF', pads: '#FFD6F0' },
    personality: ['🌙 Dreamy', '🌿 Gentle', '✨ Curious', '💎 Collector'],
    lore: 'Dream Puffles drift through moonlit forests gathering forgotten wishes into their fur. Tiny stars hide between the tufts, and their nebula-soft tails leave a faint constellation trail when they float. They are excellent listeners and terrible secret-keepers.',
    stats: { fluffiness: 98, cuddliness: 93, magic: 88, joy: 96, luck: 91 },
    gene: { name: 'Sweet Dreams', icon: '💤', desc: 'Energy fades 25% slower and bond grows 10% faster.', effect: { energyDecay: 0.75, bond: 1.1 } },
    traits: [
      { name: 'Star Fur', icon: '⭐', level: 1, bond: 0 },
      { name: 'Soft Landing', icon: '☁️', level: 5, bond: 10 },
      { name: 'Lucky Companion', icon: '🍀', level: 12, bond: 30 },
      { name: 'Floating Floof', icon: '🎈', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Celestial Aura', icon: '🌌', level: 30, bond: 0 },
      { name: 'Wish Weaver', icon: '🪄', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_rainbow', element: 'sp_rainbow', name: 'Rainbow Puffle', short: 'Rainbow', icon: '🌈',
    tier: 'mythic', rarity: 'mythic', rarityLabel: 'Mythic', stars: 6,
    puffleElement: 'Rainbow', habitatLabel: 'Prism Sky', habitats: ['starlit', 'aurora'],
    likes: 'Cloud Feast', price: 215, titan: 'Prismheart Sovereign',
    style: { primary: '#FFF7FF', secondary: '#FFD1F0', belly: '#FFFFFF', ear: '#E8D8FF', iris: '#8CFFF2', eyeShadow: '#6B4A8C', leaf: '#B18CFF', leafGlow: '#FFD1F0', pads: '#FFE0FF', gold: '#FFF2B8' },
    personality: ['🌈 Lucky', '🎨 Expressive', '✨ Radiant', '🦋 Social'],
    lore: 'A white cloud wearing every colour at once. Rainbow Puffle fur shifts through soft pastel bands as it moves, the tail changes hue with the light, and prism sparkles scatter whenever it shakes itself dry. Other sprites gravitate toward it and cannot quite explain why.',
    stats: { fluffiness: 94, cuddliness: 88, magic: 96, joy: 92, luck: 99 },
    gene: { name: 'Spectrum', icon: '🌈', desc: 'Games pay +5 coins and gifts arrive 15% sooner.', effect: { gameCoins: 5, giftSpeed: 1.15 } },
    traits: [
      { name: 'Prism Sparkle', icon: '💎', level: 1, bond: 0 },
      { name: 'Colour Shift', icon: '🎨', level: 5, bond: 10 },
      { name: 'Luck Aura', icon: '🍀', level: 12, bond: 30 },
      { name: 'Spectrum Tail', icon: '🌈', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Aurora Veil', icon: '🌌', level: 30, bond: 0 },
      { name: 'Infinite Prism', icon: '💠', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_ancient', element: 'sp_ancient', name: 'Ancient Celestial Puffle', short: 'Ancient Celestial', icon: '⭐',
    tier: 'secret', rarity: 'divine', rarityLabel: 'Divine', stars: 10,
    puffleElement: 'Light', habitatLabel: 'Celestial Reach', habitats: ['starlit', 'night'],
    likes: 'Lava Cookie', price: 300, titan: 'Dawnsong Archon',
    style: { primary: '#FFE9A8', secondary: '#FFF6D8', belly: '#FFFDF0', ear: '#FFE2A8', iris: '#FFD166', eyeShadow: '#8A6A1E', leaf: '#FFC94D', leafGlow: '#FFF2B8', pads: '#FFE8C9', gold: '#FFF2B8' },
    personality: ['🌌 Cosmic', '👑 Serene', '🛡️ Protective', '✨ Divine'],
    lore: 'The oldest Puffle in the hollow, and the largest. Ancient Celestials carry a galaxy in their golden coats, a halo of floating constellations above their heads, and a cosmic tail that sweeps wider than their body. Whole nests grow calmer when one drifts overhead.',
    stats: { fluffiness: 100, cuddliness: 96, magic: 100, joy: 99, luck: 100 },
    gene: { name: 'Worldsong', icon: '⭐', desc: 'Games pay +6 coins and XP gains +15%.', effect: { gameCoins: 6, xp: 1.15 } },
    traits: [
      { name: 'Star Coat', icon: '⭐', level: 1, bond: 0 },
      { name: 'Constellation Halo', icon: '🌌', level: 5, bond: 10 },
      { name: 'Cosmic Tail', icon: '✨', level: 12, bond: 30 },
      { name: 'Ancient Calm', icon: '🕊️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Galaxy Step', icon: '🌠', level: 30, bond: 0 },
      { name: 'Divine Dawn', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
  "key": "sp_admin",
  "element": "sp_admin",
  "name": "Admin Puffle",
  "short": "Admin",
  "icon": "🛠️",
  "tier": "epic",
  "rarity": "epic",
  "rarityLabel": "Epic",
  "stars": 4,
  "color": "#9A5CFF",
  "puffleElement": "Admin",
  "habitatLabel": "Console Grove",
  "habitats": [
    "cybergrid",
    "starlit"
  ],
  "likes": "Lava Cookie",
  "price": 210,
  "titan": "Console Sovereign",
  "style": {
    "primary": "#D9C2FF",
    "secondary": "#B8E8FF",
    "belly": "#FFFFFF",
    "ear": "#E6D9FF",
    "iris": "#5AD6FF",
    "eyeShadow": "#2F2A6E",
    "leaf": "#8BE9FF",
    "leafGlow": "#E6FBFF",
    "pads": "#F4C9D4"
  },
  "personality": [
    "🛠️ Watchful",
    "🔐 Careful",
    "📋 Precise",
    "🌙 Night-shift"
  ],
  "lore": "Admin Puffles keep the console warm. They sit on the edge of the save file with a tiny clipboard, watching for anything unhandled, and they will absolutely roll back a bad afternoon if you ask nicely.",
  "stats": {
    "fluffiness": 78,
    "cuddliness": 70,
    "magic": 88,
    "joy": 74,
    "luck": 82
  },
  "gene": {
    "name": "Firewall Fluff",
    "icon": "🛡️",
    "desc": "Needs fade 15% slower and gifts arrive 15% sooner.",
    "effect": {
      "needSlow": 0.85,
      "giftSpeed": 1.15
    }
  },
  "traits": [
    {
      "name": "Console Nap",
      "icon": "💤",
      "level": 1,
      "bond": 0
    },
    {
      "name": "Patch Paw",
      "icon": "🩹",
      "level": 5,
      "bond": 10
    },
    {
      "name": "Root Access",
      "icon": "🔑",
      "level": 12,
      "bond": 30
    },
    {
      "name": "Uptime",
      "icon": "🟢",
      "level": 20,
      "bond": 60
    }
  ],
  "locked": [
    {
      "name": "Rollback",
      "icon": "⏪",
      "level": 30,
      "bond": 0
    },
    {
      "name": "Deploy Night",
      "icon": "🚀",
      "level": 45,
      "bond": 90
    }
  ]
},
  {
  "key": "sp_festival",
  "element": "sp_festival",
  "name": "Festival Puffle",
  "short": "Festival",
  "icon": "🎪",
  "tier": "rare",
  "rarity": "rare",
  "rarityLabel": "Rare",
  "stars": 3,
  "color": "#3E89FF",
  "puffleElement": "Festival",
  "habitatLabel": "Lantern Parade",
  "habitats": [
    "sakura",
    "starlit"
  ],
  "likes": "Cotton Candy",
  "price": 150,
  "titan": "Parade Sovereign",
  "style": {
    "primary": "#FFD3E8",
    "secondary": "#FFE9B8",
    "belly": "#FFFFFF",
    "ear": "#FFE0F0",
    "iris": "#FF8FC8",
    "eyeShadow": "#8C2B5F",
    "leaf": "#FFD166",
    "leafGlow": "#FFF4C4",
    "pads": "#FFE1EC"
  },
  "personality": [
    "🎪 Festive",
    "🏮 Glowing",
    "🎆 Loud",
    "💫 Delighted"
  ],
  "lore": "Festival Puffles arrive with the lantern parade and refuse to leave until the last sparkler is out. Their fluff holds confetti for weeks, and shaking one is considered a celebration.",
  "stats": {
    "fluffiness": 86,
    "cuddliness": 84,
    "magic": 68,
    "joy": 94,
    "luck": 72
  },
  "gene": {
    "name": "Parade Glow",
    "icon": "🏮",
    "desc": "Joy fades 20% slower and coins +10%.",
    "effect": {
      "joyDecay": 0.8,
      "coins": 1.1
    }
  },
  "traits": [
    {
      "name": "Confetti Coat",
      "icon": "🎊",
      "level": 1,
      "bond": 0
    },
    {
      "name": "Lantern Ear",
      "icon": "🏮",
      "level": 5,
      "bond": 10
    },
    {
      "name": "Parade Step",
      "icon": "🥁",
      "level": 12,
      "bond": 30
    },
    {
      "name": "Closing Night",
      "icon": "🎆",
      "level": 20,
      "bond": 60
    }
  ],
  "locked": [
    {
      "name": "Grand Finale",
      "icon": "✨",
      "level": 30,
      "bond": 0
    },
    {
      "name": "Carnival Heart",
      "icon": "💖",
      "level": 45,
      "bond": 90
    }
  ]
},
  {
  "key": "sp_retro",
  "element": "sp_retro",
  "name": "Retro Puffle",
  "short": "Retro",
  "icon": "👾",
  "tier": "epic",
  "rarity": "epic",
  "rarityLabel": "Epic",
  "stars": 4,
  "color": "#9A5CFF",
  "puffleElement": "Retro",
  "habitatLabel": "Arcade Corner",
  "habitats": [
    "neon",
    "dream"
  ],
  "likes": "Star Pop",
  "price": 195,
  "titan": "High Score Sovereign",
  "style": {
    "primary": "#8FE3FF",
    "secondary": "#FFB3D1",
    "belly": "#FFFDF5",
    "ear": "#B8F0FF",
    "iris": "#FF7AC8",
    "eyeShadow": "#2A1A5A",
    "leaf": "#B69CFF",
    "leafGlow": "#F0E9FF",
    "pads": "#FFD1E8"
  },
  "personality": [
    "👾 Arcade-raised",
    "🕹️ Competitive",
    "📼 Nostalgic",
    "🔊 Loud"
  ],
  "lore": "Retro Puffles smell faintly of arcade carpet and warm electronics. They queue up for a turn they will not get, cheer at screens nobody else can see, and keep a high-score list in their fluff.",
  "stats": {
    "fluffiness": 74,
    "cuddliness": 72,
    "magic": 76,
    "joy": 90,
    "luck": 78
  },
  "gene": {
    "name": "High Score",
    "icon": "🕹️",
    "desc": "Games pay +6 coins and night games +3.",
    "effect": {
      "gameCoins": 6,
      "nightCoins": 3
    }
  },
  "traits": [
    {
      "name": "Pixel Tuft",
      "icon": "👾",
      "level": 1,
      "bond": 0
    },
    {
      "name": "Coin Op",
      "icon": "🪙",
      "level": 5,
      "bond": 10
    },
    {
      "name": "Combo Fluff",
      "icon": "✨",
      "level": 12,
      "bond": 30
    },
    {
      "name": "Extra Life",
      "icon": "💚",
      "level": 20,
      "bond": 60
    }
  ],
  "locked": [
    {
      "name": "Perfect Run",
      "icon": "🏆",
      "level": 30,
      "bond": 0
    },
    {
      "name": "Arcade Legend",
      "icon": "👑",
      "level": 45,
      "bond": 90
    }
  ]
},
  {
  "key": "sp_meme",
  "element": "sp_meme",
  "name": "Meme Puffle",
  "short": "Meme",
  "icon": "🌐",
  "tier": "legendary",
  "rarity": "legendary",
  "rarityLabel": "Legendary",
  "stars": 5,
  "color": "#FFB62E",
  "puffleElement": "Meme",
  "habitatLabel": "Meme Core",
  "habitats": [
    "memecore",
    "neon"
  ],
  "likes": "Berry Fizz",
  "price": 260,
  "titan": "Viral Sovereign",
  "style": {
    "primary": "#FFE0B8",
    "secondary": "#C9F2FF",
    "belly": "#FFFFFF",
    "ear": "#FFEED6",
    "iris": "#5AD6FF",
    "eyeShadow": "#5A3A12",
    "leaf": "#FFD166",
    "leafGlow": "#FFF7D6",
    "pads": "#FFD1E8"
  },
  "personality": [
    "🌐 Online",
    "😹 Reactive",
    "📈 Trending",
    "🎭 Dramatic"
  ],
  "lore": "Meme Puffles speak in captions. They arrive already aware of the joke, laugh a half-second before the punchline, and are deeply offended when nobody reposts them.",
  "stats": {
    "fluffiness": 80,
    "cuddliness": 78,
    "magic": 84,
    "joy": 96,
    "luck": 88
  },
  "gene": {
    "name": "Trending",
    "icon": "📈",
    "desc": "XP +18% and chats pay +4 coins.",
    "effect": {
      "xp": 1.18,
      "chatCoins": 4
    }
  },
  "traits": [
    {
      "name": "Caption Fluff",
      "icon": "💬",
      "level": 1,
      "bond": 0
    },
    {
      "name": "Reaction Paw",
      "icon": "😹",
      "level": 5,
      "bond": 10
    },
    {
      "name": "Viral Tuft",
      "icon": "📈",
      "level": 12,
      "bond": 30
    },
    {
      "name": "Repost",
      "icon": "🔁",
      "level": 20,
      "bond": 60
    }
  ],
  "locked": [
    {
      "name": "Main Character",
      "icon": "✨",
      "level": 30,
      "bond": 0
    },
    {
      "name": "Timeline Sovereign",
      "icon": "👑",
      "level": 45,
      "bond": 90
    }
  ]
},
  {
  "key": "sp_showcase",
  "element": "sp_showcase",
  "name": "Showcase Puffle",
  "short": "Showcase",
  "icon": "🕹️",
  "tier": "legendary",
  "rarity": "legendary",
  "rarityLabel": "Legendary",
  "stars": 5,
  "color": "#FFB62E",
  "puffleElement": "Showcase",
  "habitatLabel": "Studio Shelf",
  "habitats": [
    "memecore",
    "skyisles"
  ],
  "likes": "Honeycomb Cake",
  "price": 255,
  "titan": "Season Sovereign",
  "style": {
    "primary": "#FFC9A8",
    "secondary": "#C9E8FF",
    "belly": "#FFFFFF",
    "ear": "#FFE0CC",
    "iris": "#7EE787",
    "eyeShadow": "#3A2A10",
    "leaf": "#FFD166",
    "leafGlow": "#FFF4C4",
    "pads": "#FFD1E8"
  },
  "personality": [
    "🕹️ Media-raised",
    "📺 Dramatic",
    "🐾 Pet-hearted",
    "⭐ Ambitious"
  ],
  "lore": "Showcase Puffles grew up between channels. They know the theme song to everything, treat every hallway as a set, and will absolutely hold for applause that is not coming.",
  "stats": {
    "fluffiness": 82,
    "cuddliness": 80,
    "magic": 80,
    "joy": 92,
    "luck": 84
  },
  "gene": {
    "name": "Prime Time",
    "icon": "📺",
    "desc": "+20% XP and gifts arrive 20% sooner.",
    "effect": {
      "xp": 1.2,
      "giftSpeed": 1.2
    }
  },
  "traits": [
    {
      "name": "Theme Song",
      "icon": "🎵",
      "level": 1,
      "bond": 0
    },
    {
      "name": "Studio Light",
      "icon": "💡",
      "level": 5,
      "bond": 10
    },
    {
      "name": "Canned Laugh",
      "icon": "😄",
      "level": 12,
      "bond": 30
    },
    {
      "name": "Season Finale",
      "icon": "🎬",
      "level": 20,
      "bond": 60
    }
  ],
  "locked": [
    {
      "name": "Prime Time",
      "icon": "⭐",
      "level": 30,
      "bond": 0
    },
    {
      "name": "Network Sovereign",
      "icon": "👑",
      "level": 45,
      "bond": 90
    }
  ]
},
  {
    key: 'sp_minimiku', element: 'sp_minimiku', name: 'Mini Miku', short: 'Mini Miku', icon: '🎵',
    tier: 'mythic', rarity: 'mythic', rarityLabel: 'Mythic', stars: 6,
    puffleElement: 'Music', habitatLabel: 'Encore Meadow', habitats: ['sugar', 'aurora'],
    likes: 'Star Pop', price: 145, titan: 'Twin-Tail Encore',
    style: { primary: '#5CE1E6', secondary: '#B8FAFF', belly: '#EFFFFF', ear: '#7DEBEF', iris: '#FF5FA2', eyeShadow: '#0E6B72', leaf: '#FF71CE', leafGlow: '#FFB8E6', pads: '#FFD1E8' },
    personality: ['🎤 Stage-ready', '💙 Loyal', '✨ Bright', '🎧 Musical'],
    lore: 'A tiny idol Puffle with twin teal tails, a glowing headset, and a song for every room. Mini Miku practices choreography on the way to breakfast and insists every puddle is a stage. When the Hollow gets quiet, a soft synth melody usually means she has found an audience of one.',
    stats: { fluffiness: 82, cuddliness: 86, magic: 78, joy: 96, luck: 84 },
    gene: { name: 'Encore', icon: '🎵', desc: 'Games pay +3 coins and chats pay +2.', effect: { gameCoins: 3, chatCoins: 2 } },
    traits: [
      { name: 'Stage Light', icon: '🎤', level: 1, bond: 0 },
      { name: 'Harmony', icon: '🎶', level: 5, bond: 10 },
      { name: 'Fan Chant', icon: '📣', level: 12, bond: 30 },
      { name: 'Encore Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Twin-Tail Spin', icon: '🌀', level: 30, bond: 0 },
      { name: 'Hollow Diva', icon: '✨', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_squiplash', element: 'sp_squiplash', name: 'Squiplash', short: 'Squiplash', icon: '🦑',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Water', habitatLabel: 'Inkwell Cove', habitats: ['tide', 'crystal'],
    likes: 'Coconut Water', price: 135, titan: 'Inkwell Sovereign',
    style: { primary: '#8B5CF6', secondary: '#C4B5FD', belly: '#F0E9FF', ear: '#A78BFA', iris: '#2DD4BF', eyeShadow: '#3B1D6E', leaf: '#22D3EE', leafGlow: '#A5F3FC', pads: '#FBCFE8' },
    personality: ['🦑 Curious', '🌊 Dramatic', '💜 Affectionate', '🎨 Messy'],
    lore: 'Squiplash is a soft violet puffle with curling tentacle tufts and a talent for disappearing in a puff of ink. The ink is harmless, faintly sparkly, and almost impossible to get out of a white blanket. Squiplash thinks this is the funniest thing that has ever happened.',
    stats: { fluffiness: 74, cuddliness: 80, magic: 84, joy: 82, luck: 76 },
    gene: { name: 'Ink Trail', icon: '🖋️', desc: 'Night games pay +4 coins and clean fades 15% slower.', effect: { nightCoins: 4, cleanDecay: 0.85 } },
    traits: [
      { name: 'Ink Puff', icon: '🖋️', level: 1, bond: 0 },
      { name: 'Tentacle Curl', icon: '🦑', level: 5, bond: 10 },
      { name: 'Deep Current', icon: '🌊', level: 12, bond: 30 },
      { name: 'Inkwell Heart', icon: '💜', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Cloud of Ink', icon: '🌫️', level: 30, bond: 0 },
      { name: 'Kraken Curl', icon: '🌀', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_siroscar', element: 'sp_siroscar', name: 'Sir Oscar the Second', short: 'Sir Oscar', icon: '🎩',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Water', habitatLabel: 'Coral Court', habitats: ['tide', 'crystal'],
    likes: 'Honeycomb Cake', price: 180, titan: 'Coral Crown Knight',
    style: { primary: '#F4C95D', secondary: '#FFF1C1', belly: '#FFF9E5', ear: '#FFE08A', iris: '#3B82F6', eyeShadow: '#6B4A00', leaf: '#F59E0B', leafGlow: '#FFE8A3', pads: '#FFD1A8' },
    personality: ['🎩 Courtly', '🛡️ Brave', '🐟 Dignified', '🍰 Snack-minded'],
    lore: 'Sir Oscar the Second is a round, gold-sheened puffle who wears his title with enormous seriousness and a tiny monocle. He patrols the shallows, settles disputes over the best sunning rock, and has never once turned down a slice of cake. His cape is mostly for show. Mostly.',
    stats: { fluffiness: 88, cuddliness: 84, magic: 76, joy: 88, luck: 90 },
    gene: { name: 'Noble Bearing', icon: '🎩', desc: 'Gifts arrive 20% sooner and bond grows 15% faster.', effect: { giftSpeed: 1.2, bond: 1.15 } },
    traits: [
      { name: 'Monocle Shine', icon: '🔍', level: 1, bond: 0 },
      { name: 'Courtly Bow', icon: '🎩', level: 5, bond: 10 },
      { name: 'Coral Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Royal Snack', icon: '🍰', level: 20, bond: 60 },
    ],
    locked: [
      { name: "Knight's Charge", icon: '⚔️', level: 30, bond: 0 },
      { name: 'Coral Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_zee', element: 'sp_zee', name: 'Zee (Zero Point Sprite)', short: 'Zee', icon: '🌌',
    tier: 'mythic', rarity: 'mythic', rarityLabel: 'Mythic', stars: 6,
    puffleElement: 'Void', habitatLabel: 'Zero Reach', habitats: ['starlit', 'night'],
    likes: 'Star Pop', price: 225, titan: 'Zero Point Zenith',
    style: { primary: '#4A7BFF', secondary: '#C2D6FF', belly: '#EAF2FF', ear: '#8FB0FF', iris: '#7AFFD8', eyeShadow: '#0A1A5C', leaf: '#7A5CFF', leafGlow: '#C2B8FF', pads: '#B8C7FF' },
    personality: ['🌌 Cosmic', '🌀 Strange', '💙 Calm', '✨ Curious'],
    lore: 'Zee is a splinter of the Zero Point that learned to purr. Their fur holds a slow blue orbit, and the air around them hums like a held breath. Zee does not remember where they came from, but they are very interested in where everyone else is going.',
    stats: { fluffiness: 80, cuddliness: 78, magic: 100, joy: 84, luck: 92 },
    gene: { name: 'Zero Drift', icon: '🌌', desc: 'Night games pay +6 coins and XP gains +12%.', effect: { nightCoins: 6, xp: 1.12 } },
    traits: [
      { name: 'Blue Orbit', icon: '🌀', level: 1, bond: 0 },
      { name: 'Void Hum', icon: '🌌', level: 5, bond: 10 },
      { name: 'Zero Step', icon: '✨', level: 12, bond: 30 },
      { name: 'Event Horizon', icon: '🕳️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Point of No Return', icon: '🌠', level: 30, bond: 0 },
      { name: 'Zero Point Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_liluzi', element: 'sp_liluzi', name: "Lil' Uzi Vert Jr.", short: "Lil' Uzi", icon: '🎤',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Music', habitatLabel: 'Neon Verse', habitats: ['sugar', 'neon'],
    likes: 'Star Pop', price: 140, titan: 'Neon Verse Sovereign',
    style: { primary: '#B388FF', secondary: '#FFD1F0', belly: '#FFF0FF', ear: '#D1B3FF', iris: '#FFD166', eyeShadow: '#3A1B6B', leaf: '#FF71CE', leafGlow: '#FFB8E6', pads: '#FFD9E8' },
    personality: ['🎤 Confident', '💎 Flashy', '🎶 Rhythmic', '🌙 Up late'],
    lore: 'A pocket-sized rapper puffle with a diamond chain, a notebook full of bars, and absolutely no indoor voice. Lil\' Uzi Vert Jr. treats every hallway as a runway and every nap as an interlude. The chain is costume jewelry. The confidence is real.',
    stats: { fluffiness: 76, cuddliness: 74, magic: 70, joy: 94, luck: 80 },
    gene: { name: 'Neon Verse', icon: '🎤', desc: 'Games pay +4 coins and chats pay +2.', effect: { gameCoins: 4, chatCoins: 2 } },
    traits: [
      { name: 'Diamond Chain', icon: '💎', level: 1, bond: 0 },
      { name: 'Freestyle', icon: '🎤', level: 5, bond: 10 },
      { name: 'Neon Hook', icon: '🎶', level: 12, bond: 30 },
      { name: 'Verse Drop', icon: '🎧', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Encore Verse', icon: '📣', level: 30, bond: 0 },
      { name: 'Neon Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  /* ---- Fortnite Chapter 7 Season 5: Treasure Hunters ----
     The current season's collectible Sprites, each hatched as a Sprite Puffle.
     The palette is the sprite's own in-game colourway (the base species it
     inherits from in data-base.js), and the rarity is the sprite's Fortnite
     rarity.

     The gene follows that sprite instead of copying it. Each of the twelve
     names the sprite it follows in `geneOf`; the puffle keeps its own power
     name and its own softer numbers, so the two read as siblings rather than
     one replacing the other. The registration below copies the pointer onto
     GENE_POWERS, and the Treasure Hunters audit pins every pairing: a pointer
     that stops resolving, or a power that quietly becomes a copy of its sprite,
     fails the gate. */
  {
    key: 'sp_halfpeeld', element: 'sp_halfpeeld', name: "Halfpeel'd", short: "Halfpeel'd", icon: '🍌',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Light', habitatLabel: 'Peelback Grove', habitats: ['grove', 'sugar'],
    likes: 'Sun Nectar', favoriteToy: 'Twig Boomerang', favoriteGame: 'Leaf Drift', price: 120, titan: 'Whole Bunch Sovereign',
    style: { primary: '#FFE066', secondary: '#FFF8C2', belly: '#FFFDF0', ear: '#FFEC9E', iris: '#8A5A2B', eyeShadow: '#A86A00', leaf: '#D9A227', leafGlow: '#FFF3BF', pads: '#FFE7B8' },
    personality: ['🍌 Sunny', '👀 Watchful', '🐒 Dangly', '🍃 Crumpled'],
    lore: "Halfpeel'd is a banana-yellow puffle forever one layer away from a full peel, with a curl of skin hanging over one eye like a monocle. It watches every scuffle in the Hollow from a sunny branch, sticks a little arrow on the spot, and eats the evidence afterwards.",
    stats: { fluffiness: 70, cuddliness: 76, magic: 66, joy: 88, luck: 72 },
    geneOf: 'halfpeeld',
    gene: { name: 'Peel Sight', icon: '🍌', desc: 'XP gains +8% and games pay +2 coins.', effect: { xp: 1.08, gameCoins: 2 } },
    traits: [
      { name: 'Peel Flip', icon: '🍌', level: 1, bond: 0 },
      { name: 'Spot Marker', icon: '📍', level: 5, bond: 10 },
      { name: 'Slip Step', icon: '👟', level: 12, bond: 30 },
      { name: 'Ripe Radar', icon: '📡', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Peel Party', icon: '🎉', level: 30, bond: 0 },
      { name: 'Whole Bunch Halo', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_repete', element: 'sp_repete', name: 'Re-Pete', short: 'Re-Pete', icon: '🔁',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Electric', habitatLabel: 'Reload Range', habitats: ['ember', 'savanna'],
    likes: 'Crunch Crisps', favoriteToy: 'Pebble Puzzle', favoriteGame: 'Pebble Stack', price: 110, titan: 'Echo Chamber Sovereign',
    style: { primary: '#C9C3B6', secondary: '#F6F2E9', belly: '#FFFDF8', ear: '#DCD6C9', iris: '#8BE9FF', eyeShadow: '#5A544A', leaf: '#A8A093', leafGlow: '#F1EDE3', pads: '#E8DCCB' },
    personality: ['🔁 Repetitive', '⚙️ Methodical', '😐 Unbothered', '💬 Chatty'],
    lore: 'Re-Pete says everything twice and considers this a feature. Its plain grey coat hides a clockwork tidiness: it reloads a snack bag, a story, or a whole conversation with the same calm click, and the second run is always a little faster than the first.',
    stats: { fluffiness: 68, cuddliness: 74, magic: 62, joy: 78, luck: 70 },
    geneOf: 'repete',
    gene: { name: 'Quick Reload', icon: '🔁', desc: 'Games pay +3 coins and chats pay +1.', effect: { gameCoins: 3, chatCoins: 1 } },
    traits: [
      { name: 'Fast Hands', icon: '🤲', level: 1, bond: 0 },
      { name: 'Ammo Refund', icon: '🔋', level: 5, bond: 10 },
      { name: 'Second Helping', icon: '🍽️', level: 12, bond: 30 },
      { name: 'Again Please', icon: '🔁', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Double Time', icon: '⏱️', level: 30, bond: 0 },
      { name: 'Echo Chamber', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_barryofish', element: 'sp_barryofish', name: "Barry O'Fish", short: 'Barry', icon: '🐟',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Water', habitatLabel: 'Tidepool Tavern', habitats: ['tide', 'crystal'],
    likes: 'River Fillet', favoriteToy: 'Pond Frisbee', favoriteGame: 'Puddle Hop', price: 115, titan: 'Spring Tide Sovereign',
    style: { primary: '#4FC3D9', secondary: '#D9FBFF', belly: '#F4FDFF', ear: '#8FDFEC', iris: '#155A6B', eyeShadow: '#0E4453', leaf: '#FFB86B', leafGlow: '#FFE0BF', pads: '#FFD2C2' },
    personality: ['🐟 Splashy', '🏊 Tireless', '💨 Quick', '😅 Damp'],
    lore: "Barry O'Fish is a damp little puffle with fin-shaped ears and a puddle that follows it around. It sprints through every shallow pool in the Hollow at full tilt, arrives soaked, and is genuinely surprised each time that this happens.",
    stats: { fluffiness: 66, cuddliness: 78, magic: 64, joy: 90, luck: 74 },
    geneOf: 'barryofish',
    gene: { name: 'Slap Current', icon: '🌊', desc: 'Needs fade 10% slower and games pay +2 coins.', effect: { needSlow: 0.9, gameCoins: 2 } },
    traits: [
      { name: 'Wet Sprint', icon: '🏃', level: 1, bond: 0 },
      { name: 'Fin Flick', icon: '🐟', level: 5, bond: 10 },
      { name: 'Slap Splash', icon: '💦', level: 12, bond: 30 },
      { name: 'Deep Breath', icon: '🫧', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Undertow', icon: '🌀', level: 30, bond: 0 },
      { name: 'Tidepool Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_wayfinder', element: 'sp_wayfinder', name: 'Wayfinder', short: 'Wayfinder', icon: '🧭',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Earth', habitatLabel: 'Compass Crossroads', habitats: ['grove', 'stoneheart'],
    likes: 'Moon Berry', favoriteToy: 'Wind Kite', favoriteGame: 'Cloud Gaze', price: 125, titan: 'Northstar Waykeeper',
    style: { primary: '#C9A26B', secondary: '#F2E0C2', belly: '#FFF8EC', ear: '#DEC49A', iris: '#38BDF8', eyeShadow: '#5C4225', leaf: '#8AAE6B', leafGlow: '#E8F5D5', pads: '#F0D6C2' },
    personality: ['🧭 Directional', '🗺️ Prepared', '🍀 Lucky', '🧠 Knows a shortcut'],
    lore: 'Wayfinder always knows which way is north, even indoors, even asleep. It keeps a chipped brass compass under one paw and a hoard of buried chests it fully intends to remember. It hums when it points the right way, which happens constantly and is very endearing.',
    stats: { fluffiness: 72, cuddliness: 80, magic: 70, joy: 84, luck: 88 },
    geneOf: 'wayfinder',
    gene: { name: 'True Bearing', icon: '🧭', desc: 'Gifts arrive 15% sooner and XP gains +6%.', effect: { giftSpeed: 1.15, xp: 1.06 } },
    traits: [
      { name: 'Compass Paw', icon: '🧭', level: 1, bond: 0 },
      { name: 'Buried Cache', icon: '🪙', level: 5, bond: 10 },
      { name: 'Shortcut Sense', icon: '🌿', level: 12, bond: 30 },
      { name: 'Pole Star', icon: '🌟', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Trailblaze', icon: '🥾', level: 30, bond: 0 },
      { name: 'Northstar Halo', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_chester', element: 'sp_chester', name: 'Chester', short: 'Chester', icon: '🧰',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Earth', habitatLabel: 'Lockbox Lodge', habitats: ['grove', 'dream'],
    likes: 'Cloud Feast', favoriteToy: 'Balloon Bud', favoriteGame: 'Hide-and-Puff', price: 145, titan: 'Grand Chester Hoard',
    style: { primary: '#F2D9A3', secondary: '#FFF6E0', belly: '#FFFCF2', ear: '#F7E6BE', iris: '#4FC3D9', eyeShadow: '#8A6A2B', leaf: '#C9A26B', leafGlow: '#FFEFC9', pads: '#F5D9C4' },
    personality: ['🧰 Stuffed', '🎁 Generous', '🪙 Hoardy', '🧸 Soft'],
    lore: 'Chester looks exactly like a treasure chest until it sneezes. Its fluffy body hides a hoard of buttons, ribbons and one very good pebble, and it hands out a small gift to anyone who has had a bad day. The lid is a hat. It is very proud of the hat.',
    stats: { fluffiness: 86, cuddliness: 88, magic: 72, joy: 82, luck: 86 },
    geneOf: 'chester',
    gene: { name: 'Loot Luck', icon: '🎁', desc: 'Games pay +3 coins and gifts arrive 10% sooner.', effect: { gameCoins: 3, giftSpeed: 1.1 } },
    traits: [
      { name: 'Chest Lid', icon: '🧰', level: 1, bond: 0 },
      { name: 'Button Hoard', icon: '🔘', level: 5, bond: 10 },
      { name: 'Soft Landing', icon: '🍃', level: 12, bond: 30 },
      { name: 'Surprise Gift', icon: '🎁', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Hoard Overflow', icon: '🪙', level: 30, bond: 0 },
      { name: 'Grand Hoard Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_exmarks', element: 'sp_exmarks', name: 'Exmarks', short: 'Exmarks', icon: '🗺️',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Light', habitatLabel: "Mapmakers' Rest", habitats: ['savanna', 'celestial'],
    likes: 'Crunch Crisps', favoriteToy: 'Pebble Puzzle', favoriteGame: 'Star Counting', price: 150, titan: 'Exmarks Atlas Crown',
    style: { primary: '#FFD166', secondary: '#FFF6CC', belly: '#FFFDF0', ear: '#FFE49B', iris: '#38BDF8', eyeShadow: '#8A5A00', leaf: '#E0A83C', leafGlow: '#FFF0BE', pads: '#FFE0BB' },
    personality: ['🗺️ Mappy', '✏️ Precise', '🔍 Nosy', '🌟 Lucky'],
    lore: 'Exmarks is a golden puffle covered in faint ink markings that rearrange themselves into maps of places it has not visited yet. It unfolds a paw-drawn map whenever anyone looks lost, and takes personal offence at an unmarked chest.',
    stats: { fluffiness: 74, cuddliness: 78, magic: 80, joy: 82, luck: 90 },
    geneOf: 'exmarks',
    gene: { name: 'Treasure Mark', icon: '🗺️', desc: 'XP gains +10% and night games pay +2 coins.', effect: { xp: 1.1, nightCoins: 2 } },
    traits: [
      { name: 'Ink Mark', icon: '🖋️', level: 1, bond: 0 },
      { name: 'Map Fold', icon: '🗺️', level: 5, bond: 10 },
      { name: 'Trail Read', icon: '👣', level: 12, bond: 30 },
      { name: 'Lucky X', icon: '❌', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Full Atlas', icon: '📜', level: 30, bond: 0 },
      { name: 'Atlas Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_kelper', element: 'sp_kelper', name: 'Kelper', short: 'Kelper', icon: '🌿',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Water', habitatLabel: 'Kelp Hollow', habitats: ['tide', 'reef'],
    likes: 'Coconut Water', favoriteToy: 'Moss Yo-yo', favoriteGame: 'Bubble Bounce', price: 140, titan: 'Kelpdeep Sovereign',
    style: { primary: '#7FA85A', secondary: '#E0F2C2', belly: '#F7FFEE', ear: '#A8C98A', iris: '#C9A26B', eyeShadow: '#3F5A1E', leaf: '#5C8A3A', leafGlow: '#D6F5AE', pads: '#E3F0C9' },
    personality: ['🌿 Rooted', '💧 Calm', '🫧 Bubbly', '🌱 Growing'],
    lore: 'Kelper is a kelp-coloured puffle that treats every still pool as a spa. It sinks in up to the ears, closes its eyes, and comes out a little greener every time. Water heals it faster than anything else in the Hollow, and it will not be rushed out of a good soak.',
    stats: { fluffiness: 82, cuddliness: 84, magic: 74, joy: 80, luck: 66 },
    geneOf: 'kelper',
    gene: { name: 'Tidal Mend', icon: '🌿', desc: 'Needs fade 12% slower and pets build +10% bond.', effect: { needSlow: 0.88, petBond: 1.1 } },
    traits: [
      { name: 'Kelp Wrap', icon: '🌿', level: 1, bond: 0 },
      { name: 'Still Pool', icon: '💧', level: 5, bond: 10 },
      { name: 'Green Return', icon: '🌱', level: 12, bond: 30 },
      { name: 'Deep Soak', icon: '🛁', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Tide Garden', icon: '🪸', level: 30, bond: 0 },
      { name: 'Kelpdeep Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_lilsquibbly', element: 'sp_lilsquibbly', name: "Lil' Squibbly", short: "Lil' Squibbly", icon: '🦑',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Water', habitatLabel: 'Squibble Shallows', habitats: ['tide', 'sugar'],
    likes: 'Sweet Heart', favoriteToy: 'Squish Ball', favoriteGame: 'Bubble Bounce', price: 155, titan: 'Squibbly Tide Sovereign',
    style: { primary: '#9AD8A0', secondary: '#E9FBEA', belly: '#F8FFF9', ear: '#B7E8BC', iris: '#7A5CFF', eyeShadow: '#3F5A1E', leaf: '#5C8A3A', leafGlow: '#D6F5AE', pads: '#F6D9E4' },
    personality: ['🦑 Wriggly', '🪝 Grabby', '💚 Sweet', '🌊 Quick'],
    lore: "Lil' Squibbly is a small green puffle with too many paws and a squibbly curl on top. It fishes by jumping straight into the water with no plan and a lot of confidence, and it keeps whatever it catches in a damp pile it calls a collection.",
    stats: { fluffiness: 78, cuddliness: 82, magic: 70, joy: 92, luck: 78 },
    geneOf: 'lilsquibbly',
    gene: { name: 'Squibble Splash', icon: '💦', desc: 'Games pay +4 coins and the coat stays clean 8% longer.', effect: { gameCoins: 4, cleanDecay: 0.92 } },
    traits: [
      { name: 'Curl Top', icon: '🌀', level: 1, bond: 0 },
      { name: 'Paw Grab', icon: '🪝', level: 5, bond: 10 },
      { name: 'Fishing Leap', icon: '🐟', level: 12, bond: 30 },
      { name: 'Damp Pile', icon: '🪙', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Tangle Catch', icon: '🕸️', level: 30, bond: 0 },
      { name: 'Shallows Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_transpondersnail', element: 'sp_transpondersnail', name: 'Transponder Snail', short: 'Transponder', icon: '🐌',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Earth', habitatLabel: 'Signal Shell Shore', habitats: ['tide', 'crystal'],
    likes: 'Honeycomb Cake', favoriteToy: 'Shell Rattle', favoriteGame: 'Bell Chase', price: 185, titan: 'Broadcast Shell Monarch',
    style: { primary: '#B9C48F', secondary: '#F4F0D8', belly: '#FFFCF0', ear: '#D3DBB4', iris: '#C9A26B', eyeShadow: '#4A5432', leaf: '#B08A5A', leafGlow: '#FFF0D8', pads: '#E9D9C2' },
    personality: ['🐌 Patient', '📡 Connected', '✉️ Reliable', '🌀 Whorled'],
    lore: 'Transponder Snail carries a spiral shell that picks up every rumour in the Hollow before it happens. Two bright antennae twitch with the news, and it delivers each message in person, at its own pace, which is the only pace it recognises.',
    stats: { fluffiness: 80, cuddliness: 86, magic: 76, joy: 74, luck: 82 },
    geneOf: 'transpondersnail',
    gene: { name: 'Shell Relay', icon: '📡', desc: 'Gifts arrive 20% sooner and bond grows 12% faster.', effect: { giftSpeed: 1.2, bond: 1.12 } },
    traits: [
      { name: 'Antenna Twitch', icon: '📡', level: 1, bond: 0 },
      { name: 'Shell Post', icon: '✉️', level: 5, bond: 10 },
      { name: 'Slow Delivery', icon: '🐌', level: 12, bond: 30 },
      { name: 'Signal Spiral', icon: '🌀', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Broadcast Echo', icon: '📻', level: 30, bond: 0 },
      { name: 'Shell Monarch Halo', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_lilflacko', element: 'sp_lilflacko', name: "Lil' Flacko", short: "Lil' Flacko", icon: '💥',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Fire', habitatLabel: 'Shockwave Terrace', habitats: ['ember', 'aurora'],
    likes: 'Lava Cookie', favoriteToy: 'Spark Wand', favoriteGame: 'Spin-and-Flop', price: 190, titan: 'Groundbreaker Sovereign',
    style: { primary: '#7A5CFF', secondary: '#D6CCFF', belly: '#F4F0FF', ear: '#9C86FF', iris: '#7AFFD8', eyeShadow: '#2A1A7A', leaf: '#FF8A5C', leafGlow: '#FFD9C2', pads: '#FFCFE6' },
    personality: ['💥 Loud', '🕺 Showy', '🔥 Fast', '🎧 Bass-minded'],
    lore: "Lil' Flacko lands like a dropped speaker. Every hop sends out a small violet shockwave that ruffles fur and knocks over unattended cups, and it celebrates each one with a spin. It has never once apologised for the cups.",
    stats: { fluffiness: 72, cuddliness: 76, magic: 82, joy: 94, luck: 76 },
    geneOf: 'lilflacko',
    gene: { name: 'Landing Shock', icon: '💥', desc: 'Games pay +5 coins and XP gains +8%.', effect: { gameCoins: 5, xp: 1.08 } },
    traits: [
      { name: 'Shock Hop', icon: '💥', level: 1, bond: 0 },
      { name: 'Spin Drop', icon: '🕺', level: 5, bond: 10 },
      { name: 'Bass Thump', icon: '🔊', level: 12, bond: 30 },
      { name: 'Crater Pose', icon: '🕳️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Groundbreaker', icon: '🌋', level: 30, bond: 0 },
      { name: 'Terrace Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_plundarrgh', element: 'sp_plundarrgh', name: 'Plundarrgh', short: 'Plundarrgh', icon: '🏴‍☠️',
    tier: 'mythic', rarity: 'mythic', rarityLabel: 'Mythic', stars: 6,
    puffleElement: 'Water', habitatLabel: 'Chest Cove', habitats: ['tide', 'crystal'],
    likes: 'River Fillet', favoriteToy: 'Yarn Tangle', favoriteGame: 'Burrow Dive', price: 230, titan: 'Chestcove Admiral',
    style: { primary: '#3F5C78', secondary: '#D6ECFF', belly: '#F2FAFF', ear: '#5D7F9E', iris: '#FFD166', eyeShadow: '#182736', leaf: '#C24A3A', leafGlow: '#FFD1C2', pads: '#D9C2A8' },
    personality: ['🏴‍☠️ Greedy', '🗝️ Boastful', '⚓ Steady', '🪙 Delighted'],
    lore: 'Plundarrgh is a navy puffle in a tiny tricorn hat with a hook it mostly uses for opening snack tins. Opening a chest makes it faster and bolder for a while, and it narrates every find aloud in the third person, at length, to an audience of no one.',
    stats: { fluffiness: 78, cuddliness: 74, magic: 88, joy: 90, luck: 94 },
    geneOf: 'plundarrgh',
    gene: { name: 'Plunder Rush', icon: '🏴‍☠️', desc: 'Games pay +5 coins and night games pay +3.', effect: { gameCoins: 5, nightCoins: 3 } },
    traits: [
      { name: 'Hook Paw', icon: '🪝', level: 1, bond: 0 },
      { name: 'Chest Crack', icon: '🗝️', level: 5, bond: 10 },
      { name: 'Swagger', icon: '⚓', level: 12, bond: 30 },
      { name: 'Cove Map', icon: '🗺️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Plunder Storm', icon: '⛈️', level: 30, bond: 0 },
      { name: 'Admiral Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_sweetdreams', element: 'sp_sweetdreams', name: 'Sweet Dreams', short: 'Sweet Dreams', icon: '💤',
    tier: 'mythic', rarity: 'mythic', rarityLabel: 'Mythic', stars: 6,
    puffleElement: 'Shadow', habitatLabel: 'Dozewood', habitats: ['dream', 'night'],
    likes: 'Cloud Cupcake', favoriteToy: 'Plush Star', favoriteGame: 'Cloud Gaze', price: 240, titan: 'Somnolent Sovereign',
    style: { primary: '#B8A6FF', secondary: '#EEE6FF', belly: '#FBF8FF', ear: '#CFC2FF', iris: '#7AFFD8', eyeShadow: '#3F2A7A', leaf: '#F2A6C9', leafGlow: '#FFD9EC', pads: '#F6D9F0' },
    personality: ['💤 Drowsy', '🌙 Dreamy', '🎁 Gift-giving', '✨ Mythic'],
    lore: 'Sweet Dreams is a lavender puffle wrapped in a slow orbit of Zzz. Every level it grows, it yawns out a small wrapped gift, and at the top of its ladder the gifts turn mythic. It has never been fully awake, and it has never missed a delivery.',
    stats: { fluffiness: 92, cuddliness: 94, magic: 96, joy: 84, luck: 88 },
    geneOf: 'sweetdreams',
    gene: { name: 'Mythic Slumber', icon: '💤', desc: 'XP gains +12% and needs fade 10% slower.', effect: { xp: 1.12, needSlow: 0.9 } },
    traits: [
      { name: 'Zzz Halo', icon: '💤', level: 1, bond: 0 },
      { name: 'Sleep Gift', icon: '🎁', level: 5, bond: 10 },
      { name: 'Pillow Drift', icon: '☁️', level: 12, bond: 30 },
      { name: 'Dream Depth', icon: '🌙', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Mythic Waking', icon: '✨', level: 30, bond: 0 },
      { name: 'Somnolent Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  /* ---- STEAL A SPRITE (derponce, island 2558-8943-1061) ----
     The sprites named in the mode's own update posts. The island advertises
     40+ and does not publish a roster, so this is every sprite it has named:
     Puggie, Llamito, Jelly and Chicko (patch notes), Burnie, Bell, Kitsu and
     Toily (the abilities update), and Token (the Nest update). Their tiers are
     assigned here, because the mode does not publish per-sprite rarities. */
  {
    key: 'sp_puggie', element: 'sp_puggie', name: 'Puggie', short: 'Puggie', icon: '🐶',
    tier: 'uncommon', rarity: 'uncommon', rarityLabel: 'Uncommon', stars: 2,
    puffleElement: 'Earth', habitatLabel: 'Snuffle Yard', habitats: ['grove', 'savanna'],
    likes: 'Crunch Crisps', favoriteToy: 'Acorn Drum', favoriteGame: 'Pebble Stack', price: 95, titan: 'Snortguard Sovereign',
    style: { primary: '#E8C9A0', secondary: '#FBF0DC', belly: '#FFFBF2', ear: '#F0D9B8', iris: '#4A382C', eyeShadow: '#3B2F2A', leaf: '#B98F62', leafGlow: '#F6E3C6', pads: '#F3C7C2' },
    personality: ['🐶 Snuffly', '🦴 Loyal', '😤 Stubborn', '💤 Lap-hog'],
    lore: 'Puggie is a fawn puffle with a wrinkled little snout and a permanent opinion about dinner. It guards the base with enormous seriousness, snorts at anyone who walks past, and falls asleep mid-snort the moment the coast is clear.',
    stats: { fluffiness: 68, cuddliness: 90, magic: 42, joy: 74, luck: 58 },
    gene: { name: 'Sniff Out', icon: '👃', desc: 'XP gains +8% and joy fades 10% slower.', effect: { xp: 1.08, joyMod: 0.9 } },
    traits: [
      { name: 'Snuffle', icon: '👃', level: 1, bond: 0 },
      { name: 'Wrinkle Guard', icon: '😤', level: 5, bond: 10 },
      { name: 'Bone Cache', icon: '🦴', level: 12, bond: 30 },
      { name: 'Lap Claim', icon: '💤', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Big Snort', icon: '📢', level: 30, bond: 0 },
      { name: 'Pug Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_llamito', element: 'sp_llamito', name: 'Llamito', short: 'Llamito', icon: '🦙',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Nature', habitatLabel: 'Wool Terrace', habitats: ['savanna', 'grove'],
    likes: 'Moon Berry', favoriteToy: 'Yarn Tangle', favoriteGame: 'Leaf Drift', price: 120, titan: 'Wool Terrace Sovereign',
    style: { primary: '#F5E7D0', secondary: '#FFFBF0', belly: '#FFFDF7', ear: '#F8EEDC', iris: '#3E6B5A', eyeShadow: '#5C4225', leaf: '#E2574C', leafGlow: '#FFD9C9', pads: '#FFE3D2' },
    personality: ['🦙 Woolly', '💼 Hauler', '😐 Unflappable', '🎽 Dressed up'],
    lore: "Llamito carries a tiny striped blanket and a satchel of other people's loot. It walks into a raid, takes exactly one thing, and leaves with the calm of an animal that has never once been chased successfully.",
    stats: { fluffiness: 84, cuddliness: 76, magic: 55, joy: 66, luck: 70 },
    gene: { name: 'Llama Haul', icon: '🎒', desc: 'Games pay +3 coins and gifts arrive 10% sooner.', effect: { gameCoins: 3, giftSpeed: 1.1 } },
    traits: [
      { name: 'Blanket Wrap', icon: '🎽', level: 1, bond: 0 },
      { name: 'Haul Sack', icon: '🎒', level: 5, bond: 10 },
      { name: 'Calm Step', icon: '🐾', level: 12, bond: 30 },
      { name: 'Wool Fluff', icon: '☁️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Spit Guard', icon: '💦', level: 30, bond: 0 },
      { name: 'Terrace Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_jelly', element: 'sp_jelly', name: 'Jelly', short: 'Jelly', icon: '🍮',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Water', habitatLabel: 'Wobble Basin', habitats: ['tide', 'sugar'],
    likes: 'Sweet Heart', favoriteToy: 'Squish Ball', favoriteGame: 'Bubble Bounce', price: 125, titan: 'Wobble Basin Sovereign',
    style: { primary: '#FF7AB8', secondary: '#FFD6EA', belly: '#FFF2F8', ear: '#FFA9D0', iris: '#5B2E48', eyeShadow: '#7A2E52', leaf: '#FFC2E0', leafGlow: '#FFEAF4', pads: '#FFD1E4' },
    personality: ['🍮 Wobbly', '💗 Sweet', '😵 Jiggly', '🫧 Buoyant'],
    lore: 'Jelly is a raspberry puffle with no bones to speak of and a laugh that shakes it apart. It absorbs a hit by wobbling, then reforms with a small pop and looks extremely pleased with the trick.',
    stats: { fluffiness: 80, cuddliness: 88, magic: 62, joy: 86, luck: 64 },
    gene: { name: 'Wobble Guard', icon: '🍮', desc: 'Needs fade 12% slower and pets build +10% bond.', effect: { needSlow: 0.88, petBond: 1.1 } },
    traits: [
      { name: 'Jiggle Step', icon: '🍮', level: 1, bond: 0 },
      { name: 'Soft Body', icon: '🫧', level: 5, bond: 10 },
      { name: 'Pop Reform', icon: '💥', level: 12, bond: 30 },
      { name: 'Sugar Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Full Wobble', icon: '🌊', level: 30, bond: 0 },
      { name: 'Basin Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_chicko', element: 'sp_chicko', name: 'Chicko', short: 'Chicko', icon: '🐤',
    tier: 'uncommon', rarity: 'uncommon', rarityLabel: 'Uncommon', stars: 2,
    puffleElement: 'Light', habitatLabel: 'Hatch Yard', habitats: ['grove', 'sugar'],
    likes: 'Sun Nectar', favoriteToy: 'Balloon Bud', favoriteGame: 'Bell Chase', price: 100, titan: 'Hatch Yard Sovereign',
    style: { primary: '#FFD93D', secondary: '#FFF3B0', belly: '#FFFCEB', ear: '#FFE066', iris: '#FF9F1C', eyeShadow: '#8A5A00', leaf: '#FFB347', leafGlow: '#FFE8BE', pads: '#FFD9A8' },
    personality: ['🐤 Chirpy', '🏃 Quick', '🍞 Snack-driven', '🌅 Early'],
    lore: 'Chicko is a round yellow puffle that hatches out of trouble at the last possible second. It pecks at anything shiny, sprints across the whole yard for a crumb, and is awake before the sun has committed to the idea.',
    stats: { fluffiness: 66, cuddliness: 78, magic: 45, joy: 88, luck: 60 },
    gene: { name: 'Peck Rush', icon: '🐤', desc: 'Day games pay +4 coins and XP gains +6%.', effect: { dayCoins: 4, xp: 1.06 } },
    traits: [
      { name: 'Quick Peck', icon: '🐤', level: 1, bond: 0 },
      { name: 'Crumb Dash', icon: '🏃', level: 5, bond: 10 },
      { name: 'Early Bird', icon: '🌅', level: 12, bond: 30 },
      { name: 'Fluff Ruffle', icon: '🪶', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Wing Flap', icon: '🪽', level: 30, bond: 0 },
      { name: 'Hatch Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_burnie', element: 'sp_burnie', name: 'Burnie', short: 'Burnie', icon: '🔥',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Fire', habitatLabel: 'Ember Depot', habitats: ['ember', 'aurora'],
    likes: 'Lava Cookie', favoriteToy: 'Spark Wand', favoriteGame: 'Spin-and-Flop', price: 150, titan: 'Ember Depot Sovereign',
    style: { primary: '#FF6B35', secondary: '#FFC98A', belly: '#FFF1DC', ear: '#FF8A4C', iris: '#5B1400', eyeShadow: '#7A2E1A', leaf: '#FFB347', leafGlow: '#FFD9A8', pads: '#FFC2A8' },
    personality: ['🔥 Hot-headed', '🍌 Sneaky', '😂 Giggly', '🌀 Restless'],
    lore: 'Burnie is a warm orange puffle who leaves a faint trail of scorch marks and banana peels. The peels are the point: anyone chasing it goes down hard, and Burnie is already three yards away pretending it had nothing to do with it.',
    stats: { fluffiness: 74, cuddliness: 66, magic: 78, joy: 80, luck: 72 },
    gene: { name: 'Banana Trap', icon: '🍌', desc: 'Night games pay +4 coins and games pay +2 more.', effect: { nightCoins: 4, gameCoins: 2 } },
    traits: [
      { name: 'Peel Drop', icon: '🍌', level: 1, bond: 0 },
      { name: 'Smoulder', icon: '🔥', level: 5, bond: 10 },
      { name: 'Slip Giggle', icon: '😂', level: 12, bond: 30 },
      { name: 'Ember Dash', icon: '💨', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Chain Trap', icon: '🪤', level: 30, bond: 0 },
      { name: 'Depot Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_bell', element: 'sp_bell', name: 'Bell', short: 'Bell', icon: '🔔',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Light', habitatLabel: 'Chime Court', habitats: ['aurora', 'sugar'],
    likes: 'Honeycomb Cake', favoriteToy: 'Shell Rattle', favoriteGame: 'Hum-Along', price: 155, titan: 'Chime Court Sovereign',
    style: { primary: '#F4C95D', secondary: '#FFF3C9', belly: '#FFFCF0', ear: '#FFE08A', iris: '#7A4B00', eyeShadow: '#6B4A00', leaf: '#D64545', leafGlow: '#FFD1D1', pads: '#FFE0C2' },
    personality: ['🔔 Bright', '🛡️ Protective', '🎶 Musical', '✨ Ringing'],
    lore: 'Bell is a gold puffle with a red ribbon and a ring that lands like a small shield. One clear note and the nearest friend is steadied; two and it is already humming along, which was not the plan.',
    stats: { fluffiness: 82, cuddliness: 84, magic: 80, joy: 76, luck: 70 },
    gene: { name: 'Bell Shield', icon: '🛡️', desc: 'Pets build +15% bond and needs fade 8% slower.', effect: { petBond: 1.15, needSlow: 0.92 } },
    traits: [
      { name: 'Clear Note', icon: '🔔', level: 1, bond: 0 },
      { name: 'Ribbon Knot', icon: '🎀', level: 5, bond: 10 },
      { name: 'Ward Ring', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Chime Hum', icon: '🎶', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Double Ring', icon: '🎵', level: 30, bond: 0 },
      { name: 'Court Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_kitsu', element: 'sp_kitsu', name: 'Kitsu', short: 'Kitsu', icon: '🦊',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Shadow', habitatLabel: 'Nine-Tail Glade', habitats: ['grove', 'night'],
    likes: 'Star Pop', favoriteToy: 'Wind Kite', favoriteGame: 'Hide-and-Puff', price: 190, titan: 'Nine-Tail Glade Sovereign',
    style: { primary: '#FFF3E0', secondary: '#FFD9B8', belly: '#FFFDF6', ear: '#FFE3C6', iris: '#2E9E8F', eyeShadow: '#8A3B1A', leaf: '#FF8A3D', leafGlow: '#FFD9C2', pads: '#FFE0D2' },
    personality: ['🦊 Cunning', '✨ Mystic', '🌙 Nocturnal', '🎭 Playful'],
    lore: 'Kitsu is a pale fox puffle whose tails multiply when it is being clever, which is most of the time. It steals a sprite, disappears into the trees, and returns with it later as though returning a borrowed book.',
    stats: { fluffiness: 86, cuddliness: 78, magic: 92, joy: 82, luck: 90 },
    gene: { name: 'Nine Tails', icon: '🦊', desc: 'Night games pay +5 coins and XP gains +8%.', effect: { nightCoins: 5, xp: 1.08 } },
    traits: [
      { name: 'Tail Split', icon: '🦊', level: 1, bond: 0 },
      { name: 'Fox Fire', icon: '🔥', level: 5, bond: 10 },
      { name: 'Glade Step', icon: '🌿', level: 12, bond: 30 },
      { name: 'Star Pelt', icon: '✨', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Ninth Tail', icon: '🌙', level: 30, bond: 0 },
      { name: 'Glade Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_toily', element: 'sp_toily', name: 'Toily', short: 'Toily', icon: '🚽',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Water', habitatLabel: 'Porcelain Nook', habitats: ['tide', 'crystal'],
    likes: 'Coconut Water', favoriteToy: 'Pond Frisbee', favoriteGame: 'Puddle Hop', price: 195, titan: 'Porcelain Nook Sovereign',
    style: { primary: '#EAF6FF', secondary: '#FFFFFF', belly: '#FFFFFF', ear: '#D6ECFA', iris: '#4FA3D9', eyeShadow: '#2C5F84', leaf: '#9CC9E8', leafGlow: '#F2FAFF', pads: '#D9E9F4' },
    personality: ['🚽 Flush-mouthed', '💦 Helpful', '😳 Embarrassed', '🌀 Spiralling'],
    lore: 'Toily is a porcelain-white puffle shaped like the most awkward possible friend. It flushes out anything hiding in the base with a determined swirl, apologises to it afterwards, and offers a small towel.',
    stats: { fluffiness: 70, cuddliness: 74, magic: 84, joy: 88, luck: 78 },
    gene: { name: 'Flush Out', icon: '💦', desc: 'The coat stays clean 20% longer and games pay +3 coins.', effect: { cleanDecay: 0.8, gameCoins: 3 } },
    traits: [
      { name: 'Swirl Spin', icon: '🌀', level: 1, bond: 0 },
      { name: 'Clean Coat', icon: '🧼', level: 5, bond: 10 },
      { name: 'Flush Rush', icon: '💦', level: 12, bond: 30 },
      { name: 'Towel Offer', icon: '🤝', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Overflow', icon: '🌊', level: 30, bond: 0 },
      { name: 'Nook Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_token', element: 'sp_token', name: 'Token', short: 'Token', icon: '🪙',
    tier: 'mythic', rarity: 'mythic', rarityLabel: 'Mythic', stars: 6,
    puffleElement: 'Crystal', habitatLabel: 'Arcade Vault', habitats: ['night', 'starlit'],
    likes: 'Cloud Cupcake', favoriteToy: 'Plush Star', favoriteGame: 'Star Counting', price: 235, titan: 'Arcade Vault Sovereign',
    style: { primary: '#FFC94D', secondary: '#FFE9A8', belly: '#FFFCF0', ear: '#FFDD7A', iris: '#2E9E8F', eyeShadow: '#7A4B00', leaf: '#4FC3D9', leafGlow: '#CFF3FA', pads: '#FFE0BB' },
    personality: ['🪙 Collecting', '💲 Greedy', '✨ Shiny', '🎰 Lucky'],
    lore: 'Token is a gold arcade coin with a puffle inside it. It collects the earnings of every sprite in the base from anywhere on the map, counts them twice for luck, and refuses to explain where the extra coins come from.',
    stats: { fluffiness: 88, cuddliness: 82, magic: 96, joy: 90, luck: 98 },
    gene: { name: 'Token Collector', icon: '🪙', desc: 'Games pay +4 coins and gifts arrive 15% sooner.', effect: { gameCoins: 4, giftSpeed: 1.15 } },
    traits: [
      { name: 'Coin Gleam', icon: '🪙', level: 1, bond: 0 },
      { name: 'Collect Call', icon: '📞', level: 5, bond: 10 },
      { name: 'Lucky Count', icon: '✨', level: 12, bond: 30 },
      { name: 'Vault Clink', icon: '💰', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Double Drop', icon: '💲', level: 30, bond: 0 },
      { name: 'Vault Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  /* ---- BROKEN SPRITE & BROKEN DEFINITION (sprite-loader fixtures) ----
     broken_sprite is the Ultra glitch species the loader accepts and
     broken_definition is the fixture it rejects, so these two are the same
     creatures the loader tests talk about, made playable. Their skills are the
     three repairs the loader performs - rarity, ability, name - plus the
     glitch itself. */
  {
    key: 'sp_brokensprite', element: 'sp_brokensprite', name: 'Broken Sprite', short: 'Broken', icon: '👾',
    tier: 'ultra', rarity: 'ultra', rarityLabel: 'Ultra', stars: 7,
    puffleElement: 'Metal', habitatLabel: 'Patchwork Forge', habitats: ['ember', 'crystal'],
    likes: 'Lava Cookie', favoriteToy: 'Spark Wand', favoriteGame: 'Spin-and-Flop', price: 320, titan: 'Patchwork Sovereign',
    style: { primary: '#8B5CF6', secondary: '#C4B5FD', belly: '#F5F0FF', ear: '#A78BFA', iris: '#5CF2FF', eyeShadow: '#1B1440', leaf: '#FF4FD8', leafGlow: '#FFC2F0', pads: '#D9C7FF' },
    personality: ['👾 Glitchy', '🪡 Self-patching', '😵 Half-loaded', '💡 Sparking'],
    lore: 'Broken Sprite loads at a diagonal and stays that way. Its left side is finished, its right side is three frames behind, and the seam between them is stitched with bright thread. It patches itself as it walks, and every stitch it adds makes it slightly more real.',
    stats: { fluffiness: 62, cuddliness: 74, magic: 90, joy: 68, luck: 84 },
    gene: { name: 'Patch Stitch', icon: '🪡', desc: 'Sews its own seams shut: needs fade 12% slower and its coat stays clean 15% longer.', effect: { needSlow: 0.88, cleanDecay: 0.85 } },
    traits: [
      { name: 'Ability Patch', icon: '🧩', level: 1, bond: 0 },
      { name: 'Glitch Hop', icon: '👾', level: 5, bond: 10 },
      { name: 'Schema Guard', icon: '📐', level: 12, bond: 30 },
      { name: 'Version Bump', icon: '⬆️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Full Render', icon: '🖼️', level: 30, bond: 0 },
      { name: 'Patch Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_brokendefinition', element: 'sp_brokendefinition', name: 'Broken Definition', short: 'Broken', icon: '📜',
    tier: 'ultra_secret', rarity: 'ultra_secret', rarityLabel: 'Ultra Secret', stars: 8,
    puffleElement: 'Metal', habitatLabel: 'Unobtainium Vault', habitats: ['crystal', 'night'],
    likes: 'Star Pop', favoriteToy: 'Pebble Puzzle', favoriteGame: 'Star Counting', price: 420, titan: 'Unobtainium Sovereign',
    style: { primary: '#C9C2B8', secondary: '#F2EAD9', belly: '#FFFCF2', ear: '#D9CFC0', iris: '#46C46E', eyeShadow: '#3B3432', leaf: '#FFC94D', leafGlow: '#FFF0BF', pads: '#E8D9B8' },
    personality: ['📜 Malformed', '💎 Unobtainable', '🧩 Self-correcting', '🔒 Sealed'],
    lore: 'Broken Definition is written on a page that should never have loaded. Its rarity says unobtainium, its ability does not exist, and its name does not match its file. It has spent so long being refused that it learned to correct itself, and now it hands out the repairs it wrote on the way in.',
    stats: { fluffiness: 70, cuddliness: 66, magic: 98, joy: 72, luck: 100 },
    gene: { name: 'Unobtainium Mend', icon: '💎', desc: 'Turns a rejected label into a payday: games pay +6 coins and gifts arrive 20% sooner.', effect: { gameCoins: 6, giftSpeed: 1.2 } },
    traits: [
      { name: 'Rarity Mend', icon: '💎', level: 1, bond: 0 },
      { name: 'Name Bind', icon: '🏷️', level: 5, bond: 10 },
      { name: 'Ability Patch', icon: '🧩', level: 12, bond: 30 },
      { name: 'Schema Guard', icon: '📐', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Unobtainium Plate', icon: '🛡️', level: 30, bond: 0 },
      { name: 'True Name', icon: '🔖', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_aries', element: 'sp_aries', name: 'Aries Puffle', short: 'Aries', icon: '♈️',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Fire', habitatLabel: 'Emberpeak Arena', habitats: ['ember', 'savanna'],
    likes: 'Ember Steak', price: 120, titan: 'Ramhorn Sovereign',
    style: { primary: '#FFD1B8', secondary: '#FF8A5C', belly: '#FFF3E8', ear: '#FFB899', iris: '#E4572E', eyeShadow: '#7A2E1A', leaf: '#FF7A45', leafGlow: '#FFD9C2', pads: '#FFC2B8' },
    personality: ['🔥 Bold', '🐏 Headstrong', '🏁 First to try', '💥 Impatient'],
    lore: 'Aries Puffles are always first through the gate and first to regret it. Their curled horns catch the morning light, and a warm spark trails every charge. They headbutt problems, doors, and occasionally a very patient boulder, then look enormously pleased with the result.',
    stats: { fluffiness: 76, cuddliness: 72, magic: 78, joy: 92, luck: 74 },
    gene: { name: 'First Light', icon: '🔥', desc: 'Day games pay +4 coins and XP gains +8%.', effect: { dayCoins: 4, xp: 1.08 } },
    traits: [
      { name: 'Ram Horns', icon: '🐏', level: 1, bond: 0 },
      { name: 'Charge Start', icon: '🏁', level: 5, bond: 10 },
      { name: 'Brave Heart', icon: '❤️', level: 12, bond: 30 },
      { name: 'First to Dawn', icon: '🌅', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Comet Charge', icon: '☄️', level: 30, bond: 0 },
      { name: 'Golden Fleece', icon: '✨', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_taurus', element: 'sp_taurus', name: 'Taurus Puffle', short: 'Taurus', icon: '♉️',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Earth', habitatLabel: 'Golden Meadow', habitats: ['grove', 'crystal'],
    likes: 'Moon Berry', price: 120, titan: 'Goldenhorn Sovereign',
    style: { primary: '#E8DFC0', secondary: '#A8C97F', belly: '#F8F4E6', ear: '#D8CEA8', iris: '#6E9E45', eyeShadow: '#3F5C2A', leaf: '#8FB36A', leafGlow: '#D8F0B8', pads: '#C9A8A0' },
    personality: ['🌿 Steady', '🍰 Comfort-loving', '🪨 Stubborn', '💚 Loyal'],
    lore: 'Taurus Puffles treat a good patch of grass as a sacred trust. They settle in for the afternoon, refuse to be moved by weather or persuasion, and keep a small hoard of favourite snacks buried where only they can find it. Their calm is enormous, and so is their appetite.',
    stats: { fluffiness: 88, cuddliness: 86, magic: 70, joy: 76, luck: 72 },
    gene: { name: 'Golden Hoof', icon: '🌾', desc: 'Games pay +4 coins and needs fade 10% slower.', effect: { gameCoins: 4, needSlow: 0.9 } },
    traits: [
      { name: 'Soft Horns', icon: '🐂', level: 1, bond: 0 },
      { name: 'Meadow Nap', icon: '🌾', level: 5, bond: 10 },
      { name: 'Garden Hoard', icon: '🌼', level: 12, bond: 30 },
      { name: 'Unshakable', icon: '🪨', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Golden Meadow', icon: '👑', level: 30, bond: 0 },
      { name: 'Earthbound Promise', icon: '💚', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_gemini', element: 'sp_gemini', name: 'Gemini Puffle', short: 'Gemini', icon: '♊️',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Air', habitatLabel: 'Twinlight Ridge', habitats: ['aurora', 'sugar'],
    likes: 'Star Pop', price: 120, titan: 'Twinlight Sovereign',
    style: { primary: '#D8E8FF', secondary: '#FFE8A8', belly: '#F8FBFF', ear: '#C2D8FF', iris: '#5A8CD8', eyeShadow: '#2F4A7A', leaf: '#FFD166', leafGlow: '#FFF0B8', pads: '#E8D8FF' },
    personality: ['💬 Chatty', '🌀 Curious', '🎭 Two moods', '✨ Quick'],
    lore: 'Gemini Puffles hold two conversations at once and lose track of both. Their twin tufts swivel toward every new sound, and they change direction mid-step as though a second thought just arrived. Nobody has ever seen one genuinely bored.',
    stats: { fluffiness: 80, cuddliness: 84, magic: 82, joy: 94, luck: 80 },
    gene: { name: 'Double Take', icon: '💬', desc: 'Gifts arrive 20% sooner and chats pay +2 coins.', effect: { giftSpeed: 1.2, chatCoins: 2 } },
    traits: [
      { name: 'Twin Tufts', icon: '👯', level: 1, bond: 0 },
      { name: 'Echo Chat', icon: '💬', level: 5, bond: 10 },
      { name: 'Quick Switch', icon: '🔄', level: 12, bond: 30 },
      { name: 'Two-Way Wish', icon: '🌠', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Mirror Step', icon: '🪞', level: 30, bond: 0 },
      { name: 'Twin Star', icon: '⭐', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_cancer', element: 'sp_cancer', name: 'Cancer Puffle', short: 'Cancer', icon: '♋️',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Water', habitatLabel: 'Tideglass Shore', habitats: ['tide', 'reef'],
    likes: 'Coconut Water', price: 120, titan: 'Tideclaw Sovereign',
    style: { primary: '#C2E8F0', secondary: '#FFB8C8', belly: '#F4FDFF', ear: '#D8F0F5', iris: '#3FAED0', eyeShadow: '#2F5F7A', leaf: '#F48FB1', leafGlow: '#FFD1E0', pads: '#FFC9D8' },
    personality: ['🦀 Protective', '🌊 Tender', '🏠 Homebody', '🌙 Sensitive'],
    lore: 'Cancer Puffles carry their homes on their backs and their hearts on their sleeves. They arrange shells into little doorways, fuss over anyone who looks cold, and retreat into their fluff when the day gets loud. The claw is for hugs, mostly.',
    stats: { fluffiness: 86, cuddliness: 90, magic: 76, joy: 82, luck: 70 },
    gene: { name: 'Shellter', icon: '🐚', desc: 'Needs fade 15% slower and pets build +10% bond.', effect: { needSlow: 0.85, petBond: 1.1 } },
    traits: [
      { name: 'Tide Claws', icon: '🦀', level: 1, bond: 0 },
      { name: 'Shell Nap', icon: '🐚', level: 5, bond: 10 },
      { name: 'Home Sense', icon: '🏠', level: 12, bond: 30 },
      { name: 'Moon Pull', icon: '🌙', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Pearl Guard', icon: '🛡️', level: 30, bond: 0 },
      { name: 'Deep Shelter', icon: '🌊', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_leo', element: 'sp_leo', name: 'Leo Puffle', short: 'Leo', icon: '♌️',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Fire', habitatLabel: 'Sunmane Savanna', habitats: ['savanna', 'ember'],
    likes: 'Sun Nectar', price: 150, titan: 'Sunmane Sovereign',
    style: { primary: '#FFE0A8', secondary: '#FFB347', belly: '#FFF7E0', ear: '#FFD180', iris: '#E89A18', eyeShadow: '#7A4A00', leaf: '#FFC44D', leafGlow: '#FFF0B8', pads: '#FFD1A8' },
    personality: ['👑 Proud', '☀️ Warm', '🎭 Dramatic', '💛 Generous'],
    lore: 'Leo Puffles believe every room is improved by their entrance. Their golden mane catches the sun, their purr has a theatrical rumble, and they will share the warmest spot on the rock with anyone who applauds first. The crown is imaginary. The confidence is not.',
    stats: { fluffiness: 90, cuddliness: 86, magic: 84, joy: 96, luck: 88 },
    gene: { name: 'Sunmane', icon: '☀️', desc: 'Day games pay +5 coins and joy fades 10% slower.', effect: { dayCoins: 5, joyMod: 0.9 } },
    traits: [
      { name: 'Sun Mane', icon: '☀️', level: 1, bond: 0 },
      { name: 'Proud Stretch', icon: '🦁', level: 5, bond: 10 },
      { name: 'Warm Roar', icon: '📣', level: 12, bond: 30 },
      { name: 'Golden Heart', icon: '💛', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Solar Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Lion Dawn', icon: '🌅', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_virgo', element: 'sp_virgo', name: 'Virgo Puffle', short: 'Virgo', icon: '♍️',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Earth', habitatLabel: 'Harvest Grove', habitats: ['grove', 'mycelium'],
    likes: 'Honeycomb Cake', price: 150, titan: 'Wheatlight Sovereign',
    style: { primary: '#E8F0D8', secondary: '#C9D9A8', belly: '#FAFDF2', ear: '#DCE8C8', iris: '#7A9E52', eyeShadow: '#4A5C2F', leaf: '#A8C97A', leafGlow: '#E8F5C9', pads: '#D8C0A0' },
    personality: ['🌾 Precise', '🧺 Helpful', '📋 Neat', '🌱 Quietly kind'],
    lore: 'Virgo Puffles sort the harvest by size, colour, and a system only they understand. A wheat tuft marks the spot behind their ears, and they leave neat little piles of seeds wherever they forage. They will absolutely fix your blanket without being asked.',
    stats: { fluffiness: 84, cuddliness: 82, magic: 80, joy: 78, luck: 90 },
    gene: { name: 'Harvest Hand', icon: '🌾', desc: 'Snacks give +20% XP and pets build +10% bond.', effect: { snackXp: 1.2, petBond: 1.1 } },
    traits: [
      { name: 'Wheat Tuft', icon: '🌾', level: 1, bond: 0 },
      { name: 'Neat Paw', icon: '🧹', level: 5, bond: 10 },
      { name: 'Harvest Eye', icon: '🔍', level: 12, bond: 30 },
      { name: 'Quiet Gift', icon: '🎁', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Golden Harvest', icon: '🌻', level: 30, bond: 0 },
      { name: 'Perfect Bloom', icon: '🌼', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_libra', element: 'sp_libra', name: 'Libra Puffle', short: 'Libra', icon: '♎️',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Air', habitatLabel: 'Balanced Sky', habitats: ['aurora', 'starlit'],
    likes: 'Honeycomb Cake', price: 150, titan: 'Evenhand Sovereign',
    style: { primary: '#F0E0FF', secondary: '#C9B8F0', belly: '#FFF8FF', ear: '#E0D1FF', iris: '#9B7BE0', eyeShadow: '#5A3F8C', leaf: '#B8A0E8', leafGlow: '#F0E8FF', pads: '#FFD6F0' },
    personality: ['⚖️ Fair', '🌸 Charming', '🎨 Aesthetic', '🤝 Peacemaking'],
    lore: 'Libra Puffles cannot leave a room unbalanced. They nudge two uneven cushions into place, split every snack exactly in half, and quietly referee arguments between sprites who did not know they were arguing. Their scales are decorative. Their sense of fairness is not.',
    stats: { fluffiness: 86, cuddliness: 88, magic: 82, joy: 86, luck: 92 },
    gene: { name: 'Fair Trade', icon: '⚖️', desc: 'Gifts arrive 15% sooner and chats pay +2 coins.', effect: { giftSpeed: 1.15, chatCoins: 2 } },
    traits: [
      { name: 'Balanced Ears', icon: '⚖️', level: 1, bond: 0 },
      { name: 'Sweet Reason', icon: '🌸', level: 5, bond: 10 },
      { name: 'Even Step', icon: '🤝', level: 12, bond: 30 },
      { name: 'Harmony Aura', icon: '✨', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Scales of Light', icon: '⚖️', level: 30, bond: 0 },
      { name: 'Perfect Balance', icon: '💠', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_scorpio', element: 'sp_scorpio', name: 'Scorpio Puffle', short: 'Scorpio', icon: '♏️',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Water', habitatLabel: 'Nightsting Caverns', habitats: ['night', 'crystal'],
    likes: 'Moon Berry', price: 150, titan: 'Nightsting Sovereign',
    style: { primary: '#E8C8D8', secondary: '#8C4A6B', belly: '#FFF0F6', ear: '#D8B0C2', iris: '#C94A7A', eyeShadow: '#5A1F3A', leaf: '#A85C7A', leafGlow: '#F0C2D8', pads: '#D8A0B8' },
    personality: ['🦂 Intense', '🌑 Secretive', '💜 Devoted', '🔍 Perceptive'],
    lore: 'Scorpio Puffles notice everything and admit nothing. They keep to the cool edges of the cavern, watch the room from under a curved tail, and remember exactly who was kind to them. Once a Scorpio Puffle chooses you, it is for life.',
    stats: { fluffiness: 78, cuddliness: 76, magic: 94, joy: 74, luck: 84 },
    gene: { name: 'Nightsting', icon: '🌑', desc: 'Night games pay +5 coins and energy fades 12% slower.', effect: { nightCoins: 5, energyDecay: 0.88 } },
    traits: [
      { name: 'Sting Curl', icon: '🦂', level: 1, bond: 0 },
      { name: 'Hidden Step', icon: '🌑', level: 5, bond: 10 },
      { name: 'Night Sense', icon: '👁️', level: 12, bond: 30 },
      { name: 'Deep Devotion', icon: '💜', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Shadow Sting', icon: '🗡️', level: 30, bond: 0 },
      { name: 'Star Sting', icon: '🌠', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_sagittarius', element: 'sp_sagittarius', name: 'Sagittarius Puffle', short: 'Sagittarius', icon: '♐️',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Fire', habitatLabel: 'Starfall Range', habitats: ['savanna', 'aurora'],
    likes: 'Lava Cookie', price: 195, titan: 'Stararcher Sovereign',
    style: { primary: '#FFE8C2', secondary: '#D88C4A', belly: '#FFF8EC', ear: '#FFD8A8', iris: '#C96A2E', eyeShadow: '#6E3A12', leaf: '#E89A4A', leafGlow: '#FFE0B8', pads: '#E8C2A8' },
    personality: ['🏹 Adventurous', '🌠 Optimistic', '🗺️ Restless', '🔥 Honest'],
    lore: 'Sagittarius Puffles aim at horizons and usually hit the wrong one beautifully. They pack for a short walk and return three biomes later with a story, a new friend, and someone else lunch. Their arrow points wherever the next adventure is.',
    stats: { fluffiness: 82, cuddliness: 78, magic: 88, joy: 94, luck: 90 },
    gene: { name: 'Farflight', icon: '🏹', desc: 'Exploration restores +4 stamina and XP gains +10%.', effect: { exploreStamina: 4, xp: 1.1 } },
    traits: [
      { name: 'Archer Tuft', icon: '🏹', level: 1, bond: 0 },
      { name: 'Trail Sniff', icon: '🐾', level: 5, bond: 10 },
      { name: 'Far Sight', icon: '🔭', level: 12, bond: 30 },
      { name: 'Lucky Flight', icon: '🌠', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Comet Arrow', icon: '☄️', level: 30, bond: 0 },
      { name: 'Endless Horizon', icon: '🌅', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_capricorn', element: 'sp_capricorn', name: 'Capricorn Puffle', short: 'Capricorn', icon: '♑️',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Earth', habitatLabel: 'Summit Hollow', habitats: ['crystal', 'grove'],
    likes: 'Berry Cheesecake', price: 195, titan: 'Summitcrown Sovereign',
    style: { primary: '#D8E0D0', secondary: '#7A9E8C', belly: '#F4F8F0', ear: '#C2D1C2', iris: '#4A8C7A', eyeShadow: '#2F4A3F', leaf: '#6B8C7A', leafGlow: '#D8F0E0', pads: '#C9B8A8' },
    personality: ['⛰️ Determined', '📈 Ambitious', '🪨 Patient', '🖤 Dry humor'],
    lore: 'Capricorn Puffles climb the long way because the long way has the best view. They set a goal, plant their small hooves, and keep going after everyone else has sat down. A sea-goat tail flicks behind them when a plan finally works.',
    stats: { fluffiness: 88, cuddliness: 80, magic: 86, joy: 80, luck: 86 },
    gene: { name: 'Summit Grit', icon: '⛰️', desc: 'Energy fades 18% slower and games pay +3 coins.', effect: { energyDecay: 0.82, gameCoins: 3 } },
    traits: [
      { name: 'Summit Horns', icon: '🐐', level: 1, bond: 0 },
      { name: 'Sure Foot', icon: '🪨', level: 5, bond: 10 },
      { name: 'Long Climb', icon: '⛰️', level: 12, bond: 30 },
      { name: 'Quiet Resolve', icon: '🖤', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Peak Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Mountain Promise', icon: '🏔️', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_aquarius', element: 'sp_aquarius', name: 'Aquarius Puffle', short: 'Aquarius', icon: '♒️',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Air', habitatLabel: 'Rainveil Springs', habitats: ['tide', 'aurora'],
    likes: 'Cloud Cupcake', price: 195, titan: 'Rainbearer Sovereign',
    style: { primary: '#C2EFFF', secondary: '#5CBFE8', belly: '#F0FDFF', ear: '#A8E0F5', iris: '#2F9EC9', eyeShadow: '#1F5F7A', leaf: '#5CC8E8', leafGlow: '#D8F8FF', pads: '#B8D8E8' },
    personality: ['💧 Independent', '💡 Inventive', '🌐 Unusual', '🤝 Community-minded'],
    lore: 'Aquarius Puffles carry weather with them and ideas slightly ahead of schedule. Their little water jar never empties, their fur smells faintly of rain, and they will explain a brilliant invention to anyone who stands still long enough. The invention usually works.',
    stats: { fluffiness: 80, cuddliness: 82, magic: 96, joy: 88, luck: 84 },
    gene: { name: 'Rainbearer', icon: '💧', desc: 'Needs fade 10% slower and gifts arrive 20% sooner.', effect: { needSlow: 0.9, giftSpeed: 1.2 } },
    traits: [
      { name: 'Rain Drop', icon: '💧', level: 1, bond: 0 },
      { name: 'Odd Idea', icon: '💡', level: 5, bond: 10 },
      { name: 'Crowd Song', icon: '🎶', level: 12, bond: 30 },
      { name: 'Future Sense', icon: '🔮', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Storm Vessel', icon: '🏺', level: 30, bond: 0 },
      { name: 'Galaxy Current', icon: '🌌', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_pisces', element: 'sp_pisces', name: 'Pisces Puffle', short: 'Pisces', icon: '♓️',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Water', habitatLabel: 'Dreamtide Lagoon', habitats: ['tide', 'dream'],
    likes: 'Crunch Crisps', price: 195, titan: 'Dreamtide Sovereign',
    style: { primary: '#D8D0FF', secondary: '#8C9EFF', belly: '#F8F4FF', ear: '#C2B8FF', iris: '#6B7AD8', eyeShadow: '#3A3F8C', leaf: '#9B8CE8', leafGlow: '#E8E0FF', pads: '#C9C2F0' },
    personality: ['🐟 Dreamy', '🌊 Empathetic', '🎨 Imaginative', '🌙 Escapist'],
    lore: 'Pisces Puffles swim through half-remembered dreams and arrive smelling of salt and starlight. Their twin fish tails flick in opposite directions, their eyes go soft at the sound of rain, and they always know when someone needs a quiet friend. They may also be thinking about lunch.',
    stats: { fluffiness: 94, cuddliness: 92, magic: 90, joy: 90, luck: 88 },
    gene: { name: 'Dream Current', icon: '🌊', desc: 'Night games pay +5 coins and energy fades 15% slower.', effect: { nightCoins: 5, energyDecay: 0.85 } },
    traits: [
      { name: 'Fish Tail', icon: '🐟', level: 1, bond: 0 },
      { name: 'Dream Bubble', icon: '🫧', level: 5, bond: 10 },
      { name: 'Deep Empathy', icon: '💙', level: 12, bond: 30 },
      { name: 'Tide Whisper', icon: '🌊', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Two Fishes', icon: '🐠', level: 30, bond: 0 },
      { name: 'Ocean Dream', icon: '🌌', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_hedgehog', element: 'sp_hedgehog', name: 'Hedgehog Puffle', short: 'Hedgehog', icon: '🦔',
    tier: 'common', rarity: 'common', rarityLabel: 'Common', stars: 1,
    puffleElement: 'Earth', habitatLabel: 'Rustleleaf Thicket', habitats: ['mycelium', 'grove'],
    likes: 'Berry Cheesecake', price: 70, titan: 'Hushquill Warden',
    style: { primary: '#E8D3B8', secondary: '#FFF3E2', belly: '#FFF9F0', ear: '#D8BC9C', iris: '#7A5A3C', eyeShadow: '#4A3423', leaf: '#B08A5E', leafGlow: '#FFE8C9', pads: '#F4C9D4' },
    personality: ['🦔 Shy', '🍂 Rustly', '🌰 Snacker', '💤 Curls up'],
    lore: 'A round brown burr that rustles when it walks. Hedgehog Puffles hoard exactly four leaves at a time, arrange them into a nest they then refuse to leave, and go completely still if anyone looks at them too quickly. The quills are far softer than they look, which is the only secret they guard.',
    stats: { fluffiness: 74, cuddliness: 68, magic: 46, joy: 76, luck: 62 },
    gene: { name: 'Soft Quill', icon: '🦔', desc: 'Needs fade 8% slower and gifts arrive 10% sooner.', effect: { needSlow: 0.92, giftSpeed: 1.1 } },
    traits: [
      { name: 'Curl Up', icon: '🦔', level: 1, bond: 0 },
      { name: 'Quill Rustle', icon: '🍂', level: 5, bond: 10 },
      { name: 'Leaf Cache', icon: '🌰', level: 12, bond: 30 },
      { name: 'Quiet Snuffle', icon: '💤', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Bramble Roll', icon: '🌀', level: 30, bond: 0 },
      { name: 'Harvest Burr', icon: '🍁', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_griffin', element: 'sp_griffin', name: 'Griffin Puffle', short: 'Griffin', icon: '🦅',
    tier: 'uncommon', rarity: 'uncommon', rarityLabel: 'Uncommon', stars: 2,
    puffleElement: 'Wind', habitatLabel: 'Golden Cliffs', habitats: ['savanna', 'aurora'],
    likes: 'Honeycomb Cake', price: 95, titan: 'Skyward Sovereign',
    style: { primary: '#FFE7C2', secondary: '#FFF6E4', belly: '#FFFDF6', ear: '#F5D8A8', iris: '#D9A03C', eyeShadow: '#6B4A12', leaf: '#C9A15B', leafGlow: '#FFF0C4', pads: '#F4C9D4' },
    personality: ['🦅 Proud', '🪶 Sky-minded', '🛡️ Guardian', '✨ Curious'],
    lore: 'A lion-soft puff with eagle plumes for ears and a beak-bright crest. Griffin Puffles perch on the highest ledge they can find, watch over the nest below them, and take the long way home purely for the view.',
    stats: { fluffiness: 86, cuddliness: 78, magic: 68, joy: 86, luck: 82 },
    gene: { name: 'Skyward', icon: '🪶', desc: 'Gifts arrive 12% sooner and XP gains +8%.', effect: { giftSpeed: 1.12, xp: 1.08 } },
    traits: [
      { name: 'Feather Ears', icon: '🪶', level: 1, bond: 0 },
      { name: 'Cliff Watch', icon: '🦅', level: 5, bond: 10 },
      { name: 'Proud Purr', icon: '🎵', level: 12, bond: 30 },
      { name: 'Skyguard', icon: '🛡️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Sunwing', icon: '☀️', level: 30, bond: 0 },
      { name: 'Aerie Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_dragon', element: 'sp_dragon', name: 'Dragon Puffle', short: 'Dragon', icon: '🐉',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Fire', habitatLabel: 'Emberpeak Roost', habitats: ['ember', 'crystal'],
    likes: 'Ember Steak', price: 120, titan: 'Emberhoard Sovereign',
    style: { primary: '#FFC9B8', secondary: '#FFE8DC', belly: '#FFF6F0', ear: '#F5A894', iris: '#E4572E', eyeShadow: '#6E2318', leaf: '#FF8A5C', leafGlow: '#FFE0C2', pads: '#FFC9C2' },
    personality: ['🐉 Bold', '🔥 Warm-blooded', '💎 Hoarder', '😴 Nap expert'],
    lore: 'A crimson pom-pom with two polished horns and wings far too small for the job. Dragon Puffles hoard exactly one treasure at a time, usually a spoon, and defend it with a purr that rattles the windows.',
    stats: { fluffiness: 84, cuddliness: 76, magic: 88, joy: 90, luck: 74 },
    gene: { name: 'Emberhoard', icon: '🔥', desc: 'Day games pay +4 coins and XP gains +8%.', effect: { dayCoins: 4, xp: 1.08 } },
    traits: [
      { name: 'Tiny Horns', icon: '🐉', level: 1, bond: 0 },
      { name: 'Bat Wings', icon: '🦇', level: 5, bond: 10 },
      { name: 'Hoard Sniff', icon: '💎', level: 12, bond: 30 },
      { name: 'Warm Purr', icon: '🔥', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Flame Breath', icon: '🔥', level: 30, bond: 0 },
      { name: 'Hoard Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_basilisk', element: 'sp_basilisk', name: 'Basilisk Puffle', short: 'Basilisk', icon: '🐍',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Earth', habitatLabel: 'Emerald Hollow', habitats: ['mycelium', 'crystal'],
    likes: 'Crunch Crisps', price: 120, titan: 'Gorgon Crown Warden',
    style: { primary: '#D8F0C2', secondary: '#F0FFE4', belly: '#FAFFF2', ear: '#BEE0A0', iris: '#4C8A3F', eyeShadow: '#2F4A24', leaf: '#7FB36A', leafGlow: '#D8FFC4', pads: '#C9D8A8' },
    personality: ['🐍 Composed', '👁️ Watchful', '🌿 Grounded', '🤫 Quiet'],
    lore: 'An emerald sphere with a frill of soft spikes and a stare that stops sprites mid-step. Basilisk Puffles are extremely polite about it, and generally keep their eyes politely closed.',
    stats: { fluffiness: 82, cuddliness: 72, magic: 92, joy: 70, luck: 78 },
    gene: { name: 'Stonegaze', icon: '👁️', desc: 'Needs fade 10% slower and night games pay +3 coins.', effect: { needSlow: 0.9, nightCoins: 3 } },
    traits: [
      { name: 'Frill Crest', icon: '🐍', level: 1, bond: 0 },
      { name: 'Still Gaze', icon: '👁️', level: 5, bond: 10 },
      { name: 'Scale Fluff', icon: '✨', level: 12, bond: 30 },
      { name: 'Patient Coil', icon: '🌀', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Petrify Puff', icon: '🪨', level: 30, bond: 0 },
      { name: 'Gorgon Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_unicorn', element: 'sp_unicorn', name: 'Unicorn Puffle', short: 'Unicorn', icon: '🦄',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Light', habitatLabel: 'Rainbow Meadows', habitats: ['aurora', 'sugar'],
    likes: 'Cloud Cupcake', price: 145, titan: 'Prismhorn Sovereign',
    style: { primary: '#FFF0FA', secondary: '#FFD8F0', belly: '#FFFFFF', ear: '#F5E0FF', iris: '#B48CFF', eyeShadow: '#5C3F8C', leaf: '#FFB8E6', leafGlow: '#FFE4F6', pads: '#FFD9F0' },
    personality: ['🦄 Gentle', '🌈 Sparkly', '✨ Dreamy', '💗 Affectionate'],
    lore: 'A snow-soft ball with a crystal horn and a rainbow tuft that never quite settles. Unicorn Puffles leave glitter on everything they brush past and consider this a gift.',
    stats: { fluffiness: 94, cuddliness: 92, magic: 88, joy: 94, luck: 90 },
    gene: { name: 'Prismhorn', icon: '🦄', desc: 'Gifts arrive 15% sooner and joy fades 10% slower.', effect: { giftSpeed: 1.15, joyMod: 0.9 } },
    traits: [
      { name: 'Crystal Horn', icon: '🦄', level: 1, bond: 0 },
      { name: 'Rainbow Tuft', icon: '🌈', level: 5, bond: 10 },
      { name: 'Glitter Step', icon: '✨', level: 12, bond: 30 },
      { name: 'Gentle Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Purify', icon: '💎', level: 30, bond: 0 },
      { name: 'Wish Horn', icon: '🌟', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_kitsune', element: 'sp_kitsune', name: 'Kitsune Puffle', short: 'Kitsune', icon: '🦊',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Spirit', habitatLabel: 'Sakura Spirit Forest', habitats: ['sakura', 'night'],
    likes: 'Moon Berry', price: 145, titan: 'Ninefold Sovereign',
    style: { primary: '#FFD9B8', secondary: '#FFF0E4', belly: '#FFF9F2', ear: '#F5C9A0', iris: '#E08A3C', eyeShadow: '#6E3A12', leaf: '#FF9F5C', leafGlow: '#FFE0C4', pads: '#FFD1C2' },
    personality: ['🦊 Playful', '🌀 Trickster', '🔥 Spirit-touched', '🌙 Night-loving'],
    lore: 'A fox-eared fluffball with three small tails orbiting it like very pleased moons. Kitsune Puffles are honest about everything except where they were five minutes ago.',
    stats: { fluffiness: 90, cuddliness: 84, magic: 94, joy: 92, luck: 88 },
    gene: { name: 'Foxfire', icon: '🦊', desc: 'Night games pay +4 coins and XP gains +8%.', effect: { nightCoins: 4, xp: 1.08 } },
    traits: [
      { name: 'Fox Ears', icon: '🦊', level: 1, bond: 0 },
      { name: 'Orbiting Tails', icon: '🌀', level: 5, bond: 10 },
      { name: 'Spirit Flame', icon: '🔥', level: 12, bond: 30 },
      { name: 'Trickster Grin', icon: '😼', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Nine Tails', icon: '✨', level: 30, bond: 0 },
      { name: 'Shrine Wish', icon: '⛩️', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_phoenix', element: 'sp_phoenix', name: 'Phoenix Puffle', short: 'Phoenix', icon: '🔥',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Fire', habitatLabel: 'Ashfire Nest', habitats: ['ember', 'aurora'],
    likes: 'Sun Nectar', price: 180, titan: 'Dawnflare Sovereign',
    style: { primary: '#FFD1A8', secondary: '#FFE9C2', belly: '#FFF7E8', ear: '#FFB877', iris: '#E8701E', eyeShadow: '#6E2E08', leaf: '#FF9F3C', leafGlow: '#FFE8B8', pads: '#FFC2A8' },
    personality: ['🔥 Radiant', '🌅 Hopeful', '🎭 Dramatic', '💫 Reborn'],
    lore: 'A round little firebird whose crest burns without heat. Phoenix Puffles sneeze out embers, nap in warm ash, and come back from every bath looking faintly triumphant.',
    stats: { fluffiness: 92, cuddliness: 82, magic: 96, joy: 98, luck: 84 },
    gene: { name: 'Rebirth', icon: '🔥', desc: 'Energy fades 18% slower and joy fades 8% slower.', effect: { energyDecay: 0.82, joyMod: 0.92 } },
    traits: [
      { name: 'Flame Crest', icon: '🔥', level: 1, bond: 0 },
      { name: 'Feather Wings', icon: '🪶', level: 5, bond: 10 },
      { name: 'Ember Trail', icon: '✨', level: 12, bond: 30 },
      { name: 'Warm Heart', icon: '💛', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Rebirth', icon: '🌅', level: 30, bond: 0 },
      { name: 'Sunflare', icon: '☀️', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_fenrir', element: 'sp_fenrir', name: 'Fenrir Puffle', short: 'Fenrir', icon: '🐺',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Ice', habitatLabel: 'Moonpine Fen', habitats: ['biome-ice', 'night'],
    likes: 'Ember Steak', price: 180, titan: 'Frostmaw Sovereign',
    style: { primary: '#D8E8F5', secondary: '#F0F8FF', belly: '#FBFFFF', ear: '#C2D8E8', iris: '#5C9ED8', eyeShadow: '#2F4A6E', leaf: '#8FC2E8', leafGlow: '#E0F4FF', pads: '#C9D8E8' },
    personality: ['🐺 Loyal', '🗡️ Protective', '🌨️ Stoic', '🌙 Nightwatch'],
    lore: 'A silver wolf-sphere with rune-marked fur and a howl that starts brave and ends as a squeak. Fenrir Puffles guard the door, the snacks, and whoever is smallest in the room.',
    stats: { fluffiness: 96, cuddliness: 84, magic: 90, joy: 80, luck: 82 },
    gene: { name: 'Runefrost', icon: '🐺', desc: 'Needs fade 15% slower and night games pay +4 coins.', effect: { needSlow: 0.85, nightCoins: 4 } },
    traits: [
      { name: 'Wolf Ears', icon: '🐺', level: 1, bond: 0 },
      { name: 'Rune Fur', icon: '🔯', level: 5, bond: 10 },
      { name: 'Ice Aura', icon: '❄️', level: 12, bond: 30 },
      { name: 'Pack Howl', icon: '🌙', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Fenrir Bite', icon: '🗡️', level: 30, bond: 0 },
      { name: 'Winter Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_kirin', element: 'sp_kirin', name: 'Lunar Kirin Puffle', short: 'Lunar Kirin', icon: '🌙',
    tier: 'mythic', rarity: 'mythic', rarityLabel: 'Mythic', stars: 6,
    puffleElement: 'Moon', habitatLabel: 'Sacred Bamboo Peaks', habitats: ['starlit', 'sugar'],
    likes: 'Moon Berry', price: 220, titan: 'Moonhorn Sovereign',
    style: { primary: '#EEF0FF', secondary: '#FFFFFF', belly: '#FFFFFF', ear: '#DCE2FF', iris: '#8C9EFF', eyeShadow: '#3F4A8C', leaf: '#B8C4FF', leafGlow: '#E8ECFF', pads: '#E0D8FF' },
    personality: ['🌙 Serene', '✨ Celestial', '🦌 Gentle', '🌌 Dreamy'],
    lore: 'A moon-white sphere with crystal antlers and a halo of sleepy stars. Lunar Kirin Puffles walk on tiptoe across the sky and leave small constellations where they sat.',
    stats: { fluffiness: 96, cuddliness: 90, magic: 98, joy: 90, luck: 94 },
    gene: { name: 'Lunar Grace', icon: '🌙', desc: 'Night games pay +5 coins and energy fades 15% slower.', effect: { nightCoins: 5, energyDecay: 0.85 } },
    traits: [
      { name: 'Crystal Antlers', icon: '🦌', level: 1, bond: 0 },
      { name: 'Star Motes', icon: '✨', level: 5, bond: 10 },
      { name: 'Cloud Step', icon: '☁️', level: 12, bond: 30 },
      { name: 'Serene Wish', icon: '🌠', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Moonfall', icon: '🌙', level: 30, bond: 0 },
      { name: 'Kirin Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_leviathan', element: 'sp_leviathan', name: 'Leviathan Puffle', short: 'Leviathan', icon: '🌊',
    tier: 'mythic', rarity: 'mythic', rarityLabel: 'Mythic', stars: 6,
    puffleElement: 'Water', habitatLabel: 'Abyssal Lagoon', habitats: ['tide', 'reef'],
    likes: 'Crunch Crisps', price: 220, titan: 'Deepcrown Sovereign',
    style: { primary: '#B8E8FF', secondary: '#E4F9FF', belly: '#F6FEFF', ear: '#9FD8F5', iris: '#2E9EC9', eyeShadow: '#1F4A6E', leaf: '#5CC8E8', leafGlow: '#D8F8FF', pads: '#B8E0F0' },
    personality: ['🌊 Deep-voiced', '🐚 Patient', '🪸 Coral-hearted', '🎵 Singer'],
    lore: 'An ocean-blue orb with tiny fins and a coral crown that grows a new branch every birthday. Leviathan Puffles sing to the tide and are convinced the tide sings back.',
    stats: { fluffiness: 94, cuddliness: 86, magic: 96, joy: 88, luck: 86 },
    gene: { name: 'Tidedeep', icon: '🌊', desc: 'Games pay +5 coins and needs fade 10% slower.', effect: { gameCoins: 5, needSlow: 0.9 } },
    traits: [
      { name: 'Tiny Fins', icon: '🐟', level: 1, bond: 0 },
      { name: 'Coral Crown', icon: '🪸', level: 5, bond: 10 },
      { name: 'Water Rings', icon: '💧', level: 12, bond: 30 },
      { name: 'Deep Song', icon: '🎵', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Tidal Roar', icon: '🌊', level: 30, bond: 0 },
      { name: 'Abyss Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_seraph', element: 'sp_seraph', name: 'Celestial Seraph Puffle', short: 'Celestial Seraph', icon: '👼',
    tier: 'mythic', rarity: 'mythic', rarityLabel: 'Mythic', stars: 6,
    puffleElement: 'Light', habitatLabel: 'Celestial Reach', habitats: ['starlit', 'aurora'],
    likes: 'Lava Cookie', price: 225, titan: 'Halo Sovereign',
    style: { primary: '#FFF7E4', secondary: '#FFFFFF', belly: '#FFFFFF', ear: '#FFF0C9', iris: '#FFD166', eyeShadow: '#8A6A1E', leaf: '#FFE08A', leafGlow: '#FFF8DC', pads: '#FFE8D8' },
    personality: ['👼 Gentle', '🌟 Radiant', '🕊️ Peaceful', '🎶 Humming'],
    lore: 'A pure white puffball ringed by six small wings and a warm halo. Celestial Seraph Puffles hum in their sleep, and the whole nest sleeps better for it.',
    stats: { fluffiness: 98, cuddliness: 94, magic: 98, joy: 96, luck: 90 },
    gene: { name: 'Halo Song', icon: '👼', desc: 'Pets build +20% bond and joy fades 12% slower.', effect: { petBond: 1.2, joyMod: 0.88 } },
    traits: [
      { name: 'Six Wings', icon: '🪶', level: 1, bond: 0 },
      { name: 'Floating Halo', icon: '😇', level: 5, bond: 10 },
      { name: 'Golden Glow', icon: '🌟', level: 12, bond: 30 },
      { name: 'Choir Hum', icon: '🎶', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Ascension', icon: '🕊️', level: 30, bond: 0 },
      { name: 'Seraph Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_voiddragon', element: 'sp_voiddragon', name: 'Void Dragon Puffle', short: 'Void Dragon', icon: '🌌',
    tier: 'secret', rarity: 'secret', rarityLabel: 'Secret', stars: 7,
    puffleElement: 'Void', habitatLabel: 'Shadow Rift', habitats: ['night', 'starlit'],
    likes: 'Star Pop', price: 280, titan: 'Nullstar Sovereign',
    style: { primary: '#3A3466', secondary: '#6B5FD8', belly: '#8C7FF0', ear: '#2E2A57', iris: '#7AFFD8', eyeShadow: '#0E0A24', leaf: '#B18CFF', leafGlow: '#E8DCFF', pads: '#8C7FF0' },
    personality: ['🌌 Cosmic', '🐉 Hungry', '🌑 Quiet', '✨ Star-touched'],
    lore: 'A midnight sphere with galaxy fur and two small horns full of stars. Void Dragon Puffles swallowed a piece of the sky once and have been politely carrying it around ever since.',
    stats: { fluffiness: 96, cuddliness: 82, magic: 100, joy: 86, luck: 96 },
    gene: { name: 'Nullstar', icon: '🌌', desc: 'Night games pay +6 coins and XP gains +12%.', effect: { nightCoins: 6, xp: 1.12 } },
    traits: [
      { name: 'Void Horns', icon: '🐉', level: 1, bond: 0 },
      { name: 'Galaxy Fur', icon: '🌌', level: 5, bond: 10 },
      { name: 'Star Orbit', icon: '✨', level: 12, bond: 30 },
      { name: 'Quiet Hunger', icon: '🕳️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dark Nova', icon: '💥', level: 30, bond: 0 },
      { name: 'Void Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_eclipse', element: 'sp_eclipse', name: 'Eclipse Sovereign Puffle', short: 'Eclipse', icon: '🌗',
    tier: 'secret', rarity: 'divine', rarityLabel: 'Divine', stars: 10,
    puffleElement: 'Light', habitatLabel: 'Eclipse Throne', habitats: ['starlit', 'night'],
    likes: 'Lava Cookie', price: 320, titan: 'Eclipse Archon',
    style: { primary: '#FFE9B8', secondary: '#DCE4F5', belly: '#FFFFFF', ear: '#FFD98A', iris: '#FFD166', eyeShadow: '#5A4A6E', leaf: '#C9B8F0', leafGlow: '#FFF2C4', pads: '#E8D8FF' },
    personality: ['🌞 Radiant', '🌙 Serene', '👑 Sovereign', '⚖️ Balanced'],
    lore: 'Half sun-gold fur, half moon-silver fur, and a crown that floats just above the fluff. Eclipse Sovereign Puffles are calm, enormous, and absolutely certain that both halves of the day belong to them.',
    stats: { fluffiness: 100, cuddliness: 94, magic: 100, joy: 98, luck: 100 },
    gene: { name: 'Twin Dawn', icon: '🌗', desc: 'Day and night games pay +4 coins and XP gains +10%.', effect: { dayCoins: 4, nightCoins: 4, xp: 1.1 } },
    traits: [
      { name: 'Sunhalf Fur', icon: '🌞', level: 1, bond: 0 },
      { name: 'Moonhalf Fur', icon: '🌙', level: 5, bond: 10 },
      { name: 'Floating Crown', icon: '👑', level: 12, bond: 30 },
      { name: 'Twin Gaze', icon: '⚖️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Perfect Eclipse', icon: '🌗', level: 30, bond: 0 },
      { name: 'Sovereign Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  /* The elemental line: one species per base element, then the hybrids that
     combine two, the mythic hybrids, and the creator tier. Each carries its
     spec's passive, two actives and ultimate as bond traits, and its special
     trait as the first unlock. */
  {
    key: 'sp_fire', element: 'sp_fire', name: 'Fire Puffle', short: 'Fire', icon: '🔥',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Fire', habitatLabel: 'Emberpeak Highlands', habitats: ['emberpeak', 'stoneheart'],
    likes: 'Star Pop', price: 130, titan: 'Inferno Monarch',
    style: { primary: '#D2354B', secondary: '#FFC94D', belly: '#FFE7D0', ear: '#E8596C', iris: '#FF9A3C', eyeShadow: '#5A0F1E', leaf: '#FF6B4A', leafGlow: '#FFD98A', pads: '#F7B4A0' },
    personality: ['🔥 Passionate', '💥 Bold', '🫧 Warm', '🎯 Driven'],
    lore: 'Crimson fur with a gold belly and a crest that smoulders when it is pleased. A Fire Puffle burns brighter the closer it gets to trouble, which is also the closest it gets to you.',
    stats: { fluffiness: 74, cuddliness: 66, magic: 88, joy: 90, luck: 58 },
    gene: { name: 'Flame Body', icon: '🔥', desc: 'Day games pay +3 coins and joy fades 6% slower.', effect: { dayCoins: 3, joyMod: 0.94 } },
    traits: [
      { name: 'Flame Body', icon: '🔥', level: 1, bond: 0 },
      { name: 'Ember Burst', icon: '💥', level: 5, bond: 10 },
      { name: 'Fire Dash', icon: '🏃', level: 12, bond: 30 },
      { name: 'Inferno Nova', icon: '☄️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Low-HP Blaze', icon: '❤️‍🔥', level: 30, bond: 0 },
      { name: 'Inferno Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_water', element: 'sp_water', name: 'Water Puffle', short: 'Water', icon: '🌊',
    tier: 'uncommon', rarity: 'uncommon', rarityLabel: 'Uncommon', stars: 2,
    puffleElement: 'Water', habitatLabel: 'Crystal Tide Coast', habitats: ['crystaltide', 'auroraglacier'],
    likes: 'Moon Berry', price: 100, titan: 'Tsunami Warden',
    style: { primary: '#1E6FA8', secondary: '#7FE3E0', belly: '#D8F7FF', ear: '#3E93C8', iris: '#8FF2E4', eyeShadow: '#0E3A5C', leaf: '#5ED0C8', leafGlow: '#BFFAF2', pads: '#A8E6F5' },
    personality: ['🌊 Calm', '🫧 Gentle', '💙 Steady', '🐚 Patient'],
    lore: 'Ocean-blue fur that never quite dries, with aqua ripples along the belly. Water Puffles hum to themselves in the bath and heal a little faster every time it rains.',
    stats: { fluffiness: 84, cuddliness: 88, magic: 76, joy: 82, luck: 66 },
    gene: { name: 'Water Veil', icon: '💧', desc: 'Bond grows 15% faster and needs slow by 10%.', effect: { petBond: 1.15, needSlow: 1.1 } },
    traits: [
      { name: 'Water Veil', icon: '💧', level: 1, bond: 0 },
      { name: 'Splash Cannon', icon: '💦', level: 5, bond: 10 },
      { name: 'Healing Rain', icon: '🌧️', level: 12, bond: 30 },
      { name: 'Tsunami Wave', icon: '🌊', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Tidal Recovery', icon: '🫧', level: 30, bond: 0 },
      { name: 'Deep Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_nature', element: 'sp_nature', name: 'Nature Puffle', short: 'Nature', icon: '🌿',
    tier: 'uncommon', rarity: 'uncommon', rarityLabel: 'Uncommon', stars: 2,
    puffleElement: 'Nature', habitatLabel: 'Bloomroot Valley', habitats: ['bloomroot', 'worldheart'],
    likes: 'Moon Berry', price: 110, titan: 'Worldtree Guardian',
    style: { primary: '#2E9E5B', secondary: '#A8E06A', belly: '#F2FFE4', ear: '#57BE7C', iris: '#F7D34A', eyeShadow: '#14512F', leaf: '#8FD46B', leafGlow: '#D8FFB0', pads: '#F4C9D4' },
    personality: ['🌿 Grounded', '🌸 Kind', '🍃 Easygoing', '🐝 Busy'],
    lore: 'Emerald fur with leaf-green tips that grow a new sprout every birthday. Nature Puffles nap in flowerbeds and wake up with bees politely waiting for them to move.',
    stats: { fluffiness: 88, cuddliness: 84, magic: 72, joy: 86, luck: 74 },
    gene: { name: 'Green Thumb', icon: '🌱', desc: 'Gifts arrive 12% sooner and joy fades 8% slower.', effect: { giftSpeed: 1.12, joyMod: 0.92 } },
    traits: [
      { name: "Nature's Blessing", icon: '🌱', level: 1, bond: 0 },
      { name: 'Vine Whip', icon: '🌿', level: 5, bond: 10 },
      { name: 'Bloom Heal', icon: '🌸', level: 12, bond: 30 },
      { name: 'Worldtree Awakening', icon: '🌳', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Forest Healing', icon: '🍃', level: 30, bond: 0 },
      { name: 'Grove Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_lightning', element: 'sp_lightning', name: 'Lightning Puffle', short: 'Lightning', icon: '⚡',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Lightning', habitatLabel: 'Thundercloud Heights', habitats: ['thundercloud', 'emberpeak'],
    likes: 'Star Pop', price: 140, titan: 'Stormbreaker Prime',
    style: { primary: '#F8D33A', secondary: '#59C8FF', belly: '#FFFBD8', ear: '#FFE873', iris: '#3EA9FF', eyeShadow: '#7A5A00', leaf: '#FFE873', leafGlow: '#BFEFFF', pads: '#E8D8A0' },
    personality: ['⚡ Restless', '💥 Loud', '🎮 Competitive', '🩵 Loyal'],
    lore: 'Electric yellow fur with blue sparks caught in the curls. A Lightning Puffle cannot walk anywhere, only arrive, and it always arrives slightly singed.',
    stats: { fluffiness: 70, cuddliness: 62, magic: 86, joy: 94, luck: 62 },
    gene: { name: 'Charged Fur', icon: '⚡', desc: 'XP gains +12% and games pay +3 coins.', effect: { xp: 1.12, gameCoins: 3 } },
    traits: [
      { name: 'Charged Fur', icon: '⚡', level: 1, bond: 0 },
      { name: 'Spark Bolt', icon: '🌩️', level: 5, bond: 10 },
      { name: 'Thunder Dash', icon: '🏃', level: 12, bond: 30 },
      { name: 'Stormbreaker', icon: '🌪️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Static Speed', icon: '👟', level: 30, bond: 0 },
      { name: 'Volt Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_ice', element: 'sp_ice', name: 'Ice Puffle', short: 'Ice', icon: '❄️',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Ice', habitatLabel: 'Aurora Glacier', habitats: ['auroraglacier', 'prismcaverns'],
    likes: 'Snow Cone', price: 135, titan: 'Aurora Warden',
    style: { primary: '#BFE6FF', secondary: '#D9E2EC', belly: '#F5FBFF', ear: '#D6EEFF', iris: '#7FB8D8', eyeShadow: '#3A6B86', leaf: '#A8D8F0', leafGlow: '#EAF8FF', pads: '#D8E8F2' },
    personality: ['❄️ Cool', '🧊 Quiet', '✨ Precise', '🩵 Steady'],
    lore: 'Frost-blue fur with silver tips that frost over when it sleeps. Ice Puffles are unbothered by cold, heat, or being told they are cold.',
    stats: { fluffiness: 82, cuddliness: 70, magic: 80, joy: 74, luck: 70 },
    gene: { name: 'Frozen Core', icon: '❄️', desc: 'Energy fades 10% slower and needs slow by 8%.', effect: { energyDecay: 0.9, needSlow: 1.08 } },
    traits: [
      { name: 'Frozen Core', icon: '🧊', level: 1, bond: 0 },
      { name: 'Ice Shard', icon: '❄️', level: 5, bond: 10 },
      { name: 'Frost Armor', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Aurora Blizzard', icon: '🌌', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Freeze Chance', icon: '🧊', level: 30, bond: 0 },
      { name: 'Glacier Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_air', element: 'sp_air', name: 'Air Puffle', short: 'Air', icon: '🌪️',
    tier: 'common', rarity: 'common', rarityLabel: 'Common', stars: 1,
    puffleElement: 'Air', habitatLabel: 'Whisperwind Plains', habitats: ['whisperwind', 'celestial'],
    likes: 'Cloud Cupcake', price: 80, titan: 'Tempest Sovereign',
    style: { primary: '#BFE9FF', secondary: '#FFFFFF', belly: '#F7FDFF', ear: '#D8F2FF', iris: '#6FC8EE', eyeShadow: '#2F6E8A', leaf: '#9FDDF5', leafGlow: '#E8FBFF', pads: '#E0F2FA' },
    personality: ['🌪️ Flighty', '☁️ Dreamy', '🍃 Light', '✨ Curious'],
    lore: 'Sky-blue fur that weighs almost nothing and floats a finger-width off the ground on windy days. Air Puffles lose track of conversations, rooms, and occasionally the floor.',
    stats: { fluffiness: 90, cuddliness: 72, magic: 66, joy: 84, luck: 78 },
    gene: { name: 'Wind Glide', icon: '🍃', desc: 'Gifts arrive 15% sooner and energy fades 8% slower.', effect: { giftSpeed: 1.15, energyDecay: 0.92 } },
    traits: [
      { name: 'Wind Glide', icon: '🍃', level: 1, bond: 0 },
      { name: 'Tornado Toss', icon: '🌪️', level: 5, bond: 10 },
      { name: 'Gust Dash', icon: '💨', level: 12, bond: 30 },
      { name: 'Tempest Fury', icon: '🌬️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Light Step', icon: '🪶', level: 30, bond: 0 },
      { name: 'Sky Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_earth', element: 'sp_earth', name: 'Earth Puffle', short: 'Earth', icon: '🌱',
    tier: 'common', rarity: 'common', rarityLabel: 'Common', stars: 1,
    puffleElement: 'Earth', habitatLabel: 'Stoneheart Canyon', habitats: ['stoneheart', 'bloomroot'],
    likes: 'Honeycomb Cake', price: 75, titan: 'Titan Smash Prime',
    style: { primary: '#8C5A33', secondary: '#E0A54A', belly: '#F7E6C8', ear: '#A8703F', iris: '#D9A441', eyeShadow: '#3F2410', leaf: '#C08A4A', leafGlow: '#FFDFA8', pads: '#D8B08A' },
    personality: ['🌱 Patient', '🪨 Sturdy', '🍯 Warm', '🕰️ Slow'],
    lore: 'Brown fur with amber patches and paws that leave little craters in soft ground. Earth Puffles are the calmest creature in the hollow until a snack is late.',
    stats: { fluffiness: 86, cuddliness: 90, magic: 58, joy: 76, luck: 60 },
    gene: { name: 'Stone Skin', icon: '🪨', desc: 'Bond grows 15% faster and energy fades 6% slower.', effect: { bond: 1.15, energyDecay: 0.94 } },
    traits: [
      { name: 'Stone Skin', icon: '🪨', level: 1, bond: 0 },
      { name: 'Rock Throw', icon: '🪨', level: 5, bond: 10 },
      { name: 'Earthquake Step', icon: '💥', level: 12, bond: 30 },
      { name: 'Titan Smash', icon: '🌋', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Grounded Guard', icon: '🛡️', level: 30, bond: 0 },
      { name: 'Bedrock Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_light', element: 'sp_light', name: 'Light Puffle', short: 'Light', icon: '☀️',
    tier: 'uncommon', rarity: 'uncommon', rarityLabel: 'Uncommon', stars: 2,
    puffleElement: 'Light', habitatLabel: 'Celestial Meadows', habitats: ['celestial', 'worldheart'],
    likes: 'Lava Cookie', price: 115, titan: 'Solaris Judgement',
    style: { primary: '#FFF7E8', secondary: '#FFC94D', belly: '#FFFFFF', ear: '#FFF0D0', iris: '#FFB800', eyeShadow: '#7A5A11', leaf: '#FFE1A0', leafGlow: '#FFF6D8', pads: '#FFE8D8' },
    personality: ['☀️ Bright', '💛 Kind', '✨ Hopeful', '🕊️ Gentle'],
    lore: 'Warm white fur edged in gold, and a glow that never quite switches off at night. Light Puffles sit beside whoever looks saddest and simply stay there.',
    stats: { fluffiness: 92, cuddliness: 96, magic: 78, joy: 92, luck: 80 },
    gene: { name: 'Holy Aura', icon: '✨', desc: 'Bond grows 20% faster and bond needs slow by 10%.', effect: { bond: 1.2, petBond: 1.1 } },
    traits: [
      { name: 'Holy Aura', icon: '✨', level: 1, bond: 0 },
      { name: 'Light Beam', icon: '🔆', level: 5, bond: 10 },
      { name: 'Blessing Pulse', icon: '💛', level: 12, bond: 30 },
      { name: 'Solaris Judgement', icon: '☀️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Ally Mending', icon: '🕊️', level: 30, bond: 0 },
      { name: 'Dawn Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_shadow', element: 'sp_shadow', name: 'Shadow Puffle', short: 'Shadow', icon: '🌑',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Shadow', habitatLabel: 'Shadowveil Woods', habitats: ['shadowveil', 'prismcaverns'],
    likes: 'Moon Berry', price: 145, titan: 'Umbra Eclipse',
    style: { primary: '#4A2B6B', secondary: '#140E1F', belly: '#8A6BB0', ear: '#5C3A80', iris: '#C9A0FF', eyeShadow: '#0B0812', leaf: '#7A54A8', leafGlow: '#C9A0FF', pads: '#6B4A8A' },
    personality: ['🌑 Quiet', '🖤 Loyal', '🕯️ Watchful', '😼 Smug'],
    lore: 'Purple-black fur that drinks the light around it, leaving only two violet eyes. Shadow Puffles follow you room to room without ever being seen doing it.',
    stats: { fluffiness: 80, cuddliness: 74, magic: 92, joy: 68, luck: 72 },
    gene: { name: 'Shadow Cloak', icon: '🌑', desc: 'Night games pay +5 coins and chats pay +3.', effect: { nightCoins: 5, chatCoins: 3 } },
    traits: [
      { name: 'Shadow Cloak', icon: '🌑', level: 1, bond: 0 },
      { name: 'Dark Slash', icon: '🗡️', level: 5, bond: 10 },
      { name: 'Night Drift', icon: '🌘', level: 12, bond: 30 },
      { name: 'Umbra Eclipse', icon: '🌑', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Unseen Step', icon: '👣', level: 30, bond: 0 },
      { name: 'Dusk Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_crystal', element: 'sp_crystal', name: 'Crystal Puffle', short: 'Crystal', icon: '💎',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Crystal', habitatLabel: 'Prism Caverns', habitats: ['prismcaverns', 'shadowveil'],
    likes: 'Lava Cookie', price: 150, titan: 'Celestial Prism Storm',
    style: { primary: '#F4A8D8', secondary: '#B8E8FF', belly: '#FFF0FA', ear: '#FBC8E4', iris: '#B98CFF', eyeShadow: '#7A2E5C', leaf: '#A8E8FF', leafGlow: '#FFD8F0', pads: '#FFD8EC' },
    personality: ['💎 Sparkly', '🔮 Mysterious', '✨ Vain', '🌈 Playful'],
    lore: 'Pink fur shot through with rainbow refraction, so a Crystal Puffle throws little spectra across the room when it walks. They know exactly how good that looks.',
    stats: { fluffiness: 84, cuddliness: 80, magic: 94, joy: 82, luck: 88 },
    gene: { name: 'Crystal Shield', icon: '💎', desc: 'Games pay +4 coins and XP gains +8%.', effect: { gameCoins: 4, xp: 1.08 } },
    traits: [
      { name: 'Crystal Shield', icon: '💎', level: 1, bond: 0 },
      { name: 'Prism Shot', icon: '🌈', level: 5, bond: 10 },
      { name: 'Gem Armor', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Celestial Prism Storm', icon: '✨', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Magic Reflect', icon: '🔮', level: 30, bond: 0 },
      { name: 'Prism Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_plasma', element: 'sp_plasma', name: 'Plasma Puffle', short: 'Plasma', icon: '🔆',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Plasma', habitatLabel: 'Emberpeak Highlands', habitats: ['emberpeak', 'thundercloud'],
    likes: 'Star Pop', price: 175, titan: 'Solar Overload Prime',
    style: { primary: '#FF7A2E', secondary: '#FFD35A', belly: '#FFE8C8', ear: '#FF9A5A', iris: '#FFE873', eyeShadow: '#7A2A00', leaf: '#FFB347', leafGlow: '#FFF0B8', pads: '#FFC8A0' },
    personality: ['🔆 Intense', '⚡ Fast', '🔥 Fierce', '🎆 Showy'],
    lore: 'Neon-orange fur crackling with gold lightning, the first hybrid of fire and storm. Plasma Puffles leave scorch marks in the shape of their own paw prints.',
    stats: { fluffiness: 76, cuddliness: 64, magic: 96, joy: 92, luck: 70 },
    gene: { name: 'Plasma Core', icon: '🔆', desc: 'Games pay +5 coins and XP gains +12%.', effect: { gameCoins: 5, xp: 1.12 } },
    traits: [
      { name: 'Plasma Burst', icon: '💥', level: 1, bond: 0 },
      { name: 'Lightning Flame Dash', icon: '🏃', level: 5, bond: 10 },
      { name: 'Solar Overload', icon: '☀️', level: 12, bond: 30 },
      { name: 'Arc Nova', icon: '🌩️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Overcharge', icon: '⚡', level: 30, bond: 0 },
      { name: 'Plasma Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_frostwave', element: 'sp_frostwave', name: 'Frostwave Puffle', short: 'Frostwave', icon: '🌊',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Frostwave', habitatLabel: 'Aurora Glacier', habitats: ['auroraglacier', 'crystaltide'],
    likes: 'Snow Cone', price: 180, titan: 'Arctic Tsunami Prime',
    style: { primary: '#7FD8F0', secondary: '#BFF7F0', belly: '#EAFEFF', ear: '#A8E8F5', iris: '#4FC8D8', eyeShadow: '#1E5A6B', leaf: '#8FE8E0', leafGlow: '#D8FFFA', pads: '#C8F0F5' },
    personality: ['🌊 Serene', '🧊 Cool', '🎐 Musical', '🩵 Deep'],
    lore: 'Crystal-blue fur that ripples like open water and freezes into little waves where it sits. Frostwave Puffles sing in a register only other water types can hear.',
    stats: { fluffiness: 88, cuddliness: 82, magic: 90, joy: 78, luck: 74 },
    gene: { name: 'Frozen Tide', icon: '🌊', desc: 'Needs slow by 12% and energy fades 10% slower.', effect: { needSlow: 1.12, energyDecay: 0.9 } },
    traits: [
      { name: 'Frozen Torrent', icon: '🌊', level: 1, bond: 0 },
      { name: 'Glacier Wave', icon: '🧊', level: 5, bond: 10 },
      { name: 'Arctic Tsunami', icon: '🌊', level: 12, bond: 30 },
      { name: 'Icewater Crown', icon: '👑', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Snowmelt Mend', icon: '🫧', level: 30, bond: 0 },
      { name: 'Tidefrost Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_bloomlight', element: 'sp_bloomlight', name: 'Bloomlight Puffle', short: 'Bloomlight', icon: '🌸',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Bloomlight', habitatLabel: 'Bloomroot Valley', habitats: ['bloomroot', 'celestial'],
    likes: 'Honeycomb Cake', price: 185, titan: 'Paradise Awakening Prime',
    style: { primary: '#3FAE6B', secondary: '#FFF6D8', belly: '#FFFDF0', ear: '#6BD08F', iris: '#FFD35A', eyeShadow: '#14512F', leaf: '#A8E06A', leafGlow: '#FFF0B8', pads: '#FFE8D8' },
    personality: ['🌸 Nurturing', '☀️ Cheerful', '🌿 Patient', '✨ Gracious'],
    lore: 'Emerald fur with gold-lit flowers growing along the spine. Bloomlight Puffles leave a faint smell of cut grass and warm honey wherever they sleep.',
    stats: { fluffiness: 94, cuddliness: 90, magic: 84, joy: 94, luck: 82 },
    gene: { name: 'Sunbloom', icon: '🌸', desc: 'Gifts arrive 20% sooner and bond grows 10% faster.', effect: { giftSpeed: 1.2, bond: 1.1 } },
    traits: [
      { name: 'Solar Bloom', icon: '🌻', level: 1, bond: 0 },
      { name: 'Healing Garden', icon: '🌿', level: 5, bond: 10 },
      { name: 'Paradise Awakening', icon: '🌺', level: 12, bond: 30 },
      { name: 'Golden Canopy', icon: '🌳', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Petal Mending', icon: '🌸', level: 30, bond: 0 },
      { name: 'Bloom Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_voidcrystal', element: 'sp_voidcrystal', name: 'Void Crystal Puffle', short: 'Void Crystal', icon: '🔮',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Voidcrystal', habitatLabel: 'Shadowveil Woods', habitats: ['shadowveil', 'prismcaverns'],
    likes: 'Lava Cookie', price: 215, titan: 'Void Collapse Prime',
    style: { primary: '#2A1A3F', secondary: '#9A5CFF', belly: '#4A2E6B', ear: '#3A2454', iris: '#D9A0FF', eyeShadow: '#0B0812', leaf: '#6B3FA8', leafGlow: '#C9A0FF', pads: '#5A3A80' },
    personality: ['🔮 Enigmatic', '🌑 Still', '💜 Proud', '🕳️ Hungry'],
    lore: 'Black-purple fur with amethyst shards orbiting an inch above the fluff. Void Crystal Puffles are ancient, patient, and absolutely certain the room is theirs.',
    stats: { fluffiness: 86, cuddliness: 70, magic: 100, joy: 72, luck: 84 },
    gene: { name: 'Prism Rift', icon: '🔮', desc: 'Night games pay +6 coins and XP gains +14%.', effect: { nightCoins: 6, xp: 1.14 } },
    traits: [
      { name: 'Crystal Rift', icon: '💠', level: 1, bond: 0 },
      { name: 'Shadow Prism', icon: '🔮', level: 5, bond: 10 },
      { name: 'Void Collapse', icon: '🕳️', level: 12, bond: 30 },
      { name: 'Null Shards', icon: '💎', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dimensional Step', icon: '🌌', level: 30, bond: 0 },
      { name: 'Rift Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_titanroot', element: 'sp_titanroot', name: 'Titanroot Puffle', short: 'Titanroot', icon: '🌳',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Titanroot', habitatLabel: 'Bloomroot Valley', habitats: ['bloomroot', 'stoneheart'],
    likes: 'Honeycomb Cake', price: 220, titan: "Worldtree Colossus Prime",
    style: { primary: '#4E7A3A', secondary: '#A8703F', belly: '#E8DCC0', ear: '#6B9450', iris: '#D9A441', eyeShadow: '#22381A', leaf: '#7FB35A', leafGlow: '#D8FFB0', pads: '#C8A882' },
    personality: ['🌳 Immovable', '🪵 Patient', '🍯 Warm', '🛡️ Protective'],
    lore: 'Moss-green fur threaded with amber roots that grow straight through gemstone plating. Titanroot Puffles take a decade to cross a room and arrive exactly on time.',
    stats: { fluffiness: 96, cuddliness: 88, magic: 86, joy: 80, luck: 74 },
    gene: { name: 'Deep Root', icon: '🌱', desc: 'Bond grows 20% faster and energy fades 15% slower.', effect: { bond: 1.2, energyDecay: 0.85 } },
    traits: [
      { name: 'Living Roots', icon: '🌱', level: 1, bond: 0 },
      { name: "Earth's Embrace", icon: '🪨', level: 5, bond: 10 },
      { name: 'Worldtree Colossus', icon: '🌳', level: 12, bond: 30 },
      { name: 'Gemstone Bark', icon: '💎', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Root Ward', icon: '🛡️', level: 30, bond: 0 },
      { name: 'Colossus Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_abyssal', element: 'sp_abyssal', name: 'Abyssal Tide Puffle', short: 'Abyssal Tide', icon: '🌊',
    tier: 'mythic', rarity: 'mythic', rarityLabel: 'Mythic', stars: 6,
    puffleElement: 'Abyssal', habitatLabel: 'Crystal Tide Coast', habitats: ['crystaltide', 'shadowveil'],
    likes: 'Moon Berry', price: 300, titan: 'Abyssal Singularity Prime',
    style: { primary: '#0E2E4A', secondary: '#5A2A7A', belly: '#1A3A52', ear: '#12354F', iris: '#7FE8FF', eyeShadow: '#040C16', leaf: '#2A6B8A', leafGlow: '#8FE8FF', pads: '#1E4055' },
    personality: ['🌊 Ancient', '🌑 Silent', '🫧 Vast', '✨ Patient'],
    lore: 'Deep-ocean blue bleeding into void purple, with eyes that glow like something far below the light. Abyssal Puffles have been around longer than the hollow and see no reason to mention it.',
    stats: { fluffiness: 88, cuddliness: 74, magic: 100, joy: 66, luck: 88 },
    gene: { name: 'Abyssal Pull', icon: '🌊', desc: 'Night games pay +7 coins and chats pay +4.', effect: { nightCoins: 7, chatCoins: 4 } },
    traits: [
      { name: 'Abyssal Gaze', icon: '👁️', level: 1, bond: 0 },
      { name: 'Trench Surge', icon: '🌊', level: 5, bond: 10 },
      { name: 'Singularity Coil', icon: '🌀', level: 12, bond: 30 },
      { name: 'Abyssal Singularity', icon: '🌌', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Deep Pressure', icon: '🫧', level: 30, bond: 0 },
      { name: 'Trench Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_celestialprism', element: 'sp_celestialprism', name: 'Celestial Prism Puffle', short: 'Celestial Prism', icon: '💠',
    tier: 'mythic', rarity: 'mythic', rarityLabel: 'Mythic', stars: 6,
    puffleElement: 'Celestial', habitatLabel: 'Celestial Meadows', habitats: ['celestial', 'prismcaverns'],
    likes: 'Lava Cookie', price: 320, titan: 'Cosmic Prism Storm Prime',
    style: { primary: '#B8A8FF', secondary: '#FFD35A', belly: '#FFF3FF', ear: '#C9C0FF', iris: '#6FC8FF', eyeShadow: '#4A2E7A', leaf: '#A8E8FF', leafGlow: '#FFF0B8', pads: '#E8D8FF' },
    personality: ['💠 Radiant', '⚡ Precise', '🌌 Serene', '✨ Grand'],
    lore: 'Rainbow-crystal fur crackling with gold lightning, wings of floating shard-light folded neatly against its back. Celestial Prism Puffles are what a thunderstorm looks like when it is being polite.',
    stats: { fluffiness: 92, cuddliness: 78, magic: 100, joy: 86, luck: 94 },
    gene: { name: 'Prism Charge', icon: '💠', desc: 'XP gains +18% and games pay +6 coins.', effect: { xp: 1.18, gameCoins: 6 } },
    traits: [
      { name: 'Shard Wings', icon: '💠', level: 1, bond: 0 },
      { name: 'Prism Lance', icon: '⚡', level: 5, bond: 10 },
      { name: 'Heavenly Arc', icon: '🌩️', level: 12, bond: 30 },
      { name: 'Cosmic Prism Storm', icon: '🌌', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Light Refraction', icon: '✨', level: 30, bond: 0 },
      { name: 'Prism Halo', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_lifeheart', element: 'sp_lifeheart', name: 'Lifeheart Puffle', short: 'Lifeheart', icon: '🌺',
    tier: 'mythic', rarity: 'mythic', rarityLabel: 'Mythic', stars: 6,
    puffleElement: 'Lifeheart', habitatLabel: 'Worldheart Tree', habitats: ['worldheart', 'bloomroot'],
    likes: 'Honeycomb Cake', price: 340, titan: 'Genesis Bloom Prime',
    style: { primary: '#3FAE6B', secondary: '#FFD35A', belly: '#FFFDF0', ear: '#7FD39A', iris: '#F4A8D8', eyeShadow: '#14512F', leaf: '#A8E06A', leafGlow: '#FFF0B8', pads: '#FFD8EC' },
    personality: ['🌺 Devoted', '☀️ Warm', '💗 Gentle', '🌱 Hopeful'],
    lore: 'Emerald fur blooming with crystal-pink flowers that open when it is happy. Lifeheart Puffles are said to have grown the first garden in the hollow, and they still water it.',
    stats: { fluffiness: 98, cuddliness: 100, magic: 94, joy: 96, luck: 90 },
    gene: { name: 'Heartbloom', icon: '🌺', desc: 'Bond grows 25% faster and gifts arrive 25% sooner.', effect: { bond: 1.25, giftSpeed: 1.25 } },
    traits: [
      { name: 'Bloom Pulse', icon: '💗', level: 1, bond: 0 },
      { name: 'Crystal Petal', icon: '🌸', level: 5, bond: 10 },
      { name: 'Garden Warden', icon: '🌿', level: 12, bond: 30 },
      { name: 'Genesis Bloom', icon: '🌺', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Lifebond', icon: '💞', level: 30, bond: 0 },
      { name: 'Heart Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_omnitype', element: 'sp_omnitype', name: 'Omnitype Sprite Puffle', short: 'Omnitype', icon: '🌌',
    tier: 'creator', rarity: 'creator', rarityLabel: 'Creator', stars: 11,
    puffleElement: 'Omni', habitatLabel: 'Genesis Core', habitats: ['genesiscore', 'worldheart'],
    likes: 'Lava Cookie', price: 600, titan: 'Genesis Ascension Ascendant',
    style: { primary: '#8B6FE8', secondary: '#FFD35A', belly: '#F0E8FF', ear: '#F4A8D8', iris: '#FFD35A', eyeShadow: '#2A1A54', leaf: '#8FE0A8', leafGlow: '#FFF0B8', pads: '#FFD8F0' },
    personality: ['🌌 Boundless', '✨ Divine', '🪐 Ancient', '☁️ Gentle'],
    lore: 'Aurora fur with nebula accents drifting through it, and every element turning slowly around the fluff like weather around a small warm planet. Omnitype Sprite Puffles are the ones the other elements listen to.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 100 },
    gene: { name: 'Master of Elements', icon: '🌌', desc: 'XP gains +30% and day and night games pay +8 coins.', effect: { xp: 1.3, dayCoins: 8, nightCoins: 8 } },
    traits: [
      { name: 'Origin Pulse', icon: '🌌', level: 1, bond: 0 },
      { name: 'Elemental Chorus', icon: '🎼', level: 5, bond: 10 },
      { name: 'Aurora Mantle', icon: '🌈', level: 12, bond: 30 },
      { name: 'Genesis Ascension', icon: '✨', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Creator Authority', icon: '👑', level: 30, bond: 0 },
      { name: 'Nebula Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_signal', element: 'sp_signal', name: 'Signal Puffle', short: 'Signal', icon: '📡',
    tier: 'ultra', rarity: 'ultra', rarityLabel: 'Ultra', stars: 7,
    puffleElement: 'Signal', habitatLabel: 'Signal Spire', habitats: ['aurora', 'grove'],
    likes: 'Star Pop', price: 1450, titan: 'Carrier Wave Sovereign',
    style: { primary: '#CFF6FF', secondary: '#8FE8FF', belly: '#F4FEFF', ear: '#B6F2FF', iris: '#3FA9D8', eyeShadow: '#124A63', leaf: '#7FE3D0', leafGlow: '#DFFFF8', pads: '#FFD7E6' },
    personality: ['📡 Broadcasting', '⚡ Overcharged', '💠 Clear', '☁️ Gentle'],
    lore: "Signal Puffles hum at a frequency only the Hollow\'s older lamps answer. Their fluff carries a standing wave, so their curls never quite settle and the air around them tastes faintly of rain. They find lost things by listening for the room they are in.",
    stats: { fluffiness: 94, cuddliness: 88, magic: 97, joy: 90, luck: 92 },
    gene: { name: 'Carrier Wave', icon: '📡', desc: 'Tuned to the right frequency: XP gains +16% and energy fades 10% slower.', effect: { xp: 1.16, energyMod: 0.9 } },
    traits: [
      { name: 'Frequency Hum', icon: '📡', level: 1, bond: 0 },
      { name: 'Clear Channel', icon: '💠', level: 5, bond: 10 },
      { name: 'Signal Boost', icon: '📢', level: 12, bond: 30 },
      { name: 'Quiet Carrier', icon: '☁️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Crystal Broadcast', icon: '📡', level: 30, bond: 0 },
      { name: 'Spire Sovereign', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_overdrive', element: 'sp_overdrive', name: 'Overdrive Puffle', short: 'Overdrive', icon: '⚡',
    tier: 'ultra', rarity: 'ultra', rarityLabel: 'Ultra', stars: 7,
    puffleElement: 'Overdrive', habitatLabel: 'Overclock Warren', habitats: ['grove', 'biome-ice'],
    likes: 'Cloud Cupcake', price: 1550, titan: 'Redline Sovereign',
    style: { primary: '#E6DFFF', secondary: '#A9B6FF', belly: '#FBF8FF', ear: '#D6CDFF', iris: '#FFD35A', eyeShadow: '#2A2154', leaf: '#9FE8FF', leafGlow: '#F0FBFF', pads: '#FFD8F0' },
    personality: ['⚡ Relentless', '💜 Driven', '🔮 Overclocked', '☁️ Devoted'],
    lore: "Overdrive Puffles run a little hotter than the rest of the family, and their fur carries a faint lattice of light where the extra energy leaks out. They will not stop until the game is finished, the snack is eaten and the whole room has been checked twice.",
    stats: { fluffiness: 88, cuddliness: 92, magic: 95, joy: 99, luck: 86 },
    gene: { name: 'Redline', icon: '⚡', desc: 'Keeps the pace without the crash: games pay +12 coins and joy fades 12% slower.', effect: { gameCoins: 12, joyMod: 0.88 } },
    traits: [
      { name: 'Fast Start', icon: '⚡', level: 1, bond: 0 },
      { name: 'Hot Lattice', icon: '🔮', level: 5, bond: 10 },
      { name: 'Second Wind', icon: '💨', level: 12, bond: 30 },
      { name: 'Finisher', icon: '🏁', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Redline Aura', icon: '💜', level: 30, bond: 0 },
      { name: 'Overclock Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_pulse', element: 'sp_pulse', name: 'Pulse Puffle', short: 'Pulse', icon: '💠',
    tier: 'ultra', rarity: 'ultra', rarityLabel: 'Ultra', stars: 7,
    puffleElement: 'Pulse', habitatLabel: 'Pulse Garden', habitats: ['aurora', 'sugar'],
    likes: 'Sweet Heart', price: 1500, titan: 'Heartbeat Sovereign',
    style: { primary: '#FFF6D9', secondary: '#FFE08A', belly: '#FFFDF2', ear: '#FFEDB8', iris: '#E8875A', eyeShadow: '#6B3A1E', leaf: '#FFD9A8', leafGlow: '#FFF6E0', pads: '#FFD2DE' },
    personality: ['💠 Steady', '💛 Warm', '✨ Bright', '🌼 Patient'],
    lore: "Pulse Puffles glow in time with whoever is holding them, and their light settles into a slow rhythm when the room is calm. Keepers say a Pulse Puffle is the surest way to know how somebody is really doing.",
    stats: { fluffiness: 96, cuddliness: 99, magic: 90, joy: 94, luck: 88 },
    gene: { name: 'Heartbeat', icon: '💠', desc: 'Settles the whole room: pets build +18% bond and every need fades 8% slower.', effect: { petBond: 1.18, needSlow: 0.92 } },
    traits: [
      { name: 'Steady Glow', icon: '💠', level: 1, bond: 0 },
      { name: 'Warm Rhythm', icon: '💛', level: 5, bond: 10 },
      { name: 'Calm Room', icon: '✨', level: 12, bond: 30 },
      { name: 'Long Beat', icon: '🌼', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Golden Pulse', icon: '✨', level: 30, bond: 0 },
      { name: 'Garden Heart', icon: '👑', level: 45, bond: 90 },
    ],
  },
  /* The Hollow-Born line: one new Sprite Puffle for every rung of the ladder,
     from the moss on the forest floor to the light above it. Each carries its
     own coat colours, so its shell does not need a palette to look new. */
  {
    key: 'sp_mossmallow', element: 'sp_mossmallow', name: 'Mossmallow Puffle', short: 'Mossmallow', icon: '🌿',
    tier: 'common', rarity: 'common', rarityLabel: 'Common', stars: 1,
    puffleElement: 'Moss', habitatLabel: 'Dewmoss Hollow', habitats: ['grove', 'mycelium'],
    likes: 'Cloud Cupcake', price: 70, titan: 'Dewmoss Sovereign',
    style: { primary: '#DDF3C8', secondary: '#F6FFE8', belly: '#FFFDF2', ear: '#C8E8A8', iris: '#7FB35A', eyeShadow: '#33511F', leaf: '#9FDC7A', leafGlow: '#E9FFD2', pads: '#F4D9C8' },
    personality: ['🌿 Grounded', '🍃 Shy', '💧 Dewy', '🌸 Gentle'],
    lore: 'Mossmallow Puffles grow a green coat of soft moss and groom it like hair, which is why they always look faintly windswept. They sleep under fallen leaves, wake at the first drip of dew, and smell like rain for hours afterwards.',
    stats: { fluffiness: 76, cuddliness: 78, magic: 52, joy: 70, luck: 58 },
    gene: { name: 'Dewmoss', icon: '🌿', desc: 'Snacks give +8% XP and needs fade 8% slower.', effect: { snackXp: 1.08, needSlow: 0.92 } },
    traits: [
      { name: 'Moss Nap', icon: '🍃', level: 1, bond: 0 },
      { name: 'Dew Drink', icon: '💧', level: 5, bond: 10 },
      { name: 'Leaf Blanket', icon: '🍂', level: 12, bond: 30 },
      { name: 'Quiet Patch', icon: '🌿', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Hollow Moss', icon: '🌱', level: 30, bond: 0 },
      { name: 'Dewmoss Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_honeybell', element: 'sp_honeybell', name: 'Honeybell Puffle', short: 'Honeybell', icon: '🍯',
    tier: 'uncommon', rarity: 'uncommon', rarityLabel: 'Uncommon', stars: 2,
    puffleElement: 'Honey', habitatLabel: 'Bellflower Hive', habitats: ['sugar', 'grove'],
    likes: 'Honeycomb Cake', price: 90, titan: 'Bellflower Sovereign',
    style: { primary: '#FFD98A', secondary: '#FFF3C9', belly: '#FFFDF4', ear: '#FFE7A8', iris: '#E09A2A', eyeShadow: '#6B4208', leaf: '#FFD166', leafGlow: '#FFF6D2', pads: '#FFD9C8' },
    personality: ['🍯 Sweet', '🐝 Busy', '🔔 Chatty', '🌼 Warm'],
    lore: 'Each ear ends in a tiny bell that rings when a Honeybell is happy, which is often enough that the hive has learned to sleep through it. They carry pollen in their fluff and trade it for snacks with anyone who asks politely.',
    stats: { fluffiness: 82, cuddliness: 84, magic: 60, joy: 86, luck: 64 },
    gene: { name: 'Bell Song', icon: '🔔', desc: 'XP gains +8% and gifts arrive 12% sooner.', effect: { xp: 1.08, giftSpeed: 1.12 } },
    traits: [
      { name: 'Bell Jingle', icon: '🔔', level: 1, bond: 0 },
      { name: 'Pollen Pockets', icon: '🌼', level: 5, bond: 10 },
      { name: 'Hive Hum', icon: '🐝', level: 12, bond: 30 },
      { name: 'Sweet Trade', icon: '🍯', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Bellflower Bloom', icon: '🌷', level: 30, bond: 0 },
      { name: 'Honey Throne', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_glasswing', element: 'sp_glasswing', name: 'Glasswing Puffle', short: 'Glasswing', icon: '🪽',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Glass', habitatLabel: 'Clearwater Steps', habitats: ['tide', 'crystal'],
    likes: 'Warm Soup', price: 110, titan: 'Clearwater Sovereign',
    style: { primary: '#D6F6FF', secondary: '#FFFFFF', belly: '#FFFFFF', ear: '#C2ECFF', iris: '#5AA8D8', eyeShadow: '#1F4A66', leaf: '#8FD8F0', leafGlow: '#EAFBFF', pads: '#E8D8FF' },
    personality: ['🪽 Fragile', '💧 Clear', '✨ Careful', '🫧 Quiet'],
    lore: 'Glasswing fur is translucent at the edges, so the light comes through in pale blue bands. They stand very still on wet stones for minutes at a time, watching the water go by, and startle at the sound of their own name.',
    stats: { fluffiness: 68, cuddliness: 72, magic: 70, joy: 66, luck: 74 },
    gene: { name: 'Clearcoat', icon: '🪽', desc: 'Energy fades 10% slower and games pay +3 coins.', effect: { energyMod: 0.9, gameCoins: 3 } },
    traits: [
      { name: 'Glass Step', icon: '🪽', level: 1, bond: 0 },
      { name: 'Still Water', icon: '💧', level: 5, bond: 10 },
      { name: 'Prism Edge', icon: '✨', level: 12, bond: 30 },
      { name: 'Clear Sight', icon: '🔍', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Ripple Wing', icon: '🌊', level: 30, bond: 0 },
      { name: 'Clearwater Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_emberquill', element: 'sp_emberquill', name: 'Emberquill Puffle', short: 'Emberquill', icon: '🪶',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Ember', habitatLabel: 'Cinder Roost', habitats: ['ember', 'aurora'],
    likes: 'Ember Steak', price: 145, titan: 'Cinder Roost Sovereign',
    style: { primary: '#FFB48A', secondary: '#FFE2CE', belly: '#FFF6EE', ear: '#FFC6A0', iris: '#FF7A3D', eyeShadow: '#7A2A10', leaf: '#FF9E5C', leafGlow: '#FFEAD6', pads: '#FFD3C2' },
    personality: ['🪶 Proud', '🔥 Warm', '🌋 Dramatic', '💤 Dozy'],
    lore: 'A plume of warm feathers runs from an Emberquill’s ears to the tip of its tail, and every one of them glows a little brighter when it is being admired. They roost in cold ash, wake up scorching, and sneeze small sparks when startled.',
    stats: { fluffiness: 80, cuddliness: 84, magic: 82, joy: 88, luck: 66 },
    gene: { name: 'Ember Plume', icon: '🪶', desc: 'Games pay +4 coins and joy fades 10% slower.', effect: { gameCoins: 4, joyMod: 0.9 } },
    traits: [
      { name: 'Warm Plume', icon: '🪶', level: 1, bond: 0 },
      { name: 'Ash Nap', icon: '💤', level: 5, bond: 10 },
      { name: 'Spark Sneeze', icon: '✨', level: 12, bond: 30 },
      { name: 'Roost Glow', icon: '🔥', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Cinder Fan', icon: '🌋', level: 30, bond: 0 },
      { name: 'Ember Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_sunmane', element: 'sp_sunmane', name: 'Sunmane Puffle', short: 'Sunmane', icon: '🌞',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Sun', habitatLabel: 'Golden Meadow', habitats: ['savanna', 'aurora'],
    likes: 'Sun Nectar', price: 185, titan: 'Golden Meadow Sovereign',
    style: { primary: '#FFE38A', secondary: '#FFF6C2', belly: '#FFFDF0', ear: '#FFDD6E', iris: '#F2A23C', eyeShadow: '#8A5A00', leaf: '#FFD166', leafGlow: '#FFF7D6', pads: '#FFD9B8' },
    personality: ['🌞 Bright', '🌻 Generous', '☀️ Bold', '🎵 Cheerful'],
    lore: 'The mane is the point: a Sunmane’s fur grows outward in slow golden waves that catch the light like wheat. They follow the sun across the meadow all day without ever seeming to walk, and they hum when they are proud of you.',
    stats: { fluffiness: 90, cuddliness: 88, magic: 86, joy: 94, luck: 80 },
    gene: { name: 'Sungrown', icon: '🌞', desc: 'Day games pay +5 coins and XP gains +12%.', effect: { dayCoins: 5, xp: 1.12 } },
    traits: [
      { name: 'Golden Wave', icon: '🌾', level: 1, bond: 0 },
      { name: 'Sun Follow', icon: '🌞', level: 5, bond: 10 },
      { name: 'Warm Pride', icon: '🎵', level: 12, bond: 30 },
      { name: 'Meadow Mantle', icon: '🌻', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Nooning', icon: '☀️', level: 30, bond: 0 },
      { name: 'Sunmane Diadem', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_starlace', element: 'sp_starlace', name: 'Starlace Puffle', short: 'Starlace', icon: '🌟',
    tier: 'mythic', rarity: 'mythic', rarityLabel: 'Mythic', stars: 6,
    puffleElement: 'Star', habitatLabel: 'Lacewing Night', habitats: ['night', 'starlit'],
    likes: 'Star Pop', price: 240, titan: 'Lacewing Sovereign',
    style: { primary: '#8B93D8', secondary: '#D8DEFF', belly: '#F4F6FF', ear: '#A8B0F0', iris: '#FFE08A', eyeShadow: '#232A54', leaf: '#B9C2FF', leafGlow: '#EAF0FF', pads: '#FFD6EC' },
    personality: ['🌟 Dreamy', '🌙 Nocturnal', '🕸️ Precise', '💫 Distant'],
    lore: 'Thin silver threads lace through a Starlace’s fur and hold a scatter of tiny stars that only light up after dark. They weave these threads into patterns while they think, and a patient keeper can read a whole mood off the shape.',
    stats: { fluffiness: 88, cuddliness: 82, magic: 96, joy: 84, luck: 92 },
    gene: { name: 'Lacework', icon: '🌟', desc: 'Night games pay +5 coins and pets build +15% bond.', effect: { nightCoins: 5, petBond: 1.15 } },
    traits: [
      { name: 'Star Thread', icon: '🌟', level: 1, bond: 0 },
      { name: 'Night Weave', icon: '🕸️', level: 5, bond: 10 },
      { name: 'Pattern Read', icon: '🔍', level: 12, bond: 30 },
      { name: 'Lace Crown', icon: '👑', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Constellation Lace', icon: '🌌', level: 30, bond: 0 },
      { name: 'Starlace Diadem', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_echofrost', element: 'sp_echofrost', name: 'Echofrost Puffle', short: 'Echofrost', icon: '🧊',
    tier: 'ultra', rarity: 'ultra', rarityLabel: 'Ultra', stars: 7,
    puffleElement: 'Echo', habitatLabel: 'Hollow Sounding Ice', habitats: ['biome-ice', 'aurora'],
    likes: 'Warm Soup', price: 320, titan: 'Sounding Ice Sovereign',
    style: { primary: '#C8F0FF', secondary: '#EFFBFF', belly: '#FFFFFF', ear: '#B0E4FF', iris: '#3FA9D8', eyeShadow: '#174A63', leaf: '#8FE0F0', leafGlow: '#E6FAFF', pads: '#DCE8FF' },
    personality: ['🧊 Precise', '🔊 Resonant', '❄️ Calm', '🫧 Watchful'],
    lore: 'Echofrost fur rings like struck ice, and the sound carries further than it should. They answer calls a beat late, on purpose, because they like hearing the room reply. Their breath leaves perfect little rings in the cold.',
    stats: { fluffiness: 92, cuddliness: 86, magic: 98, joy: 82, luck: 88 },
    gene: { name: 'Resonance', icon: '🧊', desc: 'XP gains +16% and energy fades 10% slower.', effect: { xp: 1.16, energyMod: 0.9 } },
    traits: [
      { name: 'Ice Ring', icon: '🧊', level: 1, bond: 0 },
      { name: 'Late Echo', icon: '🔊', level: 5, bond: 10 },
      { name: 'Frost Chime', icon: '❄️', level: 12, bond: 30 },
      { name: 'Sounding Coat', icon: '🫧', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Deep Chime', icon: '🔔', level: 30, bond: 0 },
      { name: 'Sounding Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_prismscale', element: 'sp_prismscale', name: 'Prismscale Puffle', short: 'Prismscale', icon: '🐚',
    tier: 'secret', rarity: 'secret', rarityLabel: 'Secret', stars: 7,
    puffleElement: 'Prism', habitatLabel: 'Shelllight Shallows', habitats: ['tide', 'crystal'],
    likes: 'Cloud Feast', price: 360, titan: 'Shelllight Sovereign',
    style: { primary: '#9FF0E0', secondary: '#FFD1EC', belly: '#FFFDFF', ear: '#B8F2E8', iris: '#FF8FD6', eyeShadow: '#1F5C55', leaf: '#7FF0D8', leafGlow: '#FFF0FA', pads: '#FFD8EC' },
    personality: ['🐚 Shimmering', '🌈 Vain', '💧 Tidy', '✨ Secretive'],
    lore: 'Overlapping scales run from a Prismscale’s brow to the tip of its tail, and no two catch light the same way twice. They comb them obsessively, hide the dull ones, and will refuse a snack if the light in the room is not flattering.',
    stats: { fluffiness: 86, cuddliness: 84, magic: 96, joy: 90, luck: 96 },
    gene: { name: 'Scale Sheen', icon: '🐚', desc: 'Games pay +6 coins and gifts arrive 20% sooner.', effect: { gameCoins: 6, giftSpeed: 1.2 } },
    traits: [
      { name: 'Scale Comb', icon: '🐚', level: 1, bond: 0 },
      { name: 'Sheen Shift', icon: '🌈', level: 5, bond: 10 },
      { name: 'Tide Mirror', icon: '💧', level: 12, bond: 30 },
      { name: 'Prism Coat', icon: '✨', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Shelllight', icon: '🌊', level: 30, bond: 0 },
      { name: 'Prismscale Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_cometwisp', element: 'sp_cometwisp', name: 'Cometwisp Puffle', short: 'Cometwisp', icon: '☄️',
    tier: 'secret', rarity: 'ancient', rarityLabel: 'Exotic',
    eggRarity: 'exotic', stars: 9,
    puffleElement: 'Comet', habitatLabel: 'Falling Star Field', habitats: ['starlit', 'aurora'],
    likes: 'Star Pop', price: 430, titan: 'Falling Star Sovereign',
    style: { primary: '#FFC49A', secondary: '#9FD8FF', belly: '#FFF6EE', ear: '#FFD9BE', iris: '#5AD6FF', eyeShadow: '#3A2418', leaf: '#FFAD7A', leafGlow: '#FFF0DC', pads: '#FFD8E8' },
    personality: ['☄️ Restless', '🌠 Hopeful', '💫 Fast', '🫧 Soft-spoken'],
    lore: 'A Cometwisp leaves a trail of cooling sparks wherever it runs, and the trail fades in the order it was made, so a keeper can tell how long ago it passed. They only ever slow down when somebody is watching the sky with them.',
    stats: { fluffiness: 90, cuddliness: 86, magic: 98, joy: 94, luck: 98 },
    gene: { name: 'Falling Trail', icon: '☄️', desc: 'Night games pay +6 coins and XP gains +15%.', effect: { nightCoins: 6, xp: 1.15 } },
    traits: [
      { name: 'Spark Trail', icon: '☄️', level: 1, bond: 0 },
      { name: 'Cooling Tail', icon: '🌠', level: 5, bond: 10 },
      { name: 'Sky Watch', icon: '🔭', level: 12, bond: 30 },
      { name: 'Falling Light', icon: '✨', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Comet Arc', icon: '🌌', level: 30, bond: 0 },
      { name: 'Falling Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_crownquill', element: 'sp_crownquill', name: 'Crownquill Puffle', short: 'Crownquill', icon: '🖋️',
    tier: 'secret', rarity: 'divine', rarityLabel: 'Master',
    eggRarity: 'master', stars: 10,
    puffleElement: 'Quill', habitatLabel: 'Ledger Keep', habitats: ['starlit', 'night'],
    likes: 'Honeycomb Cake', price: 480, titan: 'Ledger Keep Sovereign',
    style: { primary: '#E8D48A', secondary: '#FFF6D2', belly: '#FFFDF2', ear: '#F0DE9E', iris: '#8A6BD8', eyeShadow: '#4A3A12', leaf: '#F2D166', leafGlow: '#FFF7DA', pads: '#E8D8FF' },
    personality: ['🖋️ Meticulous', '👑 Proud', '📚 Patient', '⚖️ Fair'],
    lore: 'A single stiff quill grows from a Crownquill’s brow, and it taps the ground when the puffle is thinking. They keep the Hollow’s small records in their head, remember every keeper who ever fed them, and correct your spelling with a look.',
    stats: { fluffiness: 88, cuddliness: 82, magic: 99, joy: 86, luck: 94 },
    gene: { name: 'Ledger', icon: '🖋️', desc: 'Games pay +8 coins and joy fades 12% slower.', effect: { gameCoins: 8, joyMod: 0.88 } },
    traits: [
      { name: 'Quill Tap', icon: '🖋️', level: 1, bond: 0 },
      { name: 'Small Records', icon: '📚', level: 5, bond: 10 },
      { name: 'Fair Measure', icon: '⚖️', level: 12, bond: 30 },
      { name: 'Ledger Crown', icon: '👑', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Ink Signature', icon: '✒️', level: 30, bond: 0 },
      { name: 'Crownquill Diadem', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_runebloom', element: 'sp_runebloom', name: 'Runebloom Puffle', short: 'Runebloom', icon: '🔮',
    tier: 'secret', rarity: 'ancient', rarityLabel: 'Ancient', stars: 9,
    puffleElement: 'Rune', habitatLabel: 'Oldroot Circle', habitats: ['grove', 'night'],
    likes: 'Honeycomb Cake', price: 520, titan: 'Oldroot Sovereign',
    style: { primary: '#B49AE0', secondary: '#E6DBFF', belly: '#FBF7FF', ear: '#C6B0EC', iris: '#8FE07A', eyeShadow: '#2A1C46', leaf: '#9FE07A', leafGlow: '#EDFFDE', pads: '#E8D6FF' },
    personality: ['🔮 Ancient', '🌱 Patient', '🪨 Unhurried', '✨ Kind'],
    lore: 'Runes bloom out of a Runebloom’s fur in slow green flowers, one every season, and each one spells a word nobody has finished reading. They sit in the old stone circles for hours and seem to be listening to something under the ground.',
    stats: { fluffiness: 94, cuddliness: 88, magic: 100, joy: 88, luck: 96 },
    gene: { name: 'Old Rune', icon: '🔮', desc: 'Snacks give +25% XP and needs fade 10% slower.', effect: { snackXp: 1.25, needSlow: 0.9 } },
    traits: [
      { name: 'Rune Bloom', icon: '🔮', level: 1, bond: 0 },
      { name: 'Stone Listen', icon: '🪨', level: 5, bond: 10 },
      { name: 'Slow Season', icon: '🌱', level: 12, bond: 30 },
      { name: 'Circle Keeper', icon: '✨', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Deep Root Word', icon: '🌳', level: 30, bond: 0 },
      { name: 'Runebloom Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_aureate', element: 'sp_aureate', name: 'Aureate Puffle', short: 'Aureate', icon: '🌕',
    tier: 'secret', rarity: 'divine', rarityLabel: 'Divine', stars: 10,
    puffleElement: 'Gold', habitatLabel: 'Halo Terrace', habitats: ['starlit', 'aurora'],
    likes: 'Cloud Feast', price: 560, titan: 'Halo Terrace Sovereign',
    style: { primary: '#FFF0BE', secondary: '#FFFFFF', belly: '#FFFFFF', ear: '#FFE6A8', iris: '#FFD166', eyeShadow: '#8A6E1E', leaf: '#FFE08A', leafGlow: '#FFFCE8', pads: '#FFE8D2' },
    personality: ['🌕 Serene', '🕊️ Merciful', '✨ Radiant', '🤍 Steady'],
    lore: 'An Aureate carries a thin gold ring above its head that widens when it is content and tightens when it worries. They stand at the edge of the terrace at dawn, wait for the light, and then come back inside to check on everyone.',
    stats: { fluffiness: 96, cuddliness: 94, magic: 100, joy: 96, luck: 98 },
    gene: { name: 'Aureole', icon: '🌕', desc: 'Pets build +20% bond and day games pay +7 coins.', effect: { petBond: 1.2, dayCoins: 7 } },
    traits: [
      { name: 'Gold Ring', icon: '🌕', level: 1, bond: 0 },
      { name: 'Dawn Wait', icon: '🌅', level: 5, bond: 10 },
      { name: 'Gentle Check', icon: '🤍', level: 12, bond: 30 },
      { name: 'Halo Bright', icon: '✨', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Terrace Light', icon: '🕊️', level: 30, bond: 0 },
      { name: 'Aureate Diadem', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_nebulace', element: 'sp_nebulace', name: 'Nebulace Puffle', short: 'Nebulace', icon: '🌌',
    tier: 'creator', rarity: 'divine', rarityLabel: 'Celestial',
    eggRarity: 'celestial', stars: 10,
    puffleElement: 'Nebula', habitatLabel: 'Lace Nebula', habitats: ['starlit', 'night'],
    likes: 'Star Pop', price: 600, titan: 'Lace Nebula Sovereign',
    style: { primary: '#8A6BE8', secondary: '#FF9FD0', belly: '#F6EEFF', ear: '#A88CF0', iris: '#6FE0FF', eyeShadow: '#2A1854', leaf: '#8FD8FF', leafGlow: '#FFDFF2', pads: '#FFD6EC' },
    personality: ['🌌 Vast', '🪐 Quiet', '💫 Wandering', '✨ Tender'],
    lore: 'A Nebulace’s coat holds a slow swirl of violet cloud with pink light moving through it, and the swirl never repeats. They drift between rooms without announcing it, and the ones who notice say the room feels larger afterwards.',
    stats: { fluffiness: 98, cuddliness: 92, magic: 100, joy: 94, luck: 99 },
    gene: { name: 'Nebula Drift', icon: '🌌', desc: 'Night games pay +8 coins and XP gains +18%.', effect: { nightCoins: 8, xp: 1.18 } },
    traits: [
      { name: 'Slow Swirl', icon: '🌌', level: 1, bond: 0 },
      { name: 'Quiet Drift', icon: '💫', level: 5, bond: 10 },
      { name: 'Room Largeness', icon: '🪐', level: 12, bond: 30 },
      { name: 'Nebula Mantle', icon: '✨', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Lace Light', icon: '🌠', level: 30, bond: 0 },
      { name: 'Nebulace Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_aeonpuff', element: 'sp_aeonpuff', name: 'Aeonpuff Puffle', short: 'Aeonpuff', icon: '⏳',
    tier: 'creator', rarity: 'creator', rarityLabel: 'Eternal',
    eggRarity: 'eternal', stars: 11,
    puffleElement: 'Time', habitatLabel: 'Long Hour Garden', habitats: ['night', 'dream'],
    likes: 'Star Pop', price: 640, titan: 'Long Hour Sovereign',
    style: { primary: '#E8E8FF', secondary: '#FFFFFF', belly: '#FFFFFF', ear: '#DCD8FF', iris: '#B9A8FF', eyeShadow: '#3A3560', leaf: '#C9C2FF', leafGlow: '#F4F2FF', pads: '#E8E0FF' },
    personality: ['⏳ Patient', '🕰️ Exact', '🌙 Calm', '💤 Unhurried'],
    lore: 'Thin silver rings orbit an Aeonpuff’s head, each turning at its own speed, and keepers swear they slow down when the mood is good. They arrive exactly when they are needed and never once seem to hurry to get there.',
    stats: { fluffiness: 98, cuddliness: 96, magic: 100, joy: 98, luck: 100 },
    gene: { name: 'Long Hour', icon: '⏳', desc: 'Needs fade 15% slower and gifts arrive 25% sooner.', effect: { needSlow: 0.85, giftSpeed: 1.25 } },
    traits: [
      { name: 'Ring Turn', icon: '⏳', level: 1, bond: 0 },
      { name: 'Exact Arrival', icon: '🕰️', level: 5, bond: 10 },
      { name: 'Slow Mood', icon: '🌙', level: 12, bond: 30 },
      { name: 'Long Patience', icon: '💤', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Hour Garden', icon: '🌿', level: 30, bond: 0 },
      { name: 'Aeon Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_cosmocrown', element: 'sp_cosmocrown', name: 'Cosmocrown Puffle', short: 'Cosmocrown', icon: '👑',
    tier: 'creator', rarity: 'creator', rarityLabel: 'Creator', stars: 11,
    puffleElement: 'Creation', habitatLabel: 'Firstlight Garden', habitats: ['genesiscore', 'worldheart'],
    likes: 'Honeycomb Cake', price: 680, titan: 'Firstlight Sovereign',
    style: { primary: '#D8B8FF', secondary: '#FFD166', belly: '#FFFCEF', ear: '#E6CCFF', iris: '#6FE0FF', eyeShadow: '#33204F', leaf: '#B9FFD6', leafGlow: '#FFF7D6', pads: '#FFD8EC' },
    personality: ['👑 Sovereign', '🌱 Inventive', '✨ Grand', '☁️ Gentle'],
    lore: 'A Cosmocrown wears a small crown of braided light that it grew itself, and beneath it a fresh idea is always half-finished. They build tiny worlds in the corners of the garden and invite everyone to live in them.',
    stats: { fluffiness: 100, cuddliness: 98, magic: 100, joy: 100, luck: 100 },
    gene: { name: 'Firstlight', icon: '👑', desc: 'XP gains +30% and day and night games pay +8 coins.', effect: { xp: 1.3, dayCoins: 8, nightCoins: 8 } },
    traits: [
      { name: 'Light Crown', icon: '👑', level: 1, bond: 0 },
      { name: 'Half Idea', icon: '🌱', level: 5, bond: 10 },
      { name: 'Corner World', icon: '🌍', level: 12, bond: 30 },
      { name: 'Opening Invite', icon: '☁️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'First Word', icon: '✨', level: 30, bond: 0 },
      { name: 'Cosmocrown', icon: '🌌', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_godspark', element: 'sp_godspark', name: 'Godspark Puffle', short: 'Godspark', icon: '🌟',
    tier: 'creator', rarity: 'creator', rarityLabel: 'God',
    eggRarity: 'god', stars: 11,
    puffleElement: 'Godlight', habitatLabel: 'Throne of First Light', habitats: ['genesiscore', 'starlit'],
    likes: 'Lava Cookie', price: 720, titan: 'First Light Sovereign',
    style: { primary: '#FFF6D6', secondary: '#FFFFFF', belly: '#FFFFFF', ear: '#FFEBB8', iris: '#FFB347', eyeShadow: '#7A5410', leaf: '#FFD166', leafGlow: '#FFFBE6', pads: '#FFE2C2' },
    personality: ['🌟 Blinding', '🤍 Kind', '⚡ Decisive', '🕊️ Still'],
    lore: 'No coat, just light held in the shape of a puffle. A Godspark arrives quietly, sits with whoever needs it most, and leaves a warm patch on the floor that lasts until morning. The Hollow has never counted more than one at a time, and never needed to.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 100 },
    gene: { name: 'Godlight', icon: '🌟', desc: 'XP gains +34%, games pay +12 coins, and gifts arrive 30% sooner.', effect: { xp: 1.34, gameCoins: 12, giftSpeed: 1.3 } },
    traits: [
      { name: 'Warm Patch', icon: '🌟', level: 1, bond: 0 },
      { name: 'Quiet Arrival', icon: '🕊️', level: 5, bond: 10 },
      { name: 'True Light', icon: '🤍', level: 12, bond: 30 },
      { name: 'First Light', icon: '✨', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Godspark Halo', icon: '👑', level: 30, bond: 0 },
      { name: 'Throne of Light', icon: '🌟', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_naptime', element: 'sp_naptime', name: 'Naptime Puffle', short: 'Naptime', icon: '🛏️',
    tier: 'common', rarity: 'common', rarityLabel: 'Common', stars: 1,
    puffleElement: 'Drowse', habitatLabel: 'Cuddleburrow', habitats: ['grove', 'dream'],
    likes: 'Cloud Cupcake', favoriteToy: 'Plush Star', price: 75, titan: 'Hushblanket Sovereign',
    style: { primary: '#E7E1FA', secondary: '#FBF8FF', belly: '#FFFFFF', ear: '#D9D2F5', iris: '#8B7BD8', eyeShadow: '#40366F', leaf: '#C9BDF2', leafGlow: '#F1ECFF', pads: '#F6DCE6' },
    personality: ['😴 Dozy', '🛏️ Cozy', '🌙 Quiet', '💤 Late'],
    lore: 'Naptime Puffles sleep about eighteen hours a day and drag a corner of blanket everywhere they go. Waking one is a negotiation: it opens one eye, sighs, and goes back to sleep holding your sleeve.',
    stats: { fluffiness: 80, cuddliness: 88, magic: 44, joy: 74, luck: 52 },
    gene: { name: 'Hushfall', icon: '😴', desc: 'XP gains +6% and the coat stays clean 6% longer.', effect: { xp: 1.06, cleanDecay: 0.94 } },
    traits: [
      { name: 'Blanket Drag', icon: '🛏️', level: 1, bond: 0 },
      { name: 'Yawn Bubble', icon: '💤', level: 5, bond: 10 },
      { name: 'Nap Alarm', icon: '⏰', level: 12, bond: 30 },
      { name: 'Dream Doze', icon: '🌙', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Pillow Fort', icon: '🏕️', level: 30, bond: 0 },
      { name: 'Hushblanket Halo', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_rattle', element: 'sp_rattle', name: 'Rattle Puffle', short: 'Rattle', icon: '🍼',
    tier: 'uncommon', rarity: 'uncommon', rarityLabel: 'Uncommon', stars: 2,
    puffleElement: 'Rattle', habitatLabel: 'Nursery Nook', habitats: ['sugar', 'dream'],
    likes: 'Honeycomb Cake', favoriteToy: 'Shell Rattle', price: 95, titan: 'Lullaby Chorus',
    style: { primary: '#FFE5D0', secondary: '#FFF8F0', belly: '#FFFFFF', ear: '#FFD7B8', iris: '#E08A3C', eyeShadow: '#5B3312', leaf: '#FFC58F', leafGlow: '#FFF0DF', pads: '#FFD9C2' },
    personality: ['🍼 Loud', '🎶 Musical', '👶 Small', '💫 Curious'],
    lore: 'Every Rattle Puffle is born with a seed pod in each paw and no concept of quiet. They shake in time with footsteps, which the Hollow has decided is charming and the library has decided is not.',
    stats: { fluffiness: 70, cuddliness: 80, magic: 52, joy: 90, luck: 60 },
    gene: { name: 'Shaker Song', icon: '🍼', desc: 'Gifts arrive 15% sooner and joy fades 8% slower.', effect: { giftSpeed: 1.15, joyDecay: 0.92 } },
    traits: [
      { name: 'First Shake', icon: '🍼', level: 1, bond: 0 },
      { name: 'Wobble Beat', icon: '🥁', level: 5, bond: 10 },
      { name: 'Hush Rattle', icon: '🤐', level: 12, bond: 30 },
      { name: 'Chorus Hum', icon: '🎶', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Bell Bundle', icon: '🔔', level: 30, bond: 0 },
      { name: 'Lullaby Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_stuffie', element: 'sp_stuffie', name: 'Stuffie Puffle', short: 'Stuffie', icon: '🧸',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Patchwork', habitatLabel: 'Stitched Hollow', habitats: ['grove', 'bloomroot'],
    likes: 'Warm Soup', favoriteToy: 'Yarn Tangle', price: 115, titan: 'Buttonheart Guardian',
    style: { primary: '#F6D9C4', secondary: '#FFF4EA', belly: '#FFFFFF', ear: '#EAC3A8', iris: '#B4713F', eyeShadow: '#4A2A14', leaf: '#E8B58F', leafGlow: '#FFF0E2', pads: '#F3D2C0' },
    personality: ['🧸 Soft', '🪡 Patient', '🧵 Mended', '🤍 Loyal'],
    lore: 'Stuffie Puffles are sewn from leftovers and know it. Each one keeps a tin of thread behind its ear and will quietly mend a torn blanket, a sleeve or another puffle while its keeper looks away.',
    stats: { fluffiness: 86, cuddliness: 92, magic: 48, joy: 80, luck: 58 },
    gene: { name: 'Soft Mending', icon: '🪡', desc: 'Care builds 12% more bond and naps restore 5% more energy.', effect: { petBond: 1.12, energyDecay: 0.95 } },
    traits: [
      { name: 'Button Eye', icon: '🧸', level: 1, bond: 0 },
      { name: 'Seam Mend', icon: '🪡', level: 5, bond: 10 },
      { name: 'Cotton Hug', icon: '☁️', level: 12, bond: 30 },
      { name: 'Loose Thread', icon: '🧵', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Patchwork Armor', icon: '🛡️', level: 30, bond: 0 },
      { name: 'Buttonheart Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_puppet', element: 'sp_puppet', name: 'Puppet Puffle', short: 'Puppet', icon: '🎭',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Puppetry', habitatLabel: 'Stringstage Hollow', habitats: ['neon', 'dream'],
    likes: 'Crunch Crisps', favoriteToy: 'Twig Boomerang', price: 150, titan: 'Marionette Maestro',
    style: { primary: '#FFD9E8', secondary: '#FFF6FA', belly: '#FFFFFF', ear: '#F3BFD2', iris: '#C9527F', eyeShadow: '#5E1F38', leaf: '#E88FA9', leafGlow: '#FFEAF1', pads: '#F8D3DE' },
    personality: ['🎭 Theatrical', '🪡 Precise', '✨ Dramatic', '🎪 Playful'],
    lore: 'A Puppet Puffle moves like it is being worked from above, even when nothing is holding the strings. It bows before meals, rehearses in doorways, and will not walk anywhere in a straight line if a dramatic arc is available.',
    stats: { fluffiness: 74, cuddliness: 78, magic: 70, joy: 88, luck: 66 },
    gene: { name: 'String Pull', icon: '🎭', desc: 'Tasks pay +10 coins and XP gains +5%.', effect: { taskCoins: 10, xp: 1.05 } },
    traits: [
      { name: 'String Step', icon: '🎭', level: 1, bond: 0 },
      { name: 'Stage Voice', icon: '🎤', level: 5, bond: 10 },
      { name: 'Curtain Bow', icon: '🎪', level: 12, bond: 30 },
      { name: 'Wooden Wink', icon: '😉', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Marionette Rig', icon: '🧵', level: 30, bond: 0 },
      { name: 'Maestro Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_kite', element: 'sp_kite', name: 'Kite Puffle', short: 'Kite', icon: '🪁',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Updraft', habitatLabel: 'Windloft Meadow', habitats: ['grove', 'whisperwind'],
    likes: 'Star Pop', favoriteToy: 'Wind Kite', price: 190, titan: 'Highwind Sovereign',
    style: { primary: '#CFE9FF', secondary: '#F2FAFF', belly: '#FFFFFF', ear: '#AFD6F5', iris: '#3F7FBF', eyeShadow: '#173A5E', leaf: '#8FC4EC', leafGlow: '#E6F5FF', pads: '#D8E6F2' },
    personality: ['🪁 Airborne', '🌬️ Restless', '☁️ Dreamy', '🏏 Bright'],
    lore: 'Kite Puffles cannot resist an open sky. Their tail ribbons catch every breeze, and on a good day they will tow a keeper across the meadow by the sleeve rather than walk home.',
    stats: { fluffiness: 78, cuddliness: 76, magic: 72, joy: 92, luck: 70 },
    gene: { name: 'Tailwind', icon: '🪁', desc: 'Games pay +12 coins and gifts arrive 10% sooner.', effect: { gameCoins: 12, giftSpeed: 1.1 } },
    traits: [
      { name: 'Tail Catch', icon: '🪁', level: 1, bond: 0 },
      { name: 'String Climb', icon: '🧵', level: 5, bond: 10 },
      { name: 'Cloud Cut', icon: '☁️', level: 12, bond: 30 },
      { name: 'Sky Loop', icon: '🌀', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Paper Ribbon', icon: '🎀', level: 30, bond: 0 },
      { name: 'Highwind Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_marble', element: 'sp_marble', name: 'Marble Puffle', short: 'Marble', icon: '🔮',
    tier: 'mythic', rarity: 'mythic', rarityLabel: 'Mythic', stars: 6,
    puffleElement: 'Glasswork', habitatLabel: 'Marble Run Deep', habitats: ['crystal', 'prismcaverns'],
    likes: 'Sweet Heart', favoriteToy: 'Pebble Puzzle', price: 245, titan: 'Glasswhirl Monarch',
    style: { primary: '#CDEBE6', secondary: '#F1FCFA', belly: '#FFFFFF', ear: '#A8DCD4', iris: '#2E8C80', eyeShadow: '#0F3F3A', leaf: '#7CC9BE', leafGlow: '#E2FBF7', pads: '#CFE7E2' },
    personality: ['🔮 Glassy', '🌀 Spinning', '💠 Clear', '🎯 Keen'],
    lore: 'Marble Puffles are half glass and roll more than they walk, tucking in their paws to coast down any slope. Look closely and a second swirl turns inside the first, always a little behind.',
    stats: { fluffiness: 70, cuddliness: 74, magic: 86, joy: 76, luck: 84 },
    gene: { name: 'Glass Spin', icon: '🔮', desc: 'XP gains +10% and games pay +8 coins.', effect: { xp: 1.1, gameCoins: 8 } },
    traits: [
      { name: 'Marble Roll', icon: '🔮', level: 1, bond: 0 },
      { name: 'Glass Clink', icon: '💠', level: 5, bond: 10 },
      { name: 'Spiral Cut', icon: '🌀', level: 12, bond: 30 },
      { name: 'Cats Eye', icon: '👁️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Prism Sphere', icon: '🔮', level: 30, bond: 0 },
      { name: 'Glasswhirl Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_musicbox', element: 'sp_musicbox', name: 'Musicbox Puffle', short: 'Musicbox', icon: '🎶',
    tier: 'ultra', rarity: 'ultra', rarityLabel: 'Ultra', stars: 7,
    puffleElement: 'Clockwork', habitatLabel: 'Brasslullaby Attic', habitats: ['sugar', 'night'],
    likes: 'Snow Cone', favoriteToy: 'Acorn Drum', price: 330, titan: 'Woundspring Sovereign',
    style: { primary: '#F3E2C2', secondary: '#FFF9EE', belly: '#FFFFFF', ear: '#E2C69B', iris: '#9E6B2F', eyeShadow: '#3E2710', leaf: '#D9B67C', leafGlow: '#FFF3DE', pads: '#F0DCC4' },
    personality: ['🎶 Tuned', '⏳ Patient', '🩰 Graceful', '🔔 Gentle'],
    lore: 'A Musicbox Puffle has a small brass key between its shoulders and a song wound into its bones. It plays only when it thinks nobody is listening, which is why the attic is always faintly humming.',
    stats: { fluffiness: 76, cuddliness: 80, magic: 90, joy: 86, luck: 80 },
    gene: { name: 'Wound Key', icon: '🎶', desc: 'XP gains +14% and gifts arrive 8% sooner.', effect: { xp: 1.14, giftSpeed: 1.08 } },
    traits: [
      { name: 'Key Turn', icon: '🔑', level: 1, bond: 0 },
      { name: 'Tiny Dancer', icon: '🩰', level: 5, bond: 10 },
      { name: 'Music Memory', icon: '🎼', level: 12, bond: 30 },
      { name: 'Sleep Song', icon: '🎵', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Brass Lid', icon: '🎹', level: 30, bond: 0 },
      { name: 'Woundspring Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_lullaby', element: 'sp_lullaby', name: 'Lullaby Puffle', short: 'Lullaby', icon: '🌙',
    tier: 'secret', rarity: 'secret', rarityLabel: 'Secret', stars: 7,
    puffleElement: 'Nightfall', habitatLabel: 'Hushwater Cove', habitats: ['dream', 'night'],
    likes: 'Moon Berry', favoriteToy: 'Balloon Bud', price: 375, titan: 'Quietsong Keeper',
    style: { primary: '#D9DDF5', secondary: '#F4F6FF', belly: '#FFFFFF', ear: '#BFC5EC', iris: '#5A63B8', eyeShadow: '#22264F', leaf: '#9BA4DE', leafGlow: '#EDF0FF', pads: '#DDE1F3' },
    personality: ['🌙 Hushed', '💤 Sleepy', '✨ Soothing', '🤫 Secret'],
    lore: 'Lullaby Puffles keep every song they have ever heard and give them back at the exact moment someone needs to sleep. Sailors on the Hushwater say the cove goes quiet when one arrives, and stays quiet for a week.',
    stats: { fluffiness: 82, cuddliness: 86, magic: 88, joy: 84, luck: 86 },
    gene: { name: 'Quietsong', icon: '🌙', desc: 'Joy fades 12% slower and XP gains +12%.', effect: { joyDecay: 0.88, xp: 1.12 } },
    traits: [
      { name: 'Hush Note', icon: '🎵', level: 1, bond: 0 },
      { name: 'Drift Under', icon: '🌊', level: 5, bond: 10 },
      { name: 'Star Blanket', icon: '🌟', level: 12, bond: 30 },
      { name: 'Sleep Ward', icon: '🛡️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Moon Lullaby', icon: '🌙', level: 30, bond: 0 },
      { name: 'Quietsong Halo', icon: '✨', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_thorncrown', element: 'sp_thorncrown', name: 'Thorncrown Puffle', short: 'Thorncrown', icon: '🌵',
    tier: 'secret', rarity: 'ancient', rarityLabel: 'Exotic',
    eggRarity: 'exotic', stars: 9,
    puffleElement: 'Bramble', habitatLabel: 'Throne of Thorns', habitats: ['savanna', 'stoneheart'],
    likes: 'Ember Steak', favoriteToy: 'Twig Boomerang', price: 445, titan: 'Brambleking',
    style: { primary: '#D8E8C4', secondary: '#F5FFEC', belly: '#FFFFFF', ear: '#B9D49A', iris: '#4F7A32', eyeShadow: '#24390F', leaf: '#9CC47B', leafGlow: '#ECFFD9', pads: '#DCE8CE' },
    personality: ['🌵 Prickly', '👑 Regal', '🪵 Stubborn', '⚔️ Bold'],
    lore: 'Thorncrown Puffles grow a briar circlet in the first month and never lose it. They hold court on the dry ridges, settle disputes by standing very still, and are the only species that has ever made the savanna fence back down.',
    stats: { fluffiness: 84, cuddliness: 72, magic: 88, joy: 78, luck: 82 },
    gene: { name: 'Thorn Oath', icon: '🌵', desc: 'Games pay +14 coins and XP gains +8%.', effect: { gameCoins: 14, xp: 1.08 } },
    traits: [
      { name: 'Briar Guard', icon: '🌵', level: 1, bond: 0 },
      { name: 'Crown Cut', icon: '✂️', level: 5, bond: 10 },
      { name: 'Thorn Salute', icon: '👑', level: 12, bond: 30 },
      { name: 'Root Claim', icon: '🌿', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Bramble Diadem', icon: '👑', level: 30, bond: 0 },
      { name: 'Thorncrown Regalia', icon: '🌿', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_gilded', element: 'sp_gilded', name: 'Gilded Puffle', short: 'Gilded', icon: '🥇',
    tier: 'secret', rarity: 'divine', rarityLabel: 'Master',
    eggRarity: 'master', stars: 10,
    puffleElement: 'Gilding', habitatLabel: 'Goldleaf Court', habitats: ['genesiscore', 'sugar'],
    likes: 'Honeycomb Cake', favoriteToy: 'Plush Star', price: 485, titan: 'Goldmantle Sovereign',
    style: { primary: '#FFEFC2', secondary: '#FFFBF0', belly: '#FFFFFF', ear: '#FFE19A', iris: '#B08422', eyeShadow: '#4A3306', leaf: '#F2CE7A', leafGlow: '#FFF7DF', pads: '#F5E3C0' },
    personality: ['🥇 Polished', '👑 Proud', '💰 Generous', '✨ Gleaming'],
    lore: 'Gilded Puffles sweat a thin gold leaf that hardens into a mantle by their third year. They shed it every spring and leave the flakes in the Hollow for whoever needs a little luck.',
    stats: { fluffiness: 86, cuddliness: 80, magic: 86, joy: 88, luck: 90 },
    gene: { name: 'Gilt Touch', icon: '🥇', desc: 'Check-ins pay +20 coins and XP gains +10%.', effect: { checkinCoins: 20, xp: 1.1 } },
    traits: [
      { name: 'Gold Glance', icon: '🥇', level: 1, bond: 0 },
      { name: 'Coin Sneeze', icon: '🪙', level: 5, bond: 10 },
      { name: 'Polished Coat', icon: '✨', level: 12, bond: 30 },
      { name: 'Tribute Bow', icon: '🙇', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Gilded Scepter', icon: '🔱', level: 30, bond: 0 },
      { name: 'Goldmantle Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_obsidian', element: 'sp_obsidian', name: 'Obsidian Puffle', short: 'Obsidian', icon: '🗿',
    tier: 'secret', rarity: 'ancient', rarityLabel: 'Ancient', stars: 9,
    puffleElement: 'Obsidian', habitatLabel: 'Blackglass Vault', habitats: ['crystal', 'shadowveil'],
    likes: 'Lava Cookie', favoriteToy: 'Pebble Puzzle', price: 545, titan: 'Blackglass Sovereign',
    style: { primary: '#D5D2DE', secondary: '#F4F2F8', belly: '#FFFFFF', ear: '#B5B0C2', iris: '#5C5470', eyeShadow: '#221E2C', leaf: '#8F89A3', leafGlow: '#EDEAF3', pads: '#D9D4E0' },
    personality: ['🗿 Ancient', '🖤 Still', '🔥 Volcanic', '🛡️ Unmoved'],
    lore: 'Obsidian Puffles cooled too fast and kept the heat inside. Their coat rings like a struck bell and shows a seam of old fire when they yawn, which is the only time they ever look surprised.',
    stats: { fluffiness: 80, cuddliness: 74, magic: 94, joy: 76, luck: 88 },
    gene: { name: 'Obsidian Shell', icon: '🗿', desc: 'XP gains +16% and naps last 10% longer.', effect: { xp: 1.16, energyDecay: 0.9 } },
    traits: [
      { name: 'Glass Armor', icon: '🛡️', level: 1, bond: 0 },
      { name: 'Echo Knock', icon: '🔔', level: 5, bond: 10 },
      { name: 'Volcanic Edge', icon: '🔥', level: 12, bond: 30 },
      { name: 'Vault Guard', icon: '🔐', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Obsidian Helm', icon: '⛑️', level: 30, bond: 0 },
      { name: 'Blackglass Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_cometkin', element: 'sp_cometkin', name: 'Cometkin Puffle', short: 'Cometkin', icon: '☄️',
    tier: 'creator', rarity: 'divine', rarityLabel: 'Celestial',
    eggRarity: 'celestial', stars: 10,
    puffleElement: 'Cometfall', habitatLabel: 'Cometfall Perch', habitats: ['celestial', 'aurora'],
    likes: 'Star Pop', favoriteToy: 'Spark Wand', price: 600, titan: 'Comettail Sovereign',
    style: { primary: '#D9E8FF', secondary: '#F5FAFF', belly: '#FFFFFF', ear: '#B4CDF0', iris: '#4A6FA8', eyeShadow: '#1B2C4A', leaf: '#93B4DE', leafGlow: '#EDF5FF', pads: '#DCE8F7' },
    personality: ['☄️ Swift', '🌌 Vast', '✨ Bright', '🛰️ Wandering'],
    lore: 'A Cometkin arrives on a trail of cold sparks and leaves one behind. They cross the whole Hollow in a night, always in the same arc, and never once land in the same spot twice.',
    stats: { fluffiness: 88, cuddliness: 80, magic: 96, joy: 88, luck: 94 },
    gene: { name: 'Comet Trail', icon: '☄️', desc: 'XP gains +20% and games pay +16 coins.', effect: { xp: 1.2, gameCoins: 16 } },
    traits: [
      { name: 'Tail Streak', icon: '☄️', level: 1, bond: 0 },
      { name: 'Starfall Step', icon: '🌠', level: 5, bond: 10 },
      { name: 'Orbit Nap', icon: '🛰️', level: 12, bond: 30 },
      { name: 'Comet Call', icon: '📣', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Comet Halo', icon: '✨', level: 30, bond: 0 },
      { name: 'Comettail Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_halokin', element: 'sp_halokin', name: 'Halokin Puffle', short: 'Halokin', icon: '🕊️',
    tier: 'secret', rarity: 'divine', rarityLabel: 'Divine', stars: 10,
    puffleElement: 'Halo', habitatLabel: 'Halodome', habitats: ['celestial', 'genesiscore'],
    likes: 'Sun Nectar', favoriteToy: 'Balloon Bud', price: 620, titan: 'Halolight Sovereign',
    style: { primary: '#FFF1D0', secondary: '#FFFDF4', belly: '#FFFFFF', ear: '#FFE3A8', iris: '#C99333', eyeShadow: '#55390B', leaf: '#F5D488', leafGlow: '#FFFAE6', pads: '#F7E7C6' },
    personality: ['😇 Serene', '🕊️ Kind', '✨ Radiant', '🙏 Steady'],
    lore: 'A ring of warm light circles every Halokin and brightens when it is thanked. They hold the doors of the Halodome open for anyone, and they have never been seen to eat anything except sunlight and the occasional nectar drop.',
    stats: { fluffiness: 90, cuddliness: 90, magic: 94, joy: 92, luck: 92 },
    gene: { name: 'Halolight', icon: '😇', desc: 'XP gains +24% and care builds 15% more bond.', effect: { xp: 1.24, petBond: 1.15 } },
    traits: [
      { name: 'Halo Glow', icon: '😇', level: 1, bond: 0 },
      { name: 'Wing Hush', icon: '🕊️', level: 5, bond: 10 },
      { name: 'Vow of Light', icon: '💫', level: 12, bond: 30 },
      { name: 'Prayer Nap', icon: '🙏', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Seraph Halo', icon: '✨', level: 30, bond: 0 },
      { name: 'Halolight Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_everstar', element: 'sp_everstar', name: 'Everstar Puffle', short: 'Everstar', icon: '✨',
    tier: 'creator', rarity: 'creator', rarityLabel: 'Eternal',
    eggRarity: 'eternal', stars: 11,
    puffleElement: 'Evershine', habitatLabel: 'Everlit Court', habitats: ['celestial', 'worldheart'],
    likes: 'Cloud Feast', favoriteToy: 'Wind Kite', price: 660, titan: 'Everlight Sovereign',
    style: { primary: '#FFF6D2', secondary: '#FFFBEA', belly: '#FFFFFF', ear: '#FFE9AE', iris: '#C79A2E', eyeShadow: '#4E3508', leaf: '#F6DB8C', leafGlow: '#FFFCEB', pads: '#F8EAC8' },
    personality: ['✨ Everlit', '🌞 Warm', '♾️ Endless', '🌟 Certain'],
    lore: 'Everstar Puffles burn without consuming themselves, which the Hollows old books list under mysteries rather than species. They keep the Everlit Court lit through the winter and have never been seen to sleep through a dawn.',
    stats: { fluffiness: 92, cuddliness: 88, magic: 98, joy: 90, luck: 96 },
    gene: { name: 'Evershine', icon: '✨', desc: 'XP gains +28% and gifts arrive 20% sooner.', effect: { xp: 1.28, giftSpeed: 1.2 } },
    traits: [
      { name: 'Ever Glow', icon: '✨', level: 1, bond: 0 },
      { name: 'Timeless Nap', icon: '♾️', level: 5, bond: 10 },
      { name: 'Star Vow', icon: '🌟', level: 12, bond: 30 },
      { name: 'Dawn Return', icon: '🌅', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Everstar Halo', icon: '🌟', level: 30, bond: 0 },
      { name: 'Everlight Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_crownforge', element: 'sp_crownforge', name: 'Crownforge Puffle', short: 'Crownforge', icon: '🔨',
    tier: 'creator', rarity: 'creator', rarityLabel: 'Creator', stars: 11,
    puffleElement: 'Forgefire', habitatLabel: 'Crownforge Deep', habitats: ['ember', 'emberpeak'],
    likes: 'Ember Steak', favoriteToy: 'Acorn Drum', price: 700, titan: 'Forgecrown Sovereign',
    style: { primary: '#FBD9C0', secondary: '#FFF4EA', belly: '#FFFFFF', ear: '#F0BC97', iris: '#B45B2A', eyeShadow: '#4A210C', leaf: '#E59B69', leafGlow: '#FFEFE0', pads: '#F7DDC8' },
    personality: ['🔨 Industrious', '🔥 Fiery', '👑 Proud', '🛠️ Skilled'],
    lore: 'Crownforge Puffles were made in the forge and never left it. They hammer out crowns for the other courts, wear none of their own, and keep a coal warm under the tongue for the day someone needs one.',
    stats: { fluffiness: 94, cuddliness: 86, magic: 98, joy: 90, luck: 94 },
    gene: { name: 'Forgefire', icon: '🔨', desc: 'Games pay +20 coins and XP gains +30%.', effect: { gameCoins: 20, xp: 1.3 } },
    traits: [
      { name: 'Anvil Tap', icon: '🔨', level: 1, bond: 0 },
      { name: 'Spark Spit', icon: '✨', level: 5, bond: 10 },
      { name: 'Crown Cast', icon: '👑', level: 12, bond: 30 },
      { name: 'Molten Nap', icon: '🔥', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Forge Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Forgefire Regalia', icon: '🏆', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_firstword', element: 'sp_firstword', name: 'Firstword Puffle', short: 'Firstword', icon: '📖',
    tier: 'creator', rarity: 'creator', rarityLabel: 'God',
    eggRarity: 'god', stars: 11,
    puffleElement: 'Firstword', habitatLabel: 'Library of First Light', habitats: ['genesiscore', 'night'],
    likes: 'Cloud Feast', favoriteToy: 'Plush Star', price: 730, titan: 'Firstword Sovereign',
    style: { primary: '#FFFBE6', secondary: '#FFFFFF', belly: '#FFFFFF', ear: '#FFEFC0', iris: '#C9A23C', eyeShadow: '#59400C', leaf: '#FBE7A8', leafGlow: '#FFFDF0', pads: '#FBF0D8' },
    personality: ['📖 Wise', '🤍 Quiet', '✨ True', '🕰️ Old'],
    lore: 'The Firstword Puffle was here before the first name was given, and it has been reading ever since. It answers questions by opening to a page, and the page is always the one you needed, even when you did not know you had asked.',
    stats: { fluffiness: 96, cuddliness: 94, magic: 100, joy: 94, luck: 100 },
    gene: { name: 'Firstword', icon: '📖', desc: 'XP gains +34% and tasks pay +24 coins.', effect: { xp: 1.34, taskCoins: 24 } },
    traits: [
      { name: 'First Letter', icon: '📖', level: 1, bond: 0 },
      { name: 'Naming Breath', icon: '💬', level: 5, bond: 10 },
      { name: 'Story Ward', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Quiet Reading', icon: '🕯️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Firstword Halo', icon: '✨', level: 30, bond: 0 },
      { name: 'Library Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_honeymallow', element: 'sp_honeymallow', name: 'Honey Marshmallow Puffle', short: 'Honey Mallow', icon: '🍡',
    tier: 'uncommon', rarity: 'uncommon', rarityLabel: 'Uncommon', stars: 2,
    puffleElement: 'Honey', habitatLabel: 'Honeyhollow Meadow', habitats: ['grove', 'sugar'],
    likes: 'Honey Marshmallow', price: 95, titan: 'Honeycomb Cuddlekeep',
    style: { primary: '#FFE7B8', secondary: '#FFF6E3', belly: '#FFFBEF', ear: '#FFE0A6', iris: '#E39A2E', eyeShadow: '#8A5A17', leaf: '#F5B94A', leafGlow: '#FFE9B0', pads: '#FBE3D0' },
    personality: ['🍯 Sweet', '🐝 Busy', '🤍 Cuddly', '🌼 Warm'],
    lore: 'Honey Marshmallow Puffles are spun from warm honey and soft mallow. They carry a faint beeswax shine in their fluff and hum while they work, though nobody has caught them doing any work.',
    stats: { fluffiness: 88, cuddliness: 92, magic: 66, joy: 86, luck: 62 },
    gene: { name: 'Honey Warmth', icon: '🍯', desc: 'Pets build +15% more bond and joy fades 10% slower.', effect: { petBond: 1.15, joyMod: 0.9 } },
    traits: [
      { name: 'Honey Nap', icon: '💤', level: 1, bond: 0 },
      { name: 'Sticky Paws', icon: '🐾', level: 5, bond: 10 },
      { name: 'Comb Cache', icon: '🍯', level: 12, bond: 30 },
      { name: 'Cuddle Drizzle', icon: '🤍', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Warm Hive', icon: '🧺', level: 30, bond: 0 },
      { name: 'Golden Drizzle', icon: '✨', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_toastmallow', element: 'sp_toastmallow', name: 'Toasted Mallow Puffle', short: 'Toast Mallow', icon: '🍢',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Ember', habitatLabel: 'Cinder Mallow Downs', habitats: ['ember', 'sugar'],
    likes: 'Toasted Mallow', price: 120, titan: 'Embercrisp Guardian',
    style: { primary: '#FFD2A6', secondary: '#FFF0DE', belly: '#FFF7EC', ear: '#FFC08A', iris: '#FF8A3D', eyeShadow: '#7A3A12', leaf: '#FF9E52', leafGlow: '#FFD9AE', pads: '#FBD9C4' },
    personality: ['🔥 Toasty', '😌 Cozy', '🍢 Crisp', '✨ Brave'],
    lore: 'Hold a Toasted Mallow Puffle too long and it smells like the last night of summer. They nap beside campfires and wake up with a perfectly golden crust they are very proud of.',
    stats: { fluffiness: 84, cuddliness: 88, magic: 74, joy: 80, luck: 60 },
    gene: { name: 'Crisp Glow', icon: '🍢', desc: 'Night games pay +4 coins and XP gains +8%.', effect: { nightCoins: 4, xp: 1.08 } },
    traits: [
      { name: 'Toast Roll', icon: '🍞', level: 1, bond: 0 },
      { name: 'Ember Crust', icon: '🔥', level: 5, bond: 10 },
      { name: 'Marsh Melt', icon: '🫠', level: 12, bond: 30 },
      { name: 'Warm Crumb', icon: '🥨', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Campfire Crown', icon: '🏕', level: 30, bond: 0 },
      { name: 'Golden Sear', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Marshmallow Stack',
    favoriteGame: 'Star Counting',
  },
  {
    key: 'sp_honeycombfluff', element: 'sp_honeycombfluff', name: 'Honeycomb Fluff Puffle', short: 'Comb Fluff', icon: '🍯',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Honey', habitatLabel: 'Ambercomb Grove', habitats: ['grove', 'sugar'],
    likes: 'Honeycomb Cake', price: 130, titan: 'Golden Comb Sovereign',
    style: { primary: '#FFD770', secondary: '#FFF4CF', belly: '#FFFBEA', ear: '#FFC94D', iris: '#C98A18', eyeShadow: '#6E4A0C', leaf: '#FFB627', leafGlow: '#FFE8A3', pads: '#F7E2C8' },
    personality: ['🍯 Patient', '🐝 Orderly', '🌟 Proud', '🫙 Prepared'],
    lore: 'Every Honeycomb Fluff Puffle keeps a tiny wax cellar somewhere on its person. Ask about it and it will pretend not to know what you mean while checking that it is still there.',
    stats: { fluffiness: 82, cuddliness: 80, magic: 72, joy: 84, luck: 70 },
    gene: { name: 'Comb Cache', icon: '🍯', desc: 'Check-ins pay +4 bonus coins and joy fades 8% slower.', effect: { checkinCoins: 4, joyMod: 0.92 } },
    traits: [
      { name: 'Comb Count', icon: '🐝', level: 1, bond: 0 },
      { name: 'Wax Polish', icon: '🕯', level: 5, bond: 10 },
      { name: 'Honey Larder', icon: '🫙', level: 12, bond: 30 },
      { name: 'Comb Crown', icon: '👑', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Hive Song', icon: '🎶', level: 30, bond: 0 },
      { name: 'Golden Harvest', icon: '🌾', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_amberfluff', element: 'sp_amberfluff', name: 'Amber Fluff Puffle', short: 'Amber Fluff', icon: '🧁',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Sun', habitatLabel: 'Amberglow Terrace', habitats: ['sugar', 'aurora'],
    likes: 'Honey Pudding', price: 165, titan: 'Ambersugar Primarch',
    style: { primary: '#FFCF8F', secondary: '#FFF2E0', belly: '#FFFAF0', ear: '#FFBF6B', iris: '#D9822B', eyeShadow: '#6B3A10', leaf: '#FFB55C', leafGlow: '#FFE2B8', pads: '#F9DDCB' },
    personality: ['🧁 Golden', '💛 Affectionate', '🍮 Soft', '🌅 Warm'],
    lore: 'Amber Fluff Puffles glow warmer the happier they get, which makes them excellent nightlights and terrible hide-and-seek partners. Their puddings never cool and never spill.',
    stats: { fluffiness: 90, cuddliness: 94, magic: 70, joy: 88, luck: 64 },
    gene: { name: 'Sugar Amber', icon: '🧁', desc: 'Pets pay +3 coins and joy fades 12% slower.', effect: { petCoins: 3, joyDecay: 0.88 } },
    traits: [
      { name: 'Amber Glaze', icon: '🍬', level: 1, bond: 0 },
      { name: 'Sugar Shell', icon: '🍭', level: 5, bond: 10 },
      { name: 'Warm Caramel', icon: '🍮', level: 12, bond: 30 },
      { name: 'Golden Crumb', icon: '✨', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Amber Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Cascade Glow', icon: '🌅', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_cloverhoney', element: 'sp_cloverhoney', name: 'Clover Honey Puffle', short: 'Clover Honey', icon: '🍀',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Flower', habitatLabel: 'Cloverhollow Mead', habitats: ['grove', 'bloomroot'],
    likes: 'Sun Nectar', price: 210, titan: 'Cloverhive Monarch',
    style: { primary: '#D7F3A1', secondary: '#F6FFE6', belly: '#FCFFF4', ear: '#C4EA84', iris: '#5FA22E', eyeShadow: '#2F5A16', leaf: '#8FD44E', leafGlow: '#E2FFB8', pads: '#F4E8D2' },
    personality: ['🍀 Lucky', '🐝 Steady', '🌼 Gentle', '💚 Loyal'],
    lore: 'Clover Honey Puffles find four-leaf clovers without looking. They keep whole hives fed through winter and the hives, in exchange, never sting them. No one has worked out how.',
    stats: { fluffiness: 86, cuddliness: 88, magic: 78, joy: 92, luck: 88 },
    gene: { name: 'Clover Harvest', icon: '🍀', desc: 'Games pay +5 coins and XP gains +12%.', effect: { gameCoins: 5, xp: 1.12 } },
    traits: [
      { name: 'Clover Find', icon: '🍀', level: 1, bond: 0 },
      { name: 'Nectar Sip', icon: '🐝', level: 5, bond: 10 },
      { name: 'Lucky Comb', icon: '🍯', level: 12, bond: 30 },
      { name: 'Hive Heart', icon: '💚', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Meadow Crown', icon: '🌼', level: 30, bond: 0 },
      { name: 'Golden Clover', icon: '🌟', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_squishmallow', element: 'sp_squishmallow', name: 'Squishy Marshmallow Puffle', short: 'Squishy', icon: '🫧',
    tier: 'common', rarity: 'common', rarityLabel: 'Common', stars: 1,
    puffleElement: 'Wind', habitatLabel: 'Squishmallow Downs', habitats: ['sugar', 'dream'],
    likes: 'Marshmallow Cloud', price: 80, titan: 'Squishcloud Buddy',
    style: { primary: '#FFF1F5', secondary: '#FFFFFF', belly: '#FFFFFF', ear: '#FFE4EC', iris: '#D98FA8', eyeShadow: '#7A4256', leaf: '#F7B9CB', leafGlow: '#FFE7EF', pads: '#FFE3EA' },
    personality: ['🫧 Squishy', '☁️ Floating', '🤍 Sweet', '😴 Drowsy'],
    lore: 'Squishy Marshmallow Puffles are essentially a cloud that has been told it is a puffle. Press one gently and it makes a small honk of contentment that is impossible to stop wanting to hear again.',
    stats: { fluffiness: 94, cuddliness: 90, magic: 48, joy: 82, luck: 58 },
    gene: { name: 'Squish Soft', icon: '🫧', desc: 'Hunger fades 6% slower and joy fades 5% slower.', effect: { decay: 0.94, joyMod: 0.95 } },
    traits: [
      { name: 'Squish Nap', icon: '💤', level: 1, bond: 0 },
      { name: 'Puff Bounce', icon: '🎈', level: 5, bond: 10 },
      { name: 'Fluff Squeeze', icon: '🧸', level: 12, bond: 30 },
      { name: 'Soft Landing', icon: '🍃', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Cloud Squish', icon: '☁️', level: 30, bond: 0 },
      { name: 'Marshmallow Crown', icon: '👑', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
    favoriteGame: 'Puddle Hop',
  },
  {
    key: 'sp_bouncemallow', element: 'sp_bouncemallow', name: 'Bouncy Mallow Puffle', short: 'Bouncy', icon: '🎾',
    tier: 'uncommon', rarity: 'uncommon', rarityLabel: 'Uncommon', stars: 2,
    puffleElement: 'Wind', habitatLabel: 'Bounce Paddock', habitats: ['sugar', 'neon'],
    likes: 'Star Pop', price: 100, titan: 'Bouncefluff Champion',
    style: { primary: '#FFE0F0', secondary: '#FFF4FB', belly: '#FFFCFF', ear: '#FFC7E6', iris: '#E96FB4', eyeShadow: '#7B2D5C', leaf: '#FF9BD2', leafGlow: '#FFDCF0', pads: '#FFE0EF' },
    personality: ['🎾 Bouncy', '🌟 Bright', '🌀 Restless', '💗 Cheerful'],
    lore: 'A Bouncy Mallow Puffle cannot sit still for longer than nine seconds, which it counts out loud. It treats every floor, wall and ceiling as a suggestion and gravity as a personal rival.',
    stats: { fluffiness: 80, cuddliness: 86, magic: 60, joy: 90, luck: 72 },
    gene: { name: 'Spring Fluff', icon: '🎾', desc: 'Energy fades 10% slower and XP gains +10%.', effect: { energyDecay: 0.9, xp: 1.1 } },
    traits: [
      { name: 'Hop Start', icon: '🐇', level: 1, bond: 0 },
      { name: 'Spring Step', icon: '🌀', level: 5, bond: 10 },
      { name: 'Bounce Back', icon: '🎾', level: 12, bond: 30 },
      { name: 'Air Tumble', icon: '🤸', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Sky Bounce', icon: '🌤', level: 30, bond: 0 },
      { name: 'Champion Spring', icon: '🏆', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Ball',
  },
  {
    key: 'sp_pillowmallow', element: 'sp_pillowmallow', name: 'Pillow Mallow Puffle', short: 'Pillow', icon: '🛏️',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Moon', habitatLabel: 'Pillowdrift Nook', habitats: ['dream', 'night'],
    likes: 'Moon Pie', price: 125, titan: 'Pillowdream Sovereign',
    style: { primary: '#E7E2FF', secondary: '#F7F5FF', belly: '#FFFFFF', ear: '#D8D1FF', iris: '#8E7BD9', eyeShadow: '#40356B', leaf: '#B7A8F2', leafGlow: '#EDE7FF', pads: '#EDE3F7' },
    personality: ['😴 Sleepy', '🌙 Dreamy', '🤍 Gentle', '🛏 Cozy'],
    lore: 'Pillow Mallow Puffles sleep about twenty hours a day and spend the other four arranging where to sleep next. Their fluff holds dreams so well that keepers wake up remembering them.',
    stats: { fluffiness: 92, cuddliness: 88, magic: 68, joy: 74, luck: 60 },
    gene: { name: 'Pillow Drift', icon: '🛏', desc: 'Energy fades 15% slower and joy fades 7% slower.', effect: { energyDecay: 0.85, joyDecay: 0.93 } },
    traits: [
      { name: 'Slow Blink', icon: '😴', level: 1, bond: 0 },
      { name: 'Pillow Hug', icon: '🤍', level: 5, bond: 10 },
      { name: 'Dream Drift', icon: '🌙', level: 12, bond: 30 },
      { name: 'Soft Snore', icon: '💤', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Night Cloud', icon: '☁️', level: 30, bond: 0 },
      { name: 'Dream Sovereign', icon: '👑', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_jellymallow', element: 'sp_jellymallow', name: 'Jelly Mallow Puffle', short: 'Jelly Mallow', icon: '🍮',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Water', habitatLabel: 'Jellywobble Bay', habitats: ['tide', 'sugar'],
    likes: 'Honey Pudding', price: 135, titan: 'Jellywobble Regent',
    style: { primary: '#DFF6FF', secondary: '#F5FDFF', belly: '#FFFFFF', ear: '#C9EFFF', iris: '#43A8C9', eyeShadow: '#1F566B', leaf: '#7FD6EC', leafGlow: '#E4FAFF', pads: '#D9EEF7' },
    personality: ['🍮 Wobbly', '💧 Shy', '🌊 Bubbly', '🤍 Tender'],
    lore: 'Jelly Mallow Puffles ripple when they are happy and set slightly when they are nervous. They can be carried in a bowl, which they consider an honour and not a limitation.',
    stats: { fluffiness: 96, cuddliness: 84, magic: 64, joy: 86, luck: 64 },
    gene: { name: 'Jelly Glide', icon: '🍮', desc: 'Stays clean 10% longer and hunger fades 7% slower.', effect: { cleanDecay: 0.9, hungerDecay: 0.93 } },
    traits: [
      { name: 'Jelly Wobble', icon: '🍮', level: 1, bond: 0 },
      { name: 'Drop Slide', icon: '💧', level: 5, bond: 10 },
      { name: 'Soft Set', icon: '🤍', level: 12, bond: 30 },
      { name: 'Puddle Dance', icon: '🌊', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Jelly Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Sugar Tide', icon: '🌊', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_wobblemallow', element: 'sp_wobblemallow', name: 'Wobble Mallow Puffle', short: 'Wobble', icon: '🌀',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Rainbow', habitatLabel: 'Wobbleglass Court', habitats: ['sugar', 'crystal'],
    likes: 'Cloud Sorbet', price: 170, titan: 'Wobblecrown Archon',
    style: { primary: '#FFE9FA', secondary: '#FFF7FD', belly: '#FFFFFF', ear: '#FFD6F2', iris: '#C86FD4', eyeShadow: '#5B2A63', leaf: '#F0A6E6', leafGlow: '#FFE2FA', pads: '#FBE0F2' },
    personality: ['🌀 Silly', '🌈 Showy', '💜 Sweet', '✨ Dramatic'],
    lore: 'Wobble Mallow Puffles believe they are made of rainbows and behave accordingly. They wobble in colours, leave pastel smudges on everything, and take compliments as their natural due.',
    stats: { fluffiness: 90, cuddliness: 88, magic: 76, joy: 94, luck: 70 },
    gene: { name: 'Wobble Charm', icon: '🌀', desc: 'Pets build +20% more bond and games pay +3 coins.', effect: { petBond: 1.2, gameCoins: 3 } },
    traits: [
      { name: 'Wobble Walk', icon: '🌀', level: 1, bond: 0 },
      { name: 'Rainbow Jig', icon: '🌈', level: 5, bond: 10 },
      { name: 'Charm Squeeze', icon: '💜', level: 12, bond: 30 },
      { name: 'Crown Wobble', icon: '👑', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Prism Wobble', icon: '🔮', level: 30, bond: 0 },
      { name: 'Archon Sway', icon: '🌟', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_honeyicecube', element: 'sp_honeyicecube', name: 'Honey Ice Cube Puffle', short: 'Honey Ice', icon: '🧊',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Ice', habitatLabel: 'Amberfrost Hollow', habitats: ['crystal', 'aurora'],
    likes: 'Honey Ice Cube', price: 140, titan: 'Frostcomb Warden',
    style: { primary: '#E9F8FF', secondary: '#FFFFFF', belly: '#FFFFFF', ear: '#D3F1FF', iris: '#4FB6DC', eyeShadow: '#20566B', leaf: '#9FDFF5', leafGlow: '#EAFBFF', pads: '#F2E6DC' },
    personality: ['🧊 Cool', '🍯 Sweet', '❄️ Still', '🐝 Busy'],
    lore: 'A cube of frozen honey with a puffle inside it, or a puffle with a cube of frozen honey inside it, depending on who is asked. Both answers are given with total confidence.',
    stats: { fluffiness: 86, cuddliness: 80, magic: 78, joy: 72, luck: 66 },
    gene: { name: 'Cold Comb', icon: '🧊', desc: 'Night games pay +4 coins and energy fades 10% slower.', effect: { nightCoins: 4, energyDecay: 0.9 } },
    traits: [
      { name: 'Cube Chill', icon: '🧊', level: 1, bond: 0 },
      { name: 'Frost Comb', icon: '❄️', level: 5, bond: 10 },
      { name: 'Honey Core', icon: '🍯', level: 12, bond: 30 },
      { name: 'Glacier Nap', icon: '🌨', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Ice Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Freeze Hive', icon: '🐝', level: 45, bond: 90 },
    ],
    favoriteToy: 'Ice Cube Tumbler',
  },
  {
    key: 'sp_frozenhoney', element: 'sp_frozenhoney', name: 'Frozen Honey Puffle', short: 'Frozen Honey', icon: '❄️',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Ice', habitatLabel: 'Glacier Nectar Shelf', habitats: ['aurora', 'crystal'],
    likes: 'Cloud Sorbet', price: 175, titan: 'Glacier Nectar Lord',
    style: { primary: '#DCEFFF', secondary: '#F3FAFF', belly: '#FFFFFF', ear: '#C4E4FF', iris: '#3585C9', eyeShadow: '#173E63', leaf: '#7EBFEE', leafGlow: '#DFF3FF', pads: '#E8E1F2' },
    personality: ['❄️ Reserved', '🍯 Patient', '🥶 Hardy', '🌟 Proud'],
    lore: 'Frozen Honey Puffles keep nectar at the exact temperature of a winter morning. They are immune to brain freeze and mildly offended by warm drinks of any kind.',
    stats: { fluffiness: 88, cuddliness: 78, magic: 84, joy: 70, luck: 72 },
    gene: { name: 'Nectar Freeze', icon: '❄️', desc: 'Games pay +4 coins and XP gains +10%.', effect: { gameCoins: 4, xp: 1.1 } },
    traits: [
      { name: 'Frost Sip', icon: '🥶', level: 1, bond: 0 },
      { name: 'Nectar Ice', icon: '🍯', level: 5, bond: 10 },
      { name: 'Snow Comb', icon: '🌨', level: 12, bond: 30 },
      { name: 'Glacier Hug', icon: '🤍', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Winter Hive', icon: '🐝', level: 30, bond: 0 },
      { name: 'Frozen Crown', icon: '👑', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_ambergleam', element: 'sp_ambergleam', name: 'Amber Ice Gleam Puffle', short: 'Amber Gleam', icon: '🔶',
    tier: 'legendary', rarity: 'legendary', rarityLabel: 'Legendary', stars: 5,
    puffleElement: 'Crystal', habitatLabel: 'Amberglass Vault', habitats: ['crystal', 'ember'],
    likes: 'Honeycomb Cake', price: 215, titan: 'Amberglass Sovereign',
    style: { primary: '#FFEDC2', secondary: '#FFF9E8', belly: '#FFFDF6', ear: '#FFE1A8', iris: '#C7862B', eyeShadow: '#63410F', leaf: '#FFC96B', leafGlow: '#FFEFC9', pads: '#F7E8DB' },
    personality: ['🔶 Gleaming', '👑 Regal', '🍯 Rich', '✨ Calm'],
    lore: 'Amber Ice Gleam Puffles are said to be the only creatures that can freeze sunlight without dimming it. Their fluff holds small amber faceted shards, and they polish them when nervous.',
    stats: { fluffiness: 90, cuddliness: 84, magic: 88, joy: 80, luck: 86 },
    gene: { name: 'Amber Refraction', icon: '🔶', desc: 'Day games pay +5 coins and pets build +12% more bond.', effect: { dayCoins: 5, petBond: 1.12 } },
    traits: [
      { name: 'Amber Shine', icon: '✨', level: 1, bond: 0 },
      { name: 'Prism Cut', icon: '🔶', level: 5, bond: 10 },
      { name: 'Warm Facet', icon: '🍯', level: 12, bond: 30 },
      { name: 'Vault Glow', icon: '🌟', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Amber Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Glass Hive', icon: '🐝', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_glaciercomb', element: 'sp_glaciercomb', name: 'Glacier Comb Puffle', short: 'Glacier Comb', icon: '🏔️',
    tier: 'mythic', rarity: 'mythic', rarityLabel: 'Mythic', stars: 6,
    puffleElement: 'Ice', habitatLabel: 'Glaciercomb Spire', habitats: ['crystal', 'shadowveil'],
    likes: 'Aurora Bun', price: 265, titan: 'Glaciercomb Eternal',
    style: { primary: '#E6F2FF', secondary: '#F8FCFF', belly: '#FFFFFF', ear: '#CDE4FF', iris: '#2F6FA8', eyeShadow: '#123A5C', leaf: '#8FB8E8', leafGlow: '#E4F1FF', pads: '#EFE6E2' },
    personality: ['🏔 Ancient', '❄️ Stern', '🐝 Steady', '🌌 Reverent'],
    lore: 'The oldest of the honey ice line, a Glacier Comb Puffle carries a whole frozen hive in its fluff. The bees inside are asleep and the puffle is extremely clear that they should stay that way.',
    stats: { fluffiness: 92, cuddliness: 76, magic: 94, joy: 74, luck: 90 },
    gene: { name: 'Deep Freeze Hive', icon: '🏔', desc: 'Night games pay +6 coins, XP gains +14% and joy fades 10% slower.', effect: { nightCoins: 6, xp: 1.14, joyMod: 0.9 } },
    traits: [
      { name: 'Spire Sit', icon: '🏔', level: 1, bond: 0 },
      { name: 'Comb Ice', icon: '🍯', level: 5, bond: 10 },
      { name: 'Eternal Snow', icon: '❄️', level: 12, bond: 30 },
      { name: 'Glacier Crown', icon: '👑', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Hive Heartbeat', icon: '🐝', level: 30, bond: 0 },
      { name: 'Eternal Winter', icon: '🌌', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_cp_red', element: 'sp_cp_red', name: 'Red Puffle', short: 'Red', icon: '🔴',
    tier: 'common', rarity: 'common', rarityLabel: 'Common', stars: 1,
    puffleElement: 'Fire', habitatLabel: 'Puffle Meadow', habitats: ['grove', 'ember'],
    likes: 'Carrot Crunch', price: 75, titan: 'Red Comet Puffle',
    style: { primary: '#FF9A9A', secondary: '#FFE6E6', belly: '#FFF6F6', ear: '#FF8A8A', iris: '#D93B3B', eyeShadow: '#6B1D1D', leaf: '#FFB3B3', leafGlow: '#FFE1E1', pads: '#F7DCD6' },
    personality: ['🔴 Bold', '🏃 Quick', '❤️ Warm', '☄️ Adventurous'],
    lore: 'The original Club Penguin red puffle: a little comet of a creature with more nerve than sense. It will try anything once and most things twice.',
    stats: { fluffiness: 70, cuddliness: 76, magic: 52, joy: 84, luck: 66 },
    gene: { name: 'Trailblazer', icon: '🔴', desc: 'Games pay +3 coins and XP gains +8%.', effect: { gameCoins: 3, xp: 1.08 } },
    traits: [
      { name: 'Red Dash', icon: '🏃', level: 1, bond: 0 },
      { name: 'Trail Paw', icon: '🐾', level: 5, bond: 10 },
      { name: 'Comet Kick', icon: '☄️', level: 12, bond: 30 },
      { name: 'Brave Heart', icon: '❤️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Red Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Meteor Run', icon: '🌠', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
    favoriteGame: 'Puddle Hop',
  },
  {
    key: 'sp_cp_blue', element: 'sp_cp_blue', name: 'Blue Puffle', short: 'Blue', icon: '🔵',
    tier: 'uncommon', rarity: 'uncommon', rarityLabel: 'Uncommon', stars: 2,
    puffleElement: 'Water', habitatLabel: 'Bubble Bay', habitats: ['tide', 'grove'],
    likes: 'Moon Berry', price: 90, titan: 'Blue Bubble Puffle',
    style: { primary: '#9ACBFF', secondary: '#E7F3FF', belly: '#F8FCFF', ear: '#8BBEFF', iris: '#3B78D9', eyeShadow: '#1B3A6B', leaf: '#B3D6FF', leafGlow: '#E4F1FF', pads: '#DCE9F7' },
    personality: ['🔵 Easygoing', '🫧 Bubbly', '🌊 Patient', '💙 Kind'],
    lore: 'The classic blue puffle, first through the door of every party and last to leave the pool. Its bubbles are considered good luck if one lands on you.',
    stats: { fluffiness: 72, cuddliness: 82, magic: 58, joy: 80, luck: 68 },
    gene: { name: 'Bubble Trail', icon: '🔵', desc: 'Gifts arrive 12% sooner and XP gains +8%.', effect: { giftSpeed: 1.12, xp: 1.08 } },
    traits: [
      { name: 'Bubble Pop', icon: '🫧', level: 1, bond: 0 },
      { name: 'Puddle Splash', icon: '💧', level: 5, bond: 10 },
      { name: 'Blue Dive', icon: '🌊', level: 12, bond: 30 },
      { name: 'Wave Heart', icon: '💙', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Bubble Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Deep Tide', icon: '🌊', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
  },
  {
    key: 'sp_cp_pink', element: 'sp_cp_pink', name: 'Pink Puffle', short: 'Pink', icon: '🩷',
    tier: 'uncommon', rarity: 'uncommon', rarityLabel: 'Uncommon', stars: 2,
    puffleElement: 'Flower', habitatLabel: 'Petal Puff Meadow', habitats: ['grove', 'sugar'],
    likes: 'Berry Cheesecake', price: 95, titan: 'Pink Petal Puffle',
    style: { primary: '#FFC7DF', secondary: '#FFEFF6', belly: '#FFF9FC', ear: '#FFB8D6', iris: '#E46FA8', eyeShadow: '#7A2C52', leaf: '#FFA8CD', leafGlow: '#FFE3F0', pads: '#FFE2EE' },
    personality: ['🩷 Affectionate', '🌸 Dainty', '💗 Sweet', '✨ Romantic'],
    lore: 'The pink puffle from the first Club Penguin parties: all soft edges and quicker affections. It arranges flowers for keepers and expects the arrangement to be discussed.',
    stats: { fluffiness: 80, cuddliness: 90, magic: 56, joy: 88, luck: 70 },
    gene: { name: 'Petal Steps', icon: '🩷', desc: 'Pets build +12% more bond and joy fades 10% slower.', effect: { petBond: 1.12, joyMod: 0.9 } },
    traits: [
      { name: 'Petal Hop', icon: '🌸', level: 1, bond: 0 },
      { name: 'Pink Twirl', icon: '💗', level: 5, bond: 10 },
      { name: 'Flower Squeeze', icon: '🌷', level: 12, bond: 30 },
      { name: 'Sweet Heart', icon: '💖', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Petal Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Blossom Waltz', icon: '🌺', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_cp_black', element: 'sp_cp_black', name: 'Black Puffle', short: 'Black', icon: '⚫',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Shadow', habitatLabel: 'Shadowveil Puffle Den', habitats: ['night', 'shadowveil'],
    likes: 'Cinnamon Churro', price: 115, titan: 'Shadow Spark Puffle',
    style: { primary: '#6E6E86', secondary: '#B9B9CB', belly: '#D8D8E4', ear: '#5E5E75', iris: '#2F2F45', eyeShadow: '#111119', leaf: '#8A8AA3', leafGlow: '#C9C9DC', pads: '#8E8698' },
    personality: ['⚫ Deadpan', '🔥 Secretly warm', '💤 Still', '✨ Sparky'],
    lore: 'The black puffle of Club Penguin fame: flat expression, endless appetite for churros and marshmallows, and a suspicious habit of catching fire exactly when nobody is looking.',
    stats: { fluffiness: 84, cuddliness: 74, magic: 70, joy: 64, luck: 62 },
    gene: { name: 'Night Spark', icon: '⚫', desc: 'Night games pay +5 coins and energy fades 10% slower.', effect: { nightCoins: 5, energyDecay: 0.9 } },
    traits: [
      { name: 'Midnight Roll', icon: '🌑', level: 1, bond: 0 },
      { name: 'Spark Puff', icon: '✨', level: 5, bond: 10 },
      { name: 'Shadow Nap', icon: '💤', level: 12, bond: 30 },
      { name: 'Fire Friend', icon: '🔥', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Night Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Void Spark', icon: '🌌', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Ball',
  },
  {
    key: 'sp_cp_green', element: 'sp_cp_green', name: 'Green Puffle', short: 'Green', icon: '🟢',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Nature', habitatLabel: 'Green Grove Puffle Dell', habitats: ['grove', 'bloomroot'],
    likes: 'Leafy Greens', price: 125, titan: 'Green Grove Guardian Puffle',
    style: { primary: '#A9E09A', secondary: '#E9FBE4', belly: '#F9FFF6', ear: '#98D488', iris: '#3E8F2E', eyeShadow: '#1F4A16', leaf: '#86C96F', leafGlow: '#DDFBD1', pads: '#E4F2DA' },
    personality: ['🟢 Grounded', '🍃 Cheerful', '🌿 Practical', '💚 Steady'],
    lore: 'The green puffle is the gardener of the group, always with a leaf somewhere on its head. It has strong opinions about compost and will share them unprompted.',
    stats: { fluffiness: 76, cuddliness: 84, magic: 64, joy: 82, luck: 66 },
    gene: { name: 'Grove Whistle', icon: '🟢', desc: 'XP gains +10% and gifts arrive 15% sooner.', effect: { xp: 1.1, giftSpeed: 1.15 } },
    traits: [
      { name: 'Leaf Whistle', icon: '🍃', level: 1, bond: 0 },
      { name: 'Vine Swing', icon: '🌿', level: 5, bond: 10 },
      { name: 'Grove Nap', icon: '🌳', level: 12, bond: 30 },
      { name: 'Green Heart', icon: '💚', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Grove Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Forest Song', icon: '🎶', level: 45, bond: 90 },
    ],
  },
  {
    key: 'sp_cp_purple', element: 'sp_cp_purple', name: 'Purple Puffle', short: 'Purple', icon: '🟣',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Crystal', habitatLabel: 'Violet Vault', habitats: ['crystal', 'neon'],
    likes: 'Star Fruit', price: 160, titan: 'Violet Star Puffle',
    style: { primary: '#CDB4FF', secondary: '#F0E9FF', belly: '#FAF7FF', ear: '#BEA1FF', iris: '#7B4FD9', eyeShadow: '#3A1F6B', leaf: '#A98BFF', leafGlow: '#E7DCFF', pads: '#E7DEF7' },
    personality: ['🟣 Theatrical', '🌟 Dramatic', '🔮 Mystic', '💜 Proud'],
    lore: 'The purple puffle of Club Penguin legend, who knows a secret and will not say what it is. It dances well, sleeps late, and claims to have predicted everything that has ever happened.',
    stats: { fluffiness: 82, cuddliness: 86, magic: 80, joy: 90, luck: 74 },
    gene: { name: 'Violet Glide', icon: '🟣', desc: 'Pets pay +3 coins and joy fades 12% slower.', effect: { petCoins: 3, joyDecay: 0.88 } },
    traits: [
      { name: 'Star Twirl', icon: '🌟', level: 1, bond: 0 },
      { name: 'Violet Glide', icon: '🟣', level: 5, bond: 10 },
      { name: 'Prism Purr', icon: '🔮', level: 12, bond: 30 },
      { name: 'Star Heart', icon: '💜', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Violet Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Galaxy Dance', icon: '🌌', level: 45, bond: 90 },
    ],
    favoriteGame: 'Star Counting',
  },  {
    key: 'sp_foxglove', element: 'sp_foxglove', name: 'Foxglove Puffle', short: 'Foxglove', icon: '🌱',
    tier: 'unusual', rarity: 'unusual', rarityLabel: 'Unusual', stars: 2,
    puffleElement: 'Nature', habitatLabel: 'Foxglove Sanctum', habitats: ['grove', 'bloomroot'],
    likes: 'Honeycomb Cake', price: 250, titan: 'Bellvine Warden',
    style: { primary: '#A4E635', secondary: '#D9F99D', belly: '#F7FFE4', ear: '#22C55E', iris: '#4B8A14', eyeShadow: '#24420A', leaf: '#22C55E', leafGlow: '#EAFFC4', pads: '#E6F7C8' },
    personality: ['🌱 Curious', '✨ Bright', '🍃 Quick', '🌿 Wild'],
    lore: 'Foxglove Puffles sprout a fresh bell on their ear every spring and ring it at visitors they like. Botanists argue about what the ringing means. The puffles have not commented.',
    stats: { fluffiness: 84, cuddliness: 82, magic: 66, joy: 80, luck: 64 },
    gene: { name: 'Bellvine', icon: '🔔', desc: 'Tasks pay +4 coins and XP gains +8%.', effect: { taskCoins: 4, xp: 1.08 } },
    traits: [
      { name: 'Bell Sprout', icon: '🌱', level: 1, bond: 0 },
      { name: 'Petal Step', icon: '🍃', level: 5, bond: 10 },
      { name: 'Foxglove Ring', icon: '🔔', level: 12, bond: 30 },
      { name: 'Green Spark', icon: '✨', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Bellvine Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Wildflower Wish', icon: '🌼', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_tideglass', element: 'sp_tideglass', name: 'Tideglass Puffle', short: 'Tideglass', icon: '🔵',
    tier: 'veryrare', rarity: 'veryrare', rarityLabel: 'Very Rare', stars: 3,
    puffleElement: 'Water', habitatLabel: 'Tideglass Sanctum', habitats: ['tide', 'crystal'],
    likes: 'Honey Ice Cube', price: 380, titan: 'Deepglass Sovereign',
    style: { primary: '#1D4ED8', secondary: '#22D3EE', belly: '#F2FEFF', ear: '#0E7490', iris: '#0EA5C6', eyeShadow: '#08304A', leaf: '#22D3EE', leafGlow: '#D6FBFF', pads: '#CFE9F7' },
    personality: ['🌊 Deep', '💎 Clear', '🫧 Quiet', '🐚 Patient'],
    lore: 'A Tideglass Puffle is a wave that froze looking at something beautiful and never unfroze. Look through one and the Hollow appears in blue. It likes being looked through.',
    stats: { fluffiness: 86, cuddliness: 84, magic: 69, joy: 82, luck: 66 },
    gene: { name: 'Deepglass', icon: '💎', desc: 'Night games pay +5 coins and energy fades 10% slower.', effect: { nightCoins: 5, energyDecay: 0.9 } },
    traits: [
      { name: 'Glass Tide', icon: '🌊', level: 1, bond: 0 },
      { name: 'Deep Glimmer', icon: '💎', level: 5, bond: 10 },
      { name: 'Cold Current', icon: '🐚', level: 12, bond: 30 },
      { name: 'Shelf Song', icon: '🫧', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Tideglass Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Abyss Gleam', icon: '🌌', level: 45, bond: 90 },
    ],
    favoriteToy: 'Ice Cube Tumbler',
  },
  {
    key: 'sp_ivoryplume', element: 'sp_ivoryplume', name: 'Ivoryplume Puffle', short: 'Ivoryplume', icon: '✨',
    tier: 'elite', rarity: 'elite', rarityLabel: 'Elite', stars: 3,
    puffleElement: 'Light', habitatLabel: 'Ivoryplume Sanctum', habitats: ['aurora', 'crystal'],
    likes: 'Cloud Feast', price: 450, titan: 'Ivory Court Sovereign',
    style: { primary: '#F8E16C', secondary: '#D1D5DB', belly: '#FFFDF6', ear: '#FFF8E1', iris: '#C9A227', eyeShadow: '#6B5A1E', leaf: '#FFF8E1', leafGlow: '#FFFFFF', pads: '#F1EDE1' },
    personality: ['✨ Refined', '🤍 Poised', '👑 Proud', '🪶 Still'],
    lore: 'Ivoryplume Puffles keep their feathers in perfect order and consider a single loose down a personal failure. They are, annoyingly, always right about etiquette.',
    stats: { fluffiness: 86, cuddliness: 84, magic: 69, joy: 82, luck: 66 },
    gene: { name: 'Ivory Poise', icon: '✨', desc: 'Pets build +22% bond and gifts arrive 15% sooner.', effect: { petBond: 1.22, giftSpeed: 1.15 } },
    traits: [
      { name: 'Plume Settle', icon: '🪶', level: 1, bond: 0 },
      { name: 'Polished Step', icon: '✨', level: 5, bond: 10 },
      { name: 'Court Bow', icon: '🎀', level: 12, bond: 30 },
      { name: 'Ivory Guard', icon: '🛡️', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Ivory Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Absolute Grace', icon: '🕊️', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_runeglow', element: 'sp_runeglow', name: 'Runeglow Puffle', short: 'Runeglow', icon: '🔮',
    tier: 'arcane', rarity: 'arcane', rarityLabel: 'Arcane', stars: 4,
    puffleElement: 'Spirit', habitatLabel: 'Runeglow Sanctum', habitats: ['crystal', 'night'],
    likes: 'Moon Berry', price: 580, titan: 'Runewoven Archon',
    style: { primary: '#4338CA', secondary: '#818CF8', belly: '#F1EEFF', ear: '#6D28D9', iris: '#7C6BEA', eyeShadow: '#241C5C', leaf: '#818CF8', leafGlow: '#E6E2FF', pads: '#DDD6FE' },
    personality: ['🔮 Arcane', '📜 Studied', '🌙 Quiet', '✍️ Precise'],
    lore: 'Every Runeglow Puffle carries one rune it did not choose. It spends its whole life learning what the rune means, and the rune, patiently, waits.',
    stats: { fluffiness: 88, cuddliness: 86, magic: 72, joy: 84, luck: 68 },
    gene: { name: 'Rune Ward', icon: '🔮', desc: 'Check-ins pay +6 coins and joy fades 12% slower.', effect: { checkinCoins: 6, joyMod: 0.88 } },
    traits: [
      { name: 'Rune Read', icon: '📜', level: 1, bond: 0 },
      { name: 'Sigil Step', icon: '🔮', level: 5, bond: 10 },
      { name: 'Ward Weave', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Spell Hum', icon: '🎵', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Rune Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Written Fate', icon: '🌠', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_roseguard', element: 'sp_roseguard', name: 'Roseguard Puffle', short: 'Roseguard', icon: '🩷',
    tier: 'heroic', rarity: 'heroic', rarityLabel: 'Heroic', stars: 4,
    puffleElement: 'Fire', habitatLabel: 'Roseguard Sanctum', habitats: ['grove', 'ember'],
    likes: 'Toasted Mallow', price: 650, titan: 'Roseguard Champion',
    style: { primary: '#EC4899', secondary: '#F472B6', belly: '#FFF7FB', ear: '#DB2777', iris: '#C2185B', eyeShadow: '#5C0A2A', leaf: '#F472B6', leafGlow: '#FFE4F0', pads: '#FFE9F2' },
    personality: ['🩷 Brave', '⚔️ Loyal', '🌹 Warm', '🛡️ Steady'],
    lore: 'Roseguard Puffles stand between the Hollow and whatever is coming, and they do it with a rose tucked behind one ear. Nobody has ever seen one lose the rose.',
    stats: { fluffiness: 88, cuddliness: 86, magic: 72, joy: 84, luck: 68 },
    gene: { name: 'Rose Guard', icon: '🛡️', desc: 'Games pay +6 coins and pets build +15% bond.', effect: { gameCoins: 6, petBond: 1.15 } },
    traits: [
      { name: 'Thorn Guard', icon: '🌹', level: 1, bond: 0 },
      { name: 'Brave Step', icon: '⚔️', level: 5, bond: 10 },
      { name: 'Shield Petal', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Rose Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Roseguard Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Last Rose Standing', icon: '🌹', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
  },
  {
    key: 'sp_mistveil', element: 'sp_mistveil', name: 'Mistveil Puffle', short: 'Mistveil', icon: '⚔️',
    tier: 'mystic', rarity: 'mystic', rarityLabel: 'Mystic', stars: 5,
    puffleElement: 'Spirit', habitatLabel: 'Mistveil Sanctum', habitats: ['shadowveil', 'dream'],
    likes: 'Moon Pie', price: 720, titan: 'Mistveil Oracle',
    style: { primary: '#14B8A6', secondary: '#5EEAD4', belly: '#F0FFFE', ear: '#0F766E', iris: '#0E8C86', eyeShadow: '#04302E', leaf: '#5EEAD4', leafGlow: '#DDFFFB', pads: '#CBD5E1' },
    personality: ['⚔️ Mystic', '🌫️ Hidden', '🤍 Gentle', '🌙 Old'],
    lore: 'A Mistveil Puffle is mostly mist and partly opinion. When it walks through a room the room forgets it was ever empty.',
    stats: { fluffiness: 90, cuddliness: 88, magic: 75, joy: 86, luck: 70 },
    gene: { name: 'Veilwalk', icon: '🌫️', desc: 'Night games pay +5 coins and all needs fade 8% slower.', effect: { nightCoins: 5, decay: 0.92 } },
    traits: [
      { name: 'Veil Peel', icon: '🌫️', level: 1, bond: 0 },
      { name: 'Spirit Step', icon: '⚔️', level: 5, bond: 10 },
      { name: 'Oracle Hum', icon: '🔮', level: 12, bond: 30 },
      { name: 'Mist Heart', icon: '💙', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Mist Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Veil Beyond', icon: '🌌', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_thornwild', element: 'sp_thornwild', name: 'Thornwild Puffle', short: 'Thornwild', icon: '🌿',
    tier: 'primal', rarity: 'primal', rarityLabel: 'Primal', stars: 6,
    puffleElement: 'Nature', habitatLabel: 'Thornwild Sanctum', habitats: ['grove', 'bloomroot'],
    likes: 'Leafy Greens', price: 6050, titan: 'Thornwild Primarch',
    style: { primary: '#166534', secondary: '#4ADE80', belly: '#F2FFE9', ear: '#15803D', iris: '#2F7D2A', eyeShadow: '#0A2A10', leaf: '#4ADE80', leafGlow: '#DFFFD0', pads: '#D9F2CE' },
    personality: ['🌿 Untamed', '🌱 Ancient', '🍃 Fierce', '🌳 Rooted'],
    lore: 'The Thornwild Puffle grew before the Hollow had paths, and it still resents the paths. It roots where it likes and the ground adjusts.',
    stats: { fluffiness: 92, cuddliness: 90, magic: 78, joy: 88, luck: 72 },
    gene: { name: 'Wildroot', icon: '🌿', desc: 'XP gains +18% and hunger fades 15% slower.', effect: { xp: 1.18, hungerDecay: 0.85 } },
    traits: [
      { name: 'Root Grip', icon: '🌿', level: 1, bond: 0 },
      { name: 'Thorn Lash', icon: '🍃', level: 5, bond: 10 },
      { name: 'Wild Bloom', icon: '🌸', level: 12, bond: 30 },
      { name: 'Ancient Bark', icon: '🌳', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Thornwild Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'First Grove', icon: '🌱', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_solarcrest', element: 'sp_solarcrest', name: 'Solarcrest Puffle', short: 'Solarcrest', icon: '☀️',
    tier: 'solar', rarity: 'solar', rarityLabel: 'Solar', stars: 6,
    puffleElement: 'Light', habitatLabel: 'Solarcrest Sanctum', habitats: ['aurora', 'ember'],
    likes: 'Sun Nectar', price: 6100, titan: 'Solarcrest Sovereign',
    style: { primary: '#FACC15', secondary: '#FB923C', belly: '#FFFDF2', ear: '#FFE066', iris: '#E08A00', eyeShadow: '#6B3A00', leaf: '#FB923C', leafGlow: '#FFF3C4', pads: '#FFEFD1' },
    personality: ['☀️ Radiant', '🔥 Warm', '🌟 Bold', '🌅 Steady'],
    lore: 'A Solarcrest Puffle wakes before the sun and waits for it, politely, on the highest roof it can find. The sunrise is considered a shared achievement.',
    stats: { fluffiness: 92, cuddliness: 90, magic: 78, joy: 88, luck: 72 },
    gene: { name: 'Suncrest', icon: '☀️', desc: 'Day games pay +8 coins and energy fades 12% slower.', effect: { dayCoins: 8, energyDecay: 0.88 } },
    traits: [
      { name: 'Crest Rise', icon: '☀️', level: 1, bond: 0 },
      { name: 'Warm Glide', icon: '🌅', level: 5, bond: 10 },
      { name: 'Solar Flare', icon: '🔥', level: 12, bond: 30 },
      { name: 'Noon Heart', icon: '💛', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Solar Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Longest Day', icon: '🌞', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_moonlace', element: 'sp_moonlace', name: 'Moonlace Puffle', short: 'Moonlace', icon: '🌙',
    tier: 'lunar', rarity: 'lunar', rarityLabel: 'Lunar', stars: 6,
    puffleElement: 'Moon', habitatLabel: 'Moonlace Sanctum', habitats: ['night', 'dream'],
    likes: 'Moon Pie', price: 6150, titan: 'Moonlace Regent',
    style: { primary: '#E2E8F0', secondary: '#C4B5FD', belly: '#FBFBFF', ear: '#1E3A8A', iris: '#7C6BC4', eyeShadow: '#1B1B45', leaf: '#C4B5FD', leafGlow: '#F0ECFF', pads: '#E6E4F5' },
    personality: ['🌙 Dreamy', '🤍 Tender', '✨ Wistful', '🌌 Quiet'],
    lore: 'Moonlace Puffles spin a thread of moonlight each night and give it to whoever needs to sleep. In the morning the thread is gone and the puffle is smug.',
    stats: { fluffiness: 92, cuddliness: 90, magic: 78, joy: 88, luck: 72 },
    gene: { name: 'Moonthread', icon: '🌙', desc: 'Night games pay +7 coins and gifts arrive 20% sooner.', effect: { nightCoins: 7, giftSpeed: 1.2 } },
    traits: [
      { name: 'Moon Spin', icon: '🌙', level: 1, bond: 0 },
      { name: 'Lace Weave', icon: '🧵', level: 5, bond: 10 },
      { name: 'Dream Drift', icon: '💤', level: 12, bond: 30 },
      { name: 'Tide of Sleep', icon: '🌊', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Moonlace Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Eternal Night', icon: '🌌', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_nebulashade', element: 'sp_nebulashade', name: 'Nebulashade Puffle', short: 'Nebulashade', icon: '🌌',
    tier: 'ethereal', rarity: 'ethereal', rarityLabel: 'Ethereal', stars: 7,
    puffleElement: 'Cosmic', habitatLabel: 'Nebulashade Sanctum', habitats: ['starlit', 'shadowveil'],
    likes: 'Cloud Sorbet', price: 6800, titan: 'Nebulashade Eternal',
    style: { primary: '#312E81', secondary: '#6366F1', belly: '#F4F2FF', ear: '#A5F3FC', iris: '#7C8CFF', eyeShadow: '#15123F', leaf: '#6366F1', leafGlow: '#DDE4FF', pads: '#D9DEF7' },
    personality: ['🌌 Between', '👻 Faint', '✨ Vast', '🤍 Calm'],
    lore: 'Nebulashade Puffles are here and elsewhere at once, and answer questions from whichever half is listening. Half of what they say makes perfect sense later.',
    stats: { fluffiness: 94, cuddliness: 92, magic: 81, joy: 90, luck: 74 },
    gene: { name: 'Betweenworld', icon: '🌌', desc: 'Night games pay +8 coins, XP gains +12%, and joy fades 10% slower.', effect: { nightCoins: 8, xp: 1.12, joyMod: 0.9 } },
    traits: [
      { name: 'Half Step', icon: '🌌', level: 1, bond: 0 },
      { name: 'Nebula Drift', icon: '☁️', level: 5, bond: 10 },
      { name: 'Elsewhere', icon: '🚪', level: 12, bond: 30 },
      { name: 'Both Hearts', icon: '💙', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Nebulashade Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Between All Worlds', icon: '🌠', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_aurorawing', element: 'sp_aurorawing', name: 'Aurorawing Puffle', short: 'Aurorawing', icon: '🪽',
    tier: 'ascended', rarity: 'ascended', rarityLabel: 'Ascended', stars: 8,
    puffleElement: 'Wind', habitatLabel: 'Aurorawing Sanctum', habitats: ['aurora', 'skyisles'],
    likes: 'Cloud Feast', price: 8100, titan: 'Aurorawing Ascendant',
    style: { primary: '#F8FAFC', secondary: '#CCFBF1', belly: '#FFFFFF', ear: '#FEF3C7', iris: '#8FD8C0', eyeShadow: '#2F5A50', leaf: '#CCFBF1', leafGlow: '#F6FFFD', pads: '#EDF7F4' },
    personality: ['🪽 Ascended', '✨ Serene', '🌤️ Light', '🤍 Kind'],
    lore: 'Aurorawing Puffles left something behind when they rose and have been politely not mentioning it ever since. Their wings are made of the light that was left over.',
    stats: { fluffiness: 96, cuddliness: 94, magic: 84, joy: 92, luck: 76 },
    gene: { name: 'Aurora Lift', icon: '🪽', desc: 'XP gains +20%, gifts arrive 15% sooner, and every pet pays +3 coins.', effect: { xp: 1.2, giftSpeed: 1.15, petCoins: 3 } },
    traits: [
      { name: 'First Lift', icon: '🪽', level: 1, bond: 0 },
      { name: 'Aurora Trail', icon: '🌤️', level: 5, bond: 10 },
      { name: 'Serene Step', icon: '✨', level: 12, bond: 30 },
      { name: 'Sky Heart', icon: '💙', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Aurorawing Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Above The Hollow', icon: '🌤️', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_novadrift', element: 'sp_novadrift', name: 'Novadrift Puffle', short: 'Novadrift', icon: '☄️',
    tier: 'cosmic', rarity: 'cosmic', rarityLabel: 'Cosmic', stars: 9,
    puffleElement: 'Cosmic', habitatLabel: 'Novadrift Sanctum', habitats: ['starlit', 'skyisles'],
    likes: 'Star Pop', price: 8700, titan: 'Novadrift Sovereign',
    style: { primary: '#0F172A', secondary: '#7C3AED', belly: '#F6F2FF', ear: '#E879F9', iris: '#9F7BFF', eyeShadow: '#120A2E', leaf: '#7C3AED', leafGlow: '#EAD9FF', pads: '#DCD3F2' },
    personality: ['☄️ Vast', '🌌 Drifting', '✨ Ancient', '🌠 Curious'],
    lore: 'Novadrift Puffles are followed by a small private galaxy that has been with them since the beginning. It gets slightly larger every time they are happy.',
    stats: { fluffiness: 98, cuddliness: 96, magic: 87, joy: 94, luck: 78 },
    gene: { name: 'Nova Fall', icon: '☄️', desc: 'Night games pay +10 coins, XP gains +15%, and all needs fade 10% slower.', effect: { nightCoins: 10, xp: 1.15, decay: 0.9 } },
    traits: [
      { name: 'Nova Spark', icon: '☄️', level: 1, bond: 0 },
      { name: 'Galaxy Turn', icon: '🌌', level: 5, bond: 10 },
      { name: 'Star Fall', icon: '🌠', level: 12, bond: 30 },
      { name: 'Cosmic Heart', icon: '🌌', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Novadrift Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'A Galaxy Of Its Own', icon: '🌌', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_quantumbend', element: 'sp_quantumbend', name: 'Quantumbend Puffle', short: 'Quantumbend', icon: '🌠',
    tier: 'transcendent', rarity: 'transcendent', rarityLabel: 'Transcendent', stars: 10,
    puffleElement: 'Time', habitatLabel: 'Quantumbend Sanctum', habitats: ['crystal', 'starlit'],
    likes: 'Cloud Sorbet', price: 9400, titan: 'Quantumbend Absolute',
    style: { primary: '#E879F9', secondary: '#A855F7', belly: '#FDF5FF', ear: '#FFFFFF', iris: '#B04FF0', eyeShadow: '#2A0845', leaf: '#A855F7', leafGlow: '#F3DDFF', pads: '#E8DDF5' },
    personality: ['🌠 Impossible', '⏳ Untimely', '✨ Serene', '🌀 Strange'],
    lore: 'A Quantumbend Puffle is usually in the room and always slightly early. Observers disagree about what it looks like, and every description turns out to be correct.',
    stats: { fluffiness: 100, cuddliness: 98, magic: 90, joy: 96, luck: 80 },
    gene: { name: 'Bent Moment', icon: '⏳', desc: 'XP gains +25%, games pay +6 coins, and joy fades 15% slower.', effect: { xp: 1.25, gameCoins: 6, joyMod: 0.85 } },
    traits: [
      { name: 'Time Slip', icon: '⏳', level: 1, bond: 0 },
      { name: 'Fold Space', icon: '🌠', level: 5, bond: 10 },
      { name: 'Second Chance', icon: '✨', level: 12, bond: 30 },
      { name: 'Impossible Heart', icon: '💜', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Quantumbend Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Every Moment At Once', icon: '🌌', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_hollowborn', element: 'sp_hollowborn', name: 'Hollowborn Puffle', short: 'Hollowborn', icon: '👻',
    tier: 'hollowborn', rarity: 'hollowborn', rarityLabel: 'Hollowborn', stars: 11,
    puffleElement: 'Shadow', habitatLabel: 'Hollowborn Sanctum', habitats: ['shadowveil', 'starlit'],
    likes: 'Cloud Feast', price: 25000, titan: 'Hollowborn Origin',
    style: { primary: '#FF0080', secondary: '#050505', belly: '#FFD700', ear: '#67E8F9', iris: '#A855F7', eyeShadow: '#050505', leaf: '#00FFFF', leafGlow: '#FFE9F7', pads: '#E8D8FF' },
    personality: ['👻 Original', '🌌 Ancient', '✨ Unmade', '🤍 True'],
    lore: 'Hollowborn Puffles were here before the Hollow was, and stayed out of politeness. Their bodies are part starlight, part rune, part borrowed colour. They remember every spirit that ever lived here, including the ones nobody else remembers.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 93, joy: 98, luck: 82 },
    gene: { name: 'Origin Spark', icon: '👻', desc: 'XP gains +30%, every game pays +10 coins, every pet pays +5, and all needs fade 18% slower.', effect: { xp: 1.3, gameCoins: 10, petCoins: 5, decay: 0.82 } },
    traits: [
      { name: 'First Memory', icon: '👻', level: 1, bond: 0 },
      { name: 'Rune Of Origin', icon: '🔮', level: 5, bond: 10 },
      { name: 'Spectral Crown', icon: '👑', level: 12, bond: 30 },
      { name: 'Unmade Light', icon: '🌈', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Hollowborn Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Before The Hollow', icon: '🌌', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_familiar', element: 'sp_familiar', name: 'Familiar Puffle', short: 'Familiar', icon: '🌼',
    tier: 'familiar', rarity: 'familiar', rarityLabel: 'Familiar', stars: 2,
    puffleElement: 'Fire', habitatLabel: 'Familiar Sanctum', habitats: ['ember', 'savanna'],
    likes: 'Moon Pie', price: 226, titan: 'Familiar Archon',
    style: { primary: '#66BB6A', secondary: '#A5D6A7', belly: '#E8F5E9', ear: '#A5D6A7', iris: '#66BB6A', eyeShadow: '#020202', leaf: '#A5D6A7', leafGlow: '#E8F5E9', pads: '#E8F5E9' },
    personality: ['🔥 Warm', '⚔️ Brave', '🌟 Bold', '🛡️ Steady'],
    lore: 'The Familiar Puffle sleeps on the same doorstep every night and is offended by new furniture. It carries gentle spring glow and leaves flower petals wherever it walks.',
    stats: { fluffiness: 80, cuddliness: 78, magic: 60, joy: 78, luck: 56 },
    gene: { name: 'Familiar Sigil', icon: '🌼', desc: 'Earn a little more on every task and keep the little one happy longer.', effect: { nightCoins: 3, joyMod: 0.9184 } },
    traits: [
      { name: 'Familiar Ward', icon: '🌼', level: 1, bond: 0 },
      { name: 'Gentle Spring Glow I', icon: '✨', level: 5, bond: 10 },
      { name: 'Polished Oak Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Familiar Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Familiar Archon Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Familiar Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_rustic', element: 'sp_rustic', name: 'Rustic Puffle', short: 'Rustic', icon: '🪵',
    tier: 'rustic', rarity: 'rustic', rarityLabel: 'Rustic', stars: 2,
    puffleElement: 'Wind', habitatLabel: 'Rustic Sanctum', habitats: ['skyisles', 'starlit'],
    likes: 'Star Pop', price: 276, titan: 'Rustic Regent',
    style: { primary: '#8D6E63', secondary: '#BCAAA4', belly: '#EFEBE9', ear: '#BCAAA4', iris: '#8D6E63', eyeShadow: '#040404', leaf: '#BCAAA4', leafGlow: '#EFEBE9', pads: '#EFEBE9' },
    personality: ['🌬️ Light', '🍃 Free', '☁️ Drifting', '🤍 Gentle'],
    lore: 'The Rustic Puffle smells of woodsmoke and refuses to be washed. It carries earth glow and leaves dust wherever it walks.',
    stats: { fluffiness: 86, cuddliness: 84, magic: 68, joy: 86, luck: 62 },
    gene: { name: 'Rustic Sigil', icon: '🪵', desc: 'Earn more on everything and keep the little one going longer.', effect: { xp: 1.128, hungerDecay: 0.8968 } },
    traits: [
      { name: 'Rustic Bloom', icon: '🪵', level: 1, bond: 0 },
      { name: 'Earth Glow I', icon: '✨', level: 5, bond: 10 },
      { name: 'Weathered Timber Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Rustic Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Rustic Regent Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Rustic Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Ice Cube Tumbler',
  },
  {
    key: 'sp_verdant', element: 'sp_verdant', name: 'Verdant Puffle', short: 'Verdant', icon: '🌿',
    tier: 'verdant', rarity: 'verdant', rarityLabel: 'Verdant', stars: 2,
    puffleElement: 'Crystal', habitatLabel: 'Verdant Sanctum', habitats: ['crystal', 'prismcaverns'],
    likes: 'Cloud Sorbet', price: 297, titan: 'Verdant Primarch',
    style: { primary: '#22C55E', secondary: '#86EFAC', belly: '#DCFCE7', ear: '#86EFAC', iris: '#22C55E', eyeShadow: '#050505', leaf: '#86EFAC', leafGlow: '#DCFCE7', pads: '#DCFCE7' },
    personality: ['💎 Precise', '🔮 Studied', '🌈 Vivid', '🤍 Clear'],
    lore: 'The Verdant Puffle grows a new leaf for every kindness it receives. It carries emerald aura and leaves vines wherever it walks.',
    stats: { fluffiness: 89, cuddliness: 87, magic: 72, joy: 90, luck: 65 },
    gene: { name: 'Verdant Sigil', icon: '🌿', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { checkinCoins: 3, giftSpeed: 1.11 } },
    traits: [
      { name: 'Verdant Tide', icon: '🌿', level: 1, bond: 0 },
      { name: 'Emerald Aura I', icon: '✨', level: 5, bond: 10 },
      { name: 'Living Bark Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Verdant Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Verdant Primarch Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Verdant Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_refined', element: 'sp_refined', name: 'Refined Puffle', short: 'Refined', icon: '💠',
    tier: 'refined', rarity: 'refined', rarityLabel: 'Refined', stars: 3,
    puffleElement: 'Earth', habitatLabel: 'Refined Sanctum', habitats: ['savanna', 'mycelium'],
    likes: 'Leafy Greens', price: 416, titan: 'Refined Origin',
    style: { primary: '#38BDF8', secondary: '#BAE6FD', belly: '#F0F9FF', ear: '#BAE6FD', iris: '#38BDF8', eyeShadow: '#080808', leaf: '#BAE6FD', leafGlow: '#F0F9FF', pads: '#F0F9FF' },
    personality: ['🌿 Rooted', '🪨 Steady', '🌱 Old', '🤍 Patient'],
    lore: 'The Refined Puffle keeps its fur at a precise angle and quietly judges the rest of us. It carries diamond blue and leaves frost crystals wherever it walks.',
    stats: { fluffiness: 77, cuddliness: 96, magic: 84, joy: 78, luck: 74 },
    gene: { name: 'Refined Sigil', icon: '💠', desc: 'Earn more on everything and keep the little one happy longer.', effect: { gameCoins: 3, xp: 1.116, joyMod: 0.9336 } },
    traits: [
      { name: 'Refined Mark', icon: '💠', level: 1, bond: 0 },
      { name: 'Diamond Blue I', icon: '✨', level: 5, bond: 10 },
      { name: 'Cut Diamond Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Refined Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Refined Origin Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Refined Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
  },
  {
    key: 'sp_distinguished', element: 'sp_distinguished', name: 'Distinguished Puffle', short: 'Distinguished', icon: '🎀',
    tier: 'distinguished', rarity: 'distinguished', rarityLabel: 'Distinguished', stars: 3,
    puffleElement: 'Ice', habitatLabel: 'Distinguished Sanctum', habitats: ['aurora', 'crystal'],
    likes: 'Cloud Feast', price: 487, titan: 'Distinguished Sovereign',
    style: { primary: '#E9D5FF', secondary: '#F3E8FF', belly: '#FDF4FF', ear: '#F3E8FF', iris: '#E9D5FF', eyeShadow: '#0A0A0A', leaf: '#F3E8FF', leafGlow: '#FDF4FF', pads: '#FDF4FF' },
    personality: ['❄️ Still', '💠 Sharp', '🌨️ Quiet', '🤍 Cool'],
    lore: 'The Distinguished Puffle wears its own importance like a very good coat. It carries lilac aura and leaves lilac motes wherever it walks.',
    stats: { fluffiness: 83, cuddliness: 75, magic: 92, joy: 86, luck: 80 },
    gene: { name: 'Distinguished Sigil', icon: '🎀', desc: 'Earn more on everything and keep the little one happy longer.', effect: { xp: 1.17, giftSpeed: 1.1, decay: 0.942 } },
    traits: [
      { name: 'Distinguished Thread', icon: '🎀', level: 1, bond: 0 },
      { name: 'Lilac Aura I', icon: '✨', level: 5, bond: 10 },
      { name: 'Lilac Filigree Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Distinguished Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Distinguished Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Distinguished Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_enchanted', element: 'sp_enchanted', name: 'Enchanted Puffle', short: 'Enchanted', icon: '💜',
    tier: 'enchanted', rarity: 'enchanted', rarityLabel: 'Enchanted', stars: 3,
    puffleElement: 'Nature', habitatLabel: 'Enchanted Sanctum', habitats: ['grove', 'bloomroot'],
    likes: 'Moon Berry', price: 549, titan: 'Enchanted Eternal',
    style: { primary: '#8B5CF6', secondary: '#DDD6FE', belly: '#F5F3FF', ear: '#DDD6FE', iris: '#8B5CF6', eyeShadow: '#0C0C0C', leaf: '#DDD6FE', leafGlow: '#F5F3FF', pads: '#F5F3FF' },
    personality: ['✨ Bright', '🌱 Curious', '🍃 Quick', '🤍 Kind'],
    lore: 'The Enchanted Puffle hums spells it only half remembers. It carries enchanted violet and leaves violet sparks wherever it walks.',
    stats: { fluffiness: 89, cuddliness: 81, magic: 56, joy: 70, luck: 86 },
    gene: { name: 'Enchanted Sigil', icon: '💜', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { taskCoins: 4, xp: 1.084 } },
    traits: [
      { name: 'Enchanted Step', icon: '💜', level: 1, bond: 0 },
      { name: 'Enchanted Violet I', icon: '✨', level: 5, bond: 10 },
      { name: 'Enchanted Silver Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Enchanted Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Enchanted Eternal Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Enchanted Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_champion', element: 'sp_champion', name: 'Champion Puffle', short: 'Champion', icon: '🏆',
    tier: 'champion', rarity: 'champion', rarityLabel: 'Champion', stars: 3,
    puffleElement: 'Light', habitatLabel: 'Champion Sanctum', habitats: ['aurora', 'skyisles'],
    likes: 'Sun Nectar', price: 687, titan: 'Champion Ascendant',
    style: { primary: '#06B6D4', secondary: '#67E8F9', belly: '#ECFEFF', ear: '#67E8F9', iris: '#06B6D4', eyeShadow: '#0F0F0F', leaf: '#67E8F9', leafGlow: '#ECFEFF', pads: '#ECFEFF' },
    personality: ['✨ Radiant', '🤍 Poised', '🌟 Serene', '🪶 Still'],
    lore: 'The Champion Puffle wins small contests nobody else entered. It carries hero energy and leaves hero sparks wherever it walks.',
    stats: { fluffiness: 77, cuddliness: 90, magic: 68, joy: 82, luck: 56 },
    gene: { name: 'Champion Sigil', icon: '🏆', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { petCoins: 3, petBond: 1.15 } },
    traits: [
      { name: 'Champion Song', icon: '🏆', level: 1, bond: 0 },
      { name: 'Hero Energy I', icon: '✨', level: 5, bond: 10 },
      { name: 'Champion Steel Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Champion Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Champion Ascendant Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Champion Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_exalted', element: 'sp_exalted', name: 'Exalted Puffle', short: 'Exalted', icon: '👑',
    tier: 'exalted', rarity: 'exalted', rarityLabel: 'Exalted', stars: 4,
    puffleElement: 'Crystal', habitatLabel: 'Exalted Sanctum', habitats: ['crystal', 'prismcaverns'],
    likes: 'Leafy Greens', price: 760, titan: 'Exalted Origin',
    style: { primary: '#A855F7', secondary: '#E9D5FF', belly: '#FAF5FF', ear: '#E9D5FF', iris: '#A855F7', eyeShadow: '#111111', leaf: '#E9D5FF', leafGlow: '#FAF5FF', pads: '#FAF5FF' },
    personality: ['💎 Precise', '🔮 Studied', '🌈 Vivid', '🤍 Clear'],
    lore: 'The Exalted Puffle sits very still, as though a crown might arrive. It carries magical crown aura and leaves crown motifs wherever it walks.',
    stats: { fluffiness: 83, cuddliness: 96, magic: 76, joy: 90, luck: 62 },
    gene: { name: 'Exalted Sigil', icon: '👑', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { checkinCoins: 4, giftSpeed: 1.134 } },
    traits: [
      { name: 'Exalted Tide', icon: '👑', level: 1, bond: 0 },
      { name: 'Magical Crown Aura I', icon: '✨', level: 5, bond: 10 },
      { name: 'Crown Gold Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Exalted Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Exalted Origin Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Exalted Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_draconic', element: 'sp_draconic', name: 'Draconic Puffle', short: 'Draconic', icon: '🐉',
    tier: 'draconic', rarity: 'draconic', rarityLabel: 'Draconic', stars: 4,
    puffleElement: 'Earth', habitatLabel: 'Draconic Sanctum', habitats: ['savanna', 'mycelium'],
    likes: 'Moon Pie', price: 1402, titan: 'Draconic Archon',
    style: { primary: '#BE123C', secondary: '#F0B429', belly: '#FDE68A', ear: '#F0B429', iris: '#BE123C', eyeShadow: '#141414', leaf: '#F0B429', leafGlow: '#FDE68A', pads: '#FDE68A' },
    personality: ['🌿 Rooted', '🪨 Steady', '🌱 Old', '🤍 Patient'],
    lore: 'The Draconic Puffle hoards one perfect stone and pretends it is a mountain. It carries dragonfire and leaves embers wherever it walks.',
    stats: { fluffiness: 92, cuddliness: 78, magic: 88, joy: 78, luck: 71 },
    gene: { name: 'Draconic Sigil', icon: '🐉', desc: 'Earn more on everything and keep the little one happy longer.', effect: { gameCoins: 5, xp: 1.14, joyMod: 0.924 } },
    traits: [
      { name: 'Draconic Mark', icon: '🐉', level: 1, bond: 0 },
      { name: 'Dragonfire I', icon: '✨', level: 5, bond: 10 },
      { name: 'Dragon Scale Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Draconic Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Draconic Archon Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Draconic Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_forgotten', element: 'sp_forgotten', name: 'Forgotten Puffle', short: 'Forgotten', icon: '🕯️',
    tier: 'forgotten', rarity: 'forgotten', rarityLabel: 'Forgotten', stars: 5,
    puffleElement: 'Fire', habitatLabel: 'Forgotten Sanctum', habitats: ['ember', 'savanna'],
    likes: 'Leafy Greens', price: 6026, titan: 'Forgotten Origin',
    style: { primary: '#6B7280', secondary: '#CBD5E1', belly: '#F1F5F9', ear: '#CBD5E1', iris: '#6B7280', eyeShadow: '#1A1A1A', leaf: '#CBD5E1', leafGlow: '#F1F5F9', pads: '#F1F5F9' },
    personality: ['🔥 Warm', '⚔️ Brave', '🌟 Bold', '🛡️ Steady'],
    lore: 'The Forgotten Puffle remembers a home nobody else can name. It carries lost spirit aura and leaves dust motes wherever it walks.',
    stats: { fluffiness: 89, cuddliness: 96, magic: 68, joy: 78, luck: 50 },
    gene: { name: 'Forgotten Sigil', icon: '🕯️', desc: 'Earn a little more on every task and keep the little one happy longer.', effect: { nightCoins: 5, joyMod: 0.8992 } },
    traits: [
      { name: 'Forgotten Ward', icon: '🕯️', level: 1, bond: 0 },
      { name: 'Lost Spirit Aura I', icon: '✨', level: 5, bond: 10 },
      { name: 'Tarnished Stone Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Forgotten Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Forgotten Origin Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Forgotten Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_primeval', element: 'sp_primeval', name: 'Primeval Puffle', short: 'Primeval', icon: '🌳',
    tier: 'primeval', rarity: 'primeval', rarityLabel: 'Primeval', stars: 5,
    puffleElement: 'Wind', habitatLabel: 'Primeval Sanctum', habitats: ['skyisles', 'starlit'],
    likes: 'Cloud Feast', price: 6065, titan: 'Primeval Sovereign',
    style: { primary: '#14532D', secondary: '#047857', belly: '#34D399', ear: '#047857', iris: '#14532D', eyeShadow: '#1C1C1C', leaf: '#047857', leafGlow: '#34D399', pads: '#34D399' },
    personality: ['🌬️ Light', '🍃 Free', '☁️ Drifting', '🤍 Gentle'],
    lore: 'The Primeval Puffle grew from the first seed the Hollow ever dropped. It carries origin energy and leaves spores wherever it walks.',
    stats: { fluffiness: 74, cuddliness: 75, magic: 76, joy: 86, luck: 56 },
    gene: { name: 'Primeval Sigil', icon: '🌳', desc: 'Earn more on everything and keep the little one going longer.', effect: { xp: 1.176, hungerDecay: 0.8776 } },
    traits: [
      { name: 'Primeval Bloom', icon: '🌳', level: 1, bond: 0 },
      { name: 'Origin Energy I', icon: '✨', level: 5, bond: 10 },
      { name: 'Petrified Root Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Primeval Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Primeval Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Primeval Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
  },
  {
    key: 'sp_volcanic', element: 'sp_volcanic', name: 'Volcanic Puffle', short: 'Volcanic', icon: '🌋',
    tier: 'volcanic', rarity: 'volcanic', rarityLabel: 'Volcanic', stars: 5,
    puffleElement: 'Crystal', habitatLabel: 'Volcanic Sanctum', habitats: ['crystal', 'prismcaverns'],
    likes: 'Moon Pie', price: 6077, titan: 'Volcanic Archon',
    style: { primary: '#F97316', secondary: '#B91C1C', belly: '#FED7AA', ear: '#B91C1C', iris: '#F97316', eyeShadow: '#1D1D1D', leaf: '#B91C1C', leafGlow: '#FED7AA', pads: '#FED7AA' },
    personality: ['💎 Precise', '🔮 Studied', '🌈 Vivid', '🤍 Clear'],
    lore: 'The Volcanic Puffle runs hot, and apologises for the scorch marks. It carries molten core and leaves ash and sparks wherever it walks.',
    stats: { fluffiness: 77, cuddliness: 78, magic: 80, joy: 90, luck: 59 },
    gene: { name: 'Volcanic Sigil', icon: '🌋', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { checkinCoins: 5, giftSpeed: 1.158 } },
    traits: [
      { name: 'Volcanic Tide', icon: '🌋', level: 1, bond: 0 },
      { name: 'Molten Core I', icon: '✨', level: 5, bond: 10 },
      { name: 'Obsidian Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Volcanic Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Volcanic Archon Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Volcanic Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Ice Cube Tumbler',
  },
  {
    key: 'sp_glacial', element: 'sp_glacial', name: 'Glacial Puffle', short: 'Glacial', icon: '❄️',
    tier: 'glacial', rarity: 'glacial', rarityLabel: 'Glacial', stars: 5,
    puffleElement: 'Shadow', habitatLabel: 'Glacial Sanctum', habitats: ['shadowveil', 'night'],
    likes: 'Moon Berry', price: 6088, titan: 'Glacial Eternal',
    style: { primary: '#93C5FD', secondary: '#FFFFFF', belly: '#DBEAFE', ear: '#FFFFFF', iris: '#93C5FD', eyeShadow: '#1E1E1E', leaf: '#FFFFFF', leafGlow: '#DBEAFE', pads: '#DBEAFE' },
    personality: ['🌙 Quiet', '🌌 Vast', '👻 Faint', '🤍 Calm'],
    lore: 'The Glacial Puffle keeps one sleet of an old winter in its chest. It carries frozen crystal and leaves frost shards wherever it walks.',
    stats: { fluffiness: 80, cuddliness: 81, magic: 84, joy: 70, luck: 62 },
    gene: { name: 'Glacial Sigil', icon: '❄️', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { dayCoins: 7, cleanDecay: 0.876 } },
    traits: [
      { name: 'Glacial Spark', icon: '❄️', level: 1, bond: 0 },
      { name: 'Frozen Crystal I', icon: '✨', level: 5, bond: 10 },
      { name: 'Ancient Ice Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Glacial Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Glacial Eternal Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Glacial Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_tidal', element: 'sp_tidal', name: 'Tidal Puffle', short: 'Tidal', icon: '🌊',
    tier: 'tidal', rarity: 'tidal', rarityLabel: 'Tidal', stars: 6,
    puffleElement: 'Electric', habitatLabel: 'Tidal Sanctum', habitats: ['neon', 'cybergrid'],
    likes: 'Sun Nectar', price: 6157, titan: 'Tidal Ascendant',
    style: { primary: '#1D4ED8', secondary: '#22D3EE', belly: '#A5F3FC', ear: '#22D3EE', iris: '#1D4ED8', eyeShadow: '#212121', leaf: '#22D3EE', leafGlow: '#A5F3FC', pads: '#A5F3FC' },
    personality: ['⚡ Fast', '🌀 Loud', '✨ Bright', '🤍 Bold'],
    lore: 'The Tidal Puffle arrives and leaves on a schedule only the sea knows. It carries seafoam aura and leaves water sparks wherever it walks.',
    stats: { fluffiness: 89, cuddliness: 90, magic: 52, joy: 82, luck: 71 },
    gene: { name: 'Tidal Sigil', icon: '🌊', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { petCoins: 5, nightCoins: 5, energyDecay: 0.9036 } },
    traits: [
      { name: 'Tidal Crown', icon: '🌊', level: 1, bond: 0 },
      { name: 'Seafoam Aura I', icon: '✨', level: 5, bond: 10 },
      { name: 'Sea Glass Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Tidal Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Tidal Ascendant Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Tidal Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
  },
  {
    key: 'sp_stormborn', element: 'sp_stormborn', name: 'Stormborn Puffle', short: 'Stormborn', icon: '⚡',
    tier: 'stormborn', rarity: 'stormborn', rarityLabel: 'Stormborn', stars: 6,
    puffleElement: 'Ice', habitatLabel: 'Stormborn Sanctum', habitats: ['aurora', 'crystal'],
    likes: 'Toasted Mallow', price: 6162, titan: 'Stormborn Absolute',
    style: { primary: '#3B82F6', secondary: '#FFFFFF', belly: '#DBEAFE', ear: '#FFFFFF', iris: '#3B82F6', eyeShadow: '#222222', leaf: '#FFFFFF', leafGlow: '#DBEAFE', pads: '#DBEAFE' },
    personality: ['❄️ Still', '💠 Sharp', '🌨️ Quiet', '🤍 Cool'],
    lore: 'The Stormborn Puffle was born in a thunderclap and has been loud ever since. It carries lightning aura and leaves lightning arcs wherever it walks.',
    stats: { fluffiness: 92, cuddliness: 93, magic: 56, joy: 86, luck: 74 },
    gene: { name: 'Stormborn Sigil', icon: '⚡', desc: 'Earn more on everything and keep the little one happy longer.', effect: { xp: 1.218, giftSpeed: 1.148, decay: 0.9228 } },
    traits: [
      { name: 'Stormborn Thread', icon: '⚡', level: 1, bond: 0 },
      { name: 'Lightning Aura I', icon: '✨', level: 5, bond: 10 },
      { name: 'Storm Iron Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Stormborn Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Stormborn Absolute Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Stormborn Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Ice Cube Tumbler',
  },
  {
    key: 'sp_autumnal', element: 'sp_autumnal', name: 'Autumnal Puffle', short: 'Autumnal', icon: '🍂',
    tier: 'autumnal', rarity: 'autumnal', rarityLabel: 'Autumnal', stars: 6,
    puffleElement: 'Spirit', habitatLabel: 'Autumnal Sanctum', habitats: ['dream', 'shadowveil'],
    likes: 'Leafy Greens', price: 6168, titan: 'Autumnal Origin',
    style: { primary: '#F59E0B', secondary: '#EA580C', belly: '#FED7AA', ear: '#EA580C', iris: '#F59E0B', eyeShadow: '#232323', leaf: '#EA580C', leafGlow: '#FED7AA', pads: '#FED7AA' },
    personality: ['👻 Wistful', '🌫️ Hidden', '✨ Gentle', '🌙 Old'],
    lore: 'The Autumnal Puffle sheds a whole season every time it sighs. It carries harvest flame and leaves falling leaves wherever it walks.',
    stats: { fluffiness: 74, cuddliness: 96, magic: 60, joy: 90, luck: 77 },
    gene: { name: 'Autumnal Sigil', icon: '🍂', desc: 'Earn a little more on every task and keep the little one happy longer.', effect: { taskCoins: 7, petBond: 1.17, joyMod: 0.902 } },
    traits: [
      { name: 'Autumnal Echo', icon: '🍂', level: 1, bond: 0 },
      { name: 'Harvest Flame I', icon: '✨', level: 5, bond: 10 },
      { name: 'Amber Wood Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Autumnal Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Autumnal Origin Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Autumnal Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_bloomheart', element: 'sp_bloomheart', name: 'Bloomheart Puffle', short: 'Bloomheart', icon: '🌸',
    tier: 'bloomheart', rarity: 'bloomheart', rarityLabel: 'Bloomheart', stars: 6,
    puffleElement: 'Nature', habitatLabel: 'Bloomheart Sanctum', habitats: ['grove', 'bloomroot'],
    likes: 'Honeycomb Cake', price: 6172, titan: 'Bloomheart Warden',
    style: { primary: '#F472B6', secondary: '#FBCFE8', belly: '#FFF1F5', ear: '#FBCFE8', iris: '#F472B6', eyeShadow: '#242424', leaf: '#FBCFE8', leafGlow: '#FFF1F5', pads: '#FFF1F5' },
    personality: ['✨ Bright', '🌱 Curious', '🍃 Quick', '🤍 Kind'],
    lore: 'The Bloomheart Puffle blooms when it is loved and sulks when it is ignored. It carries floral magic and leaves petal drift wherever it walks.',
    stats: { fluffiness: 77, cuddliness: 72, magic: 64, joy: 70, luck: 80 },
    gene: { name: 'Bloomheart Sigil', icon: '🌸', desc: 'Earn more on everything and keep the little one going longer.', effect: { taskCoins: 6, xp: 1.132 } },
    traits: [
      { name: 'Bloomheart Step', icon: '🌸', level: 1, bond: 0 },
      { name: 'Floral Magic I', icon: '✨', level: 5, bond: 10 },
      { name: 'Rose Gold Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Bloomheart Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Bloomheart Warden Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Bloomheart Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_elderwood', element: 'sp_elderwood', name: 'Elderwood Puffle', short: 'Elderwood', icon: '🌲',
    tier: 'elderwood', rarity: 'elderwood', rarityLabel: 'Elderwood', stars: 6,
    puffleElement: 'Water', habitatLabel: 'Elderwood Sanctum', habitats: ['tide', 'crystal'],
    likes: 'Cloud Feast', price: 6176, titan: 'Elderwood Sovereign',
    style: { primary: '#059669', secondary: '#34D399', belly: '#D1FAE5', ear: '#34D399', iris: '#059669', eyeShadow: '#252525', leaf: '#34D399', leafGlow: '#D1FAE5', pads: '#D1FAE5' },
    personality: ['🌊 Deep', '💎 Clear', '🫧 Quiet', '🐚 Patient'],
    lore: 'The Elderwood Puffle carries rings older than the Hollow\'s oldest path. It carries ancient tree spirit and leaves leaf litter wherever it walks.',
    stats: { fluffiness: 80, cuddliness: 75, magic: 68, joy: 74, luck: 83 },
    gene: { name: 'Elderwood Sigil', icon: '🌲', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { gameCoins: 7, energyDecay: 0.8904 } },
    traits: [
      { name: 'Elderwood Pulse', icon: '🌲', level: 1, bond: 0 },
      { name: 'Ancient Tree Spirit I', icon: '✨', level: 5, bond: 10 },
      { name: 'Heartwood Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Elderwood Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Elderwood Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Elderwood Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_skybound', element: 'sp_skybound', name: 'Skybound Puffle', short: 'Skybound', icon: '☁️',
    tier: 'skybound', rarity: 'skybound', rarityLabel: 'Skybound', stars: 6,
    puffleElement: 'Fire', habitatLabel: 'Skybound Sanctum', habitats: ['ember', 'savanna'],
    likes: 'Moon Pie', price: 6181, titan: 'Skybound Archon',
    style: { primary: '#7DD3FC', secondary: '#F0F9FF', belly: '#FFFFFF', ear: '#F0F9FF', iris: '#7DD3FC', eyeShadow: '#262626', leaf: '#F0F9FF', leafGlow: '#FFFFFF', pads: '#FFFFFF' },
    personality: ['🔥 Warm', '⚔️ Brave', '🌟 Bold', '🛡️ Steady'],
    lore: 'The Skybound Puffle has never once agreed to stay on the ground. It carries sky energy and leaves cloud wisps wherever it walks.',
    stats: { fluffiness: 83, cuddliness: 78, magic: 72, joy: 78, luck: 86 },
    gene: { name: 'Skybound Sigil', icon: '☁️', desc: 'Earn a little more on every task and keep the little one happy longer.', effect: { nightCoins: 6, joyMod: 0.8896 } },
    traits: [
      { name: 'Skybound Ward', icon: '☁️', level: 1, bond: 0 },
      { name: 'Sky Energy I', icon: '✨', level: 5, bond: 10 },
      { name: 'Cloud Silver Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Skybound Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Skybound Archon Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Skybound Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
  },
  {
    key: 'sp_windwalker', element: 'sp_windwalker', name: 'Windwalker Puffle', short: 'Windwalker', icon: '🌬️',
    tier: 'windwalker', rarity: 'windwalker', rarityLabel: 'Windwalker', stars: 6,
    puffleElement: 'Light', habitatLabel: 'Windwalker Sanctum', habitats: ['aurora', 'skyisles'],
    likes: 'Moon Berry', price: 6186, titan: 'Windwalker Eternal',
    style: { primary: '#CBD5E1', secondary: '#FFFFFF', belly: '#F8FAFC', ear: '#FFFFFF', iris: '#CBD5E1', eyeShadow: '#272727', leaf: '#FFFFFF', leafGlow: '#F8FAFC', pads: '#F8FAFC' },
    personality: ['✨ Radiant', '🤍 Poised', '🌟 Serene', '🪶 Still'],
    lore: 'The Windwalker Puffle leaves no footprints and takes that personally. It carries gale aura and leaves wind trails wherever it walks.',
    stats: { fluffiness: 86, cuddliness: 81, magic: 76, joy: 82, luck: 50 },
    gene: { name: 'Windwalker Sigil', icon: '🌬️', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { petCoins: 5, petBond: 1.198 } },
    traits: [
      { name: 'Windwalker Song', icon: '🌬️', level: 1, bond: 0 },
      { name: 'Gale Aura I', icon: '✨', level: 5, bond: 10 },
      { name: 'Feather Steel Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Windwalker Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Windwalker Eternal Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Windwalker Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Ice Cube Tumbler',
  },
  {
    key: 'sp_runic', element: 'sp_runic', name: 'Runic Puffle', short: 'Runic', icon: 'ᚱ',
    tier: 'runic', rarity: 'runic', rarityLabel: 'Runic', stars: 7,
    puffleElement: 'Wind', habitatLabel: 'Runic Sanctum', habitats: ['skyisles', 'starlit'],
    likes: 'Star Pop', price: 6191, titan: 'Runic Regent',
    style: { primary: '#4F46E5', secondary: '#A855F7', belly: '#DDD6FE', ear: '#A855F7', iris: '#4F46E5', eyeShadow: '#282828', leaf: '#A855F7', leafGlow: '#DDD6FE', pads: '#DDD6FE' },
    personality: ['🌬️ Light', '🍃 Free', '☁️ Drifting', '🤍 Gentle'],
    lore: 'The Runic Puffle carries three runes it can read and one it cannot. It carries floating rune light and leaves floating runes wherever it walks.',
    stats: { fluffiness: 89, cuddliness: 84, magic: 80, joy: 86, luck: 53 },
    gene: { name: 'Runic Sigil', icon: 'ᚱ', desc: 'Earn more on everything and keep the little one going longer.', effect: { xp: 1.2, hungerDecay: 0.868 } },
    traits: [
      { name: 'Runic Bloom', icon: 'ᚱ', level: 1, bond: 0 },
      { name: 'Floating Rune Light I', icon: '✨', level: 5, bond: 10 },
      { name: 'Rune Stone Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Runic Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Runic Regent Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Runic Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_spiritbound', element: 'sp_spiritbound', name: 'Spiritbound Puffle', short: 'Spiritbound', icon: '👻',
    tier: 'spiritbound', rarity: 'spiritbound', rarityLabel: 'Spiritbound', stars: 7,
    puffleElement: 'Crystal', habitatLabel: 'Spiritbound Sanctum', habitats: ['crystal', 'prismcaverns'],
    likes: 'Cloud Sorbet', price: 6194, titan: 'Spiritbound Primarch',
    style: { primary: '#A78BFA', secondary: '#E2E8F0', belly: '#F5F3FF', ear: '#E2E8F0', iris: '#A78BFA', eyeShadow: '#292929', leaf: '#E2E8F0', leafGlow: '#F5F3FF', pads: '#F5F3FF' },
    personality: ['💎 Precise', '🔮 Studied', '🌈 Vivid', '🤍 Clear'],
    lore: 'The Spiritbound Puffle is followed by a small, extremely polite haunting. It carries haunted glow and leaves spirit flames wherever it walks.',
    stats: { fluffiness: 92, cuddliness: 87, magic: 84, joy: 90, luck: 56 },
    gene: { name: 'Spiritbound Sigil', icon: '👻', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { checkinCoins: 7, giftSpeed: 1.182 } },
    traits: [
      { name: 'Spiritbound Tide', icon: '👻', level: 1, bond: 0 },
      { name: 'Haunted Glow I', icon: '✨', level: 5, bond: 10 },
      { name: 'Spirit Glass Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Spiritbound Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Spiritbound Primarch Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Spiritbound Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_relic', element: 'sp_relic', name: 'Relic Puffle', short: 'Relic', icon: '🏺',
    tier: 'relic', rarity: 'relic', rarityLabel: 'Relic', stars: 8,
    puffleElement: 'Wind', habitatLabel: 'Relic Sanctum', habitats: ['skyisles', 'starlit'],
    likes: 'Toasted Mallow', price: 27301, titan: 'Relic Absolute',
    style: { primary: '#C8A24A', secondary: '#E5E7EB', belly: '#FEF9C3', ear: '#E5E7EB', iris: '#C8A24A', eyeShadow: '#343434', leaf: '#E5E7EB', leafGlow: '#FEF9C3', pads: '#FEF9C3' },
    personality: ['🌬️ Light', '🍃 Free', '☁️ Drifting', '🤍 Gentle'],
    lore: 'The Relic Puffle was dug up, dusted off, and turned out to be alive. It carries sacred artifact and leaves museum dust wherever it walks.',
    stats: { fluffiness: 83, cuddliness: 93, magic: 84, joy: 86, luck: 50 },
    gene: { name: 'Relic Sigil', icon: '🏺', desc: 'Earn more on everything and keep the little one going longer.', effect: { xp: 1.224, hungerDecay: 0.8584 } },
    traits: [
      { name: 'Relic Bloom', icon: '🏺', level: 1, bond: 0 },
      { name: 'Sacred Artifact I', icon: '✨', level: 5, bond: 10 },
      { name: 'Antique Gold Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Relic Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Relic Absolute Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Relic Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_sacred', element: 'sp_sacred', name: 'Sacred Puffle', short: 'Sacred', icon: '🕊️',
    tier: 'sacred', rarity: 'sacred', rarityLabel: 'Sacred', stars: 8,
    puffleElement: 'Crystal', habitatLabel: 'Sacred Sanctum', habitats: ['crystal', 'prismcaverns'],
    likes: 'Leafy Greens', price: 29602, titan: 'Sacred Origin',
    style: { primary: '#FFFFFF', secondary: '#FFD700', belly: '#FFF7ED', ear: '#FFD700', iris: '#FFFFFF', eyeShadow: '#353535', leaf: '#FFD700', leafGlow: '#FFF7ED', pads: '#FFF7ED' },
    personality: ['💎 Precise', '🔮 Studied', '🌈 Vivid', '🤍 Clear'],
    lore: 'The Sacred Puffle was blessed so hard it never quite came back down. It carries angelic light and leaves feathers wherever it walks.',
    stats: { fluffiness: 86, cuddliness: 96, magic: 88, joy: 90, luck: 53 },
    gene: { name: 'Sacred Sigil', icon: '🕊️', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { checkinCoins: 8, giftSpeed: 1.206 } },
    traits: [
      { name: 'Sacred Tide', icon: '🕊️', level: 1, bond: 0 },
      { name: 'Angelic Light I', icon: '✨', level: 5, bond: 10 },
      { name: 'Holy Gold Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Sacred Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Sacred Origin Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Sacred Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
  },
  {
    key: 'sp_noble', element: 'sp_noble', name: 'Noble Puffle', short: 'Noble', icon: '🛡️',
    tier: 'noble', rarity: 'noble', rarityLabel: 'Noble', stars: 8,
    puffleElement: 'Shadow', habitatLabel: 'Noble Sanctum', habitats: ['shadowveil', 'night'],
    likes: 'Honeycomb Cake', price: 31904, titan: 'Noble Warden',
    style: { primary: '#1E3A8A', secondary: '#FFD700', belly: '#FEF3C7', ear: '#FFD700', iris: '#1E3A8A', eyeShadow: '#363636', leaf: '#FFD700', leafGlow: '#FEF3C7', pads: '#FEF3C7' },
    personality: ['🌙 Quiet', '🌌 Vast', '👻 Faint', '🤍 Calm'],
    lore: 'The Noble Puffle holds a court of one and rules it fairly. It carries noble crest and leaves heraldic sparks wherever it walks.',
    stats: { fluffiness: 89, cuddliness: 72, magic: 92, joy: 70, luck: 56 },
    gene: { name: 'Noble Sigil', icon: '🛡️', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { dayCoins: 9, cleanDecay: 0.8568 } },
    traits: [
      { name: 'Noble Spark', icon: '🛡️', level: 1, bond: 0 },
      { name: 'Noble Crest I', icon: '✨', level: 5, bond: 10 },
      { name: 'Royal Steel Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Noble Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Noble Warden Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Noble Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Ice Cube Tumbler',
  },
  {
    key: 'sp_royal', element: 'sp_royal', name: 'Royal Puffle', short: 'Royal', icon: '👑',
    tier: 'royal', rarity: 'royal', rarityLabel: 'Royal', stars: 8,
    puffleElement: 'Cosmic', habitatLabel: 'Royal Sanctum', habitats: ['starlit', 'night'],
    likes: 'Cloud Feast', price: 34205, titan: 'Royal Sovereign',
    style: { primary: '#6B21A8', secondary: '#E5E7EB', belly: '#F3E8FF', ear: '#E5E7EB', iris: '#6B21A8', eyeShadow: '#373737', leaf: '#E5E7EB', leafGlow: '#F3E8FF', pads: '#F3E8FF' },
    personality: ['☄️ Vast', '🌠 Curious', '✨ Ancient', '🌌 Still'],
    lore: 'The Royal Puffle expects a chair, and gets one. It carries monarch aura and leaves crown jewels wherever it walks.',
    stats: { fluffiness: 92, cuddliness: 75, magic: 52, joy: 74, luck: 59 },
    gene: { name: 'Royal Sigil', icon: '👑', desc: 'Earn a little more on every task and keep the little one happy longer.', effect: { chatCoins: 7, decay: 0.896 } },
    traits: [
      { name: 'Royal Veil', icon: '👑', level: 1, bond: 0 },
      { name: 'Monarch Aura I', icon: '✨', level: 5, bond: 10 },
      { name: 'Crown Platinum Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Royal Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Royal Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Royal Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_imperial', element: 'sp_imperial', name: 'Imperial Puffle', short: 'Imperial', icon: '🏛️',
    tier: 'imperial', rarity: 'imperial', rarityLabel: 'Imperial', stars: 9,
    puffleElement: 'Earth', habitatLabel: 'Imperial Sanctum', habitats: ['savanna', 'mycelium'],
    likes: 'Moon Pie', price: 36506, titan: 'Imperial Archon',
    style: { primary: '#991B1B', secondary: '#F0B429', belly: '#FDE68A', ear: '#F0B429', iris: '#991B1B', eyeShadow: '#383838', leaf: '#F0B429', leafGlow: '#FDE68A', pads: '#FDE68A' },
    personality: ['🌿 Rooted', '🪨 Steady', '🌱 Old', '🤍 Patient'],
    lore: 'The Imperial Puffle has strong opinions about borders and a flag to match. It carries imperial flame and leaves banner silk wherever it walks.',
    stats: { fluffiness: 74, cuddliness: 78, magic: 56, joy: 78, luck: 62 },
    gene: { name: 'Imperial Sigil', icon: '🏛️', desc: 'Earn more on everything and keep the little one happy longer.', effect: { gameCoins: 8, xp: 1.212, joyMod: 0.8952 } },
    traits: [
      { name: 'Imperial Mark', icon: '🏛️', level: 1, bond: 0 },
      { name: 'Imperial Flame I', icon: '✨', level: 5, bond: 10 },
      { name: 'Imperial Gold Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Imperial Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Imperial Archon Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Imperial Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_sovereign', element: 'sp_sovereign', name: 'Sovereign Puffle', short: 'Sovereign', icon: '⚜️',
    tier: 'sovereign', rarity: 'sovereign', rarityLabel: 'Sovereign', stars: 9,
    puffleElement: 'Electric', habitatLabel: 'Sovereign Sanctum', habitats: ['neon', 'cybergrid'],
    likes: 'Moon Berry', price: 38808, titan: 'Sovereign Eternal',
    style: { primary: '#E5E7EB', secondary: '#FFF8E1', belly: '#FFFFFF', ear: '#FFF8E1', iris: '#E5E7EB', eyeShadow: '#393939', leaf: '#FFF8E1', leafGlow: '#FFFFFF', pads: '#FFFFFF' },
    personality: ['⚡ Fast', '🌀 Loud', '✨ Bright', '🤍 Bold'],
    lore: 'The Sovereign Puffle rules a country the exact size of a cushion. It carries sovereign aura and leaves sovereign light wherever it walks.',
    stats: { fluffiness: 77, cuddliness: 81, magic: 60, joy: 82, luck: 65 },
    gene: { name: 'Sovereign Sigil', icon: '⚜️', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { petCoins: 7, nightCoins: 7, energyDecay: 0.8844 } },
    traits: [
      { name: 'Sovereign Crown', icon: '⚜️', level: 1, bond: 0 },
      { name: 'Sovereign Aura I', icon: '✨', level: 5, bond: 10 },
      { name: 'White Gold Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Sovereign Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Sovereign Eternal Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Sovereign Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_infinite', element: 'sp_infinite', name: 'Infinite Puffle', short: 'Infinite', icon: '♾️',
    tier: 'infinite', rarity: 'infinite', rarityLabel: 'Infinite', stars: 9,
    puffleElement: 'Ice', habitatLabel: 'Infinite Sanctum', habitats: ['aurora', 'crystal'],
    likes: 'Star Pop', price: 41109, titan: 'Infinite Regent',
    style: { primary: '#22D3EE', secondary: '#1E40AF', belly: '#DBEAFE', ear: '#1E40AF', iris: '#22D3EE', eyeShadow: '#3A3A3A', leaf: '#1E40AF', leafGlow: '#DBEAFE', pads: '#DBEAFE' },
    personality: ['❄️ Still', '💠 Sharp', '🌨️ Quiet', '🤍 Cool'],
    lore: 'The Infinite Puffle has a beginning somewhere and no end in sight. It carries infinity blue and leaves looping sparks wherever it walks.',
    stats: { fluffiness: 80, cuddliness: 84, magic: 64, joy: 86, luck: 68 },
    gene: { name: 'Infinite Sigil', icon: '♾️', desc: 'Earn more on everything and keep the little one happy longer.', effect: { xp: 1.266, giftSpeed: 1.196, decay: 0.9036 } },
    traits: [
      { name: 'Infinite Thread', icon: '♾️', level: 1, bond: 0 },
      { name: 'Infinity Blue I', icon: '✨', level: 5, bond: 10 },
      { name: 'Infinity Glass Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Infinite Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Infinite Regent Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Infinite Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
  },
  {
    key: 'sp_astral', element: 'sp_astral', name: 'Astral Puffle', short: 'Astral', icon: '✨',
    tier: 'astral', rarity: 'astral', rarityLabel: 'Astral', stars: 9,
    puffleElement: 'Spirit', habitatLabel: 'Astral Sanctum', habitats: ['dream', 'shadowveil'],
    likes: 'Cloud Sorbet', price: 43410, titan: 'Astral Primarch',
    style: { primary: '#E2E8F0', secondary: '#3730A3', belly: '#E0E7FF', ear: '#3730A3', iris: '#E2E8F0', eyeShadow: '#3B3B3B', leaf: '#3730A3', leafGlow: '#E0E7FF', pads: '#E0E7FF' },
    personality: ['👻 Wistful', '🌫️ Hidden', '✨ Gentle', '🌙 Old'],
    lore: 'The Astral Puffle drifts between stars like a rumour. It carries astral halo and leaves stardust wherever it walks.',
    stats: { fluffiness: 83, cuddliness: 87, magic: 68, joy: 90, luck: 71 },
    gene: { name: 'Astral Sigil', icon: '✨', desc: 'Earn a little more on every task and keep the little one happy longer.', effect: { taskCoins: 9, petBond: 1.218, joyMod: 0.8828 } },
    traits: [
      { name: 'Astral Echo', icon: '✨', level: 1, bond: 0 },
      { name: 'Astral Halo I', icon: '✨', level: 5, bond: 10 },
      { name: 'Stardust Silver Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Astral Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Astral Primarch Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Astral Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Ice Cube Tumbler',
  },
  {
    key: 'sp_nebular', element: 'sp_nebular', name: 'Nebular Puffle', short: 'Nebular', icon: '🌌',
    tier: 'nebular', rarity: 'nebular', rarityLabel: 'Nebular', stars: 9,
    puffleElement: 'Nature', habitatLabel: 'Nebular Sanctum', habitats: ['grove', 'bloomroot'],
    likes: 'Sun Nectar', price: 45712, titan: 'Nebular Ascendant',
    style: { primary: '#6D28D9', secondary: '#D946EF', belly: '#F5D0FE', ear: '#D946EF', iris: '#6D28D9', eyeShadow: '#3C3C3C', leaf: '#D946EF', leafGlow: '#F5D0FE', pads: '#F5D0FE' },
    personality: ['✨ Bright', '🌱 Curious', '🍃 Quick', '🤍 Kind'],
    lore: 'The Nebular Puffle keeps a nursery of newborn stars in its fluff. It carries nebula bloom and leaves nebula motes wherever it walks.',
    stats: { fluffiness: 86, cuddliness: 90, magic: 72, joy: 70, luck: 74 },
    gene: { name: 'Nebular Sigil', icon: '🌌', desc: 'Earn more on everything and keep the little one going longer.', effect: { taskCoins: 9, xp: 1.18 } },
    traits: [
      { name: 'Nebular Step', icon: '🌌', level: 1, bond: 0 },
      { name: 'Nebula Bloom I', icon: '✨', level: 5, bond: 10 },
      { name: 'Nebula Cloud Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Nebular Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Nebular Ascendant Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Nebular Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_galactic', element: 'sp_galactic', name: 'Galactic Puffle', short: 'Galactic', icon: '🌠',
    tier: 'galactic', rarity: 'galactic', rarityLabel: 'Galactic', stars: 9,
    puffleElement: 'Water', habitatLabel: 'Galactic Sanctum', habitats: ['tide', 'crystal'],
    likes: 'Toasted Mallow', price: 48013, titan: 'Galactic Absolute',
    style: { primary: '#1E1B4B', secondary: '#7C3AED', belly: '#C4B5FD', ear: '#7C3AED', iris: '#1E1B4B', eyeShadow: '#3D3D3D', leaf: '#7C3AED', leafGlow: '#C4B5FD', pads: '#C4B5FD' },
    personality: ['🌊 Deep', '💎 Clear', '🫧 Quiet', '🐚 Patient'],
    lore: 'The Galactic Puffle turns slowly enough to be mistaken for weather. It carries galaxy core and leaves star trails wherever it walks.',
    stats: { fluffiness: 89, cuddliness: 93, magic: 76, joy: 74, luck: 77 },
    gene: { name: 'Galactic Sigil', icon: '🌠', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { gameCoins: 10, energyDecay: 0.8712 } },
    traits: [
      { name: 'Galactic Pulse', icon: '🌠', level: 1, bond: 0 },
      { name: 'Galaxy Core I', icon: '✨', level: 5, bond: 10 },
      { name: 'Galaxy Core Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Galactic Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Galactic Absolute Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Galactic Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_universal', element: 'sp_universal', name: 'Universal Puffle', short: 'Universal', icon: '🪐',
    tier: 'universal', rarity: 'universal', rarityLabel: 'Universal', stars: 9,
    puffleElement: 'Fire', habitatLabel: 'Universal Sanctum', habitats: ['ember', 'savanna'],
    likes: 'Leafy Greens', price: 50314, titan: 'Universal Origin',
    style: { primary: '#FFFFFF', secondary: '#3B82F6', belly: '#DBEAFE', ear: '#3B82F6', iris: '#FFFFFF', eyeShadow: '#3E3E3E', leaf: '#3B82F6', leafGlow: '#DBEAFE', pads: '#DBEAFE' },
    personality: ['🔥 Warm', '⚔️ Brave', '🌟 Bold', '🛡️ Steady'],
    lore: 'The Universal Puffle contains a whole sky and still asks for snacks. It carries universal pulse and leaves plasma ripples wherever it walks.',
    stats: { fluffiness: 92, cuddliness: 96, magic: 80, joy: 78, luck: 80 },
    gene: { name: 'Universal Sigil', icon: '🪐', desc: 'Earn a little more on every task and keep the little one happy longer.', effect: { nightCoins: 9, joyMod: 0.8704 } },
    traits: [
      { name: 'Universal Ward', icon: '🪐', level: 1, bond: 0 },
      { name: 'Universal Pulse I', icon: '✨', level: 5, bond: 10 },
      { name: 'Plasma Steel Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Universal Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Universal Origin Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Universal Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_multiversal', element: 'sp_multiversal', name: 'Multiversal Puffle', short: 'Multiversal', icon: '🌈',
    tier: 'multiversal', rarity: 'multiversal', rarityLabel: 'Multiversal', stars: 9,
    puffleElement: 'Light', habitatLabel: 'Multiversal Sanctum', habitats: ['aurora', 'skyisles'],
    likes: 'Honeycomb Cake', price: 52616, titan: 'Multiversal Warden',
    style: { primary: '#FF0080', secondary: '#7C3AED', belly: '#22D3EE', ear: '#7C3AED', iris: '#FF0080', eyeShadow: '#3F3F3F', leaf: '#7C3AED', leafGlow: '#22D3EE', pads: '#22D3EE' },
    personality: ['✨ Radiant', '🤍 Poised', '🌟 Serene', '🪶 Still'],
    lore: 'The Multiversal Puffle is several puffles agreeing to be one. It carries rainbow plasma and leaves rainbow plasma wherever it walks.',
    stats: { fluffiness: 74, cuddliness: 72, magic: 84, joy: 82, luck: 83 },
    gene: { name: 'Multiversal Sigil', icon: '🌈', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { petCoins: 8, petBond: 1.246 } },
    traits: [
      { name: 'Multiversal Song', icon: '🌈', level: 1, bond: 0 },
      { name: 'Rainbow Plasma I', icon: '✨', level: 5, bond: 10 },
      { name: 'Prism Alloy Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Multiversal Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Multiversal Warden Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Multiversal Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
  },
  {
    key: 'sp_dimensional', element: 'sp_dimensional', name: 'Dimensional Puffle', short: 'Dimensional', icon: '🌀',
    tier: 'dimensional', rarity: 'dimensional', rarityLabel: 'Dimensional', stars: 10,
    puffleElement: 'Wind', habitatLabel: 'Dimensional Sanctum', habitats: ['skyisles', 'starlit'],
    likes: 'Cloud Feast', price: 54917, titan: 'Dimensional Sovereign',
    style: { primary: '#7C3AED', secondary: '#0B0B0F', belly: '#1E1B4B', ear: '#0B0B0F', iris: '#7C3AED', eyeShadow: '#404040', leaf: '#0B0B0F', leafGlow: '#1E1B4B', pads: '#1E1B4B' },
    personality: ['🌬️ Light', '🍃 Free', '☁️ Drifting', '🤍 Gentle'],
    lore: 'The Dimensional Puffle folded itself once and never explained. It carries dimensional fracture and leaves rift shards wherever it walks.',
    stats: { fluffiness: 77, cuddliness: 75, magic: 88, joy: 86, luck: 86 },
    gene: { name: 'Dimensional Sigil', icon: '🌀', desc: 'Earn more on everything and keep the little one going longer.', effect: { xp: 1.248, hungerDecay: 0.8488 } },
    traits: [
      { name: 'Dimensional Bloom', icon: '🌀', level: 1, bond: 0 },
      { name: 'Dimensional Fracture I', icon: '✨', level: 5, bond: 10 },
      { name: 'Void Glass Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Dimensional Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dimensional Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dimensional Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Ice Cube Tumbler',
  },
  {
    key: 'sp_paradox', element: 'sp_paradox', name: 'Paradox Puffle', short: 'Paradox', icon: '⚖️',
    tier: 'paradox', rarity: 'paradox', rarityLabel: 'Paradox', stars: 10,
    puffleElement: 'Crystal', habitatLabel: 'Paradox Sanctum', habitats: ['crystal', 'prismcaverns'],
    likes: 'Moon Pie', price: 57218, titan: 'Paradox Archon',
    style: { primary: '#EF4444', secondary: '#2563EB', belly: '#A5B4FC', ear: '#2563EB', iris: '#EF4444', eyeShadow: '#414141', leaf: '#2563EB', leafGlow: '#A5B4FC', pads: '#A5B4FC' },
    personality: ['💎 Precise', '🔮 Studied', '🌈 Vivid', '🤍 Clear'],
    lore: 'The Paradox Puffle remembers being born before it existed. It carries paradox glow and leaves red-blue shift wherever it walks.',
    stats: { fluffiness: 80, cuddliness: 78, magic: 92, joy: 90, luck: 50 },
    gene: { name: 'Paradox Sigil', icon: '⚖️', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { checkinCoins: 9, giftSpeed: 1.23 } },
    traits: [
      { name: 'Paradox Tide', icon: '⚖️', level: 1, bond: 0 },
      { name: 'Paradox Glow I', icon: '✨', level: 5, bond: 10 },
      { name: 'Shift Metal Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Paradox Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Paradox Archon Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Paradox Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_singularity', element: 'sp_singularity', name: 'Singularity Puffle', short: 'Singularity', icon: '🕳️',
    tier: 'singularity', rarity: 'singularity', rarityLabel: 'Singularity', stars: 10,
    puffleElement: 'Shadow', habitatLabel: 'Singularity Sanctum', habitats: ['shadowveil', 'night'],
    likes: 'Moon Berry', price: 59520, titan: 'Singularity Eternal',
    style: { primary: '#050505', secondary: '#6D28D9', belly: '#4C1D95', ear: '#6D28D9', iris: '#050505', eyeShadow: '#424242', leaf: '#6D28D9', leafGlow: '#4C1D95', pads: '#4C1D95' },
    personality: ['🌙 Quiet', '🌌 Vast', '👻 Faint', '🤍 Calm'],
    lore: 'The Singularity Puffle swallows light and gives back a polite glow. It carries singularity pull and leaves black hole fragments wherever it walks.',
    stats: { fluffiness: 83, cuddliness: 81, magic: 52, joy: 70, luck: 53 },
    gene: { name: 'Singularity Sigil', icon: '🕳️', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { dayCoins: 10, cleanDecay: 0.8472 } },
    traits: [
      { name: 'Singularity Spark', icon: '🕳️', level: 1, bond: 0 },
      { name: 'Singularity Pull I', icon: '✨', level: 5, bond: 10 },
      { name: 'Event Horizon Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Singularity Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Singularity Eternal Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Singularity Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_chrono', element: 'sp_chrono', name: 'Chrono Puffle', short: 'Chrono', icon: '⏳',
    tier: 'chrono', rarity: 'chrono', rarityLabel: 'Chrono', stars: 10,
    puffleElement: 'Cosmic', habitatLabel: 'Chrono Sanctum', habitats: ['starlit', 'night'],
    likes: 'Star Pop', price: 61821, titan: 'Chrono Regent',
    style: { primary: '#FACC15', secondary: '#E2E8F0', belly: '#FEF9C3', ear: '#E2E8F0', iris: '#FACC15', eyeShadow: '#434343', leaf: '#E2E8F0', leafGlow: '#FEF9C3', pads: '#FEF9C3' },
    personality: ['☄️ Vast', '🌠 Curious', '✨ Ancient', '🌌 Still'],
    lore: 'The Chrono Puffle is always a little early and never on time. It carries chrono halo and leaves clock motes wherever it walks.',
    stats: { fluffiness: 86, cuddliness: 84, magic: 56, joy: 74, luck: 56 },
    gene: { name: 'Chrono Sigil', icon: '⏳', desc: 'Earn a little more on every task and keep the little one happy longer.', effect: { chatCoins: 8, decay: 0.8864 } },
    traits: [
      { name: 'Chrono Veil', icon: '⏳', level: 1, bond: 0 },
      { name: 'Chrono Halo I', icon: '✨', level: 5, bond: 10 },
      { name: 'Time Brass Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Chrono Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Chrono Regent Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Chrono Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_temporal', element: 'sp_temporal', name: 'Temporal Puffle', short: 'Temporal', icon: '🕰️',
    tier: 'temporal', rarity: 'temporal', rarityLabel: 'Temporal', stars: 10,
    puffleElement: 'Earth', habitatLabel: 'Temporal Sanctum', habitats: ['savanna', 'mycelium'],
    likes: 'Cloud Sorbet', price: 64122, titan: 'Temporal Primarch',
    style: { primary: '#E2E8F0', secondary: '#22D3EE', belly: '#CFFAFE', ear: '#22D3EE', iris: '#E2E8F0', eyeShadow: '#444444', leaf: '#22D3EE', leafGlow: '#CFFAFE', pads: '#CFFAFE' },
    personality: ['🌿 Rooted', '🪨 Steady', '🌱 Old', '🤍 Patient'],
    lore: 'The Temporal Puffle lives in the gap between two seconds. It carries temporal drift and leaves temporal echoes wherever it walks.',
    stats: { fluffiness: 89, cuddliness: 87, magic: 60, joy: 78, luck: 59 },
    gene: { name: 'Temporal Sigil', icon: '🕰️', desc: 'Earn more on everything and keep the little one happy longer.', effect: { gameCoins: 9, xp: 1.236, joyMod: 0.8856 } },
    traits: [
      { name: 'Temporal Mark', icon: '🕰️', level: 1, bond: 0 },
      { name: 'Temporal Drift I', icon: '✨', level: 5, bond: 10 },
      { name: 'Time Silver Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Temporal Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Temporal Primarch Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Temporal Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
  },
  {
    key: 'sp_fatebound', element: 'sp_fatebound', name: 'Fatebound Puffle', short: 'Fatebound', icon: '🧵',
    tier: 'fatebound', rarity: 'fatebound', rarityLabel: 'Fatebound', stars: 10,
    puffleElement: 'Electric', habitatLabel: 'Fatebound Sanctum', habitats: ['neon', 'cybergrid'],
    likes: 'Sun Nectar', price: 66424, titan: 'Fatebound Ascendant',
    style: { primary: '#FFD700', secondary: '#7C3AED', belly: '#DDD6FE', ear: '#7C3AED', iris: '#FFD700', eyeShadow: '#454545', leaf: '#7C3AED', leafGlow: '#DDD6FE', pads: '#DDD6FE' },
    personality: ['⚡ Fast', '🌀 Loud', '✨ Bright', '🤍 Bold'],
    lore: 'The Fatebound Puffle was promised something and refuses to say what. It carries fatebound glow and leaves golden threads wherever it walks.',
    stats: { fluffiness: 92, cuddliness: 90, magic: 64, joy: 82, luck: 62 },
    gene: { name: 'Fatebound Sigil', icon: '🧵', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { petCoins: 8, nightCoins: 8, energyDecay: 0.8748 } },
    traits: [
      { name: 'Fatebound Crown', icon: '🧵', level: 1, bond: 0 },
      { name: 'Fatebound Glow I', icon: '✨', level: 5, bond: 10 },
      { name: 'Fate Thread Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Fatebound Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Fatebound Ascendant Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Fatebound Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Ice Cube Tumbler',
  },
  {
    key: 'sp_destinyforged', element: 'sp_destinyforged', name: 'Destinyforged Puffle', short: 'Destinyforged', icon: '🔨',
    tier: 'destinyforged', rarity: 'destinyforged', rarityLabel: 'Destinyforged', stars: 10,
    puffleElement: 'Ice', habitatLabel: 'Destinyforged Sanctum', habitats: ['aurora', 'crystal'],
    likes: 'Toasted Mallow', price: 68725, titan: 'Destinyforged Absolute',
    style: { primary: '#FFD700', secondary: '#FFFFFF', belly: '#FFF7ED', ear: '#FFFFFF', iris: '#FFD700', eyeShadow: '#464646', leaf: '#FFFFFF', leafGlow: '#FFF7ED', pads: '#FFF7ED' },
    personality: ['❄️ Still', '💠 Sharp', '🌨️ Quiet', '🤍 Cool'],
    lore: 'The Destinyforged Puffle was hammered into shape by a future it chose. It carries destiny light and leaves forge sparks wherever it walks.',
    stats: { fluffiness: 74, cuddliness: 93, magic: 68, joy: 86, luck: 65 },
    gene: { name: 'Destinyforged Sigil', icon: '🔨', desc: 'Earn more on everything and keep the little one happy longer.', effect: { xp: 1.29, giftSpeed: 1.22, decay: 0.894 } },
    traits: [
      { name: 'Destinyforged Thread', icon: '🔨', level: 1, bond: 0 },
      { name: 'Destiny Light I', icon: '✨', level: 5, bond: 10 },
      { name: 'Destiny Gold Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Destinyforged Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Destinyforged Absolute Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Destinyforged Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_omniscient', element: 'sp_omniscient', name: 'Omniscient Puffle', short: 'Omniscient', icon: '👁️',
    tier: 'omniscient', rarity: 'omniscient', rarityLabel: 'Omniscient', stars: 10,
    puffleElement: 'Spirit', habitatLabel: 'Omniscient Sanctum', habitats: ['dream', 'shadowveil'],
    likes: 'Leafy Greens', price: 71026, titan: 'Omniscient Origin',
    style: { primary: '#F8FAFC', secondary: '#E0F2FE', belly: '#FFFFFF', ear: '#E0F2FE', iris: '#F8FAFC', eyeShadow: '#474747', leaf: '#E0F2FE', leafGlow: '#FFFFFF', pads: '#FFFFFF' },
    personality: ['👻 Wistful', '🌫️ Hidden', '✨ Gentle', '🌙 Old'],
    lore: 'The Omniscient Puffle knows what you are about to say and waits anyway. It carries omniscient glow and leaves eye motifs wherever it walks.',
    stats: { fluffiness: 77, cuddliness: 96, magic: 72, joy: 90, luck: 68 },
    gene: { name: 'Omniscient Sigil', icon: '👁️', desc: 'Earn a little more on every task and keep the little one happy longer.', effect: { taskCoins: 11, petBond: 1.242, joyMod: 0.8732 } },
    traits: [
      { name: 'Omniscient Echo', icon: '👁️', level: 1, bond: 0 },
      { name: 'Omniscient Glow I', icon: '✨', level: 5, bond: 10 },
      { name: 'Diamond White Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Omniscient Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Omniscient Origin Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Omniscient Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_omnipotent', element: 'sp_omnipotent', name: 'Omnipotent Puffle', short: 'Omnipotent', icon: '🔥',
    tier: 'omnipotent', rarity: 'omnipotent', rarityLabel: 'Omnipotent', stars: 11,
    puffleElement: 'Nature', habitatLabel: 'Omnipotent Sanctum', habitats: ['grove', 'bloomroot'],
    likes: 'Honeycomb Cake', price: 73328, titan: 'Omnipotent Warden',
    style: { primary: '#FB923C', secondary: '#FFFFFF', belly: '#FFF7ED', ear: '#FFFFFF', iris: '#FB923C', eyeShadow: '#484848', leaf: '#FFFFFF', leafGlow: '#FFF7ED', pads: '#FFF7ED' },
    personality: ['✨ Bright', '🌱 Curious', '🍃 Quick', '🤍 Kind'],
    lore: 'The Omnipotent Puffle could do anything at all and mostly chooses naps. It carries godfire aura and leaves godfire wherever it walks.',
    stats: { fluffiness: 80, cuddliness: 72, magic: 76, joy: 70, luck: 71 },
    gene: { name: 'Omnipotent Sigil', icon: '🔥', desc: 'Earn more on everything and keep the little one going longer.', effect: { taskCoins: 10, xp: 1.204 } },
    traits: [
      { name: 'Omnipotent Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Godfire Aura I', icon: '✨', level: 5, bond: 10 },
      { name: 'Godfire Steel Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Omnipotent Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Omnipotent Warden Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Omnipotent Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_omnipresent', element: 'sp_omnipresent', name: 'Omnipresent Puffle', short: 'Omnipresent', icon: '🌐',
    tier: 'omnipresent', rarity: 'omnipresent', rarityLabel: 'Omnipresent', stars: 11,
    puffleElement: 'Water', habitatLabel: 'Omnipresent Sanctum', habitats: ['tide', 'crystal'],
    likes: 'Cloud Feast', price: 75629, titan: 'Omnipresent Sovereign',
    style: { primary: '#22D3EE', secondary: '#A5F3FC', belly: '#ECFEFF', ear: '#A5F3FC', iris: '#22D3EE', eyeShadow: '#494949', leaf: '#A5F3FC', leafGlow: '#ECFEFF', pads: '#ECFEFF' },
    personality: ['🌊 Deep', '💎 Clear', '🫧 Quiet', '🐚 Patient'],
    lore: 'The Omnipresent Puffle is in every room, slightly behind you. It carries omnipresent field and leaves infinity ripples wherever it walks.',
    stats: { fluffiness: 83, cuddliness: 75, magic: 80, joy: 74, luck: 74 },
    gene: { name: 'Omnipresent Sigil', icon: '🌐', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { gameCoins: 11, energyDecay: 0.8616 } },
    traits: [
      { name: 'Omnipresent Pulse', icon: '🌐', level: 1, bond: 0 },
      { name: 'Omnipresent Field I', icon: '✨', level: 5, bond: 10 },
      { name: 'Infinity Cyan Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Omnipresent Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Omnipresent Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Omnipresent Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
  },
  {
    key: 'sp_zenith', element: 'sp_zenith', name: 'Zenith Puffle', short: 'Zenith', icon: '💎',
    tier: 'zenith', rarity: 'zenith', rarityLabel: 'Zenith', stars: 11,
    puffleElement: 'Fire', habitatLabel: 'Zenith Sanctum', habitats: ['ember', 'savanna'],
    likes: 'Moon Pie', price: 77930, titan: 'Zenith Archon',
    style: { primary: '#E5E7EB', secondary: '#C4B5FD', belly: '#F5F3FF', ear: '#C4B5FD', iris: '#E5E7EB', eyeShadow: '#4A4A4A', leaf: '#C4B5FD', leafGlow: '#F5F3FF', pads: '#F5F3FF' },
    personality: ['🔥 Warm', '⚔️ Brave', '🌟 Bold', '🛡️ Steady'],
    lore: 'The Zenith Puffle is the highest thing the Hollow has ever reached. It carries zenith prism and leaves prism shards wherever it walks.',
    stats: { fluffiness: 86, cuddliness: 78, magic: 84, joy: 78, luck: 77 },
    gene: { name: 'Zenith Sigil', icon: '💎', desc: 'Earn a little more on every task and keep the little one happy longer.', effect: { nightCoins: 10, joyMod: 0.8608 } },
    traits: [
      { name: 'Zenith Ward', icon: '💎', level: 1, bond: 0 },
      { name: 'Zenith Prism I', icon: '✨', level: 5, bond: 10 },
      { name: 'Platinum Prism Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Zenith Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Zenith Archon Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Zenith Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Ice Cube Tumbler',
  },
  {
    key: 'sp_apexborn', element: 'sp_apexborn', name: 'Apex Puffle', short: 'Apex', icon: '⛰️',
    tier: 'apexborn', rarity: 'apexborn', rarityLabel: 'Apex', stars: 11,
    puffleElement: 'Light', habitatLabel: 'Apex Sanctum', habitats: ['aurora', 'skyisles'],
    likes: 'Moon Berry', price: 80232, titan: 'Apex Eternal',
    style: { primary: '#FFD700', secondary: '#FFFFFF', belly: '#FFF7ED', ear: '#FFFFFF', iris: '#FFD700', eyeShadow: '#4B4B4B', leaf: '#FFFFFF', leafGlow: '#FFF7ED', pads: '#FFF7ED' },
    personality: ['✨ Radiant', '🤍 Poised', '🌟 Serene', '🪶 Still'],
    lore: 'The Apex Puffle is the top of the ladder and knows the ladder. It carries apex radiance and leaves apex light wherever it walks.',
    stats: { fluffiness: 89, cuddliness: 81, magic: 88, joy: 82, luck: 80 },
    gene: { name: 'Apex Sigil', icon: '⛰️', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { petCoins: 9, petBond: 1.27 } },
    traits: [
      { name: 'Apex Song', icon: '⛰️', level: 1, bond: 0 },
      { name: 'Apex Radiance I', icon: '✨', level: 5, bond: 10 },
      { name: 'Apex Gold Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Apex Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Apex Eternal Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Apex Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_voidborn', element: 'sp_voidborn', name: 'Voidborn Puffle', short: 'Voidborn', icon: '🖤',
    tier: 'voidborn', rarity: 'voidborn', rarityLabel: 'Voidborn', stars: 11,
    puffleElement: 'Wind', habitatLabel: 'Voidborn Sanctum', habitats: ['skyisles', 'starlit'],
    likes: 'Star Pop', price: 82533, titan: 'Voidborn Regent',
    style: { primary: '#050505', secondary: '#4C1D95', belly: '#2E1065', ear: '#4C1D95', iris: '#050505', eyeShadow: '#4C4C4C', leaf: '#4C1D95', leafGlow: '#2E1065', pads: '#2E1065' },
    personality: ['🌬️ Light', '🍃 Free', '☁️ Drifting', '🤍 Gentle'],
    lore: 'The Voidborn Puffle came back from the empty place with a souvenir. It carries void glow and leaves void motes wherever it walks.',
    stats: { fluffiness: 92, cuddliness: 84, magic: 92, joy: 86, luck: 83 },
    gene: { name: 'Voidborn Sigil', icon: '🖤', desc: 'Earn more on everything and keep the little one going longer.', effect: { xp: 1.272, hungerDecay: 0.8392 } },
    traits: [
      { name: 'Voidborn Bloom', icon: '🖤', level: 1, bond: 0 },
      { name: 'Void Glow I', icon: '✨', level: 5, bond: 10 },
      { name: 'Void Stone Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Voidborn Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Voidborn Regent Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Voidborn Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_starforged', element: 'sp_starforged', name: 'Starforged Puffle', short: 'Starforged', icon: '🌟',
    tier: 'starforged', rarity: 'starforged', rarityLabel: 'Starforged', stars: 11,
    puffleElement: 'Crystal', habitatLabel: 'Starforged Sanctum', habitats: ['crystal', 'prismcaverns'],
    likes: 'Cloud Sorbet', price: 84834, titan: 'Starforged Primarch',
    style: { primary: '#1E3A8A', secondary: '#FFFFFF', belly: '#DBEAFE', ear: '#FFFFFF', iris: '#1E3A8A', eyeShadow: '#4D4D4D', leaf: '#FFFFFF', leafGlow: '#DBEAFE', pads: '#DBEAFE' },
    personality: ['💎 Precise', '🔮 Studied', '🌈 Vivid', '🤍 Clear'],
    lore: 'The Starforged Puffle was made in a furnace that no longer exists. It carries starforge glow and leaves star sparks wherever it walks.',
    stats: { fluffiness: 74, cuddliness: 87, magic: 52, joy: 90, luck: 86 },
    gene: { name: 'Starforged Sigil', icon: '🌟', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { checkinCoins: 10, giftSpeed: 1.254 } },
    traits: [
      { name: 'Starforged Tide', icon: '🌟', level: 1, bond: 0 },
      { name: 'Starforge Glow I', icon: '✨', level: 5, bond: 10 },
      { name: 'Star Metal Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Starforged Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Starforged Primarch Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Starforged Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_dreamweaver', element: 'sp_dreamweaver', name: 'Dreamweaver Puffle', short: 'Dreamweaver', icon: '💭',
    tier: 'dreamweaver', rarity: 'dreamweaver', rarityLabel: 'Dreamweaver', stars: 11,
    puffleElement: 'Shadow', habitatLabel: 'Dreamweaver Sanctum', habitats: ['shadowveil', 'night'],
    likes: 'Sun Nectar', price: 87136, titan: 'Dreamweaver Ascendant',
    style: { primary: '#F472B6', secondary: '#C4B5FD', belly: '#FDF4FF', ear: '#C4B5FD', iris: '#F472B6', eyeShadow: '#4E4E4E', leaf: '#C4B5FD', leafGlow: '#FDF4FF', pads: '#FDF4FF' },
    personality: ['🌙 Quiet', '🌌 Vast', '👻 Faint', '🤍 Calm'],
    lore: 'The Dreamweaver Puffle weaves the dreams the Hollow sleeps in. It carries dream aura and leaves dream motes wherever it walks.',
    stats: { fluffiness: 77, cuddliness: 90, magic: 56, joy: 70, luck: 50 },
    gene: { name: 'Dreamweaver Sigil', icon: '💭', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { dayCoins: 11, cleanDecay: 0.8376 } },
    traits: [
      { name: 'Dreamweaver Spark', icon: '💭', level: 1, bond: 0 },
      { name: 'Dream Aura I', icon: '✨', level: 5, bond: 10 },
      { name: 'Dream Silk Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Dreamweaver Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dreamweaver Ascendant Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dreamweaver Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
  },
  {
    key: 'sp_lightbringer', element: 'sp_lightbringer', name: 'Lightbringer Puffle', short: 'Lightbringer', icon: '🔆',
    tier: 'lightbringer', rarity: 'lightbringer', rarityLabel: 'Lightbringer', stars: 11,
    puffleElement: 'Cosmic', habitatLabel: 'Lightbringer Sanctum', habitats: ['starlit', 'night'],
    likes: 'Toasted Mallow', price: 89437, titan: 'Lightbringer Absolute',
    style: { primary: '#FFFFFF', secondary: '#FACC15', belly: '#FEF9C3', ear: '#FACC15', iris: '#FFFFFF', eyeShadow: '#4F4F4F', leaf: '#FACC15', leafGlow: '#FEF9C3', pads: '#FEF9C3' },
    personality: ['☄️ Vast', '🌠 Curious', '✨ Ancient', '🌌 Still'],
    lore: 'The Lightbringer Puffle carries the first light of a morning that has not happened. It carries radiance and leaves light motes wherever it walks.',
    stats: { fluffiness: 80, cuddliness: 93, magic: 60, joy: 74, luck: 53 },
    gene: { name: 'Lightbringer Sigil', icon: '🔆', desc: 'Earn a little more on every task and keep the little one happy longer.', effect: { chatCoins: 9, decay: 0.8768 } },
    traits: [
      { name: 'Lightbringer Veil', icon: '🔆', level: 1, bond: 0 },
      { name: 'Radiance I', icon: '✨', level: 5, bond: 10 },
      { name: 'Radiant Alloy Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Lightbringer Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Lightbringer Absolute Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Lightbringer Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Ice Cube Tumbler',
  },
  {
    key: 'sp_shadowborn', element: 'sp_shadowborn', name: 'Shadowborn Puffle', short: 'Shadowborn', icon: '🌑',
    tier: 'shadowborn', rarity: 'shadowborn', rarityLabel: 'Shadowborn', stars: 12,
    puffleElement: 'Earth', habitatLabel: 'Shadowborn Sanctum', habitats: ['savanna', 'mycelium'],
    likes: 'Leafy Greens', price: 91738, titan: 'Shadowborn Origin',
    style: { primary: '#050505', secondary: '#B91C1C', belly: '#7F1D1D', ear: '#B91C1C', iris: '#050505', eyeShadow: '#505050', leaf: '#B91C1C', leafGlow: '#7F1D1D', pads: '#7F1D1D' },
    personality: ['🌿 Rooted', '🪨 Steady', '🌱 Old', '🤍 Patient'],
    lore: 'The Shadowborn Puffle keeps the Hollow\'s dark side and keeps it kind. It carries abyss glow and leaves shadow flames wherever it walks.',
    stats: { fluffiness: 83, cuddliness: 96, magic: 64, joy: 78, luck: 56 },
    gene: { name: 'Shadowborn Sigil', icon: '🌑', desc: 'Earn more on everything and keep the little one happy longer.', effect: { gameCoins: 11, xp: 1.26, joyMod: 0.876 } },
    traits: [
      { name: 'Shadowborn Mark', icon: '🌑', level: 1, bond: 0 },
      { name: 'Abyss Glow I', icon: '✨', level: 5, bond: 10 },
      { name: 'Abyss Metal Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Shadowborn Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Shadowborn Origin Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Shadowborn Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_riftwalker', element: 'sp_riftwalker', name: 'Riftwalker Puffle', short: 'Riftwalker', icon: '🪞',
    tier: 'riftwalker', rarity: 'riftwalker', rarityLabel: 'Riftwalker', stars: 12,
    puffleElement: 'Electric', habitatLabel: 'Riftwalker Sanctum', habitats: ['neon', 'cybergrid'],
    likes: 'Honeycomb Cake', price: 94040, titan: 'Riftwalker Warden',
    style: { primary: '#7C3AED', secondary: '#22D3EE', belly: '#CFFAFE', ear: '#22D3EE', iris: '#7C3AED', eyeShadow: '#515151', leaf: '#22D3EE', leafGlow: '#CFFAFE', pads: '#CFFAFE' },
    personality: ['⚡ Fast', '🌀 Loud', '✨ Bright', '🤍 Bold'],
    lore: 'The Riftwalker Puffle steps through the seams and closes them behind. It carries riftlight and leaves rift sparks wherever it walks.',
    stats: { fluffiness: 86, cuddliness: 72, magic: 68, joy: 82, luck: 59 },
    gene: { name: 'Riftwalker Sigil', icon: '🪞', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { petCoins: 10, nightCoins: 10, energyDecay: 0.8652 } },
    traits: [
      { name: 'Riftwalker Crown', icon: '🪞', level: 1, bond: 0 },
      { name: 'Riftlight I', icon: '✨', level: 5, bond: 10 },
      { name: 'Rift Glass Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Riftwalker Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Riftwalker Warden Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Riftwalker Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_soulbound', element: 'sp_soulbound', name: 'Soulbound Puffle', short: 'Soulbound', icon: '💙',
    tier: 'soulbound', rarity: 'soulbound', rarityLabel: 'Soulbound', stars: 12,
    puffleElement: 'Ice', habitatLabel: 'Soulbound Sanctum', habitats: ['aurora', 'crystal'],
    likes: 'Cloud Feast', price: 96341, titan: 'Soulbound Sovereign',
    style: { primary: '#22D3EE', secondary: '#F8FAFC', belly: '#ECFEFF', ear: '#F8FAFC', iris: '#22D3EE', eyeShadow: '#525252', leaf: '#F8FAFC', leafGlow: '#ECFEFF', pads: '#ECFEFF' },
    personality: ['❄️ Still', '💠 Sharp', '🌨️ Quiet', '🤍 Cool'],
    lore: 'The Soulbound Puffle holds a promise that outlived its maker. It carries soul glow and leaves ghost motes wherever it walks.',
    stats: { fluffiness: 89, cuddliness: 75, magic: 72, joy: 86, luck: 62 },
    gene: { name: 'Soulbound Sigil', icon: '💙', desc: 'Earn more on everything and keep the little one happy longer.', effect: { xp: 1.314, giftSpeed: 1.244, decay: 0.8844 } },
    traits: [
      { name: 'Soulbound Thread', icon: '💙', level: 1, bond: 0 },
      { name: 'Soul Glow I', icon: '✨', level: 5, bond: 10 },
      { name: 'Soul Silver Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Soulbound Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Soulbound Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Soulbound Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_spiritlord', element: 'sp_spiritlord', name: 'Spiritlord Puffle', short: 'Spiritlord', icon: '🦋',
    tier: 'spiritlord', rarity: 'spiritlord', rarityLabel: 'Spiritlord', stars: 12,
    puffleElement: 'Spirit', habitatLabel: 'Spiritlord Sanctum', habitats: ['dream', 'shadowveil'],
    likes: 'Moon Pie', price: 98642, titan: 'Spiritlord Archon',
    style: { primary: '#60A5FA', secondary: '#E2E8F0', belly: '#EFF6FF', ear: '#E2E8F0', iris: '#60A5FA', eyeShadow: '#535353', leaf: '#E2E8F0', leafGlow: '#EFF6FF', pads: '#EFF6FF' },
    personality: ['👻 Wistful', '🌫️ Hidden', '✨ Gentle', '🌙 Old'],
    lore: 'The Spiritlord Puffle is followed by every spirit that ever liked it. It carries spiritlord aura and leaves spirit wisps wherever it walks.',
    stats: { fluffiness: 92, cuddliness: 78, magic: 76, joy: 90, luck: 65 },
    gene: { name: 'Spiritlord Sigil', icon: '🦋', desc: 'Earn a little more on every task and keep the little one happy longer.', effect: { taskCoins: 12, petBond: 1.266, joyMod: 0.8636 } },
    traits: [
      { name: 'Spiritlord Echo', icon: '🦋', level: 1, bond: 0 },
      { name: 'Spiritlord Aura I', icon: '✨', level: 5, bond: 10 },
      { name: 'Spectral Silver Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Spiritlord Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Spiritlord Archon Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Spiritlord Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
  },
  {
    key: 'sp_runeweaver', element: 'sp_runeweaver', name: 'Runeweaver Puffle', short: 'Runeweaver', icon: '🪄',
    tier: 'runeweaver', rarity: 'runeweaver', rarityLabel: 'Runeweaver', stars: 12,
    puffleElement: 'Nature', habitatLabel: 'Runeweaver Sanctum', habitats: ['grove', 'bloomroot'],
    likes: 'Moon Berry', price: 100944, titan: 'Runeweaver Eternal',
    style: { primary: '#4338CA', secondary: '#A855F7', belly: '#DDD6FE', ear: '#A855F7', iris: '#4338CA', eyeShadow: '#545454', leaf: '#A855F7', leafGlow: '#DDD6FE', pads: '#DDD6FE' },
    personality: ['✨ Bright', '🌱 Curious', '🍃 Quick', '🤍 Kind'],
    lore: 'The Runeweaver Puffle writes runes that rewrite themselves mid-sentence. It carries runewoven light and leaves living runes wherever it walks.',
    stats: { fluffiness: 74, cuddliness: 81, magic: 80, joy: 70, luck: 68 },
    gene: { name: 'Runeweaver Sigil', icon: '🪄', desc: 'Earn more on everything and keep the little one going longer.', effect: { taskCoins: 11, xp: 1.228 } },
    traits: [
      { name: 'Runeweaver Step', icon: '🪄', level: 1, bond: 0 },
      { name: 'Runewoven Light I', icon: '✨', level: 5, bond: 10 },
      { name: 'Runewoven Alloy Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Runeweaver Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Runeweaver Eternal Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Runeweaver Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Ice Cube Tumbler',
  },
  {
    key: 'sp_manaheart', element: 'sp_manaheart', name: 'Manaheart Puffle', short: 'Manaheart', icon: '💗',
    tier: 'manaheart', rarity: 'manaheart', rarityLabel: 'Manaheart', stars: 12,
    puffleElement: 'Water', habitatLabel: 'Manaheart Sanctum', habitats: ['tide', 'crystal'],
    likes: 'Star Pop', price: 103245, titan: 'Manaheart Regent',
    style: { primary: '#6366F1', secondary: '#A855F7', belly: '#E0E7FF', ear: '#A855F7', iris: '#6366F1', eyeShadow: '#555555', leaf: '#A855F7', leafGlow: '#E0E7FF', pads: '#E0E7FF' },
    personality: ['🌊 Deep', '💎 Clear', '🫧 Quiet', '🐚 Patient'],
    lore: 'The Manaheart Puffle beats in time with the Hollow\'s magic. It carries mana storm and leaves mana storm wherever it walks.',
    stats: { fluffiness: 77, cuddliness: 84, magic: 84, joy: 74, luck: 71 },
    gene: { name: 'Manaheart Sigil', icon: '💗', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { gameCoins: 12, energyDecay: 0.852 } },
    traits: [
      { name: 'Manaheart Pulse', icon: '💗', level: 1, bond: 0 },
      { name: 'Mana Storm I', icon: '✨', level: 5, bond: 10 },
      { name: 'Mana Crystal Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Manaheart Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Manaheart Regent Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Manaheart Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_worldshaper', element: 'sp_worldshaper', name: 'Worldshaper Puffle', short: 'Worldshaper', icon: '🪨',
    tier: 'worldshaper', rarity: 'worldshaper', rarityLabel: 'Worldshaper', stars: 12,
    puffleElement: 'Fire', habitatLabel: 'Worldshaper Sanctum', habitats: ['ember', 'savanna'],
    likes: 'Cloud Sorbet', price: 105546, titan: 'Worldshaper Primarch',
    style: { primary: '#A78BFA', secondary: '#F0ABFC', belly: '#FAE8FF', ear: '#F0ABFC', iris: '#A78BFA', eyeShadow: '#565656', leaf: '#F0ABFC', leafGlow: '#FAE8FF', pads: '#FAE8FF' },
    personality: ['🔥 Warm', '⚔️ Brave', '🌟 Bold', '🛡️ Steady'],
    lore: 'The Worldshaper Puffle drew a world and left it running. It carries planetary rings and leaves planetary rings wherever it walks.',
    stats: { fluffiness: 80, cuddliness: 87, magic: 88, joy: 78, luck: 74 },
    gene: { name: 'Worldshaper Sigil', icon: '🪨', desc: 'Earn a little more on every task and keep the little one happy longer.', effect: { nightCoins: 11, joyMod: 0.8512 } },
    traits: [
      { name: 'Worldshaper Ward', icon: '🪨', level: 1, bond: 0 },
      { name: 'Planetary Rings I', icon: '✨', level: 5, bond: 10 },
      { name: 'Worldstone Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Worldshaper Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Worldshaper Primarch Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Worldshaper Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_realmkeeper', element: 'sp_realmkeeper', name: 'Realmkeeper Puffle', short: 'Realmkeeper', icon: '🚪',
    tier: 'realmkeeper', rarity: 'realmkeeper', rarityLabel: 'Realmkeeper', stars: 12,
    puffleElement: 'Light', habitatLabel: 'Realmkeeper Sanctum', habitats: ['aurora', 'skyisles'],
    likes: 'Sun Nectar', price: 107848, titan: 'Realmkeeper Ascendant',
    style: { primary: '#38BDF8', secondary: '#C4B5FD', belly: '#E0F2FE', ear: '#C4B5FD', iris: '#38BDF8', eyeShadow: '#575757', leaf: '#C4B5FD', leafGlow: '#E0F2FE', pads: '#E0F2FE' },
    personality: ['✨ Radiant', '🤍 Poised', '🌟 Serene', '🪶 Still'],
    lore: 'The Realmkeeper Puffle keeps the doors between realms oiled. It carries floating realms and leaves floating realms wherever it walks.',
    stats: { fluffiness: 83, cuddliness: 90, magic: 92, joy: 82, luck: 77 },
    gene: { name: 'Realmkeeper Sigil', icon: '🚪', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { petCoins: 10, petBond: 1.294 } },
    traits: [
      { name: 'Realmkeeper Song', icon: '🚪', level: 1, bond: 0 },
      { name: 'Floating Realms I', icon: '✨', level: 5, bond: 10 },
      { name: 'Realm Glass Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Realmkeeper Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Realmkeeper Ascendant Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Realmkeeper Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_realityforged', element: 'sp_realityforged', name: 'Realityforged Puffle', short: 'Realityforged', icon: '🧩',
    tier: 'realityforged', rarity: 'realityforged', rarityLabel: 'Realityforged', stars: 12,
    puffleElement: 'Wind', habitatLabel: 'Realityforged Sanctum', habitats: ['skyisles', 'starlit'],
    likes: 'Toasted Mallow', price: 110149, titan: 'Realityforged Absolute',
    style: { primary: '#F472B6', secondary: '#22D3EE', belly: '#CFFAFE', ear: '#22D3EE', iris: '#F472B6', eyeShadow: '#585858', leaf: '#22D3EE', leafGlow: '#CFFAFE', pads: '#CFFAFE' },
    personality: ['🌬️ Light', '🍃 Free', '☁️ Drifting', '🤍 Gentle'],
    lore: 'The Realityforged Puffle was cast in a mould made of a different reality. It carries fractured reality and leaves reality shards wherever it walks.',
    stats: { fluffiness: 86, cuddliness: 93, magic: 52, joy: 86, luck: 80 },
    gene: { name: 'Realityforged Sigil', icon: '🧩', desc: 'Earn more on everything and keep the little one going longer.', effect: { xp: 1.296, hungerDecay: 0.8296 } },
    traits: [
      { name: 'Realityforged Bloom', icon: '🧩', level: 1, bond: 0 },
      { name: 'Fractured Reality I', icon: '✨', level: 5, bond: 10 },
      { name: 'Fractured Alloy Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Realityforged Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Realityforged Absolute Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Realityforged Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
  },
  {
    key: 'sp_infinityborn', element: 'sp_infinityborn', name: 'Infinityborn Puffle', short: 'Infinityborn', icon: '🌀',
    tier: 'infinityborn', rarity: 'infinityborn', rarityLabel: 'Infinityborn', stars: 12,
    puffleElement: 'Crystal', habitatLabel: 'Infinityborn Sanctum', habitats: ['crystal', 'prismcaverns'],
    likes: 'Leafy Greens', price: 112450, titan: 'Infinityborn Origin',
    style: { primary: '#22D3EE', secondary: '#7C3AED', belly: '#DDD6FE', ear: '#7C3AED', iris: '#22D3EE', eyeShadow: '#595959', leaf: '#7C3AED', leafGlow: '#DDD6FE', pads: '#DDD6FE' },
    personality: ['💎 Precise', '🔮 Studied', '🌈 Vivid', '🤍 Clear'],
    lore: 'The Infinityborn Puffle spirals inward and outward at the same time. It carries infinite spiral and leaves spiralling light wherever it walks.',
    stats: { fluffiness: 89, cuddliness: 96, magic: 56, joy: 90, luck: 83 },
    gene: { name: 'Infinityborn Sigil', icon: '🌀', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { checkinCoins: 11, giftSpeed: 1.278 } },
    traits: [
      { name: 'Infinityborn Tide', icon: '🌀', level: 1, bond: 0 },
      { name: 'Infinite Spiral I', icon: '✨', level: 5, bond: 10 },
      { name: 'Infinity Spiral Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Infinityborn Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Infinityborn Origin Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Infinityborn Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Ice Cube Tumbler',
  },
  {
    key: 'sp_everlasting', element: 'sp_everlasting', name: 'Everlasting Puffle', short: 'Everlasting', icon: '🕯️',
    tier: 'everlasting', rarity: 'everlasting', rarityLabel: 'Everlasting', stars: 12,
    puffleElement: 'Shadow', habitatLabel: 'Everlasting Sanctum', habitats: ['shadowveil', 'night'],
    likes: 'Honeycomb Cake', price: 114752, titan: 'Everlasting Warden',
    style: { primary: '#FFF7ED', secondary: '#FFD700', belly: '#FEF3C7', ear: '#FFD700', iris: '#FFF7ED', eyeShadow: '#5A5A5A', leaf: '#FFD700', leafGlow: '#FEF3C7', pads: '#FEF3C7' },
    personality: ['🌙 Quiet', '🌌 Vast', '👻 Faint', '🤍 Calm'],
    lore: 'The Everlasting Puffle has been here through every version of here. It carries eternal light and leaves eternal motes wherever it walks.',
    stats: { fluffiness: 92, cuddliness: 72, magic: 60, joy: 70, luck: 86 },
    gene: { name: 'Everlasting Sigil', icon: '🕯️', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { dayCoins: 13, cleanDecay: 0.828 } },
    traits: [
      { name: 'Everlasting Spark', icon: '🕯️', level: 1, bond: 0 },
      { name: 'Eternal Light I', icon: '✨', level: 5, bond: 10 },
      { name: 'Everlight Gold Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Everlasting Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Everlasting Warden Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Everlasting Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_judgment', element: 'sp_judgment', name: 'Judgment Puffle', short: 'Judgment', icon: '⚔️',
    tier: 'judgment', rarity: 'judgment', rarityLabel: 'Judgment', stars: 12,
    puffleElement: 'Cosmic', habitatLabel: 'Judgment Sanctum', habitats: ['starlit', 'night'],
    likes: 'Cloud Feast', price: 117053, titan: 'Judgment Sovereign',
    style: { primary: '#FB923C', secondary: '#FFF7ED', belly: '#FFEDD5', ear: '#FFF7ED', iris: '#FB923C', eyeShadow: '#5B5B5B', leaf: '#FFF7ED', leafGlow: '#FFEDD5', pads: '#FFEDD5' },
    personality: ['☄️ Vast', '🌠 Curious', '✨ Ancient', '🌌 Still'],
    lore: 'The Judgment Puffle weighs what you did and is gentler than you fear. It carries divine fire and leaves divine fire wherever it walks.',
    stats: { fluffiness: 74, cuddliness: 75, magic: 64, joy: 74, luck: 50 },
    gene: { name: 'Judgment Sigil', icon: '⚔️', desc: 'Earn a little more on every task and keep the little one happy longer.', effect: { chatCoins: 11, decay: 0.8672 } },
    traits: [
      { name: 'Judgment Veil', icon: '⚔️', level: 1, bond: 0 },
      { name: 'Divine Fire I', icon: '✨', level: 5, bond: 10 },
      { name: 'Judgment Steel Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Judgment Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Judgment Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Judgment Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_salvation', element: 'sp_salvation', name: 'Salvation Puffle', short: 'Salvation', icon: '🕊️',
    tier: 'salvation', rarity: 'salvation', rarityLabel: 'Salvation', stars: 12,
    puffleElement: 'Earth', habitatLabel: 'Salvation Sanctum', habitats: ['savanna', 'mycelium'],
    likes: 'Moon Pie', price: 119354, titan: 'Salvation Archon',
    style: { primary: '#FFFFFF', secondary: '#FEF3C7', belly: '#FFFBEB', ear: '#FEF3C7', iris: '#FFFFFF', eyeShadow: '#5C5C5C', leaf: '#FEF3C7', leafGlow: '#FFFBEB', pads: '#FFFBEB' },
    personality: ['🌿 Rooted', '🪨 Steady', '🌱 Old', '🤍 Patient'],
    lore: 'The Salvation Puffle arrives when the day is already lost. It carries heavenly wings and leaves heavenly wings wherever it walks.',
    stats: { fluffiness: 77, cuddliness: 78, magic: 68, joy: 78, luck: 53 },
    gene: { name: 'Salvation Sigil', icon: '🕊️', desc: 'Earn more on everything and keep the little one happy longer.', effect: { gameCoins: 12, xp: 1.284, joyMod: 0.8664 } },
    traits: [
      { name: 'Salvation Mark', icon: '🕊️', level: 1, bond: 0 },
      { name: 'Heavenly Wings I', icon: '✨', level: 5, bond: 10 },
      { name: 'Salvation Gold Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Salvation Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Salvation Archon Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Salvation Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_genesis', element: 'sp_genesis', name: 'Genesis Puffle', short: 'Genesis', icon: '💫',
    tier: 'genesis', rarity: 'genesis', rarityLabel: 'Genesis', stars: 12,
    puffleElement: 'Electric', habitatLabel: 'Genesis Sanctum', habitats: ['neon', 'cybergrid'],
    likes: 'Moon Berry', price: 121656, titan: 'Genesis Eternal',
    style: { primary: '#FFD700', secondary: '#FFFFFF', belly: '#FFF7ED', ear: '#FFFFFF', iris: '#FFD700', eyeShadow: '#5D5D5D', leaf: '#FFFFFF', leafGlow: '#FFF7ED', pads: '#FFF7ED' },
    personality: ['⚡ Fast', '🌀 Loud', '✨ Bright', '🤍 Bold'],
    lore: 'The Genesis Puffle is a beginning that somehow keeps beginning. It carries creation burst and leaves creation spark wherever it walks.',
    stats: { fluffiness: 80, cuddliness: 81, magic: 72, joy: 82, luck: 56 },
    gene: { name: 'Genesis Sigil', icon: '💫', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { petCoins: 11, nightCoins: 11, energyDecay: 0.8556 } },
    traits: [
      { name: 'Genesis Crown', icon: '💫', level: 1, bond: 0 },
      { name: 'Creation Burst I', icon: '✨', level: 5, bond: 10 },
      { name: 'Genesis Stone Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Genesis Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Genesis Eternal Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Genesis Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
  },
  {
    key: 'sp_revelation', element: 'sp_revelation', name: 'Revelation Puffle', short: 'Revelation', icon: '🔮',
    tier: 'revelation', rarity: 'revelation', rarityLabel: 'Revelation', stars: 12,
    puffleElement: 'Ice', habitatLabel: 'Revelation Sanctum', habitats: ['aurora', 'crystal'],
    likes: 'Star Pop', price: 123957, titan: 'Revelation Regent',
    style: { primary: '#FF0080', secondary: '#FFD700', belly: '#FFF1F2', ear: '#FFD700', iris: '#FF0080', eyeShadow: '#5E5E5E', leaf: '#FFD700', leafGlow: '#FFF1F2', pads: '#FFF1F2' },
    personality: ['❄️ Still', '💠 Sharp', '🌨️ Quiet', '🤍 Cool'],
    lore: 'The Revelation Puffle shows you the thing you already knew. It carries sacred prism and leaves prism light wherever it walks.',
    stats: { fluffiness: 83, cuddliness: 84, magic: 76, joy: 86, luck: 59 },
    gene: { name: 'Revelation Sigil', icon: '🔮', desc: 'Earn more on everything and keep the little one happy longer.', effect: { xp: 1.338, giftSpeed: 1.268, decay: 0.8748 } },
    traits: [
      { name: 'Revelation Thread', icon: '🔮', level: 1, bond: 0 },
      { name: 'Sacred Prism I', icon: '✨', level: 5, bond: 10 },
      { name: 'Sacred Prism Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Revelation Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Revelation Regent Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Revelation Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Ice Cube Tumbler',
  },
  {
    key: 'sp_dominion', element: 'sp_dominion', name: 'Dominion Puffle', short: 'Dominion', icon: '🏆',
    tier: 'dominion', rarity: 'dominion', rarityLabel: 'Dominion', stars: 12,
    puffleElement: 'Spirit', habitatLabel: 'Dominion Sanctum', habitats: ['dream', 'shadowveil'],
    likes: 'Cloud Sorbet', price: 126258, titan: 'Dominion Primarch',
    style: { primary: '#FFD700', secondary: '#FFFFFF', belly: '#FFFBEB', ear: '#FFFFFF', iris: '#FFD700', eyeShadow: '#5F5F5F', leaf: '#FFFFFF', leafGlow: '#FFFBEB', pads: '#FFFBEB' },
    personality: ['👻 Wistful', '🌫️ Hidden', '✨ Gentle', '🌙 Old'],
    lore: 'The Dominion Puffle holds the whole ladder in one paw. It carries crown flame and leaves crown flame wherever it walks.',
    stats: { fluffiness: 86, cuddliness: 87, magic: 80, joy: 90, luck: 62 },
    gene: { name: 'Dominion Sigil', icon: '🏆', desc: 'Earn a little more on every task and keep the little one happy longer.', effect: { taskCoins: 13, petBond: 1.29, joyMod: 0.854 } },
    traits: [
      { name: 'Dominion Echo', icon: '🏆', level: 1, bond: 0 },
      { name: 'Crown Flame I', icon: '✨', level: 5, bond: 10 },
      { name: 'Emperor Gold Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Dominion Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dominion Primarch Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dominion Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_apotheosis', element: 'sp_apotheosis', name: 'Apotheosis Puffle', short: 'Apotheosis', icon: '👑',
    tier: 'apotheosis', rarity: 'apotheosis', rarityLabel: 'Apotheosis', stars: 12,
    puffleElement: 'Nature', habitatLabel: 'Apotheosis Sanctum', habitats: ['grove', 'bloomroot'],
    likes: 'Sun Nectar', price: 128560, titan: 'Apotheosis Ascendant',
    style: { primary: '#FF0080', secondary: '#A855F7', belly: '#FFFFFF', ear: '#A855F7', iris: '#FF0080', eyeShadow: '#606060', leaf: '#A855F7', leafGlow: '#FFFFFF', pads: '#FFFFFF' },
    personality: ['✨ Bright', '🌱 Curious', '🍃 Quick', '🤍 Kind'],
    lore: 'The Apotheosis Puffle became a god mid-sneeze and has been polite about it. It carries godlight and leaves godlight wherever it walks.',
    stats: { fluffiness: 89, cuddliness: 90, magic: 84, joy: 70, luck: 65 },
    gene: { name: 'Apotheosis Sigil', icon: '👑', desc: 'Earn more on everything and keep the little one going longer.', effect: { taskCoins: 12, xp: 1.252 } },
    traits: [
      { name: 'Apotheosis Step', icon: '👑', level: 1, bond: 0 },
      { name: 'Godlight I', icon: '✨', level: 5, bond: 10 },
      { name: 'Ascension Prism Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Apotheosis Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Apotheosis Ascendant Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Apotheosis Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_godforged', element: 'sp_godforged', name: 'Godforged Puffle', short: 'Godforged', icon: '⚒️',
    tier: 'godforged', rarity: 'godforged', rarityLabel: 'Godforged', stars: 12,
    puffleElement: 'Water', habitatLabel: 'Godforged Sanctum', habitats: ['tide', 'crystal'],
    likes: 'Toasted Mallow', price: 130861, titan: 'Godforged Absolute',
    style: { primary: '#E5E7EB', secondary: '#FFD700', belly: '#FEF9C3', ear: '#FFD700', iris: '#E5E7EB', eyeShadow: '#616161', leaf: '#FFD700', leafGlow: '#FEF9C3', pads: '#FEF9C3' },
    personality: ['🌊 Deep', '💎 Clear', '🫧 Quiet', '🐚 Patient'],
    lore: 'The Godforged Puffle was made in a forge that only makes one thing. It carries divine forge and leaves forge light wherever it walks.',
    stats: { fluffiness: 92, cuddliness: 93, magic: 88, joy: 74, luck: 68 },
    gene: { name: 'Godforged Sigil', icon: '⚒️', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { gameCoins: 13, energyDecay: 0.8424 } },
    traits: [
      { name: 'Godforged Pulse', icon: '⚒️', level: 1, bond: 0 },
      { name: 'Divine Forge I', icon: '✨', level: 5, bond: 10 },
      { name: 'Sacred Platinum Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Godforged Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Godforged Absolute Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Godforged Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_titanborn', element: 'sp_titanborn', name: 'Titanborn Puffle', short: 'Titanborn', icon: '🗿',
    tier: 'titanborn', rarity: 'titanborn', rarityLabel: 'Titanborn', stars: 12,
    puffleElement: 'Fire', habitatLabel: 'Titanborn Sanctum', habitats: ['ember', 'savanna'],
    likes: 'Leafy Greens', price: 133162, titan: 'Titanborn Origin',
    style: { primary: '#B45309', secondary: '#FFD700', belly: '#FDE68A', ear: '#FFD700', iris: '#B45309', eyeShadow: '#626262', leaf: '#FFD700', leafGlow: '#FDE68A', pads: '#FDE68A' },
    personality: ['🔥 Warm', '⚔️ Brave', '🌟 Bold', '🛡️ Steady'],
    lore: 'The Titanborn Puffle is the size of a mountain if you measure the shadow. It carries titan energy and leaves titan sparks wherever it walks.',
    stats: { fluffiness: 74, cuddliness: 96, magic: 92, joy: 78, luck: 71 },
    gene: { name: 'Titanborn Sigil', icon: '🗿', desc: 'Earn a little more on every task and keep the little one happy longer.', effect: { nightCoins: 12, joyMod: 0.8416 } },
    traits: [
      { name: 'Titanborn Ward', icon: '🗿', level: 1, bond: 0 },
      { name: 'Titan Energy I', icon: '✨', level: 5, bond: 10 },
      { name: 'Titan Bronze Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Titanborn Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Titanborn Origin Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Titanborn Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
  },
  {
    key: 'sp_elder_god', element: 'sp_elder_god', name: 'Elder God Puffle', short: 'Elder God', icon: '👁️',
    tier: 'elder_god', rarity: 'elder_god', rarityLabel: 'Elder God', stars: 12,
    puffleElement: 'Light', habitatLabel: 'Elder God Sanctum', habitats: ['aurora', 'skyisles'],
    likes: 'Honeycomb Cake', price: 135464, titan: 'Elder God Warden',
    style: { primary: '#FFD700', secondary: '#FFFFFF', belly: '#FFFBEB', ear: '#FFFFFF', iris: '#FFD700', eyeShadow: '#636363', leaf: '#FFFFFF', leafGlow: '#FFFBEB', pads: '#FFFBEB' },
    personality: ['✨ Radiant', '🤍 Poised', '🌟 Serene', '🪶 Still'],
    lore: 'The Elder God Puffle was old when the oldest star was new. It carries elder presence and leaves elder sign wherever it walks.',
    stats: { fluffiness: 77, cuddliness: 72, magic: 52, joy: 82, luck: 74 },
    gene: { name: 'Elder God Sigil', icon: '👁️', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { petCoins: 11, petBond: 1.318 } },
    traits: [
      { name: 'Elder God Song', icon: '👁️', level: 1, bond: 0 },
      { name: 'Elder Presence I', icon: '✨', level: 5, bond: 10 },
      { name: 'Elder Gold Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Elder God Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Elder God Warden Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Elder God Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Ice Cube Tumbler',
  },
  {
    key: 'sp_first_one', element: 'sp_first_one', name: 'First One Puffle', short: 'First One', icon: '🌟',
    tier: 'first_one', rarity: 'first_one', rarityLabel: 'First One', stars: 12,
    puffleElement: 'Wind', habitatLabel: 'First One Sanctum', habitats: ['skyisles', 'starlit'],
    likes: 'Cloud Feast', price: 137765, titan: 'First One Sovereign',
    style: { primary: '#FFFFFF', secondary: '#FFD700', belly: '#FFF7ED', ear: '#FFD700', iris: '#FFFFFF', eyeShadow: '#646464', leaf: '#FFD700', leafGlow: '#FFF7ED', pads: '#FFF7ED' },
    personality: ['🌬️ Light', '🍃 Free', '☁️ Drifting', '🤍 Gentle'],
    lore: 'The First One Puffle was the first thing the Hollow ever loved. It carries creation aura and leaves starfire wherever it walks.',
    stats: { fluffiness: 80, cuddliness: 75, magic: 56, joy: 86, luck: 77 },
    gene: { name: 'First One Sigil', icon: '🌟', desc: 'Earn more on everything and keep the little one going longer.', effect: { xp: 1.32, hungerDecay: 0.82 } },
    traits: [
      { name: 'First One Bloom', icon: '🌟', level: 1, bond: 0 },
      { name: 'Creation Aura I', icon: '✨', level: 5, bond: 10 },
      { name: 'Origin White Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'First One Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'First One Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'First One Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_primordial', element: 'sp_primordial', name: 'Primordial Puffle', short: 'Primordial', icon: '🌱',
    tier: 'primordial', rarity: 'primordial', rarityLabel: 'Primordial', stars: 12,
    puffleElement: 'Crystal', habitatLabel: 'Primordial Sanctum', habitats: ['crystal', 'prismcaverns'],
    likes: 'Moon Pie', price: 140066, titan: 'Primordial Archon',
    style: { primary: '#166534', secondary: '#D4A017', belly: '#FDE68A', ear: '#D4A017', iris: '#166534', eyeShadow: '#656565', leaf: '#D4A017', leafGlow: '#FDE68A', pads: '#FDE68A' },
    personality: ['💎 Precise', '🔮 Studied', '🌈 Vivid', '🤍 Clear'],
    lore: 'The Primordial Puffle is what the Hollow was before it was the Hollow. It carries primordial energy and leaves origin spores wherever it walks.',
    stats: { fluffiness: 83, cuddliness: 78, magic: 60, joy: 90, luck: 80 },
    gene: { name: 'Primordial Sigil', icon: '🌱', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { checkinCoins: 13, giftSpeed: 1.302 } },
    traits: [
      { name: 'Primordial Tide', icon: '🌱', level: 1, bond: 0 },
      { name: 'Primordial Energy I', icon: '✨', level: 5, bond: 10 },
      { name: 'Primordial Stone Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Primordial Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Primordial Archon Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Primordial Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_alpha', element: 'sp_alpha', name: 'Alpha Puffle', short: 'Alpha', icon: '🔅',
    tier: 'alpha', rarity: 'alpha', rarityLabel: 'Alpha', stars: 12,
    puffleElement: 'Shadow', habitatLabel: 'Alpha Sanctum', habitats: ['shadowveil', 'night'],
    likes: 'Moon Berry', price: 142368, titan: 'Alpha Eternal',
    style: { primary: '#FFD700', secondary: '#FFF8E1', belly: '#FFFBEB', ear: '#FFF8E1', iris: '#FFD700', eyeShadow: '#666666', leaf: '#FFF8E1', leafGlow: '#FFFBEB', pads: '#FFFBEB' },
    personality: ['🌙 Quiet', '🌌 Vast', '👻 Faint', '🤍 Calm'],
    lore: 'The Alpha Puffle was there at the start and intends to say so. It carries universal dawn and leaves dawn motes wherever it walks.',
    stats: { fluffiness: 86, cuddliness: 81, magic: 64, joy: 70, luck: 83 },
    gene: { name: 'Alpha Sigil', icon: '🔅', desc: 'Earn a little more on every task and keep the little one going longer.', effect: { dayCoins: 14, cleanDecay: 0.8184 } },
    traits: [
      { name: 'Alpha Spark', icon: '🔅', level: 1, bond: 0 },
      { name: 'Universal Dawn I', icon: '✨', level: 5, bond: 10 },
      { name: 'Genesis Gold Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Alpha Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Alpha Eternal Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Alpha Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_omega', element: 'sp_omega', name: 'Omega Puffle', short: 'Omega', icon: '🌑',
    tier: 'omega', rarity: 'omega', rarityLabel: 'Omega', stars: 12,
    puffleElement: 'Cosmic', habitatLabel: 'Omega Sanctum', habitats: ['starlit', 'night'],
    likes: 'Star Pop', price: 144669, titan: 'Omega Regent',
    style: { primary: '#1A0505', secondary: '#EF4444', belly: '#FCA5A5', ear: '#EF4444', iris: '#1A0505', eyeShadow: '#676767', leaf: '#EF4444', leafGlow: '#FCA5A5', pads: '#FCA5A5' },
    personality: ['☄️ Vast', '🌠 Curious', '✨ Ancient', '🌌 Still'],
    lore: 'The Omega Puffle will be there at the end and has already forgiven you. It carries entropy flame and leaves entropy embers wherever it walks.',
    stats: { fluffiness: 89, cuddliness: 84, magic: 68, joy: 74, luck: 86 },
    gene: { name: 'Omega Sigil', icon: '🌑', desc: 'Earn a little more on every task and keep the little one happy longer.', effect: { chatCoins: 12, decay: 0.8576 } },
    traits: [
      { name: 'Omega Veil', icon: '🌑', level: 1, bond: 0 },
      { name: 'Entropy Flame I', icon: '✨', level: 5, bond: 10 },
      { name: 'Endfire Steel Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Omega Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Omega Regent Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Omega Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Pond Frisbee',
  },
  {
    key: 'sp_hollowborn_origin', element: 'sp_hollowborn_origin', name: 'Hollowborn Origin Puffle', short: 'Hollowborn Origin', icon: '🌈',
    tier: 'hollowborn_origin', rarity: 'hollowborn_origin', rarityLabel: 'Hollowborn Origin', stars: 12,
    puffleElement: 'Earth', habitatLabel: 'Hollowborn Origin Sanctum', habitats: ['savanna', 'mycelium'],
    likes: 'Cloud Sorbet', price: 158667, titan: 'Hollowborn Origin Primarch',
    style: { primary: '#FF0080', secondary: '#FFD700', belly: '#00FFFF', ear: '#FFD700', iris: '#FF0080', eyeShadow: '#686868', leaf: '#FFD700', leafGlow: '#00FFFF', pads: '#00FFFF' },
    personality: ['🌿 Rooted', '🪨 Steady', '🌱 Old', '🤍 Patient'],
    lore: 'The Hollowborn Origin Puffle is the source: every spirit, world, timeline and reality begins here. It carries infinite living rainbow aurora and leaves orbiting galaxies and reality shards wherever it walks.',
    stats: { fluffiness: 92, cuddliness: 87, magic: 72, joy: 78, luck: 50 },
    gene: { name: 'Hollowborn Origin Sigil', icon: '🌈', desc: 'Earn more on everything and keep the little one happy longer.', effect: { gameCoins: 13, xp: 1.308, joyMod: 0.8568 } },
    traits: [
      { name: 'Hollowborn Origin Mark', icon: '🌈', level: 1, bond: 0 },
      { name: 'Infinite Living Rainbow Aurora I', icon: '✨', level: 5, bond: 10 },
      { name: 'Animated Omniversal Frame Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Hollowborn Origin Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Hollowborn Origin Primarch Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Hollowborn Origin Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Ice Cube Tumbler',
  },
  {
    key: 'sp_eternal_flame', element: 'sp_eternal_flame', name: 'Eternal Flame Puffle', short: 'Eternal Flame', icon: '🔥',
    tier: 'eternal_flame', rarity: 'eternal_flame', rarityLabel: 'Eternal Flame', stars: 12,
    puffleElement: 'Fire', habitatLabel: 'Eternal Flame Sanctum', habitats: ['ember', 'savanna'],
    likes: 'Star Pop', price: 147600, titan: 'Eternal Flame Sovereign',
    style: { primary: '#FF6B00', secondary: '#FFD700', belly: '#FFF7ED', ear: '#FFD700', iris: '#FF6B00', eyeShadow: '#401030', leaf: '#FFD700', leafGlow: '#FFF7ED', pads: '#FFF7ED' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Eternal Flame Puffle burns without ever being consumed. It carries undying flame and leaves living embers wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 92 },
    gene: { name: 'Eternal Flame Sigil', icon: '🔥', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.24, gameCoins: 12, nightCoins: 10, decay: 0.8 } },
    traits: [
      { name: 'Eternal Flame Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Undying Flame', icon: '✨', level: 5, bond: 10 },
      { name: 'Everburning Steel Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Eternal Flame Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Eternal Flame Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Eternal Flame Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_celestial_king', element: 'sp_celestial_king', name: 'Celestial King Puffle', short: 'Celestial King', icon: '🌠',
    tier: 'celestial_king', rarity: 'celestial_king', rarityLabel: 'Celestial King', stars: 12,
    puffleElement: 'Light', habitatLabel: 'Celestial King Sanctum', habitats: ['aurora', 'skyisles'],
    likes: 'Cloud Sorbet', price: 148120, titan: 'Celestial King Sovereign',
    style: { primary: '#FFE066', secondary: '#93C5FD', belly: '#FFFFFF', ear: '#93C5FD', iris: '#FFE066', eyeShadow: '#411131', leaf: '#93C5FD', leafGlow: '#FFFFFF', pads: '#FFFFFF' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Celestial King Puffle rules the sky and keeps the receipts. It carries kinglight and leaves crown constellations wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 93 },
    gene: { name: 'Celestial King Sigil', icon: '🌠', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.244, gameCoins: 13, nightCoins: 11, decay: 0.796 } },
    traits: [
      { name: 'Celestial King Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Kinglight', icon: '✨', level: 5, bond: 10 },
      { name: 'Starforged Crown Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Celestial King Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Celestial King Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Celestial King Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_void_king', element: 'sp_void_king', name: 'Void King Puffle', short: 'Void King', icon: '🕳️',
    tier: 'void_king', rarity: 'void_king', rarityLabel: 'Void King', stars: 12,
    puffleElement: 'Shadow', habitatLabel: 'Void King Sanctum', habitats: ['shadowveil', 'night'],
    likes: 'Moon Pie', price: 148640, titan: 'Void King Sovereign',
    style: { primary: '#050505', secondary: '#4C1D95', belly: '#1E1B4B', ear: '#4C1D95', iris: '#050505', eyeShadow: '#421232', leaf: '#4C1D95', leafGlow: '#1E1B4B', pads: '#1E1B4B' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Void King Puffle owns the empty places and keeps them tidy. It carries kingless dark and leaves void motes wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 94 },
    gene: { name: 'Void King Sigil', icon: '🕳️', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.248, gameCoins: 14, nightCoins: 12, decay: 0.792 } },
    traits: [
      { name: 'Void King Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Kingless dark', icon: '✨', level: 5, bond: 10 },
      { name: 'Void Regalia Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Void King Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Void King Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Void King Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_star_king', element: 'sp_star_king', name: 'Star King Puffle', short: 'Star King', icon: '⭐',
    tier: 'star_king', rarity: 'star_king', rarityLabel: 'Star King', stars: 12,
    puffleElement: 'Cosmic', habitatLabel: 'Star King Sanctum', habitats: ['starlit', 'night'],
    likes: 'Cloud Feast', price: 149160, titan: 'Star King Sovereign',
    style: { primary: '#1E3A8A', secondary: '#FACC15', belly: '#FFFFFF', ear: '#FACC15', iris: '#1E3A8A', eyeShadow: '#431333', leaf: '#FACC15', leafGlow: '#FFFFFF', pads: '#FFFFFF' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Star King Puffle wears a crown a constellation agreed to. It carries starlit crown and leaves star trails wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 95 },
    gene: { name: 'Star King Sigil', icon: '⭐', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.252, gameCoins: 15, nightCoins: 13, decay: 0.788 } },
    traits: [
      { name: 'Star King Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Starlit crown', icon: '✨', level: 5, bond: 10 },
      { name: 'Star Metal Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Star King Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Star King Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Star King Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_cosmic_emperor', element: 'sp_cosmic_emperor', name: 'Cosmic Emperor Puffle', short: 'Cosmic Emperor', icon: '🌌',
    tier: 'cosmic_emperor', rarity: 'cosmic_emperor', rarityLabel: 'Cosmic Emperor', stars: 12,
    puffleElement: 'Spirit', habitatLabel: 'Cosmic Emperor Sanctum', habitats: ['dream', 'shadowveil'],
    likes: 'Sun Nectar', price: 149680, titan: 'Cosmic Emperor Sovereign',
    style: { primary: '#0F172A', secondary: '#7C3AED', belly: '#E879F9', ear: '#7C3AED', iris: '#0F172A', eyeShadow: '#441434', leaf: '#7C3AED', leafGlow: '#E879F9', pads: '#E879F9' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Cosmic Emperor Puffle holds an empire of galaxies and still naps. It carries imperial cosmos and leaves orbiting galaxies wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 96 },
    gene: { name: 'Cosmic Emperor Sigil', icon: '🌌', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.256, gameCoins: 16, nightCoins: 14, decay: 0.784 } },
    traits: [
      { name: 'Cosmic Emperor Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Imperial cosmos', icon: '✨', level: 5, bond: 10 },
      { name: 'Galaxy Plate Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Cosmic Emperor Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Cosmic Emperor Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Cosmic Emperor Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_reality_emperor', element: 'sp_reality_emperor', name: 'Reality Emperor Puffle', short: 'Reality Emperor', icon: '🌀',
    tier: 'reality_emperor', rarity: 'reality_emperor', rarityLabel: 'Reality Emperor', stars: 12,
    puffleElement: 'Crystal', habitatLabel: 'Reality Emperor Sanctum', habitats: ['crystal', 'prismcaverns'],
    likes: 'Star Pop', price: 150200, titan: 'Reality Emperor Sovereign',
    style: { primary: '#F43F5E', secondary: '#22D3EE', belly: '#FFFFFF', ear: '#22D3EE', iris: '#F43F5E', eyeShadow: '#451535', leaf: '#22D3EE', leafGlow: '#FFFFFF', pads: '#FFFFFF' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Reality Emperor Puffle rules a reality it made on a whim. It carries reality decree and leaves reality shards wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 97 },
    gene: { name: 'Reality Emperor Sigil', icon: '🌀', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.26, gameCoins: 17, nightCoins: 15, decay: 0.78 } },
    traits: [
      { name: 'Reality Emperor Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Reality decree', icon: '✨', level: 5, bond: 10 },
      { name: 'Reality Plate Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Reality Emperor Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Reality Emperor Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Reality Emperor Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_supreme', element: 'sp_supreme', name: 'Supreme Puffle', short: 'Supreme', icon: '🏆',
    tier: 'supreme', rarity: 'supreme', rarityLabel: 'Supreme', stars: 12,
    puffleElement: 'Time', habitatLabel: 'Supreme Sanctum', habitats: ['starlit', 'crystal'],
    likes: 'Cloud Sorbet', price: 150720, titan: 'Supreme Sovereign',
    style: { primary: '#FFD700', secondary: '#FFFFFF', belly: '#FFF7ED', ear: '#FFFFFF', iris: '#FFD700', eyeShadow: '#461636', leaf: '#FFFFFF', leafGlow: '#FFF7ED', pads: '#FFF7ED' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Supreme Puffle is the last word in a very long argument. It carries supreme aura and leaves supreme light wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 98 },
    gene: { name: 'Supreme Sigil', icon: '🏆', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.264, gameCoins: 18, nightCoins: 16, decay: 0.776 } },
    traits: [
      { name: 'Supreme Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Supreme aura', icon: '✨', level: 5, bond: 10 },
      { name: 'Supreme Alloy Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Supreme Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Supreme Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Supreme Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_absolute', element: 'sp_absolute', name: 'Absolute Puffle', short: 'Absolute', icon: '⚪',
    tier: 'absolute', rarity: 'absolute', rarityLabel: 'Absolute', stars: 12,
    puffleElement: 'Star', habitatLabel: 'Absolute Sanctum', habitats: ['starlit', 'aurora'],
    likes: 'Moon Pie', price: 151240, titan: 'Absolute Sovereign',
    style: { primary: '#F1F5F9', secondary: '#E0F2FE', belly: '#F8FAFC', ear: '#E0F2FE', iris: '#F1F5F9', eyeShadow: '#471737', leaf: '#E0F2FE', leafGlow: '#F8FAFC', pads: '#F8FAFC' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Absolute Puffle has no edges and no exceptions. It carries absolute field and leaves null light wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 99 },
    gene: { name: 'Absolute Sigil', icon: '⚪', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.268, gameCoins: 19, nightCoins: 17, decay: 0.772 } },
    traits: [
      { name: 'Absolute Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Absolute field', icon: '✨', level: 5, bond: 10 },
      { name: 'Absolute Crystal Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Absolute Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Absolute Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Absolute Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_ultimate', element: 'sp_ultimate', name: 'Ultimate Puffle', short: 'Ultimate', icon: '🥇',
    tier: 'ultimate', rarity: 'ultimate', rarityLabel: 'Ultimate', stars: 12,
    puffleElement: 'Fire', habitatLabel: 'Ultimate Sanctum', habitats: ['ember', 'savanna'],
    likes: 'Cloud Feast', price: 151760, titan: 'Ultimate Sovereign',
    style: { primary: '#F97316', secondary: '#FF0080', belly: '#00FFFF', ear: '#FF0080', iris: '#F97316', eyeShadow: '#481838', leaf: '#FF0080', leafGlow: '#00FFFF', pads: '#00FFFF' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Ultimate Puffle is what everything below was practice for. It carries ultimate radiance and leaves ultimate sparks wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 100 },
    gene: { name: 'Ultimate Sigil', icon: '🥇', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.272, gameCoins: 20, nightCoins: 18, decay: 0.768 } },
    traits: [
      { name: 'Ultimate Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Ultimate radiance', icon: '✨', level: 5, bond: 10 },
      { name: 'Ultimate Frame Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Ultimate Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Ultimate Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Ultimate Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_beyond_ultimate', element: 'sp_beyond_ultimate', name: 'Beyond Ultimate Puffle', short: 'Beyond Ultimate', icon: '🚀',
    tier: 'beyond_ultimate', rarity: 'beyond_ultimate', rarityLabel: 'Beyond Ultimate', stars: 12,
    puffleElement: 'Light', habitatLabel: 'Beyond Ultimate Sanctum', habitats: ['aurora', 'skyisles'],
    likes: 'Sun Nectar', price: 152280, titan: 'Beyond Ultimate Sovereign',
    style: { primary: '#C026D3', secondary: '#A855F7', belly: '#FFD700', ear: '#A855F7', iris: '#C026D3', eyeShadow: '#491939', leaf: '#A855F7', leafGlow: '#FFD700', pads: '#FFD700' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Beyond Ultimate Puffle went past the last word and kept going. It carries beyond aura and leaves beyond sparks wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 100 },
    gene: { name: 'Beyond Ultimate Sigil', icon: '🚀', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.276, gameCoins: 21, nightCoins: 19, decay: 0.764 } },
    traits: [
      { name: 'Beyond Ultimate Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Beyond aura', icon: '✨', level: 5, bond: 10 },
      { name: 'Beyond Alloy Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Beyond Ultimate Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Beyond Ultimate Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Beyond Ultimate Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_transcendent_supreme', element: 'sp_transcendent_supreme', name: 'Transcendent Supreme Puffle', short: 'Transcendent Supreme', icon: '🕊️',
    tier: 'transcendent_supreme', rarity: 'transcendent_supreme', rarityLabel: 'Transcendent Supreme', stars: 12,
    puffleElement: 'Shadow', habitatLabel: 'Transcendent Supreme Sanctum', habitats: ['shadowveil', 'night'],
    likes: 'Star Pop', price: 152800, titan: 'Transcendent Supreme Sovereign',
    style: { primary: '#E879F9', secondary: '#A855F7', belly: '#FFFFFF', ear: '#A855F7', iris: '#E879F9', eyeShadow: '#4A1A3A', leaf: '#A855F7', leafGlow: '#FFFFFF', pads: '#FFFFFF' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Transcendent Supreme Puffle is beyond comparison and slightly embarrassed by it. It carries supreme transcendence and leaves prism streams wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 100 },
    gene: { name: 'Transcendent Supreme Sigil', icon: '🕊️', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.28, gameCoins: 22, nightCoins: 20, decay: 0.76 } },
    traits: [
      { name: 'Transcendent Supreme Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Supreme transcendence', icon: '✨', level: 5, bond: 10 },
      { name: 'Transcendent Prism Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Transcendent Supreme Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Transcendent Supreme Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Transcendent Supreme Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_infinite_supreme', element: 'sp_infinite_supreme', name: 'Infinite Supreme Puffle', short: 'Infinite Supreme', icon: '♾️',
    tier: 'infinite_supreme', rarity: 'infinite_supreme', rarityLabel: 'Infinite Supreme', stars: 12,
    puffleElement: 'Cosmic', habitatLabel: 'Infinite Supreme Sanctum', habitats: ['starlit', 'night'],
    likes: 'Cloud Sorbet', price: 153320, titan: 'Infinite Supreme Sovereign',
    style: { primary: '#22D3EE', secondary: '#7C3AED', belly: '#FFFFFF', ear: '#7C3AED', iris: '#22D3EE', eyeShadow: '#4B1B3B', leaf: '#7C3AED', leafGlow: '#FFFFFF', pads: '#FFFFFF' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Infinite Supreme Puffle has no top, so it settles for being here. It carries infinite supremacy and leaves infinity spiral wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 100 },
    gene: { name: 'Infinite Supreme Sigil', icon: '♾️', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.284, gameCoins: 23, nightCoins: 21, decay: 0.756 } },
    traits: [
      { name: 'Infinite Supreme Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Infinite supremacy', icon: '✨', level: 5, bond: 10 },
      { name: 'Infinity Prism Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Infinite Supreme Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Infinite Supreme Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Infinite Supreme Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_omniversal', element: 'sp_omniversal', name: 'Omniversal Puffle', short: 'Omniversal', icon: '🪐',
    tier: 'omniversal', rarity: 'omniversal', rarityLabel: 'Omniversal', stars: 12,
    puffleElement: 'Spirit', habitatLabel: 'Omniversal Sanctum', habitats: ['dream', 'shadowveil'],
    likes: 'Moon Pie', price: 153840, titan: 'Omniversal Sovereign',
    style: { primary: '#7C3AED', secondary: '#00FFFF', belly: '#FFD700', ear: '#00FFFF', iris: '#7C3AED', eyeShadow: '#4C1C3C', leaf: '#00FFFF', leafGlow: '#FFD700', pads: '#FFD700' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Omniversal Puffle is every universe at once, politely. It carries omniversal presence and leaves omniversal streams wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 100 },
    gene: { name: 'Omniversal Sigil', icon: '🪐', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.288, gameCoins: 24, nightCoins: 22, decay: 0.752 } },
    traits: [
      { name: 'Omniversal Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Omniversal presence', icon: '✨', level: 5, bond: 10 },
      { name: 'Omniversal Frame Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Omniversal Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Omniversal Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Omniversal Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_origin', element: 'sp_origin', name: 'Origin Puffle', short: 'Origin', icon: '🔆',
    tier: 'origin', rarity: 'origin', rarityLabel: 'Origin', stars: 12,
    puffleElement: 'Crystal', habitatLabel: 'Origin Sanctum', habitats: ['crystal', 'prismcaverns'],
    likes: 'Cloud Feast', price: 154360, titan: 'Origin Sovereign',
    style: { primary: '#FFFFFF', secondary: '#FFD700', belly: '#FFF7ED', ear: '#FFD700', iris: '#FFFFFF', eyeShadow: '#4D1D3D', leaf: '#FFD700', leafGlow: '#FFF7ED', pads: '#FFF7ED' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Origin Puffle is where all of it started, and still starts. It carries origin aura and leaves origin light wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 100 },
    gene: { name: 'Origin Sigil', icon: '🔆', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.292, gameCoins: 25, nightCoins: 23, decay: 0.748 } },
    traits: [
      { name: 'Origin Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Origin aura', icon: '✨', level: 5, bond: 10 },
      { name: 'Origin Stone Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Origin Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Origin Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Origin Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_beginning', element: 'sp_beginning', name: 'Beginning Puffle', short: 'Beginning', icon: '🌅',
    tier: 'beginning', rarity: 'beginning', rarityLabel: 'Beginning', stars: 12,
    puffleElement: 'Time', habitatLabel: 'Beginning Sanctum', habitats: ['starlit', 'crystal'],
    likes: 'Sun Nectar', price: 154880, titan: 'Beginning Sovereign',
    style: { primary: '#FFF7ED', secondary: '#FFD700', belly: '#FFFFFF', ear: '#FFD700', iris: '#FFF7ED', eyeShadow: '#4E1E3E', leaf: '#FFD700', leafGlow: '#FFFFFF', pads: '#FFFFFF' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Beginning Puffle begins things by existing. It carries dawnlight and leaves first sparks wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 100 },
    gene: { name: 'Beginning Sigil', icon: '🌅', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.296, gameCoins: 26, nightCoins: 24, decay: 0.744 } },
    traits: [
      { name: 'Beginning Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Dawnlight', icon: '✨', level: 5, bond: 10 },
      { name: 'First Stone Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Beginning Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Beginning Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Beginning Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_end', element: 'sp_end', name: 'End Puffle', short: 'End', icon: '🌑',
    tier: 'end', rarity: 'end', rarityLabel: 'End', stars: 12,
    puffleElement: 'Star', habitatLabel: 'End Sanctum', habitats: ['starlit', 'aurora'],
    likes: 'Star Pop', price: 155400, titan: 'End Sovereign',
    style: { primary: '#1A0505', secondary: '#EF4444', belly: '#FCA5A5', ear: '#EF4444', iris: '#1A0505', eyeShadow: '#4F1F3F', leaf: '#EF4444', leafGlow: '#FCA5A5', pads: '#FCA5A5' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The End Puffle ends things by looking at them. It carries endlight and leaves entropy embers wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 100 },
    gene: { name: 'End Sigil', icon: '🌑', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.3, gameCoins: 27, nightCoins: 25, decay: 0.74 } },
    traits: [
      { name: 'End Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Endlight', icon: '✨', level: 5, bond: 10 },
      { name: 'Endfire Steel Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'End Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'End Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'End Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_beyond_end', element: 'sp_beyond_end', name: 'Beyond End Puffle', short: 'Beyond End', icon: '🌘',
    tier: 'beyond_end', rarity: 'beyond_end', rarityLabel: 'Beyond End', stars: 12,
    puffleElement: 'Fire', habitatLabel: 'Beyond End Sanctum', habitats: ['ember', 'savanna'],
    likes: 'Cloud Sorbet', price: 155920, titan: 'Beyond End Sovereign',
    style: { primary: '#0B0B0F', secondary: '#7C3AED', belly: '#FFD700', ear: '#7C3AED', iris: '#0B0B0F', eyeShadow: '#502040', leaf: '#7C3AED', leafGlow: '#FFD700', pads: '#FFD700' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Beyond End Puffle kept going after the ending. It carries beyond glow and leaves afterlight wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 100 },
    gene: { name: 'Beyond End Sigil', icon: '🌘', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.304, gameCoins: 28, nightCoins: 26, decay: 0.736 } },
    traits: [
      { name: 'Beyond End Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Beyond glow', icon: '✨', level: 5, bond: 10 },
      { name: 'Beyond Steel Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Beyond End Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Beyond End Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Beyond End Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },
  {
    key: 'sp_beyond_infinity', element: 'sp_beyond_infinity', name: 'Beyond Infinity Puffle', short: 'Beyond Infinity', icon: '🧿',
    tier: 'beyond_infinity', rarity: 'beyond_infinity', rarityLabel: 'Beyond Infinity', stars: 12,
    puffleElement: 'Light', habitatLabel: 'Beyond Infinity Sanctum', habitats: ['aurora', 'skyisles'],
    likes: 'Moon Pie', price: 156440, titan: 'Beyond Infinity Sovereign',
    style: { primary: '#06B6D4', secondary: '#A855F7', belly: '#FFFFFF', ear: '#A855F7', iris: '#06B6D4', eyeShadow: '#512141', leaf: '#A855F7', leafGlow: '#FFFFFF', pads: '#FFFFFF' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Beyond Infinity Puffle counted past a number that was not a number. It carries beyond infinity and leaves endless spiral wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 100 },
    gene: { name: 'Beyond Infinity Sigil', icon: '🧿', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.308, gameCoins: 29, nightCoins: 27, decay: 0.732 } },
    traits: [
      { name: 'Beyond Infinity Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Beyond infinity', icon: '✨', level: 5, bond: 10 },
      { name: 'Beyond Prism Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Beyond Infinity Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Beyond Infinity Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Beyond Infinity Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Squish Cube',
  },
  {
    key: 'sp_beyond_reality', element: 'sp_beyond_reality', name: 'Beyond Reality Puffle', short: 'Beyond Reality', icon: '👁️',
    tier: 'beyond_reality', rarity: 'beyond_reality', rarityLabel: 'Beyond Reality', stars: 12,
    puffleElement: 'Shadow', habitatLabel: 'Beyond Reality Sanctum', habitats: ['shadowveil', 'night'],
    likes: 'Cloud Feast', price: 156960, titan: 'Beyond Reality Sovereign',
    style: { primary: '#A21CAF', secondary: '#7C3AED', belly: '#00FFFF', ear: '#7C3AED', iris: '#A21CAF', eyeShadow: '#522242', leaf: '#7C3AED', leafGlow: '#00FFFF', pads: '#00FFFF' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Beyond Reality Puffle steps outside and looks back in. It carries beyond field and leaves fracture light wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 100 },
    gene: { name: 'Beyond Reality Sigil', icon: '👁️', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.312, gameCoins: 30, nightCoins: 28, decay: 0.728 } },
    traits: [
      { name: 'Beyond Reality Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Beyond field', icon: '✨', level: 5, bond: 10 },
      { name: 'Beyond Glass Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Beyond Reality Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Beyond Reality Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Beyond Reality Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_beyond_existence', element: 'sp_beyond_existence', name: 'Beyond Existence Puffle', short: 'Beyond Existence', icon: '🌫️',
    tier: 'beyond_existence', rarity: 'beyond_existence', rarityLabel: 'Beyond Existence', stars: 12,
    puffleElement: 'Cosmic', habitatLabel: 'Beyond Existence Sanctum', habitats: ['starlit', 'night'],
    likes: 'Sun Nectar', price: 157480, titan: 'Beyond Existence Sovereign',
    style: { primary: '#E2E8F0', secondary: '#A855F7', belly: '#050505', ear: '#A855F7', iris: '#E2E8F0', eyeShadow: '#532343', leaf: '#A855F7', leafGlow: '#050505', pads: '#050505' },
    personality: ['🔥 Eternal', '🌌 Vast', '👑 Sovereign', '✨ Still'],
    lore: 'The Beyond Existence Puffle is what is left when existence is a suggestion. It carries beyond presence and leaves null sparks wherever it walks.',
    stats: { fluffiness: 100, cuddliness: 100, magic: 100, joy: 100, luck: 100 },
    gene: { name: 'Beyond Existence Sigil', icon: '🌫️', desc: 'Everything pays more and the little one lasts longer.', effect: { xp: 1.316, gameCoins: 31, nightCoins: 29, decay: 0.724 } },
    traits: [
      { name: 'Beyond Existence Step', icon: '🔥', level: 1, bond: 0 },
      { name: 'Beyond presence', icon: '✨', level: 5, bond: 10 },
      { name: 'Existence Frame Guard', icon: '🛡️', level: 12, bond: 30 },
      { name: 'Beyond Existence Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Beyond Existence Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Beyond Existence Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Honey Dipper',
  },

  {
    key: 'sp_brokendefinition_dusk', element: 'sp_brokendefinition_dusk', name: 'Broken Definition Dusk Puffle', short: 'Broken Definition Dusk', icon: '📜',
    tier: 'ultra_secret', rarity: 'ultra_secret', rarityLabel: 'Ultra Secret', stars: 8,
    puffleElement: 'Metal', habitatLabel: 'Broken Definition Dusk Hollow', habitats: ['crystal', 'night'],
    likes: 'Star Pop', price: 420, titan: 'Unobtainium Sovereign Dusk',
    style: { primary: '#C9C7B8', secondary: '#F2F1D9', belly: '#FEFFF2', ear: '#D9D6C0', iris: '#46C492', eyeShadow: '#3B3732', leaf: '#FFFB4D', leafGlow: '#FCFFBF', pads: '#E8E7B8' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Broken Definition Dusk Puffle is the dusk-touched twin of the Broken Definition. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Broken Definition Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_familiar_dusk', element: 'sp_familiar_dusk', name: 'Familiar Dusk Puffle', short: 'Familiar Dusk', icon: '🌼',
    tier: 'familiar', rarity: 'familiar', rarityLabel: 'Familiar', stars: 2,
    puffleElement: 'Fire', habitatLabel: 'Familiar Dusk Hollow', habitats: ['ember', 'savanna'],
    likes: 'Moon Pie', price: 226, titan: 'Familiar Archon Dusk',
    style: { primary: '#668ABB', secondary: '#A5BAD6', belly: '#E8EDF5', ear: '#A5BAD6', iris: '#668ABB', eyeShadow: '#020202', leaf: '#A5BAD6', leafGlow: '#E8EDF5', pads: '#E8EDF5' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Familiar Dusk Puffle is the dusk-touched twin of the Familiar Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Familiar Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_rustic_dusk', element: 'sp_rustic_dusk', name: 'Rustic Dusk Puffle', short: 'Rustic Dusk', icon: '🪵',
    tier: 'rustic', rarity: 'rustic', rarityLabel: 'Rustic', stars: 2,
    puffleElement: 'Wind', habitatLabel: 'Rustic Dusk Hollow', habitats: ['skyisles', 'starlit'],
    likes: 'Star Pop', price: 276, titan: 'Rustic Regent Dusk',
    style: { primary: '#688D63', secondary: '#A7BCA4', belly: '#E9EFE9', ear: '#A7BCA4', iris: '#688D63', eyeShadow: '#040404', leaf: '#A7BCA4', leafGlow: '#E9EFE9', pads: '#E9EFE9' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Rustic Dusk Puffle is the dusk-touched twin of the Rustic Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Rustic Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_verdant_dusk', element: 'sp_verdant_dusk', name: 'Verdant Dusk Puffle', short: 'Verdant Dusk', icon: '🌿',
    tier: 'verdant', rarity: 'verdant', rarityLabel: 'Verdant', stars: 2,
    puffleElement: 'Crystal', habitatLabel: 'Verdant Dusk Hollow', habitats: ['crystal', 'prismcaverns'],
    likes: 'Cloud Sorbet', price: 297, titan: 'Verdant Primarch Dusk',
    style: { primary: '#2D22C5', secondary: '#8D86EF', belly: '#DDDCFC', ear: '#8D86EF', iris: '#2D22C5', eyeShadow: '#050505', leaf: '#8D86EF', leafGlow: '#DDDCFC', pads: '#DDDCFC' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Verdant Dusk Puffle is the dusk-touched twin of the Verdant Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Verdant Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_refined_dusk', element: 'sp_refined_dusk', name: 'Refined Dusk Puffle', short: 'Refined Dusk', icon: '💠',
    tier: 'refined', rarity: 'refined', rarityLabel: 'Refined', stars: 3,
    puffleElement: 'Earth', habitatLabel: 'Refined Dusk Hollow', habitats: ['savanna', 'mycelium'],
    likes: 'Leafy Greens', price: 416, titan: 'Refined Origin Dusk',
    style: { primary: '#F838E7', secondary: '#FDBAF5', belly: '#FFF0FC', ear: '#FDBAF5', iris: '#F838E7', eyeShadow: '#080808', leaf: '#FDBAF5', leafGlow: '#FFF0FC', pads: '#FFF0FC' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Refined Dusk Puffle is the dusk-touched twin of the Refined Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Refined Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_distinguished_dusk', element: 'sp_distinguished_dusk', name: 'Distinguished Dusk Puffle', short: 'Distinguished Dusk', icon: '🎀',
    tier: 'distinguished', rarity: 'distinguished', rarityLabel: 'Distinguished', stars: 3,
    puffleElement: 'Ice', habitatLabel: 'Distinguished Dusk Hollow', habitats: ['aurora', 'crystal'],
    likes: 'Cloud Feast', price: 487, titan: 'Distinguished Sovereign Dusk',
    style: { primary: '#FFE3D5', secondary: '#FFF0E8', belly: '#FFFCF4', ear: '#FFF0E8', iris: '#FFE3D5', eyeShadow: '#0A0A0A', leaf: '#FFF0E8', leafGlow: '#FFFCF4', pads: '#FFFCF4' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Distinguished Dusk Puffle is the dusk-touched twin of the Distinguished Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Distinguished Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_enchanted_dusk', element: 'sp_enchanted_dusk', name: 'Enchanted Dusk Puffle', short: 'Enchanted Dusk', icon: '💜',
    tier: 'enchanted', rarity: 'enchanted', rarityLabel: 'Enchanted', stars: 3,
    puffleElement: 'Nature', habitatLabel: 'Enchanted Dusk Hollow', habitats: ['grove', 'bloomroot'],
    likes: 'Moon Berry', price: 549, titan: 'Enchanted Eternal Dusk',
    style: { primary: '#F6835C', secondary: '#FEDBD6', belly: '#FFF4F3', ear: '#FEDBD6', iris: '#F6835C', eyeShadow: '#0C0C0C', leaf: '#FEDBD6', leafGlow: '#FFF4F3', pads: '#FFF4F3' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Enchanted Dusk Puffle is the dusk-touched twin of the Enchanted Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Enchanted Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_champion_dusk', element: 'sp_champion_dusk', name: 'Champion Dusk Puffle', short: 'Champion Dusk', icon: '🏆',
    tier: 'champion', rarity: 'champion', rarityLabel: 'Champion', stars: 3,
    puffleElement: 'Light', habitatLabel: 'Champion Dusk Hollow', habitats: ['aurora', 'skyisles'],
    likes: 'Sun Nectar', price: 687, titan: 'Champion Ascendant Dusk',
    style: { primary: '#D406AF', secondary: '#F967E3', belly: '#FFECFD', ear: '#F967E3', iris: '#D406AF', eyeShadow: '#0F0F0F', leaf: '#F967E3', leafGlow: '#FFECFD', pads: '#FFECFD' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Champion Dusk Puffle is the dusk-touched twin of the Champion Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Champion Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_exalted_dusk', element: 'sp_exalted_dusk', name: 'Exalted Dusk Puffle', short: 'Exalted Dusk', icon: '👑',
    tier: 'exalted', rarity: 'exalted', rarityLabel: 'Exalted', stars: 4,
    puffleElement: 'Crystal', habitatLabel: 'Exalted Dusk Hollow', habitats: ['crystal', 'prismcaverns'],
    likes: 'Leafy Greens', price: 760, titan: 'Exalted Origin Dusk',
    style: { primary: '#F7BB55', secondary: '#FFEED5', belly: '#FFFBF5', ear: '#FFEED5', iris: '#F7BB55', eyeShadow: '#111111', leaf: '#FFEED5', leafGlow: '#FFFBF5', pads: '#FFFBF5' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Exalted Dusk Puffle is the dusk-touched twin of the Exalted Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Exalted Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_draconic_dusk', element: 'sp_draconic_dusk', name: 'Draconic Dusk Puffle', short: 'Draconic Dusk', icon: '🐉',
    tier: 'draconic', rarity: 'draconic', rarityLabel: 'Draconic', stars: 4,
    puffleElement: 'Earth', habitatLabel: 'Draconic Dusk Hollow', habitats: ['savanna', 'mycelium'],
    likes: 'Moon Pie', price: 1402, titan: 'Draconic Archon Dusk',
    style: { primary: '#1ABE12', secondary: '#29F0DC', belly: '#8AFDFD', ear: '#29F0DC', iris: '#1ABE12', eyeShadow: '#141414', leaf: '#29F0DC', leafGlow: '#8AFDFD', pads: '#8AFDFD' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Draconic Dusk Puffle is the dusk-touched twin of the Draconic Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Draconic Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_forgotten_dusk', element: 'sp_forgotten_dusk', name: 'Forgotten Dusk Puffle', short: 'Forgotten Dusk', icon: '🕯️',
    tier: 'forgotten', rarity: 'forgotten', rarityLabel: 'Forgotten', stars: 5,
    puffleElement: 'Fire', habitatLabel: 'Forgotten Dusk Hollow', habitats: ['ember', 'savanna'],
    likes: 'Leafy Greens', price: 6026, titan: 'Forgotten Origin Dusk',
    style: { primary: '#806B6C', secondary: '#E1CBCF', belly: '#F9F1F3', ear: '#E1CBCF', iris: '#806B6C', eyeShadow: '#1A1A1A', leaf: '#E1CBCF', leafGlow: '#F9F1F3', pads: '#F9F1F3' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Forgotten Dusk Puffle is the dusk-touched twin of the Forgotten Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Forgotten Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_primeval_dusk', element: 'sp_primeval_dusk', name: 'Primeval Dusk Puffle', short: 'Primeval Dusk', icon: '🌳',
    tier: 'primeval', rarity: 'primeval', rarityLabel: 'Primeval', stars: 5,
    puffleElement: 'Wind', habitatLabel: 'Primeval Dusk Hollow', habitats: ['skyisles', 'starlit'],
    likes: 'Cloud Feast', price: 6065, titan: 'Primeval Sovereign Dusk',
    style: { primary: '#441453', secondary: '#78046E', belly: '#D334D3', ear: '#78046E', iris: '#441453', eyeShadow: '#1C1C1C', leaf: '#78046E', leafGlow: '#D334D3', pads: '#D334D3' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Primeval Dusk Puffle is the dusk-touched twin of the Primeval Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Primeval Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_volcanic_dusk', element: 'sp_volcanic_dusk', name: 'Volcanic Dusk Puffle', short: 'Volcanic Dusk', icon: '🌋',
    tier: 'volcanic', rarity: 'volcanic', rarityLabel: 'Volcanic', stars: 5,
    puffleElement: 'Crystal', habitatLabel: 'Volcanic Dusk Hollow', habitats: ['crystal', 'prismcaverns'],
    likes: 'Moon Pie', price: 6077, titan: 'Volcanic Archon Dusk',
    style: { primary: '#16F9D9', secondary: '#1CB963', belly: '#AAFEFD', ear: '#1CB963', iris: '#16F9D9', eyeShadow: '#1D1D1D', leaf: '#1CB963', leafGlow: '#AAFEFD', pads: '#AAFEFD' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Volcanic Dusk Puffle is the dusk-touched twin of the Volcanic Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Volcanic Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_glacial_dusk', element: 'sp_glacial_dusk', name: 'Glacial Dusk Puffle', short: 'Glacial Dusk', icon: '❄️',
    tier: 'glacial', rarity: 'glacial', rarityLabel: 'Glacial', stars: 5,
    puffleElement: 'Shadow', habitatLabel: 'Glacial Dusk Hollow', habitats: ['shadowveil', 'night'],
    likes: 'Moon Berry', price: 6088, titan: 'Glacial Eternal Dusk',
    style: { primary: '#FD9A93', secondary: '#FFFFFF', belly: '#FEDFDB', ear: '#FFFFFF', iris: '#FD9A93', eyeShadow: '#1E1E1E', leaf: '#FFFFFF', leafGlow: '#FEDFDB', pads: '#FEDFDB' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Glacial Dusk Puffle is the dusk-touched twin of the Glacial Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Glacial Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_tidal_dusk', element: 'sp_tidal_dusk', name: 'Tidal Dusk Puffle', short: 'Tidal Dusk', icon: '🌊',
    tier: 'tidal', rarity: 'tidal', rarityLabel: 'Tidal', stars: 6,
    puffleElement: 'Electric', habitatLabel: 'Tidal Dusk Hollow', habitats: ['neon', 'cybergrid'],
    likes: 'Sun Nectar', price: 6157, titan: 'Tidal Ascendant Dusk',
    style: { primary: '#D85F1D', secondary: '#EE2255', belly: '#FCA5BD', ear: '#EE2255', iris: '#D85F1D', eyeShadow: '#212121', leaf: '#EE2255', leafGlow: '#FCA5BD', pads: '#FCA5BD' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Tidal Dusk Puffle is the dusk-touched twin of the Tidal Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Tidal Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_stormborn_dusk', element: 'sp_stormborn_dusk', name: 'Stormborn Dusk Puffle', short: 'Stormborn Dusk', icon: '⚡',
    tier: 'stormborn', rarity: 'stormborn', rarityLabel: 'Stormborn', stars: 6,
    puffleElement: 'Ice', habitatLabel: 'Stormborn Dusk Hollow', habitats: ['aurora', 'crystal'],
    likes: 'Toasted Mallow', price: 6162, titan: 'Stormborn Absolute Dusk',
    style: { primary: '#F6773B', secondary: '#FFFFFF', belly: '#FEE4DB', ear: '#FFFFFF', iris: '#F6773B', eyeShadow: '#222222', leaf: '#FFFFFF', leafGlow: '#FEE4DB', pads: '#FEE4DB' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Stormborn Dusk Puffle is the dusk-touched twin of the Stormborn Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Stormborn Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_autumnal_dusk', element: 'sp_autumnal_dusk', name: 'Autumnal Dusk Puffle', short: 'Autumnal Dusk', icon: '🍂',
    tier: 'autumnal', rarity: 'autumnal', rarityLabel: 'Autumnal', stars: 6,
    puffleElement: 'Spirit', habitatLabel: 'Autumnal Dusk Hollow', habitats: ['dream', 'shadowveil'],
    likes: 'Leafy Greens', price: 6168, titan: 'Autumnal Origin Dusk',
    style: { primary: '#0B95F5', secondary: '#0CCEEA', belly: '#AAE3FE', ear: '#0CCEEA', iris: '#0B95F5', eyeShadow: '#232323', leaf: '#0CCEEA', leafGlow: '#AAE3FE', pads: '#AAE3FE' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Autumnal Dusk Puffle is the dusk-touched twin of the Autumnal Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Autumnal Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_bloomheart_dusk', element: 'sp_bloomheart_dusk', name: 'Bloomheart Dusk Puffle', short: 'Bloomheart Dusk', icon: '🌸',
    tier: 'bloomheart', rarity: 'bloomheart', rarityLabel: 'Bloomheart', stars: 6,
    puffleElement: 'Nature', habitatLabel: 'Bloomheart Dusk Hollow', habitats: ['grove', 'bloomroot'],
    likes: 'Honeycomb Cake', price: 6172, titan: 'Bloomheart Warden Dusk',
    style: { primary: '#72F49F', secondary: '#CFFBDC', belly: '#F1FFF9', ear: '#CFFBDC', iris: '#72F49F', eyeShadow: '#242424', leaf: '#CFFBDC', leafGlow: '#F1FFF9', pads: '#F1FFF9' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Bloomheart Dusk Puffle is the dusk-touched twin of the Bloomheart Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Bloomheart Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_elderwood_dusk', element: 'sp_elderwood_dusk', name: 'Elderwood Dusk Puffle', short: 'Elderwood Dusk', icon: '🌲',
    tier: 'elderwood', rarity: 'elderwood', rarityLabel: 'Elderwood', stars: 6,
    puffleElement: 'Water', habitatLabel: 'Elderwood Dusk Hollow', habitats: ['tide', 'crystal'],
    likes: 'Cloud Feast', price: 6176, titan: 'Elderwood Sovereign Dusk',
    style: { primary: '#960539', secondary: '#D33476', belly: '#FAD1E8', ear: '#D33476', iris: '#960539', eyeShadow: '#252525', leaf: '#D33476', leafGlow: '#FAD1E8', pads: '#FAD1E8' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Elderwood Dusk Puffle is the dusk-touched twin of the Elderwood Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Elderwood Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_skybound_dusk', element: 'sp_skybound_dusk', name: 'Skybound Dusk Puffle', short: 'Skybound Dusk', icon: '☁️',
    tier: 'skybound', rarity: 'skybound', rarityLabel: 'Skybound', stars: 6,
    puffleElement: 'Fire', habitatLabel: 'Skybound Dusk Hollow', habitats: ['ember', 'savanna'],
    likes: 'Moon Pie', price: 6181, titan: 'Skybound Archon Dusk',
    style: { primary: '#FCAA7D', secondary: '#FFF6F0', belly: '#FFFFFF', ear: '#FFF6F0', iris: '#FCAA7D', eyeShadow: '#262626', leaf: '#FFF6F0', leafGlow: '#FFFFFF', pads: '#FFFFFF' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Skybound Dusk Puffle is the dusk-touched twin of the Skybound Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Skybound Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_windwalker_dusk', element: 'sp_windwalker_dusk', name: 'Windwalker Dusk Puffle', short: 'Windwalker Dusk', icon: '🌬️',
    tier: 'windwalker', rarity: 'windwalker', rarityLabel: 'Windwalker', stars: 6,
    puffleElement: 'Light', habitatLabel: 'Windwalker Dusk Hollow', habitats: ['aurora', 'skyisles'],
    likes: 'Moon Berry', price: 6186, titan: 'Windwalker Eternal Dusk',
    style: { primary: '#E1DACB', secondary: '#FFFFFF', belly: '#FCFAF8', ear: '#FFFFFF', iris: '#E1DACB', eyeShadow: '#272727', leaf: '#FFFFFF', leafGlow: '#FCFAF8', pads: '#FCFAF8' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Windwalker Dusk Puffle is the dusk-touched twin of the Windwalker Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Windwalker Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_runic_dusk', element: 'sp_runic_dusk', name: 'Runic Dusk Puffle', short: 'Runic Dusk', icon: 'ᚱ',
    tier: 'runic', rarity: 'runic', rarityLabel: 'Runic', stars: 7,
    puffleElement: 'Wind', habitatLabel: 'Runic Dusk Hollow', habitats: ['skyisles', 'starlit'],
    likes: 'Star Pop', price: 6191, titan: 'Runic Regent Dusk',
    style: { primary: '#BCE546', secondary: '#84F755', belly: '#EFFED6', ear: '#84F755', iris: '#BCE546', eyeShadow: '#282828', leaf: '#84F755', leafGlow: '#EFFED6', pads: '#EFFED6' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Runic Dusk Puffle is the dusk-touched twin of the Runic Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Runic Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_spiritbound_dusk', element: 'sp_spiritbound_dusk', name: 'Spiritbound Dusk Puffle', short: 'Spiritbound Dusk', icon: '👻',
    tier: 'spiritbound', rarity: 'spiritbound', rarityLabel: 'Spiritbound', stars: 7,
    puffleElement: 'Crystal', habitatLabel: 'Spiritbound Dusk Hollow', habitats: ['crystal', 'prismcaverns'],
    likes: 'Cloud Sorbet', price: 6194, titan: 'Spiritbound Primarch Dusk',
    style: { primary: '#BFFA8B', secondary: '#F0EEE2', belly: '#FAFFF3', ear: '#F0EEE2', iris: '#BFFA8B', eyeShadow: '#292929', leaf: '#F0EEE2', leafGlow: '#FAFFF3', pads: '#FAFFF3' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Spiritbound Dusk Puffle is the dusk-touched twin of the Spiritbound Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Spiritbound Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_relic_dusk', element: 'sp_relic_dusk', name: 'Relic Dusk Puffle', short: 'Relic Dusk', icon: '🏺',
    tier: 'relic', rarity: 'relic', rarityLabel: 'Relic', stars: 8,
    puffleElement: 'Wind', habitatLabel: 'Relic Dusk Hollow', habitats: ['skyisles', 'starlit'],
    likes: 'Toasted Mallow', price: 27301, titan: 'Relic Absolute Dusk',
    style: { primary: '#524AC8', secondary: '#EBEBE5', belly: '#D4C3FE', ear: '#EBEBE5', iris: '#524AC8', eyeShadow: '#343434', leaf: '#EBEBE5', leafGlow: '#D4C3FE', pads: '#D4C3FE' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Relic Dusk Puffle is the dusk-touched twin of the Relic Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Relic Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_sacred_dusk', element: 'sp_sacred_dusk', name: 'Sacred Dusk Puffle', short: 'Sacred Dusk', icon: '🕊️',
    tier: 'sacred', rarity: 'sacred', rarityLabel: 'Sacred', stars: 8,
    puffleElement: 'Crystal', habitatLabel: 'Sacred Dusk Hollow', habitats: ['crystal', 'prismcaverns'],
    likes: 'Leafy Greens', price: 29602, titan: 'Sacred Origin Dusk',
    style: { primary: '#FFFFFF', secondary: '#4B00FF', belly: '#EDEDFF', ear: '#4B00FF', iris: '#FFFFFF', eyeShadow: '#353535', leaf: '#4B00FF', leafGlow: '#EDEDFF', pads: '#EDEDFF' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Sacred Dusk Puffle is the dusk-touched twin of the Sacred Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Sacred Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_noble_dusk', element: 'sp_noble_dusk', name: 'Noble Dusk Puffle', short: 'Noble Dusk', icon: '🛡️',
    tier: 'noble', rarity: 'noble', rarityLabel: 'Noble', stars: 8,
    puffleElement: 'Shadow', habitatLabel: 'Noble Dusk Hollow', habitats: ['shadowveil', 'night'],
    likes: 'Honeycomb Cake', price: 31904, titan: 'Noble Warden Dusk',
    style: { primary: '#6C8A1E', secondary: '#6000FF', belly: '#D9C7FE', ear: '#6000FF', iris: '#6C8A1E', eyeShadow: '#363636', leaf: '#6000FF', leafGlow: '#D9C7FE', pads: '#D9C7FE' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Noble Dusk Puffle is the dusk-touched twin of the Noble Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Noble Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_royal_dusk', element: 'sp_royal_dusk', name: 'Royal Dusk Puffle', short: 'Royal Dusk', icon: '👑',
    tier: 'royal', rarity: 'royal', rarityLabel: 'Royal', stars: 8,
    puffleElement: 'Cosmic', habitatLabel: 'Royal Dusk Hollow', habitats: ['starlit', 'night'],
    likes: 'Cloud Feast', price: 34205, titan: 'Royal Sovereign Dusk',
    style: { primary: '#21A837', secondary: '#E9EBE5', belly: '#E8FFEA', ear: '#E9EBE5', iris: '#21A837', eyeShadow: '#373737', leaf: '#E9EBE5', leafGlow: '#E8FFEA', pads: '#E8FFEA' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Royal Dusk Puffle is the dusk-touched twin of the Royal Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Royal Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_imperial_dusk', element: 'sp_imperial_dusk', name: 'Imperial Dusk Puffle', short: 'Imperial Dusk', icon: '🏛️',
    tier: 'imperial', rarity: 'imperial', rarityLabel: 'Imperial', stars: 9,
    puffleElement: 'Earth', habitatLabel: 'Imperial Dusk Hollow', habitats: ['savanna', 'mycelium'],
    likes: 'Moon Pie', price: 36506, titan: 'Imperial Archon Dusk',
    style: { primary: '#1B4199', secondary: '#7829F0', belly: '#C38AFD', ear: '#7829F0', iris: '#1B4199', eyeShadow: '#383838', leaf: '#7829F0', leafGlow: '#C38AFD', pads: '#C38AFD' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Imperial Dusk Puffle is the dusk-touched twin of the Imperial Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Imperial Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_sovereign_dusk', element: 'sp_sovereign_dusk', name: 'Sovereign Dusk Puffle', short: 'Sovereign Dusk', icon: '⚜️',
    tier: 'sovereign', rarity: 'sovereign', rarityLabel: 'Sovereign', stars: 9,
    puffleElement: 'Electric', habitatLabel: 'Sovereign Dusk Hollow', habitats: ['neon', 'cybergrid'],
    likes: 'Moon Berry', price: 38808, titan: 'Sovereign Eternal Dusk',
    style: { primary: '#E8EBE5', secondary: '#F2E1FF', belly: '#FFFFFF', ear: '#F2E1FF', iris: '#E8EBE5', eyeShadow: '#393939', leaf: '#F2E1FF', leafGlow: '#FFFFFF', pads: '#FFFFFF' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Sovereign Dusk Puffle is the dusk-touched twin of the Sovereign Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Sovereign Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_infinite_dusk', element: 'sp_infinite_dusk', name: 'Infinite Dusk Puffle', short: 'Infinite Dusk', icon: '♾️',
    tier: 'infinite', rarity: 'infinite', rarityLabel: 'Infinite', stars: 9,
    puffleElement: 'Ice', habitatLabel: 'Infinite Dusk Hollow', habitats: ['aurora', 'crystal'],
    likes: 'Star Pop', price: 41109, titan: 'Infinite Regent Dusk',
    style: { primary: '#EEEE22', secondary: '#53AF1E', belly: '#EFFEDB', ear: '#53AF1E', iris: '#EEEE22', eyeShadow: '#3A3A3A', leaf: '#53AF1E', leafGlow: '#EFFEDB', pads: '#EFFEDB' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Infinite Dusk Puffle is the dusk-touched twin of the Infinite Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Infinite Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_astral_dusk', element: 'sp_astral_dusk', name: 'Astral Dusk Puffle', short: 'Astral Dusk', icon: '✨',
    tier: 'astral', rarity: 'astral', rarityLabel: 'Astral', stars: 9,
    puffleElement: 'Spirit', habitatLabel: 'Astral Dusk Hollow', habitats: ['dream', 'shadowveil'],
    likes: 'Cloud Sorbet', price: 43410, titan: 'Astral Primarch Dusk',
    style: { primary: '#E9F0E2', secondary: '#30A331', belly: '#E9FFE0', ear: '#30A331', iris: '#E9F0E2', eyeShadow: '#3B3B3B', leaf: '#30A331', leafGlow: '#E9FFE0', pads: '#E9FFE0' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Astral Dusk Puffle is the dusk-touched twin of the Astral Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Astral Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_nebular_dusk', element: 'sp_nebular_dusk', name: 'Nebular Dusk Puffle', short: 'Nebular Dusk', icon: '🌌',
    tier: 'nebular', rarity: 'nebular', rarityLabel: 'Nebular', stars: 9,
    puffleElement: 'Nature', habitatLabel: 'Nebular Dusk Hollow', habitats: ['grove', 'bloomroot'],
    likes: 'Sun Nectar', price: 45712, titan: 'Nebular Ascendant Dusk',
    style: { primary: '#28D973', secondary: '#46EFDF', belly: '#D0FEF7', ear: '#46EFDF', iris: '#28D973', eyeShadow: '#3C3C3C', leaf: '#46EFDF', leafGlow: '#D0FEF7', pads: '#D0FEF7' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Nebular Dusk Puffle is the dusk-touched twin of the Nebular Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Nebular Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_galactic_dusk', element: 'sp_galactic_dusk', name: 'Galactic Dusk Puffle', short: 'Galactic Dusk', icon: '🌠',
    tier: 'galactic', rarity: 'galactic', rarityLabel: 'Galactic', stars: 9,
    puffleElement: 'Water', habitatLabel: 'Galactic Dusk Hollow', habitats: ['tide', 'crystal'],
    likes: 'Toasted Mallow', price: 48013, titan: 'Galactic Absolute Dusk',
    style: { primary: '#1B4B24', secondary: '#3AED91', belly: '#B5FDCC', ear: '#3AED91', iris: '#1B4B24', eyeShadow: '#3D3D3D', leaf: '#3AED91', leafGlow: '#B5FDCC', pads: '#B5FDCC' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Galactic Dusk Puffle is the dusk-touched twin of the Galactic Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Galactic Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_universal_dusk', element: 'sp_universal_dusk', name: 'Universal Dusk Puffle', short: 'Universal Dusk', icon: '🪐',
    tier: 'universal', rarity: 'universal', rarityLabel: 'Universal', stars: 9,
    puffleElement: 'Fire', habitatLabel: 'Universal Dusk Hollow', habitats: ['ember', 'savanna'],
    likes: 'Leafy Greens', price: 50314, titan: 'Universal Origin Dusk',
    style: { primary: '#FFFFFF', secondary: '#5DF63B', belly: '#E3FEDB', ear: '#5DF63B', iris: '#FFFFFF', eyeShadow: '#3E3E3E', leaf: '#5DF63B', leafGlow: '#E3FEDB', pads: '#E3FEDB' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Universal Dusk Puffle is the dusk-touched twin of the Universal Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Universal Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_multiversal_dusk', element: 'sp_multiversal_dusk', name: 'Multiversal Dusk Puffle', short: 'Multiversal Dusk', icon: '🌈',
    tier: 'multiversal', rarity: 'multiversal', rarityLabel: 'Multiversal', stars: 9,
    puffleElement: 'Light', habitatLabel: 'Multiversal Dusk Hollow', habitats: ['aurora', 'skyisles'],
    likes: 'Honeycomb Cake', price: 52616, titan: 'Multiversal Warden Dusk',
    style: { primary: '#0038FF', secondary: '#3AEDAF', belly: '#99EE22', ear: '#3AEDAF', iris: '#0038FF', eyeShadow: '#3F3F3F', leaf: '#3AEDAF', leafGlow: '#99EE22', pads: '#99EE22' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Multiversal Dusk Puffle is the dusk-touched twin of the Multiversal Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Multiversal Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_dimensional_dusk', element: 'sp_dimensional_dusk', name: 'Dimensional Dusk Puffle', short: 'Dimensional Dusk', icon: '🌀',
    tier: 'dimensional', rarity: 'dimensional', rarityLabel: 'Dimensional', stars: 10,
    puffleElement: 'Wind', habitatLabel: 'Dimensional Dusk Hollow', habitats: ['skyisles', 'starlit'],
    likes: 'Cloud Feast', price: 54917, titan: 'Dimensional Sovereign Dusk',
    style: { primary: '#3AEDBE', secondary: '#0B0F0C', belly: '#1B4B30', ear: '#0B0F0C', iris: '#3AEDBE', eyeShadow: '#404040', leaf: '#0B0F0C', leafGlow: '#1B4B30', pads: '#1B4B30' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Dimensional Dusk Puffle is the dusk-touched twin of the Dimensional Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Dimensional Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_paradox_dusk', element: 'sp_paradox_dusk', name: 'Paradox Dusk Puffle', short: 'Paradox Dusk', icon: '⚖️',
    tier: 'paradox', rarity: 'paradox', rarityLabel: 'Paradox', stars: 10,
    puffleElement: 'Crystal', habitatLabel: 'Paradox Dusk Hollow', habitats: ['crystal', 'prismcaverns'],
    likes: 'Moon Pie', price: 57218, titan: 'Paradox Archon Dusk',
    style: { primary: '#9144EF', secondary: '#25EB40', belly: '#A5FCBD', ear: '#25EB40', iris: '#9144EF', eyeShadow: '#414141', leaf: '#25EB40', leafGlow: '#A5FCBD', pads: '#A5FCBD' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Paradox Dusk Puffle is the dusk-touched twin of the Paradox Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Paradox Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_singularity_dusk', element: 'sp_singularity_dusk', name: 'Singularity Dusk Puffle', short: 'Singularity Dusk', icon: '🕳️',
    tier: 'singularity', rarity: 'singularity', rarityLabel: 'Singularity', stars: 10,
    puffleElement: 'Shadow', habitatLabel: 'Singularity Dusk Hollow', habitats: ['shadowveil', 'night'],
    likes: 'Moon Berry', price: 59520, titan: 'Singularity Eternal Dusk',
    style: { primary: '#050505', secondary: '#28D9CB', belly: '#1D958C', ear: '#28D9CB', iris: '#050505', eyeShadow: '#424242', leaf: '#28D9CB', leafGlow: '#1D958C', pads: '#1D958C' },
    personality: ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'],
    lore: 'The Singularity Dusk Puffle is the dusk-touched twin of the Singularity Puffle. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.',
    stats: { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 },
    gene: { name: 'Singularity Dusk Puffle Dusk Sigil', icon: '🌙', desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.', effect: { xp: 1.06, nightCoins: 6, decay: 0.94 } },
    traits: [
      { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
      { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
      { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
      { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_rainbow_sovereign', element: 'sp_rainbow_sovereign', name: 'Rainbow Sovereign', short: 'Rainbow Sovereign', icon: '🌈',
    tier: 'secret', rarity: 'secret', rarityLabel: 'Secret', stars: 7,
    puffleElement: 'Rainbow', habitatLabel: 'Secret Sanctum', habitats: ['dream', 'night'],
    likes: 'Moon Berry', price: 375, titan: 'Rainbow Sovereign Titan',
    style: { primary: '#FFD1F0', secondary: '#8CFFF2', belly: '#FFF7FF', ear: '#FFE0FF', iris: '#8CFFF2', eyeShadow: '#6B4A8C', leaf: '#B18CFF', leafGlow: '#FFD1F0', pads: '#FFE0FF' },
    personality: ['🌈 Secret', '🌌 Cosmic', '👑 Sovereign', '✨ Patient'],
    lore: 'The Rainbow Sovereign rules the band of light that appears after rain. Its coat runs through every colour in order and never settles, and the hollows it walks through stay a little brighter for a week.',
    stats: { fluffiness: 100, cuddliness: 96, magic: 100, joy: 96, luck: 99 },
    gene: { name: 'Rainbow Sovereign Sigil', icon: '🌈', desc: 'a crown of living colour: XP, coins and bond all pay a little more.', effect: { xp: 1.16, gameCoins: 12, bond: 1.08 } },
    traits: [
      { name: 'Secret Step', icon: '✨', level: 1, bond: 0 },
      { name: 'Rainbow Sovereign Charm', icon: '🌈', level: 5, bond: 10 },
      { name: 'Hollow Sight', icon: '👻', level: 12, bond: 30 },
      { name: 'Secret Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Rainbow Sovereign Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Rainbow Sovereign Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_cosmic_fairy_queen', element: 'sp_cosmic_fairy_queen', name: 'Cosmic Fairy Queen', short: 'Cosmic Fairy Queen', icon: '🧚',
    tier: 'secret', rarity: 'secret', rarityLabel: 'Secret', stars: 7,
    puffleElement: 'Cosmic', habitatLabel: 'Secret Sanctum', habitats: ['dream', 'night'],
    likes: 'Moon Berry', price: 375, titan: 'Cosmic Fairy Queen Titan',
    style: { primary: '#E8D6FF', secondary: '#C9B8F0', belly: '#FFF0FF', ear: '#DCC8FF', iris: '#D8A8FF', eyeShadow: '#4C2A8C', leaf: '#B8A0E8', leafGlow: '#FFD8FF', pads: '#E8D0FF' },
    personality: ['🧚 Secret', '🌌 Cosmic', '👑 Sovereign', '✨ Patient'],
    lore: 'The Cosmic Fairy Queen keeps a map of every constellation in her wings. She counts stars the way other sprites count naps, and she will trade a wish for a well-kept nest.',
    stats: { fluffiness: 100, cuddliness: 96, magic: 100, joy: 96, luck: 99 },
    gene: { name: 'Cosmic Fairy Queen Sigil', icon: '🧚', desc: 'wings cut from star charts: XP, coins and bond all pay a little more.', effect: { xp: 1.16, gameCoins: 12, bond: 1.08 } },
    traits: [
      { name: 'Secret Step', icon: '✨', level: 1, bond: 0 },
      { name: 'Cosmic Fairy Queen Charm', icon: '🧚', level: 5, bond: 10 },
      { name: 'Hollow Sight', icon: '👻', level: 12, bond: 30 },
      { name: 'Secret Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Cosmic Fairy Queen Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Cosmic Fairy Queen Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_ancient_hollow_spirit', element: 'sp_ancient_hollow_spirit', name: 'Ancient Hollow Spirit', short: 'Ancient Hollow', icon: '👻',
    tier: 'secret', rarity: 'secret', rarityLabel: 'Secret', stars: 7,
    puffleElement: 'Spirit', habitatLabel: 'Secret Sanctum', habitats: ['dream', 'night'],
    likes: 'Moon Berry', price: 375, titan: 'Ancient Hollow Spirit Titan',
    style: { primary: '#CFC8FF', secondary: '#9C8CFF', belly: '#F0EEFF', ear: '#DCD4FF', iris: '#B8A8FF', eyeShadow: '#3A2A6E', leaf: '#9C8CFF', leafGlow: '#E0D8FF', pads: '#CFC0FF' },
    personality: ['👻 Secret', '🌌 Cosmic', '👑 Sovereign', '✨ Patient'],
    lore: 'The Ancient Hollow Spirit remembers the hollow before it had a name. It drifts through the oldest rooms, leaves cold blue prints, and only appears to keepers who have already lost one sprite and kept going.',
    stats: { fluffiness: 100, cuddliness: 96, magic: 100, joy: 96, luck: 99 },
    gene: { name: 'Ancient Hollow Spirit Sigil', icon: '👻', desc: 'older than the Hollow itself: XP, coins and bond all pay a little more.', effect: { xp: 1.16, gameCoins: 12, bond: 1.08 } },
    traits: [
      { name: 'Secret Step', icon: '✨', level: 1, bond: 0 },
      { name: 'Ancient Hollow Spirit Charm', icon: '👻', level: 5, bond: 10 },
      { name: 'Hollow Sight', icon: '👻', level: 12, bond: 30 },
      { name: 'Secret Heart', icon: '💗', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Ancient Hollow Spirit Crown', icon: '👑', level: 30, bond: 0 },
      { name: 'Ancient Hollow Spirit Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  /* ---- One Kingdom · Lanternmere: a close puffle house of three breeds that
     share the muffle clan’s hearth light, so the three lineages meet in one
     kingdom instead of three separate rosters. ---- */
  {
    key: 'sp_lanternmoth', element: 'sp_lanternmoth', name: 'Lanternmoth Puffle', short: 'Lanternmoth', icon: '🏮',
    tier: 'uncommon', rarity: 'uncommon', rarityLabel: 'Uncommon', stars: 2,
    puffleElement: 'Lantern', habitatLabel: 'Lanternmere', habitats: ['grove', 'night'],
    likes: 'Sun Nectar', price: 95, titan: 'Lanternmere Warden',
    style: { primary: '#F7C978', secondary: '#FFEBC2', belly: '#FFF9EC', ear: '#FFDCA0', iris: '#E9A93C', eyeShadow: '#5A3A0C', leaf: '#FFC761', leafGlow: '#FFF0C8', pads: '#D9942E' },
    personality: ['🏮 Warm', '🌙 Night-hearted', '🫖 Hospitable', '✨ Steady'],
    lore: 'Lanternmoth Puffles sleep in the candle room at Lanternmere and wake when the wicks are trimmed. Each carries a single glow in its fluff and will not say whether it was borrowed from the hearth or grown there.',
    stats: { fluffiness: 86, cuddliness: 84, magic: 70, joy: 82, luck: 64 },
    gene: { name: 'Lamplight', icon: '🏮', desc: 'Night games pay 4 coins and joy fades 8% slower.', effect: { nightCoins: 4, joyMod: 0.92 } },
    traits: [
      { name: 'Wick Sniff', icon: '🕯️', level: 1, bond: 0 },
      { name: 'Lantern Glow', icon: '🏮', level: 5, bond: 10 },
      { name: 'Night Wing', icon: '🌙', level: 12, bond: 30 },
      { name: 'Hearth Warmth', icon: '🔥', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Mothlight', icon: '✨', level: 30, bond: 0 },
      { name: 'Lanternmere Crown', icon: '👑', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_wicktuft', element: 'sp_wicktuft', name: 'Wicktuft Puffle', short: 'Wicktuft', icon: '🕯️',
    tier: 'rare', rarity: 'rare', rarityLabel: 'Rare', stars: 3,
    puffleElement: 'Wick', habitatLabel: 'Wick Hollow', habitats: ['night', 'ember'],
    likes: 'Warm Soup', price: 110, titan: 'Wickflame Keeper',
    style: { primary: '#FFB25C', secondary: '#FFE0B0', belly: '#FFF7EA', ear: '#FFC98A', iris: '#F07A2A', eyeShadow: '#5C2708', leaf: '#FFA94D', leafGlow: '#FFE8C4', pads: '#D9741E' },
    personality: ['🕯️ Watchful', '🔥 Fierce', '🌙 Nocturnal', '🤝 Loyal'],
    lore: 'The Wicktuft keeps the second flame of Lanternmere, the one the clan lights when the first is already burning. It trims wicks with its teeth, guards the spare oil, and considers a burnt-out candle a personal insult.',
    stats: { fluffiness: 82, cuddliness: 88, magic: 76, joy: 74, luck: 70 },
    gene: { name: 'Wickwarm', icon: '🕯️', desc: 'Hunger fades 9% slower and every pet bonds 12% faster.', effect: { hungerMod: 0.91, petBond: 1.12 } },
    traits: [
      { name: 'Flame Trim', icon: '✂️', level: 1, bond: 0 },
      { name: 'Oil Guard', icon: '🫙', level: 5, bond: 10 },
      { name: 'Second Flame', icon: '🔥', level: 12, bond: 30 },
      { name: 'Night Watch', icon: '🌙', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Wick Step', icon: '🕯️', level: 30, bond: 0 },
      { name: 'Ember Wick Ascension', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
  {
    key: 'sp_emberwick', element: 'sp_emberwick', name: 'Emberwick Puffle', short: 'Emberwick', icon: '🔥',
    tier: 'epic', rarity: 'epic', rarityLabel: 'Epic', stars: 4,
    puffleElement: 'Hearth', habitatLabel: 'Hearthstone Rise', habitats: ['ember', 'crystal'],
    likes: 'Honeycomb Cake', price: 140, titan: 'Hearthflame Sovereign',
    style: { primary: '#E8703C', secondary: '#FFC98A', belly: '#FFF1DC', ear: '#F58A4C', iris: '#FFD166', eyeShadow: '#4A1A06', leaf: '#F58A3C', leafGlow: '#FFDFAE', pads: '#C2581E' },
    personality: ['🔥 Radiant', '👑 Proud', '🏮 Ceremonial', '🫖 Gracious'],
    lore: 'Emberwick Puffles are the hearth itself walking. They carry a coal in the curl of their tail and will not set it down indoors, which is why every Lanternmere door is wider than it needs to be.',
    stats: { fluffiness: 90, cuddliness: 80, magic: 88, joy: 72, luck: 66 },
    gene: { name: 'Hearthglow', icon: '🔥', desc: 'XP gains 8% and night games pay 5 coins.', effect: { xpMod: 1.08, nightCoins: 5 } },
    traits: [
      { name: 'Coal Curl', icon: '🪨', level: 1, bond: 0 },
      { name: 'Doorway Warmth', icon: '🚪', level: 5, bond: 10 },
      { name: 'Hearth Song', icon: '🎶', level: 12, bond: 30 },
      { name: 'Ember Crown', icon: '👑', level: 20, bond: 60 },
    ],
    locked: [
      { name: 'Hearthstone', icon: '🔥', level: 30, bond: 0 },
      { name: 'Hearthflame Sovereign', icon: '🌟', level: 45, bond: 90 },
    ],
    favoriteToy: 'Plush Star',
  },
];

/* A dusk twin is derived from its base row, never typed out beside it. The
   base owns the band, price, stars, favourite dish and Titan line, so a twin
   can only differ where a twin should: its palette, its stats and its wording.

   The hand-copied twins all shared one stat line and one sigil name built from
   the species instead of the base — the sigil read "Foxglove Dusk Puffle Dusk
   Sigil". The derived name is built once, from the base. */
const DUSK_TRAITS = [
  { name: 'Dusk Step', icon: '🌙', level: 1, bond: 0 },
  { name: 'Twilight Fur', icon: '✨', level: 5, bond: 10 },
  { name: 'Night Cache', icon: '🌌', level: 12, bond: 30 },
  { name: 'Dusk Heart', icon: '💗', level: 20, bond: 60 },
];
const DUSK_LOCKED = [
  { name: 'Dusk Crown', icon: '👑', level: 30, bond: 0 },
  { name: 'Dusk Ascension', icon: '🌟', level: 45, bond: 90 },
];
const DUSK_PERSONALITY = ['🌙 Dusk-born', '✨ Patient', '🕯️ Quiet', '🫶 Loyal'];
const DUSK_STATS = { fluffiness: 96, cuddliness: 92, magic: 94, joy: 90, luck: 95 };
const DUSK_GENE = {
  icon: '🌙',
  desc: 'Dusk care pays a little more: XP and night coins rise and needs fade slower.',
  effect: { xp: 1.06, nightCoins: 6, decay: 0.94 },
};

function duskTwin(base, overrides = {}) {
  const short = base.short || base.name;
  return {
    ...base,
    key: `${base.key}_dusk`,
    element: `${base.element}_dusk`,
    name: `${short} Dusk Puffle`,
    short: `${short} Dusk`,
    habitatLabel: `${short} Dusk Hollow`,
    titan: `${base.titan} Dusk`,
    personality: DUSK_PERSONALITY.slice(),
    lore: `The ${short} Dusk Puffle is the dusk-touched twin of the ${base.name}. It keeps the same band, the same Titan line and the same favourite dish, and it does its best caring after the hollow turns blue.`,
    stats: { ...DUSK_STATS },
    gene: { name: `${short} Dusk Sigil`, ...DUSK_GENE },
    traits: DUSK_TRAITS.map((trait) => ({ ...trait })),
    locked: DUSK_LOCKED.map((trait) => ({ ...trait })),
    ...overrides,
  };
}

/* Only the twin's palette differs per breed; everything a twin must share with
   its base is read off the base row above. */
const COVENANT_DUSK_STYLES = {
  sp_foxglove: { primary: '#63E635', secondary: '#B7F99D', belly: '#EDFFE4', ear: '#22C59A', iris: '#208A14', eyeShadow: '#0F420A', leaf: '#22C59A', leafGlow: '#D4FFC4', pads: '#D5F7C8' },
  sp_tideglass: { primary: '#401DD8', secondary: '#2277EE', belly: '#F2F8FF', ear: '#0E3A90', iris: '#0E52C6', eyeShadow: '#08124A', leaf: '#2277EE', leafGlow: '#D6E9FF', pads: '#CFD7F7' },
  sp_ivoryplume: { primary: '#C4F86C', secondary: '#D2D1DB', belly: '#FCFFF6', ear: '#F6FFE1', iris: '#9AC927', eyeShadow: '#536B1E', leaf: '#F6FFE1', leafGlow: '#FFFFFF', pads: '#ECF1E1' },
  sp_runeglow: { primary: '#9D38CA', secondary: '#BF81F8', belly: '#FBEEFF', ear: '#D928D8', iris: '#CA6BEA', eyeShadow: '#4B1C5C', leaf: '#BF81F8', leafGlow: '#F8E2FF', pads: '#F6D6FE' },
  sp_roseguard: { primary: '#EC6A48', secondary: '#F48972', belly: '#FFF9F7', ear: '#DB5527', iris: '#C24C18', eyeShadow: '#5C230A', leaf: '#F48972', leafGlow: '#FFEBE4', pads: '#FFEFE9' },
  sp_mistveil: { primary: '#144AB8', secondary: '#5E92EA', belly: '#F0F4FF', ear: '#0F2D76', iris: '#0E2F8C', eyeShadow: '#041030', leaf: '#5E92EA', leafGlow: '#DDE8FF', pads: '#D2CBE1' },
  sp_thornwild: { primary: '#165265', secondary: '#4ABCDE', belly: '#E9FFF3', ear: '#156680', iris: '#2A7D6D', eyeShadow: '#0A282A', leaf: '#4ABCDE', leafGlow: '#D0FFEA', pads: '#CEF2E2' },
  sp_solarcrest: { primary: '#4EFA15', secondary: '#AFFB3C', belly: '#F5FFF2', ear: '#8DFF66', iris: '#61E000', eyeShadow: '#366B00', leaf: '#AFFB3C', leafGlow: '#D3FFC4', pads: '#E3FFD1' },
  sp_moonlace: { primary: '#EAE2F0', secondary: '#FDB5EC', belly: '#FFFBFF', ear: '#721E8A', iris: '#C46BB0', eyeShadow: '#451B44', leaf: '#FDB5EC', leafGlow: '#FFECFA', pads: '#F5E4F2' },
  sp_nebulashade: { primary: '#812E74', secondary: '#F163E3', belly: '#FFF2FB', ear: '#B8A5FC', iris: '#FE7CFF', eyeShadow: '#3F1237', leaf: '#F163E3', leafGlow: '#FCDDFF', pads: '#F6D9F7' },
  sp_aurorawing: { primary: '#FBF8FC', secondary: '#CCCDFB', belly: '#FFFFFF', ear: '#C7FEC7', iris: '#8F98D8', eyeShadow: '#2F305A', leaf: '#CCCDFB', leafGlow: '#F6F6FF', pads: '#EDEEF7' },
  sp_novadrift: { primary: '#2A0F2A', secondary: '#ED3A78', belly: '#FFF2F7', ear: '#F98C79', iris: '#FF7BB6', eyeShadow: '#2E0A1C', leaf: '#ED3A78', leafGlow: '#FFD9E3', pads: '#F2D3E0' },
  sp_quantumbend: { primary: '#F99779', secondary: '#F75569', belly: '#FFF7F5', ear: '#FFFFFF', iris: '#F04F54', eyeShadow: '#45080D', leaf: '#F75569', leafGlow: '#FFDDDD', pads: '#F5DDE1' },
  sp_hollowborn: { primary: '#FFF200', secondary: '#050505', belly: '#00FF4B', ear: '#BA67F9', iris: '#F7555B', eyeShadow: '#050505', leaf: '#7300FF', leafGlow: '#FFFBE9', pads: '#FFD8DD' },
};

/* Curated rosters have exact lineups and gates (Treasure Hunters' 17, Steal a
   Sprite's 9, the six classic colours, and the three Lanternmere natives). A
   generated dusk twin would silently change those counts, so their bases keep
   the one hand-written row the roster names and are not expanded here. */
const DUSK_TWIN_SKIP = new Set([
  'sp_barryofish', 'sp_bell', 'sp_burnie', 'sp_chester', 'sp_chicko',
  'sp_cp_black', 'sp_cp_blue', 'sp_cp_green', 'sp_cp_pink', 'sp_cp_purple', 'sp_cp_red',
  'sp_emberwick', 'sp_exmarks', 'sp_halfpeeld', 'sp_jelly', 'sp_kelper', 'sp_kitsu',
  'sp_lanternmoth', 'sp_lilflacko', 'sp_lilsquibbly', 'sp_llamito', 'sp_plundarrgh',
  'sp_puggie', 'sp_repete', 'sp_sweetdreams', 'sp_toily', 'sp_token',
  'sp_transpondersnail', 'sp_wayfinder', 'sp_wicktuft',
  /* The three marshmallow-family waves keep their five/five/four lineups; a
     dusk twin here would change the wave roster's rendered rows. */
  'sp_honeymallow', 'sp_toastmallow', 'sp_honeycombfluff', 'sp_amberfluff', 'sp_cloverhoney',
  'sp_squishmallow', 'sp_bouncemallow', 'sp_pillowmallow', 'sp_jellymallow', 'sp_wobblemallow',
  'sp_honeyicecube', 'sp_frozenhoney', 'sp_ambergleam', 'sp_glaciercomb',
]);

/* Dusk twins are generated from their base, never hand-copied: names, Titan
   line, gene and lore all follow the base, while the palette is a deterministic
   dusk treatment of the base colours. The treatment is per-row so two twins can
   never share a look; a collision with an older hand-written palette retries
   with a slightly different mix. */
const DUSK_STYLE_TARGETS = {
  primary: '#2A2148', secondary: '#6B5A9C', belly: '#D9D2EC', ear: '#1B1530',
  iris: '#A8D8FF', eyeShadow: '#0B0814', leaf: '#3A2F60', leafGlow: '#BFB3DD',
  pads: '#3A2D55',
};

function duskMix(hex, target, amount) {
  const parse = (value) => {
    const text = String(value || '').replace('#', '');
    const full = text.length === 3 ? text.split('').map((char) => char + char).join('') : text;
    return /^[0-9a-f]{6}$/i.test(full) ? parseInt(full, 16) : 0;
  };
  const from = parse(hex);
  const to = parse(target);
  const channel = (shift) => {
    const a = (from >> shift) & 255;
    const b = (to >> shift) & 255;
    return Math.round(a + (b - a) * amount).toString(16).padStart(2, '0');
  };
  return `#${channel(16)}${channel(8)}${channel(0)}`.toUpperCase();
}

function duskPalette(style, salt = 0) {
  const amount = 0.30 + (salt % 5) * 0.015;
  const out = { ...style };
  Object.keys(DUSK_STYLE_TARGETS).forEach((key, index) => {
    out[key] = duskMix(style[key], DUSK_STYLE_TARGETS[key], amount + (index % 3) * 0.01);
  });
  return out;
}

const DUSK_TWIN_SKIP_KEYS = DUSK_TWIN_SKIP;
const DUSK_TWIN_BASES = SPRITE_PUFFLE_FAMILY
  .filter((row) => row && row.key && !String(row.key).endsWith('_dusk') && !DUSK_TWIN_SKIP_KEYS.has(row.key))
  .filter((row) => !SPRITE_PUFFLE_FAMILY.some((other) => other.key === `${row.key}_dusk`));
const DUSK_USED_NAMES = new Set(SPRITE_PUFFLE_FAMILY.map((row) => row.name));
const DUSK_USED_STYLES = new Set(SPRITE_PUFFLE_FAMILY.map((row) => JSON.stringify(row.style)));

DUSK_TWIN_BASES.forEach((base, index) => {
  let short = base.short;
  let name = `${short} Dusk Puffle`;
  if (DUSK_USED_NAMES.has(name)) {
    short = String(base.name || base.short).replace(/\s+Puffle$/, '');
    name = `${short} Dusk Puffle`;
  }
  DUSK_USED_NAMES.add(name);
  let style = COVENANT_DUSK_STYLES[base.key] || null;
  if (!style) {
    for (let salt = 0; salt < 12 && !style; salt += 1) {
      const candidate = duskPalette(base.style, index + salt);
      if (!DUSK_USED_STYLES.has(JSON.stringify(candidate))) style = candidate;
    }
    style = style || duskPalette(base.style, index + 31);
  }
  DUSK_USED_STYLES.add(JSON.stringify(style));
  const twin = duskTwin(base, { name, short: `${short} Dusk`, style });
  const at = SPRITE_PUFFLE_FAMILY.findIndex((row) => row.key === base.key);
  if (at >= 0) SPRITE_PUFFLE_FAMILY.splice(at + 1, 0, twin);
});

/* The older dusk rows were named the same way: the sigil appended "Dusk Sigil"
   to a species that already ended in "Dusk Puffle". Name it after the base
   once, so every dusk row reads the same way. */
SPRITE_PUFFLE_FAMILY.forEach((row) => {
  const name = row && row.gene && row.gene.name;
  if (typeof name !== 'string' || !name.endsWith(' Dusk Puffle Dusk Sigil')) return;
  row.gene.name = name.replace(/ Dusk Puffle Dusk Sigil$/, ' Dusk Sigil');
});

/* A rarity with a single base family is a thin tier: its one egg and one dusk
   variant leave a player no choice at that rung. Two generated siblings turn
   every thin tier into a three-egg band. They are inserted after the existing
   dusk twin, so the twin stays adjacent to its base; they deliberately do not
   get twins of their own. */
const SIBLING_BANDS = {
  dawn: {
    label: 'Dawn', icon: '🌅',
    targets: { primary: '#FFB45C', secondary: '#FFD9A0', belly: '#FFF9ED', ear: '#FFC77A', iris: '#FFE08A', eyeShadow: '#3A2108', leaf: '#FF9F6E', leafGlow: '#FFE8C5', pads: '#FFD0B8' },
    traits: ['First Light', 'Sunrise Step', 'Warm Nap', 'Daybreak Heart'],
    locked: ['Golden Hour', 'Morning Crown'],
  },
  gloam: {
    label: 'Gloam', icon: '🌆',
    targets: { primary: '#3D4E8C', secondary: '#8A7CC4', belly: '#DCD9F2', ear: '#27335C', iris: '#A8C8FF', eyeShadow: '#0A0E24', leaf: '#4A3F78', leafGlow: '#C8C2E8', pads: '#34406B' },
    traits: ['Last Light', 'Twilight Step', 'Evening Nap', 'Gloaming Heart'],
    locked: ['Blue Hour', 'Evening Crown'],
  },
  starlit: {
    label: 'Starlit', icon: '✨',
    targets: { primary: '#5B4BA8', secondary: '#C9C2FF', belly: '#F6F2FF', ear: '#3D307A', iris: '#C6B4FF', eyeShadow: '#171033', leaf: '#7C6BD0', leafGlow: '#E4DEFF', pads: '#CBBBF0' },
    traits: ['Starlit Gaze', 'Comet Step', 'Nest Nap', 'Nightheart'],
    locked: ['Starfall', 'Crown of Stars'],
  },
};

function siblingPalette(style, targets, salt = 0) {
  const out = { ...style };
  const amount = 0.28 + (salt % 5) * 0.015;
  Object.keys(targets).forEach((key, index) => {
    out[key] = duskMix(style[key], targets[key], amount + (index % 3) * 0.01);
  });
  return out;
}

const SIBLING_BASE_COUNTS = SPRITE_PUFFLE_FAMILY.reduce((counts, row) => {
  if (!row || !row.key || String(row.key).endsWith('_dusk')) return counts;
  counts[row.rarity] = (counts[row.rarity] || 0) + 1;
  return counts;
}, {});
const THIN_TIER_BASES = SPRITE_PUFFLE_FAMILY.filter((row) => row && row.key
  && !String(row.key).endsWith('_dusk') && SIBLING_BASE_COUNTS[row.rarity] === 1);
const SIBLING_USED_NAMES = new Set(SPRITE_PUFFLE_FAMILY.map((row) => row.name));
const SIBLING_USED_TITANS = new Set(SPRITE_PUFFLE_FAMILY.map((row) => row.titan));
const SIBLING_USED_GENES = new Set(SPRITE_PUFFLE_FAMILY.map((row) => row.gene && row.gene.name).filter(Boolean));

function siblingBreedRow(base, suffix, index) {
  const band = SIBLING_BANDS[suffix];
  let short = base.short;
  let name = `${short} ${band.label} Puffle`;
  if (SIBLING_USED_NAMES.has(name)) {
    short = String(base.name || base.short).replace(/\s+Puffle$/, '');
    name = `${short} ${band.label} Puffle`;
  }
  SIBLING_USED_NAMES.add(name);
  let titan = `${base.titan} ${band.label}`;
  if (SIBLING_USED_TITANS.has(titan)) titan = `${base.titan} ${band.label} ${short}`;
  SIBLING_USED_TITANS.add(titan);
  let geneName = `${short} ${band.label} Sigil`;
  if (SIBLING_USED_GENES.has(geneName)) geneName = `${short} ${band.label} ${suffix} Sigil`;
  SIBLING_USED_GENES.add(geneName);
  let style = null;
  for (let salt = 0; salt < 12 && !style; salt += 1) {
    const candidate = siblingPalette(base.style, band.targets, index * 7 + salt);
    if (!DUSK_USED_STYLES.has(JSON.stringify(candidate))) style = candidate;
  }
  style = style || siblingPalette(base.style, band.targets, index * 7 + 31);
  DUSK_USED_STYLES.add(JSON.stringify(style));
  return {
    ...base,
    key: `${base.key}_${suffix}`,
    element: `${base.element}_${suffix}`,
    name,
    short: `${short} ${band.label}`,
    icon: band.icon,
    habitatLabel: `${base.short} ${band.label} Hollow`,
    titan,
    style,
    lore: `The ${short} ${band.label} Puffle is the ${band.label.toLowerCase()}-touched sibling of the ${base.name}. It shares the ${base.rarityLabel} band and the same favourite dish, but its coat carries the ${band.label.toLowerCase()} light and it keeps different hours.`,
    gene: { name: geneName, icon: band.icon, desc: `${band.label} care pays a little more: XP rises and one care need fades slower.`, effect: { xp: 1.05, decay: 0.96 } },
    traits: band.traits.map((trait, level) => ({ name: trait, icon: ['🌅', '👣', '💤', '💗'][level] || '✨', level: [1, 5, 12, 20][level], bond: [0, 10, 30, 60][level] })),
    locked: band.locked.map((trait, level) => ({ name: trait, icon: ['🌇', '👑'][level] || '✨', level: [30, 45][level], bond: [0, 90][level] })),
    eggRarity: base.eggRarity || base.rarity,
  };
}

THIN_TIER_BASES.forEach((base) => {
  const rows = Object.keys(SIBLING_BANDS).map((suffix, index) => siblingBreedRow(base, suffix, index));
  const baseAt = SPRITE_PUFFLE_FAMILY.findIndex((row) => row.key === base.key);
  const duskAt = SPRITE_PUFFLE_FAMILY.findIndex((row) => row.key === `${base.key}_dusk`);
  const at = duskAt === baseAt + 1 ? duskAt + 1 : baseAt + 1;
  if (baseAt >= 0) SPRITE_PUFFLE_FAMILY.splice(at, 0, ...rows);
});

/* The core bands already hold several base families, so the thin pass leaves
   them alone. Every rung still earns one more egg: a Starlit sibling of the
   first non-curated base in each remaining tier. Curated rosters (Treasure
   Hunters, Steal a Sprite, the classic colours and the mallow waves) keep
   their exact lineups, just as they do for the dusk twins. */
const tierBandOfRow = (row) => row.eggRarity || row.rarity;
const STARLIT_INDEX = Object.keys(SIBLING_BANDS).indexOf('starlit');
const starlitTiers = new Set(SPRITE_PUFFLE_FAMILY
  .filter((row) => row && row.key && String(row.key).endsWith('_starlit'))
  .map(tierBandOfRow));
const starlitBases = new Map();
SPRITE_PUFFLE_FAMILY.forEach((row) => {
  if (!row || !row.key || /_(?:dusk|dawn|gloam|starlit)$/.test(row.key)) return;
  const tier = tierBandOfRow(row);
  if (starlitTiers.has(tier) || starlitBases.has(tier) || DUSK_TWIN_SKIP.has(row.key)) return;
  starlitBases.set(tier, row);
});
starlitBases.forEach((base, tier) => {
  const row = siblingBreedRow(base, 'starlit', STARLIT_INDEX);
  const baseAt = SPRITE_PUFFLE_FAMILY.findIndex((entry) => entry.key === base.key);
  const duskAt = SPRITE_PUFFLE_FAMILY.findIndex((entry) => entry.key === `${base.key}_dusk`);
  const at = duskAt === baseAt + 1 ? duskAt + 1 : baseAt + 1;
  if (baseAt < 0) return;
  SPRITE_PUFFLE_FAMILY.splice(at, 0, row);
  starlitTiers.add(tier);
});

SPRITE_PUFFLE_FAMILY.forEach((row) => {
  const style = typeof RARITY_TIER_STYLES !== 'undefined' ? RARITY_TIER_STYLES[row.rarity] : null;
  if (!style) return;
  row.color = style.color;
  row.gradient = style.gradient;
  row.glow = style.glow;
});

/* A family id is the hidden element a saved creature holds, and the frame,
   idle and ability tables key off the canonical element name. A puffle element
   is a flavour word ("Godlight", "Updraft", "Meme"), so the mapping from that
   word to its canonical element lives here once and is applied to every row:
   a new family cannot hand-copy the wrong alias. */
const PUFFLE_ELEMENT_CANONICAL = {
  'abyssal': 'water', 'admin': 'metal', 'air': 'wind', 'bloomlight': 'nature',
  'bramble': 'earth', 'celestial': 'light', 'clockwork': 'electric', 'comet': 'wind',
  'cometfall': 'wind', 'cosmic': 'crystal', 'creation': 'light', 'crystal': 'crystal',
  'dark': 'shadow', 'dream': 'shadow', 'drowse': 'shadow', 'earth': 'earth', 'echo': 'ice',
  'electric': 'electric', 'ember': 'fire', 'evershine': 'light', 'festival': 'light',
  'fire': 'fire', 'firstword': 'crystal', 'flower': 'nature', 'forgefire': 'fire',
  'frostwave': 'ice', 'gilding': 'light', 'glass': 'crystal', 'glasswork': 'crystal',
  'godlight': 'light', 'gold': 'light', 'grass': 'nature', 'halo': 'light',
  'honey': 'nature', 'ice': 'ice', 'lifeheart': 'nature', 'light': 'light',
  'lightning': 'electric', 'meme': 'crystal', 'metal': 'metal', 'moon': 'shadow',
  'moss': 'nature', 'music': 'electric', 'nature': 'nature', 'nebula': 'shadow',
  'nightfall': 'shadow', 'obsidian': 'shadow', 'omni': 'crystal', 'overdrive': 'crystal',
  'patchwork': 'nature', 'plasma': 'electric', 'prism': 'crystal', 'pulse': 'light',
  'puppetry': 'electric', 'quill': 'metal', 'rainbow': 'crystal', 'rattle': 'wind',
  'retro': 'electric', 'rune': 'earth', 'shadow': 'shadow', 'showcase': 'crystal',
  'signal': 'electric', 'spirit': 'shadow', 'star': 'light', 'storm': 'electric',
  'sun': 'light', 'time': 'crystal', 'titanroot': 'earth', 'updraft': 'wind',
  'void': 'shadow', 'voidcrystal': 'shadow', 'water': 'water', 'wind': 'wind',
  'lantern': 'light', 'wick': 'fire', 'hearth': 'fire',
};
const SPRITE_FAMILY_ELEMENT_ALIASES = {};
SPRITE_PUFFLE_FAMILY.forEach((row) => {
  const key = row.element || row.key;
  const canonical = PUFFLE_ELEMENT_CANONICAL[String(row.puffleElement || '').toLowerCase()];
  if (!key || !canonical) return;
  SPRITE_FAMILY_ELEMENT_ALIASES[key] = canonical;
});
if (typeof ELEMENT_FRAME_ALIASES !== 'undefined') Object.assign(ELEMENT_FRAME_ALIASES, SPRITE_FAMILY_ELEMENT_ALIASES);

/* Honey, smoked honey and marshmallow puffles are their own order, not one
   more trio of coats. Every one of the fourteen declares a battle typing from
   the elemental chart (between them they cover every chart family), its own
   pair of abilities instead of a body type's, and a helper role that pays
   the keeper rather than the puffle. Gene and traits stay on the rows above. */
const HONEY_MARSHMALLOW_ORDER = {
  sp_honeymallow: { typing: ['nature', 'light'], abilities: ['honey_drizzle', 'helper_hive'], helper: 'Hive Keeper' },
  sp_toastmallow: { typing: ['fire', 'shadow'], abilities: ['smoke_veil', 'ember_shade'], helper: 'Campfire Host' },
  sp_honeycombfluff: { typing: ['metal', 'crystal'], abilities: ['helper_pantry', 'dusk_drizzle'], helper: 'Comb Steward' },
  sp_amberfluff: { typing: ['light', 'cosmic'], abilities: ['helper_hive', 'honey_shade'], helper: 'Amber Ledger' },
  sp_cloverhoney: { typing: ['nature', 'music'], abilities: ['honey_drizzle', 'helper_mallow'], helper: 'Mead Keeper' },
  sp_squishmallow: { typing: ['wind', 'spirit'], abilities: ['helper_mallow', 'mallow_shade'], helper: 'Soft Handler' },
  sp_bouncemallow: { typing: ['electric', 'wind'], abilities: ['helper_mallow', 'smoke_puff'], helper: 'Paddock Wrangler' },
  sp_pillowmallow: { typing: ['moon', 'time'], abilities: ['shade_nap', 'helper_pantry'], helper: 'Dream Sitter' },
  sp_jellymallow: { typing: ['water', 'poison'], abilities: ['honey_drizzle', 'mallow_shade'], helper: 'Bay Tender' },
  sp_wobblemallow: { typing: ['rainbow', 'mushroom'], abilities: ['dusk_drizzle', 'helper_hive'], helper: 'Court Herald' },
  sp_honeyicecube: { typing: ['ice', 'water'], abilities: ['smoke_veil', 'helper_pantry'], helper: 'Cold Pantry' },
  sp_frozenhoney: { typing: ['ice', 'dragon'], abilities: ['night_syrup', 'helper_hive'], helper: 'Shelf Warden' },
  sp_ambergleam: { typing: ['crystal', 'cosmic'], abilities: ['honey_shade', 'helper_mallow'], helper: 'Vault Scribe' },
  sp_glaciercomb: { typing: ['dragon', 'earth'], abilities: ['night_syrup', 'ember_shade'], helper: 'Spire Keeper' },
};

SPRITE_PUFFLE_FAMILY.forEach((row) => {
  const order = HONEY_MARSHMALLOW_ORDER[row.key];
  if (!order) return;
  row.typing = order.typing.slice();
  row.abilities = order.abilities.slice();
  row.helper = order.helper;
});

/* The family's signature headpieces. Pinning them keeps every breed readable
   even where the shared name rules would pick a neighbouring motif. */
const SPRITE_PUFFLE_FAMILY_MOTIFS = {
  sp_hedgehog: 'hedgehogquill', sp_griffin: 'griffinplume', sp_dragon: 'dragoncrest', sp_basilisk: 'basiliskfrill',
  sp_unicorn: 'unicornhorn', sp_kitsune: 'kitsunefox', sp_phoenix: 'phoenixcrest',
  sp_fenrir: 'fenrirwolf', sp_kirin: 'kirinantler', sp_leviathan: 'leviathanfin',
  sp_seraph: 'seraphhalo', sp_voiddragon: 'voiddragoncrest', sp_eclipse: 'eclipsecrown',
  sp_sprite: 'cloud', sp_blossom: 'petal', sp_frost: 'ice', sp_sunbeam: 'sun',
  sp_moonmist: 'moon', sp_forest: 'leaf', sp_bubble: 'drop', sp_storm: 'bolt',
  sp_dream: 'halo', sp_rainbow: 'rainbow', sp_ancient: 'star',
  sp_admin: 'gear', sp_festival: 'lantern', sp_retro: 'pixel',
  sp_meme: 'meme', sp_showcase: 'screen',
  sp_minimiku: 'music', sp_squiplash: 'drop', sp_siroscar: 'crown',
  sp_zee: 'star', sp_liluzi: 'music',
  sp_aries: 'zodiac-aries', sp_taurus: 'zodiac-taurus', sp_gemini: 'zodiac-gemini',
  sp_cancer: 'zodiac-cancer', sp_leo: 'zodiac-leo', sp_virgo: 'zodiac-virgo',
  sp_libra: 'zodiac-libra', sp_scorpio: 'zodiac-scorpio', sp_sagittarius: 'zodiac-sagittarius',
  sp_capricorn: 'zodiac-capricorn', sp_aquarius: 'zodiac-aquarius', sp_pisces: 'zodiac-pisces',
  /* The elemental line reuses headpiece motifs that already draw: ten base
     elements, their hybrids, the mythic hybrids and the creator tier. */
  sp_fire: 'flame', sp_water: 'drop', sp_nature: 'leaf', sp_lightning: 'bolt',
  sp_ice: 'ice', sp_air: 'cloud', sp_earth: 'pebble', sp_light: 'sun',
  sp_shadow: 'moon', sp_crystal: 'crystal', sp_plasma: 'bolt', sp_frostwave: 'ice',
  sp_bloomlight: 'petal', sp_voidcrystal: 'crystal', sp_titanroot: 'leaf',
  sp_abyssal: 'wisp', sp_celestialprism: 'rainbow', sp_lifeheart: 'petal',
  sp_omnitype: 'rainbow',
  sp_lanternmoth: 'lantern', sp_wicktuft: 'flame', sp_emberwick: 'crown',
  sp_signal: 'bolt', sp_overdrive: 'crystal', sp_pulse: 'star',
  sp_mossmallow: 'leaf', sp_honeybell: 'petal', sp_glasswing: 'crystal',
  sp_emberquill: 'flame', sp_sunmane: 'sun', sp_starlace: 'star',
  sp_echofrost: 'ice', sp_prismscale: 'rainbow', sp_cometwisp: 'wisp',
  sp_crownquill: 'crown', sp_runebloom: 'pebble', sp_aureate: 'halo',
  sp_nebulace: 'moon', sp_aeonpuff: 'crystal', sp_cosmocrown: 'rainbow',
  sp_godspark: 'crown',
  sp_naptime: 'moon', sp_rattle: 'music', sp_stuffie: 'petal', sp_puppet: 'star',
  sp_kite: 'cloud', sp_marble: 'crystal', sp_musicbox: 'music', sp_lullaby: 'moon',
  sp_thorncrown: 'leaf', sp_gilded: 'crown', sp_obsidian: 'crystal', sp_cometkin: 'star',
  sp_halokin: 'halo', sp_everstar: 'sun', sp_crownforge: 'flame', sp_firstword: 'star',
  /* Treasure Hunters sprites (Fortnite C7S5). */
  sp_halfpeeld: 'sun',
  sp_repete: 'bolt',
  sp_barryofish: 'drop',
  sp_wayfinder: 'star',
  sp_chester: 'crown',
  sp_exmarks: 'crystal',
  sp_kelper: 'leaf',
  sp_lilsquibbly: 'drop',
  sp_transpondersnail: 'pebble',
  sp_lilflacko: 'flame',
  sp_plundarrgh: 'gear',
  sp_sweetdreams: 'halo',
  sp_puggie: 'pebble', sp_llamito: 'leaf', sp_jelly: 'drop',
  sp_chicko: 'sun', sp_burnie: 'flame', sp_bell: 'crown',
  sp_kitsu: 'wisp', sp_toily: 'drop', sp_token: 'crystal',
  sp_brokensprite: 'pixel',
  sp_brokendefinition: 'gear',
  sp_honeymallow: 'sun',
  sp_toastmallow: 'flame',
  sp_honeycombfluff: 'petal',
  sp_amberfluff: 'wisp',
  sp_cloverhoney: 'leaf',
  sp_squishmallow: 'cloud',
  sp_bouncemallow: 'star',
  sp_pillowmallow: 'moon',
  sp_jellymallow: 'drop',
  sp_wobblemallow: 'rainbow',
  sp_honeyicecube: 'ice',
  sp_frozenhoney: 'crystal',
  sp_ambergleam: 'crown',
  sp_glaciercomb: 'pebble',
  sp_foxglove: 'petal',
  sp_tideglass: 'drop',
  sp_ivoryplume: 'halo',
  sp_runeglow: 'crystal',
  sp_roseguard: 'crown',
  sp_mistveil: 'wisp',
  sp_thornwild: 'leaf',
  sp_solarcrest: 'sun',
  sp_moonlace: 'moon',
  sp_nebulashade: 'star',
  sp_aurorawing: 'halo',
  sp_novadrift: 'rainbow',
  sp_quantumbend: 'crystal',
  sp_hollowborn: 'wisp',
  sp_cp_red: 'flame',
  sp_eternal_flame: 'flame',
  sp_celestial_king: 'sun',
  sp_void_king: 'moon',
  sp_star_king: 'star',
  sp_cosmic_emperor: 'wisp',
  sp_reality_emperor: 'crystal',
  sp_supreme: 'halo',
  sp_absolute: 'star',
  sp_ultimate: 'flame',
  sp_beyond_ultimate: 'sun',
  sp_transcendent_supreme: 'moon',
  sp_infinite_supreme: 'star',
  sp_omniversal: 'wisp',
  sp_origin: 'crystal',
  sp_beginning: 'halo',
  sp_end: 'star',
  sp_beyond_end: 'flame',
  sp_beyond_infinity: 'sun',
  sp_beyond_reality: 'moon',
  sp_beyond_existence: 'star',

  sp_familiar: 'flame',
  sp_rustic: 'cloud',
  sp_verdant: 'crystal',
  sp_refined: 'pebble',
  sp_distinguished: 'ice',
  sp_enchanted: 'leaf',
  sp_champion: 'sun',
  sp_exalted: 'crystal',
  sp_draconic: 'pebble',
  sp_forgotten: 'flame',
  sp_primeval: 'cloud',
  sp_volcanic: 'crystal',
  sp_glacial: 'moon',
  sp_tidal: 'bolt',
  sp_stormborn: 'ice',
  sp_autumnal: 'wisp',
  sp_bloomheart: 'leaf',
  sp_elderwood: 'drop',
  sp_skybound: 'flame',
  sp_windwalker: 'sun',
  sp_runic: 'cloud',
  sp_spiritbound: 'crystal',
  sp_relic: 'cloud',
  sp_sacred: 'crystal',
  sp_noble: 'moon',
  sp_royal: 'star',
  sp_imperial: 'pebble',
  sp_sovereign: 'bolt',
  sp_infinite: 'ice',
  sp_astral: 'wisp',
  sp_nebular: 'leaf',
  sp_galactic: 'drop',
  sp_universal: 'flame',
  sp_multiversal: 'sun',
  sp_dimensional: 'cloud',
  sp_paradox: 'crystal',
  sp_singularity: 'moon',
  sp_chrono: 'star',
  sp_temporal: 'pebble',
  sp_fatebound: 'bolt',
  sp_destinyforged: 'ice',
  sp_omniscient: 'wisp',
  sp_omnipotent: 'leaf',
  sp_omnipresent: 'drop',
  sp_zenith: 'flame',
  sp_apexborn: 'sun',
  sp_voidborn: 'cloud',
  sp_starforged: 'crystal',
  sp_dreamweaver: 'moon',
  sp_lightbringer: 'star',
  sp_shadowborn: 'pebble',
  sp_riftwalker: 'bolt',
  sp_soulbound: 'ice',
  sp_spiritlord: 'wisp',
  sp_runeweaver: 'leaf',
  sp_manaheart: 'drop',
  sp_worldshaper: 'flame',
  sp_realmkeeper: 'sun',
  sp_realityforged: 'cloud',
  sp_infinityborn: 'crystal',
  sp_everlasting: 'moon',
  sp_judgment: 'star',
  sp_salvation: 'pebble',
  sp_genesis: 'bolt',
  sp_revelation: 'ice',
  sp_dominion: 'wisp',
  sp_apotheosis: 'leaf',
  sp_godforged: 'drop',
  sp_titanborn: 'flame',
  sp_elder_god: 'sun',
  sp_first_one: 'cloud',
  sp_primordial: 'crystal',
  sp_alpha: 'moon',
  sp_omega: 'star',
  sp_hollowborn_origin: 'pebble',

  sp_cp_blue: 'drop',
  sp_cp_pink: 'petal',
  sp_cp_black: 'moon',
  sp_cp_green: 'leaf',
  sp_cp_purple: 'star',
  sp_rainbow_sovereign: 'sun',
  sp_cosmic_fairy_queen: 'star',
  sp_ancient_hollow_spirit: 'wisp',
  sp_brokendefinition_dusk: 'star',
  sp_foxglove_dusk: 'crystal',
  sp_tideglass_dusk: 'flame',
  sp_ivoryplume_dusk: 'moon',
  sp_runeglow_dusk: 'sun',
  sp_roseguard_dusk: 'wisp',
  sp_mistveil_dusk: 'halo',
  sp_thornwild_dusk: 'leaf',
  sp_solarcrest_dusk: 'star',
  sp_moonlace_dusk: 'crystal',
  sp_nebulashade_dusk: 'flame',
  sp_aurorawing_dusk: 'moon',
  sp_novadrift_dusk: 'sun',
  sp_quantumbend_dusk: 'wisp',
  sp_hollowborn_dusk: 'halo',
  sp_familiar_dusk: 'leaf',
  sp_rustic_dusk: 'star',
  sp_verdant_dusk: 'crystal',
  sp_refined_dusk: 'flame',
  sp_distinguished_dusk: 'moon',
  sp_enchanted_dusk: 'sun',
  sp_champion_dusk: 'wisp',
  sp_exalted_dusk: 'halo',
  sp_draconic_dusk: 'leaf',
  sp_forgotten_dusk: 'star',
  sp_primeval_dusk: 'crystal',
  sp_volcanic_dusk: 'flame',
  sp_glacial_dusk: 'moon',
  sp_tidal_dusk: 'sun',
  sp_stormborn_dusk: 'wisp',
  sp_autumnal_dusk: 'halo',
  sp_bloomheart_dusk: 'leaf',
  sp_elderwood_dusk: 'star',
  sp_skybound_dusk: 'crystal',
  sp_windwalker_dusk: 'flame',
  sp_runic_dusk: 'moon',
  sp_spiritbound_dusk: 'sun',
  sp_relic_dusk: 'wisp',
  sp_sacred_dusk: 'halo',
  sp_noble_dusk: 'leaf',
  sp_royal_dusk: 'star',
  sp_imperial_dusk: 'crystal',
  sp_sovereign_dusk: 'flame',
  sp_infinite_dusk: 'moon',
  sp_astral_dusk: 'sun',
  sp_nebular_dusk: 'wisp',
  sp_galactic_dusk: 'halo',
  sp_universal_dusk: 'leaf',
  sp_multiversal_dusk: 'star',
  sp_dimensional_dusk: 'crystal',
  sp_paradox_dusk: 'flame',
  sp_singularity_dusk: 'moon',

};

/* A generated dusk twin keeps the chart motif of the base it was derived from;
   the twin is the same family seen after dark, not a new shape. */
SPRITE_PUFFLE_FAMILY.forEach((row) => {
  if (!row || !/_dusk$|_dawn$|_gloam$|_starlit$/.test(String(row.key)) || SPRITE_PUFFLE_FAMILY_MOTIFS[row.key]) return;
  SPRITE_PUFFLE_FAMILY_MOTIFS[row.key] = SPRITE_PUFFLE_FAMILY_MOTIFS[String(row.key).replace(/_dusk$|_dawn$|_gloam$|_starlit$/, '')] || 'star';
});

const SPRITE_PUFFLE_FAMILY_BY_ELEMENT = SPRITE_PUFFLE_FAMILY.reduce((map, row) => {
  map[row.element] = row;
  return map;
}, {});

(function registerSpritePuffleFamily() {
  if (typeof ELEMENTS === 'undefined' || !ELEMENTS) return;
  const table = typeof window !== 'undefined' ? window.LUMI_PUFFLE_VARIANTS : null;
  SPRITE_PUFFLE_FAMILY.forEach((row) => {
    if (!ELEMENTS[row.key]) {
      ELEMENTS[row.key] = {
        name: row.name,
        primary: row.style.primary,
        light: row.style.secondary,
        deep: row.style.eyeShadow,
        accent: row.style.iris,
        trait: `${row.icon} ${row.name} — ${row.personality.join(' · ')}`,
        blurb: row.lore,
        greeting: row.key === 'sp_sprite' ? 'You look like a warm spot. I am sitting here now.' : 'I found you. That was the whole plan.',
        likes: row.likes,
        puffleStyle: row.key,
        puffleElement: row.puffleElement,
        collectionTier: row.tier,
        spritePuffleFamily: row.key,
        /* The element carries the hatch band, not the look rung: pricing and the
           egg pools read this, while stars and colour come from the row. */
        eggRarity: row.eggRarity || row.rarity,
      };
    }
    if (table && !table[row.key]) {
      table[row.key] = {
        hidden: true,
        tier: row.tier,
        name: row.name,
        theme: `${row.rarityLabel} ${row.name} — ${row.icon} ${row.personality.join(' ')}`,
        primary: row.style.primary,
        secondary: row.style.secondary,
        belly: row.style.belly,
        ear: row.style.ear,
        iris: row.style.iris,
        eyeShadow: row.style.eyeShadow,
        leaf: row.style.leaf,
        leafGlow: row.style.leafGlow,
        pads: row.style.pads,
        gold: row.style.gold,
        motif: SPRITE_PUFFLE_FAMILY_MOTIFS[row.key],
      };
    }
    if (typeof GENE_POWERS !== 'undefined') {
      GENE_POWERS[row.key] = row.gene;
      /* A puffle's power is a tuned sibling of the sprite power it is drawn
         from: same theme, its own name and softer numbers. The pointer records
         which sprite that is, so the card, the codex and the audit all read the
         relationship instead of guessing it from the name. */
      if (row.geneOf && GENE_POWERS[row.geneOf]) {
        GENE_POWERS[row.key].geneOf = row.geneOf;
        GENE_POWERS[row.key].siblingPower = GENE_POWERS[row.geneOf].name;
      }
    }
    if (typeof TITAN_NAMES !== 'undefined') TITAN_NAMES[row.key] = row.titan;
    if (typeof TYPE_EGG_BASE_PRICE !== 'undefined') TYPE_EGG_BASE_PRICE[row.key] = row.price;
    if (typeof TYPE_EGG_PRICE !== 'undefined' && typeof discountedEggPrice === 'function') TYPE_EGG_PRICE[row.key] = discountedEggPrice(row.price);
    if (typeof NAME_START !== 'undefined') NAME_START[row.key] = [row.short.split(' ')[0], 'Puffle', 'Puff', 'Tuft'];
    if (typeof ELEMENT_KEYS !== 'undefined' && !ELEMENT_KEYS.includes(row.key)) ELEMENT_KEYS.push(row.key);
    if (typeof TYPE_EGG_SPECIES !== 'undefined' && !TYPE_EGG_SPECIES.includes(row.key)) TYPE_EGG_SPECIES.push(row.key);
    if (typeof WILD_SPECIES !== 'undefined' && !WILD_SPECIES.includes(row.key)) WILD_SPECIES.push(row.key);
    row.habitats.forEach((scene) => {
      if (typeof SCENES !== 'undefined' && SCENES[scene] && !SCENES[scene].species.includes(row.key)) SCENES[scene].species.push(row.key);
    });
  });
  if (table && typeof window.lumiPuffleSortKeys === 'function') window.LUMI_PUFFLE_VARIANT_KEYS = window.lumiPuffleSortKeys();
})();

function spritePuffleFamilyFor(sprite) {
  if (!sprite || !sprite.element) return null;
  const direct = SPRITE_PUFFLE_FAMILY_BY_ELEMENT[sprite.element];
  if (direct) return direct;
  /* Gold and other finish shells carry the base breed in variantOf. */
  const variantOf = typeof ELEMENTS !== 'undefined' ? ELEMENTS[sprite.element]?.variantOf : null;
  if (variantOf && SPRITE_PUFFLE_FAMILY_BY_ELEMENT[variantOf]) return SPRITE_PUFFLE_FAMILY_BY_ELEMENT[variantOf];
  /* Sprite Muffles and Ruffles share this sheet: one family panel for all three
     native species, each labelled by the row's own speciesLabel. */
  const muffle = typeof spriteMuffleFamilyFor === 'function' ? spriteMuffleFamilyFor(sprite) : null;
  if (muffle) return muffle;
  return typeof spriteRuffleFamilyFor === 'function' ? spriteRuffleFamilyFor(sprite) : null;
}

function spritePuffleFamilyRarity(row) {
  if (!row) return null;
  const tier = typeof window.puffleRarityTier === 'function' ? window.puffleRarityTier(row.rarity) : null;
  return {
    name: row.rarityLabel,
    stars: row.stars,
    icon: row.icon,
    color: row.color,
    blurb: tier ? tier.blurb : '',
  };
}

/* One compact but complete family sheet: the cloud showcase, fluff stats, four
   personality notes, lore, level/bond traits, variant previews, bond progress,
   the real gene power and this Puffle's place on the family ladder. */
function spritePuffleFamilyPanelHTML(sprite) {
  if (!sprite || typeof spritePuffleFamilyFor !== 'function') return '';
  const row = spritePuffleFamilyFor(sprite);
  if (!row) return '';
  const rarity = spritePuffleFamilyRarity(row);
  /* A species family can say where its data comes from, so a mode that
     publishes no rarities says so on the sheet that shows a tier. */
  const familyRecord = typeof speciesFamilyFor === 'function' ? speciesFamilyFor(row.key) : null;
  const sourceNote = familyRecord && familyRecord.source ? String(familyRecord.source) : '';
  /* The other half of the wave link: every family that claims the sprite and
     that a collection wave names shows that wave here, so a breed can sit on
     its island family and on a season roster at once and reads as both. */
  const claimedFamilies = typeof speciesFamiliesFor === 'function'
    ? speciesFamiliesFor(row.key)
    : (familyRecord ? [familyRecord] : []);
  const familyWaves = typeof collectionWaveFamilyChipsHTML === 'function'
    ? [...new Set(claimedFamilies.map((family) => family.id))]
      .map((id) => collectionWaveFamilyChipsHTML(id)).filter(Boolean).join(' ')
    : '';
  const level = Math.max(1, Number(sprite.level) || 1);
  const bond = Math.max(0, Math.min(100, Number(sprite.bond) || 0));
  const bondLevel = Math.floor(bond / 10) + 1;
  const gene = (typeof GENE_POWERS !== 'undefined' && GENE_POWERS[sprite.element]) || row.gene;
  const rank = typeof bondRankFor === 'function' ? bondRankFor(bond) : null;
  const weight = typeof PuffleWeight !== 'undefined' ? PuffleWeight.forSprite(sprite) : null;
  const rolled = typeof window.pufflePersonalityFor === 'function' ? window.pufflePersonalityFor(sprite) : null;
  const skill = typeof spriteTraits === 'function' ? spriteTraits(sprite).ability : null;
  const theme = typeof window.puffleThemeFor === 'function' ? window.puffleThemeFor(sprite) : null;
  const voiceType = typeof window.puffleVoiceOf === 'function' ? window.puffleVoiceOf(sprite) : null;
  const relationship = typeof window.relationshipTierFor === 'function' ? window.relationshipTierFor(bond) : null;
  const traitChip = (trait) => {
    const unlocked = level >= (trait.level || 1) && bond >= (trait.bond || 0);
    const need = trait.bond ? `Lv ${trait.level} · ${trait.bond} bond` : `Lv ${trait.level}`;
    return `<span class="chip family-trait ${unlocked ? 'on' : 'locked'}" title="${unlocked ? 'Unlocked' : `Unlocks at ${need}`}">${unlocked ? '✅' : '🔒'} ${trait.icon || '✦'} ${esc(trait.name)}${unlocked ? '' : ` <span class="tiny muted">${need}</span>`}</span>`;
  };
  const orderMatchup = typeof window.puffleMatchupFor === 'function' ? window.puffleMatchupFor(row.key) : null;
  const statRows = Object.keys(row.stats || {}).map((key, index) => {
    const value = row.stats[key];
    return `<div class="family-stat" style="--i:${index}"><span class="family-stat-label">${key.toUpperCase()}</span><span class="family-stat-bar"><i style="width:${value}%"></i></span><b>${value}</b></div>`;
  }).join('');
  const styleTable = typeof window !== 'undefined' ? window.LUMI_PUFFLE_VARIANTS : null;
  /* A creature's looks are its canon coats, not Sprite Puffle styles. Offering
     "Normal" and the classic colours here let the family sheet strip a coat the
     detail card had just applied, so creatures get their own list. */
  const creatureForm = sprite.form && typeof EVOLUTION_FORMS !== 'undefined' ? EVOLUTION_FORMS[sprite.form] : null;
  const creature = creatureForm && creatureForm.creature && typeof CP_PUFFLE_CREATURES !== 'undefined'
    ? CP_PUFFLE_CREATURES[creatureForm.creature] : null;
  const speciesKey = creature ? `pc_${creatureForm.creature}` : row.key;
  const savedStyle = creature
    ? (typeof cpCreatureStyleKey === 'function' ? cpCreatureStyleKey(sprite.form, sprite.puffleVariant) : null)
    : ((typeof lumiPuffleStyleOfSprite === 'function' ? lumiPuffleStyleOfSprite(sprite) : sprite.puffleVariant) || row.key);
  const classicKeys = !creature && typeof window !== 'undefined' && Array.isArray(window.LUMI_CLASSIC_PUFFLE_COLOR_KEYS)
    ? window.LUMI_CLASSIC_PUFFLE_COLOR_KEYS
    : [];
  const variants = creature
    ? [speciesKey, ...(typeof cpCreatureCoats === 'function'
        ? cpCreatureCoats(creatureForm.creature).map((coat) => `pc_${creatureForm.creature}_${coat.key}`)
        : [])].map((key) => {
        const look = typeof cpCreatureStylePalette === 'function' ? cpCreatureStylePalette(key) : null;
        return { key, label: (look && look.name) || key };
      })
    : [
        { key: row.key, label: 'Normal' },
        ...classicKeys.map((key) => ({
          key,
          label: (styleTable && styleTable[key] && (styleTable[key].colorLabel || styleTable[key].name.replace(' Puffle', ''))) || key,
        })),
        { key: 'golden_guardian', label: 'Shiny' },
        { key: 'blossom', label: 'Seasonal' },
        { key: 'aurora', label: 'Event' },
      ];
  /* Whatever it actually wears stays selectable and marked, so the sheet never
     previews a look the sprite is not in. */
  const wornStyle = creature ? (sprite.puffleVariant || speciesKey) : savedStyle;
  if (wornStyle && !variants.some((v) => v.key === wornStyle)) {
    variants.push({
      key: wornStyle,
      label: styleTable && styleTable[wornStyle] ? styleTable[wornStyle].name.replace(' Puffle', '') : wornStyle,
    });
  }
  const currentStyle = wornStyle || speciesKey;
  const finishKeys = typeof FINISH_KEYS !== 'undefined' ? FINISH_KEYS : [];
  const currentFinish = typeof FINISHES !== 'undefined' && FINISHES[sprite.variant] ? sprite.variant : '';
  const finishes = [
    { key: '', label: 'None', owned: true },
    ...finishKeys.map((key) => ({
      key,
      label: `${FINISHES[key].icon} ${FINISHES[key].name}`,
      owned: typeof finishIsOwned === 'function' ? finishIsOwned(key) : true,
    })),
  ];
  const preview = typeof spriteSVG === 'function'
    ? spriteSVG({ ...sprite, puffleVariant: currentStyle, variant: currentFinish || null, accessory: sprite.accessory || 'none' }, { still: true }).replace('<svg ', '<svg width="108" height="108" ')
    : '';
  const cosmeticKeys = ['none', 'flowercrown', 'scarf', 'bow', 'halo', 'starclip'];
  const cosmetics = cosmeticKeys
    .filter((key) => key === 'none' || (typeof ACCESSORIES !== 'undefined' && ACCESSORIES[key]))
    .map((key) => {
      const item = key === 'none' ? { icon: '∅', name: 'None' } : ACCESSORIES[key];
      return `<button type="button" class="chip family-cosmetic ${(sprite.accessory || 'none') === key ? 'on' : ''}" data-family-cosmetic="${key}">${item.icon} ${esc(item.name)}</button>`;
    }).join('');
  const born = Number(sprite.born) || Number(sprite.createdAt) || Date.now();
  const bornLabel = new Date(born).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  const inHollow = typeof state !== 'undefined' && Array.isArray(state.sprites)
    ? state.sprites.filter((entry) => entry.element === sprite.element).length : 1;
  return `<div class="card family-card" data-family-card="${row.key}" data-family-default="${esc(speciesKey)}">
    <div class="family-head">
      <div>
        <div class="family-eyebrow">${esc(row.speciesLabel || 'SPRITE PUFFLE FAMILY')}</div>
        <h3 class="family-name">${row.icon} ${esc(row.name)}</h3>
        <div class="family-meta">${rarity.icon} ${esc(rarity.name)} ${'★'.repeat(Math.min(8, rarity.stars))} · Lv ${level} · ${esc(row.habitatLabel)}${weight ? ` · ⚖️ ${weight.lb.toFixed(1)} lb` : ''}</div>
        ${sourceNote ? `<div class="family-source" data-family-source>⚑ ${esc(sourceNote)}</div>` : ''}
        ${familyWaves ? `<div class="family-waves" data-family-waves style="margin-top:5px;display:flex;flex-wrap:wrap;gap:5px">${familyWaves}</div>` : ''}
      </div>
      <div class="family-cloud-seal" aria-hidden="true">☁️</div>
    </div>

    <div class="family-showcase" data-family-showcase>
      <div class="family-bubble" data-family-bubble hidden>“Do you have any snacks?”</div>
      <div class="family-cloud-pedestal" aria-hidden="true"><span>☁️</span></div>
      <div class="family-actions">
        <button type="button" class="btn btn-primary" data-family-pet>❤️ Pet</button>
        <button type="button" class="btn btn-soft" data-family-feed>🍽 Feed</button>
        <button type="button" class="btn btn-soft" data-family-play>🎾 Play</button>
        <button type="button" class="btn btn-soft" data-family-home>🏠 Home</button>
        <button type="button" class="btn btn-soft" data-family-photo>📸 Photo</button>
      </div>
    </div>

    <div class="family-section">
      <div class="family-section-title">FLUFF ATTRIBUTES</div>
      <div class="family-stats">${statRows}</div>
    </div>

    ${(row.typing && row.typing.length) || row.helper ? `<div class="family-section" data-family-order>
      <div class="family-section-title">ORDER PROFILE</div>
      <div class="family-chip-row">
        ${(row.typing || []).map((family) => `<span class="chip" style="border-color:var(--accent);font-weight:800" title="Battle typing">${esc(typeof window !== 'undefined' && typeof window.puffleFamilyName === 'function' ? window.puffleFamilyName(family) : family)}</span>`).join('')}
        ${row.helper ? `<span class="chip" title="Helper role: pays the keeper">🧺 Helper · ${esc(row.helper)}</span>` : ''}
      </div>
      <div class="family-chip-row" style="margin-top:6px">
        ${(row.abilities || []).map((id) => { const info = typeof abilityInfo === 'function' ? abilityInfo(id) : null; return info ? `<span class="chip" title="${esc(info.blurb)}">${info.icon} ${esc(info.name)}</span>` : ''; }).join('')}
      </div>
      ${orderMatchup ? `<p class="tiny muted" style="margin:8px 0 0;line-height:1.5">⚔️ Beats ${esc(orderMatchup.strong.length ? orderMatchup.strong.map((family) => (typeof window !== 'undefined' && typeof window.puffleFamilyName === 'function' ? window.puffleFamilyName(family) : family)).join(' · ') : 'every family')} · 🛡️ Fears ${esc(orderMatchup.weak.length ? orderMatchup.weak.map((family) => (typeof window !== 'undefined' && typeof window.puffleFamilyName === 'function' ? window.puffleFamilyName(family) : family)).join(' · ') : 'nothing')}</p>` : ''}
    </div>` : ''}

    <div class="family-section">
      <div class="family-section-title">PERSONALITY</div>
    <div class="family-section">
      <div class="family-section-title">PERSONALITY</div>
      <div class="family-chip-row">${row.personality.map((trait) => `<span class="chip">${esc(trait)}</span>`).join('')}</div>
      ${rolled ? `<div class="family-chip-row" data-family-personality style="margin-top:7px">
        <span class="chip" style="border-color:${rolled.primary.color};font-weight:800" title="${esc(rolled.primary.bonus)}">${rolled.primary.icon} ${esc(rolled.primary.name)}</span>
        <span class="chip" style="border-color:${rolled.secondary.color}" title="${esc(rolled.secondary.bonus)}">${rolled.secondary.icon} ${esc(rolled.secondary.name)}</span>
        <span class="tiny muted" style="align-self:center">rolled from the ${esc(row.name)} pool</span>
      </div>` : ''}
      ${skill ? `<div class="family-chip-row" data-family-skill style="margin-top:6px">
        <span class="chip" style="border-color:var(--accent);font-weight:800">${skill.icon} ${esc(skill.name)}</span>
        <span class="tiny muted" style="align-self:center">${esc(skill.desc)}</span>
      </div>` : ''}
      <div class="family-chip-row" style="margin-top:6px">
        <span class="chip" style="border-color:var(--accent);font-weight:800" title="How this puffle speaks in chat">${voiceType ? `${voiceType.icon} ${esc(voiceType.name)} voice` : '🗣️ Voice'}</span>
        ${relationship ? `<span class="chip" title="Bond tier">💗 ${esc(relationship.name)}</span>` : ''}
      </div>
      ${theme ? `<div class="family-chip-row" data-family-theme="${esc(theme.key)}" style="margin-top:6px">
        <span class="chip" style="border-color:${esc(theme.colors[0])};font-weight:800">${theme.icon} ${esc(theme.name)} theme</span>
        <span style="display:inline-flex;gap:3px;align-self:center">${theme.colors.map((hex) => `<i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${esc(hex)};border:1px solid rgba(0,0,0,.28)"></i>`).join('')}</span>
        <span class="tiny muted" style="align-self:center">${esc(theme.desc)}</span>
      </div>` : ''}
      <p class="family-lore">${esc(row.lore)}</p>
    </div>

    <div class="family-section">
      <div class="family-section-title">UNIQUE TRAITS</div>
      <div class="family-chip-row">${row.traits.map(traitChip).join('')}${row.locked.map(traitChip).join('')}</div>
    </div>

    <div class="family-section">
      <div class="between"><div class="family-section-title">SPRITE PUFFLE STYLES</div><span class="tiny muted">Apply to save</span></div>
      <div class="family-variant-tabs">${variants.map((v) => `<button type="button" class="chip family-variant ${v.key === currentStyle ? 'on' : ''}" data-family-variant="${v.key}">${esc(v.label)}</button>`).join('')}</div>
      <div class="between" style="margin-top:10px"><div class="family-section-title">FINISHES</div><span class="tiny muted">${finishKeys.length} shells</span></div>
      <div class="family-variant-tabs">${finishes.map((finish) => `<button type="button" class="chip family-variant ${finish.key === currentFinish ? 'on' : ''}${finish.owned ? '' : ' is-locked'}" data-family-finish="${finish.key}"${finish.owned ? '' : ' title="Own this finish on a hatched sprite first"'}>${esc(finish.label)}</button>`).join('')}</div>
      <div class="family-variant-preview" data-family-variant-preview data-accessory="${esc(sprite.accessory || 'none')}" data-finish="${currentFinish}">${preview}</div>
    </div>

    <div class="family-section">
      <div class="between"><div class="family-section-title">COSMETICS</div><span class="tiny muted">Apply to save</span></div>
      <div class="family-chip-row">${cosmetics}</div>
    </div>

    <div class="family-section">
      <div class="between"><div class="family-section-title">SAVED LOOK</div><span class="tiny muted" data-family-apply-status>Preview changes, then apply</span></div>
      <p class="tiny muted" style="margin:6px 0 8px;line-height:1.5">Photo Mode uses this saved look. Only finishes owned on a hatched sprite can be applied; None is always available.</p>
      <button type="button" class="btn btn-primary btn-block" data-family-apply>Apply look</button>
    </div>

    <div class="family-section">
      <div class="between"><div class="family-section-title">BOND LEVEL ${bondLevel}</div><span class="tiny muted">${Math.round(bond)} / 100</span></div>
      <div class="bar bond family-bond-bar"><i style="width:${bond}%"></i></div>
      <div class="between tiny muted" style="margin-top:6px"><span>${rank ? `${rank.icon || '💗'} ${esc(rank.name)}` : 'Bond grows with every pet and meal.'}</span><span>Next at ${Math.min(100, bondLevel * 10)}</span></div>
    </div>

    <div class="family-passive">
      <div class="family-section-title">PASSIVE ABILITY</div>
      <div class="family-passive-name">${gene.icon || '✨'} ${esc(gene.name)}</div>
      <p>${esc(gene.desc)}</p>
    </div>

    <div class="family-section">
      <div class="family-section-title">COLLECTION</div>
      <div class="family-info">
        <span>Owned <b>Yes</b></span>
        <span>Shiny found <b>${sprite.shiny ? 'Yes' : 'No'}</b></span>
        <span>Max level <b>${level >= (typeof MAX_LEVEL !== 'undefined' ? MAX_LEVEL : 100) ? 'Yes' : 'No'}</b></span>
        <span>In your Hollow <b>${inHollow}</b></span>
        <span>First found <b>${esc(bornLabel)}</b></span>
        <span>Stage <b>${typeof stageLabel === 'function' ? esc(stageLabel(sprite)) : esc(sprite.stage || 'baby')}</b></span>
        <span>Form <b>${esc((typeof puffleFormName === 'function' && puffleFormName(sprite)) || '—')}</b></span>
      </div>
    </div>

    <div class="family-section">
      <div class="family-section-title">FAMILY LADDER</div>
      <div class="family-lineage">${SPRITE_PUFFLE_FAMILY.map((entry) => `<span class="chip family-lineage-chip ${entry.key === row.key ? 'on' : ''}" title="${esc(entry.rarityLabel)}">${entry.icon} ${esc(entry.short)}</span>`).join('')}</div>
    </div>
  </div>`;
}

/* A finished region quest leaves something behind for the family that walked it.
   These are the 19 elemental families' relics: a named find and a line in the
   puffle's own voice, awarded on top of the quest's coins and XP. */
window.SPRITE_PUFFLE_FAMILY_RELICS = {
  sp_fire: { item: 'Ember Shard', line: 'The heat leans toward me. Take this.', coins: 45, bond: 3 },
  sp_water: { item: 'Tide Pearl', line: 'It was humming at the bottom of the pool. It likes you.', coins: 45, bond: 3 },
  sp_nature: { item: 'Seedheart', line: 'Something in the grove handed this to me. I did not ask.', coins: 45, bond: 3 },
  sp_lightning: { item: 'Spark Coil', line: 'I caught it mid-strike. Do not shake it.', coins: 45, bond: 3 },
  sp_ice: { item: 'Frost Facet', line: 'Cold, clear, and worth carrying home.', coins: 45, bond: 3 },
  sp_air: { item: 'Gale Feather', line: 'The wind owed me a favour. This is it.', coins: 45, bond: 3 },
  sp_earth: { item: 'Rootstone', line: 'Heavy. Honest. It knows a lot of old things.', coins: 45, bond: 3 },
  sp_light: { item: 'Dawnmote', line: 'It only glows when you are nearby. Make of that what you will.', coins: 45, bond: 3 },
  sp_shadow: { item: 'Duskglass', line: 'Found in a corner that was not there before.', coins: 45, bond: 3 },
  sp_crystal: { item: 'Prism Chip', line: 'One facet, kept. The rest of the cave can keep its secrets.', coins: 45, bond: 3 },
  sp_plasma: { item: 'Plasma Filament', line: 'It crackles when I hold it. I think it is happy.', coins: 55, bond: 4 },
  sp_frostwave: { item: 'Rime Current', line: 'Cold moving water. The best kind, obviously.', coins: 55, bond: 4 },
  sp_bloomlight: { item: 'Bloomflare', line: 'A flower that decided to be a lantern instead.', coins: 55, bond: 4 },
  sp_voidcrystal: { item: 'Null Facet', line: 'It reflects a room that is not this one. I am keeping it.', coins: 55, bond: 4 },
  sp_titanroot: { item: 'Titan Bark', line: 'Bark from something very old. It is warm.', coins: 55, bond: 4 },
  sp_abyssal: { item: 'Abyss Pearl', line: 'From the bottom of somewhere with no bottom.', coins: 55, bond: 4 },
  sp_celestialprism: { item: 'Star Prism', line: 'A star, folded small. It hums when I walk.', coins: 55, bond: 4 },
  sp_lifeheart: { item: 'Life Seed', line: 'It is beating. Softly. Do not put it in a drawer.', coins: 55, bond: 4 },
  sp_omnitype: { item: 'Allshard', line: 'Every element at once, all arguing politely.', coins: 60, bond: 5 },
  sp_signal: { item: 'Wave Keeper', line: 'It hums when the lamps are on. I hold it up to listen.', coins: 65, bond: 5 },
  sp_overdrive: { item: 'Redline Filament', line: 'Still warm. It has been warm all week.', coins: 65, bond: 5 },
  sp_pulse: { item: 'Heart Amber', line: 'It beats a little. Only when I am holding it.', coins: 65, bond: 5 },
};

/* A family relic by species, not only by the `sp_*` chart key: most species do
   not carry a puffleElement, so the art motif a species already draws with is
   what places it in a family. */
window.puffleRelicFor = function puffleRelicFor(sprite) {
  const table = window.SPRITE_PUFFLE_FAMILY_RELICS;
  if (!sprite || !table) return null;
  if (table[sprite.element]) return table[sprite.element];
  const style = typeof lumiPuffleStyleOfSprite === 'function'
    ? lumiPuffleStyleOfSprite(sprite)
    : sprite.puffleVariant;
  const motif = typeof window.puffleStyleMotifOf === 'function'
    ? window.puffleStyleMotifOf(style, sprite.element)
    : null;
  const byMotif = {
    flame: 'sp_fire', drop: 'sp_water', leaf: 'sp_nature', bolt: 'sp_lightning',
    ice: 'sp_ice', cloud: 'sp_air', pebble: 'sp_earth', sun: 'sp_light',
    wisp: 'sp_shadow', crystal: 'sp_crystal', star: 'sp_celestialprism',
  };
  return (motif && table[byMotif[motif]]) || null;
};

/* Every Sprite Puffle style keeps its own ears and eyes, so two families read
   as different creatures even before colour. `ear` and `eye` name entries in
   EAR_STYLES and EYE_STYLES; sprites.js uses them when the player has not
   picked a face in Studio. */
window.SPRITE_PUFFLE_FACES = {
  sp_signal: { ear: 'antenna', eye: 'glow' },
  sp_overdrive: { ear: 'horn', eye: 'flame' },
  sp_pulse: { ear: 'tuft', eye: 'heart' },
  sp_sprite: { ear: 'tuft', eye: 'sparkle' },
  sp_blossom: { ear: 'petal', eye: 'heart' },
  sp_frost: { ear: 'tall', eye: 'lens' },
  sp_sunbeam: { ear: 'tuft', eye: 'glow' },
  sp_moonmist: { ear: 'curl', eye: 'sleepy' },
  sp_forest: { ear: 'leaf', eye: 'dot' },
  sp_bubble: { ear: 'gill', eye: 'wide' },
  sp_storm: { ear: 'antenna', eye: 'sparkle' },
  sp_dream: { ear: 'floppy', eye: 'sleepy' },
  sp_rainbow: { ear: 'petal', eye: 'galaxy' },
  sp_ancient: { ear: 'deer', eye: 'ring' },
  sp_minimiku: { ear: 'bunny', eye: 'star' },
  sp_squiplash: { ear: 'frill', eye: 'wink' },
  sp_siroscar: { ear: 'horn', eye: 'flame' },
  sp_zee: { ear: 'antenna', eye: 'glow' },
  sp_liluzi: { ear: 'coral', eye: 'heart' },
  sp_lanternmoth: { ear: 'frill', eye: 'glow' },
  sp_wicktuft: { ear: 'tuft', eye: 'wink' },
  sp_emberwick: { ear: 'curl', eye: 'flame' },
  sp_aries: { ear: 'horn', eye: 'flame' },
  sp_taurus: { ear: 'deer', eye: 'ring' },
  sp_gemini: { ear: 'bunny', eye: 'sparkle' },
  sp_cancer: { ear: 'coral', eye: 'gleam' },
  sp_leo: { ear: 'tuft', eye: 'glow' },
  sp_virgo: { ear: 'petal', eye: 'dot' },
  sp_libra: { ear: 'wing', eye: 'star' },
  sp_scorpio: { ear: 'bat', eye: 'lens' },
  sp_sagittarius: { ear: 'pointy', eye: 'star' },
  sp_capricorn: { ear: 'goat', eye: 'ring' },
  sp_aquarius: { ear: 'gill', eye: 'galaxy' },
  sp_pisces: { ear: 'fin', eye: 'gleam' },
  sp_hedgehog: { ear: 'spike', eye: 'dot' },
  sp_griffin: { ear: 'wing', eye: 'star' },
  sp_dragon: { ear: 'horn', eye: 'flame' },
  sp_basilisk: { ear: 'frill', eye: 'cat' },
  sp_unicorn: { ear: 'bunny', eye: 'heart' },
  sp_kitsune: { ear: 'pointy', eye: 'flame' },
  sp_phoenix: { ear: 'wing', eye: 'flame' },
  sp_fenrir: { ear: 'bat', eye: 'void' },
  sp_kirin: { ear: 'deer', eye: 'glow' },
  sp_leviathan: { ear: 'fin', eye: 'lens' },
  sp_seraph: { ear: 'wing', eye: 'star' },
  sp_voiddragon: { ear: 'bat', eye: 'void' },
  sp_eclipse: { ear: 'horn', eye: 'half' },
  sp_fire: { ear: 'spike', eye: 'flame' },
  sp_water: { ear: 'fin', eye: 'gleam' },
  sp_nature: { ear: 'leaf', eye: 'wide' },
  sp_lightning: { ear: 'antenna', eye: 'sparkle' },
  sp_ice: { ear: 'tall', eye: 'lens' },
  sp_air: { ear: 'wing', eye: 'sleepy' },
  sp_earth: { ear: 'deer', eye: 'dot' },
  sp_light: { ear: 'tuft', eye: 'star' },
  sp_shadow: { ear: 'bat', eye: 'void' },
  sp_crystal: { ear: 'petal', eye: 'gleam' },
  sp_plasma: { ear: 'antenna', eye: 'flame' },
  sp_frostwave: { ear: 'fin', eye: 'lens' },
  sp_bloomlight: { ear: 'petal', eye: 'glow' },
  sp_voidcrystal: { ear: 'bat', eye: 'galaxy' },
  sp_titanroot: { ear: 'deer', eye: 'ring' },
  sp_abyssal: { ear: 'gill', eye: 'void' },
  sp_celestialprism: { ear: 'wing', eye: 'galaxy' },
  sp_lifeheart: { ear: 'petal', eye: 'heart' },
  sp_omnitype: { ear: 'tuft', eye: 'galaxy' },
  sp_admin: { ear: 'antenna', eye: 'lens' },
  sp_festival: { ear: 'pompom', eye: 'sparkle' },
  sp_retro: { ear: 'floppy', eye: 'pixel' },
  sp_meme: { ear: 'bunny', eye: 'wide' },
  sp_showcase: { ear: 'petal', eye: 'star' },
  sp_mossmallow: { ear: 'leaf', eye: 'dot' },
  sp_honeybell: { ear: 'pompom', eye: 'heart' },
  sp_glasswing: { ear: 'wing', eye: 'gleam' },
  sp_emberquill: { ear: 'spike', eye: 'flame' },
  sp_sunmane: { ear: 'tuft', eye: 'glow' },
  sp_starlace: { ear: 'curl', eye: 'star' },
  sp_echofrost: { ear: 'antenna', eye: 'lens' },
  sp_prismscale: { ear: 'fin', eye: 'galaxy' },
  sp_cometwisp: { ear: 'pointy', eye: 'sparkle' },
  sp_crownquill: { ear: 'horn', eye: 'ring' },
  sp_runebloom: { ear: 'deer', eye: 'cat' },
  sp_aureate: { ear: 'wing', eye: 'glow' },
  sp_nebulace: { ear: 'petal', eye: 'void' },
  sp_aeonpuff: { ear: 'bunny', eye: 'half' },
  sp_cosmocrown: { ear: 'coral', eye: 'galaxy' },
  sp_godspark: { ear: 'deer', eye: 'star' },
  sp_naptime: { ear: 'floppy', eye: 'sleepy' },
  sp_rattle: { ear: 'curl', eye: 'wide' },
  sp_stuffie: { ear: 'floppy', eye: 'dot' },
  sp_puppet: { ear: 'tall', eye: 'wink' },
  sp_kite: { ear: 'wing', eye: 'sparkle' },
  sp_marble: { ear: 'gill', eye: 'gleam' },
  sp_musicbox: { ear: 'curl', eye: 'star' },
  sp_lullaby: { ear: 'floppy', eye: 'sleepy' },
  sp_thorncrown: { ear: 'horn', eye: 'lens' },
  sp_gilded: { ear: 'tall', eye: 'glow' },
  sp_obsidian: { ear: 'spike', eye: 'void' },
  sp_cometkin: { ear: 'antenna', eye: 'galaxy' },
  sp_halokin: { ear: 'wing', eye: 'glow' },
  sp_everstar: { ear: 'tuft', eye: 'ring' },
  sp_crownforge: { ear: 'horn', eye: 'flame' },
  sp_firstword: { ear: 'deer', eye: 'star' },
  sp_brokensprite: { ear: 'spike', eye: 'pixel' },
  sp_brokendefinition: { ear: 'curl', eye: 'void' },
  sp_puggie: { ear: 'floppy', eye: 'wide' },
  sp_llamito: { ear: 'tall', eye: 'gleam' },
  sp_jelly: { ear: 'round', eye: 'gleam' },
  sp_chicko: { ear: 'tuft', eye: 'dot' },
  sp_burnie: { ear: 'spike', eye: 'flame' },
  sp_bell: { ear: 'horn', eye: 'ring' },
  sp_kitsu: { ear: 'pointy', eye: 'cat' },
  sp_toily: { ear: 'antenna', eye: 'lens' },
  sp_token: { ear: 'curl', eye: 'pixel' },
  /* The season's twelve each name a crest as well as an ear and an eye: the
     crown is the first thing read at card size, and two species sharing an ear
     shape would otherwise share a crown. */
  sp_halfpeeld: { ear: 'leaf', eye: 'wide', crest: 'sprout' },
  sp_repete: { ear: 'antenna', eye: 'lens', crest: 'antenna' },
  sp_barryofish: { ear: 'fin', eye: 'gleam', crest: 'fin' },
  sp_wayfinder: { ear: 'pointy', eye: 'ring', crest: 'ring' },
  sp_chester: { ear: 'floppy', eye: 'dot', crest: 'floppy' },
  sp_exmarks: { ear: 'tuft', eye: 'star', crest: 'star' },
  sp_kelper: { ear: 'leaf', eye: 'sleepy', crest: 'swirl' },
  sp_lilsquibbly: { ear: 'curl', eye: 'gleam', crest: 'tuft' },
  sp_transpondersnail: { ear: 'antenna', eye: 'half', crest: 'pointed' },
  sp_lilflacko: { ear: 'pointy', eye: 'flame', crest: 'bolt' },
  sp_plundarrgh: { ear: 'horn', eye: 'lens', crest: 'horn' },
  sp_sweetdreams: { ear: 'petal', eye: 'sleepy', crest: 'petal' },
  sp_foxglove: { ear: 'petal', eye: 'gleam' },
  sp_familiar: { ear: 'curl', eye: 'star' },
  sp_eternal_flame: { ear: 'horn', eye: 'flame' },
  sp_celestial_king: { ear: 'pointy', eye: 'star' },
  sp_void_king: { ear: 'tall', eye: 'glow' },
  sp_star_king: { ear: 'curl', eye: 'lens' },
  sp_cosmic_emperor: { ear: 'horn', eye: 'flame' },
  sp_reality_emperor: { ear: 'pointy', eye: 'star' },
  sp_supreme: { ear: 'tall', eye: 'glow' },
  sp_absolute: { ear: 'curl', eye: 'lens' },
  sp_ultimate: { ear: 'horn', eye: 'flame' },
  sp_beyond_ultimate: { ear: 'pointy', eye: 'star' },
  sp_transcendent_supreme: { ear: 'tall', eye: 'glow' },
  sp_infinite_supreme: { ear: 'curl', eye: 'lens' },
  sp_omniversal: { ear: 'horn', eye: 'flame' },
  sp_origin: { ear: 'pointy', eye: 'star' },
  sp_beginning: { ear: 'tall', eye: 'glow' },
  sp_end: { ear: 'curl', eye: 'lens' },
  sp_beyond_end: { ear: 'horn', eye: 'flame' },
  sp_beyond_infinity: { ear: 'pointy', eye: 'star' },
  sp_beyond_reality: { ear: 'tall', eye: 'glow' },
  sp_beyond_existence: { ear: 'curl', eye: 'lens' },

  sp_rustic: { ear: 'pointy', eye: 'flame' },
  sp_verdant: { ear: 'leaf', eye: 'half' },
  sp_refined: { ear: 'tall', eye: 'glow' },
  sp_distinguished: { ear: 'horn', eye: 'lens' },
  sp_enchanted: { ear: 'leaf', eye: 'half' },
  sp_champion: { ear: 'tall', eye: 'glow' },
  sp_exalted: { ear: 'horn', eye: 'lens' },
  sp_draconic: { ear: 'antenna', eye: 'sleepy' },
  sp_forgotten: { ear: 'leaf', eye: 'half' },
  sp_primeval: { ear: 'petal', eye: 'gleam' },
  sp_volcanic: { ear: 'tall', eye: 'glow' },
  sp_glacial: { ear: 'curl', eye: 'star' },
  sp_tidal: { ear: 'leaf', eye: 'half' },
  sp_stormborn: { ear: 'antenna', eye: 'sleepy' },
  sp_autumnal: { ear: 'petal', eye: 'gleam' },
  sp_bloomheart: { ear: 'tall', eye: 'glow' },
  sp_elderwood: { ear: 'curl', eye: 'star' },
  sp_skybound: { ear: 'horn', eye: 'lens' },
  sp_windwalker: { ear: 'pointy', eye: 'flame' },
  sp_runic: { ear: 'leaf', eye: 'half' },
  sp_spiritbound: { ear: 'antenna', eye: 'sleepy' },
  sp_relic: { ear: 'horn', eye: 'lens' },
  sp_sacred: { ear: 'pointy', eye: 'flame' },
  sp_noble: { ear: 'leaf', eye: 'half' },
  sp_royal: { ear: 'antenna', eye: 'sleepy' },
  sp_imperial: { ear: 'petal', eye: 'gleam' },
  sp_sovereign: { ear: 'tall', eye: 'glow' },
  sp_infinite: { ear: 'curl', eye: 'star' },
  sp_astral: { ear: 'horn', eye: 'lens' },
  sp_nebular: { ear: 'pointy', eye: 'flame' },
  sp_galactic: { ear: 'leaf', eye: 'half' },
  sp_universal: { ear: 'antenna', eye: 'sleepy' },
  sp_multiversal: { ear: 'petal', eye: 'gleam' },
  sp_dimensional: { ear: 'tall', eye: 'glow' },
  sp_paradox: { ear: 'curl', eye: 'star' },
  sp_singularity: { ear: 'horn', eye: 'lens' },
  sp_chrono: { ear: 'pointy', eye: 'flame' },
  sp_temporal: { ear: 'leaf', eye: 'half' },
  sp_fatebound: { ear: 'antenna', eye: 'sleepy' },
  sp_destinyforged: { ear: 'petal', eye: 'gleam' },
  sp_omniscient: { ear: 'tall', eye: 'glow' },
  sp_omnipotent: { ear: 'curl', eye: 'star' },
  sp_omnipresent: { ear: 'horn', eye: 'lens' },
  sp_zenith: { ear: 'pointy', eye: 'flame' },
  sp_apexborn: { ear: 'leaf', eye: 'half' },
  sp_voidborn: { ear: 'antenna', eye: 'sleepy' },
  sp_starforged: { ear: 'petal', eye: 'gleam' },
  sp_dreamweaver: { ear: 'tall', eye: 'glow' },
  sp_lightbringer: { ear: 'curl', eye: 'star' },
  sp_shadowborn: { ear: 'horn', eye: 'lens' },
  sp_riftwalker: { ear: 'pointy', eye: 'flame' },
  sp_soulbound: { ear: 'leaf', eye: 'half' },
  sp_spiritlord: { ear: 'antenna', eye: 'sleepy' },
  sp_runeweaver: { ear: 'petal', eye: 'gleam' },
  sp_manaheart: { ear: 'tall', eye: 'glow' },
  sp_worldshaper: { ear: 'curl', eye: 'star' },
  sp_realmkeeper: { ear: 'horn', eye: 'lens' },
  sp_realityforged: { ear: 'pointy', eye: 'flame' },
  sp_infinityborn: { ear: 'leaf', eye: 'half' },
  sp_everlasting: { ear: 'antenna', eye: 'sleepy' },
  sp_judgment: { ear: 'petal', eye: 'gleam' },
  sp_salvation: { ear: 'tall', eye: 'glow' },
  sp_genesis: { ear: 'curl', eye: 'star' },
  sp_revelation: { ear: 'horn', eye: 'lens' },
  sp_dominion: { ear: 'pointy', eye: 'flame' },
  sp_apotheosis: { ear: 'leaf', eye: 'half' },
  sp_godforged: { ear: 'antenna', eye: 'sleepy' },
  sp_titanborn: { ear: 'petal', eye: 'gleam' },
  sp_elder_god: { ear: 'tall', eye: 'glow' },
  sp_first_one: { ear: 'curl', eye: 'star' },
  sp_primordial: { ear: 'horn', eye: 'lens' },
  sp_alpha: { ear: 'pointy', eye: 'flame' },
  sp_omega: { ear: 'leaf', eye: 'half' },
  sp_hollowborn_origin: { ear: 'antenna', eye: 'sleepy' },

  sp_tideglass: { ear: 'tall', eye: 'glow' },
  sp_ivoryplume: { ear: 'curl', eye: 'star' },
  sp_runeglow: { ear: 'horn', eye: 'lens' },
  sp_roseguard: { ear: 'pointy', eye: 'flame' },
  sp_mistveil: { ear: 'tall', eye: 'half' },
  sp_thornwild: { ear: 'leaf', eye: 'flame' },
  sp_solarcrest: { ear: 'pointy', eye: 'star' },
  sp_moonlace: { ear: 'curl', eye: 'sleepy' },
  sp_nebulashade: { ear: 'tall', eye: 'half' },
  sp_aurorawing: { ear: 'petal', eye: 'glow' },
  sp_novadrift: { ear: 'horn', eye: 'star' },
  sp_quantumbend: { ear: 'antenna', eye: 'lens' },
  sp_hollowborn: { ear: 'pointy', eye: 'glow' },

  sp_honeymallow: { ear: 'pompom', eye: 'glow' },
  sp_toastmallow: { ear: 'pointy', eye: 'star' },
  sp_honeycombfluff: { ear: 'curl', eye: 'wide' },
  sp_amberfluff: { ear: 'round', eye: 'heart' },
  sp_cloverhoney: { ear: 'leaf', eye: 'ring' },
  sp_squishmallow: { ear: 'round', eye: 'button' },
  sp_bouncemallow: { ear: 'bunny', eye: 'sparkle' },
  sp_pillowmallow: { ear: 'floppy', eye: 'sleepy' },
  sp_jellymallow: { ear: 'fin', eye: 'teary' },
  sp_wobblemallow: { ear: 'frill', eye: 'spiral' },
  sp_honeyicecube: { ear: 'tall', eye: 'glow' },
  sp_frozenhoney: { ear: 'fin', eye: 'ring' },
  sp_ambergleam: { ear: 'horn', eye: 'star' },
  sp_glaciercomb: { ear: 'deer', eye: 'dot' },
  sp_cp_red: { ear: 'round', eye: 'classic' },
  sp_cp_blue: { ear: 'fin', eye: 'wide' },
  sp_cp_pink: { ear: 'curl', eye: 'heart' },
  sp_cp_black: { ear: 'bat', eye: 'dot' },
  sp_cp_green: { ear: 'leaf', eye: 'glow' },
  sp_cp_purple: { ear: 'pompom', eye: 'sparkle' },
  sp_rainbow_sovereign: { ear: 'petal', eye: 'star' },
  sp_cosmic_fairy_queen: { ear: 'petal', eye: 'star' },
  sp_ancient_hollow_spirit: { ear: 'petal', eye: 'star' },
  sp_brokendefinition_dusk: { ear: 'horn', eye: 'flame' },
  sp_foxglove_dusk: { ear: 'pointy', eye: 'star' },
  sp_tideglass_dusk: { ear: 'tall', eye: 'glow' },
  sp_ivoryplume_dusk: { ear: 'curl', eye: 'lens' },
  sp_runeglow_dusk: { ear: 'horn', eye: 'flame' },
  sp_roseguard_dusk: { ear: 'pointy', eye: 'star' },
  sp_mistveil_dusk: { ear: 'tall', eye: 'glow' },
  sp_thornwild_dusk: { ear: 'curl', eye: 'lens' },
  sp_solarcrest_dusk: { ear: 'horn', eye: 'flame' },
  sp_moonlace_dusk: { ear: 'pointy', eye: 'star' },
  sp_nebulashade_dusk: { ear: 'tall', eye: 'glow' },
  sp_aurorawing_dusk: { ear: 'curl', eye: 'lens' },
  sp_novadrift_dusk: { ear: 'horn', eye: 'flame' },
  sp_quantumbend_dusk: { ear: 'pointy', eye: 'star' },
  sp_hollowborn_dusk: { ear: 'tall', eye: 'glow' },
  sp_familiar_dusk: { ear: 'curl', eye: 'lens' },
  sp_rustic_dusk: { ear: 'horn', eye: 'flame' },
  sp_verdant_dusk: { ear: 'pointy', eye: 'star' },
  sp_refined_dusk: { ear: 'tall', eye: 'glow' },
  sp_distinguished_dusk: { ear: 'curl', eye: 'lens' },
  sp_enchanted_dusk: { ear: 'horn', eye: 'flame' },
  sp_champion_dusk: { ear: 'pointy', eye: 'star' },
  sp_exalted_dusk: { ear: 'tall', eye: 'glow' },
  sp_draconic_dusk: { ear: 'curl', eye: 'lens' },
  sp_forgotten_dusk: { ear: 'horn', eye: 'flame' },
  sp_primeval_dusk: { ear: 'pointy', eye: 'star' },
  sp_volcanic_dusk: { ear: 'tall', eye: 'glow' },
  sp_glacial_dusk: { ear: 'curl', eye: 'lens' },
  sp_tidal_dusk: { ear: 'horn', eye: 'flame' },
  sp_stormborn_dusk: { ear: 'pointy', eye: 'star' },
  sp_autumnal_dusk: { ear: 'tall', eye: 'glow' },
  sp_bloomheart_dusk: { ear: 'curl', eye: 'lens' },
  sp_elderwood_dusk: { ear: 'horn', eye: 'flame' },
  sp_skybound_dusk: { ear: 'pointy', eye: 'star' },
  sp_windwalker_dusk: { ear: 'tall', eye: 'glow' },
  sp_runic_dusk: { ear: 'curl', eye: 'lens' },
  sp_spiritbound_dusk: { ear: 'horn', eye: 'flame' },
  sp_relic_dusk: { ear: 'pointy', eye: 'star' },
  sp_sacred_dusk: { ear: 'tall', eye: 'glow' },
  sp_noble_dusk: { ear: 'curl', eye: 'lens' },
  sp_royal_dusk: { ear: 'horn', eye: 'flame' },
  sp_imperial_dusk: { ear: 'pointy', eye: 'star' },
  sp_sovereign_dusk: { ear: 'tall', eye: 'glow' },
  sp_infinite_dusk: { ear: 'curl', eye: 'lens' },
  sp_astral_dusk: { ear: 'horn', eye: 'flame' },
  sp_nebular_dusk: { ear: 'pointy', eye: 'star' },
  sp_galactic_dusk: { ear: 'tall', eye: 'glow' },
  sp_universal_dusk: { ear: 'curl', eye: 'lens' },
  sp_multiversal_dusk: { ear: 'horn', eye: 'flame' },
  sp_dimensional_dusk: { ear: 'pointy', eye: 'star' },
  sp_paradox_dusk: { ear: 'tall', eye: 'glow' },
  sp_singularity_dusk: { ear: 'curl', eye: 'lens' },

};

/* A generated dusk, dawn or gloam sibling wears the same ears and eyes as its
   base: it is the same family at another hour, not a new face. */
SPRITE_PUFFLE_FAMILY.forEach((row) => {
  if (!row || !/_dusk$|_dawn$|_gloam$|_starlit$/.test(String(row.key)) || window.SPRITE_PUFFLE_FACES[row.key]) return;
  const base = window.SPRITE_PUFFLE_FACES[String(row.key).replace(/_dusk$|_dawn$|_gloam$|_starlit$/, '')];
  window.SPRITE_PUFFLE_FACES[row.key] = base ? { ...base } : { ear: 'tuft', eye: 'sparkle' };
});

/* Named hybrids for the Sprite Puffle breeds. Each of the five event and arcade
   breeds pairs with a founding breed and with an existing wave, and the six
   founding breeds that had no pair get one with an existing wave too, so every
   member of the family is reachable from the wider breeder codex. */
const SPRITE_PUFFLE_FAMILY_HYBRIDS = {
  /* The six ultra-rare hybrids: two elemental families breed into one named
     hybrid species. Pairs are written in the sorted order `pairKey` uses. */
  'sp_fire+sp_lightning': 'Plasma Puffle',
  'sp_ice+sp_water': 'Frostwave Puffle',
  'sp_light+sp_nature': 'Bloomlight Puffle',
  'sp_crystal+sp_shadow': 'Void Crystal Puffle',
  'sp_earth+sp_nature': 'Titanroot Puffle',
  'sp_air+sp_lightning': 'Storm Puffle',
  'sp_dragon+ember': 'Emberhoard Dragon',
  'sp_unicorn+bloom': 'Prismbloom Unicorn',
  'sp_kitsune+dusk': 'Moonlit Kitsune',
  'sp_phoenix+radiant': 'Sunflare Phoenix',
  'sp_leviathan+tide': 'Deepcrown Leviathan',
  'sp_seraph+angel': 'Halo Seraph',
  'sp_admin+sp_sprite': 'Root Puffle',
  'sp_festival+sp_blossom': 'Lantern Blossom',
  'sp_retro+sp_frost': 'Pixel Frost',
  'sp_meme+sp_dream': 'Meme Dream',
  'sp_showcase+sp_rainbow': 'Showcase Rainbow',
  'sp_admin+arcadebot': 'Console Arcade',
  'sp_festival+lanternlop': 'Festival Lantern',
  'sp_retro+pixelinvader': 'Pixel Retro',
  'sp_meme+ohiocat': 'Meme Cat',
  'sp_showcase+sitcomcat': 'Studio Sitcom',
  'sp_sunbeam+radiant': 'Sunreach Radiant',
  'sp_moonmist+dusk': 'Moonlit Dusk',
  'sp_forest+bloom': 'Deeproot Bloom',
  'sp_bubble+tide': 'Bubble Tide',
  'sp_storm+volt': 'Storm Volt',
  'sp_ancient+angel': 'Ancient Halo',
};
if (typeof HYBRID_NAMES !== 'undefined') Object.assign(HYBRID_NAMES, SPRITE_PUFFLE_FAMILY_HYBRIDS);

/* Favourite things. Every puffle — family, coat, breed or creature — keeps a
   stable set of comforts: what it eats, drinks, treats itself to, plays with,
   and the corner of the Hollow it calls home. Games also name the real minigame
   they point at, so finishing that minigame is worth extra for the puffle. The picks are hashed from the
   puffle's own look key, so they never change for that puffle, and two coats of
   one species want different things. Foods and drinks come from the real
   pantry, so feeding a favourite is a care choice rather than a label. */
const PUFFLE_TOYS = [
  { name: 'Plush Star', icon: '🧸' },
  { name: 'Moss Yo-yo', icon: '🪀' },
  { name: 'Squish Ball', icon: '🎾' },
  { name: 'Wind Kite', icon: '🪁' },
  { name: 'Pebble Puzzle', icon: '🧩' },
  { name: 'Twig Boomerang', icon: '🪃' },
  { name: 'Balloon Bud', icon: '🎈' },
  { name: 'Spark Wand', icon: '🪄' },
  { name: 'Yarn Tangle', icon: '🧶' },
  { name: 'Pond Frisbee', icon: '🥏' },
  { name: 'Acorn Drum', icon: '🪘' },
  { name: 'Shell Rattle', icon: '🐚' },
  { name: 'Honey Dipper', icon: '🥄' },
  { name: 'Marshmallow Stack', icon: '🍡' },
  { name: 'Squish Cube', icon: '🟪' },
  { name: 'Ice Cube Tumbler', icon: '🧊' },
];

const PUFFLE_GAMES = [
  { name: 'Bubble Bounce', icon: '🫧', game: 'nectar' },
  { name: 'Leaf Drift', icon: '🍃', game: 'pulse' },
  { name: 'Pebble Stack', icon: '🪨', game: 'match' },
  { name: 'Hide-and-Puff', icon: '🫥', game: 'copycat' },
  { name: 'Hum-Along', icon: '🎵', game: 'copycat' },
  { name: 'Spin-and-Flop', icon: '🌀', game: 'pulse' },
  { name: 'Puddle Hop', icon: '🐾', game: 'catch' },
  { name: 'Bell Chase', icon: '🔔', game: 'catch' },
  { name: 'Cloud Gaze', icon: '☁️', game: 'match' },
  { name: 'Burrow Dive', icon: '🕳️', game: 'dig' },
  { name: 'Snow Roll', icon: '⛄', game: 'pulse' },
  { name: 'Star Counting', icon: '🌟', game: 'match' },
];

/* The little spot inside a biome that belongs to one puffle. */
const PUFFLE_NOOKS = [
  'the mossy stones by the north brook',
  'a hollow under the oldest fern',
  'the warm flat rock above the tidepools',
  'the second shelf of the cloud cupboard',
  'the quiet corner behind the forge',
  'a nest of borrowed scarves',
  'the lantern post at the meadow gate',
  'a snowdrift shaped like a sofa',
  'the echo spot in the crystal cave',
  'the sweet-shop windowsill',
  'the conservatory sunbeam',
  'the tall grass past the savanna fence',
  'a burrow lined with moonberry leaves',
  'the hollow log where the fireflies gather',
];

/* Last resort for a sprite with no family row and no Hollow scene: one
   biome name each, so every entry has the same chance of being picked. */
const PUFFLE_BIOMES = [
  'Meadow', 'Moonlit', 'Tidal', 'Arcade', 'Aurora', 'Cavern',
  'Ember', 'Sugar', 'Dream', 'Reef', 'Savanna',
];

const PUFFLE_FOOD_CATEGORIES = ['produce', 'meal', 'veg', 'meat'];
const PUFFLE_DRINK_CATEGORIES = ['drink'];
const PUFFLE_TREAT_CATEGORIES = ['dessert', 'treat'];

function puffleComfortsHash(text) {
  let hash = 2166136261;
  const value = String(text || 'puffle');
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function puffleFamilyRowFor(sprite) {
  if (!sprite) return null;
  const rows = typeof SPRITE_PUFFLE_FAMILY !== 'undefined' ? SPRITE_PUFFLE_FAMILY : [];
  return rows.find((row) => (sprite.element && (row.key === sprite.element || row.element === sprite.element))
    || (sprite.breed && row.key === sprite.breed)) || null;
}

/* Scenes where this puffle thrives: the family's own homes first, then any
   Hollow scene that lists its element. Habitats name a scene, and biomes
   register themselves into SCENES, so `starlit` (Starfall Basin) resolves as
   readily as `night` does. */
function puffleHomeScenes(sprite, row) {
  if (typeof SCENES === 'undefined') return [];
  const listed = row && Array.isArray(row.habitats) ? row.habitats.filter((key) => SCENES[key]) : [];
  if (listed.length) return listed;
  const element = sprite && sprite.element;
  if (!element) return [];
  return Object.keys(SCENES).filter((key) => (SCENES[key].species || []).includes(element));
}

function pufflePantryIds(categories) {
  return FOOD_KEYS.filter((id) => FOODS[id] && !FOODS[id].rebirth && categories.includes(FOODS[id].cat));
}

function puffleComfortsFor(sprite) {
  if (!sprite || sprite.stage === 'egg') return null;
  const row = puffleFamilyRowFor(sprite);
  /* Look keys are the puffle's identity: a coat or creature form first, then
     the element family, and only then the breed (a generic 'puff' breed would
     otherwise give every family the same favourites). */
  const key = String(sprite.puffleVariant || sprite.form || sprite.element || sprite.breed || 'puffle');
  /* Every field gets its own salt. Without one the twelve toys and twelve games
     would share a hash and land on the same index, so a puffle's toy and game
     would always be the matching pair. */
  const pick = (list, salt) => list[puffleComfortsHash(`${key}#${salt}`) % list.length];
  const foods = pufflePantryIds(PUFFLE_FOOD_CATEGORIES);
  const drinks = pufflePantryIds(PUFFLE_DRINK_CATEGORIES);
  const treats = pufflePantryIds(PUFFLE_TREAT_CATEGORIES);
  if (!foods.length || !drinks.length || !treats.length) return null;
  /* Its dish is the most specific thing that names one: the form, then the
     breed's temperament, then the family's `likes`. isFavoriteFood reads this
     one list, so the sheet and the feeding bonus cannot disagree. */
  const traits = BREED_TRAITS[sprite.breed] || null;
  const form = sprite.form && typeof EVOLUTION_FORMS !== 'undefined' ? EVOLUTION_FORMS[sprite.form] : null;
  const named = row && row.likes ? FOOD_KEYS.find((id) => FOODS[id].name === String(row.likes)) : null;
  const foodId = [form && form.favorite, traits && traits.favorite].find((id) => id && FOODS[id])
    || named
    || pick(foods, 'food');
  const scenes = puffleHomeScenes(sprite, row);
  const sceneKey = scenes.length ? scenes[puffleComfortsHash(`${key}#scene`) % scenes.length] : null;
  const namedToy = row && row.favoriteToy
    ? PUFFLE_TOYS.find((toy) => toy.name === row.favoriteToy)
    : null;
  const namedGame = row && row.favoriteGame
    ? PUFFLE_GAMES.find((game) => game.name === row.favoriteGame)
    : null;
  const item = (id) => ({ id, name: FOODS[id].name, icon: FOODS[id].emoji });
  return {
    food: item(foodId),
    drink: item(pick(drinks, 'drink')),
    treat: item(pick(treats, 'treat')),
    /* A family that names a favourite toy always brings that one. */
    toy: namedToy || pick(PUFFLE_TOYS, 'toy'),
    /* A family that names a favourite game always plays that one. */
    game: namedGame || pick(PUFFLE_GAMES, 'game'),
    /* The family names its habitat; a scene can supply one; the table is last. */
    biome: (row && row.habitatLabel) || (sceneKey && SCENES[sceneKey] ? SCENES[sceneKey].habitat : pick(PUFFLE_BIOMES, 'biome')),
    scenes: scenes.map((scene) => SCENES[scene].name),
    nook: pick(PUFFLE_NOOKS, 'nook'),
  };
}

/* Fetch and the pet minigames ask the comforts table rather than guessing by
   species: the toy a puffle brings to fetch is its own favourite, and the game
   it likes names the real minigame that pays for it (see PUFFLE_GAMES). */
function puffleFetchToy(sprite) {
  const comforts = puffleComfortsFor(sprite);
  return comforts ? comforts.toy : { name: 'Ball', icon: '🎾' };
}
