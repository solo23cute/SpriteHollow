/* The Everything Vault's record roll, shared by codex.html and the Nest's Vault
   gate. A vault number always mints the same puffle and sheet: this module uses
   the page's own FNV-1a seed (`vault|<index>`), mulberry32 stream, tier ladder
   and rarity bands, and replays buildPuffle()'s RNG consumption in the same
   order. tests/vault-gate.test.js compares it with codex.html's live
   __everything.VAULT, so a change on either side fails the suite.

   RNG order copied from codex.html (keep it in step):
     family 1 · name 2 · needs 4 · color/rainbow/personality 3 · hybrid 4 ·
     power 1 · ability 1 (0 when the breed has a perk) · skill 1 · gene 1 ·
     mutation 1 · favorite 1 · wants 2 · motion 6 · bond 1
   then the sheet: hp, level, attack, magic, defense, resistance, speed, luck.

   The look fields (breed, costume, marking, sprite, emotion, variant, fur) are
   index-only modular picks in the page, so they need no RNG here. The tables
   are the page's own lines, generated from src/codex-breeds.js. */
(function () {
  'use strict';

  var A = ['Glo', 'Rot', 'Vex', 'Nyx', 'Zap', 'Fizz', 'Crim', 'Ash', 'Ur', 'Mor', 'Skul', 'Cand', 'Vault', 'Hex',
    'Rho', 'Tor', 'Volt', 'Grim', 'Lum', 'Sable', 'Ember', 'Frost', 'Neon', 'Quill', 'Thorn', 'Wisp', 'Bone', 'Dusk',
    'Grav', 'Pyre', 'Cinder', 'Hush', 'Karn', 'Vel', 'Ooze', 'Prism', 'Sol', 'Murk', 'Zeph', 'Cobalt', 'Rust', 'Arc'];
  var B = ['mire', 'gore', 'shade', 'spark', 'bone', 'bloom', 'glow', 'fang', 'moss', 'dusk', 'cinder', 'puff', 'hollow',
    'spire', 'whisk', 'bramble', 'ember', 'static', 'shadow', 'haze', 'rot', 'marrow', 'ghoul', 'wraith', 'shard',
    'fizz', 'drip', 'murmur', 'tallow', 'rust', 'velvet', 'hush', 'storm', 'blight', 'sugar', 'candy', 'skull', 'lantern'];

  var TIERS = [
    { name: 'Common', rank: 1 },
    { name: 'Uncommon', rank: 2 },
    { name: 'Rare', rank: 3 },
    { name: 'Very Rare', rank: 4 },
    { name: 'Epic', rank: 5 },
    { name: 'Legendary', rank: 6 },
    { name: 'Mythic', rank: 7 },
    { name: 'Celestial', rank: 8 },
    { name: 'Void', rank: 9 },
    { name: 'Secret', rank: 10 },
    { name: 'Vault', rank: 11 },
    { name: 'Radioactive', rank: 12 },
    { name: 'Candy Skull', rank: 13 },
    { name: 'Chromatic', rank: 14 }
  ];

  /* The Hollowdex rarity ladder the page ranks tiers against. */
  var TIER_RARITY_INDEX = {
    Common: 0, Uncommon: 1, Rare: 2, 'Very Rare': 3, Epic: 4, Legendary: 6, Mythic: 7,
    Celestial: 11, Void: 12, Secret: 13, Vault: 14, Radioactive: 15,
    'Candy Skull': 16, Chromatic: 17
  };
  var RARITY_HP = {
    Common: [50, 100], Uncommon: [100, 250], Rare: [250, 500], 'Very Rare': [500, 750],
    Epic: [500, 1000], Legendary: [1000, 5000], Mythic: [5000, 25000],
    Celestial: [25000, 100000], Void: [100000, 250000], Secret: [150000, 300000],
    Vault: [250000, 500000], Radioactive: [500000, 1000000],
    'Candy Skull': [1000000, 2500000], Chromatic: [2500000, 10000000]
  };

  var BREED_KEYS = ['puff', 'sprig', 'flit', 'horn', 'blob', 'wisp', 'bun', 'fin', 'shell', 'star', 'orb', 'lanky',
    'chonk', 'tuft', 'wedge', 'pear', 'pill', 'bean', 'diamond', 'drop', 'mochi', 'gem', 'tower', 'petal', 'cone',
    'pillow', 'cushion', 'urchin', 'lantern', 'caterpillar', 'cloudlet', 'floof', 'ragfluff', 'pufflet', 'mudpuff',
    'sparkpuff', 'cp_puffle', 'cp_penguin_blue', 'cp_penguin_green', 'cp_penguin_pink', 'cp_penguin_black',
    'cp_penguin_red', 'cp_penguin_orange', 'cp_penguin_purple', 'cp_penguin_brown', 'cp_penguin_white',
    'cp_penguin_yellow'];
  /* `breed.perk || pick(ABILITIES)` — a perk skips one RNG call. */
  var BREED_PERKS = [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true,
    true, true, true, true, false, false, false, false, false, false, true, true, true, true, true, true, true, true,
    true, true, true, true, true, true, true, true, true, true, true, true, true];

  var COSTUME_KEYS = ['werewolfpuff', 'zombiepuff', 'vampirepuff', 'demonpuff', 'angelpuff', 'frozenpuff',
    'firedemonpuff', 'frozenangelpuff', 'crown', 'bow', 'scarf', 'glasses', 'leaf', 'flower', 'headphones',
    'partyhat', 'flowercrown', 'beret', 'bellcollar', 'sunglasses', 'overalls', 'raincoat', 'boots', 'cape',
    'backpack', 'wizardhat', 'beanie', 'mittens', 'parka', 'tophat', 'halo', 'medal', 'cowboyhat', 'snorkel',
    'monocle', 'bandana', 'bowtie', 'starclip', 'sproutclip', 'earmuffs', 'goggles'];
  var MARKING_KEYS = ['plain', 'spots', 'stripes', 'belly', 'freckles', 'star', 'hearts', 'clouds', 'swirls',
    'flame', 'patch', 'sparkle', 'checkers', 'ripple', 'petals', 'snow', 'zigzag', 'glitter'];
  var SPRITE_KEYS = ['ember', 'tide', 'gale', 'bloom', 'volt', 'frost', 'dusk', 'radiant', 'demon', 'angel', 'air',
    'water', 'earth', 'honey', 'pond', 'hero', 'ants', 'fire', 'splash', 'slime', 'rock', 'stone', 'bug', 'bunny',
    'cloud', 'crystal', 'mushroom', 'candy', 'wolf', 'tiger', 'bear', 'frog', 'pig', 'cat', 'cow', 'fish', 'bat',
    'butterfly', 'pillow', 'dreameater', 'lucky', 'banana', 'apple', 'ice', 'cherry', 'cocoa', 'pizza', 'fishy',
    'striker', 'aura', 'six', 'seven', 'king', 'queen', 'ghost', 'skull', 'death', 'lootllama', 'duck', 'peely',
    'dream', 'zeropoint', 'punk', 'batman', 'superman', 'ironmouse', 'bullet', 'burntpb', 'headshot', 'cube',
    'bombjr', 'grim', 'squibbly', 'onewish', 'klombo', 'crown', 'spookydash', 'jazz', 'crash', 'blinky', 'deer',
    'sonic', 'honeypot', 'dumpster', 'tails', 'shadow', 'killswitch', 'morgana', 'vampire', 'onigiri', 'bushranger',
    'jonesy', 'blaster', 'adventure', 'stormscout', 'overshield', 'megaman', 'birthday', 'meowscles', 'boss', 'vini',
    'pollo', 'wick', 'pumpkin', 'santa', 'cupid', 'charm', 'snow', 'zombie', 'undead', 'starfish', 'pika', 'unicorn',
    'devil', 'yoga', 'shark', 'whitewhale', 'dragon', 'darkjoker', 'jackskull', 'sally', 'keke', 'bestie', 'dog',
    'karen', 'motherearth', 'werewolf', 'normal', 'gummybear', 'muddy', 'spot', 'frozen', 'sixtyseven', 'creeper',
    'lion', 'panda', 'penguin', 'owl', 'snake', 'spider', 'crab', 'dolphin', 'sheep', 'bull', 'bossbaby', 'hero6',
    'wrixel', 'phantom', 'mali', 'bastian', 'k1ttyw1ns', 'gracecrowne', 'geno', 'nicorobin', 'ace', 'cuddle',
    'charlotte', 'captainx', 'kirby'];

  var EMOTIONS = [['cheerful', 'joy'], ['sleepy', 'dozy'], ['smug', 'wink'], ['curious', 'sparkle'],
    ['grumpy', 'softened'], ['shy', 'peek'], ['bold', 'proud'], ['sweet', 'love']];
  var VARIANTS = ['Standard', 'Golden', 'Gummy', 'Crystal', 'Radioactive', 'Candy Skull',
    'Shadow', 'Rainbow', 'Prismatic', 'Hollow', 'Molten', 'Frosted'];
  var FUR_COATS = ['Scallop fluff', 'Cloud curl', 'Pompom', 'Sheep wool',
    'Shaggy', 'Downy fuzz', 'Bauble curls', 'Moss fluff'];
  /* The page's display fur names, mapped to the game's coat keys. */
  var FUR_KEYS = ['plush', 'cloud', 'curly', 'cloud', 'shaggy', 'plush', 'curly', 'tufty'];
  var GAME_ACCESSORIES = ['none', 'crown', 'bow', 'scarf', 'glasses', 'leaf', 'flower', 'headphones', 'partyhat',
    'flowercrown', 'beret', 'bellcollar', 'sunglasses', 'overalls', 'raincoat', 'boots', 'cape', 'backpack',
    'wizardhat', 'beanie', 'mittens', 'parka', 'tophat', 'halo', 'medal', 'cowboyhat', 'snorkel', 'monocle',
    'bandana', 'bowtie', 'starclip', 'sproutclip', 'earmuffs', 'goggles'];
  var HATCH_PERSONALITY = {
    joy: 'sunny', dozy: 'dreamy', wink: 'sassy', sparkle: 'goofy',
    softened: 'shy', peek: 'shy', proud: 'bold', love: 'sunny'
  };
  var HATCH_FINISH = { Golden: 'gold', Gummy: 'gummy', Crystal: 'gem' };

  var COUNT = 10000;
  var FUR_SET = {};
  FUR_COATS.forEach(function (name, index) { FUR_SET[name] = FUR_KEYS[index] || 'puffle'; });
  var ACCESSORY_SET = {};
  GAME_ACCESSORIES.forEach(function (key) { ACCESSORY_SET[key] = true; });

  function hash(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(rng, list) { return list[Math.floor(rng() * list.length)]; }
  function range(rng, min, max) { return min + Math.floor(rng() * (max - min + 1)); }

  function clampNumber(value) {
    var number = Math.floor(Number(value) || 0);
    return Math.max(1, Math.min(COUNT, number));
  }

  /* The page's rollStats(), cut after `luck`: those eight calls are the sheet,
     and the tail (genes, hidden, endgame) does not change the numbers. */
  function rollSheet(rng, tier) {
    var tierIndex = tier.rank - 1;
    var rarityIndex = TIER_RARITY_INDEX[tier.name] || 0;
    var band = RARITY_HP[tier.name] || RARITY_HP.Common;
    var tierScale = 1 + tierIndex * 0.07;
    var hp = Math.round((band[0] + rng() * (band[1] - band[0])) * tierScale);
    var level = Math.min(500, Math.max(1, Math.round(1 + rarityIndex * 30 + tierIndex * 4 + rng() * 25)));
    var attack = Math.round(hp * (0.10 + rng() * 0.06));
    var magic = Math.round(hp * (0.15 + rng() * 0.09));
    var defense = Math.round(hp * (0.07 + rng() * 0.05));
    var resistance = Math.round(hp * (0.11 + rng() * 0.07));
    var speed = Math.round(hp * (0.045 + rng() * 0.035));
    var luck = Math.min(9999, Math.round(1 + rarityIndex * 380 + tierIndex * 40 + rng() * 500));
    return {
      number: 0,
      tier: tier.name,
      level: level,
      hp: hp,
      attack: attack,
      magic: magic,
      defense: defense,
      resistance: resistance,
      speed: speed,
      luck: luck
    };
  }

  function record(number) {
    var n = clampNumber(number);
    var index = n - 1;
    var rng = mulberry32(hash('vault|' + index));
    var tier = TIERS[index % TIERS.length];
    var breedIndex = (index * 37) % BREED_KEYS.length;

    rng();                                     /* familyForTier */
    var name = pick(rng, A) + pick(rng, B);
    var needs = {
      food: range(rng, 18, 96),
      rest: range(rng, 18, 96),
      joy: range(rng, 18, 96),
      clean: range(rng, 18, 96)
    };
    rng();                                     /* color */
    rng();                                     /* rainbow */
    rng();                                     /* personality */
    rng(); rng(); rng(); rng();                /* hybrid */
    rng();                                     /* power */
    if (!BREED_PERKS[breedIndex]) rng();       /* ability */
    rng();                                     /* skill */
    rng();                                     /* gene */
    rng();                                     /* mutation */
    rng();                                     /* favorite */
    rng(); rng();                              /* wants */
    rng(); rng(); rng(); rng(); rng(); rng();  /* motion */
    rng();                                     /* bond */

    var sheet = rollSheet(rng, tier);
    sheet.number = n;

    var costume = COSTUME_KEYS[(index * 13 + 5) % COSTUME_KEYS.length];
    var emotion = EMOTIONS[(index * 7 + 3) % EMOTIONS.length];
    var variant = VARIANTS[(index * 11) % VARIANTS.length];
    var fur = FUR_COATS[(index * 19 + 7) % FUR_COATS.length];

    return {
      number: n,
      index: index,
      name: name,
      tier: tier.name,
      tierRank: tier.rank,
      level: sheet.level,
      sheet: sheet,
      needs: needs,
      element: SPRITE_KEYS[(index * 61 + 11) % SPRITE_KEYS.length],
      breed: BREED_KEYS[breedIndex],
      pattern: MARKING_KEYS[(index * 29 + 3) % MARKING_KEYS.length],
      accessory: ACCESSORY_SET[costume] ? costume : 'none',
      personality: HATCH_PERSONALITY[emotion[1]] || 'sunny',
      variant: HATCH_FINISH[variant] || null,
      furKey: FUR_SET[fur] || 'puffle',
      emotion: emotion[0]
    };
  }

  function firstUnminted(taken) {
    var used = taken || {};
    for (var n = 1; n <= COUNT; n++) {
      if (!used[n]) return n;
    }
    return null;
  }

  window.VaultRecords = {
    COUNT: COUNT,
    TIERS: TIERS,
    hash: hash,
    mulberry32: mulberry32,
    record: record,
    firstUnminted: firstUnminted
  };
})();
