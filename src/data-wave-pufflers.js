/* The Pufflers — Sprite Hollow's own companion families.

   Nine elemental families, each with a seven-tier ladder from Baby to Celestial
   Ascendant. Every rung is a real species: a type egg, a breed with gameplay
   perks, a family-scoped gene, a pantry favourite, a home world and a stage in
   its family's evolution chain. The six mythic Pufflers crown their home
   families rather than sitting in a separate roster.

   Worlds are the Hollow's existing habitats under their Puffler names, so a
   Puffler lands in a place the rest of the game already paints. */

const PUFFLER_TIERS = [
  ['Baby Puffler', 'common', 70, 'Bounce'],
  ['Adventurer Puffler', 'uncommon', 150, 'Dash'],
  ['Hero Puffler', 'rare', 260, 'Element Blast'],
  ['Master Puffler', 'epic', 400, 'Summon'],
  ['Legend Puffler', 'legendary', 560, 'Element Fusion'],
  ['Ancient Guardian', 'mythic', 740, 'Realm Shift'],
  ['Celestial Ascendant', 'celestial', 950, 'Star Creation'],
];

/* Shared across every family, exactly as the colour chart describes them. */
const PUFFLER_VARIANTS = {
  common: ['Green', 'Blue', 'Yellow', 'Red'],
  uncommon: ['Pink', 'Purple', 'Orange', 'Silver'],
  rare: ['Crystal', 'Jungle', 'Frost', 'Shadow'],
  epic: ['Galaxy', 'Lava', 'Phantom', 'Storm King'],
  legendary: ['Celestial', 'Dream', 'Chrono', 'Void'],
  mythic: ['Infinity', 'Creator', 'Spirit Guardian'],
};

/* id, name, icon, home world, scene, evolution family, palette[4], three
   signature skills, ultimate, passive text, gene, pantry favourite, favourite
   activity, personality words. */
const PUFFLER_FAMILIES = [
  ['meadow', 'Meadow', '🌿', 'Blossom Hollow', 'grove', 'nature',
    ['#8FD86B', '#E4FFD6', '#2F6B3A', '#FFD86B'],
    ['Vine Lash', 'Pollen Heal', 'Root Shield'], 'World Tree Awakening',
    'Keeps every garden it naps in greener.', { name: 'Heartwood', icon: '🌿', desc: 'Garden tasks pay +2 coins.', effect: { taskCoins: 2 } },
    'greens', 'Gardening', ['Caring', 'Gentle', 'Loyal']],
  ['ember', 'Ember', '🔥', 'Ember Peaks', 'ember', 'fire',
    ['#FF7A3C', '#FFD2A8', '#8C2A0C', '#FFC53D'],
    ['Flame Dash', 'Fireball', 'Lava Burst'], 'Solar Inferno',
    'Runs hot enough to shrug off the cold.', { name: 'Cinder Core', icon: '🔥', desc: 'Games pay +2 extra coins.', effect: { gameCoins: 2 } },
    'curry', 'Racing', ['Brave', 'Competitive', 'Energetic']],
  ['tide', 'Tide', '🌊', 'Sapphire Reef', 'tide', 'water',
    ['#5EC8F2', '#D6F6FF', '#0B4F6C', '#7FF2D8'],
    ['Bubble Shield', 'Wave Crash', 'Healing Rain'], 'Leviathan Surge',
    'Never loses its footing in deep water.', { name: 'Tidal Core', icon: '🌊', desc: 'Joy fades 3% slower.', effect: { joyMod: 0.97 } },
    'fillet', 'Fishing', ['Calm', 'Wise', 'Creative']],
  ['storm', 'Storm', '⚡', 'Thunder Plains', 'volt', 'electric',
    ['#FFE45C', '#FFF6BF', '#7A5A00', '#8FE3FF'],
    ['Thunder Dash', 'Voltage Beam', 'Chain Lightning'], 'Tempest Emperor',
    'Charges the air around it before it moves.', { name: 'Volt Core', icon: '⚡', desc: 'XP gains 4% faster.', effect: { xpMod: 1.04 } },
    'nectar', 'Racing', ['Hyper', 'Funny', 'Curious']],
  ['frost', 'Frost', '❄️', 'Crystal Tundra', 'crystal', 'ice',
    ['#8FD8FF', '#E6F9FF', '#1D5E86', '#C9F0FF'],
    ['Ice Wall', 'Blizzard Spin', 'Frozen Armor'], 'Frozen Eternity',
    'Sleeps soundly through any blizzard.', { name: 'Rime Core', icon: '❄️', desc: 'Energy fades 4% slower.', effect: { energyMod: 0.96 } },
    'soup', 'Stargazing', ['Quiet', 'Smart', 'Reserved']],
  ['crystal', 'Crystal', '💎', 'Crystal Tundra', 'crystal', 'crystal',
    ['#8FB4FF', '#E8F0FF', '#1B2A66', '#FFE1F5'],
    ['Crystal Beam', 'Gem Shield', 'Prism Burst'], 'Prismatic Nova',
    'Keeps a facet polished for every friend.', { name: 'Facet Core', icon: '💎', desc: 'Check-ins pay +1 extra coin.', effect: { checkinCoins: 1 } },
    'starfruit', 'Mining', ['Elegant', 'Creative', 'Proud']],
  ['shadow', 'Shadow', '🌑', 'Shadow Vale', 'dusk', 'shadow',
    ['#7A5D9E', '#CDBEE6', '#241333', '#D64B7A'],
    ['Stealth', 'Shadow Jump', 'Void Blast'], 'Void Cataclysm',
    'Very hard to spot after dark.', { name: 'Umbra Core', icon: '🌑', desc: 'Night games pay +2 extra coins.', effect: { nightCoins: 2 } },
    'tea', 'Treasure Hunting', ['Mysterious', 'Independent', 'Clever']],
  ['dream', 'Dream', '🌈', 'Dreamscape Isles', 'dream', 'moon',
    ['#B9A8FF', '#EFE7FF', '#4A2B7A', '#FFD9F2'],
    ['Dream Beam', 'Illusion Craft', 'Fantasy Wings'], 'Infinite Wonder',
    'Naps better than anyone alive.', { name: 'Dream Core', icon: '🌈', desc: 'Gifts arrive 4% sooner.', effect: { giftSpeed: 1.04 } },
    'moonpie', 'Crafting', ['Artistic', 'Sweet', 'Playful']],
  ['celestial', 'Celestial', '☀️', 'Celestial Sanctuary', 'starlit', 'cosmic',
    ['#FFE3A3', '#FFF8E0', '#8A5A00', '#FFB3D9'],
    ['Starfall', 'Cosmic Shield', 'Galaxy Gate'], 'Galactic Ascension',
    'Drifts through the Hollow like a small galaxy.', { name: 'Star Core', icon: '☀️', desc: 'Check-ins pay +2 extra coins.', effect: { checkinCoins: 2 } },
    'starpie', 'Stargazing', ['Noble', 'Wise', 'Protective']],
];

/* Six mythic Pufflers, each crowning its home family. suffix, name, icon,
   family id, home world, scene, rarity, blurb. */
const PUFFLER_MYTHICS = [
  ['infinity', 'Infinity Puffler', '♾️', 'dream', 'Infinity Nexus', 'starlit', 'creator',
    'Walks every hour at once and always comes back for dinner.'],
  ['creator', 'Creator Puffler', '🪐', 'celestial', 'Infinity Nexus', 'starlit', 'creator',
    'Shapes quiet little worlds and keeps them in a pocket.'],
  ['guardian', 'Guardian Puffler', '🛡️', 'meadow', 'Blossom Hollow', 'grove', 'divine',
    'Stands between the Hollow and anything that would dim it.'],
  ['chrono', 'Chrono Puffler', '⏳', 'crystal', 'Crystal Tundra', 'crystal', 'celestial',
    'Pauses a moment to make sure the good part lasts.'],
  ['spirit', 'Spirit Puffler', '👻', 'shadow', 'Shadow Vale', 'dusk', 'ancient',
    'Speaks with the older sprites that never quite left.'],
  ['cosmicemperor', 'Cosmic Emperor Puffler', '👑', 'celestial', 'Celestial Sanctuary', 'starlit', 'divine',
    'Rules the star court without ever raising its voice.'],
];

/* Movement, combat and support moves shared by the tier ladder. */
const PUFFLER_TIER_ROWS = {
  Bounce: { icon: '🫧', blurb: 'Hops on a pocket of air and lands ready.', mods: { energyMod: 0.97, bondMod: 1.01 } },
  Dash: { icon: '💨', blurb: 'Crosses the clearing before the dust settles.', mods: { energyMod: 0.94, xpMod: 1.02 } },
  'Element Blast': { icon: '💥', blurb: 'Turns its core into one clean shot.', mods: { xpMod: 1.03 }, effect: { gameCoins: 2 } },
  Summon: { icon: '🌀', blurb: 'Calls a small helper out of its own element.', mods: { giftSpeed: 1.05, bondMod: 1.04 } },
  'Element Fusion': { icon: '🔆', blurb: 'Fuses two family moves into one.', mods: { xpMod: 1.06 }, effect: { gameCoins: 3 } },
  'Realm Shift': { icon: '🌌', blurb: 'Steps partly out of the world for a moment.', mods: { giftSpeed: 1.08 }, effect: { taskCoins: 2 } },
  'Star Creation': { icon: '🌟', blurb: 'Lights a brand-new star and shares it.', mods: { xpMod: 1.08 }, effect: { checkinCoins: 3 } },
};

const PUFFLER_ABILITY_ROWS = {};
const PUFFLER_FAMILY_RECORDS = [];

(function buildPufflerAbilities() {
  const slug = pocketSlug;
  Object.keys(PUFFLER_TIER_ROWS).forEach((name) => {
    const row = PUFFLER_TIER_ROWS[name];
    PUFFLER_ABILITY_ROWS[`pf_${slug(name)}`] = {
      name, icon: row.icon, blurb: `${name} — ${row.blurb}`, mods: row.mods, effect: row.effect || {}, speciesOnly: true,
    };
  });
  PUFFLER_FAMILIES.forEach((family) => {
    const [id, label, icon, , , , , skills, ultimate, passive, gene] = family;
    skills.forEach((name, index) => {
      PUFFLER_ABILITY_ROWS[`pf_${slug(name)}`] = {
        name,
        icon,
        blurb: `${name} — a ${label.toLowerCase()} signature move that ${['steadies a friend', 'warms the room', 'clears the air'][index]}.`,
        mods: index === 0 ? { bondMod: 1.03 } : index === 1 ? { joyMod: 0.97 } : { cleanMod: 0.96 },
        effect: {},
        speciesOnly: true,
      };
    });
    PUFFLER_ABILITY_ROWS[`pf_${slug(ultimate)}`] = {
      name: ultimate,
      icon,
      blurb: `${ultimate} — the ${label} family ultimate, the move the whole line earns.`,
      mods: { xpMod: 1.04 },
      effect: {},
      speciesOnly: true,
    };
    PUFFLER_ABILITY_ROWS[`pf_passive_${id}`] = {
      name: gene.name,
      icon: gene.icon,
      blurb: gene.desc,
      mods: { bondMod: 1.01 },
      effect: gene.effect,
      speciesOnly: true,
    };
  });
})();

(function registerPufflerFamilies() {
  if (typeof ELEMENTS === 'undefined' || !ELEMENTS || typeof pocketRegisterSpecies !== 'function') return;
  const slug = pocketSlug;
  const familyTierKeys = [];

  PUFFLER_FAMILIES.forEach((family, familyIndex) => {
    const [id, label, icon, world, scene, chain, palette, skills, ultimate, passive, gene, food, activity, personality] = family;
    const skillIds = skills.map((name) => `pf_${slug(name)}`);
    const ultimateId = `pf_${slug(ultimate)}`;
    const passiveId = `pf_passive_${id}`;
    const dish = typeof FOODS !== 'undefined' && FOODS[food] ? FOODS[food].name : 'Honeycomb Cake';
    const keys = PUFFLER_TIERS.map(([tierName, tier, price, tierMove], tierIndex) => {
      const lift = 0.04 + tierIndex * 0.05;
      return pocketRegisterSpecies({
        key: `pf_${id}_${tierIndex}`,
        name: `${label} ${tierName}`,
        tier,
        palette: [
          pocketMix(palette[0], '#FFFFFF', lift),
          pocketMix(palette[1], '#FFFFFF', lift / 2),
          pocketMix(palette[2], '#000000', lift / 2),
          pocketMix(palette[3], palette[0], lift),
        ],
        trait: `${icon} ${label} Puffler — ${personality.join(' · ')}.`,
        blurb: `A Tier ${tierIndex + 1} ${tierName} of the ${label} family, native to ${world}. ${skills[0]} is its signature move.`,
        greeting: `The ${label} core hums when you come close.`,
        likes: dish,
        parentTypes: ['Pufflers', world],
        catalogType: `Puffler · Tier ${tierIndex + 1} · ${world}`,
        abilities: [...skillIds.slice(0, Math.min(3, tierIndex + 1)), `pf_${slug(tierMove)}`, ultimateId, passiveId],
        passive: passiveId,
        gene: { ...gene, effect: { ...gene.effect } },
        titan: `${label} ${['Warden', 'Pathfinder', 'Champion', 'Grandmaster', 'Sovereign', 'Elder', 'Ascendant'][tierIndex]}`,
        price: price + (familyIndex % 4) * 5,
        nameStart: [...new Set([label, tierName.split(' ')[0], 'Puffler', 'Little'])],
        scenes: [scene],
        extra: { puffler: true, pufflerTier: tierIndex + 1, pufflerWorld: world, pufflerActivity: activity, pufflerPersonality: personality.slice() },
      });
    });
    familyTierKeys.push(keys);
    PUFFLER_FAMILY_RECORDS.push({
      id,
      label: `${label} Pufflers`,
      icon,
      world,
      scene,
      chain,
      palette: palette.slice(),
      skills: skills.slice(),
      ultimate,
      passive,
      gene: { ...gene },
      food,
      dish,
      activity,
      personality: personality.slice(),
      species: keys.slice(),
      tiers: PUFFLER_TIERS.map((row) => row[1]),
    });
  });

  /* Mythic Pufflers join their home family's roster and ability kit. */
  const mythicKeys = PUFFLER_MYTHICS.map(([suffix, name, icon, familyId, world, scene, tier, blurb]) => {
    const family = PUFFLER_FAMILIES.find((row) => row[0] === familyId);
    const record = PUFFLER_FAMILY_RECORDS.find((row) => row.id === familyId);
    const [, label, , , , chain, palette, skills, ultimate, passive, gene, food, activity, personality] = family;
    const dish = typeof FOODS !== 'undefined' && FOODS[food] ? FOODS[food].name : 'Honeycomb Cake';
    const key = pocketRegisterSpecies({
      key: `pf_${suffix}`,
      name,
      tier,
      palette: [palette[0], palette[1], palette[2], palette[3]],
      trait: `${icon} Mythic Puffler — ${personality.join(' · ')}.`,
      blurb,
      greeting: 'The air goes quiet, then very warm.',
      likes: dish,
      parentTypes: ['Pufflers', world, 'Mythic'],
      catalogType: `Mythic Puffler · ${world}`,
      abilities: [...skills.map((name2) => `pf_${slug(name2)}`), `pf_${slug(ultimate)}`, `pf_${slug(PUFFLER_TIERS[6][3])}`, `pf_passive_${familyId}`],
      passive: `pf_passive_${familyId}`,
      gene: { ...gene, icon, effect: { ...gene.effect } },
      titan: `${name.replace(' Puffler', '')} Eternal`,
      price: 1400,
      nameStart: [name.split(' ')[0], 'Mythic', 'Puffler', 'Eternal'],
      scenes: [scene],
      extra: { puffler: true, pufflerMythic: true, pufflerWorld: world, pufflerActivity: activity, pufflerPersonality: personality.slice() },
    });
    if (record) record.species.push(key);
    return key;
  });

  PUFFLER_FAMILY_RECORDS.forEach((record, index) => {
    const keys = record.species.slice();
    pocketRegisterFamilyGroup({ id: `pufflers-${record.id}`, label: record.label, flag: 'puffler', species: keys });
    pocketRegisterCollectionWave({
      key: `pufflers-${record.id}`,
      family: `pufflers-${record.id}`,
      icon: record.icon,
      group: 'Pufflers',
      note: `${record.label} — ${record.world}, from Baby to Celestial Ascendant.`,
    });
    /* The shared chain format holds five rungs, so the first five tiers form
       the evolution path; the two ascended tiers stand on their own. */
    pocketRegisterChain({
      root: familyTierKeys[index][0],
      family: record.chain,
      stages: familyTierKeys[index].slice(0, 5).map((key) => ELEMENTS[key].name),
      rarity: PUFFLER_TIERS.slice(0, 5).map((row) => row[1]),
    });
  });

  window.PUFFLERS = {
    title: 'The Pufflers',
    className: 'Companion Families',
    blurb: 'Nine elemental families of living sprite companions, each with seven tiers from Baby to Celestial Ascendant, and six mythic Pufflers crowning their homes.',
    tiers: PUFFLER_TIERS.map(([name, tier, price, move], index) => ({ name, tier, price, move, power: `${[1, 10, 30, 60, 120, 250, 500][index]}-${[10, 30, 60, 120, 250, 500, 1000][index]}` })),
    variants: Object.keys(PUFFLER_VARIANTS).reduce((map, band) => { map[band] = PUFFLER_VARIANTS[band].slice(); return map; }, {}),
    families: PUFFLER_FAMILY_RECORDS.map((record) => ({
      ...record,
      species: record.species.slice(),
      tiers: record.tiers.slice(),
      personality: record.personality.slice(),
      skills: record.skills.slice(),
      palette: record.palette.slice(),
    })),
    mythics: PUFFLER_MYTHICS.map(([suffix, name, icon, familyId, world, scene, tier, blurb]) => ({ suffix, key: `pf_${suffix}`, name, icon, family: familyId, world, scene, tier, blurb })),
    worlds: PUFFLER_FAMILIES.map((family) => ({ name: family[3], scene: family[4], family: family[0], icon: family[2] })),
    mythicKeys: mythicKeys.slice(),
    speciesCount: PUFFLER_FAMILY_RECORDS.reduce((total, record) => total + record.species.length, 0),
  };
})();

pocketRegisterAbilities(PUFFLER_ABILITY_ROWS);
pocketHydrateBreeds();
