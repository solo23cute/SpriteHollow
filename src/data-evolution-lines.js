/* Named evolution lines for the Puffle Collection.

   Every line is five stages — Baby, Advanced, Ascended, Legendary Ascension —
   and those four names cover the twelve life stages the game already has:

     baby / juvenile          -> stage 1
     sprite .. highadult      -> stage 2
     elder .. sensei          -> stage 3
     apex / omni / celestial  -> stage 4

   A line's first name is the species you hatch. Where that species did not exist
   yet it is registered here like any other wave, so every chain in the archive is
   reachable from an egg. The chain is exposed through window.puffleEvolutionLine
   and drawn on the sprite detail sheet. */

const PUFFLE_EVOLUTION_FAMILIES = {
  nature: { body: '#5FC24B', wing: '#9BE07A', eye: '#2F8F3C', deep: '#17501F', habitats: ['grove', 'mycelium'], likes: 'Moon Berry', price: 70, gene: { name: 'Wild Growth', icon: '🌿', desc: 'XP gains +8% and joy fades 8% slower.', effect: { xp: 1.08, joyDecay: 0.92 } } },
  fire: { body: '#FF6B35', wing: '#FFB347', eye: '#FFD166', deep: '#C73E1D', habitats: ['ember', 'grove'], likes: 'Ember Steak', price: 90, gene: { name: 'Kindled', icon: '🔥', desc: 'Games pay +3 coins and hunger fades 10% slower.', effect: { gameCoins: 3, hungerDecay: 0.9 } } },
  ice: { body: '#A9E4FF', wing: '#E8FAFF', eye: '#5FD8FF', deep: '#1F6E9B', habitats: ['biome-ice', 'aurora'], likes: 'Warm Soup', price: 90, gene: { name: 'Rime', icon: '❄️', desc: 'Needs fade 10% slower and pets build +12% bond.', effect: { decay: 0.9, petBond: 1.12 } } },
  electric: { body: '#FFE05C', wing: '#FFF3A8', eye: '#C98A00', deep: '#6B4A00', habitats: ['aurora', 'ember'], likes: 'Star Pop', price: 105, gene: { name: 'Overcharge', icon: '⚡', desc: 'Games pay +4 coins and night games pay +2.', effect: { gameCoins: 4, nightCoins: 2 } } },
  water: { body: '#3FA6D9', wing: '#A8DFF5', eye: '#0F5F8A', deep: '#0A3B57', habitats: ['tide', 'crystal'], likes: 'Coconut Water', price: 70, gene: { name: 'Undertow', icon: '🌊', desc: 'Gifts arrive 15% sooner and energy fades 12% slower.', effect: { giftSpeed: 1.15, energyDecay: 0.88 } } },
  earth: { body: '#B98C5A', wing: '#E4C9A3', eye: '#7A5A32', deep: '#5A3E1F', habitats: ['grove', 'savanna'], likes: 'Moon Cake', price: 90, gene: { name: 'Stoneblood', icon: '🪨', desc: 'Energy fades 18% slower and games pay +2 coins.', effect: { energyDecay: 0.82, gameCoins: 2 } } },
  wind: { body: '#CFE9FF', wing: '#F2FBFF', eye: '#7FB8D9', deep: '#3D6B85', habitats: ['aurora', 'starlit'], likes: 'Cloud Feast', price: 90, gene: { name: 'Updraft', icon: '🌪️', desc: 'Gifts arrive 18% sooner and XP gains +8%.', effect: { giftSpeed: 1.18, xp: 1.08 } } },
  moon: { body: '#BFC9F5', wing: '#E8EDFF', eye: '#8FA8FF', deep: '#3A4A8C', habitats: ['night', 'dream'], likes: 'Moon Berry', price: 90, gene: { name: 'Moonlit', icon: '🌙', desc: 'Night games pay +5 coins and XP gains +8%.', effect: { nightCoins: 5, xp: 1.08 } } },
  light: { body: '#FFD65C', wing: '#FFF0B0', eye: '#E09A00', deep: '#8A5A00', habitats: ['aurora', 'starlit'], likes: 'Sun Nectar', price: 90, gene: { name: 'Sunblessed', icon: '🌞', desc: 'Day games pay +5 coins and bond grows 10% faster.', effect: { dayCoins: 5, petBond: 1.1 } } },
  shadow: { body: '#3A2A5C', wing: '#7B5C9B', eye: '#FF6FA8', deep: '#1B0F33', habitats: ['night', 'dream'], likes: 'Warm Soup', price: 105, gene: { name: 'Umbral', icon: '🌑', desc: 'Night games pay +6 coins and needs fade 8% slower.', effect: { nightCoins: 6, decay: 0.92 } } },
  cosmic: { body: '#6B4BD6', wing: '#C77BFF', eye: '#FF7BE5', deep: '#3A1F7A', habitats: ['night', 'starlit'], likes: 'Star Pop', price: 130, gene: { name: 'Nebulous', icon: '🌌', desc: 'XP gains +15% and gifts arrive 10% sooner.', effect: { xp: 1.15, giftSpeed: 1.1 } } },
  crystal: { body: '#8FE9FF', wing: '#E6FFFF', eye: '#7FB8FF', deep: '#2E5C8C', habitats: ['crystal', 'dream'], likes: 'Star Cookie', price: 130, gene: { name: 'Faceted', icon: '💎', desc: 'Games pay +3 coins and energy fades 15% slower.', effect: { gameCoins: 3, energyDecay: 0.85 } } },
  music: { body: '#FF71CE', wing: '#FFB8E6', eye: '#05FFA1', deep: '#6B2A5C', habitats: ['sugar', 'aurora'], likes: 'Star Pop', price: 90, gene: { name: 'On Beat', icon: '🎧', desc: 'Games pay +3 coins and chats pay +2.', effect: { gameCoins: 3, chatCoins: 2 } } },
  time: { body: '#D4AF37', wing: '#FFF3B0', eye: '#B8860B', deep: '#6B4A00', habitats: ['crystal', 'sugar'], likes: 'Honeycomb Cake', price: 130, gene: { name: 'Second Wind', icon: '⏳', desc: 'Gifts arrive 25% sooner and energy fades 10% slower.', effect: { giftSpeed: 1.25, energyDecay: 0.9 } } },
  spirit: { body: '#D8D8FF', wing: '#F4F2FF', eye: '#8B8BFF', deep: '#4A4A8F', habitats: ['dream', 'night'], likes: 'Warm Soup', price: 130, gene: { name: 'Half Here', icon: '👻', desc: 'Pets build +25% bond and needs fade 10% slower.', effect: { petBond: 1.25, decay: 0.9 } } },
  mushroom: { body: '#E89AC8', wing: '#FFD9EC', eye: '#B44E8C', deep: '#6B2050', habitats: ['mycelium', 'grove'], likes: 'Moon Cake', price: 90, gene: { name: 'Spore Bloom', icon: '🍄', desc: 'Joy fades 12% slower and XP gains +8%.', effect: { joyDecay: 0.88, xp: 1.08 } } },
  squishy: { body: '#8FE3FF', wing: '#E8FFFF', eye: '#3A8FBF', deep: '#1F5C7A', habitats: ['tide', 'sugar'], likes: 'Jelly Cube', price: 100, gene: { name: 'Soft Body', icon: '🫧', desc: 'Needs fade 12% slower and pets build +12% bond.', effect: { decay: 0.88, petBond: 1.12 } } },
  gummy: { body: '#FF8FD6', wing: '#FFE0F2', eye: '#C23A8F', deep: '#7A1F5C', habitats: ['sugar', 'crystal', 'candy-gummy-grove'], likes: 'Gummy Star', price: 120, gene: { name: 'Sugar Shell', icon: '🍬', desc: 'Snacks give +20% XP and joy fades 10% slower.', effect: { snackXp: 1.2, joyDecay: 0.9 } } },
  dragon: { body: '#C25BFF', wing: '#E0A8FF', eye: '#FFD166', deep: '#4A1B7A', habitats: ['crystal', 'ember'], likes: 'Ember Steak', price: 175, gene: { name: 'Dragonheart', icon: '🐉', desc: 'Games pay +5 coins and XP gains +12%.', effect: { gameCoins: 5, xp: 1.12 } } },
  rainbow: { body: '#B18CFF', wing: '#FFD1F0', eye: '#8CFFF2', deep: '#4A2A7A', habitats: ['starlit', 'aurora'], likes: 'Cloud Feast', price: 215, gene: { name: 'Spectrum', icon: '🌈', desc: 'Games pay +5 coins and gifts arrive 15% sooner.', effect: { gameCoins: 5, giftSpeed: 1.15 } } },
  secret: { body: '#B18CFF', wing: '#FFD1F0', eye: '#8CFFF2', deep: '#3A1B6B', habitats: ['starlit', 'night'], likes: 'Cloud Feast', price: 250, gene: { name: 'Worldsong', icon: '✨', desc: 'Games pay +6 coins and XP gains +15%.', effect: { gameCoins: 6, xp: 1.15 } } },
  normal: { body: '#C9C3B6', wing: '#F6F2E9', eye: '#8BE9FF', deep: '#5A544A', habitats: ['grove', 'savanna'], likes: 'Warm Soup', price: 65, gene: { name: 'Everyday Charm', icon: '🙂', desc: 'All needs fade 8% slower and pets pay +1 coin.', effect: { decay: 0.92, petCoins: 1 } } },
  beast: { body: '#C9975E', wing: '#F0D7B0', eye: '#FFD166', deep: '#5C3A1E', habitats: ['grove', 'savanna', 'night'], likes: 'Juicy Drumstick', price: 95, gene: { name: 'Wild Instinct', icon: '🐾', desc: 'Pets build +18% bond and games pay +2 coins.', effect: { petBond: 1.18, gameCoins: 2 } } },
  verdant: { body: '#6FBF5A', wing: '#C8F5A8', eye: '#FFD166', deep: '#1F5C2B', habitats: ['grove', 'mycelium', 'savanna'], likes: 'Moon Berry', price: 85, gene: { name: 'Deep Roots', icon: '🌱', desc: 'Energy fades 14% slower and XP gains +8%.', effect: { energyDecay: 0.86, xp: 1.08 } } },
  aether: { body: '#9AD7FF', wing: '#F0FBFF', eye: '#FFB3F0', deep: '#3A4A8C', habitats: ['starlit', 'dream', 'crystal'], likes: 'Star Pop', price: 140, gene: { name: 'Riftstep', icon: '🌌', desc: 'Gifts arrive 20% sooner and night games pay +3 coins.', effect: { giftSpeed: 1.2, nightCoins: 3 } } },
  /* Club Penguin's own family. Its palette is the classic blue puffle, and the
     line below walks the twelve classic colours instead of the elemental ladder. */
  classic: { body: '#4A9FF5', wing: '#A9D6FF', eye: '#1E5FA8', deep: '#1E5FA8', habitats: ['grove', 'tide', 'aurora'], likes: 'Cloud Feast', price: 105, gene: { name: 'Classic Cheer', icon: '🐧', desc: 'Bond grows 20% faster and gifts arrive 12% sooner.', effect: { petBond: 1.2, giftSpeed: 1.12 } } },
  /* Radioactive Rock Candy: candy mineral fused with reactor energy. The family
     lives where crystal and heat meet, and every variant shares the same
     reactor core, so its gene pays mining money and slows the energy drain. */
  rockcandy: { body: '#7BE88A', wing: '#DFFFC2', eye: '#FF7BE5', deep: '#1F6B4A', habitats: ['crystal', 'ember'], likes: 'Moon Cake', price: 165, gene: { name: 'Reactor Core', icon: '☢️', desc: 'Games pay +4 coins and energy fades 15% slower.', effect: { gameCoins: 4, energyDecay: 0.85 } } },
  /* The candy kingdoms. Each family keeps the soft-candy palette the game
     already draws, so a chocolate puffle looks like chocolate rather than a
     second copy of an elemental line. */
  cottoncandy: { body: '#FFA6D5', wing: '#FFE3F3', eye: '#7BE8FF', deep: '#A33A75', habitats: ['sugar', 'aurora', 'candy-cotton-clouds'], likes: 'Cloud Feast', price: 80, gene: { name: 'Spun Sugar', icon: '🍭', desc: 'Joy fades 10% slower and pets build +10% bond.', effect: { joyDecay: 0.9, petBond: 1.1 } } },
  chocolate: { body: '#8A5A3B', wing: '#D8AE86', eye: '#FFD166', deep: '#3E2414', habitats: ['sugar', 'grove', 'candy-chocolate-foundry'], likes: 'Moon Cake', price: 110, gene: { name: 'Rich Cocoa', icon: '🍫', desc: 'Snacks give +20% XP and energy fades 10% slower.', effect: { snackXp: 1.2, energyDecay: 0.9 } } },
  marshmallow: { body: '#FFF3F8', wing: '#FFFFFF', eye: '#FFB3D9', deep: '#B08AA0', habitats: ['sugar', 'starlit', 'candy-marshmallow-meadows'], likes: 'Jelly Cube', price: 95, gene: { name: 'Cloud Soft', icon: '☁️', desc: 'All needs fade 10% slower and bond grows 12% faster.', effect: { decay: 0.9, petBond: 1.12 } } },
  lollipop: { body: '#FF7BE5', wing: '#FFD6F2', eye: '#FFE05C', deep: '#8A2A6B', habitats: ['sugar', 'crystal', 'candy-lollipop-spires'], likes: 'Star Pop', price: 120, gene: { name: 'Swirl Luck', icon: '🍬', desc: 'Games pay +3 coins and XP gains +10%.', effect: { gameCoins: 3, xp: 1.1 } } },
  icecream: { body: '#FFE8C2', wing: '#FFF8EC', eye: '#FF8FB0', deep: '#A87A4A', habitats: ['biome-ice', 'sugar', 'candy-sundae-summit'], likes: 'Star Cookie', price: 100, gene: { name: 'Cold Comfort', icon: '🍨', desc: 'Energy fades 12% slower and gifts arrive 10% sooner.', effect: { energyDecay: 0.88, giftSpeed: 1.1 } } },
  soda: { body: '#7BE8FF', wing: '#D9F7FF', eye: '#FF6B6B', deep: '#1F6B8A', habitats: ['tide', 'sugar', 'candy-soda-springs'], likes: 'Coconut Water', price: 115, gene: { name: 'Fizz Pop', icon: '🥤', desc: 'Games pay +4 coins and night games pay +2.', effect: { gameCoins: 4, nightCoins: 2 } } },
};

/* [stage 1..5 names, family] */
const vaultEvolutionLine = (family, stages) => ({
  family,
  stages,
  rarity: ['rare', 'epic', 'legendary', 'mythic', 'secret'],
});

const PUFFLE_EVOLUTION_LINES = [
  { family: 'nature', stages: ['Forest Sprout', 'Blossom', 'Ancient Grove', 'Worldtree Guardian', 'Eternal Nature Sovereign'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'nature', stages: ['Blossom', 'Sakura Guardian', 'Spirit Blossom Queen', 'Eternal Bloom Goddess', 'Blossom Reverie Sovereign'], rarity: [] },
  { family: 'nature', stages: ['Bamboo', 'Jade Sentinel', 'Emerald Protector', 'Ancient Forest Emperor', 'Verdant Hollow Emperor'], rarity: [] },
  { family: 'fire', stages: ['Ember Puffle', 'Flameheart', 'Phoenix Guardian', 'Magma Emperor', 'Inferno King'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'fire', stages: ['Magma Whelp', 'Volcano Beast', 'Molten Emperor', 'Primordial Fire Titan', 'Magma Worldheart'], rarity: [] },
  { family: 'fire', stages: ['Fire Sprite', 'Solar Flame', 'Celestial Inferno Spirit', 'Eternal Sun Lord', 'Sunforge Ascendant'], rarity: [] },
  { family: 'ice', stages: ['Frost Puffle', 'Glacier', 'Arctic Crown', 'Frozen Celestial Guardian', 'Eternal Winter Monarch'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'ice', stages: ['Snow Spirit', 'Crystal Blizzard', 'Frozen Celestial Guardian', 'Aurora Ice Goddess', 'Aurora Winterlight'], rarity: [] },
  { family: 'electric', stages: ['Spark', 'Thunder', 'Stormcaller', 'Tempest Emperor', 'Cosmic Voltage King'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'electric', stages: ['Lightning Sprite', 'Sky Charger', 'Celestial Thunder Beast', 'Cosmic Voltage King', 'Volt Eternal Warden'], rarity: [] },
  { family: 'water', stages: ['Dewdrop', 'Tide', 'Ocean Guardian', 'Sea Sovereign', 'Leviathan Emperor'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'water', stages: ['Coral', 'Reef Protector', 'Marine Sovereign', 'Pearl Ocean Queen', 'Pearl Reef Eternal'], rarity: [] },
  { family: 'earth', stages: ['Pebble', 'Moss Guardian', 'Stone Warden', 'Mountain Titan', 'Earth Sovereign'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'wind', stages: ['Breeze', 'Cloud Puff', 'Sky Dancer', 'Hurricane Guardian', 'Tempest Sovereign'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'moon', stages: ['Moonlight', 'Crescent Spirit', 'Lunar Guardian', 'Moon Warden', 'Lunar Queen'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'moon', stages: ['Night Sky', 'Eclipse Walker', 'Celestial Moon Warden', 'Eclipse Monarch', 'Nightfall Eternal Moon'], rarity: [] },
  { family: 'light', stages: ['Dawn', 'Sunflare', 'Celestial Sun Guardian', 'Holy Star Sovereign', 'Divine Light Emperor'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'light', stages: ['Radiant', 'Solar Crown', 'Holy Star Sovereign', 'Eternal Luminary', 'Luminary Ascendant'], rarity: [] },
  { family: 'shadow', stages: ['Shadow Puffle', 'Nightmare', 'Abyss Guardian', 'Void Walker', 'Abyss Lord'], rarity: ['common', 'uncommon', 'rare', 'epic', 'mythic'] },
  { family: 'shadow', stages: ['Phantom', 'Dark Spirit', 'Void Walker', 'Void King', 'Void Sovereign Shadow'], rarity: [] },
  { family: 'cosmic', stages: ['Galaxy', 'Nebula', 'Starforge Guardian', 'Celestial Hollow', 'Cosmic Sprite Prime'], rarity: ['rare', 'epic', 'legendary', 'mythic', 'secret'] },
  { family: 'cosmic', stages: ['Comet', 'Constellation Spirit', 'Cosmic Warden', 'Starfall Sovereign', 'Starfall Eternal Warden'], rarity: [] },
  { family: 'crystal', stages: ['Crystal', 'Sapphire Guardian', 'Prism Spirit', 'Infinity Crystal', 'Eternal Crystal Sovereign'], rarity: ['rare', 'epic', 'legendary', 'mythic', 'secret'] },
  { family: 'crystal', stages: ['Ruby', 'Crystal Emperor', 'Diamond Sovereign', 'Eternal Crystal God', 'Diamond Eternal Facet'], rarity: [] },
  { family: 'music', stages: ['Melody', 'Symphony', 'Harmony Guardian', 'Harmony Prime', 'Harmony Eternal'], rarity: ['common', 'rare', 'epic', 'mythic', 'secret'] },
  { family: 'music', stages: ['DJ', 'Rhythm Master', 'Festival Sovereign', 'Eternal Sound Emperor', 'Soundwave Eternal'], rarity: [] },
  { family: 'time', stages: ['Hourglass', 'Chrono', 'Timekeeper Guardian', 'Infinity', 'Infinity Beyond Time'], rarity: ['rare', 'epic', 'legendary', 'mythic', 'secret'] },
  { family: 'time', stages: ['Clockwork', 'Temporal Spirit', 'Timeline Sovereign', 'Master of Eternity', 'Eternity Unwritten'], rarity: [] },
  { family: 'spirit', stages: ['Spirit Guardian', 'Astral Wanderer', 'Soulfire Protector', 'Elder Sprite Ascendant', 'Soul Eternal Guardian'], rarity: ['rare', 'epic', 'legendary', 'mythic', 'secret'] },
  { family: 'spirit', stages: ['Dreamwalker', 'Astral Dream Guardian', 'Celestial Spirit', 'Dream Realm Sovereign', 'Dream Eternal Warden'], rarity: [] },
  { family: 'mushroom', stages: ['Mushroom', 'Glowcap', 'Ancient Fungi Guardian', 'Mycelium Emperor', 'Mycelium Eternal Sovereign'], rarity: ['common', 'uncommon', 'epic', 'legendary', 'mythic'] },
  { family: 'mushroom', stages: ['Fairy Spore', 'Lumina Mushroom Spirit', 'Enchanted Grove Keeper', 'Eternal Spore Titan', 'Spore Eternal Grove'], rarity: [] },
  { family: 'squishy', stages: ['Squishy', 'Squishy Sprite', 'Jelly Guardian', 'Squishmere', 'Squishiverse Sovereign'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'squishy', stages: ['Bubblegum Squish', 'Bubblegum Sprite', 'Bubblegum Guardian', 'Bubblegum Titan', 'Bubblegum Eternal'], rarity: ['uncommon', 'rare', 'epic', 'legendary', 'mythic'] },
  { family: 'gummy', stages: ['Gummy Bear', 'Gummy Sprite', 'Gummy Guardian', 'Gummy Colossus', 'Gummyverse Sovereign'], rarity: ['uncommon', 'rare', 'epic', 'legendary', 'mythic'] },
  { family: 'gummy', stages: ['Sour Gummy', 'Sour Sprite', 'Sour Guardian', 'Sour Emperor', 'Sourverse Sovereign'], rarity: ['uncommon', 'rare', 'epic', 'legendary', 'mythic'] },
  { family: 'cosmic', stages: ['Nova Pup', 'Nova Sprite', 'Nova Guardian', 'Nova Titan', 'Nova Sovereign'], rarity: ['uncommon', 'rare', 'epic', 'legendary', 'mythic'] },
  { family: 'crystal', stages: ['Geode Pup', 'Geode Sprite', 'Geode Guardian', 'Geode Titan', 'Geode Sovereign'], rarity: ['uncommon', 'rare', 'epic', 'legendary', 'mythic'] },
  { family: 'nature', stages: ['Terra Seed', 'Terra Sprout', 'Terra Guardian', 'Terra Titan', 'Terra Worldheart'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'fire', stages: ['Solar Ember', 'Solar Sprite', 'Solar Guardian', 'Solar Titan', 'Solar Sovereign'], rarity: ['uncommon', 'rare', 'epic', 'legendary', 'mythic'] },
  { family: 'dragon', stages: ['Dragonling', 'Crystal Dragon', 'Celestial Dragon', 'Prism Dragon Emperor', 'Prism Dragon Eternal'], rarity: ['rare', 'epic', 'legendary', 'mythic', 'secret'] },
  { family: 'dragon', stages: ['Void Dragon', 'Star Dragon', 'Cosmic Dragon Sovereign', 'Eternal Dragon God', 'Dragon Eternal Void'], rarity: [] },
  { family: 'rainbow', stages: ['Rainbow', 'Aurora', 'Rainbow Eternity', 'Infinite Spectrum Monarch', 'Spectrum Eternal Monarch'], rarity: ['legendary', 'mythic', 'secret', 'ultra_secret', 'ultra_secret'] },
  { family: 'rainbow', stages: ['Prismatic', 'Crystal Aurora Spirit', 'Celestial Prism Guardian', 'Infinite Spectrum Monarch', 'Spectrum Eternal Prism'], rarity: [] },
  { family: 'secret', stages: ['Creator Puffle', 'Sprite Hollow Prime', 'Ascended Prime', 'Cosmic Prime', 'Universal Prime'], rarity: ['secret', 'secret', 'ultra_secret', 'ultra_secret', 'ultra_secret'] },
  { family: 'secret', stages: ['Sprite Hollow Prime', 'Ascended Prime', 'Cosmic Prime', 'Universal Prime', 'Omniprime'], rarity: [] },
  { family: 'secret', stages: ['Hollow King', 'Ascended Hollow King', 'Celestial Hollow King', 'Eternal Hollow Emperor', 'Hollow Emperor Eternal'], rarity: [] },
  { family: 'secret', stages: ['Hollow Queen', 'Ascended Hollow Queen', 'Celestial Hollow Queen', 'Eternal Hollow Empress', 'Hollow Empress Eternal'], rarity: [] },
  { family: 'secret', stages: ['Cosmic Sprite Prime', 'Universal Sprite Prime', 'Multiverse Prime', 'Origin of All Puffles', 'Origin Beyond Origin'], rarity: [] },
  /* Everyday, beast, verdant and aether waves: five named forms each, all
     hatchable from their own type egg and registered by the same loop. */
  { family: 'normal', stages: ['Mugling', 'Mugguard', 'Hearthkeeper', 'Grand Hearth Titan', 'Everyday Eternal'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'normal', stages: ['Muffpuff', 'Softpuff', 'Cloudpillow', 'Dreamblanket Titan', 'Eternal Softness'], rarity: ['common', 'uncommon', 'rare', 'legendary', 'mythic'] },
  { family: 'beast', stages: ['Pupfluff', 'Loyal Hound', 'Moonhowl Warden', 'Fenrir Prime', 'Eternal Hunt'], rarity: ['common', 'uncommon', 'rare', 'epic', 'mythic'] },
  { family: 'beast', stages: ['Kitpaw', 'Whisker Scout', 'Shadowprowler', 'Saber Sovereign', 'Eternal Prowl'], rarity: ['common', 'rare', 'epic', 'legendary', 'mythic'] },
  { family: 'verdant', stages: ['Seedpuff', 'Thornbud', 'Bramble Warden', 'Worldroot Colossus', 'Verdant Eternity'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'verdant', stages: ['Fernpuff', 'Sporeling', 'Grovekeeper', 'Elder Mycelia', 'Eternal Canopy'], rarity: ['uncommon', 'rare', 'epic', 'legendary', 'mythic'] },
  { family: 'aether', stages: ['Glimmerling', 'Prism Mote', 'Aether Wisp', 'Starlight Seraph', 'Aether Eternal'], rarity: ['rare', 'epic', 'legendary', 'mythic', 'secret'] },
  { family: 'aether', stages: ['Riftling', 'Voidpetal', 'Dimension Warden', 'Cosmic Rift Titan', 'Eternal Rift'], rarity: ['epic', 'legendary', 'mythic', 'secret', 'ultra_secret'] },
  { family: 'fire', stages: ['Cinder Cub', 'Flaremane', 'Ashguard', 'Solar Pyre Titan', 'Eternal Flame'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'ice', stages: ['Snowbud', 'Frostkit', 'Glacier Warden', 'Aurora Colossus', 'Eternal Winterlight'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'electric', stages: ['Sparkit', 'Voltkit', 'Thunder Warden', 'Storm Emperor', 'Eternal Thunder'], rarity: ['common', 'uncommon', 'rare', 'epic', 'mythic'] },
  { family: 'water', stages: ['Ripple', 'Brooklet', 'Tidewarden', 'Abyss Colossus', 'Eternal Current'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'earth', stages: ['Claypuff', 'Stonebud', 'Canyon Warden', 'Continental Titan', 'Eternal Bedrock'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'wind', stages: ['Gustling', 'Zephyrkit', 'Skywarden', 'Cyclone Emperor', 'Eternal Gale'], rarity: ['common', 'uncommon', 'rare', 'epic', 'mythic'] },
  { family: 'moon', stages: ['Duskling', 'Moonkit', 'Lunar Warden', 'Eclipse Colossus', 'Eternal Moon'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'light', stages: ['Sunmote', 'Dawnkit', 'Lightwarden', 'Radiant Colossus', 'Eternal Dawn'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  { family: 'shadow', stages: ['Gloam', 'Shadekit', 'Umbra Warden', 'Void Colossus', 'Eternal Night'], rarity: ['uncommon', 'rare', 'epic', 'legendary', 'mythic'] },
  { family: 'crystal', stages: ['Shardling', 'Geodekit', 'Prism Warden', 'Crystal Colossus', 'Eternal Facet'], rarity: ['rare', 'epic', 'legendary', 'mythic', 'secret'] },
  { family: 'dragon', stages: ['Wyrmling', 'Scalebud', 'Drake Warden', 'Wyrm Emperor', 'Eternal Dragon'], rarity: ['rare', 'epic', 'legendary', 'mythic', 'secret'] },
  { family: 'cosmic', stages: ['Starwhisk', 'Novakit', 'Galaxy Warden', 'Cosmic Colossus', 'Eternal Cosmos'], rarity: ['rare', 'epic', 'legendary', 'mythic', 'secret'] },
  /* Vault wave: four lines whose first forms are sealed behind the new
     Guardian Vault doors. Their keys are listed in the secret-vault family in
     data-species-families.js just like every other first form. */
  vaultEvolutionLine('aether', ['Vault Glimmer', 'Vault Prism', 'Vault Warden', 'Vault Seraph', 'Vault Eternal']),
  vaultEvolutionLine('crystal', ['Vault Shard', 'Vault Geode', 'Vault Prism Warden', 'Vault Colossus', 'Vault Eternal Facet']),
  vaultEvolutionLine('ice', ['Vault Frost', 'Vault Rime', 'Vault Glacier Warden', 'Vault Aurora Colossus', 'Vault Eternal Winter']),
  vaultEvolutionLine('shadow', ['Vault Gloam', 'Vault Umbra', 'Vault Night Warden', 'Vault Void Colossus', 'Vault Eternal Night']),
  /* Club Penguin puffles have their own line: five classic colours, so growing
     up changes the colour a puffle wears. `key` points at the breed's existing
     species, so the family keeps one hatchable root instead of a new one. */
  /* The Sprite Hollow elemental families. Each one is rooted at the species
     already in the family roster (key), so growing up renames the puffle's
     form instead of hatching a second creature. Five forms each, matching the
     twelve life stages through puffleEvolutionStageIndex. */
  { key: 'sp_fire', family: 'fire', rarity: ['rare', 'epic', 'legendary', 'mythic', 'secret'], stages: ['Baby Ember Puffle', 'Teen Blaze Puffle', 'Blaze Warden Puffle', 'Inferno Herald Puffle', 'Legendary Inferno Puffle'] },
  { key: 'sp_water', family: 'water', rarity: ['uncommon', 'rare', 'epic', 'legendary', 'mythic'], stages: ['Baby Splash Puffle', 'Teen Tide Puffle', 'Tide Warden Puffle', 'Tsunami Herald Puffle', 'Legendary Tsunami Puffle'] },
  { key: 'sp_nature', family: 'nature', rarity: ['uncommon', 'rare', 'epic', 'legendary', 'mythic'], stages: ['Baby Sprout Puffle', 'Teen Grove Puffle', 'Grove Warden Puffle', 'Worldtree Herald Puffle', 'Legendary Worldtree Puffle'] },
  { key: 'sp_lightning', family: 'electric', rarity: ['rare', 'epic', 'legendary', 'mythic', 'secret'], stages: ['Baby Spark Puffle', 'Teen Volt Puffle', 'Volt Warden Puffle', 'Thunderstorm Herald Puffle', 'Legendary Thunderstorm Puffle'] },
  { key: 'sp_ice', family: 'ice', rarity: ['rare', 'epic', 'legendary', 'mythic', 'secret'], stages: ['Baby Snowflake Puffle', 'Teen Glacier Puffle', 'Glacier Warden Puffle', 'Aurora Herald Puffle', 'Legendary Aurora Puffle'] },
  { key: 'sp_air', family: 'wind', rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'], stages: ['Baby Breeze Puffle', 'Teen Gale Puffle', 'Gale Warden Puffle', 'Tempest Herald Puffle', 'Legendary Tempest Puffle'] },
  { key: 'sp_earth', family: 'earth', rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'], stages: ['Baby Pebble Puffle', 'Teen Boulder Puffle', 'Boulder Warden Puffle', 'Titan Herald Puffle', 'Legendary Titan Puffle'] },
  { key: 'sp_light', family: 'light', rarity: ['uncommon', 'rare', 'epic', 'legendary', 'mythic'], stages: ['Baby Dawn Puffle', 'Teen Radiance Puffle', 'Radiance Warden Puffle', 'Solaris Herald Puffle', 'Legendary Solaris Puffle'] },
  { key: 'sp_shadow', family: 'shadow', rarity: ['rare', 'epic', 'legendary', 'mythic', 'secret'], stages: ['Baby Dusky Puffle', 'Teen Eclipse Puffle', 'Eclipse Warden Puffle', 'Umbra Herald Puffle', 'Legendary Umbra Puffle'] },
  { key: 'sp_crystal', family: 'crystal', rarity: ['rare', 'epic', 'legendary', 'mythic', 'secret'], stages: ['Baby Prism Puffle', 'Teen Gemflare Puffle', 'Gemflare Warden Puffle', 'Celestia Herald Puffle', 'Legendary Celestia Puffle'] },
  { key: 'sp_plasma', family: 'electric', rarity: ['epic', 'legendary', 'mythic', 'secret', 'ultra_secret'], stages: ['Plasma Puffle', 'Arcspark Puffle', 'Neon Warden Puffle', 'Solar Overload Puffle', 'Eternal Plasma Puffle'] },
  { key: 'sp_frostwave', family: 'ice', rarity: ['epic', 'legendary', 'mythic', 'secret', 'ultra_secret'], stages: ['Frostwave Puffle', 'Glaciermelt Puffle', 'Tidefrost Warden Puffle', 'Arctic Tsunami Puffle', 'Eternal Frostwave Puffle'] },
  { key: 'sp_bloomlight', family: 'nature', rarity: ['epic', 'legendary', 'mythic', 'secret', 'ultra_secret'], stages: ['Bloomlight Puffle', 'Petalglow Puffle', 'Sunbloom Warden Puffle', 'Paradise Warden Puffle', 'Eternal Bloom Puffle'] },
  { key: 'sp_voidcrystal', family: 'crystal', rarity: ['legendary', 'mythic', 'secret', 'ultra_secret', 'ultra_secret'], stages: ['Void Crystal Puffle', 'Riftshard Puffle', 'Null Prism Warden Puffle', 'Void Collapse Puffle', 'Eternal Rift Puffle'] },
  { key: 'sp_titanroot', family: 'earth', rarity: ['legendary', 'mythic', 'secret', 'ultra_secret', 'ultra_secret'], stages: ['Titanroot Puffle', 'Rootbound Puffle', 'Colossus Warden Puffle', 'Worldtree Colossus Puffle', 'Eternal Root Puffle'] },
  { key: 'sp_abyssal', family: 'water', rarity: ['mythic', 'secret', 'ultra_secret', 'ultra_secret', 'ultra_secret'], stages: ['Abyssal Tide Puffle', 'Trencher Puffle', 'Deepgaze Warden Puffle', 'Abyssal Singularity Puffle', 'Eternal Trench Puffle'] },
  { key: 'sp_celestialprism', family: 'crystal', rarity: ['mythic', 'secret', 'ultra_secret', 'ultra_secret', 'ultra_secret'], stages: ['Celestial Prism Puffle', 'Shardwing Puffle', 'Starprism Warden Puffle', 'Cosmic Prism Storm Puffle', 'Eternal Spectrum Puffle'] },
  { key: 'sp_lifeheart', family: 'nature', rarity: ['mythic', 'secret', 'ultra_secret', 'ultra_secret', 'ultra_secret'], stages: ['Lifeheart Puffle', 'Heartbloom Puffle', 'Genesis Warden Puffle', 'Genesis Bloom Puffle', 'Eternal Heart Puffle'] },
  { key: 'sp_omnitype', family: 'secret', rarity: ['ultra_secret', 'ultra_secret', 'creator', 'creator', 'creator'], stages: ['Omnitype Sprite Puffle', 'Auroracore Puffle', 'Elemental Chorus Puffle', 'Genesis Ascension Puffle', 'Origin Eternal Puffle'] },
  { key: 'cp_puffle', family: 'classic', colors: ['cp_color_blue', 'cp_color_green', 'cp_color_purple', 'cp_color_rainbow', 'cp_color_gold'], stages: ['Blue Puffle', 'Green Puffle', 'Purple Puffle', 'Rainbow Puffle', 'Gold Puffle'], rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'] },
  /* The Radioactive Rock Candy family. The first line is the family's own
     ascent: sugar quartz all the way to the Creator-class sovereign. Every
     other variant in the spec is its own hatchable line, so all nine rock
     candy puffles can be met in play instead of described on a page. */
  { family: 'rockcandy', rarity: ['uncommon', 'rare', 'epic', 'mythic', 'creator'],
    stages: ['Sugar Quartz Puffle', 'Crystal Geode Puffle', 'Nuclear Crystal Puffle', 'Gamma Crystal Titan', 'Creator Reactor Sovereign'] },
  { family: 'rockcandy', rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'],
    stages: ['Strawberry Crystal Puffle', 'Berry Geode Puffle', 'Sweetheart Crystal Warden', 'Crystal Bloom Titan', 'Eternal Berry Crystal'] },
  { family: 'rockcandy', rarity: ['uncommon', 'rare', 'epic', 'legendary', 'ultra'],
    stages: ['Lemon Quartz Puffle', 'Static Quartz Puffle', 'Thunder Shard Warden', 'Crystal Desert Titan', 'Eternal Lemon Quartz'] },
  { family: 'rockcandy', rarity: ['common', 'rare', 'epic', 'mythic', 'secret'],
    stages: ['Blueberry Geode Puffle', 'Sapphire Geode Puffle', 'Geode Armor Warden', 'Sapphire Springs Titan', 'Eternal Blueberry Geode'] },
  { family: 'rockcandy', rarity: ['legendary', 'mythic', 'ultra', 'ultra_secret', 'creator'],
    stages: ['Uranium Sugar Puffle', 'Uranium Geode Puffle', 'Radiation Pulse Warden', 'Atomic Crystal Titan', 'Eternal Uranium Sugar'] },
  { family: 'rockcandy', rarity: ['rare', 'epic', 'ancient', 'divine', 'creator'],
    stages: ['Nuclear Quartz Puffle', 'Gamma Quartz Puffle', 'Crystal Fallout Warden', 'Reactor Burst Titan', 'Eternal Nuclear Quartz'] },
  { family: 'rockcandy', rarity: ['common', 'epic', 'legendary', 'mythic', 'ancient'],
    stages: ['Toxic Candy Boulder Puffle', 'Radioactive Stampede Puffle', 'Toxic Shockwave Warden', 'Neon Swamp Titan', 'Eternal Toxic Boulder'] },
  { family: 'rockcandy', rarity: ['epic', 'legendary', 'ultra_secret', 'ancient', 'divine'],
    stages: ['Reactor Geode Puffle', 'Molten Geode Puffle', 'Meltdown Core Warden', 'Molten Reactor Titan', 'Eternal Reactor Geode'] },
  { family: 'rockcandy', rarity: ['secret', 'ultra_secret', 'ancient', 'divine', 'creator'],
    stages: ['Gamma Crystal Puffle', 'Gamma Nova Puffle', 'Photon Fallout Warden', 'Crystal Eclipse Titan', 'Gamma Reactor Sovereign'] },
];

/* The candy kingdoms. Every named variant is its own hatchable five-form line,
   so a Pink Cotton Candy Puffle can be bought as an egg, met in the wild, bred
   and evolved rather than only being described. Tertiary names follow the
   existing form ladder so no two species share a name. */
const CANDY_FAMILY_VARIANTS = {
  cottoncandy: ['Pink Cotton Candy', 'Blue Cotton Candy', 'Rainbow Cotton Candy', 'Radioactive Cotton Candy',
    'Frost Cotton Candy', 'Galaxy Cotton Candy', 'Golden Cotton Candy', 'Shadow Cotton Candy',
    'Crystal Cotton Candy', 'Celestial Cotton Candy'],
  chocolate: ['Milk Chocolate', 'Dark Chocolate', 'White Chocolate', 'Mint Chocolate', 'Caramel Chocolate',
    'Lava Chocolate', 'Truffle Chocolate', 'Cosmic Chocolate', 'Ancient Cocoa'],
  gummy: ['Rainbow Gummy', 'Toxic Gummy', 'Crystal Gummy', 'Frost Gummy', 'Bubble Gummy', 'Thunder Gummy',
    'Glow Gummy', 'Shadow Gummy'],
  marshmallow: ['Vanilla Marshmallow', 'Golden Marshmallow', 'Ghost Marshmallow', 'Crystal Marshmallow',
    'Holy Marshmallow', 'Nightmare Marshmallow', 'Galactic Marshmallow'],
  lollipop: ['Swirl Lollipop', 'Neon Lollipop', 'Crystal Lollipop', 'Cosmic Lollipop', 'Eclipse Lollipop',
    'Frost Lollipop'],
  icecream: ['Vanilla Scoop', 'Mint Scoop', 'Strawberry Scoop', 'Rainbow Scoop', 'Galaxy Scoop', 'Sundae'],
  soda: ['Cola', 'Orange Soda', 'Cherry Soda', 'Root Beer', 'Neon Fizz', 'Cosmic Soda'],
};

const CANDY_FAMILY_RARITY = {
  cottoncandy: ['common', 'uncommon', 'rare', 'epic', 'legendary'],
  chocolate: ['uncommon', 'rare', 'epic', 'legendary', 'mythic'],
  gummy: ['rare', 'epic', 'legendary', 'mythic', 'secret'],
  marshmallow: ['uncommon', 'rare', 'epic', 'legendary', 'mythic'],
  lollipop: ['rare', 'epic', 'legendary', 'mythic', 'ultra'],
  icecream: ['common', 'uncommon', 'rare', 'epic', 'legendary'],
  soda: ['uncommon', 'rare', 'epic', 'legendary', 'mythic'],
};

Object.keys(CANDY_FAMILY_VARIANTS).forEach((family) => {
  CANDY_FAMILY_VARIANTS[family].forEach((variant) => {
    PUFFLE_EVOLUTION_LINES.push({
      family,
      rarity: CANDY_FAMILY_RARITY[family],
      stages: [`${variant} Puffle`, `${variant} Sprite`, `${variant} Guardian`, `${variant} Titan`, `${variant} Sovereign`],
    });
  });
});

window.PUFFLE_EVOLUTION_CHAINS = {};

function puffleEvolutionKey(name) {
  return String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

(function registerPuffleEvolutionLines() {
  if (typeof ELEMENTS === 'undefined') return;

  /* Name lookup: an exact display name wins, then a "name without Puffle". */
  const byName = {};
  Object.keys(ELEMENTS).forEach((key) => {
    const name = String(ELEMENTS[key].name || '').trim().toLowerCase();
    if (name && !byName[name]) byName[name] = key;
    const short = name.replace(/\s+puffle$/, '');
    if (short && !byName[short]) byName[short] = key;
  });

  const table = typeof window !== 'undefined' ? window.LUMI_PUFFLE_VARIANTS : null;

  PUFFLE_EVOLUTION_LINES.forEach((entry) => {
    const stages = entry.stages;
    const familyKey = entry.family;
    const rarity = entry.rarity;
    const first = stages[0];
    const second = stages[1];
    const third = stages[2];
    const fourth = stages[3] || stages[2];
    const fifthName = stages[stages.length - 1];
    const family = PUFFLE_EVOLUTION_FAMILIES[familyKey] || PUFFLE_EVOLUTION_FAMILIES.nature;
    const lookup = String(first).trim().toLowerCase();
    let key = entry.key || byName[lookup] || byName[lookup.replace(/\s+puffle$/, '')] || null;

    /* A chain's first form has to be hatchable, so an unknown root is added. */
    if (!key) {
      key = `evo_${puffleEvolutionKey(first)}`;
      if (!ELEMENTS[key]) {
        ELEMENTS[key] = {
          name: first,
          primary: family.body,
          light: family.wing,
          deep: family.deep,
          accent: family.eye,
          trait: `${familyKey.charAt(0).toUpperCase() + familyKey.slice(1)} blood — its line runs ${fifthName}.`,
          blurb: `${first} is the first form of the ${familyKey} evolution line, and grows all the way to ${fifthName}.`,
          greeting: 'I am small now. You should see what I become.',
          likes: family.likes,
          puffleStyle: key,
          puffleElement: familyKey.charAt(0).toUpperCase() + familyKey.slice(1),
        };
        if (table && !table[key]) {
          table[key] = {
            hidden: true,
            tier: familyKey === 'secret' ? 'secret' : familyKey === 'rainbow' || familyKey === 'dragon' ? 'mythic' : 'rare',
            name: `${first} Puffle`,
            theme: `First form of the ${familyKey} evolution line.`,
            primary: family.body,
            secondary: family.wing,
            belly: family.wing,
            ear: family.wing,
            iris: family.eye,
            leaf: family.deep,
            leafGlow: family.eye,
            pads: family.wing,
          };
        }
        GENE_POWERS[key] = family.gene;
        TITAN_NAMES[key] = fifthName;
        TYPE_EGG_BASE_PRICE[key] = family.price;
        TYPE_EGG_PRICE[key] = discountedEggPrice(family.price);
        NAME_START[key] = [String(first).split(' ')[0], 'Puffle', 'Puff', 'Tuft'];
        if (!ELEMENT_KEYS.includes(key)) ELEMENT_KEYS.push(key);
        if (typeof TYPE_EGG_SPECIES !== 'undefined' && !TYPE_EGG_SPECIES.includes(key)) TYPE_EGG_SPECIES.push(key);
        if (typeof WILD_SPECIES !== 'undefined' && !WILD_SPECIES.includes(key)) WILD_SPECIES.push(key);
        family.habitats.forEach((scene) => {
          if (SCENES[scene] && !SCENES[scene].species.includes(key)) SCENES[scene].species.push(key);
        });
      }
    }

    window.PUFFLE_EVOLUTION_CHAINS[key] = { key, family: familyKey, stages: stages.slice(), colors: Array.isArray(entry.colors) ? entry.colors.slice() : null, rarity: Array.isArray(rarity) && rarity.length ? rarity : null };
  });

  if (table && typeof window.lumiPuffleSortKeys === 'function') window.LUMI_PUFFLE_VARIANT_KEYS = window.lumiPuffleSortKeys();
})();

window.puffleEvolutionLine = function puffleEvolutionLine(elementKey) {
  return window.PUFFLE_EVOLUTION_CHAINS[elementKey] || null;
};

/* The name of the form a puffle currently wears. A line's five names cover the
   twelve life stages, so growing up renames the puffle without changing its
   species: stage 1 is the hatchling name, stage 5 the ascension name. */
window.puffleFormName = function puffleFormName(sprite) {
  const isKey = typeof sprite === 'string';
  const key = isKey ? sprite : (sprite && sprite.element);
  const stage = isKey ? 'baby' : ((sprite && sprite.stage) || 'baby');
  const line = window.puffleEvolutionLine(key);
  if (!line || !Array.isArray(line.stages) || !line.stages.length) return null;
  const form = typeof window.puffleEvolutionStageIndex === 'function'
    ? window.puffleEvolutionStageIndex(stage)
    : 0;
  return line.stages[Math.min(form, line.stages.length - 1)] || null;
};

/* The colourway a line stage wears, when the line walks colours instead of
   elements. Club Penguin's line uses this to repaint a puffle as it grows. */
window.puffleEvolutionColour = function puffleEvolutionColour(elementKey, stage) {
  const line = window.PUFFLE_EVOLUTION_CHAINS[elementKey];
  if (!line || !Array.isArray(line.colors) || !line.colors.length) return null;
  /* The stage-to-form ladder lives once, in puffleEvolutionStageIndex below. */
  const index = Math.min(window.puffleEvolutionStageIndex(stage), line.colors.length - 1);
  return line.colors[index] || line.colors[0];
};

/* Which of the five named forms a life stage belongs to. The twelve age tiers
   split five ways: baby, then juvenile+sprite, then the three adult tiers, then
   elder+ancient+sensei, then the three ascensions. */
window.puffleEvolutionStageIndex = function puffleEvolutionStageIndex(stage) {
  const order = typeof STAGE_ORDER !== 'undefined' ? STAGE_ORDER : [];
  const index = order.indexOf(stage);
  if (index <= 0) return 0;
  if (index <= 2) return 1;
  if (index <= 5) return 2;
  if (index <= 8) return 3;
  return 4;
};
