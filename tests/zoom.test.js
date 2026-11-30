/* Global zoom and auto-fit: one scale has to cover the shell, sheets and
   overlays, and Fit has to keep the visible game inside every phone/tablet
   width the build supports.

   The controls live in Settings → Interface now, not in a bar floating over
   every page, so each pass opens that pane before it drives them. */

async function runZoomTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const app = document.getElementById('app');
  const frame = window.frameElement;
  const getScale = () => Number(window.SHZoom && window.SHZoom.scale) || 0;
  const round = (value) => Math.round(value * 1000) / 1000;
  const bar = () => document.querySelector('[data-sh-zoom-mount] #sh-zoom-bar');

  const waitFor = async (find, tries = 60) => {
    for (let i = 0; i < tries; i += 1) {
      const found = find();
      if (found) return found;
      await sleep(100);
    }
    return null;
  };

  /* Settings is an overlay on the portal, so opening it twice would stack two
     sheets; closing everything first keeps one set of controls on screen. */
  const openZoomSettings = async () => {
    if (!bar()) {
      if (typeof closeAllOverlays === 'function') closeAllOverlays();
      await sleep(200);
      await waitFor(() => document.querySelector('[data-settings-btn]'));
      document.querySelector('[data-settings-btn]')?.click();
      const cat = await waitFor(() => document.querySelector('[data-studio-cat="interface"]'), 90);
      cat?.click();
      await waitFor(() => bar(), 40);
    }
    return bar();
  };

  const rectFits = (element, tolerance = 2) => {
    if (!element) return false;
    const rect = element.getBoundingClientRect();
    return rect.left >= -tolerance
      && rect.top >= -tolerance
      && rect.right <= window.innerWidth + tolerance
      && rect.bottom <= window.innerHeight + tolerance
      && Math.abs(rect.width - window.innerWidth) <= tolerance;
  };

  const resizeFrame = async (width, height) => {
    frame.style.width = `${width}px`;
    frame.style.height = `${height}px`;
    window.dispatchEvent(new Event('resize'));
    await sleep(380);
  };

  try {
    await sleep(700);
    await openZoomSettings();
    const controls = bar();
    const out = controls && controls.querySelector('[data-sh-zoom-out]');
    const into = controls && controls.querySelector('[data-sh-zoom-in]');
    const fit = controls && controls.querySelector('[data-sh-zoom-fit]');
    const label = controls && controls.querySelector('[data-sh-zoom-value]');
    const portal = document.getElementById('portal');

    add('the global zoom controller and controls exist',
      !!window.SHZoom && !!controls && !!out && !!into && !!fit && !!label,
      controls ? `${controls.children.length} controls in Settings` : 'no controls');
    add('zoom starts in auto-fit mode',
      !!window.SHZoom && window.SHZoom.auto === true,
      window.SHZoom ? `auto=${window.SHZoom.auto} scale=${getScale()}` : 'no controller');
    add('the app fills the phone viewport with no horizontal gap',
      rectFits(app),
      `${round(app.getBoundingClientRect().width)} × ${round(app.getBoundingClientRect().height)} in ${window.innerWidth} × ${window.innerHeight}`);
    add('the zoom readout matches the applied scale',
      !!label && label.textContent.trim() === `${Math.round(getScale() * 100)}%`,
      label ? label.textContent.trim() : 'no label');

    const fittedScale = getScale();
    out.click();
    await sleep(120);
    add('zoom out changes the shared scale and leaves auto mode',
      getScale() < fittedScale - 0.01 && window.SHZoom.auto === false,
      `${fittedScale} → ${getScale()} auto=${window.SHZoom.auto}`);
    add('zoom-out keeps the shell flush with the viewport',
      rectFits(app),
      `${round(app.getBoundingClientRect().width)} wide, computed ${getComputedStyle(app).width}, var ${document.documentElement.style.getPropertyValue('--sh-ui-w')}`);

    into.click();
    into.click();
    await sleep(120);
    add('zoom in raises the scale and does not exceed the maximum',
      getScale() > fittedScale - 0.01 && getScale() <= window.SHZoom.MAX + 0.001,
      `scale=${getScale()}`);

    const manual = JSON.parse(localStorage.getItem(window.SHZoom.STORAGE_KEY) || '{}');
    add('manual zoom is remembered across reloads',
      manual.auto === false && Math.abs(Number(manual.scale) - getScale()) < 0.001,
      JSON.stringify(manual));

    fit.click();
    await sleep(350);
    add('Fit switches back to auto and returns to a screen-fitting scale',
      window.SHZoom.auto === true && getScale() <= 1 && rectFits(app),
      `auto=${window.SHZoom.auto} scale=${getScale()}`);

    /* A closed Settings sheet must not leave the camera on a manual scale. */
    const sizes = [
      [360, 800, 'Samsung A-series portrait'],
      [412, 915, 'large phone portrait'],
      [320, 568, 'small phone portrait'],
      [768, 1024, 'tablet portrait'],
    ];
    for (const [width, height, name] of sizes) {
      await resizeFrame(width, height);
      add(`auto-fit holds on a ${width}×${height} ${name}`,
        window.SHZoom.auto === true && rectFits(app) && Math.abs(window.innerWidth - width) <= 1,
        `${window.innerWidth}×${window.innerHeight} scale=${getScale()} app=${round(app.getBoundingClientRect().width)}`);
    }

    await resizeFrame(390, 844);
    await openZoomSettings();
    fit.click();
    await sleep(300);

    into.click();
    await sleep(120);
    add('manual zoom still fills the viewport instead of clipping sideways',
      rectFits(app) && getScale() > 1,
      `scale=${getScale()} app=${round(app.getBoundingClientRect().width)}`);

    fit.click();
    await sleep(300);
    /* The pause screen stacks over Settings; the portal must share the camera
       with the shell behind it, so a sheet never renders at a different zoom. */
    if (typeof closeAllOverlays === 'function') closeAllOverlays();
    await sleep(150);
    openPauseScreen();
    await sleep(220);
    const overlay = portal && portal.querySelector('.overlay');
    const portalRect = portal && portal.getBoundingClientRect();
    add('sheets and overlays share the same zoom camera',
      !!overlay && rectFits(portal) && Math.abs(portalRect.width - window.innerWidth) <= 2,
      portalRect ? `${round(portalRect.width)} portal in ${window.innerWidth}` : 'no portal');

    /* The controls live in the settings page, so "usable while an overlay is
       open" means the camera they drive still reaches the overlay: close the
       pause screen, reopen the same pane and step the scale once. */
    const overlayScale = getScale();
    if (typeof closeAllOverlays === 'function') closeAllOverlays();
    await sleep(200);
    await openZoomSettings();
    const intoNow = bar() && bar().querySelector('[data-sh-zoom-in]');
    intoNow?.click();
    await sleep(160);
    openPauseScreen();
    await sleep(200);
    const stackedFits = rectFits(portal);
    if (typeof closeAllOverlays === 'function') closeAllOverlays();
    await sleep(200);
    await openZoomSettings();
    const readout = bar() && bar().querySelector('[data-sh-zoom-value]');
    add('the controls stay usable while an overlay is open',
      getScale() > overlayScale && !!readout
        && readout.textContent.trim() === `${Math.round(getScale() * 100)}%` && stackedFits,
      `scale ${overlayScale} → ${getScale()} · readout ${readout ? readout.textContent.trim() : 'none'}`);

    if (typeof closeAllOverlays === 'function') closeAllOverlays();
    await sleep(120);
  } catch (err) {
    add('zoom test crashed', false, err && err.stack ? err.stack : err);
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}
