/* Serves the Sprite Hollow web build.
   Static files come straight from the asset binding; a navigation that misses
   falls back to index.html so a deep link wakes the app instead of 404ing.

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
  let body;
  try {
    body = await request.json();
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
   The hosting build ships it as core.min.js.gz and this route hands the
   compressed bytes back with the gzip header, so the browser decodes the same
   script and the upload (and the service worker cache) only carries 1.2 MiB. */
const PACKED_BOOT = '/src/boot/core.min.js';

/* The asset layer does not reliably pass a content-encoding header through, so
   the worker decodes the packed file itself and answers with plain JavaScript.
   The magic bytes decide: an asset served already decoded is passed through. */
async function packedBoot(request, env, url) {
  const packedUrl = new URL('/src/boot/core.min.js.gz', url);
  const packed = await env.ASSETS.fetch(new Request(packedUrl, request));
  if (packed.status !== 200) return null;
  const bytes = new Uint8Array(await packed.arrayBuffer());
  const gzipped = bytes.length > 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
  const raw = new Blob([bytes]).stream();
  const body = gzipped ? raw.pipeThrough(new DecompressionStream('gzip')) : raw;
  return new Response(body, {
    status: 200,
    headers: {
      'content-type': 'text/javascript; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/health') return health(env);
    if (url.pathname === PACKED_BOOT) {
      const packed = await packedBoot(request, env, url);
      if (packed) return packed;
    }
    if (url.pathname === '/api/beacon') {
      if (request.method !== 'POST') return json({ ok: false, error: 'post-only' }, 405);
      return beacon(request, env);
    }

    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404) return response;
    if (request.method !== 'GET' && request.method !== 'HEAD') return response;
    const wantsHtml = (request.headers.get('accept') || '').includes('text/html');
    if (!wantsHtml) return response;
    const index = new URL('/index.html', new URL(request.url));
    return env.ASSETS.fetch(new Request(index, request));
  },
};
