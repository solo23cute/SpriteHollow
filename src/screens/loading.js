/* Loading screen: a short pixie-dust transition that plays while your sprite is
   loaded into the Hollow. */

const HOLLOW_LOAD_LINES = [
  'Sweeping the meadow…',
  'Warming the lanterns…',
  'Shaking out the pixie dust…',
  'Calling your sprite home…',
];

function showHollowLoading(opts = {}) {
  if (typeof buildOverlay !== 'function' || !document.getElementById('portal')) return null;
  if (document.body.classList.contains('reduce-motion')) return null;
  const s = opts.sprite || (typeof activeSprite === 'function' ? activeSprite() : null) || (typeof grownSprites === 'function' ? grownSprites()[0] : null);
  if (!s) return null;

  const name = displayName(s);
  const scene = SCENES[state.theme.scene] || SCENES.grove;
  const ui = THEMES[state.theme.ui] || THEMES.prism;
  const custom = state.theme.custom && typeof state.theme.custom === 'object' ? state.theme.custom : {};
  const themeHex = (v, fb) => (/^#[0-9a-f]{6}$/i.test(String(v || '')) ? v : fb);
  const loadBg = themeHex(custom.bg, ui.bg);
  const loadBg2 = themeHex(custom.bg2, ui.bg2);
  const loadAccent = themeHex(custom.accent, ui.accent);
  const loadAccent2 = themeHex(custom.accent2, ui.accent2);
  const stars = Array.from({ length: 22 }, (_, i) => {
    const glyph = i % 3 === 0 ? '✦' : i % 3 === 1 ? '✧' : '·';
    return `<span class="load-star" style="left:${(i * 37 + 11) % 96}%;top:${(i * 53 + 7) % 92}%;font-size:${7 + (i % 4) * 2}px;animation-delay:${((i * 0.37) % 3).toFixed(2)}s">${glyph}</span>`;
  }).join('');
  const rain = Array.from({ length: 26 }, (_, i) => `<span class="load-rain" style="left:${(i * 41 + 3) % 99}%;height:${9 + (i % 5) * 4}px;animation-delay:${((i * 0.19) % 1.4).toFixed(2)}s;animation-duration:${(0.75 + (i % 4) * 0.18).toFixed(2)}s"></span>`).join('');
  const inner = `<div class="load-screen" role="status" aria-live="polite" style="--load-bg:${loadBg};--load-bg2:${loadBg2};--load-accent:${loadAccent};--load-accent2:${loadAccent2};--load-glow:${scene.accent || loadAccent}">
    <div class="load-sky" aria-hidden="true">${stars}${rain}</div>
    <div class="load-art" style="--load-glow:${scene.accent || '#8b7bff'}">
      <span class="load-mote m1">✦</span><span class="load-mote m2">✧</span><span class="load-mote m3">✦</span>
      ${spriteSVG(s, { expr: 'happy' })}
    </div>
    <h2 class="load-title">Loading ${esc(name)}</h2>
    <div class="load-bar"><i data-load-fill></i></div>
    <div class="load-line" data-load-line>${esc(HOLLOW_LOAD_LINES[0])}</div>
    <div class="load-pct" data-load-pct>0%</div>
    <div class="load-tip">${scene.emoji || '🌿'} ${esc(scene.name || 'Your Hollow')} · ${esc(name)} is on the way</div>
  </div>`;

  const { overlay, close } = buildOverlay(inner, { center: true, dismissible: false });
  overlay.querySelector('.load-screen')?.addEventListener('click', () => finish());

  const fill = overlay.querySelector('[data-load-fill]');
  const lineEl = overlay.querySelector('[data-load-line]');
  const pctEl = overlay.querySelector('[data-load-pct]');
  const duration = opts.duration || 1250;
  const start = Date.now();
  let timer = null;
  let done = false;

  const finish = () => {
    if (done) return;
    done = true;
    if (timer) clearTimeout(timer);
    if (fill) fill.style.width = '100%';
    if (pctEl) pctEl.textContent = '100%';
    if (lineEl) lineEl.textContent = 'Ready!';
    overlay.classList.add('is-leaving');
    setTimeout(close, 240);
  };

  const step = () => {
    if (done) return;
    const t = Math.min(1, (Date.now() - start) / duration);
    if (fill) fill.style.width = `${Math.round(t * 100)}%`;
    if (pctEl) pctEl.textContent = `${Math.round(t * 100)}%`;
    if (lineEl) lineEl.textContent = HOLLOW_LOAD_LINES[Math.min(HOLLOW_LOAD_LINES.length - 1, Math.floor(t * HOLLOW_LOAD_LINES.length))];
    if (t >= 1) return finish();
    timer = setTimeout(step, 40);
  };
  timer = setTimeout(step, 40);
  return close;
}
