/* Real-screen tier measurement QA.

   Runs inside the real game frame (game-page-test.html?case=legwear-tier-measurement)
   so the samples are the sprites the game actually paints, not QA fixtures:

     - the Hollow screen (the active pet and its avatar chip)
     - the Collection grid (sprite cards)
     - the Roster browser (card art)
     - the Codex grid (type card art)
     - one padded, one bordered, and one padded-and-bordered sprite

   The tier boundaries are defined against the unrotated CSS box. computed width
   is that box (the app sets `* { box-sizing: border-box }`, so it is the border
   box, which is also the box the old getBoundingClientRect measurement returned
   before the idle motion rotated it). These checks prove the classes the live
   observer assigns still agree with that measurement on real screens, and that
   padding and borders do not shift it. */

async function runLegwearTierMeasurementTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const round = (n) => Math.round(n * 100) / 100;
  const tierState = window.spriteDetailTierForWidth;

  const tierName = (state) => [state.chip ? 'chip' : '', state.small ? 'small' : '', state.pet ? 'pet' : '']
    .filter(Boolean).join(' ') || 'none';
  const className = (el) => ['chip', 'small', 'pet']
    .filter((name) => el.classList.contains(`boot-detail-${name}`)).join(' ') || 'none';

  const measureOf = (el) => {
    const style = getComputedStyle(el);
    const width = parseFloat(style.width);
    const height = parseFloat(style.height);
    const rect = el.getBoundingClientRect();
    return {
      width: Number.isFinite(width) ? round(width) : null,
      height: Number.isFinite(height) ? round(height) : null,
      rect: round(rect.width),
      rectHeight: round(rect.height),
      box: style.boxSizing,
      padding: `${round(parseFloat(style.paddingLeft) || 0)}/${round(parseFloat(style.paddingRight) || 0)}`,
      border: `${round(parseFloat(style.borderLeftWidth) || 0)}/${round(parseFloat(style.borderRightWidth) || 0)}`,
      anim: style.animationName,
    };
  };

  /* Poll for the state a check is about, never for a node and then measure on
     the next tick: a parallel gate starves the renderer, so a mounted sprite
     can still have zero layout width and the observer may not have written its
     tier classes yet. 45s is far past any healthy frame on a busy machine. */
  const waitFor = async (probe, label, timeout = 45000) => {
    const start = Date.now();
    let lastError = null;
    while (Date.now() - start < timeout) {
      try {
        const value = probe();
        if (value) return value;
      } catch (err) {
        lastError = err;
      }
      await sleep(50);
    }
    throw new Error(`timed out waiting for ${label}${lastError ? ` (${lastError.message})` : ''}`);
  };

  const spritesIn = (root) => [...root.querySelectorAll('svg.sprite-motion')]
    .filter((el) => el.getBoundingClientRect().width > 0);

  /* computed width is the content box for box-sizing: content-box, so a padded
     content-box sprite would measure smaller than its painted box. The app sets
     `* { box-sizing: border-box }`, so record any real sprite that escapes it. */
  const paddedSprites = [];

  /* Sample the distinct sprite sizes a screen paints, then compare the classes
     the live observer left on each one with the tier its measured width maps to. */
  const auditScreen = async (label, root) => {
    await waitFor(() => {
      const painted = spritesIn(root);
      return painted.length > 0 && painted.every((el) => className(el) !== 'none');
    }, `${label} sprites painted and tiered`, 20000).catch(() => null);
    const all = spritesIn(root);
    const seen = new Set();
    const samples = [];
    const problems = [];
    let rotated = 0;
    for (const el of all) {
      const m = measureOf(el);
      const key = `${m.width}x${m.height}`;
      if (seen.has(key)) continue;
      seen.add(key);
      samples.push(m);
      if (Math.abs(m.rect - (m.width || 0)) > 0.5) rotated += 1;
      if (m.width == null) {
        problems.push(`${key}: no resolvable computed width`);
        continue;
      }
      const expected = tierName(tierState(m.width));
      const actual = className(el);
      if (m.box !== 'border-box' || m.padding !== '0/0' || m.border !== '0/0') {
        paddedSprites.push(`${label} ${m.width}px: box ${m.box} pad ${m.padding} border ${m.border}`);
      }
      if (expected !== actual) problems.push(`${m.width}px: expected ${expected}, observer left ${actual}`);
      if (samples.length >= 8) break;
    }
    check(`${label} sprites are tiered from their unrotated box`,
      all.length > 0 && problems.length === 0,
      problems.length
        ? problems.slice(0, 4).join(' · ')
        : `${all.length} sprite(s), ${samples.length} distinct size(s) · ${rotated} rotated box(es) ignored`);
    return samples;
  };

  try {
    if (typeof tierState !== 'function') throw new Error('spriteDetailTierForWidth is missing from the boot bundle');
    if (typeof spriteSVG !== 'function') throw new Error('spriteSVG is missing');

    await waitFor(() => spritesIn(document).length, 'a painted Hollow sprite');

    const hollow = await auditScreen('Hollow', document);

    document.querySelector('[data-tab="collection"]').click();
    await waitFor(() => spritesIn(document.querySelector('.collection-grid')).length > 0, 'Collection card art');
    const collection = await auditScreen('Collection', document.querySelector('.collection-grid'));

    document.querySelector('[data-tab="codex"]').click();
    await waitFor(() => spritesIn(document.querySelector('[data-codex-grid]')).length > 0, 'Codex card art');
    const codex = await auditScreen('Codex', document.querySelector('[data-codex-grid]'));

    App.go('roster');
    await waitFor(() => spritesIn(document.querySelector('[data-roster-grid]')).length > 0, 'Roster card art');
    const roster = await auditScreen('Roster', document.querySelector('[data-roster-grid]'));

    check('real sprites are border-box with no padding or border',
      paddedSprites.length === 0,
      paddedSprites.length
        ? paddedSprites.slice(0, 4).join(' · ')
        : 'every sampled sprite is a border-box with no padding or border, so its computed width is the box the bounding rect measured');

    /* Padded and bordered sprites, mounted in the live document so the app's own
       `* { box-sizing: border-box }` cascade applies. */
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-6000px;top:0;display:block;';
    document.body.appendChild(host);
    const frame = GENERATED_FRAMES.find((entry) => entry && entry.view === 'back');
    const render = () => {
      host.innerHTML = spriteSVG({
        id: 'legwear-measure-fixture', name: 'measure fixture', element: 'bloom', stage: 'sprite',
        breed: 'breed', legs: 'boot', palette: 'native', hat: 'none', hair: 'none', scarf: 'none',
      }, {
        vectorOnly: true,
        view: 'back',
        backTurn: Number(frame.turn),
        backStep: Number(frame.backStep) || 0,
        still: true,
      });
      return host.querySelector('svg');
    };

    const cases = [
      { label: 'padding', css: 'box-sizing:content-box;padding:6px;' },
      { label: 'border', css: 'box-sizing:content-box;border:3px solid #f0f;' },
      { label: 'padding+border', css: 'box-sizing:border-box;padding:6px;border:3px solid #f0f;' },
    ];
    const padded = [];
    for (const entry of cases) {
      const svg = render();
      svg.style.setProperty('animation', 'none', 'important');
      svg.style.cssText += `;width:48px;height:48px;${entry.css}`;
      const sample = await waitFor(() => {
        const m = measureOf(svg);
        return m.width != null && className(svg) !== 'none' ? m : null;
      }, `observer classes on the ${entry.label} fixture`, 20000).catch(() => measureOf(svg));
      padded.push({ label: entry.label, ...sample, classes: className(svg), expected: tierName(tierState(sample.width)) });
    }
    const paddingProblems = padded.filter((entry) => entry.width !== 48 || entry.classes !== entry.expected);
    check('padded and bordered sprites measure their 48px CSS box',
      paddingProblems.length === 0,
      paddingProblems.length
        ? paddingProblems.map((e) => `${e.label}: computed ${e.width}px classes ${e.classes} (want ${e.expected})`).join(' · ')
        : padded.map((e) => `${e.label}: computed ${e.width}px, rect ${e.rect}px, pad ${e.padding}/${e.border} → ${e.classes}`).join(' · '));

    host.remove();

    return {
      pass: checks.every((entry) => entry.ok),
      checks,
      samples: { hollow, collection, codex, roster, padded },
    };
  } catch (err) {
    return {
      pass: false,
      checks: checks.concat([{ name: 'real-screen measurement QA completed', ok: false, detail: String(err && err.message || err) }]),
    };
  }
}
