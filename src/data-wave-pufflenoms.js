/* The Pufflenoms — Sprite Hollow's celestial sprite beasts.

   Round, cloud-soft, born from Dream Seeds inside the Hollow Tree of Spirits.
   One table carries the whole family: every Pufflenom names its tier, its
   signature ability and three effects, its passive, its favourite dish, toy and
   games, and the environment it roams. Registration turns each row into a real
   species across all twelve collection tiers, a hatched egg, a codex entry and
   a family member, then hangs the world, the kingdoms and the rainbow egg off
   the same registry so the wiki reads one source.

   Every Pufflenom can be seen in all ten finishes; the tints are shared, so a
   colourway costs one swatch rather than a second species row. */

const PUFFLENOM_TIERS = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'ultra', 'secret', 'ancient', 'celestial', 'creator', 'divine'];

const PUFFLENOM_FINISHES = [
  '#FFE9A8', '#FFF4F8', '#C7B6FF', '#BFEFFF', '#FFB066',
  '#B9F5C6', '#D9D2FF', '#9AE6C4', '#FFC0D0', '#FFFFFF',
];

/* key, name, icon, tier index, ability, effect 1, effect 2, effect 3,
   passive, passive text, dish, toy, game 1, game 2, environment, tint. */
const PUFFLENOM_ROWS = [
  ['leaf', 'Leaf Pufflenom', '🍃', 0, 'Nature Touch', 'Grows flowers', 'Heals small plants', 'Reveals hidden paths', 'Garden Heart', 'Garden chores pay +2 coins.', 'Honeycomb Cake', 'Leaf Rattle', 'Petal Pop', 'Sprout Hunt', 'grove', '#8FD86B'],
  ['cloud', 'Cloud Pufflenom', '☁️', 1, 'Float Burst', 'Temporary flight', 'Slow falling', 'Creates cloud platforms', 'Soft Landing', 'Joy fades 3% slower.', 'Cloud Cupcake', 'Cloud Ball', 'Cloud Hop', 'Sky Tag', 'dream', '#BFE3FF'],
  ['dew', 'Dew Pufflenom', '💧', 2, 'Water Blessing', 'Creates healing droplets', 'Summons rain', 'Cleanses one debuff', 'Morning Dew', 'Baths restore +4 joy.', 'Moon Berry', 'Dew Bead', 'Drop Catch', 'Rain Dance', 'tide', '#7FD8FF'],
  ['ember', 'Ember Pufflenom', '🔥', 2, 'Flame Puff', 'Launches fireballs', 'Warms allies', 'Melts frozen objects', 'Hearth Warmth', 'Night care pays +2 coins.', 'Honeycomb Cake', 'Ember Pebble', 'Cinder Toss', 'Lava Leap', 'ember', '#FF9A5C'],
  ['storm', 'Storm Pufflenom', '⚡', 3, 'Spark Dash', 'Electric attacks', 'Super speed', 'Chain lightning', 'Live Wire', 'Tasks pay +2 coins.', 'Cloud Cupcake', 'Static Ball', 'Bolt Run', 'Charge Tag', 'volt', '#FFE45C'],
  ['frost', 'Frost Pufflenom', '❄️', 3, 'Crystal Breath', 'Freezes enemies', 'Builds ice bridges', 'Raises a snow shield', 'Rime Coat', 'Joy fades 4% slower.', 'Moon Berry', 'Snow Globe', 'Ice Slide', 'Freeze Tag', 'frost', '#BFEFFF'],
  ['moon', 'Moon Pufflenom', '🌙', 3, 'Lunar Blessing', 'Night vision', 'Spirit detection', 'Sleep magic', 'Moon Nap', 'Naps restore more energy.', 'Cloud Cupcake', 'Moon Pillow', 'Sleepy Stack', 'Star Count', 'night', '#D9D2FF'],
  ['rainbow', 'Rainbow Pufflenom', '🌈', 4, 'Prism Aura', 'Buffs nearby allies', 'Light attacks', 'Rainbow shields', 'Prism Coat', 'Gifts arrive 8% sooner.', 'Honeycomb Cake', 'Prism Ball', 'Color Match', 'Rainbow Run', 'starlit', '#FFFFFF'],
  ['star', 'Star Pufflenom', '🌟', 4, 'Comet Rush', 'Meteor strikes', 'Star energy blasts', 'Speed boost', 'Starshine', 'Check-ins pay +3 coins.', 'Moon Berry', 'Star Marble', 'Constellation Match', 'Orbit Hop', 'starlit', '#FFE9A8'],
  ['dragon', 'Dragon Pufflenom', '🐉', 4, 'Ancient Roar', 'Summons dragons', 'Flight', 'Fire storms', 'Wyrm Blood', 'Bond builds faster.', 'Honeycomb Cake', 'Dragon Scale', 'Treasure Trail', 'Wing Race', 'ember', '#FF7A3C'],
  ['hollow', 'Hollow Pufflenom', '👻', 5, 'Spirit Walk', 'Phases through walls', 'Invisibility', 'Soul healing', 'Quiet Spirit', 'Joy fades 5% slower.', 'Cloud Cupcake', 'Spirit Bell', 'Hide And Sneak', 'Echo Hunt', 'dusk', '#9AE6C4'],
  ['galaxy', 'Galaxy Pufflenom', '🌌', 5, 'Cosmic Control', 'Gravity manipulation', 'Teleportation', 'Summons constellations', 'Orbit', 'All care stats 4% higher.', 'Moon Berry', 'Galaxy Orb', 'Orbit Hop', 'Constellation Match', 'starlit', '#8FB4FF'],
  ['chrono', 'Chrono Pufflenom', '⏳', 5, 'Time Weave', 'Pauses time', 'Reverses small events', 'Fast-forwards growth', 'Second Wind', 'XP gains 6% faster.', 'Honeycomb Cake', 'Hourglass', 'Sleepy Stack', 'Bolt Run', 'crystal', '#E8D5FF'],
  ['nova', 'Nova Pufflenom', '🌠', 6, 'Supernova Burst', 'Massive area attack', 'Light manipulation', 'Energy wings', 'Bright Core', 'Tasks pay +3 coins.', 'Cloud Cupcake', 'Nova Spark', 'Meteor Dodge', 'Orbit Hop', 'starlit', '#FF9EE0'],
  ['royal', 'Royal Pufflenom', '👑', 7, 'Kingdom Blessing', 'Commands all Pufflenom families', 'Team-wide buffs', 'Summons royal guardians', 'Crown Bond', 'Check-ins pay +4 coins.', 'Honeycomb Cake', 'Royal Sceptre', 'Court Procession', 'Crown Keep', 'grove', '#FFD86B'],
  ['wisp', 'Wisp Pufflenom', '🕯️', 8, 'Dream Glow', 'Illuminates the dark', 'Guides lost spirits', 'Warms the cold', 'Kind Light', 'Joy fades 6% slower.', 'Moon Berry', 'Wisp Lantern', 'Lantern Walk', 'Glow Trail', 'dream', '#FFE9A8'],
  ['infinity', 'Infinity Pufflenom', '✨', 9, 'Infinity Song', 'Reality bending', 'Dimension travel', 'Element mastery', 'Eternal Bond', 'Every care stat +5%.', 'Cloud Cupcake', 'Infinity Loop', 'Endless Run', 'Dream Dive', 'starlit', '#FFFFFF'],
  ['genesis', 'Genesis Pufflenom', '🌱', 10, 'Seed of Genesis', 'Creates new species', 'Ultimate healing', 'Weather control', 'First Seed', 'Gifts arrive 10% sooner.', 'Honeycomb Cake', 'Seed of Dreams', 'Garden Grow', 'Petal Pop', 'bloom', '#C9FFD6'],
  ['puffleking', 'The Great Puffleking', '👑', 11, 'Sprite Hollow Genesis', 'Summons every Pufflenom family', 'Heals entire regions', 'Opens Dream Portals', 'Guardian Of The Hollow Tree', 'All care stats +8% and every game pays +4 coins.', 'Honeycomb Cake', 'Golden Crown', 'Coronation', 'Court Procession', 'starlit', '#FFB0E0'],
];

/* One palette per tier; a species tints its tier's palette toward its own hue. */
const PUFFLENOM_PALETTES = [
  ['#BDF0C8', '#F2FFF4', '#2F6B3A', '#FFE9A0'],
  ['#BFE3FF', '#F0FAFF', '#2A4E73', '#CBE9FF'],
  ['#FFC08A', '#FFF0E0', '#8C3E12', '#FFD76B'],
  ['#C7B6FF', '#F2EDFF', '#4A2B7A', '#B9F5C6'],
  ['#FFD86B', '#FFF7D6', '#7A5100', '#FF9ED2'],
  ['#8FE3FF', '#E6FBFF', '#124E66', '#FFE1F5'],
  ['#FF9EE0', '#FFE9F7', '#7A1B52', '#B9A8FF'],
  ['#9AE6C4', '#E8FFF5', '#14584A', '#FFE9A8'],
  ['#C9B08A', '#F5EBDA', '#5A3E1E', '#7DDC8F'],
  ['#9FB8FF', '#EAF0FF', '#1B2A66', '#FFE9A8'],
  ['#E8D5FF', '#FBF5FF', '#3B1A66', '#FFFFFF'],
  ['#FFE9A8', '#FFF9E0', '#7A5A00', '#FFB0E0'],
];

const PUFFLENOM_ENVIRONMENTS = [
  ['Hollow Tree of Spirits', 'The first Dream Seed grew in its roots and the Heart of the Hollow still beats here.', 'temperate', 'spring', 'Hollow Tree Court', '🌳'],
  ['Dream Seed Grove', 'Seedlings drift on warm air and hatch when a keeper laughs.', 'temperate', 'spring', 'Hollow Tree Court', '🌱'],
  ['Cloudmilk Meadows', 'Marshmallow grass, floating cloud platforms and slow warm rain.', 'highland', 'summer', 'Cloudmilk Keep', '☁️'],
  ['Dewdrop Falls', 'Water that heals on contact and falls upward at dusk.', 'coastal', 'monsoon', 'Cloudmilk Keep', '💧'],
  ['Emberpetal Ridge', 'Warm stone under drifts of glowing petals; the ash smells of cinnamon.', 'volcanic', 'emberfall', 'Emberpetal Caldera', '🔥'],
  ['Stormlace Cliffs', 'Chain lightning stitched between clouds, and a wind that tastes of ozone.', 'highland', 'monsoon', 'Cloudmilk Keep', '⚡'],
  ['Frostbloom Tundra', 'Snow that grows flowers when it thaws, and ice bridges that hold for a season.', 'tundra', 'winter', 'Moonlit Orchard', '❄️'],
  ['Moonlit Orchard', 'Fruit that only ripens under the moon; spirits come to visit the trees.', 'temperate', 'harvestmoon', 'Moonlit Orchard', '🌙'],
  ['Starfall Citadel', 'The celestial court, built where the meteors land and the sky stays open.', 'clockwork', 'starfall', 'Starfall Citadel', '🌠'],
];

const PUFFLENOM_KINGDOMS = [
  ['Hollow Tree Court', 'The heartland: the Tree, the Seed Grove, and every keeper who hatches a Pufflenom.'],
  ['Cloudmilk Keep', 'Sky pastures and rain terraces, ruled by the Cloud and Dew families.'],
  ['Emberpetal Caldera', 'Warm stone gardens where Ember and Dragon Pufflenoms keep the forges lit.'],
  ['Moonlit Orchard', 'The night kingdom of Moon, Frost and Wisp Pufflenoms, lit by spirits.'],
  ['Starfall Citadel', 'The celestial court of Star, Galaxy, Infinity and the Great Puffleking.'],
];

const PUFFLENOM_ENDGAME = {
  name: 'The Great Puffleking',
  title: 'Guardian of the Hollow Tree',
  rarity: 'Divine Eternal',
  icon: '👑',
  appearance: ['Giant fluffy sphere', 'Floating golden crown', 'Rainbow fur', 'Galaxy eyes', 'Celestial wings', 'Spirit halo'],
  skills: ['Create new species', 'Summon every Pufflenom family', 'Heal entire regions', 'Open Dream Portals', 'Command elemental spirits', 'Protect Sprite Hollow from darkness'],
  ability: 'Sprite Hollow Genesis',
};

const PUFFLENOM_SPECIES_META = PUFFLENOM_ROWS.map(([suffix, name, icon, tierIndex, ability, effectA, effectB, effectC, passive, passiveText, dish, toy, gameA, gameB, scene, tint]) => ({
  key: `pn_${suffix}`,
  suffix,
  name,
  icon,
  tierIndex,
  tier: PUFFLENOM_TIERS[tierIndex] || 'common',
  ability,
  effects: [effectA, effectB, effectC],
  passive,
  passiveText,
  dish,
  toy,
  games: [gameA, gameB],
  environment: scene,
  tint,
}));

(function registerPufflenoms() {
  if (typeof ELEMENTS === 'undefined' || !ELEMENTS) return;
  const slug = pocketSlug;
  const tierLabels = ['Common', 'Rare', 'Epic', 'Legendary', 'Mythic', 'Ultimate Celestial'];
  const keys = [];
  PUFFLENOM_SPECIES_META.forEach((species, index) => {
    const { suffix, name, icon, tierIndex, tier, ability, effects, passive, passiveText, dish, toy, games, environment, tint } = species;
    const palette = PUFFLENOM_PALETTES[tierIndex] || PUFFLENOM_PALETTES[0];
    const lift = 0.3 + (index % 4) * 0.04;
    const key = pocketRegisterSpecies({
      key: species.key,
      name,
      tier,
      palette: [
        pocketMix(palette[0], tint, lift),
        pocketMix(palette[1], tint, lift / 2),
        pocketMix(palette[2], '#000000', lift / 3),
        pocketMix(palette[3], tint, lift),
      ],
      trait: `${icon} Pufflenom — ${passive}: ${passiveText}`,
      blurb: `A ${name} from the Hollow Tree of Spirits: round, cloud-soft, and born from a Dream Seed. ${ability} is its signature gift.`,
      greeting: 'You smell like a Dream Seed. I am going to follow you home now.',
      likes: dish,
      parentTypes: ['Pufflenoms', 'Celestial Sprite Beasts'],
      catalogType: `Pufflenom · ${tierLabels[Math.min(5, Math.floor(tierIndex / 2))]} tier`,
      abilities: [`pn_${slug(ability)}`, `pn_passive_${suffix}`],
      gene: { name: passive, icon, desc: passiveText, effect: { petBond: Number((1.01 + tierIndex * 0.001).toFixed(3)) } },
      titan: `Pufflenom Titan ${name.replace(' Pufflenom', '')}`,
      price: 80 + tierIndex * 95 + (index % 3) * 5,
      nameStart: [...new Set([name.split(' ')[0], 'Pufflenom', 'Puffle', 'Nom'])],
      scenes: [environment],
    });
    keys.push(key);
  });

  pocketRegisterFamilyGroup({ id: 'pufflenoms', label: 'Pufflenoms', flag: 'pufflenom', species: keys });
  pocketRegisterCollectionWave({
    key: 'pufflenoms',
    family: 'pufflenoms',
    icon: '🧸',
    group: 'Pufflenoms',
    note: 'Dream Seed sprites from the Hollow Tree of Spirits, common through Great Puffleking.',
  });

  /* The Rainbow Egg: a Dream Egg that shifts through every colour. It joins
     EGG_TIERS and EGG_KEYS so the Nest shelf draws it with every other shell. */
  pocketRegisterEggShell('rainbow', {
    name: 'Rainbow Egg',
    price: 320,
    emoji: '🌈',
    desc: 'A Dream Egg shell that shifts through every colour. Always hatches a Legendary or Mythic Pufflenom.',
    mutation: 0.6,
    gen: 2,
    pool: 'pufflenom',
  });
})();

/* Pufflenom abilities: one signature and one passive per species. They load
   after ABILITY_KEYS was captured, so the random breed pool never re-rolls an
   older sprite onto them. */
const PUFFLENOM_ABILITY_ROWS = (() => {
  const rows = {};
  PUFFLENOM_SPECIES_META.forEach((species) => {
    const { suffix, icon, tierIndex, ability, effects, passive, passiveText } = species;
    rows[`pn_${pocketSlug(ability)}`] = {
      name: ability,
      icon,
      blurb: `${ability} — ${effects[0].toLowerCase()}, ${effects[1].toLowerCase()}, and ${effects[2].toLowerCase()}.`,
      mods: { xpMod: Number((1.01 + tierIndex * 0.002).toFixed(3)) },
      effect: {},
      speciesOnly: true,
    };
    rows[`pn_passive_${suffix}`] = {
      name: passive,
      icon,
      blurb: passiveText,
      mods: { bondMod: 1.01 },
      effect: {},
      speciesOnly: true,
    };
  });
  return rows;
})();

const PUFFLENOMS = {
  blurb: 'Round, fluffy, squishy Dream Seed creatures born inside the Hollow Tree of Spirits. Nineteen Pufflenom forms crown a family that runs from the leafy commons to the Great Puffleking.',
  species: PUFFLENOM_SPECIES_META.map(({ key, name, icon, tier, ability, effects, passive, passiveText, dish, toy, games, environment, tint }) => ({
    key, name, icon, tier, ability, effects, passive, passiveText, dish, toy, games, environment, tint,
  })),
  finishes: PUFFLENOM_FINISHES.slice(),
  environments: PUFFLENOM_ENVIRONMENTS.map(([name, blurb, climate, season, kingdom, icon]) => ({ name, blurb, climate, season, kingdom, icon })),
  kingdoms: PUFFLENOM_KINGDOMS.map(([name, blurb]) => ({ name, blurb })),
  rainbowEgg: (typeof EGG_TIERS !== 'undefined' && EGG_TIERS && EGG_TIERS.rainbow) || null,
  endgame: PUFFLENOM_ENDGAME,
  speciesCount: PUFFLENOM_SPECIES_META.length,
  variantCount: PUFFLENOM_SPECIES_META.length * PUFFLENOM_FINISHES.length,
};

/* Signatures and passives join the shared table after ABILITY_KEYS was taken,
   exactly like the Morty's Pocket wave, so no older breed is re-rolled. */
pocketRegisterAbilities(PUFFLENOM_ABILITY_ROWS);
pocketHydrateBreeds();

if (typeof window !== 'undefined') window.PUFFLENOMS = PUFFLENOMS;
