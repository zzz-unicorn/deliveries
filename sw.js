// Page version 2026.12.31-1157
// Keeps the driver page on the phone: opens from the phone's copy at once, and fetches any new version for next time.
// Only this page's own files are kept. Runs, deliveries and photos never go through here.
var NAME = 'driver-page';
var FILES = ['./', 'manifest.json', 'icon-180.png', 'icon-192.png', 'read-qr.js'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(NAME).then(function (c) { return Promise.all(FILES.map(function (f) { return fetch(f, { cache: 'no-cache' }).then(function (r) { if (r.ok) return c.put(f, r); }).catch(function () {}); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin || /version\.json$|\.(pmtiles|bin)$/.test(u.pathname)) return;   // version.json always comes fresh
  var key = e.request.mode === 'navigate' ? (/sydney-map\.html$/.test(u.pathname) ? 'sydney-map.html' : './') : e.request;
  var fresh = fetch(u.href.split('#')[0], { cache: 'no-cache' }).then(function (r) {
    if (r.ok) { var copy = r.clone(); return caches.open(NAME).then(function (c) { return c.put(key, copy); }).then(function () { return r; }); }
    return r;
  });
  e.waitUntil(fresh.catch(function () {}));
  e.respondWith(caches.open(NAME).then(function (c) { return c.match(key); }).then(function (hit) { return hit || fresh; }));
});
