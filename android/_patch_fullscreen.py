import io
import re
import sys

STYLES_HOLLOW = 'styles-hollow-home.css'


def load(path):
    return io.open(path, encoding='utf-8').read()


def save(path, text):
    io.open(path, 'w', encoding='utf-8', newline='').write(text)


def replace(path, pairs):
    text = load(path)
    for old, new in pairs:
        if old not in text:
            sys.exit('MISSING in %s: %r' % (path, old[:90]))
        text = text.replace(old, new, 1)
    save(path, text)
    print('patched', path)


# 1. Achievements panel: completion %, coins left, search, played-only toggle.
text = load('src/wave-rewards.js')
if 'data-ach-search' not in text:
    text = text.replace(
        """        next: shelf.find((a) => !earned.includes(a.id)) || null,
        plays: Number(rec.plays) || 0,""",
        """        next: shelf.find((a) => !earned.includes(a.id)) || null,
        missing: shelf.filter((a) => !earned.includes(a.id)),
        plays: Number(rec.plays) || 0,""", 1)
    if 'missing: shelf.filter' not in text:
        sys.exit('row missing list not added')

    old_tail = """  const played = rows.filter((r) => r.plays > 0).sort((a, b) => b.got.length - a.got.length || b.plays - a.plays);
  const untouched = rows.filter((r) => !r.plays).sort((a, b) => a.title.localeCompare(b.title));
  const rowHTML = (r) => {
    const earnedText = r.got.length ? r.got.map((a) => `${a.icon} ${a.label}`).join(' · ') : 'No milestones yet';
    const nextText = r.next
      ? `Next: ${r.next.icon} ${r.next.label} · ${r.next.plays ? `${r.plays}/${r.next.plays} plays` : `best ${r.best}/${r.next.at}`}`
      : 'Every milestone earned';
    return `<div class="ach-row">
      <span class="ach-icon">${r.icon}</span>
      <span class="ach-row-main"><b>${esc(r.title)}${r.plays ? ` <span class="ach-plays">${r.plays} played</span>` : ''}</b><span>${earnedText}</span><span>${nextText}</span></span>
      <span class="chip">${r.got.length}/${r.total}</span>
    </div>`;
  };
  const body = played.map(rowHTML).join('') + untouched.map(rowHTML).join('');
  return `<details class="ach-fold" data-achievements>
    <summary><span>🏅 Achievements</span><span class="chip">${earnedTotal}/${slotTotal}</span><span class="ach-chev">▾</span></summary>
    <div class="ach-list">${body}</div>
  </details>`;"""
    new_tail = """  const coinsLeft = rows.reduce((n, r) => n + r.missing.reduce((m, a) => m + (Number(a.coins) || 0), 0), 0);
  const pct = slotTotal ? Math.round((earnedTotal / slotTotal) * 100) : 0;
  const played = rows.filter((r) => r.plays > 0).sort((a, b) => b.got.length - a.got.length || b.plays - a.plays);
  const untouched = rows.filter((r) => !r.plays).sort((a, b) => a.title.localeCompare(b.title));
  const rowHTML = (r) => {
    const earnedText = r.got.length ? r.got.map((a) => `${a.icon} ${a.label}`).join(' · ') : 'No milestones yet';
    const nextText = r.next
      ? `Next: ${r.next.icon} ${r.next.label} · ${r.next.plays ? `${r.plays}/${r.next.plays} plays` : `best ${r.best}/${r.next.at}`}`
      : 'Every milestone earned';
    const search = [r.title, ...r.got.map((a) => a.label), r.next ? r.next.label : ''].join(' ').toLowerCase();
    return `<div class="ach-row" data-played="${r.plays > 0 ? '1' : '0'}" data-search="${esc(search)}">
      <span class="ach-icon">${r.icon}</span>
      <span class="ach-row-main"><b>${esc(r.title)}${r.plays ? ` <span class="ach-plays">${r.plays} played</span>` : ''}</b><span>${earnedText}</span><span>${nextText}</span></span>
      <span class="chip">${r.got.length}/${r.total}</span>
    </div>`;
  };
  const body = played.map(rowHTML).join('') + untouched.map(rowHTML).join('');
  return `<details class="ach-fold" data-achievements data-played-only="0">
    <summary><span>🏅 Achievements</span><span class="chip">${pct}%</span><span class="chip">${earnedTotal}/${slotTotal}</span><span class="chip">🪙 ${coinsLeft.toLocaleString()} left</span><span class="ach-chev">▾</span></summary>
    <div class="ach-tools">
      <input class="ach-search" data-ach-search type="search" placeholder="Search games or milestones" aria-label="Search achievements" oninput="filterAchievementRows()">
      <button class="btn btn-ghost btn-sm ach-only" data-ach-only onclick="toggleAchievementPlayed(this)" aria-pressed="false">Played only</button>
    </div>
    <div class="ach-list">${body}</div>
    <p class="tiny muted ach-empty" data-ach-empty hidden style="padding:10px 0">No games match that search.</p>
  </details>`;"""
    if old_tail not in text:
        sys.exit('panel tail block not found')
    text = text.replace(old_tail, new_tail, 1)
    text = text.replace("""/* Award the bonus and milestones at collect time, alongside the normal payout. */""",
                        """/* Search and the played-only filter for the panel. */
function filterAchievementRows() {
  document.querySelectorAll('[data-achievements]').forEach((fold) => {
    const input = fold.querySelector('[data-ach-search]');
    const query = ((input && input.value) || '').trim().toLowerCase();
    const onlyPlayed = fold.getAttribute('data-played-only') === '1';
    let shown = 0;
    fold.querySelectorAll('.ach-row').forEach((row) => {
      const hit = (!query || (row.getAttribute('data-search') || '').indexOf(query) >= 0) && (!onlyPlayed || row.getAttribute('data-played') === '1');
      row.hidden = !hit;
      if (hit) shown += 1;
    });
    const empty = fold.querySelector('[data-ach-empty]');
    if (empty) empty.hidden = shown > 0;
  });
}

function toggleAchievementPlayed(btn) {
  const fold = btn.closest('[data-achievements]');
  if (!fold) return;
  const on = fold.getAttribute('data-played-only') !== '1';
  fold.setAttribute('data-played-only', on ? '1' : '0');
  btn.classList.toggle('on', on);
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  filterAchievementRows();
}

/* Award the bonus and milestones at collect time, alongside the normal payout. */""", 1)
    save('src/wave-rewards.js', text)
    print('patched achievements panel')
else:
    print('achievements panel already patched')

# 2. Panel control styles.
if '.ach-search' not in load('styles.css'):
    with io.open('styles.css', 'a', encoding='utf-8', newline='') as f:
        f.write("""
/* Achievement panel search and filter. */
.ach-fold > summary { flex-wrap: wrap; }
.ach-fold > summary .chip { font-size: 9.5px; padding: 2px 7px; }
.ach-tools { display: flex; align-items: center; gap: 7px; padding: 9px 0 3px; }
.ach-search {
  flex: 1; min-width: 0; padding: 9px 11px; border-radius: 12px;
  border: 1px solid var(--line); background: rgba(255, 255, 255, .05);
  color: var(--text); font: inherit; font-size: 12px;
}
.ach-search:focus { outline: 2px solid var(--accent); outline-offset: 1px; }
.ach-only { flex: 0 0 auto; white-space: nowrap; }
.ach-only.on { border-color: var(--gold, #ffd166); background: rgba(255, 209, 102, .16); color: var(--text); }
.ach-empty { margin: 0; }
""")
    print('appended achievement control styles')
else:
    print('achievement control styles already present')

# 3. Every menu, the tour and every mini-game fills the screen.
if 'every menu fills the screen' not in load(STYLES_HOLLOW):
    with io.open(STYLES_HOLLOW, 'a', encoding='utf-8', newline='') as f:
        f.write("""
/* ---------- every menu fills the screen ---------- */
.overlay,
.overlay.center {
  position: fixed;
  inset: 0;
  align-items: stretch;
  justify-content: stretch;
  padding: 0;
}
.sheet,
.modal {
  width: 100%;
  max-width: none;
  max-height: none;
  height: 100%;
  margin: 0;
  border: 0;
  border-radius: 0;
  padding: calc(14px + env(safe-area-inset-top)) 16px calc(20px + var(--safe-b));
  box-shadow: none;
}
.sheet-handle { display: none; }
.sheet-body,
.modal-body,
.modal > .between,
.tour-card { width: 100%; max-width: 720px; margin-inline: auto; }
.modal { text-align: left; }
.modal .actions { width: 100%; max-width: 720px; margin-inline: auto; }
/* Mini-games cover the whole screen, including the safe areas. */
.game-overlay { position: fixed; inset: 0; z-index: 96; }
.game-overlay .game-board { border-radius: 0; }
""")
    print('appended full-screen menu rules')
else:
    print('full-screen menu rules already present')

# 4. Cache busters.
text = load('index.html')
text = re.sub(r'(src/wave-rewards\.js\?v=)[^"]+', r'\g<1>3', text, count=1)
text = re.sub(r'(styles\.css\?v=)[^"]+', r'\g<1>4.9.37', text, count=1)
text = re.sub(r'(styles-hollow-home\.css\?v=)[^"]+', r'\g<1>95', text, count=1)
save('index.html', text)
print('patched index.html')

# 5. Version bump + README.
text = load('src/util.js')
text = re.sub(r"APP_VERSION = '[^']+'", "APP_VERSION = '4.9.22'", text, count=1)
save('src/util.js', text)
text = load('android/AndroidManifest.xml')
text = text.replace('android:versionCode="149"', 'android:versionCode="150"')
text = text.replace('android:versionName="4.9.21"', 'android:versionName="4.9.22"')
save('android/AndroidManifest.xml', text)
text = load('android/build.sh')
text = text.replace('--version-code 149', '--version-code 150')
text = text.replace('--version-name 4.9.21', '--version-name 4.9.22')
save('android/build.sh', text)

text = load('README.md')
entry = """## 4.9.22 Full-screen menus and a filterable achievement panel
- **Every menu, the induction tour and every mini-game now fill the screen**: sheets, modals and `openModal` dialogs stretch edge to edge with safe-area padding and a readable 720px column inside, the tour card uses that full height, and the game overlay is fixed to the viewport.
- The Activities **achievements panel** gains a search box and a **Played only** toggle, and its header now shows the completion percentage and the **total coins still available** alongside the earned/total count.
- `versionName 4.9.22` / `versionCode 150`; `styles.css?v=4.9.37`, `styles-hollow-home.css?v=95`, `wave-rewards.js?v=3`.

"""
if '## 4.9.22' not in text:
    text = text.replace('## 4.9.21 Achievements for every game', entry + '## 4.9.21 Achievements for every game', 1)
text = text.replace('(`versionName 4.9.21` / `versionCode 149` as of the newest entry below)',
                    '(`versionName 4.9.22` / `versionCode 150` as of the newest entry below)', 1)
save('README.md', text)
print('patched versions + README')
