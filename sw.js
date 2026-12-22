// Bump this on every deploy so old cached files are cleared.
const CACHE_NAME = 'huntprep-v8';
const ASSETS = [
  '/hunt-prep-app/',
  '/hunt-prep-app/index.html',
  '/hunt-prep-app/manifest.json',
  '/hunt-prep-app/icon-192.png',
  '/hunt-prep-app/icon-512.png',
  '/hunt-prep-app/fonts/barlow-400.woff2',
  '/hunt-prep-app/fonts/barlow-500.woff2',
  '/hunt-prep-app/fonts/barlow-600.woff2',
  '/hunt-prep-app/fonts/barlow-400-italic.woff2',
  '/hunt-prep-app/fonts/barlow-condensed-600.woff2',
  '/hunt-prep-app/fonts/barlow-condensed-700.woff2',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // Pages: network first, so a new deploy shows up right away; cache is the offline fallback.
  if (req.mode === 'navigate' || req.destination === 'document') {
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put('/hunt-prep-app/index.html', copy));
          return res;
        })
        .catch(() => caches.match('/hunt-prep-app/index.html'))
    );
    return;
  }

  // Everything else: cache first, then network.
  event.respondWith(caches.match(req).then(cached => cached || fetch(req)));
});
