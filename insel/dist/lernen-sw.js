// Lernen: offline lernen. Erst Netz, sonst Zwischenspeicher.
const NAME = 'lernen-1796628164593';
self.addEventListener('install', (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(['lernen.html', 'lernen.webmanifest', 'lernen-pwa/icon-192.png']))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('lernen-') && n !== NAME).map((n) => caches.delete(n))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => { if (e.request.method !== 'GET') return; e.respondWith(fetch(e.request).then((r) => { const k = r.clone(); caches.open(NAME).then((c) => c.put(e.request, k)); return r; }).catch(() => caches.match(e.request))); });
