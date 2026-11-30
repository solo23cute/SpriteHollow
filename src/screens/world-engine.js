/* World Engine screen: one readable surface for a tier's creature record, the
   nine world categories, the ascension map, and the endgame routes. It only
   reads the generated profile and the existing save; discoveries go through
   Actions.discoverWorldContent. */

let worldEngineSheet = null;

function worldEngineTierChipHTML(tier) {
  const rank = tierRank(tier);
  return `<span class="chip" style="border-color:${rank.band.accent}">📜 Tier ${tier} · ${esc(rank.label)}</span>`;
}

function worldEngineFieldChipsHTML(values, empty = 'None recorded') {
  const rows = (Array.isArray(values) ? values : []).filter(Boolean);
  return rows.length
    ? `<div style="display:flex;gap:6px;flex-wrap:wrap">${rows.map((row) => `<span class="chip">${esc(String(row))}</span>`).join('')}</div>`
    : `<p class="tiny muted" style="margin:0">${esc(empty)}</p>`;
}

function worldEngineFieldListHTML(values, empty = 'None recorded') {
  const rows = (Array.isArray(values) ? values : []).filter(Boolean);
  return rows.length
    ? rows.map((row) => `<div class="tiny" style="padding:3px 0"><b>${esc(String(row))}</b></div>`).join('')
    : `<p class="tiny muted" style="margin:0">${esc(empty)}</p>`;
}

function worldEngineStatsHTML(profile) {
  const max = Math.max.apply(null, (profile.statRows || []).map((row) => Number(row.value) || 0)) || 1;
  return `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:7px">
      <span class="chip">⚡ Power ${profile.powerScore.toLocaleString()}</span>
      <span class="chip">📈 ${profile.counts.passives} passives</span>
      <span class="chip">🌀 ${profile.counts.actives} actives</span>
      <span class="chip">💥 ${profile.counts.ultimates} ultimates</span>
    </div>
    ${(profile.statRows || []).map((row) => {
      const width = Math.max(2, Math.round((Number(row.value) || 0) / max * 100));
      return `<div style="display:flex;align-items:center;gap:6px;margin-top:3px">
        <span class="tiny" style="flex:0 0 128px">${row.icon} ${esc(row.label)}</span>
        <span style="flex:1;height:6px;border-radius:3px;background:var(--line);overflow:hidden"><span style="display:block;height:100%;width:${width}%;background:var(--accent)"></span></span>
        <span class="tiny" style="flex:0 0 72px;text-align:right">${Number(row.value).toLocaleString()}</span>
      </div>`;
    }).join('')}`;
}

function worldEngineEvolutionHTML(profile) {
  return (profile.evolutionRows || []).map((row) => `<div class="tiny" style="display:flex;gap:7px;padding:3px 0">
      <span class="chip tiny">T${row.tier}</span>
      <span style="flex:1;min-width:0"><b>${esc(row.label)}</b><span class="muted" style="display:block">${esc(row.note)}</span></span>
    </div>`).join('');
}

function worldEngineAscensionHTML(profile) {
  return (profile.ascensionRows || []).map((row) => `<div class="tiny" style="display:flex;gap:7px;align-items:center;padding:3px 0;${row.current ? 'font-weight:800' : ''}">
      <span style="flex:0 0 22px">${row.current ? '▶' : row.reached ? '✓' : '·'}</span>
      <span style="flex:1;min-width:0">${esc(row.name)} <span class="muted">${row.from}–${row.to}</span></span>
      <span class="chip tiny" style="${row.current ? `border-color:${row.accent}` : ''}">${row.reached ? 'reached' : 'ahead'}</span>
    </div>`).join('');
}

function worldEngineMutationHTML(profile) {
  return (profile.mutationRows || []).map((row) => `<div class="tiny" style="padding:3px 0">
      <b>${esc(row.name)}</b><span class="muted" style="display:block">${esc(row.blurb)}</span>
    </div>`).join('');
}

function worldEngineFieldBodyHTML(profile, field) {
  if (field.key === 'stats') return worldEngineStatsHTML(profile);
  if (field.key === 'abilities') return worldEngineFieldListHTML(profile.abilities, 'No active ability at this rarity. The first active opens at Uncommon.');
  if (field.key === 'passiveSkills') return worldEngineFieldListHTML(profile.passives, 'No passive recorded.');
  if (field.key === 'ultimateSkills') return worldEngineFieldListHTML(profile.ultimates, 'No ultimate at this rarity. The first ultimate opens at Legendary.');
  if (field.key === 'mutations') return worldEngineMutationHTML(profile);
  if (field.key === 'evolutionLine') return worldEngineEvolutionHTML(profile);
  if (field.key === 'ascensionTier') return worldEngineAscensionHTML(profile);
  if (field.key === 'elements') return worldEngineFieldChipsHTML(profile.elements);
  if (field.key === 'equipment') {
    return (profile.equipmentRows || []).map((row) => `<div class="tiny" style="display:flex;gap:7px;padding:3px 0"><span class="chip tiny">${esc(row.slot)}</span><span style="flex:1;min-width:0">${esc(row.name)}</span></div>`).join('');
  }
  if (field.key === 'skillTrees' || field.key === 'titles') {
    return worldEngineFieldChipsHTML(field.key === 'skillTrees' ? profile.skillTrees : profile.titleRows);
  }
  if (field.key === 'achievements' || field.key === 'questHooks') {
    return worldEngineFieldListHTML(field.key === 'achievements' ? profile.achievementRows : profile.questHooks);
  }
  if (field.key === 'collectionValue') {
    return `<div class="tiny"><b>${esc(profile.collection.slot)}</b><span class="muted" style="display:block">${esc(profile.collection.text)}</span><span class="muted" style="display:block">Set: ${esc(profile.collection.set)}</span></div>`;
  }
  if (field.key === 'fullLore') {
    return `<p class="tiny" style="margin:0;line-height:1.65">${esc(profile.fullLore)}</p>`;
  }
  return `<p class="tiny" style="margin:0;line-height:1.6">${esc(field.value)}</p>`;
}

function worldEngineProfileHTML(profile) {
  const accent = profile.band.accent || 'var(--accent)';
  const openKeys = ['profile', 'stats', 'abilities', 'fullLore'];
  return `<div class="card" style="padding:14px;border:1px solid ${accent}">
      <div style="display:flex;gap:12px;align-items:flex-start">
        <div style="font-size:42px;line-height:1">${profile.tier === 1000 ? '🪐' : profile.band.icon}</div>
        <div style="flex:1;min-width:0">
          <b style="display:block;font-size:18px">${esc(profile.name)}</b>
          <span class="tiny muted">“${esc(profile.epithet)}” · ${esc(profile.species)}</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:7px">
            ${worldEngineTierChipHTML(profile.tier)}
            <span class="chip" style="border-color:${profile.rarity.accent}">${profile.rarity.icon} ${esc(profile.rarity.name)}</span>
            <span class="chip">${profile.age.icon} ${esc(profile.age.name)}</span>
            <span class="chip">${esc(profile.elements.join(' / '))}</span>
            <span class="chip">🌍 Impact ${profile.impact}/10</span>
          </div>
        </div>
      </div>
      <p class="tiny" style="margin:9px 0 0;line-height:1.6">${esc(profile.lore)}</p>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:9px">
        <button class="btn btn-soft btn-sm" type="button" data-we-copy>📋 Copy profile</button>
        <button class="btn btn-ghost btn-sm" type="button" data-we-file-tier>🗂️ File this tier</button>
        <button class="btn btn-ghost btn-sm" type="button" data-we-tab="world">🌍 World records (${profile.collection.filed}/${profile.collection.total})</button>
      </div>
      <div class="section-title" style="margin-top:13px"><h2>32-field record</h2><span>${profile.fields.length} fields</span></div>
      ${profile.fields.map((field) => `<details style="margin-top:6px" ${openKeys.includes(field.key) ? 'open' : ''}>
        <summary class="tiny" style="cursor:pointer"><b>${field.icon} ${esc(field.label)}</b></summary>
        <div style="margin-top:5px">${worldEngineFieldBodyHTML(profile, field)}</div>
      </details>`).join('')}
    </div>`;
}

function worldEngineWorldHTML(profile) {
  const records = Array.isArray(profile.records) ? profile.records : [];
  return `<div class="biome-summary">
      <span class="chip">🌍 ${records.length} categories</span>
      <span class="chip">🗂️ ${profile.collection.filed}/${profile.collection.total} filed</span>
      <span class="chip">📜 Tier ${profile.tier}</span>
    </div>
    <p class="tiny muted" style="margin:8px 2px 0;line-height:1.5">Every category below resolves against the same tier. File a record to keep it in the world codex; the copy is regenerated from the tier, never stored.</p>
    <div class="type-feature-grid" style="margin-top:10px">
      ${records.map((record) => `<button class="type-feature" type="button" data-we-record="${esc(record.id)}" data-we-record-tier="${profile.tier}">
        <span class="tf-icon">${record.icon}</span>
        <span class="tf-copy"><b>${esc(record.name)}</b><span>${esc(record.categoryLabel)} · ${esc(record.subtitle)}</span></span>
        <span class="tf-arrow">›</span>
      </button>`).join('')}
    </div>
    <button class="btn btn-primary btn-block" type="button" data-we-file-tier style="margin-top:10px">🗂️ File all nine records at tier ${profile.tier}</button>`;
}

function worldEngineBandsHTML(profile) {
  return `<div class="biome-summary">
      <span class="chip">🪜 ${TIER_BANDS.length} bands</span>
      <span class="chip">📍 ${esc(profile.band.name)}</span>
      <span class="chip">🎯 ${esc(profile.rank.label)}</span>
    </div>
    <div style="margin-top:10px">
      ${TIER_BANDS.map((band) => `<button class="type-feature" type="button" data-we-band="${band.from}" style="border-left:4px solid ${band.accent};${band.key === profile.band.key ? 'outline:1px solid ' + band.accent : ''}">
        <span class="tf-icon">${band.icon}</span>
        <span class="tf-copy"><b>${esc(band.name)}</b><span>Tiers ${band.from}–${band.to} · ${band.key === 'mortal' ? `${TIER_AGES.length} ages × ${TIER_RARITIES.length} rarities` : band.titles.join(' · ')}${band.unique ? ' · unique seat' : ''}</span><span class="muted">${esc(band.blurb)}</span></span>
        <span class="tf-arrow">${band.key === profile.band.key ? '▶' : '›'}</span>
      </button>`).join('')}
    </div>
    <div class="section-title" style="margin-top:14px"><h2>Endgame by band</h2><span>where the ladder is tested</span></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${TIER_BANDS.map((band) => `<span class="chip" style="${band.key === profile.band.key ? `border-color:${band.accent}` : ''}">${band.icon} ${esc(band.endgame || '—')}</span>`).join('')}</div>`;
}

function worldEngineEndgameHTML(profile) {
  return `<div class="biome-summary">
      <span class="chip">🎮 ${TIER_MODES.length} modes</span>
      <span class="chip">📜 ${TIER_QUEST_TYPES.length} quest types</span>
      <span class="chip">🏆 ${TIER_ENDGAME.length} endgame routes</span>
    </div>
    <div class="section-title" style="margin-top:12px"><h2>Game modes</h2><span>every way to play</span></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${TIER_MODES.map((row) => `<span class="chip">🎮 ${esc(row)}</span>`).join('')}</div>
    <div class="section-title" style="margin-top:14px"><h2>Quest types</h2><span>one board, one reward budget</span></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${TIER_QUEST_TYPES.map((row) => `<span class="chip">📜 ${esc(row)}</span>`).join('')}</div>
    <div class="section-title" style="margin-top:14px"><h2>Endgame</h2><span>${esc(profile.band.name)}</span></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${TIER_ENDGAME.map((row) => `<span class="chip">🏆 ${esc(row)}</span>`).join('')}</div>
    <div class="section-title" style="margin-top:14px"><h2>Lore eras</h2><span>${TIER_LORE_ERAS.length} chapters</span></div>
    ${TIER_LORE_ERAS.map((era) => `<details style="margin-top:5px"><summary class="tiny" style="cursor:pointer">${era.icon} ${esc(era.name)}</summary><p class="tiny" style="margin:5px 0 0;line-height:1.6">${esc(era.text)}</p></details>`).join('')}
    <div class="section-title" style="margin-top:14px"><h2>Open the live systems</h2><span>the World Engine is the index</span></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">
      <button class="btn btn-soft btn-sm" type="button" data-we-link="tiers">📜 Tier ladder</button>
      <button class="btn btn-soft btn-sm" type="button" data-we-link="band">🐉 Band Table</button>
      <button class="btn btn-soft btn-sm" type="button" data-we-link="ascension">🌌 Ascension</button>
      <button class="btn btn-soft btn-sm" type="button" data-we-link="breeding">🥚 Breeding</button>
      <button class="btn btn-soft btn-sm" type="button" data-we-link="market">🏪 Markets</button>
      <button class="btn btn-soft btn-sm" type="button" data-we-link="play">🎮 Play hub</button>
      <button class="btn btn-soft btn-sm" type="button" data-we-link="living">🌱 Living World</button>
    </div>`;
}

function worldEngineSystemsHTML(profile) {
  const combat = profile.combat || (typeof worldCombatFor === 'function' ? worldCombatFor(profile) : null);
  const calendar = typeof worldCalendarFor === 'function' ? worldCalendarFor(new Date()) : null;
  const sections = typeof worldSystemSections === 'function' ? worldSystemSections(profile) : [];
  const summary = typeof worldSystemsSummary === 'function' ? worldSystemsSummary() : null;
  const chips = summary
    ? `<span class="chip">⚔️ ${summary.systems} systems</span><span class="chip">🔥 ${summary.elements} counter elements</span><span class="chip">🎭 ${summary.statuses} statuses</span><span class="chip">🌦️ ${summary.weathers} weathers</span><span class="chip">🍂 ${summary.seasons} seasons</span><span class="chip">🐉 ${summary.dungeons + summary.raids + summary.worldBosses} PvE entries</span>`
    : '<span class="chip">⚙️ Systems</span>';
  const combatHTML = combat ? `<div class="card" style="padding:12px;border:1px solid ${profile.band.accent}">
      <div class="between"><b style="font-size:13px">⚔️ Combat forecast · tier ${profile.tier}</b><span class="chip">${esc(combat.rank)} rank</span></div>
      <p class="tiny muted" style="margin:5px 0 8px;line-height:1.5">Calculated from this record’s live stats against a same-tier mirror defender. Crit and dodge obey the printed caps.</p>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px">
        <div class="tiny"><span class="muted">Physical</span><b style="display:block">${combat.physical.toLocaleString()}</b></div>
        <div class="tiny"><span class="muted">Magical</span><b style="display:block">${combat.magical.toLocaleString()}</b></div>
        <div class="tiny"><span class="muted">Critical</span><b style="display:block">${combat.critChance}% · ${Math.round(combat.critMultiplier * 100)}%</b></div>
        <div class="tiny"><span class="muted">Dodge</span><b style="display:block">${combat.dodge}% · boss ${combat.bossDodge}%</b></div>
        <div class="tiny"><span class="muted">Signature status</span><b style="display:block">${combat.status.icon} ${esc(combat.status.name)}</b></div>
        <div class="tiny"><span class="muted">Power score</span><b style="display:block">${profile.powerScore.toLocaleString()}</b></div>
      </div>
      <div class="tiny muted" style="margin-top:8px;line-height:1.5">${esc(combat.status.effect)}</div>
      ${calendar ? `<div class="tiny" style="margin-top:8px">${calendar.season.icon} ${esc(calendar.season.name)} · ${calendar.weather.icon} ${esc(calendar.weather.name)} <span class="muted">— ${esc(calendar.season.effect)} ${esc(calendar.weather.effect)}</span></div>` : ''}
    </div>` : '';
  return `<div class="biome-summary">${chips}</div>
    ${combatHTML}
    <div class="section-title" style="margin-top:12px"><h2>Open the live systems</h2><span>the record is the index</span></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">
      <button class="btn btn-soft btn-sm" type="button" data-we-link="quests">📜 Quests</button>
      <button class="btn btn-soft btn-sm" type="button" data-we-link="market">🏪 Markets</button>
      <button class="btn btn-soft btn-sm" type="button" data-we-link="care">💗 Care</button>
      <button class="btn btn-soft btn-sm" type="button" data-we-link="homes">🏡 Homes</button>
      <button class="btn btn-soft btn-sm" type="button" data-we-link="weather">🌦️ Weather</button>
      <button class="btn btn-soft btn-sm" type="button" data-we-link="biomes">🗺️ Biomes</button>
      <button class="btn btn-soft btn-sm" type="button" data-we-link="breeding">🥚 Breeding</button>
      <button class="btn btn-soft btn-sm" type="button" data-we-link="ascension">🌌 Ascension</button>
      <button class="btn btn-soft btn-sm" type="button" data-we-link="band">🐉 Band Table</button>
      <button class="btn btn-soft btn-sm" type="button" data-we-link="play">🎮 Play hub</button>
    </div>
    <div class="section-title" style="margin-top:14px"><h2>System catalogue</h2><span>${sections.length} rulebooks</span></div>
    ${sections.map((section) => `<details style="margin-top:6px" ${section.key === 'combat' || section.key === 'elements' ? 'open' : ''}>
      <summary class="tiny" style="cursor:pointer"><b>${section.icon} ${esc(section.name)}</b> <span class="muted">· ${section.rows.length} entries</span></summary>
      <p class="tiny muted" style="margin:5px 0 0;line-height:1.5">${esc(section.blurb)}</p>
      <div style="margin-top:5px">${section.rows.map((row) => `<div class="tiny" style="padding:2px 0;line-height:1.45">• ${esc(row)}</div>`).join('')}</div>
    </details>`).join('')}`;
}

function worldEngineTabsHTML(active) {
  const tabs = [
    ['creature', '🪪 Creature'],
    ['world', '🌍 World'],
    ['systems', '⚙️ Systems'],
    ['bands', '🪜 Bands'],
    ['endgame', '🪐 Endgame'],
  ];
  return `<div class="type-rarities" data-we-tabs style="margin-top:8px">${tabs.map(([key, label]) => `<button class="chip${key === active ? ' on' : ''}" type="button" data-we-tab="${key}">${label}</button>`).join('')}</div>`;
}

function worldEngineTierFromMine() {
  if (typeof activeSprite !== 'function' || typeof tierForSprite !== 'function') return null;
  const sprite = activeSprite();
  if (!sprite) return null;
  const pathKey = typeof ascensionPathFor === 'function' ? ascensionPathFor(sprite.id) : null;
  const info = tierForSprite(sprite, Date.now(), pathKey);
  return info && info.tier ? info.tier : null;
}

function worldEngineRecordBodyHTML(record) {
  return `<div class="card" style="padding:13px;border-left:4px solid ${record.category === 'boss' ? 'var(--danger)' : 'var(--accent)'}">
      <div style="display:flex;gap:10px;align-items:flex-start">
        <span style="font-size:34px;line-height:1">${record.icon}</span>
        <div style="flex:1;min-width:0"><b style="display:block;font-size:16px">${esc(record.name)}</b><span class="tiny muted">${esc(record.subtitle)}</span></div>
        <span class="chip">${record.powerScore.toLocaleString()} power</span>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
        <span class="chip">📜 Tier ${record.tierNumber}</span>
        <span class="chip">${esc(record.categoryLabel)}</span>
        <span class="chip">${esc(record.ageStage)}</span>
        <span class="chip">${esc(record.rarityTier)}</span>
      </div>
      <p class="tiny" style="margin:8px 0 0;line-height:1.6">${esc(record.appearance)}</p>
    </div>
    <div class="section-title" style="margin-top:12px"><h2>32-field codex</h2><span>${WORLD_CONTENT_FIELDS.length} fields</span></div>
    ${WORLD_CONTENT_FIELDS.map((field) => {
      const label = WORLD_ENGINE_RECORD_LABELS[field] || field;
      const value = record[field];
      let body = '';
      if (field === 'stats') {
        body = Object.entries(value || {}).map(([key, row]) => `<div class="tiny" style="display:flex;justify-content:space-between;gap:8px;padding:2px 0"><span class="muted">${esc(key)}</span><b>${Number(row).toLocaleString()}</b></div>`).join('');
      } else if (field === 'lore') {
        body = Object.entries(value || {}).map(([key, text]) => `<div class="tiny" style="padding:3px 0"><span class="muted" style="text-transform:capitalize">${esc(key)} · </span>${esc(text)}</div>`).join('');
      } else if (Array.isArray(value)) {
        body = value.map((row) => `<div class="tiny" style="padding:2px 0">• ${esc(String(row))}</div>`).join('');
      } else if (value && typeof value === 'object') {
        body = Object.entries(value).map(([key, row]) => `<div class="tiny" style="padding:2px 0"><span class="muted">${esc(key)} · </span>${esc(String(row))}</div>`).join('');
      } else {
        body = `<p class="tiny" style="margin:0;line-height:1.6">${esc(String(value))}</p>`;
      }
      return `<details style="margin-top:5px"><summary class="tiny" style="cursor:pointer"><b>${esc(label)}</b></summary><div style="margin-top:4px">${body}</div></details>`;
    }).join('')}`;
}

function openWorldEngineRecord(recordId, afterChange, tierValue) {
  let record = typeof worldRecordForId === 'function' ? worldRecordForId(recordId) : null;
  /* Band anchors share one ID across the band. Resolve the opened record at
     the tier the player is inspecting so a tier-745 boss does not read 701. */
  if (record && tierValue && !record.sharedSeat && typeof worldRecordFor === 'function') {
    const contextual = worldRecordFor(record.category, tierValue);
    if (contextual) record = contextual;
  }
  if (!record) return;
  const filed = typeof state !== 'undefined' && state.worldContent && Array.isArray(state.worldContent.discovered)
    ? state.worldContent.discovered.includes(record.id) : false;
  openSheet({
    title: `${record.icon} ${record.name}`,
    sub: record.subtitle,
    body: `${worldEngineRecordBodyHTML(record)}
      <button class="btn ${filed ? 'btn-ghost' : 'btn-primary'} btn-block" type="button" data-we-file-record="${esc(record.id)}" ${filed ? 'disabled' : ''} style="margin-top:10px">${filed ? '✅ Filed in the world codex' : '🗂️ File this record'}</button>`,
    onMount: (root, close) => {
      const button = root.querySelector('[data-we-file-record]');
      if (!button || button.disabled) return;
      button.addEventListener('click', () => {
        if (typeof Actions === 'undefined' || typeof Actions.discoverWorldContent !== 'function') {
          if (typeof toast === 'function') toast('The world codex is unavailable in this build.', '⚠️');
          return;
        }
        const res = Actions.discoverWorldContent(record.id);
        button.textContent = res.ok ? '✅ Filed in the world codex' : 'Already filed';
        button.disabled = true;
        if (typeof toast === 'function') toast(res.ok ? `${record.name} filed.` : `${record.name} was already filed.`, '🗂️');
        if (typeof afterChange === 'function') afterChange();
      });
    },
  });
}

function openWorldEngine(opts = {}) {
  const options = opts && typeof opts === 'object' ? opts : {};
  let tier = worldEngineClamp(options.tier || worldEngineTierFromMine() || 1, 1, 1000);
  let tab = ['creature', 'world', 'systems', 'bands', 'endgame'].includes(options.tab) ? options.tab : 'creature';
  const body = `<div class="biome-summary">
      <span class="chip">🌍 1,000 tiers</span>
      <span class="chip">🧬 32-field records</span>
      <span class="chip">📚 9 world categories</span>
      <span class="chip">🪐 one shared seat</span>
    </div>
    <div class="card" style="padding:10px;margin-top:8px">
      <div style="display:flex;gap:6px;align-items:center">
        <button class="btn btn-ghost btn-sm" type="button" data-we-step="-1" aria-label="Previous tier">‹</button>
        <input data-we-tier type="number" min="1" max="1000" step="1" value="${tier}" aria-label="Tier number" style="flex:1;min-width:0;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid var(--line);color:var(--text);font-size:15px;font-weight:800;text-align:center">
        <button class="btn btn-ghost btn-sm" type="button" data-we-step="1" aria-label="Next tier">›</button>
        <button class="btn btn-soft btn-sm" type="button" data-we-random aria-label="Random tier">🎲</button>
        <button class="btn btn-soft btn-sm" type="button" data-we-mine aria-label="My active creature's tier">📍 Mine</button>
      </div>
      <input data-we-slider type="range" min="1" max="1000" step="1" value="${tier}" aria-label="Scrub tiers" style="width:100%;margin-top:8px;accent-color:var(--accent)">
      <div class="between" style="margin-top:4px"><span class="tiny muted">Drag to chart the ladder</span><span class="chip tiny" data-we-tier-label>Tier ${tier}</span></div>
    </div>
    ${worldEngineTabsHTML(tab)}
    <div data-we-panel style="margin-top:8px"></div>`;
  worldEngineSheet = openSheet({
    title: '🌍 World Engine',
    sub: 'Every creature, world record, ascension band and endgame route, resolved from the live ladder.',
    body,
    onMount: (root, close) => {
      const sheet = root.querySelector('.sheet');
      const panel = root.querySelector('[data-we-panel]');
      const input = root.querySelector('[data-we-tier]');
      const slider = root.querySelector('[data-we-slider]');
      const tierLabel = root.querySelector('[data-we-tier-label]');
      if (!sheet || !panel) return;

      function paint() {
        const profile = worldEngineProfileFor(tier);
        if (input && document.activeElement !== input) input.value = String(tier);
        if (slider) slider.value = String(tier);
        if (tierLabel) tierLabel.textContent = `Tier ${tier}`;
        sheet.querySelectorAll('[data-we-tab]').forEach((button) => {
          button.classList.toggle('on', button.dataset.weTab === tab);
        });
        panel.innerHTML = tab === 'world' ? worldEngineWorldHTML(profile)
          : tab === 'systems' ? worldEngineSystemsHTML(profile)
          : tab === 'bands' ? worldEngineBandsHTML(profile)
            : tab === 'endgame' ? worldEngineEndgameHTML(profile)
              : worldEngineProfileHTML(profile);
        panel.querySelectorAll('[data-we-record]').forEach((button) => {
          button.addEventListener('click', () => openWorldEngineRecord(button.dataset.weRecord, paint, Number(button.dataset.weRecordTier || 0)));
        });
        panel.querySelectorAll('[data-we-file-tier]').forEach((button) => {
          button.addEventListener('click', () => {
            if (typeof Actions === 'undefined' || typeof Actions.discoverWorldContent !== 'function') {
              if (typeof toast === 'function') toast('The world codex is unavailable in this build.', '⚠️');
              return;
            }
            const res = Actions.discoverWorldContent(profile.records.map((record) => record.id));
            if (typeof toast === 'function') toast(res.records.length ? `Filed ${res.records.length} record${res.records.length === 1 ? '' : 's'} at tier ${tier}.` : 'Every record at this tier is already filed.', '🗂️');
            paint();
          });
        });
        panel.querySelector('[data-we-copy]')?.addEventListener('click', async () => {
          const text = worldEngineProfileText(profile);
          let copied = false;
          if (typeof copyToClipboard === 'function') copied = await copyToClipboard(text);
          if (!copied) {
            try {
              const area = document.createElement('textarea');
              area.value = text;
              area.setAttribute('readonly', '');
              area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
              document.body.appendChild(area);
              area.select();
              copied = document.execCommand('copy');
              area.remove();
            } catch (err) { copied = false; }
          }
          if (typeof toast === 'function') toast(copied ? 'World Engine profile copied.' : 'The browser blocked the copy.', copied ? '📋' : '⚠️');
        });
        panel.querySelectorAll('[data-we-link]').forEach((button) => {
          button.addEventListener('click', () => {
            const key = button.dataset.weLink;
            if (typeof close === 'function') close();
            setTimeout(() => {
              if (key === 'tiers' && typeof openTierLadder === 'function') openTierLadder();
              else if (key === 'band' && typeof openBandTable === 'function') openBandTable();
              else if (key === 'ascension' && typeof openAscensionCodex === 'function') openAscensionCodex();
              else if (key === 'breeding' && typeof openBreedingCodex === 'function') openBreedingCodex();
              else if (key === 'market' && typeof openMarketScreen === 'function') openMarketScreen();
              else if (key === 'quests' && typeof openDistrictQuests === 'function') openDistrictQuests();
              else if (key === 'care' && typeof openCareCodex === 'function') openCareCodex();
              else if (key === 'homes' && typeof openHomesSheet === 'function') openHomesSheet();
              else if (key === 'weather' && typeof openWeatherSheet === 'function') openWeatherSheet();
              else if (key === 'biomes' && typeof openBiomeAtlas === 'function') openBiomeAtlas();
              else if (key === 'play' && typeof App !== 'undefined' && typeof App.go === 'function') App.go('play');
              else if (key === 'living' && typeof openLivingWorld === 'function') openLivingWorld();
            }, 30);
          });
        });
      }

      function setTier(next) {
        tier = worldEngineClamp(next, 1, 1000);
        paint();
      }

      sheet.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;
        const step = event.target.closest('[data-we-step]');
        if (step) { setTier(tier + Number(step.dataset.weStep || 0)); return; }
        const tabButton = event.target.closest('[data-we-tab]');
        if (tabButton && tabButton.dataset.weTab) { tab = tabButton.dataset.weTab; paint(); return; }
        if (event.target.closest('[data-we-random]')) { setTier(1 + Math.floor(Math.random() * 1000)); return; }
        if (event.target.closest('[data-we-mine]')) {
          const mine = worldEngineTierFromMine();
          if (mine) setTier(mine);
          else if (typeof toast === 'function') toast('Hatch or select a creature to find its tier.', '📍');
          return;
        }
        const bandButton = event.target.closest('[data-we-band]');
        if (bandButton) setTier(Number(bandButton.dataset.weBand || 1));
      });
      input?.addEventListener('change', () => setTier(input.value));
      input?.addEventListener('keydown', (event) => { if (event.key === 'Enter') setTier(input.value); });
      slider?.addEventListener('input', () => setTier(slider.value));
      paint();
    },
  });
  return worldEngineSheet;
}

if (typeof window !== 'undefined') {
  window.openWorldEngine = openWorldEngine;
  window.openWorldEngineRecord = openWorldEngineRecord;
}
