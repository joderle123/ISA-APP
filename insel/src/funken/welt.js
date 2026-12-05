// Funkenreich: Karten. Akademie (von Hand gebaut), Felder (fester Startwert) und Dungeons (bei jedem Betreten neu).
// Koordinaten in Kacheln. karte.boden / deko = Nummer im Atlas (−1 = nichts), fest = 1 (Wand, Baum, Wasser …),
// typ = Farbe auf der Karte (Minimap): 0 leer, 1 Boden, 2 Wand, 3 Baum, 4 Wasser, 5 Weg, 6 Lava.
import { GEBIETE } from './daten.js';
import { nr } from './atlas.js';
import { zufall, rnd } from './zufall.js';
import { STUECKE } from './lpc/teile.js';
import { baueBiom } from './biom.js';
import { baueCampus, ORTE } from './orte.js';
import { baueDungeon2 } from './dungeon.js';

const reihe = (name, n) => { const a = []; for (let i = 0; i < (n || 12); i++) { const k = nr(name + i); if (k >= 0) a.push(k); } return a; };

export function leereKarte(id, b, h) {
  return {
    id, b, h, boden: new Int16Array(b * h).fill(-1), deko: new Int16Array(b * h).fill(-1), fest: new Uint8Array(b * h), typ: new Uint8Array(b * h),
    gesehen: new Uint8Array(b * h), objekte: [], lichter: [], puppen: [], tiere: [], spawns: [], raeume: [], dunkel: 0, start: { x: b / 2, y: h / 2 }, ankunft: {},
  };
}
const setze = (k, x, y, boden, fest, typ) => { const i = y * k.b + x; if (boden != null) k.boden[i] = boden; if (fest != null) k.fest[i] = fest; if (typ != null) k.typ[i] = typ; };

// ---------- Bewegung und Sicht ----------
export function istFest(k, x, y) {
  const tx = Math.floor(x), ty = Math.floor(y);
  if (tx < 0 || ty < 0 || tx >= k.b || ty >= k.h) return true;
  return k.fest[ty * k.b + tx] === 1;
}
export function kollidiert(k, x, y, r) {
  return istFest(k, x - r, y - r) || istFest(k, x + r, y - r) || istFest(k, x - r, y + r) || istFest(k, x + r, y + r);
}
// bewegt e (x, y, r) um dx/dy mit Gleiten an Wänden; Rückgabe: 1 = in x blockiert, 2 = in y blockiert
export function bewege(k, e, dx, dy) {
  const schritte = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 0.3));
  dx /= schritte; dy /= schritte;
  let blockiert = 0;
  for (let i = 0; i < schritte; i++) {
    if (dx) { if (!kollidiert(k, e.x + dx, e.y, e.r)) e.x += dx; else blockiert |= 1; }
    if (dy) { if (!kollidiert(k, e.x, e.y + dy, e.r)) e.y += dy; else blockiert |= 2; }
  }
  return blockiert;
}
// freie Sicht zwischen zwei Punkten (Schritte von ¼ Kachel)
export function sicht(k, ax, ay, bx, by) {
  const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d * 4);
  for (let i = 1; i < n; i++) { const t = i / n; if (istFest(k, ax + (bx - ax) * t, ay + (by - ay) * t)) return false; }
  return true;
}
// Breitensuche: Ist b von a aus zu Fuß erreichbar? (für Tests und Prüfung der Erzeugung)
export function erreichbar(k, ax, ay, bx, by) {
  const start = Math.floor(ay) * k.b + Math.floor(ax), ziel = Math.floor(by) * k.b + Math.floor(bx);
  const besucht = new Uint8Array(k.b * k.h), q = [start]; besucht[start] = 1;
  while (q.length) {
    const i = q.shift(); if (i === ziel) return true;
    const x = i % k.b, y = (i / k.b) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= k.b || ny >= k.h) continue;
      const j = ny * k.b + nx; if (besucht[j]) continue;
      if (k.fest[j] && j !== ziel && k.typ[j] !== 10) continue;   // Gitter zählen als Weg (Hebel/Hinterhalt öffnen sie)
      besucht[j] = 1; q.push(j);
    }
  }
  return false;
}
export function flut(k, sx, sy) {
  const besucht = new Uint8Array(k.b * k.h), s = sy * k.b + sx, q = [s]; besucht[s] = 1; let kopf = 0;
  while (kopf < q.length) {
    const i = q[kopf++]; const x = i % k.b, y = (i / k.b) | 0;
    if (x > 0 && !besucht[i - 1] && !k.fest[i - 1]) { besucht[i - 1] = 1; q.push(i - 1); }
    if (x < k.b - 1 && !besucht[i + 1] && !k.fest[i + 1]) { besucht[i + 1] = 1; q.push(i + 1); }
    if (y > 0 && !besucht[i - k.b] && !k.fest[i - k.b]) { besucht[i - k.b] = 1; q.push(i - k.b); }
    if (y < k.h - 1 && !besucht[i + k.b] && !k.fest[i + k.b]) { besucht[i + k.b] = 1; q.push(i + k.b); }
  }
  return besucht;
}

// Rauschen (Wertrauschen, weich) für Felder
export function rauschen(R, b, h, mass) {
  const gb = Math.ceil(b / mass) + 2, gh = Math.ceil(h / mass) + 2, g = new Float32Array(gb * gh);
  for (let i = 0; i < g.length; i++) g[i] = R.next();
  const out = new Float32Array(b * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    const fx = x / mass, fy = y / mass, ix = Math.floor(fx), iy = Math.floor(fy);
    let tx = fx - ix, ty = fy - iy; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
    const a = g[iy * gb + ix], bb = g[iy * gb + ix + 1], c = g[(iy + 1) * gb + ix], d = g[(iy + 1) * gb + ix + 1];
    out[y * b + x] = (a * (1 - tx) + bb * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
  }
  return out;
}

// ---------- LPC-Gelände ----------
// Bodenart je Kachel (k.art): 0 Gras, 1 Blumen, 2 dunkles Gras, 3 Erde (Weg), 4 Sand, 5 Teich, 6 Pflaster.
// Daraus entstehen Ecken-Schichten für weiche Ränder; Bäume, Büsche, Felsen und Gebäude sind Stücke (k.lpc.stuecke).
const SCHICHT = { 1: 'grasBlumen', 2: 'waldboden', 3: 'erde', 4: 'sand', 5: 'teich' };
function lpcSchichten(k, grund) {
  const B1 = k.b + 1, H1 = k.h + 1, ecken = {};
  for (const code in SCHICHT) {
    const e = new Uint8Array(B1 * H1); let da = false;
    for (let j = 0; j < H1; j++) for (let i = 0; i < B1; i++) {
      for (const [x, y] of [[i - 1, j - 1], [i, j - 1], [i - 1, j], [i, j]]) if (x >= 0 && y >= 0 && x < k.b && y < k.h && k.art[y * k.b + x] === +code) { e[j * B1 + i] = 1; da = true; break; }
    }
    if (da) ecken[SCHICHT[code]] = e;
  }
  const platten = [];
  for (let i = 0; i < k.b * k.h; i++) if (k.art[i] === 6) platten.push({ x: i % k.b, y: (i / k.b) | 0, art: 'pflaster' });
  k.lpc = { grund, reihe: ['waldboden', 'grasBlumen', 'sand', 'erde', 'teich'], ecken, platten, stuecke: k.lpc ? k.lpc.stuecke : [] };
}
// Stück setzen: x, y = linke obere Ecke (Kacheln); Kollision aus fuss, Licht aus licht
export function stueck(k, name, x, y, ohneFuss) {
  const st = STUECKE[name]; if (!st) return;
  if (!k.lpc) k.lpc = { stuecke: [] };
  const [, , , w, h] = st.a;
  let fy = y + h;
  if (st.fuss) {
    const [fx, fy0, fw, fh] = st.fuss; fy = y + fy0 + fh;
    if (!ohneFuss) for (let ty = Math.floor(y + fy0); ty < Math.ceil(y + fy0 + fh); ty++) for (let tx = Math.floor(x + fx); tx < Math.ceil(x + fx + fw); tx++) {
      if (tx < 0 || ty < 0 || tx >= k.b || ty >= k.h) continue; const i = ty * k.b + tx; k.fest[i] = 1; if (k.typ[i] === 1 || k.typ[i] === 5) k.typ[i] = 3;
    }
  }
  k.lpc.stuecke.push({ name, x, y, w, h, fy });
  if (st.licht) k.lichter.push({ x: x + st.licht[0], y: y + st.licht[1], r: st.licht[2] / 32 * 1.4, farbe: '255,170,80', flacker: 1 });
}
// DCSS-Bäume, Büsche und Felsen einer Feld-Karte in LPC-Stücke umwandeln
function feldNachLpc(k, grund, R, wald) {
  const baumNr = new Set(), buschNr = new Set([nr('busch'), nr('busch2')]), felsNr = nr('felsbrocken'), pflNr = nr('pflanze');
  for (const n of ['baumGruen', 'baumDunkel', 'mangrove', 'baum']) for (let i = 0; i < 8; i++) { const v = nr(n + i); if (v >= 0) baumNr.add(v); }
  const frei = (x, y) => x >= 0 && y >= 0 && x < k.b && y < k.h && !k.fest[y * k.b + x];
  const randNah = (x, y) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (frei(x + dx, y + dy)) return true; return false; };
  k.lpc = { stuecke: [] };
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.b; x++) {
    const i = y * k.b + x, d = k.deko[i]; if (d < 0) continue;
    k.deko[i] = -1;
    if (baumNr.has(d)) {
      const rand = randNah(x, y), h = R.next();
      if (!rand && (x * 2 + y * 3) % 4 !== 0) continue;
      if (rand && (x + y) % 2 === 1 && h < 0.5) continue;
      const art = wald ? (h < 0.55 ? 'tanne' : h < 0.85 ? 'laubbaum' : 'baumKlein') : (h < 0.6 ? 'laubbaum' : h < 0.8 ? 'baumKlein' : 'tanne');
      const st = STUECKE[art], [fx, fy] = st.fuss;
      k.lpc.stuecke.push({ name: art, x: x - fx, y: y - fy, w: st.a[3], h: st.a[4], fy: y + 1 });
    } else if (buschNr.has(d)) k.lpc.stuecke.push({ name: R.chance(0.5) ? 'busch' : 'buschHell', x: x - 1, y: y - 1.2, w: 3, h: 3, fy: y + 1 });
    else if (d === felsNr) k.lpc.stuecke.push({ name: 'felsDunkel', x: x - 0.5, y: y - 0.6, w: 2, h: 2, fy: y + 1 });
    else if (d === pflNr) { k.fest[i] = 0; k.typ[i] = 1; k.lpc.stuecke.push({ name: R.chance(0.6) ? 'pilze' : 'fliegenpilz', x, y, w: 1, h: 1, fy: y + 0.2, flach: true }); }
  }
  // Bodenarten
  k.art = new Uint8Array(k.b * k.h);
  const blume = new Set(); for (let i = 0; i < 9; i++) blume.add(nr('blume' + i));
  for (let i = 0; i < k.b * k.h; i++) {
    const t = k.typ[i];
    k.art[i] = t === 5 ? 3 : t === 4 ? 5 : blume.has(k.boden[i]) ? 1 : 0;
  }
  const n = rauschen(R, k.b, k.h, 6);
  for (let i = 0; i < k.b * k.h; i++) if (k.art[i] === 0 && n[i] > (wald ? 0.55 : 0.68)) k.art[i] = 2;
  // Deko ohne Kollision: Pilze, Steinchen, Seerosen am Teich
  for (let s = 0; s < k.b * k.h / 60; s++) {
    const x = R.int(2, k.b - 3), y = R.int(2, k.h - 3), i = y * k.b + x;
    if (k.fest[i] || k.art[i] === 3) continue;
    k.lpc.stuecke.push({ name: R.wahl(['steinchen', 'pilze', 'steinchen2', 'fliegenpilz']), x, y, w: 1, h: 1, fy: y + 0.1, flach: true });
  }
  lpcSchichten(k, grund);
}

// ---------- Akademie Funkenhain ----------
// Hauptgebäude oben (Dach, Fassaden, Prunktür, zwei Türme), Schmiede links, Laden mit Marktstand rechts, Platz mit Brunnen
// und Lagerfeuer, drei Übungsplätze mit Zaun und Puppen, Teich, Tor unten zur Nebelwiese.
export function baueAkademie() {
  const b = 46, h = 38, k = leereKarte('stadt', b, h), R = zufall('akademie');
  k.art = new Uint8Array(b * h);
  for (let i = 0; i < b * h; i++) { k.typ[i] = 1; k.boden[i] = nr('gras0'); }
  const art = (x0, y0, x1, y1, a, typ) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * b + x; k.art[i] = a; if (typ != null) k.typ[i] = typ; } };
  const fest = (x0, y0, x1, y1, typ) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * b + x; k.fest[i] = 1; k.typ[i] = typ || 2; } };
  const kreis = (cx, cy, r, a, typ) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (x >= 0 && y >= 0 && x < b && y < h && Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r) { k.art[y * b + x] = a; if (typ != null) k.typ[y * b + x] = typ; } };
  const banner = (x, y, farbe) => k.objekte.push({ art: 'banner', x: x + 0.5, y: y + 0.15, farbe });
  const zaun = (x0, y0, x1, y1, luecken) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (x !== x0 && x !== x1 && y !== y0 && y !== y1) continue;
      if (luecken.some(([lx, ly]) => lx === x && ly === y)) continue;
      const i = y * b + x; k.fest[i] = 1; k.typ[i] = 7;
    }
  };
  // Blumen- und Dunkelgras-Flecken
  const n = rauschen(R, b, h, 5);
  for (let i = 0; i < b * h; i++) k.art[i] = n[i] > 0.72 ? 1 : n[i] < 0.22 ? 2 : 0;
  // Rand: Bäume rundum
  fest(0, 0, b - 1, 0, 3); fest(0, h - 1, b - 1, h - 1, 3); fest(0, 0, 1, h - 1, 3); fest(b - 2, 0, b - 1, h - 1, 3);
  for (let x = 0; x < b; x += 2) { if (x < 20 || x > 25) stueck(k, x % 4 ? 'tanne' : 'laubbaum', x - 1, h - 4, true); }
  for (let y = 9; y < h - 3; y += 3) { stueck(k, y % 2 ? 'laubbaum' : 'tanne', -1, y - 3, true); stueck(k, y % 2 ? 'tanne' : 'laubbaum', b - 3, y - 3, true); }
  fest(0, h - 2, 19, h - 2, 3); fest(26, h - 2, b - 1, h - 2, 3);
  // Hauptgebäude
  fest(2, 0, b - 3, 7);
  for (let x = 7; x <= 37; x++) { stueck(k, 'dachOben', x, 1); stueck(k, 'dachMitte', x, 2); stueck(k, 'dachMitte', x, 3, true); }
  stueck(k, 'fassadeFenster', 7, 4); stueck(k, 'fassadeBunt', 14, 4); stueck(k, 'tuerPrunk', 21, 4); stueck(k, 'fassadeBunt', 24, 4); stueck(k, 'fassadeFenster', 31, 4);
  stueck(k, 'turm', 4, -3); stueck(k, 'turm', 38, -3);
  fest(2, 0, 7, 8); fest(37, 0, b - 3, 8);
  stueck(k, 'wandfackel', 20, 5); stueck(k, 'wandfackel', 24, 5);
  for (const [x, f] of [[10, '#3d5fa8'], [17, '#a83d3d'], [27, '#a83d3d'], [34, '#3d5fa8']]) banner(x, 7, f);
  art(20, 8, 24, 9, 3, 5);
  k.objekte.push({ art: 'npc', rolle: 'rektorin', bild: 'nWeise', name: 'Rektorin Funke', x: 22.5, y: 9.6 });
  // Wege und Platz (Erde)
  art(22, 10, 23, h - 1, 3, 5); art(6, 12, 39, 12, 3, 5); art(12, 19, 17, 19, 3, 5); art(28, 19, 33, 19, 3, 5); art(24, 28, 28, 28, 3, 5);
  kreis(22.5, 18.5, 3.4, 3, 5); kreis(22.5, 18.5, 2.3, 6, 5);
  k.objekte.push({ art: 'reisestein', x: 27.5, y: 22.5 }); k.fest[22 * b + 27] = 1; k.lichter.push({ x: 27.5, y: 22, r: 2, farbe: '140,200,255', flacker: 0.2 });
  stueck(k, 'brunnenschale', 22, 17); k.lichter.push({ x: 22.5, y: 18, r: 1.6, farbe: '120,220,255', flacker: 0.2 });
  stueck(k, 'standfackel', 17, 11); stueck(k, 'standfackel', 27, 11);
  // Lagerfeuer am Platz
  k.objekte.push({ art: 'feuer', x: 18.5, y: 22.5 }); k.fest[22 * b + 18] = 1; k.typ[22 * b + 18] = 2;
  k.lichter.push({ x: 18.5, y: 22.5, r: 3.4, farbe: '255,150,60', flacker: 1 });
  k.feuerPlatz = { x: 19.7, y: 21.6 };
  stueck(k, 'holzstapel', 15, 22);
  // Schmiede (links)
  stueck(k, 'ziegelwand', 3, 9); stueck(k, 'ziegelwand', 6, 9); stueck(k, 'holztuer', 5, 10); stueck(k, 'fensterKlein', 7, 10);
  stueck(k, 'werkzeug', 3, 12);
  k.objekte.push({ art: 'feuer', x: 9.5, y: 12.5, esse: true }); k.fest[12 * b + 9] = 1; k.typ[12 * b + 9] = 2;
  k.lichter.push({ x: 9.5, y: 12.5, r: 3.2, farbe: '255,120,30', flacker: 1 });
  k.objekte.push({ art: 'npc', rolle: 'schmied', bild: 'nSchmied', name: 'Schmied Bruno', x: 7.5, y: 13.2 });
  // Laden mit Marktstand (rechts)
  stueck(k, 'marktstand', 36, 9); stueck(k, 'faesser', 39, 10); stueck(k, 'kisten', 33, 10); stueck(k, 'saecke', 40, 13);
  k.objekte.push({ art: 'npc', rolle: 'haendler', bild: 'nHaendler', name: 'Händlerin Mira', x: 37.5, y: 13.6 });
  k.objekte.push({ art: 'npc', rolle: 'koch', bild: 'nKoch', name: 'Koch Benno', x: 34.5, y: 13.8 });
  // Übungsplätze
  const platz = (klasse, x0, y0, x1, y1, boden, meister, puppen, luecken) => {
    art(x0, y0, x1, y1, boden, 1);
    zaun(x0, y0, x1, y1, luecken);
    for (const [px, py] of puppen) k.puppen.push({ x: px, y: py, klasse });
    k.objekte.push({ art: 'platz', klasse, x0: x0 + 1, y0: y0 + 1, x1, y1 });
    k.objekte.push({ art: 'npc', rolle: 'meister', klasse, bild: meister.bild, name: meister.name, x: meister.x, y: meister.y });
  };
  platz('krieger', 3, 16, 11, 24, 4, { bild: 'nMeisterinKlinge', name: 'Schwertmeisterin Hilde', x: 10, y: 17.8 }, [[5, 18], [5, 20.2], [5, 22.4]], [[11, 18], [11, 19], [11, 20]]);
  platz('magier', 34, 16, 42, 24, 6, { bild: 'nMeisterinZauber', name: 'Zaubermeisterin Ilka', x: 35, y: 17.8 }, [[40, 18], [40.4, 20.2], [40, 22.4]], [[34, 18], [34, 19], [34, 20]]);
  platz('jaeger', 28, 27, 42, 34, 4, { bild: 'nMeisterBogen', name: 'Bogenmeister Arno', x: 29.8, y: 28.6 }, [[40, 28.6], [40.5, 30.6], [40, 32.6]], [[28, 28], [28, 29], [28, 30]]);
  banner(7, 15, '#c0c0d0'); banner(38, 15, '#7a4fc0');
  // Teich mit Seerosen
  kreis(12.5, 30.5, 2.6, 5, 4); kreis(14.5, 31.5, 1.8, 5, 4);
  for (let i = 0; i < b * h; i++) if (k.typ[i] === 4) k.fest[i] = 1;
  stueck(k, 'seerosen', 11, 29.5, true); stueck(k, 'rohrkolben', 9, 28.5, true);
  // Bäume, Büsche, Dinge im Hof
  for (const [n2, x, y] of [['laubbaum', 13, 23], ['baumKlein', 26, 21], ['tanne', 5, 26], ['laubbaum', 2, 28], ['baumKlein', 17, 28], ['tanne', 25, 31], ['kirschbaum', 30, 21]]) stueck(k, n2, x, y);
  for (const [n2, x, y] of [['busch', 13, 9.5], ['buschHell', 29, 9.5], ['busch', 6, 30], ['buschHell', 17, 32], ['busch', 30, 24]]) stueck(k, n2, x, y);
  for (const [n2, x, y] of [['pilze', 8, 27], ['fliegenpilz', 19, 30], ['steinchen', 26, 25], ['felsDunkel', 4, 33]]) stueck(k, n2, x, y);
  stueck(k, 'standfackel', 20, 34); stueck(k, 'standfackel', 24, 34);
  k.objekte.push({ art: 'tor', x: 22.5, y: h - 1.2, bx: 1.6, by: 0.7, nach: 'wiese', text: 'Nebelwiese Nord · Level 1–4', bild: null, schild: { x: 22.5, y: h - 2.6 } });
  k.tiere.push({ bild: 'nSchaf', x: 8.5, y: 33 }, { bild: 'nSchaf', x: 18.5, y: 34 }, { bild: 'nHund', x: 26.5, y: 23.5 });
  k.start = { x: 22.5, y: 24 };
  k.ankunft.wiese = { x: 22.5, y: h - 3.2 };
  lpcSchichten(k, 'gras');
  return k;
}

// ---------- Felder ----------
const SEITE = { N: [0, -1], S: [0, 1], O: [1, 0], W: [-1, 0] };
export function baueFeld(id) {
  const g = GEBIETE[id], b = g.b, h = g.h, k = leereKarte(id, b, h), R = zufall('feld:' + id);
  const boden = reihe(g.boden), baum = reihe(g.baum), baum2 = reihe(g.baum2 || g.baum), blume = reihe('blume');
  const weg = id === 'wald' ? reihe('kiesel') : reihe('erde');
  const wasser = reihe('wasser'), tief = reihe('tief');
  const n1 = rauschen(R, b, h, 7), n2 = rauschen(R, b, h, 11), n3 = rauschen(R, b, h, 5), n4 = rauschen(R, b, h, 3), n5 = rauschen(R, b, h, 14);
  const baumGrenze = id === 'wald' ? 0.6 : 0.67;
  const waehleBaum = (i) => (n5[i] > 0.55 ? R.wahl(baum2) : R.wahl(baum));
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    const i = y * b + x;
    k.boden[i] = R.chance(0.65) ? boden[0] : R.wahl(boden); k.typ[i] = 1;
    if (id === 'wiese' && n3[i] > 0.7) k.boden[i] = blume[(Math.floor(n5[i] * 9) % 3) * 3 + R.int(0, 2)];
    if (x < 2 || y < 2 || x >= b - 2 || y >= h - 2 || n1[i] > baumGrenze) { k.deko[i] = waehleBaum(i); k.fest[i] = 1; k.typ[i] = 3; }
    else if (n2[i] > 0.73) { k.boden[i] = n2[i] > 0.79 ? R.wahl(tief) : R.wahl(wasser); k.fest[i] = 1; k.typ[i] = 4; }
    else if (n1[i] > baumGrenze - 0.12 && R.chance(0.04)) { k.deko[i] = waehleBaum(i); k.fest[i] = 1; k.typ[i] = 3; }   // einzelne Bäume am Hainrand
  }
  // Tore
  const mitte = { x: Math.floor(b / 2), y: Math.floor(h / 2) };
  const frei = (cx, cy, r, wegBoden) => {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      if (x < 1 || y < 1 || x >= b - 1 || y >= h - 1) continue;
      const d = Math.hypot(x - cx, y - cy); if (d > r) continue;
      const i = y * b + x; k.fest[i] = 0; k.deko[i] = -1;
      if (wegBoden) { if (d < r - 0.6) { k.boden[i] = R.wahl(weg); k.typ[i] = 5; } else if (k.typ[i] !== 5) { k.boden[i] = boden[0]; k.typ[i] = 1; } }
      else if (k.typ[i] === 3 || k.typ[i] === 4) { k.boden[i] = boden[0]; k.typ[i] = 1; }
    }
  };
  for (const t of g.tore) {
    const [dx, dy] = SEITE[t.seite];
    const tx = dx === 0 ? Math.floor(b / 2) + R.int(-6, 6) : dx > 0 ? b - 2 : 1;
    const ty = dy === 0 ? Math.floor(h / 2) + R.int(-5, 5) : dy > 0 ? h - 2 : 1;
    let x = tx, y = ty;
    for (let s = 0; s < 260; s++) {
      frei(x, y, 1.7, true);
      const ddx = mitte.x - x, ddy = mitte.y - y, d = Math.hypot(ddx, ddy); if (d < 1) break;
      x += ddx / d * 0.5 + Math.sin(s * 0.09 + tx) * 0.35; y += ddy / d * 0.5 + Math.cos(s * 0.08 + ty) * 0.35;
    }
    frei(tx, ty, 2.2, false);
    const gx = tx + 0.5, gy = ty + 0.5;
    k.objekte.push({ art: 'tor', x: gx + dx * 0.3, y: gy + dy * 0.3, bx: dx ? 0.45 : 1.2, by: dy ? 0.45 : 1.2, nach: t.nach, text: t.text, bild: t.bild, kachel: { x: tx, y: ty } });
    k.ankunft[t.nach] = { x: gx - dx * 2.5, y: gy - dy * 2.5 };
    if (dy) { fackelPfahl(k, gx - 1.6, gy - dy * 0.6); fackelPfahl(k, gx + 1.6, gy - dy * 0.6); } else { fackelPfahl(k, gx - dx * 0.6, gy - 1.6); fackelPfahl(k, gx - dx * 0.6, gy + 1.6); }
  }
  frei(mitte.x, mitte.y, 4.5, false);
  // Lagerfeuer: Mitte und am Eingang, kleines Lager mit Kisten
  const feuer = (x, y) => { k.objekte.push({ art: 'feuer', x: x + 0.5, y: y + 0.5 }); k.fest[y * b + x] = 1; k.typ[y * b + x] = 2; k.lichter.push({ x: x + 0.5, y: y + 0.5, r: 4, farbe: '255,150,60', flacker: 1 }); };
  feuer(mitte.x, mitte.y);
  k.deko[(mitte.y + 1) * b + mitte.x - 2] = nr('kiste'); k.fest[(mitte.y + 1) * b + mitte.x - 2] = 1; k.typ[(mitte.y + 1) * b + mitte.x - 2] = 2;
  const ein = k.ankunft[g.tore[0].nach];
  const ex = Math.round(ein.x + (mitte.x - ein.x) * 0.18), ey = Math.round(ein.y + (mitte.y - ein.y) * 0.18);
  frei(ex, ey, 2.5, false); feuer(ex + 2, ey);
  k.feuerPlatz = { x: ex + 0.5, y: ey + 1.6 };
  // Büsche am Hainrand, Felsgruppen
  for (let y = 3; y < h - 3; y++) for (let x = 3; x < b - 3; x++) {
    const i = y * b + x; if (k.fest[i] || k.typ[i] === 5) continue;
    if (Math.hypot(x - mitte.x, y - mitte.y) < 5.5 || Math.hypot(x - ex, y - ey) < 3.5) continue;
    if (n1[i] > baumGrenze - 0.07 && R.chance(0.3)) { k.deko[i] = nr(R.chance(0.5) ? 'busch' : 'busch2'); k.fest[i] = 1; k.typ[i] = 3; }
    else if (n4[i] > 0.86 && R.chance(0.3)) { k.deko[i] = nr('felsbrocken'); k.fest[i] = 1; k.typ[i] = 3; }
    else if (id === 'wald' && n4[i] < 0.15 && R.chance(0.2)) { k.deko[i] = nr('pflanze'); k.fest[i] = 1; k.typ[i] = 3; }
  }
  // nicht erreichbare Flecken zuwachsen lassen
  const erreicht = flut(k, mitte.x, mitte.y - 2);
  for (let i = 0; i < b * h; i++) if (!k.fest[i] && !erreicht[i]) { k.fest[i] = 1; k.deko[i] = waehleBaum(i); k.typ[i] = 3; }
  // Orte für Monster: begehbar, weg von Feuern und Toren
  for (let s = 0; s < 900 && k.spawns.length < 160; s++) {
    const x = R.int(3, b - 4), y = R.int(3, h - 4);
    if (k.fest[y * b + x]) continue;
    if (k.objekte.some((o) => (o.art === 'feuer' || o.art === 'tor') && Math.hypot(o.x - x, o.y - y) < 8)) continue;
    k.spawns.push({ x: x + 0.5, y: y + 0.5, tiefe: Math.hypot(x - ein.x, y - ein.y) / Math.hypot(b, h) * 1.6 });
  }
  k.start = { x: ein.x, y: ein.y };
  k.dunkel = g.dunkel || 0;
  feldNachLpc(k, id === 'wald' ? 'grasDunkel' : 'gras', R, id === 'wald');
  return k;
}
export function fackelPfahl(k, x, y) { k.objekte.push({ art: 'pfahl', x, y }); k.lichter.push({ x, y: y - 0.6, r: 2.6, farbe: '255,170,80', flacker: 1 }); }

// ---------- Dungeons ----------
export function baueDungeon(id, etage, seed) {
  const g = GEBIETE[id], R = zufall(seed == null ? (rnd.next() * 1e9) | 0 : seed);
  const b = 54, h = 44, k = leereKarte(id, b, h);
  const boden = reihe(g.boden), wand = reihe(g.wand), letzte = etage >= g.etagen;
  const raeume = []; k.lpc = { stuecke: [] };
  const passt = (r) => r.x > 1 && r.y > 1 && r.x + r.w < b - 2 && r.y + r.h < h - 2 && !raeume.some((o) => r.x < o.x + o.w + 3 && r.x + r.w + 3 > o.x && r.y < o.y + o.h + 3 && r.y + r.h + 3 > o.y);
  if (letzte) { for (let s = 0; s < 200; s++) { const r = { w: 15, h: 11, x: R.int(2, b - 18), y: R.int(2, h - 14) }; if (passt(r)) { r.boss = true; raeume.push(r); break; } } }
  for (let s = 0; s < 400 && raeume.length < 11; s++) { const r = { w: R.int(6, 11), h: R.int(5, 8) }; r.x = R.int(2, b - r.w - 3); r.y = R.int(2, h - r.h - 3); if (passt(r)) raeume.push(r); }
  const zentrum = (r) => ({ x: Math.floor(r.x + r.w / 2), y: Math.floor(r.y + r.h / 2) });
  const graben = (x, y) => { if (x > 0 && y > 0 && x < b - 1 && y < h - 1) { const i = y * b + x; if (k.typ[i] !== 1) { k.boden[i] = R.chance(0.75) ? boden[0] : R.wahl(boden); k.typ[i] = 1; } } };
  for (const r of raeume) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) graben(x, y);
  const gang = (a, c) => {
    const p = zentrum(a), q = zentrum(c), quer = R.chance(0.5);
    const lx = (y, x0, x1) => { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) { graben(x, y); graben(x, y + 1); } };
    const ly = (x, y0, y1) => { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) { graben(x, y); graben(x + 1, y); } };
    if (quer) { lx(p.y, p.x, q.x); ly(q.x, p.y, q.y); } else { ly(p.x, p.y, q.y); lx(q.y, p.x, q.x); }
  };
  for (let i = 1; i < raeume.length; i++) {
    let best = 0, bd = 1e9; const c = zentrum(raeume[i]);
    for (let j = 0; j < i; j++) { const o = zentrum(raeume[j]), d = Math.hypot(o.x - c.x, o.y - c.y); if (d < bd) { bd = d; best = j; } }
    gang(raeume[i], raeume[best]);
  }
  for (let s = 0; s < 2; s++) gang(R.wahl(raeume), R.wahl(raeume));
  // Wände um alles Begehbare
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    const i = y * b + x; if (k.typ[i] === 1) continue;
    let nah = false;
    for (let dy = -1; dy <= 1 && !nah; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < b && ny < h && k.typ[ny * b + nx] === 1) { nah = true; break; } }
    k.fest[i] = 1;
    if (nah) { k.boden[i] = R.chance(0.7) ? wand[0] : R.wahl(wand); k.typ[i] = 2; }
  }
  // Start- und Zielraum
  const bossRaum = raeume.find((r) => r.boss) || null;
  let start = raeume[0], ziel = null, weit = -1;
  if (bossRaum) { for (const r of raeume) { const a = zentrum(r), c = zentrum(bossRaum), d = Math.hypot(a.x - c.x, a.y - c.y); if (d > weit) { weit = d; start = r; } } ziel = bossRaum; }
  else { start = R.wahl(raeume); for (const r of raeume) { const a = zentrum(r), c = zentrum(start), d = Math.hypot(a.x - c.x, a.y - c.y); if (d > weit) { weit = d; ziel = r; } } }
  const sz = zentrum(start), zz = zentrum(ziel);
  k.start = { x: sz.x + 0.5, y: sz.y + 1.8 };
  k.objekte.push({ art: 'treppe', ziel: 'raus', bild: 'zurueck', x: sz.x + 0.5, y: sz.y + 0.5 });
  if (!letzte) k.objekte.push({ art: 'treppe', ziel: 'ab', bild: 'treppeAb', x: zz.x + 0.5, y: zz.y + 0.5 });
  k.ziel = { x: zz.x + 0.5, y: zz.y + 0.5 };
  k.bossRaum = bossRaum;
  // Lagerfeuer im Startraum
  const fx = start.x + 1, fy = start.y + 1;
  k.objekte.push({ art: 'feuer', x: fx + 0.5, y: fy + 0.5 }); k.fest[fy * b + fx] = 1;
  k.lichter.push({ x: fx + 0.5, y: fy + 0.5, r: 4.5, farbe: '255,150,60', flacker: 1 });
  k.feuerPlatz = { x: fx + 1.6, y: fy + 0.6 };
  // Fackeln an Wänden über Räumen
  const fackeln = reihe('fackel');
  for (const r of raeume) {
    for (let s = 0; s < 2; s++) {
      const x = R.int(r.x + 1, r.x + r.w - 2), y = r.y - 1, i = y * b + x;
      if (k.typ[i] === 2 && k.typ[i + b] === 1 && !k.lpc.stuecke.some((st) => Math.abs(st.x - x) < 2 && Math.abs(st.y - y) < 1)) { stueck(k, 'wandfackel', x, y - 0.75); k.lichter.push({ x: x + 0.5, y: y + 0.5, r: 3.6, farbe: '255,170,80', flacker: 1, fackel: true }); }
    }
  }
  // Ausstattung je Dungeon
  for (const r of raeume) {
    if (r === start) continue;
    const anzahl = r.boss ? 4 : R.int(0, 2);
    for (let s = 0; s < anzahl; s++) {
      const x = R.int(r.x + 1, r.x + r.w - 2), y = R.int(r.y + 1, r.y + r.h - 2), i = y * b + x;
      if (Math.abs(x - zz.x) < 2 && Math.abs(y - zz.y) < 2) continue;
      if (r.boss && Math.hypot(x - zz.x, y - zz.y) < 4) continue;
      if (g.lava && !r.boss) { k.boden[i] = nr('lava' + R.int(0, 3)); k.fest[i] = 1; k.typ[i] = 6; k.lichter.push({ x: x + 0.5, y: y + 0.5, r: 2.2, farbe: '255,90,20', flacker: 0.4 }); }
      else if (g.stil === 'gruft' || g.stil === 'spiegel') { k.deko[i] = nr(R.chance(0.5) ? 'saeule' : 'saeule2'); k.fest[i] = 1; k.typ[i] = 8; }
      else { const st = R.wahl(STIL[g.stil] ? STIL[g.stil].deko : ['felsDunkel']); stueck(k, st, x - (STUECKE[st].a[3] - 1) / 2, y - STUECKE[st].a[4] + 1); k.fest[i] = 1; k.typ[i] = 8; }
    }
  }
  // Truhen
  const andere = raeume.filter((r) => r !== start && r !== ziel);
  for (let s = 0; s < Math.min(2, andere.length); s++) {
    const r = andere[R.int(0, andere.length - 1)], x = r.x + r.w - 2, y = r.y + 1;
    if (k.fest[y * b + x] || k.objekte.some((o) => o.art === 'truhe' && Math.hypot(o.x - x, o.y - y) < 2)) continue;
    k.objekte.push({ art: 'truhe', x: x + 0.5, y: y + 0.5, offen: false }); k.fest[y * b + x] = 1;
  }
  // Monsterorte (nicht im Start- und Bossraum)
  for (const r of raeume) {
    if (r === start || r.boss) continue;
    const n = Math.max(1, Math.round(r.w * r.h / 22));
    for (let s = 0; s < n; s++) { const x = R.int(r.x + 1, r.x + r.w - 2), y = R.int(r.y + 1, r.y + r.h - 2); if (!k.fest[y * b + x]) k.spawns.push({ x: x + 0.5, y: y + 0.5, tiefe: 0.5 }); }
  }
  if (bossRaum) k.bossPlatz = { x: zz.x + 0.5, y: zz.y + 0.5 };
  k.raeume = raeume; k.etage = etage; k.dunkel = g.dunkel || 0.6;
  dungeonLpc(k, g, R);
  return k;
}
// LPC-Gelände für Dungeons: voller Boden je Stil, Flecken mit weichen Rändern, Wände mit Gesicht und dunkler Oberseite (lpc.js)
const STIL = {
  hoehle: { boden: 'hoehle', flecken: [['schotter', 0.66], ['erdeDunkel', 0.3]], wand: 'fels', deko: ['tropfstein', 'tropfsteinHell', 'felsDunkel', 'kisten', 'faesser'] },
  grotte: { boden: 'schotterDunkel', flecken: [['erdeDunkel', 0.62], ['schotter', 0.25]], wand: 'fels', farbe: 'rgba(40,10,70,0.28)', deko: ['tropfsteinDunkel', 'tropfstein', 'steinchen2', 'felsDunkel'], netze: true },
  gruft: { boden: 'pflaster', flecken: [['schotter', 0.7]], wand: 'stein', deko: ['grabstein'] },
  spiegel: { boden: 'kopfstein', flecken: [], wand: 'stein', farbe: 'rgba(60,90,200,0.22)', deko: ['steinchen2'] },
  vulkan: { boden: 'schotterDunkel', flecken: [['erdeDunkel', 0.55]], wand: 'fels', farbe: 'rgba(140,30,0,0.3)', deko: ['tropfsteinDunkel', 'felsDunkel'] },
};
function dungeonLpc(k, g, R) {
  const st = STIL[g.stil] || STIL.hoehle, b = k.b, B1 = b + 1;
  const n = rauschen(R, b, k.h, 4), ecken = {};
  const setze = (name, test) => { const e = ecken[name] || (ecken[name] = new Uint8Array(B1 * (k.h + 1))); for (let y = 0; y < k.h; y++) for (let x = 0; x < b; x++) if (test(y * b + x)) { const j = y * B1 + x; e[j] = e[j + 1] = e[j + B1] = e[j + B1 + 1] = 1; } };
  st.flecken.forEach(([name, grenze], f) => setze(name, (i) => k.typ[i] !== 2 && (f ? 1 - n[i] : n[i]) > grenze));
  if (g.lava) setze('lava', (i) => k.typ[i] === 6);
  const stuecke = k.lpc.stuecke;
  k.lpc = { vollBoden: st.boden, reihe: ['erdeDunkel', 'schotter', 'lava'], ecken, platten: [], stuecke, wand: st.wand, wandFarbe: st.farbe || null, netze: [] };
  if (st.netze) for (const r of k.raeume) { k.lpc.netze.push({ x: r.x + 0.6, y: r.y + 0.5, r: 1.2, ecke: 1 }); if (R.chance(0.5)) k.lpc.netze.push({ x: r.x + r.w - 0.6, y: r.y + 0.5, r: 1, ecke: 2 }); }
}

export function baueKarte(id, etage, seed) {
  const g = GEBIETE[id];
  if (g.art === 'stadt') return baueCampus();
  if (ORTE[id]) return ORTE[id]();
  if (g.biom) return baueBiom(id);
  if (g.art === 'feld') return baueFeld(id);
  return baueDungeon2(id, etage || 1, seed);
}
