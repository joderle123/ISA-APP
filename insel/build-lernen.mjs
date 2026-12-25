// Build: Lern-App „Lernen – Kompass und Fächer“ (src/lernen) → dist/lernen.html (eine Datei, Kurse und Schrift eingebettet)
// plus App-Dateien (lernen.webmanifest, lernen-sw.js, lernen-pwa/). Aufruf: node build-lernen.mjs   (UNMIN=1 für lesbaren Code)
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import { mitErsatz } from './tools/css-alt.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const r = await build({
  entryPoints: [join(root, 'src/lernen/main.js')],
  bundle: true, format: 'iife', minify: !process.env.UNMIN, target: ['es2019', 'safari14.1'], write: false, legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'warning',
});
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = (readFileSync(join(root, 'src/lernen/stil.css'), 'utf8') + '\n' + readFileSync(join(root, 'src/lycee/kurs/kurs.css'), 'utf8'))
  .replace(/url\((["']?)fonts\/([\w.-]+\.woff2)\1\)/g, (m, q, file) => { const p = join(root, 'src/ui/fonts', file); return existsSync(p) ? `url(data:font/woff2;base64,${readFileSync(p).toString('base64')})` : m; });
const html = readFileSync(join(root, 'src/lernen/shell.html'), 'utf8').replace('/*__STYLE__*/', () => mitErsatz(css)).replace('/*__SCRIPT__*/', () => js);
const out = process.env.LERNEN_OUT || join(root, 'dist/lernen.html');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
console.log(out.replace(root + '/', ''), (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MB');

// App-Symbol: dunkler Kreis mit Kompassnadel (rot/weiß)
function png(n) {
  const roh = Buffer.alloc((n * 4 + 1) * n), c = n / 2;
  for (let y = 0; y < n; y++) {
    roh[y * (n * 4 + 1)] = 0;
    for (let x = 0; x < n; x++) {
      const dx = x - c, dy = y - c, r = Math.hypot(dx, dy) / c, o = y * (n * 4 + 1) + 1 + x * 4;
      let f = [18 + 40 * (1 - r), 22 + 30 * (1 - r), 52 + 70 * (1 - r)];
      if (r > 0.78 && r < 0.86) f = [111, 99, 224];
      const ax = Math.abs(dx) / c, ny = dy / c;   // Nadel: Raute, oben rot, unten weiß
      if (ax < 0.16 * (1 - Math.abs(ny) / 0.62) && Math.abs(ny) < 0.62) f = ny < 0 ? [255, 93, 115] : [244, 246, 251];
      if (r < 0.07) f = [255, 209, 102];
      roh[o] = f[0]; roh[o + 1] = f[1]; roh[o + 2] = f[2]; roh[o + 3] = 255;
    }
  }
  const crcT = []; for (let i = 0; i < 256; i++) { let k = i; for (let j = 0; j < 8; j++) k = k & 1 ? 0xedb88320 ^ (k >>> 1) : k >>> 1; crcT[i] = k >>> 0; }
  const crc = (b) => { let k = 0xffffffff; for (const x of b) k = crcT[(k ^ x) & 255] ^ (k >>> 8); return (k ^ 0xffffffff) >>> 0; };
  const stueck = (typ, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const t = Buffer.concat([Buffer.from(typ), d]); const cc = Buffer.alloc(4); cc.writeUInt32BE(crc(t)); return Buffer.concat([l, t, cc]); };
  const kopf = Buffer.alloc(13); kopf.writeUInt32BE(n, 0); kopf.writeUInt32BE(n, 4); kopf[8] = 8; kopf[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), stueck('IHDR', kopf), stueck('IDAT', deflateSync(roh)), stueck('IEND', Buffer.alloc(0))]);
}
const ziel = dirname(out);
mkdirSync(join(ziel, 'lernen-pwa'), { recursive: true });
for (const n of [180, 192, 512]) writeFileSync(join(ziel, 'lernen-pwa/icon-' + n + '.png'), png(n));
writeFileSync(join(ziel, 'lernen.webmanifest'), JSON.stringify({ name: 'Lernen – Kompass und Fächer', short_name: 'Lernen', lang: 'de', start_url: 'lernen.html', scope: './', display: 'standalone',
  background_color: '#0b0f1d', theme_color: '#0b0f1d',
  icons: [{ src: 'lernen-pwa/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'lernen-pwa/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'lernen-pwa/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 2));
writeFileSync(join(ziel, 'lernen-sw.js'), `// Lernen: offline lernen. Erst Netz, sonst Zwischenspeicher.
const NAME = 'lernen-${Date.now()}';
self.addEventListener('install', (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(['lernen.html', 'lernen.webmanifest', 'lernen-pwa/icon-192.png']))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('lernen-') && n !== NAME).map((n) => caches.delete(n))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => { if (e.request.method !== 'GET') return; e.respondWith(fetch(e.request).then((r) => { const k = r.clone(); caches.open(NAME).then((c) => c.put(e.request, k)); return r; }).catch(() => caches.match(e.request))); });
`);
