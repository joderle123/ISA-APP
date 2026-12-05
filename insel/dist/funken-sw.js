// Funkenreich: offline spielen. Erst Netz, sonst Zwischenspeicher.
const NAME = 'funken-1796468443916';
self.addEventListener('install', (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(['funken.html', 'funken.webmanifest', 'funken-pwa/icon-192.png', 'funken-kurse.js']))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('funken-') && n !== NAME).map((n) => caches.delete(n))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => { if (e.request.method !== 'GET') return; e.respondWith(fetch(e.request).then((r) => { const k = r.clone(); caches.open(NAME).then((c) => c.put(e.request, k)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
