/* Direct coverage for the shared LazyGrid.refresh patching logic.

   The Collection regression checks one live integration. This probe drives the
   helper itself: keyed cards keep their nodes across a reorder, removed keys
   disappear without replacing survivors, duplicate keys rebuild through the
   fallback, a grid without keys takes the same fallback while preserving its
   scroll position, and an arrival burst mounts at most one extra batch. */

async function runLazyGridRefreshTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  let host = null;
  let fallbackHost = null;
  let arrivalHost = null;
  let grid = null;
  let fallbackGrid = null;
  let arrivalGrid = null;

  try {
    const makeHost = (left) => {
      const node = document.createElement('div');
      node.style.cssText = `position:fixed;top:0;left:${left}px;width:320px;height:180px;overflow-y:auto;z-index:9999;background:#fff;`;
      const container = document.createElement('div');
      container.style.cssText = 'display:grid;grid-template-columns:1fr;gap:8px;align-content:start;padding:4px;';
      node.appendChild(container);
      document.body.appendChild(node);
      return { node, container };
    };
    const items = ['a', 'b', 'c', 'd', 'e'].map((id, index) => ({ id, label: `Card ${index + 1}` }));
    const reordered = [items[4], items[0], items[1], items[2], items[3]];
    const cardHTML = (item) => `<button type="button" data-lazy-refresh-card="${item.id}" style="display:block;width:100%;height:56px;box-sizing:border-box;padding:8px;border:1px solid #ded4f7;border-radius:10px;background:#fff;text-align:left">${item.label}</button>`;
    const ids = (list) => list.map((item) => item.id).join(',');

    const first = makeHost(0);
    host = first.node;
    grid = new LazyGrid(first.container, { batchSize: items.length, rootMargin: '0px', key: (item) => item.id });
    grid.reset(items, cardHTML);

    const cards = () => [...first.container.querySelectorAll('[data-lazy-refresh-card]')];
    const cardsById = () => new Map(cards().map((card) => [card.dataset.lazyRefreshCard, card]));
    const order = () => cards().map((card) => card.dataset.lazyRefreshCard).join(',');
    const visibleAnchor = () => cards().find((card) => card.getBoundingClientRect().bottom > host.getBoundingClientRect().top) || null;

    check('the direct probe mounts the whole first batch', grid.rendered === items.length && cards().length === items.length,
      `rendered=${grid.rendered} cards=${cards().length}`);

    const focusCard = cardsById().get('c');
    focusCard.focus();
    host.scrollTop = 40;
    const anchor = visibleAnchor();
    const anchorId = anchor ? anchor.dataset.lazyRefreshCard : null;
    const anchorTop = anchor ? anchor.getBoundingClientRect().top : null;
    const beforeReorder = cardsById();

    grid.refresh(reordered, cardHTML);
    const afterReorder = cardsById();
    const lostReorder = [...beforeReorder].filter(([id, node]) => afterReorder.get(id) !== node).map(([id]) => id);
    const reorderedAnchor = anchorId ? afterReorder.get(anchorId) : null;
    const reorderDrift = reorderedAnchor && anchorTop !== null
      ? Math.abs(reorderedAnchor.getBoundingClientRect().top - anchorTop)
      : null;

    check('a keyed reorder keeps every unchanged card node', lostReorder.length === 0,
      lostReorder.length ? `replaced ${lostReorder.slice(0, 4).join(', ')}` : 'all five nodes retained');
    check('a keyed reorder applies the new item order', order() === 'e,a,b,c,d', order());
    check('a keyed reorder keeps focus on the same card', document.activeElement === afterReorder.get('c'),
      document.activeElement?.dataset?.lazyRefreshCard || 'no focused card');
    check('a keyed reorder keeps the visible anchor in place', reorderDrift !== null && reorderDrift <= 1,
      reorderDrift === null ? 'no visible anchor' : `${reorderDrift.toFixed(1)}px drift`);
    check('a keyed reorder updates the grid bookkeeping', grid.start === 0 && grid.rendered === 5 && ids(grid.items) === 'e,a,b,c,d',
      `start=${grid.start} rendered=${grid.rendered} items=${ids(grid.items)}`);

    const beforeRemoval = cardsById();
    grid.refresh([items[4], items[0], items[2], items[3]], cardHTML);
    const afterRemoval = cardsById();
    const lostRemoval = [...beforeRemoval]
      .filter(([id, node]) => id !== 'b' && afterRemoval.get(id) !== node)
      .map(([id]) => id);

    check('a keyed removal drops only the removed card', !afterRemoval.has('b') && order() === 'e,a,c,d',
      `order=${order()} · b=${afterRemoval.has('b') ? 'still mounted' : 'removed'}`);
    check('a keyed removal keeps every surviving card node', lostRemoval.length === 0,
      lostRemoval.length ? `replaced ${lostRemoval.join(', ')}` : 'four surviving nodes retained');
    check('a keyed removal updates the grid bookkeeping', grid.start === 0 && grid.rendered === 4 && ids(grid.items) === 'e,a,c,d',
      `start=${grid.start} rendered=${grid.rendered} items=${ids(grid.items)}`);

    const beforeDuplicate = cardsById();
    const duplicateItems = [items[0], items[1], items[1], items[3], items[4]];
    grid.refresh(duplicateItems, cardHTML);
    const afterDuplicate = cardsById();
    const duplicateCards = cards().filter((card) => card.dataset.lazyRefreshCard === 'b');
    const duplicateReused = [...beforeDuplicate.values()].some((node) => node.isConnected);

    check('an incoming duplicate key rebuilds through the fallback', duplicateCards.length === 2 && order() === 'a,b,b,d,e',
      `${duplicateCards.length} b cards · order=${order()}`);
    check('the duplicate-key fallback does not leave old nodes mounted', !duplicateReused,
      duplicateReused ? 'an old card survived the rebuild' : 'all fallback cards are fresh');
    check('the duplicate-key fallback updates the grid bookkeeping', grid.start === 0 && grid.rendered === 5 && ids(grid.items) === 'a,b,b,d,e',
      `start=${grid.start} rendered=${grid.rendered} items=${ids(grid.items)}`);

    const second = makeHost(360);
    fallbackHost = second.node;
    fallbackGrid = new LazyGrid(second.container, { batchSize: items.length, rootMargin: '0px' });
    fallbackGrid.reset(items, cardHTML);
    fallbackHost.scrollTop = 40;
    const fallbackBefore = [...second.container.querySelectorAll('[data-lazy-refresh-card]')];
    const scrollBefore = fallbackHost.scrollTop;
    fallbackGrid.refresh(reordered, cardHTML);
    const fallbackAfter = [...second.container.querySelectorAll('[data-lazy-refresh-card]')];
    const fallbackOrder = fallbackAfter.map((card) => card.dataset.lazyRefreshCard).join(',');
    const fallbackReused = fallbackBefore.some((node) => fallbackAfter.includes(node));
    const scrollAfter = fallbackHost.scrollTop;

    check('a grid without keys takes the fallback path', fallbackReused === false && fallbackOrder === 'e,a,b,c,d',
      fallbackReused ? 'an old card survived' : `order=${fallbackOrder}`);
    check('the no-key fallback preserves scroll position', Math.abs(scrollAfter - scrollBefore) <= 1,
      `scrollTop ${scrollBefore} → ${scrollAfter}`);
    check('the no-key fallback updates the grid bookkeeping', fallbackGrid.start === 0 && fallbackGrid.rendered === 5 && ids(fallbackGrid.items) === 'e,a,b,c,d',
      `start=${fallbackGrid.start} rendered=${fallbackGrid.rendered} items=${ids(fallbackGrid.items)}`);

    /* A refresh may add several items at once. Mount at most one batch of
       arrivals and leave the rest behind the sentinel. */
    const third = makeHost(720);
    arrivalHost = third.node;
    const arrivalItems = Array.from({ length: 24 }, (_, index) => ({ id: `arrival-${index + 1}`, label: `Arrival ${index + 1}` }));
    arrivalGrid = new LazyGrid(third.container, { batchSize: 6, rootMargin: '0px', key: (item) => item.id });
    arrivalGrid.reset(arrivalItems.slice(0, 6), cardHTML);
    const arrivalCards = () => [...third.container.querySelectorAll('[data-lazy-refresh-card]')];
    const beforeBurst = arrivalCards();
    arrivalGrid.refresh(arrivalItems, cardHTML);
    const afterBurst = arrivalCards();
    const lostBurst = beforeBurst.filter((node) => !afterBurst.includes(node));
    check('a burst of arrivals mounts one capped batch and queues the rest',
      arrivalGrid.rendered === 12 && afterBurst.length === 12
        && !!arrivalGrid.more && arrivalGrid.more.textContent.includes('12 left'),
      `rendered=${arrivalGrid.rendered} · ${arrivalGrid.more ? arrivalGrid.more.textContent : 'no sentinel'}`);
    check('a burst of arrivals keeps every already mounted card', lostBurst.length === 0,
      lostBurst.length ? `replaced ${lostBurst.length} cards` : 'all six original cards retained');
  } catch (err) {
    check('direct LazyGrid refresh regression ran', false, err && err.message ? err.message : String(err));
  } finally {
    try { if (grid) grid.clear(); } catch (err) { /* cleanup is best effort */ }
    try { if (fallbackGrid) fallbackGrid.clear(); } catch (err) { /* cleanup is best effort */ }
    try { if (arrivalGrid) arrivalGrid.clear(); } catch (err) { /* cleanup is best effort */ }
    try { if (host) host.remove(); } catch (err) { /* cleanup is best effort */ }
    try { if (fallbackHost) fallbackHost.remove(); } catch (err) { /* cleanup is best effort */ }
    try { if (arrivalHost) arrivalHost.remove(); } catch (err) { /* cleanup is best effort */ }
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
