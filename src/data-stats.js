/* Sprite Hollow creature stats.

   Two axes decide a creature's spread: its rarity sets the total power budget,
   and its family decides how that budget is spent. A Common Nature puffle and a
   Common Electric puffle are worth the same 170 points, but one is a wall and
   the other is a blur. Signature bosses override both. */

const PUFFLE_RARITY_STATS = {
  common: { hp: 80, atk: 25, def: 20, mag: 20, spd: 25 },
  uncommon: { hp: 120, atk: 40, def: 35, mag: 35, spd: 40 },
  rare: { hp: 180, atk: 70, def: 60, mag: 60, spd: 70 },
  epic: { hp: 260, atk: 110, def: 95, mag: 95, spd: 110 },
  legendary: { hp: 350, atk: 150, def: 130, mag: 130, spd: 140 },
  mythic: { hp: 420, atk: 185, def: 165, mag: 165, spd: 165 },
  ultra: { hp: 460, atk: 200, def: 180, mag: 190, spd: 185 },
  secret: { hp: 500, atk: 220, def: 200, mag: 220, spd: 200 },
  ultra_secret: { hp: 600, atk: 250, def: 230, mag: 250, spd: 220 },
  ancient: { hp: 700, atk: 290, def: 280, mag: 300, spd: 250 },
  divine: { hp: 820, atk: 340, def: 330, mag: 350, spd: 300 },
  creator: { hp: 1000, atk: 420, def: 400, mag: 430, spd: 380 },
};

/* Family identity, written as the reference spreads from the design doc. */
const PUFFLE_FAMILY_STATS = {
  nature: { hp: 160, atk: 90, def: 140, mag: 120, spd: 60 },
  fire: { hp: 120, atk: 170, def: 70, mag: 130, spd: 120 },
  water: { hp: 140, atk: 120, def: 120, mag: 120, spd: 100 },
  electric: { hp: 90, atk: 150, def: 80, mag: 120, spd: 180 },
  ice: { hp: 120, atk: 80, def: 140, mag: 170, spd: 70 },
  moon: { hp: 130, atk: 90, def: 100, mag: 180, spd: 100 },
  light: { hp: 150, atk: 140, def: 140, mag: 140, spd: 140 },
  shadow: { hp: 90, atk: 180, def: 70, mag: 180, spd: 150 },
  cosmic: { hp: 170, atk: 170, def: 170, mag: 170, spd: 170 },
  crystal: { hp: 150, atk: 100, def: 190, mag: 130, spd: 80 },
  dragon: { hp: 190, atk: 180, def: 120, mag: 120, spd: 90 },
  spirit: { hp: 100, atk: 80, def: 90, mag: 200, spd: 150 },
  time: { hp: 130, atk: 120, def: 120, mag: 180, spd: 180 },
  rainbow: { hp: 180, atk: 160, def: 160, mag: 160, spd: 160 },
  earth: { hp: 190, atk: 95, def: 175, mag: 100, spd: 55 },
  wind: { hp: 100, atk: 130, def: 85, mag: 130, spd: 195 },
  mushroom: { hp: 150, atk: 85, def: 110, mag: 165, spd: 90 },
  poison: { hp: 110, atk: 80, def: 100, mag: 170, spd: 120 },
  metal: { hp: 180, atk: 110, def: 180, mag: 90, spd: 70 },
  secret: { hp: 175, atk: 175, def: 175, mag: 175, spd: 175 },
  classic: { hp: 150, atk: 110, def: 130, mag: 110, spd: 120 },
};

/* The Puffverse's own ladder, in the numbers its catalogue prints. It lives
   here - on the core boot path - rather than in the lazy kingdom route, because
   the duel maths has to read it without pulling a whole screen in. A Common row
   is the base and every tier scales it, so a card and a fight read one table. */
const PUFFVERSE_STAT_STAGE_KEYS = ['baby', 'sprite', 'midadult', 'elder', 'apex'];
const PUFFVERSE_STAT_BASE = {
  baby: [25, 5, 4, 5, 6],
  sprite: [45, 9, 7, 8, 8],
  midadult: [75, 14, 10, 12, 10],
  elder: [95, 18, 12, 16, 11],
  apex: [120, 22, 15, 20, 12],
};
const PUFFVERSE_TIER_MODIFIER = {
  common: 0, uncommon: 15, rare: 35, epic: 60, legendary: 90,
  mythic: 130, ancient: 160, cosmic: 180, creator: 200,
};
/* The 14 real stages fold onto the five printed forms, floor first: a Toddler is
   still a Baby, a Sensei is an Elder, and an Omni has reached Ascended. */
const PUFFVERSE_STAGE_FORMS = {
  baby: 'baby', toddler: 'baby', child: 'baby', juvenile: 'baby',
  sprite: 'sprite', youngadult: 'sprite',
  midadult: 'midadult', highadult: 'midadult',
  elder: 'elder', ancient: 'elder', sensei: 'elder',
  apex: 'apex', omni: 'apex', celestial: 'apex',
};

function puffverseStatBlock(tierKey, stageKey = 'baby') {
  const form = PUFFVERSE_STAGE_FORMS[stageKey] || 'baby';
  const base = PUFFVERSE_STAT_BASE[form] || PUFFVERSE_STAT_BASE.baby;
  const modifier = Number(PUFFVERSE_TIER_MODIFIER[tierKey]) || 0;
  const scale = 1 + modifier / 100;
  const [hp, atk, mag, def, spd] = base.map((value) => Math.round(value * scale));
  return { hp, atk, mag, def, spd };
}

/* The catalogue's numbers are small on purpose (a Baby is 25 HP); a duel cannot
   run on that band. One anchor fixes it: a Common Baby Puffverse sprite is worth
   exactly the game's own Common budget, so tiers and forms scale from a known
   point instead of an invented multiplier. */
/* Computed on use rather than at load: puffleStatTotal is declared further down
   this file, and a top-level call would read PUFFLE_STAT_KEYS before it exists. */
function puffverseCombatAnchor() {
  return puffleStatTotal(PUFFLE_RARITY_STATS.common) / puffleStatTotal(puffverseStatBlock('common', 'baby'));
}

function puffverseCombatStats(tierKey, stageKey = 'baby') {
  const block = puffverseStatBlock(tierKey, stageKey);
  const anchor = puffverseCombatAnchor();
  const stats = {};
  PUFFLE_STAT_KEYS.forEach((key) => {
    stats[key] = Math.max(1, Math.round((Number(block[key]) || 0) * anchor));
  });
  const form = PUFFVERSE_STAGE_FORMS[stageKey] || 'baby';
  return { ...stats, total: puffleStatTotal(stats), tier: tierKey, form, band: 'puffverse' };
}

/* ---------------- breeding ----------------
   An egg merge is the Hollow's breeding bench: two shells in, one baby out.
   Rarity decides what that baby can be. The rule is a ceiling, not a bonus -
   a child inherits the better parent's tier or the lesser one, never a rung
   neither parent reached - so the catalogue's price ladder stays the only way
   to buy your way up it. Inside the tier the species is drawn from the band
   that tier owns (400 Commons, 250 Uncommons ... one Creator), and a crown
   already holding court is skipped rather than duplicated. */
const PUFFVERSE_TIER_LADDER = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'ancient', 'cosmic', 'creator'];
/* Founding populations, in ladder order. The catalogue is the authority; this
   copy is what lets a merge pick a species on the core boot path, and the
   suite fails if the two ever disagree. */
const PUFFVERSE_TIER_BANDS = [400, 250, 150, 100, 60, 25, 10, 4, 1];
/* The four crowns are the last four IDs: one creature each, not a stock. */
const PUFFVERSE_COURT_FIRST = 997;
/* Family -> element, in catalogue order, so a species number alone can name the
   element its child is drawn with. Checked against the catalogue by the suite. */
const PUFFVERSE_FAMILY_ELEMENTS = ['radiant', 'bloom', 'volt', 'frost', 'ember', 'dream', 'shadow', 'tide', 'candy', 'cloud', 'crystal', 'frog', 'earth', 'gale', 'jazz', 'megaman', 'ghost', 'klombo', 'dragon', 'aura', 'zeropoint', 'normal', 'crown', 'punk', 'radiant', 'frost'];

function puffverseTierIndexFor(tierKey) {
  const index = PUFFVERSE_TIER_LADDER.indexOf(String(tierKey || ''));
  return index < 0 ? 0 : index;
}

/* The ID band a tier owns in the founding 1,000, so a breed can pick a real
   species without loading the lazy catalogue. */
function puffverseTierRange(tierKey) {
  const index = puffverseTierIndexFor(tierKey);
  let first = 1;
  for (let step = 0; step < index; step += 1) first += PUFFVERSE_TIER_BANDS[step];
  return {
    tier: PUFFVERSE_TIER_LADDER[index],
    index,
    first,
    last: first + PUFFVERSE_TIER_BANDS[index] - 1,
    count: PUFFVERSE_TIER_BANDS[index],
  };
}

/* The tier a species number belongs to. Frontier numbers past #1000 cycle
   through the same ladder, exactly as the catalogue generates them. */
function puffverseTierForId(id) {
  const number = Math.floor(Number(id) || 0);
  if (number < 1) return null;
  if (number > 1000) return PUFFVERSE_TIER_LADDER[(number - 1001) % PUFFVERSE_TIER_LADDER.length];
  for (let index = 0; index < PUFFVERSE_TIER_LADDER.length; index += 1) {
    const band = puffverseTierRange(PUFFVERSE_TIER_LADDER[index]);
    if (number <= band.last) return band.tier;
  }
  return PUFFVERSE_TIER_LADDER[PUFFVERSE_TIER_LADDER.length - 1];
}

/* A child's tier: the better parent's most of the time, the lesser one's
   otherwise. Same pair, same roll, same child - so a preview can say it. */
function puffverseBreedTier(tierA, tierB, roll = 0.5) {
  const a = puffverseTierIndexFor(tierA);
  const b = puffverseTierIndexFor(tierB);
  const value = Math.max(0, Math.min(0.999999, Number(roll) || 0));
  return PUFFVERSE_TIER_LADDER[value < 0.8 ? Math.max(a, b) : Math.min(a, b)];
}

/* Can this number be kept again? Crowns are one of each; everything else can be
   bought or bred as often as the Nest has room for. One predicate, so the shop
   and the breeding bench can never disagree about what is unique. */
function puffverseCanOwnSpecies(id, owned = null) {
  const number = Math.floor(Number(id) || 0);
  if (number < PUFFVERSE_COURT_FIRST) return true;
  const counts = owned && typeof owned === 'object' ? owned : {};
  return !counts[number];
}

/* The tier a sprite fights at, from its saved tier or, failing that, from the
   species number alone - no catalogue needed. */
function puffverseSpeciesTierOf(sprite) {
  if (!sprite || typeof sprite !== 'object') return null;
  const saved = String(sprite.speciesTier || '');
  if (PUFFVERSE_TIER_LADDER.indexOf(saved) >= 0) return saved;
  return sprite.speciesId ? puffverseTierForId(sprite.speciesId) : null;
}

/* The table the merge panel shows before a player commits: which tiers can
   come out of these two shells, and how often each. Null when a parent is not
   a catalogue creature, because then the catalogue has no say. */
function puffverseBreedOdds(parentA, parentB) {
  const tierA = puffverseSpeciesTierOf(parentA);
  const tierB = puffverseSpeciesTierOf(parentB);
  if (!tierA || !tierB) return null;
  const a = puffverseTierIndexFor(tierA);
  const b = puffverseTierIndexFor(tierB);
  return {
    better: PUFFVERSE_TIER_LADDER[Math.max(a, b)],
    lesser: PUFFVERSE_TIER_LADDER[Math.min(a, b)],
    chance: 80,
    same: a === b,
  };
}

/* Two catalog parents -> one catalog child, or null when the roll cannot land
   (the only species of that tier is a crown already at court). `tierRoll`
   picks the tier, `speciesRoll` picks the species inside its band. */
function puffverseBreedRoll(parentA, parentB, tierRoll = 0.5, speciesRoll = 0.5, owned = null) {
  const tierA = puffverseSpeciesTierOf(parentA);
  const tierB = puffverseSpeciesTierOf(parentB);
  if (!tierA || !tierB) return null;
  const tier = puffverseBreedTier(tierA, tierB, tierRoll);
  const band = puffverseTierRange(tier);
  const start = Math.floor((Number(speciesRoll) || 0) * band.count) % band.count;
  /* Walk the band from the rolled slot, so a crown already at court is stepped
     over instead of blocking the whole litter. */
  for (let step = 0; step < band.count; step += 1) {
    const id = band.first + ((start + step) % band.count);
    if (!puffverseCanOwnSpecies(id, owned)) continue;
    return {
      id,
      number: '#' + String(id).padStart(4, '0'),
      tier,
      element: PUFFVERSE_FAMILY_ELEMENTS[(id - 1) % PUFFVERSE_FAMILY_ELEMENTS.length],
    };
  }
  return null;
}

const PUFFLE_STAT_KEYS = ['hp', 'atk', 'def', 'mag', 'spd'];
const PUFFLE_STAT_LABELS = { hp: 'HP', atk: 'Attack', def: 'Defense', mag: 'Magic', spd: 'Speed' };

/* Signature lines, one stat block per evolution form. */
const PUFFLE_SIGNATURE_STATS = {
  pc_sprite_hollow_prime: [
    { hp: 650, atk: 300, def: 280, mag: 320, spd: 250 },
    { hp: 650, atk: 300, def: 280, mag: 320, spd: 250 },
    { hp: 650, atk: 300, def: 280, mag: 320, spd: 250 },
    { hp: 750, atk: 350, def: 350, mag: 350, spd: 350 },
  ],
  pc_hollow_king: [
    { hp: 800, atk: 340, def: 330, mag: 220, spd: 180 },
    { hp: 800, atk: 340, def: 330, mag: 220, spd: 180 },
    { hp: 800, atk: 340, def: 330, mag: 220, spd: 180 },
    { hp: 800, atk: 340, def: 330, mag: 220, spd: 180 },
  ],
  pc_hollow_queen: [
    { hp: 620, atk: 220, def: 250, mag: 380, spd: 320 },
    { hp: 620, atk: 220, def: 250, mag: 380, spd: 320 },
    { hp: 620, atk: 220, def: 250, mag: 380, spd: 320 },
    { hp: 620, atk: 220, def: 250, mag: 380, spd: 320 },
  ],
};

function puffleStatTotal(stats) {
  return PUFFLE_STAT_KEYS.reduce((sum, key) => sum + (Number(stats && stats[key]) || 0), 0);
}

/* Small deterministic wobble so two species in one family and tier differ
   without ever leaving the rarity's budget. */
function puffleStatJitter(key) {
  let hash = 0;
  const text = String(key || 'puffle');
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) % 9973;
  return (hash % 9) - 4; /* -4..4 percent */
}

/* Scale the family's reference spread onto the rarity's budget: the shape is
   the family's, the size is the tier's. */
function puffleStatsFor(elementKey, formIndex = 0) {
  const index = Math.max(0, Math.min(3, Number(formIndex) || 0));
  const signature = PUFFLE_SIGNATURE_STATS[elementKey];
  if (signature) return { ...signature[index], total: puffleStatTotal(signature[index]), tier: 'signature' };

  const chain = typeof window !== 'undefined' && window.PUFFLE_EVOLUTION_CHAINS ? window.PUFFLE_EVOLUTION_CHAINS[elementKey] : null;
  const ladder = chain && typeof window.puffleRarityForChain === 'function' ? window.puffleRarityForChain(elementKey) : [];
  const directTier = typeof typeEggRarity === 'function' ? typeEggRarity(elementKey) : null;
  const tier = ladder[index] || ladder[0] || (directTier ? { key: directTier } : null);
  const budget = puffleStatTotal(PUFFLE_RARITY_STATS[(tier && tier.key) || 'common']);
  const family = typeof window.puffleFamilyOf === 'function'
    ? window.puffleFamilyOf(elementKey)
    : (chain && chain.family);
  const profile = PUFFLE_FAMILY_STATS[family || 'cosmic'] || PUFFLE_FAMILY_STATS.water;
  const profileTotal = puffleStatTotal(profile);
  const jitter = 1 + puffleStatJitter(`${elementKey}:${index}`) / 100;

  const stats = {};
  PUFFLE_STAT_KEYS.forEach((key) => {
    stats[key] = Math.max(1, Math.round((profile[key] / profileTotal) * budget * jitter));
  });
  /* Fold the rounding drift into HP so the total always lands on the budget. */
  stats.hp += budget - puffleStatTotal(stats);
  return { ...stats, total: puffleStatTotal(stats), tier: (tier && tier.key) || 'common' };
}

/* ---------------- battle maths ----------------
   Duels read these instead of fixed damage. A creature's pool is its HP and
   Defence, its power is its Attack, Magic and a little Speed, and the family
   chart decides whether that power lands at 150%, 100% or 70%. Everything is
   expressed as a percentage of the defender's pool, so the UI bars stay 0-100. */
window.PUFFLE_BRUTE_PROFILE = { hp: 200, atk: 44, def: 30, mag: 24, spd: 30, family: null, level: 8, tier: 'brute', crit: 0.14, dodge: 0.08, winChance: 0 };

/* A Vault/Hollowdex hatch carries the exact core sheet it was printed with.
   Those seven rolls are independent of the element chain and already include
   the rarity band, level and tier scale, so the duel reads them as the
   creature's real numbers instead of rolling a second budget for it. */
window.hollowdexBattleStats = function hollowdexBattleStats(target) {
  const raw = target && typeof target === 'object' ? target.hollowdex : null;
  if (!raw || typeof raw !== 'object') return null;
  const value = (input) => {
    const number = Number(input);
    return Number.isFinite(number) && number > 0 ? number : 0;
  };
  const hp = value(raw.hp);
  const atk = value(raw.attack ?? raw.atk);
  const mag = value(raw.magic ?? raw.mag);
  const def = value(raw.defense ?? raw.def);
  const res = value(raw.resistance ?? raw.res);
  const spd = value(raw.speed ?? raw.spd);
  const luck = value(raw.luck);
  if (!hp || !atk || !mag || !def || !res || !spd || !luck) return null;
  return {
    hp, atk, mag, def, res, spd, luck,
    level: value(raw.level) || null,
    tier: typeof raw.tier === 'string' ? raw.tier : null,
    number: value(raw.number) || null,
  };
};

/* The power classes a printed sheet sits in. The bands are the vault's own HP
   ladder, so a duel can name the class it is matching instead of comparing two
   numbers that are not on the same scale. */
const RECORD_CLASSES = [
  { name: 'Common', min: 1 }, { name: 'Uncommon', min: 100 }, { name: 'Rare', min: 250 },
  { name: 'Epic', min: 500 }, { name: 'Legendary', min: 1000 }, { name: 'Mythic', min: 5000 },
  { name: 'Celestial', min: 25000 }, { name: 'Void', min: 100000 }, { name: 'Secret', min: 150000 },
  { name: 'Vault', min: 250000 }, { name: 'Radioactive', min: 500000 },
  { name: 'Candy Skull', min: 1000000 }, { name: 'Chromatic', min: 2500000 }
];
window.hollowdexRecordClass = function hollowdexRecordClass(value) {
  const hp = Math.max(0, Number(value && typeof value === 'object' ? value.hp : value) || 0);
  let index = 0;
  RECORD_CLASSES.forEach((row, at) => { if (hp >= row.min) index = at; });
  return { index: index, name: RECORD_CLASSES[index].name };
};

window.puffleBattleProfile = function puffleBattleProfile(target) {
  const elementKey = typeof target === 'string' ? target : (target && target.element);
  const stage = typeof target === 'string' ? 'baby' : ((target && target.stage) || 'baby');
  const level = typeof target === 'string' ? 1 : Math.max(1, Number(target && target.level) || 1);
  const form = typeof window.puffleEvolutionStageIndex === 'function' ? window.puffleEvolutionStageIndex(stage) : 0;
  /* A sprite minted from the Puffverse carries the tier it was bought at, so its
     own catalogue sets the budget and the form it is wearing scales it - the
     element chain is only a fallback for everything else. */
  let speciesTier = target && typeof target === 'object' ? String(target.speciesTier || '') : '';
  /* The saved tier is a cache, and saves written before it existed carry only
     the number. The catalogue regenerates a species from its number, so a
     lapsed field is recoverable whenever the lazy route happens to be loaded. */
  if (!speciesTier && target && typeof target === 'object' && target.speciesId
    && typeof PUFFVERSE !== 'undefined' && PUFFVERSE && typeof PUFFVERSE.species === 'function') {
    const entry = PUFFVERSE.species(Number(target.speciesId));
    if (entry) speciesTier = entry.tier;
  }
  /* A printed Hollowdex sheet wins over the element/Puffverse budget. Its
     level is already part of the roll, so it is not lifted a second time. */
  const sheet = typeof window.hollowdexBattleStats === 'function' ? window.hollowdexBattleStats(target) : null;
  const stats = sheet
    ? { hp: sheet.hp, atk: sheet.atk, mag: sheet.mag, def: sheet.def, spd: sheet.spd,
        res: sheet.res, luck: sheet.luck, total: puffleStatTotal(sheet), tier: sheet.tier || 'hollowdex' }
    : ((speciesTier && PUFFVERSE_TIER_MODIFIER[speciesTier] !== undefined)
      ? puffverseCombatStats(speciesTier, stage)
      : puffleStatsFor(elementKey, Math.min(3, form)));
  /* Level lifts a creature's own numbers, but gently and with a ceiling, so a
     level-57 pet and a level-1000 pet stay in the same fight. A Hollowdex sheet
     is already level-scaled, so only ordinary creatures take this lift. */
  const scale = sheet ? 1 : Math.min(5, 1 + Math.min(level, 10000) / 300);
  const profile = {
    element: elementKey, level, tier: stats.tier,
    form: sheet ? null : stats.form || null,
    family: typeof window.puffleFamilyOf === 'function' ? window.puffleFamilyOf(elementKey) : null,
  };
  PUFFLE_STAT_KEYS.forEach((key) => { profile[key] = Math.round(stats[key] * scale); });
  if (sheet) {
    profile.res = Math.round(sheet.res);
    profile.luck = Math.round(sheet.luck);
    profile.sheetLevel = sheet.level;
    profile.source = 'hollowdex';
    profile.recordClass = typeof window.hollowdexRecordClass === 'function'
      ? window.hollowdexRecordClass(sheet) : null;
  }
  /* Personality and rolled skills fight here: Brave hits harder and crits more,
     Gentle soaks more, Playful dodges, Keen Eye nudges the odds. */
  const mods = (target && typeof target === 'object' && typeof window.spriteTraitMods === 'function')
    ? window.spriteTraitMods(target) : null;
  if (mods) {
    ['atk', 'mag', 'def', 'spd', 'hp'].forEach((key) => {
      if (mods[key] && mods[key] !== 1 && typeof profile[key] === 'number') {
        profile[key] = Math.round(profile[key] * mods[key]);
      }
    });
    profile.crit = Number(mods.crit) || 0;
    profile.dodge = Number(mods.dodge) || 0;
    profile.winChance = Number(mods.winChance) || 0;
  }
  /* A bred puffle keeps a share of both parents' stats. The share is printed
     into the sprite at merge time, so a reload cannot re-roll it and a duel
     reads the same numbers the codex shows. */
  const bloodline = target && typeof target === 'object' ? target.bloodline : null;
  if (bloodline && bloodline.stats && typeof bloodline.stats === 'object') {
    ['hp', 'atk', 'mag', 'def', 'res', 'spd', 'luck'].forEach((key) => {
      const bonus = Math.max(0, Number(bloodline.stats[key]) || 0);
      if (bonus) profile[key] = Math.round((Number(profile[key]) || 0) + bonus);
    });
    profile.bloodlineLevel = Math.max(0, Math.round(Number(bloodline.mutationLevel) || 0));
  }
  /* Mutation levels are currency, not decoration: each level lifts the whole
     battle line by 3%, so a Lv 9 dynasty fights visibly harder than its Lv 0
     ancestor. The level is the higher of what the sprite earned and what it
     inherited, capped at 9. */
  const ownLevel = Math.max(0, Math.min(9, Math.round(
    Number(target && target.mutationLevel) || (target && target.mutation ? 1 : 0))));
  profile.mutationLevel = Math.min(9, Math.max(ownLevel, profile.bloodlineLevel || 0));
  if (profile.mutationLevel > 0) {
    const boost = 1 + profile.mutationLevel * 0.03;
    ['hp', 'atk', 'mag', 'def', 'res', 'spd', 'luck'].forEach((key) => {
      const value = Number(profile[key]);
      if (Number.isFinite(value) && value > 0) profile[key] = Math.round(value * boost);
    });
  }
  profile.total = puffleStatTotal(profile);
  return profile;
};

window.puffleTypeMultiplier = function puffleTypeMultiplier(attackerFamily, defenderFamily) {
  const table = window.PUFFLE_MATCHUPS;
  if (!table) return 1;
  const list = (value) => (Array.isArray(value) ? value.filter(Boolean) : (value ? [value] : []));
  const attackers = list(attackerFamily);
  const defenders = list(defenderFamily);
  if (!attackers.length || !defenders.length) return 1;
  let resisted = false;
  for (const attack of attackers) {
    for (const defend of defenders) {
      if (attack === defend) continue;
      if (table[attack] && table[attack].strong.includes(defend)) return 1.5;
      if (table[defend] && table[defend].strong.includes(attack)) resisted = true;
    }
  }
  return resisted ? 0.7 : 1;
};

/* A rough pre-fight win chance: how hard you hit them versus how hard they hit
   you, folded into 5-95% so no card ever reads as a certainty. */
window.puffleWinChance = function puffleWinChance(mine, theirs) {
  if (!mine || !theirs) return 50;
  /* Compare unclamped hit ratios: strike percentages saturate at 70, which would
     flatten every comfortable matchup into the same 50%. */
  const mineScore = (window.pufflePower(mine) * window.puffleTypeMultiplier(mine.family, theirs.family)) / window.puffleResolvePool(theirs);
  const theirScore = (window.pufflePower(theirs) * window.puffleTypeMultiplier(theirs.family, mine.family)) / window.puffleResolvePool(mine);
  if (!mineScore && !theirScore) return 50;
  const base = (mineScore / (mineScore + theirScore)) * 100;
  /* Trait sway moves the odds a few points, so a Keen Eye puffle reads and is
     genuinely more likely to win than an identical one without it. */
  const sway = ((Number(mine.winChance) || 0) - (Number(theirs.winChance) || 0)) * 100;
  return Math.max(5, Math.min(95, Math.round(base + sway)));
};

/* ---- record-class matchmaking ----
   A printed Hollowdex sheet fights on a different scale from an ordinary pet,
   so a duel across bands is not a fight. When either side carries a sheet, the
   weaker band is lifted to the stronger band's total budget while keeping its
   own build shape: the same fighter, now able to trade blows. A stronger
   opponent is never shrunk, so an underdog can still lose. */
window.puffleDuelClass = function puffleDuelClass(profile) {
  if (profile && profile.recordClass) return profile.recordClass;
  return window.hollowdexRecordClass(Number(profile && profile.hp) || 0);
};

window.puffleDuelMatchup = function puffleDuelMatchup(mine, theirs) {
  if (!mine || !theirs) return null;
  const mineClass = window.puffleDuelClass(mine);
  const theirClass = window.puffleDuelClass(theirs);
  const mineSheet = !!(mine.recordClass || mine.source === 'hollowdex');
  const theirSheet = !!(theirs.recordClass || theirs.source === 'hollowdex');
  const matched = (!mineSheet && !theirSheet) || mineClass.index === theirClass.index;
  const lift = !matched && mineClass.index > theirClass.index;
  /* Resolve and power are lifted separately: matching the total budget alone
     still lets an HP-heavy sheet two-shot a rival with the same total, because
     resolve weights HP and defence. Pool-to-pool and power-to-power scaling
     makes both sides need the same number of clean hits. */
  const minePool = window.puffleResolvePool(mine);
  const theirPool = window.puffleResolvePool(theirs);
  const minePower = window.pufflePower(mine);
  const theirPower = window.pufflePower(theirs);
  const resolveScale = Math.max(1, Math.min(100000,
    lift && minePool > 0 && theirPool > 0 ? minePool / theirPool : 1));
  const powerScale = Math.max(1, Math.min(100000,
    lift && minePower > 0 && theirPower > 0 ? minePower / theirPower : 1));
  let profile = theirs;
  if (resolveScale > 1.0001 || powerScale > 1.0001) {
    profile = { ...theirs };
    ['hp', 'def', 'res'].forEach((key) => {
      const value = Math.max(0, Number(theirs[key]) || 0);
      if (value) profile[key] = Math.max(1, Math.round(value * resolveScale));
    });
    ['atk', 'mag', 'spd', 'luck'].forEach((key) => {
      const value = Math.max(0, Number(theirs[key]) || 0);
      if (value) profile[key] = Math.max(1, Math.round(value * powerScale));
    });
  }
  const matchup = {
    mineClass, theirClass, matched,
    scale: Math.round(resolveScale * 100) / 100,
    profile,
  };
  /* Only a printed sheet makes the bands worth naming; two ordinary pets are
     always on the same scale. */
  if (mineSheet || theirSheet) {
    const pair = `⚖️ ${mineClass.name} vs ${theirClass.name} class`;
    matchup.note = matched ? `${pair} · matched band`
      : resolveScale > 1.0001 ? `${pair} · opponent lifted ×${Math.round(resolveScale)}`
        : `${pair} · above your band`;
  }
  return matchup;
};

window.pufflePower = function pufflePower(profile) {
  return (profile.atk || 1) + (profile.mag || 0) * 0.6 + (profile.spd || 0) * 0.15
    + (profile.luck || 0) * 0.02;
};

window.puffleResolvePool = function puffleResolvePool(profile) {
  return Math.max(40, (profile.hp || 0) * 0.8 + (profile.def || 0) * 0.5 + (profile.res || 0) * 0.35);
};

/* Percentage of the defender's bar removed by one clean hit, 8-70 so no duel is
   a one-shot and no duel drags. */
window.puffleStrikePercent = function puffleStrikePercent(attacker, defender) {
  if (!attacker || !defender) return 20;
  const mult = window.puffleTypeMultiplier(attacker.family, defender.family);
  const raw = (window.pufflePower(attacker) / window.puffleResolvePool(defender)) * 100 * mult;
  return Math.max(8, Math.min(70, Math.round(raw)));
};

/* Chance-based traits, clamped so no build is ever automatic. The duel rolls
   these on every strike (crit) and every incoming attack (dodge). */
window.puffleCritChance = function puffleCritChance(profile) {
  const luck = Math.max(0, Number(profile && profile.luck) || 0);
  const luckBonus = luck ? Math.min(0.25, luck / 40000) : 0;
  return Math.max(0, Math.min(0.6, (Number(profile && profile.crit) || 0) + luckBonus));
};
window.puffleDodgeChance = function puffleDodgeChance(profile) {
  return Math.max(0, Math.min(0.4, Number(profile && profile.dodge) || 0));
};

/* Pre-fight odds: how much of the opponent's bar one clean strike removes, and
   what the elemental chart does to it. Shown in the duel picker and on the
   guardian screen before the first strike. */
window.puffleOddsHTML = function puffleOddsHTML(attackerProfile, defenderProfile) {
  if (!attackerProfile || !defenderProfile || typeof window.puffleStrikePercent !== 'function') return '';
  const percent = window.puffleStrikePercent(attackerProfile, defenderProfile);
  const mult = window.puffleTypeMultiplier(attackerProfile.family, defenderProfile.family);
  const tone = mult > 1 ? '#46C46E' : mult < 1 ? '#FF6B6B' : 'var(--line)';
  const typeText = mult > 1 ? `⚡ +${Math.round((mult - 1) * 100)}% type` : mult < 1 ? `🛡️ −${Math.round((1 - mult) * 100)}% type` : '➖ neutral type';
  return `<span class="chip" style="border-color:${tone}" title="Each clean strike takes this much of their bar">⚔️ ${percent}% strike</span><span class="chip" style="border-color:${tone}" title="Elemental chart: your family against theirs">${typeText}</span>`;
};

window.PUFFLE_RARITY_STATS = PUFFLE_RARITY_STATS;
window.PUFFLE_FAMILY_STATS = PUFFLE_FAMILY_STATS;
window.PUFFLE_SIGNATURE_STATS = PUFFLE_SIGNATURE_STATS;
window.puffleStatsFor = puffleStatsFor;
window.puffverseStatBlock = puffverseStatBlock;
window.puffverseCombatStats = puffverseCombatStats;
window.PUFFVERSE_TIER_MODIFIER = PUFFVERSE_TIER_MODIFIER;
window.PUFFVERSE_TIER_LADDER = PUFFVERSE_TIER_LADDER;
window.puffverseTierRange = puffverseTierRange;
window.puffverseTierForId = puffverseTierForId;
window.puffverseBreedTier = puffverseBreedTier;
window.puffverseBreedOdds = puffverseBreedOdds;
window.puffverseBreedRoll = puffverseBreedRoll;
window.puffverseCanOwnSpecies = puffverseCanOwnSpecies;

/* A compact block for the Codex sheet: one bar per stat, scaled to the top of
   the Ultra Secret budget so a Common and a boss can be compared at a glance. */
window.puffleStatsHTML = function puffleStatsHTML(elementKey, formIndex = 0) {
  if (typeof ELEMENTS === 'undefined' || !ELEMENTS[elementKey]) return '';
  const stats = puffleStatsFor(elementKey, formIndex);
  const ceiling = Math.max(...PUFFLE_STAT_KEYS.map((key) => Number(PUFFLE_RARITY_STATS.creator[key]) || 0));
  const rows = PUFFLE_STAT_KEYS.map((key) => {
    const width = Math.max(2, Math.min(100, (stats[key] / ceiling) * 100));
    return `<div style="display:flex;align-items:center;gap:7px;margin-bottom:5px">
      <span class="tiny muted" style="width:56px;flex:0 0 56px">${PUFFLE_STAT_LABELS[key]}</span>
      <span style="flex:1;height:6px;border-radius:3px;background:var(--line);overflow:hidden;display:block"><i style="display:block;height:100%;width:${width.toFixed(1)}%;background:linear-gradient(90deg,var(--accent),var(--accent-2))"></i></span>
      <b class="tiny" style="width:34px;text-align:right">${stats[key]}</b>
    </div>`;
  }).join('');
  const tier = typeof window.puffleRarityAt === 'function' ? window.puffleRarityAt(elementKey, formIndex) : null;
  return `<div class="card" style="padding:12px;margin-top:10px;text-align:left" data-stats="${elementKey}:${formIndex}">
    <div class="between" style="margin-bottom:8px"><div class="tiny muted" style="font-weight:800;letter-spacing:.08em">COMBAT STATS</div><span class="chip">${tier ? `${tier.icon} ${tier.name} ` : ''}· ${stats.total} total</span></div>
    ${rows}
  </div>`;
};
