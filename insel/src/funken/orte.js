// Funkenreich: handgebaute Orte. Grundakademie Funkenhain (großer ummauerter Campus) mit begehbaren Innenräumen
// (Große Halle, Bibliothek, Speisesaal, zwei Unterrichtsräume, Rektorat, Schlafsaal) und die drei Klassen-Akademien
// (Klingenhalle, Bogenhof, Zauberturm). Grafik: LPC-Gelände, LPC Base Assets (Innenräume), Stücke aus lpc/teile.js.
// Leute: k.wege (Wegpunkte, „tuer“ = Schüler gehen hinein und kommen woanders heraus), k.sitzende, k.uebende, NPC-Objekte.
import { leereKarte, stueck, fackelPfahl } from './welt.js';
import { schichten } from './biom.js';
import { zufall } from './zufall.js';
import { GEBIETE } from './daten.js';

const C = { gras: 0, blumen: 1, waldboden: 2, erde: 3, sand: 4, teich: 5, pflaster: 6, schotter: 7, erdeDunkel: 8, feld: 9 };
function neu(id, b, h) {
  const k = leereKarte(id, b, h); k.art = new Uint8Array(b * h); k.lpc = { stuecke: [], bruecken: [], netze: [], extra: [] };
  k.wege = []; k.sitzende = []; k.uebende = []; k.schueler = 0; k.typ.fill(1); return k;
}
const feld = (k, x0, y0, x1, y1, fn) => { for (let y = Math.max(0, y0); y <= Math.min(k.h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(k.b - 1, x1); x++) fn(y * k.b + x, x, y); };
const boden = (k, x0, y0, x1, y1, code) => feld(k, x0, y0, x1, y1, (i) => { k.art[i] = code; if (code === C.erde || code === C.pflaster) k.typ[i] = 5; });
const fest = (k, x0, y0, x1, y1, typ) => feld(k, x0, y0, x1, y1, (i) => { k.fest[i] = 1; k.typ[i] = typ || 2; });
const frei = (k, x0, y0, x1, y1) => feld(k, x0, y0, x1, y1, (i) => { k.fest[i] = 0; if (k.typ[i] === 2 || k.typ[i] === 3) k.typ[i] = 1; });
const kreis = (k, cx, cy, r, fn) => feld(k, Math.floor(cx - r), Math.floor(cy - r), Math.ceil(cx + r), Math.ceil(cy + r), (i, x, y) => { if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r) fn(i, x, y); });
const wasser = (k, cx, cy, r) => kreis(k, cx, cy, r, (i) => { k.art[i] = C.teich; k.fest[i] = 1; k.typ[i] = 4; });
const zaun = (k, x0, y0, x1, y1, luecke) => feld(k, x0, y0, x1, y1, (i, x, y) => { if (x !== x0 && x !== x1 && y !== y0 && y !== y1) return; if (luecke && luecke(x, y)) return; k.fest[i] = 1; k.typ[i] = 7; });
const npc = (k, rolle, name, bild, x, y, extra) => k.objekte.push(Object.assign({ art: 'npc', rolle, name, bild, x, y }, extra || {}));
const tor = (k, nach, x, y, bx, by, text, extra) => k.objekte.push(Object.assign({ art: 'tor', nach, x, y, bx, by, text }, extra || {}));
// Ausgang am Kartenrand mit Lücke in Wand/Bäumen und Wegweiser
function randAusgang(k, seite, pos, nach, breite) {
  const b = k.b, h = k.h, w = breite || 2, Z = GEBIETE[nach], text = Z.name + (Array.isArray(Z.stufe) ? ' · Level ' + Z.stufe[0] + '–' + Z.stufe[1] : '');
  if (seite === 'S') { frei(k, pos - w, h - 4, pos + w - 1, h - 1); boden(k, pos - w, h - 5, pos + w - 1, h - 1, C.erde); tor(k, nach, pos, h - 0.75, w, 0.75, text, { rand: true, seite, schild: { x: pos, y: h - 3.4 } }); k.ankunft[nach] = { x: pos, y: h - 3 }; }
  if (seite === 'N') { frei(k, pos - w, 0, pos + w - 1, 3); boden(k, pos - w, 0, pos + w - 1, 4, C.erde); tor(k, nach, pos, 0.75, w, 0.75, text, { rand: true, seite, schild: { x: pos, y: 3.2 } }); k.ankunft[nach] = { x: pos, y: 3 }; }
  if (seite === 'W') { frei(k, 0, pos - w, 3, pos + w - 1); boden(k, 0, pos - w, 4, pos + w - 1, C.erde); tor(k, nach, 0.75, pos, 0.75, w, text, { rand: true, seite, schild: { x: 3.2, y: pos - 1.8 } }); k.ankunft[nach] = { x: 3, y: pos }; k.objekte.push({ art: 'wegweiser', x: 3.2, y: pos - 1.2, seite }); }
  if (seite === 'O') { frei(k, b - 4, pos - w, b - 1, pos + w - 1); boden(k, b - 5, pos - w, b - 1, pos + w - 1, C.erde); tor(k, nach, b - 0.75, pos, 0.75, w, text, { rand: true, seite, schild: { x: b - 3.2, y: pos - 1.8 } }); k.ankunft[nach] = { x: b - 3, y: pos }; k.objekte.push({ art: 'wegweiser', x: b - 3.2, y: pos - 1.2, seite }); }
}
function baumRand(k, R, dicke) {
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.b; x++) {
    if (x >= dicke && y >= dicke && x < k.b - dicke && y < k.h - dicke) continue;
    const i = y * k.b + x; k.fest[i] = 1; k.typ[i] = 3;
    if ((x * 3 + y * 5) % 4 === 0) { const art = R.wahl(['laubbaum', 'tanne', 'tanneDunkel', 'laubbaum']); const st = { laubbaum: [1, 3], tanne: [0.5, 4], tanneDunkel: [0.5, 3] }[art]; k.lpc.stuecke.push({ name: art, x: x - st[0], y: y - st[1], w: 3, h: 5, fy: y + 1 }); }
  }
}
const weg = (k, ax, ay, bx, by, r) => { const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2); for (let s = 0; s <= n; s++) { const x = ax + (bx - ax) * s / n, y = ay + (by - ay) * s / n; kreis(k, x, y, r, (i) => { if (k.art[i] !== C.pflaster && k.art[i] !== C.teich) { k.art[i] = C.erde; k.typ[i] = 5; } }); } };
const blumenbeet = (k, x0, y0, x1, y1) => boden(k, x0, y0, x1, y1, C.blumen);

// ============ Grundakademie Funkenhain (Campus) ============
export function baueCampus() {
  const b = 66, h = 54, k = neu('stadt', b, h), R = zufall('campus'); k.pflasterArt = 'steinplatten';
  baumRand(k, R, 2);
  // Mauer rundum (Steinmauer mit Gesicht nach innen) und Tore
  fest(k, 2, 2, b - 3, 2); fest(k, 2, 2, 2, h - 3); fest(k, b - 3, 2, b - 3, h - 3); fest(k, 2, h - 3, b - 3, h - 3);
  randAusgang(k, 'S', 33, 'wiese', 2); randAusgang(k, 'W', 28, 'klingenhalle', 2); randAusgang(k, 'O', 28, 'zauberturm', 2);
  k.lpc.wand = 'stein';
  for (const [x, y] of [[31, h - 4.6], [35, h - 4.6], [3.6, 25.4], [3.6, 30.6], [b - 4.6, 25.4], [b - 4.6, 30.6]]) stueck(k, 'standfackel', x - 0.5, y - 1);
  // Wege
  weg(k, 33, 9, 33, h - 3, 1.1); weg(k, 3, 28, b - 3, 28, 1.0); weg(k, 12, 15, 33, 22, 0.8); weg(k, 54, 15, 33, 22, 0.8); weg(k, 56, 24, 56, 28, 0.8); weg(k, 14, 37, 26, 28, 0.8);
  // Hauptgebäude (Norden): Dach, Fassaden, Prunktür, Türme
  fest(k, 15, 2, 50, 8);
  for (let x = 18; x <= 47; x++) { stueck(k, 'dachOben', x, 2); stueck(k, 'dachMitte', x, 3); stueck(k, 'dachMitte', x, 4, true); }
  stueck(k, 'fassadeFenster', 18, 5); stueck(k, 'fassadeBunt', 25, 5); stueck(k, 'tuerPrunk', 32, 5); stueck(k, 'fassadeBunt', 35, 5); stueck(k, 'fassadeFenster', 42, 5);
  stueck(k, 'turm', 15, -2); stueck(k, 'turm', 48, -2);
  stueck(k, 'wandfackel', 31, 6); stueck(k, 'wandfackel', 35, 6);
  for (const [x, f] of [[21, '#3d5fa8'], [28, '#a83d3d'], [38, '#a83d3d'], [45, '#3d5fa8']]) k.objekte.push({ art: 'banner', x: x + 0.5, y: 8.15, farbe: f });
  boden(k, 31, 9, 35, 10, C.pflaster);
  tor(k, 'halle', 33.5, 9.1, 1.1, 0.45, 'Große Halle', { tuer: true, schild: { x: 33.5, y: 4.6 } }); k.ankunft.halle = { x: 33.5, y: 11 };
  k.objekte.push({ art: 'brett', x: 28.5, y: 11.3 }); k.fest[11 * b + 28] = 1;
  // Hof mit Brunnen
  kreis(k, 33.5, 21.5, 5.2, (i) => { k.art[i] = C.pflaster; k.typ[i] = 5; }); wasser(k, 33.5, 21.5, 2.1); stueck(k, 'brunnenschale', 33, 20.2);
  k.lichter.push({ x: 33.5, y: 21, r: 2.2, farbe: '120,220,255', flacker: 0.2 });
  for (const [x, y] of [[27, 16], [40, 16], [27, 27], [40, 27]]) stueck(k, 'standfackel', x, y);
  // Lagerfeuer zum Rasten
  k.objekte.push({ art: 'feuer', x: 24.5, y: 23.5 }); k.fest[23 * b + 24] = 1; k.typ[23 * b + 24] = 2; k.lichter.push({ x: 24.5, y: 23.5, r: 3.4, farbe: '255,150,60', flacker: 1 });
  k.feuerPlatz = { x: 25.8, y: 22.6 }; stueck(k, 'holzstapel', 21.5, 23.5);
  // Reisestein
  k.objekte.push({ art: 'reisestein', x: 42.5, y: 23.5 }); k.fest[23 * b + 42] = 1; k.lichter.push({ x: 42.5, y: 23, r: 2, farbe: '140,200,255', flacker: 0.2 });
  // Schmiede (Westen)
  stueck(k, 'ziegelwand', 6, 10); stueck(k, 'ziegelwand', 9, 10); stueck(k, 'holztuer', 8, 11); stueck(k, 'fensterKlein', 10, 11); stueck(k, 'werkzeug', 6, 13);
  k.objekte.push({ art: 'feuer', x: 13.5, y: 13.5, esse: true }); k.fest[13 * b + 13] = 1; k.lichter.push({ x: 13.5, y: 13.5, r: 3.2, farbe: '255,120,30', flacker: 1 });
  npc(k, 'schmied', 'Schmied Bruno', 'nSchmied', 11.5, 14.4); stueck(k, 'fass', 5, 13); stueck(k, 'faesser3', 14.5, 10.5);
  // Laden und Marktstände (Osten)
  stueck(k, 'marktstand', 51, 9); stueck(k, 'faesser', 54.5, 10); stueck(k, 'kisten', 48, 10); stueck(k, 'marktstand2', 56, 9.5);
  npc(k, 'haendler', 'Händlerin Mira', 'nHaendler', 52.5, 14.6);
  // Schlafsaal (Osten)
  stueck(k, 'fassadeHoch', 52, 17); fest(k, 52, 17, 59, 23); frei(k, 55, 23, 55, 23);
  for (let x = 52; x <= 59; x++) stueck(k, 'dachOben', x, 16);
  tor(k, 'schlafsaal', 55.5, 23.4, 0.8, 0.45, 'Schlafsaal', { tuer: true, schild: { x: 55.5, y: 15.6 } }); k.ankunft.schlafsaal = { x: 55.5, y: 25 };
  // Übungshof für Neulinge (Südwesten)
  boden(k, 6, 34, 20, 44, C.sand); zaun(k, 6, 34, 20, 44, (x, y) => y === 34 && x >= 12 && x <= 14);
  for (const [px, py] of [[9, 37], [9, 40.5], [17, 37], [17, 40.5]]) k.puppen.push({ x: px, y: py, klasse: 'neuling' });
  k.objekte.push({ art: 'platz', klasse: 'neuling', x0: 7, y0: 35, x1: 20, y1: 44, text: 'Übungshof für Neulinge' }); k.objekte.push({ art: 'banner', x: 13.5, y: 34.1, farbe: '#c0a040' });
  // Gärten (Südosten): Beete, Hecken, Kirschbäume, Teich
  blumenbeet(k, 42, 34, 47, 37); blumenbeet(k, 50, 34, 55, 37); blumenbeet(k, 42, 41, 47, 44); blumenbeet(k, 50, 41, 55, 44);
  for (const [x, y] of [[41, 38], [44, 38], [52, 38], [55, 38]]) stueck(k, 'hecke', x, y);
  stueck(k, 'kirschbaumGross', 57, 32); stueck(k, 'kirschbaumGross2', 37, 39); stueck(k, 'kirschbaumGross', 58, 42); stueck(k, 'kirschbaum', 22, 34);
  wasser(k, 60, 47, 1.8); wasser(k, 58.6, 47.6, 1.5); stueck(k, 'seerosen', 58, 46.3, true); stueck(k, 'rohrkolben', 56.2, 45.6, true);
  // Bäume und Büsche im Hof
  for (const [n, x, y] of [['laubbaum', 22, 15], ['laubbaum', 43, 13], ['baumKlein', 6, 18], ['tanne', 5, 23], ['laubbaum', 23, 44], ['baumKlein', 28, 45], ['tanne', 62, 18]]) stueck(k, n, x, y);
  for (const [n, x, y] of [['busch', 16, 18], ['buschHell', 46, 18], ['busch', 29, 32], ['buschHell', 38, 32], ['busch', 4, 46]]) stueck(k, n, x, y);
  for (const [n, x, y] of [['pilze', 9, 47], ['fliegenpilz', 25, 41], ['steinchen', 47, 26]]) stueck(k, n, x, y);
  // Leute: Schüler laufen zwischen Häusern, Lehrer gehen über den Hof
  k.wege = [[33.5, 10.4, 'tuer'], [55.5, 24.6, 'tuer'], [33.5, 26.5], [26, 19], [41, 19], [13, 30], [50, 31], [33.5, 33], [11, 16], [52, 15], [46, 26]];
  k.schueler = 12;
  npc(k, 'lehrer', 'Lehrer Ole', 'nWeise', 37.5, 30.5, { fach: 'hof', leute: 'lehrer2' });
  k.tiere.push({ bild: 'nSchaf', x: 46.5, y: 46 }, { bild: 'nSchaf', x: 52.5, y: 47 }, { bild: 'nHund', x: 30.5, y: 25.5 });
  k.start = { x: 33.5, y: 25 };
  schichten(k, 'gras');
  return k;
}

// ============ Innenräume ============
// Innenraum: Nordwand 4 Kacheln dick (3 Reihen Wandgesicht), Seiten und Süden 1 dick. tueren: Türen in der Nordwand.
function innen(id, b, h, bodenArt, R) {
  const k = neu(id, b, h);
  feld(k, 0, 0, b - 1, h - 1, (i, x, y) => { if (y < 4 || x === 0 || x === b - 1 || y === h - 1) { k.fest[i] = 1; k.typ[i] = 2; } });
  k.lpc.vollBoden = bodenArt; k.lpc.reihe = []; k.lpc.ecken = {}; k.lpc.platten = []; k.lpc.wand = 'innen';
  k.dunkel = 0.22; k.innen = true; void R;
  return k;
}
function nordTuer(k, x, nach, text) {   // Tür in der Nordwand (Mitte x)
  k.lpc.extra.push({ art: 'tuer', x: x - 1, y: 1.6, w: 2, h: 2.4 });
  tor(k, nach, x, 4.25, 0.85, 0.35, text, { tuer: true, schild: { x, y: 1.4 } });
  k.ankunft[nach] = { x, y: 5.6 };
}
function suedTuer(k, x, nach, text) {
  frei(k, x - 1, k.h - 1, x, k.h - 1); k.typ[(k.h - 1) * k.b + x - 1] = 5; k.typ[(k.h - 1) * k.b + x] = 5;
  k.lpc.extra.push({ art: 'matte', x: x - 1, y: k.h - 1.7, w: 2, h: 1.7 });
  tor(k, nach, x, k.h - 0.4, 1.0, 0.4, text, { tuer: true, schild: { x, y: k.h - 1.9 } });
  k.ankunft[nach] = { x, y: k.h - 2.6 };
}
const teppich = (k, x0, y0, x1, y1, art) => k.lpc.extra.push({ art: 'teppich', x0, y0, x1, y1, muster: art || 'rot' });
const fenster = (k, x) => k.lpc.extra.push({ art: 'fenster', x, y: 1.4 });
const tafel = (k, x, w, text) => k.lpc.extra.push({ art: 'tafel', x, y: 1.5, w, text });
const wandBanner = (k, x, farbe) => k.objekte.push({ art: 'banner', x, y: 2.1, farbe });
const sitzt = (k, x, y, blick) => k.sitzende.push({ x, y, blick: blick || 2 });
const leuchter = (k, x, y) => stueck(k, 'leuchter', x - 0.5, y - 2.6);
const wandlicht = (k, x) => { stueck(k, 'wandleuchte', x - 0.5, 1.8, true); k.lichter.push({ x, y: 4.2, r: 3, farbe: '255,190,110', flacker: 1 }); };

export function baueHalle() {
  const b = 40, h = 22, k = innen('halle', b, h, 'steinplatten'), mx = 20;
  teppich(k, mx - 2, 5, mx + 1, h - 2, 'rot'); teppich(k, 4, 8, b - 5, 10, 'rot');
  nordTuer(k, 6, 'bibliothek', 'Bibliothek'); nordTuer(k, 13, 'unterricht1', 'Raum der Gefühle'); nordTuer(k, mx, 'rektorat', 'Rektorat');
  nordTuer(k, 27, 'unterricht2', 'Raum der Fächer'); nordTuer(k, 34, 'speisesaal', 'Speisesaal');
  suedTuer(k, mx, 'stadt', 'Hof');
  for (const x of [9.5, 16.5, 23.5, 30.5]) wandBanner(k, x, x < 20 ? '#3d5fa8' : '#a83d3d');
  for (const x of [3, 37]) fenster(k, x);
  for (const x of [8, 16, 24, 32]) for (const y of [13, 18]) stueck(k, 'saeuleInnen', x, y - 4);
  for (const [x, y] of [[4, 6], [36, 6], [4, 20], [36, 20]]) leuchter(k, x, y);
  for (const x of [10, 30]) wandlicht(k, x);
  stueck(k, 'topfpflanze', 2, 5); stueck(k, 'topfpflanze', 37, 5); stueck(k, 'vase', 12, 15); stueck(k, 'vase', 27, 15);
  k.objekte.push({ art: 'schrein', x: mx, y: 14.2, statue: true }); k.fest[14 * b + mx - 1] = 1; k.fest[14 * b + mx] = 1;
  npc(k, 'hausmeister', 'Hausmeister Kuno', 'nWache', 24.5, 18.5);
  k.wege = [[6, 5.5, 'tuer'], [13, 5.5, 'tuer'], [27, 5.5, 'tuer'], [34, 5.5, 'tuer'], [mx, h - 2.6, 'tuer'], [10, 12], [30, 12], [14, 17], [26, 17]];
  k.schueler = 8; k.start = { x: mx, y: h - 3 };
  return k;
}
export function baueBibliothek() {
  const b = 28, h = 17, k = innen('bibliothek', b, h, 'holz');
  suedTuer(k, 14, 'halle', 'Große Halle');
  for (let x = 1; x < b - 1; x++) if (x !== 13 && x !== 14) stueck(k, x % 3 ? 'regal' : 'regal2', x, 2);
  for (const y of [7, 10]) for (let x = 2; x < 12; x++) stueck(k, (x + y) % 3 ? 'regal2' : 'regal', x, y - 1);
  for (const y of [7, 10]) for (let x = 16; x < 26; x++) stueck(k, (x + y) % 3 ? 'regal' : 'regal2', x, y - 1);
  for (const [x, y] of [[6, 13], [19, 13]]) { stueck(k, 'tisch2', x, y - 1); stueck(k, 'stuhl', x - 1, y); stueck(k, 'stuhl2', x + 2, y); sitzt(k, x + 0.5, y - 0.75, 2); sitzt(k, x + 1.5, y - 0.75, 2); }
  stueck(k, 'tisch2', 12.5, 12); npc(k, 'lehrer', 'Bibliothekarin Wenke', 'nWeise', 13.5, 11.5, { fach: 'buch', leute: 'bibliothekarin' });
  for (const [x, y] of [[1.5, 15], [26.5, 15], [14, 8]]) leuchter(k, x, y);
  wandlicht(k, 7); wandlicht(k, 21);
  k.wege = [[14, h - 2.6, 'tuer'], [4, 8.6], [10, 11.6], [22, 8.6], [17, 11.6], [12, 14]];
  k.schueler = 3; k.start = { x: 14, y: h - 3 };
  return k;
}
export function baueSpeisesaal() {
  const b = 32, h = 18, k = innen('speisesaal', b, h, 'steinplatten');
  suedTuer(k, 16, 'halle', 'Große Halle');
  for (const ty of [7, 11]) for (const tx0 of [3, 17]) {
    for (let x = tx0; x < tx0 + 10; x += 2) stueck(k, 'tisch2', x, ty);
    for (let x = tx0; x < tx0 + 10; x += 2) { if ((x + ty) % 4) sitzt(k, x + 0.5, ty + 0.2, 2); if ((x + ty) % 3) sitzt(k, x + 1.5, ty + 2.6, 0); }
  }
  // Küche im Norden
  for (let x = 2; x <= 12; x++) stueck(k, x % 4 ? 'herd' : 'herd2', x, 3); stueck(k, 'ofenrohr', 6, 0.8, true); stueck(k, 'spuele', 13, 3); stueck(k, 'toepfe', 14, 3);
  stueck(k, 'tellerschrank', 20, 2); stueck(k, 'tellerschrank', 22, 2); stueck(k, 'kommode', 24, 2); stueck(k, 'faesser3', 27, 3); stueck(k, 'fass', 29.5, 3.2);
  npc(k, 'koch', 'Koch Benno', 'nKoch', 8.5, 5.5);
  for (const [x, y] of [[1.5, 16], [30.5, 16], [16, 9.6]]) leuchter(k, x, y);
  wandlicht(k, 18); wandlicht(k, 26);
  k.wege = [[16, h - 2.6, 'tuer'], [8, 6], [16, 6], [26, 6], [16, 15]]; k.schueler = 3; k.start = { x: 16, y: h - 3 };
  return k;
}
function klassenraum(id, titel, lehrer, fach, tafelText) {
  const b = 22, h = 15, k = innen(id, b, h, 'holz');
  suedTuer(k, 11, 'halle', 'Große Halle');
  tafel(k, 6, 10, tafelText); fenster(k, 2); fenster(k, 19);
  stueck(k, 'tisch2', 9.5, 5.2); npc(k, 'lehrer', lehrer, 'nWeise', 10.5, 7.4, { fach, titel, leute: fach === 'themen' ? 'lehrerin' : 'lehrer' });
  for (const y of [9, 11.6]) for (const x of [3, 7, 13, 17]) { stueck(k, 'stuhl', x, y - 0.55); if ((x + y) % 3 < 2) sitzt(k, x + 0.5, y + 0.25, 2); stueck(k, 'tischchen', x, y + 0.45); }
  stueck(k, 'regal', 1, 4.5); stueck(k, 'regal2', 20, 4.5); stueck(k, 'topfpflanze', 1, 11);
  wandlicht(k, 4); wandlicht(k, 17);
  k.start = { x: 11, y: h - 3 };
  return k;
}
export const baueUnterricht1 = () => klassenraum('unterricht1', 'Raum der Gefühle', 'Lehrerin Mara', 'themen', 'Gefühle · Grenzen · Mut');
export const baueUnterricht2 = () => klassenraum('unterricht2', 'Raum der Fächer', 'Lehrer Tomas', 'module', 'Deutsch · Mathe · Français');
export function baueRektorat() {
  const b = 18, h = 13, k = innen('rektorat', b, h, 'holz');
  teppich(k, 4, 6, 13, 10, 'blau');
  suedTuer(k, 9, 'halle', 'Große Halle');
  for (let x = 1; x < 17; x++) if (x < 7 || x > 10) stueck(k, x % 2 ? 'regal' : 'regal2', x, 2);
  fenster(k, 8); stueck(k, 'tisch2', 8, 6); npc(k, 'rektorin', 'Rektorin Funke', 'nWeise', 9, 5.4);
  stueck(k, 'sessel', 7, 9); stueck(k, 'sessel2', 10, 9); stueck(k, 'vase', 2, 9); stueck(k, 'topfpflanze', 15, 9); leuchter(k, 2, 7); leuchter(k, 15.5, 7);
  k.start = { x: 9, y: h - 3 };
  return k;
}
export function baueSchlafsaal() {
  const b = 26, h = 16, k = innen('schlafsaal', b, h, 'holz');
  teppich(k, 11, 5, 14, h - 2, 'rot');
  suedTuer(k, 13, 'stadt', 'Hof');
  for (const x of [2, 5, 8, 16, 19, 22]) { stueck(k, x % 2 ? 'bett2' : 'bett', x, 3.4); k.objekte.push({ art: 'bett', x: x + 1, y: 6.2 }); }
  for (const x of [2, 5, 8, 16, 19, 22]) { stueck(k, x % 2 ? 'bett' : 'bett2', x, 9); }
  stueck(k, 'kleiderschrank', 1, 12.2); stueck(k, 'kleiderschrank', 23, 12.2); stueck(k, 'truheGross', 5, 13); stueck(k, 'truheGross', 18, 13);
  fenster(k, 12); for (const x of [6, 20]) wandlicht(k, x);
  stueck(k, 'lampe', 11, 7); stueck(k, 'lampe', 14, 7);
  k.wege = [[13, h - 2.6, 'tuer'], [13, 7], [13, 11]]; k.schueler = 2; k.start = { x: 13, y: h - 3 };
  return k;
}

// ============ Klassen-Akademien ============
function akademie(id, b, h, grund, R) { const k = neu(id, b, h); baumRand(k, R, 2); k.dunkel = 0.05; void grund; return k; }
export function baueKlingenhalle() {
  const b = 46, h = 34, R = zufall('klingenhalle'), k = akademie('klingenhalle', b, h, 'gras', R); k.pflasterArt = 'steinplatten';
  // Festung: Steinmauer rundum, Pflasterhof, Sandringe
  fest(k, 3, 3, b - 4, 3); fest(k, 3, 3, 3, h - 4); fest(k, b - 4, 3, b - 4, h - 4); fest(k, 3, h - 4, b - 4, h - 4); k.lpc.wand = 'stein';
  randAusgang(k, 'O', 17, 'stadt', 2);
  boden(k, 4, 4, b - 5, h - 5, C.erde); boden(k, 20, 9, 25, h - 5, C.pflaster); boden(k, 4, 15, b - 5, 19, C.pflaster);
  fest(k, 4, 4, b - 5, 8);
  for (let x = 6; x <= 39; x++) { stueck(k, 'dachOben', x, 4); stueck(k, 'dachMitte', x, 5, true); }
  stueck(k, 'wandStein', 6, 6); stueck(k, 'torBogen', 10, 6); stueck(k, 'wandStein', 14, 6); stueck(k, 'wandStein', 30, 6); stueck(k, 'torBogen', 34, 6); stueck(k, 'wandStein', 38, 6);
  stueck(k, 'turm', 2, -1); stueck(k, 'turm', 41, -1);
  for (const [x, f] of [[19, '#a83d3d'], [23, '#c0c0d0'], [27, '#a83d3d']]) k.objekte.push({ art: 'banner', x: x + 0.5, y: 9.1, farbe: f });
  for (const [cx, cy] of [[13, 19], [32, 19]]) { kreis(k, cx, cy, 4.2, (i) => { k.art[i] = C.sand; k.typ[i] = 1; }); k.objekte.push({ art: 'ring', x: cx, y: cy + 0.2, r: 4.3 }); }
  k.uebende.push({ x: 11.6, y: 19, klasse: 'krieger', blick: 3 }, { x: 14.4, y: 19, klasse: 'krieger', blick: 1 }, { x: 31.6, y: 18, klasse: 'krieger', blick: 3 }, { x: 33.4, y: 20.4, klasse: 'krieger', blick: 1 });
  for (const [px, py] of [[8, 27], [12, 27], [16, 27], [29, 27], [33, 27], [37, 27]]) k.puppen.push({ x: px, y: py, klasse: 'krieger' });
  k.objekte.push({ art: 'platz', klasse: 'krieger', x0: 5, y0: 24, x1: 41, y1: 29, text: 'Übungsplatz' });
  npc(k, 'meister', 'Schwertmeisterin Hilde', 'nMeisterinKlinge', 22.5, 13, { klasse: 'krieger' });
  for (const [x, y] of [[6, 12], [39, 12], [6, 28], [39, 28], [22, 22]]) stueck(k, 'standfackel', x, y);
  stueck(k, 'faesser', 40, 15); stueck(k, 'kisten', 5, 15); stueck(k, 'holzstapel', 5, 21);
  k.objekte.push({ art: 'feuer', x: 22.5, y: 24.5 }); k.fest[24 * b + 22] = 1; k.lichter.push({ x: 22.5, y: 24.5, r: 3.4, farbe: '255,150,60', flacker: 1 }); k.feuerPlatz = { x: 23.8, y: 23.6 };
  k.wege = [[10, 11], [35, 11], [22, 16], [22, 26], [7, 22], [38, 22]]; k.schueler = 0;
  k.start = { x: b - 6, y: 17 };
  schichten(k, 'gras');
  return k;
}
export function baueBogenhof() {
  const b = 48, h = 36, R = zufall('bogenhof'), k = akademie('bogenhof', b, h, 'gras', R);
  randAusgang(k, 'O', 20, 'wiese', 2);
  // Hütte im Norden
  fest(k, 15, 3, 32, 10); for (let x = 15; x <= 32; x++) { stueck(k, 'dachOben', x, 3); stueck(k, 'dachMitte', x, 4); }
  stueck(k, 'fassadeHoch', 20, 4); stueck(k, 'ziegelwand', 15, 7); stueck(k, 'ziegelwand', 28, 7); stueck(k, 'ziegelwand', 30, 7);
  k.objekte.push({ art: 'banner', x: 18.5, y: 10.1, farbe: '#3a7a3a' }, { art: 'banner', x: 29.5, y: 10.1, farbe: '#3a7a3a' });
  weg(k, 24, 11, 24, 20, 1); weg(k, 24, 20, b - 3, 20, 1);
  // Schießbahnen mit Zielscheiben (zwei bewegen sich)
  for (let lane = 0; lane < 4; lane++) { const y = 24 + lane * 2.4; boden(k, 6, Math.floor(y), 40, Math.floor(y), C.erde); k.objekte.push({ art: 'zielscheibe', x: 40.5, y: y + 0.4, bahn: lane, wandert: lane % 2 === 1 }); k.fest[Math.floor(y) * b + 40] = 1; }
  zaun(k, 4, 22, 43, 33, (x, y) => (x === 4 && y >= 26 && y <= 28) || (y === 22 && x >= 22 && x <= 26));
  for (let lane = 0; lane < 4; lane++) k.uebende.push({ x: 8, y: 24.6 + lane * 2.4, klasse: 'jaeger', blick: 3, ziel: { x: 40.5, y: 24.6 + lane * 2.4 } });
  k.objekte.push({ art: 'platz', klasse: 'jaeger', x0: 5, y0: 23, x1: 20, y1: 33, text: 'Schießbahn' });
  for (const [px, py] of [[12, 14], [15, 15], [34, 14]]) k.puppen.push({ x: px, y: py, klasse: 'jaeger' });
  npc(k, 'meister', 'Bogenmeister Arno', 'nMeisterBogen', 24.5, 13, { klasse: 'jaeger' });
  for (const [n, x, y] of [['laubbaum', 6, 8], ['tanne', 9, 12], ['laubbaum', 38, 9], ['tanneDunkel', 41, 13], ['baumKlein', 6, 16], ['laubbaum', 36, 15]]) stueck(k, n, x, y);
  for (const [n, x, y] of [['heuballen', 42, 24], ['heuballen', 42, 28], ['holzstapel', 32, 11], ['faesser', 13, 10]]) stueck(k, n, x, y);
  k.objekte.push({ art: 'feuer', x: 30.5, y: 16.5 }); k.fest[16 * b + 30] = 1; k.lichter.push({ x: 30.5, y: 16.5, r: 3.4, farbe: '255,150,60', flacker: 1 }); k.feuerPlatz = { x: 31.8, y: 15.6 };
  k.wege = []; k.start = { x: b - 6, y: 20 };
  schichten(k, 'gras');
  return k;
}
export function baueZauberturm() {
  const b = 46, h = 36, R = zufall('zauberturm'), k = akademie('zauberturm', b, h, 'gras', R);
  randAusgang(k, 'W', 20, 'stadt', 2);
  // See rundum, Insel mit Steg
  for (let y = 3; y < h - 3; y++) for (let x = 3; x < b - 3; x++) { const d = Math.hypot((x - 27) / 1.25, y - 18); if (d > 12.5 && d < 17 && !(y >= 18 && y <= 21 && x < 20)) { const i = y * b + x; k.art[i] = C.teich; k.fest[i] = 1; k.typ[i] = 4; } }
  weg(k, 3, 20, 18, 20, 1.2);
  kreis(k, 27, 18.5, 11, (i) => { if (k.art[i] !== C.teich) { k.art[i] = C.pflaster; k.typ[i] = 5; } });
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { const i = y * b + x; if (k.art[i] === C.teich && Math.hypot((x - 27) / 1.25, y - 18) > 16) k.art[i] = C.teich; }
  // Turm
  k.objekte.push({ art: 'zauberturm', x: 27.5, y: 11.5 }); fest(k, 25, 7, 29, 11);
  // Zauberkreise und schwebende Lichter
  for (const [cx, cy, f] of [[19, 22, '170,120,255'], [35, 22, '120,200,255'], [27, 25, '255,170,90']]) { k.objekte.push({ art: 'zauberkreis', x: cx, y: cy, farbe: f }); k.lichter.push({ x: cx, y: cy, r: 2.4, farbe: f, flacker: 0.3 }); }
  for (const [x, y] of [[21, 14], [33, 14], [27, 28]]) k.objekte.push({ art: 'feenlicht', x, y });
  k.uebende.push({ x: 17.5, y: 22, klasse: 'magier', blick: 3, ziel: { x: 20.5, y: 22 } }, { x: 36.5, y: 22, klasse: 'magier', blick: 1, ziel: { x: 33.5, y: 22 } }, { x: 25, y: 26.5, klasse: 'magier', blick: 3, ziel: { x: 28, y: 25 } });
  for (const [px, py] of [[20.5, 17], [34, 17]]) k.puppen.push({ x: px, y: py, klasse: 'magier' });
  k.objekte.push({ art: 'platz', klasse: 'magier', x0: 17, y0: 14, x1: 37, y1: 28, text: 'Zauberkreis' });
  npc(k, 'meister', 'Zaubermeisterin Ilka', 'nMeisterinZauber', 27.5, 14.4, { klasse: 'magier' });
  for (const [n, x, y] of [['laubbaum', 5, 6], ['tanne', 40, 6], ['laubbaum', 5, 28], ['tanneDunkel', 40, 28]]) stueck(k, n, x, y);
  stueck(k, 'seerosen', 9, 9, true); stueck(k, 'seerosen', 38, 26, true);
  k.objekte.push({ art: 'feuer', x: 22.5, y: 18.5 }); k.fest[18 * b + 22] = 1; k.lichter.push({ x: 22.5, y: 18.5, r: 3.4, farbe: '255,150,60', flacker: 1 }); k.feuerPlatz = { x: 23.8, y: 19.6 };
  k.wege = []; k.dunkel = 0.18; k.start = { x: 5, y: 20 };
  schichten(k, 'gras');
  return k;
}
export const ORTE = { halle: baueHalle, bibliothek: baueBibliothek, speisesaal: baueSpeisesaal, unterricht1: baueUnterricht1, unterricht2: baueUnterricht2, rektorat: baueRektorat, schlafsaal: baueSchlafsaal, klingenhalle: baueKlingenhalle, bogenhof: baueBogenhof, zauberturm: baueZauberturm };
void fackelPfahl;
