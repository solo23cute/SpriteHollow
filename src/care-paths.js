/* Care-locked paths: six gates, four forms, and the memory/life-event facts
   they read. Every requirement is a care, age, ascension, memory or event
   fact; nothing here reads level, tier, rarity, wins or market value. */

const CARE_PATH_LIST_LIMIT = 200;

function carePathFor(s = null, pathKey = '') {
  if (pathKey) return CARE_PATHS_BY_KEY[pathKey] || null;
  const formId = s && s.form;
  return CARE_PATHS.find((path) => path.formId === formId) || null;
}

function carePathFormFor(pathKey = '') {
  const path = CARE_PATHS_BY_KEY[pathKey];
  return path ? CARE_PATH_FORMS[path.formId] || null : null;
}

function careMemoryListFor(s = null) {
  const ids = Array.isArray(s && s.memories) ? s.memories : [];
  return ids.map((id) => CARE_MEMORY_CATALOG_BY_ID[id]).filter(Boolean);
}

function careLifeEventListFor(s = null) {
  const ids = Array.isArray(s && s.lifeEvents) ? s.lifeEvents : [];
  return ids.map((id) => CARE_LIFE_EVENTS_BY_ID[id]).filter(Boolean);
}

function careMemoryKindsFor(s = null) {
  const kinds = new Set();
  careMemoryListFor(s).forEach((memory) => kinds.add(memory.kind));
  return kinds;
}

function careHasMemory(s = null, id = '') {
  return !!(s && Array.isArray(s.memories) && s.memories.includes(id));
}

function careHasLifeEvent(s = null, id = '') {
  return !!(s && Array.isArray(s.lifeEvents) && s.lifeEvents.includes(id));
}

function careGrantMemory(s = null, id = '') {
  const memory = CARE_MEMORY_CATALOG_BY_ID[id];
  if (!s || !memory) return { ok: false, reason: 'memory', id };
  if (!Array.isArray(s.memories)) s.memories = [];
  if (s.memories.includes(id)) return { ok: true, added: false, memory };
  if (s.memories.length >= CARE_PATH_LIST_LIMIT) return { ok: false, reason: 'full', memory };
  s.memories.push(id);
  return { ok: true, added: true, memory };
}

function careGrantLifeEvent(s = null, id = '') {
  const event = CARE_LIFE_EVENTS_BY_ID[id];
  if (!s || !event) return { ok: false, reason: 'event', id };
  if (!Array.isArray(s.lifeEvents)) s.lifeEvents = [];
  if (s.lifeEvents.includes(id)) return { ok: true, added: false, event };
  if (s.lifeEvents.length >= CARE_PATH_LIST_LIMIT) return { ok: false, reason: 'full', event };
  s.lifeEvents.push(id);
  return { ok: true, added: true, event };
}

/* Kept as named aliases because the design calls these grantMemory and
   grantLifeEvent, while the longer names make the call sites obvious. */
function grantMemory(s = null, id = '') {
  return careGrantMemory(s, id);
}

function grantLifeEvent(s = null, id = '') {
  return careGrantLifeEvent(s, id);
}

function careAscensionPathFor(s = null) {
  if (!s || typeof ascensionPathFor !== 'function') return null;
  return ascensionPathFor(s.id);
}

function careAscensionStageFor(s = null) {
  if (!s) return null;
  if (typeof ascensionFactsFor === 'function') {
    const facts = ascensionFactsFor(s, Date.now());
    if (facts && facts.stage) return facts.stage;
  }
  if (typeof ascensionStageForBorn === 'function') return ascensionStageForBorn(s.born, Date.now());
  return null;
}

/* The current game's First Hollow seat is the origin of a line; a future
   companion-ascension save can write the literal 'origin' path instead. */
function careOriginAscensionFor(s = null) {
  const path = careAscensionPathFor(s);
  return path === 'origin' || path === 'first' ? path : null;
}

function careSoulBondReadyFor(s = null) {
  if (!s) return false;
  const bond = typeof friendshipMeterFor === 'function'
    ? (friendshipMeterFor(s, 'care') || {}).value
    : Number(s.bond) || 0;
  const rank = typeof careAffectionFor === 'function' ? careAffectionFor(bond).rank : 0;
  return Number(bond) >= 100 && rank >= 10;
}

/* One care action per calendar day advances the day-gate counters. A missed
   day resets the consecutive run; the same day never counts twice. This is the
   save-side fact the High Happiness and Perfect Care gates read. */
function careGateDayTick(s = null, at = Date.now()) {
  if (!s || s.stage === 'egg') return { ok: false, reason: 'sprite' };
  const stats = typeof careStatsFor === 'function' ? careStatsFor(s) : null;
  const profile = typeof friendshipProfileFor === 'function' ? friendshipProfileFor(s) : null;
  if (!stats || !profile) return { ok: false, reason: 'stats' };
  const when = new Date(at);
  const today = typeof careDayKey === 'function' ? careDayKey(at) : `${when.getFullYear()}-${when.getMonth() + 1}-${when.getDate()}`;
  if (s.careGateDay === today) {
    return { ok: true, changed: false, day: today, happyDays: Math.max(0, Number(s.careHappyDays) || 0), perfectDays: Math.max(0, Number(s.carePerfectDays) || 0) };
  }
  const yesterday = new Date(when.getTime() - 86400000);
  const yesterdayKey = `${yesterday.getFullYear()}-${yesterday.getMonth() + 1}-${yesterday.getDate()}`;
  const consecutive = s.careGateDay === yesterdayKey;
  const happy = Number(stats.happiness) >= 85;
  const needs = ['hunger', 'energy', 'joy', 'clean'];
  const lowest = needs.reduce((low, key) => Math.min(low, Number(s.needs?.[key]) || 0), 100);
  const perfect = Number(profile.overall) >= 95 && lowest >= 70;
  s.careHappyDays = happy && stats.happiness != null
    ? Math.min(3650, (consecutive ? Math.max(0, Number(s.careHappyDays) || 0) : 0) + 1)
    : 0;
  s.carePerfectDays = perfect
    ? Math.min(3650, (consecutive ? Math.max(0, Number(s.carePerfectDays) || 0) : 0) + 1)
    : 0;
  s.careGateDay = today;
  return { ok: true, changed: true, day: today, happy, perfect, happyDays: s.careHappyDays, perfectDays: s.carePerfectDays };
}

/* The first safe home is a care milestone, not a purchase. It is granted once
   when an at-home sprite is cared for; the Ancient Variant is the first path
   that reads it. */
function careHomeMilestoneFor(s = null) {
  if (!s || s.stage === 'egg' || !s.atHome) return { ok: false, reason: 'not-home' };
  return typeof careGrantMemory === 'function' ? careGrantMemory(s, 'first-home') : { ok: false, reason: 'memory' };
}

function careGateRowsFor(s = null) {
  const profile = typeof friendshipProfileFor === 'function' ? friendshipProfileFor(s) : null;
  const stats = typeof careStatsFor === 'function' ? careStatsFor(s) : null;
  const overall = profile ? profile.overall : 0;
  const trust = stats ? stats.trust : 0;
  const needs = ['hunger', 'energy', 'joy', 'clean'];
  const lowestNeed = needs.reduce((low, key) => Math.min(low, Number(s?.needs?.[key]) || 0), 100);
  const memories = careMemoryListFor(s).length;
  const events = careLifeEventListFor(s).length;
  return CARE_GATES.map((gate) => {
    let met = false;
    let detail = '';
    if (gate.key === 'high-happiness') {
      const days = Math.max(0, Number(s?.careHappyDays) || 0);
      met = days >= 3;
      detail = `${days}/3 days`;
    } else if (gate.key === 'maximum-trust') {
      met = trust >= 100;
      detail = `${Math.round(trust)}/100 trust`;
    } else if (gate.key === 'perfect-care') {
      const days = Math.max(0, Number(s?.carePerfectDays) || 0);
      met = days >= 7 && overall >= 95 && lowestNeed >= 70;
      detail = `${days}/7 days · overall ${overall} · lowest need ${Math.round(lowestNeed)}`;
    } else if (gate.key === 'soul-bond') {
      met = careSoulBondReadyFor(s);
      detail = met ? 'bond 100 · affection 10+' : 'bond 100 and affection 10+ needed';
    } else if (gate.key === 'specific-memories') {
      met = memories >= 3;
      detail = `${memories}/3 named memories`;
    } else if (gate.key === 'specific-life-events') {
      met = events >= 2;
      detail = `${events}/2 named events`;
    }
    return { ...gate, met, detail };
  });
}

function careRequirementEval(s, requirement, context = {}) {
  const req = requirement || {};
  const profile = context.profile || (typeof friendshipProfileFor === 'function' ? friendshipProfileFor(s) : null);
  const stats = context.stats || (typeof careStatsFor === 'function' ? careStatsFor(s) : null);
  const stage = context.stage || careAscensionStageFor(s);
  const trust = stats ? Number(stats.trust) || 0 : 0;
  const overall = profile ? Number(profile.overall) || 0 : 0;
  const path = context.path || null;
  const memoryIds = Array.isArray(req.ids) ? req.ids : (path ? path.memories : []);
  const eventIds = Array.isArray(req.ids) ? req.ids : (path ? path.lifeEvents : []);
  if (req.kind === 'ascension-stage') {
    const met = !!stage && stage.key === req.value;
    return { met, detail: stage ? stage.name : 'unknown age' };
  }
  if (req.kind === 'stat') {
    const value = req.stat === 'trust' ? trust : 0;
    return { met: value >= (Number(req.min) || 0), detail: `${Math.round(value)}/100` };
  }
  if (req.kind === 'overall') {
    return { met: overall >= (Number(req.min) || 0), detail: `${overall}/100` };
  }
  if (req.kind === 'memory') {
    return { met: careHasMemory(s, req.id), detail: careHasMemory(s, req.id) ? 'remembered' : 'missing' };
  }
  if (req.kind === 'hidden-memories') {
    const count = memoryIds.filter((id) => CARE_MEMORY_CATALOG_BY_ID[id]?.hidden && careHasMemory(s, id)).length;
    return { met: count >= (Number(req.count) || 0), detail: `${count}/${req.count} hidden` };
  }
  if (req.kind === 'life-events') {
    const count = eventIds.filter((id) => careHasLifeEvent(s, id)).length;
    return { met: count >= (Number(req.count) || 0), detail: `${count}/${req.count} events` };
  }
  if (req.kind === 'ascension-path') {
    const current = careAscensionPathFor(s);
    return { met: current === req.value, detail: current || 'not ascended' };
  }
  if (req.kind === 'origin-ascension') {
    const current = careOriginAscensionFor(s);
    return { met: !!current, detail: current ? `${current} ascension` : 'not ascended' };
  }
  if (req.kind === 'memory-kinds') {
    const kinds = careMemoryKindsFor(s);
    const allKinds = typeof CARE_MEMORY_KINDS !== 'undefined'
      ? CARE_MEMORY_KINDS
      : Array.from(new Set(CARE_MEMORY_CATALOG.map((memory) => memory.kind)));
    const found = allKinds.filter((kind) => kinds.has(kind)).length;
    return { met: found >= (Number(req.count) || allKinds.length), detail: `${found}/${allKinds.length} kinds` };
  }
  if (req.kind === 'soulbond') {
    const met = careSoulBondReadyFor(s);
    const bond = typeof friendshipMeterFor === 'function' ? (friendshipMeterFor(s, 'care') || {}).value || 0 : 0;
    const rank = typeof careAffectionFor === 'function' ? careAffectionFor(bond).rank : 0;
    return { met, detail: `bond ${bond} · affection ${rank}` };
  }
  return { met: false, detail: 'unknown gate' };
}

function carePathProgressFor(s = null, pathKey = '') {
  const paths = pathKey ? [CARE_PATHS_BY_KEY[pathKey]].filter(Boolean) : CARE_PATHS;
  const profile = typeof friendshipProfileFor === 'function' ? friendshipProfileFor(s) : null;
  const stats = typeof careStatsFor === 'function' ? careStatsFor(s) : null;
  const stage = careAscensionStageFor(s);
  const trust = stats ? Number(stats.trust) || 0 : 0;
  const rows = paths.map((path) => {
    const hidden = path.hiddenUntilTrust > 0 && trust < path.hiddenUntilTrust;
    const requirements = hidden ? [] : path.requirements.map((requirement) => {
      const result = careRequirementEval(s, requirement, { profile, stats, stage, path });
      return { ...requirement, ...result };
    });
    const ready = !hidden && requirements.length > 0 && requirements.every((row) => row.met);
    return {
      path,
      form: CARE_PATH_FORMS[path.formId] || null,
      hidden,
      current: !!(s && s.form === path.formId),
      ready,
      requirements,
      quest: path.quest,
    };
  });
  return pathKey ? rows[0] || null : rows;
}

function carePathReadyFor(s = null, pathKey = '') {
  if (pathKey) {
    const progress = carePathProgressFor(s, pathKey);
    return !!(progress && progress.ready);
  }
  return carePathProgressFor(s).filter((progress) => progress.ready);
}

window.carePathFor = carePathFor;
window.carePathFormFor = carePathFormFor;
window.careMemoryListFor = careMemoryListFor;
window.careLifeEventListFor = careLifeEventListFor;
window.careMemoryKindsFor = careMemoryKindsFor;
window.careHasMemory = careHasMemory;
window.careHasLifeEvent = careHasLifeEvent;
window.careGrantMemory = careGrantMemory;
window.careGrantLifeEvent = careGrantLifeEvent;
window.grantMemory = grantMemory;
window.grantLifeEvent = grantLifeEvent;
window.careSoulBondReadyFor = careSoulBondReadyFor;
window.careGateDayTick = careGateDayTick;
window.careHomeMilestoneFor = careHomeMilestoneFor;
window.careGateRowsFor = careGateRowsFor;
window.carePathProgressFor = carePathProgressFor;
window.carePathReadyFor = carePathReadyFor;
window.careAscensionStageFor = careAscensionStageFor;
window.careAscensionPathFor = careAscensionPathFor;
window.careOriginAscensionFor = careOriginAscensionFor;
