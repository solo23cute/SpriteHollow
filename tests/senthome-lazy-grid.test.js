/* Runs inside the real game frame after boot with a disposable save.

   Exercises the Sent Home screen's LazyGrids across a repaint (a Collect
   action) and across leaving the tab, so grid teardown is proven rather than
   assumed: every repaint must build fresh grids, and every grid that goes away
   must drop its observers, fallback timer and sentinels. */

async function runSentHomeLazyGridTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const NativeLazyGrid = window.LazyGrid;
  const NativeObserver = window.IntersectionObserver;
  const grids = [];
  const observers = [];

  const cardsIn = (grid) => Array.from(grid.container.children)
    .filter((element) => !element.classList.contains('lazy-grid-sentinel'));
  const keysIn = (grid) => cardsIn(grid).map((card) => {
    const collect = card.querySelector('[data-sh-collect]');
    const send = card.querySelector('[data-sh-send]');
    return (collect && collect.dataset.shCollect) || (send && send.dataset.shSend) || '';
  });
  const unique = (list) => new Set(list).size === list.length;
  const isCleared = (grid) => !!grid
    && grid.observer === null
    && grid.topObserver === null
    && grid.fallbackTimer === null
    && grid.sentinel === null
    && grid.topSentinel === null
    && grid.rendered === 0
    && grid.items.length === 0;

  try {
    /* Track every grid and observer the screen creates so teardown can be
       checked against the objects that actually mounted. */
    window.LazyGrid = function (container, options) {
      const grid = new NativeLazyGrid(container, options);
      grids.push(grid);
      return grid;
    };
    window.LazyGrid.prototype = NativeLazyGrid.prototype;
    window.IntersectionObserver = class {
      constructor(callback) { this.callback = callback; this.live = false; observers.push(this); }
      observe() { this.live = true; }
      disconnect() { this.live = false; }
    };

    const seeded = Array.isArray(state.sprites) ? state.sprites : [];
    add('the seeded roster reaches the screen with ten sprites at home',
      seeded.length === 40 && seeded.filter((sprite) => sprite.atHome).length === 10,
      `${seeded.length} sprite(s) · ${seeded.filter((sprite) => sprite.atHome).length} at home`);

    /* Mounts synchronously, so no virtual time has passed and every fallback
       timer armed by the first paint is still pending here. */
    App.go('senthome');

    add('Sent Home mounts one grid for home and one for the Hollow',
      grids.length === 2,
      `${grids.length} grid(s) · tab=${App.tab}`
        + ` homeBox=${document.querySelectorAll('#screen [data-sh-home-grid]').length}`
        + ` awayBox=${document.querySelectorAll('#screen [data-sh-away-list]').length}`);
    const homeGrid = grids.find((grid) => grid.container.matches('[data-sh-home-grid]'));
    const awayGrid = grids.find((grid) => grid.container.matches('[data-sh-away-list]'));
    add('both LazyGrids are mounted into their own containers',
      !!homeGrid && !!awayGrid,
      `home=${!!homeGrid} away=${!!awayGrid}`);

    add('the home grid starts on its first batch of eight',
      !!homeGrid && homeGrid.rendered === 8 && homeGrid.start === 0 && homeGrid.items.length === 10,
      homeGrid ? `rendered ${homeGrid.rendered} of ${homeGrid.items.length} at start ${homeGrid.start}` : 'missing');
    add('the Hollow list starts on its first batch of twenty-four',
      !!awayGrid && awayGrid.rendered === 24 && awayGrid.start === 0 && awayGrid.items.length === 30,
      awayGrid ? `rendered ${awayGrid.rendered} of ${awayGrid.items.length} at start ${awayGrid.start}` : 'missing');
    add('both grids observe their sentinels from both ends',
      !!homeGrid && !!awayGrid && !!homeGrid.observer && !!homeGrid.topObserver
        && !!awayGrid.observer && !!awayGrid.topObserver,
      `home=${!!homeGrid?.observer}/${!!homeGrid?.topObserver} away=${!!awayGrid?.observer}/${!!awayGrid?.topObserver}`);
    add('exactly four observers are live after the first paint',
      observers.filter((observer) => observer.live).length === 4,
      `${observers.filter((observer) => observer.live).length} live observer(s)`);
    add('each grid arms its manual fallback timer only while an observer could load',
      !!homeGrid && !!awayGrid && homeGrid.fallbackTimer !== null && awayGrid.fallbackTimer !== null,
      `home=${!!homeGrid?.fallbackTimer} away=${!!awayGrid?.fallbackTimer}`);
    add('the first batches contain no duplicate cards',
      !!homeGrid && !!awayGrid && unique(keysIn(homeGrid)) && unique(keysIn(awayGrid)),
      `${keysIn(homeGrid).join(',')} | ${keysIn(awayGrid).slice(0, 4).join(',')}…`);
    const firstHomeKey = keysIn(homeGrid)[0];
    const firstAwayKey = keysIn(awayGrid)[0];
    add('the home grid orders by the oldest stay and the Hollow list by the newest arrival',
      firstHomeKey === 'sh-home-0' && firstAwayKey === 'sh-away-0',
      `home=${firstHomeKey} away=${firstAwayKey}`);

    /* ---- a repaint action: Collect rebuilds both grids ---- */
    const collect = homeGrid.container.querySelector('[data-sh-collect]:not([disabled])');
    add('a home card offers the Collect action the repaint hangs off', !!collect);
    if (!collect) return { pass: false, checks };
    const staleObserver = observers.find((observer) => observer.live);
    const staleSentinel = homeGrid.sentinel;
    collect.click();

    add('the Collect repaint builds two fresh grids',
      grids.length === 4, `${grids.length} grid(s) created in total`);
    add('the replaced grids disconnect both observers and drop the fallback timer',
      isCleared(homeGrid) && isCleared(awayGrid) && homeGrid.generation > 0 && awayGrid.generation > 0,
      `home cleared=${isCleared(homeGrid)} gen=${homeGrid.generation} · away cleared=${isCleared(awayGrid)} gen=${awayGrid.generation}`);
    add('the repaint leaves no orphaned sentinels in the document',
      document.querySelectorAll('#screen .lazy-grid-sentinel').length === 4,
      `${document.querySelectorAll('#screen .lazy-grid-sentinel').length} sentinel(s) for two virtual grids`);

    const paintHome = grids[2];
    const paintAway = grids[3];
    add('the repaint rebatches from the first card instead of appending',
      paintHome.container.matches('[data-sh-home-grid]') && paintAway.container.matches('[data-sh-away-list]')
        && paintHome.rendered === 8 && paintHome.start === 0
        && paintAway.rendered === 24 && paintAway.start === 0,
      `home ${paintHome.rendered}/${paintHome.items.length} start ${paintHome.start} · away ${paintAway.rendered}/${paintAway.items.length} start ${paintAway.start}`);
    add('the rebatched cards keep one card per sprite',
      unique(keysIn(paintHome)) && unique(keysIn(paintAway))
        && cardsIn(paintHome).length === 8 && cardsIn(paintAway).length === 24,
      `home ${cardsIn(paintHome).length} cards · away ${cardsIn(paintAway).length} cards`);
    add('the rebatched grids arm their own observers and timers',
      !!paintHome.observer && !!paintHome.topObserver && !!paintAway.observer && !!paintAway.topObserver
        && paintHome.fallbackTimer !== null && paintAway.fallbackTimer !== null,
      `live=${observers.filter((observer) => observer.live).length}`);
    add('the repaint does not stack observers on top of the old ones',
      observers.filter((observer) => observer.live).length === 4,
      `${observers.filter((observer) => observer.live).length} live observer(s) after the repaint`);

    /* The pre-repaint observer must be inert: it belongs to a destroyed grid. */
    const renderedBeforeStale = paintHome.rendered;
    const cardsBeforeStale = cardsIn(paintHome).length;
    try {
      staleObserver.callback([{ isIntersecting: true, target: staleSentinel }]);
    } catch (err) {
      add('the stale pre-repaint observer callback can still be invoked safely', false, err && err.message ? err.message : String(err));
    }
    add('a stale pre-repaint observer callback loads nothing',
      paintHome.rendered === renderedBeforeStale && cardsIn(paintHome).length === cardsBeforeStale,
      `rendered ${paintHome.rendered} · ${cardsIn(paintHome).length} cards`);

    /* ---- the surviving grids still batch on demand ---- */
    paintHome.observer.callback([{ isIntersecting: true, target: paintHome.sentinel }]);
    add('the home grid loads only the remaining cards and closes its bottom sentinel',
      paintHome.rendered === 10 && unique(keysIn(paintHome)) && paintHome.observer === null
        && paintHome.sentinel === null && paintHome.fallbackTimer === null,
      `rendered ${paintHome.rendered} · ${cardsIn(paintHome).length} cards · observer=${!!paintHome.observer}`);

    paintAway.observer.callback([{ isIntersecting: true, target: paintAway.sentinel }]);
    add('the Hollow list loads its last batch without duplicating rows',
      paintAway.rendered === 30 && unique(keysIn(paintAway)) && cardsIn(paintAway).length === 30
        && paintAway.observer === null && paintAway.fallbackTimer === null,
      `rendered ${paintAway.rendered} · ${cardsIn(paintAway).length} cards`);

    /* ---- leaving the screen ---- */
    const liveBeforeLeave = observers.filter((observer) => observer.live);
    add('the live grids are still observing before the tab is left',
      liveBeforeLeave.length === 2, `${liveBeforeLeave.length} live observer(s)`);
    App.go('hollow');

    add('leaving the tab switches away from Sent Home', App.tab === 'hollow', App.tab);
    add('leaving disconnects every observer the Sent Home grids owned',
      liveBeforeLeave.every((observer) => !observer.live),
      `${liveBeforeLeave.filter((observer) => observer.live).length} still live`);
    add('leaving clears every Sent Home grid: observers, timers, sentinels and items',
      isCleared(paintHome) && isCleared(paintAway),
      `home cleared=${isCleared(paintHome)} · away cleared=${isCleared(paintAway)}`);
    add('the Sent Home containers and rows are gone from the screen',
      !document.querySelector('#screen [data-sh-home-grid]')
        && !document.querySelector('#screen [data-sh-away-list]')
        && !document.querySelector('#screen .sh-card'),
      `${document.querySelectorAll('#screen .sh-card').length} Sent Home card(s) left`);

    /* A surviving fallback timer would re-arm the button or touch a dead grid. */
    const gridsAfterLeave = grids.length;
    const observersAfterLeave = observers.length;
    await sleep(1500);
    add('no fallback timer re-arms or builds a grid after leaving',
      grids.length === gridsAfterLeave && observers.length === observersAfterLeave,
      `${grids.length - gridsAfterLeave} new grid(s), ${observers.length - observersAfterLeave} new observer(s)`);
    add('the detached Sent Home grids stay cleared after the timer window',
      isCleared(paintHome) && isCleared(paintAway) && liveBeforeLeave.every((observer) => !observer.live),
      `home cleared=${isCleared(paintHome)} · away cleared=${isCleared(paintAway)}`);
    add('no Sent Home sentinel or card returns to the screen',
      !document.querySelector('#screen [data-sh-home-grid]') && !document.querySelector('#screen .sh-card'),
      `${document.querySelectorAll('#screen .lazy-grid-sentinel').length} sentinel(s) on screen`);
  } catch (err) {
    add('the Sent Home LazyGrid regression ran to completion', false, err && err.message ? err.message : String(err));
  } finally {
    window.LazyGrid = NativeLazyGrid;
    if (NativeObserver) window.IntersectionObserver = NativeObserver;
    else delete window.IntersectionObserver;
    try { closeAllOverlays(); } catch (err) { /* cleanup is best effort */ }
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
