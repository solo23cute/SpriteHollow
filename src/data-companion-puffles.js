/* Companion Puffles — the sprite-inspired companion line (Solo's approved
   preview, DESIGN.md in the puffle-sprite-preview set), rolled into
   SpriteHollow with the hollow's own fit:

   - Companions are the BONDED wild-pet family. The world's SpriteHollow
     creatures stay strays; Companions join by Extraction and are recorded
     here and in the Puffle Book's Companion chapter.
   - Extraction: wild Companion Puffles hide in burrows, hollow logs and
     reed beds. Spot the signs, coax with the right treat, never rush —
     rushing makes a puffle bolt, and a bolted puffle is gone for now.
   - The Glitch Nest is a fizzy clearing event: one young + one fully
     raised companion of the same type and finish play the Static Duet
     and BOTH come out Mastered, with the Mastered Sparkle. It never
     takes a puffle away, never costs anything, and a companion can only
     be Mastered once.

   Look rules for the line (Solo's verdicts, DESIGN.md §7/§9): ONE true
   Puffle body, un-reshaped; clean skin, nothing baked in and nothing
   poking out; the face stays exactly the original model's in every
   finish — finishes tint the fur only. The four preview types carry the
   approved 3D models in assets/companions/ (built on that one body and
   verified texel-for-texel in the preview set); every other companion
   wears the shared body with its fur tint, the same pattern the book
   uses for its pom-pom art. The models are stored as .glb.b64 — the
   base64 text of the exact approved GLB bytes, the storage form Solo's
   other repos use — and decode straight back to the .glb.

   Pure data + pure rules + one small store, so the page tests can drive
   everything with a seeded rng. The store keeps its own local record,
   exactly like PuffleBookStore, so the main save never changes shape. */

(function (root) {
  'use strict';

  /* ---- Finishes (families) ---------------------------------------------
     weight: how often the finish walks wild (rarer = lower).
     wariness: how much warier the wild puffle is (rarer = warier). */
  const FINISHES = [
    { id: 'classic', label: 'Classic', rarity: 'Everyday friend', look: 'The type\u2019s natural colours', weight: 100, wariness: 1.0 },
    { id: 'golden', label: 'Golden', rarity: 'Treasure', look: 'Rich gold coat, warm shine', weight: 22, wariness: 1.3 },
    { id: 'gummy', label: 'Gummy', rarity: 'Sweet & silly', look: 'Translucent candy colours, glossy', weight: 45, wariness: 1.1 },
    { id: 'galaxy', label: 'Galaxy', rarity: 'Cosmic', look: 'Deep space purple-blue gradient, clean skin', weight: 14, wariness: 1.6 },
    { id: 'gem', label: 'Gem', rarity: 'Precious', look: 'Clear jewel tones, clean glossy skin', weight: 20, wariness: 1.35 },
    { id: 'holofoil', label: 'Holofoil', rarity: 'Shiny card energy', look: 'Pastel rainbow sheen that shifts as it moves', weight: 12, wariness: 1.7 },
    { id: 'frozen', label: 'Frozen', rarity: 'Seasonal (winter events)', look: 'Clean pale ice-crystal blue, breath of winter', weight: 30, wariness: 1.2 },
    { id: 'infinite', label: 'Infinite', rarity: 'Ultra-rare showpiece', look: 'Cosmic holographic gradient flowing over the body, no stars in the skin', weight: 4, wariness: 2.2 },
  ];

  /* ---- Types -------------------------------------------------------------
     temperament: bold puffles may come to see what you are; skittish ones
     bolt at the first wrong step. treat: the favourite that coaxes best.
     spots: the hiding places this type favours. */
  const TYPES = [
    { id: 'dripple', name: 'Dripple', look: 'Round water-blue puffle, big glossy eyes', helpsWith: 'Sliding & swimming', color: '#4FB3E8', accent: '#FFD166', temperament: 'steady', treat: 'Rainberry drops', spots: ['reeds'] },
    { id: 'emburr', name: 'Emburr', look: 'Warm orange puffle, ember-toned fur', helpsWith: 'Sprinting, campfires', color: '#FF8C42', accent: '#FFD166', temperament: 'bold', treat: 'Toasted ember crisps', spots: ['log'] },
    { id: 'booberry', name: 'Booberry', look: 'Pale floaty ghost puffle, sleepy smile', helpsWith: 'Gentle scares, night paths', color: '#C9B8FF', accent: '#8FE8FF', temperament: 'skittish', treat: 'Moonpetal jam', spots: ['reeds', 'log'] },
    { id: 'vesper', name: 'Vesper', look: 'Hooded twilight puffle, galaxy shimmer under the hood', helpsWith: 'Stealth & shade', color: '#5A4A8A', accent: '#B07CFF', temperament: 'skittish', treat: 'Starlight seeds', spots: ['reeds'] },
    { id: 'nanapuff', name: 'Nanapuff', look: 'Cheerful yellow banana-bunch puffle', helpsWith: 'Snacks & energy', color: '#FFE94D', accent: '#FFF3C4', temperament: 'steady', treat: 'Banana bites', spots: ['burrow'] },
    { id: 'ninjapaw', name: 'Ninjapaw', look: 'Tiny cat-eared puffle in a soft headband', helpsWith: 'Sneaking, rooftops', color: '#3A3F4A', accent: '#E83A5C', temperament: 'skittish', treat: 'Silent rice cakes', spots: ['burrow', 'log'] },
    { id: 'paige', name: 'Paige', look: 'Bookish puffle with big round glasses', helpsWith: 'Hints, maps, lore', color: '#D88FD8', accent: '#FFF3C4', temperament: 'steady', treat: 'Berry ink drops', spots: ['log'] },
    { id: 'patcha', name: 'Patcha', look: 'Medic puffle with a pink cross satchel', helpsWith: 'Healing & revives', color: '#FFF0F3', accent: '#FF6FA8', temperament: 'steady', treat: 'Honey heart drops', spots: ['reeds', 'burrow'] },
    { id: 'boltie', name: 'Boltie', look: 'Mechanic puffle with a tool belt and cap', helpsWith: 'Fixing, building', color: '#9AB8CC', accent: '#FFD93D', temperament: 'steady', treat: 'Cog-shaped crackers', spots: ['log', 'burrow'] },
    { id: 'swirla', name: 'Swirla', look: 'Soft-serve swirl puffle, pastel pink', helpsWith: 'Treats, celebrations', color: '#FFB7D5', accent: '#FFF0B8', temperament: 'steady', treat: 'Sprinkle swirls', spots: ['reeds'] },
    { id: 'valor', name: 'Valor', look: 'Little knight puffle with a plush helm', helpsWith: 'Courage, guarding', color: '#E84A3A', accent: '#FFD166', temperament: 'bold', treat: 'Shield biscuits', spots: ['burrow'] },
    { id: 'ribbita', name: 'Ribbita', look: 'Froggy puffle with a long happy tongue', helpsWith: 'Jumping, ponds', color: '#63D66B', accent: '#FFF3C4', temperament: 'steady', treat: 'Lily pad crisps', spots: ['reeds'] },
    { id: 'scoutie', name: 'Scoutie', look: 'Camo-blanket puffle, always prepared', helpsWith: 'Exploring, camping', color: '#7A9A5B', accent: '#FFD9A8', temperament: 'bold', treat: 'Trail mix knots', spots: ['burrow', 'log'] },
    { id: 'gloam', name: 'Gloam', look: 'Hooded puffle with warm ember-red eyes', helpsWith: 'Dark places, bravery', color: '#4A2A3A', accent: '#FF6B4A', temperament: 'steady', treat: 'Emberglow plums', spots: ['log'] },
    { id: 'twirla', name: 'Twirla', look: 'Bow-wearing dancer puffle, ribbons everywhere', helpsWith: 'Dancing, shows', color: '#FF9AD5', accent: '#B07CFF', temperament: 'steady', treat: 'Ribbon candy', spots: ['log', 'reeds'] },
    { id: 'snowbie', name: 'Snowbie', look: 'Soft white snow puffle with a carrot-button nose', helpsWith: 'Snow days, sledding', color: '#F4FAFF', accent: '#FF9A3D', temperament: 'steady', treat: 'Snowmint puffs', spots: ['reeds', 'burrow'] },
    { id: 'shardie', name: 'Shardie', look: 'Crystal-shard puffle, sparkly facets', helpsWith: 'Mining, shiny things', color: '#7FD8FF', accent: '#B89AFF', temperament: 'skittish', treat: 'Crystal sugar shards', spots: ['burrow'] },
    { id: 'dwellie', name: 'Dwellie', look: 'Cozy house-shaped puffle with a chimney tuft', helpsWith: 'Home, resting', color: '#B07A4A', accent: '#FFD9A8', temperament: 'bold', treat: 'Hearthbread crumbs', spots: ['burrow'] },
    { id: 'wickie', name: 'Wickie', look: 'Candle-flame puffle, warm glow, always upbeat', helpsWith: 'Light, cozy corners', color: '#FFC46B', accent: '#FF8C42', temperament: 'steady', treat: 'Warm wax drops', spots: ['log'] },
    { id: 'fizzit', name: 'Fizzit', look: 'Glitchy static puffle, fizzy outline, happy error face', helpsWith: 'Weird luck, surprises', color: '#5CE8D8', accent: '#FF6FC4', temperament: 'skittish', treat: 'Fizz powder pops', spots: ['burrow', 'reeds'] },
  ];

  const TYPE_BY_ID = {};
  TYPES.forEach((type) => { TYPE_BY_ID[type.id] = type; });
  const FINISH_BY_ID = {};
  FINISHES.forEach((finish) => { FINISH_BY_ID[finish.id] = finish; });

  /* Stable companion key, e.g. "dripple_frozen". */
  function key(typeId, finishId) { return `${typeId}_${finishId}`; }

  const KEYS = [];
  TYPES.forEach((type) => FINISHES.forEach((finish) => KEYS.push(key(type.id, finish.id))));

  function parseKey(companionKey) {
    const cut = String(companionKey || '').lastIndexOf('_');
    if (cut <= 0) return null;
    const type = TYPE_BY_ID[String(companionKey).slice(0, cut)];
    const finish = FINISH_BY_ID[String(companionKey).slice(cut + 1)];
    return type && finish ? { type, finish } : null;
  }

  function displayName(companionKey) {
    const parsed = parseKey(companionKey);
    if (!parsed) return String(companionKey || '');
    return parsed.finish.id === 'classic' ? parsed.type.name : `${parsed.type.name} · ${parsed.finish.label}`;
  }

  /* The fur colour a companion wears. Finishes tint the fur only — the
     face is the original model's in every finish (DESIGN.md §7). */
  function furColor(type, finish) {
    switch (finish.id) {
      case 'golden': return '#F5B81A';
      case 'galaxy': return '#4A2A8A';
      case 'holofoil': return '#FFB7E8';
      case 'frozen': return '#BFEFFF';
      case 'infinite': return '#7A4BFF';
      default: return type.color; /* classic, gummy, gem */
    }
  }

  /* The approved preview models, by companion key. Solo-approved builds:
     one true Puffle body, clean skin, face untouched (DESIGN.md §7/§9). */
  const APPROVED_MODELS = {
    dripple_classic: 'assets/companions/dripple_classic.glb.b64',
    dripple_frozen: 'assets/companions/dripple_frozen.glb.b64',
    dripple_infinite: 'assets/companions/dripple_infinite.glb.b64',
    emburr_classic: 'assets/companions/emburr_classic.glb.b64',
    emburr_frozen: 'assets/companions/emburr_frozen.glb.b64',
    emburr_infinite: 'assets/companions/emburr_infinite.glb.b64',
    booberry_classic: 'assets/companions/booberry_classic.glb.b64',
    booberry_frozen: 'assets/companions/booberry_frozen.glb.b64',
    booberry_infinite: 'assets/companions/booberry_infinite.glb.b64',
    paige_classic: 'assets/companions/paige_classic.glb.b64',
    paige_frozen: 'assets/companions/paige_frozen.glb.b64',
    paige_infinite: 'assets/companions/paige_infinite.glb.b64',
  };
  const MASTERED_DRIPPLE_MODEL = 'assets/companions/dripple_mastered.glb.b64';

  function modelFor(companionKey, mastered) {
    if (mastered && companionKey.startsWith('dripple_')) return MASTERED_DRIPPLE_MODEL;
    return APPROVED_MODELS[companionKey] || null;
  }

  /* ---- Extraction --------------------------------------------------------
     Wild puffles hide in three kinds of spots around the hollow. */
  const HIDING_SPOTS = [
    { id: 'burrow', name: 'Burrow mounds', icon: '🕳️', signs: 'a tiny burrow mound, fresh pawprints and a tuft of coloured fur on the thorns' },
    { id: 'log', name: 'Hollow logs', icon: '🪵', signs: 'a hollow log with a warm, humming draft and treat crumbs at the mouth' },
    { id: 'reeds', name: 'Reed beds', icon: '🌾', signs: 'reed beds rustling against the breeze, and a small giggle carried over the water' },
  ];
  const SPOT_BY_ID = {};
  HIDING_SPOTS.forEach((spot) => { SPOT_BY_ID[spot.id] = spot; });

  const TEMPERAMENT_BOLT = { bold: 0.04, steady: 0.10, skittish: 0.20 };
  const CALM_NEEDED = 3;

  function pickWeighted(rng, rows, weightOf) {
    const total = rows.reduce((sum, row) => sum + weightOf(row), 0);
    let roll = rng() * total;
    for (const row of rows) {
      roll -= weightOf(row);
      if (roll <= 0) return row;
    }
    return rows[rows.length - 1];
  }

  /* A wild encounter at a hiding spot: who is hiding, and how wary. */
  function makeEncounter(rng, spotId) {
    const spot = SPOT_BY_ID[spotId] || HIDING_SPOTS[0];
    const pool = TYPES.filter((type) => type.spots.includes(spot.id));
    const type = pool[Math.floor(rng() * pool.length)] || TYPES[0];
    const finish = pickWeighted(rng, FINISHES, (row) => row.weight);
    return {
      key: key(type.id, finish.id),
      typeId: type.id,
      finishId: finish.id,
      spot: spot.id,
      calm: 0,
      over: false,
      bolted: false,
      extracted: false,
    };
  }

  function boltChance(encounter, action) {
    const parsed = parseKey(encounter.key);
    if (!parsed) return 1;
    const base = TEMPERAMENT_BOLT[parsed.type.temperament] || 0.10;
    const actionMult = action === 'rush' ? 4 : action === 'treat-wrong' ? 1.2 : action === 'treat-favourite' ? 0.5 : 1;
    const calmMult = Math.max(0.35, 1 - 0.15 * (encounter.calm || 0));
    const chance = base * parsed.finish.wariness * actionMult * calmMult;
    return Math.min(0.92, Math.max(0.02, chance));
  }

  /* One coaxing step. Actions: 'calm' (approach slowly), 'treat-favourite',
     'treat-wrong', 'rush' (the design is blunt: rushing makes it bolt),
     'extract' (only once calm enough). Returns the events that happened. */
  function stepEncounter(encounter, action, rng) {
    const events = [];
    if (!encounter || encounter.over) return events;
    if (action === 'extract') {
      if (encounter.calm >= CALM_NEEDED) {
        encounter.over = true;
        encounter.extracted = true;
        events.push('extracted');
      } else {
        events.push('not-calm');
      }
      return events;
    }
    if (rng() < boltChance(encounter, action)) {
      encounter.over = true;
      encounter.bolted = true;
      events.push('bolted');
      return events;
    }
    if (action === 'calm') encounter.calm += 1;
    if (action === 'treat-favourite') encounter.calm += 2;
    if (action === 'treat-wrong') encounter.calm += 0;
    if (action === 'rush') encounter.calm += 1;
    events.push('calmed');
    if (encounter.calm >= CALM_NEEDED) events.push('ready');
    return events;
  }

  /* ---- The Glitch Nest ---------------------------------------------------
     Bond is the hollow's own 0..100 raising scale. */
  const MAX_BOND = 100;
  const YOUNG_MAX_BOND = 10;
  const SPARKLE_TREATS_PER_PUFFLE = 3;

  function isYoungBond(bond) { return bond <= YOUNG_MAX_BOND; }
  function isFullyRaised(bond) { return bond >= MAX_BOND; }

  /* A duet needs, for the same companion key: a young one waiting, the
     raised companion at full bond, and that key not already Mastered. */
  function canDuet(record) {
    return !!record && !record.mastered
      && (record.young || 0) >= 1
      && !!record.hasRaised
      && isFullyRaised(record.bond || 0);
  }

  function duetReadyKeys(owned) {
    return KEYS.filter((companionKey) => canDuet((owned || {})[companionKey]));
  }

  /* Friendly Nest hint, shown instead of an error when no pair can duet
     yet (DESIGN.md §4), in the design's own words. */
  function hintFor(owned) {
    if (duetReadyKeys(owned).length) {
      return 'The static is humming — a Static Duet is ready at the Glitch Nest!';
    }
    const candidate = KEYS.find((companionKey) => {
      const record = (owned || {})[companionKey];
      return record && !record.mastered && ((record.young || 0) >= 1 || record.hasRaised);
    }) || KEYS[KEYS.length - 1];
    const name = displayName(candidate);
    return `${name} is humming… a young ${name} and a raised ${name} can duet here`;
  }

  root.CompanionPuffles = Object.freeze({
    FINISHES,
    TYPES,
    KEYS,
    HIDING_SPOTS,
    APPROVED_MODELS,
    MASTERED_DRIPPLE_MODEL,
    CALM_NEEDED,
    MAX_BOND,
    YOUNG_MAX_BOND,
    SPARKLE_TREATS_PER_PUFFLE,
    key,
    parseKey,
    displayName,
    furColor,
    modelFor,
    typeById: (id) => TYPE_BY_ID[id] || null,
    finishById: (id) => FINISH_BY_ID[id] || null,
    spotById: (id) => SPOT_BY_ID[id] || null,
    makeEncounter,
    boltChance,
    stepEncounter,
    isYoungBond,
    isFullyRaised,
    canDuet,
    duetReadyKeys,
    hintFor,
  });
})(typeof window !== 'undefined' ? window : globalThis);

/* The Companion record: its own local store, the PuffleBookStore pattern,
   so the main save never changes shape. One record per companion key:
   young ones waiting, the raised companion and its bond, the Mastered
   stamp. Extracted companions are the bonded line; the hollow's own
   creatures stay strays and are never written here. */
const CompanionPuffleStore = {
  key: 'sprite-hollow.companion-puffles.v1',
  data: null,
  today() { return new Date().toISOString().slice(0, 10); },
  blank() {
    return { v: 1, owned: {}, duets: 0, sparkleTreats: 0 };
  },
  load() {
    if (this.data) return this.data;
    let loaded = null;
    try {
      const raw = localStorage.getItem(this.key);
      if (raw) loaded = JSON.parse(raw);
    } catch (err) { loaded = null; }
    if (!loaded || typeof loaded !== 'object') loaded = this.blank();
    if (!loaded.owned || typeof loaded.owned !== 'object') loaded.owned = {};
    if (typeof loaded.duets !== 'number') loaded.duets = 0;
    if (typeof loaded.sparkleTreats !== 'number') loaded.sparkleTreats = 0;
    this.data = loaded;
    return this.data;
  },
  save() {
    if (!this.data) return;
    try {
      localStorage.setItem(this.key, JSON.stringify(this.data));
    } catch (err) {
      if (typeof toast === 'function') toast('The companion record could not save on this device.', '⚠️');
    }
  },
  record(companionKey) {
    return this.load().owned[companionKey] || null;
  },
  /* An extraction always brings home a young one — young puffles are
     exactly what the Glitch Nest asks for. */
  recordExtraction(companionKey, spotId) {
    const store = this.load();
    const row = store.owned[companionKey] || {
      young: 0, hasRaised: false, bond: 0, mastered: false, found: this.today(), spot: spotId || '',
    };
    row.young += 1;
    row.spot = spotId || row.spot;
    store.owned[companionKey] = row;
    this.save();
    return row;
  },
  /* Start raising a young one: it becomes the raised companion, and its
     bond grows from playing, feeding and adventuring together. */
  startRaising(companionKey) {
    const store = this.load();
    const row = store.owned[companionKey];
    if (!row || row.hasRaised || row.young < 1) return row || null;
    row.young -= 1;
    row.hasRaised = true;
    row.bond = 0;
    this.save();
    return row;
  },
  addBond(companionKey, gain) {
    const store = this.load();
    let row = store.owned[companionKey];
    if (!row) return null;
    if (!row.hasRaised) row = this.startRaising(companionKey);
    if (!row) return null;
    row.bond = Math.min(CompanionPuffles.MAX_BOND, Math.max(0, (row.bond || 0) + gain));
    this.save();
    return row;
  },
  canDuet(companionKey) {
    return CompanionPuffles.canDuet(this.record(companionKey));
  },
  /* The Static Duet: the young one and the raised one hop in rhythm
     while the static builds, and BOTH come out Mastered. Free, kind,
     once per companion key. */
  performDuet(companionKey) {
    const store = this.load();
    const row = store.owned[companionKey];
    if (!CompanionPuffles.canDuet(row)) return null;
    row.young -= 1;
    row.mastered = true;
    store.duets += 1;
    store.sparkleTreats += CompanionPuffles.SPARKLE_TREATS_PER_PUFFLE * 2;
    this.save();
    return row;
  },
  counts() {
    const store = this.load();
    const owned = Object.keys(store.owned).length;
    const mastered = Object.values(store.owned).filter((row) => row.mastered).length;
    const total = CompanionPuffles.KEYS.length;
    return { owned, mastered, total, percent: Math.round((owned / Math.max(1, total)) * 1000) / 10 };
  },
};
