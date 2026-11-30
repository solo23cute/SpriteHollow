/* Keeper HUD and sheet.

   The top bar owns the small level readout; the sheet owns the permanent
   details, stat allocation and milestone claims. Both read the same derived
   progress helper from state.js, so the HUD and the sheet can never disagree. */

let keeperFxSeen = null;

function keeperLevelUpMarkup(from, to, title) {
  return `<div class="keeper-fx-title">LEVEL UP!</div>
    <div class="keeper-fx-level">Lv ${Math.max(1, from)} <span>→</span> ${to}</div>
    <div class="keeper-fx-sub">${esc(title || 'Hollow Keeper')}</div>`;
}

function showKeeperLevelUp(from, to, title) {
  if (typeof document === 'undefined' || !document.body) return;
  const old = document.querySelector('[data-keeper-levelup]');
  if (old) old.remove();
  const el = document.createElement('div');
  el.className = 'keeper-levelup';
  el.setAttribute('data-keeper-levelup', '');
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.innerHTML = keeperLevelUpMarkup(from, to, title);
  document.body.appendChild(el);
  if (typeof Sfx !== 'undefined' && typeof Sfx.win === 'function') Sfx.win();
  setTimeout(() => {
    el.classList.add('is-out');
    setTimeout(() => el.remove(), 420);
  }, 1900);
}

function updateKeeperHud(detail = {}) {
  if (typeof keeperProgress !== 'function' || typeof state === 'undefined' || !state.longGame) return;
  const progress = keeperProgress();
  const bonus = progress.bonus || { xp: 0, coins: 0 };
  const pill = document.querySelector('[data-keeper-pill]');
  const levelEl = document.querySelector('[data-keeper-level]');
  const fill = document.querySelector('[data-keeper-fill]');
  const titleEl = document.querySelector('[data-keeper-title]');
  if (levelEl) levelEl.textContent = progress.level.toLocaleString();
  if (fill) fill.style.width = `${Math.round(progress.progress * 100)}%`;
  if (titleEl) titleEl.textContent = progress.title.title;
  if (pill) {
    pill.setAttribute('aria-label', `Keeper level ${progress.level}, ${Math.round(progress.progress * 100)} percent to next level. Open Keeper details.`);
    pill.title = `${progress.title.title} · ${progress.xp.toLocaleString()} / ${progress.need.toLocaleString()} XP · +${Math.round(bonus.xp * 100)}% XP · +${Math.round(bonus.coins * 100)}% coins`;
  }
  const keeper = state.longGame.keeper;
  if (!keeper || !keeper.lastLevelAt) {
    keeperFxSeen = keeper ? keeper.lastLevelAt || 0 : null;
    return;
  }
  if (keeperFxSeen === null) {
    keeperFxSeen = keeper.lastLevelAt;
    return;
  }
  if (keeper.lastLevelAt !== keeperFxSeen) {
    keeperFxSeen = keeper.lastLevelAt;
    const gain = Math.max(1, Number(keeper.lastLevelGain) || 1);
    showKeeperLevelUp(progress.level - gain + 1, progress.level, progress.title.title);
  }
}

function keeperMilestoneChip(row, claimed) {
  const points = row.statPoints ? ` · +${row.statPoints} stat point${row.statPoints === 1 ? '' : 's'}` : '';
  const drops = row.drops ? ` · +${row.drops} ${longGameItem(row.item)?.name || 'keepsakes'}` : '';
  return `<div class="keeper-milestone ${claimed ? 'is-claimed' : ''}">
    <span class="keeper-ms-icon">${row.icon}</span>
    <span class="keeper-ms-copy"><b>Level ${row.level.toLocaleString()} · ${esc(row.title)}</b><span>${claimed ? 'Claimed' : `+${row.coins.toLocaleString()} coins${points}${drops} · ${esc(row.cosmetic)}`}</span></span>
    <span class="chip">${claimed ? '✓' : `Lv ${row.level.toLocaleString()}`}</span>
  </div>`;
}

function keeperSheetBody() {
  if (typeof keeperProgress !== 'function') return '';
  const keeper = state.longGame.keeper;
  const progress = keeperProgress(keeper);
  const bonus = progress.bonus || { xp: 0, coins: 0 };
  const stats = keeperStats(keeper);
  const available = progress.statPoints;
  const unclaimed = keeperUnclaimedMilestones(progress.level, keeper.claims);
  const statRows = KEEPER_STAT_KEYS.map((key) => {
    const meta = KEEPER_STAT_LABELS[key];
    return `<div class="keeper-stat">
      <span class="keeper-stat-icon">${meta.icon}</span>
      <span class="keeper-stat-copy"><b>${meta.name}</b><span>${stats[key].toLocaleString()} · ${esc(meta.note)}</span></span>
      <button class="btn btn-soft btn-sm" data-keeper-alloc="${key}" ${available ? '' : 'disabled'}>+1</button>
    </div>`;
  }).join('');
  const milestones = KEEPER_MILESTONES.map((row) => keeperMilestoneChip(row, keeper.claims.includes(row.level))).join('');
  return `<div class="keeper-head">
      <div class="keeper-badge">${esc(progress.title.icon)}</div>
      <div class="keeper-head-copy"><span class="tiny muted">${esc(progress.title.title)}</span><b>Keeper Level ${progress.level.toLocaleString()}</b><span class="tiny muted">${progress.totalXp.toLocaleString()} total XP earned</span></div>
    </div>
    <div class="bar keeper-big-bar"><i style="width:${Math.round(progress.progress * 100)}%"></i></div>
    <div class="between tiny muted keeper-xp-line" style="margin-top:5px"><span>${progress.xp.toLocaleString()} XP this level</span><span>${progress.need.toLocaleString()} XP to next</span></div>
    ${(() => {
      const top = (typeof state !== 'undefined' && Array.isArray(state.sprites) ? state.sprites : [])
        .filter((sprite) => sprite && sprite.stage !== 'egg')
        .reduce((best, sprite) => (best && Number(best.level) >= Number(sprite.level) ? best : sprite), null);
      return top ? `<p class="tiny muted keeper-pair-line">Strongest puffle · <b style="color:var(--gold)">Lv ${Number(top.level || 1).toLocaleString()}</b> · ${esc(displayName(top))}</p>` : '';
    })()}
    <div class="keeper-reward-note">This is your player level. Every level raises Health, Damage, Mana and Stamina. Every 5 levels grants a stat point. Levels never stop.</div>
    <div class="keeper-reward-note">Keeper bonuses: <b>+${Math.round(bonus.xp * 100)}% sprite XP</b> · <b>+${Math.round(bonus.coins * 100)}% activity coins</b> from games, trails, sports, tasks and services. Both bonuses cap at +100%.</div>
    <div class="between" style="margin:12px 0 6px"><b>Stat points</b><span class="chip">${available} available</span></div>
    <div class="keeper-stats">${statRows}</div>
    ${unclaimed.length ? `<button class="btn btn-gold btn-block" data-keeper-claim style="margin-top:10px">🏅 Claim ${unclaimed.length} milestone${unclaimed.length === 1 ? '' : 's'}</button>` : ''}
    <div class="section-title keeper-milestone-head" style="margin-top:14px"><h2>Milestones</h2><span>every 5 · 10 · 25 · 50 · 500,000</span></div>
    <div class="keeper-milestones">${milestones}</div>
    <p class="tiny muted" style="margin:10px 0 0;line-height:1.5">XP comes from every game, walk, sport and care action, plus enemies, bosses, quests, exploration, achievements and secrets. Milestones pay coins, keepsakes, stat points, titles and cosmetic badges.</p>`;
}

function wireKeeperSheet(overlay) {
  const root = overlay.querySelector('[data-keeper-sheet]');
  if (!root || root.dataset.keeperWired) return;
  root.dataset.keeperWired = '1';
  const repaint = () => { root.innerHTML = keeperSheetBody(); bind(); };
  const bind = () => {
    root.querySelector('[data-keeper-claim]')?.addEventListener('click', (event) => {
      event.stopPropagation();
      const res = Actions.claimKeeperMilestones();
      if (!res.ok) { toast('No Keeper milestone is ready yet.', '🏅'); return; }
      toast(`🏅 ${res.title} unlocked · +${res.points} stat point${res.points === 1 ? '' : 's'}`, '🏅');
      if (typeof Sfx !== 'undefined' && Sfx.chime) Sfx.chime();
      repaint();
      updateKeeperHud();
      if (typeof App !== 'undefined' && App.refresh) App.refresh();
    });
    root.querySelectorAll('[data-keeper-alloc]').forEach((button) => {
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        const res = Actions.allocateKeeperStat(button.dataset.keeperAlloc, 1);
        if (!res.ok) { toast('No stat points available.', '✨'); return; }
        if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
        repaint();
        updateKeeperHud();
      });
    });
  };
  bind();
}

function openKeeperSheet() {
  const { close } = openSheet({
    title: '🏅 Keeper progression',
    sub: 'Your player level: permanent account XP, no level cap, no reset, and every mode feeds the same track.',
    body: `<div data-keeper-sheet>${keeperSheetBody()}</div>
      <button class="btn btn-soft btn-block" type="button" data-sheet-back style="margin-top:12px">‹ Back to the Hollow</button>`,
    onMount: (overlay) => {
      wireKeeperSheet(overlay);
      overlay.querySelector('[data-sheet-back]')?.addEventListener('click', () => {
        if (typeof Sfx !== 'undefined' && Sfx.click) Sfx.click();
        close();
      });
    },
  });
}
