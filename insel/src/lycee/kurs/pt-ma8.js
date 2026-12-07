// Prüfungs-Training Mathe · Modul 8 „Teiler, Potenzen, Brüche und Dreiecke“ (Inhalte: Mathe-Programm M8, tools/hefte/daten/mathe-programm.json
// und tools/hefte/inhalt/mathe-m8.mjs). 6 Etappen = 6 Teile des Tests, zusammen 60 Punkte. Jede Karte erzeugt neue Zahlen;
// Stufe 0 = antippen, ab Stufe 1/2 = selbst rechnen. Brüche schreibt man ins Feld als 3/4 (immer vollständig gekürzt). Personen und Zahlen: ausgedacht.
import { esc, zufall, mischen, ganz, einige, wahlAus, zahl, lead, achtung, trick, regeln, soTest, tabelle } from './pruefung-hilfe.js';

// ---------- kleine Bausteine ----------
const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [].concat(loesung).map(String), zahl: true, warum, ...x });
const B = (t) => '<b class="pt-zahl">' + t + '</b>';
// Erklär-Bausteine: Schritte zum Nachmachen und ein vorgerechnetes Beispiel mit allen Zwischenschritten
const SO = (schritte) => '<div class="pf-regeln"><p><b>So gehst du vor:</b></p>' + schritte.map((s, i) => '<p>' + (i + 1) + '. ' + s + '</p>').join('') + '</div>';
const BSP = (titel, zeilen) => '<div class="pf-regeln pt-bsp"><p><b>✏️ Beispiel: ' + titel + '</b></p>' + zeilen.map((z) => '<p>' + z + '</p>').join('') + '</div>';
const Z = (n) => zahl(n);
// falsche Optionen: die festen kommen immer dazu, der Rest zufällig (ohne Doppelte)
const waehle = (fest, rest, n = 3) => { const f = [...new Set(fest.map(String))]; return [...f, ...einige([...new Set(rest.map(String))].filter((x) => !f.includes(x)), Math.max(0, n - f.length))]; };
const ggT = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const kgV = (a, b) => (a / ggT(a, b)) * b;
const teilerVon = (n) => { const t = []; for (let i = 1; i <= n; i++) if (n % i === 0) t.push(i); return t; };
const menge = (l) => '{' + l.join('; ') + '}';
const HOCH = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
const hoch = (n) => String(n).split('').map((d) => HOCH[+d]).join('');
// Brüche: BR = gestapelt (in Fragen und Erklärungen), BT = als Text 3/4 (Optionen, Lösungen, Lernblatt)
const BR = (z, n) => '<span style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.1;margin:0 3px;font-weight:800"><span style="border-bottom:2px solid currentColor;padding:0 3px">' + z + '</span><span style="padding:0 3px">' + n + '</span></span>';
const BT = (z, n) => (n === 1 ? String(z) : z + '/' + n);
const kuerze = (z, n) => { const g = ggT(z, n); return [z / g, n / g]; };
const gleich = (a, b, c, d) => a * d === b * c;
const BRk = (z, n) => { const [p, q] = kuerze(z, n); return q === 1 ? String(p) : BR(p, q); };
// angenommene Schreibweisen eines (gekürzten) Bruchs: 3/4, 3 / 4; unecht auch gemischt: 1 1/12
function bruchL(z, n) {
  [z, n] = kuerze(z, n); if (n === 1) return [String(z)];
  const l = [z + '/' + n, z + ' / ' + n];
  if (z > n) { const q = Math.floor(z / n), r = z % n; l.push(q + ' ' + r + '/' + n, q + ' ' + r + ' / ' + n); }
  return l;
}
const TB = (frage, z, n, warum, x = {}) => T(frage, bruchL(z, n), warum, { zahl: false, ...x });
const GEKUERZT = '<br><small>Kürze vollständig. Schreib den Bruch so: 5/6</small>';

// ---------- SVG-Bausteine (weißer Hintergrund, dunkle Schrift) ----------
const DUNKEL = '#1d2233', ROT = '#c2185b', BLAU = '#1d4ed8';
const P2 = (p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
const plus = (p, q) => [p[0] + q[0], p[1] + q[1]];
const minus = (p, q) => [p[0] - q[0], p[1] - q[1]];
const mal = (p, k) => [p[0] * k, p[1] * k];
const ein = (p) => { const l = Math.hypot(p[0], p[1]) || 1; return [p[0] / l, p[1] / l]; };
const mitte = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const svg = (w, h, inhalt, was) => '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" class="pt-svg" role="img" aria-label="' + was + '"><rect x="0" y="0" width="' + w + '" height="' + h + '" rx="12" fill="#fff"/>' + inhalt + '</svg>';
const txt = (p, t, { gr = 16, farbe = DUNKEL, anker = 'middle' } = {}) => '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + gr * 0.35).toFixed(1) + '" font-size="' + gr + '" font-weight="800" text-anchor="' + anker + '" fill="' + farbe + '" stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round">' + esc(t) + '</text>';
const linie = (p, q, { farbe = DUNKEL, d = 3, strich = '' } = {}) => '<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" stroke="' + farbe + '" stroke-width="' + d + '"' + (strich ? ' stroke-dasharray="' + strich + '"' : '') + ' stroke-linecap="round"/>';
const rechterWinkel = (V, u, q, r = 15) => '<path d="M' + P2(plus(V, mal(u, r))) + ' L' + P2(plus(V, plus(mal(u, r), mal(q, r)))) + ' L' + P2(plus(V, mal(q, r))) + '" fill="none" stroke="' + ROT + '" stroke-width="2.5"/><circle cx="' + (V[0] + (u[0] + q[0]) * r * 0.5).toFixed(1) + '" cy="' + (V[1] + (u[1] + q[1]) * r * 0.5).toFixed(1) + '" r="2.2" fill="' + ROT + '"/>';
const bogen = (V, u, q, r, farbe = ROT) => { const sw = u[0] * q[1] - u[1] * q[0] > 0 ? 1 : 0; return '<path d="M' + P2(plus(V, mal(u, r))) + ' A' + r + ' ' + r + ' 0 0 ' + sw + ' ' + P2(plus(V, mal(q, r))) + '" fill="none" stroke="' + farbe + '" stroke-width="2.5"/>'; };
// Punkte (y nach oben) in ein Bild der Größe w × h einpassen (y nach unten)
function einpassen(P, w, h, rx, ry) {
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), dx = Math.max(...xs) - x0 || 1, dy = Math.max(...ys) - y0 || 1;
  const k = Math.min((w - 2 * rx) / dx, (h - 2 * ry) / dy), ox = (w - dx * k) / 2, oy = (h - dy * k) / 2;
  return P.map(([x, y]) => [ox + (x - x0) * k, h - oy - (y - y0) * k]);
}
// Dreieck mit den Winkeln α (bei A) und β (bei B), maßstabsgetreu; A und B unten
function ausWinkeln(al, be, w = 360, h = 230, rx = 66, ry = 38) {
  const r = Math.PI / 180, ac = Math.sin(be * r) / Math.sin((al + be) * r);
  return einpassen([[0, 0], [1, 0], [ac * Math.cos(al * r), ac * Math.sin(al * r)]], w, h, rx, ry);
}
// Dreieck zeichnen: seiten[i] / winkel[i] gehören zur Seite gegenüber bzw. zum Winkel bei Ecke i; gleich = Seiten mit Strich (gleich lang)
function dreieck(E, { namen = ['A', 'B', 'C'], seiten = [], winkel = [], recht = -1, gleich: gl = [], extra = '', w = 360, h = 230 } = {}) {
  const G = [(E[0][0] + E[1][0] + E[2][0]) / 3, (E[0][1] + E[1][1] + E[2][1]) / 3];
  let s = '<path d="M' + P2(E[0]) + ' L' + P2(E[1]) + ' L' + P2(E[2]) + ' Z" fill="#2E7D32" fill-opacity=".1" stroke="' + DUNKEL + '" stroke-width="3" stroke-linejoin="round"/>' + extra;
  for (let i = 0; i < 3; i++) {
    const V = E[i], u = ein(minus(E[(i + 1) % 3], V)), q = ein(minus(E[(i + 2) % 3], V));
    if (i === recht) s += rechterWinkel(V, u, q);
    else if (winkel[i] != null) s += bogen(V, u, q, 26);
    if (winkel[i]) { const th = Math.acos(Math.max(-1, Math.min(1, u[0] * q[0] + u[1] * q[1]))), kurz = Math.min(Math.hypot(...minus(E[(i + 1) % 3], V)), Math.hypot(...minus(E[(i + 2) % 3], V))), d = Math.min(30 + 10 / Math.sin(th / 2), 0.45 * kurz); s += txt(plus(V, mal(ein(plus(u, q)), d)), winkel[i], { gr: 14, farbe: ROT }); }
  }
  for (const i of gl) { const P = E[(i + 1) % 3], Q = E[(i + 2) % 3], M = mitte(P, Q), n = ein([-(Q[1] - P[1]), Q[0] - P[0]]); s += linie(plus(M, mal(n, 8)), plus(M, mal(n, -8)), { farbe: ROT, d: 3 }); }
  for (let i = 0; i < 3; i++) if (seiten[i]) {
    const P = E[(i + 1) % 3], Q = E[(i + 2) % 3], M = mitte(P, Q), d = ein(minus(M, G)), breite = String(seiten[i]).length * 16 * 0.55;
    s += txt(plus(M, mal(d, 10 + Math.abs(d[0]) * breite / 2 + Math.abs(d[1]) * 10)), seiten[i], { gr: 16, farbe: BLAU });
  }
  for (let i = 0; i < 3; i++) if (namen[i]) s += txt(plus(E[i], mal(ein(minus(E[i], G)), 17)), namen[i], { gr: 18 });
  return svg(w, h, s, 'Dreieck');
}
// Höhe, Mittelsenkrechte oder Winkelhalbierende in ein Dreieck mit A, B unten einzeichnen
function hilfslinie(E, art) {
  const [A, Bp, C] = E;
  if (art === 'Höhe') {
    const F = [C[0], A[1]], aussen = C[0] > Bp[0] ? Bp : C[0] < A[0] ? A : null;
    return (aussen ? linie(aussen, F, { farbe: '#8a90a2', d: 2, strich: '6 5' }) : '') + linie(C, F, { farbe: ROT, d: 3, strich: '8 5' }) + rechterWinkel(F, [0, -1], ein(minus(aussen || A, F)));
  }
  if (art === 'Mittelsenkrechte') {
    const M = mitte(A, Bp), t1 = mitte(A, M), t2 = mitte(M, Bp);
    return linie([M[0], M[1] + 18], [M[0], 12], { farbe: ROT, d: 3 }) + rechterWinkel(M, [0, -1], [1, 0]) + linie([t1[0], t1[1] - 7], [t1[0], t1[1] + 7], { farbe: ROT }) + linie([t2[0], t2[1] - 7], [t2[0], t2[1] + 7], { farbe: ROT });
  }
  const u = ein(minus(Bp, A)), q = ein(minus(C, A)), wv = ein(plus(u, q)), d = minus(C, Bp), ba = minus(Bp, A);
  const det = -wv[0] * d[1] + wv[1] * d[0], t = (-ba[0] * d[1] + ba[1] * d[0]) / det, S = plus(A, mal(wv, t));
  const m1 = ein(plus(u, wv)), m2 = ein(plus(wv, q));
  return linie(A, S, { farbe: ROT, d: 3 }) + bogen(A, u, wv, 40) + bogen(A, wv, q, 40) + linie(plus(A, mal(m1, 34)), plus(A, mal(m1, 46)), { farbe: ROT, d: 2.5 }) + linie(plus(A, mal(m2, 34)), plus(A, mal(m2, 46)), { farbe: ROT, d: 2.5 });
}
// Bruchstreifen: z von n Teilen gefärbt
function balken(z, n, { farbe = '#1E88A8', text = null, oben = '', teile = null, breit = 300 } = {}) {
  const x0 = 12, w = breit - 24, y0 = oben ? 32 : 10, h = 40, H = y0 + h + (text === '' ? 10 : 32);
  let s = oben ? txt([breit / 2, 16], oben, { gr: 15 }) : '';
  for (let i = 0; i < n; i++) {
    const x = x0 + (i * w) / n;
    s += '<rect x="' + x.toFixed(1) + '" y="' + y0 + '" width="' + (w / n).toFixed(1) + '" height="' + h + '" fill="' + (i < z ? farbe : '#fff') + '" fill-opacity="' + (i < z ? 0.5 : 1) + '" stroke="' + DUNKEL + '" stroke-width="2"/>';
    if (teile != null) s += txt([x + w / n / 2, y0 + h / 2], teile, { gr: 13 });
  }
  if (text !== '') s += txt([breit / 2, y0 + h + 18], text == null ? z + '/' + n : text, { gr: 16 });
  return svg(breit, H, s, 'Bruch ' + z + '/' + n);
}
// Hunderterfeld: p von 100 Kästchen gefärbt
function hunderter(p) {
  let s = '';
  for (let i = 0; i < 100; i++) s += '<rect x="' + (12 + (i % 10) * 18) + '" y="' + (12 + Math.floor(i / 10) * 18) + '" width="18" height="18" fill="' + (i < p ? '#ff9f6b' : '#fff') + '" stroke="' + DUNKEL + '" stroke-width="1"/>';
  return svg(204, 228, s + txt([102, 212], p + ' von 100 = ' + p + ' %', { gr: 15 }), p + ' Prozent');
}
const quadratBild = (innen, seite) => svg(220, 200, '<rect x="40" y="16" width="140" height="140" fill="#ffd166" fill-opacity=".4" stroke="' + DUNKEL + '" stroke-width="3"/>' + txt([110, 86], innen, { gr: 17 }) + txt([110, 180], seite, { gr: 16, farbe: BLAU }), 'Quadrat');
const wuerfelBild = (kante) => svg(240, 222, '<path d="M30 70 L150 70 L150 190 L30 190 Z" fill="#5ec8ff" fill-opacity=".35" stroke="' + DUNKEL + '" stroke-width="3"/><path d="M30 70 L80 25 L200 25 L150 70 Z" fill="#5ec8ff" fill-opacity=".2" stroke="' + DUNKEL + '" stroke-width="3"/><path d="M150 70 L200 25 L200 145 L150 190 Z" fill="#5ec8ff" fill-opacity=".55" stroke="' + DUNKEL + '" stroke-width="3"/>' + txt([90, 207], kante, { gr: 16, farbe: BLAU }), 'Würfel');

// ---------- Etappe 1: Teiler und Vielfache, kgV und ggT ----------
const PRIM = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
const NICHTPRIM = [1, 9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 65, 69, 77, 81, 85, 87, 91, 93, 95];
const zerlegt = (n) => { if (n === 1) return '1 hat nur einen Teiler'; for (let i = 2; i * i <= n; i++) if (n % i === 0) return n + ' = ' + i + ' · ' + n / i; return n + ' ist eine Primzahl'; };
const TZAHLEN = [12, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60, 63, 64, 70, 72, 75, 80, 84, 90, 96, 100];
const TKLEIN = [10, 12, 14, 15, 16, 18, 20, 21, 22, 26, 27, 28, 32, 33, 35, 44, 45, 50, 52, 63, 75, 81, 98];   // höchstens 6 Teiler
const reiheBis = (g, K) => { const l = []; for (let x = g; x <= K; x += g) l.push(x === K ? '<b>' + x + '</b>' : x); return l.join(', '); };
const SACH_K = [
  { t: (a, c) => 'Ein Bus fährt alle ' + a + ' Minuten ab, ein anderer alle ' + c + ' Minuten. Um 8:00 Uhr fahren beide zusammen ab. Nach wie vielen Minuten fahren sie wieder zusammen ab?', e: 'min' },
  { t: (a, c) => 'Eine Lampe blinkt alle ' + a + ' Sekunden, eine andere alle ' + c + ' Sekunden. Gerade blinken beide zusammen. Nach wie vielen Sekunden blinken sie wieder gleichzeitig?', e: 's' },
  { t: (a, c) => 'Würstchen gibt es in Packungen zu ' + a + ' Stück, Brötchen in Tüten zu ' + c + ' Stück. Am Ende sollen gleich viele Würstchen und Brötchen da sein. Wie viele Würstchen kaufst du mindestens?', e: 'Würstchen' },
  { t: (a, c) => 'Lina läuft eine Runde in ' + a + ' Minuten, Ben in ' + c + ' Minuten. Sie starten zusammen. Nach wie vielen Minuten sind beide wieder gleichzeitig am Start?', e: 'min' },
];
const SACH_G = [
  { t: (a, c) => 'Mia hat ' + a + ' rote und ' + c + ' blaue Perlen. Sie macht möglichst viele gleiche Ketten. Es bleibt keine Perle übrig. Wie viele Ketten macht sie?', e: 'Ketten', f: 1 },
  { t: (a, c) => a + ' Äpfel und ' + c + ' Birnen werden gleich auf möglichst viele Körbe verteilt. Es bleibt nichts übrig. Wie viele Körbe sind es?', e: 'Körbe', f: 1 },
  { t: (a, c) => 'Ein Boden ist ' + a + ' cm lang und ' + c + ' cm breit. Er wird mit möglichst großen, gleichen quadratischen Fliesen ausgelegt. Keine Fliese wird geschnitten. Wie lang ist eine Seite einer Fliese?', e: 'cm', f: 10 },
  { t: (a, c) => 'Die Sportlehrerin hat ' + a + ' Bälle und ' + c + ' Hütchen. Sie verteilt alles gleich auf möglichst viele Gruppen. Es bleibt nichts übrig. Wie viele Gruppen gibt es?', e: 'Gruppen', f: 1 },
];
const E1 = {
  id: 'teiler', t: 'Teiler und Vielfache, kgV und ggT', sy: '🔢', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 10,
  imTest: [['Schreib alle Teiler auf. Ist die Zahl eine Primzahl?'], ['Bestimme das kgV und den ggT.'], ['Löse die Sachaufgabe: kgV oder ggT?']],
  regeln: [
    { t: 'Vielfache – die Einmaleins-Reihe', kurz: 'Vielfache von 6: 6, 12, 18, 24 … – die 6er-Reihe. Es gibt unendlich viele.',
      html: () => lead('Die <b>Vielfachen</b> einer Zahl bekommst du, wenn du sie mal 1, mal 2, mal 3 … rechnest. Das ist ihre Einmaleins-Reihe. Man schreibt V(6) = {6; 12; 18; …}.') +
        SO(['Schreib die Reihe der Zahl auf: 1-mal, 2-mal, 3-mal …', 'Ist eine Zahl ein Vielfaches? Teile sie durch die Zahl.', 'Geht es <b>ohne Rest</b> auf → ja.']) +
        BSP('Ist 84 ein Vielfaches von 7?', ['84 : 7 = 12', 'kein Rest', '→ <b>ja</b>, 84 = 12 · 7']) +
        regeln(['Vielfache von 7 zwischen 30 und 60: <b>35; 42; 49; 56</b>']) +
        achtung('Die Zahl selbst ist ihr erstes Vielfaches: 6 = 1 · 6.') +
        soTest('Welche Zahl ist ein Vielfaches von 8?', '', '42 · 48 · 50', '<b>48</b>, denn 6 · 8 = 48'),
      aufgaben: ['vielfach', 'vielfach'] },
    { t: 'Teiler in Paaren – und Primzahlen', kurz: 'Ein <b>Teiler</b> teilt ohne Rest. Teiler in Paaren suchen: 24 = 1 · 24 = 2 · 12 = 3 · 8 = 4 · 6. <b>Primzahl</b>: genau zwei Teiler (1 und sich selbst).',
      html: () => lead('Ein <b>Teiler</b> teilt eine Zahl ohne Rest. Eine <b>Primzahl</b> hat genau zwei Teiler: 1 und sich selbst (2, 3, 5, 7, 11, 13, 17, 19 …).') +
        tabelle(['Teiler-Paare von 24', '1 · 24', '2 · 12', '3 · 8', '4 · 6'], [['5?', 'geht nicht', '', '', '6 · 4: die Paare treffen sich']]) +
        SO(['Fang bei 1 an: 1 · 24.', 'Prüf 2, 3, 4 …: Geht die Zahl ohne Rest? Dann schreib das Paar auf.', 'Hör auf, wenn sich die Paare treffen. Schreib alle Teiler der Größe nach.']) +
        BSP('T(24)', ['Paare: 1 · 24, 2 · 12, 3 · 8, 4 · 6', '5 geht nicht, bei 6 · 4 treffen sich die Paare', '→ <b>T(24) = {1; 2; 3; 4; 6; 8; 12; 24}</b>']) +
        achtung('1 ist <b>keine</b> Primzahl. 51 = 3 · 17 und 91 = 7 · 13 sind auch keine Primzahlen!') +
        soTest('Schreib alle Teiler auf. Ist die Zahl eine Primzahl?', '', 'T(36) = ?', '<b>{1; 2; 3; 4; 6; 9; 12; 18; 36}</b>'),
      aufgaben: ['teiler', 'alleTeiler', 'prim'] },
    { t: 'Das kgV – „Wann wieder zusammen?“', kurz: '<b>kgV</b> = kleinstes gemeinsames Vielfaches: die kleinste Zahl, die in beiden Vielfachen-Listen steht. kgV(4; 6) = 12.',
      html: () => lead('Das <b>kgV</b> (kleinstes gemeinsames Vielfaches, französisch: ppcm) ist die kleinste Zahl, die in <b>beiden</b> Vielfachen-Listen steht.') +
        tabelle(['V(8)', '8', '16', '<b>24</b>', '32', '40', '…'], [['V(12)', '12', '<b>24</b>', '36', '48', '60', '…']]) +
        SO(['Geh die Reihe der <b>größeren</b> Zahl entlang: 12, 24, 36 …', 'Prüf bei jeder Zahl: Passt die kleinere Zahl ohne Rest hinein?', 'Die erste Zahl, bei der es passt, ist das kgV.']) +
        BSP('kgV(8; 12)', ['12 : 8 → Rest ✗', '24 : 8 = 3 ✓', '→ <b>kgV(8; 12) = 24</b>']) +
        achtung('Das kgV ist nicht immer a · b: kgV(8; 12) = 24, nicht 96.') +
        soTest('Bestimme das kgV und den ggT.', '', 'kgV(6; 9) = ?', '9, <b>18</b> → 18 : 6 = 3 ✓ → <b>18</b>'),
      aufgaben: ['kgv', 'kgv'] },
    { t: 'Der ggT – „Wie gleich aufteilen?“', kurz: '<b>ggT</b> = größter gemeinsamer Teiler: die größte Zahl in beiden Teiler-Listen. ggT(18; 24) = 6. „Wann wieder?“ → kgV · „Wie aufteilen?“ → ggT.',
      html: () => lead('Der <b>ggT</b> (größter gemeinsamer Teiler, französisch: pgcd) ist die größte Zahl, die in <b>beiden</b> Teiler-Listen steht.') +
        SO(['Schreib alle Teiler beider Zahlen auf.', 'Markiere die Zahlen, die in beiden Listen stehen.', 'Die größte davon ist der ggT.']) +
        BSP('ggT(18; 24)', ['T(18) = {1; 2; 3; 6; 9; 18}', 'T(24) = {1; 2; 3; 4; 6; 8; 12; 24}', 'in beiden: 1, 2, 3, 6 → <b>ggT = 6</b>']) +
        tabelle(['Frage in der Sachaufgabe', 'du brauchst'], [['Wann sind beide wieder zusammen? (Busse, Lampen, Packungen)', '<b>kgV</b>'], ['In wie viele gleiche Teile kann ich aufteilen? (Körbe, Ketten, Fliesen)', '<b>ggT</b>']]) +
        achtung('ggT und kgV nicht verwechseln: Der ggT ist <b>klein</b> (höchstens die kleinere Zahl), das kgV ist <b>groß</b>.') +
        soTest('Löse die Sachaufgabe: kgV oder ggT?', '', 'Mia hat 30 rote und 45 blaue Perlen. Wie viele gleiche Ketten kann sie höchstens machen?', 'ggT(30; 45) = <b>15</b> Ketten (je 2 rote und 3 blaue)'),
      aufgaben: ['ggt', 'sach', 'sach'] },
  ],
  karten: {
    vielfach: { t: 'Vielfache', gen: (b) => {
      const n = ganz(3, 12), k = ganz(3, 12), m = n * k;
      if (b < 2) return W('Welche Zahl ist ein <b>Vielfaches</b> von ' + B(n) + '?', m, [m + 1, m - 1, m + 2, n + k, m + n - 1, m - n + 1, m + n + 2].filter((x) => x > 0 && x % n !== 0), k + ' · ' + n + ' = ' + m + ' → <b>' + m + '</b> steht in der ' + n + 'er-Reihe. Die anderen Zahlen lassen beim Teilen durch ' + n + ' einen Rest.');
      const a = m - ganz(1, n - 1), e = a + n;
      return T('Welches Vielfache von ' + B(n) + ' liegt zwischen ' + B(a) + ' und ' + B(e) + '?', String(m), 'Die ' + n + 'er-Reihe: … ' + (m - n) + ', ' + m + ', ' + (m + n) + ' … Zwischen ' + a + ' und ' + e + ' liegt nur <b>' + m + '</b> = ' + k + ' · ' + n + '.', { consigne: ['Finde das Vielfache.'] });
    } },
    teiler: { t: 'Teiler finden', gen: (b) => {
      const N = zufall(TZAHLEN), d = zufall(teilerVon(N).filter((x) => x > 1 && x < N && x <= 16));
      if (b < 2) {
        const f = []; for (let x = 2; x <= 16; x++) if (N % x) f.push(x);
        return W('Welche Zahl ist ein <b>Teiler</b> von ' + B(N) + '?', d, f, N + ' : ' + d + ' = ' + N / d + ' – ohne Rest. Also ist <b>' + d + '</b> ein Teiler von ' + N + '. Die anderen Zahlen lassen einen Rest.');
      }
      return T('Teiler kommen in <b>Paaren</b>. Ergänze das Paar.', String(N / d), N + ' : ' + d + ' = ' + N / d + ' → ' + N + ' = ' + d + ' · <b>' + N / d + '</b>. Also sind ' + d + ' und ' + N / d + ' Teiler von ' + N + '.', { vor: N + ' = ' + d + ' ·', consigne: ['Ergänze das Teiler-Paar.'] });
    } },
    alleTeiler: { t: 'Alle Teiler', gen: (b) => {
      const N = zufall(TKLEIN), tl = teilerVon(N), innen = tl.filter((x) => x > 1 && x < N), nicht = [];
      for (let x = 2; x < N; x++) if (N % x) nicht.push(x);
      const warum = 'Teiler in Paaren: ' + tl.filter((x) => x * x <= N).map((x) => x + ' · ' + N / x).join(', ') + ' → T(' + N + ') = <b>' + menge(tl) + '</b>.';
      if (b < 2) {
        const weg = zufall(innen), dazu = zufall(nicht);
        return W('Welche Liste zeigt <b>alle</b> Teiler von ' + B(N) + '?', menge(tl), [menge(tl.filter((x) => x !== weg)), menge([...tl, dazu].sort((x, y) => x - y)), menge(innen), menge([...tl, 2 * N])], warum);
      }
      return { typ: 'wahl', mehrfach: true, frage: 'Tipp <b>alle</b> Teiler von ' + B(N) + ' an.', optionen: mischen([...tl, ...einige(nicht, 8 - tl.length)]).map(String), richtig: tl.map(String), warum, consigne: ['Schreib alle Teiler auf.'] };
    } },
    prim: { t: 'Primzahlen', gen: (b) => {
      if (b < 2) {
        const p = zufall(b === 0 ? PRIM.filter((x) => x < 50) : PRIM), f = einige(NICHTPRIM, 3);
        return W('Welche Zahl ist eine <b>Primzahl</b>?', p, f, '<b>' + p + '</b> hat nur die Teiler 1 und ' + p + ' → Primzahl. Die anderen: ' + f.map(zerlegt).join(' · ') + '.', { optionen: mischen([p, ...f].map(String)) });
      }
      const ja = einige(PRIM, ganz(2, 3)).sort((x, y) => x - y), nein = einige(NICHTPRIM, 6 - ja.length);
      return { typ: 'wahl', mehrfach: true, frage: 'Tipp <b>alle</b> Primzahlen an.', optionen: mischen([...ja, ...nein]).map(String), richtig: ja.map(String), warum: 'Primzahlen: <b>' + ja.join(', ') + '</b> (nur 1 und sich selbst als Teiler). Keine Primzahlen: ' + nein.map(zerlegt).join(' · ') + '.', consigne: ['Welche Zahlen sind Primzahlen?'] };
    } },
    kgv: { t: 'kgV bestimmen', gen: (b) => {
      if (b >= 2 && Math.random() < 0.25) {
        const [x, y, z] = zufall([[2, 3, 4], [4, 6, 8], [3, 4, 6], [2, 5, 6], [4, 5, 10], [6, 8, 12], [2, 6, 9], [3, 4, 5], [2, 3, 5], [3, 6, 8]]), K = kgV(kgV(x, y), z);
        return T('Bestimme das <b>kgV</b> von ' + B(x + ', ' + y + ' und ' + z) + '.', String(K), 'Geh die Reihe der größten Zahl entlang: ' + reiheBis(z, K) + ' → <b>' + K + '</b> ist die erste Zahl, die durch ' + x + ', ' + y + ' und ' + z + ' teilbar ist.', { consigne: ['Bestimme das kgV.'] });
      }
      let a, c; do { a = ganz(2, 15); c = ganz(2, 15); } while (a === c || kgV(a, c) > 90 || (ggT(a, c) === 1 && Math.random() < 0.6));
      const K = kgV(a, c), g = Math.max(a, c), k = Math.min(a, c);
      const warum = 'Vielfache von ' + g + ': ' + reiheBis(g, K) + ' → ' + K + ' : ' + k + ' = ' + K / k + ' geht auf. kgV(' + a + '; ' + c + ') = <b>' + K + '</b>.';
      const frage = 'Bestimme das <b>kgV</b> von ' + B(a) + ' und ' + B(c) + '.';
      if (b === 0) return W(frage, K, [a * c, ggT(a, c), a + c, 2 * K, g], warum);
      return T(frage, String(K), warum, { consigne: ['Bestimme das kgV.'] });
    } },
    ggt: { t: 'ggT bestimmen', gen: (b) => {
      let g, p, q; do { g = ganz(2, 15); p = ganz(1, 7); q = ganz(2, 9); } while (p === q || ggT(p, q) !== 1 || g * Math.max(p, q) > 100);
      const [a, c] = mischen([g * p, g * q]), klein = teilerVon(g).filter((x) => x < g);
      const warum = 'T(' + a + ') = ' + menge(teilerVon(a)) + ' · T(' + c + ') = ' + menge(teilerVon(c)) + ' → die größte Zahl in beiden Listen: ggT = <b>' + g + '</b>.';
      const frage = 'Bestimme den <b>ggT</b> von ' + B(a) + ' und ' + B(c) + '.';
      if (b === 0) return W(frage, g, [kgV(a, c), klein[klein.length - 1], 2 * g, Math.min(a, c) === g ? a + c : Math.min(a, c)], warum);
      return T(frage, String(g), warum, { consigne: ['Bestimme den ggT.'] });
    } },
    sach: { t: 'kgV oder ggT im Alltag', gen: (b) => {
      const istK = Math.random() < 0.5;
      let a, c, r, S;
      if (istK) { do { a = ganz(4, 15); c = ganz(4, 15); } while (a === c || kgV(a, c) > 120 || kgV(a, c) === Math.max(a, c)); r = kgV(a, c); S = zufall(SACH_K); }
      else { let g, p, q; do { g = ganz(2, 12); p = ganz(2, 5); q = ganz(2, 5); } while (p === q || ggT(p, q) !== 1); S = zufall(SACH_G); a = g * p * S.f; c = g * q * S.f; r = g * S.f; }
      const text = S.t(a, c), anders = istK ? ggT(a, c) : kgV(a, c);
      const warum = istK ? '„Wann wieder zusammen?“ → <b>kgV</b>. Vielfache von ' + Math.max(a, c) + ': ' + reiheBis(Math.max(a, c), r) + ' → kgV(' + a + '; ' + c + ') = <b>' + r + '</b>.'
        : '„Gleich aufteilen, nichts bleibt übrig“ → <b>ggT</b>. T(' + a + ') und T(' + c + ') → ggT(' + a + '; ' + c + ') = <b>' + r + '</b>' + (S.f === 1 ? ' (in jeder Gruppe ' + a / r + ' und ' + c / r + ')' : '') + '.';
      if (b === 0) return W(text + '<br><small>Was brauchst du: kgV oder ggT?</small>', istK ? 'kgV' : 'ggT', [], warum, { optionen: ['kgV', 'ggT'] });
      if (b === 1) return W(text, zahl(r) + ' ' + S.e, [anders, a + c, Math.min(a, c), 2 * r].filter((x) => x !== r).map((x) => zahl(x) + ' ' + S.e), warum);
      return T(text, String(r), warum, { nach: S.e, consigne: ['Löse die Sachaufgabe.'] });
    } },
  },
  test: () => [['teiler', 1], ['alleTeiler', 2], ['prim', 1], ['vielfach', 1], ['kgv', 2], ['ggt', 2], ['sach', 1]],
  spiel: { t: 'Teiler-Blitz', sy: '⚡', was: 'Teiler, Vielfache, Primzahlen, kgV – tipp schnell die richtige Zahl.', karten: ['teiler', 'vielfach', 'prim', 'kgv'] },
};

// ---------- Etappe 2: Potenzen und Quadratwurzeln ----------
const POT = [[2, 3], [2, 5], [2, 6], [2, 7], [3, 2], [3, 3], [3, 4], [4, 3], [5, 2], [5, 3], [6, 2], [6, 3], [7, 2], [8, 2], [9, 2], [10, 4], [11, 2], [12, 2], [13, 2], [15, 2], [20, 2], [1, 6], [10, 3]];
const E2 = {
  id: 'potenzen', t: 'Potenzen und Quadratwurzeln', sy: '🧮', farbe: '#ffd166', ex: 'Teil 2', punkte: 10,
  imTest: [['Schreib als Potenz. Berechne.'], ['Schreib mit Zehnerpotenzen.'], ['Berechne die Wurzel. Schätze.']],
  regeln: [
    { t: 'Was ist eine Potenz?', kurz: '<b>Potenz</b> = Produkt aus gleichen Zahlen: 5 · 5 · 5 = 5³ (Basis 5, Hochzahl 3).',
      html: () => lead('Eine <b>Potenz</b> ist eine kurze Schreibweise für ein Produkt aus gleichen Zahlen. Die <b>Basis</b> wird so oft malgenommen, wie die <b>Hochzahl</b> (der Exponent) sagt.') +
        tabelle(['Produkt', 'Potenz', 'Basis', 'Hochzahl'], [['5 · 5 · 5', '<b>5³</b>', '5', '3'], ['2 · 2 · 2 · 2', '<b>2⁴</b>', '2', '4'], ['9 · 9', '<b>9²</b>', '9', '2']]) +
        SO(['Welche Zahl wird malgenommen? Das ist die <b>Basis</b>.', 'Zähl, wie oft sie dasteht. Das ist die <b>Hochzahl</b>.', 'Schreib die Hochzahl klein oben rechts: 9⁴.']) +
        BSP('9 · 9 · 9 · 9', ['Basis: 9', '9 steht 4-mal da → Hochzahl 4', '→ <b>9⁴</b>']) +
        achtung('Hoch 2 heißt auch <b>Quadrat</b>, hoch 3 heißt <b>Kubik</b>. 5³ ist nicht 5 · 3.') +
        soTest('Schreib als Potenz. Berechne.', '', '6 · 6 · 6 · 6 · 6', '<b>6⁵</b>'),
      aufgaben: ['schreib', 'schreib'] },
    { t: 'Potenzen ausrechnen', kurz: 'Die Basis so oft hinschreiben, wie die Hochzahl sagt. 3² = 3 · 3 = 9, nicht 3 · 2!',
      html: () => lead('Schreib die Basis so oft hin, wie die Hochzahl sagt. Dann rechnest du Schritt für Schritt.') +
        SO(['Schreib die Potenz als Produkt: 2⁵ = 2 · 2 · 2 · 2 · 2.', 'Rechne von links, immer zwei Zahlen.', 'Vergleichen? Rechne beide aus und vergleiche die Ergebnisse.']) +
        BSP('2⁵', ['2 · 2 = 4', '4 · 2 = 8 → 8 · 2 = 16', '16 · 2 = <b>32</b>']) +
        '<div class="pt-reihe"><figure>' + quadratBild('A = 36 cm²', '6 cm') + '<figcaption>6² = 36 cm²</figcaption></figure><figure>' + wuerfelBild('4 cm') + '<figcaption>4³ = 64 cm³</figcaption></figure></div>' +
        achtung('3² ist <b>nicht</b> 3 · 2 = 6. Richtig: 3² = 3 · 3 = 9.') +
        soTest('Schreib als Potenz. Berechne.', '', '6²', '6 · 6 = <b>36</b>'),
      aufgaben: ['potenz', 'potenz', 'vergleich'] },
    { t: 'Zehnerpotenzen', kurz: '10ⁿ = eine 1 mit n Nullen: 10³ = 1.000, 10⁶ = 1.000.000. 7.000.000 = 7 · 10⁶.',
      html: () => lead('Bei 10 hoch n zählst du die Nullen: Die Hochzahl ist die <b>Anzahl der Nullen</b>.') +
        tabelle(['10¹', '10²', '10³', '10⁴', '10⁵', '10⁶'], [['10', '100', '1.000', '10.000', '100.000', '1.000.000']]) +
        SO(['10 hoch n → schreib eine 1 und n Nullen.', 'Große Zahl als Zehnerpotenz: Zähl die Nullen.', 'Zahl wie 7.000.000: 7 · 1.000.000 = 7 · 10⁶.']) +
        BSP('3 · 10⁴ und 7.000.000', ['10⁴ = 10.000 → 3 · 10.000 = <b>30.000</b>', '7.000.000 hat 6 Nullen → <b>7 · 10⁶</b>']) +
        achtung('10³ ist <b>nicht</b> 30. 10³ = 10 · 10 · 10 = 1.000.') +
        soTest('Schreib mit Zehnerpotenzen.', '', '100.000', '5 Nullen → <b>10⁵</b>'),
      aufgaben: ['zehner', 'zehner'] },
    { t: 'Die Quadratwurzel', kurz: '√64 = 8, weil 8 · 8 = 64. √50 liegt zwischen 7 und 8, weil 49 < 50 < 64.',
      html: () => lead('Die <b>Quadratwurzel</b> √a ist die positive Zahl, die mal sich selbst a ergibt. Wurzelziehen ist das Gegenteil von Quadrieren.') +
        tabelle(['n', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15'], [['n²', '1', '4', '9', '16', '25', '36', '49', '64', '81', '100', '121', '144', '169', '196', '225']]) +
        SO(['Frag: Welche Zahl mal sich selbst gibt die Zahl unter der Wurzel?', 'Steht die Zahl in der Tabelle bei n²? Dann ist n die Wurzel.', 'Nicht in der Tabelle? Such die zwei Quadratzahlen davor und danach → die Wurzel liegt dazwischen.']) +
        BSP('√50', ['49 < 50 < 64', '√49 = 7 und √64 = 8', '→ <b>7 &lt; √50 &lt; 8</b> (näher an 7)']) +
        regeln(['Quadrat mit 400 m² Fläche → Seite = √400 = <b>20 m</b>']) +
        achtung('Wurzel heißt nicht „halbieren“: √64 ist 8, nicht 32.') +
        soTest('Berechne die Wurzel. Schätze.', '', 'Zwischen welchen ganzen Zahlen liegt √40?', '36 &lt; 40 &lt; 49 → <b>6 &lt; √40 &lt; 7</b>'),
      aufgaben: ['wurzel', 'schaetzen', 'flaeche'] },
  ],
  karten: {
    schreib: { t: 'Als Potenz schreiben', gen: (b) => {
      let a, n; do { a = ganz(2, 9); n = ganz(2, 5); } while (a === n || a ** n === n ** a);
      const prod = Array(n).fill(a).join(' · '), r = a + hoch(n);
      const warum = 'Die Basis <b>' + a + '</b> steht ' + n + '-mal da → Hochzahl ' + n + ': ' + prod + ' = <b>' + r + '</b>.';
      if (b < 2) return W('Schreib als Potenz: ' + B(prod), r, [n + hoch(a), a + ' · ' + n, String(a * n), a + hoch(n + 1)], warum);
      return T('Schreib als Potenz: ' + B(prod + ' = ' + a + '<sup>?</sup>') + '<br>Wie heißt die Hochzahl?', String(n), warum, { consigne: ['Schreib als Potenz.'] });
    } },
    potenz: { t: 'Potenzen berechnen', gen: (b) => {
      const [a, n] = zufall(POT), v = a ** n, prod = Array(n).fill(a).join(' · ');
      const warum = a + hoch(n) + ' = ' + prod + ' = <b>' + zahl(v) + '</b>.' + (a === 1 ? ' 1 mal 1 bleibt immer 1.' : a !== n ? ' Nicht ' + a + ' · ' + n + ' = ' + a * n + '!' : '');
      const frage = 'Berechne: ' + B(a + hoch(n));
      if (b === 0) return W(frage, zahl(v), [a * n, n ** a, a ** (n - 1), v + a].filter((x) => x <= 10 * v).map(Z), warum);
      return T(frage, zahl(v), warum, { consigne: ['Berechne.'] });
    } },
    zehner: { t: 'Zehnerpotenzen', gen: (b) => {
      const art = zufall(['rechnen', 'schreiben', 'mal', 'zurueck']), n = ganz(2, 7), k = ganz(2, 9), nullen = n + ' Nullen';
      if (art === 'rechnen' || art === 'mal') {
        const vorn = art === 'mal' ? k + ' · ' : '', v = (art === 'mal' ? k : 1) * 10 ** n, frage = 'Berechne: ' + B(vorn + '10' + hoch(n));
        const warum = vorn + '10' + hoch(n) + ' = ' + (art === 'mal' ? k : 'eine 1') + ' mit ' + nullen + ' = <b>' + zahl(v) + '</b>.';
        if (b === 0) return W(frage, zahl(v), (art === 'mal' ? [k * 10 ** (n - 1), k * 10 ** (n + 1), k * 10 * n] : [10 * n, 10 ** (n - 1), 10 ** (n + 1)]).map(Z), warum);
        return T(frage, zahl(v), warum, { consigne: ['Berechne.'] });
      }
      const vorn = art === 'zurueck' ? k + ' · ' : '', v = (art === 'zurueck' ? k : 1) * 10 ** n, r = vorn + '10' + hoch(n);
      const warum = zahl(v) + ' = ' + (art === 'zurueck' ? k + ' mit ' : 'eine 1 mit ') + nullen + ' → <b>' + r + '</b>.';
      if (b < 2) return W('Schreib mit einer Zehnerpotenz: ' + B(zahl(v)), r, [vorn + '10' + hoch(n - 1), vorn + '10' + hoch(n + 1), art === 'zurueck' ? '10' + hoch(n) : '10 · ' + n], warum);
      return T('Schreib mit einer Zehnerpotenz: ' + B(zahl(v) + ' = ' + vorn + '10<sup>?</sup>') + '<br>Wie heißt die Hochzahl?', String(n), warum, { consigne: ['Schreib mit Zehnerpotenzen.'] });
    } },
    wurzel: { t: 'Quadratwurzeln', gen: (b) => {
      const k = zufall([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 20, 25, 30]), q = k * k;
      const warum = k + ' · ' + k + ' = ' + zahl(q) + ' → √' + zahl(q) + ' = <b>' + k + '</b>.';
      const frage = 'Berechne: ' + B('√' + zahl(q));
      if (b === 0) return W(frage, k, [zahl(q / 2), k + 1, k - 1, 2 * k], warum);
      return T(frage, String(k), warum, { consigne: ['Berechne die Wurzel.'] });
    } },
    schaetzen: { t: 'Wurzeln schätzen', gen: (b) => {
      let N; do { N = ganz(5, 200); } while (Number.isInteger(Math.sqrt(N)));
      const k = Math.floor(Math.sqrt(N)), q1 = k * k, q2 = (k + 1) * (k + 1), nah = N - q1 < q2 - N ? k : k + 1;
      const warum = q1 + ' &lt; ' + N + ' &lt; ' + q2 + ' → <b>' + k + ' &lt; √' + N + ' &lt; ' + (k + 1) + '</b>. ' + N + ' liegt näher an ' + (nah === k ? q1 : q2) + ', also liegt √' + N + ' näher an ' + nah + '.';
      if (b < 2) return W('Zwischen welchen zwei ganzen Zahlen liegt ' + B('√' + N) + '?', k + ' und ' + (k + 1), [(k - 1) + ' und ' + k, (k + 1) + ' und ' + (k + 2), q1 + ' und ' + q2], warum);
      const art = ganz(0, 2);
      if (art === 2) return T('Welche ganze Zahl liegt am nächsten an ' + B('√' + N) + '?', String(nah), warum, { consigne: ['Schätze die Wurzel.'] });
      return T('√' + N + ' liegt zwischen zwei <b>benachbarten</b> ganzen Zahlen. Ergänze.', String(art === 0 ? k : k + 1), warum, art === 0 ? { nach: '< √' + N + ' < ' + (k + 1), consigne: ['Schätze die Wurzel.'] } : { vor: k + ' < √' + N + ' <', consigne: ['Schätze die Wurzel.'] });
    } },
    vergleich: { t: 'Potenzen vergleichen', gen: () => {
      if (Math.random() < 0.6) {
        let [a, n] = zufall([[2, 3], [2, 5], [2, 6], [3, 4], [2, 4], [3, 5], [2, 7], [4, 5]]); if (Math.random() < 0.5) [a, n] = [n, a];
        const x = a ** n, y = n ** a, X = a + hoch(n), Y = n + hoch(a), r = x === y ? 'beide gleich groß' : x > y ? X : Y;
        return W('Was ist größer: ' + B(X) + ' oder ' + B(Y) + '?', r, [], X + ' = ' + zahl(x) + ' und ' + Y + ' = ' + zahl(y) + ' → <b>' + r + '</b>.', { optionen: [X, Y, 'beide gleich groß'] });
      }
      const a = ganz(2, 9), n = zufall([2, 3]), x = a ** n, y = a * n, X = a + hoch(n), Y = a + ' · ' + n, r = x === y ? 'beide gleich groß' : x > y ? X : Y;
      return W('Was ist größer: ' + B(X) + ' oder ' + B(Y) + '?', r, [], X + ' = ' + Array(n).fill(a).join(' · ') + ' = ' + x + ' und ' + Y + ' = ' + y + ' → <b>' + r + '</b>.', { optionen: [X, Y, 'beide gleich groß'] });
    } },
    flaeche: { t: 'Quadrat und Würfel', gen: (b) => {
      const art = zufall(['seite', 'zaun', 'wuerfel', 'quadrat']);
      let frage, r, e, warum, falsch, bild;
      if (art === 'seite' || art === 'zaun') {
        const s = zufall([4, 5, 6, 7, 8, 9, 11, 12, 15, 20, 25, 30, 40]), A = s * s; bild = quadratBild('A = ' + zahl(A) + ' m²', '?'); e = 'm';
        if (art === 'seite') { frage = 'Ein quadratischer Platz hat eine Fläche von <b>' + zahl(A) + ' m²</b>. Wie lang ist eine Seite?'; r = s; warum = 'Seite · Seite = ' + zahl(A) + ' → Seite = √' + zahl(A) + ' = <b>' + s + ' m</b>, weil ' + s + ' · ' + s + ' = ' + zahl(A) + '.'; falsch = [A / 4, A / 2, s + 1]; }
        else { frage = 'Ein quadratischer Garten hat eine Fläche von <b>' + zahl(A) + ' m²</b>. Wie lang ist der Zaun rundherum?'; r = 4 * s; warum = 'Seite = √' + zahl(A) + ' = ' + s + ' m. Zaun = 4 · ' + s + ' m = <b>' + 4 * s + ' m</b>.'; falsch = [s, A / 4, 2 * s]; }
      } else if (art === 'wuerfel') {
        const k = ganz(2, 10), V = k ** 3; bild = wuerfelBild(k + ' cm'); e = 'cm³';
        frage = 'Ein Würfel hat eine Kante von <b>' + k + ' cm</b>. Wie groß ist sein Volumen?'; r = V; warum = 'V = ' + k + '³ = ' + k + ' · ' + k + ' · ' + k + ' = <b>' + zahl(V) + ' cm³</b>.'; falsch = [3 * k, k * k, 6 * k * k];
      } else {
        const s = ganz(3, 15), A = s * s; bild = quadratBild('A = ?', s + ' cm'); e = 'cm²';
        frage = 'Ein Quadrat hat eine Seite von <b>' + s + ' cm</b>. Wie groß ist seine Fläche?'; r = A; warum = 'A = ' + s + '² = ' + s + ' · ' + s + ' = <b>' + A + ' cm²</b>.'; falsch = [2 * s, 4 * s, s + 2];
      }
      if (b === 0) return W(frage, zahl(r) + ' ' + e, falsch.filter((x) => x !== r).map((x) => zahl(x) + ' ' + e), warum, { bild });
      return T(frage, zahl(r), warum, { bild, nach: e, consigne: ['Berechne.'] });
    } },
  },
  test: () => [['schreib', 1], ['potenz', 2], ['zehner', 2], ['wurzel', 2], ['schaetzen', 1], ['flaeche', 2]],
  spiel: { t: 'Potenz-Blitz', sy: '⚡', was: 'Potenzen, Wurzeln und Zehnerpotenzen – tipp schnell das Ergebnis.', karten: ['potenz', 'wurzel', 'zehner', 'vergleich'] },
};

// ---------- Etappe 3: Brüche addieren und subtrahieren ----------
const NENNER = [2, 3, 4, 5, 6, 8, 9, 10, 12];
const nennerPaar = () => { let b, d; do { b = zufall(NENNER); d = zufall(NENNER); } while (b === d || kgV(b, d) > 36); return [b, d]; };
const zaehler = (n, ab = 1) => { let z; do { z = ganz(ab, n - 1); } while (ggT(z, n) !== 1); return z; };
// gleichnamig machen: Erklärung für z1/n1 und z2/n2 mit Hauptnenner H
const gleichnamig = (z1, n1, z2, n2, H) => 'kgV(' + n1 + '; ' + n2 + ') = ' + H + ': ' + BR(z1, n1) + ' = ' + BR(z1 * H / n1, H) + ' und ' + BR(z2, n2) + ' = ' + BR(z2 * H / n2, H) + '. ';
const fertig = (zr, H) => { const [z, n] = kuerze(zr, H); return (z !== zr ? ' = ' + BRk(zr, H) + ' (gekürzt mit ' + zr / z + ')' : '') + ' → <b>' + BT(z, n) + '</b>'; };
function plusMinus(b, op, thema) {   // thema 'ohneKuerzen': nur Ergebnisse, die schon gekürzt sind (Kürzen erklärt die nächste Regel)
  let n1, n2, z1, z2, H, e1, e2, zr;
  do {
    do { [n1, n2] = nennerPaar(); z1 = zaehler(n1); z2 = zaehler(n2); } while (op === '−' && z1 * n2 <= z2 * n1);
    H = kgV(n1, n2); e1 = (z1 * H) / n1; e2 = (z2 * H) / n2; zr = op === '+' ? e1 + e2 : e1 - e2;
  } while (thema === 'ohneKuerzen' && kuerze(zr, H)[0] !== zr);
  const [z, n] = kuerze(zr, H);
  const frage = BR(z1, n1) + ' ' + op + ' ' + BR(z2, n2) + ' = ?';
  const warum = gleichnamig(z1, n1, z2, n2, H) + BR(e1, H) + ' ' + op + ' ' + BR(e2, H) + ' = ' + BR(zr, H) + fertig(zr, H) + '.';
  if (b < 2) {
    const f = [], dazu = (a, c) => { if (a > 0 && c > 0 && a !== c && !gleich(a, c, z, n)) f.push(BT(a, c)); };
    if (op === '+') { dazu(z1 + z2, n1 + n2); dazu(z1 + z2, H); dazu(e1 + z2, H); dazu(z1 + z2, n1 * n2); }
    else { dazu(z1 - z2, Math.abs(n1 - n2)); dazu(z1 - z2, H); dazu(e1 - z2, H); dazu(e1 + e2, H); dazu(Math.abs(z1 - z2), Math.abs(n1 - n2)); dazu(e1 - e2, n1 * n2); }
    // nicht gekürzt: falsch, weil vollständig gekürzt gefragt ist
    return W(frage + '<br><small>Das Ergebnis ist vollständig gekürzt.</small>', BT(z, n), waehle(zr !== z ? [BT(zr, H)] : [], f), warum);
  }
  return TB(frage + GEKUERZT, z, n, warum, { consigne: ['Rechne. Kürze das Ergebnis vollständig.'] });
}
const SACHB = [
  { t: (a, c) => 'Sami fährt ' + a + ' des Schulwegs mit dem Bus und ' + c + ' mit der Bahn. Den Rest geht er zu Fuß. Welcher Teil des Weges ist das?', art: 'rest', e: '' },
  { t: (a, c) => 'Lina gibt ' + a + ' von ihrem Taschengeld für ein Buch aus und ' + c + ' für das Kino. Welchen Teil gibt sie zusammen aus?', art: 'plus1', e: '' },
  { t: (a, c) => 'In einer Flasche sind ' + a + ' Liter Saft. Noah trinkt ' + c + ' Liter. Wie viel Liter sind noch in der Flasche?', art: 'minus', e: 'l' },
  { t: (a, c) => 'Chloé braucht ' + a + ' kg Mehl für einen Kuchen und ' + c + ' kg für ein Brot. Wie viel Mehl braucht sie zusammen?', art: 'plus', e: 'kg' },
  { t: (a, c) => 'Von einer Pizza isst Ben ' + a + ' und Mia ' + c + '. Welcher Teil der Pizza bleibt übrig?', art: 'rest', e: '' },
  { t: (a, c) => 'Ein Wanderweg ist ' + a + ' km lang. Yusuf ist schon ' + c + ' km gegangen. Wie viele km fehlen noch?', art: 'minus', e: 'km' },
];
const E3 = {
  id: 'brueche', t: 'Brüche addieren und subtrahieren', sy: '🍕', farbe: '#7dffb0', ex: 'Teil 3', punkte: 10,
  imTest: [['Rechne. Kürze das Ergebnis vollständig.'], ['Erweitere die Brüche auf den gemeinsamen Nenner.'], ['Löse die Sachaufgabe.']],
  regeln: [
    { t: 'Erst gleich große Stücke: erweitern', kurz: 'Addieren und subtrahieren geht nur mit <b>gleichen Nennern</b>. Erweitern: Zähler und Nenner mit derselben Zahl malnehmen: 3/4 = 9/12.',
      html: () => lead('Brüche kannst du nur addieren oder subtrahieren, wenn die Nenner gleich sind. Sonst <b>erweiterst</b> du zuerst: Der Wert bleibt gleich, die Stücke werden nur kleiner.') +
        '<div class="pt-reihe">' + balken(3, 4, { text: '3/4' }) + balken(9, 12, { text: '9/12' }) + '</div>' +
        SO(['Frag: Mit welcher Zahl wird der Nenner zum neuen Nenner? 4 → 12 heißt mal 3.', 'Nimm den Zähler mit <b>derselben</b> Zahl mal.', 'Schreib den neuen Bruch.']) +
        BSP(BR(3, 4) + ' auf den Nenner 12', ['4 · 3 = 12 → mal 3', 'Zähler: 3 · 3 = 9', '→ ' + BR(3, 4) + ' = <b>' + BR(9, 12) + '</b>']) +
        achtung('Nicht nur den Nenner ändern! ' + BR(3, 4) + ' ist nicht ' + BR(3, 12) + '.') +
        soTest('Erweitere die Brüche auf den gemeinsamen Nenner.', '', BR(2, 5) + ' auf den Nenner 10', BR(4, 10)),
      aufgaben: ['erweitern', 'erweitern'] },
    { t: 'Der gemeinsame Nenner = kgV der Nenner', kurz: 'Der kleinste gemeinsame Nenner ist das <b>kgV der Nenner</b>: 1/2 + 1/3 → kgV(2; 3) = 6.',
      html: () => lead('Für den gemeinsamen Nenner suchst du das <b>kgV der Nenner</b> (Teil 1). Dann erweiterst du jeden Bruch auf diesen Nenner.') +
        SO(['Schreib die zwei Nenner auf.', 'Such ihr kgV: Reihe des größeren Nenners entlang, bis der kleinere hineinpasst.', 'Erweitere beide Brüche auf das kgV.']) +
        BSP(BR(3, 4) + ' − ' + BR(1, 6), ['Nenner 4 und 6: 6, 12 → 12 : 4 = 3 ✓ → kgV = 12', BR(3, 4) + ' = ' + BR(9, 12) + ' (mal 3)', BR(1, 6) + ' = ' + BR(2, 12) + ' (mal 2)']) +
        trick('Ist ein Nenner ein Vielfaches des anderen, ist er schon der gemeinsame Nenner: ' + BR(1, 2) + ' + ' + BR(3, 8) + ' → Nenner 8.') +
        achtung('Nenner mal Nenner geht auch, ist aber oft zu groß: Bei 4 und 6 reicht 12, nicht 24.') +
        soTest('Erweitere die Brüche auf den gemeinsamen Nenner.', '', 'Kleinster gemeinsamer Nenner von ' + BR(5, 6) + ' und ' + BR(1, 4) + '?', 'kgV(6; 4) = <b>12</b>'),
      aufgaben: ['hauptnenner', 'hauptnenner'] },
    { t: 'Rechnen: nur die Zähler', kurz: 'Gleichnamig machen, dann nur die Zähler rechnen. Der Nenner bleibt: 1/2 + 1/3 = 3/6 + 2/6 = 5/6.',
      html: () => lead('Sind die Brüche <b>gleichnamig</b> (gleicher Nenner), rechnest du nur mit den <b>Zählern</b>. Der Nenner bleibt gleich.') +
        '<div class="pt-reihe">' + balken(3, 6, { text: '1/2 = 3/6' }) + balken(2, 6, { text: '1/3 = 2/6', farbe: '#e0507a' }) + balken(5, 6, { text: '3/6 + 2/6 = 5/6', farbe: '#2E7D32' }) + '</div>' +
        SO(['Mach die Brüche gleichnamig (kgV der Nenner).', 'Rechne Zähler plus (oder minus) Zähler.', 'Der Nenner bleibt. Am Ende kürzen, wenn es geht.']) +
        BSP(BR(2, 3) + ' + ' + BR(1, 4), ['kgV(3; 4) = 12', BR(8, 12) + ' + ' + BR(3, 12), '= <b>' + BR(11, 12) + '</b>']) +
        achtung('Nie Nenner plus Nenner! ' + BR(1, 2) + ' + ' + BR(1, 3) + ' ist <b>nicht</b> ' + BR(2, 5) + '.') +
        trick('Im Feld schreibst du einen Bruch so: 5/6. Ist das Ergebnis größer als 1, schreib zum Beispiel 13/12.') +
        soTest('Rechne. Kürze das Ergebnis vollständig.', '', BR(5, 6) + ' + ' + BR(1, 4), BR(10, 12) + ' + ' + BR(3, 12) + ' = <b>13/12</b>'),
      aufgaben: ['plus@ohneKuerzen', 'minus@ohneKuerzen'] },
    { t: 'Zum Schluss kürzen', kurz: 'Kürzen: Zähler und Nenner durch den <b>ggT</b> teilen: 4/6 = 2/3. Im Test immer vollständig kürzen!',
      html: () => lead('Zum Schluss <b>kürzt</b> du: Zähler und Nenner durch dieselbe Zahl teilen. Am schnellsten mit dem <b>ggT</b> – dann bist du in einem Schritt fertig.') +
        SO(['Such den ggT von Zähler und Nenner.', 'Teile Zähler und Nenner durch den ggT.', 'Prüf: Gibt es noch einen gemeinsamen Teiler außer 1? Dann weiter kürzen.']) +
        BSP(BR(1, 6) + ' + ' + BR(1, 2), [BR(1, 6) + ' + ' + BR(3, 6) + ' = ' + BR(4, 6), 'ggT(4; 6) = 2 → 4 : 2 = 2, 6 : 2 = 3', '→ <b>' + BR(2, 3) + '</b>']) +
        regeln([BR(18, 24) + ' → ggT(18; 24) = 6 → <b>' + BR(3, 4) + '</b>']) +
        achtung(BR(9, 12) + ' ist noch nicht fertig: ' + BR(9, 12) + ' = ' + BR(3, 4) + '. „Vollständig gekürzt“ heißt: kein gemeinsamer Teiler mehr außer 1.') +
        soTest('Rechne. Kürze das Ergebnis vollständig.', '', BR(5, 6) + ' − ' + BR(1, 2), BR(5, 6) + ' − ' + BR(3, 6) + ' = ' + BR(2, 6) + ' = <b>1/3</b>'),
      aufgaben: ['kuerzen', 'minus', 'sachB'] },
  ],
  karten: {
    erweitern: { t: 'Erweitern', gen: (b) => {
      const n = zufall([2, 3, 4, 5, 6, 8, 10]), z = zaehler(n), k = ganz(2, n <= 5 ? 6 : 4), N = n * k, r = z * k;
      const warum = n + ' · ' + k + ' = ' + N + ' → auch den Zähler mal ' + k + ': ' + z + ' · ' + k + ' = ' + r + '. Also ' + BR(z, n) + ' = <b>' + BR(r, N) + '</b>.';
      if (b === 0) return W('Erweitere auf den Nenner <b>' + N + '</b>: ' + BR(z, n) + ' = ' + BR('?', N), BT(r, N), [BT(z, N), BT(z + N - n, N), BT(k, N)], warum, { bild: balken(z, n) });
      return T('Erweitere auf den Nenner <b>' + N + '</b>. Wie heißt der neue Zähler?', String(r), warum, { vor: z + '/' + n + ' =', nach: '/' + N, consigne: ['Erweitere die Brüche auf den gemeinsamen Nenner.'] });
    } },
    hauptnenner: { t: 'Gemeinsamer Nenner', gen: (b) => {
      const [n1, n2] = nennerPaar(), z1 = zaehler(n1), z2 = zaehler(n2), H = kgV(n1, n2), g = Math.max(n1, n2);
      const frage = 'Welcher Nenner ist der <b>kleinste gemeinsame Nenner</b> von ' + BR(z1, n1) + ' und ' + BR(z2, n2) + '?';
      const warum = 'Das kgV der Nenner: Vielfache von ' + g + ': ' + reiheBis(g, H) + ' → kgV(' + n1 + '; ' + n2 + ') = <b>' + H + '</b>.';
      if (b === 0) return W(frage, H, [n1 * n2, n1 + n2, g, 2 * H], warum);
      return T(frage, String(H), warum, { consigne: ['Bestimme den gemeinsamen Nenner.'] });
    } },
    plus: { t: 'Brüche addieren', gen: (b, thema) => plusMinus(b, '+', thema) },
    minus: { t: 'Brüche subtrahieren', gen: (b, thema) => plusMinus(b, '−', thema) },
    kuerzen: { t: 'Vollständig kürzen', gen: (b) => {
      let p, q, g; do { q = ganz(2, 12); p = Math.random() < 0.8 ? ganz(1, q - 1) : ganz(q + 1, q + 5); g = ganz(2, 12); } while (p === q || ggT(p, q) !== 1 || p * g > 100 || q * g > 100);
      const z = p * g, n = q * g, h = teilerVon(g).filter((x) => x > 1 && x < g);
      const warum = 'ggT(' + z + '; ' + n + ') = ' + g + ' → Zähler und Nenner durch ' + g + ': ' + z + ' : ' + g + ' = ' + p + ' und ' + n + ' : ' + g + ' = ' + q + ' → <b>' + BT(p, q) + '</b>.';
      const frage = 'Kürze vollständig: ' + BR(z, n);
      if (b === 0) return W(frage, BT(p, q), waehle(h.length ? [BT(z / h[0], n / h[0])] : [], [BT(p, n), BT(z, q), BT(q, p)]), warum);
      return TB(frage + '<br><small>Schreib den Bruch so: 3/4</small>', p, q, warum, { consigne: ['Kürze vollständig.'] });
    } },
    sachB: { t: 'Sachaufgaben mit Brüchen', gen: (b) => {
      const S = zufall(SACHB);
      let n1, n2, z1, z2, H, e1, e2;
      for (;;) {
        [n1, n2] = nennerPaar(); z1 = zaehler(n1); z2 = zaehler(n2); H = kgV(n1, n2); e1 = (z1 * H) / n1; e2 = (z2 * H) / n2;
        if ((S.art === 'rest' || S.art === 'plus1') && e1 + e2 >= H) continue;
        if (S.art === 'minus' && e1 <= e2) continue;
        break;
      }
      const zr = S.art === 'minus' ? e1 - e2 : S.art === 'rest' ? H - e1 - e2 : e1 + e2, [z, n] = kuerze(zr, H);
      const text = S.t(BR(z1, n1), BR(z2, n2)), op = S.art === 'minus' ? ' − ' : ' + ';
      let warum = gleichnamig(z1, n1, z2, n2, H);
      if (S.art === 'rest') warum += 'Zusammen: ' + BR(e1, H) + ' + ' + BR(e2, H) + ' = ' + BR(e1 + e2, H) + '. Das Ganze sind ' + BR(H, H) + '. Rest: ' + BR(H, H) + ' − ' + BR(e1 + e2, H) + ' = ' + BR(zr, H) + fertig(zr, H) + '.';
      else warum += BR(e1, H) + op + BR(e2, H) + ' = ' + BR(zr, H) + fertig(zr, H) + (S.e ? ' ' + S.e : '') + '.';
      if (b < 2) {
        const f = [], dazu = (a, c) => { if (a > 0 && c > 0 && a !== c && !gleich(a, c, z, n)) f.push(BT(a, c)); };
        if (S.art === 'rest') { dazu(e1 + e2, H); dazu(z1 + z2, n1 + n2); dazu(H - z1 - z2, H); }
        else if (S.art === 'minus') { dazu(z1 - z2, Math.abs(n1 - n2)); dazu(z1 - z2, H); dazu(e1 + e2, H); dazu(e1 - z2, H); dazu(Math.abs(z1 - z2), Math.abs(n1 - n2)); dazu(e1 - e2, n1 * n2); }
        else { dazu(z1 + z2, n1 + n2); dazu(z1 + z2, H); dazu(z1 + z2, n1 * n2); }
        return W(text + '<br><small>Das Ergebnis ist vollständig gekürzt.</small>', BT(z, n) + (S.e ? ' ' + S.e : ''), waehle(zr !== z ? [BT(zr, H)] : [], f).map((x) => x + (S.e ? ' ' + S.e : '')), warum);
      }
      return TB(text + GEKUERZT, z, n, warum, { nach: S.e, consigne: ['Löse die Sachaufgabe.'] });
    } },
  },
  test: () => [['erweitern', 1], ['kuerzen', 1], ['hauptnenner', 1], ['plus', 2], ['minus', 2], ['plus', 1], ['sachB', 2]],
};

// ---------- Etappe 4: Bruchteile, mal und geteilt ----------
const TEILNAME = { 2: 'Halbe', 3: 'Drittel', 4: 'Viertel', 5: 'Fünftel', 6: 'Sechstel', 7: 'Siebtel', 8: 'Achtel', 9: 'Neuntel', 10: 'Zehntel', 11: 'Elftel', 12: 'Zwölftel', 13: 'Dreizehntel' };
const GROESSE = [
  () => { const n = zufall([2, 3, 4, 5]), z = zaehler(n), N = n * ganz(3, 15), r = (N / n) * z; return { frage: 'Eine Jacke kostet <b>' + N + ' €</b>. Im Schlussverkauf kostet sie ' + BR(z, n) + ' weniger. Wie viel Euro sparst du?', z, n, N, r, e: '€', rechnung: BR(z, n) + ' von ' + N + ' €' }; },
  () => { const n = zufall([3, 4, 5, 6, 8]), z = zaehler(n), N = n * ganz(3, 12), r = (N / n) * z; return { frage: 'Ein Radweg ist <b>' + N + ' km</b> lang. Lio ist schon ' + BR(z, n) + ' davon gefahren. Wie viele Kilometer sind das?', z, n, N, r, e: 'km', rechnung: BR(z, n) + ' von ' + N + ' km' }; },
  () => { const n = zufall([2, 3, 4, 5, 6, 10, 12]), z = zaehler(n), r = (60 / n) * z; return { frage: 'Wie viele Minuten sind ' + BR(z, n) + ' Stunde?', z, n, N: 60, r, e: 'min', rechnung: BR(z, n) + ' von 60 min' }; },
  () => { const n = zufall([2, 4, 5, 8, 10]), z = zaehler(n), r = (1000 / n) * z; return { frage: 'Wie viele Gramm sind ' + BR(z, n) + ' kg?', z, n, N: 1000, r, e: 'g', rechnung: BR(z, n) + ' von 1.000 g' }; },
  () => { const n = zufall([2, 4, 5, 10, 20, 25]), z = zaehler(n), r = (100 / n) * z; return { frage: 'Wie viele Zentimeter sind ' + BR(z, n) + ' m?', z, n, N: 100, r, e: 'cm', rechnung: BR(z, n) + ' von 100 cm' }; },
  () => { const n = zufall([3, 4, 6, 8]), z = zaehler(n), N = n * ganz(4, 7), r = (N / n) * z; return { frage: 'In einer Klasse sind <b>' + N + '</b> Jugendliche. ' + BR(z, n) + ' davon kommen mit dem Bus. Wie viele sind das?', z, n, N, r, e: 'Jugendliche', rechnung: BR(z, n) + ' von ' + N }; },
];
const E4 = {
  id: 'bruchteil', t: 'Bruchteile, mal und geteilt', sy: '🍰', farbe: '#ff9f6b', ex: 'Teil 4', punkte: 8,
  imTest: [['Berechne den Bruchteil.'], ['Multipliziere und dividiere die Brüche.']],
  regeln: [
    { t: 'Bruchteil einer Zahl', kurz: '3/4 von 80: erst durch den Nenner (80 : 4 = 20), dann mal den Zähler (20 · 3 = 60).',
      html: () => lead('„' + BR(3, 4) + ' von 80“ heißt: Teile 80 in 4 gleiche Teile (Nenner) und nimm 3 davon (Zähler).') +
        balken(3, 4, { oben: '80', teile: '20', text: '3/4 von 80 = 3 · 20 = 60', breit: 320 }) +
        SO(['Teile die Zahl durch den <b>Nenner</b>: So viel ist ein Teil.', 'Nimm das mal den <b>Zähler</b>.', 'Schreib die Einheit dazu (€, km …).']) +
        BSP(BR(3, 4) + ' von 80', ['80 : 4 = 20 (ein Viertel)', '20 · 3 = <b>60</b> (drei Viertel)']) +
        regeln([BR(2, 5) + ' von 45 € = 45 : 5 · 2 = 9 · 2 = <b>18 €</b>']) +
        achtung('Nicht nur teilen: ' + BR(3, 4) + ' von 80 ist 60, nicht 20.') +
        soTest('Berechne den Bruchteil.', '', BR(3, 8) + ' von 64 km', '64 : 8 · 3 = <b>24 km</b>'),
      aufgaben: ['von', 'von'] },
    { t: '„von“ heißt „mal“ – auch bei Größen', kurz: '2/3 von 30 = 2/3 · 30 = 20. Bei Größen erst in die kleine Einheit: 3/4 h = 3/4 von 60 min = 45 min.',
      html: () => lead('„' + BR(2, 3) + ' von 30“ ist dasselbe wie ' + BR(2, 3) + ' · 30. Bei Stunden, Kilogramm und Metern rechnest du zuerst in die kleinere Einheit.') +
        tabelle(['Bruchteil', 'Rechnung', 'Ergebnis'], [['3/4 h', '60 min : 4 · 3', '<b>45 min</b>'], ['2/5 kg', '1.000 g : 5 · 2', '<b>400 g</b>'], ['3/10 m', '100 cm : 10 · 3', '<b>30 cm</b>']]) +
        SO(['Größe? Wandle in die kleinere Einheit um: 1 h = 60 min, 1 kg = 1.000 g, 1 m = 100 cm.', 'Rechne: durch den Nenner, mal den Zähler.', 'Rückwärts („' + BR(3, 4) + ' einer Zahl sind 36“): durch den Zähler, dann mal den Nenner.']) +
        BSP(BR(3, 4) + ' einer Zahl sind 36. Wie heißt die Zahl?', ['3 Teile sind 36 → 1 Teil: 36 : 3 = 12', 'das Ganze hat 4 Teile: 12 · 4 = <b>48</b>', 'Probe: ' + BR(3, 4) + ' von 48 = 36 ✓']) +
        achtung('Eine Stunde hat <b>60</b> Minuten, nicht 100: ' + BR(1, 2) + ' h = 30 min.') +
        soTest('Berechne den Bruchteil.', '', 'Wie viele Minuten sind ' + BR(5, 6) + ' Stunde?', '60 : 6 · 5 = <b>50 min</b>'),
      aufgaben: ['groesse', 'ganzes'] },
    { t: 'Bruch mal Bruch', kurz: 'Zähler mal Zähler, Nenner mal Nenner: 2/5 · 3/5 = 6/25. Dann kürzen.',
      html: () => lead('Beim <b>Multiplizieren</b> brauchst du keinen gemeinsamen Nenner: Du rechnest oben mal oben und unten mal unten.') +
        SO(['Zähler mal Zähler → neuer Zähler.', 'Nenner mal Nenner → neuer Nenner.', 'Kürze vollständig.']) +
        BSP(BR(2, 5) + ' · ' + BR(3, 5), ['oben: 2 · 3 = 6', 'unten: 5 · 5 = 25', '→ <b>' + BR(6, 25) + '</b> (kürzen geht nicht)']) +
        regeln([BR(1, 2) + ' · ' + BR(2, 3) + ' = ' + BR(2, 6) + ' = <b>' + BR(1, 3) + '</b> (gekürzt durch 2)']) +
        achtung('Beim Malnehmen bleibt der Nenner <b>nicht</b> gleich: ' + BR(2, 5) + ' · ' + BR(3, 5) + ' ist nicht ' + BR(6, 5) + '.') +
        soTest('Multipliziere und dividiere die Brüche.', '', BR(3, 7) + ' · ' + BR(2, 7), '<b>6/49</b>'),
      aufgaben: ['mal', 'mal'] },
    { t: 'Gleichnamige Brüche geteilt', kurz: 'Gleicher Nenner: Zähler durch Zähler. 6/7 : 2/7 = 6 : 2 = 3 – „Wie oft passen 2 Siebtel in 6 Siebtel?“',
      html: () => lead('Haben beide Brüche den gleichen Nenner, fragst du: Wie oft passt der zweite Bruch in den ersten?') +
        balken(6, 7, { text: '6/7 : 2/7 = 3 (dreimal 2/7)' }) +
        SO(['Prüf: Haben beide Brüche den gleichen Nenner?', 'Teile nur die Zähler: Zähler : Zähler.', 'Das Ergebnis ist eine Zahl – kein Bruch mit diesem Nenner.']) +
        BSP(BR(6, 7) + ' : ' + BR(2, 7), ['gleicher Nenner 7', '6 : 2 = 3', '→ <b>3</b> (' + BR(2, 7) + ' passt 3-mal in ' + BR(6, 7) + ')']) +
        achtung('Das Ergebnis ist hier eine ganze Zahl: <b>3</b> – nicht ' + BR(3, 7) + '.') +
        soTest('Multipliziere und dividiere die Brüche.', '', BR(9, 10) + ' : ' + BR(3, 10), '9 : 3 = <b>3</b>'),
      aufgaben: ['geteilt', 'geteilt'] },
  ],
  karten: {
    von: { t: 'Bruchteil einer Zahl', gen: (b) => {
      const n = zufall([2, 3, 4, 5, 6, 8, 10]), z = zaehler(n), m = ganz(2, 15), N = n * m, r = z * m;
      const frage = 'Berechne: ' + BR(z, n) + ' von ' + B(N);
      const warum = N + ' : ' + n + ' = ' + m + ' (' + (n === 2 ? 'die Hälfte' : 'ein ' + TEILNAME[n]) + '), dann ' + m + ' · ' + z + ' = <b>' + r + '</b>.';
      if (b === 0) return W(frage, r, [m, N * z, N - r, r + m, N * n, r + n].filter((x) => x !== r), warum, { bild: balken(z, n, { oben: String(N), teile: n <= 6 ? String(m) : null, text: '' }) });
      return T(frage, String(r), warum, { consigne: ['Berechne den Bruchteil.'] });
    } },
    groesse: { t: 'Bruchteile von Größen', gen: (b) => {
      const g = zufall(GROESSE)(), warum = g.rechnung + ' = ' + zahl(g.N) + ' : ' + g.n + ' · ' + g.z + ' = ' + zahl(g.N / g.n) + ' · ' + g.z + ' = <b>' + zahl(g.r) + ' ' + g.e + '</b>.';
      if (b === 0) return W(g.frage, zahl(g.r) + ' ' + g.e, [g.N / g.n, g.N - g.r, g.r * 2, g.N * g.z, g.r / 2, g.r + g.N / g.n, g.e === 'min' ? (100 * g.z) / g.n : g.r + 10].filter((x) => x !== g.r && Number.isInteger(x)).map((x) => zahl(x) + ' ' + g.e), warum);
      return T(g.frage, zahl(g.r), warum, { nach: g.e, consigne: ['Berechne den Bruchteil.'] });
    } },
    mal: { t: 'Bruch mal Bruch', gen: (b) => {
      const n1 = ganz(2, 9), z1 = zaehler(n1), n2 = Math.random() < 0.7 ? n1 : zufall([2, 3, 4, 5, 6, 8].filter((x) => x !== n1)), z2 = zaehler(n2);
      const zr = z1 * z2, nr = n1 * n2, [z, n] = kuerze(zr, nr);
      const frage = 'Multipliziere: ' + BR(z1, n1) + ' · ' + BR(z2, n2);
      const warum = 'Zähler mal Zähler: ' + z1 + ' · ' + z2 + ' = ' + zr + '. Nenner mal Nenner: ' + n1 + ' · ' + n2 + ' = ' + nr + '. → ' + BR(zr, nr) + fertig(zr, nr) + '.';
      if (b === 0) {
        const f = [BT(zr, n1), BT(z1 + z2, n1 === n2 ? n1 : n1 + n2), BT(z1 + z2, nr), BT(zr, n1 + n2), BT(z1 + z2, n1 + n2)].filter((x) => { const [p, q] = x.split('/').map(Number); return p !== q && !gleich(p, q || 1, z, n); });
        return W(frage + '<br><small>Das Ergebnis ist vollständig gekürzt.</small>', BT(z, n), waehle(zr !== z ? [BT(zr, nr)] : [], f), warum);
      }
      return TB(frage + GEKUERZT, z, n, warum, { consigne: ['Multipliziere. Kürze vollständig.'] });
    } },
    geteilt: { t: 'Gleichnamige Brüche geteilt', gen: (b) => {
      let n, c, q, a; do { n = ganz(5, 13); c = ganz(1, 4); q = ganz(2, 5); a = c * q; } while (a >= n || ggT(a, n) !== 1 || ggT(c, n) !== 1);
      const frage = 'Dividiere: ' + BR(a, n) + ' : ' + BR(c, n);
      const warum = 'Gleicher Nenner → Zähler durch Zähler: ' + a + ' : ' + c + ' = <b>' + q + '</b>. ' + BR(c, n) + ' passt ' + q + '-mal in ' + BR(a, n) + '.';
      if (b === 0) return W(frage, q, [BT(q, n), BT(a * c, n * n), BT(c, a)], warum);
      return T(frage, String(q), warum, { consigne: ['Dividiere die Brüche.'] });
    } },
    ganzes: { t: 'Vom Teil zum Ganzen', gen: (b) => {
      const n = zufall([3, 4, 5, 6, 8, 10]), z = zaehler(n, 2), m = ganz(2, 12), ganzes = n * m, teil = z * m;
      const frage = BR(z, n) + ' einer Zahl sind ' + B(teil) + '. Wie heißt die Zahl?';
      const warum = z + ' Teile sind ' + teil + ' → 1 Teil ist ' + teil + ' : ' + z + ' = ' + m + '. Das Ganze hat ' + n + ' Teile: ' + m + ' · ' + n + ' = <b>' + ganzes + '</b>. Probe: ' + BR(z, n) + ' von ' + ganzes + ' = ' + teil + ' ✓';
      if (b === 0) return W(frage, ganzes, [m, teil * n, (teil * z) % n === 0 ? (teil * z) / n : teil + m, ganzes + m], warum);
      return T(frage, String(ganzes), warum, { consigne: ['Berechne das Ganze.'] });
    } },
  },
  test: () => [['von', 2], ['groesse', 2], ['mal', 1], ['geteilt', 1], ['ganzes', 2]],
};

// ---------- Etappe 5: Bruch, Dezimalzahl, Prozent ----------
const ABBRECHEND = [];   // gekürzte Brüche mit endlicher Dezimalzahl
for (const n of [2, 4, 5, 8, 10, 20, 25, 50]) for (let z = 1; z < n; z++) if (ggT(z, n) === 1 && (n !== 50 || z < 10)) ABBRECHEND.push([z, n]);
const PROZ = [2, 4, 5, 8, 10, 12, 15, 20, 24, 25, 30, 35, 36, 40, 44, 45, 48, 50, 55, 60, 64, 65, 70, 72, 75, 80, 84, 85, 90, 95, 96];
const prozent = (z, n) => Math.round((z * 100000) / n) / 1000;   // 3/8 → 37,5
const aufDez = (z, n) => (100 % n === 0 ? BR(z, n) + ' = ' + BR((z * 100) / n, 100) + ' = ' : z + ' : ' + n + ' = ');
const aufProz = (z, n) => (100 % n === 0 ? BR(z, n) + ' = ' + BR((z * 100) / n, 100) + ' = ' : z + ' : ' + n + ' = ' + zahl(z / n) + ' = ');
const ANTEIL = [
  (t, g) => 'Bei einer Umfrage in der Klasse sagen ' + t + ' von ' + g + ' Jugendlichen „ja“.',
  (t, g) => 'Mia wirft ' + g + '-mal auf den Korb und trifft ' + t + '-mal.',
  (t, g) => 'Von ' + g + ' Bussen kommen ' + t + ' pünktlich an.',
  (t, g) => 'In einer Kiste sind ' + g + ' Äpfel. ' + t + ' davon sind rot.',
  (t, g) => 'Ben hat im Test ' + t + ' von ' + g + ' Punkten.',
];
const E5 = {
  id: 'prozent', t: 'Bruch, Dezimalzahl, Prozent', sy: '💯', farbe: '#b48cff', ex: 'Teil 5', punkte: 10,
  imTest: [['Schreib als Dezimalzahl und in Prozent.'], ['Schreib als vollständig gekürzten Bruch.'], ['Ordne von klein nach groß.']],
  regeln: [
    { t: 'Bruch → Dezimalzahl', kurz: 'Zähler : Nenner – oder auf 10, 100, 1.000 erweitern: 3/4 = 75/100 = 0,75.',
      html: () => lead('Ein Bruch ist eine Division: Zähler geteilt durch Nenner. Oft geht es schneller, wenn du auf 10, 100 oder 1.000 <b>erweiterst</b>.') +
        SO(['Kann der Nenner zu 10, 100 oder 1.000 werden? (4 · 25 = 100, 5 · 2 = 10, 8 · 125 = 1.000)', 'Erweitere: Zähler und Nenner mal diese Zahl.', 'Schreib als Dezimalzahl: Nenner 100 → zwei Stellen nach dem Komma.']) +
        BSP(BR(3, 4), ['4 · 25 = 100 → mal 25', 'Zähler: 3 · 25 = 75 → ' + BR(75, 100), '→ <b>0,75</b>']) +
        regeln([BR(2, 5) + ' = ' + BR(4, 10) + ' = <b>0,4</b>', BR(3, 8) + ' = 3 : 8 = <b>0,375</b>']) +
        achtung(BR(3, 4) + ' ist <b>nicht</b> 0,34! Zähler und Nenner hintereinander schreiben ist falsch.') +
        soTest('Schreib als Dezimalzahl und in Prozent.', '', BR(3, 20), BR(15, 100) + ' = <b>0,15</b>'),
      aufgaben: ['bruchDez', 'bruchDez'] },
    { t: 'Dezimalzahl ↔ Prozent', kurz: 'Prozent heißt „von hundert“. Dezimalzahl → Prozent: <b>mal 100</b> (0,75 = 75 %). Prozent → Dezimalzahl: <b>durch 100</b> (8 % = 0,08).',
      html: () => lead('<b>Prozent</b> heißt „von hundert“: 35 % sind 35 von 100 Kästchen.') +
        '<div class="pt-reihe">' + hunderter(35) + '</div>' +
        SO(['Dezimalzahl → Prozent: <b>mal 100</b> (Komma 2 Stellen nach rechts).', 'Prozent → Dezimalzahl: <b>durch 100</b> (Komma 2 Stellen nach links).', 'Fehlen Stellen? Mit 0 auffüllen.']) +
        BSP('0,4 und 8 %', ['0,4 = 0,40 → mal 100 → <b>40 %</b>', '8 % → 8 : 100 → <b>0,08</b>']) +
        achtung('0,08 ist <b>8 %</b>, nicht 80 %. Und 0,7 ist 70 %, nicht 7 %.') +
        soTest('Schreib als Dezimalzahl und in Prozent.', '', '0,75', '0,75 · 100 = <b>75 %</b>'),
      aufgaben: ['dezProz', 'dezProz'] },
    { t: 'Prozent ↔ Bruch', kurz: 'Prozent → Bruch: über 100 schreiben und kürzen: 40 % = 40/100 = 2/5. Bruch → Prozent: auf 100 erweitern.',
      html: () => lead('Prozent ist ein Bruch mit dem Nenner 100.') +
        SO(['Prozent → Bruch: Schreib die Zahl über 100: 40 % = ' + BR(40, 100) + '.', 'Kürze vollständig (mit dem ggT).', 'Bruch → Prozent: Erweitere auf den Nenner 100. Der Zähler ist die Prozentzahl.']) +
        BSP('40 % als Bruch', [BR(40, 100), 'ggT(40; 100) = 20 → 40 : 20 = 2, 100 : 20 = 5', '→ <b>' + BR(2, 5) + '</b>']) +
        regeln([BR(3, 5) + ' = ' + BR(60, 100) + ' = <b>60 %</b>']) +
        achtung('50 % ist <b>nicht</b> ' + BR(1, 50) + '. 50 % = ' + BR(50, 100) + ' = ' + BR(1, 2) + '.') +
        soTest('Schreib als vollständig gekürzten Bruch.', '', '64 %', BR(64, 100) + ' = <b>16/25</b>'),
      aufgaben: ['prozBruch', 'bruchProz'] },
    { t: 'Wichtige Paare – und vergleichen', kurz: '1/2 = 0,5 = 50 % · 1/4 = 0,25 = 25 % · 3/4 = 0,75 = 75 % · 1/5 = 0,2 = 20 % · 1/10 = 0,1 = 10 %. Zum Vergleichen alles in Prozent schreiben.',
      html: () => lead('Diese Paare kannst du auswendig. Zum Vergleichen schreibst du alle Zahlen in die gleiche Form – am besten in <b>Prozent</b>.') +
        tabelle(['Bruch', '1/2', '1/4', '3/4', '1/5', '1/10', '1/8'], [['Dezimalzahl', '0,5', '0,25', '0,75', '0,2', '0,1', '0,125'], ['Prozent', '50 %', '25 %', '75 %', '20 %', '10 %', '12,5 %']]) +
        SO(['Schreib jede Zahl in Prozent.', 'Ordne die Prozentzahlen.', 'Schreib die Zahlen wieder in ihrer alten Form in dieser Reihenfolge.']) +
        BSP('Ordne: ' + BR(2, 5) + '; 0,45; 38 %', [BR(2, 5) + ' = 40 % · 0,45 = 45 % · 38 %', '38 % &lt; 40 % &lt; 45 %', '→ <b>38 % &lt; ' + BR(2, 5) + ' &lt; 0,45</b>']) +
        regeln(['Anteil: 18 von 24 = ' + BR(18, 24) + ' = ' + BR(3, 4) + ' = 0,75 = <b>75 %</b>']) +
        achtung('0,5 ist größer als 0,45 – mehr Ziffern heißt nicht größer. 0,5 = 0,50.') +
        soTest('Ordne von klein nach groß.', '', '0,1 · 50 % · ' + BR(2, 5) + ' · 0,28', '<b>0,1 &lt; 0,28 &lt; 2/5 &lt; 50 %</b>'),
      aufgaben: ['ordnen', 'anteil'] },
  ],
  karten: {
    bruchDez: { t: 'Bruch → Dezimalzahl', gen: (b) => {
      const [z, n] = zufall(ABBRECHEND), d = z / n;
      const warum = aufDez(z, n) + '<b>' + zahl(d) + '</b>.';
      const frage = 'Schreib als Dezimalzahl: ' + BR(z, n);
      if (b === 0) return W(frage, zahl(d), [zahl(Number('0.' + z + n)), zahl(Math.round((n / z) * 100) / 100), zahl(d / 10), zahl(d * 10)], warum);
      return T(frage, zahl(d), warum, { consigne: ['Schreib als Dezimalzahl.'] });
    } },
    dezProz: { t: 'Dezimalzahl ↔ Prozent', gen: (b) => {
      const p = zufall([5, 8, 12, 15, 25, 30, 35, 40, 45, 60, 64, 70, 75, 80, 90, 3, 99, 12.5, 7.5, 120]), d = p / 100;
      if (Math.random() < 0.6) {
        const warum = 'Dezimalzahl → Prozent: mal 100 (Komma zwei Stellen nach rechts): ' + zahl(d) + ' · 100 = <b>' + zahl(p) + ' %</b>.';
        const frage = 'Schreib in Prozent: ' + B(zahl(d));
        if (b === 0) return W(frage, zahl(p) + ' %', [zahl(p / 10) + ' %', zahl(p * 10) + ' %', zahl(d) + ' %'], warum);
        return T(frage, zahl(p), warum, { nach: '%', consigne: ['Schreib in Prozent.'] });
      }
      const warum = 'Prozent → Dezimalzahl: durch 100 (Komma zwei Stellen nach links): ' + zahl(p) + ' % = ' + zahl(p) + ' : 100 = <b>' + zahl(d) + '</b>.';
      const frage = 'Schreib als Dezimalzahl: ' + B(zahl(p) + ' %');
      if (b === 0) return W(frage, zahl(d), [zahl(p / 10), zahl(p / 1000), zahl(p)], warum);
      return T(frage, zahl(d), warum, { consigne: ['Schreib als Dezimalzahl.'] });
    } },
    prozBruch: { t: 'Prozent → Bruch', gen: (b) => {
      const p = zufall(PROZ), [z, n] = kuerze(p, 100), g = p / z, h = teilerVon(g).filter((x) => x > 1 && x < g);
      const warum = p + ' % = ' + BR(p, 100) + ' → ggT(' + p + '; 100) = ' + g + ' → gekürzt: <b>' + BT(z, n) + '</b>.';
      const frage = 'Schreib als vollständig gekürzten Bruch: ' + B(p + ' %');
      if (b === 0) return W(frage, BT(z, n), waehle([BT(p, 100), h.length ? BT(p / h[0], 100 / h[0]) : BT(z, 100)], [BT(1, p), BT(z, 100)]), warum);
      return TB(frage + '<br><small>Schreib den Bruch so: 3/4</small>', z, n, warum, { consigne: ['Schreib als vollständig gekürzten Bruch.'] });
    } },
    bruchProz: { t: 'Bruch → Prozent', gen: (b) => {
      const [z, n] = zufall(ABBRECHEND.filter(([, q]) => q <= 25)), p = prozent(z, n);
      const warum = aufProz(z, n) + '<b>' + zahl(p) + ' %</b>.';
      const frage = 'Wie viel Prozent sind ' + BR(z, n) + '?';
      if (b === 0) return W(frage, zahl(p) + ' %', [Number(String(z) + n) < 100 ? Number(String(z) + n) : z * 10, z * n, prozent(1, n), Math.round((p / 10) * 100) / 100, z / n, 100 - p].filter((x) => x !== p).map((x) => zahl(x) + ' %'), warum);
      return T(frage, zahl(p), warum, { nach: '%', consigne: ['Schreib in Prozent.'] });
    } },
    ordnen: { t: 'Ordnen: Bruch, Dezimalzahl, Prozent', gen: (b) => {
      const [z, n] = zufall(ABBRECHEND.filter(([, q]) => q <= 20)), pf = prozent(z, n), werte = [[pf, BT(z, n)]];
      while (werte.length < 4) {
        let p = Math.round(pf + zufall([-1, 1]) * ganz(2, 15)); if (Math.random() < 0.3) p = ganz(1, 9) * 10;
        if (p <= 0 || p >= 100 || werte.some((w) => Math.abs(w[0] - p) < 1)) continue;
        werte.push([p, werte.length === 3 ? p + ' %' : zahl(p / 100)]);
      }
      const auf = werte.slice().sort((x, y) => x[0] - y[0]), texte = auf.map((w) => w[1]);
      const warum = 'In Prozent: ' + werte.map((w) => w[1] + (w[1].includes('%') ? '' : ' = ' + zahl(w[0]) + ' %')).join(' · ') + ' → <b>' + texte.join(' &lt; ') + '</b>';
      if (b === 0) return W('Welche Zahl ist am <b>größten</b>?', texte[3], [], warum, { optionen: mischen(texte) });
      if (b === 1) return W('Welche Zahl ist am <b>kleinsten</b>?', texte[0], [], warum, { optionen: mischen(texte) });
      return { typ: 'kacheln', frage: 'Ordne von <b>klein</b> nach <b>groß</b>.', kacheln: mischen(texte), folge: texte, warum, consigne: ['Ordne von klein nach groß.'] };
    } },
    anteil: { t: 'Anteile in Prozent', gen: (b) => {
      const [g, schritt] = zufall([[20, 1], [25, 1], [50, 1], [40, 2], [8, 1], [24, 3], [10, 1], [200, 10]]);
      let t; do { t = ganz(2, g - 1); } while (t % schritt !== 0);
      const [z, n] = kuerze(t, g), p = prozent(t, g), text = zufall(ANTEIL)(t, g);
      const warum = 'Anteil = ' + BR(t, g) + (z !== t ? ' = ' + BR(z, n) : '') + ' = ' + zahl(z / n) + ' = <b>' + zahl(p) + ' %</b>.';
      if (Math.random() < 0.6 || b === 0) {
        if (b === 0) return W(text + ' Wie viel Prozent sind das?', zahl(p) + ' %', [t, prozent(g - t, g), Math.round(p / 10 * 100) / 100, t / g].filter((x) => x !== p).map((x) => zahl(x) + ' %'), warum);
        return T(text + ' Wie viel Prozent sind das?', zahl(p), warum, { nach: '%', consigne: ['Berechne den Anteil in Prozent.'] });
      }
      return TB(text + ' Welcher Anteil ist das? Schreib einen vollständig gekürzten Bruch.<br><small>Schreib den Bruch so: 3/4</small>', z, n, warum, { consigne: ['Schreib den Anteil als Bruch.'] });
    } },
  },
  test: () => [['bruchDez', 2], ['dezProz', 1], ['prozBruch', 2], ['bruchProz', 2], ['ordnen', 1], ['anteil', 2]],
  spiel: { t: 'Prozent-Blitz', sy: '💯', was: 'Bruch, Dezimalzahl oder Prozent? Tipp schnell, was gleich viel ist.', karten: ['bruchDez', 'dezProz', 'bruchProz', 'prozBruch'] },
};

// ---------- Etappe 6: Dreiecke ----------
const GRAD = '°';
const MOEGLICH = [
  ['Kann ein Dreieck zwei rechte Winkel haben?', 'Nein', '90° + 90° = 180°. Für den dritten Winkel bliebe 0° – die Schenkel laufen parallel und treffen sich nie.'],
  ['Kann ein Dreieck einen rechten und einen stumpfen Winkel haben?', 'Nein', '90° und ein Winkel über 90° sind zusammen schon mehr als 180°.'],
  ['Kann ein Dreieck drei spitze Winkel haben?', 'Ja', 'Zum Beispiel 60°, 60° und 60° oder 50°, 60° und 70°.'],
  ['Kann ein Dreieck zwei stumpfe Winkel haben?', 'Nein', 'Zwei stumpfe Winkel sind zusammen schon mehr als 180°.'],
  ['Hat jedes Dreieck mindestens zwei spitze Winkel?', 'Ja', 'Die drei Winkel ergeben 180°. Höchstens ein Winkel kann 90° oder größer sein.'],
  ['Kann ein gleichseitiges Dreieck einen rechten Winkel haben?', 'Nein', 'Im gleichseitigen Dreieck ist jeder Winkel 180° : 3 = 60°.'],
];
const LINIE_DEF = [
  ['Sie geht von einer Ecke senkrecht auf die gegenüberliegende Seite.', 'Höhe'],
  ['Sie geht durch die Mitte einer Strecke und steht senkrecht auf ihr.', 'Mittelsenkrechte'],
  ['Sie teilt einen Winkel in zwei gleich große Teile.', 'Winkelhalbierende'],
  ['Jeder Punkt auf ihr ist von A und von B gleich weit entfernt.', 'Mittelsenkrechte'],
  ['Im stumpfwinkligen Dreieck liegt sie manchmal außerhalb. Dann verlängerst du die Seite gestrichelt.', 'Höhe'],
  ['Du misst den Winkel, teilst ihn durch 2 und trägst die Hälfte mit dem Geodreieck an.', 'Winkelhalbierende'],
];
const LINIE_WARUM = { 'Höhe': 'Die Linie geht von einer Ecke <b>senkrecht</b> (∟) auf die gegenüberliegende Seite → <b>Höhe</b>.', 'Mittelsenkrechte': 'Die Linie geht durch die <b>Mitte</b> der Seite (zwei gleiche Teile) und steht <b>senkrecht</b> auf ihr → <b>Mittelsenkrechte</b>.', 'Winkelhalbierende': 'Die Linie teilt den Winkel in <b>zwei gleich große</b> Teile → <b>Winkelhalbierende</b>.' };
const FALL_WARUM = { SSS: 'Drei Seiten sind gegeben → <b>SSS</b> (mit dem Zirkel: zwei Kreisbögen).', SWS: 'Zwei Seiten und der Winkel <b>zwischen</b> ihnen → <b>SWS</b>.', WSW: 'Eine Seite und die zwei Winkel <b>an dieser Seite</b> → <b>WSW</b>.' };
const SN = ['a', 'b', 'c'], WN = ['α', 'β', 'γ'], EN = ['A', 'B', 'C'];
// zufällige Angaben für SSS, SWS oder WSW (Seite i liegt gegenüber Ecke i)
function angaben(art) {
  const seiten = [], winkel = [], text = [];
  if (art === 'SSS') { let a, b, c; do { a = ganz(3, 8); b = ganz(3, 8); c = ganz(3, 8); } while (a + b <= c || a + c <= b || b + c <= a); [a, b, c].forEach((x, i) => { seiten[i] = SN[i] + ' = ' + x + ' cm'; }); text.push('c = ' + c + ' cm', 'b = ' + b + ' cm', 'a = ' + a + ' cm'); }
  else if (art === 'SWS') { const i = ganz(0, 2), j = (i + 1) % 3, k = (i + 2) % 3; seiten[j] = SN[j] + ' = ' + ganz(3, 8) + ' cm'; seiten[k] = SN[k] + ' = ' + ganz(3, 8) + ' cm'; winkel[i] = WN[i] + ' = ' + ganz(6, 22) * 5 + GRAD; text.push(seiten[j], seiten[k], winkel[i]); }
  else { const i = ganz(0, 2), j = (i + 1) % 3, k = (i + 2) % 3; seiten[i] = SN[i] + ' = ' + ganz(4, 8) + ' cm'; winkel[j] = WN[j] + ' = ' + ganz(6, 16) * 5 + GRAD; winkel[k] = WN[k] + ' = ' + ganz(6, 16) * 5 + GRAD; text.push(seiten[i], winkel[j], winkel[k]); }
  return { seiten, winkel, text: mischen(text) };
}
function schritte(art) {
  if (art === 'SSS') { const c = ganz(5, 8), b = ganz(3, c), a = ganz(Math.max(3, c - b + 1), c); return { k: ['Planfigur zeichnen', 'AB = ' + c + ' cm zeichnen', 'Bogen um A mit ' + b + ' cm', 'Bogen um B mit ' + a + ' cm', 'Schnittpunkt C mit A und B verbinden'], tausch: true, g: 'c = ' + c + ' cm, b = ' + b + ' cm, a = ' + a + ' cm' }; }
  if (art === 'WSW') { const c = ganz(4, 8), al = ganz(6, 14) * 5, be = ganz(6, 14) * 5; return { k: ['Planfigur zeichnen', 'AB = ' + c + ' cm zeichnen', 'α = ' + al + '° bei A antragen', 'β = ' + be + '° bei B antragen', 'Schnittpunkt der Schenkel ist C'], tausch: true, g: 'c = ' + c + ' cm, α = ' + al + '°, β = ' + be + '°' }; }
  const c = ganz(4, 8), al = ganz(6, 22) * 5, b = ganz(3, 7); return { k: ['Planfigur zeichnen', 'AB = ' + c + ' cm zeichnen', 'α = ' + al + '° bei A antragen', 'Auf dem Schenkel ' + b + ' cm abmessen: C', 'C mit B verbinden'], tausch: false, g: 'c = ' + c + ' cm, α = ' + al + '°, b = ' + b + ' cm' };
}
const WIE_C = { SSS: 'mit zwei Kreisbögen (Zirkel)', WSW: 'mit zwei Winkeln (Geodreieck)', SWS: 'mit einem Winkel und einer Länge' };
const E6 = {
  id: 'dreiecke', t: 'Dreiecke konstruieren', sy: '📐', farbe: '#ff8ac6', ex: 'Teil 6', punkte: 12,
  imTest: [['Berechne den fehlenden Winkel.'], ['Gibt es dieses Dreieck? Begründe.'], ['Konstruiere das Dreieck. Zeichne die Höhe.']],
  regeln: [
    { t: 'Die Winkelsumme: 180°', kurz: 'In jedem Dreieck gilt: <b>α + β + γ = 180°</b>. Fehlt ein Winkel: γ = 180° − α − β.',
      html: () => lead('Die drei Winkel in einem Dreieck ergeben zusammen <b>immer 180°</b>. Der Winkel bei A heißt α (Alpha), bei B β (Beta), bei C γ (Gamma).') +
        dreieck(ausWinkeln(50, 60), { winkel: ['α = 50°', 'β = 60°', 'γ = 70°'] }) +
        SO(['Zähl die bekannten Winkel zusammen.', 'Rechne 180° minus diese Summe.', 'Gibt es das Dreieck? Nur wenn für den dritten Winkel mehr als 0° bleibt.']) +
        BSP('α = 50°, β = 60° (Bild)', ['50° + 60° = 110°', 'γ = 180° − 110° = <b>70°</b>', 'Kontrolle: 50° + 60° + 70° = 180° ✓']) +
        regeln(['Gleichseitiges Dreieck: jeder Winkel 180° : 3 = <b>60°</b>']) +
        achtung('180° gilt im Dreieck – im Viereck sind es 360°. Zwei rechte Winkel gibt es in keinem Dreieck (90° + 90° = 180°, für den dritten bleibt 0°).') +
        soTest('Berechne den fehlenden Winkel.', '', 'α = 40°, β = 60°, γ = ?', '180° − 40° − 60° = <b>80°</b>'),
      aufgaben: ['winkel', 'winkel', 'moeglich'] },
    { t: 'Geht das Dreieck? (Seiten)', kurz: 'Die zwei kürzeren Seiten zusammen müssen <b>länger</b> sein als die längste: 3 + 4 > 6 ✓ · 3 + 4 < 8 ✗.',
      html: () => lead('Nicht aus allen drei Längen kann man ein Dreieck bauen.') +
        tabelle(['Seiten', 'Rechnung', 'Dreieck?'], [['3 cm, 4 cm, 6 cm', '3 + 4 = 7 &gt; 6', '<b>ja</b>'], ['3 cm, 4 cm, 8 cm', '3 + 4 = 7 &lt; 8', '<b>nein</b>'], ['2 cm, 3 cm, 5 cm', '2 + 3 = 5 = 5', '<b>nein</b> (alles liegt auf einer Linie)']]) +
        SO(['Such die <b>längste</b> Seite.', 'Zähl die zwei kürzeren Seiten zusammen.', 'Ist die Summe <b>größer</b> als die längste Seite? → ja. Gleich oder kleiner → nein.']) +
        BSP('12 cm, 6 cm, 4 cm', ['längste Seite: 12 cm', '6 + 4 = 10', '10 &lt; 12 → <b>nein</b>, die Kreisbögen treffen sich nicht']) +
        achtung('Genau gleich reicht nicht: 2 + 3 = 5 → <b>kein</b> Dreieck.') +
        soTest('Gibt es dieses Dreieck? Begründe.', '', '2 cm, 3 cm und 6 cm', '2 + 3 = 5 &lt; 6 → <b>nein</b>'),
      aufgaben: ['ungleich', 'ungleich'] },
    { t: 'Planfigur und die drei Fälle SSS, SWS, WSW', kurz: 'Zuerst die <b>Planfigur</b>. SSS: drei Seiten. SWS: zwei Seiten und der Winkel dazwischen. WSW: eine Seite und die zwei Winkel an ihr.',
      html: () => lead('Bevor du konstruierst, zeichnest du eine <b>Planfigur</b>: eine Skizze aus der Hand mit allen Maßen. Dann erkennst du den Fall.') +
        '<div class="pt-reihe">' + ['SSS', 'SWS', 'WSW'].map((f) => { const g = f === 'SSS' ? { seiten: ['a = 4 cm', 'b = 5 cm', 'c = 6 cm'] } : f === 'SWS' ? { seiten: [null, 'b = 4 cm', 'c = 5 cm'], winkel: ['α = 60°'] } : { seiten: [null, null, 'c = 6 cm'], winkel: ['α = 50°', 'β = 70°'] }; return '<figure>' + dreieck(ausWinkeln(60, 55, 300, 200), { ...g, w: 300, h: 200 }) + '<figcaption>' + f + '</figcaption></figure>'; }).join('') + '</div>' +
        SO(['Zeichne die Planfigur und schreib die Maße dazu.', 'Zähl: Wie viele Seiten (S), wie viele Winkel (W)?', '3 Seiten → <b>SSS</b>. 2 Seiten + der Winkel <b>dazwischen</b> → <b>SWS</b>. 1 Seite + die 2 Winkel <b>an ihr</b> → <b>WSW</b>.']) +
        BSP('c = 7 cm, α = 60°, β = 35°', ['eine Seite (c) und zwei Winkel', 'α liegt bei A, β bei B – beide an der Seite c = AB', '→ <b>WSW</b>']) +
        achtung('Bei SWS liegt der Winkel <b>zwischen</b> den zwei Seiten. Bei WSW liegen beide Winkel <b>an</b> der gegebenen Seite.') +
        soTest('Konstruiere das Dreieck. Zeichne die Höhe.', '', 'a = 4 cm, b = 5 cm, c = 6 cm: Welcher Fall?', '<b>SSS</b> (drei Seiten)'),
      aufgaben: ['fall', 'fall'] },
    { t: 'Konstruieren Schritt für Schritt', kurz: 'Immer zuerst die Seite c zeichnen. SSS: zwei Kreisbögen. SWS: Winkel antragen, Seite abmessen. WSW: beide Winkel antragen.',
      html: () => lead('Jetzt konstruierst du genau – mit Lineal, Geodreieck und Zirkel. Du beginnst immer mit einer Seite, meist c = AB.') +
        SO(['Zeichne die Seite c = AB.', '<b>SSS</b>: Kreisbogen um A mit b, Kreisbogen um B mit a → Schnittpunkt C.', '<b>SWS</b>: α bei A antragen, auf dem Schenkel b abmessen → C.', '<b>WSW</b>: α bei A und β bei B antragen → die Schenkel schneiden sich in C.']) +
        BSP('WSW: c = 7 cm, α = 60°, β = 35°', ['Planfigur zeichnen', 'AB = 7 cm zeichnen', 'α = 60° bei A antragen, β = 35° bei B antragen', 'Schnittpunkt der Schenkel ist <b>C</b>']) +
        achtung('Beim Zirkel stellst du die Länge der <b>anderen</b> Seite ein: um A kommt der Bogen mit b, um B der Bogen mit a.') +
        soTest('Konstruiere das Dreieck. Zeichne die Höhe.', '', 'SSS: Wie findest du die Ecke C?', 'mit <b>zwei Kreisbögen</b> (Zirkel) um A und B'),
      aufgaben: ['schritte', 'schritte'] },
    { t: 'Höhe, Mittelsenkrechte, Winkelhalbierende', kurz: '<b>Höhe</b>: von der Ecke senkrecht auf die Gegenseite. <b>Mittelsenkrechte</b>: durch die Mitte einer Seite, senkrecht. <b>Winkelhalbierende</b>: teilt den Winkel in zwei gleiche Teile.',
      html: () => { const E = ausWinkeln(62, 48, 260, 180, 40, 30); return lead('Drei besondere Linien im Dreieck – du zeichnest sie mit dem Geodreieck:') +
        '<div class="pt-reihe">' + ['Höhe', 'Mittelsenkrechte', 'Winkelhalbierende'].map((a) => '<figure>' + dreieck(E, { extra: hilfslinie(E, a), w: 260, h: 180 }) + '<figcaption>' + a + '</figcaption></figure>').join('') + '</div>' +
        SO(['<b>Höhe</b> h<sub>c</sub>: Mittellinie des Geodreiecks auf die Seite c, Kante durch C → senkrecht von C auf c.', '<b>Mittelsenkrechte</b>: Mitte der Seite messen, dort senkrecht zeichnen.', '<b>Winkelhalbierende</b>: Winkel messen, durch 2 teilen, den halben Winkel antragen.']) +
        BSP('zwei Rechnungen', ['Mittelsenkrechte von AB = 8 cm → Mitte bei <b>4 cm</b>', 'Winkelhalbierende von α = 70° → zweimal <b>35°</b>', 'Jeder Punkt auf der Mittelsenkrechten ist von A und B <b>gleich weit</b> weg.']) +
        achtung('Im <b>stumpfwinkligen</b> Dreieck liegt eine Höhe außerhalb: Verlängere die Seite gestrichelt.') +
        soTest('Konstruiere das Dreieck. Zeichne die Höhe.', '', 'Ein Winkel ist 74°. Wie groß ist jeder Teil nach der Winkelhalbierenden?', '74° : 2 = <b>37°</b>'); },
      aufgaben: ['linie', 'mass'] },
  ],
  karten: {
    winkel: { t: 'Fehlender Winkel', gen: (b) => {
      const art = zufall(['zwei', 'zwei', 'zwei', 'gleichschenklig', 'recht', 'gleichseitig']);
      let frage, r, falsch, warum, bild;
      if (art === 'zwei') {
        let al, be; do { al = ganz(25, 100); be = ganz(25, 150 - al); } while (al + be < 80); r = 180 - al - be;
        bild = dreieck(ausWinkeln(al, be), { winkel: ['α = ' + al + '°', 'β = ' + be + '°', 'γ = ?'] });
        frage = 'α = ' + al + '° und β = ' + be + '°. Wie groß ist <b>γ</b>?'; warum = 'γ = 180° − ' + al + '° − ' + be + '° = <b>' + r + '°</b>.'; falsch = [360 - al - be, al + be, 180 - al];
      } else if (art === 'gleichschenklig') {
        if (Math.random() < 0.5) { const ga = ganz(20, 50) * 2; r = (180 - ga) / 2; bild = dreieck(ausWinkeln(r, r), { winkel: ['α = ?', 'β', 'γ = ' + ga + '°'], gleich: [0, 1] }); frage = 'Das Dreieck ist gleichschenklig (a = b). γ = ' + ga + '°. Wie groß ist <b>α</b>?'; warum = 'Die Basiswinkel sind gleich: α = β. α = (180° − ' + ga + '°) : 2 = ' + (180 - ga) + '° : 2 = <b>' + r + '°</b>.'; falsch = [180 - ga, ga, (360 - ga) / 2]; }
        else { const al = ganz(40, 70); r = 180 - 2 * al; bild = dreieck(ausWinkeln(al, al), { winkel: ['α = ' + al + '°', 'β', 'γ = ?'], gleich: [0, 1] }); frage = 'Das Dreieck ist gleichschenklig (a = b). α = ' + al + '°. Wie groß ist <b>γ</b>?'; warum = 'Die Basiswinkel sind gleich: β = α = ' + al + '°. γ = 180° − ' + al + '° − ' + al + '° = <b>' + r + '°</b>.'; falsch = [180 - al, 2 * al, 90 - al]; }
      } else if (art === 'recht') {
        const al = ganz(15, 75); r = 90 - al; bild = dreieck(ausWinkeln(al, 90 - al), { winkel: ['α = ' + al + '°', 'β = ?', 'γ'], recht: 2 });
        frage = 'Das Dreieck hat bei C einen rechten Winkel. α = ' + al + '°. Wie groß ist <b>β</b>?'; warum = 'γ = 90°. β = 180° − 90° − ' + al + '° = <b>' + r + '°</b>.'; falsch = [180 - al, 90 + al, al, 90];
      } else { r = 60; frage = 'Ein Dreieck ist <b>gleichseitig</b>. Wie groß ist jeder Winkel?'; warum = 'Alle drei Winkel sind gleich: 180° : 3 = <b>60°</b>.'; falsch = [90, 45, 180]; }
      if (b === 0) return W(frage, r + GRAD, falsch.filter((x) => x > 0 && x !== r).map((x) => x + GRAD), warum, bild ? { bild } : {});
      return T(frage, String(r), warum, { nach: GRAD, consigne: ['Berechne den fehlenden Winkel.'], ...(bild ? { bild } : {}) });
    } },
    moeglich: { t: 'Gibt es das Dreieck? (Winkel)', gen: (b) => {
      if (b >= 2 && Math.random() < 0.5) { const [f, r, w] = zufall(MOEGLICH); return W(f, r, [], w, { optionen: ['Ja', 'Nein'] }); }
      const ja = Math.random() < 0.5, al = ganz(20, 120), s = ja ? ganz(Math.max(al + 10, 100), 170) : zufall([180, ganz(181, 230)]), be = s - al;
      const warum = 'α + β = ' + al + '° + ' + be + '° = ' + s + '°. ' + (ja ? 'Das ist weniger als 180°. Für γ bleiben ' + (180 - s) + '° → <b>Ja</b>.' : (s === 180 ? 'Das sind schon 180° – für γ bliebe 0°' : 'Das ist schon mehr als 180°') + ' → <b>Nein</b>, die Schenkel treffen sich nicht.');
      return W('Gibt es ein Dreieck mit <b>α = ' + al + '°</b> und <b>β = ' + be + '°</b>?', ja ? 'Ja' : 'Nein', [], warum, { optionen: ['Ja', 'Nein'] });
    } },
    ungleich: { t: 'Gibt es das Dreieck? (Seiten)', gen: (b) => {
      if (b < 2) {
        const x = ganz(2, 9), y = ganz(2, 9), ja = Math.random() < 0.5, l = ja ? ganz(Math.max(x, y), x + y - 1) : x + y + zufall([0, 1, 2, 3, 4]), s = [x, y, l].sort((p, q) => p - q), ok = s[0] + s[1] > s[2];
        const sum = s[0] + s[1], warum = 'Die zwei kürzeren Seiten: ' + s[0] + ' + ' + s[1] + ' = ' + sum + ' cm. Die längste: ' + s[2] + ' cm. ' + (ok ? sum + ' &gt; ' + s[2] + ' → <b>Ja</b>, das Dreieck gibt es.' : sum + (sum === s[2] ? ' = ' : ' &lt; ') + s[2] + ' → <b>Nein</b>, die Kreisbögen treffen sich nicht' + (sum === s[2] ? ' (alles liegt auf einer Linie)' : '') + '.');
        return W('Gibt es ein Dreieck mit den Seiten <b>' + mischen(s).join(' cm, ') + ' cm</b>?', ok ? 'Ja' : 'Nein', [], warum, { optionen: ['Ja', 'Nein'] });
      }
      let x, y; do { x = ganz(3, 10); y = ganz(2, 9); } while (Math.abs(x - y) < 2);
      const d = Math.abs(x - y), s = x + y, v = ganz(d + 1, s - 1);
      return W('Zwei Seiten eines Dreiecks sind <b>' + x + ' cm</b> und <b>' + y + ' cm</b> lang. Welche Länge kann die dritte Seite haben?', v + ' cm', [s, s + 1, s + 3, d, d - 1].filter((z) => z > 0).map((z) => z + ' cm'), 'Die dritte Seite muss kürzer sein als ' + x + ' + ' + y + ' = ' + s + ' cm und länger als ' + Math.max(x, y) + ' − ' + Math.min(x, y) + ' = ' + d + ' cm. Nur <b>' + v + ' cm</b> passt.');
    } },
    fall: { t: 'SSS, SWS oder WSW?', gen: (b) => {
      const art = zufall(['SSS', 'SWS', 'WSW']), g = angaben(art);
      if (b >= 2 && Math.random() < 0.5) return W('Gegeben sind: <b>' + g.text.join(', ') + '</b>. Welcher Fall ist das?', art, [], FALL_WARUM[art] + ' (α liegt bei A, β bei B, γ bei C; die Seite a liegt gegenüber von A.)', { optionen: ['SSS', 'SWS', 'WSW'] });
      return W('Schau die Planfigur an. Welche Angaben sind gegeben?', art, [], FALL_WARUM[art], { optionen: ['SSS', 'SWS', 'WSW'], bild: dreieck(ausWinkeln(ganz(52, 70), ganz(45, 62)), { seiten: g.seiten, winkel: g.winkel }) });
    } },
    schritte: { t: 'Schritte der Konstruktion', gen: (b) => {
      const art = zufall(['SSS', 'SWS', 'WSW']);
      if (b < 2) return W('Konstruktion <b>' + art + '</b>: Wie findest du die dritte Ecke C?', WIE_C[art], [], art === 'SSS' ? 'SSS: Kreisbogen um A und Kreisbogen um B – der Schnittpunkt ist <b>C</b>.' : art === 'WSW' ? 'WSW: an beiden Enden der Seite einen Winkel antragen – wo sich die Schenkel schneiden, liegt <b>C</b>.' : 'SWS: den Winkel antragen und auf dem Schenkel die zweite Seite abmessen – dort liegt <b>C</b>.', { optionen: [WIE_C.SSS, WIE_C.WSW, WIE_C.SWS] });
      const S = schritte(art), k = S.k, ls = [k.join(' ')];
      if (S.tausch) ls.push([k[0], k[1], k[3], k[2], k[4]].join(' '));
      return { typ: 'kacheln', frage: 'Konstruiere das Dreieck (' + art + '): <b>' + S.g + '</b>.<br>Bring die Schritte in die richtige Reihenfolge.', kacheln: mischen(k), folge: k, loesungen: ls, warum: k.map((x, i) => (i + 1) + '. ' + x).join(' · ') + (S.tausch ? ' (Schritt 3 und 4 darfst du tauschen.)' : ''), consigne: ['Beschreibe die Konstruktion.'] };
    } },
    linie: { t: 'Höhe, Mittelsenkrechte, Winkelhalbierende', gen: (b) => {
      if (b >= 2 && Math.random() < 0.4) { const [d, r] = zufall(LINIE_DEF); return W('„' + d + '“ – Welche Linie ist das?', r, [], LINIE_WARUM[r], { optionen: ['Höhe', 'Mittelsenkrechte', 'Winkelhalbierende'] }); }
      const art = zufall(['Höhe', 'Mittelsenkrechte', 'Winkelhalbierende']);
      let al, be; do { al = ganz(45, 75); be = ganz(35, 65); } while (Math.abs(al - be) < 12);
      if (art === 'Höhe' && Math.random() < 0.4) { al = ganz(25, 35); be = ganz(100, 118); }
      const E = ausWinkeln(al, be);
      return W('Welche Linie ist rot eingezeichnet?', art, [], LINIE_WARUM[art], { optionen: ['Höhe', 'Mittelsenkrechte', 'Winkelhalbierende'], bild: dreieck(E, { extra: hilfslinie(E, art) }) });
    } },
    mass: { t: 'Rechnen mit den Linien', gen: (b) => {
      const art = zufall(['halb', 'mittel', 'mitte', 'hoehe']);
      let frage, r, e, warum, falsch;
      if (art === 'halb') { const a = 2 * ganz(15, 70); frage = 'Ein Winkel ist <b>' + a + '°</b> groß. Du zeichnest die Winkelhalbierende. Wie groß ist jeder Teil?'; r = a / 2; e = GRAD; warum = a + '° : 2 = <b>' + r + '°</b>.'; falsch = [a, 2 * a, 90 - a / 2]; }
      else if (art === 'mittel') { const d = ganz(25, 80) / 10; frage = 'Der Punkt P liegt auf der Mittelsenkrechten von AB. P ist <b>' + zahl(d) + ' cm</b> von A entfernt. Wie weit ist P von B entfernt?'; r = d; e = 'cm'; warum = 'Jeder Punkt auf der Mittelsenkrechten ist von A und B gleich weit weg → <b>' + zahl(d) + ' cm</b>.'; falsch = [2 * d, d / 2, d + 1]; }
      else if (art === 'mitte') { const l = ganz(8, 25) / 2; frage = 'Die Strecke AB ist <b>' + zahl(l) + ' cm</b> lang. Wie weit von A entfernt liegt ihre Mitte?'; r = l / 2; e = 'cm'; warum = zahl(l) + ' cm : 2 = <b>' + zahl(r) + ' cm</b>. Dort zeichnest du die Mittelsenkrechte.'; falsch = [l, 2 * l, l - 1]; }
      else { frage = 'Welchen Winkel bilden die <b>Höhe</b> und die Seite, auf der sie steht?'; r = 90; e = GRAD; warum = 'Die Höhe steht <b>senkrecht</b> auf der Seite: <b>90°</b> (rechter Winkel ∟).'; falsch = [180, 45, 60]; }
      const fz = (x) => zahl(x) + (e === GRAD ? GRAD : ' ' + e);
      if (b === 0) return W(frage, fz(r), falsch.filter((x) => x > 0 && x !== r).map(fz), warum);
      return T(frage, zahl(r), warum, { nach: e, consigne: ['Berechne.'] });
    } },
  },
  test: () => [['winkel', 2], ['winkel', 1], ['moeglich', 1], ['ungleich', 2], ['fall', 2], ['schritte', 2], ['linie', 1], ['mass', 1]],
};

export default {
  code: 'TEST-MA8', fach: 'ma', nr: 8, titel: 'Teiler, Potenzen, Brüche, Dreiecke', thema: 'Teiler, kgV und ggT, Potenzen und Wurzeln, Brüche, Bruch – Dezimalzahl – Prozent, Dreiecke konstruieren', a1: '#6D3FC0', a2: '#A07BE6', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Mütze „Potenz“', { art: 'kopf', sy: '🧶', wert: 'muetze', farbe: '#6D3FC0' }],
};
