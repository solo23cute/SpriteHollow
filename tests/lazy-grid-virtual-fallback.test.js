/* Direct coverage for the virtual LazyGrid fallback when the browser has no
   IntersectionObserver. The bottom sentinel must expose its manual button,
   label the next batch, and load that batch when clicked. */

function runLazyGridVirtualFallbackTest() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const NativeIntersectionObserver = window.IntersectionObserver;
  let host = null;
  let grid = null;

  try {
    window.IntersectionObserver = undefined;

    host = document.createElement('div');
    host.dataset.lazyVirtualFallbackHost = '1';
    host.style.cssText = 'position:fixed;top:0;left:0;width:320px;height:180px;overflow-y:auto;z-index:9999;background:#fff;';
    const container = document.createElement('div');
    container.style.cssText = 'display:grid;grid-template-columns:1fr;gap:8px;align-content:start;padding:4px;';
    host.appendChild(container);
    document.body.appendChild(host);

    const items = Array.from({ length: 40 }, (_, index) => ({
      id: `fallback-card-${index + 1}`,
      name: `Fallback card ${index + 1}`,
    }));
    const cardHTML = (item) => `<div data-lazy-fallback-card="${item.id}" style="height:56px;box-sizing:border-box;padding:8px;border:1px solid #ded4f7;border-radius:10px;background:#fff">${item.name}</div>`;
    grid = new LazyGrid(container, {
      batchSize: 8,
      rootMargin: '0px',
      virtual: true,
      windowSize: 32,
    });
    grid.reset(items, cardHTML);

    const cards = () => [...container.querySelectorAll('[data-lazy-fallback-card]')];
    const more = grid.more;
    host.scrollTop = host.scrollHeight;
    const hostRect = host.getBoundingClientRect();
    const buttonRect = more ? more.getBoundingClientRect() : null;
    const style = more ? getComputedStyle(more) : null;
    const visible = !!more
      && more.hidden === false
      && style.display !== 'none'
      && style.visibility !== 'hidden'
      && buttonRect.width > 0
      && buttonRect.height > 0
      && buttonRect.bottom > hostRect.top
      && buttonRect.top < hostRect.bottom;

    check('virtual LazyGrid shows its fallback button without IntersectionObserver',
      !grid.observer && !grid.topObserver && visible,
      `observers=${!!grid.observer}/${!!grid.topObserver} · ${more ? `hidden=${more.hidden} display=${style.display} rect=${Math.round(buttonRect.width)}x${Math.round(buttonRect.height)}` : 'no fallback button'}`);
    check('the fallback button labels the next batch',
      !!more && more.textContent === 'Show 8 more · 32 left',
      more ? more.textContent : 'no fallback button');

    const beforeClick = cards().length;
    more.click();
    const afterClick = cards().length;
    check('the fallback button loads another virtual batch',
      grid.start === 0 && grid.rendered === 16 && afterClick === 16
        && afterClick - beforeClick === 8
        && more.textContent === 'Show 8 more · 24 left',
      `start=${grid.start} rendered=${grid.rendered} cards=${beforeClick}→${afterClick} · ${more.textContent}`);
  } catch (err) {
    check('virtual LazyGrid fallback regression ran', false, err && err.message ? err.message : String(err));
  } finally {
    try { if (grid) grid.clear(); } catch (err) { /* cleanup is best effort */ }
    try { if (host) host.remove(); } catch (err) { /* cleanup is best effort */ }
    if (NativeIntersectionObserver) window.IntersectionObserver = NativeIntersectionObserver;
    else delete window.IntersectionObserver;
  }

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
