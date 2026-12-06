/* The Creator Forge: generate a brand-new puffle species from the tables the
   game already ships — family, rarity, elements, mutation, bloodline,
   personality, appearance and a five-form evolution line — then keep it in the
   Codex. A saved species becomes a real type-egg species, so it can be hatched,
   met in the wild and bred like any other puffle.

   Creations live in localStorage next to the other Hollow ledgers rather than
   in the save file, so a generated species never has to round-trip through the
   save normalizer on someone's existing save. */

const PUFFLE_FORGE_KEY = 'sh.forge.species';
const PUFFLE_FORGE_LIMIT = 200;

const FORGE_PERSONALITIES = ['Brave', 'Adventurous', 'Curious', 'Mischievous', 'Intelligent', 'Loyal', 'Social', 'Competitive', 'Gentle', 'Dreamy'];
const FORGE_FURS = ['plush', 'cotton', 'gummy', 'crystal', 'metal', 'nebula', 'mallow', 'geode'];
const FORGE_FUR_LABELS = { plush: 'Plush', cotton: 'Cotton', gummy: 'Gummy', crystal: 'Crystal', metal: 'Metallic', nebula: 'Nebula', mallow: 'Marshmallow', geode: 'Geode' };
const FORGE_PATTERNS = ['plain', 'spots', 'stripes', 'stars', 'swirls', 'freckles'];
const FORGE_EYES = ['round', 'heart', 'star', 'crystal', 'spiral', 'glow'];
const FORGE_ACCESSORIES = ['none', 'crown', 'scarf', 'goggles', 'halo', 'leaf'];
const FORGE_BODIES = ['round', 'chubby', 'crystal', 'geode', 'titan', 'floating', 'mini'];
const FORGE_HABITATS = ['grove', 'ember', 'tide', 'crystal', 'aurora', 'night', 'dream', 'sugar', 'savanna', 'mycelium'];
const FORGE_WEATHERS = ['clear', 'rain', 'snow', 'aurora', 'starfall', 'candyrain', 'chocolaterain', 'atomicrain', 'neonaurora'];
const FORGE_EXPRESSIONS = [['idle', 'Idle'], ['happy', 'Happy'], ['love', 'Friendship'], ['sleep', 'Sleep'], ['angry', 'Battle']];
const FORGE_LORE_OPENERS = [
  'Long before the Hollow had names,',
  'The first keepers wrote it down and then lost the page:',
  'Every lantern in the old corridor leans toward it, which is how you know',
  'It arrived on a night the weather could not decide, and',
  'Older species give it a wide, respectful berth, because',
];
const FORGE_LORE_LINES = [
  'it keeps the small warmth of a place that no longer exists.',
  'it remembers a song with no words and hums it when the rain starts.',
  'it collects one smooth stone from every biome it visits.',
  'it will share a meal with anything that asks politely.',
  'it grows a little brighter the longer someone stays kind to it.',
  'it has never once been seen in a hurry.',
  'it sleeps with one ear up, listening for the rest of its family.',
];
const FORGE_STAGE_SUFFIX = ['Puffle', 'Sprite', 'Guardian', 'Titan', 'Sovereign'];
const FORGE_GENE_ROWS = [
  ['element', 'Element Gene'], ['mutation', 'Mutation Gene'], ['bloodline', 'Bloodline Gene'],
  ['appearance', 'Appearance Gene'], ['ability', 'Ability Gene'], ['creator', 'Creator Gene'],
];

function forgeNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

/* Small deterministic PRNG so a seed always rebuilds the same species and a
   test can prove it. */
function forgeRandom(seedText) {
  let seed = 2166136261;
  const text = String(seedText || 'hollow');
  for (let index = 0; index < text.length; index += 1) {
    seed ^= text.charCodeAt(index);
    seed = Math.imul(seed, 16777619);
  }
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function forgePick(list, rand) {
  if (!list || !list.length) return null;
  return list[Math.floor(rand() * list.length) % list.length];
}

function forgeSlug(name) {
  return String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'puffle';
}

function forgeFamilies() {
  if (typeof PUFFLE_EVOLUTION_FAMILIES === 'undefined') return [];
  return Object.keys(PUFFLE_EVOLUTION_FAMILIES).filter((key) => PUFFLE_EVOLUTION_FAMILIES[key]);
}

function forgeRarities() {
  if (typeof PUFFLE_RARITY_TIERS === 'undefined') return ['rare'];
  return PUFFLE_RARITY_TIERS.map((tier) => tier.key);
}

/* Rarity ladder: the chosen rank, then the next four ranks above it. */
function forgeRarityLadder(rarity) {
  const tiers = forgeRarities();
  const at = Math.max(0, tiers.indexOf(rarity));
  return [0, 1, 2, 3, 4].map((step) => tiers[Math.min(tiers.length - 1, at + step)]);
}

function forgeName(rarity, rand) {
  const roots = ['Sugar', 'Cinder', 'Quartz', 'Mallow', 'Fizz', 'Glimmer', 'Nova', 'Bramble', 'Taffy', 'Prism', 'Dew', 'Ember'];
  const ends = ['ling', 'puff', 'mallow', 'shard', 'wing', 'bud', 'cub', 'moth'];
  return `${forgePick(roots, rand)}${forgePick(ends, rand)}`;
}

function forgeGeneBars(rand) {
  return FORGE_GENE_ROWS.reduce((bars, [key]) => {
    bars[key] = 1 + Math.floor(rand() * 10);
    return bars;
  }, {});
}

function puffleForgeRoll(seed) {
  const seedText = String(seed || `forge-${Date.now()}-${Math.random()}`);
  const rand = forgeRandom(seedText);
  const families = forgeFamilies();
  const family = forgePick(families.length ? families : ['crystal'], rand);
  const palette = (typeof PUFFLE_EVOLUTION_FAMILIES !== 'undefined' && PUFFLE_EVOLUTION_FAMILIES[family]) || {};
  const rarity = forgePick(forgeRarities(), rand);
  const elementPool = typeof ELEMENT_KEYS !== 'undefined' && ELEMENT_KEYS.length ? ELEMENT_KEYS : ['crystal'];
  const elementCount = 1 + Math.floor(rand() * 3);
  const elements = [];
  while (elements.length < elementCount && elements.length < elementPool.length) {
    const pick = forgePick(elementPool, rand);
    if (!elements.includes(pick)) elements.push(pick);
  }
  const mutations = typeof PALETTES !== 'undefined' ? Object.keys(PALETTES) : [];
  const bloodlines = typeof SPRITE_KINGDOM_BLOODLINES !== 'undefined' && Array.isArray(SPRITE_KINGDOM_BLOODLINES)
    ? SPRITE_KINGDOM_BLOODLINES.map((line) => line.name || line.key)
    : ['Reactor Bloodline'];
  const base = forgeName(rarity, rand);
  const stages = FORGE_STAGE_SUFFIX.map((suffix) => `${base} ${suffix}`);
  return {
    seed: seedText,
    name: base,
    family,
    rarity,
    rarityLadder: forgeRarityLadder(rarity),
    elements,
    mutation: mutations.length ? forgePick(mutations, rand) : null,
    mutations: mutations.length ? [forgePick(mutations, rand)] : [],
    bloodline: forgePick(bloodlines, rand),
    personality: forgePick(FORGE_PERSONALITIES, rand),
    body: forgePick(FORGE_BODIES, rand),
    fur: forgePick(FORGE_FURS, rand),
    pattern: forgePick(FORGE_PATTERNS, rand),
    eyes: forgePick(FORGE_EYES, rand),
    accessory: forgePick(FORGE_ACCESSORIES, rand),
    habitat: Array.isArray(palette.habitats) && palette.habitats.length
      ? forgePick(palette.habitats, rand) : forgePick(FORGE_HABITATS, rand),
    weather: forgePick(FORGE_WEATHERS, rand),
    radiation: Math.floor(rand() * 101),
    geneBars: forgeGeneBars(rand),
    stages,
    abilities: [
      forgePick(['Crystal Shield', 'Candy Blast', 'Gamma Beam', 'Sugar Nova', 'Frost Cannon', 'Reactor Eruption'], rand),
      forgePick(['Atomic Burst', 'Bubble Barrier', 'Crystal Spear', 'Energy Beam', 'Growth Blessing'], rand),
      forgePick(['Friendship Aura', 'Healing Sweetness', 'Mutation Empowerment', 'Joy Song'], rand),
    ],
    passive: forgePick(['Lucky Tail', 'Crystal Armor', 'Reactor Core', 'Regeneration', 'Double Harvest', 'Mutation Boost'], rand),
    lore: [forgePick(FORGE_LORE_OPENERS, rand), forgePick(FORGE_LORE_LINES, rand), forgePick(FORGE_LORE_LINES, rand)],
    colors: {
      body: palette.body || '#9BD7FF',
      light: palette.wing || '#EAF6FF',
      deep: palette.deep || '#2E5C8C',
      accent: palette.eye || '#F0C25C',
      belly: palette.wing || '#F6FBFF',
    },
    createdAt: Date.now(),
  };
}

/* Old saved rows (and anything a player hand-edits) may miss newer fields; the
   sheet and the registry both expect the full shape. */
function forgeNormalizeRoll(roll) {
  if (!roll || typeof roll !== 'object') return puffleForgeRoll();
  if (!Array.isArray(roll.elements) || !roll.elements.length) roll.elements = ['crystal'];
  if (!Array.isArray(roll.mutations)) roll.mutations = roll.mutation ? [roll.mutation] : [];
  if (!Array.isArray(roll.abilities) || roll.abilities.length < 3) roll.abilities = ['Crystal Shield', 'Bubble Barrier', 'Friendship Aura'];
  if (!Array.isArray(roll.stages) || !roll.stages.length) roll.stages = FORGE_STAGE_SUFFIX.map((suffix) => `${roll.name || 'New'} ${suffix}`);
  if (!roll.colors || typeof roll.colors !== 'object') roll.colors = { body: '#9BD7FF', light: '#EAF6FF', deep: '#2E5C8C', accent: '#F0C25C', belly: '#F6FBFF' };
  if (!roll.geneBars || typeof roll.geneBars !== 'object') roll.geneBars = forgeGeneBars(forgeRandom(String(roll.name || 'hollow')));
  if (!Array.isArray(roll.lore) || !roll.lore.length) roll.lore = [FORGE_LORE_OPENERS[0], FORGE_LORE_LINES[0]];
  if (!Number.isFinite(Number(roll.radiation))) roll.radiation = 0;
  if (!roll.body) roll.body = 'round';
  if (!roll.weather) roll.weather = 'clear';
  if (!roll.personality) roll.personality = 'Curious';
  if (!roll.bloodline) roll.bloodline = 'Reactor Bloodline';
  if (!roll.rarity) roll.rarity = 'rare';
  if (!Array.isArray(roll.rarityLadder) || roll.rarityLadder.length !== 5) roll.rarityLadder = forgeRarityLadder(roll.rarity);
  return roll;
}

function puffleForgeKey(roll) {
  const base = `forge_${forgeSlug(roll.name)}`;
  if (typeof ELEMENTS === 'undefined' || !ELEMENTS[base]) return base;
  let index = 2;
  while (ELEMENTS[`${base}_${index}`]) index += 1;
  return `${base}_${index}`;
}

/* Put a saved creation into every pool a normal species lives in. */
function puffleForgeRegister(roll) {
  if (!roll || typeof ELEMENTS === 'undefined') return null;
  if (roll.key && ELEMENTS[roll.key]) return roll.key;
  const key = roll.key || puffleForgeKey(roll);
  const family = (typeof PUFFLE_EVOLUTION_FAMILIES !== 'undefined' && PUFFLE_EVOLUTION_FAMILIES[roll.family]) || {};
  const colors = roll.colors || family;
  const stages = Array.isArray(roll.stages) && roll.stages.length ? roll.stages.slice(0, 5) : [`${roll.name} Puffle`];
  while (stages.length < 5) stages.push(`${roll.name} ${FORGE_STAGE_SUFFIX[stages.length]}`);

  ELEMENTS[key] = {
    name: `${roll.name} Puffle`,
    primary: colors.body,
    light: colors.light,
    deep: colors.deep,
    accent: colors.accent,
    trait: `${roll.personality} · ${roll.bloodline} — created in the Creator Forge.`,
    blurb: `${roll.lore ? roll.lore.join(' ') : `${roll.name} Puffle was made in the Creator Forge.`}`,
    greeting: 'I did not exist yesterday. I am very glad to exist today.',
    likes: family.likes || 'Moon Cake',
    puffleStyle: key,
    puffleElement: roll.family ? roll.family.charAt(0).toUpperCase() + roll.family.slice(1) : 'Creator',
    collectionTier: roll.rarity,
    collectionTierName: String(roll.rarity || 'rare').charAt(0).toUpperCase() + String(roll.rarity || 'rare').slice(1),
    eggRarity: roll.rarity,
    rarity: roll.rarity,
    forge: true,
  };
  if (typeof ELEMENT_KEYS !== 'undefined' && !ELEMENT_KEYS.includes(key)) ELEMENT_KEYS.push(key);
  if (typeof TYPE_EGG_SPECIES !== 'undefined' && !TYPE_EGG_SPECIES.includes(key)) TYPE_EGG_SPECIES.push(key);
  if (typeof WILD_SPECIES !== 'undefined' && !WILD_SPECIES.includes(key)) WILD_SPECIES.push(key);
  if (typeof TYPE_EGG_BASE_PRICE !== 'undefined') TYPE_EGG_BASE_PRICE[key] = forgeNumber(family.price, 150);
  if (typeof TYPE_EGG_PRICE !== 'undefined') {
    TYPE_EGG_PRICE[key] = typeof discountedEggPrice === 'function'
      ? discountedEggPrice(forgeNumber(family.price, 150)) : forgeNumber(family.price, 150);
  }
  if (typeof GENE_POWERS !== 'undefined' && family.gene) GENE_POWERS[key] = family.gene;
  if (typeof TITAN_NAMES !== 'undefined') TITAN_NAMES[key] = stages[4];
  if (typeof NAME_START !== 'undefined') NAME_START[key] = [String(roll.name).split(' ')[0], 'Puffle', 'Puff', 'Tuft'];
  if (typeof window !== 'undefined' && window.PUFFLE_EVOLUTION_CHAINS) {
    window.PUFFLE_EVOLUTION_CHAINS[key] = {
      key,
      family: roll.family,
      stages,
      colors: null,
      rarity: Array.isArray(roll.rarityLadder) ? roll.rarityLadder : null,
      forge: true,
    };
  }
  if (typeof window !== 'undefined' && window.LUMI_PUFFLE_VARIANTS && !window.LUMI_PUFFLE_VARIANTS[key]) {
    window.LUMI_PUFFLE_VARIANTS[key] = {
      hidden: true,
      tier: roll.rarity,
      name: `${roll.name} Puffle`,
      theme: `Created in the Creator Forge from the ${roll.family} family.`,
      primary: colors.body,
      secondary: colors.light,
      belly: colors.belly || colors.light,
      ear: colors.light,
      iris: colors.accent,
      eyeShadow: colors.deep,
      leaf: colors.deep,
      leafGlow: colors.accent,
      pads: colors.light,
    };
  }
  if (typeof SCENES !== 'undefined' && roll.habitat && SCENES[roll.habitat]
    && Array.isArray(SCENES[roll.habitat].species) && !SCENES[roll.habitat].species.includes(key)) {
    SCENES[roll.habitat].species.push(key);
  }
  roll.key = key;
  return key;
}

function puffleForgeSaved() {
  try {
    const raw = JSON.parse(localStorage.getItem(PUFFLE_FORGE_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((row) => row && row.name) : [];
  } catch (error) {
    return [];
  }
}

function puffleForgeWrite(rows) {
  try {
    localStorage.setItem(PUFFLE_FORGE_KEY, JSON.stringify(rows.slice(-PUFFLE_FORGE_LIMIT)));
    return true;
  } catch (error) {
    return false;
  }
}

function puffleForgeSave(roll) {
  if (!roll || !roll.name) return null;
  const key = puffleForgeRegister(roll);
  const rows = puffleForgeSaved().filter((row) => row.key !== key && row.name !== roll.name);
  rows.push({ ...roll, key });
  puffleForgeWrite(rows);
  return key;
}

function puffleForgeRemove(key) {
  puffleForgeWrite(puffleForgeSaved().filter((row) => row.key !== key));
}

/* Saved species are re-registered on boot so they survive a reload even before
   the Forge is opened. */
(function hydrateForgeSpecies() {
  puffleForgeSaved().forEach((row) => {
    try { puffleForgeRegister(row); } catch (error) { /* a broken row must not stop boot */ }
  });
})();

/* ------------------------------- the maths ------------------------------- */

function forgeRarityIndex(rarity) {
  const tiers = forgeRarities();
  const at = tiers.indexOf(rarity);
  return at < 0 ? 4 : at;
}

function forgeStats(roll) {
  const rank = forgeRarityIndex(roll.rarity);
  const elements = Array.isArray(roll.elements) ? roll.elements.length : 1;
  const radiation = Math.max(0, Math.min(100, forgeNumber(roll.radiation, 0)));
  const mutationBonus = Array.isArray(roll.mutations) ? roll.mutations.length : 0;
  const hp = Math.round(42 + rank * 14 + elements * 6 + mutationBonus * 8);
  const attack = Math.round(9 + rank * 3.2 + elements * 2 + radiation * 0.12);
  const defense = Math.round(8 + rank * 2.6 + elements * 1.5 + mutationBonus * 2);
  const speed = Math.round(10 + rank * 2.1 + (roll.body === 'mini' ? 4 : 0) - (roll.body === 'titan' ? 4 : 0));
  const intelligence = Math.round(7 + rank * 2.4 + (roll.eyes === 'star' || roll.eyes === 'glow' ? 3 : 0));
  const happiness = Math.round(50 + (FORGE_PERSONALITIES.indexOf(roll.personality) + 1) * 3);
  const energy = Math.round(45 + rank * 5 + radiation * 0.2);
  return { hp, attack, defense, speed, intelligence, happiness, energy, total: hp + attack * 3 + defense * 2 + speed * 2 + intelligence * 2 };
}

function forgeRatings(roll) {
  const stats = forgeStats(roll);
  const bar = (value) => Math.max(1, Math.min(5, Math.round(value / 5)));
  return {
    Combat: bar((stats.attack + stats.defense) / 2),
    Farming: bar(3 + (roll.habitat === 'grove' || roll.habitat === 'sugar' ? 2 : 0)),
    Building: bar(2 + (roll.family === 'earth' || roll.body === 'geode' ? 2 : 0)),
    Breeding: bar(3 + (String(roll.bloodline).length > 12 ? 1 : 0)),
    Exploration: bar(stats.speed / 2),
    Research: bar(stats.intelligence / 2.2),
  };
}

function forgePreviewSprite(roll, expression) {
  const element = roll && roll.key ? roll.key : (roll && roll.elements && roll.elements[0]) || 'crystal';
  return {
    id: `forge-preview-${forgeSlug(roll && roll.name)}`,
    breed: 'sp_sprite',
    stage: roll && roll.body === 'titan' ? 'adult' : 'baby',
    name: roll ? `${roll.name} Puffle` : 'New Puffle',
    element,
    fur: roll && roll.fur ? roll.fur : 'plush',
    pattern: roll && roll.pattern ? roll.pattern : 'plain',
    palette: 'custom',
    eyes: roll && roll.eyes && roll.eyes !== 'glow' ? roll.eyes : 'breed',
    mouth: 'breed',
    wings: roll && roll.accessory === 'halo' ? 'round' : 'none',
    accessory: roll && roll.accessory ? roll.accessory : 'none',
    custom: roll ? roll.colors : null,
    expr: expression || 'idle',
  };
}

/* -------------------------------- the sheet ------------------------------- */

const FORGE_TABS = [
  ['species', '🧸 Species'], ['appearance', '🎨 Appearance'], ['elements', '⚡ Elements'],
  ['genetics', '🧬 Genetics'], ['abilities', '✨ Abilities'], ['evolution', '🌱 Evolution'],
  ['mutations', '🔥 Mutations'], ['habitat', '🌍 Habitat'], ['lore', '📖 Lore'],
];

function forgeStarRow(value) {
  return `${'★'.repeat(value)}${'☆'.repeat(5 - value)}`;
}

/* Rarity is communicated before a word is read: the frame colour, the sound
   and the particle spread all follow the same tier. */
/* Brand gold belongs to the theme tokens. Reading the token keeps the FX on
   the live palette and out of app code, where a pasted brand hex fails the
   palette guard. */
function forgeToken(name, fallback) {
  try {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return value || fallback;
  } catch (err) {
    return fallback;
  }
}

const FORGE_RARITY_FX = {
  common: { class: 'grey', colors: ['#cfd6e2', '#eef2f8'], cue: 'tap' },
  uncommon: { class: 'green', colors: ['#8ef0a8', '#d8ffe4'], cue: 'chime' },
  rare: { class: 'blue', colors: ['#8bd8ff', '#dff6ff'], cue: 'chime' },
  epic: { class: 'purple', colors: ['#c39bff', '#f0e4ff'], cue: 'sparkle' },
  legendary: { class: 'gold', colors: [forgeToken('--gold', '#f0c25c'), '#fff3c4'], cue: 'bell' },
  mythic: { class: 'pink', colors: ['#ff8fd0', '#ffe0f2'], cue: 'sparkle' },
  secret: { class: 'cyan', colors: ['#8cf0ff', '#e6ffff'], cue: 'bell' },
  ultra: { class: 'violet', colors: ['#b69cff', '#efe6ff'], cue: 'bell' },
  ultra_secret: { class: 'violet', colors: ['#a68bff', '#efe6ff'], cue: 'bell' },
  ancient: { class: 'amber', colors: ['#ffc46b', '#fff0d4'], cue: 'bell' },
  divine: { class: 'white', colors: ['#fff6c9', '#ffffff'], cue: 'chime' },
  creator: { class: 'rainbow', colors: ['#ff9ee5', '#8be9ff', '#b6ff7a', forgeToken('--gold', '#f0c25c')], cue: 'win' },
};

function forgeRarityFx(rarity) {
  return FORGE_RARITY_FX[rarity] || FORGE_RARITY_FX.rare;
}

function forgePlay(cue) {
  if (typeof Sfx === 'undefined' || !cue || typeof Sfx[cue] !== 'function') return;
  if (!Sfx.ctx) Sfx.init();
  try { Sfx[cue](); } catch (error) { /* audio is decoration, never a blocker */ }
}

/* A short DOM particle burst. It cleans itself up, so opening the forge a
   hundred times cannot leak nodes. */
function forgeBurst(host, colors, count = 16) {
  if (!host) return 0;
  const palette = Array.isArray(colors) && colors.length ? colors : ['#8be9ff'];
  for (let index = 0; index < count; index += 1) {
    const spark = document.createElement('span');
    spark.className = 'forge-spark';
    const angle = (Math.PI * 2 * index) / count + Math.random() * 0.5;
    const distance = 34 + Math.random() * 54;
    spark.style.left = '50%';
    spark.style.top = '52%';
    spark.style.background = palette[index % palette.length];
    spark.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
    spark.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);
    spark.style.animationDelay = `${Math.random() * 90}ms`;
    host.appendChild(spark);
    setTimeout(() => spark.remove(), 1100);
  }
  return count;
}

function forgeStyleBlock() {
  return `<style>
    .forge-wrap{display:flex;flex-direction:column;gap:10px}
    .forge-tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}
    .forge-tab{flex:0 0 auto;padding:7px 10px;border-radius:999px;border:1px solid rgba(140,200,255,.28);background:rgba(120,180,255,.08);color:var(--text);font-size:11px;font-weight:800;letter-spacing:.02em}
    .forge-tab.on{background:linear-gradient(135deg,rgba(255,140,220,.35),rgba(120,220,255,.35));border-color:rgba(255,255,255,.55);box-shadow:0 0 18px rgba(150,200,255,.35)}
    .forge-stage{position:relative;border-radius:18px;padding:12px;background:radial-gradient(120% 100% at 50% 0%,rgba(160,120,255,.24),rgba(20,26,54,.65));border:1px solid rgba(160,200,255,.3);overflow:hidden}
    .forge-spark{position:absolute;width:5px;height:5px;border-radius:50%;pointer-events:none;box-shadow:0 0 8px currentColor;animation:forgeFly 1s ease-out forwards}
    @keyframes forgeFly{0%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(.2)}}
    .forge-stage.rar-grey{box-shadow:0 0 0 1px #cfd6e266,0 10px 30px rgba(0,0,0,.25)}
    .forge-stage.rar-green{box-shadow:0 0 0 1px #8ef0a877,0 0 24px #8ef0a833}
    .forge-stage.rar-blue{box-shadow:0 0 0 1px #8bd8ff88,0 0 26px #8bd8ff44}
    .forge-stage.rar-purple{box-shadow:0 0 0 1px #c39bff99,0 0 28px #c39bff55}
    .forge-stage.rar-gold{box-shadow:0 0 0 1px color-mix(in srgb, var(--gold) 67%, transparent),0 0 30px color-mix(in srgb, var(--gold) 33%, transparent)}
    .forge-stage.rar-pink{box-shadow:0 0 0 1px #ff8fd0aa,0 0 30px #ff8fd055}
    .forge-stage.rar-cyan{box-shadow:0 0 0 1px #8cf0ffaa,0 0 30px #8cf0ff55}
    .forge-stage.rar-violet{box-shadow:0 0 0 1px #b69cffaa,0 0 32px #b69cff55}
    .forge-stage.rar-amber{box-shadow:0 0 0 1px #ffc46baa,0 0 32px #ffc46b55}
    .forge-stage.rar-white{box-shadow:0 0 0 1px #ffffffcc,0 0 34px #fff6c966}
    .forge-stage.rar-rainbow{border-color:transparent;background-image:linear-gradient(rgba(16,20,40,.82),rgba(16,20,40,.82)),linear-gradient(120deg,#ff9ee5,#8be9ff,#b6ff7a,var(--gold),#ff9ee5);background-origin:border-box;background-clip:padding-box,border-box;animation:forgeHue 6s linear infinite}
    @keyframes forgeHue{to{filter:hue-rotate(360deg)}}
    .forge-stage:before{content:'';position:absolute;inset:-40%;background:conic-gradient(from 0deg,rgba(255,140,220,.16),transparent 30%,rgba(120,220,255,.16) 55%,transparent 80%);animation:forgeSpin 22s linear infinite}
    @keyframes forgeSpin{to{transform:rotate(360deg)}}
    .forge-art{position:relative;display:flex;justify-content:center;align-items:center;min-height:150px}
    .forge-art svg{width:132px;height:auto;filter:drop-shadow(0 6px 18px rgba(120,200,255,.45))}
    .forge-name{position:relative;text-align:center;font-weight:900;font-size:15px;margin:2px 0 1px}
    .forge-sub{position:relative;text-align:center;font-size:11px;opacity:.75}
    .forge-aura{position:absolute;inset:auto 0 -6px 0;height:64px;background:radial-gradient(50% 100% at 50% 100%,rgba(140,255,180,.25),transparent 70%);pointer-events:none}
    .forge-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px}
    .forge-opt{padding:8px 6px;border-radius:12px;border:1px solid rgba(150,200,255,.22);background:rgba(255,255,255,.04);font-size:11px;font-weight:700;text-align:center;color:var(--text)}
    .forge-opt.on{border-color:rgba(255,255,255,.7);background:linear-gradient(135deg,rgba(255,170,220,.28),rgba(140,220,255,.28));box-shadow:0 0 12px rgba(160,210,255,.3)}
    .forge-opt small{display:block;opacity:.65;font-weight:600;font-size:9px;margin-top:2px}
    .forge-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
    .forge-bar{height:8px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden;flex:1}
    .forge-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#8be9ff,#ff9ee5)}
    .forge-lock{font-size:10px;padding:3px 7px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06)}
    .forge-lock.on{background:rgba(255,210,120,.25);border-color:rgba(255,210,120,.6)}
    .forge-slot{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 9px;border-radius:12px;border:1px dashed rgba(160,200,255,.35);font-size:11px}
    .forge-slot.on{border-style:solid;border-color:rgba(255,180,240,.6);background:rgba(255,160,230,.12)}
    .forge-stats{display:grid;grid-template-columns:repeat(2,1fr);gap:4px 10px;font-size:11px}
    .forge-stats b{float:right}
    .forge-tree{display:flex;flex-direction:column;gap:4px;align-items:stretch}
    .forge-node{padding:7px 10px;border-radius:12px;border:1px solid rgba(160,200,255,.3);background:rgba(255,255,255,.05);font-size:11px;font-weight:700}
    .forge-node input{width:100%;background:transparent;border:0;color:var(--text);font:inherit;outline:none}
    .forge-actions{position:sticky;bottom:-2px;display:flex;gap:6px;padding-top:8px;background:linear-gradient(180deg,transparent,rgba(14,18,38,.9) 35%)}
    .forge-cta{flex:1;padding:12px;border-radius:14px;border:0;font-weight:900;letter-spacing:.03em;background:linear-gradient(120deg,#ff8fe0,#8be9ff 55%,#b6ff7a);color:#101426;box-shadow:0 6px 22px rgba(150,210,255,.35)}
    .forge-cta:active{transform:translateY(1px)}
    .forge-mini{padding:10px 12px;border-radius:14px;border:1px solid rgba(160,200,255,.35);background:rgba(255,255,255,.06);font-weight:800;font-size:12px;color:var(--text)}
  </style>`;
}

function forgeChip(text) {
  return `<span class="chip">${text}</span>`;
}

function puffleForgeSheetMarkup(roll, draft) {
  const tab = draft.tab;
  const stats = forgeStats(roll);
  const ratings = forgeRatings(roll);
  const sprite = forgePreviewSprite(roll, draft.expression);
  const art = typeof spriteSVG === 'function' ? spriteSVG(sprite, { expr: draft.expression, still: false, view: draft.view || 'front', vectorOnly: true }) : '';
  const rarityFx = forgeRarityFx(roll.rarity);
  const family = (typeof PUFFLE_EVOLUTION_FAMILIES !== 'undefined' && PUFFLE_EVOLUTION_FAMILIES[roll.family]) || {};
  const palette = (typeof PALETTES !== 'undefined' && PALETTES[roll.mutation]) || {};
  const tabs = FORGE_TABS.map(([key, label]) => `<button class="forge-tab ${tab === key ? 'on' : ''}" type="button" data-forge-tab="${key}">${label}</button>`).join('');
  const options = (list, current, attr, labelMap = {}) => `<div class="forge-grid">${list.map((value) => `<button class="forge-opt ${current === value ? 'on' : ''}" type="button" data-${attr}="${value}">${labelMap[value] || value}</button>`).join('')}</div>`;
  const elementList = (typeof ELEMENT_KEYS !== 'undefined' ? ELEMENT_KEYS : []).filter((key) => ELEMENTS[key]);
  const elementButtons = `<div class="forge-grid">${elementList.slice(0, 60).map((key) => {
    const on = roll.elements.includes(key);
    const name = ELEMENTS[key].name.replace(/\s+Puffle$/, '');
    return `<button class="forge-opt ${on ? 'on' : ''}" type="button" data-forge-element="${key}">${on ? '✦' : '◇'} ${name}</button>`;
  }).join('')}</div>`;
  const mutationList = (typeof PALETTES !== 'undefined' ? Object.keys(PALETTES) : []);
  const mutationSlots = [0, 1, 2].map((index) => {
    const key = roll.mutations[index];
    return `<div class="forge-slot ${key ? 'on' : ''}"><span>${key ? `🔥 ${key}` : '◇ Empty mutation slot'}</span>${key ? `<button class="forge-lock" type="button" data-forge-unmutate="${index}">Clear</button>` : ''}</div>`;
  }).join('');
  const geneRows = FORGE_GENE_ROWS.map(([key, label]) => {
    const value = forgeNumber(roll.geneBars[key], 5);
    return `<div class="forge-row" style="margin:4px 0"><span style="min-width:104px;font-size:11px">${label}</span><span class="forge-bar"><i style="width:${value * 10}%"></i></span><button class="forge-lock ${draft.locked[key] ? 'on' : ''}" type="button" data-forge-lock="${key}">${draft.locked[key] ? '🔒' : '🔓'}</button></div>`;
  }).join('');
  const abilityCards = roll.abilities.map((name, index) => `<div class="forge-slot on"><span>⚡ ${name}</span><button class="forge-lock" type="button" data-forge-ability="${index}">Reroll</button></div>`).join('');
  const abilityFx = { 'Candy Blast': 'sugar chunks · crunch boom', 'Crystal Spear': 'shards · crystal shatter', 'Gamma Beam': 'green stream · reactor beam', 'Frost Cannon': 'snowflakes · frost wind', 'Sugar Nova': 'rainbow blast · candy eruption', 'Reactor Eruption': 'reactor steam · low boom' };
  const abilityLine = roll.abilities.map((name) => abilityFx[name]).filter(Boolean).join(' · ');
  const tree = roll.stages.map((stage, index) => `<div class="forge-node">${index + 1} · <input data-forge-stage="${index}" value="${stage}" aria-label="Form ${index + 1} name"></div>`).join('<div style="text-align:center;opacity:.5;font-size:10px">▼</div>');
  const habitatChips = FORGE_HABITATS.map((key) => `<button class="forge-opt ${roll.habitat === key ? 'on' : ''}" type="button" data-forge-habitat="${key}">${key}</button>`).join('');
  const weatherChips = FORGE_WEATHERS.filter((key) => typeof WEATHERS !== 'undefined' && WEATHERS[key]).map((key) => `<button class="forge-opt ${roll.weather === key ? 'on' : ''}" type="button" data-forge-weather="${key}">${WEATHERS[key].icon || '🌤️'} ${WEATHERS[key].name}</button>`).join('');
  const panel = {
    species: `
      <div class="forge-row" style="margin-bottom:6px"><input data-forge-name value="${roll.name}" maxlength="20" aria-label="Species name" style="flex:1;min-width:0;padding:9px 11px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(160,200,255,.3);color:var(--text);font-weight:800"></div>
      <p class="tiny muted" style="margin:0 0 6px">Family sets the palette, gene and habitat pool. Rarity sets the ladder.</p>
      <div class="forge-row" style="gap:4px;flex-wrap:wrap;margin-bottom:6px">${roll.elements.map((key) => forgeChip(`${ELEMENTS[key] ? (ELEMENTS[key].icon || '✦') + ' ' + ELEMENTS[key].name : key}`)).join('')}${forgeChip(roll.personality)}${forgeChip(roll.bloodline)}</div>
      <div class="forge-row" style="justify-content:space-between;margin:6px 0 4px"><b style="font-size:11px">Family</b><button class="forge-lock" type="button" data-forge-reroll="family">🎲</button></div>
      ${options(forgeFamilies(), roll.family, 'forge-family')}
      <div class="forge-row" style="justify-content:space-between;margin:10px 0 4px"><b style="font-size:11px">Rarity</b><button class="forge-lock" type="button" data-forge-reroll="rarity">🎲</button></div>
      ${options(forgeRarities(), roll.rarity, 'forge-rarity')}
      <div class="forge-row" style="justify-content:space-between;margin:10px 0 4px"><b style="font-size:11px">Personality</b><button class="forge-lock" type="button" data-forge-reroll="personality">🎲</button></div>
      ${options(FORGE_PERSONALITIES, roll.personality, 'forge-personality')}
      <div class="forge-row" style="justify-content:space-between;margin:10px 0 4px"><b style="font-size:11px">Bloodline</b><button class="forge-lock" type="button" data-forge-reroll="bloodline">🎲</button></div>
      ${options((typeof SPRITE_KINGDOM_BLOODLINES !== 'undefined' && Array.isArray(SPRITE_KINGDOM_BLOODLINES) ? SPRITE_KINGDOM_BLOODLINES.map((line) => line.name || line.key) : [roll.bloodline]), roll.bloodline, 'forge-bloodline')}`,
    appearance: `
      <div class="forge-row" style="gap:6px;margin-bottom:8px">${FORGE_EXPRESSIONS.map(([key, label]) => `<button class="forge-tab ${draft.expression === key ? 'on' : ''}" type="button" data-forge-expression="${key}">${label}</button>`).join('')}<button class="forge-tab" type="button" data-forge-view>${draft.view === 'back' ? '↻ Back' : '↻ Front'}</button></div>
      <b style="font-size:11px">Body</b>${options(FORGE_BODIES, roll.body, 'forge-body')}
      <b style="font-size:11px">Fur</b>${options(FORGE_FURS, roll.fur, 'forge-fur', FORGE_FUR_LABELS)}
      <b style="font-size:11px">Eyes</b>${options(FORGE_EYES, roll.eyes, 'forge-eyes')}
      <b style="font-size:11px">Pattern</b>${options(FORGE_PATTERNS, roll.pattern, 'forge-pattern')}
      <b style="font-size:11px">Accessory</b>${options(FORGE_ACCESSORIES, roll.accessory, 'forge-accessory')}
      <b style="font-size:11px">Colours</b>
      <div class="forge-row" style="gap:8px;margin:4px 0">${['body', 'light', 'deep', 'accent'].map((part) => `<label class="tiny" style="display:flex;flex-direction:column;gap:3px;align-items:center">${part}<input type="color" data-forge-color="${part}" value="${roll.colors[part]}" style="width:38px;height:26px;border-radius:8px;border:1px solid rgba(255,255,255,.25);background:transparent"></label>`).join('')}</div>`,
    elements: `
      <p class="tiny muted" style="margin:0 0 6px">Pick up to three. Elements decide the frame, the egg pool and the battle identity.</p>
      ${elementButtons}
      <div class="forge-row" style="justify-content:space-between;margin:10px 0 4px"><b style="font-size:11px">☢️ Reactor chamber</b><span class="tiny">${roll.radiation}/100</span></div>
      <input type="range" min="0" max="100" value="${roll.radiation}" data-forge-radiation style="width:100%">
      <p class="tiny muted" style="margin:4px 0 0">High radiation raises attack, mutation odds and the glow in the preview.</p>
      <div class="forge-row" style="justify-content:space-between;margin:10px 0 4px"><b style="font-size:11px">Weather affinity</b><button class="forge-lock" type="button" data-forge-reroll="weather">🎲</button></div>
      <div class="forge-grid">${weatherChips}</div>`,
    genetics: `
      <p class="tiny muted" style="margin:0 0 8px">🔒 locks a gene so Shuffle DNA leaves it alone.</p>
      ${geneRows}
      <div class="forge-row" style="margin-top:8px"><button class="forge-mini" type="button" data-forge-shuffle>🎲 Shuffle DNA</button></div>`,
    abilities: `
      ${abilityCards}
      <p class="tiny muted" style="margin:6px 0">Passive · ${roll.passive}</p>
      ${abilityLine ? `<p class="tiny muted" style="margin:0 0 6px">VFX · ${abilityLine}</p>` : ''}
      <button class="forge-mini" type="button" data-forge-shuffle-abilities>🎲 Reroll kit</button>`,
    evolution: `
      <p class="tiny muted" style="margin:0 0 6px">Five forms from hatchling to sovereign. Edit any name.</p>
      <div class="forge-tree">${tree}</div>`,
    mutations: `
      <div class="forge-row" style="gap:4px;flex-wrap:wrap;margin-bottom:6px">${roll.mutations.map((key) => forgeChip(`🔥 ${key}`)).join('') || '<span class="tiny muted">No mutation slots filled.</span>'}</div>
      ${mutationSlots}
      <b style="font-size:11px;display:block;margin:8px 0 4px">Mutation forge</b>
      ${options(mutationList.slice(0, 24), roll.mutations[roll.mutations.length - 1], 'forge-mutation')}
      <p class="tiny muted" style="margin:6px 0 0">Each filled slot raises the stats and the mutation rating.</p>`,
    habitat: `
      ${habitatChips}
      <p class="tiny muted" style="margin:8px 0 0">Family bonuses: mutation +15% · mining +20% · breeding +10% · ${family.gene ? family.gene.name : 'family gene'}</p>`,
    lore: `
      <div class="forge-row" style="justify-content:space-between;margin:0 0 4px"><b style="font-size:11px">Lore</b><button class="forge-lock" type="button" data-forge-reroll="lore">🎲</button></div>
      <p class="tiny" style="line-height:1.55;margin:0 0 8px">${roll.lore.join(' ')}</p>
      <b style="font-size:11px">Power analysis</b>
      <div class="forge-stats" style="margin-top:4px">
        <div>HP <b>${stats.hp}</b></div><div>Attack <b>${stats.attack}</b></div>
        <div>Defense <b>${stats.defense}</b></div><div>Speed <b>${stats.speed}</b></div>
        <div>Intelligence <b>${stats.intelligence}</b></div><div>Energy <b>${stats.energy}</b></div>
      </div>
      <div class="forge-stats" style="margin-top:8px">${Object.entries(ratings).map(([label, value]) => `<div>${label} <b>${forgeStarRow(value)}</b></div>`).join('')}</div>
      <p class="tiny muted" style="margin:8px 0 0">Power score ${stats.total.toLocaleString()} · ${roll.elements.length} element${roll.elements.length === 1 ? '' : 's'} · ${roll.mutations.length} mutation slot${roll.mutations.length === 1 ? '' : 's'}</p>`,
  };
  const tabButtons = `<div class="forge-tabs">${tabs}</div>`;
  return `${forgeStyleBlock()}
    <div class="forge-wrap">
      <div class="forge-stage rar-${rarityFx.class}" data-forge-stage${palette.accent ? ` style="border-color:${palette.accent}88"` : ''}>
        <div class="forge-aura"></div>
        <div class="forge-art">${art}</div>
        <div class="forge-name">${roll.name} Puffle</div>
        <div class="forge-sub">${roll.family} · ${roll.rarity} · ${roll.habitat} · ${WEATHERS[roll.weather] ? WEATHERS[roll.weather].name : roll.weather}</div>
      </div>
      ${tabButtons}
      <div class="tiny">${panel[tab] || panel.species}</div>
      <div class="forge-actions">
        <button class="forge-cta" type="button" data-forge-generate>⚡ Generate random puffle</button>
        <button class="forge-mini" type="button" data-forge-save>💾 Save</button>
        <button class="forge-mini" type="button" data-forge-reset>↺</button>
      </div>
      <p class="tiny muted" style="margin:0">${puffleForgeSaved().length} saved in the Codex${palette.name ? ' · ' + palette.name : ''}</p>
    </div>`;
}

function openPuffleForge() {
  if (typeof openSheet !== 'function') return null;
  const draft = { tab: 'species', expression: 'idle', view: 'front', locked: {} };
  let roll = forgeNormalizeRoll(puffleForgeRoll());
  return openSheet({
    title: '🧬 Creator Forge',
    sub: 'Design a species, then save it into the Codex.',
    body: '<div data-forge-root></div>',
    key: 'puffle-forge',
    onMount(root) {
      const box = root.querySelector('[data-forge-root]');
      const paint = () => { box.innerHTML = puffleForgeSheetMarkup(roll, draft); };
      const burst = (colors, count = 16) => forgeBurst(box.querySelector('[data-forge-stage]'), colors, count);
      const setTab = (tab) => { draft.tab = tab; forgePlay('click'); paint(); };
      box.addEventListener('click', (event) => {
        const hit = (attr) => event.target.closest(`[${attr}]`);
        const tab = hit('data-forge-tab');
        if (tab) return setTab(tab.dataset.forgeTab);
        const expression = hit('data-forge-expression');
        if (expression) { draft.expression = expression.dataset.forgeExpression; forgePlay('pop'); paint(); return burst(forgeRarityFx(roll.rarity).colors, 10); }
        if (hit('data-forge-view')) { draft.view = draft.view === 'back' ? 'front' : 'back'; forgePlay('tap'); return paint(); }
        const family = hit('data-forge-family');
        if (family) { roll.family = family.dataset.forgeFamily; return paint(); }
        const rarity = hit('data-forge-rarity');
        if (rarity) {
          roll.rarity = rarity.dataset.forgeRarity;
          roll.rarityLadder = forgeRarityLadder(roll.rarity);
          paint();
          forgePlay(forgeRarityFx(roll.rarity).cue);
          return burst(forgeRarityFx(roll.rarity).colors, roll.rarity === 'creator' ? 34 : 18);
        }
        const personality = hit('data-forge-personality');
        if (personality) { roll.personality = personality.dataset.forgePersonality; return paint(); }
        const bloodline = hit('data-forge-bloodline');
        if (bloodline) { roll.bloodline = bloodline.dataset.forgeBloodline; return paint(); }
        const body = hit('data-forge-body');
        if (body) { roll.body = body.dataset.forgeBody; return paint(); }
        const fur = hit('data-forge-fur');
        if (fur) { roll.fur = fur.dataset.forgeFur; return paint(); }
        const eyes = hit('data-forge-eyes');
        if (eyes) { roll.eyes = eyes.dataset.forgeEyes; return paint(); }
        const pattern = hit('data-forge-pattern');
        if (pattern) { roll.pattern = pattern.dataset.forgePattern; return paint(); }
        const accessory = hit('data-forge-accessory');
        if (accessory) { roll.accessory = accessory.dataset.forgeAccessory; return paint(); }
        const element = hit('data-forge-element');
        if (element) {
          const key = element.dataset.forgeElement;
          if (roll.elements.includes(key)) roll.elements = roll.elements.filter((row) => row !== key);
          else if (roll.elements.length < 3) roll.elements.push(key);
          else roll.elements = [...roll.elements.slice(1), key];
          paint();
          forgePlay('pop');
          const element = ELEMENTS[key] || {};
          return burst([element.accent || '#8be9ff', element.primary || '#ff9ee5'], 12);
        }
        const habitat = hit('data-forge-habitat');
        if (habitat) { roll.habitat = habitat.dataset.forgeHabitat; return paint(); }
        const weather = hit('data-forge-weather');
        if (weather) {
          roll.weather = weather.dataset.forgeWeather;
          paint();
          const cue = /rain|storm|fizz/.test(roll.weather) ? 'noise' : /aurora|starfall|clear/.test(roll.weather) ? 'chime' : 'sparkle';
          forgePlay(cue);
          const row = (typeof WEATHERS !== 'undefined' && WEATHERS[roll.weather]) || {};
          return burst([row.radiation ? '#b6ff3d' : '#8be9ff', '#ffffff'], 14);
        }
        const mutation = hit('data-forge-mutation');
        if (mutation) {
          const key = mutation.dataset.forgeMutation;
          roll.mutations = roll.mutations.includes(key) ? roll.mutations : [...roll.mutations, key].slice(-3);
          roll.mutation = key;
          paint();
          forgePlay('sparkle');
          const mutation = (typeof PALETTES !== 'undefined' && PALETTES[key]) || {};
          return burst([mutation.accent || '#ff9ee5', mutation.body || '#8be9ff'], 16);
        }
        const unmutate = hit('data-forge-unmutate');
        if (unmutate) {
          roll.mutations = roll.mutations.filter((row, index) => index !== Number(unmutate.dataset.forgeUnmutate));
          roll.mutation = roll.mutations[roll.mutations.length - 1] || null;
          return paint();
        }
        const ability = hit('data-forge-ability');
        if (ability) {
          const index = Number(ability.dataset.forgeAbility);
          const pool = ['Crystal Shield', 'Candy Blast', 'Gamma Beam', 'Sugar Nova', 'Frost Cannon', 'Reactor Eruption', 'Atomic Burst', 'Bubble Barrier', 'Crystal Spear', 'Energy Beam', 'Growth Blessing', 'Friendship Aura', 'Healing Sweetness', 'Mutation Empowerment', 'Joy Song'];
          roll.abilities[index] = forgePick(pool, forgeRandom(`${roll.seed}-${index}-${roll.abilities.join('')}`));
          return paint();
        }
        const lock = hit('data-forge-lock');
        if (lock) { draft.locked[lock.dataset.forgeLock] = !draft.locked[lock.dataset.forgeLock]; return paint(); }
        if (hit('data-forge-shuffle')) {
          const rand = forgeRandom(`shuffle-${Date.now()}`);
          FORGE_GENE_ROWS.forEach(([key]) => { if (!draft.locked[key]) roll.geneBars[key] = 1 + Math.floor(rand() * 10); });
          if (!draft.locked.mutation) roll.mutation = forgePick(Object.keys(PALETTES || {}), rand) || roll.mutation;
          return paint();
        }
        if (hit('data-forge-shuffle-abilities')) {
          const rand = forgeRandom(`kit-${Date.now()}`);
          const pool = ['Crystal Shield', 'Candy Blast', 'Gamma Beam', 'Sugar Nova', 'Frost Cannon', 'Reactor Eruption', 'Atomic Burst', 'Bubble Barrier', 'Crystal Spear', 'Energy Beam', 'Growth Blessing', 'Friendship Aura', 'Healing Sweetness', 'Mutation Empowerment', 'Joy Song'];
          roll.abilities = [forgePick(pool, rand), forgePick(pool, rand), forgePick(pool, rand)];
          roll.passive = forgePick(['Lucky Tail', 'Crystal Armor', 'Reactor Core', 'Regeneration', 'Double Harvest', 'Mutation Boost'], rand);
          return paint();
        }
        const reroll = hit('data-forge-reroll');
        if (reroll) {
          const what = reroll.dataset.forgeReroll;
          const next = puffleForgeRoll();
          roll[what] = next[what];
          if (what === 'rarity') roll.rarityLadder = next.rarityLadder;
          if (what === 'family') { roll.colors = next.colors; roll.habitat = next.habitat; }
          return paint();
        }
        if (hit('data-forge-generate')) {
          roll = forgeNormalizeRoll(puffleForgeRoll());
          draft.tab = 'species';
          paint();
          forgePlay('sparkle');
          forgePlay('chime');
          return burst(forgeRarityFx(roll.rarity).colors, 26);
        }
        if (hit('data-forge-reset')) { roll = forgeNormalizeRoll(puffleForgeRoll()); draft.tab = 'species'; return paint(); }
        if (hit('data-forge-save')) {
          puffleForgeSave(roll);
          paint();
          forgePlay(forgeRarityFx(roll.rarity).cue);
          forgePlay('bell');
          if (roll.rarity === 'creator' || roll.rarity === 'divine') forgePlay('win');
          if (typeof toast === 'function') toast(`${roll.name} Puffle is in the Codex`, '🧬');
          return burst([forgeToken('--gold', '#f0c25c'), '#fff6c9', '#8be9ff'], 30);
        }
      });
      box.addEventListener('input', (event) => {
        const name = event.target.closest('[data-forge-name]');
        if (name) { roll.name = name.value; roll.stages = FORGE_STAGE_SUFFIX.map((suffix) => `${roll.name} ${suffix}`); return; }
        const stage = event.target.closest('[data-forge-stage]');
        if (stage) { roll.stages[Number(stage.dataset.forgeStage)] = stage.value; return; }
        const radiation = event.target.closest('[data-forge-radiation]');
        if (radiation) { roll.radiation = Number(radiation.value); return; }
        const color = event.target.closest('[data-forge-color]');
        if (color) { roll.colors[color.dataset.forgeColor] = color.value; return; }
      });
      box.addEventListener('change', (event) => {
        const name = event.target.closest('[data-forge-name]');
        if (name) return paint();
        const radiation = event.target.closest('[data-forge-radiation]');
        if (radiation) return paint();
        const color = event.target.closest('[data-forge-color]');
        if (color) return paint();
      });
      paint();
    },
  });
}

if (typeof window !== 'undefined') {
  window.openPuffleForge = openPuffleForge;
  window.puffleForgeRoll = puffleForgeRoll;
  window.puffleForgeSave = puffleForgeSave;
  window.puffleForgeSaved = puffleForgeSaved;
  window.puffleForgeRegister = puffleForgeRegister;
  window.puffleForgeRemove = puffleForgeRemove;
  window.puffleForgeFamilies = forgeFamilies;
  window.puffleForgeStats = forgeStats;
  window.puffleForgeRatings = forgeRatings;
}
