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
  const counts = PuffleBookStore.counts();
  const season = puffleBookSeason();
  const store = PuffleBookStore.load();
  return `<div class="pb-progress-card">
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
  family: 'all', tier: 'all', status: 'all', query: '', sort: 'number', limit: 48,
};

function puffleBookBodyHTML() {
  return `<div class="pb-section-head"><div><div class="pb-kicker">📖 The collection</div><h3>Every puffle in the book</h3></div><span class="pb-count">${window.PUFFLE_BOOK.families.length} families × ${window.PUFFLE_BOOK.tiers.length} tiers</span></div>${puffleBookGridHTML(pbState)}${puffleBookSecretHTML()}`;
}

function puffleBookReveal(creature, source) {
  const art = window.PuffleBookArt.svg(creature, { stage: 0, animation: 'excited', still: false });
  openModal({
    title: source === 'secret' ? '🔐 A secret puffle!' : '✨ A new puffle!',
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
    const familyBoost = creature.family === 'seasonal' && season.boost ? 3 : 1;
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

function puffleBookRefreshHead() {
  const head = document.querySelector('[data-pb-head]');
  if (head) head.innerHTML = puffleBookHeadHTML();
  const body = document.querySelector('[data-pb-body]');
  if (body) body.innerHTML = puffleBookBodyHTML();
}

function openPuffleBook() {
  PuffleBookStore.load();
  const markup = `<div class="sheet pb-sheet" onclick="event.stopPropagation()">
    <div class="pb-top">
      <div>
        <div class="pb-kicker">🫧 Sprite Hollow</div>
        <h2>Puffle &amp; Squishy Puffle Collection</h2>
        <p class="pb-lede">Twenty families, twelve rarity tiers, fourteen squishy textures. Every puffle is drawn from its own build — scout them, name them, squish them and grow them to Legendary.</p>
      </div>
      <button class="icon-btn" data-close aria-label="Close">${icon('close')}</button>
    </div>
    <div data-pb-head>${puffleBookHeadHTML()}</div>
    ${puffleBookFamilyBarHTML(pbState)}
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
    const open = target.closest('[data-pb-open]');
    if (open) { openPuffleDetail(open.dataset.pbOpen); return; }
    const family = target.closest('[data-pb-family]');
    if (family) {
      pbState.family = family.dataset.pbFamily;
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
    if (target.closest('[data-pb-scout]')) { puffleBookScout(); return; }
    const combo = target.closest('[data-pb-combo]');
    if (combo) { puffleBookDiscoverCombo(combo.dataset.pbCombo); return; }
  });

  root.addEventListener('input', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || !target.matches('[data-pb-search]')) return;
    pbState.query = target.value;
    pbState.limit = 48;
    const body = root.querySelector('[data-pb-body]');
    if (body) body.innerHTML = puffleBookBodyHTML();
  });

  root.addEventListener('change', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    if (target.matches('[data-pb-sort]')) { pbState.sort = target.value; puffleBookRefreshHead(); }
    if (target.matches('[data-pb-tier]')) { pbState.tier = target.value; pbState.limit = 48; puffleBookRefreshHead(); }
  });

  return { overlay, close };
}

/* ---- detail sheet ------------------------------------------------------- */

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
          <div class="pb-detail-tags">${puffleBookTierChip(creature)}<span class="pb-chip-static">${esc(creature.familyIcon)} ${esc(creature.familyName)}</span><span class="pb-chip-static">${esc(creature.type)}</span></div>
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
        <div class="pb-detail-tags">${puffleBookTierChip(creature)}<span class="pb-chip-static">${esc(creature.familyIcon)} ${esc(creature.familyName)}</span><span class="pb-chip-static">${esc(creature.type)}</span></div>
        <h3>${esc(displayName)}</h3>
        <p class="pb-detail-lore">${esc(creature.lore)}</p>
        <p class="pb-personality">${esc(creature.personality)}</p>
        <div class="pb-ability"><span>${esc(creature.ability.icon)}</span><div><b>${esc(creature.ability.name)}</b><small>${esc(creature.ability.desc)}</small></div></div>
        <div class="pb-detail-facts">
          <span><b>Tier</b>${esc(tier.name || creature.tierName)} · ${tier.stars || 1}★</span>
          <span><b>Squish</b>${esc((book.textures.find((t) => t.key === creature.texture) || {}).name || creature.texture)}</span>
          <span><b>Found</b>${esc(row.at || 'today')}</span>
          <span><b>Stage</b>${esc(stageInfo.stage.name)}</span>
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
    ${puffleBookCustomOptionsHTML(row, creature)}
  </div>`;
}

window.openPuffleBook = openPuffleBook;
window.openPuffleDetail = openPuffleDetail;
