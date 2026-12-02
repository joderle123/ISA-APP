// Prüfungs-Training Mathe · Modul 1 „Zahlen, Rechnen, Größen und Figuren“ (Inhalte: Mathe-Programm M1, tools/hefte/daten/mathe-programm.json)
// 6 Etappen = 6 Teile des Tests, zusammen 60 Punkte. Jede Karte erzeugt neue Zahlen; Stufe 0 = antippen, ab Stufe 1/2 = selbst rechnen.
import { esc, zufall, mischen, ganz, wahlAus, zahl, lead, achtung, trick, regeln, soTest, tabelle, stellentafel, zahlenstrahl, uhr, lineal, figur, kreisMass, zahlWort, spaltenRechnung } from './pruefung-hilfe.js';

// ---------- kleine Bausteine ----------
const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [].concat(loesung).map(String), zahl: true, warum, ...x });
const Z = (n) => zahl(n);
const B = (t) => '<b class="pt-zahl">' + t + '</b>';
const STELLEN = [['E', 'Einer', 1], ['Z', 'Zehner', 10], ['H', 'Hunderter', 100], ['T', 'Tausender', 1000], ['ZT', 'Zehntausender', 10000], ['HT', 'Hunderttausender', 100000]];
// Zahl mit verschiedenen Ziffern (damit „die 7“ eindeutig ist)
function bauZahl(len) {
  const d = mischen([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, len);
  if (d[0] === 0) [d[0], d[1]] = [d[1], d[0]];
  return Number(d.join(''));
}
const ziffer = (n, p) => Math.floor(n / 10 ** p) % 10;
const stelleOhneNull = (n) => { const l = String(n).length, ps = []; for (let p = 0; p < l; p++) if (ziffer(n, p)) ps.push(p); return zufall(ps); };
// Zahl mit unterstrichener Ziffer an Stelle p (von rechts, 0 = Einer)
function markiere(n, p) {
  const s = Z(n); let k = -1, out = '';
  for (let i = s.length - 1; i >= 0; i--) { const c = s[i]; if (/\d/.test(c)) { k++; out = (k === p ? '<u>' + c + '</u>' : c) + out; } else out = c + out; }
  return out;
}
const pad = (m) => String(m).padStart(2, '0');
const zeit = (h, m) => h + ':' + pad(m);
const zeitL = (h, m) => [zeit(h, m), pad(h) + ':' + pad(m), h + '.' + pad(m), h + 'h' + pad(m), h + ' Uhr ' + m, h + ':' + pad(m) + ' Uhr', h + ' Uhr ' + pad(m)];
const geld = (x) => zahl(x, 2);

// ---------- Etappe 1: Große Zahlen ----------
const E1 = {
  id: 'zahlen', t: 'Große Zahlen', sy: '🔢', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 10,
  imTest: [['Welchen Wert hat die unterstrichene Ziffer?'], ['Schreib die Zahl in Ziffern.'], ['Setze < oder > ein. Ordne die Zahlen.']],
  regeln: [
    { t: 'Die Stellenwerttafel', kurz: 'Von rechts: <b>E · Z · H · T · ZT · HT</b>. Der Punkt trennt die Tausender: 347.025.',
      html: () => lead('Jede Ziffer hat ihren Platz. Von <b>rechts</b> nach links: Einer (E), Zehner (Z), Hunderter (H), Tausender (T), Zehntausender (ZT), Hunderttausender (HT).') +
        stellentafel([347025, 305, 1000000]) +
        regeln(['<b>347.025</b> = 3 HT · 4 ZT · 7 T · 0 H · 2 Z · 5 E', 'Ab tausend setzt du einen <b>Punkt</b>: 1000000 → <b>1.000.000</b> (eine Million).']) +
        trick('Lies große Zahlen in Dreier-Päckchen: <b>347</b>.025 → „dreihundertsiebenundvierzig<b>tausend</b> fünfundzwanzig“.') +
        soTest('An welcher Stelle steht die Ziffer 7?', '', B(markiere(347025, 3)), 'Tausender (T)'),
      aufgaben: ['stelle', 'stelle'] },
    { t: 'Der Wert einer Ziffer', kurz: '<b>Wert = Ziffer · Stellenwert</b>: die 7 in 347.025 ist 7.000 wert.',
      html: () => lead('Die gleiche Ziffer ist je nach Platz verschieden viel wert.') +
        tabelle(['Stelle', 'HT', 'ZT', 'T', 'H', 'Z', 'E'], [['Stellenwert', '100.000', '10.000', '1.000', '100', '10', '1']]) +
        regeln(['In <b>55</b> ist die linke 5 ein Zehner (50), die rechte 5 ein Einer (5).', 'Die <b>4</b> in 54.900 steht bei den Tausendern → 4 · 1.000 = <b>4.000</b>.']) +
        achtung('Gefragt ist der <b>Wert</b>, nicht die Stelle: Antworte mit einer Zahl (4.000), nicht mit „Tausender“.') +
        soTest('Welchen Wert hat die unterstrichene Ziffer?', '', B(markiere(54900, 3)), '4.000'),
      aufgaben: ['wert', 'wert'] },
    { t: 'In Ziffern schreiben – die Null hält den Platz', kurz: 'Die <b>0</b> hält eine Stelle frei: dreihundertzweitausend = <b>302.000</b>.',
      html: () => lead('Du schreibst die Zahl in Ziffern, Stelle für Stelle. Wo nichts ist, steht eine <b>0</b>.') +
        regeln(['dreihundert<b>zwei</b>tausend → 302 Tausender → <b>302.000</b>', 'fünfundvierzigtausend<b>sechzig</b> → <b>45.060</b> (null Hunderter!)', '3 HT · 0 ZT · 7 T · 5 H · 0 Z · 0 E → <b>307.500</b>']) +
        achtung('In <b>305</b> hält die 0 den Zehner-Platz frei – ohne sie wäre es 35.') +
        trick('Erst den Teil vor „tausend“ schreiben, dann immer <b>drei</b> Ziffern dahinter: 45 | 060.') +
        soTest('Schreib in Ziffern.', '', 'einhundertfünftausend', '105.000'),
      aufgaben: ['ziffern', 'bauen'] },
    { t: 'Vergleichen und ordnen', kurz: 'Mehr Stellen = größer. Sonst <b>von links</b> vergleichen. Die Spitze von < zeigt zur kleineren Zahl.',
      html: () => lead('So vergleichst du zwei Zahlen:') +
        regeln(['① <b>Stellen zählen</b>: 12.500 (5 Stellen) > 9.900 (4 Stellen).', '② Gleich viele Stellen? <b>Von links</b> vergleichen: 34.<b>8</b>00 und 34.<b>2</b>00 → 8 > 2 → 34.800 > 34.200.', '③ <b>&lt;</b> heißt „kleiner als“, <b>&gt;</b> heißt „größer als“. Die Spitze zeigt zur kleineren Zahl.']) +
        zahlenstrahl(0, 20000, 1000, [[9900, '9.900'], [12500, '12.500']]) +
        trick('Das Maul vom Krokodil (&lt; &gt;) frisst immer die größere Zahl.') +
        soTest('Setze < oder > ein.', '', '60.400 ▢ 60.040', '60.400 > 60.040'),
      aufgaben: ['vergleich', 'ordnen', 'strahl'] },
  ],
  karten: {
    stelle: { t: 'Stelle einer Ziffer', gen: (b) => {
      const n = bauZahl(ganz(5, 6)), p = stelleOhneNull(n), d = ziffer(n, p), viele = b >= 2;
      const opt = viele ? STELLEN.map((s) => s[1]) : wahlAus(STELLEN[p][1], STELLEN.map((s) => s[1]), 4);
      return W('In der Zahl ' + B(markiere(n, p)) + ': An welcher Stelle steht die <b>' + d + '</b>?', STELLEN[p][1], [], 'Von rechts: E, Z, H, T, ZT, HT. Die ' + d + ' steht an der ' + (p + 1) + '. Stelle von rechts → <b>' + STELLEN[p][1] + '</b>.', { optionen: opt });
    } },
    wert: { t: 'Wert einer Ziffer', gen: (b) => {
      const n = bauZahl(ganz(4, 6)), p = stelleOhneNull(n), d = ziffer(n, p), w = d * 10 ** p;
      const frage = 'Welchen Wert hat die unterstrichene Ziffer? ' + B(markiere(n, p));
      const warum = 'Die ' + d + ' steht bei den <b>' + STELLEN[p][1] + 'n</b> → ' + d + ' · ' + Z(10 ** p) + ' = <b>' + Z(w) + '</b>.';
      if (b === 0) return W(frage, Z(w), [d * 10 ** (p + 1), d * 10 ** Math.max(0, p - 1), d * 10 ** (p + 2), d].map(Z), warum);
      return T(frage, Z(w), warum, { consigne: ['Welchen Wert hat die unterstrichene Ziffer?'] });
    } },
    ziffern: { t: 'Zahlwort in Ziffern', gen: (b) => {
      const t = zufall([ganz(2, 99), ganz(100, 999), ganz(1, 9) * 100 + ganz(0, 9)]), r = zufall([0, ganz(1, 9) * 10, ganz(10, 99), ganz(100, 999), ganz(1, 9) * 100 + ganz(1, 9)]), n = t * 1000 + r;
      const frage = 'Schreib in Ziffern: <b>' + zahlWort(n) + '</b>';
      const warum = 'Vor „tausend“ steht ' + t + ', danach immer drei Ziffern: ' + Z(t) + ' | ' + String(r).padStart(3, '0') + ' → <b>' + Z(n) + '</b>.';
      if (b === 0) return W(frage, Z(n), [t * 1000 + Math.floor(r / 10), t * 100 + r % 100, t * 10000 + r, t * 1000 + (r * 10) % 1000, t * 100 + r].filter((x) => x !== n && x > 0).map(Z), warum);
      return T(frage, Z(n), warum, { consigne: ['Schreib die Zahl in Ziffern.'] });
    } },
    bauen: { t: 'Zahl aus Stellen bauen', gen: (b) => {
      const d = [ganz(1, 9), ...Array.from({ length: 5 }, () => (Math.random() < 0.35 ? 0 : ganz(1, 9)))], n = Number(d.join(''));
      const frage = d.map((x, i) => x + ' ' + STELLEN[5 - i][0]).join(' · ') + ' – welche Zahl ist das?';
      const warum = 'Die Ziffern der Reihe nach von HT bis E: ' + d.join(' ') + ' → <b>' + Z(n) + '</b>. Die Nullen halten die Plätze frei.';
      if (b === 0) return W(frage, Z(n), [Number(d.filter((x) => x).join('')), Number(d.slice().reverse().join('')) || 1, Math.floor(n / 10), n * 10].filter((x) => x !== n).map(Z), warum);
      return T(frage, Z(n), warum, { consigne: ['Schreib die Zahl in Ziffern.'] });
    } },
    vergleich: { t: '< oder >', gen: () => {
      const a = ganz(10000, 999999), l = String(a).length, p = ganz(0, l - 2), d = ziffer(a, p);
      let bb = a + ((d === 9 ? -1 : d === 0 ? 1 : zufall([-1, 1])) * ganz(1, 3)) * 10 ** p;
      if (Math.random() < 0.25) bb = Number(String(a).slice(0, -1)) * (Math.random() < 0.5 ? 1 : 10) + (Math.random() < 0.5 ? 0 : 9);
      if (bb === a) bb = a + 10;
      const r = a < bb ? '<' : '>', la = String(a).length, lb = String(bb).length;
      let warum;
      if (la !== lb) warum = Z(la > lb ? a : bb) + ' hat mehr Stellen – also ist sie größer.';
      else { const sa = String(a), sb = String(bb); let i = 0; while (sa[i] === sb[i]) i++; warum = 'Von links ist alles gleich bis zur ' + (i + 1) + '. Ziffer: ' + sa[i] + (sa[i] < sb[i] ? ' &lt; ' : ' &gt; ') + sb[i] + '.'; }
      return W(B(Z(a)) + ' ▢ ' + B(Z(bb)) + '<br>Setze &lt; oder &gt; ein.', r, [], warum + ' Also: <b>' + Z(a) + ' ' + esc(r) + ' ' + Z(bb) + '</b>', { optionen: ['<', '>'], consigne: ['Setze < oder > ein.'] });
    } },
    ordnen: { t: 'Zahlen ordnen', gen: (b) => {
      const g = ganz(10, 98) * 1000 + ganz(100, 899), zs = [...new Set([g, g + 90 * zufall([1, -1]), Number(String(g).slice(0, 2) + String(g).slice(3, 4) + String(g).slice(2, 3) + String(g).slice(4)), ganz(1000, 9999), g * 10 + ganz(0, 9)])].slice(0, 4);
      const auf = zs.slice().sort((x, y) => x - y);
      if (b === 0) return W('Welche Zahl ist die <b>größte</b>?', Z(auf[3]), auf.slice(0, 3).map(Z), 'Erst die Stellen zählen: ' + Z(auf[3]) + ' hat die meisten Stellen oder die größere Ziffer weiter links.', { optionen: mischen(zs.map(Z)) });
      if (b === 1) return W('Welche Zahl ist die <b>kleinste</b>?', Z(auf[0]), auf.slice(1).map(Z), Z(auf[0]) + ' hat am wenigsten Stellen oder die kleinere Ziffer weiter links.', { optionen: mischen(zs.map(Z)) });
      return { typ: 'kacheln', frage: 'Ordne von <b>klein</b> nach <b>groß</b>.', kacheln: mischen(zs.map(Z)), folge: auf.map(Z), warum: auf.map(Z).join(' &lt; '), consigne: ['Ordne die Zahlen von klein nach groß.'] };
    } },
    strahl: { t: 'Zahlenstrahl ablesen', gen: (b) => {
      const k = zufall([1000, 10000, 100000]), a = k === 100000 ? 0 : ganz(0, 3) * 10 * k, v = a + zufall([1, 2, 3, 4, 6, 7, 8, 9]) * k;
      const bild = zahlenstrahl(a, a + 10 * k, k, [[v, '?']]);
      const warum = 'Von ' + Z(a) + ' bis ' + Z(a + 5 * k) + ' sind es 5 Striche – jeder Strich ist ' + Z(k) + '. Der Pfeil zeigt auf <b>' + Z(v) + '</b>.';
      if (b === 0) return W('Welche Zahl zeigt der Pfeil?', Z(v), [v + k, v - k, a + (v - a) / 10, v + 2 * k].map(Z), warum, { bild });
      return T('Welche Zahl zeigt der Pfeil?', Z(v), warum, { bild, consigne: ['Welche Zahl zeigt der Pfeil?'] });
    } },
  },
  test: () => [['wert', 2], ['ziffern', 2], ['bauen', 2], ['vergleich', 1], ['strahl', 1], ['ordnen', 2]],
  spiel: { t: 'Vergleichs-Blitz', sy: '⚡', was: 'Größer oder kleiner? Welcher Wert? Tipp schnell die richtige Antwort.', karten: ['vergleich', 'wert', 'stelle', 'ordnen'] },
};

// ---------- Etappe 2: Runden und Zahlenfolgen ----------
const RS = [[10, 'Zehner'], [100, 'Hunderter'], [1000, 'Tausender']];
const E2 = {
  id: 'runden', t: 'Runden und Zahlenfolgen', sy: '🎯', farbe: '#ffd166', ex: 'Teil 2', punkte: 8,
  imTest: [['Runde auf Zehner, Hunderter und Tausender.'], ['Schreib den Vorgänger und den Nachfolger.'], ['Setze die Zahlenfolge fort.']],
  regeln: [
    { t: 'Runden: die Ziffer rechts entscheidet', kurz: '<b>0, 1, 2, 3, 4 → abrunden. 5, 6, 7, 8, 9 → aufrunden.</b> Es zählt die Ziffer rechts von der Rundungsstelle.',
      html: () => lead('Erst schaust du, <b>worauf</b> du rundest (Zehner, Hunderter, Tausender). Dann schaust du die Ziffer <b>rechts daneben</b> an.') +
        regeln(['0, 1, 2, 3, 4 → <b>abrunden</b> (die Rundungsstelle bleibt)', '5, 6, 7, 8, 9 → <b>aufrunden</b> (die Rundungsstelle wird 1 größer)', '3.4<b>7</b>2 auf Hunderter: rechts von der 4 steht die <b>7</b> → aufrunden']) +
        achtung('Nur die <b>eine</b> Ziffer rechts daneben zählt – nicht die ganze Zahl.'),
      aufgaben: ['aufab', 'aufab'] },
    { t: 'Mit Nullen auffüllen', kurz: 'Alle Stellen rechts von der Rundungsstelle werden <b>0</b>: 3.472 ≈ 3.500.',
      html: () => lead('Nach dem Runden werden alle Stellen rechts von der Rundungsstelle zu <b>Nullen</b>. Das Zeichen <b>≈</b> heißt „ungefähr“.') +
        tabelle(['Zahl', 'auf Zehner', 'auf Hunderter', 'auf Tausender'], [['3.472', '3.470', '3.500', '3.000'], ['48.651', '48.650', '48.700', '49.000']]) +
        zahlenstrahl(40, 50, 1, [[47, '47']]) +
        trick('Am Zahlenstrahl siehst du es: 47 liegt näher bei <b>50</b> als bei 40.') +
        soTest('Runde auf Hunderter.', '', '486', '486 ≈ 500'),
      aufgaben: ['runden', 'strahlR', 'runden'] },
    { t: 'Vorgänger und Nachfolger', kurz: '<b>Vorgänger = − 1, Nachfolger = + 1.</b> Achtung bei 9: 8.999 + 1 = 9.000.',
      html: () => lead('Der <b>Vorgänger</b> kommt direkt davor (− 1), der <b>Nachfolger</b> direkt danach (+ 1).') +
        tabelle(['Vorgänger', 'Zahl', 'Nachfolger'], [['4.599', '<b>4.600</b>', '4.601'], ['8.998', '<b>8.999</b>', '9.000'], ['99.999', '<b>100.000</b>', '100.001']]) +
        achtung('Bei Neunen springt die nächste Stelle um: Nachfolger von 99.999 ist <b>100.000</b>. Vorgänger von 40.000 ist <b>39.999</b>.'),
      aufgaben: ['nachfolger', 'vorgaenger'] },
    { t: 'Zahlenfolgen fortsetzen', kurz: 'Erst die <b>Regel</b> finden (den Abstand), dann weiterrechnen: 250, 500, 750, <b>1.000</b>.',
      html: () => lead('Bei einer Zahlenfolge suchst du zuerst die <b>Regel</b>: Was passiert von einer Zahl zur nächsten?') +
        regeln(['20, 40, 60, 80 → immer <b>+ 20</b> → nächste Zahl 100', '900, 800, 700 → immer <b>− 100</b> → nächste Zahl 600', '3, 6, 12, 24 → immer <b>· 2</b> → nächste Zahl 48']) +
        trick('Rechne den Abstand zwischen <b>zwei</b> Paaren. Ist er gleich, hast du die Regel.') +
        soTest('Setze die Folge fort.', '', '250, 500, 750, …', '1.000 (Regel: + 250)'),
      aufgaben: ['regel', 'folge'] },
  ],
  karten: {
    aufab: { t: 'Auf- oder abrunden?', gen: () => {
      const [s, name] = zufall(RS), n = ganz(1001, 99999), d = ziffer(n, Math.log10(s) - 1), auf = d >= 5;
      return W('Du rundest ' + B(Z(n)) + ' auf <b>' + name + '</b>. Rundest du auf oder ab?', auf ? 'aufrunden' : 'abrunden', [], 'Rechts von den ' + name + 'n steht die <b>' + d + '</b>. ' + (auf ? '5 bis 9 → aufrunden' : '0 bis 4 → abrunden') + ': ' + Z(n) + ' ≈ <b>' + Z(Math.round(n / s) * s) + '</b>.', { optionen: ['aufrunden', 'abrunden'] });
    } },
    runden: { t: 'Runden', gen: (b) => {
      const [s, name] = b === 0 ? zufall(RS.slice(0, 2)) : zufall(RS), q = Math.log10(s) - 1;
      let m = ganz(1001, 99999); if (m % s === 0) m += ganz(1, s - 1);
      if (Math.random() < 0.25) m += (5 - ziffer(m, q)) * 10 ** q;   // Grenzfall: genau eine 5 rechts daneben
      const r = Math.round(m / s) * s, d = ziffer(m, q);
      const frage = 'Runde ' + B(Z(m)) + ' auf <b>' + name + '</b>.';
      const warum = 'Rechts von den ' + name + 'n steht die <b>' + d + '</b> → ' + (d >= 5 ? 'aufrunden' : 'abrunden') + ', dann mit Nullen auffüllen: <b>' + Z(r) + '</b>.';
      if (b === 0) return W(frage, Z(r), [Math.floor(m / s) * s === r ? Math.ceil(m / s) * s : Math.floor(m / s) * s, Math.round(m / (s * 10)) * s * 10, r + s, r - s, m - (m % (s / 10))].filter((x) => x !== r).map(Z), warum);
      return T(frage, Z(r), warum, { consigne: ['Runde auf ' + name + '.'] });
    } },
    strahlR: { t: 'Runden am Zahlenstrahl', gen: () => {
      const k = zufall([1, 10]), a = ganz(2, 9) * 10 * k, v = a + zufall([1, 2, 3, 4, 6, 7, 8, 9]) * k, r = v - a >= 5 * k ? a + 10 * k : a;
      return W(Z(v) + ' liegt zwischen ' + Z(a) + ' und ' + Z(a + 10 * k) + '. Welche Zahl ist näher?', Z(r), [Z(r === a ? a + 10 * k : a)], Z(v) + ' liegt näher bei <b>' + Z(r) + '</b> – so wird auch gerundet.', { bild: zahlenstrahl(a, a + 10 * k, k, [[v, Z(v)]]), optionen: [Z(a), Z(a + 10 * k)] });
    } },
    nachfolger: { t: 'Nachfolger', gen: (b) => {
      const n = zufall([ganz(2, 99) * 1000 - 1, ganz(10, 999) * 100 - 1, ganz(1000, 99998), 99999, ganz(1, 9) * 10000 - 1]), r = n + 1;
      const warum = 'Nachfolger = + 1: ' + Z(n) + ' + 1 = <b>' + Z(r) + '</b>.' + (n % 10 === 9 ? ' Bei der 9 springt die nächste Stelle um.' : '');
      if (b === 0) return W('Welche Zahl ist der <b>Nachfolger</b> von ' + B(Z(n)) + '?', Z(r), [n - 1, n + 10, Number(String(n).slice(0, -1) + '10'), n + 100].filter((x) => x !== r).map(Z), warum);
      return T('Schreib den <b>Nachfolger</b> von ' + B(Z(n)) + '.', Z(r), warum, { consigne: ['Schreib den Nachfolger.'] });
    } },
    vorgaenger: { t: 'Vorgänger', gen: (b) => {
      const n = zufall([ganz(2, 99) * 1000, ganz(10, 999) * 100, ganz(1, 9) * 10000, ganz(1001, 99999), 100000]), r = n - 1;
      const warum = 'Vorgänger = − 1: ' + Z(n) + ' − 1 = <b>' + Z(r) + '</b>.' + (n % 10 === 0 ? ' Aus den Nullen werden Neunen.' : '');
      if (b === 0) return W('Welche Zahl ist der <b>Vorgänger</b> von ' + B(Z(n)) + '?', Z(r), [n + 1, n - 10, n - 1000, Math.max(1, n - 9)].filter((x) => x !== r).map(Z), warum);
      return T('Schreib den <b>Vorgänger</b> von ' + B(Z(n)) + '.', Z(r), warum, { consigne: ['Schreib den Vorgänger.'] });
    } },
    regel: { t: 'Regel einer Folge', gen: () => {
      const art = zufall(['+', '+', '−', '·']), d = art === '·' ? 2 : zufall([5, 20, 25, 50, 100, 250, 500, 1000]), s = art === '−' ? ganz(10, 20) * d : art === '·' ? ganz(2, 9) : ganz(1, 9) * d;
      const f = [s]; for (let i = 0; i < 3; i++) f.push(art === '+' ? f[i] + d : art === '−' ? f[i] - d : f[i] * d);
      const r = art + ' ' + Z(d);
      return W('Welche Regel hat die Folge? ' + B(f.map(Z).join(', ') + ', …'), r, art === '·' ? ['+ ' + s, '+ 2', '· 3'] : [(art === '+' ? '−' : '+') + ' ' + Z(d), art + ' ' + Z(d * 2), art + ' ' + Z(d / 5 >= 1 ? d / 5 : d * 10), '· 2'], 'Von ' + Z(f[0]) + ' zu ' + Z(f[1]) + ' und von ' + Z(f[1]) + ' zu ' + Z(f[2]) + ': immer <b>' + esc(r) + '</b>.');
    } },
    folge: { t: 'Folge fortsetzen', gen: (b) => {
      const art = zufall(['+', '+', '−', '·']), d = art === '·' ? zufall([2, 2, 10]) : zufall([5, 20, 25, 50, 100, 250, 500, 1000]), s = art === '−' ? ganz(10, 20) * d : art === '·' ? ganz(2, 9) : ganz(1, 9) * d;
      const f = [s]; for (let i = 0; i < 4; i++) f.push(art === '+' ? f[i] + d : art === '−' ? f[i] - d : f[i] * d);
      const frage = 'Setze die Folge fort: ' + B(f.slice(0, 4).map(Z).join(', ') + ', …');
      const warum = 'Die Regel ist <b>' + art + ' ' + Z(d) + '</b>: ' + Z(f[3]) + ' ' + art + ' ' + Z(d) + ' = <b>' + Z(f[4]) + '</b>.';
      if (b === 0) return W(frage, Z(f[4]), [f[3] + (f[3] - f[2]) * 2, f[3] + d * (art === '−' ? 1 : -1), f[4] + 1, f[3] * 2].filter((x) => x !== f[4] && x > 0).map(Z), warum);
      return T(frage, Z(f[4]), warum, { consigne: ['Setze die Zahlenfolge fort.'] });
    } },
  },
  test: () => [['runden', 2], ['runden', 2], ['nachfolger', 1], ['vorgaenger', 1], ['folge', 2]],
};

// ---------- Etappe 3: Kopfrechnen ----------
const SCHWER = [[6, 7], [7, 8], [8, 9], [6, 8], [7, 7], [8, 8], [6, 9], [7, 9], [9, 9], [4, 7], [6, 6], [3, 8]];
const E3 = {
  id: 'kopf', t: 'Kopfrechnen', sy: '🧠', farbe: '#7dffb0', ex: 'Teil 3', punkte: 12,
  imTest: [['Rechne im Kopf.'], ['Rechne geschickt.'], ['Das kleine Einmaleins.']],
  regeln: [
    { t: 'Plus und minus im Kopf', kurz: 'Erst <b>Hunderter</b>, dann <b>Zehner</b>, dann <b>Einer</b>: 340 + 250 = 590.',
      html: () => lead('Zerlege die Zahlen und rechne Stelle für Stelle:') +
        regeln(['<b>340 + 250</b>: 300 + 200 = 500 · 40 + 50 = 90 → <b>590</b>', '<b>68 + 5</b>: erst bis 70 (+ 2), dann + 3 → <b>73</b>', '<b>530 − 240</b>: 530 − 200 = 330 · 330 − 40 = <b>290</b>']) +
        trick('Über den Zehner? Erst bis zur runden Zahl auffüllen, dann den Rest.'),
      aufgaben: ['plus', 'minus'] },
    { t: 'Ergänzen und geschickt rechnen', kurz: 'Minus als „Wie viel fehlt bis …?“. Fast runde Zahlen: <b>199 + 199 = 200 + 200 − 2</b>.',
      html: () => lead('Zwei Tricks machen schwere Aufgaben leicht:') +
        regeln(['<b>Ergänzen</b>: Von 460 bis 1.000? 460 → 500 (40) → 1.000 (500) → <b>540</b>', '<b>Runden und korrigieren</b>: 199 + 199 = 200 + 200 − 2 = <b>398</b>', '500 − 198 = 500 − 200 + 2 = <b>302</b>']) +
        achtung('Beim Minus korrigierst du andersherum: Du hast 2 zu viel abgezogen → <b>+ 2</b>.') +
        soTest('Rechne geschickt.', '', '299 + 299', '300 + 300 − 2 = 598'),
      aufgaben: ['ergaenzen', 'geschickt'] },
    { t: 'Mal und geteilt durch 10, 100, 1.000', kurz: '· 10/100/1.000 → <b>1/2/3 Nullen anhängen</b>. : 10/100/1.000 → Nullen <b>streichen</b>.',
      html: () => lead('Bei · 10 wandert jede Ziffer eine Stelle nach links – sie wird zehnmal so viel wert.') +
        tabelle(['', '· 10', '· 100', '· 1.000'], [['34', '340', '3.400', '34.000']]) +
        tabelle(['', ': 10', ': 100', ': 1.000'], [['8.000', '800', '80', '8']]) +
        trick('Zähl die Nullen in 10, 100, 1.000 – genau so viele hängst du an oder streichst du.'),
      aufgaben: ['mal10', 'durch10'] },
    { t: 'Das kleine Einmaleins', kurz: '<b>7 · 8 = 8 · 7 = 56.</b> Schwere Aufgaben (6 · 7, 7 · 8, 8 · 9) extra üben.',
      html: () => lead('Das Einmaleins brauchst du überall. Mit zwei Tricks musst du nur die Hälfte lernen:') +
        regeln(['<b>Tauschen</b>: 7 · 8 = 8 · 7 = 56', '<b>Nachbar-Aufgabe</b>: 6 · 7 = 42, also 7 · 7 = 42 + 7 = <b>49</b>', '<b>Geteilt</b> ist das Einmaleins rückwärts: 56 : 8 = 7, weil 7 · 8 = 56']) +
        tabelle(['schwer', '6 · 7', '7 · 8', '8 · 9', '6 · 8', '7 · 9'], [['=', '42', '56', '72', '48', '63']]) +
        trick('5 · 6 = 30, 6 · 7 = 42, 7 · 8 = 56: „5 6 7 8“ – 56 = 7 · 8.'),
      aufgaben: ['einmaleins', 'einmaleins', 'geteilt'] },
  ],
  karten: {
    plus: { t: 'Plus bis 1.000', gen: (b) => {
      const a = ganz(12, 68) * 10 + ganz(0, 9), c = ganz(11, Math.min(99, Math.floor((990 - a) / 10))) * 10 + ganz(0, 9), s = a + c;
      const warum = Math.floor(a / 100) * 100 + ' + ' + Math.floor(c / 100) * 100 + ' = ' + (Math.floor(a / 100) + Math.floor(c / 100)) * 100 + ', dann die Zehner und Einer dazu → <b>' + Z(s) + '</b>.';
      if (b === 0) return W(B(a + ' + ' + c + ' = ?'), Z(s), [s - 10, s + 10, s - 100, s + 1].map(Z), warum);
      return T(B(a + ' + ' + c + ' = ?'), Z(s), warum, { consigne: ['Rechne im Kopf.'] });
    } },
    minus: { t: 'Minus bis 1.000', gen: (b) => {
      const a = ganz(30, 99) * 10 + ganz(0, 9), c = ganz(11, Math.floor(a / 10) - 5) * 10 + ganz(0, 9), d = a - c;
      const warum = a + ' − ' + Math.floor(c / 100) * 100 + ' = ' + (a - Math.floor(c / 100) * 100) + ', dann − ' + (c % 100) + ' → <b>' + Z(d) + '</b>.';
      if (b === 0) return W(B(a + ' − ' + c + ' = ?'), Z(d), [d + 10, d - 10, d + 100, Math.abs((a % 10) - (c % 10)) + Math.floor(d / 10) * 10].filter((x) => x !== d).map(Z), warum);
      return T(B(a + ' − ' + c + ' = ?'), Z(d), warum, { consigne: ['Rechne im Kopf.'] });
    } },
    ergaenzen: { t: 'Ergänzen', gen: (b) => {
      const ziel = zufall([100, 1000, 1000, 500]), a = ziel === 100 ? ganz(12, 88) : ganz(Math.round(ziel / 10), ziel - 11), r = ziel - a;
      const frage = 'Wie viel fehlt von ' + B(Z(a)) + ' bis ' + B(Z(ziel)) + '?';
      const naechste = Math.ceil(a / (ziel === 100 ? 10 : 100)) * (ziel === 100 ? 10 : 100);
      const warum = naechste === a ? 'Von ' + Z(a) + ' bis ' + Z(ziel) + ' sind es <b>' + Z(r) + '</b>.' : Z(a) + ' → ' + Z(naechste) + ' (' + (naechste - a) + ') → ' + Z(ziel) + ' (' + Z(ziel - naechste) + ') → zusammen <b>' + Z(r) + '</b>.';
      if (b === 0) return W(frage, Z(r), [r + 10, r - 10, r + 100, ziel - a + 100].filter((x) => x !== r && x > 0).map(Z), warum);
      return T(frage, Z(r), warum, { consigne: ['Ergänze.'] });
    } },
    mal10: { t: '· 10, 100, 1.000', gen: (b) => {
      const n = zufall([ganz(2, 9), ganz(11, 99), ganz(101, 999)]), f = zufall([10, 100, 1000]), r = n * f;
      const warum = Z(f) + ' hat ' + (String(f).length - 1) + ' Null' + (f > 10 ? 'en' : '') + ' → ' + (String(f).length - 1) + ' Null' + (f > 10 ? 'en' : '') + ' anhängen: <b>' + Z(r) + '</b>.';
      if (b === 0) return W(B(Z(n) + ' · ' + Z(f) + ' = ?'), Z(r), [r * 10, r / 10, n + f].map(Z), warum);
      return T(B(Z(n) + ' · ' + Z(f) + ' = ?'), Z(r), warum, { consigne: ['Rechne.'] });
    } },
    durch10: { t: ': 10, 100, 1.000', gen: (b) => {
      const f = zufall([10, 100, 1000]), n = zufall([ganz(2, 9), ganz(11, 99), ganz(101, 999)]) * 10, r = n, a = r * f;
      const warum = Z(f) + ' hat ' + (String(f).length - 1) + ' Null' + (f > 10 ? 'en' : '') + ' → so viele Nullen streichen: <b>' + Z(r) + '</b>.';
      if (b === 0) return W(B(Z(a) + ' : ' + Z(f) + ' = ?'), Z(r), [r * 10, r / 10, a - f].map(Z), warum);
      return T(B(Z(a) + ' : ' + Z(f) + ' = ?'), Z(r), warum, { consigne: ['Rechne.'] });
    } },
    einmaleins: { t: 'Einmaleins', gen: (b) => {
      let [x, y] = Math.random() < 0.6 ? zufall(SCHWER) : [ganz(2, 10), ganz(2, 10)]; if (Math.random() < 0.5) [x, y] = [y, x];
      const p = x * y, warum = x + ' · ' + y + ' = <b>' + p + '</b>' + (x !== y ? ' (= ' + y + ' · ' + x + ')' : '') + '.';
      if (b === 0) return W(B(x + ' · ' + y + ' = ?'), p, [p + x, p - y, p + 1, (x + 1) * (y - 1), p + 10], warum);
      return T(B(x + ' · ' + y + ' = ?'), String(p), warum, { consigne: ['Das kleine Einmaleins.'] });
    } },
    geteilt: { t: 'Geteilt (Einmaleins rückwärts)', gen: (b) => {
      const [x, y] = Math.random() < 0.6 ? zufall(SCHWER) : [ganz(2, 10), ganz(2, 10)], p = x * y;
      const warum = p + ' : ' + x + ' = <b>' + y + '</b>, weil ' + y + ' · ' + x + ' = ' + p + '.';
      if (b === 0) return W(B(p + ' : ' + x + ' = ?'), y, [y + 1, y - 1, x, y + 2].filter((v) => v > 0), warum);
      return T(B(p + ' : ' + x + ' = ?'), String(y), warum, { consigne: ['Rechne.'] });
    } },
    geschickt: { t: 'Geschickt rechnen', gen: (b) => {
      const art = zufall(['pp', 'pm', 'mm']), r1 = ganz(1, 6) * 100, k = ganz(1, 3);
      let a, c, s, warum;
      if (art === 'pp') { a = r1 - k; c = ganz(1, 3) * 100 - ganz(1, 2); s = a + c; warum = (a + (r1 - a)) + ' + ' + Math.ceil(c / 100) * 100 + ' = ' + (r1 + Math.ceil(c / 100) * 100) + ', dann − ' + (r1 - a + Math.ceil(c / 100) * 100 - c) + ' → <b>' + Z(s) + '</b>.'; }
      else if (art === 'pm') { a = ganz(3, 9) * 100 + ganz(1, 9) * 10; c = ganz(1, 2) * 100 - k; s = a - c; warum = a + ' − ' + (c + k) + ' = ' + (a - c - k) + ', du hast ' + k + ' zu viel abgezogen → + ' + k + ' = <b>' + Z(s) + '</b>.'; }
      else { a = ganz(2, 7) * 100 + ganz(0, 9) * 10; c = ganz(1, 2) * 100 - k; s = a + c; warum = a + ' + ' + (c + k) + ' = ' + (a + c + k) + ', dann − ' + k + ' → <b>' + Z(s) + '</b>.'; }
      const op = art === 'pm' ? ' − ' : ' + ', frage = 'Rechne geschickt: ' + B(a + op + c);
      if (b === 0) return W(frage, Z(s), [s + 2 * k, s - 2 * k, s + 10, s - 100].filter((x) => x !== s).map(Z), warum);
      return T(frage, Z(s), warum, { consigne: ['Rechne geschickt.'] });
    } },
  },
  test: () => [['plus', 1], ['plus', 1], ['minus', 1], ['minus', 1], ['ergaenzen', 1], ['mal10', 1], ['durch10', 1], ['einmaleins', 1], ['einmaleins', 1], ['geteilt', 1], ['geschickt', 2]],
  spiel: { t: 'Einmaleins-Blitz', sy: '⚡', was: 'Einmaleins, geteilt und mal 10, 100, 1.000 – tipp das Ergebnis.', karten: ['einmaleins', 'geteilt', 'mal10', 'durch10'] },
};

// ---------- Etappe 4: Schriftlich rechnen ----------
const ohneUebertrag = (a, c) => { const A = String(a).padStart(5, '0'), C = String(c).padStart(5, '0'); return Number(A.split('').map((x, i) => (+x + +C[i]) % 10).join('')); };
const kleinVonGross = (a, c) => { const A = String(a).padStart(5, '0'), C = String(c).padStart(5, '0'); return Number(A.split('').map((x, i) => Math.abs(+x - +C[i])).join('')); };
const E4 = {
  id: 'schriftlich', t: 'Schriftlich rechnen', sy: '✏️', farbe: '#ff9f6b', ex: 'Teil 4', punkte: 8,
  imTest: [['Rechne schriftlich. Schreib die Zahlen stellengerecht untereinander.'], ['Mache zuerst einen Überschlag.']],
  regeln: [
    { t: 'Stellengerecht untereinander', kurz: '<b>Einer unter Einer, Zehner unter Zehner</b> – rechne von rechts nach links.',
      html: () => lead('Beim schriftlichen Rechnen steht jede Stelle in ihrer Spalte. Du fängst immer <b>rechts</b> bei den Einern an.') +
        spaltenRechnung([3456, 278], '+') +
        achtung('Die kürzere Zahl rückt nach <b>rechts</b>: Die 8 von 278 steht unter der 6 von 3.456.'),
      aufgaben: ['plusS'] },
    { t: 'Der Übertrag', kurz: 'Ist eine Spalte <b>10 oder mehr</b>: Einer hinschreiben, <b>1 im Sinn</b> für die nächste Spalte.',
      html: () => lead('Ergibt eine Spalte 10 oder mehr, schreibst du nur die Einer hin. Die Zehner wandern als <b>Übertrag</b> in die nächste Spalte.') +
        spaltenRechnung([3456, 1278], '+', { ergebnis: 4734, uebertrag: ' 11 ' }) +
        regeln(['Einer: 6 + 8 = 14 → <b>4</b> hin, 1 im Sinn', 'Zehner: 5 + 7 + 1 = 13 → <b>3</b> hin, 1 im Sinn', 'Hunderter: 4 + 2 + 1 = <b>7</b> · Tausender: 3 + 1 = <b>4</b>']) +
        trick('Schreib den Übertrag klein über die nächste Spalte – dann vergisst du ihn nicht.'),
      aufgaben: ['uebertrag', 'plusS'] },
    { t: 'Minus: borgen', kurz: 'Reicht die obere Ziffer nicht: <b>10 borgen</b>, die nächste Stelle oben wird 1 kleiner. Die größere Zahl steht oben.',
      html: () => lead('Beim Minus steht die <b>größere</b> Zahl oben. Ist eine obere Ziffer zu klein, borgst du 10 von der nächsten Stelle.') +
        spaltenRechnung([5243, 1618], '−', { ergebnis: 3625 }) +
        regeln(['Einer: 3 − 8 geht nicht → 10 borgen: 13 − 8 = <b>5</b>; die 4 Zehner werden 3', 'Zehner: 3 − 1 = <b>2</b> · Hunderter: 2 − 6 geht nicht → 12 − 6 = <b>6</b>; die 5 wird 4', 'Tausender: 4 − 1 = <b>3</b> → 3.625']) +
        achtung('Nicht einfach „klein von groß“ rechnen! 3 − 8 ist nicht 5.'),
      aufgaben: ['minusS', 'unterschied'] },
    { t: 'Überschlag: Kann das stimmen?', kurz: 'Vorher grob runden: 4.567 + 2.845 ≈ 4.600 + 2.800 = <b>7.400</b>.',
      html: () => lead('Mit einem <b>Überschlag</b> merkst du sofort, ob dein Ergebnis stimmen kann. Du rundest beide Zahlen und rechnest im Kopf.') +
        regeln(['4.567 + 2.845 ≈ 4.600 + 2.800 = <b>7.400</b> → das genaue Ergebnis 7.412 passt.', '8.130 − 3.980 ≈ 8.100 − 4.000 = <b>4.100</b> → 4.150 passt, 41.500 nicht.']) +
        soTest('Mache zuerst einen Überschlag. Rechne dann genau.', '', '4.567 + 2.845', 'Ü: 7.400 · genau: 7.412'),
      aufgaben: ['ueberschlag'] },
  ],
  karten: {
    uebertrag: { t: 'Übertrag', gen: () => {
      const x = ganz(3, 9), y = ganz(Math.max(1, 11 - x), 9), s = x + y;
      return W('Schriftlich plus. In der Einer-Spalte steht <b>' + x + ' + ' + y + ' = ' + s + '</b>. Was machst du?', (s % 10) + ' hinschreiben, 1 im Sinn', [Math.floor(s / 10) + ' hinschreiben, ' + (s % 10) + ' im Sinn', s + ' hinschreiben', (s % 10) + ' hinschreiben, nichts im Sinn'], 'Nur die Einer (' + (s % 10) + ') kommen in die Spalte. Der Zehner wandert als <b>1 im Sinn</b> in die nächste Spalte.');
    } },
    plusS: { t: 'Schriftlich plus', gen: (b) => {
      let a, c; do { a = ganz(1200, 7999); c = ganz(300, 9999 - a); } while (ohneUebertrag(a, c) === a + c);
      const s = a + c, bild = spaltenRechnung([a, c], '+');
      const warum = 'Von rechts, Spalte für Spalte, mit Übertrag: <b>' + Z(s) + '</b>. Überschlag: ' + Z(Math.round(a / 100) * 100) + ' + ' + Z(Math.round(c / 100) * 100) + ' ≈ ' + Z(Math.round(a / 100) * 100 + Math.round(c / 100) * 100) + '.';
      if (b === 0) return W('Rechne schriftlich. Welches Ergebnis stimmt?', Z(s), [ohneUebertrag(a, c), s + 100, s - 10, s + 1000].filter((x) => x !== s).map(Z), warum, { bild });
      return T('Rechne schriftlich.', Z(s), warum, { bild, consigne: ['Rechne schriftlich.'] });
    } },
    minusS: { t: 'Schriftlich minus', gen: (b) => {
      let a, c; do { a = ganz(3000, 9899); c = ganz(1100, a - 500); } while (kleinVonGross(a, c) === a - c);
      const d = a - c, bild = spaltenRechnung([a, c], '−');
      const warum = 'Von rechts, mit Borgen: <b>' + Z(d) + '</b>. Probe: ' + Z(d) + ' + ' + Z(c) + ' = ' + Z(a) + '.';
      if (b === 0) return W('Rechne schriftlich. Welches Ergebnis stimmt?', Z(d), [kleinVonGross(a, c), d + 100, d - 10, d + 1000].filter((x) => x !== d).map(Z), warum, { bild });
      return T('Rechne schriftlich.', Z(d), warum, { bild, consigne: ['Rechne schriftlich.'] });
    } },
    unterschied: { t: 'Unterschied', gen: (b) => {
      const k = ganz(1200, 4999), g = ganz(k + 800, 9899), d = g - k, [x, y] = Math.random() < 0.5 ? [k, g] : [g, k];
      const frage = 'Wie groß ist der <b>Unterschied</b> zwischen ' + B(Z(x)) + ' und ' + B(Z(y)) + '?';
      const warum = 'Die größere Zahl kommt nach oben: ' + Z(g) + ' − ' + Z(k) + ' = <b>' + Z(d) + '</b>.';
      if (b === 0) return W(frage, Z(d), [kleinVonGross(g, k), g + k, d + 1000].filter((z) => z !== d).map(Z), warum);
      return T(frage, Z(d), warum, { consigne: ['Rechne schriftlich.'] });
    } },
    ueberschlag: { t: 'Überschlag', gen: () => {
      const plus = Math.random() < 0.6, a = ganz(2100, 6899), c = plus ? ganz(1100, 2999) : ganz(1100, a - 600), r = plus ? a + c : a - c;
      const ua = Math.round(a / 100) * 100, uc = Math.round(c / 100) * 100, u = plus ? ua + uc : ua - uc;
      return W('Welches Ergebnis kann stimmen? ' + B(Z(a) + (plus ? ' + ' : ' − ') + Z(c)), Z(r), [r * 10, Math.round(r / 10), r + 3000, r - 2000].filter((x) => x > 0).map(Z), 'Überschlag: ' + Z(ua) + (plus ? ' + ' : ' − ') + Z(uc) + ' = ' + Z(u) + '. Nur <b>' + Z(r) + '</b> liegt in der Nähe.');
    } },
  },
  test: () => [['plusS', 3], ['minusS', 3], ['ueberschlag', 1], ['unterschied', 1]],
};

// ---------- Etappe 5: Länge, Geld und Zeit ----------
const EINHEIT = [['Eine Tür ist etwa 2 …', 'm'], ['Von Luxemburg bis Paris sind es etwa 370 …', 'km'], ['Eine Ameise ist etwa 5 … lang', 'mm'], ['Ein Heft ist etwa 30 … lang', 'cm'], ['Ein Bleistift ist etwa 18 … lang', 'cm'], ['Ein Fußballfeld ist etwa 100 … lang', 'm'],
  ['Ein Marathon ist etwa 42 … lang', 'km'], ['Eine Münze ist etwa 2 … dick', 'mm'], ['Ein Bus ist etwa 12 … lang', 'm'], ['Ein Fingernagel ist etwa 1 … breit', 'cm'], ['Von Junglinster bis Luxemburg-Stadt sind es etwa 15 …', 'km'], ['Ein Klassenzimmer ist etwa 8 … lang', 'm']];
const UMW = [['km', 'm', 1000], ['m', 'cm', 100], ['m', 'dm', 10], ['cm', 'mm', 10], ['m', 'mm', 1000], ['dm', 'cm', 10]];
const DINGE = [['ein Heft', 12, 35], ['ein Kugelschreiber', 8, 29], ['ein Lineal', 11, 26], ['eine Schere', 25, 69], ['ein Kleber', 15, 39], ['ein Brötchen', 6, 14], ['ein Saft', 9, 22], ['ein Comic', 45, 99], ['ein Apfel', 4, 9], ['ein Radiergummi', 5, 15]];   // Preise in Zehn-Cent
const E5 = {
  id: 'groessen', t: 'Länge, Geld und Zeit', sy: '📏', farbe: '#b48cff', ex: 'Teil 5', punkte: 12,
  imTest: [['Wandle um. Benutze die Umwandlungstabelle.'], ['Rechne mit Geld: Preis und Rückgeld.'], ['Lies die Uhr ab. Berechne die Zeitspanne.']],
  regeln: [
    { t: 'Längen: km, m, cm, mm', kurz: '<b>1 km = 1.000 m · 1 m = 100 cm · 1 cm = 10 mm</b>.',
      html: () => lead('Längen misst du in km, m, dm, cm und mm. Jede Einheit ist <b>zehnmal</b> so groß wie die nächste.') +
        tabelle(['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'], [['1', '0', '0', '0', '', '', ''], ['', '', '', '1', '0', '0', '0']], 'pt-umw') +
        regeln(['1 km = <b>1.000 m</b>', '1 m = 10 dm = <b>100 cm</b> = 1.000 mm', '1 cm = <b>10 mm</b>']) +
        trick('km für Wege zwischen Orten, m für Häuser und Menschen, cm fürs Heft, mm für ganz Kleines.'),
      aufgaben: ['einheit', 'laenge'] },
    { t: 'Umwandeln mit der Tabelle', kurz: 'In die <b>kleinere</b> Einheit: die Zahl wird <b>größer</b> (Nullen anhängen). 3 m = 300 cm.',
      html: () => lead('So wandelst du um: Die letzte Ziffer kommt in die Spalte ihrer Einheit. Dann füllst du bis zur neuen Einheit mit <b>Nullen</b> auf.') +
        tabelle(['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'], [['', '', '', '<b>3</b>', '0', '0', ''], ['<b>2</b>', '0', '0', '0', '', '', '']], 'pt-umw') +
        regeln(['3 m → 3 in die m-Spalte, Nullen bis cm → <b>300 cm</b>', '2 km → 2 in die km-Spalte, Nullen bis m → <b>2.000 m</b>', '6 cm 4 mm = <b>64 mm</b>']) +
        achtung('In die <b>größere</b> Einheit wird die Zahl kleiner: 700 cm = <b>7 m</b>.') +
        soTest('Wandle um.', '', '6 m = ___ cm', '600 cm'),
      aufgaben: ['laenge', 'lineal'] },
    { t: 'Geld: Euro und Cent', kurz: '<b>100 ct = 1 €</b>. Das Komma trennt Euro und Cent. <b>Rückgeld = bezahlt − Preis</b>.',
      html: () => lead('Bei Geld steht links vom Komma der Euro, rechts davon der Cent. Es gibt immer <b>zwei</b> Stellen nach dem Komma.') +
        regeln(['3 € 5 ct = <b>3,05 €</b> (nicht 3,5 €!)', '2,45 € + 1,80 € = <b>4,25 €</b>', 'Bezahlt 20 €, gekauft für 12,40 € → 20,00 − 12,40 = <b>7,60 €</b> Rückgeld']) +
        trick('Rückgeld wie an der Kasse: von 12,40 bis 13 (0,60 €), dann bis 20 (7 €) → 7,60 €.') +
        soTest('Wie viel Rückgeld bekommst du?', '', 'Du bezahlst mit 50 € und kaufst für 25 € ein.', '50 − 25 = 25 €'),
      aufgaben: ['euroCent', 'summe', 'rueckgeld'] },
    { t: 'Uhrzeit und Zeitspanne', kurz: '<b>1 h = 60 min</b>. Nach 12 Uhr weiterzählen: 3 Uhr nachmittags = 15 Uhr. Zeitspanne: erst bis zur vollen Stunde.',
      html: () => lead('Der <b>kleine</b> Zeiger zeigt die Stunden, der <b>große</b> die Minuten. Nach dem Mittag zählst du weiter: 13, 14, 15 … Uhr.') +
        '<div class="pt-reihe">' + uhr(8, 15, 130) + uhr(3, 40, 130) + '</div><p class="kr-leise">8:15 Uhr (morgens) · 15:40 Uhr (nachmittags)</p>' +
        regeln(['Von <b>14:30 bis 16:00</b>: bis 15:00 sind es 30 min, dann 1 h → <b>1 h 30 min = 90 min</b>', 'Es ist 16:30 Uhr. In 45 Minuten: 16:30 + 30 = 17:00, + 15 = <b>17:15 Uhr</b>']) +
        achtung('Zeiten nicht wie Kommazahlen rechnen: 16:00 − 14:30 ist <b>nicht</b> 1:70.'),
      aufgaben: ['uhr', 'spanne', 'spaeter'] },
  ],
  karten: {
    einheit: { t: 'Welche Einheit passt?', gen: () => { const [s, e] = zufall(EINHEIT); return W(s.replace('…', '<b>___</b>') + ' – welche Einheit passt?', e, [], 'km für Wege, m für Häuser und Menschen, cm fürs Heft, mm für ganz Kleines → <b>' + e + '</b>.', { optionen: ['km', 'm', 'cm', 'mm'] }); } },
    laenge: { t: 'Längen umwandeln', gen: (b) => {
      const [g, k, f] = zufall(UMW), runter = Math.random() < 0.6, n = runter ? ganz(2, 9) * (Math.random() < 0.3 ? 10 : 1) : ganz(2, 9) * (f === 10 ? 1 : ganz(1, 3));
      const von = runter ? n : n * f, nach = runter ? n * f : n, [e1, e2] = runter ? [g, k] : [k, g];
      const frage = B(Z(von) + ' ' + e1 + ' = ___ ' + e2);
      const warum = '1 ' + g + ' = ' + Z(f) + ' ' + k + '. ' + (runter ? 'In die kleinere Einheit → mal ' + Z(f) : 'In die größere Einheit → geteilt durch ' + Z(f)) + ': <b>' + Z(nach) + ' ' + e2 + '</b>.';
      if (b === 0) return W(frage, Z(nach) + ' ' + e2, [nach * 10, nach / 10, runter ? n * f / 10 : n * 10, von].filter((x) => x !== nach && x >= 1).map((x) => Z(x) + ' ' + e2), warum);
      return T(frage, Z(nach), warum, { nach: e2, consigne: ['Wandle um.'] });
    } },
    lineal: { t: 'Am Lineal messen', gen: (b) => {
      const mm = ganz(2, 10) * 10 + ganz(1, 9), bild = lineal(mm, 12), cm = Math.floor(mm / 10), r = mm % 10;
      const warum = 'Die Strecke endet nach ' + cm + ' cm und ' + (r === 1 ? 'einem kleinen Strich' : r + ' kleinen Strichen') + ': ' + cm + ' cm ' + r + ' mm = <b>' + mm + ' mm</b>.';
      if (b === 0) return W('Wie lang ist die rote Strecke?', cm + ' cm ' + r + ' mm', [(cm + 1) + ' cm ' + r + ' mm', cm + ' cm ' + (10 - r) + ' mm', r + ' cm ' + cm + ' mm'], warum, { bild });
      return T('Wie lang ist die rote Strecke? Schreib in mm.', String(mm), warum, { bild, nach: 'mm', consigne: ['Miss die Strecke.'] });
    } },
    euroCent: { t: 'Euro und Cent', gen: (b) => {
      const e = ganz(1, 9), c = zufall([5, 8, 50, 25, 75, 9]), w = e + c / 100;
      const falsche = c < 10 ? [e + ',' + c + ' €', geld(e + c / 10) + ' €', (e * 100 + c) + ' €'] : [(e * 100 + c) + ' €', geld(c + e / 100) + ' €', geld(w + 1) + ' €'];
      if (b === 0 || Math.random() < 0.5) return W(B(e + ' € ' + c + ' ct') + ' = ?', geld(w) + ' €', falsche, 'Nach dem Komma stehen immer zwei Stellen für die Cent: ' + e + ' € ' + c + ' ct = <b>' + geld(w) + ' €</b>.');
      const ct = ganz(1, 9) * 100 + zufall([0, 50, 5, 25]);
      return T(B(ct + ' ct') + ' = ___ €', geld(ct / 100), '100 ct = 1 €: ' + ct + ' ct = <b>' + geld(ct / 100) + ' €</b>.', { nach: '€', consigne: ['Wandle um.'] });
    } },
    summe: { t: 'Preise zusammenrechnen', gen: (b) => {
      const [d1, d2] = mischen(DINGE).slice(0, 2), p1 = (ganz(d1[1], d1[2]) * 10 + zufall([0, 5, 9])) / 100, p2 = (ganz(d2[1], d2[2]) * 10 + zufall([0, 5])) / 100;
      const s = Math.round((p1 + p2) * 100) / 100, frage = d1[0][0].toUpperCase() + d1[0].slice(1) + ' kostet <b>' + geld(p1) + ' €</b>, ' + d2[0] + ' kostet <b>' + geld(p2) + ' €</b>. Wie viel kostet beides zusammen?';
      const warum = geld(p1) + ' € + ' + geld(p2) + ' € = <b>' + geld(s) + ' €</b>. Komma unter Komma!';
      if (b === 0) return W(frage, geld(s) + ' €', [s + 1, s - 0.1, s + 0.1, Math.floor(p1) + Math.floor(p2)].filter((x) => Math.abs(x - s) > 0.001).map((x) => geld(x) + ' €'), warum);
      return T(frage, geld(s), warum, { nach: '€', consigne: ['Wie viel kostet alles zusammen?'] });
    } },
    rueckgeld: { t: 'Rückgeld', gen: (b) => {
      const bez = zufall([5, 10, 20, 50]), preis = Math.round(ganz(Math.round(bez * 35), bez * 95) / 100 * 10) / 10 - zufall([0, 0.05]), r = Math.round((bez - preis) * 100) / 100;
      const frage = 'Du kaufst für <b>' + geld(preis) + ' €</b> ein und bezahlst mit <b>' + bez + ' €</b>. Wie viel Rückgeld bekommst du?';
      const warum = 'Rückgeld = bezahlt − Preis: ' + bez + ',00 € − ' + geld(preis) + ' € = <b>' + geld(r) + ' €</b>.';
      if (b === 0) return W(frage, geld(r) + ' €', [r + 1, r - 1, r + 0.1, preis].filter((x) => x > 0 && Math.abs(x - r) > 0.001).map((x) => geld(x) + ' €'), warum);
      return T(frage, geld(r), warum, { nach: '€', consigne: ['Berechne das Rückgeld.'] });
    } },
    uhr: { t: 'Uhr ablesen', gen: (b) => {
      const h = ganz(1, 11), m = zufall([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]), nm = b >= 1 && Math.random() < 0.6, hh = nm ? h + 12 : h;
      const bild = uhr(h, m, 170), frage = 'Wie spät ist es? Es ist <b>' + (nm ? 'Nachmittag' : 'Vormittag') + '</b>.';
      const warum = 'Der kleine Zeiger zeigt die Stunde (' + h + '), der große die Minuten (' + m + ')' + (nm ? '. Nachmittags zählst du weiter: ' + h + ' + 12 = ' + hh : '') + ' → <b>' + zeit(hh, m) + ' Uhr</b>.';
      if (b === 0) return W(frage, zeit(hh, m), [zeit(m / 5 || 12, h * 5 % 60), zeit(hh + 1, m), zeit(hh, (m + 30) % 60), zeit(hh - 1 || 12, m)], warum, { bild });
      return T(frage, zeitL(hh, m), warum, { bild, zahl: false, nach: 'Uhr', consigne: ['Wie spät ist es?'] });
    } },
    spanne: { t: 'Zeitspanne', gen: (b) => {
      const h1 = ganz(8, 19), m1 = zufall([0, 15, 20, 30, 40, 45]), d = zufall([30, 45, 50, 75, 90, 105, 120, 135]), e = h1 * 60 + m1 + d, h2 = Math.floor(e / 60), m2 = e % 60;
      const frage = 'Der Film beginnt um <b>' + zeit(h1, m1) + ' Uhr</b> und endet um <b>' + zeit(h2, m2) + ' Uhr</b>. Wie viele Minuten dauert er?';
      const bisVoll = m1 ? 60 - m1 : 0, hm = d >= 60 ? ' (= ' + Math.floor(d / 60) + ' h ' + (d % 60) + ' min)' : '';
      const warum = m1 && d > bisVoll ? 'Bis ' + zeit(h1 + 1, 0) + ' sind es ' + bisVoll + ' min, dann bis ' + zeit(h2, m2) + ' noch ' + (d - bisVoll) + ' min → <b>' + d + ' min</b>' + hm + '.' : 'Von ' + zeit(h1, m1) + ' bis ' + zeit(h2, m2) + ' sind es <b>' + d + ' min</b>' + hm + '.';
      const falsch = (h2 * 100 + m2) - (h1 * 100 + m1);
      if (b === 0) return W(frage, d + ' min', [falsch, d + 10, d - 15, d + 60].filter((x) => x !== d && x > 0).map((x) => x + ' min'), warum);
      return T(frage, String(d), warum, { nach: 'min', consigne: ['Berechne die Zeitspanne.'] });
    } },
    spaeter: { t: 'Wie spät ist es später?', gen: (b) => {
      const h = Math.random() < 0.15 ? 23 : ganz(7, 21), m = zufall([10, 15, 20, 30, 40, 45, 50]), d = zufall([15, 20, 30, 40, 45, 50, 75, 90]), e = (h * 60 + m + d) % (24 * 60), h2 = Math.floor(e / 60), m2 = e % 60;
      const frage = 'Es ist <b>' + zeit(h, m) + ' Uhr</b>. Wie spät ist es in <b>' + d + ' Minuten</b>?';
      const nacht = h2 < h ? ' Nach Mitternacht beginnt es wieder bei 0:00.' : '';
      const w2 = d > 60 - m ? zeit(h, m) + ' + ' + (60 - m) + ' min = ' + zeit((h + 1) % 24, 0) + ', dann + ' + (d - (60 - m)) + ' min → <b>' + zeit(h2, m2) + ' Uhr</b>.' + nacht : zeit(h, m) + ' + ' + d + ' min = <b>' + zeit(h2, m2) + ' Uhr</b>.' + nacht;
      if (b === 0) return W(frage, zeit(h2, m2), [m + d >= 60 && m + d < 100 ? h + ':' + (m + d) : zeit((h2 + 23) % 24, m2), zeit((h2 + 1) % 24, m2), zeit(h2, (m2 + 10) % 60), zeit(h, (m + d) % 60)].filter((x) => x !== zeit(h2, m2)), w2);
      return T(frage, zeitL(h2, m2), w2, { zahl: false, nach: 'Uhr', consigne: ['Wie spät ist es?'] });
    } },
  },
  test: () => [['einheit', 1], ['laenge', 2], ['lineal', 1], ['summe', 2], ['rueckgeld', 2], ['uhr', 1], ['spanne', 2], ['spaeter', 1]],
  spiel: { t: 'Einheiten-Blitz', sy: '📏', was: 'km, m, cm oder mm? Wie viel ist das? Tipp schnell.', karten: ['einheit', 'laenge', 'euroCent', 'uhr'] },
};

// ---------- Etappe 6: Figuren, Kreis und Symmetrie ----------
const FIG = [['quadrat', 'Quadrat', 4], ['rechteck', 'Rechteck', 4], ['dreieck', 'Dreieck', 3], ['kreis', 'Kreis', 0], ['fuenfeck', 'Fünfeck', 5], ['sechseck', 'Sechseck', 6]];
const EIG = [['4 gleich lange Seiten und 4 rechte Winkel', 'Quadrat'], ['2 lange und 2 kurze Seiten und 4 rechte Winkel', 'Rechteck'], ['3 Seiten und 3 Ecken', 'Dreieck'], ['keine Ecken und keine geraden Seiten', 'Kreis'], ['6 Seiten und 6 Ecken', 'Sechseck'], ['5 Seiten und 5 Ecken', 'Fünfeck']];
const ACHSEN = [['ein Quadrat', '4'], ['ein Rechteck', '2'], ['ein gleichseitiges Dreieck', '3'], ['ein Kreis', 'unendlich viele'], ['ein Herz', '1'], ['der Buchstabe H', '2'], ['der Buchstabe A', '1'], ['der Buchstabe F', '0']];
const SYM = ['A', 'H', 'M', 'O', 'T', 'U', 'V', 'W', 'X', 'Y', 'C', 'D', 'E', 'I'], UNSYM = ['F', 'G', 'J', 'L', 'N', 'P', 'Q', 'R', 'S', 'Z'];
const E6 = {
  id: 'figuren', t: 'Figuren, Kreis und Symmetrie', sy: '🔷', farbe: '#ff8ac6', ex: 'Teil 6', punkte: 10,
  imTest: [['Benenne die Figuren.'], ['Ergänze: Radius und Durchmesser.'], ['Ist die Figur symmetrisch? Wie viele Spiegelachsen hat sie?']],
  regeln: [
    { t: 'Figuren erkennen', kurz: '<b>Quadrat</b>: 4 gleiche Seiten, 4 rechte Winkel. <b>Rechteck</b>: 2 lange + 2 kurze Seiten. <b>Dreieck</b>: 3 Seiten. <b>Kreis</b>: keine Ecken.',
      html: () => lead('Zähl die <b>Seiten</b> und die <b>Ecken</b> – dann weißt du, welche Figur es ist.') +
        '<div class="pt-reihe">' + FIG.slice(0, 4).map(([a, n]) => '<figure>' + figur(a, { px: 92 }) + '<figcaption>' + n + '</figcaption></figure>').join('') + '</div>' +
        tabelle(['Figur', 'Seiten', 'Ecken', 'Besonders'], [['Quadrat', '4', '4', 'alle Seiten gleich lang, 4 rechte Winkel'], ['Rechteck', '4', '4', '2 lange, 2 kurze Seiten, 4 rechte Winkel'], ['Dreieck', '3', '3', '–'], ['Kreis', '–', '0', 'ganz rund']]) +
        achtung('Jedes Quadrat ist auch ein Rechteck – aber nicht jedes Rechteck ist ein Quadrat.'),
      aufgaben: ['name', 'eigenschaft', 'ecken'] },
    { t: 'Der Kreis: Mittelpunkt, Radius, Durchmesser', kurz: '<b>M</b> = Mittelpunkt. <b>Radius r</b>: von M zum Rand. <b>Durchmesser d = 2 · r</b>.',
      html: () => lead('Jeder Punkt auf dem Kreis ist gleich weit vom <b>Mittelpunkt M</b> entfernt.') +
        '<div class="pt-reihe">' + kreisMass('r', 'r = 3', 'cm') + kreisMass('d', 'd = 6', 'cm') + '</div>' +
        regeln(['<b>Radius r</b>: von M bis zum Rand', '<b>Durchmesser d</b>: quer durch den Kreis, durch M', '<b>d = 2 · r</b> und <b>r = d : 2</b> → r = 3 cm, d = 6 cm']) +
        trick('Beim Zirkel stellst du den <b>Radius</b> ein.') +
        soTest('Ergänze.', '', 'r = 6 cm → d = ?', 'd = 12 cm'),
      aufgaben: ['begriff', 'kreisD', 'kreisR'] },
    { t: 'Symmetrie', kurz: '<b>Spiegelachse</b>: Falten – beide Hälften decken sich. Quadrat 4 Achsen, Rechteck 2, Kreis unendlich viele.',
      html: () => lead('Eine Figur ist <b>symmetrisch</b>, wenn du sie so falten kannst, dass beide Hälften genau aufeinander liegen. Die Faltlinie heißt <b>Spiegelachse</b>.') +
        '<p class="pt-buchst">A H M O T U <s>F</s> <s>L</s> <s>R</s> <s>S</s></p>' +
        tabelle(['Figur', 'Quadrat', 'Rechteck', 'gleichseitiges Dreieck', 'Kreis'], [['Spiegelachsen', '4', '2', '3', 'unendlich viele']]) +
        achtung('Beim Rechteck sind die Diagonalen <b>keine</b> Spiegelachsen – falte es und du siehst es.'),
      aufgaben: ['symmetrisch', 'achsen'] },
  ],
  karten: {
    name: { t: 'Figur benennen', gen: () => { const [a, n] = zufall(FIG); return W('Wie heißt diese Figur?', n, FIG.map((f) => f[1]), n === 'Kreis' ? 'Keine Ecken, ganz rund → <b>Kreis</b>.' : 'Zähl die Seiten und Ecken → <b>' + n + '</b>.', { bild: figur(a, { farbe: zufall(['#5ec8ff', '#ff8ac6', '#7dffb0', '#ffd166']), px: 130 }) }); } },
    eigenschaft: { t: 'Eigenschaften', gen: () => { const [e, n] = zufall(EIG); return W('Welche Figur hat <b>' + e + '</b>?', n, EIG.map((x) => x[1]), '<b>' + n + '</b>: ' + e + '.'); } },
    ecken: { t: 'Ecken und Seiten', gen: (b) => {
      const [, n, e] = zufall(FIG.filter((f) => f[2])), was = zufall(['Ecken', 'Seiten']);
      if (b === 0) return W('Wie viele <b>' + was + '</b> hat ein ' + n + '?', e, [e + 1, e - 1, e + 2, 0], 'Ein ' + n + ' hat <b>' + e + '</b> Seiten und ' + e + ' Ecken.');
      return T('Wie viele <b>' + was + '</b> hat ein ' + n + '?', String(e), 'Ein ' + n + ' hat <b>' + e + '</b> Seiten und ' + e + ' Ecken.', { consigne: ['Ergänze.'] });
    } },
    begriff: { t: 'Radius oder Durchmesser?', gen: () => { const d = Math.random() < 0.5; return W('Wie heißt die rote Strecke?', d ? 'Durchmesser' : 'Radius', ['Radius', 'Durchmesser', 'Mittelpunkt', 'Kreisrand'], d ? 'Die Strecke geht quer durch den Kreis und durch M → <b>Durchmesser</b>.' : 'Die Strecke geht von M bis zum Rand → <b>Radius</b>.', { bild: kreisMass(d ? 'd' : 'r', '?', '') }); } },
    kreisD: { t: 'Durchmesser berechnen', gen: (b) => {
      const r = b >= 2 && Math.random() < 0.3 ? ganz(2, 9) + 0.5 : ganz(2, 12), d = r * 2;
      const warum = 'd = 2 · r = 2 · ' + zahl(r) + ' cm = <b>' + zahl(d) + ' cm</b>.';
      if (b === 0) return W('Der Radius ist <b>' + zahl(r) + ' cm</b>. Wie groß ist der Durchmesser?', zahl(d) + ' cm', [r / 2, r, r + 2].map((x) => zahl(x) + ' cm'), warum, { bild: kreisMass('r', zahl(r), 'cm') });
      return T('Der Radius ist <b>' + zahl(r) + ' cm</b>. Wie groß ist der Durchmesser?', zahl(d), warum, { nach: 'cm', consigne: ['Berechne den Durchmesser.'] });
    } },
    kreisR: { t: 'Radius berechnen', gen: (b) => {
      const r = b >= 2 && Math.random() < 0.3 ? ganz(2, 9) + 0.5 : ganz(2, 12), d = r * 2;
      const warum = 'r = d : 2 = ' + zahl(d) + ' cm : 2 = <b>' + zahl(r) + ' cm</b>.';
      if (b === 0) return W('Der Durchmesser ist <b>' + zahl(d) + ' cm</b>. Wie groß ist der Radius?', zahl(r) + ' cm', [d * 2, d, r + 1].map((x) => zahl(x) + ' cm'), warum, { bild: kreisMass('d', zahl(d), 'cm') });
      return T('Der Durchmesser ist <b>' + zahl(d) + ' cm</b>. Wie groß ist der Radius?', zahl(r), warum, { nach: 'cm', consigne: ['Berechne den Radius.'] });
    } },
    achsen: { t: 'Spiegelachsen zählen', gen: () => { const [f, n] = zufall(ACHSEN); return W('Wie viele Spiegelachsen hat <b>' + f + '</b>?', n, ['0', '1', '2', '3', '4', 'unendlich viele'], f[0].toUpperCase() + f.slice(1) + ' hat <b>' + n + '</b> Spiegelachse' + (n === '1' ? '' : 'n') + '.'); } },
    symmetrisch: { t: 'Symmetrische Buchstaben', gen: (b) => {
      if (b < 2) { const s = zufall(SYM); return W('Welcher Buchstabe ist <b>symmetrisch</b>?', s, mischen(UNSYM).slice(0, 3), '<b>' + s + '</b> kannst du falten, sodass beide Hälften aufeinander liegen.'); }
      const ja = mischen(SYM).slice(0, ganz(2, 3)), nein = mischen(UNSYM).slice(0, 6 - ja.length);
      return { typ: 'wahl', mehrfach: true, frage: 'Tipp <b>alle</b> symmetrischen Buchstaben an.', optionen: mischen([...ja, ...nein]), richtig: ja, warum: 'Symmetrisch: <b>' + ja.join(', ') + '</b>. Bei ' + nein.join(', ') + ' passen die Hälften nicht aufeinander.', consigne: ['Welche Buchstaben sind symmetrisch?'] };
    } },
  },
  test: () => [['name', 1], ['eigenschaft', 1], ['ecken', 1], ['kreisD', 2], ['kreisR', 1], ['begriff', 1], ['achsen', 1], ['symmetrisch', 2]],
};

export default {
  code: 'TEST-MA1', fach: 'ma', nr: 1, titel: 'Zahlen, Rechnen, Größen, Figuren', thema: 'Zahlen bis 1.000.000, Rechnen, Größen und Figuren', a1: '#0e9aa7', a2: '#4fc7d4', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Kappe „Million“', { art: 'kopf', sy: '🔢', wert: 'cap', farbe: '#0e9aa7' }],
};
