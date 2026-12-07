// Prüfungs-Training Deutsch · Modul 5 „Luxemburg entdecken“ (≈ A2.2: Festigung M1–4, Kultur, Geschichte und Persönlichkeiten einer Stadt)
// Inhalte: Modulheft tools/hefte/inhalt/deutsch-m5.mjs (ALLUX 7P–5P): Präteritum, Relativsätze, dass/weil, Vermutungen, Pronomen, Akkusativ, Bahnhof, Wetter.
// 7 Etappen = 7 Teile des Tests, zusammen 60 Punkte. Stufe 0 = antippen, Stufe 1 = Kacheln oder antippen, ab Stufe 2 = selbst schreiben.
// Jugendliche und Texte: ausgedacht. Fakten über Luxemburg und Persönlichkeiten: nur einfache, gut belegte Eckdaten (wie im Modulheft).
import { esc, zufall, mischen, ganz, wahlAus, lead, achtung, trick, regeln, soTest, tabelle, textKasten } from './pruefung-hilfe.js';

const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [].concat(loesung).map(String), warum, ...x });
const K = (frage, kacheln, loesungen, warum, x = {}) => ({ typ: 'kacheln', frage, kacheln: mischen(kacheln), folge: kacheln, loesungen: [].concat(loesungen), warum, ...x });
const L = '<span class="pf-luecke">___</span>';
const lueckeSatz = (s) => esc(s).replace('___', L);
const teile = (s) => { const i = s.indexOf('___'); return { vor: s.slice(0, i).trim(), nach: s.slice(i + 3).trim() }; };
// Lückensatz zum Schreiben: Die Frage ist nur der Hinweis, der Satz steht um das Eingabefeld herum
const TL = (hinweis, satz, r, warum, x = {}) => T(hinweis, r, warum, { ...teile(satz), breit: true, ...x });
const gross = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// „So gehst du vor“: Vorgehen als nummerierte Schritte
const schritte = (z) => '<p class="pf-schritt"><b>So gehst du vor:</b></p><ol class="pf-schritte">' + z.map((x) => '<li>' + x + '</li>').join('') + '</ol>';
const klein = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const fuell = (s, r) => esc(s.replace('___', r));

// ---------- Etappe 1: Präteritum – Biografien und Sagen ----------
const C_PRAET = ['Ergänze die Verben im Präteritum.'];
// [Satz, Grundform, Präteritum, typische falsche Formen]
const REGEL = [
  ['Der Mann ___ auf seiner Flöte.', 'spielen', 'spielte', ['spielten', 'gespielt', 'spielete']],
  ['Die Kinder ___ dem Mann aus der Stadt.', 'folgen', 'folgten', ['folgte', 'gefolgt', 'folgtet']],
  ['Siegfried ___ durch das Schlüsselloch.', 'schauen', 'schaute', ['schauten', 'geschaut', 'schautet']],
  ['Enzo ___ abends Deutsch und Französisch.', 'lernen', 'lernte', ['lernten', 'gelernt', 'lernete']],
  ['Viele Italiener ___ damals in den Stahlwerken.', 'arbeiten', 'arbeiteten', ['arbeitten', 'arbeitete', 'gearbeitet']],
  ['Später ___ Enzo eine Luxemburgerin.', 'heiraten', 'heiratete', ['heiratte', 'heirateten', 'geheiratet']],
  ['Der Mann ___ die Kinder zu einem Berg.', 'führen', 'führte', ['führten', 'geführt', 'führete']],
  ['Als Kind ___ Marie jeden Tag Bilder.', 'malen', 'malte', ['malten', 'gemalt', 'malete']],
  ['Wir ___ vier Stunden durch das Müllerthal.', 'wandern', 'wanderten', ['wanderte', 'gewandert', 'wandertet']],
  ['Ich ___ eine halbe Stunde auf den Zug.', 'warten', 'wartete', ['wartte', 'warteten', 'gewartet']],
  ['Lippmann ___ in Paris Physik.', 'unterrichten', 'unterrichtete', ['unterrichtte', 'unterrichteten', 'geunterrichtet']],
  ['Die Leute in Hameln ___: „Das war doch ganz leicht.“', 'sagen', 'sagten', ['sagte', 'gesagt', 'sagtet']],
];
const UNREGEL = [
  ['Charly Gaul ___ 1958 die Tour de France.', 'gewinnen', 'gewann', ['gewinnte', 'gewonnen', 'gewannen']],
  ['Lippmann ___ 1908 den Nobelpreis.', 'bekommen', 'bekam', ['bekommte', 'bekommen', 'bekamen']],
  ['Edward Steichen ___ 1879 in Bivange zur Welt.', 'kommen', 'kam', ['kommte', 'kamen', 'gekommen']],
  ['In den Bergen ___ Gaul schneller als alle anderen.', 'fahren', 'fuhr', ['fahrte', 'fuhren', 'gefahren']],
  ['Als kleines Kind ___ Steichen mit seinen Eltern in die USA.', 'ziehen', 'zog', ['ziehte', 'zogen', 'gezogen']],
  ['Der fremde Mann ___ bunte Kleider.', 'tragen', 'trug', ['tragte', 'trugen', 'getragen']],
  ['Die Ratten ___ ins Wasser.', 'springen', 'sprangen', ['sprang', 'springten', 'gesprungen']],
  ['Melusina ___ im Felsen.', 'verschwinden', 'verschwand', ['verschwindete', 'verschwanden', 'verschwunden']],
  ['Der Bürgermeister ___ ihm viel Geld.', 'versprechen', 'versprach', ['versprechte', 'versprachen', 'versprochen']],
  ['Enzo ___ beim Fußball schnell Freunde.', 'finden', 'fand', ['findete', 'fanden', 'gefunden']],
  ['Später ___ Lippmann Professor in Paris.', 'werden', 'wurde', ['werdete', 'wurden', 'geworden']],
  ['Man ___ die Kinder nie wieder.', 'sehen', 'sah', ['sehte', 'sahen', 'gesehen']],
  ['Vor langer Zeit ___ es in Hameln viele Ratten.', 'geben', 'gab', ['gebte', 'gaben', 'gegeben']],
  ['Die Ratten ___ hinter dem Mann her.', 'laufen', 'liefen', ['lief', 'lauften', 'gelaufen']],
  ['Charly Gaul ___ ein Radrennfahrer.', 'sein', 'war', ['wart', 'waren', 'gewesen']],
  ['Enzos Familie ___ sehr arm.', 'sein', 'war', ['waren', 'wart', 'seite']],
];
// [Präteritum, Grundform, typische Verwechslungen]
const GRUND = [['ging', 'gehen', ['gingen', 'gegangen']], ['fuhr', 'fahren', ['fuhren', 'gefahren', 'führen']], ['kam', 'kommen', ['kamen', 'gekommen']], ['zog', 'ziehen', ['zogen', 'gezogen', 'zeigen']],
  ['fand', 'finden', ['fanden', 'gefunden']], ['bekam', 'bekommen', ['bekamen', 'bekommt']], ['gewann', 'gewinnen', ['gewannen', 'gewonnen']], ['wurde', 'werden', ['wurden', 'geworden']],
  ['sah', 'sehen', ['sahen', 'gesehen', 'sagen']], ['trug', 'tragen', ['trugen', 'getragen']], ['verschwand', 'verschwinden', ['verschwanden', 'verschwunden']], ['lief', 'laufen', ['liefen', 'gelaufen', 'lieben']],
  ['gab', 'geben', ['gaben', 'gegeben']], ['versprach', 'versprechen', ['versprachen', 'versprochen']], ['schrieb', 'schreiben', ['schrieben', 'geschrieben']], ['starb', 'sterben', ['starben', 'gestorben']],
  ['sprang', 'springen', ['sprangen', 'gesprungen']], ['war', 'sein', ['waren', 'gewesen']]];
// Perfekt (gesprochen) → Präteritum (geschrieben): k = Kacheln des Präteritum-Satzes
const PP = [
  { p: 'Er ist nach Paris gegangen.', k: ['Er', 'ging', 'nach Paris'], f: ['Er gehte nach Paris.', 'Er gang nach Paris.', 'Er ist nach Paris ging.'] },
  { p: 'Sie hat den Preis gewonnen.', k: ['Sie', 'gewann', 'den Preis'], f: ['Sie gewinnte den Preis.', 'Sie gewonn den Preis.', 'Sie hat den Preis gewann.'] },
  { p: 'Er ist Fotograf geworden.', k: ['Er', 'wurde', 'Fotograf'], f: ['Er werdete Fotograf.', 'Er wurd Fotograf.', 'Er ist Fotograf wurde.'] },
  { p: 'Er hat Freunde gefunden.', k: ['Er', 'fand', 'Freunde'], f: ['Er findete Freunde.', 'Er fund Freunde.', 'Er hat Freunde fand.'] },
  { p: 'Er hat Briefe geschrieben.', k: ['Er', 'schrieb', 'Briefe'], f: ['Er schreibte Briefe.', 'Er schrob Briefe.', 'Er hat Briefe schrieb.'] },
  { p: 'Er hat nachts gearbeitet.', k: ['Er', 'arbeitete', 'nachts'], f: ['Er arbeitte nachts.', 'Er arbeit nachts.', 'Er hat nachts arbeitete.'] },
  { p: 'Melusina ist im Felsen verschwunden.', k: ['Melusina', 'verschwand', 'im Felsen'], f: ['Melusina verschwindete im Felsen.', 'Melusina verschwund im Felsen.', 'Melusina ist im Felsen verschwand.'] },
  { p: 'Die Ratten sind ins Wasser gesprungen.', k: ['Die Ratten', 'sprangen', 'ins Wasser'], f: ['Die Ratten springten ins Wasser.', 'Die Ratten sprang ins Wasser.', 'Die Ratten sind ins Wasser sprangen.'] },
  { p: 'Er ist 1956 nach Esch gekommen.', k: ['Er', 'kam', '1956', 'nach Esch'], alt: ['1956 kam er nach Esch.'], f: ['Er kommte 1956 nach Esch.', 'Er kamm 1956 nach Esch.', 'Er ist 1956 nach Esch kam.'] },
  { p: 'Sie haben zwei Kinder bekommen.', k: ['Sie', 'bekamen', 'zwei Kinder'], f: ['Sie bekommten zwei Kinder.', 'Sie bekamten zwei Kinder.', 'Sie haben zwei Kinder bekamen.'] },
];
// Erzählwort auf Position 1, Verb auf Position 2
const ERZ = [
  { k: ['Dann', 'kam', 'er', 'zurück'] }, { k: ['Plötzlich', 'schrie', 'sie', 'laut'] }, { k: ['Zuerst', 'spielte', 'er', 'auf der Flöte'] },
  { k: ['Am Ende', 'verschwanden', 'die Kinder', 'im Berg'], alt: ['Am Ende verschwanden im Berg die Kinder'] },
  { k: ['Danach', 'liefen', 'die Ratten', 'zum Fluss'], alt: ['Danach liefen zum Fluss die Ratten'] },
  { k: ['Eines Tages', 'kam', 'ein Mann', 'in die Stadt'], alt: ['Eines Tages kam in die Stadt ein Mann'] },
  { k: ['Vor langer Zeit', 'lebte', 'hier', 'ein Graf'], alt: ['Vor langer Zeit lebte ein Graf hier'] },
  { k: ['Am nächsten Tag', 'ging', 'er', 'weg'] },
];
const E1 = {
  id: 'praeteritum', t: 'Präteritum: Biografien und Sagen', sy: '📜', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 10,
  imTest: [['Ergänze die Verben im Präteritum.'], ['Schreib die Sätze im Präteritum (wie im Lexikon).'], ['Bring die Wörter in die richtige Reihenfolge.']],
  regeln: [
    { t: 'Regelmäßige Verben: -te', kurz: 'spielen → er spiel<b>te</b> · sie (viele) spiel<b>ten</b> · arbeiten → er arbeit<b>ete</b>',
      html: () => lead('Das <b>Präteritum</b> ist eine Zeitform für die Vergangenheit. Du findest es in Biografien, Lexika und Sagen. <b>Regelmäßige</b> Verben bekommen <b>-te</b>.') +
        schritte(['Nimm den Stamm: spiel<s>en</s> → spiel.', 'Häng <b>te</b> an: spielte. Endet der Stamm auf t oder d, häng <b>ete</b> an: arbeit<b>ete</b>.', 'Häng die Endung für die Person an: wir spielte<b>n</b>, du spielte<b>st</b>, ihr spielte<b>t</b>.']) +
        tabelle(['', 'spielen', 'arbeiten'], [['ich', 'spiel<b>te</b>', 'arbeit<b>ete</b>'], ['du', 'spiel<b>test</b>', 'arbeit<b>etest</b>'], ['er / sie / es', 'spiel<b>te</b>', 'arbeit<b>ete</b>'], ['wir', 'spiel<b>ten</b>', 'arbeit<b>eten</b>'], ['ihr', 'spiel<b>tet</b>', 'arbeit<b>etet</b>'], ['sie (viele)', 'spiel<b>ten</b>', 'arbeit<b>eten</b>']]) +
        achtung('Nicht: „arbeitte“. Und <b>ich</b> und <b>er/sie</b> haben die gleiche Form: ich spielte, er spielte.') +
        soTest('Ergänze die Verben im Präteritum.', '', 'Der Mann ' + L + ' auf seiner Flöte. (spielen)', 'Der Mann <b>spielte</b> auf seiner Flöte.'),
      aufgaben: ['regel', 'regel'] },
    { t: 'Unregelmäßige Verben: ein neuer Vokal', kurz: 'kommen → <b>kam</b> · gehen → <b>ging</b> · fahren → <b>fuhr</b> · gewinnen → <b>gewann</b> – ohne -te!',
      html: () => lead('Viele wichtige Verben sind <b>unregelmäßig</b>. Sie bekommen <b>kein -te</b>. Meist ändert sich der Vokal: k<b>o</b>mmen → k<b>a</b>m. Diese Formen lernst du auswendig.') +
        schritte(['Such das Verb in der Liste: gewinnen → <b>gewann</b>.', 'ich, er, sie: <b>keine</b> Endung: Er gewann. · wir, sie (viele): <b>-en</b>: Sie gewann<b>en</b>.', 'Umgekehrt (Grundform gesucht): Such die Form rechts, links steht die Grundform: ging → <b>gehen</b>.']) +
        tabelle(['Grundform', 'Präteritum', 'Perfekt'], [['sein', '<b>war</b>', 'ist gewesen'], ['werden', '<b>wurde</b>', 'ist geworden'], ['gehen', '<b>ging</b>', 'ist gegangen'], ['kommen', '<b>kam</b>', 'ist gekommen'], ['fahren', '<b>fuhr</b>', 'ist gefahren'],
          ['ziehen (umziehen)', '<b>zog</b>', 'ist gezogen'], ['finden', '<b>fand</b>', 'hat gefunden'], ['gewinnen', '<b>gewann</b>', 'hat gewonnen'], ['bekommen', '<b>bekam</b>', 'hat bekommen'], ['sehen', '<b>sah</b>', 'hat gesehen']]) +
        regeln(['Auch: tragen → trug · springen → sprang · laufen → lief · geben → gab · schreiben → schrieb · sterben → starb · verschwinden → verschwand · versprechen → versprach']) +
        achtung('Nicht: „er kommte“, „sie gewinnte“. Unregelmäßige Verben bekommen nie -te.') +
        soTest('Ergänze die Verben im Präteritum.', '', 'Charly Gaul ' + L + ' 1958 die Tour de France. (gewinnen)', 'Charly Gaul <b>gewann</b> 1958 die Tour de France.'),
      aufgaben: ['unregel', 'unregel', 'grundform'] },
    { t: 'Schreiben: Präteritum – Sprechen: Perfekt', kurz: 'Lexikon, Zeitung, Sage → <b>Präteritum</b> (er ging). Referat, Gespräch → <b>Perfekt</b> (er ist gegangen).',
      html: () => lead('Beide Zeiten erzählen von früher. Beim <b>Sprechen</b> nimmst du meist das Perfekt (zwei Verben). Beim <b>Schreiben</b> – im Lexikon, in der Zeitung, in der Sage – nimmst du das Präteritum (ein Verb).') +
        schritte(['Such im Perfekt-Satz das Partizip: Sie hat den Preis <b>gewonnen</b>. → gewinnen.', 'Bilde das Präteritum: gewinnen → <b>gewann</b>.', 'Streich hat / ist und das Partizip. Das Präteritum steht auf Position 2: Sie <b>gewann</b> den Preis.']) +
        tabelle(['gesprochen (Perfekt)', 'geschrieben (Präteritum)'], [['Er ist nach Paris gegangen.', 'Er <b>ging</b> nach Paris.'], ['Sie hat den Preis gewonnen.', 'Sie <b>gewann</b> den Preis.'], ['Er ist Fotograf geworden.', 'Er <b>wurde</b> Fotograf.'], ['Er hat nachts gearbeitet.', 'Er <b>arbeitete</b> nachts.']]) +
        achtung('Im Präteritum gibt es <b>nur ein</b> Verb: Er ging nach Paris. Nicht: „Er ist nach Paris ging.“') +
        soTest('Schreib den Satz im Präteritum (wie im Lexikon).', '', 'Sie hat den Preis gewonnen.', 'Sie <b>gewann</b> den Preis.'),
      aufgaben: ['perfPraet', 'perfPraet'] },
    { t: 'Erzählen: zuerst, dann, plötzlich', kurz: 'Vor langer Zeit … · Zuerst … · Dann … · Plötzlich … · Am Ende … – danach sofort das <b>Verb</b>: Dann <b>kam</b> er zurück.',
      html: () => lead('Mit Erzählwörtern erzählst du eine Geschichte der Reihe nach: <b>Vor langer Zeit, Eines Tages, Zuerst, Dann, Plötzlich, Am Ende</b>. Sie stehen auf Position 1.') +
        schritte(['Stell das Erzählwort an den Anfang: Dann …', 'Dann sofort das Verb: Dann <b>kam</b> …', 'Dann die Person und der Rest: Dann kam <b>er</b> zurück.']) +
        tabelle(['Position 1', 'Position 2', 'Rest'], [['Vor langer Zeit', '<b>gab</b>', 'es in Hameln viele Ratten.'], ['Eines Tages', '<b>kam</b>', 'ein fremder Mann in die Stadt.'], ['Zuerst', '<b>spielte</b>', 'er auf der Flöte.'], ['Plötzlich', '<b>sprangen</b>', 'die Ratten ins Wasser.'], ['Am Ende', '<b>verschwanden</b>', 'die Kinder.']]) +
        achtung('Nicht: „Dann er kam zurück.“ Nach dem Erzählwort kommt <b>sofort</b> das Verb, dann die Person.') +
        soTest('Bring die Wörter in die richtige Reihenfolge.', '', 'kam · zurück · er · Dann', '<b>Dann kam er zurück.</b>'),
      aufgaben: ['erzaehl', 'erzaehl'] },
  ],
  karten: {
    regel: { t: 'Regelmäßig: -te', gen: (b) => {
      const [s, v, r, f] = zufall(REGEL), end = /eten$/.test(r) ? '-eten' : /ete$/.test(r) ? '-ete' : /ten$/.test(r) ? '-ten' : '-te';
      const warum = v + ' ist regelmäßig: Stamm + <b>' + end + '</b>' + (/^-e/.test(end) ? ' (Stamm auf -t)' : '') + ' → <b>' + fuell(s, r) + '</b>';
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + v + ')</small>', r, f, warum, { consigne: C_PRAET });
      return TL('Ergänze das Präteritum von <b>' + v + '</b>.', s, r, warum, { consigne: C_PRAET });
    } },
    unregel: { t: 'Unregelmäßig: kam, ging, fuhr …', gen: (b) => {
      const [s, v, r, f] = zufall(UNREGEL), warum = v + ' ist unregelmäßig (neuer Vokal, kein -te): <b>' + fuell(s, r) + '</b>';
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + v + ')</small>', r, f, warum, { consigne: C_PRAET });
      return TL('Ergänze das Präteritum von <b>' + v + '</b>.', s, r, warum, { consigne: C_PRAET });
    } },
    grundform: { t: 'Präteritum → Grundform', gen: (b) => {
      const [p, inf, f] = zufall(GRUND), andere = GRUND.map((g) => g[1]).filter((x) => x !== inf);
      const warum = '<b>' + p + '</b> ist das Präteritum von <b>' + inf + '</b>.';
      if (b < 2) return W('Wie heißt die Grundform (Infinitiv) von <b>' + p + '</b>?', inf, [...f, zufall(andere)], warum);
      return T('Schreib die Grundform (Infinitiv) von <b>' + p + '</b>.', inf, warum, { consigne: ['Schreib die Grundform der Verben.'] });
    } },
    perfPraet: { t: 'Perfekt → Präteritum', gen: (b) => {
      const P = zufall(PP), r = P.k.join(' ') + '.', warum = 'Im Lexikon steht das Präteritum – nur ein Verb: <b>' + esc(r) + '</b>';
      const frage = 'Schreib im Präteritum (wie im Lexikon): <b>' + esc(P.p) + '</b>', con = ['Schreib die Sätze im Präteritum (wie im Lexikon).'];
      if (b === 0) return W(frage, r, P.f, warum, { consigne: con });
      if (b === 1) return K(frage + '<br><small>Der Satz beginnt mit <b>' + esc(P.k[0]) + '</b>.</small>', P.k, [P.k.join(' ')], warum, { consigne: con });
      return T(frage, [r, ...(P.alt || [])], warum, { breit: true, consigne: con });
    } },
    erzaehl: { t: 'Erzählwort + Verb auf Position 2', gen: (b) => {
      const E = zufall(ERZ), k = E.k, r = k.join(' ') + '.', warum = 'Erzählwort auf Position 1, dann sofort das Verb: <b>' + esc(k[0] + ' ' + k[1]) + '</b> ' + esc(k.slice(2).join(' ')) + '.';
      if (b === 0) return W('Welcher Satz ist richtig?', r, [[k[0], k[2], k[1], ...k.slice(3)].join(' ') + '.', [k[0], ...k.slice(2), k[1]].join(' ') + '.'], warum);
      return K('Bau den Satz. Er beginnt mit <b>' + esc(k[0]) + '</b>.', k, [k.join(' ')].concat(E.alt || []), warum, { consigne: ['Bring die Wörter in die richtige Reihenfolge.'] });
    } },
  },
  test: () => [['regel', 1], ['regel', 1], ['unregel', 1], ['unregel', 1], ['unregel', 1], ['grundform', 1], ['perfPraet', 2], ['erzaehl', 1], ['erzaehl', 1]],
  spiel: { t: 'Präteritum-Blitz', sy: '⚡', was: 'kam, ging, spielte? Tipp schnell die richtige Form.', karten: ['regel', 'unregel', 'grundform'] },
};

// ---------- Etappe 2: Relativsätze – Orte beschreiben ----------
const REL = { m: 'der', f: 'die', n: 'das', p: 'die' };
const GENUS = { m: 'maskulin (der)', f: 'feminin (die)', n: 'neutral (das)', p: 'Plural (die)' };
const RELN = [['der Palast', 'm', 'sehr alt ist'], ['die Brücke', 'f', 'über die Alzette führt'], ['das Viertel', 'n', 'unten im Tal liegt'], ['die Kasematten', 'p', 'tief im Felsen liegen'],
  ['der Aufzug', 'm', 'gratis ist'], ['die Altstadt', 'f', 'Weltkulturerbe ist'], ['das Café', 'n', 'sehr gemütlich ist'], ['der Markt', 'm', 'mittwochs und samstags stattfindet'],
  ['die Türme', 'p', 'noch heute stehen'], ['das Museum', 'n', 'am Sonntag offen ist'], ['die Festung', 'f', 'früher sehr stark war'], ['der Platz', 'm', 'auf Luxemburgisch „Knuedler“ heißt']];
// [Hauptsatz, Relativpronomen, Mitte, Verb am Ende, zweiter Satz]
const RELV = [['Das ist ein Aufzug', 'der', 'gratis', 'ist', 'Er ist gratis.'], ['Ich kenne ein Café', 'das', 'sehr gemütlich', 'ist', 'Es ist sehr gemütlich.'], ['Wir besuchen die Festung', 'die', 'sehr alt', 'ist', 'Sie ist sehr alt.'],
  ['Das ist ein Viertel', 'das', 'unten im Tal', 'liegt', 'Es liegt unten im Tal.'], ['Das ist der Palast', 'der', 'in der Altstadt', 'steht', 'Er steht in der Altstadt.'], ['Wir sehen die Gänge', 'die', 'tief im Felsen', 'sind', 'Sie sind tief im Felsen.'],
  ['Das ist ein Platz', 'der', '„Knuedler“', 'heißt', 'Er heißt „Knuedler“.'], ['Wir nehmen den Bus', 'der', 'gratis', 'ist', 'Er ist gratis.'], ['Ich kenne eine Brücke', 'die', 'sehr alt', 'ist', 'Sie ist sehr alt.']];
const FALSCH_PRON = { der: 'die', die: 'das', das: 'der' };
const ORTE = [['lange Gänge, die man tief in den Felsen gegraben hat', 'die Kasematten', ['Kasematten']],
  ['ein Gebäude in der Altstadt, wo der Großherzog arbeitet', 'der Palast', ['Palast', 'der Großherzogliche Palast', 'Großherzoglicher Palast', 'der großherzogliche Palast']],
  ['ein altes Viertel, das unten im Tal an der Alzette liegt', 'der Grund', ['Grund']],
  ['ein Stadtteil, der viele moderne Gebäude hat – auch von der EU', 'der Kirchberg', ['Kirchberg']],
  ['ein Aufzug, der gratis ist und Glaswände hat', 'der Panorama-Aufzug', ['Panorama-Aufzug', 'Panoramaaufzug', 'der Aufzug', 'Aufzug', 'der Panorama-Aufzug im Pfaffenthal']],
  ['ein Platz in der Altstadt, der auf Luxemburgisch „Knuedler“ heißt', 'der Wilhelmsplatz', ['Wilhelmsplatz', 'Place Guillaume II']],
  ['der alte Teil der Stadt, der seit 1994 Weltkulturerbe der UNESCO ist', 'die Altstadt', ['Altstadt']],
  ['ein Felsen über dem Tal – hier fing die Stadt Luxemburg an', 'der Bockfelsen', ['Bockfelsen', 'der Bock', 'Bock']]];
const E2 = {
  id: 'relativ', t: 'Relativsätze: der, die, das', sy: '🏰', farbe: '#ffd166', ex: 'Teil 2', punkte: 8,
  imTest: [['Ergänze das Relativpronomen: der, die, das.'], ['Verbinde die Sätze mit einem Relativsatz.'], ['Welcher Ort passt?']],
  regeln: [
    { t: 'Was ist ein Relativsatz?', kurz: 'Ein Relativsatz <b>erklärt ein Nomen</b>: Der Aufzug, <b>der</b> gratis <b>ist</b>, hat Glaswände.',
      html: () => lead('Ein <b>Relativsatz</b> erklärt ein Nomen genauer. Er beginnt mit <b>der, die</b> oder <b>das</b> und steht direkt hinter dem Nomen. So machst du aus zwei Sätzen einen.') +
        schritte(['Such im zweiten Satz das Wort, das für das Nomen steht: <b>Er</b> ist gratis. → er = der Aufzug.', 'Ersetze es durch <b>der, die</b> oder <b>das</b>.', 'Setz ein Komma davor und stell das Verb ans Ende: Das ist ein Aufzug, <b>der</b> gratis <b>ist</b>.']) +
        tabelle(['zwei Sätze', 'ein Satz mit Relativsatz'], [['Das ist ein Aufzug. Er ist gratis.', 'Das ist ein Aufzug, <b>der</b> gratis <b>ist</b>.'], ['Ich kenne ein Café. Es ist gemütlich.', 'Ich kenne ein Café, <b>das</b> gemütlich <b>ist</b>.'], ['Wir besuchen die Festung. Sie ist alt.', 'Wir besuchen die Festung, <b>die</b> alt <b>ist</b>.']]) +
        achtung('Vor dem Relativsatz steht immer ein <b>Komma</b>. Steht er in der Mitte, auch danach: Der Aufzug, der gratis ist, hat Glaswände.') +
        soTest('Verbinde die Sätze mit einem Relativsatz.', '', 'Das ist ein Aufzug. Er ist gratis.', 'Das ist ein Aufzug, <b>der</b> gratis <b>ist</b>.'),
      aufgaben: ['relVerb', 'relPron@einzahl'] },
    { t: 'der, die, das – wie der Artikel', kurz: 'der Palast → <b>der</b> · die Brücke → <b>die</b> · das Viertel → <b>das</b> · die Gänge (viele) → <b>die</b>',
      html: () => lead('Das Relativpronomen sieht aus wie der <b>Artikel</b> vom Nomen, das du erklärst.') +
        schritte(['Such das Nomen vor dem Komma: das Café.', 'Welchen Artikel hat es? <b>das</b> Café. Steht ein / eine davor? Denk an der / die / das: ein Aufzug → <b>der</b> Aufzug.', 'Nimm denselben Artikel: das Café, <b>das</b> … Viele (Plural) → immer <b>die</b>.']) +
        tabelle(['Nomen', 'Relativpronomen', 'Beispiel'], [['der Palast', '<b>der</b>', 'der Palast, <b>der</b> alt ist'], ['die Brücke', '<b>die</b>', 'die Brücke, <b>die</b> klein ist'], ['das Viertel', '<b>das</b>', 'das Viertel, <b>das</b> im Tal liegt'], ['die Gänge (Plural)', '<b>die</b>', 'die Gänge, <b>die</b> dunkel sind']]) +
        achtung('Im Plural heißt es immer <b>die</b>: die Kasematten, <b>die</b> tief im Felsen liegen.') +
        soTest('Ergänze das Relativpronomen: der, die, das.', '', 'Das ist das Café, ' + L + ' im Grund liegt.', 'Das ist das Café, <b>das</b> im Grund liegt.'),
      aufgaben: ['relPron', 'relPron', 'relPron'] },
    { t: 'Das Verb steht am Ende', kurz: 'Im Relativsatz steht das Verb <b>am Ende</b>: …, das unten im Tal <b>liegt</b>. (nicht: das liegt im Tal)',
      html: () => lead('Ein Relativsatz ist ein <b>Nebensatz</b> – wie ein Satz mit weil oder dass. Darum steht das Verb ganz am <b>Ende</b>.') +
        schritte(['Komma, dann der / die / das.', 'Dann alles andere: unten im Tal.', 'Zum Schluss das Verb: …, das unten im Tal <b>liegt</b>.']) +
        tabelle(['Nomen', 'Pronomen', 'Mitte', 'Verb am Ende'], [['ein Viertel,', 'das', 'unten im Tal', '<b>liegt</b>'], ['ein Platz,', 'der', '„Knuedler“', '<b>heißt</b>'], ['die Gänge,', 'die', 'tief im Felsen', '<b>sind</b>']]) +
        achtung('Nicht: „ein Viertel, das liegt im Tal“. Das Verb wandert ans Ende.') +
        soTest('Verbinde die Sätze mit einem Relativsatz.', '', 'Das ist ein Viertel. Es liegt unten im Tal.', 'Das ist ein Viertel, das unten im Tal <b>liegt</b>.'),
      aufgaben: ['relVerb', 'relVerb'] },
    { t: 'Orte in der Hauptstadt', kurz: 'Kasematten (Gänge im Felsen) · Palast (Großherzog) · Grund (Viertel im Tal) · Kirchberg (EU) · Panorama-Aufzug (gratis)',
      html: () => lead('Diese Orte kommen oft in Texten über Luxemburg-Stadt vor. Ihre Erklärungen sind Relativsätze.') +
        schritte(['Lies die Erklärung bis zum Ende.', 'Such das <b>Schlüsselwort</b>: Felsen, Großherzog, Tal, EU, gratis, Knuedler …', 'Such das Schlüsselwort in der Tabelle und nimm den Ort.']) +
        tabelle(['Ort', 'Was ist das?'], [['die Altstadt', 'der alte Teil der Stadt, der seit 1994 Weltkulturerbe der UNESCO ist'], ['die Kasematten', 'lange Gänge, die man tief in den Felsen gegraben hat'], ['der Palast', 'ein Gebäude, wo der Großherzog arbeitet'],
          ['der Grund', 'ein altes Viertel, das unten im Tal an der Alzette liegt'], ['der Kirchberg', 'ein Stadtteil mit modernen Gebäuden, auch von der EU'], ['der Panorama-Aufzug', 'ein Aufzug mit Glaswänden, der gratis ist'], ['der Wilhelmsplatz', 'ein Platz, der auf Luxemburgisch „Knuedler“ heißt'], ['der Bockfelsen', 'ein Felsen über dem Tal – hier fing die Stadt an']]) +
        achtung('Achte auf kleine Unterschiede: <b>Gänge im Felsen</b> = Kasematten, <b>ein Felsen</b> = Bockfelsen.') +
        soTest('Welcher Ort passt?', '', 'ein altes Viertel, das unten im Tal an der Alzette liegt', '<b>der Grund</b>'),
      aufgaben: ['orte', 'orte'] },
  ],
  karten: {
    relPron: { t: 'der, die oder das?', gen: (b, thema) => {
      const [n, g, rest] = zufall(thema === 'einzahl' ? RELN.filter((x) => x[1] !== 'p') : RELN), r = REL[g], s = (g === 'p' ? 'Das sind ' : 'Das ist ') + n + ', ___ ' + rest + '.';
      const warum = esc(n) + ' ist ' + GENUS[g] + ' → <b>' + r + '</b>: ' + fuell(s, r), con = ['Ergänze das Relativpronomen: der, die, das.'];
      if (b < 2) return W(lueckeSatz(s), r, [], warum, { optionen: ['der', 'die', 'das'], consigne: con });
      return TL('Ergänze das Relativpronomen: <b>der, die</b> oder <b>das</b>.', s, r, warum, { consigne: con });
    } },
    relVerb: { t: 'Relativsatz: Verb am Ende', gen: (b) => {
      const [h, p, mitte, v, zwei] = zufall(RELV), r = h + ', ' + p + ' ' + mitte + ' ' + v + '.', con = ['Verbinde die Sätze mit einem Relativsatz.'];
      const warum = 'Komma, dann <b>' + p + '</b>, das Verb am Ende: <b>' + esc(r) + '</b>';
      if (b === 0) return W('Welcher Satz ist richtig?', r, [h + ', ' + p + ' ' + v + ' ' + mitte + '.', h + ', ' + FALSCH_PRON[p] + ' ' + mitte + ' ' + v + '.', h + ', ' + v + ' ' + p + ' ' + mitte + '.'], warum);
      if (b === 1) return K('Bau den Relativsatz: <b>' + esc(h) + ', …</b><br><small>(' + esc(zwei) + ')</small>', [p, mitte, v], [[p, mitte, v].join(' ')], warum, { consigne: con });
      return T('Verbinde die Sätze mit einem Relativsatz: <b>' + esc(h + '. ' + zwei) + '</b>', r, warum, { breit: true, consigne: con });
    } },
    orte: { t: 'Orte in Luxemburg-Stadt', gen: (b) => {
      const [beschr, ort, alts] = zufall(ORTE), warum = esc(beschr) + ' → <b>' + esc(ort) + '</b>';
      if (b < 2) return W('Welcher Ort ist das? <b>' + esc(beschr) + '</b>', ort, ORTE.map((o) => o[1]), warum, { consigne: ['Welcher Ort passt?'] });
      return T('Welcher Ort ist das? Schreib ihn auf: <b>' + esc(beschr) + '</b>', [ort, ...alts], warum, { breit: true, consigne: ['Welcher Ort passt? Schreib ihn auf.'] });
    } },
  },
  test: () => [['relPron', 1], ['relPron', 1], ['relPron', 1], ['relVerb', 2], ['relVerb', 1], ['orte', 1], ['orte', 1]],
};

// ---------- Etappe 3: dass, weil und Vermutungen ----------
const DASSV = [
  ['Ich glaube, dass der Zug Verspätung ___.', 'haben', 'hat', ['haben', 'habe', 'hast']],
  ['Ich weiß, dass Bus und Bahn in Luxemburg gratis ___.', 'sein', 'sind', ['ist', 'seid', 'sein']],
  ['Ben hofft, dass wir den Zug nicht ___.', 'verpassen', 'verpassen', ['verpasst', 'verpasse', 'verpasstest']],
  ['Der Mann sagt, dass der Zug direkt ___.', 'fahren', 'fährt', ['fahrt', 'fahren', 'fährst']],
  ['Mia glaubt, dass es morgen ___.', 'regnen', 'regnet', ['regnen', 'regne', 'regnest']],
  ['Ich hoffe, dass du am Samstag ___.', 'mitkommen', 'mitkommst', ['kommst mit', 'mitkommen', 'mitkommt']],
  ['Lina sagt, dass ihr Bruder heute keine Zeit ___.', 'haben', 'hat', ['haben', 'hast', 'habt']],
  ['Ich finde, dass die Kasematten spannend ___.', 'sein', 'sind', ['ist', 'seid', 'sein']],
  ['Opa weiß, dass der Zug um 10:27 Uhr ___.', 'abfahren', 'abfährt', ['fährt ab', 'abfahrt', 'abfahren']],
];
const DASSS = [
  { a: 'Ich glaube', s: 'Es regnet morgen.', k: ['dass', 'es', 'morgen', 'regnet'] },
  { a: 'Lina sagt', s: 'Der Bus kommt gleich.', k: ['dass', 'der Bus', 'gleich', 'kommt'], alt: ['dass gleich der Bus kommt'] },
  { a: 'Ich hoffe', s: 'Wir haben noch Zeit.', k: ['dass', 'wir', 'noch Zeit', 'haben'] },
  { a: 'Ich weiß', s: 'Bus und Bahn sind gratis.', k: ['dass', 'Bus und Bahn', 'gratis', 'sind'] },
  { a: 'Finn glaubt', s: 'Die Wanderung ist anstrengend.', k: ['dass', 'die Wanderung', 'anstrengend', 'ist'] },
  { a: 'Der Mann sagt', s: 'Der Zug hat Verspätung.', k: ['dass', 'der Zug', 'Verspätung', 'hat'] },
  { a: 'Ich finde', s: 'Die Aussicht ist super.', k: ['dass', 'die Aussicht', 'super', 'ist'] },
];
const WEILDASS = [['Ich bleibe heute zu Hause, ___ ich krank bin.', 'weil'], ['Ich glaube, ___ du recht hast.', 'dass'], ['Nehmt eine Jacke mit, ___ es in den Gängen kühl ist.', 'weil'],
  ['Ich hoffe, ___ morgen die Sonne scheint.', 'dass'], ['Wir brauchen keine Fahrkarte, ___ Bus und Bahn gratis sind.', 'weil'], ['Der Mann sagt, ___ der Zug direkt fährt.', 'dass'],
  ['Ben wartet am Gleis, ___ der Zug Verspätung hat.', 'weil'], ['Ich weiß, ___ Echternach die älteste Stadt Luxemburgs ist.', 'dass'], ['Finn macht doch mit, ___ am Samstag die Sonne scheint.', 'weil']];
const DASDASS = [['Ich hoffe, ___ der Bus pünktlich ist.', 'dass'], ['Das ist das Café, ___ im Grund liegt.', 'das'], ['___ Viertel liegt unten im Tal.', 'Das'], ['Ich weiß, ___ die Altstadt sehr alt ist.', 'dass'],
  ['Er sagt, ___ das Museum heute zu ist.', 'dass'], ['Siehst du ___ Schloss dort oben?', 'das'], ['Ich finde, ___ der Ausflug toll war.', 'dass'], ['Wie heißt das Viertel, ___ unten im Tal liegt?', 'das'],
  ['Opa erzählt, ___ Melusina noch heute im Felsen lebt.', 'dass']];
const VERM = [
  { s: 'Es regnet morgen.', w: 'vielleicht', k: ['Vielleicht', 'regnet', 'es', 'morgen'] },
  { s: 'Wir machen eine Pause.', w: 'wahrscheinlich', k: ['Wahrscheinlich', 'machen', 'wir', 'eine Pause'] },
  { s: 'Die Sonne scheint am Samstag.', w: 'wahrscheinlich', k: ['Wahrscheinlich', 'scheint', 'die Sonne', 'am Samstag'], alt: ['Wahrscheinlich scheint am Samstag die Sonne'] },
  { s: 'Der Zug hat Verspätung.', w: 'vielleicht', k: ['Vielleicht', 'hat', 'der Zug', 'Verspätung'] },
  { s: 'Es wird morgen warm.', w: 'wahrscheinlich', k: ['Wahrscheinlich', 'wird', 'es', 'morgen', 'warm'] },
  { s: 'Wir sehen einen Wasserfall.', w: 'vielleicht', k: ['Vielleicht', 'sehen', 'wir', 'einen Wasserfall'] },
  { s: 'Ben kommt später.', w: 'vielleicht', k: ['Vielleicht', 'kommt', 'Ben', 'später'] },
  { s: 'Es gibt heute Nacht ein Gewitter.', w: 'wahrscheinlich', k: ['Wahrscheinlich', 'gibt', 'es', 'heute Nacht', 'ein Gewitter'], alt: ['Wahrscheinlich gibt es ein Gewitter heute Nacht'] },
];
const E3 = {
  id: 'dass', t: 'dass, weil und Vermutungen', sy: '💭', farbe: '#ff8a8a', ex: 'Teil 3', punkte: 8,
  imTest: [['Ergänze das Verb am Ende.'], ['Schreib mit „dass“.'], ['Ergänze: weil oder dass? das oder dass?'], ['Beginne mit „Vielleicht“ oder „Wahrscheinlich“.']],
  regeln: [
    { t: 'dass-Sätze: das Verb am Ende', kurz: 'Ich glaube, <b>dass</b> wir noch Zeit <b>haben</b>. – Komma vor dass, Verb am Ende.',
      html: () => lead('Mit <b>dass</b> sagst du, was jemand glaubt, hofft, weiß oder sagt. Der dass-Satz ist ein <b>Nebensatz</b>: Das Verb steht am <b>Ende</b>.') +
        schritte(['Schreib den Anfang: Ich glaube …', 'Setz ein <b>Komma</b>, dann <b>dass</b>.', 'Dann den zweiten Satz – aber das Verb kommt ans Ende: …, dass es morgen <b>regnet</b>.']) +
        tabelle(['Satz 1', 'dass-Satz (Verb am Ende)'], [['Ich glaube,', 'dass es morgen <b>regnet</b>.'], ['Ich hoffe,', 'dass der Bus pünktlich <b>kommt</b>.'], ['Ich weiß,', 'dass Bus und Bahn gratis <b>sind</b>.']]) +
        achtung('Trennbare Verben kommen am Ende wieder zusammen: Der Zug fährt um 10 Uhr ab. → …, dass der Zug um 10 Uhr <b>abfährt</b>.') +
        soTest('Schreib mit „dass“.', '', 'Ich glaube: Es regnet morgen.', 'Ich glaube, <b>dass</b> es morgen <b>regnet</b>.'),
      aufgaben: ['dassVerb', 'dassSatz', 'dassVerb'] },
    { t: 'weil oder dass?', kurz: '<b>weil</b> = Grund (Warum?) · <b>dass</b> = Inhalt (Was glaubst / sagst du?). Bei beiden: Verb am Ende.',
      html: () => lead('<b>weil</b> und <b>dass</b> schieben beide das Verb ans Ende. Aber sie bedeuten etwas anderes.') +
        schritte(['Steht vorn <b>glauben, hoffen, wissen, sagen, finden</b>? → <b>dass</b>: Es kommt, was jemand denkt oder sagt.', 'Kannst du „<b>Warum?</b>“ fragen, und der zweite Teil ist die Antwort? → <b>weil</b>.', 'Probe: Ich bleibe zu Hause. Warum? Ich bin krank. → weil.']) +
        tabelle(['', 'Frage', 'Beispiel'], [['<b>weil</b>', 'Warum?', 'Ich warte, <b>weil</b> der Zug Verspätung <b>hat</b>.'], ['<b>dass</b>', 'Was?', 'Ich glaube, <b>dass</b> der Zug Verspätung <b>hat</b>.']]) +
        achtung('Nach „Ich glaube, …“, „Ich hoffe, …“, „Er sagt, …“ steht fast immer <b>dass</b> – nicht weil.') +
        soTest('Ergänze: weil oder dass?', '', 'Wir brauchen keine Fahrkarte, ' + L + ' Bus und Bahn gratis sind.', '<b>weil</b> – es ist der Grund.'),
      aufgaben: ['weilDass', 'weilDass'] },
    { t: 'Vermutungen: vielleicht, wahrscheinlich', kurz: '<b>Vielleicht regnet</b> es morgen. · <b>Wahrscheinlich scheint</b> die Sonne. – Verb sofort danach (Position 2).',
      html: () => lead('Du weißt etwas nicht genau? Dann sagst du eine <b>Vermutung</b>: <b>Vielleicht</b> = es ist möglich. <b>Wahrscheinlich</b> = es ist sehr gut möglich.') +
        schritte(['Stell <b>Vielleicht</b> oder <b>Wahrscheinlich</b> an den Anfang.', 'Dann sofort das Verb: Vielleicht <b>regnet</b> …', 'Dann die Person und der Rest: Vielleicht regnet <b>es</b> morgen.']) +
        tabelle(['Position 1', 'Position 2', 'Rest'], [['Es', '<b>regnet</b>', 'morgen.'], ['Vielleicht', '<b>regnet</b>', 'es morgen.'], ['Wahrscheinlich', '<b>machen</b>', 'wir eine Pause.']]) +
        achtung('Nicht: „Vielleicht es regnet.“ Nach vielleicht und wahrscheinlich kommt <b>sofort</b> das Verb.') +
        soTest('Beginne mit „Vielleicht“.', '', 'Es regnet morgen.', '<b>Vielleicht regnet es</b> morgen.'),
      aufgaben: ['vermutung', 'vermutung'] },
    { t: 'das oder dass?', kurz: '<b>das</b> = Artikel oder Relativpronomen (= dieses / welches) · <b>dass</b> = Konjunktion: Ich hoffe, <b>dass</b> …',
      html: () => lead('<b>das</b> und <b>dass</b> klingen gleich. Mit einer Probe findest du das richtige Wort.') +
        schritte(['Setz für das Wort „<b>dieses</b>“ oder „<b>welches</b>“ ein.', 'Passt es? → <b>das</b>: das Café, das (welches) im Grund liegt.', 'Passt es nicht? → <b>dass</b>: Ich hoffe, dass der Bus kommt.']) +
        tabelle(['', 'Probe', 'Beispiel'], [['<b>das</b> (Artikel)', '= dieses', '<b>Das</b> Viertel liegt im Tal.'], ['<b>das</b> (Relativpronomen)', '= welches', 'das Café, <b>das</b> im Grund liegt'], ['<b>dass</b>', 'passt nicht', 'Ich hoffe, <b>dass</b> der Bus kommt.']]) +
        achtung('Nach glauben, hoffen, wissen, sagen + Komma steht fast immer <b>dass</b> (mit ss).') +
        soTest('Ergänze: das oder dass?', '', 'Ich weiß, ' + L + ' die Altstadt sehr alt ist.', 'Ich weiß, <b>dass</b> die Altstadt sehr alt ist.'),
      aufgaben: ['dasDass', 'dasDass'] },
  ],
  karten: {
    dassVerb: { t: 'dass: Verb am Ende', gen: (b) => {
      const [s, v, r, f] = zufall(DASSV), warum = 'Nach <b>dass</b> steht das Verb am Ende: <b>' + fuell(s, r) + '</b>', con = ['Ergänze das Verb am Ende.'];
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + v + ')</small>', r, f, warum, { consigne: con });
      return TL('Ergänze das Verb <b>' + v + '</b> am Ende.', s, r, warum, { consigne: con });
    } },
    dassSatz: { t: 'Sätze mit dass bauen', gen: (b) => {
      const D = zufall(DASSS), k = D.k, v = k[k.length - 1], r = D.a + ', ' + k.join(' ') + '.', con = ['Schreib mit „dass“.'];
      const warum = 'Komma, dann <b>dass</b> – das Verb <b>' + v + '</b> steht am Ende: <b>' + esc(r) + '</b>';
      const frage = 'Schreib mit „dass“: <b>' + esc(D.a + ': ' + D.s) + '</b>';
      if (b === 0) return W(frage, r, [D.a + ', dass ' + k[1] + ' ' + v + ' ' + k.slice(2, -1).join(' ') + '.', D.a + ', dass ' + v + ' ' + k.slice(1, -1).join(' ') + '.'], warum);
      if (b === 1) return K(frage + '<br><small>' + esc(D.a) + ', …</small>', k, [k.join(' ')].concat(D.alt || []), warum, { consigne: con });
      return T(frage, [r].concat((D.alt || []).map((x) => D.a + ', ' + x + '.')), warum, { breit: true, consigne: con });
    } },
    weilDass: { t: 'weil oder dass?', gen: (b) => {
      const [s, r] = zufall(WEILDASS), warum = (r === 'weil' ? 'Hier steht ein <b>Grund</b> (Warum?) → <b>weil</b>: ' : 'Hier steht, <b>was</b> jemand glaubt, hofft, weiß oder sagt → <b>dass</b>: ') + fuell(s, r);
      if (b < 2) return W(lueckeSatz(s), r, [], warum, { optionen: ['weil', 'dass'], consigne: ['Ergänze: weil oder dass?'] });
      return TL('Ergänze: <b>weil</b> oder <b>dass</b>?', s, r, warum, { consigne: ['Ergänze: weil oder dass?'] });
    } },
    dasDass: { t: 'das oder dass?', gen: (b) => {
      const [s, r] = zufall(DASDASS), gr = /^[A-Z]/.test(r), opt = gr ? ['Das', 'Dass'] : ['das', 'dass'];
      const warum = (r.toLowerCase() === 'das' ? 'Hier kannst du „dieses“ oder „welches“ sagen → <b>' + r + '</b>: ' : 'Weder „dieses“ noch „welches“ passt – es ist die Konjunktion → <b>dass</b>: ') + fuell(s, r);
      if (b < 2) return W(lueckeSatz(s), r, [], warum, { optionen: opt, consigne: ['Ergänze: das oder dass?'] });
      return TL('Ergänze: <b>das</b> oder <b>dass</b>?', s, r, warum, { consigne: ['Ergänze: das oder dass?'] });
    } },
    vermutung: { t: 'vielleicht / wahrscheinlich + Verb', gen: (b) => {
      const V = zufall(VERM), k = V.k, r = k.join(' ') + '.', con = ['Beginne mit „Vielleicht“ oder „Wahrscheinlich“.'];
      const warum = gross(V.w) + ' steht auf Position 1, das Verb <b>' + k[1] + '</b> sofort danach: <b>' + esc(r) + '</b>';
      const frage = 'Beginne mit „' + gross(V.w) + '“: <b>' + esc(V.s) + '</b>';
      if (b === 0) return W(frage, r, [[k[0], k[2], k[1], ...k.slice(3)].join(' ') + '.', [k[0], ...k.slice(2), k[1]].join(' ') + '.'], warum);
      if (b === 1) return K(frage, k, [k.join(' ')].concat(V.alt || []), warum, { consigne: con });
      return T(frage, [r].concat(V.alt || []), warum, { breit: true, consigne: con });
    } },
  },
  test: () => [['dassVerb', 1], ['dassVerb', 1], ['dassSatz', 2], ['weilDass', 1], ['dasDass', 1], ['vermutung', 2]],
};

// ---------- Etappe 4: Pronomen, Meinung und Akkusativ ----------
// [Satz, Hinweis, Lösung, Fall, typische Fehler]
const PRON = [
  ['Chloe, ich gebe ___ recht.', 'du', 'dir', 'Dativ', ['dich', 'du', 'dein']],
  ['Noah, ich verstehe ___ gut.', 'du', 'dich', 'Akkusativ', ['dir', 'du', 'dein']],
  ['Sami hat eine gute Idee. Ich stimme ___ zu.', 'er', 'ihm', 'Dativ', ['ihn', 'er', 'ihr']],
  ['Ana erklärt es gut. Ich gebe ___ recht.', 'sie', 'ihr', 'Dativ', ['sie', 'ihm', 'ihnen']],
  ['Das Forum gefällt ___.', 'ich', 'mir', 'Dativ', ['mich', 'ich', 'mein']],
  ['Frau Sommer, können Sie ___ helfen?', 'wir', 'uns', 'Dativ', ['wir', 'unser', 'euch']],
  ['Kannst du ___ das genauer erklären?', 'ich', 'mir', 'Dativ', ['mich', 'ich', 'mein']],
  ['Ich rufe ___ morgen an, Lina.', 'du', 'dich', 'Akkusativ', ['dir', 'du', 'dein']],
  ['Wo ist Ben? Ich sehe ___ nicht.', 'er', 'ihn', 'Akkusativ', ['ihm', 'er', 'sein']],
  ['Lina und Mia, ich besuche ___ am Samstag.', 'ihr', 'euch', 'Akkusativ', ['ihr', 'ihnen', 'eure']],
  ['Opa erzählt ___ eine Sage.', 'wir', 'uns', 'Dativ', ['wir', 'euch', 'unser']],
  ['Die Kinder haben Fragen. Die Stadtführerin antwortet ___.', 'sie – viele', 'ihnen', 'Dativ', ['sie', 'ihm', 'ihr']],
];
const MEINUNG = [['Ich gebe dir recht.', 'zustimmen'], ['Ich stimme dir zu.', 'zustimmen'], ['Genau, das finde ich auch!', 'zustimmen'], ['Ich sehe das anders.', 'widersprechen'],
  ['Ich bin anderer Meinung.', 'widersprechen'], ['Ich finde nicht, dass das stimmt.', 'widersprechen'], ['Wie meinst du das?', 'nachfragen'], ['Kannst du mir das genauer erklären?', 'nachfragen'], ['Was bedeutet „Klischee“?', 'nachfragen']];
const GEFALLEN = [['Das Buch ___ mir sehr.', 'gefällt', 'das Buch (eins)'], ['Die Lieder ___ mir.', 'gefallen', 'die Lieder (viele)'], ['Der Film ___ mir nicht.', 'gefällt', 'der Film (eins)'],
  ['___ dir die Serie?', 'Gefällt', 'die Serie (eine)'], ['Die Fotos von Steichen ___ mir.', 'gefallen', 'die Fotos (viele)'], ['Die Kasematten ___ den Kindern.', 'gefallen', 'die Kasematten (viele)'],
  ['Das Lied ___ meiner Schwester.', 'gefällt', 'das Lied (eins)'], ['Wie ___ dir die Stadtführung?', 'gefällt', 'die Stadtführung (eine)'], ['___ euch die Bücher?', 'Gefallen', 'die Bücher (viele)']];
// [Satz, Hinweis, Lösung, Nomen, typische Fehler]
const AKK = [
  ['Ich lese gerade ___ Krimi.', 'ein', 'einen', 'der Krimi', ['ein', 'einem', 'eine']], ['Hast du ___ Film schon gesehen?', 'der', 'den', 'der Film', ['der', 'dem', 'die']],
  ['Ich höre ___ Lied jeden Tag.', 'das', 'das', 'das Lied', ['den', 'dem', 'der']], ['Mia empfiehlt mir ___ Serie.', 'die', 'die', 'die Serie', ['den', 'der', 'das']],
  ['Ich habe ___ Lieblingsfilm.', 'kein', 'keinen', 'der Lieblingsfilm', ['kein', 'keinem', 'keine']], ['Wir besuchen heute ___ Palast.', 'der', 'den', 'der Palast', ['der', 'dem', 'die']],
  ['Ich kaufe ___ Fahrkarte nach Trier.', 'eine', 'eine', 'die Fahrkarte', ['einen', 'ein', 'einer']], ['Siehst du ___ Turm dort oben?', 'der', 'den', 'der Turm', ['der', 'dem', 'das']],
  ['Ben braucht ___ Fahrplan.', 'ein', 'einen', 'der Fahrplan', ['ein', 'einem', 'eine']], ['Opa hat ___ Regenschirm dabei.', 'kein', 'keinen', 'der Regenschirm', ['kein', 'keinem', 'keine']],
  ['Ich kenne ___ Café im Grund.', 'ein', 'ein', 'das Café', ['einen', 'einem', 'eine']], ['Wir nehmen ___ Bus um acht Uhr.', 'der', 'den', 'der Bus', ['der', 'dem', 'die']]];
const E4 = {
  id: 'pronomen', t: 'Pronomen, Meinung, Akkusativ', sy: '🗣', farbe: '#7dffb0', ex: 'Teil 4', punkte: 8,
  imTest: [['Ergänze das Pronomen.'], ['Ergänze „gefallen“.'], ['Ergänze den Artikel im Akkusativ.']],
  regeln: [
    { t: 'Personalpronomen: wen? und wem?', kurz: 'ich – <b>mich</b> – <b>mir</b> · du – <b>dich</b> – <b>dir</b> · er – <b>ihn</b> – <b>ihm</b> · sie – sie – <b>ihr</b> · wir – uns · ihr – euch · sie – sie – <b>ihnen</b>',
      html: () => lead('<b>Pronomen</b> stehen für eine Person: ich, du, er … Sie ändern sich je nach <b>Fall</b>. Frag: <b>wen?</b> → Akkusativ. <b>wem?</b> → Dativ.') +
        schritte(['Such das Verb im Satz.', 'Ist es ein Dativ-Verb (<b>helfen, gefallen, antworten, zustimmen, recht geben, erklären, erzählen</b>)? → Dativ: mir, dir, ihm …', 'Sonst (sehen, verstehen, anrufen, besuchen …) → Akkusativ: mich, dich, ihn …']) +
        tabelle(['Nominativ (wer?)', 'Akkusativ (wen?)', 'Dativ (wem?)'], [['ich', 'mich', 'mir'], ['du', 'dich', 'dir'], ['er', 'ihn', 'ihm'], ['sie', 'sie', 'ihr'], ['es', 'es', 'ihm'], ['wir', 'uns', 'uns'], ['ihr', 'euch', 'euch'], ['sie / Sie', 'sie / Sie', 'ihnen / Ihnen']]) +
        achtung('<b>ihn</b> (Akkusativ) und <b>ihm</b> (Dativ) nicht verwechseln: Ich sehe <b>ihn</b>. Ich stimme <b>ihm</b> zu.') +
        soTest('Ergänze das Pronomen.', '', 'Sami hat eine gute Idee. Ich stimme ' + L + ' zu. (er)', 'Ich stimme <b>ihm</b> zu.'),
      aufgaben: ['pron', 'pron', 'pron'] },
    { t: 'Meinung sagen: zustimmen, widersprechen', kurz: 'Zustimmen: Ich gebe <b>dir</b> recht. · Ich stimme <b>dir</b> zu. – Widersprechen: Ich sehe das anders. – Nachfragen: Wie meinst du das?',
      html: () => lead('In einer Diskussion sagst du höflich, ob du einverstanden bist.') +
        schritte(['Lies den Satz.', 'Sagt die Person „Ja, richtig“? → <b>zustimmen</b>. Sagt sie „Nein, anders“? → <b>widersprechen</b>.', 'Stellt sie eine Frage, weil sie etwas nicht versteht? → <b>nachfragen</b>.']) +
        tabelle(['zustimmen', 'widersprechen', 'nachfragen'], [['Ich gebe <b>dir</b> recht.', 'Ich sehe das anders.', 'Wie meinst du das?'], ['Ich stimme <b>dir</b> zu.', 'Ich bin anderer Meinung.', 'Kannst du <b>mir</b> das genauer erklären?'], ['Genau!', 'Ich finde nicht, dass …', 'Was bedeutet …?']]) +
        achtung('„Ich finde <b>nicht</b>, dass …“ ist Widersprechen – auch wenn „finde“ darin steht.') +
        soTest('Was macht die Person?', '', '„Ich sehe das ein bisschen anders.“', '<b>widersprechen</b>'),
      aufgaben: ['meinung', 'meinung'] },
    { t: 'gefallen: Wem gefällt was?', kurz: 'Das Buch <b>gefällt</b> mir. · Die Lieder <b>gefallen</b> mir. – Das Verb passt zu dem, was gefällt.',
      html: () => lead('Bei <b>gefallen</b> ist die <b>Sache</b> das Subjekt. Die Person steht im Dativ (mir, dir, ihm …).') +
        schritte(['Frag: <b>Was</b> gefällt? Das Buch? Die Lieder?', 'Eine Sache → <b>gefällt</b>. Viele Sachen → <b>gefallen</b>.', 'In einer Frage am Satzanfang groß: <b>Gefällt</b> dir die Serie?']) +
        tabelle(['Was gefällt?', 'Verb', 'Wem?'], [['Das Buch', '<b>gefällt</b>', 'mir.'], ['Der Film', '<b>gefällt</b>', 'dir nicht?'], ['Die Lieder', '<b>gefallen</b>', 'mir sehr.'], ['Die Kasematten', '<b>gefallen</b>', 'den Kindern.']]) +
        achtung('Nicht: „Ich gefalle das Buch.“ Richtig: Das Buch gefällt <b>mir</b>. Oder: Ich <b>mag</b> das Buch.') +
        soTest('Ergänze „gefallen“.', '', 'Die Lieder ' + L + ' mir.', 'Die Lieder <b>gefallen</b> mir.'),
      aufgaben: ['gefallen', 'gefallen'] },
    { t: 'Der Akkusativ: den, einen, keinen', kurz: 'Nur maskulin ändert sich: der → <b>den</b> · ein → <b>einen</b> · kein → <b>keinen</b>. Ich sehe <b>den</b> Film.',
      html: () => lead('Das <b>Akkusativobjekt</b> antwortet auf <b>wen?</b> oder <b>was?</b>: Ich lese (was?) <b>den</b> Krimi.') +
        schritte(['Such das Nomen nach der Lücke und seinen Artikel: <b>der</b> Krimi.', 'Ist es ein der-Wort (maskulin)? → der → <b>den</b>, ein → <b>einen</b>, kein → <b>keinen</b>.', 'die, das oder Plural? → Alles bleibt gleich.']) +
        tabelle(['', 'Nominativ', 'Akkusativ'], [['maskulin', '<b>der</b> / ein Film', 'Ich sehe <b>den</b> / <b>einen</b> Film.'], ['feminin', '<b>die</b> / eine Serie', 'Ich sehe <b>die</b> / <b>eine</b> Serie.'], ['neutral', '<b>das</b> / ein Buch', 'Ich lese <b>das</b> / <b>ein</b> Buch.'], ['Plural', '<b>die</b> Lieder', 'Ich höre <b>die</b> Lieder.']]) +
        achtung('Nur bei <b>maskulin</b> ändert sich etwas. Nicht: „Ich kenne einen Café“ – das Café ist neutral → <b>ein</b> Café.') +
        soTest('Ergänze den Artikel im Akkusativ.', '', 'Ich lese gerade ' + L + ' Krimi. (ein)', 'Ich lese gerade <b>einen</b> Krimi.'),
      aufgaben: ['akk', 'akk'] },
  ],
  karten: {
    pron: { t: 'Pronomen: mir, mich, ihm, ihn …', gen: (b) => {
      const [s, h, r, fall, f] = zufall(PRON), warum = '<b>' + h + '</b> im ' + fall + ' → <b>' + r + '</b>: ' + fuell(s, r), con = ['Ergänze das Pronomen.'];
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + h + ')</small>', r, f, warum, { consigne: con });
      return TL('Ergänze das Pronomen (<b>' + h + '</b>).', s, r, warum, { consigne: con });
    } },
    meinung: { t: 'Zustimmen oder widersprechen?', gen: () => {
      const [s, r] = zufall(MEINUNG), opt = ['zustimmen', 'widersprechen', 'nachfragen'];
      return W('„' + esc(s) + '“ – Was macht die Person?', r, [], '„' + esc(s) + '“ → <b>' + r + '</b>.', { optionen: opt, consigne: ['Was macht die Person?'] });
    } },
    gefallen: { t: 'gefällt oder gefallen?', gen: (b) => {
      const [s, r, subj] = zufall(GEFALLEN), opt = /^G/.test(r) ? ['Gefällt', 'Gefallen', 'Gefallt'] : ['gefällt', 'gefallen', 'gefallt'];
      const warum = 'Was gefällt? ' + esc(subj) + ' → <b>' + r + '</b>: ' + fuell(s, r), con = ['Ergänze „gefallen“.'];
      if (b < 2) return W(lueckeSatz(s), r, [], warum, { optionen: opt, consigne: con });
      return TL('Ergänze <b>gefallen</b> in der richtigen Form.', s, r, warum, { consigne: con });
    } },
    akk: { t: 'Akkusativ: den, einen, keinen', gen: (b) => {
      const [s, h, r, n, f] = zufall(AKK), m = /^der /.test(n), con = ['Ergänze den Artikel im Akkusativ.'];
      const warum = esc(n) + (m ? ' ist maskulin → im Akkusativ <b>' + r + '</b>: ' : ' ist nicht maskulin → keine Änderung: ') + fuell(s, r);
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + h + ')</small>', r, f, warum, { consigne: con });
      return TL('Setze <b>' + h + '</b> in den Akkusativ.', s, r, warum, { consigne: con });
    } },
  },
  test: () => [['pron', 1], ['pron', 1], ['pron', 1], ['meinung', 1], ['gefallen', 1], ['gefallen', 1], ['akk', 1], ['akk', 1]],
  spiel: { t: 'Pronomen-Blitz', sy: '⚡', was: 'mir oder mich? gefällt oder gefallen? Tipp schnell die richtige Form.', karten: ['pron', 'gefallen', 'akk'] },
};

// ---------- Etappe 5: Unterwegs – Bahn und Wetter ----------
// [Satz, Lösung, falsche, andere richtige Schreibweisen]
const BAHN = [
  ['Der Zug nach Trier fährt von ___ 4 ab.', 'Gleis', ['Schalter', 'Fahrplan', 'Grenze']],
  ['Der Zug kommt 15 Minuten später. Er hat ___.', 'Verspätung', ['Abfahrt', 'Ankunft', 'Fahrplan']],
  ['Den Zug wechseln heißt ___.', 'umsteigen', ['abfahren', 'ankommen', 'einsteigen']],
  ['Wann fährt der Bus? Das steht im ___.', 'Fahrplan', ['Gleis', 'Schalter', 'Ausland']],
  ['Ich möchte eine Fahrkarte nach Trier, hin und ___, bitte.', 'zurück', ['her', 'weg', 'los']],
  ['Am ___ kann man Fahrkarten bei einem Mitarbeiter kaufen.', 'Schalter', ['Gleis', 'Fahrplan', 'Zug']],
  ['Bus, Bahn und Tram sind in Luxemburg ___ – man braucht keine Fahrkarte.', 'gratis', ['teuer', 'pünktlich', 'voll'], ['kostenlos']],
  ['Trier liegt in Deutschland. Man fährt über die ___.', 'Grenze', ['Haltestelle', 'Abfahrt', 'Verspätung']],
  ['Ich warte an der ___ auf den Bus.', 'Haltestelle', ['Abfahrt', 'Verspätung', 'Fahrkarte']],
];
const ZIELE = ['Trier', 'Ettelbrück', 'Clerf', 'Esch an der Alzette', 'Wasserbillig', 'Diekirch', 'Wiltz'];
const pad = (m) => String(m).padStart(2, '0');
const zeit = (min) => { min = ((min % 1440) + 1440) % 1440; return Math.floor(min / 60) + ':' + pad(min % 60); };
const WETTER = [
  ['Die Sonne ___ den ganzen Tag.', 'scheint', ['regnet', 'schneit', 'scheinst']],
  ['Nimm einen Regenschirm mit! Es ___.', 'regnet', ['scheint', 'sonnig', 'neblig']],
  ['Mein Hut fliegt weg. Es ist sehr ___.', 'windig', ['sonnig', 'neblig', 'Wind']],
  ['Am Morgen sieht man fast nichts. Es ist ___.', 'neblig', ['windig', 'sonnig', 'Nebel']],
  ['Alles ist weiß. Es ___.', 'schneit', ['regnet', 'scheint', 'Schnee']],
  ['Es blitzt und donnert. Das ist ein ___.', 'Gewitter', ['Nebel', 'Schnee', 'Wind']],
  ['Heute sind es 24 ___. Es ist warm.', 'Grad', ['Uhr', 'Meter', 'Minuten']],
  ['Man sieht keine Sonne, nur Wolken. Es ist ___.', 'bewölkt', ['sonnig', 'Wolke', 'Sonne']],
];
const WERDEN = [['Morgen ___ es sonnig.', 'wird', ['werden', 'wirst', 'werdet'], 'es'], ['Die Tage ___ im Frühling wärmer.', 'werden', ['wird', 'werdet', 'wirst'], 'die Tage (viele)'],
  ['Ich ___ bald 14 Jahre alt.', 'werde', ['wird', 'werden', 'wirst'], 'ich'], ['Du ___ ohne Jacke nass.', 'wirst', ['wird', 'werdest', 'werden'], 'du'], ['Am Abend ___ es kühl.', 'wird', ['werden', 'wirst', 'werde'], 'es'],
  ['Wir ___ am Samstag im Müllerthal wandern.', 'werden', ['wird', 'werdet', 'werde'], 'wir'], ['Ihr ___ die Kasematten bestimmt toll finden.', 'werdet', ['werden', 'wird', 'wirst'], 'ihr'], ['Lina ___ später Stadtführerin.', 'wird', ['werdet', 'werden', 'wirst'], 'Lina = sie']];
const E5 = {
  id: 'unterwegs', t: 'Unterwegs: Bahn und Wetter', sy: '🚆', farbe: '#b48cff', ex: 'Teil 5', punkte: 8,
  imTest: [['Ergänze das passende Wort.'], ['Lies die Durchsage. Beantworte die Frage.'], ['Ergänze die Wetterwörter.']],
  regeln: [
    { t: 'Am Bahnhof', kurz: 'das <b>Gleis</b> (wo?) · die <b>Abfahrt</b> / <b>Ankunft</b> (wann?) · die <b>Verspätung</b> · <b>umsteigen</b> · der <b>Fahrplan</b> · der <b>Schalter</b>',
      html: () => lead('Diese Wörter hörst und liest du am Bahnhof und an der Haltestelle.') +
        schritte(['Lies den ganzen Satz.', 'Such das Signal: eine Zahl (Gleis 4)? später (Verspätung)? wechseln (umsteigen)? alle Zeiten (Fahrplan)?', 'Nimm das passende Wort aus der Tabelle.']) +
        tabelle(['Wort', 'Bedeutung'], [['das Gleis', 'hier hält der Zug: Gleis 4'], ['die Abfahrt / die Ankunft', 'der Zug fährt los / kommt an'], ['die Verspätung', 'der Zug kommt später'], ['umsteigen', 'den Zug wechseln'], ['der Fahrplan', 'hier stehen alle Zeiten'], ['der Schalter', 'hier verkauft ein Mitarbeiter Fahrkarten'], ['die Haltestelle', 'hier hält der Bus'], ['die Grenze', 'hier endet ein Land'], ['hin und zurück', 'die Hinfahrt und die Rückfahrt']]) +
        regeln(['Seit März 2020 sind Bus, Bahn und Tram in Luxemburg <b>gratis</b> (kostenlos). Nur die erste Klasse im Zug kostet Geld. Über die Grenze (zum Beispiel nach Trier) brauchst du eine Fahrkarte.']) +
        achtung('<b>umsteigen</b> (den Zug wechseln) ist nicht <b>einsteigen</b> (in den Zug gehen).') +
        soTest('Ergänze das passende Wort.', '', 'Der Zug kommt 15 Minuten später. Er hat ' + L + '.', 'Er hat <b>Verspätung</b>.'),
      aufgaben: ['bahnhof', 'bahnhof'] },
    { t: 'Durchsagen verstehen', kurz: 'Achte auf <b>Gleis</b>, <b>Abfahrt</b> und <b>Verspätung</b>: 10:12 Uhr + 15 Minuten = <b>10:27 Uhr</b>.',
      html: () => lead('Eine Durchsage ist schnell vorbei. Konzentrier dich auf die <b>Zahlen</b>.') +
        textKasten('🔊 Durchsage', 'Achtung an Gleis 4. Der Regionalzug nach Trier, Abfahrt 10:12 Uhr, hat heute circa 15 Minuten Verspätung. Wir bitten um Entschuldigung.') +
        schritte(['Lies die Frage: Gleis? Minuten? Neue Zeit?', 'Such die Zahl in der Durchsage: Gleis <b>4</b> · Abfahrt <b>10:12</b> Uhr · <b>15</b> Minuten Verspätung.', 'Fragt man „Wann fährt der Zug <b>jetzt</b>?“, rechnest du: Abfahrt + Verspätung = 10:12 + 15 = <b>10:27 Uhr</b>.']) +
        achtung('Über die volle Stunde rechnen: 10:50 Uhr + 20 Minuten = <b>11:10 Uhr</b> (nicht 10:70).') +
        soTest('Lies die Durchsage. Wann fährt der Zug jetzt?', '', 'Abfahrt 10:12 Uhr, circa 15 Minuten Verspätung', '<b>10:27 Uhr</b>'),
      aufgaben: ['durchsage', 'durchsage'] },
    { t: 'Das Wetter', kurz: 'die Sonne → <b>sonnig</b> · der Regen → es <b>regnet</b> · der Wind → <b>windig</b> · der Nebel → <b>neblig</b> · die Wolke → <b>bewölkt</b> · es <b>schneit</b>',
      html: () => lead('So beschreibst du das Wetter – mit einem Nomen, einem Adjektiv oder einem Verb.') +
        schritte(['Lies den Satz bis zum Ende.', 'Steht <b>Es ist …</b> davor? → Adjektiv: sonnig, windig, neblig, bewölkt.', 'Steht nur <b>Es …</b> davor? → Verb: es regnet, es schneit. Steht <b>ein</b> davor? → Nomen: ein Gewitter.']) +
        tabelle(['Nomen', 'Adjektiv', 'Verb'], [['die Sonne', 'sonnig', 'die Sonne scheint'], ['der Regen', 'regnerisch', 'es regnet'], ['der Wind', 'windig', '–'], ['der Schnee', '–', 'es schneit'], ['der Nebel', 'neblig', '–'], ['die Wolke', 'bewölkt', '–'], ['das Gewitter', '–', 'es blitzt und donnert']]) +
        regeln(['Es sind <b>18 Grad</b> (18 °C). · Es sind <b>minus 3 Grad</b> (–3 °C).']) +
        achtung('Nach „Es ist sehr …“ kommt kein Nomen: Es ist sehr <b>windig</b>. Nicht: „Es ist sehr Wind.“') +
        soTest('Ergänze die Wetterwörter.', '', 'Alles ist weiß. Es ' + L + '.', 'Es <b>schneit</b>.'),
      aufgaben: ['wetter', 'wetter'] },
    { t: 'Die Zukunft mit werden', kurz: 'Morgen <b>wird</b> es sonnig. · Die Tage <b>werden</b> wärmer. – ich werde, du wirst, er wird, wir werden, ihr werdet, sie werden',
      html: () => lead('Mit <b>werden</b> sagst du, was <b>später</b> passiert oder wie etwas <b>wird</b>: Morgen wird es sonnig. Das hörst du oft im Wetterbericht.') +
        schritte(['Such die Person: es, die Tage, ich, du …', 'Nimm die Form aus der Tabelle.', 'Ein zweites Verb steht am Ende: Wir werden am Samstag <b>wandern</b>.']) +
        tabelle(['', 'werden', 'Beispiel'], [['ich', '<b>werde</b>', 'Ich werde bald 14.'], ['du', '<b>wirst</b>', 'Du wirst nass.'], ['er / sie / es', '<b>wird</b>', 'Morgen wird es sonnig.'], ['wir', '<b>werden</b>', 'Wir werden am Samstag wandern.'], ['ihr', '<b>werdet</b>', 'Ihr werdet staunen.'], ['sie (viele)', '<b>werden</b>', 'Die Tage werden wärmer.']]) +
        achtung('du <b>wirst</b> und er <b>wird</b> – mit <b>i</b>! Nicht: „er werdet“.') +
        soTest('Ergänze „werden“.', '', 'Morgen ' + L + ' es sonnig.', 'Morgen <b>wird</b> es sonnig.'),
      aufgaben: ['werden', 'werden'] },
  ],
  karten: {
    bahnhof: { t: 'Wörter am Bahnhof', gen: (b) => {
      const [s, r, f, alt] = zufall(BAHN), warum = '<b>' + fuell(s, r) + '</b>', con = ['Ergänze das passende Wort.'];
      if (b < 2) return W(lueckeSatz(s), r, f, warum, { consigne: con });
      return TL('Ergänze das passende Wort.', s, [r, ...(alt || [])], warum, { consigne: con });
    } },
    durchsage: { t: 'Durchsagen verstehen', gen: (b) => {
      const ziel = zufall(ZIELE), gl = ganz(1, 8), ab = ganz(6, 20) * 60 + ganz(0, 59), v = zufall([5, 10, 15, 20, 25, 30]), neu = ab + v;
      const ds = 'Achtung an Gleis ' + gl + '. Der Zug nach ' + ziel + ', Abfahrt ' + zeit(ab) + ' Uhr, hat heute circa ' + v + ' Minuten Verspätung. Wir bitten um Entschuldigung.';
      const text = textKasten('🔊 Durchsage am Bahnhof', esc(ds)), con = ['Lies die Durchsage. Beantworte die Frage.'], art = zufall(['zeit', 'zeit', 'gleis', 'min']);
      if (art === 'zeit') {
        const r = zeit(neu), [h, m] = r.split(':'), warum = 'Abfahrt ' + zeit(ab) + ' Uhr + ' + v + ' Minuten Verspätung = <b>' + r + ' Uhr</b>.';
        if (b < 2) return W('Wann fährt der Zug <b>jetzt</b> ab?', r + ' Uhr', [zeit(ab), zeit(ab - v), zeit(neu + 10), zeit(neu + 60)].map((x) => x + ' Uhr'), warum, { text, consigne: con });
        return T('Wann fährt der Zug <b>jetzt</b> ab?', [r, h + '.' + m, pad(h) + ':' + m, r + ' Uhr', 'um ' + r, h + 'h' + m], warum, { text, nach: 'Uhr', consigne: con });
      }
      if (art === 'gleis') {
        const warum = 'In der Durchsage: „Achtung an <b>Gleis ' + gl + '</b>“.';
        if (b < 2) return W('Von welchem Gleis fährt der Zug?', 'Gleis ' + gl, mischen([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== gl)).slice(0, 3).map((x) => 'Gleis ' + x), warum, { text, consigne: con });
        return T('Von welchem Gleis fährt der Zug?', String(gl), warum, { text, zahl: true, vor: 'Gleis', consigne: con });
      }
      const warum = 'In der Durchsage: „circa <b>' + v + ' Minuten</b> Verspätung“.';
      if (b < 2) return W('Wie viele Minuten Verspätung hat der Zug?', v + ' Minuten', [5, 10, 15, 20, 25, 30].filter((x) => x !== v).map((x) => x + ' Minuten'), warum, { text, consigne: con });
      return T('Wie viele Minuten Verspätung hat der Zug?', String(v), warum, { text, zahl: true, nach: 'Minuten', consigne: con });
    } },
    wetter: { t: 'Wetterwörter', gen: (b) => {
      const [s, r, f] = zufall(WETTER), warum = '<b>' + fuell(s, r) + '</b>', con = ['Ergänze die Wetterwörter.'];
      if (b < 2) return W(lueckeSatz(s), r, f, warum, { consigne: con });
      return TL('Ergänze das Wetterwort.', s, r, warum, { consigne: con });
    } },
    werden: { t: 'werden: wird, werden, wirst …', gen: (b) => {
      const [s, r, f, p] = zufall(WERDEN), warum = '<b>' + esc(p) + '</b> → <b>' + r + '</b>: ' + fuell(s, r), con = ['Ergänze „werden“.'];
      if (b === 0) return W(lueckeSatz(s), r, f, warum, { consigne: con });
      return TL('Ergänze <b>werden</b> in der richtigen Form.', s, r, warum, { consigne: con });
    } },
  },
  test: () => [['bahnhof', 1], ['bahnhof', 1], ['durchsage', 1], ['durchsage', 1], ['wetter', 1], ['wetter', 1], ['werden', 1], ['werden', 1]],
  spiel: { t: 'Bahnhof-Blitz', sy: '🚆', was: 'Gleis, Verspätung, Wetter: Tipp schnell das passende Wort.', karten: ['bahnhof', 'wetter', 'werden'] },
};

// ---------- Etappe 6: Leseverstehen ----------
const TEXTE = [
  { titel: 'Stadtführer: Vianden', text: 'Vianden liegt im Norden von Luxemburg, an der Our. Hoch über der kleinen Stadt steht ein großes Schloss. Es ist sehr alt, und heute kann man es besuchen. Mit dem Sessellift fährt man auf den Berg und hat eine tolle Aussicht. Der französische Schriftsteller Victor Hugo wohnte 1871 einige Monate in Vianden. Sein Haus ist heute ein Museum. Jedes Jahr im Oktober gibt es in Vianden einen großen Nussmarkt.',
    rf: [['Vianden liegt im Süden von Luxemburg.', false, 'Im Text: „Vianden liegt im Norden von Luxemburg“.'], ['Das Schloss steht hoch über der Stadt.', true, 'Im Text: „Hoch über der kleinen Stadt steht ein großes Schloss.“'], ['Mit dem Sessellift fährt man auf den Berg.', true, 'Im Text: „Mit dem Sessellift fährt man auf den Berg“.'], ['Victor Hugo war ein deutscher Maler.', false, 'Im Text: „Der französische Schriftsteller Victor Hugo“.'], ['Victor Hugo wohnte 1871 in Vianden.', true, 'Im Text: „Victor Hugo wohnte 1871 einige Monate in Vianden.“'], ['Der Nussmarkt ist im Mai.', false, 'Im Text: „Jedes Jahr im Oktober gibt es … einen großen Nussmarkt.“']],
    info: [['An welchem Fluss liegt Vianden?', 'An der Our.', ['An der Alzette.', 'An der Mosel.', 'An der Sauer.'], ['an der Our', 'Our', 'die Our', 'Vianden liegt an der Our']],
      ['Wer wohnte 1871 in Vianden?', 'Victor Hugo.', ['Graf Siegfried.', 'Edward Steichen.', 'Charly Gaul.'], ['Victor Hugo', 'Hugo', 'ein Schriftsteller', 'Victor Hugo wohnte dort']],
      ['Wann ist der Nussmarkt?', 'Im Oktober.', ['Im Mai.', 'Im Juli.', 'Jeden Samstag.'], ['im Oktober', 'Oktober', 'jedes Jahr im Oktober']]] },
  { titel: 'Klassenfahrt nach Echternach – von Lio', text: 'Am Dienstag fuhr unsere Klasse mit dem Bus nach Echternach. Echternach ist die älteste Stadt Luxemburgs. Sie liegt an der Sauer, direkt an der Grenze zu Deutschland. Zuerst besuchten wir die große Basilika. Dann wanderten wir drei Stunden durch das Müllerthal. Dort gibt es hohe Felsen und kleine Wasserfälle. Plötzlich begann es zu regnen. Wir liefen schnell zum Bus. Am Ende waren alle nass, aber sehr zufrieden.',
    rf: [['Die Klasse fuhr mit dem Zug nach Echternach.', false, 'Im Text: „fuhr unsere Klasse mit dem Bus nach Echternach.“'], ['Echternach liegt an der Grenze zu Deutschland.', true, 'Im Text: „direkt an der Grenze zu Deutschland.“'], ['Zuerst besuchte die Klasse die Basilika.', true, 'Im Text: „Zuerst besuchten wir die große Basilika.“'], ['Die Wanderung dauerte fünf Stunden.', false, 'Im Text: „Dann wanderten wir drei Stunden“.'], ['Im Müllerthal gibt es Felsen und Wasserfälle.', true, 'Im Text: „Dort gibt es hohe Felsen und kleine Wasserfälle.“'], ['Am Ende waren alle traurig.', false, 'Im Text: „Am Ende waren alle nass, aber sehr zufrieden.“']],
    info: [['Wie fuhr die Klasse nach Echternach?', 'Mit dem Bus.', ['Mit dem Zug.', 'Mit dem Fahrrad.', 'Mit dem Auto.'], ['mit dem Bus', 'Bus', 'Sie fuhren mit dem Bus', 'mit dem Bus gefahren']],
      ['Was besuchte die Klasse zuerst?', 'Die Basilika.', ['Das Schloss.', 'Das Museum.', 'Den Markt.'], ['die Basilika', 'Basilika', 'eine Basilika', 'die große Basilika']],
      ['Was passierte plötzlich?', 'Es begann zu regnen.', ['Der Bus kam zu spät.', 'Die Sonne kam heraus.', 'Lio verlor seine Jacke.'], ['Es begann zu regnen', 'Es regnete', 'Regen', 'Es hat geregnet', 'Es fing an zu regnen']]] },
  { titel: 'Lexikon: Edward Steichen (1879–1973)', text: 'Edward Steichen kam 1879 in Bivange in Luxemburg zur Welt. Als kleines Kind zog er mit seiner Familie in die USA. Dort wurde er einer der bekanntesten Fotografen der Welt. Er machte zum Beispiel Fotos von berühmten Menschen. 1955 zeigte er in New York die große Ausstellung „The Family of Man“. Sie hatte über 500 Fotos von Menschen aus vielen Ländern. Heute sieht man die Ausstellung im Schloss von Clerf. Steichen starb 1973.',
    rf: [['Steichen wurde in Luxemburg geboren.', true, 'Im Text: „kam 1879 in Bivange in Luxemburg zur Welt.“ – zur Welt kommen = geboren werden.'], ['Als Kind zog er nach Frankreich.', false, 'Im Text: „zog er mit seiner Familie in die USA.“'], ['In den USA wurde er Fotograf.', true, 'Im Text: „Dort wurde er einer der bekanntesten Fotografen der Welt.“'], ['„The Family of Man“ hatte nur 50 Fotos.', false, 'Im Text: „Sie hatte über 500 Fotos“.'], ['Die Ausstellung ist heute im Schloss von Clerf.', true, 'Im Text: „Heute sieht man die Ausstellung im Schloss von Clerf.“'], ['Steichen starb 1955.', false, 'Im Text: „Steichen starb 1973.“ 1955 war die Ausstellung.']],
    info: [['Wo wurde Steichen geboren?', 'In Bivange.', ['In New York.', 'In Clerf.', 'In Paris.'], ['in Bivange', 'Bivange', 'in Bivange in Luxemburg', 'in Luxemburg']],
      ['Was war Steichens Beruf?', 'Fotograf.', ['Maler.', 'Radrennfahrer.', 'Professor.'], ['Fotograf', 'Er war Fotograf', 'Er war ein Fotograf']],
      ['Wo sieht man die Ausstellung heute?', 'Im Schloss von Clerf.', ['In New York.', 'In Bivange.', 'Im Palast in Luxemburg.'], ['im Schloss von Clerf', 'in Clerf', 'Clerf', 'im Schloss Clerf', 'Schloss Clerf']]] },
  { titel: 'Eine Sage aus Luxemburg: Melusina', text: 'Vor über tausend Jahren lebte hier ein Graf. Er hieß Siegfried. Im Jahr 963 bekam er einen großen Felsen und baute dort eine Burg. So fing die Stadt Luxemburg an. Siegfried heiratete die schöne Melusina. Sie hatte nur eine Bitte: Jeden Samstag wollte sie allein sein. Viele Jahre hielt Siegfried sein Versprechen. Aber eines Samstags schaute er durch das Schlüsselloch. Er sah: Melusina hatte einen Fischschwanz! Sie schrie laut und verschwand im Felsen.',
    rf: [['Siegfried baute eine Burg auf einem Felsen.', true, 'Im Text: „bekam er einen großen Felsen und baute dort eine Burg.“'], ['Melusina wollte jeden Sonntag allein sein.', false, 'Im Text: „Jeden Samstag wollte sie allein sein.“'], ['Siegfried hielt sein Versprechen nie.', false, 'Im Text: „Viele Jahre hielt Siegfried sein Versprechen.“'], ['Siegfried schaute durch das Schlüsselloch.', true, 'Im Text: „schaute er durch das Schlüsselloch.“'], ['Melusina hatte einen Fischschwanz.', true, 'Im Text: „Melusina hatte einen Fischschwanz!“'], ['Am Ende blieb Melusina bei Siegfried.', false, 'Im Text: „Sie schrie laut und verschwand im Felsen.“']],
    info: [['Wann bekam Siegfried den Felsen?', 'Im Jahr 963.', ['Im Jahr 1963.', 'Im Jahr 1284.', 'Im Jahr 1994.'], ['963', 'im Jahr 963', '963 bekam er den Felsen']],
      ['Was wollte Melusina jeden Samstag?', 'Allein sein.', ['Einen Ausflug machen.', 'Auf den Markt gehen.', 'Siegfried sehen.'], ['allein sein', 'Sie wollte allein sein', 'allein']],
      ['Was machte Melusina am Ende?', 'Sie verschwand im Felsen.', ['Sie blieb bei Siegfried.', 'Sie baute eine Burg.', 'Sie ging nach Hameln.'], ['Sie verschwand im Felsen', 'Sie verschwand', 'verschwinden', 'Sie ist im Felsen verschwunden', 'Sie schrie und verschwand']]] },
  { titel: 'Nachricht von Noah · 9:58', text: 'Hallo Opa! Ich bin schon am Bahnhof. Unser Zug nach Trier hat heute 20 Minuten Verspätung. Er fährt erst um 10:32 Uhr, von Gleis 3. Wir müssen nicht umsteigen, der Zug fährt direkt. Für Trier brauchen wir Fahrkarten, weil Trier in Deutschland liegt. Ich kaufe sie jetzt am Automaten. Wartest du am Eingang auf mich? Bis gleich, Noah',
    rf: [['Der Zug hat 20 Minuten Verspätung.', true, 'Im Text: „hat heute 20 Minuten Verspätung.“'], ['Der Zug fährt von Gleis 4.', false, 'Im Text: „von Gleis 3“.'], ['Noah und Opa müssen in Koblenz umsteigen.', false, 'Im Text: „Wir müssen nicht umsteigen, der Zug fährt direkt.“'], ['Für Trier brauchen sie Fahrkarten.', true, 'Im Text: „Für Trier brauchen wir Fahrkarten“.'], ['Noah kauft die Fahrkarten am Schalter.', false, 'Im Text: „Ich kaufe sie jetzt am Automaten.“'], ['Opa soll am Eingang warten.', true, 'Im Text: „Wartest du am Eingang auf mich?“']],
    info: [['Wann fährt der Zug jetzt?', 'Um 10:32 Uhr.', ['Um 10:12 Uhr.', 'Um 10:20 Uhr.', 'Um 11:32 Uhr.'], ['um 10:32 Uhr', '10:32', '10:32 Uhr', 'um 10:32', '10.32']],
      ['Warum brauchen sie Fahrkarten?', 'Weil Trier in Deutschland liegt.', ['Weil der Zug Verspätung hat.', 'Weil sie erste Klasse fahren.', 'Weil Opa mitkommt.'], ['Weil Trier in Deutschland liegt', 'Trier liegt in Deutschland', 'Deutschland', 'weil es in Deutschland ist']],
      ['Wo kauft Noah die Fahrkarten?', 'Am Automaten.', ['Am Schalter.', 'Im Zug.', 'In einer App.'], ['am Automaten', 'Automat', 'Automaten', 'beim Automaten']]] },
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
      html: () => lead('Im Test liest du einen kurzen Text. Du musst <b>nicht jedes Wort</b> verstehen. Wichtig ist nur die Stelle, die zur Frage passt.') +
        schritte(['Lies zuerst die <b>Frage</b> oder den Satz.', 'Such im Text das <b>Schlüsselwort</b>. Das ist das wichtigste Wort der Frage: ein Name, ein Ort, eine Zahl, ein Jahr.', 'Lies den Satz im Text <b>genau</b> und vergleiche.']) +
        kasten(TEXTE[0]) +
        achtung('Nicht raten! Die Antwort steht immer im Text.') +
        soTest('Lies den Text. Richtig oder falsch?', '', '„Vianden liegt im Süden von Luxemburg.“', '<b>falsch</b> – im Text steht: im <b>Norden</b>.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Richtig oder falsch: auf Details achten', kurz: 'Achte auf <b>Zahlen, Orte, Namen</b> und auf <b>nie / nicht / kein</b>.',
      html: () => lead('Falsche Sätze sehen fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders.') +
        schritte(['Such die passende Stelle im Text.', 'Vergleiche genau: <b>Zahlen, Orte, Namen</b> und <b>nie / nicht / kein</b>.', 'Stimmt <b>alles</b>? → richtig. Ist ein Teil anders? → falsch.']) +
        regeln(['Text: „Jedes Jahr im <b>Oktober</b>“ – Satz: „Der Nussmarkt ist im <b>Mai</b>.“ → falsch', 'Text: „<b>Viele Jahre</b> hielt Siegfried sein Versprechen.“ – Satz: „Er hielt es <b>nie</b>.“ → falsch']) +
        achtung('In Biografien und Sagen stehen die Verben im Präteritum: <b>zog</b> = ist gezogen, <b>starb</b> = ist gestorben, <b>hielt</b> = hat gehalten. „kam zur Welt“ = wurde geboren.') +
        soTest('Lies den Text. Richtig oder falsch?', '', '„Victor Hugo wohnte 1871 in Vianden.“', '<b>richtig</b> – im Text steht: Victor Hugo wohnte 1871 einige Monate in Vianden.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Wo?</b> → Ort · <b>Wann?</b> → Zeit · <b>Wer?</b> → Person · <b>Warum?</b> → Grund (weil …). Antworte kurz.',
      html: () => lead('Das <b>Fragewort</b> sagt dir, was du im Text suchst: <b>Wo?</b> → einen Ort. <b>Wann?</b> → eine Zeit. <b>Wer?</b> → eine Person. <b>Warum?</b> → einen Grund.') +
        schritte(['Lies das Fragewort: Was suchst du?', 'Such das Schlüsselwort im Text.', 'Schreib eine <b>kurze</b> Antwort. Ein paar Wörter reichen.']) +
        regeln(['Wo wurde Steichen geboren? – <b>In Bivange.</b>', 'Wann ist der Nussmarkt? – <b>Im Oktober.</b>']) +
        achtung('Bei <b>Warum?</b> antwortest du mit <b>weil</b> – das Verb steht am Ende: Weil Trier in Deutschland <b>liegt</b>.') +
        soTest('Lies den Text. Beantworte die Fragen.', '', 'Warum brauchen sie Fahrkarten?', '<b>Weil Trier in Deutschland liegt.</b>'),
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

// ---------- Etappe 7: Mein Text – eine Stadtführung ----------
const E7 = {
  id: 'text', t: 'Mein Text: Eine Stadtführung', sy: '✍️', farbe: '#2fd3a0', ex: 'Teil 7', punkte: 8,
  imTest: [['Du machst eine Stadtführung durch Luxemburg (oder durch deinen Ort). Schreib acht ganze Sätze: Start, früher, zwei Orte mit Relativsatz, Geschichte im Präteritum, Weg, Meinung mit „dass“, Tipp mit „weil“.']],
  regeln: [{ t: 'So schreibst du eine Stadtführung', kurz: '',
    html: () => lead('Im Test führst du eine Gruppe durch eine Stadt. Hier baust du deinen Text <b>einmal</b> – dann lernst du ihn, bis er sitzt.') +
      textKasten('Beispiel: Lina führt durch Luxemburg-Stadt', 'Herzlich willkommen! Wir stehen hier auf dem Wilhelmsplatz. Früher war die Stadt eine starke Festung. Das ist der Palast, der sehr alt ist. Hier seht ihr die Kasematten, die tief im Felsen liegen. Vor über tausend Jahren baute Graf Siegfried hier eine Burg. Jetzt gehen wir zum Panorama-Aufzug. Ich finde, dass die Aussicht super ist. Mein Tipp: Nehmt eine Jacke mit, weil es in den Gängen kühl ist.') +
      schritte(['Lies die Frage und nimm den Satzanfang.', 'Ergänze mit deinen Wörtern.', '<b>Relativsatz</b>: Komma, dann der / die / das – das Verb steht am Ende (der Palast, der sehr alt <b>ist</b>). Die Geschichte erzählst du im Präteritum: war, gab, baute.', 'Nach <b>dass</b> und <b>weil</b> steht das Verb am Ende. Davor steht ein Komma.']) +
      achtung('Du darfst auch deinen eigenen Ort beschreiben (Schule, Dorf, Lieblingsort). Nimm nur Fakten, die du sicher weißt.') }],
  schreiben: {
    consigne: ['Mach eine kurze Stadtführung. Schreib einen ganzen Satz.'],
    merken: ['Wir stehen hier … · Früher war … · Das ist der / die / das …, der / die / das … (Verb am Ende)', 'Vor über tausend Jahren baute … · Jetzt gehen wir zu … · Ich finde, dass … · Mein Tipp: …, weil …', 'Präteritum für die Geschichte. Komma vor der / die / das, dass und weil.'],
    felder: [
      { id: 'start', frage: 'Wo beginnt deine Führung?', vor: 'Herzlich willkommen! Wir stehen hier', beispiele: ['auf dem Wilhelmsplatz', 'vor dem Palast', 'am Bahnhof', 'in der Altstadt'], muss: 'steh|sind|willkommen|hier' },
      { id: 'frueher', frage: 'Was war hier früher? (Präteritum)', vor: 'Früher', beispiele: ['war die Stadt eine starke Festung', 'gab es hier einen Markt', 'lebten hier viele Soldaten'], muss: 'war|waren|gab|lebte|stand|hatte' },
      { id: 'ort1', frage: 'Welchen Ort zeigst du? Erkläre ihn mit einem Relativsatz.', vor: 'Das ist', beispiele: ['der Palast, der sehr alt ist', 'die Altstadt, die Weltkulturerbe ist', 'das Viertel Grund, das unten im Tal liegt'], muss: ',\\s*(der|die|das)\\b' },
      { id: 'ort2', frage: 'Zeig einen zweiten Ort. Erkläre ihn auch mit einem Relativsatz.', vor: 'Hier seht ihr', beispiele: ['die Kasematten, die tief im Felsen liegen', 'den Panorama-Aufzug, der gratis ist', 'das Café, das sehr gemütlich ist'], muss: ',\\s*(der|die|das)\\b' },
      { id: 'geschichte', frage: 'Erzähl etwas aus der Geschichte oder aus einer Sage. (Präteritum)', vor: 'Vor über tausend Jahren', beispiele: ['baute Graf Siegfried hier eine Burg', 'lebte hier ein Graf mit dem Namen Siegfried', 'kam Graf Siegfried auf diesen Felsen'], muss: 'baute|lebte|kam|war|gab|bekam|wohnte|hatte|wurde|ging' },
      { id: 'weg', frage: 'Wohin geht ihr jetzt?', vor: 'Jetzt gehen wir', beispiele: ['zum Palast', 'zu den Kasematten', 'zum Panorama-Aufzug', 'in den Grund'], muss: 'gehen|fahren|laufen|kommen' },
      { id: 'meinung', frage: 'Was denkst du über den Ort? (mit „dass“)', vor: 'Ich finde, dass', beispiele: ['die Aussicht super ist', 'die Altstadt sehr schön ist', 'man die Kasematten sehen muss'], muss: 'dass' },
      { id: 'tipp', frage: 'Welchen Tipp gibst du der Gruppe? (mit „weil“)', vor: 'Mein Tipp:', beispiele: ['Nehmt eine Jacke mit, weil es in den Gängen kühl ist', 'Fahrt mit dem Bus, weil er gratis ist', 'Kommt am Samstag, weil dann Markt ist'], muss: 'weil|tipp' },
    ],
  },
};

export default {
  code: 'TEST-DE5', fach: 'de', nr: 5, titel: 'Luxemburg entdecken', thema: 'Präteritum, Relativsätze, dass und weil, Pronomen und Akkusativ, Bahn und Wetter, Stadtführung', a1: '#c0553a', a2: '#f2a488', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6, E7],
  fragen: ['Welche Verben im Präteritum kannst du jetzt sicher?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Rucksack „Stadtführung“', { art: 'ruecken', sy: '🗺', wert: 'rucksack', farbe: '#c0553a' }],
};
