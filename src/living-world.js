/* Living World: the layer that connects a companion's care, routine, memories,
   family, soul bond and kingdom life to the 1,000-tier world record.

   Nothing here creates a second save schema. Every value is derived from the
   sprite and world state the game already keeps: needs, bond, careLog,
   lineage, guild, faction, tier and ascension. The 23-field companion codex
   remains the contract; this module gives those fields a playable surface. */

const LIVING_WORLD_VERSION = 1;

const LIVING_AGE_STAGES = Object.freeze([
  'Baby', 'Sparkling', 'Sprout', 'Budding', 'Youngling', 'Adolescent', 'Teen',
  'Mature', 'Veteran', 'Elder', 'Ancient', 'Prime Ancient', 'Timeless',
]);

const LIVING_SOUL_BOND_REQUIREMENTS = Object.freeze([
  { key: 'friendship', label: 'Friendship', icon: '💗', target: 1000, note: 'Bond scaled to the 1,000-point soul ladder.' },
  { key: 'trust', label: 'Trust', icon: '🤝', target: 100, note: 'The care stat, not the bond meter.' },
  { key: 'loyalty', label: 'Loyalty', icon: '🌟', target: 100, note: 'Bond weighted by happiness.' },
  { key: 'perfectCare', label: 'Perfect Care', icon: '✨', target: 100, note: 'A perfect care score with every core need at 70+.' },
]);

const LIVING_SOUL_BOND_UNLOCKS = Object.freeze([
  'Soul Fusion', 'Soul Forms', 'Soul Skills', 'Soul Titles', 'Creator Path',
]);

const LIVING_ROUTINE = Object.freeze([
  {
    key: 'morning', name: 'Morning', icon: '🌅', blurb: 'Wake, eat, drink, train.',
    actions: [
      { key: 'wake', label: 'Wake', icon: '☀️', care: ['sleep'], live: (s) => !s.asleep },
      { key: 'eat', label: 'Eat', icon: '🍎', care: ['feed'] },
      { key: 'drink', label: 'Drink', icon: '💧', care: ['feed'] },
      { key: 'train', label: 'Train', icon: '🏋️', care: ['play'] },
    ],
  },
  {
    key: 'afternoon', name: 'Afternoon', icon: '🌤️', blurb: 'Adventure, battle, gather, learn.',
    actions: [
      { key: 'adventure', label: 'Adventure', icon: '🧭', live: () => Number(livingSave()?.stats?.walks) > 0 },
      { key: 'battle', label: 'Battle', icon: '⚔️', live: () => Object.keys(livingSave()?.guardiansBeaten || {}).length > 0 },
      { key: 'gather', label: 'Gather', icon: '🧺', care: ['feed'] },
      { key: 'learn', label: 'Learn', icon: '📖', live: (s) => Number(s.level) > 1 },
    ],
  },
  {
    key: 'evening', name: 'Evening', icon: '🌆', blurb: 'Play, bathe, socialize.',
    actions: [
      { key: 'play', label: 'Play', icon: '🎮', care: ['play'] },
      { key: 'bathe', label: 'Bathe', icon: '🛁', care: ['wash', 'brush', 'groom'] },
      { key: 'socialize', label: 'Socialize', icon: '👥', live: () => Number(livingSave()?.stats?.chats) > 0 },
    ],
  },
  {
    key: 'night', name: 'Night', icon: '🌙', blurb: 'Sleep, dream, meditate.',
    actions: [
      { key: 'sleep', label: 'Sleep', icon: '😴', care: ['sleep'], live: (s) => !!s.asleep },
      { key: 'dream', label: 'Dream', icon: '💭', live: (s) => !!s.asleep },
      { key: 'meditate', label: 'Meditate', icon: '🧘', care: ['pet', 'rub'] },
    ],
  },
]);

const LIVING_CARE_DEFS = Object.freeze([
  { key: 'hunger', label: 'Hunger', icon: '🍎', stat: 'hunger' },
  { key: 'thirst', label: 'Thirst', icon: '💧', stat: 'hydration', note: 'Hydration satisfaction' },
  { key: 'mood', label: 'Mood', icon: '🌈', stat: 'mood' },
  { key: 'hygiene', label: 'Hygiene', icon: '🧼', stat: 'cleanliness' },
  { key: 'comfort', label: 'Comfort', icon: '🛏️', stat: 'comfort' },
  { key: 'sleep', label: 'Sleep', icon: '😴', stat: 'energy' },
  { key: 'stress', label: 'Stress', icon: '🌩️', stat: 'mood', invert: true },
  { key: 'trust', label: 'Trust', icon: '🤝', stat: 'trust' },
  { key: 'friendship', label: 'Friendship', icon: '💗', stat: 'bond', max: 1000 },
  { key: 'loyalty', label: 'Loyalty', icon: '🌟', stat: 'loyalty' },
  { key: 'soulBond', label: 'Soul Bond', icon: '🔗', stat: 'soul' },
]);

const LIVING_CONNECTION_CHAIN = Object.freeze([
  { key: 'combat', label: 'Combat', icon: '⚔️' },
  { key: 'care', label: 'Care', icon: '💗' },
  { key: 'evolution', label: 'Evolution', icon: '🧬' },
  { key: 'breeding', label: 'Breeding', icon: '🥚' },
  { key: 'bloodline', label: 'Bloodline', icon: '👪' },
  { key: 'kingdom', label: 'Kingdom', icon: '🏰' },
  { key: 'world', label: 'World', icon: '🌍' },
  { key: 'ascension', label: 'Ascension', icon: '🌌' },
]);

function livingClamp(value, min = 0, max = 100) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.max(min, Math.min(max, number));
}

function livingSave() {
  return typeof state !== 'undefined' && state ? state : null;
}

function livingDateLabel(at) {
  const value = Number(at);
  if (!value) return '';
  try {
    return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (err) {
    return '';
  }
}

function livingTierInfo(s) {
  if (!s) return null;
  if (typeof loreTierInfoFor === 'function') return loreTierInfoFor(s);
  if (typeof tierForSprite === 'function') return tierForSprite(s);
  return null;
}

function livingSecretClassFor(s) {
  const tier = Number(livingTierInfo(s)?.tier) || 1;
  const element = String(s?.element || '').toLowerCase();
  if (tier >= 1000) return { key: 'firsthollow', name: 'First Hollow', icon: '🪐' };
  if (tier >= 701) return { key: 'origin', name: 'Origin', icon: '🌌' };
  if (tier >= 401) return { key: 'creator', name: 'Creator', icon: '✨' };
  if (element.includes('void') || element.includes('shadow')) return { key: 'voidborn', name: 'Voidborn', icon: '🕳️' };
  if (element.includes('dream') || element.includes('moon')) return { key: 'dreamwalker', name: 'Dreamwalker', icon: '💭' };
  return null;
}

function livingSoulBondFor(s) {
  const stats = typeof careStatsFor === 'function' ? careStatsFor(s) : null;
  if (!s || !stats) {
    return {
      ready: false, percent: 0, requirements: [], unlocks: LIVING_SOUL_BOND_UNLOCKS.slice(),
      friendship: 0, trust: 0, loyalty: 0, perfectCare: false,
    };
  }
  const bond = livingClamp(s.bond, 0, 100);
  const score = typeof careScoreOf === 'function' ? careScoreOf(stats) : 0;
  const needs = s.needs || {};
  const lowestNeed = ['hunger', 'energy', 'joy', 'clean']
    .reduce((low, key) => Math.min(low, livingClamp(needs[key])), 100);
  const perfectCare = score >= 0.995 && lowestNeed >= 70;
  const values = {
    friendship: Math.round(bond * 10),
    trust: Math.round(stats.trust),
    loyalty: Math.round(stats.loyalty),
    perfectCare: perfectCare ? 100 : Math.min(99, Math.round(score * 100)),
  };
  const requirements = LIVING_SOUL_BOND_REQUIREMENTS.map((row) => {
    const value = values[row.key] || 0;
    const met = row.key === 'perfectCare' ? perfectCare : value >= row.target;
    return {
      ...row,
      value,
      met,
      percent: Math.max(0, Math.min(100, Math.round(value / row.target * 100))),
      detail: row.key === 'friendship'
        ? `${value}/${row.target} · bond ${Math.round(bond)}/100 ×10`
        : `${value}/${row.target}`,
    };
  });
  const percent = Math.round(requirements.reduce((sum, row) => sum + row.percent, 0) / requirements.length);
  return {
    ready: requirements.every((row) => row.met),
    percent,
    requirements,
    unlocks: LIVING_SOUL_BOND_UNLOCKS.slice(),
    friendship: values.friendship,
    trust: values.trust,
    loyalty: values.loyalty,
    perfectCare,
    score: Math.round(score * 100),
    lowestNeed: Math.round(lowestNeed),
  };
}

function livingAgeStageFor(s) {
  if (!s) return { name: 'Baby', base: 'Baby', index: 0, note: 'Hatch a companion to begin.' };
  const base = typeof stageLabel === 'function' ? stageLabel(s) : (s.stage || 'Baby');
  const info = livingTierInfo(s);
  const tierAge = info?.age?.name || '';
  let name = base === 'Egg' ? 'Baby' : base;
  let note = tierAge ? `${tierAge} tier age` : 'Life stage';
  const soul = livingSoulBondFor(s);
  if (name === 'Ancient' || tierAge === 'Ancient') {
    if (typeof careOriginAscensionFor === 'function' && careOriginAscensionFor(s)) {
      name = 'Timeless';
      note = 'Origin ascension · the line no longer counts years.';
    } else if (soul.ready) {
      name = 'Prime Ancient';
      note = 'Ancient life stage · soul bond complete.';
    }
  }
  const index = Math.max(0, LIVING_AGE_STAGES.indexOf(name));
  return { name, base, index, note, tierAge, secret: livingSecretClassFor(s) };
}

function livingCareNeedsFor(s) {
  if (!s || typeof careStatsFor !== 'function') return [];
  const stats = careStatsFor(s);
  if (!stats) return [];
  const soul = livingSoulBondFor(s);
  const values = {
    ...stats,
    bond: livingClamp(s.bond, 0, 100),
    soul: soul.percent,
  };
  return LIVING_CARE_DEFS.map((def) => {
    const raw = def.key === 'friendship' ? Math.round((Number(values.bond) || 0) * 10) : Number(values[def.stat]) || 0;
    const max = def.key === 'friendship' ? 1000 : 100;
    const value = def.invert ? Math.max(0, 100 - raw) : Math.max(0, Math.min(max, raw));
    const percent = max === 1000 ? Math.round(value / max * 100) : Math.round(value);
    return {
      ...def,
      value,
      max,
      percent,
      tone: def.invert ? (value >= 60 ? 'bad' : value >= 35 ? 'warn' : 'good') : (percent >= 70 ? 'good' : percent >= 35 ? 'warn' : 'bad'),
    };
  });
}

function livingRoutineFor(s, at = Date.now()) {
  if (!s) return { blocks: [], done: 0, total: 0 };
  const today = typeof careDayKey === 'function' ? careDayKey(at) : '';
  const log = (Array.isArray(s.careLog) ? s.careLog : []).filter((row) => {
    if (!today) return true;
    const day = typeof careDayKey === 'function' ? careDayKey(Number(row.at) || 0) : '';
    return day === today;
  });
  const counts = log.reduce((bag, row) => {
    bag[row.key] = (Number(bag[row.key]) || 0) + 1;
    return bag;
  }, {});
  const blocks = LIVING_ROUTINE.map((block) => {
    const actions = block.actions.map((action) => {
      const careDone = (action.care || []).some((key) => Number(counts[key]) > 0);
      let liveDone = false;
      if (!careDone && typeof action.live === 'function') {
        try { liveDone = !!action.live(s); } catch (err) { liveDone = false; }
      }
      return { ...action, done: careDone || liveDone };
    });
    return { ...block, actions, done: actions.filter((action) => action.done).length, total: actions.length };
  });
  return { blocks, done: blocks.filter((block) => block.done > 0).length, total: blocks.length };
}

function livingMemoryFor(s) {
  if (!s) return { milestones: [], memories: [], events: [] };
  const save = livingSave();
  const info = livingTierInfo(s);
  const wins = save?.guardiansBeaten
    ? Object.values(save.guardiansBeaten).reduce((sum, value) => sum + (Number(value) || 0), 0) : 0;
  const firstFriend = save?.questBoard?.firstFriend
    ? (save.questBoard.firstFriend.spriteId || save.questBoard.firstFriend.id) : '';
  const milestones = [
    { key: 'birth', label: 'Birth', icon: '🥚', done: !!s.born, note: livingDateLabel(s.born) || 'Hatched into the Hollow' },
    { key: 'first-battle', label: 'First Battle', icon: '⚔️', done: wins > 0, note: wins ? `${wins} guardian win${wins === 1 ? '' : 's'}` : 'No battle recorded' },
    { key: 'first-friend', label: 'First Friend', icon: '🤝', done: Number(s.bond) > 0 || firstFriend === s.id, note: firstFriend === s.id ? 'The first friend seat' : `Bond ${Math.round(Number(s.bond) || 0)}/100` },
    { key: 'first-evolution', label: 'First Evolution', icon: '🧬', done: !!s.form, note: s.form ? (typeof formName === 'function' ? formName(s) : s.form) : 'Form still open' },
    { key: 'achievements', label: 'Achievements', icon: '🏆', done: Number(save?.stats?.evolves) > 0 || Number(save?.stats?.merges) > 0, note: `${Number(save?.stats?.evolves) || 0} evolutions · ${Number(save?.stats?.merges) || 0} merges` },
    { key: 'festivals', label: 'Festivals', icon: '🎪', done: Array.isArray(s.memories) && s.memories.some((id) => String(id).includes('festival')), note: 'Festival memories' },
    { key: 'kingdom-service', label: 'Kingdom Service', icon: '🏰', done: !!(save?.guild?.name || save?.guild?.id || save?.guild?.level || save?.faction?.name || save?.faction?.id), note: save?.guild?.name || save?.faction?.name || 'No house sworn' },
    { key: 'ascension', label: 'Ascensions', icon: '🌌', done: typeof careAscensionPathFor === 'function' ? !!careAscensionPathFor(s) : false, note: info?.rank?.band?.name || 'Mortal band' },
  ];
  const memories = typeof careMemoryListFor === 'function' ? careMemoryListFor(s) : [];
  const events = typeof careLifeEventListFor === 'function' ? careLifeEventListFor(s) : [];
  return { milestones, memories, events };
}

function livingFamilyFor(s) {
  if (!s) return { parents: 'Line founder', children: [], ancestors: 0, bloodline: 'No line', house: 'No house', generation: 1 };
  const save = livingSave();
  const lineage = Array.isArray(s.lineage) ? s.lineage.filter(Boolean) : [];
  const roster = Array.isArray(save?.sprites) ? save.sprites : [];
  const name = typeof displayName === 'function' ? displayName(s) : s.name;
  const children = roster.filter((row) => row && row.id !== s.id && Array.isArray(row.lineage)
    && (row.lineage.includes(name) || row.lineage.includes(s.name))).map((row) => ({
      id: row.id,
      name: typeof displayName === 'function' ? displayName(row) : row.name,
      generation: (Number(row.gen) || 0) + 1,
    }));
  const guild = save?.guild;
  const faction = save?.faction;
  const house = (guild && (guild.name || guild.title)) || (faction && (faction.name || faction.title))
    || (typeof homeSceneFor === 'function' && save?.theme?.scene ? `The ${save.theme.scene} house` : 'No house sworn');
  const info = livingTierInfo(s);
  const ancestorCount = Math.max(1, Number(s.gen) || 0) + lineage.length;
  return {
    parents: lineage.length ? lineage.join(' + ') : 'Line founder',
    children,
    ancestors: ancestorCount,
    bloodline: s.hybrid ? `${s.hybrid} hybrid` : (Number(s.gen) > 0 ? 'Pure bred line' : 'Wild line'),
    house,
    generation: (Number(s.gen) || 0) + 1,
    tier: Number(info?.tier) || 1,
    secret: livingSecretClassFor(s),
  };
}

function livingConnectionsFor(s) {
  if (!s) return [];
  const info = livingTierInfo(s);
  const tier = Number(info?.tier) || 1;
  const stats = typeof careStatsFor === 'function' ? careStatsFor(s) : null;
  const soul = livingSoulBondFor(s);
  const family = livingFamilyFor(s);
  const region = typeof worldRecordFor === 'function' ? worldRecordFor('region', tier) : null;
  /* The duel's own profile: the Combat row describes a fight, so it must not
     quote an element budget while that fight uses a species' stat block. */
  const fightProfile = typeof puffleBattleProfile === 'function' ? puffleBattleProfile(s) : null;
  const power = fightProfile && typeof pufflePower === 'function'
    ? Math.round(pufflePower(fightProfile)) : tier;
  const values = {
    combat: `Power ${power.toLocaleString()} · ${info?.rank?.label || 'Mortal'}`,
    care: `Care ${Math.round((typeof careScoreOf === 'function' ? careScoreOf(stats) : 0) * 100)}/100`,
    evolution: s.form ? (typeof formName === 'function' ? formName(s) : s.form) : (typeof stageLabel === 'function' ? stageLabel(s) : 'Life stage'),
    breeding: `Gen ${(Number(s.gen) || 0) + 1} · ${s.hybrid ? 'hybrid' : 'pure'}`,
    bloodline: `${family.ancestors} ancestor${family.ancestors === 1 ? '' : 's'} · ${family.children.length} child${family.children.length === 1 ? '' : 'ren'}`,
    kingdom: family.house,
    world: region ? region.name : `Tier ${tier} frontier`,
    ascension: soul.ready ? 'Soul bond ready' : (typeof careAscensionPathFor === 'function' && careAscensionPathFor(s)) || 'Mortal path',
  };
  return LIVING_CONNECTION_CHAIN.map((row) => ({ ...row, value: values[row.key] }));
}

function livingWorldFor(s) {
  if (!s) return null;
  const info = livingTierInfo(s);
  return {
    version: LIVING_WORLD_VERSION,
    spriteId: s.id || null,
    name: typeof displayName === 'function' ? displayName(s) : (s.name || 'Unnamed'),
    age: livingAgeStageFor(s),
    care: livingCareNeedsFor(s),
    routine: livingRoutineFor(s),
    memories: livingMemoryFor(s),
    family: livingFamilyFor(s),
    soul: livingSoulBondFor(s),
    connections: livingConnectionsFor(s),
    tier: Number(info?.tier) || 1,
    band: info?.rank?.band?.name || 'Mortal',
    secret: livingSecretClassFor(s),
  };
}

/* ------------------------------------------------------------------ *
 * UI
 * ------------------------------------------------------------------ */

function livingBarHTML(percent, tone = 'good') {
  const color = tone === 'bad' ? 'var(--bad, #d9534f)' : tone === 'warn' ? 'var(--gold, #d9a441)' : 'var(--accent)';
  return `<span style="display:block;height:6px;border-radius:3px;background:var(--line);overflow:hidden;margin-top:4px"><span style="display:block;height:100%;width:${livingClamp(percent)}%;background:${color}"></span></span>`;
}

function livingCareGridHTML(world) {
  return `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:8px">${world.care.map((row) => `<div class="card" style="padding:8px 9px">
    <div class="between"><span class="tiny"><span style="font-size:14px">${row.icon}</span> ${esc(row.label)}</span><span class="chip tiny">${row.max === 1000 ? `${row.value}/1000` : `${row.value}`}</span></div>
    ${livingBarHTML(row.percent, row.tone)}
    ${row.note ? `<span class="tiny muted" style="display:block;margin-top:3px">${esc(row.note)}</span>` : ''}
  </div>`).join('')}</div>`;
}

function livingRoutineHTML(world) {
  return `<div style="margin-top:8px">${world.routine.blocks.map((block) => `<div class="card" style="padding:9px;margin-top:6px">
    <div class="between"><b class="tiny">${block.icon} ${esc(block.name)}</b><span class="chip tiny">${block.done}/${block.total}</span></div>
    <p class="tiny muted" style="margin:3px 0 6px">${esc(block.blurb)}</p>
    <div style="display:flex;gap:5px;flex-wrap:wrap">${block.actions.map((action) => `<span class="chip tiny" style="${action.done ? 'border-color:var(--accent)' : 'opacity:.65'}">${action.done ? '✅' : '⬜'} ${action.icon} ${esc(action.label)}</span>`).join('')}</div>
  </div>`).join('')}</div>`;
}

function livingSoulHTML(world) {
  const soul = world.soul;
  return `<div class="card" style="padding:11px;margin-top:8px;border:1px solid ${soul.ready ? 'var(--accent)' : 'var(--line)'}">
    <div class="between"><b class="tiny">🔗 Soul Bond</b><span class="chip tiny">${soul.percent}%</span></div>
    ${livingBarHTML(soul.percent, soul.ready ? 'good' : 'warn')}
    <div style="margin-top:7px">${soul.requirements.map((row) => `<div class="tiny" style="display:flex;gap:7px;align-items:center;padding:2px 0">
      <span style="flex:0 0 18px">${row.met ? '✅' : '⬜'}</span>
      <span style="flex:1;min-width:0">${row.icon} ${esc(row.label)} <span class="muted">${esc(row.detail)}</span></span>
      <span class="chip tiny">${row.met ? 'met' : `${row.target - row.value} to go`}</span>
    </div>`).join('')}</div>
    <p class="tiny muted" style="margin:7px 0 0;line-height:1.5">${soul.ready ? 'Soul Fusion is open. The Creator Path unlocks from the same bond.' : 'Friendship is bond × 10; trust and loyalty are the care stats; perfect care needs every core need at 70+.'}</p>
    <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:7px">${soul.unlocks.map((row) => `<span class="chip tiny" style="${soul.ready ? 'border-color:var(--accent)' : 'opacity:.7'}">${soul.ready ? '🔓' : '🔒'} ${esc(row)}</span>`).join('')}</div>
  </div>`;
}

function livingMemoryHTML(world) {
  const rows = world.memories.milestones.map((row) => `<div class="tiny" style="display:flex;gap:7px;padding:2px 0">
    <span style="flex:0 0 18px">${row.done ? '✅' : '⬜'}</span><span style="flex:1;min-width:0">${row.icon} ${esc(row.label)} <span class="muted">${esc(row.note)}</span></span>
  </div>`).join('');
  const named = [...world.memories.memories, ...world.memories.events].map((row) => `<span class="chip tiny">${row.icon || '✦'} ${esc(row.name)}</span>`).join('');
  return `<div style="margin-top:8px">${rows}</div>${named ? `<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px">${named}</div>` : ''}`;
}

function livingFamilyHTML(world) {
  const family = world.family;
  return `<div class="card" style="padding:10px;margin-top:8px">
    <div class="between"><b class="tiny">👪 Family &amp; bloodline</b><span class="chip tiny">Gen ${family.generation}</span></div>
    <div class="tiny" style="margin-top:5px;line-height:1.6">
      <div><span class="muted">Parents:</span> ${esc(family.parents)}</div>
      <div><span class="muted">Bloodline:</span> ${esc(family.bloodline)} · ${family.ancestors} ancestor${family.ancestors === 1 ? '' : 's'}</div>
      <div><span class="muted">House:</span> ${esc(family.house)}</div>
      <div><span class="muted">Children:</span> ${family.children.length ? family.children.map((row) => esc(row.name)).join(' · ') : 'None recorded in this Hollow'}</div>
      ${family.secret ? `<div><span class="muted">Secret class:</span> ${family.secret.icon} ${esc(family.secret.name)}</div>` : ''}
    </div>
  </div>`;
}

function livingConnectionsHTML(world) {
  return `<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:8px">${world.connections.map((row) => `<span class="chip tiny" title="${esc(row.value)}">${row.icon} ${esc(row.label)}</span>`).join('')}</div>
    <p class="tiny muted" style="margin:6px 0 0;line-height:1.5">Combat feeds care, care feeds evolution, evolution feeds breeding, breeding feeds bloodlines, bloodlines feed kingdoms, kingdoms feed the world, and the world feeds ascension.</p>`;
}

function livingWorldBodyHTML(world, opts = {}) {
  if (!world) return '<p class="tiny muted">Hatch or select a companion to open its living record.</p>';
  return `<div class="card" style="padding:11px;border-left:4px solid var(--accent)">
      <div class="between"><div><b>${esc(world.name)}</b><span class="tiny muted" style="display:block">${esc(world.band)} · Tier ${world.tier} · ${esc(world.age.name)}</span></div><span class="chip">${world.secret ? `${world.secret.icon} ${esc(world.secret.name)}` : '🌱 Living line'}</span></div>
      <p class="tiny muted" style="margin:6px 0 0;line-height:1.5">${esc(world.age.note)}</p>
    </div>
    <div class="section-title" style="margin-top:11px"><h2>Care needs</h2><span>11 live meters</span></div>
    ${livingCareGridHTML(world)}
    <div class="section-title" style="margin-top:12px"><h2>Daily routine</h2><span>${world.routine.done}/${world.routine.total} cycles touched today</span></div>
    ${livingRoutineHTML(world)}
    <div class="section-title" style="margin-top:12px"><h2>Memory</h2><span>birth to ascension</span></div>
    ${livingMemoryHTML(world)}
    <div class="section-title" style="margin-top:12px"><h2>Soul Bond</h2><span>${world.soul.ready ? 'open' : 'locked'}</span></div>
    ${livingSoulHTML(world)}
    <div class="section-title" style="margin-top:12px"><h2>Family</h2><span>line and house</span></div>
    ${livingFamilyHTML(world)}
    <div class="section-title" style="margin-top:12px"><h2>Connected systems</h2><span>one chain</span></div>
    ${livingConnectionsHTML(world)}
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
      <button class="btn btn-soft btn-sm" type="button" data-living-link="care">💗 Care Codex</button>
      <button class="btn btn-soft btn-sm" type="button" data-living-link="bond">💞 Bond Codex</button>
      <button class="btn btn-soft btn-sm" type="button" data-living-link="breeding">🥚 Breeding</button>
      <button class="btn btn-soft btn-sm" type="button" data-living-link="homes">🏡 Homes</button>
      <button class="btn btn-soft btn-sm" type="button" data-living-link="world">🌍 World Engine</button>
    </div>`;
}

function livingWorldCardHTML(s) {
  if (!s || s.stage === 'egg') return '';
  const world = livingWorldFor(s);
  if (!world) return '';
  return `<details class="card" data-living-world data-living-sections="6" style="padding:11px;margin-top:12px">
    <summary>🌱 Living World · care, routine, soul bond, family</summary>
    <p class="tiny muted" style="margin:5px 0 0;line-height:1.5">The 23-field codex says what the companion is. This is how the companion is living right now.</p>
    ${livingWorldBodyHTML(world)}
  </details>`;
}

function openLivingWorld(opts = {}) {
  const options = opts && typeof opts === 'object' ? opts : {};
  const sprite = (typeof findSprite === 'function' && options.spriteId ? findSprite(options.spriteId) : null)
    || (typeof activeSprite === 'function' ? activeSprite() : null);
  const world = livingWorldFor(sprite);
  openSheet({
    title: '🌱 Living World',
    sub: 'Care, routine, memory, soul bond, family and the chain that connects them.',
    body: livingWorldBodyHTML(world, options),
    onMount: (sheet, close) => {
      sheet.querySelectorAll('[data-living-link]').forEach((button) => {
        button.addEventListener('click', () => {
          const key = button.dataset.livingLink;
          close();
          setTimeout(() => {
            if (key === 'care' && typeof openCareCodex === 'function') openCareCodex({ spriteId: sprite?.id });
            else if (key === 'bond' && typeof openBondCodex === 'function') openBondCodex({ spriteId: sprite?.id });
            else if (key === 'breeding' && typeof openBreedingCodex === 'function') openBreedingCodex();
            else if (key === 'homes' && typeof openHomesSheet === 'function') openHomesSheet();
            else if (key === 'world' && typeof openWorldEngine === 'function') openWorldEngine({ tier: world?.tier || 1 });
          }, 30);
        });
      });
    },
  });
}

if (typeof window !== 'undefined') {
  window.LIVING_WORLD_VERSION = LIVING_WORLD_VERSION;
  window.LIVING_AGE_STAGES = LIVING_AGE_STAGES;
  window.LIVING_ROUTINE = LIVING_ROUTINE;
  window.LIVING_SOUL_BOND_REQUIREMENTS = LIVING_SOUL_BOND_REQUIREMENTS;
  window.LIVING_SOUL_BOND_UNLOCKS = LIVING_SOUL_BOND_UNLOCKS;
  window.livingWorldFor = livingWorldFor;
  window.livingAgeStageFor = livingAgeStageFor;
  window.livingCareNeedsFor = livingCareNeedsFor;
  window.livingRoutineFor = livingRoutineFor;
  window.livingMemoryFor = livingMemoryFor;
  window.livingFamilyFor = livingFamilyFor;
  window.livingSoulBondFor = livingSoulBondFor;
  window.livingConnectionsFor = livingConnectionsFor;
  window.livingSecretClassFor = livingSecretClassFor;
  window.livingWorldCardHTML = livingWorldCardHTML;
  window.openLivingWorld = openLivingWorld;
}
