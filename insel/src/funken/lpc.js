// Funkenreich: LPC-Grafik zur Laufzeit. Bilder (eingebettet über das Bau-Modul 'lpc-bilder'), Figuren aus Ebenen,
// Gelände mit weichen Rändern (Ecken-Methode), Stücke (Bäume, Gebäude …), Effekt-Animationen und animierte LPC-Monster.
// Austausch der Grafik: nur dieses Modul und lpc/teile.js kennen Pfade; das Spiel ruft zeichneHeld/…-Funktionen im Renderer.
// Laden (Etappe A): Bilder werden erst beim ersten Gebrauch entschlüsselt. Zuerst nur Gelände und die Teile der Startfigur,
// der Rest im Hintergrund in kleinen Portionen. So erscheint der Startbildschirm schnell.
import { BILDER, DANK } from 'lpc-bilder';
import FX from './lpc/fx.json';
import { baueFigur, zeichneFigur, faerbe, ANIM } from './lpc/figur.js';
import { zeichneSchicht, BLOECKE } from './lpc/gelaende.js';
import { ATLANTEN, BODEN, STUECKE, LPC_MONSTER, LPC_FIGUR, koerper, ausruestung, LEUTE, FRISUREN, HAAR, HAUT, TEPPICH } from './lpc/teile.js';
export { LPC_FIGUR };

export { DANK, STUECKE, LPC_MONSTER, FRISUREN, HAAR, HAUT, FX };
const IMG = {}, LAEDT = {};
let version = 0, offen = 0;
function lade(n) {
  if (IMG[n] || LAEDT[n] || !BILDER[n]) return LAEDT[n];
  offen++;
  LAEDT[n] = new Promise((ok) => {
    const im = new Image();
    im.onload = () => { IMG[n] = im; version++; offen--; ok(); };
    im.onerror = () => { offen--; ok(); };
    im.src = BILDER[n];
  });
  return LAEDT[n];
}
export const lpcBild = (p) => IMG[p] || (lade(p), null);
export const lpcVersion = () => version;
export const lpcAlles = () => offen === 0 && Object.keys(IMG).length >= Object.keys(BILDER).length - 1;
const ZUERST = /^(gelaende\/|innen\/|figuren\/(body|head|hair|legs|feet|torso\/clothes\/longsleeve|weapon\/sword\/arming\/universal))/;
// Lädt zuerst das Nötige (Promise), danach den Rest im Hintergrund.
export function ladeLpc(fortschritt) {
  const namen = Object.keys(BILDER), zuerst = namen.filter((n) => ZUERST.test(n));
  let fertig = 0;
  return Promise.all(zuerst.map((n) => lade(n).then(() => { fertig++; if (fortschritt) fortschritt(fertig / zuerst.length); }))).then(() => {
    for (const a in ATLANTEN) IMG['@' + a] = IMG[ATLANTEN[a].replace(/\.png$/, '')];
    const rest = namen.filter((n) => !IMG[n] && !LAEDT[n]);
    const portion = () => { const teil = rest.splice(0, 12); if (!teil.length) return; Promise.all(teil.map(lade)).then(() => setTimeout(portion, 16)); };
    setTimeout(portion, 50);
  });
}
const atlas = (a) => IMG['@' + a];
export const lpcBereit = () => !!atlas('gelaende');

// ---------- Figuren ----------
const farbCache = {};
function ebene(e) {
  if (e.gross) { const g = {}; for (const a in e.gross) { const im = lpcBild('figuren/' + e.gross[a]); if (im) g[a] = im; } return { z: e.z, gross: g }; }
  return { z: e.z, bild: (anim) => {
    const k = 'figuren/' + e.p + '/' + anim, im = lpcBild(k); if (!im) return null;
    if (!e.ton) return im;
    const key = k + JSON.stringify(e.ton); return farbCache[key] || (farbCache[key] = faerbe(im, e.ton));
  } };
}
// Sind alle Bilder einer Ebenen-Liste da? (fehlende werden dabei angestoßen)
function vollstaendig(liste) {
  let ok = true;
  for (const e of liste) {
    if (e.gross) { for (const a in e.gross) if (BILDER['figuren/' + e.gross[a]] && !lpcBild('figuren/' + e.gross[a])) ok = false; continue; }
    for (const a in ANIM) { const k = 'figuren/' + e.p + '/' + a; if (BILDER[k] && !lpcBild(k)) ok = false; }
  }
  return ok;
}
const figCache = {};
// aussehen: { g: 'm'|'w', haut, haar, frisur } · klasse · stufe 1–3 · extra (Ebenen statt Ausrüstung, z. B. LEUTE) · teile (Kopf/Nebenhand)
export function figur(aussehen, klasse, stufe, extra, teile) {
  const key = [aussehen.g, aussehen.haut, aussehen.haar, aussehen.frisur, klasse, stufe, extra ? 'x' : '', teile ? teile.kopf + '.' + teile.nebenhand : ''].join('|');
  let f = figCache[key];
  if (f && (f.fertig || f.v === version)) return f.fig;
  const liste = koerper(aussehen.g, aussehen.haut, aussehen.haar, aussehen.frisur).concat(extra || ausruestung(klasse, stufe, aussehen.g, teile));
  const fertig = vollstaendig(liste);
  f = figCache[key] = { fig: baueFigur(liste.map(ebene)), fertig, v: version };
  return f.fig;
}
// Monster als LPC-Figur (Kobold, Ork, Skelett …), zwischengespeichert wie Helden
export function monsterFigur(id) {
  const M = LPC_FIGUR[id]; if (!M) return null;
  let f = figCache['@' + id];
  if (f && (f.fertig || f.v === version)) return f.fig;
  f = figCache['@' + id] = { fig: baueFigur(M.teile.map(ebene)), fertig: vollstaendig(M.teile), v: version };
  return f.fig;
}
export function leuteFigur(rolle) { const L = LEUTE[rolle]; return L ? figur({ g: L.g, haut: L.haut, haar: L.haar, frisur: L.frisur }, rolle, 0, L.teile) : null; }
export { zeichneFigur };

// ---------- Gelände: ein Kartenstück (CH × CH Kacheln, 32 px) ----------
const hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
export function zeichneGelaende(x, k, bx, by, bw, bh) {
  const B1 = k.b + 1, L = k.lpc, ga = atlas('gelaende');
  if (L.vollBoden) {
    const V = BODEN[L.vollBoden];
    for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) { const v = V[Math.floor(hash(bx + i, by + j) * V.length)]; x.drawImage(atlas(v[0]), v[1] * 32, v[2] * 32, 32, 32, i * 32, j * 32, 32, 32); }
  } else zeichneSchicht(x, { gelaende: ga }, L.grund, bw, bh, () => true, { seed: bx * 31 + by * 17 + 1 });
  for (const p of L.platten || []) {   // volle Bodenkacheln (Pflaster) ohne weiche Ränder
    if (p.x < bx || p.y < by || p.x >= bx + bw || p.y >= by + bh) continue;
    const v = BODEN[p.art][(p.x * 7 + p.y * 3) % BODEN[p.art].length];
    x.drawImage(atlas(v[0]), v[1] * 32, v[2] * 32, 32, 32, (p.x - bx) * 32, (p.y - by) * 32, 32, 32);
  }
  for (const name of L.reihe) {
    const e = L.ecken[name]; if (!e) continue;
    zeichneSchicht(x, { gelaende: ga }, name, bw, bh, (i, j) => e[(by + j) * B1 + bx + i] === 1, { seed: bx * 7 + by * 13 + name.length });
  }
  for (const p of L.bruecken || []) if (p.x >= bx && p.y >= by && p.x < bx + bw && p.y < by + bh) zeichneBruecke(x, k, p, (p.x - bx) * 32, (p.y - by) * 32);
  if (L.wand) zeichneWaende(x, k, bx, by, bw, bh);
  for (const e of L.extra || []) zeichneExtra(x, e, bx, by, bw, bh);
  for (const n of L.netze || []) if (n.x + n.r > bx && n.x - n.r < bx + bw && n.y + n.r > by && n.y - n.r < by + bh) zeichneNetz(x, (n.x - bx) * 32, (n.y - by) * 32, n.r * 32, n.ecke || 0);
}
// Holzbrücke über Wasser (eine Kachel); quer = Wasser links und rechts → Bretter waagerecht, Geländer links/rechts
function zeichneBruecke(x, k, p, px, py) {
  const q = p.quer;
  x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(px + 2, py + 4, 30, 30);
  x.fillStyle = '#8a6036'; x.fillRect(px, py, 32, 32);
  x.fillStyle = '#6a4424';
  for (let s = 0; s < 32; s += 8) { if (q) x.fillRect(px, py + s, 32, 2); else x.fillRect(px + s, py, 2, 32); }
  x.fillStyle = '#a87a48'; for (let s = 3; s < 32; s += 8) { if (q) x.fillRect(px, py + s, 32, 1); else x.fillRect(px + s, py, 1, 32); }
  x.fillStyle = '#4a2e18';
  const wasser = (dx, dy) => { const i = (p.y + dy) * k.b + p.x + dx; return (k.art[i] === 5 && k.typ[i] !== 5) || k.typ[i] === 9; };
  if (q) { if (wasser(-1, 0)) { x.fillRect(px, py, 4, 32); x.fillStyle = '#7a5230'; x.fillRect(px + 1, py, 2, 32); x.fillStyle = '#4a2e18'; } if (wasser(1, 0)) x.fillRect(px + 28, py, 4, 32); }
  else { if (wasser(0, -1)) x.fillRect(px, py, 32, 4); if (wasser(0, 1)) x.fillRect(px, py + 28, 32, 4); }
}
// Teppiche, Türen, Fenster, Tafeln in Innenräumen (vorgezeichnet)
function zeichneExtra(x, e, bx, by, bw, bh) {
  if (e.art === 'teppich') {
    const T = TEPPICH[e.muster] || TEPPICH.rot, im = atlas(T[0]);
    for (let ty = Math.max(by, e.y0); ty <= Math.min(by + bh - 1, e.y1); ty++) for (let tx = Math.max(bx, e.x0); tx <= Math.min(bx + bw - 1, e.x1); tx++) {
      const sx = tx === e.x0 ? 0 : tx === e.x1 ? 2 : 1, sy = ty === e.y0 ? 0 : ty === e.y1 ? 2 : 1;
      x.drawImage(im, (T[1] + sx) * 32, (T[2] + sy) * 32, 32, 32, (tx - bx) * 32, (ty - by) * 32, 32, 32);
    }
    return;
  }
  const px = (e.x - bx) * 32, py = (e.y - by) * 32, w = (e.w || 2) * 32, h = (e.h || 2) * 32;
  if (px > bw * 32 + 64 || py > bh * 32 + 64 || px + w < -64 || py + h < -64) return;
  x.save();
  if (e.art === 'tuer') {
    x.fillStyle = '#5a5866'; x.beginPath(); x.moveTo(px - 4, py + h); x.lineTo(px - 4, py + 16); x.arc(px + w / 2, py + 16, w / 2 + 4, Math.PI, 0); x.lineTo(px + w + 4, py + h); x.closePath(); x.fill();
    x.fillStyle = '#6a3e22'; x.beginPath(); x.moveTo(px + 3, py + h); x.lineTo(px + 3, py + 18); x.arc(px + w / 2, py + 18, w / 2 - 3, Math.PI, 0); x.lineTo(px + w - 3, py + h); x.closePath(); x.fill();
    x.fillStyle = '#4a2a14'; for (let i = 1; i < 4; i++) x.fillRect(px + 3 + i * (w - 6) / 4, py + 10, 2, h - 10); x.fillRect(px + w / 2 - 1, py + 4, 2, h - 4);
    x.fillStyle = '#e0b040'; x.fillRect(px + w / 2 - 7, py + h * 0.6, 4, 4); x.fillRect(px + w / 2 + 3, py + h * 0.6, 4, 4);
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(px - 4, py + h - 3, w + 8, 3);
  } else if (e.art === 'matte') {
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(px, py + 10, w, h - 10); x.fillStyle = '#8a3a2a'; x.fillRect(px + 4, py + 14, w - 8, h - 22); x.fillStyle = '#c8a050'; x.fillRect(px + 7, py + 17, w - 14, 2); x.fillRect(px + 7, py + h - 13, w - 14, 2);
  } else if (e.art === 'fenster') {
    x.fillStyle = '#d8d0b8'; x.fillRect(px - 4, py - 2, 40, 58); x.fillStyle = '#7ab0e0'; x.fillRect(px, py + 2, 32, 50);
    const g = x.createLinearGradient(px, py, px + 32, py + 50); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(px, py + 2, 32, 50);
    x.fillStyle = '#8a7a5a'; x.fillRect(px + 15, py + 2, 2, 50); x.fillRect(px, py + 26, 32, 2);
  } else if (e.art === 'knochen') {
    x.strokeStyle = '#e8e0cc'; x.lineCap = 'round'; x.lineWidth = 3; x.beginPath(); x.moveTo(px + 6, py + 20); x.lineTo(px + 22, py + 14); x.moveTo(px + 12, py + 25); x.lineTo(px + 26, py + 24); x.stroke();
    x.fillStyle = '#e8e0cc'; x.beginPath(); x.arc(px + 20, py + 9, 5, 0, 6.283); x.fill(); x.fillStyle = '#2a2420'; x.fillRect(px + 17, py + 8, 2, 2); x.fillRect(px + 21, py + 8, 2, 2);
  } else if (e.art === 'asche') {
    x.fillStyle = 'rgba(30,25,25,0.7)'; x.beginPath(); x.ellipse(px + 16, py + 18, 13, 7, 0, 0, 6.283); x.fill(); x.fillStyle = '#5a3a22'; x.save(); x.translate(px + 16, py + 17); x.rotate(0.5); x.fillRect(-11, -2, 22, 4); x.rotate(-1); x.fillRect(-11, -2, 22, 4); x.restore();
  } else if (e.art === 'kritzel') {   // Kobold-Kritzeleien an der Wand
    x.strokeStyle = 'rgba(240,230,200,0.75)'; x.lineWidth = 2; x.beginPath();
    if (e.n === 0) { x.arc(px + 16, py + 10, 5, 0, 6.283); x.moveTo(px + 16, py + 15); x.lineTo(px + 16, py + 26); x.moveTo(px + 9, py + 19); x.lineTo(px + 23, py + 19); x.moveTo(px + 16, py + 26); x.lineTo(px + 11, py + 31); x.moveTo(px + 16, py + 26); x.lineTo(px + 21, py + 31); }
    else if (e.n === 1) { x.moveTo(px + 4, py + 26); x.lineTo(px + 10, py + 6); x.lineTo(px + 16, py + 26); x.lineTo(px + 22, py + 6); x.lineTo(px + 28, py + 26); }
    else { for (let i = 0; i < 4; i++) { x.moveTo(px + 6 + i * 6, py + 8); x.lineTo(px + 6 + i * 6, py + 26); } x.moveTo(px + 3, py + 22); x.lineTo(px + 29, py + 12); }
    x.stroke();
  } else if (e.art === 'tafel') {
    x.fillStyle = '#6a4a2a'; x.fillRect(px - 4, py - 4, w + 8, 64); x.fillStyle = '#244a34'; x.fillRect(px, py, w, 56);
    x.fillStyle = 'rgba(255,255,255,0.08)'; x.fillRect(px + 6, py + 6, w * 0.4, 4);
    x.fillStyle = '#e8f0e0'; x.font = 'bold 15px sans-serif'; x.textAlign = 'center'; x.fillText(e.text || '', px + w / 2, py + 34);
  }
  x.restore();
}
// Spinnennetz (vorgezeichnet in das Kartenstück): Speichen und Ringe
function zeichneNetz(x, cx, cy, r, ecke) {
  x.save(); x.strokeStyle = 'rgba(235,235,250,0.55)'; x.lineWidth = 1;
  const a0 = ecke === 1 ? 0 : ecke === 2 ? Math.PI / 2 : 0, bereich = ecke ? Math.PI / 2 : Math.PI * 2, n = ecke ? 5 : 9;
  const px = ecke === 2 ? cx + r * 0.6 : ecke === 1 ? cx - r * 0.6 : cx, py = ecke ? cy - r * 0.6 : cy;
  for (let i = 0; i < n; i++) { const a = a0 + bereich * i / (ecke ? n - 1 : n); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r); x.stroke(); }
  for (let ri = 1; ri <= 4; ri++) {
    x.beginPath();
    for (let i = 0; i <= (ecke ? n - 1 : n); i++) { const a = a0 + bereich * i / (ecke ? n - 1 : n), rr = r * ri / 4.4 * (0.92 + 0.08 * Math.sin(i * 3 + ri)); if (i) x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); else x.moveTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); }
    x.stroke();
  }
  x.restore();
}
// Wände der Dungeons: Kachel über Boden = Wandgesicht (LPC-Fels oder Steinmauer), sonst dunkle Oberseite mit hellem Rand.
// reihen: Wandgesicht von unten nach oben (je [links, Mitte, rechts]); mehrere Reihen = hohe Wand (Innenräume)
const WAND = {
  fels: { atlas: 'gelaende', reihen: [[[0, 3], [1, 3], [2, 3]]], oben: '#1c1612', rand: 'rgba(214,170,110,0.85)', fleck: 'rgba(80,58,40,0.55)' },
  stein: { atlas: 'gelaende', reihen: [[[17, 26], [18, 26], [17, 27]]], oben: '#1d1d26', rand: 'rgba(170,170,190,0.8)', fleck: 'rgba(60,60,75,0.6)' },
  innen: { atlas: 'innen', reihen: [[[1, 2], [1, 2], [1, 2]], [[1, 1], [1, 1], [1, 1]], [[1, 0], [1, 0], [1, 0]]], oben: '#2a2430', rand: 'rgba(220,205,170,0.9)', fleck: 'rgba(70,60,80,0.5)' },
};
function zeichneWaende(x, k, bx, by, bw, bh) {
  const W = WAND[k.lpc.wand] || WAND.fels, ga = atlas(W.atlas), b = k.b, hoch = W.reihen.length;
  const wand = (tx, ty) => tx < 0 || ty < 0 || tx >= b || ty >= k.h || k.typ[ty * b + tx] === 2 || k.typ[ty * b + tx] === 0;
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
    const tx = bx + i, ty = by + j, t = k.typ[ty * b + tx], px = i * 32, py = j * 32;
    if (t === 0) { x.fillStyle = '#07060c'; x.fillRect(px, py, 32, 32); continue; }
    if (t === 9) {   // Schlucht: schwarz, oben eine Felskante
      x.fillStyle = '#040306'; x.fillRect(px, py, 32, 32);
      if (k.typ[(ty - 1) * b + tx] !== 9) { const v = W.reihen[0][1]; x.drawImage(ga, v[0] * 32, v[1] * 32, 32, 32, px, py, 32, 22); const gg = x.createLinearGradient(0, py, 0, py + 26); gg.addColorStop(0, 'rgba(0,0,0,0.1)'); gg.addColorStop(1, 'rgba(4,3,6,1)'); x.fillStyle = gg; x.fillRect(px, py, 32, 26); }
      continue;
    }
    if (t !== 2) {
      if (wand(tx, ty - 1)) { const g = x.createLinearGradient(0, py, 0, py + 14); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px, py, 32, 14); }
      if (wand(tx - 1, ty)) { x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(px, py, 5, 32); }
      if (wand(tx + 1, ty)) { x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(px + 27, py, 5, 32); }
      continue;
    }
    let reihe = -1; for (let d = 0; d < hoch; d++) { if (!wand(tx, ty + 1 + d)) { reihe = d; break; } }
    if (reihe >= 0 && k.typ[(ty + 1 + reihe) * b + tx] === 0) reihe = -1;
    if (reihe >= 0) {   // Wandgesicht
      const l = wand(tx - 1, ty) && !wand(tx - 1, ty + 1 + reihe), r = wand(tx + 1, ty) && !wand(tx + 1, ty + 1 + reihe);
      const v = W.reihen[reihe][!l && r ? 0 : l && !r ? 2 : 1];
      x.fillStyle = W.oben; x.fillRect(px, py, 32, 32);
      x.drawImage(ga, v[0] * 32, v[1] * 32, 32, 32, px, py, 32, 32);
      const g = x.createLinearGradient(0, py, 0, py + 32); g.addColorStop(0, 'rgba(0,0,0,0.35)'); g.addColorStop(0.35, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.25)'); x.fillStyle = g; x.fillRect(px, py, 32, 32);
      if (k.lpc.wandFarbe) { x.fillStyle = k.lpc.wandFarbe; x.fillRect(px, py, 32, 32); }
      if (reihe === hoch - 1) { x.fillStyle = W.rand; x.fillRect(px, py, 32, 2); }
    } else {       // Oberseite
      x.fillStyle = W.oben; x.fillRect(px, py, 32, 32);
      x.fillStyle = W.fleck; for (let s = 0; s < 5; s++) { const h1 = hash(tx * 5 + s, ty * 3 - s); x.fillRect(px + Math.floor(h1 * 28), py + Math.floor(hash(ty + s, tx - s) * 28), 3 + (s % 3), 2 + (s % 2)); }
      x.fillStyle = W.rand;
      if (!wand(tx, ty - 1)) x.fillRect(px, py, 32, 2);
      if (!wand(tx - 1, ty)) x.fillRect(px, py, 2, 32);
      if (!wand(tx + 1, ty)) x.fillRect(px + 30, py, 2, 32);
      if (k.lpc.wandFarbe) { x.fillStyle = k.lpc.wandFarbe; x.fillRect(px, py, 32, 32); }
    }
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
  const d = FX[name], im = lpcBild('fx/' + name); if (!d || !im) return;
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
  const m = LPC_MONSTER[art], im = m && lpcBild('monster/' + m.bild); if (!im) return false;
  const f = frame % m.n, r = Math.min(m.reihen - 1, richtung);
  ctx.drawImage(im, f * m.w, r * m.h, m.w, m.h, Math.round(x - m.w * s / 2), Math.round(y - m.h * s * 0.92), m.w * s, m.h * s);
  return true;
}
export function lpcMonsterBild(art) { const m = LPC_MONSTER[art]; return m ? { im: lpcBild('monster/' + m.bild), m } : null; }
export { BLOECKE };
