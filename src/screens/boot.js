/* App boot loading screen: the first thing that plays when the app opens. */

const BOOT_LOAD_LINES = [
  'Waking the Hollow…',
  'Counting the eggs…',
  'Lighting the lanterns…',
  'Sorting the pantry…',
  'Calling the sprites…',
];

function showBootLoading(done, opts) {
  const options = opts || {};
  const hold = !!options.hold;
  const app = document.getElementById('app');
  if (!app || typeof document === 'undefined') {
    if (typeof done === 'function') done();
    return;
  }
  const reduce = document.body.classList.contains('reduce-motion');
  const duration = reduce ? 420 : 1500;
  const pal = typeof themePalette === 'function' && typeof state !== 'undefined'
    ? themePalette(state.theme)
    : { bg: '#0b0a16', bg2: '#1b1740', accent: '#8b7bff', accent2: '#ff7ac8', loaderKey: 'stars' };
  const sky = typeof themeLoaderHTML === 'function' ? themeLoaderHTML(pal.loaderKey, 26) : '';
  /* The title and tagline are part of the player's theme, shared with the
     Hollow loading screen so both read as one opening sequence. */
  const themeTitle = (typeof state !== 'undefined' && state.theme && state.theme.title) || 'Sprite Hollow';
  const themeTagline = (typeof state !== 'undefined' && state.theme && state.theme.tagline) || 'A tiny creature sanctuary';
  const titleWords = String(themeTitle).trim().split(/\s+/);
  const titleLast = titleWords.length > 1 ? titleWords.pop() : '';
  const titleHTML = `${esc(titleWords.join(' '))}${titleLast ? ` <em>${esc(titleLast)}</em>` : ''}`;
  const root = document.createElement('div');
  root.className = 'boot-screen';
  root.style.setProperty('--boot-bg', pal.bg);
  root.style.setProperty('--boot-bg2', pal.bg2);
  root.style.setProperty('--boot-accent', pal.accent);
  root.style.setProperty('--boot-accent2', pal.accent2);
  root.style.setProperty('--boot-glow', pal.accent);
  /* A player-supplied gradient or photo replaces the theme backdrop. */
  const backdropMode = (typeof state !== 'undefined' && state.theme && state.theme.titleBackdrop) || 'theme';
  if (backdropMode !== 'theme') {
    root.classList.add('boot-custom');
    root.style.setProperty('--boot-c1', (state.theme && state.theme.titleColor1) || '#1b1740');
    root.style.setProperty('--boot-c2', (state.theme && state.theme.titleColor2) || '#0b0a16');
    root.style.setProperty('--boot-angle', `${Number(state.theme && state.theme.titleAngle) || 145}deg`);
    root.style.setProperty('--boot-dim', String(Math.max(0, Math.min(90, Number(state.theme && state.theme.titleDim) || 45)) / 100));
    const bgImage = backdropMode === 'image' ? String((state.theme && state.theme.titleImage) || '') : '';
    if (bgImage) {
      root.classList.add('has-image');
      root.style.setProperty('--boot-image-layer', `url(${JSON.stringify(bgImage)})`);
    }
  }
  root.setAttribute('role', 'status');
  root.setAttribute('aria-live', 'polite');
  root.innerHTML = `<div class="boot-sky" aria-hidden="true">${sky}</div>
    <div class="boot-inner">
      <div class="boot-mark">${icon('sparkle')}</div>
      <h1 class="boot-title">${titleHTML}</h1>
      <p class="boot-tag">${esc(themeTagline)}</p>
      <div class="boot-bar"><i data-boot-fill></i></div>
      <div class="boot-line" data-boot-line>${esc(BOOT_LOAD_LINES[0])}</div>
      ${hold ? '<div class="boot-hint">Tap anywhere to continue</div>' : ''}
      <div class="boot-version">v${typeof APP_VERSION !== 'undefined' ? APP_VERSION : '3'}</div>
    </div>`;
  app.innerHTML = '';
  app.appendChild(root);

  const fill = root.querySelector('[data-boot-fill]');
  const lineEl = root.querySelector('[data-boot-line]');
  const start = Date.now();
  let finished = false;

  const finish = () => {
    if (finished) return;
    finished = true;
    if (fill) fill.style.width = '100%';
    root.classList.add('boot-leaving');
    setTimeout(() => {
      root.remove();
      if (typeof done === 'function') done();
    }, reduce ? 80 : 320);
  };

  const step = () => {
    if (finished) return;
    const t = Math.min(1, (Date.now() - start) / duration);
    if (fill) fill.style.width = `${Math.round(t * 100)}%`;
    if (lineEl) {
      const index = Math.min(BOOT_LOAD_LINES.length - 1, Math.floor(t * BOOT_LOAD_LINES.length));
      lineEl.textContent = BOOT_LOAD_LINES[index];
    }
    if (t >= 1) {
      if (hold) {
        if (lineEl) lineEl.textContent = 'Ready — tap anywhere to continue';
        return;
      }
      return finish();
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  if (hold) {
    root.classList.add('is-hold');
    root.tabIndex = 0;
    root.addEventListener('click', finish);
    root.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') finish();
    });
    try { root.focus({ preventScroll: true }); } catch (e) { /* focus is optional */ }
  } else {
    /* Hard safety net so the app can never be stuck behind the splash. */
    setTimeout(finish, duration + 900);
  }
}
