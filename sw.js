// Service worker: network-first, old caches cleared, data JSON never served from cache first.
const CACHE = 'kisufim-v15';
const CORE = [
  './',
  './index.html',
  './assets/style.css?v=3',
  './assets/app.js?v=3',
  './assets/week2.css?v=4',
  './assets/sched.css?v=1',
  './assets/detail.css?v=1',
  './assets/google.css?v=1',
  './assets/motion.css?v=1',
  './assets/series.css?v=1',
  './assets/covers.css?v=1',
  './assets/week2.js?v=4',
  './assets/sched.js?v=4',
  './assets/google.js?v=6',
  './assets/motion.js?v=1',
  './assets/detail.js?v=2',
  './assets/series.js?v=1',
  './assets/covers.js?v=1',
  './data/covers.json',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).catch(() => {}));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.includes('/data/')) {
    event.respondWith(fetch(req).catch(() => caches.match(req)));
    return;
  }
  event.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
