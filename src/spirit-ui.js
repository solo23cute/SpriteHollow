/* Spirit Hollow — the living spirit interface.

   One optional HUD over the Hollow plus a full-screen Spirit Journal. It reads
   the same save the rest of the game reads; nothing here writes gameplay state
   except through the existing Actions and care controls. UI preferences live
   under their own localStorage key so the strict save schema is untouched. */

const SpiritUI = (() => {
  const STORE_KEY = 'sprite-hollow.spirit-ui.v1';
  const TABS = [
    { key: 'inventory', label: 'Satchel', icon: '✦' },
    { key: 'codex', label: 'Living Codex', icon: '✧' },
    { key: 'quests', label: 'Quest Journal', icon: '❖' },
    { key: 'crafting', label: 'Nature Alchemy', icon: '❧' },
    { key: 'shop', label: 'Merchant', icon: '◈' },
    { key: 'map', label: 'World Map', icon: '⌘' },
  ];
  const HOTBAR = [
    { key: 'feed', label: 'Feed', glyph: '🍎', action: 'feed', cost: 4, cool: 3 },
    { key: 'rub', label: 'Belly Rub', glyph: '🤲', action: 'rub', cost: 6, cool: 5 },
    { key: 'bath', label: 'Bath', glyph: '💧', action: 'bath', cost: 8, cool: 8 },
    { key: 'nap', label: 'Nap', glyph: '🌙', action: 'nap', cost: 10, cool: 8 },
    { key: 'walk', label: 'Wander', glyph: '🥾', action: 'walk', cost: 12, cool: 6 },
    { key: 'play', label: 'Play', glyph: '✿', action: 'play', cost: 8, cool: 4 },
    { key: 'journal', label: 'Journal', glyph: '📖', action: 'journal', cost: 0, cool: 0 },
    { key: 'resonance', label: 'Resonance', glyph: '✺', action: 'resonance', cost: 0, cool: 0 },
  ];
  const RARITY = {
    common: { label: 'Common', color: '#c9d6e2' },
    uncommon: { label: 'Uncommon', color: '#8fe0c4' },
    rare: { label: 'Rare', color: '#6ecdfe' },
    epic: { label: 'Epic', color: '#c48aff' },
    legendary: { label: 'Legendary', color: '#ffd76a' },
    ancient: { label: 'Ancient', color: '#fff0b3' },
  };
  const ACCENTS = ['#74ffc8', '#6ecdfe', '#f2d67a', '#c48aff', '#ff6b6b'];
  const DENSITY = { whisper: 0.55, balanced: 1, swarm: 1.55 };

  const uiState = {
    ready: false,
    hud: false,
    journal: false,
    journalTab: 'inventory',
    query: '',
    filter: 'all',
    sort: 'rarity',
    selected: '',
    codexElement: '',
    questCategory: 'all',
    mapFocus: '',
    mapZoom: 1,
    customize: false,
    phase: 'auto',
    density: 'balanced',
    scale: 1,
    accent: '',
    resonance: 62,
    cooldowns: {},
    seenHud: false,
    lastSave: 0,
    lastActive: '',
    sign: '',
    hudRoot: null,
    journalRoot: null,
    ticker: null,
  };

  const has = (name) => typeof window[name] !== 'undefined';
  const safe = (value) => (typeof esc === 'function'
    ? esc(String(value == null ? '' : value))
    : String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])));
  const number = (value, fallback = 0) => {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  };
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const sum = (values) => values.reduce((total, value) => total + number(value), 0);
  const title = (text) => String(text || '').replace(/\b\w/g, (char) => char.toUpperCase());
  const fmt = (value) => number(value).toLocaleString();
  const hash = (text) => {
    let h = 2166136261;
    for (let i = 0; i < String(text).length; i += 1) {
      h ^= String(text).charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h;
  };
  const active = () => {
    try {
      if (typeof activeSprite === 'function') return activeSprite();
    } catch (error) { /* a screen can mount before state has sprites */ }
    return (state && Array.isArray(state.sprites) ? state.sprites.find((s) => s && s.stage !== 'egg' && !s.retired) : null) || null;
  };
  const roster = () => {
    try {
      if (typeof roster === 'function') {
        const rows = roster().filter((s) => s && s.stage !== 'egg' && !s.retired);
        if (rows.length) return rows;
      }
    } catch (error) { /* fall through */ }
    return (state && Array.isArray(state.sprites) ? state.sprites.filter((s) => s && s.stage !== 'egg' && !s.retired) : []);
  };
  const elementOf = (sprite) => (typeof ELEMENTS !== 'undefined' && ELEMENTS[sprite && sprite.element])
    ? ELEMENTS[sprite.element]
    : { name: 'Spirit', primary: '#74ffc8', light: '#ccfff3', deep: '#103f34', accent: '#f2d67a', trait: 'A quiet, listening magic.' };
  const phaseOf = () => {
    if (uiState.phase === 'day' || uiState.phase === 'night') return uiState.phase;
    try {
      const phase = typeof timePhase === 'function' ? timePhase() : null;
      return phase && phase.key === 'night' ? 'night' : 'day';
    } catch (error) {
      return 'day';
    }
  };
  const sceneKey = () => (state && state.theme && state.theme.scene) || 'grove';
  const sceneMeta = (key) => (typeof SCENES !== 'undefined' && SCENES[key]) || null;
  const sceneUnlocked = (key) => {
    const scene = sceneMeta(key);
    if (!scene) return false;
    return !!(scene.unlocked || (state && Array.isArray(state.unlockedScenes) && state.unlockedScenes.includes(key)));
  };
  const keeperInfo = () => {
    try {
      if (typeof keeperProgress === 'function') return keeperProgress() || {};
    } catch (error) { /* fall through */ }
    return (state && state.longGame && state.longGame.keeper) || {};
  };
  const keeperTitle = () => {
    const info = keeperInfo();
    const title = info.title;
    if (typeof title === 'string') return title;
    return (title && (title.title || title.name)) || 'Hollow Keeper';
  };
  const activeAccent = () => {
    if (uiState.accent) return uiState.accent;
    const el = elementOf(active());
    return el.light || el.primary || '#74ffc8';
  };
  const rarityKey = (value) => {
    const key = String(value || 'common').toLowerCase();
    if (RARITY[key]) return key;
    if (/ancient|celestial|omni|apex|mythic|secret|exotic|prismatic/.test(key)) return 'ancient';
    if (/legend|divine/.test(key)) return 'legendary';
    if (/epic|ultra/.test(key)) return 'epic';
    if (/rare/.test(key)) return 'rare';
    if (/uncommon/.test(key)) return 'uncommon';
    return 'common';
  };
  const rarityColor = (value) => {
    const key = String(value || '');
    if (typeof TYPE_EGG_RARITIES !== 'undefined' && TYPE_EGG_RARITIES[key] && TYPE_EGG_RARITIES[key].color) {
      return TYPE_EGG_RARITIES[key].color;
    }
    return (RARITY[rarityKey(value)] || RARITY.common).color;
  };
  const rarityLabel = (value) => {
    const key = String(value || '');
    if (typeof TYPE_EGG_RARITIES !== 'undefined' && TYPE_EGG_RARITIES[key] && TYPE_EGG_RARITIES[key].name) {
      return TYPE_EGG_RARITIES[key].name;
    }
    return (RARITY[rarityKey(value)] || RARITY.common).label;
  };
  const itemRarityForPrice = (price) => (number(price) >= 40 ? 'legendary' : number(price) >= 16 ? 'epic' : number(price) >= 8 ? 'rare' : 'common');

  function foodRows() {
    const bag = (state && state.inventory && state.inventory.foods) || {};
    const rows = [];
    Object.keys(bag).forEach((key) => {
      const count = number(bag[key]);
      const food = (typeof FOODS !== 'undefined' && FOODS[key]) || (typeof CAFE_FOODS !== 'undefined' && CAFE_FOODS[key]) || null;
      if (!food || count <= 0) return;
      rows.push({
        id: `food:${key}`,
        kind: 'food',
        key,
        name: food.name || title(key),
        icon: food.emoji || '🍲',
        count,
        rarity: itemRarityForPrice(food.price),
        desc: food.desc || 'A Hollow recipe, warm from the pantry.',
        meta: `${number(food.hunger)} food · ${number(food.joy)} joy`,
        effects: [
          ['Nourish', food.hunger],
          ['Rest', food.energy],
          ['Joy', food.joy],
          ['Clean', food.clean],
        ].filter((row) => number(row[1]) !== 0),
      });
    });
    return rows;
  }

  function snackRows() {
    const bag = (state && state.inventory && state.inventory.snacks) || {};
    const rows = [];
    Object.keys(bag).forEach((key) => {
      const count = number(bag[key]);
      const snack = (typeof SNACKS !== 'undefined' && SNACKS[key]) || null;
      if (!snack || count <= 0) return;
      rows.push({
        id: `snack:${key}`,
        kind: 'snack',
        key,
        name: snack.name || title(key),
        icon: snack.emoji || '🍬',
        count,
        rarity: 'rare',
        desc: snack.desc || 'A small, bright kindness for the road.',
        meta: 'A pocket treat',
        effects: [
          ['Nourish', snack.hunger],
          ['Rest', snack.energy],
          ['Joy', snack.joy],
          ['Clean', snack.clean],
        ].filter((row) => number(row[1]) !== 0),
      });
    });
    return rows;
  }

  function eggRows() {
    const sprites = (state && Array.isArray(state.sprites)) ? state.sprites : [];
    return sprites.filter((s) => s && s.stage === 'egg' && !s.retired).map((egg) => ({
      id: `egg:${egg.id}`,
      kind: 'egg',
      key: egg.id,
      name: typeof displayName === 'function' ? displayName(egg) : (egg.name || 'Mystery Egg'),
      icon: '🥚',
      count: 1,
      rarity: typeof spriteRarityKey === 'function' ? spriteRarityKey(egg) : 'common',
      desc: 'A shell holding a small, unfinished constellation. Keep it warm.',
      meta: 'Egg · ready to hatch',
      effects: [],
      spriteId: egg.id,
    }));
  }

  function reagentRows() {
    const game = (state && state.longGame) || (typeof ensureLongGame === 'function' ? ensureLongGame() : null) || {};
    const drops = game.drops || {};
    if (typeof LONG_GAME_ITEMS === 'undefined') return [];
    return LONG_GAME_ITEMS.filter((item) => number(drops[item.key]) > 0).map((item) => ({
      id: `reagent:${item.key}`,
      kind: 'reagent',
      key: item.key,
      name: item.name,
      icon: item.icon || '✦',
      count: number(drops[item.key]),
      rarity: rarityKey(item.rarity),
      desc: item.flavor || 'A keepsake from the far side of the Hollow.',
      meta: `${title(item.family)} · ${title(item.rarity)}`,
      effects: [],
    }));
  }

  function inventoryItems() {
    return [...foodRows(), ...snackRows(), ...eggRows(), ...reagentRows()];
  }

  function selectedItem(rows) {
    const list = rows || inventoryItems();
    let found = list.find((item) => item.id === uiState.selected);
    if (!found && list.length) {
      found = list[0];
      uiState.selected = found.id;
    }
    return found || null;
  }

  function filteredItems() {
    let rows = inventoryItems();
    if (uiState.filter !== 'all') rows = rows.filter((item) => item.kind === uiState.filter);
    const q = uiState.query.trim().toLowerCase();
    if (q) {
      rows = rows.filter((item) => `${item.name} ${item.desc} ${item.kind} ${item.rarity}`.toLowerCase().includes(q));
    }
    if (uiState.sort === 'name') rows.sort((a, b) => a.name.localeCompare(b.name));
    else if (uiState.sort === 'count') rows.sort((a, b) => b.count - a.count);
    else if (uiState.sort === 'kind') rows.sort((a, b) => a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name));
    else rows.sort((a, b) => Object.keys(RARITY).indexOf(rarityKey(b.rarity)) - Object.keys(RARITY).indexOf(rarityKey(a.rarity)) || a.name.localeCompare(b.name));
    return rows;
  }

  function vitalsFor(sprite) {
    const needs = (sprite && sprite.needs) || {};
    const care = (typeof careStatsFor === 'function' ? careStatsFor(sprite) : null) || {};
    return {
      hunger: clamp(number(needs.hunger, 80), 0, 100),
      energy: clamp(number(needs.energy, 80), 0, 100),
      joy: clamp(number(needs.joy, 80), 0, 100),
      clean: clamp(number(needs.clean, 80), 0, 100),
      health: Math.round((clamp(number(needs.hunger, 80), 0, 100) + clamp(number(needs.clean, 80), 0, 100) + clamp(number(needs.energy, 80), 0, 100)) / 3),
      spirit: Math.round((clamp(number(needs.joy, 80), 0, 100) + number(care.magicStability, 60) + number(care.comfort, 60)) / 3),
    };
  }

  function statusChips(sprite) {
    const v = vitalsFor(sprite);
    const chips = [];
    if (v.health < 45) chips.push(['Frail', '#ff6b6b']);
    else if (v.health < 65) chips.push(['Weary', '#f2d67a']);
    if (v.hunger < 40) chips.push(['Hungry', '#f2d67a']);
    if (v.energy < 40) chips.push(['Drowsy', '#6ecdfe']);
    if (v.clean < 40) chips.push(['Dusty', '#c48aff']);
    if (v.joy < 40) chips.push(['Restless', '#ff9ec7']);
    const el = elementOf(sprite);
    chips.push([`${el.name} attuned`, el.primary]);
    return chips.slice(0, 3);
  }

  function questRows() {
    try {
      if (typeof questsFor === 'function') return questsFor() || [];
    } catch (error) { /* quest data is optional on early mounts */ }
    return [];
  }

  function currentQuest(rows) {
    const list = rows || questRows();
    return list.find((q) => q.status && (q.status.key === 'active' || q.status.key === 'ready'))
      || list.find((q) => q.status && q.status.key === 'available')
      || list[0]
      || null;
  }

  function questStep(quest) {
    if (!quest) return 'Listen for the next thread.';
    const step = number(quest.progress && quest.progress.step);
    const steps = Array.isArray(quest.steps) ? quest.steps : [];
    const raw = steps[step] || steps[0];
    if (raw && typeof raw === 'object') return raw.text || raw.label || raw.title || quest.summary || 'Follow the thread.';
    return raw || quest.summary || quest.blurb || 'Follow the thread.';
  }

  function questPercent(quest) {
    if (!quest) return 0;
    if (quest.status && (quest.status.key === 'done' || quest.status.key === 'ready')) return 100;
    const steps = Array.isArray(quest.steps) ? quest.steps.length : 1;
    return clamp(Math.round((number(quest.progress && quest.progress.step) / Math.max(1, steps)) * 100), 0, 100);
  }

  function originRunes(count) {
    return Array.from({ length: count }, (_, i) => {
      const angle = (360 / count) * i;
      return `<line x1="80" y1="8" x2="80" y2="15" transform="rotate(${angle} 80 80)"></line>`;
    }).join('');
  }

  function motesMarkup(count, className = 'sh-mote') {
    const total = Math.max(4, Math.round(count * (DENSITY[uiState.density] || 1)));
    return Array.from({ length: total }, (_, i) => {
      const seed = hash(`${className}:${i}:${sceneKey()}`);
      return `<i class="${className}" style="--x:${seed % 97}%;--y:${(seed >> 5) % 90}%;--d:${((seed >> 9) % 80) / 10 + 4}s;--s:${((seed >> 13) % 7) + 3}px;--delay:-${((seed >> 17) % 90) / 10}s"></i>`;
    }).join('');
  }

  function minimapMarkup() {
    const key = sceneKey();
    const scene = sceneMeta(key) || { name: 'The Hollow', emoji: '✦' };
    const quest = currentQuest();
    const seed = hash(key);
    const mark = (angle, radius, kind, glyph) => {
      const rad = (angle * Math.PI) / 180;
      const x = 50 + Math.cos(rad) * radius;
      const y = 50 + Math.sin(rad) * radius;
      return `<span class="sh-map-marker ${kind}" style="--mx:${x.toFixed(1)}%;--my:${y.toFixed(1)}%" title="${safe(kind)}">${glyph}</span>`;
    };
    return `<div class="sh-minimap-orb" style="--sh-mini-hue:${elementOf(active()).primary}">
      <span class="sh-minimap-fog"></span>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="46" class="sh-mini-ring"></circle>
        <circle cx="50" cy="50" r="35" class="sh-mini-ring is-inner"></circle>
        <path d="M8 62 C22 48 30 54 42 42 S62 20 76 34 S88 58 94 46" class="sh-mini-route"></path>
        <path d="M18 28 C30 36 40 22 52 30 S70 54 84 62" class="sh-mini-route is-quiet"></path>
        <circle cx="50" cy="50" r="3.4" class="sh-mini-self"></circle>
        <circle cx="50" cy="50" r="9" class="sh-mini-pulse"></circle>
      </svg>
      ${mark(20 + (seed % 30), 30, 'quest', '◆')}
      ${mark(130 + (seed % 22), 33, 'npc', '●')}
      ${mark(238 + (seed % 18), 28, 'spirit', '✦')}
      ${mark(290 + (seed % 26), 36, 'danger', '!')}
      <span class="sh-mini-label">${safe(scene.emoji)} ${safe(scene.name)}</span>
      <span class="sh-mini-orbit"></span>
    </div>`;
  }

  function hudPlayerMarkup() {
    const sprite = active();
    const v = vitalsFor(sprite);
    const el = elementOf(sprite);
    const name = sprite ? (typeof displayName === 'function' ? displayName(sprite) : sprite.name) : (state.hollowName || 'The Hollow');
    const keeper = keeperInfo();
    const level = number(keeper.level, number(sprite && sprite.level, 1));
    const pct = clamp(uiState.resonance, 0, 100);
    const circumference = 2 * Math.PI * 68;
    const offset = circumference * (1 - pct / 100);
    const portrait = sprite && typeof spriteSVG === 'function'
      ? spriteSVG(sprite, { expr: 'idle' })
      : `<span class="sh-empty-crest">✦</span>`;
    return `<section class="sh-hud-player sh-glass" aria-label="Keeper status">
      <button type="button" class="sh-resonance ${pct >= 100 ? 'is-full' : ''}" data-sh-resonance title="Spirit Resonance · click when full" aria-label="Spirit Resonance ${Math.round(pct)} percent">
        <svg class="sh-resonance-svg" viewBox="0 0 160 160" aria-hidden="true">
          <defs>
            <linearGradient id="sh-res-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="${safe(el.light || '#ccfff3')}"></stop>
              <stop offset=".55" stop-color="${safe(activeAccent())}"></stop>
              <stop offset="1" stop-color="${safe(el.accent || '#f2d67a')}"></stop>
            </linearGradient>
          </defs>
          <circle class="sh-resonance-track" cx="80" cy="80" r="68"></circle>
          <circle class="sh-resonance-arc" data-sh-resonance-ring cx="80" cy="80" r="68"
            stroke="url(#sh-res-gradient)" stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
          <g class="sh-resonance-runes">${originRunes(12)}</g>
          <circle class="sh-resonance-orbit" cx="80" cy="80" r="56"></circle>
        </svg>
        <span class="sh-resonance-portrait">${portrait}</span>
        <span class="sh-resonance-flare"></span>
        <span class="sh-resonance-caption"><small>RESONANCE</small><b data-sh-resonance-value>${Math.round(pct)}%</b></span>
      </button>
      <div class="sh-hud-keeper">
        <div class="sh-hud-crest" style="--crest:${safe(el.primary)}"><span>${safe(el.name)}</span><i>✦</i></div>
        <div class="sh-hud-name">${safe(name)}</div>
        <div class="sh-hud-meta">Lv ${level} <span>·</span> ${safe(keeperTitle())}</div>
        <div class="sh-vital">
          <div class="sh-vital-label"><span>Vitality</span><b>${v.health}</b></div>
          <div class="sh-bar sh-bar-health"><i style="--v:${v.health}%"></i><span></span></div>
        </div>
        <div class="sh-vital">
          <div class="sh-vital-label"><span>Spirit</span><b>${v.spirit}</b></div>
          <div class="sh-bar sh-bar-spirit"><i style="--v:${v.spirit}%"></i><span></span></div>
        </div>
        <div class="sh-status-row">${statusChips(sprite).map(([label, color]) => `<span class="sh-status-chip" style="--chip:${safe(color)}">${safe(label)}</span>`).join('')}</div>
      </div>
    </section>`;
  }

  function hudQuestMarkup() {
    const quest = currentQuest();
    const pct = questPercent(quest);
    const typeName = quest ? (quest.typeName || (quest.typeMeta && quest.typeMeta.name) || 'Spirit thread') : 'No thread chosen';
    const objective = quest ? questStep(quest) : 'Open the journal and choose a thread.';
    const region = quest ? (quest.regionName || (quest.typeMeta && quest.typeMeta.region) || 'The Hollow') : 'The Hollow';
    const distance = 35 + (Math.abs(hash(quest ? quest.id : sceneKey())) % 160);
    const status = quest && quest.status ? quest.status : { key: 'available', label: 'Waiting' };
    return `<aside class="sh-hud-quest sh-glass">
      <div class="sh-panel-kicker"><span>Current thread</span><i>${safe(typeName)}</i></div>
      <b class="sh-quest-title">${safe(quest ? quest.title : 'The Hollow is quiet')}</b>
      <p class="sh-quest-objective">${safe(objective)}</p>
      <div class="sh-quest-line"><span>${safe(region)}</span><span>~${distance} m</span></div>
      <div class="sh-quest-progress"><i style="--v:${pct}%"></i><span>${pct}%</span></div>
      <div class="sh-quest-foot"><span class="sh-quest-status" data-state="${safe(status.key)}">${safe(status.label)}</span><button type="button" class="sh-text-btn" data-sh-open-journal="quests">Open journal</button></div>
    </aside>
    <div class="sh-minimap-wrap sh-glass">
      <div class="sh-panel-kicker"><span>Crystal orb</span><i>LOCAL</i></div>
      ${minimapMarkup()}
    </div>`;
  }

  function hotbarMarkup() {
    const now = Date.now();
    return `<section class="sh-hud-hotbar" aria-label="Spirit abilities">
      <div class="sh-hotbar-kicker">Spirit abilities <span>1 — 8</span></div>
      <div class="sh-hotbar-slots">${HOTBAR.map((slot, index) => {
        const left = number(uiState.cooldowns[slot.key], 0) - now;
        const cooling = left > 0;
        const angle = cooling ? Math.round((left / Math.max(1, slot.cool * 1000)) * 360) : 0;
        return `<button type="button" class="sh-slot ${cooling ? 'is-cooling' : ''} ${slot.key === 'resonance' && uiState.resonance >= 100 ? 'is-ready' : ''}" data-sh-hotbar="${slot.key}" data-sh-care="${slot.action}" title="${safe(slot.label)} · ${slot.cost || 0} spirit" aria-label="${safe(slot.label)}">
          <span class="sh-slot-key">${index + 1}</span>
          <span class="sh-slot-glyph">${slot.glyph}</span>
          <span class="sh-slot-name">${safe(slot.label)}</span>
          <span class="sh-slot-cost">${slot.cost ? `${slot.cost}` : '—'}</span>
          <span class="sh-slot-cd" style="--cd-angle:${angle}deg"></span>
        </button>`;
      }).join('')}</div>
      <div class="sh-hotbar-note">${uiState.resonance >= 100 ? 'Resonance is full · release it' : 'Hold 7 then enter the journal'}</div>
    </section>`;
  }

  function companionMarkup() {
    const sprite = active();
    const el = elementOf(sprite);
    const v = vitalsFor(sprite);
    const name = sprite ? (typeof displayName === 'function' ? displayName(sprite) : sprite.name) : 'No companion';
    const portrait = sprite && typeof spriteSVG === 'function' ? spriteSVG(sprite, { expr: 'idle' }) : '✦';
    return `<section class="sh-hud-companion sh-glass" style="--aura:${safe(el.primary)}">
      <div class="sh-panel-kicker"><span>Companion</span><i>${safe(el.name)}</i></div>
      <div class="sh-companion-main">
        <div class="sh-companion-portrait"><span class="sh-aura-ring"></span>${portrait}</div>
        <div class="sh-companion-info">
          <b>${safe(name)}</b>
          <div class="sh-companion-bar"><span>Health</span><i><em style="--v:${v.health}%"></em></i><b>${v.health}</b></div>
          <div class="sh-companion-bar"><span>Energy</span><i><em style="--v:${v.energy}%"></em></i><b>${v.energy}</b></div>
          <div class="sh-ability-state ${uiState.resonance >= 100 ? 'is-ready' : ''}">${uiState.resonance >= 100 ? 'Ability ready' : `Ability ${Math.round(uiState.resonance)}%`}</div>
        </div>
      </div>
    </section>`;
  }

  function quickInventoryMarkup() {
    const game = (state && state.longGame) || {};
    const snacks = (state && state.inventory && state.inventory.snacks) || {};
    const seeds = (typeof FARM_SEED_KEYS !== 'undefined' ? FARM_SEED_KEYS : []).reduce((total, key) => total + number(game.drops && game.drops[key]), 0);
    const relics = (typeof LONG_GAME_ITEMS !== 'undefined' ? LONG_GAME_ITEMS : []).filter((item) => item.family === 'relic').reduce((total, item) => total + number(game.drops && game.drops[item.key]), 0);
    const drinks = Object.keys(snacks).reduce((total, key) => total + number(snacks[key]), 0);
    const rows = [
      ['potion', '🍵', 'Potions', drinks, 'rare'],
      ['food', '🍎', 'Meals', foodRows().reduce((total, row) => total + row.count, 0), 'common'],
      ['seed', '🌱', 'Seeds', seeds, 'uncommon'],
      ['relic', '✦', 'Crystals', relics, 'epic'],
    ];
    return `<section class="sh-hud-inventory sh-glass">
      <div class="sh-panel-kicker"><span>Quick satchel</span><button type="button" class="sh-text-btn" data-sh-open-journal="inventory">All</button></div>
      <div class="sh-quick-grid">${rows.map(([key, icon, label, count, rarity]) => `<button type="button" class="sh-quick-item" data-sh-inventory-filter="${key}" style="--quick:${rarityColor(rarity)}"><span>${icon}</span><b>${fmt(count)}</b><small>${label}</small></button>`).join('')}</div>
    </section>`;
  }

  function hudMarkup() {
    const count = 14;
    return `<div class="sh-hud-ambient" aria-hidden="true">${motesMarkup(count)}</div>
      <div class="sh-hud-top">
        ${hudPlayerMarkup()}
        <div class="sh-hud-right">${hudQuestMarkup()}</div>
      </div>
      <div class="sh-hud-bottom">
        ${companionMarkup()}
        ${hotbarMarkup()}
        ${quickInventoryMarkup()}
      </div>`;
  }

  function itemCard(item, selected) {
    return `<button type="button" class="sh-item ${selected ? 'is-on' : ''}" data-sh-item="${safe(item.id)}" data-rarity="${safe(rarityKey(item.rarity))}" style="--sh-rarity:${safe(rarityColor(item.rarity))}" aria-label="${safe(item.name)}, ${safe(rarityLabel(item.rarity))}, ${item.count} owned">
      <span class="sh-item-rarity"></span>
      <span class="sh-item-icon">${item.icon}</span>
      <span class="sh-item-count">×${fmt(item.count)}</span>
      <span class="sh-item-name">${safe(item.name)}</span>
    </button>`;
  }

  function effectsMarkup(item) {
    const rows = (item && item.effects) || [];
    if (!rows.length) {
      return `<div class="sh-detail-empty"><span>✦</span><p>This keepsake holds no provision. Its value is in what it remembers.</p></div>`;
    }
    return `<div class="sh-effect-list">${rows.map(([label, value]) => `<div class="sh-effect"><span>${safe(label)}</span><i><em style="--v:${clamp(Math.abs(number(value)) * 2.2, 4, 100)}%"></em></i><b>${number(value) > 0 ? '+' : ''}${number(value)}</b></div>`).join('')}</div>`;
  }

  function inventoryPage() {
    const sprite = active();
    const v = vitalsFor(sprite);
    const el = elementOf(sprite);
    const name = sprite ? (typeof displayName === 'function' ? displayName(sprite) : sprite.name) : 'The Hollow';
    const rows = filteredItems();
    const item = selectedItem(rows) || selectedItem();
    const portrait = sprite && typeof spriteSVG === 'function' ? spriteSVG(sprite, { expr: 'idle' }) : '✦';
    const total = inventoryItems().reduce((n, row) => n + row.count, 0);
    const filters = [
      ['all', 'All'],
      ['food', 'Meals'],
      ['snack', 'Treats'],
      ['egg', 'Eggs'],
      ['reagent', 'Reagents'],
    ];
    const action = item
      ? (item.kind === 'food' || item.kind === 'snack'
        ? `<button type="button" class="sh-btn sh-btn-gold" data-sh-pantry>Open pantry</button>`
        : item.kind === 'egg'
          ? `<button type="button" class="sh-btn sh-btn-gold" data-sh-nest>Visit the nest</button>`
          : `<button type="button" class="sh-btn sh-btn-soft" data-sh-market>Open guild market</button>`)
      : '';
    return `<div class="sh-journal-page sh-inventory-page">
      <aside class="sh-journal-panel sh-character-panel">
        <div class="sh-panel-kicker"><span>Keeper</span><i>${safe(el.name)}</i></div>
        <div class="sh-character-orb" style="--aura:${safe(el.primary)}">
          <span class="sh-character-aura"></span>
          <span class="sh-character-portrait">${portrait}</span>
          <span class="sh-character-ring"></span>
        </div>
        <h2>${safe(name)}</h2>
        <p class="sh-muted">${safe(state.hollowName || 'Mosslight Hollow')} · ${safe(keeperTitle())}</p>
        <div class="sh-character-stats">
          <div><span>Vitality</span><b>${v.health}</b><i><em style="--v:${v.health}%"></em></i></div>
          <div><span>Spirit</span><b>${v.spirit}</b><i><em style="--v:${v.spirit}%"></em></i></div>
          <div><span>Bond</span><b>${Math.max(0, Math.min(100, Math.round(number(sprite && sprite.bond, 0) / 10)))}</b><i><em style="--v:${Math.max(0, Math.min(100, Math.round(number(sprite && sprite.bond, 0) / 10)))}%"></em></i></div>
        </div>
        <div class="sh-character-tags">${statusChips(sprite).map(([label, color]) => `<span style="--chip:${safe(color)}">${safe(label)}</span>`).join('')}</div>
        <div class="sh-satchel-total"><span>Satchel weight</span><b>${fmt(total)}</b></div>
      </aside>
      <section class="sh-inventory-main">
        <div class="sh-inventory-toolbar">
          <label class="sh-search"><span>⌕</span><input type="search" value="${safe(uiState.query)}" placeholder="Search the satchel…" data-sh-search aria-label="Search inventory"></label>
          <div class="sh-toolbar-row">
            <div class="sh-filter-chips">${filters.map(([key, label]) => `<button type="button" class="sh-filter ${uiState.filter === key ? 'is-on' : ''}" data-sh-filter="${key}">${label}</button>`).join('')}</div>
            <select class="sh-sort" data-sh-sort aria-label="Sort inventory">
              <option value="rarity" ${uiState.sort === 'rarity' ? 'selected' : ''}>Rarity</option>
              <option value="name" ${uiState.sort === 'name' ? 'selected' : ''}>Name</option>
              <option value="count" ${uiState.sort === 'count' ? 'selected' : ''}>Count</option>
              <option value="kind" ${uiState.sort === 'kind' ? 'selected' : ''}>Type</option>
            </select>
          </div>
        </div>
        <div class="sh-inventory-grid" data-sh-inventory-grid>${rows.length ? rows.map((row) => itemCard(row, item && row.id === item.id)).join('') : `<div class="sh-empty-state"><span>✦</span><b>The shelf is quiet.</b><p>No item matches that search. Clear a filter or visit the market.</p><button type="button" class="sh-btn sh-btn-soft" data-sh-clear-search>Clear search</button></div>`}</div>
        <div class="sh-grid-footer"><span>${rows.length} entries</span><span>Rarity is a promise, not a price.</span></div>
      </section>
      <aside class="sh-journal-panel sh-detail-panel">
        ${item ? `<div class="sh-detail-rarity" style="--sh-rarity:${safe(rarityColor(item.rarity))}"><span>${safe(rarityLabel(item.rarity))}</span><i>${safe(item.meta)}</i></div>
          <div class="sh-detail-icon" style="--sh-rarity:${safe(rarityColor(item.rarity))}"><span>${item.icon}</span><i></i></div>
          <h2>${safe(item.name)}</h2>
          <p class="sh-detail-copy">${safe(item.desc)}</p>
          <div class="sh-detail-count"><span>In the satchel</span><b>${fmt(item.count)}</b></div>
          <div class="sh-detail-section"><span class="sh-detail-label">Resonance profile</span>${effectsMarkup(item)}</div>
          <div class="sh-detail-section"><span class="sh-detail-label">Source</span><p class="sh-muted">${safe(item.kind === 'reagent' ? 'Care, games and the far Hollow.' : item.kind === 'egg' ? 'A warm nest and a little patience.' : 'The Hollow pantry and cafe.')}</p></div>
          <div class="sh-detail-actions">${action}<button type="button" class="sh-btn sh-btn-ghost" data-sh-market>Trade</button></div>`
          : `<div class="sh-empty-state"><span>✦</span><b>Nothing selected.</b><p>Choose an item to read its story.</p></div>`}
      </aside>
    </div>`;
  }

  function codexPage() {
    const owned = roster();
    const ownedByElement = new Map();
    owned.forEach((sprite) => {
      const key = sprite.element || 'bloom';
      if (!ownedByElement.has(key)) ownedByElement.set(key, []);
      ownedByElement.get(key).push(sprite);
    });
    const allKeys = (typeof ELEMENT_KEYS !== 'undefined' ? ELEMENT_KEYS : []);
    const ordered = [...ownedByElement.keys(), ...allKeys.filter((key) => !ownedByElement.has(key))].slice(0, 40);
    const selectedKey = ordered.includes(uiState.codexElement) ? uiState.codexElement : (ordered[0] || '');
    uiState.codexElement = selectedKey;
    const selectedRows = ownedByElement.get(selectedKey) || [];
    const selectedSprite = selectedRows[0] || null;
    const selectedEl = (typeof ELEMENTS !== 'undefined' && ELEMENTS[selectedKey]) || { name: 'Undiscovered', primary: '#74ffc8', light: '#ccfff3', trait: 'The constellation has not answered yet.', blurb: 'A shape in the star field, waiting for a keeper.' };
    const nodePositions = ordered.map((key, index) => {
      const col = index % 8;
      const row = Math.floor(index / 8);
      const jitter = hash(key) % 7;
      return { key, x: 8 + col * 12 + (jitter - 3) * 0.6, y: 12 + row * 19 + (jitter % 3) * 2 };
    });
    const lines = nodePositions.map((node, index) => {
      const next = nodePositions[index + 1];
      const below = nodePositions[index + 8];
      const draw = (target) => target
        ? `<line x1="${node.x}" y1="${node.y}" x2="${target.x}" y2="${target.y}" class="sh-constellation-line ${ownedByElement.has(node.key) && ownedByElement.has(target.key) ? 'is-lit' : ''}"></line>`
        : '';
      return draw(next) + draw(below);
    }).join('');
    const powers = selectedSprite && typeof spritePowers === 'function' ? spritePowers(selectedSprite) : [];
    const habitat = selectedSprite && typeof habitatFor === 'function' ? habitatFor(selectedSprite) : null;
    return `<div class="sh-codex-page">
      <section class="sh-journal-panel sh-constellation-panel">
        <div class="sh-constellation-head"><div class="sh-panel-kicker"><span>Living codex</span><i>${ownedByElement.size} constellations found</i></div><div class="sh-codex-count"><b>${owned.length}</b><span>companions</span></div></div>
        <div class="sh-constellation" aria-label="Spirit constellation map">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
          ${nodePositions.map((node) => {
            const isOwned = ownedByElement.has(node.key);
            const el = (typeof ELEMENTS !== 'undefined' && ELEMENTS[node.key]) || { name: 'Undiscovered', primary: '#74ffc8' };
            return `<button type="button" class="sh-constellation-node ${isOwned ? 'is-owned' : 'is-missing'} ${node.key === selectedKey ? 'is-selected' : ''}" data-sh-codex="${safe(node.key)}" style="--x:${node.x}%;--y:${node.y}%;--node:${safe(el.primary)}" aria-label="${safe(isOwned ? el.name : 'Undiscovered')}">
              <span class="sh-node-star">${isOwned ? '✦' : '·'}</span><small>${safe(isOwned ? el.name : '?')}</small>
            </button>`;
          }).join('')}
          <div class="sh-constellation-core"><span>✦</span><small>THE HOLLOW</small></div>
        </div>
        <p class="sh-constellation-note">New bonds draw brighter lines between constellations. Discoveries wake the outer stars.</p>
      </section>
      <aside class="sh-journal-panel sh-codex-detail">
        <div class="sh-codex-sigil" style="--aura:${safe(selectedEl.primary)}"><span>${selectedSprite && typeof spriteSVG === 'function' ? spriteSVG(selectedSprite, { expr: 'idle' }) : '✦'}</span></div>
        <div class="sh-panel-kicker"><span>${safe(selectedEl.name)}</span><i>${selectedRows.length ? `${selectedRows.length} bonded` : 'Undiscovered'}</i></div>
        <h2>${safe(selectedRows.length ? (typeof displayName === 'function' ? displayName(selectedSprite) : selectedEl.name) : selectedEl.name)}</h2>
        <p class="sh-detail-copy">${safe(selectedRows.length ? (selectedEl.blurb || selectedEl.trait) : selectedEl.blurb || 'The star field is listening.')}</p>
        <div class="sh-codex-facts">
          <div><span>Habitat</span><b>${safe(habitat && habitat.scene ? habitat.scene.name : 'The Hollow')}</b></div>
          <div><span>Stage</span><b>${safe(selectedSprite && typeof stageLabel === 'function' ? stageLabel(selectedSprite) : 'Unknown')}</b></div>
          <div><span>Aura</span><b>${safe(selectedEl.name)}</b></div>
        </div>
        <div class="sh-detail-section"><span class="sh-detail-label">Skill tree</span>${powers.length ? `<div class="sh-skill-tree">${powers.slice(0, 4).map((power) => `<div class="sh-skill-node" style="--node:${safe(selectedEl.primary)}"><span>${power.icon || '✦'}</span><div><b>${safe(power.name || power.kind)}</b><small>${safe(power.desc || power.kind)}</small></div></div>`).join('')}</div>` : `<div class="sh-detail-empty"><span>✦</span><p>Bond with this spirit to reveal its powers.</p></div>`}</div>
        <div class="sh-detail-section"><span class="sh-detail-label">Evolution path</span><div class="sh-evo-path">${['Egg', 'Baby', 'Juvenile', 'Teen', 'Elder', 'Ancient'].map((label, index) => `<span class="${selectedSprite && index <= ['egg', 'baby', 'juvenile', 'sprite', 'elder', 'ancient'].indexOf(selectedSprite.stage) ? 'is-lit' : ''}">${label}</span>`).join('')}</div></div>
        ${selectedRows.length > 1 ? `<div class="sh-detail-section"><span class="sh-detail-label">Bonded forms</span><div class="sh-codex-list">${selectedRows.slice(0, 4).map((sprite) => `<button type="button" class="sh-codex-row" data-sh-codex-sprite="${safe(sprite.id)}"><span>✦</span><b>${safe(typeof displayName === 'function' ? displayName(sprite) : sprite.name)}</b><small>Lv ${number(sprite.level, 1)}</small></button>`).join('')}</div></div>` : ''}
      </aside>
    </div>`;
  }

  function questPage() {
    const rows = questRows();
    const categories = ['all', ...Array.from(new Set(rows.map((q) => q.type).filter(Boolean)))];
    const visible = rows.filter((q) => uiState.questCategory === 'all' || q.type === uiState.questCategory);
    const active = currentQuest(rows);
    return `<div class="sh-quest-page">
      <section class="sh-journal-panel sh-quest-book">
        <div class="sh-quest-book-head"><div class="sh-panel-kicker"><span>The quest journal</span><i>${rows.filter((q) => q.status && q.status.key === 'active').length} threads open</i></div><div class="sh-page-fan"><span></span><span></span><span></span></div></div>
        ${active ? `<div class="sh-active-thread" style="--thread:${safe(rarityColor(active.rewardsResolved && active.rewardsResolved.rarity || 'rare'))}">
          <span class="sh-thread-mark">❖</span><div><small>${active.status && (active.status.key === 'active' || active.status.key === 'ready') ? 'ACTIVE THREAD' : 'NEXT THREAD'}</small><b>${safe(active.title)}</b><p>${safe(questStep(active))}</p></div><div class="sh-thread-progress"><i style="--v:${questPercent(active)}%"></i><span>${questPercent(active)}%</span></div>
        </div>` : ''}
        <div class="sh-quest-filters">${categories.slice(0, 7).map((key) => `<button type="button" class="sh-filter ${uiState.questCategory === key ? 'is-on' : ''}" data-sh-quest-category="${safe(key)}">${safe(key === 'all' ? 'All pages' : (rows.find((q) => q.type === key)?.typeName || title(key)))}</button>`).join('')}</div>
        <div class="sh-quest-list">${visible.length ? visible.slice(0, 14).map((quest) => {
          const status = quest.status || { key: 'available', label: 'Available' };
          const pct = questPercent(quest);
          const rewards = quest.rewardRows || [];
          const canStart = status.key === 'available';
          const canClaim = status.key === 'ready';
          const canAbandon = status.key === 'active';
          return `<article class="sh-quest-card" data-state="${safe(status.key)}" style="--thread:${safe(status.key === 'ready' ? '#f2d67a' : status.key === 'active' ? '#74ffc8' : status.key === 'done' ? '#8fe0c4' : '#6ecdfe')}">
            <div class="sh-quest-card-head"><span class="sh-quest-icon">${quest.typeMeta && quest.typeMeta.icon ? quest.typeMeta.icon : '❖'}</span><div><small>${safe(quest.typeName || title(quest.type))}</small><b>${safe(quest.title)}</b></div><span class="sh-quest-status" data-state="${safe(status.key)}">${safe(status.label)}</span></div>
            <p>${safe(quest.summary || quest.blurb || 'A thread waiting in the Hollow.')}</p>
            <div class="sh-quest-progress"><i style="--v:${pct}%"></i><span>${pct}%</span></div>
            <div class="sh-quest-rewards">${rewards.slice(0, 3).map((reward) => `<span>${safe(reward)}</span>`).join('')}</div>
            <div class="sh-quest-card-foot"><span>${safe(quest.regionName || quest.bandName || 'The Hollow')}</span><span class="sh-quest-actions">${canAbandon ? `<button type="button" class="sh-text-btn" data-sh-quest-abandon="${safe(quest.id)}">Set down</button>` : ''}${canStart ? `<button type="button" class="sh-btn sh-btn-gold sh-btn-sm" data-sh-quest-start="${safe(quest.id)}">Begin</button>` : canClaim ? `<button type="button" class="sh-btn sh-btn-gold sh-btn-sm" data-sh-quest-claim="${safe(quest.id)}">Claim</button>` : `<span class="sh-muted">${safe(status.key === 'done' ? 'Remembered' : 'Sealed')}</span>`}</span></div>
          </article>`;
        }).join('') : `<div class="sh-empty-state"><span>❖</span><b>No pages in this chapter.</b><p>Another thread may be waiting under a different page.</p></div>`}</div>
      </section>
      <aside class="sh-journal-panel sh-quest-aside">
        <div class="sh-panel-kicker"><span>Reading the runes</span><i>Journal</i></div>
        <div class="sh-rune-card"><span>✦</span><b>Threads remember</b><p>Every finished quest leaves a small mark in the Hollow. Completed threads stay in the book.</p></div>
        <div class="sh-quest-totals"><div><b>${rows.filter((q) => q.status && q.status.key === 'done').length}</b><span>remembered</span></div><div><b>${rows.filter((q) => q.status && q.status.key === 'active').length}</b><span>in progress</span></div><div><b>${rows.filter((q) => q.status && q.status.key === 'available').length}</b><span>available</span></div></div>
        <button type="button" class="sh-btn sh-btn-soft" data-sh-open-tab="inventory">Open satchel</button>
      </aside>
    </div>`;
  }

  function craftingPage() {
    const recipes = typeof CAFE_RECIPES !== 'undefined' ? Object.values(CAFE_RECIPES) : [];
    const game = (state && state.longGame) || {};
    const discovered = Array.isArray(game.discovered) ? game.discovered.length : 0;
    const total = typeof LONG_GAME_ITEMS !== 'undefined' ? LONG_GAME_ITEMS.length : 1;
    const shelf = reagentRows().slice(0, 8);
    return `<div class="sh-craft-page">
      <section class="sh-journal-panel sh-craft-bench">
        <div class="sh-craft-head"><div class="sh-panel-kicker"><span>Nature alchemy</span><i>The Hollow Cafe · recipe circle</i></div><div class="sh-alchemy-meter"><b>${discovered}</b><span>of ${total} reagents found</span><i><em style="--v:${Math.round((discovered / Math.max(1, total)) * 100)}%"></em></i></div></div>
        <div class="sh-craft-intro"><span class="sh-craft-glyph">❧</span><div><h2>Turn what the Hollow gives you into something warm.</h2><p>Each recipe is learned by playing its cafe shift. A learned recipe is permanent, unlocks its dish in the market, and stocks one free serving.</p></div></div>
        <div class="sh-recipe-grid">${recipes.map((recipe) => {
          const food = (typeof CAFE_FOODS !== 'undefined' && CAFE_FOODS[recipe.food]) || (typeof FOODS !== 'undefined' && FOODS[recipe.food]) || { name: recipe.title, emoji: '🍲', desc: recipe.hint };
          const known = typeof cafeRecipeUnlocked === 'function' ? cafeRecipeUnlocked(recipe.food) : false;
          return `<article class="sh-recipe-card ${known ? 'is-known' : 'is-locked'}">
            <span class="sh-recipe-icon">${food.emoji || '🍲'}</span>
            <div class="sh-recipe-copy"><small>${known ? 'KNOWN RECIPE' : 'UNDISCOVERED'}</small><b>${safe(food.name || recipe.title)}</b><p>${safe(food.desc || recipe.hint)}</p></div>
            <div class="sh-recipe-requirement"><span>${known ? '✓' : '◇'}</span>${known ? 'Recipe learned' : safe(recipe.hint)}</div>
            <button type="button" class="sh-btn ${known ? 'sh-btn-soft' : 'sh-btn-gold'} sh-btn-sm" data-sh-craft="${safe(recipe.game)}">${known ? 'Cook again' : 'Learn at the cafe'}</button>
          </article>`;
        }).join('')}${recipes.length ? '' : `<div class="sh-empty-state"><span>❧</span><b>The bench is dreaming.</b><p>Cafe recipes will appear here as they wake.</p></div>`}</div>
        <div class="sh-reagent-shelf"><div class="sh-panel-kicker"><span>Reagent shelf</span><i>${shelf.length} kinds</i></div><div class="sh-reagent-row">${shelf.length ? shelf.map((item) => `<span class="sh-reagent" style="--sh-rarity:${safe(rarityColor(item.rarity))}"><b>${item.icon}</b>${safe(item.name)} <small>×${fmt(item.count)}</small></span>`).join('') : `<span class="sh-muted">Care, games and travel will fill this shelf.</span>`}</div></div>
      </section>
      <aside class="sh-journal-panel sh-craft-aside">
        <div class="sh-craft-cauldron" style="--brew:${safe(activeAccent())}"><span class="sh-cauldron-rim"></span><span class="sh-cauldron-glow"></span><b>✦</b></div>
        <div class="sh-panel-kicker"><span>Alchemy notes</span><i>${discovered}/${total}</i></div>
        <p class="sh-detail-copy">Recipes do not consume a separate currency. The cost is the shift you play and the care you bring home.</p>
        <div class="sh-alchemy-facts"><div><span>Known recipes</span><b>${recipes.filter((recipe) => (typeof cafeRecipeUnlocked === 'function' ? cafeRecipeUnlocked(recipe.food) : false)).length}</b></div><div><span>Pantry meals</span><b>${fmt(foodRows().length)}</b></div><div><span>Reagents</span><b>${fmt(discovered)}</b></div></div>
        <button type="button" class="sh-btn sh-btn-soft" data-sh-open-tab="inventory">Check ingredients</button>
      </aside>
    </div>`;
  }

  function shopPage() {
    const coins = number(state && state.coins);
    const keeper = keeperInfo();
    const layers = typeof MARKET_LAYERS !== 'undefined' ? MARKET_LAYERS : [];
    const repute = number(state && state.stats && state.stats.quests);
    const eggs = (typeof TYPE_EGG_PRICE !== 'undefined' && typeof ELEMENTS !== 'undefined')
      ? ['bloom', 'tide', 'ember', 'frost', 'radiant', 'dusk'].filter((key) => ELEMENTS[key] && TYPE_EGG_PRICE[key]).map((key) => ({ key, price: TYPE_EGG_PRICE[key], el: ELEMENTS[key] }))
      : [];
    return `<div class="sh-shop-page">
      <section class="sh-journal-panel sh-merchant-panel">
        <div class="sh-merchant-head">
          <div class="sh-merchant-portrait"><span class="sh-merchant-halo"></span><span class="sh-merchant-face">🧝</span><span class="sh-merchant-wisp">✦</span></div>
          <div><div class="sh-panel-kicker"><span>The Hollow peddler</span><i>Open stall · ${layers.length || 3} layers</i></div><h2>“Bring a little light. Leave a little story.”</h2><p class="sh-muted">A merchant who trades in seeds, shells, small miracles and the occasional rumour.</p></div>
          <div class="sh-merchant-coin"><span>Your purse</span><b>${fmt(coins)} <i>🪙</i></b></div>
        </div>
        <div class="sh-merchant-reputation"><span>Reputation <b>${fmt(repute)}</b> quests</span><span>Keeper <b>${number(keeper.level, 1)}</b></span><span class="sh-discount">Standard rates</span></div>
        <div class="sh-shop-shelves">
          <div class="sh-shop-section"><div class="sh-shop-section-head"><span>Featured eggs</span><b>Buy →</b></div><div class="sh-shop-grid">${eggs.map((row) => `<button type="button" class="sh-shop-item" data-sh-nest style="--stock:${safe(row.el.primary)}"><span class="sh-shop-orb">🥚</span><b>${safe(row.el.name)}</b><small>${safe(row.el.trait || 'A new companion')}</small><em>${fmt(row.price)} 🪙</em></button>`).join('')}</div></div>
          <div class="sh-shop-section"><div class="sh-shop-section-head"><span>Guild access</span><b>${layers.length ? 'Open layers' : 'Guild'}</b></div><div class="sh-market-layer-list">${layers.length ? layers.map((layer) => {
            const access = typeof marketAccessFor === 'function' ? marketAccessFor(layer.key) : { ok: false, label: 'Unavailable' };
            return `<button type="button" class="sh-market-layer" data-sh-market><span>${layer.icon || '◈'}</span><div><b>${safe(layer.name)}</b><small>${safe(access.ok ? 'Open to keepers' : access.label)}</small></div><em>${access.ok ? 'Trade' : 'Locked'}</em></button>`;
          }).join('') : `<p class="sh-muted">The guild market opens as the Hollow grows.</p>`}</div></div>
        </div>
      </section>
      <aside class="sh-journal-panel sh-shop-aside">
        <div class="sh-panel-kicker"><span>Merchant's ledger</span><i>Perks</i></div>
        <div class="sh-shop-perk"><span>✦</span><div><b>Moonrise welcome</b><p>Every egg purchased at the nest arrives with a little extra warmth.</p></div></div>
        <div class="sh-shop-perk"><span>◈</span><div><b>Guild protection</b><p>Taxes and listing fees are shown before any trade is made.</p></div></div>
        <div class="sh-shop-perk"><span>❧</span><div><b>Reagent exchange</b><p>Sell surplus keepsakes through the guild. Care-bound companions are never traded.</p></div></div>
        <button type="button" class="sh-btn sh-btn-gold" data-sh-market>Open the market</button>
        <button type="button" class="sh-btn sh-btn-soft" data-sh-nest>Visit the nest</button>
      </aside>
    </div>`;
  }

  function mapPage() {
    const base = typeof SCENE_KEYS !== 'undefined' ? SCENE_KEYS.slice(0, 30) : [];
    const worlds = typeof window !== 'undefined' && Array.isArray(window.PUFFLER_WORLD_KEYS)
      ? window.PUFFLER_WORLD_KEYS : [];
    const keys = base.concat(worlds.filter((key) => !base.includes(key) && base.length && SCENES[key]));
    const focus = keys.includes(uiState.mapFocus) ? uiState.mapFocus : sceneKey();
    uiState.mapFocus = focus;
    const scene = sceneMeta(focus) || { name: 'The Hollow', blurb: '', emoji: '✦', habitat: 'Unknown', species: [] };
    /* The nine Puffler worlds ride on the same atlas; with them the grid needs a
       seventh column and a tighter row so every node stays inside the viewport. */
    const wide = keys.length > 30;
    const columns = wide ? 7 : 6;
    const xStep = wide ? 13.9 : 16.2;
    const yStep = wide ? 14.8 : 18.6;
    const nodes = keys.map((key, index) => {
      const col = index % columns;
      const row = Math.floor(index / columns);
      const jitter = (hash(key) % 9) - 4;
      return {
        key,
        x: 9 + col * xStep + jitter * 0.22,
        y: 10 + row * yStep + (hash(`${key}:y`) % 5) * 0.5,
      };
    });
    const activeTop = sceneKey();
    return `<div class="sh-map-page">
      <section class="sh-journal-panel sh-map-panel">
        <div class="sh-map-head"><div class="sh-panel-kicker"><span>The Hollow atlas</span><i>${keys.filter(sceneUnlocked).length} regions discovered</i></div><div class="sh-map-controls"><button type="button" data-sh-map-zoom="out" aria-label="Zoom out">−</button><span>${Math.round(uiState.mapZoom * 100)}%</span><button type="button" data-sh-map-zoom="in" aria-label="Zoom in">+</button><button type="button" data-sh-map-zoom="reset" aria-label="Reset zoom">⌖</button></div></div>
        <div class="sh-map-viewport">
          <div class="sh-map-canvas" style="--map-zoom:${uiState.mapZoom}">
            <span class="sh-map-landmass a"></span><span class="sh-map-landmass b"></span><span class="sh-map-landmass c"></span>
            ${nodes.map((node) => {
              const meta = sceneMeta(node.key) || { name: node.key, emoji: '✦', habitat: '' };
              const unlocked = sceneUnlocked(node.key);
              const current = node.key === activeTop;
              const selected = node.key === focus;
              return `<button type="button" class="sh-map-node ${unlocked ? 'is-unlocked' : 'is-locked'} ${current ? 'is-current' : ''} ${selected ? 'is-selected' : ''}" data-sh-map-node="${safe(node.key)}" style="--x:${node.x}%;--y:${node.y}%;--region:${safe(elementOf(active()).primary)}">
                <span class="sh-map-node-mark">${meta.emoji || '✦'}</span><small>${safe(meta.name || node.key)}</small>${unlocked ? '' : '<i>⌑</i>'}${hash(node.key) % 5 === 0 ? '<em>✦</em>' : ''}
              </button>`;
            }).join('')}
          </div>
          <div class="sh-map-compass"><span>N</span><i>✦</i><small>THE WORLDHEART</small></div>
          <div class="sh-map-key"><span><i class="is-current"></i>You</span><span><i class="is-open"></i>Discovered</span><span><i class="is-closed"></i>Fog</span><span><i class="is-altar"></i>Altar</span></div>
        </div>
      </section>
      <aside class="sh-journal-panel sh-map-detail">
        <div class="sh-map-scene-orb" style="--aura:${safe(elementOf(active()).primary)}"><span>${scene.emoji || '✦'}</span></div>
        <div class="sh-panel-kicker"><span>${safe(scene.habitat || 'Region')}</span><i>${safe(sceneUnlocked(focus) ? 'Discovered' : 'Fogged')}</i></div>
        <h2>${safe(scene.name || 'The Hollow')}</h2>
        <p class="sh-detail-copy">${safe(scene.blurb || 'A region waiting under the roots of the Worldheart.')}</p>
        <div class="sh-map-facts"><div><span>Spirits</span><b>${(scene.species || []).length}</b></div><div><span>Bonus</span><b>+${Math.round(number(scene.bonus, 0.4) * 100)}%</b></div><div><span>Status</span><b>${focus === activeTop ? 'Here' : sceneUnlocked(focus) ? 'Open' : 'Locked'}</b></div></div>
        <div class="sh-map-markers"><span>✦ Spirit altar</span><span>◇ Dungeon gate</span><span>◆ Quest</span></div>
        <button type="button" class="sh-btn ${sceneUnlocked(focus) && focus !== activeTop ? 'sh-btn-gold' : 'sh-btn-ghost'}" data-sh-travel="${safe(focus)}" ${!sceneUnlocked(focus) || focus === activeTop ? 'disabled' : ''}>${focus === activeTop ? 'You are here' : sceneUnlocked(focus) ? 'Travel by spirit road' : 'Hidden by fog'}</button>
        <p class="sh-map-hint">${sceneUnlocked(focus) ? 'Travel is immediate and safe.' : 'This region wakes as the Hollow grows.'}</p>
      </aside>
    </div>`;
  }

  function customPanelMarkup() {
    const phases = [['auto', 'Auto'], ['day', 'Day'], ['night', 'Night']];
    const scales = [[0.95, 'Compact'], [1, 'Standard'], [1.06, 'Cinematic']];
    const densities = [['whisper', 'Whisper'], ['balanced', 'Balanced'], ['swarm', 'Swarm']];
    return `<div class="sh-custom-scrim" data-sh-custom-close></div>
      <aside class="sh-custom-panel" aria-label="Customize Spirit interface">
        <div class="sh-custom-head"><div><small>MAKE IT YOURS</small><h2>Spirit interface</h2></div><button type="button" data-sh-custom-close aria-label="Close customization">✕</button></div>
        <div class="sh-custom-section"><span class="sh-detail-label">Light</span><div class="sh-segmented">${phases.map(([key, label]) => `<button type="button" class="${uiState.phase === key ? 'is-on' : ''}" data-sh-phase="${key}">${label}</button>`).join('')}</div></div>
        <div class="sh-custom-section"><span class="sh-detail-label">Resonance colour</span><div class="sh-accent-row"><button type="button" class="sh-accent ${!uiState.accent ? 'is-on' : ''}" data-sh-accent="" style="--accent:#74ffc8">Auto</button>${ACCENTS.map((accent) => `<button type="button" class="sh-accent ${uiState.accent === accent ? 'is-on' : ''}" data-sh-accent="${accent}" style="--accent:${accent}" aria-label="Use ${accent}"></button>`).join('')}</div><p class="sh-custom-note">Auto follows the active companion's element.</p></div>
        <div class="sh-custom-section"><span class="sh-detail-label">HUD scale</span><div class="sh-segmented">${scales.map(([value, label]) => `<button type="button" class="${uiState.scale === value ? 'is-on' : ''}" data-sh-scale="${value}">${label}</button>`).join('')}</div></div>
        <div class="sh-custom-section"><span class="sh-detail-label">Spirit particles</span><div class="sh-segmented">${densities.map(([value, label]) => `<button type="button" class="${uiState.density === value ? 'is-on' : ''}" data-sh-density="${value}">${label}</button>`).join('')}</div></div>
        <div class="sh-custom-section"><label class="sh-toggle"><span><b>Show HUD over the Hollow</b><small>Press H at any time</small></span><button type="button" class="${uiState.hud ? 'is-on' : ''}" data-sh-hud-toggle aria-pressed="${uiState.hud}"><i></i></button></label></div>
        <div class="sh-custom-section"><button type="button" class="sh-btn sh-btn-soft" data-sh-reset>Reset interface</button><p class="sh-custom-note">Appearance only. Your Hollow, save and progress are untouched.</p></div>
      </aside>`;
  }

  function journalMarkup() {
    const phase = phaseOf();
    const sprite = active();
    const el = elementOf(sprite);
    const keeper = keeperInfo();
    const tabs = TABS.map((tab) => {
      let count = '';
      if (tab.key === 'inventory') count = `<span>${inventoryItems().length}</span>`;
      if (tab.key === 'quests') count = `<span>${questRows().filter((q) => q.status && q.status.key === 'active').length}</span>`;
      if (tab.key === 'codex') count = `<span>${new Set(roster().map((s) => s.element)).size}</span>`;
      return `<button type="button" class="sh-journal-tab ${uiState.journalTab === tab.key ? 'is-on' : ''}" data-sh-tab="${tab.key}"><b>${tab.icon}</b>${safe(tab.label)}${count}</button>`;
    }).join('');
    const body = uiState.journalTab === 'codex' ? codexPage()
      : uiState.journalTab === 'quests' ? questPage()
        : uiState.journalTab === 'crafting' ? craftingPage()
          : uiState.journalTab === 'shop' ? shopPage()
            : uiState.journalTab === 'map' ? mapPage()
              : inventoryPage();
    return `<div class="sh-journal-veil" aria-hidden="true"></div>
      <div class="sh-journal-particles" aria-hidden="true">${motesMarkup(22, 'sh-journal-mote')}</div>
      <div class="sh-journal-shell" data-sh-light="${phase}">
        <header class="sh-journal-head">
          <div class="sh-journal-crest" style="--aura:${safe(el.primary)}"><span>${sprite && typeof spriteSVG === 'function' ? spriteSVG(sprite, { expr: 'idle' }) : '✦'}</span><i>✦</i></div>
          <div class="sh-journal-heading"><small>SPIRIT JOURNAL · ${safe(keeperTitle())}</small><h1>Sprite Hollow</h1><p>${safe(state.hollowName || 'Mosslight Hollow')} · ${safe(phase === 'night' ? 'Moonlit hours' : 'Golden hours')} · Lv ${number(keeper.level, 1)}</p></div>
          <div class="sh-journal-actions">
            <button type="button" class="sh-journal-action ${uiState.hud ? 'is-on' : ''}" data-sh-hud-toggle aria-pressed="${uiState.hud}" title="Toggle HUD">✦ <span>HUD</span></button>
            <button type="button" class="sh-journal-action" data-sh-phase-cycle title="Change light">${phase === 'night' ? '☾' : '☀'} <span>${phase === 'night' ? 'Night' : 'Day'}</span></button>
            <button type="button" class="sh-journal-action" data-sh-custom-toggle title="Customize interface">◌ <span>Customize</span></button>
            <button type="button" class="sh-journal-close" data-sh-close aria-label="Close journal">✕</button>
          </div>
        </header>
        <nav class="sh-journal-tabs" aria-label="Journal sections">${tabs}</nav>
        <div class="sh-journal-body">${body}</div>
        <footer class="sh-journal-foot"><span><b>J</b> journal · <b>H</b> HUD · <b>Esc</b> close</span><span>Every page is part of the living Hollow.</span></footer>
        ${uiState.customize ? customPanelMarkup() : ''}
      </div>`;
  }

  function ensureRoots() {
    if (!uiState.hudRoot || !document.body.contains(uiState.hudRoot)) {
      uiState.hudRoot = document.getElementById('sh-spirit-hud') || document.createElement('div');
      uiState.hudRoot.id = 'sh-spirit-hud';
      uiState.hudRoot.className = 'sh-spirit-hud';
      uiState.hudRoot.setAttribute('role', 'region');
      uiState.hudRoot.setAttribute('aria-label', 'Spirit HUD');
      if (!uiState.hudRoot.parentNode) document.body.appendChild(uiState.hudRoot);
    }
    if (!uiState.journalRoot || !document.body.contains(uiState.journalRoot)) {
      uiState.journalRoot = document.getElementById('sh-spirit-journal') || document.createElement('div');
      uiState.journalRoot.id = 'sh-spirit-journal';
      uiState.journalRoot.className = 'sh-spirit-journal';
      uiState.journalRoot.hidden = true;
      uiState.journalRoot.setAttribute('role', 'dialog');
      uiState.journalRoot.setAttribute('aria-modal', 'true');
      uiState.journalRoot.setAttribute('aria-label', 'Spirit journal');
      if (!uiState.journalRoot.parentNode) document.body.appendChild(uiState.journalRoot);
    }
    return { hud: uiState.hudRoot, journal: uiState.journalRoot };
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && typeof saved === 'object') {
        if (typeof saved.hud === 'boolean') uiState.hud = saved.hud;
        if (typeof saved.seenHud === 'boolean') uiState.seenHud = saved.seenHud;
        if (TABS.some((tab) => tab.key === saved.journalTab)) uiState.journalTab = saved.journalTab;
        if (['auto', 'day', 'night'].includes(saved.phase)) uiState.phase = saved.phase;
        if (DENSITY[saved.density]) uiState.density = saved.density;
        if ([0.95, 1, 1.06].includes(number(saved.scale))) uiState.scale = number(saved.scale, 1);
        if (/^#[0-9a-f]{6}$/i.test(String(saved.accent || ''))) uiState.accent = String(saved.accent);
        if (Number.isFinite(number(saved.resonance))) uiState.resonance = clamp(number(saved.resonance), 0, 100);
      }
    } catch (error) { /* private mode / old WebView */ }
  }

  function savePrefs(force) {
    const now = Date.now();
    if (!force && now - uiState.lastSave < 2500) return;
    uiState.lastSave = now;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        hud: uiState.hud,
        seenHud: uiState.seenHud,
        journalTab: uiState.journalTab,
        phase: uiState.phase,
        density: uiState.density,
        scale: uiState.scale,
        accent: uiState.accent,
        resonance: Math.round(uiState.resonance * 10) / 10,
      }));
    } catch (error) { /* private mode */ }
  }

  function apply() {
    const root = document.documentElement;
    const phase = phaseOf();
    root.classList.toggle('sh-spirit-night', phase === 'night');
    root.classList.toggle('sh-spirit-day', phase === 'day');
    root.style.setProperty('--sh-spirit-accent', activeAccent());
    root.style.setProperty('--sh-spirit-user-scale', String(uiState.scale));
    root.style.setProperty('--sh-spirit-density', String(DENSITY[uiState.density] || 1));
    /* A save from before the page existed may still carry the HUD pref; it is
       ignored, and the floating root stays hidden. */
    uiState.hud = false;
    if (uiState.hudRoot) uiState.hudRoot.hidden = true;
    document.body.classList.remove('sh-spirit-hud-on');
    const top = document.querySelector('[data-spirit-ui]');
    if (top) {
      top.classList.toggle('is-on', uiState.hud);
      top.setAttribute('aria-pressed', String(uiState.hud));
    }
  }

  function renderHud() {
    if (!uiState.ready) return;
    const { hud } = ensureRoots();
    hud.hidden = !uiState.hud;
    if (!uiState.hud) return;
    const key = `${sceneKey()}:${uiState.activeId || ''}:${phaseOf()}:${uiState.density}:${uiState.accent}:${activeAccent()}`;
    if (hud.dataset.renderKey === key && hud.innerHTML.trim()) {
      updateHudDynamic();
      return;
    }
    hud.dataset.renderKey = key;
    hud.innerHTML = hudMarkup();
    hud.classList.remove('is-arriving');
    void hud.offsetWidth;
    hud.classList.add('is-arriving');
    updateHudDynamic();
  }

  function updateHudDynamic() {
    const hud = uiState.hudRoot;
    if (!hud) return;
    const pct = clamp(uiState.resonance, 0, 100);
    const ring = hud.querySelector('[data-sh-resonance-ring]');
    if (ring) ring.style.strokeDashoffset = String((2 * Math.PI * 68) * (1 - pct / 100));
    const value = hud.querySelector('[data-sh-resonance-value]');
    if (value) value.textContent = `${Math.round(pct)}%`;
    const res = hud.querySelector('[data-sh-resonance]');
    if (res) {
      res.classList.toggle('is-full', pct >= 100);
      res.setAttribute('aria-label', `Spirit Resonance ${Math.round(pct)} percent`);
    }
    const note = hud.querySelector('.sh-hotbar-note');
    if (note) note.textContent = pct >= 100 ? 'Resonance is full · release it' : 'Hold 7 then enter the journal';
    const ready = hud.querySelector('.sh-ability-state');
    if (ready) ready.textContent = pct >= 100 ? 'Ability ready' : `Ability ${Math.round(pct)}%`;
    const now = Date.now();
    HOTBAR.forEach((slot) => {
      const button = hud.querySelector(`[data-sh-hotbar="${slot.key}"]`);
      if (!button) return;
      const left = number(uiState.cooldowns[slot.key], 0) - now;
      const cooling = left > 0;
      button.classList.toggle('is-cooling', cooling);
      const cd = button.querySelector('.sh-slot-cd');
      if (cd) cd.style.setProperty('--cd-angle', `${cooling ? Math.round((left / Math.max(1, slot.cool * 1000)) * 360) : 0}deg`);
    });
  }

  function renderJournal() {
    if (!uiState.ready) return;
    const { journal } = ensureRoots();
    journal.hidden = !uiState.journal;
    if (!uiState.journal) return;
    journal.dataset.renderKey = `${uiState.journalTab}:${phaseOf()}:${uiState.customize}:${uiState.density}:${uiState.accent}:${uiState.scale}`;
    const focusSearch = document.activeElement && document.activeElement.matches && document.activeElement.matches('[data-sh-search]');
    const caret = focusSearch ? document.activeElement.selectionStart : 0;
    journal.innerHTML = journalMarkup();
    journal.classList.remove('is-arriving');
    void journal.offsetWidth;
    journal.classList.add('is-arriving');
    if (focusSearch) {
      const search = journal.querySelector('[data-sh-search]');
      if (search) {
        search.focus();
        search.setSelectionRange(caret, caret);
      }
    }
  }

  function tick() {
    if (!uiState.ready) return;
    const now = Date.now();
    if (uiState.resonance < 100) {
      const last = uiState.lastTick || now;
      uiState.resonance = clamp(uiState.resonance + Math.max(0, now - last) / 1200, 0, 100);
    }
    uiState.lastTick = now;
    const nextActive = active();
    const activeId = nextActive ? nextActive.id : '';
    if (uiState.hud && activeId !== uiState.lastActive) {
      uiState.lastActive = activeId;
      renderHud();
    } else if (uiState.hud) {
      updateHudDynamic();
    }
    savePrefs();
    document.documentElement.style.setProperty('--sh-spirit-phase', phaseOf());
  }

  function openJournal(tab) {
    if (!uiState.ready) init();
    if (tab && TABS.some((row) => row.key === tab)) uiState.journalTab = tab;
    uiState.journal = true;
    const { journal } = ensureRoots();
    journal.hidden = false;
    document.body.classList.add('sh-spirit-journal-open');
    document.documentElement.classList.add('sh-spirit-journal-open');
    renderJournal();
    if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
    setTimeout(() => {
      const close = journal.querySelector('[data-sh-close]');
      if (close && document.activeElement === document.body) close.focus();
    }, 60);
  }

  function closeJournal() {
    uiState.journal = false;
    if (uiState.journalRoot) uiState.journalRoot.hidden = true;
    document.body.classList.remove('sh-spirit-journal-open');
    document.documentElement.classList.remove('sh-spirit-journal-open');
    if (typeof Sfx !== 'undefined' && Sfx.pop) Sfx.pop();
    sync();
  }

  /* The spirit interface is a page now. Nothing floats over the Hollow, so a
     request for the HUD opens the page instead of painting panels on top of
     the game. */
  function toggleHud() {
    if (!uiState.ready) init();
    uiState.hud = false;
    if (typeof Sfx !== 'undefined' && Sfx.chime) Sfx.chime();
    if (typeof App !== 'undefined' && typeof App.go === 'function') App.go('spirit');
  }

  function notify(message, icon) {
    if (typeof toast === 'function') toast(message, icon || '✦');
  }

  function careAction(key) {
    if (!key) return;
    if (uiState.journal) closeJournal();
    const run = () => {
      const button = document.querySelector(`[data-care="${key}"]`);
      if (button) button.click();
      else notify('That care action is not available from here.', '✦');
    };
    if (typeof App !== 'undefined' && App.tab !== 'hollow') {
      App.go('hollow');
      setTimeout(run, 280);
    } else {
      setTimeout(run, 30);
    }
  }

  function fireHotbar(key) {
    const slot = HOTBAR.find((row) => row.key === key);
    if (!slot) return;
    if (slot.cool) uiState.cooldowns[key] = Date.now() + slot.cool * 1000;
    if (key === 'resonance') {
      releaseResonance();
      return;
    }
    if (key === 'journal') {
      openJournal('inventory');
      return;
    }
    careAction(slot.action);
    updateHudDynamic();
  }

  function releaseResonance() {
    if (uiState.resonance < 99.5) {
      notify(`Resonance is still gathering — ${Math.round(uiState.resonance)}%.`, '✦');
      return;
    }
    uiState.resonance = 0;
    savePrefs(true);
    const hud = uiState.hudRoot;
    if (hud) {
      hud.classList.add('is-resonating');
      const burst = document.createElement('div');
      burst.className = 'sh-resonance-burst';
      burst.innerHTML = Array.from({ length: 18 }, (_, i) => `<i style="--a:${i * 20}deg;--d:${(i % 5) * 40}ms"></i>`).join('');
      const target = hud.querySelector('.sh-resonance');
      if (target) target.appendChild(burst);
      setTimeout(() => {
        hud.classList.remove('is-resonating');
        burst.remove();
      }, 1450);
    }
    apply();
    renderHud();
    if (typeof Sfx !== 'undefined') {
      if (Sfx.win) Sfx.win();
      else if (Sfx.chime) Sfx.chime();
    }
    notify('Spirit Resonance released. The Hollow answers.', '✺');
  }

  function refreshAfterChange() {
    if (typeof App !== 'undefined' && App.refresh) App.refresh();
    apply();
    if (uiState.hud) renderHud();
    if (uiState.journal) renderJournal();
  }

  function handleQuestStart(id) {
    const result = typeof Actions !== 'undefined' && typeof Actions.questStart === 'function'
      ? Actions.questStart(id)
      : { ok: false, reason: 'missing' };
    if (!result.ok) {
      notify(result.status ? result.status.label : 'That quest is not open yet.', '🗺️');
      return;
    }
    if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
    notify('Quest begun. The thread is in your journal.', '❖');
    refreshAfterChange();
  }

  function handleQuestClaim(id) {
    const result = typeof Actions !== 'undefined' && typeof Actions.questComplete === 'function'
      ? Actions.questComplete(id)
      : { ok: false, reason: 'missing' };
    if (!result.ok) {
      notify(result.reason === 'progress' ? 'Finish every step first.' : 'That quest is not ready.', '🗺️');
      return;
    }
    refreshAfterChange();
  }

  function travelTo(key) {
    const scene = sceneMeta(key);
    if (!scene) return;
    if (!sceneUnlocked(key)) {
      let label = 'That region is still hidden by fog.';
      try {
        if (typeof sceneUnlockProgress === 'function') {
          const progress = sceneUnlockProgress(key);
          if (progress && progress.label) label = progress.label;
        }
      } catch (error) { /* fall through */ }
      notify(label, '🗺️');
      return;
    }
    if (sceneKey() === key) {
      notify('You are already in this region.', '✦');
      return;
    }
    if (typeof Actions !== 'undefined' && Actions.setTheme) Actions.setTheme({ scene: key });
    else if (state && state.theme) {
      state.theme.scene = key;
      if (typeof saveState === 'function') saveState();
    }
    closeJournal();
    if (typeof App !== 'undefined') App.go('hollow');
    notify(`Travelled to ${scene.name}.`, scene.emoji || '✦');
  }

  function openMarket() {
    if (uiState.journal) closeJournal();
    setTimeout(() => {
      if (typeof openMarketScreen === 'function') openMarketScreen();
      else notify('The guild market is not available yet.', '◈');
    }, 80);
  }

  function openNest() {
    if (uiState.journal) closeJournal();
    if (typeof App !== 'undefined') App.go('nest');
  }

  function openPantry() {
    if (uiState.journal) closeJournal();
    if (typeof openFeedSheet === 'function') setTimeout(() => openFeedSheet(), 120);
    else if (typeof App !== 'undefined') App.go('foods');
  }

  function openCraft(game) {
    if (uiState.journal) closeJournal();
    setTimeout(() => {
      if (typeof openGame === 'function') openGame(game);
      else notify('That cafe shift is not available yet.', '❧');
    }, 100);
  }

  function setPhase(mode) {
    uiState.phase = ['auto', 'day', 'night'].includes(mode) ? mode : 'auto';
    apply();
    savePrefs(true);
    if (uiState.journal) renderJournal();
  }

  function bindHud() {
    const { hud } = ensureRoots();
    hud.addEventListener('click', (event) => {
      const slot = event.target.closest('[data-sh-hotbar]');
      if (slot) {
        fireHotbar(slot.dataset.shHotbar);
        return;
      }
      if (event.target.closest('[data-sh-resonance]')) {
        releaseResonance();
        return;
      }
      const journal = event.target.closest('[data-sh-open-journal]');
      if (journal) {
        openJournal(journal.dataset.shOpenJournal);
        return;
      }
      const inv = event.target.closest('[data-sh-inventory-filter]');
      if (inv) {
        const key = inv.dataset.shInventoryFilter;
        uiState.filter = key === 'potion' ? 'snack' : key === 'relic' || key === 'seed' ? 'reagent' : key === 'food' ? 'food' : 'all';
        openJournal('inventory');
      }
    });
  }

  function bindJournal() {
    const { journal } = ensureRoots();
    journal.addEventListener('click', (event) => {
      if (event.target.closest('[data-sh-close]')) {
        closeJournal();
        return;
      }
      if (event.target.closest('[data-sh-custom-close]')) {
        uiState.customize = false;
        renderJournal();
        return;
      }
      const tab = event.target.closest('[data-sh-tab]');
      if (tab) {
        uiState.journalTab = tab.dataset.shTab;
        uiState.customize = false;
        if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
        renderJournal();
        return;
      }
      if (event.target.closest('[data-sh-custom-toggle]')) {
        uiState.customize = !uiState.customize;
        if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
        renderJournal();
        return;
      }
      if (event.target.closest('[data-sh-phase-cycle]')) {
        setPhase(uiState.phase === 'auto' ? 'day' : uiState.phase === 'day' ? 'night' : 'auto');
        return;
      }
      const phase = event.target.closest('[data-sh-phase]');
      if (phase) {
        setPhase(phase.dataset.shPhase);
        return;
      }
      const accent = event.target.closest('[data-sh-accent]');
      if (accent) {
        uiState.accent = accent.dataset.shAccent || '';
        apply();
        savePrefs(true);
        renderJournal();
        return;
      }
      const scale = event.target.closest('[data-sh-scale]');
      if (scale) {
        uiState.scale = number(scale.dataset.shScale, 1);
        apply();
        savePrefs(true);
        renderJournal();
        return;
      }
      const density = event.target.closest('[data-sh-density]');
      if (density) {
        uiState.density = density.dataset.shDensity || 'balanced';
        apply();
        savePrefs(true);
        renderHud();
        renderJournal();
        return;
      }
      if (event.target.closest('[data-sh-hud-toggle]')) {
        toggleHud();
        return;
      }
      if (event.target.closest('[data-sh-reset]')) {
        uiState.phase = 'auto';
        uiState.density = 'balanced';
        uiState.scale = 1;
        uiState.accent = '';
        uiState.customize = false;
        apply();
        savePrefs(true);
        renderHud();
        renderJournal();
        notify('Spirit interface returned to its first light.', '✦');
        return;
      }
      const closeCustom = event.target.closest('[data-sh-custom-close]');
      if (closeCustom) {
        uiState.customize = false;
        renderJournal();
        return;
      }
      const item = event.target.closest('[data-sh-item]');
      if (item) {
        uiState.selected = item.dataset.shItem;
        if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
        renderJournal();
        return;
      }
      const filter = event.target.closest('[data-sh-filter]');
      if (filter) {
        uiState.filter = filter.dataset.shFilter || 'all';
        renderJournal();
        return;
      }
      if (event.target.closest('[data-sh-clear-search]')) {
        uiState.query = '';
        uiState.filter = 'all';
        renderJournal();
        return;
      }
      const codex = event.target.closest('[data-sh-codex]');
      if (codex) {
        uiState.codexElement = codex.dataset.shCodex;
        if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
        renderJournal();
        return;
      }
      const category = event.target.closest('[data-sh-quest-category]');
      if (category) {
        uiState.questCategory = category.dataset.shQuestCategory || 'all';
        renderJournal();
        return;
      }
      const start = event.target.closest('[data-sh-quest-start]');
      if (start) {
        handleQuestStart(start.dataset.shQuestStart);
        return;
      }
      const claim = event.target.closest('[data-sh-quest-claim]');
      if (claim) {
        handleQuestClaim(claim.dataset.shQuestClaim);
        return;
      }
      const abandon = event.target.closest('[data-sh-quest-abandon]');
      if (abandon) {
        const result = typeof Actions !== 'undefined' && typeof Actions.questAbandon === 'function'
          ? Actions.questAbandon(abandon.dataset.shQuestAbandon)
          : { ok: false };
        if (result.ok) {
          notify('Thread set down. Nothing was lost.', '🕊️');
          refreshAfterChange();
        }
        return;
      }
      if (event.target.closest('[data-sh-pantry]')) {
        openPantry();
        return;
      }
      if (event.target.closest('[data-sh-nest]')) {
        openNest();
        return;
      }
      if (event.target.closest('[data-sh-market]')) {
        openMarket();
        return;
      }
      const craft = event.target.closest('[data-sh-craft]');
      if (craft) {
        openCraft(craft.dataset.shCraft);
        return;
      }
      const openTab = event.target.closest('[data-sh-open-tab]');
      if (openTab) {
        uiState.journalTab = openTab.dataset.shOpenTab;
        renderJournal();
        return;
      }
      const mapNode = event.target.closest('[data-sh-map-node]');
      if (mapNode) {
        uiState.mapFocus = mapNode.dataset.shMapNode;
        renderJournal();
        return;
      }
      const zoom = event.target.closest('[data-sh-map-zoom]');
      if (zoom) {
        const mode = zoom.dataset.shMapZoom;
        if (mode === 'in') uiState.mapZoom = clamp(uiState.mapZoom + 0.15, 0.85, 1.6);
        else if (mode === 'out') uiState.mapZoom = clamp(uiState.mapZoom - 0.15, 0.85, 1.6);
        else uiState.mapZoom = 1;
        renderJournal();
        return;
      }
      const travel = event.target.closest('[data-sh-travel]');
      if (travel) {
        travelTo(travel.dataset.shTravel);
      }
    });
    journal.addEventListener('input', (event) => {
      if (!event.target.matches || !event.target.matches('[data-sh-search]')) return;
      uiState.query = event.target.value;
      renderJournal();
    });
    journal.addEventListener('change', (event) => {
      if (event.target.matches && event.target.matches('[data-sh-sort]')) {
        uiState.sort = event.target.value;
        renderJournal();
      }
    });
    journal.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeJournal();
    });
  }

  function bindKeys() {
    document.addEventListener('keydown', (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      const tag = target && target.tagName ? String(target.tagName).toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (target && target.isContentEditable)) {
        if (event.key === 'Escape' && uiState.journal) closeJournal();
        return;
      }
      const busy = document.querySelector('.game-overlay, [data-sheet-key], .sh-title');
      if (busy) return;
      const key = String(event.key || '').toLowerCase();
      if (key === 'j') {
        event.preventDefault();
        if (uiState.journal) closeJournal();
        else openJournal('inventory');
      } else if (key === 'h') {
        event.preventDefault();
        toggleHud();
      } else if (event.key === 'Escape') {
        if (uiState.customize) {
          uiState.customize = false;
          renderJournal();
        } else if (uiState.journal) {
          closeJournal();
        } else if (uiState.hud) {
          toggleHud(false);
        }
      } else if (/^[1-8]$/.test(event.key) && uiState.hud && !uiState.journal) {
        event.preventDefault();
        fireHotbar(HOTBAR[number(event.key) - 1].key);
      }
    });
    window.addEventListener('resize', () => {
      if (uiState.hud) updateHudDynamic();
    });
  }

  function init() {
    if (!uiState.ready) {
      loadPrefs();
      ensureRoots();
      bindHud();
      bindJournal();
      bindKeys();
      uiState.ready = true;
      uiState.lastTick = Date.now();
      uiState.activeId = active() ? active().id : '';
      uiState.lastActive = uiState.activeId;
      uiState.ticker = setInterval(tick, 1000);
      document.documentElement.style.setProperty('--sh-spirit-ready', '1');
    }
    sync();
    return uiState;
  }

  function sync() {
    if (!uiState.ready) return;
    uiState.activeId = active() ? active().id : '';
    apply();
    if (uiState.hud) renderHud();
    if (uiState.journal) renderJournal();
  }

  /* ---------- the Spirit page ----------

     The HUD used to float over every screen. The page is a real route: the
     keeper, the sprite, the world map and the travel gifts live in one place
     that the tab bar and the coin pill never cover. */

  const TRAVEL_KEY = 'sprite-hollow.spirit-travel.v1';

  function travelClaims() {
    try {
      const saved = JSON.parse(localStorage.getItem(TRAVEL_KEY) || '{}');
      return saved && typeof saved === 'object' ? saved : {};
    } catch (error) {
      return {};
    }
  }

  function saveTravelClaims(claims) {
    try {
      localStorage.setItem(TRAVEL_KEY, JSON.stringify(claims));
    } catch (error) {
      /* Gifts still work for this visit when storage is unavailable. */
    }
  }

  function todayStamp() {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  }

  const foodCatalog = () => (typeof FOODS !== 'undefined' && FOODS ? FOODS : {});

  function pantryFoodKey(seed) {
    const catalog = foodCatalog();
    const keys = Object.keys(catalog).filter((key) => {
      const item = catalog[key];
      const price = number(item && (item.price != null ? item.price : item.cost), 0);
      return item && price > 0 && price <= 80;
    });
    return keys.length ? keys[hash(seed) % keys.length] : '';
  }

  function giftEggElement(seed) {
    const pool = (typeof TYPE_EGG_SPECIES !== 'undefined' && TYPE_EGG_SPECIES.length)
      ? TYPE_EGG_SPECIES
      : (typeof ELEMENT_KEYS !== 'undefined' ? ELEMENT_KEYS : []);
    if (!pool.length) return '';
    return pool[hash(seed) % pool.length];
  }

  /* One gift a day per region: a couple of pantry meals and a travel egg. */
  function grantTravelGift(key) {
    const claims = travelClaims();
    const today = todayStamp();
    if (claims[key] === today) return null;
    claims[key] = today;
    saveTravelClaims(claims);
    const seed = `${key}:${today}`;
    const foodKey = pantryFoodKey(seed);
    if (foodKey && typeof addFoodRaw === 'function') addFoodRaw(foodKey, 2);
    const element = giftEggElement(seed);
    let egg = null;
    if (element && typeof makeSprite === 'function' && typeof state !== 'undefined' && state) {
      egg = makeSprite({
        element,
        stage: 'egg',
        hatch: 0,
        eggLabel: `${(sceneMeta(key) || {}).name || 'Travel'} gift egg`,
      });
      state.sprites.push(egg);
    }
    if (typeof commit === 'function') commit('travel-gift', { region: key, food: foodKey, eggId: egg && egg.id });
    const catalog = foodCatalog();
    return {
      scene: sceneMeta(key),
      foodKey,
      foodName: foodKey && catalog[foodKey] ? catalog[foodKey].name : '',
      egg,
    };
  }

  function travelFromPage(key) {
    const scene = sceneMeta(key);
    if (!scene) return null;
    if (!sceneUnlocked(key)) {
      notify('That region is still hidden by fog. Keep growing the Hollow.', '🗺️');
      return null;
    }
    if (sceneKey() !== key) {
      if (typeof Actions !== 'undefined' && typeof Actions.setTheme === 'function') Actions.setTheme({ scene: key });
      else if (state && state.theme) {
        state.theme.scene = key;
        if (typeof saveState === 'function') saveState();
      }
    }
    const gift = grantTravelGift(key);
    if (gift) {
      const parts = [`Travelled to ${scene.name}.`];
      if (gift.foodName) parts.push(`Gift: 2 ${gift.foodName}.`);
      if (gift.egg) parts.push('A travel egg is waiting in the Nest.');
      notify(parts.join(' '), scene.emoji || '✦');
      if (typeof Sfx !== 'undefined' && Sfx.chime) Sfx.chime();
    } else {
      notify(sceneKey() === key ? `You are in ${scene.name}. Today's gift is already claimed.` : `Travelled to ${scene.name}.`, scene.emoji || '✦');
      if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
    }
    return gift;
  }

  /* The page's own actions run where they are: the HUD hotbar used to navigate
     back to the Hollow to find a dock button, which would drop the player out of
     the map mid-visit. */
  function pageCare(key) {
    const sprite = active();
    if (!sprite) return;
    if (typeof Actions === 'undefined') return;
    if (key === 'feed') {
      const pantry = (state && state.inventory && state.inventory.foods) || {};
      const foodKey = Object.keys(pantry).find((id) => number(pantry[id], 0) > 0);
      if (!foodKey) {
        notify('The pantry is empty. Stock a meal in the Market or send a walker foraging.', '🧺');
        return;
      }
      const fed = typeof Actions.feedStock === 'function' ? Actions.feedStock(sprite.id, foodKey) : null;
      if (!fed || fed.ok === false) notify('That meal could not be served just now.', '🧺');
      return;
    }
    if (key === 'rub' && typeof Actions.rubBelly === 'function') Actions.rubBelly(sprite.id);
    else if (key === 'bath' && typeof Actions.bathe === 'function') Actions.bathe(sprite.id);
    else if (key === 'nap' && typeof Actions.nap === 'function') {
      if (sprite.asleep && typeof Actions.wake === 'function') Actions.wake(sprite.id);
      else Actions.nap(sprite.id);
    } else if (key === 'walk' && typeof openWalkSheet === 'function') openWalkSheet();
    else if (key === 'play') {
      /* The Hollow's Play action opens the Play screen, whose pet games are the
         ones that pay out. openGame('fetch') was never a game kind, so the
         button used to do nothing at all. */
      if (typeof App !== 'undefined' && typeof App.go === 'function') App.go('play');
      else if (typeof openGame === 'function') openGame('catch');
    }
  }

  function pageNeeds(sprite) {
    if (!sprite) return [];
    /* Sprites store hunger/energy, not food/rest. Reading the stored object with
       the display words made both bars render as 0 even on a full pet. */
    const needs = sprite.needs && typeof sprite.needs === 'object' ? sprite.needs : {};
    const value = (...keys) => {
      const key = keys.find((name) => needs[name] !== undefined && needs[name] !== null);
      return number(key ? needs[key] : 0, 0);
    };
    /* The key doubles as the bar's class, so the Spirit page paints the same
       food/rest/joy/clean colours as the Hollow's needs strip. */
    return [
      ['hunger', 'Food', value('hunger', 'food')],
      ['energy', 'Rest', value('energy', 'rest')],
      ['joy', 'Joy', value('joy')],
      ['clean', 'Clean', value('clean')],
    ];
  }

  function pageMarkup() {
    const sprite = active();
    const el = elementOf(sprite);
    const keeper = keeperInfo();
    const scene = sceneMeta(sceneKey()) || { name: 'The Hollow', emoji: '✦' };
    if (!uiState.mapFocus || !sceneMeta(uiState.mapFocus)) uiState.mapFocus = sceneKey();
    const claims = travelClaims();
    const today = todayStamp();
    const claimed = Object.keys(claims).filter((key) => claims[key] === today && sceneMeta(key));
    const friends = roster().slice(0, 8);
    const needs = pageNeeds(sprite);
    const portrait = sprite && typeof spriteSVG === 'function'
      ? spriteSVG(sprite, { expr: 'idle' })
      : '<span class="spirit-page-empty">✦</span>';
    return `<div class="spirit-page" data-spirit-page>
      <header class="spirit-page-head">
        <button class="btn btn-soft btn-sm" type="button" data-spirit-back>‹ Hollow</button>
        <div class="spirit-page-title"><small>SPIRIT HOLLOW</small><h1>Keeper's page</h1><p>${safe(scene.emoji)} ${safe(scene.name)} · ${safe(keeperTitle())} · Lv ${number(keeper.level, 1)}</p></div>
        <div class="coin-pill" data-spirit-coins>${typeof icon === 'function' ? icon('coin') : '🪙'}<span>${fmt(state && state.coins)}</span></div>
      </header>

      <section class="card spirit-page-hero" style="--aura:${safe(el.primary)}">
        <button class="spirit-page-portrait" type="button" data-spirit-pet style="border:0;background:none;padding:0;cursor:pointer" aria-label="${sprite ? `Pet ${safe(displayName(sprite))}` : 'No sprite awake'}" ${sprite ? '' : 'disabled'}>${portrait}</button>
        <div class="spirit-page-who">
          <h2>${sprite ? safe(displayName(sprite)) : 'No sprite awake'}</h2>
          <p class="tiny muted">${sprite ? `${safe(el.name)} · Lv ${number(sprite.level, 1)}${typeof moodOf === 'function' ? ' · ' + safe((moodOf(sprite) || {}).label || '') : ''}` : 'Hatch an egg in the Nest to wake a friend.'}</p>
          ${sprite ? `<p class="tiny" style="margin:2px 0 0">Tap the portrait to pet ${safe(displayName(sprite))}.</p>` : ''}
          <div class="spirit-page-needs">${needs.map(([key, label, value]) => `<div class="need"><div class="need-label"><span>${label}</span><b>${Math.round(value)}</b></div><div class="bar ${key}"><i style="width:${clamp(value, 0, 100)}%"></i></div></div>`).join('')}</div>
        </div>
      </section>

      <section class="card spirit-page-actions" aria-label="Spirit actions">
        <div class="section-title" style="margin:0 0 8px"><h2>Spend a moment</h2><span>real care, on this page</span></div>
        <div class="spirit-page-action-row">${HOTBAR.filter((entry) => entry.key !== 'journal' && entry.key !== 'resonance').map((entry) => `<button class="care-btn ${entry.key === 'rub' ? 'care-rub' : entry.key}" type="button" data-spirit-act="${entry.key}"><span class="cb-ico">${entry.glyph}</span><span class="cb-label">${entry.label}</span></button>`).join('')}</div>
        <p class="tiny muted" style="margin:8px 2px 0">Each action is the same care you use in the Hollow — costs coins, raises a need, builds bond.</p>
      </section>

      <section class="spirit-page-map" aria-label="World map">
        <div class="section-title"><h2>World map</h2><span>tap a region, then travel</span></div>
        ${mapPage()}
      </section>

      <section class="card spirit-page-guides" aria-label="Field guide">
        <div class="section-title" style="margin:0 0 8px"><h2>Field guide</h2><span>pages inside the game</span></div>
        <div class="spirit-page-guide-row">
          <button class="care-btn" type="button" data-spirit-guide="atlas"><span class="cb-ico">📊</span><span class="cb-label">Rarity Atlas</span></button>
          <button class="care-btn" type="button" data-spirit-guide="wiki"><span class="cb-ico">📖</span><span class="cb-label">Wiki</span></button>
          <button class="care-btn" type="button" data-spirit-guide="breeds"><span class="cb-ico">📚</span><span class="cb-label">Native breeds</span></button>
          <button class="care-btn" type="button" data-spirit-guide="eggs"><span class="cb-ico">🥚</span><span class="cb-label">Egg odds</span></button>
          <button class="care-btn" type="button" data-spirit-guide="puffles"><span class="cb-ico">🐾</span><span class="cb-label">Puffles</span></button>
          <button class="care-btn" type="button" data-spirit-guide="complete"><span class="cb-ico">🔎</span><span class="cb-label">Complete indexes</span></button>
        </div>
        <p class="tiny muted" style="margin:8px 2px 0">The atlas, wiki, native index, egg odds, puffle families and complete indexes open here instead of leaving the game.</p>
      </section>

      <section class="card spirit-page-gifts">
        <div class="section-title" style="margin:0 0 6px"><h2>Travel gifts</h2><span>once a day per region</span></div>
        <p class="tiny muted" style="margin:0;line-height:1.55">Every first visit to a region each day leaves <b>two pantry meals</b> and a <b>travel egg</b> in the Nest.</p>
        <p class="tiny" style="margin:8px 0 0">${claimed.length ? `Claimed today: ${claimed.map((key) => `${safe((sceneMeta(key) || {}).emoji || '✦')} ${safe((sceneMeta(key) || {}).name || key)}`).join(' · ')}` : 'No region gift claimed yet today.'}</p>
        ${claimed.length ? '<button class="btn btn-soft btn-block" type="button" data-spirit-nest style="margin-top:10px">Open the Nest to see your eggs</button>' : ''}
      </section>

      ${friends.length > 1 ? `<section class="spirit-page-roster"><div class="section-title"><h2>Your puffles</h2><span>tap to lead</span></div><div class="spirit-page-roster-row">${friends.map((friend) => `<button class="spirit-page-friend ${friend.id === (sprite && sprite.id) ? 'is-on' : ''}" type="button" data-spirit-sprite="${safe(friend.id)}"><span>${safe( (ELEMENTS[friend.element] || {}).name || 'Spirit')}</span><b>${safe(displayName(friend))}</b><small>Lv ${number(friend.level, 1)}</small></button>`).join('')}</div></section>` : ''}

      <div class="spirit-page-foot">
        <button class="btn btn-primary btn-block" type="button" data-spirit-journal>📖 Open the Spirit Journal</button>
      </div>
    </div>`;
  }

  function bindPage(root) {
    if (!root) return () => {};
    const paint = () => {
      root.innerHTML = pageMarkup();
      wire();
    };
    const wire = () => {
      root.querySelector('[data-spirit-back]')?.addEventListener('click', () => {
        if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
        if (typeof App !== 'undefined') App.go('hollow');
      });
      root.querySelector('[data-spirit-journal]')?.addEventListener('click', () => openJournal('inventory'));
      root.querySelector('[data-spirit-nest]')?.addEventListener('click', () => {
        if (typeof App !== 'undefined') App.go('nest');
      });
      root.querySelectorAll('[data-spirit-act]').forEach((button) => {
        button.addEventListener('click', () => {
          pageCare(button.dataset.spiritAct);
          /* Play leaves this page for the Play screen; repainting #screen after
             that would put the Keeper's page straight back over it. */
          if (typeof App === 'undefined' || App.tab === 'spirit') paint();
        });
      });
      root.querySelectorAll('[data-spirit-sprite]').forEach((button) => {
        button.addEventListener('click', () => {
          if (typeof Actions !== 'undefined' && typeof Actions.setActive === 'function') Actions.setActive(button.dataset.spiritSprite);
          paint();
        });
      });
      root.querySelectorAll('[data-spirit-guide]').forEach((button) => {
        button.addEventListener('click', () => {
          const guide = button.dataset.spiritGuide;
          if ((guide === 'atlas' || guide === 'eggs') && typeof openHatchCodex === 'function') openHatchCodex();
          else if (guide === 'breeds' && typeof openWikiGuide === 'function') openWikiGuide('breedindex');
          else if (guide === 'puffles' && typeof openWikiGuide === 'function') openWikiGuide('animalpuffles');
          else if (guide === 'wiki' && typeof App !== 'undefined' && typeof App.go === 'function') App.go('wiki');
          else if (guide === 'complete' && typeof App !== 'undefined' && typeof App.go === 'function') App.go('collection');
          else notify('That guide is still being written.', '📖');
        });
      });
      root.querySelector('[data-spirit-pet]')?.addEventListener('click', () => {
        const sprite = active();
        if (!sprite || typeof Actions === 'undefined' || typeof Actions.pet !== 'function') return;
        const result = Actions.pet(sprite.id);
        if (result && result.ok === false) {
          notify(result.reason || 'They squirm away for a moment. Try again.', '💛');
          return;
        }
        const line = typeof reactionLine === 'function' ? reactionLine(sprite, 'pet') : `${displayName(sprite)} leans into the fuss.`;
        notify(line, '💛');
        paint();
      });
      root.querySelectorAll('[data-sh-map-node]').forEach((button) => {
        button.addEventListener('click', () => {
          uiState.mapFocus = button.dataset.shMapNode || uiState.mapFocus;
          paint();
        });
      });
      root.querySelectorAll('[data-sh-map-zoom]').forEach((button) => {
        button.addEventListener('click', () => {
          const mode = button.dataset.shMapZoom;
          uiState.mapZoom = mode === 'in' ? clamp(uiState.mapZoom + 0.15, 1, 2.2)
            : mode === 'out' ? clamp(uiState.mapZoom - 0.15, 1, 2.2) : 1;
          paint();
        });
      });
      root.querySelector('[data-sh-travel]')?.addEventListener('click', (event) => {
        const key = event.currentTarget.dataset.shTravel;
        if (!key) return;
        travelFromPage(key);
        paint();
      });
    };
    wire();
    return paint;
  }

  return {
    init,
    sync,
    toggleHud,
    openJournal,
    closeJournal,
    open: openJournal,
    close: closeJournal,
    setPhase,
    page: pageMarkup,
    bindPage,
    travel: travelFromPage,
    state: uiState,
  };
})();

if (typeof window !== 'undefined') window.SpiritUI = SpiritUI;
