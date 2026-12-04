// Prüfungs-Training Mathe · Modul 6 „Rechnen mit Vorzeichen und Buchstaben“ (Inhalte: Mathe-Programm M6, tools/hefte/daten/mathe-programm.json, Modulheft mathe-m6.mjs)
// 6 Etappen = 6 Teile des Tests, zusammen 60 Punkte. Jede Karte erzeugt neue Zahlen; Stufe 0 = antippen, ab Stufe 1/2 = selbst rechnen oder schreiben.
// Terme zum Tippen: viele Schreibweisen gelten (3x, 3·x, 3*x, x·3, mit/ohne Leerzeichen, - oder −, andere Reihenfolge der Glieder).
import { esc, zufall, mischen, ganz, wahlAus, zahl, lead, achtung, trick, regeln, soTest, tabelle } from './pruefung-hilfe.js';

// ---------- kleine Bausteine ----------
const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const rund = (x) => Math.round(x * 1e6) / 1e6;
const Z = (n) => zahl(rund(n));
const ein = (n) => Z(n).replace('−', '-');            // so tippt man die Zahl: Minus von der Tastatur
const T = (frage, wert, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [ein(wert)], muster: Z(wert), zahl: true, warum, ...x });
const B = (t) => '<b class="pt-zahl">' + t + '</b>';
const VZ = (n) => (n > 0 ? '+' + Z(n) : Z(n));         // mit Vorzeichen: +3, −5
const KL = (n) => (n < 0 ? '(' + Z(n) + ')' : Z(n));   // negative Zahl in Klammern: (−5)
const KLP = (n) => '(' + VZ(n) + ')';                  // immer mit Vorzeichen in Klammern: (+3), (−5)
const FZ = (r, xs, e = '', f = Z) => xs.filter((x) => Number.isFinite(x) && Math.abs(x - r) > 1e-9).map((x) => f(x) + e);
const nz = (a, b) => { let v; do v = ganz(a, b); while (v === 0); return v; };   // ganze Zahl ohne 0
const pm = (a, b) => (Math.random() < 0.5 ? -1 : 1) * ganz(a, b);                // ± a … b
const VAR = ['x', 'x', 'x', 'a', 'y', 'n', 'b'];

// ---------- Terme: Glieder [Zahl, Buchstabe] ('' = reine Zahl) ----------
function glied(k, v, erstes) {
  const a = Math.abs(k), z = v ? (a === 1 ? v : Z(a) + v) : Z(a);
  return erstes ? (k < 0 ? '−' + z : z) : (k < 0 ? ' − ' : ' + ') + z;
}
const term = (gl) => { const g = gl.filter(([k]) => k !== 0); return g.length ? g.map(([k, v], i) => glied(k, v, i === 0)).join('') : '0'; };
const termA = (gl) => term(gl).replace(/−/g, '-');   // so tippt man den Term
function formen(a, v) {
  if (!v) return [String(a)];
  if (a === 1) return [v, '1' + v, '1·' + v, '1*' + v];
  return [a + v, a + '·' + v, a + ' · ' + v, a + '*' + v, a + ' * ' + v, v + '·' + a, v + '*' + a];
}
function termVar(gl) {
  const g = gl.filter(([k]) => k !== 0); if (!g.length) return ['0'];
  const perms = g.length === 1 ? [g] : g.length === 2 ? [g, [g[1], g[0]]] : [g];
  const out = new Set([termA(g)]);
  for (const p of perms) {
    let teile = [['', '']];
    p.forEach(([k, v], i) => {
      const neu = [];
      for (const [mit, ohne] of teile) for (const f of formen(Math.abs(k), v)) neu.push(i === 0 ? [(k < 0 ? '-' : '') + f, (k < 0 ? '-' : '') + f] : [mit + (k < 0 ? ' - ' : ' + ') + f, ohne + (k < 0 ? '-' : '+') + f]);
      teile = neu;
    });
    for (const [mit, ohne] of teile) [mit, ohne].forEach((t) => { out.add(t); out.add(t.replace(/-/g, '−')); });
  }
  return [...out];
}
// Term zum Tippen: Lösungen = alle Schreibweisen, Muster = übliche Schreibweise
const TT = (frage, gl, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: termVar(gl), muster: termA(gl), zahl: false, warum, ...x });
const TTL = (frage, liste, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: liste, muster: liste[0], zahl: false, warum, ...x });

// ---------- SVG: Zahlenstrahl mit Sprung ----------
const DK = '#1d2233', ROT = '#e0507a', BLAU = '#3a6fd8';
const r1 = (v) => Math.round(v * 10) / 10;
const svg = (w, h, inhalt, label) => '<svg viewBox="0 0 ' + r1(w) + ' ' + r1(h) + '" width="' + Math.round(w) + '" class="pt-svg" role="img" aria-label="' + label + '"><rect x="0" y="0" width="' + r1(w) + '" height="' + r1(h) + '" rx="12" fill="#fff"/>' + inhalt + '</svg>';
const tx = (x, y, t, { g = 15, f = DK, a = 'middle', w = 700 } = {}) => '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + g + '" font-weight="' + w + '" text-anchor="' + a + '" fill="' + f + '" paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round">' + t + '</text>';
const li = (x1, y1, x2, y2, f = DK, b = 2) => '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + f + '" stroke-width="' + b + '"/>';
function strahl(a, b, marken = [], { sprung = null } = {}) {
  const w = 540, h = sprung ? 132 : 100, x0 = 30, x1 = w - 34, y = h - 44, X = (v) => x0 + (v - a) / (b - a) * (x1 - x0), j = b - a <= 12 ? 1 : b - a <= 26 ? 2 : 5;
  let s = li(12, y, w - 16, y, DK, 3) + '<path d="M' + (w - 18) + ' ' + (y - 7) + ' L' + (w - 6) + ' ' + y + ' L' + (w - 18) + ' ' + (y + 7) + ' Z" fill="' + DK + '"/>';
  for (let v = a; v <= b; v++) { const l = v === 0 ? 13 : v % j === 0 ? 9 : 5; s += li(X(v), y - l, X(v), y + l, DK, v === 0 ? 3 : 2); if (v % j === 0) s += tx(X(v), y + 30, Z(v), { g: 14, w: v === 0 ? 900 : 600 }); }
  marken.forEach(([v, t, f = ROT]) => { const xx = X(v); s += '<path d="M' + r1(xx) + ' ' + (y - 13) + ' L' + r1(xx - 7) + ' ' + (y - 27) + ' L' + r1(xx + 7) + ' ' + (y - 27) + ' Z" fill="' + f + '"/>' + tx(xx, y - 32, esc(t), { f, w: 900 }); });
  if (sprung) {
    const [v1, v2, t] = sprung, xa = X(v1), xb = X(v2);
    s += '<circle cx="' + r1(xa) + '" cy="' + y + '" r="6" fill="' + BLAU + '"/><path d="M' + r1(xa) + ' ' + (y - 8) + ' Q' + r1((xa + xb) / 2) + ' ' + (y - 76) + ' ' + r1(xb) + ' ' + (y - 10) + '" fill="none" stroke="' + ROT + '" stroke-width="3"/>' +
      '<path d="M' + r1(xb - 6) + ' ' + (y - 21) + ' L' + r1(xb + 6) + ' ' + (y - 21) + ' L' + r1(xb) + ' ' + (y - 8) + ' Z" fill="' + ROT + '"/>' + tx((xa + xb) / 2, y - 50, esc(t), { g: 17, f: ROT, w: 900 });
  }
  return svg(w, h, s, 'Zahlenstrahl');
}

// ---------- Etappe 1: Plus und minus mit negativen Zahlen ----------
const SACH6 = [
  { t: (s, d) => 'Das Konto steht bei <b>' + Z(s) + ' €</b>. Du zahlst <b>' + d + ' €</b> ein.', plus: true, e: '€', s: () => -ganz(2, 9) * 10, d: () => ganz(2, 12) * 5, f: 'Wie ist der neue Kontostand?' },
  { t: (s, d) => 'Auf dem Konto sind <b>' + Z(s) + ' €</b>. Du kaufst Schuhe für <b>' + d + ' €</b>.', plus: false, e: '€', s: () => ganz(1, 8) * 10, d: () => ganz(5, 15) * 10, f: 'Wie ist der neue Kontostand?' },
  { t: (s, d) => 'Am Morgen sind es <b>' + Z(s) + ' °C</b>. Bis zum Mittag steigt die Temperatur um <b>' + d + ' Grad</b>.', plus: true, e: '°C', s: () => -ganz(2, 12), d: () => ganz(3, 15), f: 'Wie warm ist es am Mittag?' },
  { t: (s, d) => 'Am Abend sind es <b>' + Z(s) + ' °C</b>. In der Nacht fällt die Temperatur um <b>' + d + ' Grad</b>.', plus: false, e: '°C', s: () => pm(1, 8), d: () => ganz(3, 12), f: 'Wie kalt ist es in der Nacht?' },
  { t: (s, d) => 'Ein Taucher ist auf <b>' + Z(s) + ' m</b>. Er taucht <b>' + d + ' m</b> tiefer.', plus: false, e: 'm', s: () => -ganz(3, 20), d: () => ganz(2, 15), f: 'Wo ist er jetzt?' },
  { t: (s, d) => 'Ein Taucher ist auf <b>' + Z(s) + ' m</b>. Er steigt <b>' + d + ' m</b> nach oben.', plus: true, e: 'm', s: () => -ganz(8, 25), d: () => ganz(2, 7), f: 'Wo ist er jetzt?' },
  { t: (s, d) => 'Ein Aufzug ist auf Etage <b>' + Z(s) + '</b>. Er fährt <b>' + d + ' Etagen</b> nach unten.', plus: false, e: '', s: () => ganz(1, 6), d: () => ganz(3, 9), f: 'Auf welcher Etage ist er jetzt?' },
];
const E1 = {
  id: 'plusminus', t: 'Plus und minus mit Vorzeichen', sy: '➕', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 12,
  imTest: [['Berechne.'], ['Vereinfache zuerst die Vorzeichen. Rechne dann.'], ['Löse die Sachaufgabe.']],
  regeln: [
    { t: 'Am Zahlenstrahl: + nach rechts, − nach links', kurz: 'Start bei der ersten Zahl. <b>+ → nach rechts</b>, <b>− → nach links</b>. −3 + 5: von −3 fünf Schritte nach rechts → <b>2</b>.',
      html: () => lead('Mit dem Zahlenstrahl siehst du jede Rechnung: Du startest bei der ersten Zahl und hüpfst.') +
        strahl(-6, 6, [], { sprung: [-3, 2, '+5'] }) +
        regeln(['−3 + 5: Start bei −3, 5 nach rechts → <b>2</b>', '2 − 5: Start bei 2, 5 nach links → <b>−3</b>', '−4 − 2: Start bei −4, noch 2 nach links → <b>−6</b>']) +
        trick('Über die 0? Mach einen Halt bei der 0: −3 + 5 = (−3 + 3) + 2 = 2.') +
        soTest('Berechne.', '', '−6 + 10', '4'),
      aufgaben: ['strahlR', 'strahlR'] },
    { t: 'Plus mit negativen Zahlen: Schulden und Guthaben', kurz: 'Gleiche Vorzeichen: Zahlen addieren, Vorzeichen bleibt (−4 + (−5) = <b>−9</b>). Verschiedene: größere minus kleinere, Vorzeichen der größeren (−7 + 3 = <b>−4</b>).',
      html: () => lead('Stell dir Geld vor: <b>negativ = Schulden</b>, <b>positiv = Guthaben</b>.') +
        regeln(['−7 + 3: 7 € Schulden, 3 € kommen dazu → noch <b>4 € Schulden</b> → −4', '−4 + (−5): 4 € Schulden und noch 5 € Schulden → <b>−9</b>', '6 + (−9): 6 € Guthaben, 9 € Schulden → <b>−3</b>']) +
        tabelle(['Vorzeichen', 'so rechnest du', 'Beispiel'], [['gleich', 'Zahlen ohne Vorzeichen addieren, Vorzeichen bleibt', '−4 + (−5) = −9'], ['verschieden', 'größere minus kleinere Zahl (ohne Vorzeichen), Vorzeichen der größeren', '−7 + 3 = −4']]) +
        achtung('Eine negative Zahl hinter einem Rechenzeichen steht in <b>Klammern</b>: 6 + (−9), nicht 6 + −9.') +
        soTest('Berechne.', '', '−12 + 5', '−7'),
      aufgaben: ['addiere', 'addiere'] },
    { t: 'Zwei Zeichen nebeneinander: − (−) wird +', kurz: '<b>Gleiche Zeichen → plus</b>: − (−3) = + 3. <b>Verschiedene Zeichen → minus</b>: + (−3) = − 3, − (+3) = − 3.',
      html: () => lead('Stehen zwei Zeichen nebeneinander, machst du daraus <b>ein</b> Zeichen. Das Gegenteil von „3 Schulden wegnehmen“ ist „3 dazubekommen“.') +
        tabelle(['zwei Zeichen', 'wird zu', 'Beispiel'], [['+ (+3)', '+ 3', '5 + (+3) = 5 + 3 = 8'], ['+ (−3)', '− 3', '5 + (−3) = 5 − 3 = 2'], ['− (+3)', '− 3', '5 − (+3) = 5 − 3 = 2'], ['− (−3)', '<b>+ 3</b>', '5 − (−3) = 5 + 3 = <b>8</b>']]) +
        regeln(['7 − (−2) = 7 + 2 = <b>9</b>', '−3 − (−8) = −3 + 8 = <b>5</b>']) +
        achtung('7 − (−2) ist <b>nicht</b> 5! Minus und Minus nebeneinander werden zu Plus.') +
        soTest('Vereinfache zuerst die Vorzeichen. Rechne dann.', '', '−4 − (−9)', '−4 + 9 = 5'),
      aufgaben: ['zeichen', 'subtrahiere', 'subtrahiere'] },
    { t: 'Mehrere Schritte und Sachaufgaben', kurz: 'Von links nach rechts, Schritt für Schritt: −20 + 35 − 10 = 15 − 10 = <b>5</b>. Einzahlen / wärmer = plus, abheben / kälter = minus.',
      html: () => lead('Bei mehreren Zahlen rechnest du von links nach rechts – immer nur zwei Zahlen auf einmal.') +
        regeln(['Konto: −20 €, dann +35 €, dann −10 € → −20 + 35 = 15 → 15 − 10 = <b>5 €</b>', 'Es sind −3 °C, die Temperatur fällt um 6 Grad → −3 − 6 = <b>−9 °C</b>', 'Taucher auf −12 m, 5 m tiefer, dann 8 m hoch → −12 − 5 + 8 = <b>−9 m</b>']) +
        trick('Schreib zuerst die Rechnung auf. Dann rechnest du.') +
        soTest('Löse die Sachaufgabe.', '', 'Das Konto steht bei −40 €. Du zahlst 100 € ein.', '−40 + 100 = 60 €'),
      aufgaben: ['kette', 'sachPM'] },
  ],
  karten: {
    strahlR: { t: 'Am Zahlenstrahl rechnen', gen: (b) => {
      let a, d, plus, r; do { a = ganz(-8, 8); d = ganz(2, 9); plus = Math.random() < 0.5; r = plus ? a + d : a - d; } while (Math.abs(r) > 10 || !(a * r < 0 || Math.random() < 0.3));
      let lo = Math.min(a, r) - 2, hi = Math.max(a, r) + 2; while (hi - lo < 10) { lo--; hi++; }
      const bild = strahl(lo, hi, [], { sprung: [a, r, (plus ? '+' : '−') + d] }), frage = 'Rechne mit dem Zahlenstrahl: ' + B(Z(a) + (plus ? ' + ' : ' − ') + d + ' = ?');
      const warum = 'Start bei ' + Z(a) + '. ' + (plus ? 'Plus → ' + d + ' Schritte nach <b>rechts</b>' : 'Minus → ' + d + ' Schritte nach <b>links</b>') + ' → <b>' + Z(r) + '</b>.';
      if (b === 0) return W(frage, Z(r), FZ(r, [-r, plus ? a - d : a + d, r + 1, r - 1]), warum, { bild });
      return T(b === 1 ? frage : 'Berechne: ' + B(Z(a) + (plus ? ' + ' : ' − ') + d), r, warum, { bild: b === 1 ? bild : undefined, consigne: ['Berechne.'] });
    } },
    addiere: { t: 'Plus mit negativen Zahlen', gen: (b) => {
      let x, y; do { x = pm(1, 15); y = pm(1, 15); } while (x > 0 && y > 0);
      const r = x + y, ausdruck = Z(x) + ' + ' + KL(y), ax = Math.abs(x), ay = Math.abs(y);
      const warum = x < 0 && y < 0 ? 'Gleiche Vorzeichen (beide negativ): ' + ax + ' + ' + ay + ' = ' + (ax + ay) + ', das Minus bleibt → <b>' + Z(r) + '</b>.'
        : r === 0 ? 'Gleich viel plus und minus → <b>0</b>.' : 'Verschiedene Vorzeichen: ' + Math.max(ax, ay) + ' − ' + Math.min(ax, ay) + ' = ' + Math.abs(r) + '. Die Zahl ' + Z(ax > ay ? x : y) + ' ist „stärker“, also ist das Ergebnis ' + (r < 0 ? 'negativ' : 'positiv') + ' → <b>' + Z(r) + '</b>.';
      if (b === 0) return W(B(ausdruck + ' = ?'), Z(r), FZ(r, [-r, (x < 0 ? -1 : 1) * (ax + ay), x - y, r + 2]), warum);
      return T(B(ausdruck + ' = ?'), r, warum, { consigne: ['Berechne.'] });
    } },
    subtrahiere: { t: 'Minus mit negativen Zahlen', gen: (b) => {
      const art = zufall(['pp', 'np', 'pn', 'nn', 'pn', 'nn']);
      const x = art[0] === 'p' ? ganz(1, 12) : -ganz(1, 12), y = art[1] === 'p' ? ganz(x > 0 ? x + 1 : 1, x > 0 ? x + 9 : 12) : -ganz(1, 12), r = x - y;
      const ausdruck = Z(x) + ' − ' + KL(y);
      const warum = y < 0 ? 'Minus und Minus werden zu Plus: ' + Z(x) + ' − (' + Z(y) + ') = ' + Z(x) + ' + ' + Math.abs(y) + ' = <b>' + Z(r) + '</b>.' : 'Minus heißt: ' + y + ' Schritte nach links. Von ' + Z(x) + ' aus → <b>' + Z(r) + '</b>.';
      if (b === 0) return W(B(ausdruck + ' = ?'), Z(r), FZ(r, y < 0 ? [x + y, -r, -(Math.abs(x) + Math.abs(y))] : [-r, x + y, y - Math.abs(x)]), warum);
      return T(B(ausdruck + ' = ?'), r, warum, { consigne: ['Vereinfache zuerst die Vorzeichen. Rechne dann.'] });
    } },
    zeichen: { t: 'Zwei Zeichen nebeneinander', gen: () => {
      const a = nz(-12, 12), y = nz(-9, 9), op = zufall(['+', '−']), ay = Math.abs(y), gleich = (op === '+') === (y > 0), neu = gleich ? '+' : '−';
      const opt = mischen([Z(a) + ' + ' + ay, Z(a) + ' − ' + ay, Z(-a) + ' + ' + ay, Z(-a) + ' − ' + ay]);
      return W('Schreib einfacher: ' + B(Z(a) + ' ' + op + ' ' + KLP(y)), Z(a) + ' ' + neu + ' ' + ay, [], (gleich ? 'Zwei <b>gleiche</b> Zeichen' : 'Zwei <b>verschiedene</b> Zeichen') + ' (' + op + ' und ' + (y > 0 ? '+' : '−') + ') werden zu <b>' + neu + '</b>: ' + Z(a) + ' ' + op + ' ' + KLP(y) + ' = <b>' + Z(a) + ' ' + neu + ' ' + ay + '</b> = ' + Z(gleich ? a + ay : a - ay) + '. Die erste Zahl bleibt, wie sie ist.', { optionen: opt });
    } },
    kette: { t: 'Mehrere Schritte', gen: (b) => {
      let a, c, d, t1, r; do { a = pm(2, 20); c = pm(2, 20); d = pm(2, 20); t1 = a + c; r = t1 + d; } while (Math.abs(r) > 30 || r === 0);
      const op = (n) => (n < 0 ? ' − ' : ' + ') + Math.abs(n), ausdruck = Z(a) + op(c) + op(d);
      const warum = 'Von links nach rechts: ' + Z(a) + op(c) + ' = ' + Z(t1) + ', dann ' + Z(t1) + op(d) + ' = <b>' + Z(r) + '</b>.';
      if (b === 0) return W(B(ausdruck + ' = ?'), Z(r), FZ(r, [-r, t1 - d, a - c + d, Math.abs(a) + Math.abs(c) + Math.abs(d)]), warum);
      return T(B(ausdruck + ' = ?'), r, warum, { consigne: ['Berechne.'] });
    } },
    sachPM: { t: 'Sachaufgaben mit Vorzeichen', gen: (b) => {
      const S = zufall(SACH6); let s, d, r; do { s = S.s(); d = S.d(); r = S.plus ? s + d : s - d; } while (r === 0);
      const eh = S.e ? ' ' + S.e : '', rech = Z(s) + (S.plus ? ' + ' : ' − ') + d;
      const warum = (S.plus ? 'Es kommt etwas dazu oder geht nach oben → plus: ' : 'Es geht etwas weg oder nach unten → minus: ') + rech + ' = <b>' + Z(r) + eh + '</b>.';
      if (b === 0) return W(S.t(s, d) + ' Welche Rechnung passt?', rech, [Z(s) + (S.plus ? ' − ' : ' + ') + d, Z(-s) + (S.plus ? ' + ' : ' − ') + d, Z(-s) + (S.plus ? ' − ' : ' + ') + d], warum + ' Die Rechnung ist ' + rech + '.');
      return T(S.t(s, d) + ' ' + S.f, r, warum, { nach: S.e, consigne: ['Löse die Sachaufgabe.'] });
    } },
  },
  test: () => [['strahlR', 1], ['addiere', 1], ['addiere', 1], ['addiere', 1], ['subtrahiere', 1], ['subtrahiere', 1], ['subtrahiere', 1], ['zeichen', 1], ['kette', 2], ['sachPM', 2]],
  spiel: { t: 'Vorzeichen-Blitz', sy: '⚡', was: 'Plus oder minus? Rechne schnell mit negativen Zahlen.', karten: ['addiere', 'subtrahiere', 'zeichen', 'strahlR'] },
};

// ---------- Etappe 2: Mal und geteilt mit Vorzeichen ----------
const OPT_VZ = ['positiv (+)', 'negativ (−)'];
const E2 = {
  id: 'maldurch', t: 'Mal und geteilt: die Vorzeichenregel', sy: '✖️', farbe: '#ffd166', ex: 'Teil 2', punkte: 10,
  imTest: [['Berechne. Achte auf die Vorzeichen.'], ['Ergänze die fehlende Zahl.']],
  regeln: [
    { t: 'Mal: gleiche Vorzeichen → plus, verschiedene → minus', kurz: '(−3) · (−4) = <b>+12</b> (gleich). (−3) · (+4) = <b>−12</b> (verschieden). Erst das Vorzeichen, dann die Zahl.',
      html: () => lead('Beim Malnehmen schaust du zuerst auf die <b>Vorzeichen</b>. Dann rechnest du die Zahlen mal wie immer.') +
        tabelle(['', 'Beispiel', 'Ergebnis'], [['+ · +', '(+3) · (+4)', '<b>+12</b>'], ['− · −', '(−3) · (−4)', '<b>+12</b>'], ['+ · −', '(+3) · (−4)', '<b>−12</b>'], ['− · +', '(−3) · (+4)', '<b>−12</b>']]) +
        regeln(['(−6) · (+3): verschieden → minus · 6 · 3 = 18 → <b>−18</b>', '(−7) · (−3): gleich → plus · 7 · 3 = 21 → <b>21</b>']) +
        trick('Merke: „Minus mal Minus gibt Plus.“') +
        soTest('Berechne. Achte auf die Vorzeichen.', '', '(−5) · (+6)', '−30'),
      aufgaben: ['vzRegel', 'mal', 'mal'] },
    { t: 'Geteilt: dieselbe Regel', kurz: 'Auch beim Teilen: gleiche Vorzeichen → <b>plus</b>, verschiedene → <b>minus</b>. (−20) : (−4) = <b>5</b>, (−20) : 4 = <b>−5</b>.',
      html: () => lead('Geteilt ist das Gegenteil von mal. Darum gilt die <b>gleiche Vorzeichenregel</b>.') +
        regeln(['(−20) : (−4) = <b>5</b>, weil 5 · (−4) = −20', '(−20) : (+4) = <b>−5</b>, weil (−5) · 4 = −20', '18 : (−3) = <b>−6</b>']) +
        trick('Prüfe mit der Mal-Aufgabe: Ergebnis mal Teiler muss die erste Zahl geben.') +
        soTest('Ergänze die fehlende Zahl.', '', '(−4) · ___ = 20', '−5, weil (−4) · (−5) = 20'),
      aufgaben: ['durch', 'luecke'] },
    { t: 'Mehr als zwei Zahlen: Minuszeichen zählen', kurz: 'Zähl die Minuszeichen: <b>gerade</b> Anzahl (2, 4) → plus, <b>ungerade</b> (1, 3) → minus. (−2) · (−3) · (−1) = <b>−6</b>.',
      html: () => lead('Bei mehreren Zahlen rechnest du Schritt für Schritt – oder du zählst einfach die Minuszeichen.') +
        regeln(['(−2) · (−3) · (−1): erst (−2) · (−3) = 6, dann 6 · (−1) = <b>−6</b>', 'Drei Minuszeichen → ungerade → <b>minus</b>', '(−1) · (−1) · (−1) · (−1): vier Minuszeichen → gerade → <b>+1</b>']),
      aufgaben: ['drei'] },
    { t: 'Achtung: Plus ist anders als mal', kurz: '(−3) + (−4) = <b>−7</b> (Schulden + Schulden). Aber (−3) · (−4) = <b>+12</b>. „Minus mal Minus“ gilt <b>nur</b> beim Mal und Geteilt!',
      html: () => lead('Ein häufiger Fehler: Die Mal-Regel beim Plus benutzen.') +
        tabelle(['Rechnung', 'Regel', 'Ergebnis'], [['(−3) + (−4)', 'Schulden + Schulden', '<b>−7</b>'], ['(−3) · (−4)', 'gleiche Vorzeichen → plus', '<b>+12</b>'], ['(−3) − (−4)', '− (−) wird +: −3 + 4', '<b>1</b>'], ['(−12) : (−4)', 'gleiche Vorzeichen → plus', '<b>3</b>']]) +
        achtung('Schau immer zuerst auf das <b>Rechenzeichen</b>: Ist es + / − oder · / : ?'),
      aufgaben: ['plusOderMal', 'plusOderMal'] },
  ],
  karten: {
    vzRegel: { t: 'Welches Vorzeichen?', gen: () => {
      const a = nz(-12, 12), c = nz(-9, 9), mal = Math.random() < 0.6, p = a * c, r = mal ? p : a, gleich = (a > 0) === (c > 0);
      const ausdruck = mal ? KLP(a) + ' · ' + KLP(c) : KLP(p) + ' : ' + KLP(c);
      const gl = mal ? gleich : (p > 0) === (c > 0);
      return W('Ist das Ergebnis positiv oder negativ? ' + B(ausdruck), r > 0 ? OPT_VZ[0] : OPT_VZ[1], [], (gl ? '<b>Gleiche</b> Vorzeichen → <b>plus</b>' : '<b>Verschiedene</b> Vorzeichen → <b>minus</b>') + ': ' + ausdruck + ' = ' + Z(r) + '.', { optionen: OPT_VZ });
    } },
    mal: { t: 'Mal mit Vorzeichen', gen: (b) => {
      let a, c; do { a = pm(2, 12); c = pm(2, 10); } while (a > 0 && c > 0);
      const r = a * c, gleich = (a > 0) === (c > 0), ausdruck = KLP(a) + ' · ' + KLP(c);
      const warum = (gleich ? 'Gleiche Vorzeichen → plus' : 'Verschiedene Vorzeichen → minus') + '. ' + Math.abs(a) + ' · ' + Math.abs(c) + ' = ' + Math.abs(r) + ' → <b>' + Z(r) + '</b>.';
      if (b === 0) return W(B(ausdruck + ' = ?'), Z(r), FZ(r, [-r, a + c, r + Math.abs(a), -(a + c)]), warum);
      return T(B(ausdruck + ' = ?'), r, warum, { consigne: ['Berechne. Achte auf die Vorzeichen.'] });
    } },
    durch: { t: 'Geteilt mit Vorzeichen', gen: (b) => {
      let q, c; do { q = pm(2, 10); c = pm(2, 9); } while (q > 0 && c > 0);
      const p = q * c, gleich = (p > 0) === (c > 0), ausdruck = KL(p) + ' : ' + KL(c);
      const warum = (gleich ? 'Gleiche Vorzeichen → plus' : 'Verschiedene Vorzeichen → minus') + '. ' + Math.abs(p) + ' : ' + Math.abs(c) + ' = ' + Math.abs(q) + ' → <b>' + Z(q) + '</b>. Probe: ' + KL(q) + ' · ' + KL(c) + ' = ' + Z(p) + '.';
      if (b === 0) return W(B(ausdruck + ' = ?'), Z(q), FZ(q, [-q, q + 1, q - 1, p + c]), warum);
      return T(B(ausdruck + ' = ?'), q, warum, { consigne: ['Berechne. Achte auf die Vorzeichen.'] });
    } },
    drei: { t: 'Mehrere Zahlen mal', gen: (b) => {
      let f; do { f = [pm(1, 5), pm(1, 5), pm(1, 5)]; } while (!f.some((x) => x < 0) || f.filter((x) => Math.abs(x) === 1).length > 1);
      const r = f[0] * f[1] * f[2], k = f.filter((x) => x < 0).length, ausdruck = f.map(KL).join(' · ');
      const warum = k + ' Minuszeichen → ' + (k % 2 ? 'ungerade → <b>minus</b>' : 'gerade → <b>plus</b>') + '. ' + f.map((x) => Math.abs(x)).join(' · ') + ' = ' + Math.abs(r) + ' → <b>' + Z(r) + '</b>.';
      if (b === 0) return W(B(ausdruck + ' = ?'), Z(r), FZ(r, [-r, f[0] + f[1] + f[2], r * 2]), warum);
      return T(B(ausdruck + ' = ?'), r, warum, { consigne: ['Berechne. Achte auf die Vorzeichen.'] });
    } },
    plusOderMal: { t: 'Plus oder mal?', gen: (b) => {
      let x, y; do { x = pm(2, 9); y = pm(2, 9); } while (x > 0 && y > 0);
      const op = zufall(['+', '·', '−', '·', ':', '+']);
      if (op === ':') x = x * Math.abs(y) * (Math.random() < 0.5 ? 1 : 1);
      const r = op === '+' ? x + y : op === '−' ? x - y : op === '·' ? x * y : x / y, ausdruck = KL(x) + ' ' + op + ' ' + KL(y);
      const warum = op === '+' ? 'Plus: ' + (x < 0 && y < 0 ? 'Schulden + Schulden → <b>' + Z(r) + '</b>. Die Regel „minus mal minus“ gilt hier nicht!' : 'verschiedene Vorzeichen → ' + Z(x) + ' + ' + KL(y) + ' = <b>' + Z(r) + '</b>.')
        : op === '−' ? (y < 0 ? '− (' + Z(y) + ') wird + ' + Math.abs(y) + ': ' + Z(x) + ' + ' + Math.abs(y) + ' = <b>' + Z(r) + '</b>.' : Z(x) + ' − ' + y + ': ' + y + ' Schritte nach links → <b>' + Z(r) + '</b>.')
          : ((x > 0) === (y > 0) ? 'Gleiche Vorzeichen → plus' : 'Verschiedene Vorzeichen → minus') + ': ' + ausdruck + ' = <b>' + Z(r) + '</b>.';
      const andere = [x + y, x - y, x * y, -(x * y), -(x + y)].filter((v) => Number.isInteger(v));
      if (b === 0) return W(B(ausdruck + ' = ?'), Z(r), FZ(r, [...andere, -r]), warum);
      return T(B(ausdruck + ' = ?'), r, warum, { consigne: ['Berechne. Achte auf die Vorzeichen.'] });
    } },
    luecke: { t: 'Fehlende Zahl', gen: (b) => {
      let a, q; do { a = pm(2, 9); q = pm(2, 9); } while (a > 0 && q > 0);
      const p = a * q, mal = Math.random() < 0.6;
      const frage = mal ? 'Ergänze: ' + B(KL(a) + ' · ___ = ' + Z(p)) : 'Ergänze: ' + B(KL(p) + ' : ___ = ' + Z(a));
      const warum = mal ? 'Gesucht ist die Zahl, die mit ' + KL(a) + ' malgenommen ' + Z(p) + ' gibt: ' + Z(p) + ' : ' + KL(a) + ' = <b>' + Z(q) + '</b>. Probe: ' + KL(a) + ' · ' + KL(q) + ' = ' + Z(p) + ' ✓'
        : Z(p) + ' : ' + KL(a) + ' = <b>' + Z(q) + '</b>. Probe: ' + KL(p) + ' : ' + KL(q) + ' = ' + Z(a) + ' ✓';
      if (b === 0) return W(frage, Z(q), FZ(q, [-q, p - a, q + 1]), warum);
      return T(frage, q, warum, { consigne: ['Ergänze die fehlende Zahl.'] });
    } },
  },
  test: () => [['vzRegel', 1], ['mal', 1], ['mal', 1], ['mal', 1], ['durch', 1], ['durch', 1], ['drei', 1], ['plusOderMal', 1], ['plusOderMal', 1], ['luecke', 1]],
  spiel: { t: 'Vorzeichen-Regel-Blitz', sy: '⚡', was: 'Plus oder minus? Tipp schnell das richtige Ergebnis.', karten: ['vzRegel', 'mal', 'durch', 'luecke'] },
};

// ---------- Etappe 3: Punkt vor Strich und Klammern ----------
// Vorlagen: z = Zahlen erzeugen, a = Ausdruck, r = Ergebnis, s = Rechenweg, f = typischer Fehler (z. B. von links nach rechts)
const PVS = [
  { z: () => [ganz(2, 20), ganz(2, 9), ganz(2, 9)], a: ([a, b, c]) => a + ' + ' + b + ' · ' + c, r: ([a, b, c]) => a + b * c, s: ([a, b, c]) => b + ' · ' + c + ' = ' + b * c + ', dann ' + a + ' + ' + b * c, f: ([a, b, c]) => (a + b) * c, p: ([, b, c]) => b + ' · ' + c, q: ([a, b]) => a + ' + ' + b },
  { z: () => { const b = ganz(2, 6), c = ganz(2, 6); return [b * c + ganz(1, 20), b, c]; }, a: ([a, b, c]) => a + ' − ' + b + ' · ' + c, r: ([a, b, c]) => a - b * c, s: ([a, b, c]) => b + ' · ' + c + ' = ' + b * c + ', dann ' + a + ' − ' + b * c, f: ([a, b, c]) => (a - b) * c, p: ([, b, c]) => b + ' · ' + c, q: ([a, b]) => a + ' − ' + b },
  { z: () => [ganz(2, 9), ganz(2, 9), ganz(2, 20)], a: ([a, b, c]) => a + ' · ' + b + ' + ' + c, r: ([a, b, c]) => a * b + c, s: ([a, b, c]) => a + ' · ' + b + ' = ' + a * b + ', dann ' + a * b + ' + ' + c, f: ([a, b, c]) => a * (b + c), p: ([a, b]) => a + ' · ' + b, q: ([, b, c]) => b + ' + ' + c },
  { z: () => { const c = ganz(2, 9); return [ganz(2, 20), c * ganz(2, 9), c]; }, a: ([a, b, c]) => a + ' + ' + b + ' : ' + c, r: ([a, b, c]) => a + b / c, s: ([a, b, c]) => b + ' : ' + c + ' = ' + b / c + ', dann ' + a + ' + ' + b / c, f: ([a, b, c]) => (a + b) / c, p: ([, b, c]) => b + ' : ' + c, q: ([a, b]) => a + ' + ' + b },
  { z: () => [ganz(3, 9), ganz(2, 6), ganz(2, 6), ganz(2, 5)], a: ([a, b, c, d]) => a + ' · ' + b + ' − ' + c + ' · ' + d, r: ([a, b, c, d]) => a * b - c * d, s: ([a, b, c, d]) => a + ' · ' + b + ' = ' + a * b + ' und ' + c + ' · ' + d + ' = ' + c * d + ', dann ' + a * b + ' − ' + c * d, f: ([a, b, c, d]) => (a * b - c) * d, p: null },
  { z: () => [ganz(2, 20), ganz(2, 9), ganz(2, 9), ganz(1, 15)], a: ([a, b, c, d]) => a + ' + ' + b + ' · ' + c + ' − ' + d, r: ([a, b, c, d]) => a + b * c - d, s: ([a, b, c, d]) => b + ' · ' + c + ' = ' + b * c + ', dann ' + a + ' + ' + b * c + ' − ' + d, f: ([a, b, c, d]) => (a + b) * c - d, p: ([, b, c]) => b + ' · ' + c, q: ([a, b]) => a + ' + ' + b, q2: ([, , c, d]) => c + ' − ' + d },
];
const KLAM = [
  { z: () => [ganz(2, 9), ganz(2, 9), ganz(2, 9)], a: ([a, b, c]) => '(' + a + ' + ' + b + ') · ' + c, r: ([a, b, c]) => (a + b) * c, s: ([a, b, c]) => 'Klammer: ' + a + ' + ' + b + ' = ' + (a + b) + ', dann ' + (a + b) + ' · ' + c, f: ([a, b, c]) => a + b * c, p: ([a, b]) => a + ' + ' + b, q: ([, b, c]) => b + ' · ' + c },
  { z: () => { const c = ganz(1, 8); return [ganz(2, 9), c + ganz(1, 9), c]; }, a: ([a, b, c]) => a + ' · (' + b + ' − ' + c + ')', r: ([a, b, c]) => a * (b - c), s: ([a, b, c]) => 'Klammer: ' + b + ' − ' + c + ' = ' + (b - c) + ', dann ' + a + ' · ' + (b - c), f: ([a, b, c]) => a * b - c, p: ([, b, c]) => b + ' − ' + c, q: ([a, b]) => a + ' · ' + b },
  { z: () => { const c = ganz(2, 6), q = ganz(2, 9), b = ganz(1, 12); return [q * c + b, b, c]; }, a: ([a, b, c]) => '(' + a + ' − ' + b + ') : ' + c, r: ([a, b, c]) => (a - b) / c, s: ([a, b, c]) => 'Klammer: ' + a + ' − ' + b + ' = ' + (a - b) + ', dann ' + (a - b) + ' : ' + c, f: ([a, b, c]) => a - b / c, p: ([a, b]) => a + ' − ' + b, q: ([, b, c]) => b + ' : ' + c },
  { z: () => [ganz(20, 40), ganz(2, 9), ganz(2, 9)], a: ([a, b, c]) => a + ' − (' + b + ' + ' + c + ')', r: ([a, b, c]) => a - (b + c), s: ([a, b, c]) => 'Klammer: ' + b + ' + ' + c + ' = ' + (b + c) + ', dann ' + a + ' − ' + (b + c), f: ([a, b, c]) => a - b + c, p: ([, b, c]) => b + ' + ' + c, q: ([a, b]) => a + ' − ' + b },
  { z: () => { const d = ganz(1, 5); return [ganz(2, 9), ganz(1, 9), d + ganz(1, 6), d]; }, a: ([a, b, c, d]) => '(' + a + ' + ' + b + ') · (' + c + ' − ' + d + ')', r: ([a, b, c, d]) => (a + b) * (c - d), s: ([a, b, c, d]) => 'Klammern: ' + (a + b) + ' und ' + (c - d) + ', dann ' + (a + b) + ' · ' + (c - d), f: ([a, b, c, d]) => a + b * c - d, p: null },
];
const LINKS = [
  { z: () => { const b = ganz(2, 9), c = ganz(2, 9); return [b + c + ganz(1, 20), b, c]; }, a: ([a, b, c]) => a + ' − ' + b + ' + ' + c, r: ([a, b, c]) => a - b + c, s: ([a, b, c]) => a + ' − ' + b + ' = ' + (a - b) + ', dann ' + (a - b) + ' + ' + c, f: ([a, b, c]) => a - (b + c), p: ([a, b]) => a + ' − ' + b, q: ([, b, c]) => b + ' + ' + c },
  { z: () => { const b = ganz(2, 5), c = ganz(2, 5); return [b * c * ganz(1, 5), b, c]; }, a: ([a, b, c]) => a + ' : ' + b + ' · ' + c, r: ([a, b, c]) => a / b * c, s: ([a, b, c]) => a + ' : ' + b + ' = ' + a / b + ', dann ' + a / b + ' · ' + c, f: ([a, b, c]) => a / (b * c), p: ([a, b]) => a + ' : ' + b, q: ([, b, c]) => b + ' · ' + c },
  { z: () => { const b = ganz(2, 9), c = ganz(1, b - 1); return [b + ganz(5, 25), b, c]; }, a: ([a, b, c]) => a + ' − ' + b + ' − ' + c, r: ([a, b, c]) => a - b - c, s: ([a, b, c]) => a + ' − ' + b + ' = ' + (a - b) + ', dann ' + (a - b) + ' − ' + c, f: ([a, b, c]) => a - (b - c), p: ([a, b]) => a + ' − ' + b, q: ([, b, c]) => b + ' − ' + c },
];
const NEGR = [
  { z: () => [-ganz(2, 6), ganz(2, 6), pm(2, 20)], a: ([a, b, c]) => Z(a) + ' · ' + b + (c < 0 ? ' − ' : ' + ') + Math.abs(c), r: ([a, b, c]) => a * b + c, s: ([a, b, c]) => Z(a) + ' · ' + b + ' = ' + Z(a * b) + ', dann ' + Z(a * b) + (c < 0 ? ' − ' : ' + ') + Math.abs(c), f: ([a, b, c]) => a * (b + c) },
  { z: () => [-ganz(1, 9), ganz(1, 9), pm(2, 5)], a: ([a, b, c]) => '(' + Z(a) + ' − ' + b + ') · ' + KL(c), r: ([a, b, c]) => (a - b) * c, s: ([a, b, c]) => 'Klammer: ' + Z(a) + ' − ' + b + ' = ' + Z(a - b) + ', dann ' + KL(a - b) + ' · ' + KL(c), f: ([a, b, c]) => (a + b) * c },
  { z: () => [ganz(1, 12), ganz(2, 6), -ganz(2, 6)], a: ([a, b, c]) => a + ' − ' + b + ' · ' + KL(c), r: ([a, b, c]) => a - b * c, s: ([a, b, c]) => b + ' · ' + KL(c) + ' = ' + Z(b * c) + ', dann ' + a + ' − ' + KL(b * c) + ' = ' + a + ' + ' + Math.abs(b * c), f: ([a, b, c]) => a + b * c },
  { z: () => { const b = ganz(2, 6); return [-b * ganz(2, 6), b, ganz(1, 9)]; }, a: ([a, b, c]) => Z(a) + ' : ' + b + ' − ' + c, r: ([a, b, c]) => a / b - c, s: ([a, b, c]) => Z(a) + ' : ' + b + ' = ' + Z(a / b) + ', dann ' + Z(a / b) + ' − ' + c, f: ([a, b, c]) => -a / b - c },
  { z: () => [-ganz(2, 6), -ganz(2, 6), ganz(5, 30)], a: ([a, b, c]) => KL(a) + ' · ' + KL(b) + ' − ' + c, r: ([a, b, c]) => a * b - c, s: ([a, b, c]) => KL(a) + ' · ' + KL(b) + ' = ' + Z(a * b) + ' (gleiche Vorzeichen → plus), dann ' + Z(a * b) + ' − ' + c, f: ([a, b, c]) => -a * b - c },
];
const TEXTE = [
  { t: (a, b, c) => 'Multipliziere die Summe von ' + a + ' und ' + b + ' mit ' + c + '.', r: (a, b, c) => ['(' + a + ' + ' + b + ') · ' + c, (a + b) * c], f: (a, b, c) => [[a + ' + ' + b + ' · ' + c, a + b * c], [a + ' · ' + c + ' + ' + b, a * c + b], [a + ' + ' + b + ' + ' + c, a + b + c]] },
  { t: (a, b, c) => 'Addiere ' + a + ' zum Produkt von ' + b + ' und ' + c + '.', r: (a, b, c) => [a + ' + ' + b + ' · ' + c, a + b * c], f: (a, b, c) => [['(' + a + ' + ' + b + ') · ' + c, (a + b) * c], [a + ' · ' + b + ' + ' + c, a * b + c], [a + ' + ' + b + ' + ' + c, a + b + c]] },
  { t: (a, b, c) => 'Teile die Differenz von ' + a + ' und ' + b + ' durch ' + c + '.', r: (a, b, c) => ['(' + a + ' − ' + b + ') : ' + c, (a - b) / c], f: (a, b, c) => [[a + ' − ' + b + ' : ' + c, a - b / c], [b + ' − ' + a + ' : ' + c, b - a / c], ['(' + b + ' − ' + a + ') : ' + c, (b - a) / c]], z: () => { const c = ganz(2, 6), b = ganz(1, 12); return [c * ganz(2, 8) + b, b, c]; } },
  { t: (a, b, c) => 'Multipliziere ' + a + ' mit der Differenz von ' + b + ' und ' + c + '.', r: (a, b, c) => [a + ' · (' + b + ' − ' + c + ')', a * (b - c)], f: (a, b, c) => [[a + ' · ' + b + ' − ' + c, a * b - c], [a + ' − ' + b + ' · ' + c, a - b * c], [a + ' · (' + c + ' − ' + b + ')', a * (c - b)]], z: () => { const c = ganz(1, 6); return [ganz(2, 9), c + ganz(2, 8), c]; } },
  { t: (a, b, c) => 'Subtrahiere das Produkt von ' + b + ' und ' + c + ' von ' + a + '.', r: (a, b, c) => [a + ' − ' + b + ' · ' + c, a - b * c], f: (a, b, c) => [['(' + a + ' − ' + b + ') · ' + c, (a - b) * c], [b + ' · ' + c + ' − ' + a, b * c - a], [a + ' − ' + b + ' − ' + c, a - b - c]], z: () => { const b = ganz(2, 6), c = ganz(2, 6); return [b * c + ganz(1, 20), b, c]; } },
];
// eine Aufgabe aus einer Vorlage: b0 antippen, sonst rechnen
function rechnenKarte(V, b, regel, consigne) {
  let z, r, f, n = 0; do { z = V.z(); r = V.r(z); f = V.f(z); n++; } while ((Math.abs(r - f) < 1e-9 || !Number.isInteger(r)) && n < 50);
  const frage = B(V.a(z) + ' = ?'), warum = regel + ': ' + V.s(z) + ' = <b>' + Z(r) + '</b>.';
  const fz = Number.isInteger(f) ? ' (Falsch wäre ' + Z(f) + '.)' : '';
  if (b === 0) return W(frage, Z(r), FZ(r, [f, r + 1, r - 1, r + 10].filter((x) => Number.isInteger(x))), warum + fz);
  return T(frage, r, warum, { consigne: [consigne] });
}
const E3 = {
  id: 'reihenfolge', t: 'Punkt vor Strich und Klammern', sy: '🎯', farbe: '#7dffb0', ex: 'Teil 3', punkte: 10,
  imTest: [['Berechne. Beachte die Rechenregeln.'], ['Welche Rechnung passt zum Text?']],
  regeln: [
    { t: 'Punkt vor Strich', kurz: '<b>Punkt</b>-Rechnungen (· und :) kommen <b>vor</b> den <b>Strich</b>-Rechnungen (+ und −). 2 + 3 · 4 = 2 + 12 = <b>14</b>.',
      html: () => lead('Mal (·) und geteilt (:) heißen <b>Punktrechnung</b>. Plus (+) und minus (−) heißen <b>Strichrechnung</b>. Punkt kommt zuerst.') +
        regeln(['2 + 3 · 4 = 2 + <b>12</b> = <b>14</b> (nicht 20!)', '10 − 2 · 3 = 10 − <b>6</b> = <b>4</b>', '6 + 12 : 3 = 6 + <b>4</b> = <b>10</b>']) +
        trick('Unterstreiche zuerst alle Punkt-Rechnungen und rechne sie aus.') +
        soTest('Berechne. Beachte die Rechenregeln.', '', '20 − 3 · 4 + 2', '20 − 12 + 2 = 10'),
      aufgaben: ['zuerst', 'pvs', 'pvs'] },
    { t: 'Klammern zuerst', kurz: 'Was in <b>Klammern</b> steht, rechnest du <b>immer zuerst</b>. (2 + 3) · 4 = 5 · 4 = <b>20</b>.',
      html: () => lead('Klammern sind stärker als alles andere: <b>Klammer – Punkt – Strich</b>.') +
        regeln(['(2 + 3) · 4 = 5 · 4 = <b>20</b>', '2 · (7 − 3) = 2 · 4 = <b>8</b>', '(8 − 3) · 2 + 4 = 5 · 2 + 4 = 10 + 4 = <b>14</b>']) +
        achtung('2 + 3 · 4 = 14, aber (2 + 3) · 4 = 20. Die Klammer ändert das Ergebnis!') +
        soTest('Welche Rechnung passt zum Text?', '', 'Multipliziere die Summe von 3 und 5 mit 2.', '(3 + 5) · 2 = 16'),
      aufgaben: ['klammer', 'ausdruck', 'klammer'] },
    { t: 'Gleichrangig: von links nach rechts', kurz: 'Nur + und − (oder nur · und :)? Dann rechnest du <b>von links nach rechts</b>: 10 − 4 + 2 = 6 + 2 = <b>8</b>.',
      html: () => lead('Stehen nur Strich-Rechnungen (oder nur Punkt-Rechnungen) da, gehst du von <b>links nach rechts</b> – wie beim Lesen.') +
        regeln(['10 − 4 + 2 = 6 + 2 = <b>8</b> (nicht 10 − 6 = 4)', '24 : 4 · 2 = 6 · 2 = <b>12</b> (nicht 24 : 8 = 3)', '20 − 5 − 3 = 15 − 3 = <b>12</b>']) +
        achtung('Plus kommt <b>nicht</b> vor Minus. Es gilt einfach: von links nach rechts.'),
      aufgaben: ['links'] },
    { t: 'Rechenregeln mit negativen Zahlen', kurz: 'Die Regeln gelten auch mit Vorzeichen: −2 · 3 + 10 = −6 + 10 = <b>4</b>. 8 − 3 · (−2) = 8 − (−6) = <b>14</b>.',
      html: () => lead('Erst die Reihenfolge (Klammer – Punkt – Strich), dann die Vorzeichenregeln.') +
        regeln(['−2 · 3 + 10 = −6 + 10 = <b>4</b>', '(−4 − 2) · 3 = (−6) · 3 = <b>−18</b>', '8 − 3 · (−2) = 8 − (−6) = 8 + 6 = <b>14</b>']) +
        trick('Schreib jeden Zwischenschritt in eine neue Zeile.'),
      aufgaben: ['negReihen', 'negReihen'] },
  ],
  karten: {
    zuerst: { t: 'Was rechnest du zuerst?', gen: () => {
      const art = zufall(['pvs', 'pvs', 'klam', 'links']), Vs = (art === 'pvs' ? PVS : art === 'klam' ? KLAM : LINKS).filter((v) => v.p);
      const V = zufall(Vs), z = V.z(), rr = V.p(z), opt = [rr, V.q(z)].concat(V.q2 ? [V.q2(z)] : []);
      const grund = art === 'pvs' ? 'Punkt vor Strich' : art === 'klam' ? 'Klammern zuerst' : 'Gleichrangig → von links nach rechts';
      return W('Was rechnest du <b>zuerst</b>? ' + B(V.a(z)), rr, [], grund + ' → zuerst <b>' + rr + '</b>.', { optionen: mischen(opt) });
    } },
    pvs: { t: 'Punkt vor Strich', gen: (b) => rechnenKarte(zufall(PVS), b, 'Punkt vor Strich', 'Berechne. Beachte die Rechenregeln.') },
    klammer: { t: 'Klammern zuerst', gen: (b) => rechnenKarte(zufall(KLAM), b, 'Klammern zuerst', 'Berechne. Beachte die Rechenregeln.') },
    links: { t: 'Von links nach rechts', gen: (b) => rechnenKarte(zufall(LINKS), b, 'Von links nach rechts', 'Berechne. Beachte die Rechenregeln.') },
    negReihen: { t: 'Rechenregeln mit Vorzeichen', gen: (b) => rechnenKarte(zufall(NEGR), b, 'Klammer – Punkt – Strich, dann die Vorzeichen', 'Berechne. Beachte die Rechenregeln.') },
    ausdruck: { t: 'Rechnung zum Text', gen: (b) => {
      const V = zufall(TEXTE), [a, bb, c] = V.z ? V.z() : [ganz(2, 9), ganz(2, 9), ganz(2, 9)], [rt, rw] = V.r(a, bb, c), f = V.f(a, bb, c).filter(([, w]) => Math.abs(w - rw) > 1e-9);
      const warum = 'Der Text sagt, was zuerst kommt: <b>' + rt + '</b> = ' + Z(rw) + '.';
      if (b <= 1 || !Number.isInteger(rw)) return W('Welche Rechnung passt? <b>' + V.t(a, bb, c) + '</b>', rt, f.map(([t]) => t), warum, { consigne: ['Welche Rechnung passt zum Text?'] });
      return T('Schreib die Rechnung auf und rechne aus: <b>' + V.t(a, bb, c) + '</b>', rw, warum, { consigne: ['Schreib die Rechnung auf und rechne aus.'] });
    } },
  },
  test: () => [['zuerst', 1], ['pvs', 1], ['pvs', 1], ['pvs', 1], ['klammer', 1], ['klammer', 1], ['links', 1], ['negReihen', 1], ['negReihen', 1], ['ausdruck', 1]],
};

// ---------- Etappe 4: Variable und Terme aufstellen ----------
const FACH = { 2: 'Doppelte', 3: 'Dreifache', 4: 'Vierfache', 5: 'Fünffache', 6: 'Sechsfache', 10: 'Zehnfache' };
const kFach = () => zufall([2, 3, 4, 5, 6, 10]);
const quot = (v, n) => [v + ' : ' + n, v + ':' + n, v + '/' + n, v + ' / ' + n, v + ' ÷ ' + n, v + '÷' + n];
const E4 = {
  id: 'variable', t: 'Variable und Terme aufstellen', sy: '🔤', farbe: '#b48cff', ex: 'Teil 4', punkte: 9,
  imTest: [['Schreib als Term.'], ['Was bedeutet der Term?']],
  regeln: [
    { t: 'Die Variable: ein Buchstabe für eine Zahl', kurz: 'Eine <b>Variable</b> (x, a, y …) steht für eine Zahl. <b>4x = 4 · x</b>. Ein x allein ist <b>1 · x</b>. Ein <b>Term</b> ist eine Rechnung mit Buchstaben.',
      html: () => lead('Wenn wir eine Zahl noch nicht kennen, schreiben wir einen <b>Buchstaben</b>. Er heißt <b>Variable</b>.') +
        regeln(['<b>4x</b> heißt 4 · x – zwischen Zahl und Buchstabe steht ein unsichtbares Mal.', '<b>x</b> heißt 1 · x. Und x + x + x = <b>3x</b>.', '<b>4x + 2</b> ist ein Term. Für x = 5: 4 · 5 + 2 = 22.']) +
        achtung('4x für x = 5 ist <b>nicht 45</b>, sondern 4 · 5 = 20.') +
        soTest('Schreib kürzer.', '', '3 · x', '3x'),
      aufgaben: ['bedeutung', 'bedeutung'] },
    { t: 'Signalwörter: Summe, Differenz, Produkt, Quotient', kurz: '<b>Summe</b> → + · <b>Differenz</b> → − · <b>Produkt</b> → · · <b>Quotient</b> → : · <b>das Doppelte</b> → 2 · … · <b>die Hälfte</b> → … : 2',
      html: () => lead('Bestimmte Wörter sagen dir, welches Rechenzeichen du brauchst.') +
        tabelle(['Wort', 'Zeichen', 'Beispiel'], [['Summe von x und 4', '+', 'x + 4'], ['Differenz von x und 4', '−', 'x − 4'], ['Produkt von 4 und x', '·', '4x'], ['Quotient von x und 4', ':', 'x : 4'], ['das Doppelte von x', '2 ·', '2x'], ['um 5 mehr als y', '+', 'y + 5'], ['um 5 weniger als y', '−', 'y − 5']]) +
        achtung('Bei Differenz und Quotient zählt die <b>Reihenfolge</b>: Differenz von 10 und b = <b>10 − b</b> (nicht b − 10).'),
      aufgaben: ['signal', 'signal'] },
    { t: 'Mehrere Schritte: vom Satz zum Term', kurz: 'Übersetze Stück für Stück: „das Doppelte von x, plus 5“ → <b>2x + 5</b>. „Ich denke mir x, nehme es mal 3, ziehe 4 ab“ → <b>3x − 4</b>.',
      html: () => lead('Lies den Satz in Stücken und schreib jedes Stück als Rechnung.') +
        regeln(['das Doppelte von x → 2x · plus 5 → + 5 · zusammen: <b>2x + 5</b>', 'um 3 mehr als das Fünffache von y → <b>5y + 3</b>', 'ich denke mir eine Zahl x, verdopple sie und ziehe 4 ab → <b>2x − 4</b>']) +
        achtung('2x + 5 ist nicht dasselbe wie 2 · (x + 5). Bei der Klammer wird auch die 5 verdoppelt.') +
        soTest('Schreib als Term.', '', 'das Dreifache von a, vermindert um 7', '3a − 7'),
      aufgaben: ['aufstellen', 'zumSatz', 'aufstellen'] },
    { t: 'Terme im Alltag', kurz: 'Ein Heft kostet p €. 3 Hefte und ein Lineal für 2 € → <b>3p + 2</b>. Mia ist x Jahre alt, ihr Bruder 4 Jahre älter → <b>x + 4</b>.',
      html: () => lead('Mit Termen beschreibst du Preise, Alter oder Längen, auch wenn du eine Zahl noch nicht kennst.') +
        regeln(['Eine Kinokarte kostet k €. 4 Karten und Popcorn für 6 € → <b>4k + 6</b>', 'Ein Taxi: 3 € Grundgebühr und 2 € pro km, x km → <b>2x + 3</b>', 'Rechteck mit den Seiten a und 5: Umfang → <b>2a + 10</b>']) +
        trick('Frag dich: Was ändert sich (Variable), was bleibt fest (Zahl)?'),
      aufgaben: ['alltagTerm'] },
  ],
  karten: {
    bedeutung: { t: 'Was bedeutet 4x?', gen: (b) => {
      const v = zufall(VAR), k = ganz(2, 9), art = zufall(['mal', 'mal', 'eins', 'kurz', 'wert']);
      if (art === 'wert') {
        const x = ganz(2, 9), r = k * x, frage = 'Was ist <b>' + k + v + '</b> für ' + v + ' = ' + x + '?', warum = k + v + ' heißt ' + k + ' · ' + v + ' → ' + k + ' · ' + x + ' = <b>' + r + '</b>. (Nicht ' + k + '' + x + '!)';
        if (b === 0) return W(frage, r, FZ(r, [k * 10 + x, k + x, r + k]), warum);
        return T(frage, r, warum, { consigne: ['Setze ein.'] });
      }
      if (art === 'eins') return W('Was bedeutet <b>' + v + '</b> allein?', '1 · ' + v, ['0 · ' + v, '10 · ' + v, v + ' · ' + v], 'Ein Buchstabe allein heißt <b>1 · ' + v + '</b>. Darum ist ' + v + ' + ' + v + ' = 2' + v + '.');
      if (art === 'kurz') {
        const n = ganz(2, 5), summe = Array(n).fill(v).join(' + ');
        if (b <= 1) return W('Schreib kürzer: <b>' + summe + '</b>', n + v, [v + n, n + ' + ' + v, String(n)], n + '-mal ' + v + ' → <b>' + n + v + '</b>.');
        return TTL('Schreib kürzer: <b>' + summe + '</b>', [n + v, n + ' ' + v, n + '·' + v, n + '*' + v], n + '-mal ' + v + ' → <b>' + n + v + '</b>.', { consigne: ['Schreib kürzer.'] });
      }
      return W('Was bedeutet <b>' + k + v + '</b>?', k + ' · ' + v, [k + ' + ' + v, v + ' − ' + k, v + ' : ' + k], 'Zwischen Zahl und Buchstabe steht ein unsichtbares Mal: <b>' + k + v + ' = ' + k + ' · ' + v + '</b>.');
    } },
    signal: { t: 'Signalwörter', gen: (b) => {
      const v = zufall(VAR), n = ganz(2, 12), k = kFach(), art = zufall(['sum', 'diff', 'diff2', 'prod', 'quot', 'fach', 'halb', 'mehr', 'weniger']);
      const P = {
        sum: ['die Summe von ' + v + ' und ' + n, [[1, v], [n, '']], [v + ' − ' + n, n + v, v + ' : ' + n], 'Summe → plus'],
        diff: ['die Differenz von ' + v + ' und ' + n, [[1, v], [-n, '']], [n + ' − ' + v, v + ' + ' + n, n + v], 'Differenz → minus, ' + v + ' zuerst'],
        diff2: ['die Differenz von ' + n + ' und ' + v, [[n, ''], [-1, v]], [v + ' − ' + n, n + ' + ' + v, n + v], 'Differenz → minus, ' + n + ' zuerst'],
        prod: ['das Produkt von ' + n + ' und ' + v, [[n, v]], [n + ' + ' + v, v + ' : ' + n, v + ' − ' + n], 'Produkt → mal'],
        quot: ['der Quotient von ' + v + ' und ' + n, null, [n + ' : ' + v, n + v, v + ' − ' + n], 'Quotient → geteilt, ' + v + ' zuerst'],
        fach: ['das ' + FACH[k] + ' von ' + v, [[k, v]], [v + ' + ' + k, v + ' : ' + k, k + ' + ' + v], 'das ' + FACH[k] + ' → ' + k + ' mal'],
        halb: ['die Hälfte von ' + v, null, ['2' + v, v + ' − 2', '2 : ' + v], 'die Hälfte → geteilt durch 2'],
        mehr: ['um ' + n + ' mehr als ' + v, [[1, v], [n, '']], [v + ' − ' + n, n + v, n + ' − ' + v], 'mehr als → plus'],
        weniger: ['um ' + n + ' weniger als ' + v, [[1, v], [-n, '']], [n + ' − ' + v, v + ' + ' + n, v + ' : ' + n], 'weniger als → minus, ' + v + ' zuerst'],
      }[art];
      const liste = art === 'quot' ? quot(v, n) : art === 'halb' ? [...quot(v, 2), '0,5' + v, '0,5·' + v] : null, richtig = liste ? liste[0].replace(/-/g, '−') : term(P[1]);
      const frage = 'Schreib als Term: <b>' + P[0] + '</b>', warum = P[3] + ' → <b>' + richtig + '</b>.';
      if (b <= 1) return W(frage, richtig, P[2], warum, { consigne: ['Schreib als Term.'] });
      return liste ? TTL(frage, liste, warum, { consigne: ['Schreib als Term.'] }) : TT(frage, P[1], warum, { consigne: ['Schreib als Term.'] });
    } },
    aufstellen: { t: 'Vom Satz zum Term', gen: (b) => {
      const v = zufall(VAR), k = kFach(); let n; do n = ganz(1, 12); while (n === k);
      const art = zufall(['plus', 'minus', 'mehr', 'weniger', 'denkMinus', 'denkPlus']);
      const S = {
        plus: ['das ' + FACH[k] + ' von ' + v + ', plus ' + n, n], minus: ['das ' + FACH[k] + ' von ' + v + ', vermindert um ' + n, -n], mehr: ['um ' + n + ' mehr als das ' + FACH[k] + ' von ' + v, n],
        weniger: [n + ' weniger als das ' + FACH[k] + ' von ' + v, -n], denkMinus: ['Ich denke mir eine Zahl ' + v + ', nehme sie mal ' + k + ' und ziehe ' + n + ' ab.', -n], denkPlus: ['Ich denke mir eine Zahl ' + v + ', nehme sie mal ' + k + ' und addiere ' + n + '.', n],
      }[art];
      const gl = [[k, v], [S[1], '']], richtig = term(gl), frage = 'Schreib als Term: <b>' + S[0] + '</b>';
      const falsch = [term([[n, v], [S[1] < 0 ? -k : k, '']]), term([[k, v], [-S[1], '']]), k + ' · (' + term([[1, v], [S[1], '']]) + ')', term([[1, v], [k + S[1], '']])];
      const warum = (k === 2 ? 'Das Doppelte' : 'Mal ' + k) + ' → ' + k + v + ', ' + (S[1] > 0 ? 'plus' : 'minus') + ' ' + n + ' → <b>' + richtig + '</b>.';
      if (b <= 1) return W(frage, richtig, falsch, warum, { consigne: ['Schreib als Term.'] });
      return TT(frage, gl, warum, { consigne: ['Schreib als Term.'] });
    } },
    alltagTerm: { t: 'Terme im Alltag', gen: (b) => {
      const k = ganz(2, 6), n = ganz(2, 15), art = zufall(['hefte', 'aelter', 'juenger', 'kino', 'murmeln', 'taxi', 'rechteck', 'sparen']);
      const A = {
        hefte: ['Ein Heft kostet <b>p €</b>. Du kaufst <b>' + k + ' Hefte</b> und ein Lineal für <b>' + n + ' €</b>. Was kostet alles zusammen?', [[k, 'p'], [n, '']], [term([[n, 'p'], [k, '']]), term([[1, 'p'], [k + n, '']]), k + ' · (p + ' + n + ')'], k + ' Hefte kosten ' + k + ' · p = ' + k + 'p, das Lineal kommt dazu: + ' + n],
        aelter: ['Mia ist <b>x Jahre</b> alt. Ihr Bruder ist <b>' + n + ' Jahre älter</b>. Wie alt ist der Bruder?', [[1, 'x'], [n, '']], [term([[1, 'x'], [-n, '']]), n + 'x', n + ' − x'], 'älter → mehr Jahre → plus ' + n],
        juenger: ['Ben ist <b>x Jahre</b> alt. Seine Schwester ist <b>' + Math.min(n, 9) + ' Jahre jünger</b>. Wie alt ist die Schwester?', [[1, 'x'], [-Math.min(n, 9), '']], [term([[1, 'x'], [Math.min(n, 9), '']]), Math.min(n, 9) + ' − x', Math.min(n, 9) + 'x'], 'jünger → weniger Jahre → minus ' + Math.min(n, 9)],
        kino: ['Eine Kinokarte kostet <b>k €</b>. <b>' + k + ' Freunde</b> gehen ins Kino und kaufen zusammen Popcorn für <b>' + n + ' €</b>. Was zahlen sie zusammen?', [[k, 'k'], [n, '']], [term([[n, 'k'], [k, '']]), k + ' · (k + ' + n + ')', term([[1, 'k'], [k + n, '']])], k + ' Karten kosten ' + k + ' · k = ' + k + 'k, das Popcorn kommt dazu: + ' + n],
        murmeln: ['Sam hat <b>' + (n + 20) + ' Murmeln</b>. Er verschenkt <b>x Murmeln</b>. Wie viele Murmeln hat er noch?', [[n + 20, ''], [-1, 'x']], [term([[1, 'x'], [-(n + 20), '']]), term([[1, 'x'], [n + 20, '']]), (n + 20) + 'x'], 'Er hat ' + (n + 20) + ' und gibt x weg: die ' + (n + 20) + ' steht zuerst, dann minus x'],
        taxi: ['Ein Taxi kostet <b>' + n + ' €</b> Grundgebühr und <b>' + k + ' €</b> pro Kilometer. Die Fahrt ist <b>x km</b> lang. Wie teuer ist sie?', [[k, 'x'], [n, '']], [term([[n, 'x'], [k, '']]), k + ' · (x + ' + n + ')', term([[1, 'x'], [k + n, '']])], 'x km kosten ' + k + ' · x = ' + k + 'x, die Grundgebühr kommt einmal dazu: + ' + n],
        rechteck: ['Ein Rechteck ist <b>a cm</b> lang und <b>' + n + ' cm</b> breit. Wie lang ist der Umfang?', [[2, 'a'], [2 * n, '']], [term([[1, 'a'], [n, '']]), term([[n, 'a']]), term([[2, 'a'], [n, '']])], 'Umfang = 2 · Länge + 2 · Breite = 2 · a + 2 · ' + n],
        sparen: ['Lina hat schon <b>' + n + ' €</b> gespart. Jede Woche legt sie <b>' + k + ' €</b> dazu. Wie viel Geld hat sie nach <b>w Wochen</b>?', [[k, 'w'], [n, '']], [term([[n, 'w'], [k, '']]), term([[1, 'w'], [k + n, '']]), k + ' · (w + ' + n + ')'], 'In w Wochen legt sie ' + k + ' · w = ' + k + 'w dazu, die ' + n + ' € hat sie schon'],
      }[art];
      const richtig = term(A[1]), warum = A[3] + ' → <b>' + richtig + '</b>.';
      if (b <= 1) return W(A[0], richtig, A[2], warum, { consigne: ['Schreib als Term.'] });
      return TT(A[0] + ' Schreib einen Term.', A[1], warum, { consigne: ['Schreib als Term.'] });
    } },
    zumSatz: { t: 'Vom Term zum Satz', gen: () => {
      const v = zufall(VAR), k = kFach(); let n; do n = ganz(1, 12); while (n === k);
      const plus = Math.random() < 0.5, t = term([[k, v], [plus ? n : -n, '']]);
      const richtig = 'das ' + FACH[k] + ' von ' + v + ', ' + (plus ? 'plus ' : 'minus ') + n;
      const falsch = ['die Summe von ' + k + ' und ' + v + ', ' + (plus ? 'plus ' : 'minus ') + n, 'das ' + FACH[k] + ' der ' + (plus ? 'Summe' : 'Differenz') + ' von ' + v + ' und ' + n, 'die Differenz von ' + n + ' und dem ' + FACH[k] + 'n von ' + v];
      return W('Welcher Satz passt zum Term <b>' + t + '</b>?', richtig, plus ? falsch.slice(0, 2).concat(['das ' + FACH[k] + ' von ' + v + ', minus ' + n]) : falsch, k + v + ' = ' + k + ' · ' + v + ' = das ' + FACH[k] + ' von ' + v + '. Dann ' + (plus ? '+ ' : '− ') + n + ' → <b>' + richtig + '</b>.');
    } },
  },
  test: () => [['bedeutung', 1], ['signal', 1], ['signal', 1], ['aufstellen', 1], ['aufstellen', 1], ['aufstellen', 1], ['alltagTerm', 1], ['alltagTerm', 1], ['zumSatz', 1]],
};

// ---------- Etappe 5: Terme berechnen – Einsetzen ----------
const NAMEN = ['A', 'B', 'T'];
const E5 = {
  id: 'einsetzen', t: 'Terme berechnen: Einsetzen', sy: '🔢', farbe: '#ff9f6b', ex: 'Teil 5', punkte: 9,
  imTest: [['Berechne den Wert des Terms.'], ['Ergänze die Wertetabelle.']],
  regeln: [
    { t: 'Einsetzen: x durch die Zahl ersetzen', kurz: 'Jedes x durch die Zahl ersetzen, dann rechnen. A(x) = 4x + 2 → A(5) = 4 · 5 + 2 = <b>22</b>.',
      html: () => lead('<b>A(5)</b> heißt: Setze für x die Zahl 5 ein. Aus dem unsichtbaren Mal wird ein sichtbares.') +
        regeln(['A(x) = 4x + 2', 'A(5) = 4 · 5 + 2 = 20 + 2 = <b>22</b>', 'A(0) = 4 · 0 + 2 = 0 + 2 = <b>2</b>']) +
        achtung('4x mit x = 5 ist <b>4 · 5 = 20</b> – nicht 45!') +
        soTest('Berechne den Wert des Terms.', '', 'A(x) = 5x − 3. Berechne A(2).', '5 · 2 − 3 = 7'),
      aufgaben: ['einsetzen', 'einsetzen'] },
    { t: 'Dann Punkt vor Strich', kurz: 'Nach dem Einsetzen gelten die Rechenregeln: Klammer – Punkt – Strich. 2 · (x + 3) für x = 4: 2 · 7 = <b>14</b>.',
      html: () => lead('Nach dem Einsetzen rechnest du wie immer: <b>Klammer – Punkt – Strich</b>.') +
        regeln(['3x + 2 für x = 4: 3 · 4 + 2 = 12 + 2 = <b>14</b>', '2 · (x + 3) für x = 4: 2 · (4 + 3) = 2 · 7 = <b>14</b>', 'T = 2a + 3b für a = 4 und b = 1: 2 · 4 + 3 · 1 = 8 + 3 = <b>11</b>']) +
        trick('Bei zwei Buchstaben: jeden Buchstaben durch seine eigene Zahl ersetzen.'),
      aufgaben: ['klammerEins', 'zweiVar'] },
    { t: 'Negative Zahlen in Klammern einsetzen', kurz: 'Negative Zahlen setzt du <b>in Klammern</b> ein: A(−5) = 4 · (−5) + 2 = −20 + 2 = <b>−18</b>.',
      html: () => lead('Mit Klammern behältst du das Vorzeichen im Blick.') +
        regeln(['A(x) = 4x + 2 → A(−5) = 4 · <b>(−5)</b> + 2 = −20 + 2 = <b>−18</b>', 'B(x) = 3x − 4 → B(−2) = 3 · (−2) − 4 = −6 − 4 = <b>−10</b>', 'C(x) = 10 − 2x → C(−3) = 10 − 2 · (−3) = 10 + 6 = <b>16</b>']) +
        achtung('Ohne Klammer passiert schnell ein Fehler: 4 · −5 … Schreib immer 4 · (−5).') +
        soTest('Berechne den Wert des Terms.', '', 'A(x) = 4x + 2. Berechne A(−5).', '−18'),
      aufgaben: ['einsetzenNeg', 'einsetzenNeg'] },
    { t: 'Die Wertetabelle', kurz: 'In einer <b>Wertetabelle</b> setzt du nacheinander mehrere Zahlen ein: x = −2, −1, 0, 1, 2 …',
      html: () => lead('Eine Wertetabelle zeigt für viele x-Werte das Ergebnis des Terms.') +
        tabelle(['x', '−2', '−1', '0', '1', '2'], [['3x − 1', '−7', '−4', '−1', '2', '5']]) +
        regeln(['x = −2: 3 · (−2) − 1 = −6 − 1 = <b>−7</b>', 'x = 2: 3 · 2 − 1 = 6 − 1 = <b>5</b>', 'Probieren: Für welches x ist 3x − 1 = 5? → <b>x = 2</b>']) +
        trick('Schau, wie sich die Werte ändern: Bei 3x − 1 kommt immer 3 dazu.'),
      aufgaben: ['wertetabelle', 'welchesX'] },
  ],
  karten: {
    einsetzen: { t: 'Einsetzen', gen: (b) => {
      const N = zufall(NAMEN), k = ganz(2, 9), n = pm(1, 12), x = ganz(2, 9), r = k * x + n, t = term([[k, 'x'], [n, '']]);
      const frage = N + '(x) = <b>' + t + '</b>. Berechne <b>' + N + '(' + x + ')</b>.', warum = N + '(' + x + ') = ' + k + ' · ' + x + (n < 0 ? ' − ' : ' + ') + Math.abs(n) + ' = ' + k * x + (n < 0 ? ' − ' : ' + ') + Math.abs(n) + ' = <b>' + Z(r) + '</b>.';
      if (b === 0) return W(frage, Z(r), FZ(r, [k * 10 + x + n, k + x + n, k * (x + n), r + k]), warum);
      return T(frage, r, warum, { consigne: ['Berechne den Wert des Terms.'] });
    } },
    einsetzenNeg: { t: 'Negative Zahl einsetzen', gen: (b) => {
      const N = zufall(NAMEN), k = ganz(2, 6), n = pm(1, 12), x = -ganz(1, 8), vorn = Math.random() < 0.3;
      const t = vorn ? term([[n, ''], [-k, 'x']]) : term([[k, 'x'], [n, '']]), r = vorn ? n - k * x : k * x + n;
      const schritt = vorn ? Z(n) + ' − ' + k + ' · (' + Z(x) + ') = ' + Z(n) + ' + ' + Math.abs(k * x) : k + ' · (' + Z(x) + ')' + (n < 0 ? ' − ' : ' + ') + Math.abs(n) + ' = ' + Z(k * x) + (n < 0 ? ' − ' : ' + ') + Math.abs(n);
      const frage = N + '(x) = <b>' + t + '</b>. Berechne <b>' + N + '(' + Z(x) + ')</b>.', warum = N + '(' + Z(x) + ') = ' + schritt + ' = <b>' + Z(r) + '</b>.';
      if (b === 0) return W(frage, Z(r), FZ(r, vorn ? [n + k * x, -r, n - k * Math.abs(x) * 10] : [-k * x + n, -r, k * x - n]), warum);
      return T(frage, r, warum, { consigne: ['Berechne den Wert des Terms.'] });
    } },
    zweiVar: { t: 'Zwei Variablen', gen: (b) => {
      const p = ganz(2, 6), q = ganz(2, 6), a = ganz(1, 9), c = pm(1, 6), minus = Math.random() < 0.4, r = minus ? p * a - q * c : p * a + q * c;
      const t = term([[p, 'a'], [minus ? -q : q, 'b']]), frage = 'T = <b>' + t + '</b>. Berechne T für <b>a = ' + a + '</b> und <b>b = ' + Z(c) + '</b>.';
      const warum = 'T = ' + p + ' · ' + a + (minus ? ' − ' : ' + ') + q + ' · ' + KL(c) + ' = ' + p * a + (minus ? ' − ' : ' + ') + KL(q * c) + ' = <b>' + Z(r) + '</b>.';
      if (b === 0) return W(frage, Z(r), FZ(r, [minus ? p * a + q * c : p * a - q * c, p * c + q * a * (minus ? -1 : 1), p + a + q + c]), warum);
      return T(frage, r, warum, { consigne: ['Berechne den Wert des Terms.'] });
    } },
    wertetabelle: { t: 'Wertetabelle', gen: (b) => {
      const k = pm(1, 4), n = pm(1, 6), xs = [-2, -1, 0, 1, 2, 3], f = (x) => k * x + n, i = zufall([0, 1, 3, 4, 5]), t = term([[k, 'x'], [n, '']]);
      const bild = tabelle(['x', ...xs.map(Z)], [[t, ...xs.map((x, j) => (j === i ? '<b>?</b>' : Z(f(x))))]]), x = xs[i], r = f(x);
      const warum = 'x = ' + Z(x) + ': ' + (Math.abs(k) === 1 ? (k < 0 ? '−' : '') + KL(x) : Z(k) + ' · ' + KL(x)) + (n < 0 ? ' − ' : ' + ') + Math.abs(n) + ' = ' + Z(k * x) + (n < 0 ? ' − ' : ' + ') + Math.abs(n) + ' = <b>' + Z(r) + '</b>.';
      const frage = 'Welche Zahl gehört in der Wertetabelle zum <b>?</b>';
      if (b === 0) return W(frage, Z(r), FZ(r, [-k * x + n, f(x + 1), f(x - 1), k * x - n]), warum, { bild });
      return T(frage, r, warum, { bild, consigne: ['Ergänze die Wertetabelle.'] });
    } },
    welchesX: { t: 'Welches x passt?', gen: (b) => {
      const k = ganz(2, 6), n = pm(1, 12), x = pm(1, 6), w = k * x + n, t = term([[k, 'x'], [n, '']]);
      const frage = 'Für welches x ist <b>' + t + ' = ' + Z(w) + '</b>?', warum = 'Probe mit x = ' + Z(x) + ': ' + k + ' · ' + KL(x) + (n < 0 ? ' − ' : ' + ') + Math.abs(n) + ' = ' + Z(w) + ' ✓ → <b>x = ' + Z(x) + '</b>.';
      if (b <= 1) return W(frage, 'x = ' + Z(x), FZ(x, [-x, x + 1, x - 1, w - n].filter((v) => v !== 0)).map((s) => 'x = ' + s), warum);
      return T(frage + ' Probiere.', x, warum, { vor: 'x =', consigne: ['Für welches x stimmt es? Probiere.'] });
    } },
    klammerEins: { t: 'Einsetzen mit Klammer', gen: (b) => {
      const k = ganz(2, 6), n = pm(1, 9), x = pm(1, 9), r = k * (x + n), t = k + ' · (' + term([[1, 'x'], [n, '']]) + ')';
      const frage = 'A(x) = <b>' + t + '</b>. Berechne <b>A(' + Z(x) + ')</b>.', warum = 'A(' + Z(x) + ') = ' + k + ' · (' + Z(x) + (n < 0 ? ' − ' : ' + ') + Math.abs(n) + ') = ' + k + ' · ' + KL(x + n) + ' = <b>' + Z(r) + '</b>. Zuerst die Klammer!';
      if (b === 0) return W(frage, Z(r), FZ(r, [k * x + n, k * x - n, -r]), warum);
      return T(frage, r, warum, { consigne: ['Berechne den Wert des Terms.'] });
    } },
  },
  test: () => [['einsetzen', 1], ['einsetzen', 1], ['einsetzenNeg', 1], ['einsetzenNeg', 1], ['zweiVar', 1], ['wertetabelle', 1], ['wertetabelle', 1], ['welchesX', 1], ['klammerEins', 1]],
};

// ---------- Etappe 6: Terme zusammenfassen und Klammern auflösen ----------
const klam = (gl) => '(' + term(gl) + ')';
const E6 = {
  id: 'zusammenfassen', t: 'Zusammenfassen und Klammern auflösen', sy: '🧩', farbe: '#ff8ac6', ex: 'Teil 6', punkte: 10,
  imTest: [['Fasse zusammen.'], ['Löse die Klammern auf und fasse zusammen.']],
  regeln: [
    { t: 'Nur Gleichartiges zusammenfassen', kurz: '<b>x zu x, Zahlen zu Zahlen.</b> 2x + 3x = <b>5x</b>. Aber 2x + 3 bleibt 2x + 3 – das kannst du nicht zusammenfassen.',
      html: () => lead('Glieder mit dem <b>gleichen Buchstaben</b> gehören zusammen. Reine Zahlen gehören zusammen. „Äpfel zu Äpfeln, Birnen zu Birnen.“') +
        regeln(['2x + 3x = <b>5x</b> (2 Äpfel + 3 Äpfel)', '5a − 2a = <b>3a</b> · x + x + x = <b>3x</b> · 4b − b = <b>3b</b>', '2x + 3 bleibt <b>2x + 3</b> · 3x + 2y bleibt <b>3x + 2y</b>']) +
        achtung('2x + 3x ist nicht 5x² und nicht 6x. Du zählst nur: 2 x und 3 x sind 5 x.') +
        soTest('Fasse zusammen.', '', '7y − 9y', '−2y'),
      aufgaben: ['gleichartig', 'einfach'] },
    { t: 'Jedes Glied nimmt sein Vorzeichen mit', kurz: 'Das Zeichen <b>vor</b> einem Glied gehört zu ihm. x + 4 − 5x + 6: x-Glieder x − 5x = −4x, Zahlen 4 + 6 = 10 → <b>−4x + 10</b>.',
      html: () => lead('Sortiere erst: alle x-Glieder (mit ihrem Vorzeichen) und alle Zahlen (mit ihrem Vorzeichen).') +
        regeln(['3a + 5 + 2a − 1 → a-Glieder: 3a + 2a = 5a · Zahlen: 5 − 1 = 4 → <b>5a + 4</b>', 'x + 4 − 5x + 6 → x − 5x = −4x · 4 + 6 = 10 → <b>−4x + 10</b>', '7x − 3 − 2x → 7x − 2x = 5x · Zahlen: −3 → <b>5x − 3</b>']) +
        trick('Unterstreiche die x-Glieder mit einer Farbe und die Zahlen mit einer anderen.') +
        soTest('Fasse zusammen.', '', '4x − 2 − 6x + 9', '−2x + 7'),
      aufgaben: ['reduzieren', 'reduzieren'] },
    { t: 'Plus vor der Klammer: einfach weglassen', kurz: 'Steht ein <b>+</b> vor der Klammer, lässt du die Klammer weg. Alles drinnen bleibt gleich. 3 + (x + 2) = 3 + x + 2 = <b>x + 5</b>.',
      html: () => lead('Ein Plus vor der Klammer ändert nichts. Du lässt die Klammer weg und fasst danach zusammen.') +
        regeln(['2x + (−3x + 5) − 2 = 2x − 3x + 5 − 2 = <b>−x + 3</b>', 'a + (a − 2) = a + a − 2 = <b>2a − 2</b>']) +
        soTest('Löse die Klammer auf und fasse zusammen.', '', '3 + (x + 2)', 'x + 5'),
      aufgaben: ['plusKlammer', 'klammerSchritt'] },
    { t: 'Minus vor der Klammer: alle Vorzeichen drehen', kurz: 'Steht ein <b>−</b> vor der Klammer: Klammer weg und <b>jedes</b> Vorzeichen drinnen umdrehen. 2x − (−3x + 5) − 2 = 2x + 3x − 5 − 2 = <b>5x − 7</b>.',
      html: () => lead('Ein Minus vor der Klammer dreht <b>alle</b> Vorzeichen in der Klammer um: aus + wird −, aus − wird +.') +
        regeln(['5 − (x + 1) = 5 − x − 1 = <b>4 − x</b>', '4a − (2a − 3) = 4a − 2a + 3 = <b>2a + 3</b>', '2x − (−3x + 5) − 2 = 2x + 3x − 5 − 2 = <b>5x − 7</b>']) +
        achtung('<b>Alle</b> Vorzeichen drehen – nicht nur das erste! 4a − (2a − 3) ist nicht 4a − 2a − 3.') +
        soTest('Löse die Klammer auf und fasse zusammen.', '', '(3x − 2) − (x − 5)', '3x − 2 − x + 5 = 2x + 3'),
      aufgaben: ['minusKlammer', 'klammerSchritt', 'minusKlammer'] },
  ],
  karten: {
    gleichartig: { t: 'Was passt zusammen?', gen: (b) => {
      const v = zufall(['x', 'a', 'y']), w = v === 'x' ? 'y' : 'x', k = ganz(2, 9), ziel = k + v;
      if (b <= 1) {
        const r = term([[pm(1, 9), v]]);
        return W('Welches Glied kannst du mit <b>' + ziel + '</b> zusammenfassen?', r, [String(k), k + w, String(ganz(2, 9)), term([[ganz(2, 9), w]])], 'Nur Glieder mit dem gleichen Buchstaben <b>' + v + '</b> passen zusammen → <b>' + r + '</b>.');
      }
      const ja = [...new Set([term([[pm(1, 9), v]]), term([[pm(1, 9), v]]), v])].slice(0, ganz(2, 3)), nein = [...new Set([String(k), term([[ganz(2, 9), w]]), String(pm(1, 9)).replace('-', '−'), term([[pm(2, 9), w]]), String(ganz(10, 20))])].filter((x) => !ja.includes(x)).slice(0, 6 - ja.length);
      return { typ: 'wahl', mehrfach: true, frage: 'Tipp <b>alle</b> Glieder an, die du mit <b>' + ziel + '</b> zusammenfassen kannst.', optionen: mischen([...ja, ...nein]), richtig: ja, warum: 'Gleicher Buchstabe ' + v + ': <b>' + ja.join(', ') + '</b>. Zahlen und andere Buchstaben passen nicht.', consigne: ['Fasse zusammen.'] };
    } },
    einfach: { t: 'Gleiche Glieder zusammenfassen', gen: (b) => {
      const v = zufall(VAR), art = zufall(['plus', 'minus', 'drei', 'eins']);
      let gl, k;
      if (art === 'drei') { k = 3; gl = [[1, v], [1, v], [1, v]]; } else if (art === 'eins') { const a = ganz(3, 9); gl = [[a, v], [-1, v]]; k = a - 1; } else { let a, c; do { a = ganz(1, 9); c = ganz(1, 9); k = art === 'plus' ? a + c : a - c; } while (k === 0 || a === 1 && c === 1); gl = [[a, v], [art === 'plus' ? c : -c, v]]; }
      const aus = term(gl), r = term([[k, v]]), frage = 'Fasse zusammen: <b>' + aus + '</b>';
      const ks = gl.map(([x]) => x), warum = 'Gleicher Buchstabe: ' + ks.map((x, i) => (i ? (x < 0 ? ' − ' : ' + ') + Math.abs(x) : Z(x))).join('') + ' = ' + Z(k) + ' → <b>' + r + '</b>.';
      if (b === 0) return W(frage, r, [term([[ks.reduce((s, x) => s + Math.abs(x), 0), v]]), Z(k), term([[ks.reduce((s, x) => s * x, 1), v]]), term([[-k, v]])], warum);
      return TT(frage, [[k, v]], warum, { consigne: ['Fasse zusammen.'] });
    } },
    reduzieren: { t: 'Zusammenfassen mit Zahlen', gen: (b) => {
      const v = zufall(VAR); let a, c, n, m; do { a = pm(1, 9); c = pm(1, 9); n = pm(1, 9); m = pm(1, 9); } while (a + c === 0 || n + m === 0 || (a === 1 && c === 1));
      const ord = zufall([[[a, v], [n, ''], [c, v], [m, '']], [[n, ''], [a, v], [m, ''], [c, v]], [[a, v], [n, ''], [m, ''], [c, v]]]);
      const aus = term(ord), erg = [[a + c, v], [n + m, '']], r = term(erg), frage = 'Fasse zusammen: <b>' + aus + '</b>';
      const warum = v + '-Glieder: ' + term([[a, v], [c, v]]) + ' = ' + term([[a + c, v]]) + '. Zahlen: ' + term([[n, ''], [m, '']]) + ' = ' + Z(n + m) + '. → <b>' + r + '</b>.';
      if (b === 0) return W(frage, r, [term([[a + c, v], [n - m, '']]), term([[a - c, v], [n + m, '']]), term([[a + c + n + m, v]]), term([[-(a + c), v], [n + m, '']])], warum);
      return TT(frage, erg, warum, { consigne: ['Fasse zusammen.'] });
    } },
    plusKlammer: { t: '+ vor der Klammer', gen: (b) => {
      const v = zufall(VAR), zahlVorn = Math.random() < 0.3; let p, r, s, t;
      do { p = pm(1, 6); r = pm(1, 6); s = pm(1, 9); t = zahlVorn ? pm(2, 9) : Math.random() < 0.5 ? pm(1, 9) : 0; } while ((!zahlVorn && p + r === 0) || s + t === 0);
      const innen = Math.random() < 0.7 ? [[r, v], [s, '']] : [[s, ''], [r, v]], vorn = zahlVorn ? [t, ''] : [p, v], hinten = !zahlVorn && t ? [[t, '']] : [];
      const erg = zahlVorn ? [[r, v], [t + s, '']] : [[p + r, v], [s + t, '']], rt = term(erg);
      const text = term([vorn]) + ' + ' + klam(innen) + (hinten.length ? glied(t, '', false) : ''), weg = term([vorn, ...innen, ...hinten]);
      const warum = 'Plus vor der Klammer → Klammer weglassen: ' + weg + '. Zusammenfassen → <b>' + rt + '</b>.';
      const frage = 'Löse die Klammer auf und fasse zusammen: <b>' + text + '</b>';
      if (b === 0) return W(frage, rt, [term(zahlVorn ? [[-r, v], [t - s, '']] : [[p - r, v], [t - s, '']]), term(zahlVorn ? [[r, v], [t - s, '']] : [[p + r, v], [t - s, '']]), term([[(zahlVorn ? 0 : p) + r + s + t, v]])], warum);
      return TT(frage, erg, warum, { consigne: ['Löse die Klammer auf und fasse zusammen.'] });
    } },
    minusKlammer: { t: '− vor der Klammer', gen: (b) => {
      const v = zufall(VAR), zwei = Math.random() < 0.3; let p, n0, r, s, t; do { p = pm(1, 7); n0 = zwei ? pm(1, 9) : 0; r = pm(1, 6); s = pm(1, 9); t = zwei ? 0 : Math.random() < 0.6 ? pm(1, 9) : 0; } while (p - r === 0 || n0 + t - s === 0);
      const vorn = zwei ? klam([[p, v], [n0, '']]) : term([[p, v]]), innen = [[r, v], [s, '']];
      const text = vorn + ' − ' + klam(innen) + (t ? glied(t, '', false) : ''), erg = [[p - r, v], [n0 + t - s, '']];
      const weg = term([[p, v], [n0, ''], [-r, v], [-s, ''], [t, '']]), rt = term(erg);
      const warum = 'Minus vor der Klammer → alle Vorzeichen drinnen drehen: ' + weg + '. ' + v + '-Glieder: ' + term([[p - r, v]]) + ', Zahlen: ' + Z(n0 + t - s) + ' → <b>' + rt + '</b>.';
      const frage = 'Löse die Klammer auf und fasse zusammen: <b>' + text + '</b>';
      if (b === 0) return W(frage, rt, [term([[p - r, v], [n0 + t + s, '']]), term([[p + r, v], [n0 + t + s, '']]), term([[p + r, v], [n0 + t - s, '']])], warum);
      return TT(frage, erg, warum, { consigne: ['Löse die Klammer auf und fasse zusammen.'] });
    } },
    klammerSchritt: { t: 'Klammer weglassen – der erste Schritt', gen: () => {
      const v = zufall(VAR), minus = Math.random() < 0.7, p = pm(1, 6), r = pm(1, 6), s = pm(1, 9), t = pm(1, 9);
      const text = term([[p, v]]) + (minus ? ' − ' : ' + ') + klam([[r, v], [s, '']]) + glied(t, '', false);
      const zeile = (a, c) => term([[p, v], [a, v], [c, ''], [t, '']]), richtig = minus ? zeile(-r, -s) : zeile(r, s);
      const opt = [...new Set([zeile(r, s), zeile(-r, -s), zeile(-r, s), zeile(r, -s)])];
      return W('Lass die Klammer weg (noch nicht zusammenfassen): <b>' + text + '</b>', richtig, [], (minus ? 'Minus vor der Klammer → <b>jedes</b> Vorzeichen drinnen drehen' : 'Plus vor der Klammer → einfach weglassen, nichts ändern') + ': <b>' + richtig + '</b>.', { optionen: mischen(opt) });
    } },
  },
  test: () => [['gleichartig', 1], ['einfach', 1], ['reduzieren', 1], ['reduzieren', 1], ['reduzieren', 1], ['plusKlammer', 1], ['minusKlammer', 1], ['minusKlammer', 1], ['minusKlammer', 1], ['klammerSchritt', 1]],
  spiel: { t: 'Term-Blitz', sy: '🧩', was: 'Was passt zusammen? Was passiert mit der Klammer? Tipp schnell.', karten: ['gleichartig', 'einfach', 'klammerSchritt'] },
};

export default {
  code: 'TEST-MA6', fach: 'ma', nr: 6, titel: 'Vorzeichen und Terme', thema: 'Rechnen mit Vorzeichen, Punkt vor Strich, Klammern und Terme', a1: '#b4308a', a2: '#e060b0', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6],
  fragen: ['Welche Regel war heute am schwierigsten: Vorzeichen, Punkt vor Strich oder Klammern?', 'Wie erklärst du jemandem, was „3x“ bedeutet?'],
  belohnung: ['Stirnband „Minus mal Minus“', { art: 'kopf', sy: '🔤', wert: 'stirnband', farbe: '#b4308a' }],
};
