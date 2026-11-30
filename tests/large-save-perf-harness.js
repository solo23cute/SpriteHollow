/* In-page helper for tests/run_large_save_perf.py.

   The runner injects this before the game scripts. It seeds a tiny valid save
   only on the first pass, then exposes deterministic large-save generation and
   frame/DOM sampling for the real-time CDP runner. No test result is stored in
   the DOM; the runner reads these objects directly through Runtime.evaluate. */

(function () {
  'use strict';

  const SAVE_KEY = 'sprite-hollow.save.v2';
  const LARGE_MARKER = 'sprite-hollow.perf.large-save';
  const DAY = 24 * 60 * 60 * 1000;
  const SMALL_SAVE = {
    v: 2,
    started: true,
    createdAt: 1700000000000,
    savedAt: 1700000000000,
    hollowName: 'Perf Seed Hollow',
    coins: 1000,
    sprites: [{
      id: 'perf-seed-sprite',
      name: 'Perf Seed',
      element: 'bloom',
      breed: 'puff',
      pattern: 'plain',
      palette: 'native',
      accessory: 'none',
      personality: 'sunny',
      gender: 'female',
      stage: 'baby',
      level: 3,
      xp: 0,
      bond: 50,
      gen: 0,
      needs: { hunger: 80, energy: 80, joy: 80, clean: 80 },
      hatch: 100,
      born: 1700000000000,
      retired: false,
    }],
    activeId: 'perf-seed-sprite',
    theme: { scene: 'grove', startGate: false },
    world: { climate: 'temperate', weather: null, eventPreset: null, badges: [] },
    unlockedScenes: [],
    inventory: { snacks: { water: 5 }, foods: {} },
    seen: { intro: true, tour: true },
    flight: { startedAt: 0, claimed: false, skipped: false, migrated: true, giftClaimed: false, fusionId: null, waiverUsed: false },
    lastTick: Date.now(),
  };

  try {
    if (location.protocol.indexOf('http') === 0
      && localStorage.getItem(LARGE_MARKER) !== '1'
      && !localStorage.getItem(SAVE_KEY)) {
      localStorage.setItem(SAVE_KEY, JSON.stringify(SMALL_SAVE));
    }
  } catch (err) { /* the runner reports storage failures when it installs the large save */ }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function list(name, fallback) {
    try {
      const value = eval(name);
      if (Array.isArray(value) && value.length) return value;
      if (value && typeof value === 'object') {
        const keys = Object.keys(value);
        if (keys.length) return keys;
      }
    } catch (err) { /* use the fallback */ }
    return fallback;
  }

  function pick(values, index) {
    return values[index % values.length];
  }

  function domStats() {
    const root = document.getElementById('screen');
    return {
      nodes: document.getElementsByTagName('*').length,
      svgs: document.getElementsByTagName('svg').length,
      buttons: document.getElementsByTagName('button').length,
      cards: document.querySelectorAll('[data-sprite],[data-roster-key],[data-buy-type]').length,
      scrollHeight: root ? root.scrollHeight : 0,
      scrollTop: root ? Math.round(root.scrollTop) : 0,
      clientHeight: root ? root.clientHeight : 0,
    };
  }

  function summarize(deltas) {
    const values = deltas.slice().sort((a, b) => a - b);
    const frames = values.length;
    if (!frames) {
      return { frames: 0, fps: 0, p50: 0, p95: 0, p99: 0, max: 0, long33: 0, long50: 0 };
    }
    const total = values.reduce((sum, value) => sum + value, 0);
    const mean = total / frames;
    const quantile = (q) => values[Math.min(frames - 1, Math.max(0, Math.ceil(q * frames) - 1))];
    const round = (value) => Math.round(value * 100) / 100;
    return {
      frames,
      fps: round(mean > 0 ? 1000 / mean : 0),
      p50: round(quantile(0.50)),
      p95: round(quantile(0.95)),
      p99: round(quantile(0.99)),
      max: round(values[frames - 1]),
      long33: values.filter((value) => value > 33.4).length,
      long50: values.filter((value) => value > 50).length,
    };
  }

  function installLargeSave(options) {
    const count = Math.max(1, Math.floor(Number(options && options.count) || 3000));
    const seed = Math.abs(Math.floor(Number(options && options.seed) || 7));
    const now = Date.now();
    const base = clone(state);
    const elements = list('ELEMENT_KEYS', list('ELEMENTS', ['bloom'])).filter((key) => ELEMENTS[key]);
    const breeds = list('BREED_KEYS', list('BREEDS', ['puff']));
    const patterns = list('PATTERNS', ['plain']);
    const sizes = list('SIZES', ['standard']);
    const personalities = list('PERSONALITIES', ['sunny']);
    const sprites = [];
    let active = 0;
    let retired = 0;
    let eggs = 0;
    let firstActive = null;

    for (let i = 0; i < count; i += 1) {
      const isRetired = (i + seed) % 8 === 0;
      const isEgg = !isRetired && (i + seed) % 21 === 0;
      const level = 1 + ((i * 37 + seed) % 100);
      const sprite = {
        id: `perf-${seed}-${i}`,
        name: `Veteran ${i + 1}`,
        element: pick(elements, i * 17 + seed),
        breed: pick(breeds, i * 5 + seed),
        pattern: pick(patterns, i * 11 + seed),
        palette: 'native',
        accessory: 'none',
        personality: pick(personalities, i * 7 + seed),
        gender: i % 2 ? 'female' : 'male',
        size: pick(sizes, i * 3 + seed),
        stage: 'baby',
        level,
        xp: 0,
        bond: 40 + ((i + seed) % 61),
        gen: (i + seed) % 6,
        needs: {
          hunger: 55 + ((i * 3 + seed) % 46),
          energy: 55 + ((i * 5 + seed) % 46),
          joy: 55 + ((i * 7 + seed) % 46),
          clean: 55 + ((i * 11 + seed) % 46),
        },
        hatch: 100,
        born: now - (3 * 365 - (i % 900)) * DAY,
        retired: isRetired,
        retiredAt: isRetired ? now - (120 + (i % 500)) * DAY : 0,
        atHome: isRetired,
        shiny: (i + seed) % 29 === 0,
      };
      if (isEgg) {
        eggs += 1;
        Object.assign(sprite, {
          name: 'Hollow Egg',
          eggLabel: 'Hollow Egg',
          stage: 'egg',
          level: 1,
          hatch: 35 + (i % 55),
          retired: false,
          retiredAt: 0,
          atHome: false,
          shiny: false,
        });
      } else if (isRetired) {
        retired += 1;
      } else {
        active += 1;
        if (!firstActive) firstActive = sprite.id;
      }
      sprites.push(sprite);
    }

    base.v = 2;
    base.started = true;
    base.hollowName = 'Longplay Hollow';
    base.createdAt = now - 3 * 365 * DAY;
    base.savedAt = now - 60 * 1000;
    base.lastTick = now - 60 * 1000;
    base.coins = 250000;
    base.sprites = sprites;
    base.activeId = firstActive || sprites[0].id;
    base.theme = Object.assign({}, base.theme, { scene: 'grove', startGate: false });
    base.seen = Object.assign({}, base.seen, { intro: true, tour: true });
    base.flight = Object.assign({}, base.flight, {
      startedAt: 0,
      claimed: false,
      skipped: false,
      migrated: true,
      giftClaimed: false,
      fusionId: null,
      waiverUsed: false,
    });
    base.stats = Object.assign({}, base.stats, {
      hatches: Math.max(count, Number(base.stats && base.stats.hatches) || 0),
      pets: Math.max(count * 3, Number(base.stats && base.stats.pets) || 0),
      earned: Math.max(count * 10, Number(base.stats && base.stats.earned) || 0),
    });

    try {
      /* The booted small save is still live in memory. Stop its beforeunload
         write before replacing localStorage, or the reload would put the tiny
         seed save back. */
      if (typeof lockSaves === 'function') lockSaves();
      const raw = JSON.stringify(base);
      localStorage.setItem(SAVE_KEY, raw);
      localStorage.setItem(LARGE_MARKER, '1');
      return {
        ok: true,
        count,
        seed,
        active,
        retired,
        eggs,
        bytes: raw.length,
        elements: elements.length,
      };
    } catch (err) {
      return {
        ok: false,
        count,
        seed,
        error: String(err && err.message ? err.message : err),
      };
    }
  }

  function prepare(focus) {
    return new Promise((resolve) => {
      const root = document.getElementById('screen');
      const element = focus ? document.querySelector(focus) : null;
      if (root && element) {
        const top = element.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop;
        root.scrollTop = Math.max(0, top - 8);
      }
      requestAnimationFrame(() => requestAnimationFrame(() => {
        setTimeout(() => resolve({
          ok: !!(root && element),
          focus,
          dom: domStats(),
        }), 250);
      }));
    });
  }

  function sample(options) {
    const opts = options || {};
    const duration = Math.max(250, Number(opts.ms) || 2500);
    const scroll = !!opts.scroll;
    const root = document.getElementById('screen');
    const startedAt = performance.now();
    const before = domStats();
    const deltas = [];
    let last = null;
    let running = true;
    let timer = null;

    const frame = (timestamp) => {
      if (last !== null) deltas.push(timestamp - last);
      last = timestamp;
      if (running) requestAnimationFrame(frame);
    };
    requestAnimationFrame((timestamp) => {
      last = timestamp;
      requestAnimationFrame(frame);
    });

    if (scroll && root) {
      let direction = 1;
      let position = root.scrollTop;
      const step = Math.max(240, Math.round(root.clientHeight * 0.75));
      timer = setInterval(() => {
        const max = Math.max(0, root.scrollHeight - root.clientHeight);
        position += step * direction;
        if (position >= max) {
          position = max;
          direction = -1;
        } else if (position <= 0) {
          position = 0;
          direction = 1;
        }
        root.scrollTop = position;
      }, 180);
    }

    return new Promise((resolve) => {
      setTimeout(() => {
        running = false;
        if (timer) clearInterval(timer);
        resolve(Object.assign({
          mode: scroll ? 'scroll' : 'idle',
          durationMs: duration,
          actualMs: Math.round((performance.now() - startedAt) * 100) / 100,
          domBefore: before,
          domAfter: domStats(),
        }, summarize(deltas)));
      }, duration);
    });
  }

  window.__perfHarness = {
    marker: LARGE_MARKER,
    installLargeSave,
    prepare,
    sample,
    domStats,
    largeSavePresent: () => {
      try { return localStorage.getItem(LARGE_MARKER) === '1'; } catch (err) { return false; }
    },
  };
})();
