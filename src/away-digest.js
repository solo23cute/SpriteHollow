/* "While you were away".

   A returning session is answered by exactly one simulation tick, capped at
   four hours, and that tick is the whole truth about the gap: needs drain, an
   at-home sprite tucks coins away, a care streak becomes impossible to
   continue, an egg may be warm enough to hatch. So this digest does not replay
   the clock a second time — it snapshots the Hollow before that tick and
   reports the difference, which is what the bars now show.

   It appears once, on the mount right after that tick, and never on a fresh
   Hollow or a quick reload: a fifteen-minute threshold keeps refreshes quiet. */

const AWAY_MIN_SECONDS = 15 * 60;
const AWAY_LOST_MIN = 3;
const AWAY_NEEDS = [
  { key: 'hunger', label: 'Food' },
  { key: 'energy', label: 'Rest' },
  { key: 'joy', label: 'Joy' },
  { key: 'clean', label: 'Clean' },
];

/* The digest the offline tick left for the next mount. Not saved: it describes
   one visit, and a reload starts a new one. */
let pendingAwayDigest = null;

function awayCount(value) {
  return String(Math.max(0, Math.round(Number(value) || 0)));
}

function awaySpanText(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.round((total % 3600) / 60);
  if (hours >= 1) return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
  if (minutes >= 1) return `${minutes}m`;
  return 'a moment';
}

/* Eggs become hatchable at full warmth; the nest and the roster both read the
   same field. */
function awayReadyEggs() {
  const list = typeof eggs === 'function'
    ? eggs()
    : (Array.isArray(state.sprites) ? state.sprites.filter((s) => s && s.stage === 'egg') : []);
  return list.filter((egg) => egg && (Number(egg.hatch) || 0) >= 100);
}

/* Called before an offline tick pays out the gap: the bars, streaks, tucked-away
   coins and hatch progress as the player last saw them. */
function captureAwaySnapshot() {
  const sprites = {};
  (Array.isArray(state.sprites) ? state.sprites : []).forEach((s) => {
    if (!s || !s.id) return;
    sprites[s.id] = {
      needs: AWAY_NEEDS.reduce((out, row) => {
        out[row.key] = Number((s.needs || {})[row.key]) || 0;
        return out;
      }, {}),
      careStreak: Math.max(0, Number(s.careStreak) || 0),
      careStreakDay: typeof s.careStreakDay === 'string' && s.careStreakDay ? s.careStreakDay : null,
      homeCoins: Math.max(0, Number(s.homeCoins) || 0),
    };
  });
  return {
    sprites,
    coins: Math.max(0, Number(state.coins) || 0),
    readyEggs: awayReadyEggs().map((egg) => egg.id),
  };
}

/* What the gap cost, read as before-minus-now. A sprite the hotel or a house was
   looking after comes out with no lost care at all, which is the point of
   leaving it there; it simply does not appear in the list. */
function buildAwayDigest(before, seconds) {
  if (!before || !(Number(seconds) >= AWAY_MIN_SECONDS)) return null;
  const today = typeof careDayKey === 'function' ? careDayKey() : '';
  const yesterday = typeof careDayKey === 'function' ? careDayKey(Date.now() - 86400000) : '';
  const care = [];
  Object.keys(before.sprites).forEach((id) => {
    const saved = before.sprites[id];
    const s = typeof findSprite === 'function' ? findSprite(id) : null;
    if (!s || s.stage === 'egg') return;
    const drops = [];
    AWAY_NEEDS.forEach((row) => {
      const lost = Math.round(saved.needs[row.key] - (Number((s.needs || {})[row.key]) || 0));
      if (lost >= AWAY_LOST_MIN) drops.push({ label: row.label, lost });
    });
    /* A streak only continues on the day after the last care day, so a last care
       day older than yesterday is already broken — it does not need the next
       feed to discover that. */
    const broke = saved.careStreak >= 2 && !!saved.careStreakDay
      && saved.careStreakDay !== today && saved.careStreakDay !== yesterday;
    if (!drops.length && !broke) return;
    care.push({
      id,
      name: typeof displayName === 'function' ? displayName(s) : id,
      drops,
      broke,
      streak: saved.careStreak,
      total: drops.reduce((sum, row) => sum + row.lost, 0),
    });
  });
  care.sort((a, b) => (b.total - a.total) || (Number(b.broke) - Number(a.broke)));

  let hotelCoins = 0;
  Object.keys(before.sprites).forEach((id) => {
    const s = typeof findSprite === 'function' ? findSprite(id) : null;
    if (!s) return;
    hotelCoins += Math.max(0, Math.floor((Number(s.homeCoins) || 0) - before.sprites[id].homeCoins));
  });
  const coins = Math.max(0, Math.floor((Number(state.coins) || 0) - before.coins));
  const ready = awayReadyEggs();
  const fresh = ready.filter((egg) => before.readyEggs.indexOf(egg.id) < 0);

  const digest = {
    seconds: Math.round(Number(seconds) || 0),
    care,
    hotelCoins,
    coins,
    eggs: ready.length,
    newEggs: fresh.length,
    eggNames: fresh.slice(0, 3).map((egg) => (typeof displayName === 'function' ? displayName(egg) : egg.id)),
    worst: care.find((row) => row.total > 0) || care[0] || null,
  };
  digest.worthShowing = !!care.length || hotelCoins > 0 || coins > 0 || ready.length > 0;
  return digest;
}

/* The boot tick can land before or after the shell mounts, so the digest waits
   for a mounted Hollow rather than assuming either order. Only the first
   offline tick of a page starts the watch: a long hidden tab later must not
   throw a card over whatever the player is doing. */
let awayWatcherStarted = false;

function awayMountReady() {
  if (typeof document === 'undefined') return false;
  const app = document.getElementById('app');
  return !!(app && app.children.length && !app.querySelector('.boot-screen'));
}

function watchForAwayMount(attempt = 0) {
  if (!pendingAwayDigest) return;
  if (awayMountReady()) {
    showAwayDigest();
    return;
  }
  if (attempt < 80) setTimeout(() => watchForAwayMount(attempt + 1), 100);
}

function finishAwayDigest(before, seconds) {
  const digest = buildAwayDigest(before, seconds);
  if (!digest || !digest.worthShowing) return digest;
  pendingAwayDigest = digest;
  if (!awayWatcherStarted) {
    awayWatcherStarted = true;
    setTimeout(() => watchForAwayMount(), 0);
  }
  return digest;
}

/* The cheapest food that moves the hunger bar the furthest per coin, so a
   one-tap repair is always something the purse can actually pay for. */
function awayRepairMeal(s) {
  if (typeof FOODS === 'undefined') return null;
  const purse = Math.max(0, Number(state.coins) || 0);
  const meals = Object.keys(FOODS)
    .map((key) => FOODS[key])
    .filter((food) => food && food.price > 0 && food.price <= purse && (Number(food.hunger) || 0) > 0);
  meals.sort((a, b) => (b.hunger / b.price) - (a.hunger / a.price));
  if (meals.length) return meals[0];
  return Object.keys(FOODS).map((key) => FOODS[key]).find((food) => food && food.price === 0 && (Number(food.hunger) || 0) > 0) || null;
}

function awayRepair(id) {
  const s = typeof findSprite === 'function' ? findSprite(id) : null;
  if (!s || typeof Actions === 'undefined') return null;
  const meal = awayRepairMeal(s);
  if (meal && (Number((s.needs || {}).hunger) || 0) < 95) {
    const fed = Actions.feed(id, meal.id);
    if (fed && fed.ok) return fed;
  }
  /* Full, out of coins, or no food at all: a pet is free and still lifts joy. */
  return typeof Actions.pet === 'function' ? Actions.pet(id) : null;
}

function awayDigestHTML(digest) {
  const worst = digest.worst;
  const rows = digest.care.slice(0, 4).map((row) => {
    const drops = row.drops.length
      ? row.drops.map((drop) => `<span class="away-drop">${esc(drop.label)} <b>−${drop.lost}</b></span>`).join('')
      : '<span class="away-drop is-steady">care held</span>';
    return `<li class="away-row${worst && row.id === worst.id ? ' is-worst' : ''}">
      <div class="away-row-head"><b>${esc(row.name)}</b>${worst && row.id === worst.id ? '<span class="away-tag">worst off</span>' : ''}</div>
      <div class="away-drops">${drops}</div>
      ${row.broke ? `<div class="away-streak">🔥 ${row.streak}-day care streak broke</div>` : ''}
    </li>`;
  }).join('');
  const more = digest.care.length > 4
    ? `<p class="away-more">…and ${digest.care.length - 4} more sprite${digest.care.length - 4 === 1 ? '' : 's'}.</p>`
    : '';
  const coins = [];
  if (digest.hotelCoins) coins.push(`🏨 <b>${awayCount(digest.hotelCoins)}</b> hotel coins tucked away`);
  if (digest.coins) coins.push(`🪙 <b>${awayCount(digest.coins)}</b> coins earned`);
  const eggs = digest.eggs
    ? `<p class="away-line">🥚 <b>${digest.eggs}</b> egg${digest.eggs === 1 ? '' : 's'} ready to hatch${digest.eggNames.length ? ` · ${digest.eggNames.map((name) => esc(name)).join(', ')}` : ''}</p>`
    : '';
  return `<div class="away-card" role="document">
    <p class="away-kicker">While you were away · ${esc(awaySpanText(digest.seconds))}</p>
    <h2 class="away-title">${digest.care.length ? 'The Hollow kept going' : 'Everyone was looked after'}</h2>
    ${rows ? `<ul class="away-list">${rows}</ul>${more}` : `<p class="away-line">No sprite lost care — the hotel and the houses covered for you.</p>`}
    ${coins.length ? `<p class="away-line">${coins.join(' · ')}</p>` : ''}
    ${eggs}
    <div class="away-actions">
      ${worst ? `<button class="btn btn-primary" type="button" data-away-repair="${esc(worst.id)}">Repair ${esc(worst.name)}</button>` : ''}
      <button class="btn" type="button" data-away-close>Back to the Hollow</button>
    </div>
  </div>`;
}

/* Shown from the boot path only: a mid-session tick after a long hidden tab
   should not throw a dialog over whatever the player is doing. */
function showAwayDigest() {
  const digest = pendingAwayDigest;
  pendingAwayDigest = null;
  if (!digest || !digest.worthShowing) return null;
  const app = typeof document !== 'undefined' ? document.getElementById('app') : null;
  if (!app) return null;
  const wrap = document.createElement('div');
  wrap.className = 'away-digest';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-label', 'While you were away');
  wrap.innerHTML = awayDigestHTML(digest);
  app.appendChild(wrap);
  const close = () => wrap.remove();
  wrap.addEventListener('click', (event) => { if (event.target === wrap) close(); });
  wrap.querySelector('[data-away-close]')?.addEventListener('click', () => {
    if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
    close();
  });
  const repair = wrap.querySelector('[data-away-repair]');
  if (repair) {
    repair.addEventListener('click', () => {
      const id = repair.getAttribute('data-away-repair');
      const s = typeof findSprite === 'function' ? findSprite(id) : null;
      close();
      awayRepair(id);
      if (s && typeof toast === 'function') toast(`${displayName(s)} got a little care.`, '💚');
    });
  }
  return wrap;
}

if (typeof window !== 'undefined') {
  window.captureAwaySnapshot = captureAwaySnapshot;
  window.buildAwayDigest = buildAwayDigest;
  window.finishAwayDigest = finishAwayDigest;
  window.showAwayDigest = showAwayDigest;
  window.awayRepair = awayRepair;
}
