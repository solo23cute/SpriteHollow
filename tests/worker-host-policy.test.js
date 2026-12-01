/* Worker host policy.

   sites/worker.js decides three things a deploy cannot get wrong: which host is
   a home, whether a duplicate is redirected or noindexed, and what an unknown
   path gets. Three of the branches behind those decisions ship switched off:
   the 301, the hard-404 fallback, and the moment the canonical domain goes
   live. This suite runs all of them on every gate run.

   It imports the shipped worker for the live policy, then imports the same
   source with constants flipped, rewriting the file text rather than keeping a
   copy: if a switch is renamed or removed, the rewrite throws and the suite
   fails instead of quietly grading something else.

   The platform production host is read out of the worker, so the suite grades
   the host the deploy actually names rather than a second copy of it.

   Wrapped in an async IIFE rather than left as a module: tools/js-parse.py
   compiles each file with `new Function`, which cannot parse a top-level await. */

(async () => {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });
  const out = document.getElementById('out');

  const SHELL = '<!DOCTYPE html><title>shell</title>';
  const MISSING = '<!DOCTYPE html><title>missing</title>';
  const HTML = 'text/html; charset=utf-8';
  const JS = 'text/javascript; charset=utf-8';

  /* The asset layer, faked: the shell and a route chunk exist, everything else
     404s with an HTML body, which is what the worker's fallback rescues. */
  function env() {
    return {
      ASSETS: {
        fetch: async (input) => {
          const asked = typeof input === 'string' ? input
            : (input instanceof URL ? input.href : input.url);
          const path = new URL(asked).pathname;
          if (path === '/' || path === '/index.html') return new Response(SHELL, { status: 200, headers: { 'content-type': HTML } });
          if (path === '/atlas') return new Response('<!DOCTYPE html><title>atlas</title>', { status: 200, headers: { 'content-type': HTML } });
          if (path === '/sw.js' || path === '/src/boot/route-codex.min.js') {
            return new Response('// code', { status: 200, headers: { 'content-type': JS } });
          }
          /* The boot route asks for the packed copy and inflates it when the
             magic bytes say gzip. A plain body is enough to exercise the
             route and read the headers it returns. */
          if (path === '/src/boot/core.min.js.gz') {
            return new Response('// boot', { status: 200, headers: { 'content-type': 'application/gzip' } });
          }
          if (path === '/build.json') {
            return new Response(JSON.stringify({ ok: true, stamp: 'teststamp', version: '0.0.0' }),
              { status: 200, headers: { 'content-type': 'application/json' } });
          }
          return new Response(MISSING, { status: 404, headers: { 'content-type': HTML } });
        },
      },
    };
  }

  async function call(worker, url, init = {}) {
    return worker.default.fetch(new Request(url, init), env());
  }

  async function variant(source, replacements) {
    let text = source;
    for (const [from, to] of replacements) {
      if (!text.includes(from)) throw new Error(`the worker no longer contains: ${from}`);
      text = text.replace(from, to);
    }
    const url = URL.createObjectURL(new Blob([text], { type: 'text/javascript' }));
    try {
      return await import(url);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  try {
    const source = await (await fetch('/sites/worker.js', { cache: 'no-store' })).text();
    const shipped = await import('/sites/worker.js');
    /* One fact to flip: the domain answers, so duplicates redirect and the
       platform host becomes a duplicate like the rest. */
    const live = await variant(source, [['const CANONICAL_LIVE = false;', 'const CANONICAL_LIVE = true;']]);
    const fallback404 = await variant(source, [['const SPA_FALLBACK_404 = false;', 'const SPA_FALLBACK_404 = true;']]);

    const productionHost = (source.match(/const PLATFORM_PRODUCTION_HOST = '([^']+)'/) || [])[1] || '';
    const CANONICAL = 'https://www.spriteshollowsgames.com';
    const PREVIEW = 'https://site-1e7fbfddc3fe4a85b8c0cdfc33949d55.freebuff.page';
    const PRODUCTION = productionHost ? `https://${productionHost}` : '';
    const PAGE = { headers: { accept: 'text/html,application/xhtml+xml' } };
    const robots = (response) => response.headers.get('x-robots-tag') || '';

    add('the shipped worker still carries every switch this suite flips',
      source.includes('const PLATFORM_PRODUCTION_HOST =') && source.includes('const CANONICAL_LIVE = false;')
        && !source.includes('REDIRECT_TO_CANONICAL') && source.includes('const SPA_FALLBACK_404 = false;')
        && /\.freebuff\.page$/.test(productionHost),
      productionHost || 'no production host');

    /* --- which hosts are homes -------------------------------------------- */
    let response = await call(shipped, `${CANONICAL}/`, PAGE);
    add('a canonical page is indexable',
      response.status === 200 && !robots(response),
      `${response.status} ${robots(response) || 'no robots header'}`);

    /* Every duplicate host gets the same treatment: noindex, and a Link header
       naming the canonical, so a crawler consolidates on the one home. */
    const duplicateMisses = [];
    for (const [label, host] of [['the preview host', PREVIEW], ['the apex host', 'https://spriteshollowsgames.com']]) {
      const answer = await call(shipped, `${host}/`, PAGE);
      if (answer.status !== 200 || robots(answer) !== 'noindex') {
        duplicateMisses.push(`${label} ${answer.status} ${robots(answer) || 'no robots header'}`);
      } else if ((answer.headers.get('link') || '') !== `<${CANONICAL}/>; rel="canonical"`) {
        duplicateMisses.push(`${label} ${answer.headers.get('link') || 'no Link header'}`);
      }
      /* The root is not the only page a crawler finds: the atlas is in the
         sitemap, so a host that noindexes `/` but not `/atlas` still competes
         with two indexable pages instead of one. */
      const deep = await call(shipped, `${host}/atlas`, PAGE);
      if (deep.status !== 200 || robots(deep) !== 'noindex') {
        duplicateMisses.push(`${label} /atlas ${deep.status} ${robots(deep) || 'no robots header'}`);
      }
    }
    add('duplicate hosts are noindexed and name the canonical',
      duplicateMisses.length === 0, duplicateMisses.join(' · ') || 'preview and apex');

    /* The custom domain does not answer yet, so the platform production host is
       the only home a crawler can reach: noindexing it would leave the game
       unfindable, with nothing else to point at. */
    response = await call(shipped, `${PRODUCTION}/`, PAGE);
    add('the platform production host is indexable until the domain answers',
      !!PRODUCTION && response.status === 200 && !robots(response),
      PRODUCTION ? `${response.status} ${robots(response) || 'no robots header'}` : 'no production host named');
    /* A deploy can be asked what policy it enforces, so the swap is verified by
       one request instead of by reading headers off a page. */
    response = await call(shipped, `${PRODUCTION}/api/version`);
    const report = await response.json().catch(() => ({}));
    const policy = report.policy || {};
    add('the version route reports the policy this deploy enforces',
      response.status === 200 && policy.role === 'production' && policy.robots === 'index'
        && policy.canonicalHost === 'www.spriteshollowsgames.com'
        && policy.canonicalLive === false
        && policy.spaFallback404 === false && report.stamp === 'teststamp',
      `${policy.role || 'no role'} · ${policy.robots || 'no robots'}`);

    const loopbackHosts = ['http://localhost:8787', 'http://127.0.0.1:8787', 'http://127.0.0.2:8787', 'http://[::1]:8787', 'http://app.localhost:3000'];
    const loopbackFailures = [];
    for (const host of loopbackHosts) {
      response = await call(shipped, `${host}/`, PAGE);
      if (response.status !== 200 || robots(response)) loopbackFailures.push(`${host} ${response.status} ${robots(response) || ''}`.trim());
    }
    add('loopback hosts are never noindexed', loopbackFailures.length === 0,
      loopbackFailures.join(' · ') || `${loopbackHosts.length} hosts`);

    /* --- the SPA fallback ------------------------------------------------- */
    response = await call(shipped, `${CANONICAL}/deep/link`, PAGE);
    const shellBody = await response.text();
    add('an unknown path falls back to the shell without being indexed',
      response.status === 200 && shellBody.includes('shell') && robots(response) === 'noindex',
      `${response.status} ${robots(response) || 'no robots header'}`);

    response = await call(shipped, `${CANONICAL}/deep/link`, { method: 'POST', headers: { accept: 'text/html' }, body: 'x' });
    add('a POST never falls back to the shell', response.status === 404, `${response.status}`);

    response = await call(shipped, `${CANONICAL}/missing.png`, { headers: { accept: 'image/png' } });
    add('a missing image stays a 404', response.status === 404, `${response.status}`);

    response = await call(shipped, `${CANONICAL}/`, PAGE);
    add('pages carry the security headers',
      response.headers.get('x-content-type-options') === 'nosniff'
        && response.headers.get('x-frame-options') === 'SAMEORIGIN'
        && response.headers.get('referrer-policy') === 'strict-origin-when-cross-origin',
      'nosniff · SAMEORIGIN · strict-origin');
    add('https pages advertise HSTS',
      response.headers.get('strict-transport-security') === 'max-age=31536000',
      response.headers.get('strict-transport-security') || 'no strict-transport-security');

    response = await call(shipped, 'http://www.spriteshollowsgames.com/atlas?ref=1', PAGE);
    add('an http page moves to the same https URL',
      response.status === 301 && response.headers.get('location') === `${CANONICAL}/atlas?ref=1`,
      `${response.status} ${response.headers.get('location') || 'no location'}`);

    /* The atlas is published at `/atlas`; the file name has to point there
       permanently so a crawler consolidates on the URL the sitemap names. */
    response = await call(shipped, `${CANONICAL}/atlas.html?ref=card`, PAGE);
    add('the atlas file name redirects permanently to its page',
      response.status === 308 && response.headers.get('location') === `${CANONICAL}/atlas?ref=card`,
      `${response.status} ${response.headers.get('location') || 'no location'}`);
    response = await call(shipped, `${CANONICAL}/atlas`, PAGE);
    add('the atlas page itself is served, not redirected',
      response.status !== 301 && response.status !== 308 && !response.headers.get('location'),
      `${response.status} ${response.headers.get('location') || 'no location'}`);

    /* --- the 301 branch, once the domain answers -------------------------- */
    response = await call(live, `${PREVIEW}/deep/link?tab=nest`, PAGE);
    add('a preview page 301s to the canonical host', response.status === 301, `${response.status}`);
    add('the 301 keeps the path and the query',
      response.headers.get('location') === `${CANONICAL}/deep/link?tab=nest`,
      response.headers.get('location') || 'no location');

    response = await call(live, `${PREVIEW}/api/health`, PAGE);
    const health = await response.json();
    add('a redirect never touches /api',
      response.status === 200 && health.ok === true && !response.headers.get('location'),
      `${response.status} ${response.headers.get('location') || 'no location'}`);

    const untouched = [];
    response = await call(live, `${PREVIEW}/missing.png`, { headers: { accept: 'image/png' } });
    if (response.status !== 404 || response.headers.get('location')) untouched.push(`image ${response.status}`);
    response = await call(live, `${PREVIEW}/deep/link`, { method: 'POST', headers: { accept: 'text/html' }, body: 'x' });
    if (response.status !== 404 || response.headers.get('location')) untouched.push(`POST ${response.status}`);
    add('a redirect never touches an asset read or a write', untouched.length === 0,
      untouched.join(' · ') || 'image and POST answered in place');

    const loopbackRedirects = [];
    for (const host of ['http://localhost:8787', 'http://127.0.0.1:8787', 'http://[::1]:8787']) {
      response = await call(live, `${host}/deep/link`, PAGE);
      if (response.status !== 200 || response.headers.get('location')) loopbackRedirects.push(`${host} ${response.status}`);
    }
    add('loopback keeps its deep link when redirects are on', loopbackRedirects.length === 0,
      loopbackRedirects.join(' · ') || 'localhost, 127.0.0.1 and [::1]');

    /* Redirecting before the domain answers would send players to a host that
       does not serve the game, and the redirect now rides the same switch, so a
       dead domain means the production host is served rather than moved. */
    const productionDeep = await call(shipped, `${PRODUCTION}/deep/link`, PAGE);
    add('redirects leave the production host alone until the domain is live',
      !!PRODUCTION && productionDeep.status === 200 && !productionDeep.headers.get('location'),
      PRODUCTION
        ? `${productionDeep.status} ${productionDeep.headers.get('location') || 'no location'}`
        : 'no production host named');

    /* --- the domain goes live --------------------------------------------- */
    /* Once the domain answers the platform host is a duplicate like the rest,
       so a page request moves to the canonical host instead of serving a second
       indexable copy. Non-page traffic keeps being served and noindexed. */
    response = await call(live, `${PRODUCTION}/api/version`);
    const liveReport = await response.json().catch(() => ({}));
    const livePolicy = liveReport.policy || {};
    add('the production host reports noindex once the domain is live',
      !!PRODUCTION && response.status === 200 && livePolicy.robots === 'noindex'
        && livePolicy.canonicalLive === true,
      `${livePolicy.robots || 'no robots'} · live=${livePolicy.canonicalLive}`);

    response = await call(live, `${PRODUCTION}/deep/link`, PAGE);
    add('the production host redirects once the domain is live',
      !!PRODUCTION && response.status === 301
        && response.headers.get('location') === `${CANONICAL}/deep/link`,
      PRODUCTION ? `${response.status} ${response.headers.get('location') || 'no location'}` : 'no production host named');

    /* --- cache lifetimes, read off the response --------------------------- */
    /* These were graded by grepping the worker source, which cannot tell a
       header that is set from one that is set on the wrong branch. The worker
       runs here, so the response is the evidence. */
    const control = (res) => res.headers.get('cache-control') || '';

    response = await call(shipped, `${CANONICAL}/`, PAGE);
    add('the document shell revalidates', response.status === 200 && control(response) === 'no-cache',
      `${response.status} ${control(response) || 'no cache-control'}`);

    response = await call(shipped, `${CANONICAL}/index.html`, PAGE);
    add('a bare index request revalidates too', control(response) === 'no-cache',
      `${response.status} ${control(response) || 'no cache-control'}`);

    response = await call(shipped, `${CANONICAL}/atlas`, PAGE);
    add('the atlas page revalidates', response.status === 200 && control(response) === 'no-cache',
      `${response.status} ${control(response) || 'no cache-control'}`);

    /* The boot route is graded from the response the worker serves, not by
       finding its header constants in the source. The packed asset is faked,
       but the branch that chooses the lifetime is the shipped one. The third
       case is the old source check's `?v=` condition: another query parameter
       must not earn the year-long cache. */
    response = await call(shipped, `${CANONICAL}/src/boot/core.min.js?v=abc123`);
    add('a build-hashed boot request is cached for a year, immutably',
      response.status === 200 && control(response) === 'public, max-age=31536000, immutable',
      `${response.status} ${control(response) || 'no cache-control'}`);

    response = await call(shipped, `${CANONICAL}/src/boot/core.min.js`);
    add('a bare boot request stays correctable',
      response.status === 200 && control(response) === 'public, max-age=300, must-revalidate',
      `${response.status} ${control(response) || 'no cache-control'}`);

    response = await call(shipped, `${CANONICAL}/src/boot/core.min.js?build=abc123`);
    add('a boot request with another query stays correctable',
      response.status === 200 && control(response) === 'public, max-age=300, must-revalidate',
      `${response.status} ${control(response) || 'no cache-control'}`);

    response = await call(shipped, `${CANONICAL}/src/boot/route-codex.min.js?v=abc123`);
    add('a build-hashed route chunk is immutable', control(response) === 'public, max-age=31536000, immutable',
      `${response.status} ${control(response) || 'no cache-control'}`);

    /* The other half of that contract: the year-long cache is earned by the
       `?v=` the build writes, so the same path without it must not be pinned.
       Without this, a worker that cached every route chunk could still pass. */
    response = await call(shipped, `${CANONICAL}/src/boot/route-codex.min.js`);
    add('an un-hashed route chunk is not immutable', !control(response).includes('immutable'),
      `${response.status} ${control(response) || 'no cache-control'}`);

    /* --- the hard-404 fallback mode, with its switch flipped -------------- */
    response = await call(fallback404, `${CANONICAL}/deep/link`, PAGE);
    const hardBody = await response.text();
    add('static 404 mode answers an unknown path with 404',
      response.status === 404 && hardBody.includes('shell'),
      `${response.status}`);
    add('static 404 mode still keeps the shell unindexed', robots(response) === 'noindex',
      robots(response) || 'no robots header');
  } catch (error) {
    add('the worker host policy runs', false, error && error.stack ? error.stack : String(error));
  }

  const pass = checks.length > 1 && checks.every((entry) => entry.ok);
  out.textContent = `${pass ? 'OVERALL: PASS' : 'OVERALL: FAIL'}\n`
    + checks.map((entry) => `${entry.ok ? 'PASS' : 'FAIL'} ${entry.name}${entry.detail ? ` — ${entry.detail}` : ''}`).join('\n');
  out.className = pass ? 'pass' : 'fail';
  const payload = btoa(unescape(encodeURIComponent(JSON.stringify({ pass, checks }))));
  out.dataset.resultB64 = payload;
  document.documentElement.setAttribute('data-result-b64', payload);
})();
