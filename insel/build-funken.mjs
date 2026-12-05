// Build: Funkenreich (src/funken) → dist/funken.html (eine Datei; Atlas als data-URL, Schrift eingebettet).
// Aufruf: node build-funken.mjs   (UNMIN=1 für lesbaren Code)
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { baueKurspaket } from './tools/funken/kurspaket-bau.mjs';

const root = dirname(fileURLToPath(import.meta.url));
// LPC-Grafik (src/funken/lpc): alle PNG als data-URL im virtuellen Modul 'lpc-bilder' ({ 'figuren/body/…/walk': url, … }), dazu der Dank-Text
const LPC = join(root, 'src/funken/lpc');
const lpcPlugin = { name: 'lpc-bilder', setup(b) {
  b.onResolve({ filter: /^lpc-bilder$/ }, () => ({ path: 'lpc-bilder', namespace: 'lpc' }));
  b.onLoad({ filter: /.*/, namespace: 'lpc' }, () => {
    const B = {};
    const lauf = (d) => { for (const f of readdirSync(d)) { const q = join(d, f); if (statSync(q).isDirectory()) lauf(q); else if (f.endsWith('.png')) B[relative(LPC, q).replace(/\\/g, '/').replace(/\.png$/, '')] = 'data:image/png;base64,' + readFileSync(q).toString('base64'); } };
    lauf(LPC);
    return { contents: 'export const BILDER = ' + JSON.stringify(B) + ';\nexport const DANK = ' + JSON.stringify(readFileSync(join(LPC, 'DANK.md'), 'utf8')) + ';', loader: 'js' };
  });
} };
const result = await build({
  plugins: [lpcPlugin],
  entryPoints: [join(root, 'src/funken/main.js')],
  bundle: true, format: 'iife', minify: !process.env.UNMIN, target: ['es2019', 'safari14.1'], write: false, legalComments: 'none',
  loader: { '.png': 'dataurl', '.json': 'json' },
  logLevel: 'warning',
});
const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync(join(root, 'src/funken/stil.css'), 'utf8').replace(/url\((["']?)fonts\/([\w.-]+\.woff2)\1\)/g, (m, q, file) => {
  const p = join(root, 'src/ui/fonts', file);
  return existsSync(p) ? `url(data:font/woff2;base64,${readFileSync(p).toString('base64')})` : m;
});
const html = readFileSync(join(root, 'src/funken/shell.html'), 'utf8').replace('/*__STYLE__*/', () => css).replace('/*__SCRIPT__*/', () => js);
mkdirSync(join(root, 'dist'), { recursive: true });
const out = process.env.FUNKEN_OUT || join(root, 'dist/funken.html');
writeFileSync(out, html);
console.log(out.replace(root + '/', ''), (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MB');
// Unterricht: Kurs-Paket als eigene Datei neben funken.html (wird erst beim ersten Kurs geladen)
const kp = await baueKurspaket(dirname(out));
console.log(kp.datei.replace(root + '/', ''), kp.mb.toFixed(2) + ' MB');

// App (PWA): Manifest, Service Worker (zwischenspeichern für offline) und Symbole neben funken.html. Wirkt nur über http(s).
import { deflateSync } from 'node:zlib';
function png(n) {   // einfaches Symbol: dunkler Grund, goldener Funke
  const roh = Buffer.alloc((n * 4 + 1) * n);
  for (let y = 0; y < n; y++) {
    roh[y * (n * 4 + 1)] = 0;
    for (let x = 0; x < n; x++) {
      const dx = Math.abs(x - n / 2) / n, dy = Math.abs(y - n / 2) / n, r = Math.hypot(dx, dy), stern = dx + dy < 0.3 && dx * dy < 0.004 + (0.3 - dx - dy) * 0.02;
      const o = y * (n * 4 + 1) + 1 + x * 4, glanz = Math.max(0, 1 - r * 2.2);
      const c = stern ? [255, 214, 90] : [Math.round(30 + 90 * glanz), Math.round(22 + 50 * glanz), Math.round(60 + 80 * glanz)];
      roh[o] = c[0]; roh[o + 1] = c[1]; roh[o + 2] = c[2]; roh[o + 3] = 255;
    }
  }
  const crcT = []; for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcT[i] = c >>> 0; }
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const stueck = (typ, daten) => { const l = Buffer.alloc(4); l.writeUInt32BE(daten.length); const t = Buffer.concat([Buffer.from(typ), daten]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(t)); return Buffer.concat([l, t, c]); };
  const kopf = Buffer.alloc(13); kopf.writeUInt32BE(n, 0); kopf.writeUInt32BE(n, 4); kopf[8] = 8; kopf[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), stueck('IHDR', kopf), stueck('IDAT', deflateSync(roh)), stueck('IEND', Buffer.alloc(0))]);
}
const ziel = dirname(out);
mkdirSync(join(ziel, 'funken-pwa'), { recursive: true });
for (const n of [180, 192, 512]) writeFileSync(join(ziel, 'funken-pwa/icon-' + n + '.png'), png(n));
writeFileSync(join(ziel, 'funken.webmanifest'), JSON.stringify({ name: 'Funkenreich', short_name: 'Funkenreich', lang: 'de', start_url: 'funken.html', scope: './', display: 'fullscreen', orientation: 'landscape', background_color: '#191433', theme_color: '#191433',
  icons: [{ src: 'funken-pwa/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'funken-pwa/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'funken-pwa/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 2));
writeFileSync(join(ziel, 'funken-sw.js'), `// Funkenreich: offline spielen. Erst Netz, sonst Zwischenspeicher.
const NAME = 'funken-${Date.now()}';
self.addEventListener('install', (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(['funken.html', 'funken.webmanifest', 'funken-pwa/icon-192.png', 'funken-kurse.js']))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('funken-') && n !== NAME).map((n) => caches.delete(n))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => { if (e.request.method !== 'GET') return; e.respondWith(fetch(e.request).then((r) => { const k = r.clone(); caches.open(NAME).then((c) => c.put(e.request, k)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
`);
