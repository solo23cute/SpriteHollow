/* Serves the Sprite Hollow web build.
   Static files come straight from the asset binding; a navigation that misses
   falls back to index.html so a deep link wakes the app instead of 404ing, and
   that fallback is noindex (or a 404 once SPA_FALLBACK_404 says so) because an
   unknown path is not a page anyone should find in a search result.

   The host policy below keeps the origins from competing: one canonical host,
   and every other host either redirects to it or tells crawlers noindex - except
   the platform production host while the custom domain does not answer, which is
   the only public origin a crawler can reach until the DNS swap.

   /api/health and /api/beacon are the only dynamic routes: a live check and a
   small client-error sink. Both are no-ops on an environment without the D1
   binding, so the game never depends on a database being attached. */

const BEACON_SCHEMA = `CREATE TABLE IF NOT EXISTS client_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  message TEXT NOT NULL,
  detail TEXT,
  path TEXT,
  created_at INTEGER NOT NULL
)`;

let schemaReady = null;
let recent = { at: 0, count: 0 };

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

function schema(db) {
  if (!schemaReady) {
    schemaReady = db.prepare(BEACON_SCHEMA).run().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  return schemaReady;
}

function clip(value, limit) {
  const text = typeof value === 'string' ? value : value == null ? '' : String(value);
  return text.replace(/[\r\n\t]+/g, ' ').slice(0, limit);
}

async function health(env) {
  if (!env.DB) return json({ ok: true, db: false });
  try {
    await schema(env.DB);
    const row = await env.DB.prepare('SELECT COUNT(*) AS events FROM client_events').first();
    return json({ ok: true, db: true, events: (row && row.events) || 0 });
  } catch (error) {
    return json({ ok: false, db: true, error: clip(error && error.message, 120) }, 500);
  }
}

/* One browser sends at most a handful of these; the per-isolate cap keeps a
   looping client from filling the table while still recording real failures. */
async function beacon(request, env) {
  if (!env.DB) return new Response(null, { status: 204 });
  /* Read with a cap: request.json() would happily parse a megabyte someone
     posted at the endpoint. */
  const text = await request.text();
  if (text.length > 4096) return json({ ok: false, error: 'too-large' }, 413);
  let body;
  try {
    body = JSON.parse(text);
  } catch (error) {
    return json({ ok: false, error: 'invalid-json' }, 400);
  }
  const now = Date.now();
  if (now - recent.at > 60000) recent = { at: now, count: 0 };
  recent.count += 1;
  if (recent.count > 120) return json({ ok: true, dropped: 'rate' });
  try {
    await schema(env.DB);
    await env.DB.prepare('INSERT INTO client_events (kind, message, detail, path, created_at) VALUES (?, ?, ?, ?, ?)')
      .bind(
        clip(body.kind, 24) || 'client-error',
        clip(body.message, 300) || 'unknown',
        clip(body.detail, 600),
        clip(body.path, 160),
        now,
      )
      .run();
    return json({ ok: true });
  } catch (error) {
    return json({ ok: false }, 500);
  }
}

/* The boot bundle is the one file that eats the upload cap: 4.4 MiB of text.
   The hosting build ships it as core.min.js.gz and this route inflates it back
   to JavaScript, so the upload (and the service worker cache) only carries
   1.2 MiB while the browser gets a script it can actually run. */
const PACKED_BOOT = '/src/boot/core.min.js';
/* A year, and immutable, because index.html asks for this file with the build
   hash (`?v=…`): a new build is a new URL, so no client can pin an old script.
   A bare request (a service worker's precache, a stale bookmark) keeps the old
   short life so it can still be corrected. */
const BOOT_CACHE_HASHED = 'public, max-age=31536000, immutable';
const BOOT_CACHE_BARE = 'public, max-age=300, must-revalidate';

/* Host policy. One origin is canonical - the production deployment named in
   site.json - and every other public host is a duplicate of it: preview, the
   apex and anything else. Each of those is answered with X-Robots-Tag: noindex,
   because a crawler that finds them indexes the same game twice and splits its
   ranking. Localhost is exempt - it is not a public origin.

   The platform production host is the exception while the custom domain does
   not answer: it is the only public origin serving the game, so it stays
   indexable instead of being noindexed with nowhere else to point. CANONICAL_LIVE
   records the moment the custom domain answers; from then on that host is a
   duplicate like the rest, and it is the host the redirect rule waits for, so
   nobody is redirected to a domain that does not serve the game yet. The
   redirect rides that same switch: there is no separate "redirect now" state,
   because redirecting duplicates to a domain that does not resolve is a
   misconfiguration, not a setting.
   SPA_FALLBACK_404 is the later decision for an unknown HTML path: until nothing
   links in, the shell keeps deep links alive unindexed. */
const CANONICAL_HOST = 'www.spriteshollowsgames.com';
/* Sites' production host for this site until the custom domain is live; a
   re-created site gets a new one (sites_list shows it). */
const PLATFORM_PRODUCTION_HOST = 'site-b27f08f2cd0f4ae483a884cc28a79d74.freebuff.page';
const CANONICAL_LIVE = false;
const SPA_FALLBACK_404 = false;

/* The whole 127.0.0.0/8 block, the IPv6 loopback (bracketed in a URL, bare in a
   Host header), anything under .localhost, and the wildcard address a local dev
   server prints as its URL. */
const LOOPBACK_HOSTS = new Set(['localhost', '0.0.0.0', '[::1]', '::1']);

function isLoopback(host) {
  return LOOPBACK_HOSTS.has(host) || host.endsWith('.localhost') || host.startsWith('127.');
}

/* 'canonical', a developer's own machine, and - while the custom domain is dead -
   'production' are indexable. 'production' is the platform host that serves the
   game before the domain answers: indexable so the game is findable at all, but
   it waits for CANONICAL_LIVE before it counts as a duplicate and redirects. */
function hostRole(host) {
  if (isLoopback(host)) return 'local';
  if (host === CANONICAL_HOST) return 'canonical';
  if (host === PLATFORM_PRODUCTION_HOST) return CANONICAL_LIVE ? 'duplicate' : 'production';
  return 'duplicate';
}

function canonicalRedirect(url) {
  const target = new URL(url.pathname + url.search, `https://${CANONICAL_HOST}`);
  return new Response(null, {
    status: 301,
    headers: { location: target.toString(), 'cache-control': 'public, max-age=3600' },
  });
}

/* Hand back plain JavaScript. Labelling the gzip body here does not work: the
   edge serves a worker's asset-backed responses without the `content-encoding`
   header, so browsers received gzip bytes typed as JavaScript and refused to
   parse the boot bundle. The CDN compresses the inflated script for transport
   on its own. */
async function packedBoot(request, env, url) {
  const packedUrl = new URL(PACKED_BOOT + '.gz', url);
  const packed = await env.ASSETS.fetch(new Request(packedUrl, request));
  if (packed.status !== 200) return null;
  const headers = new Headers(packed.headers);
  headers.set('content-type', 'text/javascript; charset=utf-8');
  headers.set('cache-control', url.searchParams.has('v') ? BOOT_CACHE_HASHED : BOOT_CACHE_BARE);
  /* These describe a transfer this route no longer performs. */
  for (const name of ['etag', 'content-encoding', 'content-length']) headers.delete(name);

  /* The asset layer normally decodes a `.gz` and hands back JavaScript; when it
     does not, the bytes start with the gzip magic number. Only the first chunk
     is inspected - one reader on a tee, cancelled afterwards - and that branch
     is dropped, so the response is not buffered before it is sent. */
  const [probe, body] = packed.body.tee();
  const reader = probe.getReader();
  const first = await reader.read();
  reader.cancel().catch(() => {});
  const head = first.value || new Uint8Array();
  const gzipped = head.length > 1 && head[0] === 0x1f && head[1] === 0x8b;
  return new Response(gzipped ? body.pipeThrough(new DecompressionStream('gzip')) : body,
    { status: 200, headers });
}

/* Headers every response carries. The app is a same-origin WebView page, so
   framing and MIME sniffing have no business here. */
const SECURITY = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'SAMEORIGIN',
  'permissions-policy': 'geolocation=(), camera=(), microphone=(), payment=()',
};
/* The worker script itself must be revalidated: a cached copy pins every player
   to an old offline shell until the max-age runs out. Documents are cheap to
   revalidate and drive the boot URL. */
const REVALIDATE = new Set(['/sw.js', '/', '/index.html']);
/* Route chunks are named after their content hash (boot-bundle writes ?v=), so
   a build can never reuse one of these URLs with different bytes. */
const HASHED_CHUNK = /^\/src\/boot\/route-[a-z]+\.min\.js$/;

function finished(response, url, robots = '', status = 0) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY)) headers.set(name, value);
  /* HSTS is only meaningful on a secure response. Local http development must
     keep working, so the header rides the URL's scheme rather than every reply. */
  if (url.protocol === 'https:') {
    headers.set('strict-transport-security', 'max-age=31536000');
  }
  const isHtml = (headers.get('content-type') || '').includes('text/html');
  if (REVALIDATE.has(url.pathname)) headers.set('cache-control', 'no-cache');
  else if (HASHED_CHUNK.test(url.pathname) && url.searchParams.has('v')) {
    headers.set('cache-control', 'public, max-age=31536000, immutable');
  } else if (isHtml) {
    /* The atlas and every tier page carry canonical, share-card and JSON-LD
       metadata. A cached HTML response would keep advertising the previous
       build after a deploy, so every document revalidates, not just the shell. */
    headers.set('cache-control', 'no-cache');
  }
  /* Only documents: a noindex on a script or an image is noise no crawler
     reads, and it would bury the answer for the page that matters. */
  if (robots && isHtml) {
    headers.set('x-robots-tag', robots);
    /* A header canonical survives a build whose own <link rel=canonical> names
       the wrong host, which is exactly how a duplicate gets indexed. */
    headers.set('link', `<https://${CANONICAL_HOST}/>; rel="canonical"`);
  }
  return new Response(response.body, {
    status: status || response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    /* Only a duplicate is noindexed: the canonical host, a developer's machine
       and the platform production host (while the custom domain is dead) are
       indexable. This does not depend on the redirect switch. */
    const role = hostRole(host);
    const duplicate = role === 'duplicate';
    const robots = duplicate ? 'noindex' : '';
    /* Pages only, and reads only: a deep link from another origin lands on the
       canonical one, while /api and an asset keep answering where they are
       asked so a health probe or a cached script is not handed a 301. The
       Accept gate is what tells a page from those: script and image requests
       ask for a wildcard or their own type, never text/html. */
    const wantsHtml = (request.headers.get('accept') || '').includes('text/html');
    /* One canonical transport too: a page served over plain http is the same
       page under another URL, and a browser should never build a second copy
       from it. Loopback keeps its scheme so local development can run without
       a certificate; assets and /api are not pages and keep their scheme. */
    if (url.protocol === 'http:' && !isLoopback(host) && wantsHtml
        && (request.method === 'GET' || request.method === 'HEAD')) {
      const secure = new URL(url.pathname + url.search, `https://${url.host}`);
      return new Response(null, {
        status: 301,
        headers: { location: secure.toString(), 'cache-control': 'public, max-age=3600' },
      });
    }
    if (CANONICAL_LIVE && duplicate && wantsHtml
        && !/^\/api(?:\/|$)/.test(url.pathname)
        && (request.method === 'GET' || request.method === 'HEAD')) {
      return canonicalRedirect(url);
    }
    /* One permanent address per page: the hosting layer serves the extensionless
       path and answers the `.html` form with a temporary redirect, which leaves
       a crawler re-checking the file name. `atlas` is the URL the sitemap,
       canonical and share tags name, so the old form gets a permanent redirect
       instead. index.html is left alone: it is the shell the service worker
       fetches, and it is already canonical at `/`. */
    const filePage = url.pathname.match(/^\/([^/]+)\.html$/);
    if (filePage && filePage[1] !== 'index' && (request.method === 'GET' || request.method === 'HEAD')) {
      const permanent = new URL('/' + filePage[1], url);
      permanent.search = url.search;
      return new Response(null, {
        status: 308,
        headers: { location: permanent.toString(), 'cache-control': 'public, max-age=3600' },
      });
    }
    if (url.pathname === '/api/health') return health(env);
    if (url.pathname === '/api/version') {
      const build = await env.ASSETS.fetch(new URL('/build.json', url));
      if (!build.ok) return json({ ok: false, error: 'no-build-info' }, 503);
      /* What this deployment enforces, not only which bytes it serves: after the
         swap this one request says whether the host that answered is indexable
         and which switches are on, without reading a page or its headers. */
      return json({
        ...(await build.json()),
        policy: {
          host,
          role,
          robots: robots || 'index',
          canonicalHost: CANONICAL_HOST,
          canonicalLive: CANONICAL_LIVE,
          spaFallback404: SPA_FALLBACK_404,
        },
      });
    }
    if (url.pathname === PACKED_BOOT) {
      const packed = await packedBoot(request, env, url);
      if (packed) return packed;
    }
    if (url.pathname === '/api/beacon') {
      if (request.method !== 'POST') return json({ ok: false, error: 'post-only' }, 405);
      return beacon(request, env);
    }

    const response = await env.ASSETS.fetch(request);
    /* Only a document read that missed falls back: a 404 for a script, an image
       or a POST is the truth and is passed through untouched. */
    const mayFallBack = response.status === 404
      && (request.method === 'GET' || request.method === 'HEAD')
      && wantsHtml;
    if (!mayFallBack) return finished(response, url, robots);
    const index = new URL('/index.html', url);
    const shell = await env.ASSETS.fetch(new Request(index, request));
    /* The shell keeps a deep link alive, but the status and the header say
       plainly that this path is not a page: a 404 once SPA_FALLBACK_404 asks
       for one, and noindex either way. */
    return finished(shell, index, 'noindex', SPA_FALLBACK_404 ? 404 : 0);
  },
};
