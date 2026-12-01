/* Offline shell for the hosted Sprite Hollow copy.
   The game is a single-page app that fetches its data as JSON, so the worker
   keeps the boot shell and whatever the player has already loaded.

   The cache is named after the deployed build: sites/build-sites.py writes a
   hash of the shell it ships into CACHE_VERSION, so a new build fills a cache
   of its own while the previous one keeps serving, and only an activate removes
   the old one. The name is baked into this script, which is why an offline start
   can still open it - a name computed from a network header would be empty
   exactly when there is no network.

   The APK and any file:// run never register this file. */

const CACHE_VERSION = 'dev';
const CACHE_PREFIX = 'sprite-hollow-shell-';
const CACHE = CACHE_PREFIX + CACHE_VERSION;
/* Install fetches carry the build, so a freshly deployed shell never arrives
   from an edge copy of the bare URL, which can trail a deploy by its own
   max-age. The entries are stored under the plain path they will be asked for. */
const SHELL_QUERY = '?sh=' + CACHE_VERSION;

const SHELL = [
  'index.html',
  'manifest.webmanifest',
  'icon.png',
  'assets/brand/icon-192.png',
  'assets/brand/icon-512.png',
  'styles.css',
  'styles-arcade.css',
  'styles-hollow-home.css',
  'styles-spirit-ui.css',
  'styles-kingdom.css',
  'src/boot-detail.css',
  'src/boot/core.min.js',
  'assets/title-screen/title-screen.css',
  'assets/title-screen/title-screen.js',
  'assets/title-screen/puffle-mascot.png',
  'assets/title-screen/key-art.manifest.json',
  'assets/sprite_hollow_index.json',
  'assets/lumi/sheets.json',
  'assets/lumi/puffle-master-sheet.json',
  'assets/lumi/art/puffle-elemental-atlas.png',
  'freebuff/assets/sprite-hollow/sprite_hollow_master_atlas.png',
  'freebuff/assets/sprite-hollow/sprite_hollow_config.json',
];

/* The network layer has already decoded any compression, but the response still
   carries the `content-encoding` header. A cached copy is handed back without
   that second decode, so storing the header would leave the cache holding plain
   bytes labelled gzip and the boot script would fail to parse. Store a body and
   the headers that describe it. */
function storable(response) {
  const headers = new Headers(response.headers);
  headers.delete('content-encoding');
  headers.delete('content-length');
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

/* Everything the boot reads through the species index, so a freshly installed
   copy can hatch offline instead of only opening to the title screen. */
async function precacheData(cache) {
  try {
    const response = await fetch('assets/sprite_hollow_index.json' + SHELL_QUERY, { cache: 'reload' });
    const index = await response.json();
    const paths = [];
    for (const key of ['species', 'lists']) {
      if (Array.isArray(index[key])) paths.push(...index[key]);
    }
    for (const key of ['effects', 'animations', 'sheet']) {
      if (typeof index[key] === 'string') paths.push(index[key]);
    }
    await Promise.allSettled(paths.slice(0, 80).map(async (path) => {
      const asset = await fetch(new Request(path + SHELL_QUERY, { cache: 'reload' }));
      if (asset && asset.status === 200) await cache.put(path, storable(asset));
    }));
  } catch (error) {
    /* The index is optional: the shell still opens without it. */
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE);
      /* Every install refills from the network. Reusing a cache that merely
         looks complete once left a bad copy (a stale edge response) pinned to
         its build, where no later install would correct it. */
      /* Every shell file is required: a shell missing its CSS or boot script is
         not an offline start. A failed install drops the half-filled cache so
         it cannot hold quota, and the previous worker keeps serving its own. */
      await Promise.all(SHELL.map(async (path) => {
        const response = await fetch(new Request(path + SHELL_QUERY, { cache: 'reload' }));
        if (!response || response.status !== 200) throw new Error('shell file unavailable: ' + path);
        await cache.put(path, storable(response));
      }));
      await precacheData(cache);
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});

/* A new build waits instead of taking over mid-play; the page shows a reload
   chip and messages this worker when the player is ready. */
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    /* Only this build's cache stays; an older one is removed after its worker
       has stopped serving, never while it is still being filled. The bare
       `sprite-hollow-shell` name is what releases before this one shared, and
       it holds a full copy of the art, so it goes too. */
    const stale = (await caches.keys()).filter((name) => name.startsWith('sprite-hollow-') && name !== CACHE);
    await Promise.all(stale.map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

/* A navigation wakes the app from the cache when the network is gone, so an
   installed copy still opens to the title screen. The request URL is not the
   stored one - `/`, a deep link or `?utm=` all have to land on index.html.
   A connection that hangs is treated as gone after eight seconds: a shell from
   the cache beats a spinner that never resolves. */
const NAV_TIMEOUT = 8000;

async function navigation(request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), NAV_TIMEOUT);
  try {
    return await fetch(request, { signal: controller.signal });
  } catch (error) {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request, { ignoreSearch: true }) || await cache.match('index.html');
    if (cached) return cached;
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

/* Assets come from the cache first and refresh in the background. While the
   network answers, only an exact URL matches, so a hashed boot script or
   stylesheet can never be answered by a previous build's file. The looser
   match (same path, any `?v=` hash) is a last resort for an offline start. */
async function asset(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) {
    /* A `?v=` URL is content-hashed, so a cached copy cannot go stale and a
       background fetch would only spend the player's data to re-download the
       same bytes. Everything unhashed still revalidates behind the cache. */
    if (!new URL(request.url).searchParams.has('v')) {
      fetch(new Request(request, { cache: 'no-cache' })).then((response) => {
        if (response && response.status === 200) return cache.put(request, storable(response));
      }).catch(() => {});
    }
    return cached;
  }
  let response;
  try {
    response = await fetch(request);
  } catch (error) {
    const loose = await cache.match(request, { ignoreSearch: true });
    if (loose) return loose;
    throw error;
  }
  /* A cache write is housekeeping: quota or a competing update must never turn
     a good response into a failed request. */
  if (response && response.status === 200) cache.put(request, storable(response.clone())).catch(() => {});
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(navigation(request));
    return;
  }
  event.respondWith(asset(request));
});
