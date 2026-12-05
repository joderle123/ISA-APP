// Funkenreich: packt freie Effekt-Animationen in Streifen (ein Bild je Effekt, Rahmen nebeneinander; 8-Richtungs-Geschosse: 8 Reihen).
//   node tools/funken/fx.mjs <Ordner mit den entpackten Effekt-Paketen>
// Ergebnis: src/funken/lpc/fx/<name>.png und src/funken/lpc/fx.json { name: { n, w, h, reihen, lizenz, autor } }.
// Quellen (OpenGameArt.org): siehe Feld „quelle“ unten und src/funken/lpc/DANK.md.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/node22/lib/node_modules/playwright');
const HIER = dirname(fileURLToPath(import.meta.url));
const Q = process.argv[2];
if (!Q || !existsSync(Q)) { console.error('Ordner mit den Effekt-Paketen angeben.'); process.exit(1); }
const ZIEL = join(HIER, '..', '..', 'src', 'funken', 'lpc', 'fx');
mkdirSync(ZIEL, { recursive: true });

const CC0_MIKO = { lizenz: 'CC0', autor: 'Mikodrak', quelle: 'https://opengameart.org/content/2d-spell-effects' };
const CC0_SP = { lizenz: 'CC0', autor: 'Lucid Design (para)', quelle: 'https://opengameart.org/content/5x-special-effects-2d' };
const CC0_STAR = { lizenz: 'CC0', autor: 'StarsteelGaming', quelle: 'https://opengameart.org/content/spell-effects-by-starsteelgaming' };
const CC0_SLASH = { lizenz: 'CC0', autor: 'Fumiko', quelle: 'https://opengameart.org/content/high-resolution-slash-effects' };
const CB = (seite) => ({ lizenz: 'CC-BY 3.0', autor: 'Clint Bellanger', quelle: 'https://opengameart.org/content/' + seite });
const zahl = (s) => +(s.match(/(\d+)(?!.*\d)/) || [0, 0])[1];
const ordner = (o, vorsilbe = '') => readdirSync(join(Q, o)).filter((f) => f.endsWith('.png') && f.startsWith(vorsilbe)).sort((a, b) => zahl(a) - zahl(b)).map((f) => join(Q, o, f));
// [name, { dateien | bild+raster }, mal, info]
const FX = [
  ['flammenhieb', { dateien: ordner('FX/fx2_swordFire') }, 0.55, CC0_MIKO],
  ['feuerball', { dateien: ordner('FX/fx3_fireBall') }, 0.55, CC0_MIKO],
  ['feuerkreis', { dateien: ordner('FX/fx4_sign_of_fire') }, 0.6, CC0_MIKO],
  ['feuerschere', { dateien: ordner('FX/fx5_fire_scissors') }, 0.6, CC0_MIKO],
  ['feuerschlund', { dateien: ordner('FX/fx6_eaterFire') }, 0.6, CC0_MIKO],
  ['energie', { dateien: ordner('FX/fx7_energyBall') }, 0.8, CC0_MIKO],
  ['blitzkugel', { dateien: ordner('FX/fx8_lighteningBall') }, 1, CC0_MIKO],
  ['lichtsaeule', { dateien: ordner('FX/fx1_blue_topEffect') }, 0.6, CC0_MIKO],
  ['rauch', { dateien: ordner('FX/fx10_blackExplosion') }, 1, CC0_MIKO],
  ['regen', { dateien: ordner('FX/fx9_rainOnGround') }, 1, CC0_MIKO],
  ['funken', { dateien: ordner('2d-special-effects/sparks_effect') }, 1, CC0_SP],
  ['glanz', { dateien: ordner('2d-special-effects/light_glow_effect') }, 1, CC0_SP],
  ['magie', { dateien: ordner('2d-special-effects/magic_effect') }, 1.5, CC0_SP],
  ['magie2', { dateien: ordner('2d-special-effects/magic_effect_2') }, 1.5, CC0_SP],
  ['gift', { dateien: ordner('2d-special-effects/green_effect') }, 1.5, CC0_SP],
  ['feuerpfeil', { dateien: ordner('Spell_Effects', 'Fireball') }, 1, CC0_STAR],
  ['eisspeer', { dateien: ordner('Spell_Effects', 'Icespear') }, 1, CC0_STAR],
  ['donnerkugel', { dateien: ordner('Spell_Effects', 'Thundersphere') }, 1, CC0_STAR],
  ['hieb', { dateien: [join(Q, 'High_res_slashes_1/High res slashes/Jab/Jab Sheet.png')] }, 0.22, CC0_SLASH],
  ['sprunghieb', { dateien: [join(Q, 'High_res_slashes_1/High res slashes/Leap/Leap Sheet.png')] }, 0.22, CC0_SLASH],
  ['heilung', { bild: join(Q, 'heal.png'), raster: [6, 1, 64, 64] }, 1, CB('heal-spell')],
  ['eisblock', { bild: join(Q, 'freeze.png'), raster: [4, 3, 64, 64] }, 1, CB('freeze-spell')],
  ['eiszapfen', { bild: join(Q, 'icicle.png'), raster: [8, 8, 64, 64], reihen: 8 }, 1, CB('icicle-spell')],
  ['feuerkugel', { bild: join(Q, 'fireball_0.png'), raster: [8, 8, 64, 64], reihen: 8 }, 1, CB('fireball-spell')],
  ['explosion', { bild: join(Q, 'explosion.png'), raster: [3, 4, 256, 128] }, 0.55, CB('fire-spell-explosion')],
  ['erdstacheln', { dateien: ordner('earthspikes/earthspikes') }, 0.5, { lizenz: 'CC-BY 3.0', autor: 'bart', quelle: 'https://opengameart.org/content/earthspike-spell-animation' }],
];

const url = (p) => 'data:image/png;base64,' + readFileSync(p).toString('base64');
const b = await chromium.launch(); const s = await b.newPage();
const meta = {};
for (const [name, q, mal, info] of FX) {
  const daten = await s.evaluate(async ({ q, mal }) => {
    const lade = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; };
    let rahmen = []; let reihen = q.reihen || 1;
    if (q.dateien) for (const u of q.dateien) { const i = await lade(u); rahmen.push([i, 0, 0, i.width, i.height]); }
    else { const i = await lade(q.bild); const [sp, zl, w, h] = q.raster; for (let r = 0; r < zl; r++) for (let c = 0; c < sp; c++) rahmen.push([i, c * w, r * h, w, h]); }
    const w0 = Math.max(...rahmen.map((r) => r[3])), h0 = Math.max(...rahmen.map((r) => r[4]));
    const w = Math.round(w0 * mal), h = Math.round(h0 * mal), n = rahmen.length / reihen;
    const c = document.createElement('canvas'); c.width = w * n; c.height = h * reihen; const x = c.getContext('2d');
    x.imageSmoothingEnabled = mal < 1; x.imageSmoothingQuality = 'high';
    rahmen.forEach(([i, sx, sy, sw, sh], k) => { const col = k % n, row = Math.floor(k / n); x.drawImage(i, sx, sy, sw, sh, col * w + (w - sw * mal) / 2, row * h + (h - sh * mal) / 2, sw * mal, sh * mal); });
    return { png: c.toDataURL('image/png'), n, w, h, reihen };
  }, { q: { dateien: q.dateien && q.dateien.map(url), bild: q.bild && url(q.bild), raster: q.raster, reihen: q.reihen }, mal });
  writeFileSync(join(ZIEL, name + '.png'), Buffer.from(daten.png.split(',')[1], 'base64'));
  meta[name] = { n: daten.n, w: daten.w, h: daten.h, reihen: daten.reihen, lizenz: info.lizenz, autor: info.autor, quelle: info.quelle };
  console.log(name.padEnd(14), daten.n + ' × ' + daten.w + '×' + daten.h + (daten.reihen > 1 ? ' · ' + daten.reihen + ' Richtungen' : ''));
}
await b.close();
writeFileSync(join(ZIEL, '..', 'fx.json'), JSON.stringify(meta, null, 1));
