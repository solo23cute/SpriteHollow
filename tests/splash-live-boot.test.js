/* Live reduced-motion splash regression.

   Unlike splash-reduced-motion.test.js, this does not call showBootLoading()
   directly on a title-only page. It seeds a real v2 save and boots index.html
   in an iframe under the same DevTools prefers-reduced-motion emulation, then
   observes the splash that the actual boot creates. */

async function runSplashLiveBootTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const SAVE_KEY = 'sprite-hollow.save.v2';
  /* A tiny real PNG proves the photo-backdrop path, not just its class. */
  const CUSTOM_IMAGE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl1sAAAAASUVORK5CYII=';
  const SEED = {
    v: 2,
    started: true,
    createdAt: Date.now(),
    coins: 500,
    sprites: [{
      id: 'live-boot-sprite',
      element: 'normal',
      stage: 'baby',
      level: 1,
      hatch: 100,
    }],
    activeId: 'live-boot-sprite',
    theme: {
      scene: 'grove',
      title: 'Custom Hollow',
      tagline: 'Custom tagline',
      titleBackdrop: 'image',
      titleImage: CUSTOM_IMAGE,
      titleDim: 70,
    },
    seen: { intro: true, tour: true },
    lastTick: Date.now(),
  };
  const seedSave = () => localStorage.setItem(SAVE_KEY, JSON.stringify(SEED));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  const animationsIn = (doc, root) => {
    const all = doc.getAnimations
      ? doc.getAnimations()
      : (root.getAnimations ? root.getAnimations({ subtree: true }) : []);
    return all.filter((animation) => {
      const target = animation.effect && animation.effect.target;
      return !!animation.animationName && !!target
        && (target === root || root.contains(target));
    });
  };
  const describe = (animations) => animations
    .map((animation) => (animation.effect.pseudoElement || 'element') + ':' + animation.animationName)
    .join(', ') || '0 animations';
  const waitFor = async (read, timeout, label) => {
    const until = performance.now() + timeout;
    while (performance.now() < until) {
      try {
        const value = read();
        if (value) return value;
      } catch (err) { /* the iframe is still navigating */ }
      await sleep(8);
    }
    throw new Error(label + ' did not appear');
  };
  const makeFrame = () => {
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    /* Keep it on-screen and painted, just invisible: an off-screen iframe can
       have its animation frames throttled. */
    frame.style.cssText = 'position:fixed;left:0;top:0;width:900px;height:700px;border:0;opacity:0;pointer-events:none;z-index:-1';
    frame.src = '/index.html';
    document.body.appendChild(frame);
    return frame;
  };

  try {
    add('Chrome reports prefers-reduced-motion: reduce', reduced.matches,
      reduced.media + ' · matches=' + reduced.matches);
    add('the live run uses no reduce-motion class',
      !document.documentElement.classList.contains('reduce-motion')
      && !document.body.classList.contains('reduce-motion'),
      'html="' + document.documentElement.className + '" body="' + document.body.className + '"');
    if (!reduced.matches) return { pass: false, checks };

    const runBoot = async (label, escape) => {
      seedSave();
      const frame = makeFrame();
      try {
        const root = await waitFor(() => {
          const doc = frame.contentDocument;
          return doc ? doc.querySelector('.sh-title') : null;
        }, 15000, label + ' splash');
        const doc = frame.contentDocument;
        const win = frame.contentWindow;
        add(`${label}: index sees reduced motion`,
          win.matchMedia('(prefers-reduced-motion: reduce)').matches,
          win.matchMedia('(prefers-reduced-motion: reduce)').media);
        add(`${label}: index has no reduce-motion class`,
          !doc.documentElement.classList.contains('reduce-motion')
          && !doc.body.classList.contains('reduce-motion'),
          'html="' + doc.documentElement.className + '" body="' + doc.body.className + '"');
        add(`${label}: the seeded real save is live`,
          win.eval('state.started === true && state.sprites.some((s) => s.id === "live-boot-sprite")'),
          win.eval('state.started + " / " + state.sprites.length + " sprites"'));

        const line = root.querySelector('[data-boot-line]');
        const doLine = root.querySelector('[data-boot-do]');
        const enter = root.querySelector('[data-boot-enter]');
        add(`${label}: live splash has copy and Play`,
          !!line && !!enter);
        if (!line || !enter) return;
        add(`${label}: live splash has one puffle slot`,
          root.querySelectorAll('.sh-title__crest').length === 1
          && root.querySelectorAll('.sh-title__crest [data-title-mascot]').length === 1
          && root.querySelectorAll('.sh-title__companion').length === 0);
        add(`${label}: live title keeps the custom image`,
          win.getComputedStyle(root).backgroundImage.includes('data:image/png'));
        add(`${label}: live title keeps the custom copy`,
          root.querySelector('.sh-title__title').textContent === 'Custom Hollow'
          && root.querySelector('.sh-title__tag').textContent === 'Custom tagline');
        add(`${label}: live title names a game action`,
          !!doLine && /Hatch an egg/.test(doLine.textContent),
          doLine ? JSON.stringify(doLine.textContent) : 'missing');

        const atMount = animationsIn(doc, root);
        add(`${label}: no animations on the live splash`, atMount.length === 0, describe(atMount));

        if (escape) {
          await sleep(90);
          win.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
          add(`${label}: Escape starts the live dismissal`, root.classList.contains('is-leaving'));
          const removed = await waitFor(() => !root.isConnected, 1500, label + ' dismissal');
          add(`${label}: Escape removes the live splash`, removed);
          /* Escape dismisses the splash; boot still completes underneath it. */
          let shell = false;
          const until = performance.now() + 3000;
          while (performance.now() < until) {
            try { shell = !!win.App && !!doc.querySelector('.tabbar'); } catch (err) { /* still booting */ }
            if (shell) break;
            await sleep(16);
          }
          add(`${label}: the saved Hollow still boots after Escape`,
            shell && win.eval('state.started === true'), shell ? 'shell present' : 'shell missing');
          return;
        }

        let animationsWhileLoading = 0;
        let readySeen = false;
        let readyAt = 0;
        let spriteReadyAtReady = false;
        let appReadyAtReady = false;
        const started = performance.now();
        while (performance.now() - started < 20000) {
          animationsWhileLoading += animationsIn(doc, root).length;
          if (!enter.disabled && line.textContent === '') {
            readySeen = true;
            readyAt = performance.now() - started;
            try { spriteReadyAtReady = win.eval('typeof SPRITE_DATA !== "undefined" && SPRITE_DATA.ready === true'); } catch (err) { /* still booting */ }
            try { appReadyAtReady = win.eval('typeof App !== "undefined" && App.ready === true'); } catch (err) { /* still booting */ }
            break;
          }
          await sleep(8);
        }
        /* This machine can carry several browser suites at once; the boot path
           itself still has to reach readiness, but the budget is generous. */
        const quick = readyAt > 0 && readyAt <= 20000;
        add(`${label}: live title reaches readiness on the reduced-motion budget`, quick,
          readyAt ? Math.round(readyAt) + 'ms' : 'never reached readiness');
        add(`${label}: nothing animates while the live title loads`, animationsWhileLoading === 0, String(animationsWhileLoading));
        add(`${label}: live title announces readiness`, readySeen,
          readySeen ? 'Play enabled with cleared copy'
            : `disabled=${enter.disabled} line=${JSON.stringify(line.textContent)} bootReady=${(() => { try { return win.eval('typeof bootReady !== "undefined" && bootReady ? "variable" : "scope-private"'); } catch (err) { return 'scope-private'; } })()}`);
        add(`${label}: readiness is backed by loaded sprite data`, spriteReadyAtReady);
        add(`${label}: readiness waits for every boot wait`, appReadyAtReady);
        add(`${label}: live loading copy clears`, line.textContent === '', JSON.stringify(line.textContent));
        add(`${label}: readiness clears the action line`,
          !!doLine && doLine.textContent === '',
          doLine ? JSON.stringify(doLine.textContent) : 'missing');
        add(`${label}: live Play button becomes available`, enter.disabled === false);
        /* The start screen is a gate now: Play (or Enter/Space) is the way in. */
        enter.click();

        let removed = false;
        let shell = false;
        const until = performance.now() + 3000;
        while (performance.now() < until) {
          if (!root.isConnected) removed = true;
          try { shell = !!win.App && !!doc.querySelector('.tabbar'); } catch (err) { /* still booting */ }
          if (removed && shell) break;
          await sleep(16);
        }
        add(`${label}: Play dismisses the live splash`, removed);
        add(`${label}: the real saved Hollow boots behind it`,
          shell && win.eval('state.started === true && state.sprites.some((s) => s.id === "live-boot-sprite")'),
          shell ? 'shell present' : 'shell missing');
        const bootCardCleared = await waitFor(
          () => !doc.querySelector('.load-screen'), 4000, label + ' boot loading card'
        ).then(() => true).catch(() => false);
        add(`${label}: the boot loading card clears`, bootCardCleared);

        const loadingPuffles = win.eval(
          '(function(){if(typeof showHollowLoading!=="function")return -1;'
          + 'showHollowLoading({hold:true, duration:120});'
          + 'return document.querySelectorAll(".load-screen .load-art > svg").length;})()');
        add(`${label}: the Hollow loading card has one puffle`,
          loadingPuffles === 1, String(loadingPuffles));
        const loadScreen = doc.querySelector('.load-screen');
        const loadStyle = loadScreen ? win.getComputedStyle(loadScreen) : null;
        add(`${label}: the Hollow loading card has no bar`,
          !!loadScreen && !loadScreen.querySelector('.load-bar')
          && !loadScreen.querySelector('.load-pct'));
        await sleep(250);
        const loadLine = loadScreen && loadScreen.querySelector('[data-load-line]');
        add(`${label}: the Hollow loading card keeps its ready copy`,
          !!loadLine && loadLine.textContent === 'Ready — tap anywhere to continue',
          loadLine ? JSON.stringify(loadLine.textContent) : 'missing');
        const loadAction = loadScreen && loadScreen.querySelector('[data-load-action]');
        const actionLabel = loadAction ? loadAction.textContent.trim() : '';
        let taskLabels = [];
        try {
          taskLabels = win.eval('typeof TASK_POOL !== "undefined" ? TASK_POOL.map((task) => task.icon + " " + task.label) : []') || [];
        } catch (err) { /* older bundle has no TASK_POOL */ }
        let careLabels = [];
        try {
          careLabels = win.eval('Object.keys(typeof HOLLOW_LOAD_CARE !== "undefined" ? HOLLOW_LOAD_CARE : {}).map((k) => HOLLOW_LOAD_CARE[k].icon + " " + HOLLOW_LOAD_CARE[k].label)') || [];
        } catch (err) { /* older bundle has no care list */ }
        add(`${label}: the Hollow loading card names a game action`,
          !!actionLabel && taskLabels.concat(careLabels).indexOf(actionLabel) !== -1,
          JSON.stringify(actionLabel));
        let invented = null;
        try {
          /* Tasks and care-dock actions are both the game's own wording; only a
             line from neither counts as invented. */
          invented = win.eval('(function(){'
            + 'var tasks=(typeof TASK_POOL!=="undefined"?TASK_POOL:[]).map(function(t){return t.icon+" "+t.label;});'
            + 'var care=Object.keys(typeof HOLLOW_LOAD_CARE!=="undefined"?HOLLOW_LOAD_CARE:{}).map(function(k){return HOLLOW_LOAD_CARE[k].icon+" "+HOLLOW_LOAD_CARE[k].label;});'
            + 'var known=tasks.concat(care);'
            + 'return hollowLoadActions().map(function(a){return a.icon+" "+a.label;}).filter(function(line){return known.indexOf(line)<0;});})()');
        } catch (err) { invented = ['could not check: ' + err.message]; }
        add(`${label}: every loading-card action is one the game offers`,
          Array.isArray(invented) && invented.length === 0,
          JSON.stringify(invented));
        const strip = win.eval('hollowLoadActions().map(function (action) { return action.label; })');
        add(`${label}: the loading strip mixes tasks and care`,
          Array.isArray(strip) && strip.length >= 10
          && strip.indexOf('Rub Belly') !== -1 && strip.indexOf('Play Catch') !== -1
          && strip.indexOf('Hatch an egg') !== -1,
          JSON.stringify(strip));
        add(`${label}: the Hollow loading card keeps the custom copy`,
          !!loadScreen
          && loadScreen.querySelector('.load-title').textContent === 'Custom Hollow'
          && loadScreen.querySelector('.load-tagline').textContent.includes('Custom tagline'),
          loadScreen ? loadScreen.querySelector('.load-tagline').textContent : 'missing');
        add(`${label}: the Hollow loading card keeps the custom image`,
          !!loadStyle && loadStyle.backgroundImage.includes('data:image/png'),
          loadStyle ? loadStyle.backgroundImage.slice(0, 120) : 'missing');

        let dataProgress = null;
        try {
          dataProgress = win.eval('typeof spriteDataProgress === "function" ? spriteDataProgress() : null');
        } catch (err) { /* the old bundle has no counter */ }
        add(`${label}: live boot exposes counted sprite-data progress`,
          dataProgress && dataProgress.ready && dataProgress.total > 0
          && dataProgress.completed === dataProgress.total && dataProgress.percent === 100,
          dataProgress ? `${dataProgress.completed}/${dataProgress.total}` : 'missing');

        let plates = [];
        try {
          const manifest = await fetch('/assets/title-screen/key-art.manifest.json', { cache: 'no-store' });
          if (manifest.ok) plates = (await manifest.json()).plates || [];
        } catch (err) { /* an old build has no manifest */ }
        const artEntries = win.performance.getEntriesByType('resource')
          .filter((entry) => /\/key-art(?:-[^/]+)?\.(webp|jpg|png)(\?|$)/.test(entry.name));
        add(`${label}: the live boot probes no missing key art`,
          plates.length ? artEntries.length <= 1 : artEntries.length === 0,
          `${artEntries.length} image request(s), ${plates.length} manifest plate(s)`);
        add(`${label}: the live boot has no key-art 404s`,
          !artEntries.some((entry) => entry.responseStatus === 404),
          artEntries.map((entry) => entry.responseStatus + ' ' + entry.name).join(', ') || 'none');
      } finally {
        frame.remove();
        await sleep(100);
      }
    };

    /* The media run first: no Escape, so the real boot can hand off to the
       saved shell. Then a second boot on the same seed checks Escape while the
       splash is still loading. */
    await runBoot('live index', false);
    await runBoot('live index escape', true);

    return { pass: checks.every((check) => check.ok), checks };
  } catch (err) {
    add('live splash checks ran without throwing', false, err && err.message ? err.message : String(err));
    return { pass: false, checks };
  }
}