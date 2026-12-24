/* The Puffle & Squishy Puffle Collection book.

   A self-contained catalogue: 23 puffle families crossed with 12 rarity tiers,
   every one a distinct creature with its own name, palette, silhouette, face,
   accessories and squishy texture. The book is drawn by src/puffle-book-art.js
   and browsed in src/screens/puffle-book.js; nothing here joins the type-egg or
   breed registries, so the existing shelves and their counts stay untouched. */

const PUFFLE_BOOK_TIERS = [
  {
    key: 'common', name: 'Common', stars: 1, chance: 34,
    color: '#B9C6D4', gradient: 'linear-gradient(135deg,#dfe7ef,#9fb0c2)',
    blurb: 'Simple, sweet and endlessly huggable — the puffle every keeper starts with.',
    wings: 0, halo: false, crown: false, horns: 0, mask: false, particles: 0, aura: 0, pattern: 'none',
  },
  {
    key: 'uncommon', name: 'Uncommon', stars: 2, chance: 22,
    color: '#46C46E', gradient: 'linear-gradient(135deg,#8ef0b0,#2f9e55)',
    blurb: 'A special colourway and a hand-stitched pattern mark it out of the crowd.',
    wings: 0, halo: false, crown: false, horns: 0, mask: false, particles: 1, aura: 0, pattern: 'freckles',
  },
  {
    key: 'rare', name: 'Rare', stars: 3, chance: 14,
    color: '#4C8DFF', gradient: 'linear-gradient(135deg,#9ecbff,#2f6fd8)',
    blurb: 'Unique accessories, a tiny charm and its own happy little idle animation.',
    wings: 0, halo: false, crown: false, horns: 0, mask: false, particles: 2, aura: 0, pattern: 'collar',
  },
  {
    key: 'superrare', name: 'Super Rare', stars: 4, chance: 9,
    color: '#22C7C0', gradient: 'linear-gradient(135deg,#9ffff2,#0f9c96)',
    blurb: 'Detailed textures and soft special effects follow it wherever it waddles.',
    wings: 1, halo: false, crown: false, horns: 0, mask: false, particles: 3, aura: 1, pattern: 'seams',
  },
  {
    key: 'epic', name: 'Epic', stars: 5, chance: 6,
    color: '#A46BFF', gradient: 'linear-gradient(135deg,#d9b8ff,#7b3fe4)',
    blurb: 'A magical appearance: floating sigils, a glowing core and a slow orbiting ring.',
    wings: 1, halo: false, crown: false, horns: 0, mask: false, particles: 4, aura: 2, pattern: 'runes',
  },
  {
    key: 'legendary', name: 'Legendary', stars: 6, chance: 4,
    color: '#FFC94D', gradient: 'linear-gradient(135deg,#fff0b0,#e09a00)',
    blurb: 'Extraordinary design and animation — a crown, real wings and a royal arrival.',
    wings: 2, halo: false, crown: true, horns: 0, mask: false, particles: 4, aura: 2, pattern: 'royal',
  },
  {
    key: 'mythical', name: 'Mythical', stars: 7, chance: 2.6,
    color: '#FF6FA8', gradient: 'linear-gradient(135deg,#ffc2dc,#d63b7d)',
    blurb: 'An extremely unusual fantasy creature: spiralling horns and a breathing aura.',
    wings: 2, halo: false, crown: false, horns: 2, mask: false, particles: 5, aura: 3, pattern: 'scales',
  },
  {
    key: 'celestial', name: 'Celestial', stars: 8, chance: 1.6,
    color: '#8FE3FF', gradient: 'linear-gradient(135deg,#d9f6ff,#3f9fd8)',
    blurb: 'Stars, galaxies and cosmic effects drift inside its fur like a pocket night sky.',
    wings: 2, halo: true, crown: false, horns: 0, mask: false, particles: 6, aura: 3, pattern: 'stars',
  },
  {
    key: 'divine', name: 'Divine', stars: 9, chance: 1,
    color: '#FFE08A', gradient: 'linear-gradient(135deg,#fffbe0,#d9a92b)',
    blurb: 'Heavenly design: wide glowing wings, a golden halo and a hush around its paws.',
    wings: 3, halo: true, crown: false, horns: 0, mask: false, particles: 6, aura: 4, pattern: 'rays',
  },
  {
    key: 'secret', name: 'Secret', stars: 10, chance: 0,
    color: '#8A8FFF', gradient: 'linear-gradient(135deg,#c9c9ff,#4a3fd8)',
    blurb: 'Hidden and mysterious. It never appears by chance — two puffles must meet to reveal it.',
    wings: 2, halo: false, crown: false, horns: 1, mask: true, particles: 6, aura: 4, pattern: 'veil',
  },
  {
    key: 'ultimate', name: 'Ultimate', stars: 11, chance: 0.6,
    color: '#FF9A3D', gradient: 'linear-gradient(135deg,#ffd9a8,#d9541a)',
    blurb: 'An extremely elaborate, exclusive build: armour, crown, horns and layered wings.',
    wings: 3, halo: true, crown: true, horns: 1, mask: false, particles: 7, aura: 5, pattern: 'armor',
  },
  {
    key: 'transcendent', name: 'Transcendent', stars: 12, chance: 0.2,
    color: '#F4F1FF', gradient: 'linear-gradient(135deg,#ffffff,#8f7bff 38%,#4be3d0 72%,#ffb8e6)',
    blurb: 'Beyond rarity. A living prism of animated light, unique effects and a song you feel in your teeth.',
    wings: 4, halo: true, crown: true, horns: 1, mask: false, particles: 9, aura: 6, pattern: 'prism',
  },
];

const PUFFLE_BOOK_SQUISH_TEXTURES = [
  ['marshmallow', 'Marshmallow', 'Powder-soft, pillowy and lightly toasted at the edges.'],
  ['gelatin', 'Gelatin', 'Translucent, springy and wobbling one beat behind every movement.'],
  ['jelly', 'Jelly', 'Glossy, squishy and full of tiny suspended sparkles.'],
  ['silicone', 'Silicone', 'Matte, dense and deeply squeezable, with a soft rubber shine.'],
  ['cotton', 'Fluffy Cotton', 'Airy strands that shed a puff of fluff when you pet it.'],
  ['mochi', 'Mochi', 'Dusted, doughy and impossible to put down.'],
  ['glitter-slime', 'Glitter Slime', 'Wet-looking, stretchy and packed with drifting glitter.'],
  ['rainbow', 'Rainbow Gradient', 'Colour flows across the body as it stretches.'],
  ['crystal', 'Transparent Crystal', 'Clear, faceted and chiming faintly when it hops.'],
  ['glow', 'Glow-in-the-Dark', 'Pale by day, softly luminous the moment the lights go down.'],
  ['metal', 'Metallic', 'Brushed, cool to the touch and polished to a mirror shine.'],
  ['holographic', 'Holographic', 'Every angle shows a different colour of the rainbow.'],
  ['plush', 'Plush Fabric', 'Visible stitches, a woven weave and one very loved ear.'],
  ['galaxy', 'Liquid Galaxy', 'Slow nebulas turn inside a body that never quite holds its shape.'],
];

const PUFFLE_BOOK_STAGES = [
  { key: 'baby', name: 'Baby Puffle', short: 'Baby', need: 0, scale: 0.72, blurb: 'A palm-sized puff that fits in a teacup.' },
  { key: 'little', name: 'Little Puffle', short: 'Little', need: 3, scale: 0.8, blurb: 'Big enough to follow you around the room.' },
  { key: 'teen', name: 'Teen Puffle', short: 'Teen', need: 8, scale: 0.88, blurb: 'All elbows and enthusiasm, with its first little charm.' },
  { key: 'adult', name: 'Adult Puffle', short: 'Adult', need: 15, scale: 0.96, blurb: 'A full-grown companion with a steady, happy bounce.' },
  { key: 'mega', name: 'Mega Puffle', short: 'Mega', need: 24, scale: 1.04, blurb: 'Cushion-sized, with a glow that lights the floor.' },
  { key: 'ultra', name: 'Ultra Puffle', short: 'Ultra', need: 35, scale: 1.1, blurb: 'Wings, a halo and a presence that fills the room.' },
  { key: 'legendary', name: 'Legendary Puffle', short: 'Legendary', need: 50, scale: 1.16, blurb: 'The final form: crowned, radiant and utterly devoted to you.' },
];

/* 20 families. `silhouette` is the body build the art module draws, `ears`,
   `tail` and `texture` set the family's default shape language, and the twelve
   names run Common through Transcendent in tier order. */
const PUFFLE_BOOK_FAMILIES = [
  {
    key: 'classic', name: 'Classic Puffies', icon: '🫧', type: 'Classic', silhouette: 'orb', ears: 'round', tail: 'puff', texture: 'plush',
    body: '#8FC9F2', light: '#DCEEFF', deep: '#2E5B8C', accent: BRAND.gold, eye: '#1E4A73',
    personality: 'Cheerful · Steady · Impossible to embarrass',
    lore: 'The original round puffle: a pocket of warm blue fluff with a propeller-cap heart and absolutely no concept of personal space.',
    names: ['Bobble', 'Puffball', 'Waddles', 'Tuffet', 'Bumble', 'Pipsqueak', 'Marshmallow', 'Dumpling', 'Nibbles', 'Tumble', 'Meringue', 'Cloudberry'],
    ability: { name: 'Classic Cheer', icon: '🐧', desc: 'Bond grows faster and every pet feels like a tiny celebration.' },
  },
  {
    key: 'squishy', name: 'Squishy Puffies', icon: '🫠', type: 'Squishy', silhouette: 'squat', ears: 'flop', tail: 'stub', texture: 'marshmallow',
    body: '#FFB7D5', light: '#FFE6F2', deep: '#B23A72', accent: '#FFF0B8', eye: '#7A2A55',
    personality: 'Squashable · Bouncy · Always one wobble behind',
    lore: 'A puffle that decided gravity was optional. Poke it and the dent stays for a second, then springs back with a happy little wobble.',
    names: ['Squish', 'Squash', 'Wobble', 'Jiggle', 'Plop', 'Sproing', 'Boing', 'Mochi', 'Gummy', 'Squelch', 'Bounce', 'Flubber'],
    ability: { name: 'Soft Body', icon: '🫧', desc: 'Squishing it restores joy, and it never takes fall damage.' },
  },
  {
    key: 'fluffy', name: 'Fluffy Puffies', icon: '☁️', type: 'Fluffy', silhouette: 'puff', ears: 'tuft', tail: 'curl', texture: 'cotton',
    body: '#FFF3DC', light: '#FFFFFF', deep: '#A88C6A', accent: '#F4C9D4', eye: '#6B5334',
    personality: 'Dreamy · Gentle · Sheds on everything you love',
    lore: 'A cloud that forgot to keep raining. Fluffy Puffies leave a faint trail of warm lint and fall asleep the instant they are held.',
    names: ['Fluff', 'Cloudy', 'Cotton', 'Dandelion', 'Powderpuff', 'Fuzz', 'Wooly', 'Feather', 'Puffkin', 'Cumulus', 'Tuft', 'Snowdrift'],
    ability: { name: 'Cloud Nap', icon: '💤', desc: 'Joy and energy fade more slowly while it naps nearby.' },
  },
  {
    key: 'crystal', name: 'Crystal Puffies', icon: '💎', type: 'Crystal', silhouette: 'teardrop', ears: 'fin', tail: 'sparkle', texture: 'crystal',
    body: '#8FE9FF', light: '#EAFFFF', deep: '#2E5C8C', accent: '#B7AFFF', eye: '#3F5FA8',
    personality: 'Bright · Precise · Chimes when happy',
    lore: 'A glass-bright puffle with a rainbow caught in its chest. It taps each paw on the floor to hear the note it makes.',
    names: ['Prism', 'Facet', 'Quartz', 'Shard', 'Geode', 'Sparkle', 'Diamond', 'Beryl', 'Opal', 'Topaz', 'Amethyst', 'Sunstone'],
    ability: { name: 'Prism Hide', icon: '💠', desc: 'Splits light into little rainbows and finds rarer discoveries.' },
  },
  {
    key: 'shadow', name: 'Shadow Puffies', icon: '🌑', type: 'Shadow', silhouette: 'bean', ears: 'point', tail: 'flame', texture: 'gelatin',
    body: '#4A3F6B', light: '#8B7BB8', deep: '#1B1233', accent: '#C96BFF', eye: '#FF6FA8',
    personality: 'Mysterious · Soft-spoken · Secretly clingy',
    lore: 'A dusk-dark puffle whose shadow arrives a second late. It insists it is not hiding; it is simply being mysterious, thank you.',
    names: ['Umbra', 'Dusky', 'Whisper', 'Gloom', 'Shade', 'Nocturne', 'Midnight', 'Veil', 'Phantom', 'Echo', 'Sable', 'Eclipse'],
    ability: { name: 'Nightfall', icon: '🌑', desc: 'Night memories are richer, and it can vanish into any corner.' },
  },
  {
    key: 'elemental', name: 'Elemental Puffies', icon: '🔥', type: 'Elemental', silhouette: 'orb', ears: 'antenna', tail: 'flame', texture: 'glow',
    body: '#FF8C42', light: '#FFD9A8', deep: '#8C3410', accent: '#7FE0FF', eye: '#5A1B00',
    personality: 'Restless · Curious · A different weather every hour',
    lore: 'One puffle holding four seasons at once. Its crest changes with its mood: ember one minute, snow the next, then a small private rainstorm.',
    names: ['Ember', 'Ripple', 'Zephyr', 'Pebble', 'Frost', 'Spark', 'Bloom', 'Gust', 'Cinder', 'Tide', 'Terra', 'Cyclone'],
    ability: { name: 'Four Winds', icon: '🌪️', desc: 'Adapts to the weather and never minds a change in the sky.' },
  },
  {
    key: 'galaxy', name: 'Galaxy Puffies', icon: '🌌', type: 'Galaxy', silhouette: 'tall', ears: 'antenna', tail: 'sparkle', texture: 'galaxy',
    body: '#3A2A6B', light: '#B89CFF', deep: '#0F0728', accent: '#8FE3FF', eye: '#FFF0B8',
    personality: 'Faraway · Thoughtful · Smells faintly of stardust',
    lore: 'A nebula in a fur coat. Constellations move slowly across its back, and if you watch closely enough you can see a tiny comet doing laps.',
    names: ['Nova', 'Nebula', 'Comet', 'Orbit', 'Pulsar', 'Stardust', 'Cosmo', 'Meteor', 'Aurora', 'Quasar', 'Andromeda', 'Singularity'],
    ability: { name: 'Stardust', icon: '🌠', desc: 'Rare discoveries are more likely and night feels warmer.' },
  },
  {
    key: 'magical', name: 'Magical Puffies', icon: '🔮', type: 'Magical', silhouette: 'loaf', ears: 'tuft', tail: 'curl', texture: 'holographic',
    body: '#A88CFF', light: '#E4D8FF', deep: '#4A2A8C', accent: BRAND.gold, eye: '#5C2FD8',
    personality: 'Dramatic · Bookish · Owns seventeen wands',
    lore: 'A puffle that read one spellbook and never recovered. It keeps a rune behind one ear, a wish behind the other, and a hat it refuses to explain.',
    names: ['Charm', 'Hex', 'Rune', 'Spell', 'Wish', 'Mystic', 'Enchanter', 'Potion', 'Sigil', 'Oracle', 'Fable', 'Miracle'],
    ability: { name: 'Sigilcraft', icon: '🪄', desc: 'Learns faster and can conjure a small helpful light.' },
  },
  {
    key: 'hybrid', name: 'Animal Hybrid Puffies', icon: '🦊', type: 'Animal Hybrid', silhouette: 'pear', ears: 'point', tail: 'puff', texture: 'plush',
    body: '#F2A65C', light: '#FFE0BC', deep: '#8C5220', accent: '#FFF0DC', eye: '#5A3410',
    personality: 'Clever · Nosy · Follows you room to room',
    lore: 'Half puffle, half something with better ears. Each one borrows a single animal trait — a fox tail, owl tufts, a frog’s hopeful mouth — and uses it to get into trouble.',
    names: ['Foxpuff', 'Bunnipuff', 'Owlpuff', 'Catpuff', 'Deerpuff', 'Frogpuff', 'Beepuff', 'Sealpuff', 'Batpuff', 'Pandapuff', 'Lambpuff', 'Mothpuff'],
    ability: { name: 'Borrowed Instinct', icon: '🐾', desc: 'Finds hidden treats and copies the mood of whoever it loves.' },
  },
  {
    key: 'monster', name: 'Monster Puffies', icon: '👾', type: 'Monster', silhouette: 'squat', ears: 'point', tail: 'stub', texture: 'silicone',
    body: '#7FBF6A', light: '#C9EFA8', deep: '#2F5C2A', accent: '#FF9E4D', eye: '#FFE066',
    personality: 'Loud · Loyal · Afraid of vacuum cleaners',
    lore: 'A small, extremely polite monster. It practices its roar in the mirror and apologises to the furniture afterward.',
    names: ['Grumble', 'Snarl', 'Chomp', 'Gurgle', 'Rumble', 'Nibbler', 'Gremlin', 'Bogey', 'Howl', 'Gnash', 'Blob', 'Creeper'],
    ability: { name: 'Friendly Roar', icon: '📣', desc: 'Scares off gloom and makes every room feel less empty.' },
  },
  {
    key: 'cyber', name: 'Cyber Puffies', icon: '🖥️', type: 'Cyber', silhouette: 'block', ears: 'antenna', tail: 'stub', texture: 'metal',
    body: '#5E7CE2', light: '#A8C8FF', deep: '#1B2A6B', accent: '#05FFA1', eye: '#FFE05C',
    personality: 'Fast · Literal · Vibrates at 60 Hz',
    lore: 'A puffle with a screen for a mood and a fan where its heart should be. It purrs in dial-up and blushes in hexadecimal.',
    names: ['Pixel', 'Glitch', 'Byte', 'Circuit', 'Neon', 'Modem', 'Static', 'Cursor', 'Firewall', 'Datapuff', 'Vector', 'Overclock'],
    ability: { name: 'Overclock', icon: '⚡', desc: 'Reacts instantly, never lags, and glows brighter when excited.' },
  },
  {
    key: 'angel', name: 'Angel Puffies', icon: '🕊️', type: 'Angel', silhouette: 'teardrop', ears: 'fin', tail: 'ribbon', texture: 'glow',
    body: '#FFF6E8', light: '#FFFFFF', deep: '#B89C6A', accent: '#FFE08A', eye: '#8C6B2A',
    personality: 'Kind · Patient · Humming something old',
    lore: 'A heavenly little guardian with feathers too small to fly and a halo that flickers when it giggles. It follows sad people home on purpose.',
    names: ['Seraph', 'Halo', 'Cherub', 'Radiance', 'Feather', 'Benediction', 'Aria', 'Lightwing', 'Psalm', 'Vow', 'Dawnsong', 'Sanctum'],
    ability: { name: 'Benediction', icon: '😇', desc: 'Wards off bad dreams and leaves a warm hush behind it.' },
  },
  {
    key: 'demon', name: 'Demon Puffies', icon: '😈', type: 'Demon', silhouette: 'bean', ears: 'horns', tail: 'flame', texture: 'glitter-slime',
    body: '#C93C6B', light: '#FF9EC4', deep: '#5C0F2A', accent: BRAND.gold, eye: '#FFF0B8',
    personality: 'Cheeky · Dramatic · Steals exactly one sock',
    lore: 'A tiny infernal menace with excellent manners. It makes deals for snacks, honours them precisely, and always asks for a hug in the fine print.',
    names: ['Imp', 'Emberhorn', 'Grin', 'Thorn', 'Cinder', 'Mischief', 'Brimstone', 'Hexclaw', 'Nightmare', 'Rascal', 'Pact', 'Infernal'],
    ability: { name: 'Fine Print', icon: '😈', desc: 'Bargains pay off handsomely, though it always takes a snack tax.' },
  },
  {
    key: 'plushie', name: 'Plushie Puffies', icon: '🧸', type: 'Plushie', silhouette: 'loaf', ears: 'round', tail: 'puff', texture: 'plush',
    body: '#E8B48C', light: '#FFE6CC', deep: '#8C5A38', accent: '#F2D8B8', eye: '#4A2E1B',
    personality: 'Sleepy · Stitched · Smells like a cupboard',
    lore: 'A puffle sewn from leftover love. Its seams are visible, one ear is floppier than the other, and it has been repaired so many times it is basically a family heirloom.',
    names: ['Button', 'Stitch', 'Patch', 'Teddy', 'Sewn', 'Snuggles', 'Threadbear', 'Bobbin', 'Quilt', 'Velvet', 'Plush', 'Lint'],
    ability: { name: 'Loved Threads', icon: '🧵', desc: 'Every repair makes it softer, and it never unravels for long.' },
  },
  {
    key: 'jelly', name: 'Jelly Puffies', icon: '🍮', type: 'Jelly', silhouette: 'pear', ears: 'flop', tail: 'stub', texture: 'jelly',
    body: '#FF8FB8', light: '#FFD6E8', deep: '#B23A72', accent: '#8FE3FF', eye: '#6B1F55',
    personality: 'Wobbly · Sweet · Slightly translucent',
    lore: 'A dessert that got up and walked away. You can see the little sparkles suspended inside it, and it jiggles when it laughs, which is often.',
    names: ['Jellybean', 'Gelato', 'Wobblet', 'Blob', 'Gummybear', 'Jiggle', 'Slime', 'Pudding', 'Boba', 'Wiggles', 'Tremble', 'Jellytot'],
    ability: { name: 'Wobble Guard', icon: '🍮', desc: 'Bounces back from anything and shares its calm jelly-like joy.' },
  },
  {
    key: 'baby', name: 'Baby Puffies', icon: '🍼', type: 'Baby', silhouette: 'orb', ears: 'round', tail: 'stub', texture: 'mochi',
    body: '#FFD9C2', light: '#FFF2E8', deep: '#B27A5C', accent: '#A8E6FF', eye: '#6B4A3A',
    personality: 'Tiny · Trusting · Asleep in your pocket',
    lore: 'A puffle so small it has to be carried. It has enormous eyes, a rattle it will not share, and the unshakeable belief that you are the whole world.',
    names: ['Peep', 'Tiny', 'Nuzzle', 'Dumpling', 'Little', 'Cuddle', 'Sweetpea', 'Bib', 'Rattle', 'Pipsqueak', 'Munchkin', 'Snuggle'],
    ability: { name: 'Little Hands', icon: '🍼', desc: 'Grows quickly and makes every other puffle gentler.' },
  },
  {
    key: 'mythic', name: 'Legendary Mythical Puffies', icon: '🐉', type: 'Mythical', silhouette: 'tall', ears: 'horns', tail: 'flame', texture: 'crystal',
    body: '#C4A8FF', light: '#EFE4FF', deep: '#4A2A7A', accent: BRAND.gold, eye: '#8FE3FF',
    personality: 'Ancient · Proud · Purrs like an avalanche',
    lore: 'A creature from the corner of the map where stories come from. Every mythic puffle is the last of something, and it has decided you are worth the last of it.',
    names: ['Kirin', 'Phoenix', 'Griffin', 'Leviathan', 'Wyrm', 'Chimera', 'Basilisk', 'Pegasus', 'Hydra', 'Sphinx', 'Cerberus', 'Dragonlet'],
    ability: { name: 'Old Story', icon: '🐉', desc: 'Ancient luck: rarer finds, richer memories and a legendary roar.' },
  },
  {
    key: 'seasonal', name: 'Seasonal & Holiday Puffies', icon: '🍂', type: 'Seasonal', silhouette: 'puff', ears: 'tuft', tail: 'ribbon', texture: 'glitter-slime',
    body: '#FFB86B', light: '#FFE8C9', deep: '#8C4A1B', accent: '#C93C3C', eye: '#5C2A0F',
    personality: 'Festive · Nostalgic · Always early for the party',
    lore: 'A puffle that lives on the calendar. It smells of the season it was found in and changes its decorations without being asked.',
    names: ['Snowbell', 'Holly', 'Pumpkin', 'Bloomfest', 'Firefly', 'Harvest', 'Solstice', 'Lantern', 'Eggnog', 'Maple', 'Blizzard', 'Firework'],
    ability: { name: 'Season’s Welcome', icon: '🎉', desc: 'Event discoveries come easier and it always knows the date.' },
  },
  {
    key: 'toon', name: 'Animated Cartoon Puffies', icon: '🎬', type: 'Cartoon', silhouette: 'bean', ears: 'flop', tail: 'curl', texture: 'silicone',
    body: BRAND.gold, light: '#FFF3C9', deep: '#B27A00', accent: '#FF6FA8', eye: '#2E1B0F',
    personality: 'Theatrical · Rubber-limbed · Hears a laugh track',
    lore: 'A puffle drawn with a fountain pen and animated on twos. It can produce a mallet from nowhere, and its eyes do the thing where they pop out.',
    names: ['Squiggle', 'Bounce', 'Gag', 'Wink', 'Toonster', 'Slapstick', 'Doodle', 'Rubberhose', 'Chuckle', 'Bop', 'Cartoon', 'Zinger'],
    ability: { name: 'Take Two', icon: '🎬', desc: 'Turns any mishap into a bit, and the bit always gets a laugh.' },
  },
  {
    key: 'pixel', name: 'Retro Pixel Puffies', icon: '🕹️', type: 'Retro Pixel', silhouette: 'block', ears: 'antenna', tail: 'stub', texture: 'holographic',
    body: '#05FFA1', light: '#B8FFE3', deep: '#0F5C3F', accent: '#FF71CE', eye: '#FFE05C',
    personality: 'Chiptuned · Determined · Only moves in eights',
    lore: 'A puffle from a cartridge that should not still work. It walks in little steps, speaks in bleeps, and sometimes clips through the wall on purpose.',
    names: ['Bit', 'Eightbit', 'Blocky', 'Dot', 'Retro', 'Chiptune', 'Arcade', 'Scanline', 'Voxel', 'Insertcoin', 'Cartridge', 'Cheatcode'],
    ability: { name: 'Extra Life', icon: '🕹️', desc: 'Bounces back once more than expected, and loves a high score.' },
  },
  /* ---- Out of Time -------------------------------------------------------
     The three families from the reference sheet. They keep the same twelve
     tiers as every other family, including the secret tier reached through
     the combinations below, and each carries its own rainbow palette. */
  {
    key: 'blackhole', name: 'Black Hole Hollow Puffies', icon: '🕳️', type: 'Cosmic', collection: 'outoftime',
    silhouette: 'singularity', ears: 'antenna', tail: 'sparkle', texture: 'galaxy',
    body: '#3B1470', light: '#C9A6FF', deep: '#080010', accent: '#E6B8FF', eye: '#F4D9FF',
    personality: 'Gravitational · Quietly dramatic · Collects secrets · Loyal to a fault',
    personalities: ['Gravitational', 'Quietly dramatic', 'Collects secrets', 'Loyal to a fault'],
    lore: 'A soft little event horizon wearing a ring of stolen starlight. It pulls loose threads, lost moods and interesting pebbles into a safe, warm orbit around its feet.',
    names: ['Hollow', 'Orbit', 'Gravity', 'Stardrip', 'Eventide', 'Voidling', 'Nightwell', 'Accretia', 'Eclipse', 'Horizon', 'Singular', 'Timeless'],
    ability: { name: 'Gravity Well', icon: '🕳️', desc: 'Gently pulls friends out of trouble and keeps every promise in orbit.' },
    skills: [
      { name: 'Event Horizon', icon: '🕳️', desc: 'Catches falling things and lost moods before they hit the floor.' },
      { name: 'Time Dilation', icon: '⏳', desc: 'Stretches one perfect moment so it lasts a little longer.' },
      { name: 'Star Song', icon: '🌌', desc: 'Hums a low cosmic note that settles every other puffle.' },
    ],
    likes: ['Eclipse walks', 'Warm blankets', 'Being called a good void', 'Tiny telescopes'],
    dislikes: ['Vacuum cleaners', 'Sudden lights', 'Being called empty'],
    foods: ['Blueberry mooncakes', 'Charcoal marshmallows', 'Starfruit tea'],
    toys: ['Glow-in-the-dark yo-yo', 'Orbit puzzle', 'Pocket telescope'],
    affection: [
      { level: 1, name: 'Curious Pull', need: 0, gift: 'A tiny orbit; it leans toward you.' },
      { level: 2, name: 'Warm Singularity', need: 8, gift: 'It shares its quiet with you.' },
      { level: 3, name: 'Event Horizon', need: 20, gift: 'It lets you see the stars inside.' },
      { level: 4, name: 'Timebound', need: 36, gift: 'It waits at the same hour every day.' },
      { level: 5, name: 'Out of Time', need: 56, gift: 'It bends a little time so you can stay longer.' },
    ],
    rainbow: ['#7C4DFF', '#C77DFF', '#FF6FD8', '#7FE0FF', '#B8FFE3', '#FFF0B8'],
  },
  {
    key: 'swampy', name: 'Smug Swampy Puffies', icon: '🪷', type: 'Swamp', collection: 'outoftime',
    silhouette: 'swamp', ears: 'tuft', tail: 'stub', texture: 'jelly',
    body: '#6D8F2E', light: '#D9F0A3', deep: '#2F4A12', accent: '#F7A8C4', eye: '#12301A',
    personality: 'Smug · Patient · Secretly sentimental · Loves gossip',
    personalities: ['Smug', 'Patient', 'Secretly sentimental', 'Loves gossip'],
    lore: 'A bog-bottom optimist wearing a whole lily pad for a hat. It pretends not to care, then quietly moves the best frog to your side of the pond.',
    names: ['Mudlark', 'Lilypad', 'Bogwort', 'Mossback', 'Puddle', 'Fenwick', 'Sedgewick', 'Lotus', 'Peat', 'Cattail', 'Mireling', 'Swampy'],
    ability: { name: 'Lotus Luck', icon: '🪷', desc: 'Turns a muddy day into a bloom and always finds one extra snack.' },
    skills: [
      { name: 'Bloom Brew', icon: '🪷', desc: 'Coaxes flowers and good moods out of the dampest places.' },
      { name: 'Bog Step', icon: '🐸', desc: 'Never sinks, never slips and never hurries.' },
      { name: 'Lotus Ward', icon: '🌿', desc: 'Wraps a friend in a calm, clean-smelling leaf.' },
    ],
    likes: ['Warm rain', 'Mud baths', 'Compliments', 'Frog choirs'],
    dislikes: ['Dry rooms', 'Being rushed', 'Spotless shoes'],
    foods: ['Lilypad dumplings', 'Mushroom stew', 'Honeydew cubes'],
    toys: ['Squeaky frog', 'Watering can', 'Mud puzzle'],
    affection: [
      { level: 1, name: 'Smug Nod', need: 0, gift: 'It acknowledges your existence. Generously.' },
      { level: 2, name: 'Muddy Truce', need: 8, gift: 'It shares the dry half of its lily pad.' },
      { level: 3, name: 'Lotus Bloom', need: 20, gift: 'A flower opens wherever it sits beside you.' },
      { level: 4, name: 'Swamp Confidant', need: 36, gift: 'It tells you the pond’s best gossip.' },
      { level: 5, name: 'Forever Bog', need: 56, gift: 'It saves you the warmest, softest patch of moss.' },
    ],
    rainbow: ['#6D8F2E', '#B8E986', '#F7A8C4', '#FFF0B8', '#8FE3C2', '#7C4DFF'],
  },
  {
    key: 'butterfly', name: 'Thrifty Butterflies Puffies', icon: '🦋', type: 'Butterfly', collection: 'outoftime',
    silhouette: 'butterfly', ears: 'antenna', tail: 'ribbon', texture: 'rainbow', wings: 4, wingKind: 'butterfly',
    body: '#F8F5EA', light: '#FFFFFF', deep: '#8A7A5A', accent: '#9FE7F5', eye: '#C77A1E',
    personality: 'Thrifty · Fluttery · Brave · Sentimental',
    personalities: ['Thrifty', 'Fluttery', 'Brave', 'Sentimental'],
    lore: 'A pale-winged bargain hunter with a purse full of ribbon ends. It will trade a found button for a flower, then give both away before sunset.',
    names: ['Thrift', 'Flutter', 'Button', 'Ribbon', 'Pollen', 'Keepsake', 'Bargain', 'Wingspan', 'Gossamer', 'Marigold', 'Tatterwing', 'Heirloom'],
    ability: { name: 'Thrifty Flutter', icon: '🦋', desc: 'Finds the best value in any shop and shares the change.' },
    skills: [
      { name: 'Thrift Sense', icon: '🪙', desc: 'Sniffs out a bargain three stalls away.' },
      { name: 'Pollen Path', icon: '🌸', desc: 'Always finds the shortest route to something sweet.' },
      { name: 'Wing Whisper', icon: '🦋', desc: 'Settles nervous friends with a soft wingbeat.' },
    ],
    likes: ['Bargains', 'Flower markets', 'Shiny buttons', 'Warm windowsills'],
    dislikes: ['Waste', 'Cold wind', 'Being called a moth'],
    foods: ['Nectar drops', 'Honey toast', 'Berry preserves'],
    toys: ['Ribbon spool', 'Bottle-cap spinner', 'Flower press'],
    affection: [
      { level: 1, name: 'First Flutter', need: 0, gift: 'It lands on your hand for exactly one second.' },
      { level: 2, name: 'Bargain Buddy', need: 8, gift: 'It brings you a very good button.' },
      { level: 3, name: 'Pollen Promise', need: 20, gift: 'It marks a safe path home with flower dust.' },
      { level: 4, name: 'Wing and Wing', need: 36, gift: 'It flies beside you instead of ahead.' },
      { level: 5, name: 'Keepsake Flight', need: 56, gift: 'It keeps every small thing you ever gave it.' },
    ],
    rainbow: ['#9FE7F5', '#FFF0B8', '#F7A8C4', '#B8FFE3', '#C9A6FF', '#FFFFFF'],
  },
  /* The rainbow kin of the first three families, drawn from the neon sheet. */
  {
    key: 'nebula', name: 'Rainbow Nebula Puffies', icon: '🌌', type: 'Cosmic', collection: 'outoftime',
    silhouette: 'singularity', ears: 'antenna', tail: 'sparkle', texture: 'galaxy',
    body: '#4A1D8C', light: '#E6D4FF', deep: '#120029', accent: '#B388FF', eye: '#FFE9FF',
    personality: 'Dreamy · Glittery · Spins when happy · Loses track of time',
    personalities: ['Dreamy', 'Glittery', 'Spins when happy', 'Loses track of time'],
    lore: 'A cup of star milk that learned to purr. It turns slowly all day and throws glitter off its ring whenever it is pleased.',
    names: ['Starmilk', 'Glitter', 'Spiral', 'Nebby', 'Dustlet', 'Orbit', 'Shimmer', 'Galaxa', 'Lumen', 'Twinkle', 'Cosmo', 'Stardrip'],
    ability: { name: 'Star Milk', icon: '🌌', desc: 'Spins up a warm spiral of starlight that carries friends along with it.' },
    skills: [
      { name: 'Glitter Spin', icon: '✨', desc: 'Throws a ring of glitter that lights a dark room.' },
      { name: 'Dust Trail', icon: '🌟', desc: 'Leaves a path of small stars that always leads home.' },
      { name: 'Slow Spiral', icon: '🌀', desc: 'Stretches a happy moment into a long, lazy turn.' },
    ],
    likes: ['Star milk', 'Glitter jars', 'Slow spins', 'Purple sunsets'],
    dislikes: ['Loud noise', 'Still air', 'Being hurried'],
    foods: ['Glitter candy', 'Blueberry mooncake', 'Star-sugar buns'],
    toys: ['Glitter jar', 'Spinning top', 'Pocket prism'],
    affection: [
      { level: 1, name: 'First Turn', need: 0, gift: 'It spins once for you.' },
      { level: 2, name: 'Glitter Gift', need: 8, gift: 'It leaves a little star on your hand.' },
      { level: 3, name: 'Warm Spiral', need: 20, gift: 'It pulls you into a slow, gentle turn.' },
      { level: 4, name: 'Star Milk', need: 36, gift: 'It shares the warm light inside its swirl.' },
      { level: 5, name: 'Nebula Rest', need: 56, gift: 'It makes time slow down for as long as you need.' },
    ],
    rainbow: ['#4A1D8C', '#B388FF', '#E6D4FF', '#FF9ADC', '#7FE0FF', '#FFF0B8'],
  },
  {
    key: 'lotus', name: 'Rainbow Lotus Puffies', icon: '🪷', type: 'Swamp', collection: 'outoftime',
    silhouette: 'swamp', ears: 'tuft', tail: 'stub', texture: 'jelly',
    body: '#7FBF4A', light: '#F0FFD6', deep: '#2A4A12', accent: '#FF9AD5', eye: '#1E3A12',
    personality: 'Sweet · Damp · Smells of flowers · Slightly sticky',
    personalities: ['Sweet', 'Damp', 'Smells of flowers', 'Slightly sticky'],
    lore: 'A garden that grew one very happy face. Every colour of the flowerbed runs through its fur, and a new bloom opens on its crown each morning.',
    names: ['Bloom', 'Petal', 'Dewdrop', 'Lotus', 'Marigold', 'Fern', 'Honeybee', 'Tulip', 'Waterlily', 'Peach', 'Blossom', 'Sprig'],
    ability: { name: 'Petalfall', icon: '🪷', desc: 'Rains soft petals that heal a sad mood and sweeten the air.' },
    skills: [
      { name: 'Bloom Crown', icon: '🌸', desc: 'Opens a fresh flower for every new friend.' },
      { name: 'Petal Rain', icon: '🌺', desc: 'Drops warm petals on anyone having a bad day.' },
      { name: 'Garden Sense', icon: '🌿', desc: 'Knows which plant needs water and which needs a song.' },
    ],
    likes: ['Warm rain', 'Flower markets', 'Wet leaves', 'Bees'],
    dislikes: ['Dry rooms', 'Cut flowers', 'Loud boots'],
    foods: ['Honeydew cubes', 'Lotus-seed buns', 'Rose nectar'],
    toys: ['Watering can', 'Petal press', 'Squeaky bee'],
    affection: [
      { level: 1, name: 'First Bloom', need: 0, gift: 'A petal drops on your shoe.' },
      { level: 2, name: 'Flower Share', need: 8, gift: 'It tucks a flower behind your ear.' },
      { level: 3, name: 'Petal Rain', need: 20, gift: 'It rains petals when you laugh.' },
      { level: 4, name: 'Garden Pair', need: 36, gift: 'It grows your favourite flower on its crown.' },
      { level: 5, name: 'Forever Bloom', need: 56, gift: 'It keeps one bloom open only for you.' },
    ],
    rainbow: ['#7FBF4A', '#FF9AD5', '#F0FFD6', '#FFC85C', '#7FE0FF', '#C9A6FF'],
  },
  {
    key: 'glowmoth', name: 'Rainbow Glow Moth Puffies', icon: '🦋', type: 'Butterfly', collection: 'outoftime',
    silhouette: 'butterfly', ears: 'antenna', tail: 'ribbon', texture: 'glow', wings: 4, wingKind: 'butterfly',
    body: '#FFD9EC', light: '#FFFFFF', deep: '#8A5A7A', accent: '#9FE7F5', eye: '#C77A1E',
    personality: 'Gentle · Glowing · Drawn to warm lamps · Sleeps at noon',
    personalities: ['Gentle', 'Glowing', 'Drawn to warm lamps', 'Sleeps at noon'],
    lore: 'A peach-soft moth with wings made of coloured glass. It follows the warmest light in the room and leaves a little glow on everything it touches.',
    names: ['Lamplight', 'Glasswing', 'Glow', 'Peach', 'Mothra', 'Lantern', 'Prism', 'Duskwing', 'Candle', 'Shimmer', 'Softlight', 'Moonmoth'],
    ability: { name: 'Lampglow', icon: '🦋', desc: 'Lights a soft lamp of colour that keeps the dark gentle.' },
    skills: [
      { name: 'Glass Wing', icon: '✨', desc: 'Splits light into rainbows across a whole room.' },
      { name: 'Warm Lamp', icon: '🕯️', desc: 'Finds the warmest, safest light in any place.' },
      { name: 'Glow Trail', icon: '🌟', desc: 'Marks a safe path with soft glowing dust.' },
    ],
    likes: ['Warm lamps', 'Glass windows', 'Soft dust', 'Quiet nights'],
    dislikes: ['Cold wind', 'Bright noon', 'Moth jokes'],
    foods: ['Nectar drops', 'Honey toast', 'Vanilla pollen cakes'],
    toys: ['Glass prism', 'Paper lantern', 'Ribbon spool'],
    affection: [
      { level: 1, name: 'First Light', need: 0, gift: 'Its wings flash one soft colour.' },
      { level: 2, name: 'Warm Lamp', need: 8, gift: 'It glows a little brighter near you.' },
      { level: 3, name: 'Glass Rainbow', need: 20, gift: 'It throws a rainbow on your wall.' },
      { level: 4, name: 'Night Light', need: 36, gift: 'It keeps a soft glow on until you sleep.' },
      { level: 5, name: 'Everglow', need: 56, gift: 'It saves its brightest colour for your return.' },
    ],
    rainbow: ['#FFD9EC', '#9FE7F5', '#FFFFFF', '#FFC85C', '#B8FFE3', '#C9A6FF'],
  },
  {
    key: 'classiccolour', name: 'Classic Colour Puffies', icon: '🎨', type: 'Classic Colour', collection: 'festival', typesOnly: true,
    silhouette: 'orb', ears: 'round', tail: 'puff', texture: 'plush',
    body: '#E84A30', light: '#FFE8E0', deep: '#7A1A10', accent: '#FFD36E', eye: '#7A1A10',
    personality: 'Bold · Bouncy · Every colour of the rainbow',
    lore: 'The classic colour puffles, one for every mood.',
    names: ['Crimson', 'Azure', 'Emerald', 'Sunny', 'Rosy', 'Violet', 'Midnight', 'Snow', 'Tangerine', 'Cocoa'],
    ability: { name: 'Colour Cheer', icon: '🎨', desc: 'A different colour for every day of the week.' },
  },
  {
    key: 'holidaytype', name: 'Holiday Puffies', icon: '🎄', type: 'Holiday', collection: 'festival', typesOnly: true,
    silhouette: 'puff', ears: 'tuft', tail: 'ribbon', texture: 'glitter-slime',
    body: '#2A9A4A', light: '#FFF6EC', deep: '#14532D', accent: '#C92A2A', eye: '#1A6A3A',
    personality: 'Festive · Jolly · Always early for the party',
    lore: 'Holiday puffles that hatch easiest in their own month.',
    names: ['Christmas', 'Pumpkin', 'Ghost', 'Easter Egg', 'Valentine', 'Clover', 'Firework', 'Harvest', 'Birthday Cake', 'Beach', 'Snowman', 'Blossom', 'Maple'],
    ability: { name: 'Holiday Cheer', icon: '🎉', desc: 'Easier to hatch in its holiday month.' },
  },
  {
    key: 'specialtype', name: 'Special Puffies', icon: '✨', type: 'Special', collection: 'festival', typesOnly: true,
    silhouette: 'teardrop', ears: 'fin', tail: 'sparkle', texture: 'crystal',
    body: '#FFD34A', light: '#FFFBE0', deep: '#8A6208', accent: '#FF9ADC', eye: '#8A6208',
    personality: 'Rare · Sparkly · Worth the hunt',
    lore: 'Special puffles: rainbow, gold, diamond and friends.',
    names: ['Rainbow', 'Gold', 'Gemstone', 'Silver', 'Diamond', 'Robot', 'Pirate', 'Superhero', 'Wizard', 'Ninja', 'Dragon', 'Angel', 'Imp'],
    ability: { name: 'Special Sparkle', icon: '✨', desc: 'Rare finds that light up the whole book.' },
  },
  {
    key: 'mythic3d', name: 'Mythic 3D Pets', icon: '🐲', type: '3D Mythic', collection: 'dimensional', typesOnly: true,
    silhouette: 'tall', ears: 'horns', tail: 'flame', texture: 'crystal',
    body: '#E86A3A', light: '#FFE0CC', deep: '#7A2A10', accent: '#FFD36E', eye: '#5A1B00',
    personality: 'Majestic · Dimensional · Pops right off the page',
    lore: 'Storybook legends modelled in plump 3D: dragons, unicorns, phoenixes and other wonders with real depth to their shine.',
    names: ['Emberwyrm', 'Moonmane', 'Pyrelume', 'Bloomtail', 'Prismgolem', 'Tidehorse', 'Grifflet', 'Duskwing'],
    ability: { name: 'Dimensional Shine', icon: '🧊', desc: 'A rounded 3D model with layered light, shadow and sparkle.' },
  },
  {
    key: 'wild3d', name: 'Wild 3D Pets', icon: '🐾', type: '3D Wild', collection: 'dimensional', typesOnly: true,
    silhouette: 'squat', ears: 'round', tail: 'puff', texture: 'plush',
    body: '#8FC96A', light: '#EAF7D6', deep: '#33511F', accent: '#FFB35C', eye: '#243812',
    personality: 'Wild · Round · Impossible not to squeeze',
    lore: 'Real-world favourites rebuilt as squishy 3D companions, from gill-frilled axolotls to a very calm capybara.',
    names: ['Axolume', 'Mellowcap', 'Russetpaw', 'Tumbletux', 'Hootensia', 'Mosshell', 'Pondpop', 'Slowglow'],
    ability: { name: 'Dimensional Shine', icon: '🧊', desc: 'A rounded 3D model with layered light, shadow and sparkle.' },
  },
  {
    key: 'wonder3d', name: 'Wonder 3D Pets', icon: '🛸', type: '3D Wonder', collection: 'dimensional', typesOnly: true,
    silhouette: 'orb', ears: 'antenna', tail: 'sparkle', texture: 'jelly',
    body: '#7AC7E8', light: '#E2F6FF', deep: '#24506B', accent: '#FF9ADC', eye: '#17384D',
    personality: 'Curious · Glossy · From somewhere stranger',
    lore: 'Jellyfish, robots, aliens and mushroom sprites: the Hollow\'s oddest neighbours, modelled in glossy 3D.',
    names: ['Jelluna', 'Boltbuddy', 'Zorblin', 'Trikelet', 'Sporella', 'Honeyhop', 'Fluttergem', 'Inklet'],
    ability: { name: 'Dimensional Shine', icon: '🧊', desc: 'A rounded 3D model with layered light, shadow and sparkle.' },
  },
  {
    key: 'cozy3d', name: 'Cozy 3D Pets', icon: '🧸', type: '3D Cozy', collection: 'dimensional', typesOnly: true,
    silhouette: 'pear', ears: 'round', tail: 'curl', texture: 'plush',
    body: '#F2B880', light: '#FFF0DC', deep: '#7A4A24', accent: '#FF8FA8', eye: '#4A2E14',
    personality: 'Cozy · Cuddly · Warm from every angle',
    lore: 'Cats, dogs, bunnies and bears with plush 3D cheeks, soft shadows and bellies made for naps.',
    names: ['Purrmallow', 'Biscuit', 'Cloverhop', 'Bramble', 'Mochipanda', 'Gumnut', 'Nibblet', 'Splash'],
    ability: { name: 'Dimensional Shine', icon: '🧊', desc: 'A rounded 3D model with layered light, shadow and sparkle.' },
  },
];

const PUFFLE_BOOK_COLLECTIONS = [
  { key: 'freebuff', name: 'Freebuff Collection', icon: '🌀', blurb: 'The original twenty puffle families.' },
  { key: 'outoftime', name: 'Out of Time', icon: '⏳', blurb: 'Black Hole Hollow, Smug Swampy and Thrifty Butterflies: three families that fell out of the calendar.' },
  { key: 'dimensional', name: '3D Dimensional Pets', icon: '🧊', blurb: 'Thirty-two original 3D-style pets — dragons, axolotls, robots, bunnies and more — modelled with layered light and shadow.' },
  { key: 'festival', name: 'Colour, Holiday & Special', icon: '🎄', blurb: 'Classic colour, holiday and special type puffles — the same pets as Puffle Rush and Candy Rush, hatching here too.' },
];

function puffleBookHash(text) {
  let h = 2166136261;
  const s = String(text || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/* Deterministic per-creature variation. Two puffles of the same family and tier
   still differ in face, pattern, accessory and posture because these read the
   creature id, not the family. */
function puffleBookVariant(id) {
  const h = puffleBookHash(id);
  const pick = (list, shift) => list[(h >>> shift) % list.length];
  return {
    eye: pick(['round', 'sparkle', 'sleepy', 'star', 'heart', 'anime', 'gem', 'wide'], 2),
    brow: pick(['soft', 'raised', 'bold', 'furrowed', 'worried'], 6),
    mouth: pick(['smile', 'cat', 'open', 'pout', 'tongue', 'wavy'], 9),
    pattern: pick(['spots', 'stripes', 'hearts', 'stars', 'clouds', 'checks', 'swirls', 'scales'], 12),
    hat: pick(['none', 'none', 'bow', 'beanie', 'flower', 'wizard', 'propeller'], 15),
    glasses: pick(['none', 'none', 'round', 'star', 'visor', 'heart'], 18),
    jewelry: pick(['none', 'necklace', 'earring', 'bracelet'], 21),
    posture: pick(['upright', 'tilt-left', 'tilt-right', 'squat'], 24),
    tint: ((h >>> 26) % 3) - 1,
  };
}

const PUFFLE_BOOK_CREATURES = [];
PUFFLE_BOOK_FAMILIES.forEach((family, familyIndex) => {
  if (family.typesOnly) return;
  PUFFLE_BOOK_TIERS.forEach((tier, tierIndex) => {
    const id = `pb_${family.key}_${tier.key}`;
    const variant = puffleBookVariant(id);
    const collection = PUFFLE_BOOK_COLLECTIONS.find((row) => row.key === (family.collection || 'freebuff')) || PUFFLE_BOOK_COLLECTIONS[0];
    PUFFLE_BOOK_CREATURES.push({
      id, family: family.key, familyName: family.name, familyIcon: family.icon,
      collection: collection.key, collectionName: collection.name, collectionIcon: collection.icon,
      tier: tier.key, tierName: tier.name, tierIndex, stars: tier.stars,
      type: family.type,
      name: family.names[tierIndex] || `${family.names[0]} ${tier.name}`,
      silhouette: family.silhouette,
      ears: family.ears,
      tail: family.tail,
      texture: family.texture,
      familyWings: family.wings || 0,
      familyWingKind: family.wingKind || 'auto',
      body: family.body, light: family.light, deep: family.deep, accent: family.accent, eye: family.eye,
      personality: family.personality,
      personalities: family.personalities || null, skills: family.skills || null,
      likes: family.likes || null, dislikes: family.dislikes || null,
      foods: family.foods || null, toys: family.toys || null,
      affection: family.affection || null, rainbow: family.rainbow || null,
      lore: family.lore,
      ability: { ...family.ability },
      variant,
      discoverable: tier.key !== 'secret',
      seasonBoost: family.key === 'seasonal' ? 3 : 1,
      index: familyIndex * PUFFLE_BOOK_TIERS.length + tierIndex,
    });
  });
});

/* ---- Classic colour, holiday & special type puffles -----------------------
   The same original type puffles Solo added to Puffle Rush and Candy Rush,
   now collectible pets here too: each hatches from a scouted egg in the
   Puffle Book, holiday types are boosted in their month, and every one
   wears its own palette in the book's pom-pom art. Rows:
   [key, name, family, tier, holiday, month, body, light, deep, accent, eye,
    personality, lore, ability, icon] */
const PUFFLE_BOOK_TYPE_PUFFLES = [
  ["crimsonpuff", "Crimson Puffle", "classiccolour", "common", "classic", 0, "#e84a30", "#ffb0a0", "#c92a1a", "#ffd36e", "#7a1a10", "brave", "Bold, bouncy, first through every gate.", "Magma Dash", "🎨"],
  ["azurepuff", "Azure Puffle", "classiccolour", "common", "classic", 0, "#4a9ae8", "#b0e0ff", "#2a6ac9", "#8ff0ff", "#1a4a7a", "calm", "Cool as a tide pool, loyal as a lighthouse.", "Tidal Float", "🎨"],
  ["emeraldpuff", "Emerald Puffle", "classiccolour", "common", "classic", 0, "#4ac85a", "#c0f0b0", "#2a9a3a", "#a8ff8a", "#1a6a2a", "cheerful", "Gardens wherever it naps.", "Coin Burst", "🎨"],
  ["sunnypuff", "Sunny Puffle", "classiccolour", "common", "classic", 0, "#ffd34a", "#fff0a0", "#e8a81a", "#fff07a", "#8a5f10", "sunny", "Wakes up smiling. Wakes everyone else up too.", "Coin Burst", "🎨"],
  ["rosypuff", "Rosy Puffle", "classiccolour", "uncommon", "classic", 0, "#ff8fbf", "#ffd6e8", "#e85a9a", "#ffb3d9", "#8a2a5a", "sweet", "Smells like strawberries and good decisions.", "Sweet Attraction", "🎨"],
  ["violetpuff", "Violet Puffle", "classiccolour", "uncommon", "classic", 0, "#a86ae8", "#e0ccff", "#7a3ac9", "#c69aff", "#4a1a8a", "dreamy", "Daydreams in purple.", "Star Storm", "🎨"],
  ["midnightpuff", "Midnight Puffle", "classiccolour", "uncommon", "classic", 0, "#3a2f52", "#6a5a8a", "#1a1428", "#8a6ac8", "#d8c0ff", "mysterious", "Appears exactly where the snacks are.", "Speed Dash", "🎨"],
  ["snowpuff", "Snow Puffle", "classiccolour", "uncommon", "classic", 0, "#eef6ff", "#ffffff", "#c6d8e8", "#dff4ff", "#5a7a9a", "gentle", "Soft as fresh snow, twice as huggable.", "Frost Shield", "🎨"],
  ["tangerinepuff", "Tangerine Puffle", "classiccolour", "uncommon", "classic", 0, "#ff9a3c", "#ffd6a0", "#e87a1a", "#ffcf6a", "#8a4a10", "playful", "A rolling orange with big plans.", "Rainbow Bounce", "🎨"],
  ["cocoapuff", "Cocoa Puffle", "classiccolour", "uncommon", "classic", 0, "#a06a42", "#e8c8a8", "#7a4a2a", "#e8bf8a", "#4a2a16", "cozy", "Warm, round, and always near the marshmallows.", "Hollow Shield", "🎨"],
  ["christmaspuff", "Christmas Puffle", "holidaytype", "rare", "christmas", 12, "#2a9a4a", "#ffe8e8", "#c92a2a", "#ffd36e", "#1a6a3a", "jolly", "Jingle bells in its fluff. Gives presents, keeps cookies.", "Coin Burst", "🎄"],
  ["halloweenpuff", "Pumpkin Puffle", "holidaytype", "rare", "halloween", 10, "#f08a2a", "#ffd6a0", "#d96a1a", "#ffb05a", "#3a1a5a", "spooky-cute", "A jack-o'-lantern grin and a candy stash.", "Toxic Nova", "🎃"],
  ["ghostpuff", "Ghost Puffle", "holidaytype", "rare", "halloween", 10, "#eef4ff", "#ffffff", "#d8e4f4", "#dff4ff", "#5a6a9a", "shy", "Boo. Sorry. Boo again, but friendlier.", "Speed Dash", "🎃"],
  ["easterpuff", "Easter Egg Puffle", "holidaytype", "rare", "easter", 4, "#ffd6ec", "#ffe6f2", "#a86ae8", "#a8f0d0", "#6a3a9a", "bouncy", "Painted like an egg, hops like a bunny.", "Double Jump", "🥚"],
  ["valentinepuff", "Valentine Puffle", "holidaytype", "rare", "valentine", 2, "#ff6fa8", "#ffd6e8", "#d92a6a", "#ffb3d9", "#7a1a3f", "loving", "All heart, literally. Shares every chocolate.", "Sweet Attraction", "💝"],
  ["cloverpuff", "Clover Puffle", "holidaytype", "rare", "st-patricks", 3, "#3ac85a", "#d0f4c0", "#1a8a3a", "#8affa8", "#0f5a24", "lucky", "Four-leaf luck in a fluffy green package.", "Magnet Aura", "☘️"],
  ["newyearpuff", "Firework Puffle", "holidaytype", "rare", "new-year", 1, "#4a4ac9", "#ffe6b0", "#2a2a8a", "#fff07a", "#ffd36e", "festive", "Pops, sparkles, and counts down from ten. Loudly.", "Star Storm", "🎆"],
  ["harvestpuff", "Harvest Puffle", "holidaytype", "rare", "thanksgiving", 11, "#e88a3c", "#ffe0b8", "#b85a1a", "#ffcf6a", "#6a3410", "grateful", "Thankful for pie. And seconds of pie.", "Coin Burst", "🦃"],
  ["birthdaypuff", "Birthday Cake Puffle", "holidaytype", "rare", "birthday", 0, "#ffd6ec", "#fff0f6", "#ff8fbf", "#ffe27a", "#8a2a5a", "celebratory", "Blows out candles, then asks for more cake.", "Rainbow Bounce", "🎂"],
  ["beachpuff", "Beach Puffle", "holidaytype", "rare", "summer", 7, "#5ad8e8", "#ffe8b8", "#2ab8c9", "#8ff0ff", "#1a6a7a", "chill", "Sandy toes, salty fluff, zero worries.", "Tidal Float", "🏖️"],
  ["snowmanpuff", "Snowman Puffle", "holidaytype", "rare", "winter", 12, "#e8f4ff", "#ffffff", "#b8d4ec", "#dff4ff", "#3a5a7a", "cheerful", "Carrot nose energy, marshmallow heart.", "Frost Shield", "⛄"],
  ["blossompuff", "Blossom Puffle", "holidaytype", "rare", "spring", 4, "#ffc6de", "#ffe6f0", "#f08fbf", "#ffd6ec", "#8a3a5f", "graceful", "Petals follow it like a tiny parade.", "Air Glide", "🌸"],
  ["maplepuff", "Maple Puffle", "holidaytype", "rare", "autumn", 10, "#e87a2a", "#ffd6a8", "#c95a1a", "#ffb05a", "#6a2f10", "cozy", "Crunchy leaves are its favorite music.", "Speed Dash", "🍁"],
  ["rainbowpuff", "Rainbow Puffle", "specialtype", "epic", "special", 0, "#ffd6ec", "#ffe6f2", "#a86ae8", "#fff0a8", "#5a3a9a", "joyful", "Every colour at once, all of them happy.", "Rainbow Bounce", "✨"],
  ["goldpuff", "Gold Puffle", "specialtype", "mythical", "special", 0, "#ffd34a", "#fff0b8", "#d9a81a", "#ffe27a", "#8a6208", "proud", "Shines like treasure, shares like a friend.", "Magnet Aura", "✨"],
  ["gemstonepuff", "Gemstone Puffle", "specialtype", "legendary", "special", 0, "#a8dcf8", "#d8f4ff", "#5aa8e8", "#bfe8ff", "#2a5a9a", "sparkly", "Cut like a jewel, soft like a pillow.", "Crystal Vision", "✨"],
  ["silverpuff", "Silver Puffle", "specialtype", "epic", "special", 0, "#d8e0ea", "#f4f6fa", "#9aa8b8", "#eef4ff", "#4a5a6a", "elegant", "Moonlight with a polished shine.", "Crystal Vision", "✨"],
  ["diamondpuff", "Diamond Puffle", "specialtype", "mythical", "special", 0, "#e8f8ff", "#ffffff", "#b8e4f4", "#dff8ff", "#3a7ab8", "brilliant", "Hard to find, impossible to forget.", "Crystal Vision", "✨"],
  ["robotpuff", "Robot Puffle", "specialtype", "epic", "special", 0, "#a8c0cc", "#d8e4ec", "#5a7a8a", "#8ff0ff", "#1a4a5a", "curious", "Beeps happily. Upgrades its own hugs.", "Lightning Warp", "✨"],
  ["piratepuff", "Pirate Puffle", "specialtype", "epic", "special", 0, "#c94a3a", "#f4e0c0", "#8a2a2a", "#ffd36e", "#3a1a10", "adventurous", "Yarr. Buried treasure is mostly snacks.", "Coin Burst", "✨"],
  ["heropuff", "Superhero Puffle", "specialtype", "epic", "special", 0, "#4a7ae8", "#d8e8ff", "#2a4ac9", "#ffd36e", "#1a2f7a", "heroic", "Cape flutters even with no wind. Dramatic.", "Celestial Flight", "✨"],
  ["wizardpuff", "Wizard Puffle", "specialtype", "epic", "special", 0, "#7a5ac9", "#d8ccff", "#4a2a8a", "#ffe27a", "#2a1a5a", "wise", "Knows a spell for every locked door and snack jar.", "Galaxy Warp", "✨"],
  ["ninjapuff", "Ninja Puffle", "specialtype", "epic", "special", 0, "#3a3a4a", "#8a8a9a", "#1f1f2a", "#c6c6d6", "#ffd6d6", "sneaky", "You will not see it coming. It brings cookies.", "Speed Dash", "✨"],
  ["dragonpuff", "Dragon Puffle", "specialtype", "legendary", "special", 0, "#e86a3a", "#ffd6c0", "#c93a1a", "#ffd36e", "#6a1a08", "fierce-cute", "Tiny dragon, big roar, bigger heart.", "Magma Dash", "✨"],
  ["angelpuff", "Angel Puffle", "specialtype", "legendary", "special", 0, "#fff2c6", "#fffbe8", "#f0d88a", "#ffffff", "#a87a1a", "kind", "Halo slightly crooked, kindness perfectly straight.", "Celestial Flight", "✨"],
  ["devilpuff", "Imp Puffle", "specialtype", "legendary", "special", 0, "#c92a2a", "#ffb0a0", "#8a1a1a", "#ffb05a", "#3a0808", "mischievous", "Up to something. It is always up to something cute.", "Magma Dash", "✨"],
];

PUFFLE_BOOK_TYPE_PUFFLES.forEach((row, typeIndex) => {
  const [key, name, familyKey, tierKey, holiday, month, body, light, deep, accent, eye, personality, lore, abilityName, icon] = row;
  const family = PUFFLE_BOOK_FAMILIES.find((f) => f.key === familyKey);
  const tierIndex = PUFFLE_BOOK_TIERS.findIndex((t) => t.key === tierKey);
  const tier = PUFFLE_BOOK_TIERS[tierIndex];
  const id = `pb_type_${key}`;
  const silhouettes = ['orb', 'puff', 'pear', 'bean', 'squat', 'teardrop'];
  const earsList = ['round', 'tuft', 'flop', 'point', 'fin', 'antenna'];
  const tails = ['puff', 'curl', 'ribbon', 'sparkle', 'stub', 'flame'];
  PUFFLE_BOOK_CREATURES.push({
    id, family: familyKey, familyName: family.name, familyIcon: icon,
    collection: 'festival', collectionName: 'Colour, Holiday & Special', collectionIcon: '🎄',
    tier: tierKey, tierName: tier.name, tierIndex, stars: tier.stars,
    type: family.type, name,
    silhouette: silhouettes[typeIndex % silhouettes.length],
    ears: earsList[typeIndex % earsList.length],
    tail: tails[typeIndex % tails.length],
    texture: family.texture, familyWings: 0, familyWingKind: 'auto',
    body, light, deep, accent, eye,
    personality, personalities: null, skills: null, likes: null, dislikes: null,
    foods: null, toys: null, affection: null,
    rainbow: key === 'rainbowpuff' ? ['#FF6FA8', '#FFC94D', '#7FE0A8', '#8FE3FF', '#B89CFF'] : null,
    lore,
    ability: { name: abilityName, icon, desc: lore },
    variant: puffleBookVariant(id),
    discoverable: true, seasonBoost: month ? 4 : 1,
    typePuffle: true, holiday, holidayMonth: month,
    index: PUFFLE_BOOK_CREATURES.length,
  });
});


/* ---- 3D Dimensional Pets --------------------------------------------------
   Thirty-two original pets, each with its own modelled design (see
   pet3dSVG in src/puffle-book-art.js): distinct bodies, ears, wings, tails
   and accessories under layered 3D shading, highlights and ground shadows.
   They hatch from scouted eggs like the type puffles, with a scout boost so
   the new collection actually shows up. The thirty-two are spread across
   all twelve Puffle Book tiers, Common through Transcendent — not just
   Common to Mythical — so every tier egg band can hatch a 3D pet; the one
   Secret pet (Duskwing) is combination-only, like every Secret puffle.
   They use the same care,
   evolution, favourite and personaliser records as every book puffle — the
   save shape is unchanged. Rows:
   [key, name, family, tier, design, body, light, deep, accent, eye,
    personality, lore, ability, icon, texture, silhouette, ears, tail] */
const PUFFLE_BOOK_PETS_3D = [
  ["emberwyrm", "Emberwyrm", "mythic3d", "ultimate", "dragon", "#e86a3a", "#ffd9c2", "#8c2f12", "#ffd36e", "#5a1b00", "Brave · Warm · Roars in lowercase", "A pocket dragon whose belly plates glow like a banked campfire. It toasts marshmallows by sitting near them.", "Ember Breath", "🐲", "glow", "tall", "horns", "flame"],
  ["moonmane", "Moonmane", "mythic3d", "transcendent", "unicorn", "#f4eaff", "#ffffff", "#7a5aa8", "#ffb8e6", "#5c3a8c", "Gentle · Dreamy · Leaves glitter hoofprints", "A moonlit unicorn with a rainbow mane and a horn that hums near wishes.", "Wishlight", "🦄", "holographic", "pear", "point", "ribbon"],
  ["pyrelume", "Pyrelume", "mythic3d", "mythical", "phoenix", "#ff8c42", "#ffe3b8", "#8c3410", "#ffe27a", "#5a1b00", "Radiant · Dramatic · Reborn every Monday", "A phoenix chick with layered flame feathers. Every molt leaves one perfect golden plume behind.", "Rekindle", "🔥", "glow", "teardrop", "tuft", "flame"],
  ["bloomtail", "Bloomtail", "mythic3d", "mythical", "kitsune", "#fff0e6", "#ffffff", "#b23a5c", "#ff9ec4", "#7a2a44", "Clever · Graceful · Three tails, all opinions", "A blossom fox spirit with three ribbon tails. Petals fall wherever it decides to nap.", "Petal Veil", "🌸", "plush", "pear", "point", "puff"],
  ["prismgolem", "Prismgolem", "mythic3d", "transcendent", "golem", "#8fe3ff", "#eaffff", "#2e5c8c", "#b7afff", "#1e3a5c", "Sturdy · Bright · Chimes when it thinks", "A crystal golem with faceted shoulders and a heart-gem that splits sunlight into rainbows.", "Prism Guard", "💎", "crystal", "block", "none", "sparkle"],
  ["tidehorse", "Tidehorse", "mythic3d", "epic", "seahorse", "#3ec6b8", "#d8fff4", "#14665e", "#ffd6ec", "#0c3f3a", "Calm · Curly · Carries a shell for luck", "A seahorse sprite with a coral crest and a tail curled around a lucky shell.", "Tide Curl", "🐚", "jelly", "teardrop", "fin", "curl"],
  ["grifflet", "Grifflet", "mythic3d", "legendary", "griffin", "#f2d8a8", "#fff6e0", "#8c6a2a", "#ffffff", "#5a4310", "Proud · Fluffy · Guards the snack shelf", "Half eagle, half lion, entirely convinced it is in charge of the pantry.", "Sky Pounce", "🦅", "cotton", "pear", "tuft", "puff"],
  ["duskwing", "Duskwing", "mythic3d", "secret", "wyvern", "#8a6ae8", "#e2d8ff", "#3a2a7a", "#8fe3ff", "#241452", "Sleek · Nocturnal · Glides home at dusk", "A violet wyvern whose wing-arms fold like a cloak. It naps upside down, obviously.", "Dusk Glide", "🦇", "gelatin", "bean", "point", "flame"],
  ["axolume", "Axolume", "wild3d", "rare", "axolotl", "#ffb7d5", "#ffe6f2", "#b23a72", "#ff8fb8", "#7a2a55", "Smiley · Frilly · Regrows its own confetti", "A pink axolotl with feathery gills and a permanent grin. It waves with all four feet.", "Gill Glow", "🫧", "jelly", "squat", "fin", "ribbon"],
  ["mellowcap", "Mellowcap", "wild3d", "common", "capybara", "#b08954", "#ecd8b8", "#5f4526", "#ff9a3c", "#3a2a16", "Chill · Round · Friends with everyone", "A capybara so calm that birds, frogs and one small orange all ride on its head.", "Calm Aura", "🍊", "plush", "loaf", "round", "stub"],
  ["russetpaw", "Russetpaw", "wild3d", "rare", "redpanda", "#d96a3a", "#ffe0cc", "#7a3418", "#fff0dc", "#4a2010", "Shy · Striped · Stands up to look taller", "A red panda with a ringed tail and white cheek marks. It raises both paws when surprised.", "Leaf Nap", "🍂", "plush", "pear", "point", "curl"],
  ["tumbletux", "Tumbletux", "wild3d", "uncommon", "penguin", "#3a4a6b", "#ffffff", "#1b2438", "#ffb35c", "#141c2c", "Formal · Waddly · Always overdressed", "A penguin in a permanent tuxedo with a bow tie it refuses to explain.", "Belly Slide", "🐧", "silicone", "tall", "none", "stub"],
  ["hootensia", "Hootensia", "wild3d", "superrare", "owl", "#a87a52", "#f4e4cc", "#5a3d24", "#ffd36e", "#3a2612", "Wise · Wide-eyed · Judges gently", "A round owl with ear tufts and enormous eye discs. It hoots in complete sentences.", "Night Watch", "🦉", "cotton", "orb", "tuft", "stub"],
  ["mosshell", "Mosshell", "wild3d", "uncommon", "turtle", "#6ab86a", "#d8f4c8", "#2f5c2a", "#a87a52", "#1e3a1a", "Patient · Mossy · Home is on its back", "A turtle with a patterned shell garden. A tiny sprout grows where it naps longest.", "Shell Garden", "🐢", "plush", "squat", "none", "stub"],
  ["pondpop", "Pondpop", "wild3d", "common", "frog", "#7ed957", "#eaffd8", "#2f7a1e", "#ffd6ec", "#1e4a12", "Bouncy · Croaky · Pops out of ponds", "A frog with eye bumps and a smile wider than its head. Rain makes it sing.", "Pond Pop", "🐸", "jelly", "squat", "none", "stub"],
  ["slowglow", "Slowglow", "wild3d", "legendary", "sloth", "#b89a78", "#f0e2cc", "#5f4a30", "#8fce6a", "#3a2c1a", "Slow · Sweet · Arrives eventually, glowing", "A sloth with a masked face and leaf-green highlights. It hugs in slow motion.", "Slow Hug", "🌿", "cotton", "loaf", "flop", "stub"],
  ["jelluna", "Jelluna", "wonder3d", "celestial", "jellyfish", "#c9a6ff", "#f2eaff", "#6a3aa8", "#8fe3ff", "#44246b", "Floaty · Glowy · Drifts through moonlight", "A jellyfish with a translucent dome and ribbon tentacles full of tiny lights.", "Moon Drift", "🪼", "gelatin", "teardrop", "none", "ribbon"],
  ["boltbuddy", "Boltbuddy", "wonder3d", "mythical", "robot", "#a8c0cc", "#e8f4fa", "#3a5a6b", "#05ffa1", "#12303f", "Helpful · Beepy · Upgrades its own hugs", "A round robot with ear discs, a chest light panel and an antenna that picks up feelings.", "Hug Upgrade", "🤖", "metal", "block", "antenna", "stub"],
  ["zorblin", "Zorblin", "wonder3d", "divine", "alien", "#8fe388", "#eaffea", "#2f7a3a", "#c9a6ff", "#1e4a24", "Curious · Three-eyed · Collects Earth snacks", "A big-headed visitor with three eyes and a star antenna. It came in peace and stayed for cake.", "Star Signal", "🛸", "jelly", "tall", "antenna", "sparkle"],
  ["trikelet", "Trikelet", "wonder3d", "epic", "dinosaur", "#8fd8b8", "#eafff2", "#2f7a5c", "#ffd6a8", "#1e4a38", "Stompy · Sweet · Frill full of flowers", "A baby triceratops with a scalloped frill and three very serious horns.", "Tiny Stomp", "🦕", "silicone", "squat", "none", "stub"],
  ["sporella", "Sporella", "wonder3d", "rare", "mushroom", "#fff2e0", "#ffffff", "#a86a4a", "#ff6a6a", "#6b3a24", "Spore-y · Cheerful · Glows after rain", "A mushroom sprite with a spotted cap and a stem body. It leaves a trail of friendly spores.", "Spore Sparkle", "🍄", "mochi", "pear", "none", "stub"],
  ["honeyhop", "Honeyhop", "wonder3d", "superrare", "bee", "#ffd34a", "#fff3c2", "#8a6208", "#8fe3ff", "#5a4310", "Buzzy · Busy · Shares the honey", "A round bee with glassy wings and stripes like a tiny sunset. Its sting is just for show.", "Honey Hop", "🐝", "jelly", "orb", "antenna", "stub"],
  ["fluttergem", "Fluttergem", "wonder3d", "celestial", "butterfly", "#b89cff", "#efe4ff", "#5c3aa8", "#ff9adc", "#3a246b", "Graceful · Gem-winged · Dances on breezes", "A butterfly with jewel-patterned wings that fold like a book at bedtime.", "Gem Flutter", "🦋", "holographic", "teardrop", "antenna", "ribbon"],
  ["inklet", "Inklet", "wonder3d", "superrare", "octopus", "#c97ae8", "#f4e0ff", "#6b2a8c", "#8fe3ff", "#44165c", "Wiggly · Eight-armed · High-fives in bulk", "A purple octopus with sucker-dotted tentacles and a bow it tied with two arms to spare.", "Octo Hug", "🐙", "gelatin", "orb", "none", "curl"],
  ["purrmallow", "Purrmallow", "cozy3d", "uncommon", "cat", "#f2a65c", "#ffe8cc", "#8c5220", "#ff8fa8", "#5a3410", "Purry · Striped · Sits on every book", "An orange tabby with whiskers, a curled tail and a purr you can hear through walls.", "Purr Engine", "🐱", "plush", "pear", "point", "curl"],
  ["biscuit", "Biscuit", "cozy3d", "common", "dog", "#e8c39a", "#fff2e0", "#8a5f38", "#ff8fa8", "#5a3d20", "Loyal · Waggy · Tongue first, questions later", "A biscuit-coloured dog with flop ears, an eye patch spot and a tail that never stops.", "Happy Wag", "🐶", "plush", "pear", "flop", "puff"],
  ["cloverhop", "Cloverhop", "cozy3d", "divine", "bunny", "#f7f0ff", "#ffffff", "#9a86b8", "#ffb7d5", "#5c4a78", "Hoppy · Lucky · Ears for days", "A bunny with long ribbon ears, a buck tooth and a clover it carries for luck.", "Clover Hop", "🐰", "cotton", "pear", "flop", "puff"],
  ["bramble", "Bramble", "cozy3d", "epic", "bear", "#a8764a", "#ecd4b0", "#5a3a20", "#ffd36e", "#38220f", "Huggy · Honeyed · Winter is for naps", "A round-eared bear with a cream muzzle and a honey pot it shares, eventually.", "Bear Hug", "🐻", "plush", "orb", "round", "stub"],
  ["mochipanda", "Mochipanda", "cozy3d", "legendary", "panda", "#ffffff", "#ffffff", "#2a2a38", "#8fce6a", "#1a1a24", "Mochi-soft · Bamboo-powered · Rolls everywhere", "A panda with black ear puffs and eye patches, always holding one perfect bamboo stalk.", "Bamboo Roll", "🐼", "mochi", "orb", "round", "stub"],
  ["gumnut", "Gumnut", "cozy3d", "rare", "koala", "#b8c4cc", "#eef4f8", "#5a6a74", "#ffb7d5", "#36424a", "Sleepy · Fluffy-eared · Smells of eucalyptus", "A koala with huge fluffy ears and a big oval nose. It naps twenty hours and dreams in green.", "Gumleaf Nap", "🐨", "cotton", "orb", "round", "stub"],
  ["nibblet", "Nibblet", "cozy3d", "common", "hamster", "#ffd9a8", "#fff4e0", "#a87a44", "#ff9ec4", "#6b4a24", "Cheeky · Stuffed · Seed vault with feet", "A hamster whose cheek pouches hold snacks, seeds and at least one secret.", "Cheek Vault", "🐹", "plush", "squat", "round", "stub"],
  ["splash", "Splash", "cozy3d", "uncommon", "duck", "#ffe27a", "#fffbe0", "#c99a1a", "#ff9a3c", "#7a5c08", "Splashy · Sunny · Puddles fear it", "A duckling with a wide orange bill and wing tufts. Every puddle is an invitation.", "Puddle Splash", "🦆", "cotton", "pear", "tuft", "puff"],
];

PUFFLE_BOOK_PETS_3D.forEach((row) => {
  const [key, name, familyKey, tierKey, design, body, light, deep, accent, eye, personality, lore, abilityName, icon, texture, silhouette, ears, tail] = row;
  const family = PUFFLE_BOOK_FAMILIES.find((f) => f.key === familyKey);
  const tierIndex = PUFFLE_BOOK_TIERS.findIndex((t) => t.key === tierKey);
  const tier = PUFFLE_BOOK_TIERS[tierIndex];
  const id = `pb_3d_${key}`;
  PUFFLE_BOOK_CREATURES.push({
    id, family: familyKey, familyName: family.name, familyIcon: icon,
    collection: 'dimensional', collectionName: '3D Dimensional Pets', collectionIcon: '🧊',
    tier: tierKey, tierName: tier.name, tierIndex, stars: tier.stars,
    type: family.type, name,
    silhouette, ears, tail, texture, familyWings: 0, familyWingKind: 'auto',
    body, light, deep, accent, eye,
    personality, personalities: null, skills: null, likes: null, dislikes: null,
    foods: null, toys: null, affection: null,
    rainbow: design === 'unicorn' ? ['#FF9ADC', '#FFC94D', '#8FE3FF', '#B89CFF'] : null,
    lore,
    ability: { name: abilityName, icon, desc: lore },
    variant: puffleBookVariant(id),
    discoverable: tierKey !== 'secret', seasonBoost: 1,
    pet3d: true, design, scoutBoost: 2.5,
    index: PUFFLE_BOOK_CREATURES.length,
  });
});

const PUFFLE_BOOK_BY_ID = PUFFLE_BOOK_CREATURES.reduce((map, creature) => {
  map[creature.id] = creature;
  return map;
}, {});

/* Secret combinations. Owning both parents reveals the hidden puffle, which
   is the only way its tier is ever obtained. */
const PUFFLE_BOOK_SECRETS = [
  { id: 'secret-duskwing', result: 'pb_3d_duskwing', name: 'Duskwing', parents: ['pb_3d_grifflet', 'pb_3d_jelluna'], hint: 'A sky guardian and a moon jelly drift home at the same dusk.' },
  { id: 'secret-wobblewish', result: 'pb_squishy_secret', name: 'Wobblewish', parents: ['pb_squishy_rare', 'pb_jelly_rare'], hint: 'A squishy friend and a jelly friend wobble at the same time.' },
  { id: 'secret-duskdove', result: 'pb_shadow_secret', name: 'Duskdove', parents: ['pb_shadow_epic', 'pb_angel_epic'], hint: 'One keeps the dark, one keeps the light. Bring them together.' },
  { id: 'secret-starprism', result: 'pb_galaxy_secret', name: 'Starprism', parents: ['pb_galaxy_legendary', 'pb_crystal_legendary'], hint: 'A nebula and a prism share a secret about the sky.' },
  { id: 'secret-lintling', result: 'pb_fluffy_secret', name: 'Lintling', parents: ['pb_fluffy_common', 'pb_classic_common'], hint: 'Two very ordinary puffles, in exactly the right mood.' },
  { id: 'secret-ghostbyte', result: 'pb_cyber_secret', name: 'Ghostbyte', parents: ['pb_cyber_mythical', 'pb_pixel_mythical'], hint: 'A machine and a cartridge remember the same old game.' },
  { id: 'secret-trucetreat', result: 'pb_demon_secret', name: 'Trucelet', parents: ['pb_demon_divine', 'pb_angel_divine'], hint: 'The oldest argument in the Hollow, settled over tea.' },
  { id: 'secret-calendara', result: 'pb_seasonal_secret', name: 'Calendara', parents: ['pb_seasonal_ultimate', 'pb_magical_ultimate'], hint: 'One knows the date, the other knows the spell.' },
  { id: 'secret-borrowbeast', result: 'pb_hybrid_secret', name: 'Borrowbeast', parents: ['pb_hybrid_transcendent', 'pb_monster_transcendent'], hint: 'A borrowed instinct and a friendly roar, at the very top.' },
  { id: 'secret-starlamb', result: 'pb_baby_secret', name: 'Starlamb', parents: ['pb_baby_celestial', 'pb_mythic_celestial'], hint: 'Something tiny and something ancient look up at the same star.' },
  { id: 'secret-curtaincall', result: 'pb_plushie_secret', name: 'Curtaincall', parents: ['pb_plushie_ultimate', 'pb_toon_ultimate'], hint: 'A sewn friend and a drawn friend share a green room.' },
  { id: 'secret-firstbobble', result: 'pb_classic_secret', name: 'Firstbobble', parents: ['pb_classic_rare', 'pb_fluffy_rare'], hint: 'The very first round puffles remember the first warm hand.' },
  { id: 'secret-facetling', result: 'pb_crystal_secret', name: 'Facetling', parents: ['pb_crystal_superrare', 'pb_elemental_superrare'], hint: 'A faceted coat and a four-season heart chime together.' },
  { id: 'secret-spellmallow', result: 'pb_magical_secret', name: 'Spellmallow', parents: ['pb_magical_epic', 'pb_squishy_epic'], hint: 'A spell and a squish, cast at exactly the same moment.' },
  { id: 'secret-kindfang', result: 'pb_monster_secret', name: 'Kindfang', parents: ['pb_monster_legendary', 'pb_hybrid_legendary'], hint: 'A borrowed instinct teaches a small monster how to be gentle.' },
  { id: 'secret-hushwing', result: 'pb_angel_secret', name: 'Hushwing', parents: ['pb_angel_mythical', 'pb_galaxy_mythical'], hint: 'A feather and a nebula, both holding their breath.' },
  { id: 'secret-socksnatch', result: 'pb_pixel_secret', name: 'Socksnatch', parents: ['pb_cyber_transcendent', 'pb_pixel_transcendent'], hint: 'One steals socks; the other keeps a database of them.' },
  { id: 'secret-elementine', result: 'pb_elemental_secret', name: 'Elementine', parents: ['pb_elemental_epic', 'pb_magical_epic'], hint: 'Four seasons and one spell agree to share a body.' },
  { id: 'secret-jellyjubilee', result: 'pb_jelly_secret', name: 'Jellyjubilee', parents: ['pb_jelly_legendary', 'pb_squishy_legendary'], hint: 'Two desserts argue about which one wobbles best, then become one.' },
  { id: 'secret-worldwyrm', result: 'pb_mythic_secret', name: 'Worldwyrm', parents: ['pb_mythic_celestial', 'pb_crystal_celestial'], hint: 'The oldest story and the clearest mirror tell the same tale.' },
  { id: 'secret-laughloop', result: 'pb_toon_secret', name: 'Laughloop', parents: ['pb_toon_transcendent', 'pb_pixel_transcendent'], hint: 'A laugh track and a chiptune share one impossible beat.' },
  { id: 'secret-eventhorizon', result: 'pb_blackhole_secret', name: 'Event Horizon', parents: ['pb_blackhole_legendary', 'pb_galaxy_legendary'], hint: 'A hollow star and a nebula agree to hold one perfect moment.' },
  { id: 'secret-lotusluck', result: 'pb_swampy_secret', name: 'Lotus Luck', parents: ['pb_swampy_rare', 'pb_jelly_rare'], hint: 'A smug lily and a wobbly dessert share the same pond.' },
  { id: 'secret-thriftwing', result: 'pb_butterfly_secret', name: 'Thriftwing', parents: ['pb_butterfly_rare', 'pb_angel_rare'], hint: 'One collects buttons, the other collects feathers. Trade fairly.' },
  { id: 'secret-rainbowvoid', result: 'pb_nebula_secret', name: 'Star Milk', parents: ['pb_nebula_legendary', 'pb_galaxy_legendary'], hint: 'A newborn nebula asks an old one how to spin.' },
  { id: 'secret-lotusflower', result: 'pb_lotus_secret', name: 'Petalfall', parents: ['pb_lotus_rare', 'pb_swampy_rare'], hint: 'Two bogs bloom on the same wet morning.' },
  { id: 'secret-glowwing', result: 'pb_glowmoth_secret', name: 'Lamplight', parents: ['pb_glowmoth_rare', 'pb_butterfly_rare'], hint: 'A glass wing and a pale wing meet at a warm lamp.' },
];

/* The secret tier is only ever reached through a combination. Its row keeps a
   real name internally and shows as ??? until the combination is discovered. */
PUFFLE_BOOK_CREATURES.forEach((creature) => {
  if (creature.tier !== 'secret') return;
  const secret = PUFFLE_BOOK_SECRETS.find((row) => row.result === creature.id);
  creature.secret = true;
  if (!secret) return;
  creature.name = secret.name;
  creature.hint = secret.hint;
  creature.combo = secret.id;
});

/* All the knobs the personaliser exposes. `auto` everywhere means "draw what
   this puffle was born with". */
const PUFFLE_BOOK_CUSTOM_OPTIONS = {
  body: [['auto', 'As born'], ['orb', 'Orb'], ['pear', 'Pear'], ['bean', 'Bean'], ['tall', 'Tall'], ['squat', 'Squat'], ['loaf', 'Loaf'], ['teardrop', 'Teardrop'], ['star', 'Star'], ['block', 'Block'], ['puff', 'Puff'], ['singularity', 'Singularity'], ['swamp', 'Swamp'], ['butterfly', 'Butterfly']],
  size: [['auto', 'As born'], ['tiny', 'Tiny'], ['small', 'Small'], ['normal', 'Normal'], ['big', 'Big'], ['giant', 'Giant']],
  pattern: [['auto', 'As born'], ['none', 'Plain'], ['spots', 'Spots'], ['stripes', 'Stripes'], ['hearts', 'Hearts'], ['stars', 'Stars'], ['clouds', 'Clouds'], ['checks', 'Checks'], ['swirls', 'Swirls'], ['scales', 'Scales'], ['pixels', 'Pixels']],
  eyes: [['auto', 'As born'], ['round', 'Round'], ['sparkle', 'Sparkle'], ['sleepy', 'Sleepy'], ['star', 'Star'], ['heart', 'Heart'], ['pixel', 'Pixel'], ['spiral', 'Spiral'], ['closed', 'Closed'], ['wide', 'Wide'], ['anime', 'Anime'], ['gem', 'Gem']],
  brows: [['auto', 'As born'], ['none', 'None'], ['soft', 'Soft'], ['raised', 'Raised'], ['furrowed', 'Furrowed'], ['worried', 'Worried'], ['bold', 'Bold']],
  mouth: [['auto', 'As born'], ['smile', 'Smile'], ['cat', 'Cat'], ['open', 'Open'], ['pout', 'Pout'], ['tongue', 'Tongue'], ['wavy', 'Wavy'], ['tiny', 'Tiny']],
  expression: [['auto', 'Natural'], ['happy', 'Happy'], ['curious', 'Curious'], ['sleepy', 'Sleepy'], ['excited', 'Excited'], ['surprised', 'Surprised'], ['angry', 'Angry'], ['shy', 'Shy'], ['proud', 'Proud']],
  wings: [['auto', 'As born'], ['none', 'None'], ['butterfly', 'Butterfly'], ['feather', 'Feather'], ['bat', 'Bat'], ['crystal', 'Crystal'], ['energy', 'Energy']],
  horns: [['auto', 'As born'], ['none', 'None'], ['curl', 'Curl'], ['spike', 'Spike'], ['antler', 'Antler'], ['unicorn', 'Unicorn'], ['demon', 'Demon']],
  ears: [['auto', 'As born'], ['round', 'Round'], ['point', 'Point'], ['flop', 'Flop'], ['tuft', 'Tuft'], ['fin', 'Fin'], ['antenna', 'Antenna'], ['none', 'None']],
  tail: [['auto', 'As born'], ['none', 'None'], ['curl', 'Curl'], ['puff', 'Puff'], ['flame', 'Flame'], ['sparkle', 'Sparkle'], ['ribbon', 'Ribbon']],
  hat: [['none', 'None'], ['crown', 'Crown'], ['beanie', 'Beanie'], ['bow', 'Bow'], ['halo', 'Halo'], ['wizard', 'Wizard'], ['flower', 'Flower'], ['propeller', 'Propeller']],
  glasses: [['none', 'None'], ['round', 'Round'], ['star', 'Star'], ['visor', 'Visor'], ['heart', 'Heart'], ['monocle', 'Monocle']],
  bow: [['none', 'None'], ['neck', 'Neck bow'], ['head', 'Head bow'], ['tail', 'Tail bow'], ['sparkle', 'Sparkle bow']],
  jewelry: [['none', 'None'], ['necklace', 'Necklace'], ['earring', 'Earring'], ['bracelet', 'Bracelet'], ['gem', 'Chest gem']],
  clothing: [['none', 'None'], ['scarf', 'Scarf'], ['cape', 'Cape'], ['collar', 'Collar'], ['hoodie', 'Hoodie'], ['dress', 'Dress'], ['armor', 'Armor']],
  effect: [['auto', 'As born'], ['none', 'None'], ['glow', 'Glow'], ['sparkle', 'Sparkle'], ['snow', 'Snow'], ['flame', 'Flame'], ['bubble', 'Bubbles'], ['pixel', 'Pixels']],
  particles: [['auto', 'As born'], ['none', 'None'], ['stars', 'Stars'], ['hearts', 'Hearts'], ['bubbles', 'Bubbles'], ['embers', 'Embers'], ['snowflakes', 'Snowflakes'], ['notes', 'Notes'], ['leaves', 'Leaves']],
};

const PUFFLE_BOOK_SIZE_SCALE = { auto: 1, tiny: 0.78, small: 0.9, normal: 1, big: 1.12, giant: 1.28 };

/* Family palettes are shown on the filter chips. */
const PUFFLE_BOOK_FAMILY_BY_KEY = PUFFLE_BOOK_FAMILIES.reduce((map, family) => {
  map[family.key] = family;
  return map;
}, {});
const PUFFLE_BOOK_COLLECTION_BY_KEY = PUFFLE_BOOK_COLLECTIONS.reduce((map, row) => { map[row.key] = row; return map; }, {});

window.PUFFLE_BOOK = {
  tiers: PUFFLE_BOOK_TIERS,
  tierByKey: PUFFLE_BOOK_TIERS.reduce((map, tier) => { map[tier.key] = tier; return map; }, {}),
  textures: PUFFLE_BOOK_SQUISH_TEXTURES.map(([key, name, blurb]) => ({ key, name, blurb })),
  stages: PUFFLE_BOOK_STAGES,
  families: PUFFLE_BOOK_FAMILIES,
  familyByKey: PUFFLE_BOOK_FAMILY_BY_KEY,
  collections: PUFFLE_BOOK_COLLECTIONS,
  collectionByKey: PUFFLE_BOOK_COLLECTION_BY_KEY,
  creatures: PUFFLE_BOOK_CREATURES,
  byId: PUFFLE_BOOK_BY_ID,
  secrets: PUFFLE_BOOK_SECRETS,
  custom: PUFFLE_BOOK_CUSTOM_OPTIONS,
  sizeScale: PUFFLE_BOOK_SIZE_SCALE,
  hash: puffleBookHash,
  variantOf: puffleBookVariant,
  pets3d: PUFFLE_BOOK_CREATURES.filter((row) => row.pet3d),
  total: PUFFLE_BOOK_CREATURES.length,
};
