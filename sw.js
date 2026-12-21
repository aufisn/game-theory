// Service worker: cache-first for every app file, so the app works offline
// after the first successful load (01-app-wide.md, section 13).
const VERSION = '1.0.0';
const BUILD = '27e11d5f4c';
const CACHE = `gtt-${VERSION}-${BUILD}`;
const ASSETS = [
  "./",
  "boot.js",
  "icons/icon-192-v2.png",
  "icons/icon-512-v2.png",
  "icons/icon-maskable-512-v2.png",
  "index.html",
  "manifest.webmanifest",
  "src/app/engine.js",
  "src/app/lessons.js",
  "src/app/main.js",
  "src/app/play.js",
  "src/app/registry.js",
  "src/app/reveal.js",
  "src/app/storage.js",
  "src/app/ui.js",
  "src/games/art.js",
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

self.addEventListener('install', (event) => {
  // Install in the background and wait; the app shows "An update is ready".
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))));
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
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      // Any page address inside the app's scope opens the app (no deep links).
      if (req.mode === 'navigate') return caches.match('./index.html').then((r) => r || fetch(req));
      return fetch(req);
    }),
  );
});
