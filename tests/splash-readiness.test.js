/* Focused boot-splash readiness regression.

   The real app passes its combined boot-ready promise and sprite-data progress
   into showBootLoading. Each query-string scenario runs on its own browser page
   so a stuck signal cannot leave an animation-frame loop behind for the next
   one:

   - fast: an already-ready signal still waits for the minimum display;
   - slow: a slow signal keeps the splash waiting past that minimum;
   - waits: all sprite progress is complete, but a deferred ready wait is still
     open, so the splash waits for the combined readiness;
   - safety: a signal that never settles is released by the safety timer.
*/

async function runSplashReadinessTest() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const app = document.getElementById('app');
  const scenario = new URLSearchParams(window.location.search).get('scenario') || 'fast';
  const waitFor = async (read, timeout, label) => {
    const until = performance.now() + timeout;
    while (performance.now() < until) {
      try {
        const value = read();
        if (value) return value;
      } catch (err) { /* the splash is still being replaced */ }
      await sleep(10);
    }
    throw new Error(label + ' did not happen');
  };
  const mount = (opts, done) => {
    window.showBootLoading(done, opts);
    return app.querySelector('.sh-title');
  };
  const dismiss = async (root) => {
    if (root && root.isConnected) {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    }
    await waitFor(() => !root || !root.isConnected, 1200, 'splash dismissal');
    await sleep(20);
  };
  const lineOf = (root) => root.querySelector('[data-boot-line]');
  const play = (root) => root.querySelector('[data-boot-enter]');
  const ready = (root) => {
    const line = lineOf(root);
    const button = play(root);
    return !!line && !!button && !button.disabled && line.textContent === '';
  };

  if (typeof window.showBootLoading !== 'function') {
    add('showBootLoading is available', false);
    return { pass: false, checks };
  }

  try {
    if (scenario === 'fast') {
      /* Fast data still owes the player the minimum display. */
      let doneCalls = 0;
      const root = mount({
        hold: true,
        ready: Promise.resolve(true),
      }, () => { doneCalls += 1; });
      add('a ready signal mounts the splash', !!root);
      await sleep(160);
      add('fast readiness does not skip the minimum display',
        root && !ready(root) && play(root).disabled,
        root ? JSON.stringify(lineOf(root).textContent) + ' / Play disabled=' + play(root).disabled : 'missing');
      /* The splash advances its minimum on requestAnimationFrame, and a cold
         headless browser can deliver the first frames hundreds of ms late.
         The budget is generous on purpose: the assertion above already proves
         the minimum was not skipped, this one only proves it releases. */
      /* The splash advances its minimum on requestAnimationFrame, and this suite
         shares a machine with other Chrome instances on a parallel gate run: a
         starved renderer can go seconds without a frame, which used to fail this
         wait at 2.5s even though the minimum had not been skipped. The
         assertion above is the contract; this one only proves release, so the
         budget is deliberately generous. */
      await waitFor(() => root && ready(root), 12000, 'minimum display');
      add('fast readiness releases at the minimum display',
        root && ready(root) && !play(root).disabled,
        root ? 'Play disabled=' + play(root).disabled : 'missing');
      add('readiness plays the one-shot puffle beat',
        root && root.classList.contains('is-ready'),
        root ? JSON.stringify(root.className) : 'missing');
      add('the held splash does not call done before dismissal', doneCalls === 0, String(doneCalls));
      await dismiss(root);
    } else if (scenario === 'slow') {
      /* A slow signal must keep the splash waiting even after the minimum
         display has passed. */
      let resolveSlow;
      const slow = new Promise((resolve) => { resolveSlow = resolve; });
      const root = mount({
        hold: true,
        ready: slow,
      }, () => {});
      await sleep(560);
      add('a slow signal keeps the splash below Ready past the minimum',
        root && !ready(root),
        root ? JSON.stringify(lineOf(root).textContent) : 'missing');
      add('a slow signal keeps Play disabled', root && play(root).disabled);
      resolveSlow(true);
      await waitFor(() => root && ready(root), 700, 'slow readiness');
      add('the splash becomes ready when the slow signal arrives', root && ready(root),
        root ? 'Play disabled=' + play(root).disabled : 'missing');
      await dismiss(root);
    } else if (scenario === 'waits') {
      /* Sprite data can finish before the deferred screens do. The combined
         bootReady promise is what the splash receives, so a completed data
         readout must still wait until every deferral has settled. */
      let resolveScreens;
      const screensReady = new Promise((resolve) => { resolveScreens = resolve; });
      const combinedReady = Promise.all([Promise.resolve('sprite'), screensReady]);
      const root = mount({
        hold: true,
        ready: combinedReady,
        progress: () => 100,
      }, () => {});
      await sleep(560);
      add('a slow ready wait keeps the splash below Ready',
        root && !ready(root) && play(root).disabled,
        root ? JSON.stringify(lineOf(root).textContent) + ' / Play disabled=' + play(root).disabled : 'missing');
      add('progress picks the loading copy without releasing Play',
        root && lineOf(root).textContent === 'Calling the puffles home…'
        && play(root).disabled,
        root ? JSON.stringify(lineOf(root).textContent) + ' / Play disabled=' + play(root).disabled : 'missing');
      resolveScreens(true);
      await waitFor(() => root && ready(root), 700, 'combined readiness');
      add('the splash becomes ready when every ready wait settles',
        root && ready(root), root ? 'Play disabled=' + play(root).disabled : 'missing');
      await dismiss(root);
    } else if (scenario === 'safety') {
      /* A stuck signal cannot hold the app: the safety release calls done and
         removes the splash without waiting for data. */
      let doneCalls = 0;
      const root = mount({
        ready: new Promise(() => {}),
        safetyMs: 200,
      }, () => { doneCalls += 1; });
      add('a stuck signal mounts the splash', !!root);
      await waitFor(() => !root || !root.isConnected, 1400, 'safety release');
      add('the safety release removes a stuck splash', !root || !root.isConnected);
      add('the safety release calls done once', doneCalls === 1, String(doneCalls));
    } else {
      add('the readiness scenario is known', false, scenario);
    }
  } catch (err) {
    add('splash readiness checks ran without throwing', false, err && err.message ? err.message : String(err));
  }

  if (window.__splashTestError) {
    add('the splash ran without a page error', false, window.__splashTestError);
  }

  return { pass: checks.length > 0 && checks.every((check) => check.ok), checks };
}