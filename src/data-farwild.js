/* The Farwild — Sprite Hollow's world expansion.

   A seed plus a sector index generates the same planets for everyone, forever:
   dimensions, planet archetypes, biomes, climates, weather, cuisines, life,
   crops and dishes. Nothing here is stored except IDs — a planet ID is its
   seed, so a codex entry can be rebuilt from the save without keeping a copy
   of the world in it. Generated worlds reuse the Hollow's own tables:

     biomes   -> SCENES (real scenes, real species rosters)
     climates -> CLIMATES
     weather  -> WEATHERS
     crops    -> FOODS (real pantry keys)
     cuisines -> FARWILD_CUISINES, each pointing at a WORLD_FOOD_REGIONS region

   That is why a Farwild planet can be travelled to: landing sets a real scene,
   climate and sky, and its species and foods already exist in the game. */

const FARWILD_VERSION = 2;
const FARWILD_SECTOR_SIZE = 8;
/* A codex is IDs only, so these caps bound a pathological save rather than a
   player's progress: 20k IDs is far past every curated table combined. */
const FARWILD_DISCOVERY_CAP = 20000;
const FARWILD_LANDED_CAP = 4000;
const FARWILD_FORAGE_CAP = 4000;
const FARWILD_LAND_COINS = 8;
const FARWILD_LAND_XP = 10;
/* Charting never ends, so the landing bonus is a daily allowance rather than a
   payout on every button press. The save records the day and how many slots it
   has used; a new day resets lazily when the next landing happens. */
const FARWILD_LAND_DAILY = 3;
/* The expansion's small loops. A pen is a studied species kept at the ranch;
   every two pens add one extra unit to a forage. An apiary is a planet with a
   pollinator or swarm role, tended once per local day for real honey. A biome
   pays a one-time survey bounty. Codex rewards are thresholds, not stored
   copies of the codex. */
const FARWILD_PEN_CAP = 4;
const FARWILD_HIVE_CAP = 4000;
const FARWILD_BIOME_COINS = 12;
const FARWILD_BIOME_XP = 8;
const FARWILD_HIVE_COINS = 4;
const FARWILD_HIVE_XP = 3;
/* The pantry has no literal `honey` row; Sun Nectar is the real honey stand-in. */
const FARWILD_HIVE_FOOD = 'nectar';
const FARWILD_BOSS_COINS = 60;
const FARWILD_BOSS_XP = 40;
const FARWILD_SHARE_URL = 'https://www.spriteshollowsgames.com';
const FARWILD_CODEX_REWARDS = [
  { at: 8, coins: 20, xp: 12, label: 'First contact' },
  { at: 20, coins: 40, xp: 24, label: 'Field notes' },
  { at: 40, coins: 80, xp: 40, label: 'Sector scholar' },
  { at: 80, coins: 140, xp: 64, label: 'Deep cartographer' },
  { at: 160, coins: 220, xp: 96, label: 'Farwild archive' },
];

/* Eleven dimensions. `worlds` biases which planet archetypes appear, and
   `climates`/`weathers` filter the Hollow's own tables. */
const FARWILD_DIMENSIONS = {
  light: {
    key: 'light', name: 'Light Dimension', icon: '☀️', accent: '#ffe6a3',
    blurb: 'A clean white sky over bright ground, where every shadow points home.',
    worlds: ['sky', 'crystal', 'forest', 'farm', 'capital'],
    climates: ['temperate', 'mediterranean', 'highland', 'coastal'],
    weathers: ['sun', 'clear', 'sunshower', 'blossomwind', 'rainbow'],
  },
  shadow: {
    key: 'shadow', name: 'Shadow Dimension', icon: '🌑', accent: '#7d6cff',
    blurb: 'Low light, long silences, and a horizon that keeps its promises badly.',
    worlds: ['monster', 'ancient', 'spiritworld', 'lava', 'machine'],
    climates: ['moonlit', 'swamp', 'volcanic', 'tundra'],
    weathers: ['fog', 'mist', 'storm', 'fireflies', 'starfall'],
  },
  dream: {
    key: 'dream', name: 'Dream Dimension', icon: '💤', accent: '#b69cff',
    blurb: 'Places you half remember, arranged by someone who was not listening.',
    worlds: ['dreamworld', 'sky', 'crystal', 'food', 'spiritworld'],
    climates: ['moonlit', 'highland', 'coastal', 'temperate'],
    weathers: ['mist', 'starfall', 'petals', 'aurora', 'sunshower'],
  },
  nightmare: {
    key: 'nightmare', name: 'Nightmare Dimension', icon: '👁️', accent: '#ff6b8a',
    blurb: 'The same road, longer each time. Bring a lantern and a friend.',
    worlds: ['monster', 'ancient', 'lava', 'machine', 'spiritworld'],
    climates: ['volcanic', 'swamp', 'arctic', 'ashen'],
    weathers: ['storm', 'hail', 'ashfall', 'fog', 'thundersnow'],
  },
  spirit: {
    key: 'spirit', name: 'Spirit Dimension', icon: '🕯️', accent: '#9fe8d0',
    blurb: 'Every path is walked by someone who has not quite finished leaving.',
    worlds: ['spiritworld', 'ancient', 'forest', 'dreamworld', 'monster'],
    climates: ['moonlit', 'monsoon', 'swamp', 'jungle'],
    weathers: ['fireflies', 'fog', 'mist', 'aurora', 'starfall'],
  },
  cosmic: {
    key: 'cosmic', name: 'Cosmic Dimension', icon: '🌌', accent: '#8be9ff',
    blurb: 'Open sky with no floor under it and no ceiling worth naming.',
    worlds: ['gas', 'sky', 'crystal', 'capital', 'ocean'],
    climates: ['moonlit', 'highland', 'clockwork', 'arctic'],
    weathers: ['meteor', 'aurora', 'starfall', 'celestial', 'hail'],
  },
  time: {
    key: 'time', name: 'Time Dimension', icon: '⏳', accent: '#ffd166',
    blurb: 'Morning on one side of the hill, the same morning again on the other.',
    worlds: ['ancient', 'capital', 'machine', 'farm', 'crystal'],
    climates: ['mediterranean', 'steppe', 'clockwork', 'temperate'],
    weathers: ['clear', 'sandstorm', 'starfall', 'sunshower', 'fog'],
  },
  ancient: {
    key: 'ancient', name: 'Ancient Dimension', icon: '🏛️', accent: '#d9b98a',
    blurb: 'Stone that remembers being a city, and roads that still expect traffic.',
    worlds: ['ancient', 'monster', 'forest', 'desert', 'spiritworld'],
    climates: ['arid', 'steppe', 'mediterranean', 'jungle'],
    weathers: ['sandstorm', 'heat', 'clear', 'starfall', 'drizzle'],
  },
  future: {
    key: 'future', name: 'Future Dimension', icon: '🛰️', accent: '#7ef0c4',
    blurb: 'Clean lines, loud light, and a municipal wifi that reaches the moons.',
    worlds: ['machine', 'capital', 'crystal', 'ocean', 'food'],
    climates: ['clockwork', 'coastal', 'temperate', 'arctic'],
    weathers: ['clear', 'storm', 'fog', 'celestial', 'rain'],
  },
  infinite: {
    key: 'infinite', name: 'Infinite Dimension', icon: '♾️', accent: '#c0a6ff',
    blurb: 'Every sector is the first sector. Every sector is a different one.',
    worlds: ['capital', 'gas', 'crystal', 'dreamworld', 'machine'],
    climates: ['clockwork', 'moonlit', 'highland', 'reefglass'],
    weathers: ['starfall', 'meteor', 'aurora', 'celestial', 'starfall'],
  },
  multiverse: {
    key: 'multiverse', name: 'Multiverse Realms', icon: '🌀', accent: '#ff9ec7',
    blurb: 'The same world twice, both times slightly wrong, both times yours.',
    worlds: ['forest', 'ocean', 'machine', 'monster', 'capital', 'food', 'sky'],
    climates: ['temperate', 'tropical', 'volcanic', 'clockwork', 'moonlit'],
    weathers: ['rainbow', 'starfall', 'storm', 'aurora', 'celestial'],
  },
};
const FARWILD_DIMENSION_KEYS = Object.keys(FARWILD_DIMENSIONS);

/* Seventeen planet archetypes. `scenes` are real SCENES keys, `crops` are real
   FOODS keys, and the rest name existing CLIMATES/WEATHERS entries. */
const FARWILD_WORLDS = {
  forest: {
    key: 'forest', name: 'Forest World', icon: '🌲', accent: '#7ee787',
    blurb: 'Canopy over canopy, and every clearing a small argument with the light.',
    scenes: ['grove', 'bloomroot', 'worldheart', 'whisperwind'],
    climates: ['temperate', 'jungle', 'monsoon', 'coastal'],
    weathers: ['rain', 'drizzle', 'mist', 'blossomwind', 'petals'],
    crops: ['berry', 'greens', 'carrot', 'mango', 'peach', 'pear', 'broccoli'],
  },
  ocean: {
    key: 'ocean', name: 'Ocean World', icon: '🌊', accent: '#6fd6ff',
    blurb: 'One sea from pole to pole, with weather that arrives in sheets.',
    scenes: ['tide', 'reef', 'crystaltide'],
    climates: ['coastal', 'reefglass', 'tropical', 'monsoon'],
    weathers: ['rain', 'sunshower', 'storm', 'mist', 'drizzle'],
    crops: ['fillet', 'coconut', 'berry', 'nectar', 'corn'],
  },
  ice: {
    key: 'ice', name: 'Ice World', icon: '🧊', accent: '#cdeeff',
    blurb: 'Blue light under a white ceiling, and snow that squeaks when you walk.',
    scenes: ['auroraglacier', 'crystal'],
    climates: ['arctic', 'tundra', 'highland'],
    weathers: ['snow', 'thundersnow', 'frost', 'aurora', 'hail'],
    crops: ['fillet', 'berry', 'hotcocoa', 'honeymallow', 'pear'],
  },
  lava: {
    key: 'lava', name: 'Lava World', icon: '🌋', accent: '#ff9060',
    blurb: 'Warm stone, orange rivers, and a sky the colour of an old bruise.',
    scenes: ['ember', 'emberpeak', 'thundercloud'],
    climates: ['volcanic', 'ashen', 'arid'],
    weathers: ['ashfall', 'heat', 'storm', 'meteor', 'hail'],
    crops: ['jerky', 'skewer', 'drumstick', 'curry', 'corn'],
  },
  desert: {
    key: 'desert', name: 'Desert World', icon: '🏜️', accent: '#f0c987',
    blurb: 'Dry light, long shadows, and a wind that files everything down.',
    scenes: ['savanna', 'stoneheart'],
    climates: ['arid', 'savanna', 'steppe'],
    weathers: ['sandstorm', 'sun', 'heat', 'starfall', 'clear'],
    crops: ['corn', 'mango', 'coconut', 'jerky', 'beet'],
  },
  machine: {
    key: 'machine', name: 'Machine World', icon: '⚙️', accent: '#9fb3c8',
    blurb: 'A planet that was built rather than grown, and still runs on schedule.',
    scenes: ['neon', 'genesiscore'],
    climates: ['clockwork', 'temperate', 'arctic'],
    weathers: ['fog', 'storm', 'clear', 'celestial', 'hail'],
    crops: ['berryfizz', 'boba', 'ramen', 'pudding', 'tea'],
  },
  crystal: {
    key: 'crystal', name: 'Crystal World', icon: '💎', accent: '#b9a6ff',
    blurb: 'Sound arrives late here. Light arrives twice.',
    scenes: ['crystal', 'prismcaverns'],
    climates: ['clockwork', 'moonlit', 'highland'],
    weathers: ['hail', 'aurora', 'starfall', 'mist', 'celestial'],
    crops: ['starfruit', 'cloudsorbet', 'macaron', 'moonpie', 'nectar'],
  },
  gas: {
    key: 'gas', name: 'Gas Giant World', icon: '🪐', accent: '#ffc9de',
    blurb: 'No ground, only bands of weather you can stand on for a while.',
    scenes: ['celestial', 'aurora'],
    climates: ['moonlit', 'highland', 'clockwork'],
    weathers: ['meteor', 'aurora', 'starfall', 'celestial', 'storm'],
    crops: ['cloudsorbet', 'mallowcloud', 'boba', 'honeymallow', 'nectar'],
  },
  sky: {
    key: 'sky', name: 'Floating Sky World', icon: '☁️', accent: '#a8e6ff',
    blurb: 'Islands held up by nothing in particular and very proud of it.',
    scenes: ['aurora', 'whisperwind', 'celestial'],
    climates: ['highland', 'coastal', 'temperate'],
    weathers: ['breeze', 'petals', 'sunshower', 'blossomwind', 'aurora'],
    crops: ['pear', 'peach', 'honeymallow', 'toastmallow', 'berry'],
  },
  ancient: {
    key: 'ancient', name: 'Ancient Civilization World', icon: '🏛️', accent: '#e0c08a',
    blurb: 'Roads under the sand, doors under the roads, manners under everything.',
    scenes: ['stoneheart', 'worldheart', 'shadowveil'],
    climates: ['mediterranean', 'steppe', 'arid', 'jungle'],
    weathers: ['sandstorm', 'fog', 'starfall', 'clear', 'drizzle'],
    crops: ['feast', 'meatpie', 'honeycake', 'tea', 'corn'],
  },
  monster: {
    key: 'monster', name: 'Monster World', icon: '🐉', accent: '#ff7a7a',
    blurb: 'Something large is asleep nearby, and the whole biosphere is tiptoeing.',
    scenes: ['shadowveil', 'night', 'emberpeak'],
    climates: ['swamp', 'volcanic', 'jungle', 'tundra'],
    weathers: ['mist', 'storm', 'fog', 'fireflies', 'ashfall'],
    crops: ['drumstick', 'jerky', 'skewer', 'stew', 'beet'],
  },
  farm: {
    key: 'farm', name: 'Farming World', icon: '🌾', accent: '#ffe08a',
    blurb: 'Furrows to the horizon, and a market that opens before the sun does.',
    scenes: ['bloomroot', 'grove', 'savanna'],
    climates: ['temperate', 'mediterranean', 'monsoon', 'steppe'],
    weathers: ['rain', 'sun', 'drizzle', 'blossomwind', 'clear'],
    crops: ['carrot', 'corn', 'berry', 'greens', 'beet', 'broccoli'],
  },
  food: {
    key: 'food', name: 'Food-Themed World', icon: '🍰', accent: '#ffb3d9',
    blurb: 'Hills of frosting, rivers of syrup, and a strict no-littering policy.',
    scenes: ['sugar', 'grove'],
    climates: ['temperate', 'tropical', 'clockwork'],
    weathers: ['sun', 'clear', 'rainbow', 'petals', 'sunshower'],
    crops: ['cheesecake', 'churro', 'macaron', 'sundae', 'moonpie', 'pudding'],
  },
  music: {
    key: 'music', name: 'Music World', icon: '🎵', accent: '#c0a6ff',
    blurb: 'The ground keeps time. The weather comes in on the chorus.',
    scenes: ['neon', 'sugar', 'celestial'],
    climates: ['clockwork', 'coastal', 'temperate'],
    weathers: ['breeze', 'starfall', 'aurora', 'clear', 'petals'],
    crops: ['berryfizz', 'milkshake', 'lemonade', 'boba', 'nectar'],
  },
  dreamworld: {
    key: 'dreamworld', name: 'Dream World', icon: '🌙', accent: '#b8a7ff',
    blurb: 'Built from the parts of places you liked and forgot to keep.',
    scenes: ['dream', 'aurora'],
    climates: ['moonlit', 'highland', 'coastal'],
    weathers: ['mist', 'starfall', 'aurora', 'meteor', 'petals'],
    crops: ['cloudsorbet', 'honeymallow', 'pudding', 'moonpie', 'nectar'],
  },
  spiritworld: {
    key: 'spiritworld', name: 'Spirit World', icon: '🕯️', accent: '#9fe8d0',
    blurb: 'A quiet country where the food is warm and the guests are not quite here.',
    scenes: ['shadowveil', 'dream', 'whisperwind'],
    climates: ['moonlit', 'monsoon', 'swamp', 'jungle'],
    weathers: ['fog', 'fireflies', 'mist', 'aurora', 'drizzle'],
    crops: ['tea', 'soup', 'nectar', 'berry', 'honeycake'],
  },
  capital: {
    key: 'capital', name: 'Galactic Capital', icon: '🏙️', accent: '#8be9ff',
    blurb: 'Every port, every cuisine, every language, all in one very loud district.',
    scenes: ['neon', 'celestial', 'genesiscore'],
    climates: ['clockwork', 'temperate', 'coastal'],
    weathers: ['clear', 'storm', 'celestial', 'starfall', 'rain'],
    crops: ['feast', 'ramen', 'curry', 'berryfizz', 'boba'],
  },
};
const FARWILD_WORLD_KEYS = Object.keys(FARWILD_WORLDS);

/* Twenty-five named cuisines. `region` points at a WORLD_FOOD_REGIONS key so a
   Farwild dish always belongs to one of the Hollow's real food regions. */
const FARWILD_CUISINES = {
  north_american: { key: 'north_american', name: 'North American', icon: '🍁', region: 'northamerica' },
  south_american: { key: 'south_american', name: 'South American', icon: '🌎', region: 'latin' },
  caribbean: { key: 'caribbean', name: 'Caribbean', icon: '🌴', region: 'caribbean' },
  mexican: { key: 'mexican', name: 'Mexican', icon: '🌮', region: 'latin' },
  central_american: { key: 'central_american', name: 'Central American', icon: '🫓', region: 'latin' },
  european: { key: 'european', name: 'European', icon: '🏰', region: 'europe' },
  mediterranean: { key: 'mediterranean', name: 'Mediterranean', icon: '🫒', region: 'europe' },
  african: { key: 'african', name: 'African', icon: '🦁', region: 'africa' },
  middle_eastern: { key: 'middle_eastern', name: 'Middle Eastern', icon: '🕌', region: 'middleeast' },
  indian: { key: 'indian', name: 'Indian', icon: '🍛', region: 'asia' },
  chinese: { key: 'chinese', name: 'Chinese', icon: '🥟', region: 'asia' },
  japanese: { key: 'japanese', name: 'Japanese', icon: '🍣', region: 'asia' },
  korean: { key: 'korean', name: 'Korean', icon: '🍲', region: 'asia' },
  thai: { key: 'thai', name: 'Thai', icon: '🌶️', region: 'asia' },
  vietnamese: { key: 'vietnamese', name: 'Vietnamese', icon: '🍜', region: 'asia' },
  filipino: { key: 'filipino', name: 'Filipino', icon: '🥥', region: 'asia' },
  indonesian: { key: 'indonesian', name: 'Indonesian', icon: '🍢', region: 'asia' },
  polynesian: { key: 'polynesian', name: 'Polynesian', icon: '🐚', region: 'oceania' },
  australian: { key: 'australian', name: 'Australian', icon: '🦘', region: 'oceania' },
  arctic: { key: 'arctic', name: 'Arctic', icon: '🧊', region: 'northamerica' },
  tribal: { key: 'tribal', name: 'Tribal', icon: '🪶', region: 'africa' },
  fantasy: { key: 'fantasy', name: 'Fantasy', icon: '🧝', region: 'europe' },
  space: { key: 'space', name: 'Space', icon: '🚀', region: 'northamerica' },
  ancient: { key: 'ancient', name: 'Ancient', icon: '🏺', region: 'middleeast' },
  future: { key: 'future', name: 'Future', icon: '🛰️', region: 'asia' },
};
const FARWILD_CUISINE_KEYS = Object.keys(FARWILD_CUISINES);

/* Dish vocabulary. Each kind names a real FOODS key it consumes when tasted,
   so a Farwild dish is eaten out of the pantry rather than invented food.
   `noun` shapes the generated name: "Japanese Moon Berry Ramen". */
const FARWILD_DISH_KINDS = [
  /* Meals */
  { key: 'breakfast', group: 'meal', noun: 'Breakfast', foods: ['toastie', 'moonpie', 'honeycake'] },
  { key: 'lunch', group: 'meal', noun: 'Lunch Plate', foods: ['picnic', 'toastie', 'skewer'] },
  { key: 'dinner', group: 'meal', noun: 'Supper', foods: ['feast', 'potpie', 'meatpie'] },
  { key: 'soup', group: 'meal', noun: 'Soup', foods: ['soup', 'lagoonstew'] },
  { key: 'stew', group: 'meal', noun: 'Stew', foods: ['stew', 'lagoonstew', 'pumpkinmash'] },
  { key: 'pasta', group: 'meal', noun: 'Pasta', foods: ['noodlebowl', 'ramen', 'potpie'] },
  { key: 'rice', group: 'meal', noun: 'Rice Bowl', foods: ['curry', 'solarcurry', 'bao'] },
  { key: 'sandwich', group: 'meal', noun: 'Sandwich', foods: ['toastie', 'picnic', 'bao'] },
  { key: 'salad', group: 'meal', noun: 'Salad', foods: ['greens', 'broccoli', 'beet'] },
  { key: 'pizza', group: 'meal', noun: 'Pizza', foods: ['meatpie', 'toastie', 'potpie'] },
  { key: 'burger', group: 'meal', noun: 'Burger', foods: ['meatpie', 'skewer', 'toastie'] },
  { key: 'taco', group: 'meal', noun: 'Tacos', foods: ['skewer', 'corn', 'jerky'] },
  { key: 'curry', group: 'meal', noun: 'Curry', foods: ['curry', 'solarcurry', 'pumpkinmash'] },
  { key: 'noodle', group: 'meal', noun: 'Noodles', foods: ['ramen', 'noodlebowl', 'dumplings'] },
  { key: 'streetfood', group: 'meal', noun: 'Street Plate', foods: ['skewer', 'churro', 'dumplings'] },
  { key: 'festival', group: 'meal', noun: 'Festival Plate', foods: ['feast', 'picnic', 'dumplingboat'] },
  { key: 'feast', group: 'meal', noun: 'Royal Feast', foods: ['feast', 'turkey', 'rebirthmeal'] },
  { key: 'survival', group: 'meal', noun: 'Trail Meal', foods: ['jerky', 'corn', 'beet'] },
  { key: 'space', group: 'meal', noun: 'Space Ration', foods: ['cloudsorbet', 'mallowcloud', 'starpie'] },
  { key: 'underwater', group: 'meal', noun: 'Deep Dish', foods: ['fillet', 'lagoonstew', 'soup'] },
  { key: 'tribal', group: 'meal', noun: 'Earth Oven Plate', foods: ['corn', 'meatpie', 'pumpkinmash'] },
  { key: 'seasonal', group: 'meal', noun: 'Seasonal Plate', foods: ['starpie', 'pumpkinmash', 'aurorabun'] },
  /* Snacks */
  { key: 'chips', group: 'snack', noun: 'Chips', foods: ['pop', 'corn', 'toastie'] },
  { key: 'crackers', group: 'snack', noun: 'Crackers', foods: ['pop', 'toastie', 'bao'] },
  { key: 'cookies', group: 'snack', noun: 'Cookies', foods: ['pop', 'macaron', 'churro'] },
  { key: 'candy', group: 'snack', noun: 'Candy', foods: ['honeymallow', 'macaron', 'moonpie'] },
  { key: 'chocolate', group: 'snack', noun: 'Chocolate', foods: ['hotcocoa', 'smores', 'pudding'] },
  { key: 'cake', group: 'snack', noun: 'Cake', foods: ['cheesecake', 'honeycake', 'tresleches'] },
  { key: 'pastry', group: 'snack', noun: 'Pastry', foods: ['churro', 'macaron', 'aurorabun'] },
  { key: 'icecream', group: 'snack', noun: 'Ice Cream', foods: ['sundae', 'cloudsorbet', 'moonshake'] },
  { key: 'frozen', group: 'snack', noun: 'Frozen Treat', foods: ['cloudsorbet', 'honeyicecube', 'moonshake'] },
  { key: 'popcorn', group: 'snack', noun: 'Popcorn', foods: ['pop', 'corn', 'smores'] },
  { key: 'trailmix', group: 'snack', noun: 'Trail Mix', foods: ['pop', 'jerky', 'honey'] },
  { key: 'energysnack', group: 'snack', noun: 'Energy Bite', foods: ['jerky', 'honey', 'starpie'] },
  { key: 'magicalsnack', group: 'snack', noun: 'Magic Sweet', foods: ['moonpie', 'starpie', 'honeymallow'] },
  { key: 'aliensnack', group: 'snack', noun: 'Xeno Snack', foods: ['mallowcloud', 'cloudsorbet', 'toastmallow'] },
  { key: 'raresnack', group: 'snack', noun: 'Rare Confection', foods: ['starpie', 'rebirthmeal', 'honeycake'] },
  /* Drinks */
  { key: 'water', group: 'drink', noun: 'Spring Water', foods: ['nectar', 'coconut', 'berry'] },
  { key: 'juice', group: 'drink', noun: 'Juice', foods: ['lemonade', 'berryfizz', 'mango'] },
  { key: 'smoothie', group: 'drink', noun: 'Smoothie', foods: ['smoothie', 'moonshake', 'berryfizz'] },
  { key: 'tea', group: 'drink', noun: 'Tea', foods: ['tea', 'lemontea', 'boba'] },
  { key: 'coffee', group: 'drink', noun: 'Coffee', foods: ['hotcocoa', 'boba', 'moonshake'] },
  { key: 'milk', group: 'drink', noun: 'Milk Drink', foods: ['lassi', 'milkshake', 'horchata'] },
  { key: 'cocoa', group: 'drink', noun: 'Hot Chocolate', foods: ['hotcocoa', 'smores', 'mallowcloud'] },
  { key: 'energydrink', group: 'drink', noun: 'Energy Drink', foods: ['berryfizz', 'smoothie', 'boba'] },
  { key: 'sportsdrink', group: 'drink', noun: 'Sports Drink', foods: ['lemonade', 'smoothie', 'coconut'] },
  { key: 'herbal', group: 'drink', noun: 'Herbal Tonic', foods: ['tea', 'lemontea', 'nectar'] },
  { key: 'potion', group: 'drink', noun: 'Potion', foods: ['nectar', 'berryfizz', 'honeymallow'] },
  { key: 'elixir', group: 'drink', noun: 'Elixir', foods: ['starpie', 'nectar', 'honeymallow'] },
  { key: 'healing', group: 'drink', noun: 'Healing Draught', foods: ['soup', 'nectar', 'berry'] },
  { key: 'elemental', group: 'drink', noun: 'Elemental Brew', foods: ['berryfizz', 'solarcurry', 'starpie'] },
  { key: 'alien', group: 'drink', noun: 'Alien Beverage', foods: ['mallowcloud', 'cloudsorbet', 'boba'] },
  { key: 'cosmic', group: 'drink', noun: 'Cosmic Cooler', foods: ['moonshake', 'starpie', 'berryfizz'] },
  { key: 'seasonaldrink', group: 'drink', noun: 'Seasonal Cup', foods: ['horchata', 'lemontea', 'hotcocoa'] },
];
const FARWILD_KIND_KEYS = FARWILD_DISH_KINDS.map((kind) => kind.key);

/* Flavour-only life roles, assigned to a real species for the planet's roster. */
const FARWILD_LIFE_ROLES = [
  { key: 'grazer', name: 'Grazer', icon: '🌿' },
  { key: 'hunter', name: 'Hunter', icon: '🐾' },
  { key: 'songbird', name: 'Songbird', icon: '🎶' },
  { key: 'pollinator', name: 'Pollinator', icon: '🦋' },
  { key: 'burrower', name: 'Burrower', icon: '🕳️' },
  { key: 'reefkeeper', name: 'Reefkeeper', icon: '🪸' },
  { key: 'spirit', name: 'Hollow Spirit', icon: '🕯️' },
  { key: 'giant', name: 'Giant', icon: '🗿' },
  { key: 'dragon', name: 'Dragon', icon: '🐉' },
  { key: 'elemental', name: 'Elemental', icon: '🔥' },
  { key: 'machine', name: 'Machine', icon: '🤖' },
  { key: 'visitor', name: 'Visitor', icon: '👽' },
  { key: 'mythic', name: 'Mythical Being', icon: '🦄' },
  { key: 'boss', name: 'Legendary Boss', icon: '👑' },
  { key: 'swarm', name: 'Swarm', icon: '🐝' },
  { key: 'deep', name: 'Deep Dweller', icon: '🐙' },
];

const FARWILD_CULTURES = {
  glasswake: { key: 'glasswake', name: 'The Glasswake', trait: 'They trade in stories and pay in salt.' },
  emberchoir: { key: 'emberchoir', name: 'The Ember Choir', trait: 'Every meal begins with a song and ends with a sweep.' },
  tidebound: { key: 'tidebound', name: 'The Tidebound', trait: 'They keep two calendars: the sea and the moon.' },
  rootkin: { key: 'rootkin', name: 'The Rootkin', trait: 'A household is a garden, and a garden is a promise.' },
  starfarers: { key: 'starfarers', name: 'The Starfarers', trait: 'They name children after the weather of the year they arrived.' },
  ashwalkers: { key: 'ashwalkers', name: 'The Ashwalkers', trait: 'They build low, walk softly, and remember every bad winter.' },
  hushkeepers: { key: 'hushkeepers', name: 'The Hushkeepers', trait: 'Their library is a garden, and their rules are recipes.' },
  cloudwrights: { key: 'cloudwrights', name: 'The Cloudwrights', trait: 'They measure wealth in shade and water.' },
  lanternfolk: { key: 'lanternfolk', name: 'The Lanternfolk', trait: 'A light left burning is an invitation, never a warning.' },
  stonewrights: { key: 'stonewrights', name: 'The Stonewrights', trait: 'They cut doors before walls and plant before building.' },
  stormreaders: { key: 'stormreaders', name: 'The Stormreaders', trait: 'They argue with the sky politely and mostly win.' },
  dreamtenders: { key: 'dreamtenders', name: 'The Dreamtenders', trait: 'They keep other people’s dreams alive between sleepers.' },
  deepsingers: { key: 'deepsingers', name: 'The Deepsingers', trait: 'A greeting is a low note held until answered.' },
  gildermoths: { key: 'gildermoths', name: 'The Gildermoths', trait: 'They collect one impossible thing per household.' },
  farers: { key: 'farers', name: 'The Farers', trait: 'They leave a full bowl out for whoever is still walking.' },
  hollowborn: { key: 'hollowborn', name: 'The Hollowborn', trait: 'They learned to farm from the Hollow and never stopped saying thank you.' },
  nightmarket: { key: 'nightmarket', name: 'The Night Market', trait: 'It is always open, and it is never in the same street twice.' },
  clockfolk: { key: 'clockfolk', name: 'The Clockfolk', trait: 'Punctual to the minute, generous to the hour.' },
};

const FARWILD_RUINS = {
  drownedarchive: { key: 'drownedarchive', name: 'The Drowned Archive', note: 'Shelves of stone, and every book replaced by a shell.' },
  skywell: { key: 'skywell', name: 'The Skywell', note: 'A well with no bottom and a perfectly maintained railing.' },
  glassforest: { key: 'glassforest', name: 'The Glass Forest', note: 'Trees that rang for a thousand years and then stopped.' },
  sunkenfeast: { key: 'sunkenfeast', name: 'The Sunken Feast Hall', note: 'Tables still laid for guests who left in a hurry.' },
  mootcircle: { key: 'mootcircle', name: 'The Moot Circle', note: 'Nine stones, eight seats, one very patient vacancy.' },
  cometlanding: { key: 'cometlanding', name: 'The Comet Landing', note: 'A crater shaped like a door, and a door that is not there.' },
  hollowgate: { key: 'hollowgate', name: 'The Hollow Gate', note: 'An arch that opens onto the same meadow, twice.' },
  brassorchard: { key: 'brassorchard', name: 'The Brass Orchard', note: 'Fruit trees built for a season that never came.' },
  lanternroad: { key: 'lanternroad', name: 'The Lantern Road', note: 'Lamps lit at dusk, wicks replaced by someone kind.' },
  firstfurrow: { key: 'firstfurrow', name: 'The First Furrow', note: 'The oldest field in the world, still in rows.' },
  whisperingstair: { key: 'whisperingstair', name: 'The Whispering Stair', note: 'Each step repeats the last thing said on it.' },
  tideclock: { key: 'tideclock', name: 'The Tide Clock', note: 'It has never told the time. It has always told the tide.' },
  ashlibrary: { key: 'ashlibrary', name: 'The Ash Library', note: 'Every page intact, every page the same page.' },
  starforge: { key: 'starforge', name: 'The Star Forge', note: 'Cold now, but the anvil is still warm to the touch.' },
  dreamanchor: { key: 'dreamanchor', name: 'The Dream Anchor', note: 'It holds a place that would otherwise drift.' },
  quietobservatory: { key: 'quietobservatory', name: 'The Quiet Observatory', note: 'Pointed at a star that is no longer there.' },
};

/* Name parts. 26 x 20 roots, plus a suffix, is enough that a sector's eight
   worlds almost never share a name — and a repeated name is harmless anyway,
   because a planet's ID is its seed. */
const FARWILD_NAME_START = ['Ae', 'Bel', 'Cor', 'Dra', 'El', 'Fen', 'Gal', 'Hex', 'Iri', 'Jor', 'Kel', 'Lyr', 'Mor',
  'Nyx', 'Orb', 'Pyr', 'Quel', 'Rho', 'Syl', 'Tor', 'Ul', 'Vex', 'Wyn', 'Xan', 'Yl', 'Zeph'];
const FARWILD_NAME_END = ['ara', 'ath', 'is', 'ora', 'une', 'eth', 'ion', 'yss', 'ael', 'ond', 'ira', 'ux', 'een',
  'alis', 'ith', 'ium', 'eska', 'ynn', 'oth', 'ael'];
const FARWILD_NAME_TAG = ['', '', '', ' Prime', ' Minor', ' Reach', ' Gate', ' Deep'];

/* ---------------- deterministic generation ---------------- */

function farwildHash(text) {
  let h = 2166136261;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/* mulberry32: small, deterministic, and good enough for picking table rows. */
function farwildRng(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function farwildPick(rng, list) {
  return list[Math.min(list.length - 1, Math.floor(rng() * list.length))];
}

function farwildTake(rng, list, count) {
  const pool = Array.isArray(list) ? list.slice() : [];
  const out = [];
  while (pool.length && out.length < count) {
    out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  }
  return out;
}

function farwildHas(table, key) {
  return typeof table === 'object' && table !== null && Object.prototype.hasOwnProperty.call(table, key);
}

function farwildLabel(table, key, fallback) {
  const row = farwildHas(table, key) ? table[key] : null;
  return row && row.name ? row.name : (fallback || String(key));
}

function farwildSectorSeed(seed, sector, index) {
  return farwildHash(`farwild|${Math.floor(Number(seed) || 1)}|${Math.floor(Number(sector) || 0)}|${index}`);
}

/* A planet is a pure function of its seed. Everything a screen shows can be
   regenerated from an ID, which is why the save stores no planet copies. */
const FARWILD_PLANET_CACHE = new Map();
function farwildPlanet(seed) {
  const id = Math.max(1, Math.floor(Number(seed) || 1));
  if (FARWILD_PLANET_CACHE.has(id)) return FARWILD_PLANET_CACHE.get(id);
  const rng = farwildRng(farwildHash(`planet|${id}`));

  const dimension = FARWILD_DIMENSIONS[farwildPick(rng, FARWILD_DIMENSION_KEYS)];
  const worldPool = dimension.worlds.filter((key) => farwildHas(FARWILD_WORLDS, key));
  const world = FARWILD_WORLDS[farwildPick(rng, worldPool.length ? worldPool : FARWILD_WORLD_KEYS)];

  const scenePool = world.scenes.filter((key) => farwildHas(typeof SCENES !== 'undefined' ? SCENES : {}, key));
  const scene = farwildPick(rng, scenePool.length ? scenePool : ['grove']);
  const sceneRow = typeof SCENES !== 'undefined' && SCENES[scene] ? SCENES[scene] : {};

  const climatePool = world.climates.filter((key) => farwildHas(typeof CLIMATES !== 'undefined' ? CLIMATES : {}, key));
  const dimClimate = climatePool.filter((key) => dimension.climates.includes(key));
  const climate = farwildPick(rng, dimClimate.length ? dimClimate : (climatePool.length ? climatePool : ['temperate']));

  const weatherPool = world.weathers.filter((key) => farwildHas(typeof WEATHERS !== 'undefined' ? WEATHERS : {}, key));
  const dimWeather = weatherPool.filter((key) => dimension.weathers.includes(key));
  const weather = farwildPick(rng, dimWeather.length ? dimWeather : (weatherPool.length ? weatherPool : ['clear']));

  const cuisine = FARWILD_CUISINES[farwildPick(rng, FARWILD_CUISINE_KEYS)];

  /* Scene rosters name a few species that live in other registries (the
     `sp_*` signatures), so the roster is filtered to real ELEMENTS first and
     topped up from the element keys rather than ever showing a missing sprite. */
  const roster = Array.isArray(sceneRow.species) ? sceneRow.species : [];
  const nativePool = roster.filter((key) => farwildHas(typeof ELEMENTS !== 'undefined' ? ELEMENTS : {}, key));
  const lifeKeys = farwildTake(rng, nativePool, 4);
  if (lifeKeys.length < 4 && typeof ELEMENT_KEYS !== 'undefined') {
    const spare = ELEMENT_KEYS.filter((key) => lifeKeys.indexOf(key) < 0);
    lifeKeys.push(...farwildTake(rng, spare, 4 - lifeKeys.length));
  }
  const life = lifeKeys.map((key) => {
    const element = typeof ELEMENTS !== 'undefined' && ELEMENTS[key] ? ELEMENTS[key] : null;
    const role = farwildPick(rng, FARWILD_LIFE_ROLES);
    return {
      key,
      name: element && element.name ? element.name : key,
      icon: element && (element.emoji || element.icon) ? (element.emoji || element.icon) : (role.icon || '🐾'),
      role: role.name,
    };
  });

  const foodPool = world.crops.filter((key) => farwildHas(typeof FOODS !== 'undefined' ? FOODS : {}, key));
  if (typeof FOOD_KEYS !== 'undefined' && !foodPool.length) foodPool.push(FOOD_KEYS[0]);
  const crops = farwildTake(rng, foodPool, 3);

  const dishes = crops.map((crop, index) => {
    const kind = FARWILD_DISH_KINDS[farwildHash(`kind|${id}|${index}`) % FARWILD_DISH_KINDS.length];
    const foodKey = kind.foods.find((key) => farwildHas(typeof FOODS !== 'undefined' ? FOODS : {}, key)) || crop;
    const cuisineRow = FARWILD_CUISINES[farwildPick(rng, FARWILD_CUISINE_KEYS)];
    const cropRow = typeof FOODS !== 'undefined' ? FOODS[crop] : null;
    /* Only a real ingredient (produce, vegetable, meat) joins the name; a
       drink or a prepared meal would read as nonsense in front of a noun. */
    const ingredient = cropRow && ['produce', 'veg', 'meat'].includes(cropRow.cat) ? `${cropRow.name} ` : '';
    return {
      id: `dish:${id}:${index}`,
      index,
      name: `${cuisineRow.name} ${ingredient}${kind.noun}`,
      group: kind.group,
      cuisine: cuisineRow.key,
      foodKey,
      icon: cuisineRow.icon,
    };
  });

  const cultureKey = farwildPick(rng, Object.keys(FARWILD_CULTURES));
  const ruinKey = farwildPick(rng, Object.keys(FARWILD_RUINS));
  const name = farwildPick(rng, FARWILD_NAME_START) + farwildPick(rng, FARWILD_NAME_END) + farwildPick(rng, FARWILD_NAME_TAG);

  const planet = {
    seed: id,
    id: `planet:${id}`,
    name,
    icon: world.icon,
    accent: world.accent,
    dimension: dimension.key,
    dimensionName: dimension.name,
    dimensionIcon: dimension.icon,
    world: world.key,
    worldName: world.name,
    worldBlurb: world.blurb,
    scene,
    biome: sceneRow.name || scene,
    biomeIcon: sceneRow.emoji || world.icon,
    climate,
    climateName: farwildLabel(typeof CLIMATES !== 'undefined' ? CLIMATES : {}, climate, climate),
    climateIcon: (typeof CLIMATES !== 'undefined' && CLIMATES[climate] && CLIMATES[climate].icon) || '🌤️',
    weather,
    weatherName: farwildLabel(typeof WEATHERS !== 'undefined' ? WEATHERS : {}, weather, weather),
    weatherIcon: (typeof WEATHERS !== 'undefined' && WEATHERS[weather] && WEATHERS[weather].icon) || '🌤️',
    cuisine: cuisine.key,
    cuisineName: cuisine.name,
    culture: FARWILD_CULTURES[cultureKey],
    ruin: FARWILD_RUINS[ruinKey],
    life,
    crops,
    dishes,
  };
  /* The cache is a rendering convenience, never a source of truth: dropping an
     entry only costs a regeneration. */
  if (FARWILD_PLANET_CACHE.size > 600) FARWILD_PLANET_CACHE.clear();
  FARWILD_PLANET_CACHE.set(id, planet);
  return planet;
}

function farwildSector(seed, sector, size) {
  const count = Math.max(1, Math.floor(Number(size) || FARWILD_SECTOR_SIZE));
  const index = Math.max(0, Math.floor(Number(sector) || 0));
  const planets = [];
  for (let i = 0; i < count; i += 1) {
    planets.push(farwildPlanet(farwildSectorSeed(seed, index, i)));
  }
  return planets;
}

/* A sector boss is earned by scouting the sector, not by a new combat table:
   it is the named thing the sector was always about. The same seed and sector
   always produce the same boss, so a shared sector is a shared story. */
const FARWILD_BOSS_TITLES = [
  { name: 'The Crown That Waits', icon: '👑', blurb: 'It has been holding the sector together with bad manners and old light.' },
  { name: 'The Unmade Map', icon: '🗺️', blurb: 'Every road here leads back to the part of the map nobody drew.' },
  { name: 'The Last Gatekeeper', icon: '🚪', blurb: 'The gate is open. That is the problem.' },
  { name: 'The Quiet Engine', icon: '⚙️', blurb: 'It built the weather, then forgot to stop.' },
  { name: 'The Root Below', icon: '🌱', blurb: 'The ground is one animal, and it has been patient.' },
  { name: 'The Long Noon', icon: '☀️', blurb: 'A day that refused to end, and a shadow that learned to negotiate.' },
];

function farwildPlanetHasHive(planet) {
  return !!planet && Array.isArray(planet.life)
    && planet.life.some((row) => /pollinator|swarm/i.test(String(row && row.role || '')));
}

function farwildSectorBoss(seed, sector) {
  const savedSector = Math.max(0, Math.floor(Number(sector) || 0));
  const planets = farwildSector(seed, savedSector, FARWILD_SECTOR_SIZE);
  const rng = farwildRng(farwildHash(`boss|${Math.floor(Number(seed) || 1)}|${savedSector}`));
  const planet = farwildPick(rng, planets.length ? planets : [farwildPlanet(1)]);
  const title = farwildPick(rng, FARWILD_BOSS_TITLES);
  const scale = Math.max(0, savedSector);
  return {
    key: `boss:${savedSector}`,
    name: title.name,
    icon: title.icon,
    blurb: title.blurb,
    planet: planet.name,
    planetIcon: planet.icon,
    requirement: { landed: 2, studied: 3, tasted: 1 },
    reward: { coins: FARWILD_BOSS_COINS + Math.min(240, scale * 10), xp: FARWILD_BOSS_XP + Math.min(160, scale * 8) },
  };
}

/* ---------------- ranks, discovery IDs, save cleaning ---------------- */

const FARWILD_RANKS = [
  { at: 0, name: 'Dustwalker', icon: '🧭' },
  { at: 4, name: 'Pathfinder', icon: '🗺️' },
  { at: 12, name: 'Wayfarer', icon: '🚶' },
  { at: 24, name: 'Skywatcher', icon: '🔭' },
  { at: 40, name: 'Star-Cartographer', icon: '📐' },
  { at: 64, name: 'Worldwalker', icon: '🌍' },
  { at: 100, name: 'Dimension Drifter', icon: '🌀' },
  { at: 150, name: 'Farwild Scholar', icon: '📚' },
  { at: 220, name: 'Cosmic Archivist', icon: '🗄️' },
  { at: 320, name: 'Void Wanderer', icon: '🌌' },
  { at: 460, name: 'Realmkeeper', icon: '🕯️' },
  { at: 640, name: 'Farwild Legend', icon: '👑' },
];

/* Ranks are derived from the discovery count, never stored. Past the last
   threshold the title holds and the tier keeps counting, so progression has no
   ceiling and no extra save field. */
function farwildRank(count) {
  const total = Math.max(0, Math.floor(Number(count) || 0));
  let index = 0;
  for (let i = 0; i < FARWILD_RANKS.length; i += 1) if (total >= FARWILD_RANKS[i].at) index = i;
  const row = FARWILD_RANKS[index];
  const next = FARWILD_RANKS[index + 1] || null;
  const tier = index + 1;
  return {
    index,
    tier,
    name: row.name,
    icon: row.icon,
    floor: row.at,
    next: next ? next.at : null,
    remaining: next ? Math.max(0, next.at - total) : 0,
    progress: next ? Math.min(1, (total - row.at) / Math.max(1, next.at - row.at)) : 1,
    total,
  };
}

function farwildDiscoveryDetail(id) {
  if (typeof id !== 'string' || !id) return null;
  const split = id.indexOf(':');
  if (split < 1) return null;
  const kind = id.slice(0, split);
  const key = id.slice(split + 1);
  if (!key) return null;
  if (kind === 'planet') {
    const seed = Number(key);
    if (!Number.isInteger(seed) || seed < 1) return null;
    const planet = farwildPlanet(seed);
    return { kind, key, label: planet.name, icon: planet.icon, note: `${planet.worldName} · ${planet.dimensionName}` };
  }
  if (kind === 'dimension') {
    if (!farwildHas(FARWILD_DIMENSIONS, key)) return null;
    const row = FARWILD_DIMENSIONS[key];
    return { kind, key, label: row.name, icon: row.icon, note: row.blurb };
  }
  if (kind === 'biome') {
    if (!farwildHas(typeof SCENES !== 'undefined' ? SCENES : {}, key)) return null;
    const row = SCENES[key];
    return { kind, key, label: row.name, icon: row.emoji || '🌿', note: row.habitat || row.blurb || '' };
  }
  if (kind === 'climate') {
    if (!farwildHas(typeof CLIMATES !== 'undefined' ? CLIMATES : {}, key)) return null;
    const row = CLIMATES[key];
    return { kind, key, label: row.name, icon: row.icon || '🌤️', note: row.blurb || '' };
  }
  if (kind === 'weather') {
    if (!farwildHas(typeof WEATHERS !== 'undefined' ? WEATHERS : {}, key)) return null;
    const row = WEATHERS[key];
    return { kind, key, label: row.name, icon: row.icon || '🌤️', note: row.blurb || '' };
  }
  if (kind === 'life') {
    if (!farwildHas(typeof ELEMENTS !== 'undefined' ? ELEMENTS : {}, key)) return null;
    const row = ELEMENTS[key];
    return { kind, key, label: row.name, icon: row.emoji || row.icon || '🐾', note: row.trait || 'Farwild life' };
  }
  if (kind === 'crop') {
    if (!farwildHas(typeof FOODS !== 'undefined' ? FOODS : {}, key)) return null;
    const row = FOODS[key];
    return { kind, key, label: row.name, icon: row.icon || '🍎', note: 'Farwild harvest' };
  }
  if (kind === 'cuisine') {
    if (!farwildHas(FARWILD_CUISINES, key)) return null;
    const row = FARWILD_CUISINES[key];
    return { kind, key, label: row.name, icon: row.icon, note: 'Farwild cuisine' };
  }
  if (kind === 'culture') {
    if (!farwildHas(FARWILD_CULTURES, key)) return null;
    const row = FARWILD_CULTURES[key];
    return { kind, key, label: row.name, icon: '🪶', note: row.trait };
  }
  if (kind === 'ruin') {
    if (!farwildHas(FARWILD_RUINS, key)) return null;
    const row = FARWILD_RUINS[key];
    return { kind, key, label: row.name, icon: '🏚️', note: row.note };
  }
  if (kind === 'dish') {
    const bits = key.split(':');
    const seed = Number(bits[0]);
    const index = Number(bits[1]);
    if (!Number.isInteger(seed) || seed < 1 || !Number.isInteger(index) || index < 0) return null;
    const planet = farwildPlanet(seed);
    const dish = planet.dishes[index];
    if (!dish) return null;
    return { kind, key, label: dish.name, icon: dish.icon, note: `${planet.name} · ${dish.group}` };
  }
  return null;
}

function farwildPlanetIds(planet) {
  return [
    planet.id,
    `dimension:${planet.dimension}`,
    `biome:${planet.scene}`,
    `climate:${planet.climate}`,
    `weather:${planet.weather}`,
    `cuisine:${planet.cuisine}`,
    `culture:${planet.culture.key}`,
    `ruin:${planet.ruin.key}`,
    ...planet.life.map((row) => `life:${row.key}`),
    ...planet.crops.map((key) => `crop:${key}`),
    ...planet.dishes.map((dish) => dish.id),
  ];
}

function farwildValidDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parts = value.split('-').map(Number);
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.getFullYear() === parts[0] && date.getMonth() === parts[1] - 1 && date.getDate() === parts[2];
}

function farwildClean(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const rawSeed = Math.floor(Number(src.seed) || 0);
  const seed = rawSeed > 0 ? rawSeed : (1 + Math.floor(Math.random() * 2000000000));
  const sector = Math.max(0, Math.min(999999, Math.floor(Number(src.sector) || 0)));
  const discoveries = [];
  const seen = new Set();
  (Array.isArray(src.discoveries) ? src.discoveries : []).forEach((id) => {
    if (discoveries.length >= FARWILD_DISCOVERY_CAP) return;
    if (typeof id !== 'string' || seen.has(id)) return;
    if (!farwildDiscoveryDetail(id)) return;
    seen.add(id);
    discoveries.push(id);
  });
  const landed = [];
  (Array.isArray(src.landed) ? src.landed : []).forEach((value) => {
    if (landed.length >= FARWILD_LANDED_CAP) return;
    const seedValue = Math.floor(Number(value) || 0);
    if (seedValue < 1 || landed.includes(seedValue)) return;
    landed.push(seedValue);
  });
  const forage = {};
  const savedForage = src.forage && typeof src.forage === 'object' ? src.forage : {};
  Object.keys(savedForage).slice(0, FARWILD_FORAGE_CAP).forEach((key) => {
    const seedValue = Math.floor(Number(key) || 0);
    const day = savedForage[key];
    if (seedValue < 1 || !farwildValidDay(day)) return;
    forage[seedValue] = day;
  });
  const landDay = farwildValidDay(src.landDay) ? src.landDay : '';
  const landPaid = landDay
    ? Math.max(0, Math.min(FARWILD_LAND_DAILY, Math.floor(Number(src.landPaid) || 0)))
    : 0;
  const pens = [];
  (Array.isArray(src.pens) ? src.pens : []).forEach((value) => {
    if (pens.length >= FARWILD_PEN_CAP || typeof value !== 'string') return;
    const [seedRaw, species] = value.split(':');
    const seedValue = Math.floor(Number(seedRaw) || 0);
    if (seedValue < 1 || !species || pens.includes(value)) return;
    if (!landed.includes(seedValue) || !discoveries.includes(`life:${species}`)) return;
    const planet = farwildPlanet(seedValue);
    if (!planet.life.some((row) => row.key === species)) return;
    pens.push(`${seedValue}:${species}`);
  });
  const hives = {};
  const savedHives = src.hives && typeof src.hives === 'object' ? src.hives : {};
  Object.keys(savedHives).slice(0, FARWILD_HIVE_CAP).forEach((key) => {
    const seedValue = Math.floor(Number(key) || 0);
    const day = savedHives[key];
    if (seedValue < 1 || !landed.includes(seedValue) || !farwildValidDay(day)) return;
    if (!farwildPlanetHasHive(farwildPlanet(seedValue))) return;
    hives[seedValue] = day;
  });
  const bosses = [];
  (Array.isArray(src.bosses) ? src.bosses : []).forEach((value) => {
    const sectorValue = Math.floor(Number(value) || 0);
    if (sectorValue < 0 || sectorValue > 999999 || bosses.includes(sectorValue)) return;
    bosses.push(sectorValue);
  });
  const knownRewards = new Set(FARWILD_CODEX_REWARDS.map((row) => row.at));
  const codexRewards = [];
  (Array.isArray(src.codexRewards) ? src.codexRewards : []).forEach((value) => {
    const at = Math.floor(Number(value) || 0);
    if (knownRewards.has(at) && !codexRewards.includes(at)) codexRewards.push(at);
  });
  return { v: FARWILD_VERSION, seed, sector, landed, discoveries, forage, hives, pens, bosses, codexRewards, landDay, landPaid };
}

/* Groups for the codex strip. Order is the reading order, not a ranking. */
const FARWILD_DISCOVERY_KINDS = [
  { key: 'planet', label: 'Planets', icon: '🪐' },
  { key: 'dimension', label: 'Dimensions', icon: '🌀' },
  { key: 'biome', label: 'Biomes', icon: '🌿' },
  { key: 'climate', label: 'Climates', icon: '🌤️' },
  { key: 'weather', label: 'Weathers', icon: '🌦️' },
  { key: 'life', label: 'Species', icon: '🐾' },
  { key: 'crop', label: 'Ingredients', icon: '🥕' },
  { key: 'dish', label: 'Dishes', icon: '🍲' },
  { key: 'cuisine', label: 'Cuisines', icon: '🍽️' },
  { key: 'culture', label: 'Cultures', icon: '🪶' },
  { key: 'ruin', label: 'Ruins', icon: '🏚️' },
];
