/* Sampled legwear-tier mutation QA.

   This deliberately does not run the full matrix. It renders one 34px back
   fixture and proves that the checks catch a removed tier declaration, an
   altered tier declaration, and a raster pair with the tier cascade removed. */

async function runLegwearTierMutationTest(win) {
  const host = document.getElementById('qa-host');
  const stockLink = document.querySelector('link[data-tier-css]');
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  function tierClasses(size) {
    const state = win.spriteDetailTierForWidth(size);
    return [
      state.chip ? 'boot-detail-chip' : '',
      state.small ? 'boot-detail-small' : '',
      state.pet ? 'boot-detail-pet' : '',
    ].filter(Boolean).join(' ');
  }

  function addClasses(svg, classes) {
    return svg.replace(/class="sprite-motion([^"]*)"/, (_, rest) => `class="sprite-motion${rest}${classes ? ` ${classes}` : ''}"`);
  }

  function visible(selector) {
    const el = host.querySelector(selector);
    if (!el) return null;
    const style = getComputedStyle(el);
    return style.display !== 'none' && Number(style.opacity || 1) > 0.01;
  }

  function auditVisibility(svg, css) {
    host.style.width = '34px';
    host.style.height = '34px';
    if (stockLink) stockLink.disabled = true;
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    host.innerHTML = svg;
    const failures = [];
    if (visible('.turn-chip-glyph') !== true) failures.push('.turn-chip-glyph hidden');
    if (visible('.turn-back-wear') === true) failures.push('.turn-back-wear visible');
    style.remove();
    if (stockLink) stockLink.disabled = false;
    return failures;
  }

  function rasterize(svg, size) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(image, 0, 0, size, size);
        resolve(ctx.getImageData(0, 0, size, size).data);
      };
      image.onerror = () => reject(new Error(`raster failed at ${size}px`));
      image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }

  function embed(svg, css) {
    return svg.replace(/(<svg[^>]*>)/, `$1<style>${css}</style>`);
  }

  function changedPixels(a, b) {
    if (!a || !b || a.length !== b.length) return Infinity;
    let changed = 0;
    for (let i = 0; i < a.length; i += 4) {
      if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1])
        + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) > 10) changed += 1;
    }
    return changed;
  }

  async function rasterPair(tieredSvg, plainSvg, css) {
    const [tiered, plain] = await Promise.all([
      rasterize(embed(tieredSvg, css), 34),
      rasterize(embed(plainSvg, css), 34),
    ]);
    return changedPixels(tiered, plain);
  }

  try {
    const css = await fetch('/src/boot-detail.css').then((response) => {
      if (!response.ok) throw new Error(`stylesheet status ${response.status}`);
      return response.text();
    });
    if (!stockLink) throw new Error('stock tier stylesheet link is missing');
    if (!host) throw new Error('sampled QA host is missing');
    if (typeof win.spriteDetailTierForWidth !== 'function') throw new Error('sprite-detail tier helper is missing');

    const styles = Array.from(win.eval('LEG_STYLE_KEYS'));
    const palettes = Array.from(win.eval('PALETTE_KEYS'));
    const backFrames = Array.from(win.eval('GENERATED_FRAMES'))
      .filter((entry) => entry && entry.view === 'back');
    if (!styles.length || !palettes.length || !backFrames.length) throw new Error('sampled sprite inputs are missing');

    const renderSample = (legStyle, palette, frame) => win.spriteSVG({
      id: 'legwear-tier-mutation-sample',
      name: 'Legwear tier mutation QA',
      element: 'bloom',
      stage: 'sprite',
      breed: 'breed',
      legs: legStyle,
      palette,
      hat: 'none',
      hair: 'none',
      scarf: 'none',
    }, {
      vectorOnly: true,
      view: 'back',
      backTurn: Number(frame.turn),
      backStep: Number(frame.backStep) || 0,
      still: true,
    });

    let base = '';
    for (const legStyle of styles) {
      for (const frame of backFrames) {
        const candidate = renderSample(legStyle, palettes[0], frame);
        if (candidate && candidate.includes('turn-chip-glyph')) {
          base = candidate;
          break;
        }
      }
      if (base) break;
    }
    if (!base || !/^<svg\b/.test(base)) throw new Error('no sampled back fixture contains a chip glyph');

    const tiered = addClasses(base, tierClasses(34));
    const plain = addClasses(base, '');

    const controlFailures = auditVisibility(tiered, css);
    check('sampled control passes the visibility audit',
      controlFailures.length === 0,
      controlFailures.length ? controlFailures.join(' · ') : 'chip glyph visible, back wear hidden');

    const removedRuleCss = css.replace(/\.sprite-motion\.boot-detail-chip \.turn-chip-glyph\s*\{[^}]*\}/, '');
    const removedFailures = auditVisibility(tiered, removedRuleCss);
    check('removed chip-glyph tier declaration is caught by the visibility audit',
      removedFailures.some((entry) => entry.includes('.turn-chip-glyph')),
      removedFailures.join(' · ') || 'visibility audit missed the removed declaration');

    const alteredCss = `${css}\n.sprite-motion.boot-detail-chip .turn-chip-glyph { display: none; }`;
    const alteredFailures = auditVisibility(tiered, alteredCss);
    check('altered chip-glyph tier declaration is caught by the visibility audit',
      alteredFailures.some((entry) => entry.includes('.turn-chip-glyph')),
      alteredFailures.join(' · ') || 'visibility audit missed the altered declaration');

    const controlRaster = await rasterPair(tiered, plain, css);
    check('sampled control has a positive tier raster delta',
      controlRaster > 0,
      `${controlRaster} changed pixels`);

    const removedCssRaster = await rasterPair(tiered, plain, '');
    check('removing the tier cascade is caught by the raster delta check',
      removedCssRaster === 0,
      `${removedCssRaster} changed pixels without tier declarations`);

    /* The observer must measure the unrotated box. At 48px the idle motion
       rotates the sprite, so a reverted getBoundingClientRect measurement reads
       49-50px and drops the chip tier. Wait for a rotated frame, then compare
       the classes the observer left with what the reverted measurement implies. */
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const doc = win.document;
    const observerHost = doc.createElement('div');
    observerHost.style.cssText = 'position:fixed;left:-5000px;top:0;width:48px;height:48px;overflow:hidden;pointer-events:none;';
    doc.body.appendChild(observerHost);
    observerHost.innerHTML = addClasses(base, '');
    const observed = observerHost.querySelector('svg');
    observed.style.setProperty('display', 'block', 'important');
    observed.style.setProperty('width', '48px', 'important');
    observed.style.setProperty('height', '48px', 'important');

    const expectedClasses = tierClasses(48);
    const observedClasses = () => ['boot-detail-chip', 'boot-detail-small', 'boot-detail-pet']
      .filter((name) => observed.classList.contains(name)).join(' ');
    const settleDeadline = Date.now() + 4000;
    while (Date.now() < settleDeadline && observedClasses() !== expectedClasses) await sleep(16);
    const measuredClasses = observedClasses();

    /* The sample must rotate whichever idle rhythm the sprite was dealt:
       recent families glide and bob without changing their bounding box, so
       the boundary probe drives its own rotation instead of waiting on a
       particular animation. */
    const spin = doc.createElement('style');
    spin.textContent = '@keyframes legwearQaSpin { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.12); } }';
    doc.head.appendChild(spin);
    observed.style.transformOrigin = '60px 104px';
    observed.style.animation = 'legwearQaSpin 0.9s linear infinite';
    let rotatedWidth = observed.getBoundingClientRect().width;
    const rotateDeadline = Date.now() + 3000;
    while (Date.now() < rotateDeadline && rotatedWidth <= 48.2) {
      await sleep(16);
      rotatedWidth = observed.getBoundingClientRect().width;
    }

    check('observer assigns the 48px chip tier with the idle motion running',
      measuredClasses === expectedClasses,
      `classes ${measuredClasses || 'none'} (want ${expectedClasses}) · computed ${parseFloat(win.getComputedStyle(observed).width)}px · animation ${win.getComputedStyle(observed).animationName}`);

    const reverted = win.spriteDetailTierForWidth(rotatedWidth);
    check('reverting to getBoundingClientRect fails the 48px boundary sample',
      rotatedWidth > 48.2 && reverted.chip === false,
      `bounding rect ${rotatedWidth.toFixed(2)}px → tier ${reverted.chip ? 'chip' : reverted.small ? 'small' : 'none'} (a revert would flip the 48px sample away from chip)`);

    observed.style.animation = '';
    spin.remove();
    observerHost.remove();

    host.innerHTML = '';
    return { pass: checks.every((entry) => entry.ok), checks };
  } catch (err) {
    return {
      pass: false,
      checks: checks.concat([{ name: 'sampled mutation QA completed', ok: false, detail: String(err && err.message || err) }]),
    };
  }
}
