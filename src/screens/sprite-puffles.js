/* Sprite Puffles screen — the Freebuff collection book.

   Opened from Collection after sprite-puffles-loader.js fetches the three
   modules. Keeps its own save (discoveries, cares, stages, mastery, variants)
   so the main save shape never changes. 966 rows: 42 species x 23 variants. */

const SpritePuffleStore = {
  key: 'sprite-hollow.sprite-puffles.v1',
  data: null,
  today() { return new Date().toISOString().slice(0, 10); },
  blank() { return { v: 2, day: this.today(), rifts: 3, owned: {}, muted: false, combos: {} }; },
  load() {
    if (this.data) {
      if (this.data.day !== this.today()) {
        this.data.day = this.today();
        this.data.rifts = 3;
        this.save();
      }
      return this.data;
    }
    let loaded = null;
    try {
      const raw = localStorage.getItem(this.key);
      if (raw) loaded = JSON.parse(raw);
    } catch (err) { loaded = null; }
    if (!loaded || typeof loaded !== 'object') loaded = this.blank();
    if (!loaded.owned || typeof loaded.owned !== 'object') loaded.owned = {};
    if (!loaded.combos || typeof loaded.combos !== 'object') loaded.combos = {};
    Object.keys(loaded.owned).forEach((id) => {
      const row = loaded.owned[id];
      if (!row || typeof row !== 'object') { delete loaded.owned[id]; return; }
      if (!row.custom || typeof row.custom !== 'object') row.custom = {};
      if (typeof row.display !== 'boolean') row.display = false;
    });
    if (typeof loaded.rifts !== 'number') loaded.rifts = 3;
    if (typeof loaded.muted !== 'boolean') loaded.muted = false;
    this.data = loaded;
    if (loaded.day !== this.today()) {
      loaded.day = this.today();
      loaded.rifts = 3;
      this.save();
    }
    return this.data;
  },
  save() {
    if (!this.data) return;
    try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (err) {
      if (typeof toast === 'function') toast('The Sprite Puffle collection could not save on this device.', '⚠️');
    }
  },
  record(id) { return this.load().owned[id] || null; },
  discover(id, extra) {
    const store = this.load();
    if (store.owned[id]) return store.owned[id];
    const row = { at: this.today(), stage: 0, bond: 0, xp: 0, fed: 0, played: 0, petted: 0, favorite: false, display: false, nickname: '', custom: {}, ...(extra || {}) };
    store.owned[id] = row;
    this.save();
    return row;
  },
  update(id, patch) {
    const store = this.load();
    if (!store.owned[id]) return null;
    store.owned[id] = { ...store.owned[id], ...patch };
    this.save();
    return store.owned[id];
  },
  customize(id, patch) {
    const row = this.record(id);
    if (!row) return null;
    row.custom = { ...(row.custom || {}), ...(patch || {}) };
    this.save();
    return row;
  },
  resetCustom(id) {
    const row = this.record(id);
    if (!row) return null;
    row.custom = {};
    this.save();
    return row;
  },
  care(id, kind) {
    const row = this.record(id);
    if (!row) return null;
    const gains = { feed: [2, 8], play: [3, 10], pet: [1, 5] }[kind] || [1, 4];
    const before = spMasteryOf(row).level;
    row.bond = (Number(row.bond) || 0) + gains[0];
    row.xp = (Number(row.xp) || 0) + gains[1];
    row[kind === 'feed' ? 'fed' : kind === 'play' ? 'played' : 'petted'] = (Number(row[kind === 'feed' ? 'fed' : kind === 'play' ? 'played' : 'petted']) || 0) + 1;
    this.save();
    const after = spMasteryOf(row).level;
    if (after > before && typeof toast === 'function') toast(`${spDisplayName(id)} reached mastery ${after}!`, '⭐');
    return row;
  },
  evolve(id) {
    const row = this.record(id);
    const creature = window.SPRITE_PUFFLES.byId[id];
    if (!row || !creature) return { ok: false, reason: 'missing' };
    const info = spStageOf(row);
    if (!info.next) return { ok: false, reason: 'max' };
    if ((Number(row.bond) || 0) < info.next.need) return { ok: false, reason: 'bond' };
    row.stage = info.index + 1;
    row.xp = (Number(row.xp) || 0) + 25;
    this.save();
    return { ok: true, stage: row.stage };
  },
  counts() {
    const owned = Object.keys(this.load().owned).length;
    const total = window.SPRITE_PUFFLES.total;
    return { owned, total, percent: Math.round((owned / Math.max(1, total)) * 1000) / 10 };
  },
  speciesDiscovered() {
    const owned = this.load().owned;
    const set = new Set();
    Object.keys(owned).forEach((id) => {
      const row = window.SPRITE_PUFFLES.byId[id];
      if (row) set.add(row.species);
    });
    return set;
  },
  familyProgress() {
    const book = window.SPRITE_PUFFLES;
    const owned = this.load().owned;
    return book.families.map((family) => {
      const species = book.species.filter((row) => {
        const entry = book.creatures.find((c) => c.species === row.key);
        return entry && entry.family === family.key;
      });
      const seen = species.filter((row) => Object.keys(owned).some((id) => book.byId[id] && book.byId[id].species === row.key)).length;
      return { ...family, owned: seen, total: species.length, pct: Math.round((seen / Math.max(1, species.length)) * 100) };
    });
  },
  trackProgress(key) {
    const book = window.SPRITE_PUFFLES;
    const owned = this.load().owned;
    const rows = book.creatures.filter((row) => owned[row.id]);
    const speciesDiscovered = this.speciesDiscovered();
    let value = 0;
    let total = book.trackTotals[key] || 1;
    if (key === 'element' || key === 'season' || key === 'chapter') {
      const group = key === 'element' ? 'core' : key === 'season' ? 'seasonal' : 'chapter';
      value = book.species.filter((row) => row.group === group && speciesDiscovered.has(row.key)).length;
    } else if (key === 'event') {
      value = book.species.filter((row) => row.group === 'seasonal'
        && rows.some((found) => found.species === row.key && found.variant !== 'normal')).length;
    } else if (key === 'legendary') {
      value = Math.min(total, rows.filter((row) => row.rarityIndex >= 5).length);
    } else if (key === 'mythic') {
      value = Math.min(total, rows.filter((row) => row.rarityIndex >= 6).length);
    } else if (key === 'variant') {
      value = new Set(rows.map((row) => row.variant)).size;
    } else if (key === 'evolution') {
      value = book.species.filter((row) => rows.some((found) => found.species === row.key && Number(found.stage) >= book.stages.length - 1)).length;
    } else if (key === 'kingdom') {
      value = book.kingdoms.filter((kingdom) => book.species.some((row) => row.kingdom === kingdom.key && speciesDiscovered.has(row.key))).length;
    } else if (key === 'biome') {
      value = book.biomes.filter((biome) => book.species.some((row) => row.biome === biome.key && speciesDiscovered.has(row.key))).length;
    } else if (key === 'family') {
      value = book.families.filter((family) => book.species.some((row) => {
        const entry = book.creatures.find((c) => c.species === row.key);
        return entry && entry.family === family.key && speciesDiscovered.has(row.key);
      })).length;
    } else if (key === 'texture') {
      value = book.textures.filter((texture) => rows.some((row) => row.texture === texture.key)).length;
    }
    return { key, name: (book.tracks.find((row) => row.key === key) || {}).name || key, owned: value, total, pct: Math.min(100, Math.round((value / Math.max(1, total)) * 100)) };
  },
  allTracks() { return window.SPRITE_PUFFLES.tracks.map((row) => this.trackProgress(row.key)); },
};

const spState = {
  query: '', collection: 'all', group: 'all', rarity: 'all', variant: 'all', kingdom: 'all', family: 'all',
  status: 'all', sort: 'book', limit: 60,
};

let spDetail = null;
let spAudio = null;

function spEsc(value) {
  return String(value === undefined || value === null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function spDisplayName(id) {
  const creature = window.SPRITE_PUFFLES.byId[id];
  const row = SpritePuffleStore.record(id);
  if (!creature) return 'Sprite Puffle';
  return (row && row.nickname) || creature.fullName;
}

function spSpeciesShort(creature) {
  return String(creature.speciesName || '').replace(/ Sprite Puffle$/, '').replace(/ Puffle$/, '');
}

function spStageOf(row) {
  const stages = window.SPRITE_PUFFLES.stages;
  const index = Math.max(0, Math.min(stages.length - 1, Number(row && row.stage) || 0));
  return { index, stage: stages[index], next: stages[index + 1] || null };
}

function spMasteryOf(row) {
  const th = window.SPRITE_PUFFLES.mastery;
  const xp = Math.max(0, Number(row && row.xp) || 0);
  let level = 1;
  th.forEach((need, index) => { if (xp >= need) level = index + 1; });
  const floor = th[level - 1] || 0;
  const next = level < th.length ? th[level] : null;
  return {
    level, xp, next,
    pct: next ? Math.min(100, Math.round(((xp - floor) / Math.max(1, next - floor)) * 100)) : 100,
    reward: window.SPRITE_PUFFLES.masteryRewards[level] || null,
  };
}

function spCounts() { return SpritePuffleStore.counts(); }

/* ---- sound --------------------------------------------------------------- */

const SP_VOICE_NOTES = {
  water: [523, 659, 784], earth: [196, 247, 294], fire: [330, 415, 494],
  air: [659, 880, 1047], duck: [392, 523, 392], ghost: [294, 349, 233],
  royal: [523, 659, 784, 1047], storm: [392, 494, 587], dream: [698, 880, 1047],
  spirit: [220, 262, 330], cosmos: [440, 554, 659, 880], ember: [262, 330, 392],
};

function spVoiceMotif(voice) { return SP_VOICE_NOTES[voice] || SP_VOICE_NOTES.water; }

function spPlayVoice(creature) {
  const store = SpritePuffleStore.load();
  if (store.muted) return false;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return false;
  try {
    if (!spAudio) spAudio = new Ctx();
    const now = spAudio.currentTime;
    spVoiceMotif(creature.voice).forEach((freq, index) => {
      const osc = spAudio.createOscillator();
      const gain = spAudio.createGain();
      osc.type = index % 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + index * 0.09);
      gain.gain.setValueAtTime(0.0001, now + index * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.12, now + index * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.09 + 0.22);
      osc.connect(gain).connect(spAudio.destination);
      osc.start(now + index * 0.09);
      osc.stop(now + index * 0.09 + 0.24);
    });
    return true;
  } catch (err) { return false; }
}

/* ---- filtering ----------------------------------------------------------- */

function spMatches(creature) {
  const store = SpritePuffleStore.load();
  const row = store.owned[creature.id];
  if (spState.collection !== 'all' && creature.collection !== spState.collection) return false;
  if (spState.group === 'freebuff' && creature.group === 'chapter') return false;
  if (['core', 'advanced', 'seasonal'].includes(spState.group) && creature.group !== spState.group) return false;
  if (spState.group === 'chapter' && creature.group !== 'chapter') return false;
  if (spState.rarity !== 'all' && creature.rarity !== spState.rarity) return false;
  if (spState.variant !== 'all' && creature.variant !== spState.variant) return false;
  if (spState.kingdom !== 'all' && creature.kingdom !== spState.kingdom) return false;
  if (spState.family !== 'all' && creature.family !== spState.family) return false;
  if (spState.status === 'owned' && !row) return false;
  if (spState.status === 'missing' && row) return false;
  if (spState.status === 'favorites' && !(row && row.favorite)) return false;
  if (spState.query) {
    const hay = `${creature.fullName} ${creature.speciesName} ${creature.variantName} ${creature.rarityName} ${creature.kingdomName} ${creature.familyName} ${creature.textureName} ${creature.ability.name}`.toLowerCase();
    if (!hay.includes(spState.query.toLowerCase())) return false;
  }
  return true;
}

function spFiltered() {
  const book = window.SPRITE_PUFFLES;
  let rows = book.creatures.filter(spMatches);
  if (spState.sort === 'rarity') rows = rows.slice().sort((a, b) => b.rarityIndex - a.rarityIndex || a.index - b.index);
  else if (spState.sort === 'name') rows = rows.slice().sort((a, b) => a.fullName.localeCompare(b.fullName));
  else if (spState.sort === 'kingdom') rows = rows.slice().sort((a, b) => a.kingdomName.localeCompare(b.kingdomName) || a.index - b.index);
  else if (spState.sort === 'variant') rows = rows.slice().sort((a, b) => a.variantName.localeCompare(b.variantName) || a.index - b.index);
  return rows;
}

/* ---- discovery ----------------------------------------------------------- */

function spOpenRift() {
  const store = SpritePuffleStore.load();
  if (store.rifts <= 0) { toast('The rift is quiet until tomorrow. Come back after midnight.', '🌀'); return; }
  const book = window.SPRITE_PUFFLES;
  const speciesDiscovered = SpritePuffleStore.speciesDiscovered();
  let pool = book.creatures.filter((row) => !store.owned[row.id]);
  if (!pool.length) pool = book.creatures.slice();
  const weights = pool.map((row) => {
    const rarity = book.rarityByKey[row.rarity] || { chance: 1 };
    const variant = book.variantByKey[row.variant] || { weight: 1 };
    const season = row.group === 'seasonal' ? 1.6 : 1;
    const newSpecies = speciesDiscovered.has(row.species) ? 1 : 1.35;
    return Math.max(0.02, (Number(rarity.chance) || 1) * (Number(variant.weight) || 1) * season * newSpecies);
  });
  const total = weights.reduce((sum, value) => sum + value, 0);
  let roll = Math.random() * total;
  let picked = pool[pool.length - 1];
  for (let i = 0; i < pool.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) { picked = pool[i]; break; }
  }
  store.rifts -= 1;
  SpritePuffleStore.discover(picked.id, { xp: 10 });
  SpritePuffleStore.save();
  spReveal(picked);
  spRefresh();
}

function spReveal(creature) {
  const rarity = window.SPRITE_PUFFLES.rarityByKey[creature.rarity] || {};
  const markup = `<div class="sheet sp-sheet sp-reveal-sheet" onclick="event.stopPropagation()">
    <div class="sp-top">
      <div><div class="sp-kicker">🌀 Rift opened</div><h2>${spEsc(creature.fullName)}</h2></div>
      <button class="icon-btn" data-sp-reveal-close aria-label="Close">${icon('close')}</button>
    </div>
    <div class="sp-reveal">
      <div class="sp-reveal-art">${window.SpritePufflesArt.svg(creature, { variant: creature.variant, animation: 'excited', still: false })}</div>
      <div class="sp-reveal-copy">
        <div class="sp-tags">
          <span class="sp-rarity" style="--sp-glow:${rarity.color || '#8f7bff'}">${spEsc(rarity.name || creature.rarityName)} · ${rarity.stars || 1}★</span>
          <span class="sp-tag">${spEsc(creature.variantIcon)} ${spEsc(creature.variantName)}</span>
          <span class="sp-tag">${spEsc(creature.kingdomIcon)} ${spEsc(creature.kingdomName)}</span>
          <span class="sp-tag">${spEsc(creature.familyIcon)} ${spEsc(creature.familyName)}</span>
          <span class="sp-tag">${spEsc(creature.textureIcon)} ${spEsc(creature.textureName)}</span>
        </div>
        <p class="sp-lore">${spEsc(creature.lore)}</p>
        <div class="sp-ability"><span>${spEsc(creature.ability.icon)}</span><div><b>${spEsc(creature.ability.name)}</b><small>${spEsc(creature.ability.desc)}</small></div></div>
        <div class="sp-reveal-actions">
          <button class="btn btn-soft btn-sm" type="button" data-sp-reveal-close>Keep it</button>
          ${SpritePuffleStore.load().rifts > 0 ? '<button class="btn btn-primary btn-sm" type="button" data-sp-reveal-again>Open another</button>' : ''}
        </div>
      </div>
    </div>
  </div>`;
  const { overlay, close } = buildOverlay(markup, { dismissible: true, key: 'sprite-puffles-reveal' });
  overlay.querySelectorAll('[data-sp-reveal-close]').forEach((button) => button.addEventListener('click', close));
  overlay.querySelector('[data-sp-reveal-again]')?.addEventListener('click', () => { close(); spOpenRift(); });
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) close();
  });
}

/* ---- head and body ------------------------------------------------------- */

function spProgressHTML() {
  const counts = spCounts();
  const store = SpritePuffleStore.load();
  const rarities = window.SPRITE_PUFFLES.rarities;
  return `<div class="sp-progress" style="--sp-pct:${counts.percent}">
    <div class="sp-progress-top">
      <div class="sp-ring"><span>${counts.percent}%</span></div>
      <div class="sp-progress-copy">
        <b>${counts.owned} of ${counts.total} Sprite Puffles</b>
        <span>${window.SPRITE_PUFFLES.species.length} species × ${window.SPRITE_PUFFLES.variants.length} variants across ${window.SPRITE_PUFFLES.families.length} families, ${window.SPRITE_PUFFLES.textures.length} squishy textures and 7 evolutions.</span>
        <span class="sp-progress-season">✨ The Nexus is open · ${store.rifts} rift${store.rifts === 1 ? '' : 's'} today</span>
      </div>
      <button class="btn btn-gold btn-sm sp-rift" type="button" data-sp-rift ${store.rifts <= 0 ? 'disabled' : ''}>🌀 Open a rift<span>${store.rifts} left today</span></button>
      <button class="btn btn-ghost btn-sm sp-mute" type="button" data-sp-mute aria-label="${store.muted ? 'Unmute voices' : 'Mute voices'}">${store.muted ? '🔇' : '🔊'}</button>
    </div>
    <div class="sp-search-wrap"><span>🔎</span><input class="sp-search" type="search" data-sp-search value="${spEsc(spState.query)}" placeholder="Search Sprite Puffles, variants, kingdoms, abilities…" aria-label="Search Sprite Puffles" autocomplete="off"></div>
    <div class="sp-collection-bar" role="group" aria-label="Filter by collection">
      <button class="sp-collection${spState.collection === 'all' ? ' is-on' : ''}" type="button" data-sp-collection="all">✦ All collections<small>${window.SPRITE_PUFFLES.total}</small></button>
      ${(window.SPRITE_PUFFLES.collections || []).map((collection) => `<button class="sp-collection${spState.collection === collection.key ? ' is-on' : ''}" type="button" data-sp-collection="${collection.key}" title="${spEsc(collection.blurb)}">${collection.icon} ${spEsc(collection.name)}<small>${window.SPRITE_PUFFLES.creatures.filter((row) => row.collection === collection.key).length}</small></button>`).join('')}
    </div>
    <div class="sp-status-bar">
      ${[['all', 'All'], ['owned', 'Collected'], ['missing', 'Missing'], ['favorites', 'Favourites']].map(([key, label]) => `<button class="sp-status${spState.status === key ? ' is-on' : ''}" type="button" data-sp-status="${key}">${label}</button>`).join('')}
      <label class="sp-sort">Sort<select data-sp-sort aria-label="Sort Sprite Puffles">${[['book', 'Book order'], ['rarity', 'Rarity'], ['name', 'Name A–Z'], ['kingdom', 'Kingdom'], ['variant', 'Variant']].map(([key, label]) => `<option value="${key}"${spState.sort === key ? ' selected' : ''}>${label}</option>`).join('')}</select></label>
      <label class="sp-sort">Rarity<select data-sp-rarity aria-label="Filter by rarity"><option value="all">All rarities</option>${rarities.map((row) => `<option value="${row.key}"${spState.rarity === row.key ? ' selected' : ''}>${spEsc(row.name)}</option>`).join('')}</select></label>
      <label class="sp-sort">Variant<select data-sp-variant aria-label="Filter by variant"><option value="all">All variants</option>${window.SPRITE_PUFFLES.variants.map((row) => `<option value="${row.key}"${spState.variant === row.key ? ' selected' : ''}>${spEsc(row.name)}</option>`).join('')}</select></label>
    </div>
  </div>
  <div class="sp-group-bar">
    ${[['all', '✨ All'], ['freebuff', '🫧 Freebuff'], ['core', '💧 Elements'], ['advanced', '⚔️ Advanced'], ['seasonal', '🎃 Seasonal'], ['chapter', '📖 Chapter 8']].map(([key, label]) => `<button class="sp-group${spState.group === key ? ' is-on' : ''}" type="button" data-sp-group="${key}">${label}</button>`).join('')}
  </div>
  <div class="sp-kingdom-bar" aria-label="Kingdoms and realms">
    <button class="sp-kingdom${spState.kingdom === 'all' ? ' is-on' : ''}" type="button" data-sp-kingdom="all">All realms</button>
    ${window.SPRITE_PUFFLES.kingdoms.map((row) => `<button class="sp-kingdom${spState.kingdom === row.key ? ' is-on' : ''}" type="button" data-sp-kingdom="${row.key}">${row.icon} ${spEsc(row.name.replace(' Kingdom', '').replace(' Realm', ''))}</button>`).join('')}
  </div>
  <div class="sp-family-bar" aria-label="Puffle families">
    <button class="sp-family${spState.family === 'all' ? ' is-on' : ''}" type="button" data-sp-family="all">All families</button>
    ${SpritePuffleStore.familyProgress().map((row) => `<button class="sp-family${spState.family === row.key ? ' is-on' : ''}" type="button" data-sp-family="${row.key}" title="${spEsc(row.blurb)}">${row.icon} ${spEsc(row.name.replace(' Puffies', ''))}<small>${row.owned}/${row.total}</small></button>`).join('')}
  </div>
  <div class="sp-tracks">
    ${SpritePuffleStore.allTracks().map((track) => {
      const meta = window.SPRITE_PUFFLES.tracks.find((row) => row.key === track.key) || {};
      return `<div class="sp-track" title="${spEsc(meta.blurb || '')}">
        <div class="sp-track-top"><span>${meta.icon || '✦'} ${spEsc(track.name)}</span><b>${track.owned}/${track.total}</b></div>
        <div class="sp-track-bar"><i style="width:${track.pct}%"></i></div>
      </div>`;
    }).join('')}
  </div>`;
}

function spCardHTML(creature) {
  const row = SpritePuffleStore.record(creature.id);
  const rarity = window.SPRITE_PUFFLES.rarityByKey[creature.rarity] || {};
  const stage = spStageOf(row);
  const color = rarity.color || '#8f7bff';
  return `<button class="sp-card${row ? ' is-owned' : ' is-missing'}" type="button" data-sp-open="${creature.id}" style="--sp-glow:${color}">
    <div class="sp-card-art">${row ? window.SpritePufflesArt.svg(creature, { stage: stage.index, variant: creature.variant, custom: row.custom, still: true }) : window.SpritePufflesArt.lockedSVG(creature)}</div>
    <div class="sp-card-body">
      <div class="sp-card-name">${spEsc(row && row.nickname ? row.nickname : creature.speciesName)}</div>
      <div class="sp-card-meta"><span>${spEsc(creature.familyIcon)} ${spEsc(creature.familyName.replace(' Puffies', ''))}</span><span>${spEsc(creature.variantIcon)} ${spEsc(creature.variantName)}</span></div>
      <div class="sp-card-foot"><span class="sp-mini-stars">${'★'.repeat(Math.min(6, creature.stars))}${creature.stars > 6 ? '+' : ''}</span><span>${row ? spEsc(stage.stage.short) : 'NEW'}</span></div>
    </div>
  </button>`;
}

function spFamilySummaryHTML() {
  return `<div class="sp-family-summary">${SpritePuffleStore.familyProgress().map((row) => `<div class="sp-family-card${row.pct >= 100 ? ' is-done' : ''}" title="${spEsc(row.blurb)}">
    <span>${row.icon}</span><div><b>${spEsc(row.name)}</b><small>${row.owned}/${row.total} species · ${row.pct}%</small><div class="sp-track-bar"><i style="width:${row.pct}%"></i></div></div>
  </div>`).join('')}</div>`;
}

function spHomeStripHTML() {
  const store = SpritePuffleStore.load();
  const rows = Object.keys(store.owned).filter((id) => store.owned[id].display)
    .map((id) => window.SPRITE_PUFFLES.byId[id]).filter(Boolean);
  if (!rows.length) return '';
  return `<div class="sp-home-strip"><b>🏠 At home</b><span>${rows.slice(0, 8).map((row) => `${spEsc(row.speciesIcon)} ${spEsc(spDisplayName(row.id))}`).join(' · ')}</span><em>${rows.length} companion${rows.length === 1 ? '' : 's'} waiting</em></div>`;
}

function spComboReady(combo) {
  const store = SpritePuffleStore.load();
  return combo.species.every((key) => Object.keys(store.owned).some((id) => {
    const row = window.SPRITE_PUFFLES.byId[id];
    return row && row.species === key;
  }));
}

function spCombosHTML() {
  const store = SpritePuffleStore.load();
  return `<div class="sp-section-head"><div><div class="sp-kicker">🔐 Secret combinations</div><h3>Cross-family discoveries</h3></div><span>${window.SPRITE_PUFFLES.combos.filter((combo) => store.owned[combo.targetId]).length} / ${window.SPRITE_PUFFLES.combos.length} found</span></div>
  <div class="sp-combos">${window.SPRITE_PUFFLES.combos.map((combo) => {
    const found = !!store.owned[combo.targetId];
    const ready = spComboReady(combo);
    const names = combo.species.map((key) => (window.SPRITE_PUFFLES.speciesByKey[key] || {}).name || key).join(' + ');
    return `<div class="sp-combo${found ? ' is-found' : ''}${ready ? ' is-ready' : ''}">
      <span class="sp-combo-icon">${found ? '✅' : combo.icon}</span>
      <div><b>${spEsc(combo.name)}</b><small>${spEsc(names)}</small><em>${found ? 'Discovered' : ready ? combo.hint : 'Find both species to reveal the recipe.'}</em></div>
      ${found ? '' : `<button class="btn btn-sm ${ready ? 'btn-primary' : 'btn-ghost'}" type="button" data-sp-combo="${combo.key}" ${ready ? '' : 'disabled'}>Discover</button>`}
    </div>`;
  }).join('')}</div>`;
}

function spBodyHTML() {
  const rows = spFiltered();
  const shown = rows.slice(0, spState.limit);
  const counts = spCounts();
  return `<div class="sp-section-head"><div><div class="sp-kicker">📖 The collection</div><h3>Every Sprite Puffle</h3></div><span>${rows.length} match${rows.length === 1 ? '' : 'es'} · ${counts.owned} collected</span></div>
    ${spFamilySummaryHTML()}
    ${spHomeStripHTML()}
    <div class="sp-grid">${shown.map(spCardHTML).join('')}</div>
    ${rows.length > shown.length ? `<button class="btn btn-soft btn-sm sp-more" type="button" data-sp-more>Show more (${rows.length - shown.length} left)</button>` : ''}
    <div class="sp-section-head"><div><div class="sp-kicker">🏆 Freebuff rewards</div><h3>Collection milestones</h3></div><span>${counts.owned} / ${counts.total}</span></div>
    <div class="sp-rewards">${window.SPRITE_PUFFLES.rewards.map((reward) => {
      const done = counts.owned >= reward.need;
      const pct = Math.min(100, Math.round((counts.owned / reward.need) * 100));
      return `<div class="sp-reward${done ? ' is-done' : ''}"><span class="sp-reward-icon">${reward.icon}</span><div><b>${spEsc(reward.name)}</b><small>${spEsc(reward.blurb)}</small><div class="sp-track-bar"><i style="width:${pct}%"></i></div><em>${done ? 'Unlocked' : `${counts.owned}/${reward.need}`}</em></div></div>`;
    }).join('')}</div>
    ${spCombosHTML()}
    <p class="sp-footnote">“Catch Every Sprite. Complete Every Collection. Build the Ultimate Freebuff Collection.”</p>`;
}

function spRefresh() {
  const head = document.querySelector('[data-sp-head]');
  if (head) head.innerHTML = spProgressHTML();
  const body = document.querySelector('[data-sp-body]');
  if (body) body.innerHTML = spBodyHTML();
}

/* ---- detail -------------------------------------------------------------- */

function spDetailHTML(creature, animation, view) {
  const spriteView = view === 'side' ? 'side' : 'front';
  const row = SpritePuffleStore.record(creature.id);
  const rarity = window.SPRITE_PUFFLES.rarityByKey[creature.rarity] || {};
  if (!row) {
    return `<div class="sp-detail" style="--sp-glow:${rarity.color || '#8f7bff'}">
      <div class="sp-hero">
        <div class="sp-hero-art">${window.SpritePufflesArt.lockedSVG(creature)}</div>
        <div class="sp-hero-copy">
          <div class="sp-tags"><span class="sp-rarity" style="--sp-glow:${rarity.color}">${spEsc(rarity.name)}</span><span class="sp-tag">${spEsc(creature.variantIcon)} ${spEsc(creature.variantName)}</span><span class="sp-tag">${spEsc(creature.kingdomIcon)} ${spEsc(creature.kingdomName)}</span></div>
          <h3>${spEsc(creature.fullName)}</h3>
          <p class="sp-lore">Not yet discovered. Open a rift and this ${spEsc(spSpeciesShort(creature).toLowerCase())} may wander through.</p>
          <div class="sp-ability"><span>${spEsc(creature.ability.icon)}</span><div><b>${spEsc(creature.ability.name)}</b><small>${spEsc(creature.ability.desc)}</small></div></div>
        </div>
      </div>
      ${spVariantRailHTML(creature)}
    </div>`;
  }
  const stage = spStageOf(row);
  const mastery = spMasteryOf(row);
  const display = row.nickname || creature.fullName;
  const next = stage.next;
  const progress = next ? Math.min(100, Math.round(((Number(row.bond) || 0) / Math.max(1, next.need)) * 100)) : 100;
  return `<div class="sp-detail" style="--sp-glow:${rarity.color || '#8f7bff'}">
    <div class="sp-hero">
      <div class="sp-hero-art" data-sp-pet>${window.SpritePufflesArt.svg(creature, { stage: stage.index, variant: creature.variant, animation, custom: row.custom, view: spriteView, still: false })}</div>
      <div class="sp-hero-copy">
        <div class="sp-tags">
          <span class="sp-rarity" style="--sp-glow:${rarity.color}">${spEsc(rarity.name)} · ${rarity.stars || 1}★</span>
          <span class="sp-tag">${spEsc(creature.collectionIcon || '')} ${spEsc(creature.collectionName || '')}</span>
          <span class="sp-tag">${spEsc(creature.variantIcon)} ${spEsc(creature.variantName)}</span>
          <span class="sp-tag">${spEsc(creature.kingdomIcon)} ${spEsc(creature.kingdomName)}</span>
          <span class="sp-tag">${spEsc(creature.familyIcon)} ${spEsc(creature.familyName)}</span>
        </div>
        <h3>${spEsc(display)}</h3>
        <p class="sp-lore">${spEsc(creature.lore)}</p>
        <p class="sp-personality">${spEsc(creature.personality)}</p>
        <div class="sp-ability"><span>${spEsc(creature.ability.icon)}</span><div><b>${spEsc(creature.ability.name)}</b><small>${spEsc(creature.ability.desc)}</small></div></div>
        <div class="sp-facts">
          <span><b>Rarity</b>${spEsc(creature.rarityName)}</span>
          <span><b>Tier</b>${creature.stars}★ ${spEsc(creature.rarityName)}</span>
          <span><b>Family</b>${spEsc(creature.familyName)}</span>
          <span><b>Type</b>${creature.squishy ? 'Squishy soft-body' : 'Collectible sprite'}</span>
          <span><b>Texture</b>${spEsc(creature.textureName)}</span>
          <span><b>Variant</b>${spEsc(creature.variantName)}</span>
          <span><b>Kingdom</b>${spEsc(creature.kingdomName)}</span>
          <span><b>Biome</b>${spEsc(((window.SPRITE_PUFFLES.biomes.find((row) => row.key === creature.biome) || {}).name) || creature.biome)}</span>
          <span><b>Found</b>${spEsc(row.at || 'today')}</span>
          <span><b>Stage</b>${spEsc(stage.stage.short)}</span>
        </div>
      </div>
    </div>
    ${spVariantRailHTML(creature)}
    ${spCareProfileHTML(creature, Number(row.bond) || 0)}
    <div class="sp-care">
      <div class="sp-bar"><span>Bond ${Number(row.bond) || 0}${next ? ` / ${next.need}` : ' · maxed'}</span><i style="width:${progress}%"></i></div>
      <div class="sp-actions">
        <button class="btn btn-sm btn-soft" type="button" data-sp-care="feed">🍡 Feed</button>
        <button class="btn btn-sm btn-soft" type="button" data-sp-care="play">🎾 Play</button>
        <button class="btn btn-sm btn-soft" type="button" data-sp-care="pet">🫳 Pet</button>
        <button class="btn btn-sm btn-ghost" type="button" data-sp-voice>🔊 Voice</button>
        <button class="btn btn-sm ${row.favorite ? 'btn-gold' : 'btn-ghost'}" type="button" data-sp-fav>${row.favorite ? '💖 Favourite' : '🤍 Favourite'}</button>
        <button class="btn btn-sm ${row.display ? 'btn-gold' : 'btn-ghost'}" type="button" data-sp-home>${row.display ? '🏠 At home' : '🏠 Send home'}</button>
        <button class="btn btn-sm btn-primary" type="button" data-sp-evolve ${next && (Number(row.bond) || 0) >= next.need ? '' : 'disabled'}>${next ? `✨ Evolve to ${next.short}` : '🌟 Legendary'}</button>
      </div>
      <p class="sp-note">${next ? `Evolve at ${next.need} bond. Every evolution stage keeps its own look in the collection.` : 'This Sprite Puffle has reached its final Legendary form.'}</p>
      <label class="sp-name-row"><span>Name your Sprite Puffle</span><input type="text" maxlength="26" data-sp-name value="${spEsc(row.nickname || '')}" placeholder="${spEsc(creature.fullName)}" aria-label="Sprite Puffle nickname"></label>
    </div>
    ${spCustomPanelHTML(creature, row)}
    <div class="sp-evolution">${window.SPRITE_PUFFLES.stages.map((step, index) => `<div class="sp-evo${index === stage.index ? ' is-on' : ''}${index < stage.index ? ' is-done' : ''}"><span>${index + 1}</span><b>${spEsc(step.short)}</b><small>${index === 0 ? 'Starting form' : `${step.need} bond`}</small></div>`).join('')}</div>
    <div class="sp-mastery">
      <div class="sp-track-top"><span>⭐ Mastery ${mastery.level} / 10${mastery.reward ? ` · ${spEsc(mastery.reward)} unlocked` : ''}</span><b>${mastery.xp}${mastery.next ? ` / ${mastery.next}` : ' XP'}</b></div>
      <div class="sp-track-bar"><i style="width:${mastery.pct}%"></i></div>
      <p class="sp-note">${mastery.level >= 10 ? 'Mastered. Every care still adds a little sparkle.' : 'Feeding, playing and petting raise mastery. Levels 3, 6 and 10 unlock ribbons, sigils and crowns.'}</p>
    </div>
    <div class="sp-anim-row" role="group" aria-label="Animations">
      ${[['front', 'Front view'], ['side', 'Side view']].map(([key, label]) => `<button class="sp-anim${spriteView === key ? ' is-on' : ''}" type="button" data-sp-view="${key}">${label}</button>`).join('')}
      ${[['idle', 'Idle'], ['walk', 'Walk'], ['run', 'Run'], ['jump', 'Jump'], ['sleep', 'Sleep'], ['dance', 'Dance'], ['eat', 'Eat'], ['play', 'Play'], ['excited', 'Excited'], ['surprised', 'Surprised'], ['angry', 'Angry'], ['pet', 'Petted'], ['squash', 'Squish'], ['stretch', 'Stretch'], ['wobble', 'Wobble'], ['recover', 'Bounce back'], ['special', 'Rarity']].map(([key, label]) => `<button class="sp-anim${animation === key ? ' is-on' : ''}" type="button" data-sp-anim="${key}">${label}</button>`).join('')}
    </div>
    <div class="sp-download-row"><button class="btn btn-sm btn-ghost" type="button" data-sp-download="${creature.id}">⬇️ Download sprite sheet (SVG)</button><span>Individual transparent sprite, current stage and look.</span></div>
  </div>`;
}

function spCareProfileHTML(creature, bond) {
  if (!creature || (!creature.personalities && !creature.skills && !creature.affection)) return '';
  const personalities = creature.personalities || [];
  const skills = creature.skills || [];
  const likes = creature.likes || [];
  const dislikes = creature.dislikes || [];
  const foods = creature.foods || [];
  const toys = creature.toys || [];
  const affection = creature.affection || [];
  const rainbow = creature.rainbow || [];
  return `<section class="sp-care-profile" aria-label="Care profile">
    <div class="sp-section-head"><div><div class="sp-kicker">💗 Care profile</div><h3>How this Sprite Puffle loves</h3></div>${rainbow.length ? `<span class="sp-rainbow" style="--sp-rainbow:${rainbow.join(',')}" title="Family rainbow palette"><i></i><small>Family rainbow</small></span>` : ''}</div>
    <div class="sp-personality-chips">${personalities.map((row) => `<span>${spEsc(row)}</span>`).join('')}</div>
    <div class="sp-care-columns">
      <div class="sp-care-block"><b>Skills</b>${skills.map((skill) => `<div class="sp-skill"><span>${spEsc(skill.icon || '✨')}</span><div><strong>${spEsc(skill.name)}</strong><small>${spEsc(skill.desc)}</small></div></div>`).join('')}</div>
      <div class="sp-care-block"><b>Favourite foods</b><div class="sp-chip-row">${foods.map((row) => `<span class="sp-like">${spEsc(row)}</span>`).join('')}</div><b>Favourite toys</b><div class="sp-chip-row">${toys.map((row) => `<span class="sp-toy">${spEsc(row)}</span>`).join('')}</div></div>
      <div class="sp-care-block"><b>Likes</b><div class="sp-chip-row">${likes.map((row) => `<span class="sp-like">💚 ${spEsc(row)}</span>`).join('')}</div><b>Dislikes</b><div class="sp-chip-row">${dislikes.map((row) => `<span class="sp-dislike">💢 ${spEsc(row)}</span>`).join('')}</div></div>
    </div>
    <div class="sp-affection"><b>Affection levels</b><div class="sp-affection-ladder">${affection.map((level) => `<div class="sp-affection-level${Number(bond) >= Number(level.need) ? ' is-on' : ''}"><span>${spEsc(level.level)}</span><div><strong>${spEsc(level.name)}</strong><small>${spEsc(level.gift)}</small></div><em>${Number(level.need) ? `${level.need} bond` : 'Start'}</em></div>`).join('')}</div></div>
  </section>`;
}

function spSkinPickerHTML(custom) {
  const skins = window.PUFFLE_SKINS || [];
  if (!skins.length) return '';
  const active = (custom && custom.skin) || 'none';
  return `<div class="sp-skin-row" role="group" aria-label="Fur skin">
    <span class="sp-skin-label">Fur skin</span>
    <div class="sp-skin-swatches">
      <button class="sp-skin-pick${active === 'none' ? ' is-on' : ''}" type="button" data-sp-skin="none"><i class="sp-skin-none" aria-hidden="true">✦</i><small>None</small></button>
      ${skins.map((skin) => `<button class="sp-skin-pick${active === skin.key ? ' is-on' : ''}" type="button" data-sp-skin="${skin.key}" title="${spEsc(skin.blurb)}" style="--sp-skin-accent:${skin.accent}"><i style="background-image:url('${skin.src}')" aria-hidden="true"></i><small>${spEsc(skin.name)}</small></button>`).join('')}
    </div>
  </div>`;
}

function spCustomPanelHTML(creature, row) {
  const custom = row.custom || {};
  const defaults = {
    bodyShape: 'auto', bodySize: 'normal', color: 'species', pattern: 'none', eyes: 'auto',
    eyebrows: 'none', mouth: 'auto', expression: 'auto', wings: 'none', horns: 'none',
    ears: 'none', tails: 'none', hats: 'none', glasses: 'none', bows: 'none', jewelry: 'none',
    clothing: 'none', effects: 'none', particles: 'none', animationStyle: 'bouncy', texture: 'auto',
  };
  return `<div class="sp-customize">
    <div class="sp-section-head"><div><div class="sp-kicker">🎨 Customize</div><h3>Make it yours</h3></div><span>${creature.squishy ? 'Soft-body physics active' : 'Every option paints live'}</span></div>
    <div class="sp-custom-grid">${window.SPRITE_PUFFLES.customize.map((cat) => {
      const value = custom[cat.key] || defaults[cat.key] || 'auto';
      return `<label class="sp-custom-field"><span>${spEsc(cat.name)}</span><select data-sp-custom="${cat.key}" aria-label="${spEsc(cat.name)}">${cat.options.map((opt) => `<option value="${opt.key}"${value === opt.key ? ' selected' : ''}>${spEsc(opt.name)}</option>`).join('')}</select></label>`;
    }).join('')}</div>
    ${spSkinPickerHTML(custom)}
    <div class="sp-custom-foot">
      <span>${creature.squishy ? '🍡 Squish, stretch and bounce back in every animation.' : '✨ Accessories and effects layer over the species art.'}</span>
      <button class="btn btn-sm btn-ghost" type="button" data-sp-custom-reset>Reset look</button>
    </div>
  </div>`;
}

function spVariantRailHTML(creature) {
  const store = SpritePuffleStore.load();
  const species = window.SPRITE_PUFFLES.creatures.filter((row) => row.species === creature.species);
  return `<div class="sp-variant-rail"><div class="sp-rail-label">Variants</div>${species.map((row) => {
    const owned = !!store.owned[row.id];
    return `<button class="sp-variant-chip${owned ? ' is-owned' : ''}${row.id === creature.id ? ' is-on' : ''}" type="button" data-sp-variant-pick="${row.id}" title="${spEsc(owned ? row.variantName : 'Undiscovered variant')}">${owned ? row.variantIcon : '🔒'} ${spEsc(row.variantName)}</button>`;
  }).join('')}</div>`;
}

function openSpritePufflesDetail(id) {
  const creature = window.SPRITE_PUFFLES.byId[id];
  if (!creature) return;
  if (!SpritePuffleStore.record(id)) { toast('Open a rift to discover this variant first.', '🔒'); return; }
  let animation = 'idle';
  let view = 'front';
  let currentId = id;
  const markup = `<div class="sheet sp-sheet sp-detail-sheet" onclick="event.stopPropagation()">
    <div class="sp-top">
      <button class="icon-btn" data-sp-back aria-label="Back to the collection">←</button>
      <div class="sp-detail-title"><div class="sp-kicker">${spEsc(creature.speciesIcon)} ${spEsc(creature.speciesName)}</div><h2>${spEsc(creature.fullName)}</h2></div>
      <button class="icon-btn" data-close aria-label="Close">${icon('close')}</button>
    </div>
    <div class="sp-scroll" data-sp-detail>${spDetailHTML(creature, animation, view)}</div>
  </div>`;
  const { overlay, close } = buildOverlay(markup, {
    dismissible: true,
    key: 'sprite-puffles-detail',
    onClose: () => { if (document.querySelector('[data-sp-body]')) spRefresh(); },
  });
  overlay.querySelector('[data-close]')?.addEventListener('click', close);
  overlay.querySelector('[data-sp-back]')?.addEventListener('click', close);
  const sheet = overlay.querySelector('.sp-detail-sheet') || overlay;
  const current = () => window.SPRITE_PUFFLES.byId[currentId];

  const repaint = () => {
    const body = overlay.querySelector('[data-sp-detail]');
    const title = overlay.querySelector('.sp-detail-title h2');
    if (title) title.textContent = spDisplayName(currentId);
    if (body) body.innerHTML = spDetailHTML(current(), animation, view);
  };

  sheet.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const pick = target.closest('[data-sp-variant-pick]');
    if (pick) {
      if (!SpritePuffleStore.record(pick.dataset.spVariantPick)) { toast('That variant is still lost in a rift.', '🔒'); return; }
      currentId = pick.dataset.spVariantPick;
      animation = 'idle';
      repaint();
      return;
    }
    const anim = target.closest('[data-sp-anim]');
    if (anim) { animation = anim.dataset.spAnim; repaint(); return; }
    const spriteView = target.closest('[data-sp-view]');
    if (spriteView) { view = spriteView.dataset.spView; repaint(); return; }
    const care = target.closest('[data-sp-care]');
    if (care) { SpritePuffleStore.care(currentId, care.dataset.spCare); repaint(); return; }
    if (target.closest('[data-sp-voice]')) {
      if (!spPlayVoice(current())) toast('Voices are muted. Unmute them in the collection header.', '🔇');
      return;
    }
    if (target.closest('[data-sp-fav]')) {
      const row = SpritePuffleStore.record(currentId);
      SpritePuffleStore.update(currentId, { favorite: !row.favorite });
      repaint();
      return;
    }
    if (target.closest('[data-sp-home]')) {
      const row = SpritePuffleStore.record(currentId);
      SpritePuffleStore.update(currentId, { display: !row.display });
      if (typeof toast === 'function') toast(row.display ? 'Called back to the collection.' : `${spDisplayName(currentId)} is waiting at home.`, '🏠');
      repaint();
      return;
    }
    if (target.closest('[data-sp-custom-reset]')) {
      SpritePuffleStore.resetCustom(currentId);
      repaint();
      return;
    }
    const skinPick = target.closest('[data-sp-skin]');
    if (skinPick) {
      const key = skinPick.dataset.spSkin;
      SpritePuffleStore.customize(currentId, { skin: key === 'none' ? null : key });
      repaint();
      return;
    }
    if (target.closest('[data-sp-download]')) {
      const row = SpritePuffleStore.record(currentId);
      const sprite = current();
      const stage = spStageOf(row);
      const markup = window.SpritePufflesArt.svg(sprite, { stage: stage.index, variant: sprite.variant, animation: 'idle', custom: row.custom, view });
      const blob = new Blob([markup], { type: 'image/svg+xml' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${sprite.id}-${stage.stage.key}-${view}.svg`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      return;
    }
    if (target.closest('[data-sp-evolve]')) {
      const result = SpritePuffleStore.evolve(currentId);
      if (!result.ok) toast(result.reason === 'bond' ? 'Bond with it a little more first.' : 'It is already at its final form.', '✨');
      else if (typeof toast === 'function') toast(`${spDisplayName(currentId)} evolved!`, '🌟');
      repaint();
      return;
    }
  });

  sheet.addEventListener('input', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || !target.matches('[data-sp-name]')) return;
    SpritePuffleStore.update(currentId, { nickname: target.value.slice(0, 26) });
    const title = overlay.querySelector('.sp-detail-title h2');
    if (title) title.textContent = spDisplayName(currentId);
  });

  sheet.addEventListener('change', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement) || !target.matches('[data-sp-custom]')) return;
    SpritePuffleStore.customize(currentId, { [target.dataset.spCustom]: target.value });
    repaint();
  });

  return { overlay, close };
}

/* ---- opening ------------------------------------------------------------- */

function openSpritePuffles() {
  SpritePuffleStore.load();
  const counts = spCounts();
  const markup = `<div class="sheet sp-sheet" onclick="event.stopPropagation()">
    <div class="sp-top">
      <div>
        <div class="sp-kicker">🌀 Freebuff collection</div>
        <h2>Sprite Puffles</h2>
        <p class="sp-lede">Forty-five named species across twenty-three families — including the Out of Time collection — with twenty-three variants each, fourteen squishy textures and seven evolutions. Open rifts, customise every look, discover secret combinations and complete every track.</p>
      </div>
      <button class="icon-btn" data-close aria-label="Close">${icon('close')}</button>
    </div>
    <div data-sp-head>${spProgressHTML()}</div>
    <div class="sp-scroll" data-sp-body>${spBodyHTML()}</div>
  </div>`;
  const { overlay, close } = buildOverlay(markup, { dismissible: true, key: 'sprite-puffles' });
  overlay.querySelector('[data-close]')?.addEventListener('click', close);
  const root = overlay.querySelector('.sp-sheet') || overlay;

  root.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const open = target.closest('[data-sp-open]');
    if (open) { openSpritePufflesDetail(open.dataset.spOpen); return; }
    const group = target.closest('[data-sp-group]');
    if (target.closest('[data-sp-collection]')) {
      spState.collection = target.closest('[data-sp-collection]').dataset.spCollection;
      spState.family = 'all';
      spState.limit = 60;
      spRefresh();
      return;
    }
    if (group) { spState.group = group.dataset.spGroup; spState.limit = 60; spRefresh(); return; }
    const kingdom = target.closest('[data-sp-kingdom]');
    if (kingdom) { spState.kingdom = kingdom.dataset.spKingdom; spState.limit = 60; spRefresh(); return; }
    const family = target.closest('[data-sp-family]');
    if (family) { spState.family = family.dataset.spFamily; spState.limit = 60; spRefresh(); return; }
    const status = target.closest('[data-sp-status]');
    if (status) { spState.status = status.dataset.spStatus; spState.limit = 60; spRefresh(); return; }
    if (target.closest('[data-sp-more]')) { spState.limit += 60; spRefresh(); return; }
    if (target.closest('[data-sp-rift]')) { spOpenRift(); return; }
    const combo = target.closest('[data-sp-combo]');
    if (combo) {
      const entry = window.SPRITE_PUFFLES.combos.find((row) => row.key === combo.dataset.spCombo);
      if (!entry || !spComboReady(entry)) { toast('Find both species first.', '🔐'); return; }
      SpritePuffleStore.discover(entry.targetId, { xp: 20 });
      const store = SpritePuffleStore.load();
      store.combos[entry.key] = SpritePuffleStore.today();
      SpritePuffleStore.save();
      if (typeof toast === 'function') toast(`${entry.name} discovered!`, entry.icon);
      spRefresh();
      return;
    }
    if (target.closest('[data-sp-mute]')) {
      const store = SpritePuffleStore.load();
      store.muted = !store.muted;
      SpritePuffleStore.save();
      spRefresh();
      if (!store.muted && typeof toast === 'function') toast('Sprite Puffle voices on.', '🔊');
      return;
    }
  });

  root.addEventListener('input', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || !target.matches('[data-sp-search]')) return;
    spState.query = target.value;
    spState.limit = 60;
    const body = root.querySelector('[data-sp-body]');
    if (body) body.innerHTML = spBodyHTML();
  });

  root.addEventListener('change', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    if (target.matches('[data-sp-sort]')) { spState.sort = target.value; spRefresh(); }
    if (target.matches('[data-sp-rarity]')) { spState.rarity = target.value; spState.limit = 60; spRefresh(); }
    if (target.matches('[data-sp-variant]')) { spState.variant = target.value; spState.limit = 60; spRefresh(); }
  });

  return { overlay, close };
}

window.openSpritePuffles = openSpritePuffles;
window.openSpritePufflesDetail = openSpritePufflesDetail;
window.spPlayVoice = spPlayVoice;
window.spMasteryOf = spMasteryOf;
window.spStageOf = spStageOf;
window.spRefresh = spRefresh;
