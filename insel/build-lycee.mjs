// Build: Lycée-Simulator (src/lycee) → dist/lycee.html (eine Datei, Modelle und Schrift eingebettet).
// Aufruf: node build-lycee.mjs
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { i18nPlugin, woerterbuch, uebersetzeCss } from './tools/i18n/einsetzen.mjs';
import { mitErsatz } from './tools/css-alt.mjs';

const root = dirname(fileURLToPath(import.meta.url));
// Sprache (Auftrag 30.11.2026): LYCEE_SPRACHE=fr → dist/lycee-fr.html (Texte aus tools/i18n/fr.json), en → lycee-en.html
const SPRACHE = process.env.LYCEE_SPRACHE || 'de';
const statistik = { dateien: 0, texte: 0 };
const result = await build({
  entryPoints: [join(root, 'src/lycee/main.js')],
  bundle: true, format: 'iife', minify: !process.env.UNMIN, target: ['es2019', 'safari14.1'], write: false, legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"', __LYCEE_SPRACHE__: JSON.stringify(SPRACHE) },
  plugins: SPRACHE === 'de' ? [] : [i18nPlugin(SPRACHE, statistik)],
  loader: { '.glb': 'binary', '.wav': 'binary', '.ogg': 'binary', '.webp': 'dataurl' },
  logLevel: 'warning',
});
const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const kursCss = existsSync(join(root, 'src/lycee/kurs/kurs.css')) ? '\n' + readFileSync(join(root, 'src/lycee/kurs/kurs.css'), 'utf8') : '';   // Kurs-Aktivitäten (REAL TALK)
const css = (readFileSync(join(root, 'src/lycee/stil.css'), 'utf8') + kursCss).replace(/url\((["']?)fonts\/([\w.-]+\.woff2)\1\)/g, (m, q, file) => {
  const p = join(root, 'src/ui/fonts', file);
  return existsSync(p) ? `url(data:font/woff2;base64,${readFileSync(p).toString('base64')})` : m;
});
const cssSprache = mitErsatz(SPRACHE === 'de' ? css : uebersetzeCss(css, woerterbuch(SPRACHE)));
// shell.html: die drei Texte des Hinweises „Neue Version“
const shell = SPRACHE === 'de' ? readFileSync(join(root, 'src/lycee/shell.html'), 'utf8') : ['Neue Version ist da. Dein Spielstand bleibt.', 'Neu starten', 'Später'].reduce((h, t) => h.split("'" + t + "'").join("'" + (woerterbuch(SPRACHE)[t] || t).replace(/'/g, '\\\'') + "'").split('>' + t + '<').join('>' + (woerterbuch(SPRACHE)[t] || t) + '<'), readFileSync(join(root, 'src/lycee/shell.html'), 'utf8'));
const html = shell.replace('<html lang="de">', '<html lang="' + SPRACHE + '">').replace("l.href = 'lycee.webmanifest'", "l.href = '" + (SPRACHE === 'de' ? 'lycee' : 'lycee-' + SPRACHE) + ".webmanifest'").replace('/*__STYLE__*/', () => cssSprache).replace('/*__SCRIPT__*/', () => js);
mkdirSync(join(root, 'dist'), { recursive: true });
const out = process.env.LYCEE_OUT || join(root, SPRACHE === 'de' ? 'dist/lycee.html' : 'dist/lycee-' + SPRACHE + '.html');
writeFileSync(out, html);
if (SPRACHE !== 'de') { console.log(out.replace(root + '/', ''), (Buffer.byteLength(html) / 1048576).toFixed(1) + ' MB · ' + statistik.texte + ' Texte übersetzt in ' + statistik.dateien + ' Dateien'); process.exit(0); }   // App-Dateien (PWA) nur mit der deutschen Fassung
// iPad-App (PWA): Manifest, Service Worker und Symbole neben lycee.html. Wirken nur, wenn die Seite über http(s) läuft.
const ziel = dirname(out), pwa = join(root, 'src/lycee/pwa');
mkdirSync(join(ziel, 'lycee-pwa'), { recursive: true });
for (const n of [180, 192, 512]) copyFileSync(join(pwa, `icon-${n}.png`), join(ziel, `lycee-pwa/icon-${n}.png`));
copyFileSync(join(pwa, 'sw.js'), join(ziel, 'lycee-sw.js'));
// je Sprache ein Manifest (Start auf der richtigen Datei); die Sprach-Fassungen nutzen denselben Service Worker
for (const [sp, datei, name] of [['de', 'lycee', 'Annexe Junglinster'], ['fr', 'lycee-fr', 'Annexe Junglinster'], ['en', 'lycee-en', 'Annexe Junglinster']]) writeFileSync(join(ziel, datei + '.webmanifest'), JSON.stringify({
  name, short_name: 'Annexe', lang: sp, start_url: datei + '.html', scope: './', display: 'standalone',
  orientation: 'landscape', background_color: '#1b1830', theme_color: '#2d3d5c',
  icons: [{ src: 'lycee-pwa/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'lycee-pwa/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'lycee-pwa/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
}, null, 2));
console.log('dist/lycee.html', (Buffer.byteLength(html) / 1048576).toFixed(1) + ' MB');
