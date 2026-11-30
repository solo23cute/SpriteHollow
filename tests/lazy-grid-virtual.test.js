/* Runs inside the real game frame after boot with a disposable save.

   Covers the virtual path rather than the append-only sheet regression:
   batches fill the window, the top trim advances it without moving the first
   visible card, earlier cards load at scrollTop 0, and closing the sheet
   leaves the background screen exactly where it was. */

async function runLazyGridVirtualTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (probe, label, timeout = 12000) => {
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

  let opened = null;
  let grid = null;
  let spacer = null;

  try {
    await waitFor(() => typeof openSheet === 'function' && typeof LazyGrid === 'function', 'sheet and LazyGrid helpers');
    const screen = await waitFor(() => document.getElementById('screen'), 'mounted app screen');
    spacer = document.createElement('div');
    spacer.dataset.lazyVirtualSpacer = '1';
    spacer.style.height = '800px';
    screen.appendChild(spacer);
    screen.scrollTop = 180;
    const backgroundBefore = screen.scrollTop;
    const backgroundMarker = screen.firstElementChild;
    const markerBefore = backgroundMarker ? backgroundMarker.getBoundingClientRect().top : null;

    const items = Array.from({ length: 40 }, (_, index) => ({
      id: `virtual-card-${index + 1}`,
      name: `Virtual card ${index + 1}`,
    }));
    const cardHTML = (item) => `<div data-virtual-card="${item.id}" style="height:110px;box-sizing:border-box;padding:10px;border:1px solid #ded4f7;border-radius:10px;background:#fff">${item.name}</div>`;

    opened = openSheet({
      title: 'Virtual LazyGrid probe',
      sub: 'A disposable sheet with a bounded virtual window.',
      body: '<div data-virtual-sheet-grid style="display:grid;grid-template-columns:1fr 1fr;gap:10px;align-content:start"></div>',
      onMount: (root) => {
        const container = root.querySelector('[data-virtual-sheet-grid]');
        grid = new LazyGrid(container, {
          batchSize: 8,
          rootMargin: '0px',
          virtual: true,
          windowSize: 32,
        });
        grid.reset(items, cardHTML);
      },
    });

    const sheetBody = opened.overlay.querySelector('.sheet-body');
    const container = opened.overlay.querySelector('[data-virtual-sheet-grid]');
    await waitFor(() => grid && grid.rendered === 8, 'the first virtual batch');

    const cards = () => [...container.querySelectorAll('[data-virtual-card]')];
    const firstVisible = () => {
      const bodyRect = sheetBody.getBoundingClientRect();
      return cards().find((card) => {
        const rect = card.getBoundingClientRect();
        return rect.bottom > bodyRect.top && rect.top < bodyRect.bottom;
      }) || null;
    };

    check('the first virtual batch is mounted',
      grid.rendered === 8 && grid.start === 0,
      `rendered=${grid.rendered} start=${grid.start}`);

    for (let load = 0; load < 3; load += 1) grid._loadMore();
    check('batches fill the virtual window',
      grid.start === 0 && grid.rendered === 32,
      `start=${grid.start} rendered=${grid.rendered}`);

    sheetBody.scrollTop = sheetBody.scrollHeight;
    const anchor = firstVisible();
    const anchorTop = anchor ? anchor.getBoundingClientRect().top : null;
    grid._loadMore();
    const drift = anchor && anchor.isConnected && anchorTop !== null
      ? anchor.getBoundingClientRect().top - anchorTop
      : null;

    check('the next batch trims the top of the window',
      grid.start === 8 && grid.rendered === 32 && grid.start + grid.rendered === 40,
      `start=${grid.start} rendered=${grid.rendered} end=${grid.start + grid.rendered}`);
    check('trimming keeps the first visible card in place',
      anchor !== null && drift !== null && Math.abs(drift) <= 0.5,
      drift === null ? 'no visible anchor' : `${drift.toFixed(1)}px drift`);

    sheetBody.scrollTop = 0;
    const startBeforeEarlier = grid.start;
    grid._loadEarlier();
    const firstCard = container.querySelector('[data-virtual-card="virtual-card-1"]');
    check('earlier cards load at scrollTop 0 and keep the window bounded',
      startBeforeEarlier > 0 && grid.start === 0 && grid.rendered === 32 && !!firstCard && sheetBody.scrollTop === 0,
      `start ${startBeforeEarlier} → ${grid.start} · rendered=${grid.rendered} · scrollTop=${sheetBody.scrollTop}`);

    opened.overlay.querySelector('[data-close]').click();
    /* A celebration can be on screen in the live app; the sheet's own overlay
       and its .sheet node are what this close must remove. */
    check('the sheet closes cleanly',
      !opened.overlay.isConnected && !document.querySelector('.sheet'),
      opened.overlay.isConnected ? 'overlay still mounted' : 'overlay removed');

    const backgroundAfter = screen.scrollTop;
    const markerAfter = backgroundMarker ? backgroundMarker.getBoundingClientRect().top : null;
    const markerDrift = markerBefore === null || markerAfter === null ? null : markerAfter - markerBefore;
    check('closing the sheet leaves the background unchanged',
      backgroundBefore > 0
        && Math.abs(backgroundAfter - backgroundBefore) <= 0.5
        && markerDrift !== null
        && Math.abs(markerDrift) <= 0.5,
      `scrollTop ${Math.round(backgroundBefore)} → ${Math.round(backgroundAfter)} · marker ${markerDrift === null ? 'missing' : `${markerDrift.toFixed(1)}px drift`}`);
  } catch (err) {
    check('virtual LazyGrid regression ran', false, err && err.message ? err.message : String(err));
  } finally {
    try { if (grid) grid.clear(); } catch (err) { /* cleanup is best effort */ }
    try { if (opened && opened.overlay.isConnected) opened.close(); } catch (err) { /* cleanup is best effort */ }
    try { if (spacer) spacer.remove(); } catch (err) { /* cleanup is best effort */ }
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
