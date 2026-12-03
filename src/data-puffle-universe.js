/* The Sprite Puffle Universe — the 300-family, 9,000-species layer.
 *
 * A second, larger roster beside the Puffverse catalog: the catalog is canon
 * (1,000 pinned species, 26 hand-authored families, 9 tiers), while this layer
 * is the world-building spec — 300 generated families, 10 rarity bands with
 * spawn rates, 10 tiers, egg classes, colour classes, abilities, favourites,
 * hybrids and tri-brids, and a five-stage evolution with a family trial.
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
const PUFFLE_UNIVERSE_RARITIES = [
  { key: 'common', name: 'Common', rate: 40 },
  { key: 'uncommon', name: 'Uncommon', rate: 25 },
  { key: 'rare', name: 'Rare', rate: 15 },
  { key: 'epic', name: 'Epic', rate: 8 },
  { key: 'legendary', name: 'Legendary', rate: 5 },
  { key: 'mythic', name: 'Mythic', rate: 3 },
  { key: 'ancient', name: 'Ancient', rate: 2 },
  { key: 'divine', name: 'Divine', rate: 1 },
  { key: 'cosmic', name: 'Cosmic', rate: 0.7 },
  { key: 'celestial', name: 'Celestial', rate: 0.3 },
];

const PUFFLE_UNIVERSE_TIERS = [
  { tier: 1, name: 'Basic Companion' },
  { tier: 2, name: 'Advanced Explorer' },
  { tier: 3, name: 'Elite Guardian' },
  { tier: 4, name: 'Master Hero' },
  { tier: 5, name: 'Ancient Champion' },
  { tier: 6, name: 'Cosmic Ascendant' },
  { tier: 7, name: 'Universal Guardian' },
  { tier: 8, name: 'Dimension Keeper' },
  { tier: 9, name: 'Reality Shaper' },
  { tier: 10, name: 'Sprite Deity' },
];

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
  const tier = PUFFLE_UNIVERSE_TIERS[PUFFLE_UNIVERSE_RARITIES.indexOf(rarity)];
  const egg = {
    key: `${type.key}-${rarity.key}-${finish}`,
    type: type.key,
    typeName: type.name,
    rarity: rarity.key,
    rarityName: rarity.name,
    tier: tier.tier,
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

/* The shelf, built on demand for the screen that counts it and the test that
   proves the coverage: 10 classes x 10 bands x 3 finishes = 300. */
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

/* What one of these eggs costs in Stardust. Rarer bands cost more, and the
   dearest band stops short of the premium apex eggs so this shelf stays a
   mid-game door rather than a second Master market. */
function puffleUniverseEggPrice(rarityKey) {
  const band = PUFFLE_UNIVERSE_RARITIES.find((row) => row.key === rarityKey) || PUFFLE_UNIVERSE_RARITIES[0];
  return Math.min(2600, Math.round(100 + 75 * (40 / band.rate)));
}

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
  const tier = PUFFLE_UNIVERSE_TIERS[Math.min(PUFFLE_UNIVERSE_TIERS.length - 1, rarityIndex)];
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
    tier: tier.tier,
    tierName: tier.name,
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

/* ---- The Millionfold Cosmos -------------------------------------------------
   A million bloodlines, ten thousand worlds and four hundred dishes, all minted
   from their number. 100 x 100 x 100 name tokens give exactly 1,000,000 distinct
   family names, so the population is a count rather than a table: nothing is
   stored, nothing repeats, and #999,999 is the same family on every device.
   Everything hangs off the same world the catalogue uses - the ten elements and
   the planets - so the cosmos reads like the Hollow instead of a second game. */

const PUFFLE_COSMOS_TOTAL = 1000000;
const PUFFLE_COSMOS_GALAXIES = 100;
const PUFFLE_COSMOS_WORLDS = 10000;
const PUFFLE_COSMOS_DISHES = 400;

const COSMOS_STEMS = ['Star', 'Moon', 'Nova', 'Void', 'Frost', 'Ember', 'Tide', 'Grove', 'Storm', 'Prism'];
const COSMOS_SUFFIX_A = ['', 'a', 'ion', 'is', 'yx', 'ora', 'ine', 'ath', 'ul', 'eth'];
/* B and C never take the empty suffix, so a family is never "Star Star Star":
   every position produces a different token and the three positions stay
   independent for the 100 x 100 x 100 = 1,000,000 count. */
const COSMOS_SUFFIX_B = ['en', 'ar', 'um', 'elle', 'oth', 'ix', 'une', 'ael', 'ys', 'or'];
const COSMOS_SUFFIX_C = ['ic', 'al', 'ine', 'or', 'ara', 'eon', 'ith', 'us', 'ym', 'ath'];

/* 100 tokens per position; three positions make the million. */
function cosmosTokens(suffixes) {
  const out = [];
  COSMOS_STEMS.forEach((stem) => suffixes.forEach((suffix) => out.push(stem + suffix)));
  return out;
}
const COSMOS_A = cosmosTokens(COSMOS_SUFFIX_A);
const COSMOS_B = cosmosTokens(COSMOS_SUFFIX_B);
const COSMOS_C = cosmosTokens(COSMOS_SUFFIX_C);

const COSMOS_ELEMENTS = ['star', 'moon', 'crystal', 'void', 'frost', 'ember', 'tide', 'grove', 'storm', 'prism'];
const COSMOS_ELEMENT_KIT = {
  star: 'cosmic', moon: 'mystic', crystal: 'elemental', void: 'cosmic', frost: 'elemental',
  ember: 'elemental', tide: 'elemental', grove: 'mystic', storm: 'elemental', prism: 'divine',
};
const COSMOS_PERSONALITIES = ['Curious', 'Fierce', 'Gentle', 'Proud', 'Sly', 'Loyal', 'Dreamy', 'Restless', 'Patient', 'Wild', 'Kind', 'Stubborn'];
const COSMOS_POWERS = ['Surge', 'Bloom', 'Ward', 'Storm', 'Halo', 'Rift', 'Chorus', 'Ember', 'Veil', 'Song'];
const COSMOS_DISH_BASES = ['Moonberry', 'Starfruit', 'Crystal', 'Ember', 'Tide', 'Grove', 'Storm', 'Prism', 'Void', 'Nova', 'Honey', 'Frost', 'Solar', 'Lunar', 'Comet', 'Dusk', 'Dawn', 'Mist', 'Coral', 'Amber'];
const COSMOS_DISH_STYLES = ['Tart', 'Pie', 'Stew', 'Sorbet', 'Broth', 'Cake', 'Roll', 'Jam', 'Fizz', 'Latte', 'Pudding', 'Skewer', 'Bun', 'Cream', 'Tea', 'Crisp', 'Muffin', 'Soup', 'Gelato', 'Toast'];
const COSMOS_DISH_KINDS = ['meal', 'drink', 'snack'];

const cosmosCache = new Map();
function cosmosMemo(key, build) {
  if (cosmosCache.has(key)) return cosmosCache.get(key);
  const value = build();
  cosmosCache.set(key, value);
  return value;
}

/* Every cosmos lookup accepts any integer and folds it into its own range; one
   helper keeps families, worlds, dishes and galaxies on the same rule. */
function cosmosIndex(id, size) {
  return (Math.max(1, Math.floor(Number(id) || 1)) - 1) % size;
}

function cosmosName(id) {
  const n = cosmosIndex(id, PUFFLE_COSMOS_TOTAL);
  const a = COSMOS_A[n % 100];
  const b = COSMOS_B[Math.floor(n / 100) % 100];
  const c = COSMOS_C[Math.floor(n / 10000) % 100];
  return `${a} ${b} ${c}`.trim();
}

function cosmosGalaxy(id) {
  const n = cosmosIndex(id, PUFFLE_COSMOS_GALAXIES);
  return { id: n + 1, name: `${COSMOS_A[n]} Spiral`, element: COSMOS_ELEMENTS[n % COSMOS_ELEMENTS.length] };
}

function cosmosWorld(id) {
  const n = cosmosIndex(id, PUFFLE_COSMOS_WORLDS);
  return cosmosMemo(`w${n}`, () => {
    const galaxy = cosmosGalaxy(Math.floor(n / 100) + 1);
    const planet = `${COSMOS_B[n % 100].trim() || 'Quiet'} ${['Reach', 'Deep', 'Haven', 'Drift', 'Cradle'][n % 5]}`;
    return {
      id: n + 1,
      name: planet,
      galaxy: galaxy.name,
      galaxyId: galaxy.id,
      element: COSMOS_ELEMENTS[n % COSMOS_ELEMENTS.length],
      /* Every world feeds its visitors: one meal, one drink, one snack. */
      /* Built inline rather than through cosmosDish, which reaches for a world
         of its own - a meal must never recurse back into cosmosWorld. */
      meal: `${COSMOS_DISH_BASES[n % 20]} ${COSMOS_DISH_STYLES[(n * 3) % 20]}`,
      drink: `${COSMOS_A[(n * 3) % 100]} Fizz`,
      snack: `${COSMOS_DISH_BASES[n % 20]} Crisp`,
    };
  });
}

function cosmosDish(id) {
  const n = cosmosIndex(id, PUFFLE_COSMOS_DISHES);
  return cosmosMemo(`d${n}`, () => {
    const base = COSMOS_DISH_BASES[n % COSMOS_DISH_BASES.length];
    const style = COSMOS_DISH_STYLES[Math.floor(n / 20) % COSMOS_DISH_STYLES.length];
    const kind = COSMOS_DISH_KINDS[n % COSMOS_DISH_KINDS.length];
    const world = cosmosWorld((n * 37) + 1);
    return { id: n + 1, name: `${base} ${style}`, kind, world: world.name, galaxy: world.galaxy };
  });
}

function cosmosFamily(id) {
  const n = cosmosIndex(id, PUFFLE_COSMOS_TOTAL);
  return cosmosMemo(`f${n}`, () => {
    const seed = puffleUniverseHash(n + 1);
    const element = COSMOS_ELEMENTS[n % COSMOS_ELEMENTS.length];
    const world = cosmosWorld(n + 1);
    const personality = COSMOS_PERSONALITIES[seed % COSMOS_PERSONALITIES.length];
    const power = `${COSMOS_STEMS[seed % 10]} ${COSMOS_POWERS[(seed >>> 4) % COSMOS_POWERS.length]}`;
    const name = cosmosName(n + 1);
    return {
      id: n + 1,
      number: '#' + String(n + 1).padStart(7, '0'),
      name,
      element,
      kit: COSMOS_ELEMENT_KIT[element],
      world: world.name,
      galaxy: world.galaxy,
      personality,
      likes: [PUFFLE_UNIVERSE_LIKES[seed % 10], PUFFLE_UNIVERSE_LIKES[(seed >>> 5) % 10]],
      dislikes: [PUFFLE_UNIVERSE_DISLIKES[(seed >>> 9) % 10]],
      power,
      lore: `The ${name} bloodline keeps ${world.name} in the ${world.galaxy} and answers only to the ${personality.toLowerCase()} ones. Its ${power} is strongest on the day its star passes the Hollow.`,
      /* A bloodline is the family and its power; two overlapping bloodlines
         therefore always share an ancestor. */
      bloodline: `${name} · ${power}`,
    };
  });
}

/* A power is a function of both families, so the same pair always answers the
   same way and no combination is ever stored. */
function cosmosPower(aId, bId) {
  const a = cosmosFamily(aId);
  const b = cosmosFamily(bId);
  const seed = puffleUniverseHash(a.id * 7919 + b.id);
  const name = `${a.element[0].toUpperCase()}${a.element.slice(1)}${b.element} ${COSMOS_POWERS[seed % COSMOS_POWERS.length]}`;
  return {
    name,
    of: [a.name, b.name],
    elements: [a.element, b.element],
    kind: `Fusion of ${a.power} and ${b.power}`,
    lore: `${name} appears only where the ${a.name} and ${b.name} bloodlines meet, and it fades the moment either family forgets the other.`,
  };
}

/* Favourites move with the calendar: the same species prefers a different dish
   each day of the cycle, and every id walks the menu at its own offset. */
function cosmosFavourite(id, tick = null) {
  const day = tick === null || tick === undefined
    ? Math.floor(Date.now() / 86400000)
    : Math.floor(Number(tick) || 0);
  const n = cosmosIndex(id, PUFFLE_COSMOS_TOTAL);
  const dish = cosmosDish(((n * 13) + day * 29) % PUFFLE_COSMOS_DISHES);
  return { day, dish: dish.name, kind: dish.kind, world: dish.world };
}

function cosmosCounts() {
  return {
    families: PUFFLE_COSMOS_TOTAL,
    worlds: PUFFLE_COSMOS_WORLDS,
    galaxies: PUFFLE_COSMOS_GALAXIES,
    dishes: PUFFLE_COSMOS_DISHES,
    bloodlines: PUFFLE_COSMOS_TOTAL,
    kingdoms: PUFFLE_COSMOS_TOTAL,
    types: COSMOS_ELEMENTS.length * COSMOS_PERSONALITIES.length,
  };
}

/* ---- The Puffle Ages --------------------------------------------------------
   The growth ladder from the design brief: 25 ages (Spark through the Millionth-
   Age Sovereigns), then the secret evolutions from Prime Puff to First Puff, and
   a scalable Ultra-Ascended rank beyond First Puff so the ladder can hold the
   millions of ranks the setting describes without listing them.

   Ages are data; a level looks one up. `unique` marks an age the world may hold
   only once (First Puff), and `puffleAgeFor` never returns it. */

const PUFFLE_AGE_GROUPS = ['Basic', 'Ancient', 'Mythic', 'Legendary', 'Ascension', 'Secret', 'Divine'];

const PUFFLE_AGES = [
  /* Early ages */
  ['Spark', 0, 1, 'Basic', 'Tiny Glow', ['Emits light in dark areas', 'Reveals hidden seeds']],
  ['Pufflet', 2, 10, 'Basic', 'Curious Bounce', ['Jumps over small obstacles', 'Finds extra collectibles']],
  ['Sproutpuff', 11, 50, 'Basic', 'Green Thumb', ['Plants flowers instantly', 'Speeds up crop growth']],
  ['Young Puffle', 51, 100, 'Basic', 'Swift Dash', ['20% faster movement', 'Reduced stamina use']],
  ['Puffle', 101, 200, 'Basic', 'Resource Sense', ['Highlights nearby crafting materials', 'Better gathering yields']],
  ['Bloompuff', 201, 500, 'Basic', "Nature's Blessing", ['Flowers bloom around them', 'Allies regenerate energy']],
  ['Grandpuff', 501, 1000, 'Basic', 'Wise Guidance', ['Grants XP bonuses', 'Unlocks mentoring quests']],
  /* Ancient ages */
  ['Starpuff', 1001, 5000, 'Ancient', 'Falling Star', ['Reveals treasures', 'Summons starlight']],
  ['Ancient Puff', 5001, 8999, 'Ancient', 'Ancient Memory', ['Reveals hidden ruins', 'Finds forgotten artifacts']],
  ['Eternal Puff', 9000, 14999, 'Ancient', 'Timeless Spirit', ['Ages slowly', 'Removes status effects']],
  /* Mythic ages */
  ['Celestial Puff', 15000, 24999, 'Mythic', 'Celestial Wings', ['Temporary flight', 'Access sky islands']],
  ['Astral Puff', 25000, 49999, 'Mythic', 'Astral Projection', ['Explore remotely', 'Scout distant locations']],
  ['Void Puff', 50000, 99999, 'Mythic', 'Shadow Slip', ['Pass through barriers', 'Teleport short distances']],
  ['Genesis Puff', 100000, 249999, 'Mythic', 'Life Seed', ['Instantly create trees', 'Restore nature']],
  /* Legendary ages */
  ['Epoch Puff', 250000, 499999, 'Legendary', 'Time Echo', ['View area history', 'Reveal past events']],
  ['Infinity Puff', 500000, 999999, 'Legendary', 'Endless Energy', ['Unlimited sprint', 'Infinite stamina bursts']],
  /* Millionth-age ascensions */
  ['Origin Puff', 1000000, 1999999, 'Ascension', 'Creation Touch', ['Instantly crafts basic items', 'Reveals hidden resources']],
  ['Forest Sovereign', 2000000, 2999999, 'Ascension', 'Forest Birth', ['Creates forests instantly', 'Summons woodland companions']],
  ['River Sovereign', 3000000, 3999999, 'Ascension', 'Living Waters', ['Creates rivers and lakes', 'Controls water flow']],
  ['Mountain Sovereign', 4000000, 4999999, 'Ascension', 'Earthrise', ['Raises hills and mountains', 'Uncovers rare minerals']],
  ['Storm Sovereign', 5000000, 5999999, 'Ascension', 'Tempest Crown', ['Controls rain and lightning', 'Accelerates crop growth']],
  ['Season Sovereign', 6000000, 6999999, 'Ascension', 'Wheel of Seasons', ['Changes seasons at will', 'Unlocks seasonal events']],
  ['Sky Sovereign', 7000000, 7999999, 'Ascension', 'Kingdom of Clouds', ['Permanent flight', 'Creates floating islands']],
  ['Star Sovereign', 8000000, 8999999, 'Ascension', 'Constellation Command', ['Commands constellations', 'Calls meteor showers']],
  ['Galaxy Sovereign', 9000000, 9999999, 'Ascension', 'Realm Gateway', ['Opens portals between realms', 'Summons cosmic creatures']],
  /* Secret evolutions */
  ['Prime Puff', 10000000, 19999999, 'Secret', 'Prime Knowledge', ['Doubles village prosperity', 'Enhances all nearby Puffles']],
  ['Nebula Puff', 20000000, 29999999, 'Secret', 'Star Forge', ['Creates stars', 'Generates stardust resources']],
  ['Constellation Puff', 30000000, 39999999, 'Secret', 'Celestial Mapping', ['Rewrites star patterns', 'Unlocks celestial quests']],
  ['Black Hole Puff', 40000000, 49999999, 'Secret', 'Singularity Core', ['Compresses resources into rare materials', 'Teleports instantly']],
  ['Supernova Puff', 50000000, 99999999, 'Secret', 'Stellar Burst', ['Massive power burst', 'Instantly restores damaged biomes']],
  ['Omni Puff', 100000000, 999999999, 'Secret', 'Omnivision', ['Reveals everything on the map', 'Unlimited realm travel']],
  ['Cosmos Puff', 1000000000, 9999999999, 'Secret', 'Galaxy Creation', ['Creates galaxies', 'Generates star systems']],
  ['Dream Puff', 10000000000, 99999999999, 'Secret', 'Dreamwalk', ['Creates dream worlds', 'Shapes imagination realms']],
  ['Mythic Puff', 100000000000, 999999999999, 'Secret', 'Legend Awakening', ['Summons legendary beings', 'Doubles all stats']],
  ['Creator Puff', 1000000000000, 9999999999999, 'Secret', 'World Builder', ['Creates entire worlds from nothing', 'Generates species and biomes']],
  ['Sprite Hollow Guardian', 10000000000000, 99999999999999, 'Secret', 'Eternal Protection', ['Protects all realms simultaneously', 'Prevents disasters']],
  ['Worldheart Puff', 100000000000000, 999999999999999, 'Secret', 'Heart of Creation', ['Powers every magical source in Sprite Hollow', 'Restores dying worlds']],
  ['Multiverse Puff', 1000000000000000, 9999999999999999, 'Secret', 'Infinite Paths', ['Creates alternate universes', 'Travels between realities']],
  ['Infinity Puff Supreme', 10000000000000000, 99999999999999999, 'Secret', 'Infinite Existence', ['Exists in every universe', 'Uses powers simultaneously']],
  /* The one-of-a-kind age */
  ['First Puff', null, null, 'Divine', 'Origin of All', [
    'Possesses every previous ability',
    'Controls time, space, life, weather, dreams, stars and creation',
    'Revives entire worlds instantly',
    'Creates or removes realms',
    'Summons Ancient Spirits',
    'Unlocks Origin Hollow',
    'Passive 100% luck',
    'Passive friendship with all creatures',
    'Reality manipulation',
    'Cosmic resurrection',
    'Sprite Hollow Reborn prestige ability',
  ], true],
].map(([name, min, max, group, ability, effects, unique], index) => ({
  index: index + 1,
  key: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  name,
  min,
  max,
  group,
  ability,
  effects,
  unique: !!unique,
  band: min === null ? 'Age unknown' : `${puffleAgeNumber(min)}+`,
}));

/* Bands read from one age's floor to the next age's floor ("1M–2M"), which keeps
   them exact even at quadrillion scale where max - 1 is not representable. */
PUFFLE_AGES.forEach((age, index) => {
  if (age.unique || age.min === null) return;
  const next = PUFFLE_AGES[index + 1];
  age.band = next && next.min !== null && !next.unique
    ? `${puffleAgeNumber(age.min)}–${puffleAgeNumber(next.min <= 1e15 ? next.min - 1 : next.min)}`
    : `${puffleAgeNumber(age.min)}–${puffleAgeNumber(age.max)}`;
});

function puffleAgeUnit(n, size, suffix) {
  return `${parseFloat((n / size).toFixed(1))}${suffix}`;
}

function puffleAgeNumber(value) {
  const n = Number(value) || 0;
  if (n >= 1e21) return `10^${Math.round(Math.log10(n))}`;
  if (n >= 1e18) return puffleAgeUnit(n, 1e18, 'Qi');
  if (n >= 1e15) return puffleAgeUnit(n, 1e15, 'Q');
  if (n >= 1e12) return puffleAgeUnit(n, 1e12, 'T');
  if (n >= 1e9) return puffleAgeUnit(n, 1e9, 'B');
  if (n >= 1e6) return puffleAgeUnit(n, 1e6, 'M');
  if (n >= 1000) return n.toLocaleString('en-US');
  return String(n);
}

/* Age by level: the last band the level has reached. The First Puff has no band,
   so it is never returned here - it is the one-of-a-kind age. */
function puffleAgeFor(level) {
  const n = Math.max(0, Math.floor(Number(level) || 0));
  let found = PUFFLE_AGES[0];
  PUFFLE_AGES.forEach((age) => {
    if (age.unique || age.min === null) return;
    if (n >= age.min) found = age;
  });
  return found;
}

/* ---- Ultra-Ascended ranks beyond First Puff --------------------------------
   The setting keeps climbing after the First Puff: rank 26 is 2nd Puff, rank 27
   the 3rd, up to rank 9,000,024 (the Last Puff). Ranks are not stored, only
   computed, and each carries the same +1% per rank bonus rule. */
const PUFFLE_ULTRA_FIRST = 26;
const PUFFLE_ULTRA_LAST = 9000024;
const PUFFLE_ULTRA_STEP_YEARS = 1e17; /* one rank per 100 quadrillion years */
const PUFFLE_CREATION_TIERS = ['Forest Creator', 'River Creator', 'Mountain Creator', 'Sky Creator', 'Star Creator', 'Galaxy Creator', 'Universe Creator', 'Multiverse Creator', 'Sprite Hollow Architect'];
const PUFFLE_SMALL_ORDINALS = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth'];

function puffleOrdinal(n) {
  const value = Math.max(1, Math.floor(Number(n) || 1));
  if (value < PUFFLE_SMALL_ORDINALS.length) return PUFFLE_SMALL_ORDINALS[value];
  const rest = value % 100;
  const suffix = rest >= 11 && rest <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[value % 10] || 'th');
  return `${value.toLocaleString('en-US')}${suffix}`;
}

function puffleUltraRank(rank) {
  const r = Math.max(PUFFLE_ULTRA_FIRST, Math.min(PUFFLE_ULTRA_LAST, Math.floor(Number(rank) || PUFFLE_ULTRA_FIRST)));
  const step = r - (PUFFLE_ULTRA_FIRST - 1); /* 1st ultra = rank 26 */
  const years = 1e17 * step;
  return {
    rank: r,
    name: r === PUFFLE_ULTRA_LAST ? 'The Last Puff' : `${puffleOrdinal(step + 1)} Puff`,
    years,
    band: `${puffleAgeNumber(years)}+`,
    bonuses: {
      luck: step,
      friendship: step,
      harvest: step,
      speed: step,
      abilityPoints: step,
    },
    unlocks: {
      aura: r % 100 === 0,
      biome: r % 1000 === 0,
      weather: r % 10000 === 0,
      realm: r % 100000 === 0,
      creationTier: r % 1000000 === 0 ? PUFFLE_CREATION_TIERS[Math.min(PUFFLE_CREATION_TIERS.length - 1, Math.floor(r / 1000000) - 1)] : null,
    },
  };
}

if (typeof window !== 'undefined') {
  window.PUFFLE_UNIVERSE = {
    total: PUFFLE_UNIVERSE_TOTAL,
    families: PUFFLE_UNIVERSE_FAMILIES,
    rarities: PUFFLE_UNIVERSE_RARITIES,
    eggVariants: PUFFLE_UNIVERSE_EGG_VARIANTS,
    eggMarks: PUFFLE_UNIVERSE_EGG_MARKS,
    eggs: puffleUniverseEggMatrix,
    egg: puffleUniverseEgg,
    eggPrice: puffleUniverseEggPrice,
    kingdomEgg: puffleUniverseKingdomEgg,
    tiers: PUFFLE_UNIVERSE_TIERS,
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
    ages: PUFFLE_AGES,
    ageFor: puffleAgeFor,
    ageGroups: PUFFLE_AGE_GROUPS,
    ultraRank: puffleUltraRank,
    ultraFirst: PUFFLE_ULTRA_FIRST,
    ultraLast: PUFFLE_ULTRA_LAST,
    creationTiers: PUFFLE_CREATION_TIERS,
    cosmos: {
      counts: cosmosCounts,
      family: cosmosFamily,
      world: cosmosWorld,
      galaxy: cosmosGalaxy,
      dish: cosmosDish,
      power: cosmosPower,
      favourite: cosmosFavourite,
      elements: COSMOS_ELEMENTS,
      personalities: COSMOS_PERSONALITIES,
      kinds: COSMOS_DISH_KINDS,
    },
  };
}
