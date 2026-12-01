/* World Engine: the creature-facing layer over the live 1,000-tier ladder.

   The ladder already answers "what tier is this?" and world-content answers
   "what exists at this tier?". This module answers the collector's question:
   "what is the complete creature record here?" It is deterministic from the
   tier, so no profile is stored and no second ladder is introduced. */

const WORLD_ENGINE_VERSION = 2;

/* The 32-field creature contract. It is deliberately the same contract the
   authored world records use, so a creature and a world object can sit on one
   page without two vocabularies. */
const WORLD_ENGINE_FIELDS = Object.freeze([
  { key: 'profile', label: 'Profile', icon: '🪪' },
  { key: 'tierNumber', label: 'Tier Number', icon: '🏅' },
  { key: 'ageStage', label: 'Age Stage', icon: '⏳' },
  { key: 'rarityTier', label: 'Rarity Tier', icon: '💎' },
  { key: 'ascensionTier', label: 'Ascension Tier', icon: '✨' },
  { key: 'elements', label: 'Elements', icon: '🔥' },
  { key: 'personality', label: 'Personality', icon: '🎭' },
  { key: 'appearance', label: 'Appearance', icon: '🎨' },
  { key: 'visualEffects', label: 'Visual Effects', icon: '🌠' },
  { key: 'stats', label: 'Stats', icon: '📊' },
  { key: 'powerScore', label: 'Power Score', icon: '⚡' },
  { key: 'abilities', label: 'Abilities', icon: '🌀' },
  { key: 'passiveSkills', label: 'Passive Skills', icon: '🪶' },
  { key: 'ultimateSkills', label: 'Ultimate Skills', icon: '💥' },
  { key: 'mutations', label: 'Mutations', icon: '🔮' },
  { key: 'equipment', label: 'Equipment', icon: '⚔️' },
  { key: 'skillTrees', label: 'Skill Trees', icon: '🌳' },
  { key: 'evolutionLine', label: 'Evolution Line', icon: '🧬' },
  { key: 'breedingData', label: 'Breeding Data', icon: '🥚' },
  { key: 'housingPreference', label: 'Housing Preference', icon: '🏡' },
  { key: 'kingdomRole', label: 'Kingdom Role', icon: '🏰' },
  { key: 'pvpRating', label: 'PvP Rating', icon: '⚔️' },
  { key: 'raidRating', label: 'Raid Rating', icon: '🐉' },
  { key: 'marketValue', label: 'Market Value', icon: '🪙' },
  { key: 'collectionValue', label: 'Collection Value', icon: '📚' },
  { key: 'titles', label: 'Titles', icon: '🏆' },
  { key: 'achievements', label: 'Achievements', icon: '🎖️' },
  { key: 'region', label: 'Region', icon: '🗺️' },
  { key: 'faction', label: 'Faction', icon: '🚩' },
  { key: 'questHooks', label: 'Quest Hooks', icon: '📜' },
  { key: 'worldImpact', label: 'World Impact', icon: '🌍' },
  { key: 'fullLore', label: 'Full Lore', icon: '📖' },
]);

/* The brief's 30 elements. The World Engine is the canon record, so it names
   all thirty even when a local sprite line uses a crossover element. */
const WORLD_ENGINE_ELEMENTS = Object.freeze([
  'Fire', 'Water', 'Earth', 'Wind', 'Lightning', 'Ice', 'Nature', 'Metal',
  'Crystal', 'Light', 'Shadow', 'Spirit', 'Dream', 'Void', 'Cosmic', 'Astral',
  'Time', 'Gravity', 'Sound', 'Poison', 'Blood', 'Tech', 'Rune', 'Chaos',
  'Aether', 'Plasma', 'Solar', 'Lunar', 'Storm', 'Arcane',
]);

const WORLD_ENGINE_PERSONALITIES = Object.freeze([
  { name: 'Brave', icon: '🔥', blurb: 'Meets the dangerous thing first and worries about the plan after.' },
  { name: 'Loyal', icon: '🤝', blurb: 'Keeps the promise after the reason for it has been forgotten.' },
  { name: 'Wise', icon: '📖', blurb: 'Speaks last, and usually says the thing everyone needed.' },
  { name: 'Playful', icon: '🎾', blurb: 'Treats the end of the world as a new game with unclear rules.' },
  { name: 'Protective', icon: '🛡️', blurb: 'Stands between the small thing and the weather.' },
  { name: 'Curious', icon: '🔍', blurb: 'Follows the question even when the answer has teeth.' },
  { name: 'Aggressive', icon: '⚔️', blurb: 'Believes a problem should be met at the speed of a decision.' },
  { name: 'Peaceful', icon: '🕊️', blurb: 'Wins by making the fight unnecessary.' },
  { name: 'Fearless', icon: '🌩️', blurb: 'Has not found the thing worth being afraid of yet.' },
  { name: 'Ancient', icon: '🗿', blurb: 'Remembers when the ladder was only a rumour.' },
  { name: 'Dreamy', icon: '💤', blurb: 'Is having two conversations, one of them asleep.' },
  { name: 'Chaotic', icon: '🌀', blurb: 'Makes a plan and then dares it to survive.' },
  { name: 'Mysterious', icon: '🌙', blurb: 'Answers the second question before the first is asked.' },
  { name: 'Noble', icon: '👑', blurb: 'Carries the room as if the room had asked to be carried.' },
  { name: 'Leader', icon: '📣', blurb: 'Makes other creatures braver by standing where they can see.' },
  { name: 'Strategist', icon: '♟️', blurb: 'Has already lost the fight three times in their head and fixed it.' },
  { name: 'Explorer', icon: '🧭', blurb: 'Treats the edge of the map as a personal invitation.' },
  { name: 'Guardian', icon: '🏰', blurb: 'Would rather be the wall than the crown.' },
]);

const WORLD_ENGINE_MUTATIONS = Object.freeze([
  { name: 'Albino', blurb: 'Colour drains to bone-white; the eyes keep the old hue.' },
  { name: 'Golden', blurb: 'A warm metallic sheen settles into every seam.' },
  { name: 'Shadowborn', blurb: 'The shadow arrives a half-beat before the body.' },
  { name: 'Crystalized', blurb: 'Clear facets grow where fur or scale once was.' },
  { name: 'Titan', blurb: 'The frame keeps growing after the shape is finished.' },
  { name: 'Mini', blurb: 'Everything about it is smaller except the presence.' },
  { name: 'Astral', blurb: 'A second outline floats just behind the first.' },
  { name: 'Ghost', blurb: 'The light passes through, politely.' },
  { name: 'Prismatic', blurb: 'Every angle returns a different colour.' },
  { name: 'Ancient Marked', blurb: 'A rune older than the band writes itself on the flank.' },
  { name: 'Void Touched', blurb: 'A clean black seam opens where the light should land.' },
  { name: 'Dream Blessed', blurb: 'A soft moonlit haze follows it into every room.' },
  { name: 'Creator Forged', blurb: 'Every edge has a maker’s mark that was not there yesterday.' },
  { name: 'Origin Seeded', blurb: 'A first-fire ember sits under the sternum and refuses to go out.' },
]);

/* One authored identity per band: ten prefixes × ten suffixes gives every tier
   in the band a unique name. Prefixes are globally unique, so names cannot
   collide across bands. */
const WORLD_ENGINE_BANDS = Object.freeze({
  mortal: {
    species: 'Hearthling',
    speciesBlurb: 'A small creature that grows by keeping a place and the people in it.',
    prefixes: ['Moss', 'Briar', 'Clover', 'Hearth', 'Amber', 'Willow', 'Dew', 'Puddle', 'Lantern', 'Thimble'],
    suffixes: ['ling', 'kit', 'cub', 'pup', 'sprout', 'wisp', 'keeper', 'bloom', 'trot', 'patch'],
    epithets: ['the First Light', 'the Kind Neighbor', 'the Lantern Between Worlds', 'the Small Brave Thing', 'the Doorstep Friend'],
    affinity: ['Nature', 'Earth', 'Water', 'Wind', 'Light'],
    lore: 'Mortal creatures are not lesser; they are the reason the ladder has a bottom step. Every kingdom above them began as a creature that decided to stay.',
  },
  hollow: {
    species: 'Courtborn',
    speciesBlurb: 'A creature shaped by an oath, a banner, and a table long enough for everyone.',
    prefixes: ['Crown', 'Oath', 'Banner', 'Keep', 'Court', 'Sigil', 'Scepter', 'Aegis', 'Hall', 'Vow'],
    suffixes: ['warden', 'knight', 'sentinel', 'guardian', 'champion', 'lord', 'sovereign', 'heir', 'shield', 'crown'],
    epithets: ['the Crown That Waited', 'the Oathkeeper', 'the Banner at the Gate', 'the Empty Pole', 'the First Court'],
    affinity: ['Light', 'Metal', 'Crystal', 'Arcane', 'Storm'],
    lore: 'The Hollow Ascension is the first rank that is given rather than grown. A Courtborn is what happens when a promise is handed a body and told to keep it.',
  },
  void: {
    species: 'Voidling',
    speciesBlurb: 'A creature that learned to keep a shape by refusing to become empty.',
    prefixes: ['Null', 'Umbra', 'Abyss', 'Rift', 'Gloom', 'Dread', 'Shade', 'Erebus', 'Nihil', 'Mire'],
    suffixes: ['born', 'shade', 'maw', 'husk', 'wraith', 'rupture', 'null', 'abyss', 'void', 'blight'],
    epithets: ['the Unmade', 'the Quiet Hunger', 'the Shape of No Shape', 'the Second Knock', 'the Thing Behind the Map'],
    affinity: ['Void', 'Shadow', 'Blood', 'Chaos', 'Poison'],
    lore: 'The Void Collapse took a hundred tiers out of the world and returned them upside down. Voidlings are the creatures that learned to stand on the ceiling without calling it a fall.',
  },
  dream: {
    species: 'Dreamer',
    speciesBlurb: 'A creature that is equally real in the sleeping and waking versions of the Hollow.',
    prefixes: ['Moth', 'Lull', 'Moon', 'Slumber', 'Reverie', 'Somnia', 'Night', 'Dream', 'Veil', 'Hush'],
    suffixes: ['dreamer', 'sleeper', 'moth', 'weaver', 'lucid', 'whisper', 'reverie', 'nightmare', 'song', 'veil'],
    epithets: ['the Dream That Refused to Wake', 'the Sleeping Page', 'the Moon’s First Reader', 'the Nightmare Gardener', 'the One Who Remembered'],
    affinity: ['Dream', 'Spirit', 'Lunar', 'Sound', 'Aether'],
    lore: 'The Dream Age lasted one season and nobody could agree whether it ended. Dreamers keep the door between the two answers open, and charge no toll.',
  },
  creator: {
    species: 'Genesis',
    speciesBlurb: 'A made thing that was given the right to leave, refuse, and rename itself.',
    prefixes: ['Genesis', 'Forge', 'Maker', 'Clay', 'Loom', 'Anvil', 'Spark', 'Prism', 'Seed', 'Draft'],
    suffixes: ['maker', 'shaper', 'wright', 'smith', 'genesis', 'mold', 'forge', 'seed', 'draft', 'hand'],
    epithets: ['the Unfinished God', 'the First Draft', 'the Hand That Made Hands', 'the Kind Maker', 'the World in Progress'],
    affinity: ['Aether', 'Crystal', 'Nature', 'Light', 'Arcane'],
    lore: 'The Genesis Assembly wrote the Laws of Making: a created thing must be able to leave, refuse, and choose a name. Every Genesis is a living argument about whether those laws were enough.',
  },
  cosmic: {
    species: 'Starling',
    speciesBlurb: 'A creature with a solar system for a heartbeat and a map for a spine.',
    prefixes: ['Star', 'Nova', 'Comet', 'Orbit', 'Nebula', 'Solar', 'Galaxy', 'Pulsar', 'Astra', 'Helio'],
    suffixes: ['keeper', 'lord', 'king', 'emperor', 'sovereign', 'wanderer', 'star', 'comet', 'flare', 'orbit'],
    epithets: ['the Black Sun', 'the Navigator of the Long Way Home', 'the Star-Eater', 'the Last Orbit', 'the Quiet Supernova'],
    affinity: ['Cosmic', 'Solar', 'Astral', 'Gravity', 'Plasma'],
    lore: 'Cosmic creatures measure distance in stories because distance stopped being the interesting part. The Star Choir gives every star a verse, including the ones that went out before anyone listened.',
  },
  multiverse: {
    species: 'Echo',
    speciesBlurb: 'A creature that is one self and every version of that self at once.',
    prefixes: ['Echo', 'Mirror', 'Fracture', 'Thread', 'Parallel', 'Quantum', 'Paradox', 'Clone', 'Braid', 'Else'],
    suffixes: ['walker', 'hopper', 'traveler', 'monarch', 'echo', 'self', 'thread', 'gate', 'mirror', 'shift'],
    epithets: ['the Other You', 'the Version That Chose Otherwise', 'the One Who Stayed', 'the Braided Self', 'the Infinite Understudy'],
    affinity: ['Time', 'Chaos', 'Aether', 'Astral', 'Dream'],
    lore: 'The Concord of Mirrors was built where two refugee camps disagreed about which one had won. An Echo is the road between the two answers, still under construction.',
  },
  origin: {
    species: 'Emberkin',
    speciesBlurb: 'A creature carrying the first fire in a body that has learned to walk.',
    prefixes: ['Ash', 'Pyre', 'Ember', 'Cinder', 'Coal', 'Flame', 'Dawn', 'Scorch', 'Kiln', 'Soot'],
    suffixes: ['keeper', 'guardian', 'flame', 'seed', 'lord', 'sovereign', 'fire', 'ember', 'dawn', 'coal'],
    epithets: ['the First Fire', 'the Ash Sovereign', 'the Lantern Without a Wick', 'the World Seed', 'the Last Ember'],
    affinity: ['Fire', 'Solar', 'Light', 'Earth', 'Spirit'],
    lore: 'The Origin Epoch is the age with the doors unlocked. Emberkin remember the first fire, and are politely suspicious of anyone who calls it a weapon.',
  },
  architect: {
    species: 'Architect',
    speciesBlurb: 'A creature that treats a world as a load-bearing promise with corners.',
    prefixes: ['Blueprint', 'Rune', 'Compass', 'Angle', 'Spire', 'Lattice', 'Glyph', 'Arch', 'Plumb', 'Mason'],
    suffixes: ['builder', 'maker', 'architect', 'sculptor', 'supreme', 'mason', 'glyph', 'plan', 'frame', 'world'],
    epithets: ['the Unbuilt', 'the World That Refused Its Plan', 'the Infinite Blueprint', 'the Load-Bearing Saint', 'the Architect of Doors'],
    affinity: ['Rune', 'Metal', 'Crystal', 'Gravity', 'Arcane'],
    lore: 'The Architect’s Table does not rule a country; it keeps the country from falling through the page. An Architect is what happens when a blueprint asks to be treated as a person.',
  },
  beyond: {
    species: 'Unbound',
    speciesBlurb: 'A creature that has outlived the last title anyone agreed on.',
    prefixes: ['Last', 'Infinite', 'Question', 'Absolute', 'Timeless', 'Eternal', 'Limit', 'Horizon', 'Beyond', 'Unbound'],
    suffixes: ['one', 'monarch', 'hollow', 'ascendant', 'reality', 'will', 'fate', 'command', 'author', 'horizon'],
    epithets: ['the Last Question', 'the Answer With No Door', 'the Infinite One', 'the Timeless Monarch', 'the One Who Remained'],
    affinity: ['Aether', 'Void', 'Time', 'Chaos', 'Cosmic'],
    lore: 'The Beyond is ninety-nine steps past the last title. Its creatures are not stronger than the ladder; they are what the ladder looks like when it stops pretending to end.',
  },
  firsthollow: {
    species: 'The First Hollow',
    speciesBlurb: 'The one creature that chose to remain a creature while standing in the last seat.',
    prefixes: [],
    suffixes: [],
    epithets: ['The One Who Stayed'],
    affinity: WORLD_ENGINE_ELEMENTS.slice(),
    lore: 'The First Hollow is not a throne. It is the door the first creature refused to turn into one. Every category arrives here as a facet, never as a second seat.',
  },
});

const WORLD_ENGINE_RECORD_LABELS = Object.freeze({
  profile: 'Profile', tierNumber: 'Tier Number', ageStage: 'Age Stage', rarityTier: 'Rarity Tier',
  ascensionTier: 'Ascension Tier', elements: 'Elements', personality: 'Personality',
  appearance: 'Appearance', visualEffects: 'Visual Effects', stats: 'Stats', powerScore: 'Power Score',
  abilities: 'Abilities', passiveSkills: 'Passive Skills', ultimateSkills: 'Ultimate Skills',
  mutations: 'Mutations', equipment: 'Equipment', skillTrees: 'Skill Trees', evolutionLine: 'Evolution Line',
  breedingData: 'Breeding Data', housingPreference: 'Housing Preference', kingdomRole: 'Kingdom Role',
  pvpRating: 'PvP Rating', raidRating: 'Raid Rating', marketValue: 'Market Value',
  collectionValue: 'Collection Value', titles: 'Titles', achievements: 'Achievements', region: 'Region',
  faction: 'Faction', questHooks: 'Quest Hooks', worldImpact: 'World Impact', fullLore: 'Full Lore',
});

function worldEngineClamp(value, min, max) {
  return Math.max(min, Math.min(max, Math.floor(Number(value) || min)));
}

function worldEngineArticle(word) {
  return /^[aeiou]/i.test(String(word || '')) ? 'an' : 'a';
}

function worldEngineWithoutThe(word) {
  return String(word || '').replace(/^The\s+/i, '');
}

function worldEngineCleanLore(text) {
  return String(text || '')
    .replace(/\bthe The\b/g, 'the')
    .replace(/\ba ([aeiou])/gi, 'an $1')
    .replace(/\s+/g, ' ')
    .trim();
}

function worldEnginePowerFor(stats) {
  const value = stats || {};
  const amount = (key) => Number(value[key]) || 0;
  return Math.max(1, Math.round(
    amount('health') * 0.25
    + amount('attack')
    + amount('magic')
    + amount('defense') * 0.8
    + amount('resistance') * 0.8
    + amount('speed') * 0.6
    + amount('agility') * 0.6
    + amount('luck') * 0.5
    + amount('soul') * 2
    + amount('ascension') * 4
    + amount('influence') * 8,
  ));
}

function worldEnginePersonalityFor(tier) {
  const value = worldEngineClamp(tier, 1, 1000);
  const primary = WORLD_ENGINE_PERSONALITIES[value % WORLD_ENGINE_PERSONALITIES.length];
  const secondIndex = (value * 7 + 5) % WORLD_ENGINE_PERSONALITIES.length;
  const secondary = WORLD_ENGINE_PERSONALITIES[secondIndex === WORLD_ENGINE_PERSONALITIES.indexOf(primary)
    ? (secondIndex + 1) % WORLD_ENGINE_PERSONALITIES.length
    : secondIndex];
  return { primary, secondary };
}

function worldEnginePick(list, index) {
  const rows = Array.isArray(list) ? list : [];
  return rows.length ? rows[Math.abs(index) % rows.length] : null;
}

function worldEngineNumber(value) {
  return Math.max(0, Math.round(Number(value) || 0)).toLocaleString();
}

function worldEngineBandMeta(key) {
  return WORLD_ENGINE_BANDS[String(key || '')] || null;
}

function worldEngineNameFor(tier) {
  const value = worldEngineClamp(tier, 1, 1000);
  const band = tierBandFor(value);
  const meta = worldEngineBandMeta(band.key);
  if (!meta || band.key === 'firsthollow') return 'The First Hollow';
  const offset = value - band.from;
  const prefix = meta.prefixes[offset % meta.prefixes.length];
  const suffix = meta.suffixes[Math.floor(offset / meta.prefixes.length) % meta.suffixes.length];
  return `${prefix}${suffix}`;
}

function worldEngineEpithetFor(tier) {
  const value = worldEngineClamp(tier, 1, 1000);
  const band = tierBandFor(value);
  const meta = worldEngineBandMeta(band.key);
  if (!meta) return 'the Unrecorded';
  const offset = value - band.from;
  return meta.epithets[(offset + value) % meta.epithets.length];
}

function worldEngineElementPairFor(tier) {
  const value = worldEngineClamp(tier, 1, 1000);
  if (value === 1000) return WORLD_ENGINE_ELEMENTS.slice();
  const band = tierBandFor(value);
  const meta = worldEngineBandMeta(band.key);
  const affinity = (meta && meta.affinity.length ? meta.affinity : WORLD_ENGINE_ELEMENTS).filter((name) => WORLD_ENGINE_ELEMENTS.includes(name));
  const pool = affinity.length ? affinity : WORLD_ENGINE_ELEMENTS;
  const primary = pool[(value * 7 + band.from) % pool.length];
  let secondary = pool[(value * 11 + 3) % pool.length];
  if (secondary === primary) secondary = pool[(pool.indexOf(primary) + 1) % pool.length];
  return [primary, secondary];
}

function worldEngineMutationsFor(tier, rarity) {
  const value = worldEngineClamp(tier, 1, 1000);
  if (value === 1000) return WORLD_ENGINE_MUTATIONS.slice();
  const count = rarity.index >= 7 ? 3 : rarity.index >= 4 ? 2 : 1;
  const start = tierHash(`world-engine|mutation|${value}`) % WORLD_ENGINE_MUTATIONS.length;
  const rows = [];
  for (let step = 0; rows.length < count && step < WORLD_ENGINE_MUTATIONS.length; step += 1) {
    const row = WORLD_ENGINE_MUTATIONS[(start + step * 3) % WORLD_ENGINE_MUTATIONS.length];
    if (!rows.some((entry) => entry.name === row.name)) rows.push(row);
  }
  return rows;
}

function worldEngineAbilityCountsFor(tier, rarity) {
  if (worldEngineClamp(tier, 1, 1000) === 1000) return { passives: 8, actives: 8, ultimates: 6 };
  const grants = tierAbilityGrants(rarity.key);
  return { passives: grants.passives, actives: grants.actives, ultimates: grants.ultimates };
}

function worldEngineUnique(values) {
  const seen = new Set();
  return (values || []).filter((value) => {
    const text = String(value || '').trim();
    if (!text || seen.has(text)) return false;
    seen.add(text);
    return true;
  });
}

function worldEngineEvolutionRowsFor(tier, band, rank) {
  if (tier === 1000) {
    return [{ tier: 1000, label: 'The First Hollow', note: 'The seat. No further evolution exists.' }];
  }
  if (band.key === 'mortal') {
    const offset = tier - 1;
    const ageIndex = Math.floor(offset / 10);
    const rarityIndex = offset % 10;
    const rows = [{ tier, label: rank.label, note: 'current form' }];
    if (tier < 100) {
      rows.push({ tier: tier + 1, label: tierRank(tier + 1).label, note: rarityIndex < 9 ? 'next rarity' : 'next age' });
    } else {
      rows.push({ tier: 101, label: tierRank(101).label, note: 'Hollow Ascension opens' });
    }
    const cap = Math.min(100, tier + 10);
    if (cap !== tier) rows.push({ tier: cap, label: tierRank(cap).label, note: 'band threshold' });
    return rows;
  }
  const rows = [{ tier, label: rank.label, note: 'current grade' }];
  if (tier < band.to) {
    rows.push({ tier: tier + 1, label: tierRank(tier + 1).label, note: 'next grade' });
    rows.push({ tier: band.to, label: tierRank(band.to).label, note: 'band cap' });
  } else {
    const nextTier = Math.min(1000, band.to + 1);
    rows.push({ tier: nextTier, label: tierRank(nextTier).label, note: nextTier === 1000 ? 'the shared seat' : 'next ascension' });
  }
  return rows;
}

function worldEngineAscensionRowsFor(tier, band) {
  return TIER_BANDS.map((row) => ({
    key: row.key,
    name: row.name,
    icon: row.icon,
    from: row.from,
    to: row.to,
    accent: row.accent,
    current: row.key === band.key,
    reached: row.from <= tier,
    endgame: row.endgame,
  }));
}

function worldEnginePvpFor(tier, rarity) {
  const value = worldEngineClamp(tier, 1, 1000);
  if (value === 1000) return { rating: 'Unique', bracket: 'The Seat', note: 'Not a duel opponent; a benchmark for every bracket.' };
  const letter = value >= 901 ? 'SSS' : value >= 701 ? 'SS' : value >= 501 ? 'S' : value >= 301 ? 'A' : value >= 101 ? 'B' : 'C';
  const bracket = `Tier ${value}`;
  const note = value >= 701 ? 'Bracket-defining; expects a full ascension build.'
    : value >= 301 ? 'Strong in its bracket; punishes a single-element build.'
      : value >= 101 ? 'Fair in its bracket; rewards care and a complete kit.'
        : 'Beginner bracket; care and bond matter more than raw stats.';
  return { rating: `${letter}${rarity.index >= 8 ? '+' : ''}`, bracket, note };
}

function worldEngineRaidFor(tier, rarity) {
  const value = worldEngineClamp(tier, 1, 1000);
  if (value === 1000) return { rating: 'Unique', bracket: 'The Seat', note: 'The final benchmark; no repeatable loot table.' };
  const letter = value >= 901 ? 'SS' : value >= 701 ? 'S' : value >= 501 ? 'A' : value >= 301 ? 'B' : value >= 101 ? 'C' : 'D';
  return {
    rating: `${letter}${rarity.index >= 8 ? '+' : ''}`,
    bracket: `Tier ${value}`,
    note: value >= 501 ? 'Cooperative value scales with the band; brings a phase tool, not just damage.'
      : 'Useful in a supporting role; the raid still expects a higher-band anchor.',
  };
}

function worldEngineCollectionFor(tier, band, records) {
  const filed = Array.isArray(records) ? records.filter((record) => {
    if (typeof state === 'undefined' || !state || !state.worldContent || !Array.isArray(state.worldContent.discovered)) return false;
    return state.worldContent.discovered.includes(record.id);
  }).length : 0;
  return {
    slot: `World Engine #${String(tier).padStart(4, '0')} / 1000`,
    filed,
    total: Array.isArray(records) ? records.length : 9,
    set: band.name,
    text: `${filed}/${Array.isArray(records) ? records.length : 9} world records filed at this tier · ${band.name} set.`,
  };
}

function worldEngineLoreFor(profile, band, record) {
  const base = `${profile.name}, ${profile.epithet}, is ${worldEngineArticle(profile.species)} ${profile.species} of the ${band.name}.`;
  const meta = worldEngineBandMeta(band.key);
  const bandLore = meta && meta.lore ? meta.lore : (band.blurb || '');
  if (!record) return `${base} ${bandLore}`;
  const region = worldEngineWithoutThe(record.region || band.name);
  const faction = worldEngineWithoutThe(record.faction || band.name);
  const hook = Array.isArray(record.questHooks) && record.questHooks.length ? record.questHooks[0] : `the ${band.name} record`;
  return `${base} ${bandLore} It is recorded at ${region}, kept by the ${faction}, and its trial is simple: ${hook} ${record.worldImpact || ''}`.replace(/\s+/g, ' ').trim();
}

function worldEngineProfileFor(tierValue) {
  const tier = worldEngineClamp(tierValue, 1, 1000);
  const band = tierBandFor(tier);
  const rank = tierRank(tier);
  /* The mortal band carries a precise age and rarity on its rank. Ascended
     bands use their title and grade instead, so the World Engine reads depth
     through the band and gives the creature the Ancient age plus a rarity that
     climbs from Legendary at the band gate to Eternal at its cap. */
  const mortalBand = band.key === 'mortal';
  const depth = band.to > band.from ? (tier - band.from) / (band.to - band.from) : 1;
  const ascendedRarityIndex = Math.min(9, 5 + Math.floor(depth * 4.999));
  const age = mortalBand ? (rank.age || TIER_AGES[0]) : TIER_AGES[9];
  const rarity = mortalBand ? (rank.rarity || TIER_RARITIES[0]) : TIER_RARITIES[ascendedRarityIndex];
  const meta = worldEngineBandMeta(band.key) || WORLD_ENGINE_BANDS.mortal;
  const name = worldEngineNameFor(tier);
  const epithet = worldEngineEpithetFor(tier);
  const elements = worldEngineElementPairFor(tier);
  const primary = elements[0];
  const secondary = elements[1] || elements[0];
  const records = typeof worldRecordsForTier === 'function' ? worldRecordsForTier(tier) : [];
  const weapon = records.find((record) => record.category === 'weapon') || (typeof worldRecordFor === 'function' ? worldRecordFor('weapon', tier) : null);
  const item = records.find((record) => record.category === 'item') || (typeof worldRecordFor === 'function' ? worldRecordFor('item', tier) : null);
  const kingdom = records.find((record) => record.category === 'kingdom') || (typeof worldRecordFor === 'function' ? worldRecordFor('kingdom', tier) : null);
  const event = records.find((record) => record.category === 'event') || (typeof worldRecordFor === 'function' ? worldRecordFor('event', tier) : null);
  const boss = records.find((record) => record.category === 'boss') || (typeof worldRecordFor === 'function' ? worldRecordFor('boss', tier) : null);
  const npc = records.find((record) => record.category === 'npc') || (typeof worldRecordFor === 'function' ? worldRecordFor('npc', tier) : null);
  const region = records.find((record) => record.category === 'region') || (typeof worldRecordFor === 'function' ? worldRecordFor('region', tier) : null);
  const faction = records.find((record) => record.category === 'faction') || (typeof worldRecordFor === 'function' ? worldRecordFor('faction', tier) : null);
  const mutations = worldEngineMutationsFor(tier, rarity);
  const personality = worldEnginePersonalityFor(tier);
  const counts = worldEngineAbilityCountsFor(tier, rarity);
  const bandAbilities = Array.isArray(band.abilities) && band.abilities.length ? band.abilities : ['First Light'];
  const recordAbilities = weapon && Array.isArray(weapon.abilities) ? weapon.abilities : [];
  const activePool = worldEngineUnique([
    ...bandAbilities,
    ...recordAbilities,
    `${primary} Pulse`,
    `${secondary} Convergence`,
    `${epithet}: Final Shape`,
  ]);
  const passivePool = worldEngineUnique([
    `${band.name} Memory`,
    `${meta.species} Instinct`,
    `${primary} Affinity`,
    `${secondary} Resonance`,
    `${rarity.name} Presence`,
    `${age.name} Patience`,
    `${faction ? faction.name : band.name} Oath`,
    `${region ? region.name : band.name} Step`,
    `${mutations[0] ? mutations[0].name : 'Hollow'} Mark`,
    `${epithet} Echo`,
    'Unbroken Bond',
    'Care Before Combat',
  ]);
  const ultimatePool = worldEngineUnique([
    ...bandAbilities.slice().reverse(),
    `${epithet}: Final Shape`,
    `${primary} ${secondary} Convergence`,
    `${band.name} Ascension`,
    'The First Hollow Remembers',
    `${rarity.name} ${epithet}`,
    `${band.name} Finale`,
    `${primary} Requiem`,
  ]);
  const abilities = activePool.slice(0, counts.actives);
  const passives = passivePool.slice(0, counts.passives);
  const ultimates = ultimatePool.slice(0, counts.ultimates);

  const stats = {};
  const statRows = [];
  if (tier === 1000) {
    TIER_STAT_KEYS.forEach((key) => { stats[key] = 1000000; });
  } else {
    const base = tierStats(tier, age.key, rarity.key);
    const factor = 1 + Math.max(0, tier - 1) / 50;
    TIER_STAT_KEYS.forEach((key) => {
      stats[key] = Math.max(1, Math.round((Number(base.values[key]) || 1) * factor));
    });
  }
  TIER_STAT_KEYS.forEach((key) => {
    statRows.push({
      key,
      label: TIER_STAT_META[key].label,
      icon: TIER_STAT_META[key].icon,
      value: stats[key],
    });
  });
  const powerScore = worldEnginePowerFor(stats);
  const impact = tier === 1000 ? 10 : Math.min(10, 1 + Math.floor(tier / 100) + (rarity.index >= 7 ? 1 : 0));
  const pvp = worldEnginePvpFor(tier, rarity);
  const raid = worldEngineRaidFor(tier, rarity);
  const collection = worldEngineCollectionFor(tier, band, records);
  const evolutionRows = worldEngineEvolutionRowsFor(tier, band, rank);
  const ascensionRows = worldEngineAscensionRowsFor(tier, band);
  const treePool = typeof WORLD_SKILL_TREES !== 'undefined'
    ? WORLD_SKILL_TREES.map((row) => row.name)
    : ['Combat', 'Tank', 'Support', 'Mage', 'Summoner', 'Healer', 'Assassin', 'Explorer', 'Crafting', 'Kingdom', 'Creator'];
  const skillTrees = worldEngineUnique([
    worldEnginePick(treePool, tier),
    worldEnginePick(treePool, tier + 4),
    worldEnginePick(treePool, tier + 8),
  ]);
  const housingPool = typeof WORLD_HOUSING !== 'undefined' ? WORLD_HOUSING.map((row) => row.name) : ['Player Homes', 'Creature Habitats', 'Guild Halls', 'Castles'];
  const housingName = worldEnginePick(housingPool, tier + (region ? region.name.length : 0)) || 'Creature Habitat';
  const equipmentRows = [
    { slot: 'Main hand', name: weapon ? weapon.name : `${band.name} relic` },
    { slot: 'Off hand / relic', name: item ? item.name : `${band.name} keepsake` },
    { slot: 'Accessory', name: `${rarity.name} ${meta.species} sigil` },
  ];
  const personalityText = `${personality.primary.icon} ${personality.primary.name} / ${personality.secondary.icon} ${personality.secondary.name} — ${personality.primary.blurb} ${personality.secondary.blurb}`;
  const titleRows = worldEngineUnique([
    tier === 1000 ? 'Origin of All Sprites' : rank.label,
    band.name,
    epithet,
    tier >= 901 ? 'Beyond Reality' : tier >= 701 ? 'World Seed' : tier >= 501 ? 'Star Keeper' : tier >= 301 ? 'Dream Lord' : 'Hollow Citizen',
  ]);
  const achievementPool = typeof WORLD_ACHIEVEMENTS !== 'undefined' ? WORLD_ACHIEVEMENTS : [];
  const achievementRows = worldEngineUnique([
    achievementPool.length ? `${worldEnginePick(achievementPool, tier).name}: ${worldEnginePick(achievementPool, tier).goal}` : 'File every world record at this tier.',
    achievementPool.length ? `${worldEnginePick(achievementPool, tier + 3).name}: ${worldEnginePick(achievementPool, tier + 3).goal}` : `Win a duel in the ${pvp.bracket} bracket.`,
    `File all nine world records at tier ${tier}.`,
  ]);
  const questHooks = worldEngineUnique([
    npc ? `${npc.name} needs a ${meta.species.toLowerCase()} to carry word to ${region ? region.name : band.name}.` : `Carry the ${band.name} record to ${region ? region.name : 'the frontier'}.`,
    faction ? `${faction.name} will trade standing for proof from ${boss ? boss.name : band.name}.` : `Earn the ${band.name} faction's trust.`,
    event ? `${event.name} opens only for a creature at tier ${tier}.` : `Witness the ${band.name} era event.`,
  ]);
  const regionName = region ? region.name : band.name;
  const factionName = faction ? faction.name : band.name;
  const marketNumber = Math.round(powerScore * (1 + rarity.mult / 4));
  const marketValue = `≈ ${worldEngineNumber(marketNumber)} influence · ${rarity.name} ${band.name} shelf`;
  const collectionValue = `#${String(tier).padStart(4, '0')} / 1000 · ${collection.filed}/${collection.total} filed · ${band.name} world set`;
  const housingPreference = `${housingName} · ${regionName}`;
  const compatible = (meta.affinity || []).filter((element) => element !== primary && element !== secondary).slice(0, 3);
  const appearance = `${name} is a ${tier < 100 ? 'small' : tier < 400 ? 'medium' : tier < 800 ? 'large' : 'world-sized'} ${meta.species.toLowerCase()} with a ${primary.toLowerCase()} coat and ${secondary.toLowerCase()} markings. ${weapon ? weapon.appearance : band.blurb} The ${mutations[0] ? mutations[0].name.toLowerCase() : 'hollow'} mutation shows as ${mutations[0] ? mutations[0].blurb.toLowerCase() : 'a mark that only appears in certain light.'}`;
  const visualEffects = worldEngineUnique([
    ...(Array.isArray(band.visuals) ? band.visuals : []),
    rarity.effect,
    mutations[0] ? mutations[0].blurb : '',
    tier === 1000 ? 'all thirty elements burning at once' : `${primary} and ${secondary} motes`,
  ]);
  const lore = worldEngineLoreFor({ name, epithet, species: meta.species }, band, weapon);
  const recordLore = weapon && weapon.lore
    ? [weapon.lore.origin, weapon.lore.history, weapon.lore.impact].filter(Boolean).join(' ')
    : '';
  const fullLore = worldEngineCleanLore(`${lore} ${recordLore}`);
  const breeding = compatible.length
    ? `Compatible with ${compatible.join(', ')} lines. Offspring inherit one element, one mutation and one passive; crossing bands requires a Creator Ascension relic.`
    : 'Compatible with every element at the shared seat; no offspring can inherit the seat itself.';
  const breedingData = breeding;
  const kingdomRole = kingdom ? `${kingdom.name} — ${kingdom.kingdomRole}` : `${band.name} — unclaimed role`;
  const worldImpact = `${weapon ? weapon.worldImpact : `${name} changes ${band.name} by making its tier legible.`} Impact rating ${impact}/10.`;
  const endgame = `${band.endgame || 'The First Hollow Campaign'}${tier === 1000 ? ' · The First Hollow Campaign' : ''}`;
  const fields = [
    { key: 'profile', label: 'Profile', icon: '🪪', value: `${name} — ${epithet} · ${meta.species}` },
    { key: 'tierNumber', label: 'Tier Number', icon: '🏅', value: `Tier ${tier} · ${band.name} · ${rank.label}` },
    { key: 'ageStage', label: 'Age Stage', icon: '⏳', value: `${age.icon} ${age.name} — ${age.blurb}` },
    { key: 'rarityTier', label: 'Rarity Tier', icon: '💎', value: `${rarity.icon} ${rarity.name} — ${rarity.effect}; ×${rarity.mult}` },
    { key: 'ascensionTier', label: 'Ascension Tier', icon: '✨', value: `${band.name} · ${rank.label}` },
    { key: 'elements', label: 'Elements', icon: '🔥', value: elements.join(' / ') },
    { key: 'personality', label: 'Personality', icon: '🎭', value: personalityText },
    { key: 'appearance', label: 'Appearance', icon: '🎨', value: appearance },
    { key: 'visualEffects', label: 'Visual Effects', icon: '🌠', value: visualEffects.join(' · ') },
    { key: 'stats', label: 'Stats', icon: '📊', value: `${statRows.slice(0, 6).map((row) => `${row.label} ${row.value.toLocaleString()}`).join(' · ')} · Power ${powerScore.toLocaleString()}` },
    { key: 'powerScore', label: 'Power Score', icon: '⚡', value: `${powerScore.toLocaleString()} — (HP×.25)+(ATK×1)+(MAG×1)+(DEF×.8)+(RES×.8)+(SPD×.6)+(AGI×.6)+(LUK×.5)+(Soul×2)+(Ascension×4)+(World Influence×8)` },
    { key: 'abilities', label: 'Abilities', icon: '🌀', value: abilities.length ? abilities.join(' · ') : 'No active ability at this rarity; the first active opens at Uncommon.' },
    { key: 'passiveSkills', label: 'Passive Skills', icon: '🪶', value: passives.join(' · ') },
    { key: 'ultimateSkills', label: 'Ultimate Skills', icon: '💥', value: ultimates.length ? ultimates.join(' · ') : 'No ultimate at this rarity; the first ultimate opens at Legendary.' },
    { key: 'mutations', label: 'Mutations', icon: '🔮', value: mutations.map((row) => `${row.name}: ${row.blurb}`).join(' · ') },
    { key: 'equipment', label: 'Equipment', icon: '⚔️', value: equipmentRows.map((row) => `${row.slot}: ${row.name}`).join(' · ') },
    { key: 'skillTrees', label: 'Skill Trees', icon: '🌳', value: skillTrees.join(' · ') },
    { key: 'evolutionLine', label: 'Evolution Line', icon: '🧬', value: evolutionRows.map((row) => `Tier ${row.tier} ${row.label} (${row.note})`).join(' → ') },
    { key: 'breedingData', label: 'Breeding Data', icon: '🥚', value: breedingData },
    { key: 'housingPreference', label: 'Housing Preference', icon: '🏡', value: housingPreference },
    { key: 'kingdomRole', label: 'Kingdom Role', icon: '🏰', value: kingdomRole },
    { key: 'pvpRating', label: 'PvP Rating', icon: '⚔️', value: `${pvp.rating} · ${pvp.bracket}. ${pvp.note}` },
    { key: 'raidRating', label: 'Raid Rating', icon: '🐉', value: `${raid.rating} · ${raid.bracket}. ${raid.note}` },
    { key: 'marketValue', label: 'Market Value', icon: '🪙', value: marketValue },
    { key: 'collectionValue', label: 'Collection Value', icon: '📚', value: collectionValue },
    { key: 'titles', label: 'Titles', icon: '🏆', value: titleRows.join(' · ') },
    { key: 'achievements', label: 'Achievements', icon: '🎖️', value: achievementRows.join(' · ') },
    { key: 'region', label: 'Region', icon: '🗺️', value: regionName },
    { key: 'faction', label: 'Faction', icon: '🚩', value: factionName },
    { key: 'questHooks', label: 'Quest Hooks', icon: '📜', value: questHooks.join(' · ') },
    { key: 'worldImpact', label: 'World Impact', icon: '🌍', value: worldImpact },
    { key: 'fullLore', label: 'Full Lore', icon: '📖', value: fullLore },
  ];

  const profile = {
    version: WORLD_ENGINE_VERSION,
    tier,
    name,
    epithet,
    species: meta.species,
    band,
    rank,
    age,
    rarity,
    elements,
    primary,
    secondary,
    mutationRows: mutations,
    mutations,
    abilities,
    passives,
    ultimates,
    counts,
    statRows,
    stats,
    powerScore,
    records,
    collection,
    evolutionRows,
    ascensionRows,
    pvp,
    raid,
    impact,
    fields,
    worldRecord: weapon,
    event,
    boss,
    npc,
    region,
    faction,
    kingdom,
    lore,
    breeding,
    appearance,
    visualEffects,
    kingdomRole,
    worldImpact,
    endgame,
    personality,
    personalityText,
    equipmentRows,
    skillTrees,
    housingName,
    housingPreference,
    marketValue,
    marketNumber,
    collectionValue,
    titleRows,
    achievementRows,
    regionName,
    factionName,
    questHooks,
    fullLore,
  };
  if (typeof worldCombatFor === 'function') profile.combat = worldCombatFor(profile);
  return profile;
}

function worldEngineProfileText(profile) {
  if (!profile) return '';
  const lines = [
    `${profile.name}, ${profile.epithet}`,
    `Tier ${profile.tier} / 1000 · ${profile.band.name}`,
    '',
  ];
  (profile.fields || []).forEach((field) => {
    lines.push(`${field.label}: ${field.value}`);
  });
  if (Array.isArray(profile.records) && profile.records.length) {
    lines.push('', 'World records at this tier:');
    profile.records.forEach((record) => lines.push(`- ${record.categoryLabel}: ${record.name} — ${record.subtitle}`));
  }
  lines.push('', 'Sprite Hollow · https://www.spriteshollowsgames.com');
  return lines.join('\n');
}

function worldEngineRecordValue(value) {
  if (Array.isArray(value)) return value.join(' · ');
  if (value && typeof value === 'object') return Object.entries(value).map(([key, row]) => `${key}: ${row}`).join(' · ');
  return String(value === undefined || value === null ? '' : value);
}

if (typeof window !== 'undefined') {
  window.WORLD_ENGINE_VERSION = WORLD_ENGINE_VERSION;
  window.WORLD_ENGINE_FIELDS = WORLD_ENGINE_FIELDS;
  window.WORLD_ENGINE_ELEMENTS = WORLD_ENGINE_ELEMENTS;
  window.WORLD_ENGINE_PERSONALITIES = WORLD_ENGINE_PERSONALITIES;
  window.WORLD_ENGINE_MUTATIONS = WORLD_ENGINE_MUTATIONS;
  window.WORLD_ENGINE_BANDS = WORLD_ENGINE_BANDS;
  window.WORLD_ENGINE_RECORD_LABELS = WORLD_ENGINE_RECORD_LABELS;
  window.worldEngineProfileFor = worldEngineProfileFor;
  window.worldEngineProfileText = worldEngineProfileText;
  window.worldEngineNameFor = worldEngineNameFor;
  window.worldEnginePowerFor = worldEnginePowerFor;
  window.worldEnginePersonalityFor = worldEnginePersonalityFor;
  window.worldEngineCleanLore = worldEngineCleanLore;
  window.worldEngineRecordValue = worldEngineRecordValue;
}
