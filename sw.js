/* Offline shell for the hosted Sprite Hollow copy.
   The game is a single-page app that fetches its data as JSON, so the worker
   keeps the boot shell and whatever the player has already loaded. There is one
   cache with a fixed name; a marker entry inside it holds the deployed shell's
   ETag, so a new build replaces the cache and an offline start still finds it.
   (A cache named after network headers cannot work offline: the worker would
   compute a new, empty cache name exactly when it has no network.)

   The APK and any file:// run never register this file. */

const CACHE = 'sprite-hollow-shell';
const MARKER = '/__shell-build__';

const SHELL = [
  'index.html',
  'manifest.webmanifest',
  'icon.png',
  'assets/brand/icon-192.png',
  'assets/brand/icon-512.png',
  'styles.css',
  'styles-arcade.css',
  'styles-hollow-home.css',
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

/* The hosting edge does not always send an ETag or Last-Modified, so the build
   stamp is a hash of index.html itself: the boot script's hash lives in that
   file, which makes it a faithful fingerprint of the deployed shell. */
function textStamp(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return 'v' + hash.toString(36);
}

async function shellStamp() {
  try {
    const response = await fetch('index.html', { cache: 'no-store' });
    if (!response || !response.ok) return '';
    return textStamp(await response.text());
  } catch (error) {
    return '';
  }
}

async function cachedStamp(cache) {
  const marker = await cache.match(MARKER);
  return marker ? marker.text() : '';
}

/* Rebuild the shell cache when the deployed index.html changed. Every fetch is
   individual, so one missing optional file cannot fail the whole install. */
async function refreshShell(stamp) {
  let cache = await caches.open(CACHE);
  if ((await cachedStamp(cache)) === stamp) return cache;
  await caches.delete(CACHE);
  cache = await caches.open(CACHE);
  await Promise.allSettled(SHELL.map(async (path) => {
    const response = await fetch(new Request(path, { cache: 'reload' }));
    if (response && response.status === 200) await cache.put(path, response);
  }));
  /* Without the document there is no offline start, so leave the marker unset
     and let the next navigation try again instead of caching a broken shell. */
  if (!(await cache.match('index.html'))) {
    await caches.delete(CACHE);
    return null;
  }
  await cache.put(MARKER, new Response(stamp || 'unversioned'));
  return cache;
}

/* Everything the boot reads through the species index, so a freshly installed
   copy can hatch offline instead of only opening to the title screen. */
async function precacheData(cache) {
  try {
    const response = await fetch('assets/sprite_hollow_index.json', { cache: 'reload' });
    const index = await response.json();
    const paths = [];
    for (const key of ['species', 'lists']) {
      if (Array.isArray(index[key])) paths.push(...index[key]);
    }
    for (const key of ['effects', 'animations', 'sheet']) {
      if (typeof index[key] === 'string') paths.push(index[key]);
    }
    await Promise.allSettled(paths.slice(0, 80).map(async (path) => {
      const asset = await fetch(new Request(path, { cache: 'reload' }));
      if (asset && asset.status === 200) await cache.put(path, asset);
    }));
  } catch (error) {
    /* The index is optional: the shell still opens without it. */
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const stamp = await shellStamp();
    if (stamp) {
      const cache = await refreshShell(stamp);
      if (cache) await precacheData(cache);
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
    const names = await caches.keys();
    await Promise.all(names.map((name) => (name === CACHE || !name.startsWith('sprite-hollow-') ? null : caches.delete(name))));
    await self.clients.claim();
  })());
});

/* A navigation wakes the app from the cache when the network is gone, so an
   installed copy still opens to the title screen. */
async function navigation(request) {
  const cache = await caches.open(CACHE);
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok) {
      const copy = fresh.clone();
      await cache.put('index.html', copy);
      const stamp = textStamp(await copy.text());
      if (stamp && stamp !== (await cachedStamp(cache))) {
        refreshShell(stamp).catch(() => {});
      }
    }
    return fresh;
  } catch (error) {
    const cached = (await cache.match('index.html', { ignoreSearch: true })) || (await cache.match(request, { ignoreSearch: true }));
    if (cached) return cached;
    throw error;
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
    fetch(request).then(async (response) => {
      if (response && response.status === 200) await cache.put(request, response.clone());
    }).catch(() => {});
    return cached;
  }
  try {
    const response = await fetch(request);
    if (response && response.status === 200) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const loose = await cache.match(request, { ignoreSearch: true });
    if (loose) return loose;
    throw error;
  }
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
