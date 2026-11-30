/* Hatch Codex: the egg bands, pity, growth stages, ranks, mutations, biome
   eggs, ascension and fusion in one sheet, with the active sprite's live
   stage, rank and mutation at the top. Data lives in data-hatch-system.js. */

function hatchRowHTML(icon, title, sub, right = '') {
  return `<div class="bond-rank-row">
    <span class="bond-rank-icon">${icon}</span>
    <span class="bond-rank-copy"><b>${esc(title)}</b><span class="tiny muted">${sub}</span></span>
    ${right ? `<span class="chip">${esc(right)}</span>` : ''}
  </div>`;
}

/* Every rung of the shipped ladder, top to bottom: rank number, stars, the
   breeds that hatch there and the tier egg's price. This is the "see all the
   tiers" list, so it reads straight from the live registries. */
function hatchTierAtlasHTML() {
  const order = typeof RARITY_TIER_ORDER !== 'undefined' && Array.isArray(RARITY_TIER_ORDER) ? RARITY_TIER_ORDER : [];
  const rows = typeof SPRITE_PUFFLE_FAMILY !== 'undefined' && Array.isArray(SPRITE_PUFFLE_FAMILY) ? SPRITE_PUFFLE_FAMILY : [];
  if (!order.length) return '<p class="tiny muted">The rarity ladder is not loaded.</p>';
  return order.map((key, i) => {
    const spec = (typeof RARITY_SPEC !== 'undefined' && RARITY_SPEC[key]) || {};
    const tier = typeof puffleRarityTier === 'function' ? puffleRarityTier(key) : null;
    const stars = tier && tier.stars ? '★'.repeat(Math.min(12, tier.stars)) : '';
    const family = rows.find((row) => (row.eggRarity || row.rarity) === key) || null;
    const breeds = rows.filter((row) => (row.eggRarity || row.rarity) === key).map((row) => row.name);
    const egg = typeof TIER_EGG_META !== 'undefined' ? TIER_EGG_META[key] : null;
    const price = egg && Number.isFinite(egg.price) ? `${egg.price.toLocaleString()}c` : '';
    const shells = egg && typeof tierEggShells === 'function' ? tierEggShells(key).length : 0;
    /* The codex is where a band is chosen, so it also names the puffle care
       that band's first family actually asks for. Same table as feeding and
       fetch, not a second set of guesses. */
    const comforts = family && typeof puffleComfortsFor === 'function'
      ? puffleComfortsFor({ element: family.key, breed: 'puff', stage: 'adult' }) : null;
    const care = comforts && comforts.food && comforts.toy
      ? ` · 🍽️ ${esc(comforts.food.name)} · 🧸 ${esc(comforts.toy.name)}` : '';
    return hatchRowHTML(spec.icon || '⭐', `${i + 1}. ${spec.name || key}`,
      `${stars}${breeds.length ? ` · ${esc(breeds.slice(0, 3).join(', '))}${breeds.length > 3 ? ` +${breeds.length - 3}` : ''}` : ' · no breed'}${care}`,
      `${price}${shells > 1 ? ` · ${shells} shells` : ''}`);
  }).join('');
}

function hatchBandTableHTML() {
  return HATCH_EGG_BANDS.map((band) => {
    const contents = band.contents.map((entry) => `${entry.name} ${entry.weight}%`).join(' · ');
    const breeds = hatchBandBreeds(band.key).map((row) => row.name).slice(0, 4).join(', ');
    return hatchRowHTML(band.icon, band.name,
      `${band.chance}% · ${esc(contents)} · ${esc(band.bonuses.join(', '))}`
      + (breeds ? ` · hatches ${esc(breeds)}` : ''),
      band.hidden ? 'hidden' : `${band.chance}%`);
  }).join('');
}

/* The rule and the saved streak read as one line: the codex documents pity, so
   it prints how far the next guarantee is rather than only the ceiling. */
function hatchPityTableHTML() {
  const pity = typeof state !== 'undefined' && state.eggPity ? state.eggPity : null;
  return HATCH_PITY_RULES.map((rule) => {
    const progress = pity && typeof hatchPityProgress === 'function'
      ? hatchPityProgress(rule.key, pity[rule.key]) : null;
    const live = progress ? (progress.ready ? ' · ⚡ due now' : ` · ${progress.remaining} to go`) : '';
    return hatchRowHTML('🎯', rule.name, `Guaranteed within ${rule.eggs} eggs${live}`, `${rule.eggs} eggs`);
  }).join('');
}

/* The level range and the stage span are read off the stage ladder the tier
   names, so this table and a sprite's card cannot disagree. */
function hatchStageTableHTML(currentTier = 0) {
  return HATCH_GROWTH_STAGES.map((stage) => {
    const levels = typeof hatchGrowthStageLevels === 'function' ? hatchGrowthStageLevels(stage) : { min: 0, max: 0 };
    const range = levels.max ? `Lv ${levels.min}–${levels.max}` : 'Hatch';
    const span = typeof hatchGrowthStageSpan === 'function' ? hatchGrowthStageSpan(stage) : '';
    return hatchRowHTML(stage.icon, `Tier ${stage.tier} · ${stage.name}`,
      `${range} · ${esc(span)} · ${esc(stage.unlocks.join(', '))} · ${esc(stage.notes)}`,
      stage.tier === currentTier ? 'NOW' : '');
  }).join('');
}

function hatchEvolutionTableHTML() {
  return HATCH_EVOLUTION_PATHS.map((path) => hatchRowHTML(path.icon, path.name,
    `${esc(path.traits.join(', '))} · ascends to ${esc(path.form)}`, 'path')).join('');
}

function hatchRankTableHTML(currentKey = '') {
  return HATCH_RANKS.map((rank) => hatchRowHTML('🏅', `${rank.rank} · ${rank.name}`,
    `${rank.min}+ level`, rank.key === currentKey ? 'NOW' : '')).join('');
}

function hatchMutationTableHTML(currentKey = '') {
  return HATCH_MUTATIONS.map((mutation) => hatchRowHTML(mutation.icon, mutation.name,
    `${esc(mutation.tier)} · ${esc(mutation.effect)}`, mutation.key === currentKey ? 'NOW' : `1/${mutation.odds.toLocaleString()}`)).join('');
}

function hatchBiomeTableHTML() {
  return HATCH_BIOME_EGGS.map((egg) => hatchRowHTML(egg.icon, egg.name,
    `${esc(egg.location)} · ${esc(egg.contains.join(', '))}`, 'biome')).join('');
}

function hatchAscensionTableHTML(crystals = 0) {
  const tiers = HATCH_ASCENSION_TIERS.map((tier) => hatchRowHTML(tier.icon, tier.name,
    `${tier.crystals} Ascension Crystal${tier.crystals === 1 ? '' : 's'}`, crystals >= tier.crystals ? 'ready' : '')).join('');
  return `<p class="tiny muted">${esc(HATCH_ASCENSION_REQUIREMENTS.join(' · '))}</p>
    <div>${tiers}</div>
    <h3>Ascension rewards</h3>
    <div>${HATCH_ASCENSION_REWARDS.map((reward) => hatchRowHTML('🎁', reward, 'Granted once per ascension', '')).join('')}</div>`;
}

function hatchFusionTableHTML() {
  const recipes = HATCH_FUSION_RECIPES.map((recipe) => hatchRowHTML(recipe.icon,
    recipe.egg, `${esc(recipe.parts.join(' + '))} · three max-level sprites`, 'fusion')).join('');
  const outcomes = HATCH_FUSION_OUTCOMES.map((outcome) => hatchRowHTML('🧬', outcome, 'A possible fusion result', '')).join('');
  return `<div>${recipes}</div><h3>Fusion outcomes</h3><div>${outcomes}</div>`;
}

function hatchEndgameTableHTML() {
  return HATCH_ENDGAME_CHASES.map((chase) => hatchRowHTML('🌠', chase.label, 'Ultimate chase target', chase.odds)).join('');
}

function openHatchCodex(opts = {}) {
  const sprite = findSprite(opts.spriteId) || activeSprite();
  const level = Math.max(0, Number(sprite?.level) || 0);
  const stage = hatchGrowthStageFor(level, sprite?.stage);
  const rank = hatchRankFor(level);
  const mutation = hatchMutationFor(sprite?.mutation);
  const crystals = Math.max(0, Number(sprite?.ascensionCrystals) || 0);
  const ascension = hatchAscensionFor(crystals);
  const body = `<div class="card bond-now-card">
      <div class="between"><span class="tiny muted" style="font-weight:800;letter-spacing:.08em">HATCH &amp; GROWTH</span>
        <span class="chip">${sprite ? `${esc(displayName(sprite))} · lv ${level}` : 'No active sprite'}</span></div>
      <div class="bond-now-main"><span class="bond-now-icon">${stage.icon}</span>
        <div><b>${esc(stage.name)}</b><p>${esc(stage.notes)}</p>
          <span class="tiny bond-effect">${esc(stage.unlocks.join(' · '))}</span></div></div>
      <div class="care-chip-row">
        <span class="chip">🏅 ${esc(rank.rank)} · ${esc(rank.name)}</span>
        <span class="chip">${mutation ? `${mutation.icon} ${esc(mutation.name)}` : '🧬 No mutation'}</span>
        <span class="chip">${ascension ? `${ascension.icon} ${esc(ascension.name)}` : '🌟 Unascended'}</span>
      </div>
    </div>
    <h3>Every tier</h3>
    <p class="tiny muted">All ${typeof RARITY_TIER_ORDER !== 'undefined' ? RARITY_TIER_ORDER.length : 0} rungs, bottom to top, with the breeds that hatch at each and the tier egg price.</p>
    <div data-hatch-tier-atlas>${hatchTierAtlasHTML()}</div>
    <h3>Egg bands</h3>
    <p class="tiny muted">Seven bands, 60% down to 0.01%. The Secret Egg is hidden from the Collection Book until it hatches.</p>
    <div>${hatchBandTableHTML()}</div>
    <h3>Pity protection</h3>
    <div>${hatchPityTableHTML()}</div>
    <h3>Growth stages</h3>
    <div>${hatchStageTableHTML(sprite ? stage.tier : 0)}</div>
    <h3>Evolution paths</h3>
    <div>${hatchEvolutionTableHTML()}</div>
    <h3>Ranks</h3>
    <div>${hatchRankTableHTML(sprite ? rank.key : '')}</div>
    <h3>Mutations</h3>
    <p class="tiny muted">One secondary roll per hatch. The rarest hit wins, so a Hollowborn roll never doubles as Golden.</p>
    <div>${hatchMutationTableHTML(mutation ? mutation.key : '')}</div>
    <h3>Biome eggs</h3>
    <div>${hatchBiomeTableHTML()}</div>
    <h3>Ascension</h3>
    ${hatchAscensionTableHTML(crystals)}
    <h3>Egg fusion</h3>
    <div>${hatchFusionTableHTML()}</div>
    <h3>Endgame chases</h3>
    <div>${hatchEndgameTableHTML()}</div>
    <p class="tiny muted" style="text-align:center;margin-top:10px">Every band here is the shipped rarity ladder: the Egg band decides the tier, the tier decides the egg, and the mutation is the only extra roll.</p>`;
  openSheet({
    title: '🥚 Hatch Codex',
    sub: 'Egg bands, pity, growth, ranks, mutations, biome eggs, ascension and fusion.',
    body,
  });
}

window.openHatchCodex = openHatchCodex;
