/* Advanced care, bonding and companion system.

   The shipped care loop (needs, bond, diet, stages) stays exactly as it is.
   This module is the reference ladder on top of it: the eighteen care stats,
   the fourteen care states, twelve affection ranks, food groups and rare
   fruits, grooming and play lists, sleep states and dream realms, twenty
   personalities, ten training tracks and ranks, fifteen habitats, streak
   milestones, breeding gates, care evolutions, companion skills, the memory
   list, ten aura levels, the Hollowbond checklist and the Hollowborn Origin.

   Stats are derived, never stored: careProfileFor() reads the live needs and
   bond a sprite already has, so old saves get the full system with no
   migration and no second copy of the truth to drift. */

const CARE_STAT_DEFS = [
  { key: 'affection', name: 'Affection', icon: '❤️', group: 'Bond', blurb: 'How much the sprite wants to be near you.' },
  { key: 'happiness', name: 'Happiness', icon: '😊', group: 'Bond', blurb: 'The everyday mood, fed by play and treats.' },
  { key: 'energy', name: 'Energy', icon: '⚡', group: 'Body', blurb: 'What is left for games, training and travel.' },
  { key: 'hunger', name: 'Hunger', icon: '🍎', group: 'Body', blurb: 'A full belly. Low means a hungry sprite.' },
  { key: 'hydration', name: 'Hydration', icon: '💧', group: 'Body', blurb: 'Tracks the belly meter: a fed sprite drinks too.' },
  { key: 'comfort', name: 'Comfort', icon: '🛏️', group: 'Body', blurb: 'Rest and a clean nest, averaged.' },
  { key: 'magicStability', name: 'Magic Stability', icon: '✨', group: 'Body', blurb: 'A settled aura. Rises with bond, rest and grooming.' },
  { key: 'trust', name: 'Trust', icon: '🤝', group: 'Bond', blurb: 'Bond, held steady by a tidy nest.' },
  { key: 'trainingLevel', name: 'Training Level', icon: '🎓', group: 'Mind', blurb: 'Level on the long road, read as a percentage.' },
  { key: 'loyalty', name: 'Loyalty', icon: '🌟', group: 'Bond', blurb: 'Bond weighted by how happy the sprite is.' },
  { key: 'cleanliness', name: 'Cleanliness', icon: '🧼', group: 'Body', blurb: 'The nest-and-fur meter baths and brushes refill.' },
  { key: 'intelligence', name: 'Intelligence', icon: '🧠', group: 'Mind', blurb: 'Grows with level, so elders puzzle faster.' },
  { key: 'strength', name: 'Strength', icon: '🦴', group: 'Power', blurb: 'Level-driven power for duels and digging.' },
  { key: 'agility', name: 'Agility', icon: '🏃', group: 'Power', blurb: 'Level plus leftover energy.' },
  { key: 'magicPower', name: 'Magic Power', icon: '🔮', group: 'Power', blurb: 'Level and bond together shape the spell.' },
  { key: 'luck', name: 'Luck', icon: '🍀', group: 'Power', blurb: 'Bond and level raise the odds of rare finds.' },
  { key: 'mood', name: 'Mood', icon: '🌈', group: 'Mind', blurb: 'Joy, comfort and cleanliness blended.' },
  { key: 'motivation', name: 'Motivation', icon: '🔥', group: 'Mind', blurb: 'Wanting to train: joy, energy and bond.' },
];

const CARE_STATE_LADDER = [
  { key: 'neglected', name: 'Neglected', icon: '🕳️', min: 0, blurb: 'Nobody has visited in a while.', perks: ['No bonuses', 'Refuses tricks'] },
  { key: 'uncomfortable', name: 'Uncomfortable', icon: '😖', min: 0.12, blurb: 'The nest is cold and the belly is empty.', perks: ['Needs decay faster'] },
  { key: 'caredfor', name: 'Cared For', icon: '🍼', min: 0.24, blurb: 'The basics are handled.', perks: ['+2% XP'] },
  { key: 'comfortable', name: 'Comfortable', icon: '🛋️', min: 0.34, blurb: 'Fed, clean and rested.', perks: ['+5% XP', 'Grooming pays a little more'] },
  { key: 'happy', name: 'Happy', icon: '😊', min: 0.44, blurb: 'A sprite that expects good things.', perks: ['+8% XP', '+1 game coin per care action'] },
  { key: 'cheerful', name: 'Cheerful', icon: '😄', min: 0.52, blurb: 'Bouncing before you ask.', perks: ['+10% XP', 'New emote', 'Faster play recovery'] },
  { key: 'delighted', name: 'Delighted', icon: '🤩', min: 0.60, blurb: 'Every visit is a small festival.', perks: ['+13% XP', 'Rare food drops', 'Hidden dialogue'] },
  { key: 'bonded', name: 'Bonded', icon: '💖', min: 0.68, blurb: 'It looks for you in the room.', perks: ['+16% XP', 'Partner ability', 'Special idle animation'] },
  { key: 'trusted', name: 'Trusted', icon: '🫱', min: 0.75, blurb: 'It lets you carry it without a flinch.', perks: ['+19% XP', 'Companion follow', 'Secret quest leads'] },
  { key: 'devoted', name: 'Devoted', icon: '💞', min: 0.82, blurb: 'It would follow you into the Hollow.', perks: ['+22% XP', 'Exclusive evolution', 'Rare trait chance'] },
  { key: 'soulbound', name: 'Soulbound', icon: '🔗', min: 0.88, blurb: 'Two auras that answer each other.', perks: ['+26% XP', 'Shared buff', 'Aura trail'] },
  { key: 'legendarycompanion', name: 'Legendary Companion', icon: '🏆', min: 0.93, blurb: 'Tales are told about the pair of you.', perks: ['+30% XP', 'Ultimate assist', 'Companion title'] },
  { key: 'eternalcompanion', name: 'Eternal Companion', icon: '🌠', min: 0.97, blurb: 'Care that has outlasted every season.', perks: ['+35% XP', 'Permanent small buffs', 'Eternal aura'] },
  { key: 'hollowbonded', name: 'Hollowbonded', icon: '👻', min: 0.995, blurb: 'The Hollow itself keeps a thread between you.', perks: ['+40% XP', 'Hollowbond aura', 'Origin path open'] },
];

const CARE_AFFECTION_LEVELS = [
  { rank: 1, key: 'stranger', name: 'Stranger', min: 0, rewards: ['Basic petting'] },
  { rank: 2, key: 'acquaintance', name: 'Acquaintance', min: 6, rewards: ['New emote: wave'] },
  { rank: 3, key: 'familiar', name: 'Familiar', min: 14, rewards: ['Reaction: hops when you arrive', '+2% XP'] },
  { rank: 4, key: 'friend', name: 'Friend', min: 22, rewards: ['Companion dialogue', '+4% XP'] },
  { rank: 5, key: 'trustedfriend', name: 'Trusted Friend', min: 32, rewards: ['Reaction: leans in', 'Grooming bonus'] },
  { rank: 6, key: 'companion', name: 'Companion', min: 42, rewards: ['Follows on walks', '+7% XP'] },
  { rank: 7, key: 'loyalcompanion', name: 'Loyal Companion', min: 52, rewards: ['Shared ability bonus', 'Rare food chance'] },
  { rank: 8, key: 'battlepartner', name: 'Battle Partner', min: 62, rewards: ['Combat assist', '+11% XP'] },
  { rank: 9, key: 'devotedally', name: 'Devoted Ally', min: 72, rewards: ['Exclusive evolution path', 'Cosmetic aura'] },
  { rank: 10, key: 'soulboundpartner', name: 'Soulbound Partner', min: 82, rewards: ['Story chapter', 'Shared healing'] },
  { rank: 11, key: 'eternalcompanion', name: 'Eternal Companion', min: 91, rewards: ['Eternal aura', 'Companion title'] },
  { rank: 12, key: 'hollowbonded', name: 'Hollowbonded', min: 100, rewards: ['Hollowbond transformation', 'Exclusive aura', 'Unique evolution', 'Origin form'] },
];

const CARE_FOOD_GROUPS = [
  { key: 'berries', name: 'Berries', icon: '🍓', benefit: 'Happiness and affection', gain: { happiness: 8, affection: 3 } },
  { key: 'wildfruit', name: 'Wild Fruits', icon: '🍇', benefit: 'Hunger and energy', gain: { hunger: 12, energy: 4 } },
  { key: 'mushrooms', name: 'Mushrooms', icon: '🍄', benefit: 'Magic stability', gain: { magicStability: 9, hunger: 6 } },
  { key: 'honey', name: 'Honey', icon: '🍯', benefit: 'Mood and motivation', gain: { mood: 10, motivation: 5 } },
  { key: 'nuts', name: 'Nuts', icon: '🥜', benefit: 'Strength growth', gain: { strength: 5, hunger: 8 } },
  { key: 'flowers', name: 'Flowers', icon: '🌸', benefit: 'Comfort and trust', gain: { comfort: 7, trust: 3 } },
  { key: 'fish', name: 'Fish', icon: '🐟', benefit: 'Intelligence and XP growth', gain: { intelligence: 6, xp: 4 } },
  { key: 'meat', name: 'Meat', icon: '🥩', benefit: 'Strength and training XP', gain: { strength: 8, trainingXp: 5 } },
  { key: 'vegetables', name: 'Vegetables', icon: '🥕', benefit: 'Hydration and cleanliness', gain: { hydration: 8, cleanliness: 3 } },
  { key: 'orchard', name: 'Orchard Fruit', icon: '🍎', benefit: 'Everything a little', gain: { hunger: 6, happiness: 6, energy: 3 } },
];

const CARE_RARE_FOODS = [
  { key: 'moonfruit', name: 'Moon Fruit', icon: '🌙', trait: 'Dreamy', effect: 'Affection and night XP' },
  { key: 'sunfruit', name: 'Sun Fruit', icon: '☀️', trait: 'Radiant', effect: 'Happiness and day XP' },
  { key: 'starfruit', name: 'Star Fruit', icon: '⭐', trait: 'Star-Touched', effect: 'Luck and rare traits' },
  { key: 'nebulafruit', name: 'Nebula Fruit', icon: '🌌', trait: 'Nebular', effect: 'Magic power and evolution chance' },
  { key: 'cosmicfruit', name: 'Cosmic Fruit', icon: '☄️', trait: 'Cosmic', effect: 'All power stats' },
  { key: 'celestialfruit', name: 'Celestial Fruit', icon: '✨', trait: 'Celestial', effect: 'Trust and aura levels' },
  { key: 'voidfruit', name: 'Void Fruit', icon: '🕳️', trait: 'Void-Touched', effect: 'Rare evolution and breeding odds' },
  { key: 'prismfruit', name: 'Prism Fruit', icon: '🌈', trait: 'Prismatic', effect: 'Mood and appearance rating' },
  { key: 'divinefruit', name: 'Divine Fruit', icon: '👑', trait: 'Divine', effect: 'Loyalty and companion XP' },
  { key: 'hollowfruit', name: 'Hollow Fruit', icon: '👻', trait: 'Hollowbound', effect: 'Hollowbond progress and Origin odds' },
];

const CARE_GROOMING_ACTIONS = [
  { key: 'brush', name: 'Brush', icon: '🧹', gains: ['Cleanliness', 'Appearance'], note: 'The everyday tidy-up.' },
  { key: 'wash', name: 'Wash', icon: '🚿', gains: ['Cleanliness', 'Happiness'], note: 'Biggest cleanliness jump.' },
  { key: 'clean', name: 'Clean', icon: '🧼', gains: ['Cleanliness', 'Comfort'], note: 'Nest and paws.' },
  { key: 'perfume', name: 'Perfume', icon: '🌸', gains: ['Mood', 'Affection'], note: 'A small mood lift.' },
  { key: 'polish', name: 'Polish', icon: '✨', gains: ['Appearance', 'Happiness'], note: 'Best on shiny coats.' },
  { key: 'feathercare', name: 'Feather Care', icon: '🪽', gains: ['Agility', 'Trust'], note: 'Winged sprites only.' },
  { key: 'scalecare', name: 'Scale Care', icon: '🔥', gains: ['Strength', 'Cleanliness'], note: 'Draconic and scaled sprites.' },
  { key: 'crystalpolish', name: 'Crystal Polish', icon: '❄️', gains: ['Magic Stability', 'Appearance'], note: 'Crystal and ice sprites.' },
  { key: 'auraalignment', name: 'Aura Alignment', icon: '🌟', gains: ['Magic Stability', 'Aura level'], note: 'Raises the aura ladder.' },
  { key: 'purification', name: 'Magical Purification', icon: '🔮', gains: ['Magic Stability', 'Trust', 'Mood'], note: 'The full cleansing ritual.' },
];

const CARE_PLAY_ACTIVITIES = [
  { key: 'fetch', name: 'Fetch', icon: '🎾', gains: ['Training XP', 'Happiness'], cost: 6 },
  { key: 'starchase', name: 'Star Chase', icon: '⭐', gains: ['Agility', 'Training XP'], cost: 8 },
  { key: 'fishing', name: 'Fishing', icon: '🎣', gains: ['Gathering XP', 'Fish'], cost: 5 },
  { key: 'puzzles', name: 'Puzzles', icon: '🧩', gains: ['Intelligence', 'Wisdom XP'], cost: 4 },
  { key: 'racing', name: 'Racing', icon: '🏃', gains: ['Speed XP', 'Happiness'], cost: 10 },
  { key: 'moondance', name: 'Moon Dance', icon: '💃', gains: ['Mood', 'Affection'], cost: 7 },
  { key: 'spellcatching', name: 'Spell Catching', icon: '🪄', gains: ['Magic XP', 'Magic Power'], cost: 9 },
  { key: 'butterflyhunt', name: 'Butterfly Hunt', icon: '🦋', gains: ['Luck', 'Secret discovery'], cost: 5 },
  { key: 'treeclimbing', name: 'Tree Climbing', icon: '🌳', gains: ['Strength', 'Exploration XP'], cost: 8 },
  { key: 'treasuredigging', name: 'Treasure Digging', icon: '💎', gains: ['Gathering XP', 'Coins'], cost: 9 },
];

const CARE_SLEEP_STATES = [
  { key: 'energetic', name: 'Energetic', icon: '⚡', min: 92, note: 'Ready for anything.' },
  { key: 'awake', name: 'Awake', icon: '😊', min: 78, note: 'Eyes open, tail going.' },
  { key: 'relaxed', name: 'Relaxed', icon: '🛋️', min: 64, note: 'Comfortable and slow.' },
  { key: 'sleepy', name: 'Sleepy', icon: '🥱', min: 50, note: 'Yawning between steps.' },
  { key: 'tired', name: 'Tired', icon: '😪', min: 36, note: 'Wants a nap now.' },
  { key: 'exhausted', name: 'Exhausted', icon: '🥴', min: 22, note: 'Barely standing.' },
  { key: 'sleeping', name: 'Sleeping', icon: '😴', min: 8, note: 'Recovering energy.' },
  { key: 'deepsleep', name: 'Deep Sleep', icon: '🛌', min: 0, note: 'Double energy recovery.' },
  { key: 'dreaming', name: 'Dreaming', icon: '💭', min: 0, note: 'Rolling a dream item.' },
  { key: 'astraldreaming', name: 'Astral Dreaming', icon: '🌌', min: 0, note: 'Rare encounters and evolution nudges.' },
];

const CARE_DREAM_REALMS = [
  { key: 'forest', name: 'Forest Dream', icon: '🌲', reward: 'Herb and berry dream items' },
  { key: 'moon', name: 'Moon Dream', icon: '🌙', reward: 'Calm memories, mood bonus' },
  { key: 'solar', name: 'Solar Dream', icon: '☀️', reward: 'Energy on waking' },
  { key: 'celestial', name: 'Celestial Dream', icon: '✨', reward: 'Aura progress' },
  { key: 'cosmic', name: 'Cosmic Dream', icon: '🌌', reward: 'Rare trait chance' },
  { key: 'hollow', name: 'Hollow Dream', icon: '👻', reward: 'Hollowbond progress' },
];

const CARE_PERSONALITIES = [
  { key: 'playful', name: 'Playful', icon: '🎾', likes: ['fetch', 'racing'], food: 'berries', bonus: 'Play recovers more joy' },
  { key: 'curious', name: 'Curious', icon: '🔍', likes: ['butterflyhunt', 'puzzles'], food: 'wildfruit', bonus: 'Finds secrets more often' },
  { key: 'brave', name: 'Brave', icon: '🔥', likes: ['treeclimbing', 'spellcatching'], food: 'meat', bonus: 'Fights with more attack' },
  { key: 'wise', name: 'Wise', icon: '📖', likes: ['puzzles', 'spellcatching'], food: 'fish', bonus: 'Training XP bonus' },
  { key: 'shy', name: 'Shy', icon: '🙈', likes: ['fishing', 'moondance'], food: 'flowers', bonus: 'Trust gains faster in quiet care' },
  { key: 'energetic', name: 'Energetic', icon: '⚡', likes: ['racing', 'starchase'], food: 'honey', bonus: 'Spends energy slower' },
  { key: 'lazy', name: 'Lazy', icon: '🛋️', likes: ['moondance', 'puzzles'], food: 'orchard', bonus: 'Sleeps deeper' },
  { key: 'protective', name: 'Protective', icon: '🛡️', likes: ['fetch', 'treeclimbing'], food: 'nuts', bonus: 'Defense in duels' },
  { key: 'greedy', name: 'Greedy', icon: '🪙', likes: ['treasuredigging', 'fishing'], food: 'orchard', bonus: 'More coins from gathering' },
  { key: 'loyal', name: 'Loyal', icon: '🤝', likes: ['fetch', 'moondance'], food: 'berries', bonus: 'Bond gains faster' },
  { key: 'fearless', name: 'Fearless', icon: '🦁', likes: ['racing', 'treeclimbing'], food: 'meat', bonus: 'No fear penalties' },
  { key: 'calm', name: 'Calm', icon: '🌊', likes: ['fishing', 'moondance'], food: 'vegetables', bonus: 'Magic stability recovers' },
  { key: 'mischievous', name: 'Mischievous', icon: '😈', likes: ['butterflyhunt', 'treasuredigging'], food: 'honey', bonus: 'Steals extra treats' },
  { key: 'serious', name: 'Serious', icon: '📐', likes: ['puzzles', 'racing'], food: 'nuts', bonus: 'Training ranks faster' },
  { key: 'cheerful', name: 'Cheerful', icon: '😄', likes: ['moondance', 'fetch'], food: 'berries', bonus: 'Mood floor is higher' },
  { key: 'kind', name: 'Kind', icon: '💗', likes: ['fishing', 'butterflyhunt'], food: 'flowers', bonus: 'Heals companions' },
  { key: 'competitive', name: 'Competitive', icon: '🏆', likes: ['racing', 'starchase'], food: 'fish', bonus: 'Wins more duels' },
  { key: 'adventurous', name: 'Adventurous', icon: '🧭', likes: ['treasuredigging', 'treeclimbing'], food: 'wildfruit', bonus: 'Exploration XP bonus' },
  { key: 'elegant', name: 'Elegant', icon: '👑', likes: ['moondance', 'spellcatching'], food: 'orchard', bonus: 'Appearance rating higher' },
  { key: 'mysterious', name: 'Mysterious', icon: '🌫️', likes: ['spellcatching', 'butterflyhunt'], food: 'mushrooms', bonus: 'Hollowbond progress faster' },
];

const CARE_TRAINING_TRACKS = [
  { key: 'power', name: 'Power', icon: '⚔️', stat: 'strength' },
  { key: 'defense', name: 'Defense', icon: '🛡️', stat: 'comfort' },
  { key: 'speed', name: 'Speed', icon: '🏃', stat: 'agility' },
  { key: 'magic', name: 'Magic', icon: '🔮', stat: 'magicPower' },
  { key: 'wisdom', name: 'Wisdom', icon: '🧠', stat: 'intelligence' },
  { key: 'luck', name: 'Luck', icon: '🍀', stat: 'luck' },
  { key: 'exploration', name: 'Exploration', icon: '🕵️', stat: 'motivation' },
  { key: 'gathering', name: 'Gathering', icon: '⛏️', stat: 'hunger' },
  { key: 'flying', name: 'Flying', icon: '🪽', stat: 'energy' },
  { key: 'elemental', name: 'Elemental Mastery', icon: '🔥', stat: 'magicStability' },
];

const CARE_TRAINING_RANKS = [
  { rank: 1, name: 'Novice', min: 0 },
  { rank: 2, name: 'Apprentice', min: 40 },
  { rank: 3, name: 'Adept', min: 120 },
  { rank: 4, name: 'Skilled', min: 260 },
  { rank: 5, name: 'Expert', min: 480 },
  { rank: 6, name: 'Master', min: 800 },
  { rank: 7, name: 'Grandmaster', min: 1300 },
  { rank: 8, name: 'Legend', min: 2000 },
  { rank: 9, name: 'Mythic Master', min: 3000 },
  { rank: 10, name: 'Hollow Master', min: 4400 },
];

const CARE_HABITATS = [
  { key: 'forestgrove', name: 'Forest Grove', icon: '🌲', matches: ['nature', 'grass', 'leaf', 'blossom', 'sprout'], bonus: '+Happiness, herbs' },
  { key: 'mushroomhollow', name: 'Mushroom Hollow', icon: '🍄', matches: ['mushroom', 'poison', 'spore'], bonus: '+Magic stability, spores' },
  { key: 'ancientwoods', name: 'Ancient Woods', icon: '🌿', matches: ['elder', 'ancient', 'wood', 'primal'], bonus: '+XP while resting' },
  { key: 'volcanocore', name: 'Volcano Core', icon: '🌋', matches: ['fire', 'lava', 'ember', 'volcanic'], bonus: '+Strength, ember food' },
  { key: 'frozenpeaks', name: 'Frozen Peaks', icon: '❄️', matches: ['ice', 'frost', 'snow', 'glacial'], bonus: '+Comfort, crystal food' },
  { key: 'crystaldesert', name: 'Crystal Desert', icon: '🏜️', matches: ['crystal', 'earth', 'sand', 'metal'], bonus: '+Gathering, gems' },
  { key: 'moongarden', name: 'Moon Garden', icon: '🌙', matches: ['moon', 'lunar', 'night'], bonus: '+Affection at night' },
  { key: 'solarsanctuary', name: 'Solar Sanctuary', icon: '☀️', matches: ['light', 'sun', 'solar', 'holy'], bonus: '+Happiness by day' },
  { key: 'oceankingdom', name: 'Ocean Kingdom', icon: '🌊', matches: ['water', 'sea', 'ocean', 'tidal', 'river'], bonus: '+Hydration, fish' },
  { key: 'skyisland', name: 'Sky Island', icon: '☁️', matches: ['wind', 'sky', 'cloud', 'air'], bonus: '+Agility, flying XP' },
  { key: 'stormtemple', name: 'Storm Temple', icon: '⚡', matches: ['electric', 'storm', 'thunder', 'static'], bonus: '+Speed, storm food' },
  { key: 'voidrealm', name: 'Void Realm', icon: '🕳️', matches: ['void', 'shadow', 'dark', 'abyss'], bonus: '+Rare traits, void food' },
  { key: 'celestialsanctuary', name: 'Celestial Sanctuary', icon: '✨', matches: ['celestial', 'spirit', 'soul', 'star'], bonus: '+Aura progress' },
  { key: 'cosmicobservatory', name: 'Cosmic Observatory', icon: '🌌', matches: ['cosmic', 'galaxy', 'nebula', 'astral'], bonus: '+Magic power, star food' },
  { key: 'hollowbornnexus', name: 'Hollowborn Nexus', icon: '👻', matches: ['hollow', 'creator', 'secret', 'origin', 'rainbow'], bonus: 'Hollowbond progress' },
];

/* Every rung pays something the game actually owns: pantry snacks from the
   SNACKS table and coins into the wallet. The first two rungs are snacks only,
   so a brand-new keeper's first care action still pays exactly its own coins
   and a care streak never rewrites the small early-game economy. What a rung
   pays is written here once; the sheet prints it through
   careStreakRewardLabel so the label can never promise more than the claim. */
const CARE_STREAK_STEPS = [
  { days: 1, snack: 'honey', snacks: 3 },
  { days: 3, snack: 'cookie', snacks: 2 },
  { days: 7, snack: 'mooncake', snacks: 3, coins: 250 },
  { days: 14, snack: 'fizz', snacks: 3, coins: 600 },
  { days: 30, coins: 1500 },
  { days: 60, coins: 3000 },
  { days: 100, coins: 5000 },
  { days: 180, coins: 8000 },
  { days: 365, coins: 12000 },
  { days: 1000, coins: 25000 },
];

const CARE_BREED_REQUIREMENTS = [
  { key: 'affection', name: 'Affection', icon: '❤️', min: 60 },
  { key: 'trust', name: 'Trust', icon: '🤝', min: 55 },
  { key: 'happiness', name: 'Happiness', icon: '😊', min: 55 },
  { key: 'habitat', name: 'Habitat Compatibility', icon: '🏡', min: 1 },
  { key: 'bond', name: 'Bond Rank', icon: '⭐', min: 50 },
];

const CARE_BREED_OUTCOMES = [
  'Rare traits', 'Hybrid forms', 'New colours', 'Bonus stats', 'Hidden evolutions', 'Exclusive species',
];

const CARE_EVOLUTION_RULES = [
  'Bond level', 'Specific foods', 'Specific weather', 'Specific time', 'Personality',
  'Habitat', 'Training rank', 'Quest completion', 'Care streak',
];

const CARE_EVOLUTION_EXAMPLE = {
  from: 'Moon Sprite', to: 'Lunar Guardian',
  needs: ['Affection 100', 'Lunar Habitat', 'Moon Fruit', 'Full Moon Event'],
};

/* Every skill pays something the effect merge already understands, so a
   companion that has learned Auto Gather actually finds coins instead of
   listing a skill that does nothing. The bond thresholds are the ladder. */
const CARE_COMPANION_SKILLS = [
  { key: 'follow', bond: 10, name: 'Follow Commands', icon: '🐾', effect: { petCoins: 1 } },
  { key: 'gather', bond: 25, name: 'Auto Gather', icon: '🌿', effect: { gameCoins: 1 } },
  { key: 'harvest', bond: 40, name: 'Auto Harvest', icon: '🧺', effect: { gameCoins: 1 } },
  { key: 'fishing', bond: 55, name: 'Auto Fishing', icon: '🎣', effect: { petCoins: 1 } },
  { key: 'explore', bond: 65, name: 'Exploration Bonus', icon: '🧭', effect: { xp: 0.02 } },
  { key: 'combat', bond: 75, name: 'Combat Assist', icon: '⚔️', effect: { xp: 0.03 } },
  { key: 'heal', bond: 85, name: 'Healing Support', icon: '💗', effect: { petBond: 1.05 } },
  { key: 'buff', bond: 92, name: 'Buff Skill', icon: '✨', effect: { xp: 0.05 } },
  { key: 'ultimate', bond: 100, name: 'Ultimate Companion Attack', icon: '🔥', effect: { gameCoins: 2 } },
];

/* The XP numbers mirror the perks printed on each rung, and the audit parses
   that text and fails if the two ever disagree — a rung cannot promise +13%
   while its effect bag pays 8%. Uncomfortable is the only rung with teeth:
   the neglect penalty speeds decay instead of paying a bonus. */
const CARE_STATE_EFFECTS = {
  neglected: {},
  uncomfortable: { decay: 1.2 },
  caredfor: { xp: 0.02 },
  comfortable: { xp: 0.05 },
  happy: { xp: 0.08, petCoins: 1 },
  cheerful: { xp: 0.1 },
  delighted: { xp: 0.13 },
  bonded: { xp: 0.16 },
  trusted: { xp: 0.19 },
  devoted: { xp: 0.22 },
  soulbound: { xp: 0.26 },
  legendarycompanion: { xp: 0.3 },
  eternalcompanion: { xp: 0.35 },
  hollowbonded: { xp: 0.4 },
};

const CARE_MEMORY_KINDS = [
  'Favourite food', 'Favourite habitat', 'Favourite activity', 'Time spent together',
  'Major victories', 'Special events', 'Evolution milestones',
];

const CARE_AURA_LADDER = [
  { level: 1, name: 'Soft Glow', min: 0 },
  { level: 2, name: 'Nature Aura', min: 0.18 },
  { level: 3, name: 'Sparkles', min: 0.30 },
  { level: 4, name: 'Magic Trail', min: 0.42 },
  { level: 5, name: 'Floating Runes', min: 0.52 },
  { level: 6, name: 'Elemental Effects', min: 0.62 },
  { level: 7, name: 'Halo', min: 0.72 },
  { level: 8, name: 'Star Particles', min: 0.82 },
  { level: 9, name: 'Nebula Aura', min: 0.91 },
  { level: 10, name: 'Hollowborn Energy', min: 0.99 },
];

const CARE_HOLLOWBOND_REQUIREMENTS = [
  'Maximum level', 'Maximum affection', 'Maximum trust', 'Maximum happiness',
  'Legendary Companion rank', 'Soulbound status', 'Qualifying quest chain',
  'Rare materials', 'Habitat mastery', 'Evolution completion',
];

const CARE_HOLLOWBOND_REWARDS = [
  '👻 Hollowbond Transformation', '✨ Exclusive Aura', '🌈 Unique Evolution',
  '⚡ New Abilities', '👑 Special Title', '🪽 Legendary Appearance',
  '🔥 Permanent Stat Bonuses', '🌌 Unique Companion Form',
];

const CARE_ORIGIN_EFFECTS = [
  'Rainbow Aurora', 'Celestial Fire', 'Cosmic Storms', 'Floating Constellations',
  'Living Runes', 'Divine Halo', 'Spectral Wings', 'Reality Distortion',
  'Dimensional Tears', 'Orbiting Galaxies', 'Infinite Energy Streams',
];

/* ------------------------------------------------------------------ *
 * Accessors. Everything clamps, so a stale save or a missing table
 * answers with the first rung instead of undefined.
 * ------------------------------------------------------------------ */

function careMeter(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : fallback;
}

function careLevelWarm(level) {
  const n = Math.max(1, Number(level) || 1);
  return Math.min(1, Math.log10(n + 1) / 4);
}

/* The eighteen stats, read from the meters a sprite already has. */
function careProfileFor(s = null) {
  if (!s) return null;
  const needs = s.needs || {};
  const bond = careMeter(s.bond, 0);
  const hunger = careMeter(needs.hunger, 55);
  const energy = careMeter(needs.energy, 65);
  const joy = careMeter(needs.joy, 60);
  const clean = careMeter(needs.clean, 65);
  const warm = careLevelWarm(s.level);
  const round = Math.round;
  const stats = {
    affection: round(bond),
    happiness: round(joy),
    energy: round(energy),
    hunger: round(hunger),
    hydration: round(hunger * 0.94),
    comfort: round((energy + clean) / 2),
    magicStability: round(bond * 0.5 + energy * 0.3 + clean * 0.2),
    trust: round(bond * 0.9 + clean * 0.1),
    trainingLevel: round(warm * 100),
    loyalty: round(bond * 0.8 + joy * 0.2),
    cleanliness: round(clean),
    intelligence: round(Math.min(100, 20 + warm * 80)),
    strength: round(Math.min(100, 15 + warm * 85)),
    agility: round(Math.min(100, 20 + warm * 70 + energy * 0.1)),
    magicPower: round(Math.min(100, 10 + warm * 70 + bond * 0.2)),
    luck: round(Math.min(100, 30 + bond * 0.35 + warm * 35)),
    mood: round(joy * 0.6 + energy * 0.2 + clean * 0.2),
    motivation: round(joy * 0.4 + energy * 0.4 + bond * 0.2),
  };
  return CARE_STAT_DEFS.map((def) => ({ ...def, value: careMeter(stats[def.key], 0) }));
}

function careStatsFor(s = null) {
  const profile = careProfileFor(s);
  if (!profile) return null;
  const stats = {};
  profile.forEach((row) => { stats[row.key] = row.value; });
  return stats;
}

/* Bond leads, with happiness and trust close behind, and the body meters
   paying the rest. 0..1. */
function careScoreOf(stats = null) {
  if (!stats) return 0;
  const pick = (key) => careMeter(stats[key], 0) / 100;
  const body = ['energy', 'hunger', 'comfort', 'cleanliness', 'magicStability'];
  const bodyAvg = body.reduce((sum, key) => sum + pick(key), 0) / body.length;
  return Math.max(0, Math.min(1,
    pick('affection') * 0.25 + pick('happiness') * 0.2 + pick('trust') * 0.2 + bodyAvg * 0.35));
}

function careStateAt(score) {
  const value = Math.max(0, Number(score) || 0);
  let found = CARE_STATE_LADDER[0];
  CARE_STATE_LADDER.forEach((row) => { if (value >= row.min) found = row; });
  return found;
}

function careStateFor(s = null) {
  const stats = careStatsFor(s);
  if (!stats) return { ...CARE_STATE_LADDER[0], score: 0, stats: null };
  const score = careScoreOf(stats);
  return { ...careStateAt(score), score, stats };
}

function careAffectionFor(bond = 0) {
  const value = careMeter(bond, 0);
  let found = CARE_AFFECTION_LEVELS[0];
  CARE_AFFECTION_LEVELS.forEach((row) => { if (value >= row.min) found = row; });
  return found;
}

function careAuraFor(score = 0) {
  const value = Math.max(0, Number(score) || 0);
  let found = CARE_AURA_LADDER[0];
  CARE_AURA_LADDER.forEach((row) => { if (value >= row.min) found = row; });
  return found;
}

function careTrainingPointsFor(s = null) {
  if (!s) return 0;
  const level = Math.max(0, Number(s.level) || 0);
  const bond = careMeter(s.bond, 0);
  return Math.round(level + bond * 4 + (Number(s.careStreak) || 0) * 6);
}

function careTrainingRankFor(points = 0) {
  const value = Math.max(0, Number(points) || 0);
  let found = CARE_TRAINING_RANKS[0];
  CARE_TRAINING_RANKS.forEach((row) => { if (value >= row.min) found = row; });
  return found;
}

function careCompanionSkillsFor(bond = 0) {
  const value = careMeter(bond, 0);
  return CARE_COMPANION_SKILLS.filter((skill) => value >= skill.bond);
}

/* The next companion rung and how far the bond has to climb, so the care card
   prints what the next point buys instead of only what this rung pays. */
function careNextSkillFor(s = null) {
  const bond = Math.max(0, Math.min(100, Number(s && s.bond) || 0));
  const next = CARE_COMPANION_SKILLS.find((skill) => bond < skill.bond) || null;
  return next ? { ...next, toGo: Math.max(0, Math.round((next.bond - bond) * 10) / 10) } : null;
}

/* One care action's bond step and what that step does to the next companion
   rung. The values mirror the actions: a pet pays 2, a belly rub 6 (both scaled
   by a companion's pet-bond bonus), a bath 2.5, a dish the 1.2 every dish pays
   plus its own bond, one nap cycle 1.5, and a long sleep one step per cycle. */
const CARE_BOND_STEPS = [
  { key: 'pet', label: 'Pet', icon: '🤲', bond: 2, scaled: true },
  { key: 'rub', label: 'Belly rub', icon: '🤲', bond: 6, scaled: true },
  { key: 'bath', label: 'Bath', icon: '🛁', bond: 2.5 },
  { key: 'feed', label: 'Feed', icon: '🍎', bond: 1.2, byDish: true },
  { key: 'nap', label: 'Nap', icon: '🌙', bond: 1.5 },
  { key: 'sleep', label: 'Long sleep', icon: '🛌', bond: 1.5, cycles: true },
];

function careBondStepFor(key) {
  return CARE_BOND_STEPS.find((step) => step.key === key) || null;
}

function careBondGainFor(key, s = null) {
  const step = careBondStepFor(key);
  if (!step) return 0;
  /* SLEEP_CYCLES lives in data.js, which loads after this file, so it is read
     here, at call time, rather than baked into the table. */
  const cycles = step.cycles ? Math.max(1, Number(typeof SLEEP_CYCLES === 'number' ? SLEEP_CYCLES : 2)) : 1;
  const effects = step.scaled && s && typeof spriteEffects === 'function' ? spriteEffects(s) : null;
  const mult = step.scaled ? Math.max(0, Number(effects && effects.petBond) || 1) : 1;
  return step.bond * cycles * mult;
}

function careBondAmount(value) {
  const amount = Math.round((Number(value) || 0) * 10) / 10;
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(1);
}

/* What one button does to the next rung: the bond it pays, the rung it is
   aiming at, and the gap left afterwards. A step that reaches the rung is the
   one the button calls out. */
function careBondPreviewFor(s = null, key = '') {
  const step = careBondStepFor(key);
  const next = careNextSkillFor(s);
  const bond = Math.max(0, Math.min(100, Number(s && s.bond) || 0));
  const gain = careBondGainFor(key, s);
  const after = Math.min(100, bond + gain);
  return {
    key,
    label: step ? step.label : 'Care',
    icon: step ? step.icon : '💗',
    gain,
    byDish: !!(step && step.byDish),
    next,
    toGoAfter: next ? Math.max(0, Math.ceil(next.bond - after - 0.001)) : 0,
    crosses: !!next && after >= next.bond,
  };
}

function careBondTagFor(s, key) {
  const preview = careBondPreviewFor(s, key);
  if (!preview.gain) return '';
  return `+${careBondAmount(preview.gain)}${preview.byDish ? '+' : ''}`;
}

function careBondTitleFor(s, key) {
  const preview = careBondPreviewFor(s, key);
  if (!preview.gain) return '';
  const gain = `${careBondAmount(preview.gain)} bond${preview.byDish ? ' plus the dish' : ''}`;
  if (!preview.next) return `+${gain} · every rung learned`;
  if (preview.crosses) return `+${gain} · reaches ${preview.next.name} (bond ${preview.next.bond})`;
  return `+${gain} · ${preview.next.name} in ${preview.toGoAfter} more`;
}

/* The two markup pieces every care button needs: a badge with the bond step and
   a title that names what it does to the next rung. Kept here so the home room,
   the sent-home card and the residents sheet all read one source. */
function careBondTagHTML(s, key) {
  const tag = careBondTagFor(s, key);
  return tag ? `<span class="care-bond-tag">${esc(tag)}</span>` : '';
}

function careBondTitleHTML(s, key, label) {
  const shown = careBondTitleFor(s, key);
  return esc(shown ? `${label} · ${shown}` : String(label));
}

function careBondNextLineFor(s) {
  const next = careNextSkillFor(s);
  if (!next) return '💗 every companion rung is learned';
  return `💗 ${next.icon} ${next.name} in ${next.toGo}`;
}

/* The sprite card's version: the four everyday steps side by side, so the card
   says which care moves the bond fastest without opening the codex. */
function careBondStepsLineFor(s) {
  const steps = ['rub', 'bath', 'pet', 'feed']
    .map((key) => {
      const step = careBondStepFor(key);
      return step ? `${step.icon} +${careBondAmount(careBondGainFor(key, s))}` : '';
    })
    .filter(Boolean)
    .join(' · ');
  const next = careNextSkillFor(s);
  return next ? `${steps} bond per care · ${next.icon} ${next.name} in ${next.toGo}` : `${steps} bond per care · every rung learned`;
}

/* The rung and the skills, as numbers the game already multiplies: XP, coins
   per care action, coins per game and the global need-decay rate. The sheet
   prints this bag and spriteEffects() merges it, so a printed perk is the
   bonus a fight and a game actually get. */
/* ---- daily wish, decay forecast & inherited bond ---- */

/* A pet asks for one small thing a day. The wish is a pure hash of the sprite
   id and the local day, so a reload cannot reroll it and two pets never ask in
   lockstep. Completing it pays once per day, through recordCare(). */
const CARE_WISHES = [
  { key: 'pet', label: 'a proper cuddle', icon: '🤲', bond: 4, coins: 20, xp: 6 },
  { key: 'feed', label: 'a snack', icon: '🍎', bond: 4, coins: 20, xp: 6 },
  { key: 'play', label: 'a game of fetch', icon: '🎾', bond: 5, coins: 25, xp: 8 },
  { key: 'sleep', label: 'a quiet nap', icon: '🌙', bond: 4, coins: 20, xp: 6 },
];

function careWishHash(text) {
  let h = 2166136261 >>> 0;
  const value = String(text == null ? '' : text);
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function careDailyWishFor(s, at = Date.now()) {
  if (!s || s.stage === 'egg' || s.retired) return null;
  const day = careDayKey(at);
  const wish = CARE_WISHES[careWishHash(`wish|${s.id}|${day}`) % CARE_WISHES.length];
  return { ...wish, day, done: s.wishDay === day && s.wishDone === wish.key };
}

/* Called from recordCare(), which every care verb already routes through. */
function careWishTick(s, key, at = Date.now()) {
  const wish = careDailyWishFor(s, at);
  if (!wish || wish.done || wish.key !== key) return null;
  s.wishDay = wish.day;
  s.wishDone = wish.key;
  if (typeof addBondRaw === 'function') addBondRaw(s, wish.bond);
  if (typeof addCoinsRaw === 'function') addCoinsRaw(wish.coins);
  if (typeof addXpRaw === 'function') addXpRaw(s, wish.xp);
  if (typeof toast === 'function') {
    toast(`${typeof displayName === 'function' ? displayName(s) : 'Your sprite'} got ${wish.label} — wish kept. +${wish.coins} coins.`, wish.icon);
  }
  if (typeof commit === 'function') commit('careWish', { spriteId: s.id, wish: wish.key, coins: wish.coins });
  return { wish, coins: wish.coins, bond: wish.bond, xp: wish.xp };
}

const CARE_FORECAST_NEEDS = [
  { key: 'hunger', label: 'Hungry', icon: '🍽️', base: 0.42, mod: 'hungerMod', fx: 'hungerDecay' },
  { key: 'energy', label: 'Sleepy', icon: '💤', base: 0.3, mod: 'energyMod', fx: 'energyDecay' },
  { key: 'joy', label: 'Bored', icon: '🎾', base: 0.38, mod: 'joyMod', fx: 'joyDecay' },
  { key: 'clean', label: 'Grubby', icon: '🫧', base: 0.2, mod: 'cleanMod', fx: 'cleanDecay' },
];

function careEtaLabel(minutes) {
  const m = Math.max(0, Math.round(Number(minutes) || 0));
  if (m < 60) return `${m}m`;
  const hours = Math.floor(m / 60);
  const rest = m % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

/* Time until each bar reaches the 25% "needs attention" line, using the same
   per-minute rates the tick drains them at (weather and comfort included). */
function careForecastFor(s) {
  if (!s || s.stage === 'egg' || s.retired || s.asleep || s.atHome) return [];
  const fx = typeof spriteEffects === 'function' ? spriteEffects(s) : {};
  const breed = typeof BREEDS !== 'undefined' ? (BREEDS[s.breed] || {}) : {};
  const wx = typeof weatherEffects === 'function' ? weatherEffects(s) : { hunger: 1, energy: 1, joy: 1, clean: 1 };
  const globalDecay = Math.max(0.1, Number(fx.decay) || 1);
  const comfort = typeof fashionSeasonMod === 'function'
    ? Math.max(0.1, Number(fashionSeasonMod('comfort', s)) || 1) : 1;
  const rows = [];
  CARE_FORECAST_NEEDS.forEach((row) => {
    const value = Math.max(0, Math.min(100, Number(s.needs && s.needs[row.key]) || 0));
    if (value <= 25) return;
    const rate = row.base
      * Math.max(0.1, Number(breed[row.mod]) || 1)
      * Math.max(0.1, Number(fx[row.fx]) || 1)
      * Math.max(0.1, Number(wx[row.key]) || 1)
      * globalDecay * comfort;
    rows.push({
      key: row.key, label: row.label, icon: row.icon, value: Math.round(value),
      minutes: Math.max(1, Math.round((value - 25) / Math.max(0.0001, rate))),
    });
  });
  return rows.sort((a, b) => a.minutes - b.minutes);
}

function careForecastLineFor(s) {
  return careForecastFor(s).slice(0, 2)
    .map((row) => `${row.icon} ${row.label.toLowerCase()} in ~${careEtaLabel(row.minutes)}`)
    .join(' · ');
}

function careEffectsFor(s = null) {
  const bag = { xp: 1, petCoins: 0, gameCoins: 0, decay: 1 };
  if (!s) return bag;
  const merge = (effect) => {
    if (!effect || typeof effect !== 'object') return;
    if (Number(effect.xp)) bag.xp *= 1 + Number(effect.xp);
    if (Number(effect.decay)) bag.decay *= Number(effect.decay);
    ['petCoins', 'gameCoins'].forEach((key) => { bag[key] += Number(effect[key]) || 0; });
    if (Number(effect.petBond)) bag.petBond = (bag.petBond || 1) * Number(effect.petBond);
  };
  merge(CARE_STATE_EFFECTS[careStateFor(s).key]);
  const bond = careMeter(s.bond, 0);
  CARE_COMPANION_SKILLS.forEach((skill) => { if (bond >= skill.bond) merge(skill.effect); });
  /* A retired elder remains useful: its one assigned younger sprite earns
     +10% XP while the mentor stays retired. The save stores only mentorId. */
  const mentor = s.mentorId && typeof findSprite === 'function' ? findSprite(s.mentorId) : null;
  if (mentor && mentor.id !== s.id && mentor.retired && mentor.stage !== 'egg') bag.xp *= 1.1;
  return bag;
}

/* One line of words for what a rung pays, read from the same fields the claim
   spends: the care sheet never prints a reward it cannot hand over. */
function careStreakRewardLabel(step = null) {
  if (!step) return '';
  const parts = [];
  const coins = Number(step.coins) || 0;
  if (coins > 0) parts.push(`+${coins.toLocaleString()} coins`);
  const snack = step.snack && typeof SNACKS !== 'undefined' ? SNACKS[step.snack] : null;
  const count = Number(step.snacks) || 0;
  if (snack && count > 0) parts.push(`${count}× ${snack.name}`);
  return parts.join(' · ');
}

/* The milestone days this sprite has already been paid for. A streak can break
   and climb the same rung again, so the ledger is what stops the second climb
   from paying twice. */
function careStreakPaidDays(s = null) {
  const paid = s && Array.isArray(s.careStreakPaid) ? s.careStreakPaid : [];
  return paid.map(Number).filter((day) => Number.isInteger(day) && day > 0);
}

/* The rungs the streak has reached and not been paid for yet. An older save
   carries a streak with no ledger, so every rung already passed is still owed
   and pays on the next care action. */
function careStreakDue(s = null) {
  const streak = Math.max(0, Math.floor(Number(s && s.careStreak) || 0));
  const paid = new Set(careStreakPaidDays(s));
  return CARE_STREAK_STEPS.filter((step) => streak >= step.days && !paid.has(step.days));
}

/* Claim the owed rungs: records the days and hands the steps back for the state
   layer to pay. Marking before paying keeps one claim per rung even if a payout
   call site runs twice. */
function careStreakClaim(s = null) {
  if (!s) return [];
  const due = careStreakDue(s);
  if (!due.length) return [];
  s.careStreakPaid = [...careStreakPaidDays(s), ...due.map((step) => step.days)]
    .filter((day, index, all) => all.indexOf(day) === index)
    .sort((a, b) => a - b);
  return due;
}

function careStreakFor(days = 0) {
  const value = Math.max(0, Math.floor(Number(days) || 0));
  const reached = CARE_STREAK_STEPS.filter((step) => value >= step.days);
  const next = CARE_STREAK_STEPS.find((step) => value < step.days) || null;
  return { days: value, reached, next };
}

function careHabitatFor(s = null) {
  const element = String(s?.element || '').toLowerCase();
  const type = String(typeof typeName === 'function' ? typeName(s) : '').toLowerCase();
  const family = typeof speciesFamilyFor === 'function' ? speciesFamilyFor(s?.element) : null;
  const familyId = String((family && family.id) || '').toLowerCase();
  const haystack = `${element} ${type} ${familyId}`;
  const found = CARE_HABITATS.find((habitat) => habitat.matches.some((word) => haystack.includes(word)));
  return found || CARE_HABITATS[0];
}

/* Two habitats answer to the same word: the flavour row above and the scene
   habitatFor() actually pays XP for. This reports the live one next to the
   row so the sheet prints the multiplier the sprite is really earning. */
function careHabitatLiveFor(s = null) {
  const row = careHabitatFor(s);
  if (!s || typeof habitatFor !== 'function') return { row, sceneName: '', match: false, bonus: 0, percent: 0 };
  const live = habitatFor(s) || {};
  const scene = live.scene || null;
  return {
    row,
    sceneName: (scene && (scene.name || scene.label || scene.key)) || '',
    match: !!live.match,
    bonus: Number(live.bonus) || 0,
    percent: Number(live.percent) || 0,
  };
}

function carePersonalityFor(s = null) {
  const raw = String(s?.personality || '').toLowerCase();
  const found = CARE_PERSONALITIES.find((row) => raw.includes(row.key) || raw.includes(row.name.toLowerCase()));
  if (found) return found;
  const traits = Array.isArray(s?.traits) ? s.traits : [];
  for (const trait of traits) {
    const label = String((trait && trait.name) || '').toLowerCase();
    const match = CARE_PERSONALITIES.find((row) => label.includes(row.key));
    if (match) return match;
  }
  return CARE_PERSONALITIES[0];
}

/* The Hollowbond checklist, answered for the active sprite. */
function careHollowbondProgressFor(s = null) {
  const stats = careStatsFor(s);
  const level = Math.max(0, Number(s?.level) || 0);
  const bond = careMeter(s?.bond, 0);
  const statsAt = (pct) => !!s && stats && ['affection', 'happiness', 'trust']
    .every((key) => stats[key] >= pct);
  const cap = typeof MAX_LEVEL !== 'undefined' ? MAX_LEVEL : 10000;
  return [
    { label: 'Maximum level', done: level >= cap, note: `${level}/${cap}` },
    { label: 'Maximum affection', done: statsAt(100), note: `${stats?.affection ?? 0}/100` },
    { label: 'Maximum trust', done: statsAt(100), note: `${stats?.trust ?? 0}/100` },
    { label: 'Maximum happiness', done: statsAt(100), note: `${stats?.happiness ?? 0}/100` },
    { label: 'Legendary Companion rank', done: careStateFor(s).key === 'legendarycompanion' || careStateFor(s).key === 'eternalcompanion' || careStateFor(s).key === 'hollowbonded', note: careStateFor(s).name },
    { label: 'Soulbound status', done: careAffectionFor(bond).rank >= 10, note: careAffectionFor(bond).name },
    { label: 'Qualifying quest chain', done: !!s?.hollowbondQuest, note: s?.hollowbondQuest ? 'Complete' : 'Not started' },
    { label: 'Rare materials', done: !!s?.hollowbondMaterials, note: s?.hollowbondMaterials ? 'Gathered' : 'Missing' },
    { label: 'Habitat mastery', done: !!(s?.habitatMastery), note: s?.habitatMastery ? 'Mastered' : 'Missing' },
    { label: 'Evolution completion', done: !!s?.form || level >= cap, note: s?.form ? 'Form evolved' : 'In progress' },
  ];
}

function careHollowbondReadyFor(s = null) {
  return careHollowbondProgressFor(s).every((row) => row.done);
}

/* ------------------------------------------------------------------ *
 * The care loop.
 *
 * Everything above is the sheet. This is the writer the care dock calls
 * after a real action: it stamps the day streak, keeps a short log the
 * detail card can print, and hands back the care state before and after, so
 * a call site can report a move ("Cared For → Happy") instead of a bare +8.
 *
 * It moves no meter itself. Feeding, grooming, play and sleep already write
 * the needs and bond in state.js, and those are what the eighteen stats are
 * derived from. Recording the action is what turns that meter change into a
 * care state the sheet, the card and the training ladder can read.
 * ------------------------------------------------------------------ */
const CARE_LOG_LIMIT = 24;
const CARE_ACTION_LABELS = {
  pet: 'Petted', rub: 'Belly rub', feed: 'Fed', brush: 'Brushed', wash: 'Washed',
  groom: 'Groomed', play: 'Played', sleep: 'Slept', clean: 'Cleaned',
};

function careDayKey(at = Date.now()) {
  const d = new Date(at);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/* A streak counts calendar days, not hours: the same day leaves it alone, the
   day after the last one adds one, and any longer gap starts again at one. The
   last day is stored beside the count, so caring late one night and early the
   next still reads as two days instead of one 36-hour window. */
function careStreakTick(s, at = Date.now()) {
  if (!s) return 0;
  const when = new Date(at);
  const today = careDayKey(when.getTime());
  const lastAt = Number(s.lastCareAt) || 0;
  /* Older saves carry the count and the timestamp but not the day, so the day
     is recovered from the timestamp on the first care after the upgrade. */
  const previous = typeof s.careStreakDay === 'string' && s.careStreakDay
    ? s.careStreakDay : careDayKey(lastAt);
  const yesterday = new Date(when.getTime());
  yesterday.setDate(yesterday.getDate() - 1);
  if (previous === today) {
    if (!Number(s.careStreak)) s.careStreak = 1;
  } else if (previous === careDayKey(yesterday.getTime())) {
    s.careStreak = (Number(s.careStreak) || 0) + 1;
  } else {
    s.careStreak = 1;
  }
  s.careStreakDay = today;
  s.careStreakBest = Math.max(Number(s.careStreakBest) || 0, Number(s.careStreak) || 0);
  return s.careStreak;
}

function careActionLabel(key) {
  return CARE_ACTION_LABELS[key] || String(key || 'Care');
}

function careRecordAction(s, key, extra = {}) {
  if (!s || s.stage === 'egg' || !key) return null;
  const before = careStateFor(s);
  /* `at` is injectable so the day ladder can be walked in a test; the game
     never passes it and always stamps the real clock. */
  const at = Number(extra.at) || Date.now();
  careStreakTick(s, at);
  s.lastCareAt = at;

  s.careCounts = { ...(s.careCounts || {}) };
  s.careCounts[key] = (Number(s.careCounts[key]) || 0) + 1;

  s.careLog = [{ key, label: careActionLabel(key), at, note: extra.note || '' },
    ...(Array.isArray(s.careLog) ? s.careLog : [])].slice(0, CARE_LOG_LIMIT);

  const after = careStateFor(s);
  /* A snapshot the detail card can read without walking the ladder, rewritten
     on every action so it can never lag behind the meters. */
  s.careState = after.key;
  s.careScore = Math.round(after.score * 100);
  s.careAura = careAuraFor(after.score).level;

  return {
    key,
    before,
    after,
    streak: Number(s.careStreak) || 0,
    changed: before.key !== after.key,
    score: s.careScore,
    aura: careAuraFor(after.score),
  };
}

window.CARE_STAT_DEFS = CARE_STAT_DEFS;
window.CARE_STATE_LADDER = CARE_STATE_LADDER;
window.CARE_AFFECTION_LEVELS = CARE_AFFECTION_LEVELS;
window.CARE_FOOD_GROUPS = CARE_FOOD_GROUPS;
window.CARE_RARE_FOODS = CARE_RARE_FOODS;
window.CARE_GROOMING_ACTIONS = CARE_GROOMING_ACTIONS;
window.CARE_PLAY_ACTIVITIES = CARE_PLAY_ACTIVITIES;
window.CARE_SLEEP_STATES = CARE_SLEEP_STATES;
window.CARE_DREAM_REALMS = CARE_DREAM_REALMS;
window.CARE_PERSONALITIES = CARE_PERSONALITIES;
window.CARE_TRAINING_TRACKS = CARE_TRAINING_TRACKS;
window.CARE_TRAINING_RANKS = CARE_TRAINING_RANKS;
window.CARE_HABITATS = CARE_HABITATS;
window.CARE_STREAK_STEPS = CARE_STREAK_STEPS;
window.CARE_BREED_REQUIREMENTS = CARE_BREED_REQUIREMENTS;
window.CARE_BREED_OUTCOMES = CARE_BREED_OUTCOMES;
window.CARE_EVOLUTION_RULES = CARE_EVOLUTION_RULES;
window.CARE_EVOLUTION_EXAMPLE = CARE_EVOLUTION_EXAMPLE;
window.CARE_COMPANION_SKILLS = CARE_COMPANION_SKILLS;
window.careNextSkillFor = careNextSkillFor;
window.CARE_STATE_EFFECTS = CARE_STATE_EFFECTS;
window.careEffectsFor = careEffectsFor;
window.CARE_MEMORY_KINDS = CARE_MEMORY_KINDS;
window.CARE_AURA_LADDER = CARE_AURA_LADDER;
window.CARE_HOLLOWBOND_REQUIREMENTS = CARE_HOLLOWBOND_REQUIREMENTS;
window.CARE_HOLLOWBOND_REWARDS = CARE_HOLLOWBOND_REWARDS;
window.CARE_ORIGIN_EFFECTS = CARE_ORIGIN_EFFECTS;
window.careProfileFor = careProfileFor;
window.careStatsFor = careStatsFor;
window.careScoreOf = careScoreOf;
window.careStateAt = careStateAt;
window.careStateFor = careStateFor;
window.careAffectionFor = careAffectionFor;
window.careAuraFor = careAuraFor;
window.careTrainingPointsFor = careTrainingPointsFor;
window.careTrainingRankFor = careTrainingRankFor;
window.careCompanionSkillsFor = careCompanionSkillsFor;
window.careStreakFor = careStreakFor;
window.careStreakTick = careStreakTick;
window.careStreakRewardLabel = careStreakRewardLabel;
window.careStreakDue = careStreakDue;
window.careStreakClaim = careStreakClaim;
window.careHabitatFor = careHabitatFor;
window.careHabitatLiveFor = careHabitatLiveFor;
window.carePersonalityFor = carePersonalityFor;
window.careHollowbondProgressFor = careHollowbondProgressFor;
window.careHollowbondReadyFor = careHollowbondReadyFor;
window.careRecordAction = careRecordAction;
window.careActionLabel = careActionLabel;
