/* Sprite Puffles screen — the Freebuff collection book.

   Opened from Collection after sprite-puffles-loader.js fetches the three
   modules. Keeps its own save (discoveries, cares, stages, mastery, variants)
   so the main save shape never changes. 759 rows: 33 species x 23 variants. */

const SpritePuffleStore = {
  key: 'sprite-hollow.sprite-puffles.v1',
  data: null,
  today() { return new Date().toISOString().slice(0, 10); },
  blank() { return { v: 1, day: this.today(), rifts: 3, owned: {}, muted: false }; },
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
    const row = { at: this.today(), stage: 0, bond: 0, xp: 0, fed: 0, played: 0, petted: 0, favorite: false, nickname: '', ...(extra || {}) };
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
      value = Math.min(total, rows.filter((row) => row.rarityIndex >= 4).length);
    } else if (key === 'mythic') {
      value = Math.min(total, rows.filter((row) => row.rarityIndex >= 5).length);
    } else if (key === 'variant') {
      value = new Set(rows.map((row) => row.variant)).size;
    } else if (key === 'evolution') {
      value = book.species.filter((row) => rows.some((found) => found.species === row.key && Number(found.stage) >= book.stages.length - 1)).length;
    } else if (key === 'kingdom') {
      value = book.kingdoms.filter((kingdom) => book.species.some((row) => row.kingdom === kingdom.key && speciesDiscovered.has(row.key))).length;
    } else if (key === 'biome') {
      value = book.biomes.filter((biome) => book.species.some((row) => row.biome === biome.key && speciesDiscovered.has(row.key))).length;
    }
    return { key, name: (book.tracks.find((row) => row.key === key) || {}).name || key, owned: value, total, pct: Math.min(100, Math.round((value / Math.max(1, total)) * 100)) };
  },
  allTracks() { return window.SPRITE_PUFFLES.tracks.map((row) => this.trackProgress(row.key)); },
};

const spState = {
  query: '', group: 'all', rarity: 'all', variant: 'all', kingdom: 'all',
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
  if (spState.group === 'freebuff' && creature.group === 'chapter') return false;
  if (['core', 'advanced', 'seasonal'].includes(spState.group) && creature.group !== spState.group) return false;
  if (spState.group === 'chapter' && creature.group !== 'chapter') return false;
  if (spState.rarity !== 'all' && creature.rarity !== spState.rarity) return false;
  if (spState.variant !== 'all' && creature.variant !== spState.variant) return false;
  if (spState.kingdom !== 'all' && creature.kingdom !== spState.kingdom) return false;
  if (spState.status === 'owned' && !row) return false;
  if (spState.status === 'missing' && row) return false;
  if (spState.status === 'favorites' && !(row && row.favorite)) return false;
  if (spState.query) {
    const hay = `${creature.fullName} ${creature.speciesName} ${creature.variantName} ${creature.rarityName} ${creature.kingdomName} ${creature.ability.name}`.toLowerCase();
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
        <span>33 species × 23 variants across 14 kingdoms and 7 realms.</span>
        <span class="sp-progress-season">✨ The Nexus is open · ${store.rifts} rift${store.rifts === 1 ? '' : 's'} today</span>
      </div>
      <button class="btn btn-gold btn-sm sp-rift" type="button" data-sp-rift ${store.rifts <= 0 ? 'disabled' : ''}>🌀 Open a rift<span>${store.rifts} left today</span></button>
      <button class="btn btn-ghost btn-sm sp-mute" type="button" data-sp-mute aria-label="${store.muted ? 'Unmute voices' : 'Mute voices'}">${store.muted ? '🔇' : '🔊'}</button>
    </div>
    <div class="sp-search-wrap"><span>🔎</span><input class="sp-search" type="search" data-sp-search value="${spEsc(spState.query)}" placeholder="Search Sprite Puffles, variants, kingdoms, abilities…" aria-label="Search Sprite Puffles" autocomplete="off"></div>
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
    <div class="sp-card-art">${row ? window.SpritePufflesArt.svg(creature, { stage: stage.index, variant: creature.variant, still: true }) : window.SpritePufflesArt.lockedSVG(creature)}</div>
    <div class="sp-card-body">
      <div class="sp-card-name">${spEsc(row && row.nickname ? row.nickname : creature.speciesName)}</div>
      <div class="sp-card-meta"><span>${spEsc(creature.variantIcon)} ${spEsc(creature.variantName)}</span><span>${spEsc(creature.kingdomIcon)} ${spEsc(creature.kingdomName.replace(' Kingdom', '').replace(' Realm', ''))}</span></div>
      <div class="sp-card-foot"><span class="sp-mini-stars">${'★'.repeat(Math.min(6, creature.stars))}${creature.stars > 6 ? '+' : ''}</span><span>${row ? spEsc(stage.stage.short) : 'NEW'}</span></div>
    </div>
  </button>`;
}

function spBodyHTML() {
  const rows = spFiltered();
  const shown = rows.slice(0, spState.limit);
  const counts = spCounts();
  return `<div class="sp-section-head"><div><div class="sp-kicker">📖 The collection</div><h3>Every Sprite Puffle</h3></div><span>${rows.length} match${rows.length === 1 ? '' : 'es'} · ${counts.owned} collected</span></div>
    <div class="sp-grid">${shown.map(spCardHTML).join('')}</div>
    ${rows.length > shown.length ? `<button class="btn btn-soft btn-sm sp-more" type="button" data-sp-more>Show more (${rows.length - shown.length} left)</button>` : ''}
    <div class="sp-section-head"><div><div class="sp-kicker">🏆 Freebuff rewards</div><h3>Collection milestones</h3></div><span>${counts.owned} / 759</span></div>
    <div class="sp-rewards">${window.SPRITE_PUFFLES.rewards.map((reward) => {
      const done = counts.owned >= reward.need;
      const pct = Math.min(100, Math.round((counts.owned / reward.need) * 100));
      return `<div class="sp-reward${done ? ' is-done' : ''}"><span class="sp-reward-icon">${reward.icon}</span><div><b>${spEsc(reward.name)}</b><small>${spEsc(reward.blurb)}</small><div class="sp-track-bar"><i style="width:${pct}%"></i></div><em>${done ? 'Unlocked' : `${counts.owned}/${reward.need}`}</em></div></div>`;
    }).join('')}</div>
    <p class="sp-footnote">“Catch Every Sprite. Complete Every Collection. Build the Ultimate Freebuff Collection.”</p>`;
}

function spRefresh() {
  const head = document.querySelector('[data-sp-head]');
  if (head) head.innerHTML = spProgressHTML();
  const body = document.querySelector('[data-sp-body]');
  if (body) body.innerHTML = spBodyHTML();
}

/* ---- detail -------------------------------------------------------------- */

function spDetailHTML(creature, animation) {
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
      <div class="sp-hero-art" data-sp-pet>${window.SpritePufflesArt.svg(creature, { stage: stage.index, variant: creature.variant, animation, still: false })}</div>
      <div class="sp-hero-copy">
        <div class="sp-tags">
          <span class="sp-rarity" style="--sp-glow:${rarity.color}">${spEsc(rarity.name)} · ${rarity.stars || 1}★</span>
          <span class="sp-tag">${spEsc(creature.variantIcon)} ${spEsc(creature.variantName)}</span>
          <span class="sp-tag">${spEsc(creature.kingdomIcon)} ${spEsc(creature.kingdomName)}</span>
        </div>
        <h3>${spEsc(display)}</h3>
        <p class="sp-lore">${spEsc(creature.lore)}</p>
        <p class="sp-personality">${spEsc(creature.personality)}</p>
        <div class="sp-ability"><span>${spEsc(creature.ability.icon)}</span><div><b>${spEsc(creature.ability.name)}</b><small>${spEsc(creature.ability.desc)}</small></div></div>
        <div class="sp-facts">
          <span><b>Rarity</b>${spEsc(creature.rarityName)}</span>
          <span><b>Variant</b>${spEsc(creature.variantName)}</span>
          <span><b>Kingdom</b>${spEsc(creature.kingdomName)}</span>
          <span><b>Biome</b>${spEsc(((window.SPRITE_PUFFLES.biomes.find((row) => row.key === creature.biome) || {}).name) || creature.biome)}</span>
          <span><b>Found</b>${spEsc(row.at || 'today')}</span>
          <span><b>Stage</b>${spEsc(stage.stage.short)}</span>
        </div>
      </div>
    </div>
    ${spVariantRailHTML(creature)}
    <div class="sp-care">
      <div class="sp-bar"><span>Bond ${Number(row.bond) || 0}${next ? ` / ${next.need}` : ' · maxed'}</span><i style="width:${progress}%"></i></div>
      <div class="sp-actions">
        <button class="btn btn-sm btn-soft" type="button" data-sp-care="feed">🍡 Feed</button>
        <button class="btn btn-sm btn-soft" type="button" data-sp-care="play">🎾 Play</button>
        <button class="btn btn-sm btn-soft" type="button" data-sp-care="pet">🫳 Pet</button>
        <button class="btn btn-sm btn-ghost" type="button" data-sp-voice>🔊 Voice</button>
        <button class="btn btn-sm ${row.favorite ? 'btn-gold' : 'btn-ghost'}" type="button" data-sp-fav>${row.favorite ? '💖 Favourite' : '🤍 Favourite'}</button>
        <button class="btn btn-sm btn-primary" type="button" data-sp-evolve ${next && (Number(row.bond) || 0) >= next.need ? '' : 'disabled'}>${next ? `✨ Evolve to ${next.short}` : '🌟 Nexus'}</button>
      </div>
      <p class="sp-note">${next ? `Evolve at ${next.need} bond. Every evolution stage keeps its own look in the collection.` : 'This Sprite Puffle has reached its final Nexus form.'}</p>
      <label class="sp-name-row"><span>Name your Sprite Puffle</span><input type="text" maxlength="26" data-sp-name value="${spEsc(row.nickname || '')}" placeholder="${spEsc(creature.fullName)}" aria-label="Sprite Puffle nickname"></label>
    </div>
    <div class="sp-evolution">${window.SPRITE_PUFFLES.stages.map((step, index) => `<div class="sp-evo${index === stage.index ? ' is-on' : ''}${index < stage.index ? ' is-done' : ''}"><span>${index + 1}</span><b>${spEsc(step.short)}</b><small>${index === 0 ? 'Starting form' : `${step.need} bond`}</small></div>`).join('')}</div>
    <div class="sp-mastery">
      <div class="sp-track-top"><span>⭐ Mastery ${mastery.level} / 10${mastery.reward ? ` · ${spEsc(mastery.reward)} unlocked` : ''}</span><b>${mastery.xp}${mastery.next ? ` / ${mastery.next}` : ' XP'}</b></div>
      <div class="sp-track-bar"><i style="width:${mastery.pct}%"></i></div>
      <p class="sp-note">${mastery.level >= 10 ? 'Mastered. Every care still adds a little sparkle.' : 'Feeding, playing and petting raise mastery. Levels 3, 6 and 10 unlock ribbons, sigils and crowns.'}</p>
    </div>
    <div class="sp-anim-row" role="group" aria-label="Animations">
      ${[['idle', 'Idle'], ['walk', 'Walk'], ['run', 'Run'], ['jump', 'Jump'], ['sleep', 'Sleep'], ['dance', 'Dance'], ['eat', 'Eat'], ['play', 'Play'], ['excited', 'Excited'], ['surprised', 'Surprised'], ['angry', 'Angry'], ['pet', 'Petted'], ['squash', 'Squish'], ['wobble', 'Wobble'], ['special', 'Variant']].map(([key, label]) => `<button class="sp-anim${animation === key ? ' is-on' : ''}" type="button" data-sp-anim="${key}">${label}</button>`).join('')}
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
  let currentId = id;
  const markup = `<div class="sheet sp-sheet sp-detail-sheet" onclick="event.stopPropagation()">
    <div class="sp-top">
      <button class="icon-btn" data-sp-back aria-label="Back to the collection">←</button>
      <div class="sp-detail-title"><div class="sp-kicker">${spEsc(creature.speciesIcon)} ${spEsc(creature.speciesName)}</div><h2>${spEsc(creature.fullName)}</h2></div>
      <button class="icon-btn" data-close aria-label="Close">${icon('close')}</button>
    </div>
    <div class="sp-scroll" data-sp-detail>${spDetailHTML(creature, animation)}</div>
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
    if (body) body.innerHTML = spDetailHTML(current(), animation);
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
        <p class="sp-lede">Thirty-three named species, twenty-three variants each, fourteen kingdoms and seven Chapter 8 realms. Open rifts, raise them through six evolutions and complete every track.</p>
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
    if (group) { spState.group = group.dataset.spGroup; spState.limit = 60; spRefresh(); return; }
    const kingdom = target.closest('[data-sp-kingdom]');
    if (kingdom) { spState.kingdom = kingdom.dataset.spKingdom; spState.limit = 60; spRefresh(); return; }
    const status = target.closest('[data-sp-status]');
    if (status) { spState.status = status.dataset.spStatus; spState.limit = 60; spRefresh(); return; }
    if (target.closest('[data-sp-more]')) { spState.limit += 60; spRefresh(); return; }
    if (target.closest('[data-sp-rift]')) { spOpenRift(); return; }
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
