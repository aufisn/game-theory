// Service worker: cache-first for every app file, so the app works offline
// after the first successful load (01-app-wide.md, section 13).
const VERSION = '1.0.0';
const BUILD = '337ed92187';
const CACHE = `gtt-${VERSION}-${BUILD}`;
const ASSETS = [
  "./",
  "boot.js",
  "icons/icon-192-v2.png",
  "icons/icon-512-v2.png",
  "icons/icon-maskable-512-v2.png",
  "index.html",
  "manifest.webmanifest",
  "src/app/deck.js",
  "src/app/engine.js",
  "src/app/lessons.js",
  "src/app/main.js",
  "src/app/play.js",
  "src/app/registry.js",
  "src/app/reveal.js",
  "src/app/storage.js",
  "src/app/ui.js",
  "src/games/art.js",
  "src/games/bridge-toll/ai.js",
  "src/games/bridge-toll/content.js",
  "src/games/bridge-toll/index.js",
  "src/games/bridge-toll/lesson-checks.js",
  "src/games/bridge-toll/rules.js",
  "src/games/centipede/ai.js",
  "src/games/centipede/content.js",
  "src/games/centipede/index.js",
  "src/games/centipede/lesson-checks.js",
  "src/games/centipede/rules.js",
  "src/games/chicken/ai.js",
  "src/games/chicken/content.js",
  "src/games/chicken/index.js",
  "src/games/chicken/lesson-checks.js",
  "src/games/chicken/rules.js",
  "src/games/commons/ai.js",
  "src/games/commons/content.js",
  "src/games/commons/index.js",
  "src/games/commons/lesson-checks.js",
  "src/games/commons/rules.js",
  "src/games/design-the-contract/ai.js",
  "src/games/design-the-contract/content.js",
  "src/games/design-the-contract/index.js",
  "src/games/design-the-contract/lesson-checks.js",
  "src/games/design-the-contract/rules.js",
  "src/games/dollar-auction/ai.js",
  "src/games/dollar-auction/content.js",
  "src/games/dollar-auction/index.js",
  "src/games/dollar-auction/lesson-checks.js",
  "src/games/dollar-auction/rules.js",
  "src/games/equilibria.js",
  "src/games/focal-points/ai.js",
  "src/games/focal-points/bank.js",
  "src/games/focal-points/content.js",
  "src/games/focal-points/index.js",
  "src/games/focal-points/lesson-checks.js",
  "src/games/focal-points/rules.js",
  "src/games/for-life.js",
  "src/games/hotelling/ai.js",
  "src/games/hotelling/calc.js",
  "src/games/hotelling/content.js",
  "src/games/hotelling/index.js",
  "src/games/hotelling/lesson-checks.js",
  "src/games/hotelling/rules.js",
  "src/games/oasis-auction/ai.js",
  "src/games/oasis-auction/content.js",
  "src/games/oasis-auction/index.js",
  "src/games/oasis-auction/lesson-checks.js",
  "src/games/oasis-auction/rules.js",
  "src/games/penalty-kicks/ai.js",
  "src/games/penalty-kicks/content.js",
  "src/games/penalty-kicks/index.js",
  "src/games/penalty-kicks/lesson-checks.js",
  "src/games/penalty-kicks/rules.js",
  "src/games/previews.js",
  "src/games/prisoners-dilemma/ai.js",
  "src/games/prisoners-dilemma/content.js",
  "src/games/prisoners-dilemma/index.js",
  "src/games/prisoners-dilemma/lesson-checks.js",
  "src/games/prisoners-dilemma/rules.js",
  "src/games/reveals.js",
  "src/games/rubinstein-bargaining/ai.js",
  "src/games/rubinstein-bargaining/content.js",
  "src/games/rubinstein-bargaining/index.js",
  "src/games/rubinstein-bargaining/lesson-checks.js",
  "src/games/rubinstein-bargaining/rules.js",
  "src/games/shared.js",
  "src/games/stag-hunt/ai.js",
  "src/games/stag-hunt/content.js",
  "src/games/stag-hunt/index.js",
  "src/games/stag-hunt/lesson-checks.js",
  "src/games/stag-hunt/rules.js",
  "src/games/trade-dont-split/ai.js",
  "src/games/trade-dont-split/content.js",
  "src/games/trade-dont-split/index.js",
  "src/games/trade-dont-split/lesson-checks.js",
  "src/games/trade-dont-split/rules.js",
  "src/games/ultimatum/ai.js",
  "src/games/ultimatum/content.js",
  "src/games/ultimatum/index.js",
  "src/games/ultimatum/lesson-checks.js",
  "src/games/ultimatum/rules.js",
  "src/games/winners-curse/ai.js",
  "src/games/winners-curse/content.js",
  "src/games/winners-curse/index.js",
  "src/games/winners-curse/lesson-checks.js",
  "src/games/winners-curse/rules.js",
  "src/lib/rng.js",
  "src/lib/util.js",
  "src/strings/en.js",
  "styles.css"
];

const MATCH = { ignoreSearch: true, ignoreVary: true };

// Save one file, trying again once if the network drops mid-way.
async function saveOne(cache, url) {
  for (let i = 0; i < 2; i++) {
    try {
      const res = await fetch(new Request(url, { cache: 'reload' }));
      if (res.ok) { await cache.put(url, await clean(res)); return true; }
    } catch { /* try again */ }
  }
  return false;
}

// A response that came through a redirect can't answer a page load, so keep a plain copy.
async function clean(res) {
  if (!res.redirected) return res;
  const body = await res.blob();
  return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
}

self.addEventListener('install', (event) => {
  // Save every app file before this version can take over, so the app opens offline.
  // Install in the background and wait; the app shows "An update is ready".
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const ok = await Promise.all(ASSETS.map((u) => saveOne(cache, u)));
    if (ok.includes(false)) throw new Error('Some app files could not be saved');
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('gtt-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  const d = event.data || {};
  if (d.type === 'SKIP_WAITING') self.skipWaiting();
  // Settings asks how much of the app is saved for offline use.
  if (d.type === 'OFFLINE_STATUS' && event.ports && event.ports[0]) {
    caches.open(CACHE).then(async (c) => {
      let saved = 0;
      for (const u of ASSETS) if (await c.match(u, MATCH)) saved++;
      event.ports[0].postMessage({ saved, total: ASSETS.length });
    });
  }
});

async function appShell() {
  const c = await caches.open(CACHE);
  return (await c.match('./', MATCH)) || (await c.match('index.html', MATCH)) || (await caches.match('./', MATCH)) || (await caches.match('index.html', MATCH));
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const hit = (await (await caches.open(CACHE)).match(req, MATCH)) || (await caches.match(req, MATCH));
    if (hit) return req.mode === 'navigate' ? clean(hit) : hit;
    // Any page address inside the app's scope opens the app (no deep links).
    if (req.mode === 'navigate') {
      const shell = await appShell();
      if (shell) return clean(shell);
    }
    try {
      const res = await fetch(req);
      // Keep a copy of any app file fetched online, so a missed file is saved next time.
      if (res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    } catch (err) {
      const shell = req.mode === 'navigate' ? await appShell() : null;
      if (shell) return clean(shell);
      throw err;
    }
  })());
});
