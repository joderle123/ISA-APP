// Prüfungs-Training Mathe · Modul 5 „Negative Zahlen, Dreisatz und Flächen“ (Inhalte: Mathe-Programm M5, tools/hefte/daten/mathe-programm.json, Modulheft mathe-m5.mjs)
// 6 Etappen = 6 Teile des Tests, zusammen 60 Punkte. Jede Karte erzeugt neue Zahlen; Stufe 0 = antippen, ab Stufe 1/2 = selbst rechnen.
// Bilder: eigene SVGs (weißer Hintergrund, dunkle Schrift). Kreis: immer mit π ≈ 3,14 – so sind alle Ergebnisse genau (höchstens 2 Stellen nach dem Komma).
import { esc, zufall, mischen, ganz, wahlAus, zahl, lead, achtung, trick, regeln, soTest, tabelle } from './pruefung-hilfe.js';

// ---------- kleine Bausteine ----------
const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const rund = (x) => Math.round(x * 1e6) / 1e6;
const Z = (n) => zahl(rund(n));
const ein = (n) => Z(n).replace('−', '-');            // so tippt man die Zahl: Minus von der Tastatur
const T = (frage, wert, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [ein(wert)], muster: Z(wert), zahl: true, warum, ...x });
const B = (t) => '<b class="pt-zahl">' + t + '</b>';
// Erklär-Bausteine: Schritte zum Nachmachen und ein vorgerechnetes Beispiel mit allen Zwischenschritten
const SO = (schritte) => '<div class="pf-regeln"><p><b>So gehst du vor:</b></p>' + schritte.map((s, i) => '<p>' + (i + 1) + '. ' + s + '</p>').join('') + '</div>';
const BSP = (titel, zeilen) => '<div class="pf-regeln pt-bsp"><p><b>✏️ Beispiel: ' + titel + '</b></p>' + zeilen.map((z) => '<p>' + z + '</p>').join('') + '</div>';
const VZ = (n) => (n > 0 ? '+' + Z(n) : Z(n));         // mit Vorzeichen: +3, −5
const geld = (x) => zahl(rund(x), 2);
const PI = '<b>π ≈ 3,14</b>';
// falsche Zahl-Optionen: ohne die richtige, nur endliche Werte (Doppelte entfernt wahlAus)
const FZ = (r, xs, e = '', f = Z) => xs.filter((x) => Number.isFinite(x) && Math.abs(x - r) > 1e-9).map((x) => f(x) + e);

// ---------- SVG-Bilder (weißer Hintergrund, dunkle Schrift) ----------
const DK = '#1d2233', ROT = '#e0507a', BLAU = '#3a6fd8', GRUEN = '#2f8a5a', ORANGE = '#c8641e', FUELL = '#dcecff';
const r1 = (v) => Math.round(v * 10) / 10;
const svg = (w, h, inhalt, label) => '<svg viewBox="0 0 ' + r1(w) + ' ' + r1(h) + '" width="' + Math.round(w) + '" class="pt-svg" role="img" aria-label="' + label + '"><rect x="0" y="0" width="' + r1(w) + '" height="' + r1(h) + '" rx="12" fill="#fff"/>' + inhalt + '</svg>';
const tx = (x, y, t, { g = 15, f = DK, a = 'middle', w = 700 } = {}) => '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + g + '" font-weight="' + w + '" text-anchor="' + a + '" fill="' + f + '" paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round">' + t + '</text>';
const li = (x1, y1, x2, y2, f = DK, b = 2, extra = '') => '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + f + '" stroke-width="' + b + '"' + extra + '/>';
const GESTR = ' stroke-dasharray="6 5"';
const flaeche = (pts, fill = FUELL, f = DK, b = 3) => '<path d="M' + pts.map(([x, y]) => r1(x) + ' ' + r1(y)).join(' L') + ' Z" fill="' + fill + '" stroke="' + f + '" stroke-width="' + b + '" stroke-linejoin="round"/>';
const rechterW = (x, y, sx, sy, s = 11) => '<path d="M' + r1(x + sx * s) + ' ' + r1(y) + ' L' + r1(x + sx * s) + ' ' + r1(y + sy * s) + ' L' + r1(x) + ' ' + r1(y + sy * s) + '" fill="none" stroke="' + DK + '" stroke-width="1.5"/>';

// Zahlenstrahl mit negativen Zahlen: marken = [[Wert, Text, Farbe?]], sprung = [von, bis, Text]
function strahl(a, b, marken = [], { jeder = null, sprung = null } = {}) {
  const w = 540, h = sprung ? 132 : 100, x0 = 30, x1 = w - 34, y = h - 44, X = (v) => x0 + (v - a) / (b - a) * (x1 - x0);
  const j = jeder || (b - a <= 12 ? 1 : b - a <= 26 ? 2 : 5);
  let s = li(12, y, w - 16, y, DK, 3) + '<path d="M' + (w - 18) + ' ' + (y - 7) + ' L' + (w - 6) + ' ' + y + ' L' + (w - 18) + ' ' + (y + 7) + ' Z" fill="' + DK + '"/>';
  for (let v = a; v <= b; v++) {
    const l = v === 0 ? 13 : v % j === 0 ? 9 : 5;
    s += li(X(v), y - l, X(v), y + l, DK, v === 0 ? 3 : 2);
    if (v % j === 0) s += tx(X(v), y + 30, Z(v), { g: 14, w: v === 0 ? 900 : 600 });
  }
  marken.forEach(([v, t, f = ROT]) => { const xx = X(v); s += '<path d="M' + r1(xx) + ' ' + (y - 13) + ' L' + r1(xx - 7) + ' ' + (y - 27) + ' L' + r1(xx + 7) + ' ' + (y - 27) + ' Z" fill="' + f + '"/>' + tx(xx, y - 32, esc(t), { g: 15, f, w: 900 }); });
  if (sprung) {
    const [v1, v2, t] = sprung, xa = X(v1), xb = X(v2);
    s += '<circle cx="' + r1(xa) + '" cy="' + y + '" r="6" fill="' + BLAU + '"/><path d="M' + r1(xa) + ' ' + (y - 8) + ' Q' + r1((xa + xb) / 2) + ' ' + (y - 76) + ' ' + r1(xb) + ' ' + (y - 10) + '" fill="none" stroke="' + ROT + '" stroke-width="3"/>' +
      '<path d="M' + r1(xb - 6) + ' ' + (y - 21) + ' L' + r1(xb + 6) + ' ' + (y - 21) + ' L' + r1(xb) + ' ' + (y - 8) + ' Z" fill="' + ROT + '"/>' + tx((xa + xb) / 2, y - 50, esc(t), { g: 17, f: ROT, w: 900 });
  }
  return svg(w, h, s, 'Zahlenstrahl');
}
// Thermometer von −10 °C bis +10 °C
function thermo(t, von = -10, bis = 10) {
  const w = 150, h = 290, yT = 22, yB = 222, xr = 62, Y = (v) => yB - (v - von) / (bis - von) * (yB - yT);
  let s = '<rect x="' + (xr - 11) + '" y="' + (yT - 12) + '" width="22" height="' + (yB - yT + 40) + '" rx="11" fill="#eef2fa" stroke="' + DK + '" stroke-width="2"/>' +
    '<circle cx="' + xr + '" cy="' + (yB + 38) + '" r="18" fill="' + ROT + '" stroke="' + DK + '" stroke-width="2"/>' +
    '<rect x="' + (xr - 5) + '" y="' + r1(Y(t)) + '" width="10" height="' + r1(yB + 30 - Y(t)) + '" fill="' + ROT + '"/>';
  for (let v = von; v <= bis; v++) { const yy = Y(v), f5 = v % 5 === 0; s += li(xr + 13, yy, xr + 13 + (v === 0 ? 22 : f5 ? 16 : 8), yy, DK, v === 0 ? 3 : f5 ? 2 : 1.2); if (f5) s += tx(xr + 40, yy + 5, Z(v), { g: 14, a: 'start', w: v === 0 ? 900 : 600 }); }
  return svg(w, h, s + tx(xr - 20, yT + 4, '°C', { a: 'end' }), 'Thermometer');
}
// Gerade durch zwei Punkte auf das Quadrat [0, n] × [0, n] zuschneiden
function zuschneiden(x1, y1, x2, y2, n) {
  const dx = x2 - x1, dy = y2 - y1; let t0 = -1e9, t1 = 1e9;
  for (const [p, d] of [[x1, dx], [y1, dy]]) {
    if (d === 0) { if (p < 0 || p > n) return null; continue; }
    let u = (0 - p) / d, v = (n - p) / d; if (u > v) [u, v] = [v, u];
    t0 = Math.max(t0, u); t1 = Math.min(t1, v);
  }
  return t0 > t1 ? null : [x1 + t0 * dx, y1 + t0 * dy, x1 + t1 * dx, y1 + t1 * dy];
}
// Koordinatensystem 0 … n: punkte = [[Name, x, y, Farbe]], geraden = [[x1, y1, x2, y2, Farbe]] (ganz durchgezogen), strecken = [[x1, y1, x2, y2, Farbe, gestrichelt]]
function gitter(punkte = [], { n = 6, geraden = [], strecken = [], zug = null, ax = ['x', 'y'] } = {}) {
  const k = 34, ml = 34, mt = 26, mr = 38, mb = 32, w = ml + n * k + mr, h = mt + n * k + mb, X = (x) => ml + x * k, Y = (y) => mt + (n - y) * k;
  let s = '';
  for (let i = 0; i <= n; i++) s += li(X(i), Y(0), X(i), Y(n), '#d3d9e6', 1) + li(X(0), Y(i), X(n), Y(i), '#d3d9e6', 1);
  s += li(X(0), Y(0), X(n) + 20, Y(0), DK, 2.5) + '<path d="M' + (X(n) + 28) + ' ' + Y(0) + ' L' + (X(n) + 18) + ' ' + (Y(0) - 6) + ' L' + (X(n) + 18) + ' ' + (Y(0) + 6) + ' Z" fill="' + DK + '"/>';
  s += li(X(0), Y(0), X(0), Y(n) - 14, DK, 2.5) + '<path d="M' + X(0) + ' ' + (Y(n) - 22) + ' L' + (X(0) - 6) + ' ' + (Y(n) - 12) + ' L' + (X(0) + 6) + ' ' + (Y(n) - 12) + ' Z" fill="' + DK + '"/>';
  for (let i = 0; i <= n; i++) { s += tx(X(i), Y(0) + 19, i, { g: 13, w: 600 }); if (i) s += tx(X(0) - 8, Y(i) + 5, i, { g: 13, w: 600, a: 'end' }); }
  s += tx(X(n) + 22, Y(0) - 10, ax[0], { g: 14, w: 800 }) + tx(X(0) + 12, Y(n) - 12, ax[1], { g: 14, w: 800, a: 'start' });
  geraden.forEach(([x1, y1, x2, y2, f = ROT]) => { const c = zuschneiden(x1, y1, x2, y2, n); if (c) s += li(X(c[0]), Y(c[1]), X(c[2]), Y(c[3]), f, 3.5); });
  strecken.forEach(([x1, y1, x2, y2, f = BLAU, gestr = false]) => { s += li(X(x1), Y(y1), X(x2), Y(y2), f, 3, gestr ? GESTR : ''); });
  if (zug) s += '<polyline points="' + zug.map(([x, y]) => r1(X(x)) + ',' + r1(Y(y))).join(' ') + '" fill="none" stroke="' + ROT + '" stroke-width="3.5" stroke-linejoin="round"/>';
  punkte.forEach(([name, x, y, f = ROT]) => { s += '<circle cx="' + X(x) + '" cy="' + Y(y) + '" r="5.5" fill="' + f + '"/>' + (name ? tx(X(x) + 8, Y(y) - 8, esc(name), { g: 15, f, w: 900, a: 'start' }) : ''); });
  return svg(w, h, s, 'Koordinatensystem');
}
// Parallelogramm (Skizze, nicht maßstabsgetreu): g unten, h gestrichelt, s schräge Seite links
function paraBild({ g, h, s, lg, lh = null, ls = null }) {
  const dx = Math.min(s > h ? Math.sqrt(s * s - h * h) : h * 0.45, g * 0.5), k = Math.min(250 / (g + dx), 130 / h, 32), x0 = 100, yb = 24 + h * k, w = x0 + (g + dx) * k + 90, H = yb + 36;
  const A = [x0, yb], Bp = [x0 + g * k, yb], C = [x0 + (g + dx) * k, yb - h * k], D = [x0 + dx * k, yb - h * k];
  let t = flaeche([A, Bp, C, D]);
  if (lh) t += li(D[0], D[1], D[0], yb, ROT, 2.5, GESTR) + rechterW(D[0], yb, 1, -1) + tx(D[0] + 8, yb - h * k / 2 + 5, lh, { a: 'start', f: ROT });
  t += tx((A[0] + Bp[0]) / 2, yb + 24, lg);
  if (ls) t += tx((A[0] + D[0]) / 2 - 10, (A[1] + D[1]) / 2 + 5, ls, { a: 'end', f: BLAU });
  return svg(w, H, t, 'Parallelogramm');
}
// Trapez (Skizze): a unten, c oben (parallel), p = Versatz der oberen Seite nach rechts
function trapezBild({ a, c, h, p = null, lA, lC, lH = null, lB = null, lD = null }) {
  if (p == null) p = (a - c) / 2;
  const k = Math.min(250 / a, 120 / h, 30), x0 = 100, yb = 32 + h * k, w = x0 + a * k + 100, H = yb + 34;
  const A = [x0, yb], Bp = [x0 + a * k, yb], C = [x0 + (p + c) * k, yb - h * k], D = [x0 + p * k, yb - h * k];
  let t = flaeche([A, Bp, C, D]);
  if (lH) { const xh = D[0] + Math.min(c * k * 0.3, 40); t += li(xh, D[1], xh, yb, ROT, 2.5, GESTR) + rechterW(xh, yb, 1, -1) + tx(xh + 8, yb - h * k * 0.3 + 5, lH, { a: 'start', f: ROT }); }
  t += tx((A[0] + Bp[0]) / 2, yb + 24, lA) + tx((D[0] + C[0]) / 2, D[1] - 9, lC);
  if (lD) t += tx(A[0] + (D[0] - A[0]) * 0.6 - 8, yb - h * k * 0.6 + 5, lD, { a: 'end', f: BLAU });
  if (lB) t += tx(Bp[0] + (C[0] - Bp[0]) * 0.6 + 8, yb - h * k * 0.6 + 5, lB, { a: 'start', f: BLAU });
  return svg(w, H, t, 'Trapez');
}
// Haus = Rechteck + Dreieck
function hausBild(sb, wd, d, e) {
  const k = Math.min(220 / sb, 170 / (wd + d), 28), x0 = 80, yb = 20 + (wd + d) * k, w = x0 + sb * k + 90, H = yb + 34, yw = yb - wd * k, sp = [x0 + sb * k / 2, yb - (wd + d) * k];
  let t = flaeche([[x0, yb], [x0 + sb * k, yb], [x0 + sb * k, yw], [x0, yw]]) + flaeche([[x0, yw], [x0 + sb * k, yw], sp], '#ffe1d6');
  t += li(sp[0], sp[1], sp[0], yw, ROT, 2.5, GESTR) + rechterW(sp[0], yw, 1, -1) + tx(sp[0] + 8, (sp[1] + yw) / 2 + 6, d + ' ' + e, { a: 'start', f: ROT });
  return svg(w, H, t + tx(x0 + sb * k / 2, yb + 24, sb + ' ' + e) + tx(x0 - 8, (yb + yw) / 2 + 5, wd + ' ' + e, { a: 'end' }), 'Haus aus Rechteck und Dreieck');
}
// L-Form = großes Rechteck a × bb ohne die Ecke c × d (oben rechts)
function lBild(a, bb, c, d, e) {
  const k = Math.min(230 / a, 160 / bb, 28), x0 = 80, yb = 34 + bb * k, w = x0 + a * k + 80, H = yb + 34, xa = x0 + a * k, yt = yb - bb * k;
  let t = flaeche([[x0, yb], [xa, yb], [xa, yt + d * k], [xa - c * k, yt + d * k], [xa - c * k, yt], [x0, yt]]) + li(xa - c * k, yt, xa, yt, DK, 1.5, GESTR) + li(xa, yt, xa, yt + d * k, DK, 1.5, GESTR);
  t += tx((x0 + xa) / 2, yb + 24, a + ' ' + e) + tx(x0 - 8, (yb + yt) / 2 + 5, bb + ' ' + e, { a: 'end' }) + tx(xa - c * k / 2, yt - 8, c + ' ' + e, { f: ROT }) + tx(xa + 8, yt + d * k / 2 + 5, d + ' ' + e, { a: 'start', f: ROT });
  return svg(w, H, t, 'L-Form');
}
// Rechteck mit Loch (Quadrat oder Kreis)
function lochBild(a, bb, s, e, kreis = false) {
  const k = Math.min(230 / a, 150 / bb, 26), x0 = 80, yb = 22 + bb * k, w = x0 + a * k + 40, H = yb + 34, yt = yb - bb * k, cx = x0 + a * k / 2, cy = (yb + yt) / 2;
  let t = flaeche([[x0, yb], [x0 + a * k, yb], [x0 + a * k, yt], [x0, yt]]);
  if (!kreis) { const q = s * k / 2; t += flaeche([[cx - q, cy - q], [cx + q, cy - q], [cx + q, cy + q], [cx - q, cy + q]], '#fff', ROT, 2.5) + tx(cx, cy - q - 7, s + ' ' + e, { f: ROT }); }
  else t += '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(s * k) + '" fill="#fff" stroke="' + ROT + '" stroke-width="2.5"/>' + li(cx, cy, cx + s * k, cy, ROT, 2) + tx(cx, cy + s * k + 17, 'r = ' + s + ' ' + e, { f: ROT, g: 14 });
  return svg(w, H, t + tx(cx, yb + 24, a + ' ' + e) + tx(x0 - 8, cy + 5, bb + ' ' + e, { a: 'end' }), 'Rechteck mit Loch');
}
// Kreis mit Radius (art 'r') oder Durchmesser (art 'd')
function kreisBild(art, label) {
  const cx = 120, cy = 95, R = 72;
  let t = '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="' + FUELL + '" stroke="' + DK + '" stroke-width="3"/><circle cx="' + cx + '" cy="' + cy + '" r="4" fill="' + DK + '"/>' + tx(cx - 6, cy - 8, 'M', { a: 'end', g: 14 });
  if (art === 'r') t += li(cx, cy, cx + R, cy, ROT, 3.5) + tx(cx + R / 2, cy - 9, label, { f: ROT });
  else t += li(cx - R, cy, cx + R, cy, ROT, 3.5) + tx(cx, cy + 24, label, { f: ROT });
  return svg(240, 190, t, 'Kreis');
}
// Halbkreis oder Rechteck mit Halbkreis rechts
function halbBild(art, r, a, e) {
  if (art === 'halb') {
    const cx = 140, cy = 128, R = 100;
    const t = '<path d="M' + (cx - R) + ' ' + cy + ' A' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + cy + ' Z" fill="' + FUELL + '" stroke="' + DK + '" stroke-width="3"/>' + li(cx, cy, cx + R, cy, ROT, 3.5) + '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="' + DK + '"/>' + tx(cx + R / 2, cy - 9, 'r = ' + r + ' ' + e, { f: ROT });
    return svg(280, 150, t, 'Halbkreis');
  }
  const k = Math.min(190 / (a + r), 140 / (2 * r), 26), x0 = 80, yt = 34, yb = yt + 2 * r * k, xr = x0 + a * k, H = yb + 34, w = xr + r * k + 40;
  let t = flaeche([[x0, yb], [xr, yb], [xr, yt], [x0, yt]]) + '<path d="M' + r1(xr) + ' ' + r1(yt) + ' A' + r1(r * k) + ' ' + r1(r * k) + ' 0 0 1 ' + r1(xr) + ' ' + r1(yb) + ' Z" fill="#ffe1d6" stroke="' + DK + '" stroke-width="3"/>';
  t += li(xr, (yt + yb) / 2, xr + r * k, (yt + yb) / 2, ROT, 3) + tx(xr + r * k / 2 + 4, (yt + yb) / 2 - 8, 'r = ' + r + ' ' + e, { f: ROT, g: 13 });
  return svg(w, H, t + tx((x0 + xr) / 2, yt - 9, a + ' ' + e) + tx(x0 - 8, (yt + yb) / 2 + 5, 2 * r + ' ' + e, { a: 'end' }), 'Rechteck mit Halbkreis');
}

// ---------- Etappe 1: Negative Zahlen ----------
const UNTER = [['Es ist <b>%n Grad unter null</b>.', '°C', 15], ['Das Auto parkt in der Tiefgarage, <b>%n Etagen unter dem Erdgeschoss</b>.', '', 4], ['Ein Taucher ist <b>%n m unter dem Meeresspiegel</b>.', 'm', 30],
  ['Auf dem Konto fehlen <b>%n €</b> – das sind Schulden.', '€', 90], ['In der Nacht sinkt die Temperatur auf <b>%n Grad unter null</b>.', '°C', 15], ['Ein U-Boot fährt <b>%n m unter der Wasseroberfläche</b>.', 'm', 90]];
const UEBER = [['Es ist <b>%n Grad über null</b>.', '°C', 30], ['Auf dem Konto sind <b>%n €</b> Guthaben.', '€', 90], ['Der Aufzug fährt in den <b>%n. Stock über dem Erdgeschoss</b>.', '', 9]];
const ZEIT = [['Morgens', 'mittags'], ['Um 6 Uhr', 'um 12 Uhr'], ['Am Abend', 'in der Nacht'], ['Am Montag', 'am Dienstag'], ['Gestern', 'heute']];
const ohne0 = (a, b) => { let v; do v = ganz(a, b); while (v === 0); return v; };
const E1 = {
  id: 'negativ', t: 'Negative Zahlen', sy: '🌡', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 10,
  imTest: [['Schreib als Zahl mit Vorzeichen.'], ['Setze < oder > ein. Ordne die Zahlen.'], ['Berechne die Temperaturänderung.']],
  regeln: [
    { t: 'Zahlen unter null', kurz: 'Unter null → <b>Minus</b> davor: 5 Grad unter null = −5 °C. Negative Zahlen liegen links von der 0.',
      html: () => lead('<b>Negative Zahlen</b> liegen <b>unter null</b>. Du schreibst ein <b>Minus</b> davor. Du findest sie beim Thermometer, im Parkhaus und auf dem Konto.') +
        strahl(-6, 6, [[-5, '−5'], [3, '+3', BLAU]]) +
        SO(['Lies: Liegt der Wert <b>unter</b> null (unter dem Erdgeschoss, Schulden)? Dann Minus davor.', 'Liegt er <b>über</b> null? Dann Plus davor – oder gar kein Zeichen.', 'Auf dem Zahlenstrahl: rechts von der 0 positiv, links von der 0 negativ.']) +
        BSP('drei Sätze', ['7 Grad unter null → <b>−7 °C</b>', 'Etage 2 unter dem Erdgeschoss → <b>−2</b>', 'Etage 3 über dem Erdgeschoss → <b>+3</b> (oder 3)']) +
        achtung('Je größer die Zahl nach dem Minus, desto <b>tiefer</b>: −10 liegt tiefer als −3.') +
        soTest('Schreib als Zahl mit Vorzeichen.', '', 'Es ist 6 Grad unter null.', '<b>−6 °C</b>'),
      aufgaben: ['alltag', 'thermo'] },
    { t: 'Vergleichen und ordnen', kurz: '<b>Weiter rechts = größer.</b> −2 > −8, weil −2 näher an der 0 liegt. Jede positive Zahl ist größer als jede negative.',
      html: () => lead('Auf dem Zahlenstrahl gilt immer: Die Zahl <b>weiter rechts</b> ist größer.') +
        strahl(-10, 4, [[-8, '−8'], [-2, '−2', BLAU]]) +
        SO(['Stell dir die Zahlen auf dem Zahlenstrahl vor.', 'Die Zahl weiter <b>rechts</b> ist größer.', 'Jede positive Zahl und die 0 sind größer als jede negative Zahl.']) +
        BSP('−8 ▢ −2', ['−2 liegt weiter rechts (näher an der 0).', '→ <b>−8 &lt; −2</b> (−8 °C ist kälter)']) +
        regeln(['Ordnen von klein nach groß: <b>−7 &lt; −3 &lt; 0 &lt; 2 &lt; 5</b>']) +
        achtung('−8 ist <b>nicht</b> größer als −2, nur weil 8 größer als 2 ist. −8 °C ist kälter – also kleiner!') +
        soTest('Setze < oder > ein. Ordne die Zahlen.', '', '−6 ▢ −2', '<b>−6 &lt; −2</b>'),
      aufgaben: ['vergleichN', 'vergleichN', 'ordnenN'] },
    { t: 'Änderungen: Schritte zählen', kurz: 'Änderung = Schritte auf dem Zahlenstrahl. Über die 0? In zwei Teilen zählen: von −4 bis +3 sind es 4 + 3 = 7.',
      html: () => lead('Wie viel Grad ist es wärmer oder kälter geworden? Du zählst die <b>Schritte</b> vom Start bis zum Ziel.') +
        strahl(-6, 5, [[-4, 'Start', BLAU], [3, 'Ziel']]) +
        SO(['Liegen Start und Ziel auf <b>verschiedenen</b> Seiten der 0? Zähl erst bis 0, dann weiter – und addiere.', 'Liegen beide auf der <b>gleichen</b> Seite? Große Zahl − kleine Zahl (ohne Vorzeichen).', 'Wärmer → Änderung mit Plus (+7 °C). Kälter → mit Minus (−7 °C).']) +
        BSP('von −4 °C bis +3 °C', ['von −4 bis 0: <b>4</b> Schritte', 'von 0 bis +3: <b>3</b> Schritte', '4 + 3 = <b>7 Grad wärmer</b> → Änderung +7 °C']) +
        regeln(['Beide unter null: von −8 °C bis −3 °C → 8 − 3 = <b>5 Grad wärmer</b>']) +
        achtung('Über die 0 darfst du nicht einfach abziehen: von −4 bis +3 sind es nicht 4 − 3 = 1, sondern 4 + 3 = <b>7</b>.') +
        soTest('Berechne die Temperaturänderung.', '', 'Morgens −6 °C, mittags +4 °C. Um wie viel Grad ist es wärmer?', '6 + 4 = <b>10 Grad</b>'),
      aufgaben: ['aenderung', 'aenderung'] },
    { t: 'Neue Temperatur, neuer Kontostand', kurz: 'Wärmer / einzahlen → nach <b>oben</b> zählen. Kälter / abheben → nach <b>unten</b> zählen. 3 °C, 7 Grad kälter → −4 °C.',
      html: () => lead('Du kennst den Start und die Änderung. Dann gehst du auf dem Zahlenstrahl nach <b>oben</b> (plus) oder nach <b>unten</b> (minus).') +
        SO(['Wärmer, einzahlen, höher → <b>plus</b> (nach oben). Kälter, abheben, tiefer → <b>minus</b> (nach unten).', 'Kommst du an der 0 vorbei? Zähl zuerst bis zur 0.', 'Zähl dann den Rest weiter.']) +
        BSP('3 °C, es wird 7 Grad kälter', ['von 3 bis 0: 3 Schritte nach unten', 'es bleiben 7 − 3 = 4 Schritte unter die 0', '→ <b>−4 °C</b>']) +
        regeln(['Konto −20 €, du zahlst 50 € ein: 20 € bis 0, dann noch 30 € → <b>30 €</b>', 'Taucher auf −12 m, 5 m tiefer → <b>−17 m</b>']) +
        achtung('Kälter heißt nach <b>unten</b>: −5 °C und 2 Grad kälter ist −7 °C, nicht −3 °C.') +
        soTest('Berechne die Temperaturänderung.', '', 'Es sind −6 °C. Es wird 4 Grad wärmer. Wie warm ist es jetzt?', '<b>−2 °C</b>'),
      aufgaben: ['neueTemp', 'neueTemp'] },
  ],
  karten: {
    alltag: { t: 'Zahlen unter null', gen: (b) => {
      const unter = Math.random() < 0.75, [s, e, max] = zufall(unter ? UNTER : UEBER), n = ganz(2, max), r = unter ? -n : n, eh = e ? ' ' + e : '';
      const frage = 'Schreib als Zahl mit Vorzeichen: ' + s.replace('%n', n);
      const warum = unter ? 'Unter null → Minus davor: <b>' + Z(r) + eh + '</b>.' : 'Über null → positiv: <b>+' + n + eh + '</b> (das Plus darfst du auch weglassen).';
      if (b === 0) return W(frage, (unter ? Z(r) : '+' + n) + eh, [(unter ? '+' + n : Z(-n)) + eh], warum, { optionen: mischen([Z(-n) + eh, '+' + n + eh]) });
      return T(frage, r, warum, { nach: e, muster: unter ? Z(r) : '+' + n, consigne: ['Schreib als Zahl mit Vorzeichen.'] });
    } },
    thermo: { t: 'Thermometer ablesen', gen: (b) => {
      const t = Math.random() < 0.7 ? -ganz(1, 9) : ganz(1, 9), bild = thermo(t);
      const warum = 'Die rote Säule endet ' + Math.abs(t) + (Math.abs(t) === 1 ? ' Strich ' : ' Striche ') + (t < 0 ? '<b>unter</b>' : '<b>über</b>') + ' der 0 → <b>' + VZ(t) + ' °C</b>.';
      if (b === 0) return W('Welche Temperatur zeigt das Thermometer?', Z(t) + ' °C', FZ(t, [-t, t + 1, t - 1, t < 0 ? -10 - t : 10 - t], ' °C'), warum, { bild });
      return T('Welche Temperatur zeigt das Thermometer?', t, warum, { bild, nach: '°C', consigne: ['Lies die Temperatur ab.'] });
    } },
    vergleichN: { t: '< oder > bei negativen Zahlen', gen: (b) => {
      const art = zufall(['nn', 'nn', 'np', 'n0', 'pn']);
      let a, c;
      if (art === 'nn') { a = -ganz(1, 20); do c = -ganz(1, 20); while (c === a); } else if (art === 'np') { a = -ganz(1, 15); c = ganz(1, 15); } else if (art === 'n0') { a = -ganz(1, 15); c = 0; } else { a = ganz(1, 9); c = -ganz(a + 1, 20); }
      if (Math.random() < 0.5) [a, c] = [c, a];
      const r = a < c ? '<' : '>', gr = Math.max(a, c), kl = Math.min(a, c);
      const warum = (art === 'nn' ? Z(gr) + ' liegt näher an der 0 (weiter rechts) als ' + Z(kl) + ' → ' + Z(gr) + ' ist größer.' : gr === 0 ? 'Die 0 liegt rechts von ' + Z(kl) + ' – jede negative Zahl ist kleiner als 0.' : Z(gr) + ' ist positiv und liegt rechts von ' + Z(kl) + ' – jede negative Zahl ist kleiner als jede positive.') + ' Also: <b>' + Z(a) + ' ' + esc(r) + ' ' + Z(c) + '</b>';
      const bild = b === 0 ? strahl(Math.min(kl - 2, -2), Math.max(gr + 2, 2), [[a, Z(a)], [c, Z(c), BLAU]]) : undefined;
      return W(B(Z(a)) + ' ▢ ' + B(Z(c)) + '<br>Setze &lt; oder &gt; ein.', r, [], warum, { optionen: ['<', '>'], bild, consigne: ['Setze < oder > ein.'] });
    } },
    ordnenN: { t: 'Negative Zahlen ordnen', gen: (b) => {
      const s = new Set([-ganz(2, 9), -ganz(10, 20), ganz(1, 12)]);
      while (s.size < (b >= 2 ? 5 : 4)) s.add(zufall([0, -ganz(1, 20), ganz(1, 15)]));
      const zs = [...s], auf = zs.slice().sort((x, y) => x - y), opt = mischen(zs.map(Z));
      if (b === 0) return W('Welche Zahl ist die <b>kleinste</b>?', Z(auf[0]), [], Z(auf[0]) + ' liegt am weitesten <b>links</b> auf dem Zahlenstrahl → die kleinste Zahl.', { optionen: opt });
      if (b === 1) return W('Welche Temperatur ist am <b>wärmsten</b>? (alle in °C)', Z(auf[auf.length - 1]), [], Z(auf[auf.length - 1]) + ' liegt am weitesten <b>rechts</b> → die größte Zahl, also am wärmsten.', { optionen: opt });
      return { typ: 'kacheln', frage: 'Ordne von <b>klein</b> nach <b>groß</b>.', kacheln: mischen(zs.map(Z)), folge: auf.map(Z), warum: 'Von links nach rechts auf dem Zahlenstrahl: <b>' + auf.map(Z).join(' &lt; ') + '</b>', consigne: ['Ordne die Zahlen von klein nach groß.'] };
    } },
    aenderung: { t: 'Temperaturänderung', gen: (b) => {
      const ueber0 = Math.random() < 0.7; let s, e;
      do { s = ohne0(-12, 12); e = ohne0(-12, 12); } while (Math.abs(e - s) < 3 || (ueber0 ? s * e > 0 : s * e < 0));
      const d = Math.abs(e - s), waermer = e > s, [z1, z2] = zufall(ZEIT), wort = waermer ? 'wärmer' : 'kälter';
      const frage = z1 + ' sind es <b>' + VZ(s) + ' °C</b>, ' + z2 + ' <b>' + VZ(e) + ' °C</b>. Um wie viel Grad ist es ' + wort + ' geworden?';
      const fehler = ueber0 ? Math.abs(Math.abs(s) - Math.abs(e)) : Math.abs(s) + Math.abs(e);
      const warum = (ueber0 ? 'Über die 0: von ' + VZ(s) + ' bis 0 sind es ' + Math.abs(s) + ', von 0 bis ' + VZ(e) + ' noch ' + Math.abs(e) + ' → ' + Math.abs(s) + ' + ' + Math.abs(e) + ' = <b>' + d + ' Grad</b> ' + wort + '.'
        : 'Beide ' + (s < 0 ? 'unter' : 'über') + ' null: ' + Math.max(Math.abs(s), Math.abs(e)) + ' − ' + Math.min(Math.abs(s), Math.abs(e)) + ' = <b>' + d + ' Grad</b> ' + wort + '.') + ' Die Änderung ist <b>' + VZ(e - s) + ' °C</b>.';
      if (b === 0) return W(frage, d + ' Grad', FZ(d, [fehler, d + 1, d - 1], ' Grad'), warum, { bild: strahl(Math.min(s, e) - 1, Math.max(s, e) + 1, [[s, 'Start', BLAU], [e, 'Ziel']]) });
      if (b === 1) return W(z1 + ' <b>' + VZ(s) + ' °C</b>, ' + z2 + ' <b>' + VZ(e) + ' °C</b>. Wie groß ist die Änderung? (wärmer = +, kälter = −)', VZ(e - s) + ' °C', FZ(e - s, [s - e, fehler, -fehler], ' °C', VZ), warum);
      if (Math.random() < 0.5) return T(frage, d, warum, { nach: 'Grad', consigne: ['Berechne die Temperaturänderung.'] });
      return T(z1 + ' sind es <b>' + VZ(s) + ' °C</b>, ' + z2 + ' <b>' + VZ(e) + ' °C</b>. Gib die Änderung mit Vorzeichen an (wärmer = +, kälter = −).', e - s, warum, { nach: '°C', muster: VZ(e - s), consigne: ['Berechne die Temperaturänderung.'] });
    } },
    neueTemp: { t: 'Neue Temperatur, neuer Stand', gen: (b) => {
      const art = zufall(['temp', 'temp', 'konto', 'aufzug', 'tauch']);
      let s, d, hoch, frage, e, ort, wort;
      if (art === 'temp') { hoch = Math.random() < 0.5; wort = hoch ? 'wärmer' : 'kälter'; s = hoch ? -ganz(2, 12) : ganz(1, 9); d = ganz(3, 15); e = '°C'; frage = 'Es sind <b>' + VZ(s) + ' °C</b>. Es wird <b>' + d + ' Grad ' + (hoch ? 'wärmer' : 'kälter') + '</b>. Wie viel Grad sind es jetzt?'; }
      else if (art === 'konto') { hoch = Math.random() < 0.5; wort = hoch ? 'einzahlen' : 'abheben'; s = hoch ? -ganz(2, 9) * 10 : ganz(1, 9) * 10; d = ganz(2, 9) * 10 + zufall([0, 5]); e = '€'; frage = hoch ? 'Das Konto steht bei <b>' + Z(s) + ' €</b>. Du zahlst <b>' + d + ' €</b> ein. Wie ist der neue Kontostand?' : 'Auf dem Konto sind <b>' + s + ' €</b>. Du hebst <b>' + d + ' €</b> ab. Wie ist der neue Kontostand?'; }
      else if (art === 'aufzug') { hoch = Math.random() < 0.4; wort = hoch ? 'nach oben' : 'nach unten'; s = hoch ? -ganz(1, 3) : ganz(1, 6); d = ganz(2, 8); e = ''; frage = 'Der Aufzug ist auf Etage <b>' + Z(s) + '</b>. Er fährt <b>' + d + ' Etagen nach ' + (hoch ? 'oben' : 'unten') + '</b>. Auf welcher Etage ist er jetzt? (0 = Erdgeschoss)'; }
      else { hoch = Math.random() < 0.4; wort = hoch ? 'nach oben' : 'tiefer'; s = -ganz(3, 20); d = ganz(2, 9); e = 'm'; frage = 'Ein Taucher ist auf <b>' + Z(s) + ' m</b>. Er taucht <b>' + d + ' m ' + (hoch ? 'nach oben' : 'tiefer') + '</b>. Wo ist er jetzt?'; }
      const r = hoch ? s + d : s - d, eh = e ? ' ' + e : '';
      ort = (hoch ? 'plus: ' + Z(s) + ' + ' + d : 'minus: ' + Z(s) + ' − ' + d) + ' = <b>' + Z(r) + eh + '</b>.';
      const ueber = s * r < 0 ? ' Erst ' + Math.abs(s) + ' bis zur 0, dann noch ' + Math.abs(r) + ' weiter.' : '';
      const warum = '„' + wort + '“ heißt ' + ort + ueber;
      if (b === 0) return W(frage, Z(r) + eh, FZ(r, hoch ? [-r, s - d, Math.abs(s) + d] : [-r, s + d, -(s + d)], eh), warum);
      return T(frage, r, warum, { nach: e, consigne: ['Berechne.'] });
    } },
  },
  test: () => [['thermo', 1], ['alltag', 1], ['vergleichN', 1], ['vergleichN', 1], ['ordnenN', 2], ['aenderung', 2], ['neueTemp', 2]],
  spiel: { t: 'Kälte-Blitz', sy: '⚡', was: 'Welche Zahl ist größer? Wie kalt ist es? Tipp schnell die richtige Antwort.', karten: ['vergleichN', 'thermo', 'alltag', 'neueTemp'] },
};

// ---------- Etappe 2: Proportional – Tabelle und Graph ----------
const SITU = [['Anzahl gleicher Hefte → Preis', true, 'Doppelt so viele Hefte kosten doppelt so viel.'], ['Liter Benzin → Preis an der Tankstelle', true, 'Jeder Liter kostet gleich viel: doppelt so viele Liter → doppelter Preis.'],
  ['Alter eines Kindes → Körpergröße', false, 'Mit 10 Jahren ist ein Kind nicht doppelt so groß wie mit 5 Jahren.'], ['Taxi: 3 € Grundgebühr und 2 € pro km → Preis', false, 'Wegen der Grundgebühr kosten 2 km (7 €) nicht das Doppelte von 1 km (5 €).'],
  ['Fahrzeit bei gleicher Geschwindigkeit → Strecke', true, 'In doppelt so viel Zeit fährst du doppelt so weit.'], ['Anzahl Personen → Menge Mehl im Rezept', true, 'Für doppelt so viele Personen brauchst du doppelt so viel Mehl.'],
  ['Parkhaus: erste Stunde 2 €, jede weitere Stunde 1 € → Preis', false, '1 Stunde kostet 2 €, 2 Stunden kosten 3 € – das ist nicht das Doppelte.'], ['Schuhgröße → Alter', false, 'Größere Füße heißen nicht doppelt so alt. Da gibt es keine feste Regel.'],
  ['Anzahl Kinokarten zu je 9 € → Preis', true, 'Jede Karte kostet 9 €: doppelt so viele Karten → doppelter Preis.'], ['Anzahl gleicher Flaschen → Gewicht', true, 'Jede Flasche wiegt gleich viel: doppelt so viele → doppelt so schwer.'],
  ['Handy-Vertrag: 10 € im Monat plus 5 Cent pro SMS → Preis', false, 'Die 10 € kommen immer dazu. 2 SMS kosten nicht das Doppelte von 1 SMS.'], ['Uhrzeit → Temperatur an einem Tag', false, 'Die Temperatur steigt und fällt – es gibt keine feste Mal-Regel.']];
const TABK = [['Anzahl Brötchen', 'Preis in €', [0.5, 0.4, 0.6]], ['Menge in kg', 'Preis in €', [2, 3, 2.5, 1.5, 4]], ['Zeit in h', 'Strecke in km', [15, 20, 60, 80]], ['Anzahl Hefte', 'Preis in €', [2, 3, 1.5, 2.5]], ['Liter Benzin', 'Preis in €', [1.5, 2]], ['Anzahl Personen', 'Mehl in g', [50, 75, 100, 125]]];
const WAREN = [['Äpfel', 'kg', [1.5, 2, 2.5, 3]], ['Brötchen', 'Stück', [0.4, 0.5, 0.6, 0.8]], ['Hefte', 'Stück', [1.2, 1.5, 2, 2.5]], ['Bananen', 'kg', [1.5, 2, 2.4]], ['Kinokarten', 'Stück', [7, 8, 8.5, 9]], ['Tomaten', 'kg', [2, 2.5, 3, 3.5]]];
const vierX = () => mischen([1, 2, 3, 4, 5, 6, 8, 10]).slice(0, 4).sort((x, y) => x - y);
const E2 = {
  id: 'proportional', t: 'Proportional: Tabelle und Graph', sy: '📈', farbe: '#7dffb0', ex: 'Teil 2', punkte: 9,
  imTest: [['Ist die Zuordnung proportional? Begründe.'], ['Ergänze die proportionale Tabelle.'], ['Lies am Graph ab.']],
  regeln: [
    { t: 'Proportional: doppelt so viel → doppelt so viel', kurz: '<b>Verdoppeln-Test</b>: Wird die eine Größe doppelt so groß, wird auch die andere doppelt so groß? Dann ist es proportional.',
      html: () => lead('Zwei Größen sind <b>proportional</b>, wenn sie immer gleich mitwachsen: doppelt so viel → doppelt so viel, dreimal so viel → dreimal so viel.') +
        SO(['Verdopple die erste Größe (z. B. die Anzahl).', 'Frag: Wird die zweite Größe (z. B. der Preis) <b>genau</b> doppelt so groß?', 'Ja → proportional. Nein (oder es gibt einen festen Betrag dazu) → nicht proportional.']) +
        BSP('Brötchen', ['1 Brötchen 0,50 € · 2 Brötchen 1,00 € · 4 Brötchen 2,00 €', 'doppelt so viele → doppelt so teuer ✓', '→ <b>proportional</b>']) +
        regeln(['Alter und Körpergröße: Mit 10 Jahren bist du nicht doppelt so groß wie mit 5 → <b>nicht</b> proportional']) +
        achtung('Eine <b>Grundgebühr</b> (ein fester Betrag, der immer dazukommt) macht es nicht proportional: Taxi 3 € + 2 € pro km → 1 km 5 €, 2 km 7 €.') +
        soTest('Ist die Zuordnung proportional? Begründe.', '', '3 Äpfel kosten 1,50 €. Was kosten 6 Äpfel?', 'doppelt so viele → <b>3,00 €</b>'),
      aufgaben: ['situation', 'verdoppeln'] },
    { t: 'Die Tabelle: immer mit derselben Zahl mal', kurz: 'In einer proportionalen Tabelle rechnest du von oben nach unten immer mit <b>derselben Zahl</b> mal. Der Schlüssel ist der Wert für 1.',
      html: () => lead('Bei einer proportionalen Tabelle rechnest du von oben nach unten immer mit <b>derselben Zahl</b> mal. Diese Zahl ist der <b>Wert für 1</b>.') +
        tabelle(['Anzahl', '1', '2', '4', '5'], [['Preis in €', '<b>3</b>', '6', '12', '15']]) +
        SO(['Rechne den Wert für 1 aus: Preis : Anzahl (6 : 2 = 3).', 'Prüf alle Spalten: Anzahl · Wert für 1 = Preis?', 'Lücke füllen: Anzahl · Wert für 1.']) +
        BSP('Ist die Tabelle proportional?', ['Wert für 1: 6 : 2 = 3', 'prüfen: 4 · 3 = 12 ✓ · 5 · 3 = 15 ✓', '→ <b>proportional</b> · Lücke bei 7 Stück: 7 · 3 = <b>21 €</b>']) +
        achtung('Eine einzige Spalte, die nicht passt, reicht: 1 → 5, 2 → 10, 3 → 14 ist <b>nicht</b> proportional (3 · 5 = 15).') +
        soTest('Ergänze die proportionale Tabelle.', '', '2 Stück → 6 €, 5 Stück → ?', '6 : 2 = 3 → 5 · 3 = <b>15 €</b>'),
      aufgaben: ['propJaNein', 'tabelleErg', 'tabelleErg'] },
    { t: 'Proportional im Graph: Gerade durch (0;0)', kurz: 'Proportional im Graph = alle Punkte auf einer <b>Geraden</b>, die durch den <b>Nullpunkt (0;0)</b> geht.',
      html: () => lead('Zeichnest du die Werte als Punkte ein, liegen sie bei einer proportionalen Zuordnung auf einer <b>Geraden durch (0;0)</b>. 0 kg kosten 0 €.') +
        gitter([['', 1, 2], ['', 2, 4], ['', 3, 6]], { geraden: [[0, 0, 1, 2]], ax: ['kg', '€'] }) +
        SO(['Prüf: Liegen alle Punkte auf einer <b>geraden</b> Linie?', 'Prüf: Geht die Linie durch den <b>Nullpunkt (0;0)</b>?', 'Beides ja → proportional.', 'Ablesen: Bei der Zahl unten senkrecht hoch bis zur Linie, dann waagerecht nach links.']) +
        BSP('Was kosten 3 kg? (Graph im Bild)', ['bei 3 kg senkrecht nach oben bis zur Geraden', 'dann waagerecht nach links zur €-Achse', '→ <b>6 €</b>']) +
        achtung('Ein Knick in der Linie oder ein Start über der 0, z. B. bei (0;3): dann ist es <b>nicht</b> proportional.') +
        soTest('Lies am Graph ab.', '', 'Was kosten 2 kg? (Graph oben)', '<b>4 €</b>'),
      aufgaben: ['graphProp', 'graphAblesen'] },
  ],
  karten: {
    situation: { t: 'Proportional im Alltag?', gen: () => {
      const [s, ja, w] = zufall(SITU);
      return W('Ist diese Zuordnung proportional?<br><b>' + esc(s) + '</b>', ja ? 'proportional' : 'nicht proportional', [], w + ' → <b>' + (ja ? 'proportional' : 'nicht proportional') + '</b>.', { optionen: ['proportional', 'nicht proportional'] });
    } },
    verdoppeln: { t: 'Doppelt so viel', gen: (b) => {
      const [ding, einh, preise] = zufall(WAREN), m = ganz(2, 6), u = zufall(preise), f = m % 2 === 0 && Math.random() < 0.3 ? 0.5 : zufall([2, 3, 10]), n = m * f, v = rund(m * u), r = rund(n * u);
      const menge = (k) => k + (einh === 'kg' ? ' kg ' : ' ') + ding;
      const frage = menge(m) + ' kosten <b>' + geld(v) + ' €</b>. Was kosten <b>' + menge(n) + '</b>?';
      const warum = (f === 0.5 ? 'Halb so viel → halber Preis: ' + geld(v) + ' € : 2' : (f === 2 ? 'Doppelt' : f === 3 ? 'Dreimal' : 'Zehnmal') + ' so viel → ' + f + '-mal so viel Geld: ' + geld(v) + ' € · ' + f) + ' = <b>' + geld(r) + ' €</b>.';
      if (b === 0) return W(frage, geld(r) + ' €', FZ(r, [v + (n - m), v * n, r + u, v + n], ' €', geld), warum);
      return T(frage, r, warum, { nach: '€', muster: geld(r), consigne: ['Rechne. Die Zuordnung ist proportional.'] });
    } },
    propJaNein: { t: 'Tabelle: proportional?', gen: () => {
      const [k1, k2, us] = zufall(TABK), u = zufall(us), prop = Math.random() < 0.5, art = zufall(['eins', 'grund']);
      let xs = vierX(), ys, warum;
      if (prop) { ys = xs.map((x) => rund(x * u)); warum = 'Wert für 1: ' + Z(ys[0]) + ' : ' + xs[0] + ' = ' + Z(u) + '. Jede Spalte passt: ' + xs.map((x, i) => x + ' · ' + Z(u) + ' = ' + Z(ys[i])).join(', ') + ' → <b>proportional</b>.'; }
      else if (art === 'eins') {
        ys = xs.map((x) => rund(x * u)); const j = ganz(1, 3), alt = ys[j]; ys[j] = rund(alt + zufall([-1, 1]) * (u >= 2 ? u / 2 : 1)); if (ys[j] <= 0) ys[j] = rund(alt + u / 2);
        warum = 'Wert für 1: ' + Z(ys[0]) + ' : ' + xs[0] + ' = ' + Z(u) + '. Aber ' + xs[j] + ' · ' + Z(u) + ' = ' + Z(alt) + ' – in der Tabelle steht ' + Z(ys[j]) + ' → <b>nicht proportional</b>.';
      } else {
        xs = [1, ...mischen([2, 3, 4, 5, 6]).slice(0, 3).sort((x, y) => x - y)]; const g = rund(u * zufall([1, 2])); ys = xs.map((x) => rund(g + x * u));
        warum = 'Für 1 steht ' + Z(ys[0]) + ' da. Proportional wären bei ' + xs[1] + ' also ' + Z(rund(xs[1] * ys[0])) + ', es steht aber ' + Z(ys[1]) + ' da → <b>nicht proportional</b> (da steckt eine Grundgebühr drin).';
      }
      return W('Ist die Tabelle proportional?', prop ? 'proportional' : 'nicht proportional', [], warum, { optionen: ['proportional', 'nicht proportional'], bild: tabelle([k1, ...xs.map(Z)], [[k2, ...ys.map(Z)]]), consigne: ['Ist die Zuordnung proportional? Begründe.'] });
    } },
    tabelleErg: { t: 'Tabelle ergänzen', gen: (b) => {
      const [k1, k2, us] = zufall(TABK), u = zufall(us), xs = vierX(), ys = xs.map((x) => rund(x * u)), q = ganz(1, 3), r = ys[q];
      const bild = tabelle([k1, ...xs.map(Z)], [[k2, ...ys.map((y, i) => (i === q ? '<b>?</b>' : Z(y)))]]);
      const warum = 'Wert für 1: ' + Z(ys[0]) + ' : ' + xs[0] + ' = ' + Z(u) + '. Dann ' + xs[q] + ' · ' + Z(u) + ' = <b>' + Z(r) + '</b>.';
      const frage = 'Die Tabelle ist proportional. Welche Zahl gehört zum <b>?</b>';
      if (b === 0) return W(frage, Z(r), FZ(r, [ys[0] + xs[q] - xs[0], ys[0] * xs[q], r + u, r - u]), warum, { bild });
      return T(frage, r, warum, { bild, consigne: ['Ergänze die proportionale Tabelle.'] });
    } },
    graphProp: { t: 'Proportional im Graph?', gen: () => {
      const art = zufall(['prop', 'prop', 'start', 'knick']), m = zufall([1, 2, 0.5, 1.5]);
      let bild, warum;
      if (art === 'prop') { const pts = [1, 2, 3, 4].filter((x) => x * m <= 6 && Number.isInteger(x * m)).map((x) => ['', x, x * m, BLAU]); bild = gitter(pts, { geraden: [[0, 0, 2, 2 * m]], ax: ['kg', '€'] }); warum = 'Die Punkte liegen auf <b>einer Geraden</b>, und die Gerade geht durch den <b>Nullpunkt (0;0)</b> → proportional.'; }
      else if (art === 'start') { const c = ganz(1, 3), mm = zufall([0.5, 1]); bild = gitter([['', 0, c, BLAU], ['', 2, c + 2 * mm, BLAU]], { geraden: [[0, c, 2, c + 2 * mm]], ax: ['km', '€'] }); warum = 'Die Linie ist gerade, aber sie beginnt bei <b>(0;' + c + ')</b> und nicht bei (0;0) – wie eine Grundgebühr → <b>nicht proportional</b>.'; }
      else { const k = ganz(2, 3), y1 = k * 2; bild = gitter([['', k, y1, BLAU]], { zug: [[0, 0], [k, y1], [6, Math.min(6, y1 + 1)]], ax: ['h', 'km'] }); warum = 'Die Linie beginnt bei (0;0), hat aber einen <b>Knick</b> – sie ist keine Gerade → <b>nicht proportional</b>.'; }
      return W('Zeigt der Graph eine <b>proportionale</b> Zuordnung?', art === 'prop' ? 'proportional' : 'nicht proportional', [], warum, { optionen: ['proportional', 'nicht proportional'], bild });
    } },
    graphAblesen: { t: 'Am Graph ablesen', gen: (b) => {
      const m = zufall([2, 3, 0.5, 1.5]), xs = [1, 2, 3, 4, 5, 6].filter((x) => x * m <= 6 && Number.isInteger(x * m)), x = zufall(xs), y = x * m, rueck = Math.random() < 0.35;
      const bild = gitter(xs.map((v) => ['', v, v * m, BLAU]), { geraden: [[0, 0, 2, 2 * m]], ax: ['kg', '€'] });
      const frage = 'Der Graph zeigt den Preis für Kirschen. ' + (rueck ? 'Wie viele <b>kg</b> bekommst du für <b>' + Z(y) + ' €</b>?' : 'Was kosten <b>' + x + ' kg</b>?');
      const warum = rueck ? 'Bei ' + Z(y) + ' € waagerecht bis zur Geraden, dann senkrecht nach unten → <b>' + x + ' kg</b>.' : 'Bei ' + x + ' kg senkrecht nach oben bis zur Geraden, dann waagerecht zur €-Achse → <b>' + Z(y) + ' €</b>.';
      const r = rueck ? x : y, e = rueck ? 'kg' : '€';
      if (b === 0) return W(frage, Z(r) + ' ' + e, FZ(r, [rueck ? y : x, r + 1, r - 1, r * 2].filter((v) => v > 0), ' ' + e), warum, { bild });
      return T(frage, r, warum, { bild, nach: e, consigne: ['Lies am Graph ab.'] });
    } },
  },
  test: () => [['situation', 1], ['propJaNein', 2], ['tabelleErg', 2], ['verdoppeln', 1], ['graphProp', 1], ['graphAblesen', 2]],
};

// ---------- Etappe 3: Der Dreisatz ----------
const STUECK = [['Heft', 'Hefte', [1.2, 1.5, 1.8, 2, 2.4, 2.5]], ['Stift', 'Stifte', [0.8, 1.2, 1.5, 2, 2.5]], ['Kinokarte', 'Kinokarten', [7, 7.5, 8, 8.5, 9, 12]], ['Brot', 'Brote', [2, 2.4, 2.5, 3, 3.5]], ['Ball', 'Bälle', [6, 8, 12, 15]],
  ['Tasse', 'Tassen', [3, 3.5, 4, 4.5, 6]], ['Busticket', 'Bustickets', [2, 2.5, 3, 4]], ['Lampe', 'Lampen', [12, 15, 18, 24]], ['Schachtel Kekse', 'Schachteln Kekse', [1.5, 1.8, 2, 2.5, 3]]];
const SACH = [
  { a: (n, v) => 'Ein Zug fährt in <b>' + n + ' Stunden ' + Z(v) + ' km</b>.', f: (m) => 'Wie weit fährt er in <b>' + m + ' Stunden</b>?', e: 'km', us: [60, 70, 80, 90, 120], g: ['Stunden', '1 Stunde'], s: (m, r) => 'In ' + m + ' Stunden fährt der Zug ' + Z(r) + ' km.' },
  { a: (n, v) => 'Für <b>' + n + ' Personen</b> braucht man <b>' + Z(v) + ' g Mehl</b>.', f: (m) => 'Wie viel Mehl braucht man für <b>' + m + ' Personen</b>?', e: 'g', us: [50, 75, 100, 125, 150], g: ['Personen', '1 Person'], s: (m, r) => 'Für ' + m + ' Personen braucht man ' + Z(r) + ' g Mehl.' },
  { a: (n, v) => 'Ein Auto fährt mit <b>' + n + ' Litern</b> Benzin <b>' + Z(v) + ' km</b>.', f: (m) => 'Wie weit kommt es mit <b>' + m + ' Litern</b>?', e: 'km', us: [12, 15, 16, 20], g: ['Liter', '1 Liter'], s: (m, r) => 'Mit ' + m + ' Litern kommt das Auto ' + Z(r) + ' km weit.' },
  { a: (n, v) => 'Aus einem Wasserhahn fließen in <b>' + n + ' Minuten ' + Z(v) + ' Liter</b>.', f: (m) => 'Wie viele Liter fließen in <b>' + m + ' Minuten</b>?', e: 'l', us: [6, 8, 12, 15], g: ['Minuten', '1 Minute'], s: (m, r) => 'In ' + m + ' Minuten fließen ' + Z(r) + ' Liter.' },
  { a: (n, v) => '<b>' + n + ' m Stoff</b> kosten <b>' + geld(v) + ' €</b>.', f: (m) => 'Was kosten <b>' + m + ' m</b>?', e: '€', us: [2.5, 3, 4.5, 6, 7.5], g: ['m', '1 m'], s: (m, r) => m + ' m Stoff kosten ' + geld(r) + ' €.' },
  { a: (n, v) => '<b>' + n + ' gleiche Bücher</b> wiegen <b>' + Z(v) + ' kg</b>.', f: (m) => 'Wie viel wiegen <b>' + m + ' Bücher</b>?', e: 'kg', us: [0.5, 0.4, 0.8, 1.2, 1.5], g: ['Bücher', '1 Buch'], s: (m, r) => m + ' Bücher wiegen ' + Z(r) + ' kg.' },
  { a: (n, v) => 'Malik verdient im Ferienjob in <b>' + n + ' Stunden ' + geld(v) + ' €</b>.', f: (m) => 'Wie viel verdient er in <b>' + m + ' Stunden</b>?', e: '€', us: [12, 13, 14, 15, 16], g: ['Stunden', '1 Stunde'], s: (m, r) => 'In ' + m + ' Stunden verdient Malik ' + geld(r) + ' €.' },
  { a: (n, v) => 'Ein Drucker druckt in <b>' + n + ' Minuten ' + Z(v) + ' Seiten</b>.', f: (m) => 'Wie viele Seiten druckt er in <b>' + m + ' Minuten</b>?', e: 'Seiten', us: [15, 20, 25, 30], g: ['Minuten', '1 Minute'], s: (m, r) => 'In ' + m + ' Minuten druckt er ' + Z(r) + ' Seiten.' },
];
const nm = () => { const n = ganz(2, 6); let m; do m = ganz(2, 10); while (m === n); return [n, m]; };
const zeile = (n, sg, pl, v) => (n === 1 ? '1 ' + sg : n + ' ' + pl) + ' → ' + geld(v) + ' €';
const E3 = {
  id: 'dreisatz', t: 'Der Dreisatz', sy: '🧮', farbe: '#ffd166', ex: 'Teil 3', punkte: 10,
  imTest: [['Löse mit dem Dreisatz.'], ['Rechne zuerst den Wert für 1 aus.'], ['Löse die Sachaufgabe. Schreib einen Antwortsatz.']],
  regeln: [
    { t: 'Schritt 1: zurück auf 1 (teilen)', kurz: 'Erst den <b>Wert für 1</b> ausrechnen: 3 Stifte kosten 6 € → 1 Stift: 6 € : 3 = 2 €.',
      html: () => lead('Der <b>Dreisatz</b> ist ein Rechenweg in drei Zeilen. Zuerst rechnest du aus, was <b>ein</b> Stück kostet. Dafür teilst du.') +
        SO(['Schreib auf, was gegeben ist: 4 Hefte → 10 €.', 'Teile den Preis durch die Anzahl.', 'Das ist der <b>Wert für 1</b>: 1 Heft → 2,50 €.']) +
        BSP('4 Hefte kosten 10 €', ['gegeben: 4 Hefte → 10 €', '10 € : 4 = 2,50 €', '→ 1 Heft kostet <b>2,50 €</b>']) +
        regeln(['3 Stifte → 6 € · 1 Stift → 6 € : 3 = <b>2 €</b>', '2 kg → 3 € · 1 kg → 3 € : 2 = <b>1,50 €</b>']) +
        achtung('Zurück auf 1 heißt <b>geteilt</b> durch die Anzahl – nicht mal!') +
        soTest('Rechne zuerst den Wert für 1 aus.', '', '5 Hefte kosten 7,50 €. Wie viel kostet 1 Heft?', '7,50 € : 5 = <b>1,50 €</b>'),
      aufgaben: ['fuerEins', 'fuerEins'] },
    { t: 'Schritt 2: hoch auf die gesuchte Zahl (mal)', kurz: '„Erst durch, dann mal.“ 3 Stifte → 6 €, 1 Stift → 2 €, 5 Stifte → 2 € · 5 = 10 €.',
      html: () => lead('Dann nimmst du den Wert für 1 <b>mal</b> die gesuchte Anzahl. Schreib immer drei Zeilen untereinander:') +
        tabelle(['', 'Anzahl', 'Preis'], [['gegeben', '3 Stifte', '6,00 €'], [': 3 ↓', '1 Stift', '<b>2,00 €</b>'], ['· 5 ↓', '5 Stifte', '<b>10,00 €</b>']]) +
        SO(['Zeile 1: das Gegebene (3 Stifte → 6 €).', 'Zeile 2: zurück auf 1 – <b>teilen</b> (1 Stift → 2 €).', 'Zeile 3: hoch auf die gesuchte Zahl – <b>mal</b> (5 Stifte → 10 €).']) +
        BSP('4 Brote kosten 8 €. Was kosten 7 Brote?', ['4 Brote → 8 €', ': 4 → 1 Brot → 2 €', '· 7 → 7 Brote → <b>14 €</b>']) +
        achtung('Nicht einfach dazuzählen: 3 Stifte 6 €, 5 Stifte sind <b>nicht</b> 6 € + 2 = 8 €.') +
        trick('Die mittlere Zeile (für 1) ist der Schlüssel. Markiere sie farbig.') +
        soTest('Löse mit dem Dreisatz.', '', '6 Kinokarten kosten 54 €. Was kosten 4 Kinokarten?', '1 Karte: 54 € : 6 = 9 € → 4 Karten: 9 € · 4 = <b>36 €</b>'),
      aufgaben: ['dreisatz', 'schema', 'dreisatz'] },
    { t: 'Sachaufgaben mit dem Dreisatz', kurz: '① Die zwei Größen finden (Zeit und Weg, Personen und Mehl …). ② Dreisatz. ③ Antwortsatz mit Einheit.',
      html: () => lead('Viele Aufgaben aus dem Alltag sind Dreisatz-Aufgaben. Es gibt immer <b>zwei Größen</b>, die zusammengehören.') +
        SO(['Unterstreiche die zwei Größen (z. B. Stunden und km).', 'Rechne den Dreisatz: erst auf 1, dann auf die gesuchte Zahl.', 'Schreib einen <b>Antwortsatz</b> mit Einheit.']) +
        BSP('Ein Zug fährt in 3 Stunden 240 km. Wie weit in 5 Stunden?', ['1 Stunde: 240 km : 3 = 80 km', '5 Stunden: 80 km · 5 = 400 km', 'Antwort: In 5 Stunden fährt der Zug <b>400 km</b>.']) +
        achtung('Frag dich am Ende: Kann das stimmen? Mehr Stunden → mehr km. Weniger Stunden → weniger km.') +
        soTest('Löse die Sachaufgabe. Schreib einen Antwortsatz.', '', 'Ein Drucker druckt in 6 Minuten 150 Seiten. Wie viele Seiten in 3 Minuten?', '150 : 6 = 25 → 25 · 3 = 75 → In 3 Minuten druckt er <b>75 Seiten</b>.'),
      aufgaben: ['sach', 'sach'] },
    { t: 'Umgekehrt: Wie viele bekomme ich?', kurz: 'Für 12 € bekommst du 4 Hefte → 1 Heft 3 €. Für 21 € bekommst du 21 : 3 = <b>7 Hefte</b>.',
      html: () => lead('Manchmal ist das <b>Geld</b> gegeben und die <b>Anzahl</b> gesucht. Auch dann rechnest du zuerst den Preis für 1.') +
        SO(['Rechne den Preis für 1 Stück aus.', 'Teile das Geld, das du hast, durch den Preis für 1.', 'Das Ergebnis ist die Anzahl.']) +
        BSP('4 Hefte kosten 12 €. Wie viele bekommst du für 21 €?', ['1 Heft: 12 € : 4 = 3 €', '21 € : 3 € = 7', '→ <b>7 Hefte</b>']) +
        achtung('Hier teilst du zweimal: erst für den Preis von 1, dann das Geld durch diesen Preis.') +
        soTest('Löse mit dem Dreisatz.', '', '5 Lampen kosten 75 €. Wie viele Lampen bekommst du für 45 €?', '1 Lampe: 15 € → 45 : 15 = <b>3 Lampen</b>'),
      aufgaben: ['wieViele', 'wieViele'] },
  ],
  karten: {
    fuerEins: { t: 'Wert für 1', gen: (b) => {
      const [sg, pl, us] = zufall(STUECK), n = ganz(2, 8), u = zufall(us), tot = rund(n * u);
      const frage = n + ' ' + pl + ' kosten <b>' + geld(tot) + ' €</b>. Wie viel kostet <b>1 ' + sg + '</b>?';
      const warum = 'Zurück auf 1 heißt teilen: ' + geld(tot) + ' € : ' + n + ' = <b>' + geld(u) + ' €</b>.';
      if (b === 0) return W(frage, geld(u) + ' €', FZ(u, [tot * n, tot - n, u * 2, u + 0.5], ' €', geld), warum);
      return T(frage, u, warum, { nach: '€', muster: geld(u), consigne: ['Rechne zuerst den Wert für 1 aus.'] });
    } },
    dreisatz: { t: 'Dreisatz rechnen', gen: (b) => {
      const [sg, pl, us] = zufall(STUECK), [n, m] = nm(), u = zufall(us), tot = rund(n * u), r = rund(m * u);
      const frage = n + ' ' + pl + ' kosten <b>' + geld(tot) + ' €</b>. Was kosten <b>' + m + ' ' + pl + '</b>?';
      const warum = '① Zurück auf 1: ' + geld(tot) + ' € : ' + n + ' = ' + geld(u) + ' €. ② Hoch auf ' + m + ': ' + geld(u) + ' € · ' + m + ' = <b>' + geld(r) + ' €</b>.';
      if (b === 0) return W(frage, geld(r) + ' €', FZ(r, [u, tot * m, tot + (m - n), r + u], ' €', geld), warum);
      return T(frage, r, warum, { nach: '€', muster: geld(r), consigne: ['Löse mit dem Dreisatz.'] });
    } },
    schema: { t: 'Das Dreisatz-Schema', gen: (b) => {
      const [sg, pl, us] = zufall(STUECK), [n, m] = nm(), u = zufall(us), tot = rund(n * u), r = rund(m * u);
      const z1 = zeile(n, sg, pl, tot), z2 = zeile(1, sg, pl, u), z3 = zeile(m, sg, pl, r), falsch = zeile(1, sg, pl, tot * n);
      const warum = 'Oben das Gegebene (' + z1 + '), in der Mitte der Wert für 1 (: ' + n + ' → ' + z2 + '), unten das Gesuchte (· ' + m + ' → ' + z3 + ').';
      if (b === 0) return W('Dreisatz: <b>' + z1 + '</b>. Gesucht: ' + m + ' ' + pl + '. Was gehört in die <b>mittlere Zeile</b>?', z2, [falsch, zeile(1, sg, pl, Math.max(0.5, tot - n)), z3], warum);
      return { typ: 'kacheln', frage: 'Bau das Dreisatz-Schema: gegeben – für 1 – gesucht (' + m + ' ' + pl + '). Eine Kachel passt nicht.', kacheln: mischen([z1, z2, z3, falsch]), folge: [z1, z2, z3], loesungen: [[z1, z2, z3].join(' ')], warum, consigne: ['Löse mit dem Dreisatz.'] };
    } },
    sach: { t: 'Dreisatz-Sachaufgaben', gen: (b) => {
      const S = zufall(SACH), [n, m] = nm(), u = zufall(S.us), v = rund(n * u), r = rund(m * u), F = S.e === '€' ? geld : Z;
      const frage = S.a(n, v) + ' ' + S.f(m);
      const warum = S.g[1] + ': ' + F(v) + ' ' + S.e + ' : ' + n + ' = ' + F(u) + ' ' + S.e + '. ' + m + ' ' + S.g[0] + ': ' + F(u) + ' · ' + m + ' = <b>' + F(r) + ' ' + S.e + '</b>. Antwort: ' + S.s(m, r);
      if (b === 0) return W(frage, F(r) + ' ' + S.e, FZ(r, [u, v * m, v + (m - n), r + u], ' ' + S.e, F), warum);
      return T(frage, r, warum, { nach: S.e, muster: F(r), consigne: ['Löse die Sachaufgabe mit dem Dreisatz.'] });
    } },
    wieViele: { t: 'Wie viele bekomme ich?', gen: (b) => {
      const [sg, pl, us] = zufall(STUECK), [n, m] = nm(), u = zufall(us), tot = rund(n * u), bud = rund(m * u);
      const frage = n + ' ' + pl + ' kosten <b>' + geld(tot) + ' €</b>. Wie viele ' + pl + ' bekommst du für <b>' + geld(bud) + ' €</b>?';
      const warum = '1 ' + sg + ': ' + geld(tot) + ' € : ' + n + ' = ' + geld(u) + ' €. Für ' + geld(bud) + ' €: ' + geld(bud) + ' : ' + geld(u) + ' = <b>' + m + ' ' + pl + '</b>.';
      if (b === 0) return W(frage, m + ' ' + pl, FZ(m, [Math.round(bud / n), Math.round(bud - tot), m + 1, m - 1].filter((x) => x > 0), ' ' + pl), warum);
      return T(frage, m, warum, { nach: pl, consigne: ['Löse mit dem Dreisatz.'] });
    } },
  },
  test: () => [['fuerEins', 2], ['dreisatz', 3], ['schema', 1], ['sach', 2], ['wieViele', 2]],
};

// ---------- Etappe 4: Das Koordinatensystem ----------
const KO = (x, y) => '(' + x + ';' + y + ')';
const koordL = (x, y, name = 'P') => [KO(x, y), x + ';' + y, name + KO(x, y), '(' + x + '|' + y + ')', name + '(' + x + '|' + y + ')', '(' + x + ',' + y + ')', name + '(' + x + ',' + y + ')'];
const TK = (frage, x, y, name, warum, x2 = {}) => ({ typ: 'tippen', frage, loesungen: koordL(x, y, name), muster: KO(x, y), zahl: false, warum, ...x2 });
const RICHT = { par: [[1, 0], [0, 1], [1, 1], [1, -1], [1, 2], [2, 1]], senk: [[[1, 0], [0, 1]], [[1, 1], [1, -1]], [[1, 2], [2, -1]], [[2, 1], [1, -2]]], schn: [[[1, 0], [1, 1]], [[0, 1], [1, 1]], [[1, 0], [1, 2]], [[0, 1], [2, 1]], [[1, 2], [1, -1]], [[1, 1], [1, -2]]] };
const laenge = (c) => (c ? Math.hypot(c[2] - c[0], c[3] - c[1]) : 0);
const E4 = {
  id: 'koordinaten', t: 'Das Koordinatensystem', sy: '🗺', farbe: '#b48cff', ex: 'Teil 4', punkte: 9,
  imTest: [['Lies die Koordinaten der Punkte ab.'], ['Zeichne die Punkte ein und verbinde sie.'], ['Sind die Geraden parallel oder senkrecht?']],
  regeln: [
    { t: 'Die Achsen und der Ursprung', kurz: '<b>x-Achse</b> waagerecht (nach rechts), <b>y-Achse</b> senkrecht (nach oben). Sie treffen sich im <b>Ursprung</b> (0;0).',
      html: () => lead('Ein <b>Koordinatensystem</b> hat zwei Achsen: die <b>x-Achse</b> (waagerecht, nach rechts) und die <b>y-Achse</b> (senkrecht, nach oben). Sie treffen sich im <b>Ursprung</b> (0;0).') +
        gitter([['O', 0, 0, DK], ['A', 4, 0, BLAU], ['B', 0, 3, GRUEN]]) +
        SO(['Schau den Punkt (x;y) an.', 'Ist y = 0? Dann liegt der Punkt <b>auf der x-Achse</b>.', 'Ist x = 0? Dann liegt er <b>auf der y-Achse</b>. Sind beide 0 → Ursprung.']) +
        BSP('A(4;0) und B(0;3) im Bild', ['A: y = 0 → 0 nach oben → <b>auf der x-Achse</b>', 'B: x = 0 → 0 nach rechts → <b>auf der y-Achse</b>']) +
        achtung('(0;3) liegt auf der <b>y-Achse</b> – nicht auf der x-Achse! Die 0 vorne heißt: 0 nach rechts.') +
        soTest('Lies die Koordinaten der Punkte ab.', '', 'Wo liegt der Punkt (5;0)?', '<b>auf der x-Achse</b>'),
      aufgaben: ['achse', 'achse'] },
    { t: 'Koordinaten (x;y): erst rechts, dann hoch', kurz: 'P(3;2): erst <b>3 nach rechts</b> (x), dann <b>2 nach oben</b> (y). x kommt immer zuerst.',
      html: () => lead('Ein Punkt hat zwei <b>Koordinaten</b>: (x;y). Du startest im Ursprung.') +
        gitter([['P', 3, 2], ['Q', 2, 3, BLAU]]) +
        SO(['Starte im Ursprung (0;0).', 'Geh <b>x</b> Kästchen nach <b>rechts</b>.', 'Geh dann <b>y</b> Kästchen nach <b>oben</b>.', 'Ablesen andersherum: vom Punkt senkrecht nach unten → x, waagerecht nach links → y.']) +
        BSP('P im Bild', ['vom Ursprung 3 nach rechts → x = 3', 'dann 2 nach oben → y = 2', '→ <b>P(3;2)</b>']) +
        achtung('Nicht vertauschen: Q(2;3) ist ein anderer Punkt als P(3;2).') +
        trick('„Erst durch den Flur (x, nach rechts), dann die Treppe hoch (y).“') +
        soTest('Lies die Koordinaten der Punkte ab.', '', 'Ein Punkt liegt 4 nach rechts und 1 nach oben.', '<b>(4;1)</b>'),
      aufgaben: ['ablesen', 'finden', 'ablesen'] },
    { t: 'Geraden: parallel, senkrecht, schneidend', kurz: '<b>Parallel</b>: gleicher Abstand, treffen sich nie. <b>Senkrecht</b>: kreuzen sich im 90°-Winkel. <b>Schneidend</b>: treffen sich im Schnittpunkt.',
      html: () => lead('Durch zwei Punkte geht genau eine <b>Gerade</b>. Zwei Geraden können so zueinander liegen:') +
        '<div class="pt-reihe">' + gitter([], { n: 5, geraden: [[0, 1, 1, 2], [2, 0, 3, 1, BLAU]] }) + gitter([['S', 2, 3, DK]], { n: 5, geraden: [[0, 3, 1, 3], [2, 0, 2, 1, BLAU]] }) + '</div>' +
        '<p class="kr-leise">links: parallel · rechts: senkrecht mit Schnittpunkt S(2;3)</p>' +
        SO(['Treffen sich die Geraden nie, mit überall gleichem Abstand (wie Bahngleise)? → <b>parallel</b>.', 'Kreuzen sie sich im rechten Winkel (wie +)? → <b>senkrecht</b>. Prüf mit dem Geodreieck.', 'Kreuzen sie sich schräg? → <b>schneidend</b>. Der Kreuzungspunkt heißt <b>Schnittpunkt</b>.']) +
        BSP('rechtes Bild', ['rot waagerecht, blau senkrecht → Winkel 90°', '→ <b>senkrecht</b>', 'Schnittpunkt: 2 nach rechts, 3 nach oben → <b>S(2;3)</b>']) +
        achtung('Senkrechte Geraden schneiden sich auch – aber immer genau im <b>rechten</b> Winkel.') +
        soTest('Sind die Geraden parallel oder senkrecht?', '', 'Linkes Bild oben', '<b>parallel</b>'),
      aufgaben: ['geradenArt', 'schnittpunkt'] },
    { t: 'Figuren im Koordinatensystem', kurz: 'Rechteck A(1;1), B(5;1), C(5;4) → D(1;4). Länge: 5 − 1 = 4, Breite: 4 − 1 = 3.',
      html: () => lead('Mit Punkten kannst du Figuren zeichnen. Seitenlängen findest du durch <b>Abziehen</b> der Koordinaten.') +
        gitter([['A', 1, 1], ['B', 5, 1], ['C', 5, 4], ['D', 1, 4, GRUEN]], { strecken: [[1, 1, 5, 1], [5, 1, 5, 4], [5, 4, 1, 4, GRUEN, true], [1, 4, 1, 1, GRUEN, true]] }) +
        SO(['Fehlende Ecke beim Rechteck: Sie hat das <b>x</b> vom Punkt darunter (oder darüber) und das <b>y</b> vom Punkt daneben.', 'Waagerechte Seite: großes x − kleines x.', 'Senkrechte Seite: großes y − kleines y.']) +
        BSP('Rechteck ABCD im Bild', ['D liegt über A (x = 1) und neben C (y = 4) → <b>D(1;4)</b>', 'AB waagerecht: 5 − 1 = <b>4</b> Einheiten', 'BC senkrecht: 4 − 1 = <b>3</b> Einheiten']) +
        achtung('Zähl die <b>Kästchen</b> zwischen den Punkten, nicht die Gitterlinien.') +
        soTest('Zeichne die Punkte ein und verbinde sie.', '', 'A(2;1), B(6;1), C(6;3). Welche Koordinaten hat D beim Rechteck ABCD?', '<b>D(2;3)</b>'),
      aufgaben: ['viereck', 'viereck'] },
  ],
  karten: {
    ablesen: { t: 'Koordinaten ablesen', gen: (b) => {
      const aufAchse = Math.random() < 0.15, name = zufall(['P', 'A', 'B', 'Q', 'R']); let x, y;
      do { x = ganz(0, 6); y = ganz(0, 6); } while (x === y || (aufAchse ? x !== 0 && y !== 0 : x === 0 || y === 0));
      const bild = gitter([[name, x, y]]), warum = 'Erst nach rechts: <b>x = ' + x + '</b>. Dann nach oben: <b>y = ' + y + '</b>. → <b>' + name + KO(x, y) + '</b>. Nicht vertauschen!';
      if (b === 0) return W('Welche Koordinaten hat der Punkt ' + name + '?', KO(x, y), [KO(y, x), KO(x + 1, y), KO(x, y > 0 ? y - 1 : y + 1)], warum, { bild });
      if (b === 1) { const wx = Math.random() < 0.5; return T('Welche <b>' + (wx ? 'x' : 'y') + '-Koordinate</b> hat der Punkt ' + name + '?', wx ? x : y, warum, { bild, consigne: ['Lies die Koordinaten ab.'] }); }
      return TK('Schreib die Koordinaten von ' + name + ' auf, zum Beispiel so: (1;5)', x, y, name, warum, { bild, consigne: ['Lies die Koordinaten der Punkte ab.'] });
    } },
    finden: { t: 'Punkt finden', gen: () => {
      let x, y; do { x = ganz(1, 6); y = ganz(1, 6); } while (x === y);
      const pts = [[x, y], [y, x]];
      while (pts.length < 4) { const p = [ganz(0, 6), ganz(0, 6)]; if (!pts.some((q) => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) < 2)) pts.push(p); }
      const namen = ['A', 'B', 'C', 'D'], gem = mischen(pts), farben = [ROT, BLAU, GRUEN, ORANGE];
      const ziel = namen[gem.findIndex((p) => p[0] === x && p[1] === y)], tausch = namen[gem.findIndex((p) => p[0] === y && p[1] === x)];
      return W('Welcher Punkt hat die Koordinaten <b>' + KO(x, y) + '</b>?', ziel, [], 'Erst ' + x + ' nach rechts, dann ' + y + ' nach oben → <b>' + ziel + '</b>. ' + tausch + ' ist ' + KO(y, x) + ' – da sind x und y vertauscht.', { optionen: namen, bild: gitter(gem.map((p, i) => [namen[i], p[0], p[1], farben[i]])) });
    } },
    achse: { t: 'Auf welcher Achse?', gen: () => {
      const k = ganz(1, 6), art = zufall(['x', 'y', 'x', 'y', 'o', 'n']), [x, y] = art === 'x' ? [k, 0] : art === 'y' ? [0, k] : art === 'o' ? [0, 0] : [ganz(1, 6), ganz(1, 6)];
      const r = { x: 'auf der x-Achse', y: 'auf der y-Achse', o: 'im Ursprung', n: 'auf keiner Achse' }[art];
      const warum = { x: 'y = 0 heißt: 0 nach oben. Der Punkt bleibt auf der waagerechten Achse → <b>auf der x-Achse</b>.', y: 'x = 0 heißt: 0 nach rechts. Der Punkt geht nur nach oben → <b>auf der y-Achse</b>.', o: '(0;0) ist der Punkt, wo sich die Achsen treffen → <b>Ursprung</b>.', n: 'x und y sind beide nicht 0 → der Punkt liegt im Feld, <b>auf keiner Achse</b>.' }[art];
      return W('Wo liegt der Punkt <b>' + KO(x, y) + '</b>?', r, [], warum, { optionen: ['auf der x-Achse', 'auf der y-Achse', 'im Ursprung', 'auf keiner Achse'] });
    } },
    geradenArt: { t: 'Parallel oder senkrecht?', gen: () => {
      const art = zufall(['par', 'senk', 'schn']);
      let g1, g2, c1, c2;
      for (;;) {
        if (art === 'par') { const d = zufall(RICHT.par), p = [ganz(0, 4), ganz(0, 4)], o = d[1] !== 0 ? [ganz(2, 3), 0] : [0, ganz(2, 3)]; g1 = [p[0], p[1], p[0] + d[0], p[1] + d[1]]; g2 = [p[0] + o[0], p[1] + o[1], p[0] + o[0] + d[0], p[1] + o[1] + d[1]]; }
        else { const [d1, d2] = zufall(RICHT[art]), s = [ganz(2, 4), ganz(2, 4)]; g1 = [s[0], s[1], s[0] + d1[0], s[1] + d1[1]]; g2 = [s[0], s[1], s[0] + d2[0], s[1] + d2[1]]; }
        c1 = zuschneiden(...g1, 6); c2 = zuschneiden(...g2, 6); if (laenge(c1) >= 3 && laenge(c2) >= 3) break;
      }
      const r = { par: 'parallel', senk: 'senkrecht', schn: 'schneidend, aber nicht senkrecht' }[art];
      const warum = { par: 'Die Geraden laufen in die gleiche Richtung und haben überall den gleichen Abstand. Sie treffen sich nie → <b>parallel</b>.', senk: 'Die Geraden kreuzen sich im <b>rechten Winkel (90°)</b> → <b>senkrecht</b>. Prüfe mit dem Geodreieck.', schn: 'Die Geraden kreuzen sich in einem Punkt, aber <b>nicht</b> im rechten Winkel → <b>schneidend</b>.' }[art];
      return W('Wie liegen die rote und die blaue Gerade zueinander?', r, [], warum, { optionen: ['parallel', 'senkrecht', 'schneidend, aber nicht senkrecht'], bild: gitter([], { geraden: [[...g1, ROT], [...g2, BLAU]] }) });
    } },
    schnittpunkt: { t: 'Schnittpunkt ablesen', gen: (b) => {
      let x, y, bild;
      if (Math.random() < 0.7) { do { x = ganz(1, 5); y = ganz(1, 5); } while (x === y); bild = gitter([], { geraden: [[0, y, 1, y], [x, 0, x, 1, BLAU]] }); }
      else { const c = ganz(1, 3); x = ganz(1, 6 - c); y = x + c; bild = gitter([], { geraden: [[0, c, 1, c + 1], [x, 0, x, 1, BLAU]] }); }
      const warum = 'Die Geraden treffen sich bei <b>x = ' + x + '</b> (nach rechts) und <b>y = ' + y + '</b> (nach oben) → Schnittpunkt <b>S' + KO(x, y) + '</b>.';
      if (b <= 1) return W('Welche Koordinaten hat der <b>Schnittpunkt S</b> der beiden Geraden?', KO(x, y), [KO(y, x), KO(x, 0), KO(0, y)], warum, { bild });
      return TK('Schreib die Koordinaten des Schnittpunkts S auf, zum Beispiel so: (1;5)', x, y, 'S', warum, { bild, consigne: ['Bestimme den Schnittpunkt.'] });
    } },
    viereck: { t: 'Rechteck im Koordinatensystem', gen: (b) => {
      const x1 = ganz(0, 3), x2 = ganz(x1 + 2, 6), y1 = ganz(0, 3), y2 = ganz(y1 + 2, 6);
      const bild = gitter([['A', x1, y1], ['B', x2, y1], ['C', x2, y2]], { strecken: [[x1, y1, x2, y1], [x2, y1, x2, y2]] });
      const warumD = 'D liegt über A (gleiches x = ' + x1 + ') und auf der Höhe von C (gleiches y = ' + y2 + ') → <b>D' + KO(x1, y2) + '</b>.';
      if (b <= 1) return W('A, B und C sind Ecken eines Rechtecks ABCD. Welche Koordinaten hat <b>D</b>?', KO(x1, y2), [KO(y2, x1), KO(x1 + 1, y2), KO(x1, y2 - 1), KO(x2, y2 + 1 <= 6 ? y2 + 1 : y1)], warumD, { bild });
      if (Math.random() < 0.5) return TK('A, B und C sind Ecken eines Rechtecks ABCD. Schreib die Koordinaten von D auf, zum Beispiel so: (1;5)', x1, y2, 'D', warumD, { bild, consigne: ['Ergänze den Punkt D zu einem Rechteck.'] });
      const ab = Math.random() < 0.5, l = ab ? x2 - x1 : y2 - y1;
      return T('Wie lang ist die Seite <b>' + (ab ? 'AB' : 'BC') + '</b>? (1 Kästchen = 1 Einheit)', l, ab ? 'AB ist waagerecht: von x = ' + x1 + ' bis x = ' + x2 + ' → ' + x2 + ' − ' + x1 + ' = <b>' + l + '</b>.' : 'BC ist senkrecht: von y = ' + y1 + ' bis y = ' + y2 + ' → ' + y2 + ' − ' + y1 + ' = <b>' + l + '</b>.', { bild, nach: 'Einheiten', consigne: ['Berechne die Seitenlänge.'] });
    } },
  },
  test: () => [['ablesen', 2], ['finden', 1], ['achse', 1], ['geradenArt', 2], ['schnittpunkt', 1], ['viereck', 2]],
  spiel: { t: 'Koordinaten-Blitz', sy: '🗺', was: 'Erst rechts, dann hoch! Tipp schnell den richtigen Punkt oder die richtige Lage.', karten: ['ablesen', 'finden', 'achse', 'geradenArt'] },
};

// ---------- Etappe 5: Parallelogramm, Trapez, zusammengesetzte Figuren ----------
const TRIPEL = { 3: [[0, 3], [4, 5]], 4: [[0, 4], [3, 5]], 8: [[0, 8], [6, 10], [15, 17]], 12: [[0, 12], [5, 13], [9, 15], [16, 20]] };   // Höhe → [Versatz, schräge Seite]
const FORMELN = [['die Fläche eines Parallelogramms', 'g · h'], ['die Fläche eines Trapezes', '(a + c) : 2 · h'], ['den Umfang eines Parallelogramms', '2 · a + 2 · b'], ['den Umfang eines Trapezes', 'a + b + c + d'], ['die Fläche eines Dreiecks', 'g · h : 2']];
const einheitF = () => zufall(['cm', 'cm', 'm']);
const E5 = {
  id: 'vierecke', t: 'Parallelogramm, Trapez, Figuren', sy: '📐', farbe: '#ff9f6b', ex: 'Teil 5', punkte: 12,
  imTest: [['Berechne die Fläche und den Umfang.'], ['Zerlege die Figur und berechne ihre Fläche.']],
  regeln: [
    { t: 'Parallelogramm: Fläche = g · h', kurz: '<b>A = g · h</b> (Grundseite mal Höhe). Die Höhe steht <b>senkrecht</b> auf g – sie ist nicht die schräge Seite!',
      html: () => lead('Ein <b>Parallelogramm</b> hat zwei Paare paralleler Seiten. Schneidest du links ein Dreieck ab und setzt es rechts an, entsteht ein Rechteck mit g und h.') +
        paraBild({ g: 6, h: 4, s: 5, lg: 'g = 6 cm', lh: 'h = 4 cm', ls: '5 cm' }) +
        SO(['Such die Grundseite <b>g</b> und die Höhe <b>h</b> (gestrichelt, mit rechtem Winkel).', 'Rechne <b>A = g · h</b>. Die schräge Seite brauchst du nicht.', 'Höhe gesucht? <b>h = A : g</b>.']) +
        BSP('das Parallelogramm im Bild', ['g = 6 cm, h = 4 cm (die 5 cm sind die schräge Seite)', 'A = 6 · 4 = <b>24 cm²</b>', 'rückwärts: A = 24 cm², g = 6 cm → h = 24 : 6 = <b>4 cm</b>']) +
        achtung('Die Höhe ist der <b>senkrechte</b> Abstand. 6 · 5 = 30 wäre falsch.') +
        soTest('Berechne die Fläche und den Umfang.', '', 'Parallelogramm: g = 8 cm, h = 4 cm, schräge Seite 5 cm. Fläche?', 'A = 8 · 4 = <b>32 cm²</b>'),
      aufgaben: ['paraA', 'paraA'] },
    { t: 'Umfang: alle Seiten zusammen', kurz: 'Parallelogramm: <b>U = 2 · a + 2 · b</b>. Trapez: <b>U = a + b + c + d</b>. Der Umfang hat die Einheit cm (nicht cm²).',
      html: () => lead('Der <b>Umfang</b> ist der Weg einmal um die Figur herum. Du addierst alle Seiten.') +
        SO(['Schreib alle Seitenlängen auf.', 'Parallelogramm: Gegenüberliegende Seiten sind gleich lang → <b>U = 2 · a + 2 · b</b>.', 'Trapez: alle 4 Seiten addieren → <b>U = a + b + c + d</b>. Einheit: cm oder m.']) +
        BSP('zwei Figuren', ['Parallelogramm a = 5 cm, b = 3 cm: U = 2 · 5 + 2 · 3 = 10 + 6 = <b>16 cm</b>', 'Trapez 6 cm, 4 cm, 3 cm, 5 cm: U = 6 + 4 + 3 + 5 = <b>18 cm</b>']) +
        achtung('Die Höhe h gehört <b>nicht</b> zum Umfang – sie ist keine Seite.') +
        soTest('Berechne die Fläche und den Umfang.', '', 'Parallelogramm: a = 8 cm, b = 5 cm. Umfang?', 'U = 2 · 8 + 2 · 5 = <b>26 cm</b>'),
      aufgaben: ['paraU', 'trapezU'] },
    { t: 'Trapez: Fläche = (a + c) : 2 · h', kurz: '<b>A = (a + c) : 2 · h</b>. a und c sind die zwei parallelen Seiten. Erst addieren, dann halbieren, dann mal h.',
      html: () => lead('Ein <b>Trapez</b> hat zwei parallele Seiten a und c. (a + c) : 2 ist die mittlere Breite – als wäre es ein Rechteck.') +
        trapezBild({ a: 8, c: 4, h: 3, lA: 'a = 8 cm', lC: 'c = 4 cm', lH: 'h = 3 cm' }) +
        SO(['Addiere die zwei parallelen Seiten: a + c.', 'Teile durch 2.', 'Nimm mal die Höhe h.', 'Höhe gesucht? h = A : ((a + c) : 2).']) +
        BSP('das Trapez im Bild', ['a + c = 8 + 4 = 12', '12 : 2 = 6', '6 · 3 = <b>18 cm²</b>']) +
        achtung('Das „: 2“ nicht vergessen! (8 + 4) · 3 = 36 wäre doppelt so viel.') +
        soTest('Berechne die Fläche und den Umfang.', '', 'Trapez: a = 12 cm, c = 8 cm, h = 5 cm. Fläche?', '(12 + 8) : 2 · 5 = <b>50 cm²</b>'),
      aufgaben: ['trapezA', 'hoehe', 'formel'] },
    { t: 'Zusammengesetzte Figuren', kurz: '① In bekannte Figuren zerlegen. ② Jede Fläche einzeln rechnen. ③ Addieren – ein Loch abziehen.',
      html: () => lead('Schwierige Figuren <b>zerlegst</b> du in Rechtecke, Dreiecke und Trapeze.') +
        hausBild(8, 5, 3, 'm') +
        SO(['Zerlege die Figur in bekannte Figuren.', 'Rechne jede Fläche einzeln.', 'Zähl die Flächen zusammen. Ein <b>Loch</b> ziehst du ab.']) +
        BSP('das Haus im Bild', ['Wand (Rechteck): 8 · 5 = 40 m²', 'Dach (Dreieck): 8 · 3 : 2 = 12 m²', 'zusammen: 40 + 12 = <b>52 m²</b>']) +
        regeln(['Rechteck 10 cm · 6 cm mit quadratischem Loch 2 cm · 2 cm: 60 − 4 = <b>56 cm²</b>']) +
        achtung('Beim Dreieck das „: 2“ nicht vergessen: Dach = 8 · 3 : 2, nicht 8 · 3.') +
        soTest('Zerlege die Figur und berechne ihre Fläche.', '', 'Haus: Rechteck 6 m · 4 m, Dach 6 m breit und 2 m hoch', '24 + 6 = <b>30 m²</b>'),
      aufgaben: ['zusammen', 'zusammen'] },
  ],
  karten: {
    paraA: { t: 'Fläche Parallelogramm', gen: (b) => {
      const g = ganz(3, 12), h = ganz(2, 9), s = h + ganz(1, 3), A = g * h, e = einheitF(), bild = paraBild({ g, h, s, lg: 'g = ' + g + ' ' + e, lh: 'h = ' + h + ' ' + e, ls: s + ' ' + e });
      const warum = 'A = g · h = ' + g + ' · ' + h + ' = <b>' + A + ' ' + e + '²</b>. Die schräge Seite (' + s + ' ' + e + ') brauchst du für die Fläche nicht.';
      if (b === 0) return W('Berechne die Fläche des Parallelogramms.', A + ' ' + e + '²', FZ(A, [g * s, g * h / 2, g + h, (g + h) * 2], ' ' + e + '²'), warum, { bild });
      return T('Berechne die Fläche des Parallelogramms.', A, warum, { bild, nach: e + '²', consigne: ['Berechne die Fläche.'] });
    } },
    paraU: { t: 'Umfang Parallelogramm', gen: (b) => {
      const a = ganz(4, 15), sb = ganz(3, Math.min(a, 12)), mitH = Math.random() < 0.5, h = ganz(2, sb - 1), e = einheitF(), U = 2 * a + 2 * sb;
      const bild = paraBild({ g: a, h: mitH ? h : sb * 0.8, s: sb, lg: 'a = ' + a + ' ' + e, ls: 'b = ' + sb + ' ' + e, lh: mitH ? 'h = ' + h + ' ' + e : null });
      const warum = 'U = 2 · a + 2 · b = 2 · ' + a + ' + 2 · ' + sb + ' = ' + 2 * a + ' + ' + 2 * sb + ' = <b>' + U + ' ' + e + '</b>.' + (mitH ? ' Die Höhe brauchst du für den Umfang nicht.' : '');
      if (b === 0) return W('Berechne den Umfang des Parallelogramms.', U + ' ' + e, FZ(U, [a + sb, a * sb, mitH ? 2 * a + 2 * h : 2 * a + sb, 4 * a], ' ' + e), warum, { bild });
      return T('Berechne den Umfang des Parallelogramms.', U, warum, { bild, nach: e, consigne: ['Berechne den Umfang.'] });
    } },
    trapezA: { t: 'Fläche Trapez', gen: (b) => {
      let a, c, h; do { c = ganz(2, 10); a = c + ganz(2, 8); h = ganz(2, 9); } while (((a + c) * h) % 2 !== 0 && Math.random() < 0.7);
      const A = (a + c) / 2 * h, e = einheitF(), bild = trapezBild({ a, c, h, p: (a - c) * zufall([0.3, 0.5, 0.7]), lA: 'a = ' + a + ' ' + e, lC: 'c = ' + c + ' ' + e, lH: 'h = ' + h + ' ' + e });
      const warum = 'A = (a + c) : 2 · h = (' + a + ' + ' + c + ') : 2 · ' + h + ' = ' + Z((a + c) / 2) + ' · ' + h + ' = <b>' + Z(A) + ' ' + e + '²</b>.';
      if (b === 0) return W('Berechne die Fläche des Trapezes.', Z(A) + ' ' + e + '²', FZ(A, [(a + c) * h, a * h, (a - c) / 2 * h, a * c], ' ' + e + '²'), warum, { bild });
      return T('Berechne die Fläche des Trapezes.', A, warum, { bild, nach: e + '²', consigne: ['Berechne die Fläche.'] });
    } },
    trapezU: { t: 'Umfang Trapez', gen: (b) => {
      const h = zufall([3, 4, 8, 12]); let p, d, q, sb; do { [p, d] = zufall(TRIPEL[h]); [q, sb] = zufall(TRIPEL[h]); } while (p + q === 0);
      const c = ganz(3, 10), a = c + p + q, U = a + sb + c + d, e = einheitF(), mitH = Math.random() < 0.5;
      const bild = trapezBild({ a, c, h, p, lA: 'a = ' + a + ' ' + e, lC: 'c = ' + c + ' ' + e, lB: 'b = ' + sb + ' ' + e, lD: 'd = ' + d + ' ' + e, lH: mitH ? 'h = ' + h + ' ' + e : null });
      const warum = 'U = a + b + c + d = ' + a + ' + ' + sb + ' + ' + c + ' + ' + d + ' = <b>' + U + ' ' + e + '</b>.' + (mitH ? ' Die Höhe ist keine Seite – sie gehört nicht dazu.' : '');
      if (b === 0) return W('Berechne den Umfang des Trapezes.', U + ' ' + e, FZ(U, [a + c, U - d, mitH ? a + c + 2 * h : U + c, 2 * a + 2 * c], ' ' + e), warum, { bild });
      return T('Berechne den Umfang des Trapezes.', U, warum, { bild, nach: e, consigne: ['Berechne den Umfang.'] });
    } },
    zusammen: { t: 'Zusammengesetzte Figuren', gen: (b) => {
      const art = zufall(['haus', 'L', 'loch']), e = einheitF();
      let A, bild, warum, falsch;
      if (art === 'haus') { const sb = ganz(2, 6) * 2, wd = ganz(3, 8), d = ganz(2, 6); A = sb * wd + sb * d / 2; bild = hausBild(sb, wd, d, e); falsch = [sb * wd + sb * d, sb * wd, sb * (wd + d) / 2];
        warum = 'Rechteck: ' + sb + ' · ' + wd + ' = ' + sb * wd + ' ' + e + '². Dreieck: ' + sb + ' · ' + d + ' : 2 = ' + Z(sb * d / 2) + ' ' + e + '². Zusammen: <b>' + Z(A) + ' ' + e + '²</b>.'; }
      else if (art === 'L') { const a = ganz(5, 12), bb = ganz(4, 10), c = ganz(2, a - 2), d = ganz(2, bb - 2); A = a * bb - c * d; bild = lBild(a, bb, c, d, e); falsch = [a * bb, a * bb + c * d, a * (bb - d) + (a - c) * bb];
        warum = 'Großes Rechteck: ' + a + ' · ' + bb + ' = ' + a * bb + ' ' + e + '². Fehlende Ecke: ' + c + ' · ' + d + ' = ' + c * d + ' ' + e + '². ' + a * bb + ' − ' + c * d + ' = <b>' + A + ' ' + e + '²</b>.'; }
      else { const a = ganz(6, 14), bb = ganz(5, 10), s = ganz(2, Math.min(a, bb) - 3); A = a * bb - s * s; bild = lochBild(a, bb, s, e); falsch = [a * bb, a * bb - 4 * s, a * bb + s * s];
        warum = 'Rechteck: ' + a + ' · ' + bb + ' = ' + a * bb + ' ' + e + '². Loch: ' + s + ' · ' + s + ' = ' + s * s + ' ' + e + '². ' + a * bb + ' − ' + s * s + ' = <b>' + A + ' ' + e + '²</b>.'; }
      if (b === 0) return W('Berechne die Fläche der Figur.', Z(A) + ' ' + e + '²', FZ(A, falsch, ' ' + e + '²'), warum, { bild });
      return T('Berechne die Fläche der Figur.', A, warum, { bild, nach: e + '²', consigne: ['Zerlege die Figur und berechne ihre Fläche.'] });
    } },
    hoehe: { t: 'Höhe gesucht', gen: (b) => {
      const e = einheitF();
      if (Math.random() < 0.6) {
        const g = ganz(3, 12), h = ganz(2, 9), A = g * h, frage = 'Ein Parallelogramm hat die Fläche <b>A = ' + A + ' ' + e + '²</b> und die Grundseite <b>g = ' + g + ' ' + e + '</b>. Wie groß ist die Höhe h?';
        const warum = 'A = g · h, also h = A : g = ' + A + ' : ' + g + ' = <b>' + h + ' ' + e + '</b>. Probe: ' + g + ' · ' + h + ' = ' + A + ' ✓';
        if (b === 0) return W(frage, h + ' ' + e, FZ(h, [A - g, A * g, A / 2, g], ' ' + e), warum);
        return T(frage, h, warum, { nach: e, consigne: ['Berechne die Höhe.'] });
      }
      const c = ganz(2, 8), a = c + 2 * ganz(1, 4), m = (a + c) / 2, h = ganz(2, 8), A = m * h;
      const frage = 'Ein Trapez hat <b>a = ' + a + ' ' + e + '</b>, <b>c = ' + c + ' ' + e + '</b> und die Fläche <b>A = ' + A + ' ' + e + '²</b>. Wie groß ist die Höhe h?';
      const warum = '(a + c) : 2 = (' + a + ' + ' + c + ') : 2 = ' + m + '. Dann h = ' + A + ' : ' + m + ' = <b>' + h + ' ' + e + '</b>. Probe: ' + m + ' · ' + h + ' = ' + A + ' ✓';
      if (b === 0) return W(frage, h + ' ' + e, FZ(h, [A / (a + c), A - a - c, A / a, 2 * h].map((x) => Math.round(x * 10) / 10).filter((x) => x > 0), ' ' + e), warum);
      return T(frage, h, warum, { nach: e, consigne: ['Berechne die Höhe.'] });
    } },
    formel: { t: 'Welche Formel?', gen: () => {
      const [was, f] = zufall(FORMELN);
      return W('Mit welcher Formel berechnest du <b>' + was + '</b>?', f, FORMELN.map((x) => x[1]), 'Formel für ' + was + ': <b>' + f + '</b>.');
    } },
  },
  test: () => [['paraA', 2], ['paraU', 2], ['trapezA', 2], ['trapezU', 1], ['zusammen', 3], ['hoehe', 1], ['formel', 1]],
};

// ---------- Etappe 6: Der Kreis ----------
const DINGK = [['Ein Kreis', 'cm', 1, 15], ['Ein Kreis', 'cm', 1, 12], ['Ein Fahrradrad', 'cm', 25, 35], ['Ein rundes Beet', 'm', 1, 6], ['Ein runder Tisch', 'cm', 30, 50], ['Ein Teller', 'cm', 8, 14], ['Ein runder Teich', 'm', 2, 9], ['Eine Pizza', 'cm', 12, 18], ['Ein runder Platz', 'm', 5, 20]];
const WAS = [['Lina will um ein rundes Beet einen Zaun bauen. Wie viel Zaun braucht sie?', 'U'], ['Ben will ein rundes Beet mit Rasen einsäen. Wie groß ist die Fläche?', 'A'],
  ['Wie viel Band brauchst du, um einmal um eine runde Torte zu gehen?', 'U'], ['Wie viel Platz braucht ein runder Teppich auf dem Boden?', 'A'], ['Ein Rad rollt genau einmal herum. Wie weit kommt es?', 'U'],
  ['Wie viel Stoff brauchst du für eine runde Tischdecke?', 'A'], ['Wie groß ist eine Pizza (für den Belag)?', 'A'], ['Wie lang ist der Rand eines runden Spiegels?', 'U'],
  ['Wie viel Farbe brauchst du, um eine runde Scheibe ganz anzumalen?', 'A'], ['Wie weit läufst du einmal um einen runden Platz herum?', 'U']];
const OPT_UA = ['den Umfang: U = 2 · π · r', 'die Fläche: A = π · r · r'];
const E6 = {
  id: 'kreis', t: 'Der Kreis: Umfang und Fläche', sy: '⭕', farbe: '#ff8ac6', ex: 'Teil 6', punkte: 10,
  imTest: [['Berechne den Umfang und die Fläche des Kreises. Rechne mit π ≈ 3,14.'], ['Berechne die Fläche der Figur.']],
  regeln: [
    { t: 'Radius und Durchmesser', kurz: '<b>Radius r</b>: vom Mittelpunkt M zum Rand. <b>Durchmesser d</b>: ganz durch. <b>d = 2 · r</b> und <b>r = d : 2</b>.',
      html: () => lead('Jeder Punkt auf dem Kreis ist gleich weit vom <b>Mittelpunkt M</b> entfernt.') +
        '<div class="pt-reihe">' + kreisBild('r', 'r = 5 cm') + kreisBild('d', 'd = 10 cm') + '</div>' +
        SO(['<b>Radius r</b>: von M bis zum Rand. <b>Durchmesser d</b>: einmal ganz durch, durch M.', 'Radius gegeben → <b>d = 2 · r</b>.', 'Durchmesser gegeben → <b>r = d : 2</b>.']) +
        BSP('r und d', ['r = 5 cm → d = 2 · 5 = <b>10 cm</b>', 'd = 10 cm → r = 10 : 2 = <b>5 cm</b>']) +
        achtung('Lies genau: Steht in der Aufgabe <b>d</b>, musst du für die Formeln zuerst r = d : 2 rechnen.') +
        soTest('Berechne den Umfang und die Fläche des Kreises. Rechne mit π ≈ 3,14.', '', 'Der Durchmesser ist 14 cm. Wie groß ist der Radius?', 'r = 14 : 2 = <b>7 cm</b>'),
      aufgaben: ['rd', 'rd'] },
    { t: 'Der Umfang: U = 2 · π · r', kurz: '<b>U = 2 · π · r</b> (oder π · d). Wir rechnen mit π ≈ 3,14. Einheit: cm, m.',
      html: () => lead('<b>π</b> (sprich „Pi“) ist eine besondere Zahl: Der Umfang ist immer etwas mehr als 3-mal der Durchmesser. Wir rechnen mit <b>π ≈ 3,14</b>.') +
        SO(['Schreib r auf. Ist d gegeben? Dann r = d : 2 (oder gleich U = 3,14 · d).', 'Rechne 2 · 3,14 = 6,28.', 'Rechne <b>U = 6,28 · r</b>. Einheit: cm oder m.']) +
        BSP('r = 5 cm', ['U = 2 · 3,14 · 5', '= 6,28 · 5', '= <b>31,4 cm</b>']) +
        regeln(['d = 10 cm: U = 3,14 · 10 = <b>31,4 cm</b> (gleich, weil d = 2 · r)']) +
        achtung('Umfang ist eine Länge: Einheit <b>cm</b>, nicht cm².') +
        soTest('Berechne den Umfang und die Fläche des Kreises. Rechne mit π ≈ 3,14.', '', 'r = 10 cm. Umfang?', 'U = 2 · 3,14 · 10 = <b>62,8 cm</b>'),
      aufgaben: ['kreisU', 'kreisU'] },
    { t: 'Die Fläche: A = π · r · r', kurz: '<b>A = π · r · r</b> (π · r²). Beim Umfang kommt r einmal vor, bei der Fläche zweimal. Einheit: cm², m².',
      html: () => lead('Für die <b>Fläche</b> nimmst du den Radius <b>zweimal</b>: A = π · r · r.') +
        SO(['Schreib r auf. Ist d gegeben? Erst r = d : 2.', 'Rechne r · r.', 'Nimm mal 3,14. Einheit: cm² oder m².']) +
        BSP('r = 5 cm', ['r · r = 5 · 5 = 25', 'A = 3,14 · 25 = <b>78,5 cm²</b>']) +
        regeln(['d = 4 cm → r = 2 cm: A = 3,14 · 2 · 2 = <b>12,56 cm²</b>', 'Zaun um ein Beet → Umfang. Rasen für ein Beet → Fläche.']) +
        achtung('r · r ist <b>nicht</b> r · 2! Bei r = 5 ist r · r = 25, aber r · 2 = 10.') +
        soTest('Berechne den Umfang und die Fläche des Kreises. Rechne mit π ≈ 3,14.', '', 'Eine Pizza hat r = 15 cm. Fläche?', 'A = 3,14 · 15 · 15 = <b>706,5 cm²</b>'),
      aufgaben: ['kreisA', 'kreisA', 'kreisWas'] },
    { t: 'Halbkreis und Figuren mit Kreisen', kurz: 'Halbkreis: π · r · r : 2. Figur mit Halbkreis: Rechteck + Halbkreis. Rundes Loch: Rechteck minus Kreis.',
      html: () => lead('Ein <b>Halbkreis</b> ist ein halber Kreis – also rechnest du die Kreisfläche und teilst durch 2.') +
        halbBild('rechteckHalb', 4, 10, 'm') +
        SO(['Zerlege die Figur: Rechteck, Halbkreis, Kreis.', 'Halbkreis: 3,14 · r · r : 2.', 'Zusammenzählen – ein rundes Loch ziehst du ab.']) +
        BSP('die Figur im Bild', ['Rechteck: 10 · 8 = 80 m²', 'Halbkreis (r = 4 m): 3,14 · 4 · 4 : 2 = 25,12 m²', 'zusammen: 80 + 25,12 = <b>105,12 m²</b>']) +
        achtung('Die Höhe des Rechtecks ist hier der <b>Durchmesser</b> (8 m). Der Radius ist 4 m.') +
        soTest('Berechne die Fläche der Figur.', '', 'Halbkreis mit r = 10 cm', '3,14 · 10 · 10 : 2 = <b>157 cm²</b>'),
      aufgaben: ['halbkreis', 'halbkreis'] },
  ],
  karten: {
    rd: { t: 'Radius und Durchmesser', gen: (b) => {
      const vonR = Math.random() < 0.5, r = b >= 2 && Math.random() < 0.3 ? ganz(2, 9) + 0.5 : ganz(2, 15), d = r * 2;
      if (vonR) {
        const frage = 'Der Radius ist <b>r = ' + Z(r) + ' cm</b>. Wie groß ist der Durchmesser d?', warum = 'd = 2 · r = 2 · ' + Z(r) + ' = <b>' + Z(d) + ' cm</b>.';
        if (b === 0) return W(frage, Z(d) + ' cm', FZ(d, [r / 2, r, r + 2], ' cm'), warum, { bild: kreisBild('r', 'r = ' + Z(r) + ' cm') });
        return T(frage, d, warum, { nach: 'cm', consigne: ['Berechne den Durchmesser.'] });
      }
      const frage = 'Der Durchmesser ist <b>d = ' + Z(d) + ' cm</b>. Wie groß ist der Radius r?', warum = 'r = d : 2 = ' + Z(d) + ' : 2 = <b>' + Z(r) + ' cm</b>.';
      if (b === 0) return W(frage, Z(r) + ' cm', FZ(r, [d * 2, d, d - 2], ' cm'), warum, { bild: kreisBild('d', 'd = ' + Z(d) + ' cm') });
      return T(frage, r, warum, { nach: 'cm', consigne: ['Berechne den Radius.'] });
    } },
    kreisU: { t: 'Umfang des Kreises', gen: (b) => {
      const [ding, e, r0, r9] = zufall(DINGK), r = ganz(r0, r9), d = 2 * r, mitD = Math.random() < 0.35, U = rund(6.28 * r);
      const frage = ding + ' hat ' + (mitD ? 'den Durchmesser <b>d = ' + d + ' ' + e : 'den Radius <b>r = ' + r + ' ' + e) + '</b>. Berechne den <b>Umfang</b>. Rechne mit ' + PI + '.';
      const warum = mitD ? 'U = π · d = 3,14 · ' + d + ' = <b>' + Z(U) + ' ' + e + '</b>. (Oder: r = ' + r + ', U = 2 · 3,14 · ' + r + '.)' : 'U = 2 · π · r = 2 · 3,14 · ' + r + ' = 6,28 · ' + r + ' = <b>' + Z(U) + ' ' + e + '</b>.';
      const bild = kreisBild(mitD ? 'd' : 'r', (mitD ? 'd = ' + d : 'r = ' + r) + ' ' + e);
      if (b === 0) return W(frage, Z(U) + ' ' + e, FZ(U, [3.14 * r, 3.14 * r * r, mitD ? 6.28 * d : 2 * r, 6.28 * d], ' ' + e), warum, { bild });
      return T(frage, U, warum, { bild: b === 1 ? bild : undefined, nach: e, consigne: ['Berechne den Umfang. Rechne mit π ≈ 3,14.'] });
    } },
    kreisA: { t: 'Fläche des Kreises', gen: (b) => {
      const [ding, e, r0, r9] = zufall(DINGK), r = ganz(r0, Math.min(r9, 40)), d = 2 * r, mitD = Math.random() < 0.35, A = rund(3.14 * r * r);
      const frage = ding + ' hat ' + (mitD ? 'den Durchmesser <b>d = ' + d + ' ' + e : 'den Radius <b>r = ' + r + ' ' + e) + '</b>. Berechne die <b>Fläche</b>. Rechne mit ' + PI + '.';
      const warum = (mitD ? 'Zuerst r = d : 2 = ' + d + ' : 2 = ' + r + ' ' + e + '. ' : '') + 'A = π · r · r = 3,14 · ' + r + ' · ' + r + ' = 3,14 · ' + Z(r * r) + ' = <b>' + Z(A) + ' ' + e + '²</b>.';
      const bild = kreisBild(mitD ? 'd' : 'r', (mitD ? 'd = ' + d : 'r = ' + r) + ' ' + e);
      if (b === 0) return W(frage, Z(A) + ' ' + e + '²', FZ(A, [6.28 * r, mitD ? 3.14 * d * d : 3.14 * r, 3.14 * r * r * 2, 3.14 * (r + 1) * (r + 1)].map(rund), ' ' + e + '²'), warum, { bild });
      return T(frage, A, warum, { bild: b === 1 ? bild : undefined, nach: e + '²', consigne: ['Berechne die Fläche. Rechne mit π ≈ 3,14.'] });
    } },
    kreisWas: { t: 'Umfang oder Fläche?', gen: () => {
      const [s, w] = zufall(WAS), r = w === 'U' ? OPT_UA[0] : OPT_UA[1];
      return W(esc(s) + '<br>Was rechnest du aus?', r, [], w === 'U' ? 'Es geht um den <b>Rand</b> – einmal herum → <b>Umfang</b> (cm, m).' : 'Es geht um die <b>ganze Fläche</b> innen → <b>Fläche</b> (cm², m²).', { optionen: OPT_UA });
    } },
    halbkreis: { t: 'Halbkreis und Figuren', gen: (b) => {
      const art = zufall(['halb', 'rechteckHalb', 'loch']), e = einheitF();
      let A, bild, warum, falsch, frage = 'Berechne die Fläche der Figur. Rechne mit ' + PI + '.';
      if (art === 'halb') { const r = ganz(2, 12), K = rund(3.14 * r * r); A = rund(K / 2); bild = halbBild('halb', r, 0, e); falsch = [K, rund(3.14 * r), rund(3.14 * 4 * r * r / 2)];
        warum = 'Ganzer Kreis: 3,14 · ' + r + ' · ' + r + ' = ' + Z(K) + ' ' + e + '². Halbkreis: ' + Z(K) + ' : 2 = <b>' + Z(A) + ' ' + e + '²</b>.'; frage = 'Berechne die Fläche des Halbkreises. Rechne mit ' + PI + '.'; }
      else if (art === 'rechteckHalb') { const r = ganz(2, 6), a = ganz(4, 12), R = a * 2 * r, H = rund(3.14 * r * r / 2); A = rund(R + H); bild = halbBild('rechteckHalb', r, a, e); falsch = [rund(R + 2 * H), R, rund(a * r + H)];
        warum = 'Rechteck: ' + a + ' · ' + 2 * r + ' = ' + R + ' ' + e + '². Halbkreis: 3,14 · ' + r + ' · ' + r + ' : 2 = ' + Z(H) + ' ' + e + '². Zusammen: <b>' + Z(A) + ' ' + e + '²</b>.'; }
      else { const r = ganz(1, 3), a = ganz(8, 14), bb = ganz(2 * r + 3, 10), K = rund(3.14 * r * r); A = rund(a * bb - K); bild = lochBild(a, bb, r, e, true); falsch = [rund(a * bb - 6.28 * r), a * bb, rund(a * bb + K)];
        warum = 'Rechteck: ' + a + ' · ' + bb + ' = ' + a * bb + ' ' + e + '². Rundes Loch: 3,14 · ' + r + ' · ' + r + ' = ' + Z(K) + ' ' + e + '². ' + a * bb + ' − ' + Z(K) + ' = <b>' + Z(A) + ' ' + e + '²</b>.'; }
      if (b === 0) return W(frage, Z(A) + ' ' + e + '²', FZ(A, falsch, ' ' + e + '²'), warum, { bild });
      return T(frage, A, warum, { bild, nach: e + '²', consigne: ['Berechne die Fläche der Figur. Rechne mit π ≈ 3,14.'] });
    } },
  },
  test: () => [['rd', 1], ['kreisU', 3], ['kreisA', 3], ['kreisWas', 1], ['halbkreis', 2]],
  spiel: { t: 'Kreis-Blitz', sy: '⭕', was: 'Radius, Durchmesser, Umfang oder Fläche? Tipp schnell die richtige Antwort.', karten: ['rd', 'kreisWas', 'kreisU', 'kreisA'] },
};

export default {
  code: 'TEST-MA5', fach: 'ma', nr: 5, titel: 'Negative Zahlen, Dreisatz, Flächen', thema: 'Negative Zahlen, Proportionalität und Dreisatz, Koordinatensystem, Parallelogramm, Trapez und Kreis', a1: '#1668c4', a2: '#4b9be8', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Wo brauchst du negative Zahlen oder den Dreisatz im Alltag?'],
  belohnung: ['Mütze „Minus zehn Grad“', { art: 'kopf', sy: '🌡', wert: 'muetze', farbe: '#1668c4' }],
};
