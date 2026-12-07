// Prüfungs-Training Mathe · Modul 2 „Dezimalzahlen, Größen und Geometrie“ (Inhalte: Mathe-Programm M2, tools/hefte/daten/mathe-programm.json)
// 6 Etappen = 6 Teile des Tests, zusammen 60 Punkte. Jede Karte erzeugt neue Zahlen; Stufe 0 = antippen, ab Stufe 1/2 = selbst rechnen.
import { esc, zufall, mischen, ganz, wahlAus, zahl, lead, achtung, trick, regeln, soTest, tabelle, zahlenstrahl, lineal, uhr, spaltenRechnung } from './pruefung-hilfe.js';

// ---------- kleine Bausteine ----------
const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [].concat(loesung).map(String), zahl: true, warum, ...x });
const Z = (n) => zahl(n);
const B = (t) => '<b class="pt-zahl">' + t + '</b>';
const geld = (x) => zahl(x, 2);
const rd = (x) => Math.round(x * 1e6) / 1e6;
const gross = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// falsche Antworten: nur echte positive Zahlen, die nicht gleich der Lösung sind
const anders = (r, xs) => xs.filter((x) => Number.isFinite(x) && x > 1e-9 && Math.abs(x - r) > 1e-9);
const stW = (k) => (k === 1 ? 'eine Stelle' : k + ' Stellen');
// Erklär-Bausteine: Schritte zum Nachmachen und ein vorgerechnetes Beispiel mit allen Zwischenschritten
const SO = (schritte) => '<div class="pf-regeln"><p><b>So gehst du vor:</b></p>' + schritte.map((s, i) => '<p>' + (i + 1) + '. ' + s + '</p>').join('') + '</div>';
const BSP = (titel, zeilen) => '<div class="pf-regeln pt-bsp"><p><b>✏️ Beispiel: ' + titel + '</b></p>' + zeilen.map((z) => '<p>' + z + '</p>').join('') + '</div>';
// Rechenweg Spalte für Spalte (Zahlen in Hundertsteln: h, z, E, Z, H)
const SPK = ['h', 'z', 'E', 'Z', 'H', 'T'];
function plusWeg(a, c) {
  const A = String(a), C = String(c), n = Math.max(A.length, C.length), out = []; let ue = 0;
  for (let i = 0; i < n; i++) {
    const x = +(A[A.length - 1 - i] || 0), y = C[C.length - 1 - i], sum = x + (y ? +y : 0) + ue;
    out.push(SPK[i] + ': ' + (!y && !ue ? x : x + (y ? ' + ' + y : '') + (ue ? ' + 1' : '') + ' = ' + sum + (sum >= 10 ? ' → ' + (sum % 10) + ' hin, 1 im Sinn' : '')));
    ue = sum >= 10 ? 1 : 0;
  }
  if (ue) out.push(SPK[n] + ': 1');
  return out.join(' · ');
}
function minusWeg(a, c) {
  const A = String(a), C = String(c), out = []; let bo = 0;
  for (let i = 0; i < A.length; i++) {
    const d = +A[A.length - 1 - i], y = +(C[C.length - 1 - i] || 0), x = d - bo;
    if (x < 0) { out.push(SPK[i] + ': die 0 hat abgegeben → borgen: 10 − 1 = 9, 9 − ' + y + ' = ' + (9 - y)); bo = 1; }
    else if (x < y) { out.push(SPK[i] + ': ' + x + ' − ' + y + ' geht nicht → borgen: ' + (x + 10) + ' − ' + y + ' = ' + (x + 10 - y)); bo = 1; }
    else { if (i < Math.max(3, C.length) || x || bo) out.push(SPK[i] + ': ' + x + ' − ' + y + ' = ' + (x - y)); bo = 0; }
  }
  return out.join(' · ');
}
// Bruch übereinander (nur in Fragen und Erklärungen; in Antworten und Optionen: 3/4)
const BR = (z, n) => '<span style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;margin:0 .15em;font-size:.92em"><span>' + z + '</span><span style="border-top:2px solid currentColor;padding:0 .2em">' + n + '</span></span>';
const ggT = (a, b) => (b ? ggT(b, a % b) : a);
// alle richtigen Schreibweisen eines Bruchs (auch gekürzt), z. B. 2/4 → 2/4, 1/2
const bL = (z, n) => { const g = ggT(z, n), out = []; for (let t = 1; t <= g; t++) if (g % t === 0) out.push(z / t + '/' + n / t, z / t + ' / ' + n / t); return out; };
// Tabelle ohne Kopfspalte: kopf = [Text | [Text, Spalten]], zeilen = [[Zelle, …]]
const tafel = (kopf, zeilen) => '<div class="pt-tab-wrap"><table class="pt-tab pt-umw"><tr>' + kopf.map((k) => (Array.isArray(k) ? '<th colspan="' + k[1] + '">' + k[0] + '</th>' : '<th>' + k + '</th>')).join('') + '</tr>' +
  zeilen.map((z) => '<tr>' + z.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</table></div>';
// Stellenwerttafel für Dezimalzahlen: '3,45' → H Z E , z h
const dezTafel = (xs) => tafel(['H', 'Z', 'E', ',', 'z', 'h'], xs.map((s) => { const [g, d = ''] = s.split(','); return [...g.padStart(3, ' ').split(''), ',', ...d.padEnd(2, ' ').split('')].map((c) => (c === ' ' ? '' : c)); }));

// ---------- SVG-Bilder (weißer Hintergrund, dunkle Schrift) ----------
const r1 = (x) => Math.round(x * 10) / 10;
const SVG = (w, h, inhalt, label) => '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" class="pt-svg" role="img" aria-label="' + esc(label) + '"><rect x="1" y="1" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="12" fill="#fff" stroke="#d8dce6"/>' + inhalt + '</svg>';
const TX = (x, y, t, o = {}) => '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + (o.s || 16) + '" font-weight="' + (o.w || 800) + '" text-anchor="' + (o.a || 'middle') + '" fill="' + (o.f || '#1d2233') + '">' + t + '</text>';
const LN = (x1, y1, x2, y2, o = {}) => '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + (o.f || '#1d2233') + '" stroke-width="' + (o.w || 3) + '" stroke-linecap="round"' + (o.d ? ' stroke-dasharray="' + o.d + '"' : '') + '/>';
const FARBE = '#ff9f6b';
// Kreis in n gleiche Teile, k gefärbt
function kreisBild(n, k, px = 150) {
  const c = 80, r = 64, p = (a) => r1(c + r * Math.cos(a)) + ' ' + r1(c + r * Math.sin(a));
  let s = '';
  for (let i = 0; i < n; i++) { const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / n, a1 = a0 + (2 * Math.PI) / n; s += '<path d="M' + c + ' ' + c + ' L' + p(a0) + ' A' + r + ' ' + r + ' 0 0 1 ' + p(a1) + ' Z" fill="' + (i < k ? FARBE : '#fff') + '" stroke="#1d2233" stroke-width="2.5"/>'; }
  return SVG(160, 160, s, 'Kreis in ' + n + ' gleichen Teilen').replace('width="160" height="160"', 'width="' + px + '" height="' + px + '"');
}
// Streifen in n gleiche Teile, k gefärbt (verteilt: gefärbte Teile nicht nebeneinander)
function streifenBild(n, k, verteilt = false) {
  const w = 300, x0 = 20, an = verteilt ? mischen(Array.from({ length: n }, (_, i) => i)).slice(0, k) : Array.from({ length: k }, (_, i) => i);
  let s = '';
  for (let i = 0; i < n; i++) s += '<rect x="' + r1(x0 + (i * w) / n) + '" y="20" width="' + r1(w / n) + '" height="50" fill="' + (an.includes(i) ? FARBE : '#fff') + '" stroke="#1d2233" stroke-width="2.5"/>';
  return SVG(340, 90, s, 'Streifen in ' + n + ' gleichen Teilen');
}
// zwei gleich lange Streifen untereinander (zum Vergleichen)
function zweiStreifen(z1, n1, z2, n2) {
  const zeile = (z, n, y) => { let s = TX(34, y + 30, z + '/' + n, { s: 18 }); for (let i = 0; i < n; i++) s += '<rect x="' + r1(70 + (i * 260) / n) + '" y="' + y + '" width="' + r1(260 / n) + '" height="44" fill="' + (i < z ? FARBE : '#fff') + '" stroke="#1d2233" stroke-width="2.5"/>'; return s; };
  return SVG(350, 130, zeile(z1, n1, 14) + zeile(z2, n2, 72), 'Zwei Streifen');
}
// Winkel mit Scheitel in der Mitte; dreh = Richtung des ersten Schenkels in Grad
function winkelBild(grad, dreh, kaestchen = true, { cx = 120, cy = 110, L = 92 } = {}) {
  const R = 34, a0 = (dreh * Math.PI) / 180, a1 = ((dreh + grad) * Math.PI) / 180;
  const P = (a, r) => [cx + r * Math.cos(a), cy - r * Math.sin(a)], q = (pt) => r1(pt[0]) + ' ' + r1(pt[1]);
  let s = '';
  if (grad === 90 && kaestchen) { const u = P(a0, 18), v = P(a1, 18); s += '<path d="M' + q(u) + ' L' + q([u[0] + v[0] - cx, u[1] + v[1] - cy]) + ' L' + q(v) + '" fill="none" stroke="#e0507a" stroke-width="3"/>'; }
  else s += '<path d="M' + cx + ' ' + cy + ' L' + q(P(a0, R)) + ' A' + R + ' ' + R + ' 0 0 0 ' + q(P(a1, R)) + ' Z" fill="#e0507a" fill-opacity=".3" stroke="#e0507a" stroke-width="3"/>';
  s += LN(cx, cy, ...P(a0, L), { w: 4 }) + LN(cx, cy, ...P(a1, L), { w: 4 }) + '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="#1d2233"/>';
  return SVG(240, 220, s, 'Winkel');
}
// Rechteck oder Quadrat mit Seitenlängen
function rechteckBild(l, br, e, quadrat = false) {
  const k = Math.min(230 / l, 110 / br), w = l * k, h = br * k, x0 = 30 + (230 - w) / 2, y0 = 18 + (110 - h) / 2, m = 12;
  const ecke = (x, y, dx, dy) => '<path d="M' + r1(x + dx * m) + ' ' + r1(y) + ' L' + r1(x + dx * m) + ' ' + r1(y + dy * m) + ' L' + r1(x) + ' ' + r1(y + dy * m) + '" fill="none" stroke="#8a90a2" stroke-width="1.5"/>';
  return SVG(340, 170, '<rect x="' + r1(x0) + '" y="' + r1(y0) + '" width="' + r1(w) + '" height="' + r1(h) + '" fill="#5ec8ff" fill-opacity=".22" stroke="#1d2233" stroke-width="3"/>' +
    ecke(x0, y0, 1, 1) + ecke(x0 + w, y0, -1, 1) + ecke(x0, y0 + h, 1, -1) + ecke(x0 + w, y0 + h, -1, -1) +
    TX(x0 + w / 2, y0 + h + 24, zahl(l) + ' ' + e) + (quadrat ? '' : TX(x0 + w + 8, y0 + h / 2 + 6, zahl(br) + ' ' + e, { a: 'start' })), quadrat ? 'Quadrat' : 'Rechteck');
}
// Dreieck mit den Seiten a, b (links), c (unten) – maßstabsgetreu
const dreieckXY = (a, b, c) => { const x = (b * b + c * c - a * a) / (2 * c); return [x, Math.sqrt(Math.max(0, b * b - x * x))]; };
function dreieckBild(a, b, c, e) {
  const [x, y] = dreieckXY(a, b, c), mi = Math.min(0, x), ma = Math.max(c, x), k = Math.min(230 / (ma - mi), 120 / y);
  const P = [[0, 0], [c, 0], [x, y]].map(([px, py]) => [55 + (px - mi) * k + (230 - (ma - mi) * k) / 2, 150 - py * k]);
  const G = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3];
  const lab = (i, j, t) => { const mx = (P[i][0] + P[j][0]) / 2, my = (P[i][1] + P[j][1]) / 2, dx = mx - G[0], dy = my - G[1], d = Math.hypot(dx, dy) || 1; const o = 20 + Math.abs(dx / d) * 16; return TX(mx + (dx / d) * o, my + (dy / d) * o + 6, t, { s: 15 }); };
  return SVG(340, 180, '<path d="M' + P.map((p) => r1(p[0]) + ' ' + r1(p[1])).join(' L') + ' Z" fill="#7dffb0" fill-opacity=".25" stroke="#1d2233" stroke-width="3"/>' +
    lab(0, 1, zahl(c) + ' ' + e) + lab(1, 2, zahl(a) + ' ' + e) + lab(0, 2, zahl(b) + ' ' + e), 'Dreieck');
}
const dick = (a, b, c) => { const [, y] = dreieckXY(a, b, c); return y / Math.max(a, b, c) >= 0.3; };

// ---------- Etappe 1: Dezimalzahlen verstehen ----------
const STD = [[1, 'Zehner', 10], [0, 'Einer', 1], [-1, 'Zehntel', 0.1], [-2, 'Hundertstel', 0.01]];
// Zahl g,zh mit unterstrichener Ziffer an Stelle p (1 = Zehner, 0 = Einer, −1 = Zehntel, −2 = Hundertstel)
function dezMarkiert(g, z, h, p) {
  const gs = String(g).split(''), mk = (c, q) => (q === p ? '<u>' + c + '</u>' : c);
  return gs.map((c, i) => mk(c, gs.length - 1 - i)).join('') + ',' + mk(z, -1) + mk(h, -2);
}
const E1 = {
  id: 'dezimal', t: 'Dezimalzahlen verstehen', sy: '🔢', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 10,
  imTest: [['Welchen Wert hat die unterstrichene Ziffer?'], ['Schreib als Dezimalzahl.'], ['Setze <, > oder = ein. Ordne die Zahlen.']],
  regeln: [
    { t: 'Das Komma trennt Ganze und Teile', kurz: 'Links vom Komma die <b>Ganzen</b>, rechts die <b>Teile</b>: 1. Stelle = Zehntel (0,1), 2. Stelle = Hundertstel (0,01).',
      html: () => lead('Eine <b>Dezimalzahl</b> ist eine Zahl mit Komma. Links vom Komma stehen die <b>Ganzen</b>, rechts davon die <b>Teile</b> eines Ganzen.') +
        dezTafel(['3,45', '12,7', '0,05']) +
        SO(['Steht die Ziffer <b>vor</b> dem Komma? Dann wie bei ganzen Zahlen: Einer (1), Zehner (10).', 'Steht sie <b>nach</b> dem Komma: 1. Stelle = <b>Zehntel</b> (0,1), 2. Stelle = <b>Hundertstel</b> (0,01).', 'Rechne: Wert = Ziffer · Stellenwert.']) +
        BSP('Welchen Wert hat die 5 in 3,45?', ['3,45 = 3 Ganze · 4 Zehntel · 5 Hundertstel', 'Die 5 steht an der 2. Stelle nach dem Komma → Hundertstel', '5 · 0,01 = <b>0,05</b>']) +
        trick('Denk an Geld: 3,45 € = 3 Euro, 4 Münzen zu 10 Cent und 5 Cent.') +
        achtung('Gefragt ist der <b>Wert</b>: Die 7 in 4,73 ist <b>0,7</b> wert – nicht 7 und nicht 70.') +
        soTest('Welchen Wert hat die unterstrichene Ziffer?', '', B('4,<u>7</u>3'), '0,7 (7 Zehntel)'),
      aufgaben: ['wert', 'wert'] },
    { t: 'Aus Teilen bauen – die Null hält den Platz', kurz: '3 Ganze und 9 Hundertstel = <b>3,09</b>. Fehlen die Zehntel, steht dort eine <b>0</b>.',
      html: () => lead('Du baust eine Dezimalzahl aus Ganzen, Zehnteln und Hundertsteln. Jede Ziffer kommt an ihren Platz.') +
        SO(['Schreib die <b>Ganzen</b>, dann das Komma.', 'Schreib die <b>Zehntel</b> an die 1. Stelle nach dem Komma.', 'Schreib die <b>Hundertstel</b> an die 2. Stelle. Keine Zehntel? Dann steht an der 1. Stelle eine <b>0</b>.']) +
        dezTafel(['6,73', '3,09', '5,2']) +
        BSP('3 Ganze und 9 Hundertstel', ['Ganze: 3 → 3,', 'Zehntel: keine → 0 → 3,0', 'Hundertstel: 9 → <b>3,09</b>']) +
        achtung('3 Ganze und 9 Hundertstel ist <b>nicht</b> 3,9! Die 9 gehört an die 2. Stelle nach dem Komma.') +
        soTest('Schreib als Dezimalzahl.', '', '4 Ganze, 0 Zehntel und 6 Hundertstel', '4,06'),
      aufgaben: ['bauen', 'bauen'] },
    { t: 'Nullen am Ende', kurz: 'Eine <b>0 am Ende</b> nach dem Komma ändert nichts: 3,5 = 3,50. Eine 0 direkt nach dem Komma ändert viel: 3,05.',
      html: () => lead('Eine Null <b>am Ende</b> nach dem Komma ändert den Wert nicht. Eine Null <b>direkt nach dem Komma</b> ändert ihn sehr wohl.') +
        SO(['Schau, wo die 0 steht.', '0 <b>am Ende</b> nach dem Komma → gleich viel: 3,5 = 3,50 = 3,500.', '0 <b>direkt nach dem Komma</b> → nicht gleich: 3,05 ist kleiner als 3,5.', 'Ganze Zahl? Sie hat ein verstecktes Komma: 12 = 12,0 = 12,00.']) +
        BSP('Welche Zahl ist gleich groß wie 2,3?', ['2,30: 0 am Ende → gleich ✓', '2,03: 0 direkt nach dem Komma → nur 3 Hundertstel ✗', '23 und 0,23: das Komma ist woanders ✗', '→ <b>2,30</b>']) +
        achtung('Bei einer ganzen Zahl ohne Komma ändert eine 0 hinten alles: 28 und 280 sind nicht gleich. Gleich ist <b>28,00</b>.') +
        soTest('Schreib mit zwei Stellen nach dem Komma.', '', '15,7', '<b>15,70</b>'),
      aufgaben: ['gleich', 'gleich'] },
    { t: 'Dezimalzahlen am Zahlenstrahl', kurz: 'Von 2 bis 3 sind es 10 kleine Schritte zu je <b>0,1</b>: 2,1 · 2,2 … 2,9.',
      html: () => lead('Zwischen zwei ganzen Zahlen liegen 10 kleine Schritte. Jeder Schritt ist ein Zehntel: <b>0,1</b>.') +
        zahlenstrahl(2, 3, 0.1, [[2.7, '?']], { beschriften: (v, i) => i % 5 === 0 }) +
        SO(['Lies die Zahl am Anfang ab, z. B. 2.', 'Bestimme einen Schritt: Von 2 bis 3 sind es 10 Schritte → 1 Schritt = 0,1.', 'Zähl die Schritte bis zum Pfeil: Anfang + Schritte · 0,1.']) +
        BSP('der Pfeil im Bild', ['Anfang: 2', '7 Schritte zu je 0,1 → 0,7', '2 + 0,7 = <b>2,7</b>']) +
        achtung('Geht der Strahl nur von 4,5 bis 4,6, ist ein Schritt <b>0,01</b>: 7 Schritte → 4,5 + 0,07 = 4,57.') +
        soTest('Welche Zahl zeigt der Pfeil?', '', 'Pfeil wie im Bild oben', '<b>2,7</b>'),
      aufgaben: ['strahl', 'strahl'] },
    { t: 'Vergleichen und ordnen', kurz: 'Erst die Ganzen vergleichen, dann <b>gleich lang machen</b> (0,4 = 0,40) und Stelle für Stelle vergleichen: 0,4 > 0,25.',
      html: () => lead('Dezimalzahlen vergleichst du wie Geldbeträge: erst die Euro, dann die Cent.') +
        SO(['Vergleiche zuerst die <b>Ganzen</b>: 3,1 &gt; 2,9, weil 3 &gt; 2.', 'Ganze gleich? Mach beide <b>gleich lang</b> mit Nullen: 0,4 → 0,40.', 'Vergleiche von links: erst die Zehntel, dann die Hundertstel.']) +
        BSP('2,7 ▢ 2,65', ['Ganze: 2 = 2', 'gleich lang machen: 2,70 und 2,65', 'Zehntel: 7 &gt; 6 → <b>2,7 &gt; 2,65</b>']) +
        achtung('Mehr Ziffern heißt <b>nicht</b> größer! 0,25 hat mehr Ziffern als 0,4 – ist aber kleiner.') +
        trick('Denk an Geld: 0,40 € (40 Cent) ist mehr als 0,25 € (25 Cent).') +
        soTest('Ordne die Zahlen von klein nach groß.', '', '3,4 · 3,08 · 3,39', '3,08 &lt; 3,39 &lt; 3,4'),
      aufgaben: ['vergleich', 'vergleich', 'ordnen'] },
  ],
  karten: {
    wert: { t: 'Wert einer Ziffer', gen: (b) => {
      const g = zufall([ganz(1, 9), ganz(10, 99)]), z = ganz(0, 9), h = ganz(1, 9);
      const ps = [[0, g % 10], [-1, z], [-2, h]].concat(g >= 10 ? [[1, Math.floor(g / 10)]] : []), kand = ps.filter(([, d]) => d > 0), nach = kand.filter(([q]) => q < 0);
      const [p, d] = Math.random() < 0.75 ? zufall(nach) : zufall(kand), st = STD.find((s) => s[0] === p), w = rd(d * st[2]);
      const frage = 'Welchen Wert hat die unterstrichene Ziffer? ' + B(dezMarkiert(g, z, h, p));
      const warum = 'Die ' + d + ' steht ' + (p < 0 ? 'an der ' + -p + '. Stelle nach dem Komma' : 'vor dem Komma') + ' → <b>' + st[1] + '</b> → ' + d + ' · ' + Z(st[2]) + ' = <b>' + Z(w) + '</b>.';
      if (b === 0) return W(frage, Z(w), anders(w, [rd(w * 10), rd(w / 10), d, rd(w * 100)]).map(Z), warum);
      return T(frage, Z(w), warum, { consigne: ['Welchen Wert hat die unterstrichene Ziffer?'] });
    } },
    bauen: { t: 'Aus Ganzen, Zehnteln und Hundertsteln', gen: (b) => {
      const g = ganz(1, 25), z = Math.random() < 0.4 ? 0 : ganz(1, 9), h = ganz(1, 9), w = rd(g + z / 10 + h / 100);
      const teile = [g + (g === 1 ? ' Ganzes' : ' Ganze')].concat(z || Math.random() < 0.5 ? [z + ' Zehntel'] : [], [h + ' Hundertstel']);
      const frage = 'Schreib als Dezimalzahl: <b>' + teile.slice(0, -1).join(', ') + ' und ' + teile[teile.length - 1] + '</b>';
      const warum = 'Erst die Ganzen (' + g + '), dann das Komma. ' + z + ' Zehntel an die 1. Stelle, ' + h + ' Hundertstel an die 2. Stelle → <b>' + zahl(w, 2) + '</b>.' + (z ? '' : ' Die 0 hält den Zehntel-Platz frei.');
      if (b === 0) return W(frage, zahl(w, 2), anders(w, [rd(g + h / 10 + z / 100), g * 100 + z * 10 + h, rd(g + z / 10 + h / 1000), rd(g + h / 10)]).map(Z), warum);
      return T(frage, zahl(w, 2), warum, { consigne: ['Schreib als Dezimalzahl.'] });
    } },
    gleich: { t: 'Gleich viel: 3,5 = 3,50', gen: (b) => {
      if (b < 2) {
        if (Math.random() < 0.7) {
          const g = ganz(1, 20), z = ganz(1, 9), w = rd(g + z / 10), s = zahl(w, 1);
          return W('Welche Zahl ist <b>gleich groß</b> wie ' + B(s) + '?', zahl(w, 2), [zahl(rd(g + z / 100), 2), Z(g * 10 + z), zahl(rd(w / 10), 2)],
            'Eine 0 <b>am Ende</b> ändert nichts: ' + s + ' = <b>' + zahl(w, 2) + '</b>. Bei ' + zahl(rd(g + z / 100), 2) + ' steht die 0 direkt nach dem Komma – das sind nur ' + z + ' Hundertstel.');
        }
        const n = ganz(2, 30);
        return W('Welche Zahl ist <b>gleich groß</b> wie ' + B(Z(n)) + '?', n + ',00', [Z(rd(n / 10)), Z(rd(n / 100)), Z(n * 10)], 'Jede ganze Zahl hat ein verstecktes Komma: ' + n + ' = ' + n + ',0 = <b>' + n + ',00</b>.');
      }
      const ganzZ = Math.random() < 0.35, n = ganz(2, 30), w = rd(ganz(1, 20) + ganz(1, 9) / 10), ziel = ganzZ ? n + ',00' : zahl(w, 2), von = ganzZ ? String(n) : zahl(w, 1);
      return T('Schreib ' + B(von) + ' mit <b>zwei</b> Stellen nach dem Komma.', ziel, 'Eine 0 am Ende ändert den Wert nicht: ' + von + ' = <b>' + ziel + '</b>.', { zahl: false, consigne: ['Schreib mit zwei Stellen nach dem Komma.'] });
    } },
    strahl: { t: 'Zahlenstrahl mit Komma', gen: (b) => {
      const fein = b >= 2 && Math.random() < 0.4, s = fein ? 0.01 : 0.1, a = fein ? rd(ganz(0, 9) + ganz(0, 9) / 10) : ganz(0, 9), k = zufall([1, 2, 3, 4, 6, 7, 8, 9]), v = rd(a + k * s), e = rd(a + 10 * s);
      const bild = zahlenstrahl(a, e, s, [[v, '?']], { beschriften: (x, i) => i % 5 === 0 });
      const warum = 'Von ' + Z(a) + ' bis ' + Z(e) + ' sind es 10 kleine Schritte – jeder Schritt ist <b>' + Z(s) + '</b>. Der Pfeil steht beim ' + k + '. Strich: ' + Z(a) + ' + ' + k + ' · ' + Z(s) + ' = <b>' + Z(v) + '</b>.';
      if (b === 0) return W('Welche Zahl zeigt der Pfeil?', Z(v), anders(v, [rd(v + s), rd(v - s), rd(a + (k * s) / 10), rd(a + k)]).map(Z), warum, { bild });
      return T('Welche Zahl zeigt der Pfeil?', Z(v), warum, { bild, consigne: ['Welche Zahl zeigt der Pfeil?'] });
    } },
    vergleich: { t: '<, > oder =', gen: () => {
      const g = ganz(0, 12), art = zufall(['lang', 'lang', 'zehntel', 'ganz', 'gleich']);
      let X, Y, dx = 2, dy = 2;   // Werte in Hundertsteln, Stellen nach dem Komma
      if (art === 'lang') { X = g * 100 + ganz(1, 9) * 10; dx = 1; do { Y = g * 100 + ganz(1, 99); } while (Y % 10 === 0); }
      else if (art === 'zehntel') { const t = ganz(0, 9), h1 = ganz(1, 9); let h2; do { h2 = ganz(1, 9); } while (h2 === h1); X = g * 100 + t * 10 + h1; Y = g * 100 + t * 10 + h2; }
      else if (art === 'ganz') { X = g * 100 + ganz(5, 9) * 10; dx = 1; Y = (g + 1) * 100 + ganz(1, 4) * 10; dy = 1; }
      else { X = g * 100 + ganz(1, 9) * 10; dx = 1; Y = X; }
      if (Math.random() < 0.5) [X, Y, dx, dy] = [Y, X, dy, dx];
      const sx = zahl(X / 100, dx), sy = zahl(Y / 100, dy), r = X < Y ? '<' : X > Y ? '>' : '=', op = X < Y ? ' &lt; ' : X > Y ? ' &gt; ' : ' = ';
      const ga = Math.floor(X / 100), gb = Math.floor(Y / 100);
      const grund = X === Y ? 'Alle Ziffern sind gleich – die 0 am Ende ändert nichts.' : ga !== gb ? 'Erst die Ganzen: ' + ga + op + gb + '.'
        : Math.floor(X / 10) !== Math.floor(Y / 10) ? 'Ganze gleich, dann die Zehntel: ' + (Math.floor(X / 10) % 10) + op + (Math.floor(Y / 10) % 10) + '.' : 'Ganze und Zehntel gleich, dann die Hundertstel: ' + (X % 10) + op + (Y % 10) + '.';
      return W(B(sx) + ' ▢ ' + B(sy) + '<br>Setze &lt;, &gt; oder = ein.', r, [], 'Gleich lang machen: ' + zahl(X / 100, 2) + ' und ' + zahl(Y / 100, 2) + '. ' + grund + ' Also: <b>' + sx + op + sy + '</b>', { optionen: ['<', '>', '='], consigne: ['Setze <, > oder = ein.'] });
    } },
    ordnen: { t: 'Dezimalzahlen ordnen', gen: (b) => {
      const g = ganz(0, 5), z1 = ganz(2, 8), x1 = g * 100 + z1 * 10, x3 = g * 100 + ganz(1, 9);
      let x2, x4; do { x2 = g * 100 + ganz(11, z1 * 10 - 1); } while (x2 % 10 === 0);
      if (Math.random() < 0.5) x4 = (g + 1) * 100 + ganz(1, 9) * 10; else do { x4 = g * 100 + ganz(z1 * 10 + 1, 99); } while (x4 % 10 === 0);
      const S = (x) => zahl(x / 100), auf = [x3, x2, x1, x4], warum = 'Gleich lang machen: ' + auf.map((x) => zahl(x / 100, 2)).join(' &lt; ') + ' → <b>' + auf.map(S).join(' &lt; ') + '</b>.';
      if (b === 0) return W('Welche Zahl ist die <b>größte</b>?', S(x1), [S(x2), S(x3)], 'Gleich lang machen: ' + [x3, x2, x1].map((x) => zahl(x / 100, 2)).join(' &lt; ') + '. Die größte ist <b>' + S(x1) + '</b> – auch wenn sie weniger Ziffern hat.', { optionen: mischen([x1, x2, x3].map(S)) });
      if (b === 1) return W('Welche Zahl ist die <b>kleinste</b>?', S(x3), [S(x1), S(x2), S(x4)], warum + ' Die 0 direkt nach dem Komma macht ' + S(x3) + ' am kleinsten.', { optionen: mischen(auf.map(S)) });
      return { typ: 'kacheln', frage: 'Ordne von <b>klein</b> nach <b>groß</b>.', kacheln: mischen(auf.map(S)), folge: auf.map(S), warum, consigne: ['Ordne die Zahlen von klein nach groß.'] };
    } },
  },
  test: () => [['wert', 1], ['wert', 1], ['bauen', 1], ['gleich', 1], ['strahl', 2], ['vergleich', 1], ['vergleich', 1], ['ordnen', 2]],
  spiel: { t: 'Komma-Blitz', sy: '⚡', was: 'Welcher Wert? Welche Zahl zeigt der Pfeil? Größer oder kleiner? Tipp schnell.', karten: ['wert', 'gleich', 'strahl', 'vergleich'] },
};

// ---------- Etappe 2: Mit Dezimalzahlen rechnen ----------
// typische Fehler beim schriftlichen Rechnen (Werte in Hundertsteln)
const ohneUeb = (A, C) => { const a = String(A).padStart(7, '0'), c = String(C).padStart(7, '0'); return Number(a.split('').map((x, i) => (+x + +c[i]) % 10).join('')); };
const kvg = (A, C) => { const a = String(A).padStart(7, '0'), c = String(C).padStart(7, '0'); return Number(a.split('').map((x, i) => Math.abs(+x - +c[i])).join('')); };
const WAREN = [['ein Heft', 120, 290], ['einen Kugelschreiber', 85, 250], ['ein Sandwich', 250, 480], ['einen Saft', 90, 220], ['ein Comic', 450, 990], ['eine Kinokarte', 750, 1150], ['einen Ball', 899, 1999], ['ein Buch', 790, 1590], ['eine Mütze', 590, 1490], ['ein Stück Kuchen', 180, 350]];   // Preise in Cent
const E2 = {
  id: 'rechnen', t: 'Mit Dezimalzahlen rechnen', sy: '🧮', farbe: '#ffd166', ex: 'Teil 2', punkte: 12,
  imTest: [['Rechne. Schreib Komma unter Komma.'], ['Rechne mit Geld.'], ['Rechne mal und geteilt durch 10, 100, 1.000.']],
  regeln: [
    { t: 'Plus: Komma unter Komma', kurz: '<b>Komma unter Komma!</b> Fehlende Stellen mit 0 auffüllen: 3,5 + 2,75 → 3,50 + 2,75 = 6,25.',
      html: () => lead('Bei Dezimalzahlen schreibst du <b>Komma unter Komma</b>. Dann rechnest du wie bei ganzen Zahlen.') +
        SO(['Mach beide Zahlen gleich lang: 3,5 → 3,50.', 'Schreib sie untereinander: Komma unter Komma.', 'Rechne von rechts, mit Übertrag.', 'Setz das Komma im Ergebnis genau unter die anderen Kommas.']) +
        spaltenRechnung(['3,50', '2,75'], '+', { ergebnis: '6,25', uebertrag: ' 1   ' }) +
        BSP('3,5 + 2,75', ['gleich lang: <b>3,50 + 2,75</b>', 'Hundertstel: 0 + 5 = 5', 'Zehntel: 5 + 7 = 12 → 2 hin, 1 im Sinn', 'Einer: 3 + 2 + 1 = 6 → <b>6,25</b>']) +
        achtung('Nicht die Zahlen rechts bündig schreiben! 3,5 + 2,75 ist <b>nicht</b> 3,10. Komma unter Komma!') +
        soTest('Rechne. Schreib Komma unter Komma.', '', '4,8 + 2,65', '4,80 + 2,65 = <b>7,45</b>'),
      aufgaben: ['plus', 'plus'] },
    { t: 'Minus: gleich lang machen und borgen', kurz: 'Erst gleich lang machen: 6,4 − 2,85 → 6,40 − 2,85 = <b>3,55</b>. Bei ganzen Zahlen: 10 = 10,00.',
      html: () => lead('Beim Minus steht die größere Zahl oben – Komma unter Komma.') +
        SO(['Mach beide Zahlen gleich lang. Ganze Zahl? 10 = 10,00.', 'Schreib sie untereinander: Komma unter Komma.', 'Rechne von rechts. Reicht eine Ziffer nicht: <b>10 borgen</b>, die Ziffer links daneben wird 1 kleiner.', 'Probe mit Plus.']) +
        spaltenRechnung(['6,40', '2,85'], '−', { ergebnis: '3,55' }) +
        BSP('6,4 − 2,85', ['gleich lang: <b>6,40 − 2,85</b>', 'Hundertstel: 0 − 5 geht nicht → 10 − 5 = <b>5</b>. Die 4 Zehntel werden 3.', 'Zehntel: 3 − 8 geht nicht → 13 − 8 = <b>5</b>. Die 6 Einer werden 5.', 'Einer: 5 − 2 = <b>3</b> → <b>3,55</b> · Probe: 3,55 + 2,85 = 6,40 ✓']) +
        achtung('Bei 10 − 3,45 nicht einfach 10 − 3 rechnen. Schreib 10,00 − 3,45 = <b>6,55</b>.') +
        soTest('Rechne mit Geld.', '', 'Du kaufst für 14,75 € ein und bezahlst mit 20 €. Rückgeld?', '20,00 − 14,75 = <b>5,25 €</b>'),
      aufgaben: ['minus', 'geld'] },
    { t: 'Mal 10, 100, 1.000: Komma nach rechts', kurz: '· 10 / · 100 / · 1.000 → Komma <b>1 / 2 / 3 Stellen nach rechts</b>: 3,5 · 100 = 350.',
      html: () => lead('Beim Malnehmen mit 10, 100 oder 1.000 wird die Zahl <b>größer</b>. Das Komma wandert nach <b>rechts</b>.') +
        SO(['Zähl die Nullen: 10 → 1, 100 → 2, 1.000 → 3.', 'Schieb das Komma so viele Stellen nach <b>rechts</b>.', 'Fehlen Stellen, füll mit <b>0</b> auf.']) +
        tabelle(['', '· 10', '· 100', '· 1.000'], [['3,5', '35', '350', '3.500'], ['0,07', '0,7', '7', '70']]) +
        BSP('2,4 · 100', ['100 hat 2 Nullen → Komma 2 Stellen nach rechts', '2,4 → 24 → es fehlt eine Stelle → 0 auffüllen', '2,4 · 100 = <b>240</b>']) +
        achtung('Nicht einfach eine 0 hinten anhängen: 3,5 · 10 ist <b>nicht</b> 3,50 (das ist gleich viel wie 3,5), sondern <b>35</b>.') +
        soTest('Rechne mal und geteilt durch 10, 100, 1.000.', '', '0,03 · 1.000', '<b>30</b>'),
      aufgaben: ['mal10', 'stellen@mal'] },
    { t: 'Geteilt durch 10, 100, 1.000: Komma nach links', kurz: ': 10 / : 100 / : 1.000 → Komma <b>1 / 2 / 3 Stellen nach links</b>: 45 : 100 = 0,45. Fehlt eine Stelle: 0 davor.',
      html: () => lead('Beim Teilen durch 10, 100 oder 1.000 wird die Zahl <b>kleiner</b>. Das Komma wandert nach <b>links</b>.') +
        SO(['Zähl die Nullen von 10, 100 oder 1.000.', 'Schieb das Komma so viele Stellen nach <b>links</b>. Bei einer ganzen Zahl steht es am Ende: 45 = 45,0.', 'Fehlen Stellen, schreib Nullen davor. Vor dem Komma steht mindestens eine 0.']) +
        tabelle(['', ': 10', ': 100', ': 1.000'], [['45', '4,5', '0,45', '0,045'], ['7', '0,7', '0,07', '0,007']]) +
        BSP('7 : 100', ['7 = 7,0 → Komma 2 Stellen nach links', 'Es gibt nur eine Ziffer → eine 0 davor: ,07', 'vor das Komma eine 0: <b>0,07</b>']) +
        achtung('7 : 100 ist <b>nicht</b> 0,7 – das wäre nur : 10. Zähl die Nullen genau.') +
        trick('Mal → die Zahl wird größer → Komma nach rechts. Geteilt → die Zahl wird kleiner → Komma nach links.') +
        soTest('Rechne mal und geteilt durch 10, 100, 1.000.', '', '45 : 1.000', '<b>0,045</b>'),
      aufgaben: ['durch10', 'stellen'] },
  ],
  karten: {
    plus: { t: 'Plus mit Komma', gen: (b) => {
      let A, C; do { A = ganz(11, 199) * 10; C = ganz(105, 999); } while (C % 10 === 0 || ohneUeb(A, C) === A + C);
      const S = A + C, [P, Q] = Math.random() < 0.5 ? [A, C] : [C, A], frage = B(zahl(P / 100) + ' + ' + zahl(Q / 100) + ' = ?');
      const warum = 'Gleich lang machen, Komma unter Komma: ' + zahl(P / 100, 2) + ' + ' + zahl(Q / 100, 2) + '. ' + plusWeg(P, Q) + ' → <b>' + zahl(S / 100) + '</b>.';
      const bild = b < 2 ? spaltenRechnung([zahl(P / 100, 2), zahl(Q / 100, 2)], '+') : '';
      if (b === 0) return W(frage, zahl(S / 100), anders(S, [A / 10 + C, ohneUeb(A, C), S + 100, S - 10]).map((x) => zahl(x / 100)), warum, { bild });
      return T(frage, zahl(S / 100), warum, { bild, consigne: ['Rechne. Schreib Komma unter Komma.'] });
    } },
    minus: { t: 'Minus mit Komma', gen: (b) => {
      const art = zufall(['ganz', 'eins', 'eins', 'zwei']);
      let A, C; do { A = art === 'ganz' ? ganz(2, 20) * 100 : art === 'eins' ? ganz(21, 199) * 10 : ganz(201, 1999); C = ganz(105, Math.min(999, A - 50)); } while (C % 10 === 0 || (art === 'zwei' && A % 10 === 0) || kvg(A, C) === A - C);
      const D = A - C, frage = B(zahl(A / 100) + ' − ' + zahl(C / 100) + ' = ?');
      const warum = 'Gleich lang machen, Komma unter Komma: ' + zahl(A / 100, 2) + ' − ' + zahl(C / 100, 2) + '. ' + minusWeg(A, C) + ' → <b>' + zahl(D / 100) + '</b>. Probe: ' + zahl(D / 100) + ' + ' + zahl(C / 100) + ' = ' + zahl(A / 100) + '.';
      const bild = b < 2 ? spaltenRechnung([zahl(A / 100, 2), zahl(C / 100, 2)], '−') : '';
      if (b === 0) return W(frage, zahl(D / 100), anders(D, [kvg(A, C), D + 10, D - 100, D + 100]).map((x) => zahl(x / 100)), warum, { bild });
      return T(frage, zahl(D / 100), warum, { bild, consigne: ['Rechne. Schreib Komma unter Komma.'] });
    } },
    geld: { t: 'Rechnen mit Geld', gen: (b) => {
      const preis = (d) => Math.round(ganz(d[1], d[2]) / 5) * 5;
      if (Math.random() < 0.5) {
        const [d1, d2] = mischen(WAREN).slice(0, 2), p1 = preis(d1), p2 = preis(d2), s = p1 + p2;
        const frage = 'Du kaufst ' + d1[0] + ' für <b>' + geld(p1 / 100) + ' €</b> und ' + d2[0] + ' für <b>' + geld(p2 / 100) + ' €</b>. Wie viel bezahlst du zusammen?';
        const warum = 'Komma unter Komma: ' + geld(p1 / 100) + ' € + ' + geld(p2 / 100) + ' € = <b>' + geld(s / 100) + ' €</b>.';
        if (b === 0) return W(frage, geld(s / 100) + ' €', anders(s, [s + 100, s - 10, s + 10, ohneUeb(p1, p2)]).map((x) => geld(x / 100) + ' €'), warum);
        return T(frage, geld(s / 100), warum, { nach: '€', consigne: ['Wie viel kostet alles zusammen?'] });
      }
      const d = zufall(WAREN), p = preis(d), bez = zufall([5, 10, 20, 50].filter((x) => x * 100 > p + 20).slice(0, 2)), r = bez * 100 - p;
      const frage = 'Du kaufst ' + d[0] + ' für <b>' + geld(p / 100) + ' €</b> und bezahlst mit einem <b>' + bez + '-€-Schein</b>. Wie viel Rückgeld bekommst du?';
      const warum = 'Rückgeld = bezahlt − Preis: ' + bez + ',00 € − ' + geld(p / 100) + ' € = <b>' + geld(r / 100) + ' €</b>.';
      if (b === 0) return W(frage, geld(r / 100) + ' €', anders(r, [r + 100, r - 100, r + 10, kvg(bez * 100, p)]).map((x) => geld(x / 100) + ' €'), warum);
      return T(frage, geld(r / 100), warum, { nach: '€', consigne: ['Berechne das Rückgeld.'] });
    } },
    mal10: { t: 'Mal 10, 100, 1.000', gen: (b) => {
      const d = zufall([1, 1, 2, 2, 3]); let m; do { m = d === 3 ? ganz(1, 99) : ganz(1, 999); } while (m % 10 === 0);
      const x = rd(m / 10 ** d), k = zufall([1, 2, 3]), f = 10 ** k, r = rd(x * f), frage = B(Z(x) + ' · ' + Z(f) + ' = ?');
      const warum = '· ' + Z(f) + ' → Komma <b>' + stW(k) + ' nach rechts</b>' + (k > d ? ' (fehlende Stellen mit 0 auffüllen)' : '') + ': ' + Z(x) + ' · ' + Z(f) + ' = <b>' + Z(r) + '</b>.';
      if (b === 0) return W(frage, Z(r), anders(r, k === 1 ? [rd(x / f), rd(r * 10)] : [rd(x / f), rd(r / 10), rd(r * 10)]).map(Z).concat(k === 1 ? [zahl(x, d + 1)] : []), warum);
      return T(frage, Z(r), warum, { consigne: ['Rechne.'] });
    } },
    durch10: { t: 'Geteilt durch 10, 100, 1.000', gen: (b) => {
      const k = zufall([1, 2, 3]), f = 10 ** k, x = zufall([ganz(2, 99), ganz(100, 999), rd(ganz(11, 999) / 10)]), r = rd(x / f), frage = B(Z(x) + ' : ' + Z(f) + ' = ?');
      const warum = ': ' + Z(f) + ' → Komma <b>' + stW(k) + ' nach links</b>' + (r < 0.1 ? ' (fehlende Stellen mit 0 auffüllen)' : '') + ': ' + Z(x) + ' : ' + Z(f) + ' = <b>' + Z(r) + '</b>.';
      if (b === 0) return W(frage, Z(r), anders(r, [rd(x * f), rd(r * 10), rd(r / 10)]).map(Z), warum);
      return T(frage, Z(r), warum, { consigne: ['Rechne.'] });
    } },
    stellen: { t: 'Wohin wandert das Komma?', gen: (_s, thema) => {   // thema 'mal' / 'durch': nur die Richtung, die die Regel gerade erklärt
      const mal = thema === 'mal' ? true : thema === 'durch' ? false : Math.random() < 0.5, k = zufall([1, 2, 3]), f = 10 ** k, x = rd(ganz(11, 999) / 100), sw = (n, s) => (n === 1 ? '1 Stelle' : n + ' Stellen') + ' nach ' + s;
      const ri = mal ? 'rechts' : 'links', ge = mal ? 'links' : 'rechts';
      return W('Du rechnest ' + B(Z(x) + (mal ? ' · ' : ' : ') + Z(f)) + '. Wie wandert das Komma?', sw(k, ri), [sw(k, ge), ...[1, 2, 3].filter((j) => j !== k).map((j) => sw(j, ri))],
        (mal ? 'Mal ' : 'Geteilt durch ') + Z(f) + ': ' + Z(f) + ' hat ' + k + ' Null' + (k > 1 ? 'en' : '') + ' → Komma <b>' + sw(k, ri) + '</b>. ' + (mal ? 'Mal → die Zahl wird größer.' : 'Geteilt → die Zahl wird kleiner.'));
    } },
  },
  test: () => [['plus', 2], ['plus', 1], ['minus', 2], ['minus', 1], ['geld', 2], ['mal10', 1], ['durch10', 1], ['mal10', 1], ['durch10', 1]],
};

// ---------- Etappe 3: Brüche – erste Schritte ----------
const NAME = { 2: 'Halbe', 3: 'Drittel', 4: 'Viertel', 5: 'Fünftel', 6: 'Sechstel', 8: 'Achtel', 10: 'Zehntel' };
const ZW = ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'];
const bWort = (z, n) => (n === 2 && z === 1 ? 'ein Halb' : ZW[z] + ' ' + NAME[n]);
const bTeil = (z, n) => (n === 2 && z === 1 ? 'die Hälfte' : ZW[z] + ' ' + NAME[n]);   // „ein Drittel davon“, „die Hälfte davon“
const SACH = [
  (M, w, e) => ['Von ' + M + ' Kindern ' + (e ? 'ist ' : 'sind ') + w + ' krank.', 'Wie viele Kinder sind krank?', 'Wie viele Kinder sind <b>nicht</b> krank?', ''],
  (M, w) => ['Lina hat ' + M + ' €. Sie gibt ' + w + ' davon aus.', 'Wie viel Euro gibt sie aus?', 'Wie viel Euro bleiben ihr?', '€'],
  (M, w) => ['Ein Wanderweg ist ' + M + ' km lang. Noah ist schon ' + w + ' davon gelaufen.', 'Wie viele Kilometer ist er gelaufen?', 'Wie viele Kilometer fehlen noch?', 'km'],
  (M, w, e) => ['In einer Kiste sind ' + M + ' Äpfel. ' + gross(w) + ' davon ' + (e ? 'ist' : 'sind') + ' rot.', 'Wie viele Äpfel sind rot?', 'Wie viele Äpfel sind <b>nicht</b> rot?', ''],
  (M, w, e) => ['Die Klasse hat ' + M + ' Schülerinnen und Schüler. ' + gross(w) + ' ' + (e ? 'fährt' : 'fahren') + ' mit dem Bus.', 'Wie viele fahren mit dem Bus?', 'Wie viele fahren <b>nicht</b> mit dem Bus?', ''],
  (M, w) => ['Ein Film dauert ' + M + ' Minuten. Ben hat schon ' + w + ' davon gesehen.', 'Wie viele Minuten hat er gesehen?', 'Wie viele Minuten fehlen noch?', 'min'],
];
const GANZE = [['Eine Pizza', 'Stücke', 'Lina isst'], ['Eine Tafel Schokolade', 'Stücke', 'Sam isst'], ['Ein Kuchen', 'Stücke', 'Die Klasse isst'], ['Ein Beet', 'Teile', 'Amira bepflanzt'], ['Eine Wand', 'Teile', 'Noah streicht'], ['Ein Wanderweg', 'Abschnitte', 'Mia läuft']];
const PAARE_GLEICH = [[1, 2, 2, 4], [1, 2, 3, 6], [1, 2, 4, 8], [1, 2, 5, 10], [1, 4, 2, 8], [1, 5, 2, 10], [3, 4, 6, 8], [1, 3, 2, 6], [2, 3, 4, 6]];
const E3 = {
  id: 'brueche', t: 'Brüche – erste Schritte', sy: '🍕', farbe: '#7dffb0', ex: 'Teil 3', punkte: 10,
  imTest: [['Welcher Bruch ist gefärbt?'], ['Vergleiche die Brüche.'], ['Berechne den Bruchteil.']],
  regeln: [
    { t: 'Gleiche Teile: Halbe, Drittel, Viertel', kurz: 'Ein Bruch = <b>gleich große</b> Teile eines Ganzen. 2 Teile → Halbe, 3 → Drittel, 4 → Viertel, 8 → Achtel.',
      html: () => lead('Du teilst ein Ganzes (eine Pizza, einen Streifen …) in <b>gleich große</b> Teile. Die Anzahl der Teile gibt den Namen.') +
        '<div class="pt-reihe">' + [[2, 'Halbe'], [3, 'Drittel'], [4, 'Viertel']].map(([n, t]) => '<figure>' + kreisBild(n, 1, 100) + '<figcaption>1 von ' + n + ' = ein ' + (n === 2 ? 'Halb' : t) + '</figcaption></figure>').join('') + '</div>' +
        SO(['Prüf: Sind alle Teile <b>gleich groß</b>?', 'Zähl die Teile. Der Name kommt von der Anzahl: 2 → Halbe, 3 → Drittel, 4 → Viertel, 5 → Fünftel, 6 → Sechstel, 8 → Achtel, 10 → Zehntel.', 'Wie viele Teile nimmst du? Diese Zahl steht <b>oben</b>: zwei Drittel = 2/3.']) +
        BSP('Eine Pizza in 6 gleiche Stücke', ['6 gleiche Teile → jedes Stück ist <b>ein Sechstel</b> (1/6)', 'Du isst 5 Stücke → <b>fünf Sechstel</b> (5/6)', '6 Sechstel zusammen = <b>ein Ganzes</b>']) +
        achtung('Die Teile müssen <b>gleich groß</b> sein! Ein Kuchen in ein großes und zwei kleine Stücke – das sind keine Drittel.') +
        soTest('Schreib als Bruch.', '', 'drei Viertel', '<b>3/4</b>'),
      aufgaben: ['name', 'name'] },
    { t: 'Zähler und Nenner', kurz: 'Unten der <b>Nenner</b>: in wie viele gleiche Teile. Oben der <b>Zähler</b>: wie viele davon. 3/4 = drei Viertel.',
      html: () => lead('Ein Bruch hat zwei Zahlen und einen <b>Bruchstrich</b> dazwischen: oben der <b>Zähler</b>, unten der <b>Nenner</b>.') +
        streifenBild(4, 3) +
        SO(['Zähl <b>alle</b> Teile → das ist der <b>Nenner</b> (unten).', 'Zähl die <b>gefärbten</b> Teile → das ist der <b>Zähler</b> (oben).', 'Schreib den Bruch: Zähler/Nenner.', 'Was bleibt <b>übrig</b>? Nenner − Zähler.']) +
        BSP('der Streifen im Bild', ['4 gleiche Teile → Nenner 4', '3 gefärbt → Zähler 3 → <b>' + BR(3, 4) + '</b> (drei Viertel)', 'übrig: 4 − 3 = 1 → <b>' + BR(1, 4) + '</b>']) +
        trick('„Der Nenner nennt, in wie viele Teile. Der Zähler zählt, wie viele.“ Am Handy schreibst du: <b>3/4</b>.') +
        achtung('Nicht „gefärbt zu nicht gefärbt“ zählen: 3 gefärbt, 1 weiß ist <b>nicht</b> 3/1, sondern 3/4.') +
        soTest('Welcher Bruch ist gefärbt?', '', 'Ein Kreis in 8 gleichen Teilen, 5 sind gefärbt.', '<b>5/8</b>'),
      aufgaben: ['bild', 'bild', 'rest'] },
    { t: 'Brüche vergleichen', kurz: 'Gleicher Nenner: mehr Teile = mehr (3/8 > 1/8). Je mehr Teile das Ganze hat, desto kleiner ist jedes Stück: 1/2 > 1/4.',
      html: () => lead('Leg die Brüche als gleich lange Streifen untereinander – dann siehst du, was mehr ist.') +
        zweiStreifen(3, 8, 5, 8) +
        SO(['<b>Gleicher Nenner</b>? Vergleiche die Zähler: mehr Teile = mehr.', '<b>Gleicher Zähler</b> (z. B. 1)? Der Bruch mit dem <b>kleineren</b> Nenner ist mehr – seine Stücke sind größer.', 'Sonst: Vergleiche mit der <b>Hälfte</b> oder zeichne zwei gleich lange Streifen.']) +
        BSP('drei Vergleiche', [BR(5, 8) + ' und ' + BR(3, 8) + ': gleicher Nenner, 5 &gt; 3 → <b>' + BR(5, 8) + ' &gt; ' + BR(3, 8) + '</b>', BR(1, 2) + ' und ' + BR(1, 4) + ': Zähler gleich. Halbe sind größer als Viertel → <b>' + BR(1, 2) + ' &gt; ' + BR(1, 4) + '</b>', BR(1, 2) + ' und ' + BR(2, 4) + ': gleich weit gefärbt (Bild unten) → <b>' + BR(1, 2) + ' = ' + BR(2, 4) + '</b>']) +
        zweiStreifen(1, 2, 2, 4) +
        achtung('Ein größerer Nenner ist <b>nicht</b> mehr: Ein Achtel der Pizza ist viel kleiner als ein Halb.') +
        soTest('Vergleiche die Brüche. Setze <, > oder = ein.', '', BR(1, 4) + ' ▢ ' + BR(3, 4), BR(1, 4) + ' &lt; ' + BR(3, 4)),
      aufgaben: ['mehr', 'mehr'] },
    { t: 'Bruchteil einer Menge', kurz: '<b>Erst teilen, dann malnehmen</b>: 2/3 von 15 → 15 : 3 = 5 → 5 · 2 = 10.',
      html: () => lead('Ein <b>Bruchteil</b> von einer Menge ist ein Teil davon, z. B. „zwei Drittel von 15 Bonbons“.') +
        SO(['Teile die Menge durch den <b>Nenner</b> (unten). So viel ist <b>ein</b> Teil.', 'Nimm das Ergebnis mal den <b>Zähler</b> (oben).', 'Fragt die Aufgabe, was <b>fehlt</b> oder <b>übrig</b> ist? Rechne: ganze Menge − Bruchteil.']) +
        BSP('zwei Drittel von 15 Bonbons', ['15 : 3 = 5 → ein Drittel sind 5 Bonbons', '5 · 2 = <b>10</b> → zwei Drittel sind 10 Bonbons', 'übrig: 15 − 10 = 5 Bonbons']) +
        achtung('Nicht mit dem Nenner malnehmen: ' + BR(2, 3) + ' von 15 ist nicht 15 · 3. Erst <b>teilen</b>, dann malnehmen.') +
        trick('Kontrolle: Das Ergebnis ist <b>kleiner</b> als die ganze Menge.') +
        soTest('Berechne den Bruchteil.', '', 'Drei Viertel von 20 €', '20 : 4 = 5 → 5 · 3 = <b>15 €</b>'),
      aufgaben: ['menge', 'sach'] },
  ],
  karten: {
    bild: { t: 'Welcher Bruch ist gefärbt?', gen: (b) => {
      const n = zufall([2, 3, 4, 4, 3, 5, 6, 8, 10]), k = ganz(1, n - 1), bild = n <= 8 && Math.random() < 0.5 ? kreisBild(n, k) : streifenBild(n, k, b >= 2 && Math.random() < 0.5);
      const warum = 'Das Ganze hat <b>' + n + '</b> gleiche Teile → Nenner ' + n + '. Gefärbt sind <b>' + k + '</b> → Zähler ' + k + '. Also ' + BR(k, n) + ' = <b>' + bWort(k, n) + '</b>.';
      if (b < 2) return W('Welcher Bruch ist gefärbt?', k + '/' + n, [n + '/' + k, (n - k) + '/' + n, k + '/' + (n - k)], warum, { bild });
      return T('Welcher Bruch ist gefärbt? Schreib ihn so: 3/4', bL(k, n), warum, { bild, zahl: false, consigne: ['Welcher Bruch ist gefärbt?'] });
    } },
    name: { t: 'Brüche benennen', gen: (b) => {
      const n = zufall([2, 3, 4, 4, 3, 5, 6, 8, 10]), k = n === 2 ? 1 : ganz(1, n - 1), art = b >= 2 ? 'schreib' : zufall(['wort', 'bruch', 'ganz']);
      const warum = bWort(k, n) + ': Nenner <b>' + n + '</b> (' + n + ' gleiche Teile), Zähler <b>' + k + '</b> (' + k + ' davon) → <b>' + k + '/' + n + '</b>.';
      if (art === 'ganz') return W('Wie viele <b>' + NAME[n] + '</b> ergeben zusammen <b>ein Ganzes</b>?', n, anders(n, [n - 1, n + 1, 1, 2 * n]), n + ' ' + NAME[n] + ' sind ein Ganzes: ' + BR(n, n) + ' = <b>1</b>.');
      if (art === 'wort') return W('Wie liest man den Bruch ' + B(BR(k, n)) + '?', bWort(k, n), [...mischen(Object.keys(NAME).map(Number).filter((m) => m !== n && m > k)).map((m) => bWort(k, m)).slice(0, 2), ...(NAME[k] && k !== n && k > 1 ? [ZW[n] + ' ' + NAME[k]] : []), ...(n - k !== k ? [bWort(n - k, n)] : [])], warum);
      if (art === 'bruch') return W('Welcher Bruch ist <b>' + bWort(k, n) + '</b>' + (n === 2 ? ' (die Hälfte)' : '') + '?', k + '/' + n, [n + '/' + k, (n - k) + '/' + n, (k === 1 ? 2 : 1) + '/' + n, k + '/' + (n === 10 ? 8 : n + 1)], warum);
      return T('Schreib als Bruch: <b>' + bWort(k, n) + '</b>', bL(k, n), warum, { zahl: false, consigne: ['Schreib als Bruch.'] });
    } },
    rest: { t: 'Was bleibt übrig?', gen: (b) => {
      const [g, teile, wer] = zufall(GANZE), n = zufall([3, 4, 5, 6, 8, 10]), k = ganz(1, n - 1), r = n - k;
      const frage = g + ' hat <b>' + n + ' gleiche ' + teile + '</b>. ' + wer + ' <b>' + k + '</b> davon. Welcher Bruch bleibt übrig?';
      const warum = 'Das Ganze hat ' + n + ' Teile → Nenner ' + n + '. Übrig sind ' + n + ' − ' + k + ' = ' + r + (r === 1 ? ' Teil' : ' Teile') + ' → <b>' + BR(r, n) + '</b>.';
      if (b < 2) return W(frage, r + '/' + n, [k + '/' + n, r + '/' + k, n + '/' + r, k + '/' + r], warum);
      return T(frage + ' Schreib den Bruch.', bL(r, n), warum, { zahl: false, consigne: ['Schreib den Bruch.'] });
    } },
    mehr: { t: 'Welcher Bruch ist mehr?', gen: (b) => {
      let z1, n1, z2, n2; const art = zufall(['nenner', 'nenner', 'stamm', 'stamm', 'gleich', 'halb']);
      if (art === 'nenner') { n1 = n2 = zufall([3, 4, 5, 6, 8, 10]); [z1, z2] = mischen(Array.from({ length: n1 - 1 }, (_, i) => i + 1)).slice(0, 2); }
      else if (art === 'stamm') { [n1, n2] = mischen([2, 3, 4, 5, 6, 8, 10]).slice(0, 2); z1 = z2 = 1; }
      else if (art === 'gleich') [z1, n1, z2, n2] = zufall(PAARE_GLEICH);
      else { z1 = 1; n1 = 2; [z2, n2] = zufall([[3, 4], [1, 4], [3, 8], [5, 8], [2, 5], [3, 5], [1, 3], [2, 3]]); }
      if (Math.random() < 0.5) [z1, n1, z2, n2] = [z2, n2, z1, n1];
      const v = z1 * n2 - z2 * n1, r = v > 0 ? '>' : v < 0 ? '<' : '=', op = v > 0 ? ' &gt; ' : v < 0 ? ' &lt; ' : ' = ', s1 = z1 + '/' + n1, s2 = z2 + '/' + n2;
      // Begründung ohne Bild (auch im Test): Zähler vergleichen, Stückgröße, Teilen der Stücke, Vergleich mit der Hälfte
      const [kz, kn, gz, gn] = n1 <= n2 ? [z1, n1, z2, n2] : [z2, n2, z1, n1], hz = art === 'halb' ? (n1 === 2 && z1 === 1 ? [z2, n2] : [z1, n1]) : null;
      const grund = art === 'nenner' ? 'Gleicher Nenner (' + n1 + '): Vergleiche die Zähler: ' + z1 + (z1 > z2 ? ' &gt; ' : ' &lt; ') + z2 + '. '
        : art === 'stamm' ? 'Beide haben den Zähler 1. Je mehr Teile das Ganze hat, desto kleiner ist jedes Stück: ' + Math.min(n1, n2) + ' Teile sind größer als ' + Math.max(n1, n2) + ' Teile. '
        : art === 'gleich' ? 'Gleich viel: Teilst du jedes Stück von ' + BR(kz, kn) + ' in ' + gn / kn + ' gleiche Stücke, werden daraus ' + BR(gz, gn) + '. '
        : 'Vergleiche mit der Hälfte: Die Hälfte von ' + hz[1] + ' Teilen sind ' + zahl(hz[1] / 2) + ' Teile. ' + BR(hz[0], hz[1]) + ' hat ' + hz[0] + (hz[0] > hz[1] / 2 ? ' – mehr als die Hälfte. ' : ' – weniger als die Hälfte. ');
      const warum = grund + '<b>' + BR(z1, n1) + op + BR(z2, n2) + '</b>';
      if (b < 2) return W('Was ist mehr?', v > 0 ? s1 : v < 0 ? s2 : 'gleich viel', [], warum, { bild: zweiStreifen(z1, n1, z2, n2), optionen: [s1, s2, 'gleich viel'] });
      return W(B(BR(z1, n1)) + ' ▢ ' + B(BR(z2, n2)) + '<br>Setze &lt;, &gt; oder = ein.', r, [], warum, { optionen: ['<', '>', '='], consigne: ['Vergleiche die Brüche. Setze <, > oder = ein.'] });
    } },
    menge: { t: 'Bruchteil einer Menge', gen: (b) => {
      const n = zufall([2, 3, 4, 4, 3, 5, 6, 8, 10]), k = n === 2 ? 1 : ganz(1, n - 1), q = ganz(2, n >= 8 ? 6 : 12), M = n * q, r = k * q;
      const frage = 'Wie viel sind ' + B(BR(k, n)) + ' von ' + B(Z(M)) + '?';
      const warum = 'Erst durch den Nenner teilen: ' + M + ' : ' + n + ' = ' + q + (k > 1 ? '. Dann mal den Zähler: ' + q + ' · ' + k + ' = <b>' + r + '</b>.' : ' → <b>' + r + '</b>.');
      if (b === 0) return W(frage, r, anders(r, [q, M - r, M / k, r + k, M * k]), warum);
      return T(frage, String(r), warum, { consigne: ['Berechne den Bruchteil.'] });
    } },
    sach: { t: 'Bruchteile im Alltag', gen: (b) => {
      const n = zufall([2, 3, 4, 4, 5, 6, 10]), k = n === 2 ? 1 : ganz(1, n - 1), q = ganz(2, Math.max(2, Math.floor(60 / n))), M = n * q, r = k * q, fRest = b >= 2 && Math.random() < 0.35;
      const [satz, f1, f2, e] = zufall(SACH)(M, bTeil(k, n), k === 1), erg = fRest ? M - r : r;
      const frage = satz + ' <b>' + (fRest ? f2 : f1) + '</b>';
      const E_ = e ? ' ' + e : '', fett = (x, ende) => (ende ? '<b>' + x + E_ + '</b>' : x);
      const schritte = [(n === 2 ? 'Die Hälfte' : 'Ein ' + NAME[n]) + ': ' + M + ' : ' + n + ' = ' + fett(q, k === 1 && !fRest)];
      if (k > 1) schritte.push(gross(ZW[k]) + ' ' + NAME[n] + ': ' + q + ' · ' + k + ' = ' + fett(r, !fRest));
      if (fRest) schritte.push('Übrig: ' + M + ' − ' + r + ' = <b>' + erg + E_ + '</b>');
      const warum = 'Erst teilen, dann malnehmen. ' + schritte.join('. ') + '.';
      if (b === 0) return W(frage, erg + E_, anders(erg, [q, M - erg, r + q, M, erg * 2, erg + 1, erg - 1]).slice(0, 5).map((x) => x + E_), warum);
      return T(frage, String(erg), warum, e ? { nach: e, consigne: ['Berechne.'] } : { consigne: ['Berechne.'] });
    } },
  },
  test: () => [['bild', 1], ['name', 1], ['rest', 1], ['mehr', 1], ['mehr', 1], ['menge', 2], ['sach', 2], ['bild', 1]],
  spiel: { t: 'Bruch-Blitz', sy: '🍕', was: 'Welcher Bruch ist gefärbt? Was ist mehr? Tipp schnell die richtige Antwort.', karten: ['bild', 'name', 'mehr', 'menge'] },
};

// ---------- Etappe 4: Kapazität und Masse ----------
const KAP = [['l', 'dl', 10], ['l', 'cl', 100], ['l', 'ml', 1000], ['dl', 'cl', 10], ['dl', 'ml', 100], ['cl', 'ml', 10]];
const MAS = [['t', 'kg', 1000], ['kg', 'g', 1000]];
const LAE = [['km', 'm', 1000], ['m', 'cm', 100], ['m', 'dm', 10], ['cm', 'mm', 10], ['m', 'mm', 1000], ['dm', 'cm', 10]];
// Umwandeln in beide Richtungen, mit oder ohne Komma: [große Einheit, kleine Einheit, Faktor]
function umwandeln([g, k, f], b, komma) {
  const runter = Math.random() < 0.55, s = Math.round(Math.log10(f));
  let von, nach;
  if (!komma) { const n = ganz(2, 9) * zufall([1, 1, 10]); von = runter ? n : n * f; nach = runter ? n * f : n; }
  else if (runter) { const d = f >= 100 && Math.random() < 0.4 ? 2 : 1; let m; do { m = ganz(11, d === 2 ? 999 : 99); } while (m % 10 === 0); von = rd(m / 10 ** d); nach = rd(von * f); }
  else { let y; do { y = f === 10 ? ganz(11, 199) : f === 100 ? ganz(5, 399) : ganz(1, 59) * 50; } while (y % f === 0); von = y; nach = rd(y / f); }
  const [e1, e2] = runter ? [g, k] : [k, g], frage = B(Z(von) + ' ' + e1 + ' = ___ ' + e2);
  const warum = '1 ' + g + ' = ' + Z(f) + ' ' + k + '. ' + (runter ? 'In die kleinere Einheit → mal ' + Z(f) + ', Komma ' + stW(s) + ' nach rechts' : 'In die größere Einheit → geteilt durch ' + Z(f) + ', Komma ' + stW(s) + ' nach links') + ': <b>' + Z(von) + ' ' + e1 + ' = ' + Z(nach) + ' ' + e2 + '</b>.';
  if (b === 0) return W(frage, Z(nach) + ' ' + e2, anders(nach, [rd(nach * 10), rd(nach / 10), rd(runter ? von * f * 10 : von / f / 10), von]).map((x) => Z(x) + ' ' + e2), warum);
  return T(frage, Z(nach), warum, { nach: e2, consigne: ['Wandle um.'] });
}
const EINHEIT = [['Eine Badewanne fasst etwa 150 …', 'l'], ['Ein Glas Wasser: etwa 2 …', 'dl'], ['Eine Getränkedose: 33 …', 'cl'], ['Ein Teelöffel Sirup: 5 …', 'ml'], ['Ein großer Eimer fasst 10 …', 'l'], ['Eine Flasche Wasser: 1,5 …', 'l'], ['Eine Tasse Tee: etwa 25 …', 'cl'], ['Ein Tropfen Medizin: etwa 1 …', 'ml'],
  ['Ein Elefant wiegt etwa 5 …', 't'], ['Ein Lastwagen wiegt etwa 12 …', 't'], ['Ein Kind wiegt etwa 40 …', 'kg'], ['Ein Heft wiegt etwa 80 …', 'g'], ['Ein Apfel wiegt etwa 150 …', 'g'], ['Ein Sack Kartoffeln wiegt 10 …', 'kg'], ['Eine Tafel Schokolade wiegt 100 …', 'g'], ['Ein Auto wiegt etwa 1,5 …', 't'], ['Ein Hund wiegt etwa 20 …', 'kg']];
const VGL = [['l', 'ml', 1000], ['l', 'cl', 100], ['l', 'dl', 10], ['dl', 'ml', 100], ['kg', 'g', 1000], ['t', 'kg', 1000]];
const E4 = {
  id: 'groessen', t: 'Kapazität und Masse', sy: '⚖️', farbe: '#ff9f6b', ex: 'Teil 4', punkte: 10,
  imTest: [['Wandle um. Benutze die Umwandlungstabelle.'], ['Welche Einheit passt?'], ['Löse die Sachaufgabe.']],
  regeln: [
    { t: 'Kapazität: l, dl, cl, ml', kurz: '<b>1 l = 10 dl = 100 cl = 1.000 ml</b>. Jede Einheit ist zehnmal so groß wie die nächste.',
      html: () => lead('Die <b>Kapazität</b> sagt, wie viel Flüssigkeit in ein Gefäß passt. Von einer Einheit zur nächsten ist es immer <b>mal 10</b>.') +
        tafel(['l', 'dl', 'cl', 'ml'], [['1', '0', '0', '0'], ['<b>3</b>', '0', '0', '']]) +
        SO(['Schreib die Zahl in die Tabelle: die letzte Ziffer in die Spalte ihrer Einheit.', 'Füll mit Nullen auf bis zur neuen Einheit.', 'Lies die Zahl bis zur neuen Einheit ab.']) +
        BSP('3 l = ___ cl', ['3 in die l-Spalte', 'Nullen bei dl und cl → 3 | 0 | 0', 'bis cl ablesen: <b>300 cl</b>']) +
        regeln(['Badewanne, Eimer → <b>l</b> · ein Glas → <b>dl</b> · eine Dose → <b>cl</b> (33 cl) · ein Löffel Sirup → <b>ml</b>']) +
        achtung('In die <b>größere</b> Einheit wird die Zahl kleiner: 500 ml = <b>5 dl</b>.') +
        soTest('Wandle um. Benutze die Umwandlungstabelle.', '', '4 l = ___ dl', '<b>40</b> dl'),
      aufgaben: ['liter', 'liter'] },
    { t: 'Masse: t, kg, g', kurz: '<b>1 t = 1.000 kg · 1 kg = 1.000 g</b>. Hier ist jeder Schritt mal 1.000.',
      html: () => lead('Die <b>Masse</b> (das Gewicht) misst du in Tonnen (t), Kilogramm (kg) und Gramm (g). Hier ist jeder Schritt <b>mal 1.000</b> – darum hat jede Einheit in der Tabelle <b>drei</b> Spalten.') +
        tafel([['t', 3], ['kg', 3], ['g', 3]], [['', '', '', '', '', '4', '0', '0', '0'], ['', '', '1', '0', '0', '0', '', '', '']]) +
        SO(['In die <b>kleinere</b> Einheit (kg → g): mal 1.000, also 3 Nullen anhängen.', 'In die <b>größere</b> Einheit (g → kg): geteilt durch 1.000, also 3 Nullen streichen.', 'Welche Einheit passt? Elefant, Lastwagen → <b>t</b> · Menschen, Kartoffeln → <b>kg</b> · Heft, Apfel → <b>g</b>']) +
        BSP('4 kg = ___ g und 7.000 g = ___ kg', ['4 · 1.000 = <b>4.000 g</b>', '7.000 : 1.000 = <b>7 kg</b>']) +
        achtung('Bei Masse ist der Schritt <b>1.000</b>, nicht 10 oder 100: 3 kg = 3.000 g (nicht 300 g).') +
        soTest('Welche Einheit passt?', '', 'Ein Kind wiegt etwa 40 ___.', '<b>kg</b>'),
      aufgaben: ['einheit', 'masse', 'masse'] },
    { t: 'Umwandeln mit Komma', kurz: 'Komma hinter die neue Einheit: 1,5 l = <b>1.500 ml</b> · 250 ml = <b>0,25 l</b> · 2,5 kg = <b>2.500 g</b> · 750 g = <b>0,75 kg</b>.',
      html: () => lead('Auch Zahlen mit Komma wandelst du mit der Tabelle um.') +
        SO(['Schreib die Ziffer <b>vor</b> dem Komma in die Spalte ihrer Einheit. Die Ziffern nach dem Komma kommen in die Spalten rechts daneben.', 'Füll mit Nullen auf bis zur neuen Einheit.', 'Setz das Komma <b>hinter</b> die Spalte der neuen Einheit. Steht dort nichts, schreib 0.']) +
        tafel(['l', 'dl', 'cl', 'ml'], [['<b>1</b>,', '5', '0', '0'], ['0,', '2', '5', '<b>0</b>']]) +
        BSP('1,5 l in ml und 250 ml in l', ['1,5 l → 1 in die l-Spalte, 5 bei dl, Nullen bis ml → <b>1.500 ml</b>', '250 ml → die 0 in die ml-Spalte, 5 bei cl, 2 bei dl. Bei l steht nichts → 0 → <b>0,25 l</b>']) +
        tafel([['kg', 3], ['g', 3]], [['', '', '<b>2</b>,', '5', '0', '0'], ['', '', '0,', '7', '5', '<b>0</b>']]) +
        achtung('750 g sind <b>0,75 kg</b>, nicht 7,5 kg. Prüf: 750 g ist weniger als 1 kg (1.000 g).') +
        soTest('Wandle um. Benutze die Umwandlungstabelle.', '', '750 g = ___ kg', '<b>0,75</b> kg'),
      aufgaben: ['komma', 'komma'] },
    { t: 'Vergleichen und Sachaufgaben', kurz: 'Erst in <b>dieselbe Einheit</b> umwandeln, dann vergleichen oder rechnen: 0,75 l = 750 ml.',
      html: () => lead('Du kannst nur <b>gleiche</b> Einheiten vergleichen oder zusammenrechnen.') +
        SO(['Lies, welche Einheiten vorkommen.', 'Wandle alles in <b>dieselbe</b> Einheit um (meist die kleinere).', 'Vergleiche oder rechne. Schreib die Einheit zur Antwort.']) +
        BSP('drei Aufgaben', ['Was ist mehr: 800 ml oder 0,75 l? → 0,75 l = 750 ml → <b>800 ml</b> ist mehr.', 'Wie viele Gläser zu 2 dl füllst du aus 1 l? → 1 l = 10 dl → 10 : 2 = <b>5 Gläser</b>.', '5 Bücher wiegen zusammen 2,5 kg. Ein Buch? → 2.500 g : 5 = <b>500 g</b>.']) +
        achtung('Nicht nur die Zahlen vergleichen: 1,2 l sieht kleiner aus als 900 ml, ist aber <b>mehr</b> (1,2 l = 1.200 ml).') +
        soTest('Löse die Sachaufgabe.', '', 'Eine Flasche hat 1,5 l Saft. Wie viele Gläser zu 3 dl kannst du füllen?', '1,5 l = 15 dl → 15 : 3 = <b>5 Gläser</b>'),
      aufgaben: ['vergleichG', 'glaeser'] },
  ],
  karten: {
    einheit: { t: 'Welche Einheit passt?', gen: () => {
      const [s, e] = zufall(EINHEIT), opt = ['l', 'dl', 'cl', 'ml'].includes(e) ? ['l', 'dl', 'cl', 'ml'] : ['t', 'kg', 'g'];
      return W(s.replace('…', '<b>___</b>') + ' – welche Einheit passt?', e, [], (opt.length === 4 ? 'l für Wanne und Eimer, dl für ein Glas, cl für eine Dose, ml für einen Löffel' : 't für Elefant und Lastwagen, kg für Menschen, g für kleine Dinge') + ' → <b>' + esc(s.replace('…', e)) + '</b>', { optionen: opt });
    } },
    liter: { t: 'Liter umwandeln', gen: (b) => umwandeln(zufall(KAP), b, false) },
    masse: { t: 'Kilogramm umwandeln', gen: (b) => {
      if (b >= 2 && Math.random() < 0.3) {
        const kg = ganz(1, 9), g = ganz(1, 19) * 50, r = kg * 1000 + g;
        return T(B(kg + ' kg ' + g + ' g = ___ g'), Z(r), kg + ' kg = ' + Z(kg * 1000) + ' g. Dazu ' + g + ' g: <b>' + Z(r) + ' g</b>.', { nach: 'g', consigne: ['Wandle um.'] });
      }
      return umwandeln(zufall(MAS), b, false);
    } },
    komma: { t: 'Umwandeln mit Komma', gen: (b) => umwandeln(zufall([...KAP, ...MAS, ...MAS]), b, true) },
    vergleichG: { t: 'Was ist mehr?', gen: () => {
      const [g, k, f] = zufall(VGL), masse = g === 'kg' || g === 't', X = rd(ganz(f === 10 ? 11 : 2, f === 10 ? 49 : 29) / 10 + (f >= 100 && Math.random() < 0.4 ? ganz(1, 9) / 100 : 0)), Xs = rd(X * f);
      const stufe = f === 10 ? [1, 2, 3] : f === 100 ? [5, 10, 20] : [50, 100, 250], gleich = Math.random() < 0.2;
      let Y = gleich ? Xs : Xs + zufall([-1, 1]) * zufall(stufe); if (Y <= 0) Y = Xs + zufall(stufe);
      const a = Z(X) + ' ' + g, c = Z(Y) + ' ' + k, gl = masse ? 'gleich schwer' : 'gleich viel', r = Xs > Y ? a : Xs < Y ? c : gl, op = Xs > Y ? ' &gt; ' : Xs < Y ? ' &lt; ' : ' = ';
      return W('Was ist ' + (masse ? 'schwerer' : 'mehr') + ': ' + B(a) + ' oder ' + B(c) + '?', r, [], 'Gleiche Einheit: ' + a + ' = ' + Z(Xs) + ' ' + k + '. ' + Z(Xs) + ' ' + k + op + c + ' → <b>' + r + '</b>.', { optionen: [a, c, gl] });
    } },
    glaeser: { t: 'Sachaufgaben mit Litern und Gramm', gen: (b) => {
      const art = zufall(['glas', 'buch', 'rest']);
      let frage, r, warum, e, fal;
      if (art === 'glas') {
        const g = zufall([1, 2, 2, 3, 5]), n = ganz(2, g >= 3 ? 6 : 10), L = rd((g * n) / 10);
        frage = 'Eine Flasche hat <b>' + Z(L) + ' l</b> Saft. Wie viele Gläser zu je <b>' + g + ' dl</b> kannst du damit füllen?'; r = n; e = 'Gläser';
        warum = 'Erst gleiche Einheit: ' + Z(L) + ' l = ' + g * n + ' dl. Dann ' + g * n + ' : ' + g + ' = <b>' + n + ' Gläser</b>.'; fal = [rd(L / g), n + 1, n - 1, g * n];
      } else if (art === 'buch') {
        const c = ganz(2, 8), w = ganz(2, 18) * 50, kg = rd((c * w) / 1000);
        frage = '<b>' + c + '</b> gleich schwere Bücher wiegen zusammen <b>' + Z(kg) + ' kg</b>. Wie viele Gramm wiegt ein Buch?'; r = w; e = 'g';
        warum = 'Erst gleiche Einheit: ' + Z(kg) + ' kg = ' + Z(c * w) + ' g. Dann ' + Z(c * w) + ' g : ' + c + ' = <b>' + w + ' g</b>.'; fal = [w * 10, w / 10, w + 50, c * w];
      } else {
        const L = zufall([1, 1, 1.5, 2]), d = ganz(1, L * 10 - 1);
        frage = 'In einer Flasche ist <b>' + Z(L) + ' l</b> Wasser. Du trinkst <b>' + d + ' dl</b>. Wie viele dl bleiben in der Flasche?'; r = L * 10 - d; e = 'dl';
        warum = Z(L) + ' l = ' + L * 10 + ' dl. ' + L * 10 + ' dl − ' + d + ' dl = <b>' + r + ' dl</b>.'; fal = [r + 1, r - 1, L * 10 + d, d];
      }
      if (b === 0) return W(frage, r + ' ' + e, anders(r, fal).map((x) => Z(x) + ' ' + e), warum);
      return T(frage, String(r), warum, { nach: e, consigne: ['Löse die Sachaufgabe.'] });
    } },
  },
  test: () => [['einheit', 1], ['liter', 2], ['masse', 2], ['komma', 2], ['vergleichG', 1], ['glaeser', 2]],
  spiel: { t: 'Einheiten-Blitz', sy: '⚖️', was: 'l, dl, cl oder ml? Wie viel ist das? Was ist mehr? Tipp schnell.', karten: ['einheit', 'liter', 'masse', 'vergleichG'] },
};

// ---------- Etappe 5: Punkt, Gerade und Strecke ----------
const PUNKTE = [['A', 'B'], ['C', 'D'], ['E', 'F'], ['R', 'S'], ['K', 'L'], ['P', 'Q'], ['G', 'H']];
// Gerade, Halbgerade oder Strecke durch zwei Punkte (× mit Buchstaben)
function linienBild(art, [p, q]) {
  const xa = 130, xb = 290, ya = 92, yb = 58, y = (x) => ya + ((x - xa) * (yb - ya)) / (xb - xa);
  const x0 = art === 'Gerade' ? 40 : xa, x1 = art === 'Strecke' ? xb : 380;
  let s = LN(x0, y(x0), x1, y(x1), { w: 3.5, f: '#3a6fd8' });
  if (art === 'Gerade') s += LN(18, y(18), 40, y(40), { w: 3.5, f: '#3a6fd8', d: '2 7' });
  if (art !== 'Strecke') s += LN(380, y(380), 404, y(404), { w: 3.5, f: '#3a6fd8', d: '2 7' });
  const kreuz = (x, t) => LN(x - 7, y(x) - 7, x + 7, y(x) + 7, { w: 2.5 }) + LN(x - 7, y(x) + 7, x + 7, y(x) - 7, { w: 2.5 }) + TX(x - 4, y(x) + 30, t, { s: 18 });
  return SVG(420, 140, s + kreuz(xa, p) + kreuz(xb, q), art);
}
const KL = { Gerade: (pq) => '(' + pq + ')', Halbgerade: (pq) => '[' + pq + ')', Strecke: (pq) => '[' + pq + ']' };
const LINIE_W = { Gerade: 'Die Linie hat <b>kein Ende</b> – sie geht in beide Richtungen immer weiter', Halbgerade: 'Die Linie hat <b>einen Anfang</b> und geht in eine Richtung immer weiter', Strecke: 'Die Linie hat einen <b>Anfang</b> und ein <b>Ende</b> – du kannst sie messen' };
function strecke(p, q, ganzT, halbT) {
  const s = LN(40, 60, 380, 60, { w: 4, f: '#3a6fd8' }) + [[40, p], [210, 'M'], [380, q]].map(([x, t]) => LN(x, 50, x, 70, { w: 3 }) + TX(x, 96, t, { s: 18 })).join('') +
    (ganzT ? TX(210, 36, ganzT, { s: 15, f: '#e0507a' }) : TX(125, 36, halbT, { s: 15, f: '#e0507a' }));
  return SVG(420, 110, s, 'Strecke mit Mittelpunkt');
}
const E5 = {
  id: 'linien', t: 'Punkt, Gerade und Strecke', sy: '📏', farbe: '#b48cff', ex: 'Teil 5', punkte: 8,
  imTest: [['Benenne die Linien. Schreib sie richtig.'], ['Miss die Strecke.'], ['Wandle um.']],
  regeln: [
    { t: 'Gerade, Halbgerade und Strecke', kurz: 'Punkt = großer Buchstabe. <b>Gerade</b>: kein Ende · <b>Halbgerade</b>: ein Anfang · <b>Strecke</b>: Anfang und Ende.',
      html: () => lead('Ein <b>Punkt</b> markiert eine genaue Stelle. Du zeichnest ihn als kleines Kreuz × und benennst ihn mit einem <b>großen Buchstaben</b>.') +
        linienBild('Gerade', ['A', 'B']) + linienBild('Halbgerade', ['A', 'B']) + linienBild('Strecke', ['A', 'B']) +
        SO(['Schau die Enden der Linie an.', 'Kein Ende, sie geht auf <b>beiden</b> Seiten weiter → <b>Gerade</b>.', 'Ein Anfang, sie geht auf <b>einer</b> Seite weiter → <b>Halbgerade</b>.', 'Anfang <b>und</b> Ende → <b>Strecke</b>.']) +
        BSP('Die Linie beginnt bei A und geht durch B immer weiter.', ['Wie viele Enden? Nur eins: bei A.', '→ <b>Halbgerade</b>']) +
        achtung('Nur die <b>Strecke</b> hat eine Länge, die du messen kannst. Gerade und Halbgerade sind unendlich lang.') +
        soTest('Benenne die Linien.', '', 'eine Linie mit Anfang und Ende', '<b>Strecke</b>'),
      aufgaben: ['art', 'art'] },
    { t: 'Die Schreibweise mit Klammern', kurz: '(AB) Gerade · [AB) Halbgerade · [AB] Strecke. Runde Klammer = kein Ende, eckige Klammer = hier ist ein Ende.',
      html: () => lead('Die Klammern zeigen, wo die Linie ein Ende hat:') +
        tabelle(['Linie', 'Schreibweise', 'so liest du'], [['Gerade', '<b>(AB)</b>', 'die Gerade AB'], ['Halbgerade', '<b>[AB)</b>', 'die Halbgerade mit Anfang A durch B'], ['Strecke', '<b>[AB]</b>', 'die Strecke AB']]) +
        SO(['Welche Linie ist es? Gerade, Halbgerade oder Strecke?', 'Wo die Linie ein <b>Ende</b> hat, steht eine <b>eckige</b> Klammer [ ].', 'Wo die Linie <b>weitergeht</b>, steht eine <b>runde</b> Klammer ( ).', 'Bei der Halbgeraden steht der Anfangspunkt zuerst.']) +
        BSP('die Halbgerade mit Anfang E durch F', ['Anfang bei E → eckige Klammer: [E', 'geht durch F weiter → runde Klammer: F)', '→ <b>[EF)</b>']) +
        achtung('[AB) und [BA) sind <b>nicht</b> gleich: [BA) beginnt in B und geht in die andere Richtung.') +
        soTest('Benenne die Linien. Schreib sie richtig.', '', 'die Strecke von C bis D', '<b>[CD]</b>'),
      aufgaben: ['schreib', 'schreib'] },
    { t: 'Strecken messen', kurz: '0 des Lineals an den Anfang. 1 cm = 10 mm: 5 cm 6 mm = <b>5,6 cm</b> = 56 mm.',
      html: () => lead('Auf dem Lineal stehen bei den langen Strichen die <b>cm</b>. Die kleinen Striche sind <b>Millimeter</b> (mm). 1 cm = 10 mm.') +
        lineal(56, 8) +
        SO(['Leg die <b>0</b> des Lineals genau auf den Anfangspunkt.', 'Lies am Endpunkt ab: erst die ganzen cm, dann die kleinen Striche (mm).', 'Schreib in cm mit Komma (5 cm 6 mm = 5,6 cm) oder in mm (56 mm).']) +
        BSP('die rote Strecke im Bild', ['letzte Zahl vor dem Ende: 5 → <b>5 cm</b>', 'danach 6 kleine Striche → <b>6 mm</b>', '5 cm 6 mm = <b>5,6 cm</b> = <b>56 mm</b>']) +
        achtung('Nicht bei der 1 anfangen! Die 0 muss genau am Anfang der Strecke liegen.') +
        soTest('Miss die Strecke.', '', 'Wie lang ist die rote Strecke oben? Schreib in cm.', '<b>5,6 cm</b>'),
      aufgaben: ['messen', 'messen'] },
    { t: 'Der Mittelpunkt einer Strecke', kurz: 'Der <b>Mittelpunkt M</b> teilt die Strecke in zwei gleiche Hälften: [AM] = [AB] : 2 und [AB] = 2 · [AM].',
      html: () => lead('Der <b>Mittelpunkt M</b> liegt genau in der Mitte einer Strecke. Er teilt sie in zwei gleich lange Hälften.') +
        SO(['Lies genau: Ist die <b>ganze</b> Strecke [AB] gegeben oder nur die <b>Hälfte</b> [AM]?', 'Ganze Strecke gegeben, Hälfte gesucht → <b>: 2</b>.', 'Hälfte gegeben, ganze Strecke gesucht → <b>· 2</b>.']) +
        BSP('zwei Aufgaben', ['[AB] = 7 cm → [AM] = 7 cm : 2 = <b>3,5 cm</b>', '[AM] = 4,5 cm → [AB] = 2 · 4,5 cm = <b>9 cm</b>']) +
        achtung('[AM] ist nur die <b>halbe</b> Strecke. Die ganze Strecke ist immer doppelt so lang.') +
        soTest('Ergänze.', '', 'M ist der Mittelpunkt von [RS]. [RS] = 9 cm. Wie lang ist [RM]?', '9 cm : 2 = <b>4,5 cm</b>'),
      aufgaben: ['mitte', 'mitte'] },
    { t: 'Längen mit Komma umwandeln', kurz: 'km – hm – dam – m – dm – cm – mm (immer mal 10): 2,35 m = <b>235 cm</b> · 125 mm = <b>12,5 cm</b> · 850 m = <b>0,85 km</b>.',
      html: () => lead('Längen wandelst du mit der Umwandlungstabelle um – auch mit Komma. Von Spalte zu Spalte ist es immer mal 10.') +
        tafel(['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'], [['', '', '', '<b>2</b>,', '3', '5', ''], ['0,', '8', '5', '<b>0</b>', '', '', '']]) +
        SO(['Schreib die Ziffer <b>vor</b> dem Komma in die Spalte ihrer Einheit, die anderen Ziffern daneben.', 'Füll mit Nullen auf bis zur neuen Einheit.', 'Setz das Komma <b>hinter</b> die Spalte der neuen Einheit.']) +
        BSP('2,35 m in cm und 850 m in km', ['2,35 m → 2 in die m-Spalte, 3 bei dm, 5 bei cm → <b>235 cm</b>', '850 m → die 0 in die m-Spalte, 5 bei dam, 8 bei hm. Bei km steht nichts → 0 → <b>0,85 km</b>']) +
        achtung('In die <b>größere</b> Einheit wird die Zahl kleiner: 125 mm = <b>12,5 cm</b> (nicht 1.250 cm).') +
        soTest('Wandle um.', '', '125 mm = ___ cm', '<b>12,5</b> cm'),
      aufgaben: ['laenge', 'laenge'] },
  ],
  karten: {
    art: { t: 'Gerade, Halbgerade oder Strecke?', gen: () => {
      const a = zufall(['Gerade', 'Halbgerade', 'Strecke']), P = zufall(PUNKTE), opt = ['Gerade', 'Halbgerade', 'Strecke'];
      if (Math.random() < 0.35) {
        const f = { Gerade: 'Welche Linie ist in <b>beide</b> Richtungen unendlich lang?', Halbgerade: 'Welche Linie hat <b>genau einen</b> Anfangspunkt und geht dann unendlich weiter?', Strecke: 'Welche Linie hat eine Länge, die du <b>messen</b> kannst?' };
        return W(f[a], a, [], LINIE_W[a] + ' → <b>' + a + '</b>.', { optionen: opt });
      }
      return W('Was zeigt das Bild?', a, [], LINIE_W[a] + ' → <b>' + a + '</b>, geschrieben ' + KL[a](P.join('')) + '.', { bild: linienBild(a, P), optionen: opt });
    } },
    schreib: { t: 'Die Schreibweise: ( ) und [ ]', gen: (b) => {
      const a = zufall(['Gerade', 'Halbgerade', 'Strecke']), [p, q] = zufall(PUNKTE), pq = p + q, N = KL[a](pq);
      const besch = { Gerade: 'die Gerade durch ' + p + ' und ' + q, Halbgerade: 'die Halbgerade mit Anfang ' + p + ' durch ' + q, Strecke: 'die Strecke von ' + p + ' bis ' + q }[a];
      const warum = 'Runde Klammer = kein Ende, eckige Klammer = hier ist ein Ende. ' + gross(besch) + ' → <b>' + N + '</b>.';
      const falsch = [KL.Gerade(pq), KL.Halbgerade(pq), KL.Strecke(pq), '[' + q + p + ')'].filter((x) => x !== N);
      if (b < 2) return W('Wie schreibt man ' + (b === 0 ? 'diese Linie' : '<b>' + besch + '</b>') + '?', N, falsch, warum, b === 0 ? { bild: linienBild(a, [p, q]) } : {});
      return T('Schreib mit Klammern: <b>' + besch + '</b>', a === 'Halbgerade' ? [N] : [N, KL[a](q + p)], warum, { zahl: false, gross: true, consigne: ['Schreib die Linie richtig.'] });
    } },
    messen: { t: 'Strecken messen', gen: (b) => {
      const mm = ganz(2, 10) * 10 + ganz(1, 9), cm = Math.floor(mm / 10), r = mm % 10, bild = lineal(mm, 12);
      const warum = 'Die 0 liegt am Anfang. Die Strecke endet nach ' + cm + ' cm und ' + (r === 1 ? 'einem kleinen Strich' : r + ' kleinen Strichen') + ': ' + cm + ' cm ' + r + ' mm = <b>' + zahl(mm / 10) + ' cm</b> = <b>' + mm + ' mm</b>.';
      if (b === 0) return W('Wie lang ist die rote Strecke?', zahl(mm / 10) + ' cm', [zahl((mm + 10) / 10), zahl((cm * 10 + 10 - r) / 10), zahl(rd(r + cm / 10)), Z(mm)].map((x) => x + ' cm'), warum, { bild });
      const inMm = Math.random() < 0.4;
      return T('Wie lang ist die rote Strecke? Schreib in <b>' + (inMm ? 'mm' : 'cm') + '</b>.', inMm ? String(mm) : zahl(mm / 10), warum, { bild, nach: inMm ? 'mm' : 'cm', consigne: ['Miss die Strecke.'] });
    } },
    mitte: { t: 'Der Mittelpunkt', gen: (b) => {
      const [p, q] = zufall(PUNKTE), mm = b >= 2 ? ganz(15, 75) * 2 : ganz(2, 9) * 20, AB = mm / 10, AM = mm / 20, halb = Math.random() < 0.6;
      const frage = 'M ist der Mittelpunkt der Strecke [' + p + q + ']. ' + (halb ? '[' + p + q + '] ist <b>' + zahl(AB) + ' cm</b> lang. Wie lang ist [' + p + 'M]?' : '[' + p + 'M] ist <b>' + zahl(AM) + ' cm</b> lang. Wie lang ist [' + p + q + ']?');
      const r = halb ? AM : AB, bild = strecke(p, q, halb ? zahl(AB) + ' cm' : '', halb ? '' : zahl(AM) + ' cm');
      const warum = halb ? 'Der Mittelpunkt teilt die Strecke in zwei gleiche Hälften: ' + zahl(AB) + ' cm : 2 = <b>' + zahl(AM) + ' cm</b>.' : '[' + p + 'M] ist die halbe Strecke: 2 · ' + zahl(AM) + ' cm = <b>' + zahl(AB) + ' cm</b>.';
      if (b === 0) return W(frage, zahl(r) + ' cm', anders(r, [halb ? AB * 2 : AM / 2, halb ? AB : AM, r + 1, halb ? AB - 1 : AB + 2]).map((x) => zahl(x) + ' cm'), warum, { bild });
      return T(frage, zahl(r), warum, { bild, nach: 'cm', consigne: ['Berechne.'] });
    } },
    laenge: { t: 'Längen umwandeln', gen: (b) => umwandeln(zufall(LAE), b, b >= 1 || Math.random() < 0.5) },
  },
  test: () => [['art', 1], ['schreib', 1], ['messen', 2], ['mitte', 2], ['laenge', 2]],
};

// ---------- Etappe 6: Winkel und Umfang ----------
const WN = { spitz: 'spitzer Winkel', recht: 'rechter Winkel', stumpf: 'stumpfer Winkel' }, WOPT = [WN.spitz, WN.recht, WN.stumpf];
const WTEXT = [['Ein Winkel ist <b>enger</b> als die Ecke eines Blattes.', 'spitz'], ['Ein Winkel ist <b>weiter offen</b> als die Ecke eines Blattes.', 'stumpf'], ['Ein Winkel passt <b>genau</b> in die Ecke eines Blattes.', 'recht'],
  ['Die Ecke einer Tür oder eines Heftes.', 'recht'], ['Die Spitze eines Pizzastücks (ein Achtel der Pizza).', 'spitz'], ['Ein Laptop ist weit aufgeklappt – weiter als die Ecke eines Blattes.', 'stumpf'], ['Ein Winkel mit einem kleinen Kästchen in der Ecke.', 'recht']];
const ZAUN = [['Ein Gemüsebeet', 'Ein quadratisches Gemüsebeet', 'm', 2, 9, 'Wie viele Meter Zaun brauchst du rundherum?', true], ['Ein Sportplatz', '', 'm', 40, 100, 'Lina läuft einmal ganz außen herum. Wie viele Meter läuft sie?', false],
  ['Ein Bild', 'Ein quadratisches Bild', 'cm', 15, 60, 'Wie viele Zentimeter Rahmen brauchst du rundherum?', false], ['Eine Tischdecke', 'Eine quadratische Tischdecke', 'cm', 80, 200, 'Rundherum soll eine Borte genäht werden. Wie viele Zentimeter Borte brauchst du?', false],
  ['Ein Garten', 'Ein quadratischer Garten', 'm', 10, 30, 'Wie viele Meter Hecke braucht man rundherum?', true]];
const E6 = {
  id: 'winkel', t: 'Winkel und Umfang', sy: '📐', farbe: '#ff8ac6', ex: 'Teil 6', punkte: 10,
  imTest: [['Ist der Winkel spitz, recht oder stumpf?'], ['Berechne den Umfang.']],
  regeln: [
    { t: 'Spitz, recht und stumpf', kurz: '<b>Rechter Winkel</b> = Ecke eines Blattes (90°, Kästchen). <b>Spitz</b> = enger. <b>Stumpf</b> = weiter offen.',
      html: () => lead('Ein Winkel hat zwei <b>Schenkel</b> (Linien) und einen <b>Scheitel</b> (die Ecke). Die Ecke eines Blattes ist ein <b>rechter Winkel</b>: 90° (Grad).') +
        '<div class="pt-reihe">' + [[45, 'spitz'], [90, 'recht'], [130, 'stumpf']].map(([g, a]) => '<figure>' + winkelBild(g, 90 - g / 2, true, { cy: 180, L: 110 }).replace('width="240" height="220"', 'width="120" height="110"') + '<figcaption>' + WN[a] + '</figcaption></figure>').join('') + '</div>' +
        SO(['Leg die Ecke eines Blattes (oder das Geodreieck) an den Scheitel.', 'Passt der Winkel genau → <b>recht</b> (90°). Man markiert ihn mit einem kleinen <b>Kästchen</b>.', 'Enger → <b>spitz</b> (kleiner als 90°). Weiter offen → <b>stumpf</b> (größer als 90°).']) +
        BSP('Ein Winkel hat 120°.', ['120° ist größer als 90°.', '→ <b>stumpfer Winkel</b>']) +
        achtung('Die <b>Länge</b> der Schenkel ist egal. Es zählt nur, wie weit der Winkel offen ist.') +
        soTest('Ist der Winkel spitz, recht oder stumpf?', '', 'Ein Winkel hat 45°.', '<b>spitz</b> (kleiner als 90°)'),
      aufgaben: ['winkel', 'winkel'] },
    { t: 'Winkel im Alltag und an der Uhr', kurz: 'Von Zahl zu Zahl auf der Uhr sind es <b>30°</b>. Um 3 Uhr und um 9 Uhr: 90° = rechter Winkel.',
      html: () => lead('Winkel findest du überall: an Türen, Fenstern, Heften – und an der Uhr.') +
        '<div class="pt-reihe">' + uhr(3, 0, 110) + uhr(1, 0, 110) + uhr(5, 0, 110) + '</div><p class="kr-leise">3 Uhr: rechter Winkel · 1 Uhr: spitzer Winkel · 5 Uhr: stumpfer Winkel</p>' +
        SO(['Von einer Zahl der Uhr zur nächsten sind es <b>30°</b>.', 'Zähl die Zahlen zwischen den Zeigern und rechne · 30°.', 'Vergleiche mit 90°: weniger → spitz, genau 90° → recht, mehr → stumpf.']) +
        BSP('Um 5 Uhr', ['Von der 12 bis zur 5 sind es 5 Zahlen.', '5 · 30° = 150°', '150° ist mehr als 90° → <b>stumpf</b>']) +
        regeln(['Ecke von Tür, Fenster, Heft → <b>recht</b> · Spitze eines Pizzastücks → <b>spitz</b> · weit aufgeklappter Laptop → <b>stumpf</b>']) +
        achtung('Auch um <b>9 Uhr</b> ist es ein rechter Winkel: Von der 9 bis zur 12 sind es 3 Zahlen → 3 · 30° = 90°.') +
        soTest('Ist der Winkel spitz, recht oder stumpf?', '', 'Es ist genau 2 Uhr. Welchen Winkel bilden die Zeiger?', '2 · 30° = 60° → <b>spitz</b>'),
      aufgaben: ['grad', 'grad'] },
    { t: 'Umfang: einmal rundherum', kurz: '<b>Umfang = alle Seiten addieren</b>. Dreieck mit 3 cm, 4 cm, 5 cm: U = 3 + 4 + 5 = 12 cm.',
      html: () => lead('Der <b>Umfang</b> ist der Weg einmal ganz um die Figur herum. Zaun um ein Beet, Rahmen um ein Bild, Runde um den Sportplatz: immer der Umfang.') +
        dreieckBild(4, 3, 5, 'cm') +
        SO(['Schreib alle Seitenlängen auf.', 'Zähl alle zusammen.', 'Schreib die Einheit dazu (cm, m).']) +
        BSP('das Dreieck im Bild', ['Seiten: 3 cm, 4 cm, 5 cm', 'U = 3 cm + 4 cm + 5 cm = <b>12 cm</b>']) +
        achtung('Vergiss keine Seite. Bleibt bei einem Zaun ein Tor frei (z. B. 1 m), ziehst du es am Ende ab.') +
        soTest('Berechne den Umfang.', '', 'Ein Dreieck hat die Seiten 6 cm, 8 cm und 9 cm.', '6 + 8 + 9 = <b>23 cm</b>'),
      aufgaben: ['umfangD', 'zaun'] },
    { t: 'Quadrat und Rechteck – auch rückwärts', kurz: 'Quadrat: <b>U = 4 · Seite</b>. Rechteck: <b>U = 2 · (Länge + Breite)</b>. Rückwärts: Quadrat-Seite = U : 4.',
      html: () => lead('Beim Quadrat und beim Rechteck geht es schneller mit einer <b>Formel</b> (einer festen Rechenregel).') +
        '<div class="pt-reihe">' + rechteckBild(5, 5, 'cm', true) + rechteckBild(6, 4, 'cm') + '</div>' +
        SO(['Quadrat: <b>U = 4 · Seite</b>.', 'Rechteck: <b>U = 2 · (Länge + Breite)</b>. Erst die Klammer rechnen!', 'Rückwärts beim Quadrat: Seite = U : 4.', 'Rückwärts beim Rechteck: U − 2 · Länge = zwei Breiten. Dann : 2.']) +
        BSP('drei Aufgaben', ['Quadrat mit 5 cm: U = 4 · 5 cm = <b>20 cm</b>', 'Rechteck 6 cm × 4 cm: U = 2 · (6 + 4) = 2 · 10 = <b>20 cm</b>', 'Rechteck mit U = 54 cm und Länge 14 cm: 2 · 14 = 28 → 54 − 28 = 26 → 26 : 2 = <b>13 cm</b> breit']) +
        achtung('Beim Rechteck nicht nur Länge + Breite rechnen – das ist erst der <b>halbe</b> Weg. Mal 2!') +
        soTest('Berechne den Umfang.', '', 'Rechteck: 8 cm lang, 5 cm breit', 'U = 2 · (8 + 5) = <b>26 cm</b>'),
      aufgaben: ['umfangQ', 'umfangR', 'seite'] },
  ],
  karten: {
    winkel: { t: 'Spitz, recht oder stumpf?', gen: (b) => {
      const art = zufall(['spitz', 'recht', 'stumpf']), g = art === 'spitz' ? ganz(4, 13) * 5 : art === 'recht' ? 90 : ganz(23, 33) * 5;
      const warum = { spitz: 'Der Winkel ist <b>enger</b> als die Ecke eines Blattes (kleiner als 90°) → <b>spitzer Winkel</b>.', recht: 'Der Winkel ist genau so groß wie die Ecke eines Blattes (90°) → <b>rechter Winkel</b>.', stumpf: 'Der Winkel ist <b>weiter offen</b> als die Ecke eines Blattes (größer als 90°) → <b>stumpfer Winkel</b>.' }[art];
      return W('Welcher Winkel ist das?', WN[art], [], warum, { bild: winkelBild(g, ganz(0, 71) * 5, b < 2), optionen: WOPT });
    } },
    grad: { t: 'Winkel einordnen', gen: () => {
      const art = zufall(['zahl', 'zahl', 'uhr', 'text']), name = (g) => (g < 90 ? 'spitz' : g === 90 ? 'recht' : 'stumpf');
      if (art === 'uhr') {
        const h = zufall([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]), st = Math.min(h, 12 - h), g = st * 30, a = name(g);
        return W('Es ist genau <b>' + h + ' Uhr</b>. Welchen Winkel bilden die beiden Zeiger?', WN[a], [], 'Von einer Zahl zur nächsten sind es 30°. Um ' + h + ' Uhr: ' + st + ' · 30° = ' + g + '° → <b>' + WN[a] + '</b>.', { bild: uhr(h, 0, 150), optionen: WOPT });
      }
      if (art === 'text') { const [s, a] = zufall(WTEXT); return W(s + ' Wie heißt so ein Winkel?', WN[a], [], 'Die Ecke eines Blattes ist ein rechter Winkel (90°). Enger → spitz, weiter offen → stumpf. Hier: <b>' + WN[a] + '</b>.', { optionen: WOPT }); }
      const g = zufall([ganz(2, 17) * 5, 90, ganz(19, 34) * 5]), a = name(g);
      return W('Ein Winkel ist <b>' + g + '°</b> groß. Wie heißt er?', WN[a], [], g + '° ist ' + (a === 'spitz' ? 'kleiner als 90°' : a === 'recht' ? 'genau 90°' : 'größer als 90°') + ' → <b>' + WN[a] + '</b>.', { optionen: WOPT });
    } },
    umfangD: { t: 'Umfang Dreieck', gen: (b) => {
      let a, c, d; do { a = ganz(3, 12); c = ganz(3, 12); d = ganz(Math.abs(a - c) + 1, Math.min(14, a + c - 1)); if (b >= 2 && Math.random() < 0.3) a += 0.5; } while (!dick(a, c, d));
      const e = zufall(['cm', 'cm', 'm']), U = rd(a + c + d), frage = 'Ein Dreieck hat die Seiten <b>' + Z(a) + ' ' + e + '</b>, <b>' + Z(c) + ' ' + e + '</b> und <b>' + Z(d) + ' ' + e + '</b>. Berechne den Umfang.';
      const warum = 'Umfang = alle Seiten addieren: ' + Z(a) + ' + ' + Z(c) + ' + ' + Z(d) + ' = <b>' + Z(U) + ' ' + e + '</b>.', bild = dreieckBild(a, c, d, e);
      if (b === 0) return W(frage, Z(U) + ' ' + e, anders(U, [rd(a + c), rd(c + d), rd(U + 1), rd(2 * (a + c))]).map((x) => Z(x) + ' ' + e), warum, { bild });
      return T(frage, Z(U), warum, { bild, nach: e, consigne: ['Berechne den Umfang.'] });
    } },
    umfangQ: { t: 'Umfang Quadrat', gen: (b) => {
      const s = b >= 2 && Math.random() < 0.3 ? ganz(2, 9) + 0.5 : ganz(2, 15), e = zufall(['cm', 'cm', 'm']), U = rd(4 * s), frage = 'Ein Quadrat hat die Seite <b>' + Z(s) + ' ' + e + '</b>. Berechne den Umfang.';
      const warum = 'Beim Quadrat sind alle 4 Seiten gleich lang: U = 4 · ' + Z(s) + ' ' + e + ' = <b>' + Z(U) + ' ' + e + '</b>.', bild = rechteckBild(s, s, e, true);
      if (b === 0) return W(frage, Z(U) + ' ' + e, anders(U, [rd(s * s), 2 * s, s + 4, 3 * s]).map((x) => Z(x) + ' ' + e), warum, { bild });
      return T(frage, Z(U), warum, { bild, nach: e, consigne: ['Berechne den Umfang.'] });
    } },
    umfangR: { t: 'Umfang Rechteck', gen: (b) => {
      const l0 = ganz(3, 15), br = ganz(2, l0 - 1), l = b >= 2 && Math.random() < 0.3 ? l0 + 0.5 : l0, e = zufall(['cm', 'cm', 'm']), U = rd(2 * (l + br));
      const frage = 'Ein Rechteck ist <b>' + Z(l) + ' ' + e + '</b> lang und <b>' + Z(br) + ' ' + e + '</b> breit. Berechne den Umfang.';
      const warum = 'U = 2 · (Länge + Breite) = 2 · (' + Z(l) + ' + ' + Z(br) + ') = 2 · ' + Z(rd(l + br)) + ' = <b>' + Z(U) + ' ' + e + '</b>.', bild = rechteckBild(l, br, e);
      if (b === 0) return W(frage, Z(U) + ' ' + e, anders(U, [rd(l + br), rd(l * br), rd(2 * l + br), rd(U + 2)]).map((x) => Z(x) + ' ' + e), warum, { bild });
      return T(frage, Z(U), warum, { bild, nach: e, consigne: ['Berechne den Umfang.'] });
    } },
    zaun: { t: 'Umfang im Alltag', gen: (b) => {
      const [was, wasQ, e, mi, ma, f, torOk] = zufall(ZAUN), quad = !!wasQ && Math.random() < 0.3, l = ganz(mi, ma), br = quad ? l : ganz(Math.max(1, Math.round(mi / 2)), l - 1), tor = torOk && b >= 2 && Math.random() < 0.4;
      const U = 2 * (l + br), r = tor ? U - 1 : U;
      const frage = (quad ? wasQ + ' hat die Seite <b>' + l + ' ' + e + '</b>. ' : was + ' ist <b>' + l + ' ' + e + '</b> lang und <b>' + br + ' ' + e + '</b> breit. ') + (tor ? 'Für das Tor bleibt <b>1 m</b> frei. ' : '') + f;
      const warum = 'Rundherum = Umfang: ' + (quad ? '4 · ' + l : '2 · (' + l + ' + ' + br + ')') + ' = ' + (tor ? U + ' m. Ohne das Tor: ' + U + ' − 1 = <b>' + r + ' m</b>.' : '<b>' + U + ' ' + e + '</b>.');
      if (b === 0) return W(frage, r + ' ' + e, anders(r, [l + br, l * br, 2 * l + br, U + 2]).map((x) => Z(x) + ' ' + e), warum);
      return T(frage, String(r), warum, { nach: e, consigne: ['Löse die Sachaufgabe.'] });
    } },
    seite: { t: 'Seite aus dem Umfang', gen: (b) => {
      let frage, r, warum, fal;
      if (Math.random() < 0.5) { const s = ganz(2, 15), U = 4 * s; frage = 'Ein Quadrat hat den Umfang <b>' + U + ' cm</b>. Wie lang ist eine Seite?'; r = s; warum = 'Das Quadrat hat 4 gleich lange Seiten: ' + U + ' cm : 4 = <b>' + s + ' cm</b>.'; fal = [U / 2, U - 4, 2 * s, s + 2]; }
      else { const l = ganz(4, 15), br = ganz(2, l - 1), U = 2 * (l + br); frage = 'Ein Rechteck hat den Umfang <b>' + U + ' cm</b> und ist <b>' + l + ' cm</b> lang. Wie breit ist es?'; r = br; warum = 'Zwei Längen: 2 · ' + l + ' = ' + 2 * l + ' cm. Für zwei Breiten bleiben ' + U + ' − ' + 2 * l + ' = ' + 2 * br + ' cm. Eine Breite: ' + 2 * br + ' : 2 = <b>' + br + ' cm</b>.'; fal = [U - l, U / 2, (U - l) / 2, U / 4]; }
      if (b === 0) return W(frage, r + ' cm', anders(r, fal).map((x) => Z(x) + ' cm'), warum);
      return T(frage, String(r), warum, { nach: 'cm', consigne: ['Berechne die Seitenlänge.'] });
    } },
  },
  test: () => [['winkel', 1], ['grad', 1], ['umfangD', 1], ['umfangQ', 1], ['umfangR', 2], ['zaun', 2], ['seite', 2]],
};

export default {
  code: 'TEST-MA2', fach: 'ma', nr: 2, titel: 'Dezimalzahlen, Größen und Geometrie', thema: 'Dezimalzahlen, erste Brüche, Liter und Kilogramm, Strecken, Winkel und Umfang', a1: '#2a9d8f', a2: '#5fd3c4', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Mütze „Komma“', { art: 'kopf', sy: '🧶', wert: 'muetze', farbe: '#2a9d8f' }],
};
