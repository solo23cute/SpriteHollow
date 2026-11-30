/* The Duel Hall: the daily deck check-in, the six houses and the golden table.
   Opens from the Hollow chip and the Play hub; both call openDuelHall(), which
   the boot stub loads lazily from this chunk. */

const DUEL_STARTER_HOUSE = 'gilded';

function duelState() {
  if (!state.duel || typeof state.duel !== 'object') {
    state.duel = { day: '', decks: [DUEL_STARTER_HOUSE], selected: DUEL_STARTER_HOUSE, theme: 'gold', tier: 'common' };
  }
  const duel = state.duel;
  const decks = Array.isArray(duel.decks) ? duel.decks.filter((id) => duelHouse(id)) : [];
  if (!decks.includes(DUEL_STARTER_HOUSE)) decks.unshift(DUEL_STARTER_HOUSE);
  duel.decks = Array.from(new Set(decks));
  if (!duelHouse(duel.selected) || !duel.decks.includes(duel.selected)) duel.selected = duel.decks[0];
  if (!DUEL_THEMES[duel.theme]) duel.theme = 'gold';
  if (typeof RARITY_SPEC === 'undefined' || !RARITY_SPEC[duel.tier]) duel.tier = 'common';
  duel.day = typeof duel.day === 'string' ? duel.day : '';
  return duel;
}

function duelTopPuffleLevel() {
  return (state.sprites || []).reduce((max, sprite) => (
    sprite && sprite.stage !== 'egg' ? Math.max(max, Number(sprite.level) || 1) : max
  ), 1);
}

function duelClaimDaily() {
  const duel = duelState();
  const today = dayKey();
  if (duel.day === today) return { ok: false, reason: 'claimed' };
  const houseId = duelDailyHouse();
  const fresh = !duel.decks.includes(houseId);
  duel.day = today;
  if (fresh) duel.decks.push(houseId);
  duel.selected = houseId;
  saveState();
  return { ok: true, fresh, house: duelHouse(houseId) };
}

function openDuelHall() {
  const duel = duelState();
  const keeperLevel = typeof keeperProgress === 'function' ? keeperProgress().level : 1;
  const today = dayKey();
  const claimed = duel.day === today;
  const daily = duelHouse(duelDailyHouse());

  const { overlay, close } = openSheet({
    title: '⚔️ Duel Hall',
    sub: `Keeper Lv ${keeperLevel} · strongest puffle Lv ${duelTopPuffleLevel()} · one free deck a day.`,
    body: '<div data-duel-body></div>',
    key: 'duel-hall',
  });
  const body = overlay.querySelector('[data-duel-body]');

  function paint() {
    const claimedNow = duel.day === today;
    const theme = DUEL_THEMES[duel.theme];
    const deck = duelDeckFor(duel.selected, duel.tier) || duelDeckFor(DUEL_STARTER_HOUSE, 'common');
    const selectedOwned = duel.decks.includes(duel.selected);
    body.innerHTML = `<div class="duel-hall" style="--duel-a:${theme.a};--duel-b:${theme.b}">
      <div class="duel-gold-panel">
        <span class="duel-crest" aria-hidden="true">♛</span>
        <div class="duel-gold-copy">
          <div class="eyebrow">Daily deck check-in</div>
          <b>${claimedNow ? 'Today’s deck is in your collection' : `${daily.icon} ${esc(daily.name)} is on the table`}</b>
          <p class="tiny muted">One random house a day. Every collected house can be duelled at every rarity tier.</p>
        </div>
        <button class="btn btn-gold btn-sm" data-duel-claim ${claimedNow ? 'disabled' : ''}>${claimedNow ? '✓ Claimed' : 'Claim deck'}</button>
      </div>

      <div class="duel-controls">
        <label class="duel-tier">Tier
          <select data-duel-tier>${duelTierOptions().map((key) => `<option value="${key}" ${key === duel.tier ? 'selected' : ''}>${esc((RARITY_SPEC[key] || {}).name || key)}</option>`).join('')}</select>
        </label>
        <div class="duel-themes" role="group" aria-label="Hall colours">
          ${Object.entries(DUEL_THEMES).map(([key, value]) => `<button class="duel-swatch ${duel.theme === key ? 'is-on' : ''}" type="button" data-duel-theme="${key}" style="--sw-a:${value.a};--sw-b:${value.b}" aria-label="${esc(value.name)} hall" aria-pressed="${duel.theme === key}"></button>`).join('')}
        </div>
      </div>

      <div class="duel-house-grid">
        ${DUEL_HOUSES.map((house) => {
          const owned = duel.decks.includes(house.id);
          const tierName = (RARITY_SPEC[duel.tier] || {}).name || duel.tier;
          return `<button class="duel-house ${duel.selected === house.id ? 'is-selected' : ''} ${owned ? 'is-owned' : 'is-locked'}" type="button" data-duel-house="${house.id}" aria-pressed="${duel.selected === house.id}">
            <span class="duel-house-icon" style="--house-a:${house.colors[0]};--house-b:${house.colors[1]}">${house.icon}</span>
            <b>${esc(tierName)} ${esc(house.name)}</b>
            <span class="duel-house-meta">${DUEL_ELEMENT_NAMES[house.element]}${house.secret ? ' · secret house' : ''}</span>
            <small>${esc(house.lore)}</small>
            <span class="duel-house-own">${owned ? '✓ collected' : '🔒 claim a daily deck'}</span>
          </button>`;
        }).join('')}
      </div>

      <button class="btn btn-gold btn-block duel-start" data-duel-start ${selectedOwned ? '' : 'disabled'}>${selectedOwned ? `Duel with ${esc(deck.name)}` : 'Collect this house to duel it'}</button>
      <p class="tiny muted duel-footnote">Best of three. Ember beats Frost, Frost beats Tide, Tide beats Ember. The table colour is yours; the rules are not.</p>
    </div>`;
  }

  body.addEventListener('click', (event) => {
    const claim = event.target.closest('[data-duel-claim]');
    if (claim) {
      const result = duelClaimDaily();
      if (!result.ok) {
        toast('Today’s deck is already claimed. Come back tomorrow.', '🃏');
        return;
      }
      Sfx.win();
      toast(result.fresh
        ? `${result.house.icon} ${result.house.name} joined your decks.`
        : `${result.house.icon} ${result.house.name} was already collected — today’s draw is a duplicate.`, '🃏');
      paint();
      return;
    }
    const theme = event.target.closest('[data-duel-theme]');
    if (theme) {
      duel.theme = theme.dataset.duelTheme;
      saveState();
      Sfx.click();
      paint();
      return;
    }
    const house = event.target.closest('[data-duel-house]');
    if (house) {
      duel.selected = house.dataset.duelHouse;
      saveState();
      Sfx.click();
      paint();
      return;
    }
    if (event.target.closest('[data-duel-start]')) {
      const deck = duelDeckFor(duel.selected, duel.tier);
      if (!deck || !duel.decks.includes(duel.selected)) return;
      Sfx.click();
      close();
      setTimeout(() => openCardDuelGame(deck), 60);
    }
  });

  body.addEventListener('change', (event) => {
    if (!event.target.matches('[data-duel-tier]')) return;
    duel.tier = event.target.value;
    saveState();
    paint();
  });

  paint();
}
