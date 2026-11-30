/* The 1,000-Tier Ladder screen: every band, where your creatures stand,
   the Origin creature that occupies tier 745, and the one seat at 1000. */

let tierLadderSheet = null;

function tierBandCardHTML(band) {
  /* The mortal band is the age ladder itself; every other band lists titles. */
  const titles = band.key === 'mortal'
    ? TIER_AGES.map((age) => `${age.icon} ${age.name}`).join(' · ')
    : band.titles.map((title) => `${title}${band.grades > 1 ? ` I–${tierRoman(band.grades)}` : ''}`).join(' · ');
  const abilities = (band.abilities || []).map((name) => `<span class="chip">${esc(name)}</span>`).join(' ');
  const visuals = (band.visuals || []).map((name) => `<span class="chip">${esc(name)}</span>`).join(' ');
  return `<div class="card" style="padding:11px;margin-top:8px;border-left:4px solid ${band.accent}">
    <div style="display:flex;gap:8px;align-items:flex-start">
      <span style="font-size:22px">${band.icon}</span>
      <div style="flex:1;min-width:0">
        <b class="tiny" style="display:block">${esc(band.name)} <span class="muted">· tiers ${band.from}–${band.to}${band.unique ? ' · unique' : ''}</span></b>
        <span class="tiny muted">${esc(band.blurb)}</span>
      </div>
      <span class="chip tiny">${band.to - band.from + 1}</span>
    </div>
    <div class="tiny" style="margin-top:6px"><span class="muted">Titles · </span>${esc(titles)}</div>
    ${abilities ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${abilities}</div>` : ''}
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${visuals}</div>
    <div class="tiny muted" style="margin-top:6px">Endgame · ${esc(band.endgame || '')}${band.unique ? ' · one creature only' : ''}</div>
  </div>`;
}

function tierStatRowsHTML(values) {
  const max = Math.max.apply(null, TIER_STAT_KEYS.map((key) => Number(values[key]) || 0)) || 1;
  return TIER_STAT_KEYS.map((key) => {
    const meta = TIER_STAT_META[key];
    const value = Number(values[key]) || 0;
    return `<div style="display:flex;align-items:center;gap:6px;margin-top:3px">
      <span class="tiny" style="flex:0 0 122px">${meta.icon} ${esc(meta.label)}</span>
      <span style="flex:1;height:6px;border-radius:3px;background:var(--line);overflow:hidden"><span style="display:block;height:100%;width:${Math.max(2, Math.round(value / max * 100))}%;background:var(--accent)"></span></span>
      <span class="tiny" style="flex:0 0 64px;text-align:right">${value.toLocaleString()}</span>
    </div>`;
  }).join('');
}

function tierCreatureHTML() {
  const creature = TIER_CREATURE;
  const rank = tierRank(creature.tier);
  const age = TIER_AGES_BY_KEY[creature.age];
  const rarity = TIER_RARITIES_BY_KEY[creature.rarity];
  const rows = [
    ['Species', creature.species], ['Gender', creature.gender], ['Age', age.name],
    ['Rarity', rarity.name], ['Ascension', `${rank.band.name} · ${rank.label}`],
    ['Element', creature.elements.map((key) => `${ASCENSION_ELEMENTS[key].icon} ${ASCENSION_ELEMENTS[key].name}`).join(' · ')],
    ['Personality', creature.personality.join(' · ')], ['Habitat', creature.habitat], ['Affinity', creature.affinity],
    ['Temperament', creature.temperament], ['Favourite food', creature.food], ['Birth season', creature.season],
    ['Birth moon', creature.moon],
  ].map(([label, value]) => `<div class="tiny" style="display:flex;gap:8px;padding:2px 0"><span class="muted" style="flex:0 0 100px">${esc(label)}</span><span style="flex:1;min-width:0">${esc(String(value))}</span></div>`).join('');
  const appearance = Object.entries(creature.appearance).map(([key, value]) => `<div class="tiny" style="padding:2px 0"><span class="muted">${esc(key)} · </span>${esc(String(value))}</div>`).join('');
  const passives = creature.passives.map((ability) => `<div class="tiny" style="padding:3px 0"><b>${esc(ability.name)}</b><span class="muted" style="display:block">${esc(ability.blurb)}</span></div>`).join('');
  const abilities = creature.abilities.map((ability) => `<div class="tiny" style="padding:3px 0"><b>${esc(ability.kind)} · ${esc(ability.name)}</b><span class="muted" style="display:block">${esc(ability.blurb)}</span></div>`).join('');
  const ultimates = creature.ultimates.map((ability) => `<div class="tiny" style="padding:3px 0"><b>${esc(ability.name)}</b><span class="muted" style="display:block">${esc(ability.blurb)}</span></div>`).join('');
  const collection = Object.entries(creature.collection).map(([key, value]) => `<div class="tiny" style="padding:2px 0"><span class="muted">${esc(key)} · </span>${esc(String(value))}</div>`).join('');
  const lore = Object.entries(creature.lore).map(([key, text]) => `<details style="margin-top:5px"><summary class="tiny" style="cursor:pointer;text-transform:capitalize">${esc(key)}</summary><p class="tiny" style="margin:5px 0 0">${esc(text)}</p></details>`).join('');
  const ascension = creature.ascensionPath.map((row) => `<div class="tiny" style="padding:2px 0"><b>Tier ${row.tier}</b> · ${esc(row.band)} <span class="muted">— ${esc(row.note)}</span></div>`).join('');

  return `<div class="card" style="padding:14px;margin-top:12px;border:1px solid ${rank.band.accent}">
    <div style="display:flex;gap:12px;align-items:flex-start">
      <div style="font-size:44px;line-height:1">🔥</div>
      <div style="flex:1;min-width:0">
        <b style="display:block;font-size:18px">${esc(creature.name)}</b>
        <span class="tiny muted">“${esc(creature.nickname)}” · ${esc(creature.species)}</span>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
          <span class="chip" style="border-color:${rank.band.accent}">📜 Tier ${rank.tier} · ${esc(rank.label)}</span>
          <span class="chip">${rarity.icon} ${esc(rarity.name)}</span>
          <span class="chip">${age.icon} ${esc(age.name)}</span>
          <span class="chip">🌍 Impact ${creature.worldImpact}</span>
          <span class="chip">⚔️ PvP ${creature.pvp.rating}</span>
          <span class="chip">🐉 Raid ${creature.raid.rating}</span>
          <span class="chip" style="border-color:${rank.band.accent}">🔥 Obtainable · Band Table</span>
        </div>
      </div>
    </div>
    <p class="tiny" style="margin-top:8px">${esc(creature.origin)}</p>
    <details style="margin-top:8px" open><summary class="tiny" style="cursor:pointer"><b>Profile</b></summary><div style="margin-top:5px">${rows}</div></details>
    <details style="margin-top:8px"><summary class="tiny" style="cursor:pointer"><b>Appearance &amp; visual effects</b></summary><div style="margin-top:5px">${appearance}
      <div class="tiny" style="margin-top:5px"><span class="muted">Rarity effect · </span>${esc(creature.visuals.rarity)}</div>
      <div class="tiny"><span class="muted">Band effect · </span>${esc(creature.visuals.band)}</div>
      <div class="tiny"><span class="muted">Idle · </span>${esc(creature.appearance.idle)}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${creature.appearance.extras.map((row) => `<span class="chip">${esc(row)}</span>`).join(' ')}${creature.mutations.map((key) => `<span class="chip">${ASCENSION_MUTATIONS_BY_KEY[key].icon} ${esc(ASCENSION_MUTATIONS_BY_KEY[key].name)}</span>`).join(' ')}</div>
    </div></details>
    <details style="margin-top:8px"><summary class="tiny" style="cursor:pointer"><b>Stats (17)</b></summary><div style="margin-top:5px">${tierStatRowsHTML(creature.baseStats)}</div></details>
    <details style="margin-top:8px"><summary class="tiny" style="cursor:pointer"><b>Passives (${creature.passives.length})</b></summary>${passives}</details>
    <details style="margin-top:8px"><summary class="tiny" style="cursor:pointer"><b>Abilities (${creature.abilities.length})</b></summary>${abilities}</details>
    <details style="margin-top:8px"><summary class="tiny" style="cursor:pointer"><b>Ultimates (${creature.ultimates.length})</b></summary>${ultimates}</details>
    <details style="margin-top:8px"><summary class="tiny" style="cursor:pointer"><b>Evolution &amp; ascension path</b></summary>
      ${creature.evolution.map((row, index) => {
        const rowAge = TIER_AGES[index];
        return `<div class="tiny" style="padding:2px 0"><b>${rowAge.icon} ${esc(row.name)}</b> <span class="muted">(${rowAge.name})</span><span class="muted" style="display:block">${esc(row.blurb)}</span></div>`;
      }).join('')}
      <div style="margin-top:6px">${ascension}</div>
    </details>
    <details style="margin-top:8px"><summary class="tiny" style="cursor:pointer"><b>Breeding</b></summary><div style="margin-top:5px">
      <div class="tiny"><span class="muted">Partners · </span>${esc(creature.breeding.partners.join(' · '))}</div>
      <div class="tiny"><span class="muted">Inherits · </span>${esc(creature.breeding.inherits.join(' · '))}</div>
      <div class="tiny"><span class="muted">New elements · </span>${esc(creature.breeding.newElements.join(' · '))}</div>
      <div class="tiny"><span class="muted">Variants · </span>${esc(creature.breeding.variants.join(' · '))}</div>
      <div class="tiny"><span class="muted">Compatibility · </span>${esc(creature.breeding.compatibility)}</div>
    </div></details>
    <details style="margin-top:8px"><summary class="tiny" style="cursor:pointer"><b>Collection · PvP · Raid · Kingdom</b></summary><div style="margin-top:5px">${collection}
      <div class="tiny" style="margin-top:5px"><span class="muted">PvP · </span>${creature.pvp.rating} (${esc(creature.pvp.tier)}) — ${esc(creature.pvp.notes)}</div>
      <div class="tiny"><span class="muted">Raid · </span>${creature.raid.rating} (${esc(creature.raid.tier)}) — ${esc(creature.raid.notes)}</div>
      <div class="tiny"><span class="muted">Kingdom · </span>${esc(creature.kingdom.role)} — ${esc(creature.kingdom.buff)}</div>
      <div class="tiny"><span class="muted">Endgame · </span>${esc(creature.endgame)}</div>
    </div></details>
    <details style="margin-top:8px"><summary class="tiny" style="cursor:pointer"><b>Full lore</b></summary>${lore}</details>
  </div>`;
}

function openTierLadder(spriteId) {
  const now = Date.now();
  const sprites = (Array.isArray(state.sprites) ? state.sprites : []).filter((sprite) => sprite && !sprite.retired);
  const rows = sprites.map((sprite) => {
    return { sprite, info: tierForSprite(sprite, now, ascensionPathFor(sprite.id)) };
  }).filter((row) => row.info).sort((a, b) => b.info.tier - a.info.tier);
  const own = rows.slice(0, 12).map((row) => `<div style="display:flex;gap:6px;align-items:center;padding:2px 0">
      <span class="tiny" style="flex:1;min-width:0">${esc(displayName(row.sprite))}</span>
      <span class="chip tiny" style="border-color:${row.info.rank.band.accent}">T${row.info.tier} · ${esc(row.info.rank.label)}</span>
    </div>`).join('') || '<p class="tiny muted">No sprites yet.</p>';
  const holderId = state.ascension ? tierFirstHollowHolder(state.ascension.paths) : null;
  const holder = holderId && typeof findSprite === 'function' ? findSprite(holderId) : null;

  tierLadderSheet = openSheet({
    title: '📜 The 1,000-Tier Ladder',
    sub: 'Ten ages × ten rarities, nine ascension bands, and one seat. Every creature in the Hollow is somewhere on it.',
    body: `<div class="biome-summary">
        <span class="chip">📜 ${TIER_TOTAL} tiers</span>
        <span class="chip">🧬 ${TIER_AGES.length} ages × ${TIER_RARITIES.length} rarities</span>
        <span class="chip">🌀 ${TIER_BANDS.length} bands</span>
        <span class="chip">${holder ? `🪐 First Hollow: ${esc(displayName(holder))}` : '🪐 Tier 1000 unclaimed'}</span>
      </div>
      <button class="btn btn-primary btn-block" type="button" data-band-table style="margin-top:10px">🐉 The Band Table · raids, ranked duels, Cindralith</button>
      <button class="btn btn-soft btn-block" type="button" data-world-engine style="margin-top:7px">🌍 World Engine · every tier's full 32-field profile</button>
      <div class="section-title" style="margin-top:12px"><h2>Your creatures</h2><span>ranked by tier</span></div>
      ${own}
      <div class="section-title" style="margin-top:14px"><h2>The bands</h2><span>${TIER_BANDS.length} ranges, no gaps</span></div>
      ${TIER_BANDS.map(tierBandCardHTML).join('')}
      <div class="section-title" style="margin-top:16px"><h2>Origin creature</h2><span>tier 745 · Ancient Flame V</span></div>
      ${tierCreatureHTML()}
      <div class="section-title" style="margin-top:16px"><h2>The seat</h2><span>tier 1000 · one creature only</span></div>
      <div class="card" style="padding:11px;margin-top:8px;border:1px solid ${TIER_BANDS_BY_KEY.firsthollow.accent}">
        <b class="tiny" style="display:block">🪐 The First Hollow</b>
        <span class="tiny muted">Only one may exist. Taking the First Hollow path claims the seat and refuses every later attempt until that sprite is retired.</span>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${TIER_BANDS_BY_KEY.firsthollow.abilities.map((row) => `<span class="chip">${esc(row)}</span>`).join(' ')}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${TIER_BANDS_BY_KEY.firsthollow.visuals.map((row) => `<span class="chip">${esc(row)}</span>`).join(' ')}</div>
      </div>
      <div class="section-title" style="margin-top:16px"><h2>World</h2><span>biomes, modes, quests, endgame</span></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${TIER_BIOMES.map((row) => `<span class="chip">🗺️ ${esc(row)}</span>`).join(' ')}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${TIER_MODES.map((row) => `<span class="chip">🎮 ${esc(row)}</span>`).join(' ')}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${TIER_QUEST_TYPES.map((row) => `<span class="chip">📜 ${esc(row)}</span>`).join(' ')}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${TIER_ENDGAME.map((row) => `<span class="chip">🏆 ${esc(row)}</span>`).join(' ')}</div>
      <div class="section-title" style="margin-top:16px"><h2>Lore eras</h2><span>${TIER_LORE_ERAS.length} chapters</span></div>
      ${TIER_LORE_ERAS.map((era) => `<details style="margin-top:5px"><summary class="tiny" style="cursor:pointer">${era.icon} ${esc(era.name)}</summary><p class="tiny" style="margin:5px 0 0">${esc(era.text)}</p></details>`).join('')}
      <p class="tiny muted" style="margin-top:12px">A creature’s tier is derived, never stored: base tiers come from its precise age and its line rarity; an ascended creature enters its band at grade I and climbs with bond; tier 1000 is refused to a second claimant.</p>`,
    onMount: (root) => {
      /* Capture phase: the shared sheet stops propagation on its own body, so a
         bubble listener on the overlay would never see these buttons. */
      root.addEventListener('click', (event) => {
        const bandButton = event.target.closest('[data-band-table]');
        if (bandButton) {
          if (typeof openBandTable === 'function') openBandTable();
          return;
        }
        const worldButton = event.target.closest('[data-world-engine]');
        if (worldButton) {
          if (typeof openWorldEngine === 'function') {
            if (tierLadderSheet && tierLadderSheet.close) tierLadderSheet.close();
            setTimeout(() => openWorldEngine({ tier: spriteId ? (tierForSprite(findSprite(spriteId)) || {}).tier : 1 }), 30);
          }
          return;
        }
        if (!event.target.closest('[data-tier-ascension]')) return;
        if (tierLadderSheet && tierLadderSheet.close) tierLadderSheet.close();
        if (typeof openAscensionCodex === 'function') setTimeout(() => openAscensionCodex(spriteId || null), 30);
      }, true);
    },
  });
}

if (typeof window !== 'undefined') window.openTierLadder = openTierLadder;
