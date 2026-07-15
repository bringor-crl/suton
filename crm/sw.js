/* Suton CRM — service worker: оффлайн-работа кабинета */
var CACHE = 'suton-crm-v1';
var CORE = ['/crm/', '/crm/index.html', '/crm/manifest.webmanifest', '/assets/img/favicon.svg'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* Стратегия: сеть → кэш (свежесть важнее), при офлайне — кэш.
   Шрифты и статика — кэш → сеть (быстрее). */
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;

  if (url.origin === location.origin && (url.pathname === '/crm/' || url.pathname === '/crm/index.html')) {
    e.respondWith(
      fetch(e.request).then(function (r) {
        if (r.ok) {
          var copy = r.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return r;
      }).catch(function () { return caches.match(e.request); })
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then(function (hit) {
      return hit || fetch(e.request).then(function (r) {
        if (r.ok && (url.origin === location.origin || url.hostname.indexOf('fonts.') === 0 || url.hostname.indexOf('gstatic') !== -1)) {
          var copy = r.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return r;
      });
    })
  );
});
