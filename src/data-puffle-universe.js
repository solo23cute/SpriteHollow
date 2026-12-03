/* The Sprite Puffle Universe — the 300-family, 9,000-species layer.
 *
 * A second, larger roster beside the Puffverse catalog: the catalog is canon
 * (1,000 pinned species, 26 hand-authored families, 9 tiers), while this layer
 * is the world-building spec — 300 generated families, 10 rarity bands with
 * spawn rates, 10 tiers, egg classes, colour classes, abilities, favourites,
 * hybrids and tri-brids, and a five-stage evolution with a family trial.
 *
 * The million-scale layers that used to live here — the Millionfold Cosmos
 * and the Puffle Ages — have their own module, data-puffle-cosmos.js.
 *
 * Nothing here is hand-written per species. A species is a pure function of its
 * number (#0001-#9000), so the same number is the same creature on every device
 * and no save needs to store more than the number. Families are 30 roots x 10
 * habitats, and a species' name is root + connector + suffix, which is exactly
 * 30 x 10 x 30 = 9,000 distinct names — the whole population, no collisions.
 *
 * This file deliberately touches nothing in data-puffverse.js: the Puffverse
 * fingerprint, quotas and tier model stay as they are.
 */

const PUFFLE_UNIVERSE_TOTAL = 9000;
const PUFFLE_UNIVERSE_FAMILY_COUNT = 300;

/* Rarity bands and their spawn rates, in percent. They sum to 100, and the
   weights below are the same numbers in thousandths, so a roll of 0-999 picks
   one band without floating-point drift. */
/* The universe's spawn ladder, in its own order. Names, ranks and egg prices
   come from the archive's RARITY_SPEC / TIER_EGG_META, so the universe has no
   second set of rarity names, tier names or prices to drift. */
const PUFFLE_UNIVERSE_RATES = {
  common: 40,
  uncommon: 25,
  rare: 15,
  epic: 8,
  legendary: 5,
  mythic: 3,
  ancient: 2,
  divine: 1,
  cosmic: 0.7,
  celestial: 0.3,
};

const PUFFLE_UNIVERSE_RARITIES = Object.keys(PUFFLE_UNIVERSE_RATES).map((key, index) => ({
  key,
  rate: PUFFLE_UNIVERSE_RATES[key],
  tier: index + 1,
  /* Read from the archive's spec when it is loaded, which keeps one spelling of
     every rarity name. The capitalised key is the same word for all ten bands,
     so a page that loads this file alone still shows a correct name. */
  get name() {
    const spec = typeof RARITY_SPEC === 'object' && RARITY_SPEC ? RARITY_SPEC[key] : null;
    return (spec && spec.name) || key.charAt(0).toUpperCase() + key.slice(1);
  },
}));

/* Ten egg classes with the shell colour the spec gives each. The band, not the
   class, decides the rest of the shell, so any class can appear at any rarity. */
const PUFFLE_UNIVERSE_EGGS = [
  { key: 'common', name: 'Common Egg', colour: 'White', shell: '#f4f1e8' },
  { key: 'forest', name: 'Forest Egg', colour: 'Green', shell: '#7be0b0' },
  { key: 'ocean', name: 'Ocean Egg', colour: 'Blue', shell: '#5aa9e6' },
  { key: 'magma', name: 'Magma Egg', colour: 'Red', shell: '#e05a3a' },
  { key: 'crystal', name: 'Crystal Egg', colour: 'Cyan', shell: '#6ee7f9' },
  { key: 'celestial', name: 'Celestial Egg', colour: 'Gold', shell: '#ffd75e' },
  { key: 'shadow', name: 'Shadow Egg', colour: 'Purple', shell: '#8b7bd8' },
  { key: 'mythic', name: 'Mythic Egg', colour: 'Rainbow', shell: '#ff9ec4' },
  { key: 'ancient', name: 'Ancient Egg', colour: 'Bronze', shell: '#c48a4a' },
  { key: 'divine', name: 'Divine Egg', colour: 'Silver-Gold', shell: '#e8e2c0' },
];

/* Every egg class exists at every rarity in three colour finishes, so the egg
   matrix is 10 classes x 10 rarities x 3 finishes = 300 eggs rather than one egg
   per class. `shell2` is the rarity's second colour, which is what makes a
   Common Ocean Egg and a Celestial Ocean Egg read differently. */
const PUFFLE_UNIVERSE_EGG_VARIANTS = ['Classic', 'Iridescent', 'Prismatic'];
/* A finish is also a shape, not only a colour: the Nest prints this mark beside
   the shell so Classic, Iridescent and Prismatic stay tellable apart without
   relying on the shell's second colour alone. */
const PUFFLE_UNIVERSE_EGG_MARKS = ['◆', '✦', '✧'];

const PUFFLE_UNIVERSE_RARITY_SHELLS = {
  common: ['#d8d2c4', '#b9b2a4', '#efe9db'],
  uncommon: ['#9fd8a8', '#6fbf73', '#d6f5d9'],
  rare: ['#7fd0ff', '#5aa9e6', '#c2ecff'],
  epic: ['#ff8fd6', '#c96fff', '#ffd6f2'],
  legendary: ['#ffc95e', '#ff9a3a', '#fff0b8'],
  mythic: ['#ff9ec4', '#8fe4f0', '#fff0b8'],
  ancient: ['#c48a4a', '#8a5a2b', '#e8c79a'],
  divine: ['#e8e2c0', '#c9c2a0', '#fffbe6'],
  cosmic: ['#8ab4ff', '#b39dff', '#dfe9ff'],
  celestial: ['#ffd75e', '#8fe4f0', '#fff6c9'],
};

/* Which egg class a family's element hatches from. Every class in the table is
   reachable, and the rarity decides which of the three finishes the shell gets. */
const PUFFLE_UNIVERSE_ELEMENT_EGG = {
  light: 'celestial', crystal: 'crystal', shadow: 'shadow', ember: 'magma', dream: 'shadow',
  frost: 'crystal', volt: 'ocean', cloud: 'ocean', tide: 'ocean', bloom: 'forest',
  gale: 'forest', dragon: 'magma', ghost: 'shadow', candy: 'mythic', aura: 'celestial',
  zeropoint: 'ancient', normal: 'common', crown: 'divine', punk: 'mythic', radiant: 'divine',
};

const PUFFLE_UNIVERSE_COLOURS = {
  basic: ['Red', 'Blue', 'Green', 'Yellow', 'Black', 'White'],
  advanced: ['Galaxy Purple', 'Aurora Cyan', 'Magma Orange', 'Void Black', 'Plasma Pink', 'Solar Gold', 'Lunar Silver'],
  special: ['Glitter', 'Neon', 'Holographic', 'Rainbow Shift', 'Animated Stars', 'Cosmic Dust'],
};

const PUFFLE_UNIVERSE_ABILITIES = {
  elemental: ['Fireball', 'Ice Blast', 'Water Surge', 'Earth Shield', 'Wind Dash'],
  mystic: ['Teleport', 'Time Pause', 'Spirit Link', 'Astral Projection'],
  cosmic: ['Nova Burst', 'Black Hole Toss', 'Starbeam Cannon', 'Gravity Warp'],
  divine: ['Resurrection', 'Blessing Aura', 'Celestial Shield', 'Eternal Light'],
};

const PUFFLE_UNIVERSE_FAVOURITES = ['Starfruit', 'Moonberries', 'Crystal Cookies', 'Lava Pops', 'Rainbow Nectar', 'Ocean Pearls', 'Sky Melons', 'Shadow Truffles', 'Honey Gems', 'Frost Cream'];
const PUFFLE_UNIVERSE_LIKES = ['Exploring', 'Treasure Hunting', 'Racing', 'Flying', 'Music', 'Collecting Gems', 'Building Nests', 'Stargazing', 'Swimming', 'Team Battles'];
const PUFFLE_UNIVERSE_DISLIKES = ['Mud', 'Loud Explosions', 'Darkness', 'Heat', 'Cold', 'Loneliness', 'Storms', 'Crowds', 'Dust', 'Robots'];
const PUFFLE_UNIVERSE_RANKS = ['Guardian', 'Lord', 'Emperor', 'Monarch', 'Titan', 'Phoenix', 'Sovereign', 'Ascendant', 'Celestial', 'Deity'];

/* Thirty family roots: name, icon, element, palette, the ability family the
   root fights with, and the ascended title its line ends on. Ten habitats
   multiply them into the 300 families the spec asks for. */
const PUFFLE_UNIVERSE_ROOTS = [
  ['Star', '⭐', 'light', '#ffe9a3', '#c9a7ff', 'cosmic', 'Celestial Guardian'],
  ['Crystal', '💎', 'crystal', '#8fe4f0', '#e6d7ff', 'elemental', 'Diamond Sovereign'],
  ['Shadow', '🌑', 'shadow', '#8b7bd8', '#2b2140', 'cosmic', 'Eclipse Monarch'],
  ['Solar', '☀️', 'ember', '#ffd166', '#ff8a5c', 'divine', 'Solar Emperor'],
  ['Lunar', '🌙', 'dream', '#c9b8ff', '#ffe6a7', 'mystic', 'Moon Sovereign'],
  ['Frost', '❄️', 'frost', '#8fe4f0', '#dff7ff', 'elemental', 'Glacial Titan'],
  ['Ember', '🔥', 'ember', '#ff8a5c', '#ffd166', 'elemental', 'Phoenix King'],
  ['Thunder', '⚡', 'volt', '#ffd75e', '#fff3a8', 'elemental', 'Storm Emperor'],
  ['Mist', '🌫️', 'cloud', '#dfe9ff', '#b8c7e8', 'mystic', 'Veil Sovereign'],
  ['Ocean', '🌊', 'tide', '#5aa9e6', '#a8e6ff', 'elemental', 'Leviathan Guardian'],
  ['Forest', '🌿', 'bloom', '#8fd98f', '#f4a6c8', 'elemental', 'Verdant Guardian'],
  ['Wind', '🌪️', 'gale', '#b8f0e8', '#e8fbff', 'mystic', 'Sky Monarch'],
  ['Dragon', '🐉', 'dragon', '#ff7a59', '#ffd166', 'elemental', 'Dragon Overlord'],
  ['Spirit', '👻', 'ghost', '#c9b8ff', '#f0e8ff', 'mystic', 'Spirit Lord'],
  ['Candy', '🍭', 'candy', '#ff9ec4', '#fff0b8', 'mystic', 'Sugar Emperor'],
  ['Aurora', '🌠', 'aura', '#7ef0c8', '#c7a6ff', 'cosmic', 'Aurora Monarch'],
  ['Time', '⏳', 'zeropoint', '#c9a7ff', '#8fe4f0', 'mystic', 'Chrono Sovereign'],
  ['Space', '🪐', 'normal', '#8ab4ff', '#2b2140', 'cosmic', 'Nebula Keeper'],
  ['Royal', '👑', 'crown', '#ffd75e', '#fff6c9', 'divine', 'Crowned Deity'],
  ['Chaos', '🌀', 'punk', '#ff7ad9', '#7fffe1', 'cosmic', 'Rift Ascendant'],
  ['Infinity', '♾️', 'radiant', '#ffffff', '#8ab4ff', 'divine', 'Infinite Celestial'],
  ['Prism', '🔷', 'crystal', '#a8e6ff', '#ffb3e6', 'elemental', 'Prism Sovereign'],
  ['Ash', '🪶', 'ember', '#c48a7a', '#ffe0c2', 'elemental', 'Ash Phoenix'],
  ['Glacier', '🏔️', 'frost', '#bfe8ff', '#ffffff', 'elemental', 'Eternal Ice Monarch'],
  ['Tide', '🐚', 'tide', '#7fd0ff', '#c2f2ff', 'elemental', 'Tidal Emperor'],
  ['Bloom', '🌸', 'bloom', '#ffb3d1', '#c6f7c6', 'mystic', 'Blossom Deity'],
  ['Comet', '☄️', 'radiant', '#ffd9a0', '#9fd6ff', 'cosmic', 'Comet Ascendant'],
  ['Static', '🔌', 'volt', '#c3f0ff', '#ffe066', 'elemental', 'Volt Monarch'],
  ['Dusk', '🌆', 'shadow', '#b39dff', '#ff9ec4', 'mystic', 'Dusk Sovereign'],
  ['Dawn', '🌅', 'radiant', '#ffe9a3', '#ff9ec4', 'divine', 'Dawn Celestial'],
];

/* Ten habitats: name, icon, and the trial site a family of that habitat uses. */
const PUFFLE_UNIVERSE_HABITATS = [
  ['Nebula', '🌌', 'Heart Nebula'],
  ['Tundra', '🏔️', 'Crystal Glacier'],
  ['Cavern', '💎', 'Prism Caverns'],
  ['Citadel', '🏛️', 'Sunspire Citadel'],
  ['Reef', '🌊', 'Sapphire Trench'],
  ['Grove', '🌳', 'Elderwood Sanctuary'],
  ['Volcano', '🌋', 'Infernal Core'],
  ['Temple', '🏯', 'Silvermoon Temple'],
  ['Isles', '🌤️', 'Floating Isles'],
  ['Void', '🌑', 'Void Realm'],
];

/* Three name pools whose product is exactly the population: 30 x 10 x 30. */
const PUFFLE_UNIVERSE_CONNECTORS = ['', 'a', 'e', 'i', 'o', 'u', 'y', 'n', 'r', 'l'];
const PUFFLE_UNIVERSE_SUFFIXES = [
  'flare', 'wing', 'shard', 'moss', 'tide', 'spark', 'veil', 'bloom', 'roar', 'step',
  'glow', 'shade', 'dusk', 'rise', 'song', 'claw', 'gem', 'gale', 'dream', 'frost',
  'heart', 'crown', 'feather', 'scale', 'petal', 'ember', 'bolt', 'pearl', 'mist', 'star',
];

/* Trial objectives, three per root element family, so a trial reads like the
   spec's (location + three objectives + two rewards). */
const PUFFLE_UNIVERSE_TRIALS = {
  light: ['Align 12 ancient stars', 'Repair a broken constellation', 'Defeat the Comet Warden'],
  crystal: ['Solve the crystal puzzles', 'Reflect every light beam', 'Defeat the Diamond Colossus'],
  shadow: ['Traverse the shadow mirrors', 'Resist the fear illusions', 'Defeat the Eclipse Phantom'],
  ember: ['Cross the lava rivers', 'Rescue the fire spirits', 'Defeat Phoenix Lord Ignara'],
  dream: ['Solve the moon glyphs', 'Follow the lunar spirits', 'Defeat the Dreamkeeper'],
  frost: ['Endure the blizzard maze', 'Save the lost icelings', 'Defeat the Ancient Ice Titan'],
  volt: ['Ride the lightning streams', 'Activate the thunder monoliths', 'Defeat the Storm Colossus'],
  cloud: ['Chart the drifting isles', 'Gather the cloud gems', 'Defeat the Gale Dragon'],
  tide: ['Navigate the deep currents', 'Recover the lost pearls', 'Defeat the Leviathan Guardian'],
  bloom: ['Heal the corrupted trees', 'Gather the sacred seeds', 'Defeat the Thorn Behemoth'],
  gale: ['Complete the sky races', 'Collect the sky shards', 'Defeat the Gale Wyrm'],
  dragon: ['Collect the elder scales', 'Awaken the dragon statues', 'Defeat the Elder Wyrm'],
  ghost: ['Rest the restless shrines', 'Walk the hollow road', 'Defeat the Hollow Warden'],
  candy: ['Follow the sugar trail', 'Free the trapped sweets', 'Defeat the Gingerbread Titan'],
  aura: ['Paint the aurora bands', 'Wake the ridge lights', 'Defeat the Borealis Beast'],
  zeropoint: ['Visit the past realm', 'Visit the future realm', 'Correct the time fractures'],
  normal: ['Map the quiet stars', 'Restore the galactic chart', 'Defeat the Star Lord'],
  crown: ['Claim the three regalia', 'Hold court in the ruins', 'Defeat the Usurper King'],
  punk: ['Survive the chaos simulation', 'Seal the rift portals', 'Defeat Chaos Sovereign Zerathar'],
  radiant: ['Gather the sun shards', 'Ignite the golden beacons', 'Defeat the Solar Titan'],
};

/* One egg from its parts. Derived, never stored: the same triple is the same
   shell everywhere, so there is no 300-row table to keep in sync and no cache
   to invalidate. An unknown class or band is a null, not a silent default egg. */
const PUFFLE_UNIVERSE_EGG_MEMO = new Map();

function puffleUniverseEgg(typeKey, rarityKey, variant = 0) {
  const type = PUFFLE_UNIVERSE_EGGS.find((row) => row.key === typeKey);
  const rarity = PUFFLE_UNIVERSE_RARITIES.find((row) => row.key === rarityKey);
  if (!type || !rarity) return null;
  const finish = Math.abs(Math.floor(Number(variant) || 0)) % PUFFLE_UNIVERSE_EGG_VARIANTS.length;
  const key = `${type.key}-${rarity.key}-${finish}`;
  /* At most 300 entries: the memo is what lets 9,000 species share egg objects
     instead of each minting its own copy. */
  if (PUFFLE_UNIVERSE_EGG_MEMO.has(key)) return PUFFLE_UNIVERSE_EGG_MEMO.get(key);
  const tier = rarity.tier;
  const egg = {
    key: `${type.key}-${rarity.key}-${finish}`,
    type: type.key,
    typeName: type.name,
    rarity: rarity.key,
    rarityName: rarity.name,
    tier,
    variant: PUFFLE_UNIVERSE_EGG_VARIANTS[finish],
    mark: PUFFLE_UNIVERSE_EGG_MARKS[finish],
    /* "Common Common Egg" reads badly, so a common-band egg keeps the class's
       plain name and every other band carries its rarity. */
    name: rarity.key === 'common' ? type.name : `${rarity.name} ${type.name}`,
    colour: `${type.colour} ${PUFFLE_UNIVERSE_EGG_VARIANTS[finish]}`,
    shell: type.shell,
    shell2: (PUFFLE_UNIVERSE_RARITY_SHELLS[rarity.key] || PUFFLE_UNIVERSE_RARITY_SHELLS.common)[finish],
  };
  PUFFLE_UNIVERSE_EGG_MEMO.set(key, egg);
  return egg;
}

/* The shelf, built on demand for the test that proves the coverage: 10 classes
   x 10 bands x 3 finishes = 300. The hub prints the count from the three table
   lengths instead, so painting it does not mint all 300 eggs. */
function puffleUniverseEggMatrix() {
  return PUFFLE_UNIVERSE_EGGS.flatMap((type) => PUFFLE_UNIVERSE_RARITIES.flatMap((rarity) => (
    PUFFLE_UNIVERSE_EGG_VARIANTS.map((variant, finish) => puffleUniverseEgg(type.key, rarity.key, finish))
  )));
}

/* A kingdom's egg: the kingdom index picks the class and band, the variant is
   its own, so all 873 kingdoms get an egg without storing one per row. */
function puffleUniverseKingdomEgg(index) {
  const slot = Math.abs(Math.floor(Number(index) || 0));
  const type = PUFFLE_UNIVERSE_EGGS[slot % PUFFLE_UNIVERSE_EGGS.length];
  const rarity = PUFFLE_UNIVERSE_RARITIES[slot % PUFFLE_UNIVERSE_RARITIES.length];
  return puffleUniverseEgg(type.key, rarity.key, slot % PUFFLE_UNIVERSE_EGG_VARIANTS.length);
}

/* What one of these eggs costs in Stardust. This shelf keeps no price ladder of
   its own: the ten universe bands share their keys with the rarity spec, so the
   price is the tier egg price the rest of the Hollow already charges. A band the
   tier shelf does not sell returns 0, and the buy action refuses it rather than
   handing out a free egg. */
function puffleUniverseHash(id) {
  let value = (Number(id) || 0) >>> 0;
  value ^= value >>> 16;
  value = Math.imul(value, 0x7feb352d) >>> 0;
  value ^= value >>> 15;
  value = Math.imul(value, 0x846ca68b) >>> 0;
  value ^= value >>> 16;
  return value >>> 0;
}

/* The 300 families: every root in every habitat, in a fixed order, so family
   #1 is Star Nebula and family #300 is Dawn Void on every device. */
const PUFFLE_UNIVERSE_FAMILIES = [];
PUFFLE_UNIVERSE_ROOTS.forEach(([root, icon, element, accent, accent2, ability, ascended]) => {
  PUFFLE_UNIVERSE_HABITATS.forEach(([habitat, habitatIcon, site], habitatIndex) => {
    const id = PUFFLE_UNIVERSE_FAMILIES.length + 1;
    PUFFLE_UNIVERSE_FAMILIES.push({
      id,
      key: `u_${root.toLowerCase()}_${habitat.toLowerCase()}`,
      name: `${root} ${habitat}`,
      root,
      habitat,
      icon: `${icon}${habitatIcon}`,
      element,
      accent,
      accent2,
      ability,
      ascended,
      site,
      trial: (PUFFLE_UNIVERSE_TRIALS[element] || PUFFLE_UNIVERSE_TRIALS.normal).slice(),
      rewards: [`${root} Core`, `${root} Sigil`],
      /* Each family owns its own rung names, exactly as the spec's trees do. */
      stages: [`${root} Eggling`, `${root} Pufflet`, `${root} Puffle`, `${root} Sprite`, ascended],
      habitatIndex,
      eggType: PUFFLE_UNIVERSE_ELEMENT_EGG[element] || 'common',
    });
  });
});

function puffleUniverseFamily(id) {
  const index = ((Math.max(1, Math.floor(Number(id) || 1)) - 1) % PUFFLE_UNIVERSE_FAMILY_COUNT) + 1;
  return PUFFLE_UNIVERSE_FAMILIES[index - 1];
}

/* The rarity band for a roll of 0-999, accumulated from the rates above. */
function puffleUniverseRarityFor(roll) {
  let floor = 0;
  for (const band of PUFFLE_UNIVERSE_RARITIES) {
    const ceiling = floor + Math.round(band.rate * 10);
    if (roll < ceiling) return band;
    floor = ceiling;
  }
  return PUFFLE_UNIVERSE_RARITIES[0];
}

function puffleUniverseName(id) {
  const root = PUFFLE_UNIVERSE_ROOTS[(id - 1) % 30][0];
  const connector = PUFFLE_UNIVERSE_CONNECTORS[Math.floor((id - 1) / 30) % 10];
  const suffix = PUFFLE_UNIVERSE_SUFFIXES[Math.floor((id - 1) / 300) % 30];
  return `${root}${connector}${suffix}`;
}

/* One species from its number. Both a hybrid and a tri-brid are named from the
   families they mix, and every field the spec lists is present on every row. */
function puffleUniverseSpecies(id) {
  const number = Math.max(1, Math.floor(Number(id) || 0));
  if (number > PUFFLE_UNIVERSE_TOTAL) {
    throw new RangeError(`Sprite Puffle #${number} is past the 9,000-species universe.`);
  }
  const seed = puffleUniverseHash(number);
  const family = puffleUniverseFamily(number);
  const rarity = puffleUniverseRarityFor(seed % 1000);
  const rarityIndex = PUFFLE_UNIVERSE_RARITIES.indexOf(rarity);
  const egg = puffleUniverseEgg(family.eggType, rarity.key, seed % PUFFLE_UNIVERSE_EGG_VARIANTS.length);
  const palette = rarityIndex >= 5 ? 'special' : rarityIndex >= 2 ? 'advanced' : 'basic';
  const colour = PUFFLE_UNIVERSE_COLOURS[palette][seed % PUFFLE_UNIVERSE_COLOURS[palette].length];
  const tri = number % 23 === 0;
  const hybrid = !tri && number % 7 === 0;
  const partner = tri
    ? puffleUniverseFamily(number + 101)
    : hybrid
      ? puffleUniverseFamily(number + 37)
      : null;
  const third = tri ? puffleUniverseFamily(number + 211) : null;
  const abilityPool = PUFFLE_UNIVERSE_ABILITIES[family.ability];
  const ability = abilityPool[(seed >>> 3) % abilityPool.length];
  const favourite = PUFFLE_UNIVERSE_FAVOURITES[(seed >>> 6) % PUFFLE_UNIVERSE_FAVOURITES.length];
  const likes = [
    PUFFLE_UNIVERSE_LIKES[(seed >>> 9) % PUFFLE_UNIVERSE_LIKES.length],
    PUFFLE_UNIVERSE_LIKES[(seed >>> 13) % PUFFLE_UNIVERSE_LIKES.length],
  ];
  const dislike = PUFFLE_UNIVERSE_DISLIKES[(seed >>> 17) % PUFFLE_UNIVERSE_DISLIKES.length];
  const rank = PUFFLE_UNIVERSE_RANKS[Math.min(PUFFLE_UNIVERSE_RANKS.length - 1, rarityIndex)];
  const name = puffleUniverseName(number);
  const rank2 = tri ? `Tri-Brid` : hybrid ? 'Hybrid' : 'Pure';
  const mix = partner ? [family, partner].concat(third ? [third] : []) : [family];
  const lore = tri
    ? `${name} was bred from ${mix.map((row) => row.root).join(', ')} stock, and its shell still shows all three colours. It guards one fragment of the Eternal Sprite Core.`
    : hybrid
      ? `${name} hatched when ${family.root} and ${partner.root} lines met. Its fur carries both palettes and neither family claims it outright.`
      : `${name} was born from a ${egg.name.toLowerCase()} during a meteor shower. Its wings leave trails of ${family.root.toLowerCase()} light.`;
  return {
    id: number,
    number: '#' + String(number).padStart(4, '0'),
    name,
    familyId: family.id,
    family: family.name,
    familyIcon: family.icon,
    breed: family.root,
    element: family.element,
    kind: rank2,
    hybridName: partner ? mix.map((row) => row.root).join(tri ? ' + ' : ' + ') : null,
    rarity: rarity.key,
    rarityName: rarity.name,
    rate: rarity.rate,
    tier: rarity.tier,
    tierName: rarity.name,
    egg: egg.key,
    eggName: egg.name,
    eggType: egg.type,
    eggRarity: egg.rarity,
    eggTier: egg.tier,
    eggVariant: egg.variant,
    eggMark: egg.mark,
    eggColour: egg.colour,
    shell: egg.shell,
    shell2: egg.shell2,
    colourClass: palette,
    colour,
    accent: family.accent,
    accent2: family.accent2,
    ability,
    abilityClass: family.ability,
    favourite,
    likes,
    dislike,
    title: `${rank} of the ${family.name}`,
    lore,
    /* Five stages, each naming the form and the level it lands on. */
    evolution: family.stages.map((stageName, index) => ({
      stage: index + 1,
      name: stageName,
      level: [1, 10, 25, 50, 100][index],
    })),
    trial: { site: family.site, objectives: family.trial.slice(), rewards: family.rewards.slice() },
  };
}

const PUFFLE_UNIVERSE_CACHE = [];
function puffleUniverseAll() {
  while (PUFFLE_UNIVERSE_CACHE.length < PUFFLE_UNIVERSE_TOTAL) {
    PUFFLE_UNIVERSE_CACHE.push(puffleUniverseSpecies(PUFFLE_UNIVERSE_CACHE.length + 1));
  }
  return PUFFLE_UNIVERSE_CACHE;
}

/* Rarity and tier counts are arithmetic, not a scan, so the hub can print the
   population without minting 9,000 species to count them. */
function puffleUniverseRarityCounts() {
  return PUFFLE_UNIVERSE_RARITIES.map((band) => ({ ...band, count: Math.round(PUFFLE_UNIVERSE_TOTAL * band.rate / 100) }));
}

/* ---- Completion -----------------------------------------------------------
   A universe species is owned when a sprite in the save carries its id (the egg
   and the hatchling both keep it), so completion reads the saves' own sprites
   and never mints a second store that could drift from them. */
/* One scan of the save, keyed by species id: the cards, the completion totals
   and the duplicate guard all read this map, so a kept count cannot disagree
   with itself. */
function puffleUniverseHeld() {
  const held = new Map();
  if (typeof state === 'undefined' || !Array.isArray(state.sprites)) return held;
  state.sprites.forEach((sprite) => {
    const id = Math.floor(Number(sprite && sprite.universeId)) || 0;
    if (id >= 1 && id <= PUFFLE_UNIVERSE_TOTAL) held.set(id, (held.get(id) || 0) + 1);
  });
  return held;
}

/* The families a player has begun and not finished, closest to complete first:
   the hub's next step into a 300-family ladder. One pass over the held map. */
function puffleUniverseNearComplete(limit = 3) {
  const counts = new Map();
  puffleUniverseHeld().forEach((count, id) => {
    const family = puffleUniverseFamily(id);
    if (family) counts.set(family.id, (counts.get(family.id) || 0) + 1);
  });
  return [...counts.entries()]
    .filter(([, owned]) => owned > 0 && owned < 30)
    .map(([id, owned]) => ({ family: puffleUniverseFamily(id), owned, total: 30 }))
    .sort((a, b) => b.owned - a.owned || a.family.id - b.family.id)
    .slice(0, Math.max(1, Math.floor(Number(limit) || 3)));
}

function puffleUniverseProgress() {
  const held = puffleUniverseHeld();
  const perFamily = new Map();
  held.forEach((count, id) => {
    const familyId = puffleUniverseFamily(id).id;
    perFamily.set(familyId, Math.min(30, (perFamily.get(familyId) || 0) + 1));
  });
  return {
    owned: held.size,
    total: PUFFLE_UNIVERSE_TOTAL,
    familiesStarted: perFamily.size,
    familiesComplete: [...perFamily.values()].filter((count) => count >= 30).length,
    crests: puffleUniverseCrests().size,
  };
}

function puffleUniverseFamilyProgress(familyId) {
  const family = puffleUniverseFamily(familyId);
  let owned = 0;
  puffleUniverseHeld().forEach((count, id) => {
    if (puffleUniverseFamily(id).id === family.id) owned += 1;
  });
  return { owned, total: 30 };
}

/* ---- Family sigils and the 30/30 trial -------------------------------------
   A family's trial pays a Core and a Sigil. The Core is Stardust, paid once
   when the family's 30th species hatches (state.js owns the hatch, so it
   decides the payout). The Sigil is drawn here from the family's own number
   and palette: no art file, and the same crest on every device. */

function puffleUniverseSigilEscape(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function puffleUniverseSigil(familyId, size = 44) {
  const family = puffleUniverseFamily(familyId);
  const n = Math.max(1, Math.floor(Number(familyId) || 1));
  /* Six to ten rays, so neighbouring families never read as one crest. */
  const rays = 6 + (n % 5);
  const points = [];
  for (let i = 0; i < rays * 2; i += 1) {
    const angle = (Math.PI * i) / rays - Math.PI / 2;
    const radius = i % 2 === 0 ? 17 : 10.5;
    points.push(`${(22 + Math.cos(angle) * radius).toFixed(1)},${(22 + Math.sin(angle) * radius).toFixed(1)}`);
  }
  const px = Math.max(16, Math.min(160, Math.round(Number(size) || 44)));
  return `<svg class="kp-sigil" viewBox="0 0 44 44" width="${px}" height="${px}" role="img" aria-label="${puffleUniverseSigilEscape(family.name)} sigil" data-kp-sigil="${n}">`
    + `<circle cx="22" cy="22" r="21" fill="none" stroke="${family.accent}" stroke-width="2.4"/>`
    + `<polygon points="${points.join(' ')}" fill="${family.accent2}" stroke="${family.accent}" stroke-width="1.2"/>`
    + `<circle cx="22" cy="22" r="4.2" fill="${family.accent}"/>`
    + `</svg>`;
}

/* Sigils are read from the hatchlings that earned them, so a crest survives
   the save with its sprite instead of in a second store that could drift. */
function puffleUniverseCrests() {
  const crests = new Set();
  if (typeof state === 'undefined' || !Array.isArray(state.sprites)) return crests;
  state.sprites.forEach((sprite) => {
    const id = Math.floor(Number(sprite && sprite.universeCrest)) || 0;
    if (id >= 1 && id <= PUFFLE_UNIVERSE_FAMILY_COUNT) crests.add(id);
  });
  return crests;
}

/* The collection route's price, printed on its button and charged by the
   action from this one number. */
const PUFFLE_UNIVERSE_UNCHARTED_PRICE = 600;

/* What the egg shelf holds, counted from its three tables rather than by building
   it: the hub prints this on every paint. */
const PUFFLE_UNIVERSE_EGG_COUNT = PUFFLE_UNIVERSE_EGGS.length * PUFFLE_UNIVERSE_RARITIES.length * PUFFLE_UNIVERSE_EGG_VARIANTS.length;
if (typeof window !== 'undefined') {
  window.PUFFLE_UNIVERSE = {
    total: PUFFLE_UNIVERSE_TOTAL,
    families: PUFFLE_UNIVERSE_FAMILIES,
    rarities: PUFFLE_UNIVERSE_RARITIES,
    eggVariants: PUFFLE_UNIVERSE_EGG_VARIANTS,
    eggCount: PUFFLE_UNIVERSE_EGG_COUNT,
    eggs: puffleUniverseEggMatrix,
    egg: puffleUniverseEgg,
    kingdomEgg: puffleUniverseKingdomEgg,
    eggClasses: PUFFLE_UNIVERSE_EGGS,
    colours: PUFFLE_UNIVERSE_COLOURS,
    abilities: PUFFLE_UNIVERSE_ABILITIES,
    favourites: PUFFLE_UNIVERSE_FAVOURITES,
    likes: PUFFLE_UNIVERSE_LIKES,
    dislikes: PUFFLE_UNIVERSE_DISLIKES,
    ranks: PUFFLE_UNIVERSE_RANKS,
    family: puffleUniverseFamily,
    species: puffleUniverseSpecies,
    all: puffleUniverseAll,
    rarityCounts: puffleUniverseRarityCounts,
    rarityFor: puffleUniverseRarityFor,
    held: puffleUniverseHeld,
    progress: puffleUniverseProgress,
    familyProgress: puffleUniverseFamilyProgress,
    nearComplete: puffleUniverseNearComplete,
    sigil: puffleUniverseSigil,
    crests: puffleUniverseCrests,
    unchartedPrice: PUFFLE_UNIVERSE_UNCHARTED_PRICE,
  };
}
