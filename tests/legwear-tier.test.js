/* Automated legwear tier QA.

   Runs against the real sprite renderer and boot-detail.css. For every leg
   style, palette, and back-facing turn frame it checks:

   - the computed tier classes and element visibility at 34/49/120;
   - that each tiered raster matches the expected pixel delta from an
     untiered same-size baseline;
   - that rasters are non-empty;
   - that the real ResizeObserver assigns the expected classes.

   The tier calculation and the observer both come from the sprite-detail.js
   copy inside src/boot/core.min.js, the bundle index.html loads, so the shipped
   code is what gets tested. The matrix uses the same cumulative class
   combinations the observer applies. */

async function runLegwearTierTest(win) {
  const SIZES = [34, 49, 120];
  /* The bundled helper, not a QA copy: win is the index.html iframe. */
  const tierState = win && win.spriteDetailTierForWidth;
  if (typeof tierState !== 'function') {
    return {
      pass: false,
      checks: [{ name: 'bundled sprite-detail tier helper loaded', ok: false, detail: 'spriteDetailTierForWidth is missing from the index.html boot bundle' }],
    };
  }
  const SMALL_DETAILS = ['.turn-back-sole', '.turn-back-shin', '.turn-back-hub'];
  const CHIP_HARDWARE = ['.turn-strap', '.turn-buckle', '.turn-buckle-inset', '.turn-fold'];
  const PET_HARDWARE = ['.turn-buckle', '.turn-buckle-inset', '.turn-fold'];
  const BACK_LEGWEAR_SELECTORS = [
    '.turn-back-wear',
    '.turn-chip-glyph',
    '.turn-back-rim',
    '.turn-back-rim-chip',
    '.turn-back-side',
    '.turn-back-far',
    ...SMALL_DETAILS,
  ];
  const FRONT_LEGWEAR_SELECTORS = ['.turn-front-legs'];
  const SIDE_LEGWEAR_SELECTORS = ['.turn-leg-near', '.turn-leg-far'];
  if (!Array.isArray(window.TIER_SELECTORS)
    || typeof window.tierSelectorContract !== 'function'
    || typeof window.tierLoadedStyles !== 'function'
    || typeof window.tierMarkupContract !== 'function'
    || !window.TIER_PROPERTY_READERS) {
    return {
      pass: false,
      checks: [{ name: 'tier selector contract loaded', ok: false, detail: 'tier-selector-contract.js is missing' }],
    };
  }
  const TIER_SELECTORS = window.TIER_SELECTORS;
  const TIER_PROPERTY_READERS = window.TIER_PROPERTY_READERS;
  const markupUnknown = new Set();
  let markupTagCount = 0;
  const host = document.getElementById('qa-host');
  const checks = [];
  const failures = { 34: [], 49: [], 120: [], profile: [], legwear: [], front: [], backPresence: [], observer: [], boundary: [], stale: [], raster: [] };
  const deltaFailures = { 34: [], 49: [], 120: [] };
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const fail = (bucket, detail) => {
    if (failures[bucket].length < 8) failures[bucket].push(detail);
  };
  const failDelta = (size, detail) => {
    if (deltaFailures[size].length < 8) deltaFailures[size].push(detail);
  };
  const failText = (bucket) => failures[bucket].join(' · ');
  const deltaFailText = (size) => deltaFailures[size].join(' · ');

  function tierClasses(size) {
    const state = tierState(size);
    return [
      state.chip ? 'boot-detail-chip' : '',
      state.small ? 'boot-detail-small' : '',
      state.pet ? 'boot-detail-pet' : '',
    ].filter(Boolean).join(' ');
  }

  function addClasses(svg, classes) {
    return svg.replace(/class="sprite-motion([^"]*)"/, (_, rest) => `class="sprite-motion${rest}${classes ? ` ${classes}` : ''}"`);
  }

  function baseSprite(style, palette, frame, index) {
    return {
      id: `legwear-tier-${index}-${frame.turn}-${frame.step}`,
      name: 'Legwear tier QA',
      element: 'bloom',
      stage: 'sprite',
      breed: 'breed',
      legs: style,
      palette,
      hat: 'none',
      hair: 'none',
      scarf: 'none',
    };
  }

  function renderSprite(style, palette, frame, index) {
    const svg = win.spriteSVG(baseSprite(style, palette, frame, index), {
      vectorOnly: true,
      view: frame.view,
      backTurn: frame.turn,
      backStep: frame.step,
      still: true,
    });
    if (!svg || !/^<svg\b/.test(svg)) throw new Error(`empty render for ${style}/${palette}/${frame.turn}`);
    const markupContract = tierMarkupContract(svg);
    markupTagCount += markupContract.tagCount;
    for (const entry of markupContract.unknown) markupUnknown.add(entry);
    return svg;
  }

  function turnFrames() {
    const generated = win.eval('GENERATED_FRAMES');
    if (!Array.isArray(generated)) throw new Error('GENERATED_FRAMES is unavailable');
    const frames = generated
      .filter((frame) => frame && frame.view && Number.isFinite(Number(frame.turn)))
      .map((frame) => ({
        view: frame.view,
        turn: Number(frame.turn),
        step: Number.isFinite(Number(frame.backStep)) ? Number(frame.backStep) : 0,
        label: `${Number(frame.turn)}° ${frame.view} step ${Number(frame.backStep) || 0}`,
      }));
    if (!frames.length) throw new Error('GENERATED_FRAMES has no turn frames');
    return frames;
  }

  function visible(selector) {
    const el = host.querySelector(selector);
    if (!el) return null;
    const style = getComputedStyle(el);
    return style.display !== 'none' && Number(style.opacity || 1) > 0.01;
  }

  function expectVisible(selector, label, bucket) {
    const value = visible(selector);
    if (value !== true) fail(bucket, `${label}: ${selector} ${value === null ? 'missing' : 'hidden'}`);
  }

  function expectVisibleIfPresent(selector, label, bucket) {
    if (host.querySelector(selector)) expectVisible(selector, label, bucket);
  }

  function expectHidden(selector, label, bucket) {
    const value = visible(selector);
    if (value === true) fail(bucket, `${label}: ${selector} visible`);
  }

  function expectStroke(selector, expected, label, bucket) {
    const el = host.querySelector(selector);
    if (!el) return;
    const actual = parseFloat(getComputedStyle(el).strokeWidth);
    if (!Number.isFinite(actual) || Math.abs(actual - expected) > 0.06) {
      fail(bucket, `${label}: ${selector} stroke ${Number.isFinite(actual) ? actual : 'none'} (want ${expected})`);
    }
  }

  /* One computed signature covers every style property the tier classes can
     change. The raster expectation comes from this, rather than from a second
     hard-coded style table. */
  function tierSignature() {
    return TIER_SELECTORS.map((selector) => {
      const el = host.querySelector(selector);
      if (!el) return `${selector}:absent`;
      const style = getComputedStyle(el);
      const values = Object.keys(TIER_PROPERTY_READERS).map((property) => style[TIER_PROPERTY_READERS[property]]);
      return `${selector}:${values.join('|')}`;
    }).join(';');
  }

  function auditNoBackLegwear(label) {
    const found = BACK_LEGWEAR_SELECTORS.find((selector) => host.querySelector(selector));
    if (found) fail('legwear', `${label}: ${found}`);
  }

  function legwearSelectors(view) {
    return view === 'front' ? FRONT_LEGWEAR_SELECTORS : SIDE_LEGWEAR_SELECTORS;
  }

  function auditFrontSideLegwear(label, selectors) {
    for (const selector of selectors) {
      const value = visible(selector);
      if (value !== true) fail('front', `${label}: ${selector} ${value === null ? 'missing' : 'hidden'}`);
    }
  }

  function removeSelectors(svg, selectors) {
    const template = document.createElement('template');
    template.innerHTML = svg;
    for (const selector of selectors) template.content.querySelectorAll(selector).forEach((el) => el.remove());
    return template.innerHTML;
  }

  function isolateSelectors(svg, selectors) {
    const template = document.createElement('template');
    template.innerHTML = svg;
    const root = template.content.querySelector('svg');
    if (!root) return template.innerHTML;
    const selected = selectors.flatMap((selector) => Array.from(root.querySelectorAll(selector)));
    const keep = new Set();
    for (const element of selected) {
      for (let node = element; node && node !== root; node = node.parentElement) keep.add(node);
    }
    for (const element of Array.from(root.querySelectorAll('*'))) {
      if (!keep.has(element) && !selected.some((selectedElement) => selectedElement.contains(element))) element.remove();
    }
    return template.innerHTML;
  }

  function auditProfilePet(label) {
    expectVisible('.turn-strap', label, 'profile');
    for (const selector of PET_HARDWARE) expectHidden(selector, label, 'profile');
    expectHidden('.turn-back-wear', label, 'profile');
  }

  function auditProfileTier(size, label) {
    const state = tierState(size);
    if (state.chip) {
      for (const selector of CHIP_HARDWARE) expectHidden(selector, label, 'profile');
    } else {
      auditProfilePet(label);
    }
    expectHidden('.turn-back-wear', label, 'profile');
  }

  function auditTier(size, label) {
    const state = tierState(size);
    const bucket = String(size);
    const root = host.querySelector('svg');
    if (!root) {
      fail(bucket, `${label}: no svg`);
      return;
    }
    if (root.classList.contains('boot-detail-chip') !== state.chip) fail(bucket, `${label}: chip class`);
    if (root.classList.contains('boot-detail-small') !== state.small) fail(bucket, `${label}: small class`);
    if (root.classList.contains('boot-detail-pet') !== state.pet) fail(bucket, `${label}: pet class`);

    const glyph = state.chip && !!host.querySelector('.turn-chip-glyph');
    if (glyph) {
      expectVisible('.turn-chip-glyph', label, bucket);
      expectHidden('.turn-back-wear', label, bucket);
    } else {
      expectHidden('.turn-chip-glyph', label, bucket);
      expectVisible('.turn-back-wear', label, bucket);
    }

    if (state.chip) {
      expectHidden('.turn-back-rim', label, bucket);
      expectVisibleIfPresent('.turn-back-rim-chip', label, bucket);
      expectStroke('.turn-back-rim-chip', 8, label, bucket);
      for (const selector of CHIP_HARDWARE) expectHidden(selector, label, bucket);
      for (const selector of SMALL_DETAILS) expectHidden(selector, label, bucket);
    } else if (state.small) {
      expectVisibleIfPresent('.turn-back-rim', label, bucket);
      expectHidden('.turn-back-rim-chip', label, bucket);
      expectStroke('.turn-back-rim', 3.2, label, bucket);
      for (const selector of SMALL_DETAILS) expectHidden(selector, label, bucket);
      expectVisibleIfPresent('.turn-strap', label, bucket);
      for (const selector of PET_HARDWARE) expectHidden(selector, label, bucket);
    } else {
      expectVisibleIfPresent('.turn-back-rim', label, bucket);
      expectHidden('.turn-back-rim-chip', label, bucket);
      expectStroke('.turn-back-rim', 0.8, label, bucket);
      for (const selector of SMALL_DETAILS) expectVisibleIfPresent(selector, label, bucket);
      expectVisibleIfPresent('.turn-strap', label, bucket);
      for (const selector of PET_HARDWARE) expectHidden(selector, label, bucket);
    }
  }

  /* One canvas per size, reused for every image. Allocating a fresh canvas per
     raster costs ~20ms at 120px (backing-store setup plus the first readback)
     against ~3ms warm, and this suite draws tens of thousands of images. The
     draw and readback below run synchronously inside onload, so concurrent
     decodes cannot interleave mid-frame; getImageData hands back a copy. */
  const rasterCanvases = new Map();
  function rasterSurface(size) {
    let surface = rasterCanvases.get(size);
    if (!surface) {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      surface = { canvas, ctx: canvas.getContext('2d', { willReadFrequently: true }) };
      rasterCanvases.set(size, surface);
    }
    return surface;
  }

  function rasterize(svg, size) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      image.onload = () => {
        const { ctx } = rasterSurface(size);
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(image, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;
        let coverage = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i] > 0) coverage += 1;
        resolve({ data, coverage, size });
      };
      image.onerror = () => reject(new Error(`raster failed at ${size}px`));
      image.src = url;
    });
  }

  function changedPixelStats(a, b, size, regions) {
    if (!a || !b || a.length !== b.length) return { total: Infinity, outside: Infinity };
    let total = 0;
    let outside = 0;
    for (let i = 0; i < a.length; i += 4) {
      if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) > 10) {
        total += 1;
        const pixel = i / 4;
        const x = pixel % size;
        const y = Math.floor(pixel / size);
        if (!regions.some((rect) => x >= rect.x0 && x <= rect.x1 && y >= rect.y0 && y <= rect.y1)) outside += 1;
      }
    }
    return { total, outside };
  }

  function classState(svg) {
    return ['chip', 'small', 'pet'].filter((name) => svg.classList.contains(`boot-detail-${name}`)).join(' ') || 'none';
  }

  async function waitForObserver(svg, expected, timeout = 3000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      if (svg.classList.contains('boot-detail-chip') === expected.chip
        && svg.classList.contains('boot-detail-small') === expected.small
        && svg.classList.contains('boot-detail-pet') === expected.pet) return true;
      await sleep(16);
    }
    return false;
  }

  let tierCss = '';
  try {
    tierCss = await fetch('/src/boot-detail.css').then((response) => {
      if (!response.ok) throw new Error(`stylesheet status ${response.status}`);
      return response.text();
    });
  } catch (err) {
    return {
      pass: false,
      checks: [{ name: 'legwear tier QA stylesheet loaded', ok: false, detail: String(err && err.message || err) }],
    };
  }

  try {
    const loadedStyles = tierLoadedStyles([document, win.document]);
    const contractCss = loadedStyles.css || tierCss;
    const selectorContract = tierSelectorContract(contractCss);
    check('tier CSS selectors and properties are covered by the test inventory',
      selectorContract.unknown.length === 0,
      selectorContract.unknown.length
        ? selectorContract.unknown.join(' · ')
        : `${selectorContract.selectorCount} selectors and ${selectorContract.propertyCount} tier declarations checked across ${loadedStyles.sheetCount} loaded stylesheets`);

    check('tier helper comes from the bundle index.html loads',
      typeof tierState === 'function' && typeof window.spriteDetailTierForWidth === 'undefined',
      typeof window.spriteDetailTierForWidth === 'function'
        ? 'the QA page loaded its own src/sprite-detail.js copy'
        : 'index.html boot bundle only');

    /* Testing the bundle only says something about the shipped code if the
       bundle was built from this source tree. boot-bundle.json records the hash
       of every file it inlined, so compare the sprite-detail.js it carries. */
    try {
      const manifest = await fetch('/tools/boot-bundle.json', { cache: 'no-store' }).then((response) => {
        if (!response.ok) throw new Error(`manifest status ${response.status}`);
        return response.json();
      });
      const entry = Object.keys(manifest.sources || {}).find((name) => name.split('?')[0] === 'src/sprite-detail.js');
      if (!entry) throw new Error('tools/boot-bundle.json lists no src/sprite-detail.js');
      /* boot-bundle.py hashes the file after Python's universal-newline read. */
      const source = await fetch('/src/sprite-detail.js', { cache: 'no-store' }).then((response) => response.text());
      const bytes = new TextEncoder().encode(source.replace(/\r\n/g, '\n'));
      const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (byte) => byte.toString(16).padStart(2, '0')).join('');
      const expected = manifest.sources[entry];
      check('boot bundle carries the current src/sprite-detail.js',
        digest === expected,
        digest === expected
          ? `${entry} matches ${expected.slice(0, 12)}`
          : `source is ${digest.slice(0, 12)} but the bundle records ${expected.slice(0, 12)}; rebuild with tools/boot-bundle.py`);
    } catch (err) {
      check('boot bundle carries the current src/sprite-detail.js', false, String(err && err.message || err));
    }

    const legStyles = Array.from(win.eval('LEG_STYLE_KEYS'));
    const palettes = Array.from(win.eval('PALETTE_KEYS'));
    const frames = turnFrames();
    const backFrames = frames.filter((frame) => frame.view === 'back');
    const frontSideFrames = frames.filter((frame) => frame.view !== 'back');
    const profileFrames = frames.filter((frame) => frame.view === 'side');
    const expectedBackCombinations = legStyles.length * palettes.length * backFrames.length;
    const expectedFrontSideCombinations = legStyles.length * palettes.length * frontSideFrames.length;
    const expectedFrontSideChecks = expectedFrontSideCombinations * SIZES.length;
    const expectedProfileCombinations = palettes.length * profileFrames.length * SIZES.length;
    const expectedProfileRenders = expectedProfileCombinations;
    const combinations = legStyles.length * palettes.length * frames.length;
    const delta = { 34: { expected: 0, matched: 0 }, 49: { expected: 0, matched: 0 }, 120: { expected: 0, matched: 0 } };
    const deltaPairs = { 34: 0, 49: 0, 120: 0 };
    let backCombinations = 0;
    let frontSideCombinations = 0;
    let frontSideChecks = 0;
    let frontSideRenders = 0;
    let profileCombinations = 0;
    let profileRenders = 0;
    let backPresenceRenders = 0;
    let renders = 0;
    let rasterFailures = 0;
    let blankFailures = 0;

    let boundarySamples = 0;
    let staleSamples = 0;
    const boundaryWidths = [48, 49, 86, 87, 128, 129];
    const transitionWidths = [48, 49, 86, 87, 128, 129, 48, 129, 49, 86, 128, 87];

    /* The classes under test must come from the shipped bundle, so the
       observer fixture lives inside index.html's own document: its
       ResizeObserver and MutationObserver are the bundled ones. */
    const observerDoc = win.document;
    let observerHost = observerDoc.getElementById('qa-tier-observer');
    if (!observerHost) {
      observerHost = observerDoc.createElement('div');
      observerHost.id = 'qa-tier-observer';
      observerHost.setAttribute('aria-hidden', 'true');
      observerHost.style.cssText = 'position:fixed;left:-5000px;top:0;width:34px;height:34px;overflow:hidden;pointer-events:none;';
      (observerDoc.body || observerDoc.documentElement).appendChild(observerHost);
    }

    /* Size the observed SVG itself, so no game stylesheet can pin its box. The
       idle motion is left running on purpose: its rotation used to inflate the
       measured bounding box (a 48px sprite read 49-50px) and flip the tier, so
       these samples prove the observer measures the unrotated box. */
    function sizeObserverFixture(svg, width) {
      observerHost.style.width = `${width}px`;
      observerHost.style.height = `${width}px`;
      if (!svg) return;
      svg.style.setProperty('display', 'block', 'important');
      svg.style.setProperty('width', `${width}px`, 'important');
      svg.style.setProperty('height', `${width}px`, 'important');
    }

    function mountObserverFixture(base, width) {
      observerHost.innerHTML = base;
      const svg = observerHost.querySelector('svg');
      sizeObserverFixture(svg, width);
      return svg;
    }

    async function auditObserver() {
      /* Exercise the actual ResizeObserver before the raster phase, while the
         renderer is not competing with thousands of decoded QA images. */
      const observerFrame = backFrames[0];
      for (const style of legStyles) {
        for (const size of SIZES) {
          const base = renderSprite(style, 'native', observerFrame, `observer-${style}-${size}`);
          const svg = mountObserverFixture(base, size);
          const expected = tierState(size);
          if (!svg || !(await waitForObserver(svg, expected))) {
            fail('observer', `${style}@${size}: classes ${svg ? svg.getAttribute('class') : 'missing'}`);
          }
        }
      }

      for (const style of legStyles) {
        const base = renderSprite(style, 'native', observerFrame, `boundary-${style}`);
        const svg = mountObserverFixture(base, 34);
        if (!svg || !(await waitForObserver(svg, tierState(34)))) {
          fail('observer', `${style}@34: classes ${svg ? classState(svg) : 'missing'}`);
          continue;
        }

        for (const width of boundaryWidths) {
          sizeObserverFixture(svg, width);
          const expected = tierState(width);
          if (!(await waitForObserver(svg, expected))) {
            fail('boundary', `${style}@${width}: expected ${expected.chip ? 'chip ' : ''}${expected.small ? 'small ' : ''}${expected.pet ? 'pet' : ''}`.trim() + `, got ${classState(svg)}`);
          } else {
            boundarySamples += 1;
          }
        }

        for (const width of transitionWidths) {
          sizeObserverFixture(svg, width);
          const expected = tierState(width);
          if (!(await waitForObserver(svg, expected))) {
            fail('stale', `${style}@${width}: expected ${expected.chip ? 'chip ' : ''}${expected.small ? 'small ' : ''}${expected.pet ? 'pet' : ''}`.trim() + `, got ${classState(svg)}`);
          } else {
            staleSamples += 1;
          }
        }
      }

      observerHost.remove();
    }

    /* Inline the real tier stylesheet so every image keeps the live cascade.
       The tiered and untiered pair share the target size. */
    const embed = (svg) => svg.replace(/(<svg[^>]*>)/, `$1<style>${tierCss}</style>`);
    const rasterOrFail = async (svg, size, label, isTiered) => {
      try {
        return await rasterize(embed(svg), size);
      } catch (err) {
        rasterFailures += 1;
        fail('raster', `${label}@${size}${isTiered ? '' : ' baseline'}: ${err && err.message || err}`);
        return null;
      }
    };

    function regionRectsForSelectors(size, selectors, padding = 3) {
      const hostRect = host.getBoundingClientRect();
      if (!hostRect.width) return [];
      const regions = [];
      const toCanvas = (value, origin, extent) => ((value - origin) / extent) * size;
      for (const selector of selectors) {
        for (const el of host.querySelectorAll(selector)) {
          const rect = el.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) continue;
          const x0 = toCanvas(rect.left, hostRect.left, hostRect.width);
          const y0 = toCanvas(rect.top, hostRect.top, hostRect.height);
          const x1 = toCanvas(rect.right, hostRect.left, hostRect.width);
          const y1 = toCanvas(rect.bottom, hostRect.top, hostRect.height);
          regions.push({
            x0: Math.max(0, Math.floor(x0) - padding),
            y0: Math.max(0, Math.floor(y0) - padding),
            x1: Math.min(size - 1, Math.ceil(x1) + padding),
            y1: Math.min(size - 1, Math.ceil(y1) + padding),
          });
        }
      }
      return regions;
    }

    function currentRegions(size) {
      return regionRectsForSelectors(size, TIER_SELECTORS);
    }

    async function buildPair(base, plainSvg, size, label, audit) {
      const tieredSvg = addClasses(base, tierClasses(size));
      host.style.width = `${size}px`;
      host.style.height = `${size}px`;
      host.innerHTML = tieredSvg;
      audit(size, label);
      const tieredSignature = tierSignature();
      const tieredRegions = currentRegions(size);
      host.innerHTML = plainSvg;
      const plainSignature = tierSignature();
      const plainRegions = currentRegions(size);
      const expected = tieredSignature !== plainSignature;
      const regions = [...tieredRegions, ...plainRegions];
      const [tieredRaster, plainRaster] = await Promise.all([
        rasterOrFail(tieredSvg, size, label, true),
        rasterOrFail(plainSvg, size, label, false),
      ]);
      return { size, expected, regions, tieredRaster, plainRaster };
    }

    async function auditFrontSideRaster(base, label, selectors, view) {
      const size = 120;
      /* The front body covers the front leg pair at this size. Remove the body
         from both fixtures so the raster still proves the legs are drawn. */
      const actualSvg = view === 'front' ? isolateSelectors(base, selectors) : base;
      const withoutLegwear = view === 'front'
        ? isolateSelectors(removeSelectors(base, selectors), selectors)
        : removeSelectors(base, selectors);
      host.style.width = `${size}px`;
      host.style.height = `${size}px`;
      host.innerHTML = actualSvg;
      const regions = regionRectsForSelectors(size, selectors, 8);
      const [actual, baseline] = await Promise.all([
        rasterOrFail(actualSvg, size, `${label} front/side`, true),
        rasterOrFail(withoutLegwear, size, `${label} no-legs`, false),
      ]);
      if (!actual || !baseline) return false;
      const stats = changedPixelStats(actual.data, baseline.data, size, regions);
      if (!regions.length || stats.total === 0 || stats.outside > 0) {
        fail('front', `${label}@${size}: ${!regions.length ? 'no legwear region' : stats.total === 0 ? 'no visible legwear pixels' : `${stats.outside} pixels outside legwear regions`}`);
        return false;
      }
      frontSideRenders += 1;
      return true;
    }

    function reportPair(pair, label) {
      if (!pair.tieredRaster || !pair.plainRaster) return false;
      const { size, expected, regions, tieredRaster, plainRaster } = pair;
      for (const [kind, result] of [['tiered', tieredRaster], ['baseline', plainRaster]]) {
        if (result.coverage < 16) {
          blankFailures += 1;
          fail('raster', `${label}@${size} ${kind}: only ${result.coverage} covered pixels`);
        }
      }
      const stats = changedPixelStats(tieredRaster.data, plainRaster.data, size, regions);
      if (expected) delta[size].expected += 1;
      deltaPairs[size] += 1;
      let problem = '';
      if (expected && !regions.length) problem = 'no tier-sensitive region resolved';
      else if (expected && stats.total === 0) problem = 'no changed pixels in tier regions';
      else if (expected && stats.outside > 0) problem = `${stats.outside} changed pixels outside tier regions`;
      else if (!expected && stats.total > 0) problem = `${stats.total} unexpected changed pixels`;
      if (problem) {
        failDelta(size, `${label}: ${problem}`);
        return false;
      }
      delta[size].matched += 1;
      return true;
    }

    await auditObserver();

    /* Every DOM mount, audit, computed signature and region read below runs
       synchronously between awaits, so combinations can be batched without
       sharing the fixture mid-read. Batches keep a dozen or more SVG decodes
       in flight: one alone costs ~14ms, eight together ~4ms each. */
    /* 6 styles × 54 palettes × 4 turns is ~1,300 combinations, each rasterising
       two SVGs per size at three sizes. At 8 in flight that is a ten-minute
       suite on a warm machine and a timeout on a loaded one; more concurrency
       is the only lever that keeps the exhaustive matrix and the wall time. */
    const COMBINATION_BATCH = 16;

    async function runCombination(styleIndex, paletteIndex, frameIndex) {
      const style = legStyles[styleIndex];
      const palette = palettes[paletteIndex];
      const frame = frames[frameIndex];
      const label = `${style}/${palette}/${frame.label}`;
      let base;
      try {
        base = renderSprite(style, palette, frame, `${styleIndex}-${paletteIndex}-${frameIndex}`);
      } catch (err) {
        fail('raster', `${label}: render ${err && err.message || err}`);
        rasterFailures += 1;
        return;
      }

      if (frame.view !== 'back') {
        const legwear = legwearSelectors(frame.view);
        for (const size of SIZES) {
          host.style.width = `${size}px`;
          host.style.height = `${size}px`;
          host.innerHTML = base;
          auditNoBackLegwear(label);
          auditFrontSideLegwear(label, legwear);
          frontSideChecks += 1;
        }
        await auditFrontSideRaster(base, label, legwear, frame.view);
        frontSideCombinations += 1;
        return;
      }
      backCombinations += 1;

      const plainSvg = addClasses(base, '');
      const pairs = await Promise.all(SIZES.map((size) => buildPair(base, plainSvg, size, label, auditTier)));
      for (const pair of pairs) {
        if (reportPair(pair, label)) renders += 1;
      }
    }

    const combinationKeys = [];
    for (let styleIndex = 0; styleIndex < legStyles.length; styleIndex += 1) {
      for (let paletteIndex = 0; paletteIndex < palettes.length; paletteIndex += 1) {
        for (let frameIndex = 0; frameIndex < frames.length; frameIndex += 1) {
          combinationKeys.push([styleIndex, paletteIndex, frameIndex]);
        }
      }
    }
    for (let start = 0; start < combinationKeys.length; start += COMBINATION_BATCH) {
      await Promise.all(combinationKeys
        .slice(start, start + COMBINATION_BATCH)
        .map(([styleIndex, paletteIndex, frameIndex]) => runCombination(styleIndex, paletteIndex, frameIndex)));
    }

    /* Back boots have no pet-visible hardware in the back view. Exercise the
       profile boot, where the pet tier does hide the buckle and fold. */
    const PROFILE_BATCH = 12;
    const profileKeys = [];
    for (const palette of palettes) {
      for (const frame of profileFrames) profileKeys.push([palette, frame]);
    }
    for (let start = 0; start < profileKeys.length; start += PROFILE_BATCH) {
      await Promise.all(profileKeys.slice(start, start + PROFILE_BATCH).map(async ([palette, frame]) => {
        await Promise.all(SIZES.map(async (size) => {
          const label = `boot/${palette}/${frame.label}@${size}`;
          let base;
          try {
            base = renderSprite('boot', palette, frame, `profile-${palette}/${frame.turn}`);
          } catch (err) {
            fail('raster', `${label}: render ${err && err.message || err}`);
            rasterFailures += 1;
            return;
          }
          const plainSvg = addClasses(base, '');
          const pair = await buildPair(base, plainSvg, size, label, () => auditProfileTier(size, label));
          profileCombinations += 1;
          if (reportPair(pair, label)) profileRenders += 1;
        }));
      }));
    }

    /* A tiered-vs-untiered back pair has no positive 120px delta because the
       pet tier only removes hardware that is absent from the back view. Keep
       a separate positive fixture per leg style: compare the rendered back
       legwear against the same sprite with that legwear removed, so losing the
       entire back pair cannot pass as a no-op. */
    for (const style of legStyles) {
      const palette = palettes[0];
      const frame = backFrames[0];
      const label = `back-presence/${style}/${palette}/${frame.label}`;
      let base;
      try {
        base = renderSprite(style, palette, frame, `back-presence-${style}`);
      } catch (err) {
        fail('backPresence', `${label}: render ${err && err.message || err}`);
        continue;
      }
      const actualSvg = addClasses(base, tierClasses(120));
      const withoutLegwear = removeSelectors(actualSvg, BACK_LEGWEAR_SELECTORS);
      host.style.width = '120px';
      host.style.height = '120px';
      host.innerHTML = actualSvg;
      const regions = regionRectsForSelectors(120, BACK_LEGWEAR_SELECTORS, 8);
      const [actual, baseline] = await Promise.all([
        rasterOrFail(actualSvg, 120, label, true),
        rasterOrFail(withoutLegwear, 120, `${label} no-legwear`, false),
      ]);
      if (!actual || !baseline) continue;
      const stats = changedPixelStats(actual.data, baseline.data, 120, regions);
      if (!regions.length || stats.total === 0 || stats.outside > 0) {
        fail('backPresence', `${label}: ${!regions.length ? 'no back-legwear region' : stats.total === 0 ? 'no visible back-legwear pixels' : `${stats.outside} pixels outside back-legwear regions`}`);
      } else {
        backPresenceRenders += 1;
      }
    }

    host.innerHTML = '';
    const deltaDetail = (size) => `${delta[size].matched}/${deltaPairs[size]} same-size pairs checked · ${delta[size].expected} expected positive`;

    const pairCount = expectedBackCombinations * SIZES.length;
    check('coverage includes every leg style, palette, turn frame, and size',
      legStyles.length > 0 && palettes.length > 0 && frames.length > 0
        && backCombinations === expectedBackCombinations
        && frontSideCombinations === expectedFrontSideCombinations
        && frontSideChecks === expectedFrontSideChecks
        && frontSideRenders === expectedFrontSideCombinations
        && profileCombinations === expectedProfileCombinations
        && profileRenders === expectedProfileRenders
        && renders === pairCount,
      `${legStyles.length} styles × ${palettes.length} palettes × ${frames.length} turns = ${combinations} combinations; ${backCombinations} back × ${SIZES.length} sizes = ${pairCount} raster pairs; ${frontSideCombinations} front/side × ${SIZES.length} sizes = ${frontSideChecks} presence/absence checks; ${frontSideRenders} front/side 120px legwear rasters; ${profileCombinations} profile boot pairs at ${SIZES.join('/')}px`);
    check('front and side turn frames have no back legwear',
      failures.legwear.length === 0,
      failures.legwear.length ? failText('legwear') : `${frontSideChecks} size checks`);
    check('front and side legwear is present and rasterized',
      failures.front.length === 0,
      failures.front.length ? failText('front') : `${frontSideRenders}/${expectedFrontSideCombinations} view rasters`);
    check('profile boot tiers have expected hardware visibility at 34/49/120px',
      failures.profile.length === 0,
      failures.profile.length ? failText('profile') : `${profileCombinations} boot frames checked`);
    check('every leg style has positive 120px back legwear pixels',
      failures.backPresence.length === 0 && backPresenceRenders === legStyles.length,
      failures.backPresence.length ? failText('backPresence') : `${backPresenceRenders}/${legStyles.length} back fixtures`);
    check('generated sprite markup stays within the tier contract',
      markupUnknown.size === 0,
      markupUnknown.size ? Array.from(markupUnknown).join(' · ') : `${markupTagCount} tagged sprite elements checked`);
    check('34px chip tier has the expected computed visibility',
      failures[34].length === 0,
      failures[34].length ? failText(34) : `${backCombinations} back combinations · glyph, rim and hidden hardware checked`);
    check('49px small tier has the expected computed visibility',
      failures[49].length === 0,
      failures[49].length ? failText(49) : `${backCombinations} back combinations · 3.2px rim and hidden back details checked`);
    check('120px pet tier has the expected computed visibility',
      failures[120].length === 0,
      failures[120].length ? failText(120) : `${backCombinations} back combinations · 0.8px rim and visible back details checked`);
    check('34px chip raster matches same-size untiered baseline',
      deltaFailures[34].length === 0,
      deltaFailures[34].length ? deltaFailText(34) : deltaDetail(34));
    check('49px small raster matches same-size untiered baseline',
      deltaFailures[49].length === 0,
      deltaFailures[49].length ? deltaFailText(49) : deltaDetail(49));
    check('120px pet raster matches same-size untiered baseline',
      deltaFailures[120].length === 0,
      deltaFailures[120].length ? deltaFailText(120) : deltaDetail(120));
    check('every tiered and baseline raster is non-empty',
      blankFailures === 0,
      blankFailures ? `${blankFailures} blank renders` : `${renders} tier pairs compared`);
    check('bundled ResizeObserver assigns the expected 34/49/120 classes',
      failures.observer.length === 0,
      failures.observer.length ? failText('observer') : `${legStyles.length * SIZES.length} observer samples in index.html`);
    check('tier boundaries are exact at 48/49, 86/87, and 128/129',
      failures.boundary.length === 0 && boundarySamples === legStyles.length * boundaryWidths.length,
      failures.boundary.length ? failText('boundary') : `${boundarySamples} boundary samples`);
    check('resize transitions clear stale tier classes',
      failures.stale.length === 0 && staleSamples === legStyles.length * transitionWidths.length,
      failures.stale.length ? failText('stale') : `${staleSamples} transition samples`);
    check('no rasterization errors',
      rasterFailures === 0,
      rasterFailures ? `${rasterFailures} errors` : `${renders * 2 + profileRenders * 2 + frontSideRenders * 2 + backPresenceRenders * 2} images rasterized`);

    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    return {
      pass: false,
      checks: checks.concat([{ name: 'legwear tier QA completed', ok: false, detail: String(err && err.message || err) }]),
    };
  }
}
