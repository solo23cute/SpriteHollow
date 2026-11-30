/* Ascension Codex: the age × rarity ladder, the four secret paths, and the
   flagship creature the ladder was built around. */

let ascensionSheet = null;

function ascensionProfileRowsHTML(flag) {
  const rows = [
    ['Species', flag.species], ['Gender', flag.gender], ['Element', flag.elements.map((key) => `${ASCENSION_ELEMENTS[key].icon} ${ASCENSION_ELEMENTS[key].name}`).join(' · ')],
    ['Personality', flag.personality.join(' · ')], ['Habitat', flag.habitat], ['Affinity', flag.affinity],
    ['Temperament', flag.temperament], ['Favourite food', flag.food],
    ['Birth season', flag.season], ['Birth moon', flag.moon],
  ];
  return rows.map(([label, value]) => `<div class="tiny" style="display:flex;gap:8px;padding:3px 0"><span class="muted" style="flex:0 0 92px">${esc(label)}</span><span style="flex:1;min-width:0">${esc(String(value))}</span></div>`).join('');
}

function ascensionStatsHTML(stats) {
  const max = Math.max.apply(null, stats.rows.map((row) => row.value)) || 1;
  return stats.rows.map((row) => `<div style="display:flex;align-items:center;gap:6px;margin-top:3px">
    <span class="tiny" style="flex:0 0 104px">${row.icon} ${esc(row.label)}</span>
    <span style="flex:1;height:6px;border-radius:3px;background:var(--line);overflow:hidden"><span style="display:block;height:100%;width:${Math.max(2, Math.round(row.value / max * 100))}%;background:var(--accent)"></span></span>
    <span class="tiny" style="flex:0 0 62px;text-align:right">${row.value.toLocaleString()}</span>
  </div>`).join('');
}

function ascensionFlagshipHTML() {
  const flag = ASCENSION_FLAGSHIP;
  /* The card claims a lifetime multiplier, so the block shows base × lifetime. */
  const stats = ascensionFlagshipStats();
  const rank = stats.rank;
  const lifetime = stats.mult;
  const appearance = [
    ['Height', flag.appearance.height], ['Weight', flag.appearance.weight], ['Body', flag.appearance.body],
    ['Eyes', flag.appearance.eyes], ['Aura', flag.appearance.aura], ['Coat', flag.appearance.coat],
    ['Wings', flag.appearance.wings], ['Tail', flag.appearance.tail], ['Horns', flag.appearance.horns],
    ['Markings', flag.appearance.markings], ['Glow', flag.appearance.glow], ['Particles', flag.appearance.particles],
    ['Idle', flag.appearance.idle],
  ].map(([label, value]) => `<div class="tiny" style="padding:2px 0"><span class="muted">${esc(label)} · </span>${esc(value)}</div>`).join('');
  const abilities = flag.abilities.map((ability) => `<div class="tiny" style="padding:4px 0"><b>${esc(ability.kind)} · ${esc(ability.name)}</b><span class="muted" style="display:block">${esc(ability.blurb)}</span></div>`).join('');
  const collection = [
    ['Collection', flag.collection.number], ['Set', flag.collection.set], ['Trade value', flag.collection.trade],
    ['Market value', flag.collection.market], ['Discovered', flag.collection.discovered], ['Spawn region', flag.collection.region],
    ['Capture difficulty', flag.collection.difficulty], ['Collector rating', flag.collection.rating],
  ].map(([label, value]) => `<div class="tiny" style="padding:2px 0"><span class="muted">${esc(label)} · </span>${esc(value)}</div>`).join('');
  const lore = Object.entries(flag.lore).map(([key, text]) => `<details style="margin-top:6px"><summary class="tiny" style="cursor:pointer;text-transform:capitalize">${esc(key.replace(/([A-Z])/g, ' $1'))}</summary><p class="tiny" style="margin:6px 0 0">${esc(text)}</p></details>`).join('');

  return `<div class="card" style="padding:14px;margin-top:12px;border:1px solid ${rank.rarity.accent}">
    <div style="display:flex;gap:12px;align-items:flex-start">
      <div style="font-size:44px;line-height:1">${rank.rarity.icon}</div>
      <div style="flex:1;min-width:0">
        <b style="display:block;font-size:18px">${esc(flag.name)}</b>
        <span class="tiny muted">“${esc(flag.nickname)}” · ${esc(flag.species)}</span>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
          <span class="chip" style="border-color:${rank.rarity.accent}">${rank.rarity.icon} ${esc(rank.label)}</span>
          <span class="chip">${rank.rarity.effect}</span>
          ${flag.elements.map((key) => `<span class="chip">${ASCENSION_ELEMENTS[key].icon} ${esc(ASCENSION_ELEMENTS[key].name)}</span>`).join('')}
          <span class="chip">Age ×${(1 + rank.stage.mult).toFixed(2)}</span>
          <span class="chip">Rarity ×${rank.rarity.mult}</span>
          <span class="chip">Lifetime ×${lifetime}</span>
        </div>
      </div>
    </div>
    <p class="tiny" style="margin-top:8px">${esc(flag.origin)}</p>
    <details style="margin-top:10px" open><summary class="tiny" style="cursor:pointer"><b>Profile</b></summary><div style="margin-top:6px">${ascensionProfileRowsHTML(flag)}</div></details>
    <details style="margin-top:10px"><summary class="tiny" style="cursor:pointer"><b>Appearance</b></summary><div style="margin-top:6px">${appearance}
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${flag.appearance.extras.map((row) => `<span class="chip">${esc(row)}</span>`).join(' ')}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${flag.mutations.map((key) => `<span class="chip">${ASCENSION_MUTATIONS_BY_KEY[key].icon} ${esc(ASCENSION_MUTATIONS_BY_KEY[key].name)}</span>`).join(' ')}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${flag.titles.map((row) => `<span class="chip">🏷️ ${esc(row)}</span>`).join(' ')}</div>
    </div></details>
    <details style="margin-top:10px"><summary class="tiny" style="cursor:pointer"><b>Stats · base × ${lifetime}</b></summary>
      <div class="tiny muted" style="margin-top:4px">Recorded base values multiplied by the card’s lifetime multiplier (rarity ×${rank.rarity.mult} · age ×${(1 + rank.stage.mult).toFixed(2)}).</div>
      <div style="margin-top:6px">${ascensionStatsHTML(stats)}</div></details>
    <details style="margin-top:10px"><summary class="tiny" style="cursor:pointer"><b>Abilities</b></summary>${abilities}</details>
    <details style="margin-top:10px"><summary class="tiny" style="cursor:pointer"><b>Evolution line</b></summary><div style="margin-top:6px">${flag.evolution.map((row) => `<div class="tiny" style="padding:2px 0"><b>${ASCENSION_STAGES_BY_KEY[row.stage].icon} ${esc(row.name)}</b> <span class="muted">(${ASCENSION_STAGES_BY_KEY[row.stage].name})</span><span class="muted" style="display:block">${esc(row.blurb)}</span></div>`).join('')}</div></details>
    <details style="margin-top:10px"><summary class="tiny" style="cursor:pointer"><b>Collection data</b></summary><div style="margin-top:6px">${collection}</div></details>
    <details style="margin-top:10px"><summary class="tiny" style="cursor:pointer"><b>Full lore</b></summary>${lore}</details>
  </div>`;
}

function ascensionPathCardHTML(path, sprite) {
  const rows = path.state ? path.state.requirements.map((row) => `<div class="tiny" style="padding:1px 0">${row.met ? '✅' : '⬜'} ${esc(row.label)} <span class="muted">· ${esc(row.detail)}</span></div>`).join('') : '';
  const button = sprite
    ? (path.taken
      ? '<span class="chip">Ascended</span>'
      : `<button class="btn btn-sm ${path.state && path.state.ready ? 'btn-gold' : 'btn-soft'}" data-ascend="${path.key}" ${path.state && path.state.ready ? '' : 'disabled'}>${path.state && path.state.ready ? 'Ascend' : 'Not yet'}</button>`)
    : '<span class="tiny muted">Open a sprite to see its progress.</span>';
  return `<div class="card" style="padding:11px;margin-top:8px;border-left:3px solid ${ASCENSION_RARITIES[path.rarity].accent}">
    <div style="display:flex;gap:8px;align-items:flex-start"><span style="font-size:22px">${path.icon}</span>
      <div style="flex:1;min-width:0"><b class="tiny" style="display:block">${esc(path.name)} → ${ASCENSION_RARITIES[path.rarity].icon} ${esc(ASCENSION_RARITIES[path.rarity].name)}</b>
      <span class="tiny muted">${esc(path.blurb)}</span></div>${button}</div>
    <div style="margin-top:6px">${rows}</div>
  </div>`;
}

function openAscensionCodex(spriteId) {
  const now = Date.now();
  const focus = spriteId && typeof findSprite === 'function' ? findSprite(spriteId) : (typeof activeSprite === 'function' ? activeSprite() : null);
  const entry = focus ? ascensionForSprite(focus, now) : null;
  const ascended = ascensionSprites(now);
  const relics = ascensionRelics();
  const relicHTML = relics.map((relic) => `<span class="chip" title="${esc(relic.source || '')}">${relic.icon} ${esc(relic.name)} ${relic.have ? '✓' : '—'}</span>`).join(' ');
  const paths = ascensionPathsFor(focus, now);

  const own = ascended.map((row) => {
    const pathsForRow = ascensionPathsFor(row.sprite, now);
    const ready = pathsForRow.filter((path) => !path.taken && path.state && path.state.ready);
    const current = pathsForRow.find((path) => path.taken);
    const tierRow = tierForSprite(row.sprite, now, row.path);
    const rankLabel = `${tierRow.rank.label} · T${tierRow.tier}`;
    const rankAccent = tierRow.rank.rarity.accent;
    /* The chip keeps the creature's own tier icon; an ascension-path sprite,
       which has no line rarity of its own, uses the slot icon. */
    const rankIcon = (!row.path && spriteRarity(row.sprite).icon) || tierRow.rank.rarity.icon;
    /* The chip counts tiers, so the age beside it is the ladder's precise
       age too: a 100-day sprite is Adolescent (T41-50), never Mature. */
    const rowAge = tierRow.age;
    return `<button class="card" data-asc-focus="${esc(String(row.sprite.id))}" style="text-align:left;padding:9px;margin-top:6px;width:100%">
      <span style="display:flex;gap:8px;align-items:center">
        <b class="tiny" style="flex:1;min-width:0">${esc(typeof displayName === 'function' ? displayName(row.sprite) : row.sprite.name)}</b>
        <span class="chip tiny" style="border-color:${rankAccent}">${rankIcon} ${esc(rankLabel)}</span>
      </span>
      <span class="tiny muted" style="display:block;margin-top:2px">${rowAge.icon} ${esc(rowAge.name)} · ${row.facts.elementRow.icon} ${row.facts.elementRow.name}${row.mutation ? ` · ${row.mutation.icon} ${row.mutation.name}` : ''}${current ? ` · ${current.icon} ${current.name}` : ''}${ready.length ? ` · ${ready.length} path ready` : ''}</span>
    </button>`;
  }).join('') || '<p class="tiny muted">No sprites in the Hollow yet.</p>';

  /* A line sprite is read through the tier ladder; a secret path sprite has
     no line rarity, so it keeps its own ascension stat block. Both return the
     lifetime multiplier, so the card never recomputes it. */
  const focusTier = entry ? tierForSprite(focus, now, entry.path) : null;
  const focusStats = entry ? (entry.path ? entry.stats : tierStats(focus.id, focusTier.age.key, focusTier.rarityKey)) : null;
  const focusMult = focusStats ? focusStats.mult : 1;
  const focusLabel = entry ? `${focusTier.rank.label} · T${focusTier.tier}` : '';
  const focusIcon = entry ? ((!entry.path && spriteRarity(focus).icon) || focusTier.rank.rarity.icon) : '';
  const focusCard = entry ? `<div class="card" style="padding:11px;margin-top:12px">
      <div style="display:flex;gap:8px;align-items:center"><b style="flex:1;min-width:0">${esc(typeof displayName === 'function' ? displayName(entry.sprite) : entry.sprite.name)}</b>
        <span class="chip" style="border-color:${focusTier.rank.rarity.accent}">${focusIcon} ${esc(focusLabel)}</span></div>
      <span class="tiny muted" style="display:block;margin-top:2px">${focusTier.age.icon} ${esc(focusTier.age.name)} · ${entry.facts.elementRow.icon} ${esc(entry.facts.elementRow.name)}${entry.title ? ` · 🏷️ ${esc(entry.title)}` : ''}${entry.path ? ` · ${ASCENSION_PATHS_BY_KEY[entry.path].icon} ${esc(ASCENSION_PATHS_BY_KEY[entry.path].name)}` : ''}</span>
      <div class="tiny muted" style="margin-top:4px">${entry.path
        ? `Ascension grade ${esc(focusTier.rank.gradeLabel)} · bond ${entry.facts.bond}/100`
        : `Lifetime rank multiplier ×${focusMult.toFixed(2)} (rarity ×${focusTier.rank.rarity.mult} · age ×${(1 + focusTier.age.mult).toFixed(2)})`}</div>
      <details style="margin-top:6px"><summary class="tiny" style="cursor:pointer">${entry.path ? 'Stats at this ascension' : 'Stats at this tier'}</summary><div style="margin-top:4px">${ascensionStatsHTML(focusStats)}</div></details>
    </div>` : '';

  ascensionSheet = openSheet({
    title: '🌌 Ascension Codex',
    sub: `${TIER_AGES.length} ladder ages × ${ASCENSION_RARITY_KEYS.length} ranks. Age comes from the day a sprite was born; rarity from its line — or from one of four secret ascensions.`,
    body: `<div class="biome-summary">
        <span class="chip">✨ ${TIER_AGES.length} ladder ages</span>
        <span class="chip">💠 ${ASCENSION_RARITY_KEYS.length} ranks</span>
        <span class="chip">🪐 ${ascended.filter((row) => row.path).length} ascended</span>
        <span class="chip">🏺 ${relics.filter((relic) => relic.have).length}/${relics.length} relics</span>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${relicHTML}</div>
      <button class="btn btn-soft btn-block" data-tier-ladder style="margin-top:8px">📜 The 1,000-Tier Ladder</button>
      <div class="tiny muted" style="margin-top:6px">Reference rarity scale — ${ASCENSION_HATCH_KEYS.map((key) => `${ASCENSION_RARITIES[key].name} ${ASCENSION_RARITIES[key].spawn}%`).join(' · ')}. These are the rarity scale's reference odds, not a hatch roll: a sprite's rank comes from its own line. The four secrets are ascension-only: ${ASCENSION_RARITY_KEYS.filter((key) => ASCENSION_RARITIES[key].secret).map((key) => `${ASCENSION_RARITIES[key].name} ${ASCENSION_RARITIES[key].spawn}%`).join(' · ')}.</div>
      ${ascensionFlagshipHTML()}
      <div class="section-title" style="margin-top:16px"><h2>Your Hollow</h2><span>age × rarity for every sprite</span></div>
      ${own}
      ${focusCard}
      <div class="section-title" style="margin-top:16px"><h2>Secret ascensions</h2><span>${focus ? (typeof displayName === 'function' ? displayName(focus) : 'This sprite') : 'open a sprite first'}</span></div>
      ${paths.map((path) => ascensionPathCardHTML(path, focus)).join('')}
      <p class="tiny muted" style="margin-top:12px">A relic is never stored. It is a fact about the save — a Shadow or Dream guardian win, eleven charted dimensions, ten duels — so it cannot be granted twice or lost on reload. Ascending records one fact per sprite and pays 120 coins and 80 Keeper XP.</p>`,
    onMount: (root) => {
      root.addEventListener('click', (event) => {
        const focusHit = event.target.closest('[data-asc-focus]');
        if (focusHit) {
          const id = focusHit.dataset.ascFocus;
          if (ascensionSheet && ascensionSheet.close) ascensionSheet.close();
          openAscensionCodex(id);
          return;
        }
        if (event.target.closest('[data-tier-ladder]')) {
          if (ascensionSheet && ascensionSheet.close) ascensionSheet.close();
          if (typeof openTierLadder === 'function') setTimeout(() => openTierLadder(focus ? focus.id : null), 30);
          return;
        }
        const hit = event.target.closest('[data-ascend]');
        if (!hit || !focus) return;
        const result = ascensionAscend(focus.id, hit.dataset.ascend);
        if (!result.ok) {
          const reasons = {
            requirements: `Not yet — ${(result.missing || []).join(', ')}.`,
            ascended: 'This sprite has already taken a path.',
            sprite: 'That sprite is no longer here.',
            unique: 'Tier 1000 already has its creature. Only one First Hollow may exist.',
          };
          if (typeof toast === 'function') toast(reasons[result.reason] || 'That path is closed.', '🌌');
          return;
        }
        if (typeof toast === 'function') toast(`${result.label}${result.title ? ` — ${result.title}` : ''}. +${result.coins} coins, +${result.xp} Keeper XP.`, result.path.icon);
        if (typeof Sfx !== 'undefined' && Sfx.win) Sfx.win();
        if (ascensionSheet && ascensionSheet.close) ascensionSheet.close();
        openAscensionCodex(focus.id);
        if (typeof App !== 'undefined' && App.refresh) App.refresh();
      });
    },
  });
}

if (typeof window !== 'undefined') window.openAscensionCodex = openAscensionCodex;
