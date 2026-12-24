/* Service Worker «GymOtrYAd».
   Меняйте CACHE_NAME при каждом изменении списка PRECACHE, старые кэши удаляются при activate.
   localStorage с данными дневника Service Worker не трогает. */
const CACHE_NAME = 'gym-diary-1c0bca12d2';
const PRECACHE = ['/', '/index.html', '/vendor.js', '/app.1c0bca12d2.js', '/de.1527c4cb17.json', '/app.css', '/inter.css', '/Inter-Regular.woff', '/Inter-Medium.woff', '/Inter-SemiBold.woff', '/Inter-Bold.woff', '/Inter-ExtraBold.woff', '/privacy.html', '/terms.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/icon-maskable-192.png', '/icon-maskable-512.png'];

/* Раньше приложение брало React и Tailwind с CDN. Теперь они в проекте, список ниже оставлен на случай отката.
   true: кэшируются только эти перечисленные адреса и два хоста шрифтов Google, остальные сторонние запросы не трогаются.
   false: строго только свой origin (тогда офлайн работает, лишь если библиотеки лежат в проекте). */
const CACHE_PINNED_CDN = false; /* всё своё: React, стили и шрифты лежат в проекте */
const PINNED = [
  'https://cdn.tailwindcss.com/3.4.17',
  'https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js',
  'https://cdn.jsdelivr.net/npm/i18next@23.7.16/dist/umd/i18next.min.js',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap',
];
const PINNED_HOSTS = ['cdn.tailwindcss.com', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    /* по одному файлу: если какого-то нет на сервере, остальное всё равно кэшируется и приложение работает офлайн */
    await Promise.all(PRECACHE.map(u => cache.add(u).catch(() => {})));
    if (CACHE_PINNED_CDN) {
      await Promise.all(PINNED.map(async url => {
        try { await cache.put(url, await fetch(new Request(url, { mode: 'no-cors' }))); } catch (e) {}
      }));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(n => n !== CACHE_NAME).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

async function networkFirstNavigation(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const res = await fetch(request);
    if (res && res.ok) {
      const p = new URL(request.url).pathname;
      if (p === '/' || p === '/index.html') cache.put('/index.html', res.clone());
      else if (/\.html$/.test(p)) cache.put(p, res.clone());
      return res;
    }
    return (await cache.match(request)) || (await cache.match('/index.html')) || (await cache.match('/')) || res;
  } catch (e) {
    return (await cache.match(request)) || (await cache.match('/index.html')) || (await cache.match('/')) || Response.error();
  }
}

async function staleWhileRevalidate(event) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(event.request);
  const update = fetch(event.request).then(res => {
    if (res && (res.ok || res.type === 'opaque')) cache.put(event.request, res.clone());
    return res;
  }).catch(() => null);
  if (cached) { event.waitUntil(update); return cached; }
  return (await update) || Response.error();
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin && url.pathname.indexOf('/_vercel/') === 0) return; /* статистика идёт мимо кэша */
  if (req.mode === 'navigate') { event.respondWith(networkFirstNavigation(req)); return; }
  if (url.origin === self.location.origin) { event.respondWith(staleWhileRevalidate(event)); return; }
  if (CACHE_PINNED_CDN && PINNED_HOSTS.indexOf(url.hostname) !== -1) { event.respondWith(staleWhileRevalidate(event)); return; }
});
