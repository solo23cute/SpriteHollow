/* Slice 20: the live quest board. One active contract, one reward budget,
   one set of caps. A failed or abandoned contract costs time only; it never
   deletes a companion, a memory or a life event. */

function questBoardState() {
  if (!state.questBoard || typeof state.questBoard !== 'object' || !state.questBoard.caps) {
    state.questBoard = typeof questBoardClean === 'function'
      ? questBoardClean(state.questBoard)
      : { v: 1, active: null, progress: {}, done: [], firstFriend: null, caps: { day: '', week: '', dayCounts: {}, weekCounts: {} }, loreSeen: [] };
  }
  return state.questBoard;
}

function ensureQuestBoard() {
  const board = questBoardState();
  const today = typeof dayKey === 'function' ? dayKey() : new Date().toISOString().slice(0, 10);
  const week = typeof weekKey === 'function' ? weekKey() : today;
  if (board.caps.day !== today) {
    board.caps.day = today;
    board.caps.dayCounts = {};
  }
  if (board.caps.week !== week) {
    board.caps.week = week;
    board.caps.weekCounts = {};
  }
  if (!board.caps.dayCounts || typeof board.caps.dayCounts !== 'object') board.caps.dayCounts = {};
  if (!board.caps.weekCounts || typeof board.caps.weekCounts !== 'object') board.caps.weekCounts = {};
  return board;
}

function questKeeperLevel() {
  if (typeof keeperState !== 'function') return 1;
  try { return Math.max(1, Number(keeperState().level) || 1); } catch (err) { return 1; }
}

function questGuildLevel() {
  const direct = typeof state !== 'undefined' ? state.guild : null;
  return Math.max(0, Number(direct && direct.level) || 0);
}

function questFactionReputation() {
  const direct = typeof state !== 'undefined' ? state.faction : null;
  return Math.max(0, Number(direct && (direct.reputation || direct.rep || direct.standing)) || 0);
}

function questUnlockFor(quest, s = null) {
  const meta = questTypeMeta(quest);
  if (!meta) return { ok: false, reason: 'unknown type', label: 'Unknown quest type' };
  const keeper = questKeeperLevel();
  if (meta.key === 'story') return { ok: true };
  if (meta.key === 'side') {
    const visited = (Number(state.stats?.travels) || 0) > 0
      || (state.unlockedScenes || []).length > 1
      || (state.theme && state.theme.scene && state.theme.scene !== 'grove');
    return visited ? { ok: true } : { ok: false, reason: 'visit', label: 'Visit any frontier first' };
  }
  if (meta.key === 'guild') {
    return questGuildLevel() >= 2 || keeper >= 10
      ? { ok: true }
      : { ok: false, reason: 'guild', label: 'Guild level 2 · Keeper rank 10' };
  }
  if (meta.key === 'faction') {
    return questFactionReputation() >= 10 || keeper >= 20
      ? { ok: true }
      : { ok: false, reason: 'faction', label: 'Faction reputation 10 · Keeper rank 20' };
  }
  if (meta.key === 'raid') {
    const info = s && typeof tierForSprite === 'function'
      ? tierForSprite(s, Date.now(), typeof careAscensionPathFor === 'function' ? careAscensionPathFor(s) : null)
      : null;
    return Number(info && info.tier) >= 201
      ? { ok: true }
      : { ok: false, reason: 'tier', label: 'Tier 201+ companion' };
  }
  if (meta.key === 'creator') {
    const path = s && typeof careAscensionPathFor === 'function' ? careAscensionPathFor(s) : null;
    return path === 'creator' ? { ok: true } : { ok: false, reason: 'ascension', label: 'Creator ascension path' };
  }
  if (meta.key === 'origin') {
    const path = s && typeof careAscensionPathFor === 'function' ? careAscensionPathFor(s) : null;
    const origin = s && typeof careOriginAscensionFor === 'function' ? careOriginAscensionFor(s) : null;
    return path === 'origin' || !!origin ? { ok: true } : { ok: false, reason: 'ascension', label: 'Origin ascension path' };
  }
  if (meta.key === 'firsthollow') {
    const info = s && typeof tierForSprite === 'function'
      ? tierForSprite(s, Date.now(), typeof careAscensionPathFor === 'function' ? careAscensionPathFor(s) : null)
      : null;
    const already = state.questBoard?.firstFriend;
    if (already) return { ok: false, reason: 'seat', label: 'The one seat is already taken' };
    return Number(info && info.tier) >= 1000
      ? { ok: true }
      : { ok: false, reason: 'tier', label: 'Tier 1000 companion' };
  }
  return { ok: true };
}

function questCareGateFor(quest, s = null) {
  const gate = quest && quest.careGate;
  if (!gate) return { ok: true, kind: 'none', label: 'No care gate', detail: 'Open' };
  const stats = s && typeof careStatsFor === 'function' ? careStatsFor(s) : null;
  const profile = s && typeof friendshipProfileFor === 'function' ? friendshipProfileFor(s) : null;
  const meter = (key) => {
    const row = profile && Array.isArray(profile.meters) ? profile.meters.find((entry) => entry.key === key) : null;
    return row ? Number(row.value) || 0 : 0;
  };
  if (gate.kind === 'trust') return { ok: !!stats && Number(stats.trust) >= gate.min, kind: gate.kind, label: gate.label || `Trust ${gate.min}`, detail: `${Math.round(Number(stats && stats.trust) || 0)}/${gate.min}` };
  if (gate.kind === 'happiness') return { ok: !!stats && Number(stats.happiness) >= gate.min, kind: gate.kind, label: gate.label || `Happiness ${gate.min}`, detail: `${Math.round(Number(stats && stats.happiness) || 0)}/${gate.min}` };
  if (gate.kind === 'housing') return { ok: !!profile && meter('housing') >= gate.min, kind: gate.kind, label: gate.label || `Housing ${gate.min}`, detail: `${meter('housing')}/${gate.min}` };
  if (gate.kind === 'memory') {
    const has = s && typeof careHasMemory === 'function' && careHasMemory(s, gate.id);
    return { ok: !!has, kind: gate.kind, label: gate.label || `Memory ${gate.id}`, detail: has ? 'Kept' : 'Missing' };
  }
  if (gate.kind === 'care-gates') {
    const rows = s && typeof careGateRowsFor === 'function' ? careGateRowsFor(s) : [];
    const met = rows.filter((row) => row.met).length;
    return { ok: met >= gate.min, kind: gate.kind, label: gate.label || `${gate.min} of 6 care gates`, detail: `${met}/${gate.min}` };
  }
  return { ok: false, kind: gate.kind || 'unknown', label: gate.label || 'Care gate', detail: 'Unknown gate' };
}

function questCapFor(quest, board = null) {
  const meta = questTypeMeta(quest);
  const b = board || ensureQuestBoard();
  if (!meta || !meta.cap) return { capped: false, count: 0, limit: 0, label: questCapLabel(quest && quest.type) };
  const counts = meta.cap === 'day' ? b.caps.dayCounts : b.caps.weekCounts;
  const count = Number(counts && counts[meta.key]) || 0;
  return { capped: count >= meta.capLimit, count, limit: meta.capLimit, label: questCapLabel(meta.key) };
}

function questProgressFor(quest, board = null) {
  const b = board || ensureQuestBoard();
  const total = questTotalSteps(quest);
  const raw = b.progress && b.progress[quest.id];
  if (b.done.includes(quest.id) || (quest.type === 'firsthollow' && b.firstFriend)) {
    return { step: total, have: 0, need: 0, ready: true, done: true };
  }
  if (raw) {
    return { step: raw.step, have: raw.have, need: questStepAt(quest, raw.step)?.need || 0, ready: !!raw.ready, done: false };
  }
  return { step: 0, have: 0, need: questStepAt(quest, 0)?.need || 0, ready: false, done: false };
}

function questStatusFor(quest, s = null) {
  const board = ensureQuestBoard();
  const done = board.done.includes(quest.id) || (quest.type === 'firsthollow' && !!board.firstFriend);
  if (done) return { key: 'done', label: 'Done', reason: 'done' };
  if (board.active === quest.id) {
    const progress = questProgressFor(quest, board);
    return { key: progress.ready ? 'ready' : 'active', label: progress.ready ? 'Ready to claim' : 'In progress', reason: 'active', progress };
  }
  const unlock = questUnlockFor(quest, s);
  if (!unlock.ok) return { key: 'locked', label: unlock.label, reason: unlock.reason };
  const gate = questCareGateFor(quest, s);
  if (!gate.ok) return { key: 'locked', label: gate.label, reason: 'care-gate', gate };
  const cap = questCapFor(quest, board);
  if (cap.capped) return { key: 'capped', label: `${cap.label} reached`, reason: 'cap', cap };
  return { key: 'available', label: 'Available', reason: 'available' };
}

function questRewardBudget(quest) {
  const tier = questTierFor(quest);
  const budget = typeof worldBudget === 'function' ? worldBudget(tier) : 100;
  return Math.max(1, budget / 100);
}

function questRewards(quest, s = null) {
  if (!quest) return null;
  const base = quest.rewards && typeof quest.rewards === 'object' ? quest.rewards : {};
  const scale = questRewardBudget(quest);
  const scaleAmount = (value) => Math.max(0, Math.round((Number(value) || 0) * scale));
  const memory = base.memory || '';
  const lifeEvent = base.lifeEvent || '';
  return {
    coins: scaleAmount(base.coins),
    xp: scaleAmount(base.xp),
    guildXp: scaleAmount(base.guildXp),
    reputation: scaleAmount(base.reputation),
    memory,
    lifeEvent,
    memoryKinds: Math.max(0, Math.min(7, Math.floor(Number(base.memoryKinds) || 0))),
    recipe: base.recipe || '',
    trophy: base.trophy || '',
    material: base.material || '',
    aura: base.aura || '',
    skill: base.skill || '',
    title: base.title || '',
    budget: scale,
  };
}

function questRewardRows(quest) {
  const rewards = questRewards(quest);
  if (!rewards) return [];
  const rows = [];
  if (rewards.coins) rows.push(`🪙 ${rewards.coins.toLocaleString()} coins`);
  if (rewards.xp) rows.push(`✨ ${rewards.xp.toLocaleString()} XP`);
  if (rewards.guildXp) rows.push(`🛠️ ${rewards.guildXp.toLocaleString()} guild XP`);
  if (rewards.reputation) rows.push(`🚩 ${rewards.reputation.toLocaleString()} reputation`);
  if (rewards.memory) rows.push(`🧠 ${loreMemoryName(rewards.memory)}`);
  if (rewards.lifeEvent) rows.push(`📜 ${rewards.lifeEvent}`);
  if (rewards.memoryKinds) rows.push(`🧠 ${rewards.memoryKinds} memory kinds`);
  if (rewards.recipe) rows.push(`📘 ${rewards.recipe}`);
  if (rewards.trophy) rows.push(`🏆 ${rewards.trophy}`);
  if (rewards.material) rows.push(`🪨 ${rewards.material}`);
  if (rewards.aura) rows.push(`🌌 ${rewards.aura}`);
  if (rewards.skill) rows.push(`🌀 ${rewards.skill}`);
  if (rewards.title) rows.push(`👑 ${rewards.title}`);
  return rows;
}

function questLore(quest) {
  return typeof loreFor === 'function' ? loreFor('quest', quest) : null;
}

function questTypeName(quest) {
  const meta = questTypeMeta(quest);
  return meta ? meta.name : (quest && quest.type) || 'Quest';
}

function questsForType(type, s = null) {
  return questsFor(s).filter((quest) => !type || type === 'all' || quest.type === type);
}

function questsFor(s = null) {
  const sprite = s || (typeof activeSprite === 'function' ? activeSprite() : null);
  ensureQuestBoard();
  return QUEST_DEFS.map((quest) => {
    const meta = questTypeMeta(quest);
    const progress = questProgressFor(quest);
    const status = questStatusFor(quest, sprite);
    const gate = questCareGateFor(quest, sprite);
    return {
      ...quest,
      typeMeta: meta,
      typeName: questTypeName(quest),
      bandName: typeof worldBandForTier === 'function' ? (worldBandForTier(quest.tier)?.name || quest.bandKey) : quest.bandKey,
      regionName: loreAnchorName(quest.region, quest.region),
      factionName: loreAnchorName(quest.faction, quest.faction),
      giverName: loreAnchorName(quest.giver, quest.giver),
      progress,
      status,
      gate,
      cap: questCapFor(quest),
      rewardRows: questRewardRows(quest),
      rewardsResolved: questRewards(quest, sprite),
      lore: questLore(quest),
    };
  });
}

function questStart(id = '') {
  const quest = questById(id);
  if (!quest) return { ok: false, reason: 'missing' };
  const board = ensureQuestBoard();
  const sprite = typeof activeSprite === 'function' ? activeSprite() : null;
  const status = questStatusFor(quest, sprite);
  if (status.key !== 'available') {
    return { ok: false, reason: status.reason, status };
  }
  board.active = quest.id;
  if (!board.progress[quest.id] || board.progress[quest.id].ready) {
    board.progress[quest.id] = { step: 0, have: 0, ready: false };
  }
  commit('questStart', { questId: quest.id, type: quest.type });
  if (typeof toast === 'function') toast(`${quest.title} started · ${quest.steps.length} steps.`, questTypeMeta(quest)?.icon || '🗺️');
  return { ok: true, questId: quest.id, quest, progress: questProgressFor(quest) };
}

function questStep(kind = '', amount = 1, options = {}) {
  const board = ensureQuestBoard();
  const quest = questById(board.active);
  if (!quest) return { ok: false, reason: 'inactive' };
  const progress = board.progress[quest.id];
  if (!progress || progress.ready) return { ok: false, reason: 'ready', questId: quest.id };
  const step = questStepAt(quest, progress.step);
  if (!step) {
    progress.ready = true;
    commit('questStep', { questId: quest.id, step: progress.step, ready: true });
    return { ok: true, questId: quest.id, ready: true, progress: questProgressFor(quest) };
  }
  const normalized = kind === 'pets' || kind === 'feeds' || kind === 'baths' || kind === 'rubs' ? 'care' : kind === 'games' ? 'game' : kind;
  if (normalized !== step.kind) return { ok: false, reason: 'kind', need: step.kind, questId: quest.id };
  const added = Math.max(1, Math.floor(Number(amount) || 1));
  progress.have = Math.min(step.need, progress.have + added);
  let advanced = false;
  let ready = false;
  if (progress.have >= step.need) {
    advanced = true;
    progress.have = 0;
    if (progress.step + 1 >= quest.steps.length) {
      progress.ready = true;
      ready = true;
    } else {
      progress.step += 1;
    }
  }
  commit('questStep', { questId: quest.id, kind: normalized, advanced, ready });
  return { ok: true, questId: quest.id, advanced, ready, progress: questProgressFor(quest) };
}

function questTypeNote(kind = '', amount = 1) {
  const board = ensureQuestBoard();
  const quest = questById(board.active);
  if (!quest) return null;
  const progress = board.progress[quest.id];
  if (!progress || progress.ready) return null;
  const step = questStepAt(quest, progress.step);
  if (!step || step.kind !== kind) return null;
  return questStep(kind, amount);
}

function questGrantMemoryKinds(s, count = 7) {
  if (!s || typeof careGrantMemory !== 'function' || typeof CARE_MEMORY_CATALOG === 'undefined') return [];
  const kinds = [];
  const rows = Array.isArray(CARE_MEMORY_CATALOG) ? CARE_MEMORY_CATALOG : [];
  rows.forEach((memory) => {
    if (kinds.length >= count) return;
    if (kinds.includes(memory.kind)) return;
    const result = careGrantMemory(s, memory.id);
    if (result.ok) kinds.push(memory.kind);
  });
  return kinds;
}

function questComplete(id = '') {
  const board = ensureQuestBoard();
  const quest = questById(id || board.active);
  if (!quest || board.active !== quest.id) return { ok: false, reason: 'inactive' };
  const progress = board.progress[quest.id];
  if (!progress || !progress.ready) return { ok: false, reason: 'progress' };
  const s = typeof activeSprite === 'function' ? activeSprite() : null;
  const rewards = questRewards(quest, s);
  const meta = questTypeMeta(quest);
  const granted = [];
  if (typeof addCoinsRaw === 'function' && rewards.coins) addCoinsRaw(rewards.coins);
  /* The explicit Keeper award below is this quest's account share. Suppress
     the generic sprite-XP conversion so one completion cannot pay it twice. */
  if (s && typeof addXpRaw === 'function' && rewards.xp) addXpRaw(s, rewards.xp, { source: 'quest', keeper: false });
  if (s && typeof addBondRaw === 'function') addBondRaw(s, 2);
  if (typeof awardKeeperXpRaw === 'function') awardKeeperXpRaw(Math.max(10, Math.round(rewards.xp * 0.25)), 'quest');
  if (s && rewards.memory && typeof careGrantMemory === 'function') {
    const result = careGrantMemory(s, rewards.memory);
    if (result.ok) granted.push(result.memory ? result.memory.name : rewards.memory);
  }
  if (s && rewards.lifeEvent && typeof careGrantLifeEvent === 'function') {
    const result = careGrantLifeEvent(s, rewards.lifeEvent);
    if (result.ok) granted.push(result.event ? result.event.name : rewards.lifeEvent);
  }
  if (s && rewards.memoryKinds) questGrantMemoryKinds(s, rewards.memoryKinds).forEach((kind) => granted.push(kind));
  state.stats.quests = (Number(state.stats.quests) || 0) + 1;
  const counts = meta && meta.cap === 'day' ? board.caps.dayCounts : board.caps.weekCounts;
  if (meta && meta.cap && counts) counts[meta.key] = (Number(counts[meta.key]) || 0) + 1;
  if (meta && (meta.repeat === 'once' || meta.repeat === 'campaign')) {
    if (!board.done.includes(quest.id)) board.done.push(quest.id);
  }
  if (quest.type === 'firsthollow') {
    board.firstFriend = {
      id: quest.id,
      spriteId: s ? s.id : '',
      at: Date.now(),
      title: rewards.title || 'First Friend',
      epilogue: quest.epilogue || '',
    };
    if (!board.done.includes(quest.id)) board.done.push(quest.id);
  }
  board.active = null;
  progress.ready = false;
  commit('questComplete', { questId: quest.id, type: quest.type, rewards, granted });
  if (typeof Sfx !== 'undefined' && typeof Sfx.level === 'function') Sfx.level();
  if (typeof toast === 'function') {
    toast(`${quest.title} complete · +${rewards.coins} coins${rewards.xp ? ` · +${rewards.xp} XP` : ''}${granted.length ? ` · ${granted.join(', ')}` : ''}`, meta?.icon || '🏁');
  }
  return { ok: true, questId: quest.id, rewards, granted, firstFriend: board.firstFriend || null };
}

/* Abandoning costs the attempt, never a memory, a life event or a companion. */
function questAbandon(id = '') {
  const board = ensureQuestBoard();
  const quest = questById(id || board.active);
  if (!quest || board.active !== quest.id) return { ok: false, reason: 'inactive' };
  board.active = null;
  /* Keep the recorded steps. A failed attempt costs the day, not the road
     already walked, and a later start resumes where it stopped. */
  commit('questAbandon', { questId: quest.id, type: quest.type });
  if (typeof toast === 'function') toast(`${quest.title} set down. Nothing was lost.`, '🕊️');
  return { ok: true, questId: quest.id };
}

if (typeof window !== 'undefined') {
  window.questBoardState = questBoardState;
  window.ensureQuestBoard = ensureQuestBoard;
  window.questUnlockFor = questUnlockFor;
  window.questCareGateFor = questCareGateFor;
  window.questCapFor = questCapFor;
  window.questStatusFor = questStatusFor;
  window.questProgressFor = questProgressFor;
  window.questRewards = questRewards;
  window.questRewardRows = questRewardRows;
  window.questLore = questLore;
  window.questsFor = questsFor;
  window.questsForType = questsForType;
  window.questStart = questStart;
  window.questStep = questStep;
  window.questTypeNote = questTypeNote;
  window.questComplete = questComplete;
  window.questAbandon = questAbandon;
}
