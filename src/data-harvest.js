/* Fruit & Vegetable Sprite Puffles: the Harvest Garden. Codex-only data. */

const HARVEST_ELEMENTS = ['Nature', 'Water', 'Fire', 'Earth', 'Air', 'Light', 'Shadow', 'Arcane', 'Cosmic'];

const HARVEST_TIERS = [
  { key: 'sprout', name: 'Sprout Puffles', level: 1, glow: '#86EFAC', form: 'Cute, round, fluffy fruit-and-vegetable spirits.', blurb: 'The first stirrings of the garden: small, sweet and impossibly proud of their leaves.' },
  { key: 'garden', name: 'Garden Puffles', level: 10, glow: '#4ADE80', form: 'Larger bodies with leaves, flowers, vines and magical energy.', blurb: 'Their leaves unfurl and their fruit ripens into real magic.' },
  { key: 'ancient', name: 'Ancient Puffles', level: 25, glow: '#FBBF24', form: 'Ancient armor, runes, glowing seeds and powerful elemental effects.', blurb: 'Runes climb their stems and their seeds remember older harvests.' },
  { key: 'elder', name: 'Elder Harvest Puffles', level: 50, glow: '#F97316', form: 'Majestic kings, queens, guardians and mystical harvest spirits.', blurb: 'The garden crowns them. They carry whole orchards on their backs.' },
  { key: 'celestial', name: 'Celestial Harvest Puffles', level: 75, glow: '#A78BFA', form: 'Stars, galaxies, cosmic vines, heavenly wings and auroras.', blurb: 'Their roots reach into constellations and their blossoms open in space.' },
  { key: 'mythic', name: 'Hollow Mythics', level: 100, glow: '#F0ABFC', form: 'Reality-bending divine beings with legendary auras and entrances.', blurb: 'They do not grow in gardens. Gardens grow around them.' },
];

function harvestRow(key, name, icon, tier, elements, hp, atk, def, speed, passive, skills, ultimate, familiar, familiarRarity, lore, palette, extra = {}) {
  return { key, name, icon, tier, elements, hp, atk, def, speed, passive, skills, ultimate, familiar, familiarRarity, lore, palette, ...extra };
}

const HARVEST_SPECIES = [
  // Tier 1 — Sprout
  harvestRow('berry', 'Berry Puff', '🍓', 'sprout', ['Nature'], 80, 15, 10, 'High', 'Small HP regeneration each turn.',
    ['Sweet Bounce', 'Berry Burst'], null, 'Ladybug Sprite', 'Common',
    'A strawberry spirit that bounces before it walks. Its seeds are its freckles and it is very proud of them.',
    ['#FB7185', '#FFE4E6', '#9F1239', '#FDE68A', '#FECDD3']),
  harvestRow('carrot', 'Carrot Puff', '🥕', 'sprout', ['Earth'], 95, 18, 12, 'High', 'Increased movement speed.',
    ['Root Jab', 'Vitamin Rush'], null, 'Bunny Spirit', 'Rare',
    'A carrot with somewhere to be. It digs small tunnels for fun and leaves them for the garden mice.',
    ['#FB923C', '#FFEDD5', '#9A3412', '#84CC16', '#FED7AA']),
  harvestRow('lemon', 'Lemon Puff', '🍋', 'sprout', ['Light'], 75, 20, 8, 'Very high', 'Chance to blind enemies.',
    ['Citrus Spark', 'Zesty Flash'], null, 'Sunfire Bee', 'Common',
    'Sour on the outside, unbearably bright on the inside. It hums when it is happy and sparks when it is not.',
    ['#FDE047', '#FEFCE8', '#A16207', '#F59E0B', '#FEF08A']),
  harvestRow('apple', 'Apple Sprout', '🍎', 'sprout', ['Nature'], 85, 16, 11, 'Medium', 'Heals 1% HP whenever an ally acts.',
    ['Seed Toss', 'Crisp Guard'], null, 'Garden Mouse', 'Common',
    'The classic orchard starter. Its leaf is always slightly askew and it refuses to fix it.',
    ['#EF4444', '#FEE2E2', '#7F1D1D', '#22C55E', '#FECACA']),
  harvestRow('tomato', 'Tomato Tot', '🍅', 'sprout', ['Nature', 'Water'], 78, 17, 9, 'High', 'Water skills splash to a second target.',
    ['Splash Pellet', 'Vine Snap'], null, 'Honey Bee', 'Common',
    'Technically a fruit and loudly insistent about it. It keeps a tiny watering can it cannot lift.',
    ['#F87171', '#FFE4E6', '#991B1B', '#4ADE80', '#FECACA']),
  harvestRow('dragonfruit', 'Dragonfruit Drake', '🐉', 'sprout', ['Nature', 'Arcane'], 90, 22, 9, 'High', 'First hit each battle deals bonus scale damage.',
    ['Scale Spark', 'Pitaya Pulse'], null, 'Pitaya Wisp', 'Rare',
    'A tiny pink dragon that grew out of a cactus. It hoards seeds instead of gold and guards them fiercely.',
    ['#F472B6', '#FDF2F8', '#831843', '#22D3EE', '#FBCFE8'], { dragon: true }),

  // Tier 2 — Garden
  harvestRow('berryguard', 'Berry Guardian', '🍓', 'garden', ['Nature'], 240, 45, 40, 'High', 'Natural Recovery: heals 3% HP each turn.',
    ['Berry Bulwark', 'Sweet Regen', 'Thorn Volley'], null, 'Ladybug Knight', 'Rare',
    'The Berry Puff that stood between the frost and the flowerbed, and has never let anyone forget it.',
    ['#F43F5E', '#FFE4E6', '#881337', '#FBBF24', '#FDA4AF']),
  harvestRow('rootwarden', 'Root Warden', '🥕', 'garden', ['Earth'], 280, 50, 48, 'Medium', 'Deep Roots: cannot be knocked back.',
    ['Root Cage', 'Carrot Lance', 'Earthbound'], null, 'Bunny Spirit', 'Rare',
    'It planted itself at the garden gate one winter and simply refused to move. The gate grew around it.',
    ['#F97316', '#FFEDD5', '#7C2D12', '#65A30D', '#FDBA74']),
  harvestRow('citrusmage', 'Citrus Mage', '🍋', 'garden', ['Light', 'Arcane'], 210, 60, 35, 'Very high', 'Refraction: light skills pierce one shield.',
    ['Citrus Beam', 'Zest Ward', 'Sunspot'], null, 'Sunfire Bee', 'Rare',
    'It learned magic by staring at the sun until the sun blinked. Nobody is sure that is how it works.',
    ['#FACC15', '#FEFCE8', '#854D0E', '#A855F7', '#FEF08A']),
  harvestRow('melonsquire', 'Melon Squire', '🍈', 'garden', ['Water'], 260, 48, 42, 'Medium', 'Waterlogged: water damage is reduced by 15%.',
    ['Melon Roll', 'Rind Shield', 'Juice Jet'], null, 'River Turtle', 'Rare',
    'A round, cheerful squire that rolls into battle and apologises to everyone it knocks over.',
    ['#4ADE80', '#ECFDF5', '#166534', '#38BDF8', '#BBF7D0']),
  harvestRow('pepperpugilist', 'Pepper Pugilist', '🌶️', 'garden', ['Fire'], 230, 62, 34, 'High', 'Spicy Guard: attackers take small fire damage.',
    ['Ember Jab', 'Capsaicin Combo', 'Smoke Step'], null, 'Magma Salamander', 'Epic',
    'A chili that boxes shadows in the greenhouse at dawn. It has never lost, mostly because it fights alone.',
    ['#DC2626', '#FEE2E2', '#7F1D1D', '#F97316', '#FECACA']),

  // Tier 3 — Ancient
  harvestRow('melonkeeper', 'Melon Keeper', '🍉', 'ancient', ['Water', 'Nature'], 520, 120, 100, 'Medium', 'Seed Vault: starts battle with a shield.',
    ['Hydration Wave', 'Melon Shield', 'Seed Barrage'], 'Tidal Harvest', 'River Turtle', 'Rare',
    'It keeps the garden water clean and the seeds counted. There are exactly nine hundred and twelve seeds. Do not ask again.',
    ['#22C55E', '#F0FDF4', '#14532D', '#F43F5E', '#BBF7D0']),
  harvestRow('cornsentinel', 'Corn Sentinel', '🌽', 'ancient', ['Earth', 'Light'], 560, 115, 115, 'Medium', 'Golden Husk: +20% defense at full HP.',
    ['Golden Husk Armor', 'Harvest Beam', 'Field Blessing'], 'Golden Field', 'Prairie Hawk', 'Rare',
    'A cornstalk knight that has stood the same watch for three hundred harvests. Its husk armor is real.',
    ['#FACC15', '#FEFCE8', '#854D0E', '#84CC16', '#FEF08A']),
  harvestRow('aubergine', 'Aubergine Phantom', '🍆', 'ancient', ['Shadow', 'Nature'], 480, 140, 90, 'High', 'Nightshade Veil: enemies miss 10% more often.',
    ['Nightshade Mist', 'Purple Pulse', 'Phantom Vine'], 'Umbral Harvest', 'Shadow Bat', 'Epic',
    'It only grows in the dark rows behind the shed. The other vegetables say it is not there. It is always there.',
    ['#7C3AED', '#EDE9FE', '#4C1D95', '#84CC16', '#C4B5FD']),
  harvestRow('watermelonwyrm', 'Watermelon Wyrm', '🐉', 'ancient', ['Water', 'Nature'], 600, 135, 105, 'Medium', 'Rind Armor: takes 10% less physical damage.',
    ['Rind Coil', 'Seed Cannon', 'Torrent Tail'], 'Melon Meteor', 'River Turtle', 'Rare',
    'A river dragon wearing a watermelon as a shell. It is very proud of the shell. It grew it itself.',
    ['#16A34A', '#F0FDF4', '#14532D', '#FB7185', '#86EFAC'], { dragon: true }),
  harvestRow('pumpkinknight', 'Pumpkin Knight', '🎃', 'ancient', ['Earth', 'Shadow'], 540, 125, 120, 'Low', 'Lantern Glow: allied accuracy rises in darkness.',
    ['Lantern Guard', 'Gourd Slam', 'Ember Carve'], 'Harvest Moon', 'Shadow Bat', 'Epic',
    'It carved its own face and has been trying new expressions since. The current one is called "resolute".',
    ['#F97316', '#FFF7ED', '#7C2D12', '#A855F7', '#FED7AA']),

  // Tier 4 — Elder Harvest
  harvestRow('pineapple', 'Pineapple Monarch', '🍍', 'elder', ['Fire', 'Nature'], 1200, 280, 220, 'Medium', 'Harvest King\'s Blessing: allies gain +20% HP and +15% defense.',
    ['Crown of Thorns', 'Tropical Inferno', 'Royal Regrowth'], 'Sun Crown', 'Volcano Toucan', 'Legendary',
    'A crowned pineapple that rules the greenhouse by decree and by being extremely difficult to hug.',
    ['#F59E0B', '#FFFBEB', '#78350F', '#22C55E', '#FDE68A']),
  harvestRow('shroom', 'Mystic Shroom Puff', '🍄', 'elder', ['Arcane'], 1050, 300, 200, 'High', 'Spore Network: skills cost 10% less.',
    ['Spore Storm', 'Dream Bloom', 'Ancient Wisdom'], 'Mycelium Mind', 'Glowcap Fairy', 'Epic',
    'It remembers every dream ever dreamed in the garden, including yours, and it will bring them up later.',
    ['#C084FC', '#FAF5FF', '#581C87', '#F0ABFC', '#E9D5FF']),
  harvestRow('avocado', 'Avocado Titan', '🥑', 'elder', ['Earth', 'Life'], 1500, 260, 290, 'Low', 'Heartseed: redirects 15% of damage taken by allies to itself.',
    ['Green Fortress', 'Heartseed Pulse', 'Nature Protection'], 'Grove Colossus', 'Emerald Sloth', 'Epic',
    'A gentle giant with a stone for a heart and the patience of an entire orchard. It naps standing up.',
    ['#65A30D', '#F7FEE7', '#365314', '#FBBF24', '#D9F99D']),
  harvestRow('chilidragon', 'Chili Dragon', '🌶️', 'elder', ['Fire', 'Arcane'], 1150, 330, 210, 'High', 'Scoville Aura: burns attackers for 3% HP.',
    ['Scoville Lash', 'Ember Wings', 'Dragon Pepper'], 'Capsaicin Comet', 'Magma Salamander', 'Legendary',
    'A dragon the size of a pepper with a temper the size of a volcano. Its sneeze is a weather event.',
    ['#B91C1C', '#FEE2E2', '#7F1D1D', '#F59E0B', '#FCA5A5'], { dragon: true }),
  harvestRow('grapedrake', 'Grapevine Drake', '🍇', 'elder', ['Nature', 'Arcane'], 1250, 300, 230, 'Medium', 'Vintage Bloom: healing also grants a small shield.',
    ['Vine Whip', 'Grape Volley', 'Draconic Bloom'], 'Vintage Breath', 'Storm Griffin', 'Legendary',
    'A small, wine-purple drake that ferments sunlight into magic and insists every year is a good year.',
    ['#8B5CF6', '#F5F3FF', '#4C1D95', '#22C55E', '#DDD6FE'], { dragon: true }),

  // Tier 5 — Celestial Harvest
  harvestRow('constellationgrape', 'Constellation Grape Dragon', '🐉', 'celestial', ['Cosmic'], 2200, 600, 450, 'High', 'Star Vine: every third skill echoes at 50%.',
    ['Galaxy Vine', 'Starfruit Nova', 'Cosmic Harvest', 'Stellar Regeneration'], 'Galactic Vintage', 'Nebula Dragonling', 'Mythic',
    'Its vine grows between stars. Each grape is a small galaxy and each galaxy is, annoyingly, also a grape.',
    ['#6366F1', '#EEF2FF', '#312E81', '#F0ABFC', '#C7D2FE'], { dragon: true }),
  harvestRow('peach', 'Peach Empress', '🍑', 'celestial', ['Light', 'Life'], 2100, 520, 480, 'Medium', 'Blessed Blossom: allies revive once at 20% HP.',
    ['Heavenly Bloom', 'Divine Nectar', 'Peach Paradise', 'Blessed Revival'], 'Celestial Orchard', 'Sakura Phoenix', 'Legendary',
    'She rules the blossom court from a throne of petals and has never once raised her voice. She has never needed to.',
    ['#FDA4AF', '#FFF1F2', '#9F1239', '#FDE68A', '#FECDD3']),
  harvestRow('pepperking', 'Infernal Pepper King', '🔥', 'celestial', ['Fire'], 2300, 680, 420, 'High', 'Infernal Crown: fire damage ignores 20% defense.',
    ['Hellfire Seeds', 'Volcano Burst', 'Crimson Wrath', 'Scoville Cataclysm'], 'Pepper Hell', 'Magma Salamander', 'Legendary',
    'The first pepper to be crowned, and the last one anyone argues with. Its throne is a volcano that apologised first.',
    ['#EF4444', '#FEF2F2', '#7F1D1D', '#F97316', '#FCA5A5']),
  harvestRow('starapple', 'Star Apple Dragon', '🐉', 'celestial', ['Cosmic', 'Light'], 2400, 640, 470, 'High', 'Gravity Orchard: enemies are slowed each turn.',
    ['Starfall Bite', 'Apple Nova', 'Comet Core', 'Gravity Orchard'], 'Cosmic Crisp', 'Nebula Dragonling', 'Mythic',
    'An apple that fell upward, kept going, and came back as a dragon. The stem is still attached.',
    ['#EF4444', '#FEF2F2', '#7F1D1D', '#FDE047', '#FECACA'], { dragon: true }),

  // Tier 6 — Hollow Mythics
  harvestRow('worldtree', 'Worldtree Apple Puff', '🌳', 'mythic', ['Nature', 'Light', 'Arcane'], 2600, 700, 650, 'Medium', 'All allies regenerate HP every turn.',
    ['Genesis Orchard', 'Eternal Harvest', 'Life Blossom', 'Resurrection Grove', 'World Seed Explosion'], 'World Seed Explosion', 'Ancient Tree Dragon', 'Mythic',
    'The first apple of the first orchard, still growing. Every world tree is a cutting of this one, and it knows it.',
    ['#22C55E', '#F0FDF4', '#14532D', '#FDE68A', '#BBF7D0']),
  harvestRow('hollowpumpkin', 'Hollow Pumpkin Emperor', '🎃', 'mythic', ['Shadow', 'Earth', 'Fire'], 3000, 750, 700, 'Low', 'Automatically summons pumpkin minions.',
    ['Harvest Moon Curse', 'Jack-O-Lantern Legion', 'Nightmare Vines', 'Scarecrow Apocalypse', 'Eternal Autumn'], 'Eternal Autumn', 'Dread Crow King', 'Mythic',
    'It rules the last field of the year, when the light goes orange and the crows stop pretending to be afraid.',
    ['#F97316', '#FFF7ED', '#431407', '#7C3AED', '#FDBA74']),
  harvestRow('rainbowgarden', 'Rainbow Garden Deity', '🌈', 'mythic', HARVEST_ELEMENTS.slice(), 5000, 900, 800, 'Very high',
    'Status immunity · self revival · team healing · elemental conversion · multi-familiar summoning.',
    ['Garden of Eternity', 'Rainbow Blossom Storm', 'Fruit Nova', 'Vegetable Rampart', 'Celestial Harvest', 'Elemental Harmony', 'Infinite Regrowth', 'Cosmic Orchard'],
    'Cosmic Orchard', 'Star Apple Dragon', 'Mythic',
    'The garden itself, awake. It holds every fruit, every vegetable, every season and every colour at once, and it thinks you should eat something.',
    ['#F0ABFC', '#FDF4FF', '#6B21A8', '#4ADE80', '#E9D5FF'],
    { rainbow: true, familiars: ['Star Apple Dragon', 'Celestial Tomato Phoenix', 'Crystal Strawberry Unicorn', 'Ancient Pumpkin Titan', 'Golden Corn Griffin'], passiveList: ['Status immunity', 'Self revival', 'Team healing', 'Elemental conversion', 'Multi-familiar summoning'] }),
];

const HARVEST_FAMILIARS = [
  { name: 'Ladybug Sprite', rarity: 'Common', icon: '🐞' }, { name: 'Garden Mouse', rarity: 'Common', icon: '🐭' },
  { name: 'Honey Bee', rarity: 'Common', icon: '🐝' }, { name: 'Pitaya Wisp', rarity: 'Rare', icon: '✨' },
  { name: 'Bunny Spirit', rarity: 'Rare', icon: '🐰' }, { name: 'River Turtle', rarity: 'Rare', icon: '🐢' },
  { name: 'Prairie Hawk', rarity: 'Rare', icon: '🦅' }, { name: 'Ladybug Knight', rarity: 'Rare', icon: '🐞' },
  { name: 'Crystal Fox', rarity: 'Epic', icon: '🦊' }, { name: 'Glowcap Fairy', rarity: 'Epic', icon: '🍄' },
  { name: 'Emerald Sloth', rarity: 'Epic', icon: '🦥' }, { name: 'Shadow Bat', rarity: 'Epic', icon: '🦇' },
  { name: 'Sakura Phoenix', rarity: 'Legendary', icon: '🌸' }, { name: 'Volcano Toucan', rarity: 'Legendary', icon: '🦜' },
  { name: 'Storm Griffin', rarity: 'Legendary', icon: '🦁' }, { name: 'Magma Salamander', rarity: 'Legendary', icon: '🦎' },
  { name: 'Ancient Tree Dragon', rarity: 'Mythic', icon: '🌳' }, { name: 'Dread Crow King', rarity: 'Mythic', icon: '🐦‍⬛' },
  { name: 'Nebula Dragonling', rarity: 'Mythic', icon: '🌌' }, { name: 'Celestial Tomato Phoenix', rarity: 'Mythic', icon: '🍅' },
  { name: 'Crystal Strawberry Unicorn', rarity: 'Mythic', icon: '🦄' }, { name: 'Golden Corn Griffin', rarity: 'Mythic', icon: '🌽' },
];

const HARVEST_ASCENSION = [
  { step: 1, name: 'Ascension I', cost: '1 Eternal Seed', bonus: '+20% HP and a new passive.' },
  { step: 2, name: 'Ascension II', cost: '5 Eternal Seeds', bonus: 'A new ultimate skill.' },
  { step: 3, name: 'Ascension III', cost: '10 Eternal Seeds', bonus: 'Mythic appearance transformation, cosmic glow and +50% all stats.' },
  { step: 4, name: 'Ascension IV', cost: 'World Boss Trophy', bonus: 'Unlocks the Prismatic Garden Form.' },
  { step: 5, name: 'Ascension V', cost: 'Complete Garden Relic Set', bonus: 'Guardian of the Hollow: five active familiars, exclusive quests, map powers and unique effects.' },
];

const HARVEST_RAINBOW_EGG = {
  name: 'Rainbow Garden Egg',
  icon: '🌈',
  note: 'The rainbow egg holds the whole palette at once. It only answers a keeper whose garden is already awake.',
};

const HARVEST_RULES = [
  'Every seed is free. Nothing in the Harvest Garden is bought with coins.',
  'Tiers unlock as your Keeper level rises: 1, 10, 25, 50, 75 and 100.',
  'Every new Keeper level earns harvest coins, claimed here and paid into your real coin purse.',
  'Each species carries its own elements, stats, passive, skills, ultimate, familiar and lore.',
  'Ascension begins after level 100 Mythic and uses Eternal Seeds, never gold.',
];
