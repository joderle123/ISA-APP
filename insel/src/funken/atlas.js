// Funkenreich: Kachel-Atlas (32×32, 32 Spalten). Zeichnen, Silhouetten (weiß zum Aufblitzen, gold für Elite), Symbole für HTML.
import atlasDaten from './atlas.json';
import atlasUrl from './atlas.png';

export const BILD = atlasDaten.bild;
export const SP = atlasDaten.spalten;
export const K = atlasDaten.k;
export let atlasBild = null;
export const ATLAS_URL = atlasUrl;

export function ladeAtlas() {
  return new Promise((ok, fehler) => {
    const im = new Image();
    im.onload = () => { atlasBild = im; ok(im); };
    im.onerror = fehler;
    im.src = atlasUrl;
  });
}
export const nr = (name) => (BILD[name] == null ? -1 : BILD[name]);

// zeichnet Kachel (Name oder Nummer) in das Ziel-Rechteck
export function kachel(ctx, name, dx, dy, dw, dh) {
  const i = typeof name === 'number' ? name : BILD[name];
  if (i == null || i < 0 || !atlasBild) return;
  ctx.drawImage(atlasBild, (i % SP) * K, ((i / SP) | 0) * K, K, K, dx, dy, dw, dh === undefined ? dw : dh);
}

// einfarbige Silhouette einer Kachel (Zwischenspeicher)
const silCache = {};
export function silhouette(name, farbe) {
  const key = name + '|' + farbe;
  let c = silCache[key];
  if (c) return c;
  c = document.createElement('canvas'); c.width = K; c.height = K;
  const x = c.getContext('2d');
  kachel(x, name, 0, 0, K, K);
  x.globalCompositeOperation = 'source-in'; x.fillStyle = farbe; x.fillRect(0, 0, K, K);
  silCache[key] = c;
  return c;
}

// HTML-Symbol aus dem Atlas: <span class="ik" style="…">
export function ikon(name, px, extra) {
  const i = BILD[name];
  if (i == null) return '<span class="ik" style="width:' + px + 'px;height:' + px + 'px"></span>';
  const f = px / K;
  return '<span class="ik' + (extra ? ' ' + extra : '') + '" style="width:' + px + 'px;height:' + px + 'px;background-position:-' + ((i % SP) * K * f) + 'px -' + (((i / SP) | 0) * K * f) + 'px;background-size:' + (SP * K * f) + 'px auto"></span>';
}
