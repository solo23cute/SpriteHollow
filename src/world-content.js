/* World-content generator. Pure functions only: every record is derived from
   the live tier ladder and the authored rows in data-world-content.js, so the
   save never stores a duplicate of the world.

   One canonical weapon and item exist for every tier 1-999. Regions, NPCs,
   kingdoms, events, bosses, civilizations and factions are stable band anchors.
   Tier 1000 is a single shared First Hollow record with nine category facets. */

const WORLD_CONTENT_ROLE_FACTOR = {
  weapon: 1, item: 0.9, region: 0.85, npc: 0.7, kingdom: 0.85,
  event: 0.9, boss: 1, civilization: 0.9, faction: 0.7,
};

const WORLD_CONTENT_BAND_ELEMENTS = {
  mortal: ['nature', 'light'],
  hollow: ['light', 'metal'],
  void: ['void', 'shadow'],
  dream: ['dream', 'lunar'],
  creator: ['aether', 'arcane'],
  cosmic: ['cosmic', 'astral'],
  multiverse: ['time', 'chaos'],
  origin: ['fire', 'solar'],
  architect: ['rune', 'crystal'],
  beyond: ['aether', 'void'],
  firsthollow: ['aether', 'astral'],
};

const WORLD_CONTENT_BOSS_ROLES = {
  weapon: 'Duelist / signature weapon',
  item: 'Relic / support item',
  region: 'Frontier / exploration',
  npc: 'Quest giver / trust arc',
  kingdom: 'Court / kingdom seat',
  event: 'World event / era beat',
  boss: 'Raid / trial boss',
  civilization: 'Culture / lore faction',
  faction: 'Allegiance / reputation',
};

function worldWhole(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.floor(n) : fallback;
}

function worldClamp(value, min, max) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

function worldBandForTier(tier) {
  if (typeof tierBandFor === 'function') return tierBandFor(tier);
  const value = worldClamp(tier, 1, 1000);
  return WORLD_BANDS.find((row) => value >= row.from && value <= row.to) || WORLD_BANDS[0];
}

function worldBandRowFor(key) {
  return WORLD_BANDS_BY_KEY[String(key || '')] || null;
}

function worldBandFrom(key) {
  if (typeof TIER_BANDS_BY_KEY !== 'undefined' && TIER_BANDS_BY_KEY[key]) return TIER_BANDS_BY_KEY[key].from;
  return 1;
}

function worldRankFor(tier) {
  if (typeof tierRank === 'function') return tierRank(tier);
  const band = worldBandForTier(tier);
  return { tier, band, title: band.name, grade: 1, gradeLabel: 'I', label: band.name };
}

function worldCategoryMetaFor(category) {
  return WORLD_CONTENT_CATEGORY_META[String(category || '')] || null;
}

function worldBudget(tier) {
  const value = worldClamp(tier, 1, 1000);
  const offset = value - 1;
  return 100 + 9 * offset + 0.02 * offset * offset;
}

function worldRecordId(category, tier) {
  const key = String(category || '');
  const meta = worldCategoryMetaFor(key);
  if (!meta) return '';
  if (worldWhole(tier, 0) === 1000) return 'world:firsthollow:1000';
  if (meta.perTier) return `world:${key}:${worldClamp(tier, 1, 1000)}`;
  return `world:${key}:${worldBandForTier(tier).key}`;
}

function worldArchetypeFor(row) {
  const key = row && row.weapon ? row.weapon.archetype : '';
  return WORLD_ARCHETYPES.find((arch) => arch.key === key) || WORLD_ARCHETYPES[0];
}

function worldItemTypeFor(row) {
  const key = row && row.item ? row.item.type : '';
  return WORLD_ITEM_TYPES.find((type) => type.key === key) || WORLD_ITEM_TYPES[0];
}

function worldRecordName(category, tier, row, rank) {
  if (worldWhole(tier, 0) === 1000) return 'The First Hollow';
  if (category === 'weapon') return `${row.weapon.family} ${row.weapon.form} ${rank.label}`.trim();
  if (category === 'item') return `${row.item.set} ${row.item.form} ${rank.label}`.trim();
  if (category === 'region') return row.region.name;
  if (category === 'npc') return row.npc.name;
  if (category === 'kingdom') return row.kingdom.name;
  if (category === 'event') return row.event.name;
  if (category === 'boss') return row.boss.name;
  if (category === 'civilization') return row.civilization.name;
  if (category === 'faction') return row.faction.name;
  return row.name;
}

function worldRecordSubtitle(category, tier, row, rank) {
  if (worldWhole(tier, 0) === 1000) return `${WORLD_CONTENT_CATEGORY_META[category].singular} facet of the shared tier-1000 record`;
  if (category === 'weapon') return `${worldArchetypeFor(row).name} · ${rank.label} · ${row.weapon.material}`;
  if (category === 'item') return `${worldItemTypeFor(row).name} · ${rank.label} · ${row.item.set}`;
  if (category === 'region') return `${row.region.biome} frontier · ${rank.band.name}`;
  if (category === 'npc') return `${row.npc.title} · ${row.npc.role}`;
  if (category === 'kingdom') return `${row.kingdom.seat} · ${row.kingdom.role}`;
  if (category === 'event') return `${row.event.role} · ${rank.band.name}`;
  if (category === 'boss') return `${row.boss.role} · ${rank.band.name}`;
  if (category === 'civilization') return `${row.civilization.trait} · ${rank.band.name}`;
  return `${row.faction.creed} · ${rank.band.name}`;
}

function worldCardAppearance(category, row, rank) {
  const meta = WORLD_CONTENT_CATEGORY_META[category];
  const base = row.region.name;
  if (category === 'weapon') return `${row.weapon.family} work in ${row.weapon.material}: ${row.weapon.form.toLowerCase()} with ${row.weapon.trait.toLowerCase()} Rank marks: ${rank.label}.`;
  if (category === 'item') return `${row.item.set} ${row.item.form.toLowerCase()} cut from ${row.item.material}; ${row.item.trait.toLowerCase()} Rank marks: ${rank.label}.`;
  if (category === 'region') return `${row.region.icon} ${row.region.name}: ${row.region.blurb} Its border is marked by ${row.visuals[0]}.`;
  if (category === 'npc') return `${row.npc.title} of ${base}, carrying ${row.visuals[0]} and a ledger of everyone they have not forgotten.`;
  if (category === 'kingdom') return `${row.kingdom.icon} ${row.kingdom.name}, seated at ${row.kingdom.seat}. ${row.kingdom.role.toLowerCase()} with ${row.visuals.join(', ')}.`;
  if (category === 'event') return `${row.event.icon} ${row.event.name}: ${row.event.role.toLowerCase()} that leaves ${row.visuals[0]} in the air.`;
  if (category === 'boss') return `${row.boss.name}, ${row.boss.title.toLowerCase()}. ${row.visuals.join(', ')} gather before it moves.`;
  if (category === 'civilization') return `${row.civilization.icon} ${row.civilization.name}: ${row.civilization.trait}`;
  return `${row.faction.icon} ${row.faction.name}: ${row.faction.creed}`;
}

function worldCardPersonality(category, row) {
  if (category === 'weapon') return `Patient; answers only when asked; prefers ${row.weapon.material} to polish.`;
  if (category === 'item') return `Quiet; keeps one promise; dislikes being called a tool.`;
  if (category === 'region') return `Storied; generous to travellers; remembers every road that left.`;
  if (category === 'npc') return `Curious; loyal to ${row.faction.name}; has one unresolved argument with ${row.boss.name}.`;
  if (category === 'kingdom') return `Formal; proud of ${row.civilization.name}; slow to declare a war and slower to end one.`;
  if (category === 'event') return `Inevitable; arrives on time; leaves a different version of the map behind.`;
  if (category === 'boss') return `Certain; patient; treats every challenger as a question it has already answered.`;
  if (category === 'civilization') return `Communal; keeps ${row.civilization.trait.toLowerCase()}; judges people by what they leave behind.`;
  return `Committed; believes ${row.faction.creed.toLowerCase()}; keeps a list of everyone who has not joined yet.`;
}

function worldCardStats(category, tier) {
  const budget = Math.max(1, Math.round(worldBudget(tier) / 8));
  const keys = category === 'weapon' ? ['attack', 'magic', 'speed', 'precision', 'resonance', 'influence']
    : category === 'item' ? ['defense', 'resistance', 'utility', 'luck', 'resonance', 'influence']
      : category === 'region' ? ['stability', 'influence', 'wealth', 'defense', 'culture', 'population']
        : category === 'npc' ? ['trust', 'wisdom', 'charm', 'influence', 'resolve', 'luck']
          : category === 'kingdom' ? ['stability', 'influence', 'wealth', 'defense', 'culture', 'population']
            : category === 'event' ? ['impact', 'danger', 'reward', 'duration', 'spread', 'memory']
              : category === 'boss' ? ['health', 'attack', 'magic', 'defense', 'resistance', 'influence']
                : category === 'civilization' ? ['culture', 'stability', 'innovation', 'influence', 'population', 'memory']
                  : ['influence', 'loyalty', 'reach', 'wealth', 'secrecy', 'resolve'];
  const out = {};
  keys.forEach((key, index) => {
    out[key] = budget + Math.round(budget * 0.08 * index);
  });
  return out;
}

function worldCardPower(category, tier, rank) {
  if (worldWhole(tier, 0) === 1000) return 1000000;
  const meta = worldCategoryMetaFor(category);
  const ageMult = rank.age && Number.isFinite(Number(rank.age.mult)) ? Number(rank.age.mult) : 0.5;
  const rarityMult = rank.rarity && Number.isFinite(Number(rank.rarity.mult)) ? Number(rank.rarity.mult) : 1;
  return Math.round(worldBudget(tier) * rarityMult * (1 + ageMult) * (WORLD_CONTENT_ROLE_FACTOR[category] || meta.roleFactor || 1));
}

function worldLoreFor(category, tier, row, rank, name) {
  const meta = WORLD_CONTENT_CATEGORY_META[category];
  const origin = category === 'weapon'
    ? `${name} was forged in ${row.weapon.material} at ${row.region.name}, during the ${rank.band.name} of the ${row.civilization.name}.`
    : category === 'item'
      ? `${name} was kept by the ${row.item.set} of ${row.region.name}; it is the ${row.item.form.toLowerCase()} they passed hand to hand.`
      : `${name} belongs to ${row.region.name}, where the ${row.civilization.name} have kept it since the ${rank.band.name}.`;
  const history = `It survived ${row.event.name} and the ${row.boss.name} without becoming either. The ${String(row.faction.name).replace(/^The\s+/i, '')} repeat it: ${row.faction.creed}`;
  const relationships = `${row.npc.name} is its keeper; ${row.kingdom.name} claims its seat; ${row.boss.name} is the thing it was made to answer.`;
  const factions = `${row.faction.name} protects it; ${row.civilization.name} inherits it; the ${row.kingdom.name} taxes anyone who tries to move it.`;
  const events = `${row.event.name} can wake it; ${row.boss.name} can break it; ${row.npc.name} can carry it to the next tier.`;
  const impact = `It changes ${row.region.name} by making ${meta.noun} legible: ${row.kingdom.role.toLowerCase()} gains a stake, and the ${row.faction.name} gain a reason to argue.`;
  return { origin, history, relationships, factions, events, impact };
}

function worldFullLore(lore) {
  return `Origin: ${lore.origin} History: ${lore.history} Relationships: ${lore.relationships} Factions: ${lore.factions} Events: ${lore.events} Impact: ${lore.impact}`;
}

function worldAnchorRecord(category, tier, band, rank) {
  const meta = worldCategoryMetaFor(category);
  const row = worldBandRowFor(band.key);
  const name = worldRecordName(category, tier, row, rank);
  const power = worldCardPower(category, tier, rank);
  const lore = worldLoreFor(category, tier, row, rank, name);
  const record = {
    id: `world:${category}:${band.key}`,
    category,
    categoryLabel: meta.label,
    icon: meta.icon,
    name,
    profile: `${name} · ${meta.singular}`,
    subtitle: worldRecordSubtitle(category, tier, row, rank),
    tierNumber: tier,
    anchorTier: band.from,
    bandKey: band.key,
    bandName: band.name,
    ageStage: (rank.age && rank.age.name) || 'Ascended',
    rarityTier: (rank.rarity && rank.rarity.name) || 'Ascended',
    ascensionTier: `${(rank.rarity && rank.rarity.name) || 'Ascended'} · ${(rank.age && rank.age.name) || 'Ascended'}`,
    elements: (WORLD_CONTENT_BAND_ELEMENTS[band.key] || ['aether']).slice(),
    personality: worldCardPersonality(category, row),
    appearance: worldCardAppearance(category, row, rank),
    visualEffects: row.visuals.slice(),
    stats: worldCardStats(category, tier),
    powerScore: power,
    abilities: [
      `${row.faction.name} ${worldArchetypeFor(row).name}: ${row.faction.creed}`,
      `${row.region.name} Response: ${row.region.blurb}`,
      `${row.npc.name}'s Lesson: ${row.npc.role}`,
    ],
    passiveSkills: [
      `${row.civilization.name} Memory: ${row.civilization.trait}`,
      `${row.kingdom.name} Standing: ${row.kingdom.role}`,
    ],
    ultimateSkills: [`${row.event.name}: ${row.event.role}`],
    mutations: [WORLD_MUTATIONS[band.from % WORLD_MUTATIONS.length].name, WORLD_MUTATIONS[(band.from + 3) % WORLD_MUTATIONS.length].name],
    equipment: [row.weapon.family + ' ' + row.weapon.form, row.item.set + ' ' + row.item.form],
    skillTrees: [`${row.faction.name} path`, `${row.civilization.name} craft`, `${row.kingdom.name} court`],
    evolutionLine: [`${row.region.name} origin`, `${row.kingdom.name} seat`, `${row.event.name} witness`],
    breedingData: `${category === 'region' || category === 'kingdom' ? 'Claims a bloodline, not a body.' : 'Not breedable; it is inherited through quests and trust.'}`,
    housingPreference: row.region.name,
    kingdomRole: row.kingdom.role,
    pvpRating: category === 'weapon' || category === 'boss' ? 1000 + Math.round(power / Math.max(1, tier)) : 'Not rated',
    raidRating: category === 'boss' || category === 'weapon' ? 1000 + Math.round(power / Math.max(1, tier) * 1.1) : 'Not rated',
    marketValue: Math.round(power * 1.4),
    collectionValue: `#${String(tier).padStart(3, '0')} / 1000 · ${band.name}`,
    titles: [rank.label, band.name, meta.singular],
    achievements: [`Find ${name}`, `Hear ${row.npc.name} tell it`, `Carry it through ${row.event.name}`],
    region: row.region.name,
    faction: row.faction.name,
    questHooks: [
      `${row.npc.name} needs ${name} moved before ${row.event.name}.`,
      `${row.faction.name} will pay for proof that ${row.boss.name} is real.`,
      `The ${row.kingdom.name} wants a witness who will not sell the story.`,
    ],
    worldImpact: `While ${name} is active, ${row.region.name} counts as a ${meta.noun} anchor and ${row.faction.name} reputation moves 2% faster.`,
    lore,
    fullLore: worldFullLore(lore),
    role: WORLD_CONTENT_BOSS_ROLES[category],
    anchor: true,
    sharedSeat: false,
    facets: null,
  };
  return record;
}

function worldTierRecord(category, tier, band, rank) {
  const meta = worldCategoryMetaFor(category);
  const row = worldBandRowFor(band.key);
  const name = worldRecordName(category, tier, row, rank);
  const archetype = worldArchetypeFor(row);
  const itemType = worldItemTypeFor(row);
  const power = worldCardPower(category, tier, rank);
  const lore = worldLoreFor(category, tier, row, rank, name);
  const record = {
    id: `world:${category}:${tier}`,
    category,
    categoryLabel: meta.label,
    icon: meta.icon,
    name,
    profile: `${name} · ${category === 'weapon' ? archetype.name : itemType.name}`,
    subtitle: worldRecordSubtitle(category, tier, row, rank),
    tierNumber: tier,
    anchorTier: tier,
    bandKey: band.key,
    bandName: band.name,
    ageStage: (rank.age && rank.age.name) || 'Ascended',
    rarityTier: (rank.rarity && rank.rarity.name) || 'Ascended',
    ascensionTier: `${(rank.rarity && rank.rarity.name) || 'Ascended'} · ${(rank.age && rank.age.name) || 'Ascended'}`,
    elements: (WORLD_CONTENT_BAND_ELEMENTS[band.key] || ['aether']).slice(),
    personality: worldCardPersonality(category, row),
    appearance: worldCardAppearance(category, row, rank),
    visualEffects: row.visuals.slice(),
    stats: worldCardStats(category, tier),
    powerScore: power,
    abilities: [
      `${archetype.name} ${archetype.verb}: ${row.weapon.trait}`,
      `${itemType.name} ${itemType.use}: ${row.item.trait}`,
      `${row.faction.name} Oath: ${row.faction.creed}`,
    ],
    passiveSkills: [
      `${row.civilization.name} Memory: ${row.civilization.trait}`,
      `${row.kingdom.name} Standing: ${row.kingdom.role}`,
    ],
    ultimateSkills: [`${row.event.name} ${archetype.name}: ${row.event.role}`],
    mutations: [WORLD_MUTATIONS[tier % WORLD_MUTATIONS.length].name, WORLD_MUTATIONS[(tier + 2) % WORLD_MUTATIONS.length].name],
    equipment: category === 'weapon' ? [name, row.item.set + ' ' + row.item.form] : [row.weapon.family + ' ' + row.weapon.form, name],
    skillTrees: [`${archetype.name} path`, `${row.faction.name} path`, `${row.civilization.name} craft`],
    evolutionLine: [`${row.weapon.family} blank`, `${name}`, `${row.event.name} witness`],
    breedingData: 'Not breedable; forged or inherited once per tier.',
    housingPreference: row.region.name,
    kingdomRole: row.kingdom.role,
    pvpRating: category === 'weapon' ? 1000 + Math.round(power / Math.max(1, tier)) : 'Not rated',
    raidRating: category === 'weapon' ? 1000 + Math.round(power / Math.max(1, tier) * 1.1) : 'Not rated',
    marketValue: Math.round(power * 1.4),
    collectionValue: `#${String(tier).padStart(3, '0')} / 1000 · ${band.name}`,
    titles: [rank.label, band.name, archetype.name],
    achievements: [`Forge ${name}`, `Carry it into ${row.region.name}`, `Survive ${row.event.name}`],
    region: row.region.name,
    faction: row.faction.name,
    questHooks: [
      `${row.npc.name} needs a ${archetype.name.toLowerCase()} that can survive ${row.event.name}.`,
      `${row.faction.name} will trade the ${itemType.name.toLowerCase()} for proof from ${row.boss.name}.`,
      `${row.civilization.name} remembers the last keeper of ${name}.`,
    ],
    worldImpact: `${name} adds a ${archetype.name.toLowerCase()} pattern to ${row.region.name} and moves ${row.faction.name} reputation 3% faster at tier ${tier}.`,
    lore,
    fullLore: worldFullLore(lore),
    role: WORLD_CONTENT_BOSS_ROLES[category],
    anchor: false,
    sharedSeat: false,
    facets: null,
  };
  return record;
}

function worldFirstHollowRecord(category) {
  const meta = worldCategoryMetaFor(category);
  const band = worldBandRowFor('firsthollow');
  const row = band;
  const lore = {
    origin: 'The First Hollow is the door the first creature refused to turn into a throne.',
    history: 'Every category arrives here as a facet, not as a second seat. The ladder ends at one record, and the record remembers all of them.',
    relationships: 'It stands beside The First Friend, behind every keeper, and ahead of no one.',
    factions: 'Every faction can visit; no faction can claim it. The First Name is the only allegiance it answers.',
    events: 'The First Hollow Myth, The Last Door, and the First Dawn all point here.',
    impact: 'It changes the sky once, opens the epilogue, and never grants a second seat or a market listing.',
  };
  return {
    id: 'world:firsthollow:1000',
    category,
    categoryLabel: meta.label,
    icon: '🪐',
    name: 'The First Hollow',
    profile: `The First Hollow — ${meta.singular} Facet`,
    subtitle: `${meta.singular} facet of the single shared tier-1000 record`,
    tierNumber: 1000,
    anchorTier: 1000,
    bandKey: 'firsthollow',
    bandName: 'The First Hollow',
    ageStage: 'Ancient',
    rarityTier: 'Eternal',
    ascensionTier: 'The First Hollow',
    elements: (WORLD_CONTENT_BAND_ELEMENTS.firsthollow || ['aether', 'astral']).slice(),
    personality: 'A witness who would rather remain a creature than become a ruler.',
    appearance: 'A small, ordinary creature assembled from every scene at once, with a door where the heart should be.',
    visualEffects: ['every element active', 'all rarity effects combined', 'a door where the heart should be'],
    stats: {
      health: 1000000, mana: 1000000, attack: 1000000, magic: 1000000, defense: 1000000,
      resistance: 1000000, speed: 1000000, agility: 1000000, luck: 1000000, charm: 1000000,
      wisdom: 1000000, intelligence: 1000000, prestige: 1000000, friendship: 1000000,
      soul: 1000000, ascension: 1000000, influence: 1000000,
    },
    powerScore: 1000000,
    abilities: ['Absolute Genesis', 'Reality Author', 'Hollow Command'],
    passiveSkills: ['One Seat', 'Every Door', 'The Ladder Remembers'],
    ultimateSkills: ['First Light — restores the current region without deleting a save'],
    mutations: [],
    equipment: ['The Hollow', 'The First Name', 'The Seat'],
    skillTrees: ['Witness', 'Door', 'Return'],
    evolutionLine: ['No further evolution; the seat is the end of the ladder.'],
    breedingData: 'Not breedable; one shared record per save.',
    housingPreference: 'The Seat — not claimable.',
    kingdomRole: 'The tenth seat; not joinable or buildable.',
    pvpRating: 'Not rated',
    raidRating: 'Not rated',
    marketValue: 'Priceless — not sellable',
    collectionValue: '1 / 1 shared facet; fills every category at tier 1000.',
    titles: ['The First Hollow', meta.singular, 'The One Who Stayed'],
    achievements: ['Approach the Seat', 'Answer the Question', 'Remain a Creature'],
    region: row.region.name,
    faction: row.faction.name,
    questHooks: ['Open the door.', 'Answer the Last Question.', 'Decide whether to remain.'],
    worldImpact: 'Adds the endgame epilogue and changes the sky once; never grants a second seat.',
    lore,
    fullLore: worldFullLore(lore),
    role: WORLD_CONTENT_BOSS_ROLES[category],
    anchor: true,
    sharedSeat: true,
    facets: WORLD_CONTENT_CATEGORIES.slice(),
  };
}

/* Resolve one canonical record for a category and tier. */
function worldRecordFor(category, tier) {
  const key = String(category || '');
  const meta = worldCategoryMetaFor(key);
  if (!meta) return null;
  const value = worldClamp(worldWhole(tier, 1), 1, 1000);
  if (value === 1000) return worldFirstHollowRecord(key);
  const band = worldBandForTier(value);
  const row = worldBandRowFor(band.key);
  if (!row) return null;
  const rank = worldRankFor(value);
  return meta.perTier ? worldTierRecord(key, value, band, rank) : worldAnchorRecord(key, value, band, rank);
}

function worldRecordsForTier(tier) {
  return WORLD_CONTENT_CATEGORIES.map((category) => worldRecordFor(category, tier)).filter(Boolean);
}

function worldRecordForId(id) {
  const text = String(id || '');
  if (text === 'world:firsthollow:1000') return worldFirstHollowRecord('weapon');
  const match = /^world:([a-z]+):([a-z0-9]+)$/.exec(text);
  if (!match) return null;
  const category = match[1];
  const part = match[2];
  if (!worldCategoryMetaFor(category)) return null;
  if (part === 'firsthollow' || part === '1000') return worldFirstHollowRecord(category);
  if (/^\d+$/.test(part)) {
    if (!worldCategoryMetaFor(category).perTier) return null;
    const tier = worldWhole(part, 0);
    if (tier < 1 || tier > 999) return null;
    return worldRecordFor(category, tier);
  }
  if (!worldBandRowFor(part)) return null;
  return worldRecordFor(category, worldBandFrom(part));
}

/* The bridge into the live tier system: a sprite's own born/element/bond facts
   choose the tier, then the tier chooses all nine records. */
function worldRecordsForSprite(sprite, now, pathKey) {
  if (!sprite || typeof tierForSprite !== 'function') return [];
  const resolved = tierForSprite(sprite, now === undefined ? Date.now() : now, pathKey);
  if (!resolved) return [];
  return worldRecordsForTier(resolved.tier);
}

function worldRecordForSprite(sprite, category, now, pathKey) {
  if (!sprite || typeof tierForSprite !== 'function') return null;
  const resolved = tierForSprite(sprite, now === undefined ? Date.now() : now, pathKey);
  return resolved ? worldRecordFor(category, resolved.tier) : null;
}

/* The save holds discovered IDs only. A record is regenerated from its tier and
   category, so a hand-edited save cannot invent a world. */
function worldContentClean(raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const discovered = [];
  const seen = new Set();
  (Array.isArray(source.discovered) ? source.discovered : []).forEach((id) => {
    if (discovered.length >= WORLD_CONTENT_DISCOVERY_CAP) return;
    if (typeof id !== 'string' || seen.has(id)) return;
    if (!worldRecordForId(id)) return;
    seen.add(id);
    discovered.push(id);
  });
  return { v: WORLD_CONTENT_VERSION, discovered };
}

function worldCategoryCounts() {
  const counts = {};
  WORLD_CONTENT_CATEGORIES.forEach((category) => {
    const meta = worldCategoryMetaFor(category);
    counts[category] = meta.perTier ? 1000 : 11;
  });
  return counts;
}

function worldContentSummary() {
  return {
    version: WORLD_CONTENT_VERSION,
    categories: WORLD_CONTENT_CATEGORIES.slice(),
    counts: worldCategoryCounts(),
    fieldCount: WORLD_CONTENT_FIELDS.length,
    sharedTier: 1000,
  };
}

if (typeof window !== 'undefined') {
  window.worldBudget = worldBudget;
  window.worldRecordFor = worldRecordFor;
  window.worldRecordsForTier = worldRecordsForTier;
  window.worldRecordForId = worldRecordForId;
  window.worldRecordsForSprite = worldRecordsForSprite;
  window.worldRecordForSprite = worldRecordForSprite;
  window.worldContentClean = worldContentClean;
  window.worldCategoryCounts = worldCategoryCounts;
  window.worldContentSummary = worldContentSummary;
}
