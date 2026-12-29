/* Puffle book screen: the collection book, discovery loop, care, evolution and
   the personaliser for every creature in src/puffle-book-data.js.

   The book keeps its own local record (discoveries, nicknames, bond, chosen
   look) so it never changes the shape of the main save. It is opened from the
   Collection screen and is entirely read/write through PuffleBookStore. */

const PuffleBookStore = {
  key: 'sprite-hollow.puffle-book.v1',
  data: null,
  today() { return new Date().toISOString().slice(0, 10); },
  blank() {
    return { v: 1, day: this.today(), scouts: 4, owned: {}, combos: [] };
  },
  load() {
    if (this.data) {
      if (this.data.day !== this.today()) {
        this.data.day = this.today();
        this.data.scouts = 4;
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
    if (!Array.isArray(loaded.combos)) loaded.combos = [];
    if (typeof loaded.scouts !== 'number') loaded.scouts = 4;
    this.data = loaded;
    if (loaded.day !== this.today()) {
      loaded.day = this.today();
      loaded.scouts = 4;
      this.save();
    }
    return this.data;
  },
  save() {
    if (!this.data) return;
    try {
      localStorage.setItem(this.key, JSON.stringify(this.data));
    } catch (err) {
      if (typeof toast === 'function') toast('The puffle book could not save on this device.', '⚠️');
    }
  },
  record(id) {
    return this.load().owned[id] || null;
  },
  discover(id, extra) {
    const store = this.load();
    if (store.owned[id]) return store.owned[id];
    const creature = window.PUFFLE_BOOK.byId[id];
    const row = {
      at: this.today(),
      stage: 0,
      bond: 0,
      fed: 0,
      played: 0,
      favorite: false,
      custom: {},
      ...(extra || {}),
    };
    if (!row.nickname) row.nickname = '';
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
  counts() {
    const store = this.load();
    const total = window.PUFFLE_BOOK.total;
    const owned = Object.keys(store.owned).length;
    return { owned, total, percent: Math.round((owned / Math.max(1, total)) * 1000) / 10 };
  },
  familyCounts() {
    const store = this.load();
    const map = {};
    window.PUFFLE_BOOK.families.forEach((family) => {
      const rows = window.PUFFLE_BOOK.creatures.filter((c) => c.family === family.key);
      map[family.key] = { owned: rows.filter((c) => store.owned[c.id]).length, total: rows.length };
    });
    return map;
  },
};

/* ---- Sprite Puffles track -------------------------------------------------
   One signature finish per variant, so two variants of a species never read
   as the same puff. The keys are the pattern names the in-game pom-pom
   renderer already knows. */
const PB_SPRITE_VARIANT_PATTERN = {
  normal: 'plain', shiny: 'sparkle', gold: 'glitter', gummy: 'belly', quack: 'patch',
  rainbow: 'rainbow', crystal: 'facets', neon: 'zigzag', shadow: 'swirls',
  radioactive: 'spots', gem: 'star', holofoil: 'prism', galaxy: 'nebula',
  cube: 'checkers', diamond: 'snow', prismatic: 'petals', corrupted: 'flame',
  void: 'rune', celestial: 'clouds', cosmic: 'stripes', divine: 'hearts',
  infinite: 'ripple', nexus: 'bubble',
};

const PB_FINISH_NAMES = {
  plain: 'Soft belly', sparkle: 'Stardust', glitter: 'Glitter', belly: 'Gel belly',
  patch: 'Patches', rainbow: 'Rainbow bands', facets: 'Crystal facets', zigzag: 'Zigzag glow',
  swirls: 'Smoke swirls', spots: 'Spots', star: 'Stars', prism: 'Prism sheen',
  nebula: 'Nebula', checkers: 'Cube grid', snow: 'Snowflakes', petals: 'Petals',
  flame: 'Flame wisps', rune: 'Runes', clouds: 'Clouds', stripes: 'Stripes',
  hearts: 'Hearts', ripple: 'Ripples', bubble: 'Bubbles',
};

function puffleBookVariantPattern(key) {
  return PB_SPRITE_VARIANT_PATTERN[key] || 'plain';
}

function puffleBookFinishName(key) {
  return PB_FINISH_NAMES[puffleBookVariantPattern(key)] || 'Soft belly';
}

/* Sprite tab rewards. The milestones count discovered Sprite Puffles and pay
   coins; the claim ledger lives on its own key so the Sprite save shape and
   the main save shape both stay unchanged. */
const PB_SPRITE_TRACK = [
  { at: 10, title: 'Rift Scout', icon: '🔎', coins: 50 },
  { at: 25, title: 'Rift Walker', icon: '🌀', coins: 120 },
  { at: 50, title: 'Variant Hunter', icon: '🧬', coins: 250 },
  { at: 100, title: 'Family Keeper', icon: '🏡', coins: 450 },
  { at: 200, title: 'Star Collector', icon: '⭐', coins: 800 },
  { at: 350, title: 'Rift Master', icon: '🌠', coins: 1200 },
  { at: 500, title: 'Constellation', icon: '✨', coins: 2000 },
  { at: 750, title: 'Hollow Legend', icon: '🏆', coins: 3000 },
  { at: 1035, title: 'Every Sprite Puffle', icon: '🌌', coins: 5000 },
];

const SpriteBookRewards = {
  key: 'sprite-hollow.sprite-book-rewards.v1',
  data: null,
  load() {
    if (this.data) return this.data;
    let loaded = null;
    try {
      const raw = localStorage.getItem(this.key);
      if (raw) loaded = JSON.parse(raw);
    } catch (err) { loaded = null; }
    if (!loaded || typeof loaded !== 'object' || !Array.isArray(loaded.claimed)) loaded = { v: 1, claimed: [] };
    loaded.claimed = loaded.claimed.filter((index) => Number.isInteger(index) && index >= 0 && index < PB_SPRITE_TRACK.length);
    this.data = loaded;
    return this.data;
  },
  save() {
    if (!this.data) return;
    try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (err) { /* the track can be claimed again */ }
  },
  claimedCount() { return this.load().claimed.length; },
  isClaimed(index) { return this.load().claimed.includes(index); },
  claim(index, owned) {
    const reward = PB_SPRITE_TRACK[index];
    if (!reward) return { ok: false, reason: 'missing' };
    if (this.isClaimed(index)) return { ok: false, reason: 'claimed' };
    if (owned < reward.at) return { ok: false, reason: 'locked' };
    const data = this.load();
    data.claimed.push(index);
    this.save();
    if (typeof addCoinsRaw === 'function') addCoinsRaw(reward.coins);
    if (typeof saveState === 'function') saveState();
    return { ok: true, reward };
  },
};

function puffleBookSpriteOwnedCount() {
  if (typeof SpritePuffleStore === 'undefined') return 0;
  return Object.keys(SpritePuffleStore.load().owned || {}).length;
}

function puffleBookSpriteTrackHTML() {
  const owned = puffleBookSpriteOwnedCount();
  const claimed = SpriteBookRewards.load().claimed;
  const nextIndex = PB_SPRITE_TRACK.findIndex((row, index) => !claimed.includes(index));
  const next = nextIndex >= 0 ? PB_SPRITE_TRACK[nextIndex] : null;
  const pct = next ? Math.min(100, Math.round((owned / Math.max(1, next.at)) * 100)) : 100;
  const rows = PB_SPRITE_TRACK.map((row, index) => {
    const done = claimed.includes(index);
    const ready = !done && owned >= row.at;
    return `<div class="pb-track-step${done ? ' is-done' : ''}${ready ? ' is-ready' : ''}">
      <span class="pb-track-icon" aria-hidden="true">${done ? '✓' : row.icon}</span>
      <b>${esc(row.title)}</b>
      <small>${done ? 'Claimed' : `${row.at.toLocaleString()} found · 🪙 ${row.coins.toLocaleString()}`}</small>
      ${ready ? `<button class="btn btn-sm btn-gold" type="button" data-pb-sprite-claim="${index}">Claim</button>` : ''}
    </div>`;
  }).join('');
  return `<section class="pb-track" aria-label="Sprite Puffles rewards">
    <div class="pb-section-head pb-track-head"><div><div class="pb-kicker">🎁 Sprite track</div><h3>${next ? `Next reward · ${esc(next.title)}` : 'Every reward claimed'}</h3></div><span class="pb-count">${claimed.length}/${PB_SPRITE_TRACK.length}</span></div>
    <div class="pb-track-bar"><i style="width:${pct}%"></i><span>${next ? `${owned.toLocaleString()} / ${next.at.toLocaleString()} found` : `${owned.toLocaleString()} found`}</span></div>
    <div class="pb-track-steps">${rows}</div>
  </section>`;
}

function puffleBookFavoriteCount(store) {
  return Object.values(store.owned).filter((row) => row.favorite).length;
}

function puffleBookSeason() {
  const month = new Date().getMonth();
  if (month === 10 || month === 11 || month === 0) return { name: 'Winter', boost: true, icon: '❄️' };
  if (month >= 2 && month <= 4) return { name: 'Spring', boost: true, icon: '🌸' };
  if (month >= 5 && month <= 7) return { name: 'Summer', boost: true, icon: '☀️' };
  return { name: 'Autumn', boost: true, icon: '🍂' };
}

function puffleBookStageOf(row) {
  const stages = window.PUFFLE_BOOK.stages;
  const index = Math.max(0, Math.min(stages.length - 1, Number(row && row.stage) || 0));
  return { index, stage: stages[index], next: stages[index + 1] || null };
}

function puffleBookArtFor(creature, row, options) {
  const art = window.PuffleBookArt;
  if (!creature || !art) return '';
  const opts = options || {};
  if (!row && !opts.showHidden) return art.lockedSVG(creature);
  return art.svg(creature, {
    stage: row ? Number(row.stage) || 0 : (opts.stage || 0),
    custom: row ? row.custom : {},
    animation: opts.animation || 'idle',
    still: opts.still !== false,
    size: opts.size || 1,
    locked: false,
  });
}

function puffleBookTierChip(creature) {
  const tier = window.PUFFLE_BOOK.tierByKey[creature.tier];
  if (!tier) return '';
  return `<span class="pb-tier" style="--pb-tier:${tier.color};--pb-tier-bg:${tier.gradient}">${esc(tier.name)}</span>`;
}

function puffleBookCardHTML(creature, row) {
  const tier = window.PUFFLE_BOOK.tierByKey[creature.tier] || {};
  const family = window.PUFFLE_BOOK.familyByKey[creature.family] || {};
  const stage = row ? puffleBookStageOf(row) : null;
  const unknown = !row && creature.secret;
  const label = unknown ? '???' : creature.name;
  const meta = unknown ? 'Hidden puffle' : `${esc(tier.name)} · ${esc(family.type || family.name)}`;
  return `<button class="pb-card${row ? ' is-owned' : ' is-missing'}${row && row.favorite ? ' is-favorite' : ''}" type="button" data-pb-open="${creature.id}" style="--pb-glow:${tier.color || '#8f7bff'};--pb-card-bg:linear-gradient(160deg,color-mix(in srgb,${tier.color || '#8f7bff'} 24%,#241e42),#141026 74%)" aria-label="${unknown ? 'Hidden puffle' : esc(creature.name)}${row ? ', owned' : ', not yet discovered'}">
    <span class="pb-card-art">${puffleBookArtFor(creature, row, { animation: 'idle' })}</span>
    <span class="pb-card-name">${esc(label)}</span>
    <span class="pb-card-meta">${meta}</span>
    <span class="pb-card-foot">
      <span class="pb-card-stars" aria-hidden="true">${'★'.repeat(Math.min(5, tier.stars || 1))}${tier.stars > 5 ? `+${tier.stars - 5}` : ''}</span>
      ${row ? `<span class="pb-card-stage">${esc(stage.stage.short)}</span>` : '<span class="pb-card-stage">New</span>'}
    </span>
    ${row && row.favorite ? '<span class="pb-card-fav" title="Favourite">💖</span>' : ''}
  </button>`;
}

function puffleBookSecretHTML() {
  const store = PuffleBookStore.load();
  const owned = store.owned;
  const rows = window.PUFFLE_BOOK.secrets.map((secret) => {
    const creature = window.PUFFLE_BOOK.byId[secret.result];
    const found = !!owned[secret.result];
    const parents = secret.parents.map((id) => window.PUFFLE_BOOK.byId[id]).filter(Boolean);
    const ready = parents.every((parent) => owned[parent.id]);
    return `<div class="pb-secret${found ? ' is-found' : ''}${ready && !found ? ' is-ready' : ''}">
      <div class="pb-secret-art">${found ? puffleBookArtFor(creature, owned[secret.result], { still: true }) : '<span class="pb-secret-q">?</span>'}</div>
      <div class="pb-secret-copy">
        <b>${found ? esc(creature.name) : '???'}</b>
        <p>${esc(secret.hint)}</p>
        <span class="pb-secret-parents">${parents.map((parent) => `${owned[parent.id] ? '✓' : '○'} ${esc(parent.name)}`).join(' · ')}</span>
      </div>
      ${found ? '<span class="pb-secret-done">Found</span>' : `<button class="btn btn-sm btn-soft" type="button" data-pb-combo="${secret.id}" ${ready ? '' : 'disabled'}>${ready ? 'Reveal' : 'Locked'}</button>`}
    </div>`;
  }).join('');
  return `<section class="pb-secrets" aria-label="Secret puffle combinations">
    <div class="pb-section-head"><div><div class="pb-kicker">🔐 Secret combinations</div><h3>Two puffles make a third</h3></div><span class="pb-count">${window.PUFFLE_BOOK.secrets.filter((s) => owned[s.result]).length}/${window.PUFFLE_BOOK.secrets.length}</span></div>
    <p class="pb-note">The Secret tier never appears by chance. Meet both parents and the hidden puffle reveals itself.</p>
    <div class="pb-secret-list">${rows}</div>
  </section>`;
}

function puffleBookGridHTML(view) {
  const store = PuffleBookStore.load();
  const tierByKey = window.PUFFLE_BOOK.tierByKey;
  const query = view.query.trim().toLowerCase();
  let rows = window.PUFFLE_BOOK.creatures.filter((creature) => {
    if (view.collection !== 'all' && creature.collection !== view.collection) return false;
    if (view.family !== 'all' && creature.family !== view.family) return false;
    if (view.tier !== 'all' && creature.tier !== view.tier) return false;
    const record = store.owned[creature.id];
    if (view.status === 'owned' && !record) return false;
    if (view.status === 'missing' && record) return false;
    if (view.status === 'favorites' && !(record && record.favorite)) return false;
    if (query) {
      const hay = `${creature.name} ${creature.familyName} ${creature.type} ${creature.tierName} ${creature.ability.name} ${record ? record.nickname || '' : ''}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
  if (view.sort === 'rarity') rows = rows.slice().sort((a, b) => b.stars - a.stars || a.index - b.index);
  else if (view.sort === 'name') rows = rows.slice().sort((a, b) => a.name.localeCompare(b.name));
  else rows = rows.slice().sort((a, b) => a.index - b.index);
  const shown = rows.slice(0, view.limit);
  const cards = shown.map((creature) => puffleBookCardHTML(creature, store.owned[creature.id])).join('');
  const more = rows.length - shown.length;
  return `<div class="pb-grid">${cards}</div>
    ${rows.length ? '' : '<div class="pb-empty">No puffles match this filter. Try another family or clear the search.</div>'}
    ${more > 0 ? `<div class="pb-more"><button class="btn btn-soft" type="button" data-pb-more>Show ${Math.min(48, more)} more <span class="pb-count">${shown.length}/${rows.length}</span></button></div>` : ''}`;
}

function puffleBookCollectionBarHTML(view) {
  const collections = window.PUFFLE_BOOK.collections || [];
  const all = window.PUFFLE_BOOK.creatures;
  const countFor = (key) => {
    const rows = key === 'all' ? all : all.filter((row) => row.collection === key);
    return rows.length;
  };
  return `<div class="pb-collection-bar" role="group" aria-label="Filter by collection">
    <button class="pb-collection${view.collection === 'all' ? ' is-on' : ''}" type="button" data-pb-collection="all"><span>✦</span><b>All collections</b><small>${countFor('all')}</small></button>
    ${collections.map((collection) => `<button class="pb-collection${view.collection === collection.key ? ' is-on' : ''}" type="button" data-pb-collection="${collection.key}" title="${esc(collection.blurb)}"><span>${collection.icon}</span><b>${esc(collection.name)}</b><small>${countFor(collection.key)}</small></button>`).join('')}
  </div>`;
}

function puffleBookModeTabsHTML() {
  const spriteTotal = window.SPRITE_PUFFLES ? window.SPRITE_PUFFLES.total : 1035;
  return `<div class="pb-mode-bar" role="tablist" aria-label="Puffle book catalogues">
    <button class="pb-mode${pbState.mode === 'book' ? ' is-on' : ''}" type="button" role="tab" aria-selected="${pbState.mode === 'book'}" data-pb-mode="book">📖 Puffle Book<small>${window.PUFFLE_BOOK.total}</small></button>
    <button class="pb-mode${pbState.mode === 'sprite' ? ' is-on' : ''}" type="button" role="tab" aria-selected="${pbState.mode === 'sprite'}" data-pb-mode="sprite">🌀 Sprite Puffles<small>${spriteTotal.toLocaleString()}</small></button>
    <button class="pb-mode${pbState.mode === 'companions' ? ' is-on' : ''}" type="button" role="tab" aria-selected="${pbState.mode === 'companions'}" data-pb-mode="companions">🐾 Companion Puffles<small>${window.CompanionPuffles ? window.CompanionPuffles.KEYS.length : 160}</small></button>
  </div>`;
}

function puffleBookSpriteFamilyBarHTML() {
  if (!window.SPRITE_PUFFLES) return '';
  const store = typeof SpritePuffleStore !== 'undefined' ? SpritePuffleStore.load() : { owned: {} };
  const owned = store.owned || {};
  return `<div class="pb-family-bar" role="group" aria-label="Filter by Sprite Puffle family">
    <button class="pb-family${pbSpriteState.family === 'all' ? ' is-on' : ''}" type="button" data-pb-sprite-family="all"><span class="pb-family-icon">✦</span><b>All</b><small>${window.SPRITE_PUFFLES.total}</small></button>
    ${window.SPRITE_PUFFLES.families.map((family) => {
      const rows = window.SPRITE_PUFFLES.creatures.filter((row) => row.family === family.key);
      return `<button class="pb-family${pbSpriteState.family === family.key ? ' is-on' : ''}" type="button" data-pb-sprite-family="${family.key}" style="--pb-fam:${(window.SPRITE_PUFFLES.creatures.find((row) => row.family === family.key) || {}).body || '#8f7bff'}"><span class="pb-family-icon">${family.icon}</span><b>${esc(family.name.replace(/\s*(Puffies|Puffy)$/i, ''))}</b><small>${rows.filter((row) => owned[row.id]).length}/${rows.length}</small></button>`;
    }).join('')}
  </div>`;
}

function puffleBookFamilyBarHTML(view) {
  const counts = PuffleBookStore.familyCounts();
  const families = window.PUFFLE_BOOK.families;
  return `<div class="pb-family-bar" role="group" aria-label="Filter by puffle family">
    <button class="pb-family${view.family === 'all' ? ' is-on' : ''}" type="button" data-pb-family="all"><span class="pb-family-icon">✦</span><b>All</b><small>${Object.values(counts).reduce((sum, row) => sum + row.owned, 0)}/${window.PUFFLE_BOOK.total}</small></button>
    ${families.map((family) => {
      const row = counts[family.key] || { owned: 0, total: 12 };
      return `<button class="pb-family${view.family === family.key ? ' is-on' : ''}" type="button" data-pb-family="${family.key}" style="--pb-fam:${family.body}"><span class="pb-family-icon">${family.icon}</span><b>${esc(family.name.replace(/\s*(Puffies|Puffy)$/i, ''))}</b><small>${row.owned}/${row.total}</small></button>`;
    }).join('')}
  </div>`;
}

function puffleBookHeadHTML() {
  if (pbState.mode === 'companions') return `${puffleBookModeTabsHTML()}${CompanionChapter.headHTML()}`;
  if (pbState.mode === 'sprite') return `${puffleBookModeTabsHTML()}${puffleBookSpriteHeadHTML()}`;
  const counts = PuffleBookStore.counts();
  const season = puffleBookSeason();
  const store = PuffleBookStore.load();
  return `${puffleBookModeTabsHTML()}<div class="pb-progress-card">
    <div class="pb-progress-top">
      <div class="pb-ring" style="--pb-pct:${counts.percent}"><span>${counts.percent}%</span></div>
      <div class="pb-progress-copy">
        <b>${counts.owned} of ${counts.total} puffles found</b>
        <span>${counts.total - counts.owned} still hiding in the Hollow · ${puffleBookFavoriteCount(store)} favourite${puffleBookFavoriteCount(store) === 1 ? '' : 's'}</span>
        <span class="pb-season">${season.icon} ${season.name} visitor boost is active</span>
      </div>
      <button class="btn btn-gold pb-scout" type="button" data-pb-scout ${store.scouts <= 0 ? 'disabled' : ''}>
        🔎 Scout<br><span>${store.scouts} left today</span>
      </button>
    </div>
    <label class="pb-search-wrap"><span aria-hidden="true">🔍</span><input class="pb-search" type="search" data-pb-search value="${esc(pbState.query)}" placeholder="Search names, families, abilities…" aria-label="Search the puffle book" autocomplete="off"></label>
    ${puffleBookCollectionBarHTML(pbState)}
    <div class="pb-status-bar">
      ${[['all', 'All'], ['owned', 'Collected'], ['missing', 'Missing'], ['favorites', 'Favourites']].map(([key, label]) => `<button class="pb-status${pbState.status === key ? ' is-on' : ''}" type="button" data-pb-status="${key}">${label}</button>`).join('')}
      <label class="pb-sort"><span>Sort</span><select data-pb-sort aria-label="Sort puffles">
        <option value="number"${pbState.sort === 'number' ? ' selected' : ''}>Book order</option>
        <option value="rarity"${pbState.sort === 'rarity' ? ' selected' : ''}>Rarity · high first</option>
        <option value="name"${pbState.sort === 'name' ? ' selected' : ''}>Name</option>
      </select></label>
      <label class="pb-sort"><span>Tier</span><select data-pb-tier aria-label="Filter by rarity">
        <option value="all">All tiers</option>
        ${window.PUFFLE_BOOK.tiers.map((tier) => `<option value="${tier.key}"${pbState.tier === tier.key ? ' selected' : ''}>${tier.name}</option>`).join('')}
      </select></label>
    </div>
  </div>`;
}

const pbState = {
  mode: 'book', collection: 'all', family: 'all', tier: 'all', status: 'all', query: '', sort: 'number', limit: 48,
};

const pbSpriteState = {
  collection: 'all', family: 'all', rarity: 'all', status: 'all', query: '', sort: 'book', limit: 60,
};

let pbSpriteLoad = null;

function puffleBookEnsureSpritePuffles() {
  if (window.SPRITE_PUFFLES) return Promise.resolve();
  if (typeof loadSpritePuffles !== 'function') return Promise.resolve();
  if (!pbSpriteLoad) {
    pbSpriteLoad = loadSpritePuffles().then(() => {
      if (pbState.mode === 'sprite') puffleBookRefreshHead();
    }).catch(() => {
      pbSpriteLoad = null;
    });
  }
  return pbSpriteLoad;
}

function puffleBookSpriteHeadHTML() {
  if (!window.SPRITE_PUFFLES) {
    puffleBookEnsureSpritePuffles();
    return `<div class="pb-progress-card pb-loading-card"><div class="pb-loading-orb">🌀</div><div class="pb-progress-copy"><b>Opening the Sprite Puffles catalogue…</b><span>Fetching all 1,035 species and variant rows for the book.</span></div></div>`;
  }
  const rows = window.SPRITE_PUFFLES.creatures;
  const owned = typeof SpritePuffleStore !== 'undefined' ? Object.keys(SpritePuffleStore.load().owned || {}).length : 0;
  const pct = Math.round((owned / Math.max(1, rows.length)) * 100);
  return `<div class="pb-progress-card">
    <div class="pb-progress-top">
      <div class="pb-ring" style="--pb-pct:${pct}"><span>${pct}%</span></div>
      <div class="pb-progress-copy">
        <b>${owned} of ${rows.length.toLocaleString()} Sprite Puffles found</b>
        <span>${window.SPRITE_PUFFLES.species.length} species × ${window.SPRITE_PUFFLES.variants.length} variants · ${window.SPRITE_PUFFLES.families.length} families · every one drawn in the in-game pom-pom style.</span>
        <span class="pb-season">🌀 The whole Sprite Puffles collection lives in this book now.</span>
      </div>
    </div>
    <div class="pb-stat-row">
      <span><b>${window.SPRITE_PUFFLES.species.length}</b> species</span>
      <span><b>${window.SPRITE_PUFFLES.variants.length}</b> variants</span>
      <span><b>${window.SPRITE_PUFFLES.families.length}</b> families</span>
      <span><b>${window.SPRITE_PUFFLES.textures.length}</b> textures</span>
      <span><b>${window.SPRITE_PUFFLES.rarities.length}</b> rarities</span>
    </div>
    ${puffleBookSpriteTrackHTML()}
    <label class="pb-search-wrap"><span aria-hidden="true">🔍</span><input class="pb-search" type="search" data-pb-sprite-search value="${esc(pbSpriteState.query)}" placeholder="Search Sprite Puffles, variants, families…" aria-label="Search Sprite Puffles in the book" autocomplete="off"></label>
    <div class="pb-collection-bar" role="group" aria-label="Filter Sprite Puffles by collection">
      <button class="pb-collection${pbSpriteState.collection === 'all' ? ' is-on' : ''}" type="button" data-pb-sprite-collection="all"><span>✦</span><b>All Sprite Puffles</b><small>${rows.length.toLocaleString()}</small></button>
      ${(window.SPRITE_PUFFLES.collections || []).map((collection) => `<button class="pb-collection${pbSpriteState.collection === collection.key ? ' is-on' : ''}" type="button" data-pb-sprite-collection="${collection.key}" title="${esc(collection.blurb)}"><span>${collection.icon}</span><b>${esc(collection.name)}</b><small>${rows.filter((row) => row.collection === collection.key).length}</small></button>`).join('')}
    </div>
    <div class="pb-status-bar">
      ${[['all', 'All'], ['owned', 'Collected'], ['missing', 'Missing'], ['favorites', 'Favourites']].map(([key, label]) => `<button class="pb-status${pbSpriteState.status === key ? ' is-on' : ''}" type="button" data-pb-sprite-status="${key}">${label}</button>`).join('')}
      <label class="pb-sort"><span>Sort</span><select data-pb-sprite-sort aria-label="Sort Sprite Puffles">
        <option value="book"${pbSpriteState.sort === 'book' ? ' selected' : ''}>Book order</option>
        <option value="rarity"${pbSpriteState.sort === 'rarity' ? ' selected' : ''}>Rarity · high first</option>
        <option value="name"${pbSpriteState.sort === 'name' ? ' selected' : ''}>Name</option>
      </select></label>
      <label class="pb-sort"><span>Rarity</span><select data-pb-sprite-rarity aria-label="Filter Sprite Puffles by rarity">
        <option value="all">All rarities</option>
        ${window.SPRITE_PUFFLES.rarities.map((tier) => `<option value="${tier.key}"${pbSpriteState.rarity === tier.key ? ' selected' : ''}>${esc(tier.name)}</option>`).join('')}
      </select></label>
    </div>
  </div>`;
}

function puffleBookSpriteRows() {
  if (!window.SPRITE_PUFFLES) return [];
  const store = typeof SpritePuffleStore !== 'undefined' ? SpritePuffleStore.load() : { owned: {} };
  const owned = store.owned || {};
  const query = pbSpriteState.query.trim().toLowerCase();
  let rows = window.SPRITE_PUFFLES.creatures.filter((row) => {
    const record = owned[row.id];
    if (pbSpriteState.collection !== 'all' && row.collection !== pbSpriteState.collection) return false;
    if (pbSpriteState.family !== 'all' && row.family !== pbSpriteState.family) return false;
    if (pbSpriteState.rarity !== 'all' && row.rarity !== pbSpriteState.rarity) return false;
    if (pbSpriteState.status === 'owned' && !record) return false;
    if (pbSpriteState.status === 'missing' && record) return false;
    if (pbSpriteState.status === 'favorites' && !(record && record.favorite)) return false;
    if (query) {
      const hay = `${row.fullName} ${row.speciesName} ${row.variantName} ${row.familyName} ${row.rarityName} ${row.ability.name}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
  if (pbSpriteState.sort === 'rarity') rows = rows.slice().sort((a, b) => b.rarityIndex - a.rarityIndex || a.index - b.index);
  else if (pbSpriteState.sort === 'name') rows = rows.slice().sort((a, b) => a.fullName.localeCompare(b.fullName));
  else rows = rows.slice().sort((a, b) => a.index - b.index);
  return rows;
}

function puffleBookSpriteAsBook(row) {
  return {
    id: row.id, name: row.fullName, family: row.family, familyName: row.familyName, familyIcon: row.familyIcon,
    tier: row.rarity, tierName: row.rarityName, type: 'Sprite Puffle',
    silhouette: 'orb', ears: 'round', tail: 'stub', texture: row.texture,
    body: row.body, light: row.light, deep: row.deep, accent: row.accent, eye: row.eye,
    lore: row.lore, ability: row.ability, personality: row.personality,
    personalities: row.personalities, skills: row.skills, likes: row.likes, dislikes: row.dislikes,
    foods: row.foods, toys: row.toys, affection: row.affection, rainbow: row.rainbow,
    variant: { eye: row.face.eyes, mouth: row.face.mouth, pattern: puffleBookVariantPattern(row.variant), hat: 'none' },
  };
}

function puffleBookOpenSpriteDetail(row) {
  const record = typeof SpritePuffleStore !== 'undefined' ? SpritePuffleStore.record(row.id) : null;
  const mapped = puffleBookSpriteAsBook(row);
  const tier = window.PUFFLE_BOOK.tierByKey[row.rarity] || {};
  const art = record
    ? (window.PuffleBookArt.pomPomSVG(mapped, { still: false, animation: 'idle', custom: record.custom || {} })
      || window.PuffleBookArt.svg(mapped, { still: false, custom: record.custom || {} }))
    : window.PuffleBookArt.lockedSVG(mapped);
  openModal({
    title: record ? row.fullName : 'Not yet found',
    sub: `${row.familyIcon} ${row.familyName} · ${row.variantIcon} ${row.variantName} · ${row.rarityName}`,
    body: `<div class="pb-detail pb-sprite-detail" style="--pb-glow:${tier.color || '#8f7bff'}">
      <div class="pb-detail-hero">
        <div class="pb-detail-art">${art}</div>
        <div class="pb-detail-copy">
          <div class="pb-detail-tags">${puffleBookTierChip(mapped)}<span class="pb-chip-static">${esc(row.familyIcon)} ${esc(row.familyName)}</span><span class="pb-chip-static">${esc(row.variantIcon)} ${esc(row.variantName)}</span></div>
          <h3>${esc(row.speciesName)}</h3>
          <p class="pb-detail-lore">${esc(record ? row.lore : 'This Sprite Puffle is still waiting in a rift. Open the Sprite Puffles collection to find it.')}</p>
          <div class="pb-ability"><span>${esc(row.ability.icon)}</span><div><b>${esc(row.ability.name)}</b><small>${esc(row.ability.desc)}</small></div></div>
          <div class="pb-detail-facts"><span><b>Rarity</b>${esc(row.rarityName)} · ${row.stars}★</span><span><b>Family</b>${esc(row.familyName)}</span><span><b>Texture</b>${esc(row.textureName)}</span><span><b>Finish</b>${esc(puffleBookFinishName(row.variant))}</span><span><b>Collection</b>${esc(row.collectionName)}</span></div>
          ${record ? puffleBookSkinPickerHTML(record.custom || {}) : ''}
        </div>
      </div>
      ${record ? puffleBookCareProfileHTML(mapped, Number(record.bond) || 0) : ''}
      ${record ? '<div class="pb-actions" style="margin-top:10px"><button class="btn btn-soft btn-sm" type="button" data-pb-sprite-full>Open full care sheet</button></div>' : ''}
    </div>`,
    onMount: (root, close) => {
      const full = root.querySelector('[data-pb-sprite-full]');
      if (full) full.onclick = () => { close(); if (typeof openSpritePufflesDetail === 'function') openSpritePufflesDetail(row.id); };
      const repaintArt = () => {
        const latest = SpritePuffleStore.record(row.id);
        const artWrap = root.querySelector('.pb-detail-art');
        if (!latest || !artWrap) return;
        const fresh = puffleBookSpriteAsBook(row);
        artWrap.innerHTML = window.PuffleBookArt.pomPomSVG(fresh, { still: false, animation: 'idle', custom: latest.custom || {} })
          || window.PuffleBookArt.svg(fresh, { still: false, custom: latest.custom || {} });
      };
      root.querySelectorAll('[data-pb-skin]').forEach((btn) => {
        btn.onclick = () => {
          const key = btn.dataset.pbSkin;
          SpritePuffleStore.customize(row.id, { skin: key === 'none' ? null : key });
          root.querySelectorAll('[data-pb-skin]').forEach((node) => node.classList.toggle('is-on', node === btn));
          repaintArt();
        };
      });
    },
  });
}

function puffleBookSpriteCardHTML(row) {
  const tier = window.PUFFLE_BOOK.tierByKey[row.rarity] || {};
  const record = typeof SpritePuffleStore !== 'undefined' ? SpritePuffleStore.record(row.id) : null;
  const mapped = puffleBookSpriteAsBook(row);
  const art = record
    ? (window.PuffleBookArt.pomPomSVG(mapped, { still: true, custom: record.custom || {} })
      || window.PuffleBookArt.svg(mapped, { still: true, custom: record.custom || {} }))
    : window.PuffleBookArt.lockedSVG(mapped);
  return `<button class="pb-card pb-sprite-card${record ? ' is-owned' : ' is-missing'}${record && record.favorite ? ' is-favorite' : ''}" type="button" data-pb-sprite-open="${row.id}" style="--pb-glow:${tier.color || '#8f7bff'};--pb-card-bg:linear-gradient(160deg,color-mix(in srgb,${tier.color || '#8f7bff'} 24%,#241e42),#141026 74%)" aria-label="${esc(row.fullName)}${record ? ', collected' : ', not yet found'}">
    <span class="pb-card-art">${art}</span>
    <span class="pb-card-name">${esc(row.speciesName)}</span>
    <span class="pb-card-meta">${esc(row.familyIcon)} ${esc(row.familyName.replace(/ Puffies$/, ''))} · ${esc(row.variantIcon)} ${esc(row.variantName)}</span>
    <span class="pb-card-finish" data-pb-finish="${row.variant}">${esc(puffleBookFinishName(row.variant))}</span>
    <span class="pb-card-foot"><span class="pb-card-stars" aria-hidden="true">${'★'.repeat(Math.min(5, row.stars))}${row.stars > 5 ? `+${row.stars - 5}` : ''}</span><span class="pb-card-stage">${record ? 'Found' : 'New'}</span></span>
    ${record && record.favorite ? '<span class="pb-card-fav" title="Favourite">💖</span>' : ''}
  </button>`;
}

function puffleBookSpriteBodyHTML() {
  if (!window.SPRITE_PUFFLES) {
    puffleBookEnsureSpritePuffles();
    return `<div class="pb-empty">Opening the Sprite Puffles catalogue…</div>`;
  }
  const rows = puffleBookSpriteRows();
  const shown = rows.slice(0, pbSpriteState.limit);
  const collection = pbSpriteState.collection !== 'all' ? window.SPRITE_PUFFLES.collectionByKey[pbSpriteState.collection] : null;
  const heading = collection ? `${collection.icon} ${collection.name}` : 'Every Sprite Puffle in the book';
  const filtering = pbSpriteState.collection !== 'all' || pbSpriteState.family !== 'all'
    || pbSpriteState.rarity !== 'all' || pbSpriteState.status !== 'all' || !!pbSpriteState.query.trim();
  return `<div class="pb-section-head"><div><div class="pb-kicker">🌀 Sprite Puffles collection</div><h3>${esc(heading)}</h3>${collection ? `<p class="pb-collection-blurb">${esc(collection.blurb)}</p>` : ''}</div><span class="pb-count">${rows.length.toLocaleString()} of ${window.SPRITE_PUFFLES.total.toLocaleString()} shown</span></div>
    ${filtering ? `<div class="pb-filter-row"><span>Filtered view · ${window.SPRITE_PUFFLES.total - rows.length ? (window.SPRITE_PUFFLES.total - rows.length).toLocaleString() : '0'} hidden</span><button class="pb-mini" type="button" data-pb-sprite-clear>Clear filters</button></div>` : ''}
    <div class="pb-grid">${shown.map(puffleBookSpriteCardHTML).join('')}</div>
    ${rows.length ? '' : '<div class="pb-empty">No Sprite Puffles match this filter.</div>'}
    ${rows.length > shown.length ? `<button class="btn btn-soft btn-sm pb-more" type="button" data-pb-sprite-more>Show more (${(rows.length - shown.length).toLocaleString()} left)</button>` : ''}`;
}

function puffleBookBodyHTML() {
  if (pbState.mode === 'companions') return CompanionChapter.bodyHTML();
  if (pbState.mode === 'sprite') return puffleBookSpriteBodyHTML();
  const collection = pbState.collection !== 'all' ? window.PUFFLE_BOOK.collectionByKey[pbState.collection] : null;
  const heading = collection ? `${collection.icon} ${collection.name}` : 'Every puffle in the book';
  const kicker = collection ? `${collection.icon} ${collection.name} collection` : '📖 The collection';
  return `<div class="pb-section-head"><div><div class="pb-kicker">${kicker}</div><h3>${esc(heading)}</h3>${collection ? `<p class="pb-collection-blurb">${esc(collection.blurb)}</p>` : ''}</div><span class="pb-count">${window.PUFFLE_BOOK.total} puffles · ${window.PUFFLE_BOOK.families.length} families</span></div>${puffleBookGridHTML(pbState)}${puffleBookSecretHTML()}`;
}

function puffleBookReveal(creature, source) {
  const art = window.PuffleBookArt.svg(creature, { stage: 0, animation: 'excited', still: false });
  openModal({
    title: source === 'secret' ? '🔐 A secret puffle!' : ((creature.typePuffle || creature.pet3d) ? '🥚 It hatched!' : '✨ A new puffle!'),
    sub: `${esc(creature.familyName)} · ${esc(creature.tierName)} · ${esc(creature.type)}`,
    body: `<div class="pb-reveal">
      <div class="pb-reveal-art">${art}</div>
      <h3>${esc(creature.name)}</h3>
      <p>${esc(creature.lore)}</p>
      <div class="pb-reveal-tags">${puffleBookTierChip(creature)}<span class="pb-chip-static">${esc(creature.ability.icon)} ${esc(creature.ability.name)}</span></div>
      <div class="pb-actions">
        <button class="btn btn-ghost" data-pb-reveal-close>Keep browsing</button>
        <button class="btn btn-primary" data-pb-reveal-open="${creature.id}">Meet ${esc(creature.name)}</button>
      </div>
    </div>`,
    onMount: (root, close) => {
      root.querySelector('[data-pb-reveal-close]').onclick = () => close();
      root.querySelector('[data-pb-reveal-open]').onclick = () => {
        close();
        openPuffleDetail(creature.id);
      };
    },
  });
}

function puffleBookScout() {
  const store = PuffleBookStore.load();
  if (store.scouts <= 0) {
    toast('No scouts left today. The Hollow sends four every morning.', '🔎');
    return;
  }
  const owned = store.owned;
  const pool = window.PUFFLE_BOOK.creatures.filter((creature) => !owned[creature.id] && !creature.secret);
  if (!pool.length) {
    toast('Every scoutable puffle is already in your book. Only the secret combinations are left.', '📖');
    return;
  }
  const season = puffleBookSeason();
  const weights = pool.map((creature) => {
    const tier = window.PUFFLE_BOOK.tierByKey[creature.tier];
    const familyBoost = (creature.family === 'seasonal' && season.boost ? 3 : 1)
      * (creature.holidayMonth && creature.holidayMonth === new Date().getMonth() + 1 ? 4 : 1)
      * (Number(creature.scoutBoost) || 1);
    return Math.max(0.05, Number(tier && tier.chance) || 0.1) * familyBoost;
  });
  const total = weights.reduce((sum, value) => sum + value, 0);
  let roll = Math.random() * total;
  let picked = pool[pool.length - 1];
  for (let i = 0; i < pool.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) { picked = pool[i]; break; }
  }
  store.scouts -= 1;
  PuffleBookStore.discover(picked.id);
  PuffleBookStore.save();
  puffleBookReveal(picked, 'scout');
  puffleBookRefreshHead();
}

function puffleBookDiscoverCombo(secretId) {
  const secret = window.PUFFLE_BOOK.secrets.find((row) => row.id === secretId);
  if (!secret) return;
  const store = PuffleBookStore.load();
  if (store.owned[secret.result]) return;
  const ready = secret.parents.every((id) => store.owned[id]);
  if (!ready) {
    toast('Both parents have to be in the book first.', '🔐');
    return;
  }
  PuffleBookStore.discover(secret.result, { at: PuffleBookStore.today() });
  if (!store.combos.includes(secret.id)) store.combos.push(secret.id);
  PuffleBookStore.save();
  const creature = window.PUFFLE_BOOK.byId[secret.result];
  puffleBookReveal(creature, 'secret');
  puffleBookRefreshHead();
}

function puffleBookFamilyWrapHTML() {
  if (pbState.mode === 'companions') return CompanionChapter.familyBarHTML();
  return pbState.mode === 'sprite' ? puffleBookSpriteFamilyBarHTML() : puffleBookFamilyBarHTML(pbState);
}

function puffleBookRefreshHead() {
  const head = document.querySelector('[data-pb-head]');
  if (head) head.innerHTML = puffleBookHeadHTML();
  const familyWrap = document.querySelector('[data-pb-family-wrap]');
  if (familyWrap) familyWrap.innerHTML = puffleBookFamilyWrapHTML();
  const body = document.querySelector('[data-pb-body]');
  if (body) body.innerHTML = puffleBookBodyHTML();
}

function openPuffleBook(mode) {
  if (mode === 'companions' || mode === 'sprite' || mode === 'book') pbState.mode = mode;
  PuffleBookStore.load();
  const markup = `<div class="sheet pb-sheet" onclick="event.stopPropagation()">
    <div class="pb-top">
      <div>
        <div class="pb-kicker">🫧 Sprite Hollow</div>
        <h2>Puffle &amp; Squishy Puffle Collection</h2>
        <p class="pb-lede">${window.PUFFLE_BOOK.families.length} Puffle Book families, twelve rarity tiers, classic colour, holiday and special type puffles, thirty-two original 3D Dimensional Pets, and the whole Sprite Puffles collection in one book — including Out of Time. Book puffles wear the round pom-pom art from in game; the 3D pets are modelled with layered light and shadow.</p>
      </div>
      <button class="icon-btn" data-close aria-label="Close">${icon('close')}</button>
    </div>
    <div data-pb-head>${puffleBookHeadHTML()}</div>
    <div data-pb-family-wrap>${puffleBookFamilyWrapHTML()}</div>
    <div class="pb-scroll" data-pb-body>${puffleBookBodyHTML()}</div>
  </div>`;
  const { overlay, close } = buildOverlay(markup, { dismissible: true, key: 'puffle-book' });
  overlay.querySelector('[data-close]')?.addEventListener('click', close);
  /* The sheet stops propagation so a tap inside it cannot dismiss the dialog.
     Bind the controls to the sheet itself, below that stop. */
  const root = overlay.querySelector('.pb-sheet') || overlay;

  root.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const mode = target.closest('[data-pb-mode]');
    if (mode) {
      const nextMode = mode.dataset.pbMode;
      pbState.mode = nextMode === 'sprite' || nextMode === 'companions' ? nextMode : 'book';
      if (pbState.mode === 'sprite') puffleBookEnsureSpritePuffles();
      puffleBookRefreshHead();
      return;
    }
    if (typeof CompanionChapter !== 'undefined' && CompanionChapter.handleAction(target)) return;
    const spriteOpen = target.closest('[data-pb-sprite-open]');
    if (spriteOpen) {
      const row = window.SPRITE_PUFFLES && window.SPRITE_PUFFLES.byId[spriteOpen.dataset.pbSpriteOpen];
      if (row) puffleBookOpenSpriteDetail(row);
      return;
    }
    const spriteFamily = target.closest('[data-pb-sprite-family]');
    if (spriteFamily) {
      pbSpriteState.family = spriteFamily.dataset.pbSpriteFamily;
      pbSpriteState.limit = 60;
      puffleBookRefreshHead();
      return;
    }
    const spriteCollection = target.closest('[data-pb-sprite-collection]');
    if (spriteCollection) {
      pbSpriteState.collection = spriteCollection.dataset.pbSpriteCollection;
      pbSpriteState.family = 'all';
      pbSpriteState.limit = 60;
      puffleBookRefreshHead();
      return;
    }
    const spriteStatus = target.closest('[data-pb-sprite-status]');
    if (spriteStatus) {
      pbSpriteState.status = spriteStatus.dataset.pbSpriteStatus;
      pbSpriteState.limit = 60;
      puffleBookRefreshHead();
      return;
    }
    if (target.closest('[data-pb-sprite-more]')) {
      pbSpriteState.limit += 60;
      puffleBookRefreshHead();
      return;
    }
    const open = target.closest('[data-pb-open]');
    if (open) { openPuffleDetail(open.dataset.pbOpen); return; }
    const family = target.closest('[data-pb-family]');
    if (family) {
      pbState.family = family.dataset.pbFamily;
      pbState.limit = 48;
      puffleBookRefreshHead();
      return;
    }
    const collection = target.closest('[data-pb-collection]');
    if (collection) {
      pbState.collection = collection.dataset.pbCollection;
      pbState.family = 'all';
      pbState.limit = 48;
      puffleBookRefreshHead();
      return;
    }
    const status = target.closest('[data-pb-status]');
    if (status) {
      pbState.status = status.dataset.pbStatus;
      pbState.limit = 48;
      puffleBookRefreshHead();
      return;
    }
    if (target.closest('[data-pb-more]')) {
      pbState.limit += 48;
      puffleBookRefreshHead();
      return;
    }
    const claim = target.closest('[data-pb-sprite-claim]');
    if (claim) {
      const index = Number(claim.dataset.pbSpriteClaim);
      const result = SpriteBookRewards.claim(index, puffleBookSpriteOwnedCount());
      if (result.ok) {
        toast(`Reward claimed: ${result.reward.title} · 🪙 ${result.reward.coins}.`, '🎁');
        if (typeof Sfx !== 'undefined' && Sfx.win) Sfx.win();
      } else if (result.reason === 'locked') {
        toast('Find more Sprite Puffles to open this reward.', '🌀');
      } else if (result.reason === 'claimed') {
        toast('That reward is already in your purse.', '🎁');
      }
      puffleBookRefreshHead();
      return;
    }
    if (target.closest('[data-pb-sprite-clear]')) {
      pbSpriteState.collection = 'all';
      pbSpriteState.family = 'all';
      pbSpriteState.rarity = 'all';
      pbSpriteState.status = 'all';
      pbSpriteState.query = '';
      pbSpriteState.limit = 60;
      puffleBookRefreshHead();
      return;
    }
    if (target.closest('[data-pb-scout]')) { puffleBookScout(); return; }
    const combo = target.closest('[data-pb-combo]');
    if (combo) { puffleBookDiscoverCombo(combo.dataset.pbCombo); return; }
  });

  root.addEventListener('input', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (target.matches('[data-pb-search]')) {
      pbState.query = target.value;
      pbState.limit = 48;
      const body = root.querySelector('[data-pb-body]');
      if (body) body.innerHTML = puffleBookBodyHTML();
    }
    if (target.matches('[data-pb-sprite-search]')) {
      pbSpriteState.query = target.value;
      pbSpriteState.limit = 60;
      const body = root.querySelector('[data-pb-body]');
      if (body) body.innerHTML = puffleBookSpriteBodyHTML();
    }
  });

  root.addEventListener('change', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    if (target.matches('[data-pb-sort]')) { pbState.sort = target.value; puffleBookRefreshHead(); }
    if (target.matches('[data-pb-tier]')) { pbState.tier = target.value; pbState.limit = 48; puffleBookRefreshHead(); }
    if (target.matches('[data-pb-sprite-sort]')) { pbSpriteState.sort = target.value; puffleBookRefreshHead(); }
    if (target.matches('[data-pb-sprite-rarity]')) { pbSpriteState.rarity = target.value; pbSpriteState.limit = 60; puffleBookRefreshHead(); }
  });

  return { overlay, close };
}

/* ---- detail sheet ------------------------------------------------------- */

function puffleBookSkinPickerHTML(custom) {
  const skins = window.PUFFLE_SKINS || [];
  if (!skins.length) return '';
  const active = (custom && custom.skin) || 'none';
  return `<div class="pb-skin-row" role="group" aria-label="Fur skin">
    <span class="pb-skin-label">Fur skin</span>
    <div class="pb-skin-swatches">
      <button class="pb-skin${active === 'none' ? ' is-on' : ''}" type="button" data-pb-skin="none"><i class="pb-skin-none" aria-hidden="true">✦</i><small>None</small></button>
      ${skins.map((skin) => `<button class="pb-skin${active === skin.key ? ' is-on' : ''}" type="button" data-pb-skin="${skin.key}" title="${esc(skin.blurb)}" style="--pb-skin-accent:${skin.accent}"><i style="background-image:url('${skin.src}')" aria-hidden="true"></i><small>${esc(skin.name)}</small></button>`).join('')}
    </div>
  </div>`;
}

function puffleBookCustomOptionsHTML(row, creature) {
  const book = window.PUFFLE_BOOK;
  const custom = row.custom || {};
  const rows = Object.entries(book.custom).map(([key, options]) => {
    const current = custom[key] || options[0][0];
    return `<label class="pb-custom-row"><span>${pbCustomLabel(key)}</span>
      <select data-pb-custom="${key}" aria-label="${esc(pbCustomLabel(key))}">
        ${options.map(([value, label]) => `<option value="${value}"${value === current ? ' selected' : ''}>${esc(label)}</option>`).join('')}
      </select></label>`;
  }).join('');
  const color = custom.bodyColor || (creature && creature.body) || '';
  const accent = custom.accentColor || (creature && creature.accent) || '';
  return `<div class="pb-custom">
    <div class="pb-section-head"><div><div class="pb-kicker">🎨 Personaliser</div><h3>Make it yours</h3></div><button class="btn btn-sm btn-ghost" type="button" data-pb-randomise>🎲 Randomise</button></div>
    <div class="pb-custom-colors">
      <label><span>Body colour</span><input type="color" data-pb-color="bodyColor" value="${esc(color || '#ffb7d5')}"><button class="pb-mini" type="button" data-pb-color-reset="bodyColor">Auto</button></label>
      <label><span>Accent colour</span><input type="color" data-pb-color="accentColor" value="${esc(accent || BRAND.gold)}"><button class="pb-mini" type="button" data-pb-color-reset="accentColor">Auto</button></label>
    </div>
    ${puffleBookSkinPickerHTML(custom)}
    <div class="pb-custom-grid">${rows}</div>
    <button class="btn btn-soft btn-sm" type="button" data-pb-reset-look>Reset look</button>
  </div>`;
}

function pbCustomLabel(key) {
  const labels = {
    body: 'Body shape', size: 'Body size', pattern: 'Pattern', eyes: 'Eyes', brows: 'Eyebrows',
    mouth: 'Mouth', expression: 'Expression', wings: 'Wings', horns: 'Horns', ears: 'Ears',
    tail: 'Tail', hat: 'Hat', glasses: 'Glasses', bow: 'Bows', jewelry: 'Jewellery',
    clothing: 'Clothing', effect: 'Special effect', particles: 'Particles', animation: 'Animation style',
  };
  return labels[key] || key;
}

function openPuffleDetail(id) {
  const creature = window.PUFFLE_BOOK.byId[id];
  if (!creature) return;
  let animation = 'idle';
  const markup = `<div class="sheet pb-sheet pb-detail-sheet" onclick="event.stopPropagation()">
    <div class="pb-top">
      <button class="icon-btn" data-pb-back aria-label="Back to the book">←</button>
      <div class="pb-detail-title"><div class="pb-kicker">${esc(creature.familyName)}</div><h2>${esc(creature.name)}</h2></div>
      <button class="icon-btn" data-close aria-label="Close">${icon('close')}</button>
    </div>
    <div class="pb-scroll" data-pb-detail>${puffleBookDetailHTML(creature, animation)}</div>
  </div>`;
  const { overlay, close } = buildOverlay(markup, {
    dismissible: true,
    key: 'puffle-detail',
    /* Evolving, renaming or favouriting here should be reflected on the
       collection cards behind the detail sheet. */
    onClose: () => { if (document.querySelector('[data-pb-body]')) puffleBookRefreshHead(); },
  });
  overlay.querySelector('[data-close]')?.addEventListener('click', close);
  overlay.querySelector('[data-pb-back]')?.addEventListener('click', close);
  const sheet = overlay.querySelector('.pb-detail-sheet') || overlay;

  const repaint = () => {
    const body = overlay.querySelector('[data-pb-detail]');
    if (body) body.innerHTML = puffleBookDetailHTML(creature, animation);
  };

  function currentRow() {
    return PuffleBookStore.record(id);
  }

  function setCustom(patch) {
    const row = currentRow();
    if (!row) return;
    PuffleBookStore.update(id, { custom: { ...(row.custom || {}), ...patch } });
    repaint();
  }

  sheet.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const anim = target.closest('[data-pb-anim]');
    if (anim) { animation = anim.dataset.pbAnim; repaint(); return; }
    if (target.closest('[data-pb-fav]')) {
      const row = currentRow();
      if (!row) return;
      PuffleBookStore.update(id, { favorite: !row.favorite });
      repaint();
      if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
      return;
    }
    if (target.closest('[data-pb-feed]')) {
      const row = currentRow();
      if (!row) return;
      PuffleBookStore.update(id, { bond: (row.bond || 0) + 1, fed: (row.fed || 0) + 1 });
      repaint();
      toast(`${esc(creature.name)} loved that snack.`, '🍡');
      return;
    }
    if (target.closest('[data-pb-play]')) {
      const row = currentRow();
      if (!row) return;
      PuffleBookStore.update(id, { bond: (row.bond || 0) + 1, played: (row.played || 0) + 1 });
      animation = 'play';
      repaint();
      if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
      return;
    }
    if (target.closest('[data-pb-pet]')) {
      const row = currentRow();
      if (!row) return;
      PuffleBookStore.update(id, { bond: (row.bond || 0) + 1 });
      animation = 'squash';
      repaint();
      return;
    }
    if (target.closest('[data-pb-evolve]')) {
      const row = currentRow();
      if (!row) return;
      const { index, next } = puffleBookStageOf(row);
      if (!next) { toast(`${esc(creature.name)} is already a Legendary Puffle.`, '🌟'); return; }
      if ((row.bond || 0) < next.need) { toast(`Bond ${row.bond || 0}/${next.need}. Feed, play and pet a little more.`, '💗'); return; }
      PuffleBookStore.update(id, { stage: index + 1 });
      animation = 'excited';
      repaint();
      toast(`${esc(creature.name)} evolved into a ${next.name}!`, '✨');
      if (typeof Sfx !== 'undefined' && Sfx.win) Sfx.win();
      return;
    }
    if (target.closest('[data-pb-randomise]')) {
      if (!currentRow()) return;
      const custom = {};
      Object.entries(window.PUFFLE_BOOK.custom).forEach(([key, options]) => {
        const pool = options.filter(([value]) => value !== 'auto' && value !== 'none');
        custom[key] = pool.length ? pool[Math.floor(Math.random() * pool.length)][0] : options[0][0];
      });
      custom.size = ['small', 'normal', 'big'][Math.floor(Math.random() * 3)];
      PuffleBookStore.update(id, { custom });
      repaint();
      return;
    }
    if (target.closest('[data-pb-reset-look]')) {
      if (!currentRow()) return;
      PuffleBookStore.update(id, { custom: {} });
      repaint();
      return;
    }
    const skin = target.closest('[data-pb-skin]');
    if (skin) {
      const row = currentRow();
      if (!row) return;
      const custom = { ...(row.custom || {}) };
      const key = skin.dataset.pbSkin;
      if (key === 'none') delete custom.skin;
      else custom.skin = key;
      PuffleBookStore.update(id, { custom });
      repaint();
      return;
    }
    const resetColor = target.closest('[data-pb-color-reset]');
    if (resetColor) {
      const row = currentRow();
      if (!row) return;
      const custom = { ...(row.custom || {}) };
      delete custom[resetColor.dataset.pbColorReset];
      PuffleBookStore.update(id, { custom });
      repaint();
    }
  });

  sheet.addEventListener('change', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    if (target instanceof HTMLInputElement && target.matches('[data-pb-color]')) {
      repaint();
      return;
    }
    if (target.matches('[data-pb-custom]')) {
      setCustom({ [target.dataset.pbCustom]: target.value });
    }
    if (target.matches('[data-pb-name]')) {
      PuffleBookStore.update(id, { nickname: target.value.slice(0, 24) });
    }
  });

  sheet.addEventListener('input', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (target.matches('[data-pb-color]')) {
      /* Repainting while the picker is open would close it. Store the colour
         live, then repaint once the picker commits on change. */
      const row = currentRow();
      if (!row) return;
      PuffleBookStore.update(id, { custom: { ...(row.custom || {}), [target.dataset.pbColor]: target.value } });
    }
    if (target.matches('[data-pb-name]')) {
      const row = PuffleBookStore.record(id);
      if (row) PuffleBookStore.update(id, { nickname: target.value.slice(0, 24) });
    }
  });

  return { overlay, close };
}

function puffleBookDetailHTML(creature, animation) {
  const row = PuffleBookStore.record(creature.id);
  const book = window.PUFFLE_BOOK;
  const tier = book.tierByKey[creature.tier] || {};
  if (!row) {
    const secret = !!creature.secret;
    return `<div class="pb-detail pb-locked-detail" style="--pb-glow:${tier.color || '#8f7bff'}">
      <div class="pb-detail-hero">
        <div class="pb-detail-art pb-detail-art-locked">${window.PuffleBookArt.lockedSVG(creature)}</div>
        <div class="pb-detail-copy">
          <div class="pb-detail-tags">${puffleBookTierChip(creature)}<span class="pb-chip-static">${esc(creature.collectionIcon || '')} ${esc(creature.collectionName || '')}</span><span class="pb-chip-static">${esc(creature.familyIcon)} ${esc(creature.familyName)}</span><span class="pb-chip-static">${esc(creature.type)}</span></div>
          <h3>${secret ? '???' : esc(creature.name)}</h3>
          <p class="pb-detail-lore">${secret ? `A Hidden puffle. ${esc(creature.hint || 'Two puffles have to meet before this one appears.')}` : 'Not yet discovered. Scout the Hollow and it may wander into your book.'}</p>
          <div class="pb-ability"><span>${esc(creature.ability.icon)}</span><div><b>${esc(creature.ability.name)}</b><small>${esc(creature.ability.desc)}</small></div></div>
          <p class="pb-note">${secret ? 'Find both parents in this book and the secret combination opens.' : 'Its family, tier and personality are recorded here. The artwork appears when it is found.'}</p>
        </div>
      </div>
    </div>`;
  }
  const stageInfo = puffleBookStageOf(row);
  const next = stageInfo.next;
  const bond = Number(row.bond) || 0;
  const need = next ? next.need : 0;
  const progress = next ? Math.min(100, Math.round((bond / Math.max(1, need)) * 100)) : 100;
  const displayName = row.nickname ? row.nickname : creature.name;
  const fav = !!row.favorite;
  return `<div class="pb-detail" style="--pb-glow:${tier.color || '#8f7bff'}">
    <div class="pb-detail-hero">
      <div class="pb-detail-art" data-pb-pet>${window.PuffleBookArt.svg(creature, { stage: stageInfo.index, custom: row.custom, animation, still: false })}</div>
      <div class="pb-detail-copy">
        <div class="pb-detail-tags">${puffleBookTierChip(creature)}<span class="pb-chip-static">${esc(creature.collectionIcon || '')} ${esc(creature.collectionName || '')}</span><span class="pb-chip-static">${esc(creature.familyIcon)} ${esc(creature.familyName)}</span><span class="pb-chip-static">${esc(creature.type)}</span></div>
        <h3>${esc(displayName)}</h3>
        <p class="pb-detail-lore">${esc(creature.lore)}</p>
        <p class="pb-personality">${esc(creature.personality)}</p>
        <div class="pb-ability"><span>${esc(creature.ability.icon)}</span><div><b>${esc(creature.ability.name)}</b><small>${esc(creature.ability.desc)}</small></div></div>
        <div class="pb-detail-facts">
          <span><b>Tier</b>${esc(tier.name || creature.tierName)} · ${tier.stars || 1}★</span>
          <span><b>Squish</b>${esc((book.textures.find((t) => t.key === creature.texture) || {}).name || creature.texture)}</span>
          <span><b>Found</b>${esc(row.at || 'today')}</span>
          <span><b>Stage</b>${esc(stageInfo.stage.name)}</span>
          ${creature.pet3d ? '<span><b>Model</b>🧊 3D Dimensional</span>' : ''}
        </div>
      </div>
    </div>
    <div class="pb-care">
      <div class="pb-care-bar"><span>Bond ${bond}${next ? ` / ${need}` : ' · maxed'}</span><i style="width:${progress}%"></i></div>
      <div class="pb-actions">
        <button class="btn btn-sm btn-soft" type="button" data-pb-feed>🍡 Feed</button>
        <button class="btn btn-sm btn-soft" type="button" data-pb-play>🎾 Play</button>
        <button class="btn btn-sm btn-soft" type="button" data-pb-pet>🫳 Pet</button>
        <button class="btn btn-sm ${fav ? 'btn-gold' : 'btn-ghost'}" type="button" data-pb-fav>${fav ? '💖 Favourite' : '🤍 Favourite'}</button>
        <button class="btn btn-sm btn-primary" type="button" data-pb-evolve ${next && bond >= next.need ? '' : 'disabled'}>${next ? `✨ Evolve to ${next.short}` : '🌟 Legendary'}</button>
      </div>
      <p class="pb-note">${next ? `Evolve at ${need} bond to unlock the ${next.name} look. ${esc(next.blurb)}` : 'This puffle has reached its final form. Every stage look stays in the book.'}</p>
      <label class="pb-name-row"><span>Name your puffle</span><input type="text" maxlength="24" data-pb-name value="${esc(row.nickname || '')}" placeholder="${esc(creature.name)}" aria-label="Puffle nickname"></label>
    </div>
    <div class="pb-stage-row" role="group" aria-label="Animation">
      ${[['idle', 'Idle'], ['walk', 'Walk'], ['run', 'Run'], ['jump', 'Jump'], ['sleep', 'Sleep'], ['dance', 'Dance'], ['eat', 'Eat'], ['play', 'Play'], ['excited', 'Excited'], ['surprised', 'Surprised'], ['angry', 'Angry'], ['pet', 'Petted'], ['squash', 'Squish'], ['wobble', 'Wobble']].map(([key, label]) => `<button class="pb-anim${animation === key ? ' is-on' : ''}" type="button" data-pb-anim="${key}">${label}</button>`).join('')}
    </div>
    ${puffleBookCareProfileHTML(creature, bond)}
    ${puffleBookCustomOptionsHTML(row, creature)}
  </div>`;
}

function puffleBookCareProfileHTML(creature, bond) {
  if (!creature || (!creature.personalities && !creature.skills && !creature.affection)) return '';
  const personalities = creature.personalities || [];
  const skills = creature.skills || [];
  const likes = creature.likes || [];
  const dislikes = creature.dislikes || [];
  const foods = creature.foods || [];
  const toys = creature.toys || [];
  const affection = creature.affection || [];
  const rainbow = creature.rainbow || [];
  return `<section class="pb-care-profile" aria-label="Care profile">
    <div class="pb-section-head"><div><div class="pb-kicker">💗 Care profile</div><h3>How this puffle loves</h3></div>${rainbow.length ? `<span class="pb-rainbow" style="--pb-rainbow:${rainbow.join(',')}" title="Family rainbow palette"><i></i><small>Family rainbow</small></span>` : ''}</div>
    <div class="pb-personality-chips">${personalities.map((row) => `<span>${esc(row)}</span>`).join('')}</div>
    <div class="pb-care-columns">
      <div class="pb-care-block"><b>Skills</b>${skills.map((skill) => `<div class="pb-skill"><span>${esc(skill.icon || '✨')}</span><div><strong>${esc(skill.name)}</strong><small>${esc(skill.desc)}</small></div></div>`).join('')}</div>
      <div class="pb-care-block"><b>Favourite foods</b><div class="pb-chip-row">${foods.map((row) => `<span class="pb-like">${esc(row)}</span>`).join('')}</div><b>Favourite toys</b><div class="pb-chip-row">${toys.map((row) => `<span class="pb-toy">${esc(row)}</span>`).join('')}</div></div>
      <div class="pb-care-block"><b>Likes</b><div class="pb-chip-row">${likes.map((row) => `<span class="pb-like">💚 ${esc(row)}</span>`).join('')}</div><b>Dislikes</b><div class="pb-chip-row">${dislikes.map((row) => `<span class="pb-dislike">💢 ${esc(row)}</span>`).join('')}</div></div>
    </div>
    <div class="pb-affection"><b>Affection levels</b><div class="pb-affection-ladder">${affection.map((level) => `<div class="pb-affection-level${Number(bond) >= Number(level.need) ? ' is-on' : ''}"><span>${esc(level.level)}</span><div><strong>${esc(level.name)}</strong><small>${esc(level.gift)}</small></div><em>${Number(level.need) ? `${level.need} bond` : 'Start'}</em></div>`).join('')}</div></div>
  </section>`;
}

window.openPuffleBook = openPuffleBook;
window.openPuffleDetail = openPuffleDetail;
window.puffleBookVariantPattern = puffleBookVariantPattern;
window.PB_SPRITE_VARIANT_PATTERN = PB_SPRITE_VARIANT_PATTERN;
window.SpriteBookRewards = SpriteBookRewards;
window.PB_SPRITE_TRACK = PB_SPRITE_TRACK;
