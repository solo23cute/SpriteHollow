/* Tiny synthesized sound effects — no audio files needed. */

/* Every sprite gets a deterministic voice from its species, breed, hybrid and finish.
   Animal families are synthesized from short oscillator phrases, so the whole
   collection works offline without thousands of audio files. */
const CRY_LIBRARY = {
  meow: { type: 'triangle', base: 1.12, notes: [[0, .14, 1, .055, 1.35], [.12, .22, .9, .045, .7]] },
  yip: { type: 'sine', base: 1.25, notes: [[0, .08, 1.5, .045, 1.9], [.1, .09, 1.6, .04, 2]] },
  bark: { type: 'square', base: .85, notes: [[0, .09, .8, .05, .2], [.12, .08, .85, .04, .15]] },
  howl: { type: 'sine', base: .8, notes: [[0, .22, .7, .04, 1.3], [.18, .32, 1, .045, 1.35], [.46, .3, .95, .035, .8]] },
  growl: { type: 'sawtooth', base: .65, notes: [[0, .32, .55, .05, .7], [.05, .3, .58, .04, .68]] },
  roar: { type: 'sawtooth', base: .55, notes: [[0, .38, .45, .06, .8], [.04, .35, .5, .04, .7]] },
  chirp: { type: 'sine', base: 1.9, notes: [[0, .07, 1.9, .04, 2.6], [.09, .06, 2.2, .035, 2.8], [.17, .08, 1.8, .03, 2.2]] },
  hoot: { type: 'sine', base: .7, notes: [[0, .16, .6, .04, .7], [.2, .22, .55, .035, .6]] },
  croak: { type: 'square', base: .55, notes: [[0, .12, .45, .045, .4], [.16, .1, .5, .04, .35], [.3, .14, .42, .03, .3]] },
  moo: { type: 'triangle', base: .62, notes: [[0, .35, .5, .05, .4], [.12, .25, .55, .035, .5]] },
  oink: { type: 'sawtooth', base: .8, notes: [[0, .09, .7, .05, .55], [.11, .09, .75, .045, .6]] },
  squeak: { type: 'sine', base: 1.7, notes: [[0, .1, 2, .04, 2.5], [.11, .08, 2.4, .035, 2.8]] },
  hiss: { type: 'sawtooth', base: 1.5, notes: [[0, .2, 1.4, .035, .9], [.06, .18, 1.6, .03, 1.1]] },
  buzz: { type: 'square', base: 1.4, notes: [[0, .05, 1.6, .03, 1.8], [.06, .05, 1.55, .028, 1.75], [.12, .06, 1.7, .025, 1.9]] },
  clank: { type: 'triangle', base: 1.6, notes: [[0, .08, 2.2, .035, 2.4], [.07, .15, 1.7, .025, 1.4], [.15, .08, 2.6, .02, 2.2]] },
  chime: { type: 'triangle', base: 1.5, notes: [[0, .18, 1.4, .04, 1.8], [.12, .2, 1.8, .035, 2.2], [.24, .26, 2.1, .03, 2.4]] },
  wail: { type: 'sine', base: .8, notes: [[0, .26, .75, .04, 1.2], [.2, .32, 1.1, .038, 1.3], [.46, .28, .9, .03, .6]] },
  babble: { type: 'sine', base: 1.2, notes: [[0, .07, 1.2, .035, 1.4], [.09, .06, 1.5, .03, 1.7], [.16, .08, 1.1, .03, 1.3]] },
  splash: { type: 'sine', base: 1.1, notes: [[0, .1, 1.2, .04, 1.6], [.08, .14, 1.7, .035, 1.2], [.2, .1, 1.4, .03, 1.9]] },
  rumble: { type: 'sawtooth', base: .48, notes: [[0, .28, .5, .05, .65], [.08, .3, .45, .04, .55]] },
  spark: { type: 'triangle', base: 2, notes: [[0, .06, 2, .035, 2.4], [.07, .07, 2.4, .03, 2.7], [.14, .07, 2.8, .028, 3.2]] },
  neigh: { type: 'sawtooth', base: .9, notes: [[0, .2, .9, .045, 1.1], [.16, .18, .95, .04, .75], [.3, .14, .85, .035, 1.2]] },
  trumpet: { type: 'square', base: .85, notes: [[0, .12, .9, .05, 1.2], [.11, .22, .8, .045, 1]] },
};
const CRY_LABELS = {
  meow: 'meows', yip: 'yips', bark: 'barks', howl: 'howls', growl: 'growls', roar: 'roars',
  chirp: 'chirps', hoot: 'hoots', croak: 'croaks', moo: 'moos', oink: 'oinks', squeak: 'squeaks',
  hiss: 'hisses', buzz: 'buzzes', clank: 'clanks', chime: 'chimes', wail: 'wails', babble: 'babbles',
  splash: 'splashes', rumble: 'rumbles', spark: 'sparks', neigh: 'neighs', trumpet: 'trumpets',
};
const CRY_ANIMAL_RULES = [
  [/dragonfly/, 'buzz'],
  [/dragon|wyvern|drake|godzilla|kaiju|rex|raptor|saur|hydra|leviathan|behemoth/, 'roar'],
  [/wolf|werewolf|lycan|fenrir/, 'howl'],
  [/fox|yip|fenn/, 'yip'],
  [/lion|tiger|panther|leopard|jaguar|cheetah|sabre|saber/, 'roar'],
  [/bear|grizzly|ursa|panda/, 'growl'],
  [/dog|puppy|hound|terrier|pug|husky|balto|scooby/, 'bark'],
  [/cat|kitty|kitten|feline|meow|persian|siamese/, 'meow'],
  [/cow|bull|cattle|moo|buffalo|bison|yak/, 'moo'],
  [/pig|hog|boar|oink|piglet/, 'oink'],
  [/frog|toad|ribbit|croak|axolotl/, 'croak'],
  [/owl|hoot/, 'hoot'],
  [/horse|pony|unicorn|pegasus|zebra|donkey|mule/, 'neigh'],
  [/elephant|mammoth|trumpet/, 'trumpet'],
  [/monkey|ape|chimp|gorilla|baboon/, 'babble'],
  [/mouse|hamster|rat|bunny|rabbit|squirrel|chipmunk|ferret|hedgehog/, 'squeak'],
  [/bird|sparrow|robin|finch|parrot|penguin|duck|chicken|rooster|phoenix|eagle|hawk|raven|crow|swallow|humming/, 'chirp'],
  [/bee|wasp|hornet|bug|spider|moth|butterfly|ant|beetle|cricket|mantis|scorpion|worm/, 'buzz'],
  [/snake|serpent|viper|python|cobra|boa|naga/, 'hiss'],
  [/fish|shark|whale|dolphin|otter|seal|mermaid|squid|octopus|crab|turtle|narwhal/, 'splash'],
  [/ghost|spirit|phantom|wraith|specter|soul|haunt|boo/, 'wail'],
  [/robot|mech|android|cyborg|steel|metal|clank|gear|bot|automaton/, 'clank'],
];
const CRY_TYPE_FAMILY = {
  normal: 'babble', fire: 'roar', water: 'splash', electric: 'spark', grass: 'chirp', ice: 'chime',
  fighting: 'growl', poison: 'hiss', ground: 'rumble', flying: 'chirp', psychic: 'chime', bug: 'buzz',
  rock: 'rumble', ghost: 'wail', dragon: 'roar', dark: 'growl', steel: 'clank', fairy: 'chime',
};
function cryHash(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
function crySeed(sprite) {
  const raw = [sprite.element, sprite.breed, sprite.hybrid, sprite.palette, sprite.pattern, sprite.finish, sprite.special, sprite.mutation, sprite.size, sprite.form]
    .map((value) => value == null ? '' : String(value)).join('|');
  return cryHash(raw || 'sprite');
}
function cryFamily(sprite) {
  const text = `${sprite.element || ''} ${sprite.name || ''} ${sprite.hybrid || ''}`.toLowerCase();
  for (const [pattern, family] of CRY_ANIMAL_RULES) {
    if (pattern.test(text)) return family;
  }
  const element = String(sprite.element || '');
  const type = (typeof POKEDEX_META !== 'undefined' && POKEDEX_META[element]?.types?.[0]) || element;
  if (CRY_TYPE_FAMILY[type]) return CRY_TYPE_FAMILY[type];
  return ['babble', 'chirp', 'squeak'][crySeed(sprite) % 3];
}
function cryName(sprite) {
  const name = sprite && (sprite.name || (typeof displayName === 'function' ? displayName(sprite) : ''));
  return name || 'Sprite';
}
/* Rarity cue sheets. Every tier is a small synthesized arrangement rather than a
   single blip, so the rarity is recognizable before the card finishes flipping.
   Each layer is [generator, startAt, options]; the length is the arrangement's
   full tail, read by the results screen and by tests. */
const SUMMON_CUE_SPECS = {
  eternal_flame: {
    length: 3.2, theme: 'Eternal Flame · Undying Flame', layers: [
      ['bell', 0, { freq: 1667, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2213, dur: 2.56, vol: 0.016 }],
      ['sparkle', 1.12, { count: 9, base: 3301, vol: 0.011, step: 0.13 }],
      ['glide', 0.64, { from: 1667, to: 2213, dur: 1.92, type: 'triangle', vol: 0.015 }],
    ],
  },
  celestial_king: {
    length: 3.25, theme: 'Celestial King · Kinglight', layers: [
      ['bell', 0, { freq: 1676, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2220, dur: 2.6, vol: 0.016 }],
      ['sparkle', 1.14, { count: 9, base: 3314, vol: 0.011, step: 0.13 }],
      ['glide', 0.65, { from: 1676, to: 2220, dur: 1.95, type: 'triangle', vol: 0.015 }],
    ],
  },
  void_king: {
    length: 3.3000000000000003, theme: 'Void King · Kingless Dark', layers: [
      ['bell', 0, { freq: 1685, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2227, dur: 2.64, vol: 0.016 }],
      ['sparkle', 1.16, { count: 9, base: 3327, vol: 0.011, step: 0.13 }],
      ['glide', 0.66, { from: 1685, to: 2227, dur: 1.98, type: 'triangle', vol: 0.015 }],
    ],
  },
  star_king: {
    length: 3.35, theme: 'Star King · Starlit Crown', layers: [
      ['bell', 0, { freq: 1694, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2234, dur: 2.68, vol: 0.016 }],
      ['sparkle', 1.17, { count: 9, base: 3340, vol: 0.011, step: 0.13 }],
      ['glide', 0.67, { from: 1694, to: 2234, dur: 2.01, type: 'triangle', vol: 0.015 }],
    ],
  },
  cosmic_emperor: {
    length: 3.4000000000000004, theme: 'Cosmic Emperor · Imperial Cosmos', layers: [
      ['bell', 0, { freq: 1703, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2241, dur: 2.72, vol: 0.016 }],
      ['sparkle', 1.19, { count: 9, base: 3353, vol: 0.011, step: 0.13 }],
      ['glide', 0.68, { from: 1703, to: 2241, dur: 2.04, type: 'triangle', vol: 0.015 }],
    ],
  },
  reality_emperor: {
    length: 3.45, theme: 'Reality Emperor · Reality Decree', layers: [
      ['bell', 0, { freq: 1712, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2248, dur: 2.76, vol: 0.016 }],
      ['sparkle', 1.21, { count: 9, base: 3366, vol: 0.011, step: 0.13 }],
      ['glide', 0.69, { from: 1712, to: 2248, dur: 2.07, type: 'triangle', vol: 0.015 }],
    ],
  },
  supreme: {
    length: 3.5, theme: 'Supreme · Supreme Aura', layers: [
      ['bell', 0, { freq: 1721, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2255, dur: 2.8, vol: 0.016 }],
      ['sparkle', 1.22, { count: 9, base: 3379, vol: 0.011, step: 0.13 }],
      ['glide', 0.7, { from: 1721, to: 2255, dur: 2.1, type: 'triangle', vol: 0.015 }],
    ],
  },
  absolute: {
    length: 3.5500000000000003, theme: 'Absolute · Absolute Field', layers: [
      ['bell', 0, { freq: 1730, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2262, dur: 2.84, vol: 0.016 }],
      ['sparkle', 1.24, { count: 9, base: 3392, vol: 0.011, step: 0.13 }],
      ['glide', 0.71, { from: 1730, to: 2262, dur: 2.13, type: 'triangle', vol: 0.015 }],
    ],
  },
  ultimate: {
    length: 3.6, theme: 'Ultimate · Ultimate Radiance', layers: [
      ['bell', 0, { freq: 1739, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2269, dur: 2.88, vol: 0.016 }],
      ['sparkle', 1.26, { count: 9, base: 3405, vol: 0.011, step: 0.13 }],
      ['glide', 0.72, { from: 1739, to: 2269, dur: 2.16, type: 'triangle', vol: 0.015 }],
    ],
  },
  beyond_ultimate: {
    length: 3.6500000000000004, theme: 'Beyond Ultimate · Beyond Aura', layers: [
      ['bell', 0, { freq: 1748, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2276, dur: 2.92, vol: 0.016 }],
      ['sparkle', 1.28, { count: 9, base: 3418, vol: 0.011, step: 0.13 }],
      ['glide', 0.73, { from: 1748, to: 2276, dur: 2.19, type: 'triangle', vol: 0.015 }],
    ],
  },
  transcendent_supreme: {
    length: 3.7, theme: 'Transcendent Supreme · Supreme Transcendence', layers: [
      ['bell', 0, { freq: 1757, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2283, dur: 2.96, vol: 0.016 }],
      ['sparkle', 1.29, { count: 9, base: 3431, vol: 0.011, step: 0.13 }],
      ['glide', 0.74, { from: 1757, to: 2283, dur: 2.22, type: 'triangle', vol: 0.015 }],
    ],
  },
  infinite_supreme: {
    length: 3.75, theme: 'Infinite Supreme · Infinite Supremacy', layers: [
      ['bell', 0, { freq: 1766, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2290, dur: 3.0, vol: 0.016 }],
      ['sparkle', 1.31, { count: 9, base: 3444, vol: 0.011, step: 0.13 }],
      ['glide', 0.75, { from: 1766, to: 2290, dur: 2.25, type: 'triangle', vol: 0.015 }],
    ],
  },
  omniversal: {
    length: 3.8000000000000003, theme: 'Omniversal · Omniversal Presence', layers: [
      ['bell', 0, { freq: 1775, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2297, dur: 3.04, vol: 0.016 }],
      ['sparkle', 1.33, { count: 9, base: 3457, vol: 0.011, step: 0.13 }],
      ['glide', 0.76, { from: 1775, to: 2297, dur: 2.28, type: 'triangle', vol: 0.015 }],
    ],
  },
  origin: {
    length: 3.85, theme: 'Origin · Origin Aura', layers: [
      ['bell', 0, { freq: 1784, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2304, dur: 3.08, vol: 0.016 }],
      ['sparkle', 1.35, { count: 9, base: 3470, vol: 0.011, step: 0.13 }],
      ['glide', 0.77, { from: 1784, to: 2304, dur: 2.31, type: 'triangle', vol: 0.015 }],
    ],
  },
  beginning: {
    length: 3.9000000000000004, theme: 'Beginning · Dawnlight', layers: [
      ['bell', 0, { freq: 1793, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2311, dur: 3.12, vol: 0.016 }],
      ['sparkle', 1.36, { count: 9, base: 3483, vol: 0.011, step: 0.13 }],
      ['glide', 0.78, { from: 1793, to: 2311, dur: 2.34, type: 'triangle', vol: 0.015 }],
    ],
  },
  end: {
    length: 3.95, theme: 'End · Endlight', layers: [
      ['bell', 0, { freq: 1802, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2318, dur: 3.16, vol: 0.016 }],
      ['sparkle', 1.38, { count: 9, base: 3496, vol: 0.011, step: 0.13 }],
      ['glide', 0.79, { from: 1802, to: 2318, dur: 2.37, type: 'triangle', vol: 0.015 }],
    ],
  },
  beyond_end: {
    length: 4.0, theme: 'Beyond End · Beyond Glow', layers: [
      ['bell', 0, { freq: 1811, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2325, dur: 3.2, vol: 0.016 }],
      ['sparkle', 1.4, { count: 9, base: 3509, vol: 0.011, step: 0.13 }],
      ['glide', 0.8, { from: 1811, to: 2325, dur: 2.4, type: 'triangle', vol: 0.015 }],
    ],
  },
  beyond_infinity: {
    length: 4.050000000000001, theme: 'Beyond Infinity · Beyond Infinity', layers: [
      ['bell', 0, { freq: 1820, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2332, dur: 3.24, vol: 0.016 }],
      ['sparkle', 1.42, { count: 9, base: 3522, vol: 0.011, step: 0.13 }],
      ['glide', 0.81, { from: 1820, to: 2332, dur: 2.43, type: 'triangle', vol: 0.015 }],
    ],
  },
  beyond_reality: {
    length: 4.1000000000000005, theme: 'Beyond Reality · Beyond Field', layers: [
      ['bell', 0, { freq: 1829, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2339, dur: 3.28, vol: 0.016 }],
      ['sparkle', 1.44, { count: 9, base: 3535, vol: 0.011, step: 0.13 }],
      ['glide', 0.82, { from: 1829, to: 2339, dur: 2.46, type: 'triangle', vol: 0.015 }],
    ],
  },
  beyond_existence: {
    length: 4.15, theme: 'Beyond Existence · Beyond Presence', layers: [
      ['bell', 0, { freq: 1838, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2346, dur: 3.32, vol: 0.016 }],
      ['sparkle', 1.45, { count: 9, base: 3548, vol: 0.011, step: 0.13 }],
      ['glide', 0.83, { from: 1838, to: 2346, dur: 2.49, type: 'triangle', vol: 0.015 }],
    ],
  },

  familiar: {
    length: 1.0, theme: 'Familiar · Gentle Spring Glow', layers: [
      ['bell', 0, { freq: 1247, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 1979, dur: 0.8, vol: 0.016 }],
      ['sparkle', 0.35, { count: 3, base: 2591, vol: 0.011, step: 0.13 }],
      ['glide', 0.2, { from: 1247, to: 1979, dur: 0.6, type: 'triangle', vol: 0.015 }],
    ],
  },
  rustic: {
    length: 1.11, theme: 'Rustic · Earth Glow', layers: [
      ['bell', 0, { freq: 1260, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 1990, dur: 0.89, vol: 0.016 }],
      ['sparkle', 0.39, { count: 3, base: 2608, vol: 0.011, step: 0.13 }],
      ['glide', 0.22, { from: 1260, to: 1990, dur: 0.67, type: 'triangle', vol: 0.015 }],
    ],
  },
  verdant: {
    length: 1.22, theme: 'Verdant · Emerald Aura', layers: [
      ['bell', 0, { freq: 1273, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2001, dur: 0.98, vol: 0.016 }],
      ['sparkle', 0.43, { count: 3, base: 2625, vol: 0.011, step: 0.13 }],
      ['glide', 0.24, { from: 1273, to: 2001, dur: 0.73, type: 'triangle', vol: 0.015 }],
    ],
  },
  refined: {
    length: 1.33, theme: 'Refined · Diamond Blue', layers: [
      ['bell', 0, { freq: 1286, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2012, dur: 1.06, vol: 0.016 }],
      ['sparkle', 0.47, { count: 4, base: 2642, vol: 0.011, step: 0.13 }],
      ['glide', 0.27, { from: 1286, to: 2012, dur: 0.8, type: 'triangle', vol: 0.015 }],
    ],
  },
  distinguished: {
    length: 1.44, theme: 'Distinguished · Lilac Aura', layers: [
      ['bell', 0, { freq: 1299, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2023, dur: 1.15, vol: 0.016 }],
      ['sparkle', 0.5, { count: 4, base: 2659, vol: 0.011, step: 0.13 }],
      ['glide', 0.29, { from: 1299, to: 2023, dur: 0.86, type: 'triangle', vol: 0.015 }],
    ],
  },
  enchanted: {
    length: 1.55, theme: 'Enchanted · Enchanted Violet', layers: [
      ['bell', 0, { freq: 1312, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2034, dur: 1.24, vol: 0.016 }],
      ['sparkle', 0.54, { count: 4, base: 2676, vol: 0.011, step: 0.13 }],
      ['glide', 0.31, { from: 1312, to: 2034, dur: 0.93, type: 'triangle', vol: 0.015 }],
    ],
  },
  champion: {
    length: 1.66, theme: 'Champion · Hero Energy', layers: [
      ['bell', 0, { freq: 1325, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2045, dur: 1.33, vol: 0.016 }],
      ['sparkle', 0.58, { count: 5, base: 2693, vol: 0.011, step: 0.13 }],
      ['glide', 0.33, { from: 1325, to: 2045, dur: 1.0, type: 'triangle', vol: 0.015 }],
    ],
  },
  exalted: {
    length: 1.77, theme: 'Exalted · Magical Crown Aura', layers: [
      ['bell', 0, { freq: 1338, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2056, dur: 1.42, vol: 0.016 }],
      ['sparkle', 0.62, { count: 5, base: 2710, vol: 0.011, step: 0.13 }],
      ['glide', 0.35, { from: 1338, to: 2056, dur: 1.06, type: 'triangle', vol: 0.015 }],
    ],
  },
  draconic: {
    length: 1.88, theme: 'Draconic · Dragonfire', layers: [
      ['bell', 0, { freq: 1351, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2067, dur: 1.5, vol: 0.016 }],
      ['sparkle', 0.66, { count: 5, base: 2727, vol: 0.011, step: 0.13 }],
      ['glide', 0.38, { from: 1351, to: 2067, dur: 1.13, type: 'triangle', vol: 0.015 }],
    ],
  },
  forgotten: {
    length: 1.99, theme: 'Forgotten · Lost Spirit Aura', layers: [
      ['bell', 0, { freq: 1364, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2078, dur: 1.59, vol: 0.016 }],
      ['sparkle', 0.7, { count: 6, base: 2744, vol: 0.011, step: 0.13 }],
      ['glide', 0.4, { from: 1364, to: 2078, dur: 1.19, type: 'triangle', vol: 0.015 }],
    ],
  },
  primeval: {
    length: 2.1, theme: 'Primeval · Origin Energy', layers: [
      ['bell', 0, { freq: 1377, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2089, dur: 1.68, vol: 0.016 }],
      ['sparkle', 0.73, { count: 6, base: 2761, vol: 0.011, step: 0.13 }],
      ['glide', 0.42, { from: 1377, to: 2089, dur: 1.26, type: 'triangle', vol: 0.015 }],
    ],
  },
  volcanic: {
    length: 2.21, theme: 'Volcanic · Molten Core', layers: [
      ['bell', 0, { freq: 1390, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2100, dur: 1.77, vol: 0.016 }],
      ['sparkle', 0.77, { count: 6, base: 2778, vol: 0.011, step: 0.13 }],
      ['glide', 0.44, { from: 1390, to: 2100, dur: 1.33, type: 'triangle', vol: 0.015 }],
    ],
  },
  glacial: {
    length: 2.32, theme: 'Glacial · Frozen Crystal', layers: [
      ['bell', 0, { freq: 1403, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2111, dur: 1.86, vol: 0.016 }],
      ['sparkle', 0.81, { count: 7, base: 2795, vol: 0.011, step: 0.13 }],
      ['glide', 0.46, { from: 1403, to: 2111, dur: 1.39, type: 'triangle', vol: 0.015 }],
    ],
  },
  tidal: {
    length: 2.43, theme: 'Tidal · Seafoam Aura', layers: [
      ['bell', 0, { freq: 1416, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2122, dur: 1.94, vol: 0.016 }],
      ['sparkle', 0.85, { count: 7, base: 2812, vol: 0.011, step: 0.13 }],
      ['glide', 0.49, { from: 1416, to: 2122, dur: 1.46, type: 'triangle', vol: 0.015 }],
    ],
  },
  stormborn: {
    length: 2.54, theme: 'Stormborn · Lightning Aura', layers: [
      ['bell', 0, { freq: 1429, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2133, dur: 2.03, vol: 0.016 }],
      ['sparkle', 0.89, { count: 7, base: 2829, vol: 0.011, step: 0.13 }],
      ['glide', 0.51, { from: 1429, to: 2133, dur: 1.52, type: 'triangle', vol: 0.015 }],
    ],
  },
  autumnal: {
    length: 2.65, theme: 'Autumnal · Harvest Flame', layers: [
      ['bell', 0, { freq: 1442, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2144, dur: 2.12, vol: 0.016 }],
      ['sparkle', 0.93, { count: 8, base: 2846, vol: 0.011, step: 0.13 }],
      ['glide', 0.53, { from: 1442, to: 2144, dur: 1.59, type: 'triangle', vol: 0.015 }],
    ],
  },
  bloomheart: {
    length: 2.76, theme: 'Bloomheart · Floral Magic', layers: [
      ['bell', 0, { freq: 1455, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2155, dur: 2.21, vol: 0.016 }],
      ['sparkle', 0.97, { count: 8, base: 2863, vol: 0.011, step: 0.13 }],
      ['glide', 0.55, { from: 1455, to: 2155, dur: 1.66, type: 'triangle', vol: 0.015 }],
    ],
  },
  elderwood: {
    length: 2.87, theme: 'Elderwood · Ancient Tree Spirit', layers: [
      ['bell', 0, { freq: 1468, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2166, dur: 2.3, vol: 0.016 }],
      ['sparkle', 1.0, { count: 8, base: 2880, vol: 0.011, step: 0.13 }],
      ['glide', 0.57, { from: 1468, to: 2166, dur: 1.72, type: 'triangle', vol: 0.015 }],
    ],
  },
  skybound: {
    length: 2.98, theme: 'Skybound · Sky Energy', layers: [
      ['bell', 0, { freq: 1481, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2177, dur: 2.38, vol: 0.016 }],
      ['sparkle', 1.04, { count: 9, base: 2897, vol: 0.011, step: 0.13 }],
      ['glide', 0.6, { from: 1481, to: 2177, dur: 1.79, type: 'triangle', vol: 0.015 }],
    ],
  },
  windwalker: {
    length: 3.09, theme: 'Windwalker · Gale Aura', layers: [
      ['bell', 0, { freq: 1494, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2188, dur: 2.47, vol: 0.016 }],
      ['sparkle', 1.08, { count: 9, base: 2914, vol: 0.011, step: 0.13 }],
      ['glide', 0.62, { from: 1494, to: 2188, dur: 1.85, type: 'triangle', vol: 0.015 }],
    ],
  },
  runic: {
    length: 3.2, theme: 'Runic · Floating Rune Light', layers: [
      ['bell', 0, { freq: 1507, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2199, dur: 2.56, vol: 0.016 }],
      ['sparkle', 1.12, { count: 9, base: 2931, vol: 0.011, step: 0.13 }],
      ['glide', 0.64, { from: 1507, to: 2199, dur: 1.92, type: 'triangle', vol: 0.015 }],
    ],
  },
  spiritbound: {
    length: 3.31, theme: 'Spiritbound · Haunted Glow', layers: [
      ['bell', 0, { freq: 1520, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2210, dur: 2.65, vol: 0.016 }],
      ['sparkle', 1.16, { count: 10, base: 2948, vol: 0.011, step: 0.13 }],
      ['glide', 0.66, { from: 1520, to: 2210, dur: 1.99, type: 'triangle', vol: 0.015 }],
    ],
  },
  relic: {
    length: 3.42, theme: 'Relic · Sacred Artifact', layers: [
      ['bell', 0, { freq: 1533, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2221, dur: 2.74, vol: 0.016 }],
      ['sparkle', 1.2, { count: 10, base: 2965, vol: 0.011, step: 0.13 }],
      ['glide', 0.68, { from: 1533, to: 2221, dur: 2.05, type: 'triangle', vol: 0.015 }],
    ],
  },
  sacred: {
    length: 3.53, theme: 'Sacred · Angelic Light', layers: [
      ['bell', 0, { freq: 1546, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2232, dur: 2.82, vol: 0.016 }],
      ['sparkle', 1.24, { count: 10, base: 2982, vol: 0.011, step: 0.13 }],
      ['glide', 0.71, { from: 1546, to: 2232, dur: 2.12, type: 'triangle', vol: 0.015 }],
    ],
  },
  noble: {
    length: 3.64, theme: 'Noble · Noble Crest', layers: [
      ['bell', 0, { freq: 1559, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2243, dur: 2.91, vol: 0.016 }],
      ['sparkle', 1.27, { count: 11, base: 2999, vol: 0.011, step: 0.13 }],
      ['glide', 0.73, { from: 1559, to: 2243, dur: 2.18, type: 'triangle', vol: 0.015 }],
    ],
  },
  royal: {
    length: 3.75, theme: 'Royal · Monarch Aura', layers: [
      ['bell', 0, { freq: 1572, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2254, dur: 3.0, vol: 0.016 }],
      ['sparkle', 1.31, { count: 11, base: 3016, vol: 0.011, step: 0.13 }],
      ['glide', 0.75, { from: 1572, to: 2254, dur: 2.25, type: 'triangle', vol: 0.015 }],
    ],
  },
  imperial: {
    length: 3.86, theme: 'Imperial · Imperial Flame', layers: [
      ['bell', 0, { freq: 1585, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2265, dur: 3.09, vol: 0.016 }],
      ['sparkle', 1.35, { count: 11, base: 3033, vol: 0.011, step: 0.13 }],
      ['glide', 0.77, { from: 1585, to: 2265, dur: 2.32, type: 'triangle', vol: 0.015 }],
    ],
  },
  sovereign: {
    length: 3.97, theme: 'Sovereign · Sovereign Aura', layers: [
      ['bell', 0, { freq: 1598, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2276, dur: 3.18, vol: 0.016 }],
      ['sparkle', 1.39, { count: 12, base: 3050, vol: 0.011, step: 0.13 }],
      ['glide', 0.79, { from: 1598, to: 2276, dur: 2.38, type: 'triangle', vol: 0.015 }],
    ],
  },
  infinite: {
    length: 4.08, theme: 'Infinite · Infinity Blue', layers: [
      ['bell', 0, { freq: 1611, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2287, dur: 3.26, vol: 0.016 }],
      ['sparkle', 1.43, { count: 12, base: 3067, vol: 0.011, step: 0.13 }],
      ['glide', 0.82, { from: 1611, to: 2287, dur: 2.45, type: 'triangle', vol: 0.015 }],
    ],
  },
  astral: {
    length: 4.19, theme: 'Astral · Astral Halo', layers: [
      ['bell', 0, { freq: 1624, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2298, dur: 3.35, vol: 0.016 }],
      ['sparkle', 1.47, { count: 12, base: 3084, vol: 0.011, step: 0.13 }],
      ['glide', 0.84, { from: 1624, to: 2298, dur: 2.51, type: 'triangle', vol: 0.015 }],
    ],
  },
  nebular: {
    length: 4.3, theme: 'Nebular · Nebula Bloom', layers: [
      ['bell', 0, { freq: 1637, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2309, dur: 3.44, vol: 0.016 }],
      ['sparkle', 1.5, { count: 13, base: 3101, vol: 0.011, step: 0.13 }],
      ['glide', 0.86, { from: 1637, to: 2309, dur: 2.58, type: 'triangle', vol: 0.015 }],
    ],
  },
  galactic: {
    length: 4.41, theme: 'Galactic · Galaxy Core', layers: [
      ['bell', 0, { freq: 1650, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2320, dur: 3.53, vol: 0.016 }],
      ['sparkle', 1.54, { count: 13, base: 3118, vol: 0.011, step: 0.13 }],
      ['glide', 0.88, { from: 1650, to: 2320, dur: 2.65, type: 'triangle', vol: 0.015 }],
    ],
  },
  universal: {
    length: 4.52, theme: 'Universal · Universal Pulse', layers: [
      ['bell', 0, { freq: 1663, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2331, dur: 3.62, vol: 0.016 }],
      ['sparkle', 1.58, { count: 13, base: 3135, vol: 0.011, step: 0.13 }],
      ['glide', 0.9, { from: 1663, to: 2331, dur: 2.71, type: 'triangle', vol: 0.015 }],
    ],
  },
  multiversal: {
    length: 4.63, theme: 'Multiversal · Rainbow Plasma', layers: [
      ['bell', 0, { freq: 1676, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2342, dur: 3.7, vol: 0.016 }],
      ['sparkle', 1.62, { count: 14, base: 3152, vol: 0.011, step: 0.13 }],
      ['glide', 0.93, { from: 1676, to: 2342, dur: 2.78, type: 'triangle', vol: 0.015 }],
    ],
  },
  dimensional: {
    length: 4.74, theme: 'Dimensional · Dimensional Fracture', layers: [
      ['bell', 0, { freq: 1689, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2353, dur: 3.79, vol: 0.016 }],
      ['sparkle', 1.66, { count: 14, base: 3169, vol: 0.011, step: 0.13 }],
      ['glide', 0.95, { from: 1689, to: 2353, dur: 2.84, type: 'triangle', vol: 0.015 }],
    ],
  },
  paradox: {
    length: 4.85, theme: 'Paradox · Paradox Glow', layers: [
      ['bell', 0, { freq: 1702, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2364, dur: 3.88, vol: 0.016 }],
      ['sparkle', 1.7, { count: 14, base: 3186, vol: 0.011, step: 0.13 }],
      ['glide', 0.97, { from: 1702, to: 2364, dur: 2.91, type: 'triangle', vol: 0.015 }],
    ],
  },
  singularity: {
    length: 4.96, theme: 'Singularity · Singularity Pull', layers: [
      ['bell', 0, { freq: 1715, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2375, dur: 3.97, vol: 0.016 }],
      ['sparkle', 1.74, { count: 15, base: 3203, vol: 0.011, step: 0.13 }],
      ['glide', 0.99, { from: 1715, to: 2375, dur: 2.98, type: 'triangle', vol: 0.015 }],
    ],
  },
  chrono: {
    length: 5.07, theme: 'Chrono · Chrono Halo', layers: [
      ['bell', 0, { freq: 1728, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2386, dur: 4.06, vol: 0.016 }],
      ['sparkle', 1.77, { count: 15, base: 3220, vol: 0.011, step: 0.13 }],
      ['glide', 1.01, { from: 1728, to: 2386, dur: 3.04, type: 'triangle', vol: 0.015 }],
    ],
  },
  temporal: {
    length: 5.18, theme: 'Temporal · Temporal Drift', layers: [
      ['bell', 0, { freq: 1741, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2397, dur: 4.14, vol: 0.016 }],
      ['sparkle', 1.81, { count: 15, base: 3237, vol: 0.011, step: 0.13 }],
      ['glide', 1.04, { from: 1741, to: 2397, dur: 3.11, type: 'triangle', vol: 0.015 }],
    ],
  },
  fatebound: {
    length: 5.29, theme: 'Fatebound · Fatebound Glow', layers: [
      ['bell', 0, { freq: 1754, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2408, dur: 4.23, vol: 0.016 }],
      ['sparkle', 1.85, { count: 16, base: 3254, vol: 0.011, step: 0.13 }],
      ['glide', 1.06, { from: 1754, to: 2408, dur: 3.17, type: 'triangle', vol: 0.015 }],
    ],
  },
  destinyforged: {
    length: 5.4, theme: 'Destinyforged · Destiny Light', layers: [
      ['bell', 0, { freq: 1767, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2419, dur: 4.32, vol: 0.016 }],
      ['sparkle', 1.89, { count: 16, base: 3271, vol: 0.011, step: 0.13 }],
      ['glide', 1.08, { from: 1767, to: 2419, dur: 3.24, type: 'triangle', vol: 0.015 }],
    ],
  },
  omniscient: {
    length: 5.51, theme: 'Omniscient · Omniscient Glow', layers: [
      ['bell', 0, { freq: 1780, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2430, dur: 4.41, vol: 0.016 }],
      ['sparkle', 1.93, { count: 16, base: 3288, vol: 0.011, step: 0.13 }],
      ['glide', 1.1, { from: 1780, to: 2430, dur: 3.31, type: 'triangle', vol: 0.015 }],
    ],
  },
  omnipotent: {
    length: 5.62, theme: 'Omnipotent · Godfire Aura', layers: [
      ['bell', 0, { freq: 1793, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2441, dur: 4.5, vol: 0.016 }],
      ['sparkle', 1.97, { count: 17, base: 3305, vol: 0.011, step: 0.13 }],
      ['glide', 1.12, { from: 1793, to: 2441, dur: 3.37, type: 'triangle', vol: 0.015 }],
    ],
  },
  omnipresent: {
    length: 5.73, theme: 'Omnipresent · Omnipresent Field', layers: [
      ['bell', 0, { freq: 1806, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2452, dur: 4.58, vol: 0.016 }],
      ['sparkle', 2.01, { count: 17, base: 3322, vol: 0.011, step: 0.13 }],
      ['glide', 1.15, { from: 1806, to: 2452, dur: 3.44, type: 'triangle', vol: 0.015 }],
    ],
  },
  zenith: {
    length: 5.84, theme: 'Zenith · Zenith Prism', layers: [
      ['bell', 0, { freq: 1819, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2463, dur: 4.67, vol: 0.016 }],
      ['sparkle', 2.04, { count: 17, base: 3339, vol: 0.011, step: 0.13 }],
      ['glide', 1.17, { from: 1819, to: 2463, dur: 3.5, type: 'triangle', vol: 0.015 }],
    ],
  },
  apexborn: {
    length: 5.95, theme: 'Apex · Apex Radiance', layers: [
      ['bell', 0, { freq: 1832, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2474, dur: 4.76, vol: 0.016 }],
      ['sparkle', 2.08, { count: 18, base: 3356, vol: 0.011, step: 0.13 }],
      ['glide', 1.19, { from: 1832, to: 2474, dur: 3.57, type: 'triangle', vol: 0.015 }],
    ],
  },
  voidborn: {
    length: 6.06, theme: 'Voidborn · Void Glow', layers: [
      ['bell', 0, { freq: 1845, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2485, dur: 4.85, vol: 0.016 }],
      ['sparkle', 2.12, { count: 18, base: 3373, vol: 0.011, step: 0.13 }],
      ['glide', 1.21, { from: 1845, to: 2485, dur: 3.64, type: 'triangle', vol: 0.015 }],
    ],
  },
  starforged: {
    length: 6.17, theme: 'Starforged · Starforge Glow', layers: [
      ['bell', 0, { freq: 1858, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2496, dur: 4.94, vol: 0.016 }],
      ['sparkle', 2.16, { count: 18, base: 3390, vol: 0.011, step: 0.13 }],
      ['glide', 1.23, { from: 1858, to: 2496, dur: 3.7, type: 'triangle', vol: 0.015 }],
    ],
  },
  dreamweaver: {
    length: 6.28, theme: 'Dreamweaver · Dream Aura', layers: [
      ['bell', 0, { freq: 1871, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2507, dur: 5.02, vol: 0.016 }],
      ['sparkle', 2.2, { count: 19, base: 3407, vol: 0.011, step: 0.13 }],
      ['glide', 1.26, { from: 1871, to: 2507, dur: 3.77, type: 'triangle', vol: 0.015 }],
    ],
  },
  lightbringer: {
    length: 6.39, theme: 'Lightbringer · Radiance', layers: [
      ['bell', 0, { freq: 1884, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2518, dur: 5.11, vol: 0.016 }],
      ['sparkle', 2.24, { count: 19, base: 3424, vol: 0.011, step: 0.13 }],
      ['glide', 1.28, { from: 1884, to: 2518, dur: 3.83, type: 'triangle', vol: 0.015 }],
    ],
  },
  shadowborn: {
    length: 6.5, theme: 'Shadowborn · Abyss Glow', layers: [
      ['bell', 0, { freq: 1897, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2529, dur: 5.2, vol: 0.016 }],
      ['sparkle', 2.27, { count: 19, base: 3441, vol: 0.011, step: 0.13 }],
      ['glide', 1.3, { from: 1897, to: 2529, dur: 3.9, type: 'triangle', vol: 0.015 }],
    ],
  },
  riftwalker: {
    length: 6.61, theme: 'Riftwalker · Riftlight', layers: [
      ['bell', 0, { freq: 1910, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2540, dur: 5.29, vol: 0.016 }],
      ['sparkle', 2.31, { count: 20, base: 3458, vol: 0.011, step: 0.13 }],
      ['glide', 1.32, { from: 1910, to: 2540, dur: 3.97, type: 'triangle', vol: 0.015 }],
    ],
  },
  soulbound: {
    length: 6.72, theme: 'Soulbound · Soul Glow', layers: [
      ['bell', 0, { freq: 1923, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2551, dur: 5.38, vol: 0.016 }],
      ['sparkle', 2.35, { count: 20, base: 3475, vol: 0.011, step: 0.13 }],
      ['glide', 1.34, { from: 1923, to: 2551, dur: 4.03, type: 'triangle', vol: 0.015 }],
    ],
  },
  spiritlord: {
    length: 6.83, theme: 'Spiritlord · Spiritlord Aura', layers: [
      ['bell', 0, { freq: 1936, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2562, dur: 5.46, vol: 0.016 }],
      ['sparkle', 2.39, { count: 20, base: 3492, vol: 0.011, step: 0.13 }],
      ['glide', 1.37, { from: 1936, to: 2562, dur: 4.1, type: 'triangle', vol: 0.015 }],
    ],
  },
  runeweaver: {
    length: 6.94, theme: 'Runeweaver · Runewoven Light', layers: [
      ['bell', 0, { freq: 1949, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2573, dur: 5.55, vol: 0.016 }],
      ['sparkle', 2.43, { count: 21, base: 3509, vol: 0.011, step: 0.13 }],
      ['glide', 1.39, { from: 1949, to: 2573, dur: 4.16, type: 'triangle', vol: 0.015 }],
    ],
  },
  manaheart: {
    length: 7.05, theme: 'Manaheart · Mana Storm', layers: [
      ['bell', 0, { freq: 1962, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2584, dur: 5.64, vol: 0.016 }],
      ['sparkle', 2.47, { count: 21, base: 3526, vol: 0.011, step: 0.13 }],
      ['glide', 1.41, { from: 1962, to: 2584, dur: 4.23, type: 'triangle', vol: 0.015 }],
    ],
  },
  worldshaper: {
    length: 7.16, theme: 'Worldshaper · Planetary Rings', layers: [
      ['bell', 0, { freq: 1975, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2595, dur: 5.73, vol: 0.016 }],
      ['sparkle', 2.51, { count: 21, base: 3543, vol: 0.011, step: 0.13 }],
      ['glide', 1.43, { from: 1975, to: 2595, dur: 4.3, type: 'triangle', vol: 0.015 }],
    ],
  },
  realmkeeper: {
    length: 7.27, theme: 'Realmkeeper · Floating Realms', layers: [
      ['bell', 0, { freq: 1988, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2606, dur: 5.82, vol: 0.016 }],
      ['sparkle', 2.54, { count: 22, base: 3560, vol: 0.011, step: 0.13 }],
      ['glide', 1.45, { from: 1988, to: 2606, dur: 4.36, type: 'triangle', vol: 0.015 }],
    ],
  },
  realityforged: {
    length: 7.38, theme: 'Realityforged · Fractured Reality', layers: [
      ['bell', 0, { freq: 2001, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2617, dur: 5.9, vol: 0.016 }],
      ['sparkle', 2.58, { count: 22, base: 3577, vol: 0.011, step: 0.13 }],
      ['glide', 1.48, { from: 2001, to: 2617, dur: 4.43, type: 'triangle', vol: 0.015 }],
    ],
  },
  infinityborn: {
    length: 7.49, theme: 'Infinityborn · Infinite Spiral', layers: [
      ['bell', 0, { freq: 2014, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2628, dur: 5.99, vol: 0.016 }],
      ['sparkle', 2.62, { count: 22, base: 3594, vol: 0.011, step: 0.13 }],
      ['glide', 1.5, { from: 2014, to: 2628, dur: 4.49, type: 'triangle', vol: 0.015 }],
    ],
  },
  everlasting: {
    length: 7.6, theme: 'Everlasting · Eternal Light', layers: [
      ['bell', 0, { freq: 2027, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2639, dur: 6.08, vol: 0.016 }],
      ['sparkle', 2.66, { count: 23, base: 3611, vol: 0.011, step: 0.13 }],
      ['glide', 1.52, { from: 2027, to: 2639, dur: 4.56, type: 'triangle', vol: 0.015 }],
    ],
  },
  judgment: {
    length: 7.71, theme: 'Judgment · Divine Fire', layers: [
      ['bell', 0, { freq: 2040, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2650, dur: 6.17, vol: 0.016 }],
      ['sparkle', 2.7, { count: 23, base: 3628, vol: 0.011, step: 0.13 }],
      ['glide', 1.54, { from: 2040, to: 2650, dur: 4.63, type: 'triangle', vol: 0.015 }],
    ],
  },
  salvation: {
    length: 7.82, theme: 'Salvation · Heavenly Wings', layers: [
      ['bell', 0, { freq: 2053, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2661, dur: 6.26, vol: 0.016 }],
      ['sparkle', 2.74, { count: 23, base: 3645, vol: 0.011, step: 0.13 }],
      ['glide', 1.56, { from: 2053, to: 2661, dur: 4.69, type: 'triangle', vol: 0.015 }],
    ],
  },
  genesis: {
    length: 7.93, theme: 'Genesis · Creation Burst', layers: [
      ['bell', 0, { freq: 2066, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2672, dur: 6.34, vol: 0.016 }],
      ['sparkle', 2.78, { count: 24, base: 3662, vol: 0.011, step: 0.13 }],
      ['glide', 1.59, { from: 2066, to: 2672, dur: 4.76, type: 'triangle', vol: 0.015 }],
    ],
  },
  revelation: {
    length: 8.04, theme: 'Revelation · Sacred Prism', layers: [
      ['bell', 0, { freq: 2079, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2683, dur: 6.43, vol: 0.016 }],
      ['sparkle', 2.81, { count: 24, base: 3679, vol: 0.011, step: 0.13 }],
      ['glide', 1.61, { from: 2079, to: 2683, dur: 4.82, type: 'triangle', vol: 0.015 }],
    ],
  },
  dominion: {
    length: 8.15, theme: 'Dominion · Crown Flame', layers: [
      ['bell', 0, { freq: 2092, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2694, dur: 6.52, vol: 0.016 }],
      ['sparkle', 2.85, { count: 24, base: 3696, vol: 0.011, step: 0.13 }],
      ['glide', 1.63, { from: 2092, to: 2694, dur: 4.89, type: 'triangle', vol: 0.015 }],
    ],
  },
  apotheosis: {
    length: 8.26, theme: 'Apotheosis · Godlight', layers: [
      ['bell', 0, { freq: 2105, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2705, dur: 6.61, vol: 0.016 }],
      ['sparkle', 2.89, { count: 25, base: 3713, vol: 0.011, step: 0.13 }],
      ['glide', 1.65, { from: 2105, to: 2705, dur: 4.96, type: 'triangle', vol: 0.015 }],
    ],
  },
  godforged: {
    length: 8.37, theme: 'Godforged · Divine Forge', layers: [
      ['bell', 0, { freq: 2118, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2716, dur: 6.7, vol: 0.016 }],
      ['sparkle', 2.93, { count: 25, base: 3730, vol: 0.011, step: 0.13 }],
      ['glide', 1.67, { from: 2118, to: 2716, dur: 5.02, type: 'triangle', vol: 0.015 }],
    ],
  },
  titanborn: {
    length: 8.48, theme: 'Titanborn · Titan Energy', layers: [
      ['bell', 0, { freq: 2131, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2727, dur: 6.78, vol: 0.016 }],
      ['sparkle', 2.97, { count: 25, base: 3747, vol: 0.011, step: 0.13 }],
      ['glide', 1.7, { from: 2131, to: 2727, dur: 5.09, type: 'triangle', vol: 0.015 }],
    ],
  },
  elder_god: {
    length: 8.59, theme: 'Elder God · Elder Presence', layers: [
      ['bell', 0, { freq: 2144, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2738, dur: 6.87, vol: 0.016 }],
      ['sparkle', 3.01, { count: 26, base: 3764, vol: 0.011, step: 0.13 }],
      ['glide', 1.72, { from: 2144, to: 2738, dur: 5.15, type: 'triangle', vol: 0.015 }],
    ],
  },
  first_one: {
    length: 8.7, theme: 'First One · Creation Aura', layers: [
      ['bell', 0, { freq: 2157, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2749, dur: 6.96, vol: 0.016 }],
      ['sparkle', 3.04, { count: 26, base: 3781, vol: 0.011, step: 0.13 }],
      ['glide', 1.74, { from: 2157, to: 2749, dur: 5.22, type: 'triangle', vol: 0.015 }],
    ],
  },
  primordial: {
    length: 8.81, theme: 'Primordial · Primordial Energy', layers: [
      ['bell', 0, { freq: 2170, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2760, dur: 7.05, vol: 0.016 }],
      ['sparkle', 3.08, { count: 26, base: 3798, vol: 0.011, step: 0.13 }],
      ['glide', 1.76, { from: 2170, to: 2760, dur: 5.29, type: 'triangle', vol: 0.015 }],
    ],
  },
  alpha: {
    length: 8.92, theme: 'Alpha · Universal Dawn', layers: [
      ['bell', 0, { freq: 2183, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2771, dur: 7.14, vol: 0.016 }],
      ['sparkle', 3.12, { count: 27, base: 3815, vol: 0.011, step: 0.13 }],
      ['glide', 1.78, { from: 2183, to: 2771, dur: 5.35, type: 'triangle', vol: 0.015 }],
    ],
  },
  omega: {
    length: 9.03, theme: 'Omega · Entropy Flame', layers: [
      ['bell', 0, { freq: 2196, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2782, dur: 7.22, vol: 0.016 }],
      ['sparkle', 3.16, { count: 27, base: 3832, vol: 0.011, step: 0.13 }],
      ['glide', 1.81, { from: 2196, to: 2782, dur: 5.42, type: 'triangle', vol: 0.015 }],
    ],
  },
  hollowborn_origin: {
    length: 9.14, theme: 'Hollowborn Origin · Infinite Living Rainbow Aurora', layers: [
      ['bell', 0, { freq: 2209, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 2793, dur: 7.31, vol: 0.016 }],
      ['sparkle', 3.2, { count: 27, base: 3849, vol: 0.011, step: 0.13 }],
      ['glide', 1.83, { from: 2209, to: 2793, dur: 5.48, type: 'triangle', vol: 0.015 }],
    ],
  },

  unusual: {
    length: 1.0, theme: 'Unusual · Curious forest magic', layers: [
      ['bell', 0, { freq: 523, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 764, dur: 0.8, vol: 0.016 }],
      ['sparkle', 0.35, { count: 3, base: 1046, vol: 0.011, step: 0.13 }],
      ['glide', 0.2, { from: 523, to: 784, dur: 0.6, type: 'triangle', vol: 0.015 }],
    ],
  },
  veryrare: {
    length: 1.55, theme: 'Very Rare · Hidden wilderness treasure', layers: [
      ['bell', 0, { freq: 584, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 811, dur: 1.24, vol: 0.016 }],
      ['sparkle', 0.54, { count: 4, base: 1129, vol: 0.011, step: 0.13 }],
      ['glide', 0.31, { from: 584, to: 831, dur: 0.93, type: 'triangle', vol: 0.015 }],
    ],
  },
  elite: {
    length: 2.1, theme: 'Elite · Refined prestige', layers: [
      ['bell', 0, { freq: 645, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 858, dur: 1.68, vol: 0.016 }],
      ['sparkle', 0.73, { count: 5, base: 1212, vol: 0.011, step: 0.13 }],
      ['glide', 0.42, { from: 645, to: 878, dur: 1.26, type: 'triangle', vol: 0.015 }],
    ],
  },
  arcane: {
    length: 2.65, theme: 'Arcane · Ancient spellcraft', layers: [
      ['bell', 0, { freq: 706, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 905, dur: 2.12, vol: 0.016 }],
      ['sparkle', 0.93, { count: 6, base: 1295, vol: 0.011, step: 0.13 }],
      ['glide', 0.53, { from: 706, to: 925, dur: 1.59, type: 'triangle', vol: 0.015 }],
    ],
  },
  heroic: {
    length: 3.2, theme: 'Heroic · Courageous protector', layers: [
      ['bell', 0, { freq: 767, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 952, dur: 2.56, vol: 0.016 }],
      ['sparkle', 1.12, { count: 7, base: 1378, vol: 0.011, step: 0.13 }],
      ['glide', 0.64, { from: 767, to: 972, dur: 1.92, type: 'triangle', vol: 0.015 }],
    ],
  },
  mystic: {
    length: 3.75, theme: 'Mystic · Secret spiritual power', layers: [
      ['bell', 0, { freq: 828, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 999, dur: 3.0, vol: 0.016 }],
      ['sparkle', 1.31, { count: 8, base: 1461, vol: 0.011, step: 0.13 }],
      ['glide', 0.75, { from: 828, to: 1019, dur: 2.25, type: 'triangle', vol: 0.015 }],
    ],
  },
  primal: {
    length: 4.3, theme: 'Primal · Untamed origins', layers: [
      ['bell', 0, { freq: 889, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 1046, dur: 3.44, vol: 0.016 }],
      ['sparkle', 1.5, { count: 9, base: 1544, vol: 0.011, step: 0.13 }],
      ['glide', 0.86, { from: 889, to: 1066, dur: 2.58, type: 'triangle', vol: 0.015 }],
    ],
  },
  solar: {
    length: 4.85, theme: 'Solar · Pure celestial sunlight', layers: [
      ['bell', 0, { freq: 950, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 1093, dur: 3.88, vol: 0.016 }],
      ['sparkle', 1.7, { count: 10, base: 1627, vol: 0.011, step: 0.13 }],
      ['glide', 0.97, { from: 950, to: 1113, dur: 2.91, type: 'triangle', vol: 0.015 }],
    ],
  },
  lunar: {
    length: 5.4, theme: 'Lunar · Moonlit mystery', layers: [
      ['bell', 0, { freq: 1011, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 1140, dur: 4.32, vol: 0.016 }],
      ['sparkle', 1.89, { count: 11, base: 1710, vol: 0.011, step: 0.13 }],
      ['glide', 1.08, { from: 1011, to: 1160, dur: 3.24, type: 'triangle', vol: 0.015 }],
    ],
  },
  ethereal: {
    length: 5.95, theme: 'Ethereal · Between worlds', layers: [
      ['bell', 0, { freq: 1072, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 1187, dur: 4.76, vol: 0.016 }],
      ['sparkle', 2.08, { count: 12, base: 1793, vol: 0.011, step: 0.13 }],
      ['glide', 1.19, { from: 1072, to: 1207, dur: 3.57, type: 'triangle', vol: 0.015 }],
    ],
  },
  ascended: {
    length: 6.5, theme: 'Ascended · Beyond mortal existence', layers: [
      ['bell', 0, { freq: 1133, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 1234, dur: 5.2, vol: 0.016 }],
      ['sparkle', 2.27, { count: 13, base: 1876, vol: 0.011, step: 0.13 }],
      ['glide', 1.3, { from: 1133, to: 1254, dur: 3.9, type: 'triangle', vol: 0.015 }],
    ],
  },
  cosmic: {
    length: 7.05, theme: 'Cosmic · Infinite cosmic energy', layers: [
      ['bell', 0, { freq: 1194, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 1281, dur: 5.64, vol: 0.016 }],
      ['sparkle', 2.47, { count: 14, base: 1959, vol: 0.011, step: 0.13 }],
      ['glide', 1.41, { from: 1194, to: 1301, dur: 4.23, type: 'triangle', vol: 0.015 }],
    ],
  },
  transcendent: {
    length: 7.6, theme: 'Transcendent · Bending reality', layers: [
      ['bell', 0, { freq: 1255, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 1328, dur: 6.08, vol: 0.016 }],
      ['sparkle', 2.66, { count: 15, base: 2042, vol: 0.011, step: 0.13 }],
      ['glide', 1.52, { from: 1255, to: 1348, dur: 4.56, type: 'triangle', vol: 0.015 }],
    ],
  },
  hollowborn: {
    length: 8.15, theme: 'Hollowborn · Older than time itself', layers: [
      ['bell', 0, { freq: 1316, dur: 0.6, vol: 0.024 }],
      ['pad', 0.1, { freq: 1375, dur: 6.52, vol: 0.016 }],
      ['sparkle', 2.85, { count: 16, base: 2125, vol: 0.011, step: 0.13 }],
      ['glide', 1.63, { from: 1316, to: 1395, dur: 4.89, type: 'triangle', vol: 0.015 }],
    ],
  },

  common: {
    length: 0.8, theme: 'Cute · Friendly · Soft', layers: [
      ['bell', 0, { freq: 1046, dur: 0.42, vol: 0.028 }],
      ['sparkle', 0.16, { count: 3, base: 1568, vol: 0.012, step: 0.11 }],
      ['thump', 0.02, { freq: 220, dur: 0.16, vol: 0.012 }],
    ],
  },
  uncommon: {
    length: 1.2, theme: 'Nature · Discovery', layers: [
      ['bell', 0, { freq: 659, dur: 0.5, vol: 0.026 }],
      ['bell', 0.16, { freq: 880, dur: 0.5, vol: 0.024 }],
      ['noise', 0.02, { dur: 0.5, vol: 0.012, freq: 3200, q: 0.7 }],
      ['sparkle', 0.5, { count: 2, base: 1318, vol: 0.012, step: 0.14 }],
    ],
  },
  rare: {
    length: 1.8, theme: 'Crystal Discovery', layers: [
      ['bell', 0, { freq: 1318, dur: 0.9, vol: 0.026 }],
      ['bell', 0.28, { freq: 1760, dur: 0.8, vol: 0.02 }],
      ['sparkle', 0.5, { count: 4, base: 1760, vol: 0.01, step: 0.12 }],
      ['glide', 0.35, { from: 392, to: 988, dur: 1.2, type: 'triangle', vol: 0.016 }],
    ],
  },
  epic: {
    length: 2.5, theme: 'Power Awakening', layers: [
      ['thump', 0, { freq: 110, dur: 0.9, vol: 0.03 }],
      ['pad', 0.1, { freq: 196, dur: 2.2, vol: 0.014 }],
      ['bell', 0.5, { freq: 784, dur: 0.9, vol: 0.022 }],
      ['glide', 0.7, { from: 220, to: 784, dur: 1.5, type: 'sawtooth', vol: 0.016 }],
      ['sparkle', 1.4, { count: 4, base: 1174, vol: 0.011, step: 0.14 }],
    ],
  },
  legendary: {
    length: 4, theme: 'Hero Arrival', layers: [
      ['glide', 0, { from: 523, to: 659, dur: 0.5, type: 'sawtooth', vol: 0.02 }],
      ['bell', 0.35, { freq: 784, dur: 0.8, vol: 0.026 }],
      ['thump', 0.9, { freq: 82, dur: 1.1, vol: 0.04 }],
      ['pad', 0.9, { freq: 261, dur: 3, vol: 0.018 }],
      ['pad', 1, { freq: 329, dur: 2.9, vol: 0.014 }],
      ['pad', 1.1, { freq: 392, dur: 2.8, vol: 0.014 }],
      ['bell', 1.6, { freq: 1568, dur: 1.6, vol: 0.02 }],
      ['sparkle', 2.2, { count: 6, base: 1568, vol: 0.011, step: 0.16 }],
    ],
  },
  mythic: {
    length: 6, theme: 'World-Changing Event', layers: [
      ['thump', 0, { freq: 62, dur: 1.4, vol: 0.045 }],
      ['noise', 0.2, { dur: 2.4, vol: 0.022, freq: 220, q: 0.6 }],
      ['glide', 1.2, { from: 110, to: 220, dur: 2, type: 'sawtooth', vol: 0.018 }],
      ['pad', 2.2, { freq: 146, dur: 3.6, vol: 0.02 }],
      ['pad', 2.3, { freq: 220, dur: 3.5, vol: 0.016 }],
      ['bell', 3.2, { freq: 880, dur: 2.2, vol: 0.024 }],
      ['thump', 3.2, { freq: 74, dur: 1.2, vol: 0.035 }],
      ['sparkle', 4.2, { count: 5, base: 1174, vol: 0.012, step: 0.18 }],
    ],
  },
  ultra: {
    length: 7, theme: 'Signal Surge', layers: [
      ['glide', 0, { from: 174, to: 1388, dur: 1.8, type: 'square', vol: 0.014 }],
      ['noise', 0.3, { dur: 1.2, vol: 0.02, freq: 5200, q: 1.2 }],
      ['pad', 1.4, { freq: 349, dur: 4.6, vol: 0.017, detune: 6 }],
      ['pad', 1.5, { freq: 466, dur: 4.4, vol: 0.015, detune: 6 }],
      ['bell', 2.6, { freq: 1318, dur: 1.8, vol: 0.022 }],
      ['bell', 3.4, { freq: 1976, dur: 1.4, vol: 0.017 }],
      ['thump', 4.6, { freq: 88, dur: 1.3, vol: 0.036 }],
      ['sparkle', 5.4, { count: 6, base: 1760, vol: 0.011, step: 0.17 }],
    ],
  },
  divine: {
    length: 8, theme: 'Heavenly Arrival', layers: [
      ['pad', 0, { freq: 261, dur: 7.5, vol: 0.016, detune: 9 }],
      ['pad', 0.2, { freq: 329, dur: 7.2, vol: 0.013, detune: 9 }],
      ['pad', 0.4, { freq: 392, dur: 7, vol: 0.013, detune: 9 }],
      ['bell', 0.8, { freq: 1568, dur: 2.4, vol: 0.02 }],
      ['bell', 2.6, { freq: 2093, dur: 2.2, vol: 0.016 }],
      ['thump', 4.4, { freq: 98, dur: 1.2, vol: 0.03 }],
      ['pad', 4.4, { freq: 523, dur: 3.4, vol: 0.014 }],
      ['sparkle', 5.4, { count: 8, base: 1568, vol: 0.01, step: 0.2 }],
    ],
  },
  secret: {
    length: 10, theme: 'Impossible Luck', layers: [
      ['noise', 0, { dur: 1.6, vol: 0.014, freq: 5200, q: 3 }],
      ['glide', 0.1, { from: 262, to: 2093, dur: 4, type: 'sawtooth', vol: 0.016 }],
      ['bell', 1.2, { freq: 1244, dur: 1.4, vol: 0.02 }],
      ['thump', 4.2, { freq: 88, dur: 1.4, vol: 0.04 }],
      ['noise', 4.2, { dur: 1.2, vol: 0.024, freq: 1800, q: 1.2 }],
      ['pad', 4.4, { freq: 294, dur: 5, vol: 0.016 }],
      ['pad', 4.5, { freq: 440, dur: 4.9, vol: 0.014 }],
      ['shimmer', 5.6, { count: 8, base: 1318, vol: 0.011, step: 0.45 }],
    ],
  },
  exotic: {
    length: 6, theme: 'Wandering Star', layers: [
      ['bell', 0, { freq: 988, dur: 1.2, vol: 0.022 }],
      ['glide', 0.3, { from: 494, to: 1480, dur: 2.4, type: 'triangle', vol: 0.015 }],
      ['sparkle', 1.6, { count: 6, base: 1568, vol: 0.01, step: 0.22 }],
      ['pad', 2.4, { freq: 261, dur: 3.4, vol: 0.014 }],
      ['bell', 3.2, { freq: 1244, dur: 1.6, vol: 0.018 }],
    ],
  },
  master: {
    length: 9, theme: 'Mastery', layers: [
      ['thump', 0, { freq: 58, dur: 1.8, vol: 0.04 }],
      ['pad', 0.2, { freq: 130.8, dur: 7.6, vol: 0.018, detune: 6 }],
      ['pad', 0.4, { freq: 196, dur: 7.2, vol: 0.014 }],
      ['bell', 1, { freq: 1046, dur: 2, vol: 0.02 }],
      ['bell', 2.8, { freq: 1568, dur: 1.8, vol: 0.016 }],
      ['shimmer', 4.6, { count: 8, base: 1318, vol: 0.011, step: 0.35 }],
      ['thump', 6, { freq: 73, dur: 1.4, vol: 0.03 }],
    ],
  },
  ancient: {
    length: 11, theme: 'Ancient Echo', layers: [
      ['noise', 0, { dur: 5, vol: 0.008, freq: 900, q: 0.6 }],
      ['pad', 0, { freq: 49, dur: 10.5, vol: 0.02, detune: 4 }],
      ['bell', 1.4, { freq: 587, dur: 2.6, vol: 0.016 }],
      ['bell', 3.6, { freq: 880, dur: 2.4, vol: 0.014 }],
      ['pad', 5, { freq: 98, dur: 6, vol: 0.016 }],
      ['thump', 8.2, { freq: 44, dur: 2, vol: 0.03 }],
      ['shimmer', 8.6, { count: 6, base: 784, vol: 0.009, step: 0.5 }],
    ],
  },
  celestial: {
    length: 12, theme: 'Cosmic Wonder', layers: [
      ['pad', 0, { freq: 65, dur: 11.5, vol: 0.02, detune: 5 }],
      ['noise', 0, { dur: 10, vol: 0.006, freq: 6000, q: 0.5 }],
      ['bell', 0.6, { freq: 1046, dur: 2.4, vol: 0.018 }],
      ['bell', 2.4, { freq: 1318, dur: 2.2, vol: 0.016 }],
      ['bell', 4.2, { freq: 1568, dur: 2.4, vol: 0.018 }],
      ['pad', 3, { freq: 196, dur: 8, vol: 0.014 }],
      ['pad', 3.2, { freq: 261, dur: 7.6, vol: 0.012 }],
      ['thump', 7.4, { freq: 72, dur: 1.6, vol: 0.035 }],
      ['sparkle', 8, { count: 10, base: 1318, vol: 0.01, step: 0.28 }],
    ],
  },
  eternal: {
    length: 14, theme: 'Eternity', layers: [
      ['pad', 0, { freq: 65, dur: 13, vol: 0.018, detune: 7 }],
      ['pad', 0.4, { freq: 98, dur: 12.6, vol: 0.014 }],
      ['pad', 0.8, { freq: 130.8, dur: 12, vol: 0.012 }],
      ['bell', 2, { freq: 1318, dur: 3, vol: 0.018 }],
      ['bell', 4.6, { freq: 1760, dur: 2.6, vol: 0.015 }],
      ['glide', 6, { from: 174, to: 523, dur: 6, type: 'triangle', vol: 0.012 }],
      ['thump', 9, { freq: 55, dur: 2.2, vol: 0.032 }],
      ['shimmer', 10, { count: 12, base: 1568, vol: 0.01, step: 0.3 }],
      ['sparkle', 11.5, { count: 6, base: 2093, vol: 0.009, step: 0.18 }],
    ],
  },
  creator: {
    length: 15, theme: 'Universe Creation', layers: [
      ['thump', 0, { freq: 55, dur: 1.6, vol: 0.04 }],
      ['thump', 0.9, { freq: 49, dur: 1.6, vol: 0.036 }],
      ['thump', 1.8, { freq: 55, dur: 1.8, vol: 0.04 }],
      ['pad', 0, { freq: 65, dur: 14, vol: 0.018, detune: 4 }],
      ['glide', 2.4, { from: 82, to: 523, dur: 6, type: 'sawtooth', vol: 0.014 }],
      ['bell', 3.4, { freq: 784, dur: 3, vol: 0.016 }],
      ['pad', 5.2, { freq: 130, dur: 9, vol: 0.016 }],
      ['pad', 5.4, { freq: 196, dur: 8.6, vol: 0.014 }],
      ['pad', 5.6, { freq: 261, dur: 8.2, vol: 0.014 }],
      ['thump', 6.4, { freq: 65, dur: 2, vol: 0.045 }],
      ['noise', 6.4, { dur: 1.6, vol: 0.026, freq: 900, q: 0.8 }],
      ['sparkle', 8.6, { count: 12, base: 1046, vol: 0.01, step: 0.34 }],
      ['pad', 10, { freq: 523, dur: 4.6, vol: 0.014 }],
      ['bell', 12, { freq: 1568, dur: 2.8, vol: 0.018 }],
    ],
  },
  god: {
    length: 18, theme: 'Godlight Ascension', layers: [
      ['thump', 0, { freq: 42, dur: 2.4, vol: 0.05 }],
      ['pad', 0, { freq: 55, dur: 17, vol: 0.02, detune: 3 }],
      ['pad', 0.6, { freq: 82.4, dur: 16, vol: 0.016 }],
      ['pad', 1.2, { freq: 110, dur: 15, vol: 0.014, detune: 5 }],
      ['glide', 2, { from: 55, to: 880, dur: 8, type: 'sawtooth', vol: 0.016 }],
      ['bell', 4, { freq: 1760, dur: 3.6, vol: 0.02 }],
      ['bell', 7.2, { freq: 2093, dur: 3.2, vol: 0.016 }],
      ['thump', 8.4, { freq: 49, dur: 2.4, vol: 0.045 }],
      ['noise', 8.4, { dur: 2.4, vol: 0.022, freq: 700, q: 0.7 }],
      ['shimmer', 10, { count: 16, base: 2093, vol: 0.01, step: 0.32 }],
      ['pad', 12, { freq: 659, dur: 6, vol: 0.014 }],
      ['sparkle', 14, { count: 10, base: 1568, vol: 0.009, step: 0.22 }],
    ],
  },
};

/* Furniture cues, from the home UI wireframes (§17 recipes, §18 timings).
   Every layer is a synthesized primitive and every volume is an absolute gain
   at master 1.0, so re-mixing never means re-synthesizing. */
const FURNITURE_CUES = {
  locked: {
    length: 0.6, caption: 'locked furniture hums',
    layers: [['pad', 0, { freq: 130, dur: 0.6, vol: 0.012 }], ['noise', 0, { dur: 0.3, vol: 0.006, freq: 700, q: 0.8 }]],
  },
  hover: {
    length: 0.3, caption: 'locked furniture chimes',
    layers: [['bell', 0, { freq: 1046, dur: 0.2, vol: 0.01 }]],
  },
  'unlock-common': {
    length: 0.6, caption: 'common furniture discovered', cinematic: true,
    layers: [['bell', 0, { freq: 1046, dur: 0.3, vol: 0.02 }], ['sparkle', 0, { count: 3, base: 1568, vol: 0.01, step: 0.06 }]],
  },
  'unlock-uncommon': {
    length: 0.7, caption: 'uncommon furniture discovered', cinematic: true,
    layers: [['bell', 0, { freq: 880, dur: 0.34, vol: 0.02 }], ['bell', 0.1, { freq: 1174, dur: 0.34, vol: 0.018 }]],
  },
  'unlock-rare': {
    length: 0.8, caption: 'rare furniture discovered', cinematic: true,
    layers: [['noise', 0, { dur: 0.35, vol: 0.014, freq: 1800, q: 1.2 }], ['glide', 0, { from: 440, to: 1320, dur: 0.3, type: 'triangle', vol: 0.018 }], ['bell', 0.26, { freq: 1568, dur: 0.4, vol: 0.016 }]],
  },
  'unlock-epic': {
    length: 0.8, caption: 'epic furniture discovered', cinematic: true,
    layers: [['bell', 0, { freq: 1318, dur: 0.5, vol: 0.018 }], ['bell', 0.05, { freq: 1568, dur: 0.5, vol: 0.016 }], ['bell', 0.1, { freq: 1976, dur: 0.5, vol: 0.014 }]],
  },
  'unlock-legendary': {
    length: 1, caption: 'legendary furniture discovered', cinematic: true,
    layers: [
      ['glide', 0, { from: 523, to: 1046, dur: 0.5, type: 'triangle', vol: 0.018 }],
      ['pad', 0.2, { freq: 784, dur: 0.6, vol: 0.012 }],
      ['pad', 0.2, { freq: 988, dur: 0.6, vol: 0.011 }],
      ['pad', 0.2, { freq: 1174, dur: 0.6, vol: 0.011 }],
      ['thump', 0.7, { freq: 90, dur: 0.3, vol: 0.024 }],
    ],
  },
  'unlock-mythic': {
    length: 1.2, caption: 'mythic furniture discovered', cinematic: true,
    layers: [['sparkle', 0, { count: 6, base: 1568, vol: 0.011, step: 0.07 }], ['bell', 0.5, { freq: 2637, dur: 0.5, vol: 0.011 }], ['thump', 0.9, { freq: 70, dur: 0.4, vol: 0.018 }]],
  },
  'unlock-secret': {
    length: 1.6, caption: 'secret relic discovered', cinematic: true,
    layers: [
      ['noise', 0, { dur: 0.8, vol: 0.014, freq: 900, q: 0.8 }],
      ['glide', 0.2, { from: 80, to: 520, dur: 0.7, type: 'sine', vol: 0.02 }],
      ['thump', 0.9, { freq: 60, dur: 0.8, vol: 0.028 }],
      ['bell', 1.2, { freq: 1568, dur: 0.6, vol: 0.012 }],
    ],
  },
  'upgrade-ready': {
    length: 0.2, caption: 'upgrade ready',
    layers: [['bell', 0, { freq: 1568, dur: 0.2, vol: 0.012 }]],
  },
  craft: {
    length: 1.2, caption: 'upgrading furniture', cinematic: true,
    layers: [
      ['tone', 0, { freq: 1200, dur: 0.04, type: 'square', vol: 0.008 }],
      ['tone', 0.12, { freq: 1200, dur: 0.04, type: 'square', vol: 0.008 }],
      ['tone', 0.24, { freq: 1200, dur: 0.04, type: 'square', vol: 0.008 }],
      ['tone', 0.36, { freq: 1200, dur: 0.04, type: 'square', vol: 0.008 }],
      ['bell', 0.5, { freq: 1046, dur: 0.5, vol: 0.016 }],
    ],
  },
  'max-level': {
    length: 0.8, caption: 'max level furniture', cinematic: true,
    layers: [
      ['tone', 0, { freq: 523, dur: 0.16, type: 'triangle', vol: 0.02 }],
      ['tone', 0.09, { freq: 659, dur: 0.16, type: 'triangle', vol: 0.02 }],
      ['tone', 0.18, { freq: 784, dur: 0.16, type: 'triangle', vol: 0.02 }],
      ['tone', 0.27, { freq: 1046, dur: 0.16, type: 'triangle', vol: 0.02 }],
      ['bell', 0.36, { freq: 1568, dur: 0.4, vol: 0.016 }],
    ],
  },
  fusion: {
    length: 1.3, caption: 'furniture fused', cinematic: true,
    layers: [
      ['glide', 0, { from: 392, to: 784, dur: 0.3, type: 'triangle', vol: 0.016 }],
      ['noise', 0.1, { dur: 0.4, vol: 0.012, freq: 2200, q: 1 }],
      ['thump', 0.35, { freq: 70, dur: 0.6, vol: 0.024 }],
      ['bell', 0.5, { freq: 1568, dur: 0.5, vol: 0.014 }],
    ],
  },
  collection: {
    length: 1, caption: 'collection complete', cinematic: true,
    layers: [
      ['tone', 0, { freq: 659, dur: 0.14, type: 'triangle', vol: 0.016 }],
      ['tone', 0.08, { freq: 784, dur: 0.14, type: 'triangle', vol: 0.016 }],
      ['tone', 0.16, { freq: 988, dur: 0.14, type: 'triangle', vol: 0.016 }],
      ['tone', 0.24, { freq: 1174, dur: 0.14, type: 'triangle', vol: 0.016 }],
      ['tone', 0.32, { freq: 1568, dur: 0.18, type: 'triangle', vol: 0.016 }],
      ['sparkle', 0.44, { count: 3, base: 1568, vol: 0.008, step: 0.06 }],
    ],
  },
  'secret-upgrade': {
    length: 2.4, caption: 'secret relic transformed', cinematic: true,
    layers: [
      ['thump', 0, { freq: 55, dur: 1.4, vol: 0.026 }],
      ['noise', 0, { dur: 0.9, vol: 0.01, freq: 700, q: 0.8 }],
      ['glide', 0.2, { from: 65, to: 523, dur: 1.2, type: 'sine', vol: 0.016 }],
      ['pad', 1.8, { freq: 523, dur: 0.6, vol: 0.01 }],
      ['pad', 1.8, { freq: 659, dur: 0.6, vol: 0.01 }],
      ['pad', 1.8, { freq: 784, dur: 0.6, vol: 0.01 }],
    ],
  },
  favorite: {
    length: 0.24, caption: 'furniture favorited',
    layers: [['tone', 0, { freq: 1568, dur: 0.12, type: 'sine', vol: 0.014 }], ['sparkle', 0.04, { count: 2, base: 2093, vol: 0.008, step: 0.05 }]],
  },
  placed: {
    length: 0.28, caption: 'furniture placed',
    layers: [['tone', 0, { freq: 320, dur: 0.12, type: 'sine', vol: 0.02 }], ['noise', 0, { dur: 0.1, vol: 0.006, freq: 400, q: 0.9 }]],
  },
  stow: {
    length: 0.24, caption: 'furniture tucked away',
    layers: [['glide', 0, { from: 320, to: 180, dur: 0.18, type: 'sine', vol: 0.012 }]],
  },
  material: {
    length: 0.1, caption: 'materials zipped',
    layers: [['tone', 0, { freq: 1200, dur: 0.04, type: 'square', vol: 0.008 }]],
  },
};

/* §19.3 throttles: same cue 400 ms, upgrade-ready once per 8 s. */
const FURNITURE_CUE_GAP = 400;
const FURNITURE_UPGRADE_GAP = 8000;

const Sfx = {
  ctx: null,
  enabled() {
    return typeof state === 'undefined' || !state.theme || state.theme.sound !== false;
  },
  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    } catch { /* no audio */ }
  },
  tone(freq = 440, dur = 0.12, type = 'sine', vol = 0.05, delay = 0, glide = 0) {
    if (!this.enabled() || !this.ctx) return;
    try {
      const t0 = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (glide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + glide), t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(this.ctx.destination);
      if (this._capture) this._capture.push({ osc, gain });
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
      this._lastAt = Date.now();
    } catch { /* ignore */ }
  },
  cry(sprite, opts = {}) {
    if (!sprite || sprite.stage === 'egg' || !this.enabled()) return;
    /* The Studio's Puffle voices switch silences the creature cries only;
       coins, menus, games and fanfares keep playing. */
    if (typeof state !== 'undefined' && state && state.theme && state.theme.puffleCries === false) return;
    const now = Date.now();
    if (!opts.force && now - (this._lastCry || 0) < 140) return;
    this.init();
    if (!this.ctx) return;
    const family = cryFamily(sprite);
    const voice = CRY_LIBRARY[family] || CRY_LIBRARY.babble;
    const seed = crySeed(sprite);
    const base = (140 + (seed % 180)) * voice.base;
    const volume = (opts.soft ? 0.62 : 1) * (Number.isFinite(opts.volume) ? opts.volume : 1);
    const start = Number.isFinite(opts.delay) ? opts.delay : 0;
    voice.notes.forEach(([at, dur, mult, vol, end]) => {
      const freq = base * mult;
      this.tone(freq, dur, voice.type, vol * volume, start + at, freq * (end - 1));
    });
    this._lastCry = now;
    if (typeof Captions !== 'undefined') Captions.sound(`${cryName(sprite)} ${CRY_LABELS[family] || 'babbles'}`);
  },
  spriteCry(sprite, opts = {}) { this.cry(sprite, opts); },
  spriteBabble(sprite, opts = {}) { this.cry(sprite, { ...opts, soft: true }); },
  click() { this.tone(520, 0.06, 'triangle', 0.035); },
  pop() { this.tone(660, 0.09, 'sine', 0.05, 0, 220); },
  coin() { this.tone(880, 0.07, 'triangle', 0.04); this.tone(1320, 0.1, 'triangle', 0.03, 0.06); if (typeof Captions !== 'undefined') Captions.sound('coins chime'); },
  level() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.045, i * 0.09));
    if (typeof Captions !== 'undefined') Captions.sound('level-up fanfare');
  },
  purr() {
    this.tone(340, 0.14, 'sine', 0.035, 0, 90);
    this.tone(300, 0.2, 'sine', 0.03, 0.1, 60);
    if (typeof Captions !== 'undefined') Captions.sound('contented purr');
  },
  eat() {
    [420, 360, 400].forEach((f, i) => this.tone(f, 0.08, 'square', 0.02, i * 0.11));
    this.spriteMotion('eat');
    if (typeof Captions !== 'undefined') Captions.sound('happy munching');
  },
  sip() {
    [300, 260, 320].forEach((f, i) => this.tone(f, 0.1, 'sine', 0.02, i * 0.12, 60));
    this.spriteMotion('drink');
    if (typeof Captions !== 'undefined') Captions.sound('little sips');
  },
  /* Drives the CSS eat/drink animations on the selected sprite. */
  spriteMotion(kind) {
    if (typeof document === 'undefined' || !document.body) return;
    const attr = kind === 'drink' ? 'spriteDrink' : 'spriteEat';
    document.body.dataset[attr] = String(Date.now());
    clearTimeout(this['_' + attr]);
    this['_' + attr] = setTimeout(() => { delete document.body.dataset[attr]; }, 1500);
  },
  bath() { [720, 980, 840].forEach((f, i) => this.tone(f, 0.1, 'sine', 0.025, i * 0.07)); if (typeof Captions !== 'undefined') Captions.sound('bubbles and splashing'); },
  sleep() { this.tone(330, 0.4, 'sine', 0.025, 0, -120); if (typeof Captions !== 'undefined') Captions.sound('soft sleepy hum'); },
  /* Every hatch production has its own synthesized cue, so an egg's first
     sound tells you which animation is about to play. */
  hatch(style = 'beam') {
    if (!this.enabled()) return;
    this.init();
    if (!this.ctx) return;
    const cues = {
      bloom: () => {
        [330, 415, 523, 659].forEach((f, i) => this.tone(f, 0.3, 'sine', 0.032, i * 0.08));
        this.tone(880, 0.42, 'sine', 0.02, 0.26, 260);
      },
      crackle: () => {
        [1200, 700, 1500, 900, 1800].forEach((f, i) => this.tone(f, 0.035, 'square', 0.018, i * 0.05));
        [392, 523, 784].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.03, 0.28 + i * 0.07));
      },
      beam: () => {
        this.tone(240, 0.5, 'sine', 0.03, 0, 900);
        [784, 1046, 1318].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.035, 0.3 + i * 0.09));
      },
      quake: () => {
        this.tone(90, 0.28, 'sawtooth', 0.05, 0, -30);
        this.tone(70, 0.34, 'sine', 0.05, 0.12, -20);
        [392, 523, 659].forEach((f, i) => this.tone(f, 0.18, 'square', 0.024, 0.34 + i * 0.08));
      },
      swirl: () => {
        [523, 659, 784, 659, 523, 784, 1046].forEach((f, i) => this.tone(f, 0.11, 'sine', 0.03, i * 0.085));
      },
      pop: () => {
        this.tone(240, 0.1, 'square', 0.045, 0, 640);
        [1046, 1318, 1568, 2093].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.022, 0.12 + i * 0.05));
      },
      shimmer: () => {
        [1046, 1318, 1568, 2093, 2637].forEach((f, i) => this.tone(f, 0.14, 'sine', 0.025, i * 0.06));
        this.tone(523, 0.5, 'sine', 0.018, 0.1, 200);
      },
      glitch: () => {
        [180, 260, 140, 320].forEach((f, i) => this.tone(f, 0.09, 'sawtooth', 0.03, i * 0.09, i % 2 ? 120 : -60));
        [1046, 784, 1318].forEach((f, i) => this.tone(f, 0.1, 'square', 0.02, 0.42 + i * 0.07));
      },
    };
    (cues[style] || cues.beam)();
    if (typeof Captions !== 'undefined') {
      const labels = {
        bloom: 'petals burst and a soft hatch chord',
        crackle: 'shell cracks like thunder',
        beam: 'star beam hatch sweep',
        quake: 'tiny quake and a hatch chord',
        swirl: 'swirling hatch chime',
        pop: 'confetti pop hatch',
        shimmer: 'prism shimmer hatch',
        glitch: 'glitching void hatch',
      };
      Captions.sound(labels[style] || 'egg cracking and hatching fanfare');
    }
  },
  /* A shell that already sparkles gets its own sound: a high, quick arpeggio
     with a shimmer tail, deliberately brighter than the normal hatch fanfare
     so a shiny egg is recognizable before the hatch screen even opens. */
  shinyEgg() {
    if (!this.enabled()) return;
    this.init();
    if (!this.ctx) return;
    [784, 1046, 1318, 1568, 2093].forEach((f, i) => this.tone(f, 0.17, 'triangle', 0.034, i * 0.075));
    this.tone(2637, 0.3, 'sine', 0.022, 0.3, 620);
    this.tone(392, 0.32, 'sine', 0.016, 0.04, 140);
    if (typeof Captions !== 'undefined') Captions.sound('shiny egg discovery shimmer');
  },
  error() { this.tone(190, 0.15, 'sawtooth', 0.025); if (typeof Captions !== 'undefined') Captions.sound('gentle error buzz'); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.24, 'sine', 0.045, i * 0.11)); if (typeof Captions !== 'undefined') Captions.sound('victory fanfare'); },
  tick() { this.tone(1200, 0.03, 'square', 0.015); },
  /* Evolution cue: a soft rising gather, a shimmer that tightens and climbs,
     a rising swell, then an impact chord exactly on the morph beat (45% of the
     sequence) and sparkles resolving into the result panel. All synthesized, so
     it stays tiny and works offline. */
  evolution(durationMs = 2400) {
    if (!this.enabled()) return;
    this.init();
    if (!this.ctx) return;
    /* A new evolution replaces any cue still scheduled, and the nodes are kept
       so skipping the animation can cut the rest instead of letting the
       impact and sparkles land over the result screen. */
    this.stopEvolution();
    const nodes = [];
    this._capture = nodes;
    const total = Math.max(0.3, durationMs / 1000);
    const morph = total * 0.45;
    /* Gather: three soft notes opening up. */
    [262, 330, 392].forEach((freq, i) => this.tone(freq, 0.34, 'sine', 0.02, i * Math.min(0.16, morph * 0.18), 14));
    /* Charge: ticks that quicken and climb toward the beat. */
    let at = Math.min(0.1, morph * 0.2);
    let gap = 0.15;
    for (let i = 0; i < 22 && at < morph - 0.06; i += 1) {
      const progress = Math.min(1, at / Math.max(0.01, morph));
      this.tone(760 + progress * 940, 0.05, 'triangle', 0.011 + progress * 0.01, at, 130);
      at += gap;
      gap = Math.max(0.05, gap * 0.87);
    }
    /* Swell under the last third, so the beat has something to land on. */
    this.tone(138, morph * 0.82, 'sine', 0.045, 0.02, 190);
    /* Impact: sub drop plus a bright chord on the morph. */
    this.tone(320, Math.min(0.6, total * 0.3), 'sawtooth', 0.028, morph, -250);
    [523, 659, 784, 1046].forEach((freq, i) => this.tone(freq, 0.32, 'triangle', 0.03, morph + i * 0.014));
    /* Resolution: sparkles climbing into the result panel. */
    const tail = Math.max(0.24, total - morph);
    [0.16, 0.32, 0.48, 0.64].forEach((portion, i) => {
      this.tone(1046 + i * 150, 0.22, 'sine', 0.018, morph + tail * portion, 45);
    });
    this._capture = null;
    this._evolutionNodes = nodes;
    if (typeof Captions !== 'undefined') Captions.sound('evolution builds to a bright chord');
  },
  /* Fade out and stop whatever is left of the evolution cue. Safe to call when
     nothing is playing, and safe to call twice. */
  stopEvolution() {
    this._capture = null;
    const nodes = this._evolutionNodes || [];
    this._evolutionNodes = null;
    if (!nodes.length || !this.ctx) return;
    const now = this.ctx.currentTime;
    nodes.forEach(({ osc, gain }) => {
      try {
        if (gain && gain.gain) {
          const level = Math.max(0.0001, gain.gain.value || 0.0001);
          gain.gain.cancelScheduledValues(now);
          gain.gain.setValueAtTime(level, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
        }
        if (osc) osc.stop(now + 0.05);
      } catch { /* the node already finished */ }
    });
  },
  /* Soft bubble pop — the blip any button makes when nothing louder fired. */
  tap() {
    this.tone(360, 0.05, 'sine', 0.03, 0, 240);
    this.tone(560, 0.045, 'triangle', 0.016, 0.02, 90);
  },
  /* Bright bell for finishing a game or claiming a result. */
  chime() {
    [1046, 1318, 1568].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.03, i * 0.055));
    this.tone(2093, 0.24, 'sine', 0.012, 0.12);
    if (typeof Captions !== 'undefined') Captions.sound('completion chime');
  },
  summonOpen(count = 10) {
    if (!this.enabled()) return;
    this.init();
    if (!this.ctx) return;
    const steps = count >= 100 ? 8 : count >= 50 ? 6 : count >= 25 ? 4 : 3;
    for (let i = 0; i < steps; i += 1) this.tone(98 + i * 26, 0.3, 'sine', 0.016 + i * 0.002, i * 0.15, 34);
    [523, 659, 784].forEach((freq, i) => this.tone(freq, 0.18, 'triangle', 0.02, 0.1 + i * 0.09));
    if (typeof Captions !== 'undefined') Captions.sound('summoning gate opens');
  },
  /* ---------- rarity cue voices ----------
     Each generator is one audible layer of a cue sheet. They keep their nodes in
     this._capture, so a skipped reveal can cut the tail instead of letting a
     Creator chord play over the next screen. */
  noiseBuffer() {
    if (this._noiseBuf) return this._noiseBuf;
    const ctx = this.ctx;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.5), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    this._noiseBuf = buffer;
    return buffer;
  },
  noise(at = 0, dur = 0.4, vol = 0.02, freq = 1400, q = 1) {
    if (!this.enabled() || !this.ctx) return;
    try {
      const ctx = this.ctx;
      const t0 = ctx.currentTime + at;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer();
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freq, t0);
      filter.Q.setValueAtTime(q, t0);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.09, dur * 0.3));
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filter).connect(gain).connect(ctx.destination);
      if (this._capture) this._capture.push({ osc: src, gain });
      src.start(t0);
      src.stop(t0 + dur + 0.02);
      this._lastAt = Date.now();
    } catch { /* ignore */ }
  },
  bell(freq = 880, dur = 0.5, vol = 0.03, at = 0) {
    this.tone(freq, dur, 'sine', vol, at);
    this.tone(freq * 2.01, dur * 0.6, 'sine', vol * 0.42, at + 0.004);
    this.tone(freq * 2.99, dur * 0.34, 'sine', vol * 0.18, at + 0.008);
  },
  pad(freq = 262, dur = 2, vol = 0.016, at = 0, detune = 7) {
    [-detune, 0, detune].forEach((cents) => {
      if (!this.enabled() || !this.ctx) return;
      try {
        const ctx = this.ctx;
        const t0 = ctx.currentTime + at;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        osc.detune.setValueAtTime(cents, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.7, dur * 0.35));
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(gain).connect(ctx.destination);
        if (this._capture) this._capture.push({ osc, gain });
        osc.start(t0);
        osc.stop(t0 + dur + 0.05);
        this._lastAt = Date.now();
      } catch { /* ignore */ }
    });
  },
  sparkle(at = 0, count = 3, base = 1568, vol = 0.012, step = 0.09) {
    for (let i = 0; i < count; i += 1) {
      this.tone(base * Math.pow(1.122, i), 0.1, 'sine', vol, at + i * step, 30);
    }
  },
  thump(freq = 90, dur = 0.7, vol = 0.035, at = 0) {
    this.tone(freq, dur, 'sine', vol, at, -freq * 0.6);
    this.noise(at, Math.min(0.5, dur), vol * 0.7, 180, 0.8);
  },
  glide(from = 220, to = 880, dur = 1, type = 'sawtooth', vol = 0.02, at = 0) {
    if (!this.enabled() || !this.ctx) return;
    try {
      const ctx = this.ctx;
      const t0 = ctx.currentTime + at;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(from, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.2, dur * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(ctx.destination);
      if (this._capture) this._capture.push({ osc, gain });
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
      this._lastAt = Date.now();
    } catch { /* ignore */ }
  },
  cueLayer(type, at, opts = {}) {
    switch (type) {
      case 'bell': this.bell(opts.freq || 880, opts.dur || 0.5, opts.vol || 0.03, at); break;
      case 'pad': this.pad(opts.freq || 262, opts.dur || 2, opts.vol || 0.016, at, opts.detune || 7); break;
      case 'sparkle': this.sparkle(at, opts.count || 3, opts.base || 1568, opts.vol || 0.012, opts.step || 0.09); break;
      case 'noise': this.noise(at, opts.dur || 0.4, opts.vol || 0.02, opts.freq || 1400, opts.q || 1); break;
      case 'thump': this.thump(opts.freq || 90, opts.dur || 0.7, opts.vol || 0.035, at); break;
      case 'glide': this.glide(opts.from || 220, opts.to || 880, opts.dur || 1, opts.type || 'sawtooth', opts.vol || 0.02, at); break;
      case 'tone': this.tone(opts.freq || 1200, opts.dur || 0.04, opts.type || 'square', opts.vol || 0.008, at, opts.glide || 0); break;
      case 'shimmer': {
        for (let i = 0; i < (opts.count || 5); i += 1) {
          this.tone((opts.base || 1568) * (1 + i * 0.19), 0.18, 'triangle', opts.vol || 0.009, at + i * (opts.step || 0.22), 24);
        }
        break;
      }
      default: break;
    }
  },
  /* The full rarity arrangement. A new cue replaces whatever is still ringing,
     so a results screen never carries two tiers at once. */
  /* Every cue gets a generation. A results screen that closes late, or a
     second summon that starts while the first is still ringing, can only
     release its own generation, never the cue that replaced it. */
  /* The Studio slider is a 0-100 preference; every layer scales by it. */
  summonVolume() {
    const raw = typeof state !== 'undefined' && state.theme ? state.theme.summonVolume : 100;
    return Math.max(0, Math.min(1, (Number.isFinite(raw) ? raw : 100) / 100));
  },
  _startCue(key) {
    this._summonCueGen = (this._summonCueGen || 0) + 1;
    this._summonCueKey = key;
    return this._summonCueGen;
  },
  summonCue(rarityKey = 'common') {
    if (!this.enabled()) return 0;
    this.init();
    if (!this.ctx) return 0;
    this._releaseSummonCue(this._summonCueNodes, 0.12);
    this._summonCueNodes = null;
    const key = SUMMON_CUE_SPECS[rarityKey] ? rarityKey : 'common';
    const spec = SUMMON_CUE_SPECS[key];
    const master = this.summonVolume();
    const nodes = [];
    this._capture = nodes;
    spec.layers.forEach(([type, at, opts]) => {
      const layer = opts || {};
      const vol = (Number.isFinite(layer.vol) ? layer.vol : 0.03) * master;
      this.cueLayer(type, at, Object.assign({}, layer, { vol }));
    });
    this._capture = null;
    this._summonCueNodes = nodes;
    this._startCue(key);
    if (typeof Captions !== 'undefined') Captions.sound(`${spec.theme} ${String(key).replace(/_/g, ' ')} summon cue`);
    return this._summonCueGen;
  },
  /* Opening hit: only the tier's earliest layer, trimmed under a second, so a
     cue-lab row tap auditions the first strike without the whole arrangement. */
  summonCueOpening(rarityKey = 'common') {
    if (!this.enabled()) return 0;
    this.init();
    if (!this.ctx) return 0;
    this._releaseSummonCue(this._summonCueNodes, 0.1);
    this._summonCueNodes = null;
    const key = SUMMON_CUE_SPECS[rarityKey] ? rarityKey : 'common';
    const spec = SUMMON_CUE_SPECS[key];
    const first = spec.layers.reduce((best, layer) => (!best || layer[1] < best[1] ? layer : best), null);
    if (!first) return 0;
    const nodes = [];
    this._capture = nodes;
    const type = first[0];
    const opts = first[2] || {};
    const hit = Object.assign({}, opts, { vol: (Number.isFinite(opts.vol) ? opts.vol : 0.03) * this.summonVolume() });
    if (Number.isFinite(hit.dur)) hit.dur = Math.min(hit.dur, 0.9);
    if (Number.isFinite(hit.step)) hit.step = Math.min(hit.step, 0.09);
    this.cueLayer(type, 0, hit);
    this._capture = null;
    this._summonCueNodes = nodes;
    this._startCue(key);
    if (typeof Captions !== 'undefined') Captions.sound(`${spec.theme} opening hit`);
    return this._summonCueGen;
  },
  summonCueOpeningLength(rarityKey = 'common') {
    const spec = SUMMON_CUE_SPECS[rarityKey] || SUMMON_CUE_SPECS.common;
    const first = spec.layers.reduce((best, layer) => (!best || layer[1] < best[1] ? layer : best), null);
    const opts = (first && first[2]) || {};
    const raw = Number.isFinite(opts.dur) ? opts.dur : 0.5;
    return Math.round(Math.min(0.9, Math.max(0.3, raw)) * 10) / 10;
  },
  summonCuePlaying(rarityKey = null) {
    if (!this._summonCueNodes || !this._summonCueNodes.length) return false;
    return rarityKey ? this._summonCueKey === rarityKey : true;
  },
  /* A soft release instead of a cut: each voice fades over `fade` seconds and
     disconnects after its tail, so stopping and restarting never clicks. */
  _releaseSummonCue(nodes, fade = 0.14) {
    if (!nodes || !nodes.length || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const span = Math.max(0.02, Number(fade) || 0.14);
    nodes.forEach(({ osc, gain }) => {
      try {
        if (gain && gain.gain) {
          gain.gain.cancelScheduledValues(now);
          gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value || 0.0001), now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + span);
        }
        /* Setting stop before a layer's scheduled start simply cancels it, so
           the long tails of the higher tiers stop with the rest. */
        if (osc && osc.stop) osc.stop(now + span + 0.03);
      } catch { /* the node already finished */ }
    });
    setTimeout(() => {
      nodes.forEach(({ osc }) => { try { if (osc && osc.disconnect) osc.disconnect(); } catch { /* already gone */ } });
    }, Math.ceil(span * 1000) + 90);
  },
  summonCueLength(rarityKey = 'common') {
    const spec = SUMMON_CUE_SPECS[rarityKey] || SUMMON_CUE_SPECS.common;
    return spec.length;
  },
  /* Pass the generation returned by summonCue to release only that cue. With
     no argument every current cue is released, which is what dismissing the
     results screen wants. */
  stopSummonCue(gen) {
    this._capture = null;
    if (gen !== undefined && gen !== null && this._summonCueGen && gen !== this._summonCueGen) return;
    const nodes = this._summonCueNodes || [];
    this._summonCueNodes = null;
    this._summonCueKey = null;
    this._releaseSummonCue(nodes, 0.18);
  },
  /* One short, distinct voice per duel status, so a burn, a freeze and a
     cleanse are told apart by ear as well as by the battle log. */
  duelStatus(kind = 'burn', delay = 0) {
    if (!this.enabled()) return;
    this.init();
    if (!this.ctx) return;
    /* Studio can mute duel feedback while the rest of the game keeps its sound. */
    if (typeof state !== 'undefined' && state.theme && state.theme.duelSounds === false) return;
    switch (kind) {
      case 'burn':
        this.noise(delay, 0.24, 0.018, 1250, 0.6);
        this.tone(260, 0.2, 'sawtooth', 0.02, delay, -150);
        break;
      case 'poison':
        this.tone(300, 0.09, 'square', 0.016, delay, -60);
        this.tone(236, 0.11, 'square', 0.015, delay + 0.1, -50);
        break;
      case 'freeze':
        this.bell(2093, 0.26, 0.02, delay);
        this.noise(delay, 0.16, 0.008, 5200, 2.4);
        break;
      case 'shield':
        this.tone(1760, 0.12, 'triangle', 0.022, delay);
        this.tone(2637, 0.16, 'triangle', 0.012, delay + 0.03);
        break;
      case 'regen':
        [523, 659, 784].forEach((freq, i) => this.tone(freq, 0.14, 'sine', 0.018, delay + i * 0.06));
        break;
      case 'reflect':
        this.tone(1568, 0.1, 'triangle', 0.016, delay);
        this.tone(1046, 0.16, 'triangle', 0.012, delay + 0.05, -300);
        break;
      case 'resist':
        this.tone(1318, 0.14, 'sine', 0.018, delay);
        this.tone(1760, 0.22, 'sine', 0.01, delay + 0.05);
        break;
      case 'cleanse':
        this.glide(659, 2093, 0.32, 'triangle', 0.016, delay);
        [1568, 2093].forEach((freq, i) => this.tone(freq, 0.16, 'sine', 0.01, delay + 0.12 + i * 0.07));
        break;
      default: break;
    }
    if (typeof Captions !== 'undefined') {
      const captions = {
        burn: 'burn crackles', poison: 'poison hisses', freeze: 'freeze locks in',
        shield: 'shield raised', regen: 'regen pulses', reflect: 'reflect glints',
        resist: 'statuses resisted', cleanse: 'cleanse sweeps the statuses away',
      };
      Captions.sound(captions[kind] || 'duel status');
    }
  },
  summonPity() {
    if (!this.enabled()) return;
    this.init();
    if (!this.ctx) return;
    this.tone(92, 0.42, 'sawtooth', 0.018, 0, 40);
    [523, 659, 784, 1046].forEach((freq, i) => this.tone(freq, 0.16, 'square', 0.018, 0.12 + i * 0.08));
    if (typeof Captions !== 'undefined') Captions.sound('pity meter breaks into a jackpot');
  },
  summonResults() {
    if (!this.enabled()) return;
    this.init();
    if (!this.ctx) return;
    [523, 659, 784, 1046, 1318].forEach((freq, i) => this.tone(freq, 0.22, 'triangle', 0.03, i * 0.08));
    this.tone(1568, 0.36, 'sine', 0.018, 0.36);
    if (typeof Captions !== 'undefined') Captions.sound('summon results settle into a bright chord');
  },
  /* ---------- furniture (wireframe §17–19) ----------
     One entry point for every furniture sound. Throttles match the spec: the
     same cue cannot retrigger inside 400 ms, "upgrade ready" pings at most
     once per 8 s, a new cinematic releases the previous tail over 120 ms, and
     nothing plays while the tab is hidden. Every cue emits a caption. */
  furniture(kind = 'locked', opts = {}) {
    const spec = FURNITURE_CUES[kind];
    if (!spec || !this.enabled()) return 0;
    if (typeof document !== 'undefined' && document.hidden) return 0;
    this.init();
    if (!this.ctx) return 0;
    const now = Date.now();
    const gap = kind === 'upgrade-ready' ? FURNITURE_UPGRADE_GAP : FURNITURE_CUE_GAP;
    this._furnitureAt = this._furnitureAt || {};
    if (!opts.force && now - (this._furnitureAt[kind] || 0) < gap) return 0;
    this._furnitureAt[kind] = now;
    if (spec.cinematic) this.stopFurniture();
    this._furnitureGen = (this._furnitureGen || 0) + 1;
    const gen = this._furnitureGen;
    const nodes = [];
    this._capture = nodes;
    spec.layers.forEach(([type, at, layer]) => this.cueLayer(type, at, layer || {}));
    this._capture = null;
    this._furnitureNodes = nodes;
    if (spec.caption && typeof Captions !== 'undefined') Captions.sound(spec.caption);
    return gen;
  },
  /* Release only the generation passed in, so a card that closes late cannot
     cut a newer cue. With no argument every furniture cue is released. */
  stopFurniture(gen) {
    this._capture = null;
    if (gen !== undefined && gen !== null && this._furnitureGen && gen !== this._furnitureGen) return;
    const nodes = this._furnitureNodes || [];
    this._furnitureNodes = null;
    this._releaseSummonCue(nodes, 0.12);
  },
  furniturePlaying() {
    return !!(this._furnitureNodes && this._furnitureNodes.length);
  },
  furnitureLength(kind = 'locked') {
    return (FURNITURE_CUES[kind] || FURNITURE_CUES.locked).length;
  },
  /* One delegated listener turns every button press into a short blip, and the
     first real gesture is what unlocks the AudioContext (browsers block audio
     until then). A handler that already played its own sound wins: tone()
     stamps _lastAt, so the generic blip is skipped instead of stacking. */
  bindInteractions(root = document) {
    if (this._uiBound) return;
    this._uiBound = true;
    root.addEventListener('click', (event) => {
      const node = event.target instanceof Element ? event.target : null;
      const control = node && node.closest('button, [role="button"], summary, input[type="checkbox"], input[type="radio"], a.btn');
      if (!control || control.disabled || control.getAttribute('aria-disabled') === 'true') return;
      if (!this.enabled()) return;
      this.init();
      const now = Date.now();
      if (now - (this._lastAt || 0) < 60) return;
      if (now - (this._lastTap || 0) < 40) return;
      this._lastTap = now;
      this.tap();
    }, { passive: true });
  },
};
