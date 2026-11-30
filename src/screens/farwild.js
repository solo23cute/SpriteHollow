/* Farwild screen: one sheet that charts sectors, lands on planets, surveys
   them, studies their life, forages a real ingredient and tastes a dish. */

let farwildSheet = null;

function farwildPlanetProgress(planet, seen) {
  const ids = farwildPlanetIds(planet);
  return { seen: ids.filter((id) => seen.has(id)).length, total: ids.length };
}

function farwildBossHTML(saved) {
  const boss = Farwild.boss();
  const progress = boss.progress;
  const chips = [
    `🛬 ${progress.landed}/${boss.requirement.landed} landed`,
    `🐾 ${progress.studied}/${boss.requirement.studied} studied`,
    `🍲 ${progress.tasted}/${boss.requirement.tasted} tasted`,
  ].map((label) => `<span class="chip">${label}</span>`).join(' ');
  return `<div class="card" style="padding:12px;border-left:4px solid var(--gold);margin-top:10px">
    <div style="display:flex;gap:10px;align-items:flex-start">
      <div style="font-size:26px;line-height:1">${boss.icon}</div>
      <div style="flex:1;min-width:0"><b style="display:block">${esc(boss.name)}</b>
        <span class="tiny muted">Sector boss · ${boss.planetIcon} ${esc(boss.planet)}</span>
        <span class="tiny muted" style="display:block">${esc(boss.blurb)}</span></div>
      ${boss.defeated ? '<span class="chip">✅ cleared</span>' : `<span class="chip">+${boss.reward.coins} 🪙</span>`}
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${chips}</div>
    ${boss.defeated
      ? '<p class="tiny muted" style="margin:8px 0 0">The sector remembers. Chart onward when you are ready.</p>'
      : `<button class="btn btn-sm btn-gold" type="button" data-fw-boss ${progress.ready ? '' : 'disabled'} style="margin-top:8px">${progress.ready ? `👑 Face the boss · +${boss.reward.coins} coins` : 'Scout the requirements first'}</button>`}
  </div>`;
}

function farwildRanchHTML(planets, seen, saved) {
  const pens = Array.isArray(saved.pens) ? saved.pens : [];
  const penSet = new Set(pens);
  const rows = [];
  const used = new Set();
  planets.forEach((planet) => {
    planet.life.forEach((row) => {
      if (!seen.has(`life:${row.key}`)) return;
      const key = `${planet.seed}:${row.key}`;
      if (used.has(key)) return;
      used.add(key);
      rows.push({ planet, row, key });
    });
  });
  /* A pen from another sector still needs a Release control; otherwise the
     fourth slot could be filled by a species this screen cannot show. */
  pens.forEach((key) => {
    if (used.has(key)) return;
    const [seedRaw, species] = key.split(':');
    const planet = farwildPlanet(Number(seedRaw));
    const row = planet.life.find((lifeRow) => lifeRow.key === species);
    if (!row) return;
    used.add(key);
    rows.push({ planet, row, key });
  });
  const buttons = rows.slice(0, 14).map(({ planet, row, key }) => {
    const penned = penSet.has(key);
    return `<div style="display:flex;align-items:center;gap:8px;margin-top:5px">
      <span style="flex:1;min-width:0" class="tiny">${row.icon} <b>${esc(row.name)}</b> <span class="muted">· ${planet.icon} ${esc(planet.name)}</span></span>
      <button class="btn btn-sm ${penned ? 'btn-ghost' : 'btn-soft'}" type="button" data-fw-${penned ? 'unpen' : 'pen'}="${key}">${penned ? 'Release' : 'Pen'}</button>
    </div>`;
  }).join('');
  return `<div class="card" style="padding:12px;margin-top:10px">
    <div class="between" style="gap:8px;flex-wrap:wrap"><b>🏠 Ranch pens · ${pens.length}/${FARWILD_PEN_CAP}</b><span class="chip">🌾 forage +${Math.floor(pens.length / 2)}</span></div>
    <p class="tiny muted" style="margin:6px 0 0">Every two penned species add one extra unit to a Farwild forage. Pens keep the species key, never a copy of the world.</p>
    ${buttons || '<p class="tiny muted" style="margin:6px 0 0">Study a species on a landed planet to offer it a pen.</p>'}
  </div>`;
}

function farwildBeekeepingHTML(planets, saved, today) {
  const apiaries = planets.filter((planet) => saved.landed.includes(planet.seed) && farwildPlanetHasHive(planet));
  const ready = apiaries.filter((planet) => saved.hives[planet.seed] !== today);
  const buttons = ready.slice(0, 4).map((planet) => `<button class="btn btn-sm btn-soft" type="button" data-fw-bees="${planet.seed}">🐝 ${planet.icon} ${esc(planet.name)} · +1 honey</button>`).join(' ');
  return `<div class="card" style="padding:12px;margin-top:10px">
    <div class="between" style="gap:8px;flex-wrap:wrap"><b>🐝 Apiaries</b><span class="chip">${apiaries.length} hive${apiaries.length === 1 ? '' : 's'} in sector</span></div>
    <p class="tiny muted" style="margin:6px 0 0">Planets with Pollinator or Swarm life can be tended once a day for real honey. ${FARWILD_HIVE_COINS} coins and ${FARWILD_HIVE_XP} XP per tending.</p>
    ${buttons || `<p class="tiny muted" style="margin:6px 0 0">${apiaries.length ? 'Every apiary here has been tended today.' : 'Land on a planet with Pollinator or Swarm life to open an apiary.'}</p>`}
  </div>`;
}

function farwildCodexHTML(saved) {
  const status = Farwild.codex();
  const next = status.next ? `${status.next.at} discoveries · +${status.next.coins} coins` : 'all milestones claimed';
  const ready = status.claimable.length;
  return `<div class="card" style="padding:12px;margin-top:10px">
    <div class="between" style="gap:8px;flex-wrap:wrap"><b>🎁 Codex rewards</b><span class="chip">${status.claimed}/${FARWILD_CODEX_REWARDS.length} claimed</span></div>
    <p class="tiny muted" style="margin:6px 0 0">Next: ${esc(next)}.</p>
    <button class="btn btn-sm btn-soft" type="button" data-fw-codex ${ready ? '' : 'disabled'} style="margin-top:7px">${ready ? `Claim ${ready} reward${ready === 1 ? '' : 's'}` : 'No reward ready'}</button>
  </div>`;
}

async function farwildShare(text, title) {
  try {
    if (typeof navigator !== 'undefined' && navigator.share) {
      await navigator.share({ title, text });
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      if (typeof toast === 'function') toast('Sector notes copied to the clipboard.', '📤');
      return;
    }
    if (typeof toast === 'function') toast(text, '🌌');
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    if (typeof toast === 'function') toast('Could not share that sector right now.', '📤');
  }
}

function farwildPlanetCard(planet, seen, pantry, rewardLeft, saved, today) {
  const landed = (state.farwild.landed || []).includes(planet.seed);
  const progress = farwildPlanetProgress(planet, seen);
  const bee = farwildPlanetHasHive(planet);
  const hiveToday = bee && saved.hives && saved.hives[planet.seed] === today;
  const life = planet.life.map((row) => {
    const studied = seen.has(`life:${row.key}`);
    return `<button class="chip" type="button" data-fw-study="${planet.seed}:${esc(row.key)}"
      title="${studied ? 'Recorded' : 'Study this species'} · ${esc(row.role)}"
      style="${studied ? 'border-color:var(--accent);' : ''}">${row.icon} ${esc(row.name)}${studied ? ' ✓' : ''}</button>`;
  }).join(' ');
  const crops = planet.crops.map((key) => {
    const food = FOODS[key] || { name: key, icon: '🍎' };
    const found = seen.has(`crop:${key}`);
    return `<span class="chip">${food.icon || '🍎'} ${esc(food.name || key)}${found ? ' ✓' : ''}</span>`;
  }).join(' ');
  const dishes = planet.dishes.map((dish) => {
    const food = FOODS[dish.foodKey] || { name: dish.foodKey, icon: '🍲' };
    const have = Number(pantry && pantry[dish.foodKey]) || 0;
    const found = seen.has(dish.id);
    return `<div style="display:flex;align-items:center;gap:8px;margin-top:6px">
      <span style="flex:1;min-width:0"><b class="tiny" style="display:block">${dish.icon} ${esc(dish.name)}${found ? ' ✓' : ''}</b>
      <span class="tiny muted">needs 1 ${esc(food.name || dish.foodKey)} · you have ${have}</span></span>
      <button class="btn btn-sm btn-soft" type="button" data-fw-taste="${planet.seed}:${dish.index}" ${have < 1 ? 'disabled' : ''}>Taste</button>
    </div>`;
  }).join('');

  const actions = landed
    ? `<div class="actions" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
        <button class="btn btn-sm btn-ghost" data-fw-survey="${planet.seed}">Survey · records biome, sky, culture, ruin</button>
        <button class="btn btn-sm btn-soft" data-fw-forage="${planet.seed}" ${state.farwild.forage[planet.seed] === today ? 'disabled' : ''}>Forage today</button>
        ${bee ? `<button class="btn btn-sm btn-soft" data-fw-bees="${planet.seed}" ${hiveToday ? 'disabled' : ''}>🐝 ${hiveToday ? 'Apiary tended' : 'Keep bees · +1 honey'}</button>` : ''}
        <button class="btn btn-sm btn-ghost" data-fw-share="${planet.seed}">📤 Share</button>
      </div>`
    : `<div class="actions" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
        <button class="btn btn-sm btn-gold" data-fw-land="${planet.seed}" title="${rewardLeft > 0 ? `New landings today: ${rewardLeft}` : 'Daily landing reward used'}">Land here${rewardLeft > 0 ? ` · +${FARWILD_LAND_COINS} 🪙` : ''}</button>
        <button class="btn btn-sm btn-ghost" data-fw-share="${planet.seed}">📤 Share</button>
      </div>`;

  return `<div class="card" style="padding:12px;border-left:4px solid ${planet.accent || 'var(--accent)'};margin-top:10px">
    <div style="display:flex;gap:10px;align-items:flex-start">
      <div style="font-size:30px;line-height:1">${planet.icon}</div>
      <div style="flex:1;min-width:0">
        <b style="display:block">${esc(planet.name)}</b>
        <span class="tiny muted">${planet.dimensionIcon} ${esc(planet.dimensionName)} · ${esc(planet.worldName)}${landed ? ' · landed' : ''}</span>
        <span class="tiny muted" style="display:block">${esc(planet.worldBlurb)}</span>
      </div>
      <span class="chip tiny">${progress.seen}/${progress.total}</span>
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
      <span class="chip">${planet.biomeIcon} ${esc(planet.biome)}</span>
      <span class="chip" title="First survey of a biome pays ${FARWILD_BIOME_COINS} coins and ${FARWILD_BIOME_XP} XP">${seen.has(`biome:${planet.scene}`) ? '🌿 biome filed' : `🌿 +${FARWILD_BIOME_COINS} first survey`}</span>
      <span class="chip">${planet.climateIcon} ${esc(planet.climateName)}</span>
      <span class="chip">${planet.weatherIcon} ${esc(planet.weatherName)}</span>
      <span class="chip">${seen.has(`cuisine:${planet.cuisine}`) ? '🍽️' : '❔'} ${esc(planet.cuisineName)}</span>
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
      ${seen.has(`culture:${planet.culture.key}`) ? `<span class="chip">🪶 ${esc(planet.culture.name)}</span>` : ''}
      ${seen.has(`ruin:${planet.ruin.key}`) ? `<span class="chip">🏚️ ${esc(planet.ruin.name)}</span>` : ''}
      ${landed ? '' : '<span class="tiny muted">Survey after landing to record the culture and the ruin.</span>'}
    </div>
    <div style="margin-top:8px"><span class="tiny muted">Life</span><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">${life}</div></div>
    <div style="margin-top:6px"><span class="tiny muted">Wild foods</span><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">${crops}</div></div>
    <div style="margin-top:6px"><span class="tiny muted">Local dishes${landed ? '' : ' · land to taste'}</span>${landed ? dishes : ''}</div>
    ${actions}
  </div>`;
}

function openFarwild(scrollTop = 0) {
  const saved = state.farwild;
  const seen = new Set(saved.discoveries || []);
  const rank = farwildRank((saved.discoveries || []).length);
  const planets = farwildSector(saved.seed, saved.sector, FARWILD_SECTOR_SIZE);
  const counts = farwildCounts();
  const pantry = state.inventory && state.inventory.foods ? state.inventory.foods : {};
  const rewardLeft = farwildLandRewardsLeft(saved);
  const today = farwildDayKey();
  const boss = farwildBossHTML(saved);
  const ranch = farwildRanchHTML(planets, seen, saved);
  const apiaries = farwildBeekeepingHTML(planets, saved, today);
  const codexRewards = farwildCodexHTML(saved);
  const recent = saved.discoveries.slice(-10).reverse()
    .map((id) => farwildDiscoveryDetail(id))
    .filter(Boolean)
    .map((row) => `<span class="chip">${row.icon} ${esc(row.label)}</span>`).join(' ');
  const codex = FARWILD_DISCOVERY_KINDS
    .map((row) => `<span class="chip" title="${esc(row.label)}">${row.icon} ${counts[row.key] || 0}</span>`)
    .join(' ');

  const body = `<div class="biome-summary">
      <span class="chip">${rank.icon} ${esc(rank.name)} · tier ${rank.tier}</span>
      <span class="chip">${counts.total} discoveries</span>
      <span class="chip">Sector ${saved.sector + 1}</span>
      ${rank.next ? `<span class="chip">${rank.remaining} to next rank</span>` : '<span class="chip">no ceiling</span>'}
    </div>
    <div class="actions" style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
      <button class="btn btn-soft" data-fw-chart>Chart next sector →</button>
      <button class="btn btn-ghost" data-fw-back ${saved.sector === 0 ? 'disabled' : ''}>← Previous sector</button>
      <button class="btn btn-ghost" data-fw-share-sector>📤 Share sector</button>
    </div>
    <p class="tiny muted" style="margin-top:10px">Every sector is generated from this save's seed, so the same seed always finds the same worlds. Land to make the planet the live Hollow scene, then survey it, study its species, forage its foods and taste its dishes. ${Object.keys(FARWILD_DIMENSIONS).length} dimensions · ${FARWILD_WORLD_KEYS.length} planet kinds · ${FARWILD_CUISINE_KEYS.length} cuisines · ${FARWILD_DISH_KINDS.length} dish styles.</p>
    <div class="section-title" style="margin-top:16px"><h2>Field journal</h2><span>Boss, pens, apiaries and codex rewards</span></div>
    ${boss}${ranch}${apiaries}${codexRewards}
    <div class="section-title" style="margin-top:16px"><h2>Sector planets</h2><span>${planets.length} worlds this sector</span></div>
    ${planets.map((planet) => farwildPlanetCard(planet, seen, pantry, rewardLeft, saved, today)).join('')}
    <div class="section-title" style="margin-top:16px"><h2>Codex</h2><span>IDs only, rebuilt on read</span></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${codex}</div>
    ${recent ? `<div class="tiny muted" style="margin-top:8px">Latest</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">${recent}</div>` : ''}
    <p class="tiny muted" style="margin-top:12px">Seed ${saved.seed} · sector ${saved.sector + 1} · charting never ends. The first ${FARWILD_LAND_DAILY} new landings each day pay ${FARWILD_LAND_COINS} coins and ${FARWILD_LAND_XP} Keeper XP; surveying and studying pay more.</p>`;

  farwildSheet = openSheet({
    title: '🌌 The Farwild',
    sub: `${Object.keys(FARWILD_DIMENSIONS).length} dimensions, ${FARWILD_WORLD_KEYS.length} kinds of world, and a new sector whenever you want one.`,
    body,
    onMount: (root) => {
      const sheet = root.querySelector('.sheet');
      if (sheet && scrollTop) sheet.scrollTop = scrollTop;
      /* The sheet itself stops propagation, so the delegated listener has to
         sit on the sheet rather than on the overlay above it. */
      (root.querySelector('.sheet') || root).addEventListener('click', (event) => {
        const hit = event.target.closest('[data-fw-land],[data-fw-survey],[data-fw-forage],[data-fw-study],[data-fw-taste],[data-fw-chart],[data-fw-back],[data-fw-bees],[data-fw-pen],[data-fw-unpen],[data-fw-boss],[data-fw-codex],[data-fw-share],[data-fw-share-sector]');
        if (!hit) return;
        event.preventDefault();
        if (hit.dataset.fwShare) {
          farwildShare(Farwild.shareText(Number(hit.dataset.fwShare)), 'A Farwild planet');
          return;
        }
        if (hit.hasAttribute('data-fw-share-sector')) {
          farwildShare(Farwild.sectorShareText(), 'A Farwild sector');
          return;
        }
        let result = null;
        if (hit.dataset.fwLand) result = Farwild.land(Number(hit.dataset.fwLand));
        else if (hit.dataset.fwSurvey) result = Farwild.survey(Number(hit.dataset.fwSurvey));
        else if (hit.dataset.fwForage) result = Farwild.forage(Number(hit.dataset.fwForage));
        else if (hit.dataset.fwStudy) {
          const [seed, species] = hit.dataset.fwStudy.split(':');
          result = Farwild.study(Number(seed), species);
        } else if (hit.dataset.fwTaste) {
          const [seed, index] = hit.dataset.fwTaste.split(':');
          result = Farwild.taste(Number(seed), Number(index));
        } else if (hit.dataset.fwBees) {
          result = Farwild.keepBees(Number(hit.dataset.fwBees));
        } else if (hit.dataset.fwPen) {
          const [seed, species] = hit.dataset.fwPen.split(':');
          result = Farwild.pen(Number(seed), species);
        } else if (hit.dataset.fwUnpen) {
          const [seed, species] = hit.dataset.fwUnpen.split(':');
          result = Farwild.unpen(Number(seed), species);
        } else if (hit.hasAttribute('data-fw-boss')) {
          result = Farwild.faceBoss();
        } else if (hit.hasAttribute('data-fw-codex')) {
          result = Farwild.claimCodex();
        } else if (hit.hasAttribute('data-fw-chart')) {
          result = Farwild.chart();
          if (result && result.ok && typeof toast === 'function') toast(`🌀 Sector ${result.sector + 1} charted.`, '🌌');
        } else if (hit.hasAttribute('data-fw-back')) {
          result = Farwild.back();
        }
        if (!result) return;
        if (result.ok === false) {
          const reasons = {
            land: 'Land on this planet first.',
            today: 'This planet has already fed you today.',
            food: `You need one ${(result.dish && FOODS[result.need] && FOODS[result.need].name) || result.need || 'ingredient'} in the pantry.`,
            species: 'That species is not on this planet.',
            study: 'Study that species before penning it.',
            penned: 'That species is already in a ranch pen.',
            cap: `The ranch has ${FARWILD_PEN_CAP} pens. Release one first.`,
            empty: 'That pen is already empty.',
            bees: 'This planet has no pollinator or swarm life to keep.',
            already: 'This sector boss is already cleared.',
            trial: 'The sector boss is still waiting on scouting.',
            none: 'No codex milestone is ready yet.',
            first: 'This is the first sector.',
          };
          const missing = result.progress && result.progress.need
            ? [
              result.progress.need.landed ? `${result.progress.need.landed} landing${result.progress.need.landed === 1 ? '' : 's'}` : '',
              result.progress.need.studied ? `${result.progress.need.studied} stud${result.progress.need.studied === 1 ? 'y' : 'ies'}` : '',
              result.progress.need.tasted ? `${result.progress.need.tasted} dish${result.progress.need.tasted === 1 ? '' : 'es'}` : '',
            ].filter(Boolean).join(', ')
            : '';
          if (typeof toast === 'function') toast(missing ? `The boss still needs ${missing}.` : (reasons[result.reason] || 'That did not work.'), '🌌');
          return;
        }
        if (typeof toast === 'function') {
          if (hit.dataset.fwLand) {
            const reward = result.coins ? ` · +${result.coins} coins, +${result.xp} XP` : (result.first ? ' · daily reward spent' : '');
            toast(`🪐 ${result.planet.name} ${result.first ? 'recorded' : 'landed'}${reward}.`, '🌌');
          } else if (result.found) {
            toast(`📜 ${result.found} new record${result.found === 1 ? '' : 's'} filed${result.biomeBonus ? ` · +${result.biomeBonus} biome bonus` : ''}.`, '🌌');
          } else if (hit.dataset.fwBees) {
            toast(`🐝 +1 ${result.food && result.food.name ? result.food.name : 'honey'} · +${result.coins} coins.`, '🌌');
          } else if (hit.dataset.fwPen || hit.dataset.fwUnpen) {
            toast(hit.dataset.fwPen ? '🏠 Species penned. Forage yield noted.' : '🏠 Pen released.', '🌌');
          } else if (hit.hasAttribute('data-fw-boss')) {
            toast(`👑 ${result.boss.name} falls · +${result.coins} coins, +${result.xp} XP.`, '🌌');
          } else if (hit.hasAttribute('data-fw-codex')) {
            toast(`🎁 ${result.claimed.length} codex reward${result.claimed.length === 1 ? '' : 's'} · +${result.coins} coins, +${result.xp} XP.`, '🌌');
          } else if (result.first) {
            toast('✓ New discovery recorded.', '🌌');
          }
        }
        /* closing is synchronous, so the replacement sheet is the only one left;
           keep its place unless the sector itself changed. */
        const current = farwildSheet && farwildSheet.overlay ? farwildSheet.overlay.querySelector('.sheet') : null;
        const keep = current ? current.scrollTop : 0;
        const reset = hit.hasAttribute('data-fw-chart') || hit.hasAttribute('data-fw-back');
        if (farwildSheet && farwildSheet.close) farwildSheet.close();
        openFarwild(reset ? 0 : keep);
      });
    },
  });
}

if (typeof window !== 'undefined') window.openFarwild = openFarwild;
