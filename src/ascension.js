/* Ascension actions.

   The save keeps one fact: which sprite walked which secret path.
   `state.ascension = { v, paths: { [spriteId]: 'void' | 'dream' | 'creator' | 'first' }, seen }`.
   Age, rarity, ranks, titles, stats and relic availability are all derived from
   facts the game already records, so nothing else needs storing. */

function ascensionSave() {
  if (!state.ascension || typeof state.ascension !== 'object') state.ascension = ascensionClean(null);
  return state.ascension;
}

function ascensionPathFor(spriteId) {
  const saved = ascensionSave();
  return saved.paths[String(spriteId)] || null;
}

/* Which of the brief's 22 elements a sprite's Hollow element belongs to. */
function ascensionElementFor(elementKey) {
  const key = String(elementKey || '');
  for (let i = 0; i < ASCENSION_ELEMENT_KEYS.length; i += 1) {
    const row = ASCENSION_ELEMENTS[ASCENSION_ELEMENT_KEYS[i]];
    if (row.game.indexOf(key) >= 0) return row;
  }
  return ASCENSION_ELEMENTS.nature;
}

function ascensionFactsFor(sprite, now) {
  const saved = ascensionSave();
  const guardians = state.guardiansBeaten && typeof state.guardiansBeaten === 'object' ? state.guardiansBeaten : {};
  const discoveries = state.farwild && Array.isArray(state.farwild.discoveries) ? state.farwild.discoveries : [];
  const dimensions = discoveries.filter((id) => typeof id === 'string' && id.indexOf('dimension:') === 0).length;
  const stage = ascensionStageForBorn(sprite && sprite.born, now);
  const element = ascensionElementFor(sprite && sprite.element);
  return {
    stage,
    element: element.key,
    elementRow: element,
    bond: Math.max(0, Math.floor(Number(sprite && sprite.bond) || 0)),
    guardians,
    dimensions: Math.min(11, dimensions),
    duels: Math.max(0, Math.floor(Number(state.stats && state.stats.duels) || 0)),
    creator: !!(sprite && saved.paths[String(sprite.id)] === 'creator'),
  };
}

/* Relics the Hollow already holds. Nothing is stored: a relic is a fact about
   guardian wins or the Farwild codex, so it can never be granted twice. */
function ascensionRelics() {
  const facts = ascensionFactsFor(null, Date.now());
  const have = {
    void: (Number(facts.guardians.shadow) || 0) > 0,
    dream: (Number(facts.guardians.dream) || 0) > 0,
    creator: facts.dimensions >= 11,
    first: facts.dimensions >= 11 && facts.duels >= 10,
  };
  return ASCENSION_SECRET_PATHS.map((path) => ({
    ...path.relic,
    path: path.key,
    have: have[path.key],
    detail: path.key === 'creator' ? `${facts.dimensions}/11 dimensions` : path.relic.source,
  }));
}

/* Everything the codex and the sprite card need for one creature. */
function ascensionForSprite(sprite, now) {
  if (!sprite) return null;
  const facts = ascensionFactsFor(sprite, now);
  const path = ascensionPathFor(sprite.id);
  const baseKey = path && ASCENSION_PATHS_BY_KEY[path]
    ? ASCENSION_PATHS_BY_KEY[path].rarity
    : ascensionBaseRarityKeyForSprite(sprite);
  const rank = ascensionRank(baseKey, facts.stage.key);
  const bias = 1 + Math.max(0, Number(sprite.level) || 1) / 200;
  const stats = ascensionStats(sprite.id, baseKey, facts.stage.key, bias);
  const mutation = ascensionMutationFor(sprite.id, baseKey);
  return {
    sprite,
    facts,
    path,
    rarityKey: baseKey,
    stage: facts.stage,
    rank,
    stats,
    mutation,
    label: rank.label,
    title: rank.title || '',
  };
}

function ascensionSprites(now) {
  const list = Array.isArray(state.sprites) ? state.sprites : [];
  return list.filter((sprite) => sprite && !sprite.retired).map((sprite) => ascensionForSprite(sprite, now));
}

/* The four paths, checked against one sprite's facts. */
function ascensionPathsFor(sprite, now) {
  const facts = sprite ? ascensionFactsFor(sprite, now) : ascensionFactsFor(null, now);
  return ASCENSION_SECRET_PATHS.map((path) => ({
    ...path,
    state: ascensionPathState(path.key, facts),
    taken: sprite ? ascensionPathFor(sprite.id) === path.key : false,
  }));
}

function ascensionAscend(spriteId, pathKey) {
  const sprite = typeof findSprite === 'function' ? findSprite(spriteId) : null;
  if (!sprite) return { ok: false, reason: 'sprite' };
  if (!ascensionValidPath(pathKey)) return { ok: false, reason: 'path' };
  const saved = ascensionSave();
  const current = saved.paths[String(sprite.id)];
  if (current) return { ok: false, reason: 'ascended', path: current };
  const path = ASCENSION_PATHS_BY_KEY[pathKey];
  /* Tier 1000 holds one creature. The fact lives in ascension.paths, so the
     seat is refused rather than overwritten. */
  if (pathKey === 'first' && typeof tierFirstHollowHolder === 'function') {
    const holder = tierFirstHollowHolder(saved.paths);
    if (holder && holder !== String(sprite.id)) return { ok: false, reason: 'unique', holder };
  }
  const facts = ascensionFactsFor(sprite, Date.now());
  const state_ = ascensionPathState(pathKey, facts);
  if (!state_ || !state_.ready) {
    return { ok: false, reason: 'requirements', missing: state_ ? state_.requirements.filter((row) => !row.met).map((row) => row.label) : [] };
  }
  saved.paths[String(sprite.id)] = pathKey;
  if (saved.seen.indexOf(pathKey) < 0) saved.seen.push(pathKey);
  if (typeof awardKeeperXpRaw === 'function') awardKeeperXpRaw(80, 'exploration');
  if (typeof addCoinsRaw === 'function') addCoinsRaw(120);
  const after = ascensionForSprite(sprite, Date.now());
  const tierInfo = typeof tierForSprite === 'function' ? tierForSprite(sprite, Date.now(), pathKey) : null;
  if (typeof commit === 'function') commit('ascension', { sprite: sprite.id, path: pathKey, rank: after.label, tier: tierInfo ? tierInfo.tier : null });
  return { ok: true, path, sprite, rank: after.rank, label: after.label, title: after.title, tier: tierInfo, coins: 120, xp: 80 };
}
