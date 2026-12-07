// Prüfungs-Training Mathe · Modul 3 „Dezimalzahlen, Fläche, Temperatur und Statistik“ (Inhalte: Mathe-Programm M3, tools/hefte/daten/mathe-programm.json)
// 6 Etappen = 6 Teile des Tests, zusammen 60 Punkte. Jede Karte erzeugt neue Zahlen; Stufe 0 = antippen, ab Stufe 1/2 = selbst rechnen.
import { esc, zufall, mischen, ganz, wahlAus, zahl, lead, achtung, trick, regeln, soTest, tabelle, zahlenstrahl } from './pruefung-hilfe.js';

// ---------- kleine Bausteine ----------
const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [].concat(loesung).map(String), zahl: true, warum, ...x });
const Z = (n) => zahl(n);
const B = (t) => '<b class="pt-zahl">' + t + '</b>';
const geld = (x) => zahl(x, 2);
const rd = (x) => Math.round(x * 1e6) / 1e6;
const stW = (k) => (k === 1 ? 'eine Stelle' : k + ' Stellen');
// falsche Antworten: nur echte positive Zahlen, die nicht gleich der Lösung sind
const anders = (r, xs) => xs.filter((x) => Number.isFinite(x) && x > 1e-9 && Math.abs(x - r) > 1e-9);
const nks = (x) => { const s = String(rd(x)); return s.includes('.') ? s.split('.')[1].length : 0; };   // Stellen nach dem Komma
// Erklär-Bausteine: Schritte zum Nachmachen und ein vorgerechnetes Beispiel mit allen Zwischenschritten
const SO = (schritte) => '<div class="pf-regeln"><p><b>So gehst du vor:</b></p>' + schritte.map((s, i) => '<p>' + (i + 1) + '. ' + s + '</p>').join('') + '</div>';
const BSP = (titel, zeilen) => '<div class="pf-regeln pt-bsp"><p><b>✏️ Beispiel: ' + titel + '</b></p>' + zeilen.map((z) => '<p>' + z + '</p>').join('') + '</div>';
// Schriftlich teilen Schritt für Schritt (Dezimalzahl x : ganze Zahl n, Ergebnis q): von links, beim Komma das Komma setzen, Nullen anhängen
function teilWeg(x, n, q) {
  const L = Math.max(nks(x), nks(q)), [gs, ds = ''] = zahl(x, L).replace(/\./g, '').split(','), out = [], xL = nks(x);
  let cur = 0, start = false;
  gs.split('').forEach((c, i) => {
    cur = cur * 10 + +c;
    if (!start && cur < n && i < gs.length - 1) return;
    out.push(cur + ' : ' + n + ' = ' + Math.floor(cur / n) + (cur % n ? ' Rest ' + (cur % n) : '')); start = true; cur %= n;
  });
  out.push('Komma');
  ds.split('').forEach((c, i) => { cur = cur * 10 + +c; out.push((i >= xL ? '0 anhängen: ' : '') + cur + ' : ' + n + ' = ' + Math.floor(cur / n) + (cur % n ? ' Rest ' + (cur % n) : '')); cur %= n; });
  return out.join(' · ');
}
const tafel = (kopf, zeilen) => '<div class="pt-tab-wrap"><table class="pt-tab pt-umw"><tr>' + kopf.map((k) => (Array.isArray(k) ? '<th colspan="' + k[1] + '">' + k[0] + '</th>' : '<th>' + k + '</th>')).join('') + '</tr>' +
  zeilen.map((z) => '<tr>' + z.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</table></div>';

// ---------- SVG-Bilder (weißer Hintergrund, dunkle Schrift) ----------
const r1 = (x) => Math.round(x * 10) / 10;
const SVG = (w, h, inhalt, label) => '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" class="pt-svg" role="img" aria-label="' + esc(label) + '"><rect x="1" y="1" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="12" fill="#fff" stroke="#d8dce6"/>' + inhalt + '</svg>';
const TX = (x, y, t, o = {}) => '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + (o.s || 16) + '" font-weight="' + (o.w || 800) + '" text-anchor="' + (o.a || 'middle') + '" fill="' + (o.f || '#1d2233') + '">' + t + '</text>';
const LN = (x1, y1, x2, y2, o = {}) => '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + (o.f || '#1d2233') + '" stroke-width="' + (o.w || 3) + '"' + (o.d ? ' stroke-dasharray="' + o.d + '"' : '') + '/>';
// Kästchen-Gitter: ein Rechteck aus l · b Einheitsquadraten (1 cm²)
function gitterBild(l, b) {
  const k = 26, gx = l + 2, gy = b + 2, x0 = 14, y0 = 14;
  let s = '<rect x="' + (x0 + k) + '" y="' + (y0 + k) + '" width="' + l * k + '" height="' + b * k + '" fill="#5ec8ff" fill-opacity=".35"/>';
  for (let i = 0; i <= gx; i++) s += LN(x0 + i * k, y0, x0 + i * k, y0 + gy * k, { w: 1, f: '#c3c8d4' });
  for (let j = 0; j <= gy; j++) s += LN(x0, y0 + j * k, x0 + gx * k, y0 + j * k, { w: 1, f: '#c3c8d4' });
  s += '<rect x="' + (x0 + k) + '" y="' + (y0 + k) + '" width="' + l * k + '" height="' + b * k + '" fill="none" stroke="#1d2233" stroke-width="3"/>';
  return SVG(gx * k + 2 * x0, gy * k + 2 * y0, s, 'Rechteck aus Kästchen');
}
// Rechteck oder Quadrat mit Seitenlängen
function rechteckBild(l, br, e, quadrat = false) {
  const k = Math.min(230 / l, 110 / br), w = l * k, h = br * k, x0 = 30 + (230 - w) / 2, y0 = 18 + (110 - h) / 2, m = 12;
  const ecke = (x, y, dx, dy) => '<path d="M' + r1(x + dx * m) + ' ' + r1(y) + ' L' + r1(x + dx * m) + ' ' + r1(y + dy * m) + ' L' + r1(x) + ' ' + r1(y + dy * m) + '" fill="none" stroke="#8a90a2" stroke-width="1.5"/>';
  return SVG(340, 170, '<rect x="' + r1(x0) + '" y="' + r1(y0) + '" width="' + r1(w) + '" height="' + r1(h) + '" fill="#7dffb0" fill-opacity=".3" stroke="#1d2233" stroke-width="3"/>' +
    ecke(x0, y0, 1, 1) + ecke(x0 + w, y0, -1, 1) + ecke(x0, y0 + h, 1, -1) + ecke(x0 + w, y0 + h, -1, -1) +
    TX(x0 + w / 2, y0 + h + 24, zahl(l) + ' ' + e) + (quadrat ? '' : TX(x0 + w + 8, y0 + h / 2 + 6, zahl(br) + ' ' + e, { a: 'start' })), quadrat ? 'Quadrat' : 'Rechteck');
}
// Thermometer von −15 °C bis 20 °C, ein Strich = 1 Grad
function thermo(t, lo = -15, hi = 20) {
  const y = (v) => 26 + ((hi - v) * 260) / (hi - lo), unten = y(lo) + 30;
  let s = '<rect x="92" y="' + r1(y(hi) - 10) + '" width="22" height="' + r1(unten - y(hi) + 10) + '" rx="11" fill="#f3f5fa" stroke="#1d2233" stroke-width="2.5"/>' +
    '<circle cx="103" cy="' + r1(unten + 4) + '" r="18" fill="#e0384f" stroke="#1d2233" stroke-width="2.5"/><rect x="97" y="' + r1(y(t)) + '" width="12" height="' + r1(unten + 6 - y(t)) + '" fill="#e0384f"/>';
  for (let v = lo; v <= hi; v++) { const lang = v % 5 === 0; s += LN(114, y(v), 114 + (lang ? 22 : 11), y(v), { w: v === 0 ? 3 : lang ? 2 : 1.2 }); if (lang) s += TX(142, y(v) + 5, zahl(v), { s: 15, a: 'start', w: v === 0 ? 900 : 700 }); }
  return SVG(200, r1(unten + 34), s + TX(78, y(hi) + 5, '°C', { s: 15, a: 'end' }), 'Thermometer');
}
// Balkendiagramm: Kategorien unten, Anzahl links (Gitterlinien bei jeder Einheit, Zahlen bei jeder 1 oder 2)
function balken(titel, kats, werte, linie = null) {
  const S = Math.max(...werte) <= 10 ? 10 : Math.max(...werte) <= 16 ? 16 : 20, x0 = 46, x1 = 370, yo = 40, yu = 200, u = (yu - yo) / S, slot = (x1 - x0) / kats.length, bw = Math.min(46, slot * 0.6);
  let s = TX((x0 + x1) / 2, 24, esc(titel), { s: 15 });
  for (let v = 0; v <= S; v++) { s += LN(x0, yu - v * u, x1, yu - v * u, { w: 1, f: v === 0 ? '#1d2233' : '#e3e6ee' }); if (S === 10 || v % 2 === 0) s += TX(x0 - 8, yu - v * u + 5, v, { s: 13, a: 'end', w: 700, f: '#4a5163' }); }
  s += LN(x0, yo - 6, x0, yu, { w: 1.5 });
  kats.forEach((k, i) => {
    const cx = x0 + slot * (i + 0.5), h = werte[i] * u, x = cx - bw / 2, top = yu - h, r = Math.min(4, h);
    s += '<path d="M' + r1(x) + ' ' + yu + ' L' + r1(x) + ' ' + r1(top + r) + ' Q' + r1(x) + ' ' + r1(top) + ' ' + r1(x + r) + ' ' + r1(top) + ' L' + r1(x + bw - r) + ' ' + r1(top) + ' Q' + r1(x + bw) + ' ' + r1(top) + ' ' + r1(x + bw) + ' ' + r1(top + r) + ' L' + r1(x + bw) + ' ' + yu + ' Z" fill="#3a6fd8"/>';
    s += TX(cx, yu + 20, esc(k), { s: 13, w: 700 });
  });
  if (linie != null) s += LN(x0, yu - linie * u, x1, yu - linie * u, { w: 2.5, f: '#e0507a', d: '7 5' }) + TX(x0 + 6, yu - linie * u - 6, 'Mittelwert ' + Z(linie), { s: 13, a: 'start', f: '#c2185b' });
  return SVG(390, 230, s, titel);
}
// Strichliste: zeilen = [[Name, Anzahl], …] – Bündel zu 5
function strichliste(titel, zeilen) {
  const h = 38, y0 = 44;
  let s = TX(195, 26, esc(titel), { s: 15 });
  zeilen.forEach(([name, n], i) => {
    const y = y0 + i * h; s += LN(16, y, 374, y, { w: 1, f: '#e3e6ee' }) + TX(24, y + 25, esc(name), { s: 15, a: 'start' });
    let x = 132;
    for (let g = 0; g < Math.floor(n / 5); g++) { for (let j = 0; j < 4; j++) s += LN(x + j * 8, y + 8, x + j * 8, y + 30, { w: 2.5 }); s += LN(x - 4, y + 27, x + 28, y + 11, { w: 2.5 }); x += 46; }
    for (let j = 0; j < n % 5; j++) s += LN(x + j * 8, y + 8, x + j * 8, y + 30, { w: 2.5 });
  });
  s += LN(120, y0, 120, y0 + zeilen.length * h, { w: 1, f: '#c3c8d4' });
  return SVG(390, y0 + zeilen.length * h + 12, s, titel);
}

// ---------- Etappe 1: Dezimalzahlen runden ----------
const PREISE = [['Ein Pullover', 1500, 3990], ['Ein Buch', 790, 2490], ['Ein Spiel', 1990, 5990], ['Ein Rucksack', 2490, 4990], ['Eine Pizza', 850, 1490], ['Ein Paar Schuhe', 3990, 8990], ['Eine Kinokarte', 790, 1290], ['Ein Ball', 990, 2990]];
const ZIFF = (x, p) => Math.floor(rd(x * 10 ** p) + 1e-9) % 10;   // Ziffer an der p-ten Stelle nach dem Komma
const E1 = {
  id: 'runden', t: 'Dezimalzahlen runden', sy: '🎯', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 8,
  imTest: [['Runde auf die Einheit.'], ['Runde auf Zehntel.'], ['Mache einen Überschlag.']],
  regeln: [
    { t: 'Auf die Einheit runden', kurz: 'Auf die Einheit = auf eine <b>ganze Zahl</b>. Es zählt nur die <b>erste Ziffer nach dem Komma</b>.',
      html: () => lead('„Auf die Einheit runden“ heißt: Am Ende steht eine <b>ganze Zahl</b>. Das Zeichen <b>≈</b> heißt „ungefähr“.') +
        SO(['Schau auf die <b>erste Ziffer nach dem Komma</b>. Nur sie entscheidet.', '0, 1, 2, 3, 4 → <b>abrunden</b>: Die ganze Zahl bleibt.', '5, 6, 7, 8, 9 → <b>aufrunden</b>: Die ganze Zahl wird um 1 größer.', 'Alles hinter dem Komma fällt weg.']) +
        BSP('7,48 auf die Einheit', ['erste Ziffer nach dem Komma: die <b>4</b>', '4 → abrunden: die 7 bleibt', '7,48 ≈ <b>7</b>']) +
        achtung('Nur die <b>erste</b> Ziffer nach dem Komma zählt. 7,48 wird <b>nicht</b> aufgerundet, auch wenn danach eine 8 kommt.') +
        soTest('Runde auf die Einheit.', '', '12,68', '12,68 ≈ <b>13</b>'),
      aufgaben: ['ziffer', 'ziffer'] },
    { t: 'Abrunden oder aufrunden – am Zahlenstrahl', kurz: '0–4 → abrunden, 5–9 → aufrunden. 7,4 ≈ 7 · 7,5 ≈ 8 · 9,8 ≈ 10.',
      html: () => lead('Am Zahlenstrahl siehst du, warum: Die Zahl wird zur <b>näheren</b> ganzen Zahl.') +
        zahlenstrahl(7, 8, 0.1, [[7.4, '7,4']], { beschriften: (v, i) => i % 5 === 0 }) +
        SO(['Such die zwei ganzen Zahlen links und rechts: 7,4 liegt zwischen 7 und 8.', 'Welche ist näher? Das zeigt die erste Ziffer nach dem Komma.', 'Genau in der Mitte (7,5)? Dann wird <b>aufgerundet</b>.']) +
        BSP('drei Zahlen', ['7,4 liegt näher bei 7 → 7,4 ≈ <b>7</b>', '7,5 liegt genau in der Mitte → aufrunden → 7,5 ≈ <b>8</b>', '9,8 → aufrunden: aus 9 wird 10 → 9,8 ≈ <b>10</b>']) +
        achtung('Aufrunden heißt nicht „hinter dem Komma streichen“: 9,8 ≈ <b>10</b>, nicht 9.') +
        trick('Beim Geld: 24,80 € ≈ 25 €. Der Preis liegt näher bei 25 € als bei 24 €.') +
        soTest('Runde auf die Einheit.', '', '24,80 €', '24,80 € ≈ <b>25 €</b>'),
      aufgaben: ['strahl', 'einheit', 'euro'] },
    { t: 'Auf Zehntel runden', kurz: 'Auf Zehntel = <b>eine</b> Stelle nach dem Komma bleibt. Jetzt entscheidet die <b>2. Ziffer</b> nach dem Komma: 3,47 ≈ 3,5.',
      html: () => lead('Beim Runden auf <b>Zehntel</b> bleibt <b>eine</b> Stelle nach dem Komma stehen. Die Regel ist die gleiche: 0–4 ab, 5–9 auf.') +
        SO(['Am Ende steht <b>genau eine</b> Ziffer nach dem Komma.', 'Schau auf die <b>zweite</b> Ziffer nach dem Komma. Sie entscheidet.', '0–4 → abrunden. 5–9 → aufrunden: Die erste Ziffer nach dem Komma wird um 1 größer.']) +
        BSP('3,47 auf Zehntel', ['bleibt: 3,4 · entscheidet: die <b>7</b>', '7 → aufrunden: 3,4 wird 3,5', '3,47 ≈ <b>3,5</b>']) +
        regeln(['5,82 → die 2 entscheidet → abrunden → <b>5,8</b>', '2,96 → die 6 entscheidet → aufrunden: aus 2,9 wird <b>3,0</b>']) +
        achtung('Beim Runden auf Zehntel steht am Ende genau <b>eine</b> Ziffer nach dem Komma: 2,96 ≈ <b>3,0</b>.') +
        soTest('Runde auf Zehntel.', '', '6,35', '6,35 ≈ <b>6,4</b>'),
      aufgaben: ['zehntel', 'zehntel'] },
    { t: 'Überschlag mit gerundeten Zahlen', kurz: 'Erst jede Zahl runden, dann im Kopf rechnen: 4,8 + 3,1 ≈ 5 + 3 = 8. So prüfst du ein Ergebnis.',
      html: () => lead('Mit einem <b>Überschlag</b> weißt du schnell, wie groß das Ergebnis ungefähr ist – zum Beispiel an der Kasse.') +
        SO(['Runde <b>jede</b> Zahl auf die Einheit.', 'Rechne mit den gerundeten Zahlen im Kopf.', 'Vergleiche mit dem genauen Ergebnis: Es muss in der Nähe liegen.']) +
        BSP('2,95 € + 4,10 € + 1,85 €', ['runden: 3 € + 4 € + 2 €', 'Überschlag: ≈ <b>9 €</b>', 'genau: 8,90 € → passt ✓']) +
        achtung('Der Überschlag ist nur ungefähr. Schreib <b>≈</b>, nicht =: 2,95 + 4,10 + 1,85 ≈ 9.') +
        trick('Ist das genaue Ergebnis weit weg vom Überschlag, hast du dich verrechnet.') +
        soTest('Mache einen Überschlag.', '', '4,8 + 3,1', '≈ 5 + 3 = <b>8</b>'),
      aufgaben: ['ueberschlag', 'ueberschlag'] },
  ],
  karten: {
    ziffer: { t: 'Welche Ziffer entscheidet?', gen: () => {
      const g = ganz(1, 999), a = ganz(0, 9), c = ganz(1, 9), x = rd(g + a / 10 + c / 100), auf = a >= 5, r = auf ? g + 1 : g, s = Z(x);
      if (Math.random() < 0.5) return W('Du rundest ' + B(s) + ' auf die Einheit. Rundest du <b>auf</b> oder <b>ab</b>?', auf ? 'aufrunden' : 'abrunden', [], 'Die erste Ziffer nach dem Komma ist die <b>' + a + '</b> → ' + (auf ? '5 bis 9 → aufrunden' : '0 bis 4 → abrunden') + ': ' + s + ' ≈ <b>' + r + '</b>.', { optionen: ['aufrunden', 'abrunden'] });
      return W('Du rundest ' + B(s) + ' auf die Einheit. Welche Ziffer entscheidet?', 'die ' + a, [...new Set([c, g % 10, Math.floor(g / 10) || (a + 1) % 10, (a + 1) % 10, (a + 9) % 10])].filter((d) => d !== a).slice(0, 3).map((d) => 'die ' + d), 'Beim Runden auf die Einheit entscheidet die <b>erste Ziffer nach dem Komma</b>: die <b>' + a + '</b>. Also ' + s + ' ≈ ' + r + '.');
    } },
    einheit: { t: 'Auf die Einheit runden', gen: (b) => {
      // Rückmeldung der Mathelehrerin (7.12.2026): auch größere Zahlen; „uebertrag“: 199,7 ≈ 200
      const art = zufall(['falle', 'falle', 'fuenf', 'neun', 'frei', 'uebertrag']), g = art === 'uebertrag' ? zufall([9, 19, 99, 199, 299, 999, 1099, 1999]) : b >= 2 ? ganz(100, 2999) : ganz(0, 499);
      let a, c;
      if (art === 'falle') { a = zufall([3, 4, 5, 6]); c = a < 5 ? ganz(5, 9) : ganz(0, 4); }   // die 2. Ziffer würde anders runden
      else if (art === 'fuenf') { a = 5; c = zufall([0, 0, 1, 2]); }
      else if (art === 'neun' || art === 'uebertrag') { a = ganz(5, 9); c = ganz(0, 9); }
      else { a = ganz(0, 9); c = ganz(0, 9); }
      const x = rd(g + a / 10 + c / 100), r = a >= 5 ? g + 1 : g, s = c ? Z(x) : zahl(x, 1);
      const frage = 'Runde ' + B(s) + ' auf die Einheit.';
      const warum = 'Die erste Ziffer nach dem Komma ist die <b>' + a + '</b> → ' + (a >= 5 ? 'aufrunden' : 'abrunden') + ': ' + s + ' ≈ <b>' + Z(r) + '</b>.' + (art === 'falle' ? ' Die ' + c + ' danach spielt keine Rolle.' : '');
      if (b === 0) return W(frage, Z(r), anders(r, [a >= 5 ? g : g + 1, rd(g + a / 10), rd(Math.round(x * 10) / 10), r + 10]).map(Z), warum);
      return T(frage, Z(r), warum, { consigne: ['Runde auf die Einheit.'] });
    } },
    strahl: { t: 'Runden am Zahlenstrahl', gen: () => {
      const g = ganz(0, 300), k = zufall([1, 2, 3, 4, 6, 7, 8, 9]), x = rd(g + k / 10), r = k >= 5 ? g + 1 : g;
      return W(B(Z(x)) + ' liegt zwischen ' + g + ' und ' + (g + 1) + '. Welche ganze Zahl ist näher?', Z(r), [], Z(x) + ' liegt näher bei <b>' + r + '</b> – so wird auch gerundet: ' + Z(x) + ' ≈ ' + r + '.', { bild: zahlenstrahl(g, g + 1, 0.1, [[x, Z(x)]], { beschriften: (v, i) => i % 10 === 0 }), optionen: [Z(g), Z(g + 1)] });
    } },
    euro: { t: 'Auf ganze Euro runden', gen: (b) => {
      const [was, mi, ma] = zufall(PREISE); let ct; do { ct = Math.round(ganz(mi, ma) / 5) * 5; } while (ct % 100 === 0);
      const p = ct / 100, a = ZIFF(p, 1), e = Math.floor(p), r = a >= 5 ? e + 1 : e;
      const frage = was + ' kostet <b>' + geld(p) + ' €</b>. Runde auf ganze Euro.';
      const warum = 'Die erste Ziffer nach dem Komma ist die <b>' + a + '</b> → ' + (a >= 5 ? 'aufrunden' : 'abrunden') + ': ' + geld(p) + ' € ≈ <b>' + r + ' €</b>.';
      if (b === 0) return W(frage, r + ' €', anders(r, [a >= 5 ? e : e + 1, r + 10, rd(Math.round(p * 10) / 10)]).map((x) => Z(x) + ' €'), warum);
      return T(frage, String(r), warum, { nach: '€', consigne: ['Runde auf ganze Euro.'] });
    } },
    zehntel: { t: 'Auf Zehntel runden', gen: (b) => {
      const g = ganz(0, 500), a = ganz(0, 9), c = zufall([ganz(1, 9), 5, a === 9 ? ganz(5, 9) : ganz(1, 9)]), x = rd(g + a / 10 + c / 100);
      const r = rd((g * 10 + a + (c >= 5 ? 1 : 0)) / 10), ab = rd((g * 10 + a) / 10), auf = rd(ab + 0.1);
      const frage = 'Runde ' + B(Z(x)) + ' auf <b>Zehntel</b> (eine Stelle nach dem Komma).';
      const warum = 'Die zweite Ziffer nach dem Komma ist die <b>' + c + '</b> → ' + (c >= 5 ? 'aufrunden' : 'abrunden') + ': ' + Z(x) + ' ≈ <b>' + zahl(r, 1) + '</b>.';
      if (b === 0) return W(frage, zahl(r, 1), anders(r, [c >= 5 ? ab : auf, Math.round(x), rd(r + 1), rd(g + c / 10)]).map((v) => zahl(v, 1)), warum);
      return T(frage, zahl(r, 1), warum, { consigne: ['Runde auf Zehntel.'] });
    } },
    ueberschlag: { t: 'Überschlag', gen: (b) => {
      const n = zufall([2, 3, 3]); let xs, u, ab;
      do { xs = Array.from({ length: n }, () => rd(ganz(1, 9) + ganz(1, 9) / 10 + (Math.random() < 0.5 ? ganz(1, 9) / 100 : 0))); u = xs.reduce((s, x) => s + (ZIFF(x, 1) >= 5 ? Math.floor(x) + 1 : Math.floor(x)), 0); ab = xs.reduce((s, x) => s + Math.floor(x), 0); } while (u === ab);
      const geldA = Math.random() < 0.5, f = (x) => (geldA ? geld(x) + ' €' : Z(x)), gr = xs.map((x) => (ZIFF(x, 1) >= 5 ? Math.floor(x) + 1 : Math.floor(x)));
      const frage = (geldA ? 'Du kaufst Sachen für ' + xs.map(f).join(', ') + '. Runde jeden Preis auf ganze Euro. Wie viel ist das ungefähr?' : 'Mach einen Überschlag: Runde jede Zahl auf die Einheit und rechne. ' + B(xs.map(Z).join(' + ')));
      const warum = 'Jede Zahl runden: ' + xs.map(Z).join(' + ') + ' ≈ ' + gr.join(' + ') + ' = <b>' + u + (geldA ? ' €' : '') + '</b>. Genau sind es ' + f(rd(xs.reduce((s, x) => s + x, 0))) + ' – das passt.';
      if (b === 0) return W(frage, u + (geldA ? ' €' : ''), anders(u, [ab, u + 1, u - 1, u + 2]).map((x) => x + (geldA ? ' €' : '')), warum);
      return T(frage, String(u), warum, geldA ? { nach: '€', consigne: ['Mache einen Überschlag.'] } : { consigne: ['Mache einen Überschlag.'] });
    } },
  },
  test: () => [['einheit', 1], ['einheit', 1], ['ziffer', 1], ['strahl', 1], ['euro', 1], ['zehntel', 1], ['zehntel', 1], ['ueberschlag', 1]],
  spiel: { t: 'Runden-Blitz', sy: '🎯', was: 'Auf oder ab? Welche ganze Zahl ist näher? Tipp schnell.', karten: ['ziffer', 'einheit', 'strahl', 'euro'] },
};

// ---------- Etappe 2: Dezimalzahlen mal und geteilt ----------
const KAUF = [['Hefte', 'Ein Heft', 120, 290], ['Getränke', 'Ein Getränk', 90, 220], ['Brötchen', 'Ein Brötchen', 35, 85], ['Kinokarten', 'Eine Kinokarte', 750, 1150], ['Stifte', 'Ein Stift', 65, 190], ['Eiskugeln', 'Eine Eiskugel', 110, 180], ['Busfahrten', 'Eine Busfahrt', 150, 250]];   // Preise in Cent
const TEILEN = [
  (x, n) => ['Die Rechnung im Café ist <b>' + geld(x) + ' €</b>. ' + n + ' Freunde teilen gerecht. Wie viel bezahlt jeder?', '€', true],
  (x, n) => ['Eine Schnur ist <b>' + Z(x) + ' m</b> lang. Du schneidest sie in <b>' + n + '</b> gleich lange Stücke. Wie lang ist ein Stück?', 'm'],
  (x, n) => ['<b>' + n + '</b> gleich schwere Pakete wiegen zusammen <b>' + Z(x) + ' kg</b>. Wie schwer ist ein Paket?', 'kg'],
  (x, n) => ['<b>' + Z(x) + ' l</b> Saft werden gerecht auf <b>' + n + '</b> Flaschen verteilt. Wie viel Liter sind in einer Flasche?', 'l'],
  (x, n) => ['Ein Geschenk kostet <b>' + geld(x) + ' €</b>. ' + n + ' Kinder bezahlen es zusammen, jedes gleich viel. Wie viel bezahlt jedes Kind?', '€', true],
];
// Dezimalzahl mit 1 oder 2 Stellen nach dem Komma (letzte Ziffer ≠ 0)
const dez = (max = 9) => { const d = zufall([1, 1, 2]); let m; do { m = ganz(11, max * 10 ** d); } while (m % 10 === 0); return rd(m / 10 ** d); };
const E2 = {
  id: 'malGeteilt', t: 'Dezimalzahlen mal und geteilt', sy: '🧮', farbe: '#ffd166', ex: 'Teil 2', punkte: 12,
  imTest: [['Rechne. Setze das Komma richtig.'], ['Rechne. Mache die Probe.'], ['Löse die Sachaufgabe.']],
  regeln: [
    { t: 'Mal: erst ohne Komma rechnen', kurz: 'Erst ohne Komma malnehmen, dann so viele Stellen nach dem Komma wie die Dezimalzahl: 2,4 · 3 → 24 · 3 = 72 → <b>7,2</b>.',
      html: () => lead('Eine Dezimalzahl mal eine ganze Zahl: Du rechnest erst <b>ohne Komma</b> und setzt das Komma am Ende.') +
        SO(['Rechne <b>ohne Komma</b>: 2,4 · 3 → 24 · 3 = 72.', 'Zähl die Stellen nach dem Komma in der Aufgabe: 2,4 hat <b>1</b> Stelle.', 'Zähl im Ergebnis von rechts genauso viele Stellen ab und setz das Komma: <b>7,2</b>.']) +
        tabelle(['Aufgabe', 'ohne Komma', 'Stellen', 'Ergebnis'], [['2,4 · 3', '24 · 3 = 72', '1', '<b>7,2</b>'], ['1,25 · 4', '125 · 4 = 500', '2', '5,00 = <b>5</b>'], ['0,5 · 6', '5 · 6 = 30', '1', '3,0 = <b>3</b>']]) +
        BSP('3,21 · 9', ['ohne Komma: 321 · 9 = 2.889', '3,21 hat 2 Stellen nach dem Komma', 'von rechts 2 Stellen abzählen: <b>28,89</b>', 'Überschlag: 3 · 9 = 27 → passt ✓']) +
        achtung('Nicht die Ganzen und die Teile einzeln malnehmen: 2,4 · 3 ist <b>nicht</b> 6,12!') +
        soTest('Rechne. Setze das Komma richtig.', '', '3,4 · 5', '34 · 5 = 170 → 17,0 = <b>17</b>'),
      aufgaben: ['komma', 'mal'] },
    { t: 'Mit Geld malnehmen – und der Überschlag', kurz: '4 · 2,30 € → 230 · 4 = 920 → <b>9,20 €</b>. Überschlag: 4 · 2 = 8 – das passt.',
      html: () => lead('Bei Geld hast du immer <b>zwei</b> Stellen nach dem Komma (die Cent).') +
        SO(['Rechne ohne Komma, also in Cent: 2,30 € → 230.', 'Setz das Komma: Bei Geld sind es <b>2</b> Stellen.', 'Überschlag: Runde den Preis auf ganze Euro und rechne im Kopf.']) +
        BSP('4 Hefte zu je 2,30 €', ['230 · 4 = 920', '2 Stellen → <b>9,20 €</b>', 'Überschlag: 2,30 € ≈ 2 € → 4 · 2 € = 8 € → passt ✓']) +
        achtung('Ein falsches Komma merkst du am Überschlag: 92 € oder 0,92 € passen nicht zu 8 €.') +
        soTest('Löse die Sachaufgabe.', '', 'Was kosten 3 Getränke zu je 1,80 €?', '180 · 3 = 540 → <b>5,40 €</b>'),
      aufgaben: ['malGeld', 'malGeld'] },
    { t: 'Geteilt: das Komma mitnehmen', kurz: 'Von links teilen. Kommst du zum Komma, setzt du sofort auch im Ergebnis das Komma: 6,9 : 3 = 2,3.',
      html: () => lead('Du teilst wie bei ganzen Zahlen – von links. Sobald du beim Komma ankommst, schreibst du auch im Ergebnis ein Komma.') +
        SO(['Teile von links, Ziffer für Ziffer.', 'Kommst du zum Komma: Setz <b>sofort</b> auch im Ergebnis das Komma.', 'Teile die Ziffern nach dem Komma weiter. Ein Rest wandert zur nächsten Ziffer.']) +
        BSP('7,5 : 5', ['7 : 5 = 1 Rest 2 → Ergebnis: 1', 'Komma! → Ergebnis: 1,', 'der Rest 2 und die 5 → 25 : 5 = 5 → Ergebnis: <b>1,5</b>']) +
        achtung('Das Komma im Ergebnis nicht vergessen: 6,9 : 3 ist <b>nicht</b> 23, sondern <b>2,3</b>.') +
        soTest('Rechne.', '', '9,6 : 3', '9 : 3 = 3 · Komma · 6 : 3 = 2 → <b>3,2</b>'),
      aufgaben: ['geteilt@ohneRest', 'geteilt@ohneRest'] },
    { t: 'Rest? Null anhängen – und die Probe', kurz: 'Bleibt ein Rest, hängst du eine 0 an: 9 : 4 = 9,00 : 4 = 2,25. <b>Probe</b>: Ergebnis · Teiler = 2,25 · 4 = 9 ✓.',
      html: () => lead('Geht die Rechnung nicht auf, hängst du hinten eine <b>0</b> an und teilst weiter. Das ändert den Wert nicht: 9 = 9,0 = 9,00.') +
        SO(['Bleibt am Ende ein Rest: Häng eine <b>0</b> an und teile weiter.', 'Mach das, bis kein Rest mehr bleibt.', '<b>Probe</b>: Ergebnis · Teiler muss die Zahl vom Anfang geben.']) +
        BSP('9 : 4', ['9 : 4 = 2 Rest 1 → Ergebnis: 2', 'Komma, 0 anhängen: 10 : 4 = 2 Rest 2 → 2,2', '0 anhängen: 20 : 4 = 5 → <b>2,25</b>', 'Probe: 2,25 · 4 = 9 ✓']) +
        achtung('Die Probe für Geteilt ist <b>Mal</b> – und die Probe für Mal ist Geteilt: 7,2 : 3 = 2,4, also 2,4 · 3 = 7,2.') +
        soTest('Rechne. Mache die Probe.', '', '4,50 € : 3', '<b>1,50 €</b> · Probe: 1,50 · 3 = 4,50 ✓'),
      aufgaben: ['teilenGeld', 'probe'] },
  ],
  karten: {
    komma: { t: 'Wo steht das Komma?', gen: () => {
      const x = dez(9), d = nks(x), m = Math.round(x * 10 ** d), n = ganz(2, 9), p = m * n, r = rd(p / 10 ** d);
      return W('Du weißt: ' + B(Z(m) + ' · ' + n + ' = ' + Z(p)) + '. Wie viel ist ' + B(Z(x) + ' · ' + n) + '?', Z(r), anders(r, [p, rd(r * 10), rd(r / 10), rd(r / 100)]).map(Z),
        Z(x) + ' hat ' + d + ' Stelle' + (d > 1 ? 'n' : '') + ' nach dem Komma → im Ergebnis auch ' + d + ': ' + Z(p) + ' → <b>' + zahl(r, d) + '</b>' + (zahl(r, d) !== Z(r) ? ' = ' + Z(r) : '') + '.');
    } },
    mal: { t: 'Dezimalzahl mal ganze Zahl', gen: (b) => {
      const x = dez(b >= 2 ? 99 : 20), d = nks(x), m = Math.round(x * 10 ** d), n = b >= 2 ? zufall([3, 4, 6, 7, 8, 9, 12, 15, 24, 25]) : ganz(2, 9), r = rd(x * n), g = Math.floor(x), teil = Math.round((x - g) * 10 ** d);
      const frage = B(Z(x) + ' · ' + n + ' = ?'), ue = Math.round(x) * n;
      const warum = 'Ohne Komma: ' + Z(m) + ' · ' + n + ' = ' + Z(m * n) + '. ' + Z(x) + ' hat ' + stW(d) + ' nach dem Komma → <b>' + zahl(r, d) + '</b>' + (zahl(r, d) !== Z(r) ? ' = <b>' + Z(r) + '</b>' : '') + '. Überschlag: ' + Math.round(x) + ' · ' + n + ' = ' + ue + '.';
      const falsch = [rd(r * 10), rd(r / 10), rd(g * n + teil / 10 ** d), rd(g * n + (teil * n) / 10 ** String(teil * n).length)];
      if (b === 0) return W(frage, Z(r), anders(r, falsch).map(Z), warum);
      return T(frage, Z(r), warum, { consigne: ['Rechne. Setze das Komma richtig.'] });
    } },
    malGeld: { t: 'Mal mit Geld', gen: (b) => {
      const [viele, eins, mi, ma] = zufall(KAUF), ct = Math.round(ganz(mi, ma) / 5) * 5, n = b >= 2 ? zufall([3, 4, 6, 8, 12, 15, 24]) : ganz(2, 8), s = ct * n;
      const frage = eins + ' kostet <b>' + geld(ct / 100) + ' €</b>. Was kosten <b>' + n + ' ' + viele + '</b>?';
      const warum = 'Ohne Komma: ' + ct + ' · ' + n + ' = ' + Z(s) + ' → 2 Stellen nach dem Komma → <b>' + geld(s / 100) + ' €</b>. Überschlag: ' + n + ' · ' + Math.round(ct / 100) + ' € = ' + n * Math.round(ct / 100) + ' €.';
      if (b === 0) return W(frage, geld(s / 100) + ' €', anders(s, [s * 10, s / 10, s + 100, ct + n * 100]).map((x) => geld(x / 100) + ' €'), warum);
      return T(frage, geld(s / 100), warum, { nach: '€', consigne: ['Löse die Sachaufgabe.'] });
    } },
    geteilt: { t: 'Dezimalzahl geteilt durch ganze Zahl', gen: (b, thema) => {   // thema 'ohneRest': nur Aufgaben ohne angehängte 0 (für die Regel vor „Rest? Null anhängen“)
      let n, q, x, rest; do { n = b >= 2 ? zufall([3, 4, 6, 7, 8, 9, 12, 15, 24, 25]) : ganz(2, 9); q = dez(b >= 2 ? 99 : 20); x = rd(q * n); rest = nks(x) < nks(q); } while (thema === 'ohneRest' && rest);
      const frage = B(Z(x) + ' : ' + n + ' = ?');
      const warum = 'Von links teilen, beim Komma das Komma setzen' + (rest ? ', bei Rest eine 0 anhängen' : '') + ': ' + teilWeg(x, n, q) + ' → <b>' + Z(q) + '</b>. Probe: ' + Z(q) + ' · ' + n + ' = ' + Z(x) + ' ✓';
      if (b === 0) return W(frage, Z(q), anders(q, [rd(q * 10), rd(q / 10), Math.floor(q * 10) / 10, rd(q + 1)]).map(Z), warum);
      return T(frage, Z(q), warum, { consigne: ['Rechne. Mache die Probe.'] });
    } },
    teilenGeld: { t: 'Gerecht teilen', gen: (b) => {
      const n = b >= 2 ? zufall([3, 4, 5, 6, 8, 12, 15, 24]) : ganz(2, 6), f = zufall(TEILEN), geldA = f(1, 1)[2], q = geldA ? (Math.round(ganz(100, 2000) / 5) * 5) / 100 : dez(6), x = rd(q * n), [frage, e] = f(x, n);
      const F = (v) => (geldA ? geld(v) : Z(v)), warum = (geldA ? geld(x) + ' € : ' : Z(x) + ' ' + e + ' : ') + n + ': ' + teilWeg(x, n, q) + ' → <b>' + F(q) + ' ' + e + '</b>. Probe: ' + F(q) + ' · ' + n + ' = ' + F(x) + ' ✓';
      if (b === 0) return W(frage, F(q) + ' ' + e, anders(q, [rd(q * 10), rd(q / 10), rd(x - n), rd(q + 1)]).map((v) => F(v) + ' ' + e), warum);
      return T(frage, F(q), warum, { nach: e, consigne: ['Löse die Sachaufgabe.'] });
    } },
    probe: { t: 'Probe und Überschlag', gen: () => {
      const n = ganz(2, 9), q = dez(9), x = rd(q * n);
      if (Math.random() < 0.5) {
        const mal = Math.random() < 0.5, [a, op, c] = mal ? [q, ' · ', x] : [x, ' : ', q];
        const richtig = mal ? Z(x) + ' : ' + n : Z(q) + ' · ' + n, falsch = mal ? [Z(x) + ' · ' + n, Z(x) + ' − ' + n, Z(q) + ' : ' + n] : [Z(q) + ' : ' + n, Z(q) + ' + ' + n, Z(x) + ' · ' + n];
        return W('Mia rechnet ' + B(Z(a) + op + n + ' = ' + Z(c)) + '. Mit welcher Rechnung machst du die Probe?', richtig, falsch, (mal ? 'Die Probe für Mal ist Geteilt' : 'Die Probe für Geteilt ist Mal') + ': <b>' + richtig + ' = ' + Z(a) + '</b> ✓');
      }
      const ue = Math.round(q) * n;
      return W('Welches Ergebnis kann stimmen? ' + B(Z(q) + ' · ' + n), Z(x), anders(x, [rd(x * 10), rd(x / 10), rd(x * 100)]).map(Z), 'Überschlag: ' + Z(q) + ' ≈ ' + Math.round(q) + ', ' + Math.round(q) + ' · ' + n + ' = ' + ue + '. Nur <b>' + Z(x) + '</b> liegt in der Nähe.');
    } },
  },
  test: () => [['komma', 1], ['mal', 2], ['mal', 1], ['malGeld', 2], ['geteilt', 2], ['geteilt', 1], ['teilenGeld', 2], ['probe', 1]],
};

// ---------- Etappe 3: Flächeninhalt ----------
const FL = [['m²', 'dm²', 100], ['dm²', 'cm²', 100], ['cm²', 'mm²', 100], ['m²', 'cm²', 10000], ['a', 'm²', 100], ['ha', 'a', 100], ['ha', 'm²', 10000]];
const UA = [['Du baust einen <b>Zaun</b> um den Garten.', 'Umfang'], ['Du säst <b>Rasen</b> im ganzen Garten.', 'Flächeninhalt'], ['Du kaufst einen <b>Teppich</b> für den ganzen Boden.', 'Flächeninhalt'], ['Du nähst eine <b>Borte</b> rund um die Tischdecke.', 'Umfang'],
  ['Du legst <b>Fliesen</b> auf den ganzen Boden im Bad.', 'Flächeninhalt'], ['Du klebst ein <b>Band</b> rund um ein Bild.', 'Umfang'], ['Du <b>streichst</b> eine Wand mit Farbe.', 'Flächeninhalt'], ['Du <b>läufst</b> einmal rund um den Sportplatz.', 'Umfang'], ['Du brauchst <b>Papier</b>, um ein Heft einzubinden.', 'Flächeninhalt'], ['Du legst eine <b>Lichterkette</b> rund um das Fenster.', 'Umfang']];
function umwandelnF([g, k, f], b, komma) {
  const runter = Math.random() < 0.55, s = Math.round(Math.log10(f));
  let von, nach;
  if (!komma) { const n = ganz(2, 9) * zufall([1, 1, 10]); von = runter ? n : n * f; nach = runter ? n * f : n; }
  else if (runter) { von = rd(ganz(11, 99) / 10); if (Math.round(von) === von) von = rd(von + 0.5); nach = rd(von * f); }
  else { let y; do { y = ganz(1, 99) * (f / 20); } while (y % f === 0); von = y; nach = rd(y / f); }
  const [e1, e2] = runter ? [g, k] : [k, g], frage = B(Z(von) + ' ' + e1 + ' = ___ ' + e2);
  const warum = '1 ' + g + ' = ' + Z(f) + ' ' + k + '. ' + (runter ? 'In die kleinere Einheit → mal ' + Z(f) + ', Komma ' + stW(s) + ' nach rechts' : 'In die größere Einheit → geteilt durch ' + Z(f) + ', Komma ' + stW(s) + ' nach links') + ': <b>' + Z(von) + ' ' + e1 + ' = ' + Z(nach) + ' ' + e2 + '</b>.';
  if (b === 0) return W(frage, Z(nach) + ' ' + e2, anders(nach, [rd(nach * 10), rd(nach / 10), rd(runter ? von * 10 : von / 10), von]).map((x) => Z(x) + ' ' + e2), warum);
  return T(frage, Z(nach), warum, { nach: e2, consigne: ['Wandle um.'] });
}
const E3 = {
  id: 'flaeche', t: 'Flächeninhalt', sy: '🟩', farbe: '#7dffb0', ex: 'Teil 3', punkte: 12,
  imTest: [['Berechne den Flächeninhalt.'], ['Umfang oder Flächeninhalt?'], ['Wandle um. Benutze die Umwandlungstabelle.']],
  regeln: [
    { t: 'Fläche = Kästchen zählen', kurz: 'Der <b>Flächeninhalt</b> sagt, wie viele Einheitsquadrate (z. B. 1 cm²) in die Figur passen.',
      html: () => lead('Der <b>Flächeninhalt</b> ist das <b>Innere</b> einer Figur. Ein Kästchen, das 1 cm lang und 1 cm breit ist, hat <b>1 cm²</b> (ein Quadratzentimeter).') +
        gitterBild(6, 4) +
        SO(['Zähl die Kästchen in <b>einer Reihe</b>.', 'Zähl die <b>Reihen</b>.', 'Rechne: Kästchen in einer Reihe · Anzahl der Reihen. Die Einheit ist cm².']) +
        BSP('das blaue Rechteck im Bild', ['6 Kästchen in einer Reihe', '4 Reihen', '6 · 4 = <b>24 cm²</b>']) +
        achtung('Zähl die Kästchen <b>innen</b>, nicht die Striche am Rand.') +
        soTest('Berechne den Flächeninhalt.', '', 'Jedes Kästchen ist 1 cm². 5 Kästchen in einer Reihe, 3 Reihen.', '5 · 3 = <b>15 cm²</b>'),
      aufgaben: ['kaestchen', 'kaestchen'] },
    { t: 'Rechteck und Quadrat', kurz: 'Rechteck: <b>A = Länge · Breite</b>. Quadrat: <b>A = Seite · Seite</b>. Einheit: cm², m² …',
      html: () => lead('Mit der Formel geht es schneller als mit Zählen. <b>A</b> steht für den Flächeninhalt.') +
        '<div class="pt-reihe">' + rechteckBild(6, 4, 'cm') + rechteckBild(5, 5, 'cm', true) + '</div>' +
        SO(['Rechteck: <b>A = Länge · Breite</b>. Quadrat: <b>A = Seite · Seite</b>.', 'Einheit: cm · cm = <b>cm²</b>, m · m = <b>m²</b>.', 'Rückwärts beim Rechteck: Breite = A : Länge. Beim Quadrat: Welche Zahl mal sich selbst gibt A?']) +
        BSP('drei Aufgaben', ['Rechteck 6 cm lang, 4 cm breit: A = 6 · 4 = <b>24 cm²</b>', 'Quadrat mit 5 cm: A = 5 · 5 = <b>25 cm²</b>', 'Rückwärts: A = 24 cm², Länge 6 cm → Breite = 24 : 6 = <b>4 cm</b>']) +
        achtung('Beide Seiten müssen die gleiche Einheit haben. Und die Einheit ist <b>cm²</b> – nicht cm.') +
        soTest('Berechne den Flächeninhalt.', '', 'Rechteck: 8 cm lang, 5 cm breit', 'A = 8 · 5 = <b>40 cm²</b>'),
      aufgaben: ['rechteck', 'quadrat', 'rueck'] },
    { t: 'Umfang oder Flächeninhalt?', kurz: '<b>Umfang</b> = der Rand (cm, m). <b>Flächeninhalt</b> = das Innere (cm², m²). Zaun → Umfang, Rasen → Fläche.',
      html: () => lead('Der Umfang läuft <b>am Rand</b> entlang. Der Flächeninhalt <b>füllt das Innere</b> aus.') +
        tabelle(['', 'Umfang', 'Flächeninhalt'], [['Was?', 'der Rand, einmal rundherum', 'das Innere'], ['Rechteck 6 cm · 4 cm', 'U = 2 · (6 + 4) = 20 cm', 'A = 6 · 4 = 24 cm²'], ['Einheit', 'cm, m', '<b>cm², m²</b>'], ['Beispiele', 'Zaun, Rahmen, Borte', 'Rasen, Teppich, Farbe']]) +
        SO(['Lies genau: Was wird gemacht?', 'Geht es <b>rundherum</b> am Rand? → <b>Umfang</b>.', 'Wird etwas <b>bedeckt</b> oder <b>ausgefüllt</b>? → <b>Flächeninhalt</b>.']) +
        BSP('Du streichst eine Wand mit Farbe.', ['Die Farbe bedeckt die ganze Wand.', '→ <b>Flächeninhalt</b>']) +
        achtung('Die Einheit verrät es: Umfang in cm oder m, Flächeninhalt in <b>cm²</b> oder <b>m²</b>.') +
        soTest('Umfang oder Flächeninhalt?', '', 'Du legst eine Lichterkette rund um das Fenster.', '<b>Umfang</b>'),
      aufgaben: ['uOderA', 'uOderA'] },
    { t: 'Flächeneinheiten umwandeln', kurz: 'Benachbarte Flächeneinheiten: <b>mal 100</b>. 1 m² = 100 dm² · 1 dm² = 100 cm² · 1 a = 100 m² · 1 ha = 100 a.',
      html: () => lead('Ein Quadrat mit 1 dm Seite ist 10 cm lang <b>und</b> 10 cm breit: 10 · 10 = 100 cm². Darum ist der Schritt bei Flächen <b>mal 100</b>.') +
        tafel([['ha', 2], ['a', 2], ['m²', 2], ['dm²', 2], ['cm²', 2]], [['', '', '', '', '', '<b>3</b>', '0', '0', '', ''], ['', '<b>2</b>,', '5', '0', '0', '0', '', '', '', '']]) +
        SO(['Jede Einheit hat in der Tabelle <b>zwei</b> Spalten.', 'Die letzte Ziffer vor dem Komma kommt in die <b>letzte</b> Spalte ihrer Einheit. Ziffern nach dem Komma gehen rechts weiter.', 'Füll mit Nullen auf bis zur neuen Einheit und lies dort ab.']) +
        BSP('3 m² in dm² und 2,5 ha in m²', ['3 m² → 3 in die letzte m²-Spalte, Nullen bis dm² → <b>300 dm²</b>', '2,5 ha → 2 in die letzte ha-Spalte, 5 dahinter, Nullen bis m² → <b>25.000 m²</b>']) +
        regeln(['1 m² = 100 dm² · 1 dm² = 100 cm² · 1 a = 100 m² · 1 ha = 100 a = 10.000 m²']) +
        achtung('Nicht mal 10! 1 m² = <b>100</b> dm² (nicht 10 dm²).') +
        soTest('Wandle um. Benutze die Umwandlungstabelle.', '', '300 cm² = ___ dm²', '<b>3</b> dm²'),
      aufgaben: ['einheiten', 'einheiten'] },
  ],
  karten: {
    kaestchen: { t: 'Kästchen zählen', gen: (b) => {
      const l = ganz(3, 10), br = ganz(2, Math.min(6, l)), A = l * br, bild = gitterBild(l, br), frage = 'Jedes Kästchen ist <b>1 cm²</b>. Wie groß ist der Flächeninhalt des blauen Rechtecks?';
      const warum = l + ' Kästchen in einer Reihe, ' + br + ' Reihen: ' + l + ' · ' + br + ' = <b>' + A + ' cm²</b>.';
      if (b === 0) return W(frage, A + ' cm²', anders(A, [2 * (l + br), l + br, A + l, A - br]).map((x) => x + ' cm²'), warum, { bild });
      return T(frage, String(A), warum, { bild, nach: 'cm²', consigne: ['Berechne den Flächeninhalt.'] });
    } },
    rechteck: { t: 'Flächeninhalt Rechteck', gen: (b) => {
      let l = ganz(3, 15), br = ganz(2, l - 1); if (b >= 2 && Math.random() < 0.35) { l = rd(l + 0.5); br = br % 2 ? br + 1 : br; if (br >= l) br = 2; }
      const e = zufall(['cm', 'cm', 'm']), A = rd(l * br), frage = 'Ein Rechteck ist <b>' + Z(l) + ' ' + e + '</b> lang und <b>' + Z(br) + ' ' + e + '</b> breit. Berechne den Flächeninhalt.';
      const warum = 'A = Länge · Breite = ' + Z(l) + ' · ' + Z(br) + ' = <b>' + Z(A) + ' ' + e + '²</b>.', bild = rechteckBild(l, br, e);
      if (b === 0) return W(frage, Z(A) + ' ' + e + '²', anders(A, [rd(2 * (l + br)), rd(l + br), rd(A * 2), rd(A + l)]).map((x) => Z(x) + ' ' + e + '²'), warum, { bild });
      return T(frage, Z(A), warum, { bild, nach: e + '²', consigne: ['Berechne den Flächeninhalt.'] });
    } },
    quadrat: { t: 'Flächeninhalt Quadrat', gen: (b) => {
      const s = ganz(2, 12), e = zufall(['cm', 'cm', 'm']), A = s * s, frage = 'Ein Quadrat hat die Seite <b>' + s + ' ' + e + '</b>. Berechne den Flächeninhalt.';
      const warum = 'Quadrat: A = Seite · Seite = ' + s + ' · ' + s + ' = <b>' + A + ' ' + e + '²</b>.', bild = rechteckBild(s, s, e, true);
      if (b === 0) return W(frage, A + ' ' + e + '²', anders(A, [4 * s, 2 * s, A + s, s + s + s]).map((x) => x + ' ' + e + '²'), warum, { bild });
      return T(frage, String(A), warum, { bild, nach: e + '²', consigne: ['Berechne den Flächeninhalt.'] });
    } },
    rueck: { t: 'Seite aus der Fläche', gen: (b) => {
      let frage, r, warum, fal;
      if (Math.random() < 0.6) { const l = ganz(3, 12), br = ganz(2, 9), A = l * br; frage = 'Ein Rechteck hat den Flächeninhalt <b>' + A + ' cm²</b> und ist <b>' + l + ' cm</b> lang. Wie breit ist es?'; r = br; warum = 'A = Länge · Breite → Breite = A : Länge = ' + A + ' : ' + l + ' = <b>' + br + ' cm</b>.'; fal = [A - l, A / 2, l, br + 1]; }
      else { const s = ganz(2, 12), A = s * s; frage = 'Ein Quadrat hat den Flächeninhalt <b>' + A + ' cm²</b>. Wie lang ist eine Seite?'; r = s; warum = 'Welche Zahl mal sich selbst gibt ' + A + '? ' + s + ' · ' + s + ' = ' + A + ' → <b>' + s + ' cm</b>.'; fal = [A / 2, A / 4, s + 1, s - 1]; }
      if (b === 0) return W(frage, r + ' cm', anders(r, fal).map((x) => Z(x) + ' cm'), warum);
      return T(frage, String(r), warum, { nach: 'cm', consigne: ['Berechne die Seitenlänge.'] });
    } },
    uOderA: { t: 'Umfang oder Fläche?', gen: () => {
      const art = zufall(['satz', 'satz', 'einheit']);
      if (art === 'einheit') {
        const l = ganz(3, 9), br = ganz(2, l - 1), e = zufall(['cm', 'm']), fl = Math.random() < 0.5, w = fl ? l * br : 2 * (l + br);
        return W('Ein Rechteck: ' + l + ' ' + e + ' lang, ' + br + ' ' + e + ' breit. ' + (fl ? 'Flächeninhalt' : 'Umfang') + ' = ' + w + ' <b>___</b>. Welche Einheit passt?', fl ? e + '²' : e, [], (fl ? 'Fläche: ' + e + ' · ' + e + ' = <b>' + e + '²</b>.' : 'Umfang ist eine Länge (der Rand) → <b>' + e + '</b>.'), { optionen: [e, e + '²'] });
      }
      const [s, r] = zufall(UA);
      return W(s + ' Brauchst du den <b>Umfang</b> oder den <b>Flächeninhalt</b>?', r, [], r === 'Umfang' ? 'Es geht <b>rundherum</b> am Rand entlang → <b>Umfang</b>.' : 'Das Innere wird <b>bedeckt</b> → <b>Flächeninhalt</b>.', { optionen: ['Umfang', 'Flächeninhalt'] });
    } },
    einheiten: { t: 'Flächeneinheiten umwandeln', gen: (b) => umwandelnF(zufall(FL), b, b >= 2 && Math.random() < 0.5) },
  },
  test: () => [['kaestchen', 1], ['rechteck', 2], ['quadrat', 1], ['rueck', 2], ['uOderA', 1], ['uOderA', 1], ['einheiten', 2], ['einheiten', 2]],
};

// ---------- Etappe 4: Temperatur ----------
const TG = (t) => zahl(t) + ' °C';
// alle Schreibweisen einer Temperatur (Minus auch als Bindestrich; das Training zeigt die normale Tastatur)
const tempL = (t) => (t < 0 ? ['−' + -t, '-' + -t, '–' + -t, '- ' + -t, '−' + -t + ' °C', '-' + -t + ' °C', '-' + -t + '°C', 'minus ' + -t] : [String(t), '+' + t, t + ' °C', t + '°C', '+' + t + ' °C']);
const TT = (frage, t, warum, x = {}) => T(frage, tempL(t), warum, { zahl: false, nach: '°C', ...x });
const E4 = {
  id: 'temperatur', t: 'Temperatur', sy: '🌡️', farbe: '#ff9f6b', ex: 'Teil 4', punkte: 8,
  imTest: [['Lies die Temperatur ab.'], ['Was ist kälter, was ist wärmer?'], ['Berechne die Temperaturänderung.']],
  regeln: [
    { t: 'Das Thermometer: ein Zahlenstrahl nach oben', kurz: 'Über 0 °C: Plusgrade. Unter 0 °C: <b>Minusgrade</b>. −5 °C heißt: 5 Grad unter null.',
      html: () => lead('Die Skala am Thermometer ist ein <b>senkrechter Zahlenstrahl</b>. Über der 0 stehen die Plusgrade, unter der 0 die <b>Minusgrade</b>. Bei 0 °C gefriert Wasser zu Eis.') +
        '<div class="pt-reihe">' + thermo(-3).replace('width="200"', 'width="150"').replace(/height="(\d+(\.\d+)?)"/, (m, h) => 'height="' + Math.round(h * 0.75) + '"') + '</div>' +
        SO(['Such die <b>0</b> auf der Skala.', 'Zähl die Striche von der 0 bis zum Ende der roten Säule. Jeder kleine Strich ist 1 Grad, die langen Striche sind 5er-Schritte.', 'Endet die Säule <b>über</b> der 0 → Plusgrade (5 °C). Endet sie <b>unter</b> der 0 → Minusgrade (−3 °C).']) +
        BSP('das Thermometer im Bild', ['Die Säule endet <b>unter</b> der 0.', 'Es sind 3 Striche bis zur 0.', '→ <b>−3 °C</b> („minus drei Grad“)']) +
        achtung('Unter der 0 zählst du nach <b>unten</b>: Der Strich unter −5 ist −6, nicht −4.') +
        soTest('Lies die Temperatur ab.', '', 'Die Säule endet 2 Striche unter der 0.', '<b>−2 °C</b>'),
      aufgaben: ['ablesen', 'ablesen'] },
    { t: 'Kälter oder wärmer?', kurz: 'Je tiefer unter 0, desto <b>kälter</b>: −7 °C ist kälter als −2 °C. Jede Plustemperatur ist wärmer als jede Minustemperatur.',
      html: () => lead('Auf dem Thermometer ist <b>oben wärmer</b> und <b>unten kälter</b>.') +
        SO(['Stell dir das Thermometer vor: oben warm, unten kalt.', 'Jede Plustemperatur ist wärmer als jede Minustemperatur.', 'Zwei Minusgrade? Die größere Zahl hinter dem Minus liegt <b>tiefer</b> – sie ist <b>kälter</b>.']) +
        BSP('Ordne von kalt nach warm: 4 °C, −3 °C, 0 °C, −8 °C', ['ganz unten: −8 °C (8 Grad unter 0)', 'dann −3 °C, dann 0 °C', 'ganz oben: 4 °C → <b>−8 °C, −3 °C, 0 °C, 4 °C</b>']) +
        achtung('Bei Minusgraden ist die größere Zahl hinter dem Minus <b>kälter</b>: −9 °C ist kälter als −4 °C.') +
        soTest('Was ist kälter, was ist wärmer?', '', 'Was ist kälter: −7 °C oder −2 °C?', '<b>−7 °C</b> (liegt tiefer)'),
      aufgaben: ['kaelter', 'ordnenT'] },
    { t: 'Der Temperaturunterschied', kurz: 'Schritte auf der Skala zählen. Über die 0 in zwei Teilen: von −3 °C bis 5 °C = 3 + 5 = <b>8 Grad</b>.',
      html: () => lead('Wie viel wärmer oder kälter ist es geworden? Du zählst die <b>Schritte</b> zwischen den beiden Temperaturen.') +
        SO(['Beide über 0 oder beide unter 0? Rechne große Zahl − kleine Zahl (ohne das Minus).', 'Eine unter 0, eine über 0? Zähl in <b>zwei Teilen</b>: erst bis 0, dann weiter.', 'Zähl beide Teile zusammen.']) +
        BSP('von −3 °C bis 5 °C', ['von −3 °C bis 0: <b>3</b> Grad', 'von 0 bis 5 °C: <b>5</b> Grad', '3 + 5 = <b>8 Grad</b>']) +
        regeln(['Beide über 0: von 4 °C bis 9 °C → 9 − 4 = <b>5 Grad</b>', 'Beide unter 0: von −8 °C bis −2 °C → 8 − 2 = <b>6 Grad</b>']) +
        achtung('Über die 0 wird <b>addiert</b>: von −3 °C bis 5 °C sind es 8 Grad – nicht 2.') +
        soTest('Berechne die Temperaturänderung.', '', 'Morgens −4 °C, mittags 6 °C. Um wie viel Grad ist es wärmer?', '4 + 6 = <b>10 Grad</b>'),
      aufgaben: ['unterschied', 'unterschied'] },
    { t: 'Wärmer und kälter werden', kurz: 'Wärmer → nach oben zählen, kälter → nach unten. 4 °C, dann 9 Grad kälter: 4 bis 0, noch 5 → <b>−5 °C</b>.',
      html: () => lead('Steigt die Temperatur, gehst du auf der Skala <b>nach oben</b>. Fällt sie, gehst du <b>nach unten</b>.') +
        SO(['Wärmer → nach <b>oben</b> zählen. Kälter → nach <b>unten</b> zählen.', 'Kommst du an der 0 vorbei? Zähl zuerst bis zur 0.', 'Zähl dann den Rest weiter.']) +
        BSP('4 °C, dann 9 Grad kälter', ['von 4 °C bis 0: 4 Schritte', 'es bleiben 9 − 4 = 5 Schritte unter die 0', '→ <b>−5 °C</b>']) +
        regeln(['−6 °C, dann 10 Grad wärmer: 6 Schritte bis zur 0, es bleiben 4 → <b>4 °C</b>']) +
        achtung('„Kälter“ heißt nach <b>unten</b>: −2 °C, dann 5 Grad kälter, ist <b>−7 °C</b> – nicht 3 °C.') +
        soTest('Berechne die Temperaturänderung.', '', 'Es sind −2 °C. Es wird 5 Grad kälter.', '<b>−7 °C</b>'),
      aufgaben: ['neu', 'neu'] },
  ],
  karten: {
    ablesen: { t: 'Thermometer ablesen', gen: (b) => {
      let t; do { t = ganz(-13, 18); } while (Math.random() < 0.6 && t % 5 === 0);
      const bild = thermo(t), frage = 'Welche Temperatur zeigt das Thermometer?';
      const warum = (t < 0 ? 'Die Säule endet ' + -t + ' Strich' + (t === -1 ? '' : 'e') + ' <b>unter</b> der 0 → ' : t > 0 ? 'Die Säule endet ' + t + ' Strich' + (t === 1 ? '' : 'e') + ' über der 0 → ' : 'Die Säule endet genau bei 0 → ') + '<b>' + TG(t) + '</b>.';
      if (b === 0) return W(frage, TG(t), [...new Set([-t, t + 1, t - 1, t + 5, t - 5].filter((x) => x !== t))].map(TG), warum, { bild });
      return TT(frage, t, warum, { bild, consigne: ['Lies die Temperatur ab.'] });
    } },
    kaelter: { t: 'Kälter oder wärmer?', gen: () => {
      const art = zufall(['minus', 'minus', 'gemischt', 'null']);
      let a, c; do { if (art === 'minus') { a = -ganz(1, 15); c = -ganz(1, 15); } else if (art === 'gemischt') { a = -ganz(1, 12); c = ganz(1, 12); } else { a = 0; c = zufall([-1, 1]) * ganz(1, 9); } } while (a === c);
      if (Math.random() < 0.5) [a, c] = [c, a];
      const kalt = Math.random() < 0.5, r = kalt ? Math.min(a, c) : Math.max(a, c);
      return W('Was ist ' + (kalt ? '<b>kälter</b>' : '<b>wärmer</b>') + ': ' + B(TG(a)) + ' oder ' + B(TG(c)) + '?', TG(r), [], TG(r) + ' liegt auf dem Thermometer weiter ' + (kalt ? 'unten' : 'oben') + ' → <b>' + TG(r) + '</b> ist ' + (kalt ? 'kälter' : 'wärmer') + '.', { optionen: [TG(a), TG(c)] });
    } },
    ordnenT: { t: 'Temperaturen ordnen', gen: (b) => {
      const ts = mischen([-ganz(6, 12), -ganz(1, 5), ganz(0, 4), ganz(6, 15)]), auf = ts.slice().sort((x, y) => x - y);
      if (b === 0) return W('Welche Temperatur ist die <b>kälteste</b>?', TG(auf[0]), [], 'Ganz unten auf dem Thermometer: <b>' + TG(auf[0]) + '</b>. Von kalt nach warm: ' + auf.map(TG).join(' · ') + '.', { optionen: ts.map(TG) });
      if (b === 1) return W('Welche Temperatur ist die <b>wärmste</b>?', TG(auf[3]), [], 'Ganz oben auf dem Thermometer: <b>' + TG(auf[3]) + '</b>.', { optionen: ts.map(TG) });
      return { typ: 'kacheln', frage: 'Ordne von <b>kalt</b> nach <b>warm</b>.', kacheln: ts.map(TG), folge: auf.map(TG), warum: 'Von unten nach oben auf dem Thermometer: <b>' + auf.map(TG).join(' · ') + '</b>.', consigne: ['Ordne die Temperaturen von kalt nach warm.'] };
    } },
    unterschied: { t: 'Temperaturunterschied', gen: (b) => {
      const art = zufall(['ueber0', 'ueber0', 'plus', 'minus']);
      let a, c; if (art === 'ueber0') { a = -ganz(1, 12); c = ganz(1, 15); } else if (art === 'plus') { a = ganz(1, 10); c = a + ganz(2, 12); } else { a = -ganz(6, 15); c = a + ganz(2, 5); }
      const morgens = Math.random() < 0.7, [t1, t2] = morgens ? [a, c] : [c, a], d = c - a;
      const frage = morgens ? 'Morgens sind es <b>' + TG(t1) + '</b>, mittags <b>' + TG(t2) + '</b>. Um wie viel Grad ist es wärmer geworden?' : 'Mittags sind es <b>' + TG(t1) + '</b>, in der Nacht <b>' + TG(t2) + '</b>. Um wie viel Grad ist es kälter geworden?';
      const warum = art === 'ueber0' ? 'Über die 0 in zwei Teilen: von ' + TG(a) + ' bis 0 ' + (a === -1 ? 'ist es 1 Grad' : 'sind es ' + -a + ' Grad') + ', von 0 bis ' + TG(c) + ' ' + (c === 1 ? 'ist es 1 Grad' : 'sind es ' + c + ' Grad') + ' → ' + -a + ' + ' + c + ' = <b>' + d + ' Grad</b>.' : 'Schritte zählen: von ' + TG(a) + ' bis ' + TG(c) + ' sind es <b>' + d + ' Grad</b>.';
      if (b === 0) return W(frage, d + ' °C', anders(d, [Math.abs(Math.abs(c) - Math.abs(a)), d + 1, d - 1, d + 2]).map((x) => x + ' °C'), warum);
      return T(frage, String(d), warum, { nach: '°C', consigne: ['Berechne die Temperaturänderung.'] });
    } },
    neu: { t: 'Neue Temperatur', gen: (b) => {
      const kaelter = Math.random() < 0.6, t = kaelter ? ganz(-5, 10) : -ganz(1, 12), d = kaelter ? ganz(Math.max(2, t + 1), t + 12) : ganz(2, 18), r = kaelter ? t - d : t + d;
      const frage = 'Es sind <b>' + TG(t) + '</b>. Die Temperatur ' + (kaelter ? '<b>fällt</b>' : '<b>steigt</b>') + ' um <b>' + d + ' Grad</b>. Wie viel Grad sind es dann?';
      const ueber = (t > 0 && r < 0) || (t < 0 && r > 0);
      const warum = (ueber ? 'Erst bis zur 0: ' + Math.abs(t) + (Math.abs(t) === 1 ? ' Schritt' : ' Schritte') + '. Es ' + (d - Math.abs(t) === 1 ? 'bleibt 1 Schritt ' : 'bleiben ' + (d - Math.abs(t)) + ' Schritte ') + (kaelter ? 'unter' : 'über') + ' der 0' : 'Auf der Skala ' + d + (d === 1 ? ' Schritt' : ' Schritte') + ' nach ' + (kaelter ? 'unten' : 'oben')) + ' → <b>' + TG(r) + '</b>.';
      if (b === 0) return W(frage, TG(r), [...new Set([-r, t + (kaelter ? d : -d), r + 1, r - 1].filter((x) => x !== r))].map(TG), warum);
      return TT(frage, r, warum, { consigne: ['Wie viel Grad sind es dann?'] });
    } },
  },
  test: () => [['ablesen', 1], ['ablesen', 1], ['kaelter', 1], ['ordnenT', 1], ['unterschied', 2], ['neu', 2]],
  spiel: { t: 'Thermometer-Blitz', sy: '🌡️', was: 'Welche Temperatur? Was ist kälter? Wie warm wird es? Tipp schnell.', karten: ['ablesen', 'kaelter', 'neu', 'unterschied'] },
};

// ---------- Etappe 5: Diagramme und Strichlisten ----------
const TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag'];
const UMFRAGEN = [
  { t: 'Lieblingsobst der Klasse', k: ['Apfel', 'Banane', 'Birne', 'Kiwi', 'Orange'], e: 'Kinder', max: 'Welches Obst ist am beliebtesten?', min: 'Welches Obst ist am wenigsten beliebt?' },
  { t: 'Lieblingssport der Klasse', k: ['Fußball', 'Tennis', 'Schwimmen', 'Basketball', 'Tanzen'], e: 'Kinder', max: 'Welcher Sport ist am beliebtesten?', min: 'Welcher Sport ist am wenigsten beliebt?' },
  { t: 'Lieblingsfarbe der Klasse', k: ['Blau', 'Rot', 'Grün', 'Gelb', 'Schwarz'], e: 'Kinder', max: 'Welche Farbe ist am beliebtesten?', min: 'Welche Farbe ist am wenigsten beliebt?' },
  { t: 'So kommen wir zur Schule', k: ['Bus', 'Fahrrad', 'zu Fuß', 'Auto', 'Zug'], e: 'Kinder', max: 'Was haben die meisten Kinder gewählt?', min: 'Was haben die wenigsten Kinder gewählt?' },
  { t: 'Verkaufte Eiskugeln', k: TAGE, kurz: true, e: 'Kugeln', wert: (k) => 'Wie viele Kugeln wurden am ' + k + ' verkauft?', max: 'An welchem Tag wurden die meisten Kugeln verkauft?', min: 'An welchem Tag wurden die wenigsten Kugeln verkauft?',
    diff: (a, c) => 'Wie viele Kugeln wurden am ' + a + ' mehr verkauft als am ' + c + '?', ges: 'Wie viele Kugeln wurden von Montag bis Freitag verkauft?' },
  { t: 'Bücher aus der Bibliothek', k: TAGE, kurz: true, e: 'Bücher', wert: (k) => 'Wie viele Bücher wurden am ' + k + ' ausgeliehen?', max: 'An welchem Tag wurden die meisten Bücher ausgeliehen?', min: 'An welchem Tag wurden die wenigsten Bücher ausgeliehen?',
    diff: (a, c) => 'Wie viele Bücher wurden am ' + a + ' mehr ausgeliehen als am ' + c + '?', ges: 'Wie viele Bücher wurden in der ganzen Woche ausgeliehen?' },
];
const fWert = (U, k) => (U.wert ? U.wert(k) : 'Wie viele ' + U.e + ' haben „' + k + '“ gewählt?');
const fDiff = (U, a, c) => (U.diff ? U.diff(a, c) : 'Wie viele ' + U.e + ' mehr haben „' + a + '“ gewählt als „' + c + '“?');
const fGes = (U) => U.ges || 'Wie viele ' + U.e + ' wurden insgesamt befragt?';
// Daten: 4–5 Kategorien, alle Werte verschieden (dann gibt es genau einen größten und einen kleinsten)
function daten(gross = false) {
  const U = zufall(UMFRAGEN), n = U.kurz ? 5 : zufall([4, 5]), ks = U.kurz ? U.k : mischen(U.k).slice(0, n), ws = mischen(Array.from({ length: gross ? 19 : 10 }, (_, i) => i + (gross ? 2 : 1))).slice(0, n);
  return { U, ks, ws, bild: balken(U.t, U.kurz ? ks.map((k) => k.slice(0, 2)) : ks, ws) };
}
const STRICH = [{ t: 'Würfeln: Wie oft kam welche Zahl?', k: ['1', '2', '3', '4', '5', '6'], f: (k) => 'Wie oft wurde eine <b>' + k + '</b> gewürfelt?', ges: 'Wie oft wurde insgesamt gewürfelt?' },
  { t: 'Lieblingsfarbe', k: ['Blau', 'Rot', 'Grün', 'Gelb'], f: (k) => 'Wie viele Kinder haben „' + k + '“ gewählt?', ges: 'Wie viele Kinder wurden insgesamt befragt?' },
  { t: 'Autos an der Schule vorbei', k: ['weiß', 'schwarz', 'grau', 'rot'], f: (k) => 'Wie viele <b>' + k + 'e</b> Autos wurden gezählt?', ges: 'Wie viele Autos wurden insgesamt gezählt?' },
  { t: 'Lieblingstier', k: ['Hund', 'Katze', 'Pferd', 'Hase'], f: (k) => 'Wie viele Kinder haben „' + k + '“ gewählt?', ges: 'Wie viele Kinder wurden insgesamt befragt?' }];
const E5 = {
  id: 'daten', t: 'Diagramme und Strichlisten', sy: '📊', farbe: '#b48cff', ex: 'Teil 5', punkte: 10,
  imTest: [['Lies das Balkendiagramm.'], ['Werte die Strichliste aus.']],
  regeln: [
    { t: 'Das Balkendiagramm lesen', kurz: 'Unten die Kategorien, links die Anzahl. Folge dem Balken nach oben und lies <b>links</b> ab.',
      html: () => lead('Ein <b>Balkendiagramm</b> zeigt Zahlen als Balken. Unten (waagerecht) stehen die <b>Kategorien</b> (die Gruppen), links (senkrecht) die <b>Anzahl</b>.') +
        balken('Lieblingsobst der Klasse', ['Apfel', 'Banane', 'Birne', 'Kiwi'], [6, 4, 2, 5]) +
        SO(['Lies den <b>Titel</b>: Worum geht es?', 'Such die Kategorie <b>unten</b>, z. B. „Apfel“.', 'Folge dem Balken bis zu seinem Ende. Geh dann waagerecht nach <b>links</b> zur Zahl.']) +
        BSP('Wie viele Kinder mögen Äpfel am liebsten?', ['Kategorie „Apfel“ unten suchen', 'Der Balken endet auf der Höhe der 6.', '→ <b>6 Kinder</b>']) +
        achtung('Nimm ein Lineal oder deinen Finger, um waagerecht nach links zu gehen – dann verrutschst du nicht.') +
        soTest('Lies das Balkendiagramm.', '', 'Wie viele Kinder mögen Kiwi am liebsten?', '<b>5</b> Kinder'),
      aufgaben: ['balken', 'balken'] },
    { t: 'Vergleichen: am meisten, am wenigsten, Unterschied', kurz: 'Höchster Balken = am meisten. <b>Unterschied = großer Wert − kleiner Wert</b>.',
      html: () => lead('Mit dem Diagramm kannst du Gruppen vergleichen.') +
        balken('Lieblingsobst der Klasse', ['Apfel', 'Banane', 'Birne', 'Kiwi'], [6, 4, 2, 5]) +
        SO(['<b>Am meisten</b>: der höchste Balken. <b>Am wenigsten</b>: der niedrigste.', '„Wie viele <b>mehr</b> …?“: Lies beide Werte ab.', 'Rechne: großer Wert − kleiner Wert.']) +
        BSP('Wie viele Kinder mehr mögen Äpfel als Birnen?', ['Apfel: 6 · Birne: 2', '6 − 2 = <b>4 Kinder</b> mehr']) +
        achtung('„Wie viele mehr …?“ heißt <b>minus</b>, nicht plus: 6 + 2 = 8 ist falsch.') +
        soTest('Lies das Balkendiagramm.', '', 'Welches Obst ist am beliebtesten?', '<b>Apfel</b> (höchster Balken: 6)'),
      aufgaben: ['meiste', 'diff'] },
    { t: 'Die Gesamtzahl', kurz: 'Alle Balken zusammenzählen = <b>Gesamtzahl</b> (z. B. wie viele Kinder befragt wurden).',
      html: () => lead('Willst du wissen, wie viele <b>insgesamt</b> mitgemacht haben, addierst du alle Werte.') +
        balken('Lieblingsobst der Klasse', ['Apfel', 'Banane', 'Birne', 'Kiwi'], [6, 4, 2, 5]) +
        SO(['Lies <b>jeden</b> Balken ab und schreib die Zahl auf.', 'Zähl alle Zahlen zusammen. Tipp: Erst zwei Zahlen zu einer runden Zahl.', 'Zähl nach: So viele Zahlen wie Balken?']) +
        BSP('Wie viele Kinder wurden befragt?', ['Apfel 6 · Banane 4 · Birne 2 · Kiwi 5', '6 + 4 = 10 → 10 + 2 + 5 = <b>17 Kinder</b>', '4 Balken, 4 Zahlen ✓']) +
        achtung('Keinen Balken vergessen! Zähl am Ende nach, wie viele Zahlen du addiert hast.') +
        soTest('Lies das Balkendiagramm.', '', 'Wie viele Kinder mögen Banane oder Birne am liebsten?', '4 + 2 = <b>6</b> Kinder'),
      aufgaben: ['gesamt', 'gesamt'] },
    { t: 'Die Strichliste', kurz: 'Für jeden Fall ein Strich, jeder <b>5. Strich quer</b>: ein Bündel = 5. Häufigkeit = Anzahl der Striche.',
      html: () => lead('Mit einer <b>Strichliste</b> zählst du, wie oft etwas vorkommt. Den <b>fünften</b> Strich ziehst du quer über die vier davor – so entstehen Fünferbündel.') +
        strichliste('Lieblingsfarbe', [['Blau', 7], ['Rot', 5], ['Grün', 3], ['Gelb', 11]]) +
        SO(['Zähl die <b>Bündel</b>: Jedes Bündel (4 Striche + 1 quer) sind 5.', 'Zähl die <b>einzelnen</b> Striche dazu.', 'Bündel · 5 + einzelne Striche = die <b>Häufigkeit</b> (wie oft).']) +
        BSP('Gelb', ['2 Bündel → 2 · 5 = 10', 'dazu 1 einzelner Strich', '10 + 1 = <b>11</b>']) +
        achtung('Ein Bündel hat <b>5</b> Striche – den queren Strich mitzählen!') +
        soTest('Werte die Strichliste aus.', '', 'Blau: 1 Bündel und 2 Striche', '5 + 2 = <b>7</b>'),
      aufgaben: ['strich', 'strich'] },
  ],
  karten: {
    balken: { t: 'Wert ablesen', gen: (b) => {
      const { U, ks, ws, bild } = daten(b >= 2), i = ganz(0, ks.length - 1), v = ws[i], frage = fWert(U, ks[i]), warum = 'Der Balken „' + ks[i] + '“ endet bei <b>' + v + '</b>.';
      if (b === 0) return W(frage, v, anders(v, [v + 1, v - 1, v + 2, ...ws.filter((x) => x !== v)]).slice(0, 5), warum, { bild });
      return T(frage, String(v), warum, { bild, consigne: ['Lies das Balkendiagramm.'] });
    } },
    meiste: { t: 'Am meisten, am wenigsten', gen: () => {
      const { U, ks, ws, bild } = daten(), max = Math.random() < 0.6, w = max ? Math.max(...ws) : Math.min(...ws), r = ks[ws.indexOf(w)];
      return W(max ? U.max : U.min, r, [], (max ? 'Der höchste Balken' : 'Der niedrigste Balken') + ' ist „' + r + '“ (' + w + ') → <b>' + r + '</b>.', { bild, optionen: ks });
    } },
    diff: { t: 'Unterschied', gen: (b) => {
      const { U, ks, ws, bild } = daten(b >= 2), [i, j] = mischen(ks.map((_, x) => x)).slice(0, 2), [g, k] = ws[i] > ws[j] ? [i, j] : [j, i], d = ws[g] - ws[k];
      const frage = fDiff(U, ks[g], ks[k]), warum = '„' + ks[g] + '“: ' + ws[g] + ', „' + ks[k] + '“: ' + ws[k] + ' → ' + ws[g] + ' − ' + ws[k] + ' = <b>' + d + '</b>.';
      if (b === 0) return W(frage, d, anders(d, [ws[g] + ws[k], ws[g], d + 1, d - 1]), warum, { bild });
      return T(frage, String(d), warum, { bild, consigne: ['Lies das Balkendiagramm.'] });
    } },
    gesamt: { t: 'Gesamtzahl', gen: (b) => {
      const { U, ws, bild } = daten(b >= 2), s = ws.reduce((x, y) => x + y, 0), warum = 'Alle Balken zusammen: ' + ws.join(' + ') + ' = <b>' + s + '</b>.';
      if (b === 0) return W(fGes(U), s, anders(s, [s + 1, s - 1, s + 2, s - Math.min(...ws), Math.max(...ws)]).slice(0, 5), warum, { bild });
      return T(fGes(U), String(s), warum, { bild, consigne: ['Lies das Balkendiagramm.'] });
    } },
    strich: { t: 'Strichliste auswerten', gen: (b) => {
      const S = zufall(STRICH), ks = S.k, ns = ks.map(() => ganz(2, 14)), bild = strichliste(S.t, ks.map((k, i) => [k, ns[i]]));
      if (b >= 2 && Math.random() < 0.35) { const s = ns.reduce((x, y) => x + y, 0); return T(S.ges, String(s), 'Alle Häufigkeiten zusammen: ' + ns.join(' + ') + ' = <b>' + s + '</b>.', { bild, consigne: ['Werte die Strichliste aus.'] }); }
      const i = ganz(0, ks.length - 1), n = ns[i], g = Math.floor(n / 5), r = n % 5, frage = S.f(ks[i]);
      const warum = (g ? g + (g === 1 ? ' Bündel' : ' Bündel') + ' (' + g * 5 + ')' + (r ? ' und ' + r + ' Strich' + (r > 1 ? 'e' : '') : '') : r + ' Striche') + ' → <b>' + n + '</b>.';
      if (b === 0) return W(frage, n, anders(n, [g * 4 + r, g + r, n + 1, n - 1, n + 5]).slice(0, 5), warum, { bild });
      return T(frage, String(n), warum, { bild, consigne: ['Werte die Strichliste aus.'] });
    } },
  },
  test: () => [['balken', 2], ['meiste', 1], ['diff', 2], ['gesamt', 2], ['strich', 1], ['strich', 1], ['balken', 1]],
  spiel: { t: 'Diagramm-Blitz', sy: '📊', was: 'Wie hoch ist der Balken? Was ist am beliebtesten? Wie viele Striche? Tipp schnell.', karten: ['balken', 'meiste', 'strich'] },
};

// ---------- Etappe 6: Der Mittelwert ----------
// n ganze Zahlen mit ganzzahligem Mittelwert m
function werteMit(n, m, streu = 6) {
  for (;;) { const xs = Array.from({ length: n - 1 }, () => ganz(Math.max(0, m - streu), m + streu)), last = n * m - xs.reduce((a, c) => a + c, 0); if (last >= Math.max(0, m - streu - 2) && last <= m + streu + 2) { const all = mischen([...xs, last]); if (new Set(all).size > 1) return all; } }
}
// [Text, Einheit, Anzahl der Werte, Mittelwert von … bis, Streuung]
const MSACH = [
  [(xs) => 'Lina hat in vier Tests diese Punkte (von 20): <b>' + xs.join(', ') + '</b>. Wie viele Punkte hat sie im Durchschnitt?', 'Punkte', 4, 8, 14, 4],
  [(xs) => 'Drei Geschwister sind <b>' + xs.join(', ') + '</b> Jahre alt. Wie alt sind sie im Durchschnitt?', 'Jahre', 3, 8, 14, 4],
  [(xs) => 'Sam spielt Basketball. In 5 Spielen wirft er <b>' + xs.join(', ') + '</b> Körbe. Wie viele Körbe wirft er im Durchschnitt pro Spiel?', 'Körbe', 5, 3, 12, 3],
  [(xs) => 'Amira misst an 5 Tagen mittags diese Temperaturen (in °C): <b>' + xs.join(', ') + '</b>. Wie hoch ist der Mittelwert?', '°C', 5, 8, 20, 4],
  [(xs) => 'Ben läuft an 4 Tagen <b>' + xs.join(', ') + '</b> Runden. Wie viele Runden läuft er im Durchschnitt?', 'Runden', 4, 3, 10, 3],
  [(xs) => 'Drei Kinder haben <b>' + xs.join(', ') + '</b> Bonbons. Wie viele Bonbons hat jedes Kind im Durchschnitt?', 'Bonbons', 3, 4, 12, 4],
];
const E6 = {
  id: 'mittelwert', t: 'Der Mittelwert', sy: '⚖️', farbe: '#ff8ac6', ex: 'Teil 6', punkte: 10,
  imTest: [['Berechne den Mittelwert.'], ['Löse die Sachaufgabe.']],
  regeln: [
    { t: 'Der Mittelwert: gerecht verteilen', kurz: 'Der <b>Mittelwert</b> (moy) = <b>Summe : Anzahl</b>. Lina 4, Sam 6, Mia 8 → 18 : 3 = 6.',
      html: () => lead('Der <b>Mittelwert</b> (auch <b>Durchschnitt</b>) ist die Zahl, die jeder hätte, wenn man alles <b>gerecht</b> verteilt. Kurz schreibt man <b>moy</b> (französisch „moyenne“).') +
        balken('Bonbons', ['Lina', 'Sam', 'Mia'], [4, 6, 8], 6) +
        SO(['Zähl alle Werte zusammen → <b>Summe</b>.', 'Zähl, wie viele Werte es sind → <b>Anzahl</b>.', 'Rechne <b>Summe : Anzahl</b>.']) +
        BSP('Lina hat 4, Sam 6, Mia 8 Bonbons.', ['Summe: 4 + 6 + 8 = 18', 'Anzahl: 3 Kinder', 'moy = 18 : 3 = <b>6</b> → Mia gibt Lina 2, dann hat jedes Kind 6.']) +
        achtung('Durch die <b>Anzahl der Werte</b> teilen – nicht immer durch 2!') +
        soTest('Berechne den Mittelwert.', '', '4, 8, 6, 2', 'moy = (4 + 8 + 6 + 2) : 4 = 20 : 4 = <b>5</b>'),
      aufgaben: ['schritt', 'mittel'] },
    { t: 'Mittelwert in Sachaufgaben', kurz: 'Werte aus dem Text holen, <b>Summe : Anzahl</b>, Einheit dazuschreiben.',
      html: () => lead('In Sachaufgaben stehen die Werte in einem Text: Punkte, Temperaturen, Alter …') +
        SO(['Schreib alle Werte aus dem Text heraus.', 'Rechne Summe : Anzahl.', 'Schreib die Einheit dazu (Punkte, °C, Jahre).']) +
        BSP('Amira hat in 4 Spielen 12, 8, 15 und 9 Punkte.', ['Summe: 12 + 8 + 15 + 9 = 44', 'Anzahl: 4 Spiele', 'moy = 44 : 4 = <b>11 Punkte</b>']) +
        achtung('Lies genau, wie viele Werte es sind: an 5 Tagen gemessen → durch <b>5</b> teilen.') +
        soTest('Löse die Sachaufgabe.', '', 'Drei Geschwister sind 9, 13 und 11 Jahre alt. Wie alt sind sie im Durchschnitt?', '33 : 3 = <b>11 Jahre</b>'),
      aufgaben: ['sachM', 'sachM'] },
    { t: 'Kontrolle: zwischen klein und groß', kurz: 'Der Mittelwert liegt immer <b>zwischen</b> dem kleinsten und dem größten Wert.',
      html: () => lead('Mit dieser Regel prüfst du dein Ergebnis in einer Sekunde.') +
        SO(['Such den <b>kleinsten</b> und den <b>größten</b> Wert.', 'Der Mittelwert muss <b>dazwischen</b> liegen.', 'Liegt er außerhalb? Dann hast du dich verrechnet – oft fehlt das Teilen.']) +
        BSP('Werte 12, 8, 10, 14 – du hast 11 heraus.', ['kleinster Wert: 8 · größter Wert: 14', '11 liegt dazwischen ✓', 'Hättest du 44: viel zu groß → du hast vergessen, durch 4 zu teilen.']) +
        achtung('Ist dein Mittelwert größer als der größte Wert, stimmt etwas nicht.') +
        soTest('Welcher Mittelwert kann stimmen?', '', 'Werte 15, 4, 14 – ist es 3, 11 oder 33?', '<b>11</b> (liegt zwischen 4 und 15)'),
      aufgaben: ['kontrolle', 'kontrolle'] },
    { t: 'Rückwärts: ein Wert fehlt', kurz: 'Mittelwert · Anzahl = Summe. Mittelwert von 6 und ? ist 10 → Summe 20 → 20 − 6 = <b>14</b>.',
      html: () => lead('Kennst du den Mittelwert, kannst du die Summe ausrechnen – und damit einen fehlenden Wert finden.') +
        SO(['Rechne <b>Summe = Mittelwert · Anzahl</b>.', 'Zieh die bekannten Werte von der Summe ab.', 'Was übrig bleibt, ist der fehlende Wert. Mach die Probe.']) +
        BSP('Der Mittelwert von 6 und einer zweiten Zahl ist 10.', ['Summe = 10 · 2 = 20', 'zweite Zahl: 20 − 6 = <b>14</b>', 'Probe: (6 + 14) : 2 = 10 ✓']) +
        achtung('Anzahl genau zählen: Bei „3 Zahlen“ ist die Summe Mittelwert · <b>3</b>.') +
        soTest('Löse die Sachaufgabe.', '', 'Der Mittelwert von 3 Zahlen ist 8. Zwei Zahlen sind 5 und 9. Wie heißt die dritte?', '8 · 3 = 24 → 24 − 5 − 9 = <b>10</b>'),
      aufgaben: ['fehlt', 'fehlt'] },
  ],
  karten: {
    mittel: { t: 'Mittelwert berechnen', gen: (b) => {
      const n = ganz(3, 5), m = ganz(3, b >= 2 ? 25 : 12), xs = werteMit(n, m), s = n * m, frage = 'Berechne den Mittelwert von ' + B(xs.join(', ')) + '.';
      const warum = 'Summe: ' + xs.join(' + ') + ' = ' + s + '. Anzahl: ' + n + '. Mittelwert: ' + s + ' : ' + n + ' = <b>' + m + '</b>.';
      if (b === 0) return W(frage, m, anders(m, [s, s / 2, Math.max(...xs) - Math.min(...xs), m + 1, m - 1]).filter((x) => Number.isInteger(x) || x * 2 === Math.round(x * 2)).slice(0, 5).map(Z), warum);
      return T(frage, String(m), warum, { consigne: ['Berechne den Mittelwert.'] });
    } },
    sachM: { t: 'Mittelwert im Alltag', gen: (b) => {
      const [f, e, n, mi, ma, st] = zufall(MSACH), m = ganz(mi, ma), xs = werteMit(n, m, st), frage = f(xs), s = n * m;
      const warum = 'Summe: ' + xs.join(' + ') + ' = ' + s + '. ' + s + ' : ' + n + ' = <b>' + m + ' ' + e + '</b>.';
      if (b === 0) return W(frage, m + ' ' + e, anders(m, [s, s / 2, m + 1, m + 2, m - 1]).filter((x) => Number.isInteger(x)).slice(0, 5).map((x) => x + ' ' + e), warum);
      return T(frage, String(m), warum, { nach: e, consigne: ['Löse die Sachaufgabe.'] });
    } },
    schritt: { t: 'Wie rechnet man den Mittelwert?', gen: () => {
      const n = ganz(3, 6);
      if (Math.random() < 0.5) return W('Du hast <b>' + n + '</b> Werte. Wie berechnest du den Mittelwert?', 'alle addieren, dann durch ' + n + ' teilen', ['alle addieren, dann durch 2 teilen', 'größter Wert minus kleinster Wert', 'alle Werte malnehmen', 'den größten Wert nehmen'], 'Mittelwert = Summe : Anzahl → alle addieren, dann durch <b>' + n + '</b> teilen (so viele Werte gibt es).');
      const m = ganz(3, 15), s = n * m;
      return W('Die Summe von <b>' + n + '</b> Werten ist <b>' + s + '</b>. Wie groß ist der Mittelwert?', m, anders(m, [s / 2, s - n, s, m + 1]).filter((x) => Number.isInteger(x)), 'Mittelwert = Summe : Anzahl = ' + s + ' : ' + n + ' = <b>' + m + '</b>.');
    } },
    kontrolle: { t: 'Kann das stimmen?', gen: () => {
      const n = ganz(3, 5), m = ganz(6, 20), xs = werteMit(n, m, 5), mi = Math.min(...xs), ma = Math.max(...xs), s = n * m;
      return W('Werte: ' + B(xs.join(', ')) + '. Welcher Mittelwert kann stimmen – ohne genau zu rechnen?', m, [s, mi - ganz(1, 3), ma + ganz(2, 5)].filter((x) => x > 0 && (x < mi || x > ma)), 'Der Mittelwert liegt immer zwischen dem kleinsten (' + mi + ') und dem größten Wert (' + ma + '). Nur <b>' + m + '</b> passt. Genau: ' + s + ' : ' + n + ' = ' + m + '.');
    } },
    fehlt: { t: 'Fehlender Wert', gen: (b) => {
      const n = b >= 2 ? zufall([2, 3]) : 2, m = ganz(5, 15), bek = Array.from({ length: n - 1 }, () => ganz(Math.max(1, m - 6), m + 6)), r = n * m - bek.reduce((a, c) => a + c, 0);
      if (r <= 0 || r === m || bek.includes(m)) return E6.karten.fehlt.gen(b);
      const frage = n === 2 ? 'Der Mittelwert von <b>' + bek[0] + '</b> und einer zweiten Zahl ist <b>' + m + '</b>. Wie heißt die zweite Zahl?' : 'Der Mittelwert von 3 Zahlen ist <b>' + m + '</b>. Zwei Zahlen sind <b>' + bek.join('</b> und <b>') + '</b>. Wie heißt die dritte Zahl?';
      const warum = 'Summe = Mittelwert · Anzahl = ' + m + ' · ' + n + ' = ' + n * m + '. Fehlende Zahl: ' + n * m + ' − ' + bek.join(' − ') + ' = <b>' + r + '</b>.';
      if (b === 0) return W(frage, r, anders(r, [Math.abs(m - bek[0]), m + bek[0], m, 2 * m]), warum);
      return T(frage, String(r), warum, { consigne: ['Löse.'] });
    } },
  },
  test: () => [['mittel', 2], ['mittel', 1], ['sachM', 2], ['schritt', 1], ['kontrolle', 1], ['fehlt', 2], ['sachM', 1]],
};

export default {
  code: 'TEST-MA3', fach: 'ma', nr: 3, titel: 'Dezimalzahlen, Fläche, Temperatur und Statistik', thema: 'Runden, mal und geteilt mit Komma, Flächeninhalt, Temperatur, Diagramme und Mittelwert', a1: '#e76f51', a2: '#f4a261', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Fischerhut „Diagramm“', { art: 'kopf', sy: '📊', wert: 'bucket', farbe: '#e76f51' }],
};
