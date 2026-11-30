/* The nine Puffler worlds and their named hybrids.

   Each world is a real SCENES region: travel map node, home-biome picker entry,
   weather/season stage and a live species roster built from the Puffler family
   that lives there. The Crystal Tundra is shared by the Frost and Crystal
   families, so the nine names stay nine maps.

   Named hybrids are resolved per Puffler family pair, not per element pair:
   breeding two Pufflers from different families asks pufflerHybridFor() for a
   name, so every tier of both families can produce the same special child. */

const PUFFLER_WORLDS = [
  {
    key: 'blossomhollow', family: 'meadow', name: 'Blossom Hollow', icon: '🌿',
    habitat: 'Blossom', bonus: 0.55,
    blurb: 'Petal canopies over a warm green floor, where every path smells of rain and pollen.',
    sky: '#123B2B', ground: '#2F6B3A', accent: '#FFD86B',
    residents: ['bloom', 'earth', 'honey', 'honeypot', 'bunny', 'butterfly', 'deer', 'frog', 'mushroom', 'sp_nature', 'sp_bloomlight', 'sp_titanroot'],
  },
  {
    key: 'emberpeaks', family: 'ember', name: 'Ember Peaks', icon: '🔥',
    habitat: 'Peaks', bonus: 0.58,
    blurb: 'Black ridges seamed with glowing rock, and updrafts that carry sparks all the way to the summit.',
    sky: '#2E0E0A', ground: '#5A241E', accent: '#FFB066',
    residents: ['ember', 'fire', 'demon', 'devil', 'dragon', 'bombjr', 'burntpb', 'sp_fire', 'sp_plasma'],
  },
  {
    key: 'sapphirereef', family: 'tide', name: 'Sapphire Reef', icon: '🌊',
    habitat: 'Reef', bonus: 0.56,
    blurb: 'Glass-clear shallows over blue coral, with a tide that keeps time for every Puffler in it.',
    sky: '#072B3B', ground: '#0B4F6C', accent: '#7FF2D8',
    residents: ['tide', 'water', 'fishy', 'fish', 'shark', 'whitewhale', 'starfish', 'crab', 'dolphin', 'sp_water', 'sp_frostwave', 'sp_abyssal'],
  },
  {
    key: 'thunderplains', family: 'storm', name: 'Thunder Plains', icon: '⚡',
    habitat: 'Plains', bonus: 0.58,
    blurb: 'Flat grassland under stacked storm anvils, where the air hums hard enough to lift your fur.',
    sky: '#1A1730', ground: '#3B3566', accent: '#FFE45C',
    residents: ['volt', 'pika', 'stormscout', 'sp_lightning', 'sp_plasma'],
  },
  {
    key: 'crystaltundra', family: 'frost', family2: 'crystal', name: 'Crystal Tundra', icon: '❄️',
    habitat: 'Tundra', bonus: 0.6,
    blurb: 'Blue ice a hundred winters deep, cut through by crystal spires that ring when the wind changes.',
    sky: '#182433', ground: '#3D315F', accent: '#BFEFFF',
    residents: ['frost', 'ice', 'snow', 'frozen', 'penguin', 'sp_ice', 'sp_frostwave', 'crystal', 'rock', 'stone', 'cube', 'king', 'queen'],
  },
  {
    key: 'shadowvale', family: 'shadow', name: 'Shadow Vale', icon: '🌑',
    habitat: 'Vale', bonus: 0.58,
    blurb: 'A valley that keeps its own dusk, lit by slow green wisps and the occasional silver stare.',
    sky: '#140F1C', ground: '#241333', accent: '#D64B7A',
    residents: ['dusk', 'ghost', 'skull', 'death', 'grim', 'undead', 'zombie', 'vampire', 'werewolf', 'bat', 'phantom', 'sp_shadow'],
  },
  {
    key: 'dreamscapeisles', family: 'dream', name: 'Dreamscape Isles', icon: '🌈',
    habitat: 'Isles', bonus: 0.58,
    blurb: 'Soft islands drifting through violet cloud, where naps last a little longer and dreams follow you home.',
    sky: '#1D1436', ground: '#4A2B7A', accent: '#FFD9F2',
    residents: ['dream', 'dreameater', 'pillow', 'angel', 'unicorn', 'sally', 'charm', 'onewish', 'klombo', 'sp_dream'],
  },
  {
    key: 'celestialsanctuary', family: 'celestial', name: 'Celestial Sanctuary', icon: '☀️',
    habitat: 'Sanctuary', bonus: 0.62,
    blurb: 'A terrace of white stone above the weather, where the sky is close enough to lean on.',
    sky: '#1B2A66', ground: '#3A4E99', accent: '#FFE1F5',
    residents: ['sp_light', 'sp_celestialprism', 'sp_omnitype', 'radiant', 'angel', 'unicorn', 'onewish'],
  },
  {
    key: 'infinitynexus', family: null, name: 'Infinity Nexus', icon: '✨',
    habitat: 'Nexus', bonus: 0.65,
    blurb: 'The seam where every Puffler world touches at once: a quiet platform of light and folded distance.',
    sky: '#0A1024', ground: '#1B1F4A', accent: '#9FF5E4',
    residents: ['pf_infinity', 'pf_creator', 'pf_guardian', 'pf_chrono', 'pf_spirit', 'pf_cosmicemperor'],
  },
];

(function registerPufflerWorlds() {
  if (typeof SCENES === 'undefined' || !SCENES) return;
  const families = typeof PUFFLERS !== 'undefined' && PUFFLERS && Array.isArray(PUFFLERS.families) ? PUFFLERS.families : [];
  const byId = new Map(families.map((family) => [family.id, family]));
  PUFFLER_WORLDS.forEach((world) => {
    const owning = [world.family, world.family2].filter(Boolean).map((id) => byId.get(id)).filter(Boolean);
    const species = [...new Set([].concat(...owning.map((family) => family.species || []), world.residents || []))]
      .filter((key) => typeof ELEMENTS !== 'undefined' && ELEMENTS[key]);
    SCENES[world.key] = {
      name: world.name,
      unlocked: true,
      custom: true,
      world: true,
      habitat: world.habitat,
      emoji: world.icon,
      bonus: world.bonus,
      blurb: world.blurb,
      sky: world.sky,
      ground: world.ground,
      accent: world.accent,
      species,
    };
    if (typeof SCENE_KEYS !== 'undefined' && Array.isArray(SCENE_KEYS) && !SCENE_KEYS.includes(world.key)) {
      SCENE_KEYS.push(world.key);
    }
    owning.forEach((family) => {
      family.scene = world.key;
      family.world = world.name;
      (family.species || []).forEach((key) => {
        const element = ELEMENTS[key];
        if (element) element.world = world.name;
        const breed = typeof BREEDS === 'object' && BREEDS ? BREEDS[key] : null;
        if (breed) {
          if (!Array.isArray(breed.scenes)) breed.scenes = [];
          if (!breed.scenes.includes(world.key)) breed.scenes.push(world.key);
        }
      });
    });
  });
  if (typeof PUFFLERS !== 'undefined' && PUFFLERS) {
    PUFFLERS.worlds = PUFFLER_WORLDS.map((world) => ({
      name: world.name, icon: world.icon, scene: world.key, family: world.family,
    }));
  }
  if (typeof window !== 'undefined') window.PUFFLER_WORLD_KEYS = PUFFLER_WORLDS.map((world) => world.key);
})();

/* One special hybrid per family pairing. The table is keyed by sorted family
   ids, so Frost + Crystal and Crystal + Frost resolve to the same child. */
const PUFFLER_SPECIAL_HYBRIDS = {
  'crystal+ember': 'Magma Puffler',
  'ember+frost': 'Thaw Puffler',
  'ember+meadow': 'Cinderbloom Puffler',
  'dream+ember': 'Emberdream Puffler',
  'ember+shadow': 'Ashveil Puffler',
  'ember+storm': 'Plasma Puffler',
  'ember+tide': 'Steam Puffler',
  'celestial+ember': 'Solar Puffler',
  'crystal+frost': 'Frostcrystal Puffler',
  'frost+meadow': 'Tundra Puffler',
  'dream+frost': 'Snowdream Puffler',
  'frost+shadow': 'Rimeveil Puffler',
  'frost+storm': 'Blizzard Puffler',
  'frost+tide': 'Glacier Puffler',
  'celestial+frost': 'Aurora Puffler',
  'crystal+meadow': 'Geode Puffler',
  'crystal+dream': 'Prismdream Puffler',
  'crystal+shadow': 'Obsidian Puffler',
  'crystal+storm': 'Arc Puffler',
  'crystal+tide': 'Pearl Puffler',
  'celestial+crystal': 'Celestine Puffler',
  'dream+meadow': 'Dreamroot Puffler',
  'meadow+shadow': 'Bramble Puffler',
  'meadow+storm': 'Sparkbloom Puffler',
  'meadow+tide': 'Marsh Puffler',
  'celestial+meadow': 'Solstice Puffler',
  'dream+shadow': 'Nightmare Puffler',
  'dream+storm': 'Staticdream Puffler',
  'dream+tide': 'Mistdream Puffler',
  'celestial+dream': 'Dreamglow Puffler',
  'shadow+storm': 'Phantom Puffler',
  'shadow+tide': 'Abyss Puffler',
  'celestial+shadow': 'Eclipse Puffler',
  'storm+tide': 'Storm Puffler',
  'celestial+storm': 'Thunderlight Puffler',
  'celestial+tide': 'Opal Puffler',
};

const PUFFLER_FAMILY_BY_SPECIES = (() => {
  const map = {};
  if (typeof PUFFLERS !== 'undefined' && PUFFLERS && Array.isArray(PUFFLERS.families)) {
    PUFFLERS.families.forEach((family) => (family.species || []).forEach((key) => { map[key] = family.id; }));
  }
  return map;
})();

/* Breeding keeps its normal path: this only supplies the name when both
   parents are Pufflers from different families. */
function pufflerHybridFor(a, b) {
  const fa = PUFFLER_FAMILY_BY_SPECIES[a];
  const fb = PUFFLER_FAMILY_BY_SPECIES[b];
  if (!fa || !fb || fa === fb) return null;
  return PUFFLER_SPECIAL_HYBRIDS[[fa, fb].sort().join('+')] || null;
}

/* Representative pairs join the shared table so the Breeding Codex and the
   pair list show every special hybrid; other tiers of the same families still
   resolve through pufflerHybridFor(). */
(function listPufflerHybridPairs() {
  if (typeof HYBRID_NAMES === 'undefined' || !HYBRID_NAMES || typeof pairKey !== 'function') return;
  if (typeof PUFFLERS === 'undefined' || !PUFFLERS || !Array.isArray(PUFFLERS.families)) return;
  const first = new Map(PUFFLERS.families.map((family) => [family.id, (family.species || [])[0]]));
  Object.entries(PUFFLER_SPECIAL_HYBRIDS).forEach(([pair, name]) => {
    const [fa, fb] = pair.split('+');
    const a = first.get(fa);
    const b = first.get(fb);
    if (!a || !b) return;
    HYBRID_NAMES[pairKey(a, b)] = name;
    /* The Breeding Codex was built before the waves loaded, so the special
       pair joins its list here and becomes browsable with the rest. */
    if (typeof BREEDING_PAIRS !== 'undefined' && Array.isArray(BREEDING_PAIRS)
      && !BREEDING_PAIRS.some((row) => row.key === pairKey(a, b))) {
      BREEDING_PAIRS.push({ key: pairKey(a, b), a, b, name, combo: null });
    }
  });
  if (typeof BREEDING_PAIRS !== 'undefined' && Array.isArray(BREEDING_PAIRS)) {
    BREEDING_PAIRS.sort((x, y) => x.name.localeCompare(y.name) || (ELEMENTS[x.a] && ELEMENTS[y.a]
      ? ELEMENTS[x.a].name.localeCompare(ELEMENTS[y.a].name) : 0));
  }
})();

if (typeof window !== 'undefined') {
  window.PUFFLER_WORLDS = PUFFLER_WORLDS;
  window.PUFFLER_SPECIAL_HYBRIDS = PUFFLER_SPECIAL_HYBRIDS;
  window.pufflerHybridFor = pufflerHybridFor;
}
