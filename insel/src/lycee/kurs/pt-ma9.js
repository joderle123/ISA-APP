// Prüfungs-Training Mathe · Modul 9 „Rationale Zahlen, Polynome und Pythagoras“ (Inhalte: Mathe-Programm M9, tools/hefte/daten/mathe-programm.json
// und tools/hefte/inhalt/mathe-m9.mjs). 6 Etappen = 6 Teile des Tests, zusammen 60 Punkte. Jede Karte erzeugt neue Zahlen;
// Stufe 0 = antippen, ab Stufe 1/2 = selbst rechnen. Terme ohne Hochzahl tippt man ein (4x - 7), Terme mit x² legt man mit Kacheln.
// Personen und Zahlen: ausgedacht.
import { esc, zufall, mischen, ganz, einige, wahlAus, zahl, lead, achtung, trick, regeln, soTest, tabelle, zahlenstrahl } from './pruefung-hilfe.js';

// ---------- kleine Bausteine ----------
const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [].concat(loesung).map(String), zahl: true, warum, ...x });
const B = (t) => '<b class="pt-zahl">' + t + '</b>';
// Erklär-Bausteine: Schritte zum Nachmachen und ein vorgerechnetes Beispiel mit allen Zwischenschritten
const SO = (schritte) => '<div class="pf-regeln"><p><b>So gehst du vor:</b></p>' + schritte.map((s, i) => '<p>' + (i + 1) + '. ' + s + '</p>').join('') + '</div>';
const BSP = (titel, zeilen) => '<div class="pf-regeln pt-bsp"><p><b>✏️ Beispiel: ' + titel + '</b></p>' + zeilen.map((z) => '<p>' + z + '</p>').join('') + '</div>';
const Z = (n) => zahl(n);
const asc = (x) => zahl(x).replace('−', '-');   // Lösung zum Vergleichen: normales Minus
// Zahl-Antwort: Lösung mit normalem Minus, angezeigt mit −
const TZ = (frage, x, warum, extra = {}) => T(frage, asc(x), warum, { muster: zahl(x), ...extra });
const N = (x) => (x < 0 ? '(' + zahl(x) + ')' : zahl(x));   // negative Zahl hinter einem Rechenzeichen: in Klammern
const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;
const ggT = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const HOCH = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
const hoch = (n) => String(n).split('').map((d) => HOCH[+d]).join('');
const BR = (z, n) => '<span style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.1;margin:0 3px;font-weight:800"><span style="border-bottom:2px solid currentColor;padding:0 3px">' + z + '</span><span style="padding:0 3px">' + n + '</span></span>';
const kz = (max) => (Math.random() < 0.5 ? -1 : 1) * ganz(1, max);   // Koeffizient ≠ 0

// ---------- Monome und Polynome: Glieder als [Koeffizient, Hochzahl] ----------
const mono = (k, e, v = 'x') => (e === 0 ? String(Math.abs(k)) : (Math.abs(k) === 1 ? '' : Math.abs(k)) + v + (e > 1 ? hoch(e) : ''));
const MS = (k, e, v = 'x') => (k < 0 ? '−' : '') + mono(k, e, v);   // Monom mit Vorzeichen
const MK = (k, e, v = 'x') => (k < 0 ? '(' + MS(k, e, v) + ')' : MS(k, e, v));   // … hinter einem Rechenzeichen
const poly = (ts, v = 'x') => { const t = ts.filter(([k]) => k !== 0); return t.length ? t.map(([k, e], i) => (i === 0 ? (k < 0 ? '−' : '') : k < 0 ? ' − ' : ' + ') + mono(k, e, v)).join('') : '0'; };
const sammle = (ts) => { const m = new Map(); for (const [k, e] of ts) m.set(e, (m.get(e) || 0) + k); return [...m].map(([e, k]) => [k, e]).filter(([k]) => k !== 0).sort((p, q) => q[1] - p[1]); };
const teil = (ts, e) => ts.filter(([, x]) => x === e);
function perms(a) { if (a.length <= 1) return [a.slice()]; const out = []; a.forEach((x, i) => { for (const r of perms([...a.slice(0, i), ...a.slice(i + 1)])) out.push([x, ...r]); }); return out; }
// alle üblichen Schreibweisen eines Polynoms (Reihenfolge, Leerzeichen, - statt −). Zuerst: so, wie man es tippt.
function polyL(ts, v = 'x') {
  const t = ts.filter(([k]) => k !== 0), out = new Set([poly(t, v).replace(/−/g, '-')]), OPS = [' X ', 'X', 'X ', ' X'];
  for (const p of perms(t)) {
    const n = p.length - 1;
    for (let m = 0; m < 4 ** n; m++) {
      let s = MS(p[0][0], p[0][1], v), mm = m;
      for (let i = 1; i <= n; i++) { s += OPS[mm % 4].replace('X', p[i][0] < 0 ? '−' : '+') + mono(p[i][0], p[i][1], v); mm = Math.floor(mm / 4); }
      out.add(s); out.add(s.replace(/−/g, '-'));
    }
  }
  return [...out].flatMap((s) => (/[²³]/.test(s) ? [s, s.replace(/²/g, '^2').replace(/³/g, '^3')] : [s]));
}
// Schreibweisen von „Faktor(Klammer)“: 4(2x - 3), 4·(2x − 3), 4 * (2x-3) …
function faktorL(f, inner, v = 'x') {
  const innen = polyL(inner, v), out = new Set([f.replace(/−/g, '-') + '(' + innen[0] + ')']);
  for (const F of [f, f.replace(/−/g, '-')]) for (const j of ['', ' ', '·', ' · ', '*', ' * ']) for (const i of innen) out.add(F + j + '(' + i + ')');
  return [...out];
}
const TIPP = '<br><small>Im Feld schreibst du zum Beispiel: 3x + 5 oder 2x - 4</small>';
const TP = (frage, loesungen, warum, x = {}) => T(frage + TIPP, loesungen, warum, { zahl: false, breit: true, ...x });
// Polynom mit x² oder x³ mit Kacheln legen (geordnet: x³, x², x, Zahl); extra = falsche Glieder (typische Fehler)
function polyKacheln(frage, res, extra, warum, x = {}, v = 'x') {
  const t = res.filter(([k]) => k !== 0), folge = [];
  t.forEach(([k, e], i) => { if (i === 0) folge.push(MS(k, e, v)); else folge.push(k < 0 ? '−' : '+', mono(k, e, v)); });
  const dazu = einige([...new Set(extra)].filter((s) => !folge.includes(s) && s !== '0'), 2);
  return { typ: 'kacheln', frage: frage + '<br><small>Leg das Ergebnis mit den Kacheln. Ordne: zuerst die höchste Hochzahl, zum Schluss die Zahl.</small>', kacheln: mischen([...folge, ...dazu, zufall(['+', '−'])]), folge, loesungen: [folge.join(' ')], warum, ...x };
}
const glieder = (ws) => ws.flatMap((w) => w.map(([k, e]) => mono(k, e)));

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
const punkt = (p, farbe = DUNKEL) => '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5" fill="' + farbe + '"/>';
const rechterWinkel = (V, u, q, r = 15) => '<path d="M' + P2(plus(V, mal(u, r))) + ' L' + P2(plus(V, plus(mal(u, r), mal(q, r)))) + ' L' + P2(plus(V, mal(q, r))) + '" fill="none" stroke="' + ROT + '" stroke-width="2.5"/><circle cx="' + (V[0] + (u[0] + q[0]) * r * 0.5).toFixed(1) + '" cy="' + (V[1] + (u[1] + q[1]) * r * 0.5).toFixed(1) + '" r="2.2" fill="' + ROT + '"/>';
function einpassen(P, w, h, rx, ry) {   // Punkte (y nach oben) ins Bild w × h (y nach unten)
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), dx = Math.max(...xs) - x0 || 1, dy = Math.max(...ys) - y0 || 1;
  const k = Math.min((w - 2 * rx) / dx, (h - 2 * ry) / dy), ox = (w - dx * k) / 2, oy = (h - dy * k) / 2;
  return P.map(([x, y]) => [ox + (x - x0) * k, h - oy - (y - y0) * k]);
}
// Dreieck: seiten[i] gehört zur Seite gegenüber Ecke i; recht = Ecke mit rechtem Winkel
function dreieck(E, { namen = ['A', 'B', 'C'], seiten = [], recht = -1, extra = '', w = 340, h = 230, farben = [] } = {}) {
  const G = [(E[0][0] + E[1][0] + E[2][0]) / 3, (E[0][1] + E[1][1] + E[2][1]) / 3];
  let s = '<path d="M' + P2(E[0]) + ' L' + P2(E[1]) + ' L' + P2(E[2]) + ' Z" fill="#0E7C66" fill-opacity=".1" stroke="' + DUNKEL + '" stroke-width="3" stroke-linejoin="round"/>' + extra;
  if (recht >= 0) s += rechterWinkel(E[recht], ein(minus(E[(recht + 1) % 3], E[recht])), ein(minus(E[(recht + 2) % 3], E[recht])));
  for (let i = 0; i < 3; i++) if (seiten[i]) {
    const P = E[(i + 1) % 3], Q = E[(i + 2) % 3], M = mitte(P, Q), d = ein(minus(M, G)), breite = String(seiten[i]).length * 16 * 0.6;
    s += txt(plus(M, mal(d, 10 + Math.abs(d[0]) * breite / 2 + Math.abs(d[1]) * 10)), seiten[i], { farbe: farben[i] || BLAU });
  }
  for (let i = 0; i < 3; i++) if (namen[i]) s += txt(plus(E[i], mal(ein(minus(E[i], G)), 17)), namen[i], { gr: 18 });
  return svg(w, h, s, 'Dreieck');
}
// rechtwinkliges Dreieck, maßstabsgetreu: Kathete k1 (zu Ecke r+1), k2 (zu Ecke r+2), rechter Winkel bei Ecke r; lage 0–3 = gedreht
function rdreieck(k1, k2, { r = 2, lage = ganz(0, 3), namen, seiten = [], farben } = {}) {
  const lang = Math.max(1, ...seiten.map((x) => String(x || '').length)), w = lang > 6 ? 420 : 340, h = 244;
  let P;
  if (lage === 3) { const c = Math.hypot(k1, k2); P = [[(k1 * k1) / c, (k1 * k2) / c], [0, 0], [c, 0]]; }
  else { P = [[0, 0], [k1, 0], [0, k2]]; if (lage === 1) P = P.map(([x, y]) => [-x, y]); if (lage === 2) P = P.map(([x, y]) => [x, -y]); }
  const E = []; E[r] = P[0]; E[(r + 1) % 3] = P[1]; E[(r + 2) % 3] = P[2];
  return dreieck(einpassen(E, w, h, Math.max(58, 18 + 9.6 * lang), 44), { namen, seiten, recht: r, w, h, farben });
}
// Standard: rechter Winkel bei C, Katheten a und b, Hypotenuse c
const abcBild = (a, b, la, lb, lc, lage) => rdreieck(b, a, { lage, seiten: [la, lb, lc] });
// Sachaufgaben-Skizzen: Leiter, Drachen, Rampe (rechter Winkel unten)
function alltagBild(art, { schraeg, waag, senk }) {
  let s = linie([20, 200], [330, 200], { d: 4 }), R, H, F, sx;
  if (art === 'leiter') {
    R = [86, 200]; H = [86, 42]; F = [236, 200]; sx = 36;
    s += '<rect x="62" y="20" width="24" height="180" fill="#e6e8ef" stroke="' + DUNKEL + '" stroke-width="2"/>';
    const u = ein(minus(H, F)), n = [-u[1], u[0]], L = Math.hypot(...minus(H, F));
    s += linie(plus(F, mal(n, 5)), plus(H, mal(n, 5)), { farbe: '#a0522d', d: 4 }) + linie(plus(F, mal(n, -5)), plus(H, mal(n, -5)), { farbe: '#a0522d', d: 4 });
    for (let t = 18; t < L - 8; t += 22) { const p = plus(F, mal(u, t)); s += linie(plus(p, mal(n, 5)), plus(p, mal(n, -5)), { farbe: '#a0522d', d: 3 }); }
  } else if (art === 'drachen') {
    R = [250, 200]; H = [250, 44]; F = [84, 200]; sx = 290;
    s += linie(R, H, { farbe: '#8a90a2', d: 2, strich: '6 5' }) + linie(F, H, { farbe: ROT, d: 2.5 }) + '<path d="M250 26 L264 44 L250 66 L236 44 Z" fill="#ffd166" stroke="' + DUNKEL + '" stroke-width="2"/>' +
      '<circle cx="84" cy="168" r="8" fill="none" stroke="' + DUNKEL + '" stroke-width="2.5"/>' + linie([84, 176], [84, 192], { d: 2.5 }) + linie([84, 192], [76, 200], { d: 2.5 }) + linie([84, 192], [92, 200], { d: 2.5 });
  } else {
    R = [286, 200]; H = [286, 112]; F = [56, 200]; sx = 316;
    s += '<path d="M' + P2(F) + ' L' + P2(H) + ' L' + P2(R) + ' Z" fill="#c9ced9" stroke="' + DUNKEL + '" stroke-width="3"/>';
  }
  s += rechterWinkel(R, ein(minus(H, R)), ein(minus(F, R)));
  const M = mitte(H, F), n = ein([H[1] - F[1], F[0] - H[0]]), aussen = (n[0] * (M[0] - R[0]) + n[1] * (M[1] - R[1])) > 0 ? n : mal(n, -1);
  s += txt(plus(M, mal(aussen, 14 + Math.abs(aussen[0]) * String(schraeg).length * 4.4 + Math.abs(aussen[1]) * 10)), schraeg, { farbe: ROT }) + txt([(R[0] + F[0]) / 2, 220], waag, { farbe: BLAU }) + txt([sx, (R[1] + H[1]) / 2], senk, { farbe: BLAU });
  return svg(350, 236, s, 'Skizze');
}
// Rechteck mit Diagonale (Breite × Höhe im richtigen Verhältnis)
function rechteckBild(bw, bh, lb, lh, ld) {
  const k = Math.min(220 / bw, 130 / bh), w = bw * k, h = bh * k, x0 = 50, y0 = 30 + (130 - h) / 2;
  const A = [x0, y0 + h], C = [x0 + w, y0];
  return svg(340, 210, '<rect x="' + x0 + '" y="' + y0.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="#5ec8ff" fill-opacity=".2" stroke="' + DUNKEL + '" stroke-width="3"/>' + linie(A, C, { farbe: ROT, d: 3, strich: '9 6' }) +
    rechterWinkel([x0 + w, y0 + h], [0, -1], [-1, 0]) + txt([x0 + w / 2, y0 + h + 20], lb, { farbe: BLAU }) + txt([x0 + w + 8, y0 + h / 2], lh, { farbe: BLAU, anker: 'start' }) + txt(plus(mitte(A, C), mal(ein([-(C[1] - A[1]), C[0] - A[0]]), -18)), ld, { farbe: ROT }), 'Rechteck');
}
// Quader im Schrägbild mit Boden- und Raumdiagonale
function quaderBild(la, lb, lh) {
  const F1 = [110, 200], F2 = [260, 200], F3 = [260, 92], F4 = [110, 92], d = [70, -50], B1 = plus(F1, d), B2 = plus(F2, d), B3 = plus(F3, d), B4 = plus(F4, d);
  const kante = (p, q) => linie(p, q, { d: 2.5 }), versteckt = (p, q) => linie(p, q, { farbe: '#8a90a2', d: 2, strich: '5 5' });
  return svg(410, 232, kante(F1, F2) + kante(F2, F3) + kante(F3, F4) + kante(F4, F1) + kante(F4, B4) + kante(F3, B3) + kante(B4, B3) + kante(F2, B2) + kante(B2, B3) + versteckt(F1, B1) + versteckt(B1, B2) + versteckt(B1, B4) +
    linie(F1, B2, { farbe: BLAU, d: 2.5, strich: '8 5' }) + linie(F1, B3, { farbe: ROT, d: 3.5 }) + txt([185, 218], la, { farbe: BLAU }) + txt([308, 186], lb, { farbe: BLAU, anker: 'start' }) + txt([102, 146], lh, { farbe: BLAU, anker: 'end' }) + txt([272, 70], 'r', { farbe: ROT, gr: 18 }), 'Quader');
}
// gleichschenkliges Dreieck mit Höhe
function hoeheBild(ls, lg, lh) {
  const E = [[50, 196], [290, 196], [170, 48]], M = [170, 196];
  return dreieck(E, { namen: ['', '', ''], seiten: [ls, ls, lg], extra: linie([170, 48], M, { farbe: ROT, d: 3, strich: '8 5' }) + rechterWinkel(M, [0, -1], [1, 0]) + txt([180, 132], lh, { farbe: ROT, anker: 'start' }), w: 340, h: 226 });
}
// zwei Geraden g und h: parallel, senkrecht oder schräg
function linienBild(art) {
  const th = (ganz(-25, 25) * Math.PI) / 180, d1 = [Math.cos(th), Math.sin(th)], P1 = [160, 80];
  let d2, S, s = '';
  if (art === 'parallel') { d2 = d1; S = [160, 160]; }
  else { const phi = art === 'senkrecht' ? Math.PI / 2 : (zufall([1, -1]) * ganz(35, 60) * Math.PI) / 180; d2 = [Math.cos(th + phi), Math.sin(th + phi)]; if (d2[1] < 0) d2 = mal(d2, -1); S = plus(P1, mal(d1, ganz(-40, 40))); }
  s += linie(plus(P1, mal(d1, -220)), plus(P1, mal(d1, 220)), { farbe: BLAU, d: 3.5 }) + linie(plus(S, mal(d2, -220)), plus(S, mal(d2, 220)), { farbe: ROT, d: 3.5 });
  if (art === 'senkrecht') s += rechterWinkel(S, d1, d2);
  const n1 = [-d1[1], d1[0]], n2 = [-d2[1], d2[0]];
  s += txt(plus(plus(P1, mal(d1, 125)), mal(n1, -14)), 'g', { gr: 18, farbe: BLAU }) + txt(plus(plus(S, mal(d2, art === 'parallel' ? 125 : 80)), mal(n2, 14)), 'h', { gr: 18, farbe: ROT });
  return svg(320, 220, s, 'Zwei Geraden');
}
// Kästchengitter 10 × 8 mit Spiegelachse s (senkrecht bei x = 5 oder waagerecht bei y = 4)
function gitter(punkte, senk) {
  const k = 28, X = (x) => 20 + x * k, Y = (y) => 14 + (8 - y) * k;
  let s = '';
  for (let i = 0; i <= 10; i++) s += linie([X(i), Y(0)], [X(i), Y(8)], { farbe: '#d7dbe6', d: 1 });
  for (let j = 0; j <= 8; j++) s += linie([X(0), Y(j)], [X(10), Y(j)], { farbe: '#d7dbe6', d: 1 });
  s += senk ? linie([X(5), Y(0) + 4], [X(5), Y(8) - 4], { farbe: ROT, d: 3, strich: '10 6' }) + txt([X(5) + 12, Y(8) + 10], 's', { farbe: ROT, gr: 18 })
    : linie([X(0) - 4, Y(4)], [X(10) + 4, Y(4)], { farbe: ROT, d: 3, strich: '10 6' }) + txt([X(10) - 8, Y(4) - 12], 's', { farbe: ROT, gr: 18 });
  for (const [x, y, t, f] of punkte) { const links = x >= 10 || punkte.some((q) => q[0] === x + 1 && q[1] === y); s += punkt([X(x), Y(y)], f || DUNKEL) + txt([X(x) + (links ? -11 : 11), Y(y) + (y >= 7 ? 13 : -11)], t, { gr: 16, farbe: f || DUNKEL }); }
  return svg(320, 252, s, 'Gitter mit Spiegelachse');
}
// Koordinatensystem −6 … 6 / −5 … 5 mit hervorgehobener Spiegelachse
function koordBild(punkte, achse) {
  const k = 22, X = (x) => 15 + (x + 6) * k, Y = (y) => 13 + (5 - y) * k;
  let s = '';
  for (let i = -6; i <= 6; i++) s += linie([X(i), Y(-5)], [X(i), Y(5)], { farbe: '#e3e6ee', d: 1 });
  for (let j = -5; j <= 5; j++) s += linie([X(-6), Y(j)], [X(6), Y(j)], { farbe: '#e3e6ee', d: 1 });
  s += linie([X(-6), Y(0)], [X(6) + 6, Y(0)], { farbe: achse === 'x' ? ROT : DUNKEL, d: achse === 'x' ? 3.5 : 2 }) + linie([X(0), Y(-5)], [X(0), Y(5) - 6], { farbe: achse === 'y' ? ROT : DUNKEL, d: achse === 'y' ? 3.5 : 2 });
  s += txt([X(6) + 4, Y(0) + 14], 'x', { gr: 14 }) + txt([X(0) + 12, Y(5) - 2], 'y', { gr: 14 });
  for (let i = -5; i <= 5; i++) if (i) s += txt([X(i), Y(0) + 13], String(i).replace('-', '−'), { gr: 10, farbe: '#5b6472' }) + (i >= -4 && i <= 4 ? txt([X(0) - 10, Y(i)], String(i).replace('-', '−'), { gr: 10, farbe: '#5b6472' }) : '');
  for (const [x, y, t] of punkte) s += punkt([X(x), Y(y)], BLAU) + txt([X(x) + 12, Y(y) - 11], t, { gr: 15, farbe: BLAU });
  return svg(316, 268, s, 'Koordinatensystem');
}
// Flächenmodell für a(b + c)
function flaechenModell(f, teile, innen) {
  const breiten = [150, 90, 70].slice(0, teile.length);
  let x = 60, s = txt([36, 85], f, { farbe: ROT, gr: 18 });
  teile.forEach((t, i) => { s += '<rect x="' + x + '" y="40" width="' + breiten[i] + '" height="90" fill="' + ['#5ec8ff', '#ffd166', '#7dffb0'][i] + '" fill-opacity=".4" stroke="' + DUNKEL + '" stroke-width="2.5"/>' + txt([x + breiten[i] / 2, 24], t, { farbe: BLAU }) + txt([x + breiten[i] / 2, 85], innen[i], { gr: 17 }); x += breiten[i]; });
  return svg(x + 20, 146, s, 'Flächenmodell');
}

// ---------- Etappe 1: Rationale Zahlen und Rechenregeln ----------
const FR = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10]];
const rz = (w, t, h) => ({ w, t, h: h || t });   // Wert, Text (Optionen, Kacheln), HTML (Fragen)
function rational(art) {
  if (art === 'bruch') { const [z, n] = zufall(FR), neg = Math.random() < 0.7; return rz((neg ? -z : z) / n, (neg ? '−' : '') + z + '/' + n, (neg ? '−' : '') + BR(z, n)); }
  if (art === 'dez') { const x = ((Math.random() < 0.7 ? -1 : 1) * ganz(1, 45)) / 10; return rz(x, zahl(x)); }
  const x = (Math.random() < 0.6 ? -1 : 1) * ganz(1, 6); return rz(x, zahl(x));
}
const alsDez = (zs) => zs.filter((z) => z.t.includes('/')).map((z) => z.t + ' = ' + zahl(z.w)).join(' · ');
const E1 = {
  id: 'rational', t: 'Rationale Zahlen und Rechenregeln', sy: '🧊', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 10,
  imTest: [['Setze < oder > ein. Ordne die Zahlen.'], ['Berechne. Achte auf die Reihenfolge.']],
  regeln: [
    { t: 'Rationale Zahlen am Zahlenstrahl', kurz: '<b>Rationale Zahlen</b> (ℚ): alle Zahlen, die man als Bruch schreiben kann – positiv und negativ. Am Zahlenstrahl gilt: <b>links ist kleiner</b>.',
      html: () => lead('<b>Rationale Zahlen</b> (ℚ) sind alle Zahlen, die man als Bruch schreiben kann: ganze Zahlen, Brüche und Dezimalzahlen – positiv und negativ. Zum Beispiel −4; ' + BR(2, 3) + '; −0,75.') +
        zahlenstrahl(-2, 1, 0.25, [[-1.5, '−1,5'], [-0.75, '−3/4'], [0.5, '0,5']], { beschriften: (v) => Math.abs(v - Math.round(v)) < 1e-9 }) +
        SO(['Brüche schreibst du als Dezimalzahl: −3/4 = −0,75.', 'Pfeil ablesen: Bestimme, wie viel ein Strich ist. Zähl ab der nächsten ganzen Zahl.', 'Vergleichen: Weiter <b>links</b> am Zahlenstrahl ist <b>kleiner</b>.']) +
        BSP('−1,5 · −3/4 · 0,5 (Bild)', ['−3/4 = −0,75', 'von links nach rechts: −1,5, dann −0,75, dann 0,5', '→ <b>−1,5 &lt; −3/4 &lt; 0,5</b>']) +
        achtung('Jede negative Zahl ist kleiner als 0 und kleiner als jede positive Zahl – auch −0,1 &lt; 0,01.') +
        soTest('Setze < oder > ein. Ordne die Zahlen.', '', '−1,5 ▢ 0,5', '<b>−1,5 &lt; 0,5</b>'),
      aufgaben: ['strahl', 'vergleich@misch'] },
    { t: 'Zwei negative Zahlen vergleichen', kurz: 'Von zwei negativen Zahlen ist die <b>kleiner</b>, die <b>weiter von null weg</b> ist: −7 < −2 und −2,4 < −2,35.',
      html: () => lead('Bei negativen Zahlen ist es umgekehrt wie bei positiven: Die Zahl, die <b>weiter von null weg</b> ist, ist die kleinere.') +
        SO(['Schreib Brüche als Dezimalzahlen und mach alle gleich lang: −2,4 = −2,40.', 'Vergleiche die Zahlen ohne Minus: Welche ist weiter von null weg?', 'Die Zahl weiter weg von null ist die <b>kleinere</b>.']) +
        BSP('−2,4 ▢ −2,35', ['gleich lang: 2,40 und 2,35', '2,40 ist weiter von null weg', '→ <b>−2,4 &lt; −2,35</b>']) +
        regeln(['−0,8 &lt; ' + BR('−3', 4) + ', denn −3/4 = −0,75']) +
        achtung('Nicht nur auf die Ziffern schauen: −2,4 ist <b>kleiner</b> als −2,35. Denk an Temperaturen: −7 °C ist kälter als −2 °C.') +
        soTest('Setze < oder > ein. Ordne die Zahlen.', '', '0,4; −1,5; −1/2; 1/4; −2', '<b>−2 &lt; −1,5 &lt; −1/2 &lt; 1/4 &lt; 0,4</b>'),
      aufgaben: ['vergleich', 'ordnen'] },
    { t: 'Rechnen mit Vorzeichen', kurz: 'Plus: gleiche Vorzeichen → Beträge addieren; verschiedene → Beträge subtrahieren. Minus = plus die Gegenzahl. Mal/geteilt: gleiche Vorzeichen +, verschiedene −.',
      html: () => lead('So rechnest du mit positiven und negativen Zahlen. Der <b>Betrag</b> ist die Zahl ohne Vorzeichen.') +
        tabelle(['Rechnung', 'Regel', 'Beispiel'], [['plus, gleiche Vorzeichen', 'Beträge addieren, Vorzeichen bleibt', '−1,2 + (−0,8) = −2'], ['plus, verschiedene Vorzeichen', 'großer Betrag − kleiner Betrag; Vorzeichen der Zahl mit dem größeren Betrag', '−2,5 + 4 = 1,5'], ['minus', 'plus die Gegenzahl', '3 − (−2) = 3 + 2 = 5'], ['mal / geteilt', 'gleiche Vorzeichen → +, verschiedene → −', '(−0,5) · 4 = −2 · (−6) : (−2) = 3']]) +
        SO(['Steht minus vor einer Zahl in Klammern? Mach daraus plus die Gegenzahl: − (−2) → + 2.', 'Plus: gleiche oder verschiedene Vorzeichen? Regel aus der Tabelle.', 'Mal/geteilt: erst das Vorzeichen, dann die Zahl.']) +
        BSP('3,8 − (−2,7)', ['minus (−2,7) → plus 2,7', '3,8 + 2,7', '= <b>6,5</b>']) +
        achtung('Minus mal minus gibt plus: (−3) · (−4) = <b>12</b>. Aber −3 + (−4) = −7.') +
        soTest('Berechne. Achte auf die Reihenfolge.', '', '−2,5 + 4', '4 − 2,5 = 1,5 → <b>1,5</b>'),
      aufgaben: ['rechnen', 'rechnen'] },
    { t: 'Die Reihenfolge: Klammer, Potenz, Punkt, Strich', kurz: 'Klammern (innen zuerst) → Potenzen → Punkt (· :) → Strich (+ −). Gleiche Stufe: von links nach rechts.',
      html: () => lead('Wenn mehrere Rechenzeichen vorkommen, gilt eine feste Reihenfolge. Außen stehen oft eckige Klammern [ ].') +
        SO(['<b>Klammern</b> – die innerste zuerst.', '<b>Potenzen</b>: 2² = 4.', '<b>Punkt</b>: · und :', '<b>Strich</b>: + und − (gleiche Stufe: von links nach rechts).']) +
        BSP('50 − 2 · [3 + (7 − 2) · 4]', ['innen: 7 − 2 = 5', 'eckige Klammer: 3 + 5 · 4 = 3 + 20 = 23', '50 − 2 · 23 = 50 − 46 = <b>4</b>']) +
        regeln(['4 + 3 · 2² = 4 + 3 · 4 = 4 + 12 = <b>16</b>']) +
        achtung('−3² = −9, aber (−3)² = 9. Ohne Klammer gehört das Minus nicht zur Potenz.') +
        soTest('Berechne. Achte auf die Reihenfolge.', '', '10 + 3 · (1 − 7)²', '(−6)² = 36 → 3 · 36 = 108 → 10 + 108 = <b>118</b>'),
      aufgaben: ['reihenfolge', 'klammern', 'reihenfolge'] },
  ],
  karten: {
    vergleich: { t: '< oder >', gen: (_s, thema) => {   // thema 'misch': negativ gegen positiv oder 0 (zwei negative Zahlen erklärt die nächste Regel)
      const art = thema === 'misch' ? 'misch' : zufall(['neg', 'neg', 'bruch', 'ganz', 'misch']);
      let A, C;
      if (art === 'neg') { const x = ganz(10, 49); A = rz(-x / 10, zahl(-x / 10)); const y = -(x * 10 + zufall([-9, -7, -5, -3, 3, 5, 7, 9])) / 100; C = rz(y, zahl(y)); }
      else if (art === 'bruch') { A = rational('bruch'); if (A.w > 0) A = rz(-A.w, '−' + A.t, '−' + A.h); const y = (Math.round(A.w * 100) + zufall([-10, -5, 5, 10])) / 100; C = rz(y, zahl(y)); }
      else if (art === 'ganz') { let p, q; do { p = ganz(1, 9); q = ganz(1, 9); } while (p === q); A = rz(-p, zahl(-p)); C = Math.random() < 0.7 ? rz(-q, zahl(-q)) : rz(q, zahl(q)); }
      else { A = rational('dez'); if (A.w > 0) A = rz(-A.w, zahl(-A.w)); C = Math.random() < 0.5 ? rational('bruch') : rz(0, '0'); if (C.w < 0) C = rz(-C.w, C.t.replace('−', ''), C.h.replace('−', '')); }
      if (C.w === 0 && A.w === 0) C = rz(1, '1');
      if (Math.random() < 0.5) [A, C] = [C, A];
      const r = A.w < C.w ? '<' : '>', k = A.w < C.w ? A : C;
      const bruchTeil = [A, C].some((z) => z.t.includes('/')) ? 'Als Dezimalzahl: ' + alsDez([A, C]) + '. ' : '';
      const warum = bruchTeil + (A.w < 0 && C.w < 0 ? 'Beide Zahlen sind negativ: ' + k.t + ' ist weiter von null weg, also kleiner. ' : 'Negative Zahlen sind kleiner als 0 und als jede positive Zahl. ') + 'Also: <b>' + A.h + ' ' + (r === '<' ? '&lt;' : '&gt;') + ' ' + C.h + '</b>';
      return W(B(A.h) + ' ▢ ' + B(C.h) + '<br>Setze &lt; oder &gt; ein.', r, [], warum, { optionen: ['<', '>'], consigne: ['Setze < oder > ein.'] });
    } },
    ordnen: { t: 'Rationale Zahlen ordnen', gen: (b) => {
      const zs = [], arten = mischen(['bruch', 'dez', 'dez', 'ganz', zufall(['bruch', 'dez'])]).slice(0, b >= 2 ? 5 : 4);
      for (const a of arten) for (let n = 0; n < 60; n++) { const z = rational(a); if (!zs.some((y) => Math.abs(y.w - z.w) < 0.05 || y.t === z.t)) { zs.push(z); break; } }
      const auf = zs.slice().sort((x, y) => x.w - y.w), texte = auf.map((z) => z.t);
      const d = alsDez(zs), warum = (d ? 'Brüche als Dezimalzahl: ' + d + '. ' : '') + 'Links am Zahlenstrahl ist kleiner → <b>' + texte.join(' &lt; ') + '</b>';
      if (b === 0) return W('Welche Zahl ist die <b>kleinste</b>?', texte[0], [], warum, { optionen: mischen(texte) });
      if (b === 1) return W('Welche Zahl ist die <b>größte</b>?', texte[texte.length - 1], [], warum, { optionen: mischen(texte) });
      return { typ: 'kacheln', frage: 'Ordne von <b>klein</b> nach <b>groß</b>.', kacheln: mischen(texte), folge: texte, warum, consigne: ['Ordne die Zahlen von klein nach groß.'] };
    } },
    strahl: { t: 'Zahlenstrahl ablesen', gen: (b) => {
      const [a, e, s] = zufall([[-5, 5, 1], [-3, 2, 0.5], [-2, 1, 0.25], [-2, 0, 0.1], [-1, 1, 0.1]]), n = Math.round((e - a) / s);
      let v; do { v = r2(a + ganz(1, n - 1) * s); } while (s < 1 ? Number.isInteger(v) : v % 5 === 0);
      const L = s < 1 ? Math.floor(v) : Math.floor(v / 5) * 5, schritte = Math.round((v - L) / s);
      const bild = zahlenstrahl(a, e, s, [[v, '?']], s < 1 ? { beschriften: (x) => Math.abs(x - Math.round(x)) < 1e-9 } : {});
      const warum = 'Jeder Strich ist ' + zahl(s) + '. Von ' + zahl(L) + ' gehst du ' + schritte + ' Strich' + (schritte === 1 ? '' : 'e') + ' nach rechts: ' + zahl(L) + ' + ' + zahl(r2(schritte * s)) + ' = <b>' + zahl(v) + '</b>.';
      if (b === 0) return W('Welche Zahl zeigt der Pfeil?', zahl(v), [-v, r2(v + s), r2(v - s), r2(Math.floor(v) + Math.ceil(v) - v)].filter((x) => x !== v).map(Z), warum, { bild });
      return TZ('Welche Zahl zeigt der Pfeil?', v, warum, { bild, consigne: ['Welche Zahl zeigt der Pfeil?'] });
    } },
    rechnen: { t: 'Rechnen mit Vorzeichen', gen: (b) => {
      const op = zufall(['+', '−', '·', ':']), vz = () => (Math.random() < 0.5 ? -1 : 1);
      let a, c, r, warum, f;
      if (op === '+' || op === '−') {
        let A, C, R; do { A = vz() * ganz(1, 50); C = vz() * ganz(1, 50); R = op === '+' ? A + C : A - C; } while (R === 0 || (A > 0 && C > 0) || A === C);
        a = A / 10; c = C / 10; r = R / 10;
        if (op === '+') { warum = (Math.sign(a) === Math.sign(c) ? 'Gleiche Vorzeichen: Beträge addieren, das Vorzeichen bleibt' : 'Verschiedene Vorzeichen: den kleineren Betrag vom größeren abziehen, das Vorzeichen der Zahl mit dem größeren Betrag nehmen') + ' → ' + zahl(a) + ' + ' + N(c) + ' = <b>' + zahl(r) + '</b>.'; f = [-r, Math.sign(r) * r2(Math.abs(a) + Math.abs(c)), r2(a - c)]; }
        else { warum = 'Minus heißt: plus die Gegenzahl. ' + zahl(a) + ' − ' + N(c) + ' = ' + zahl(a) + ' + ' + N(-c) + ' = <b>' + zahl(r) + '</b>.'; f = [r2(a + c), -r, Math.sign(r) * r2(Math.abs(a) + Math.abs(c))]; }
      } else {
        let A, R; c = vz() * ganz(2, 9);
        if (op === '·') { do { A = vz() * ganz(2, 30); } while (A % 10 === 0 || (A > 0 && c > 0)); R = A * c; } else { do { R = vz() * ganz(1, 30); } while (R % 10 === 0 || (R > 0 && c > 0)); A = R * c; }
        a = A / 10; r = R / 10;
        warum = (Math.sign(a) === Math.sign(c) ? 'Gleiche Vorzeichen → das Ergebnis ist positiv' : 'Verschiedene Vorzeichen → das Ergebnis ist negativ') + ': ' + zahl(a) + ' ' + op + ' ' + N(c) + ' = <b>' + zahl(r) + '</b>.';
        f = [-r, r2(r * 10), r2(r / 10)];
      }
      const frage = 'Berechne: ' + B(zahl(a) + ' ' + op + ' ' + N(c));
      if (b === 0) return W(frage, zahl(r), f.filter((x) => x !== r).map(Z), warum);
      return TZ(frage, r, warum, { consigne: ['Berechne.'] });
    } },
    reihenfolge: { t: 'Punkt vor Strich, Potenz zuerst', gen: (b) => {
      const art = ganz(0, 5);
      let ausdruck, r, f, warum;
      if (art === 0) { const a = ganz(2, 20), p = ganz(2, 9), q = ganz(2, 9); ausdruck = a + ' + ' + p + ' · ' + q; r = a + p * q; f = [(a + p) * q]; warum = 'Punkt vor Strich: ' + p + ' · ' + q + ' = ' + p * q + ', dann ' + a + ' + ' + p * q + ' = <b>' + r + '</b>.'; }
      else if (art === 1) { const a = ganz(2, 20), p = ganz(2, 9), q = ganz(2, 9); ausdruck = a + ' − ' + p + ' · ' + q; r = a - p * q; f = [(a - p) * q]; warum = 'Punkt vor Strich: ' + p + ' · ' + q + ' = ' + p * q + ', dann ' + a + ' − ' + p * q + ' = <b>' + zahl(r) + '</b>.'; }
      else if (art === 2) { const a = ganz(2, 9), p = ganz(2, 9), c = ganz(2, 9), d = ganz(2, 9); ausdruck = a + ' · ' + p + ' + ' + c + ' · ' + d; r = a * p + c * d; f = [(a * p + c) * d]; warum = 'Erst beide Punktrechnungen: ' + a * p + ' + ' + c * d + ' = <b>' + r + '</b>.'; }
      else if (art === 3) { const a = ganz(2, 20), p = ganz(2, 6), q = ganz(2, 5); ausdruck = a + ' + ' + p + ' · ' + q + '²'; r = a + p * q * q; f = [a + p * q * 2, (a + p) * q * q, a + (p * q) ** 2]; warum = 'Erst die Potenz: ' + q + '² = ' + q * q + '. Dann Punkt: ' + p + ' · ' + q * q + ' = ' + p * q * q + '. Dann ' + a + ' + ' + p * q * q + ' = <b>' + r + '</b>.'; }
      else if (art === 4) { const p = ganz(2, 9), m = ganz(2, 9), q = ganz(2, 9), d = ganz(2, 9); ausdruck = p * m + ' : ' + p + ' + ' + q + ' · ' + d; r = m + q * d; f = [(m + q) * d]; warum = 'Punkt vor Strich: ' + p * m + ' : ' + p + ' = ' + m + ' und ' + q + ' · ' + d + ' = ' + q * d + ' → ' + m + ' + ' + q * d + ' = <b>' + r + '</b>.'; }
      else { const a = ganz(2, 6), bb = ganz(1, 6), c = ganz(bb + 1, 10), e = ganz(2, 6), d = e * ganz(1, 9); ausdruck = '−' + a + ' · (' + bb + ' − ' + c + ') + ' + d + ' : (−' + e + ')'; r = a * (c - bb) - d / e; f = [-a * (c - bb) - d / e, a * (c - bb) + d / e];
        warum = 'Klammer: ' + bb + ' − ' + c + ' = ' + zahl(bb - c) + '. Punkt: −' + a + ' · (' + zahl(bb - c) + ') = ' + a * (c - bb) + ' und ' + d + ' : (−' + e + ') = ' + zahl(-d / e) + '. Strich: ' + a * (c - bb) + ' + (' + zahl(-d / e) + ') = <b>' + zahl(r) + '</b>.'; }
      const frage = 'Berechne: ' + B(ausdruck);
      if (b === 0) return W(frage, zahl(r), [...f, -r, r + 1].filter((x) => x !== r).map(Z), warum);
      return TZ(frage, r, warum, { consigne: ['Berechne. Achte auf die Reihenfolge.'] });
    } },
    klammern: { t: 'Klammern und Potenzen', gen: (b) => {
      const art = ganz(0, 5);
      let ausdruck, r, f, warum;
      if (art === 0) { const a = ganz(50, 100), k = ganz(2, 4), c = ganz(1, 9), d = ganz(3, 12), e = ganz(1, d - 1), m = ganz(2, 5), innen = d - e, eck = c + innen * m; ausdruck = a + ' − ' + k + ' · [' + c + ' + (' + d + ' − ' + e + ') · ' + m + ']'; r = a - k * eck; f = [(a - k) * eck, a - k * c + innen * m];
        warum = 'Innerste Klammer: ' + d + ' − ' + e + ' = ' + innen + '. Eckige Klammer: ' + c + ' + ' + innen + ' · ' + m + ' = ' + eck + '. Dann ' + a + ' − ' + k + ' · ' + eck + ' = ' + a + ' − ' + k * eck + ' = <b>' + zahl(r) + '</b>.'; }
      else if (art === 1) { const k = ganz(2, 5), p = ganz(1, 6), q = ganz(1, 6), m = ganz(p + q + 1, 20); ausdruck = k + ' · [' + m + ' − (' + p + ' + ' + q + ')]'; r = k * (m - p - q); f = [k * (m - p + q), k * m - p - q];
        warum = 'Innen: ' + p + ' + ' + q + ' = ' + (p + q) + '. Eckige Klammer: ' + m + ' − ' + (p + q) + ' = ' + (m - p - q) + '. Dann ' + k + ' · ' + (m - p - q) + ' = <b>' + r + '</b>.'; }
      else if (art === 2) { const a = ganz(10, 40), bb = ganz(3, 15), c = ganz(1, bb - 1); ausdruck = a + ' − (' + bb + ' − ' + c + ')'; r = a - bb + c; f = [a - bb - c];
        warum = 'Klammer zuerst: ' + bb + ' − ' + c + ' = ' + (bb - c) + ' → ' + a + ' − ' + (bb - c) + ' = <b>' + r + '</b>. (Oder: Minus vor der Klammer dreht die Vorzeichen: ' + a + ' − ' + bb + ' + ' + c + '.)'; }
      else if (art === 3) { const n = ganz(2, 9), mitKl = Math.random() < 0.5; ausdruck = mitKl ? '(−' + n + ')²' : '−' + n + '²'; r = mitKl ? n * n : -n * n; f = [-r, mitKl ? -2 * n : 2 * n];
        warum = mitKl ? 'Die Klammer gehört zur Potenz: (−' + n + ') · (−' + n + ') = <b>' + r + '</b> (minus mal minus gibt plus).' : 'Erst die Potenz, das Minus bleibt davor: −(' + n + ' · ' + n + ') = <b>' + zahl(r) + '</b>.'; }
      else if (art === 4) { const a = ganz(1, 20), k = ganz(2, 5); let c, d; do { c = ganz(1, 6); d = ganz(1, 9); } while (Math.abs(c - d) < 2); const s = (c - d) * (c - d); ausdruck = a + ' + ' + k + ' · (' + c + ' − ' + d + ')²'; r = a + k * s; f = [(a + k) * s, a + k * (c - d) * 2, a + k * (c - d)];
        warum = 'Klammer: ' + c + ' − ' + d + ' = ' + zahl(c - d) + '. Potenz: ' + N(c - d) + '² = ' + s + '. Punkt: ' + k + ' · ' + s + ' = ' + k * s + '. Strich: ' + a + ' + ' + k * s + ' = <b>' + r + '</b>.'; }
      else { let a, bb, c, d; do { a = ganz(1, 9); bb = ganz(1, 12); c = ganz(-9, 9); d = ganz(1, 9); } while (a === bb || !c || c + d === 0); ausdruck = '(' + a + ' − ' + bb + ') · (' + zahl(c) + ' + ' + d + ')'; r = (a - bb) * (c + d); f = [a - bb * c + d, -r];
        warum = 'Erst beide Klammern: ' + a + ' − ' + bb + ' = ' + zahl(a - bb) + ' und ' + zahl(c) + ' + ' + d + ' = ' + zahl(c + d) + '. Dann ' + N(a - bb) + ' · ' + N(c + d) + ' = <b>' + zahl(r) + '</b>.'; }
      const frage = 'Berechne: ' + B(ausdruck);
      if (b === 0) return W(frage, zahl(r), [...f, r + 2].filter((x) => x !== r).map(Z), warum);
      return TZ(frage, r, warum, { consigne: ['Berechne. Achte auf die Klammern.'] });
    } },
  },
  test: () => [['vergleich', 1], ['ordnen', 2], ['strahl', 1], ['rechnen', 2], ['reihenfolge', 2], ['klammern', 2]],
  spiel: { t: 'Vorzeichen-Blitz', sy: '⚡', was: 'Größer oder kleiner? Welches Ergebnis? Tipp schnell.', karten: ['vergleich', 'rechnen', 'reihenfolge'] },
};

// ---------- Etappe 2: Monome und Polynome ----------
const E2 = {
  id: 'polynome', t: 'Monome und Polynome', sy: '🔤', farbe: '#ffd166', ex: 'Teil 2', punkte: 10,
  imTest: [['Fasse zusammen (réduire).'], ['Addiere und subtrahiere die Polynome.']],
  regeln: [
    { t: 'Monom und Polynom', kurz: '<b>Monom</b> = Zahl mal Variable, z. B. −3x² (Koeffizient −3). <b>Polynom</b> = Summe aus Monomen: 4x² − x + 9.',
      html: () => lead('Ein <b>Monom</b> ist eine Zahl mal eine Variable, zum Beispiel 3x², −5x oder 7. Die Zahl davor heißt <b>Koeffizient</b>. Ein <b>Polynom</b> ist eine Summe aus mehreren Monomen.') +
        tabelle(['', 'Beispiel', 'Koeffizient'], [['Monom', '3x²', '3'], ['Monom', '−x', '−1 (−x = −1 · x)'], ['Monom', '9', '9 (eine Zahl allein)'], ['Polynom', '4x² − x + 9', 'aus drei Monomen']]) +
        SO(['Zähl die Glieder (getrennt durch + oder −): ein Glied → Monom, mehrere → Polynom.', 'Der Koeffizient ist die Zahl vor der Variable – <b>mit</b> Vorzeichen.', 'Steht keine Zahl da, ist der Koeffizient 1 (oder −1).']) +
        BSP('Koeffizient von x in −9x² + x − 5', ['das Glied mit x: + x', 'x = 1 · x', '→ Koeffizient <b>1</b>']) +
        achtung('Bei x steht der Koeffizient 1, bei −x der Koeffizient −1 – du siehst die 1 nur nicht.') +
        soTest('Ist das ein Monom oder ein Polynom?', '', '−8x³', '<b>Monom</b> (nur ein Glied)'),
      aufgaben: ['art', 'art'] },
    { t: 'Nur Gleichartiges zusammenfassen', kurz: '<b>Gleichartig</b> = gleiche Variable und gleiche Hochzahl. Nur die Koeffizienten addieren: 3x² + 5x − x² + 2x = 2x² + 7x.',
      html: () => lead('<b>Gleichartig</b> sind Monome mit genau derselben Variable und Hochzahl. Du addierst nur ihre Koeffizienten – die Variable bleibt.') +
        SO(['Markiere gleichartige Glieder mit derselben Farbe (x² rot, x blau, Zahlen grün).', 'Rechne die Koeffizienten jeder Farbe zusammen – mit ihrem Vorzeichen.', 'Ordne das Ergebnis: zuerst x², dann x, dann die Zahl.']) +
        BSP('x² + 3x − 4 − 2x² + x + 10', ['x²: 1 − 2 = −1 → −x²', 'x: 3 + 1 = 4 → 4x · Zahlen: −4 + 10 = 6', '→ <b>−x² + 4x + 6</b>']) +
        regeln(['7x − 2x + x = (7 − 2 + 1)x = <b>6x</b>']) +
        achtung('x² und x sind <b>nicht</b> gleichartig: 3x² + 2x bleibt so. Es ist nicht 5x² und nicht 5x³.') +
        soTest('Fasse zusammen (réduire).', '', '3x² + 5x − x² + 2x', '<b>2x² + 7x</b>'),
      aufgaben: ['gleichartig', 'zusammen', 'quadrat'] },
    { t: 'Polynome addieren', kurz: 'Plus vor der Klammer: Die Klammer fällt einfach weg. Dann gleichartige Glieder zusammenfassen.',
      html: () => lead('Steht ein <b>Plus</b> vor der Klammer, lässt du die Klammer weg. Dann fasst du zusammen.') +
        SO(['Lass die Klammern weg – alle Vorzeichen bleiben.', 'Fasse x², x und Zahlen getrennt zusammen.', 'Schreib das Ergebnis geordnet: x², x, Zahl.']) +
        BSP('(5x² − 2x + 4) + (−3x² + 6x − 9)', ['Klammern weg: 5x² − 2x + 4 − 3x² + 6x − 9', 'x²: 5 − 3 = 2 · x: −2 + 6 = 4 · Zahlen: 4 − 9 = −5', '→ <b>2x² + 4x − 5</b>']) +
        achtung('Das Vorzeichen <b>vor</b> einem Glied gehört dazu: Aus + (−3x²) wird − 3x².') +
        trick('Ins Feld tippst du ein Polynom so: 4x + 7 oder 2x - 5. Polynome mit x² legst du mit Kacheln.') +
        soTest('Addiere und subtrahiere die Polynome.', '', '(5x² + 2x − 2) + (5x² + 2x − 4)', '<b>10x² + 4x − 6</b>'),
      aufgaben: ['plusKlammer', 'plusKlammer'] },
    { t: 'Minus vor der Klammer', kurz: 'Minus vor der Klammer: <b>alle</b> Vorzeichen in der Klammer umdrehen. (4x − 7) − (6x − 2) = 4x − 7 − 6x + 2 = −2x − 5.',
      html: () => lead('Steht ein <b>Minus</b> vor der Klammer, drehst du beim Weglassen der Klammer <b>alle</b> Vorzeichen in der Klammer um: aus + wird −, aus − wird +.') +
        SO(['Die erste Klammer: einfach weglassen.', 'Die Klammer mit Minus davor: weglassen und <b>jedes</b> Vorzeichen drinnen umdrehen.', 'Gleichartige Glieder zusammenfassen.']) +
        BSP('(6x + 4) − (2x − 3)', ['zweite Klammer drehen: − 2x + 3', '6x + 4 − 2x + 3', '→ <b>4x + 7</b>']) +
        achtung('Nicht nur das erste Vorzeichen umdrehen! (6x + 4) − (2x − 3) ist <b>nicht</b> 4x + 1.') +
        soTest('Addiere und subtrahiere die Polynome.', '', '(3x² − x + 2) − (−x² + 5x − 7)', '3x² − x + 2 + x² − 5x + 7 = <b>4x² − 6x + 9</b>'),
      aufgaben: ['minusKlammer', 'minusKlammer'] },
  ],
  karten: {
    art: { t: 'Monom, Polynom, Koeffizient', gen: (b) => {
      if (Math.random() < 0.45) {
        const ist = Math.random() < 0.5, ts = ist ? [[kz(9), ganz(0, 3)]] : sammle(einige([[kz(9), 2], [kz(9), 1], [kz(9), 0], [kz(5), 3]], ganz(2, 3)));
        return W('Ist ' + B(poly(ts)) + ' ein Monom oder ein Polynom?', ist ? 'Monom' : 'Polynom', [], ist ? 'Nur ein Glied (eine Zahl mal Variable) → <b>Monom</b>.' : 'Eine Summe aus ' + ts.length + ' Monomen (' + ts.map(([k, e]) => MS(k, e)).join(', ') + ') → <b>Polynom</b>.', { optionen: ['Monom', 'Polynom'] });
      }
      const ts = [[kz(9), 2], [Math.random() < 0.3 ? zufall([1, -1]) : kz(9), 1], [kz(9), 0]], e = zufall([2, 1]), k = teil(ts, e)[0][0], v = e === 2 ? 'x²' : 'x';
      const frage = 'Wie heißt der <b>Koeffizient</b> von ' + v + ' in ' + B(poly(ts)) + '?';
      const warum = 'Das Glied mit ' + v + ' ist ' + MS(k, e) + (Math.abs(k) === 1 ? ' = ' + zahl(k) + ' · ' + v : '') + ' → Koeffizient <b>' + zahl(k) + '</b> (mit Vorzeichen).';
      if (b < 2) return W(frage, zahl(k), [-k, e, teil(ts, 3 - e)[0][0], ts[2][0], 0].filter((x) => x !== k).map(Z), warum);
      return TZ(frage, k, warum, { consigne: ['Gib den Koeffizienten an.'] });
    } },
    gleichartig: { t: 'Gleichartige Monome', gen: (b) => {
      const v = zufall(['x', 'x', 'a', 'y']), e = ganz(1, 3), k = kz(9), w = v === 'x' ? 'y' : 'x';
      const ja = [], nein = [];
      while (ja.length < 3) { const m = MS(kz(9), e, v); if (m !== MS(k, e, v) && !ja.includes(m)) ja.push(m); }
      for (const m of [MS(k, e === 1 ? 2 : e - 1, v), MS(k, e === 3 ? 2 : e + 1, v), MS(k, e, w), MS(k, 0), MS(kz(9), e === 1 ? 3 : 1, v)]) if (!nein.includes(m) && m !== MS(k, e, v)) nein.push(m);
      const warum = 'Gleichartig heißt: gleiche Variable <b>und</b> gleiche Hochzahl wie ' + MS(k, e, v) + ' – also ' + mono(1, e, v) + '. Der Koeffizient ist egal.';
      if (b < 2) return W('Welches Monom ist <b>gleichartig</b> zu ' + B(MS(k, e, v)) + '?', ja[0], nein, warum);
      const r = ja.slice(0, ganz(2, 3)), f = einige(nein, 6 - r.length);
      return { typ: 'wahl', mehrfach: true, frage: 'Tipp <b>alle</b> Monome an, die zu ' + B(MS(k, e, v)) + ' gleichartig sind.', optionen: mischen([...r, ...f]), richtig: r, warum: warum + ' Gleichartig: <b>' + r.join(', ') + '</b>.', consigne: ['Welche Monome sind gleichartig?'] };
    } },
    zusammen: { t: 'Zusammenfassen (mit x)', gen: (b) => {
      const v = zufall(['x', 'x', 'a', 'y']);
      let ts, res;
      do { ts = []; const nv = ganz(2, 3), nc = ganz(0, 2); for (let i = 0; i < nv; i++) ts.push([kz(9), 1]); for (let i = 0; i < nc; i++) ts.push([kz(9), 0]); ts = mischen(ts); res = sammle(ts); } while (!res.some(([, e]) => e === 1));
      const K = teil(res, 1)[0][0], C = teil(res, 0).length ? teil(res, 0)[0][0] : 0;
      const stufe = (e) => { const t = teil(ts, e); return (e ? v + '-Glieder: ' : 'Zahlen: ') + poly(t, v) + (t.length > 1 ? ' = ' + poly(sammle(t), v) : ''); };
      const warum = [1, 0].filter((e) => teil(ts, e).length).map(stufe).join(' · ') + ' → <b>' + poly(res, v) + '</b>';
      const frage = 'Fasse zusammen: ' + B(poly(ts, v));
      if (b < 2) {
        const i1 = ts.findIndex(([, e]) => e === 1), flip = sammle(ts.map((t, i) => (i === i1 ? [-t[0], t[1]] : t)));
        const f = [poly(flip, v), poly(sammle(ts.map(([k, e]) => [e ? Math.abs(k) : k, e])), v)];
        const ohneEins = K - teil(ts, 1).filter(([k]) => Math.abs(k) === 1).reduce((x, [k]) => x + k, 0);   // „x“ als 0 gezählt
        f.push(poly(sammle([[ohneEins, 1], [C, 0]]), v), poly(sammle([[K, 2], [C, 0]]), v));
        if (C) f.push(poly([[K + C, 1]], v), poly([[K, 1], [-C, 0]], v));
        return W(frage, poly(res, v), f, warum);
      }
      return TP(frage, polyL(res, v), warum, { consigne: ['Fasse zusammen.'] });
    } },
    quadrat: { t: 'Zusammenfassen mit x²', gen: (b) => {
      let ts, res;
      do { ts = [[kz(6), 2], [kz(6), 2], [kz(9), 1]]; if (Math.random() < 0.6) ts.push([kz(9), 1]); if (Math.random() < 0.5) ts.push([kz(9), 0]); ts = mischen(ts); res = sammle(ts); } while (!(teil(res, 2).length && teil(res, 1).length));
      const K2 = teil(res, 2)[0][0], K1 = teil(res, 1)[0][0], C = teil(res, 0).length ? teil(res, 0)[0][0] : 0;
      const i2 = ts.findIndex(([, e]) => e === 2), flip = sammle(ts.map((t, i) => (i === i2 ? [-t[0], t[1]] : t)));
      const w1 = sammle([[K2 + K1, 2], [C, 0]]), w2 = sammle([[K2 + K1, 3], [C, 0]]);
      const warum = 'x²-Glieder: ' + poly(teil(ts, 2)) + ' = ' + MS(K2, 2) + ' · x-Glieder: ' + poly(teil(ts, 1)) + ' = ' + MS(K1, 1) + (C ? ' · Zahl: ' + zahl(C) : '') + ' → <b>' + poly(res) + '</b>. x² und x sind nicht gleichartig.';
      const frage = 'Fasse zusammen: ' + B(poly(ts));
      if (b < 2) return W(frage, poly(res), [poly(w1), poly(w2), poly(flip)], warum);
      return polyKacheln(frage, res, glieder([w1, w2, flip]), warum, { consigne: ['Fasse zusammen.'] });
    } },
    plusKlammer: { t: 'Polynome addieren', gen: (b) => klammerAufgabe(b, '+') },
    minusKlammer: { t: 'Polynome subtrahieren', gen: (b) => klammerAufgabe(b, '−') },
  },
  test: () => [['art', 1], ['gleichartig', 1], ['zusammen', 2], ['quadrat', 2], ['plusKlammer', 2], ['minusKlammer', 2]],
};
// (P) + (Q) oder (P) − (Q): linear → tippen, mit x² → Kacheln
function klammerAufgabe(b, op) {
  const quad = Math.random() < 0.5, ohneZahl = quad && Math.random() < 0.35;
  const mk = () => (quad ? [[kz(6), 2], [kz(9), 1], ...(ohneZahl ? [] : [[kz(9), 0]])] : [[kz(9), 1], [kz(9), 0]]);
  let P, Q, res;
  const neg = (ts) => ts.map(([k, e]) => [-k, e]);
  do { P = mk(); Q = mk(); res = sammle(op === '+' ? [...P, ...Q] : [...P, ...neg(Q)]); } while (res.length < 2 || !teil(res, 1).length);
  const offen = op === '+' ? [...P, ...Q] : [...P, ...neg(Q)];
  const frage = (op === '+' ? 'Addiere: ' : 'Subtrahiere: ') + B('(' + poly(P) + ') ' + op + ' (' + poly(Q) + ')');
  const warum = (op === '+' ? 'Plus vor der Klammer: Die Klammern fallen weg: ' : 'Minus vor der Klammer: <b>alle</b> Vorzeichen in der zweiten Klammer umdrehen: ') + poly(offen) + '. Gleichartige zusammenfassen → <b>' + poly(res) + '</b>.';
  const ws = op === '+' ? [sammle([...P, ...Q.map((t, i) => (i === Q.length - 1 ? [-t[0], t[1]] : t))]), sammle([...P, ...neg(Q)])]
    : [sammle([...P, [-Q[0][0], Q[0][1]], ...Q.slice(1)]), sammle([...P, ...Q])];
  ws.push(quad ? sammle(res.map(([k, e]) => [k, e === 1 ? 2 : e])) : sammle(res.map(([k, e]) => [k, 1])));
  if (b < 2) return W(frage, poly(res), ws.map((w) => poly(w)), warum);
  if (quad) return polyKacheln(frage, res, glieder(ws), warum, { consigne: ['Addiere und subtrahiere die Polynome.'] });
  return TP(frage, polyL(res), warum, { consigne: ['Addiere und subtrahiere die Polynome.'] });
}

// ---------- Etappe 3: Ausmultiplizieren und Ausklammern ----------
const xh = (m) => 'x' + (m > 1 ? hoch(m) : '');
const E3 = {
  id: 'klammer', t: 'Ausmultiplizieren und Ausklammern', sy: '🧩', farbe: '#7dffb0', ex: 'Teil 3', punkte: 10,
  imTest: [['Multipliziere aus (développer).'], ['Klammere den größten gemeinsamen Faktor aus (factoriser).']],
  regeln: [
    { t: 'Monom mal Monom', kurz: 'Zahl mal Zahl, Buchstabe mal Buchstabe: 2x · 3x = 6x². Hochzahlen addieren: x² · x = x³.',
      html: () => lead('Du multiplizierst zuerst die Zahlen, dann die Buchstaben. Bei gleichen Buchstaben werden die <b>Hochzahlen addiert</b> (x ist x¹).') +
        SO(['Zahl mal Zahl – mit Vorzeichenregel.', 'Buchstabe mal Buchstabe: Hochzahlen addieren (x · x = x², x² · x = x³).', 'Schreib beides zusammen: zuerst die Zahl, dann den Buchstaben.']) +
        BSP('4x² · 5x', ['Zahlen: 4 · 5 = 20', 'Buchstaben: x² · x = x²⁺¹ = x³', '→ <b>20x³</b>']) +
        regeln(['2x · 3x = <b>6x²</b> · (−3x) · 4x = <b>−12x²</b>']) +
        achtung('x · x ist x², nicht 2x. Und x² · x ist x³ – die Hochzahlen werden <b>addiert</b>, nicht multipliziert.') +
        soTest('Multipliziere aus (développer).', '', '5x · (−6x)', '<b>−30x²</b>'),
      aufgaben: ['monom', 'monom'] },
    { t: 'Ausmultiplizieren (développer)', kurz: 'Jedes Glied in der Klammer mit dem Faktor davor malnehmen: 5(x + 3) = 5x + 15 · 2x(3x − 5) = 6x² − 10x.',
      html: () => lead('<b>Ausmultiplizieren</b> heißt: die Klammer auflösen. Jedes Glied in der Klammer wird mit dem Faktor davor malgenommen.') +
        flaechenModell('3', ['x', '2'], ['3x', '6']) +
        SO(['Zeichne Bögen vom Faktor zu <b>jedem</b> Glied in der Klammer.', 'Rechne jeden Bogen aus (mit Vorzeichen).', 'Steht noch mehr da? Zusammenfassen.']) +
        BSP('2x(3x − 5)', ['2x · 3x = 6x²', '2x · (−5) = −10x', '→ <b>6x² − 10x</b>']) +
        regeln(['3(x + 2) = 3x + 6 (Rechteck oben) · 2(x + 5) + 3(x − 1) = 2x + 10 + 3x − 3 = <b>5x + 7</b>']) +
        achtung('Nicht nur das erste Glied malnehmen: 5(x + 3) ist <b>nicht</b> 5x + 3.') +
        soTest('Multipliziere aus (développer).', '', '4x(x + 5)', '<b>4x² + 20x</b>'),
      aufgaben: ['ausmult', 'ausmultX'] },
    { t: 'Minus vor der Klammer', kurz: 'Negative Zahl vor der Klammer: <b>alle</b> Vorzeichen drehen sich um: −4(2x − 3) = −8x + 12.',
      html: () => lead('Steht vor der Klammer eine <b>negative</b> Zahl, ändern sich beim Ausmultiplizieren alle Vorzeichen. Denk an die Regel: minus mal minus gibt plus.') +
        SO(['Nimm die negative Zahl <b>mit</b> ihrem Minus: (−4).', 'Multipliziere jedes Glied: (−4) · 2x und (−4) · (−3).', 'Vorzeichenregel: gleiche → +, verschiedene → −.']) +
        BSP('−4(2x − 3)', ['(−4) · 2x = −8x', '(−4) · (−3) = +12', '→ <b>−8x + 12</b>']) +
        regeln(['3(2x + 1) − 2(x − 4) = 6x + 3 − 2x + 8 = <b>4x + 11</b>']) +
        achtung('(−4) · (−3) = <b>+12</b>. Der häufigste Fehler: −8x − 12.') +
        soTest('Multipliziere aus (développer).', '', '−2(3x + 7)', '<b>−6x − 14</b>'),
      aufgaben: ['minusVor', 'zusammen', 'minusVor'] },
    { t: 'Ausklammern (factoriser)', kurz: 'Größten gemeinsamen Faktor (ggT und gemeinsame Buchstaben) vor die Klammer, jedes Glied dadurch teilen: 6x² + 9x = 3x(2x + 3). Probe: ausmultiplizieren.',
      html: () => lead('<b>Ausklammern</b> ist das Gegenteil von Ausmultiplizieren.') +
        SO(['Such den ggT der Zahlen.', 'Steckt ein Buchstabe in <b>allen</b> Gliedern? Dann kommt er auch vor die Klammer.', 'Teile jedes Glied durch diesen Faktor und schreib es in die Klammer.', '<b>Probe</b>: wieder ausmultiplizieren.']) +
        BSP('6x² + 9x', ['ggT(6; 9) = 3, x steckt in beiden → Faktor 3x', '6x² : 3x = 2x und 9x : 3x = 3', '→ <b>3x(2x + 3)</b> · Probe: 3x · 2x + 3x · 3 = 6x² + 9x ✓']) +
        achtung('12x + 18 = 2(6x + 9) stimmt, ist aber nicht fertig: Der <b>größte</b> Faktor ist 6 → 6(2x + 3).') +
        trick('Ins Feld tippst du so: 4(2x - 3) oder 3x(2x + 3).') +
        soTest('Klammere den größten gemeinsamen Faktor aus (factoriser).', '', '8x − 12', '<b>4(2x − 3)</b>'),
      aufgaben: ['ausklammern', 'ausklammern'] },
  ],
  karten: {
    monom: { t: 'Monom mal Monom', gen: (b) => {
      const [m, n] = zufall([[1, 1], [1, 2], [2, 1], [1, 1]]), k1 = (Math.random() < 0.2 ? 1 : ganz(2, 6)) * (Math.random() < 0.3 ? -1 : 1), k2 = ganz(2, 7) * (Math.random() < 0.25 ? -1 : 1), k = k1 * k2;
      const r = MS(k, m + n), frage = 'Multipliziere: ' + B(MK(k1, m) + ' · ' + MK(k2, n));
      const warum = 'Zahl mal Zahl: ' + N(k1) + ' · ' + N(k2) + ' = ' + zahl(k) + '. Buchstabe mal Buchstabe: ' + xh(m) + ' · ' + xh(n) + ' = x' + hoch(m + n) + ' (Hochzahlen addieren: ' + m + ' + ' + n + ' = ' + (m + n) + ') → <b>' + r + '</b>.';
      return W(frage, r, [MS(k, m * n), MS(k1 + k2, m + n), MS(k, 1), MS(-k, m + n), MS(k, m + n + 1)].filter((x) => !/^−?0/.test(x)), warum, { n: b >= 2 ? 5 : 4 });
    } },
    ausmult: { t: 'Ausmultiplizieren', gen: (b) => {
      const k = ganz(2, 9), a = zufall([1, 1, 2, 3, 4, 5]), c = kz(9), inner = [[a, 1], [c, 0]], res = [[k * a, 1], [k * c, 0]];
      const frage = 'Multipliziere aus: ' + B(k + '(' + poly(inner) + ')');
      const warum = 'Jedes Glied mal ' + k + ': ' + k + ' · ' + MS(a, 1) + ' = ' + MS(k * a, 1) + ' und ' + k + ' · ' + N(c) + ' = ' + zahl(k * c) + ' → <b>' + poly(res) + '</b>.';
      if (b < 2) return W(frage, poly(res), [poly([[k * a, 1], [c, 0]]), poly([[a, 1], [k * c, 0]]), poly([[k * a, 1], [-k * c, 0]]), poly([[k * a + k * c, 1]])], warum);
      return TP(frage, polyL(res), warum, { consigne: ['Multipliziere aus.'] });
    } },
    ausmultX: { t: 'Ausmultiplizieren mit x', gen: (b) => {
      const m = zufall([1, 1, 2]), k = (Math.random() < 0.25 ? 1 : ganz(2, 5)) * (Math.random() < 0.25 ? -1 : 1);
      const inner = m === 2 || Math.random() < 0.6 ? [[ganz(1, 5), 1], [kz(9), 0]] : [[ganz(1, 4), 2], [kz(6), 1], [kz(9), 0]];
      const res = inner.map(([c, e]) => [k * c, e + m]), f = MS(k, m);
      const frage = 'Multipliziere aus: ' + B(f + '(' + poly(inner) + ')');
      const warum = inner.map(([c, e]) => MK(k, m) + ' · ' + MK(c, e) + ' = ' + MS(k * c, e + m)).join(' · ') + ' → <b>' + poly(res) + '</b>.';
      const ws = [[res[0], ...inner.slice(1)], [[res[0][0], Math.max(inner[0][1], m)], ...res.slice(1)], [...res.slice(0, -1), [-res[res.length - 1][0], res[res.length - 1][1]]]].map(sammle);
      if (b === 0) return W(frage, poly(res), ws.map((w) => poly(w)), warum);
      return polyKacheln(frage, res, glieder(ws), warum, { consigne: ['Multipliziere aus.'] });
    } },
    minusVor: { t: 'Minus vor der Klammer', gen: (b) => {
      const k = -ganz(2, 6), a = ganz(1, 5), c = kz(9), inner = [[a, 1], [c, 0]], res = [[k * a, 1], [k * c, 0]];
      const frage = 'Multipliziere aus: ' + B(zahl(k) + '(' + poly(inner) + ')');
      const warum = 'Jedes Glied mal (' + zahl(k) + '), alle Vorzeichen drehen sich um: (' + zahl(k) + ') · ' + MS(a, 1) + ' = ' + MS(k * a, 1) + ' und (' + zahl(k) + ') · ' + N(c) + ' = ' + zahl(k * c) + ' → <b>' + poly(res) + '</b>.';
      if (b < 2) return W(frage, poly(res), [poly([[k * a, 1], [-k * c, 0]]), poly([[-k * a, 1], [k * c, 0]]), poly([[k * a, 1], [c, 0]])], warum);
      return TP(frage, polyL(res), warum, { consigne: ['Multipliziere aus.'] });
    } },
    zusammen: { t: 'Ausmultiplizieren und zusammenfassen', gen: (b) => {
      let p, q, op, i1, i2, e1, e2, res;
      do { p = ganz(2, 6); q = ganz(2, 6); op = zufall(['+', '−']); i1 = [[zufall([1, 1, 2, 3]), 1], [kz(9), 0]]; i2 = [[zufall([1, 1, 2]), 1], [kz(9), 0]];
        e1 = i1.map(([c, e]) => [p * c, e]); e2 = i2.map(([c, e]) => [(op === '+' ? q : -q) * c, e]); res = sammle([...e1, ...e2]); } while (!teil(res, 1).length || !teil(res, 0).length);
      const frage = 'Multipliziere aus und fasse zusammen: ' + B(p + '(' + poly(i1) + ') ' + op + ' ' + q + '(' + poly(i2) + ')');
      const warum = 'Ausmultiplizieren: ' + poly([...e1, ...e2]) + (op === '−' ? ' (das Minus vor ' + q + ' dreht beide Vorzeichen der zweiten Klammer um)' : '') + '. Zusammenfassen → <b>' + poly(res) + '</b>.';
      const ws = [sammle([...e1, e2[0], [-e2[1][0], 0]]), sammle([[p * i1[0][0], 1], i1[1], [(op === '+' ? q : -q) * i2[0][0], 1], [(op === '+' ? 1 : -1) * i2[1][0], 0]]), sammle([...e1, ...e2.map(([k, e]) => [e ? k : -k, e])]), sammle([...e1, ...i2.map(([c, e]) => [(op === '+' ? 1 : -1) * c, e])])];
      if (b < 2) return W(frage, poly(res), ws.map((w) => poly(w)), warum);
      return TP(frage, polyL(res), warum, { consigne: ['Multipliziere aus und fasse zusammen.'] });
    } },
    ausklammern: { t: 'Ausklammern', gen: (b) => {
      const mitX = Math.random() < 0.45;
      let g, a, c; do { g = mitX ? ganz(1, 6) : ganz(2, 9); a = ganz(1, 6); c = kz(9); } while (ggT(a, c) !== 1 || (mitX && a === 1 && g === 1 && Math.random() < 0.5));
      const inner = [[a, 1], [c, 0]], ausdruck = mitX ? [[g * a, 2], [g * c, 1]] : [[g * a, 1], [g * c, 0]], F = mitX ? mono(g, 1) : String(g);
      const r = F + '(' + poly(inner) + ')', t1 = MS(ausdruck[0][0], ausdruck[0][1]), t2 = MS(ausdruck[1][0], ausdruck[1][1]);
      const frage = 'Klammere den <b>größten gemeinsamen Faktor</b> aus: ' + B(poly(ausdruck));
      const warum = 'ggT(' + g * a + '; ' + Math.abs(g * c) + ') = ' + g + (mitX ? ', und x steckt in beiden Gliedern → Faktor ' + F : '') + '. ' + t1 + ' : ' + F + ' = ' + MS(a, 1) + ' und ' + t2 + ' : ' + F + ' = ' + zahl(c) + ' → <b>' + r + '</b>. Probe: ' + r + ' = ' + poly(ausdruck) + ' ✓';
      if (b < 2) {
        const h = [2, 3, 5, 7].find((p) => g % p === 0 && p < g), f = [F + '(' + poly([[a, 1], [g * c, 0]]) + ')', F + '(' + poly([[a, 1], [-c, 0]]) + ')'];
        if (mitX) f.push(F + '(' + poly([[a, 2], [c, 1]]) + ')', g > 1 ? g + '(' + poly([[a, 2], [c, 1]]) + ')' : 'x(' + poly([[a * 2, 1], [c, 0]]) + ')');
        else if (h) f.push(h + '(' + poly([[(g / h) * a, 1], [(g / h) * c, 0]]) + ')');
        else f.push(g + 'x(' + poly([[a, 1], [c, 0]]) + ')');
        return W(frage, r, f, warum);
      }
      return T(frage + '<br><small>Im Feld schreibst du zum Beispiel: 4(2x - 3)</small>', faktorL(F, inner), warum, { zahl: false, breit: true, consigne: ['Klammere aus.'] });
    } },
  },
  test: () => [['monom', 1], ['ausmult', 2], ['ausmultX', 2], ['minusVor', 1], ['zusammen', 1], ['ausklammern', 2], ['ausklammern', 1]],
  spiel: { t: 'Klammer-Blitz', sy: '⚡', was: 'Ausmultiplizieren und ausklammern – tipp schnell den richtigen Term.', karten: ['monom', 'ausmult', 'ausklammern'] },
};

// ---------- Etappe 4: Der Satz des Pythagoras ----------
const TRIPEL = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29], [15, 20, 25], [10, 24, 26], [1.5, 2, 2.5], [0.6, 0.8, 1], [2.4, 3.2, 4], [0.9, 1.2, 1.5], [1.2, 1.6, 2]];
const GANZ_TRIPEL = TRIPEL.filter((t) => t.every(Number.isInteger));
const nahGrenze = (x) => Math.abs((x * 10) % 1 - 0.5) < 0.03;   // Runden wäre unsicher (… ,x5)
const bisDrei = (x) => zahl(Math.floor(x * 1000) / 1000) + '…';
const NAMEN = [['A', 'B', 'C'], ['D', 'E', 'F'], ['P', 'Q', 'R'], ['R', 'S', 'T'], ['U', 'V', 'W']];
const E4 = {
  id: 'pythagoras', t: 'Der Satz des Pythagoras', sy: '📐', farbe: '#ff9f6b', ex: 'Teil 4', punkte: 12,
  imTest: [['Berechne die fehlende Seite. Runde auf eine Stelle nach dem Komma.'], ['Welche Seite ist die Hypotenuse?']],
  regeln: [
    { t: 'Quadrat und Wurzel – auch mit Komma', kurz: '1,5² = 1,5 · 1,5 = 2,25 (doppelt so viele Stellen nach dem Komma). √2,25 = 1,5. Probe: quadrieren.',
      html: () => lead('Auch Dezimalzahlen kannst du <b>quadrieren</b>: Zahl mal sich selbst. Das Ergebnis hat <b>doppelt so viele</b> Stellen nach dem Komma.') +
        tabelle(['x', '0,3', '0,5', '0,7', '1,2', '1,5', '2,5'], [['x²', '0,09', '0,25', '0,49', '1,44', '2,25', '6,25']]) +
        SO(['Quadrieren: Rechne ohne Komma (25 · 25 = 625).', 'Setz das Komma: doppelt so viele Stellen wie die Zahl (2,5 hat 1 → Ergebnis 2 Stellen).', 'Wurzel: Welche Zahl mal sich selbst gibt die Zahl? Probe durch Quadrieren. Sonst Taschenrechner und runden.']) +
        BSP('2,5² und √1,44', ['2,5²: 25 · 25 = 625 → zwei Stellen → <b>6,25</b>', '√1,44: 1,2 · 1,2 = 1,44 → <b>1,2</b>', '√50 = 7,071… ≈ <b>7,1</b> (auf eine Stelle gerundet)']) +
        achtung('0,7² = 0,49 – nicht 1,4 (das wäre 0,7 · 2) und nicht 4,9.') +
        soTest('Berechne die fehlende Seite. Runde auf eine Stelle nach dem Komma.', '', '1,6²', '16 · 16 = 256 → <b>2,56</b>'),
      aufgaben: ['quadratDez', 'wurzelDez'] },
    { t: 'Hypotenuse und Katheten', kurz: 'Die <b>Hypotenuse</b> liegt gegenüber dem rechten Winkel und ist die längste Seite. Die zwei Seiten am rechten Winkel sind die <b>Katheten</b>.',
      html: () => lead('Im <b>rechtwinkligen</b> Dreieck haben die Seiten Namen. Die <b>Hypotenuse</b> liegt gegenüber dem rechten Winkel – sie ist immer die längste Seite. Die zwei Seiten am rechten Winkel heißen <b>Katheten</b>.') +
        '<div class="pt-reihe">' + rdreieck(4, 3, { r: 2, lage: 0, seiten: ['Kathete a', 'Kathete b', 'Hypotenuse c'], farben: [BLAU, BLAU, ROT] }) + rdreieck(3, 4, { r: 1, lage: 3, namen: ['D', 'E', 'F'], seiten: ['d', 'e (Hypotenuse)', 'f'], farben: [BLAU, ROT, BLAU] }) + '</div>' +
        SO(['Such den rechten Winkel (das Kästchen ∟).', 'Die Seite <b>gegenüber</b> ist die Hypotenuse.', 'Die zwei Seiten am rechten Winkel sind die Katheten. Gleichung: Kathete² + Kathete² = Hypotenuse².']) +
        BSP('rechter Winkel bei R, Seiten r, s, t', ['gegenüber von R liegt r → Hypotenuse', 's und t liegen am rechten Winkel → Katheten', '→ <b>s² + t² = r²</b>']) +
        achtung('Die Hypotenuse heißt <b>nicht immer c</b>! Such zuerst den rechten Winkel.') +
        soTest('Welche Seite ist die Hypotenuse?', '', 'rechter Winkel bei E (rechtes Bild)', '<b>e</b>'),
      aufgaben: ['hypName', 'gleichung'] },
    { t: 'Der Satz: a² + b² = c²', kurz: 'Im rechtwinkligen Dreieck gilt: <b>a² + b² = c²</b> (c = Hypotenuse). Hypotenuse gesucht: c = √(a² + b²).',
      html: () => lead('In jedem rechtwinkligen Dreieck gilt der <b>Satz des Pythagoras</b>: Die Quadrate der Katheten sind zusammen so groß wie das Quadrat der Hypotenuse.') +
        abcBild(6, 8, 'a = 6 cm', 'b = 8 cm', 'c = ?', 0) +
        SO(['Quadriere beide Katheten.', 'Addiere: a² + b² = c².', 'Zieh die Wurzel: c = √(a² + b²). Runde, wenn nötig, auf eine Stelle.']) +
        BSP('a = 6 cm, b = 8 cm (Bild)', ['6² = 36 und 8² = 64', 'c² = 36 + 64 = 100', 'c = √100 = <b>10 cm</b>']) +
        regeln(['a = 4 cm, b = 7 cm: c² = 16 + 49 = 65 → c = √65 = 8,06… ≈ <b>8,1 cm</b>']) +
        achtung('Die Wurzel am Ende nicht vergessen! c² = 100 heißt c = 10, nicht 100. Kontrolle: Die Hypotenuse ist die längste Seite.') +
        soTest('Berechne die fehlende Seite. Runde auf eine Stelle nach dem Komma.', '', 'a = 9 cm, b = 12 cm, c = ?', 'c² = 81 + 144 = 225 → c = <b>15 cm</b>'),
      aufgaben: ['hypo', 'hypo'] },
    { t: 'Eine Kathete gesucht', kurz: 'Kathete gesucht: a² = c² − b², also a = √(c² − b²) – hier wird <b>subtrahiert</b>.',
      html: () => lead('Fehlt eine <b>Kathete</b>, nimmst du das Quadrat der Hypotenuse und ziehst das Quadrat der anderen Kathete ab.') +
        abcBild(5, 12, 'a = ?', 'b = 12 cm', 'c = 13 cm', 3) +
        SO(['Quadriere die Hypotenuse und die bekannte Kathete.', 'Rechne <b>Hypotenuse² − Kathete²</b>.', 'Zieh die Wurzel. Runde, wenn nötig, auf eine Stelle.']) +
        BSP('c = 13 cm, b = 12 cm (Bild)', ['13² = 169 und 12² = 144', 'a² = 169 − 144 = 25', 'a = √25 = <b>5 cm</b>']) +
        achtung('Hypotenuse gesucht → <b>plus</b>. Kathete gesucht → <b>minus</b>. Und am Ende die Wurzel nicht vergessen!') +
        soTest('Berechne die fehlende Seite. Runde auf eine Stelle nach dem Komma.', '', 'c = 10 cm, a = 6 cm, b = ?', 'b = √(100 − 36) = √64 = <b>8 cm</b>'),
      aufgaben: ['kathete', 'kathete'] },
  ],
  karten: {
    quadratDez: { t: 'Quadrat mit Komma', gen: (b) => {
      const n = zufall([2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 25]), x = n / 10, q = (n * n) / 100;
      const warum = zahl(x) + ' · ' + zahl(x) + ': ' + n + ' · ' + n + ' = ' + n * n + ', dann zwei Stellen nach dem Komma → <b>' + zahl(q) + '</b>.';
      if (b === 0) return W('Berechne: ' + B(zahl(x) + '²'), zahl(q), [n / 5, (n * n) / 10, (n * n) / 1000].map(Z), warum);
      return T('Berechne: ' + B(zahl(x) + '²'), zahl(q), warum, { consigne: ['Berechne.'] });
    } },
    wurzelDez: { t: 'Wurzel mit Komma', gen: (b) => {
      const klein = Math.random() < 0.6, n = klein ? zufall([2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15]) : ganz(2, 9), q = klein ? (n * n) / 100 : n * n * 100, r = klein ? n / 10 : n * 10;
      const warum = zahl(r) + ' · ' + zahl(r) + ' = ' + zahl(q) + ' → √' + zahl(q) + ' = <b>' + zahl(r) + '</b>.';
      if (b === 0) return W('Berechne: ' + B('√' + zahl(q)), zahl(r), (klein ? [n / 100, n, q / 2] : [n, q / 2, n * 100]).map(Z), warum);
      return T('Berechne: ' + B('√' + zahl(q)), zahl(r), warum, { consigne: ['Berechne.'] });
    } },
    hypName: { t: 'Welche Seite ist die Hypotenuse?', gen: (b) => {
      const nm = zufall(NAMEN), r = ganz(0, 2), kl = nm.map((x) => x.toLowerCase()), hyp = kl[r], kat = kl.filter((x) => x !== hyp).sort();
      const bild = rdreieck(ganz(3, 6), ganz(3, 6), { r, namen: nm, seiten: kl });
      const warum = 'Der rechte Winkel ist bei ' + nm[r] + '. Gegenüber liegt <b>' + hyp + '</b>: die Hypotenuse (die längste Seite). ' + kat.join(' und ') + ' liegen am rechten Winkel: die Katheten.';
      if (b >= 2 && Math.random() < 0.5) { const paar = (i) => kl.filter((_, j) => j !== i).sort().join(' und '); return W('Welche Seiten sind die <b>Katheten</b>?', paar(r), [], warum, { bild, optionen: [0, 1, 2].map(paar) }); }
      return W('Welche Seite ist die <b>Hypotenuse</b>?', hyp, [], warum, { bild, optionen: kl.slice() });
    } },
    gleichung: { t: 'Die richtige Gleichung', gen: () => {
      const nm = zufall(NAMEN), r = ganz(0, 2), kl = nm.map((x) => x.toLowerCase());
      const gl = (i) => kl.filter((_, j) => j !== i).sort().map((x) => x + '²').join(' + ') + ' = ' + kl[i] + '²';
      const falsch = kl.filter((_, j) => j !== r).sort().join(' + ') + ' = ' + kl[r];
      return W('Welche Gleichung stimmt für dieses Dreieck?', gl(r), [], 'Der rechte Winkel ist bei ' + nm[r] + ', die Hypotenuse ist ' + kl[r] + '. Kathete² + Kathete² = Hypotenuse² → <b>' + gl(r) + '</b>.', { bild: rdreieck(ganz(3, 6), ganz(3, 6), { r, namen: nm, seiten: kl }), optionen: mischen([0, 1, 2].map(gl).concat(falsch)) });
    } },
    hypo: { t: 'Hypotenuse berechnen', gen: (b) => {
      const exakt = b < 2 || Math.random() < 0.6, e = zufall(['cm', 'cm', 'm']);
      let a, bb, c;
      if (exakt) { [a, bb, c] = zufall(TRIPEL); if (Math.random() < 0.5) [a, bb] = [bb, a]; }
      else do { a = ganz(2, 12); bb = ganz(2, 12); c = Math.hypot(a, bb); } while (Number.isInteger(c) || nahGrenze(c) || Math.max(a, bb) > 3 * Math.min(a, bb));
      const cq = r2(a * a + bb * bb), cr = exakt ? c : r1(c), ct = exakt ? zahl(c) : zahl(cr, 1);
      const frage = 'Das Dreieck ist rechtwinklig: a = ' + zahl(a) + ' ' + e + ', b = ' + zahl(bb) + ' ' + e + '. Wie lang ist die Hypotenuse c?' + (exakt ? '' : ' <b>Runde auf eine Stelle nach dem Komma.</b>');
      const warum = 'c² = a² + b² = ' + zahl(r2(a * a)) + ' + ' + zahl(r2(bb * bb)) + ' = ' + zahl(cq) + ' → c = √' + zahl(cq) + (exakt ? ' = ' : ' = ' + bisDrei(c) + ' ≈ ') + '<b>' + ct + ' ' + e + '</b>.';
      const bild = abcBild(a, bb, 'a = ' + zahl(a) + ' ' + e, 'b = ' + zahl(bb) + ' ' + e, 'c = ?');
      if (b === 0) return W(frage, ct + ' ' + e, [r2(a + bb), cq, r1(Math.sqrt(Math.abs(bb * bb - a * a))), r1(cr + 1)].filter((x) => x > 0 && x !== cr).map((x) => zahl(x) + ' ' + e), warum, { bild });
      return T(frage, ct, warum, { bild, nach: e, consigne: ['Berechne die Hypotenuse.'] });
    } },
    kathete: { t: 'Kathete berechnen', gen: (b) => {
      const exakt = b < 2 || Math.random() < 0.6, e = zufall(['cm', 'cm', 'm']);
      let a, bb, c;
      if (exakt) { [a, bb, c] = zufall(TRIPEL); if (Math.random() < 0.5) [a, bb] = [bb, a]; }
      else do { c = ganz(6, 15); a = ganz(2, c - 2); bb = Math.sqrt(c * c - a * a); } while (Number.isInteger(bb) || nahGrenze(bb) || Math.max(a, bb) > 3 * Math.min(a, bb));
      const bq = r2(c * c - a * a), br = exakt ? bb : r1(bb), bt = exakt ? zahl(bb) : zahl(br, 1);
      const frage = 'Das Dreieck ist rechtwinklig: Hypotenuse c = ' + zahl(c) + ' ' + e + ', Kathete a = ' + zahl(a) + ' ' + e + '. Wie lang ist die Kathete b?' + (exakt ? '' : ' <b>Runde auf eine Stelle nach dem Komma.</b>');
      const warum = 'b² = c² − a² = ' + zahl(r2(c * c)) + ' − ' + zahl(r2(a * a)) + ' = ' + zahl(bq) + ' → b = √' + zahl(bq) + (exakt ? ' = ' : ' = ' + bisDrei(bb) + ' ≈ ') + '<b>' + bt + ' ' + e + '</b>.';
      const bild = abcBild(a, bb, 'a = ' + zahl(a) + ' ' + e, 'b = ?', 'c = ' + zahl(c) + ' ' + e);
      if (b === 0) return W(frage, bt + ' ' + e, [r1(Math.hypot(a, c)), r2(c - a), bq].filter((x) => x > 0 && x !== br).map((x) => zahl(x) + ' ' + e), warum, { bild });
      return T(frage, bt, warum, { bild, nach: e, consigne: ['Berechne die Kathete.'] });
    } },
  },
  test: () => [['quadratDez', 1], ['wurzelDez', 1], ['hypName', 1], ['gleichung', 1], ['hypo', 2], ['hypo', 2], ['kathete', 2], ['kathete', 2]],
  spiel: { t: 'Wurzel-Blitz', sy: '⚡', was: 'Quadrate, Wurzeln, Hypotenuse – tipp schnell die richtige Antwort.', karten: ['quadratDez', 'wurzelDez', 'hypName'] },
};

// ---------- Etappe 5: Pythagoras im Alltag ----------
const istRecht = (s) => { const t = s.slice().sort((x, y) => x - y); return t[0] * t[0] + t[1] * t[1] === t[2] * t[2]; };
const geht = (s) => { const t = s.slice().sort((x, y) => x - y); return t[0] + t[1] > t[2]; };
const fastTripel = () => { let s; do { s = zufall(GANZ_TRIPEL).slice(); s[ganz(0, 2)] += zufall([-2, -1, 1, 2]); } while (istRecht(s) || !geht(s)); return s; };
const LEITER = [[1.4, 4.8, 5], [1.5, 2, 2.5], [1.8, 2.4, 3], [2.5, 6, 6.5], [1.2, 3.5, 3.7], [0.9, 4, 4.1], [2, 4.8, 5.2], [1, 2.4, 2.6]];
const DRACHEN = [[30, 40, 50], [24, 32, 40], [36, 48, 60], [15, 36, 39], [21, 20, 29], [27, 36, 45]];
const RAMPE = [[8, 6, 10], [2.4, 0.7, 2.5], [4.8, 1.4, 5], [12, 5, 13], [4, 3, 5], [6, 2.5, 6.5]];
const QUADER = [[3, 4, 12, 13], [6, 8, 24, 26], [12, 16, 21, 29], [9, 12, 20, 25], [12, 16, 15, 25], [2, 3, 6, 7], [4, 4, 7, 9], [2, 6, 9, 11], [1, 4, 8, 9], [8, 9, 12, 17], [2, 10, 11, 15], [6, 6, 7, 11], [4, 8, 8, 12]];
const GLEICHSCH = [[13, 10, 12], [5, 6, 4], [5, 8, 3], [10, 12, 8], [10, 16, 6], [17, 16, 15], [25, 14, 24], [13, 24, 5], [2, 2.4, 1.6], [2.5, 4, 1.5], [6.5, 5, 6], [2.5, 3, 2]];
const DIAG = [
  { t: (a, b) => 'Ein Fernseher ist ' + a + ' cm breit und ' + b + ' cm hoch. Wie lang ist die Diagonale?', e: 'cm', l: [[80, 60, 100], [48, 36, 60], [96, 72, 120], [40, 30, 50]] },
  { t: (a, b) => 'Ein Handy ist ' + b + ' cm hoch und ' + a + ' cm breit. Wie lang ist die Diagonale?', e: 'cm', l: [[8, 15, 17], [5, 12, 13], [6, 8, 10]] },
  { t: (a, b) => 'Ein rechteckiger Schulhof ist ' + a + ' m lang und ' + b + ' m breit. Wie lang ist der Weg quer über den Hof?', e: 'm', l: [[40, 30, 50], [24, 10, 26], [60, 11, 61], [21, 20, 29], [48, 20, 52]] },
];
const E5 = {
  id: 'alltag', t: 'Pythagoras im Alltag', sy: '📺', farbe: '#b48cff', ex: 'Teil 5', punkte: 10,
  imTest: [['Ist das Dreieck rechtwinklig? Begründe mit einer Rechnung.'], ['Mach eine Skizze. Berechne mit dem Satz des Pythagoras.']],
  regeln: [
    { t: 'Ist das Dreieck rechtwinklig? (Umkehrung)', kurz: 'Längste Seite = c. Gilt a² + b² = c², dann ist das Dreieck rechtwinklig. Sonst nicht.',
      html: () => lead('Mit der <b>Umkehrung</b> des Satzes prüfst du, ob ein Dreieck einen rechten Winkel hat.') +
        tabelle(['Seiten', 'kurze Seiten²', 'längste²', 'rechtwinklig?'], [['8, 15, 17', '64 + 225 = 289', '289', '<b>ja</b>'], ['6, 7, 9', '36 + 49 = 85', '81', '<b>nein</b>']]) +
        SO(['Such die <b>längste</b> Seite – sie wäre die Hypotenuse.', 'Quadriere die zwei kürzeren Seiten und addiere.', 'Vergleiche mit dem Quadrat der längsten Seite: gleich → rechtwinklig, sonst nicht.']) +
        BSP('7 cm, 24 cm, 25 cm', ['längste Seite: 25 cm', '7² + 24² = 49 + 576 = 625', '25² = 625 → gleich → <b>ja, rechtwinklig</b>']) +
        achtung('Nimm für c immer die <b>längste</b> Seite, egal in welcher Reihenfolge die Zahlen stehen.') +
        trick('So prüfen Handwerker eine Ecke: 60 cm und 80 cm abmessen – ist die Schräge genau 100 cm, ist die Ecke rechtwinklig.') +
        soTest('Ist das Dreieck rechtwinklig? Begründe mit einer Rechnung.', '', '6 cm, 7 cm, 9 cm', '36 + 49 = 85, aber 9² = 81 → <b>nein</b>'),
      aufgaben: ['umkehr', 'umkehr'] },
    { t: 'Das Dreieck im Alltag finden', kurz: 'Rechten Winkel suchen (Wand und Boden), Dreieck skizzieren, Hypotenuse markieren (die Leiter, die Schnur, die Rampe), dann rechnen.',
      html: () => lead('Bei Sachaufgaben suchst du zuerst den <b>rechten Winkel</b>: Wand und Boden, Höhe und Boden. Dann zeichnest du das Dreieck heraus.') +
        alltagBild('leiter', { schraeg: 'Leiter 5 m', waag: '1,4 m', senk: '?' }) +
        SO(['Mach eine Skizze und markiere den rechten Winkel.', 'Die schräge Seite (Leiter, Schnur, Rampe, Dachseite) ist die <b>Hypotenuse</b>.', 'Ist die Hypotenuse gesucht → plus. Sonst → minus. Dann Antwortsatz mit Einheit.']) +
        BSP('Leiter 5 m, unten 1,4 m von der Wand (Bild)', ['die Leiter ist die Hypotenuse → minus', 'Höhe² = 5² − 1,4² = 25 − 1,96 = 23,04', 'Höhe = √23,04 = <b>4,8 m</b> → Die Leiter reicht 4,8 m hoch.']) +
        achtung('Gleichschenkliges Dreieck: Die Höhe teilt die Basis in <b>zwei Hälften</b>. Rechne mit der halben Basis.') +
        soTest('Mach eine Skizze. Berechne mit dem Satz des Pythagoras.', '', 'Eine Rampe ist 13 m lang und hinten 5 m hoch. Wie weit reicht sie waagerecht?', '13² − 5² = 169 − 25 = 144 → <b>12 m</b>'),
      aufgaben: ['leiter', 'leiter', 'hoehe'] },
    { t: 'Die Diagonale im Rechteck', kurz: 'Die Diagonale teilt das Rechteck in zwei rechtwinklige Dreiecke: <b>d = √(Länge² + Breite²)</b>.',
      html: () => lead('Die <b>Diagonale</b> eines Rechtecks geht von Ecke zu Ecke. Sie ist die Hypotenuse, Länge und Breite sind die Katheten.') +
        rechteckBild(80, 60, '80 cm', '60 cm', 'd = ?') +
        SO(['Quadriere Länge und Breite.', 'Addiere: d² = Länge² + Breite².', 'Zieh die Wurzel.']) +
        BSP('Fernseher 80 cm × 60 cm (Bild)', ['80² = 6.400 und 60² = 3.600', 'd² = 6.400 + 3.600 = 10.000', 'd = √10.000 = <b>100 cm</b>']) +
        regeln(['Quadratischer Platz mit 30 m Seite: d² = 900 + 900 = 1.800 → d = 42,43… ≈ <b>42,4 m</b>']) +
        achtung('Die Diagonale ist <b>länger</b> als jede Seite, aber kürzer als Länge + Breite zusammen.') +
        soTest('Mach eine Skizze. Berechne mit dem Satz des Pythagoras.', '', 'Ein Schulhof ist 48 m lang und 20 m breit. Wie lang ist der Weg quer darüber?', '2.304 + 400 = 2.704 → <b>52 m</b>'),
      aufgaben: ['diagonale', 'diagonale'] },
    { t: 'Die Raumdiagonale im Quader', kurz: 'Zweimal Pythagoras: erst die Bodendiagonale d² = a² + b², dann die Raumdiagonale r² = d² + h².',
      html: () => lead('Die <b>Raumdiagonale</b> geht quer durch den Quader – von einer Ecke unten zur gegenüberliegenden Ecke oben.') +
        quaderBild('a = 3 cm', 'b = 4 cm', 'h = 12 cm') +
        SO(['Boden: d² = a² + b².', 'Raum: r² = d² + h² (d² gleich einsetzen, ohne Wurzel).', 'Zieh am Ende die Wurzel: r = √(a² + b² + h²).']) +
        BSP('a = 3 cm, b = 4 cm, h = 12 cm (Bild)', ['Boden: d² = 9 + 16 = 25', 'Raum: r² = 25 + 144 = 169', 'r = √169 = <b>13 cm</b>']) +
        achtung('Nicht vergessen: Die Höhe kommt als <b>dritte</b> Zahl dazu: r² = a² + b² + h².') +
        soTest('Mach eine Skizze. Berechne mit dem Satz des Pythagoras.', '', 'Quader: 12 cm lang, 16 cm breit, 21 cm hoch', '144 + 256 + 441 = 841 → r = <b>29 cm</b>'),
      aufgaben: ['raum', 'raum'] },
  ],
  karten: {
    umkehr: { t: 'Rechtwinklig oder nicht?', gen: (b) => {
      const erkl = (s) => { const t = s.slice().sort((x, y) => x - y), q = t[0] * t[0] + t[1] * t[1]; return 'Längste Seite: ' + t[2] + ' cm. ' + t[0] + '² + ' + t[1] + '² = ' + t[0] * t[0] + ' + ' + t[1] * t[1] + ' = ' + q + ' und ' + t[2] + '² = ' + t[2] * t[2] + ' → ' + (q === t[2] * t[2] ? 'gleich' : 'nicht gleich'); };
      if (b >= 2 && Math.random() < 0.5) {
        const ja = mischen(zufall(GANZ_TRIPEL)), nein = [fastTripel(), fastTripel(), fastTripel()].map(mischen), txt2 = (s) => s.join(' cm, ') + ' cm';
        return W('Welches Dreieck ist <b>rechtwinklig</b>?', txt2(ja), nein.map(txt2), erkl(ja) + ' → <b>' + txt2(ja) + '</b> ist rechtwinklig.');
      }
      const ok = Math.random() < 0.5, s = mischen(ok ? zufall(GANZ_TRIPEL).slice() : fastTripel());
      return W('Ein Dreieck hat die Seiten <b>' + s.join(' cm, ') + ' cm</b>. Ist es rechtwinklig?', ok ? 'Ja' : 'Nein', [], erkl(s) + ' → <b>' + (ok ? 'Ja' : 'Nein') + '</b>' + (ok ? ', rechtwinklig.' : ', nicht rechtwinklig.'), { optionen: ['Ja', 'Nein'] });
    } },
    leiter: { t: 'Leiter, Drachen, Rampe', gen: (b) => {
      const art = zufall(['leiter', 'leiterL', 'drachen', 'rampe']);
      let frage, r, warum, bild, e = 'm', falsch, rund = false;
      if (art === 'leiter' || art === 'leiterL') {
        let a, h, c;
        if (b >= 2 && art === 'leiter' && Math.random() < 0.4) { let C, A; do { C = ganz(30, 80); A = ganz(8, 20); h = Math.sqrt(C * C - A * A) / 10; } while (Number.isInteger(h * 10) || nahGrenze(h)); c = C / 10; a = A / 10; rund = true; }
        else [a, h, c] = zufall(LEITER);
        if (art === 'leiter') {
          r = rund ? r1(h) : h; frage = 'Eine Leiter ist <b>' + zahl(c) + ' m</b> lang. Sie steht unten <b>' + zahl(a) + ' m</b> von der Wand weg. Wie hoch reicht sie an der Wand?' + (rund ? ' <b>Runde auf eine Stelle nach dem Komma.</b>' : '');
          warum = 'Die Leiter ist die Hypotenuse. Höhe² = ' + zahl(c) + '² − ' + zahl(a) + '² = ' + zahl(r2(c * c)) + ' − ' + zahl(r2(a * a)) + ' = ' + zahl(r2(c * c - a * a)) + ' → Höhe = ' + (rund ? bisDrei(h) + ' ≈ ' : '') + '<b>' + zahl(r, rund ? 1 : null) + ' m</b>.';
          bild = alltagBild('leiter', { schraeg: zahl(c) + ' m', waag: zahl(a) + ' m', senk: '?' }); falsch = [r1(Math.hypot(c, a)), r2(c - a), r2(c * c - a * a)];
        } else {
          r = c; frage = 'Eine Leiter soll an der Wand <b>' + zahl(h) + ' m</b> hoch reichen. Unten steht sie <b>' + zahl(a) + ' m</b> von der Wand weg. Wie lang muss die Leiter sein?';
          warum = 'Die Leiter ist die Hypotenuse. Länge² = ' + zahl(h) + '² + ' + zahl(a) + '² = ' + zahl(r2(h * h)) + ' + ' + zahl(r2(a * a)) + ' = ' + zahl(r2(c * c)) + ' → Länge = <b>' + zahl(c) + ' m</b>.';
          bild = alltagBild('leiter', { schraeg: '?', waag: zahl(a) + ' m', senk: zahl(h) + ' m' }); falsch = [r2(h + a), r2(c * c), r1(Math.sqrt(h * h - a * a))];
        }
      } else if (art === 'drachen') {
        const [a, h, c] = zufall(DRACHEN); r = h;
        frage = 'Ein Drachen hängt an einer <b>' + c + ' m</b> langen Schnur. Noah steht <b>' + a + ' m</b> von dem Punkt direkt unter dem Drachen weg. Wie hoch fliegt der Drachen?';
        warum = 'Die Schnur ist die Hypotenuse. Höhe² = ' + c + '² − ' + a + '² = ' + zahl(c * c) + ' − ' + zahl(a * a) + ' = ' + zahl(h * h) + ' → Höhe = <b>' + h + ' m</b>.';
        bild = alltagBild('drachen', { schraeg: c + ' m', waag: a + ' m', senk: '?' }); falsch = [r1(Math.hypot(c, a)), c - a, c * c - a * a];
      } else {
        const [w, h, c] = zufall(RAMPE); r = w;
        frage = 'Eine Rampe ist <b>' + zahl(c) + ' m</b> lang und hinten <b>' + zahl(h) + ' m</b> hoch. Wie weit reicht sie waagerecht?';
        warum = 'Die Rampe ist die Hypotenuse. Waagerecht² = ' + zahl(c) + '² − ' + zahl(h) + '² = ' + zahl(r2(c * c)) + ' − ' + zahl(r2(h * h)) + ' = ' + zahl(r2(w * w)) + ' → <b>' + zahl(w) + ' m</b>.';
        bild = alltagBild('rampe', { schraeg: zahl(c) + ' m', waag: '?', senk: zahl(h) + ' m' }); falsch = [r1(Math.hypot(c, h)), r2(c - h), r2(w * w)];
      }
      const rt = zahl(r, rund ? 1 : null);
      if (b === 0) return W(frage, rt + ' ' + e, falsch.filter((x) => x > 0 && x !== r).map((x) => zahl(x) + ' ' + e), warum, { bild });
      return T(frage, rt, warum, { bild, nach: e, consigne: ['Löse die Sachaufgabe mit dem Satz des Pythagoras.'] });
    } },
    diagonale: { t: 'Diagonale im Rechteck', gen: (b) => {
      if (b >= 2 && Math.random() < 0.4) {
        let s, d; do { s = zufall([10, 12, 15, 20, 25, 30, 40, 50]); d = s * Math.SQRT2; } while (nahGrenze(d));
        const warum = 'Die Diagonale ist die Hypotenuse: d² = ' + s + '² + ' + s + '² = ' + zahl(2 * s * s) + ' → d = √' + zahl(2 * s * s) + ' = ' + bisDrei(d) + ' ≈ <b>' + zahl(r1(d), 1) + ' m</b>.';
        return T('Ein quadratischer Platz hat <b>' + s + ' m</b> Seitenlänge. Wie lang ist der Weg quer hinüber (die Diagonale)? <b>Runde auf eine Stelle nach dem Komma.</b>', zahl(r1(d), 1), warum, { bild: rechteckBild(1, 1, s + ' m', s + ' m', 'd = ?'), nach: 'm', consigne: ['Berechne die Diagonale.'] });
      }
      const D = zufall(DIAG), [a, h, d] = zufall(D.l), frage = D.t(a, h);
      const warum = 'Die Diagonale ist die Hypotenuse: d² = ' + a + '² + ' + h + '² = ' + zahl(a * a) + ' + ' + zahl(h * h) + ' = ' + zahl(d * d) + ' → d = <b>' + d + ' ' + D.e + '</b>.';
      const bild = rechteckBild(a, h, a + ' ' + D.e, h + ' ' + D.e, 'd = ?');
      if (b === 0) return W(frage, d + ' ' + D.e, [a + h, d * d, r1(Math.sqrt(a * a - h * h)), 2 * (a + h)].filter((x) => x > 0 && x !== d).map((x) => zahl(x) + ' ' + D.e), warum, { bild });
      return T(frage, String(d), warum, { bild, nach: D.e, consigne: ['Berechne die Diagonale.'] });
    } },
    raum: { t: 'Raumdiagonale im Quader', gen: (b) => {
      if (b >= 2 && Math.random() < 0.3) {
        let k, r; do { k = ganz(2, 12); r = k * Math.sqrt(3); } while (nahGrenze(r));
        const warum = 'Boden: d² = ' + k + '² + ' + k + '² = ' + 2 * k * k + '. Raum: r² = d² + h² = ' + 2 * k * k + ' + ' + k * k + ' = ' + 3 * k * k + ' → r = √' + 3 * k * k + ' = ' + bisDrei(r) + ' ≈ <b>' + zahl(r1(r), 1) + ' cm</b>.';
        return T('Ein Würfel hat <b>' + k + ' cm</b> Kantenlänge. Wie lang ist seine Raumdiagonale? <b>Runde auf eine Stelle nach dem Komma.</b>', zahl(r1(r), 1), warum, { bild: quaderBild(k + ' cm', k + ' cm', k + ' cm'), nach: 'cm', consigne: ['Berechne die Raumdiagonale.'] });
      }
      const [a, bb, h, r] = zufall(QUADER), dq = a * a + bb * bb, d = Math.sqrt(dq);
      const warum = 'Zuerst der Boden: d² = ' + a + '² + ' + bb + '² = ' + dq + (Number.isInteger(d) ? ' → d = ' + d + ' cm' : ' (d musst du nicht ausrechnen)') + '. Dann die Raumdiagonale: r² = d² + h² = ' + dq + ' + ' + h * h + ' = ' + r * r + ' → r = <b>' + r + ' cm</b>.';
      const frage = 'Ein Quader ist <b>' + a + ' cm</b> lang, <b>' + bb + ' cm</b> breit und <b>' + h + ' cm</b> hoch. Wie lang ist die Raumdiagonale r?';
      const bild = quaderBild(a + ' cm', bb + ' cm', h + ' cm');
      if (b === 0) return W(frage, r + ' cm', [r1(d), a + bb + h, r * r, r1(Math.hypot(a, h))].filter((x) => x !== r).map((x) => zahl(x) + ' cm'), warum, { bild });
      return T(frage, String(r), warum, { bild, nach: 'cm', consigne: ['Berechne die Raumdiagonale.'] });
    } },
    hoehe: { t: 'Höhe im gleichschenkligen Dreieck', gen: (b) => {
      const [s, g, h] = zufall(GLEICHSCH), e = Number.isInteger(s) && Number.isInteger(g) ? 'cm' : 'm', art = e === 'cm' ? 0 : s > 4 ? 2 : 1;
      const frage = art === 2 ? 'Die Vorderseite eines Hausdachs ist ein gleichschenkliges Dreieck: Unten ist es <b>' + zahl(g) + ' m</b> breit, die zwei Dachseiten sind je <b>' + zahl(s) + ' m</b> lang. Wie hoch ist das Dach?' : art === 0 ? 'Ein gleichschenkliges Dreieck hat zwei Schenkel von <b>' + zahl(s) + ' ' + e + '</b> und eine Basis von <b>' + zahl(g) + ' ' + e + '</b>. Wie hoch ist es?'
        : 'Ein Zelt ist vorne ein gleichschenkliges Dreieck: Der Boden ist <b>' + zahl(g) + ' ' + e + '</b> breit, die zwei Schrägen sind je <b>' + zahl(s) + ' ' + e + '</b> lang. Wie hoch ist das Zelt?';
      const warum = 'Die Höhe teilt die Basis in zwei Hälften: ' + zahl(g) + ' : 2 = ' + zahl(g / 2) + '. Im halben Dreieck ist der Schenkel die Hypotenuse: h² = ' + zahl(s) + '² − ' + zahl(g / 2) + '² = ' + zahl(r2(s * s)) + ' − ' + zahl(r2((g * g) / 4)) + ' = ' + zahl(r2(h * h)) + ' → h = <b>' + zahl(h) + ' ' + e + '</b>.';
      const bild = hoeheBild(zahl(s) + ' ' + e, zahl(g) + ' ' + e, 'h = ?');
      if (b === 0) return W(frage, zahl(h) + ' ' + e, [s * s > g * g ? r1(Math.sqrt(s * s - g * g)) : 0, r1(Math.hypot(s, g / 2)), r2(s - g / 2)].filter((x) => x > 0 && x !== h).map((x) => zahl(x) + ' ' + e), warum, { bild });
      return T(frage, zahl(h), warum, { bild, nach: e, consigne: ['Berechne die Höhe.'] });
    } },
  },
  test: () => [['umkehr', 2], ['leiter', 2], ['diagonale', 2], ['raum', 2], ['hoehe', 2]],
};

// ---------- Etappe 6: Parallele, Senkrechte, Spiegeln ----------
const LAGE_OPT = ['g ∥ h (parallel)', 'g ⊥ h (senkrecht)', 'weder parallel noch senkrecht'];
const ZEICHEN = [
  ['Was bedeutet <b>g ⊥ h</b>?', 'g ist senkrecht zu h', ['g ist parallel zu h', 'g und h sind gleich lang', 'g und h schneiden sich nie']],
  ['Was bedeutet <b>g ∥ h</b>?', 'g ist parallel zu h', ['g ist senkrecht zu h', 'g und h schneiden sich im rechten Winkel', 'g und h sind gleich lang']],
  ['Zwei Geraden schneiden sich nie und sind überall gleich weit voneinander entfernt. Sie sind …', 'parallel', ['senkrecht', 'gleich lang', 'gespiegelt']],
  ['Zwei Geraden schneiden sich im rechten Winkel (90°). Sie sind …', 'senkrecht', ['parallel', 'gleich lang', 'gespiegelt']],
];
const GEO = [
  ['Du willst die <b>Senkrechte</b> zu g durch den Punkt P zeichnen. Was legst du auf g?', 'die Mittellinie (die 0-Linie)', ['eine Hilfslinie (parallel zur Kante)', 'den Halbkreis mit den Winkeln', 'die Spitze des Geodreiecks'], 'Senkrechte: <b>Mittellinie</b> auf g legen, verschieben, bis die Kante durch P geht.'],
  ['Du willst die <b>Parallele</b> zu g durch den Punkt P zeichnen. Was legst du auf g?', 'eine Hilfslinie (parallel zur Kante)', ['die Mittellinie (die 0-Linie)', 'den Halbkreis mit den Winkeln', 'die Spitze des Geodreiecks'], 'Parallele: eine <b>Hilfslinie</b> auf g legen, verschieben, bis die Kante durch P geht.'],
  ['Wie viele Parallelen zu g gibt es durch einen Punkt P, der nicht auf g liegt?', 'genau eine', ['keine', 'zwei', 'unendlich viele'], 'Durch P gibt es <b>genau eine</b> Parallele zu g.'],
  ['Wie viele Senkrechte zu g gibt es durch einen Punkt P?', 'genau eine', ['keine', 'zwei', 'unendlich viele'], 'Durch P gibt es <b>genau eine</b> Senkrechte zu g.'],
  ['Was ist die <b>kürzeste</b> Strecke von einem Punkt P zu einer Geraden g?', 'die Senkrechte von P auf g', ['die Parallele zu g durch P', 'jede Strecke von P zu g ist gleich lang', 'die Strecke zum Nullpunkt'], 'Der kürzeste Weg ist die <b>Senkrechte</b> von P auf g. Ihre Länge ist der Abstand von P zu g.'],
  ['Wo liegt der Bildpunkt P\' bei einer Achsenspiegelung?', 'auf der Senkrechten zur Achse durch P, gleich weit weg', ['auf der Parallelen zur Achse durch P', 'genau auf der Achse', 'doppelt so weit weg auf derselben Seite'], 'P\' liegt auf der <b>Senkrechten</b> zur Achse durch P, auf der anderen Seite und <b>gleich weit</b> von der Achse weg.'],
  ['Was bleibt bei einer Achsenspiegelung gleich?', 'die Längen und die Winkel', ['links bleibt links', 'die Richtung der Buchstaben', 'nichts bleibt gleich'], 'Das Spiegelbild ist gleich groß: <b>Längen und Winkel</b> bleiben gleich. Aber es ist seitenverkehrt.'],
];
const kt = (x, y) => '(' + zahl(x) + '|' + zahl(y) + ')';
function koordL(x, y) {
  const out = new Set(), X = [zahl(x), asc(x)], Y = [zahl(y), asc(y)];
  for (const a of X) for (const c of Y) for (const sep of ['|', ' | ', ';', ' ; ', ',']) { const s = a + sep + c; for (const f of [s, '(' + s + ')', "A'(" + s + ')', "A' (" + s + ')', "A'=(" + s + ')', "A' = (" + s + ')']) out.add(f); }
  const erst = '(' + asc(x) + '|' + asc(y) + ')';
  return [erst, ...[...out].filter((s) => s !== erst)];
}
const E6 = {
  id: 'geraden', t: 'Parallele, Senkrechte, Spiegeln', sy: '📏', farbe: '#ff8ac6', ex: 'Teil 6', punkte: 8,
  imTest: [['Wie liegen die Geraden zueinander?'], ['Spiegle an der Achse. Gib den Bildpunkt an.']],
  regeln: [
    { t: 'Parallel und senkrecht', kurz: '<b>g ∥ h</b>: parallel – überall gleich weit weg, sie schneiden sich nie. <b>g ⊥ h</b>: senkrecht – sie schneiden sich im rechten Winkel (90°, Zeichen ∟).',
      html: () => lead('Zwei Geraden können <b>parallel</b> (∥) sein: überall gleich weit voneinander entfernt, sie schneiden sich nie. Oder <b>senkrecht</b> (⊥): Sie schneiden sich im rechten Winkel.') +
        '<div class="pt-reihe"><figure>' + linienBild('parallel') + '<figcaption>g ∥ h</figcaption></figure><figure>' + linienBild('senkrecht') + '<figcaption>g ⊥ h</figcaption></figure></div>' +
        SO(['Schneiden sich die Geraden nie? → <b>parallel</b> (∥).', 'Schneiden sie sich im rechten Winkel (∟)? → <b>senkrecht</b> (⊥).', 'Schneiden sie sich schräg? → <b>weder</b> parallel noch senkrecht.']) +
        BSP('g ∥ h und h ⊥ k. Wie liegen g und k?', ['k steht senkrecht auf h', 'g läuft wie h', '→ k steht auch senkrecht auf g: <b>g ⊥ k</b>']) +
        regeln(['g ∥ h und h ∥ k → <b>g ∥ k</b> · g ⊥ h und h ⊥ k → <b>g ∥ k</b>']) +
        achtung('Zwei Senkrechte zur selben Geraden sind <b>parallel</b> zueinander, nicht senkrecht.') +
        soTest('Wie liegen die Geraden zueinander?', '', 'g ⊥ h und h ⊥ k. Wie liegen g und k?', '<b>g ∥ k</b>'),
      aufgaben: ['zeichen', 'lage'] },
    { t: 'Mit dem Geodreieck zeichnen', kurz: 'Senkrechte durch P: <b>Mittellinie</b> auf g, Kante durch P. Parallele durch P: <b>Hilfslinie</b> auf g, Kante durch P.',
      html: () => lead('Mit dem Geodreieck zeichnest du Senkrechte und Parallele durch einen Punkt P. Die <b>Mittellinie</b> ist die 0-Linie in der Mitte, die <b>Hilfslinien</b> laufen parallel zur langen Kante.') +
        SO(['<b>Senkrechte</b> zu g durch P: Leg die Mittellinie genau auf g.', '<b>Parallele</b> zu g durch P: Leg eine Hilfslinie genau auf g.', 'Schieb das Geodreieck, bis die Kante durch P geht. Zeichne entlang der Kante.']) +
        BSP('Senkrechte zu g durch P', ['Mittellinie auf g legen', 'schieben, bis die lange Kante durch P geht', 'entlang der Kante zeichnen, rechten Winkel mit ∟ markieren']) +
        achtung('Durch einen Punkt P gibt es <b>genau eine</b> Senkrechte und genau eine Parallele zu g.') +
        trick('Senkrecht = „Mittellinie“, parallel = „Hilfslinie“. Der Abstand von P zu g ist die Länge der Senkrechten – der kürzeste Weg.') +
        soTest('Wie liegen die Geraden zueinander?', '', 'Du willst die Senkrechte zu g durch P zeichnen. Was legst du auf g?', 'die <b>Mittellinie</b> (die 0-Linie)'),
      aufgaben: ['geodreieck', 'geodreieck'] },
    { t: 'Achsenspiegelung', kurz: 'Bildpunkt P\': auf der Senkrechten zur Achse, gleich weit weg auf der anderen Seite. An der y-Achse: (3|2) → (−3|2); an der x-Achse: (3|2) → (3|−2).',
      html: () => lead('Beim <b>Spiegeln</b> an einer Achse s liegt jeder Bildpunkt P\' auf der Senkrechten zur Achse – auf der <b>anderen</b> Seite und <b>gleich weit</b> von der Achse weg.') +
        gitter([[2, 5, 'P', BLAU], [8, 5, 'P\'', ROT]], true) +
        SO(['Zähl die Kästchen von P senkrecht bis zur Achse.', 'Zähl genauso viele Kästchen auf der anderen Seite weiter. Dort ist P\'.', 'Mit Koordinaten: an der y-Achse wechselt das Vorzeichen von x, an der x-Achse das von y.']) +
        BSP('P im Bild und A(3|2)', ['P liegt 3 Kästchen links von s → P\' liegt 3 Kästchen rechts von s, auf derselben Höhe', 'A an der y-Achse: x wird −x → <b>A\'(−3|2)</b>', 'A an der x-Achse: y wird −y → <b>A\'(3|−2)</b>']) +
        achtung('P und P\' sind <b>doppelt</b> so weit voneinander weg wie P von der Achse: 3 cm von s → 6 cm von P\'.') +
        soTest('Spiegle an der Achse. Gib den Bildpunkt an.', '', 'A(4|1) an der y-Achse', '<b>A\'(−4|1)</b>'),
      aufgaben: ['spiegel', 'koordinate', 'abstand'] },
  ],
  karten: {
    zeichen: { t: 'Parallel oder senkrecht?', gen: (b) => {
      if (b >= 2 && Math.random() < 0.4) { const [f, r, falsch] = zufall(ZEICHEN); return W(f, r, falsch, '∥ heißt <b>parallel</b> (schneiden sich nie), ⊥ heißt <b>senkrecht</b> (rechter Winkel). Richtig: <b>' + r + '</b>.'); }
      const art = zufall(['parallel', 'senkrecht', 'schraeg']), r = LAGE_OPT[['parallel', 'senkrecht', 'schraeg'].indexOf(art)];
      const warum = art === 'parallel' ? 'g und h haben überall den gleichen Abstand und schneiden sich nie → <b>parallel</b>.' : art === 'senkrecht' ? 'g und h schneiden sich im rechten Winkel (∟) → <b>senkrecht</b>.' : 'g und h schneiden sich, aber nicht im rechten Winkel → <b>weder parallel noch senkrecht</b>.';
      return W('Wie liegen die Geraden g und h zueinander?', r, [], warum, { optionen: LAGE_OPT.slice(), bild: linienBild(art) });
    } },
    lage: { t: 'g, h und k', gen: () => {
      const r1_ = zufall(['∥', '⊥']), r2_ = zufall(['∥', '⊥']), res = r1_ === r2_ ? '∥' : '⊥';
      const warum = { '∥∥': 'g und k laufen beide in dieselbe Richtung wie h → <b>g ∥ k</b>.', '∥⊥': 'k steht senkrecht auf h. g läuft wie h → k steht auch senkrecht auf g: <b>g ⊥ k</b>.', '⊥∥': 'k läuft wie h. g steht senkrecht auf h → g steht auch senkrecht auf k: <b>g ⊥ k</b>.', '⊥⊥': 'g und k stehen beide senkrecht auf h → sie laufen in dieselbe Richtung: <b>g ∥ k</b>.' }[r1_ + r2_];
      return W('Es gilt: <b>g ' + r1_ + ' h</b> und <b>h ' + r2_ + ' k</b>. Wie liegen g und k zueinander?', 'g ' + res + ' k', [], warum, { optionen: ['g ∥ k', 'g ⊥ k'] });
    } },
    geodreieck: { t: 'Geodreieck und Abstand', gen: () => { const [f, r, falsch, w] = zufall(GEO); return W(f, r, falsch, w); } },
    spiegel: { t: 'Bildpunkt im Gitter', gen: () => {
      const senk = Math.random() < 0.6;
      let P, Q, kand, warum;
      if (senk) {
        let px; do { px = ganz(0, 10); } while (px === 5); const py = ganz(1, 7), d = 5 - px, sg = Math.sign(d); P = [px, py]; Q = [5 + d, py];
        kand = [[5 + d + sg, py], [5 + d - sg, py], [5 + d, py + 1], [5 + d, py - 1], [5 + 2 * d, py], [px, 8 - py]];
        warum = 'P liegt ' + Math.abs(d) + ' Kästchen ' + (d > 0 ? 'links' : 'rechts') + ' von s. P\' liegt auf derselben Höhe ' + Math.abs(d) + ' Kästchen ' + (d > 0 ? 'rechts' : 'links') + ' von s';
      } else {
        let py; do { py = ganz(0, 8); } while (py === 4); const px = ganz(1, 9), d = 4 - py, sg = Math.sign(d); P = [px, py]; Q = [px, 4 + d];
        kand = [[px, 4 + d + sg], [px, 4 + d - sg], [px + 1, 4 + d], [px - 1, 4 + d], [px, 4 + 2 * d], [10 - px, py]];
        warum = 'P liegt ' + Math.abs(d) + ' Kästchen ' + (d > 0 ? 'unter' : 'über') + ' s. P\' liegt senkrecht ' + (d > 0 ? 'darüber' : 'darunter') + ', ' + Math.abs(d) + ' Kästchen ' + (d > 0 ? 'über' : 'unter') + ' s';
      }
      const gleichP = (p, q) => p[0] === q[0] && p[1] === q[1];
      kand = kand.filter((k, i) => k[0] >= 0 && k[0] <= 10 && k[1] >= 0 && k[1] <= 8 && !gleichP(k, P) && !gleichP(k, Q) && kand.findIndex((x) => gleichP(x, k)) === i);
      const pts = [Q, ...einige(kand, 3)], buch = mischen(['A', 'B', 'C', 'D']).slice(0, pts.length), r = buch[0];
      const bild = gitter([[P[0], P[1], 'P', BLAU], ...pts.map((p, i) => [p[0], p[1], buch[i]])], senk);
      return W('Spiegle P an der Achse s. Welcher Punkt ist der Bildpunkt P\'?', r, [], warum + ' → Punkt <b>' + r + '</b>.', { optionen: buch.slice().sort(), bild });
    } },
    koordinate: { t: 'Spiegeln im Koordinatensystem', gen: (b) => {
      const achse = zufall(['y', 'x']); let x, y; do { x = ganz(-5, 5); y = ganz(-4, 4); } while (!x || !y || Math.abs(x) === Math.abs(y));
      const Q = achse === 'y' ? [-x, y] : [x, -y], anders = achse === 'y' ? [x, -y] : [-x, y];
      const warum = (achse === 'y' ? 'An der y-Achse ändert sich nur das Vorzeichen der x-Koordinate: (x|y) → (−x|y).' : 'An der x-Achse ändert sich nur das Vorzeichen der y-Koordinate: (x|y) → (x|−y).') + ' A' + kt(x, y) + ' → <b>A\'' + kt(Q[0], Q[1]) + '</b>.';
      const frage = 'Spiegle den Punkt ' + B('A' + kt(x, y)) + ' an der <b>' + achse + '-Achse</b>. Wie heißt der Bildpunkt A\'?';
      if (b < 2) return W(frage, kt(Q[0], Q[1]), [kt(-x, -y), kt(anders[0], anders[1]), kt(y, x)], warum, { bild: koordBild([[x, y, 'A']], achse) });
      return T(frage + '<br><small>Schreib so: (-3|2)</small>', koordL(Q[0], Q[1]), warum, { zahl: false, consigne: ['Spiegle an der Achse. Gib den Bildpunkt an.'] });
    } },
    abstand: { t: 'Abstand zur Spiegelachse', gen: (b) => {
      const d = ganz(10, 60) / 10, art = ganz(0, 3);
      let frage, r, falsch, warum, e = 'cm';
      if (art === 0) { frage = 'Der Punkt P ist <b>' + zahl(d) + ' cm</b> von der Spiegelachse entfernt. Wie weit ist sein Bildpunkt P\' von der Achse entfernt?'; r = d; falsch = [2 * d, d / 2, d + 1]; warum = 'P\' ist genauso weit von der Achse weg wie P: <b>' + zahl(d) + ' cm</b>.'; }
      else if (art === 1) { frage = 'Der Punkt P ist <b>' + zahl(d) + ' cm</b> von der Spiegelachse entfernt. Wie weit sind P und P\' voneinander entfernt?'; r = r1(2 * d); falsch = [d, d / 2, 3 * d]; warum = 'P bis zur Achse ' + zahl(d) + ' cm, Achse bis P\' noch einmal ' + zahl(d) + ' cm → <b>' + zahl(r) + ' cm</b>.'; }
      else if (art === 2) { const a = r1(2 * d); frage = 'P und sein Bildpunkt P\' sind <b>' + zahl(a) + ' cm</b> voneinander entfernt. Wie weit ist P von der Spiegelachse entfernt?'; r = d; falsch = [a, 2 * a, r1(a - 1)]; warum = 'Die Achse liegt genau in der Mitte: ' + zahl(a) + ' cm : 2 = <b>' + zahl(d) + ' cm</b>.'; }
      else { const n = ganz(1, 5); e = 'Kästchen'; frage = 'Im Gitter liegt P <b>' + n + ' Kästchen</b> links von der Spiegelachse s. Wie viele Kästchen liegen zwischen P und P\'?'; r = 2 * n; falsch = [n, n + 1, 2 * n + 1]; warum = n + ' Kästchen bis zur Achse und ' + n + ' Kästchen auf der anderen Seite → <b>' + 2 * n + ' Kästchen</b>.'; }
      if (b === 0) return W(frage, zahl(r) + ' ' + e, falsch.map(r2).filter((x) => x > 0 && x !== r).map((x) => zahl(x) + ' ' + e), warum);
      return T(frage, zahl(r), warum, { nach: e, consigne: ['Berechne den Abstand.'] });
    } },
  },
  test: () => [['zeichen', 1], ['lage', 1], ['geodreieck', 1], ['spiegel', 2], ['koordinate', 2], ['abstand', 1]],
};

export default {
  code: 'TEST-MA9', fach: 'ma', nr: 9, titel: 'Rationale Zahlen, Polynome, Pythagoras', thema: 'Rationale Zahlen, Rechenregeln, Monome und Polynome, Ausmultiplizieren und Ausklammern, Satz des Pythagoras, Parallele, Senkrechte und Spiegeln', a1: '#B23A48', a2: '#E2727F', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Stirnband „Pythagoras“', { art: 'kopf', sy: '📐', wert: 'stirnband', farbe: '#B23A48' }],
};
