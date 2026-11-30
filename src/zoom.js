/* Global screen zoom and auto-fit camera.

   One scale is shared by the app shell and the portal, so tabs, sheets,
   modals, games and full-screen flows all zoom together. The controls live in
   Settings → Interface and in the Hollow's own view bar, next to the scene, so
   the camera is reachable without floating a pill over every page. Auto-fit
   only ever shrinks: it measures the widest screen at 100% and picks the
   largest scale that keeps that width inside the visible viewport. The
   player's manual zoom is remembered; Fit switches the camera back to auto. */
const SHZoom = {
  STORAGE_KEY: 'sprite-hollow.zoom.v1',
  MIN: 0.6,
  MAX: 1.4,
  STEP: 0.1,
  FIT_MIN: 0.35,
  scale: 1,
  auto: true,
  ready: false,
  frame: 0,
  resizeTimer: 0,
  controls: [],

  init() {
    if (this.ready || typeof document === 'undefined') return;
    this.ready = true;
    this.root = document.documentElement;
    this.app = document.getElementById('app');
    this.portal = document.getElementById('portal');
    this.restore();
    this.bind();
    this.apply();
    if (this.auto) this.scheduleFit();
  },

  clamp(value, min = this.MIN, max = this.MAX) {
    return Math.max(min, Math.min(max, Number(value) || 1));
  },

  controlsMarkup() {
    return `<div id="sh-zoom-bar" class="sh-zoom-controls" role="group" aria-label="Screen zoom">
      <button type="button" class="sh-zoom-btn" data-sh-zoom-out aria-label="Zoom out" title="Zoom out">−</button>
      <span class="sh-zoom-value" data-sh-zoom-value aria-live="polite">100%</span>
      <button type="button" class="sh-zoom-btn" data-sh-zoom-in aria-label="Zoom in" title="Zoom in">+</button>
      <button type="button" class="sh-zoom-fit" data-sh-zoom-fit aria-label="Fit to screen" title="Fit to screen" aria-pressed="true">Fit</button>
    </div>`;
  },

  /* Settings mounts the controls into its Interface pane. Any number of mounts
     can exist; apply() paints every one of them. */
  mount(container) {
    if (!container || typeof document === 'undefined') return null;
    container.innerHTML = this.controlsMarkup();
    const root = container.querySelector('#sh-zoom-bar');
    if (!root) return null;
    const entry = {
      root,
      valueEl: root.querySelector('[data-sh-zoom-value]'),
      outBtn: root.querySelector('[data-sh-zoom-out]'),
      inBtn: root.querySelector('[data-sh-zoom-in]'),
      fitBtn: root.querySelector('[data-sh-zoom-fit]'),
    };
    entry.outBtn.addEventListener('click', () => this.zoomBy(-this.STEP));
    entry.inBtn.addEventListener('click', () => this.zoomBy(this.STEP));
    entry.fitBtn.addEventListener('click', () => this.fit());
    this.controls = this.controls.filter((existing) => existing.root.isConnected);
    this.controls.push(entry);
    this.apply();
    return entry.root;
  },

  restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(this.STORAGE_KEY) || 'null');
      if (!saved || typeof saved !== 'object') return;
      this.auto = saved.auto !== false;
      const value = Number(saved.scale);
      if (Number.isFinite(value)) this.scale = this.clamp(value);
      if (this.auto) this.scale = 1;
    } catch (err) {
      /* A private-mode localStorage or damaged value falls back to auto. */
    }
  },

  persist() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify({ auto: this.auto, scale: this.scale }));
    } catch (err) {
      /* Zoom still works for this session when storage is unavailable. */
    }
  },

  viewport() {
    const view = window.visualViewport;
    const width = Math.max(1, Math.round(view ? view.width : window.innerWidth));
    const height = Math.max(1, Math.round(view ? view.height : window.innerHeight));
    return { width, height };
  },

  writeVars(height, scale = this.scale) {
    if (!this.root) return;
    this.root.style.setProperty('--sh-ui-scale', String(scale));
    this.root.style.setProperty('--sh-ui-w', `${(100 / scale).toFixed(4)}%`);
    this.root.style.setProperty('--sh-ui-h', `${(height / scale).toFixed(2)}px`);
  },

  apply(height) {
    if (!this.root) return;
    const viewport = this.viewport();
    this.writeVars(height || viewport.height);
    document.body.classList.add('sh-zoom-ready');
    document.body.classList.toggle('sh-zoom-auto', this.auto);
    this.controls = this.controls.filter((entry) => entry.root.isConnected);
    const percent = Math.round(this.scale * 100);
    this.controls.forEach((entry) => {
      if (entry.valueEl) {
        entry.valueEl.textContent = `${percent}%`;
        entry.valueEl.setAttribute('aria-label', `Zoom ${percent} percent`);
      }
      entry.root.setAttribute('data-zoom-scale', String(this.scale));
      if (entry.outBtn) entry.outBtn.disabled = this.scale <= this.MIN + 0.001;
      if (entry.inBtn) entry.inBtn.disabled = this.scale >= this.MAX - 0.001;
      if (entry.fitBtn) {
        entry.fitBtn.classList.toggle('is-auto', this.auto);
        entry.fitBtn.setAttribute('aria-pressed', String(this.auto));
      }
    });
  },

  setScale(value, { auto = false, persist = true, height } = {}) {
    if (!this.ready) return;
    this.scale = this.clamp(value);
    this.auto = !!auto;
    this.apply(height);
    if (persist) this.persist();
  },

  zoomBy(delta) {
    if (!this.ready) return;
    this.setScale(this.scale + delta, { auto: false });
  },

  /* Measure at 100% so the result never depends on the scale already applied.
     Width is the constraint; screens keep their own vertical scrolling. */
  fit({ persist = true } = {}) {
    if (!this.ready || typeof document === 'undefined') return;
    const app = document.getElementById('app') || this.app;
    const portal = document.getElementById('portal') || this.portal;
    if (!app) return;
    const viewport = this.viewport();
    this.writeVars(viewport.height, 1);
    const contentWidth = Math.max(
      app.scrollWidth || 0,
      portal ? portal.scrollWidth : 0,
      document.body ? document.body.scrollWidth : 0,
      viewport.width,
    );
    const next = Math.max(this.FIT_MIN, Math.min(1, viewport.width / Math.max(1, contentWidth)));
    this.scale = Math.round(next * 1000) / 1000;
    this.auto = true;
    this.apply(viewport.height);
    if (persist) this.persist();
  },

  /* Route mounts and overlays call this after replacing their markup. A manual
     zoom is left alone, but a visual viewport change still refreshes its height. */
  refit() {
    if (!this.ready) return;
    if (this.auto) this.fit({ persist: false });
    else this.apply();
  },

  scheduleFit() {
    if (!this.ready || this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.refit();
    });
  },

  scheduleViewportSync() {
    if (!this.ready) return;
    clearTimeout(this.resizeTimer);
    this.resizeTimer = setTimeout(() => this.refit(), 80);
  },

  bind() {
    window.addEventListener('resize', () => this.scheduleViewportSync(), { passive: true });
    window.addEventListener('orientationchange', () => this.scheduleViewportSync(), { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => this.scheduleViewportSync(), { passive: true });
      window.visualViewport.addEventListener('scroll', () => this.scheduleViewportSync(), { passive: true });
    }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') this.scheduleViewportSync();
    });
  },
};

if (typeof window !== 'undefined') {
  window.SHZoom = SHZoom;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => SHZoom.init(), { once: true });
    } else {
      SHZoom.init();
    }
  }
}
