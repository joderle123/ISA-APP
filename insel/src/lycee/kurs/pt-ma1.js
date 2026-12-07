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
// Erklär-Bausteine: Schritte zum Nachmachen und ein vorgerechnetes Beispiel mit allen Zwischenschritten
const SO = (schritte) => '<div class="pf-regeln"><p><b>So gehst du vor:</b></p>' + schritte.map((s, i) => '<p>' + (i + 1) + '. ' + s + '</p>').join('') + '</div>';
const BSP = (titel, zeilen) => '<div class="pf-regeln pt-bsp"><p><b>✏️ Beispiel: ' + titel + '</b></p>' + zeilen.map((z) => '<p>' + z + '</p>').join('') + '</div>';

// ---------- Etappe 1: Große Zahlen ----------
const E1 = {
  id: 'zahlen', t: 'Große Zahlen', sy: '🔢', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 10,
  imTest: [['Welchen Wert hat die unterstrichene Ziffer?'], ['Schreib die Zahl in Ziffern.'], ['Setze < oder > ein. Ordne die Zahlen.']],
  regeln: [
    { t: 'Die Stellenwerttafel', kurz: 'Von rechts: <b>E · Z · H · T · ZT · HT</b>. Der Punkt trennt die Tausender: 347.025.',
      html: () => lead('Eine <b>Ziffer</b> ist ein Zeichen von 0 bis 9. Eine Zahl besteht aus Ziffern. Jede Ziffer steht an ihrer <b>Stelle</b>.') +
        stellentafel([347025]) +
        SO(['Zähl die Ziffern <b>von rechts</b>.', 'Die 1. Stelle sind die Einer (E), dann kommen Zehner (Z), Hunderter (H), Tausender (T), Zehntausender (ZT), Hunderttausender (HT).', 'Der Name der Stelle ist die Antwort.']) +
        BSP('Wo steht die 7 in 347.025?', ['Von rechts: 5 → E, 2 → Z, 0 → H, <b>7 → T</b>', 'Die 7 steht bei den <b>Tausendern</b>.']) +
        achtung('Immer <b>von rechts</b> zählen, nicht von links.') +
        trick('Ab 1.000 trennt ein Punkt immer drei Ziffern: 1.000.000 = eine Million. Direkt links vom ersten Punkt stehen die Tausender.') +
        soTest('An welcher Stelle steht die Ziffer 7?', '', B(markiere(347025, 3)), 'Tausender (T)'),
      aufgaben: ['stelle', 'stelle'] },
    { t: 'Der Wert einer Ziffer', kurz: '<b>Wert = Ziffer · Stellenwert</b>: die 7 in 347.025 ist 7.000 wert.',
      html: () => lead('Der <b>Wert</b> sagt, wie viel eine Ziffer an ihrer Stelle zählt. Die 5 in 50 ist 50 wert, die 5 in 500 ist 500 wert.') +
        tabelle(['Stelle', 'HT', 'ZT', 'T', 'H', 'Z', 'E'], [['Stellenwert', '100.000', '10.000', '1.000', '100', '10', '1']]) +
        SO(['Such die Stelle der Ziffer (von rechts zählen).', 'Lies in der Tabelle den Stellenwert ab.', 'Rechne <b>Ziffer · Stellenwert</b>.']) +
        BSP('Welchen Wert hat die 4 in 54.900?', ['Von rechts: 0 → E, 0 → Z, 9 → H, <b>4 → T</b>', 'Stellenwert von T: 1.000', '4 · 1.000 = <b>4.000</b>']) +
        achtung('Gefragt ist der <b>Wert</b>, nicht die Stelle: Antworte mit einer Zahl (4.000), nicht mit „Tausender“.') +
        soTest('Welchen Wert hat die unterstrichene Ziffer?', '', B(markiere(62815, 2)), '800'),
      aufgaben: ['wert', 'wert'] },
    { t: 'In Ziffern schreiben – die Null hält den Platz', kurz: 'Vor „tausend“ die Zahl, danach immer <b>drei</b> Ziffern: fünfundvierzigtausendsechzig = <b>45.060</b>.',
      html: () => lead('Ein <b>Zahlwort</b> ist eine Zahl in Buchstaben. Du schreibst sie in Ziffern.') +
        SO(['Such das Wort „<b>tausend</b>“. Schreib die Zahl davor in Ziffern.', 'Setz einen Punkt.', 'Schreib den Rest mit <b>genau drei</b> Ziffern. Wo nichts ist, steht eine <b>0</b>.']) +
        BSP('fünfundvierzigtausendsechzig', ['vor „tausend“: fünfundvierzig → <b>45</b>', 'nach „tausend“: sechzig → 60 → drei Ziffern: <b>060</b>', 'zusammen: <b>45.060</b>']) +
        achtung('Ohne die Null wird die Zahl falsch: 45.60 gibt es nicht, und 4.560 ist viel kleiner als 45.060.') +
        trick('Stehen die Stellen schon da (3 HT · 0 ZT · 7 T · 5 H · 0 Z · 0 E), schreib die Ziffern der Reihe nach: <b>307.500</b>.') +
        soTest('Schreib die Zahl in Ziffern.', '', 'einhundertfünftausend', '105.000'),
      aufgaben: ['ziffern', 'bauen'] },
    { t: 'Vergleichen und ordnen', kurz: 'Mehr Stellen = größer. Sonst <b>von links</b> vergleichen. Die Spitze von &lt; zeigt zur kleineren Zahl.',
      html: () => lead('<b>&lt;</b> heißt „ist kleiner als“. <b>&gt;</b> heißt „ist größer als“. Die Spitze zeigt immer zur kleineren Zahl.') +
        SO(['Zähl die Stellen. Mehr Stellen = größere Zahl.', 'Gleich viele Stellen? Vergleich die Ziffern <b>von links</b>, bis zwei verschieden sind.', 'Die größere Ziffer gehört zur größeren Zahl. Setz das Zeichen.']) +
        BSP('34.800 ▢ 34.250', ['Beide Zahlen haben 5 Stellen.', 'Von links: 3 = 3, 4 = 4, dann <b>8</b> und <b>2</b>.', '8 &gt; 2, also: <b>34.800 &gt; 34.250</b>']) +
        achtung('Nicht nur die erste Ziffer anschauen: 9.900 beginnt mit 9, ist aber kleiner als 12.500 (nur 4 Stellen).') +
        trick('Das Maul vom Krokodil (&lt; &gt;) ist offen zur größeren Zahl.') +
        soTest('Ordne die Zahlen von klein nach groß.', '', '12.500 · 9.900 · 34.200', '9.900 &lt; 12.500 &lt; 34.200'),
      aufgaben: ['vergleich', 'ordnen', 'vergleich'] },
    { t: 'Den Zahlenstrahl ablesen', kurz: 'Erst ausrechnen, wie viel <b>ein Schritt</b> ist. Dann die Schritte bis zum Pfeil zählen.',
      html: () => lead('Ein <b>Zahlenstrahl</b> ist eine Linie mit Zahlen. Die Striche haben immer den gleichen Abstand. Von Strich zu Strich ist ein <b>Schritt</b>.') +
        zahlenstrahl(0, 100000, 10000, [[70000, '?']]) +
        SO(['Such zwei Zahlen, die dastehen, z. B. 0 und 50.000.', 'Zähl die Schritte dazwischen. Teil: So viel ist ein Schritt.', 'Zähl die Schritte bis zum Pfeil und rechne.']) +
        BSP('der Pfeil im Bild', ['Von 0 bis 50.000 sind es 5 Schritte.', '50.000 : 5 = 10.000 → ein Schritt ist <b>10.000</b>.', 'Der Pfeil steht 7 Schritte nach 0: 7 · 10.000 = <b>70.000</b>']) +
        achtung('Zähl die <b>Schritte</b>, nicht die Striche. Der Strich bei 0 ist kein Schritt.') +
        soTest('Welche Zahl zeigt der Pfeil?', '', 'Pfeil wie im Bild oben', '70.000'),
      aufgaben: ['strahl', 'strahl'] },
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
      // Begründung: x gegen den Nachbarn y (Stellen zählen, sonst von links vergleichen)
      const grund = (x, y) => { const sx = String(x), sy = String(y); if (sx.length > sy.length) return Z(x) + ' hat ' + sx.length + ' Stellen, ' + Z(y) + ' nur ' + sy.length + '.'; if (sx.length < sy.length) return Z(x) + ' hat nur ' + sx.length + ' Stellen, ' + Z(y) + ' hat ' + sy.length + '.'; let i = 0; while (sx[i] === sy[i]) i++; return Z(x) + ' und ' + Z(y) + ' haben gleich viele Stellen. Von links ist die ' + (i + 1) + '. Ziffer verschieden: ' + sx[i] + (sx[i] > sy[i] ? ' &gt; ' : ' &lt; ') + sy[i] + '.'; };
      if (b === 0) return W('Welche Zahl ist die <b>größte</b>?', Z(auf[3]), auf.slice(0, 3).map(Z), grund(auf[3], auf[2]) + ' Also ist <b>' + Z(auf[3]) + '</b> die größte Zahl.', { optionen: mischen(zs.map(Z)) });
      if (b === 1) return W('Welche Zahl ist die <b>kleinste</b>?', Z(auf[0]), auf.slice(1).map(Z), grund(auf[0], auf[1]) + ' Also ist <b>' + Z(auf[0]) + '</b> die kleinste Zahl.', { optionen: mischen(zs.map(Z)) });
      return { typ: 'kacheln', frage: 'Ordne von <b>klein</b> nach <b>groß</b>.', kacheln: mischen(zs.map(Z)), folge: auf.map(Z), warum: 'Erst die Stellen zählen, dann von links vergleichen: <b>' + auf.map(Z).join(' &lt; ') + '</b>', consigne: ['Ordne die Zahlen von klein nach groß.'] };
    } },
    strahl: { t: 'Zahlenstrahl ablesen', gen: (b) => {
      const k = zufall([1000, 10000, 100000]), a = k === 100000 ? 0 : ganz(0, 3) * 10 * k, v = a + zufall([1, 2, 3, 4, 6, 7, 8, 9]) * k;
      const bild = zahlenstrahl(a, a + 10 * k, k, [[v, '?']]);
      const n = Math.round((v - a) / k);
      const warum = 'Von ' + Z(a) + ' bis ' + Z(a + 5 * k) + ' sind es 5 Schritte → ein Schritt ist ' + Z(k) + '. Der Pfeil steht ' + n + (n === 1 ? ' Schritt' : ' Schritte') + ' nach ' + Z(a) + ': ' + (a ? Z(a) + ' + ' : '') + n + ' · ' + Z(k) + ' = <b>' + Z(v) + '</b>.';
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
      html: () => lead('<b>Runden</b> heißt: Du ersetzt eine Zahl durch eine runde Zahl in der Nähe. Das Zeichen <b>≈</b> heißt „ungefähr“.') +
        SO(['Such die <b>Rundungsstelle</b>, z. B. die Hunderter.', 'Schau die Ziffer <b>direkt rechts</b> daneben an.', '0, 1, 2, 3, 4 → <b>abrunden</b>: Die Rundungsstelle bleibt.<br>5, 6, 7, 8, 9 → <b>aufrunden</b>: Die Rundungsstelle wird 1 größer.', 'Alle Stellen rechts davon werden <b>0</b>.']) +
        BSP('3.472 auf Hunderter', ['Hunderter-Ziffer: 3.<b>4</b>72', 'rechts daneben steht die <b>7</b> → aufrunden', 'Die 4 wird 5, dahinter Nullen: 3.472 ≈ <b>3.500</b>']) +
        achtung('Nur die <b>eine</b> Ziffer rechts daneben zählt: 3.449 auf Hunderter → rechts von der 4 steht eine 4 → abrunden: <b>3.400</b>.') +
        soTest('Runde auf Hunderter.', '', '486', '486 ≈ 500'),
      aufgaben: ['aufab', 'aufab'] },
    { t: 'Auf Zehner, Hunderter, Tausender runden', kurz: 'Alle Stellen rechts von der Rundungsstelle werden <b>0</b>: 48.651 ≈ 49.000.',
      html: () => lead('Die gleiche Zahl kann man auf Zehner, Hunderter oder Tausender runden. Die Stellen links bleiben, rechts kommen <b>Nullen</b>.') +
        tabelle(['Zahl', 'auf Zehner', 'auf Hunderter', 'auf Tausender'], [['3.472', '3.470', '3.500', '3.000'], ['48.651', '48.650', '48.700', '49.000']]) +
        BSP('48.651 auf Tausender', ['Tausender-Ziffer: 4<b>8</b>.651', 'rechts daneben steht die <b>6</b> → aufrunden: Die 8 wird 9.', 'dahinter Nullen: 48.651 ≈ <b>49.000</b>']) +
        achtung('Wird eine <b>9</b> aufgerundet, wird sie 0 und die Stelle links wird 1 größer: 3.962 auf Hunderter ≈ <b>4.000</b>.') +
        zahlenstrahl(40, 50, 1, [[47, '47']]) +
        trick('Am Zahlenstrahl siehst du es: 47 liegt näher bei <b>50</b> als bei 40. Darum: 47 ≈ 50.') +
        soTest('Runde auf Zehner, Hunderter und Tausender.', '', '7.385', '7.390 · 7.400 · 7.000'),
      aufgaben: ['runden', 'strahlR', 'runden'] },
    { t: 'Vorgänger und Nachfolger', kurz: '<b>Vorgänger = − 1, Nachfolger = + 1.</b> Achtung bei 9: 8.999 + 1 = 9.000.',
      html: () => lead('Der <b>Vorgänger</b> ist die Zahl direkt davor. Der <b>Nachfolger</b> ist die Zahl direkt danach.') +
        SO(['Nachfolger: Rechne <b>+ 1</b>.', 'Vorgänger: Rechne <b>− 1</b>.', 'Schau auf das Ende der Zahl: Bei 9 (für + 1) oder 0 (für − 1) ändert sich auch die Stelle davor.']) +
        tabelle(['Vorgänger', 'Zahl', 'Nachfolger'], [['4.599', '<b>4.600</b>', '4.601'], ['8.998', '<b>8.999</b>', '9.000'], ['39.999', '<b>40.000</b>', '40.001']]) +
        BSP('Vorgänger von 40.000', ['Zähl rückwärts: 40.000 → 39.999', 'Aus den vier Nullen werden Neunen, die 4 wird 3.', 'Vorgänger: <b>39.999</b>']) +
        achtung('Nachfolger von 99.999 ist <b>100.000</b>. Die Zahl bekommt eine Stelle mehr.') +
        soTest('Schreib den Vorgänger und den Nachfolger.', '', '___ · 7.000 · ___', '6.999 · 7.000 · 7.001'),
      aufgaben: ['nachfolger', 'vorgaenger'] },
    { t: 'Zahlenfolgen fortsetzen', kurz: 'Erst die <b>Regel</b> finden (den Abstand), dann weiterrechnen: 250, 500, 750, <b>1.000</b>.',
      html: () => lead('Eine <b>Zahlenfolge</b> ist eine Reihe von Zahlen mit einer festen <b>Regel</b>, z. B. „immer + 20“.') +
        SO(['Rechne von der 1. zur 2. Zahl: plus? minus? mal 2?', 'Prüf die Regel bei der 2. und 3. Zahl. Sie muss wieder stimmen.', 'Rechne die Regel mit der letzten Zahl.']) +
        regeln(['20, 40, 60, 80 → immer <b>+ 20</b> → 100', '900, 800, 700 → immer <b>− 100</b> → 600']) +
        BSP('3, 6, 12, 24, …', ['3 → 6: + 3? Oder · 2?', 'Prüfen: 6 → 12 ist + 6, nicht + 3. Aber 6 · 2 = 12 ✓ und 12 · 2 = 24 ✓', 'Regel <b>· 2</b>: 24 · 2 = <b>48</b>']) +
        achtung('Prüf die Regel immer an <b>zwei</b> Paaren. Bei 3, 6, 12 stimmt „+ 3“ nur beim ersten Paar.') +
        soTest('Setze die Zahlenfolge fort.', '', '250, 500, 750, …', '1.000 (Regel: + 250)'),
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
      const warum = name + '-Ziffer: ' + markiere(m, q + 1) + '. Rechts daneben steht die <b>' + d + '</b> → ' + (d >= 5 ? 'aufrunden' : 'abrunden') + ', dahinter Nullen: ' + Z(m) + ' ≈ <b>' + Z(r) + '</b>.';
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
// Kopfrechnen in Schritten: zweite Zahl in H, Z, E zerlegen (Nullen weglassen)
const teile = (c) => [Math.floor(c / 100) * 100, Math.floor(c / 10) % 10 * 10, c % 10].filter((x) => x);
function schritte(a, c, vz) {
  let x = a; const out = [];
  teile(c).forEach((t, i) => { const y = x + vz * t; out.push((i ? '' : a + ' ') + (vz > 0 ? '+ ' : '− ') + t + ' = ' + y); x = y; });
  return out.join(' → ').replace(/ = (\d+)$/, '');
}
const SCHWER = [[6, 7], [7, 8], [8, 9], [6, 8], [7, 7], [8, 8], [6, 9], [7, 9], [9, 9], [4, 7], [6, 6], [3, 8]];
const E3 = {
  id: 'kopf', t: 'Kopfrechnen', sy: '🧠', farbe: '#7dffb0', ex: 'Teil 3', punkte: 12,
  imTest: [['Rechne im Kopf.'], ['Rechne geschickt.'], ['Das kleine Einmaleins.']],
  regeln: [
    { t: 'Plus und minus im Kopf', kurz: 'Die zweite Zahl zerlegen: erst die <b>Hunderter</b>, dann die <b>Zehner</b>, dann die <b>Einer</b>.',
      html: () => lead('Im Kopf rechnest du in kleinen Schritten. Du zerlegst die zweite Zahl in Hunderter, Zehner und Einer.') +
        SO(['Zerlege die zweite Zahl: 236 = 200 + 30 + 6.', 'Rechne zuerst die Hunderter, dann die Zehner, dann die Einer.', 'Merk dir jedes Zwischenergebnis (oder schreib es klein auf).']) +
        BSP('347 + 236 und 530 − 240', ['347 + 200 = 547 → 547 + 30 = 577 → 577 + 6 = <b>583</b>', '530 − 200 = 330 → 330 − 40 = <b>290</b>']) +
        achtung('Beim Minus ziehst du <b>alle</b> Teile ab: 530 − 240 heißt − 200 und dann − 40 (nicht + 40).') +
        trick('Über den Zehner? Erst bis zur runden Zahl, dann den Rest: 68 + 5 = 68 + 2 + 3 = 73.') +
        soTest('Rechne im Kopf.', '', '456 + 328', '456 + 300 = 756 → 776 → <b>784</b>'),
      aufgaben: ['plus', 'minus'] },
    { t: 'Ergänzen: Wie viel fehlt?', kurz: 'In Sprüngen nach oben: 460 → 500 (40) → 1.000 (500) → zusammen <b>540</b>.',
      html: () => lead('<b>Ergänzen</b> heißt: Du suchst, wie viel bis zu einer Zahl fehlt. Du springst nach oben, immer zur nächsten runden Zahl.') +
        SO(['Spring zum nächsten <b>Zehner</b>.', 'Spring zum nächsten <b>Hunderter</b>.', 'Spring bis zum <b>Ziel</b>.', 'Zähl alle Sprünge zusammen.']) +
        BSP('Wie viel fehlt von 214 bis 1.000?', ['214 → 220: <b>6</b>', '220 → 300: <b>80</b>', '300 → 1.000: <b>700</b>', '6 + 80 + 700 = <b>786</b>']) +
        achtung('Zähl am Ende <b>alle</b> Sprünge zusammen, nicht nur den letzten. Probe: 214 + 786 = 1.000 ✓') +
        soTest('Ergänze.', '', '460 + ___ = 1.000', '460 → 500 (40) → 1.000 (500) → <b>540</b>'),
      aufgaben: ['ergaenzen', 'ergaenzen'] },
    { t: 'Geschickt rechnen: runden und korrigieren', kurz: 'Fast runde Zahlen erst runden, dann korrigieren: <b>456 + 198 = 456 + 200 − 2</b>.',
      html: () => lead('Mit Zahlen knapp unter einem Hunderter (198, 299) ist es leichter, wenn du erst <b>rundest</b> und dann <b>korrigierst</b>.') +
        SO(['Runde die schwere Zahl zum Hunderter: 198 → 200. Das sind 2 zu viel.', 'Rechne mit der runden Zahl.', 'Korrigiere: Bei <b>plus</b> ziehst du die 2 wieder ab. Bei <b>minus</b> zählst du die 2 wieder dazu.']) +
        BSP('456 + 198 und 500 − 198', ['456 + 200 = 656 → 656 − 2 = <b>654</b>', '500 − 200 = 300 → 300 + 2 = <b>302</b>']) +
        achtung('Beim Minus korrigierst du andersherum: Du hast 2 zu viel abgezogen → <b>+ 2</b>.') +
        soTest('Rechne geschickt.', '', '299 + 299', '300 + 300 = 600 → 600 − 2 = <b>598</b>'),
      aufgaben: ['geschickt', 'geschickt'] },
    { t: 'Mal und geteilt durch 10, 100, 1.000', kurz: '· 10/100/1.000 → <b>1/2/3 Nullen anhängen</b>. : 10/100/1.000 → Nullen <b>streichen</b>.',
      html: () => lead('Mal 10 heißt: zehnmal so viel. Jede Ziffer rückt eine Stelle nach links, hinten kommt eine 0 dazu.') +
        SO(['Zähl die Nullen von 10, 100 oder 1.000: 1, 2 oder 3.', 'Bei <b>mal</b>: Häng so viele Nullen hinten an.', 'Bei <b>geteilt</b>: Streich so viele Nullen hinten weg.']) +
        tabelle(['', '· 10', '· 100', '· 1.000'], [['34', '340', '3.400', '34.000']]) +
        BSP('34 · 100 und 47.000 : 1.000', ['100 hat 2 Nullen → 34 und 00 → <b>3.400</b>', '1.000 hat 3 Nullen → 47.000 ohne 000 → <b>47</b>']) +
        achtung('Die Nullen in der Zahl bleiben stehen: 50 · 100 = 50 und 00 = <b>5.000</b> (nicht 500).') +
        soTest('Rechne.', '', '72 · 1.000', '<b>72.000</b>'),
      aufgaben: ['mal10', 'durch10'] },
    { t: 'Das kleine Einmaleins', kurz: '<b>7 · 8 = 8 · 7 = 56.</b> Weißt du es nicht, rechne über eine Nachbar-Aufgabe.',
      html: () => lead('Das <b>kleine Einmaleins</b> sind alle Mal-Aufgaben bis 10 · 10. Du brauchst es auch für Geteilt-Aufgaben.') +
        SO(['Weißt du es nicht sofort? <b>Tausch</b> die Zahlen: 8 · 3 = 3 · 8.', 'Nimm eine <b>Nachbar-Aufgabe</b>, die du kennst (· 2, · 5, · 10), und rechne weiter.', 'Bei <b>geteilt</b> fragst du: Welche Zahl mal 8 gibt 56?']) +
        BSP('7 · 8 und 56 : 8', ['5 · 8 = 40 → 6 · 8 = 48 → 7 · 8 = 48 + 8 = <b>56</b>', '56 : 8 → ? · 8 = 56 → 7 · 8 = 56 → <b>7</b>']) +
        tabelle(['schwer', '6 · 7', '7 · 8', '8 · 9', '6 · 8', '7 · 9'], [['=', '42', '56', '72', '48', '63']]) +
        achtung('Nicht raten! Diese werden oft verwechselt: 6 · 8 = <b>48</b>, 6 · 9 = <b>54</b>, 7 · 8 = <b>56</b>.') +
        soTest('Das kleine Einmaleins.', '', '8 · 9', '<b>72</b>'),
      aufgaben: ['einmaleins', 'einmaleins', 'geteilt'] },
  ],
  karten: {
    plus: { t: 'Plus bis 1.000', gen: (b) => {
      const a = ganz(12, 68) * 10 + ganz(0, 9), c = ganz(11, Math.min(99, Math.floor((990 - a) / 10))) * 10 + ganz(0, 9), s = a + c;
      const warum = 'Zerlege ' + c + ' = ' + teile(c).join(' + ') + ': ' + schritte(a, c, 1) + ' = <b>' + Z(s) + '</b>.';
      if (b === 0) return W(B(a + ' + ' + c + ' = ?'), Z(s), [s - 10, s + 10, s - 100, s + 1].map(Z), warum);
      return T(B(a + ' + ' + c + ' = ?'), Z(s), warum, { consigne: ['Rechne im Kopf.'] });
    } },
    minus: { t: 'Minus bis 1.000', gen: (b) => {
      const a = ganz(30, 99) * 10 + ganz(0, 9), c = ganz(11, Math.floor(a / 10) - 5) * 10 + ganz(0, 9), d = a - c;
      const warum = 'Zerlege ' + c + ' = ' + teile(c).join(' + ') + ': ' + schritte(a, c, -1) + ' = <b>' + Z(d) + '</b>.';
      if (b === 0) return W(B(a + ' − ' + c + ' = ?'), Z(d), [d + 10, d - 10, d + 100, Math.abs((a % 10) - (c % 10)) + Math.floor(d / 10) * 10].filter((x) => x !== d).map(Z), warum);
      return T(B(a + ' − ' + c + ' = ?'), Z(d), warum, { consigne: ['Rechne im Kopf.'] });
    } },
    ergaenzen: { t: 'Ergänzen', gen: (b) => {
      const ziel = zufall([100, 1000, 1000, 500]), a = ziel === 100 ? ganz(12, 88) : ganz(Math.round(ziel / 10), ziel - 11), r = ziel - a;
      const frage = 'Wie viel fehlt von ' + B(Z(a)) + ' bis ' + B(Z(ziel)) + '?';
      const halte = [Math.ceil(a / 10) * 10, Math.ceil(a / 100) * 100, ziel].filter((x, i, l) => x > a && x <= ziel && l.indexOf(x) === i);
      let x0 = a; const spr = halte.map((h) => { const t = Z(x0) + ' → ' + Z(h) + ': ' + Z(h - x0); x0 = h; return t; });
      const warum = spr.join(' · ') + (halte.length > 1 ? ' → zusammen <b>' + Z(r) + '</b>.' : ' → <b>' + Z(r) + '</b>.') + ' Probe: ' + Z(a) + ' + ' + Z(r) + ' = ' + Z(ziel) + '.';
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
// Rechenweg Spalte für Spalte (für die Erklärung nach einer falschen Antwort)
const SPN = ['E', 'Z', 'H', 'T', 'ZT', 'HT'];
function plusWeg(a, c) {
  const A = String(a), C = String(c), n = Math.max(A.length, C.length), out = []; let ue = 0;
  for (let i = 0; i < n; i++) {
    const x = +(A[A.length - 1 - i] || 0), y = C[C.length - 1 - i], sum = x + (y ? +y : 0) + ue;
    out.push(SPN[i] + ': ' + (!y && !ue ? x : x + (y ? ' + ' + y : '') + (ue ? ' + 1' : '') + ' = ' + sum + (sum >= 10 ? ' → ' + (sum % 10) + ' hin, 1 im Sinn' : '')));
    ue = sum >= 10 ? 1 : 0;
  }
  if (ue) out.push(SPN[n] + ': 1');
  return out.join(' · ');
}
function minusWeg(a, c) {
  const A = String(a), C = String(c), out = []; let bo = 0;
  for (let i = 0; i < A.length; i++) {
    const d = +A[A.length - 1 - i], y = +(C[C.length - 1 - i] || 0), x = d - bo;
    if (x < 0) { out.push(SPN[i] + ': die 0 hat abgegeben → borgen: 10 − 1 = 9, 9 − ' + y + ' = ' + (9 - y)); bo = 1; }
    else if (x < y) { out.push(SPN[i] + ': ' + x + ' − ' + y + ' geht nicht → borgen: ' + (x + 10) + ' − ' + y + ' = ' + (x + 10 - y)); bo = 1; }
    else { if (i < C.length || x || bo) out.push(SPN[i] + ': ' + x + ' − ' + y + ' = ' + (x - y)); bo = 0; }
  }
  return out.join(' · ');
}
const E4 = {
  id: 'schriftlich', t: 'Schriftlich rechnen', sy: '✏️', farbe: '#ff9f6b', ex: 'Teil 4', punkte: 8,
  imTest: [['Rechne schriftlich. Schreib die Zahlen stellengerecht untereinander.'], ['Mache zuerst einen Überschlag.']],
  regeln: [
    { t: 'Schriftlich plus mit Übertrag', kurz: '<b>Einer unter Einer</b>, von rechts rechnen. Ist eine Spalte <b>10 oder mehr</b>: Einer hinschreiben, <b>1 im Sinn</b>.',
      html: () => lead('Beim schriftlichen Rechnen schreibst du die Zahlen <b>stellengerecht</b> untereinander: Einer unter Einer, Zehner unter Zehner.') +
        SO(['Schreib die Zahlen untereinander. Die kürzere Zahl rückt nach <b>rechts</b>.', 'Fang <b>rechts</b> bei den Einern an. Rechne Spalte für Spalte.', 'Ist eine Spalte 10 oder mehr: Schreib nur die Einer hin. Die 1 ist der <b>Übertrag</b> („1 im Sinn“).', 'Rechne den Übertrag in der nächsten Spalte mit.']) +
        spaltenRechnung([3456, 1278], '+', { ergebnis: 4734, uebertrag: ' 11 ' }) +
        BSP('3.456 + 1.278', ['Einer: 6 + 8 = 14 → <b>4</b> hin, 1 im Sinn', 'Zehner: 5 + 7 + 1 = 13 → <b>3</b> hin, 1 im Sinn', 'Hunderter: 4 + 2 + 1 = <b>7</b> · Tausender: 3 + 1 = <b>4</b>', 'Ergebnis: <b>4.734</b>']) +
        achtung('Den Übertrag nicht vergessen! Ohne ihn käme 4.624 heraus. Schreib die kleine 1 über die nächste Spalte.') +
        soTest('Rechne schriftlich. Schreib die Zahlen stellengerecht untereinander.', '', '2.568 + 1.395', '<b>3.963</b>'),
      aufgaben: ['uebertrag', 'plusS'] },
    { t: 'Schriftlich minus: borgen', kurz: 'Die größere Zahl steht oben. Reicht die obere Ziffer nicht: <b>10 borgen</b>, die nächste Stelle oben wird 1 kleiner.',
      html: () => lead('Beim Minus steht die <b>größere</b> Zahl oben. Ist eine obere Ziffer zu klein, <b>borgst</b> du 10 von der Stelle links daneben.') +
        SO(['Schreib die größere Zahl oben, Einer unter Einer.', 'Rechne von rechts: oben − unten.', 'Ist oben die kleinere Ziffer: Mach sie 10 größer. Die obere Ziffer links daneben wird dafür 1 kleiner.', '<b>Probe</b>: Ergebnis + untere Zahl = obere Zahl.']) +
        spaltenRechnung([5243, 1618], '−', { ergebnis: 3625 }) +
        BSP('5.243 − 1.618', ['Einer: 3 − 8 geht nicht → borgen: 13 − 8 = <b>5</b>. Die 4 Zehner werden 3.', 'Zehner: 3 − 1 = <b>2</b>', 'Hunderter: 2 − 6 geht nicht → borgen: 12 − 6 = <b>6</b>. Die 5 Tausender werden 4.', 'Tausender: 4 − 1 = <b>3</b> → Ergebnis: <b>3.625</b>', 'Probe: 3.625 + 1.618 = 5.243 ✓']) +
        achtung('Nicht einfach „klein von groß“ rechnen! 3 − 8 ist <b>nicht</b> 5.') +
        trick('„Unterschied zwischen 2 Zahlen“ heißt: größere Zahl − kleinere Zahl.') +
        soTest('Rechne schriftlich.', '', '7.302 − 2.465', '<b>4.837</b> (Probe: 4.837 + 2.465 = 7.302)'),
      aufgaben: ['minusS', 'unterschied'] },
    { t: 'Überschlag: Kann das stimmen?', kurz: 'Vorher grob runden: 4.567 + 2.845 ≈ 4.600 + 2.800 = <b>7.400</b>.',
      html: () => lead('Ein <b>Überschlag</b> ist eine schnelle, ungefähre Rechnung. Damit merkst du sofort, ob dein genaues Ergebnis stimmen kann.') +
        SO(['Runde beide Zahlen auf <b>Hunderter</b>.', 'Rechne mit den runden Zahlen im Kopf.', 'Vergleiche: Das genaue Ergebnis muss <b>in der Nähe</b> liegen.']) +
        BSP('4.567 + 2.845', ['Runden: 4.567 ≈ 4.600 und 2.845 ≈ 2.800', 'Überschlag: 4.600 + 2.800 = <b>7.400</b>', 'Genau gerechnet: 7.412 → liegt nah bei 7.400 ✓']) +
        achtung('Liegt dein Ergebnis weit weg vom Überschlag (z. B. 74.120 statt etwa 7.400), hast du dich verrechnet. Rechne noch einmal.') +
        soTest('Mache zuerst einen Überschlag. Rechne dann genau.', '', '8.130 − 3.980', 'Ü: 8.100 − 4.000 = 4.100 · genau: <b>4.150</b>'),
      aufgaben: ['ueberschlag', 'ueberschlag'] },
  ],
  karten: {
    uebertrag: { t: 'Übertrag', gen: () => {
      const x = ganz(3, 9), y = ganz(Math.max(1, 11 - x), 9), s = x + y;
      return W('Schriftlich plus. In der Einer-Spalte steht <b>' + x + ' + ' + y + ' = ' + s + '</b>. Was machst du?', (s % 10) + ' hinschreiben, 1 im Sinn', [Math.floor(s / 10) + ' hinschreiben, ' + (s % 10) + ' im Sinn', s + ' hinschreiben', (s % 10) + ' hinschreiben, nichts im Sinn'], 'Nur die Einer (' + (s % 10) + ') kommen in die Spalte. Der Zehner wandert als <b>1 im Sinn</b> in die nächste Spalte.');
    } },
    plusS: { t: 'Schriftlich plus', gen: (b) => {
      let a, c; do { a = ganz(1200, 7999); c = ganz(300, 9999 - a); } while (ohneUebertrag(a, c) === a + c);
      const s = a + c, bild = spaltenRechnung([a, c], '+');
      const warum = plusWeg(a, c) + ' → <b>' + Z(s) + '</b>. Überschlag: ' + Z(Math.round(a / 100) * 100) + ' + ' + Z(Math.round(c / 100) * 100) + ' ≈ ' + Z(Math.round(a / 100) * 100 + Math.round(c / 100) * 100) + '.';
      if (b === 0) return W('Rechne schriftlich. Welches Ergebnis stimmt?', Z(s), [ohneUebertrag(a, c), s + 100, s - 10, s + 1000].filter((x) => x !== s).map(Z), warum, { bild });
      return T('Rechne schriftlich.', Z(s), warum, { bild, consigne: ['Rechne schriftlich.'] });
    } },
    minusS: { t: 'Schriftlich minus', gen: (b) => {
      let a, c; do { a = ganz(3000, 9899); c = ganz(1100, a - 500); } while (kleinVonGross(a, c) === a - c);
      const d = a - c, bild = spaltenRechnung([a, c], '−');
      const warum = minusWeg(a, c) + ' → <b>' + Z(d) + '</b>. Probe: ' + Z(d) + ' + ' + Z(c) + ' = ' + Z(a) + '.';
      if (b === 0) return W('Rechne schriftlich. Welches Ergebnis stimmt?', Z(d), [kleinVonGross(a, c), d + 100, d - 10, d + 1000].filter((x) => x !== d).map(Z), warum, { bild });
      return T('Rechne schriftlich.', Z(d), warum, { bild, consigne: ['Rechne schriftlich.'] });
    } },
    unterschied: { t: 'Unterschied', gen: (b) => {
      const k = ganz(1200, 4999), g = ganz(k + 800, 9899), d = g - k, [x, y] = Math.random() < 0.5 ? [k, g] : [g, k];
      const frage = 'Wie groß ist der <b>Unterschied</b> zwischen ' + B(Z(x)) + ' und ' + B(Z(y)) + '?';
      const warum = 'Die größere Zahl kommt nach oben: ' + Z(g) + ' − ' + Z(k) + '. ' + minusWeg(g, k) + ' → <b>' + Z(d) + '</b>.';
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
    { t: 'Längen: km, m, cm, mm', kurz: '<b>1 km = 1.000 m · 1 m = 100 cm · 1 cm = 10 mm</b>. km für Wege, m für Räume, cm für Dinge auf dem Tisch, mm für ganz Kleines.',
      html: () => lead('Eine <b>Einheit</b> sagt, womit du misst: km (Kilometer), m (Meter), dm (Dezimeter), cm (Zentimeter), mm (Millimeter).') +
        regeln(['1 km = <b>1.000 m</b>', '1 m = 10 dm = <b>100 cm</b> = 1.000 mm', '1 cm = <b>10 mm</b>']) +
        SO(['Stell dir das Ding vor: Wie groß ist es ungefähr?', 'Wähle: <b>km</b> für Wege zwischen Orten, <b>m</b> für Räume, Häuser, Menschen, <b>cm</b> für Dinge auf dem Tisch, <b>mm</b> für ganz Kleines.', 'Prüf mit der Zahl: Passt das wirklich?']) +
        BSP('Ein Bus ist etwa 12 ___ lang.', ['Ein Bus ist viel länger als ein Mensch.', '12 cm wäre so kurz wie ein Stift. 12 km wäre ein langer Weg.', '→ <b>12 m</b>']) +
        achtung('Verwechsle cm und mm nicht: Eine Ameise ist etwa 5 <b>mm</b> lang. 5 cm wäre so lang wie ein Finger.') +
        soTest('Welche Einheit passt?', '', 'Ein Heft ist etwa 30 ___ lang.', '<b>cm</b>'),
      aufgaben: ['einheit', 'einheit'] },
    { t: 'Umwandeln mit der Tabelle', kurz: 'In die <b>kleinere</b> Einheit wird die Zahl <b>größer</b> (Nullen anhängen): 3 m = 300 cm. In die größere wird sie kleiner: 700 cm = 7 m.',
      html: () => lead('<b>Umwandeln</b> heißt: Du schreibst die gleiche Länge mit einer anderen Einheit. 3 m und 300 cm sind gleich lang.') +
        SO(['Schreib die Zahl in die Tabelle. Die <b>letzte</b> Ziffer kommt in die Spalte ihrer Einheit.', 'Füll mit <b>Nullen</b> auf bis zur neuen Einheit.', 'Lies die Zahl bis zur neuen Einheit ab.']) +
        tabelle(['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'], [['', '', '', '<b>3</b>', '0', '0', ''], ['<b>2</b>', '0', '0', '0', '', '', '']], 'pt-umw') +
        BSP('3 m in cm und 2 km in m', ['3 in die m-Spalte → Nullen bis cm → <b>300 cm</b>', '2 in die km-Spalte → Nullen bis m → <b>2.000 m</b>', 'Rückwärts: 300 cm → die letzte 0 in die cm-Spalte → bis m lesen → <b>3 m</b>']) +
        achtung('Prüf am Ende: kleinere Einheit → größere Zahl. 7 m sind 700 cm, nicht 7 cm.') +
        trick('Kurz: m → cm: mal 100. cm → m: geteilt durch 100.') +
        soTest('Wandle um. Benutze die Umwandlungstabelle.', '', '6 m = ___ cm', '<b>600</b> cm'),
      aufgaben: ['laenge', 'laenge'] },
    { t: 'Am Lineal messen', kurz: 'Lange Striche mit Zahlen = <b>cm</b>, kleine Striche = <b>mm</b>. 4 cm 5 mm = <b>45 mm</b>.',
      html: () => lead('Auf dem Lineal stehen bei den langen Strichen die <b>cm</b>. Die kleinen Striche dazwischen sind <b>mm</b>. Zwischen zwei Zahlen sind 10 kleine Schritte: 1 cm = 10 mm.') +
        lineal(45, 8) +
        SO(['Die Strecke beginnt bei der <b>0</b>.', 'Lies die letzte Zahl <b>vor</b> dem Ende ab: das sind die cm.', 'Zähl die kleinen Striche danach: das sind die mm.', 'In mm umrechnen: cm · 10 + mm.']) +
        BSP('die rote Strecke im Bild', ['letzte Zahl vor dem Ende: <b>4</b> → 4 cm', 'danach 5 kleine Striche → <b>5 mm</b>', '4 cm 5 mm = 40 mm + 5 mm = <b>45 mm</b>']) +
        achtung('Beim Messen beginnst du bei <b>0</b>, nicht bei 1.') +
        soTest('Miss die Strecke.', '', 'Wie lang ist die rote Strecke? Schreib in mm.', '<b>45</b> mm'),
      aufgaben: ['lineal', 'lineal'] },
    { t: 'Geld: Euro und Cent', kurz: '<b>100 ct = 1 €</b>. Nach dem Komma stehen immer <b>zwei</b> Ziffern für die Cent: 3 € 5 ct = 3,05 €.',
      html: () => lead('<b>1 € (Euro) = 100 ct (Cent).</b> Links vom Komma stehen die Euro, rechts davon die Cent – immer <b>zwei</b> Ziffern.') +
        SO(['Schreib die Euro vor das Komma.', 'Schreib die Cent mit <b>zwei</b> Ziffern hinter das Komma: 5 ct → 05.', 'Beim Zusammenrechnen: Komma unter Komma, dann rechnen wie immer.']) +
        BSP('225 ct in € und 2,45 € + 1,80 €', ['225 ct = 200 ct + 25 ct = 2 € 25 ct = <b>2,25 €</b>', '2,45 € + 1,80 €: Cent: 45 + 80 = 125 ct = 1 € 25 ct', 'Euro: 2 + 1 + 1 = 4 € → Ergebnis: <b>4,25 €</b>']) +
        achtung('3 € 5 ct ist <b>3,05 €</b>, nicht 3,5 €. (3,5 € sind 3 € 50 ct.)') +
        soTest('Wie viel kostet alles zusammen?', '', 'Ein Heft kostet 1,75 €, ein Stift kostet 0,90 €.', '<b>2,65 €</b>'),
      aufgaben: ['euroCent', 'summe'] },
    { t: 'Rückgeld berechnen', kurz: '<b>Rückgeld = bezahlt − Preis.</b> Vom Preis aus hochzählen wie an der Kasse.',
      html: () => lead('<b>Rückgeld</b> ist das Geld, das du an der Kasse zurückbekommst. Rückgeld = bezahlt − Preis.') +
        SO(['Fang beim <b>Preis</b> an.', 'Zähl hoch bis zum nächsten vollen Euro.', 'Zähl weiter hoch bis zu dem Betrag, mit dem du bezahlst.', 'Zähl beide Teile zusammen.']) +
        BSP('Preis 12,40 €, du bezahlst mit 20 €', ['12,40 € → 13,00 €: <b>0,60 €</b>', '13 € → 20 €: <b>7 €</b>', '0,60 € + 7 € = <b>7,60 €</b>']) +
        achtung('Mach immer die <b>Probe</b>: Preis + Rückgeld = bezahlt. 12,40 € + 7,60 € = 20,00 € ✓') +
        soTest('Wie viel Rückgeld bekommst du?', '', 'Du kaufst für 3,30 € ein und bezahlst mit 5 €.', '3,30 → 4,00 (0,70 €) → 5,00 (1 €) → <b>1,70 €</b>'),
      aufgaben: ['rueckgeld', 'rueckgeld'] },
    { t: 'Die Uhr ablesen', kurz: 'Kleiner Zeiger = <b>Stunde</b>, großer Zeiger = <b>Minuten</b> (jede Zahl = 5 min). Nachmittags + 12: 3 Uhr = 15 Uhr.',
      html: () => lead('Der <b>kleine</b> Zeiger zeigt die Stunde. Der <b>große</b> Zeiger zeigt die Minuten. Ein Tag hat 24 Stunden.') +
        '<div class="pt-reihe">' + uhr(8, 15, 130) + uhr(3, 40, 130) + '</div>' +
        SO(['Lies den <b>kleinen</b> Zeiger. Steht er zwischen zwei Zahlen, nimm die kleinere.', 'Lies den <b>großen</b> Zeiger: Jede Zahl auf der Uhr sind 5 Minuten (die 3 → 15 min, die 8 → 40 min).', 'Nachmittags oder abends? Rechne die Stunde <b>+ 12</b>.']) +
        BSP('die rechte Uhr, am Nachmittag', ['kleiner Zeiger: zwischen 3 und 4 → <b>3</b>', 'großer Zeiger auf der 8: 8 · 5 = <b>40 min</b>', 'nachmittags: 3 + 12 = 15 → <b>15:40 Uhr</b>']) +
        achtung('Verwechsle die Zeiger nicht. Der <b>kurze</b> Zeiger ist die Stunde.') +
        soTest('Wie spät ist es?', '', 'die linke Uhr, am Morgen', '<b>8:15 Uhr</b>'),
      aufgaben: ['uhr', 'uhr'] },
    { t: 'Zeitspanne berechnen', kurz: '<b>1 h = 60 min.</b> Zeitspanne in Sprüngen: bis zur vollen Stunde, dann ganze Stunden, dann der Rest.',
      html: () => lead('Die <b>Zeitspanne</b> ist die Zeit vom Anfang bis zum Ende. 1 h (Stunde) = 60 min (Minuten).') +
        SO(['Spring vom Anfang bis zur nächsten <b>vollen Stunde</b>.', 'Spring in ganzen Stunden weiter (je 60 min).', 'Spring die restlichen Minuten bis zum Ende.', 'Zähl alle Sprünge zusammen.']) +
        BSP('von 14:30 bis 16:15', ['14:30 → 15:00: <b>30 min</b>', '15:00 → 16:00: <b>60 min</b>', '16:00 → 16:15: <b>15 min</b>', '30 + 60 + 15 = <b>105 min</b> (= 1 h 45 min)']) +
        regeln(['<b>Wie spät ist es später?</b> 16:30 Uhr + 45 min: bis 17:00 sind es 30 min, dann noch 15 min → <b>17:15 Uhr</b>']) +
        achtung('Zeiten nicht wie normale Zahlen rechnen: 16:15 − 14:30 ist <b>nicht</b> 185 min. Eine Stunde hat nur 60 min.') +
        soTest('Berechne die Zeitspanne.', '', 'Der Film beginnt um 18:40 Uhr und endet um 20:10 Uhr.', '20 min + 60 min + 10 min = <b>90 min</b>'),
      aufgaben: ['spanne', 'spaeter'] },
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
      const falsche = c < 10 ? [geld(e + c / 10) + ' €', geld(e + 1 + c / 100) + ' €', (e * 100 + c) + ' €'] : [(e * 100 + c) + ' €', geld(c + e / 100) + ' €', geld(w + 1) + ' €'];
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
      const nm = b >= 1 && Math.random() < 0.6, h = nm ? ganz(1, 9) : ganz(7, 11), m = zufall([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]), hh = nm ? h + 12 : h;
      const tz = nm ? (hh <= 17 ? 'Nachmittag' : 'Abend') : 'Vormittag';
      const bild = uhr(h, m, 170), frage = 'Wie spät ist es? Es ist <b>' + tz + '</b>.';
      const warum = 'Der kleine Zeiger zeigt die Stunde (' + h + '). Der große Zeiger steht auf der ' + (m / 5 || 12) + ': ' + (m ? (m / 5) + ' · 5 = ' + m + ' min' : 'volle Stunde') + (nm ? '. Am ' + tz + ' rechnest du + 12: ' + h + ' + 12 = ' + hh : '') + ' → <b>' + zeit(hh, m) + ' Uhr</b>.';
      if (b === 0) return W(frage, zeit(hh, m), [zeit(m / 5 || 12, h * 5 % 60), zeit(hh + 1, m), zeit(hh, (m + 30) % 60), zeit(hh - 1 || 12, m)], warum, { bild });
      return T(frage, zeitL(hh, m), warum, { bild, zahl: false, nach: 'Uhr', consigne: ['Wie spät ist es?'] });
    } },
    spanne: { t: 'Zeitspanne', gen: (b) => {
      const h1 = ganz(8, 19), m1 = zufall([0, 15, 20, 30, 40, 45]), d = zufall([30, 45, 50, 75, 90, 105, 120, 135]), e = h1 * 60 + m1 + d, h2 = Math.floor(e / 60), m2 = e % 60;
      const frage = 'Der Film beginnt um <b>' + zeit(h1, m1) + ' Uhr</b> und endet um <b>' + zeit(h2, m2) + ' Uhr</b>. Wie viele Minuten dauert er?';
      const hm = d >= 60 ? ' (= ' + Math.floor(d / 60) + ' h' + (d % 60 ? ' ' + (d % 60) + ' min' : '') + ')' : '';
      // Sprünge: bis zur vollen Stunde, ganze Stunden, Rest
      const spr = []; let t = h1 * 60 + m1; const ende = e;
      if (m1 && Math.ceil(t / 60) * 60 <= ende) { const v = Math.ceil(t / 60) * 60; spr.push(zeit(h1, m1) + ' → ' + zeit(v / 60, 0) + ': ' + (v - t) + ' min'); t = v; }
      if (Math.floor(ende / 60) * 60 > t) { const v = Math.floor(ende / 60) * 60; spr.push(zeit(t / 60, 0) + ' → ' + zeit(v / 60, 0) + ': ' + (v - t) + ' min'); t = v; }
      if (ende > t) spr.push(zeit(Math.floor(t / 60), t % 60) + ' → ' + zeit(h2, m2) + ': ' + (ende - t) + ' min');
      const warum = spr.join(' · ') + (spr.length > 1 ? ' → zusammen <b>' + d + ' min</b>' : ' → <b>' + d + ' min</b>') + hm + '.';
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
    { t: 'Figuren erkennen', kurz: '<b>Quadrat</b>: 4 gleiche Seiten, 4 rechte Winkel. <b>Rechteck</b>: 2 lange + 2 kurze Seiten, 4 rechte Winkel. <b>Dreieck</b>: 3 Seiten. <b>Kreis</b>: keine Ecken.',
      html: () => lead('Eine <b>Ecke</b> ist ein Punkt, an dem zwei Seiten zusammenstoßen. Ein <b>rechter Winkel</b> ist eine Ecke wie bei einem Blatt Papier.') +
        '<div class="pt-reihe">' + FIG.map(([a, n]) => '<figure>' + figur(a, { px: 72 }) + '<figcaption>' + n + '</figcaption></figure>').join('') + '</div>' +
        SO(['Zähl die <b>Ecken</b>.', 'Schau die <b>Seiten</b> an: Wie viele? Sind alle gleich lang?', 'Such die Figur in der Tabelle.']) +
        tabelle(['Figur', 'Ecken und Seiten', 'Besonders'], [['Quadrat', '4', 'alle Seiten gleich lang, 4 rechte Winkel'], ['Rechteck', '4', '2 lange, 2 kurze Seiten, 4 rechte Winkel'], ['Dreieck', '3', '–'], ['Fünfeck', '5', '–'], ['Sechseck', '6', '–'], ['Kreis', '0', 'ganz rund']]) +
        BSP('4 Ecken, alle Seiten gleich lang, 4 rechte Winkel', ['4 Ecken → Quadrat oder Rechteck', 'alle Seiten gleich lang → <b>Quadrat</b>']) +
        achtung('Jedes Quadrat ist auch ein Rechteck – aber nicht jedes Rechteck ist ein Quadrat.') +
        soTest('Benenne die Figuren.', '', 'eine Figur mit 6 Ecken und 6 Seiten', '<b>Sechseck</b>'),
      aufgaben: ['name', 'eigenschaft', 'ecken'] },
    { t: 'Der Kreis: Mittelpunkt, Radius, Durchmesser', kurz: '<b>M</b> = Mittelpunkt. <b>Radius r</b>: von M zum Rand. <b>Durchmesser d = 2 · r</b>, <b>r = d : 2</b>.',
      html: () => lead('Der <b>Mittelpunkt M</b> liegt genau in der Mitte. Jeder Punkt auf dem Kreisrand ist gleich weit von M entfernt.') +
        '<div class="pt-reihe">' + kreisMass('r', 'r = 3', 'cm') + kreisMass('d', 'd = 6', 'cm') + '</div>' +
        SO(['<b>Radius r</b>: die Strecke von M bis zum Rand.', '<b>Durchmesser d</b>: die Strecke quer durch den Kreis, durch M. Er ist so lang wie 2 Radien.', 'Radius gegeben → <b>d = 2 · r</b>. Durchmesser gegeben → <b>r = d : 2</b>.']) +
        BSP('Radius und Durchmesser', ['r = 3 cm → d = 2 · 3 cm = <b>6 cm</b>', 'd = 7 cm → r = 7 cm : 2 = <b>3,5 cm</b>']) +
        achtung('Lies genau, was gegeben ist: Radius oder Durchmesser? Der Durchmesser ist immer der <b>längere</b>.') +
        trick('Beim Zirkel stellst du den <b>Radius</b> ein.') +
        soTest('Ergänze: Radius und Durchmesser.', '', 'r = 6 cm → d = ?', 'd = 2 · 6 cm = <b>12 cm</b>'),
      aufgaben: ['begriff', 'kreisD', 'kreisR'] },
    { t: 'Symmetrie und Spiegelachsen', kurz: '<b>Spiegelachse</b>: Falten – beide Hälften liegen genau aufeinander. Quadrat 4 Achsen, Rechteck 2, Kreis unendlich viele.',
      html: () => lead('Eine Figur ist <b>symmetrisch</b>, wenn du sie so falten kannst, dass beide Hälften genau aufeinander liegen. Die Faltlinie heißt <b>Spiegelachse</b>.') +
        SO(['Stell dir eine Linie durch die Mitte der Figur vor.', 'Klapp im Kopf eine Hälfte auf die andere.', 'Liegen beide Hälften genau aufeinander? Dann ist die Linie eine Spiegelachse.', 'Probier alle Richtungen: senkrecht, waagerecht, schräg.']) +
        BSP('der Buchstabe H', ['senkrecht falten: links = rechts ✓', 'waagerecht falten: oben = unten ✓', 'schräg falten: passt nicht ✗', '→ H hat <b>2</b> Spiegelachsen']) +
        '<p class="pt-buchst">A H M O T U <s>F</s> <s>L</s> <s>R</s> <s>S</s></p>' +
        tabelle(['Figur', 'Quadrat', 'Rechteck', 'gleichseitiges Dreieck', 'Kreis'], [['Spiegelachsen', '4', '2', '3', 'unendlich viele']]) +
        achtung('Beim Rechteck sind die Diagonalen (von Ecke zu Ecke) <b>keine</b> Spiegelachsen. Falte ein Blatt Papier so – es passt nicht.') +
        soTest('Ist die Figur symmetrisch? Wie viele Spiegelachsen hat sie?', '', 'ein Quadrat', 'ja, <b>4</b> Spiegelachsen'),
      aufgaben: ['symmetrisch', 'achsen'] },
  ],
  karten: {
    name: { t: 'Figur benennen', gen: () => { const [a, n] = zufall(FIG); return W('Wie heißt diese Figur?', n, FIG.map((f) => f[1]).filter((x) => !(n === 'Quadrat' && x === 'Rechteck')), n === 'Kreis' ? 'Keine Ecken, ganz rund → <b>Kreis</b>.' : 'Zähl die Seiten und Ecken → <b>' + n + '</b>.', { bild: figur(a, { farbe: zufall(['#5ec8ff', '#ff8ac6', '#7dffb0', '#ffd166']), px: 130 }) }); } },
    eigenschaft: { t: 'Eigenschaften', gen: () => { const [e, n] = zufall(EIG); return W('Welche Figur hat <b>' + e + '</b>?', n, EIG.map((x) => x[1]).filter((x) => !(n === 'Quadrat' && x === 'Rechteck')), '<b>' + n + '</b>: ' + e + '.'); } },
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
