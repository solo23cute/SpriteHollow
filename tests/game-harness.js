/* Shared harness for the browser page tests.

   Creates the result pane and a hidden iframe, seeds a disposable save, boots
   index.html, loads the page's test script into it, and publishes the result on
   data-result-b64 for run_page_test.py. A page only supplies its seed and the
   name of the test function. */

(function () {
  const style = document.createElement('style');
  style.textContent = `
    body { font: 14px/1.5 system-ui, sans-serif; padding: 24px; background: #f7f4ff; color: #241540; }
    pre { background: #fff; border: 1px solid #ded4f7; border-radius: 12px; padding: 16px; white-space: pre-wrap; }
    .pass { color: #1f7a4d; font-weight: 700; }
    .fail { color: #b23a48; font-weight: 700; }
    iframe { position: fixed; width: 1px; height: 1px; left: -10000px; top: -10000px; border: 0; }
  `;
  document.head.appendChild(style);
  document.body.insertAdjacentHTML('beforeend',
    '<pre id="out">running…</pre><iframe id="game" aria-hidden="true" tabindex="-1"></iframe>');

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  window.runGamePage = async function ({ label, seed, script, run, ready = 'typeof App !== "undefined"', viewport, requireEmptySave = false }) {
    const out = document.getElementById('out');
    const frame = document.getElementById('game');
    frame.title = `Sprite Hollow ${label}`;
    if (viewport) {
      frame.style.width = `${viewport.width}px`;
      frame.style.height = `${viewport.height}px`;
    }
    const finish = (result) => {
      const lines = (result.checks || []).map((check) =>
        (check.ok ? 'PASS ' : 'FAIL ') + check.name + (check.detail ? ` — ${check.detail}` : ''));
      out.textContent = `OVERALL: ${result.pass ? 'PASS' : 'FAIL'}\n${lines.join('\n')}`;
      out.className = result.pass ? 'pass' : 'fail';
      out.setAttribute('data-result-b64', btoa(unescape(encodeURIComponent(JSON.stringify(result)))));
      document.title = `${result.pass ? 'PASS' : 'FAIL'} ${label}`;
    };

    try {
      if (requireEmptySave && localStorage.getItem('sprite-hollow.save.v2')) {
        throw new Error('refusing to overwrite an existing save; run this page through its Python runner');
      }
      /* Harness seeds are meant to be complete v2 saves; default the theme
         object so a test focused on gameplay does not accidentally exercise
         the boot recovery screen with an invalid envelope. Seeded saves also
         skip the title/start gate: it is a landing experience, not app state,
         and a suite that wants it can set `startGate: true`. */
      const seeded = seed && typeof seed === 'object' && !Array.isArray(seed)
        ? Object.assign({}, seed, {
          theme: Object.assign({ scene: 'grove', startGate: false }, seed.theme || {}),
        })
        : seed;
      localStorage.setItem('sprite-hollow.save.v2', JSON.stringify(seeded));
      frame.src = 'index.html';

      /* CI runs this suite several browsers wide; a cold frame boot has
         taken over 24s under that load. A frame that never boots still fails. */
      const deadline = Date.now() + 60000;
      let booted = false;
      let lastError = null;
      while (Date.now() < deadline) {
        try {
          if (frame.contentWindow && frame.contentDocument.readyState === 'complete'
            && frame.contentWindow.eval(ready)) {
            booted = true;
            break;
          }
        } catch (err) {
          lastError = err;
        }
        await sleep(100);
      }
      if (!booted) throw new Error(lastError && lastError.message ? lastError.message : 'game did not boot within 60s');

      await new Promise((resolve, reject) => {
        const tag = frame.contentDocument.createElement('script');
        tag.src = `/tests/${script}`;
        tag.onload = resolve;
        tag.onerror = () => reject(new Error(`could not load ${script}`));
        frame.contentDocument.body.appendChild(tag);
      });

      finish(await frame.contentWindow[run]());
    } catch (err) {
      finish({ pass: false, checks: [{ name: `${label} harness ran`, ok: false, detail: err && err.message ? err.message : String(err) }] });
    }
  };
})();
