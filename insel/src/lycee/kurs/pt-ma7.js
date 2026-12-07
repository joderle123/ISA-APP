// Prüfungs-Training Mathe · Modul 7 „Gleichungen, Geld und Volumen“ (Inhalte: Mathe-Programm M7, tools/hefte/daten/mathe-programm.json, Modulheft mathe-m7.mjs)
// 6 Etappen = 6 Teile des Tests, zusammen 60 Punkte. Jede Karte erzeugt neue Zahlen; Stufe 0 = antippen, ab Stufe 1/2 = selbst rechnen.
// Zylinder: immer mit π ≈ 3,14 – so sind alle Ergebnisse genau (höchstens 2 Stellen nach dem Komma). Personen, Preise und Zahlen: ausgedacht.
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
const KL = (n) => (n < 0 ? '(' + Z(n) + ')' : Z(n));
const geld = (x) => zahl(rund(x), 2);
const PI = '<b>π ≈ 3,14</b>';
const FZ = (r, xs, e = '', f = Z) => xs.filter((x) => Number.isFinite(x) && Math.abs(x - r) > 1e-9).map((x) => f(x) + e);
const pm = (a, b) => (Math.random() < 0.5 ? -1 : 1) * ganz(a, b);
// Terme und Gleichungen: Glieder [Zahl, Buchstabe]
function glied(k, v, erstes) {
  const a = Math.abs(k), z = v ? (a === 1 ? v : Z(a) + v) : Z(a);
  return erstes ? (k < 0 ? '−' + z : z) : (k < 0 ? ' − ' : ' + ') + z;
}
const term = (gl) => { const g = gl.filter(([k]) => k !== 0); return g.length ? g.map(([k, v], i) => glied(k, v, i === 0)).join('') : '0'; };
const lin = (k, n) => term([[k, 'x'], [n, '']]);                  // kx + n
const gegen = (n) => (n > 0 ? '| − ' + n : '| + ' + Math.abs(n));  // das Gegenteil von + n

// ---------- SVG-Bilder (weißer Hintergrund, dunkle Schrift) ----------
const DK = '#1d2233', ROT = '#e0507a', BLAU = '#3a6fd8', GRUEN = '#2f8a5a', FUELL = '#dcecff';
const r1 = (v) => Math.round(v * 10) / 10;
const svg = (w, h, inhalt, label) => '<svg viewBox="0 0 ' + r1(w) + ' ' + r1(h) + '" width="' + Math.round(w) + '" class="pt-svg" role="img" aria-label="' + label + '"><rect x="0" y="0" width="' + r1(w) + '" height="' + r1(h) + '" rx="12" fill="#fff"/>' + inhalt + '</svg>';
const tx = (x, y, t, { g = 15, f = DK, a = 'middle', w = 700 } = {}) => '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + g + '" font-weight="' + w + '" text-anchor="' + a + '" fill="' + f + '" paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round">' + t + '</text>';
const li = (x1, y1, x2, y2, f = DK, b = 2, extra = '') => '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + f + '" stroke-width="' + b + '"' + extra + '/>';
const GESTR = ' stroke-dasharray="6 5"';
const flaeche = (pts, fill = FUELL, f = DK, b = 2.5) => '<path d="M' + pts.map(([x, y]) => r1(x) + ' ' + r1(y)).join(' L') + ' Z" fill="' + fill + '" stroke="' + f + '" stroke-width="' + b + '" stroke-linejoin="round"/>';
const rechterW = (x, y, sx, sy, s = 10) => '<path d="M' + r1(x + sx * s) + ' ' + r1(y) + ' L' + r1(x + sx * s) + ' ' + r1(y + sy * s) + ' L' + r1(x) + ' ' + r1(y + sy * s) + '" fill="none" stroke="' + DK + '" stroke-width="1.5"/>';
// Balkenwaage im Gleichgewicht: links und rechts je ein Text
function waage(links, rechts) {
  const schale = (cx, t) => li(cx, 46, cx - 58, 104, DK, 1.5) + li(cx, 46, cx + 58, 104, DK, 1.5) + '<rect x="' + (cx - 62) + '" y="70" width="124" height="34" rx="8" fill="#ffe8a3" stroke="#b08a2e" stroke-width="2"/>' + tx(cx, 93, esc(t), { g: 17, w: 900 }) +
    '<path d="M' + (cx - 66) + ' 104 L' + (cx + 66) + ' 104 L' + (cx + 50) + ' 118 L' + (cx - 50) + ' 118 Z" fill="#c9d0de" stroke="' + DK + '" stroke-width="2"/>';
  const t = '<path d="M180 150 L150 178 L210 178 Z" fill="#c9d0de" stroke="' + DK + '" stroke-width="2"/>' + li(180, 40, 180, 152, DK, 5) + li(70, 40, 290, 40, DK, 6) + '<circle cx="180" cy="40" r="7" fill="' + ROT + '"/>' + schale(70, links) + schale(290, rechts);
  return svg(360, 190, t, 'Waage im Gleichgewicht');
}
// Quader (Schrägbild): a vorne breit, b nach hinten, c hoch
function quaderBild(a, b, c, la, lb, lc) {
  const k = Math.min(200 / (a + 0.4 * b), 140 / (c + 0.35 * b), 24), A = a * k, C = c * k, dx = b * k * 0.4, dy = b * k * 0.3, x0 = 84, y0 = 22 + dy, w = x0 + A + dx + 110, h = y0 + C + 40;
  const F = [[x0, y0 + C], [x0 + A, y0 + C], [x0 + A, y0], [x0, y0]], H = F.map(([x, y]) => [x + dx, y - dy]);
  let t = flaeche([F[3], F[2], H[2], H[3]], '#eaf3ff') + flaeche([F[1], F[2], H[2], H[1]], '#c7dcfb') + flaeche(F, FUELL);
  t += li(H[0][0], H[0][1], H[1][0], H[1][1], DK, 1.5, GESTR) + li(H[0][0], H[0][1], H[3][0], H[3][1], DK, 1.5, GESTR) + li(F[0][0], F[0][1], H[0][0], H[0][1], DK, 1.5, GESTR);
  t += tx(x0 + A / 2, y0 + C + 24, la) + tx(x0 - 8, y0 + C / 2 + 5, lc, { a: 'end' }) + tx((F[1][0] + H[1][0]) / 2 + 10, (F[1][1] + H[1][1]) / 2 + 12, lb, { a: 'start' });
  return svg(w, h, t, 'Quader');
}
// Dreiecksprisma: Dreieck mit Grundseite g und Höhe hd vorne, Länge L nach hinten
function prismaBild(g0, hd, L0, lg, lh, lL) {
  const g = Math.max(g0, hd * 0.9), L = Math.min(L0, Math.max(g, hd) * 1.5);   // Skizze: nicht zu schmal, nicht zu lang
  const k = Math.min(170 / (g + 0.45 * L), 120 / (hd + 0.3 * L), 22), G = g * k, Hh = hd * k, dx = L * k * 0.45, dy = L * k * 0.3, x0 = 40, yb = 24 + dy + Hh, w = x0 + G + dx + 120, h = yb + 40;
  const P = [[x0, yb], [x0 + G, yb], [x0 + G / 2, yb - Hh]], Q = P.map(([x, y]) => [x + dx, y - dy]);
  let t = flaeche([P[2], P[1], Q[1], Q[2]], '#c7dcfb') + flaeche(P, FUELL);
  t += li(P[0][0], P[0][1], Q[0][0], Q[0][1], DK, 1.5, GESTR) + li(Q[0][0], Q[0][1], Q[1][0], Q[1][1], DK, 1.5, GESTR) + li(Q[0][0], Q[0][1], Q[2][0], Q[2][1], DK, 1.5, GESTR);
  t += li(P[2][0], P[2][1], P[2][0], yb, ROT, 2.5, GESTR) + rechterW(P[2][0], yb, 1, -1) + tx(P[2][0] + 7, yb - Hh * 0.35, lh, { a: 'start', f: ROT, g: 14 });
  t += tx(x0 + G / 2, yb + 24, lg) + tx((P[1][0] + Q[1][0]) / 2 + 12, (P[1][1] + Q[1][1]) / 2 + 12, lL, { a: 'start', f: BLAU });
  return svg(w, h, t, 'Dreiecksprisma');
}
// Zylinder mit Radius (art 'r') oder Durchmesser (art 'd') oben und Höhe rechts
function zylinderBild(r, hz, art, lr, lh) {
  const k = Math.min(80 / r, 150 / hz, 20), rx = Math.max(r * k, 28), ry = Math.max(8, rx * 0.28), cx = 40 + rx, y1 = 26 + ry, y2 = y1 + hz * k, w = cx + rx + 110, h = y2 + ry + 22;
  let t = '<path d="M' + r1(cx - rx) + ' ' + r1(y1) + ' L' + r1(cx - rx) + ' ' + r1(y2) + ' A' + r1(rx) + ' ' + r1(ry) + ' 0 0 0 ' + r1(cx + rx) + ' ' + r1(y2) + ' L' + r1(cx + rx) + ' ' + r1(y1) + ' Z" fill="' + FUELL + '" stroke="' + DK + '" stroke-width="2.5"/>';
  t += '<path d="M' + r1(cx - rx) + ' ' + r1(y2) + ' A' + r1(rx) + ' ' + r1(ry) + ' 0 0 1 ' + r1(cx + rx) + ' ' + r1(y2) + '" fill="none" stroke="' + DK + '" stroke-width="1.5"' + GESTR + '/>';
  t += '<ellipse cx="' + r1(cx) + '" cy="' + r1(y1) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '" fill="#eaf3ff" stroke="' + DK + '" stroke-width="2.5"/><circle cx="' + r1(cx) + '" cy="' + r1(y1) + '" r="3" fill="' + DK + '"/>';
  t += (art === 'r' ? li(cx, y1, cx + rx, y1, ROT, 3) : li(cx - rx, y1, cx + rx, y1, ROT, 3)) + tx(art === 'r' ? cx + rx / 2 : cx, y1 - ry - 6, lr, { f: ROT, g: 14 });
  t += li(cx + rx + 14, y1, cx + rx + 14, y2, BLAU, 2) + tx(cx + rx + 20, (y1 + y2) / 2 + 5, lh, { a: 'start', f: BLAU });
  return svg(w, h, t, 'Zylinder');
}

// ---------- Etappe 1: Gleichungen lösen ----------
const OPS = {
  plus: { gl: (a, b) => 'x + ' + a + ' = ' + Z(b), r: (a, b) => b - a, op: (a) => '| − ' + a, mit: (a) => '+ ' + a, rech: (a, b) => Z(b) + ' − ' + a },
  minus: { gl: (a, b) => 'x − ' + a + ' = ' + Z(b), r: (a, b) => b + a, op: (a) => '| + ' + a, mit: (a) => '− ' + a, rech: (a, b) => Z(b) + ' + ' + a },
  mal: { gl: (a, b) => a + 'x = ' + Z(b), r: (a, b) => b / a, op: (a) => '| : ' + a, mit: (a) => '· ' + a, rech: (a, b) => Z(b) + ' : ' + a },
  durch: { gl: (a, b) => 'x : ' + a + ' = ' + Z(b), r: (a, b) => b * a, op: (a) => '| · ' + a, mit: (a) => ': ' + a, rech: (a, b) => Z(b) + ' · ' + a },
};
function einfachGl() {
  const art = zufall(['plus', 'minus', 'mal', 'durch']); let a, x, b;
  if (art === 'plus') { a = ganz(2, 30); x = Math.random() < 0.2 ? -ganz(1, 9) : ganz(2, 40); b = x + a; }
  else if (art === 'minus') { a = ganz(2, 30); x = ganz(2, 40); b = x - a; }
  else if (art === 'mal') { a = ganz(2, 9); x = ganz(2, 12); b = a * x; }
  else { a = ganz(2, 9); b = ganz(2, 12); x = a * b; }
  return { art, a, b, x, O: OPS[art] };
}
function zweiGl(neg = false) {
  const k = ganz(2, 9), x = neg ? -ganz(1, 9) : ganz(1, 12), n = neg ? ganz(2, 20) : pm(2, 20), c = k * x + n;
  return { k, x, n, c, gl: lin(k, n) + ' = ' + Z(c) };
}
const E1 = {
  id: 'gleichungen', t: 'Gleichungen lösen', sy: '⚖️', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 12,
  imTest: [['Löse die Gleichung. Mach die Probe.'], ['Schreib jeden Schritt in eine neue Zeile.']],
  regeln: [
    { t: 'Die Gleichung ist eine Waage', kurz: 'Links und rechts ist gleich viel. Was du links machst, machst du auch rechts. Am Ende steht x allein.',
      html: () => lead('Eine <b>Gleichung</b> ist wie eine Waage im Gleichgewicht: Links und rechts ist gleich viel. Die unbekannte Zahl heißt <b>x</b>.') +
        waage('x + 7', '15') +
        SO(['Schau, was mit x passiert (hier: + 7).', 'Mach auf <b>beiden</b> Seiten das Gegenteil (hier: − 7). So bleibt die Waage gerade.', 'Am Ende steht x allein. <b>Probe</b>: Setz die Lösung für x ein.']) +
        BSP('x + 7 = 15 (Waage im Bild)', ['auf beiden Seiten 7 weg: x = 15 − 7', 'x = <b>8</b>', 'Probe: 8 + 7 = 15 ✓ – die Waage stimmt.']) +
        achtung('Nimm immer auf <b>beiden</b> Seiten gleich viel weg. Sonst kippt die Waage.') +
        soTest('Löse die Gleichung. Mach die Probe.', '', 'x + 12 = 30', 'x = <b>18</b> · Probe: 18 + 12 = 30 ✓'),
      aufgaben: ['umkehr@plusminus', 'probe'] },
    { t: 'Ein Schritt: das Gegenteil rechnen', kurz: 'Rechne das <b>Gegenteil</b> auf beiden Seiten: aus + wird −, aus − wird +, aus · wird :, aus : wird ·.',
      html: () => lead('Schau, was mit x passiert. Dann rechnest du auf beiden Seiten das <b>Gegenteil</b>. Du schreibst es hinter einen Strich: | − 7.') +
        tabelle(['Gleichung', 'mit x passiert', 'Gegenteil', 'Lösung'], [['x + 7 = 15', '+ 7', '| − 7', 'x = 8'], ['x − 3 = 9', '− 3', '| + 3', 'x = 12'], ['4x = 20', '· 4', '| : 4', 'x = 5'], ['x : 4 = 9', ': 4', '| · 4', 'x = 36']]) +
        SO(['Finde die Rechnung mit x: + 7? − 3? · 4? : 4?', 'Schreib das Gegenteil hinter den Strich.', 'Rechne es auf der anderen Seite aus. Dann die Probe.']) +
        BSP('x − 3 = 9', ['mit x passiert − 3 → Gegenteil: | + 3', 'x = 9 + 3 = <b>12</b>', 'Probe: 12 − 3 = 9 ✓']) +
        achtung('4x = 20 heißt 4 · x. Das Gegenteil ist <b>: 4</b> – nicht − 4.') +
        soTest('Löse die Gleichung. Mach die Probe.', '', '8x = 96', '| : 8 → x = 96 : 8 = <b>12</b>'),
      aufgaben: ['einSchritt', 'einSchritt'] },
    { t: 'Zwei Schritte: erst + und −, dann · und :', kurz: '3x + 5 = 20 | − 5 → 3x = 15 | : 3 → x = 5. Zuerst die Zahl ohne x weg, dann die Zahl vor dem x.',
      html: () => lead('Bei 3x + 5 passieren zwei Rechnungen mit x. Du machst sie <b>rückwärts</b> rückgängig.') +
        SO(['Zuerst die Zahl <b>ohne</b> x wegrechnen (+ 5 → | − 5).', 'Dann die Zahl <b>vor</b> dem x wegrechnen (· 3 → | : 3).', 'Schreib jede Zeile darunter, die Gleichheitszeichen untereinander. Probe!']) +
        tabelle(['Zeile', 'Schritt'], [['3x + 5 = 20', '| − 5'], ['3x = 15', '| : 3'], ['<b>x = 5</b>', 'Probe: 3 · 5 + 5 = 20 ✓']]) +
        BSP('4x − 7 = 13', ['| + 7 → 4x = 20', '| : 4 → x = <b>5</b>', 'Probe: 4 · 5 − 7 = 13 ✓']) +
        achtung('Falsche Reihenfolge: Teilst du zuerst durch 4, musst du auch die 7 teilen. Darum: erst + und −, dann · und :.') +
        soTest('Schreib jeden Schritt in eine neue Zeile.', '', '5x − 8 = 27', '| + 8 → 5x = 35 | : 5 → x = <b>7</b>'),
      aufgaben: ['ersterSchritt', 'zweiSchritt', 'zeilen'] },
    { t: 'Negative Lösungen und x auf beiden Seiten', kurz: 'Die Lösung kann negativ sein: 2x + 9 = 1 → 2x = −8 → x = −4. x rechts? Erst | − 2x, dann wie gewohnt.',
      html: () => lead('Mit den Vorzeichenregeln klappt es auch, wenn x negativ ist. Steht x auf <b>beiden</b> Seiten, bringst du zuerst alle x auf eine Seite.') +
        SO(['x auf beiden Seiten? Zieh das kleinere x-Glied auf beiden Seiten ab (| − 2x).', 'Dann wie gewohnt: erst + und −, dann · und :.', 'Probe in der ersten Gleichung: Beide Seiten müssen gleich sein.']) +
        BSP('5x + 2 = 2x + 14', ['| − 2x → 3x + 2 = 14', '| − 2 → 3x = 12', '| : 3 → x = <b>4</b> · Probe: 5 · 4 + 2 = 22 und 2 · 4 + 14 = 22 ✓']) +
        regeln(['2x + 9 = 1 | − 9 → 2x = −8 | : 2 → x = <b>−4</b> · Probe: 2 · (−4) + 9 = 1 ✓']) +
        achtung('Eine negative Lösung ist kein Fehler. Prüf sie mit der Probe – mit Klammern: 2 · (−4).') +
        soTest('Löse die Gleichung. Mach die Probe.', '', '7x + 7 = 3x + 23', '| − 3x → 4x + 7 = 23 → 4x = 16 → x = <b>4</b>'),
      aufgaben: ['negLoesung', 'beideSeiten'] },
  ],
  karten: {
    umkehr: { t: 'Das Gegenteil rechnen', gen: (_s, thema) => {   // thema 'plusminus': nur + und − (die Waage-Regel), · und : kommen erst in der nächsten Regel
      let g; do { g = einfachGl(); } while (thema === 'plusminus' && g.art !== 'plus' && g.art !== 'minus');
      const { a, b, O } = g, r = O.op(a);
      return W('Was rechnest du auf beiden Seiten? ' + B(O.gl(a, b)), r, [], 'Mit x wird <b>' + O.mit(a) + '</b> gerechnet. Das Gegenteil auf beiden Seiten: <b>' + r + '</b>.', { optionen: mischen(['| − ' + a, '| + ' + a, '| · ' + a, '| : ' + a]) });
    } },
    einSchritt: { t: 'Gleichung in einem Schritt', gen: (b) => {
      const { art, a, b: c, x, O } = einfachGl(), frage = 'Löse die Gleichung: ' + B(O.gl(a, c));
      const probe = art === 'plus' ? KL(x) + ' + ' + a : art === 'minus' ? Z(x) + ' − ' + a : art === 'mal' ? a + ' · ' + Z(x) : Z(x) + ' : ' + a;
      const warum = O.gl(a, c) + ' <b>' + O.op(a) + '</b> → x = ' + O.rech(a, c) + ' = <b>' + Z(x) + '</b>. Probe: ' + probe + ' = ' + Z(c) + ' ✓';
      const falsch = art === 'plus' ? [c + a, x + 1, -x] : art === 'minus' ? [c - a, x - 1, x + 10] : art === 'mal' ? [c - a, c * a, x + 1] : [c / a, c + a, x / 2];
      if (b === 0) return W(frage, 'x = ' + Z(x), FZ(x, falsch.filter((v) => Number.isInteger(v))).map((s) => 'x = ' + s), warum, { bild: waage(O.gl(a, c).split(' = ')[0], Z(c)) });
      return T(frage, x, warum, { vor: 'x =', consigne: ['Löse die Gleichung. Mach die Probe.'] });
    } },
    ersterSchritt: { t: 'Was zuerst?', gen: () => {
      const { k, n, gl } = zweiGl(), r = gegen(n);
      return W('Was rechnest du <b>zuerst</b>? ' + B(gl), r, [], 'Erst die Zahl ohne x wegrechnen: <b>' + r + '</b>. Danach | : ' + k + '.', { optionen: mischen([r, '| : ' + k, n > 0 ? '| + ' + n : '| − ' + Math.abs(n), '| · ' + k]) });
    } },
    zweiSchritt: { t: 'Gleichung in zwei Schritten', gen: (b) => {
      const { k, x, n, c, gl } = zweiGl(), m = c - n, frage = 'Löse die Gleichung: ' + B(gl);
      const warum = gl + ' <b>' + gegen(n) + '</b> → ' + k + 'x = ' + Z(m) + ' <b>| : ' + k + '</b> → <b>x = ' + Z(x) + '</b>. Probe: ' + k + ' · ' + KL(x) + glied(n, '', false) + ' = ' + Z(c) + ' ✓';
      if (b === 0) return W(frage, 'x = ' + Z(x), FZ(x, [(c + n) / k, c / k - n, m, -x].filter((v) => Number.isInteger(v))).map((s) => 'x = ' + s), warum);
      return T(frage, x, warum, { vor: 'x =', consigne: ['Löse die Gleichung. Mach die Probe.'] });
    } },
    negLoesung: { t: 'Negative Lösung', gen: (b) => {
      const { k, x, n, c, gl } = zweiGl(true), m = c - n, frage = 'Löse die Gleichung: ' + B(gl);
      const warum = gl + ' <b>' + gegen(n) + '</b> → ' + k + 'x = ' + Z(m) + ' <b>| : ' + k + '</b> → <b>x = ' + Z(x) + '</b> (verschiedene Vorzeichen → minus). Probe: ' + k + ' · (' + Z(x) + ') + ' + n + ' = ' + Z(c) + ' ✓';
      if (b === 0) return W(frage, 'x = ' + Z(x), FZ(x, [-x, (c + n) / k, m].filter((v) => Number.isInteger(v))).map((s) => 'x = ' + s), warum);
      return T(frage, x, warum, { vor: 'x =', consigne: ['Löse die Gleichung. Mach die Probe.'] });
    } },
    probe: { t: 'Die Probe', gen: () => {
      const { k, x, n, c, gl } = zweiGl(), stimmt = Math.random() < 0.5, x0 = stimmt ? x : x + zufall([1, -1, 2]), w = k * x0 + n;
      const opt = ['Ja, die Probe stimmt.', 'Nein, die Probe stimmt nicht.'];
      return W('Ist <b>x = ' + Z(x0) + '</b> die Lösung von ' + B(gl) + '?', stimmt ? opt[0] : opt[1], [], 'Probe: ' + k + ' · ' + KL(x0) + glied(n, '', false) + ' = ' + Z(w) + (stimmt ? ' ✓ – beide Seiten sind gleich.' : ' – aber rechts steht ' + Z(c) + '. Die Lösung ist x = ' + Z(x) + '.'), { optionen: opt });
    } },
    beideSeiten: { t: 'x auf beiden Seiten', gen: (b) => {
      let a, c, x, n, d; do { c = ganz(1, 5); a = c + ganz(1, 5); x = ganz(1, 9); n = ganz(1, 15); d = a * x + n - c * x; } while (d <= 0 || d === n);
      const gl = lin(a, n) + ' = ' + lin(c, d), frage = 'Löse die Gleichung: ' + B(gl);
      const warum = gl + ' <b>| − ' + (c === 1 ? '' : c) + 'x</b> → ' + lin(a - c, n) + ' = ' + d + ' <b>| − ' + n + '</b> → ' + (a - c === 1 ? '<b>x = ' + x + '</b>' : (a - c) + 'x = ' + (d - n) + ' <b>| : ' + (a - c) + '</b> → <b>x = ' + x + '</b>') + '. Probe: ' + a + ' · ' + x + ' + ' + n + ' = ' + (a * x + n) + ' und ' + c + ' · ' + x + ' + ' + d + ' = ' + (c * x + d) + ' ✓';
      if (b === 0) return W(frage, 'x = ' + x, FZ(x, [(d - n) / (a + c), (d + n) / (a - c), d - n, x + 1].filter((v) => Number.isInteger(v) && v > 0)).map((s) => 'x = ' + s), warum);
      return T(frage, x, warum, { vor: 'x =', consigne: ['Löse die Gleichung. Mach die Probe.'] });
    } },
    zeilen: { t: 'Lösungsweg ordnen', gen: (b) => {
      const { k, x, n, c, gl } = zweiGl(), m = c - n, z = [gl, gegen(n), k + 'x = ' + Z(m), '| : ' + k, 'x = ' + Z(x)], falsch = k + 'x = ' + Z(c + n);
      const warum = 'Erst ' + gegen(n) + ', dann | : ' + k + ': <b>' + z.join(' → ') + '</b>.';
      if (b === 0) return W('Welche Zeile kommt nach ' + B(gl + ' ' + gegen(n)) + '?', z[2], [falsch, k + 'x = ' + Z(c), 'x = ' + Z(m)], warum);
      return { typ: 'kacheln', frage: 'Ordne den Lösungsweg. Eine Kachel passt nicht.', kacheln: mischen([...z, falsch]), folge: z, loesungen: [z.join(' ')], warum, consigne: ['Schreib jeden Schritt in eine neue Zeile.'] };
    } },
  },
  test: () => [['umkehr', 1], ['einSchritt', 1], ['einSchritt', 1], ['zweiSchritt', 1], ['zweiSchritt', 1], ['zweiSchritt', 1], ['negLoesung', 1], ['ersterSchritt', 1], ['probe', 1], ['beideSeiten', 2], ['zeilen', 1]],
  spiel: { t: 'Waage-Blitz', sy: '⚖️', was: 'Was ist das Gegenteil? Stimmt die Probe? Tipp schnell.', karten: ['umkehr', 'ersterSchritt', 'probe', 'einSchritt'] },
};

// ---------- Etappe 2: Sachaufgaben mit Gleichungen ----------
const RAETSEL = [
  { t: (k, n, c) => 'Ich denke mir eine Zahl. Ich nehme sie mal ' + k + ' und addiere ' + n + '. Ich erhalte ' + c + '.', k: (k) => k, n: (n) => n },
  { t: (k, n, c) => 'Ich denke mir eine Zahl. Ich nehme sie mal ' + k + ' und ziehe ' + n + ' ab. Ich erhalte ' + c + '.', k: (k) => k, n: (n) => -n },
  { t: (k, n, c) => 'Ich denke mir eine Zahl und addiere ' + n + '. Ich erhalte ' + c + '.', k: () => 1, n: (n) => n },
  { t: (k, n, c) => 'Das ' + ({ 2: 'Doppelte', 3: 'Dreifache', 4: 'Vierfache', 5: 'Fünffache', 6: 'Sechsfache', 7: 'Siebenfache', 8: 'Achtfache', 9: 'Neunfache' })[k] + ' einer Zahl ist ' + c + '.', k: (k) => k, n: () => 0 },
  { t: (k, n, c) => 'Wenn ich von einer Zahl ' + n + ' abziehe, erhalte ich ' + c + '.', k: () => 1, n: (n) => -n },
];
function raetselNeu() {
  const R = zufall(RAETSEL), k0 = ganz(2, 9), n0 = ganz(2, 20), k = R.k(k0), n = R.n(n0); let x, c; do { x = ganz(2, 25); c = k * x + n; } while (c <= 0);
  return { text: R.t(k0, n0, Z(c)), k, n, x, c, gl: lin(k, n) + ' = ' + Z(c) };
}
const SACHG = [
  { z: () => { const g = zufall([4, 5, 6]), p = zufall([2, 3]), x = ganz(4, 20); return { g, p, x, t: g + p * x }; }, text: (v) => 'Ein Taxi kostet <b>' + v.g + ' € Grundpreis</b> und <b>' + v.p + ' € pro km</b>. Die Fahrt kostet <b>' + v.t + ' €</b>. Wie viele km war die Fahrt lang?',
    gl: (v) => v.g + ' + ' + v.p + 'x = ' + v.t, f: (v) => [v.g + 'x + ' + v.p + ' = ' + v.t, v.p + 'x = ' + v.t, v.g + ' + ' + v.p + ' + x = ' + v.t], xw: 'x = Anzahl der km', e: 'km', s: (x) => 'Die Fahrt war ' + x + ' km lang.', s2: (x) => ['Die Fahrt kostet ' + x + ' €.', 'Die Fahrt dauert ' + x + ' Minuten.'] },
  { z: () => { const g = zufall([20, 25, 30]), m = zufall([3, 4, 6]), x = zufall([12, 15, 18, 20, 25]); return { g, m, x, t: g + m * x }; }, text: (v) => 'Ein Fitness-Abo kostet <b>' + v.g + ' € Anmeldung</b> und dann jeden Monat gleich viel. Nach <b>' + v.m + ' Monaten</b> hat Lea zusammen <b>' + v.t + ' €</b> bezahlt. Wie viel kostet ein Monat?',
    gl: (v) => v.g + ' + ' + v.m + 'x = ' + v.t, f: (v) => [v.m + ' + ' + v.g + 'x = ' + v.t, v.m + 'x = ' + v.t, v.g + 'x + ' + v.m + ' = ' + v.t], xw: 'x = Preis für einen Monat in €', e: '€', s: (x) => 'Ein Monat kostet ' + x + ' €.', s2: (x) => ['Lea trainiert ' + x + ' Monate.', 'Die Anmeldung kostet ' + x + ' €.'] },
  { z: () => { const k = ganz(3, 6), p = zufall([4, 5, 6, 8].filter((q) => q !== k)), x = zufall([7, 8, 9, 10, 12]); return { k, p, x, t: k * x + p }; }, text: (v) => '<b>' + v.k + ' Kinokarten</b> und ein Popcorn für <b>' + v.p + ' €</b> kosten zusammen <b>' + v.t + ' €</b>. Was kostet eine Karte?',
    gl: (v) => v.k + 'x + ' + v.p + ' = ' + v.t, f: (v) => [v.p + 'x + ' + v.k + ' = ' + v.t, v.k + 'x − ' + v.p + ' = ' + v.t, 'x + ' + v.k + ' + ' + v.p + ' = ' + v.t], xw: 'x = Preis einer Karte in €', e: '€', s: (x) => 'Eine Karte kostet ' + x + ' €.', s2: (x) => ['Es sind ' + x + ' Karten.', 'Das Popcorn kostet ' + x + ' €.'] },
  { z: () => { const b = zufall([60, 80, 90, 120]), n = zufall([15, 20, 24, 25]), x = zufall([3, 4, 5, 6]); return { b, n, x, t: b + n * x }; }, text: (v) => 'Ein Ausflug: Der Bus kostet <b>' + v.b + ' €</b>. Dazu zahlt jedes der <b>' + v.n + ' Kinder</b> gleich viel Eintritt. Zusammen kostet der Ausflug <b>' + v.t + ' €</b>. Wie viel kostet der Eintritt für ein Kind?',
    gl: (v) => v.b + ' + ' + v.n + 'x = ' + v.t, f: (v) => [v.n + ' + ' + v.b + 'x = ' + v.t, v.n + 'x = ' + v.t, v.b + 'x + ' + v.n + ' = ' + v.t], xw: 'x = Eintritt für ein Kind in €', e: '€', s: (x) => 'Der Eintritt kostet ' + x + ' € pro Kind.', s2: (x) => ['Es fahren ' + x + ' Kinder mit.', 'Der Bus kostet ' + x + ' €.'] },
  { z: () => { const a = zufall([50, 80, 100]), m = zufall([6, 10, 12]), x = zufall([15, 20, 25, 30]); return { a, m, x, t: a + m * x }; }, text: (v) => 'Malik kauft ein Handy: <b>' + v.a + ' € Anzahlung</b> und dann <b>' + v.m + ' gleiche Raten</b>. Zusammen zahlt er <b>' + v.t + ' €</b>. Wie hoch ist eine Rate?',
    gl: (v) => v.a + ' + ' + v.m + 'x = ' + v.t, f: (v) => [v.m + ' + ' + v.a + 'x = ' + v.t, v.m + 'x = ' + v.t, v.a + 'x + ' + v.m + ' = ' + v.t], xw: 'x = eine Rate in €', e: '€', s: (x) => 'Eine Rate ist ' + x + ' €.', s2: (x) => ['Malik zahlt ' + x + ' Raten.', 'Das Handy kostet ' + x + ' €.'] },
  { z: () => { const n = ganz(3, 8), x = zufall([1.5, 2, 2.5, 3, 4]); return { n, x, t: rund(n * x) }; }, text: (v) => '<b>' + v.n + ' gleiche Hefte</b> kosten zusammen <b>' + geld(v.t) + ' €</b>. Was kostet ein Heft?',
    gl: (v) => v.n + 'x = ' + Z(v.t), f: (v) => ['x + ' + v.n + ' = ' + Z(v.t), 'x : ' + v.n + ' = ' + Z(v.t), v.n + ' + x = ' + Z(v.t) + ' · ' + v.n], xw: 'x = Preis eines Hefts in €', e: '€', s: (x) => 'Ein Heft kostet ' + geld(x) + ' €.', s2: (x) => ['Es sind ' + Z(x) + ' Hefte.', 'Alle Hefte kosten ' + geld(x) + ' €.'] },
];
const loesWeg = (glt, k, n, c, x) => (k === 1 ? glt + ' <b>' + gegen(n) + '</b>' : glt + (n ? ' <b>' + gegen(n) + '</b> → ' + k + 'x = ' + Z(c - n) : '') + ' <b>| : ' + k + '</b>') + ' → <b>x = ' + Z(x) + '</b>';
const SACHK = (S, v) => { const m = S.gl(v).match(/^(\d+) \+ (\d+)x = /), m2 = S.gl(v).match(/^(\d+)x \+ (\d+) = /), m3 = S.gl(v).match(/^(\d+)x = /); return m ? [+m[2], +m[1]] : m2 ? [+m2[1], +m2[2]] : [+m3[1], 0]; };
const E2 = {
  id: 'sachaufgaben', t: 'Sachaufgaben mit Gleichungen', sy: '🧩', farbe: '#ffd166', ex: 'Teil 2', punkte: 9,
  imTest: [['Stell eine Gleichung auf und löse sie.'], ['Mach die Probe. Schreib einen Antwortsatz.']],
  regeln: [
    { t: 'Was ist gesucht? Das ist x.', kurz: 'Lies zweimal. Was wird gesucht? Das nennst du x und schreibst es auf: x = Preis einer Karte in €.',
      html: () => lead('Bei einer Sachaufgabe suchst du zuerst die unbekannte Zahl. Sie bekommt den Namen <b>x</b>.') +
        SO(['Lies den Text zweimal. Unterstreiche alle Zahlen.', 'Such die Frage: Was wird gesucht?', 'Schreib die Zeile „x = …“ mit Einheit, z. B. x = Preis einer Karte in €.']) +
        BSP('6 Kinokarten und ein Popcorn für 8 € kosten zusammen 80 €. Was kostet eine Karte?', ['Zahlen: 6, 8 €, 80 €', 'gesucht: der Preis einer Karte → <b>x = Preis einer Karte in €</b>', 'Gleichung (mehr dazu in der nächsten Regel): 6 Karten → 6x, Popcorn → + 8, zusammen → = 80 → <b>6x + 8 = 80</b>']) +
        achtung('x ist das, was in der <b>Frage</b> steht – nicht eine Zahl aus dem Text.') +
        soTest('Stell eine Gleichung auf und löse sie.', '', '„Wie viele km war die Fahrt?“ Was ist x?', '<b>x = Anzahl der km</b>'),
      aufgaben: ['sachGl', 'sachGl'] },
    { t: 'Vom Text zur Gleichung', kurz: 'Übersetze Stück für Stück: „4 Karten“ = 4x, „und“ = +, „kosten zusammen“ = =. → 4x + 6 = 42.',
      html: () => lead('Jedes Stück Text wird ein Stück Gleichung.') +
        tabelle(['Text', 'Gleichung'], [['4 Karten zu je x €', '4x'], ['und Popcorn für 6 €', '+ 6'], ['kosten zusammen 42 €', '= 42'], ['Ich denke mir eine Zahl, nehme sie mal 4 und addiere 9 – ich erhalte 45.', '4x + 9 = 45']]) +
        SO(['Teil den Text in Stücke.', 'Übersetze: „je“, „pro“, „mal“ → x mit der Zahl davor. „und“, „dazu“ → +. „zusammen“, „ich erhalte“ → =.', 'Schreib die Stücke der Reihe nach.']) +
        BSP('Ein Taxi: 4 € Grundpreis und 2 € pro km. Die Fahrt kostet 30 €.', ['4 € Grundpreis → 4', 'und 2 € pro km → + 2x', 'kostet 30 € → = 30 → <b>4 + 2x = 30</b>']) +
        achtung('Der feste Betrag (Grundpreis, Anmeldung, Popcorn) kommt <b>einmal</b> dazu – er wird nicht mit x malgenommen.') +
        soTest('Stell eine Gleichung auf und löse sie.', '', 'Ich denke mir eine Zahl und addiere 13. Ich erhalte 38.', '<b>x + 13 = 38</b>'),
      aufgaben: ['raetselGl', 'sachGl'] },
    { t: 'Lösen und die Probe machen', kurz: '4 + 2x = 30 | − 4 → 2x = 26 | : 2 → x = 13. Probe: 4 + 2 · 13 = 30 ✓',
      html: () => lead('Die Gleichung löst du wie in Teil 1. Dann machst du die Probe mit dem Text.') +
        SO(['Stell die Gleichung auf.', 'Löse sie: erst + und −, dann · und :.', '<b>Probe</b>: Setz die Lösung in die Gleichung ein.']) +
        BSP('4 + 2x = 30', ['| − 4 → 2x = 26', '| : 2 → x = <b>13</b>', 'Probe: 4 + 2 · 13 = 4 + 26 = 30 ✓']) +
        achtung('Beim Zahlenrätsel ist „ich ziehe 8 ab“ ein − 8. Zum Lösen rechnest du dann | + 8.') +
        soTest('Stell eine Gleichung auf und löse sie.', '', 'Ich denke mir eine Zahl, nehme sie mal 5 und ziehe 8 ab. Ich erhalte 37.', '5x − 8 = 37 → 5x = 45 → x = <b>9</b>'),
      aufgaben: ['raetsel', 'sachLoesen'] },
    { t: 'Sinn prüfen und Antwortsatz', kurz: 'Passt das Ergebnis zum Text? Dann ein <b>Antwortsatz</b> mit Einheit: „Die Fahrt war 13 km lang.“',
      html: () => lead('Frag dich: Kann das stimmen? Eine Kinokarte für 900 € – sicher nicht! Dann schreibst du einen ganzen Satz.') +
        SO(['Prüf: Passt die Zahl zum Text (nicht zu groß, nicht zu klein)?', 'Schau in deine Zeile „x = …“: Was ist x?', 'Schreib einen <b>Antwortsatz</b> mit Einheit.']) +
        BSP('Rechteck: 10 cm lang, Umfang 32 cm. Wie breit ist es?', ['x = Breite in cm: 2 · 10 + 2x = 32', '20 + 2x = 32 → 2x = 12 → x = 6', 'Antwort: <b>Das Rechteck ist 6 cm breit.</b>']) +
        regeln(['Yusuf ist 3 Jahre älter als Mia, zusammen 29 Jahre: x + x + 3 = 29 → 2x = 26 → x = 13. Antwort: <b>Mia ist 13 Jahre alt</b> (Yusuf 16).']) +
        achtung('x = 13 allein ist noch keine Antwort. Schreib, was 13 ist – mit Einheit.') +
        soTest('Mach die Probe. Schreib einen Antwortsatz.', '', 'Taxi: 4 + 2x = 30 hat die Lösung x = 13 (x = Anzahl der km).', '<b>Die Fahrt war 13 km lang.</b>'),
      aufgaben: ['antwort', 'rechteckU', 'alter'] },
  ],
  karten: {
    raetselGl: { t: 'Zahlenrätsel → Gleichung', gen: () => {
      const R = raetselNeu(), c = Z(R.c), alt = [lin(R.n === 0 ? R.k + 1 : Math.abs(R.n), R.n === 0 ? 0 : (R.n < 0 ? -1 : 1) * R.k) + ' = ' + c, lin(R.k, -R.n) + ' = ' + c, lin(1, R.k + R.n) + ' = ' + c, R.k === 1 ? c + ' − x = ' + Math.abs(R.n) : 'x : ' + R.k + (R.n ? glied(R.n, '', false) : '') + ' = ' + c];
      return W('Welche Gleichung passt? <b>' + esc(R.text) + '</b>', R.gl, alt, 'Die gedachte Zahl ist x. ' + (R.k !== 1 ? '„mal ' + R.k + '“ → ' + R.k + 'x. ' : '') + (R.n ? (R.n > 0 ? '„addiere ' + R.n + '“ → + ' + R.n + '. ' : '„ziehe ' + Math.abs(R.n) + ' ab“ → − ' + Math.abs(R.n) + '. ') : '') + '„ich erhalte“ → = → <b>' + R.gl + '</b>.');
    } },
    raetsel: { t: 'Zahlenrätsel lösen', gen: (b) => {
      const R = raetselNeu(), frage = '<b>' + esc(R.text) + '</b> Welche Zahl ist es?', warum = 'Gleichung: ' + loesWeg(R.gl, R.k, R.n, R.c, R.x) + '. Probe: ' + (R.k !== 1 ? R.k + ' · ' + R.x : R.x) + (R.n ? glied(R.n, '', false) : '') + ' = ' + R.c + ' ✓';
      if (b === 0) return W(frage, Z(R.x), FZ(R.x, [(R.c + R.n) / R.k, R.c - R.n, R.c / R.k - R.n, R.x + 1].filter((v) => Number.isInteger(v) && v > 0)), warum);
      return T(frage, R.x, warum, { consigne: ['Stell eine Gleichung auf und löse sie.'] });
    } },
    sachGl: { t: 'Sachaufgabe → Gleichung', gen: () => {
      const S = zufall(SACHG), v = S.z(), r = S.gl(v);
      return W(S.text(v) + '<br>Welche Gleichung passt? (' + S.xw + ')', r, S.f(v), S.xw + '. Der feste Betrag kommt einmal dazu, der Betrag pro Stück wird mit x malgenommen → <b>' + r + '</b>.', { consigne: ['Stell eine Gleichung auf.'] });
    } },
    sachLoesen: { t: 'Sachaufgabe lösen', gen: (b) => {
      const S = zufall(SACHG), v = S.z(), [k, n] = SACHK(S, v), warum = S.xw + ': ' + loesWeg(S.gl(v), k, n, v.t, v.x) + '. Antwort: ' + S.s(v.x);
      if (b === 0) return W(S.text(v), Z(v.x) + ' ' + S.e, FZ(v.x, [v.t - n, (v.t + n) / k, v.t / k, v.x * 2, v.x + 1].filter((x) => x > 0 && Number.isInteger(x * 2)), ' ' + S.e), warum);
      return T(S.text(v), v.x, warum, { nach: S.e, muster: S.e === '€' ? geld(v.x) : Z(v.x), consigne: ['Stell eine Gleichung auf und löse sie.'] });
    } },
    rechteckU: { t: 'Umfang mit x', gen: (b) => {
      const L = ganz(5, 20), x = ganz(2, L), U = 2 * L + 2 * x, frage = 'Ein Rechteck ist <b>' + L + ' cm lang</b>. Der Umfang ist <b>' + U + ' cm</b>. Wie breit ist es?';
      const warum = '2 · ' + L + ' + 2x = ' + U + ' → ' + 2 * L + ' + 2x = ' + U + ' | − ' + 2 * L + ' → 2x = ' + 2 * x + ' | : 2 → <b>x = ' + x + '</b>. Antwort: Das Rechteck ist ' + x + ' cm breit.';
      if (b === 0) return W(frage, x + ' cm', FZ(x, [U - L, (U - L) / 2, U / 2, U - 2 * L].filter((v) => Number.isInteger(v)), ' cm'), warum);
      return T(frage, x, warum, { nach: 'cm', consigne: ['Stell eine Gleichung auf und löse sie.'] });
    } },
    alter: { t: 'Alter und Anzahl', gen: (b) => {
      let frage, warum, x, falsch;
      if (Math.random() < 0.6) { const [p1, p2] = mischen([['Yusuf', 'Mia'], ['Sam', 'Lina'], ['Noah', 'Amira'], ['Ben', 'Sara']])[0], d = ganz(2, 6); x = ganz(9, 16); const s = 2 * x + d;
        frage = p1 + ' ist <b>' + d + ' Jahre älter</b> als ' + p2 + '. Zusammen sind beide <b>' + s + ' Jahre</b> alt. Wie alt ist ' + p2 + '?';
        warum = 'x = Alter von ' + p2 + '. ' + p1 + ' ist x + ' + d + '. x + x + ' + d + ' = ' + s + ' → 2x + ' + d + ' = ' + s + ' | − ' + d + ' → 2x = ' + (s - d) + ' | : 2 → <b>x = ' + x + '</b>. ' + p2 + ' ist ' + x + ', ' + p1 + ' ' + (x + d) + ' Jahre alt.'; falsch = [x + d, (s + d) / 2, s - d, s / 2]; }
      else { const f = ganz(2, 4); x = ganz(5, 20); const s = (f + 1) * x, W2 = { 2: 'doppelt', 3: 'dreimal', 4: 'viermal' }[f];
        frage = 'Lina hat <b>' + W2 + ' so viele</b> Murmeln wie Ben. Zusammen haben sie <b>' + s + ' Murmeln</b>. Wie viele Murmeln hat Ben?';
        warum = 'x = Murmeln von Ben. Lina hat ' + f + 'x. x + ' + f + 'x = ' + s + ' → ' + (f + 1) + 'x = ' + s + ' | : ' + (f + 1) + ' → <b>x = ' + x + '</b>. Ben hat ' + x + ', Lina ' + f * x + ' Murmeln.'; falsch = [s / f, f * x, s - f, s / 2]; }
      if (b === 0) return W(frage, Z(x), FZ(x, falsch.filter((v) => Number.isInteger(v))), warum);
      return T(frage, x, warum, { consigne: ['Stell eine Gleichung auf und löse sie.'] });
    } },
    antwort: { t: 'Der passende Antwortsatz', gen: () => {
      const S = zufall(SACHG), v = S.z(), r = S.s(v.x);
      return W(S.text(v) + '<br>Die Gleichung ' + B(S.gl(v)) + ' hat die Lösung <b>x = ' + Z(v.x) + '</b>. Welcher Antwortsatz passt?', r, [...S.s2(v.x), 'x = ' + Z(v.x)], S.xw + '. Darum: <b>' + r + '</b> „x = ' + Z(v.x) + '“ allein ist noch keine Antwort.');
    } },
  },
  test: () => [['raetselGl', 1], ['raetsel', 1], ['raetsel', 1], ['sachGl', 1], ['sachLoesen', 1], ['sachLoesen', 1], ['rechteckU', 1], ['alter', 1], ['antwort', 1]],
};

// ---------- Etappe 3: Das Bankkonto ----------
const BUCHUNG = [['Lohn vom Ferienjob', true, 180, 450], ['Taschengeld', true, 20, 60], ['Geschenk von Oma', true, 20, 100], ['Rückzahlung von Lina', true, 10, 40], ['Verkauf eines Fahrrads', true, 50, 150],
  ['Handy-Rechnung', false, 15, 40], ['Bus-Abo', false, 25, 50], ['Online-Einkauf', false, 20, 120], ['Kino', false, 9, 25], ['Fitness-Abo', false, 20, 40], ['Schuhe', false, 40, 110], ['Konzertkarte', false, 30, 70], ['Musik-Abo', false, 6, 12]];
const OPT_HS = ['Einnahme (Haben, +)', 'Ausgabe (Soll, −)'];
const OPT_KS = ['Das Konto ist im Haben (Guthaben).', 'Das Konto ist im Soll (überzogen).'];
const E3 = {
  id: 'konto', t: 'Das Bankkonto: Soll und Haben', sy: '🏦', farbe: '#7dffb0', ex: 'Teil 3', punkte: 9,
  imTest: [['Berechne den neuen Kontostand.'], ['Ist das Konto im Soll oder im Haben?']],
  regeln: [
    { t: 'Haben und Soll', kurz: 'Geld kommt aufs Konto: Einnahme = <b>Haben</b> (crédit, +). Geld geht vom Konto weg: Ausgabe = <b>Soll</b> (débit, −).',
      html: () => lead('Auf dem Kontoauszug (der Liste der Bank) steht jede Buchung in einer Spalte: <b>Haben</b> für Einnahmen, <b>Soll</b> für Ausgaben.') +
        tabelle(['Buchung', 'Spalte', 'Zeichen'], [['Lohn 450 €', 'Haben (crédit)', '<b>+ 450 €</b>'], ['Handy 35 €', 'Soll (débit)', '<b>− 35 €</b>'], ['Bus-Abo 50 €', 'Soll (débit)', '<b>− 50 €</b>']]) +
        SO(['Frag: Kommt das Geld zu <b>mir</b> (Lohn, Taschengeld, Rückzahlung)? → Haben, +.', 'Geht das Geld <b>weg</b> (Einkauf, Rechnung, Abo)? → Soll, −.']) +
        BSP('Rückzahlung von Lina, 19 €', ['Lina gibt dir Geld zurück → es kommt zu dir', '→ <b>Einnahme, Haben, +19 €</b>']) +
        achtung('„Soll“ heißt nicht „sollte ich haben“. Soll = Geld, das du <b>zahlen</b> sollst.') +
        soTest('Ist das Konto im Soll oder im Haben?', '', 'Handy-Rechnung 24 €: Soll oder Haben?', '<b>Soll</b> (Ausgabe, −24 €)'),
      aufgaben: ['habenSoll', 'habenSoll'] },
    { t: 'Der neue Kontostand', kurz: 'Neuer Stand = alter Stand + Einnahmen − Ausgaben. Rechne Zeile für Zeile: 120 + 450 − 35 − 50 = 485 €.',
      html: () => lead('Du startest beim alten Kontostand und rechnest die Buchungen der Reihe nach.') +
        SO(['Schreib den alten Kontostand auf.', 'Einnahme → plus. Ausgabe → minus.', 'Rechne Zeile für Zeile, bis alle Buchungen dran waren.']) +
        BSP('alter Stand 120 €', ['+ 450 (Lohn) → 570 €', '− 35 (Handy) → 535 €', '− 50 (Bus-Abo) → <b>485 €</b>']) +
        achtung('Nicht alle Zahlen einfach addieren: Ausgaben werden <b>abgezogen</b>.') +
        soTest('Berechne den neuen Kontostand.', '', 'Stand 85 €. Ausgabe 120 €, Einnahme 50 €.', '85 − 120 + 50 = <b>15 €</b>'),
      aufgaben: ['neuerStand', 'neuerStand'] },
    { t: 'Im Minus: das Konto ist überzogen', kurz: 'Geht mehr weg, als da ist, wird der Stand negativ: 40 € − 65 € = −25 €. Das Konto ist <b>überzogen</b> (im Soll).',
      html: () => lead('Ein negativer Kontostand heißt: Du hast <b>Schulden</b> bei der Bank. Das Konto ist <b>überzogen</b>. Die Bank verlangt dafür meistens Zinsen oder Gebühren.') +
        SO(['Positiver Stand → im Haben (Guthaben). Negativer Stand → im Soll (überzogen).', 'Wie viel musst du einzahlen? Erst bis 0, dann bis zum Ziel.', 'Zähl beide Teile zusammen.']) +
        BSP('Stand −130 €. Wie viel einzahlen, damit 200 € da sind?', ['bis 0: 130 €', 'dann bis 200 €: 200 €', '130 + 200 = <b>330 €</b>']) +
        achtung('−25 € heißt <b>nicht</b> „25 € Guthaben“. Das Minus bedeutet: 25 € fehlen.') +
        soTest('Ist das Konto im Soll oder im Haben?', '', 'Stand 40 €, Ausgabe 65 €. Neuer Stand?', '40 − 65 = <b>−25 €</b> → im Soll (überzogen)'),
      aufgaben: ['ueberzogen', 'einzahlen'] },
    { t: 'Den Kontoauszug lesen', kurz: 'Jede Zeile hat Datum, Text und einen Betrag im <b>Soll</b> (−) oder im <b>Haben</b> (+). Unten steht der neue Kontostand.',
      html: () => lead('So sieht ein <b>Kontoauszug</b> aus. Alter Kontostand: −20,00 €.') +
        tabelle(['Datum', 'Text', 'Soll (−)', 'Haben (+)'], [['03.10.', 'Lohn', '', '300,00'], ['07.10.', 'Proberaum', '90,00', ''], ['15.10.', 'Fitness', '25,00', '']]) +
        SO(['Fang beim <b>alten</b> Kontostand an.', 'Zahl in der Haben-Spalte → plus. Zahl in der Soll-Spalte → minus.', 'Rechne Zeile für Zeile. Das Letzte ist der neue Kontostand.']) +
        BSP('der Auszug oben', ['−20 + 300 = 280', '280 − 90 = 190', '190 − 25 = <b>165,00 €</b> (im Haben)']) +
        achtung('Der alte Stand kann negativ sein: Dann beginnst du bei −20, nicht bei 20.') +
        soTest('Berechne den neuen Kontostand.', '', 'Alter Stand 150 €, Haben 242 €, Soll 30,50 €', '150 + 242 − 30,50 = <b>361,50 €</b>'),
      aufgaben: ['auszug', 'auszug'] },
  ],
  karten: {
    habenSoll: { t: 'Haben oder Soll?', gen: () => {
      const [t, plus, a0, a1] = zufall(BUCHUNG), betrag = ganz(a0, a1);
      return W('Auf dem Kontoauszug steht: <b>' + esc(t) + ', ' + betrag + ' €</b>. Was ist das?', plus ? OPT_HS[0] : OPT_HS[1], [], plus ? 'Das Geld kommt auf dein Konto → <b>Einnahme, Haben, +' + betrag + ' €</b>.' : 'Das Geld geht von deinem Konto weg → <b>Ausgabe, Soll, −' + betrag + ' €</b>.', { optionen: OPT_HS });
    } },
    neuerStand: { t: 'Neuer Kontostand', gen: (b) => {
      const [t, plus, a0, a1] = zufall(BUCHUNG), a = ganz(a0, a1), s = zufall([ganz(-12, -1) * 10, ganz(1, 30) * 10, ganz(1, 8) * 5]), r = plus ? s + a : s - a;
      const frage = 'Der Kontostand ist <b>' + geld(s) + ' €</b>. Dann kommt: <b>' + esc(t) + ' ' + (plus ? '+' : '−') + a + ' €</b>. Wie ist der neue Kontostand?';
      const warum = (plus ? 'Einnahme → plus: ' + Z(s) + ' + ' + a : 'Ausgabe → minus: ' + Z(s) + ' − ' + a) + ' = <b>' + geld(r) + ' €</b>' + (r < 0 ? ' (im Minus, überzogen).' : '.');
      if (b === 0) return W(frage, geld(r) + ' €', FZ(r, [-r, plus ? s - a : s + a, Math.abs(s) + (plus ? a : -a)], ' €', geld), warum);
      return T(frage, r, warum, { nach: '€', muster: geld(r), consigne: ['Berechne den neuen Kontostand.'] });
    } },
    auszug: { t: 'Kontoauszug', gen: (b) => {
      const alt = zufall([ganz(-8, -1) * 10, ganz(1, 40) * 10, ganz(5, 30) * 5]), monat = zufall(['03', '04', '05', '09', '10', '11']);
      const zeilen = mischen(BUCHUNG).slice(0, 3), tage = [ganz(1, 9), ganz(10, 19), ganz(20, 28)];
      if (!zeilen.some((z) => !z[1])) zeilen[2] = zufall(BUCHUNG.filter((z) => !z[1]));
      const betr = zeilen.map(([, plus, a0, a1]) => (plus ? 1 : -1) * (ganz(a0, a1) + zufall([0, 0, 0.5]))), r = rund(alt + betr.reduce((s, x) => s + x, 0));
      const bild = tabelle(['Datum', 'Text', 'Soll (−)', 'Haben (+)'], zeilen.map(([t], i) => [String(tage[i]).padStart(2, '0') + '.' + monat + '.', esc(t), betr[i] < 0 ? geld(-betr[i]) : '', betr[i] > 0 ? geld(betr[i]) : '']));
      let st = alt; const schritte = betr.map((x) => { st = rund(st + x); return geld(st); });
      const warum = 'Zeile für Zeile: ' + geld(alt) + ' → ' + schritte.join(' → ') + '. Neuer Kontostand: <b>' + geld(r) + ' €</b>' + (r < 0 ? ' (im Soll).' : ' (im Haben).');
      const frage = 'Alter Kontostand: <b>' + geld(alt) + ' €</b>. Wie ist der neue Kontostand nach diesen Buchungen?';
      if (b === 0) return W(frage, geld(r) + ' €', FZ(r, [rund(alt + betr.reduce((s, x) => s + Math.abs(x), 0)), rund(r - betr[2]), rund(alt - betr.reduce((s, x) => s + x, 0)), -r], ' €', geld), warum, { bild });
      return T(frage, r, warum, { bild, nach: '€', muster: geld(r), consigne: ['Berechne den neuen Kontostand.'] });
    } },
    ueberzogen: { t: 'Soll oder Haben?', gen: () => {
      const s = zufall([-ganz(1, 300), ganz(1, 300)]) + zufall([0, 0.5, 0.25]);
      return W('Der Kontostand ist <b>' + geld(s) + ' €</b>. Was stimmt?', s < 0 ? OPT_KS[1] : OPT_KS[0], [], s < 0 ? 'Negativer Stand → es fehlen ' + geld(-s) + ' € → <b>im Soll, überzogen</b>.' : 'Positiver Stand → das Geld gehört dir → <b>im Haben, Guthaben</b>.', { optionen: OPT_KS });
    } },
    einzahlen: { t: 'Wie viel einzahlen?', gen: (b) => {
      const s = Math.random() < 0.7 ? -ganz(2, 30) * 5 : ganz(1, 10) * 5, ziel = ganz(2, 30) * 10, r = ziel - s;
      const frage = 'Der Kontostand ist <b>' + geld(s) + ' €</b>. Wie viel Geld musst du einzahlen, damit <b>' + ziel + ' €</b> auf dem Konto sind?';
      const warum = (s < 0 ? 'Erst ' + Z(-s) + ' € bis 0, dann noch ' + ziel + ' €: ' + Z(-s) + ' + ' + ziel : ziel + ' − ' + s) + ' = <b>' + geld(r) + ' €</b>.';
      if (b === 0) return W(frage, geld(r) + ' €', FZ(r, [ziel + s, ziel, Math.abs(s)].filter((x) => x > 0), ' €', geld), warum);
      return T(frage, r, warum, { nach: '€', muster: geld(r), consigne: ['Berechne.'] });
    } },
  },
  test: () => [['habenSoll', 1], ['neuerStand', 1], ['neuerStand', 1], ['auszug', 1], ['auszug', 1], ['auszug', 1], ['ueberzogen', 1], ['einzahlen', 1], ['einzahlen', 1]],
};

// ---------- Etappe 4: Zinsen ----------
const KAPITAL = [200, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500, 3000, 5000], SATZ = [1, 2, 3, 4, 5, 6, 1.5, 2.5];
const MONAT = [[1200, 2], [600, 8], [1800, 2], [2400, 3], [1500, 4], [3600, 1], [900, 4], [1200, 5], [2400, 1.5], [800, 6], [1200, 3], [2000, 6]];   // Jahreszinsen durch 12 teilbar
const pz = (p) => Z(p) + ' %';
const E4 = {
  id: 'zinsen', t: 'Zinsen', sy: '💶', farbe: '#b48cff', ex: 'Teil 4', punkte: 10,
  imTest: [['Berechne die Zinsen.'], ['Wie viel Geld ist nach einem Jahr auf dem Konto?']],
  regeln: [
    { t: 'Kapital, Zinssatz, Zinsen', kurz: '<b>Kapital</b> = das Geld am Anfang. <b>Zinssatz</b> = wie viel Prozent im Jahr. <b>Zinsen</b> = das Geld, das dazukommt. Beim Sparen bekommst du Zinsen, beim Kredit zahlst du Zinsen.',
      html: () => lead('Legst du Geld auf ein Sparkonto, bezahlt dir die Bank dafür <b>Zinsen</b>. Leihst du dir Geld (<b>Kredit</b>), bezahlst du der Bank Zinsen.') +
        tabelle(['Begriff', 'Bedeutung', 'Beispiel'], [['Kapital', 'Geld am Anfang', '800 €'], ['Zinssatz', 'Prozent pro Jahr', '2 %'], ['Zinsen', 'Geld, das dazukommt', '16 €'], ['neuer Betrag', 'Kapital + Zinsen', '816 €']]) +
        SO(['Das Geld am Anfang ist das <b>Kapital</b>.', 'Die Zahl mit % ist der <b>Zinssatz</b>.', 'Das Geld, das <b>dazukommt</b>, sind die <b>Zinsen</b>. Kapital + Zinsen = neuer Betrag.']) +
        BSP('Mia legt 500 € zu 4 % an und bekommt 20 € dazu.', ['Kapital: 500 €', 'Zinssatz: 4 %', 'Zinsen: 20 € · neuer Betrag: 500 + 20 = <b>520 €</b>']) +
        achtung('Beim Kredit zahlst du <b>mehr</b> zurück, als du bekommen hast: Kredit + Zinsen.') +
        soTest('Berechne die Zinsen.', '', 'Aus 800 € werden 816 €. Wie hoch sind die Zinsen?', '816 − 800 = <b>16 €</b>'),
      aufgaben: ['begriffe', 'begriffe'] },
    { t: 'Zinsen für ein Jahr', kurz: '<b>Zinsen = Kapital · Zinssatz : 100</b>. 800 € zu 2 %: 800 · 2 : 100 = 16 €. Neuer Betrag: 800 + 16 = 816 €.',
      html: () => lead('Zinsen sind Prozente vom Kapital – wie beim Prozentrechnen.') +
        SO(['Rechne <b>Kapital · Zinssatz</b>.', 'Teile durch 100. Das sind die Zinsen für ein Jahr.', 'Neuer Betrag (oder Rückzahlung beim Kredit) = Kapital + Zinsen.']) +
        BSP('1.500 € zu 3 %', ['1.500 · 3 = 4.500', '4.500 : 100 = <b>45 €</b> Zinsen', 'neuer Betrag: 1.500 + 45 = <b>1.545 €</b>']) +
        regeln(['Kredit 900 € zu 6 %: 900 · 6 : 100 = 54 € → du zahlst 900 + 54 = <b>954 €</b> zurück']) +
        trick('1 % ist ein Hundertstel: 1 % von 800 € = 8 €. Dann 2 % = 16 €.') +
        achtung('Gefragt sind die <b>Zinsen</b> oder der <b>neue Betrag</b>? Lies die Frage genau.') +
        soTest('Berechne die Zinsen.', '', '1.000 € zu 5 % für ein Jahr', '1.000 · 5 : 100 = <b>50 €</b>'),
      aufgaben: ['jahreszinsen', 'jahreszinsen', 'endbetrag'] },
    { t: 'Mehrere Jahre und Monate', kurz: 'Mehrere Jahre (gleiche Zinsen jedes Jahr): Jahreszinsen · Jahre. Monate: Jahreszinsen : 12 · Monate.',
      html: () => lead('Die <b>Jahreszinsen</b> (die Zinsen für ein Jahr) sind dein Startpunkt.') +
        SO(['Rechne zuerst die Jahreszinsen: Kapital · Zinssatz : 100.', 'Mehrere Jahre: Jahreszinsen · Anzahl der Jahre.', 'Monate: Jahreszinsen : 12 (ein Monat), dann · Anzahl der Monate.']) +
        BSP('1.200 € zu 2 % für 6 Monate', ['Jahreszinsen: 1.200 · 2 : 100 = 24 €', 'ein Monat: 24 : 12 = 2 €', '6 Monate: 2 · 6 = <b>12 €</b>']) +
        regeln(['2.000 € zu 1,5 %: Jahreszinsen 30 € → 3 Jahre: 30 · 3 = <b>90 €</b>']) +
        achtung('Ein Jahr hat <b>12</b> Monate. Für Monate erst durch 12 teilen!') +
        soTest('Berechne die Zinsen.', '', 'Kredit 600 € zu 8 % für 9 Monate', '48 : 12 · 9 = <b>36 €</b>'),
      aufgaben: ['jahre', 'monate'] },
    { t: 'Den Zinssatz finden', kurz: '<b>Zinssatz = Zinsen : Kapital · 100</b>. Aus 2.500 € werden 2.575 €: 75 : 2.500 · 100 = 3 %.',
      html: () => lead('Kennst du das Kapital und die Zinsen, findest du den <b>Zinssatz</b>.') +
        SO(['Rechne die Zinsen aus: neuer Betrag − Kapital.', 'Teile die Zinsen durch das Kapital.', 'Nimm mal 100 → Zinssatz in %.']) +
        BSP('Aus 2.500 € werden nach einem Jahr 2.575 €.', ['Zinsen: 2.575 − 2.500 = 75 €', '75 : 2.500 = 0,03', '0,03 · 100 = <b>3 %</b>']) +
        achtung('Nicht den neuen Betrag durch das Kapital teilen: 2.575 : 2.500 · 100 = 103 – das sind <b>nicht</b> 103 %.') +
        trick('Kontrolle: 3 % von 2.500 € = 2.500 · 3 : 100 = 75 € ✓') +
        soTest('Berechne die Zinsen.', '', 'Aus 1.200 € werden nach einem Jahr 1.224 €. Zinssatz?', '24 : 1.200 · 100 = <b>2 %</b>'),
      aufgaben: ['zinssatz', 'zinssatz'] },
  ],
  karten: {
    begriffe: { t: 'Kapital, Zinssatz, Zinsen', gen: () => {
      const K = zufall(KAPITAL), p = zufall(SATZ), Zi = rund(K * p / 100), art = zufall(['K', 'p', 'Z', 'N', 'wer']);
      if (art === 'wer') { const kredit = Math.random() < 0.5, opt = ['du bezahlst Zinsen an die Bank', 'die Bank bezahlt dir Zinsen'];
        return W(kredit ? 'Du leihst dir Geld von der Bank (Kredit). Wer bezahlt die Zinsen?' : 'Du legst Geld auf ein Sparkonto. Wer bezahlt die Zinsen?', kredit ? opt[0] : opt[1], [], kredit ? 'Beim <b>Kredit</b> zahlst du für das geliehene Geld: <b>du bezahlst Zinsen</b>.' : 'Beim <b>Sparen</b> leihst du der Bank dein Geld: <b>die Bank bezahlt dir Zinsen</b>.', { optionen: opt }); }
      const text = 'Mia legt <b>' + geld(K) + ' €</b> zu <b>' + pz(p) + '</b> an. Nach einem Jahr bekommt sie <b>' + geld(Zi) + ' €</b> dazu und hat dann <b>' + geld(K + Zi) + ' €</b>.';
      const was = { K: 'das Kapital', p: 'der Zinssatz', Z: 'die Zinsen', N: 'der neue Betrag' }[art], fr = { K: 'Wie hoch ist das Kapital?', p: 'Wie hoch ist der Zinssatz?', Z: 'Wie hoch sind die Zinsen?', N: 'Wie hoch ist der neue Betrag?' }[art], wert = { K: geld(K) + ' €', p: pz(p), Z: geld(Zi) + ' €', N: geld(K + Zi) + ' €' };
      return W(text + ' <b>' + fr + '</b>', wert[art], [], 'Kapital = ' + wert.K + ' (am Anfang), Zinssatz = ' + wert.p + ', Zinsen = ' + wert.Z + ' (kommen dazu), neuer Betrag = ' + wert.N + '. Gesucht: ' + was + ' → <b>' + wert[art] + '</b>.', { optionen: mischen([wert.K, wert.p, wert.Z, wert.N]) });
    } },
    jahreszinsen: { t: 'Zinsen für ein Jahr', gen: (b) => {
      const K = zufall(KAPITAL), p = zufall(SATZ), Zi = rund(K * p / 100), kredit = Math.random() < 0.3;
      const frage = (kredit ? 'Ein Kredit über <b>' + geld(K) + ' €</b> kostet <b>' + pz(p) + '</b> Zinsen im Jahr. Wie viel Zinsen zahlst du für ein Jahr?' : 'Ben legt <b>' + geld(K) + ' €</b> zu <b>' + pz(p) + '</b> für ein Jahr an. Wie viel Zinsen bekommt er?');
      const warum = 'Zinsen = Kapital · Zinssatz : 100 = ' + Z(K) + ' · ' + Z(p) + ' : 100 = <b>' + geld(Zi) + ' €</b>.';
      if (b === 0) return W(frage, geld(Zi) + ' €', FZ(Zi, [K * p, K * p / 10, K + Zi, Zi * 10], ' €', geld), warum);
      return T(frage, Zi, warum, { nach: '€', muster: geld(Zi), consigne: ['Berechne die Zinsen.'] });
    } },
    jahre: { t: 'Zinsen für mehrere Jahre', gen: (b) => {
      const K = zufall(KAPITAL), p = zufall(SATZ), Zi = rund(K * p / 100), n = ganz(2, 5), r = rund(Zi * n);
      const frage = 'Lina legt <b>' + geld(K) + ' €</b> zu <b>' + pz(p) + '</b> an. Die Zinsen sind jedes Jahr gleich (einfache Zinsen). Wie viel Zinsen bekommt sie in <b>' + n + ' Jahren</b>?';
      const warum = 'Ein Jahr: ' + Z(K) + ' · ' + Z(p) + ' : 100 = ' + geld(Zi) + ' €. ' + n + ' Jahre: ' + geld(Zi) + ' · ' + n + ' = <b>' + geld(r) + ' €</b>.';
      if (b === 0) return W(frage, geld(r) + ' €', FZ(r, [Zi, K * p * n, Zi + n, K + r], ' €', geld), warum);
      return T(frage, r, warum, { nach: '€', muster: geld(r), consigne: ['Berechne die Zinsen.'] });
    } },
    monate: { t: 'Zinsen für Monate', gen: (b) => {
      const [K, p] = zufall(MONAT), Zi = rund(K * p / 100), m = ganz(1, 11), r = rund(Zi / 12 * m), kredit = Math.random() < 0.4;
      const frage = (kredit ? 'Ein Kredit über <b>' + geld(K) + ' €</b> zu <b>' + pz(p) + '</b> läuft <b>' + m + (m === 1 ? ' Monat' : ' Monate') + '</b>. Wie viel Zinsen kostet er?' : 'Yusuf legt <b>' + geld(K) + ' €</b> zu <b>' + pz(p) + '</b> für <b>' + m + (m === 1 ? ' Monat' : ' Monate') + '</b> an. Wie viel Zinsen bekommt er?');
      const warum = 'Jahreszinsen: ' + Z(K) + ' · ' + Z(p) + ' : 100 = ' + geld(Zi) + ' €. Ein Monat: ' + geld(Zi) + ' : 12 = ' + geld(Zi / 12) + ' €. ' + m + (m === 1 ? ' Monat' : ' Monate') + ': ' + geld(Zi / 12) + ' · ' + m + ' = <b>' + geld(r) + ' €</b>.';
      if (b === 0) return W(frage, geld(r) + ' €', FZ(r, [Zi * m, Zi, Zi / 12, Zi / m], ' €', geld), warum);
      return T(frage, r, warum, { nach: '€', muster: geld(r), consigne: ['Berechne die Zinsen.'] });
    } },
    endbetrag: { t: 'Neuer Betrag', gen: (b) => {
      const K = zufall(KAPITAL), p = zufall(SATZ), Zi = rund(K * p / 100), r = rund(K + Zi), kredit = Math.random() < 0.4;
      const frage = kredit ? 'Sara leiht sich <b>' + geld(K) + ' €</b> zu <b>' + pz(p) + '</b> für ein Jahr. Wie viel muss sie nach einem Jahr <b>zurückzahlen</b>?' : 'Noah legt <b>' + geld(K) + ' €</b> zu <b>' + pz(p) + '</b> an. Wie viel Geld hat er nach <b>einem Jahr</b>?';
      const warum = 'Zinsen: ' + Z(K) + ' · ' + Z(p) + ' : 100 = ' + geld(Zi) + ' €. ' + (kredit ? 'Zurückzahlen' : 'Neuer Betrag') + ': ' + geld(K) + ' + ' + geld(Zi) + ' = <b>' + geld(r) + ' €</b>.';
      if (b === 0) return W(frage, geld(r) + ' €', FZ(r, [Zi, K - Zi, K + p, K + K * p], ' €', geld), warum);
      return T(frage, r, warum, { nach: '€', muster: geld(r), consigne: ['Wie viel Geld ist nach einem Jahr auf dem Konto?'] });
    } },
    zinssatz: { t: 'Zinssatz finden', gen: (b) => {
      const K = zufall(KAPITAL), p = zufall(SATZ), Zi = rund(K * p / 100), N = rund(K + Zi);
      const frage = 'Aus <b>' + geld(K) + ' €</b> werden nach einem Jahr <b>' + geld(N) + ' €</b>. Wie hoch ist der Zinssatz?';
      const warum = 'Zinsen: ' + geld(N) + ' − ' + geld(K) + ' = ' + geld(Zi) + ' €. Zinssatz: ' + Z(Zi) + ' : ' + Z(K) + ' · 100 = <b>' + pz(p) + '</b>.';
      if (b === 0) return W(frage, pz(p), FZ(p, [Zi, p * 10, p / 10, rund(N / K)], ' %'), warum);
      return T(frage, p, warum, { nach: '%', consigne: ['Berechne den Zinssatz.'] });
    } },
  },
  test: () => [['begriffe', 1], ['jahreszinsen', 1], ['jahreszinsen', 1], ['jahreszinsen', 1], ['jahre', 1], ['jahre', 1], ['monate', 1], ['monate', 1], ['endbetrag', 1], ['zinssatz', 1]],
};

// ---------- Etappe 5: Volumeneinheiten ----------
const EINH = ['m³', 'dm³', 'cm³', 'mm³'];
const SCHAETZ = [['Ein Zuckerwürfel hat etwa 1 …', 'cm³', 'k'], ['Ein Milchkarton hat etwa 1 …', 'dm³', 'k'], ['In einem Klassenzimmer sind etwa 200 … Luft.', 'm³', 'k'], ['Ein Wassertropfen hat etwa 50 …', 'mm³', 'k'],
  ['Ein Schwimmbecken hat etwa 400 … Wasser.', 'm³', 'k'], ['Ein Schuhkarton hat etwa 8 …', 'dm³', 'k'], ['Eine Streichholzschachtel hat etwa 30 …', 'cm³', 'k'], ['Ein Sandkorn hat etwa 1 …', 'mm³', 'k'],
  ['Eine Badewanne fasst etwa 150 … Wasser.', 'l', 'l'], ['Ein Löffel Medizin hat etwa 5 …', 'ml', 'l'], ['Ein Eimer fasst etwa 10 …', 'l', 'l'], ['Eine Dose Saft hat etwa 330 …', 'ml', 'l'], ['Ein Tanklaster fasst etwa 30 … Benzin.', 'm³', 'l']];
const FAKT = [['1 m³', 'dm³', 1000], ['1 dm³', 'cm³', 1000], ['1 cm³', 'mm³', 1000], ['1 dm³', 'l', 1], ['1 cm³', 'ml', 1], ['1 l', 'ml', 1000], ['1 m³', 'l', 1000], ['1 m³', 'cm³', 1000000]];
const umwTab = (kopfZeile, zeilen) => '<div class="pt-tab-wrap"><table class="pt-tab pt-umw"><tr>' + kopfZeile.map(([t, n]) => '<th colspan="' + n + '">' + t + '</th>').join('') + '</tr>' + zeilen.map((z) => '<tr>' + z.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</table></div>';
// Menge in ml in eine Einheit umrechnen und schreiben
const ML = { 'm³': 1e6, 'dm³': 1000, 'l': 1000, 'cm³': 1, 'ml': 1, 'mm³': 0.001 };
const E5 = {
  id: 'einheiten', t: 'Volumeneinheiten umwandeln', sy: '🥛', farbe: '#ff9f6b', ex: 'Teil 5', punkte: 10,
  imTest: [['Wandle um. Benutze die Umwandlungstabelle.'], ['Wandle in Liter oder Milliliter um.']],
  regeln: [
    { t: 'Was ist Volumen?', kurz: 'Das <b>Volumen</b> sagt, wie viel Platz ein Körper hat. 1 cm³ ist ein Würfel mit 1 cm Kante. Einheiten: mm³, cm³, dm³, m³.',
      html: () => lead('Das <b>Volumen</b> sagt, wie viel Platz ein Körper hat. Du misst es mit kleinen Würfeln. Ein Würfel mit 1 cm Kante hat <b>1 cm³</b> (Kubikzentimeter).') +
        tabelle(['Einheit', 'so groß ist das ungefähr'], [['1 mm³', 'ein Sandkorn'], ['1 cm³', 'ein Zuckerwürfel'], ['1 dm³ = 1 l', 'ein Milchkarton'], ['1 m³', 'eine große Kiste, 1 m lang, breit und hoch']]) +
        SO(['Stell dir das Ding vor: Wie groß ist es?', 'Vergleiche mit der Tabelle: Zuckerwürfel, Milchkarton oder große Kiste?', 'Wähle die passende Einheit.']) +
        BSP('Ein Schwimmbecken hat etwa 400 ___ Wasser.', ['Ein Becken ist viel größer als eine Kiste.', '→ <b>m³</b>']) +
        achtung('Die kleine 3 heißt „hoch 3“: Ein Würfel hat 3 Richtungen – lang, breit, hoch. cm³ ist etwas anderes als cm².') +
        soTest('Welche Einheit passt?', '', 'Ein Milchkarton hat etwa 1 ___.', '<b>dm³</b> (= 1 l)'),
      aufgaben: ['einheitV', 'einheitV'] },
    { t: 'Immer mal 1.000: die Umwandlungstabelle', kurz: '<b>1 m³ = 1.000 dm³ · 1 dm³ = 1.000 cm³ · 1 cm³ = 1.000 mm³.</b> In der Tabelle hat jede Einheit <b>drei Spalten</b>.',
      html: () => lead('Von einer Volumeneinheit zur nächsten ist der Faktor <b>1.000</b> (nicht 10 und nicht 100!). Darum hat jede Einheit drei Spalten.') +
        umwTab([['m³', 3], ['dm³ (l)', 3], ['cm³ (ml)', 3], ['mm³', 3]], [['', '', '<b>4</b>', '0', '0', '0', '', '', '', '', '', ''], ['', '', '', '', '', '<b>6</b>', '0', '0', '0', '', '', '']]) +
        SO(['In die <b>kleinere</b> Einheit (m³ → dm³): mal 1.000, also 3 Nullen anhängen.', 'In die <b>größere</b> Einheit (mm³ → cm³): geteilt durch 1.000, also 3 Nullen streichen.', 'Zwei Schritte (m³ → cm³)? Zweimal mal 1.000.']) +
        BSP('4 m³ in dm³ und 7.000 mm³ in cm³', ['4 · 1.000 = <b>4.000 dm³</b>', '7.000 : 1.000 = <b>7 cm³</b>']) +
        achtung('Bei Längen ist der Faktor 10, bei Flächen 100, bei <b>Volumen 1.000</b>.') +
        soTest('Wandle um. Benutze die Umwandlungstabelle.', '', '3 m³ = ___ dm³', '<b>3.000</b> dm³'),
      aufgaben: ['faktor1000@ohneLiter', 'umwandeln', 'umwandeln'] },
    { t: 'Kommazahlen in der Tabelle', kurz: 'Die letzte Ziffer <b>vor dem Komma</b> kommt in die letzte Spalte ihrer Einheit. 1,5 m³ = <b>1.500 dm³</b> · 250 cm³ = <b>0,25 dm³</b>.',
      html: () => lead('Auch Kommazahlen wandelst du mit der Tabelle um. Mal 1.000 heißt: Das Komma rückt <b>3 Stellen</b>.') +
        umwTab([['m³', 3], ['dm³ (l)', 3], ['cm³ (ml)', 3]], [['', '', '<b>1</b>', '5', '0', '0', '', '', ''], ['', '', '', '', '', '<b>0</b>', '2', '5', '0']]) +
        SO(['Die Ziffer <b>vor</b> dem Komma kommt in die <b>letzte</b> Spalte ihrer Einheit, die anderen rechts daneben.', 'Füll mit Nullen auf bis zur neuen Einheit.', 'Setz das Komma hinter die neue Einheit.']) +
        BSP('1,5 m³ in dm³ und 250 cm³ in dm³', ['1,5 m³: die 1 in die letzte m³-Spalte, die 5 dahinter, Nullen bis dm³ → <b>1.500 dm³</b>', '250 cm³: in der dm³-Spalte steht nichts → 0 → <b>0,25 dm³</b>']) +
        achtung('Das Komma rückt um <b>3</b> Stellen, nicht um 1: 7,72 dm³ = 7.720 cm³ (nicht 77,2).') +
        soTest('Wandle um. Benutze die Umwandlungstabelle.', '', '3,2 m³ = ___ dm³', '<b>3.200</b> dm³'),
      aufgaben: ['komma', 'komma'] },
    { t: 'Liter und Milliliter', kurz: '<b>1 dm³ = 1 l</b> und <b>1 cm³ = 1 ml</b>. 1 l = 1.000 ml. 2,5 l = 2.500 ml = 2.500 cm³.',
      html: () => lead('Für Flüssigkeiten nimmst du Liter (l) und Milliliter (ml). Sie passen genau in die Tabelle: <b>l steht bei dm³</b>, <b>ml bei cm³</b>.') +
        SO(['Ersetze l durch dm³ und ml durch cm³.', 'Wandle in der Tabelle um (Faktor 1.000).', 'Vergleichen? Erst beide in dieselbe Einheit (z. B. ml).']) +
        BSP('2,5 l in cm³ und 45 m³ in l', ['2,5 l = 2,5 dm³ = <b>2.500 cm³</b> (= 2.500 ml)', '45 m³ = 45.000 dm³ = <b>45.000 l</b>']) +
        trick('Ein Milchkarton (1 l) ist ein Würfel mit 1 dm = 10 cm Kante: 10 · 10 · 10 = 1.000 cm³.') +
        achtung('1 l = <b>1.000</b> ml, nicht 100 ml: 750 ml = 0,75 l.') +
        soTest('Wandle in Liter oder Milliliter um.', '', '0,75 l = ___ cm³', '<b>750</b> cm³'),
      aufgaben: ['liter', 'vergleichV'] },
  ],
  karten: {
    einheitV: { t: 'Welche Einheit passt?', gen: () => {
      const [s, e, art] = zufall(SCHAETZ), opt = art === 'k' ? ['mm³', 'cm³', 'dm³', 'm³'] : ['ml', 'l', 'mm³', 'm³'];
      return W(s.replace('…', '<b>___</b>') + (s.endsWith('…') ? '.' : '') + ' Welche Einheit passt?', e, [], 'mm³ für ganz Winziges, cm³/ml für Kleines, dm³/l für Flaschen und Kartons, m³ für Räume und Becken → <b>' + e + '</b>.', { optionen: opt });
    } },
    faktor1000: { t: 'Mal 1.000', gen: (_s, thema) => {   // thema 'ohneLiter': nur m³, dm³, cm³, mm³ (Liter erklärt erst eine spätere Regel)
      const [von, nach, f] = zufall(thema === 'ohneLiter' ? FAKT.filter(([v, n]) => !/l$/.test(n) && !/ l$/.test(v)) : FAKT);
      return W(B(von + ' = ___ ' + nach), Z(f) + ' ' + nach, [1, 10, 100, 1000, 1000000].filter((x) => x !== f).map((x) => Z(x) + ' ' + nach), f === 1 ? 'dm³ und l sind gleich groß, cm³ und ml auch → <b>' + von + ' = 1 ' + nach + '</b>.' : 'Von einer Volumeneinheit zur nächsten: mal 1.000' + (f === 1000000 ? ' – hier zweimal: 1.000 · 1.000' : '') + ' → <b>' + von + ' = ' + Z(f) + ' ' + nach + '</b>.');
    } },
    umwandeln: { t: 'Umwandeln', gen: (b) => {
      const i = ganz(0, 2), j = Math.random() < 0.2 && i === 0 ? 2 : i + 1, f = 1000 ** (j - i), runter = Math.random() < 0.6, n = ganz(2, 99);
      const [e1, e2, von, nach] = runter ? [EINH[i], EINH[j], n, n * f] : [EINH[j], EINH[i], n * f, n];
      const frage = B(Z(von) + ' ' + e1 + ' = ___ ' + e2), warum = (runter ? 'In die kleinere Einheit → mal ' + Z(f) : 'In die größere Einheit → geteilt durch ' + Z(f)) + ': <b>' + Z(von) + ' ' + e1 + ' = ' + Z(nach) + ' ' + e2 + '</b>.' + (j - i === 2 ? ' (Zwei Schritte: 1.000 · 1.000 = 1.000.000.)' : '');
      if (b === 0) return W(frage, Z(nach) + ' ' + e2, FZ(nach, runter ? [n * 100, n * 10, n * f / 1000 === n ? n * 100000 : n * f / 1000] : [von / 100, von / 10, von * 1000], ' ' + e2), warum);
      return T(frage, nach, warum, { nach: e2, consigne: ['Wandle um. Benutze die Umwandlungstabelle.'] });
    } },
    komma: { t: 'Kommazahlen umwandeln', gen: (b) => {
      const i = ganz(0, 2), runter = Math.random() < 0.5; let von, nach;
      if (runter) { const d = zufall([1, 2, 2, 3]); let k; do k = ganz(1, 10 ** d * 9); while (k % 10 === 0); von = rund(k / 10 ** d); nach = rund(von * 1000); }
      else { let k; do k = ganz(5, 9999); while (k % 1000 === 0); von = k; nach = rund(k / 1000); }
      const [e1, e2] = runter ? [EINH[i], EINH[i + 1]] : [EINH[i + 1], EINH[i]];
      const frage = B(Z(von) + ' ' + e1 + ' = ___ ' + e2), warum = (runter ? 'In die kleinere Einheit → mal 1.000: das Komma rückt <b>3 Stellen nach rechts</b>' : 'In die größere Einheit → geteilt durch 1.000: das Komma rückt <b>3 Stellen nach links</b>') + ' → <b>' + Z(von) + ' ' + e1 + ' = ' + Z(nach) + ' ' + e2 + '</b>.';
      if (b === 0) return W(frage, Z(nach) + ' ' + e2, FZ(nach, [nach * 10, nach / 10, runter ? von * 100 : von / 100], ' ' + e2), warum);
      return T(frage, nach, warum, { nach: e2, consigne: ['Wandle um. Benutze die Umwandlungstabelle.'] });
    } },
    liter: { t: 'Liter und Milliliter', gen: (b) => {
      const art = zufall(['l-cm3', 'ml-l', 'dm3-l', 'cm3-ml', 'l-ml', 'm3-l']); let von, nach, e1, e2, w;
      if (art === 'l-cm3') { von = zufall([ganz(2, 9), ganz(11, 95) / 10, ganz(1, 99) / 100]); nach = von * 1000; [e1, e2] = ['l', 'cm³']; w = '1 l = 1 dm³ = 1.000 cm³ → mal 1.000'; }
      else if (art === 'ml-l') { von = zufall([ganz(1, 9) * 100 + zufall([0, 50]), ganz(11, 99) * 10, ganz(1, 9) * 250]); nach = von / 1000; [e1, e2] = ['ml', 'l']; w = '1.000 ml = 1 l → geteilt durch 1.000'; }
      else if (art === 'dm3-l') { von = zufall([ganz(2, 60), ganz(11, 99) / 10]); nach = von; [e1, e2] = ['dm³', 'l']; w = '1 dm³ = 1 l → die Zahl bleibt gleich'; }
      else if (art === 'cm3-ml') { von = ganz(2, 999); nach = von; [e1, e2] = ['cm³', 'ml']; w = '1 cm³ = 1 ml → die Zahl bleibt gleich'; }
      else if (art === 'l-ml') { von = zufall([ganz(2, 9), ganz(11, 95) / 10]); nach = von * 1000; [e1, e2] = ['l', 'ml']; w = '1 l = 1.000 ml → mal 1.000'; }
      else { von = zufall([ganz(2, 60), ganz(11, 49) / 10]); nach = von * 1000; [e1, e2] = ['m³', 'l']; w = '1 m³ = 1.000 dm³ = 1.000 l → mal 1.000'; }
      von = rund(von); nach = rund(nach);
      const frage = B(Z(von) + ' ' + e1 + ' = ___ ' + e2), warum = w + ': <b>' + Z(von) + ' ' + e1 + ' = ' + Z(nach) + ' ' + e2 + '</b>.';
      if (b === 0) return W(frage, Z(nach) + ' ' + e2, FZ(nach, [nach * 10, nach / 10, nach === von ? von * 1000 : von, nach * 1000].map(rund), ' ' + e2), warum);
      return T(frage, nach, warum, { nach: e2, consigne: ['Wandle in Liter oder Milliliter um.'] });
    } },
    vergleichV: { t: 'Was ist mehr?', gen: () => {
      const gleich = Math.random() < 0.25, a = zufall([250, 500, 750, 1500, 2000, 2500, 3000, 330, 1250]), c = gleich ? a : zufall([a * 10, a / 10, a + 250, a - 250, a * 2].filter((x) => x > 0 && Number.isInteger(x)));
      const zeig = (ml) => { const e = zufall(ml >= 1000 ? ['l', 'dm³', 'cm³', 'ml'] : ['l', 'cm³', 'ml']); return Z(rund(ml / ML[e])) + ' ' + e; };
      let s1, s2; do { s1 = zeig(a); s2 = zeig(c); } while (s1 === s2 || s1.split(' ')[1] === s2.split(' ')[1]);
      const r = gleich ? 'gleich viel' : a > c ? s1 : s2;
      return W('Was ist <b>mehr</b>: ' + B(s1) + ' oder ' + B(s2) + '?', r, [], 'In ml: ' + s1 + ' = ' + Z(a) + ' ml, ' + s2 + ' = ' + Z(c) + ' ml → <b>' + r + '</b>.', { optionen: [s1, s2, 'gleich viel'] });
    } },
  },
  test: () => [['einheitV', 1], ['faktor1000', 1], ['umwandeln', 1], ['umwandeln', 1], ['umwandeln', 1], ['komma', 1], ['komma', 1], ['liter', 1], ['liter', 1], ['vergleichV', 1]],
  spiel: { t: 'Einheiten-Blitz', sy: '🥛', was: 'cm³, dm³ oder Liter? Was ist mehr? Tipp schnell.', karten: ['einheitV', 'faktor1000', 'vergleichV', 'liter'] },
};

// ---------- Etappe 6: Volumen von Körpern ----------
const FORM_V = { quader: 'V = a · b · c', wuerfel: 'V = a · a · a', prisma: 'V = g · h : 2 · Länge', zylinder: 'V = π · r · r · h' };
const E6 = {
  id: 'koerper', t: 'Volumen von Quader, Prisma, Zylinder', sy: '📦', farbe: '#ff8ac6', ex: 'Teil 6', punkte: 10,
  imTest: [['Berechne das Volumen.'], ['Wie viele Liter passen hinein?'], ['Rechne mit π ≈ 3,14.']],
  regeln: [
    { t: 'Quader und Würfel: V = a · b · c', kurz: 'Quader: <b>V = Länge · Breite · Höhe</b>. Würfel: <b>V = a · a · a</b>. Das Ergebnis hat eine Kubik-Einheit (cm³, m³).',
      html: () => lead('Ein <b>Quader</b> ist ein Körper wie ein Schuhkarton. Erst rechnest du, wie viele Würfel auf den Boden passen. Dann, wie viele Schichten übereinander passen.') +
        quaderBild(5, 3, 4, 'a = 5 cm', 'b = 3 cm', 'c = 4 cm') +
        SO(['Boden: Länge · Breite.', 'Mal die Höhe (Anzahl der Schichten).', 'Einheit: cm · cm · cm = <b>cm³</b>. Würfel: alle Kanten gleich → a · a · a.']) +
        BSP('der Quader im Bild', ['Boden: 5 · 3 = 15 Würfel', '4 Schichten: 15 · 4', 'V = <b>60 cm³</b>']) +
        regeln(['Würfel mit 4 cm Kante: V = 4 · 4 · 4 = <b>64 cm³</b>']) +
        achtung('Nicht addieren! 5 + 3 + 4 = 12 ist kein Volumen.') +
        soTest('Berechne das Volumen.', '', 'Quader 5 cm × 4 cm × 2 cm', '5 · 4 · 2 = <b>40 cm³</b>'),
      aufgaben: ['quader', 'wuerfel'] },
    { t: 'Gleiche Einheiten – und Liter', kurz: 'Alle Längen in derselben Einheit. Rechne in dm, dann sind dm³ gleich Liter: 2 m × 50 cm × 40 cm = 20 · 5 · 4 = 400 l.',
      html: () => lead('Stehen verschiedene Einheiten da, wandelst du zuerst um. Für Liter ist <b>dm</b> am praktischsten, weil 1 dm³ = 1 l.') +
        SO(['Wandle alle Längen in <b>dm</b> um (1 m = 10 dm, 10 cm = 1 dm).', 'Rechne Länge · Breite · Höhe.', 'Das Ergebnis in dm³ ist gleich viel in Liter.']) +
        BSP('Becken 2 m × 80 cm × 50 cm', ['in dm: 20 dm · 8 dm · 5 dm', '20 · 8 · 5 = 800 dm³', '= <b>800 l</b>']) +
        regeln(['Karton 50 cm × 30 cm × 40 cm = 60.000 cm³ = 60 dm³ = <b>60 l</b>']) +
        achtung('2 · 80 · 50 = 8.000 ist falsch – da sind m und cm gemischt.') +
        soTest('Wie viele Liter passen hinein?', '', 'Aquarium 60 cm × 30 cm × 40 cm', '6 dm · 3 dm · 4 dm = <b>72 l</b>'),
      aufgaben: ['quaderLiter', 'quaderLiter'] },
    { t: 'Prisma: Grundfläche mal Höhe', kurz: 'Für Quader, Prisma und Zylinder gilt <b>V = G · h</b>. Dreiecksprisma: G = g · h : 2, dann mal die Länge des Prismas.',
      html: () => lead('Ein <b>Prisma</b> hat vorne und hinten die gleiche Fläche. <b>G</b> ist diese Grundfläche, h die Höhe (oder Länge) des Körpers. Es gilt: <b>V = G · h</b>.') +
        prismaBild(6, 4, 10, 'g = 6 cm', 'h = 4 cm', 'Länge 10 cm') +
        SO(['Berechne die Grundfläche G (beim Dreieck: g · h : 2).', 'Nimm G mal die Länge des Prismas.', 'Einheit: cm³ oder m³.']) +
        BSP('das Prisma im Bild', ['Dreieck: G = 6 · 4 : 2 = 12 cm²', 'V = 12 · 10', '= <b>120 cm³</b>']) +
        regeln(['Zelt: Dreieck g = 2 m, h = 1,5 m, 3 m lang → G = 1,5 m² → V = <b>4,5 m³</b>']) +
        achtung('Beim Dreieck das <b>: 2</b> nicht vergessen!') +
        soTest('Berechne das Volumen.', '', 'Grundfläche G = 6 cm², Höhe h = 13 cm', 'V = 6 · 13 = <b>78 cm³</b>'),
      aufgaben: ['gh', 'prisma'] },
    { t: 'Zylinder: G = π · r · r', kurz: '<b>V = π · r · r · h</b> mit π ≈ 3,14. Ist der Durchmesser gegeben, rechnest du zuerst r = d : 2.',
      html: () => lead('Ein <b>Zylinder</b> (eine Dose) hat einen Kreis als Grundfläche.') +
        zylinderBild(3, 10, 'r', 'r = 3 cm', 'h = 10 cm') +
        SO(['Durchmesser gegeben? Erst r = d : 2.', 'Grundfläche: G = 3,14 · r · r.', 'V = G · h. Einheit: cm³ (= ml).']) +
        BSP('der Zylinder im Bild', ['G = 3,14 · 3 · 3 = 28,26 cm²', 'V = 28,26 · 10', '= <b>282,6 cm³</b> (≈ 283 ml)']) +
        regeln(['Dose mit d = 8 cm, h = 12 cm: r = 4 → V = 3,14 · 4 · 4 · 12 = <b>602,88 cm³</b>']) +
        achtung('Nicht mit dem Durchmesser rechnen! Erst r = d : 2.') +
        soTest('Berechne das Volumen. Rechne mit π ≈ 3,14.', '', 'Zylinder: r = 2 cm, h = 15 cm', '3,14 · 2 · 2 · 15 = <b>188,4 cm³</b>'),
      aufgaben: ['zylinder', 'welcherKoerper', 'zylinder'] },
  ],
  karten: {
    quader: { t: 'Volumen Quader', gen: (b) => {
      const a = ganz(2, 12), bb = ganz(2, 10), c = ganz(2, 10), e = zufall(['cm', 'cm', 'm']), V = a * bb * c, bild = quaderBild(a, bb, c, a + ' ' + e, bb + ' ' + e, c + ' ' + e);
      const warum = 'V = a · b · c = ' + a + ' · ' + bb + ' · ' + c + ' = <b>' + Z(V) + ' ' + e + '³</b>.';
      if (b === 0) return W('Berechne das Volumen des Quaders.', Z(V) + ' ' + e + '³', FZ(V, [a + bb + c, a * bb, 2 * (a * bb + bb * c + a * c), V * 2], ' ' + e + '³'), warum, { bild });
      return T('Berechne das Volumen des Quaders.', V, warum, { bild, nach: e + '³', consigne: ['Berechne das Volumen.'] });
    } },
    wuerfel: { t: 'Volumen Würfel', gen: (b) => {
      const a = ganz(2, 10), e = zufall(['cm', 'm']), V = a * a * a, bild = quaderBild(a, a, a, a + ' ' + e, a + ' ' + e, a + ' ' + e);
      const warum = 'Würfel: alle Kanten gleich → V = ' + a + ' · ' + a + ' · ' + a + ' = <b>' + Z(V) + ' ' + e + '³</b>.';
      if (b === 0) return W('Ein Würfel hat die Kante <b>' + a + ' ' + e + '</b>. Berechne das Volumen.', Z(V) + ' ' + e + '³', FZ(V, [3 * a, a * a, 6 * a * a, a * 3 * a], ' ' + e + '³'), warum, { bild });
      return T('Ein Würfel hat die Kante <b>' + a + ' ' + e + '</b>. Berechne das Volumen.', V, warum, { bild: b === 1 ? bild : undefined, nach: e + '³', consigne: ['Berechne das Volumen.'] });
    } },
    quaderLiter: { t: 'Wie viele Liter?', gen: (b) => {
      let frage, r, warum, falsch;
      if (Math.random() < 0.55) {
        const a = zufall([20, 30, 40, 50, 60, 80]), bb = zufall([10, 20, 25, 30, 40]), c = zufall([10, 20, 30, 40, 50]), V = a * bb * c; r = V / 1000;
        frage = 'Ein ' + zufall(['Aquarium', 'Karton', 'Behälter']) + ' (Quader) ist <b>' + a + ' cm</b> lang, <b>' + bb + ' cm</b> breit und <b>' + c + ' cm</b> hoch. Wie viele <b>Liter</b> passen hinein?';
        warum = 'In dm: ' + Z(a / 10) + ' · ' + Z(bb / 10) + ' · ' + Z(c / 10) + ' = <b>' + Z(r) + ' dm³ = ' + Z(r) + ' l</b>. (Oder: ' + Z(V) + ' cm³ = ' + Z(r) + ' l.)'; falsch = [V, V / 100, r * 10];
      } else {
        const a = ganz(1, 3), bb = zufall([40, 50, 60, 80]), c = zufall([30, 40, 50]); r = a * 10 * (bb / 10) * (c / 10);
        frage = 'Ein Becken (Quader) ist <b>' + a + ' m</b> lang, <b>' + bb + ' cm</b> breit und <b>' + c + ' cm</b> tief. Wie viele <b>Liter</b> passen hinein?';
        warum = 'Alles in dm: ' + a * 10 + ' dm · ' + Z(bb / 10) + ' dm · ' + Z(c / 10) + ' dm = <b>' + Z(r) + ' dm³ = ' + Z(r) + ' l</b>.'; falsch = [a * bb * c, r * 10, r / 10];
      }
      if (b === 0) return W(frage, Z(r) + ' l', FZ(r, falsch, ' l'), warum);
      return T(frage, r, warum, { nach: 'l', consigne: ['Wie viele Liter passen hinein?'] });
    } },
    prisma: { t: 'Volumen Dreiecksprisma', gen: (b) => {
      let g, hd; do { g = ganz(2, 10); hd = ganz(2, 9); } while ((g * hd) % 2);
      const L = ganz(3, 20), G = g * hd / 2, V = G * L, e = zufall(['cm', 'cm', 'm']), bild = prismaBild(g, hd, L, 'g = ' + g + ' ' + e, 'h = ' + hd + ' ' + e, 'Länge ' + L + ' ' + e);
      const warum = 'Grundfläche (Dreieck): G = ' + g + ' · ' + hd + ' : 2 = ' + Z(G) + ' ' + e + '². V = G · Länge = ' + Z(G) + ' · ' + L + ' = <b>' + Z(V) + ' ' + e + '³</b>.';
      if (b === 0) return W('Berechne das Volumen des Prismas.', Z(V) + ' ' + e + '³', FZ(V, [g * hd * L, (g + hd) * L, G + L, G * L * 3], ' ' + e + '³'), warum, { bild });
      return T('Berechne das Volumen des Prismas.', V, warum, { bild, nach: e + '³', consigne: ['Berechne das Volumen.'] });
    } },
    zylinder: { t: 'Volumen Zylinder', gen: (b) => {
      const r = ganz(1, 10), h = ganz(2, 20), mitD = Math.random() < 0.35, d = 2 * r, V = rund(3.14 * r * r * h), e = 'cm';
      const frage = 'Ein Zylinder hat ' + (mitD ? 'den Durchmesser <b>d = ' + d + ' cm</b>' : 'den Radius <b>r = ' + r + ' cm</b>') + ' und die Höhe <b>h = ' + h + ' cm</b>. Berechne das Volumen. Rechne mit ' + PI + '.';
      const warum = (mitD ? 'Zuerst r = ' + d + ' : 2 = ' + r + ' cm. ' : '') + 'G = 3,14 · ' + r + ' · ' + r + ' = ' + Z(rund(3.14 * r * r)) + ' cm². V = G · h = ' + Z(rund(3.14 * r * r)) + ' · ' + h + ' = <b>' + Z(V) + ' cm³</b>.';
      const bild = zylinderBild(r, h, mitD ? 'd' : 'r', (mitD ? 'd = ' + d : 'r = ' + r) + ' ' + e, 'h = ' + h + ' ' + e);
      if (b === 0) return W(frage, Z(V) + ' cm³', FZ(V, [3.14 * d * d * h, 6.28 * r * h, 3.14 * r * h, 3.14 * r * r].map(rund), ' cm³'), warum, { bild });
      return T(frage, V, warum, { bild: b === 1 ? bild : undefined, nach: 'cm³', consigne: ['Berechne das Volumen. Rechne mit π ≈ 3,14.'] });
    } },
    gh: { t: 'V = G · h', gen: (b) => {
      if (b >= 2 && Math.random() < 0.5) {
        const a = ganz(2, 12), bb = ganz(2, 10), h = ganz(2, 10), V = a * bb * h, frage = 'Ein Quader hat das Volumen <b>V = ' + V + ' cm³</b>. Der Boden ist <b>' + a + ' cm</b> lang und <b>' + bb + ' cm</b> breit. Wie hoch ist der Quader?';
        return T(frage, h, 'Boden: G = ' + a + ' · ' + bb + ' = ' + a * bb + ' cm². h = V : G = ' + V + ' : ' + a * bb + ' = <b>' + h + ' cm</b>. Probe: ' + a * bb + ' · ' + h + ' = ' + V + ' ✓', { nach: 'cm', consigne: ['Berechne die Höhe.'] });
      }
      const G = zufall([ganz(5, 40), ganz(5, 40), ganz(11, 49) / 2]), h = ganz(2, 20), V = rund(G * h), k = zufall(['Ein Prisma', 'Ein Zylinder', 'Ein Körper']);
      const frage = k + ' hat die Grundfläche <b>G = ' + Z(G) + ' cm²</b> und die Höhe <b>h = ' + h + ' cm</b>. Berechne das Volumen.', warum = 'V = G · h = ' + Z(G) + ' · ' + h + ' = <b>' + Z(V) + ' cm³</b>.';
      if (b === 0) return W(frage, Z(V) + ' cm³', FZ(V, [G + h, V / 2, G * h * h], ' cm³'), warum);
      return T(frage, V, warum, { nach: 'cm³', consigne: ['Berechne das Volumen.'] });
    } },
    welcherKoerper: { t: 'Welche Formel passt?', gen: () => {
      const art = zufall(['quader', 'wuerfel', 'prisma', 'zylinder']);
      const bild = { quader: quaderBild(6, 3, 4, 'a', 'b', 'c'), wuerfel: quaderBild(4, 4, 4, 'a', 'a', 'a'), prisma: prismaBild(6, 4, 8, 'g', 'h', 'Länge'), zylinder: zylinderBild(3, 7, 'r', 'r', 'h') }[art];
      const name = { quader: 'Quader', wuerfel: 'Würfel', prisma: 'Dreiecksprisma', zylinder: 'Zylinder' }[art];
      const opt = art === 'wuerfel' ? [FORM_V.wuerfel, 'V = 6 · a · a', FORM_V.prisma, FORM_V.zylinder] : [FORM_V.quader, FORM_V.wuerfel, FORM_V.prisma, FORM_V.zylinder];
      return W('Mit welcher Formel berechnest du das Volumen dieses Körpers?', FORM_V[art], [], 'Das ist ein <b>' + name + '</b> → <b>' + FORM_V[art] + '</b>.' + (art === 'wuerfel' ? ' (6 · a · a ist die Oberfläche, nicht das Volumen.)' : ''), { optionen: mischen(opt), bild });
    } },
  },
  test: () => [['quader', 1], ['quader', 1], ['wuerfel', 1], ['quaderLiter', 1], ['quaderLiter', 1], ['prisma', 1], ['prisma', 1], ['zylinder', 1], ['zylinder', 1], ['gh', 1]],
  spiel: { t: 'Körper-Blitz', sy: '📦', was: 'Welche Formel? Wie groß ist das Volumen? Tipp schnell.', karten: ['welcherKoerper', 'wuerfel', 'quader'] },
};

export default {
  code: 'TEST-MA7', fach: 'ma', nr: 7, titel: 'Gleichungen, Geld, Volumen', thema: 'Gleichungen lösen, Bankkonto und Zinsen, Volumeneinheiten und Volumen von Körpern', a1: '#0e7c66', a2: '#3fb89a', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Wo brauchst du Zinsen oder Liter im Alltag?'],
  belohnung: ['Hut „Waage“', { art: 'kopf', sy: '⚖️', wert: 'bucket', farbe: '#0e7c66' }],
};
