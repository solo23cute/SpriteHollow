/* Void Crystal title / loading screen.

   Self-contained on purpose: the palette below is the icon pack's, the
   stylesheet beside this file owns the look, and nothing here reads app state
   until showBootLoading() is called. Load it before the app bundle so main.js
   finds the hook.

   One way in: Play. Escape leaves from anywhere, including before the bar is
   full. At 100% the copy clears, so the screen is only the crest, title, bar
   and the button. */

(function () {
  'use strict';

  const PACK = { crystal: '#7c5cff', glow: '#5ce1e6', gold: '#ffd166' };
  const LOAD_LINES = [
    'Waking the Hollow…',
    'Lighting the crystal lanterns…',
    'Calling the puffles home…',
  ];
  const NAV_ICONS = ['ui-home', 'ui-codex', 'ui-adventure', 'ui-evolution', 'ui-summon', 'ui-shop'];
  const ICON_SHEET = 'assets/void-crystal/void-crystal-icons.svg';

  const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));

  /* Mascot crest: Royal Hollow Puff, crystal crown, wings, pedestal. */
  const CREST = `
  <svg viewBox="0 0 160 160" aria-hidden="true">
    <defs>
      <linearGradient id="shv-fur" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f8faff"/><stop offset="1" stop-color="#c9d4e8"/>
      </linearGradient>
      <linearGradient id="shv-wing" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${PACK.crystal}"/><stop offset="1" stop-color="${PACK.glow}"/>
      </linearGradient>
      <linearGradient id="shv-crown" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#5b21b6"/>
      </linearGradient>
      <linearGradient id="shv-pedestal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${PACK.glow}"/><stop offset="1" stop-color="#24123a"/>
      </linearGradient>
    </defs>
    <ellipse cx="80" cy="146" rx="52" ry="9" fill="#0b1020" opacity=".65"/>
    <circle cx="80" cy="86" r="52" fill="none" stroke="${PACK.glow}" stroke-opacity=".28" stroke-width="1.4"/>
    <path d="M40 74 14 62l20 26-22 6 30 8z" fill="url(#shv-wing)" stroke="${PACK.glow}" stroke-width="1.6" stroke-opacity=".8"/>
    <path d="M120 74l26-12-20 26 22 6-30 8z" fill="url(#shv-wing)" stroke="${PACK.glow}" stroke-width="1.6" stroke-opacity=".8"/>
    <path d="M62 128h36l-6 16H68z" fill="url(#shv-pedestal)" stroke="${PACK.glow}" stroke-width="2"/>
    <path d="M72 118l8-14 8 14z" fill="${PACK.glow}" opacity=".9"/>
    <circle cx="56" cy="72" r="13" fill="url(#shv-fur)"/>
    <circle cx="104" cy="72" r="13" fill="url(#shv-fur)"/>
    <path d="M80 44c22 0 38 17 38 38 0 20-17 34-38 34S42 102 42 82c0-21 16-38 38-38Z"
          fill="url(#shv-fur)" stroke="${PACK.crystal}" stroke-opacity=".45" stroke-width="2"/>
    <ellipse cx="66" cy="82" rx="6" ry="7.5" fill="${PACK.glow}"/>
    <ellipse cx="94" cy="82" rx="6" ry="7.5" fill="${PACK.glow}"/>
    <circle cx="66" cy="79.5" r="2" fill="#f8faff"/>
    <circle cx="94" cy="79.5" r="2" fill="#f8faff"/>
    <path d="M74 99c4 4 8 4 12 0" fill="none" stroke="${PACK.crystal}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M59 44 62 21l11 11 7-14 7 14 11-11 3 23z"
          fill="url(#shv-crown)" stroke="${PACK.gold}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="80" cy="26" r="3.4" fill="${PACK.glow}"/>
    <path d="M59 44h42" stroke="${PACK.gold}" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`;

  /* Crystal world tree behind the title. */
  const TREE = `
  <svg viewBox="0 0 400 400" aria-hidden="true">
    <g fill="none" stroke="${PACK.crystal}" stroke-opacity=".55" stroke-width="7" stroke-linecap="round">
      <path d="M200 400V214"/>
      <path d="M200 268c-26-10-44-34-52-62"/>
      <path d="M200 246c30-12 52-36 60-70"/>
      <path d="M158 236c-16-6-30-22-36-40"/>
      <path d="M244 226c18-10 30-26 34-46"/>
      <path d="M200 214c-18-22-22-48-14-74"/>
      <path d="M200 214c20-20 26-46 18-72"/>
    </g>
    <g fill="${PACK.glow}" opacity=".75">
      <path d="M148 206l10 20 20 10-20 10-10 20-10-20-20-10 20-10z"/>
      <path d="M252 180l8 16 16 8-16 8-8 16-8-16-16-8 16-8z"/>
      <path d="M200 140l9 18 18 9-18 9-9 18-9-18-18-9 18-9z"/>
      <path d="M124 196l6 12 12 6-12 6-6 12-6-12-12-6 12-6z"/>
      <path d="M276 176l6 12 12 6-12 6-6 12-6-12-12-6 12-6z"/>
    </g>
    <g fill="${PACK.crystal}" opacity=".45">
      <path d="M186 262l7 14 14 7-14 7-7 14-7-14-14-7 14-7z"/>
      <path d="M222 268l6 12 12 6-12 6-6 12-6-12-12-6 12-6z"/>
    </g>
  </svg>`;

  const ISLE = `
  <svg viewBox="0 0 120 90" aria-hidden="true">
    <path d="M12 46c8-18 30-26 48-26s40 8 48 26c-6 14-18 20-30 22l-18 14-18-14C30 66 18 60 12 46Z"
          fill="#24123a" stroke="${PACK.glow}" stroke-opacity=".75" stroke-width="2.4"/>
    <ellipse cx="60" cy="44" rx="46" ry="12" fill="#151b31" stroke="${PACK.glow}" stroke-width="2"/>
    <path d="M60 12l12 22-12 10-12-10z" fill="${PACK.crystal}" stroke="#f8faff" stroke-opacity=".8" stroke-width="1.6"/>
    <path d="M30 26l7 14-7 7-7-7z" fill="${PACK.glow}"/>
  </svg>`;

  /* The icon pack is a plain SVG file, and <use href="#id"> only resolves
     inside the same document, so inline its symbols once. The row is
     decoration: if the fetch fails it is simply dropped. */
  function inlineIconSheet(root) {
    if (typeof fetch !== 'function') return;
    fetch(ICON_SHEET)
      .then((res) => (res.ok ? res.text() : Promise.reject(new Error('sheet ' + res.status))))
      .then((svg) => {
        const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
        const defs = doc.querySelector('defs');
        const symbols = Array.from(doc.querySelectorAll('symbol'));
        if (!defs || !symbols.length) throw new Error('sheet has no symbols');
        const host = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        host.setAttribute('aria-hidden', 'true');
        host.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
        host.appendChild(document.importNode(defs, true));
        symbols.forEach((symbol) => host.appendChild(document.importNode(symbol, true)));
        root.appendChild(host);
      })
      .catch(() => {
        const nav = root.querySelector('.sh-title__nav');
        if (nav) nav.remove();
      });
  }

  function showBootLoading(done, opts) {
    const hold = !!(opts && opts.hold);
    const app = document.getElementById('app');
    if (!app) {
      if (typeof done === 'function') done();
      return;
    }
    const reduce = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      || document.body.classList.contains('reduce-motion');
    const duration = reduce ? 420 : 1500;
    const pal = typeof themePalette === 'function' && typeof state !== 'undefined'
      ? themePalette(state.theme)
      : { accent: PACK.crystal, accent2: PACK.glow };
    const theme = (typeof state !== 'undefined' && state.theme) || {};
    const titleWords = String(theme.title || 'Sprite Hollow').trim().split(/\s+/);
    const titleLast = titleWords.length > 1 ? titleWords.pop() : '';
    const titleHTML = `${esc(titleWords.join(' '))}${titleLast ? ` <em>${esc(titleLast)}</em>` : ''}`;
    const backdrop = theme.titleBackdrop || 'theme';
    const backdropImage = backdrop === 'image' ? String(theme.titleImage || '') : '';

    const root = document.createElement('div');
    root.className = 'boot-screen sh-title';
    if (hold) root.dataset.hold = 'true';
    root.style.setProperty('--shv-crystal', pal.accent);
    root.style.setProperty('--shv-glow', pal.accent2);
    if (backdrop !== 'theme') {
      root.classList.add('is-custom');
      root.style.setProperty('--boot-c1', theme.titleColor1 || '#1b1740');
      root.style.setProperty('--boot-c2', theme.titleColor2 || '#0b0a16');
      root.style.setProperty('--boot-angle', `${Number(theme.titleAngle) || 145}deg`);
      root.style.setProperty('--boot-dim', String(Math.max(0, Math.min(90, Number(theme.titleDim) || 45)) / 100));
      if (backdropImage) root.style.setProperty('--boot-image-layer', `url(${JSON.stringify(backdropImage)})`);
    }
    root.innerHTML = `<div class="sh-title__sky" aria-hidden="true">
      <span class="sh-title__stars"></span>
      <div class="sh-title__tree">${TREE}</div>
      <div class="sh-title__isle sh-title__isle--l">${ISLE}</div>
      <div class="sh-title__isle sh-title__isle--r">${ISLE}</div>
      <span class="sh-title__shard sh-title__shard--a"></span>
      <span class="sh-title__shard sh-title__shard--b"></span>
      <span class="sh-title__shard sh-title__shard--c"></span>
      <span class="sh-title__fog"></span>
    </div>
    <div class="sh-title__scrim" aria-hidden="true"></div>
    <div class="sh-title__inner">
      <div class="sh-title__crest">${CREST}</div>
      <h1 class="sh-title__title">${titleHTML}</h1>
      <p class="sh-title__tag">${esc(theme.tagline || 'A tiny creature sanctuary')}</p>
      <div class="sh-title__nav" aria-hidden="true">
        ${NAV_ICONS.map((id) => `<span><svg viewBox="0 0 64 64"><use href="#${id}"/></svg></span>`).join('')}
      </div>
      <div class="sh-title__bar" role="progressbar" aria-label="Loading" aria-valuemin="0"
           aria-valuemax="100" aria-valuenow="0"><i class="sh-title__fill" data-boot-fill></i></div>
      <div class="sh-title__line" data-boot-line>${esc(LOAD_LINES[0])}</div>
      <button type="button" class="sh-title__btn" data-boot-enter disabled>Play</button>
      <div class="sh-title__version">v${typeof APP_VERSION !== 'undefined' ? APP_VERSION : '3'}</div>
    </div>`;
    app.innerHTML = '';
    app.appendChild(root);
    inlineIconSheet(root);

    const fill = root.querySelector('[data-boot-fill]');
    const bar = root.querySelector('.sh-title__bar');
    const lineEl = root.querySelector('[data-boot-line]');
    const enterBtn = root.querySelector('[data-boot-enter]');
    const start = Date.now();
    let finished = false;
    let safety = 0;

    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(safety);
      window.removeEventListener('keydown', onKey);
      if (fill) fill.style.width = '100%';
      if (bar) bar.setAttribute('aria-valuenow', '100');
      root.classList.add('is-leaving');
      setTimeout(() => {
        root.remove();
        if (typeof done === 'function') done();
      }, reduce ? 80 : 320);
    };

    const ready = () => {
      if (finished) return;
      if (bar) bar.setAttribute('aria-valuenow', '100');
      /* The bar and the button say everything now; clear the copy so the
         screen does not announce "Ready" over the action. The line keeps its
         reserved height, so nothing jumps when the text goes. */
      if (lineEl) lineEl.textContent = '';
      if (enterBtn) {
        enterBtn.disabled = false;
        if (hold) {
          try { enterBtn.focus({ preventScroll: true }); } catch (e) { /* focus is optional */ }
        }
      }
      if (!hold) finish();
    };

    const step = () => {
      if (finished) return;
      const t = Math.min(1, (Date.now() - start) / duration);
      const pct = Math.round(t * 100);
      if (fill) fill.style.width = pct + '%';
      if (bar) bar.setAttribute('aria-valuenow', String(pct));
      if (lineEl && pct < 100) {
        lineEl.textContent = LOAD_LINES[Math.min(LOAD_LINES.length - 1, Math.floor(t * LOAD_LINES.length))];
      }
      if (t >= 1) return ready();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);

    function onKey(event) {
      if (event.key === 'Escape') finish();
    }
    enterBtn.addEventListener('click', finish);
    window.addEventListener('keydown', onKey);
    /* A splash must never hold the app hostage; a held preview waits for the
       player instead, because that is the thing it is previewing. */
    if (!hold) safety = setTimeout(finish, duration + 4000);
  }

  window.showBootLoading = showBootLoading;
})();
