/* Shared registration for the pocket creature waves (Morty's Pocket and the
   Pufflenoms).

   Both waves own their data tables; this module owns the plumbing every wave
   needs: one species row into ELEMENTS plus gene, Titan, price, name starts and
   scenes; the ability rows into ABILITY_TABLE; a species-family group plus the
   module-private lookups it has to patch; a five-form evolution chain; an egg
   shell; and a collection wave. Loading this once keeps the two data modules
   from drifting apart.

   Every helper is a no-op when its table is missing, so a partial boot (or a
   data-only harness) cannot throw from here. */

function pocketSlug(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

/* A finish tint over a family palette: enough shift that colourways read apart
   at sprite size without a second palette table. */
function pocketMix(hex, tint, amount) {
  const parse = (value) => {
    const raw = String(value || '').replace('#', '');
    return [0, 2, 4].map((i) => parseInt(raw.slice(i, i + 2), 16) || 0);
  };
  const from = parse(hex);
  const to = parse(tint);
  const out = from.map((channel, i) => Math.max(0, Math.min(255, Math.round(channel + (to[i] - channel) * amount))));
  return `#${out.map((channel) => channel.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

/* One species. `entry` carries the display data; the registrar fills the tables
   the egg shop, codex, care sheet and spawns read. */
function pocketRegisterSpecies(entry) {
  if (!entry || !entry.key || typeof ELEMENTS === 'undefined' || !ELEMENTS) return null;
  const key = entry.key;
  if (ELEMENTS[key]) return key;
  const palette = Array.isArray(entry.palette) && entry.palette.length === 4
    ? entry.palette
    : ['#FFFFFF', '#F4F4F4', '#2A2A2A', '#FFE9A8'];
  ELEMENTS[key] = {
    name: entry.name || key,
    primary: palette[0],
    light: palette[1],
    deep: palette[2],
    accent: palette[3],
    trait: entry.trait || '',
    blurb: entry.blurb || '',
    greeting: entry.greeting || '',
    likes: entry.likes || '',
    parentTypes: Array.isArray(entry.parentTypes) ? entry.parentTypes.slice() : [],
    catalogType: entry.catalogType || '',
    eggRarity: entry.tier,
    ...(Array.isArray(entry.abilities) ? { abilities: entry.abilities.slice() } : {}),
  };
  if (entry.gene && typeof GENE_POWERS !== 'undefined') GENE_POWERS[key] = entry.gene;
  if (entry.titan && typeof TITAN_NAMES !== 'undefined') TITAN_NAMES[key] = entry.titan;
  const price = Number(entry.price);
  if (Number.isFinite(price) && price > 0 && typeof TYPE_EGG_BASE_PRICE !== 'undefined') {
    TYPE_EGG_BASE_PRICE[key] = price;
    TYPE_EGG_PRICE[key] = discountedEggPrice(price);
  }
  if (typeof TYPE_EGG_SPECIES !== 'undefined' && !TYPE_EGG_SPECIES.includes(key)) TYPE_EGG_SPECIES.push(key);
  if (typeof ELEMENT_KEYS !== 'undefined' && !ELEMENT_KEYS.includes(key)) ELEMENT_KEYS.push(key);
  if (Array.isArray(entry.nameStart) && typeof NAME_START !== 'undefined') NAME_START[key] = entry.nameStart.slice();
  (Array.isArray(entry.scenes) ? entry.scenes : []).forEach((scene) => {
    if (typeof SCENES !== 'undefined' && SCENES[scene] && !SCENES[scene].species.includes(key)) SCENES[scene].species.push(key);
  });
  pocketRegisterBreed(entry);
  return key;
}

/* The breed row: what the care maths, the egg and the temperament read. The
   wave ability rows are registered after their species, so the perk text,
   folded mods and favourite wait in this queue for pocketHydrateBreeds(). */
const POCKET_BREED_QUEUE = [];

function pocketRegisterBreed(entry) {
  if (!entry || !entry.key || typeof BREEDS === 'undefined' || typeof BREED_KEYS === 'undefined') return null;
  const key = entry.key;
  if (!BREEDS[key]) {
    BREEDS[key] = {
      name: entry.name || key,
      icon: (entry.gene && entry.gene.icon) || '✨',
      kicker: `${entry.tier || 'common'} species breed`,
      perk: entry.trait || 'A pocket species.',
      desc: entry.blurb || '',
      species: key,
      rarity: entry.tier,
      abilities: Array.isArray(entry.abilities) ? entry.abilities.slice() : [],
      auras: [],
    };
  }
  if (!BREED_KEYS.includes(key)) BREED_KEYS.push(key);
  if (typeof ELEMENTS !== 'undefined' && ELEMENTS[key]) ELEMENTS[key].forcedBreed = key;
  POCKET_BREED_QUEUE.push(entry);
  return key;
}

/* A favourite is a pantry id, so the dish a wave names has to resolve to one. */
const POCKET_DISH_ALIASES = { 'Ember Steak': 'drumstick', 'Cloud Cupcake': 'feast', 'Star Cookie': 'pop' };

function pocketDishKey(name) {
  if (!name || typeof FOODS === 'undefined' || typeof FOOD_KEYS === 'undefined') return null;
  const match = FOOD_KEYS.find((id) => FOODS[id] && FOODS[id].name === name);
  return match || POCKET_DISH_ALIASES[name] || null;
}

/* Called after the wave's ability rows are in ABILITY_TABLE: the species' first
   two abilities give its perk and temperament, and every ability's mods fold
   into the row the care maths already multiplies. */
function pocketHydrateBreeds() {
  POCKET_BREED_QUEUE.splice(0).forEach((entry) => {
    const breed = BREEDS && BREEDS[entry.key];
    if (!breed) return;
    const infos = (breed.abilities || [])
      .map((id) => (typeof abilityInfo === 'function' ? abilityInfo(id) : null))
      .filter(Boolean);
    /* Wave blurbs already open with the ability name, so only add it when a
       future row leaves it out. */
    const line = (info) => (String(info.blurb || '').startsWith(`${info.name} —`) ? info.blurb : `${info.name} — ${info.blurb}`);
    if (infos[0]) breed.perk = line(infos[0]);
    if (infos[1]) breed.desc = `${infos[1].icon} ${line(infos[1])}`;
    breed.auras = [...new Set(infos.map((info) => info.aura).filter(Boolean))];
    infos.forEach((info) => {
      Object.keys(info.mods || {}).forEach((modKey) => {
        const value = Number(info.mods[modKey]);
        if (!isFinite(value) || modKey === 'bond' || modKey === 'xp') return;
        breed[modKey] = breed[modKey] ? Number((breed[modKey] * value).toFixed(3)) : value;
      });
    });
    if (typeof BREED_TRAITS !== 'undefined' && !BREED_TRAITS[entry.key]) {
      BREED_TRAITS[entry.key] = {
        favorite: pocketDishKey(entry.likes) || 'pop',
        likes: entry.favoriteToy || entry.likes || 'quiet corners',
        dislikes: 'being forgotten',
        behavior: (entry.gene && entry.gene.desc) || entry.trait || 'Keeps to itself, mostly.',
      };
    }
  });
}

/* Signature and passive rows, folded in after ABILITY_KEYS was captured so the
   random breed perk pool never re-rolls an older sprite onto them. */
function pocketRegisterAbilities(rows) {
  if (!rows || typeof ABILITY_TABLE === 'undefined' || !ABILITY_TABLE) return 0;
  let added = 0;
  Object.keys(rows).forEach((id) => {
    if (ABILITY_TABLE[id]) return;
    ABILITY_TABLE[id] = rows[id];
    added += 1;
  });
  return added;
}

/* A species family: the shared list plus the two lookups built at load time.
   Those maps are private to data-species-families.js, so a late family has to
   patch them or `speciesFamilyFor` will not see it. */
function pocketRegisterFamilyGroup(entry) {
  if (!entry || !entry.id || typeof SPECIES_FAMILY_GROUPS === 'undefined' || !Array.isArray(SPECIES_FAMILY_GROUPS)) return null;
  const record = {
    id: entry.id,
    label: entry.label,
    species: (entry.species || []).slice(),
    ...(entry.flag ? { flag: entry.flag } : {}),
    ...(entry.source ? { source: entry.source } : {}),
  };
  SPECIES_FAMILY_GROUPS.push(record);
  if (typeof SPECIES_FAMILY_BY_ID !== 'undefined' && SPECIES_FAMILY_BY_ID.set) {
    SPECIES_FAMILY_BY_ID.set(record.id, record);
  }
  if (typeof SPECIES_FAMILY_BY_SPECIES !== 'undefined' && SPECIES_FAMILY_BY_SPECIES.set) {
    record.species.forEach((key) => SPECIES_FAMILY_BY_SPECIES.set(key, record));
  }
  return record;
}

/* A five-form evolution chain. Missing rarity rungs repeat the last one, which
   is what puffleRarityForChain does for a short sequence anyway. */
function pocketRegisterChain(entry) {
  if (!entry || !entry.root || !Array.isArray(entry.stages) || !entry.stages.length) return null;
  const chains = typeof window !== 'undefined' ? window.PUFFLE_EVOLUTION_CHAINS : null;
  if (!chains || chains[entry.root]) return null;
  const rarity = (Array.isArray(entry.rarity) ? entry.rarity : []).filter(Boolean);
  while (rarity.length && rarity.length < entry.stages.length) rarity.push(rarity[rarity.length - 1]);
  chains[entry.root] = {
    key: entry.root,
    family: entry.family || 'nature',
    stages: entry.stages.slice(),
    colors: null,
    rarity: rarity.slice(0, entry.stages.length),
  };
  return chains[entry.root];
}

/* A shop egg shell. The pool is validated by the egg audit, so the caller names
   a real shelf ('wild', 'mythic', 'puffle', 'monthly' or an element key). */
function pocketRegisterEggShell(key, shell) {
  if (!key || !shell || typeof EGG_TIERS === 'undefined' || !EGG_TIERS || EGG_TIERS[key]) return null;
  EGG_TIERS[key] = { id: key, ...shell };
  if (typeof EGG_KEYS !== 'undefined' && !EGG_KEYS.includes(key)) EGG_KEYS.push(key);
  return EGG_TIERS[key];
}

/* A Tour, Wiki and Codex card. Naming a family makes the label and count read
   from that family record, so they cannot drift from the roster. */
function pocketRegisterCollectionWave(entry) {
  if (!entry || !entry.key || typeof registerCollectionWave !== 'function') return null;
  return registerCollectionWave(entry);
}
