/* Companion Puffles chapter of the Puffle Book.

   The bonded wild-pet family lives here: Extraction in the hollow
   (burrows, hollow logs, reed beds), raising the young ones Extraction
   brings home, and the Glitch Nest — a fizzy clearing event where a
   young + fully raised pair play the Static Duet and both leave
   Mastered. The hollow's own SpriteHollow creatures stay strays; this
   chapter is the bonded line only, and every page here is a collection
   page of the game's Puffle Book.

   All rules live in src/data-companion-puffles.js (CompanionPuffles +
   CompanionPuffleStore); this file is rendering and taps only. */

const cpState = {
  encounter: null,
  notice: '',
  finish: 'all',
};

function cpEsc(value) {
  return typeof esc === 'function' ? esc(value) : String(value == null ? '' : value);
}

/* One true Puffle face, identical on every companion: the face never
   changes with finish — finishes tint the fur only (DESIGN.md §7).
   Paige's glasses and the Mastered crown are proper accessories that
   sit ON the body, the two add-ons the design allows. */
function cpPuffSVG(companionKey, record) {
  const C = window.CompanionPuffles;
  const parsed = C.parseKey(companionKey);
  if (!parsed) return '';
  const fur = C.furColor(parsed.type, parsed.finish);
  const gid = `cp-${companionKey}${record && record.mastered ? '-m' : ''}`;
  const gradient = (parsed.finish.id === 'galaxy' || parsed.finish.id === 'infinite')
    ? `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${fur}"/><stop offset="1" stop-color="${parsed.type.accent}"/></linearGradient></defs>`
    : '';
  const fill = gradient ? `url(#${gid})` : fur;
  const glasses = parsed.type.id === 'paige'
    ? '<g fill="none" stroke="#3A3F4A" stroke-width="2"><circle cx="38" cy="42" r="9"/><circle cx="62" cy="42" r="9"/><path d="M47 42h6"/></g>'
    : '';
  const crown = record && record.mastered
    ? '<path d="M32 14l6 8 12-10 12 10 6-8-3 14H35z" fill="#FFD94D" stroke="#D9A92B" stroke-width="1.5"/>'
    : '';
  return `<svg viewBox="0 0 100 100" class="cp-puff" role="img" aria-label="${cpEsc(C.displayName(companionKey))}">${gradient}`
    + `<circle cx="50" cy="56" r="36" fill="${fill}"/>`
    + '<circle cx="38" cy="50" r="7" fill="#FFFFFF"/><circle cx="62" cy="50" r="7" fill="#FFFFFF"/>'
    + '<circle cx="38" cy="51" r="3.4" fill="#26221F"/><circle cx="62" cy="51" r="3.4" fill="#26221F"/>'
    + '<path d="M43 66q7 6 14 0" fill="none" stroke="#26221F" stroke-width="2.4" stroke-linecap="round"/>'
    + glasses + crown + '</svg>';
}

const CompanionChapter = {
  headHTML() {
    const C = window.CompanionPuffles;
    const store = CompanionPuffleStore.load();
    const counts = CompanionPuffleStore.counts();
    return `<div class="pb-progress-card">
    <div class="pb-progress-top">
      <div class="pb-ring" style="--pb-pct:${counts.percent}"><span>${counts.percent}%</span></div>
      <div class="pb-progress-copy">
        <b>${counts.owned} of ${counts.total} Companion Puffles bonded</b>
        <span>${counts.mastered} Mastered at the Glitch Nest · ${store.duets} Static Duet${store.duets === 1 ? '' : 's'} played · ${store.sparkleTreats} sparkle treats found</span>
        <span class="pb-season">🐾 Companions are the bonded line — the hollow's own creatures stay strays</span>
      </div>
    </div>
    <p class="cp-lede">Wild Companion Puffles hide in burrows, hollow logs and reed beds. Spot the signs, coax one out with its favourite treat — never rush, rushing makes it bolt — and extract it safely home. Young ones feed the Glitch Nest: raise a companion to full bond, bring a young one of the same type and finish, and the pair duet their way to Mastered. It never costs anything and never takes a puffle away.</p>
  </div>`;
  },

  familyBarHTML() {
    const C = window.CompanionPuffles;
    const store = CompanionPuffleStore.load();
    const ownedOf = (finishId) => C.KEYS.filter((companionKey) => {
      const parsed = C.parseKey(companionKey);
      return parsed && parsed.finish.id === finishId && store.owned[companionKey];
    }).length;
    return `<div class="pb-family-bar" role="group" aria-label="Filter by companion finish">
    <button class="pb-family${cpState.finish === 'all' ? ' is-on' : ''}" type="button" data-cp-finish="all"><span class="pb-family-icon">✦</span><b>All</b><small>${CompanionPuffleStore.counts().owned}/${C.KEYS.length}</small></button>
    ${C.FINISHES.map((finish) => `<button class="pb-family${cpState.finish === finish.id ? ' is-on' : ''}" type="button" data-cp-finish="${finish.id}"><span class="pb-family-icon">🐾</span><b>${cpEsc(finish.label)}</b><small>${ownedOf(finish.id)}/20</small></button>`).join('')}
  </div>`;
  },

  encounterHTML() {
    const C = window.CompanionPuffles;
    const enc = cpState.encounter;
    if (!enc) {
      return `<div class="cp-spots">${C.HIDING_SPOTS.map((spot) => `
      <button class="btn btn-soft cp-spot" type="button" data-cp-action="search" data-spot="${spot.id}">${spot.icon} Search the ${cpEsc(spot.name.toLowerCase())}</button>`).join('')}
    </div>`;
    }
    const parsed = C.parseKey(enc.key);
    const spot = C.spotById(enc.spot);
    const name = C.displayName(enc.key);
    return `<div class="cp-encounter">
    <div class="cp-encounter-art">${cpPuffSVG(enc.key, null)}</div>
    <div class="cp-encounter-copy">
      <b>${cpEsc(name)} is hiding here</b>
      <span>You spotted the signs — ${cpEsc(spot.signs)}. It watches you from the ${cpEsc(spot.name.toLowerCase().replace(/s$/, ''))}, ${enc.calm >= C.CALM_NEEDED ? 'calm and ready to trust you' : 'still wary'}.</span>
      <span class="cp-calm">Calm ${'●'.repeat(enc.calm)}${'○'.repeat(Math.max(0, C.CALM_NEEDED - enc.calm))} · favourite treat: ${cpEsc(parsed.type.treat)}</span>
      <div class="cp-actions">
        <button class="btn btn-sm btn-soft" type="button" data-cp-action="step" data-step="calm">🐢 Approach slowly</button>
        <button class="btn btn-sm btn-soft" type="button" data-cp-action="step" data-step="treat-favourite">🍬 Offer ${cpEsc(parsed.type.treat)}</button>
        <button class="btn btn-sm btn-soft" type="button" data-cp-action="step" data-step="treat-wrong">🫐 Offer mixed berries</button>
        <button class="btn btn-sm btn-soft" type="button" data-cp-action="step" data-step="rush">💨 Rush in</button>
        <button class="btn btn-sm btn-gold" type="button" data-cp-action="step" data-step="extract" ${enc.calm >= C.CALM_NEEDED ? '' : 'disabled'}>🧺 Extract safely</button>
        <button class="btn btn-sm" type="button" data-cp-action="leave">Step back</button>
      </div>
    </div>
  </div>`;
  },

  nestHTML() {
    const C = window.CompanionPuffles;
    const store = CompanionPuffleStore.load();
    const ready = C.duetReadyKeys(store.owned);
    return `<div class="cp-nest">
    <div class="pb-section-head"><div><div class="pb-kicker">🌀 A fizzy clearing event</div><h3>The Glitch Nest</h3></div><span class="pb-count">${ready.length} duet${ready.length === 1 ? '' : 's'} ready</span></div>
    <p class="cp-nest-hint">${cpEsc(C.hintFor(store.owned))}</p>
    ${ready.map((companionKey) => `<div class="cp-duet-row"><span>${cpPuffSVG(companionKey, null)}</span><b>${cpEsc(C.displayName(companionKey))}</b><button class="btn btn-sm btn-gold" type="button" data-cp-action="duet" data-key="${companionKey}">🎵 Play the Static Duet</button></div>`).join('')}
  </div>`;
  },

  cardHTML(companionKey) {
    const C = window.CompanionPuffles;
    const parsed = C.parseKey(companionKey);
    const record = CompanionPuffleStore.record(companionKey);
    const name = C.displayName(companionKey);
    if (!record) {
      return `<div class="cp-card is-wild"><div class="cp-card-art">${cpPuffSVG(companionKey, null)}</div>
      <b>${cpEsc(name)}</b><span class="cp-card-sub">Still wild · ${cpEsc(parsed.type.helpsWith)}</span>
      <span class="cp-card-note">Hides in ${parsed.type.spots.map((spotId) => cpEsc((C.spotById(spotId) || {}).name || spotId)).join(' & ')} · loves ${cpEsc(parsed.type.treat)}</span></div>`;
    }
    const stage = record.mastered ? '👑 Mastered'
      : record.hasRaised ? (C.isFullyRaised(record.bond) ? 'Fully raised' : `Raising · bond ${record.bond}/100`)
        : 'Young and newly bonded';
    return `<div class="cp-card${record.mastered ? ' is-mastered' : ''}"><div class="cp-card-art">${cpPuffSVG(companionKey, record)}</div>
    <b>${cpEsc(name)}${record.mastered ? ' · Mastered' : ''}</b>
    <span class="cp-card-sub">${stage}${record.young ? ` · ${record.young} young waiting` : ''}</span>
    ${record.hasRaised ? `<span class="cp-bond"><i style="width:${record.bond}%"></i></span>` : ''}
    <div class="cp-actions">
      ${!record.hasRaised && record.young ? `<button class="btn btn-sm btn-gold" type="button" data-cp-action="raise" data-key="${companionKey}">💗 Raise this young one</button>` : ''}
      ${record.hasRaised && !C.isFullyRaised(record.bond) ? `<button class="btn btn-sm btn-soft" type="button" data-cp-action="play" data-key="${companionKey}">🎾 Play (+10 bond)</button><button class="btn btn-sm btn-soft" type="button" data-cp-action="feed" data-key="${companionKey}">🍬 ${cpEsc(parsed.type.treat)} (+15 bond)</button>` : ''}
      ${CompanionPuffleStore.canDuet(companionKey) ? `<button class="btn btn-sm btn-gold" type="button" data-cp-action="duet" data-key="${companionKey}">🎵 Duet at the Nest</button>` : ''}
    </div></div>`;
  },

  bodyHTML() {
    const C = window.CompanionPuffles;
    const rows = C.KEYS.filter((companionKey) => cpState.finish === 'all' || C.parseKey(companionKey).finish.id === cpState.finish);
    return `${cpState.notice ? `<div class="cp-notice">${cpEsc(cpState.notice)}</div>` : ''}
  <div class="pb-section-head"><div><div class="pb-kicker">🔎 Extraction</div><h3>Search the hollow</h3></div><span class="pb-count">coax, don't grab</span></div>
  ${this.encounterHTML()}
  ${this.nestHTML()}
  <div class="pb-section-head"><div><div class="pb-kicker">📖 Companion pages</div><h3>The bonded family</h3></div><span class="pb-count">${rows.length} pages</span></div>
  <div class="cp-grid">${rows.map((companionKey) => this.cardHTML(companionKey)).join('')}</div>`;
  },

  refresh() {
    if (typeof puffleBookRefreshHead === 'function') puffleBookRefreshHead();
  },

  handleAction(target) {
    const C = window.CompanionPuffles;
    const finishChip = target.closest('[data-cp-finish]');
    if (finishChip) {
      cpState.finish = finishChip.dataset.cpFinish || 'all';
      this.refresh();
      return true;
    }
    const button = target.closest('[data-cp-action]');
    if (!button) return false;
    const action = button.dataset.cpAction;
    if (action === 'search') {
      cpState.encounter = C.makeEncounter(Math.random, button.dataset.spot);
      const parsed = C.parseKey(cpState.encounter.key);
      cpState.notice = `Signs spotted in the ${(C.spotById(cpState.encounter.spot) || {}).name || 'hollow'}… something ${parsed ? cpEsc(parsed.type.name) : ''}-shaped is hiding there.`;
    } else if (action === 'leave') {
      cpState.encounter = null;
      cpState.notice = 'You step back and let the hollow settle.';
    } else if (action === 'step' && cpState.encounter) {
      const enc = cpState.encounter;
      const name = C.displayName(enc.key);
      const events = C.stepEncounter(enc, button.dataset.step, Math.random);
      if (events.includes('bolted')) {
        cpState.notice = `💨 The ${name} bolted! A startled puffle dives back into hiding — it may reappear later.`;
        cpState.encounter = null;
      } else if (events.includes('extracted')) {
        CompanionPuffleStore.recordExtraction(enc.key, enc.spot);
        cpState.notice = `🧺 Extracted safely! The young ${name} hopped into your carry basket and its page opened in the book.`;
        cpState.encounter = null;
      } else if (events.includes('not-calm')) {
        cpState.notice = `The ${name} is not calm enough yet — coax it a little more first.`;
      } else if (events.includes('ready')) {
        cpState.notice = `The ${name} trusts you. Extract safely when you're ready.`;
      } else {
        cpState.notice = `The ${name} settles a little. Slow and kind wins.`;
      }
    } else if (action === 'raise') {
      CompanionPuffleStore.startRaising(button.dataset.key);
      cpState.notice = `💗 You begin raising a young ${C.displayName(button.dataset.key)} — play and treats grow its bond.`;
    } else if (action === 'play') {
      CompanionPuffleStore.addBond(button.dataset.key, 10);
      cpState.notice = '';
    } else if (action === 'feed') {
      CompanionPuffleStore.addBond(button.dataset.key, 15);
      cpState.notice = '';
    } else if (action === 'duet') {
      const row = CompanionPuffleStore.performDuet(button.dataset.key);
      cpState.notice = row
        ? `🎵 Static Duet! The young one and the raised one hopped in rhythm while the static built — BOTH ${C.displayName(button.dataset.key)} came out Mastered, crowned in light, and their sparkle found bonus treats. 👑`
        : cpState.notice;
    } else {
      return false;
    }
    this.refresh();
    return true;
  },
};
