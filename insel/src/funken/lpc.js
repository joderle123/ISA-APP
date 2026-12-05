// Funkenreich: LPC-Grafik zur Laufzeit. Bilder (eingebettet über das Bau-Modul 'lpc-bilder'), Figuren aus Ebenen,
// Gelände mit weichen Rändern (Ecken-Methode), Stücke (Bäume, Gebäude …), Effekt-Animationen und animierte LPC-Monster.
// Austausch der Grafik: nur dieses Modul und lpc/teile.js kennen Pfade; das Spiel ruft zeichneHeld/…-Funktionen im Renderer.
import { BILDER, DANK } from 'lpc-bilder';
import FX from './lpc/fx.json';
import { baueFigur, zeichneFigur, faerbe } from './lpc/figur.js';
import { zeichneSchicht, BLOECKE } from './lpc/gelaende.js';
import { ATLANTEN, BODEN, STUECKE, LPC_MONSTER, koerper, ausruestung, LEUTE, FRISUREN, HAAR, HAUT } from './lpc/teile.js';

export { DANK, STUECKE, LPC_MONSTER, FRISUREN, HAAR, HAUT, FX };
const IMG = {};
export const lpcBild = (p) => IMG[p] || null;
export function ladeLpc(fortschritt) {
  const namen = Object.keys(BILDER); let fertig = 0;
  return Promise.all(namen.map((n) => new Promise((ok) => {
    const im = new Image();
    im.onload = () => { IMG[n] = im; fertig++; if (fortschritt) fortschritt(fertig / namen.length); ok(); };
    im.onerror = () => { fertig++; ok(); };
    im.src = BILDER[n];
  }))).then(() => { for (const a in ATLANTEN) IMG['@' + a] = IMG[ATLANTEN[a].replace(/\.png$/, '')]; });
}
const atlas = (a) => IMG['@' + a];

// ---------- Figuren ----------
const farbCache = {};
function ebene(e) {
  if (e.gross) { const g = {}; for (const a in e.gross) { const im = IMG['figuren/' + e.gross[a]]; if (im) g[a] = im; } return { z: e.z, gross: g }; }
  return { z: e.z, bild: (anim) => {
    const k = 'figuren/' + e.p + '/' + anim, im = IMG[k]; if (!im) return null;
    if (!e.ton) return im;
    const key = k + JSON.stringify(e.ton); return farbCache[key] || (farbCache[key] = faerbe(im, e.ton));
  } };
}
const figCache = {};
// aussehen: { g: 'm'|'w', haut, haar, frisur } · klasse · stufe 1–3 · extra (Ebenen statt Ausrüstung, z. B. LEUTE)
export function figur(aussehen, klasse, stufe, extra) {
  const key = [aussehen.g, aussehen.haut, aussehen.haar, aussehen.frisur, klasse, stufe, extra ? 'x' : ''].join('|');
  let f = figCache[key];
  if (!f) { f = figCache[key] = baueFigur(koerper(aussehen.g, aussehen.haut, aussehen.haar, aussehen.frisur).concat(extra || ausruestung(klasse, stufe, aussehen.g)).map(ebene)); }
  return f;
}
export function leuteFigur(rolle) { const L = LEUTE[rolle]; return L ? figur({ g: L.g, haut: L.haut, haar: L.haar, frisur: L.frisur }, rolle, 0, L.teile) : null; }
export { zeichneFigur };

// ---------- Gelände: ein Kartenstück (CH × CH Kacheln, 32 px) ----------
export function zeichneGelaende(x, k, bx, by, bw, bh) {
  const B1 = k.b + 1;
  const grund = k.lpc.grund;
  zeichneSchicht(x, { gelaende: atlas('gelaende') }, grund, bw, bh, () => true, { seed: bx * 31 + by * 17 + 1 });
  for (const name of k.lpc.reihe) {
    const e = k.lpc.ecken[name]; if (!e) continue;
    zeichneSchicht(x, { gelaende: atlas('gelaende') }, name, bw, bh, (i, j) => e[(by + j) * B1 + bx + i] === 1, { seed: bx * 7 + by * 13 + name.length });
  }
  for (const p of k.lpc.platten || []) {   // volle Bodenkacheln (Pflaster) ohne weiche Ränder
    if (p.x < bx || p.y < by || p.x >= bx + bw || p.y >= by + bh) continue;
    const v = BODEN[p.art][(p.x * 7 + p.y * 3) % BODEN[p.art].length];
    x.drawImage(atlas(v[0]), v[1] * 32, v[2] * 32, 32, 32, (p.x - bx) * 32, (p.y - by) * 32, 32, 32);
  }
}
// Stück zeichnen: x, y = linke obere Ecke in Bildpunkten, s = Maßstab
export function zeichneStueck(ctx, name, x, y, s) {
  const st = STUECKE[name]; if (!st) return;
  const [a, sx, sy, w, h] = st.a, im = atlas(a); if (!im) return;
  ctx.drawImage(im, sx * 32, sy * 32, w * 32, h * 32, x, y, w * 32 * s, h * 32 * s);
}

// ---------- Effekte ----------
// name aus fx.json; x, y Mitte in Bildpunkten; p = 0..1 Fortschritt; w = Winkel; s = Maßstab
export function zeichneFx(ctx, name, x, y, p, w, s) {
  const d = FX[name], im = IMG['fx/' + name]; if (!d || !im) return;
  const f = Math.min(d.n - 1, Math.floor(p * d.n));
  let reihe = 0, dreh = w || 0;
  if (d.reihen === 8) { reihe = ((Math.round(((w || 0) + Math.PI) / (Math.PI / 4)) % 8) + 8) % 8; dreh = 0; }
  ctx.save(); ctx.translate(x, y); if (dreh) ctx.rotate(dreh);
  ctx.drawImage(im, f * d.w, reihe * d.h, d.w, d.h, -d.w * s / 2, -d.h * s / 2, d.w * s, d.h * s);
  ctx.restore();
}

// ---------- LPC-Monster ----------
// richtung 0 oben, 1 links, 2 unten, 3 rechts · x, y = Fußpunkt in Bildpunkten
export function zeichneLpcMonster(ctx, art, richtung, frame, x, y, s) {
  const m = LPC_MONSTER[art], im = m && IMG['monster/' + m.bild]; if (!im) return false;
  const f = frame % m.n, r = Math.min(m.reihen - 1, richtung);
  ctx.drawImage(im, f * m.w, r * m.h, m.w, m.h, Math.round(x - m.w * s / 2), Math.round(y - m.h * s * 0.92), m.w * s, m.h * s);
  return true;
}
export function lpcMonsterBild(art) { const m = LPC_MONSTER[art]; return m ? { im: IMG['monster/' + m.bild], m } : null; }
export { BLOECKE };
