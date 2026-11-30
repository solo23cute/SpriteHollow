/* Slice 21: the lore engine. It reads the authored anchors in
   data-world-content.js, so every block is tied to named places, people,
   factions and events rather than a reusable "ancient power" paragraph. */

function loreText(value) {
  return String(value === undefined || value === null ? '' : value).replace(/\s+/g, ' ').trim();
}

function loreRecordName(record, fallback = 'this record') {
  if (!record) return fallback;
  return loreText(record.name || record.title || record.label || fallback);
}

function loreAnchorName(id, fallback = '') {
  if (!id) return fallback;
  const record = typeof worldRecordForId === 'function' ? worldRecordForId(id) : null;
  return record ? loreText(record.name) : fallback;
}

function loreAnchorRecord(id, category, tier) {
  if (id) {
    const record = typeof worldRecordForId === 'function' ? worldRecordForId(id) : null;
    if (record) return record;
  }
  return typeof worldRecordFor === 'function' ? worldRecordFor(category, tier) : null;
}

function loreTierInfoFor(s) {
  if (!s) return null;
  if (typeof tierForSprite === 'function') {
    const path = typeof careAscensionPathFor === 'function' ? careAscensionPathFor(s) : null;
    const info = tierForSprite(s, Date.now(), path);
    if (info) return info;
  }
  return { tier: 1, rank: { band: { name: 'Mortal' }, rarity: { name: 'Common', stars: 1 } }, age: { name: 'Newborn' } };
}

function loreMemoryName(id) {
  if (!id) return '';
  const memory = typeof CARE_MEMORY_CATALOG_BY_ID !== 'undefined' ? CARE_MEMORY_CATALOG_BY_ID[id] : null;
  return memory ? loreText(memory.name) : loreText(id);
}

function loreNpcPair(tier) {
  const first = typeof worldRecordFor === 'function' ? worldRecordFor('npc', tier) : null;
  const second = typeof worldRecordFor === 'function' ? worldRecordFor('npc', Math.min(1000, tier + 37)) : null;
  return { first, second: second && second.id !== first?.id ? second : (typeof worldRecordFor === 'function' ? worldRecordFor('npc', tier + 73) : second) };
}

function questLoreContext(quest) {
  const q = quest || {};
  const tier = Math.max(1, Math.min(1000, Number(q.tier) || 1));
  const region = loreAnchorRecord(q.region, 'region', tier);
  const faction = loreAnchorRecord(q.faction, 'faction', tier);
  const giver = loreAnchorRecord(q.giver, 'npc', tier);
  const event = loreAnchorRecord(q.event, 'event', tier);
  const civilization = typeof worldRecordFor === 'function' ? worldRecordFor('civilization', tier) : null;
  const kingdom = typeof worldRecordFor === 'function' ? worldRecordFor('kingdom', tier) : null;
  const boss = typeof worldRecordFor === 'function' ? worldRecordFor('boss', tier) : null;
  const npcs = loreNpcPair(tier);
  const type = typeof questTypeFor === 'function' ? questTypeFor(q.type) : null;
  const step = Array.isArray(q.steps) ? q.steps[0] : null;
  const rewardMemory = loreMemoryName(q.rewards && q.rewards.memory);
  return {
    id: q.id,
    title: loreText(q.title || 'Untitled quest'),
    type: type || { name: q.type || 'Quest', careLink: 'care progress' },
    tier,
    band: typeof worldBandForTier === 'function' ? worldBandForTier(tier) : { name: 'Mortal' },
    region,
    faction,
    giver,
    event,
    civilization,
    kingdom,
    boss,
    npc: npcs.first,
    npc2: npcs.second,
    memory: rewardMemory || loreText(q.rewards && (q.rewards.lifeEvent || q.rewards.recipe || q.rewards.title)) || 'the quest ledger',
    step: step ? loreText(step.text || step.kind) : 'the first step',
    gate: q.careGate ? loreText(q.careGate.label || q.careGate.kind) : 'no extra care gate',
  };
}

function companionLoreContext(sprite) {
  const s = sprite || {};
  const info = loreTierInfoFor(s);
  const tier = Math.max(1, Math.min(1000, Number(info && info.tier) || 1));
  const band = info && info.rank && info.rank.band ? info.rank.band : { name: 'Mortal' };
  const region = typeof worldRecordFor === 'function' ? worldRecordFor('region', tier) : null;
  const faction = typeof worldRecordFor === 'function' ? worldRecordFor('faction', tier) : null;
  const event = typeof worldRecordFor === 'function' ? worldRecordFor('event', tier) : null;
  const civilization = typeof worldRecordFor === 'function' ? worldRecordFor('civilization', tier) : null;
  const kingdom = typeof worldRecordFor === 'function' ? worldRecordFor('kingdom', tier) : null;
  const boss = typeof worldRecordFor === 'function' ? worldRecordFor('boss', tier) : null;
  const npcs = loreNpcPair(tier);
  const habitat = typeof habitatFor === 'function' ? habitatFor(s) : null;
  const carePath = typeof carePathFor === 'function' ? carePathFor(s) : null;
  const form = typeof formName === 'function' ? formName(s) : '';
  const element = typeof ELEMENTS !== 'undefined' && ELEMENTS[s.element] ? ELEMENTS[s.element].name : 'unknown';
  const species = typeof typeName === 'function' ? typeName(s) : (s.species || 'companion');
  const needs = s.needs || {};
  const needKeys = ['hunger', 'energy', 'joy', 'clean'];
  const lowest = needKeys.reduce((best, key) => (Number(needs[key]) < Number(needs[best]) ? key : best), needKeys[0]);
  const needLabels = { hunger: 'a full bowl', energy: 'a warm nap', joy: 'a favourite game', clean: 'a bubble bath' };
  return {
    id: s.id,
    name: typeof displayName === 'function' ? displayName(s) : loreText(s.name || 'Unnamed companion'),
    species,
    element,
    stage: typeof stageLabel === 'function' ? stageLabel(s) : loreText(s.stage || 'Baby'),
    form: form || (carePath ? carePath.name : 'its first form'),
    carePath: carePath ? carePath.name : 'the open care road',
    habitat: habitat && habitat.scene ? habitat.scene.name : 'the Hollow',
    region,
    faction,
    event,
    civilization,
    kingdom,
    boss,
    npc: npcs.first,
    npc2: npcs.second,
    need: needLabels[lowest] || 'a care action',
    tier,
    band,
    info,
  };
}

function loreComplete(lore) {
  return !!lore && typeof lore === 'object' && LORE_FIELD_KEYS.every((key) => loreText(lore[key]).length > 0);
}

function loreFor(kind = 'quest', record = null) {
  if (!record) return null;
  if (record.lore && loreComplete(record.lore)) return { ...record.lore };
  if (kind === 'quest') {
    const c = questLoreContext(record);
    const origin = `${c.title} begins with ${loreRecordName(c.giver, 'the frontier giver')} on the ${loreRecordName(c.region, 'nearby frontier')} frontier, in the ${c.band.name || 'Mortal'} band, under ${loreRecordName(c.faction, 'the local faction')}'s ${c.type.name.toLowerCase()} contract.`;
    const history = `Before this contract, ${loreRecordName(c.region, 'the frontier')} survived ${loreRecordName(c.event, 'the turning event')}; ${loreRecordName(c.giver, 'the giver')} moved the road and left the first ${c.step.toLowerCase()} in the ledger.`;
    const relationships = `${loreRecordName(c.giver, 'the giver')} gives the contract; ${loreRecordName(c.npc2, 'the second witness')} tests each step; ${loreRecordName(c.faction, 'the faction')} claims the result; ${loreRecordName(c.region, 'the region')} remembers who walked it.`;
    const factions = `${loreRecordName(c.faction, 'the faction')} protects the route; ${loreRecordName(c.civilization, 'the civilization')} keeps the care recipe; ${loreRecordName(c.kingdom, 'the kingdom')} taxes the market stalls; ${loreRecordName(c.boss, 'the boss')} watches the far gate.`;
    const events = `${loreRecordName(c.event, 'the event')} opens it; ${loreRecordName(c.boss, 'the boss')} can test it; ${loreRecordName(c.giver, 'the giver')} closes the ledger; ${loreRecordName(c.npc2, 'the second witness')} carries the next chapter.`;
    const impact = `It changes ${loreRecordName(c.region, 'the region')}: the ${c.type.name} quest adds ${c.type.careLink} (${c.gate}), pays into the ${c.band.name || 'Mortal'} reward budget, and writes ${c.memory} into the companion's care record.`;
    return { origin, history, relationships, factions, events, impact };
  }
  if (kind === 'companion') {
    const c = companionLoreContext(record);
    const origin = `${c.name} was born as a ${c.species} of the ${c.element} line in ${c.habitat}; its ${c.stage} record begins at tier ${c.tier} in the ${c.band.name || 'Mortal'} band.`;
    const history = `${c.name} came through ${loreRecordName(c.event, 'the turning event')}; ${loreRecordName(c.npc, 'the first witness')} logged the ${c.stage} change, and ${c.form} still carries the ${c.carePath} pattern.`;
    const relationships = `${c.name} relies on its keeper for ${c.need}; ${loreRecordName(c.npc, 'the first witness')} keeps the health note; ${loreRecordName(c.npc2, 'the second witness')} trades the recipe; ${loreRecordName(c.faction, 'the faction')} claims the line.`;
    const factions = `${loreRecordName(c.faction, 'the faction')} protects ${c.habitat}; ${loreRecordName(c.civilization, 'the civilization')} keeps the care recipe; ${loreRecordName(c.kingdom, 'the kingdom')} lists the nest; ${loreRecordName(c.boss, 'the boss')} tests the line.`;
    const events = `${loreRecordName(c.event, 'the event')} can trigger its next growth; ${loreRecordName(c.boss, 'the boss')} can test it; ${loreRecordName(c.npc, 'the first witness')} records the result; ${loreRecordName(c.npc2, 'the second witness')} carries the line forward.`;
    const impact = `It changes ${c.habitat}: its care raises tier ${c.tier} stats, adds market and collection value, and opens ${c.carePath} endgame potential through the ${c.band.name || 'Mortal'} ascension record.`;
    return { origin, history, relationships, factions, events, impact };
  }
  const form = record.form || record;
  const name = loreText(form.name || form.label || record.name || 'unnamed evolution');
  const parent = record.sprite || record.companion || null;
  const c = companionLoreContext(parent || {});
  const path = loreText(record.carePath || form.carePath || c.carePath);
  const origin = `${name} opens from ${path} in ${c.habitat}, where ${c.name} carries the ${c.element} line into its next ${c.stage} form.`;
  const history = `The change was recorded after ${loreRecordName(c.event, 'the turning event')}; ${loreRecordName(c.npc, 'the first witness')} kept the old silhouette beside the new one.`;
  const relationships = `${c.name} keeps the ${name} form; ${loreRecordName(c.npc, 'the first witness')} signs the change; ${loreRecordName(c.npc2, 'the second witness')} tests it; ${loreRecordName(c.faction, 'the faction')} claims the line.`;
  const factions = `${loreRecordName(c.faction, 'the faction')} protects the ${name} record; ${loreRecordName(c.civilization, 'the civilization')} keeps its care recipe; ${loreRecordName(c.kingdom, 'the kingdom')} lists the form.`;
  const events = `${loreRecordName(c.event, 'the event')} can call the ${name} form; ${loreRecordName(c.boss, 'the boss')} can test it; ${loreRecordName(c.npc, 'the first witness')} keeps the result.`;
  const impact = `It changes ${c.habitat}: the ${name} form adds care and combat options, raises market and collection value, and advances the ${path} ascension record.`;
  return { origin, history, relationships, factions, events, impact };
}

function loreSpecificNouns(record) {
  if (!record) return [];
  if (record.type && Array.isArray(record.steps)) {
    const c = questLoreContext(record);
    return [
      c.title, c.id, c.type.name, c.type.careLink,
      loreRecordName(c.region, ''), loreRecordName(c.faction, ''), loreRecordName(c.giver, ''),
      loreRecordName(c.event, ''), loreRecordName(c.civilization, ''), loreRecordName(c.kingdom, ''),
      loreRecordName(c.boss, ''), loreRecordName(c.npc2, ''), c.memory, c.step,
    ].filter(Boolean);
  }
  if (record.element || record.stage) {
    const c = companionLoreContext(record);
    return [
      c.name, c.id, c.species, c.element, c.stage, c.form, c.carePath, c.habitat,
      loreRecordName(c.region, ''), loreRecordName(c.faction, ''), loreRecordName(c.event, ''),
      loreRecordName(c.civilization, ''), loreRecordName(c.kingdom, ''), loreRecordName(c.boss, ''),
      loreRecordName(c.npc, ''), loreRecordName(c.npc2, ''),
    ].filter(Boolean);
  }
  const form = record.form || record;
  return [loreRecordName(form, ''), loreText(record.carePath || form.carePath || record.name || '')].filter(Boolean);
}

function validateLore(lore, record = null) {
  const errors = [];
  if (!lore || typeof lore !== 'object') {
    return { ok: false, errors: ['lore must be an object'] };
  }
  LORE_FIELD_KEYS.forEach((key) => {
    const value = loreText(lore[key]);
    if (!value) errors.push(`${key}: missing`);
    else if (value.length < 12) errors.push(`${key}: too short`);
    if (value && typeof loreIsGeneric === 'function' && loreIsGeneric(value)) errors.push(`${key}: generic fallback phrase`);
  });
  const all = LORE_FIELD_KEYS.map((key) => loreText(lore[key])).join(' ');
  const nouns = Array.from(new Set(loreSpecificNouns(record).map(loreText).filter((noun) => noun.length > 1)));
  const anchor = record ? loreRecordName(record, '') : '';
  if (anchor && !all.includes(anchor)) errors.push('record name is not named in the block');
  const hits = nouns.filter((noun) => all.includes(noun));
  if (hits.length < 2) errors.push('block does not name enough of this record');
  const relationshipHits = nouns.filter((noun) => loreText(lore.relationships).includes(noun));
  if (relationshipHits.length < 2) errors.push('relationships do not name two parties');
  const eventName = record ? (record.type ? loreRecordName(questLoreContext(record).event, '') : loreRecordName(companionLoreContext(record).event, '')) : '';
  if (eventName && !loreText(lore.events).includes(eventName)) errors.push('events do not name the record event');
  if (LORE_IMPACT_TERMS.every((term) => !loreText(lore.impact).toLowerCase().includes(term))) errors.push('impact names no changed system');
  return { ok: errors.length === 0, errors };
}

/* Freeze the authored contracts with their generated six-field block once the
   engine exists. The lore is still derived; this only makes the record carry
   the same block every surface reads. */
if (typeof QUEST_DEFS !== 'undefined') {
  QUEST_DEFS.forEach((quest) => {
    if (!quest.lore) quest.lore = loreFor('quest', quest);
  });
}

if (typeof window !== 'undefined') {
  window.loreFor = loreFor;
  window.validateLore = validateLore;
  window.loreSpecificNouns = loreSpecificNouns;
  window.questLoreContext = questLoreContext;
  window.companionLoreContext = companionLoreContext;
  window.loreComplete = loreComplete;
}
