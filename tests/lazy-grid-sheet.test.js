/* Runs inside the real game frame after boot with a disposable save. */

async function runLazyGridSheetScrollTest() {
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

  let closeSheet = null;
  let grid = null;
  const NativeIntersectionObserver = window.IntersectionObserver;

  try {
    await waitFor(() => typeof openSheet === 'function' && typeof LazyGrid === 'function', 'sheet and LazyGrid helpers');

    /* Headless frames do not reliably deliver IntersectionObserver callbacks.
       Capture the production callback and fire it synchronously with the
       sentinel intersecting, instead of calling _loadMore directly. */
    window.IntersectionObserver = class {
      constructor(callback) { this.callback = callback; }
      observe() {}
      disconnect() {}
    };

    const items = Array.from({ length: 60 }, (_, index) => ({ id: `lazy-sheet-${index + 1}`, name: `Lazy card ${index + 1}` }));
    const cardHTML = (item) => `<div data-lazy-card="${item.id}" style="height:110px;box-sizing:border-box;padding:10px;border:1px solid #ded4f7;border-radius:10px;background:#fff">${item.name}</div>`;

    const opened = openSheet({
      title: 'LazyGrid sheet probe',
      sub: 'A disposable sheet with enough cards to scroll.',
      body: '<div data-lazy-sheet-grid style="display:grid;grid-template-columns:1fr 1fr;gap:10px;align-content:start"></div>',
      onMount: (root) => {
        const container = root.querySelector('[data-lazy-sheet-grid]');
        grid = new LazyGrid(container, { batchSize: 8, rootMargin: '0px', virtual: true, windowSize: 32 });
        grid.reset(items, cardHTML);
      },
    });
    closeSheet = opened.close;

    const overlay = opened.overlay;
    const sheetBody = overlay.querySelector('.sheet-body');
    const container = overlay.querySelector('[data-lazy-sheet-grid]');
    await waitFor(() => grid && grid.rendered === 8, 'the first LazyGrid batch');

    const fallbackHidden = () => !!grid.more
      && grid.more.hidden === true
      && getComputedStyle(grid.more).display === 'none';
    check('the manual fallback starts hidden while the observer is active',
      !!grid.observer && fallbackHidden(),
      `observer=${!!grid.observer} · ${grid.more ? `hidden=${grid.more.hidden} display=${getComputedStyle(grid.more).display}` : 'no fallback button'}`);

    const observer = grid.observer;
    const cards = () => [...container.querySelectorAll('[data-lazy-card]')];
    const beforeCount = grid.rendered;
    sheetBody.scrollTop = sheetBody.scrollHeight;
    const bodyRect = sheetBody.getBoundingClientRect();
    const visible = cards().find((card) => {
      const rect = card.getBoundingClientRect();
      return rect.bottom > bodyRect.top && rect.top < bodyRect.bottom;
    });
    const beforeTop = visible ? visible.getBoundingClientRect().top : null;

    observer.callback([{ isIntersecting: true, target: grid.sentinel }]);
    const afterTop = visible ? visible.getBoundingClientRect().top : null;
    const loaded = grid.rendered - beforeCount;

    check('the observer callback appends the next batch',
      loaded === grid.batchSize,
      `${loaded} card${loaded === 1 ? '' : 's'} loaded · ${grid.rendered} mounted`);
    check('the visible card does not jump when the next batch loads',
      beforeTop !== null && afterTop !== null && Math.abs(afterTop - beforeTop) <= 0.5,
      beforeTop === null || afterTop === null ? 'no visible anchor' : `${(afterTop - beforeTop).toFixed(1)}px drift`);
    check('the manual fallback stays hidden after the observer load',
      !!grid.observer && fallbackHidden(),
      `observer=${!!grid.observer} · ${grid.more ? `hidden=${grid.more.hidden} display=${getComputedStyle(grid.more).display}` : 'no fallback button'}`);

    /* ---- the dialog contract every sheet inherits ------------------------- */
    const opener = document.createElement('button');
    opener.textContent = 'open me';
    document.body.appendChild(opener);
    opener.focus();
    const dialog = openSheet({ title: 'Dialog contract probe', body: '<button data-probe>Act</button>' });
    await waitFor(() => dialog.overlay.contains(document.activeElement), 'focus inside the dialog');
    const labelledBy = dialog.overlay.getAttribute('aria-labelledby');
    check('a sheet is a modal dialog with a real label',
      dialog.overlay.getAttribute('role') === 'dialog'
      && dialog.overlay.getAttribute('aria-modal') === 'true'
      && !!labelledBy && !!document.getElementById(labelledBy),
      `role=${dialog.overlay.getAttribute('role')} label=${labelledBy}`);
    check('opening a sheet moves focus inside it',
      dialog.overlay.contains(document.activeElement),
      document.activeElement ? document.activeElement.tagName : 'none');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    check('Tab stays inside the dialog', dialog.overlay.contains(document.activeElement),
      document.activeElement ? document.activeElement.tagName : 'none');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    check('Escape dismisses the sheet and hands focus back',
      !document.body.contains(dialog.overlay) && document.activeElement === opener,
      `open=${document.body.contains(dialog.overlay)} focus=${document.activeElement === opener}`);
    opener.remove();
  } catch (err) {
    check('lazy grid sheet regression ran', false, err && err.message ? err.message : String(err));
  } finally {
    try { if (grid) grid.clear(); } catch (err) { /* cleanup is best effort */ }
    try { if (closeSheet) closeSheet(); } catch (err) { /* cleanup is best effort */ }
    if (NativeIntersectionObserver) window.IntersectionObserver = NativeIntersectionObserver;
    else delete window.IntersectionObserver;
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
