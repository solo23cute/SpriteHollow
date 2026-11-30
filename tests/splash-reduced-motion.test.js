/* Reduced-motion splash regression.

   The boot splash picks its loading duration and its motion from
   prefers-reduced-motion at show time. The runner calls Chrome's DevTools
   Emulation.setEmulatedMedia before the document boots, so this suite runs on
   the real media query, not a reduce-motion class (the media run asserts the
   class is absent). It pins the four promises the CSS and script make:

   - nothing animates;
   - the title reaches readiness on the short reduced-motion budget;
   - the loading copy clears at readiness;
   - Escape still leaves, even while the splash is held open.

   The splash is held (hold: true) so the ready state and cleared loading copy
   can be inspected before the run dismisses it with Escape. */

async function runSplashReducedMotionTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));
  let realNow = null;
  let testNow = 0;

  /* CSSAnimations only: transitions are not the concern of this suite. */
  const animationsIn = (root) => document.getAnimations().filter((animation) => {
    const target = animation.effect && animation.effect.target;
    return !!animation.animationName && !!target && (target === root || root.contains(target));
  });
  const describe = (animations) => animations
    .map((animation) => (animation.effect.pseudoElement || 'element') + ':' + animation.animationName)
    .join(', ') || '0 animations';

  try {
    if (typeof window.showBootLoading !== 'function') {
      add('showBootLoading is available', false);
      return { pass: false, checks };
    }
    /* ?calm=1 exercises the in-app Calm setting instead of the OS preference:
       the same page, the same assertions, with reduce-motion on <html>. */
    const params = new URLSearchParams(window.location.search);
    const calm = params.get('calm') === '1';
    const plate = params.get('plate') === '1';
    if (calm) document.documentElement.classList.add('reduce-motion');
    /* Exercise the painted-plate layout with a remembered data URL and a
       manifest that lists it, so the normal probe path runs in the browser. */
    if (plate) {
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="#7c5cff"/></svg>';
      const plateUrl = 'data:image/svg+xml,' + encodeURIComponent(svg);
      localStorage.setItem('sh-title-plate', plateUrl);
      const realFetch = window.fetch;
      window.fetch = (url, init) => String(url).includes('key-art.manifest.json')
        ? Promise.resolve(new Response(JSON.stringify({ plates: [plateUrl] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }))
        : realFetch.call(window, url, init);
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (calm) {
      add('the in-app Calm setting is on', document.documentElement.classList.contains('reduce-motion'));
    } else {
      add('Chrome reports prefers-reduced-motion: reduce', reduced.matches,
        reduced.media + ' · matches=' + reduced.matches);
      /* This run must be driven by the emulated media query alone; a class
         would make the result look right for the wrong reason. */
      add('the media run uses no reduce-motion class',
        !document.documentElement.classList.contains('reduce-motion')
        && !document.body.classList.contains('reduce-motion'),
        'html="' + document.documentElement.className + '" body="' + document.body.className + '"');
    }
    if (!calm && !reduced.matches) return { pass: false, checks };

    /* Stand in for the Android bridge so the hand-off can be asserted in a
       browser; on the web window.HollowSplash is absent. */
    let nativeReadyCalls = 0;
    window.HollowSplash = { ready: () => { nativeReadyCalls += 1; } };

    /* The splash advances its minimum on Date.now() and requestAnimationFrame.
       Sampling that with the wall clock makes a busy CI renderer look like a
       slow minimum, so drive the clock here instead. The test now names the
       exact 420ms reduced-motion budget: 419ms must still be loading and 420ms
       must be ready. A parallel Chrome cannot stretch or skip either sample. */
    realNow = Date.now;
    Date.now = () => testNow;

    let doneCalls = 0;
    window.showBootLoading(() => { doneCalls += 1; }, { hold: true });
    const root = document.querySelector('.sh-title');
    add('the splash renders', !!root && root.isConnected);
    if (!root) return { pass: false, checks };
    add('the decorative crest is hidden from assistive technology',
      root.querySelector('.sh-title__crest').getAttribute('aria-hidden') === 'true');

    if (window.matchMedia('(forced-colors: active)').matches) {
      const title = root.querySelector('.sh-title__title');
      const titleStyle = getComputedStyle(title);
      add('forced colors keeps the title text painted',
        titleStyle.backgroundImage === 'none' && titleStyle.webkitTextFillColor !== 'rgba(0, 0, 0, 0)',
        titleStyle.backgroundImage + ' / ' + titleStyle.webkitTextFillColor);
    }

    const line = root.querySelector('[data-boot-line]');
    const enter = root.querySelector('[data-boot-enter]');
    add('the splash shows its loading copy and Play button', !!line && !!enter);
    if (!line || !enter) return { pass: false, checks };
    if (window.matchMedia('(forced-colors: active)').matches) {
      add('forced colors keeps the disabled Play legible',
        parseFloat(getComputedStyle(enter).opacity) === 1,
        getComputedStyle(enter).opacity);
    }
    /* getAnimations() forces style resolution, so this sees even a short
       entrance animation that might finish before the next sample. */
    const atMount = animationsIn(root);
    add('no animations run on the mounted splash', atMount.length === 0, describe(atMount));

    await nextFrame();
    await nextFrame();
    add('the native splash is released once the title paints', nativeReadyCalls >= 1, String(nativeReadyCalls));
    add('the splash has exactly one puffle slot',
      root.querySelectorAll('.sh-title__crest').length === 1
      && root.querySelectorAll('.sh-title__crest [data-title-mascot]').length === 1
      && root.querySelectorAll('.sh-title__companion').length === 0);
    if (plate) {
      const crest = root.querySelector('.sh-title__crest');
      const nav = root.querySelector('.sh-title__nav');
      const plateUntil = performance.now() + 800;
      while (performance.now() < plateUntil && !root.classList.contains('has-art')) await sleep(16);
      add('a remembered plate paints as key art', root.classList.contains('has-art'), root.dataset.plate);
      add('painted art replaces the drawn crest and icon row',
        !!crest && getComputedStyle(crest).display === 'none'
        && (!nav || getComputedStyle(nav).display === 'none'));
    }
    let animationsWhileLoading = animationsIn(root).length;
    testNow = 419;
    await nextFrame();
    animationsWhileLoading += animationsIn(root).length;
    add('the splash holds its reduced-motion minimum before releasing',
      enter.disabled === true && line.textContent !== '',
      'Play disabled=' + enter.disabled + ' / line=' + JSON.stringify(line.textContent));
    testNow = 420;
    await nextFrame();
    const readyAt = testNow;
    add('the title reaches readiness on the reduced-motion budget',
      readyAt === 420 && enter.disabled === false && line.textContent === '',
      readyAt + 'ms / Play disabled=' + enter.disabled + ' / line=' + JSON.stringify(line.textContent));
    add('nothing animates while the title loads', animationsWhileLoading === 0, String(animationsWhileLoading));
    add('the loading copy clears at readiness', line.textContent === '', JSON.stringify(line.textContent));
    add('Play becomes available at readiness', enter.disabled === false);

    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    window.dispatchEvent(escape);
    add('Escape is consumed by the splash', escape.defaultPrevented);
    add('Escape starts the dismissal', root.classList.contains('is-leaving'));
    let removed = false;
    const until = performance.now() + 1000;
    while (performance.now() < until) {
      if (!root.isConnected) { removed = true; break; }
      await sleep(16);
    }
    add('Escape removes the splash', removed);
    add('the dismissed splash calls done exactly once', doneCalls === 1, String(doneCalls));

    return { pass: checks.every((check) => check.ok), checks };
  } catch (err) {
    add('splash reduced-motion checks ran without throwing', false, err && err.message ? err.message : String(err));
    return { pass: false, checks };
  } finally {
    if (realNow) Date.now = realNow;
  }
}
