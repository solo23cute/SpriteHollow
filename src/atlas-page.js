/* The Rarity Atlas: a static page built from the live tables.

   The game is the only source of truth here. Every tier, breed, egg price, egg
   band, mutation and growth stage below is read from the registries the Nest,
   the Hatch Codex and the breeding code read, so the page cannot disagree with
   them. `python tools/build-atlas.py` writes atlas.html from this function, and
   the atlas_page suite fails when the committed page and a fresh build differ —
   edit a table without regenerating and the gate goes red.

   Nothing in here may read the clock, the save or the locale: a build has to
   be byte-identical on every machine, or the drift guard would fight itself. */

/* Share cards need absolute URLs, and a link preview is built by a crawler that
   never runs this page. The origin is rewritten from site.json by
   tools/site-origin.py, the same way the shell's head is. */
const ATLAS_ORIGIN = 'https://www.spriteshollowsgames.com';
const ATLAS_CARD = ATLAS_ORIGIN + '/assets/brand/atlas-card-1200x630.png';
const ATLAS_DESCRIPTION = "Every rarity tier in Sprite Hollow with its breeds, tier egg price and egg band, plus every mutation and growth stage. Generated from the game's own tables.";
const WIKI_DESCRIPTION = "The Sprite Hollow wiki hub: one A-Z native breed index, the complete rarity atlas, egg bands, mutations and growth stages, all generated from the game's tables.";
const BREED_INDEX_DESCRIPTION = "Every native Puffle, Muffle and Ruffle in one A-Z index, with its rarity tier, egg band and native family, generated from the same tables as the Sprite Hollow atlas.";

function atlasEscape(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function atlasCount(value) {
  return String(Math.round(Number(value) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/* The atlas tiers index native breed rows, not every ELEMENTS key or every
   named HYBRID_NAMES pairing. Keep the two scopes explicit so a reader never
   mistakes the smaller native count for the complete in-game indexes. */
function atlasCompleteIndexCounts() {
  const elements = typeof ELEMENT_KEYS !== 'undefined' && Array.isArray(ELEMENT_KEYS)
    ? ELEMENT_KEYS.length : 0;
  const couples = typeof HYBRID_NAMES !== 'undefined' && HYBRID_NAMES
    ? Object.keys(HYBRID_NAMES).length : 0;
  return { elements, couples };
}

/* Mutation odds ship in one table with two units: 1 or less is a percentage,
   anything above it is "1 in N". Printing both as a percentage would read the
   rare ones as 0%. */
function atlasOdds(odds) {
  const value = Number(odds) || 0;
  if (value <= 0) return '—';
  return value > 1 ? `1 in ${atlasCount(value)}` : `${value}%`;
}

/* The 125 rank rungs and the twelve collection tiers are two different scales.
   A rank is the egg/hatch band; a collection tier is the broad family a player
   browses (Common through Creator). Every rank is assigned to one collection
   tier from the rows that already name both, falling back to the rank's own
   position on the ladder. The result is written back onto RARITY_SPEC so any
   later reader of a rank sees the same collection tier this page printed. */
const ATLAS_COLLECTION_RANK_ANCHORS = [
  ['common', 0], ['uncommon', 10], ['rare', 20], ['epic', 30],
  ['legendary', 40], ['mythic', 50], ['ultra', 60], ['secret', 70],
  ['ultra_secret', 80], ['ancient', 100], ['divine', 120], ['creator', 140],
];

function atlasCollectionTiers() {
  return typeof PUFFLE_RARITY_TIERS !== 'undefined' && Array.isArray(PUFFLE_RARITY_TIERS)
    ? PUFFLE_RARITY_TIERS : [];
}

/* One tier egg per priced rank. The named shells on the Nest's shelf are
   cosmetic labels on this egg, not separate eggs, so the Atlas reads the
   canonical entry and leaves the shell roster to the egg page. */
function atlasTierEgg(key) {
  return typeof TIER_EGG_META === 'object' && TIER_EGG_META ? TIER_EGG_META[key] || null : null;
}

function atlasCollectionTierByKey(key) {
  return atlasCollectionTiers().find((tier) => tier.key === key) || null;
}

const ATLAS_COLLECTION_RANK_CACHE = new Map();

function atlasCollectionTierForRank(key) {
  const tiers = atlasCollectionTiers();
  if (!tiers.length) return null;
  if (ATLAS_COLLECTION_RANK_CACHE.has(key)) return ATLAS_COLLECTION_RANK_CACHE.get(key);
  const valid = new Set(tiers.map((tier) => tier.key));
  const tally = new Map();
  atlasBreedRows().forEach((row) => {
    if ((row.eggRarity || row.rarity) !== key) return;
    if (!valid.has(row.tier)) return;
    tally.set(row.tier, (tally.get(row.tier) || 0) + 1);
  });
  let chosen = '';
  if (tally.size) {
    chosen = [...tally.keys()].sort((a, b) => (
      tally.get(b) - tally.get(a)
      || tiers.findIndex((tier) => tier.key === a) - tiers.findIndex((tier) => tier.key === b)
    ))[0];
  } else {
    const rank = Number((typeof RARITY_SPEC === 'object' && RARITY_SPEC ? RARITY_SPEC[key] : {}).rank);
    const anchors = ATLAS_COLLECTION_RANK_ANCHORS.filter(([tier]) => valid.has(tier));
    chosen = anchors.length ? anchors[0][0] : tiers[0].key;
    anchors.forEach(([tier, at]) => {
      if (Number.isFinite(rank) && rank >= at) chosen = tier;
    });
  }
  const tier = atlasCollectionTierByKey(chosen) || tiers[0];
  if (typeof RARITY_SPEC === 'object' && RARITY_SPEC && RARITY_SPEC[key]) {
    RARITY_SPEC[key].collectionTier = tier.key;
    RARITY_SPEC[key].collectionTierName = tier.name;
  }
  ATLAS_COLLECTION_RANK_CACHE.set(key, tier);
  return tier;
}

function atlasCollectionTierForKey(key) {
  const direct = atlasCollectionTierByKey(key);
  if (direct) return direct;
  return key ? atlasCollectionTierForRank(key) : null;
}

function atlasCollectionTierForElement(key) {
  const element = typeof ELEMENTS === 'object' && ELEMENTS ? ELEMENTS[key] : null;
  if (!element) return null;
  const direct = atlasCollectionTierByKey(element.collectionTier);
  if (direct) return direct;
  const eggTier = atlasCollectionTierByKey(element.eggRarity);
  if (eggTier) return eggTier;
  const rarityTier = atlasCollectionTierByKey(element.rarity);
  if (rarityTier) return rarityTier;
  return atlasCollectionTierForRank(element.eggRarity || element.rarity || 'common');
}

function atlasCollectionSort(a, b) {
  const left = String(a.label || a.key || '');
  const right = String(b.label || b.key || '');
  if (left < right) return -1;
  if (left > right) return 1;
  return String(a.key || '') < String(b.key || '') ? -1 : String(a.key || '') > String(b.key || '') ? 1 : 0;
}

/* One index the page and the tier rows both read. Every category is a Map so a
   breed claimed by two rosters or a hybrid claimed by both parents is listed
   once per tier, never twice. */
function atlasCollectionIndex() {
  const tiers = atlasCollectionTiers();
  const groups = new Map(tiers.map((tier) => [tier.key, {
    tier,
    ranks: new Map(), eggs: new Map(), families: new Map(), elementalFamilies: new Map(), elements: new Map(),
    couples: new Map(), evolutions: new Map(), breeds: new Map(),
  }]));
  const add = (tierKey, kind, key, label) => {
    const group = groups.get(tierKey);
    if (!group || !key) return;
    if (!group[kind].has(key)) group[kind].set(key, { key, label: String(label || key) });
  };

  const order = typeof RARITY_TIER_ORDER !== 'undefined' && Array.isArray(RARITY_TIER_ORDER) ? RARITY_TIER_ORDER : [];
  order.forEach((key) => {
    const tier = atlasCollectionTierForRank(key);
    if (!tier) return;
    const spec = typeof RARITY_SPEC === 'object' && RARITY_SPEC ? RARITY_SPEC[key] : null;
    add(tier.key, 'ranks', key, spec && spec.name ? spec.name : key);
    const egg = atlasTierEgg(key);
    if (egg) add(tier.key, 'eggs', egg.name, egg.name);
  });

  const bands = typeof HATCH_EGG_BANDS !== 'undefined' && Array.isArray(HATCH_EGG_BANDS) ? HATCH_EGG_BANDS : [];
  bands.forEach((band) => {
    const tier = atlasCollectionTierForKey(band.rarity);
    if (tier) add(tier.key, 'eggs', band.name, band.name);
  });

  /* This category is the element taxonomy, not a second breed list. A row's
     puffleElement is a flavour word ("Godlight", "Updraft") that resolves to
     one canonical element, while a Muffle or Ruffle carries its clan name
     there. Resolve through PUFFLE_ELEMENT_CANONICAL so each type is listed
     once per tier; a row with no canonical element stays in the breeds list. */
  const elementAliases = typeof PUFFLE_ELEMENT_CANONICAL === 'object' && PUFFLE_ELEMENT_CANONICAL
    ? PUFFLE_ELEMENT_CANONICAL : {};
  const elementFamilies = typeof PUFFLE_ELEMENT_FAMILIES !== 'undefined' && Array.isArray(PUFFLE_ELEMENT_FAMILIES)
    ? PUFFLE_ELEMENT_FAMILIES : [];
  const elementFamilySet = new Set(elementFamilies);
  const elementLabels = typeof PUFFLE_FAMILY_LABELS === 'object' && PUFFLE_FAMILY_LABELS
    ? PUFFLE_FAMILY_LABELS : {};
  const elementTypeFor = (row) => {
    const word = String(row.puffleElement || '').toLowerCase();
    if (elementFamilySet.has(word)) return word;
    return elementAliases[word] || '';
  };
  atlasBreedRows().forEach((row) => {
    const tier = atlasCollectionTierForElement(row.key)
      || atlasCollectionTierForKey(row.eggRarity || row.rarity);
    const type = tier ? elementTypeFor(row) : '';
    if (!type) return;
    add(tier.key, 'elements', type, elementLabels[type] || type);
  });

  const families = typeof SPECIES_FAMILY_GROUPS !== 'undefined' && Array.isArray(SPECIES_FAMILY_GROUPS)
    ? SPECIES_FAMILY_GROUPS : [];
  families.forEach((family) => {
    const touched = new Set();
    (family.species || []).forEach((key) => {
      const tier = atlasCollectionTierForElement(key);
      if (tier) touched.add(tier.key);
    });
    const tier = touched.size ? null : atlasCollectionTierByKey('common');
    if (tier) touched.add(tier.key);
    touched.forEach((tierKey) => add(tierKey, 'families', family.id, family.label));
  });

  /* The twelve element families are a different scale from the 140 species
     families: Fire, Water, Nature and their kin own evolution lines on every
     rung. Read those chains rather than the broad franchise rosters, so the
     category answers "which elemental family grows here" and not "which
     cartoon series". */
  const elementalFamilies = typeof PUFFLE_EVOLUTION_FAMILIES === 'object'
    && PUFFLE_EVOLUTION_FAMILIES ? PUFFLE_EVOLUTION_FAMILIES : {};
  const chainsForFamilies = typeof window !== 'undefined' && window.PUFFLE_EVOLUTION_CHAINS
    ? window.PUFFLE_EVOLUTION_CHAINS : {};
  Object.keys(elementalFamilies).forEach((key) => {
    const touched = new Set();
    Object.keys(chainsForFamilies).forEach((chainKey) => {
      const chain = chainsForFamilies[chainKey] || {};
      if (chain.family !== key) return;
      (Array.isArray(chain.rarity) ? chain.rarity : []).forEach((rarity) => {
        const tier = atlasCollectionTierForKey(rarity);
        if (tier) touched.add(tier.key);
      });
    });
    if (!touched.size) {
      const tier = atlasCollectionTierByKey('common');
      if (tier) touched.add(tier.key);
    }
    const label = key.charAt(0).toUpperCase() + key.slice(1);
    touched.forEach((tierKey) => add(tierKey, 'elementalFamilies', key, label));
  });

  /* The hybrid ladder is the native couple table: five elemental lines and
     the special fusions. Its forms already carry the tier they climb through,
     so a couple lands on that tier instead of every base element's Common.
     HYBRID_NAMES also carries franchise pairings; those are breeding aliases,
     not native forms, and belong to the breeding codex rather than this
     collection index. */
  const hybridForms = typeof HYBRID_SPECIES !== 'undefined' && Array.isArray(HYBRID_SPECIES)
    ? HYBRID_SPECIES : [];
  hybridForms.forEach((entry) => {
    const tier = atlasCollectionTierForKey(entry.tier) || atlasCollectionTierByKey('common');
    if (!tier) return;
    const parents = Array.isArray(entry.parents) ? entry.parents : [];
    add(tier.key, 'couples', entry.key, `${parents.join(' + ')} → ${entry.name}`);
  });

  const chains = typeof window !== 'undefined' && window.PUFFLE_EVOLUTION_CHAINS && typeof window.PUFFLE_EVOLUTION_CHAINS === 'object'
    ? window.PUFFLE_EVOLUTION_CHAINS : {};
  Object.keys(chains).forEach((key) => {
    const chain = chains[key] || {};
    const touched = new Set();
    (Array.isArray(chain.rarity) ? chain.rarity : []).forEach((rarity) => {
      const tier = atlasCollectionTierForKey(rarity);
      if (tier) touched.add(tier.key);
    });
    if (!touched.size) {
      const tier = atlasCollectionTierForElement(key);
      if (tier) touched.add(tier.key);
    }
    const stages = (chain.stages || []).join(' → ');
    touched.forEach((tierKey) => add(tierKey, 'evolutions', key, stages || key));
  });

  atlasBreedRows().forEach((row) => {
    const tier = atlasCollectionTierForElement(row.key)
      || atlasCollectionTierForKey(row.eggRarity || row.rarity);
    if (!tier) return;
    add(tier.key, 'breeds', row.key, `${row.icon || ''} ${row.name || row.key}`.trim());
  });

  return tiers.map((tier) => {
    const group = groups.get(tier.key);
    const out = { tier };
    ['ranks', 'eggs', 'families', 'elementalFamilies', 'elements', 'couples', 'evolutions', 'breeds'].forEach((kind) => {
      out[kind] = [...group[kind].values()].sort(atlasCollectionSort);
    });
    return out;
  });
}

function atlasCoverageListHTML(items, kind, linked) {
  if (!items.length) return '<span class="muted">none yet</span>';
  return items.map((item) => (linked
    ? `<a href="#tier-${atlasEscape(item.key)}" data-coverage-${kind}="${atlasEscape(item.key)}">${atlasEscape(item.label)}</a>`
    : `<span data-coverage-${kind}="${atlasEscape(item.key)}">${atlasEscape(item.label)}</span>`)).join('');
}

function atlasCoverageGroupHTML(group) {
  const tier = group.tier;
  const stars = tier.stars ? '★'.repeat(Math.min(12, Math.max(0, Number(tier.stars) || 0))) : '';
  const block = (kind, title, linked) => `<details class="coverage-group" data-coverage-group="${kind}">
      <summary>${title} <span class="muted">${group[kind].length}</span></summary>
      <div class="coverage-list">${atlasCoverageListHTML(group[kind], kind, linked)}</div>
    </details>`;
  return `<section id="collection-${atlasEscape(tier.key)}" class="collection-tier" data-collection-tier="${atlasEscape(tier.key)}"
      data-collection-ranks="${group.ranks.length}" data-collection-eggs="${group.eggs.length}"
      data-collection-families="${group.families.length}" data-collection-elemental-families="${group.elementalFamilies.length}"
      data-collection-elements="${group.elements.length}"
      data-collection-couples="${group.couples.length}" data-collection-evolutions="${group.evolutions.length}"
      data-collection-breeds="${group.breeds.length}" style="--collection:${atlasEscape(tier.color || '#b98cff')}">
    <h3>${atlasEscape(tier.icon || '◆')} ${atlasEscape(tier.name || tier.key)}${stars ? ` <span class="stars">${stars}</span>` : ''}</h3>
    <p class="muted">${atlasEscape(tier.blurb || '')}</p>
    ${block('ranks', 'Ranks', true)}
    ${block('eggs', 'Eggs', false)}
    ${block('families', 'All families', false)}
    ${block('elementalFamilies', 'Elemental families', false)}
    ${block('elements', 'Element types', false)}
    ${block('couples', 'Native hybrid couples', false)}
    ${block('evolutions', 'Evolution lines', false)}
    ${block('breeds', 'Native Puffles, Sprite Puffles, Muffles & Ruffles', false)}
  </section>`;
}

/* Puffles, Muffles and Ruffles share one row shape and one rarity ladder, so a
   tier owns breeds from every native family. Reading only SPRITE_PUFFLE_FAMILY
   would leave both newer species out of the atlas they already hatch from. */
function atlasBreedRows() {
  if (typeof spriteBreedIndexRows === 'function') return spriteBreedIndexRows();
  if (typeof spriteFamilyRows === 'function') return spriteFamilyRows();
  return typeof SPRITE_PUFFLE_FAMILY !== 'undefined' && Array.isArray(SPRITE_PUFFLE_FAMILY) ? SPRITE_PUFFLE_FAMILY : [];
}

function atlasBreedsForTier(key) {
  return atlasBreedRows().filter((row) => (row.eggRarity || row.rarity) === key);
}

/* A tier owns a band egg only when a band names its rarity. hatchBandFor()
   falls back to the Common Egg for anything it does not know, which would
   print a common band beside every tier above the ladder's first seven. */
function atlasBandForTier(key) {
  const bands = typeof HATCH_EGG_BANDS !== 'undefined' && Array.isArray(HATCH_EGG_BANDS) ? HATCH_EGG_BANDS : [];
  return bands.find((band) => band.rarity === key) || null;
}

function atlasTierRowHTML(key, index) {
  const spec = typeof RARITY_SPEC === 'object' && RARITY_SPEC ? (RARITY_SPEC[key] || {}) : {};
  const tier = typeof puffleRarityTier === 'function' ? puffleRarityTier(key) : null;
  const meta = atlasTierEgg(key);
  const band = atlasBandForTier(key);
  const breeds = atlasBreedsForTier(key);
  const collection = atlasCollectionTierForRank(key);
  const stars = tier && tier.stars ? '★'.repeat(Math.min(12, Math.max(0, Number(tier.stars) || 0))) : '';
  const price = meta && Number.isFinite(Number(meta.price)) ? `${atlasCount(meta.price)} 🪙` : '—';
  return `<tr id="tier-${atlasEscape(key)}" data-tier="${atlasEscape(key)}" data-collection-tier="${atlasEscape(collection ? collection.key : '')}">
      <td class="n">${index + 1}</td>
      <td><span class="icon">${atlasEscape(spec.icon || '⭐')}</span> <b>${atlasEscape(spec.name || key)}</b>${stars ? `<span class="stars" title="${tier.stars} stars">${stars}</span>` : ''}<br><code>${atlasEscape(key)}</code>${collection ? `<br><a class="collection-link" href="#collection-${atlasEscape(collection.key)}" data-tier-collection="${atlasEscape(collection.key)}">${atlasEscape(collection.icon || '◆')} ${atlasEscape(collection.name || collection.key)}</a>` : ''}</td>
      <td class="breeds">${breeds.length
        ? breeds.map((row) => `<span>${atlasEscape(row.icon)} ${atlasEscape(row.name)}</span>`).join('')
        : '<span class="muted">no breed owns this tier yet</span>'}</td>
      <td class="price" data-tier-price="${atlasEscape(meta && meta.price != null ? meta.price : '')}">${price}</td>
      <td>${band
        ? `<a href="#band-${atlasEscape(band.key)}">${atlasEscape(band.icon)} ${atlasEscape(String(band.name).replace(/ Egg$/, ''))}</a><span class="muted"> · ${atlasEscape(band.chance)}%</span>`
        : '<span class="muted">no band egg</span>'}</td>
    </tr>`;
}

/* The generated 9,000-species roster is not native breeds, so it gets its own
   section. The atlas is static: it lists families and never invents owned
   counts, which only a save can answer. */
function atlasUniverseSectionHTML() {
  if (typeof PUFFLE_UNIVERSE === 'undefined' || !Array.isArray(PUFFLE_UNIVERSE.families)) return '';
  const families = PUFFLE_UNIVERSE.families;
  return `<h2 id="universe">Sprite Puffle Universe</h2>
  <p class="muted">A second, generated roster of ${PUFFLE_UNIVERSE.total.toLocaleString()} species across ${families.length} families (30 roots × 10 habitats). Each family hatches one egg class at its own band; the Collection and Type encyclopedia count what a save owns.</p>
  <table data-universe-families="${families.length}">
    <caption>Every generated family, its element, habitat, species count and egg class.</caption>
    <thead><tr><th scope="col">Family</th><th scope="col">Element</th><th scope="col">Habitat</th><th scope="col">Species</th><th scope="col">Egg class</th></tr></thead>
    <tbody>${families.map((family) => `<tr data-universe-family="${family.id}"><td>${atlasEscape(family.icon)} ${atlasEscape(family.name)}</td><td>${atlasEscape(family.element)}</td><td>${atlasEscape(family.habitat)}</td><td>30</td><td>${atlasEscape(family.eggType)}</td></tr>`).join('\n')}</tbody>
  </table>`;
}

function atlasBandSectionHTML(band) {
  const breeds = typeof hatchBandBreeds === 'function' ? hatchBandBreeds(band.key) : [];
  const tiers = (typeof RARITY_TIER_ORDER !== 'undefined' && Array.isArray(RARITY_TIER_ORDER) ? RARITY_TIER_ORDER : [])
    .filter((key) => atlasBandForTier(key) && atlasBandForTier(key).key === band.key);
  return `<section id="band-${atlasEscape(band.key)}" data-band="${atlasEscape(band.key)}">
      <h2>${atlasEscape(band.icon)} ${atlasEscape(band.name)} <span class="muted">${atlasEscape(band.chance)}%${band.hidden ? ' · hidden' : ''}</span></h2>
      <p class="muted">${band.bonuses.map((bonus) => atlasEscape(bonus)).join(' · ')}</p>
      <p class="muted">Drops: ${band.contents.map((entry) => `${atlasEscape(entry.name)} ${atlasEscape(entry.weight)}%`).join(' · ')}</p>
      <p class="breeds"><b>${breeds.length}</b> breed${breeds.length === 1 ? '' : 's'} hatch here · ${tiers.length} tier${tiers.length === 1 ? '' : 's'}: ${tiers.map((key) => `<a href="#tier-${atlasEscape(key)}">${atlasEscape((RARITY_SPEC[key] || {}).name || key)}</a>`).join(' · ')}</p>
      <p class="breeds">${breeds.length ? breeds.map((row) => `<span>${atlasEscape(row.icon)} ${atlasEscape(row.name)}</span>`).join('') : '<span class="muted">no breed yet</span>'}</p>
    </section>`;
}

function atlasMutationRowHTML(mutation) {
  return `<tr id="mutation-${atlasEscape(mutation.key)}" data-mutation="${atlasEscape(mutation.key)}">
      <td class="n">${atlasEscape(mutation.icon)}</td>
      <td><b>${atlasEscape(mutation.name)}</b><br><code>${atlasEscape(mutation.key)}</code></td>
      <td>${atlasEscape(mutation.tier)}</td>
      <td class="price" data-mutation-odds="${atlasEscape(mutation.odds)}">${atlasOdds(mutation.odds)}</td>
      <td>${atlasEscape(mutation.effect)}</td>
    </tr>`;
}

function atlasGrowthRowHTML(stage) {
  const levels = typeof hatchGrowthStageLevels === 'function' ? hatchGrowthStageLevels(stage) : { min: 0, max: 0 };
  const span = typeof hatchGrowthStageSpan === 'function' ? hatchGrowthStageSpan(stage) : '';
  const range = levels && levels.max ? `Lv ${levels.min}–${levels.max}` : 'Hatch';
  return `<tr id="stage-${atlasEscape(stage.tier)}" data-stage="${atlasEscape(stage.tier)}">
      <td class="n">${atlasEscape(stage.tier)}</td>
      <td><span class="icon">${atlasEscape(stage.icon)}</span> <b>${atlasEscape(stage.name)}</b></td>
      <td>${atlasEscape(range)}${span ? `<br><span class="muted">${atlasEscape(span)}</span>` : ''}</td>
      <td class="breeds">${stage.stages.length ? stage.stages.map((key) => `<code>${atlasEscape(key)}</code>`).join(' ') : '<span class="muted">the egg itself</span>'}</td>
      <td class="breeds">${stage.unlocks.map((unlock) => `<span>${atlasEscape(unlock)}</span>`).join('')}</td>
      <td>${atlasEscape(stage.notes)}</td>
    </tr>`;
}

/* One WebPage node with the site and the game it documents. The atlas is the
   only page with real body text, so it is the one worth a structured-data node:
   it lets a result show the page as part of the game instead of as a stray URL. */
function atlasJsonLd() {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: 'Sprite Hollow — Rarity Atlas',
        description: ATLAS_DESCRIPTION,
        url: ATLAS_ORIGIN + '/atlas',
        isPartOf: { '@type': 'WebSite', name: 'Sprite Hollow', url: ATLAS_ORIGIN + '/' },
        about: { '@type': 'VideoGame', name: 'Sprite Hollow' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Sprite Hollow', item: ATLAS_ORIGIN + '/' },
          { '@type': 'ListItem', position: 2, name: 'Rarity Atlas', item: ATLAS_ORIGIN + '/atlas' },
        ],
      },
    ],
  });
}

/* The static companion pages share the atlas's data and its inline-page
   discipline. The hub is deliberately small: it sends readers to the one
   substantial breed index and to the atlas sections instead of generating a
   page per breed. */
const WIKI_PAGE_STYLE = `
  :root { color-scheme:dark; --bg:#140f22; --card:#1d1730; --line:#332a4d; --ink:#ece7fb; --muted:#a99fc4; --accent:#b98cff; --gold:#ffd166; }
  * { box-sizing:border-box; }
  body { margin:0; background:var(--bg); color:var(--ink); font:15px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif; }
  a { color:var(--accent); text-decoration:none; }
  a:hover { text-decoration:underline; }
  header, main, footer { max-width:1180px; margin:0 auto; padding:0 20px; }
  header { padding-top:44px; }
  h1 { margin:0 0 6px; font-size:clamp(26px,4vw,38px); letter-spacing:-.02em; }
  h2 { margin:32px 0 8px; font-size:20px; }
  h3 { margin:0 0 4px; font-size:15px; }
  .lede { color:var(--muted); max-width:72ch; margin:0 0 18px; }
  .play { display:inline-block; margin:0 0 14px; padding:8px 16px; border-radius:999px; background:var(--accent); color:#1a1030; font-weight:700; }
  .play:hover { text-decoration:none; filter:brightness(1.08); }
  .counts { display:flex; flex-wrap:wrap; gap:8px; margin:0 0 20px; padding:0; list-style:none; }
  .counts li { background:var(--card); border:1px solid var(--line); border-radius:999px; padding:5px 12px; font-size:13px; }
  nav { display:flex; flex-wrap:wrap; gap:6px; padding:12px 0 18px; border-top:1px solid var(--line); border-bottom:1px solid var(--line); }
  nav a { background:var(--card); border:1px solid var(--line); border-radius:999px; padding:4px 11px; font-size:13px; }
  nav a[aria-current="page"] { border-color:var(--accent); color:var(--ink); }
  .hub-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; margin-top:12px; }
  .hub-card { display:block; background:var(--card); border:1px solid var(--line); border-radius:14px; padding:14px 16px; color:var(--ink); }
  .hub-card:hover { border-color:var(--accent); text-decoration:none; }
  .hub-card .icon { display:block; font-size:24px; margin-bottom:6px; }
  .hub-card b { display:block; margin-bottom:4px; }
  .hub-card span { color:var(--muted); font-size:13px; }
  table { width:100%; border-collapse:collapse; margin-top:10px; background:var(--card); border:1px solid var(--line); border-radius:14px; overflow:hidden; }
  caption { text-align:left; color:var(--muted); padding:0 0 8px; font-size:13px; }
  th, td { text-align:left; padding:9px 12px; border-bottom:1px solid var(--line); vertical-align:top; font-size:13.5px; }
  thead th { position:sticky; top:0; background:#241c3b; font-size:11.5px; letter-spacing:.09em; text-transform:uppercase; color:#c9bdf0; z-index:1; }
  tbody tr:last-child td { border-bottom:0; }
  tbody tr:hover { background:#241c3b; }
  .letter-row th { background:#241c3b; border-bottom:1px solid var(--line); font-size:12px; letter-spacing:.1em; }
  .letter-row .muted { font-weight:400; letter-spacing:0; }
  code { background:#0f0b1a; border:1px solid var(--line); border-radius:5px; padding:1px 5px; font-size:11.5px; color:#c9bdf0; }
  .stars { color:var(--gold); font-size:11px; letter-spacing:1px; margin-left:6px; }
  .muted { color:var(--muted); }
  .icon { font-size:17px; }
  .collection-link { display:inline-block; font-size:11.5px; font-weight:600; }
  .az { padding:10px 0; }
  .az a { min-width:30px; text-align:center; }
  .links { margin:8px 0 0; padding-left:20px; }
  .links li { margin:4px 0; }
  .note { background:var(--card); border:1px solid var(--line); border-radius:14px; padding:14px 16px; margin-top:22px; font-size:13.5px; color:var(--muted); }
  footer { padding-top:22px; padding-bottom:56px; color:var(--muted); font-size:12.5px; }
  @media (max-width:820px) { .hub-grid { grid-template-columns:1fr; } }
  @media (max-width:720px) {
    table, thead, tbody, tr, td, th { display:block; }
    thead { display:none; }
    tbody tr { border-bottom:1px solid var(--line); padding:10px 0; }
    td { border:0; padding:3px 14px; }
    .letter-row { padding:0; }
    .letter-row th { padding:8px 14px; }
  }
`;

/* The widest unlock a rank carries: a creation tier outranks the realm, which
   outranks weather, biome and aura. */
function atlasUltraUnlock(unlocks) {
  if (unlocks.creationTier) return unlocks.creationTier;
  if (unlocks.realm) return 'Realm';
  if (unlocks.weather) return 'Weather';
  if (unlocks.biome) return 'Biome';
  if (unlocks.aura) return 'Aura';
  return '—';
}


/* Shared pulse skin. Inlined because these pages must stand alone: no external
   stylesheet, no script, no remote art. Motion is CSS only. */
const PULSE_STYLE = `
  body { background-color:#120617; background-image:
    radial-gradient(60rem 40rem at 12% -10%, rgba(255,45,111,.28), transparent 60%),
    radial-gradient(55rem 38rem at 92% 0%, rgba(168,85,247,.30), transparent 62%),
    radial-gradient(50rem 40rem at 50% 110%, rgba(109,40,217,.28), transparent 65%);
    background-attachment: fixed; background-size: 140% 140%;
    animation: pulse-aurora 22s ease-in-out infinite alternate; color:#ffe9f4; }
  @keyframes pulse-aurora { 0%{background-position:0% 0%,100% 0%,50% 100%} 50%{background-position:18% 8%,82% 12%,42% 92%} 100%{background-position:6% 14%,94% 4%,58% 100%} }
  h1, h2 { background:linear-gradient(92deg,#ff4d8d 0%,#ff9ad5 28%,#c084fc 58%,#ff4d8d 100%); background-size:280% 100%;
    -webkit-background-clip:text; background-clip:text; color:transparent; -webkit-text-fill-color:transparent;
    animation:pulse-text 12s linear infinite; text-shadow:none; }
  @keyframes pulse-text { to { background-position:280% 0; } }
  a { transition:color .2s ease, text-shadow .2s ease; }
  a:hover { color:#ff9ad5; text-shadow:0 0 12px rgba(255,45,111,.45); }
  .play { background:linear-gradient(120deg,#ff2d6f,#a855f7); color:#fff;
    box-shadow:0 0 0 1px rgba(255,154,213,.45),0 8px 26px rgba(255,45,111,.35); animation:pulse-breathe 4.5s ease-in-out infinite; }
  @keyframes pulse-breathe { 0%,100%{box-shadow:0 0 0 1px rgba(255,154,213,.4),0 8px 22px rgba(255,45,111,.28)} 50%{box-shadow:0 0 0 1px rgba(255,154,213,.75),0 12px 34px rgba(168,85,247,.45)} }
  nav a, .counts li { border-color:rgba(255,122,200,.35); background:linear-gradient(160deg,rgba(255,45,111,.12),rgba(168,85,247,.14));
    transition:transform .25s ease,border-color .25s ease,box-shadow .25s ease; }
  nav a:hover, .counts li:hover { transform:translateY(-2px); border-color:rgba(255,154,213,.7); box-shadow:0 6px 18px rgba(255,45,111,.3); }
  table { border-color:rgba(255,122,200,.28); box-shadow:0 18px 44px rgba(20,4,28,.55); }
  thead th { background:linear-gradient(90deg,rgba(255,45,111,.28),rgba(168,85,247,.3)); color:#ffd6ea; }
  tbody tr { transition:background .25s ease, box-shadow .25s ease; }
  tbody tr:hover { background:linear-gradient(90deg,rgba(255,45,111,.16),rgba(168,85,247,.18)); box-shadow:inset 3px 0 0 #ff7ac8; }
  .hub-card, .collection-tier, .note { border-color:rgba(255,122,200,.32);
    background-image:linear-gradient(160deg,rgba(255,45,111,.1),rgba(168,85,247,.12)); box-shadow:0 10px 28px rgba(18,4,26,.45);
    transition:transform .3s cubic-bezier(.2,.7,.3,1),box-shadow .3s ease,border-color .3s ease; }
  .hub-card:hover, .collection-tier:hover { transform:translateY(-4px) scale(1.01); border-color:rgba(255,154,213,.8);
    box-shadow:0 18px 40px rgba(255,45,111,.28),0 0 0 1px rgba(168,85,247,.35); }
  .pulse-toolbar { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin:16px 0 10px; padding:12px 14px;
    border-radius:16px; border:1px solid rgba(255,122,200,.35);
    background:linear-gradient(120deg,rgba(255,45,111,.16),rgba(168,85,247,.18)); }
  .pulse-toolbar label { border:1px solid rgba(255,122,200,.4); background:rgba(20,4,28,.6); color:#ffd6ea; border-radius:999px;
    padding:6px 12px; font-size:13px; cursor:pointer; transition:background .2s,transform .2s,box-shadow .2s; }
  .pulse-toolbar label:hover { transform:translateY(-1px); background:rgba(255,45,111,.28); }
  .pulse-radio { position:absolute; opacity:0; pointer-events:none; }
  .pulse-origins { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; margin:14px 0 6px; }
  .pulse-origin { display:block; border-radius:16px; padding:14px; border:1px solid rgba(255,122,200,.35);
    background:linear-gradient(160deg,rgba(255,45,111,.16),rgba(168,85,247,.18)); transition:transform .3s,box-shadow .3s; }
  .pulse-origin:hover { transform:translateY(-4px); box-shadow:0 16px 34px rgba(255,45,111,.3); }
  .pulse-origin b { display:block; font-size:14px; color:#fff; }
  .pulse-origin small { display:block; color:#e2c2ff; font-size:12px; margin:2px 0 8px; }
  .pulse-origin .pulse-odds { display:flex; justify-content:space-between; font-size:12px; color:#ffd6ea; }
  @media (max-width:760px) { .pulse-origins { grid-template-columns:1fr 1fr; } }
  @media (max-width:460px) { .pulse-origins { grid-template-columns:1fr; } }
  @media (prefers-reduced-motion:reduce) { body, h1, h2, .play { animation:none !important; } }
`;

/* One CSS-only radio per element: checking it hides every other element row. */
function atlasPuffleFilterCSS(elements) {
  return elements.map((name) =>
    `#pf-${atlasEscape(name.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}:checked ~ table tbody tr[data-puffle-element]:not([data-puffle-element="${atlasEscape(name)}"]) { display:none; }`
  ).join('\n');
}

function atlasEggOriginsHTML() {
  const origins = [
    ['Radiated', 'Reactor Wastes'], ['Candy Skull', 'Candy Kingdom'],
    ['Frogadier', 'Spirit Marsh'], ['Wolf', 'Frozen Kingdom'],
    ['Dragon', 'Volcanic Frontier'], ['Bee', 'Rainbow Meadows'],
    ['Ghost', 'Ghostwood'], ['Crystal', 'Crystal Empire']
  ];
  return `<div class="pulse-origins">${origins.map(([name, place]) =>
    `<a class="pulse-origin" href="puffles.html#elements">
      <b>${atlasEscape(name)} egg</b>
      <small>Found in ${atlasEscape(place)}</small>
      <div class="pulse-odds"><span>Native puffle family</span><span>See breeds →</span></div>
    </a>`).join('\n')}</div>`;
}

function atlasStaticHead(title, description, path, jsonLd, style = WIKI_PAGE_STYLE) {
  const url = ATLAS_ORIGIN + path;
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${atlasEscape(title)}</title>
<meta name="description" content="${atlasEscape(description)}">
<link rel="canonical" href="${atlasEscape(url)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Sprite Hollow">
<meta property="og:url" content="${atlasEscape(url)}">
<meta property="og:title" content="${atlasEscape(title)}">
<meta property="og:description" content="${atlasEscape(description)}">
<meta property="og:image" content="${atlasEscape(ATLAS_CARD)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A blue Sprite Hollow puffle beside the rarity arc: a seven-rung ladder climbing from common to legendary.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${atlasEscape(title)}">
<meta name="twitter:description" content="${atlasEscape(description)}">
<meta name="twitter:image:alt" content="A blue Sprite Hollow puffle beside the rarity arc: a seven-rung ladder climbing from common to legendary.">
<script type="application/ld+json">${jsonLd}</script>
<style>${style}${PULSE_STYLE}</style>
</head>`;
}

function atlasStaticJsonLd(title, description, path, trail, type = 'WebPage', mainEntity = null) {
  const url = ATLAS_ORIGIN + path;
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': type,
        name: title,
        description,
        url,
        isPartOf: { '@type': 'WebSite', name: 'Sprite Hollow', url: ATLAS_ORIGIN + '/' },
        about: { '@type': 'VideoGame', name: 'Sprite Hollow' },
        ...(mainEntity ? { mainEntity } : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: trail.map(([name, trailPath], index) => ({
          '@type': 'ListItem', position: index + 1, name, item: ATLAS_ORIGIN + trailPath,
        })),
      },
    ],
  });
}

function atlasSiteNav(activePath) {
  const items = [
    ['index.html', 'Play'],
    ['atlas.html', 'Rarity Atlas'],
    ['cosmos.html', 'Cosmos'],
    ['wiki.html', 'Wiki'],
    ['native-breeds.html', 'Native breeds'],
    ['guides.html', 'Guides'],
    ['eggs.html', 'Egg odds'],
    ['puffles.html', 'Puffle families'],
  ];
  return `<nav class="site-nav" aria-label="Sprite Hollow pages">${items.map(([href, label]) => (
    `<a href="${href}"${href === activePath ? ' aria-current="page"' : ''}>${label}</a>`
  )).join('')}</nav>`;
}

function atlasNativeKind(row) {
  const key = String((row && row.key) || '');
  if (key.startsWith('sm_')) return 'Muffle';
  if (key.startsWith('rf_')) return 'Ruffle';
  if (key.startsWith('mp_')) return "Morty's Pocket";
  if (key.startsWith('pn_')) return 'Pufflenom';
  return 'Sprite Puffle';
}

function atlasNativeIndexLetter(name) {
  const first = String(name || '').trim().charAt(0).toUpperCase();
  return /^[A-Z]$/.test(first) ? first : '#';
}

function atlasWikiPageHTML() {
  const rows = atlasBreedRows();
  const order = typeof RARITY_TIER_ORDER !== 'undefined' && Array.isArray(RARITY_TIER_ORDER) ? RARITY_TIER_ORDER : [];
  const bands = typeof HATCH_EGG_BANDS !== 'undefined' && Array.isArray(HATCH_EGG_BANDS) ? HATCH_EGG_BANDS : [];
  const coverage = atlasCollectionIndex();
  const complete = atlasCompleteIndexCounts();
  const kinds = rows.reduce((counts, row) => {
    const kind = atlasNativeKind(row);
    counts[kind] = (counts[kind] || 0) + 1;
    return counts;
  }, {});
  const collectionRows = coverage.map((group) => {
    const tier = group.tier;
    return `<tr data-collection-row="${atlasEscape(tier.key)}">
      <td><a href="atlas.html#collection-${atlasEscape(tier.key)}">${atlasEscape(tier.icon || '◆')} ${atlasEscape(tier.name || tier.key)}</a></td>
      <td>${group.ranks.length}</td>
      <td>${group.breeds.length}</td>
      <td>${group.eggs.length}</td>
    </tr>`;
  }).join('\n');
  const title = 'Sprite Hollow — Wiki';
  const jsonLd = atlasStaticJsonLd(title, WIKI_DESCRIPTION, '/wiki', [
    ['Sprite Hollow', '/'], ['Wiki', '/wiki'],
  ]);
  return `<!DOCTYPE html>
<html lang="en">
${atlasStaticHead(title, WIKI_DESCRIPTION, '/wiki', jsonLd)}
<body data-wiki-breeds="${rows.length}" data-wiki-tiers="${order.length}" data-wiki-collection-tiers="${coverage.length}" data-wiki-bands="${bands.length}" data-wiki-native-elements="${new Set(coverage.flatMap((group) => group.elements.map((item) => item.key))).size}" data-wiki-native-couples="${new Set(coverage.flatMap((group) => group.couples.map((item) => item.key))).size}" data-wiki-complete-elements="${complete.elements}" data-wiki-complete-couples="${complete.couples}">
<header>
  <a class="play" href="index.html">← Play Sprite Hollow</a>
  <h1>Sprite Hollow Wiki</h1>
  <p class="lede">A crawlable guide to the Hollow's creatures and rules, read from the same tables the game and the Rarity Atlas use. The breed list stays on one substantial page instead of splitting into a thin page for every name.</p>
  <ul class="counts">
    <li><b>${rows.length}</b> native breeds</li>
    <li><b>${order.length}</b> rarity tiers</li>
    <li><b>${coverage.length}</b> collection tiers</li>
    <li><b>${bands.length}</b> egg bands</li>
    <li><b>${atlasCount(complete.elements)}</b> indexed Sprite Puffle families</li>
    <li><b>${atlasCount(complete.couples)}</b> indexed hybrid Sprite Puffle families</li>
  </ul>
  ${atlasSiteNav('wiki.html')}
</header>
<main>
  <h2 id="start">Start here</h2>
  <div class="hub-grid">
    <a class="hub-card" href="native-breeds.html"><span class="icon">📚</span><b>Native breed index</b><span>All ${rows.length} Puffles, Muffles and Ruffles in one A–Z table, with tier, egg band and native family.</span></a>
    <a class="hub-card" href="atlas.html"><span class="icon">📊</span><b>Rarity Atlas</b><span>All ${order.length} rarity tiers, native collection tiers, egg prices, egg bands, mutations and growth stages.</span></a>
    <a class="hub-card" href="index.html"><span class="icon">🔎</span><b>Complete indexes</b><span>All ${atlasCount(complete.elements)} Sprite Puffle families and ${atlasCount(complete.couples)} hybrid Sprite Puffle families live in the game's Collection and Breeding Codex.</span></a>
    <a class="hub-card" href="guides.html"><span class="icon">📖</span><b>Wiki guides</b><span>Every guide the in-game Wiki carries, with the summary it prints and the table it reads.</span></a>
    <a class="hub-card" href="eggs.html"><span class="icon">🥚</span><b>Egg odds &amp; pity</b><span>Every hatch band's chance, the pity thresholds behind each guarantee, shelf prices and mutation odds.</span></a>
    <a class="hub-card" href="puffles.html"><span class="icon">🐾</span><b>Puffle families</b><span>Every elemental Sprite Puffle group and Animal Puffle line, with breeds, prices and guardians.</span></a>
    <a class="hub-card" href="index.html"><span class="icon">🎮</span><b>Play Sprite Hollow</b><span>Hatch, merge and care for the sprites in your browser or on your home screen.</span></a>
  </div>

  <h2 id="native-breeds">Native breeds</h2>
  <p>The index keeps every native row together: <b>${kinds['Sprite Puffle'] || 0} Puffles</b>, <b>${kinds.Muffle || 0} Muffles</b> and <b>${kinds.Ruffle || 0} Ruffles</b>. The atlas groups the same rows by rarity tier and egg band, so a new breed reaches both surfaces from the same table.</p>
  <p><a class="play" href="native-breeds.html">Open the native breed index →</a></p>

  <h2 id="collection-tiers">Collection tiers</h2>
  <p class="muted">The broad families a keeper browses, with the number of ranks, native breeds and eggs assigned to each. Open a tier to read its full atlas section.</p>
  <p class="muted">The tiers index native rows only: <b>${new Set(coverage.flatMap((group) => group.elements.map((item) => item.key))).size}</b> Sprite Puffle families, <b>${rows.length}</b> native breeds and <b>${new Set(coverage.flatMap((group) => group.couples.map((item) => item.key))).size}</b> hybrid Sprite Puffle families. The complete indexes cover <b>${atlasCount(complete.elements)}</b> Sprite Puffle families and <b>${atlasCount(complete.couples)}</b> hybrid Sprite Puffle families in the game's Collection screen and Breeding Codex.</p>
  <table>
    <caption>Every collection tier in the live index.</caption>
    <thead><tr><th scope="col">Collection tier</th><th scope="col">Ranks</th><th scope="col">Native breeds</th><th scope="col">Eggs</th></tr></thead>
    <tbody>${collectionRows}</tbody>
  </table>

  <h2 id="atlas-sections">Atlas sections</h2>
  <ul class="links">
    <li><a href="atlas.html#tiers">The rarity ladder</a> — every rank, its tier egg price and the band it rolls from.</li>
    <li><a href="atlas.html#bands">Egg bands</a> — the Common through Secret bands and the breeds that hatch in each.</li>
    <li><a href="atlas.html#mutations">Mutations</a> — hatch odds and effects.</li>
    <li><a href="atlas.html#growth">Growth stages</a> — the age stages, levels and unlocks.</li>
  </ul>
  <p class="note">Generated by <code>python tools/build-atlas.py</code> from the live breed, rarity, egg and band tables — do not edit this file by hand. The <code>atlas_page</code> suite rebuilds it and fails when the committed copy is stale.</p>
</main>
<footer>Sprite Hollow · ${rows.length} native breeds · ${order.length} rarity tiers · ${coverage.length} collection tiers · ${bands.length} egg bands</footer>
</body>
</html>
`;
}

function atlasNativeBreedIndexHTML() {
  const rows = atlasBreedRows();
  const order = typeof RARITY_TIER_ORDER !== 'undefined' && Array.isArray(RARITY_TIER_ORDER) ? RARITY_TIER_ORDER : [];
  const bands = typeof HATCH_EGG_BANDS !== 'undefined' && Array.isArray(HATCH_EGG_BANDS) ? HATCH_EGG_BANDS : [];
  const orderKeys = new Set(order);
  const groups = new Map();
  rows.forEach((row) => {
    const letter = atlasNativeIndexLetter(row.name || row.key);
    if (!groups.has(letter)) groups.set(letter, []);
    groups.get(letter).push(row);
  });
  const letters = [...groups.keys()].sort((a, b) => {
    if (a === '#') return 1;
    if (b === '#') return -1;
    return a < b ? -1 : a > b ? 1 : 0;
  });
  const kinds = rows.reduce((counts, row) => {
    const kind = atlasNativeKind(row);
    counts[kind] = (counts[kind] || 0) + 1;
    return counts;
  }, {});
  const rowHTML = (row) => {
    const key = String(row.key || '');
    const tierKey = typeof spriteBreedTierKey === 'function' ? spriteBreedTierKey(row) : (row.eggRarity || row.rarity || '');
    const spec = typeof RARITY_SPEC === 'object' && RARITY_SPEC ? (RARITY_SPEC[tierKey] || {}) : {};
    const tierName = spec.name || (typeof TYPE_EGG_RARITIES === 'object' && TYPE_EGG_RARITIES && TYPE_EGG_RARITIES[tierKey]
      && TYPE_EGG_RARITIES[tierKey].name) || tierKey || 'Unplaced';
    const onLadder = orderKeys.has(tierKey);
    const collection = onLadder ? atlasCollectionTierForRank(tierKey) : null;
    const band = bands.find((entry) => entry.rarity === tierKey) || null;
    const tierCell = tierKey
      ? `${collection ? `<a class="collection-link" href="atlas.html#collection-${atlasEscape(collection.key)}">${atlasEscape(collection.icon || '◆')} ${atlasEscape(collection.name || collection.key)}</a><br>` : ''}${onLadder
        ? `<a href="atlas.html#tier-${atlasEscape(tierKey)}">${atlasEscape(tierName)}</a>`
        : `<span class="muted">${atlasEscape(tierName)} · not on the ladder</span>`}`
      : '<span class="muted">Unplaced</span>';
    const bandCell = band
      ? `<a href="atlas.html#band-${atlasEscape(band.key)}">${atlasEscape(band.icon)} ${atlasEscape(band.name)}</a>`
      : '<span class="muted">No band</span>';
    const stars = Number(row.stars) > 0 ? `<span class="stars">${'★'.repeat(Math.min(12, Number(row.stars)))}</span>` : '';
    return `<tr id="breed-${atlasEscape(key)}" data-native-breed="${atlasEscape(key)}" data-native-kind="${atlasEscape(atlasNativeKind(row))}">
      <td><span class="icon">${atlasEscape(row.icon || '🧬')}</span> <b>${atlasEscape(row.name || key)}</b>${stars}</td>
      <td>${atlasEscape(atlasNativeKind(row))}</td>
      <td>${tierCell}</td>
      <td>${bandCell}</td>
      <td><code>${atlasEscape(key)}</code></td>
    </tr>`;
  };
  const letterGroups = letters.map((letter) => {
    const anchor = letter === '#' ? 'letter-other' : `letter-${letter}`;
    return `<tbody id="${anchor}" data-letter="${atlasEscape(letter)}">
      <tr class="letter-row"><th colspan="5" scope="rowgroup">${atlasEscape(letter)} <span class="muted">${groups.get(letter).length}</span></th></tr>
      ${groups.get(letter).map(rowHTML).join('\n')}
    </tbody>`;
  }).join('\n');
  const title = 'Sprite Hollow — Native Breed Index';
  const jsonLd = atlasStaticJsonLd(title, BREED_INDEX_DESCRIPTION, '/native-breeds', [
    ['Sprite Hollow', '/'], ['Wiki', '/wiki'], ['Native breed index', '/native-breeds'],
  ], 'CollectionPage');
  return `<!DOCTYPE html>
<html lang="en">
${atlasStaticHead(title, BREED_INDEX_DESCRIPTION, '/native-breeds', jsonLd)}
<body data-native-breeds="${rows.length}" data-native-puffles="${kinds['Sprite Puffle'] || 0}" data-native-muffles="${kinds.Muffle || 0}" data-native-ruffles="${kinds.Ruffle || 0}" data-native-bands="${bands.length}">
<header>
  <a class="play" href="index.html">← Play Sprite Hollow</a>
  <h1>Sprite Hollow — Native Breed Index</h1>
  <p class="lede">Every native Puffle, Muffle and Ruffle in one A–Z page. Names, keys, rarity tiers, egg bands and collection tiers come from the same live rows the Rarity Atlas groups under its tier and band sections.</p>
  <ul class="counts">
    <li><b>${rows.length}</b> native breeds</li>
    <li><b>${kinds['Sprite Puffle'] || 0}</b> Puffles</li>
    <li><b>${kinds.Muffle || 0}</b> Muffles</li>
    <li><b>${kinds.Ruffle || 0}</b> Ruffles</li>
    <li><b>${letters.length}</b> initial groups</li>
  </ul>
  ${atlasSiteNav('native-breeds.html')}
</header>
<main>
  <nav class="az" aria-label="Jump to a breed initial">${letters.map((letter) => {
    const anchor = letter === '#' ? 'letter-other' : `letter-${letter}`;
    return `<a href="#${anchor}">${atlasEscape(letter)}</a>`;
  }).join('')}</nav>
  <table>
    <caption>All ${rows.length} native breeds, ordered A–Z by name. Each row links to its tier and egg band in the atlas.</caption>
    <thead><tr><th scope="col">Breed</th><th scope="col">Native family</th><th scope="col">Rarity tier</th><th scope="col">Egg band</th><th scope="col">ID</th></tr></thead>
    ${letterGroups}
  </table>
  <p class="note">One page for the whole native roster, generated by <code>python tools/build-atlas.py</code> from the same breed table as the atlas. New rows appear here and in the atlas together; the <code>atlas_page</code> suite fails when the committed copy is stale.</p>
</main>
<footer>Sprite Hollow · ${rows.length} native breeds · ${kinds['Sprite Puffle'] || 0} Puffles · ${kinds.Muffle || 0} Muffles · ${kinds.Ruffle || 0} Ruffles</footer>
</body>
</html>
`;
}

/* The cosmos page. The million families, worlds and dishes are a generator, not
   a table, so this page shows a spread across the range plus the ladders that
   used to sit in the Kingdom tab. Favourites are read at fixed ticks (0 and 1)
   rather than the clock: a build has to be byte-identical on every machine. */
const COSMOS_DESCRIPTION = "The Millionfold Cosmos: 1,000,000 bloodlines, 10,000 worlds, 400 dishes and the 40-age Puffle ladder, each minted from a number. Generated from the game's own tables.";

function atlasCosmosPageHTML() {
  if (typeof PUFFLE_COSMOS === 'undefined' || !PUFFLE_COSMOS) return '';
  const C = PUFFLE_COSMOS;
  const counts = C.counts();
  const bloodlines = [1, 2, 3, 1000, 10001, 250000, 500000, 999999, 1000000].map((id) => C.family(id));
  const galaxies = [1, 2, 3, 4, 5, 6, 7, 8, 9, 100].map((id) => C.galaxy(id));
  const worlds = [1, 2, 3, 4, 5, 100, 1000, 5000, 10000].map((id) => C.world(id));
  const dishes = [1, 2, 3, 4, 5, 6, 100, 200, 399, 400].map((id) => C.dish(id));
  const fusions = [[1, 2], [2, 5], [3, 7], [999999, 1000000]].map(([a, b]) => C.power(a, b));
  const favourites = [1, 250000, 1000000].map((id) => ({
    family: C.family(id), today: C.favourite(id, 0), tomorrow: C.favourite(id, 1),
  }));
  const ages = C.ages;
  /* The ladder is a progression, not a flat list, so the 40 ages are drawn in
     labelled sections. The sections follow the table's own order and take their
     names from the cosmos module, so a page cannot invent its own vocabulary. */
  const ageLabels = Object.fromEntries((C.ageGroups || []).map((group) => [group.key, group.label]));
  const ageSections = [];
  ages.forEach((age) => {
    const last = ageSections[ageSections.length - 1];
    if (last && last.group === age.group) last.rows.push(age);
    else ageSections.push({ group: age.group, rows: [age] });
  });
  const ageSectionBand = (rows) => (rows[0].band === rows[rows.length - 1].band
    ? rows[0].band
    : `${rows[0].band} to ${rows[rows.length - 1].band}`);
  const ultra = [C.ultraFirst, C.ultraFirst + 1, C.ultraFirst + 2, 100, 1000, 1000000, C.ultraLast].map((rank) => C.ultraRank(rank));
  const title = 'Sprite Hollow — The Millionfold Cosmos';
  const jsonLd = atlasStaticJsonLd(title, COSMOS_DESCRIPTION, '/cosmos', [
    ['Sprite Hollow', '/'], ['The Millionfold Cosmos', '/cosmos'],
  ], 'CollectionPage');
  return `<!DOCTYPE html>
<html lang="en">
${atlasStaticHead(title, COSMOS_DESCRIPTION, '/cosmos', jsonLd)}
<body data-cosmos-bloodlines="${counts.bloodlines}" data-cosmos-worlds="${counts.worlds}" data-cosmos-galaxies="${counts.galaxies}" data-cosmos-dishes="${counts.dishes}" data-cosmos-ages="${ages.length}" data-cosmos-ultra-last="${C.ultraLast}">
<header>
  <a class="play" href="index.html">← Play Sprite Hollow</a>
  <h1>Sprite Hollow — The Millionfold Cosmos</h1>
  <p class="lede">A million bloodlines, ten thousand worlds, a hundred galaxies and four hundred dishes, all minted from their number: nothing is stored, nothing repeats, and #1000000 is the same family on every device. Below it, the Puffle Ages climb from Spark to the one-of-a-kind First Puff, and the Ultra-Ascended ladder runs on to The Last Puff. Read straight from the game's own tables.</p>
  <ul class="counts">
    <li><b>${atlasCount(counts.families)}</b> families</li>
    <li><b>${atlasCount(counts.bloodlines)}</b> bloodlines</li>
    <li><b>${atlasCount(counts.kingdoms)}</b> kingdoms</li>
    <li><b>${atlasCount(counts.worlds)}</b> worlds</li>
    <li><b>${counts.galaxies}</b> galaxies</li>
    <li><b>${counts.dishes}</b> dishes</li>
    <li><b>${counts.types}</b> element &amp; personality types</li>
    <li><b>${ages.length}</b> ages</li>
    <li><b>${atlasCount(C.ultraLast - C.ultraFirst + 1)}</b> ultra ranks</li>
  </ul>
  ${atlasSiteNav('cosmos.html')}
</header>
<main>
  <h2 id="bloodlines">Bloodlines</h2>
  <p class="muted">Nine of the million. Each is a family name, an element, a personality, a home world, a power and its own lore, all derived from its number — ask for the same id twice and you get the same bloodline.</p>
  <table>
    <caption>The million families, sampled across the range.</caption>
    <thead><tr><th scope="col">#</th><th scope="col">Family</th><th scope="col">Element</th><th scope="col">Personality</th><th scope="col">World</th><th scope="col">Power</th><th scope="col">Likes</th></tr></thead>
    <tbody>${bloodlines.map((row) => `<tr id="bloodline-${row.id}" data-cosmos-family="${row.id}">
      <td>${atlasEscape(row.number)}</td><td><b>${atlasEscape(row.name)}</b><br><span class="muted">${atlasEscape(row.lore)}</span></td>
      <td>${atlasEscape(row.element)}</td><td>${atlasEscape(row.personality)}</td>
      <td>${atlasEscape(row.world)}<br><span class="muted">${atlasEscape(row.galaxy)}</span></td>
      <td>${atlasEscape(row.power)}</td><td>${row.likes.map(atlasEscape).join(', ')}</td>
    </tr>`).join('\n')}</tbody>
  </table>

  <h2 id="worlds">Worlds and galaxies</h2>
  <p class="muted">${atlasCount(counts.worlds)} worlds across ${counts.galaxies} galaxies. Every world feeds its visitors a meal, a drink and a snack of its own, and none of it is stored — the menu is a function of the world's number.</p>
  <table>
    <caption>Worlds across the ten thousand, with the meals they serve.</caption>
    <thead><tr><th scope="col">World</th><th scope="col">Galaxy</th><th scope="col">Element</th><th scope="col">Meal</th><th scope="col">Drink</th><th scope="col">Snack</th></tr></thead>
    <tbody>${worlds.map((world) => `<tr id="cosmos-world-${world.id}" data-cosmos-world="${world.id}">
      <td><b>${atlasEscape(world.name)}</b></td><td>${atlasEscape(world.galaxy)}</td><td>${atlasEscape(world.element)}</td>
      <td>${atlasEscape(world.meal)}</td><td>${atlasEscape(world.drink)}</td><td>${atlasEscape(world.snack)}</td>
    </tr>`).join('\n')}</tbody>
  </table>
  <table>
    <caption>The hundred galaxies, with the element each is known for.</caption>
    <thead><tr><th scope="col">Galaxy</th><th scope="col">Element</th></tr></thead>
    <tbody>${galaxies.map((galaxy) => `<tr id="cosmos-galaxy-${galaxy.id}" data-cosmos-galaxy="${galaxy.id}"><td><b>${atlasEscape(galaxy.name)}</b></td><td>${atlasEscape(galaxy.element)}</td></tr>`).join('\n')}</tbody>
  </table>

  <h2 id="dishes">Food, drink and snacks</h2>
  <p class="muted">${counts.dishes} dishes in three kinds — meal, drink and snack — each tied to the world that invented it.</p>
  <table>
    <caption>A spread across the four hundred dishes.</caption>
    <thead><tr><th scope="col">Dish</th><th scope="col">Kind</th><th scope="col">World</th><th scope="col">Galaxy</th></tr></thead>
    <tbody>${dishes.map((dish) => `<tr data-cosmos-dish="${dish.id}"><td><b>${atlasEscape(dish.name)}</b></td><td>${atlasEscape(dish.kind)}</td><td>${atlasEscape(dish.world)}</td><td>${atlasEscape(dish.galaxy)}</td></tr>`).join('\n')}</tbody>
  </table>

  <h2 id="powers">Fusion powers</h2>
  <p class="muted">A power is a function of two bloodlines, so a pair always answers the same way and no combination is ever stored.</p>
  <table>
    <caption>Four fusions, including the first pair and the last.</caption>
    <thead><tr><th scope="col">Power</th><th scope="col">Pair</th><th scope="col">Kind</th></tr></thead>
    <tbody>${fusions.map((fusion) => `<tr data-cosmos-fusion="${atlasEscape(fusion.name)}"><td><b>${atlasEscape(fusion.name)}</b><br><span class="muted">${atlasEscape(fusion.lore)}</span></td><td>${fusion.of.map(atlasEscape).join(' + ')}</td><td>${atlasEscape(fusion.kind)}</td></tr>`).join('\n')}</tbody>
  </table>
  <table>
    <caption>A favourite rotates with the calendar; these are two consecutive days of the cycle.</caption>
    <thead><tr><th scope="col">Family</th><th scope="col">Today</th><th scope="col">Tomorrow</th></tr></thead>
    <tbody>${favourites.map((row) => `<tr><td><b>${atlasEscape(row.family.name)}</b></td><td>${atlasEscape(row.today.dish)} <span class="muted">(${atlasEscape(row.today.kind)})</span></td><td>${atlasEscape(row.tomorrow.dish)} <span class="muted">(${atlasEscape(row.tomorrow.kind)})</span></td></tr>`).join('\n')}</tbody>
  </table>

  <h2 id="ages">The ${ages.length} Puffle Ages</h2>
  <p class="muted">The growth ladder from Spark at level 0 through the Millionth-Age Sovereigns and the secret evolutions to the one-of-a-kind First Puff. An age is looked up from the level a Puffle has reached; the first one is never returned by that lookup because the world may hold only one.</p>
  <table>
    <caption>Every age in its section, with its level band, ability and what it unlocks.</caption>
    <thead><tr><th scope="col">#</th><th scope="col">Age</th><th scope="col">Band</th><th scope="col">Ability</th><th scope="col">Effects</th></tr></thead>
    ${ageSections.map((section) => `<tbody data-cosmos-age-group="${atlasEscape(section.group)}">
      <tr class="letter-row"><th colspan="5" scope="colgroup">${atlasEscape(ageLabels[section.group] || section.group)}<span class="muted"> · ${section.rows.length} age${section.rows.length === 1 ? '' : 's'} · ${atlasEscape(ageSectionBand(section.rows))}</span></th></tr>
      ${section.rows.map((age) => `<tr id="age-${atlasEscape(age.key)}" data-cosmos-age="${age.index}"${age.unique ? ' class="unique"' : ''}>
      <td>${age.index}</td><td><b>${atlasEscape(age.name)}</b>${age.unique ? ' <span class="muted">(one of a kind)</span>' : ''}</td>
      <td>${atlasEscape(age.band)}</td><td>${atlasEscape(age.ability)}</td>
      <td>${age.effects.map(atlasEscape).join(' · ')}</td>
    </tr>`).join('\n')}
    </tbody>`).join('\n')}
  </table>

  <h2 id="ultra">The Ultra-Ascended ladder</h2>
  <p class="muted">Beyond First Puff the ranks keep climbing, one rank per 100 quadrillion years, to The Last Puff at rank ${atlasCount(C.ultraLast)}. Every rank is worth +1% luck, friendship, harvest, speed and an ability point, and every millionth rank unlocks a creation tier: ${C.creationTiers.map(atlasEscape).join(', ')}.</p>
  <table>
    <caption>Ranks from the first ultra rank to the last.</caption>
    <thead><tr><th scope="col">Rank</th><th scope="col">Name</th><th scope="col">Band</th><th scope="col">Luck</th><th scope="col">Harvest</th><th scope="col">Unlock</th></tr></thead>
    <tbody>${ultra.map((row) => `<tr data-cosmos-rank="${row.rank}"><td>${atlasCount(row.rank)}</td><td><b>${atlasEscape(row.name)}</b></td><td>${atlasEscape(row.band)}</td><td>+${row.bonuses.luck}%</td><td>+${row.bonuses.harvest}%</td><td>${atlasEscape(atlasUltraUnlock(row.unlocks))}</td></tr>`).join('\n')}</tbody>
  </table>
  <p class="note">Generated by <code>python tools/build-atlas.py</code> from the same cosmos module the game's Kingdom hub links to — do not edit this file by hand. The <code>atlas_page</code> suite rebuilds it and fails when the committed copy is stale.</p>
</main>
<footer>Sprite Hollow · ${atlasCount(counts.families)} bloodlines · ${atlasCount(counts.worlds)} worlds · ${counts.galaxies} galaxies · ${counts.dishes} dishes · ${ages.length} ages · ${atlasCount(C.ultraLast - C.ultraFirst + 1)} ultra ranks</footer>
</body>
</html>
`;
}

function atlasPageHTML() {
  const order = typeof RARITY_TIER_ORDER !== 'undefined' && Array.isArray(RARITY_TIER_ORDER) ? RARITY_TIER_ORDER : [];
  const rows = atlasBreedRows();
  const bands = typeof HATCH_EGG_BANDS !== 'undefined' && Array.isArray(HATCH_EGG_BANDS) ? HATCH_EGG_BANDS : [];
  const mutations = typeof HATCH_MUTATIONS !== 'undefined' && Array.isArray(HATCH_MUTATIONS) ? HATCH_MUTATIONS : [];
  const stages = typeof HATCH_GROWTH_STAGES !== 'undefined' && Array.isArray(HATCH_GROWTH_STAGES) ? HATCH_GROWTH_STAGES : [];
  const coverage = atlasCollectionIndex();
  const complete = atlasCompleteIndexCounts();
  const coverageTotal = (kind) => coverage.reduce((sum, group) => sum + group[kind].length, 0);
  const uniqueCoverage = (kind) => new Set(coverage.flatMap((group) => group[kind].map((item) => item.key))).size;
  const eggTotal = uniqueCoverage('eggs');
  const priced = order.filter(atlasTierEgg);
  /* A breed whose rarity key is not a rung cannot sit under any tier. It is
     listed here instead of vanishing: two breeds ship on `ultra_secret`, which
     the ladder does not carry, and a silently missing breed is worse than a
     visible gap. */
  const orderKeys = new Set(order);
  const unplaced = rows.filter((row) => !orderKeys.has(row.eggRarity || row.rarity));
  const nav = [
    '<a href="#collection-tiers">🗂️ Native collection tiers</a>',
    '<a href="wiki.html">📚 Wiki home</a>',
    '<a href="native-breeds.html">🧬 Native breed index</a>',
    '<a href="index.html">🔎 Complete indexes in game</a>',
    ...bands.map((band) => `<a href="#band-${atlasEscape(band.key)}">${atlasEscape(band.icon)} ${atlasEscape(band.name)}</a>`),
    '<a href="#mutations">🧬 Mutations</a>',
    '<a href="#growth">🌳 Growth stages</a>',
  ].join('');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Sprite Hollow — Rarity Atlas</title>
<meta name="description" content="${atlasEscape(ATLAS_DESCRIPTION)}">
<link rel="canonical" href="${atlasEscape(ATLAS_ORIGIN)}/atlas">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Sprite Hollow">
<meta property="og:url" content="${atlasEscape(ATLAS_ORIGIN)}/atlas">
<meta property="og:title" content="Sprite Hollow — Rarity Atlas">
<meta property="og:description" content="${atlasEscape(ATLAS_DESCRIPTION)}">
<meta property="og:image" content="${atlasEscape(ATLAS_CARD)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A blue Sprite Hollow puffle beside the rarity arc: a seven-rung ladder climbing from common to legendary.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Sprite Hollow — Rarity Atlas">
<meta name="twitter:description" content="${atlasEscape(ATLAS_DESCRIPTION)}">
<meta name="twitter:image:alt" content="A blue Sprite Hollow puffle beside the rarity arc: a seven-rung ladder climbing from common to legendary.">
<script type="application/ld+json">${atlasJsonLd()}</script>
<style>
  :root { color-scheme: dark; --bg:#140f22; --card:#1d1730; --line:#332a4d; --ink:#ece7fb; --muted:#a99fc4; --accent:#b98cff; --gold:#ffd166; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--ink); font:15px/1.55 system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
  a { color:var(--accent); text-decoration:none; }
  a:hover { text-decoration:underline; }
  header, main, footer { max-width:1180px; margin:0 auto; padding:0 20px; }
  header { padding-top:44px; }
  h1 { margin:0 0 6px; font-size:clamp(26px, 4vw, 38px); letter-spacing:-.02em; }
  .lede { color:var(--muted); max-width:70ch; margin:0 0 18px; }
  .play { display:inline-block; margin:0 0 14px; padding:8px 16px; border-radius:999px; background:var(--accent); color:#1a1030; font-weight:700; }
  .play:hover { text-decoration:none; filter:brightness(1.08); }
  .counts { display:flex; flex-wrap:wrap; gap:8px; margin:0 0 20px; padding:0; list-style:none; }
  .counts li { background:var(--card); border:1px solid var(--line); border-radius:999px; padding:5px 12px; font-size:13px; }
  nav { display:flex; flex-wrap:wrap; gap:6px; padding:12px 0 18px; border-top:1px solid var(--line); border-bottom:1px solid var(--line); }
  nav a { background:var(--card); border:1px solid var(--line); border-radius:999px; padding:4px 11px; font-size:13px; }
  h2 { margin:34px 0 8px; font-size:20px; }
  .muted { color:var(--muted); }
  .icon { font-size:17px; }
  .stars { color:var(--gold); font-size:11px; letter-spacing:1px; margin-left:6px; }
  code { background:#0f0b1a; border:1px solid var(--line); border-radius:5px; padding:1px 5px; font-size:11.5px; color:#c9bdf0; }
  table { width:100%; border-collapse:collapse; margin-top:10px; background:var(--card); border:1px solid var(--line); border-radius:14px; overflow:hidden; }
  caption { text-align:left; color:var(--muted); padding:0 0 8px; font-size:13px; }
  th, td { text-align:left; padding:9px 12px; border-bottom:1px solid var(--line); vertical-align:top; font-size:13.5px; }
  thead th { position:sticky; top:0; background:#241c3b; font-size:11.5px; letter-spacing:.09em; text-transform:uppercase; color:#c9bdf0; z-index:1; }
  tbody tr:last-child td { border-bottom:0; }
  tbody tr:hover { background:#241c3b; }
  td.n { color:var(--muted); width:54px; font-variant-numeric:tabular-nums; }
  td.price { white-space:nowrap; font-variant-numeric:tabular-nums; }
  td.breeds { display:block; }
  details.shell-roster summary { cursor:pointer; }
  details.shell-roster ul { margin:4px 0 0; padding-left:16px; text-align:left; }
  td.breeds > span { display:inline-block; margin:0 10px 2px 0; }
  section { margin-top:26px; }
  section p { margin:4px 0; font-size:13.5px; }
  .note { background:var(--card); border:1px solid var(--line); border-radius:14px; padding:14px 16px; margin-top:22px; font-size:13.5px; color:var(--muted); }
  .collection-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; margin-top:12px; }
  .collection-tier { background:var(--card); border:1px solid var(--line); border-top:3px solid var(--collection); border-radius:14px; padding:12px 14px; min-width:0; }
  .collection-tier h3 { margin:0 0 4px; font-size:16px; }
  .collection-tier > p { margin:0 0 8px; font-size:12.5px; line-height:1.45; }
  .coverage-group { border-top:1px solid var(--line); padding:6px 0 0; margin-top:6px; }
  .coverage-group summary { cursor:pointer; font-size:12.5px; font-weight:700; padding:3px 0; }
  .coverage-group summary .muted { font-weight:400; }
  .coverage-list { display:flex; flex-wrap:wrap; gap:4px 5px; padding:4px 0 3px; }
  .coverage-list a, .coverage-list span { display:inline-block; background:#0f0b1a; border:1px solid var(--line); border-radius:999px; padding:2px 7px; font-size:11.5px; line-height:1.4; }
  .coverage-list a { color:var(--accent); }
  .collection-link { display:inline-block; margin-top:4px; font-size:11.5px; font-weight:600; }
  footer { padding-top:22px; padding-bottom:56px; color:var(--muted); font-size:12.5px; }
  @media (max-width:720px) {
    .collection-grid { grid-template-columns:1fr; }
    table, thead, tbody, tr, td, th { display:block; }
    thead { display:none; }
    tbody tr { border-bottom:1px solid var(--line); padding:10px 0; }
    td { border:0; padding:3px 14px; }
    td.n::before { content:"#"; }
  }
${PULSE_STYLE}
</style>
</head>
<body data-atlas-tiers="${order.length}" data-atlas-breeds="${rows.length}" data-atlas-mutations="${mutations.length}" data-atlas-stages="${stages.length}" data-atlas-eggs="${eggTotal}" data-atlas-collection-tiers="${coverage.length}" data-atlas-families="${uniqueCoverage('families')}" data-atlas-elemental-families="${uniqueCoverage('elementalFamilies')}" data-atlas-native-elements="${uniqueCoverage('elements')}" data-atlas-native-couples="${uniqueCoverage('couples')}" data-atlas-elements="${uniqueCoverage('elements')}" data-atlas-couples="${uniqueCoverage('couples')}" data-atlas-evolutions="${uniqueCoverage('evolutions')}" data-atlas-complete-elements="${complete.elements}" data-atlas-complete-couples="${complete.couples}">
<header>
  <a class="play" href="index.html">← Play Sprite Hollow</a>
  <h1>Sprite Hollow — Rarity Atlas</h1>
  <p class="lede">Every rung of the rarity ladder with the native breeds that hatch there, the tier egg's price and the egg band it rolls from, plus every mutation and growth stage. The collection tiers index native rows; the complete element and couple lists live in the game. Read straight from the game's tables, so nothing here can drift from what the Nest sells.</p>
  <ul class="counts">
    <li><b>${order.length}</b> rarity tiers</li>
    <li><b>${coverage.length}</b> native collection tiers</li>
    <li><b>${rows.length}</b> native breeds</li>
    <li><b>${priced.length}</b> priced tier eggs</li>
    <li><b>${eggTotal}</b> egg entries</li>
    <li><b>${bands.length}</b> egg bands</li>
    <li><b>${uniqueCoverage('families')}</b> families</li>
    <li><b>${uniqueCoverage('elementalFamilies')}</b> elemental families</li>
    <li><b>${uniqueCoverage('elements')}</b> Sprite Puffle families</li>
    <li><b>${uniqueCoverage('couples')}</b> hybrid Sprite Puffle families</li>
    <li><b>${atlasCount(complete.elements)}</b> indexed Sprite Puffle families</li>
    <li><b>${atlasCount(complete.couples)}</b> indexed hybrid Sprite Puffle families</li>
    <li><b>${uniqueCoverage('evolutions')}</b> evolution lines</li>
    <li><b>${mutations.length}</b> mutations</li>
    <li><b>${stages.length}</b> growth tiers</li>
  </ul>
  <nav>${nav}</nav>
</header>
<main>
  <h2 id="collection-tiers">Native collection tiers</h2>
  <p class="muted">The twelve collection tiers group every rank above. Each tier names the ranks assigned to it, the canonical tier egg and egg bands that roll there, its elemental families, its Sprite Puffle families, the hybrid Sprite Puffle families that cross it, its evolution lines, and every native Puffle, Sprite Puffle, Muffle and Ruffle breed that hatches on it. Every named shell in the Nest's shop is a cosmetic label on that egg, not a separate egg, so no shell labels are counted here; the egg page lists each shell roster.</p>
  <p class="muted">The tiers index native rows only: <b>${uniqueCoverage('elements')}</b> Sprite Puffle families, <b>${rows.length}</b> native breeds and <b>${uniqueCoverage('couples')}</b> hybrid Sprite Puffle families. The complete indexes cover <b>${atlasCount(complete.elements)}</b> Sprite Puffle families and <b>${atlasCount(complete.couples)}</b> hybrid Sprite Puffle families in the game's Collection screen and Breeding Codex; <a href="index.html">open Sprite Hollow</a> to browse them.</p>
  <div class="collection-grid">${coverage.map(atlasCoverageGroupHTML).join('\n')}</div>

  <h2 id="tiers">The rarity ladder</h2>
  <table>
    <caption>Ordered from the bottom of the ladder to the top. A dash means no breed or no tier egg sits on that rung yet.</caption>
    <thead><tr><th scope="col">#</th><th scope="col">Tier</th><th scope="col">Breeds</th><th scope="col">Egg price</th><th scope="col">Egg band</th></tr></thead>
    <tbody>${order.map((key, index) => atlasTierRowHTML(key, index)).join('\n')}</tbody>
  </table>

  ${unplaced.length ? `<h2 id="unplaced">Not on the ladder</h2>
  <p class="muted">These breeds name a rarity key the ladder does not carry, so no tier egg can hatch them yet. They are listed rather than dropped.</p>
  <table data-unplaced="${unplaced.length}">
    <thead><tr><th scope="col">Breed</th><th scope="col">Rarity key</th><th scope="col">Stars</th></tr></thead>
    <tbody>${unplaced.map((row) => `<tr data-unplaced-breed="${atlasEscape(row.key)}"><td>${atlasEscape(row.icon)} ${atlasEscape(row.name)}</td><td><code>${atlasEscape(row.eggRarity || row.rarity)}</code></td><td>${'★'.repeat(Math.min(12, Math.max(0, Number(row.stars) || 0)))}</td></tr>`).join('\n')}</tbody>
  </table>` : ''}

  <h2 id="bands">Egg bands</h2>
  ${bands.map((band) => atlasBandSectionHTML(band)).join('\n')}

  ${atlasUniverseSectionHTML()}

  <h2 id="mutations">Mutations</h2>
  <table>
    <caption>Rolled when a sprite hatches. Odds are per hatch, as the game prints them.</caption>
    <thead><tr><th scope="col"></th><th scope="col">Mutation</th><th scope="col">Ladder tier</th><th scope="col">Odds</th><th scope="col">Effect</th></tr></thead>
    <tbody>${mutations.map((mutation) => atlasMutationRowHTML(mutation)).join('\n')}</tbody>
  </table>

  <h2 id="growth">Growth stages</h2>
  <table>
    <caption>Each growth tier names the age stages it covers; the levels are those stages' own levels.</caption>
    <thead><tr><th scope="col">#</th><th scope="col">Growth tier</th><th scope="col">Levels</th><th scope="col">Age stages</th><th scope="col">Unlocks</th><th scope="col">Notes</th></tr></thead>
    <tbody>${stages.map((stage) => atlasGrowthRowHTML(stage)).join('\n')}</tbody>
  </table>
  <p class="muted">${stageLadderSummary()}, in ${STAGE_LADDER_EPOCHS.length} epochs: ${STAGE_LADDER_EPOCHS.join(', ')}.</p>

  <p class="note">Generated by <code>python tools/build-atlas.py</code> from the live tables — do not edit this file by hand. The <code>atlas_page</code> suite rebuilds the page in the gate and fails when the committed copy is stale.</p>
</main>
<footer>Sprite Hollow · ${order.length} rank tiers · ${coverage.length} native collection tiers · ${rows.length} native breeds · ${uniqueCoverage('elementalFamilies')} elemental families · ${uniqueCoverage('elements')} Sprite Puffle families · ${uniqueCoverage('couples')} hybrid Sprite Puffle families · ${complete.elements} indexed Sprite Puffle families · ${complete.couples} indexed hybrid Sprite Puffle families · ${mutations.length} mutations · ${stages.length} growth tiers</footer>
</body>
</html>
`;
}

/* ------------------------------------------------------------------ *
 * Guides, egg odds and puffle families: three pages the atlas build
 * writes from the same live tables. Each one exists for a search a
 * player actually makes, and each carries real body text rather than a
 * shell that needs the game to render.
 * ------------------------------------------------------------------ */

const GUIDES_DESCRIPTION = "Every Sprite Hollow wiki guide in one crawlable index: puffle rosters, breeding pairs, events, collections and game rules, each summarised from the game's own tables.";
const EGGS_DESCRIPTION = "Sprite Hollow egg odds: every hatch band's chance and contents, the pity thresholds that guarantee a rarer band, tier egg prices and the mutation odds.";
const PUFFLES_DESCRIPTION = "Sprite Hollow puffle families: every elemental Sprite Puffle group and Animal Puffle line, with breed counts, egg prices, habitats and the guardian each line grows into.";
const GUIDE_DETAIL_BODY_LIMIT = 2200;
const GUIDE_PAGE_STYLE = `${WIKI_PAGE_STYLE}
.guide-article { max-width: 820px; }
.guide-article h3 { margin: 26px 0 8px; font-size: 18px; }
.guide-article p { margin: 10px 0; }
.guide-article ul, .guide-article ol { margin: 10px 0 10px 22px; }
.guide-article li { margin: 5px 0; }
.guide-article table { margin: 14px 0; }
.guide-article .wiki-lede { font-size: 17px; color: var(--ink); }
.guide-article .muted, .guide-article .tiny { color: var(--muted); }
.guide-article .world-evo-form-grid, .guide-article .mp-grid, .guide-article .ap-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; }
.guide-article .world-evo-form-card, .guide-article .mp-card, .guide-article .ap-card { border: 1px solid var(--line); border-radius: 12px; padding: 12px; background: var(--card); }
.guide-article img { max-width: 100%; height: auto; }
.guide-back { display: inline-block; margin: 8px 0 0; }
`;

/* A guide page is the same body the in-game Wiki opens, but wrapped as a
   standalone document. Only guides whose body is already compact get a page in
   this first slice: the giant roster guides stay on the index until the hosting
   budget can carry them. Buttons are removed because a static page cannot run
   the sheet actions behind them. */
function atlasGuideStaticBody(markup) {
  return String(markup || '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<button\b[\s\S]*?<\/button>/gi, '')
    .replace(/\son[a-z]+="[^"]*"/gi, '');
}

function atlasGuideDescription(guide) {
  const base = String((guide && guide.summary) || '').replace(/\s+/g, ' ').trim();
  const title = String((guide && guide.title) || (guide && guide.id) || 'Sprite Hollow');
  let text = base
    ? `${base} Read the full ${title} guide from the Sprite Hollow wiki.`
    : `Read the ${title} guide from the Sprite Hollow wiki, with the facts and tables the game uses.`;
  if (text.length > 170) text = text.slice(0, 167).replace(/\s+\S*$/, '') + '...';
  if (text.length < 50) text = `${text} Sprite Hollow wiki guide.`;
  return text;
}

function atlasGuidePageHTML(guide, body) {
  const title = `${guide.title || guide.id} — Sprite Hollow Wiki`;
  const description = atlasGuideDescription(guide);
  const path = `/guide-${guide.id}`;
  const jsonLd = atlasStaticJsonLd(title, description, path, [
    ['Sprite Hollow', '/'], ['Wiki', '/wiki'], ['Guides', '/guides'], [guide.title || guide.id, path],
  ], 'Article');
  return `<!DOCTYPE html>
<html lang="en">
${atlasStaticHead(title, description, path, jsonLd, GUIDE_PAGE_STYLE)}
<body data-guide-page="${atlasEscape(guide.id)}">
<header>
  <a class="play" href="index.html">← Play Sprite Hollow</a>
  <h1>${atlasEscape(guide.icon || '📖')} ${atlasEscape(guide.title || guide.id)}</h1>
  <p class="lede">${atlasEscape(guide.summary || '')}</p>
  ${atlasSiteNav('guides.html')}
</header>
<main>
  <a class="guide-back" href="guides.html">← All wiki guides</a>
  <article class="guide-article">${atlasGuideStaticBody(body)}</article>
  <p class="note">Generated by <code>python tools/build-atlas.py</code> from the in-game guide table. The guide opens in full inside Sprite Hollow; this page carries the same written guide for search and reading.</p>
</main>
<footer>Sprite Hollow · ${atlasEscape(guide.title || guide.id)}</footer>
</body>
</html>
`;
}

function atlasGuidePagesHTML() {
  const guides = typeof WIKI_GUIDES !== 'undefined' && Array.isArray(WIKI_GUIDES) ? WIKI_GUIDES : [];
  const pages = {};
  guides.forEach((guide) => {
    if (!guide || !guide.id || typeof guide.body !== 'function') return;
    let body = '';
    try { body = guide.body(); } catch (err) { return; }
    if (!body || body.length > GUIDE_DETAIL_BODY_LIMIT) return;
    pages[`guide-${guide.id}.html`] = atlasGuidePageHTML(guide, body);
  });
  return pages;
}

/* The guide table lives in the Wiki screen module, which the boot does not
   load until that screen opens. The builder and the suite both call this before
   reading WIKI_GUIDES, so the guide index is never generated from an empty
   table that a zero-to-zero comparison would call a pass. */
function atlasEnsureWikiGuides() {
  if (typeof WIKI_GUIDES !== 'undefined' && Array.isArray(WIKI_GUIDES) && WIKI_GUIDES.length) {
    return Promise.resolve(WIKI_GUIDES);
  }
  return new Promise((resolve) => {
    const tag = document.createElement('script');
    tag.src = '/src/screens/wiki.js?guides=1';
    tag.onload = () => resolve(typeof WIKI_GUIDES !== 'undefined' && Array.isArray(WIKI_GUIDES) ? WIKI_GUIDES : []);
    tag.onerror = () => resolve([]);
    document.body.appendChild(tag);
  });
}

function atlasGuideCardsHTML() {
  const guides = typeof WIKI_GUIDES !== 'undefined' && Array.isArray(WIKI_GUIDES) ? WIKI_GUIDES : [];
  const detailPages = atlasGuidePagesHTML();
  return guides.map((guide) => {
    const inner = `<span class="icon">${atlasEscape(guide.icon || '📖')}</span>
      <b>${atlasEscape(guide.title || guide.id)}</b>
      <span>${atlasEscape(guide.summary || '')}</span>`;
    const href = `guide-${guide.id}.html`;
    return detailPages[href]
      ? `<a class="hub-card" href="${atlasEscape(href)}" data-guide="${atlasEscape(guide.id)}">${inner}</a>`
      : `<article class="hub-card" data-guide="${atlasEscape(guide.id)}">${inner}</article>`;
  }).join('\n');
}

function atlasGuidesPageHTML() {
  const guides = typeof WIKI_GUIDES !== 'undefined' && Array.isArray(WIKI_GUIDES) ? WIKI_GUIDES : [];
  const title = 'Sprite Hollow — Wiki Guides';
  const jsonLd = atlasStaticJsonLd(title, GUIDES_DESCRIPTION, '/guides', [
    ['Sprite Hollow', '/'], ['Wiki', '/wiki'], ['Guides', '/guides'],
  ], 'CollectionPage');
  return `<!DOCTYPE html>
<html lang="en">
${atlasStaticHead(title, GUIDES_DESCRIPTION, '/guides', jsonLd)}
<body data-guides="${guides.length}">
<header>
  <a class="play" href="index.html">← Play Sprite Hollow</a>
  <h1>Sprite Hollow — Wiki Guides</h1>
  <p class="lede">Every guide the in-game Wiki carries, with the summary it prints and the tables it reads. The guides open inside the game; this page is the crawlable index of what they cover, so a search for a roster, a rule or an event lands on a page that names it.</p>
  <ul class="counts">
    <li><b>${guides.length}</b> guides</li>
    <li><b>${new Set(guides.map((guide) => guide.id)).size}</b> distinct ids</li>
    <li><b>${new Set(guides.map((guide) => guide.icon)).size}</b> icons</li>
  </ul>
  ${atlasSiteNav('guides.html')}
</header>
<main>
  <h2 id="guides">All guides</h2>
  <p class="muted">Each card is one screen in the game's Wiki. Summaries are read from the same table the screen renders, so a guide that grows a new section says so here on the next build. Cards with a full page open that page; the largest roster guides stay in the in-game Wiki until their pages fit the hosting budget.</p>
  <div class="hub-grid">${atlasGuideCardsHTML()}</div>
  <p class="note">Generated by <code>python tools/build-atlas.py</code> from the in-game guide table — do not edit this file by hand. The <code>atlas_page</code> suite rebuilds it and fails when the committed copy is stale.</p>
</main>
<footer>Sprite Hollow · ${guides.length} wiki guides</footer>
</body>
</html>
`;
}

function atlasEggBandRowHTML(band) {
  const contents = band.contents.map((entry) => `${atlasEscape(entry.name)} ${atlasEscape(entry.weight)}%`).join(' · ');
  return `<tr id="egg-band-${atlasEscape(band.key)}" data-egg-band="${atlasEscape(band.key)}">
      <td><span class="icon">${atlasEscape(band.icon)}</span> <b>${atlasEscape(band.name)}</b>${band.hidden ? ' <span class="muted">· hidden</span>' : ''}<br><a class="collection-link" href="atlas.html#band-${atlasEscape(band.key)}" data-atlas-band-link="${atlasEscape(band.key)}">See this band on the rarity atlas</a></td>
      <td>${atlasEscape(band.rarity)}</td>
      <td class="n" data-egg-chance="${atlasEscape(band.chance)}">${atlasEscape(band.chance)}%</td>
      <td class="breeds">${contents}</td>
      <td>${band.bonuses.map((bonus) => atlasEscape(bonus)).join(' · ')}</td>
    </tr>`;
}

function atlasEggPityRowHTML(rule, bands) {
  const band = bands.find((entry) => entry.rarity === rule.key) || null;
  return `<tr id="egg-pity-${atlasEscape(rule.key)}" data-egg-pity="${atlasEscape(rule.key)}">
      <td><b>${atlasEscape(rule.name)}</b></td>
      <td class="n" data-pity-eggs="${atlasEscape(rule.eggs)}">${atlasEscape(rule.eggs)}</td>
      <td>${band ? `${atlasEscape(band.icon)} ${atlasEscape(band.name)}` : '<span class="muted">no band egg</span>'}</td>
      <td>The ${atlasEscape(rule.eggs)}th tier-shelf band egg of this band is guaranteed, and the saved counter carries between sessions.</td>
    </tr>`;
}

function atlasEggsPageHTML() {
  const bands = typeof HATCH_EGG_BANDS !== 'undefined' && Array.isArray(HATCH_EGG_BANDS) ? HATCH_EGG_BANDS : [];
  const pity = typeof HATCH_PITY_RULES !== 'undefined' && Array.isArray(HATCH_PITY_RULES) ? HATCH_PITY_RULES : [];
  const mutations = typeof HATCH_MUTATIONS !== 'undefined' && Array.isArray(HATCH_MUTATIONS) ? HATCH_MUTATIONS : [];
  const order = typeof RARITY_TIER_ORDER !== 'undefined' && Array.isArray(RARITY_TIER_ORDER) ? RARITY_TIER_ORDER : [];
  const shelf = order.map((key) => ({ key, egg: atlasTierEgg(key) }))
    .filter((row) => row.egg && Number.isFinite(Number(row.egg.price)))
    .map(({ key, egg }) => {
      const shellNames = typeof tierEggShells === 'function' ? tierEggShells(key) : [];
      return {
        key,
        name: (RARITY_SPEC[key] || {}).name || key,
        price: Number(egg.price),
        shells: shellNames.length,
        shellNames,
      };
    });
  const shellTotal = shelf.reduce((sum, row) => sum + row.shells, 0);
  const shelfRows = shelf.map((row) => `<tr id="egg-shelf-${atlasEscape(row.key)}" data-egg-shelf="${atlasEscape(row.key)}">
      <td><b>${atlasEscape(row.name)}</b> <span class="muted">· ${atlasEscape(row.key)}</span></td>
      <td class="n" data-egg-price="${atlasEscape(row.price)}">${atlasCount(row.price)} 🪙</td>
      <td class="n" data-egg-shells="${row.shells}">${row.shells > 1
        ? `<details class="shell-roster"><summary>${row.shells} shells</summary><ul>${row.shellNames.map((name) => `<li data-egg-shell="${atlasEscape(name)}">${atlasEscape(name)}</li>`).join('')}</ul></details>`
        : row.shells ? '1 shell' : '—'}</td>
    </tr>`).join('\n');
  const title = 'Sprite Hollow — Egg Odds and Pity';
  const jsonLd = atlasStaticJsonLd(title, EGGS_DESCRIPTION, '/eggs', [
    ['Sprite Hollow', '/'], ['Wiki', '/wiki'], ['Egg odds', '/eggs'],
  ], 'CollectionPage');
  return `<!DOCTYPE html>
<html lang="en">
${atlasStaticHead(title, EGGS_DESCRIPTION, '/eggs', jsonLd)}
<body data-egg-bands="${bands.length}" data-egg-pity-count="${pity.length}" data-egg-mutations="${mutations.length}" data-egg-shelf-count="${shelf.length}" data-egg-shell-count="${shellTotal}">
<header>
  <a class="play" href="index.html">← Play Sprite Hollow</a>
  <h1>Sprite Hollow — Egg Odds and Pity</h1>
  <p class="lede">What every egg can hatch, how often it does, and the counters that stop a bad streak. The chances and pity thresholds below are read from the same tables the Nest rolls against.</p>
  <ul class="counts">
    <li><b>${bands.length}</b> hatch bands</li>
    <li><b>${pity.length}</b> pity guarantees</li>
    <li><b>${mutations.length}</b> mutations</li>
    <li><b>${shelf.length}</b> priced tier eggs</li>
  </ul>
  ${atlasSiteNav('eggs.html')}
</header>
<main>
  <h2 id="where">Where each egg comes from</h2>
  <p class="muted">Eggs are colour-coded to their native family and found in the world beside it. The Hollowdex shows what the puffles and their eggs look like; the cards below say where a keeper finds each egg. Open a family to see its breeds and egg price range.</p>
  ${atlasEggOriginsHTML()}

  <h2 id="bands">Hatch bands</h2>
  <p class="muted">A band egg rolls one of its listed drops at the printed weight. The chance is that band's share of a wild hatch, not the odds of a named breed.</p>
  <table>
    <caption>Every hatch band, its chance and its contents.</caption>
    <thead><tr><th scope="col">Band</th><th scope="col">Rarity</th><th scope="col">Chance</th><th scope="col">Contents</th><th scope="col">Bonuses</th></tr></thead>
    <tbody>${bands.map((band) => atlasEggBandRowHTML(band)).join('\n')}</tbody>
  </table>

  <h2 id="pity">Pity guarantees</h2>
  <p class="muted">The Nest counts tier-shelf band eggs per band and saves the streak. When the count reaches the threshold, that band egg is guaranteed instead of rolled, so a long unlucky run always ends.</p>
  <p class="muted" data-pity-streak-rule="saved">The saved streak rule: each counter is stored between sessions and counts band eggs opened since that band or better. Hitting a band clears its counter and every lower counter; a higher band clears all lower counters too. A counter clamps at its threshold, never goes negative, and resets only when its guarantee pays.</p>
  <table>
    <caption>Pity is counted per band, from the saved streak, and resets when it pays.</caption>
    <thead><tr><th scope="col">Band</th><th scope="col">Guaranteed at</th><th scope="col">Egg it pays</th><th scope="col">Rule</th></tr></thead>
    <tbody>${pity.map((rule) => atlasEggPityRowHTML(rule, bands)).join('\n')}</tbody>
  </table>

  <h2 id="mutations">Mutations</h2>
  <table>
    <caption>Rolled when a sprite hatches. Odds are per hatch, as the game prints them.</caption>
    <thead><tr><th scope="col"></th><th scope="col">Mutation</th><th scope="col">Ladder tier</th><th scope="col">Odds</th><th scope="col">Effect</th></tr></thead>
    <tbody>${mutations.map((mutation) => atlasMutationRowHTML(mutation)).join('\n')}</tbody>
  </table>

  <h2 id="shelf">Tier egg shelf</h2>
  <p class="muted">The Nest sells one egg per priced rank. A tier egg hatches a random breed from its own rung, so the price buys a rank, not a named creature. Each rank also sells a roster of named shells (${shellTotal} across the shelf); a shell is the cosmetic label on the egg you keep, not a separate roll or price. Open a row's shell count to read its roster.</p>
  <table>
    <caption>Every priced tier egg, cheapest first is not assumed: prices follow the rarity ladder. The shell column holds the named roster, not separate hatch pools.</caption>
    <thead><tr><th scope="col">Tier egg</th><th scope="col">Price</th><th scope="col">Shells</th></tr></thead>
    <tbody>${shelfRows}</tbody>
  </table>
  <p class="note">Generated by <code>python tools/build-atlas.py</code> from the live hatch, mutation and tier tables. The <code>atlas_page</code> suite fails when the committed copy is stale.</p>
</main>
<footer>Sprite Hollow · ${bands.length} hatch bands · ${pity.length} pity guarantees · ${mutations.length} mutations · ${shelf.length} priced tier eggs</footer>
</body>
</html>
`;
}

function atlasPuffleElementRowsHTML() {
  const rows = atlasBreedRows().filter((row) => atlasNativeKind(row) === 'Sprite Puffle');
  const groups = new Map();
  rows.forEach((row) => {
    const key = String(row.puffleElement || 'Unplaced');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  });
  return [...groups.entries()]
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
    .map(([key, list]) => {
      const prices = list.map((row) => Number(row.price)).filter((price) => Number.isFinite(price));
      const range = prices.length ? `${atlasCount(Math.min(...prices))}–${atlasCount(Math.max(...prices))} 🪙` : '—';
      const habitats = [...new Set(list.map((row) => row.habitatLabel).filter(Boolean))];
      return `<tr id="element-${atlasEscape(key.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}" data-puffle-element="${atlasEscape(key)}">
      <td><b>${atlasEscape(key)}</b></td>
      <td class="n">${list.length}</td>
      <td class="n">${range}</td>
      <td class="breeds">${habitats.slice(0, 4).map((name) => atlasEscape(name)).join(' · ')}</td>
      <td class="breeds">${list.slice(0, 3).map((row) => `<a href="native-breeds.html#breed-${atlasEscape(row.key)}">${atlasEscape(row.icon || '🐾')} ${atlasEscape(row.name || row.key)}</a>`).join(' · ')}</td>
    </tr>`;
    }).join('\n');
}

function atlasAnimalPuffleRowHTML(family) {
  const stages = Array.isArray(family.stages) ? family.stages : [];
  return `<tr id="animal-${atlasEscape(family.id)}" data-animal-family="${atlasEscape(family.id)}">
      <td><span class="icon">${atlasEscape(family.icon || '🐾')}</span> <b>${atlasEscape(family.name || family.id)}</b></td>
      <td>${atlasEscape(family.tier || '')}</td>
      <td class="breeds"><span class="n">${stages.length}</span> ${stages.length ? stages.map((stage) => atlasEscape(stage)).join(' → ') : '<span class="muted">—</span>'}</td>
      <td>${stages.length ? atlasEscape(stages[stages.length - 1]) : '<span class="muted">—</span>'}</td>
      <td>${atlasEscape(family.effect || '')}</td>
    </tr>`;
}

function atlasMythPuffleRowsHTML(groups) {
  return groups.map((group) => `<tr id="myth-${atlasEscape(group.id)}" data-myth-group="${atlasEscape(group.id)}">
      <td><span class="icon">${atlasEscape(group.icon || '✨')}</span> <b>${atlasEscape(group.name || group.id)}</b></td>
      <td>${atlasEscape(group.tier || '')}</td>
      <td class="n">${Array.isArray(group.creatures) ? group.creatures.length : 0}</td>
      <td class="breeds">${(Array.isArray(group.creatures) ? group.creatures : []).map((creature) => atlasEscape(creature.name)).join(' · ')}</td>
    </tr>`).join('\n');
}

function atlasEvolutionChainRowsHTML(chains) {
  return Object.keys(chains).map((key) => {
    const chain = chains[key] || {};
    const stages = Array.isArray(chain.stages) ? chain.stages : [];
    const rarity = Array.isArray(chain.rarity) ? chain.rarity : [];
    return `<tr id="line-${atlasEscape(key)}" data-evolution-chain="${atlasEscape(key)}">
      <td><b>${atlasEscape(key)}</b></td>
      <td>${atlasEscape(chain.family || '')}</td>
      <td class="n">${stages.length}</td>
      <td class="breeds">${stages.map((stage) => atlasEscape(stage)).join(' → ')}</td>
      <td>${rarity.map((tier) => atlasEscape(tier)).join(' · ')}</td>
    </tr>`;
  }).join('\n');
}

function atlasPufflesPageHTML() {
  const rows = atlasBreedRows().filter((row) => atlasNativeKind(row) === 'Sprite Puffle');
  const elementKeys = new Set(rows.map((row) => String(row.puffleElement || 'Unplaced')));
  const elementCounts = rows.reduce((counts, row) => {
    const key = String(row.puffleElement || 'Unplaced');
    counts[key] = (counts[key] || 0) + 1;
    return counts;
  }, {});
  const topElements = Object.keys(elementCounts).sort((a, b) => elementCounts[b] - elementCounts[a]).slice(0, 8);
  const animals = typeof ANIMAL_PUFFLE_FAMILIES !== 'undefined' && Array.isArray(ANIMAL_PUFFLE_FAMILIES)
    ? ANIMAL_PUFFLE_FAMILIES : [];
  const mythGroups = typeof MYTH_PUFFLE_GROUPS !== 'undefined' && Array.isArray(MYTH_PUFFLE_GROUPS)
    ? MYTH_PUFFLE_GROUPS : [];
  const chains = typeof window !== 'undefined' && window.PUFFLE_EVOLUTION_CHAINS
    && typeof window.PUFFLE_EVOLUTION_CHAINS === 'object' ? window.PUFFLE_EVOLUTION_CHAINS : {};
  const mythCreatures = mythGroups.reduce((sum, group) => sum + (Array.isArray(group.creatures) ? group.creatures.length : 0), 0);
  const stageTotal = animals.reduce((sum, family) => sum + (Array.isArray(family.stages) ? family.stages.length : 0), 0);
  const title = 'Sprite Hollow — Puffle Families';
  /* The families are a real ordered roster, not just rows in a table. An
     ItemList gives each one a stable address at its anchor, so a search or
     shared link can land on the bunny line instead of the top of a long page. */
  const familyList = {
    '@type': 'ItemList',
    name: 'Animal Puffle families',
    numberOfItems: animals.length,
    itemListElement: animals.map((family, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: family.name || family.id,
      url: `${ATLAS_ORIGIN}/puffles#animal-${family.id}`,
    })),
  };
  const jsonLd = atlasStaticJsonLd(title, PUFFLES_DESCRIPTION, '/puffles', [
    ['Sprite Hollow', '/'], ['Wiki', '/wiki'], ['Puffle families', '/puffles'],
  ], 'CollectionPage', familyList);
  return `<!DOCTYPE html>
<html lang="en">
${atlasStaticHead(title, PUFFLES_DESCRIPTION, '/puffles', jsonLd)}
<body data-puffle-breeds="${rows.length}" data-puffle-elements="${elementKeys.size}" data-animal-families="${animals.length}" data-animal-stages="${stageTotal}" data-myth-groups="${mythGroups.length}" data-myth-creatures="${mythCreatures}" data-evolution-chains="${Object.keys(chains).length}">
<header>
  <a class="play" href="index.html">← Play Sprite Hollow</a>
  <h1>Sprite Hollow — Puffle Families</h1>
  <p class="lede">The two puffle lineages side by side: the elemental Sprite Puffles that share the native rarity ladder, and the Animal Puffle families that grow through three named stages into a guardian.</p>
  <ul class="counts">
    <li><b>${rows.length}</b> Sprite Puffle breeds</li>
    <li><b>${elementKeys.size}</b> elemental groups</li>
    <li><b>${animals.length}</b> Animal Puffle families</li>
    <li><b>${stageTotal}</b> named stages</li>
    <li><b>${mythGroups.length}</b> mythical wings · ${mythCreatures} creatures</li>
    <li><b>${Object.keys(chains).length}</b> evolution lines</li>
  </ul>
  ${atlasSiteNav('puffles.html')}
</header>
<main>
  ${topElements.map((name) => `<input class="pulse-radio" type="radio" name="puffle-element" id="pf-${atlasEscape(name.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}">`).join('')}
  <div class="pulse-toolbar" role="group" aria-label="Filter puffle families by element">
    <span class="muted">Filter</span>
    <label for="pf-all">All</label>
    ${topElements.map((name) => `<label for="pf-${atlasEscape(name.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}">${atlasEscape(name)}</label>`).join('')}
  </div>
  <input class="pulse-radio" type="radio" name="puffle-element" id="pf-all" checked>
  <style>${atlasPuffleFilterCSS(topElements)}</style>
  <h2 id="elements">Elemental Sprite Puffles</h2>
  <p class="muted">Every Sprite Puffle names a puffle element. The groups below are read from the native breed table, so a new breed joins its element here and on the atlas at the same build.</p>
  <table>
    <caption>Sprite Puffles grouped by puffle element, with the egg price range and a sample of breeds.</caption>
    <thead><tr><th scope="col">Element</th><th scope="col">Breeds</th><th scope="col">Egg price range</th><th scope="col">Habitats</th><th scope="col">Examples</th></tr></thead>
    <tbody>${atlasPuffleElementRowsHTML()}</tbody>
  </table>

  <h2 id="animal-families">Animal Puffle families</h2>
  <p class="muted">An Animal Puffle family starts as a baby, grows through its Sprite Puffle form and ends as the guardian named in the last stage. The family effect is the bonus the line carries.</p>
  <table>
    <caption>All ${animals.length} Animal Puffle families and the ${stageTotal} stages between them.</caption>
    <thead><tr><th scope="col">Family</th><th scope="col">Tier</th><th scope="col">Stages</th><th scope="col">Guardian</th><th scope="col">Effect</th></tr></thead>
    <tbody>${animals.map((family) => atlasAnimalPuffleRowHTML(family)).join('\n')}</tbody>
  </table>

  <h2 id="mythical">Mythical Sprite Puffles</h2>
  <p class="muted">The mythical roster is the second puffle wing: ${mythCreatures} creatures across ${mythGroups.length} themes, each rewritten as a round Sprite Puffle with a habitat, three powers and a design note.</p>
  <table>
    <caption>Every mythical wing and the creatures it carries.</caption>
    <thead><tr><th scope="col">Wing</th><th scope="col">Tier</th><th scope="col">Creatures</th><th scope="col">Roster</th></tr></thead>
    <tbody>${atlasMythPuffleRowsHTML(mythGroups)}</tbody>
  </table>

  <h2 id="lines">Evolution lines</h2>
  <p class="muted">An elemental line climbs through named stages on the same rarity ladder the rest of the game uses. The family column is the elemental family the line belongs to; each stage links back to the native breed it represents where one exists.</p>
  <table>
    <caption>Every puffle evolution line, its stages and rarity path.</caption>
    <thead><tr><th scope="col">Line</th><th scope="col">Family</th><th scope="col">Stages</th><th scope="col">Stage names</th><th scope="col">Rarity path</th></tr></thead>
    <tbody>${atlasEvolutionChainRowsHTML(chains)}</tbody>
  </table>
  <p class="note">Generated by <code>python tools/build-atlas.py</code> from the same puffle tables the game and the atlas read. The <code>atlas_page</code> suite fails when the committed copy is stale.</p>
</main>
<footer>Sprite Hollow · ${rows.length} Sprite Puffle breeds · ${elementKeys.size} elemental groups · ${animals.length} Animal Puffle families · ${stageTotal} stages · ${mythCreatures} mythical creatures · ${Object.keys(chains).length} evolution lines</footer>
</body>
</html>
`;
}
