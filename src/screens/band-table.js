/* The Band Table is the playable face of the tier ladder. It fields the
   strongest grown creature against a band's raid or local ranked rival, keeps
   the result in the save, and shows exactly what raises the next rung. */

function bandTableFighter() {
  const now = Date.now();
  const rows = (Array.isArray(state.sprites) ? state.sprites : [])
    .filter((sprite) => sprite && sprite.stage !== 'egg' && !sprite.retired)
    .map((sprite) => ({ sprite, info: tierForSprite(sprite, now, typeof ascensionPathFor === 'function' ? ascensionPathFor(sprite.id) : null) }))
    .filter((row) => row.info);
  rows.sort((a, b) => b.info.tier - a.info.tier);
  return rows[0] || null;
}

function bandTableTrialCardHTML(trial, entry, highest) {
  const unlocked = highest >= trial.from;
  const raidCleared = entry.raidWins > 0;
  const rating = entry.pvpRating;
  return `<div class="card" style="padding:11px;margin-top:8px;border-left:4px solid ${trial.accent};${unlocked ? '' : 'opacity:.62'}">
    <div style="display:flex;gap:8px;align-items:flex-start">
      <span style="font-size:23px">${trial.icon}</span>
      <div style="flex:1;min-width:0">
        <b class="tiny" style="display:block">${esc(trial.name)} <span class="muted">· T${trial.from}–${trial.to}</span></b>
        <span class="tiny muted">${esc(trial.mechanic)}</span>
      </div>
      ${raidCleared ? '<span class="chip tiny" style="background:#dcfce7;color:#166534">✓ cleared</span>' : ''}
    </div>
    <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:7px">
      <span class="chip tiny">🐉 ${esc(trial.boss)}</span>
      <span class="chip tiny">🤝 ${esc(trial.rival)}</span>
      <span class="chip tiny">⚔️ PvP ${rating}</span>
      ${raidCleared ? `<span class="chip tiny">🏅 best ${entry.raidBest.toLocaleString()}</span>` : ''}
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
      <button class="btn btn-primary" type="button" data-band-trial="${trial.key}" data-band-mode="raid" ${unlocked ? '' : 'disabled'}>⚔️ Raid</button>
      <button class="btn" type="button" data-band-trial="${trial.key}" data-band-mode="pvp" ${unlocked ? '' : 'disabled'}>🤝 Ranked duel</button>
      ${unlocked ? '' : `<span class="tiny muted" style="align-self:center">Reach T${trial.from} to enter</span>`}
    </div>
  </div>`;
}

function bandTableNextRungHTML() {
  const active = typeof activeSprite === 'function' ? activeSprite() : null;
  if (!active) return '<p class="tiny muted">Hatch a creature to see its next rung.</p>';
  const path = typeof ascensionPathFor === 'function' ? ascensionPathFor(active.id) : null;
  const info = tierForSprite(active, Date.now(), path);
  const next = typeof bandTableNextRung === 'function' ? bandTableNextRung(active, Date.now(), path) : null;
  if (!info || !next) return '<p class="tiny muted">The ladder has no rung for this creature yet.</p>';
  const same = next.tier === next.current || next.tier === null;
  return `<div class="card" style="padding:11px;margin-top:8px;border-left:4px solid ${info.rank.band.accent}">
    <div class="between" style="gap:8px;flex-wrap:wrap">
      <b class="tiny">${esc(displayName(active))}</b>
      <span class="chip tiny" style="border-color:${info.rank.band.accent}">T${info.tier} · ${esc(info.rank.label)}</span>
    </div>
    <div style="height:7px;border-radius:99px;background:var(--line);overflow:hidden;margin-top:7px"><i style="display:block;height:100%;width:${Math.max(2, Math.min(100, Math.round(((info.tier - info.rank.band.from + 1) / (info.rank.band.to - info.rank.band.from + 1)) * 100)))}%;background:${info.rank.band.accent}"></i></div>
    <div class="tiny" style="margin-top:6px"><span class="muted">${same ? 'At the rung · ' : `Next rung · T${next.tier} · `}</span><b>${esc(next.label)}</b><span class="muted"> — ${esc(next.need)}</span></div>
  </div>`;
}

function bandTableSealHTML() {
  const rows = bandTableSealRows(state, Date.now());
  return rows.map((row) => {
    const action = row.claimed
      ? '<span class="chip tiny" style="background:#dcfce7;color:#166534">✓ sealed</span>'
      : row.ready
        ? `<button class="btn btn-gold" type="button" data-band-seal="${row.key}">Claim ${esc(row.seal)}</button>`
        : `<span class="chip tiny">🔒 T${row.from}</span>`;
    return `<div style="display:flex;gap:8px;align-items:center;padding:5px 0;border-bottom:1px solid var(--line)">
      <span style="font-size:16px">${row.icon}</span>
      <div style="flex:1;min-width:0"><b class="tiny" style="display:block">${esc(row.seal)}</b><span class="tiny muted">${esc(row.name)} · ${row.claimed ? 'kept' : `reward ${row.sealCoins} coins`}</span></div>
      ${action}
    </div>`;
  }).join('');
}

function bandTableCindralithHTML(vigil) {
  const check = (row) => row.met ? '✓' : '○';
  const color = (row) => row.met ? 'var(--good)' : 'var(--muted)';
  return `<div class="card" style="padding:13px;margin-top:8px;border:1px solid ${vigil.claimed ? '#ff9f43' : 'var(--line)'};background:${vigil.claimed ? 'linear-gradient(135deg,rgba(255,159,67,.13),transparent)' : ''}">
    <div style="display:flex;gap:10px;align-items:flex-start">
      <span style="font-size:30px;line-height:1">🔥</span>
      <div style="flex:1;min-width:0">
        <b style="display:block">${esc(BAND_TABLE_VIGIL.name)}</b>
        <span class="tiny muted">${esc(BAND_TABLE_VIGIL.blurb)}</span>
      </div>
      <span class="chip tiny" style="border-color:${TIER_BANDS_BY_KEY.origin.accent}">Tier 745</span>
    </div>
    <div style="margin-top:8px">${vigil.requirements.map((row) => `<div class="tiny" style="display:flex;gap:7px;padding:2px 0"><span style="color:${color(row)}">${check(row)}</span><span style="flex:1">${esc(row.label)}</span><span class="muted">${esc(row.detail)}</span></div>`).join('')}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:9px">
      ${vigil.claimed
        ? '<button class="btn btn-primary" type="button" data-cindralith-view>🔥 Visit Cindralith</button>'
        : `<button class="btn btn-gold" type="button" data-cindralith-claim ${vigil.ready ? '' : 'disabled'}>${vigil.ready ? '🔥 Answer the vigil' : 'The vigil is not ready'}</button>`}
      <span class="chip tiny">${vigil.table.seals.length} seal${vigil.table.seals.length === 1 ? '' : 's'} kept</span>
    </div>
    ${vigil.claimed ? '' : '<p class="tiny muted" style="margin-top:7px">The Last Lantern answers a Hollow that has reached the Creator band, cleared its raid, and kept three band seals.</p>'}
  </div>`;
}

function bandTableBodyHTML() {
  const now = Date.now();
  const active = typeof activeSprite === 'function' ? activeSprite() : null;
  const activePath = active && typeof ascensionPathFor === 'function' ? ascensionPathFor(active.id) : null;
  const activeInfo = active ? tierForSprite(active, now, activePath) : null;
  const vigil = bandTableCindralithStatus(state, now);
  const table = vigil.table;
  const fighter = bandTableFighter();
  const trials = bandTableTrialList();
  const weekly = typeof bandTableWeeklyModifier === 'function' ? bandTableWeeklyModifier(now) : null;
  return `<div class="biome-summary">
      <span class="chip">🐉 ${table.seals.length}/${trials.length} seals</span>
      <span class="chip">📈 highest T${vigil.highest}</span>
      ${activeInfo ? `<span class="chip">👤 ${esc(displayName(active))} · T${activeInfo.tier}</span>` : '<span class="chip">🥚 no active creature</span>'}
      ${weekly ? `<span class="chip" title="${esc(weekly.blurb)}">${weekly.icon} ${esc(weekly.name)}</span>` : ''}
    </div>
    ${weekly ? `<p class="tiny muted" style="margin:7px 0 0">${weekly.icon} <b>${esc(weekly.name)}</b> · ${esc(weekly.blurb)}</p>` : ''}
    <p class="tiny muted" style="margin:8px 0 0">The table fields your strongest grown creature, not necessarily the one following you. Rival duels are local: a deterministic ladder, no network.</p>
    ${bandTableNextRungHTML()}
    ${bandTableCindralithHTML(vigil)}
    <div class="section-title" style="margin-top:14px"><h2>Band trials</h2><span>${trials.length} bands</span></div>
    ${trials.map((trial) => bandTableTrialCardHTML(trial, table.trials[trial.key], vigil.highest)).join('')}
    <div class="section-title" style="margin-top:14px"><h2>Band seals</h2><span>one claim each</span></div>
    <div class="card" style="padding:10px;margin-top:8px">${bandTableSealHTML()}</div>
    ${fighter ? `<p class="tiny muted" style="margin-top:9px">Trial champion · ${esc(displayName(fighter.sprite))} · T${fighter.info.tier} · ${esc(fighter.info.rank.label)}</p>` : '<p class="tiny muted" style="margin-top:9px">No grown creature can answer a trial yet.</p>'}`;
}

function openBandTable() {
  let repaint = () => {};
  const sheet = openSheet({
    key: 'band-table',
    title: '🐉 The Band Table',
    sub: 'Stand in a band, answer its trial, and make the ladder move.',
    body: `<div data-band-body>${bandTableBodyHTML()}</div>`,
    onMount: (root, close) => {
      const bodyEl = root.querySelector('[data-band-body]');
      repaint = () => { if (bodyEl) bodyEl.innerHTML = bandTableBodyHTML(); };
      bodyEl.addEventListener('click', (event) => {
        const target = event.target;
        if (!target || typeof target.closest !== 'function') return;
        const trialButton = target.closest('[data-band-trial]');
        if (trialButton) {
          if (trialButton.disabled) return;
          openBandTrialGame(trialButton.dataset.bandTrial, trialButton.dataset.bandMode, repaint);
          return;
        }
        const sealButton = target.closest('[data-band-seal]');
        if (sealButton) {
          const result = Actions.claimBandSeal(sealButton.dataset.bandSeal);
          if (!result.ok) toast(result.reason === 'locked' ? `That seal needs a Tier ${result.need} creature.` : 'That seal is already kept.', '🔒');
          repaint();
          return;
        }
        const claimButton = target.closest('[data-cindralith-claim]');
        if (claimButton) {
          const result = Actions.claimCindralith();
          if (!result.ok) {
            toast(result.reason === 'requirements' ? `The vigil still needs: ${result.missing.join(', ')}.` : 'Cindralith is already home.', '🔥');
            repaint();
            return;
          }
          close();
          setTimeout(() => openCindralithReveal(result.sprite), 80);
          return;
        }
        const viewButton = target.closest('[data-cindralith-view]');
        if (viewButton) {
          const sprite = state.sprites.find((row) => row && row.cindralith);
          if (sprite) openCindralithReveal(sprite);
          else toast('Cindralith is marked as claimed, but the sprite is missing from this save.', '🔥');
        }
      });
    },
  });
  return sheet;
}

function openBandTrialGame(bandKey, mode, after) {
  const trial = typeof bandTrialFor === 'function' ? bandTrialFor(bandKey) : null;
  if (!trial) return null;
  const fighter = bandTableFighter();
  if (!fighter) {
    toast('Hatch a grown creature before entering a band trial.', '🥚');
    return null;
  }
  const resolved = fighter.info;
  if (resolved.tier < trial.from) {
    toast(`${trial.name} opens at Tier ${trial.from}. ${displayName(fighter.sprite)} is T${resolved.tier}.`, '🔒');
    return null;
  }
  const pvp = mode === 'pvp';
  const table = bandTableState();
  const entry = table.trials[trial.key];
  const weekly = typeof bandTableWeeklyModifier === 'function' ? bandTableWeeklyModifier(Date.now()) : null;
  const maxPlayer = 120;
  const maxEnemy = pvp ? trial.pvpHp : trial.raidHp;
  const power = (1 + Math.min(0.55, resolved.tier / 900)) * (weekly && weekly.damage ? weekly.damage : 1);
  const focusCap = weekly && weekly.focusCap ? weekly.focusCap : 3;
  const guardHeal = 8 + (weekly && weekly.guardHeal ? weekly.guardHeal : 0);
  const guardValue = 14 + (weekly && weekly.guard ? weekly.guard : 0);
  const incomingScale = weekly && weekly.incoming ? weekly.incoming : 1;
  const index = Math.max(0, bandTableTrialList().findIndex((row) => row.key === trial.key));
  let playerHP = maxPlayer;
  let enemyHP = maxEnemy;
  let focus = 0;
  let guard = 0;
  let round = 0;
  let running = true;
  const enemyName = pvp ? trial.rival : trial.boss;

  const shell = gameOverlayShell('bandtrial', {
    title: `${trial.name} · ${pvp ? 'Ranked Duel' : 'Raid'}`,
    icon: pvp ? '🤝' : '🐉',
    tag: `${pvp ? `Local ladder · ${entry.pvpRating}` : `Band raid · T${trial.from}`}${weekly ? ` · ${weekly.icon} ${weekly.name}` : ''}`,
    desc: trial.mechanic,
    g1: trial.accent,
    g2: pvp ? 'var(--accent)' : '#ff5e8a',
  });
  const { board } = shell;
  board.innerHTML = `<div style="text-align:left">
      <div class="between" style="gap:8px;flex-wrap:wrap">
        <span class="chip">${trial.icon} ${esc(trial.name)}</span>
        <span class="chip">${pvp ? '🤝 Ranked' : '🐉 Raid'} · T${trial.from}</span>
        ${weekly ? `<span class="chip" title="${esc(weekly.blurb)}">${weekly.icon} ${esc(weekly.name)}</span>` : ''}
      </div>
      <p class="tiny muted" style="margin:7px 0 10px">${esc(trial.mechanic)}</p>
      <div class="card" style="padding:10px;display:grid;gap:10px">
        <div>
          <div class="between"><strong>${esc(displayName(fighter.sprite))}</strong><span class="tiny" data-bt-player>${playerHP}/${maxPlayer}</span></div>
          <div role="progressbar" aria-label="${esc(displayName(fighter.sprite))} health" aria-valuemin="0" aria-valuemax="${maxPlayer}" aria-valuenow="${playerHP}" data-bt-player-track style="height:8px;border-radius:99px;background:var(--line);overflow:hidden;margin-top:4px"><i data-bt-player-bar style="display:block;height:100%;width:100%;background:var(--good);transition:width .2s"></i></div>
        </div>
        <div>
          <div class="between"><strong>${esc(enemyName)}</strong><span class="tiny" data-bt-enemy>${enemyHP}/${maxEnemy}</span></div>
          <div role="progressbar" aria-label="${esc(enemyName)} health" aria-valuemin="0" aria-valuemax="${maxEnemy}" aria-valuenow="${enemyHP}" data-bt-enemy-track style="height:8px;border-radius:99px;background:var(--line);overflow:hidden;margin-top:4px"><i data-bt-enemy-bar style="display:block;height:100%;width:100%;background:var(--bad);transition:width .2s"></i></div>
        </div>
      </div>
      <div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap">
        <button class="btn btn-primary" type="button" data-bt-action="strike" aria-keyshortcuts="1">⚔️ Strike <span class="tiny muted">1</span></button>
        <button class="btn" type="button" data-bt-action="focus" aria-keyshortcuts="2">✦ Focus <span class="tiny muted">2</span></button>
        <button class="btn" type="button" data-bt-action="guard" aria-keyshortcuts="3">🛡️ Guard <span class="tiny muted">3</span></button>
      </div>
      <p class="tiny" data-bt-log role="status" aria-live="polite" aria-atomic="true" style="min-height:2.4em;margin:8px 0 0">Choose a stance. Focus feeds the next strike; guard softens the answer and restores a little health. Keys 1, 2 and 3 work too.</p>
    </div>`;
  const playerEl = board.querySelector('[data-bt-player]');
  const enemyEl = board.querySelector('[data-bt-enemy]');
  const playerBar = board.querySelector('[data-bt-player-bar]');
  const enemyBar = board.querySelector('[data-bt-enemy-bar]');
  const playerTrack = board.querySelector('[data-bt-player-track]');
  const enemyTrack = board.querySelector('[data-bt-enemy-track]');
  const logEl = board.querySelector('[data-bt-log]');
  shell.scoreEl.textContent = `T${resolved.tier}`;
  shell.timerEl.textContent = '—';
  shell.timerBar.style.width = '100%';

  function paint(message) {
    playerEl.textContent = `${Math.max(0, playerHP)}/${maxPlayer}`;
    enemyEl.textContent = `${Math.max(0, enemyHP)}/${maxEnemy}`;
    playerBar.style.width = `${Math.max(0, playerHP / maxPlayer) * 100}%`;
    enemyBar.style.width = `${Math.max(0, enemyHP / maxEnemy) * 100}%`;
    if (playerTrack) playerTrack.setAttribute('aria-valuenow', String(Math.max(0, playerHP)));
    if (enemyTrack) enemyTrack.setAttribute('aria-valuenow', String(Math.max(0, enemyHP)));
    if (message) logEl.textContent = message;
  }

  function result(win) {
    running = false;
    const score = win ? 100 + trial.from + Math.round(playerHP) + round * 8 : 0;
    const first = !pvp && entry.raidWins === 0;
    const coinBoost = weekly && weekly.coins ? weekly.coins : 1;
    const coinPreview = pvp
      ? (win ? Math.round(trial.rewardCoins * coinBoost) : 0)
      : Math.round((first ? trial.rewardCoins * 2 : trial.rewardCoins) * coinBoost);
    const previewRating = pvp
      ? Math.max(BAND_TABLE_MIN_RATING, Math.min(BAND_TABLE_MAX_RATING, entry.pvpRating + (win ? 24 : -12)))
      : entry.pvpRating;
    shell.scoreEl.textContent = score ? score.toLocaleString() : '—';
    showGameResult(shell, {
      kind: 'bandtrial',
      score,
      coins: 0,
      xp: 0,
      blurb: win
        ? (pvp ? `${trial.rival} yields the mat. The ladder moves.` : `${trial.boss} yields the band. ${first ? 'First clear.' : 'The seal remembers.'}`)
        : (pvp ? `${trial.rival} keeps the rating tonight.` : `${trial.boss} keeps the band tonight.`),
      rewardHtml: `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">
          ${win ? `<span class="chip">🪙 +${coinPreview} coins</span>` : '<span class="chip">No coin payout</span>'}
          ${pvp ? `<span class="chip">🤝 PvP ${previewRating}${win ? ' (+24)' : ' (−12)'}</span>` : `<span class="chip">🐉 ${entry.raidWins + (win ? 1 : 0)} clear${entry.raidWins + (win ? 1 : 0) === 1 ? '' : 's'}</span>`}
          ${win && !pvp ? `<span class="chip">🏅 ${score.toLocaleString()} trial score</span>` : ''}
          ${first && win ? '<span class="chip" style="background:#fef3c7;color:#92400e">✨ first-clear double</span>' : ''}
          ${weekly ? `<span class="chip" title="${esc(weekly.blurb)}">${weekly.icon} ${esc(weekly.name)}</span>` : ''}
        </div>`,
      collect: () => {
        const result_ = Actions.recordBandTrial(trial.key, mode, score, win);
        if (typeof after === 'function') after();
        return result_;
      },
    });
    /* A loss should reset the stance, not the whole trip through the table.
       Retry records the loss first, so a rival rating cannot be dodged by
       closing the result card. */
    if (!win) {
      const collect = shell.wrap.querySelector('.game-result [data-collect]');
      if (collect) {
        let retried = false;
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'btn btn-soft btn-block';
        retry.style.marginTop = '8px';
        retry.textContent = '↻ Try again';
        retry.addEventListener('click', () => {
          if (retried) return;
          retried = true;
          Actions.recordBandTrial(trial.key, mode, score, false);
          if (typeof after === 'function') after();
          shell.close();
          setTimeout(() => openBandTrialGame(trial.key, mode, after), 60);
        });
        collect.insertAdjacentElement('afterend', retry);
      }
    }
  }

  function act(kind) {
    if (!running) return;
    let dealt = 0;
    let note = '';
    if (kind === 'strike') {
      dealt = Math.round((16 + index * 1.2 + focus * 11) * power);
      note = `You strike for ${dealt}.`;
      focus = 0;
    } else if (kind === 'focus') {
      dealt = Math.round(7 * power);
      focus = Math.min(focusCap, focus + 1);
      note = `You gather focus (${focus}/${focusCap}) and chip for ${dealt}.`;
    } else if (kind === 'guard') {
      playerHP = Math.min(maxPlayer, playerHP + guardHeal);
      guard = guardValue;
      note = `You set your guard and recover ${guardHeal}.`;
    } else {
      return;
    }
    round += 1;
    enemyHP = Math.max(0, enemyHP - dealt);
    if (enemyHP <= 0) {
      paint(`${enemyName} yields.`);
      result(true);
      return;
    }
    const heavy = round % 4 === 0 ? 5 : 0;
    const incoming = Math.max(3, Math.round(((11 + index * 1.7 + heavy) * incomingScale) - guard));
    guard = 0;
    playerHP = Math.max(0, playerHP - incoming);
    if (playerHP <= 0) {
      paint(`${enemyName} answers for ${incoming}. The trial holds.`);
      result(false);
      return;
    }
    paint(`${note} ${enemyName} answers for ${incoming}.`);
  }

  board.querySelectorAll('[data-bt-action]').forEach((button) => {
    button.addEventListener('click', () => act(button.dataset.btAction));
  });
  const onKey = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const kind = { '1': 'strike', '2': 'focus', '3': 'guard' }[event.key];
    if (!kind) return;
    event.preventDefault();
    act(kind);
  };
  shell.wrap.setAttribute('tabindex', '-1');
  shell.wrap.addEventListener('keydown', onKey);
  shell.addCleanup(() => {
    running = false;
    shell.wrap.removeEventListener('keydown', onKey);
  });
  const firstStance = board.querySelector('[data-bt-action]');
  if (firstStance && typeof firstStance.focus === 'function') {
    try { firstStance.focus({ preventScroll: true }); } catch (err) { /* focus is optional */ }
  }
  return { kind: 'bandtrial', band: trial.key, mode, tier: resolved.tier, sprite: fighter.sprite.id };
}

function openCindralithReveal(sprite) {
  if (!sprite) return;
  const now = Date.now();
  const info = tierForSprite(sprite, now, typeof ascensionPathFor === 'function' ? ascensionPathFor(sprite.id) : null);
  const rank = info ? info.rank : tierRank(745);
  const abilities = TIER_CREATURE.passives.slice(0, 3).map((row) => `<div class="tiny" style="padding:2px 0"><b>${esc(row.name)}</b><span class="muted" style="display:block">${esc(row.blurb)}</span></div>`).join('');
  openSheet({
    key: 'cindralith-reveal',
    title: '🔥 Cindralith has chosen the Hollow',
    sub: 'The Last Lantern of the Origin does not hatch. It arrives because the Hollow earned a keeper.',
    body: `<div style="text-align:center;padding:4px 0 8px">
        <div style="width:min(210px,62vw);margin:0 auto">${typeof spriteSVG === 'function' ? spriteSVG(sprite, { expr: 'happy' }) : '<div style="font-size:78px">🔥</div>'}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:8px">
          <span class="chip" style="border-color:${rank.band.accent}">📜 Tier ${rank.tier} · ${esc(rank.label)}</span>
          <span class="chip">🔥 Ancient</span>
          <span class="chip">♾️ Eternal</span>
        </div>
      </div>
      <p class="tiny">${esc(TIER_CREATURE.origin)}</p>
      <div class="card" style="padding:11px;margin-top:9px">
        <b class="tiny" style="display:block">Why it came</b>
        <span class="tiny muted">You reached the Creator band, cleared its raid, and kept three band seals. Cindralith stays as a unique tier 745 creature; its bond is already 100.</span>
      </div>
      <div class="section-title" style="margin-top:11px"><h2>Passives</h2><span>three of eight</span></div>
      ${abilities}
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px">
        <button class="btn btn-primary" type="button" data-cindralith-ladder>📜 Open the ladder</button>
        <button class="btn" type="button" data-cindralith-close>Stay with it</button>
      </div>`,
    onMount: (root, close) => {
      root.querySelector('[data-cindralith-ladder]')?.addEventListener('click', () => {
        close();
        if (typeof openTierLadder === 'function') setTimeout(() => openTierLadder(sprite.id), 40);
      });
      root.querySelector('[data-cindralith-close]')?.addEventListener('click', close);
    },
  });
}

if (typeof window !== 'undefined') {
  window.openBandTable = openBandTable;
  window.openBandTrialGame = openBandTrialGame;
  window.openCindralithReveal = openCindralithReveal;
}
