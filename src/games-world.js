/* World-tour mini games: a reflex lane and a portal memory board. Both use the
   shared game shell so they inherit payouts, quest credit and result cards. */

Object.assign(GAME_INFO, {
  starlane: {
    icon: '🌠',
    title: 'Star Lane',
    tag: 'Reflex',
    desc: 'Catch the falling starlight. Tap a lane while it glows.',
    g1: '#8fb8ff',
    g2: '#b18cff',
  },
  portalmatch: {
    icon: '🪐',
    title: 'Portal Pairs',
    tag: 'Memory',
    desc: 'Open the world portals and remember where every pair hides.',
    g1: '#67d98b',
    g2: '#8fe3ff',
  },
  weapontrial: {
    icon: '⚔️',
    title: 'Weapon Trial',
    tag: 'Weapon',
    desc: 'Carry your tier’s weapon into its home region and face the band boss.',
    g1: '#c084fc',
    g2: '#ffd166',
  },
});

function openStarLaneGame() {
  const shell = gameOverlayShell('starlane');
  const { board } = shell;
  board.innerHTML = `<div class="starlane">
      <div class="starlane-sky" data-starlane-sky>
        ${[0, 1, 2].map((lane) => `<button class="starlane-lane" type="button" data-lane="${lane}" aria-label="Star lane ${lane + 1}"><span>✦</span></button>`).join('')}
      </div>
      <div class="starlane-hud"><span data-starlane-streak>Streak 0</span><span data-starlane-best>Best 0</span></div>
      <p class="tiny muted">Tap the lane when a star lands. A miss costs a point and resets the streak.</p>
    </div>${gameMiniSprite()}`;
  const lanes = [...board.querySelectorAll('[data-lane]')];
  const streakEl = board.querySelector('[data-starlane-streak]');
  const bestEl = board.querySelector('[data-starlane-best]');
  const DURATION = 24;
  let score = 0;
  let streak = 0;
  let best = 0;
  let remaining = DURATION;
  let running = true;
  let active = null;
  let activeTimer = null;
  let spawnTimer = null;
  let clock = null;

  function paintHud() {
    shell.scoreEl.textContent = score;
    streakEl.textContent = `Streak ${streak}`;
    bestEl.textContent = `Best ${best}`;
  }

  function retireLane() {
    if (activeTimer) clearTimeout(activeTimer);
    activeTimer = null;
    if (active) active.classList.remove('is-lit');
    active = null;
  }

  function spawn() {
    if (!running || active) return;
    const lane = lanes[randInt(0, lanes.length - 1)];
    active = lane;
    lane.classList.add('is-lit');
    lane.classList.remove('is-miss');
    const lifetime = Math.max(430, 880 - score * 14);
    activeTimer = setTimeout(() => {
      if (!running || active !== lane) return;
      lane.classList.remove('is-lit');
      active = null;
      streak = 0;
      paintHud();
    }, lifetime);
  }

  lanes.forEach((lane) => {
    lane.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (!running) return;
      if (lane === active) {
        retireLane();
        score += 1;
        streak += 1;
        best = Math.max(best, streak);
        lane.classList.add('is-hit');
        setTimeout(() => lane.classList.remove('is-hit'), 220);
        shell.scoreEl.classList.add('is-bump');
        setTimeout(() => shell.scoreEl.classList.remove('is-bump'), 220);
        Sfx.pop();
        burstOn(lane, ['✨', '⭐', '💫'], 5);
        paintHud();
        setTimeout(spawn, 110);
      } else {
        lane.classList.add('is-miss');
        setTimeout(() => lane.classList.remove('is-miss'), 220);
        score = Math.max(0, score - 1);
        streak = 0;
        Sfx.error();
        tapHaptic(14);
        paintHud();
      }
    });
  });

  shell.timerEl.textContent = `${DURATION}s`;
  shell.timerBar.style.width = '100%';
  paintHud();
  spawnTimer = setInterval(spawn, 520);
  clock = setInterval(() => {
    if (!running) return;
    remaining = Math.max(0, remaining - 0.1);
    shell.timerEl.textContent = `${Math.ceil(remaining)}s`;
    shell.timerBar.style.width = `${(remaining / DURATION) * 100}%`;
    if (remaining <= 0) finish();
  }, 100);

  function finish() {
    if (!running) return;
    running = false;
    clearInterval(spawnTimer);
    clearInterval(clock);
    retireLane();
    lanes.forEach((lane) => { lane.disabled = true; });
    const coins = Math.min(110, 12 + score * 5);
    const xp = 10 + score * 3;
    showGameResult(shell, {
      kind: 'starlane', score, coins, xp,
      blurb: score >= 24 ? 'A perfect constellation!' : score >= 16 ? 'The sky knows your name.' : score >= 8 ? 'Bright footwork!' : 'The stars got away this time.',
    });
  }

  shell.addCleanup(() => {
    running = false;
    clearInterval(spawnTimer);
    clearInterval(clock);
    retireLane();
  });
}

function openPortalPairGame() {
  const shell = gameOverlayShell('portalmatch');
  const { board } = shell;
  const faces = ['🪐', '🌙', '☄️', '🌍', '✨', '🛰️'];
  const deck = shuffle([...faces, ...faces]);
  board.innerHTML = `<div class="portal-pairs">
      <div class="portal-pair-grid">
        ${deck.map((face, index) => `<button class="portal-pair-card" type="button" data-portal-card="${index}" data-face="${face}" aria-label="World portal card ${index + 1}"><span>✦</span></button>`).join('')}
      </div>
      <p class="tiny muted">Six worlds, twelve portals. Match every pair before the gate closes.</p>
    </div>${gameMiniSprite()}`;
  const cards = [...board.querySelectorAll('[data-portal-card]')];
  const DURATION = 42;
  const timers = new Set();
  let first = null;
  let locked = false;
  let pairs = 0;
  let remaining = DURATION;
  let running = true;

  function later(fn, ms) {
    const id = setTimeout(() => { if (running) fn(); }, ms);
    timers.add(id);
    return id;
  }

  function hide(card) {
    card.classList.remove('is-flipped');
    card.innerHTML = '<span>✦</span>';
  }

  cards.forEach((card) => {
    card.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (!running || locked || card.classList.contains('is-flipped') || card.classList.contains('is-matched')) return;
      card.classList.add('is-flipped');
      card.textContent = card.dataset.face;
      Sfx.tone(540, 0.1, 'sine', 0.035, 0, 30);
      if (!first) {
        first = card;
        return;
      }
      if (first.dataset.face === card.dataset.face) {
        first.classList.add('is-matched');
        card.classList.add('is-matched');
        first = null;
        pairs += 1;
        shell.scoreEl.textContent = pairs;
        shell.scoreEl.classList.add('is-bump');
        setTimeout(() => shell.scoreEl.classList.remove('is-bump'), 220);
        Sfx.pop();
        burstOn(card, ['✨', '🪐', '💫'], 5);
        if (pairs === faces.length) finish(true);
      } else {
        locked = true;
        const a = first;
        const b = card;
        first = null;
        later(() => {
          hide(a);
          hide(b);
          locked = false;
        }, 680);
      }
    });
  });

  const clock = setInterval(() => {
    if (!running) return;
    remaining = Math.max(0, remaining - 0.1);
    shell.timerEl.textContent = `${Math.ceil(remaining)}s`;
    shell.timerBar.style.width = `${(remaining / DURATION) * 100}%`;
    if (remaining <= 0) finish(false);
  }, 100);
  timers.add(clock);

  function finish(won) {
    if (!running) return;
    running = false;
    timers.forEach((id) => { clearTimeout(id); clearInterval(id); });
    cards.forEach((card) => { card.disabled = true; });
    const coins = 10 + pairs * 8;
    const xp = 8 + pairs * 4;
    showGameResult(shell, {
      kind: 'portalmatch', score: pairs, coins, xp,
      blurb: won ? 'Every world found its pair!' : pairs >= 4 ? 'A steady portal memory.' : pairs >= 2 ? 'A few worlds remembered.' : 'The portals shuffled away.',
    });
  }

  shell.addCleanup(() => {
    running = false;
    timers.forEach((id) => { clearTimeout(id); clearInterval(id); });
  });
}

/* The event vigil: the playable half of a Hollow event preset. The live event's
   own motes surface in a nine-light grid; enough of them keeps the badge for
   the day. The shell is themed from the preset rather than GAME_INFO, so the
   Play screen never lists a vigil for an event that is not up. */
function openEventVigilGame(presetKey) {
  const liveKey = (state.world && state.world.eventPreset) || null;
  const key = presetKey || liveKey;
  const preset = key && typeof EVENT_PRESETS !== 'undefined' ? EVENT_PRESETS[key] : null;
  /* The vigil belongs to the sky that is up, so a stale button or an old link
     cannot play a vigil for an event the Hollow is not hosting. */
  if (!preset || liveKey !== preset.key) {
    if (typeof toast === 'function') toast('No event is up — light one in the Hollow sky sheet first.', '✨');
    return null;
  }
  const vig = typeof EVENT_VIGIL !== 'undefined' ? EVENT_VIGIL : { duration: 30, target: 18 };
  const DURATION = Math.max(10, Number(vig.duration) || 30);
  const TARGET = Math.max(1, Number(vig.target) || 18);
  const kind = `vigil-${preset.key}`;
  const shell = gameOverlayShell(kind, {
    icon: preset.icon,
    title: preset.name,
    tag: 'Event vigil',
    desc: `Tap each ${preset.mote} while it glows.`,
    g1: preset.tint,
    g2: preset.tint2,
  });
  const { board } = shell;
  board.innerHTML = `<div class="event-vigil" style="--vigil:${preset.tint};--vigil-2:${preset.tint2}">
      <div class="event-vigil-grid" data-vigil-grid>
        ${Array.from({ length: 9 }, (_, index) => `<button class="vigil-mote" type="button" data-vigil-mote="${index}" aria-label="Vigil light ${index + 1}"><span aria-hidden="true">${preset.mote}</span></button>`).join('')}
      </div>
      <div class="starlane-hud"><span data-vigil-caught>Caught 0 / ${TARGET}</span><span data-vigil-streak>Streak 0</span></div>
      <p class="tiny muted">${esc(preset.vigilBlurb || '')}</p>
    </div>${gameMiniSprite()}`;
  const motes = [...board.querySelectorAll('[data-vigil-mote]')];
  const caughtEl = board.querySelector('[data-vigil-caught]');
  const streakEl = board.querySelector('[data-vigil-streak]');
  let score = 0;
  let streak = 0;
  let remaining = DURATION;
  let running = true;
  let lit = null;
  let litTimer = null;

  function paintHud() {
    shell.scoreEl.textContent = score;
    caughtEl.textContent = `Caught ${score} / ${TARGET}`;
    streakEl.textContent = `Streak ${streak}`;
  }

  function unlight() {
    if (litTimer) clearTimeout(litTimer);
    litTimer = null;
    if (lit) lit.classList.remove('is-lit');
    lit = null;
  }

  function surface() {
    if (!running || lit) return;
    lit = motes[randInt(0, motes.length - 1)];
    lit.classList.add('is-lit');
    lit.classList.remove('is-miss');
    const life = Math.max(520, 960 - score * 16);
    litTimer = setTimeout(() => {
      if (!running || !lit) return;
      lit.classList.remove('is-lit');
      lit = null;
      streak = 0;
      paintHud();
    }, life);
  }

  motes.forEach((mote) => {
    mote.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (!running) return;
      if (mote === lit) {
        unlight();
        score += 1;
        streak += 1;
        mote.classList.add('is-hit');
        setTimeout(() => mote.classList.remove('is-hit'), 220);
        shell.scoreEl.classList.add('is-bump');
        setTimeout(() => shell.scoreEl.classList.remove('is-bump'), 220);
        Sfx.pop();
        burstOn(mote, [preset.mote, '✨'], 4);
        tapHaptic(8);
        paintHud();
        setTimeout(surface, 120);
      } else {
        mote.classList.add('is-miss');
        setTimeout(() => mote.classList.remove('is-miss'), 220);
        score = Math.max(0, score - 1);
        streak = 0;
        Sfx.error();
        paintHud();
      }
    });
  });

  shell.timerEl.textContent = `${DURATION}s`;
  shell.timerBar.style.width = '100%';
  paintHud();
  const spawn = setInterval(surface, 560);
  const clock = setInterval(() => {
    if (!running) return;
    remaining = Math.max(0, remaining - 0.1);
    shell.timerEl.textContent = `${Math.ceil(remaining)}s`;
    shell.timerBar.style.width = `${(remaining / DURATION) * 100}%`;
    if (remaining <= 0) finish();
  }, 100);

  function finish() {
    if (!running) return;
    running = false;
    clearInterval(spawn);
    clearInterval(clock);
    unlight();
    motes.forEach((mote) => { mote.disabled = true; });
    /* The badge is filed by the run, not by opening the game, so quitting early
       cannot keep a vigil. It pays nothing: the run's own coins stand alone. */
    const kept = typeof Actions !== 'undefined' && typeof Actions.recordVigil === 'function'
      ? Actions.recordVigil(preset.key, score)
      : { ok: false, reason: 'missing' };
    const coins = Math.min(150, 14 + score * 6);
    const xp = 12 + score * 4;
    const blurb = kept.ok
      ? (kept.already
        ? `${preset.badge} vigil kept again — today's badge was already filed.`
        : `${preset.badge} vigil kept. The badge is on the shelf.`)
      : score >= TARGET
        ? `${preset.badge} vigil reached, but the event had already ended.`
        : `The vigil needs ${TARGET} motes to be kept — you caught ${score}.`;
    showGameResult(shell, { kind, score, coins, xp, blurb });
  }

  shell.addCleanup(() => {
    running = false;
    clearInterval(spawn);
    clearInterval(clock);
    unlight();
  });
  return { kind, preset: preset.key, target: TARGET };
}

/* The first playable consumer of the world-content layer. The active sprite's
   live tier chooses its canonical weapon, region and boss; the trial keeps that
   context on screen and files the three records when the boss falls. */
function openWeaponTrialGame() {
  const sprite = typeof activeSprite === 'function' ? activeSprite() : null;
  if (!sprite || sprite.stage === 'egg') {
    toast('Hatch a sprite first to enter a weapon trial.', '🥚');
    return;
  }
  const resolved = typeof tierForSprite === 'function' ? tierForSprite(sprite) : null;
  const weapon = resolved && typeof worldRecordFor === 'function' ? worldRecordFor('weapon', resolved.tier) : null;
  const region = resolved && typeof worldRecordFor === 'function' ? worldRecordFor('region', resolved.tier) : null;
  const boss = resolved && typeof worldRecordFor === 'function' ? worldRecordFor('boss', resolved.tier) : null;
  if (!resolved || !weapon || !region || !boss) {
    toast('The trial needs a world record to begin.', '🗺️');
    return;
  }

  const shell = gameOverlayShell('weapontrial');
  const { board } = shell;
  const archetype = resolved.tier === 1000
    ? 'Lantern'
    : String(weapon.profile || '').split(' · ').pop() || 'Blade';
  const heavy = ['Blade', 'Scythe', 'Edge', 'Spear', 'Lance', 'Hammer', 'Repeater', 'Bow'].includes(archetype);
  const arcane = ['Staff', 'Lantern', 'Fan', 'Flute', 'Compass'].includes(archetype);
  const shield = archetype === 'Shield';
  const styleHint = heavy
    ? 'Strike is strongest in this weapon’s hands'
    : arcane
      ? 'Focus feeds the strongest strike from this weapon'
      : shield
        ? 'Guard turns this weapon into a wall'
        : 'Strike and guard answer most trials';
  const MAX_PLAYER = 120;
  const MAX_BOSS = 100;
  const BOSS_HIT = 16;
  let playerHP = MAX_PLAYER;
  let bossHP = MAX_BOSS;
  let guard = 0;
  let focus = 0;
  let running = true;

  board.innerHTML = `<div class="weapon-trial" style="text-align:left">
      <div class="between" style="gap:8px;flex-wrap:wrap">
        <span class="chip">${esc(region.icon || '🗺️')} ${esc(region.name)}</span>
        <span class="chip">Tier ${resolved.tier} · ${esc(archetype)}</span>
      </div>
      <h3 style="margin:10px 0 2px">${esc(weapon.name)}</h3>
      <p class="tiny muted" style="margin:0 0 10px">${esc(weapon.appearance || weapon.lore || 'A weapon with a region to answer to.')}</p>
      <div class="card" style="padding:10px;display:grid;gap:10px">
        <div>
          <div class="between"><strong>${esc(sprite.name)}</strong><span class="tiny" data-wt-player>${playerHP}/${MAX_PLAYER}</span></div>
          <div style="height:8px;border-radius:99px;background:var(--line);overflow:hidden;margin-top:4px"><i data-wt-player-bar style="display:block;height:100%;width:100%;background:var(--good);transition:width .2s"></i></div>
        </div>
        <div>
          <div class="between"><strong>${esc(boss.name)}</strong><span class="tiny" data-wt-boss>${bossHP}/${MAX_BOSS}</span></div>
          <div style="height:8px;border-radius:99px;background:var(--line);overflow:hidden;margin-top:4px"><i data-wt-boss-bar style="display:block;height:100%;width:100%;background:var(--bad);transition:width .2s"></i></div>
        </div>
      </div>
      <div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap">
        <button class="btn btn-primary" type="button" data-wt-action="strike">⚔️ Strike</button>
        <button class="btn" type="button" data-wt-action="focus">✦ Focus</button>
        <button class="btn" type="button" data-wt-action="guard">🛡️ Guard</button>
      </div>
      <p class="tiny" data-wt-log style="min-height:2.4em;margin:8px 0 0">Choose a stance. ${styleHint}; focus feeds the next strike; guard restores a little health.</p>
    </div>`;

  const playerEl = board.querySelector('[data-wt-player]');
  const bossEl = board.querySelector('[data-wt-boss]');
  const playerBar = board.querySelector('[data-wt-player-bar]');
  const bossBar = board.querySelector('[data-wt-boss-bar]');
  const logEl = board.querySelector('[data-wt-log]');

  shell.scoreEl.textContent = '—';
  shell.timerEl.textContent = '—';
  shell.timerBar.style.width = '100%';

  function paint(message) {
    playerEl.textContent = `${playerHP}/${MAX_PLAYER}`;
    bossEl.textContent = `${bossHP}/${MAX_BOSS}`;
    playerBar.style.width = `${(playerHP / MAX_PLAYER) * 100}%`;
    bossBar.style.width = `${(bossHP / MAX_BOSS) * 100}%`;
    if (message) logEl.textContent = message;
  }

  function win() {
    running = false;
    const discovery = typeof Actions !== 'undefined' && typeof Actions.discoverWorldContent === 'function'
      ? Actions.discoverWorldContent([weapon.id, region.id, boss.id])
      : { records: [] };
    const total = typeof state !== 'undefined' && state.worldContent && Array.isArray(state.worldContent.discovered)
      ? state.worldContent.discovered.length : 0;
    const fresh = discovery.records ? discovery.records.length : 0;
    const coins = 40 + Math.min(60, Math.floor(resolved.tier / 15));
    const xp = 30 + Math.min(30, Math.floor(resolved.tier / 30));
    shell.scoreEl.textContent = String(100 + resolved.tier);
    if (typeof Sfx !== 'undefined') Sfx.chime();
    showGameResult(shell, {
      kind: 'weapontrial',
      score: 100 + resolved.tier,
      coins,
      xp,
      blurb: `${weapon.name} carries ${region.name}. ${boss.name} yields the trial.`,
      rewardHtml: `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">
          <span class="chip">⚔️ ${esc(weapon.name)}</span>
          <span class="chip">🗺️ ${esc(region.name)}</span>
          <span class="chip">${fresh ? `+${fresh} discovery` : 'Already charted'} · ${total} total</span>
        </div>`,
    });
  }

  function lose() {
    running = false;
    board.innerHTML = `<div style="text-align:center;padding:16px 8px">
        <div style="font-size:2.4rem">🛡️</div>
        <h3 style="margin:6px 0">The trial holds.</h3>
        <p class="tiny muted">${esc(boss.name)} keeps ${esc(region.name)} tonight. No discovery was filed.</p>
        <div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap">
          <button class="btn btn-primary" type="button" data-wt-retry>Try again</button>
          <button class="btn" type="button" data-quit>Leave</button>
        </div>
      </div>`;
    board.querySelector('[data-wt-retry]').addEventListener('click', () => {
      shell.close();
      openWeaponTrialGame();
    });
    board.querySelector('[data-quit]').addEventListener('click', () => shell.close());
  }

  function act(kind) {
    if (!running) return;
    let dealt = 0;
    if (kind === 'strike') {
      dealt = 20 + (heavy ? 6 : 0) + focus * 8;
      focus = 0;
    } else if (kind === 'focus') {
      dealt = 10 + (arcane ? 7 : 2);
      focus = Math.min(3, focus + 1);
    } else if (kind === 'guard') {
      playerHP = Math.min(MAX_PLAYER, playerHP + 6);
      guard = shield ? 18 : 14;
    } else {
      return;
    }
    bossHP = Math.max(0, bossHP - dealt);
    if (bossHP <= 0) {
      paint(`${boss.name} falls. The trial is answered.`);
      win();
      return;
    }
    const incoming = Math.max(0, BOSS_HIT - guard);
    guard = 0;
    playerHP = Math.max(0, playerHP - incoming);
    if (playerHP <= 0) {
      paint(`${boss.name} answers. The trial holds.`);
      lose();
      return;
    }
    const note = kind === 'guard'
      ? `You set your guard and recover 6. ${boss.name} hits for ${incoming}.`
      : kind === 'focus'
        ? `You gather focus (${focus}/3). ${boss.name} hits for ${incoming}.`
        : `You strike for ${dealt}. ${boss.name} hits for ${incoming}.`;
    paint(note);
  }

  board.querySelectorAll('[data-wt-action]').forEach((button) => {
    button.addEventListener('click', () => act(button.dataset.wtAction));
  });
  shell.addCleanup(() => { running = false; });
  return { kind: 'weapontrial', tier: resolved.tier, weapon: weapon.id, region: region.id, boss: boss.id };
}
