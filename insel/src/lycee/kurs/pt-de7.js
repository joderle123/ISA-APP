// Prüfungs-Training Deutsch · Modul 7 „Medien und Werbung“ (B1: Medienkonsum, Werbung, Verpackungen)
// Inhalte: Modulheft tools/hefte/inhalt/deutsch-m7.mjs (ALLUX 7P–5P): Indefinitpronomen (alle, einige, niemand), Netiquette (darf / muss nicht / sollte),
// Adjektive mit -frei, -los, -bar, un-, Komparativ und Superlativ in der Werbung, Passiv mit wurde in Nachrichten, indirekte Fragen, Relativsätze (Nom., Akk., Dat.).
// 7 Etappen = 7 Teile des Tests, zusammen 60 Punkte. Stufe 0 = antippen, Stufe 1 = Kacheln oder antippen, ab Stufe 2 = selbst schreiben.
// Personen, Marken, Bands und Meldungen: ausgedacht.
import { esc, zufall, mischen, ganz, wahlAus, lead, achtung, trick, regeln, soTest, tabelle, textKasten } from './pruefung-hilfe.js';

const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [].concat(loesung).map(String), warum, ...x });
const K = (frage, kacheln, loesungen, warum, x = {}) => ({ typ: 'kacheln', frage, kacheln: mischen(kacheln), folge: kacheln, loesungen: [].concat(loesungen), warum, ...x });
const L = '<span class="pf-luecke">___</span>';
const lueckeSatz = (s) => esc(s).replace('___', L);
const teile = (s) => { const i = s.indexOf('___'); return { vor: s.slice(0, i).trim(), nach: s.slice(i + 3).trim() }; };
// Lückensatz zum Schreiben: Die Frage ist nur der Hinweis, der Satz steht um das Eingabefeld herum
const TL = (hinweis, satz, r, warum, x = {}) => T(hinweis, r, warum, { ...teile(satz), breit: true, ...x });
const klein = (s) => s.charAt(0).toLowerCase() + s.slice(1);
// „So gehst du vor“: Vorgehen als nummerierte Schritte
const schritte = (z) => '<p class="pf-schritt"><b>So gehst du vor:</b></p><ol class="pf-schritte">' + z.map((x) => '<li>' + x + '</li>').join('') + '</ol>';
const fuell = (s, r) => esc(s.replace('___', r));

// ---------- Etappe 1: Medien im Alltag – alle, einige, niemand ----------
// [Zahl, Satz, Lösung, Optionen, weitere richtige Lösungen beim Schreiben]
const INDEF = [['24 von 24', '___ haben ein Handy.', 'Alle', ['Alle', 'Einige', 'Wenige', 'Niemand'], []],
  ['0 von 24', '___ liest die Zeitung auf Papier.', 'Niemand', ['Niemand', 'Jeder', 'Jemand', 'Alle'], ['Keiner']],
  ['23 von 24', '___ finden: Ohne Handy geht es nicht.', 'Fast alle', ['Fast alle', 'Wenige', 'Einige', 'Niemand'], ['Die meisten']],
  ['18 von 24', '___ schauen am liebsten Videos.', 'Die meisten', ['Die meisten', 'Wenige', 'Alle', 'Niemand'], ['Viele']],
  ['2 von 24', 'Nur ___ hören Radio.', 'wenige', ['wenige', 'alle', 'die meisten', 'niemand'], ['einige']],
  ['5 von 24', '___ haben schon eine Handypause gemacht.', 'Einige', ['Einige', 'Alle', 'Die meisten', 'Niemand'], ['Manche', 'Wenige']],
  ['1 von 24', '___ hat einen Zettel ohne Namen abgegeben.', 'Jemand', ['Jemand', 'Niemand', 'Alle', 'Die meisten'], []],
  ['15 von 24', 'Für ___ ist Fernsehen nicht mehr wichtig.', 'viele', ['viele', 'niemand', 'alle', 'wenige'], ['die meisten']]];
// [Satz, Grundform, Lösung, typische Fehler, Erklärung]
const VERBF = [['Niemand ___ nachts antworten.', 'müssen', 'muss', ['müssen', 'musst', 'müsst'], 'niemand = keine Person → Singular'],
  ['Alle ___ ein Handy.', 'haben', 'haben', ['hat', 'habt', 'hast'], 'alle = viele Personen → Plural'],
  ['Jeder ___ selbst über sein Foto.', 'entscheiden', 'entscheidet', ['entscheiden', 'entscheidest', 'entscheide'], 'jeder → Singular'],
  ['Jemand ___ mein Foto geteilt.', 'haben', 'hat', ['haben', 'habt', 'hast'], 'jemand = eine Person → Singular'],
  ['Die meisten ___ am liebsten Videos.', 'schauen', 'schauen', ['schaut', 'schaust', 'schaue'], 'die meisten = viele Personen → Plural'],
  ['Einige ___ manchmal eine Handypause.', 'machen', 'machen', ['macht', 'machst', 'mache'], 'einige → Plural'],
  ['Niemand ___ die Zeitung auf Papier.', 'lesen', 'liest', ['lesen', 'lest', 'liesen'], 'niemand → Singular'],
  ['Jeder ___ genug schlafen.', 'sollen', 'soll', ['sollen', 'sollst', 'sollt'], 'jeder → Singular'],
  ['Viele ___ Serien lieber auf dem Handy.', 'sehen', 'sehen', ['sieht', 'seht', 'siehst'], 'viele → Plural'],
  ['Fast niemand ___ noch Radio.', 'hören', 'hört', ['hören', 'hörst', 'höre'], 'niemand → Singular']];
// [Regel, Modalverb, Bedeutung]
const NETZ = [['Man darf keine Fotos von anderen ohne Erlaubnis posten.', 'darf', 'verboten'], ['Man muss nachts nicht antworten.', 'muss', 'nicht nötig'], ['Man sollte freundlich bleiben.', 'sollte', 'ein guter Rat'],
  ['Man darf keine privaten Nachrichten weiterleiten.', 'darf', 'verboten'], ['Niemand muss nach 21 Uhr antworten.', 'muss', 'nicht nötig'], ['Man sollte nicht alles in Großbuchstaben schreiben.', 'sollte', 'ein guter Rat'],
  ['Man muss nicht jedes Video kommentieren.', 'muss', 'nicht nötig'], ['Man sollte vor dem Posten nachdenken.', 'sollte', 'ein guter Rat'], ['Man darf niemanden beleidigen.', 'darf', 'verboten']];
const NETZB = { verboten: 'Das ist verboten.', 'nicht nötig': 'Das ist nicht nötig.', 'ein guter Rat': 'Das ist ein guter Rat.' };
const MEDIEN = [['Videos', 'schauen am liebsten Videos'], ['Chatten', 'chatten am liebsten'], ['Spiele', 'spielen am liebsten'], ['Musik', 'hören am liebsten Musik'], ['Serien', 'schauen am liebsten Serien'], ['Fotos', 'machen am liebsten Fotos']];
// Balkendiagramm (weißer Hintergrund, dunkle Schrift)
function balken(titel, daten) {
  const max = Math.max(...daten.map((d) => d[1])), h = 50 + daten.length * 36;
  return '<svg viewBox="0 0 420 ' + h + '" class="pt-svg" role="img" aria-label="Diagramm"><rect x="0" y="0" width="420" height="' + h + '" rx="10" fill="#fff"/><text x="14" y="26" font-size="14" font-weight="800" fill="#1d2233">' + esc(titel) + '</text>' +
    daten.map(([t, n], i) => { const y = 42 + i * 36, w = Math.round((n / max) * 210); return '<text x="14" y="' + (y + 18) + '" font-size="15" fill="#1d2233">' + esc(t) + '</text><rect x="130" y="' + y + '" width="' + w + '" height="26" rx="5" fill="#6f4bd8"/><text x="' + (138 + w) + '" y="' + (y + 19) + '" font-size="15" font-weight="800" fill="#1d2233">' + n + '</text>'; }).join('') + '</svg>';
}
function diagrammDaten() {
  for (;;) { const v = [ganz(1, 12), ganz(1, 12), ganz(1, 12)], r = 24 - v[0] - v[1] - v[2], alle = [...v, r]; if (r >= 1 && new Set(alle).size === 4) return mischen(MEDIEN).slice(0, 4).map((m, i) => [m[0], alle[i], m[1]]); }
}
const E1 = {
  id: 'mengen', t: 'Medien im Alltag: alle, einige, niemand', sy: '📊', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 8,
  imTest: [['Ergänze: alle, die meisten, viele, einige, wenige, jemand, niemand.'], ['Ergänze das Verb.'], ['Lies das Diagramm.'], ['Was bedeutet die Regel?']],
  regeln: [
    { t: 'Wie viele? Von alle bis niemand', kurz: '<b>alle</b> (100 %) · <b>fast alle</b> · <b>die meisten</b> · <b>viele</b> · <b>einige / manche</b> · <b>wenige</b> · <b>niemand</b> (0 %)',
      html: () => lead('Mit diesen Wörtern sagst du, <b>wie viele</b> Personen etwas machen – zum Beispiel bei einer Umfrage.') +
        schritte(['Lies zuerst die <b>Zahl</b>: 24 von 24? 0 von 24?', 'Such die Zahl in der Tabelle: alle → fast alle → die meisten → viele → einige → wenige → niemand.', 'Eine einzige Person (1 von 24) → <b>jemand</b>.']) +
        tabelle(['Wort', 'Wie viele? (von 24)', 'Beispiel'], [['alle', '24', '<b>Alle</b> haben ein Handy.'], ['fast alle', '22–23', '<b>Fast alle</b> finden: Ohne Handy geht es nicht.'], ['die meisten', 'mehr als die Hälfte', '<b>Die meisten</b> schauen Videos.'], ['viele', 'eine große Gruppe', 'Für <b>viele</b> ist Fernsehen unwichtig.'],
          ['einige, manche', 'ein paar', '<b>Einige</b> machen Pausen.'], ['wenige', 'sehr wenige', 'Nur <b>wenige</b> hören Radio.'], ['jemand', '1', '<b>Jemand</b> hat einen Zettel ohne Namen abgegeben.'], ['niemand, keiner', '0', '<b>Niemand</b> liest die Zeitung auf Papier.']]) +
        achtung('Am Satzanfang groß (<b>Die meisten</b> …), in der Satzmitte klein (Nur <b>wenige</b> …).') +
        soTest('Ergänze: alle, die meisten, einige, niemand.', '', L + ' liest die Zeitung auf Papier. (0 von 24)', '<b>Niemand</b> liest die Zeitung auf Papier.'),
      aufgaben: ['indef', 'indef'] },
    { t: 'jemand, niemand, jeder – das Verb im Singular', kurz: '<b>Jemand hat</b> … · <b>Niemand muss</b> … · <b>Jeder entscheidet</b> … – aber: <b>Alle haben</b> … · <b>Einige machen</b> …',
      html: () => lead('<b>jemand</b> (eine Person), <b>niemand</b> (keine Person) und <b>jeder</b> (jede Person einzeln) haben das Verb im <b>Singular</b> – wie „er“.') +
        schritte(['Lies das Wort vorn: jemand, niemand, jeder? Oder alle, viele, einige, die meisten?', 'jemand, niemand, jeder → Verb wie bei <b>er</b>: hat, muss, liest.', 'alle, viele, einige, die meisten → Verb wie bei <b>sie</b> (viele): haben, machen, sehen.']) +
        tabelle(['Wort', 'Verb', 'Beispiel'], [['jemand', 'Singular', '<b>Jemand hat</b> mein Foto geteilt.'], ['niemand', 'Singular', '<b>Niemand muss</b> nachts antworten.'], ['jeder', 'Singular', '<b>Jeder entscheidet</b> selbst über sein Bild.'], ['alle, viele, einige', 'Plural', '<b>Alle haben</b> ein Handy. <b>Einige machen</b> Pausen.']]) +
        achtung('Nicht: „Niemand lesen …“ oder „Alle hat …“. Und: niemand <b>liest</b> (e → ie wie bei er).') +
        soTest('Ergänze das Verb.', '', 'Niemand ' + L + ' die Zeitung auf Papier. (lesen)', 'Niemand <b>liest</b> die Zeitung auf Papier.'),
      aufgaben: ['verb', 'verb'] },
    { t: 'Diagramme lesen', kurz: 'Erst den <b>Titel</b> lesen (Was wurde gefragt? Wie viele Personen?), dann die <b>größte</b> und die <b>kleinste</b> Gruppe suchen.',
      html: () => lead('Umfragen zeigen ihre Ergebnisse oft als <b>Diagramm</b>. Jeder Balken ist eine Gruppe. Die Zahl am Balken sagt, wie viele Personen es sind.') +
        balken('Was machst du am liebsten am Handy? (24 Jugendliche)', [['Videos', 10], ['Chatten', 7], ['Spiele', 5], ['Musik', 2]]) +
        schritte(['Lies den <b>Titel</b>: Was wurde gefragt? Wie viele haben geantwortet?', 'Der <b>längste</b> Balken ist die größte Gruppe (Videos, 10). Der <b>kürzeste</b> ist die kleinste (Musik, 2).', 'Fragt man „Wie viele …?“, such den Balken und lies die Zahl daneben.']) +
        achtung('Die Frage nennt die Gruppe oft mit anderen Wörtern: „chatten am liebsten“ = Balken <b>Chatten</b>.') +
        soTest('Lies das Diagramm.', '', 'Wie viele Jugendliche chatten am liebsten?', '<b>7</b>'),
      aufgaben: ['diagramm', 'diagramm'] },
    { t: 'Regeln im Netz: darf nicht, muss nicht, sollte', kurz: 'Man <b>darf</b> nicht … = verboten · Man <b>muss</b> nicht … = nicht nötig · Man <b>sollte</b> … = ein guter Rat',
      html: () => lead('Für den Klassenchat gibt es Regeln (<b>Netiquette</b>). Das <b>Modalverb</b> zeigt dir die Bedeutung.') +
        schritte(['Such das Modalverb: darf, muss oder sollte?', '<b>darf</b> + nicht / kein / niemanden → <b>verboten</b>. <b>muss</b> + nicht → <b>nicht nötig</b>.', '<b>sollte</b> → ein <b>guter Rat</b>.']) +
        tabelle(['Regel', 'Bedeutung'], [['Man <b>darf</b> keine Fotos ohne Erlaubnis posten.', 'Das ist <b>verboten</b>.'], ['Man <b>muss</b> nachts <b>nicht</b> antworten.', 'Das ist <b>nicht nötig</b>.'], ['Man <b>sollte</b> freundlich bleiben.', 'Das ist ein <b>guter Rat</b>.']]) +
        achtung('„muss nicht“ ist <b>nicht</b> „darf nicht“! Wirst du im Netz beleidigt? Mach Screenshots, antworte nicht, sprich mit einer erwachsenen Person. Hilfe: BEE SECURE Helpline <b>8002 1234</b> oder <b>116 111</b>.') +
        soTest('Was bedeutet die Regel?', '', '„Man muss nachts nicht antworten.“', '<b>Das ist nicht nötig.</b>'),
      aufgaben: ['netz', 'netz'] },
  ],
  karten: {
    indef: { t: 'alle, einige, niemand …', gen: (b) => {
      const [z, s, r, opt, alt] = zufall(INDEF), warum = '<b>' + z + '</b> → <b>' + r + '</b>: ' + fuell(s, r), con = ['Ergänze: alle, die meisten, viele, einige, wenige, jemand, niemand.'];
      if (b < 2) return W(lueckeSatz(s) + ' <small>(' + z + ')</small>', r, [], warum, { optionen: mischen(opt), consigne: con });
      return TL('Ergänze das passende Wort. Es sind <b>' + z + '</b>.', s, [r, ...alt], warum, { consigne: con });
    } },
    verb: { t: 'Singular oder Plural?', gen: (b) => {
      const [s, v, r, f, why] = zufall(VERBF), warum = esc(why) + ': <b>' + fuell(s, r) + '</b>', con = ['Ergänze das Verb.'];
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + v + ')</small>', r, f, warum, { consigne: con });
      return TL('Ergänze das Verb <b>' + v + '</b>.', s, r, warum, { consigne: con });
    } },
    diagramm: { t: 'Diagramme lesen', gen: (b) => {
      const D = diagrammDaten(), bild = balken('Was machst du am liebsten am Handy? (24 Jugendliche)', D.map((d) => [d[0], d[1]])), namen = D.map((d) => d[0]);
      const sort = D.slice().sort((x, y) => y[1] - x[1]), art = zufall(['max', 'min', 'zahl', 'zahl']), con = ['Lies das Diagramm.'];
      if (art === 'max') return W('Welche Gruppe ist am <b>größten</b>?', sort[0][0], [], 'Der längste Balken: <b>' + sort[0][0] + '</b> (' + sort[0][1] + ' von 24) – die größte Gruppe.', { bild, optionen: namen, consigne: con });
      if (art === 'min') return W('Welche Gruppe ist am <b>kleinsten</b>?', sort[3][0], [], 'Der kürzeste Balken: <b>' + sort[3][0] + '</b> (nur ' + sort[3][1] + ' von 24).', { bild, optionen: namen, consigne: con });
      const d = zufall(D), frage = 'Wie viele Jugendliche ' + d[2] + '?', warum = 'Am Balken „' + d[0] + '“ steht <b>' + d[1] + '</b>.';
      if (b < 2) return W(frage, d[1], D.filter((x) => x !== d).map((x) => x[1]).concat([24 - d[1]]), warum, { bild, consigne: con });
      return T(frage, String(d[1]), warum, { bild, zahl: true, consigne: con });
    } },
    netz: { t: 'darf nicht, muss nicht, sollte', gen: (b) => {
      const [s, m, bed] = zufall(NETZ), r = NETZB[bed], warum = '„' + esc(s) + '“ → <b>' + r + '</b> (' + (m === 'darf' ? 'nicht dürfen = verboten' : m === 'muss' ? 'nicht müssen = nicht nötig' : 'sollte = ein Rat') + ')';
      if (b < 2) return W('„' + esc(s) + '“ – Was bedeutet die Regel?', r, [], warum, { optionen: ['Das ist verboten.', 'Das ist nicht nötig.', 'Das ist ein guter Rat.'], consigne: ['Was bedeutet die Regel?'] });
      const satz = s.replace(' ' + m + ' ', ' ___ ');
      return TL('Ergänze das Modalverb (<b>darf, muss</b> oder <b>sollte</b>). Bedeutung: <b>' + r + '</b>', satz, m === 'sollte' ? ['sollte', 'soll'] : m, warum, { consigne: ['Ergänze das Modalverb.'] });
    } },
  },
  test: () => [['indef', 1], ['indef', 1], ['verb', 1], ['verb', 1], ['diagramm', 1], ['diagramm', 1], ['netz', 1], ['netz', 1]],
  spiel: { t: 'Mengen-Blitz', sy: '⚡', was: 'alle, einige oder niemand? Singular oder Plural? Tipp schnell.', karten: ['indef', 'verb', 'netz'] },
};

// ---------- Etappe 2: Packungen und Werbung – Adjektive ----------
// [Bedeutung, Satz, Lösung, falsche Bildungen, weitere richtige Lösungen]
const ADJ = [['ohne Zucker', 'Dieser Saft ist ___.', 'zuckerfrei', ['zuckerarm', 'zuckerbar', 'zuckrig'], []], ['kostet nichts', 'Der Eintritt ist ___.', 'kostenlos', ['kostbar', 'kostenarm', 'kostig'], ['kostenfrei']],
  ['man kann sie waschen', 'Die Jacke ist ___.', 'waschbar', ['waschlos', 'waschfrei', 'wäschig'], []], ['viel Salz', 'Die Chips sind sehr ___.', 'salzig', ['salzlos', 'salzbar', 'salzfrei'], []],
  ['nicht gesund', 'Zu viel Zucker ist ___.', 'ungesund', ['gesundlos', 'nichtgesund', 'gesundfrei'], []], ['eine Gefahr', 'Das Messer ist ___.', 'gefährlich', ['gefahrlos', 'gefahrbar', 'gefährig'], []],
  ['ohne Nüsse', 'Diese Kekse sind ___.', 'nussfrei', ['nussarm', 'nussig', 'nussbar'], []], ['wenig Fett', 'Dieser Joghurt ist ___.', 'fettarm', ['fettlos', 'fettig', 'fettbar'], []],
  ['man kann ihn essen', 'Ist dieser Pilz ___?', 'essbar', ['esslich', 'essfrei', 'esslos'], []], ['man kann es nicht glauben', 'Dieser Preis ist ___!', 'unglaublich', ['glaubbar', 'glaublos', 'ungläubig'], []],
  ['man kann es nicht schlagen', 'Unser Angebot ist ___.', 'unschlagbar', ['schlagbar', 'schlaglos', 'unschlagig'], []], ['bleiben lange gut', 'Die Kekse sind ein Jahr ___.', 'haltbar', ['haltlos', 'haltig', 'halbar'], []]];
const BEDEUT = [['waschbar', 'Man kann es waschen.'], ['zuckerfrei', 'Es ist ohne Zucker.'], ['fettarm', 'Es hat wenig Fett.'], ['kostenlos', 'Es kostet nichts.'], ['haltbar', 'Es bleibt lange gut.'],
  ['unzugänglich', 'Man kommt nicht dran.'], ['ungesund', 'Es ist nicht gesund.'], ['salzig', 'Es hat viel Salz.'], ['essbar', 'Man kann es essen.'], ['tragbar', 'Man kann es leicht mitnehmen.']];
// lange Anweisung → kurz wie auf der Packung (Infinitiv am Ende)
const PACK = [
  { s: 'Sie müssen das Produkt kühl lagern.', k: ['Kühl', 'lagern'], f: ['Lagern kühl.', 'Kühl lagert.', 'Kühl lagerst.'] },
  { s: 'Sie sollen die Flasche vor Gebrauch schütteln.', k: ['Vor', 'Gebrauch', 'schütteln'], f: ['Schütteln vor Gebrauch.', 'Vor Gebrauch schüttelt.', 'Vor Gebrauch schüttelst.'] },
  { s: 'Sie müssen den Backofen vorheizen.', k: ['Backofen', 'vorheizen'], f: ['Vorheizen Backofen.', 'Backofen heizen vor.', 'Backofen vorheizt.'] },
  { s: 'Sie müssen die Folie entfernen.', k: ['Folie', 'entfernen'], f: ['Entfernen Folie.', 'Folie entfernte.', 'Folie entfernst.'] },
  { s: 'Sie dürfen die Pizza nicht wieder einfrieren.', k: ['Nicht', 'wieder', 'einfrieren'], f: ['Einfrieren nicht wieder.', 'Nicht wieder einfriert.', 'Nicht wieder frieren ein.'] },
  { s: 'Sie müssen die Tabletten für Kinder unzugänglich aufbewahren.', k: ['Für Kinder', 'unzugänglich', 'aufbewahren'], f: ['Aufbewahren für Kinder unzugänglich.', 'Für Kinder unzugänglich bewahren auf.', 'Für Kinder unzugänglich aufbewahrst.'] },
  { s: 'Sie müssen die Packung nach dem Öffnen im Kühlschrank aufbewahren.', k: ['Nach dem Öffnen', 'im Kühlschrank', 'aufbewahren'], f: ['Aufbewahren nach dem Öffnen im Kühlschrank.', 'Nach dem Öffnen im Kühlschrank bewahren auf.', 'Nach dem Öffnen im Kühlschrank aufbewahrst.'] },
  { s: 'Sie müssen die Suppe 5 Minuten erwärmen.', k: ['Suppe', '5 Minuten', 'erwärmen'], f: ['Erwärmen Suppe 5 Minuten.', 'Suppe erwärmen 5 Minuten.', 'Suppe 5 Minuten erwärmst.'] },
  { s: 'Sie sollen das Produkt trocken lagern.', k: ['Trocken', 'lagern'], f: ['Lagern trocken.', 'Trocken lagert.', 'Trocken lagerst.'] },
];
// [Satz, Adjektiv, Lösung, typische Fehler, Komparativ oder Superlativ]
const STEIG = [['Die ___ Schuhe aller Zeiten!', 'leicht', 'leichtesten', ['leichteste', 'leichter', 'leichtsten'], 'Superlativ'], ['Das ___ Handy der Welt!', 'gut', 'beste', ['gutste', 'besten', 'guteste'], 'Superlativ'],
  ['Der ___ Akku!', 'stark', 'stärkste', ['starkste', 'stärksten', 'stärker'], 'Superlativ'], ['Die ___ Pizza der Stadt!', 'lecker', 'leckerste', ['leckersten', 'leckerer', 'leckste'], 'Superlativ'],
  ['Hier gibt es die ___ Preise!', 'günstig', 'günstigsten', ['günstigste', 'günstigster', 'günstigesten'], 'Superlativ'], ['Das ist der ___ Laptop!', 'schnell', 'schnellste', ['schnellsten', 'schnellester', 'schneller'], 'Superlativ'],
  ['Unser Saft ist am ___.', 'frisch', 'frischesten', ['frischeste', 'frischer', 'frischten'], 'Superlativ'], ['Dieses Headset ist ___ als das alte.', 'leise', 'leiser', ['leisester', 'am leisesten', 'leiseste'], 'Komparativ'],
  ['Unsere Schuhe sind ___ als alle anderen.', 'bequem', 'bequemer', ['bequemster', 'am bequemsten', 'bequemere'], 'Komparativ'], ['Der neue Tarif ist ___ als der alte.', 'teuer', 'teurer', ['teuerste', 'am teuersten', 'teurere'], 'Komparativ'],
  ['Mein Handy ist ___ als deins.', 'alt', 'älter', ['alter', 'ältere', 'am ältesten'], 'Komparativ']];
const E2 = {
  id: 'adjektive', t: 'Packung und Werbung: Adjektive', sy: '🏷', farbe: '#ffd166', ex: 'Teil 2', punkte: 8,
  imTest: [['Bilde das passende Adjektiv.'], ['Was bedeutet das Adjektiv?'], ['Schreib die Anweisung kurz – wie auf einer Packung.'], ['Ergänze den Komparativ oder Superlativ.']],
  regeln: [
    { t: '-frei, -los, -arm: ohne oder wenig', kurz: '<b>-frei</b> / <b>-los</b> = ohne (zuckerfrei, kostenlos) · <b>-arm</b> = mit wenig (fettarm) · <b>-ig</b> = mit viel (salzig)',
      html: () => lead('Auf Packungen stehen viele Adjektive mit einer <b>Endung</b>. Die Endung sagt dir die Bedeutung.') +
        schritte(['Lies die Bedeutung in der Klammer: ohne Zucker.', 'Nimm das Nomen: Zucker.', 'Häng die passende Endung an: ohne → <b>-frei</b> oder <b>-los</b>, wenig → <b>-arm</b>, viel → <b>-ig</b>. Klein schreiben: zucker<b>frei</b>.']) +
        tabelle(['Endung', 'Bedeutung', 'Beispiele'], [['<b>-frei</b>', 'ohne', 'nussfrei, zuckerfrei, glutenfrei'], ['<b>-los</b>', 'ohne', 'kostenlos, farblos'], ['<b>-arm</b>', 'mit wenig', 'zuckerarm, fettarm'], ['<b>-ig</b>, <b>-lich</b>', 'mit viel, wie …', 'salzig, gefährlich (eine Gefahr)']]) +
        achtung('<b>zuckerfrei</b> = gar kein Zucker. <b>zuckerarm</b> = ein bisschen Zucker. Bei einer Allergie zählt nur <b>-frei</b>!') +
        soTest('Bilde das passende Adjektiv.', '', '(ohne Zucker) Dieser Saft ist ' + L + '.', 'Dieser Saft ist <b>zuckerfrei</b>.'),
      aufgaben: ['adjBilden@ohne', 'adjBilden@ohne'] },
    { t: '-bar und un-', kurz: '<b>-bar</b> = man kann es … (waschbar, essbar, haltbar) · <b>un-</b> = nicht (ungesund, unglaublich, unschlagbar)',
      html: () => lead('Zwei weitere wichtige Bausteine – oft in der Werbung: <b>-bar</b> und <b>un-</b>.') +
        schritte(['Zerleg das Wort in Teile: <b>un</b> | <b>schlag</b> | <b>bar</b>.', 'Übersetze jeden Teil: un = nicht · schlag = schlagen · bar = man kann.', 'Setz es zusammen: Man kann es <b>nicht schlagen</b>.']) +
        tabelle(['Baustein', 'Bedeutung', 'Beispiele'], [['<b>-bar</b>', 'man kann es …', 'waschbar, essbar, tragbar, haltbar (bleibt lange gut)'], ['<b>un-</b>', 'nicht', 'ungesund, unzugänglich (man kommt nicht dran)'], ['<b>un- … -bar</b>, <b>un- … -lich</b>', 'man kann es nicht …', 'unschlagbar, unglaublich']]) +
        achtung('<b>haltbar</b> heißt nicht „man kann es halten“, sondern: Es <b>bleibt lange gut</b>.') +
        soTest('Was bedeutet das Adjektiv?', '', '„waschbar“', '<b>Man kann es waschen.</b>'),
      aufgaben: ['bedeutung', 'adjBilden'] },
    { t: 'Anweisungen auf Packungen', kurz: 'Kurz mit Infinitiv am Ende: <b>Kühl lagern.</b> · <b>Vor Gebrauch schütteln.</b> · <b>höchstens</b> = nicht mehr als · <b>mindestens</b> = nicht weniger als',
      html: () => lead('Auf Packungen ist wenig Platz. Darum steht dort oft nur der <b>Infinitiv</b> (Grundform) – am Ende.') +
        schritte(['Streich „Sie müssen / sollen / dürfen“.', 'Streich auch Artikel wie „das Produkt“, wenn klar ist, was gemeint ist. „nicht“ bleibt.', 'Der Infinitiv kommt ans Ende, der erste Buchstabe ist groß: <b>Kühl lagern.</b>']) +
        tabelle(['ganzer Satz', 'auf der Packung'], [['Sie müssen das Produkt kühl lagern.', '<b>Kühl lagern.</b>'], ['Sie sollen die Flasche vor Gebrauch schütteln.', '<b>Vor Gebrauch schütteln.</b>'], ['Sie dürfen die Pizza nicht wieder einfrieren.', '<b>Nicht wieder einfrieren.</b>'], ['Sie müssen den Backofen vorheizen.', '<b>Backofen vorheizen.</b>']]) +
        achtung('Der Infinitiv hat keine Endung: <b>lagern</b> – nicht „lagert“. Und: <b>Mindestens haltbar bis 10.2027</b> = bis Oktober 2027 ist es sicher gut.') +
        soTest('Schreib die Anweisung kurz – wie auf einer Packung.', '', 'Sie müssen die Folie entfernen.', '<b>Folie entfernen.</b>'),
      aufgaben: ['packung', 'packung'] },
    { t: 'Werbesprache: Komparativ und Superlativ', kurz: 'leicht – <b>leichter</b> (als) – am <b>leichtesten</b> · gut – <b>besser</b> – am <b>besten</b> · die leicht<b>esten</b> Schuhe · das <b>beste</b> Handy',
      html: () => lead('Werbung übertreibt gern: Alles ist das <b>Beste</b>, das <b>Schnellste</b>, das <b>Leichteste</b>.') +
        schritte(['Steht <b>als</b> danach? → Komparativ: leicht<b>er</b> als.', 'Steht <b>am</b> davor? → am …<b>sten</b>. Steht der / das / die davor? → …<b>ste</b>. Plural (die Schuhe) → …<b>sten</b>.', 'Nach t, s, z, sch: mit <b>e</b> (leicht<b>e</b>sten). Unregelmäßig: gut → besser → am besten.']) +
        tabelle(['Grundform', 'Komparativ', 'Superlativ', 'vor dem Nomen'], [['leicht', 'leicht<b>er</b>', 'am leicht<b>esten</b>', 'die leicht<b>esten</b> Schuhe'], ['schnell', 'schnell<b>er</b>', 'am schnell<b>sten</b>', 'der schnell<b>ste</b> Laptop'], ['stark', 'st<b>ä</b>rk<b>er</b>', 'am st<b>ä</b>rk<b>sten</b>', 'der st<b>ä</b>rk<b>ste</b> Akku'],
          ['gut', '<b>besser</b>', 'am <b>besten</b>', 'das <b>beste</b> Handy'], ['teuer', 'teu<b>rer</b>', 'am teuer<b>sten</b>', 'der teuer<b>ste</b> Tarif']]) +
        achtung('Kurze Wörter mit a, o, u bekommen oft einen Umlaut: alt → <b>ä</b>lter, stark → st<b>ä</b>rker. Und nie „guter“: gut → <b>besser</b>.') +
        soTest('Ergänze den Superlativ.', '', 'Die ' + L + ' Schuhe aller Zeiten! (leicht)', 'Die <b>leichtesten</b> Schuhe aller Zeiten!'),
      aufgaben: ['steigern', 'steigern'] },
  ],
  karten: {
    adjBilden: { t: 'Adjektive bilden', gen: (b, thema) => {
      const [h, s, r, f, alt] = zufall(thema === 'ohne' ? ADJ.filter((x) => !/bar$|^un/.test(x[2])) : ADJ), warum = h + ' → <b>' + r + '</b>: ' + fuell(s, r), con = ['Bilde das passende Adjektiv.'];
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + esc(h) + ')</small>', r, f, warum, { consigne: con });
      return TL('Bilde das passende Adjektiv: <b>' + esc(h) + '</b>', s, [r, ...alt], warum, { consigne: con });
    } },
    bedeutung: { t: 'Was bedeutet das Adjektiv?', gen: () => {
      const [a, r] = zufall(BEDEUT);
      return W('Auf der Packung steht: „<b>' + a + '</b>“. Was bedeutet das?', r, BEDEUT.map((x) => x[1]), '<b>' + a + '</b> → ' + esc(r), { consigne: ['Was bedeutet das Adjektiv?'] });
    } },
    packung: { t: 'Anweisungen wie auf der Packung', gen: (b) => {
      const P = zufall(PACK), r = P.k.join(' ') + '.', con = ['Schreib die Anweisung kurz – wie auf einer Packung.'], frage = 'Schreib es kurz – wie auf einer Packung: <b>' + esc(P.s) + '</b>';
      const warum = 'Ohne „Sie müssen / sollen“, der Infinitiv steht am Ende: <b>' + esc(r) + '</b>';
      if (b === 0) return W(frage, r, P.f, warum);
      if (b === 1) return K(frage, P.k, [P.k.join(' ')], warum, { consigne: con });
      return T(frage, r, warum, { breit: true, consigne: con });
    } },
    steigern: { t: 'Komparativ und Superlativ', gen: (b) => {
      const [s, a, r, f, art] = zufall(STEIG), warum = a + ' → ' + art + ': <b>' + fuell(s, r) + '</b>', con = ['Ergänze den Komparativ oder Superlativ.'];
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + a + ', ' + art + ')</small>', r, f, warum, { consigne: con });
      return TL('Ergänze den <b>' + art + '</b> von <b>' + a + '</b>.', s, r, warum, { consigne: con });
    } },
  },
  test: () => [['adjBilden', 1], ['adjBilden', 1], ['adjBilden', 1], ['bedeutung', 1], ['packung', 1], ['packung', 1], ['steigern', 1], ['steigern', 1]],
  spiel: { t: 'Werbe-Blitz', sy: '⚡', was: 'zuckerfrei, waschbar, am leichtesten? Tipp schnell die richtige Form.', karten: ['adjBilden', 'bedeutung', 'steigern'] },
};

// ---------- Etappe 3: Nachrichten – W-Fragen und Passiv mit wurde ----------
const WFR = [['___ zog der Sturm über das Land?', 'In der Nacht auf Mittwoch.', 'Wann'], ['___ gab es den Sturm?', 'Im Osten von Luxemburg.', 'Wo'], ['___ hat die ganze Nacht gearbeitet?', 'Die Feuerwehr.', 'Wer'],
  ['___ ist passiert?', 'Ein starker Sturm.', 'Was'], ['___ stark war der Wind?', 'Bis zu 110 Kilometer pro Stunde.', 'Wie'], ['___ war die Straße gesperrt?', 'Weil zwei Bäume auf der Fahrbahn lagen.', 'Warum'],
  ['___ gibt es Stau?', 'Auf der A7 Richtung Ettelbrück.', 'Wo'], ['___ haben die Busse Verspätung?', 'Wegen einer Umleitung.', 'Warum'], ['___ hat den Unfall gesehen?', 'Zwei Jugendliche.', 'Wer'],
  ['___ ist der Strom ausgefallen?', 'Am Montagabend.', 'Wann'], ['___ wurde beschädigt?', 'Ein Kabel.', 'Was']];
const WWORT = { Was: 'eine Sache, ein Ereignis', Wann: 'eine Zeit', Wo: 'einen Ort', Wer: 'eine Person', Wie: 'die Art und Weise', Warum: 'einen Grund' };
const WURDE = [['Die Straße ___ am Morgen gesperrt.', 'wurde', 'die Straße (eine)'], ['Viele Bäume ___ umgerissen.', 'wurden', 'viele Bäume'], ['Die Feuerwehr ___ mehr als 80-mal gerufen.', 'wurde', 'die Feuerwehr (eine)'],
  ['Zwei Schulen ___ am Vormittag geschlossen.', 'wurden', 'zwei Schulen'], ['Verletzt ___ niemand.', 'wurde', 'niemand (Singular)'], ['Der Fahrer ___ ins Krankenhaus gebracht.', 'wurde', 'der Fahrer (einer)'],
  ['Die Autos ___ abgeschleppt.', 'wurden', 'die Autos (viele)'], ['Das Feuer ___ schnell gelöscht.', 'wurde', 'das Feuer (eins)'], ['Zwei Personen ___ leicht verletzt.', 'wurden', 'zwei Personen'], ['Am Abend ___ der Strom wieder eingeschaltet.', 'wurde', 'der Strom (einer)']];
const PASS = [
  { a: 'Die Feuerwehr sperrte die Straße.', k: ['Die Straße', 'wurde', 'gesperrt'], alt: ['Die Straße wurde von der Feuerwehr gesperrt.'], f: ['Die Straße wurden gesperrt.', 'Die Straße wurde gesperrte.', 'Die Straße wurde sperren.'] },
  { a: 'Der Sturm riss viele Bäume um.', k: ['Viele Bäume', 'wurden', 'umgerissen'], alt: ['Viele Bäume wurden vom Sturm umgerissen.'], f: ['Viele Bäume wurde umgerissen.', 'Viele Bäume wurden umgereißt.', 'Viele Bäume wurden geumrissen.'] },
  { a: 'Man schloss zwei Schulen.', k: ['Zwei Schulen', 'wurden', 'geschlossen'], f: ['Zwei Schulen wurde geschlossen.', 'Zwei Schulen wurden geschließt.', 'Zwei Schulen wurden schließen.'] },
  { a: 'Die Polizei rief die Feuerwehr.', k: ['Die Feuerwehr', 'wurde', 'gerufen'], alt: ['Die Feuerwehr wurde von der Polizei gerufen.'], f: ['Die Feuerwehr wurden gerufen.', 'Die Feuerwehr wurde geruft.', 'Die Feuerwehr wurde gerufe.'] },
  { a: 'Man brachte den Fahrer ins Krankenhaus.', k: ['Der Fahrer', 'wurde', 'ins Krankenhaus', 'gebracht'], f: ['Den Fahrer wurde ins Krankenhaus gebracht.', 'Der Fahrer wurde ins Krankenhaus gebringt.', 'Der Fahrer wurden ins Krankenhaus gebracht.'] },
  { a: 'Die Feuerwehr löschte das Feuer.', k: ['Das Feuer', 'wurde', 'gelöscht'], alt: ['Das Feuer wurde von der Feuerwehr gelöscht.'], f: ['Das Feuer wurden gelöscht.', 'Das Feuer wurde gelöschen.', 'Das Feuer wurde löschte.'] },
  { a: 'Man räumte die Straßen frei.', k: ['Die Straßen', 'wurden', 'freigeräumt'], f: ['Die Straßen wurde freigeräumt.', 'Die Straßen wurden gefreiräumt.', 'Die Straßen wurden freigeräumen.'] },
  { a: 'Man fand den Hund am Abend.', k: ['Der Hund', 'wurde', 'am Abend', 'gefunden'], alt: ['Am Abend wurde der Hund gefunden.'], f: ['Den Hund wurde am Abend gefunden.', 'Der Hund wurde am Abend gefindet.', 'Der Hund wurden am Abend gefunden.'] },
];
const PRUEF = [['Im Internet steht: „Morgen ist schulfrei!“ Was machst du zuerst?', 'Ich prüfe, ob die Schule das auch sagt.', ['Ich teile die Nachricht sofort.', 'Ich glaube es, weil viele es teilen.', 'Ich bleibe morgen einfach zu Hause.']],
  ['Woran erkennst du eine gute Nachricht?', 'Sie nennt eine Quelle und ein Datum.', ['Sie hat viele Ausrufezeichen.', 'Sie hat sehr viele Likes.', 'Sie ist sehr kurz.']],
  ['Wo stehen in einer Nachricht meistens die wichtigsten Infos?', 'Im ersten Satz.', ['Im letzten Satz.', 'Im Kleingedruckten.', 'In den Kommentaren.']],
  ['Eine Nachricht hat kein Datum. Was ist richtig?', 'Vielleicht ist sie alt. Ich prüfe sie.', ['Sie ist bestimmt neu.', 'Das Datum ist egal.', 'Sie ist sicher wahr.']],
  ['Im Chat ist ein Foto: ein Hai auf der Autobahn. Was machst du?', 'Ich suche die Info in einer zweiten Quelle.', ['Ich schicke es an alle Freunde.', 'Ich glaube es sofort.', 'Ich teile es mit allen.']],
  ['Was bedeutet „Fake News“?', 'falsche Nachrichten', ['neue Nachrichten', 'kurze Nachrichten', 'Nachrichten im Radio']],
  ['Warum ist es wichtig, wer eine Nachricht schreibt?', 'Man sieht, ob die Quelle zuverlässig ist.', ['Man sieht, ob der Text lang ist.', 'Man sieht, wie viele Likes es gibt.', 'Das ist nicht wichtig.']]];
const E3 = {
  id: 'nachrichten', t: 'Nachrichten: W-Fragen und Passiv', sy: '📰', farbe: '#ff8a8a', ex: 'Teil 3', punkte: 8,
  imTest: [['Ergänze das Fragewort.'], ['Ergänze wurde oder wurden.'], ['Schreib die Sätze im Passiv.'], ['Stimmt die Nachricht? Kreuze an.']],
  regeln: [
    { t: 'Nachrichten verstehen: die W-Fragen', kurz: '<b>Was?</b> <b>Wann?</b> <b>Wo?</b> <b>Wer?</b> <b>Wie?</b> <b>Warum?</b> – die wichtigsten Infos stehen im <b>ersten Satz</b>.',
      html: () => lead('Eine gute Nachricht beantwortet die <b>W-Fragen</b>. Im Test siehst du die Antwort und ergänzt das passende Fragewort.') +
        schritte(['Lies die Antwort.', 'Frag dich: Nennt sie eine Zeit, einen Ort, eine Person, einen Grund (weil, wegen) …?', 'Nimm das Fragewort aus der Tabelle.']) +
        tabelle(['Frage', 'fragt nach', 'Beispiel'], [['Was?', 'Ereignis, Sache', 'ein starker Sturm'], ['Wann?', 'Zeit', 'in der Nacht auf Mittwoch'], ['Wo?', 'Ort', 'im Osten von Luxemburg'], ['Wer?', 'Person', 'die Feuerwehr'], ['Wie?', 'Art und Weise', 'mit bis zu 110 km/h'], ['Warum?', 'Grund', 'weil Bäume auf der Straße lagen · wegen …']]) +
        achtung('Steht in der Antwort <b>weil</b> oder <b>wegen</b>, ist das Fragewort <b>Warum</b>.') +
        soTest('Ergänze das Fragewort.', '', L + ' gibt es Stau? – Auf der A7 Richtung Ettelbrück.', '<b>Wo</b> gibt es Stau?'),
      aufgaben: ['wfrage', 'wfrage'] },
    { t: 'Passiv in Nachrichten: wurde / wurden', kurz: 'Die Straße <b>wurde</b> gesperrt. · Viele Bäume <b>wurden</b> umgerissen. · Verletzt <b>wurde</b> niemand.',
      html: () => lead('Nachrichten erzählen oft im <b>Passiv</b>: Wichtig ist, <b>was passiert ist</b> – nicht, wer es gemacht hat. Für die Vergangenheit nimmst du <b>wurde</b> oder <b>wurden</b>.') +
        schritte(['Frag: <b>Was</b> wurde gemacht? Die Straße? Viele Bäume?', 'Eins → <b>wurde</b>. Viele → <b>wurden</b>.', '„niemand“ ist eins: Verletzt <b>wurde</b> niemand.']) +
        tabelle(['Subjekt', 'wurde / wurden', 'Partizip II am Ende'], [['Die Straße', '<b>wurde</b>', 'am Morgen gesperrt.'], ['Viele Bäume', '<b>wurden</b>', 'umgerissen.'], ['Zwei Schulen', '<b>wurden</b>', 'geschlossen.']]) +
        achtung('Das Subjekt steht nicht immer vorn: Verletzt wurde <b>niemand</b>. Am Abend wurde <b>der Strom</b> eingeschaltet. Such es!') +
        soTest('Ergänze wurde oder wurden.', '', 'Viele Bäume ' + L + ' umgerissen.', 'Viele Bäume <b>wurden</b> umgerissen.'),
      aufgaben: ['wurde', 'wurde'] },
    { t: 'Aktiv → Passiv', kurz: 'Die Feuerwehr sperrte <b>die Straße</b>. → <b>Die Straße wurde gesperrt.</b> (Man brachte <b>den</b> Fahrer … → <b>Der</b> Fahrer wurde … gebracht.)',
      html: () => lead('So machst du aus einem Aktiv-Satz einen Passiv-Satz.') +
        schritte(['Das <b>Objekt</b> wird das neue Subjekt und kommt nach vorn: die Straße (aus den → der).', 'Position 2: <b>wurde</b> (eins) oder <b>wurden</b> (viele).', 'Das <b>Partizip II</b> kommt ans Ende: gesperrt. Wer es gemacht hat, lässt du weg – oder sagst es mit <b>von</b>.']) +
        tabelle(['Aktiv (Präteritum)', 'Passiv'], [['Die Feuerwehr sperrte die Straße.', 'Die Straße <b>wurde</b> gesperrt.'], ['Der Sturm riss viele Bäume um.', 'Viele Bäume <b>wurden</b> umgerissen.'], ['Man brachte <b>den</b> Fahrer ins Krankenhaus.', '<b>Der</b> Fahrer <b>wurde</b> ins Krankenhaus gebracht.']]) +
        achtung('Aus dem Akkusativ wird der Nominativ: <b>den</b> Fahrer → <b>der</b> Fahrer. Nicht: „Den Fahrer wurde …“.') +
        soTest('Schreib die Sätze im Passiv.', '', 'Die Feuerwehr löschte das Feuer.', '<b>Das Feuer wurde gelöscht.</b>'),
      aufgaben: ['passivSatz', 'passivSatz'] },
    { t: 'Stimmt die Nachricht?', kurz: 'Prüfe: <b>Wer</b> schreibt das? Gibt es ein <b>Datum</b>? Finde ich die Info in einer <b>zweiten Quelle</b>?',
      html: () => lead('Im Internet gibt es auch <b>falsche Nachrichten</b> (Fake News). Bevor du etwas glaubst oder teilst, prüfst du es.') +
        schritte(['<b>Wer</b> schreibt das? Eine Zeitung, ein Radio – oder ein unbekannter Account?', 'Gibt es ein <b>Datum</b>? Alte Nachrichten werden oft neu geteilt.', 'Steht es auch in einer <b>zweiten Quelle</b>? Erst dann glaubst oder teilst du es.']) +
        achtung('Viele Likes oder viele Ausrufezeichen sagen <b>nichts</b> darüber, ob etwas stimmt.') +
        soTest('Stimmt die Nachricht? Kreuze an.', '', 'Im Internet steht: „Morgen ist schulfrei!“ Was machst du zuerst?', '<b>Ich prüfe, ob die Schule das auch sagt.</b>'),
      aufgaben: ['pruefen', 'pruefen'] },
  ],
  karten: {
    wfrage: { t: 'W-Fragen', gen: (b) => {
      const [f, a, r] = zufall(WFR), warum = 'Die Antwort „' + esc(a) + '“ nennt ' + WWORT[r] + ' → <b>' + r + '</b>.', con = ['Ergänze das Fragewort.'];
      if (b < 2) return W(lueckeSatz(f) + ' – ' + esc(a), r, Object.keys(WWORT), warum, { consigne: con });
      return TL('Ergänze das Fragewort. Die Antwort: <b>' + esc(a) + '</b>', f, r, warum, { consigne: con });
    } },
    wurde: { t: 'wurde oder wurden?', gen: (b) => {
      const [s, r, subj] = zufall(WURDE), warum = esc(subj) + ' → <b>' + r + '</b>: ' + fuell(s, r), con = ['Ergänze wurde oder wurden.'];
      if (b < 2) return W(lueckeSatz(s), r, [], warum, { optionen: ['wurde', 'wurden'], consigne: con });
      return TL('Ergänze <b>wurde</b> oder <b>wurden</b>.', s, r, warum, { consigne: con });
    } },
    passivSatz: { t: 'Aktiv → Passiv', gen: (b) => {
      const P = zufall(PASS), r = P.k.join(' ') + '.', con = ['Schreib die Sätze im Passiv.'], frage = 'Schreib im Passiv: <b>' + esc(P.a) + '</b>';
      const warum = esc(P.k[0]) + ' → <b>' + P.k[1] + '</b> + Partizip II am Ende: <b>' + esc(r) + '</b>';
      if (b === 0) return W(frage, r, P.f, warum);
      if (b === 1) return K(frage + '<br><small>Der Satz beginnt mit <b>' + esc(P.k[0]) + '</b>.</small>', P.k, [P.k.join(' ')], warum, { consigne: con });
      return T(frage, [r, ...(P.alt || [])], warum, { breit: true, consigne: con });
    } },
    pruefen: { t: 'Nachrichten prüfen', gen: () => {
      const [f, r, falsch] = zufall(PRUEF);
      return W('<b>' + esc(f) + '</b>', r, falsch, 'Richtig: <b>' + esc(r) + '</b> Prüfe immer Quelle, Datum und eine zweite Quelle.', { consigne: ['Stimmt die Nachricht? Kreuze an.'] });
    } },
  },
  test: () => [['wfrage', 1], ['wfrage', 1], ['wurde', 1], ['wurde', 1], ['passivSatz', 2], ['passivSatz', 1], ['pruefen', 1]],
};

// ---------- Etappe 4: Indirekte Fragen ----------
const OBW = [['Gibt es noch Plätze?', 'Weißt du, ___ es noch Plätze gibt?', 'ob'], ['Wann beginnt das Konzert?', 'Weißt du, ___ das Konzert beginnt?', 'wann'],
  ['Wo ist die Jugendherberge?', 'Können Sie mir sagen, ___ die Jugendherberge ist?', 'wo'], ['Wie viel kostet die Fahrt?', 'Weißt du, ___ die Fahrt kostet?', 'wie viel'],
  ['Ist der Kletterpark offen?', 'Weißt du, ___ der Kletterpark offen ist?', 'ob'], ['Kostet die Führung etwas?', 'Ich möchte wissen, ___ die Führung etwas kostet.', 'ob'],
  ['Darf ich mitfahren?', 'Ich frage zu Hause, ___ ich mitfahren darf.', 'ob'], ['Warum hat der Zug Verspätung?', 'Können Sie mir sagen, ___ der Zug Verspätung hat?', 'warum'],
  ['Wie lange dauert die Schifffahrt?', 'Weißt du, ___ die Schifffahrt dauert?', 'wie lange']];
// direkte Frage → indirekte Frage: a = Anfang, k = Kacheln des Nebensatzes, p = Satzzeichen
const UMF = [
  { d: 'Wann beginnt das Konzert?', a: 'Weißt du', k: ['wann', 'das Konzert', 'beginnt'], p: '?' },
  { d: 'Ist der Kletterpark offen?', a: 'Weißt du', k: ['ob', 'der Kletterpark', 'offen', 'ist'], p: '?' },
  { d: 'Wo ist die Jugendherberge?', a: 'Können Sie mir sagen', k: ['wo', 'die Jugendherberge', 'ist'], p: '?' },
  { d: 'Kostet die Führung etwas?', a: 'Ich möchte wissen', k: ['ob', 'die Führung', 'etwas', 'kostet'], p: '.' },
  { d: 'Wann fährt der Bus ab?', a: 'Kannst du mir sagen', k: ['wann', 'der Bus', 'abfährt'], p: '?' },
  { d: 'Gibt es noch Plätze?', a: 'Ich frage mal nach', k: ['ob', 'es', 'noch Plätze', 'gibt'], p: '.' },
  { d: 'Wie viel kostet das Ticket?', a: 'Weißt du', k: ['wie viel', 'das Ticket', 'kostet'], p: '?' },
  { d: 'Ist das Museum am Montag geöffnet?', a: 'Können Sie mir sagen', k: ['ob', 'das Museum', 'am Montag', 'geöffnet ist'], p: '?', alt: ['ob am Montag das Museum geöffnet ist'] },
];
const VERBE = [['Weißt du, wann der Zug ___?', 'ankommen', 'ankommt', ['kommt an', 'ankommen', 'ankommst']], ['Ich frage zu Hause, ob ich ___ darf.', 'mitfahren', 'mitfahren', ['fahre mit', 'mitfahre', 'mitgefahren']],
  ['Kannst du mir sagen, wann das Konzert ___?', 'anfangen', 'anfängt', ['fängt an', 'anfangt', 'anfangen']], ['Weißt du, ob Ben ___?', 'mitkommen', 'mitkommt', ['kommt mit', 'mitkommen', 'mitkommst']],
  ['Ich möchte wissen, wann der Bus ___.', 'abfahren', 'abfährt', ['fährt ab', 'abfahrt', 'abfahren']], ['Weißt du, wo man die Tickets ___?', 'kaufen', 'kauft', ['kaufen', 'kaufst', 'kaufe']],
  ['Können Sie mir sagen, wie lange die Führung ___?', 'dauern', 'dauert', ['dauern', 'dauerst', 'daure']], ['Weißt du, ob es morgen ___?', 'regnen', 'regnet', ['regnen', 'regnest', 'regne']],
  ['Ich frage mal nach, wie viele Plätze noch frei ___.', 'sein', 'sind', ['ist', 'seid', 'sein']]];
const PUNKT = [['Weißt du, ob es noch Plätze gibt', '?'], ['Ich möchte wissen, ob die Führung etwas kostet', '.'], ['Können Sie mir sagen, wo die Jugendherberge ist', '?'], ['Ich frage mal nach, wie viele Plätze noch frei sind', '.'],
  ['Kannst du mir sagen, wann der Bus fährt', '?'], ['Ich weiß nicht, wann das Konzert beginnt', '.'], ['Weißt du, wie viel das Ticket kostet', '?'], ['Ich frage zu Hause, ob ich mitfahren darf', '.']];
const E4 = {
  id: 'indirekt', t: 'Indirekte Fragen: ob, wann, wo', sy: '❓', farbe: '#7dffb0', ex: 'Teil 4', punkte: 8,
  imTest: [['Ergänze: ob oder das Fragewort.'], ['Mach eine indirekte Frage.'], ['Ergänze das Verb am Ende.'], ['Fragezeichen oder Punkt?']],
  regeln: [
    { t: 'W-Fragen indirekt: Verb am Ende', kurz: 'Wann fährt der Bus? → Kannst du mir sagen, <b>wann</b> der Bus <b>fährt</b>?',
      html: () => lead('Eine <b>indirekte Frage</b> ist eine Frage in einem Nebensatz. Sie ist höflicher. Das Fragewort bleibt, aber das Verb geht ans <b>Ende</b> – wie bei weil und dass.') +
        schritte(['Schreib den Anfang und ein Komma: Weißt du, …', 'Dann das <b>Fragewort</b> aus der Frage: wann.', 'Dann den Rest und das Verb <b>ganz am Ende</b>: … wann das Konzert <b>beginnt</b>?']) +
        tabelle(['direkte Frage', 'indirekte Frage (Verb am Ende)'], [['Wann beginnt das Konzert?', 'Weißt du, <b>wann</b> das Konzert <b>beginnt</b>?'], ['Wo ist die Jugendherberge?', 'Können Sie mir sagen, <b>wo</b> die Jugendherberge <b>ist</b>?'], ['Wie viel kostet die Fahrt?', 'Weißt du, <b>wie viel</b> die Fahrt <b>kostet</b>?']]) +
        achtung('Nicht: „Weißt du, wann beginnt das Konzert?“ Das Verb steht am <b>Ende</b>.') +
        soTest('Mach eine indirekte Frage.', '', 'Wann beginnt das Konzert? → Weißt du, …', 'Weißt du, <b>wann</b> das Konzert <b>beginnt</b>?'),
      aufgaben: ['umformen@w', 'obW@w'] },
    { t: 'Ja-/Nein-Fragen indirekt: ob', kurz: 'Gibt es noch Plätze? → Weißt du, <b>ob</b> es noch Plätze <b>gibt</b>?',
      html: () => lead('Hat die Frage <b>kein</b> Fragewort (Antwort: ja oder nein), nimmst du <b>ob</b>.') +
        schritte(['Schau auf das erste Wort der Frage.', 'Ist es ein Fragewort (wann, wo, wie viel …)? → Das Fragewort bleibt.', 'Ist es ein Verb (Gibt es …? Ist …?) → Nimm <b>ob</b>. Das Verb kommt ans Ende.']) +
        tabelle(['direkte Frage', 'indirekte Frage'], [['Gibt es noch Plätze?', 'Weißt du, <b>ob</b> es noch Plätze <b>gibt</b>?'], ['Ist der Kletterpark offen?', 'Weißt du, <b>ob</b> der Kletterpark offen <b>ist</b>?'], ['Darf ich mitfahren?', 'Ich frage zu Hause, <b>ob</b> ich mitfahren <b>darf</b>.']]) +
        achtung('Nicht „wenn“ und nicht „dass“: Weißt du, <b>ob</b> … (nicht: Weißt du, wenn …).') +
        soTest('Ergänze: ob oder das Fragewort.', '', 'Weißt du, ' + L + ' der Kletterpark offen ist?', 'Weißt du, <b>ob</b> der Kletterpark offen ist?'),
      aufgaben: ['obW', 'obW'] },
    { t: 'Fragezeichen oder Punkt?', kurz: 'Weißt du, …? · Kannst du mir sagen, …? · Können Sie mir sagen, …? · Ich möchte wissen, … . · Ich frage mal nach, … .',
      html: () => lead('Das <b>Satzzeichen</b> am Ende hängt vom <b>Anfang</b> ab – nicht vom Nebensatz.') +
        schritte(['Lies nur den Anfang bis zum Komma.', 'Ist der Anfang eine Frage (Weißt du …? Kannst du …? Können Sie …?) → <b>?</b>', 'Ist der Anfang eine Aussage (Ich möchte wissen … Ich frage mal nach … Ich weiß nicht …) → <b>.</b>']) +
        tabelle(['Anfang', 'Satzzeichen am Ende'], [['Weißt du, …', '<b>?</b> (Frage)'], ['Kannst du / Können Sie mir sagen, …', '<b>?</b> (Frage)'], ['Ich möchte wissen, …', '<b>.</b> (Aussage)'], ['Ich frage mal nach, …', '<b>.</b> (Aussage)']]) +
        achtung('„Ich möchte wissen, ob …“ fragt zwar etwas – aber der Satz ist eine Aussage. Darum: <b>Punkt</b>.') +
        soTest('Fragezeichen oder Punkt?', '', 'Ich möchte wissen, ob die Führung etwas kostet ▢', 'ein <b>Punkt</b> – der Satz ist eine Aussage.'),
      aufgaben: ['punkt', 'umformen@ohneTrenn'] },
    { t: 'Trennbare Verben am Ende', kurz: 'Wann kommt der Zug <b>an</b>? → Weißt du, wann der Zug <b>ankommt</b>? – am Ende wieder zusammen.',
      html: () => lead('Trennbare Verben (an|kommen, ab|fahren, mit|kommen) kommen im Nebensatz am Ende <b>wieder zusammen</b>.') +
        schritte(['Such den kleinen Teil am Ende der Frage: an, ab, mit.', 'Setz ihn vor das Verb: kommt + an → <b>ankommt</b>.', 'Schreib alles als <b>ein</b> Wort ans Ende: …, wann der Zug <b>ankommt</b>?']) +
        tabelle(['direkte Frage', 'indirekte Frage'], [['Wann kommt der Zug <b>an</b>?', 'Weißt du, wann der Zug <b>ankommt</b>?'], ['Wann fährt der Bus <b>ab</b>?', 'Kannst du mir sagen, wann der Bus <b>abfährt</b>?'], ['Kommt Ben <b>mit</b>?', 'Weißt du, ob Ben <b>mitkommt</b>?']]) +
        achtung('Mit Modalverb steht das Modalverb ganz am Ende: …, ob ich mitfahren <b>darf</b>.') +
        soTest('Ergänze das Verb am Ende.', '', 'Weißt du, wann der Zug ' + L + '? (ankommen)', 'Weißt du, wann der Zug <b>ankommt</b>?'),
      aufgaben: ['verbEnde', 'verbEnde'] },
  ],
  karten: {
    obW: { t: 'ob oder Fragewort?', gen: (b, thema) => {
      const [d, s, r] = zufall(thema === 'w' ? OBW.filter((x) => x[2] !== 'ob') : OBW), warum = (r === 'ob' ? 'Die Frage hat kein Fragewort (ja / nein) → <b>ob</b>' : 'Das Fragewort bleibt → <b>' + r + '</b>') + ': ' + fuell(s, r), con = ['Ergänze: ob oder das Fragewort.'];
      const frage = 'Die Frage: <b>' + esc(d) + '</b><br>' + lueckeSatz(s);
      if (b < 2) return W(frage, r, r === 'ob' ? ['wenn', 'dass', 'wann'] : ['ob', 'wenn', 'dass'], warum, { consigne: con });
      return TL('Die Frage: <b>' + esc(d) + '</b> Ergänze <b>ob</b> oder das Fragewort.', s, r, warum, { consigne: con });
    } },
    umformen: { t: 'Indirekte Fragen bauen', gen: (b, thema) => {
      const U = zufall(thema ? UMF.filter((x) => !/ (an|ab|mit|auf|ein)\?$/.test(x.d) && (thema !== 'w' || x.k[0] !== 'ob')) : UMF), k = U.k, r = U.a + ', ' + k.join(' ') + U.p, ob = k[0] === 'ob', con = ['Mach eine indirekte Frage.'];
      const frage = 'Mach eine indirekte Frage: <b>' + esc(U.d) + '</b><br>' + esc(U.a) + ', …', warum = (ob ? '<b>ob</b>' : 'Fragewort <b>' + k[0] + '</b>') + ', das Verb am Ende: <b>' + esc(r) + '</b>';
      const direkt = klein(U.d.slice(0, -1));
      if (b === 0) return W(frage, r, [U.a + ', ' + (ob ? 'ob ' : '') + direkt + U.p, ob ? U.a + ', wenn ' + k.slice(1).join(' ') + U.p : U.a + ', ' + [k[1], k[0], ...k.slice(2)].join(' ') + U.p], warum);
      if (b === 1) return K(frage, k, [k.join(' ')].concat(U.alt || []), warum, { consigne: con });
      return T(frage, [r].concat((U.alt || []).map((x) => U.a + ', ' + x + U.p)), warum, { breit: true, consigne: con });
    } },
    verbEnde: { t: 'Verb am Ende', gen: (b) => {
      const [s, v, r, f] = zufall(VERBE), warum = 'In der indirekten Frage steht das Verb am Ende: <b>' + fuell(s, r) + '</b>', con = ['Ergänze das Verb am Ende.'];
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + v + ')</small>', r, f, warum, { consigne: con });
      return TL('Ergänze das Verb <b>' + v + '</b>.', s, r, warum, { consigne: con });
    } },
    punkt: { t: 'Fragezeichen oder Punkt?', gen: () => {
      const [s, p] = zufall(PUNKT), anf = s.split(',')[0], r = p === '?' ? 'Fragezeichen (?)' : 'Punkt (.)';
      return W('<b>' + esc(s) + ' ▢</b><br>Was kommt ans Ende?', r, [], '„' + esc(anf) + '“ ist ' + (p === '?' ? 'eine <b>Frage</b> → <b>?</b>' : 'eine <b>Aussage</b> → <b>.</b>'), { optionen: ['Fragezeichen (?)', 'Punkt (.)'], consigne: ['Fragezeichen oder Punkt?'] });
    } },
  },
  test: () => [['obW', 1], ['obW', 1], ['umformen', 2], ['umformen', 1], ['verbEnde', 1], ['verbEnde', 1], ['punkt', 1]],
};

// ---------- Etappe 5: Relativsätze – Musik und Film ----------
const RNOM = [['Malik ist der Junge, ___ Gitarre spielt.', 'der', 'der Junge spielt'], ['Das ist die Band, ___ im Jugendhaus gespielt hat.', 'die', 'die Band hat gespielt'],
  ['Wir sehen einen Film, ___ in Luxemburg spielt.', 'der', 'der Film spielt'], ['Das ist ein Song, ___ von Freundschaft erzählt.', 'der', 'der Song erzählt'], ['Ich mag Serien, ___ spannend sind.', 'die', 'die Serien sind'],
  ['Das ist ein Konzert, ___ nichts kostet.', 'das', 'das Konzert kostet'], ['Jo ist die Sängerin, ___ erst 19 Jahre alt ist.', 'die', 'die Sängerin ist'], ['Das ist das Headset, ___ dreißig Stunden Akku hat.', 'das', 'das Headset hat'],
  ['Wo sind die Fans, ___ mitgesungen haben?', 'die', 'die Fans haben mitgesungen']];
const RAKK = [['Der Song, ___ ich am liebsten höre, heißt „Nachtbus“.', 'den', 'ich höre den Song'], ['Das ist der Film, ___ wir am Freitag gesehen haben.', 'den', 'wir haben den Film gesehen'],
  ['Ich mag die Serie, ___ du mir empfohlen hast.', 'die', 'du hast mir die Serie empfohlen'], ['Das ist das Buch, ___ ich gerade lese.', 'das', 'ich lese das Buch'],
  ['Wo sind die Fotos, ___ du beim Konzert gemacht hast?', 'die', 'du hast die Fotos gemacht'], ['Das ist der Influencer, ___ alle kennen.', 'den', 'alle kennen den Influencer'],
  ['Ich kaufe die Schuhe, ___ ich in der Werbung gesehen habe.', 'die', 'ich habe die Schuhe gesehen'], ['Wie heißt der Sänger, ___ du so toll findest?', 'den', 'du findest den Sänger toll']];
const RDAT = [['Jo ist die Sängerin, ___ alle zuhören.', 'der', 'alle hören der Sängerin zu'], ['Die Fans, ___ das Konzert gefallen hat, sangen mit.', 'denen', 'das Konzert hat den Fans gefallen'],
  ['Das ist der Freund, ___ ich ein Foto geschickt habe.', 'dem', 'ich habe dem Freund ein Foto geschickt'], ['Das ist die Schlagzeugerin, ___ ich ein Foto geschickt habe.', 'der', 'ich habe der Schlagzeugerin ein Foto geschickt'],
  ['Das ist das Kind, ___ der Film so gut gefallen hat.', 'dem', 'der Film hat dem Kind gefallen'], ['Wo sind die Leute, ___ wir helfen sollen?', 'denen', 'wir helfen den Leuten'],
  ['Malik ist der Gitarrist, ___ viele Fans folgen.', 'dem', 'viele Fans folgen dem Gitarristen'], ['Das ist die Influencerin, ___ ich nicht mehr folge.', 'der', 'ich folge der Influencerin nicht mehr']];
const RPRON = ['der', 'die', 'das', 'den', 'dem', 'denen'];
const RVERB = [
  { a: 'Ich mag den Song.', b: 'Malik hat ihn geschrieben.', h: 'Ich mag den Song,', k: ['den', 'Malik', 'geschrieben', 'hat'], f: ['Ich mag den Song, die Malik geschrieben hat.', 'Ich mag den Song, den Malik hat geschrieben.', 'Ich mag den Song, dem Malik geschrieben hat.'] },
  { a: 'Das ist die Schlagzeugerin.', b: 'Ich habe ihr ein Foto geschickt.', h: 'Das ist die Schlagzeugerin,', k: ['der', 'ich', 'ein Foto', 'geschickt', 'habe'], f: ['Das ist die Schlagzeugerin, die ich ein Foto geschickt habe.', 'Das ist die Schlagzeugerin, der ich habe ein Foto geschickt.', 'Das ist die Schlagzeugerin, ihr ich ein Foto geschickt habe.'] },
  { a: 'Wir sehen einen Film.', b: 'Er spielt in Luxemburg.', h: 'Wir sehen einen Film,', k: ['der', 'in Luxemburg', 'spielt'], f: ['Wir sehen einen Film, den in Luxemburg spielt.', 'Wir sehen einen Film, der spielt in Luxemburg.', 'Wir sehen einen Film, er in Luxemburg spielt.'] },
  { a: 'Das ist die Band.', b: 'Sie hat im Jugendhaus gespielt.', h: 'Das ist die Band,', k: ['die', 'im Jugendhaus', 'gespielt', 'hat'], f: ['Das ist die Band, der im Jugendhaus gespielt hat.', 'Das ist die Band, die hat im Jugendhaus gespielt.', 'Das ist die Band, die im Jugendhaus hat gespielt.'] },
  { a: 'Ich kenne den Sänger.', b: 'Alle Fans lieben ihn.', h: 'Ich kenne den Sänger,', k: ['den', 'alle Fans', 'lieben'], f: ['Ich kenne den Sänger, der alle Fans lieben.', 'Ich kenne den Sänger, den alle Fans liebt.', 'Ich kenne den Sänger, den lieben alle Fans.'] },
  { a: 'Das sind die Fans.', b: 'Das Konzert hat ihnen gefallen.', h: 'Das sind die Fans,', k: ['denen', 'das Konzert', 'gefallen', 'hat'], f: ['Das sind die Fans, die das Konzert gefallen hat.', 'Das sind die Fans, denen das Konzert hat gefallen.', 'Das sind die Fans, den das Konzert gefallen hat.'] },
  { a: 'Hier ist das Buch.', b: 'Ich habe es dir empfohlen.', h: 'Hier ist das Buch,', k: ['das', 'ich', 'dir', 'empfohlen', 'habe'], f: ['Hier ist das Buch, dem ich dir empfohlen habe.', 'Hier ist das Buch, das ich habe dir empfohlen.', 'Hier ist das Buch, den ich dir empfohlen habe.'] },
  { a: 'Das ist der Moderator.', b: 'Ich habe ihm eine Frage gestellt.', h: 'Das ist der Moderator,', k: ['dem', 'ich', 'eine Frage', 'gestellt', 'habe'], f: ['Das ist der Moderator, den ich eine Frage gestellt habe.', 'Das ist der Moderator, dem ich habe eine Frage gestellt.', 'Das ist der Moderator, der ich eine Frage gestellt habe.'] },
];
const relKarte = (pool, fall) => (b) => {
  const [s, r, test] = zufall(pool), warum = 'Mach einen eigenen Satz: <b>' + esc(test) + '</b> → ' + fall + ' → <b>' + r + '</b>: ' + fuell(s, r), con = ['Ergänze das Relativpronomen.'];
  if (b < 2) return W(lueckeSatz(s), r, RPRON, warum, { consigne: con });
  return TL('Ergänze das Relativpronomen.', s, r, warum, { consigne: con });
};
const E5 = {
  id: 'relativ', t: 'Relativsätze: der, den, dem …', sy: '🎵', farbe: '#b48cff', ex: 'Teil 5', punkte: 10,
  imTest: [['Ergänze das Relativpronomen.'], ['Verbinde die Sätze mit einem Relativsatz.']],
  regeln: [
    { t: 'Relativsätze: Komma, Pronomen, Verb am Ende', kurz: 'Malik ist der Junge, <b>der</b> Gitarre <b>spielt</b>. – Komma, Relativpronomen, Verb am Ende.',
      html: () => lead('Ein <b>Relativsatz</b> erklärt ein Nomen genauer – zum Beispiel in einer Kritik über Musik oder Filme. Du kennst ihn aus Modul 5.') +
        schritte(['Such das Nomen vor dem Komma: der Junge.', 'Hat der Relativsatz <b>kein eigenes Subjekt</b> (kein ich, du, wir …)? → Das Pronomen ist das Subjekt (Nominativ): wie der Artikel – der, die, das, Plural die.', 'Das Verb steht am Ende: …, der Gitarre <b>spielt</b>.']) +
        tabelle(['Nomen', 'Relativsatz (Verb am Ende)'], [['Malik ist der Junge,', '<b>der</b> Gitarre <b>spielt</b>.'], ['Das ist die Band,', '<b>die</b> im Jugendhaus gespielt <b>hat</b>.'], ['Das ist ein Konzert,', '<b>das</b> nichts <b>kostet</b>.'], ['Ich mag Serien,', '<b>die</b> spannend <b>sind</b>.']]) +
        achtung('Nicht: „der Junge, der spielt Gitarre“. Das Verb steht <b>am Ende</b>.') +
        soTest('Ergänze das Relativpronomen.', '', 'Wir sehen einen Film, ' + L + ' in Luxemburg spielt.', '…, <b>der</b> in Luxemburg spielt.'),
      aufgaben: ['relNom', 'relNom'] },
    { t: 'So findest du den Fall', kurz: 'Mach aus dem Relativsatz einen eigenen Satz: der Song, ___ ich höre → Ich höre <b>den</b> Song → <b>den</b>.',
      html: () => lead('Das Relativpronomen bekommt den <b>Fall</b>, den das Nomen im Relativsatz hat. Der Trick: Bau einen <b>eigenen Satz</b>.') +
        schritte(['Nimm den Relativsatz und setz das Nomen ein: der Song, ___ ich höre → Ich höre … Song.', 'Welcher Artikel passt? Ich höre <b>den</b> Song.', 'Dieser Artikel ist dein Pronomen: der Song, <b>den</b> ich höre. (Nur Dativ Plural ist anders: <b>denen</b>.)']) +
        tabelle(['', 'maskulin', 'feminin', 'neutral', 'Plural'], [['Nominativ (wer?)', 'der', 'die', 'das', 'die'], ['Akkusativ (wen?)', '<b>den</b>', 'die', 'das', 'die'], ['Dativ (wem?)', '<b>dem</b>', '<b>der</b>', '<b>dem</b>', '<b>denen</b>']]) +
        achtung('Hat der Relativsatz <b>schon ein Subjekt</b> (ich, alle, du …)? Dann ist das Pronomen <b>nicht</b> im Nominativ: der Film, <b>den</b> wir gesehen haben.') +
        soTest('Ergänze das Relativpronomen.', '', 'Das ist der Film, ' + L + ' wir am Freitag gesehen haben.', 'Wir haben <b>den</b> Film gesehen → <b>den</b>.'),
      aufgaben: ['relAkk', 'relAkk'] },
    { t: 'Dativ: dem, der, denen', kurz: 'Verben mit Dativ: <b>helfen, gefallen, zuhören, folgen</b> · jemandem etwas <b>schicken, geben, empfehlen</b>',
      html: () => lead('Nach diesen Verben steht die Person im <b>Dativ</b> (wem?) – auch im Relativsatz.') +
        schritte(['Such das Verb im Relativsatz: zuhören, helfen, gefallen, folgen, schicken …', 'Frag: <b>Wem</b>? Alle hören <b>der</b> Sängerin zu.', 'Nimm den Dativ: der → <b>dem</b>, die → <b>der</b>, das → <b>dem</b>, Plural → <b>denen</b>.']) +
        tabelle(['Verb', 'eigener Satz', 'Relativsatz'], [['helfen', 'Wir helfen <b>den</b> Leuten.', 'die Leute, <b>denen</b> wir helfen'], ['gefallen', 'Der Film gefällt <b>dem</b> Kind.', 'das Kind, <b>dem</b> der Film gefällt'], ['zuhören', 'Alle hören <b>der</b> Sängerin zu.', 'die Sängerin, <b>der</b> alle zuhören'], ['folgen', 'Viele folgen <b>dem</b> Gitarristen.', 'der Gitarrist, <b>dem</b> viele folgen']]) +
        achtung('Dativ Plural heißt <b>denen</b> – nicht „den“: die Fans, <b>denen</b> das Konzert gefallen hat.') +
        soTest('Ergänze das Relativpronomen.', '', 'Jo ist die Sängerin, ' + L + ' alle zuhören.', 'Alle hören <b>der</b> Sängerin zu → <b>der</b>.'),
      aufgaben: ['relDat', 'relDat'] },
    { t: 'Zwei Sätze verbinden', kurz: 'Im zweiten Satz steht er / ihn / ihm / sie / ihr / ihnen → daraus wird der / den / dem / die / der / denen.',
      html: () => lead('Im Test machst du aus zwei Sätzen einen. Im zweiten Satz steht ein <b>Pronomen</b> für das Nomen. Daraus wird das Relativpronomen.') +
        schritte(['Such im zweiten Satz das Pronomen: Malik hat <b>ihn</b> geschrieben.', 'Tausch es mit der Tabelle: ihn → <b>den</b>.', 'Erster Satz ohne Punkt, Komma, Pronomen, Rest, Verb am Ende: Ich mag den Song, <b>den</b> Malik geschrieben <b>hat</b>.']) +
        tabelle(['Pronomen im 2. Satz', 'er / es / sie', 'ihn', 'ihm', 'ihr (eine Frau)', 'ihnen'], [['Relativpronomen', 'der / das / die', '<b>den</b>', '<b>dem</b>', '<b>der</b>', '<b>denen</b>']]) +
        achtung('Mit Perfekt steht das Hilfsverb ganz am Ende: …, der ich ein Foto geschickt <b>habe</b> (nicht: habe geschickt).') +
        soTest('Verbinde die Sätze mit einem Relativsatz.', '', 'Das ist die Schlagzeugerin. Ich habe ihr ein Foto geschickt.', 'Das ist die Schlagzeugerin, <b>der</b> ich ein Foto geschickt <b>habe</b>.'),
      aufgaben: ['relVerbinden', 'relVerbinden'] },
  ],
  karten: {
    relNom: { t: 'Relativpronomen: Nominativ', gen: relKarte(RNOM, 'Nominativ') },
    relAkk: { t: 'Relativpronomen: Akkusativ', gen: relKarte(RAKK, 'Akkusativ') },
    relDat: { t: 'Relativpronomen: Dativ', gen: relKarte(RDAT, 'Dativ') },
    relVerbinden: { t: 'Sätze mit Relativsatz verbinden', gen: (b) => {
      const R = zufall(RVERB), r = R.h + ' ' + R.k.join(' ') + '.', con = ['Verbinde die Sätze mit einem Relativsatz.'], frage = 'Verbinde die Sätze mit einem Relativsatz: <b>' + esc(R.a + ' ' + R.b) + '</b>';
      const warum = 'Komma, <b>' + R.k[0] + '</b>, das Verb am Ende: <b>' + esc(r) + '</b>';
      if (b === 0) return W(frage, r, R.f, warum);
      if (b === 1) return K(frage + '<br><small>' + esc(R.h) + ' …</small>', R.k, [R.k.join(' ')], warum, { consigne: con });
      return T(frage, r, warum, { breit: true, consigne: con });
    } },
  },
  test: () => [['relNom', 1], ['relNom', 1], ['relAkk', 1], ['relAkk', 1], ['relDat', 1], ['relDat', 1], ['relVerbinden', 2], ['relVerbinden', 2]],
  spiel: { t: 'Relativ-Blitz', sy: '⚡', was: 'der, den, dem oder denen? Tipp schnell das richtige Pronomen.', karten: ['relNom', 'relAkk', 'relDat'] },
};

// ---------- Etappe 6: Leseverstehen ----------
const TEXTE = [
  { titel: 'Klassenzeitung: Wir und die Bildschirme', text: 'Unsere Klasse hat eine Umfrage gemacht. 20 Jugendliche haben mitgemacht. Alle haben ein Handy. Die meisten sind jeden Tag zwei bis drei Stunden am Bildschirm. Am liebsten schauen wir Videos, danach kommt Musik. Niemand liest die Zeitung auf Papier, aber einige lesen Nachrichten in einer App. Fünf Jugendliche haben schon eine Woche ohne Handy ausprobiert. Sie sagen: „Am Anfang war es schwer, dann war es entspannt.“',
    rf: [['20 Jugendliche haben bei der Umfrage mitgemacht.', true, 'Im Text: „20 Jugendliche haben mitgemacht.“'], ['Einige haben kein Handy.', false, 'Im Text: „Alle haben ein Handy.“'], ['Am liebsten hören die Jugendlichen Musik.', false, 'Im Text: „Am liebsten schauen wir Videos, danach kommt Musik.“'], ['Niemand liest die Zeitung auf Papier.', true, 'Im Text: „Niemand liest die Zeitung auf Papier“.'], ['Einige lesen Nachrichten in einer App.', true, 'Im Text: „aber einige lesen Nachrichten in einer App.“'], ['Die Woche ohne Handy war die ganze Zeit schwer.', false, 'Im Text: „Am Anfang war es schwer, dann war es entspannt.“']],
    info: [['Wie lange sind die meisten jeden Tag am Bildschirm?', 'Zwei bis drei Stunden.', ['Eine Stunde.', 'Vier bis fünf Stunden.', 'Den ganzen Tag.'], ['zwei bis drei Stunden', '2 bis 3 Stunden', '2-3 Stunden', 'zwei oder drei Stunden']],
      ['Was machen die Jugendlichen am liebsten?', 'Sie schauen Videos.', ['Sie hören Musik.', 'Sie lesen Zeitung.', 'Sie spielen Spiele.'], ['Videos', 'Videos schauen', 'Sie schauen Videos']],
      ['Wie viele haben schon eine Woche ohne Handy ausprobiert?', 'Fünf.', ['Zwei.', 'Zehn.', 'Alle.'], ['fünf', '5', 'fünf Jugendliche', '5 Jugendliche']]] },
  { titel: 'Auf dem Glas: Gemüsesuppe', text: 'Zubereitung: Glas öffnen, Suppe in einen Topf geben und 5 Minuten erwärmen. Nicht kochen lassen. · Lagerung: Trocken und kühl lagern. Nach dem Öffnen im Kühlschrank aufbewahren und innerhalb von 2 Tagen verbrauchen. · Zutaten: Wasser, Karotten, Kartoffeln, Lauch, Sellerie, Salz. Glutenfrei und ohne Zuckerzusatz. · Mindestens haltbar bis: 10.2027',
    rf: [['Man erwärmt die Suppe 5 Minuten.', true, 'Im Text: „5 Minuten erwärmen.“'], ['Die Suppe soll kochen.', false, 'Im Text: „Nicht kochen lassen.“'], ['Nach dem Öffnen kommt das Glas in den Kühlschrank.', true, 'Im Text: „Nach dem Öffnen im Kühlschrank aufbewahren“.'], ['Man kann die offene Suppe eine Woche lang essen.', false, 'Im Text: „innerhalb von 2 Tagen verbrauchen.“'], ['In der Suppe sind Karotten.', true, 'Im Text: „Zutaten: Wasser, Karotten, …“'], ['Die Suppe ist bis Oktober 2026 haltbar.', false, 'Im Text: „Mindestens haltbar bis: 10.2027“ – also Oktober 2027.']],
    info: [['Wie lange erwärmt man die Suppe?', '5 Minuten.', ['2 Minuten.', '10 Minuten.', '2 Tage.'], ['5 Minuten', 'fünf Minuten', '5', 'fünf']],
      ['Bis wann muss man die offene Suppe essen?', 'Innerhalb von 2 Tagen.', ['Innerhalb von 5 Minuten.', 'Bis Oktober 2027.', 'Innerhalb von einer Woche.'], ['innerhalb von 2 Tagen', 'in 2 Tagen', '2 Tage', 'zwei Tage', 'innerhalb von zwei Tagen', 'in zwei Tagen']],
      ['Bis wann ist die Suppe mindestens haltbar?', 'Bis Oktober 2027.', ['Bis Oktober 2026.', 'Bis Februar 2027.', 'Bis Dezember 2027.'], ['bis Oktober 2027', 'Oktober 2027', '10.2027', 'bis 10.2027']]] },
  { titel: 'Lokalzeitung: Stromausfall in Mersch (ausgedachte Meldung)', text: 'Am Montagabend gab es in Mersch einen Stromausfall. Ein Bagger hatte bei Bauarbeiten ein Kabel beschädigt. Etwa 2.000 Haushalte waren drei Stunden ohne Strom. Auch die Ampeln im Zentrum fielen aus. Die Polizei regelte den Verkehr. Verletzt wurde niemand. Um 21 Uhr wurde der Strom wieder eingeschaltet.',
    rf: [['Der Stromausfall war am Montagabend.', true, 'Im Text: „Am Montagabend gab es in Mersch einen Stromausfall.“'], ['Ein Sturm hat das Kabel beschädigt.', false, 'Im Text: „Ein Bagger hatte bei Bauarbeiten ein Kabel beschädigt.“'], ['Die Haushalte waren drei Stunden ohne Strom.', true, 'Im Text: „waren drei Stunden ohne Strom.“'], ['Die Ampeln funktionierten normal.', false, 'Im Text: „Auch die Ampeln im Zentrum fielen aus.“'], ['Zwei Personen wurden verletzt.', false, 'Im Text: „Verletzt wurde niemand.“'], ['Um 21 Uhr gab es wieder Strom.', true, 'Im Text: „Um 21 Uhr wurde der Strom wieder eingeschaltet.“']],
    info: [['Was ist passiert?', 'Es gab einen Stromausfall.', ['Es gab einen Sturm.', 'Es gab einen Brand.', 'Es gab einen Unfall.'], ['ein Stromausfall', 'Stromausfall', 'Es gab einen Stromausfall', 'kein Strom']],
      ['Warum gab es keinen Strom?', 'Ein Bagger hatte ein Kabel beschädigt.', ['Ein Baum lag auf der Straße.', 'Die Ampeln waren kaputt.', 'Die Polizei hat den Strom abgeschaltet.'], ['Ein Bagger hatte ein Kabel beschädigt', 'Ein Bagger hat ein Kabel beschädigt', 'Ein Kabel war beschädigt', 'wegen eines Baggers', 'Kabel beschädigt']],
      ['Wer regelte den Verkehr?', 'Die Polizei.', ['Die Feuerwehr.', 'Der Bürgermeister.', 'Die Bauarbeiter.'], ['die Polizei', 'Polizei']]] },
  { titel: 'Anzeige: Sneaker FLASH 9 (ausgedachte Marke)', text: 'Die schnellsten Schuhe aller Zeiten! Unglaublich leicht und super bequem. Profis tragen sie – und du? · Nur diese Woche: 30 % Rabatt! Jetzt nur 69,99 €* · Gratis-Socken für die ersten 100 Kundinnen und Kunden. · *Preis gilt nur online. Versand: 5,99 €.',
    rf: [['Die Werbung benutzt einen Superlativ.', true, 'Im Text: „Die schnellsten Schuhe aller Zeiten!“ – schnellsten ist ein Superlativ.'], ['Der Rabatt gilt einen ganzen Monat.', false, 'Im Text: „Nur diese Woche: 30 % Rabatt!“'], ['Im Laden kosten die Schuhe auch 69,99 €.', false, 'Im Kleingedruckten: „*Preis gilt nur online.“'], ['Der Versand ist kostenlos.', false, 'Im Text: „Versand: 5,99 €.“'], ['Die ersten 100 Kunden bekommen Socken gratis.', true, 'Im Text: „Gratis-Socken für die ersten 100 Kundinnen und Kunden.“'], ['Wichtige Infos stehen im Kleingedruckten.', true, 'Im Text: Nach dem Sternchen * steht „Preis gilt nur online“ – das ist wichtig.']],
    info: [['Wie viel Rabatt gibt es?', '30 %.', ['10 %.', '50 %.', '69 %.'], ['30 %', '30 Prozent', '30%', 'dreißig Prozent', '30']],
      ['Was kostet der Versand?', '5,99 €.', ['Nichts.', '69,99 €.', '9,99 €.'], ['5,99 €', '5,99', '5,99 Euro', '5 Euro 99']],
      ['Welcher Satz macht Zeitdruck?', '„Nur diese Woche“.', ['„Profis tragen sie“.', '„super bequem“.', '„unglaublich leicht“.'], ['Nur diese Woche', 'nur diese Woche', 'Nur diese Woche: 30 % Rabatt']]] },
  { titel: 'Schülerzeitung: Konzertkritik „Die Laternen“ (ausgedachte Band)', text: 'Am Samstag spielte die Band „Die Laternen“ im Jugendhaus Ettelbrück. Der Saal, der nur 120 Plätze hat, war ganz voll. Der Sänger Ben, den viele aus der Schule kennen, war am Anfang nervös. Aber dann sang er sehr stark. Am besten war das Lied „Regenbogen“, das die Band zum ersten Mal spielte. Nicht so gut: Die Musik war oft zu laut, und das Konzert dauerte nur eine Stunde. Unser Fazit: drei von fünf Sternen.',
    rf: [['Das Konzert war im Jugendhaus Ettelbrück.', true, 'Im Text: „spielte die Band … im Jugendhaus Ettelbrück.“'], ['Der Saal war halb leer.', false, 'Im Text: „war ganz voll.“'], ['Der Sänger war am Anfang nervös.', true, 'Im Text: „war am Anfang nervös.“'], ['„Regenbogen“ spielte die Band zum ersten Mal.', true, 'Im Text: „das Lied „Regenbogen“, das die Band zum ersten Mal spielte.“'], ['Die Musik war zu leise.', false, 'Im Text: „Die Musik war oft zu laut“.'], ['Die Kritik gibt vier Sterne.', false, 'Im Text: „drei von fünf Sternen.“']],
    info: [['Wie viele Plätze hat der Saal?', '120.', ['200.', '100.', '150.'], ['120', '120 Plätze', 'hundertzwanzig']],
      ['Welches Lied war am besten?', '„Regenbogen“.', ['„Nachtbus“.', '„Sonnenschein“.', '„Laterne“.'], ['Regenbogen', '„Regenbogen“', 'das Lied Regenbogen']],
      ['Was war nicht so gut?', 'Die Musik war zu laut und das Konzert war kurz.', ['Der Sänger sang schlecht.', 'Der Saal war leer.', 'Das Lied „Regenbogen“.'], ['zu laut', 'Die Musik war zu laut', 'Die Musik war oft zu laut', 'nur eine Stunde', 'zu kurz', 'zu laut und zu kurz']]] },
];
// Drei Aufgaben hintereinander zum selben Text – wie im Test (ein Text, mehrere Fragen)
let leseZ = ganz(0, 14);
const leseText = () => TEXTE[Math.floor(leseZ++ / 3) % TEXTE.length];
const kasten = (tx) => textKasten(tx.titel, esc(tx.text).replace(/ · /g, '<br>'));
// Die Stelle im Text, in der die Antwort steht (für die Erklärung bei „Fragen zum Text“): erster Satz, der eine Lösung enthält
const stelle = (text, ls) => { const S = text.replace(/ · /g, '|').replace(/([^0-9\s][.!?])\s+(?=[A-ZÄÖÜ„0-9])/g, '$1|').split('|'); for (const l of ls) { const w = String(l).replace(/[.!?„“"]/g, '').trim(); if (w.length < 4) continue; const s = S.find((x) => x.toLowerCase().includes(w.toLowerCase())); if (s) return s.trim(); } return ''; };
const E6 = {
  id: 'lesen', t: 'Texte lesen', sy: '📖', farbe: '#ff9f6b', ex: 'Teil 6', punkte: 10,
  imTest: [['Lies den Text. Richtig oder falsch?'], ['Lies den Text. Beantworte die Fragen.']],
  regeln: [
    { t: 'Erst die Aufgabe, dann der Text', kurz: 'Lies zuerst die Frage. Dann suchst du im Text <b>genau die Stelle</b>, die dazu passt.',
      html: () => lead('Umfragen, Packungen, Meldungen, Werbung, Kritiken: Du musst <b>nicht jedes Wort</b> verstehen. Wichtig ist nur die Stelle, die zur Frage passt.') +
        schritte(['Lies zuerst die <b>Frage</b> oder den Satz.', 'Such im Text das <b>Schlüsselwort</b>. Das ist das wichtigste Wort der Frage: eine Zahl, eine Zeit, ein Name, ein Preis.', 'Lies die Stelle <b>genau</b> und vergleiche.']) +
        kasten(TEXTE[0]) +
        achtung('Nicht raten! Die Antwort steht immer im Text.') +
        soTest('Lies den Text. Richtig oder falsch?', '', '„Einige haben kein Handy.“', '<b>falsch</b> – im Text steht: <b>Alle</b> haben ein Handy.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Richtig oder falsch: auf Details achten', kurz: 'Achte auf <b>Zahlen, Preise, Daten</b>, auf <b>alle / einige / niemand</b> und auf das <b>Sternchen *</b>.',
      html: () => lead('Falsche Sätze sehen fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders.') +
        schritte(['Such die passende Stelle im Text.', 'Vergleiche genau: <b>Zahlen, Preise, Daten</b> und <b>alle / einige / niemand</b>.', 'Stimmt <b>alles</b>? → richtig. Ist ein Teil anders? → falsch.']) +
        regeln(['Text: „<b>Niemand</b> liest die Zeitung auf Papier“ – Satz: „<b>Einige</b> lesen Zeitung.“ → falsch', 'Text: „Mindestens haltbar bis: 10.<b>2027</b>“ – Satz: „bis Oktober <b>2026</b>“ → falsch']) +
        achtung('In der Werbung steht das Wichtige oft im <b>Kleingedruckten</b>. Such das Sternchen <b>*</b>: „69,99 €* … *Preis gilt nur online“.') +
        soTest('Lies den Text. Richtig oder falsch?', '', '„Die Woche ohne Handy war die ganze Zeit schwer.“', '<b>falsch</b> – im Text steht: Am Anfang war es schwer, dann war es entspannt.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Wie viel?</b> → Zahl, Preis · <b>Wann?</b> → Zeit · <b>Wer?</b> → Person · <b>Warum?</b> → Grund. Antworte kurz.',
      html: () => lead('Das <b>Fragewort</b> sagt dir, was du im Text suchst: <b>Wie viel?</b> → eine Zahl, einen Preis. <b>Wann?</b> → eine Zeit. <b>Wer?</b> → eine Person. <b>Warum?</b> → einen Grund.') +
        schritte(['Lies das Fragewort: Was suchst du?', 'Such das Schlüsselwort im Text.', 'Schreib eine <b>kurze</b> Antwort. Ein paar Wörter reichen.']) +
        regeln(['Wie viel Rabatt gibt es? – <b>30 %.</b>', 'Wer regelte den Verkehr? – <b>Die Polizei.</b>']) +
        achtung('In Meldungen steht der Grund manchmal ohne „weil“: „Ein Bagger hatte … ein Kabel beschädigt.“ Das ist die Antwort auf <b>Warum?</b>') +
        soTest('Lies den Text. Beantworte die Fragen.', '', 'Warum gab es keinen Strom?', '<b>Ein Bagger hatte ein Kabel beschädigt.</b>'),
      aufgaben: ['info', 'info'] },
  ],
  karten: {
    rf: { t: 'Richtig oder falsch?', gen: () => { const tx = leseText(), [s, ok, beleg] = zufall(tx.rf); return W('„' + esc(s) + '“', ok ? 'richtig' : 'falsch', [], 'Der Satz ist <b>' + (ok ? 'richtig' : 'falsch') + '</b>. ' + (beleg ? esc(beleg) : 'Lies im Text nach.'), { text: kasten(tx), optionen: ['richtig', 'falsch'], consigne: ['Lies den Text. Richtig oder falsch?'] }); } },
    info: { t: 'Fragen zum Text', gen: (b) => {
      const tx = leseText(), [f, r, falsch, ls] = zufall(tx.info), st = stelle(tx.text, [r, ...(ls || [])]), warum = 'Im Text steht es: <b>' + esc(r) + '</b>' + (st ? ' Die Stelle im Text: „' + esc(st) + '“' : '');
      if (b < 2) return W('<b>' + esc(f) + '</b>', r, falsch, warum, { text: kasten(tx), consigne: ['Lies den Text. Beantworte die Fragen.'] });
      return T('<b>' + esc(f) + '</b>', [r, ...ls], warum, { text: kasten(tx), breit: true, aehnlich: 0.8, muster: r, consigne: ['Lies den Text. Beantworte die Fragen.'] });
    } },
  },
  test: () => [['rf', 1], ['rf', 1], ['rf', 1], ['info', 2], ['rf', 1], ['rf', 1], ['rf', 1], ['info', 2]],
};

// ---------- Etappe 7: Mein Text – meine Meinung zu Werbung ----------
const E7 = {
  id: 'text', t: 'Mein Text: Meine Meinung zu Werbung', sy: '✍️', farbe: '#2fd3a0', ex: 'Teil 7', punkte: 8,
  imTest: [['Schreib deine Meinung zu Werbung (Stellungnahme). Schreib acht ganze Sätze: Thema, zwei Argumente dafür, ein Argument dagegen, ein unfairer Trick (dass), deine Meinung mit Grund (weil), was du deshalb machst, ein Tipp.']],
  regeln: [{ t: 'So schreibst du deine Meinung', kurz: '',
    html: () => lead('Im Test schreibst du eine kurze <b>Stellungnahme</b>: Pro, Kontra und deine Meinung mit Grund. Hier baust du deinen Text <b>einmal</b> – dann lernst du ihn, bis er sitzt.') +
      textKasten('Beispiel: Amira über Werbung', 'Ich schreibe über Werbung im Internet. Erstens zeigt Werbung neue Produkte. Außerdem gibt es manchmal Rabatt. Andererseits kauft man oft Dinge, die man nicht braucht. Unfair finde ich, dass das Wichtige oft klein unten steht. Meiner Meinung nach gibt es zu viel Werbung, weil sie überall ist. Deshalb vergleiche ich vor dem Kauf die Preise. Mein Tipp: Schlaf eine Nacht darüber, bevor du etwas kaufst.') +
      schritte(['Lies die Frage und nimm den Satzanfang.', 'Ergänze mit deinen Wörtern: zuerst Argumente dafür, dann eins dagegen, dann deine Meinung.', 'Prüfe das Verb mit der Tabelle.']) +
      tabelle(['Wort', 'danach', 'Beispiel'], [['Erstens, Außerdem, Andererseits, Deshalb, Trotzdem', 'sofort das <b>Verb</b>', 'Außerdem <b>gibt</b> es manchmal Rabatt.'], ['weil, dass', 'Verb am <b>Ende</b>', '…, weil sie überall <b>ist</b>.'], ['Meiner Meinung nach', 'sofort das <b>Verb</b>', 'Meiner Meinung nach <b>gibt</b> es zu viel Werbung.']]) +
      achtung('Kritisiere Argumente, nicht Personen. Nenne keine echten Personen – Marken und Namen im Übungstext dürfen ausgedacht sein.') }],
  schreiben: {
    consigne: ['Schreib deine Meinung zu Werbung. Schreib einen ganzen Satz.'],
    merken: ['Ich schreibe über … · Erstens … · Außerdem … · Andererseits … (Verb sofort danach)', 'Unfair finde ich, dass … · Meiner Meinung nach …, weil … · Deshalb … · Mein Tipp: …', 'Nach Erstens, Außerdem, Deshalb: Verb auf Position 2. Nach weil und dass: Verb am Ende.'],
    felder: [
      { id: 'thema', frage: 'Worüber schreibst du?', vor: 'Ich schreibe über', beispiele: ['Werbung im Internet', 'Werbung von Influencern', 'Werbung für Handys'], muss: 'werbung|anzeige|influencer' },
      { id: 'erstens', frage: 'Was ist gut an Werbung? (Erstens + Verb)', vor: 'Erstens', beispiele: ['zeigt Werbung neue Produkte', 'informiert Werbung über Angebote', 'ist Werbung manchmal lustig'], muss: 'erstens|zuerst' },
      { id: 'ausserdem', frage: 'Nenn noch ein Argument dafür. (Außerdem + Verb)', vor: 'Außerdem', beispiele: ['gibt es manchmal Rabatt', 'finanziert Werbung viele kostenlose Apps', 'sind manche Werbespots sehr kreativ'], muss: 'außerdem|ausserdem|auch' },
      { id: 'kontra', frage: 'Was spricht gegen Werbung? (Andererseits + Verb)', vor: 'Andererseits', beispiele: ['kauft man oft Dinge, die man nicht braucht', 'macht Werbung oft Druck', 'ist Werbung im Internet überall'], muss: 'andererseits|aber|dagegen' },
      { id: 'unfair', frage: 'Welchen Trick findest du unfair? (mit „dass“)', vor: 'Unfair finde ich, dass', beispiele: ['das Wichtige oft klein unten steht', 'Werbung mit Zeitdruck arbeitet', 'Influencer nicht immer „Anzeige“ schreiben'], muss: 'dass' },
      { id: 'meinung', frage: 'Was ist deine Meinung? Nenn einen Grund. (mit „weil“)', vor: 'Meiner Meinung nach', beispiele: ['gibt es zu viel Werbung, weil sie überall ist', 'ist Werbung okay, weil sie informiert'], muss: 'weil|da ' },
      { id: 'deshalb', frage: 'Was machst du deshalb? (Deshalb + Verb)', vor: 'Deshalb', beispiele: ['vergleiche ich vor dem Kauf die Preise', 'lese ich immer das Kleingedruckte', 'kaufe ich nicht sofort'], muss: 'deshalb|daher|darum' },
      { id: 'tipp', frage: 'Welchen Tipp gibst du anderen Jugendlichen?', vor: 'Mein Tipp:', beispiele: ['Schlaf eine Nacht darüber, bevor du etwas kaufst', 'Lies immer das Kleingedruckte', 'Frag dich, ob du das wirklich brauchst'], muss: 'tipp|lies|schlaf|frag|vergleich|kauf' },
    ],
  },
};

export default {
  code: 'TEST-DE7', fach: 'de', nr: 7, titel: 'Medien und Werbung', thema: 'alle, einige, niemand, Netiquette, Adjektive mit -frei, -los, -bar, Superlativ, Nachrichten im Passiv, indirekte Fragen, Relativsätze, Meinung zu Werbung', a1: '#6f4bd8', a2: '#b9a2ff', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6, E7],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Sonnenbrille „Durchblick“', { art: 'brille', sy: '🕶', wert: 'sonne', farbe: '#6f4bd8' }],
};
