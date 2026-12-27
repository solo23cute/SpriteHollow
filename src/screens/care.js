/* Care Codex: the full care, bonding, training, habitat and companion ladder,
   with the active sprite's live numbers at the top. Data lives in
   data-care-system.js; this screen only draws it. */

function carePct(value) {
  return Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
}

function careBar(value, tone = '') {
  return `<div class="bar ${tone}" style="margin-top:6px"><i style="width:${carePct(value)}%"></i></div>`;
}

function careRowHTML(icon, title, sub, right = '') {
  return `<div class="bond-rank-row">
    <span class="bond-rank-icon">${icon}</span>
    <span class="bond-rank-copy"><b>${esc(title)}</b>
      <span class="tiny muted">${sub}</span>
    </span>
    ${right ? `<span class="chip">${esc(right)}</span>` : ''}
  </div>`;
}

function careStatGridHTML(profile = null) {
  return `<div class="care-stat-grid">${CARE_STAT_DEFS.map((def) => {
    const row = (profile || []).find((entry) => entry.key === def.key);
    const value = row ? row.value : null;
    return `<div class="card" style="padding:9px 11px">
      <div class="between"><span class="tiny"><span style="font-size:15px">${def.icon}</span> <b>${esc(def.name)}</b></span>
        <span class="chip">${value == null ? '—' : value}</span></div>
      ${value == null ? `<span class="tiny muted">${esc(def.blurb)}</span>` : careBar(value, 'bond')}
    </div>`;
  }).join('')}</div>`;
}

function careStateTableHTML(currentKey = '') {
  return CARE_STATE_LADDER.map((state, index) => {
    const next = CARE_STATE_LADDER[index + 1];
    const span = next ? `${Math.round(state.min * 100)}–${Math.round(next.min * 100) - 1}` : 'top';
    return careRowHTML(state.icon, state.name,
      `${esc(state.blurb)} · ${span} score · ${esc(state.perks.join(' · '))}`,
      state.key === currentKey ? 'NOW' : '');
  }).join('');
}

function careAffectionTableHTML(currentRank = 0) {
  return CARE_AFFECTION_LEVELS.map((level) => careRowHTML('❤️',
    `${level.rank}. ${level.name}`,
    `${level.min}+ bond · ${esc(level.rewards.join(' · '))}`,
    level.rank === currentRank ? 'NOW' : '')).join('');
}

function careFoodTableHTML() {
  const groups = CARE_FOOD_GROUPS.map((group) => careRowHTML(group.icon, group.name, esc(group.benefit),
    Object.keys(group.gain).length ? Object.entries(group.gain).map(([k, v]) => `+${v} ${k}`).join(' ') : '')).join('');
  const rare = CARE_RARE_FOODS.map((food) => careRowHTML(food.icon, food.name,
    `${esc(food.effect)} · trait ${esc(food.trait)}`, 'rare')).join('');
  return `<h3>Everyday food</h3><div>${groups}</div><h3>Rare food</h3><div>${rare}</div>`;
}

function careActionTableHTML() {
  const grooming = CARE_GROOMING_ACTIONS.map((action) => careRowHTML(action.icon, action.name,
    `${esc(action.note)} · ${esc(action.gains.join(', '))}`, 'groom')).join('');
  const play = CARE_PLAY_ACTIVITIES.map((activity) => careRowHTML(activity.icon, activity.name,
    esc(activity.gains.join(', ')), `−${activity.cost} ⚡`)).join('');
  return `<h3>Grooming</h3><div>${grooming}</div><h3>Play</h3><div>${play}</div>`;
}

function careSleepTableHTML(energy = 0, asleep = false) {
  const value = carePct(energy);
  let current = CARE_SLEEP_STATES[0];
  CARE_SLEEP_STATES.slice(0, 8).forEach((state) => { if (value >= state.min) current = state; });
  const states = CARE_SLEEP_STATES.map((state) => careRowHTML(state.icon, state.name,
    state.min ? `${state.min}+ energy · ${esc(state.note)}` : esc(state.note),
    state.key === current.key && !asleep ? 'NOW' : (asleep && state.key === 'sleeping' ? 'NOW' : ''))).join('');
  const realms = CARE_DREAM_REALMS.map((realm) => careRowHTML(realm.icon, realm.name, esc(realm.reward), 'dream')).join('');
  return `<h3>Sleep states</h3><div>${states}</div><h3>Dream realms</h3><div>${realms}</div>`;
}

function careTrainingTableHTML(rank = null, points = 0) {
  const tracks = CARE_TRAINING_TRACKS.map((track) => careRowHTML(track.icon, track.name, `Trains ${esc(track.stat)}`, 'track')).join('');
  const ranks = CARE_TRAINING_RANKS.map((row) => careRowHTML('🎓', row.name,
    `${row.min}+ training points`, rank && rank.rank === row.rank ? 'NOW' : '')).join('');
  return `<h3>Training points</h3>
    <p class="tiny muted">Points come from level, bond and your care streak: <b>${points}</b> right now${rank ? ` — ${esc(rank.name)}` : ''}.</p>
    <h3>Training tracks</h3><div>${tracks}</div>
    <h3>Training ranks</h3><div>${ranks}</div>`;
}

function careHabitatTableHTML(currentKey = '') {
  return CARE_HABITATS.map((habitat) => careRowHTML(habitat.icon, habitat.name, esc(habitat.bonus),
    habitat.key === currentKey ? 'HOME' : '')).join('');
}

function careStreakTableHTML(days = 0, paid = []) {
  const paidDays = new Set((Array.isArray(paid) ? paid : []).map(Number));
  return CARE_STREAK_STEPS.map((step) => careRowHTML(days >= step.days ? '✅' : '⬜',
    `${step.days} day${step.days === 1 ? '' : 's'}`,
    esc(typeof careStreakRewardLabel === 'function' ? careStreakRewardLabel(step) : ''),
    days >= step.days ? (paidDays.has(step.days) ? 'paid' : 'due') : '')).join('');
}

function careBreedingTableHTML() {
  const gates = CARE_BREED_REQUIREMENTS.map((gate) => careRowHTML(gate.icon, gate.name,
    `Needs ${gate.min}${gate.key === 'habitat' ? ' matching habitat' : ' or more'}`, '')).join('');
  const outcomes = CARE_BREED_OUTCOMES.map((outcome) => careRowHTML('🧬', outcome, 'A possible result of a matching pair', '')).join('');
  return `<h3>Breeding gates</h3><div>${gates}</div><h3>Possible outcomes</h3><div>${outcomes}</div>`;
}

function careEvolutionTableHTML() {
  const rules = CARE_EVOLUTION_RULES.map((rule) => careRowHTML('🧪', rule, 'One of the switches a care evolution can ask for', '')).join('');
  const example = CARE_EVOLUTION_EXAMPLE;
  return `<h3>Care evolution switches</h3><div>${rules}</div>
    <h3>Worked example</h3>
    <div class="card" style="padding:11px 13px">
      <div class="between"><b>${esc(example.from)}</b><span class="chip">→ ${esc(example.to)}</span></div>
      <span class="tiny muted">${esc(example.needs.join(' + '))}</span>
    </div>`;
}

function careCompanionTableHTML(bond = 0) {
  return CARE_COMPANION_SKILLS.map((skill) => careRowHTML(skill.icon, skill.name,
    `${skill.bond}+ bond`, bond >= skill.bond ? 'ready' : 'locked')).join('');
}

function careAuraTableHTML(level = 0) {
  return CARE_AURA_LADDER.map((row) => careRowHTML('✨', `Level ${row.level}: ${row.name}`,
    `${Math.round(row.min * 100)}+ care score`, row.level === level ? 'NOW' : '')).join('');
}

function careHollowbondTableHTML(sprite = null) {
  const rows = careHollowbondProgressFor(sprite).map((row) => careRowHTML(row.done ? '✅' : '⬜',
    row.label, esc(row.note), row.done ? 'done' : 'open')).join('');
  const rewards = CARE_HOLLOWBOND_REWARDS.map((reward) => `<span class="chip" style="margin:3px 3px 0 0">${esc(reward)}</span>`).join('');
  return `<div>${rows}</div>
    <h3>Hollowbond rewards</h3>
    <div style="display:flex;flex-wrap:wrap">${rewards}</div>`;
}

function careOriginTableHTML() {
  return CARE_ORIGIN_EFFECTS.map((effect) => careRowHTML('👑', effect,
    'Fires together on a Hollowborn Origin companion', '')).join('');
}

function careMemorySectionHTML(s = null) {
  const memories = typeof careMemoryListFor === 'function' ? careMemoryListFor(s) : [];
  const events = typeof careLifeEventListFor === 'function' ? careLifeEventListFor(s) : [];
  const chips = memories.map((memory) => `<span class="chip" data-care-memory="${esc(memory.id)}" title="${esc(memory.blurb)}">${memory.icon} ${esc(memory.name)} <span class="tiny muted">${esc(memory.kind)}</span></span>`).join('');
  const eventChips = events.map((event) => `<span class="chip" data-care-life-event="${esc(event.id)}" title="${esc(event.blurb)}">${event.icon} ${esc(event.name)}</span>`).join('');
  return `<div class="card" style="padding:11px" data-care-memory-card>
    <div class="between"><b>Memories</b><span class="chip">${memories.length}</span></div>
    <div class="tiny muted" style="margin-top:4px">${memories.length ? chips : 'No named memories yet. Care quests and milestones add them.'}</div>
    <div class="between" style="margin-top:9px"><b>Life events</b><span class="chip">${events.length}</span></div>
    <div class="tiny muted" style="margin-top:4px">${events.length ? eventChips : 'No life events yet. The care paths will name the first one.'}</div>
  </div>`;
}

function careGateTableHTML(s = null) {
  const rows = typeof careGateRowsFor === 'function' ? careGateRowsFor(s) : [];
  if (!rows.length) return '';
  return `<h3>Care gates</h3>
    <p class="tiny muted">The same six gates every care-locked path reads. Combat power, tier and market value are not inputs.</p>
    <div>${rows.map((row) => careRowHTML(row.met ? '✅' : '⬜', row.name,
      `${esc(row.requirement)} · ${esc(row.detail)}`, row.met ? 'met' : 'open')).join('')}</div>`;
}

function careEvolutionPathHTML(s = null) {
  if (!s || s.stage === 'egg' || typeof carePathProgressFor !== 'function') return '';
  const progress = carePathProgressFor(s, 'ancient');
  if (!progress || progress.hidden) return '';
  const current = progress.current;
  const status = current ? 'CURRENT' : progress.ready ? 'READY' : 'LOCKED';
  return `<div class="card" data-care-evolution-path="ancient" data-care-evolution-ready="${progress.ready ? 1 : 0}" style="padding:11px;margin-top:10px">
    <div class="between"><b>${progress.path.icon} ${esc(progress.path.name)}</b><span class="chip">${status}</span></div>
    <p class="tiny muted" style="margin:5px 0">The first care-to-evolution path. Care, memories and age open it; level, tier and combat power do not.</p>
    <div>${progress.requirements.map((row) => `<div class="tiny" data-care-evolution-requirement="${row.key}" style="padding:2px 0">${row.met ? '✅' : '⬜'} ${esc(row.label)} <span class="muted">${esc(row.detail)}</span></div>`).join('')}</div>
    <div class="tiny muted" style="margin-top:5px">Daily gates: happiness ${Math.max(0, Number(s.careHappyDays) || 0)}/3 · perfect care ${Math.max(0, Number(s.carePerfectDays) || 0)}/7</div>
    <button class="btn ${progress.ready ? 'btn-gold' : 'btn-ghost'} btn-block" data-care-evolution style="margin-top:8px">${current ? 'View care evolution' : progress.ready ? 'Open Ancient Variant' : 'View care path'}</button>
  </div>`;
}

function careMentorSectionHTML(s = null) {
  if (!s || s.stage === 'egg') return '';
  const sprites = Array.isArray(state.sprites) ? state.sprites : [];
  const mentee = sprites.find((other) =>
    other && other.id !== s.id && other.mentorId === s.id
    && other.stage !== 'egg' && !other.retired
  );
  if (s.retired) {
    return `<div class="card" data-care-mentor-card style="padding:11px;margin-top:10px">
      <div class="between"><b>🎓 Retired elder mentor</b><span class="chip">LEGACY ROLE</span></div>
      <p class="tiny muted" style="margin:5px 0">${mentee
        ? `Mentoring ${esc(displayName(mentee))} · they earn +10% XP while you remain retired.`
        : 'No younger sprite is assigned yet. Open a younger sprite’s Care Codex to choose this elder as its mentor.'}</p>
      ${mentee ? `<div class="tiny" data-care-mentor-mentee="${esc(mentee.id)}">Mentee: ${esc(displayName(mentee))}</div>` : ''}
    </div>`;
  }

  const currentMentor = s.mentorId ? findSprite(s.mentorId) : null;
  const eligible = sprites.filter((mentor) =>
    mentor && mentor.id !== s.id && mentor.stage !== 'egg'
    && mentor.level >= STAGE_LEVEL.elder && mentor.level > s.level
    && (mentor.retired || (currentMentor && mentor.id === currentMentor.id))
  );
  if (currentMentor && !eligible.some((mentor) => mentor.id === currentMentor.id)) eligible.unshift(currentMentor);
  const options = [
    `<option value="">No mentor</option>`,
    ...eligible.map((mentor) => `<option value="${esc(mentor.id)}" ${mentor.id === s.mentorId ? 'selected' : ''}>${esc(displayName(mentor))}${mentor.retired ? ' · retired' : ' · paused'}</option>`),
  ].join('');
  const status = currentMentor
    ? currentMentor.retired
      ? `Mentor: ${esc(displayName(currentMentor))} · +10% XP active`
      : `Mentor: ${esc(displayName(currentMentor))} · bonus paused until retired`
    : 'Choose one retired elder. Only one younger sprite can be assigned to each mentor.';
  return `<div class="card" data-care-mentor-card style="padding:11px;margin-top:10px">
    <div class="between"><b>🎓 Retired mentor</b><span class="chip">${currentMentor && currentMentor.retired ? '+10% XP' : 'OPTIONAL'}</span></div>
    <p class="tiny muted" style="margin:5px 0" data-care-mentor-status>${status}</p>
    <label class="tiny muted" for="care-mentor-select">Mentor</label>
    <select id="care-mentor-select" data-care-mentor style="width:100%;margin-top:5px">${options}</select>
    <button class="btn btn-soft btn-block" data-care-mentor-save style="margin-top:8px">Save mentor</button>
  </div>`;
}

function openCareCodex(opts = {}) {
  const sprite = findSprite(opts.spriteId) || activeSprite();
  const profile = careProfileFor(sprite);
  const stats = careStatsFor(sprite);
  const score = careScoreOf(stats);
  const state = careStateFor(sprite);
  const bond = carePct(sprite?.bond || 0);
  const affection = careAffectionFor(bond);
  const aura = careAuraFor(score);
  const points = careTrainingPointsFor(sprite);
  const rank = careTrainingRankFor(points);
  const habitat = careHabitatFor(sprite);
  const liveHabitat = typeof careHabitatLiveFor === 'function' ? careHabitatLiveFor(sprite) : null;
  const personality = carePersonalityFor(sprite);
  const streak = careStreakFor(sprite?.careStreak || 0);
  const skills = careCompanionSkillsFor(bond);
  /* What the rung and the unlocked skills pay right now, read from the same
     bag spriteEffects() merges, so the sheet cannot print a paper bonus. */
  const effects = typeof careEffectsFor === 'function' ? careEffectsFor(sprite) : null;
  const effectLine = effects ? [
    effects.xp > 1.001 ? `+${Math.round((effects.xp - 1) * 100)}% XP` : '',
    effects.petCoins ? `+${effects.petCoins} coin${effects.petCoins === 1 ? '' : 's'} per care action` : '',
    effects.gameCoins ? `+${effects.gameCoins} coin${effects.gameCoins === 1 ? '' : 's'} per game` : '',
    effects.decay > 1.001 ? `needs decay ×${effects.decay.toFixed(2)}` : '',
  ].filter(Boolean).join(' · ') : '';
  /* Paying now is what the rung pays; the next rung is what the bond is for. */
  const nextSkill = typeof careNextSkillFor === 'function' ? careNextSkillFor(sprite) : null;
  const nextLine = nextSkill
    ? `Next rung: ${nextSkill.icon} ${nextSkill.name} at bond ${nextSkill.bond} · ${nextSkill.toGo} to go`
    : 'Next rung: every companion skill is learned';
  const body = `<div class="card bond-now-card">
      <div class="between"><span class="tiny muted" style="font-weight:800;letter-spacing:.08em">CARE STATE</span>
        <span class="chip">${sprite ? `${esc(displayName(sprite))} · bond ${bond}/100` : 'No active sprite'}</span></div>
      <div class="bond-now-main"><span class="bond-now-icon">${state.icon}</span>
        <div><b>${esc(state.name)}</b><p>${esc(state.blurb)}</p>
          <span class="tiny bond-effect">${esc(state.perks.join(' · '))}</span>
          <span class="tiny muted">Paying now: ${esc(effectLine || 'no care bonus yet')}</span>
          <span class="tiny muted" data-care-next-rung>${esc(nextLine)}</span></div></div>
      ${careBar(score * 100, 'bond')}
      <div class="between tiny muted"><span>Care score ${Math.round(score * 100)}/100</span><span>${esc(aura.name)}</span></div>
    </div>
    <div class="care-chip-row">
      <span class="chip">${affection.rank}. ${esc(affection.name)}</span>
      <span class="chip">🎓 ${esc(rank.name)}</span>
      <span class="chip">${habitat.icon} ${esc(habitat.name)}</span>
      <span class="chip">${personality.icon} ${esc(personality.name)}</span>
      <span class="chip">🔥 ${streak.days} day streak${Math.max(Number(sprite?.careStreakBest) || 0, streak.days) > streak.days ? ` · best ${Math.max(Number(sprite?.careStreakBest) || 0, streak.days)}` : ''}</span>
    </div>
    ${friendshipDashboardHTML(sprite)}
    ${careMentorSectionHTML(sprite)}
    ${careEvolutionPathHTML(sprite)}
    <h3>The eighteen care stats</h3>
    <p class="tiny muted">Every stat is read from meters the sprite already has, so an old save lands on the same ladder with no migration.</p>
    ${careStatGridHTML(profile)}
    <h3>Care states</h3>
    ${careStateTableHTML(state.key)}
    <h3>Affection ranks</h3>
    ${careAffectionTableHTML(affection.rank)}
    ${careFoodTableHTML()}
    ${careActionTableHTML()}
    ${careSleepTableHTML(sprite?.needs?.energy || 0, !!sprite?.asleep)}
    <h3>Personalities</h3>
    <div>${CARE_PERSONALITIES.map((row) => careRowHTML(row.icon, row.name,
      `Likes ${row.likes.join(', ')} · favourite food ${row.food} · ${esc(row.bonus)}`,
      row.key === personality.key ? 'NOW' : '')).join('')}</div>
    ${careTrainingTableHTML(rank, points)}
    <h3>Habitats</h3>
    <p class="tiny muted">${sprite ? `${esc(displayName(sprite))} matches ${esc(habitat.name)} for ${esc(habitat.bonus)}.${liveHabitat && liveHabitat.sceneName ? ` In ${esc(liveHabitat.sceneName)} right now: ${liveHabitat.match ? 'a matching scene' : 'not the home scene'}, +${liveHabitat.percent}% XP.` : ''}` : 'Pick an active sprite to see its matching habitat.'}</p>
    <div>${careHabitatTableHTML(habitat.key)}</div>
    <h3>Care streaks</h3>
    <div>${careStreakTableHTML(streak.days, sprite?.careStreakPaid)}</div>
    ${careBreedingTableHTML()}
    ${careEvolutionTableHTML()}
    <h3>Companion abilities</h3>
    <p class="tiny muted">${skills.length} of ${CARE_COMPANION_SKILLS.length} unlocked${sprite ? ` for ${esc(displayName(sprite))}` : ''}.</p>
    <div>${careCompanionTableHTML(bond)}</div>
    <h3>Emotional memory</h3>
    <div>${CARE_MEMORY_KINDS.map((kind) => careRowHTML('🧠', kind, 'Remembered and quoted back in dialogue', '')).join('')}</div>
    <h3>Memories &amp; life events</h3>
    ${careMemorySectionHTML(sprite)}
    ${careGateTableHTML(sprite)}
    <h3>Aura evolution</h3>
    <div>${careAuraTableHTML(aura.level)}</div>
    <h3>Hollowbond</h3>
    <p class="tiny muted">The endgame checklist. All ten rows must be true before the Hollowbond transformation can be claimed.</p>
    ${careHollowbondTableHTML(sprite)}
    <h3>👑 Hollowborn Origin</h3>
    <p class="tiny muted">The highest companion state. Every effect below runs at once.</p>
    <div>${careOriginTableHTML()}</div>
    ${sprite ? `<button class="btn btn-primary btn-block" data-care-living style="margin-top:10px">🌱 Open ${esc(displayName(sprite))}'s living world</button>` : ''}
    ${sprite ? `<button class="btn btn-soft btn-block" data-care-bonds style="margin-top:10px">💞 Open ${esc(displayName(sprite))}'s bond codex</button>` : ''}
    <p class="tiny muted" style="text-align:center;margin-top:10px">Care rises from feeding, grooming, play, sleep, training, habitats and streaks. The Hollowbond is the last row of the ladder.</p>`;
  openSheet({
    title: '🫶 Care Codex',
    sub: 'Stats, states, affection, food, training, habitats, memories and the Hollowbond.',
    body,
    onMount: (sheet, close) => {
      sheet.querySelector('[data-care-living]')?.addEventListener('click', () => {
        close();
        setTimeout(() => openLivingWorld({ spriteId: sprite?.id }), 160);
      });
      sheet.querySelector('[data-care-mentor-save]')?.addEventListener('click', () => {
        if (!sprite) return;
        const select = sheet.querySelector('[data-care-mentor]');
        const result = Actions.setMentor(sprite.id, select ? select.value : null);
        if (!result.ok) {
          const message = result.reason === 'occupied'
            ? `${displayName(result.mentee)} already has that mentor. Each retired elder can mentor one sprite.`
            : 'Choose a retired elder who is older than this sprite.';
          toast(message, '🎓');
          return;
        }
        close();
        setTimeout(() => openCareCodex({ spriteId: sprite.id }), 160);
      });
      sheet.querySelector('[data-care-bonds]')?.addEventListener('click', () => {
        close();
        setTimeout(() => openBondCodex({ spriteId: sprite?.id }), 160);
      });
      sheet.querySelector('[data-care-evolution]')?.addEventListener('click', () => {
        close();
        setTimeout(() => openEvolutionForecast(sprite?.id), 160);
      });
    },
  });
}

window.openCareCodex = openCareCodex;
