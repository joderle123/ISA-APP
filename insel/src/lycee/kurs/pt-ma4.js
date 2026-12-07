// Prüfungs-Training Mathe · Modul 4 „Teilbarkeit, Brüche, Prozente und Dreiecke“ (Inhalte: Mathe-Programm M4, tools/hefte/daten/mathe-programm.json)
// 6 Etappen = 6 Teile des Tests, zusammen 60 Punkte. Jede Karte erzeugt neue Zahlen; Stufe 0 = antippen, ab Stufe 1/2 = selbst rechnen.
// Brüche schreibst du am Handy so: 3/4 (Bruch-Antworten werden als Text verglichen, damit die normale Tastatur mit „/“ erscheint).
import { esc, zufall, mischen, ganz, wahlAus, zahl, lead, achtung, trick, regeln, soTest, tabelle } from './pruefung-hilfe.js';

// ---------- kleine Bausteine ----------
const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [].concat(loesung).map(String), zahl: true, warum, ...x });
const Z = (n) => zahl(n);
const B = (t) => '<b class="pt-zahl">' + t + '</b>';
const rd = (x) => Math.round(x * 1e6) / 1e6;
const eur = (x) => (Number.isInteger(rd(x)) ? Z(rd(x)) : zahl(x, 2));
// falsche Antworten: nur echte positive Zahlen, die nicht gleich der Lösung sind
const anders = (r, xs) => xs.filter((x) => Number.isFinite(x) && x > 1e-9 && Math.abs(x - r) > 1e-9);
const ggT = (a, b) => (b ? ggT(b, a % b) : a);
// Bruch übereinander (nur in Fragen und Erklärungen; in Antworten und Optionen: 3/4)
const BR = (z, n) => '<span style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;margin:0 .15em;font-size:.92em"><span>' + z + '</span><span style="border-top:2px solid currentColor;padding:0 .2em">' + n + '</span></span>';
const bs = (z, n) => z + '/' + n;
// Erklär-Bausteine: Schritte zum Nachmachen und ein vorgerechnetes Beispiel mit allen Zwischenschritten
const SO = (schritte) => '<div class="pf-regeln"><p><b>So gehst du vor:</b></p>' + schritte.map((s, i) => '<p>' + (i + 1) + '. ' + s + '</p>').join('') + '</div>';
const BSP = (titel, zeilen) => '<div class="pf-regeln pt-bsp"><p><b>✏️ Beispiel: ' + titel + '</b></p>' + zeilen.map((z) => '<p>' + z + '</p>').join('') + '</div>';
const kL = (z, n) => [z + '/' + n, z + ' / ' + n];   // genau diese Schreibweise
// alle gleichwertigen Schreibweisen (auch gekürzt) – wo jeder gleich große Bruch richtig ist
const bL = (z, n) => { const g = ggT(z, n), out = []; for (let t = 1; t <= g; t++) if (g % t === 0) out.push(...kL(z / t, n / t)); return out; };
// falsche Brüche: [z, n]-Paare mit anderem Wert, ohne Doppelte
const andereB = (z, n, paare) => paare.filter(([a, c]) => a > 0 && c > 0 && a * n !== z * c).map(([a, c]) => bs(a, c));
const gekuerzt = (z, n) => { const g = ggT(z, n); return [z / g, n / g]; };
const reduziert = (maxN = 10) => { for (;;) { const n = ganz(2, maxN), z = ganz(1, n - 1); if (ggT(z, n) === 1) return [z, n]; } };

// ---------- SVG-Bilder (weißer Hintergrund, dunkle Schrift) ----------
const r1 = (x) => Math.round(x * 10) / 10;
const SVG = (w, h, inhalt, label) => '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" class="pt-svg" role="img" aria-label="' + esc(label) + '"><rect x="1" y="1" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="12" fill="#fff" stroke="#d8dce6"/>' + inhalt + '</svg>';
const TX = (x, y, t, o = {}) => '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + (o.s || 16) + '" font-weight="' + (o.w || 800) + '" text-anchor="' + (o.a || 'middle') + '" fill="' + (o.f || '#1d2233') + '">' + t + '</text>';
const LN = (x1, y1, x2, y2, o = {}) => '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + (o.f || '#1d2233') + '" stroke-width="' + (o.w || 3) + '" stroke-linecap="round"' + (o.d ? ' stroke-dasharray="' + o.d + '"' : '') + '/>';
const FARBE = '#ff9f6b';
function kreisBild(n, k, px = 150) {
  const c = 80, r = 64, p = (a) => r1(c + r * Math.cos(a)) + ' ' + r1(c + r * Math.sin(a));
  let s = '';
  for (let i = 0; i < n; i++) { const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / n, a1 = a0 + (2 * Math.PI) / n; s += '<path d="M' + c + ' ' + c + ' L' + p(a0) + ' A' + r + ' ' + r + ' 0 0 1 ' + p(a1) + ' Z" fill="' + (i < k ? FARBE : '#fff') + '" stroke="#1d2233" stroke-width="2.5"/>'; }
  return SVG(160, 160, s, 'Kreis in ' + n + ' gleichen Teilen').replace('width="160" height="160"', 'width="' + px + '" height="' + px + '"');
}
function streifenBild(n, k, verteilt = false) {
  const w = 300, x0 = 20, an = verteilt ? mischen(Array.from({ length: n }, (_, i) => i)).slice(0, k) : Array.from({ length: k }, (_, i) => i);
  let s = '';
  for (let i = 0; i < n; i++) s += '<rect x="' + r1(x0 + (i * w) / n) + '" y="20" width="' + r1(w / n) + '" height="50" fill="' + (an.includes(i) ? FARBE : '#fff') + '" stroke="#1d2233" stroke-width="2.5"/>';
  return SVG(340, 90, s, 'Streifen in ' + n + ' gleichen Teilen');
}
// Zahlenstrahl von 0 bis 1 in n Teilen, Pfeil bei k/n
function bruchStrahl(n, k, text = '?') {
  const x0 = 34, x1 = 394, x = (i) => x0 + ((x1 - x0) * i) / n;
  let s = LN(20, 62, 412, 62, { w: 3 }) + '<path d="M412 55 L424 62 L412 69 Z" fill="#1d2233"/>';
  for (let i = 0; i <= n; i++) s += LN(x(i), i % n ? 52 : 46, x(i), i % n ? 72 : 78, { w: i % n ? 2 : 3 });
  s += TX(x0, 100, '0', { s: 17 }) + TX(x1, 100, '1', { s: 17 });
  s += '<path d="M' + r1(x(k)) + ' 46 L' + r1(x(k) - 7) + ' 32 L' + r1(x(k) + 7) + ' 32 Z" fill="#e0384f"/>' + TX(x(k), 26, text, { s: 17, f: '#c2185b' });
  return SVG(440, 116, s, 'Zahlenstrahl von 0 bis 1');
}
// Hunderterfeld: 10 · 10 Kästchen, k gefärbt
function hunderterFeld(k) {
  const q = 20, x0 = 20, y0 = 14;
  let s = '';
  for (let i = 0; i < 100; i++) s += '<rect x="' + (x0 + (i % 10) * q) + '" y="' + (y0 + Math.floor(i / 10) * q) + '" width="' + q + '" height="' + q + '" fill="' + (i < k ? '#3a6fd8' : '#fff') + '" stroke="#9aa3b5" stroke-width="1"/>';
  return SVG(240, 228, s + '<rect x="' + x0 + '" y="' + y0 + '" width="200" height="200" fill="none" stroke="#1d2233" stroke-width="2.5"/>', 'Hunderterfeld');
}
// Dreieck mit den Seiten a (rechts), b (links), c (unten) – maßstabsgetreu
const dreieckXY = (a, b, c) => { const x = (b * b + c * c - a * a) / (2 * c); return [x, Math.sqrt(Math.max(0, b * b - x * x))]; };
const dick = (a, b, c) => { const [, y] = dreieckXY(a, b, c); return y / Math.max(a, b, c) >= 0.3; };
function eckenBild(P, labels) {
  const G = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3];
  return '<path d="M' + P.map((p) => r1(p[0]) + ' ' + r1(p[1])).join(' L') + ' Z" fill="#7dffb0" fill-opacity=".25" stroke="#1d2233" stroke-width="3"/>' + labels(G);
}
function dreieckBild(a, b, c, e) {
  const [x, y] = dreieckXY(a, b, c), mi = Math.min(0, x), ma = Math.max(c, x), k = Math.min(230 / (ma - mi), 120 / y);
  const P = [[0, 0], [c, 0], [x, y]].map(([px, py]) => [55 + (px - mi) * k + (230 - (ma - mi) * k) / 2, 150 - py * k]);
  return SVG(340, 180, eckenBild(P, (G) => [[0, 1, c], [1, 2, a], [0, 2, b]].map(([i, j, t]) => {
    const mx = (P[i][0] + P[j][0]) / 2, my = (P[i][1] + P[j][1]) / 2, dx = mx - G[0], dy = my - G[1], d = Math.hypot(dx, dy) || 1, o = 20 + Math.abs(dx / d) * 16;
    return TX(mx + (dx / d) * o, my + (dy / d) * o + 6, zahl(t) + ' ' + e, { s: 15 });
  }).join('')), 'Dreieck');
}
// Dreieck aus den Winkeln α (bei A), β (bei B), γ (bei C)
function winkelDreieck(al, be, ga) {
  const rad = (g) => (g * Math.PI) / 180, ac = Math.sin(rad(be)) / Math.sin(rad(ga)), C = [ac * Math.cos(rad(al)), ac * Math.sin(rad(al))];
  const mi = Math.min(0, C[0]), ma = Math.max(1, C[0]), k = Math.min(270 / (ma - mi), 130 / C[1]);
  const P = [[0, 0], [1, 0], C].map(([px, py]) => [35 + (px - mi) * k + (270 - (ma - mi) * k) / 2, 160 - py * k]);
  return SVG(340, 185, eckenBild(P, (G) => [al, be, ga].map((g, i) => { const dx = G[0] - P[i][0], dy = G[1] - P[i][1], d = Math.hypot(dx, dy) || 1, o = Math.min(34, d * 0.55); return TX(P[i][0] + (dx / d) * o, P[i][1] + (dy / d) * o + 6, g + '°', { s: 16 }); }).join('')), 'Dreieck mit Winkeln');
}
// Winkelmesser (Geodreieck-Skala) mit zwei Skalen: außen 0° rechts, innen 0° links
function winkelmesser(g, links) {
  const cx = 190, cy = 186, R = 160, P = (t, r) => [cx + r * Math.cos((t * Math.PI) / 180), cy - r * Math.sin((t * Math.PI) / 180)];
  const t2 = links ? 180 - g : g, [ex, ey] = P(links ? 180 : 0, R + 12), [fx, fy] = P(t2, R + 12);
  let s = '<path d="M' + (cx - R) + ' ' + cy + ' A' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + cy + ' Z" fill="#eaf3ff" stroke="#3a6fd8" stroke-width="2"/>' + LN(cx, cy, ex, ey, { w: 3.5, f: '#e0384f' }) + LN(cx, cy, fx, fy, { w: 3.5, f: '#e0384f' });
  for (let t = 0; t <= 180; t += 5) { const [x1, y1] = P(t, R), [x2, y2] = P(t, R - (t % 10 ? 8 : 15)); s += LN(x1, y1, x2, y2, { w: t % 10 ? 1 : 1.6, f: '#3a6fd8' }); }
  for (let t = 0; t <= 180; t += 10) { const [x, y] = P(t, R - 27), [u, v] = P(t, R - 48); s += TX(x, y + 4, t, { s: 11, w: 800 }) + TX(u, v + 4, 180 - t, { s: 10, w: 700, f: '#6b7385' }); }
  s += '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="#1d2233"/>';
  return SVG(380, 206, s, 'Winkelmesser');
}
// Dreieck ABC mit drei gestrichelten Linien von C: eine ist die Höhe (senkrecht auf AB)
function hoeheBild(nummern) {
  const y0 = 168, cy = 40, cx = zufall([ganz(80, 135), ganz(245, 300)]), xs = [];
  for (let x = 60; x <= 320; x += 5) if (Math.abs(x - cx) >= 45 && Math.abs(x - 190) >= 45) xs.push(x);
  const fuesse = [cx, 190, zufall(xs)];
  let s = '<path d="M40 ' + y0 + ' L340 ' + y0 + ' L' + cx + ' ' + cy + ' Z" fill="#7dffb0" fill-opacity=".2" stroke="#1d2233" stroke-width="3"/>' +
    TX(30, y0 + 6, 'A', { a: 'end' }) + TX(350, y0 + 6, 'B', { a: 'start' }) + TX(cx, cy - 10, 'C');
  fuesse.forEach((x, i) => { s += LN(cx, cy, x, y0, { w: 2.5, f: '#e0507a', d: '6 5' }) + '<circle cx="' + x + '" cy="' + (y0 + 22) + '" r="11" fill="#fff" stroke="#1d2233" stroke-width="2"/>' + TX(x, y0 + 27, nummern[i], { s: 14 }); });
  return SVG(380, 206, s, 'Dreieck mit Linien');
}
// Dreieck mit Grundseite g und Höhe h (Skizze)
function gHBild(g, h, e) {
  const w = 240, hh = Math.max(55, Math.min(125, (h / g) * w)), x0 = 50, y0 = 160, sx = x0 + w * zufall([0.3, 0.4, 0.62, 0.7]);
  return SVG(340, 196, '<path d="M' + x0 + ' ' + y0 + ' L' + (x0 + w) + ' ' + y0 + ' L' + r1(sx) + ' ' + r1(y0 - hh) + ' Z" fill="#7dffb0" fill-opacity=".25" stroke="#1d2233" stroke-width="3"/>' +
    LN(sx, y0 - hh, sx, y0, { w: 2.5, f: '#e0507a', d: '6 5' }) + '<path d="M' + r1(sx) + ' ' + (y0 - 12) + ' L' + r1(sx + 12) + ' ' + (y0 - 12) + ' L' + r1(sx + 12) + ' ' + y0 + '" fill="none" stroke="#e0507a" stroke-width="2"/>' +
    TX(x0 + w / 2, y0 + 24, 'g = ' + zahl(g) + ' ' + e) + TX(sx > x0 + w / 2 ? sx - 8 : sx + 8, y0 - hh / 2 + 6, 'h', { a: sx > x0 + w / 2 ? 'end' : 'start', f: '#c2185b' }) + TX(16, 26, 'h = ' + zahl(h) + ' ' + e, { a: 'start', f: '#c2185b' }), 'Dreieck mit Grundseite und Höhe');
}

// ---------- Etappe 1: Teilbarkeit ----------
const REGEL = { 2: 'endet auf 0, 2, 4, 6 oder 8', 5: 'endet auf 0 oder 5', 10: 'endet auf 0', 3: 'Quersumme durch 3 teilbar', 9: 'Quersumme durch 9 teilbar', 4: 'die letzten zwei Ziffern sind durch 4 teilbar', 25: 'endet auf 00, 25, 50 oder 75', 6: 'durch 2 und durch 3 teilbar' };
const ziffern = (N) => String(N).split('').map(Number);
const qs = (N) => ziffern(N).reduce((a, c) => a + c, 0);
const zwei = (N) => String(N % 100).padStart(2, '0');
function grund(N, t) {
  const ok = N % t === 0, q = qs(N), ja = ok ? ' → <b>ja</b>' : ' → <b>nein</b>';
  if (t === 2 || t === 5 || t === 10) return 'Nur die letzte Ziffer zählt: <b>' + (N % 10) + '</b>. Durch ' + t + ' heißt: ' + REGEL[t] + ja + '.';
  if (t === 3 || t === 9) return 'Quersumme: ' + ziffern(N).join(' + ') + ' = ' + q + '. ' + q + (q % t ? ' ist nicht' : ' ist') + ' durch ' + t + ' teilbar' + ja + '.';
  if (t === 4) return 'Die letzten zwei Ziffern: <b>' + zwei(N) + '</b>. ' + (N % 100 === 0 ? '00 ist durch 4 teilbar' : N % 4 === 0 ? (N % 100) + ' = 4 · ' + (N % 100) / 4 : (N % 100) + ' ist nicht durch 4 teilbar') + ja + '.';
  if (t === 25) return 'Die Endung ist <b>' + zwei(N) + '</b>' + (ok ? ' – das ist 00, 25, 50 oder 75' : ' – nicht 00, 25, 50 oder 75') + ja + '.';
  return 'Durch 2? Letzte Ziffer ' + (N % 10) + ' → ' + (N % 2 ? 'nein' : 'ja') + '. Durch 3? Quersumme ' + q + ' → ' + (q % 3 ? 'nein' : 'ja') + '. ' + (ok ? 'Beides ja → durch 6' : 'Nicht beides → nicht durch 6') + ja + '.';
}
// Zahl, die (nicht) durch t teilbar ist – bei „nein“ gern eine Falle (fast richtig)
function zahlFuer(t, soll, min = 100, max = 9999) {
  const falle = { 4: (N) => N % 2 === 0, 9: (N) => N % 3 === 0, 6: (N) => N % 2 === 0 || N % 3 === 0, 25: (N) => N % 5 === 0, 10: (N) => N % 5 === 0, 5: () => true, 2: () => true, 3: () => true }[t];
  const mitFalle = !soll && Math.random() < 0.7;
  for (;;) { const N = ganz(min, max); if ((N % t === 0) === soll && (!mitFalle || falle(N))) return N; }
}
const jaNein = (frage, N, t, x = {}) => W(frage, N % t === 0 ? 'ja' : 'nein', [], grund(N, t), { optionen: ['ja', 'nein'], ...x });
const E1 = {
  id: 'teilbar', t: 'Teilbarkeit', sy: '➗', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 10,
  imTest: [['Ist die Zahl teilbar? Kreuze an.'], ['Berechne die Quersumme.'], ['Kreise alle Zahlen ein, die teilbar sind.']],
  regeln: [
    { t: 'Durch 2, 5 und 10: die letzte Ziffer', kurz: 'Nur die letzte Ziffer zählt: 0, 2, 4, 6, 8 → durch 2 · 0 oder 5 → durch 5 · 0 → durch 10.',
      html: () => lead('<b>Teilbar</b> heißt: Die Division geht ohne Rest auf. 15 : 5 = 3 → 15 ist durch 5 teilbar.') +
        tabelle(['Teiler', 'Regel', 'Beispiel'], [['2', 'endet auf 0, 2, 4, 6, 8 (gerade Zahl)', '24 ✓ · 37 ✗'], ['5', 'endet auf 0 oder 5', '45 ✓ · 52 ✗'], ['10', 'endet auf 0', '80 ✓ · 85 ✗']]) +
        SO(['Schau <b>nur</b> die letzte Ziffer an.', 'Durch 2: Sie ist 0, 2, 4, 6 oder 8.', 'Durch 5: Sie ist 0 oder 5. Durch 10: Sie ist 0.']) +
        BSP('Ist 4.736 durch 2, 5 oder 10 teilbar?', ['letzte Ziffer: <b>6</b>', '6 ist gerade → durch 2 ✓', '6 ist nicht 0 oder 5 → durch 5 ✗ und durch 10 ✗']) +
        achtung('Eine Zahl, die durch 10 teilbar ist, ist auch durch 2 und durch 5 teilbar: 150 → durch 2, 5 und 10.') +
        soTest('Ist die Zahl teilbar? Kreuze an.', '', 'Ist 4.735 durch 5 teilbar?', '<b>ja</b> – letzte Ziffer 5'),
      aufgaben: ['endziffer', 'endziffer'] },
    { t: 'Durch 3 und 9: die Quersumme', kurz: '<b>Quersumme</b> = alle Ziffern addieren. Quersumme durch 3 teilbar → Zahl durch 3. Quersumme durch 9 teilbar → Zahl durch 9.',
      html: () => lead('Die <b>Quersumme</b> ist die Summe aller Ziffern einer Zahl.') +
        SO(['Rechne die Quersumme: Zähl alle Ziffern zusammen.', 'Ist die Quersumme durch 3 teilbar? Dann ist die Zahl durch 3 teilbar.', 'Ist die Quersumme durch 9 teilbar? Dann ist die Zahl durch 9 teilbar.']) +
        BSP('4.572', ['Quersumme: 4 + 5 + 7 + 2 = <b>18</b>', '18 : 3 = 6 → 4.572 ist durch 3 teilbar ✓', '18 : 9 = 2 → 4.572 ist auch durch 9 teilbar ✓']) +
        regeln(['555: Quersumme 15 → durch 3 ✓, aber nicht durch 9 ✗']) +
        achtung('Du prüfst die <b>Quersumme</b>, nicht die letzte Ziffer: 27 endet auf 7, ist aber durch 3 teilbar (2 + 7 = 9).') +
        trick('Was durch 9 teilbar ist, ist immer auch durch 3 teilbar – aber nicht umgekehrt.') +
        soTest('Berechne die Quersumme. Ist die Zahl durch 3 teilbar?', '', '342', '3 + 4 + 2 = 9 → <b>ja</b>'),
      aufgaben: ['quersumme', 'dreiNeun', 'dreiNeun'] },
    { t: 'Durch 4 und 25: die letzten zwei Ziffern', kurz: 'Durch 4: die letzten zwei Ziffern sind durch 4 teilbar (oder 00). Durch 25: endet auf 00, 25, 50, 75.',
      html: () => lead('Für 4 und 25 schaust du die <b>letzten zwei</b> Ziffern an.') +
        SO(['Nimm die letzten zwei Ziffern als Zahl: 516 → 16.', 'Durch 4: Ist diese Zahl durch 4 teilbar (oder 00)?', 'Durch 25: Ist sie 00, 25, 50 oder 75?']) +
        BSP('516 und 175', ['516 → 16 = 4 · 4 → durch 4 ✓', '175 → 75 → durch 25 ✓', '120 → 20 → durch 4 ✓, aber nicht durch 25 ✗']) +
        achtung('Gerade heißt noch nicht „durch 4“: 18, 30, 50 sind gerade, aber nicht durch 4 teilbar.') +
        soTest('Ist die Zahl teilbar? Kreuze an.', '', 'Ist 1.530 durch 4 teilbar?', '<b>nein</b> – 30 ist nicht durch 4 teilbar'),
      aufgaben: ['vier25', 'vier25'] },
    { t: 'Durch 6: durch 2 UND durch 3', kurz: 'Durch 6 teilbar = durch 2 <b>und</b> durch 3 teilbar. Beides prüfen!',
      html: () => lead('Für 6 prüfst du <b>zwei</b> Regeln. Nur wenn beide stimmen, ist die Zahl durch 6 teilbar.') +
        SO(['Durch 2? Ist die letzte Ziffer gerade?', 'Durch 3? Ist die Quersumme durch 3 teilbar?', 'Nur wenn <b>beides</b> ja ist → durch 6.']) +
        tabelle(['Zahl', 'durch 2?', 'durch 3? (Quersumme)', 'durch 6?'], [['348', 'ja (8)', 'ja (15)', '<b>ja</b>'], ['346', 'ja (6)', 'nein (13)', 'nein'], ['345', 'nein (5)', 'ja (12)', 'nein']]) +
        BSP('348', ['letzte Ziffer 8 → durch 2 ✓', 'Quersumme 3 + 4 + 8 = 15 → durch 3 ✓', 'beides ✓ → <b>durch 6</b>']) +
        achtung('345 ist durch 3 teilbar, aber ungerade → <b>nicht</b> durch 6.') +
        soTest('Kreise alle Zahlen ein, die teilbar sind.', '', 'durch 6: 12 · 15 · 18 · 20', '<b>12 und 18</b>'),
      aufgaben: ['sechs', 'welche'] },
  ],
  karten: {
    endziffer: { t: 'Durch 2, 5 oder 10?', gen: () => { const t = zufall([2, 5, 10]), N = zahlFuer(t, Math.random() < 0.5); return jaNein('Ist ' + B(Z(N)) + ' durch <b>' + t + '</b> teilbar?', N, t); } },
    quersumme: { t: 'Quersumme', gen: (b) => {
      const N = ganz(b >= 2 ? 1000 : 100, b >= 2 ? 99999 : 9999), q = qs(N), frage = 'Berechne die Quersumme von ' + B(Z(N)) + '.', warum = 'Alle Ziffern addieren: ' + ziffern(N).join(' + ') + ' = <b>' + q + '</b>.';
      if (b === 0) return W(frage, q, anders(q, [q + 1, q - 1, q + 2, ziffern(N).length, N % 10 + Math.floor(N / 10) % 10]), warum);
      return T(frage, String(q), warum, { consigne: ['Berechne die Quersumme.'] });
    } },
    dreiNeun: { t: 'Durch 3 oder 9?', gen: () => { const t = zufall([3, 9, 9]), N = zahlFuer(t, Math.random() < 0.5); return jaNein('Ist ' + B(Z(N)) + ' durch <b>' + t + '</b> teilbar?', N, t); } },
    vier25: { t: 'Durch 4 oder 25?', gen: () => { const t = zufall([4, 25]), N = zahlFuer(t, Math.random() < 0.5); return jaNein('Ist ' + B(Z(N)) + ' durch <b>' + t + '</b> teilbar?', N, t); } },
    sechs: { t: 'Durch 6?', gen: () => { const N = zahlFuer(6, Math.random() < 0.45, 100, 999); return jaNein('Ist ' + B(Z(N)) + ' durch <b>6</b> teilbar?', N, 6); } },
    welche: { t: 'Welche Zahlen sind teilbar?', gen: (b) => {
      const t = zufall([2, 3, 4, 5, 6, 9, 10, 25]), mehr = b >= 2, nJa = mehr ? ganz(2, 3) : 1, nNein = mehr ? 6 - nJa : 3, set = new Set(), ja = [], nein = [];
      while (ja.length < nJa) { const N = zahlFuer(t, true, 12, 999); if (!set.has(N)) { set.add(N); ja.push(N); } }
      while (nein.length < nNein) { const N = zahlFuer(t, false, 12, 999); if (!set.has(N)) { set.add(N); nein.push(N); } }
      const warum = 'Durch ' + t + ' heißt: ' + REGEL[t] + '. Teilbar: <b>' + ja.map(Z).join(', ') + '</b>. Nicht teilbar: ' + nein.map(Z).join(', ') + '.';
      if (!mehr) return W('Welche Zahl ist durch <b>' + t + '</b> teilbar?', Z(ja[0]), nein.map(Z), warum);
      return { typ: 'wahl', mehrfach: true, frage: 'Tipp <b>alle</b> Zahlen an, die durch <b>' + t + '</b> teilbar sind.', optionen: mischen([...ja, ...nein].map(Z)), richtig: ja.map(Z), warum, consigne: ['Kreise alle Zahlen ein, die teilbar sind.'] };
    } },
  },
  test: () => [['endziffer', 1], ['endziffer', 1], ['quersumme', 1], ['dreiNeun', 2], ['vier25', 2], ['sechs', 1], ['welche', 2]],
  spiel: { t: 'Teiler-Blitz', sy: '⚡', was: 'Durch 2, 3, 4, 5, 6, 9, 10 oder 25 teilbar? Ja oder nein – tipp schnell.', karten: ['endziffer', 'dreiNeun', 'vier25', 'sechs'] },
};

// ---------- Etappe 2: Brüche verstehen ----------
const E2 = {
  id: 'bruch', t: 'Brüche verstehen', sy: '🍕', farbe: '#ffd166', ex: 'Teil 2', punkte: 10,
  imTest: [['Schreib den Bruch. Benenne Zähler und Nenner.'], ['Berechne den Bruchteil.'], ['Vergleiche und ordne die Brüche.']],
  regeln: [
    { t: 'Zähler, Nenner und Bruchstrich', kurz: '<b>Nenner</b> (unten): in wie viele gleiche Teile. <b>Zähler</b> (oben): wie viele davon. „Der Nenner nennt, der Zähler zählt.“',
      html: () => lead('Ein Bruch beschreibt <b>gleich große</b> Teile eines Ganzen. Oben steht der <b>Zähler</b>, unten der <b>Nenner</b>, dazwischen der <b>Bruchstrich</b>.') +
        '<div class="pt-reihe">' + kreisBild(4, 3, 120) + streifenBild(5, 2) + '</div>' +
        SO(['Zähl <b>alle</b> gleichen Teile → das ist der <b>Nenner</b> (unten).', 'Zähl die gefärbten Teile → das ist der <b>Zähler</b> (oben).', 'Schreib Zähler/Nenner, z. B. 3/4.']) +
        BSP('die Pizza im Bild', ['4 gleiche Teile → Nenner 4', '3 Teile gefärbt → Zähler 3', '→ <b>' + BR(3, 4) + '</b> (drei Viertel)']) +
        achtung('Für den Nenner zählst du <b>alle</b> Teile: 3 gefärbt und 1 weiß sind ' + BR(3, 4) + ', nicht 3/1.') +
        trick('„Der Nenner nennt, der Zähler zählt.“ Am Handy schreibst du einen Bruch mit Schrägstrich: <b>3/4</b>.') +
        soTest('Schreib den Bruch. Benenne Zähler und Nenner.', '', '3 von 8 Kästchen sind gefärbt.', '<b>3/8</b> – Zähler 3, Nenner 8'),
      aufgaben: ['begriff', 'bild', 'bild'] },
    { t: 'Bruchteil einer Menge', kurz: 'Erst durch den <b>Nenner</b> teilen, dann mal den <b>Zähler</b>: 3/5 von 25 → 25 : 5 = 5 → 5 · 3 = 15.',
      html: () => lead('Ein <b>Bruchteil</b> einer Menge ist ein Teil davon, z. B. „zwei Drittel von 12 Bonbons“.') +
        SO(['Teile die Menge durch den <b>Nenner</b>: So viel ist ein Teil.', 'Nimm das mal den <b>Zähler</b>.', 'Rückwärts (Bruchteil bekannt, Ganzes gesucht): durch den Zähler teilen, dann mal den Nenner.']) +
        BSP(BR(2, 3) + ' von 12 Bonbons', ['12 : 3 = 4 → ein Drittel sind 4 Bonbons', '4 · 2 = <b>8</b> → zwei Drittel sind 8 Bonbons']) +
        regeln(['Rückwärts: ' + BR(3, 5) + ' einer Strecke sind 18 m → ' + BR(1, 5) + ' = 18 : 3 = 6 m → ganz = 6 · 5 = <b>30 m</b>']) +
        achtung('Nicht nur durch den Nenner teilen! ' + BR(2, 3) + ' von 12 ist 8 – nicht 4.') +
        soTest('Berechne den Bruchteil.', '', BR(3, 4) + ' von 20 €', '20 : 4 = 5 → 5 · 3 = <b>15 €</b>'),
      aufgaben: ['menge', 'menge'] },
    { t: 'Brüche auf dem Zahlenstrahl', kurz: 'Die Strecke von 0 bis 1 in so viele Teile teilen, wie der <b>Nenner</b> sagt, dann den <b>Zähler</b> abzählen.',
      html: () => lead('Auch Brüche haben einen Platz auf dem Zahlenstrahl – zwischen 0 und 1.') +
        bruchStrahl(8, 3, '?') +
        SO(['Zähl die <b>Schritte</b> (Abstände) von 0 bis 1 → das ist der Nenner.', 'Zähl die Schritte von 0 bis zum Pfeil → das ist der Zähler.', 'Schreib Zähler/Nenner.']) +
        BSP('der Pfeil im Bild', ['von 0 bis 1: 8 Schritte → Achtel', 'von 0 bis zum Pfeil: 3 Schritte', '→ <b>' + BR(3, 8) + '</b>']) +
        achtung('Zähl die <b>Schritte</b>, nicht die Striche: Von 0 bis 1 mit 8 Schritten gibt es 9 Striche.') +
        soTest('Welcher Bruch gehört zum Pfeil?', '', 'Pfeil wie im Bild oben', '<b>3/8</b>'),
      aufgaben: ['strahl', 'strahl'] },
    { t: 'Gleichnamige Brüche vergleichen und ordnen', kurz: 'Gleicher Nenner? Dann nur die <b>Zähler</b> vergleichen: 5/8 > 3/8, weil 5 > 3.',
      html: () => lead('Brüche mit dem <b>gleichen Nenner</b> heißen <b>gleichnamig</b>. Die Teile sind gleich groß – mehr Teile sind mehr.') +
        SO(['Prüf: Haben die Brüche den gleichen Nenner?', 'Dann vergleich nur die <b>Zähler</b>.', 'Größerer Zähler = größerer Bruch.']) +
        BSP('Ordne ' + BR(2, 5) + ', ' + BR(4, 5) + ', ' + BR(1, 5), ['gleicher Nenner: 5', 'Zähler: 1 &lt; 2 &lt; 4', '→ <b>' + BR(1, 5) + ' &lt; ' + BR(2, 5) + ' &lt; ' + BR(4, 5) + '</b>']) +
        achtung('Das geht nur bei <b>gleichem</b> Nenner. ' + BR(1, 2) + ' und ' + BR(1, 4) + ' haben verschiedene Nenner – dort ist ' + BR(1, 2) + ' größer.') +
        soTest('Vergleiche und ordne die Brüche.', '', BR(2, 7) + ' ▢ ' + BR(5, 7), BR(2, 7) + ' &lt; ' + BR(5, 7)),
      aufgaben: ['vergleich', 'ordnen'] },
  ],
  karten: {
    begriff: { t: 'Zähler oder Nenner?', gen: () => {
      let n, z; do { n = ganz(3, 12); z = ganz(1, n - 1); } while (String(n).includes(String(z)) || String(z).includes(String(n)));
      const art = zufall(['zaehler', 'nenner', 'nennerSagt', 'zaehlerSagt']);
      if (art === 'zaehler' || art === 'nenner') { const w = art === 'zaehler' ? z : n, r = art === 'zaehler' ? 'Zähler' : 'Nenner'; return W('Wie heißt die <b>' + w + '</b> im Bruch ' + B(BR(z, n)) + '?', r, [], 'Oben steht der <b>Zähler</b> (' + z + '), unten der <b>Nenner</b> (' + n + '). Die ' + w + ' ist der <b>' + r + '</b>.', { optionen: ['Zähler', 'Nenner', 'Bruchstrich'] }); }
      if (art === 'nennerSagt') return W('Was sagt dir der Nenner im Bruch ' + B(BR(z, n)) + '?', 'Das Ganze hat ' + n + ' gleiche Teile.', [n + ' Teile sind gefärbt.', 'Das Ganze hat ' + z + ' gleiche Teile.', 'Es fehlen ' + n + ' Teile.'], 'Der Nenner (unten) nennt, in wie viele gleiche Teile das Ganze geteilt ist: <b>' + n + '</b>.');
      return W('Was sagt dir der Zähler im Bruch ' + B(BR(z, n)) + '?', z + ' Teile sind gemeint.', ['Das Ganze hat ' + z + ' gleiche Teile.', 'Das Ganze hat ' + n + ' gleiche Teile.', z + ' Teile sind zu viel.'], 'Der Zähler (oben) zählt, wie viele Teile gemeint sind: <b>' + z + '</b>.');
    } },
    bild: { t: 'Welcher Bruch ist gefärbt?', gen: (b) => {
      const n = zufall([3, 4, 5, 6, 8, 10, 12]), k = ganz(1, n - 1), bild = n <= 10 && Math.random() < 0.5 ? kreisBild(n, k) : streifenBild(n, k, b >= 2 && Math.random() < 0.5);
      const warum = 'Das Ganze hat <b>' + n + '</b> gleiche Teile → Nenner ' + n + '. Gefärbt ' + (k === 1 ? 'ist' : 'sind') + ' <b>' + k + '</b> → Zähler ' + k + ' → <b>' + BR(k, n) + '</b>.';
      if (b < 2) return W('Welcher Bruch ist gefärbt?', bs(k, n), [bs(n, k), bs(n - k, n), bs(k, n - k)], warum, { bild });
      return T('Welcher Bruch ist gefärbt? Schreib ihn so: 3/4', bL(k, n), warum, { bild, zahl: false, consigne: ['Schreib den Bruch.'] });
    } },
    menge: { t: 'Bruchteil einer Menge', gen: (b) => {
      const [z, n] = reduziert(10), q = ganz(2, n >= 8 ? 8 : 12), M = n * q, r = z * q, e = zufall(['', '', '€', 'm', 'kg']), E = e ? ' ' + e : '';
      if (b >= 2 && Math.random() < 0.35) {   // rückwärts: der Bruchteil ist bekannt, das Ganze gesucht
        const frage = B(BR(z, n)) + ' einer Menge sind ' + B(r + E) + '. Wie groß ist die ganze Menge?';
        return T(frage, String(M), (z > 1 ? BR(z, n) + ' = ' + r + E + ' → ' + BR(1, n) + ' = ' + r + ' : ' + z + ' = ' + q + E : BR(1, n) + ' = ' + q + E) + ' → das Ganze (' + BR(n, n) + ') = ' + q + ' · ' + n + ' = <b>' + M + E + '</b>.', e ? { nach: e, consigne: ['Berechne.'] } : { consigne: ['Berechne.'] });
      }
      const frage = 'Wie viel sind ' + B(BR(z, n)) + ' von ' + B(M + E) + '?', warum = 'Durch den Nenner: ' + M + ' : ' + n + ' = ' + q + (z > 1 ? '. Mal den Zähler: ' + q + ' · ' + z + ' = <b>' + r + E + '</b>.' : ' → <b>' + r + E + '</b>.');
      if (b === 0) return W(frage, r + E, anders(r, [q, M - r, M * z, r + q, M / z, r + 1, r * 2]).slice(0, 5).map((x) => Z(x) + E), warum);
      return T(frage, String(r), warum, e ? { nach: e, consigne: ['Berechne den Bruchteil.'] } : { consigne: ['Berechne den Bruchteil.'] });
    } },
    strahl: { t: 'Brüche am Zahlenstrahl', gen: (b) => {
      const n = zufall([3, 4, 5, 6, 8, 10]), k = ganz(1, n - 1), bild = bruchStrahl(n, k), warum = 'Von 0 bis 1 sind es <b>' + n + '</b> gleiche Schritte → Nenner ' + n + '. Der Pfeil steht nach <b>' + k + '</b> ' + (k === 1 ? 'Schritt' : 'Schritten') + ' → <b>' + BR(k, n) + '</b>.';
      if (b < 2) return W('Welcher Bruch gehört zum Pfeil?', bs(k, n), [bs(k, n + 1), bs(k + 1, n), bs(n, k), bs(k, 10)], warum, { bild });
      return T('Welcher Bruch gehört zum Pfeil? Schreib ihn so: 3/4', bL(k, n), warum, { bild, zahl: false, consigne: ['Welcher Bruch gehört zum Pfeil?'] });
    } },
    vergleich: { t: '<, > bei gleichem Nenner', gen: () => {
      const n = ganz(5, 12), [a, c] = mischen(Array.from({ length: n - 1 }, (_, i) => i + 1)).slice(0, 2), r = a < c ? '<' : '>', op = a < c ? ' &lt; ' : ' &gt; ';
      return W(B(BR(a, n)) + ' ▢ ' + B(BR(c, n)) + '<br>Setze &lt;, &gt; oder = ein.', r, [], 'Gleicher Nenner (' + n + '): Vergleiche die Zähler. ' + a + op + c + ' → <b>' + BR(a, n) + op + BR(c, n) + '</b>', { optionen: ['<', '>', '='], consigne: ['Setze <, > oder = ein.'] });
    } },
    ordnen: { t: 'Brüche ordnen', gen: (b) => {
      const n = zufall([5, 6, 7, 8, 9, 10, 12]), zs = mischen(Array.from({ length: n - 1 }, (_, i) => i + 1)).slice(0, 4), auf = zs.slice().sort((x, y) => x - y), S = (z) => bs(z, n);
      const warum = 'Gleicher Nenner → nach den Zählern ordnen: ' + auf.join(' &lt; ') + ' → <b>' + auf.map(S).join(' &lt; ') + '</b>.';
      if (b === 0) return W('Welcher Bruch ist der <b>größte</b>?', S(auf[3]), [], warum, { optionen: zs.map(S) });
      if (b === 1) return W('Welcher Bruch ist der <b>kleinste</b>?', S(auf[0]), [], warum, { optionen: zs.map(S) });
      return { typ: 'kacheln', frage: 'Ordne von <b>klein</b> nach <b>groß</b>.', kacheln: zs.map(S), folge: auf.map(S), warum, consigne: ['Ordne die Brüche von klein nach groß.'] };
    } },
  },
  test: () => [['bild', 1], ['begriff', 1], ['menge', 2], ['strahl', 2], ['vergleich', 1], ['vergleich', 1], ['ordnen', 2]],
  spiel: { t: 'Bruch-Blitz', sy: '🍕', was: 'Welcher Bruch ist gefärbt? Zähler oder Nenner? Größer oder kleiner? Tipp schnell.', karten: ['bild', 'begriff', 'vergleich', 'strahl'] },
};

// ---------- Etappe 3: Erweitern, Kürzen, Rechnen ----------
const PIZZA = [['Eine Pizza', 'Du isst', 'dein Bruder isst'], ['Eine Tafel Schokolade', 'Lina isst', 'Sam isst'], ['Ein Kuchen', 'Mia isst', 'Ben isst'], ['Eine Wand', 'Noah streicht', 'Amira streicht']];
const E3 = {
  id: 'kuerzen', t: 'Erweitern, Kürzen, Rechnen', sy: '✂️', farbe: '#7dffb0', ex: 'Teil 3', punkte: 10,
  imTest: [['Erweitere. Kürze so weit wie möglich.'], ['Rechne. Kürze das Ergebnis, wenn es geht.']],
  regeln: [
    { t: 'Erweitern: oben und unten mal', kurz: 'Erweitern = Zähler und Nenner mit derselben Zahl malnehmen. Der Wert bleibt gleich: 1/2 = 3/6.',
      html: () => lead('Beim <b>Erweitern</b> teilst du jedes Stück in kleinere Stücke. Es sind dann mehr Stücke – aber genauso viel Pizza.') +
        '<div class="pt-reihe">' + kreisBild(2, 1, 100) + kreisBild(6, 3, 100) + '</div>' +
        SO(['Such die Zahl, mit der der Nenner malgenommen wurde: 4 → 12 heißt <b>mal 3</b>.', 'Nimm den Zähler mit <b>derselben</b> Zahl mal.', 'Der Wert bleibt gleich – nur die Stücke sind kleiner.']) +
        BSP(BR(3, 4) + ' = ' + BR('▢', 12), ['Nenner: 4 · 3 = 12 → mal 3', 'Zähler: 3 · 3 = 9', '→ ' + BR(3, 4) + ' = <b>' + BR(9, 12) + '</b>']) +
        achtung('Nicht addieren! ' + BR(2, 3) + ' wird nicht zu ' + BR(6, 7) + ', wenn du „plus 4“ rechnest. Immer <b>mal</b>.') +
        soTest('Erweitere.', '', BR(2, 5) + ' = ' + BR('▢', 20), '<b>8</b> (2 · 4)'),
      aufgaben: ['erweitern', 'erweitern'] },
    { t: 'Kürzen: oben und unten geteilt', kurz: 'Kürzen = Zähler und Nenner durch dieselbe Zahl teilen: 9/12 = 3/4. „So weit wie möglich“: bis es nicht mehr geht.',
      html: () => lead('Beim <b>Kürzen</b> teilst du Zähler und Nenner durch dieselbe Zahl. Der Wert bleibt gleich.') +
        SO(['Such eine Zahl, durch die Zähler <b>und</b> Nenner teilbar sind (die Teilbarkeitsregeln helfen!).', 'Teile Zähler und Nenner durch diese Zahl.', 'Geht es noch weiter? Dann noch einmal kürzen – bis es nicht mehr geht.']) +
        BSP(BR(8, 16), ['beide durch 2: ' + BR(4, 8), 'noch einmal durch 2: ' + BR(2, 4), 'noch einmal durch 2: <b>' + BR(1, 2) + '</b> (oder gleich durch 8)']) +
        regeln([BR(6, 9) + ' und ' + BR(8, 12) + ' sind beide gleich ' + BR(2, 3) + ' → sie sind <b>gleichwertig</b> (gleich viel).']) +
        achtung('„So weit wie möglich kürzen“: ' + BR(4, 8) + ' ist noch nicht fertig – es geht weiter bis ' + BR(1, 2) + '.') +
        soTest('Kürze so weit wie möglich.', '', BR(10, 25), '<b>2/5</b> (durch 5)'),
      aufgaben: ['kuerzen', 'gleichwertig'] },
    { t: 'Gleichnamige Brüche addieren und subtrahieren', kurz: 'Gleicher Nenner: nur die <b>Zähler</b> rechnen, der Nenner bleibt: 2/8 + 3/8 = 5/8. Am Ende kürzen.',
      html: () => lead('Bei gleichem Nenner rechnest du nur <b>oben</b>. Der Nenner sagt ja nur, wie groß die Stücke sind – das ändert sich nicht.') +
        SO(['Prüf: Haben beide Brüche den gleichen Nenner?', 'Rechne nur mit den <b>Zählern</b>. Der Nenner bleibt.', 'Kürze das Ergebnis, wenn es geht.']) +
        BSP(BR(7, 12) + ' − ' + BR(3, 12), ['Zähler: 7 − 3 = 4 → ' + BR(4, 12), 'kürzen durch 4 → <b>' + BR(1, 3) + '</b>']) +
        regeln([BR(2, 8) + ' + ' + BR(3, 8) + ' = <b>' + BR(5, 8) + '</b>']) +
        achtung('Der Nenner wird <b>nie</b> addiert: ' + BR(2, 8) + ' + ' + BR(3, 8) + ' ist nicht ' + BR(5, 16) + '!') +
        soTest('Rechne. Kürze das Ergebnis, wenn es geht.', '', BR(4, 9) + ' + ' + BR(2, 9), BR(6, 9) + ' = <b>2/3</b>'),
      aufgaben: ['plus', 'minus'] },
    { t: 'Ein Ganzes minus einen Bruch', kurz: 'Ein Ganzes = n/n: 1 − 3/7 = 7/7 − 3/7 = 4/7.',
      html: () => lead('Ein <b>Ganzes</b> kannst du als Bruch mit gleichem Zähler und Nenner schreiben: 1 = ' + BR(7, 7) + ' = ' + BR(8, 8) + ' …') +
        SO(['Schreib die 1 als Bruch mit dem <b>gleichen Nenner</b> wie der andere Bruch.', 'Rechne Zähler minus Zähler.', 'Kürze, wenn es geht.']) +
        BSP('1 − ' + BR(3, 7), ['1 = ' + BR(7, 7), BR(7, 7) + ' − ' + BR(3, 7) + ' = <b>' + BR(4, 7) + '</b>']) +
        regeln(['Du isst ' + BR(3, 8) + ' der Pizza, dein Bruder ' + BR(2, 8) + '. Weg: ' + BR(5, 8) + '. Übrig: ' + BR(8, 8) + ' − ' + BR(5, 8) + ' = <b>' + BR(3, 8) + '</b>']) +
        achtung('Die 1 ist nicht ' + BR(1, 7) + '! Ein Ganzes sind <b>alle</b> Teile: ' + BR(7, 7) + '.') +
        soTest('Rechne. Kürze das Ergebnis, wenn es geht.', '', '1 − ' + BR(4, 12), BR(12, 12) + ' − ' + BR(4, 12) + ' = ' + BR(8, 12) + ' = <b>2/3</b>'),
      aufgaben: ['ganz', 'ganz'] },
  ],
  karten: {
    erweitern: { t: 'Erweitern', gen: (b) => {
      const [a, n] = reduziert(10), k = ganz(2, 6), N = n * k;
      if (b >= 2 && Math.random() < 0.5) return T('Erweitere ' + B(BR(a, n)) + ' mit <b>' + k + '</b>. Schreib so: 3/4', kL(a * k, N), 'Zähler und Nenner mal ' + k + ': ' + BR(a + ' · ' + k, n + ' · ' + k) + ' = <b>' + BR(a * k, N) + '</b>.', { zahl: false, consigne: ['Erweitere.'] });
      const frage = 'Ergänze: ' + B(BR(a, n) + ' = ' + BR('▢', N)), warum = 'Nenner: ' + n + ' · ' + k + ' = ' + N + ' → auch den Zähler mal ' + k + ': ' + a + ' · ' + k + ' = <b>' + a * k + '</b>. Also ' + BR(a, n) + ' = ' + BR(a * k, N) + '.';
      if (b === 0) return W(frage, a * k, anders(a * k, [a + N - n, a, a * k + 1, N - a, k]), warum);
      return T(frage, String(a * k), warum, { consigne: ['Ergänze den Zähler.'] });
    } },
    kuerzen: { t: 'Kürzen', gen: (b) => {
      const [a, n] = reduziert(10), f = zufall([2, 3, 4, 5, 6]), z = a * f, N = n * f, teil = f === 4 ? 2 : f === 6 ? zufall([2, 3]) : 0;
      const frage = 'Kürze so weit wie möglich: ' + B(BR(z, N));
      const warum = z + ' und ' + N + ' sind beide durch <b>' + f + '</b> teilbar: ' + BR(z + ' : ' + f, N + ' : ' + f) + ' = <b>' + BR(a, n) + '</b>. ' + a + ' und ' + n + ' haben keinen gemeinsamen Teiler mehr.';
      if (b === 0) return W(frage, bs(a, n), [...(teil ? [bs(z / teil, N / teil)] : []), ...andereB(a, n, [[n, a], [a, N], [z - f, N - f], [a + 1, n]])], warum);
      return T(frage + '<br><small>Schreib so: 3/4</small>', kL(a, n), warum, { zahl: false, consigne: ['Kürze so weit wie möglich.'] });
    } },
    gleichwertig: { t: 'Gleichwertige Brüche', gen: () => {
      const [a, n] = reduziert(6), k = ganz(2, 5);
      return W('Welcher Bruch ist <b>gleich viel</b> wie ' + B(BR(a, n)) + '?', bs(a * k, n * k), andereB(a, n, [[a + k, n + k], [a * k, n], [a * k, n + k], [a, n * k], [n, a]]), BR(a, n) + ' mit ' + k + ' erweitert (oben und unten mal ' + k + '): <b>' + BR(a * k, n * k) + '</b>.');
    } },
    plus: { t: 'Gleichnamige Brüche addieren', gen: (b) => {
      let n, a, c; do { n = ganz(5, 12); a = ganz(1, n - 2); c = ganz(1, n - 1 - a); } while (a + c >= n);
      const s = a + c, [p, q] = gekuerzt(s, n), frage = 'Rechne und kürze, wenn es geht: ' + B(BR(a, n) + ' + ' + BR(c, n));
      const warum = 'Gleicher Nenner: nur die Zähler addieren, der Nenner bleibt: ' + a + ' + ' + c + ' = ' + s + ' → ' + (q !== n ? BR(s, n) + ' = <b>' + BR(p, q) + '</b> (gekürzt durch ' + n / q + ')' : '<b>' + BR(p, q) + '</b>') + '.';
      if (b === 0) return W(frage, bs(p, q), andereB(p, q, [[s, 2 * n], [n - s, n], [a * c, n], [s + 1, n]]), warum);
      return T(frage + '<br><small>Schreib so: 3/4</small>', kL(p, q), warum, { zahl: false, consigne: ['Rechne. Kürze das Ergebnis, wenn es geht.'] });
    } },
    minus: { t: 'Gleichnamige Brüche subtrahieren', gen: (b) => {
      const n = ganz(5, 12), a = ganz(3, n - 1), c = ganz(1, a - 1), d = a - c, [p, q] = gekuerzt(d, n), frage = 'Rechne und kürze, wenn es geht: ' + B(BR(a, n) + ' − ' + BR(c, n));
      const warum = 'Gleicher Nenner: nur die Zähler subtrahieren, der Nenner bleibt: ' + a + ' − ' + c + ' = ' + d + ' → ' + (q !== n ? BR(d, n) + ' = <b>' + BR(p, q) + '</b> (gekürzt durch ' + n / q + ')' : '<b>' + BR(p, q) + '</b>') + '.';
      if (b === 0) return W(frage, bs(p, q), andereB(p, q, [[a + c, n], [n - d, n], [d, 2 * n], [d + 1, n]]), warum);
      return T(frage + '<br><small>Schreib so: 3/4</small>', kL(p, q), warum, { zahl: false, consigne: ['Rechne. Kürze das Ergebnis, wenn es geht.'] });
    } },
    ganz: { t: 'Ein Ganzes minus …', gen: (b) => {
      const n = ganz(3, 12);
      let frage, r, warum;
      if (Math.random() < 0.5) { const a = ganz(1, n - 1); r = n - a; frage = 'Rechne und kürze, wenn es geht: ' + B('1 − ' + BR(a, n)); warum = '1 = ' + BR(n, n) + '. ' + BR(n, n) + ' − ' + BR(a, n); }
      else { const [was, p1, p2] = zufall(PIZZA), a = ganz(1, n - 2), c = ganz(1, n - 1 - a); r = n - a - c; frage = was + ' hat ' + n + ' gleiche Teile. ' + p1 + ' ' + BR(a, n) + ', ' + p2 + ' ' + BR(c, n) + '. Welcher Bruch bleibt übrig? Kürze, wenn es geht.'; warum = 'Weg: ' + BR(a, n) + ' + ' + BR(c, n) + ' = ' + BR(a + c, n) + '. Übrig: ' + BR(n, n) + ' − ' + BR(a + c, n); }
      const [p, q] = gekuerzt(r, n); warum += (q !== n ? ' = ' + BR(r, n) + ' = <b>' + BR(p, q) + '</b> (gekürzt).' : ' = <b>' + BR(p, q) + '</b>.');
      if (b === 0) return W(frage, bs(p, q), andereB(p, q, [[n - r, n], [r, n + 1], [1, n], [r + 1, n]]), warum);
      return T(frage + '<br><small>Schreib so: 3/4</small>', kL(p, q), warum, { zahl: false, consigne: ['Rechne. Kürze das Ergebnis, wenn es geht.'] });
    } },
  },
  test: () => [['erweitern', 2], ['kuerzen', 2], ['gleichwertig', 1], ['plus', 2], ['minus', 2], ['ganz', 1]],
};

// ---------- Etappe 4: Brüche und Dezimalzahlen ----------
const MERK = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [1, 20], [1, 25]];
const E4 = {
  id: 'dezimal', t: 'Brüche und Dezimalzahlen', sy: '🔁', farbe: '#ff9f6b', ex: 'Teil 4', punkte: 8,
  imTest: [['Schreib als Dezimalzahl.'], ['Schreib als gekürzten Bruch.'], ['Was ist größer?']],
  regeln: [
    { t: 'Zehntel und Hundertstel', kurz: 'Nenner 10 → eine Stelle nach dem Komma (3/10 = 0,3). Nenner 100 → zwei Stellen (7/100 = 0,07).',
      html: () => lead('Brüche mit dem Nenner <b>10</b> oder <b>100</b> kannst du direkt als Dezimalzahl schreiben.') +
        tabelle(['Bruch', '3/10', '7/100', '25/100', '37/10'], [['Dezimalzahl', '0,3', '0,07', '0,25', '3,7']]) +
        SO(['Nenner <b>10</b> → <b>eine</b> Stelle nach dem Komma.', 'Nenner <b>100</b> → <b>zwei</b> Stellen nach dem Komma.', 'Zu wenig Ziffern? Füll vorne mit 0 auf.']) +
        BSP(BR(7, 100), ['Nenner 100 → zwei Stellen nach dem Komma', 'der Zähler 7 hat nur eine Ziffer → 07', '→ <b>0,07</b> (die 0 hält den Zehntel-Platz)']) +
        achtung(BR(7, 100) + ' ist <b>nicht</b> 0,7 – das wären ' + BR(7, 10) + '.') +
        soTest('Schreib als Dezimalzahl.', '', BR(65, 100), '<b>0,65</b>'),
      aufgaben: ['zehntel', 'zehntel'] },
    { t: 'Die wichtigsten Brüche auswendig', kurz: '1/2 = 0,5 · 1/4 = 0,25 · 3/4 = 0,75 · 1/5 = 0,2 · 1/10 = 0,1',
      html: () => lead('Diese Brüche brauchst du immer wieder – lern sie wie deinen Namen:') +
        tabelle(['Bruch', '1/2', '1/4', '3/4', '1/5', '2/5', '1/10'], [['Dezimalzahl', '0,5', '0,25', '0,75', '0,2', '0,4', '0,1'], ['Prozent', '50 %', '25 %', '75 %', '20 %', '40 %', '10 %']]) +
        SO(['Steht der Bruch in der Tabelle? Dann weißt du die Dezimalzahl.', 'Sonst: Erweitere so, dass unten 10 oder 100 steht: ' + BR(1, 25) + ' = ' + BR(4, 100) + ' = 0,04.', 'Vergleichen: Schreib beide als Dezimalzahl, mach sie gleich lang und vergleiche.']) +
        BSP('Was ist größer: ' + BR(2, 5) + ' oder 0,45?', [BR(2, 5) + ' = 0,4 = 0,40', '0,40 &lt; 0,45', '→ <b>0,45</b> ist größer']) +
        achtung(BR(1, 4) + ' ist <b>nicht</b> 0,4! ' + BR(1, 4) + ' = 0,25 – wie 25 Cent von 1 €.') +
        soTest('Was ist größer?', '', BR(3, 4) + ' oder 0,7', BR(3, 4) + ' = 0,75 → <b>3/4</b>'),
      aufgaben: ['merk', 'ordnenBD'] },
    { t: 'Umwandeln über 10 oder 100', kurz: 'Erweitere so, dass unten 10 oder 100 steht: 1/5 = 2/10 = 0,2 · 3/25 = 12/100 = 0,12.',
      html: () => lead('Steht unten nicht 10 oder 100, <b>erweiterst</b> du zuerst.') +
        SO(['Frag: Mit welcher Zahl wird der Nenner zu 10 oder 100? (5 · 2 = 10, 25 · 4 = 100, 20 · 5 = 100)', 'Erweitere: Zähler und Nenner mal diese Zahl.', 'Schreib den neuen Bruch als Dezimalzahl.']) +
        BSP(BR(3, 25), ['25 · 4 = 100 → mal 4', 'Zähler: 3 · 4 = 12 → ' + BR(12, 100), '→ <b>0,12</b>']) +
        regeln([BR(1, 5) + ': mal 2 → ' + BR(2, 10) + ' = <b>0,2</b>', BR(7, 20) + ': mal 5 → ' + BR(35, 100) + ' = <b>0,35</b>']) +
        achtung('Nicht Zähler und Nenner einfach hinschreiben: ' + BR(3, 25) + ' ist <b>nicht</b> 3,25!') +
        soTest('Schreib als Dezimalzahl.', '', BR(9, 50), BR(18, 100) + ' = <b>0,18</b>'),
      aufgaben: ['erw', 'erw'] },
    { t: 'Von der Dezimalzahl zum Bruch', kurz: '0,6 = 6/10 = 3/5 (kürzen!) · 0,35 = 35/100 = 7/20.',
      html: () => lead('Rückwärts: Du machst aus einer Dezimalzahl einen Bruch.') +
        SO(['Eine Stelle nach dem Komma → Nenner <b>10</b>. Zwei Stellen → Nenner <b>100</b>.', 'Die Ziffern nach dem Komma sind der Zähler.', 'Kürze so weit wie möglich.']) +
        BSP('0,75', ['zwei Stellen → Nenner 100 → ' + BR(75, 100), 'kürzen durch 25 → <b>' + BR(3, 4) + '</b>']) +
        regeln(['0,6 → ' + BR(6, 10) + ' → durch 2 → <b>' + BR(3, 5) + '</b>', '0,05 → ' + BR(5, 100) + ' → durch 5 → <b>' + BR(1, 20) + '</b>']) +
        achtung('0,05 hat <b>zwei</b> Stellen → Nenner 100: ' + BR(5, 100) + ', nicht ' + BR(5, 10) + '.') +
        soTest('Schreib als gekürzten Bruch.', '', '0,2', BR(2, 10) + ' = <b>1/5</b>'),
      aufgaben: ['zurueck', 'zurueck'] },
  ],
  karten: {
    zehntel: { t: 'Zehntel und Hundertstel', gen: (b) => {
      const hundert = Math.random() < 0.5; let z; if (hundert) do { z = ganz(1, 99); } while (z % 10 === 0); else z = b >= 2 && Math.random() < 0.3 ? ganz(11, 99) : ganz(1, 9);
      const n = hundert ? 100 : 10, r = rd(z / n), frage = 'Schreib als Dezimalzahl: ' + B(BR(z, n));
      const warum = 'Nenner ' + n + ' → ' + (hundert ? 'zwei Stellen' : 'eine Stelle') + ' nach dem Komma: ' + BR(z, n) + ' = <b>' + Z(r) + '</b>.';
      if (b === 0) return W(frage, Z(r), anders(r, [rd(r * 10), rd(r / 10), rd(z + 0.1 * (hundert ? 1 : 1)), rd(z / 1000)]).map(Z), warum);
      return T(frage, Z(r), warum, { consigne: ['Schreib als Dezimalzahl.'] });
    } },
    merk: { t: 'Wichtige Brüche', gen: (b) => {
      const [z, n] = zufall(MERK), r = rd(z / n), frage = 'Schreib als Dezimalzahl: ' + B(BR(z, n));
      const warum = n === 10 || n === 100 ? BR(z, n) + ' = <b>' + Z(r) + '</b>.' : 'Erweitern auf ' + (100 % n === 0 && 10 % n !== 0 ? 100 : 10) + ': ' + BR(z, n) + ' = ' + BR(z * ((100 % n === 0 && 10 % n !== 0 ? 100 : 10) / n), 100 % n === 0 && 10 % n !== 0 ? 100 : 10) + ' = <b>' + Z(r) + '</b>.';
      if (b === 0) return W(frage, Z(r), anders(r, [rd(z + n / 10), rd(n / 10), rd(z / 10 + n / 100), rd(r * 10), rd(1 / n === r ? r + 0.5 : 1 / n)]).map(Z), warum);
      return T(frage, Z(r), warum, { consigne: ['Schreib als Dezimalzahl.'] });
    } },
    erw: { t: 'Über 10 oder 100 umwandeln', gen: (b) => {
      let z, n; do { n = zufall([2, 4, 5, 20, 25, 50]); z = ganz(1, n - 1); } while (ggT(z, n) !== 1);
      const Nz = 10 % n === 0 ? 10 : 100, f = Nz / n, r = rd(z / n), frage = 'Schreib als Dezimalzahl: ' + B(BR(z, n));
      const warum = 'Erweitern, damit unten ' + Nz + ' steht: mal ' + f + ' → ' + BR(z * f, Nz) + ' = <b>' + Z(r) + '</b>.';
      if (b === 0) return W(frage, Z(r), anders(r, [rd(z / 10), rd((z * f) / 1000), rd(z + n / 100), rd(n / 100)]).map(Z), warum);
      return T(frage, Z(r), warum, { consigne: ['Schreib als Dezimalzahl.'] });
    } },
    zurueck: { t: 'Dezimalzahl als Bruch', gen: (b) => {
      const [z0, n0] = zufall([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 20], [3, 20], [7, 20], [9, 20], [3, 25], [6, 25], [1, 50], [9, 50]]), r = rd(z0 / n0), st = String(r).split('.')[1].length, N = 10 ** st, Zz = Math.round(r * N);
      const frage = 'Schreib ' + B(Z(r)) + ' als Bruch. Kürze so weit wie möglich.';
      const warum = Z(r) + ' hat ' + (st === 1 ? 'eine Stelle' : 'zwei Stellen') + ' nach dem Komma → ' + BR(Zz, N) + (Zz !== z0 ? ' → durch ' + Zz / z0 + ' kürzen → <b>' + BR(z0, n0) + '</b>.' : ' = <b>' + BR(z0, n0) + '</b>.');
      if (b === 0) return W(frage, bs(z0, n0), andereB(z0, n0, [[1, Zz], [Zz, N * 10], [Zz, 10], [n0, z0], [z0, n0 + 1]]), warum);
      return T(frage + '<br><small>Schreib so: 3/4</small>', kL(z0, n0), warum, { zahl: false, consigne: ['Schreib als gekürzten Bruch.'] });
    } },
    ordnenBD: { t: 'Bruch oder Dezimalzahl – was ist größer?', gen: () => {
      const [z, n] = zufall(MERK), v = rd(z / n), d = Math.random() < 0.2 ? v : rd(v + zufall([-1, 1]) * zufall([0.05, 0.1, 0.15])), dd = d > 0 && d < 1 ? d : rd(v + 0.05);
      const a = bs(z, n), c = Z(dd), r = v > dd ? a : v < dd ? c : 'gleich groß', op = v > dd ? ' &gt; ' : v < dd ? ' &lt; ' : ' = ';
      return W('Was ist größer: ' + B(BR(z, n)) + ' oder ' + B(c) + '?', r, [], BR(z, n) + ' = ' + zahl(v, 2) + '. Gleich lang machen: ' + zahl(v, 2) + op + zahl(dd, 2) + ' → <b>' + r + '</b>.', { optionen: [a, c, 'gleich groß'] });
    } },
  },
  test: () => [['zehntel', 2], ['merk', 1], ['erw', 2], ['zurueck', 2], ['ordnenBD', 1]],
};

// ---------- Etappe 5: Prozente ----------
const PROZ = [[50, 1, 2], [25, 1, 4], [75, 3, 4], [10, 1, 10], [20, 1, 5], [40, 2, 5], [60, 3, 5], [80, 4, 5], [30, 3, 10], [70, 7, 10], [90, 9, 10], [5, 1, 20]];
const SALE = [['Eine Jacke', 40, 120], ['Ein Paar Sneaker', 50, 120], ['Ein Fahrrad', 150, 400], ['Ein Spiel', 20, 70], ['Ein T-Shirt', 10, 30], ['Eine Hose', 30, 80], ['Ein Rucksack', 30, 70], ['Ein Kopfhörer', 40, 150]];
const REST = [(p) => ['Im Sale gibt es <b>' + p + ' %</b> Rabatt. Wie viel Prozent vom alten Preis bezahlst du noch?', 100 - p, '100 % − ' + p + ' %'], (p) => ['Der Akku ist zu <b>' + p + ' %</b> geladen. Wie viel Prozent fehlen noch?', 100 - p, '100 % − ' + p + ' %'],
  (p) => ['<b>' + p + ' %</b> der Klasse kommen mit dem Bus. Wie viel Prozent kommen <b>nicht</b> mit dem Bus?', 100 - p, '100 % − ' + p + ' %'], (p) => ['Lina hat schon <b>' + p + ' %</b> ihres Buches gelesen. Wie viel Prozent fehlen noch?', 100 - p, '100 % − ' + p + ' %'],
  (p) => ['Ein Preis steigt um <b>' + p + ' %</b>. Wie viel Prozent vom alten Preis bezahlst du jetzt?', 100 + p, '100 % + ' + p + ' %']];
// Rechenweg für p % von G
function wegP(p, G, W2, eur = (x) => Z(rd(x))) {
  if (p === 50) return '50 % = die Hälfte: ' + Z(G) + ' : 2 = <b>' + eur(W2) + '</b>';
  if (p === 25) return '25 % = ein Viertel: ' + Z(G) + ' : 4 = <b>' + eur(W2) + '</b>';
  if (p === 75) return '25 % = ' + Z(G) + ' : 4 = ' + eur(G / 4) + '. 75 % = 3 · ' + eur(G / 4) + ' = <b>' + eur(W2) + '</b>';
  if (p === 10) return '10 % = ein Zehntel: ' + Z(G) + ' : 10 = <b>' + eur(W2) + '</b>';
  if (p % 10 === 0) return '10 % = ' + Z(G) + ' : 10 = ' + eur(G / 10) + '. ' + p + ' % = ' + p / 10 + ' · ' + eur(G / 10) + ' = <b>' + eur(W2) + '</b>';
  return '1 % = ' + Z(G) + ' : 100 = ' + eur(G / 100) + '. ' + p + ' % = ' + p + ' · ' + eur(G / 100) + ' = <b>' + eur(W2) + '</b>';
}
// Grundwert G passend zu p %, damit das Ergebnis glatt ist (ganze Euro oder 50 Cent)
const passendG = (p, lo, hi) => { for (;;) { const G = ganz(Math.ceil(lo / 10), Math.floor(hi / 10)) * 10; if (Math.abs(((G * p) / 100) * 2 - Math.round(((G * p) / 100) * 2)) < 1e-9) return G; } };
const E5 = {
  id: 'prozent', t: 'Prozente im Alltag', sy: '🏷️', farbe: '#b48cff', ex: 'Teil 5', punkte: 12,
  imTest: [['Schreib als Bruch und als Prozent.'], ['Berechne den Prozentwert.'], ['Berechne den neuen Preis nach Rabatt oder Aufschlag.']],
  regeln: [
    { t: 'Prozent heißt „von hundert“', kurz: 'x % = x/100. 50 % = die Hälfte · 25 % = ein Viertel · 10 % = ein Zehntel · 100 % = alles.',
      html: () => lead('<b>Prozent</b> (%) bedeutet <b>Hundertstel</b>. Im Hunderterfeld ist jedes Kästchen <b>1 %</b>. 100 % ist das Ganze.') +
        hunderterFeld(25) +
        SO(['Zähl die gefärbten Kästchen von 100 → so viel Prozent.', 'Prozent als Bruch: x % = x/100. Dann kürzen.', 'Was fehlt bis zum Ganzen? Rechne 100 % − x %.']) +
        BSP('das Feld im Bild', ['25 von 100 Kästchen → <b>25 %</b>', '25 % = ' + BR(25, 100) + ' = <b>' + BR(1, 4) + '</b> = 0,25', 'nicht gefärbt: 100 % − 25 % = <b>75 %</b>']) +
        tabelle(['Prozent', '50 %', '25 %', '75 %', '20 %', '10 %'], [['Bruch', '1/2', '1/4', '3/4', '1/5', '1/10']]) +
        achtung('25 % ist <b>nicht</b> ' + BR(1, 25) + '! Prozent heißt immer „von 100“: ' + BR(25, 100) + '.') +
        soTest('Schreib als Bruch und als Prozent.', '', '40 von 100 Kästchen sind gefärbt.', BR(40, 100) + ' = <b>2/5</b> = <b>40 %</b>'),
      aufgaben: ['feld', 'bruchP', 'feld'] },
    { t: 'Den Prozentwert berechnen', kurz: 'x % von einer Menge: 50 % = : 2 · 25 % = : 4 · 10 % = : 10 · 1 % = : 100. Dann malnehmen.',
      html: () => lead('Der <b>Prozentwert</b> ist das Ergebnis: Wie viel sind x % von einer Menge?') +
        SO(['50 % → durch 2. 25 % → durch 4. 10 % → durch 10. 1 % → durch 100.', 'Andere Prozente: Rechne zuerst 10 % (oder 1 %) aus.', 'Nimm dann mal: 30 % = 3 · 10 %.']) +
        BSP('30 % von 80', ['10 % = 80 : 10 = 8', '30 % = 3 · 8 = <b>24</b>']) +
        regeln(['15 % = 10 % + 5 %: 15 % von 200 € = 20 € + 10 € = <b>30 €</b>', '1-%-Trick: 35 % von 240 € → 1 % = 2,40 € → 35 · 2,40 € = <b>84 €</b>']) +
        achtung('10 % von 70 ist 7 – <b>nicht</b> 70 − 10 = 60.') +
        soTest('Berechne den Prozentwert.', '', '20 % von 150 €', '10 % = 15 € → 20 % = <b>30 €</b>'),
      aufgaben: ['wert', 'wert'] },
    { t: 'Rabatt: der Preis wird kleiner', kurz: 'Neuer Preis = alter Preis − Rabatt. Oder direkt: bei 30 % Rabatt zahlst du 70 %.',
      html: () => lead('<b>Rabatt</b> heißt: Der Preis wird kleiner. Im Sale (Soldes) gibt es Rabatt.') +
        SO(['Rechne den Rabatt aus: x % vom alten Preis.', 'Neuer Preis = alter Preis − Rabatt.', 'Kontrolle: Der neue Preis ist kleiner als der alte.']) +
        BSP('Jacke 80 €, 30 % Rabatt', ['10 % = 8 € → 30 % = 3 · 8 € = 24 €', 'neuer Preis: 80 € − 24 € = <b>56 €</b>', 'oder direkt: 100 % − 30 % = 70 % → 70 % von 80 € = 56 €']) +
        achtung('Nicht einfach die Prozentzahl abziehen: 80 € − 30 = 50 € ist falsch!') +
        soTest('Berechne den neuen Preis nach Rabatt oder Aufschlag.', '', 'Ein Rucksack kostet 40 €. Es gibt 25 % Rabatt.', '25 % = 10 € → 40 € − 10 € = <b>30 €</b>'),
      aufgaben: ['rabatt', 'rabatt'] },
    { t: 'Aufschlag und MwSt: der Preis wird größer', kurz: 'Neuer Preis = alter Preis + Aufschlag. In Luxemburg kommen meist 17 % MwSt dazu: 200 € + 34 € = 234 €.',
      html: () => lead('Ein <b>Aufschlag</b> macht den Preis größer. Die <b>Mehrwertsteuer</b> (MwSt) ist auch ein Aufschlag: Zum Preis ohne Steuer (netto) kommen in Luxemburg meist 17 %.') +
        SO(['Rechne den Aufschlag aus: x % vom alten Preis (oft über 1 %).', 'Neuer Preis = alter Preis + Aufschlag.', 'Kontrolle: Der neue Preis ist größer als der alte.']) +
        BSP('netto 200 € + 17 % MwSt', ['1 % = 200 € : 100 = 2 €', '17 % = 17 · 2 € = 34 €', 'mit Steuer (brutto): 200 € + 34 € = <b>234 €</b>']) +
        regeln(['Ticket 15 €, 20 % teurer: 20 % von 15 € = 3 € → <b>18 €</b> (oder 120 % von 15 €)']) +
        achtung('Nicht die Prozentzahl addieren: 200 € + 17 = 217 € ist falsch.') +
        soTest('Berechne den neuen Preis nach Rabatt oder Aufschlag.', '', 'Ein Abo kostet 30 € und wird 10 % teurer.', '30 € + 3 € = <b>33 €</b>'),
      aufgaben: ['aufschlag', 'restP'] },
  ],
  karten: {
    feld: { t: 'Prozent im Hunderterfeld', gen: (b) => {
      const k = ganz(1, 19) * 5 + (Math.random() < 0.3 ? ganz(1, 4) : 0), bild = hunderterFeld(k), frage = 'Wie viel Prozent des Hunderterfelds sind gefärbt?';
      const warum = k + ' von 100 Kästchen sind gefärbt → ' + BR(k, 100) + ' = <b>' + k + ' %</b>.';
      if (b < 2) return W(frage, k + ' %', anders(k, [100 - k, k / 10, k + 10, k - 10]).map((x) => Z(x) + ' %'), warum, { bild });
      return T(frage, String(k), warum, { bild, nach: '%', consigne: ['Wie viel Prozent sind gefärbt?'] });
    } },
    bruchP: { t: 'Prozent, Bruch, Dezimalzahl', gen: (b) => {
      const [p, z, n] = zufall(PROZ), andere = PROZ.filter((x) => x[0] !== p);
      if (b >= 2) {
        if (Math.random() < 0.5) return T('Schreib als Prozent: ' + B(BR(z, n)), String(p), BR(z, n) + ' = ' + BR(p, 100) + ' = <b>' + p + ' %</b>.', { nach: '%', consigne: ['Schreib als Prozent.'] });
        return T('Schreib als Prozent: ' + B(zahl(p / 100, 2)), String(p), zahl(p / 100, 2) + ' = ' + BR(p, 100) + ' = <b>' + p + ' %</b>.', { nach: '%', consigne: ['Schreib als Prozent.'] });
      }
      if (Math.random() < 0.5) return W('Welcher Bruch ist <b>' + p + ' %</b>?', bs(z, n), andereB(z, n, [[1, p], [Math.floor(p / 10), p % 10 || 10], ...mischen(andere).slice(0, 2).map((x) => [x[1], x[2]])]), p + ' % = ' + BR(p, 100) + (n !== 100 ? ' = <b>' + BR(z, n) + '</b> (gekürzt)' : '') + '.');
      return W('Wie viel Prozent sind ' + B(BR(z, n)) + '?', p + ' %', [...new Set([z * 10 + n, rd(z + n / 10), n * 10 + z, ...mischen(andere).slice(0, 2).map((x) => x[0])])].filter((x) => x !== p && x <= 100).slice(0, 4).map((x) => Z(x) + ' %'), BR(z, n) + ' = ' + BR(p, 100) + ' = <b>' + p + ' %</b>.');
    } },
    wert: { t: 'Prozentwert berechnen', gen: (b) => {
      const p = zufall(b >= 2 ? [5, 15, 20, 30, 35, 40, 75, 25] : [50, 25, 10, 20, 30, 75]), G = passendG(p, 20, b >= 2 ? 400 : 200), r = rd((G * p) / 100), geldA = Math.random() < 0.5, E = geldA ? ' €' : '', F = geldA ? eur : (x) => Z(rd(x));
      const frage = 'Berechne ' + B(p + ' %') + ' von ' + B(Z(G) + E) + '.', warum = wegP(p, G, r, F) + E + '.';
      if (b === 0) return W(frage, F(r) + E, anders(r, [G - r, r * 10, rd(r / 10), rd(r + p)]).filter((x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-9).map((x) => F(x) + E), warum);
      return T(frage, F(r), warum, geldA ? { nach: '€', consigne: ['Berechne den Prozentwert.'] } : { consigne: ['Berechne den Prozentwert.'] });
    } },
    rabatt: { t: 'Preis nach Rabatt', gen: (b) => {
      const [was, lo, hi] = zufall(SALE), p = zufall([10, 20, 25, 30, 40, 50, 15]), G = passendG(p, lo, hi), R = rd((G * p) / 100), neu = rd(G - R);
      const frage = was + ' kostet <b>' + Z(G) + ' €</b>. Im Sale gibt es <b>' + p + ' % Rabatt</b>. Wie viel bezahlst du?';
      const warum = 'Rabatt: ' + wegP(p, G, R, eur).replace(/<\/?b>/g, '') + ' €. Neuer Preis: ' + Z(G) + ' € − ' + eur(R) + ' € = <b>' + eur(neu) + ' €</b>. (Oder: ' + (100 - p) + ' % von ' + Z(G) + ' €.)';
      if (b === 0) return W(frage, eur(neu) + ' €', anders(neu, [R, G + R, G - p, rd(neu - 10)]).map((x) => eur(x) + ' €'), warum);
      return T(frage, eur(neu), warum, { nach: '€', consigne: ['Berechne den neuen Preis.'] });
    } },
    aufschlag: { t: 'Preis nach Aufschlag', gen: (b) => {
      let frage, G, p;
      if (Math.random() < 0.4) { const [ding] = zufall([['Ein Handy'], ['Ein Laptop'], ['Ein Fahrrad'], ['Eine Spielkonsole']]); G = ganz(1, 6) * 100; p = 17; frage = ding + ' kostet ohne Steuer (netto) <b>' + Z(G) + ' €</b>. Dazu kommen <b>17 % MwSt</b>. Wie viel kostet es mit Steuer?'; }
      else { const [ding, lo, hi, pr, ps] = zufall([['Ein Ticket', 10, 40, 'es', [10, 20, 25, 50]], ['Ein Abo', 20, 60, 'es', [5, 10, 20]], ['Die Miete', 500, 900, 'sie', [5, 10]], ['Eine Monatskarte', 30, 80, 'sie', [10, 20, 25]], ['Ein Kinobesuch', 10, 20, 'er', [10, 20, 50]]]); p = zufall(ps); G = passendG(p, lo, hi); frage = ding + ' kostet <b>' + Z(G) + ' €</b>. Der Preis steigt um <b>' + p + ' %</b>. Wie viel kostet ' + pr + ' jetzt?'; }
      const A = rd((G * p) / 100), neu = rd(G + A);
      const warum = 'Aufschlag: ' + wegP(p, G, A, eur).replace(/<\/?b>/g, '') + ' €. Neuer Preis: ' + Z(G) + ' € + ' + eur(A) + ' € = <b>' + eur(neu) + ' €</b>. (Oder: ' + (100 + p) + ' % von ' + Z(G) + ' €.)';
      if (b === 0) return W(frage, eur(neu) + ' €', anders(neu, [A, G - A, G + p, rd(neu + 10)]).map((x) => eur(x) + ' €'), warum);
      return T(frage, eur(neu), warum, { nach: '€', consigne: ['Berechne den neuen Preis.'] });
    } },
    restP: { t: 'Wie viel Prozent bleiben?', gen: (b) => {
      const f = zufall(REST), p = zufall([10, 15, 20, 25, 30, 35, 40, 60, 65, 75, 80]), [frage, r, weg] = f(p), warum = 'Das Ganze sind 100 %: ' + weg + ' = <b>' + r + ' %</b>.';
      if (b === 0) return W(frage, r + ' %', anders(r, [p, 100 + p === r ? 100 - p : 100 + p, r + 10, 50]).map((x) => x + ' %'), warum);
      return T(frage, String(r), warum, { nach: '%', consigne: ['Wie viel Prozent?'] });
    } },
  },
  test: () => [['feld', 1], ['bruchP', 1], ['wert', 2], ['wert', 1], ['rabatt', 2], ['aufschlag', 2], ['restP', 1], ['rabatt', 2]],
  spiel: { t: 'Prozent-Blitz', sy: '🏷️', was: 'Wie viel Prozent? Welcher Bruch? Wie viel ist das? Tipp schnell.', karten: ['feld', 'bruchP', 'wert', 'restP'] },
};

// ---------- Etappe 6: Dreiecke und Winkel ----------
const WART = { spitz: 'spitzwinklig', recht: 'rechtwinklig', stumpf: 'stumpfwinklig' }, WOPT = ['spitzwinklig', 'rechtwinklig', 'stumpfwinklig'];
const SOPT = ['gleichseitig', 'gleichschenklig', 'ungleichseitig'];
const E6 = {
  id: 'dreieck', t: 'Dreiecke und Winkel', sy: '📐', farbe: '#ff8ac6', ex: 'Teil 6', punkte: 10,
  imTest: [['Benenne das Dreieck nach Winkeln und nach Seiten.'], ['Miss den Winkel. Berechne den dritten Winkel.'], ['Berechne den Flächeninhalt des Dreiecks.']],
  regeln: [
    { t: 'Dreiecke nach Winkeln', kurz: 'Schau den <b>größten</b> Winkel an: alle kleiner als 90° → spitzwinklig · einer genau 90° → rechtwinklig · einer größer als 90° → stumpfwinklig.',
      html: () => lead('Ein Dreieck hat drei Winkel. Für den Namen zählt der <b>größte</b> Winkel.') +
        '<div class="pt-reihe">' + [[70, 60, 50], [90, 35, 55], [120, 35, 25]].map(([a, c, d], i) => '<figure>' + winkelDreieck(c, d, a).replace('width="340" height="185"', 'width="240" height="131"') + '<figcaption>' + WOPT[i] + '</figcaption></figure>').join('') + '</div>' +
        SO(['Such den <b>größten</b> Winkel. Ein kleines Kästchen in der Ecke heißt 90°.', 'Kleiner als 90° → <b>spitzwinklig</b>. Genau 90° → <b>rechtwinklig</b>. Größer als 90° → <b>stumpfwinklig</b>.']) +
        BSP('Winkel 120°, 35°, 25°', ['größter Winkel: 120°', '120° ist größer als 90°', '→ <b>stumpfwinklig</b>']) +
        achtung('Jedes Dreieck hat mindestens zwei spitze Winkel. Entscheidend ist nur der <b>größte</b>.') +
        soTest('Benenne das Dreieck nach Winkeln und nach Seiten.', '', 'Winkel 70°, 60°, 50°', 'alle kleiner als 90° → <b>spitzwinklig</b>'),
      aufgaben: ['nachWinkel', 'nachWinkel'] },
    { t: 'Dreiecke nach Seiten', kurz: '3 gleich lange Seiten → <b>gleichseitig</b> · 2 gleich lange → <b>gleichschenklig</b> · alle verschieden → <b>ungleichseitig</b>.',
      html: () => lead('Jetzt vergleichst du die <b>Seiten</b>. Ein Dreieck hat oft <b>zwei Namen</b>: einen nach Winkeln und einen nach Seiten.') +
        '<div class="pt-reihe">' + [[5, 5, 5], [6, 6, 4], [4, 6, 7]].map(([a, b, c], i) => '<figure>' + dreieckBild(a, b, c, 'cm').replace('width="340" height="180"', 'width="240" height="127"') + '<figcaption>' + SOPT[i] + '</figcaption></figure>').join('') + '</div>' +
        SO(['Vergleiche die drei Seitenlängen.', 'Alle 3 gleich → <b>gleichseitig</b>. Genau 2 gleich → <b>gleichschenklig</b>. Alle verschieden → <b>ungleichseitig</b>.']) +
        BSP('Seiten 6 cm, 6 cm, 4 cm', ['zwei Seiten sind gleich lang (6 cm)', '→ <b>gleichschenklig</b>']) +
        achtung('Nicht verwechseln: gleich<b>seitig</b> = alle Seiten gleich, gleich<b>schenklig</b> = zwei Seiten gleich.') +
        trick('Gleichseitig: alle Winkel sind 60°. Gleichschenklig: die zwei Winkel unten (an der Basis) sind gleich groß.') +
        soTest('Benenne das Dreieck nach Winkeln und nach Seiten.', '', 'Winkel 90°, 45°, 45° und zwei gleich lange Seiten', '<b>rechtwinklig und gleichschenklig</b>'),
      aufgaben: ['nachSeiten', 'nachSeiten'] },
    { t: 'Winkel messen mit dem Geodreieck', kurz: '0-Punkt auf den Scheitel, Nulllinie auf einen Schenkel, auf der Skala mit der 0 ablesen.',
      html: () => lead('Mit dem <b>Geodreieck</b> misst du Winkel in Grad (°). Der <b>Scheitel</b> ist die Ecke, die <b>Schenkel</b> sind die zwei Linien.') +
        winkelmesser(50, false) +
        SO(['Leg den <b>0-Punkt</b> genau auf den Scheitel.', 'Leg die <b>Nulllinie</b> genau auf einen Schenkel.', 'Lies am anderen Schenkel ab – auf der Skala, die beim ersten Schenkel mit <b>0</b> beginnt.']) +
        BSP('der Winkel im Bild', ['Der erste Schenkel liegt rechts auf der 0 → äußere Skala.', 'abgelesen: <b>50°</b> (nicht 130°!)', 'Kontrolle: spitzer Winkel → kleiner als 90° ✓']) +
        achtung('Auf die richtige Skala achten! Schätz vorher: spitz (unter 90°) oder stumpf (über 90°)?') +
        soTest('Miss den Winkel.', '', 'Der Winkel ist spitz. Am Schenkel stehen 40 und 140.', '<b>40°</b> (spitz → kleiner als 90°)'),
      aufgaben: ['messen', 'messen'] },
    { t: 'Die Winkelsumme im Dreieck', kurz: 'Im Dreieck: <b>α + β + γ = 180°</b>. Dritter Winkel = 180° − die zwei anderen.',
      html: () => lead('Die drei Winkel in einem Dreieck ergeben zusammen <b>immer 180°</b>. Man nennt sie oft α (Alpha), β (Beta) und γ (Gamma).') +
        SO(['Zähl die zwei bekannten Winkel zusammen.', 'Rechne 180° minus diese Summe.', 'Kontrolle: Alle drei zusammen = 180°.']) +
        BSP('α = 50°, β = 60°', ['50° + 60° = 110°', 'γ = 180° − 110° = <b>70°</b>', 'Kontrolle: 50° + 60° + 70° = 180° ✓']) +
        achtung('Im Dreieck sind es <b>180°</b>, nicht 360° (360° gilt für Vierecke).') +
        soTest('Berechne den dritten Winkel.', '', 'α = 35°, β = 90°', 'γ = 180° − 35° − 90° = <b>55°</b>'),
      aufgaben: ['dritter', 'dritter'] },
    { t: 'Höhe und Flächeninhalt', kurz: 'Die <b>Höhe</b> geht von einer Ecke <b>senkrecht</b> (90°) auf die gegenüberliegende Seite. <b>A = (g · h) : 2</b>.',
      html: () => lead('Die <b>Höhe h</b> geht von der Spitze <b>senkrecht</b> (im rechten Winkel) auf die <b>Grundseite g</b>. Den rechten Winkel markierst du mit einem kleinen Kästchen.') +
        gHBild(6, 4, 'cm') +
        SO(['Such die Höhe: Sie steht <b>senkrecht</b> auf g (Kästchen).', 'Rechne <b>A = (g · h) : 2</b>.', 'Rückwärts: g · h = 2 · A. Dann durch die bekannte Länge teilen.']) +
        BSP('g = 6 cm, h = 4 cm (Bild)', ['g · h = 6 · 4 = 24', '24 : 2 = <b>12 cm²</b>', 'Warum : 2? Das Dreieck ist die Hälfte eines Rechtecks mit 6 cm und 4 cm.']) +
        regeln(['Rückwärts: A = 24 cm², g = 8 cm → g · h = 2 · 24 = 48 → h = 48 : 8 = <b>6 cm</b>']) +
        achtung('Die Höhe ist <b>nicht</b> die schräge Seite! Sie steht senkrecht auf g. Und die Einheit ist cm².') +
        soTest('Berechne den Flächeninhalt des Dreiecks.', '', 'g = 10 cm, h = 5 cm', '(10 · 5) : 2 = <b>25 cm²</b>'),
      aufgaben: ['hoehe', 'flaecheD', 'hoeheRueck'] },
  ],
  karten: {
    nachWinkel: { t: 'Nach Winkeln benennen', gen: () => {
      const art = zufall(['spitz', 'recht', 'stumpf']);
      let w; if (art === 'recht') { const a = ganz(4, 14) * 5; w = [90, a, 90 - a]; } else if (art === 'stumpf') { const g = ganz(19, 30) * 5, a = ganz(1, (180 - g) / 5 - 1) * 5; w = [g, a, 180 - g - a]; } else { for (;;) { const a = ganz(10, 17) * 5, c = ganz(Math.max(2, 19 - a / 5), 17) * 5; if (180 - a - c < 90 && 180 - a - c > 0) { w = [a, c, 180 - a - c]; break; } } }
      w = mischen(w); const gr = Math.max(...w), bild = Math.random() < 0.5 ? winkelDreieck(w[0], w[1], w[2]) : '';
      return W((bild ? 'Wie heißt das Dreieck nach seinen Winkeln?' : 'Ein Dreieck hat die Winkel <b>' + w.join('°, ') + '°</b>. Wie heißt es nach seinen Winkeln?'), WART[art], [], 'Der größte Winkel ist <b>' + gr + '°</b> → ' + (gr < 90 ? 'alle kleiner als 90°' : gr === 90 ? 'ein rechter Winkel' : 'größer als 90°') + ' → <b>' + WART[art] + '</b>.', { bild, optionen: WOPT });
    } },
    nachSeiten: { t: 'Nach Seiten benennen', gen: () => {
      const art = zufall(SOPT); let s;
      if (art === 'gleichseitig') { const a = ganz(3, 9); s = [a, a, a]; }
      else if (art === 'gleichschenklig') { for (;;) { const a = ganz(3, 9), c = ganz(2, 2 * a - 2); if (c !== a && dick(a, a, c)) { s = mischen([a, a, c]); break; } } }
      else { for (;;) { const t = mischen([3, 4, 5, 6, 7, 8, 9]).slice(0, 3); if (t[2] < t[0] + t[1] && t[0] < t[1] + t[2] && t[1] < t[0] + t[2] && dick(...t)) { s = t; break; } } }
      const e = zufall(['cm', 'm']), bild = dreieckBild(s[0], s[1], s[2], e), gleich = new Set(s).size;
      return W('Wie heißt das Dreieck nach seinen Seiten?', art, [], (gleich === 1 ? 'Alle drei Seiten sind gleich lang' : gleich === 2 ? 'Genau zwei Seiten sind gleich lang' : 'Alle Seiten sind verschieden lang') + ' (' + s.map((x) => x + ' ' + e).join(', ') + ') → <b>' + art + '</b>.', { bild, optionen: SOPT });
    } },
    dritter: { t: 'Der dritte Winkel', gen: (b) => {
      let frage, r, warum, fal;
      if (b >= 2 && Math.random() < 0.35) { const sp = ganz(2, 14) * 10; r = (180 - sp) / 2; frage = 'Ein gleichschenkliges Dreieck hat an der Spitze einen Winkel von <b>' + sp + '°</b>. Wie groß ist einer der beiden anderen Winkel?'; warum = 'Die beiden Basiswinkel sind gleich groß: (180° − ' + sp + '°) : 2 = ' + (180 - sp) + '° : 2 = <b>' + r + '°</b>.'; fal = [180 - sp, sp, 90 - sp / 2 === r ? r + 10 : 90 - sp / 2, r + 10]; }
      else { const a = ganz(4, 22) * 5, c = ganz(2, Math.min(22, 34 - a / 5)) * 5; r = 180 - a - c; frage = 'Zwei Winkel eines Dreiecks sind <b>' + a + '°</b> und <b>' + c + '°</b>. Wie groß ist der dritte Winkel?'; warum = 'Die Winkelsumme im Dreieck ist 180°: 180° − ' + a + '° − ' + c + '° = <b>' + r + '°</b>.'; fal = [180 - a, 360 - a - c, a + c, r + 10, Math.abs(90 - a - c)]; }
      if (b === 0) return W(frage, r + '°', anders(r, fal).map((x) => x + '°'), warum);
      return T(frage, String(r), warum, { nach: '°', consigne: ['Berechne den dritten Winkel.'] });
    } },
    messen: { t: 'Winkel ablesen', gen: (b) => {
      const g = ganz(4, 32) * 5, links = Math.random() < 0.5, bild = winkelmesser(g, links), frage = 'Wie groß ist der rote Winkel?';
      const warum = 'Der erste Schenkel liegt ' + (links ? 'links' : 'rechts') + ' auf der 0 → lies auf der Skala, die dort mit 0 beginnt (' + (links ? 'innen' : 'außen') + '): <b>' + g + '°</b>. Kontrolle: ' + (g < 90 ? 'spitzer Winkel, also kleiner als 90°.' : g === 90 ? 'rechter Winkel.' : 'stumpfer Winkel, also größer als 90°.');
      if (b === 0) return W(frage, g + '°', anders(g, [180 - g, g + 10, g - 10, g + 5]).map((x) => x + '°'), warum, { bild });
      return T(frage, String(g), warum, { bild, nach: '°', consigne: ['Miss den Winkel.'] });
    } },
    hoehe: { t: 'Welche Linie ist die Höhe?', gen: () => {
      if (Math.random() < 0.3) {
        const F = zufall([['In welchem Winkel trifft die Höhe auf die Grundseite?', '90°', ['45°', '60°', '180°'], 'Die Höhe steht <b>senkrecht</b> auf der Grundseite → genau <b>90°</b>.'], ['Womit markierst du, dass die Höhe senkrecht steht?', 'mit einem kleinen Kästchen', ['mit einem Kreis', 'mit einem Pfeil', 'mit einem Bogen'], 'Den rechten Winkel markierst du mit einem <b>kleinen Kästchen</b>.'], ['Von wo nach wo geht die Höhe?', 'von einer Ecke senkrecht auf die gegenüberliegende Seite', ['von einer Ecke zur Mitte der Seite', 'entlang der längsten Seite', 'von einer Seite zur nächsten Seite'], 'Die Höhe geht von einer Ecke <b>senkrecht</b> (90°) auf die gegenüberliegende Seite.']]);
        return W(F[0], F[1], F[2], F[3]);
      }
      const nr = mischen(['1', '2', '3']);
      return W('Welche gestrichelte Linie ist die <b>Höhe</b> zur Grundseite AB?', 'Linie ' + nr[0], [], 'Die Höhe geht von C <b>senkrecht</b> (90°) auf die Grundseite AB – das ist <b>Linie ' + nr[0] + '</b>. Linie ' + nr[1] + ' geht zur Mitte von AB, Linie ' + nr[2] + ' ist schräg.', { bild: hoeheBild(nr), optionen: ['Linie 1', 'Linie 2', 'Linie 3'] });
    } },
    flaecheD: { t: 'Flächeninhalt Dreieck', gen: (b) => {
      const g = ganz(3, 14), h = ganz(2, 12), e = zufall(['cm', 'cm', 'm']), A = rd((g * h) / 2), bild = gHBild(g, h, e);
      const frage = 'Ein Dreieck hat die Grundseite <b>g = ' + g + ' ' + e + '</b> und die Höhe <b>h = ' + h + ' ' + e + '</b>. Berechne den Flächeninhalt.';
      const warum = 'A = (g · h) : 2 = (' + g + ' · ' + h + ') : 2 = ' + g * h + ' : 2 = <b>' + Z(A) + ' ' + e + '²</b>.';
      if (b === 0) return W(frage, Z(A) + ' ' + e + '²', anders(A, [g * h, g + h, 2 * (g + h), rd(A / 2)]).map((x) => Z(x) + ' ' + e + '²'), warum, { bild });
      return T(frage, Z(A), warum, { bild, nach: e + '²', consigne: ['Berechne den Flächeninhalt des Dreiecks.'] });
    } },
    hoeheRueck: { t: 'Höhe oder Grundseite gesucht', gen: (b) => {
      let g, h; do { g = ganz(3, 12); h = ganz(2, 12); } while ((g * h) % 2);
      const A = (g * h) / 2, frag = Math.random() < 0.6 ? 'h' : 'g', r = frag === 'h' ? h : g, bek = frag === 'h' ? g : h;
      const frage = 'Ein Dreieck hat den Flächeninhalt <b>' + A + ' cm²</b> und ' + (frag === 'h' ? 'die Grundseite <b>g = ' + g : 'die Höhe <b>h = ' + h) + ' cm</b>. Wie groß ist ' + (frag === 'h' ? 'die Höhe h' : 'die Grundseite g') + '?';
      const warum = 'A = (g · h) : 2 → g · h = 2 · ' + A + ' = ' + 2 * A + '. ' + 2 * A + ' : ' + bek + ' = <b>' + r + ' cm</b>. Probe: (' + g + ' · ' + h + ') : 2 = ' + A + ' ✓';
      if (b === 0) return W(frage, r + ' cm', anders(r, [A / bek, 2 * A, A - bek, r + 2]).map((x) => Z(x) + ' cm'), warum);
      return T(frage, String(r), warum, { nach: 'cm', consigne: ['Berechne.'] });
    } },
  },
  test: () => [['nachWinkel', 1], ['nachSeiten', 1], ['dritter', 2], ['messen', 2], ['hoehe', 1], ['flaecheD', 2], ['hoeheRueck', 1]],
};

export default {
  code: 'TEST-MA4', fach: 'ma', nr: 4, titel: 'Teilbarkeit, Brüche, Prozente und Dreiecke', thema: 'Teilbarkeit, Brüche und Dezimalzahlen, Prozente im Alltag, Dreiecke und Winkel', a1: '#7b5cd6', a2: '#a98bff', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Cap „Prozent“', { art: 'kopf', sy: '💯', wert: 'cap', farbe: '#7b5cd6' }],
};
