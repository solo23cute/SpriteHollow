/* Slice 21: the companion codex. This builder fills the 23 fields in the
   contract order and the existing collection detail renders it as one card;
   there is no second codex screen. */

function codexText(value, fallback = 'Not recorded') {
  const text = String(value === undefined || value === null ? '' : value).replace(/\s+/g, ' ').trim();
  return text || fallback;
}

function codexJoin(rows, fallback = 'Not recorded') {
  const text = (rows || []).filter(Boolean).join(' · ');
  return text || fallback;
}

function codexTierFor(s) {
  if (typeof loreTierInfoFor === 'function') return loreTierInfoFor(s);
  return { tier: 1, rank: { label: 'Common', band: { name: 'Mortal' }, rarity: { name: 'Common', stars: 1 } }, age: { name: 'Newborn' } };
}

function codexMarketValue(s, info) {
  const firstFriendId = typeof state !== 'undefined' && state.questBoard && state.questBoard.firstFriend
    ? (state.questBoard.firstFriend.spriteId || state.questBoard.firstFriend.id) : '';
  if (s && s.id && firstFriendId && firstFriendId === s.id) return 'Priceless — not sellable';
  const stars = Number(info?.rank?.rarity?.stars) || 1;
  return `${Math.round((Number(info?.tier) || 1) * 12 + stars * 75 + (Number(s?.level) || 1) * 5).toLocaleString()} coins`;
}

function codexEndgame(s, info) {
  const firstFriendId = typeof state !== 'undefined' && state.questBoard && state.questBoard.firstFriend
    ? (state.questBoard.firstFriend.spriteId || state.questBoard.firstFriend.id) : '';
  if (s && s.id && firstFriendId && firstFriendId === s.id) {
    return 'First Friend · one seat, one epilogue';
  }
  if (typeof careOriginAscensionFor === 'function' && careOriginAscensionFor(s)) {
    return 'Origin line · all seven memory kinds and the first name';
  }
  if (typeof careAscensionPathFor === 'function' && careAscensionPathFor(s) === 'creator') {
    return 'Creator form · first-craft recipe and Creator commission';
  }
  const path = typeof carePathFor === 'function' ? carePathFor(s) : null;
  if (path) return `${path.name} · care-locked form and ascension continuation`;
  if ((Number(info?.tier) || 1) >= 900) return 'Architect threshold · beyond-tier ascension record';
  return 'Care path, ascension and collection completion are still open';
}

function codexEvolution(s) {
  const progress = typeof carePathProgressFor === 'function' ? carePathProgressFor(s) : [];
  if (!progress.length) return codexText(typeof formName === 'function' ? formName(s) : s?.form, 'No care path open');
  return progress.map((row) => {
    const status = row.current ? 'current' : row.ready ? 'ready' : row.hidden ? 'hidden' : 'locked';
    return `${row.path.name} (${status})`;
  }).join(' · ');
}

function codexCare(s) {
  const stats = typeof careStatsFor === 'function' ? careStatsFor(s) : null;
  const profile = typeof friendshipProfileFor === 'function' ? friendshipProfileFor(s) : null;
  if (!stats) return 'Care metrics unavailable';
  const keys = ['affection', 'happiness', 'trust', 'hunger', 'cleanliness', 'magicStability'];
  const defs = typeof CARE_STAT_DEFS !== 'undefined' ? CARE_STAT_DEFS : [];
  const rows = keys.map((key) => {
    const def = defs.find((row) => row.key === key);
    return `${def ? def.name : key} ${Math.round(Number(stats[key]) || 0)}`;
  });
  if (profile) rows.push(`Overall ${Math.round(Number(profile.overall) || 0)}`);
  return rows.join(' · ');
}

function codexRoutine(s) {
  const asleep = s && s.asleep ? 'Currently asleep' : 'Currently awake';
  const stage = typeof stageLabel === 'function' ? stageLabel(s) : codexText(s?.stage);
  const needs = s?.needs || {};
  const low = ['hunger', 'energy', 'joy', 'clean'].find((key) => Number(needs[key]) < 30);
  const lowText = low ? `watch ${low}` : 'no need below 30';
  return `${asleep} · ${stage} routine · ${lowText}`;
}

function codexSocial(s, info) {
  const tier = Number(info?.tier) || 1;
  const npc = typeof worldRecordFor === 'function' ? worldRecordFor('npc', tier) : null;
  const npc2 = typeof worldRecordFor === 'function' ? worldRecordFor('npc', Math.min(1000, tier + 37)) : null;
  const faction = typeof worldRecordFor === 'function' ? worldRecordFor('faction', tier) : null;
  return codexJoin([
    npc ? `Keeper and ${npc.name}` : 'Keeper',
    npc2 ? npc2.name : '',
    faction ? faction.name : '',
  ]);
}

function codexHousing(s) {
  const sceneKey = typeof homeSceneFor === 'function' ? homeSceneFor(s) : null;
  const scene = sceneKey && typeof SCENES !== 'undefined' ? SCENES[sceneKey] : null;
  const habitat = typeof habitatFor === 'function' ? habitatFor(s) : null;
  return codexJoin([
    scene ? `Home: ${scene.name}` : '',
    habitat && habitat.scene ? `Habitat: ${habitat.scene.name} (${habitat.percent}%)` : '',
    s && s.retired ? 'Retired nest' : 'Active nest',
  ]);
}

function codexBreeding(s) {
  const traits = s && typeof BREED_TRAITS !== 'undefined' ? BREED_TRAITS[s.breed] : null;
  return codexJoin([
    traits ? `Favourite ${traits.favorite}` : '',
    traits ? `Likes ${traits.likes}` : '',
    `Generation ${(Number(s?.gen) || 0) + 1}`,
    s?.hybrid ? 'Hybrid line' : 'Pure line',
  ]);
}

function codexKingdom(s) {
  const guild = typeof state !== 'undefined' && state.guild ? state.guild : null;
  const faction = typeof state !== 'undefined' && state.faction ? state.faction : null;
  if (typeof careOriginAscensionFor === 'function' && careOriginAscensionFor(s)) return 'Origin seat · keeper of the line';
  const firstFriendId = typeof state !== 'undefined' && state.questBoard && state.questBoard.firstFriend
    ? (state.questBoard.firstFriend.spriteId || state.questBoard.firstFriend.id) : '';
  if (s && s.id && firstFriendId && firstFriendId === s.id) return 'First Friend · one seat at the table';
  return codexJoin([
    guild ? `Guild ${guild.name || guild.level || 'member'}` : '',
    faction ? `Faction ${faction.name || faction.reputation || 'member'}` : '',
    'Hollow citizen',
  ]);
}

function companionCodexRowsFor(s) {
  if (!s) return [];
  const info = codexTierFor(s);
  const tier = Number(info.tier) || 1;
  const rarity = typeof spriteRarity === 'function' ? spriteRarity(s) : { name: 'Common', stars: 1 };
  const el = typeof ELEMENTS !== 'undefined' && ELEMENTS[s.element] ? ELEMENTS[s.element] : null;
  const persona = typeof PERSONALITIES !== 'undefined' && PERSONALITIES[s.personality] ? PERSONALITIES[s.personality] : null;
  const comforts = typeof puffleComfortsFor === 'function' ? puffleComfortsFor(s) : null;
  const stats = typeof tierStats === 'function'
    ? tierStats(s.id || 'companion', info.age?.key || 'baby', info.rank?.rarity?.key || 'common')
    : { rows: [] };
  const battle = typeof puffleStatsFor === 'function' ? puffleStatsFor(s.element, 0) : null;
  const battleFamily = typeof puffleFamilyOf === 'function' ? puffleFamilyOf(s.element) : (s.element || 'unknown');
  const battlePower = battle && typeof pufflePower === 'function' ? pufflePower(battle) : 0;
  const powers = typeof spritePowers === 'function' ? spritePowers(s) : [];
  const lore = typeof loreFor === 'function' ? loreFor('companion', s) : null;
  const loreValue = lore ? LORE_FIELD_KEYS.map((key) => `${loreFieldLabel(key)}: ${lore[key]}`).join(' ') : 'Lore unavailable';
  const form = typeof formName === 'function' ? formName(s) : '';
  const ascensionPath = typeof ascensionPathFor === 'function' ? ascensionPathFor(s.id) : null;
  const values = {
    profile: codexJoin([
      typeof displayName === 'function' ? displayName(s) : s.name,
      typeof typeName === 'function' ? typeName(s) : s.species,
      s.breed || '', typeof genderOf === 'function' ? genderOf(s).name : '',
      s.id ? `#${s.id}` : '',
    ]),
    age: codexJoin([
      typeof stageLabel === 'function' ? stageLabel(s) : '',
      info.age?.name || '', info.age?.blurb || '',
    ]),
    tier: `T${tier} · ${info.rank?.label || 'Unranked'} · ${info.rank?.band?.name || 'Mortal'}`,
    ascension: codexJoin([
      info.rank?.rarity?.name || '', info.rank?.stage?.name || '',
      ascensionPath ? `Path ${ascensionPath}` : 'Mortal path',
      form || '',
    ]),
    rarity: codexJoin([rarity.name, rarity.stars ? `${rarity.stars}★` : '', s.shiny ? 'Shiny' : '', s.rarityBoost ? `Rarity +${s.rarityBoost}` : '']),
    elements: codexJoin([el ? el.name : s.element, el && el.family ? `Family ${el.family}` : '', s.hybrid ? 'Hybrid' : '']),
    personality: codexJoin([persona ? persona.name : s.personality, persona ? persona.blurb : '', comforts ? `Likes ${comforts.food.name}` : '']),
    appearance: codexJoin([
      `Coat ${s.palette || 'native'}`, `Pattern ${s.pattern || 'plain'}`, `Eyes ${s.eyes || 'soft'}`,
      `Accessory ${s.accessory || 'none'}`, `Size ${s.size || 'standard'}`,
    ]),
    stats: codexJoin((stats.rows || []).map((row) => `${row.label} ${row.value}`)),
    combat: codexJoin([
      `Family ${battleFamily}`,
      battle ? `HP ${battle.hp} · ATK ${battle.atk} · DEF ${battle.def} · MAG ${battle.mag} · SPD ${battle.spd}` : '',
      `Power ${Math.round(battlePower)}`,
      s.asleep ? 'Resting' : 'Ready',
    ]),
    abilities: codexJoin(powers.map((power) => power.name).filter(Boolean)),
    evolution: codexEvolution(s),
    care: codexCare(s),
    routine: codexRoutine(s),
    social: codexSocial(s, info),
    housing: codexHousing(s),
    breeding: codexBreeding(s),
    kingdom: codexKingdom(s),
    market: codexMarketValue(s, info),
    collection: codexJoin([
      s.id ? `Codex #${s.id}` : '', s.variant || '', s.hybrid ? 'Hybrid entry' : 'Standard entry',
      s.gen ? `Gen ${Number(s.gen) + 1}` : 'Gen 1',
      s.eggSource || s.hatchSource || 'Hollow discovery',
    ]),
    worldImpact: lore ? lore.impact : 'Not recorded',
    lore: loreValue,
    endgame: codexEndgame(s, info),
  };
  return COMPANION_CODEX_FIELDS.map((field, index) => ({
    ...field,
    order: index + 1,
    value: codexText(values[field.key], 'Not recorded'),
    lore: field.key === 'lore' ? lore : null,
  }));
}

function companionCodexFor(s) {
  return companionCodexRowsFor(s);
}

function companionCodexCardHTML(s) {
  if (!s) return '';
  const rows = companionCodexRowsFor(s);
  const lore = rows.find((row) => row.key === 'lore')?.lore;
  const loreHtml = lore ? `<div class="codex-lore" data-codex-lore>
    ${LORE_FIELD_KEYS.map((key) => `<div class="codex-lore-row" data-codex-lore-field="${key}"><b>${esc(loreFieldLabel(key))}</b><span>${esc(lore[key])}</span></div>`).join('')}
  </div>` : '';
  return `<details class="card companion-codex" data-companion-codex data-codex-fields="${rows.length}">
    <summary>📚 Companion codex · 23 fields</summary>
    <p class="tiny muted" style="margin:4px 0 8px">The 23-field companion record, in contract order. Lore is the six-field block; it never overwrites the 32-field world record.</p>
    <div class="codex-field-list">
      ${rows.map((row) => `<div class="codex-field" data-codex-field="${row.key}" data-codex-order="${row.order}">
        <b>${row.order}. ${esc(row.label)}</b>
        <span>${esc(row.value)}</span>
        ${row.key === 'lore' ? loreHtml : ''}
      </div>`).join('')}
    </div>
  </details>`;
}

if (typeof window !== 'undefined') {
  window.companionCodexFor = companionCodexFor;
  window.companionCodexRowsFor = companionCodexRowsFor;
  window.companionCodexCardHTML = companionCodexCardHTML;
}
