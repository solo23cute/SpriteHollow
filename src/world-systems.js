/* World Systems: the playable rule layer under the World Engine record.

   These are deterministic rules and authored content rows, not a second save
   schema. The record generator reads the tier and profile; the screen exposes
   the combat forecast, element counters, world calendar and the content
   catalogues that already have live screens elsewhere in the Hollow. */

const WORLD_SYSTEMS_VERSION = 1;

/* Attacker -> defenders it is strong against. The reverse edge is a weakness
   at 0.75×, unless the pair is already answered by the forward map. */
const WORLD_ELEMENT_COUNTERS = Object.freeze({
  Fire: ['Nature'],
  Nature: ['Water'],
  Water: ['Fire'],
  Lightning: ['Water'],
  Earth: ['Lightning'],
  Ice: ['Wind'],
  Light: ['Shadow'],
  Shadow: ['Light'],
  Dream: ['Void'],
  Void: ['Dream'],
  Cosmic: ['Time'],
  Time: ['Gravity'],
  Gravity: ['Sound'],
  Rune: ['Chaos'],
  Chaos: ['Tech'],
  Aether: ['Mortal'],
});

const WORLD_MORTAL_ELEMENTS = Object.freeze([
  'Fire', 'Water', 'Earth', 'Wind', 'Lightning', 'Ice', 'Nature', 'Metal',
  'Crystal', 'Spirit', 'Poison', 'Blood', 'Sound', 'Tech', 'Plasma', 'Storm',
]);

const WORLD_CRIT_BY_RARITY = Object.freeze({
  common: 2, uncommon: 2, rare: 2.1, epic: 2.25, legendary: 2.5,
  mythic: 3, celestial: 3.5, divine: 4, primordial: 5, eternal: 6,
});

const WORLD_STATUS_EFFECTS = Object.freeze([
  { key: 'burn', name: 'Burn', icon: '🔥', element: 'Fire', effect: 'Damage over time; reduces healing.' },
  { key: 'freeze', name: 'Freeze', icon: '❄️', element: 'Ice', effect: 'Skips the next action; breaks on heavy damage.' },
  { key: 'poison', name: 'Poison', icon: '☠️', element: 'Poison', effect: 'Stacking damage that ignores defense.' },
  { key: 'shock', name: 'Shock', icon: '⚡', element: 'Lightning', effect: 'Interrupts a charging ability.' },
  { key: 'curse', name: 'Curse', icon: '🕯️', element: 'Shadow', effect: 'Lowers resistance and healing received.' },
  { key: 'bleed', name: 'Bleed', icon: '🩸', element: 'Blood', effect: 'Physical damage over time; worsens on movement.' },
  { key: 'dreambound', name: 'Dreambound', icon: '💤', element: 'Dream', effect: 'Sleeps; waking removes the next buff.' },
  { key: 'void', name: 'Void Corruption', icon: '🕳️', element: 'Void', effect: 'Eats a percentage of max health each phase.' },
  { key: 'cosmic', name: 'Cosmic Mark', icon: '🌌', element: 'Cosmic', effect: 'Marks a target for an orbital follow-up.' },
  { key: 'genesis', name: 'Genesis Mark', icon: '🌀', element: 'Aether', effect: 'Heals the attacker when the marked target acts.' },
  { key: 'timelock', name: 'Time Lock', icon: '⏳', element: 'Time', effect: 'Delays the target one turn in the order.' },
  { key: 'gravity', name: 'Gravity Crush', icon: '🪐', element: 'Gravity', effect: 'Lowers speed and dodge; grounds flyers.' },
]);

const WORLD_COMBO_STEPS = Object.freeze([
  { hits: 1, bonus: 0.1, label: '+10%' },
  { hits: 2, bonus: 0.2, label: '+20%' },
  { hits: 3, bonus: 0.35, label: '+35%' },
  { hits: 4, bonus: 0.5, label: '+50%' },
  { hits: 5, bonus: 1, label: '+100%' },
]);

const WORLD_ABILITY_RANKS = Object.freeze(['D', 'C', 'B', 'A', 'S', 'SS', 'SSS', 'EX', 'Creator', 'First Hollow']);

const WORLD_ELEMENT_STATUS = Object.freeze({
  Fire: 'burn', Ice: 'freeze', Poison: 'poison', Lightning: 'shock', Shadow: 'curse',
  Blood: 'bleed', Dream: 'dreambound', Void: 'void', Cosmic: 'cosmic', Aether: 'genesis',
  Time: 'timelock', Gravity: 'gravity',
});

const WORLD_WEATHERS = Object.freeze([
  { key: 'sunny', name: 'Sunny', icon: '☀️', effect: 'Fire and Solar actions gain 10% potency.' },
  { key: 'rain', name: 'Rain', icon: '🌧️', effect: 'Water and Nature actions gain 10% potency; Burn fades faster.' },
  { key: 'storm', name: 'Storms', icon: '⛈️', effect: 'Lightning and Storm actions chain to one extra target.' },
  { key: 'blizzard', name: 'Blizzards', icon: '🌨️', effect: 'Ice actions gain 15% potency; travel is slower.' },
  { key: 'dreamrain', name: 'Dream Rain', icon: '🌙', effect: 'Dream actions can put a target to sleep for one turn.' },
  { key: 'voidstorm', name: 'Void Storms', icon: '🌑', effect: 'Void actions pierce one shield layer; healing is reduced.' },
  { key: 'eclipse', name: 'Cosmic Eclipse', icon: '🌘', effect: 'Cosmic and Astral actions gain 15% potency.' },
  { key: 'origintempest', name: 'Origin Tempest', icon: '🔥', effect: 'Origin and Creator actions gain 20% potency; raids are harder.' },
]);

const WORLD_SEASONS = Object.freeze([
  { key: 'spring', name: 'Spring', icon: '🌸', effect: 'Crops and care actions gain 10%.' },
  { key: 'summer', name: 'Summer', icon: '☀️', effect: 'Fire and Solar actions gain 10%; heat fades faster.' },
  { key: 'autumn', name: 'Autumn', icon: '🍂', effect: 'Harvests and crafting gain 10%.' },
  { key: 'winter', name: 'Winter', icon: '❄️', effect: 'Ice and Shadow actions gain 10%; food keeps longer.' },
  { key: 'dream', name: 'Dream Season', icon: '💤', effect: 'Dream evolutions and sleep effects gain 15%.' },
  { key: 'void', name: 'Void Season', icon: '🕳️', effect: 'Void raids unlock; corruption hazards appear.' },
  { key: 'celestial', name: 'Celestial Season', icon: '🌌', effect: 'Cosmic and Astral drops gain 15%.' },
  { key: 'creator', name: 'Creator Season', icon: '🌀', effect: 'Breeding and crafting mutations gain 15%.' },
]);

const WORLD_DUNGEONS = Object.freeze([
  { name: 'Caves', icon: '🕳️', tiers: '1–200', boss: 'The First Warden' },
  { name: 'Ruins', icon: '🏛️', tiers: '101–300', boss: 'The Hollow King' },
  { name: 'Temples', icon: '🛕', tiers: '201–400', boss: 'The Unmade King' },
  { name: 'Dream Realms', icon: '💤', tiers: '301–500', boss: 'The Nightmare Gardener' },
  { name: 'Void Realms', icon: '🌑', tiers: '401–600', boss: 'The Unmade King' },
  { name: 'Time Labyrinths', icon: '⏳', tiers: '501–700', boss: 'The Other You' },
  { name: 'Creator Sanctums', icon: '🌀', tiers: '601–800', boss: 'The Unfinished God' },
  { name: 'Multiverse Gates', icon: '🪞', tiers: '701–900', boss: 'The Other You' },
  { name: 'Origin Chambers', icon: '🔥', tiers: '801–1000', boss: 'The First Fire' },
]);

const WORLD_RAIDS = Object.freeze([
  { size: 3, name: '3 Player', icon: '👥', tiers: '1–300' },
  { size: 5, name: '5 Player', icon: '🧑‍🤝‍🧑', tiers: '101–400' },
  { size: 10, name: '10 Player', icon: '👨‍👩‍👧‍👦', tiers: '201–600' },
  { size: 20, name: '20 Player', icon: '🏟️', tiers: '401–800' },
  { size: 'world', name: 'World Raid', icon: '🌍', tiers: '501–900' },
  { size: 'creator', name: 'Creator Raid', icon: '🌀', tiers: '601–1000' },
  { size: 'origin', name: 'Origin Raid', icon: '🔥', tiers: '801–1000' },
  { size: 'first', name: 'First Hollow Raid', icon: '🪐', tiers: '1000' },
]);

const WORLD_WORLD_BOSSES = Object.freeze([
  { name: 'Ancient Beasts', icon: '🐉', tiers: '1–300' },
  { name: 'Dream Dragons', icon: '🐲', tiers: '301–500' },
  { name: 'Void Titans', icon: '🌑', tiers: '401–700' },
  { name: 'Cosmic Serpents', icon: '🌌', tiers: '501–800' },
  { name: 'Creator Giants', icon: '🌀', tiers: '601–900' },
  { name: 'Origin Guardians', icon: '🔥', tiers: '801–999' },
  { name: 'The First Hollow', icon: '🪐', tiers: '1000' },
]);

const WORLD_CRAFTING = Object.freeze([
  { name: 'Mining', icon: '⛏️' }, { name: 'Woodcutting', icon: '🪓' }, { name: 'Fishing', icon: '🎣' },
  { name: 'Farming', icon: '🌾' }, { name: 'Cooking', icon: '🍲' }, { name: 'Alchemy', icon: '⚗️' },
  { name: 'Enchanting', icon: '✨' }, { name: 'Engineering', icon: '⚙️' }, { name: 'Smithing', icon: '🔨' },
  { name: 'Tailoring', icon: '🧵' }, { name: 'Jewelry', icon: '💎' }, { name: 'Relic Crafting', icon: '🏺' },
  { name: 'World Crafting', icon: '🌍' },
]);

const WORLD_PROFESSIONS = Object.freeze([
  { name: 'Farmer', icon: '🌾' }, { name: 'Miner', icon: '⛏️' }, { name: 'Hunter', icon: '🏹' },
  { name: 'Blacksmith', icon: '🔨' }, { name: 'Engineer', icon: '⚙️' }, { name: 'Chef', icon: '🍳' },
  { name: 'Merchant', icon: '🏪' }, { name: 'Explorer', icon: '🧭' }, { name: 'Researcher', icon: '📚' },
  { name: 'Relic Hunter', icon: '🏺' }, { name: 'Kingdom Builder', icon: '🏰' }, { name: 'Creator Artisan', icon: '🌀' },
]);

const WORLD_FACTIONS = Object.freeze([
  { name: 'Nature Alliance', icon: '🌿', creed: 'Keep the Hollow growing.' },
  { name: 'Dreamkeepers', icon: '💤', creed: 'Remember what sleep forgets.' },
  { name: 'Voidborn', icon: '🕳️', creed: 'Nothing is wasted, not even emptiness.' },
  { name: 'Sky Kingdom', icon: '☁️', creed: 'The ladder should be walked, not owned.' },
  { name: 'Ancient Circle', icon: '🪶', creed: 'Older things deserve witnesses.' },
  { name: 'Creator Order', icon: '🌀', creed: 'A made thing may choose its maker.' },
  { name: 'Architect Council', icon: '📐', creed: 'Every world is load-bearing.' },
  { name: 'Origin Guardians', icon: '🔥', creed: 'The first fire is not a weapon.' },
]);

const WORLD_RELIGIONS = Object.freeze([
  { name: 'The First Hearth', icon: '🏡', belief: 'Every home is a small temple to the first fire.' },
  { name: 'The Sleeping Choir', icon: '💤', belief: 'Dreams are the oldest prayers and the safest ones.' },
  { name: 'The Empty Seat', icon: '🪑', belief: 'A throne left empty is a promise kept.' },
  { name: 'The Glass Garden', icon: '🪴', belief: 'Every broken thing can be replanted.' },
  { name: 'The Long Orbit', icon: '🪐', belief: 'Distance is a story, and every star is a listener.' },
  { name: 'The Second Knock', icon: '🚪', belief: 'The door will open when the world is ready to answer.' },
  { name: 'The Mended Loom', icon: '🧵', belief: 'A life is only finished when someone else can wear it.' },
  { name: 'The Quiet Archive', icon: '📚', belief: 'Nothing is forgotten while someone keeps reading.' },
]);

const WORLD_GUILD_FEATURES = Object.freeze([
  { name: 'Guild Creation', icon: '🏗️' }, { name: 'Guild Ranks', icon: '🎖️' },
  { name: 'Guild Quests', icon: '📜' }, { name: 'Guild Raids', icon: '🐉' },
  { name: 'Guild Wars', icon: '⚔️' }, { name: 'Guild Territories', icon: '🗺️' },
  { name: 'Guild Tournaments', icon: '🏆' }, { name: 'Guild Halls', icon: '🏰' },
]);

const WORLD_KINGDOM_STAGES = Object.freeze([
  { name: 'Villages', icon: '🏡' }, { name: 'Towns', icon: '🏘️' }, { name: 'Cities', icon: '🏙️' },
  { name: 'Kingdoms', icon: '🏰' }, { name: 'Empires', icon: '👑' }, { name: 'Floating Nations', icon: '☁️' },
  { name: 'Dimension Realms', icon: '🌀' }, { name: 'World States', icon: '🌍' },
]);

const WORLD_HOUSING = Object.freeze([
  { name: 'Player Homes', icon: '🏡' }, { name: 'Creature Habitats', icon: '🪺' }, { name: 'Guild Halls', icon: '🏰' },
  { name: 'Castles', icon: '🏯' }, { name: 'Kingdom Capitals', icon: '👑' }, { name: 'Floating Islands', icon: '☁️' },
  { name: 'Dream Estates', icon: '💤' }, { name: 'Creator Sanctums', icon: '🌀' },
]);

const WORLD_NPC_ROLES = Object.freeze([
  { name: 'Villagers', icon: '🧑' }, { name: 'Trainers', icon: '🥋' }, { name: 'Researchers', icon: '🔬' },
  { name: 'Merchants', icon: '🏪' }, { name: 'Guild Leaders', icon: '🎖️' }, { name: 'Raid Masters', icon: '🐉' },
  { name: 'Kings', icon: '👑' }, { name: 'Queens', icon: '👸' }, { name: 'Faction Leaders', icon: '🚩' },
  { name: 'Creator Avatars', icon: '🌀' },
]);

const WORLD_ACHIEVEMENTS = Object.freeze([
  { name: 'Collector', icon: '📚', goal: 'Complete one full world-record set.' },
  { name: 'Champion', icon: '🏆', goal: 'Win a ranked duel in every band.' },
  { name: 'Explorer', icon: '🧭', goal: 'Discover all eleven frontier regions.' },
  { name: 'Conqueror', icon: '⚔️', goal: 'Clear a raid in every ascension band.' },
  { name: 'Raid Master', icon: '🐉', goal: 'Lead a 20-player raid to a first clear.' },
  { name: 'Breeder', icon: '🥚', goal: 'Hatch a mutation from two different lines.' },
  { name: 'Kingdom Builder', icon: '🏰', goal: 'Raise a settlement to a world state.' },
  { name: 'Legend', icon: '🌟', goal: 'Reach tier 901 with one creature.' },
  { name: 'Creator', icon: '🌀', goal: 'Complete every Creator trial.' },
  { name: 'First Hollow', icon: '🪐', goal: 'Reach the one shared seat.' },
]);

const WORLD_TITLES = Object.freeze([
  { name: 'Creature Whisperer', icon: '🫶' }, { name: 'Dream Walker', icon: '💤' },
  { name: 'Void Tamer', icon: '🕳️' }, { name: 'Raid Slayer', icon: '🐉' },
  { name: 'Kingdom Lord', icon: '🏰' }, { name: 'World Builder', icon: '📐' },
  { name: 'Creator Chosen', icon: '🌀' }, { name: 'Origin Guardian', icon: '🔥' },
  { name: 'First Hollow Champion', icon: '🪐' },
]);

const WORLD_FORMS = Object.freeze([
  { name: 'Species', icon: '🧬' }, { name: 'Subspecies', icon: '🧬' }, { name: 'Regional Form', icon: '🗺️' },
  { name: 'Seasonal Form', icon: '🍂' }, { name: 'Ancient Form', icon: '🗿' }, { name: 'Prismatic Form', icon: '🌈' },
  { name: 'Mutation Form', icon: '🔮' }, { name: 'Boss Form', icon: '👑' }, { name: 'Raid Form', icon: '🐉' },
  { name: 'Void Form', icon: '🕳️' }, { name: 'Dream Form', icon: '💤' }, { name: 'Creator Form', icon: '🌀' },
  { name: 'First Hollow Form', icon: '🪐' },
]);

const WORLD_SKILL_TREES = Object.freeze([
  { name: 'Combat', icon: '⚔️' }, { name: 'Tank', icon: '🛡️' }, { name: 'Support', icon: '💗' },
  { name: 'Mage', icon: '🔮' }, { name: 'Summoner', icon: '🌀' }, { name: 'Healer', icon: '✨' },
  { name: 'Assassin', icon: '🗡️' }, { name: 'Explorer', icon: '🧭' }, { name: 'Crafting', icon: '🔨' },
  { name: 'Kingdom', icon: '🏰' }, { name: 'Creator', icon: '🌀' },
]);

const WORLD_WEAPON_TYPES = Object.freeze(['Swords', 'Greatswords', 'Axes', 'Spears', 'Daggers', 'Bows', 'Crossbows',
  'Wands', 'Staves', 'Gauntlets', 'Scythes', 'Relics', 'Creator Weapons', 'Origin Weapons']);

const WORLD_ARMOR_TYPES = Object.freeze(['Cloth', 'Leather', 'Chain', 'Plate', 'Crystal', 'Void', 'Dream', 'Cosmic',
  'Divine', 'Creator', 'Origin']);

const WORLD_ACCESSORY_TYPES = Object.freeze(['Rings', 'Amulets', 'Charms', 'Relics', 'Crowns', 'Artifacts', 'Totems',
  'Ancient Relics', 'Creator Relics']);

const WORLD_PVP_MODES = Object.freeze([
  { name: 'Duels', icon: '🤺' }, { name: 'Arena', icon: '🏟️' }, { name: 'Ranked', icon: '🏅' },
  { name: 'Guild Wars', icon: '⚔️' }, { name: 'Kingdom Wars', icon: '🏰' }, { name: 'Tournaments', icon: '🏆' },
  { name: 'Creator Championships', icon: '🌀' },
]);

const WORLD_MARKET_LAYERS = Object.freeze([
  { name: 'Trade Post', icon: '🏪' }, { name: 'Auction House', icon: '🔨' }, { name: 'Creature Market', icon: '🫶' },
  { name: 'Equipment Market', icon: '⚔️' }, { name: 'Relic Market', icon: '🏺' }, { name: 'Cross Server Trade', icon: '🌐' },
]);

const WORLD_QUEST_TYPES = Object.freeze([
  { name: 'Story Quests', icon: '📖' }, { name: 'Side Quests', icon: '📜' }, { name: 'Daily Quests', icon: '☀️' },
  { name: 'Weekly Quests', icon: '🗓️' }, { name: 'Legend Quests', icon: '🌟' }, { name: 'Guild Quests', icon: '🎖️' },
  { name: 'Faction Quests', icon: '🚩' }, { name: 'Raid Quests', icon: '🐉' }, { name: 'World Quests', icon: '🌍' },
  { name: 'Ascension Quests', icon: '🪜' }, { name: 'Origin Quests', icon: '🔥' },
]);

function worldElementCounter(attacker, defender) {
  const atk = String(attacker || '');
  const def = String(defender || '');
  if (!atk || !def) return 1;
  if (atk === def) return 1;
  if (atk === 'Aether' && def !== 'Aether') return 1.5;
  const beats = WORLD_ELEMENT_COUNTERS[atk] || [];
  if (beats.includes(def) || (beats.includes('Mortal') && WORLD_MORTAL_ELEMENTS.includes(def))) return 1.5;
  const reverse = WORLD_ELEMENT_COUNTERS[def] || [];
  if (reverse.includes(atk) || (reverse.includes('Mortal') && WORLD_MORTAL_ELEMENTS.includes(atk))) return 0.75;
  return 1;
}

function worldElementCounterLabel(attacker, defender) {
  const value = worldElementCounter(attacker, defender);
  return value > 1 ? 'strong' : value < 1 ? 'weak' : 'neutral';
}

function worldCritFor(profile) {
  const key = profile && profile.rarity ? profile.rarity.key : 'common';
  return WORLD_CRIT_BY_RARITY[key] || 2;
}

function worldCombatFor(profile) {
  const stats = (profile && profile.stats) || {};
  const attack = Math.max(1, Number(stats.attack) || 1);
  const magic = Math.max(1, Number(stats.magic) || 1);
  const defense = Math.max(1, Number(stats.defense) || 1);
  const resistance = Math.max(1, Number(stats.resistance) || 1);
  const agility = Math.max(0, Number(stats.agility) || 0);
  const luck = Math.max(0, Number(stats.luck) || 0);
  const rarity = profile && profile.rarity ? profile.rarity : null;
  const rankIndex = rarity && rarity.index ? Math.min(9, rarity.index - 1) : 0;
  const statusKey = WORLD_ELEMENT_STATUS[profile && profile.primary ? profile.primary : ''] || 'burn';
  const status = WORLD_STATUS_EFFECTS.find((row) => row.key === statusKey) || WORLD_STATUS_EFFECTS[0];
  return {
    physical: Math.max(1, Math.round(attack - defense)),
    magical: Math.max(1, Math.round(magic - resistance)),
    physicalPower: 1,
    magicalPower: 1,
    critChance: Math.min(75, Math.round(luck / 10)),
    critMultiplier: worldCritFor(profile),
    dodge: Math.min(40, Math.round(agility / 20)),
    bossDodge: Math.min(15, Math.round(agility / 20)),
    combo: WORLD_COMBO_STEPS,
    rank: WORLD_ABILITY_RANKS[rankIndex],
    status,
    statuses: WORLD_STATUS_EFFECTS,
  };
}

function worldCalendarFor(dateValue) {
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue || Date.now());
  const start = new Date(date.getFullYear(), 0, 1);
  const day = Math.max(0, Math.floor((date - start) / 86400000));
  const seasonIndex = Math.min(WORLD_SEASONS.length - 1, Math.floor(day / (365 / WORLD_SEASONS.length)));
  const weatherIndex = (day + Math.floor(date.getHours() / 3)) % WORLD_WEATHERS.length;
  return {
    season: WORLD_SEASONS[seasonIndex],
    weather: WORLD_WEATHERS[weatherIndex],
    day,
  };
}

function worldSystemSections(profile) {
  const combat = worldCombatFor(profile);
  return [
    {
      key: 'combat', name: 'Combat', icon: '⚔️',
      blurb: 'Physical and magical damage, critical strikes, dodge, combo and status effects.',
      rows: [
        `Physical ${combat.physical.toLocaleString()} · Magical ${combat.magical.toLocaleString()} vs a mirror defender`,
        `Critical ${combat.critChance}% at ${Math.round(combat.critMultiplier * 100)}% damage`,
        `Dodge ${combat.dodge}% · Boss dodge ${combat.bossDodge}%`,
        `Ability rank ${combat.rank} · Signature status ${combat.status.icon} ${combat.status.name}`,
        `Combo ${combat.combo.map((row) => `${row.hits} hit ${row.label}`).join(' · ')}`,
      ],
    },
    {
      key: 'elements', name: 'Elemental counters', icon: '🔥',
      blurb: 'Thirty elements with strong and weak matchups. Aether answers the mortal elements.',
      rows: Object.keys(WORLD_ELEMENT_COUNTERS).map((element) => `${element} > ${WORLD_ELEMENT_COUNTERS[element].join(', ')}`),
    },
    {
      key: 'world', name: 'Weather & seasons', icon: '🌦️',
      blurb: 'Eight weathers and eight seasons, layered over the Hollow’s existing scene weather.',
      rows: [
        ...WORLD_WEATHERS.map((row) => `${row.icon} ${row.name}: ${row.effect}`),
        ...WORLD_SEASONS.map((row) => `${row.icon} ${row.name}: ${row.effect}`),
      ],
    },
    {
      key: 'pve', name: 'Dungeons, raids & world bosses', icon: '🐉',
      blurb: 'Nine dungeon families, eight raid sizes and seven world-boss classes.',
      rows: [
        ...WORLD_DUNGEONS.map((row) => `${row.icon} ${row.name} · ${row.tiers} · ${row.boss}`),
        ...WORLD_RAIDS.map((row) => `${row.icon} ${row.name} · ${row.tiers}`),
        ...WORLD_WORLD_BOSSES.map((row) => `${row.icon} ${row.name} · ${row.tiers}`),
      ],
    },
    {
      key: 'crafting', name: 'Crafting & professions', icon: '🔨',
      blurb: 'Thirteen crafts and twelve professions, linked to the live market and care loops.',
      rows: [
        ...WORLD_CRAFTING.map((row) => `${row.icon} ${row.name}`),
        ...WORLD_PROFESSIONS.map((row) => `${row.icon} ${row.name}`),
      ],
    },
    {
      key: 'society', name: 'Factions, guilds & kingdoms', icon: '🏰',
      blurb: 'Eight factions, eight religions, eight guild features and eight kingdom stages.',
      rows: [
        ...WORLD_FACTIONS.map((row) => `${row.icon} ${row.name} — ${row.creed}`),
        ...WORLD_RELIGIONS.map((row) => `${row.icon} ${row.name} — ${row.belief}`),
        ...WORLD_GUILD_FEATURES.map((row) => `${row.icon} ${row.name}`),
        ...WORLD_KINGDOM_STAGES.map((row) => `${row.icon} ${row.name}`),
      ],
    },
    {
      key: 'housing', name: 'Housing & NPCs', icon: '🏡',
      blurb: 'Eight housing tiers and ten NPC roles, from village homes to Creator sanctums.',
      rows: [
        ...WORLD_HOUSING.map((row) => `${row.icon} ${row.name}`),
        ...WORLD_NPC_ROLES.map((row) => `${row.icon} ${row.name}`),
      ],
    },
    {
      key: 'collection', name: 'Titles & achievements', icon: '🏆',
      blurb: 'Nine world titles and ten account achievements that track the long game.',
      rows: [
        ...WORLD_TITLES.map((row) => `${row.icon} ${row.name}`),
        ...WORLD_ACHIEVEMENTS.map((row) => `${row.icon} ${row.name} — ${row.goal}`),
      ],
    },
    {
      key: 'forms', name: 'Forms & mutations', icon: '🔮',
      blurb: 'Thirteen creature forms, eleven skill trees, and the full mutation shelf.',
      rows: [
        ...WORLD_FORMS.map((row) => `${row.icon} ${row.name}`),
        ...WORLD_SKILL_TREES.map((row) => `${row.icon} ${row.name}`),
      ],
    },
    {
      key: 'gear', name: 'Weapons, armor & accessories', icon: '⚔️',
      blurb: 'Fourteen weapon families, eleven armor classes and nine accessory types.',
      rows: [
        ...WORLD_WEAPON_TYPES.map((row) => `⚔️ ${row}`),
        ...WORLD_ARMOR_TYPES.map((row) => `🛡️ ${row}`),
        ...WORLD_ACCESSORY_TYPES.map((row) => `💍 ${row}`),
      ],
    },
    {
      key: 'pvp', name: 'PvP & markets', icon: '🏅',
      blurb: 'Seven PvP modes and six market layers, all backed by the existing live systems.',
      rows: [
        ...WORLD_PVP_MODES.map((row) => `${row.icon} ${row.name}`),
        ...WORLD_MARKET_LAYERS.map((row) => `${row.icon} ${row.name}`),
      ],
    },
    {
      key: 'quests', name: 'Quest types', icon: '📜',
      blurb: 'Eleven quest families share one board, one reward budget and one care loop.',
      rows: WORLD_QUEST_TYPES.map((row) => `${row.icon} ${row.name}`),
    },
  ];
}

function worldSystemsSummary() {
  return {
    systems: 12,
    elements: Object.keys(WORLD_ELEMENT_COUNTERS).length,
    statuses: WORLD_STATUS_EFFECTS.length,
    weathers: WORLD_WEATHERS.length,
    seasons: WORLD_SEASONS.length,
    dungeons: WORLD_DUNGEONS.length,
    raids: WORLD_RAIDS.length,
    worldBosses: WORLD_WORLD_BOSSES.length,
    crafts: WORLD_CRAFTING.length,
    professions: WORLD_PROFESSIONS.length,
    factions: WORLD_FACTIONS.length,
    guildFeatures: WORLD_GUILD_FEATURES.length,
    kingdomStages: WORLD_KINGDOM_STAGES.length,
    housing: WORLD_HOUSING.length,
    achievements: WORLD_ACHIEVEMENTS.length,
    titles: WORLD_TITLES.length,
    forms: WORLD_FORMS.length,
    skillTrees: WORLD_SKILL_TREES.length,
  };
}

if (typeof window !== 'undefined') {
  window.WORLD_SYSTEMS_VERSION = WORLD_SYSTEMS_VERSION;
  window.WORLD_ELEMENT_COUNTERS = WORLD_ELEMENT_COUNTERS;
  window.WORLD_MORTAL_ELEMENTS = WORLD_MORTAL_ELEMENTS;
  window.WORLD_CRIT_BY_RARITY = WORLD_CRIT_BY_RARITY;
  window.WORLD_STATUS_EFFECTS = WORLD_STATUS_EFFECTS;
  window.WORLD_COMBO_STEPS = WORLD_COMBO_STEPS;
  window.WORLD_ABILITY_RANKS = WORLD_ABILITY_RANKS;
  window.WORLD_WEATHERS = WORLD_WEATHERS;
  window.WORLD_SEASONS = WORLD_SEASONS;
  window.WORLD_DUNGEONS = WORLD_DUNGEONS;
  window.WORLD_RAIDS = WORLD_RAIDS;
  window.WORLD_WORLD_BOSSES = WORLD_WORLD_BOSSES;
  window.WORLD_CRAFTING = WORLD_CRAFTING;
  window.WORLD_PROFESSIONS = WORLD_PROFESSIONS;
  window.WORLD_FACTIONS = WORLD_FACTIONS;
  window.WORLD_RELIGIONS = WORLD_RELIGIONS;
  window.WORLD_GUILD_FEATURES = WORLD_GUILD_FEATURES;
  window.WORLD_KINGDOM_STAGES = WORLD_KINGDOM_STAGES;
  window.WORLD_HOUSING = WORLD_HOUSING;
  window.WORLD_NPC_ROLES = WORLD_NPC_ROLES;
  window.WORLD_ACHIEVEMENTS = WORLD_ACHIEVEMENTS;
  window.WORLD_TITLES = WORLD_TITLES;
  window.WORLD_FORMS = WORLD_FORMS;
  window.WORLD_SKILL_TREES = WORLD_SKILL_TREES;
  window.WORLD_WEAPON_TYPES = WORLD_WEAPON_TYPES;
  window.WORLD_ARMOR_TYPES = WORLD_ARMOR_TYPES;
  window.WORLD_ACCESSORY_TYPES = WORLD_ACCESSORY_TYPES;
  window.WORLD_PVP_MODES = WORLD_PVP_MODES;
  window.WORLD_MARKET_LAYERS = WORLD_MARKET_LAYERS;
  window.WORLD_QUEST_TYPES = WORLD_QUEST_TYPES;
  window.worldElementCounter = worldElementCounter;
  window.worldElementCounterLabel = worldElementCounterLabel;
  window.worldCritFor = worldCritFor;
  window.worldCombatFor = worldCombatFor;
  window.worldCalendarFor = worldCalendarFor;
  window.worldSystemSections = worldSystemSections;
  window.worldSystemsSummary = worldSystemsSummary;
}
