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

/* A vault hatch carries the record it was printed from; naming it ties the
   sheet the player reads to the puffle that fights. */
function codexRecordLine(s) {
  const sheet = s && s.hollowdex;
  if (!sheet || !Number(sheet.number)) return '';
  const label = /^sp_base_/.test(String(s.id || '')) ? 'Base' : 'Vault';
  const serial = String(Math.round(Number(sheet.number))).padStart(5, '0');
  return `${label} record #${serial}${sheet.tier ? ` · ${sheet.tier}` : ''}`;
}

/* A bred puffle's line is part of what it can do: the genes, talents, habits
   and powers it kept from each parent, plus the mutation level it carries. */
function codexLineageRows(s) {
  const line = s && s.bloodline;
  if (!line || typeof line !== 'object') return [];
  const rows = [];
  if (line.genes && line.genes.length) rows.push(`Inherited genes ${line.genes.join(' · ')}`);
  if (line.talents && line.talents.length) rows.push(`Line talents ${line.talents.join(' · ')}`);
  if (line.abilities && line.abilities.length) rows.push(`Line habits ${line.abilities.join(' · ')}`);
  if (line.powers && line.powers.length) rows.push(`Line powers ${line.powers.join(' · ')}`);
  if (Number(line.bond) > 0) rows.push(`Line bond +${Number(line.bond)}`);
  if (Number(line.mutationLevel) > 0) rows.push(`Mutation Lv ${Number(line.mutationLevel)}`);
  return rows;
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
  const battle = typeof puffleBattleProfile === 'function' ? puffleBattleProfile(s) : null;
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
      codexRecordLine(s),
      `Family ${battleFamily}`,
      battle ? `HP ${battle.hp} · ATK ${battle.atk} · DEF ${battle.def} · MAG ${battle.mag} · SPD ${battle.spd}`
        + (battle.res ? ` · RES ${battle.res}` : '') + (battle.luck ? ` · LCK ${battle.luck}` : '') : '',
      `Power ${Math.round(battlePower)}`,
      s.asleep ? 'Resting' : 'Ready',
    ]),
    abilities: codexJoin([
      ...powers.map((power) => power.name).filter(Boolean),
      ...codexLineageRows(s),
    ]),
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

/* The pedigree card: the two parents as they were at merge time, what each line
   passed on, and the mutation level the heir carries. It reads the snapshots,
   so it still makes sense after a parent is renamed or released. */
function lineageCardHTML(s) {
  const line = s && s.bloodline;
  if (!line) return '';
  const parents = Array.isArray(line.parentInfo) ? line.parentInfo : [];
  const rows = codexLineageRows(s);
  const parentRow = (info, label) => `<div class="lineage-parent" data-lineage-parent>
      <b>${esc(label)}</b>
      <span>${esc(info.name || 'Unknown')}${info.element ? ' · ' + esc(info.element) : ''}${info.breed ? ' · ' + esc(info.breed) : ''}</span>
      <span class="muted">Lv ${Number(info.level) || 1}${info.mutationLevel ? ' · Mutation Lv ' + Number(info.mutationLevel) : ''}</span>
    </div>`;
  const level = Math.max(0, Number(line.mutationLevel) || 0);
  return `<details class="card" data-lineage data-lineage-level="${level}">
    <summary>🧬 Lineage · Mutation Lv ${level}</summary>
    <div class="lineage-parents">
      ${parents.map((info, index) => parentRow(info, index === 0 ? 'Sire' : 'Dam')).join('')}
    </div>
    ${rows.length ? `<ul class="lineage-rows">${rows.map((row) => `<li>${esc(row)}</li>`).join('')}</ul>` : ''}
    <p class="tiny muted" style="margin:8px 0 0">Stats, genes, talents, habits, powers and mutation level are printed at merge time, so the same pair always prints this exact heir.</p>
  </details>`;
}

if (typeof window !== 'undefined') {
  window.companionCodexFor = companionCodexFor;
  window.companionCodexRowsFor = companionCodexRowsFor;
  window.companionCodexCardHTML = companionCodexCardHTML;
  window.lineageCardHTML = lineageCardHTML;
}
