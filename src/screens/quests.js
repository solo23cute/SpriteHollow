/* District quest cards, the Hollow quest tracker, guardian duels, and the
   guardian gallery that lets any biome host an unlimited run of challengers. */

function biomeQuestRewardText(step) {
  const reward = step.reward || {};
  return [
    `🪙 ${reward.coins || 0}`,
    reward.xp ? `✨ ${reward.xp} XP` : '',
    reward.bond ? `💗 +${reward.bond}` : '',
  ].filter(Boolean).join(' · ');
}

/* A region's leader speaks for its line: the greeting while it is open, the
   closing beat when the guardian falls. Empty for regions without a leader. */
function regionLeaderLine(sceneKey, beat = 'greet') {
  const leader = typeof voiceLeaderForScene === 'function' ? voiceLeaderForScene(sceneKey) : null;
  if (!leader) return '';
  const line = (leader.beats && (leader.beats[beat] || leader.beats.greet)) || '';
  return line ? `${leader.icon} ${leader.name}: “${line}”` : '';
}

/* The leader notices who is standing beside you: the active puffle's name and
   family fill the leader's companion line, so the roster is present in a region
   before any quest step is claimed. */
function leaderCompanionLine(sceneKey) {
  const leader = typeof voiceLeaderForScene === 'function' ? voiceLeaderForScene(sceneKey) : null;
  if (!leader || !leader.companion) return '';
  const s = typeof activeSprite === 'function' ? activeSprite() : null;
  if (!s || s.stage === 'egg') return '';
  const family = (typeof typeName === 'function' ? typeName(s) : '') || 'Puffle';
  const line = leader.companion
    .replace(/\{name\}/g, displayName(s))
    .replace(/\{family\}/g, family);
  return `${leader.icon} ${leader.name}: “${line}”`;
}

function seasonChargePanel() {
  if (typeof seasonChargeInfo !== 'function') return '';
  const info = seasonChargeInfo();
  const pct = Math.round(info.progress);
  const eggLine = `${info.eggs ? `${info.eggs} event egg${info.eggs === 1 ? '' : 's'} earned so far. ` : ''}Next event egg in ${info.next} charge${info.next === 1 ? '' : 's'}.`;
  return `<div class="card" style="padding:12px;margin-bottom:10px;border-color:rgba(255,209,102,.35);background:linear-gradient(135deg,rgba(255,209,102,.09),rgba(139,123,255,.05))">
    <div class="between"><b>⚡ Season Charge</b><span class="chip">${info.have}/${info.need}</span></div>
    <p class="tiny muted" style="margin:6px 0 7px;line-height:1.5">Each guardian win or completed district adds <b>1 charge</b>. Three charges hatch a random <b>event sprite egg</b> automatically. ${eggLine}</p>
    <div class="bar"><i style="width:${pct}%"></i></div>
  </div>`;
}

/* ---------------- the long game ---------------- */
/* The shared account track beside the district lines. Milestones are claims on
   a level already reached; the contract is an endless objective over counters
   the game already records. Nothing here spends a resource or resets progress. */
/* Three plots fed by garden seed drops or crops foraged in the Farwild. Each
   empty plot offers the seeds the player actually holds; a planted plot counts
   down and offers one harvest when it is ripe. The clock only repaints while
   something is growing. */
function farmInner() {
  if (typeof FARM_CROPS !== 'object' || typeof farmPlotInfo !== 'function') return '';
  const lg = typeof ensureLongGame === 'function' ? ensureLongGame() : (typeof state !== 'undefined' ? state.longGame : null);
  if (!lg || !lg.farm) return '';
  const drops = lg.drops || {};
  const now = Date.now();
  const stockOf = (key) => Math.max(0, Math.floor(Number(drops[key]) || 0));
  const foragedSeeds = [];
  if (typeof farmFarwildCrop === 'function' && typeof state !== 'undefined' && state.farwild) {
    const known = new Set((Array.isArray(state.farwild.discoveries) ? state.farwild.discoveries : [])
      .filter((id) => typeof id === 'string' && id.startsWith('crop:'))
      .map((id) => id.slice(5)));
    const foods = state.inventory && state.inventory.foods ? state.inventory.foods : {};
    Object.keys(foods).forEach((foodKey) => {
      const count = Math.max(0, Math.floor(Number(foods[foodKey]) || 0));
      const seedKey = typeof farmFarwildSeedKey === 'function' ? farmFarwildSeedKey(foodKey) : '';
      const crop = seedKey ? farmFarwildCrop(foodKey) : null;
      if (count && known.has(foodKey) && crop) foragedSeeds.push({ seedKey, crop, count });
    });
    foragedSeeds.sort((a, b) => a.crop.name.localeCompare(b.crop.name));
  }
  const plots = lg.farm.plots.map((plot, index) => {
    const info = farmPlotInfo(plot, now);
    if (info.state === 'empty') {
      const seeds = FARM_SEED_KEYS.map((key) => {
        const crop = FARM_CROPS[key];
        const stock = stockOf(key);
        return `<button class="btn btn-ghost btn-sm" data-farm-plant="${index}:${key}" ${stock ? '' : 'disabled'}>${crop.icon} ${esc(crop.name.replace(' Bed', ''))} · ${stock}</button>`;
      }).concat(foragedSeeds.map(({ seedKey, crop, count }) =>
        `<button class="btn btn-ghost btn-sm" data-farm-plant="${index}:${seedKey}" data-farm-foraged="1">${crop.icon} ${esc(crop.name.replace(' Bed', ''))} · ${count}</button>`,
      )).join('');
      return `<div class="card" style="padding:8px 9px;background:rgba(255,255,255,.02)">
        <div class="between"><b style="font-size:11.5px">🪴 Plot ${index + 1}</b><span class="tiny muted">empty</span></div>
        <div class="row" style="gap:4px;flex-wrap:wrap;margin-top:5px">${seeds}</div>
      </div>`;
    }
    const ready = info.state === 'ready';
    const clock = ready ? 'ready'
      : info.remainingMs >= 60000 ? `${Math.ceil(info.remainingMs / 60000)}m`
        : `${Math.max(1, Math.ceil(info.remainingMs / 1000))}s`;
    return `<div class="card" style="padding:8px 9px;background:rgba(255,255,255,.02)"${ready ? '' : ' data-farm-growing="1"'}>
      <div class="between"><b style="font-size:11.5px">${info.crop.icon} Plot ${index + 1}</b><span class="chip">${clock}</span></div>
      <span class="tiny muted">${esc(info.crop.name)}</span>
      <button class="btn ${ready ? 'btn-gold' : 'btn-ghost'} btn-sm btn-block" style="margin-top:5px" data-farm-harvest="${index}" ${ready ? '' : 'disabled'}>${ready ? 'Harvest' : 'Growing'}</button>
    </div>`;
  }).join('');
  const stock = FARM_SEED_KEYS.map((key) => `${FARM_CROPS[key].icon} ${stockOf(key)}`).join(' · ');
  const foragedStock = foragedSeeds.map(({ crop, count }) => `${crop.icon} ${count}`).join(' · ');
  return `<div style="margin-top:10px">
    <div class="between"><b style="font-size:12px">🌱 Garden</b><span class="tiny muted">3 timed plots</span></div>
    <p class="tiny muted" style="margin:5px 0 6px;line-height:1.5">Plant a seed drop, or a crop you foraged in the Farwild. Each plot ripens on its own timer and pays its harvest once.</p>
    <div class="row" style="gap:6px;flex-wrap:wrap">${plots}</div>
    <div class="tiny muted" style="margin-top:5px">Seed drops: ${stock}${foragedStock ? ` · Foraged: ${foragedStock}` : ''}</div>
  </div>`;
}

function longGameInner() {
  if (typeof longGameLevelInfo !== 'function' || typeof state === 'undefined') return '';
  const lg = typeof ensureLongGame === 'function' ? ensureLongGame() : state.longGame;
  if (!lg) return '';
  const info = longGameLevelInfo(state.stats);
  const title = longGameTitleFor(info.level);
  const pending = longGameUnclaimedMilestones(info.level, lg.claims);
  const contract = longGameContractProgress(lg.contract, state.stats);
  const collection = LONG_GAME_ITEMS.filter((item) => lg.discovered.includes(item.key));
  const nextMilestone = info.next === null ? null : longGameMilestoneFor(Math.floor(info.level / 10) * 10 + 10);
  const contractReward = contract ? `<span class="tiny muted">+${contract.reward.coins} 🪙 · +${contract.reward.drops} ${esc(longGameItem(contract.reward.item).name)}</span>` : '';
  const items = collection.length
    ? collection.map((item) => `<span class="chip" title="${esc(item.flavor)}">${item.icon} ${esc(item.name)}${lg.drops[item.key] ? ` ×${lg.drops[item.key]}` : ''}</span>`).join(' ')
    : '<span class="tiny muted">Games and care actions can find the first keepsake.</span>';
  return `<div class="between" style="align-items:baseline;gap:8px;flex-wrap:wrap">
      <b>🏅 Hollow Legacy · Collection mastery</b>
      <span class="chip">Mastery ${info.level.toLocaleString()} · ${esc(title.name)}</span>
    </div>
    <p class="tiny muted" style="margin:6px 0 7px;line-height:1.5"><b>Keeper Level is your player level.</b> This is collection mastery: it measures the whole Hollow's lifetime play and the keepsakes you find, tops out at ${info.cap.toLocaleString()}, and never replaces Keeper Level. ${pending.length ? `<b>${pending.length}</b> mastery milestone${pending.length === 1 ? '' : 's'} ready.` : nextMilestone ? `Next mastery milestone at ${nextMilestone.level.toLocaleString()}.` : 'Mastery cap reached.'}</p>
    <div class="bar"><i style="width:${Math.round(info.progress * 100)}%"></i></div>
    <div class="row" style="justify-content:space-between;gap:8px;margin-top:6px;flex-wrap:wrap">
      <span class="tiny muted">${info.xp.toLocaleString()} lifetime mastery score</span>
      ${pending.length ? '<button class="btn btn-gold btn-sm" data-long-claim>Claim ' + pending.length + ' mastery milestone' + (pending.length === 1 ? '' : 's') + '</button>' : ''}
    </div>
    ${contract ? `<div class="card" style="margin-top:10px;padding:10px 12px;background:rgba(255,255,255,.025)">
      <div class="between"><b>📜 Endless contract #${contract.seq + 1}</b><span class="chip">${contract.have}/${contract.need}</span></div>
      <p class="tiny" style="margin:5px 0 6px;line-height:1.5">${esc(contract.verb)} <b>${contract.need}</b> ${esc(contract.unit)}. Progress counts from this contract's start, so old play never finishes it early.</p>
      <div class="bar"><i style="width:${Math.round((contract.have / contract.need) * 100)}%"></i></div>
      <div class="row" style="justify-content:space-between;gap:8px;margin-top:7px;flex-wrap:wrap">
        ${contractReward}
        <button class="btn ${contract.ready ? 'btn-gold' : 'btn-ghost'} btn-sm" data-long-contract ${contract.ready ? '' : 'disabled'}>${contract.ready ? 'Claim contract' : 'In progress'}</button>
      </div>
    </div>` : ''}
    ${farmInner()}
    <p class="tiny muted" style="margin:9px 0 4px;line-height:1.5">Keepsakes found: <b>${collection.length}/${LONG_GAME_ITEMS.length}</b>. These same items stock the cooking, farming, pet and endgame shelves.</p>
    <div class="row" style="gap:5px;flex-wrap:wrap">${items}</div>`;
}

function longGamePanel() {
  return `<div class="card" data-long-game style="padding:12px;margin-bottom:10px;border-color:rgba(139,123,255,.35);background:linear-gradient(135deg,rgba(139,123,255,.1),rgba(255,209,102,.04))">
    ${longGameInner()}
  </div>`;
}

function wireLongGamePanel(root) {
  const card = root.querySelector('[data-long-game]');
  if (!card || card.dataset.longWired) return;
  card.dataset.longWired = '1';
  /* One clock for the card. It repaints only while a plot is growing and stops
     itself once the sheet closes, so an idle farm costs nothing. */
  const farmClock = setInterval(() => {
    if (!card.isConnected) { clearInterval(farmClock); return; }
    if (card.querySelector('[data-farm-growing]')) repaint();
  }, 1000);
  const repaint = () => { card.innerHTML = longGameInner(); bind(); };
  const bind = () => {
    card.querySelectorAll('[data-farm-plant]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        const raw = String(btn.dataset.farmPlant || '');
        const split = raw.indexOf(':');
        const index = split < 0 ? raw : raw.slice(0, split);
        const seed = split < 0 ? '' : raw.slice(split + 1);
        const res = Actions.plantFarmPlot(Number(index), seed);
        if (!res.ok) {
          toast(res.reason === 'seeds' ? 'No seeds of that kind left.' : 'That plot cannot take a seed right now.', '🌱');
          repaint();
          return;
        }
        Sfx.click();
        repaint();
      });
    });
    card.querySelectorAll('[data-farm-harvest]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        const res = Actions.harvestFarmPlot(Number(btn.dataset.farmHarvest));
        if (!res.ok) { repaint(); return; }
        Sfx.chime();
        const reward = res.reward
          .map((row) => `${row.item ? row.item.icon : '🌱'} ${row.item ? row.item.name : row.key} ×${row.count}`)
          .join(' · ');
        toast(`🧺 Harvest · ${reward}`, '🧺');
        repaint();
      });
    });
    card.querySelector('[data-long-claim]')?.addEventListener('click', (event) => {
      event.stopPropagation();
      Sfx.click();
      const res = Actions.claimLongGameMilestones();
      if (!res.ok) { toast('No legacy mastery milestones are ready yet.', '🏅'); return; }
      Sfx.chime();
      repaint();
      if (typeof App !== 'undefined' && App.refresh) App.refresh();
    });
    card.querySelector('[data-long-contract]')?.addEventListener('click', (event) => {
      event.stopPropagation();
      Sfx.click();
      const res = Actions.claimLongGameContract();
      if (!res.ok) { toast('That contract is still in progress.', '📜'); return; }
      Sfx.chime();
      repaint();
      if (typeof App !== 'undefined' && App.refresh) App.refresh();
    });
  };
  bind();
}

function biomeQuestCard(sceneKey) {
  const def = BIOME_QUESTS[sceneKey];
  const scene = SCENES[sceneKey];
  if (!def || !scene) return '';
  /* Hollow Eclipse enemies answer once per region: the encounter beat while the
     line is open, their freed line once the guardian falls. */
  const eclipse = typeof voiceEnemiesForScene === 'function' ? (voiceEnemiesForScene(sceneKey) || [])[0] : null;
  const leaderGreet = regionLeaderLine(sceneKey);
  const leaderCompanion = typeof leaderCompanionLine === 'function' ? leaderCompanionLine(sceneKey) : '';
  const info = biomeQuestStep(sceneKey);
  if (!info) {
    return `<article class="quest-card done">
      <div class="quest-head"><span class="quest-icon">${def.icon}</span><b>${esc(scene.name)}</b><span class="chip">✓</span></div>
      <span class="quest-title">${esc(def.title)} · complete</span>
      <p class="quest-step">All three steps claimed and the guardian bested. ${esc(scene.name)} remembers you kindly.</p>
      ${eclipse ? `<p class="quest-step">${eclipse.icon} <b>${esc(eclipse.name)}</b> is at peace: “${esc(eclipse.beats.defeated || eclipse.beats.encounter)}”</p>` : ''}
    </article>`;
  }
  const have = Math.min(info.step.need, Number(info.q.progress) || 0);
  const ready = have >= info.step.need;
  const pct = Math.round((have / Math.max(1, info.step.need)) * 100);
  const here = state.theme.scene === sceneKey;
  const finale = info.index >= def.steps.length - 1;
  const guardian = finale ? guardianForScene(sceneKey) : null;
  const guardianName = guardian ? ELEMENTS[guardian].name : 'the guardian';
  const action = !ready
    ? `<button class="btn btn-ghost btn-sm" disabled>In progress</button>`
    : finale
      ? `<button class="btn btn-gold btn-sm" data-quest-duel="${sceneKey}">⚔️ Face ${esc(guardianName)}</button>`
      : `<button class="btn btn-gold btn-sm" data-quest-claim="${sceneKey}">Claim</button>`;
  return `<article class="quest-card ${ready ? 'ready' : ''}">
    <div class="quest-head"><span class="quest-icon">${def.icon}</span><b>${esc(scene.name)}</b><span class="chip">${have}/${info.step.need}</span></div>
    <span class="quest-title">${esc(def.title)} · step ${info.index + 1} of ${def.steps.length}${finale ? ' · finale' : ''}</span>
    <p class="quest-step">${esc(info.step.text)}${here ? ' <span class="tiny muted">(you are here)</span>' : ''}</p>
    ${leaderGreet ? `<p class="tiny muted" style="margin:2px 0 4px">${esc(leaderGreet)}</p>` : ''}
    ${leaderCompanion ? `<p class="tiny" data-quest-companion style="margin:2px 0 4px;color:var(--accent)">${esc(leaderCompanion)}</p>` : ''}
    ${eclipse ? `<p class="quest-step">${eclipse.icon} <b>${esc(eclipse.name)}</b> — ${esc(eclipse.about)} “${esc(eclipse.beats.encounter)}”</p>` : ''}
    <div class="bar"><i style="width:${pct}%"></i></div>
    <div class="quest-foot">
      <span class="tiny muted">${biomeQuestRewardText(info.step)}${finale ? ` · ⚡ +1 Season Charge · ⚔️ ${esc(guardianName)} · free boss` : ''}</span>
      ${here ? '' : `<button class="btn btn-ghost btn-sm" data-quest-travel="${sceneKey}">Travel · +${TRAVEL_COINS} 🪙</button>`}
      ${action}
      ${eclipse ? `<button class="btn btn-soft btn-sm" data-quest-enemy="${eclipse.id}" data-quest-scene="${sceneKey}">${eclipse.icon} Face ${esc(eclipse.name)}</button>` : ''}
    </div>
  </article>`;
}

function biomeQuestBadge(sceneKey) {
  if (!BIOME_QUESTS[sceneKey]) return '';
  const info = biomeQuestStep(sceneKey);
  if (!info) return '<span class="quest-badge done">✓ quest</span>';
  const progress = biomeQuestProgress(sceneKey);
  return `<span class="quest-badge">🗺️ ${progress.have}/${progress.need}</span>`;
}

function activeQuestKey() {
  const current = state.theme && state.theme.scene;
  if (current && BIOME_QUESTS[current] && biomeQuestStep(current)) return current;
  return BIOME_QUEST_KEYS.find((key) => biomeQuestStep(key)) || null;
}

/* A compact home-screen mirror of the long-game card. The level is derived
   from lifetime stats and the contract is the same record District Quests
   claims; this only reads them, so opening the Hollow never changes the save
   shape or pays a reward. */
function legacyTrackHtml() {
  if (typeof state === 'undefined' || typeof longGameLevelInfo !== 'function') return '';
  const stats = state.stats && typeof state.stats === 'object' ? state.stats : {};
  const lg = typeof ensureLongGame === 'function' ? ensureLongGame() : state.longGame;
  if (!lg) return '';
  const info = longGameLevelInfo(stats);
  const title = typeof longGameTitleFor === 'function' ? longGameTitleFor(info.level) : null;
  const contract = typeof longGameContractProgress === 'function'
    ? longGameContractProgress(lg.contract, stats)
    : null;
  const detail = contract
    ? contract.ready ? 'Contract ready to claim' : `${contract.verb} ${contract.need.toLocaleString()} ${contract.unit}`
    : 'Open District Quests to begin a contract';
  const progress = contract ? `${contract.have.toLocaleString()}/${contract.need.toLocaleString()}` : '›';
  const label = `Hollow Legacy · Mastery ${info.level.toLocaleString()}`;
  return `<button class="legacy-track${contract && contract.ready ? ' ready' : ''}" type="button" data-legacy-tracker title="${esc(`Collection mastery ${info.level.toLocaleString()}${title ? ` · ${title.name}` : ''} · ${detail}`)}">
    <span class="lt-icon">🏅</span>
    <span class="lt-copy"><b>${esc(label)}</b><span>📜 ${esc(detail)}</span></span>
    <span class="lt-progress">${esc(progress)}</span>
  </button>`;
}

function questTrackHtml() {
  if (typeof BIOME_QUEST_KEYS === 'undefined' || !BIOME_QUEST_KEYS.length) return '';
  const key = activeQuestKey();
  if (!key) {
    return `<button class="quest-track done" type="button" data-quest-tracker>
      <span class="qt-icon">🏆</span>
      <span class="qt-copy"><b>All district quest lines complete</b><span>Every guardian has been faced.</span></span>
      <span class="qt-progress">${BIOME_QUEST_KEYS.length}/${BIOME_QUEST_KEYS.length}</span>
    </button>`;
  }
  const def = BIOME_QUESTS[key];
  const scene = SCENES[key];
  const info = biomeQuestStep(key);
  const progress = biomeQuestProgress(key);
  const finale = info.index >= def.steps.length - 1;
  return `<button class="quest-track" type="button" data-quest-tracker title="Open district quests">
    <span class="qt-icon">${def.icon}</span>
    <span class="qt-copy"><b>${esc(def.title)} · ${esc(scene.name)}</b><span>${esc(info.step.text)}${finale ? ' · guardian finale' : ''}</span></span>
    <span class="qt-progress">${progress.have}/${progress.need}</span>
  </button>`;
}

/* The Worldheart's closing words. They play once when the Worldheart line is
   finished and stay readable from the district quest sheet afterwards. */
function worldheartStoryDone() {
  const q = state.biomeQuests && state.biomeQuests.worldheart;
  return !!(q && q.done);
}

function openWorldheartFinale() {
  const lines = typeof window !== 'undefined' && Array.isArray(window.SPRITE_HOLLOW_FINAL_LINES)
    ? window.SPRITE_HOLLOW_FINAL_LINES
    : [];
  if (!lines.length) return;
  if (state.seen) state.seen.worldheartFinale = true;
  openSheet({
    title: '🌌 The Worldheart story',
    sub: 'Every trial is done and the Worldheart is whole again.',
    body: `<div class="card" style="padding:14px 16px">
      ${lines.map((line, index) => `<p class="quest-step" style="font-size:${index === lines.length - 1 ? '1.05rem' : '.95rem'};opacity:${index === lines.length - 1 ? 1 : 0.82}">“${esc(line)}”</p>`).join('')}
    </div>`,
  });
  if (typeof Sfx !== 'undefined' && Sfx.win) Sfx.win();
}

function questLoreBlockHTML(lore) {
  if (!lore) return '';
  return `<details class="quest-lore"><summary>📜 Six-field lore</summary>
    ${LORE_FIELD_KEYS.map((key) => `<div class="quest-lore-row" data-quest-lore-field="${key}"><b>${esc(loreFieldLabel(key))}</b><span>${esc(lore[key])}</span></div>`).join('')}
  </details>`;
}

function questTypeTabsHTML(filter = 'all') {
  const tabs = [{ key: 'all', name: 'All', icon: '🗂️' }, ...QUEST_TYPES];
  return `<div class="quest-type-tabs">${tabs.map((tab) => `<button class="chip quest-type-tab ${filter === tab.key ? 'active' : ''}" data-quest-type-tab data-quest-type-filter="${tab.key}">${tab.icon} ${esc(tab.name)}</button>`).join('')}</div>`;
}

function questTypeCardHTML(quest) {
  const meta = quest.typeMeta || questTypeMeta(quest) || { icon: '🗺️', name: quest.type, cap: null };
  const progress = quest.progress || { step: 0, have: 0, need: 0, ready: false, done: false };
  const status = quest.status || { key: 'available', label: 'Available' };
  const step = questStepAt(quest, progress.step);
  const stepText = progress.done ? 'Complete' : progress.ready ? 'All steps recorded' : step
    ? `${progress.step + 1}/${quest.steps.length} · ${step.text}${step.need > 1 ? ` (${progress.have}/${step.need})` : ''}`
    : 'No steps';
  const capText = meta.cap ? `${questCapLabel(meta.key)} · ${quest.cap?.count || 0}/${meta.capLimit}` : 'No cap';
  const action = status.key === 'available'
    ? `<button class="btn btn-gold btn-sm" data-quest-type-start="${quest.id}">Start</button>`
    : status.key === 'ready' || (status.key === 'active' && progress.ready)
      ? `<button class="btn btn-gold btn-sm" data-quest-type-claim="${quest.id}">Claim</button>`
      : status.key === 'active' && step && step.kind === 'travel'
        ? `<button class="btn btn-soft btn-sm" data-quest-type-travel="${quest.scene || 'grove'}" data-quest-type-travel-id="${quest.id}">Travel</button>`
        : status.key === 'active' && step
          ? `<span class="chip">Next: ${esc(step.kind === 'game' ? 'win a game' : 'do a care action')}</span>`
          : `<span class="chip">${esc(status.label)}</span>`;
  return `<div class="card quest-type-card ${status.key}" data-quest-type-card data-quest-type="${quest.type}" data-quest-id="${quest.id}">
    <div class="between" style="align-items:flex-start;gap:8px">
      <div><b>${meta.icon} ${esc(quest.title)}</b><div class="tiny muted">${esc(meta.name)} · T${quest.tier} · ${esc(quest.regionName)} · ${esc(quest.giverName)}</div></div>
      <span class="chip">${esc(status.label)}</span>
    </div>
    <p class="tiny muted" style="margin:6px 0">${esc(quest.summary)}</p>
    <div class="row" style="flex-wrap:wrap;gap:5px">
      <span class="chip" data-quest-cap>${esc(capText)}</span>
      ${quest.gate && quest.gate.kind !== 'none' && quest.gate.label ? `<span class="chip" data-quest-care-gate="${esc(quest.gate.kind || '')}" title="Care gate: ${esc(quest.gate.detail || '')}">${quest.gate.ok ? '✅' : '🔒'} ${esc(quest.gate.label)}</span>` : ''}
      <span class="chip">${esc(stepText)}</span>
      <span class="chip">${esc(quest.factionName)}</span>
    </div>
    <div class="tiny muted" style="margin-top:6px">Rewards: ${quest.rewardRows.length ? esc(quest.rewardRows.join(' · ')) : 'none'}</div>
    ${questLoreBlockHTML(quest.lore)}
    <div class="row" style="justify-content:flex-end;margin-top:7px">${action}</div>
  </div>`;
}

function questTypePanelHTML(filter = 'all') {
  if (typeof questsFor !== 'function') return '';
  const rows = questsFor().filter((quest) => filter === 'all' || quest.type === filter);
  return `<div class="quest-type-board" data-quest-type-board>
    ${questTypeTabsHTML(filter)}
    <div class="quest-type-list" data-quest-type-list>${rows.map(questTypeCardHTML).join('')}</div>
  </div>`;
}

function wireQuestTypeBoard(root) {
  const board = root.querySelector('[data-quest-type-board]');
  if (!board || board.dataset.questTypeWired) return;
  board.dataset.questTypeWired = '1';
  let filter = 'all';
  const paint = () => {
    const rows = typeof questsFor === 'function'
      ? questsFor().filter((quest) => filter === 'all' || quest.type === filter)
      : [];
    board.innerHTML = `${questTypeTabsHTML(filter)}<div class="quest-type-list" data-quest-type-list>${rows.map(questTypeCardHTML).join('')}</div>`;
  };
  board.addEventListener('click', (event) => {
    event.stopPropagation();
    const tab = event.target.closest('[data-quest-type-filter]');
    if (tab) {
      filter = tab.dataset.questTypeFilter || 'all';
      Sfx.click();
      paint();
      return;
    }
    const start = event.target.closest('[data-quest-type-start]');
    if (start) {
      const res = typeof questStart === 'function' ? questStart(start.dataset.questTypeStart) : { ok: false, reason: 'missing' };
      if (!res.ok) toast(res.status ? `${res.status.label}.` : 'That quest is not open yet.', '🗺️');
      paint();
      return;
    }
    const claim = event.target.closest('[data-quest-type-claim]');
    if (claim) {
      const res = typeof questComplete === 'function' ? questComplete(claim.dataset.questTypeClaim) : { ok: false, reason: 'missing' };
      if (!res.ok) toast(res.reason === 'progress' ? 'Finish every step first.' : 'That quest is not ready.', '🗺️');
      paint();
      return;
    }
    const travel = event.target.closest('[data-quest-type-travel]');
    if (travel) {
      const scene = travel.dataset.questTypeTravel || 'grove';
      const trip = Actions.setTheme({ scene });
      if (!trip && typeof questTypeNote === 'function') questTypeNote('travel');
      Sfx.click();
      toast(`${SCENES[scene]?.emoji || '🗺️'} ${SCENES[scene]?.name || scene} · quest step recorded.`, '🗺️');
      paint();
    }
  });
}

function openDistrictQuests() {
  openSheet({
    title: '🗺️ District quests',
    sub: 'One game, one care action, then the guardian. Free entry, free travel, and every step takes one action.',
    body: `${seasonChargePanel()}${longGamePanel()}${questTypePanelHTML()}<p class="quest-intro">Travel to a district, win <b>one game</b>, and look after a sprite <b>once</b>. Travel is free and pays ${TRAVEL_COINS} coins; every step pays coins, XP, and bond — and the finale is a free guardian bout. Every win also adds a <b>Season Charge</b>, and three charges hatch an event sprite egg.</p>
      <button class="btn btn-soft btn-block" data-market-open style="margin-bottom:8px">🏪 Guild, kingdom &amp; global markets</button>
      <button class="btn btn-soft btn-block" data-quest-gallery style="margin-bottom:8px">⚔️ Guardian gallery · every biome, unlimited bouts</button>
      ${worldheartStoryDone() ? '<button class="btn btn-ghost btn-block" data-worldheart-finale style="margin-bottom:8px">🌌 The Worldheart\'s closing words</button>' : ''}
      <div class="quest-grid" data-quest-grid>${BIOME_QUEST_KEYS.map(biomeQuestCard).join('')}</div>`,
    onMount: (overlay) => {
      wireLongGamePanel(overlay);
      wireQuestTypeBoard(overlay);
      if (typeof wireBiomeQuests === 'function') wireBiomeQuests(overlay);
      overlay.querySelector('[data-market-open]')?.addEventListener('click', () => {
        Sfx.click();
        if (typeof openMarketScreen === 'function') openMarketScreen();
      });
      overlay.querySelector('[data-quest-gallery]')?.addEventListener('click', () => {
        Sfx.click();
        openGuardianGallery();
      });
      overlay.querySelector('[data-worldheart-finale]')?.addEventListener('click', () => {
        Sfx.click();
        openWorldheartFinale();
      });
    },
  });
}

/* ---------------- guardians ---------------- */

const DUEL_WINDOW_SECONDS = 40;

function guardianForScene(sceneKey, index = 0) {
  const scene = SCENES[sceneKey];
  if (!scene) return null;
  /* The named guardian always answers first; the wider roster is for the
     gallery and for "another guardian" after that. */
  if (scene.guardian && ELEMENTS[scene.guardian]) return scene.guardian;
  if (typeof guardianPick === 'function') {
    const picked = guardianPick(sceneKey, index);
    if (picked) return picked;
  }
  let key = (scene.species || [])[0] || null;
  if (!key && scene.gtaBiome && typeof ELEMENT_KEYS !== 'undefined') {
    key = ELEMENT_KEYS.find((k) => ELEMENTS[k] && ELEMENTS[k].gtaHome === sceneKey) || null;
  }
  return key && ELEMENTS[key] ? key : null;
}

function guardianTierChip(key) {
  if (typeof typeEggRarity !== 'function' || typeof TYPE_EGG_RARITIES === 'undefined') return '';
  const tier = TYPE_EGG_RARITIES[typeEggRarity(key)];
  if (!tier) return '';
  return `<span class="chip guardian-tier" style="--tier:${tier.color}">${tier.name}</span>`;
}

function guardianSample(key, stage = 'elder') {
  return {
    id: `guardian-${key}`, element: key, stage, breed: 'puff',
    palette: 'native', pattern: 'plain', accessory: 'none', level: 60, size: 'large',
    name: (ELEMENTS[key] && ELEMENTS[key].name) || 'Guardian',
  };
}

function guardianBiomeRow(sceneKey) {
  const scene = SCENES[sceneKey];
  if (!scene) return '';
  const pool = guardianPoolForScene(sceneKey);
  if (!pool.length) return '';
  const bested = pool.filter((key) => state.guardiansBeaten && state.guardiansBeaten[key]).length;
  return `<button class="guardian-row" data-guardian-biome="${sceneKey}">
    <span class="gr-icon">${scene.emoji}</span>
    <span class="gr-copy"><b>${esc(scene.name)}</b><span class="tiny muted">${pool.length.toLocaleString()} guardians · ${bested} bested</span></span>
    <span class="chip">View</span>
  </button>`;
}

function guardianBiomeIndex() {
  const questKeys = typeof BIOME_QUEST_KEYS !== 'undefined' ? BIOME_QUEST_KEYS : [];
  const others = SCENE_KEYS.filter((key) => !questKeys.includes(key) && guardianPoolForScene(key).length);
  return `<p class="quest-intro">Every creature in the Hollow can guard a place. Bouts are always free — no coins, no energy — and unlimited. Pick an environment, then challenge as many of its guardians as you like. Every win adds a <b>Season Charge</b>.</p>
    ${seasonChargePanel()}${guardianVaultHtml()}${guardianCustomHtml()}
    <div class="guardian-list">
      ${questKeys.map(guardianBiomeRow).join('')}
      ${others.length ? '<div class="guardian-split">Every other environment</div>' : ''}
      ${others.map(guardianBiomeRow).join('')}
    </div>`;
}

function guardianVaultHtml() {
  if (typeof GUARDIAN_VAULT_DOORS === 'undefined') return '';
  const travels = typeof guardianVaultTravels === 'function' ? guardianVaultTravels() : 0;
  const openCount = GUARDIAN_VAULT_DOORS.filter((door) => guardianVaultOpened(door.id)).length;
  return `<div class="guardian-split">Secret vault doors · ${openCount}/${GUARDIAN_VAULT_DOORS.length} opened · ${travels} travels · free</div>
    <div class="vault-doors">
      ${GUARDIAN_VAULT_DOORS.map((door) => {
        const opened = guardianVaultOpened(door.id);
        const ready = travels >= door.travels;
        return `<div class="vault-door ${opened ? 'opened' : ready ? 'ready' : ''}">
          <span class="vd-icon">${opened ? '📖' : door.icon}</span>
          <span class="vd-copy"><b>${esc(door.name)}</b><span class="tiny muted">${opened ? 'Opened · sprite collected' : `${door.travels} travels · 🪙 ${door.coins}`}</span></span>
          ${opened ? '<span class="chip">✓</span>' : `<button class="btn btn-gold btn-sm" data-vault-door="${door.id}" ${ready ? '' : 'disabled'}>${ready ? 'Open free' : `${travels}/${door.travels}`}</button>`}
        </div>`;
      }).join('')}
    </div>`;
}

function guardianCustomHtml() {
  if (typeof CUSTOM_GUARDIANS === 'undefined') return '';
  const unlocked = (state.customGuardians || []).filter((key) => typeof customGuardianDef === 'function' && customGuardianDef(key));
  const wins = typeof guardianVaultWins === 'function' ? guardianVaultWins() : 0;
  const next = CUSTOM_GUARDIANS.find((guardian) => !unlocked.includes(guardian.key));
  const cards = unlocked.map((key) => {
    const bested = Number(state.guardiansBeaten && state.guardiansBeaten[key]) || 0;
    return `<button class="guardian-card custom" data-guardian-duel="${key}">
      <span class="gc-art">${spriteSVG(guardianSample(key), { expr: 'happy' })}</span>
      <b>${esc(ELEMENTS[key].name)}</b>
      ${guardianTierChip(key)}
      <span class="tiny muted">${bested ? `bested ×${bested}` : 'yours to call'}</span>
    </button>`;
  }).join('');
  return `<div class="guardian-split">Custom guardians · earned free</div>
    ${unlocked.length ? `<div class="guardian-grid">${cards}</div>` : '<p class="tiny muted" style="margin:4px 0">Win two practice bouts and your first custom guardian joins the roster.</p>'}
    ${next ? `<p class="tiny muted" style="margin:6px 0 2px">Next: <b>${esc(next.name)}</b> at ${next.wins} duel wins (${Math.max(0, next.wins - wins)} to go).</p>` : '<p class="tiny muted" style="margin:6px 0 2px">Every custom guardian has joined you.</p>'}`;
}

function guardianCardHTML(key) {
  const bested = Math.max(0, Number(state.guardiansBeaten && state.guardiansBeaten[key]) || 0);
  return `<button class="guardian-card" data-guardian-duel="${key}">
    <span class="gc-art">${spriteSVG(guardianSample(key), { expr: 'happy' })}</span>
    <b>${esc(ELEMENTS[key].name)}</b>
    ${guardianTierChip(key)}
    <span class="tiny muted">${bested ? `bested ×${bested}` : 'unchallenged'}</span>
  </button>`;
}

function guardianBiomeView(sceneKey) {
  const scene = SCENES[sceneKey];
  if (!scene) return guardianBiomeIndex();
  const pool = guardianPoolForScene(sceneKey);
  return `<button class="btn btn-ghost btn-sm" data-guardian-back style="margin-bottom:8px">← All environments</button>
    <div class="between" style="margin-bottom:6px"><b>${scene.emoji} ${esc(scene.name)}</b><span class="chip">${pool.length.toLocaleString()} guardians</span></div>
    <p class="tiny muted" style="margin:0 0 8px;line-height:1.5">Practice bouts here are free and unlimited: win or lose, you can call the next guardian. Wins lift bond and joy, and every win adds a Season Charge.</p>
    ${seasonChargePanel()}
    <button class="btn btn-gold btn-block" data-guardian-random style="margin-bottom:8px">🎲 Random guardian · free</button>
    <div class="guardian-grid" data-guardian-grid></div>`;
}

function openGuardianGallery(sceneKey = null, options = {}) {
  const focusDoor = options && typeof options.focusDoor === 'string' ? options.focusDoor : null;
  let view = sceneKey && SCENES[sceneKey] ? sceneKey : null;
  let paintedView = null;
  let guardianLazy = null;
  openSheet({
    title: '⚔️ Guardian gallery',
    sub: 'Every biome guards a roster. Free, unlimited bouts — every win adds a Season Charge, and three charges hatch an event egg.',
    body: '<div data-guardian-gallery></div>',
    onMount: (overlay, close) => {
      const root = overlay.querySelector('.sheet') || overlay;
      const box = overlay.querySelector('[data-guardian-gallery]');
      const sheetBody = overlay.querySelector('.sheet-body');
      const focusDoorRow = () => {
        if (!focusDoor || view || !box) return;
        const button = box.querySelector(`[data-vault-door="${focusDoor}"]`);
        const row = button && button.closest('.vault-door');
        if (!row) return;
        row.classList.add('focus');
        requestAnimationFrame(() => row.scrollIntoView({ block: 'center' }));
      };
      const paint = () => {
        if (!box) return;
        const nextView = view || null;
        /* A repeat paint of the same biome (for example after a vault result)
           does not change its roster. Keep the mounted window and scroll. */
        if (nextView === paintedView) {
          if (!nextView) { box.innerHTML = guardianBiomeIndex(); focusDoorRow(); }
          return;
        }
        if (guardianLazy) {
          guardianLazy.clear();
          guardianLazy = null;
        }
        box.innerHTML = nextView ? guardianBiomeView(nextView) : guardianBiomeIndex();
        paintedView = nextView;
        if (sheetBody) sheetBody.scrollTop = 0;
        if (!nextView) { focusDoorRow(); return; }
        const grid = box.querySelector('[data-guardian-grid]');
        if (!grid) return;
        guardianLazy = new LazyGrid(grid, { batchSize: 24, rootMargin: '600px 0px', virtual: true, windowSize: 96 });
        guardianLazy.reset(guardianPoolForScene(nextView), guardianCardHTML);
      };
      root.addEventListener('click', (event) => {
        const door = event.target.closest('[data-vault-door]');
        if (door) {
          event.preventDefault();
          const res = Actions.openGuardianVault(door.dataset.vaultDoor);
          if (res.ok) {
            Sfx.win();
            burstOn(door, ['🔐', '📖', '✨'], 10);
            toast(`Vault opened · ${res.secret || 'a secret sprite'} + ${res.coins} coins`, '🔐');
          } else {
            Sfx.error();
            toast(res.reason === 'opened' ? 'That door is already open.' : `Travel ${res.need} more time${res.need === 1 ? '' : 's'} to open this door.`, '🔐');
          }
          paint();
          return;
        }
        const biome = event.target.closest('[data-guardian-biome]');
        if (biome) {
          event.preventDefault();
          view = biome.dataset.guardianBiome;
          Sfx.click();
          paint();
          return;
        }
        if (event.target.closest('[data-guardian-back]')) {
          event.preventDefault();
          view = null;
          Sfx.click();
          paint();
          return;
        }
        const random = event.target.closest('[data-guardian-random]');
        if (random) {
          event.preventDefault();
          const pool = view ? guardianPoolForScene(view) : [];
          if (!pool.length) return;
          const guardianKey = pool[Math.floor(Math.random() * pool.length)];
          const scene = view;
          close();
          setTimeout(() => openGuardianDuel(scene, null, { guardianKey, practice: true }), 40);
          return;
        }
        const duel = event.target.closest('[data-guardian-duel]');
        if (duel) {
          event.preventDefault();
          const guardianKey = duel.dataset.guardianDuel;
          /* Custom guardians are not tied to one biome. In the index view they
             fight in the player's current scene instead of a null scene. */
          const scene = view || (state.theme && SCENES[state.theme.scene] ? state.theme.scene : 'grove');
          close();
          setTimeout(() => openGuardianDuel(scene, null, { guardianKey, practice: true }), 40);
        }
      });
      paint();
    },
    onClose: () => guardianLazy?.clear(),
  });
}

/* ---------------- guardian duel ---------------- */
function openGuardianDuel(sceneKey, onWin, opts = {}) {
  const def = BIOME_QUESTS[sceneKey] || null;
  const scene = SCENES[sceneKey];
  if (!scene) return null;
  /* A Hollow Eclipse enemy can be faced directly: it borrows its element's
     battle profile but keeps its own name, encounter line and defeat line. */
  const enemy = opts.enemyId && typeof SPRITE_HOLLOW_VOICES !== 'undefined'
    ? SPRITE_HOLLOW_VOICES.find((voice) => voice.enemy && voice.id === opts.enemyId) || null
    : null;
  /* An enemy bout never settles a quest, so it is always practice-shaped. */
  const practice = !!opts.practice || !!enemy;
  const guardianKey = (enemy && ELEMENTS[enemy.element] ? enemy.element : null)
    || (opts.guardianKey && ELEMENTS[opts.guardianKey] ? opts.guardianKey : guardianForScene(sceneKey, opts.index || 0));
  const boutLabel = enemy ? 'Hollow Eclipse bout' : practice ? 'Practice bout' : 'Quest finale';
  if (!guardianKey) { toast('No guardian answers here yet.', '⚔️'); return null; }
  const guardian = ELEMENTS[guardianKey];
  const opponentName = enemy ? enemy.name : guardian.name;
  const tint = sceneTint(sceneKey);
  const active = activeSprite();
  const mine = active && active.stage !== 'egg' && !active.retired
    ? active
    : (typeof hollowSprites === 'function' ? hollowSprites()[0] : active);
  const greeting = enemy
    ? `${enemy.icon} ${enemy.name}: “${enemy.beats.encounter}”`
    : (Array.isArray(guardian.greeting) ? guardian.greeting[0] : guardian.greeting) || 'The guardian steps forward.';
  /* A Hollow Eclipse enemy answers in its own region's bout; a bout against the
     enemy itself already speaks as it, so no second line is added. */
  const eclipse = enemy ? null : (typeof voiceEnemiesForScene === 'function' ? (voiceEnemiesForScene(sceneKey) || [])[0] : null);
  const eclipseLine = eclipse ? `${eclipse.icon} ${eclipse.name}: “${eclipse.beats.encounter}”` : '';
  const lines = [
    'The ground answers them.',
    'A clean hit. They barely blink.',
    'They test your footing and find it solid.',
    'The room smells of ozone and old banners.',
    'They nod, almost impressed.',
  ];
  /* Keeper levels are the account's permanent combat contribution. Health
     raises resolve, damage raises strikes, stamina softens counters; mana is
     carried by the focus stat and shown on the Keeper sheet. */
  const keeperMods = typeof keeperCombatMods === 'function'
    ? keeperCombatMods(state.longGame && state.longGame.keeper)
    : null;
  const keeperLevel = state.longGame && state.longGame.keeper ? state.longGame.keeper.level : 1;
  const keeperScale = typeof keeperScaling === 'function' ? keeperScaling(keeperLevel) : { enemyHealth: 100 };
  const maxResolve = 100 + (keeperMods ? keeperMods.resolveBonus : 0);
  const maxHp = keeperScale.enemyHealth;
  let hp = maxHp;
  let resolve = maxResolve;
  let windowLeft = DUEL_WINDOW_SECONDS;
  let over = false;
  let firstStrike = true;
  let timer = null;

  /* Duels read creature stats: the guardian's pool sets its resolve bar, the
     active sprite's power sets each strike, and the family chart scales both.
     The 0.7 factor with a 10-45 clamp keeps a bout around four clean hits, the
     pace the old fixed 22-30 damage gave, whatever rarity answers. */
  const mineProfile = mine && typeof puffleBattleProfile === 'function' ? puffleBattleProfile(mine) : null;
  const guardianProfile = typeof puffleBattleProfile === 'function' ? puffleBattleProfile({ element: guardianKey, stage: 'ancient', level: 60 }) : null;
  const rawStrike = mineProfile && guardianProfile && typeof puffleStrikePercent === 'function'
    ? puffleStrikePercent(mineProfile, guardianProfile)
    : 10;
  const strikeDamage = Math.max(10, Math.min(55, Math.round(rawStrike * 0.7) + (keeperMods ? keeperMods.strikeBonus : 0)));
  const counterDamage = guardianProfile && mineProfile && typeof puffleStrikePercent === 'function'
    ? Math.max(1, Math.min(8, Math.round(puffleStrikePercent(guardianProfile, mineProfile) * 0.05)) - (keeperMods ? keeperMods.guard : 0))
    : 1;
  const oddsHTML = mineProfile && guardianProfile && typeof puffleOddsHTML === 'function'
    ? puffleOddsHTML(mineProfile, guardianProfile)
    : '';
  /* The odds strip has to say which band the fight is on. A printed Hollowdex
     sheet fights above the guardian's ordinary band, and the strike/type chips
     alone cannot show that, so the mismatch note is printed here — once, on this
     screen, rather than inside puffleOddsHTML where it was a duplicate. */
  const oddsMatch = mineProfile && guardianProfile && typeof puffleDuelMatchup === 'function'
    ? puffleDuelMatchup(mineProfile, guardianProfile)
    : null;
  const classHTML = oddsMatch && !oddsMatch.matched && oddsMatch.note
    ? `<span class="chip" style="font-size:10px;border-color:var(--gold)" data-duel-class title="Record classes: these sheets are on different bands">${esc(oddsMatch.note)}</span>`
    : '';
  /* Ability branches fight here too: burn, poison, freeze, shields, regen and
     reflect sit on top of the raw strike numbers. */
  const mineSide = typeof duelSide === 'function' ? duelSide(mine) : null;
  const guardianSide = typeof duelSide === 'function' ? duelSide({ element: guardianKey, stage: 'ancient', level: 60 }) : null;

  /* The duel now uses the same full-screen shell as sports and trail games,
     rather than a small bottom sheet stacked over another sheet. */
  if (typeof closeAllOverlays === 'function') closeAllOverlays();
  const shell = gameOverlayShell('guardian');
  const { board } = shell;
  shell.wrap.querySelector('.game-top h2').textContent = `⚔️ ${opponentName}`;
  shell.wrap.querySelector('.game-top .muted').textContent = `${boutLabel} · ${scene.emoji} ${esc(scene.name)}`;
  shell.wrap.querySelector('.gstat span').textContent = 'Resolve';
  shell.hintEl.textContent = `${def && !practice ? esc(def.title) : boutLabel} · tap Strike`;
  shell.timerBar.style.width = '100%';
  shell.timerEl.textContent = `${windowLeft}s`;
  board.classList.add('guardian-duel-board');
  board.innerHTML = `
    <div class="guardian-duel-stage" style="background:linear-gradient(180deg, ${tint.b2}, ${tint.b1})">
      <div class="scene-decor">${buildSceneDecor(sceneKey)}</div>
      <span class="duel-guardian">${spriteSVG(guardianSample(guardianKey, 'ancient'), { expr: 'happy' })}<b>${esc(opponentName)}</b></span>
      ${mine ? `<span class="duel-challenger">${spriteSVG(mine, { expr: 'happy' })}<b>${esc(displayName(mine))}</b></span>` : ''}
    </div>
    <div class="duel-bars">
      <div class="duel-bar"><span>${enemy ? 'Enemy resolve' : 'Guardian resolve'}</span><div class="bar"><i data-duel-hp style="width:100%"></i></div></div>
      <div class="duel-bar"><span>${mine ? esc(displayName(mine)) : 'Your sprite'}</span><div class="bar"><i data-duel-resolve style="width:100%"></i></div></div>
    </div>
    <div class="row" style="justify-content:center;gap:5px;margin:2px 0 0" data-duel-odds>${oddsHTML}${classHTML}</div>
    <div class="duel-effects" data-duel-statuses aria-live="polite"></div>
    <div class="duel-line" data-duel-line aria-live="polite">${esc([greeting, eclipseLine].filter(Boolean).join(' '))}</div>
    <button class="btn btn-primary btn-block guardian-duel-strike" data-duel-strike>⚔️ Strike</button>
    <p class="tiny muted" style="margin:8px 2px 0;line-height:1.5">Free — no coins, no energy. Tap Strike a few times to wear the guardian down inside ${DUEL_WINDOW_SECONDS} seconds. Each win adds <b>1 Season Charge</b>, and three charges hatch an event egg. ${practice ? 'Practice bouts are unlimited and pay bond and joy.' : 'Win and the line pays out with a <b>150 coin guardian bonus</b>. If the clock runs out, they offer you another round.'}</p>`;

  const hpEl = board.querySelector('[data-duel-hp]');
  const resolveEl = board.querySelector('[data-duel-resolve]');
  const lineEl = board.querySelector('[data-duel-line]');
  const strikeBtn = board.querySelector('[data-duel-strike]');
  const statusEl = board.querySelector('[data-duel-statuses]');
  const paintBars = () => {
    if (hpEl) hpEl.style.width = `${Math.max(0, Math.min(100, (hp / maxHp) * 100))}%`;
    if (resolveEl) resolveEl.style.width = `${Math.max(0, Math.min(100, (resolve / maxResolve) * 100))}%`;
    shell.scoreEl.textContent = Math.max(0, Math.round(hp));
  };
  const restart = (message) => {
    hp = maxHp;
    resolve = maxResolve;
    firstStrike = true;
    windowLeft = DUEL_WINDOW_SECONDS;
    if (mineSide) Object.assign(mineSide, { burn: 0, poison: 0, freeze: 0, shield: 0 });
    if (guardianSide) Object.assign(guardianSide, { burn: 0, poison: 0, freeze: 0, shield: 0 });
    if (statusEl) statusEl.innerHTML = '';
    paintBars();
    shell.timerEl.textContent = `${windowLeft}s`;
    shell.timerBar.style.width = '100%';
    if (lineEl) lineEl.textContent = message;
  };
  let resultShown = false;
  const appendResult = ({ title, blurb, chips, next = false, quests = false, score = Math.max(0, Math.round(resolve)) }) => {
    if (resultShown) return;
    resultShown = true;
    /* The duel's score is the resolve you kept, so it varies with how cleanly
       the bout went. The record is display only: duels already pay coins and
       season charges, so this line never adds a record bonus. */
    const duelScore = Math.max(0, Math.round(Number(score) || 0));
    const duelRecord = typeof GameScores !== 'undefined' ? GameScores.card(state, 'duel', duelScore) : null;
    const result = document.createElement('div');
    result.className = 'game-result';
    result.innerHTML = `<div class="gr-inner">
      <div class="gr-emoji">⚔️</div>
      <div class="gr-score" data-final-score><span>Final score</span><b>${duelScore}</b></div>
      <h3>${title}</h3>
      <p class="muted small">${blurb}</p>
      <div class="gr-rewards">${chips.map((chip) => `<span class="chip">${chip}</span>`).join('')}${bestChips(duelRecord)}</div>
      <div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap">
        ${next ? '<button class="btn btn-gold btn-block" data-duel-next>🔄 Another guardian</button>' : ''}
        ${quests ? '<button class="btn btn-soft btn-block" data-duel-quests>🗺️ District quests</button>' : ''}
        <button class="btn btn-ghost btn-block" data-duel-gallery>🧭 Gallery</button>
      </div>
    </div>`;
    board.appendChild(result);
    if (typeof Actions !== 'undefined' && typeof Actions.recordDuel === 'function') Actions.recordDuel(duelScore);
    result.querySelector('[data-duel-next]')?.addEventListener('click', (event) => {
      event.stopPropagation();
      const pool = guardianPoolForScene(sceneKey);
      const nextKey = pool.length > 1 ? pool[(pool.indexOf(guardianKey) + 1) % pool.length] : guardianKey;
      shell.close();
      setTimeout(() => openGuardianDuel(sceneKey, onWin, { guardianKey: nextKey, practice }), 40);
    });
    result.querySelector('[data-duel-quests]')?.addEventListener('click', (event) => {
      event.stopPropagation();
      shell.close();
      setTimeout(() => openDistrictQuests(), 40);
    });
    result.querySelector('[data-duel-gallery]')?.addEventListener('click', (event) => {
      event.stopPropagation();
      shell.close();
      setTimeout(() => openGuardianGallery(sceneKey), 40);
    });
    requestAnimationFrame(() => result.querySelector('button')?.focus({ preventScroll: true }));
  };
  /* Quest XP can cross an evolution threshold. Evolution is announced on a
     short delay and sits in the portal above the game, so let it play and
     clear before revealing the result; otherwise its sheet covers the
     result buttons. Queued evolutions are drained a beat after close. */
  const showResult = (opts) => {
    if (strikeBtn) strikeBtn.hidden = true;
    const reveal = () => {
      if (shell.isClosed() || resultShown) return;
      if (typeof overlayStack !== 'undefined' && overlayStack.length) {
        setTimeout(reveal, 200);
        return;
      }
      appendResult(opts);
    };
    setTimeout(reveal, 400);
  };
  const win = () => {
    if (over) return;
    over = true;
    if (timer) clearInterval(timer);
    shell.timerEl.textContent = '0s';
    shell.timerBar.style.width = '0%';
    if (practice) {
      /* Purifying an enemy is its own credit; only a guardian practice bout goes
         through guardianWin. */
      const res = enemy ? Actions.purifyEnemy(enemy.id) : Actions.guardianWin(sceneKey, guardianKey);
      if (!res || !res.ok) {
        Sfx.error();
        showResult({
          title: 'The bout fizzled',
          blurb: enemy
            ? 'That Hollow Eclipse enemy cannot answer right now. Close the gallery and try again.'
            : 'That guardian cannot answer right now. Close the gallery and try again.',
          chips: [],
        });
        return;
      }
      Sfx.win();
      burstOn(strikeBtn, ['⚔️', '✨', '💗'], 10);
      showResult({
        title: enemy ? `${esc(enemy.name)} purified!` : 'Bout won',
        blurb: enemy
          ? `${esc(enemy.name)} goes quiet. ${esc(enemy.beats.defeated)}`
          : `${esc(guardian.name)} yields. A good bout in ${esc(scene.name)}.`,
        chips: [
          `💗 +${res.bond} bond`, `✨ +${res.xp} XP`, 'joy up',
          ...(enemy
            ? [`🧿 purified ×${res.total}`]
            : [
                `bested ×${res.total}`,
                ...(res.eventEggs || []).map((egg) => `🥚 ${esc(egg.name)} egg`),
                `⚡ Season ${res.season?.have ?? 0}/${res.season?.need ?? 3}`,
              ]),
        ],
        next: true,
      });
      const eventNote = res.eventEggs?.length ? ` · 🥚 ${res.eventEggs.map((egg) => egg.name).join(', ')}` : '';
      toast(enemy
        ? `${enemy.name} purified in ${scene.name} · bond +${res.bond}${eventNote}.`
        : `${guardian.name} bested in ${scene.name} · bond +${res.bond}${eventNote}.`, '⚔️');
      return;
    }
    const res = Actions.claimBiomeQuest(sceneKey, { won: true });
    if (!res.ok) {
      Sfx.error();
      showResult({
        title: 'The line is already settled',
        blurb: 'Try a practice bout instead.',
        chips: [],
      });
      return;
    }
    const total = res.coins + res.bonus;
    Sfx.win();
    /* The Worldheart line ends the story, so its guardian plays the finale
       after the duel result has been read. */
    if (res.finished && sceneKey === 'worldheart' && typeof openWorldheartFinale === 'function') {
      setTimeout(openWorldheartFinale, 1200);
    }
    burstOn(strikeBtn, ['⚔️', '✨', '🏆'], 12);
    const closing = [
      eclipse ? `${eclipse.icon} ${eclipse.beats.defeated}` : '',
      regionLeaderLine(sceneKey, 'final'),
    ].filter(Boolean).join(' ');
    showResult({
      title: 'Guardian bested!',
      blurb: `${esc(guardian.name)} bows. ${esc(scene.name)} is yours.${closing ? ` ${esc(closing)}` : ''}`,
      chips: [
        `🪙 +${total} coins`, `✨ +${res.xp} XP`, `+${res.bonus} guardian bonus`,
        ...(res.eventEggs || []).map((egg) => `🥚 ${esc(egg.name)} egg`),
        `⚡ Season ${res.season?.have ?? 0}/${res.season?.need ?? 3}`,
      ],
      quests: true,
    });
    const eventNote = res.eventEggs?.length ? ` · 🥚 ${res.eventEggs.map((egg) => egg.name).join(', ')}` : '';
    toast(`${res.title} complete — ${guardian.name} bested · +${total} coins${eventNote}.`, '⚔️');
    if (onWin) onWin();
  };
  shell.addCleanup(() => { over = true; if (timer) clearInterval(timer); });
  timer = setInterval(() => {
    if (over) return;
    windowLeft -= 1;
    shell.timerEl.textContent = `${Math.max(0, windowLeft)}s`;
    shell.timerBar.style.width = `${Math.max(0, windowLeft / DUEL_WINDOW_SECONDS) * 100}%`;
    if (windowLeft <= 0) restart(`${opponentName} lets the clock run out. They offer you another round.`);
  }, 1000);
  strikeBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    if (over) return;
    const hit = typeof duelOnStrike === 'function' && mineSide && guardianSide
      ? duelOnStrike(mineSide, guardianSide, strikeDamage)
      : { damage: strikeDamage, heal: 0, log: [] };
    const focusBonus = firstStrike && keeperMods ? keeperMods.focus : 0;
    firstStrike = false;
    hp = Math.max(0, hp - hit.damage - focusBonus);
    const tick = typeof duelTickStatuses === 'function' && guardianSide
      ? duelTickStatuses(guardianSide)
      : { damage: 0, log: '' };
    hp = Math.max(0, hp - tick.damage);
    if (hit.heal) resolve = Math.min(maxResolve, resolve + hit.heal);
    const frozen = !!(guardianSide && guardianSide.freeze > 0);
    if (frozen) {
      guardianSide.freeze = 0;
    } else {
      const absorbed = mineSide ? Math.min(mineSide.shield || 0, counterDamage) : 0;
      if (mineSide) mineSide.shield = Math.max(0, (mineSide.shield || 0) - absorbed);
      const through = Math.max(0, counterDamage - absorbed);
      resolve = Math.max(0, resolve - through);
      if (mineSide && mineSide.effects && mineSide.effects.reflect && through) {
        hp = Math.max(0, hp - Math.round(through * 0.8));
      }
    }
    paintBars();
    if (statusEl && typeof duelStatusChips === 'function') {
      statusEl.innerHTML = [duelStatusChips(guardianSide, guardian.name), duelStatusChips(mineSide, mine ? displayName(mine) : 'You')].filter(Boolean).join('');
    }
    if (lineEl) {
      const logged = [frozen ? `❄️ ${guardian.name} is frozen and cannot answer.` : '', ...(hit.log || []), tick.log || ''].filter(Boolean).join(' ');
      lineEl.textContent = logged || pick(lines);
    }
    Sfx.pop();
    burstOn(strikeBtn, ['⚔️', '✨'], 4);
    if (hp <= 0) win();
    else if (resolve <= 0) restart('Take a breath and strike again.');
  });
  paintBars();
  return true;
}

function wireBiomeQuests(root) {
  const grid = root.querySelector('[data-quest-grid]');
  if (!grid || grid.dataset.questWired) return;
  grid.dataset.questWired = '1';
  const paint = () => { grid.innerHTML = BIOME_QUEST_KEYS.map(biomeQuestCard).join(''); };
  /* The sheet stops propagation at its own boundary. Listen on the grid so
     claim, travel, and finale clicks still reach the quest handlers. */
  grid.addEventListener('click', (event) => {
    event.stopPropagation();
    const foe = event.target.closest('[data-quest-enemy]');
    if (foe) {
      event.preventDefault();
      Sfx.click();
      openGuardianDuel(foe.dataset.questScene, paint, { enemyId: foe.dataset.questEnemy });
      return;
    }
    const travel = event.target.closest('[data-quest-travel]');
    if (travel) {
      event.preventDefault();
      const key = travel.dataset.questTravel;
      const trip = Actions.setTheme({ scene: key });
      Sfx.click();
      toast(`${SCENES[key].emoji} ${SCENES[key].name} · quest line active${trip && trip.coins ? ` · +${trip.coins} coins` : ''}.`, '🗺️');
      /* Travel should actually land in the destination, not leave the player
         staring at the old screen with a new scene selected behind it. */
      if (trip) App.go('hollow');
      else paint();
      return;
    }
    const duel = event.target.closest('[data-quest-duel]');
    if (duel) {
      event.preventDefault();
      Sfx.click();
      openGuardianDuel(duel.dataset.questDuel, paint);
      return;
    }
    const claim = event.target.closest('[data-quest-claim]');
    if (claim) {
      const res = Actions.claimBiomeQuest(claim.dataset.questClaim);
      if (!res.ok) {
        if (res.reason === 'guardian') {
          openGuardianDuel(claim.dataset.questClaim, paint);
          return;
        }
        toast(res.reason === 'progress' ? `${res.need} more to go on this step.` : 'That quest line is already complete.', '🗺️');
        Sfx.error();
        return;
      }
      Sfx.level();
      burstOn(claim, ['🗺️', '🪙', '✨', ...(res.relic ? ['🏺'] : [])], 9);
      const paid = res.coins + (res.bonus || 0) + (res.relic ? res.relic.coins : 0);
      const eventNote = res.eventEggs?.length ? ` · 🥚 ${res.eventEggs.map((egg) => egg.name).join(', ')}` : '';
      const relicNote = res.relic ? ` · 🏺 ${res.relic.item}` : '';
      toast(`${res.title}${res.finished ? ' complete!' : ' step claimed.'} +${paid} coins${res.xp ? ` · +${res.xp} XP` : ''}${relicNote}${eventNote}`, '🗺️');
      /* The finder says what it found, once the coin line has had its moment. */
      if (res.relic) setTimeout(() => toast(`${res.relic.sprite}: “${res.relic.line}”`, '🏺'), 900);
      paint();
      if (res.finished) {
        const closing = regionLeaderLine(claim.dataset.questClaim, 'final');
        if (closing) toast(closing, '👑');
      }
      if (res.finished && claim.dataset.questClaim === 'worldheart' && typeof openWorldheartFinale === 'function') {
        setTimeout(openWorldheartFinale, 700);
      }
    }
  });
}
