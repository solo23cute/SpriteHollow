/* Sprite Puffles — the Fortnite-flavoured Freebuff collection.

   A second, larger catalogue beside the Puffle Book: 33 named species crossed
   with 23 variants, 759 collectible rows in all. Each row carries its own
   rarity, kingdom, ability, six-stage evolution and mastery track. The data is
   deliberately separate from the boot bundle (see sprite-puffles-loader.js) so
   a 759-row catalogue costs nothing until a keeper opens it. */

const SP_RARITIES = [
  { key: 'common', name: 'Common', stars: 1, chance: 38, color: '#B9C6D4', blurb: 'A friendly face you will meet on your first rift.' },
  { key: 'uncommon', name: 'Uncommon', stars: 2, chance: 22, color: '#58D68D', blurb: 'A little rarer, with a brighter glow around the seams.' },
  { key: 'rare', name: 'Rare', stars: 3, chance: 14, color: '#5DADE2', blurb: 'Uncommon colourways and a signature accessory.' },
  { key: 'epic', name: 'Epic', stars: 4, chance: 9, color: '#AF7AC5', blurb: 'Detailed effects and a personality that fills a room.' },
  { key: 'legendary', name: 'Legendary', stars: 5, chance: 5, color: '#F4D03F', blurb: 'A story worth telling and a crown worth wearing.' },
  { key: 'mythic', name: 'Mythic', stars: 6, chance: 3, color: '#FF7BAC', blurb: 'Older than the Hollow, and twice as dramatic.' },
  { key: 'ancient', name: 'Ancient', stars: 7, chance: 2, color: '#C0392B', blurb: 'Carved from the first rifts, still humming.' },
  { key: 'celestial', name: 'Celestial', stars: 8, chance: 1.4, color: '#7FE3FF', blurb: 'A pocket of night sky with a heartbeat.' },
  { key: 'divine', name: 'Divine', stars: 9, chance: 1, color: '#FFE08A', blurb: 'A radiant guardian with light in its fur.' },
  { key: 'cosmic', name: 'Cosmic', stars: 10, chance: 0.7, color: '#B39DFF', blurb: 'It has seen the edge of the map and waved.' },
  { key: 'infinite', name: 'Infinite', stars: 11, chance: 0.4, color: '#4BE3D0', blurb: 'The same puffle, arriving from every direction at once.' },
  { key: 'nexus', name: 'Nexus', stars: 12, chance: 0.15, color: '#FFB86B', blurb: 'A living crossroads between every realm.' },
];

const SP_VARIANTS = [
  { key: 'normal', name: 'Normal', icon: '⚪', weight: 40, rarity: 0, blurb: 'The original colourway, exactly as it wandered in.' },
  { key: 'shiny', name: 'Shiny', icon: '✨', weight: 12, rarity: 1, blurb: 'A brighter coat with a persistent little sparkle.' },
  { key: 'gold', name: 'Gold', icon: '🟡', weight: 6, rarity: 2, blurb: 'Brushed gold trim and a very smug expression.' },
  { key: 'gummy', name: 'Gummy', icon: '🍬', weight: 5, rarity: 3, blurb: 'Translucent, candy-bright and slightly see-through.' },
  { key: 'quack', name: 'Quack', icon: '🦆', weight: 5, rarity: 2, blurb: 'Every species gets a beak. Nobody knows why.' },
  { key: 'rainbow', name: 'Rainbow', icon: '🌈', weight: 3, rarity: 3, blurb: 'Colour rolls across the body in slow bands.' },
  { key: 'crystal', name: 'Crystal', icon: '🔮', weight: 3, rarity: 2, blurb: 'Clear facets that chime when it hops.' },
  { key: 'neon', name: 'Neon', icon: '💡', weight: 3, rarity: 3, blurb: 'An electric outline that refuses to be ignored.' },
  { key: 'shadow', name: 'Shadow', icon: '🌑', weight: 2.5, rarity: 2, blurb: 'A dusk-dark twin with a violet afterglow.' },
  { key: 'radioactive', name: 'Radioactive', icon: '☢️', weight: 2, rarity: 3, blurb: 'Glows a warning green and does not care.' },
  { key: 'gem', name: 'Gem', icon: '💎', weight: 2, rarity: 4, blurb: 'Cut like a jewel, with bright internal fire.' },
  { key: 'holofoil', name: 'Holofoil', icon: '🪩', weight: 1.8, rarity: 3, blurb: 'A mirror finish that shows a new colour at every angle.' },
  { key: 'galaxy', name: 'Galaxy', icon: '🌌', weight: 1.5, rarity: 4, blurb: 'A private nebula turning slowly under the fur.' },
  { key: 'cube', name: 'Cube', icon: '🧊', weight: 1.5, rarity: 5, blurb: 'A perfectly square friend with impossibly soft corners.' },
  { key: 'diamond', name: 'Diamond', icon: '💠', weight: 1.2, rarity: 4, blurb: 'The hardest, brightest variant in the Hollow.' },
  { key: 'prismatic', name: 'Prismatic', icon: '🔷', weight: 1, rarity: 5, blurb: 'Splits every light source into a fan of colours.' },
  { key: 'corrupted', name: 'Corrupted', icon: '👾', weight: 0.8, rarity: 6, blurb: 'Glitched, stuttering and oddly affectionate.' },
  { key: 'void', name: 'Void', icon: '🕳️', weight: 0.7, rarity: 6, blurb: 'A hole in the world shaped like a friend.' },
  { key: 'celestial', name: 'Celestial', icon: '🌟', weight: 0.6, rarity: 7, blurb: 'Haloed, star-flecked and quietly enormous.' },
  { key: 'cosmic', name: 'Cosmic', icon: '🪐', weight: 0.5, rarity: 9, blurb: 'Orbited by tiny worlds that keep perfect time.' },
  { key: 'divine', name: 'Divine', icon: '👼', weight: 0.4, rarity: 8, blurb: 'Winged and radiant, with a halo that hums.' },
  { key: 'infinite', name: 'Infinite', icon: '♾️', weight: 0.25, rarity: 10, blurb: 'A loop of the same puffle, one step behind itself.' },
  { key: 'nexus', name: 'Nexus', icon: '🌀', weight: 0.12, rarity: 11, blurb: 'A living doorway between all fourteen kingdoms.' },
];

const SP_STAGES = [
  { key: 'baby', name: 'Baby Sprite Puffle', short: 'Baby', need: 0, scale: 0.7 },
  { key: 'sprite', name: 'Sprite Puffle', short: 'Sprite', need: 5, scale: 0.8 },
  { key: 'elite', name: 'Elite Sprite Puffle', short: 'Elite', need: 12, scale: 0.9 },
  { key: 'ascended', name: 'Ascended Sprite Puffle', short: 'Ascended', need: 22, scale: 1.0 },
  { key: 'celestial', name: 'Celestial Sprite Puffle', short: 'Celestial', need: 34, scale: 1.09 },
  { key: 'nexus', name: 'Nexus Sprite Puffle', short: 'Nexus', need: 48, scale: 1.17 },
];

const SP_KINGDOMS = [
  { key: 'water', name: 'Water Kingdom', icon: '🌊', group: 'kingdom', biome: 'tide', body: '#4FC3F7', accent: '#B3E5FC' },
  { key: 'earth', name: 'Earth Kingdom', icon: '🌎', group: 'kingdom', biome: 'stone', body: '#8D6E63', accent: '#C5E1A5' },
  { key: 'fire', name: 'Fire Kingdom', icon: '🔥', group: 'kingdom', biome: 'ember', body: '#FF7043', accent: '#FFD54F' },
  { key: 'sky', name: 'Sky Kingdom', icon: '🌪️', group: 'kingdom', biome: 'gale', body: '#81D4FA', accent: '#E1F5FE' },
  { key: 'dream', name: 'Dream Kingdom', icon: '💭', group: 'kingdom', biome: 'dream', body: '#B39DDB', accent: '#F8BBD0' },
  { key: 'ghost', name: 'Ghost Kingdom', icon: '👻', group: 'kingdom', biome: 'spirit', body: '#B0BEC5', accent: '#E1F5FE' },
  { key: 'demon', name: 'Demon Kingdom', icon: '😈', group: 'kingdom', biome: 'spirit', body: '#C62828', accent: '#FF8A65' },
  { key: 'royal', name: 'Royal Kingdom', icon: '👑', group: 'kingdom', biome: 'spirit', body: '#FFD54F', accent: '#FFFFFF' },
  { key: 'zero', name: 'Zero Point Core', icon: '🌀', group: 'kingdom', biome: 'cosmos', body: '#7C4DFF', accent: '#64FFDA' },
  { key: 'storm', name: 'Storm Kingdom', icon: '⛈️', group: 'kingdom', biome: 'gale', body: '#5C6BC0', accent: '#FFEB3B' },
  { key: 'aura', name: 'Aura Gardens', icon: '🌸', group: 'kingdom', biome: 'dream', body: '#F48FB1', accent: '#C8E6C9' },
  { key: 'boss', name: 'Boss Citadel', icon: '🏰', group: 'kingdom', biome: 'stone', body: '#795548', accent: '#FFAB40' },
  { key: 'grim', name: 'Grim Realm', icon: '💀', group: 'kingdom', biome: 'spirit', body: '#455A64', accent: '#CFD8DC' },
  { key: 'seven', name: 'Seven Sanctuary', icon: '🛡️', group: 'kingdom', biome: 'cosmos', body: '#FFB300', accent: '#FFF8E1' },
  { key: 'prism', name: 'Prism Meadows', icon: '🌈', group: 'realm', biome: 'dream', body: '#CE93D8', accent: '#B2FF59' },
  { key: 'nexus', name: 'Nexus Realm', icon: '🌀', group: 'realm', biome: 'cosmos', body: '#9575CD', accent: '#4DD0E1' },
  { key: 'crystal', name: 'Crystal Peaks', icon: '💎', group: 'realm', biome: 'stone', body: '#4DD0E1', accent: '#E0F7FA' },
  { key: 'twilight', name: 'Twilight Forest', icon: '🌙', group: 'realm', biome: 'spirit', body: '#5E35B1', accent: '#FFCC80' },
  { key: 'meteor', name: 'Meteor Wastes', icon: '☄️', group: 'realm', biome: 'ember', body: '#8D6E63', accent: '#FF7043' },
  { key: 'dragon', name: 'Dragon Highlands', icon: '🐉', group: 'realm', biome: 'ember', body: '#2E7D32', accent: '#AED581' },
  { key: 'cosmos', name: 'Infinite Cosmos', icon: '🌌', group: 'realm', biome: 'cosmos', body: '#283593', accent: '#9FA8DA' },
];

const SP_BIOMES = [
  { key: 'tide', name: 'Tide', icon: '🌊' },
  { key: 'stone', name: 'Stone', icon: '🪨' },
  { key: 'ember', name: 'Ember', icon: '🔥' },
  { key: 'gale', name: 'Gale', icon: '🌬️' },
  { key: 'dream', name: 'Dream', icon: '💭' },
  { key: 'spirit', name: 'Spirit', icon: '👻' },
  { key: 'cosmos', name: 'Cosmos', icon: '🌌' },
];

/* Species table. `traits` is the species' shape language in the art builder:
   two species never share the same trait set. `voice` picks the WebAudio motif. */
const SP_SPECIES = [
  {
    key: 'water', name: 'Water Sprite Puffle', icon: '💧', group: 'core', rarity: 'uncommon', kingdom: 'water',
    body: '#4FC3F7', light: '#E1F5FE', deep: '#0277BD', accent: '#B3E5FC', eye: '#01579B',
    build: 'droplet', traits: ['crest-fin', 'bubbles'], voice: 'water',
    personality: 'Patient · Playful · Always damp',
    lore: 'A ripple that learned to nap. Water Sprite Puffles leave little wet pawprints that dry into tiny hearts.',
    ability: { name: 'Healing Waters', icon: '💧', desc: 'Its bubble shields soak up gloom and slowly mend everyone nearby.' },
  },
  {
    key: 'earth', name: 'Earth Sprite Puffle', icon: '🌎', group: 'core', rarity: 'uncommon', kingdom: 'earth',
    body: '#A1887F', light: '#EFEBE9', deep: '#4E342E', accent: '#8BC34A', eye: '#3E2723',
    build: 'boulder', traits: ['rock-tufts', 'sprout'], voice: 'earth',
    personality: 'Steady · Greedy · Smells of rain',
    lore: 'A very small landslide with a garden on its head. It can feel a lost coin through six floors of stone.',
    ability: { name: 'Treasure Sensing', icon: '🪙', desc: 'Points its nose at buried loot, then grows a crystal to mark the spot.' },
  },
  {
    key: 'fire', name: 'Fire Sprite Puffle', icon: '🔥', group: 'core', rarity: 'uncommon', kingdom: 'fire',
    body: '#FF7043', light: '#FFE0B2', deep: '#BF360C', accent: '#FFD54F', eye: '#4E1A00',
    build: 'flame', traits: ['flame-tuft', 'ember-freckles'], voice: 'fire',
    personality: 'Warm · Reckless · Hums like a kettle',
    lore: 'A campfire that follows you home. It has never once been cold and considers this a personal achievement.',
    ability: { name: 'Flame Burst', icon: '🔥', desc: 'A cheerful little eruption that lights the dark and toasts marshmallows.' },
  },
  {
    key: 'air', name: 'Air Sprite Puffle', icon: '🌪️', group: 'core', rarity: 'uncommon', kingdom: 'sky',
    body: '#B3E5FC', light: '#FFFFFF', deep: '#4FC3F7', accent: '#E1F5FE', eye: '#0277BD',
    build: 'cloud', traits: ['swirl-tuft', 'cloud-puffs'], voice: 'air',
    personality: 'Breezy · Forgetful · Never touches the floor',
    lore: 'A gust with opinions. Air Sprite Puffles drift a hand’s width above the ground and pretend not to notice.',
    ability: { name: 'Flight Boosts', icon: '🪁', desc: 'Lifts heavier friends on a whim and always finds the fastest wind.' },
  },
  {
    key: 'duck', name: 'Duck Sprite Puffle', icon: '🦆', group: 'advanced', rarity: 'rare', kingdom: 'sky',
    body: '#FFE082', light: '#FFFDE7', deep: '#F9A825', accent: '#FF8A65', eye: '#3E2723',
    build: 'orb', traits: ['bill', 'wing-nubs'], voice: 'duck',
    personality: 'Loyal · Loud · Knows one joke',
    lore: 'The team mascot of the Hollow. It has a beak it is very proud of and a quack that can raise morale at fifty paces.',
    ability: { name: 'Happiness Aura', icon: '🦆', desc: 'Team support: everyone nearby gains joy a little faster.' },
  },
  {
    key: 'ghost', name: 'Ghost Sprite Puffle', icon: '👻', group: 'advanced', rarity: 'rare', kingdom: 'ghost',
    body: '#CFD8DC', light: '#FFFFFF', deep: '#78909C', accent: '#B39DDB', eye: '#37474F',
    build: 'wisp', traits: ['sheet-drape', 'wisp-tail'], voice: 'ghost',
    personality: 'Shy · Helpful · Slightly transparent',
    lore: 'A polite haunting. It apologises when it floats through a door and leaves a cool spot on the cushion.',
    ability: { name: 'Invisibility', icon: '👻', desc: 'Vanishes completely, then reappears with a snack it definitely did not steal.' },
  },
  {
    key: 'demon', name: 'Demon Sprite Puffle', icon: '😈', group: 'advanced', rarity: 'epic', kingdom: 'demon',
    body: '#E53935', light: '#FFCDD2', deep: '#7F0000', accent: '#FFB300', eye: '#FFEB3B',
    build: 'bean', traits: ['demon-horns', 'spade-tail'], voice: 'spirit',
    personality: 'Cheeky · Contractual · Steals one sock',
    lore: 'A tiny infernal agent with excellent manners. It honours every deal precisely and always asks for a hug in the fine print.',
    ability: { name: 'Life Steal', icon: '😈', desc: 'Siphons a little energy from gloom and gives it back as shadow energy.' },
  },
  {
    key: 'king', name: 'King Sprite Puffle', icon: '👑', group: 'advanced', rarity: 'legendary', kingdom: 'royal',
    body: '#FFD54F', light: '#FFFDE7', deep: '#F57F17', accent: '#FFFFFF', eye: '#4E342E',
    build: 'orb', traits: ['crown', 'cape', 'scepter'], voice: 'royal',
    personality: 'Regal · Needy · Rules a very small chair',
    lore: 'Born to rule a puddle and doing it beautifully. King Sprite Puffles hold court on the windowsill every morning.',
    ability: { name: 'Leadership Buffs', icon: '👑', desc: 'Royal protection: allies nearby work harder and rest deeper.' },
  },
  {
    key: 'dream', name: 'Dream Sprite Puffle', icon: '💭', group: 'advanced', rarity: 'epic', kingdom: 'dream',
    body: '#B39DDB', light: '#EDE7F6', deep: '#512DA8', accent: '#F8BBD0', eye: '#311B92',
    build: 'cloud', traits: ['nightcap', 'dream-bubbles'], voice: 'dream',
    personality: 'Sleepy · Surreal · Narcoleptic',
    lore: 'It falls asleep mid-sentence and finishes the sentence in your dream. Nobody has ever caught it fully awake.',
    ability: { name: 'Random Magic', icon: '💭', desc: 'Dream loot: each nap produces something small, strange and useful.' },
  },
  {
    key: 'punk', name: 'Punk Sprite Puffle', icon: '🎸', group: 'advanced', rarity: 'rare', kingdom: 'storm',
    body: '#7E57C2', light: '#D1C4E9', deep: '#311B92', accent: '#FF4081', eye: '#212121',
    build: 'bean', traits: ['mohawk', 'guitar'], voice: 'storm',
    personality: 'Loud · Loyal · Cannot whisper',
    lore: 'A three-chord riot in a fur coat. It plays the same song every night and improves it by exactly one note each time.',
    ability: { name: 'Chaos Powers', icon: '🎸', desc: 'Music energy turns any setback into a mosh pit and any room into a venue.' },
  },
  {
    key: 'zero', name: 'Zero Point Sprite Puffle', icon: '🌀', group: 'advanced', rarity: 'ancient', kingdom: 'zero',
    body: '#7C4DFF', light: '#D1C4FF', deep: '#311B92', accent: '#64FFDA', eye: '#00E5FF',
    build: 'sphere', traits: ['zero-ring', 'fracture'], voice: 'cosmos',
    personality: 'Quiet · Impossible · Smells of ozone',
    lore: 'A puffle-shaped hole in reality. Looking at it too long makes your shoelaces arrive before your feet.',
    ability: { name: 'Rift Creation', icon: '🌀', desc: 'Reality bending: opens shortcuts through the Hollow and closes them after you.' },
  },
  {
    key: 'peanut', name: 'Burnt Peanut Sprite Puffle', icon: '🥜', group: 'advanced', rarity: 'mythic', kingdom: 'fire',
    body: '#D4A056', light: '#F5DEB3', deep: '#5D4037', accent: '#3E2723', eye: '#3E2723',
    build: 'peanut', traits: ['shell-ridges', 'burnt-patch'], voice: 'ember',
    personality: 'Crispy · Fatalistic · Weirdly lucky',
    lore: 'Something went very wrong in the toaster and produced a legend. It is burnt, it is beloved, it finds loot.',
    ability: { name: 'Mythic Loot Finding', icon: '🥜', desc: 'Sniffs out mythic loot through smoke, ash and several closed doors.' },
  },
  {
    key: 'striker', name: 'Striker Sprite Puffle', icon: '⚡', group: 'advanced', rarity: 'epic', kingdom: 'storm',
    body: '#FFEB3B', light: '#FFFDE7', deep: '#F57F17', accent: '#4FC3F7', eye: '#212121',
    build: 'bean', traits: ['bolt-crest', 'sport-band'], voice: 'storm',
    personality: 'Fast · Competitive · Hums the anthem',
    lore: 'A puffle that has never lost a race it started. It challenges furniture to sprints and wins those too.',
    ability: { name: 'Lightning Speed', icon: '⚡', desc: 'Moves first in every game and leaves a small thunderclap behind.' },
  },
  {
    key: 'fishy', name: 'Fishy Sprite Puffle', icon: '🐟', group: 'advanced', rarity: 'rare', kingdom: 'water',
    body: '#4DD0E1', light: '#E0F7FA', deep: '#006064', accent: '#FF8A65', eye: '#004D40',
    build: 'teardrop', traits: ['fish-fins', 'bubble-trail'], voice: 'water',
    personality: 'Peaceful · Hungry · Sleeps with eyes open',
    lore: 'A puffle that took up swimming and never came back to shore. It can hold its breath longer than you can hold a grudge.',
    ability: { name: 'Swim Mastery', icon: '🐟', desc: 'Breathes underwater, finds sunken treasure and never gets water in its ears.' },
  },
  {
    key: 'aura', name: 'Aura Sprite Puffle', icon: '✨', group: 'advanced', rarity: 'legendary', kingdom: 'aura',
    body: '#F48FB1', light: '#FCE4EC', deep: '#AD1457', accent: '#B2FF59', eye: '#880E4F',
    build: 'orb', traits: ['orbit-orbs', 'halo-braid'], voice: 'dream',
    personality: 'Serene · Lucky · Slightly glowing',
    lore: 'A soft pink glow that improves the odds of everything nearby. It has never known what it is like to lose a coin flip.',
    ability: { name: 'Luck Bonuses', icon: '🍀', desc: 'Raises the whole party’s luck; rare things simply wander closer.' },
  },
  {
    key: 'boss', name: 'Boss Sprite Puffle', icon: '💪', group: 'advanced', rarity: 'ancient', kingdom: 'boss',
    body: '#8D6E63', light: '#D7CCC8', deep: '#3E2723', accent: '#FFAB40', eye: '#FF7043',
    build: 'tank', traits: ['armor-plates', 'shoulder-pads'], voice: 'earth',
    personality: 'Huge · Gentle · Takes up the doorway',
    lore: 'A raid boss who retired to open a bakery. It still has three health bars and uses them all on soufflés.',
    ability: { name: 'Massive Stat Scaling', icon: '💪', desc: 'Grows stronger the longer a fight lasts, then shares the surplus.' },
  },
  {
    key: 'grim', name: 'Grim Reaper Sprite Puffle', icon: '💀', group: 'advanced', rarity: 'ancient', kingdom: 'grim',
    body: '#546E7A', light: '#CFD8DC', deep: '#263238', accent: '#B0BEC5', eye: '#FFEB3B',
    build: 'wisp', traits: ['hood', 'scythe'], voice: 'ghost',
    personality: 'Polite · Punctual · Surprisingly good at chess',
    lore: 'It collects souls the way other puffles collect pebbles, then releases them somewhere nicer. Very professional.',
    ability: { name: 'Soul Collection', icon: '💀', desc: 'Gathers lost spirits and turns each one into a small, warm light.' },
  },
  {
    key: 'seven', name: 'Seven Sprite Puffle', icon: '🛡️', group: 'advanced', rarity: 'ancient', kingdom: 'seven',
    body: '#FFB300', light: '#FFF8E1', deep: '#E65100', accent: '#4FC3F7', eye: '#3E2723',
    build: 'orb', traits: ['seven-mask', 'seven-dots'], voice: 'royal',
    personality: 'Watchful · Cryptic · Counts everything',
    lore: 'The seventh guardian of the sanctuary. It has been counting the same seven stars for a very long time.',
    ability: { name: 'Ancient Guardian Powers', icon: '🛡️', desc: 'Wards a whole collection and remembers every keeper who ever visited.' },
  },
  {
    key: 'batman', name: 'Batman Sprite Puffle', icon: '🦇', group: 'seasonal', rarity: 'legendary', kingdom: 'ghost',
    body: '#37474F', light: '#90A4AE', deep: '#102027', accent: '#FFEB3B', eye: '#FFFFFF',
    build: 'bean', traits: ['bat-ears', 'cape', 'utility-belt'], voice: 'spirit',
    personality: 'Brooding · Prepared · Absolutely a puffle',
    lore: 'A nocturnal puffle with a utility belt full of snacks for every occasion. It refuses to explain the ears.',
    ability: { name: 'Detective Sense', icon: '🦇', desc: 'Finds what is missing, then vanishes before anyone can say thank you.' },
  },
  {
    key: 'llama', name: "Lootin' Llama Sprite Puffle", icon: '🦙', group: 'seasonal', rarity: 'legendary', kingdom: 'aura',
    body: '#FFCC80', light: '#FFF3E0', deep: '#EF6C00', accent: '#8D6E63', eye: '#3E2723',
    build: 'llama', traits: ['long-ears', 'scarf', 'supply-pack'], voice: 'earth',
    personality: 'Smug · Generous · Spits only when deserved',
    lore: 'It arrives with a crate, a grin and a suspiciously good selection. Nobody knows where the crate comes from.',
    ability: { name: 'Cargo Luck', icon: '📦', desc: 'Every delivery contains one extra item, usually the one you needed.' },
  },
  {
    key: 'peely', name: 'Peeky Peely Sprite Puffle', icon: '🍌', group: 'seasonal', rarity: 'mythic', kingdom: 'prism',
    body: '#FFEB3B', light: '#FFFDE7', deep: '#F9A825', accent: '#8BC34A', eye: '#3E2723',
    build: 'banana', traits: ['peel-hat', 'peel-body'], voice: 'duck',
    personality: 'Slippery · Cheerful · Always slightly peeled',
    lore: 'Half puffle, half banana, completely unbothered. It leaves a trail of peels that somehow always cushion a fall.',
    ability: { name: 'Peel Power', icon: '🍌', desc: 'Turns any slip into a shortcut and any banana into a friend.' },
  },
  {
    key: 'wick', name: 'John Wick Sprite Puffle', icon: '🔫', group: 'seasonal', rarity: 'legendary', kingdom: 'grim',
    body: '#263238', light: '#78909C', deep: '#000000', accent: '#B0BEC5', eye: '#FFEB3B',
    build: 'bean', traits: ['suit', 'tie', 'pencil'], voice: 'storm',
    personality: 'Focused · Polite · Extremely serious',
    lore: 'A puffle in a very good suit. It has a pencil, a plan and absolutely no patience for anyone who hurts its friends.',
    ability: { name: 'Focus', icon: '✏️', desc: 'Never misses a target, a detail or an appointment.' },
  },
  {
    key: 'ironmouse', name: 'Ironmouse Sprite Puffle', icon: '🎀', group: 'seasonal', rarity: 'mythic', kingdom: 'storm',
    body: '#F8BBD0', light: '#FCE4EC', deep: '#AD1457', accent: '#7C4DFF', eye: '#4A148C',
    build: 'orb', traits: ['mouse-ears', 'heart-bow', 'mic'], voice: 'dream',
    personality: 'Chaotic · Sweet · Always on air',
    lore: 'A tiny pink idol with a microphone and unlimited energy. It streams to an audience of very confused puffles.',
    ability: { name: 'Chaos Heart', icon: '🎀', desc: 'Turns every performance into a buff and every buff into a party.' },
  },
  {
    key: 'nexus', name: 'Nexus Sprite Puffle', icon: '🌀', group: 'chapter', rarity: 'ancient', kingdom: 'nexus',
    body: '#9575CD', light: '#E8EAF6', deep: '#311B92', accent: '#4DD0E1', eye: '#00E5FF',
    build: 'sphere', traits: ['hex-halo', 'rune-ring'], voice: 'cosmos',
    personality: 'Calm · Central · Everywhere at once',
    lore: 'The first puffle to stand at the crossing of all realms. Every Nexus puffle remembers every route home.',
    ability: { name: 'Nexus Sight', icon: '🌀', desc: 'Sees every kingdom at once and always knows which doorway to take.' },
  },
  {
    key: 'rift', name: 'Rift Sprite Puffle', icon: '🌌', group: 'chapter', rarity: 'ancient', kingdom: 'nexus',
    body: '#5E35B1', light: '#D1C4E9', deep: '#1A0050', accent: '#FF4081', eye: '#FFEB3B',
    build: 'wisp', traits: ['rift-slash', 'void-fringe'], voice: 'cosmos',
    personality: 'Restless · Curious · Leaves doors open',
    lore: 'A puffle made of the moment a door opens. It is always halfway somewhere else and very pleased to see you.',
    ability: { name: 'Rift Step', icon: '🌌', desc: 'Blinks between realms and brings back a souvenir from each one.' },
  },
  {
    key: 'crystal', name: 'Crystal Sprite Puffle', icon: '💎', group: 'chapter', rarity: 'celestial', kingdom: 'crystal',
    body: '#4DD0E1', light: '#E0F7FA', deep: '#006064', accent: '#E1BEE7', eye: '#004D40',
    build: 'crystal', traits: ['crystal-shards', 'facet-crown'], voice: 'air',
    personality: 'Clear · Precise · Hums in chords',
    lore: 'A puffle cut from the singing caves of Crystal Peaks. It rings a perfect fifth whenever it is happy.',
    ability: { name: 'Prism Song', icon: '💎', desc: 'Crystal growth: raises a shelter of singing crystal wherever it rests.' },
  },
  {
    key: 'eclipse', name: 'Eclipse Sprite Puffle', icon: '🌙', group: 'chapter', rarity: 'celestial', kingdom: 'twilight',
    body: '#4527A0', light: '#B39DDB', deep: '#12005E', accent: '#FFB300', eye: '#FFEB3B',
    build: 'orb', traits: ['eclipse-disc', 'corona'], voice: 'cosmos',
    personality: 'Still · Dramatic · Two moods at once',
    lore: 'Half day, half night, entirely smug about it. It arrives exactly when the light changes and leaves before questions.',
    ability: { name: 'Umbra', icon: '🌙', desc: 'Bends light around itself, hiding friends in a perfect ring of shade.' },
  },
  {
    key: 'solar', name: 'Solar Sprite Puffle', icon: '☀️', group: 'chapter', rarity: 'celestial', kingdom: 'meteor',
    body: '#FFB300', light: '#FFF8E1', deep: '#E65100', accent: '#FF7043', eye: '#3E2723',
    build: 'sphere', traits: ['sun-rays', 'solar-flare'], voice: 'fire',
    personality: 'Radiant · Warm · Up far too early',
    lore: 'A small sun with a nap schedule. Solar Sprite Puffles warm entire rooms and forget to charge themselves.',
    ability: { name: 'Solar Flare', icon: '☀️', desc: 'A burst of daylight that melts gloom and recharges every friend.' },
  },
  {
    key: 'lunar', name: 'Lunar Sprite Puffle', icon: '🌑', group: 'chapter', rarity: 'celestial', kingdom: 'twilight',
    body: '#7986CB', light: '#E8EAF6', deep: '#1A237E', accent: '#FFF59D', eye: '#FFEB3B',
    build: 'orb', traits: ['crescent', 'star-veil'], voice: 'dream',
    personality: 'Quiet · Nocturnal · Excellent listener',
    lore: 'It only speaks at night and only in questions. The moon follows it around like a very large, very proud parent.',
    ability: { name: 'Moon Tide', icon: '🌑', desc: 'Pulls calm across the Hollow and makes midnight feel like a hug.' },
  },
  {
    key: 'starfall', name: 'Starfall Sprite Puffle', icon: '🌠', group: 'chapter', rarity: 'divine', kingdom: 'cosmos',
    body: '#5C6BC0', light: '#E8EAF6', deep: '#1A237E', accent: '#FFEB3B', eye: '#FFFFFF',
    build: 'comet', traits: ['comet-trail', 'star-crown'], voice: 'cosmos',
    personality: 'Brief · Brilliant · Always arriving',
    lore: 'A wish that got tired of waiting. It falls across the sky every night and lands in the same warm spot.',
    ability: { name: 'Wishfall', icon: '🌠', desc: 'Turns one small wish per day into something real, if a little crooked.' },
  },
  {
    key: 'prism', name: 'Prism Sprite Puffle', icon: '🌈', group: 'chapter', rarity: 'cosmic', kingdom: 'prism',
    body: '#CE93D8', light: '#F3E5F5', deep: '#6A1B9A', accent: '#B2FF59', eye: '#4A148C',
    build: 'crystal', traits: ['prism-facets', 'rainbow-arc'], voice: 'air',
    personality: 'Colourful · Vain · Refracts compliments',
    lore: 'A puffle that is technically several puffles, depending on the angle. It insists every colour is its favourite.',
    ability: { name: 'Spectrum', icon: '🌈', desc: 'Splits light into a rainbow that reveals hidden paths and hidden loot.' },
  },
  {
    key: 'dragon', name: 'Dragon Sprite Puffle', icon: '🐉', group: 'chapter', rarity: 'infinite', kingdom: 'dragon',
    body: '#2E7D32', light: '#C8E6C9', deep: '#1B5E20', accent: '#FFD54F', eye: '#FFEB3B',
    build: 'dragon', traits: ['dragon-horns', 'dragon-wings', 'dragon-tail'], voice: 'ember',
    personality: 'Proud · Warm · Hoards pillows',
    lore: 'A dragon that decided treasure was uncomfortable and switched to soft furnishings. Its hoard is legendary and very nap-able.',
    ability: { name: 'Dragon Hoard', icon: '🐉', desc: 'Massive stat scaling and a hoard that somehow always has room for one more.' },
  },
  {
    key: 'emperor', name: 'Emperor Sprite Puffle', icon: '👑', group: 'chapter', rarity: 'nexus', kingdom: 'nexus',
    body: '#FFB86B', light: '#FFF3E0', deep: '#E65100', accent: '#7C4DFF', eye: '#4A148C',
    build: 'tank', traits: ['emperor-crown', 'robe', 'scepter'], voice: 'royal',
    personality: 'Grand · Ancient · Secretly soft',
    lore: 'The ruler of the Nexus and every puffle that ever crossed it. It has a throne, a robe, and a hidden drawer full of candy.',
    ability: { name: 'Nexus Decree', icon: '👑', desc: 'Reality bending on a royal scale: every realm opens its doors at once.' },
  },
];

const SP_TRACKS = [
  { key: 'element', name: 'Element Sprites', icon: '💧', blurb: 'Meet all four core element puffles.' },
  { key: 'season', name: 'Season Sprites', icon: '🎃', blurb: 'Find every seasonal visitor.' },
  { key: 'chapter', name: 'Chapter Sprites', icon: '📖', blurb: 'Discover all ten Chapter 8 Nexus puffles.' },
  { key: 'event', name: 'Event Sprites', icon: '🎉', blurb: 'Own a special variant of every seasonal puffle.' },
  { key: 'legendary', name: 'Legendary Sprites', icon: '🌟', blurb: 'Collect fifty Legendary-or-better puffles.' },
  { key: 'mythic', name: 'Mythic Sprites', icon: '🔮', blurb: 'Collect thirty Mythic-or-better puffles.' },
  { key: 'variant', name: 'Variant Completion', icon: '🪩', blurb: 'Own at least one of all twenty-three variants.' },
  { key: 'evolution', name: 'Evolution Completion', icon: '🧬', blurb: 'Raise all thirty-three species to Nexus stage.' },
  { key: 'kingdom', name: 'Kingdom Completion', icon: '🏰', blurb: 'Meet a puffle from every kingdom and realm.' },
  { key: 'biome', name: 'Biome Completion', icon: '🗺️', blurb: 'Find a resident of all seven biomes.' },
];

const SP_REWARDS = [
  { need: 10, name: 'Rift Scout', icon: '🔭', blurb: 'A scout badge for your first ten finds.' },
  { need: 25, name: 'Variant Hunter', icon: '🧿', blurb: 'Twenty-five finds and a new title.' },
  { need: 50, name: 'Kingdom Cartographer', icon: '🗺️', blurb: 'Fifty finds; the map starts to look familiar.' },
  { need: 100, name: 'Freebuff Collector', icon: '🏅', blurb: 'One hundred finds. The collection is real now.' },
  { need: 250, name: 'Nexus Wanderer', icon: '🌀', blurb: 'Two hundred and fifty finds across the realms.' },
  { need: 500, name: 'Collection Champion', icon: '🏆', blurb: 'Five hundred finds. Very few keepers get here.' },
  { need: 759, name: 'Ultimate Freebuff', icon: '👑', blurb: 'Every Sprite Puffle, every variant, every story.' },
];

const SP_MASTERY_THRESHOLDS = [0, 20, 50, 90, 140, 200, 270, 350, 440, 550];
const SP_MASTERY_REWARDS = { 3: 'Ribbon', 6: 'Sigil', 10: 'Crown' };

function spHash(text) {
  let h = 2166136261;
  const s = String(text || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/* Face and posture read the row id, so two rows of the same species still have
   different expressions. */
function spVariantOf(id) {
  const h = spHash(id);
  const pick = (list, shift) => list[(h >>> shift) % list.length];
  return {
    /* No random "sleepy": every catalogue row needs a big, awake face. Sleepy
       remains an expression, never a species' default. */
    eyes: pick(['round', 'sparkle', 'star', 'wide', 'anime', 'gem', 'heart'], 2),
    mouth: pick(['smile', 'cat', 'open', 'tongue', 'pout', 'wavy'], 7),
    posture: pick(['upright', 'tilt-left', 'tilt-right'], 11),
    spot: pick(['forehead', 'cheek', 'ear'], 14),
  };
}

const SP_RARITY_BY_KEY = SP_RARITIES.reduce((map, row) => { map[row.key] = row; return map; }, {});
const SP_VARIANT_BY_KEY = SP_VARIANTS.reduce((map, row) => { map[row.key] = row; return map; }, {});
const SP_KINGDOM_BY_KEY = SP_KINGDOMS.reduce((map, row) => { map[row.key] = row; return map; }, {});
const SP_SPECIES_BY_KEY = SP_SPECIES.reduce((map, row) => { map[row.key] = row; return map; }, {});

const SP_CREATURES = [];
SP_SPECIES.forEach((species, speciesIndex) => {
  const baseRarity = SP_RARITIES.findIndex((row) => row.key === species.rarity);
  SP_VARIANTS.forEach((variant, variantIndex) => {
    const id = `sp_${species.key}_${variant.key}`;
    const rarityIndex = Math.max(0, baseRarity, Number(variant.rarity) || 0);
    const rarity = SP_RARITIES[rarityIndex];
    const kingdom = SP_KINGDOM_BY_KEY[species.kingdom] || SP_KINGDOMS[0];
    const fullName = variant.key === 'normal' ? species.name : `${variant.name} ${species.name}`;
    SP_CREATURES.push({
      id, species: species.key, speciesName: species.name, speciesIcon: species.icon,
      variant: variant.key, variantName: variant.name, variantIcon: variant.icon,
      fullName, name: fullName,
      rarity: rarity.key, rarityName: rarity.name, rarityIndex, stars: rarity.stars,
      kingdom: kingdom.key, kingdomName: kingdom.name, kingdomIcon: kingdom.icon,
      realm: kingdom.group === 'realm', biome: kingdom.biome,
      group: species.group, build: species.build, traits: species.traits,
      body: species.body, light: species.light, deep: species.deep, accent: species.accent, eye: species.eye,
      personality: species.personality, lore: species.lore, ability: { ...species.ability },
      voice: species.voice, face: spVariantOf(id), index: speciesIndex * SP_VARIANTS.length + variantIndex,
      discoverable: true,
    });
  });
});

const SP_BY_ID = SP_CREATURES.reduce((map, creature) => { map[creature.id] = creature; return map; }, {});

const SP_TRACK_TOTALS = {
  element: SP_SPECIES.filter((row) => row.group === 'core').length,
  season: SP_SPECIES.filter((row) => row.group === 'seasonal').length,
  chapter: SP_SPECIES.filter((row) => row.group === 'chapter').length,
  event: SP_SPECIES.filter((row) => row.group === 'seasonal').length,
  legendary: 50,
  mythic: 30,
  variant: SP_VARIANTS.length,
  evolution: SP_SPECIES.length,
  kingdom: SP_KINGDOMS.length,
  biome: SP_BIOMES.length,
};

window.SPRITE_PUFFLES = {
  rarities: SP_RARITIES,
  rarityByKey: SP_RARITY_BY_KEY,
  variants: SP_VARIANTS,
  variantByKey: SP_VARIANT_BY_KEY,
  stages: SP_STAGES,
  kingdoms: SP_KINGDOMS,
  kingdomByKey: SP_KINGDOM_BY_KEY,
  biomes: SP_BIOMES,
  species: SP_SPECIES,
  speciesByKey: SP_SPECIES_BY_KEY,
  creatures: SP_CREATURES,
  byId: SP_BY_ID,
  tracks: SP_TRACKS,
  trackTotals: SP_TRACK_TOTALS,
  rewards: SP_REWARDS,
  mastery: SP_MASTERY_THRESHOLDS,
  masteryRewards: SP_MASTERY_REWARDS,
  hash: spHash,
  variantOf: spVariantOf,
  total: SP_CREATURES.length,
};
