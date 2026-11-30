/* Morty's Pocket — Sprite Hollow's ten Puffle families.

   One compact table drives everything: each family names its three-form
   evolution path, its four skills and ultimate, its passive, its favourite toy
   and games, its palette and the habitat scenes it roams. The wave registers
   one species per form into ELEMENTS, spreads them across the twelve
   collection tiers, and hangs both the abilities and the finish tints off the
   family record so the wiki, the eggs and the codex all read the same source.

   Twelve finish tints are shared: every family's three forms can be seen in any
   of the twelve colourways, which is the "different finishes and colours" ask
   without duplicating a registry row per colourway. */

const MORTYS_TIERS = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'ultra', 'secret', 'ancient', 'divine', 'celestial', 'creator'];

const MORTYS_FINISHES = [
  '#FFB066', '#BFEFFF', '#B9A8FF', '#B9F5C6', '#FFC0D0', '#D9D2FF',
  '#6E5B8A', '#FFE9A8', '#9FF5E4', '#FFD9A0', '#FFFFFF', '#A8FFE0',
];

/* id, label, element, forms, palette[primary, light, deep, accent], icon,
   skills[0..3], ultimate, passive text, capture scenes, base egg price,
   Titan title, favourite toy, favourite games, gene. */
const MORTYS_FAMILIES = [
  ['ember', 'Ember', 'Fire', ['Spark Puff', 'Flame Puff', 'Inferno King Puff'],
    ['#FF7A3C', '#FFD2A8', '#8C2A0C', '#FFC53D'], '🔥',
    ['Fireball Blast', 'Lava Roll', 'Burning Aura', 'Flaming Wings'], 'Phoenix Volcano',
    'Burns enemies over time and leaves a warm trail behind every step.',
    ['ember', 'fire'], 90, 'Cinder Sovereign', 'Ember Boulder', ['Lava Leap', 'Cinder Dash'],
    ['Cinder Heart', '🔥', 'Fire family care pays +3 bonus coins and burns never cool.', { checkinCoins: 3 }]],
  ['frost', 'Frost', 'Ice', ['Snow Puff', 'Blizzard Puff', 'Frost Queen Puff'],
    ['#8FD8FF', '#E6F9FF', '#1D5E86', '#C9F0FF'], '❄️',
    ['Ice Shards', 'Snow Shield', 'Frost Breath', 'Frozen Prison'], 'Eternal Winter',
    'Chance to freeze attackers solid and shrug off the cold.',
    ['frost', 'crystal'], 95, 'Glacier Sovereign', 'Snow Globe', ['Ice Slide', 'Freeze Tag'],
    ['Rime Coat', '❄️', 'Frost family joy fades 3% slower and never minds the cold.', { joyMod: 0.97 }]],
  ['spark', 'Spark', 'Lightning', ['Bolt Puff', 'Thunder Puff', 'Storm Titan Puff'],
    ['#FFE45C', '#FFF6BF', '#7A5A00', '#8FE3FF'], '⚡',
    ['Lightning Dash', 'Static Shock', 'Thunder Spear', 'Storm Surge'], 'Judgment Lightning',
    'Moves fastest of any family and charges the air around it.',
    ['volt', 'gale'], 100, 'Tempest Sovereign', 'Static Ball', ['Bolt Run', 'Charge Tag'],
    ['Live Wire', '⚡', 'Spark family checks in for +2 bonus coins.', { checkinCoins: 2 }]],
  ['bloom', 'Bloom', 'Nature', ['Seed Puff', 'Forest Puff', 'Ancient Guardian Puff'],
    ['#7DDC8F', '#DFFFE4', '#1F6B33', '#FFE9A0'], '🌿',
    ['Vine Trap', 'Nature Heal', 'Root Shield', 'Forest Growth'], 'World Tree Awakening',
    'Regenerates health rapidly and coaxes every garden it naps in.',
    ['grove', 'bloom'], 90, 'Worldroot Sovereign', 'Seed Pouch', ['Garden Grow', 'Leaf Hunt'],
    ['Deep Root', '🌿', 'Bloom family harvests pay +2 bonus coins on every task.', { taskCoins: 2 }]],
  ['tide', 'Tide', 'Water', ['Bubble Puff', 'Wave Puff', 'Tide Emperor Puff'],
    ['#5EC8F2', '#D6F6FF', '#0B4F6C', '#7FF2D8'], '🌊',
    ['Bubble Blast', 'Healing Rain', 'Whirlpool', 'Tsunami Ring'], "Ocean King's Wrath",
    'Heals harder than any other family and never loses its footing in water.',
    ['tide', 'water'], 95, 'Abyss Sovereign', 'Bubble Wand', ['Bubble Pop', 'Tide Pool'],
    ['Salt Heart', '🌊', 'Tide family joy fades 4% slower and baths always land.', { joyMod: 0.96 }]],
  ['dream', 'Dream', 'Dream', ['Sleepy Puff', 'Moon Puff', 'Dream Empress Puff'],
    ['#B9A8FF', '#EFE7FF', '#4A2B7A', '#FFD9F2'], '🌙',
    ['Sleep Dust', 'Dream Warp', 'Moon Blessing', 'Illusion Clone'], 'Dream World Eclipse',
    'Muddles enemy aim and naps better than anyone alive.',
    ['dream', 'night'], 110, 'Morpheus Sovereign', 'Moon Pillow', ['Sleepy Stack', 'Dream Dive'],
    ['Lullaby', '🌙', 'Dream family naps restore 12% more energy and joy fades 6% slower.', { napEnergy: 1.12, joyMod: 0.94 }]],
  ['shadow', 'Shadow', 'Shadow', ['Shade Puff', 'Phantom Puff', 'Eclipse Lord Puff'],
    ['#7A5D9E', '#CDBEE6', '#241333', '#D64B7A'], '🌑',
    ['Shadow Step', 'Void Slash', 'Dark Cloak', 'Nightmare Burst'], 'Void Nightmare',
    'Strikes critically more often and is very hard to spot in the dark.',
    ['dusk', 'night'], 120, 'Eclipse Sovereign', 'Shadow Ball', ['Hide And Sneak', 'Eclipse Chase'],
    ['Umbral Edge', '🌑', 'Shadow family tasks pay +3 bonus coins after dark.', { taskCoins: 3 }]],
  ['cosmic', 'Cosmic', 'Cosmic', ['Star Puff', 'Nebula Puff', 'Celestial Emperor Puff'],
    ['#8FB4FF', '#E8F0FF', '#1B2A66', '#FFE1F5'], '🌈',
    ['Star Beam', 'Gravity Warp', 'Cosmic Pulse', 'Meteor Shower'], 'Galactic Nova',
    'Raises every stat a little and drifts through the Hollow like a small galaxy.',
    ['starlit', 'dream'], 130, 'Galactic Sovereign', 'Star Marble', ['Constellation Match', 'Orbit Hop'],
    ['Starfall', '🌈', 'Cosmic family raises all care stats 4% and gifts arrive 8% sooner.', { joyMod: 0.96, giftSpeed: 1.08 }]],
  ['rift', 'Rift', 'Technology', ['Gadget Puff', 'Quantum Puff', 'Rift Master Puff'],
    ['#7FE3C8', '#E0FFF6', '#14584A', '#B9A8FF'], '🌀',
    ['Portal Toss', 'Tech Drone', 'Energy Beam', 'Quantum Jump'], 'Multiverse Storm',
    'Crafts and researches faster, and keeps a spare portal in its pocket.',
    ['crystal', 'starlit'], 125, 'Multiverse Sovereign', 'Rift Cube', ['Portal Puzzle', 'Circuit Race'],
    ['Rift Logic', '🌀', 'Rift family tasks pay +3 bonus coins while a portal is open.', { taskCoins: 3 }]],
  ['wander', 'Wander', 'Adventure', ['Scout Puff', 'Adventure Puff', 'Champion Wander Puff'],
    ['#FFC65C', '#FFF0CC', '#7A4A00', '#7DDC8F'], '🧭',
    ['Hero Leap', 'Lucky Punch', 'Explorer Vision', 'Treasure Sense'], 'Hero Of The Hollow',
    'Finds rarer items on every trip and never gets lost.',
    ['savanna', 'grove'], 105, 'Pioneer Sovereign', 'Compass Charm', ['Treasure Trail', 'Map Dash'],
    ['Trailblazer', '🧭', 'Wander family checks in for +2 bonus coins and tasks pay +1.', { checkinCoins: 2, taskCoins: 1 }]],
];

/* Six elemental combo skills: two legendary families, one shared move. */
const MORTYS_COMBOS = [
  ['Storm Rift', 'Rift Master Puff + Storm Titan Puff', ['Massive lightning storm', 'Stuns enemies', 'Teleports allies']],
  ['Elemental Cataclysm', 'Inferno King Puff + Frost Queen Puff', ['Fire and ice explosion', 'Burn damage', 'Freeze damage']],
  ['Nightmare Eclipse', 'Dream Empress Puff + Eclipse Lord Puff', ['Fear', 'Sleep', 'Shadow damage']],
  ['Oasis Rebirth', 'Ancient Guardian Puff + Tide Emperor Puff', ['Massive healing', 'Cleanses debuffs', 'Summons a healing forest']],
  ['Cosmic Ascension', 'Celestial Emperor Puff + Rift Master Puff', ['Creates alternate versions', 'Copies powers', 'Massive stat boost']],
  ['Dynamic Duo', 'Champion Wander Puff + Rift Master Puff', ['Opens hidden portals', 'Finds secret treasure', 'Summons exploration drones']],
];

const MORTYS_REGIONS = [
  ['Whispering Forest', 'Starter area', '🌳'],
  ['Ember Volcano', 'Fire region', '🌋'],
  ['Crystal Tundra', 'Ice region', '❄️'],
  ['Thunder Canyon', 'Lightning region', '⚡'],
  ['Coral Kingdom', 'Ocean region', '🌊'],
  ['Moonlit Realm', 'Dream region', '🌙'],
  ['Shadow Abyss', 'Darkness region', '🌑'],
  ['Celestial Expanse', 'Cosmic region', '🌌'],
  ['Rift Zone', 'Endgame region', '🌀'],
];

const MORTYS_BOSSES = [
  ['Fire Titan', 'Ember Volcano', 'A volcano given a temper and a crown.', '🔥'],
  ['Ice Dragon', 'Frozen Palace', 'Sleeps under the tundra until the cold calls.', '🐉'],
  ['Tempest Titan', 'Thunder Canyon', 'The storm that learned to aim.', '⚡'],
  ['Ancient Corruption Beast', 'Whispering Forest', 'What the roots grew around instead of through.', '🌿'],
  ['Nightmare Queen', 'Moonlit Realm', 'Rules the half of sleep you do not remember.', '🌙'],
  ['Void Monarch', 'Shadow Abyss', 'The first thing the Rift Storms let through.', '🌑'],
  ['Cosmic Serpent', 'Celestial Expanse', 'Swallows constellations and leaves the light behind.', '🌈'],
  ['Mirror Rift Master', 'Rift Zone', 'Every Hollow Keeper, reflected and disappointed.', '🌀'],
  ['The Hollow Devourer', 'Heart of Sprite Hollow', 'An ancient void god eating Morty\'s Pocket whole.', '👁️'],
];

const MORTYS_ENDGAME = {
  name: 'Hollow Guardian Supreme',
  icon: '👑',
  appearance: ['Rainbow galaxy fur', 'Crystal wings', 'Floating star crown', 'Cosmic aura', 'Living constellations'],
  ability: 'Sprite Hollow Genesis',
  abilityEffects: ['Activates every elemental buff', 'Summons all legendary families', 'Massive healing', 'Massive damage', 'Temporary invulnerability'],
  quest: 'Genesis Of Sprite Hollow',
  requirements: ['Reach Keeper Level 100', 'Complete every evolution quest', 'Own all eight legendary families', 'Collect 8 Ancient Crowns'],
  finalBoss: 'The Hollow Devourer',
};

/* The dish each family actually eats. `likes` is a pantry dish the care sheet
   feeds, so it names a real FOODS entry; the toy stays in favoriteToy. Declared
   before the registration below, which reads it. */
const MORTYS_DISHES = {
  ember: 'Ember Steak', frost: 'Warm Soup', spark: 'Star Pop', bloom: 'Leafy Greens',
  tide: 'River Fillet', dream: 'Cloud Cupcake', shadow: 'Honey Tea', cosmic: 'Star Cookie',
  rift: 'Berry Fizz', wander: 'Honeycomb Cake',
};

/* Built during registration. The guide payload, the chains and the ability fold
   all read these instead of walking the raw tuple a second time. */
const MORTYS_ABILITY_ROWS = {};
const MORTYS_FAMILY_RECORDS = [];

/* Every family walks the Hollow's five-form ladder: the prompt's three forms
   plus the two named rungs between them. The audit needs five uniquely named
   stages with a rarity per stage, and the root has to be a hatchable type egg,
   which every family's first form already is. Declared before registration,
   which reads it. */
const MORTYS_FORMS = {
  ember: ['Spark Puff', 'Cinder Spark Puff', 'Flame Puff', 'Flame Warden Puff', 'Inferno King Puff'],
  frost: ['Snow Puff', 'Rime Snow Puff', 'Blizzard Puff', 'Blizzard Warden Puff', 'Frost Queen Puff'],
  spark: ['Bolt Puff', 'Charged Bolt Puff', 'Thunder Puff', 'Thunder Warden Puff', 'Storm Titan Puff'],
  bloom: ['Seed Puff', 'Rooted Seed Puff', 'Forest Puff', 'Forest Warden Puff', 'Ancient Guardian Puff'],
  tide: ['Bubble Puff', 'Tidal Bubble Puff', 'Wave Puff', 'Wave Warden Puff', 'Tide Emperor Puff'],
  dream: ['Sleepy Puff', 'Drowsy Moon Puff', 'Moon Puff', 'Moon Warden Puff', 'Dream Empress Puff'],
  shadow: ['Shade Puff', 'Dusk Shade Puff', 'Phantom Puff', 'Phantom Warden Puff', 'Eclipse Lord Puff'],
  cosmic: ['Star Puff', 'Nebula Star Puff', 'Nebula Puff', 'Nebula Warden Puff', 'Celestial Emperor Puff'],
  rift: ['Gadget Puff', 'Circuit Gadget Puff', 'Quantum Puff', 'Rift Warden Puff', 'Rift Master Puff'],
  wander: ['Scout Puff', 'Trail Scout Puff', 'Adventure Puff', 'Adventure Warden Puff', 'Champion Wander Puff'],
};

/* The shared Hollow evolution family each Morty line grows inside; the audit
   resolves every chain against PUFFLE_EVOLUTION_FAMILIES. */
const MORTYS_CHAIN_FAMILY = {
  ember: 'fire', frost: 'ice', spark: 'electric', bloom: 'nature', tide: 'water',
  dream: 'moon', shadow: 'shadow', cosmic: 'cosmic', rift: 'crystal', wander: 'earth',
};

(function registerMortysPocket() {
  if (typeof ELEMENTS === 'undefined' || !ELEMENTS) return;
  const slug = pocketSlug;
  const formKinds = ['Hatchling', 'Battle', 'Legendary'];
  MORTYS_FAMILIES.forEach((family, familyIndex) => {
    const [id, label, element, forms, palette, icon, skills, ultimate, passive, homes, basePrice, titan, toy, games, gene] = family;
    const familyLabel = `Morty's ${label} Family`;
    const skillIds = skills.map((name) => `mp_${slug(name)}`);
    const ultimateId = `mp_${slug(ultimate)}`;
    const keys = forms.map((formName, formIndex) => {
      const lift = formIndex * 0.16;
      return pocketRegisterSpecies({
        key: `mp_${id}_${formIndex}`,
        name: formName,
        tier: MORTYS_TIERS[(familyIndex * 3 + formIndex) % MORTYS_TIERS.length],
        palette: [
          pocketMix(palette[0], '#FFFFFF', lift),
          pocketMix(palette[1], '#FFFFFF', lift / 2),
          pocketMix(palette[2], '#000000', lift / 2),
          pocketMix(palette[3], palette[0], lift),
        ],
        trait: `${icon} ${familyLabel} — ${passive}`,
        blurb: `A ${formName} from Morty's Pocket, the living dimension inside the enchanted pocket. ${skills[formIndex]} is its signature move.`,
        greeting: 'The pocket opened for you. That means you are a Hollow Keeper now.',
        likes: MORTYS_DISHES[id] || 'Honeycomb Cake',
        parentTypes: ["Morty's Pocket", familyLabel],
        catalogType: `Morty's Pocket · ${formKinds[formIndex]} form`,
        abilities: [...skillIds, ultimateId],
        gene: { name: gene[0], icon: gene[1], desc: gene[2], effect: gene[3] },
        titan: `${titan} ${formIndex === 2 ? 'Supreme' : ['Hatchling', 'Ascendant'][formIndex]}`,
        price: basePrice + formIndex * 130 + (familyIndex % 4) * 5,
        nameStart: [...new Set([formName.split(' ')[0], label, 'Pocket', 'Little'])],
        scenes: homes,
      });
    });
    /* Ability rows come from the same tuple that named the skills, so an id and
       its skill cannot drift apart. */
    skills.forEach((name, index) => {
      MORTYS_ABILITY_ROWS[`mp_${slug(name)}`] = {
        name,
        icon,
        blurb: `${name} — ${['a quick strike', 'a defensive answer', 'a support pulse', 'a field-wide surge'][index]} from the ${id} family.`,
        mods: { bondMod: Number((1 + 0.005 * (index + 1) + familyIndex * 0.001).toFixed(3)) },
        effect: {},
        speciesOnly: true,
      };
    });
    MORTYS_ABILITY_ROWS[`mp_${slug(ultimate)}`] = {
      name: ultimate,
      icon,
      blurb: `${ultimate} — the ${id} family ultimate. Charges the whole field with ${id} energy.`,
      mods: { xpMod: 1.03 },
      effect: {},
      speciesOnly: true,
    };
    MORTYS_ABILITY_ROWS[`mp_passive_${id}`] = {
      name: gene[0],
      icon: gene[1],
      blurb: gene[2],
      mods: { bondMod: 1.01 },
      effect: {},
      speciesOnly: true,
    };
    pocketRegisterFamilyGroup({ id: `mortys-${id}`, label: familyLabel, flag: 'mortys', species: keys });
    pocketRegisterCollectionWave({
      key: `mortys-${id}`,
      family: `mortys-${id}`,
      icon,
      group: "Morty's Pocket",
      note: `${familyLabel} — ${skills[0]} to ${ultimate}.`,
    });
    MORTYS_FAMILY_RECORDS.push({
      id,
      label: familyLabel,
      element,
      forms: forms.slice(),
      stages: (MORTYS_FORMS[id] || forms).slice(),
      palette: palette.slice(),
      icon,
      skills: skills.slice(),
      ultimate,
      passive,
      homes: homes.slice(),
      toy,
      games: games.slice(),
      gene: { name: gene[0], icon: gene[1], desc: gene[2], effect: gene[3] },
      dish: MORTYS_DISHES[id] || 'Honeycomb Cake',
      species: keys.slice(),
      tiers: keys.map((key) => ELEMENTS[key].eggRarity),
    });
  });
})();

/* Ten five-form chains. The root is the type egg every family already sells, so
   the check that a chain starts on a hatchable species holds by construction. */
(function registerMortysEvolutionChains() {
  MORTYS_FAMILY_RECORDS.forEach((record) => {
    pocketRegisterChain({
      root: record.species[0],
      family: MORTYS_CHAIN_FAMILY[record.id] || 'nature',
      stages: record.stages,
      rarity: record.tiers,
    });
  });
})();

const familySpeciesTotal = MORTYS_FAMILY_RECORDS.reduce((total, family) => total + family.species.length, 0);

const MORTYS_POCKET = {
  tagline: 'A living dimension inside an enchanted pocket, guarded by Hollow Keepers.',
  families: MORTYS_FAMILY_RECORDS,
  finishes: MORTYS_FINISHES.slice(),
  combos: MORTYS_COMBOS.map(([name, pair, effects]) => ({ name, pair, effects })),
  regions: MORTYS_REGIONS.map(([name, role, icon]) => ({ name, role, icon })),
  bosses: MORTYS_BOSSES.map(([name, lair, blurb, icon]) => ({ name, lair, blurb, icon })),
  endgame: MORTYS_ENDGAME,
  speciesCount: familySpeciesTotal,
};

/* Fifty skills and ten passives join the ability table after ABILITY_KEYS was
   captured, so the random breed perk pool and every older sprite keep exactly
   the abilities they shipped with. */
pocketRegisterAbilities(MORTYS_ABILITY_ROWS);
/* The ability rows exist now, so the species breeds can read their perks,
   accept their mods, and name a real pantry favourite. */
pocketHydrateBreeds();

if (typeof window !== 'undefined') window.MORTYS_POCKET = MORTYS_POCKET;
