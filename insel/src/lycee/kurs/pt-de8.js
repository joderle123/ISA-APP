// Prüfungs-Training Deutsch · Modul 8 „Konsum, Umwelt und Klima“ (Inhalte: Modulheft tools/hefte/inhalt/deutsch-m8.mjs, ALLUX B1:
// Konsumverhalten, Umweltschutz im Alltag, Klimaveränderungen, Energieressourcen)
// 7 Etappen = 7 Teile des Tests, zusammen 60 Punkte. Stufe 0 = antippen, Stufe 1 = Kacheln oder antippen, ab Stufe 2 = selbst schreiben.
// Personen, Zahlen in Diagrammen und Texte: ausgedacht.
import { esc, zufall, mischen, ganz, wahlAus, lead, achtung, trick, regeln, soTest, tabelle, textKasten } from './pruefung-hilfe.js';

const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [].concat(loesung).map(String), warum, ...x });
const K = (frage, kacheln, loesungen, warum, x = {}) => ({ typ: 'kacheln', frage, kacheln: mischen(kacheln), folge: kacheln, loesungen: [].concat(loesungen), warum, ...x });
// Kacheln mit einer falschen Extra-Kachel (z. B. wurde/wurden)
const KX = (frage, folge, extra, warum, x = {}) => ({ typ: 'kacheln', frage, kacheln: mischen(folge.concat(extra)), folge, loesungen: [folge.join(' ')], warum, ...x });
const L = '<span class="pf-luecke">___</span>';
const lueckeSatz = (s) => esc(s).replace('___', L);
const teile = (s) => { const i = s.indexOf('___'); return { vor: s.slice(0, i).trim(), nach: s.slice(i + 3).trim() }; };
// Lückensatz zum Schreiben: Die Frage ist nur der Hinweis, der Satz steht um das Eingabefeld herum
const TL = (hinweis, satz, r, warum, x = {}) => T(hinweis, r, warum, { ...teile(satz), breit: true, ...x });
const gross = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const PERS = { ich: 'ich', du: 'du', er: 'er / sie / man', sie: 'er / sie / man', es: 'es', wir: 'wir', ihr: 'ihr', viele: 'sie (viele)' };

// ---------- Etappe 1: Konjunktiv II – würde, hätte, wäre, könnte ----------
const WUERDE = { ich: 'würde', du: 'würdest', er: 'würde', sie: 'würde', wir: 'würden', ihr: 'würdet', viele: 'würden' };
const W_FALSCH = { 'würde': 'würden', 'würden': 'würde', 'würdest': 'würdet', 'würdet': 'würdest' };
const W_S = [['Ich', 'ich', 'lieber zwei Tage warten'], ['Du', 'du', 'das alte Handy reparieren lassen'], ['Tomek', 'er', 'sofort das neue Handy kaufen'], ['Sara', 'sie', 'lieber warten'],
  ['Wir', 'wir', 'den alten Akku tauschen'], ['Ihr', 'ihr', 'auf dem Flohmarkt einkaufen'], ['Malik und Jana', 'viele', 'mehr gebraucht kaufen'], ['Man', 'er', 'so Geld und Müll sparen'],
  ['Jana', 'sie', 'den Rest sparen'], ['Du', 'du', 'nie ein Handy nur wegen der Marke kaufen'], ['Wir', 'wir', 'öfter mit dem Rad fahren'], ['Ihr', 'ihr', 'die Heizung ein Grad niedriger stellen']];
const WIRK = [['Ich kaufe ein neues Handy.', ['Ich', 'würde', 'ein neues Handy', 'kaufen']], ['Wir sparen das Geld.', ['Wir', 'würden', 'das Geld', 'sparen']], ['Sara wartet zwei Tage.', ['Sara', 'würde', 'zwei Tage', 'warten']],
  ['Du reparierst die Lampe.', ['Du', 'würdest', 'die Lampe', 'reparieren']], ['Ihr kauft auf dem Flohmarkt ein.', ['Ihr', 'würdet', 'auf dem Flohmarkt', 'einkaufen']], ['Malik bestellt weniger online.', ['Malik', 'würde', 'weniger online', 'bestellen']],
  ['Jana kauft gute Wanderschuhe.', ['Jana', 'würde', 'gute Wanderschuhe', 'kaufen']], ['Ich stelle die Heizung niedriger.', ['Ich', 'würde', 'die Heizung niedriger', 'stellen']], ['Wir fahren mit dem Bus.', ['Wir', 'würden', 'mit dem Bus', 'fahren']],
  ['Du duschst kürzer.', ['Du', 'würdest', 'kürzer', 'duschen']], ['Lina und Ben tauschen den Akku.', ['Lina und Ben', 'würden', 'den Akku', 'tauschen']]];
// [Satz, richtig, falsche, Erklärung, auch richtig (nur beim Schreiben)]
const KONJ = [
  ['Wenn ich einen Gutschein ___, würde ich Schuhe kaufen.', 'hätte', ['wäre', 'würde', 'hätten'], 'haben → ich hätte'],
  ['Wenn mein Handy kaputt ___, würde ich es reparieren lassen.', 'wäre', ['hätte', 'würde', 'wären'], 'kaputt sein → es wäre kaputt'],
  ['Es ___ gut, wenn wir einen Trinkbrunnen hätten.', 'wäre', ['hätte', 'würde', 'wären'], 'gut sein → es wäre gut'],
  ['Mit echten Zahlen ___ wir überzeugender.', 'wären', ['hätten', 'würden', 'wäre'], 'überzeugend sein → wir wären'],
  ['Wenn wir mehr Geld ___, würden wir einen Brunnen kaufen.', 'hätten', ['wären', 'würden', 'hätte'], 'haben → wir hätten'],
  ['Ich ___ gern mein Geld zurück.', 'hätte', ['wäre', 'würde', 'hätten'], 'Ich hätte gern … = ein höflicher Wunsch'],
  ['___ Ihnen das zu teuer?', 'Wäre', ['Hätte', 'Würde', 'Wären'], 'zu teuer sein → Wäre das …? (das = eine Sache)'],
  ['Wenn ich du ___, würde ich zwei Tage warten.', 'wäre', ['wärst', 'hätte', 'würde'], 'Das Verb passt zu ich: wenn ich du wäre'],
  ['___ Sie mir bitte einen Prospekt schicken?', 'Könnten', ['Hätten', 'Wären', 'Könntest'], 'können → Könnten Sie …? (höfliche Bitte)', ['Würden']],
  ['Wir ___ die Flaschen eine Woche lang zählen.', 'könnten', ['hätten', 'wären', 'könntet'], 'können → wir könnten (ein Vorschlag)', ['würden']],
  ['Wenn es heute nicht so heiß ___, würden wir Fußball spielen.', 'wäre', ['hätte', 'würde', 'wären'], 'heiß sein → es wäre heiß'],
  ['Ich ___ dir gern helfen, aber ich habe keine Zeit.', 'würde', ['wäre', 'hätte', 'würdest'], 'würde + helfen (Infinitiv am Ende)', ['könnte']],
  ['Du ___ dein altes Handy noch lange benutzen.', 'könntest', ['hättest', 'wärst', 'könnte'], 'können → du könntest (ein Vorschlag)', ['würdest']],
];
const WENN = [['Wenn ich einen Gutschein hätte,', 'ich', 'würde', 'Wanderschuhe', 'kaufen'], ['Wenn mein Handy kaputt wäre,', 'ich', 'würde', 'es zuerst', 'reparieren'],
  ['Wenn wir mehr Zeit hätten,', 'wir', 'würden', 'öfter mit dem Rad', 'fahren'], ['Wenn ich du wäre,', 'ich', 'würde', 'zwei Tage', 'warten'],
  ['Wenn wir einen Schulgarten hätten,', 'wir', 'würden', 'Gemüse', 'pflanzen'], ['Wenn Tomek mehr Geld hätte,', 'er', 'würde', 'sofort das neue Handy', 'kaufen'],
  ['Wenn die Heizung ein Grad niedriger wäre,', 'ich', 'würde', 'einen Pullover', 'anziehen'], ['Wenn ihr einen Trinkbrunnen hättet,', 'ihr', 'würdet', 'weniger Plastikflaschen', 'kaufen']];
const HOEF = [
  ['Deine Kopfhörer sind kaputt. Du möchtest neue.', 'Könnten Sie die Kopfhörer bitte umtauschen?', ['Tauschen Sie das sofort um!', 'Ich will sofort neue Kopfhörer!', 'Die Kopfhörer sind Schrott!']],
  ['Du möchtest dein Geld zurück.', 'Ich hätte gern mein Geld zurück.', ['Ich will mein Geld, sofort!', 'Geben Sie mir mein Geld!', 'Geld zurück!']],
  ['Du möchtest einen Prospekt.', 'Könnten Sie mir bitte einen Prospekt schicken?', ['Schicken Sie mir einen Prospekt!', 'Ich will einen Prospekt.', 'Prospekt schicken, aber schnell!']],
  ['Die Reparatur dauert dir zu lange.', 'Gibt es vielleicht eine schnellere Lösung?', ['Das dauert viel zu lange!', 'Machen Sie schneller!', 'Das ist unmöglich!']],
  ['Die Lampe ist kaputt angekommen.', 'Würden Sie mir bitte eine neue Lampe schicken?', ['Schicken Sie sofort eine neue Lampe!', 'Ich will eine neue Lampe!', 'Ihre Lampen sind Schrott!']],
  ['Du möchtest wissen, ob das Angebot auch online gilt.', 'Ich möchte gern wissen, ob das Angebot auch online gilt.', ['Gilt das jetzt online oder nicht?!', 'Sagen Sie mir sofort, ob das online gilt!', 'Ich möchte gern wissen, gilt das Angebot auch online.']],
  ['Du möchtest wissen, was der Kurs kostet.', 'Könnten Sie mir sagen, was der Kurs kostet?', ['Was kostet das, sagen Sie schon!', 'Ich will den Preis wissen!', 'Könnten Sie mir sagen, was kostet der Kurs?']],
];
// [Befehl, Pronomen, Objekt, Infinitiv] → „Könnten Sie … ?“
const BITTE = [['Tauschen Sie die Kopfhörer um!', '', 'die Kopfhörer', 'umtauschen'], ['Schicken Sie mir einen Prospekt!', 'mir', 'einen Prospekt', 'schicken'], ['Reparieren Sie das Handy!', '', 'das Handy', 'reparieren'],
  ['Geben Sie mir mein Geld zurück!', 'mir', 'mein Geld', 'zurückgeben'], ['Schicken Sie mir eine neue Lampe!', 'mir', 'eine neue Lampe', 'schicken'], ['Erklären Sie mir das Angebot!', 'mir', 'das Angebot', 'erklären']];
const bitteVarianten = ([, p, o, i]) => (p ? [p + ' bitte ' + o + ' ' + i, 'bitte ' + p + ' ' + o + ' ' + i, p + ' ' + o + ' bitte ' + i, p + ' ' + o + ' ' + i] : ['bitte ' + o + ' ' + i, o + ' bitte ' + i, o + ' ' + i]);
const E1 = {
  id: 'konj', t: 'würde, hätte, wäre', sy: '💭', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 10,
  imTest: [['Ergänze die richtige Form von „würde“.'], ['Schreib die Sätze mit „würde“.'], ['Ergänze: hätte, wäre, könnte oder würde.'], ['Sag es höflicher.']],
  regeln: [
    { t: '„würde“ – alle Formen', kurz: 'ich <b>würde</b> · du <b>würdest</b> · er/sie <b>würde</b> · wir <b>würden</b> · ihr <b>würdet</b> · sie <b>würden</b>',
      html: () => lead('Mit <b>würde</b> sagst du, was du in einer <b>Vorstellung</b> tun würdest – nicht, was wirklich passiert. Das heißt <b>Konjunktiv II</b>.') +
        tabelle(['', 'würde'], [['ich', '<b>würde</b>'], ['du', 'würde<b>st</b>'], ['er / sie / es / man', '<b>würde</b>'], ['wir', 'würde<b>n</b>'], ['ihr', 'würde<b>t</b>'], ['sie (viele) / Sie', 'würde<b>n</b>']]) +
        trick('ich und er/sie haben die <b>gleiche</b> Form: ich würde, er würde – ohne Endung.') +
        soTest('Ergänze die richtige Form von „würde“.', '', 'Was ' + L + ' du mit dem Gutschein machen?', 'Was <b>würdest</b> du mit dem Gutschein machen?'),
      aufgaben: ['wuerdeForm', 'wuerdeForm', 'wuerdeForm'] },
    { t: 'Wirklichkeit und Vorstellung', kurz: '<b>würde</b> auf Position 2, der <b>Infinitiv am Ende</b>: Ich <b>würde</b> lieber <b>warten</b>.',
      html: () => lead('So machst du aus einem normalen Satz eine Vorstellung: <b>würde</b> kommt auf Position 2, das Verb wird zum <b>Infinitiv</b> und geht ans Ende.') +
        tabelle(['Wirklichkeit', 'Vorstellung (Konjunktiv II)'], [['Ich <b>kaufe</b> ein neues Handy.', 'Ich <b>würde</b> ein neues Handy <b>kaufen</b>.'], ['Wir <b>sparen</b> das Geld.', 'Wir <b>würden</b> das Geld <b>sparen</b>.'], ['Sara <b>wartet</b> zwei Tage.', 'Sara <b>würde</b> zwei Tage <b>warten</b>.'], ['Ihr <b>kauft</b> auf dem Flohmarkt <b>ein</b>.', 'Ihr <b>würdet</b> auf dem Flohmarkt <b>einkaufen</b>.']]) +
        achtung('Das Verb am Ende hat <b>keine</b> Endung: Ich würde das Handy kauf<b>en</b> (nicht: kaufe). Trennbare Verben stehen am Ende wieder zusammen: <b>einkaufen</b>.') +
        soTest('Schreib die Sätze mit „würde“.', '', 'Wir sparen das Geld.', 'Wir <b>würden</b> das Geld <b>sparen</b>.'),
      aufgaben: ['wuerdeSatz', 'wuerdeSatz'] },
    { t: 'hätte, wäre, könnte – und „wenn“', kurz: 'haben → <b>hätte</b> · sein → <b>wäre</b> · können → <b>könnte</b>. <b>Wenn</b> ich Zeit <b>hätte</b>, <b>würde</b> ich helfen.',
      html: () => lead('Bei <b>haben</b>, <b>sein</b> und <b>können</b> nimmst du meistens eine eigene Form statt „würde“.') +
        tabelle(['', 'haben', 'sein', 'können'], [['ich', '<b>hätte</b>', '<b>wäre</b>', '<b>könnte</b>'], ['du', 'hättest', 'wärst', 'könntest'], ['er / sie / es', '<b>hätte</b>', '<b>wäre</b>', '<b>könnte</b>'], ['wir', 'hätten', 'wären', 'könnten'], ['ihr', 'hättet', 'wärt', 'könntet'], ['sie (viele) / Sie', 'hätten', 'wären', 'könnten']]) +
        regeln(['<b>Wenn</b> ich einen Gutschein <b>hätte</b>, <b>würde</b> ich Wanderschuhe <b>kaufen</b>.', '<b>Wenn</b> mein Handy kaputt <b>wäre</b>, <b>würde</b> ich es reparieren lassen.', 'Nach dem Komma kommt <b>sofort das Verb</b>: …, <b>würde ich</b> …', 'Vorschlag: Wir <b>könnten</b> die Flaschen zählen. · Es <b>wäre</b> gut, wenn …']) +
        achtung('<b>Wenn ich du wäre</b> – nicht „wenn ich du wärst“. Das Verb passt immer zu <b>ich</b>.') +
        soTest('Ergänze: hätte, wäre, könnte oder würde.', '', 'Wenn ich einen Gutschein ' + L + ', würde ich Schuhe kaufen.', 'Wenn ich einen Gutschein <b>hätte</b>, …'),
      aufgaben: ['haetteWaere', 'wennSatz', 'haetteWaere'] },
    { t: 'Höflich bitten und fragen', kurz: '<b>Könnten Sie</b> das bitte umtauschen? · <b>Würden Sie</b> mir helfen? · Ich <b>hätte</b> gern mein Geld zurück.',
      html: () => lead('Bei einer Reklamation oder einer Anfrage bleibst du <b>höflich</b>. Der Konjunktiv II macht Bitten freundlicher.') +
        tabelle(['unhöflich', 'höflich'], [['Tauschen Sie das um!', '<b>Könnten Sie</b> das bitte <b>umtauschen</b>?'], ['Ich will mein Geld!', 'Ich <b>hätte</b> gern mein Geld zurück.'], ['Schicken Sie mir einen Prospekt!', '<b>Würden Sie</b> mir bitte einen Prospekt <b>schicken</b>?'], ['Das dauert viel zu lange!', 'Gibt es vielleicht eine schnellere Lösung?']]) +
        trick('Die Formel: <b>Könnten Sie</b> + (bitte) + … + <b>Infinitiv am Ende</b> + ?') +
        achtung('Indirekte Frage: Ich möchte gern wissen, <b>ob</b> das Angebot online <b>gilt</b>. Das Verb steht am Ende.') +
        soTest('Sag es höflicher.', '', 'Tauschen Sie die Kopfhörer um!', '<b>Könnten Sie</b> die Kopfhörer bitte <b>umtauschen</b>?'),
      aufgaben: ['hoeflich', 'hoeflich'] },
  ],
  karten: {
    wuerdeForm: { t: 'Formen von würde', gen: (b) => {
      const [S, p, rest] = zufall(W_S), r = WUERDE[p], satz = S + ' ___ ' + rest + '.';
      const warum = '<b>' + PERS[p] + '</b> → <b>' + r + '</b>: ' + S + ' ' + r + ' ' + esc(rest) + '.';
      if (b === 0) return W(lueckeSatz(satz), r, ['würde', 'würdest', 'würden', 'würdet', 'würdst'], warum, { consigne: ['Ergänze die richtige Form von „würde“.'] });
      return TL('Ergänze die richtige Form von <b>würde</b>.', satz, r, warum, { consigne: ['Ergänze die richtige Form von „würde“.'] });
    } },
    wuerdeSatz: { t: 'Sätze mit würde', gen: (b) => {
      const [real, k] = zufall(WIRK), [S, w, o, inf] = k, r = k.join(' ') + '.';
      const warum = '<b>' + w + '</b> auf Position 2, der Infinitiv <b>' + inf + '</b> am Ende: <b>' + esc(r) + '</b>';
      if (b === 0) return W('Wie heißt der Satz mit <b>würde</b>?<br>' + esc(real), r, [[S, w, inf, o].join(' ') + '.', [S, W_FALSCH[w], o, inf].join(' ') + '.', [S, w, o, inf.replace(/en$/, 'e')].join(' ') + '.'], warum);
      if (b === 1) return K('Schreib mit <b>würde</b>: ' + esc(real) + '<br><small>Der Satz beginnt mit „' + S + '“.</small>', k, [k.join(' ')], warum, { consigne: ['Schreib die Sätze mit „würde“.'] });
      return T('Schreib mit <b>würde</b>: ' + esc(real), r, warum, { breit: true, consigne: ['Schreib die Sätze mit „würde“.'] });
    } },
    haetteWaere: { t: 'hätte, wäre, könnte, würde', gen: (b) => {
      const [s, r, f, why, auch] = zufall(KONJ), warum = esc(why) + ' → <b>' + esc(s.replace('___', r)) + '</b>';
      if (b === 0) return W(lueckeSatz(s), r, f, warum, { consigne: ['Ergänze: hätte, wäre, könnte oder würde.'] });
      return TL('Ergänze: <b>hätte, wäre, könnte</b> oder <b>würde</b> (in der richtigen Form).', s, [r].concat(auch || []), warum, { consigne: ['Ergänze: hätte, wäre, könnte oder würde.'] });
    } },
    wennSatz: { t: 'Wenn …, würde …', gen: (b) => {
      const [wenn, p, w, o, inf] = zufall(WENN), teil = [w, p, o, inf].join(' '), r = teil + '.';
      const warum = 'Nach dem wenn-Satz steht sofort das Verb: <b>' + esc(wenn) + ' ' + esc(r) + '</b>';
      if (b === 0) return W('Wie geht der Satz weiter?<br><b>' + esc(wenn) + ' …</b>', r, [[p, w, o, inf].join(' ') + '.', [w, p, inf, o].join(' ') + '.', [W_FALSCH[w], p, o, inf].join(' ') + '.'], warum);
      if (b === 1) return K('Bau den Satz zu Ende:<br><b>' + esc(wenn) + ' …</b>', [w, p, o, inf], [teil], warum, { consigne: ['Bilde Sätze mit wenn … würde.'] });
      return TL('Schreib den Satz zu Ende. Benutze: <b>' + p + ' · ' + esc(o) + ' · ' + inf + '</b>', wenn + ' ___.', teil, warum, { consigne: ['Bilde Sätze mit wenn … würde.'] });
    } },
    hoeflich: { t: 'Höflich bitten', gen: (b) => {
      if (b < 2) { const [sit, r, f] = zufall(HOEF); return W('<b>' + esc(sit) + '</b><br>Was sagst du <b>höflich</b>?', r, f, 'Höflich mit Konjunktiv II oder einer freundlichen Frage: <b>' + esc(r) + '</b>'); }
      const x = zufall(BITTE), v = bitteVarianten(x), warum = 'Könnten Sie + … + Infinitiv am Ende: <b>Könnten Sie ' + esc(v[0]) + '?</b>';
      return T('Sag es höflich mit <b>Könnten Sie …?</b><br>' + esc(x[0]), v, warum, { vor: 'Könnten Sie', nach: '?', breit: true, consigne: ['Sag es höflicher.'] });
    } },
  },
  test: () => [['wuerdeForm', 1], ['wuerdeForm', 1], ['wuerdeForm', 1], ['wuerdeSatz', 2], ['wuerdeSatz', 1], ['haetteWaere', 1], ['haetteWaere', 1], ['wennSatz', 1], ['hoeflich', 1]],
  spiel: { t: 'Würde-Blitz', sy: '⚡', was: 'würde, hätte, wäre oder könnte? Tipp schnell die passende Form.', karten: ['wuerdeForm', 'haetteWaere'] },
};

// ---------- Etappe 2: Ratschläge, Meinung, Vor- und Nachteile ----------
const SOLLTE = { ich: 'sollte', du: 'solltest', er: 'sollte', sie: 'sollte', wir: 'sollten', ihr: 'solltet', viele: 'sollten' };
const S_S = [['Du', 'du', 'im Winter das Fenster nicht kippen'], ['Man', 'er', 'Geräte ganz ausschalten'], ['Ihr', 'ihr', 'das Licht ausmachen'], ['Wir', 'wir', 'weniger Plastik benutzen'],
  ['Finn', 'er', 'die Konsole ganz ausschalten'], ['Malik und Jana', 'viele', 'vor dem Kauf zwei Tage warten'], ['Ich', 'ich', 'kürzer duschen'], ['Lina', 'sie', 'ihre Jeans reparieren lassen'],
  ['Ihr', 'ihr', 'eine Trinkflasche mitbringen'], ['Du', 'du', 'den Kassenbon aufheben']];
const BEFEHL = [['Mach das Licht aus!', 'das Licht', 'ausmachen'], ['Dusch kürzer!', 'kürzer', 'duschen'], ['Schalte die Konsole ganz aus!', 'die Konsole ganz', 'ausschalten'], ['Kauf öfter gebraucht!', 'öfter gebraucht', 'kaufen'],
  ['Trockne die Wäsche an der Luft!', 'die Wäsche an der Luft', 'trocknen'], ['Leg einen Deckel auf den Topf!', 'einen Deckel auf den Topf', 'legen'], ['Nimm eine Trinkflasche mit!', 'eine Trinkflasche', 'mitnehmen'],
  ['Lass dein Handy reparieren!', 'dein Handy', 'reparieren lassen'], ['Fahr öfter mit dem Rad!', 'öfter mit dem Rad', 'fahren'], ['Heb den Kassenbon auf!', 'den Kassenbon', 'aufheben'], ['Stell die Heizung ein Grad niedriger!', 'die Heizung ein Grad niedriger', 'stellen']];
// [Anfang mit dass/weil, Hauptsatz, Teile des Nebensatzes (Verb am Ende), weitere richtige Reihenfolgen]
const NEBEN = [
  ['Ein Vorteil ist, dass', 'Man spart Energie.', ['man', 'Energie', 'spart']],
  ['Ein Nachteil ist, dass', 'Der Trockner braucht viel Strom.', ['der Trockner', 'viel Strom', 'braucht']],
  ['Ich kaufe gern gebraucht, weil', 'Das ist billiger.', ['das', 'billiger', 'ist']],
  ['Ich finde, dass', 'Wir sollten weniger Plastik benutzen.', ['wir', 'weniger Plastik', 'benutzen', 'sollten']],
  ['Ich nehme eine Trinkflasche mit, weil', 'Sie macht keinen Müll.', ['sie', 'keinen Müll', 'macht']],
  ['Ich schlage vor, dass', 'Wir zählen die Flaschen.', ['wir', 'die Flaschen', 'zählen']],
  ['Ich repariere mein Handy, weil', 'Ein neuer Akku kostet nur wenig.', ['ein neuer Akku', 'nur wenig', 'kostet']],
  ['Ein Nachteil ist, dass', 'Manche Menschen frieren schnell.', ['manche Menschen', 'schnell', 'frieren']],
  ['Ich fahre mit dem Rad, weil', 'Das ist gut für das Klima.', ['das', 'gut für das Klima', 'ist'], ['das für das Klima gut ist']],
  ['Ich finde, dass', 'Man braucht nicht immer das neueste Handy.', ['man', 'nicht immer das neueste Handy', 'braucht']],
  ['Es ist wichtig, dass', 'Wir trennen den Müll richtig.', ['wir', 'den Müll richtig', 'trennen']],
];
// [Thema, Aussage, 1 = Vorteil / 0 = Nachteil, als dass-Satz]
const VN = [['ein Wäschetrockner', 'Er ist praktisch.', 1, 'er praktisch ist'], ['ein Wäschetrockner', 'Er braucht viel Strom.', 0, 'er viel Strom braucht'],
  ['Wäsche an der Luft trocknen', 'Es kostet nichts.', 1, 'es nichts kostet'], ['Wäsche an der Luft trocknen', 'Es dauert länger.', 0, 'es länger dauert'],
  ['ein Grad weniger heizen', 'Man spart Energie und Geld.', 1, 'man Energie und Geld spart'], ['ein Grad weniger heizen', 'Manche Menschen frieren schnell.', 0, 'manche Menschen schnell frieren'],
  ['gebraucht kaufen', 'Es ist billiger.', 1, 'es billiger ist'], ['gebraucht kaufen', 'Die Sachen haben manchmal Kratzer.', 0, 'die Sachen manchmal Kratzer haben'],
  ['online kaufen', 'Es geht schnell.', 1, 'es schnell geht'], ['online kaufen', 'Man kauft oft Sachen, die man nicht braucht.', 0, 'man oft Sachen kauft, die man nicht braucht'],
  ['ein Windpark', 'Der Strom kommt aus der Region.', 1, 'der Strom aus der Region kommt'], ['ein Windpark', 'Die Landschaft sieht anders aus.', 0, 'die Landschaft anders aussieht'],
  ['die Ratenzahlung', 'Am Ende zahlt man oft mehr.', 0, 'man am Ende oft mehr zahlt'], ['ein Handy reparieren lassen', 'Es gibt weniger Müll.', 1, 'es weniger Müll gibt']];
const E2 = {
  id: 'rat', t: 'Ratschläge und Meinung', sy: '💡', farbe: '#ffd166', ex: 'Teil 2', punkte: 8,
  imTest: [['Ergänze „sollte“ in der richtigen Form.'], ['Mach aus dem Befehl einen höflichen Ratschlag.'], ['Verbinde die Sätze mit „dass“ oder „weil“.']],
  regeln: [
    { t: 'Ratschläge mit „sollte“', kurz: 'du <b>solltest</b> · er/sie/man <b>sollte</b> · wir <b>sollten</b> · ihr <b>solltet</b>. Du <b>solltest</b> kürzer <b>duschen</b>.',
      html: () => lead('Mit <b>sollte</b> gibst du einen <b>Ratschlag</b>. Das klingt freundlich, nicht streng.') +
        tabelle(['', 'sollte'], [['ich', 'sollte'], ['du', 'sollte<b>st</b>'], ['er / sie / man', 'sollte'], ['wir', 'sollte<b>n</b>'], ['ihr', 'sollte<b>t</b>'], ['sie (viele) / Sie', 'sollte<b>n</b>']]) +
        regeln(['Du <b>solltest</b> das Licht <b>ausmachen</b>.', 'Man <b>sollte</b> Geräte ganz <b>ausschalten</b>.', 'Auch so: <b>An deiner Stelle würde ich</b> kürzer duschen.']) +
        achtung('Wie bei „würde“: <b>sollte</b> steht auf Position 2, der Infinitiv am Ende.') +
        soTest('Ergänze „sollte“ in der richtigen Form.', '', 'Ihr ' + L + ' das Licht ausmachen.', 'Ihr <b>solltet</b> das Licht ausmachen.'),
      aufgaben: ['sollteForm', 'sollteForm'] },
    { t: 'Vom Befehl zum Ratschlag', kurz: 'Mach das Licht aus! → Du <b>solltest</b> das Licht <b>ausmachen</b>.',
      html: () => lead('Ein Befehl (Imperativ) klingt streng. Mit <b>Du solltest …</b> wird daraus ein höflicher Ratschlag.') +
        tabelle(['Befehl', 'Ratschlag'], [['<b>Mach</b> das Licht <b>aus</b>!', 'Du solltest das Licht <b>ausmachen</b>.'], ['<b>Dusch</b> kürzer!', 'Du solltest kürzer <b>duschen</b>.'], ['<b>Nimm</b> eine Trinkflasche <b>mit</b>!', 'Du solltest eine Trinkflasche <b>mitnehmen</b>.']]) +
        achtung('Trennbare Verben: Im Befehl steht der kleine Teil am Ende (Mach … <b>aus</b>!). Im Ratschlag steht das ganze Verb am Ende: <b>ausmachen</b>.') +
        soTest('Mach aus dem Befehl einen höflichen Ratschlag.', '', 'Dusch kürzer!', 'Du <b>solltest</b> kürzer <b>duschen</b>.'),
      aufgaben: ['ratschlag', 'ratschlag'] },
    { t: '„dass“ und „weil“: das Verb am Ende', kurz: 'Ein Vorteil ist, <b>dass</b> man Energie <b>spart</b>. · Ich kaufe gebraucht, <b>weil</b> das billiger <b>ist</b>.',
      html: () => lead('Nach <b>dass</b> und <b>weil</b> kommt ein <b>Nebensatz</b>. Dort steht das konjugierte Verb ganz <b>am Ende</b>. Vor dass und weil steht ein <b>Komma</b>.') +
        tabelle(['Hauptsatz', 'Nebensatz (Verb am Ende)'], [['Man spart Energie.', 'Ein Vorteil ist, dass man Energie <b>spart</b>.'], ['Das ist billiger.', 'Ich kaufe gebraucht, weil das billiger <b>ist</b>.'], ['Wir sollten weniger Plastik benutzen.', 'Ich finde, dass wir weniger Plastik benutzen <b>sollten</b>.']]) +
        trick('Mit Modalverb steht das Modalverb ganz hinten: …, dass wir weniger Plastik benutzen <b>sollten</b>.') +
        soTest('Verbinde die Sätze mit „dass“.', '', 'Ein Vorteil ist: Man spart Energie.', 'Ein Vorteil ist, dass man Energie <b>spart</b>.'),
      aufgaben: ['dassWeil', 'dassWeil', 'dassWeil'] },
    { t: 'Vor- und Nachteile nennen', kurz: 'Ein <b>Vorteil</b> ist, dass … · Ein <b>Nachteil</b> ist, dass … · <b>Einerseits</b> … <b>andererseits</b> … · <b>Insgesamt</b> finde ich …',
      html: () => lead('In einer Diskussion nennst du zuerst die guten und die schlechten Seiten. Dann sagst du deine Meinung.') +
        regeln(['<b>Vorteil</b> = gute Seite: Ein Vorteil ist, dass man Geld spart.', '<b>Nachteil</b> = schlechte Seite: Ein Nachteil ist, dass es länger dauert.', '<b>Einerseits</b> ist ein Trockner praktisch, <b>andererseits</b> braucht er viel Strom.', '<b>Insgesamt</b> finde ich, dass man Wäsche lieber an der Luft trocknen sollte.']) +
        achtung('Nach <b>Einerseits</b> und <b>andererseits</b> kommt sofort das Verb: Einerseits <b>ist</b> …, andererseits <b>braucht</b> …'),
      aufgaben: ['vorNach', 'vorNach'] },
  ],
  karten: {
    sollteForm: { t: 'Formen von sollte', gen: (b) => {
      const [S, p, rest] = zufall(S_S), r = SOLLTE[p], satz = S + ' ___ ' + rest + '.';
      const warum = '<b>' + PERS[p] + '</b> → <b>' + r + '</b>: ' + S + ' ' + r + ' ' + esc(rest) + '.';
      if (b === 0) return W(lueckeSatz(satz), r, ['sollte', 'solltest', 'sollten', 'solltet', 'solltst'], warum, { consigne: ['Ergänze „sollte“ in der richtigen Form.'] });
      return TL('Ergänze <b>sollte</b> in der richtigen Form.', satz, r, warum, { consigne: ['Ergänze „sollte“ in der richtigen Form.'] });
    } },
    ratschlag: { t: 'Befehl → Ratschlag', gen: (b) => {
      const [bef, o, inf] = zufall(BEFEHL), r = 'Du solltest ' + o + ' ' + inf + '.';
      const warum = 'solltest auf Position 2, das ganze Verb am Ende: <b>' + esc(r) + '</b>';
      if (b === 0) return W('Mach einen höflichen Ratschlag: <b>' + esc(bef) + '</b>', r, ['Du solltest ' + inf + ' ' + o + '.', 'Du sollte ' + o + ' ' + inf + '.', 'Du solltest ' + o + ' ' + inf.replace(/en$/, 'e') + '.'], warum);
      if (b === 1) return K('Mach einen Ratschlag: <b>' + esc(bef) + '</b><br><small>Der Satz beginnt mit „Du“.</small>', ['Du', 'solltest', o, inf], ['Du solltest ' + o + ' ' + inf], warum, { consigne: ['Mach aus dem Befehl einen höflichen Ratschlag.'] });
      return TL('Mach einen höflichen Ratschlag: <b>' + esc(bef) + '</b>', 'Du solltest ___.', o + ' ' + inf, warum, { consigne: ['Mach aus dem Befehl einen höflichen Ratschlag.'] });
    } },
    dassWeil: { t: 'dass und weil', gen: (b) => {
      const [a, s, k, alt] = zufall(NEBEN), n = k.length, v = k[n - 1], r = k.join(' '), ls = [r].concat(alt || []);
      const warum = 'Im Nebensatz steht das Verb <b>' + v + '</b> am Ende: <b>' + esc(a + ' ' + r) + '.</b>';
      if (b === 0) return W('Welcher Satz ist richtig?', a + ' ' + r + '.', [a + ' ' + [k[0], v, ...k.slice(1, n - 1)].join(' ') + '.', a + ' ' + [v, ...k.slice(0, n - 1)].join(' ') + '.'], warum);
      if (b === 1) return K('Bau den Nebensatz: <b>' + esc(a) + ' …</b><br><small>' + esc(s) + '</small>', k, ls, warum, { consigne: ['Verbinde die Sätze mit „dass“ oder „weil“.'] });
      return TL('Verbinde: <b>' + esc(a.replace(/,? (dass|weil)$/, '')) + '</b> + <b>' + esc(s) + '</b>', a + ' ___.', ls, warum, { consigne: ['Verbinde die Sätze mit „dass“ oder „weil“.'] });
    } },
    vorNach: { t: 'Vorteil oder Nachteil?', gen: () => {
      const [th, aus, vor, dass] = zufall(VN), r = vor ? 'ein Vorteil' : 'ein Nachteil';
      return W('Thema: <b>' + esc(th) + '</b><br>„' + esc(aus) + '“ – Ist das ein Vorteil oder ein Nachteil?', r, [], gross(r) + ' – so sagst du es: <b>' + gross(r) + ' ist, dass ' + esc(dass) + '.</b>', { optionen: ['ein Vorteil', 'ein Nachteil'] });
    } },
  },
  test: () => [['sollteForm', 1], ['sollteForm', 1], ['ratschlag', 2], ['dassWeil', 2], ['dassWeil', 1], ['vorNach', 1]],
};

// ---------- Etappe 3: Passiv und Mülltrennung ----------
// [Satz, Zeit p = Präsens / v = Präteritum, Subjekt, Plural?]
const HILF = [['Heute ___ das Altpapier abgeholt.', 'p', 'das Altpapier', 0], ['Aus Bioabfall ___ Kompost gemacht.', 'p', 'Kompost', 0], ['Flaschen und Gläser ___ im Glascontainer gesammelt.', 'p', 'Flaschen und Gläser', 1],
  ['Batterien ___ im Recyclingzentrum angenommen.', 'p', 'Batterien', 1], ['Immer mehr Strom ___ aus Wind und Sonne gemacht.', 'p', 'Strom', 0], ['Kartons ___ flach gefaltet.', 'p', 'Kartons', 1],
  ['Letzte Woche ___ der Schulhof aufgeräumt.', 'v', 'der Schulhof', 0], ['Dabei ___ 20 Säcke Müll gesammelt.', 'v', '20 Säcke', 1], ['Gestern ___ neue Mülleimer aufgestellt.', 'v', 'neue Mülleimer', 1],
  ['Im Repair Café ___ viele Sachen repariert.', 'v', 'viele Sachen', 1], ['Letzten Samstag ___ eine alte Lampe repariert.', 'v', 'eine alte Lampe', 0], ['Hinter der Turnhalle ___ ein alter Fahrradreifen gefunden.', 'v', 'ein alter Fahrradreifen', 0],
  ['Früher ___ viel Strom aus Kohle gemacht.', 'v', 'viel Strom', 0]];
const HV = { p: ['wird', 'werden'], v: ['wurde', 'wurden'] };
// [Satz, Infinitiv, Partizip II, typische Fehler]
const PARTIZIP = [['Glas wird im Container ___.', 'sammeln', 'gesammelt', ['gesammeln', 'sammelt', 'gesammelte']], ['Aus Bioabfall wird Kompost ___.', 'machen', 'gemacht', ['gemachen', 'macht', 'gemachte']],
  ['Der Schulhof wurde ___.', 'aufräumen', 'aufgeräumt', ['geaufräumt', 'aufräumt', 'aufgeräumen']], ['Das Altpapier wird heute ___.', 'abholen', 'abgeholt', ['geabholt', 'abholt', 'abgeholen']],
  ['Batterien werden im Recyclingzentrum ___.', 'annehmen', 'angenommen', ['geannehmt', 'angenehmt', 'angenommt']], ['Die Lampe wurde im Repair Café ___.', 'reparieren', 'repariert', ['gerepariert', 'reparierte', 'geparieren']],
  ['Jeden Tag werden viele Plastikflaschen ___.', 'wegwerfen', 'weggeworfen', ['geweggeworfen', 'weggewerft', 'weggewerfen']], ['Kohle und Erdgas werden ___.', 'verbrennen', 'verbrannt', ['geverbrannt', 'verbrennt', 'verbrennte']],
  ['Der Müll wird ___.', 'trennen', 'getrennt', ['getrennen', 'trennt', 'gtrennt']], ['Neue Mülleimer wurden ___.', 'aufstellen', 'aufgestellt', ['geaufstellt', 'aufstellt', 'aufgestellen']],
  ['Strom wird aus Wind ___.', 'erzeugen', 'erzeugt', ['geerzeugt', 'erzeugten', 'erzeugte']], ['Fünf neue Windräder wurden ___.', 'einweihen', 'eingeweiht', ['geeinweiht', 'einweiht', 'eingeweihen']],
  ['Die Kopfhörer wurden ___.', 'umtauschen', 'umgetauscht', ['geumtauscht', 'umtauscht', 'umgetauschen']]];
// [Aktiv, Subjekt im Passiv, wurde/wurden, Partizip, Infinitiv, weitere richtige Lösungen]
const AKTIV = [['Die Schüler räumten den Hof auf.', 'Der Hof', 'wurde', 'aufgeräumt', 'aufräumen', ['Der Hof wurde von den Schülern aufgeräumt.']],
  ['Wir sammelten viele Flaschen.', 'Viele Flaschen', 'wurden', 'gesammelt', 'sammeln'], ['Die Gemeinde stellte neue Mülleimer auf.', 'Neue Mülleimer', 'wurden', 'aufgestellt', 'aufstellen', ['Neue Mülleimer wurden von der Gemeinde aufgestellt.']],
  ['Marc reparierte den Toaster.', 'Der Toaster', 'wurde', 'repariert', 'reparieren', ['Der Toaster wurde von Marc repariert.']], ['Die Freiwilligen reparierten die Lampe.', 'Die Lampe', 'wurde', 'repariert', 'reparieren', ['Die Lampe wurde von den Freiwilligen repariert.']],
  ['Die Verkäuferin tauschte die Kopfhörer um.', 'Die Kopfhörer', 'wurden', 'umgetauscht', 'umtauschen', ['Die Kopfhörer wurden von der Verkäuferin umgetauscht.']], ['Man weihte fünf Windräder ein.', 'Fünf Windräder', 'wurden', 'eingeweiht', 'einweihen'],
  ['Die Gemeinde baute einen Fahrradständer.', 'Ein Fahrradständer', 'wurde', 'gebaut', 'bauen', ['Ein Fahrradständer wurde von der Gemeinde gebaut.']], ['Die Klasse trennte den Müll.', 'Der Müll', 'wurde', 'getrennt', 'trennen', ['Der Müll wurde von der Klasse getrennt.']],
  ['Wir zählten die Plastikflaschen.', 'Die Plastikflaschen', 'wurden', 'gezählt', 'zählen']];
const MODALP = [['Batterien dürfen nicht in den Hausmüll ___.', 'werfen', 'geworfen'], ['Kartons müssen flach ___.', 'falten', 'gefaltet'], ['Glas darf nur tagsüber ___.', 'einwerfen', 'eingeworfen'],
  ['Alte Handys können im Recyclingzentrum ___.', 'abgeben', 'abgegeben'], ['Die Deckel müssen vorher ___.', 'abnehmen', 'abgenommen'], ['Viele Dinge können im Repair Café ___.', 'reparieren', 'repariert'],
  ['Der Müll muss richtig ___.', 'trennen', 'getrennt'], ['Im Haushalt kann viel Energie ___.', 'sparen', 'gespart']];
const TONNE = ['in den Glascontainer', 'in die Papiertonne', 'in die Biotonne', 'in den Sack für Verpackungen', 'zur Sammelstelle', 'in den Restmüll'];
// [Müll, Tonne, Plural?, Hinweis]
const MUELL = [['eine leere Glasflasche', 0], ['ein leeres Marmeladenglas', 0], ['eine alte Zeitung', 1], ['ein Schuhkarton', 1, 0, 'Kartons bitte flach falten.'], ['Bananenschalen', 2, 1, 'Daraus wird Kompost gemacht.'],
  ['Kaffeesatz', 2], ['Apfelreste', 2, 1], ['eine leere Getränkedose', 3], ['eine Plastikflasche', 3], ['ein Getränkekarton', 3], ['eine alte Batterie', 4, 0, 'Batterien können brennen – nie in den Hausmüll!'],
  ['ein altes Handy', 4, 0, 'Auch das Recyclingzentrum nimmt es an.'], ['alte Farbe', 4], ['ein Pizzakarton mit Käseresten', 5, 0, 'Fettiges Papier gehört nicht ins Altpapier.'], ['ein Staubsaugerbeutel', 5], ['eine Windel', 5]];
const E3 = {
  id: 'passiv', t: 'Passiv und Mülltrennung', sy: '♻️', farbe: '#7dffb0', ex: 'Teil 3', punkte: 10,
  imTest: [['Ergänze das Passiv: wird, werden, wurde, wurden.'], ['Ergänze das Partizip II.'], ['Schreib im Passiv Präteritum.'], ['Wohin gehört der Müll?']],
  regeln: [
    { t: 'Passiv Präsens: wird / werden + Partizip II', kurz: 'Glas <b>wird</b> im Container <b>gesammelt</b>. · Batterien <b>werden</b> im Recyclingzentrum <b>angenommen</b>.',
      html: () => lead('Im <b>Passiv</b> ist wichtig, <b>was</b> passiert – nicht, <b>wer</b> es tut. So schreibt man oft in Infoblättern.') +
        tabelle(['Subjekt', 'werden (2)', '…', 'Partizip II (Ende)'], [['Glas', '<b>wird</b>', 'im Container', '<b>gesammelt</b>.'], ['Aus Bioabfall', '<b>wird</b>', 'Kompost', '<b>gemacht</b>.'], ['Batterien', '<b>werden</b>', 'im Recyclingzentrum', '<b>angenommen</b>.']]) +
        trick('Eine Sache → <b>wird</b>. Viele Sachen → <b>werden</b>.') +
        soTest('Ergänze das Passiv: wird oder werden?', '', 'Flaschen und Gläser ' + L + ' im Glascontainer gesammelt.', 'Flaschen und Gläser <b>werden</b> … gesammelt.'),
      aufgaben: ['hilfsverb', 'muell'] },
    { t: 'Das Partizip II', kurz: '<b>ge</b>sammel<b>t</b> · <b>ge</b>worf<b>en</b> · auf<b>ge</b>räumt · repariert und verbrannt (ohne ge-)',
      html: () => lead('Das Passiv braucht das <b>Partizip II</b> – dieselbe Form wie im Perfekt.') +
        tabelle(['Verb', 'Partizip II', 'Tipp'], [['sammeln, machen, trennen', '<b>ge</b>sammel<b>t</b>, <b>ge</b>mach<b>t</b>, <b>ge</b>trenn<b>t</b>', 'regelmäßig: ge- … -t'], ['werfen, nehmen', '<b>ge</b>worf<b>en</b>, <b>ge</b>nomm<b>en</b>', 'unregelmäßig: ge- … -en'],
          ['aufräumen, abholen, annehmen', 'auf<b>ge</b>räumt, ab<b>ge</b>holt, an<b>ge</b>nommen', 'trennbar: ge- in der Mitte'], ['reparieren, verbrennen, erzeugen', 'repariert, verbrannt, erzeugt', '-ieren, ver-, er-: <b>kein</b> ge-']]) +
        achtung('Nicht „geaufräumt“ oder „gerepariert“!') +
        soTest('Ergänze das Partizip II.', '', 'Der Schulhof wurde ' + L + '. (aufräumen)', 'Der Schulhof wurde <b>aufgeräumt</b>.'),
      aufgaben: ['partizip', 'partizip'] },
    { t: 'Passiv Präteritum: wurde / wurden', kurz: 'Der Hof <b>wurde</b> aufgeräumt. · 20 Säcke <b>wurden</b> gesammelt.',
      html: () => lead('Im <b>Bericht</b> über eine Aktion erzählst du, was passiert ist. Dann nimmst du <b>wurde</b> (eine Sache) oder <b>wurden</b> (viele Sachen).') +
        tabelle(['Aktiv', 'Passiv Präteritum'], [['Die Schüler <b>räumten</b> den Hof <b>auf</b>.', 'Der Hof <b>wurde</b> <b>aufgeräumt</b>.'], ['Wir <b>sammelten</b> viele Flaschen.', 'Viele Flaschen <b>wurden</b> <b>gesammelt</b>.'], ['Marc <b>reparierte</b> den Toaster.', 'Der Toaster <b>wurde</b> <b>repariert</b>.']]) +
        trick('Das Objekt aus dem Aktiv-Satz (<b>den</b> Hof) wird im Passiv zum Subjekt (<b>der</b> Hof). Wer es gemacht hat, kannst du weglassen.') +
        soTest('Schreib im Passiv Präteritum.', '', 'Wir sammelten viele Flaschen.', 'Viele Flaschen <b>wurden gesammelt</b>.'),
      aufgaben: ['hilfsverb', 'aktivPassiv', 'aktivPassiv'] },
    { t: 'Passiv mit Modalverb – und wohin mit dem Müll?', kurz: 'Batterien <b>dürfen</b> nicht in den Hausmüll <b>geworfen werden</b>. Am Ende: Partizip II + werden.',
      html: () => lead('In Regeln steht das Passiv oft mit <b>müssen</b>, <b>dürfen</b> oder <b>können</b>. Am Ende steht zuerst das Partizip, dann <b>werden</b>.') +
        tabelle(['Subjekt', 'Modalverb', '…', 'Ende'], [['Batterien', '<b>dürfen</b>', 'nicht in den Hausmüll', '<b>geworfen werden</b>.'], ['Kartons', '<b>müssen</b>', 'flach', '<b>gefaltet werden</b>.'], ['Alte Handys', '<b>können</b>', 'im Recyclingzentrum', '<b>abgegeben werden</b>.']]) +
        tabelle(['Müll', 'Wohin?'], [['Glasflaschen, Gläser', 'in den Glascontainer'], ['Papier, Karton', 'in die Papiertonne'], ['Obst- und Gemüsereste, Kaffeesatz', 'in die Biotonne'], ['Plastikflaschen, Dosen, Getränkekartons', 'in den Sack für Verpackungen'], ['Batterien, alte Handys, Farben', 'zur Sammelstelle oder ins Recyclingzentrum'], ['Windeln, Staubsaugerbeutel', 'in den Restmüll']]) +
        achtung('Die Regeln können je nach Gemeinde etwas anders sein. Am besten: Müll <b>vermeiden</b> – Trinkflasche statt Plastikflasche.'),
      aufgaben: ['modalPassiv', 'muell'] },
  ],
  karten: {
    hilfsverb: { t: 'wird, werden, wurde, wurden', gen: (b) => {
      const [s, z, subj, pl] = zufall(HILF), r = HV[z][pl], zeit = z === 'p' ? 'Präsens' : 'Präteritum';
      const warum = zeit + ', ' + esc(subj) + ' = ' + (pl ? 'viele' : 'eins') + ' → <b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W(lueckeSatz(s) + ' <small>(' + zeit + ')</small>', r, [], warum, { optionen: ['wird', 'werden', 'wurde', 'wurden'], consigne: ['Ergänze das Passiv: wird, werden, wurde, wurden.'] });
      return TL('Ergänze das Passiv im <b>' + zeit + '</b>: wird, werden, wurde oder wurden.', s, r, warum, { consigne: ['Ergänze das Passiv: wird, werden, wurde, wurden.'] });
    } },
    partizip: { t: 'Partizip II', gen: (b) => {
      const [s, inf, r, f] = zufall(PARTIZIP), warum = inf + ' → <b>' + r + '</b>: ' + esc(s.replace('___', r));
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + inf + ')</small>', r, f, warum, { consigne: ['Ergänze das Partizip II.'] });
      return TL('Ergänze das Partizip II von <b>' + inf + '</b>.', s, r, warum, { consigne: ['Ergänze das Partizip II.'] });
    } },
    aktivPassiv: { t: 'Aktiv → Passiv', gen: (b) => {
      const [akt, subj, w, part, inf, auch] = zufall(AKTIV), r = subj + ' ' + w + ' ' + part + '.', w2 = w === 'wurde' ? 'wurden' : 'wurde';
      const warum = (w === 'wurde' ? 'Eine Sache' : 'Viele Sachen') + ' → <b>' + w + '</b> + Partizip am Ende: <b>' + esc(r) + '</b>';
      if (b === 0) return W('Welcher Satz ist das Passiv?<br>' + esc(akt), r, [subj + ' ' + w2 + ' ' + part + '.', subj + ' ' + w + ' ' + inf + '.', subj + ' ' + w + ' ge' + part + '.'], warum);
      if (b === 1) return KX('Schreib im Passiv Präteritum: ' + esc(akt) + '<br><small>Eine Kachel passt nicht.</small>', [subj, w, part], [w2], warum, { consigne: ['Schreib im Passiv Präteritum.'] });
      return T('Schreib im Passiv Präteritum: <b>' + esc(akt) + '</b><br><small>Der Satz beginnt mit „' + esc(subj) + '“.</small>', [r].concat(auch || []), warum, { breit: true, consigne: ['Schreib im Passiv Präteritum.'] });
    } },
    modalPassiv: { t: 'Passiv mit Modalverb', gen: (b) => {
      const [s, inf, part] = zufall(MODALP), r = part + ' werden', warum = 'Am Ende: Partizip II + werden → <b>' + esc(s.replace('___', r)) + '</b>';
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + inf + ')</small>', r, ['werden ' + part, part + ' wird', inf + ' werden'], warum, { consigne: ['Ergänze das Passiv mit Modalverb.'] });
      return TL('Ergänze das Passiv mit Modalverb (<b>' + inf + '</b>).', s, r, warum, { consigne: ['Ergänze das Passiv mit Modalverb.'] });
    } },
    muell: { t: 'Wohin mit dem Müll?', gen: () => {
      const [m, i, pl, hin] = zufall(MUELL), v = pl ? 'gehören' : 'gehört';
      return W('Wohin ' + v + ' <b>' + esc(m) + '</b>?', TONNE[i], TONNE, gross(esc(m)) + ' ' + v + ' <b>' + TONNE[i] + '</b>.' + (hin ? ' ' + hin : ''), { consigne: ['Wohin gehört der Müll?'] });
    } },
  },
  test: () => [['hilfsverb', 1], ['hilfsverb', 1], ['hilfsverb', 1], ['partizip', 1], ['partizip', 1], ['aktivPassiv', 2], ['modalPassiv', 1], ['modalPassiv', 1], ['muell', 1]],
  spiel: { t: 'Müll-Blitz', sy: '♻️', was: 'Wohin gehört der Müll? wird oder wurde? Tipp schnell die richtige Antwort.', karten: ['muell', 'hilfsverb'] },
};

// ---------- Etappe 4: Futur und Klima ----------
const WERDEN = { ich: 'werde', du: 'wirst', er: 'wird', sie: 'wird', es: 'wird', wir: 'werden', ihr: 'werdet', viele: 'werden' };
// [Satzanfang, Person, wer?, Rest mit Infinitiv am Ende]
const WE_S = [['Es', 'es', 'es', 'mehr heiße Tage geben'], ['Wir', 'wir', 'wir', 'mehr mit dem Rad fahren'], ['Du', 'du', 'du', 'später ein Elektroauto kaufen'], ['Die Sommer', 'viele', 'die Sommer', 'trockener werden'],
  ['Ich', 'ich', 'ich', 'weniger Fleisch essen'], ['Ihr', 'ihr', 'ihr', 'die Folgen auch spüren'], ['Hitzewellen', 'viele', 'Hitzewellen', 'häufiger kommen'], ['Luxemburg', 'es', 'Luxemburg', 'mehr Strom aus Wind und Sonne nutzen'],
  ['Im Winter', 'er', 'der Schnee', 'weniger Schnee fallen'], ['In Zukunft', 'es', 'es', 'es mehr Starkregen geben'], ['Meine Familie', 'sie', 'meine Familie', 'eine Solaranlage kaufen']];
// [Präsens, Teile im Futur]
const FUTUR = [['Es gibt mehr Hitzewellen.', ['Es', 'wird', 'mehr Hitzewellen', 'geben']], ['Wir sparen Energie.', ['Wir', 'werden', 'Energie', 'sparen']], ['Im Winter fällt weniger Schnee.', ['Im Winter', 'wird', 'weniger Schnee', 'fallen']],
  ['Die Sommer werden trockener.', ['Die Sommer', 'werden', 'trockener', 'werden']], ['Ich fahre oft mit dem Rad.', ['Ich', 'werde', 'oft mit dem Rad', 'fahren']], ['Die Temperatur steigt.', ['Die Temperatur', 'wird', 'steigen']],
  ['Wir nutzen mehr Strom aus der Sonne.', ['Wir', 'werden', 'mehr Strom aus der Sonne', 'nutzen']], ['Du kaufst ein Elektroauto.', ['Du', 'wirst', 'ein Elektroauto', 'kaufen']], ['Es regnet öfter stark.', ['Es', 'wird', 'öfter stark', 'regnen']],
  ['Ihr spürt die Folgen.', ['Ihr', 'werdet', 'die Folgen', 'spüren']]];
const WE_FALSCH = { werde: 'wirst', wirst: 'wird', wird: 'werden', werden: 'wird', werdet: 'werden' };
const DREI = ['Zukunft (werden + Infinitiv)', 'Passiv (werden + Partizip II)', 'Veränderung (werden + Adjektiv/Nomen)'];
const WDREI = [['Es wird wärmer werden.', 0], ['Hitzewellen werden häufiger kommen.', 0], ['Wir werden mehr Strom aus der Sonne nutzen.', 0], ['Ich werde später ein Elektroauto kaufen.', 0], ['In Zukunft wird es weniger Schnee geben.', 0],
  ['Strom wird aus Wind gemacht.', 1], ['Glas wird im Container gesammelt.', 1], ['Die Windräder werden heute eingeweiht.', 1], ['Kohle wird verbrannt.', 1], ['Der Müll wird getrennt.', 1],
  ['Das Klima wird wärmer.', 2], ['Ich werde Elektrikerin.', 2], ['Die Sommer werden trockener.', 2], ['Der Müllberg wird immer größer.', 2], ['Mein Bruder wird Koch.', 2]];
const KLIMA = [['das Wetter über viele Jahre', 'das Klima'], ['wie es heute draußen ist', 'das Wetter'], ['viele sehr heiße Tage hintereinander', 'die Hitzewelle'], ['sehr viel Regen in kurzer Zeit', 'der Starkregen'],
  ['sehr lange kein Regen', 'die Dürre'], ['ein Gas, das entsteht, wenn man Kohle, Öl oder Gas verbrennt', 'das CO₂'], ['Wasser kommt über die Ufer und überschwemmt Straßen', 'das Hochwasser'], ['der mittlere Wert von vielen Zahlen', 'der Durchschnitt']];
const JAHRE = [2000, 2005, 2010, 2015, 2020];
const VERLAUF = ['steigt', 'fällt', 'bleibt gleich'];
const KURVE_T = ['Besucher im Repair Café (ausgedacht)', 'Fahrräder vor der Schule (ausgedacht)', 'Säcke Altpapier in der Schule (ausgedacht)', 'Verkaufte Trinkflaschen im Schulshop (ausgedacht)', 'Solaranlagen in einem Dorf (ausgedacht)', 'Stromverbrauch im Jugendhaus (ausgedacht)'];
function kurveSvg(titel, werte) {
  const top = Math.max(10, Math.ceil(Math.max(...werte) * 1.15 / 10) * 10), x = (i) => 60 + i * 95, y = (v) => (190 - (v / top) * 140).toFixed(1);
  let s = '<svg viewBox="0 0 460 230" class="pt-svg" role="img" aria-label="Kurvendiagramm"><rect x="0" y="0" width="460" height="230" rx="12" fill="#fff"/><text x="230" y="24" font-size="15" font-weight="800" text-anchor="middle" fill="#1d2233">' + esc(titel) + '</text>';
  [0, top / 2, top].forEach((t) => { s += '<line x1="50" y1="' + y(t) + '" x2="440" y2="' + y(t) + '" stroke="#d6dbe3" stroke-width="1"/><text x="44" y="' + (+y(t) + 4) + '" font-size="12" text-anchor="end" fill="#5b6475">' + t + '</text>'; });
  JAHRE.forEach((j, i) => { s += '<text x="' + x(i) + '" y="214" font-size="13" text-anchor="middle" fill="#1d2233">' + j + '</text>'; });
  s += '<path d="' + werte.map((v, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v)).join(' ') + '" fill="none" stroke="#e0507a" stroke-width="3.5" stroke-linejoin="round"/>';
  werte.forEach((v, i) => { s += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="5" fill="#fff" stroke="#e0507a" stroke-width="2.5"/><text x="' + x(i) + '" y="' + (+y(v) - 11) + '" font-size="12" font-weight="800" text-anchor="middle" fill="#1d2233">' + v + '</text>'; });
  return s + '</svg>';
}
function kurveDaten() {
  const i = ganz(0, 3), art = zufall(VERLAUF), d = [];
  for (let k = 0; k < 4; k++) { const a = k === i ? art : zufall(VERLAUF); d.push(a === 'steigt' ? ganz(4, 12) : a === 'fällt' ? -ganz(4, 12) : 0); }
  const w = [0]; d.forEach((x) => w.push(w[w.length - 1] + x));
  const off = ganz(5, 15) - Math.min(...w);
  return { i, art, werte: w.map((v) => v + off), titel: zufall(KURVE_T) };
}
const E4 = {
  id: 'futur', t: 'Futur und Klima', sy: '🌡', farbe: '#ff8a8a', ex: 'Teil 4', punkte: 8,
  imTest: [['Ergänze „werden“ in der richtigen Form.'], ['Schreib die Sätze im Futur I.'], ['Lies das Diagramm. Ergänze: steigt, fällt oder bleibt gleich.']],
  regeln: [
    { t: 'Futur I: werden + Infinitiv', kurz: 'ich <b>werde</b> · du <b>wirst</b> · er/sie/es <b>wird</b> · wir <b>werden</b> · ihr <b>werdet</b> · sie <b>werden</b> + Infinitiv am Ende',
      html: () => lead('Mit dem <b>Futur I</b> sprichst du über die Zukunft oder machst eine Vorhersage.') +
        tabelle(['', 'werden (2)', '…', 'Infinitiv (Ende)'], [['ich', '<b>werde</b>', 'weniger Fleisch', '<b>essen</b>.'], ['du', '<b>wirst</b>', 'später ein Elektroauto', '<b>kaufen</b>.'], ['es', '<b>wird</b>', 'mehr heiße Tage', '<b>geben</b>.'], ['wir', '<b>werden</b>', 'mehr mit dem Rad', '<b>fahren</b>.'], ['ihr', '<b>werdet</b>', 'die Folgen', '<b>spüren</b>.'], ['Hitzewellen', '<b>werden</b>', 'häufiger', '<b>kommen</b>.']]) +
        achtung('du <b>wirst</b> (ohne d) · er <b>wird</b> (mit d).') +
        soTest('Ergänze „werden“ in der richtigen Form.', '', 'In Zukunft ' + L + ' es mehr Starkregen geben.', 'In Zukunft <b>wird</b> es mehr Starkregen geben.'),
      aufgaben: ['werdenForm', 'werdenForm'] },
    { t: 'Vom Präsens zum Futur', kurz: 'Es gibt mehr Hitzewellen. → Es <b>wird</b> mehr Hitzewellen <b>geben</b>.',
      html: () => lead('Das Verb aus dem Präsens wird zum <b>Infinitiv</b> und geht ans Ende. Auf Position 2 steht <b>werden</b>.') +
        tabelle(['Präsens', 'Futur I'], [['Es <b>gibt</b> mehr Hitzewellen.', 'Es <b>wird</b> mehr Hitzewellen <b>geben</b>.'], ['Wir <b>sparen</b> Energie.', 'Wir <b>werden</b> Energie <b>sparen</b>.'], ['Im Winter <b>fällt</b> weniger Schnee.', 'Im Winter <b>wird</b> weniger Schnee <b>fallen</b>.']]) +
        trick('Mit einer Zeitangabe geht auch das Präsens: Morgen <b>regnet</b> es. Wenn der Test „Futur“ sagt, schreibst du werden + Infinitiv.') +
        soTest('Schreib die Sätze im Futur I.', '', 'Wir sparen Energie.', 'Wir <b>werden</b> Energie <b>sparen</b>.'),
      aufgaben: ['futurSatz', 'futurSatz'] },
    { t: '„werden“ hat drei Aufgaben', kurz: 'Es <b>wird</b> wärmer. (Veränderung) · Es <b>wird</b> wärmer <b>werden</b>. (Zukunft) · Strom <b>wird</b> aus Wind <b>gemacht</b>. (Passiv)',
      html: () => lead('Schau, was am <b>Ende</b> vom Satz steht – dann weißt du, was <b>werden</b> hier bedeutet.') +
        tabelle(['Satz', 'am Ende', 'Bedeutung'], [['Das Klima <b>wird</b> wärmer.', 'Adjektiv', 'Veränderung'], ['Ich <b>werde</b> Elektrikerin.', 'Nomen', 'Veränderung (Beruf)'], ['Es <b>wird</b> wärmer <b>werden</b>.', 'Infinitiv', 'Zukunft (Futur)'], ['Strom <b>wird</b> aus Wind <b>gemacht</b>.', 'Partizip II', 'Passiv']]),
      aufgaben: ['werdenDrei', 'werdenDrei'] },
    { t: 'Diagramme und Klima-Wörter', kurz: 'Die Kurve <b>steigt</b> / <b>fällt</b> / <b>bleibt gleich</b>. · Klima = Wetter über viele Jahre · Hitzewelle · Starkregen · Dürre',
      html: () => lead('So liest du ein Kurvendiagramm: ① <b>Titel</b> – worum geht es? ② <b>Achsen</b> – unten die Zeit, links der Wert. ③ <b>Verlauf</b> – wo steigt, wo fällt die Kurve?') +
        kurveSvg('Fahrräder vor der Schule (ausgedacht)', [10, 14, 18, 18, 12]) +
        regeln(['Von 2000 bis 2010 <b>steigt</b> die Kurve.', 'Von 2010 bis 2015 <b>bleibt</b> sie <b>gleich</b>.', 'Von 2015 bis 2020 <b>fällt</b> sie.', 'Der höchste Wert liegt bei 18.']) +
        tabelle(['Wort', 'Bedeutung'], [['das Klima', 'das Wetter über viele Jahre'], ['die Hitzewelle', 'viele sehr heiße Tage hintereinander'], ['der Starkregen', 'sehr viel Regen in kurzer Zeit'], ['die Dürre', 'sehr lange kein Regen'], ['das CO₂', 'ein Gas aus Kohle, Öl und Gas; es hält die Wärme in der Luft fest']]) +
        achtung('Seit etwa 1900 ist es auf der Erde im Durchschnitt um <b>mehr als 1 Grad</b> wärmer geworden. Der wichtigste Grund ist das <b>CO₂</b>.'),
      aufgaben: ['kurve', 'klimaWort'] },
  ],
  karten: {
    werdenForm: { t: 'Formen von werden', gen: (b) => {
      const [S, p, wer, rest] = zufall(WE_S), r = WERDEN[p], satz = S + ' ___ ' + rest + '.';
      const warum = '<b>' + esc(wer) + '</b> → <b>' + r + '</b>: ' + esc(satz.replace('___', r));
      if (b === 0) return W(lueckeSatz(satz), r, ['werde', 'wirst', 'wird', 'werden', 'werdet', 'wirdst'], warum, { consigne: ['Ergänze „werden“ in der richtigen Form.'] });
      return TL('Ergänze <b>werden</b> in der richtigen Form.', satz, r, warum, { consigne: ['Ergänze „werden“ in der richtigen Form.'] });
    } },
    futurSatz: { t: 'Präsens → Futur', gen: (b) => {
      const [pr, k] = zufall(FUTUR), n = k.length, S = k[0], w = k[1], inf = k[n - 1], mitte = k.slice(2, n - 1), r = k.join(' ') + '.';
      const verb = pr.replace(/[.]$/, '').split(' ')[S.split(' ').length];
      const warum = '<b>' + w + '</b> auf Position 2, <b>' + inf + '</b> am Ende: <b>' + esc(r) + '</b>';
      if (b === 0) return W('Wie heißt der Satz im <b>Futur</b>?<br>' + esc(pr), r, [[S, w, inf, ...mitte].join(' ') + '.', [S, WE_FALSCH[w], ...mitte, inf].join(' ') + '.', [S, w, ...mitte, verb].join(' ') + '.'], warum);
      if (b === 1) return K('Schreib im Futur: ' + esc(pr) + '<br><small>Der Satz beginnt mit „' + esc(S) + '“.</small>', k, [k.join(' ')], warum, { consigne: ['Schreib die Sätze im Futur I.'] });
      return T('Schreib im Futur I: <b>' + esc(pr) + '</b>', r, warum, { breit: true, consigne: ['Schreib die Sätze im Futur I.'] });
    } },
    werdenDrei: { t: 'werden: Zukunft, Passiv, Veränderung', gen: () => {
      const [s, i] = zufall(WDREI);
      return W('Was bedeutet <b>werden</b> hier?<br>' + esc(s), DREI[i], [], ['Am Ende steht ein Infinitiv', 'Am Ende steht ein Partizip II', 'Am Ende steht ein Adjektiv oder ein Nomen'][i] + ' → <b>' + DREI[i] + '</b>.', { optionen: DREI });
    } },
    kurve: { t: 'Diagramm lesen', gen: (b) => {
      const D = kurveDaten(), bild = kurveSvg(D.titel, D.werte), j1 = JAHRE[D.i], j2 = JAHRE[D.i + 1], w = D.werte;
      if (b < 2 && Math.random() < 0.3) {
        const max = Math.max(...w);
        if (w.filter((v) => v === max).length === 1) { const jm = String(JAHRE[w.indexOf(max)]); return W('In welchem Jahr ist der Wert am <b>höchsten</b>?', jm, JAHRE.map(String), 'Der höchste Punkt der Kurve: <b>' + jm + '</b> mit ' + max + '.', { bild }); }
      }
      const satz = 'Von ' + j1 + ' bis ' + j2 + ': Die Kurve ___.', warum = j1 + ': ' + w[D.i] + ' → ' + j2 + ': ' + w[D.i + 1] + ' → Die Kurve <b>' + D.art + '</b>.';
      if (b < 2) return W('Schau auf das Diagramm. ' + lueckeSatz(satz), D.art, [], warum, { bild, optionen: VERLAUF, consigne: ['Lies das Diagramm. Ergänze.'] });
      return TL('Schau auf das Diagramm. Ergänze: <b>steigt</b>, <b>fällt</b> oder <b>bleibt gleich</b>.', satz, D.art, warum, { bild, consigne: ['Lies das Diagramm. Ergänze.'] });
    } },
    klimaWort: { t: 'Klima-Wörter', gen: (b) => {
      const [d, w] = zufall(KLIMA);
      if (b === 0) return W('Welches Wort passt? <b>' + esc(d) + '</b>', w, KLIMA.map((x) => x[1]), '<b>' + w + '</b> = ' + esc(d) + '.');
      return W('Was bedeutet <b>' + w + '</b>?', d, KLIMA.map((x) => x[0]), '<b>' + w + '</b> = ' + esc(d) + '.');
    } },
  },
  test: () => [['werdenForm', 1], ['werdenForm', 1], ['futurSatz', 2], ['werdenDrei', 1], ['kurve', 1], ['kurve', 1], ['klimaWort', 1]],
  spiel: { t: 'Klima-Blitz', sy: '🌡', was: 'Zukunft, Passiv oder Veränderung? Klima-Wörter? Tipp schnell die richtige Antwort.', karten: ['werdenDrei', 'klimaWort', 'werdenForm'] },
};

// ---------- Etappe 5: Dinge beschreiben und Fachwörter ----------
// [Ausdruck, Präposition, Tipp]
const PRAEP = [['ein T-Shirt ___ Baumwolle', 'aus', 'Material'], ['eine Trinkflasche ___ Glas', 'aus', 'Material'], ['ein Toaster ___ den Siebzigerjahren', 'aus', 'Zeit, Herkunft'], ['Strom ___ Wind und Sonne', 'aus', 'Herkunft'],
  ['eine Jacke ___ Kapuze', 'mit', 'etwas ist dabei'], ['eine Lampe ___ einem kaputten Kabel', 'mit', 'etwas ist dabei'], ['ein Windrad ___ drei Rotorblättern', 'mit', 'etwas ist dabei'], ['eine Steckdosenleiste ___ Schalter', 'mit', 'etwas ist dabei'],
  ['ein Handy ___ Kratzer', 'ohne', 'etwas fehlt'], ['ein Joghurt ___ Plastikbecher', 'ohne', 'etwas fehlt'], ['ein Tag ___ Auto', 'ohne', 'etwas fehlt'],
  ['Schuhe ___ den Sport', 'für', 'Zweck: wozu?'], ['ein Gutschein ___ das Café', 'für', 'Zweck: wozu?'], ['ein Kurs ___ Jugendliche', 'für', 'für wen?']];
// [Teil 1, Teil 2, Wort mit Artikel, mit Fugen-Buchstabe?]
const KOMP = [['der Wind', 'das Rad', 'das Windrad'], ['die Sonne', 'die Energie', 'die Sonnenenergie', 1], ['der Strom', 'der Zähler', 'der Stromzähler'], ['die Wärme', 'die Pumpe', 'die Wärmepumpe'],
  ['der Rotor', 'das Blatt', 'das Rotorblatt'], ['die Energie', 'der Verbrauch', 'der Energieverbrauch'], ['das Glas', 'der Container', 'der Glascontainer'], ['das Papier', 'die Tonne', 'die Papiertonne'],
  ['die Steckdose', 'die Leiste', 'die Steckdosenleiste', 1], ['das Plastik', 'die Flasche', 'die Plastikflasche'], ['der Müll', 'der Eimer', 'der Mülleimer'], ['das Fahrrad', 'der Ständer', 'der Fahrradständer'],
  ['die Hitze', 'die Welle', 'die Hitzewelle'], ['der Wind', 'der Park', 'der Windpark'], ['das Wasser', 'die Kraft', 'die Wasserkraft'], ['der Kunde', 'der Service', 'der Kundenservice', 1]];
// [Satz, richtig, falsche, auch richtig beim Schreiben]
const ENERGIE = [['Wind, Sonne und Wasser gehen nicht aus. Sie sind ___.', 'erneuerbar', ['fossil', 'endlich']],
  ['Kohle, Erdöl und Erdgas sind vor Millionen von Jahren aus Pflanzen und Tieren entstanden. Man nennt sie ___ Energieträger.', 'fossile', ['erneuerbare', 'neue']],
  ['Die Vorräte von Kohle und Erdöl sind ___: Irgendwann sind sie verbraucht.', 'endlich', ['erneuerbar', 'unendlich']],
  ['Im Windrad erzeugt der ___ den Strom.', 'Generator', ['Speicher', 'Zähler', 'Akku']],
  ['Ein ___ hebt Strom für später auf, zum Beispiel eine große Batterie.', 'Speicher', ['Generator', 'Zähler', 'Stecker']],
  ['Der Wind dreht die ___ vom Windrad.', 'Rotorblätter', ['Generatoren', 'Speicher', 'Solaranlagen']],
  ['Eine ___ wandelt Sonnenlicht direkt in Strom um.', 'Solaranlage', ['Wärmepumpe', 'Steckdosenleiste', 'Biotonne']],
  ['Beim Verbrennen von Kohle, Öl und Gas entsteht ___. Dieses Gas erwärmt das Klima.', 'CO₂', ['Sauerstoff', 'Wind', 'Kompost'], ['CO2']]];
const KONSUM = [['etwas, das gerade viele gut finden', 'der Trend'], ['der Name einer Firma auf einem Produkt', 'die Marke'], ['etwas ist für kurze Zeit billiger', 'das Sonderangebot'], ['ein Papier, mit dem man einkaufen kann', 'der Gutschein'],
  ['man bezahlt jeden Monat einen Teil', 'die Ratenzahlung'], ['ein Zettel, der zeigt, was du wann gekauft hast', 'der Kassenbon'], ['schon einmal benutzt, aus zweiter Hand', 'gebraucht'],
  ['sich im Geschäft über ein kaputtes Produkt beschweren', 'reklamieren'], ['ein Produkt zurückgeben und dafür ein anderes bekommen', 'umtauschen'], ['eine Firma fragt Kunden nach ihrer Meinung zu einem Produkt', 'die Marktforschung']];
const E5 = {
  id: 'woerter', t: 'Beschreiben und Fachwörter', sy: '🔌', farbe: '#b48cff', ex: 'Teil 5', punkte: 6,
  imTest: [['Ergänze die Präposition: mit, aus, für, ohne.'], ['Welcher Artikel passt?'], ['Ergänze die Fachwörter.']],
  regeln: [
    { t: 'Dinge genau beschreiben: mit, aus, für, ohne', kurz: 'eine Lampe <b>mit</b> einem kaputten Kabel · ein T-Shirt <b>aus</b> Baumwolle · Schuhe <b>für</b> den Sport · ein Handy <b>ohne</b> Kratzer',
      html: () => lead('Eine Präposition mit Nomen <b>hinter</b> dem Nomen beschreibt es genauer. Das brauchst du zum Beispiel bei einer Reklamation.') +
        tabelle(['Präposition', 'bedeutet', 'Beispiel'], [['<b>mit</b> (+ Dativ)', 'etwas ist dabei', 'eine Jacke mit Kapuze'], ['<b>aus</b> (+ Dativ)', 'Material, Herkunft, Zeit', 'ein T-Shirt aus Baumwolle · ein Toaster aus den Siebzigerjahren'], ['<b>für</b> (+ Akkusativ)', 'Zweck: wozu? für wen?', 'Schuhe für den Sport'], ['<b>ohne</b> (+ Akkusativ)', 'etwas fehlt', 'ein Handy ohne Kratzer']]) +
        soTest('Ergänze die Präposition: mit, aus, für, ohne.', '', 'eine Jacke ' + L + ' Kapuze', 'eine Jacke <b>mit</b> Kapuze'),
      aufgaben: ['praep', 'praep'] },
    { t: 'Lange Nomen: der letzte Teil bestimmt', kurz: 'der Wind + das Rad = <b>das</b> Windrad · die Energie + der Verbrauch = <b>der</b> Energieverbrauch',
      html: () => lead('Sachtexte haben viele <b>lange Nomen</b>. Zerlege sie in Teile – dann verstehst du sie. Der <b>letzte</b> Teil sagt, was es ist, und bestimmt den Artikel.') +
        tabelle(['Teile', 'Wort'], [['der Wind + <b>das</b> Rad', '<b>das</b> Wind|rad'], ['die Energie + <b>der</b> Verbrauch', '<b>der</b> Energie|verbrauch'], ['das Papier + <b>die</b> Tonne', '<b>die</b> Papier|tonne'], ['die Steckdose + <b>die</b> Leiste', '<b>die</b> Steckdose<b>n</b>|leiste']]) +
        trick('Manchmal steht ein kleines <b>-n-</b> dazwischen: Sonne<b>n</b>energie, Steckdose<b>n</b>leiste.'),
      aufgaben: ['kompositum', 'kompositum'] },
    { t: 'Energie: erneuerbar oder fossil?', kurz: '<b>erneuerbar</b>: Wind, Sonne, Wasser (gehen nicht aus) · <b>fossil</b> und <b>endlich</b>: Kohle, Erdöl, Erdgas (CO₂!)',
      html: () => lead('Strom kommt aus verschiedenen <b>Energiequellen</b>.') +
        tabelle(['', 'erneuerbare Energien', 'fossile Energieträger'], [['Beispiele', 'Wind, Sonne, Wasser, Biomasse', 'Kohle, Erdöl, Erdgas'], ['Vorrat', 'geht nicht aus', '<b>endlich</b>: irgendwann verbraucht'], ['Klima', 'fast kein CO₂', 'beim Verbrennen entsteht <b>CO₂</b>'], ['Problem', 'ohne Wind und Sonne weniger Strom → man braucht <b>Speicher</b>', 'erwärmt das Klima']]) +
        regeln(['<b>Windrad</b>: Der Wind dreht die <b>Rotorblätter</b>, der <b>Generator</b> erzeugt Strom.', '<b>Solaranlage</b>: Sie wandelt Sonnenlicht direkt in Strom um.']) +
        soTest('Ergänze die Fachwörter.', '', 'Wind und Sonne sind ' + L + '.', 'Wind und Sonne sind <b>erneuerbar</b>.'),
      aufgaben: ['energie', 'energie'] },
    { t: 'Wörter rund ums Kaufen', kurz: 'der Trend · die Marke · das Sonderangebot · der Gutschein · die Ratenzahlung · der Kassenbon · gebraucht · reklamieren · umtauschen',
      html: () => lead('Diese Wörter brauchst du in Texten über Konsum:') +
        tabelle(['Wort', 'Bedeutung'], KONSUM.map(([d, w]) => ['<b>' + w + '</b>', esc(d)])) +
        achtung('<b>Ratenzahlung</b> klingt billig, aber am Ende zahlt man oft <b>mehr</b>. Den <b>Kassenbon</b> brauchst du für eine Reklamation – heb ihn auf!'),
      aufgaben: ['konsum', 'konsum'] },
  ],
  karten: {
    praep: { t: 'mit, aus, für, ohne', gen: (b) => {
      const [s, r, tipp] = zufall(PRAEP), warum = tipp + ' → <b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W(lueckeSatz(s) + ' <small>(' + tipp + ')</small>', r, [], warum, { optionen: ['mit', 'aus', 'für', 'ohne'], consigne: ['Ergänze die Präposition: mit, aus, für, ohne.'] });
      return TL('Ergänze: <b>mit, aus, für</b> oder <b>ohne</b>. Tipp: ' + tipp, s, r, warum, { consigne: ['Ergänze die Präposition: mit, aus, für, ohne.'] });
    } },
    kompositum: { t: 'Lange Nomen', gen: (b) => {
      const [t1, t2, wort, fuge] = zufall(KOMP), art = wort.split(' ')[0], nomen = wort.split(' ')[1];
      const warum = 'Der letzte Teil bestimmt den Artikel: <b>' + t2 + '</b> → <b>' + wort + '</b>.';
      if (b < 2 || fuge) return W(t1 + ' + ' + t2 + ' → ' + L + ' ' + nomen + '<br>Welcher Artikel passt?', art, [], warum, { optionen: ['der', 'die', 'das'], consigne: ['Welcher Artikel passt?'] });
      return T('Bilde ein Wort mit Artikel: <b>' + t1 + ' + ' + t2 + '</b>', wort, warum, { breit: true, consigne: ['Bilde zusammengesetzte Nomen.'] });
    } },
    energie: { t: 'Energie-Fachwörter', gen: (b) => {
      const [s, r, f, auch] = zufall(ENERGIE), warum = '<b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W(lueckeSatz(s), r, f, warum, { consigne: ['Ergänze die Fachwörter.'] });
      return TL('Ergänze das Fachwort.', s, [r].concat(auch || []), warum, { consigne: ['Ergänze die Fachwörter.'] });
    } },
    konsum: { t: 'Wörter rund ums Kaufen', gen: (b) => {
      const [d, w] = zufall(KONSUM);
      if (b === 0) return W('Welches Wort passt? <b>' + esc(d) + '</b>', w, KONSUM.map((x) => x[1]), '<b>' + w + '</b> = ' + esc(d) + '.');
      return W('Was bedeutet <b>' + w + '</b>?', d, KONSUM.map((x) => x[0]), '<b>' + w + '</b> = ' + esc(d) + '.');
    } },
  },
  test: () => [['praep', 1], ['praep', 1], ['kompositum', 1], ['energie', 1], ['energie', 1], ['konsum', 1]],
};

// ---------- Etappe 6: Leseverstehen ----------
const TEXTE = [
  { titel: 'Forum: Reparieren oder neu kaufen?', text: 'Jade (16): Mein Handy ist heruntergefallen. Jetzt hat der Bildschirm einen Sprung. Soll ich ein neues kaufen? · Ben (15): Ich würde es reparieren lassen. Ein neuer Bildschirm kostet etwa 80 Euro, ein neues Handy über 400 Euro. · Amira (14): Am Samstag ist im Jugendhaus Repair Café. Dort helfen Freiwillige kostenlos. Du bezahlst nur die Ersatzteile. · Jade (16): Danke! Dann gehe ich am Samstag hin. Danach kaufe ich mir eine gute Hülle.',
    rf: [['Der Bildschirm von Jades Handy hat einen Sprung.', true], ['Ben würde ein neues Handy kaufen.', false], ['Ein neuer Bildschirm kostet etwa 80 Euro.', true], ['Im Repair Café muss man für die Hilfe bezahlen.', false], ['Das Repair Café ist am Sonntag.', false], ['Jade will sich eine Hülle kaufen.', true]],
    info: [['Was ist mit Jades Handy passiert?', 'Es ist heruntergefallen.', ['Es ist ins Wasser gefallen.', 'Der Akku ist leer.', 'Es wurde gestohlen.'], ['Es ist heruntergefallen', 'heruntergefallen', 'Es ist runtergefallen', 'Der Bildschirm hat einen Sprung']],
      ['Wie viel kostet ein neues Handy?', 'Über 400 Euro.', ['Etwa 80 Euro.', 'Unter 100 Euro.', 'Nichts.'], ['über 400 Euro', 'mehr als 400 Euro', 'über 400', 'mehr als 400']],
      ['Wann geht Jade ins Repair Café?', 'Am Samstag.', ['Am Sonntag.', 'Heute.', 'Nächste Woche.'], ['am Samstag', 'Samstag']],
      ['Was bezahlt man im Repair Café?', 'Nur die Ersatzteile.', ['Die Hilfe.', 'Den Eintritt.', 'Eine neue Hülle.'], ['nur die Ersatzteile', 'die Ersatzteile', 'Ersatzteile']]] },
  { titel: 'Infoblatt: Richtig trennen in der Schule', text: 'Ab Montag stehen in jeder Klasse drei Behälter: einer für Papier, einer für Verpackungen und einer für Restmüll. Kartons bitte flach falten. Plastikflaschen und Dosen kommen zu den Verpackungen. Obstreste werden in der Kantine gesammelt und zu Kompost gemacht. Batterien dürfen nicht in die Behälter geworfen werden – bitte im Sekretariat abgeben! Jeden Freitag werden die Behälter von zwei Schülerinnen oder Schülern geleert. Fragen? Die Schülervertretung hilft gern.',
    rf: [['In jeder Klasse gibt es drei Behälter.', true], ['Kartons soll man flach falten.', true], ['Obstreste kommen in den Restmüll.', false], ['Batterien gibt man im Sekretariat ab.', true], ['Die Behälter werden jeden Montag geleert.', false], ['Plastikflaschen kommen in den Behälter für Papier.', false]],
    info: [['Was passiert mit den Obstresten?', 'Sie werden zu Kompost gemacht.', ['Sie kommen in den Restmüll.', 'Sie werden verbrannt.', 'Sie kommen zu den Verpackungen.'], ['Sie werden zu Kompost gemacht', 'zu Kompost', 'Kompost', 'Sie werden in der Kantine gesammelt']],
      ['Wo gibt man Batterien ab?', 'Im Sekretariat.', ['In der Kantine.', 'In der Klasse.', 'Im Restmüll.'], ['im Sekretariat', 'Sekretariat']],
      ['Wann werden die Behälter geleert?', 'Jeden Freitag.', ['Jeden Montag.', 'Jeden Tag.', 'Einmal im Monat.'], ['jeden Freitag', 'am Freitag', 'Freitag', 'freitags']]] },
  { titel: 'Schülerzeitung: Ein heißer Sommer', text: 'Der Sommer war wieder sehr heiß. In unserem Ort war es an zwölf Tagen über 30 Grad. Fachleute sagen: Solche Hitzewellen werden in Zukunft häufiger kommen. Der Grund ist der Klimawandel. Für die Schule bedeutet das: Wir brauchen mehr Schatten auf dem Schulhof und Wasser für alle. Die Schülervertretung schlägt vor, dass hinter der Turnhalle fünf Bäume gepflanzt werden. Bäume geben Schatten, und sie nehmen CO₂ aus der Luft auf. Die Direktion will bis Oktober antworten.',
    rf: [['Es war an zwölf Tagen über 30 Grad.', true], ['Hitzewellen werden in Zukunft seltener kommen.', false], ['Die Schülervertretung möchte Bäume pflanzen.', true], ['Die Bäume sollen vor der Kantine stehen.', false], ['Bäume nehmen CO₂ aus der Luft auf.', true], ['Die Direktion hat schon Ja gesagt.', false]],
    info: [['Was ist der Grund für die Hitzewellen?', 'Der Klimawandel.', ['Die neuen Bäume.', 'Der Schatten.', 'Der Winter.'], ['der Klimawandel', 'Klimawandel', 'Der Grund ist der Klimawandel']],
      ['Wie viele Bäume sollen gepflanzt werden?', 'Fünf.', ['Zwölf.', 'Dreißig.', 'Zwei.'], ['fünf', '5', 'fünf Bäume', '5 Bäume']],
      ['Bis wann will die Direktion antworten?', 'Bis Oktober.', ['Bis Juli.', 'Bis Freitag.', 'Bis Weihnachten.'], ['bis Oktober', 'Oktober', 'im Oktober']],
      ['Was braucht die Schule bei Hitze?', 'Mehr Schatten und Wasser.', ['Mehr Heizungen.', 'Mehr Parkplätze.', 'Mehr Hausaufgaben.'], ['mehr Schatten und Wasser', 'Schatten und Wasser', 'mehr Schatten', 'Schatten', 'Wasser für alle']]] },
  { titel: 'Bericht: Strom-Detektive im Jugendhaus', text: 'Eine Jugendgruppe hat eine Woche lang gemessen, wie viel Strom die Geräte im Jugendhaus verbrauchen. Das Ergebnis: Der alte Kühlschrank im Keller war fast leer, aber er hat am meisten Strom verbraucht. Auf Platz zwei kam die Spielkonsole, weil sie auch nachts im Standby war. Die Gruppe hat zwei Vorschläge gemacht: Der alte Kühlschrank wird abgeschaltet, und die Konsole wird mit einer Steckdosenleiste ganz ausgeschaltet. So könnte das Jugendhaus im Jahr etwa 300 Euro sparen.',
    rf: [['Die Gruppe hat einen Monat lang gemessen.', false], ['Der alte Kühlschrank hat am meisten Strom verbraucht.', true], ['Der Kühlschrank war ganz voll.', false], ['Die Konsole war auch nachts im Standby.', true], ['Die Konsole soll mit einer Steckdosenleiste ausgeschaltet werden.', true], ['Das Jugendhaus könnte etwa 3000 Euro sparen.', false]],
    info: [['Wo stand der alte Kühlschrank?', 'Im Keller.', ['In der Küche.', 'Im Büro.', 'Im Garten.'], ['im Keller', 'Keller']],
      ['Welches Gerät kam auf Platz zwei?', 'Die Spielkonsole.', ['Der Kühlschrank.', 'Das Licht.', 'Der Fernseher.'], ['die Spielkonsole', 'Spielkonsole', 'die Konsole', 'Konsole']],
      ['Wie viel Geld könnte das Jugendhaus sparen?', 'Etwa 300 Euro im Jahr.', ['Etwa 30 Euro im Jahr.', 'Etwa 3000 Euro im Jahr.', 'Nichts.'], ['etwa 300 Euro', '300 Euro', '300', 'etwa 300 Euro im Jahr', '300 Euro im Jahr']]] },
  { titel: 'Anzeige: Second-Hand-Markt', text: 'Zu klein, zu groß, nicht mehr modern? Bring deine Kleidung zum Second-Hand-Markt! Wann: Samstag, 18. Mai, von 10 bis 14 Uhr. Wo: in der Pausenhalle. Du kannst bis zu zehn Teile mitbringen. Die Kleidung muss sauber und ganz sein. Jedes Teil kostet zwei Euro. Das Geld ist für einen Schulgarten. Kleidung, die am Ende übrig bleibt, wird an eine Kleiderkammer gegeben. Dort bekommen Menschen gratis Kleidung. Organisiert von der Klasse 6P2.',
    rf: [['Der Markt ist am Samstag.', true], ['Man darf bis zu zwanzig Teile mitbringen.', false], ['Die Kleidung muss sauber sein.', true], ['Jedes Teil kostet fünf Euro.', false], ['Das Geld ist für einen Schulgarten.', true], ['Übrige Kleidung wird weggeworfen.', false]],
    info: [['Wo ist der Markt?', 'In der Pausenhalle.', ['In der Turnhalle.', 'Im Jugendhaus.', 'Auf dem Sportplatz.'], ['in der Pausenhalle', 'Pausenhalle']],
      ['Wie viel kostet ein Teil?', 'Zwei Euro.', ['Ein Euro.', 'Fünf Euro.', 'Zehn Euro.'], ['zwei Euro', '2 Euro', '2 €', 'zwei', '2']],
      ['Was passiert mit der Kleidung, die übrig bleibt?', 'Sie wird an eine Kleiderkammer gegeben.', ['Sie wird weggeworfen.', 'Sie wird verbrannt.', 'Sie wird teurer verkauft.'], ['Sie wird an eine Kleiderkammer gegeben', 'an eine Kleiderkammer', 'Kleiderkammer', 'Sie kommt in eine Kleiderkammer']]] },
];
// Drei Aufgaben hintereinander zum selben Text – wie im Test (ein Text, mehrere Fragen)
let leseZ = ganz(0, 14);
const leseText = () => TEXTE[Math.floor(leseZ++ / 3) % TEXTE.length];
const kasten = (tx) => textKasten(tx.titel, esc(tx.text).replace(/ · /g, '<br>'));
const E6 = {
  id: 'lesen', t: 'Texte lesen', sy: '📖', farbe: '#ff9f6b', ex: 'Teil 6', punkte: 10,
  imTest: [['Lies den Text. Richtig oder falsch?'], ['Lies den Text. Beantworte die Fragen.']],
  regeln: [
    { t: 'Erst die Aufgabe, dann der Text', kurz: 'Lies zuerst die Frage. Dann suchst du im Text <b>genau die Stelle</b>, die dazu passt.',
      html: () => lead('Forum, Infoblatt, Bericht oder Anzeige – du musst nicht jedes Wort verstehen. So gehst du vor:') +
        regeln(['① Lies den <b>Titel</b>: Was für ein Text ist das? Worum geht es?', '② Lies die <b>Frage</b> oder den Satz und such das <b>Schlüsselwort</b> (Zahl, Tag, Ort, Name).', '③ Lies die Stelle im Text <b>genau</b> – und vergleiche.']) +
        kasten(TEXTE[0]) + soTest('Lies den Text. Richtig oder falsch?', '', '„Ben würde ein neues Handy kaufen.“', '<b>falsch</b> – Ben würde es reparieren lassen.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Richtig oder falsch: auf kleine Wörter achten', kurz: 'Achte auf <b>Zahlen, Tage</b> und auf Wörter wie <b>nicht, mehr, weniger, nur</b>.',
      html: () => lead('Falsche Sätze sehen fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders:') +
        regeln(['Text: „etwa <b>300</b> Euro“ – Satz: „etwa <b>3000</b> Euro“ → falsch', 'Text: „Hitzewellen werden <b>häufiger</b> kommen“ – Satz: „… <b>seltener</b> kommen“ → falsch', 'Text: „Du bezahlst <b>nur</b> die Ersatzteile“ – Satz: „Man muss für die Hilfe bezahlen“ → falsch']) +
        trick('Ein Satz ist nur <b>richtig</b>, wenn <b>alles</b> stimmt.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Wo?</b> → Ort · <b>Wann?</b> → Zeit · <b>Wie viel?</b> → Zahl · <b>Warum?</b> → Grund. Antworte kurz.',
      html: () => lead('Das Fragewort sagt dir, was du im Text suchst. Eine kurze Antwort reicht:') +
        regeln(['Wo stand der Kühlschrank? – <b>Im Keller.</b>', 'Wie viel kostet ein Teil? – <b>Zwei Euro.</b>', 'Was ist der Grund für die Hitzewellen? – <b>Der Klimawandel.</b>']),
      aufgaben: ['info', 'info'] },
  ],
  karten: {
    rf: { t: 'Richtig oder falsch?', gen: () => { const tx = leseText(), [s, ok] = zufall(tx.rf); return W('„' + esc(s) + '“', ok ? 'richtig' : 'falsch', [], 'Lies im Text nach: Der Satz ist <b>' + (ok ? 'richtig' : 'falsch') + '</b>.', { text: kasten(tx), optionen: ['richtig', 'falsch'], consigne: ['Lies den Text. Richtig oder falsch?'] }); } },
    info: { t: 'Fragen zum Text', gen: (b) => {
      const tx = leseText(), [f, r, falsch, ls] = zufall(tx.info), warum = 'Im Text steht es: <b>' + esc(r) + '</b>';
      if (b < 2) return W('<b>' + esc(f) + '</b>', r, falsch, warum, { text: kasten(tx), consigne: ['Lies den Text. Beantworte die Fragen.'] });
      return T('<b>' + esc(f) + '</b>', [r, ...ls], warum, { text: kasten(tx), breit: true, aehnlich: 0.8, muster: r, consigne: ['Lies den Text. Beantworte die Fragen.'] });
    } },
  },
  test: () => [['rf', 1], ['rf', 1], ['rf', 1], ['info', 2], ['rf', 1], ['rf', 1], ['rf', 1], ['info', 2]],
};

// ---------- Etappe 7: Mein Text – Leserbrief zu einem Umweltthema ----------
const E7 = {
  id: 'text', t: 'Mein Text: Meine Meinung zur Umwelt', sy: '✍️', farbe: '#2fd3a0', ex: 'Teil 7', punkte: 8,
  imTest: [['Schreib einen Leserbrief für die Schülerzeitung zu einem Umweltthema. Schreib acht ganze Sätze: Thema, Meinung, Vorteil, Nachteil, Vorschlag, Ratschlag, was du tun wirst, Schluss.']],
  regeln: [{ t: 'So schreibst du deine Meinung', kurz: '',
    html: () => lead('Im Test schreibst du einen kurzen Leserbrief: Du sagst deine Meinung und begründest sie. Hier baust du ihn <b>einmal</b> – dann lernst du ihn, bis er sitzt.') +
      textKasten('Beispiel: Lina schreibt an die Schülerzeitung', 'Ich schreibe zum Thema Plastikflaschen in der Schule. Ich finde, dass wir weniger Plastik benutzen sollten. Ein Vorteil ist, dass weniger Müll entsteht. Ein Nachteil ist, dass man die Trinkflasche jeden Tag mitnehmen muss. Unsere Schule könnte einen Trinkbrunnen aufstellen. Ihr solltet eine Trinkflasche mitbringen. In Zukunft werde ich keine Plastikflaschen mehr kaufen. Insgesamt finde ich, dass kleine Schritte viel helfen.') +
      regeln(['Nach <b>dass</b> steht das Verb am Ende: …, dass wir weniger Plastik benutzen <b>sollten</b>.', 'Vorschlag: Unsere Schule <b>könnte</b> … · Ratschlag: Ihr <b>solltet</b> … · Zukunft: Ich <b>werde</b> … – der Infinitiv steht am Ende.', 'Jeder Satz beginnt mit einem <b>Großbuchstaben</b> und endet mit einem <b>Punkt</b>.']) +
      achtung('Schreib sachlich und freundlich – auch wenn andere eine andere Meinung haben.') }],
  schreiben: {
    consigne: ['Schreib deine Meinung zu einem Umweltthema. Schreib einen ganzen Satz.'],
    merken: ['Ich schreibe zum Thema … · Ich finde, dass … (Verb am Ende)', 'Ein Vorteil ist, dass … · Ein Nachteil ist, dass …', 'Unsere Schule könnte … · Ihr solltet … · In Zukunft werde ich … · Insgesamt finde ich, dass …'],
    felder: [
      { id: 'thema', frage: 'Zu welchem Thema schreibst du?', vor: 'Ich schreibe zum Thema', beispiele: ['Plastikflaschen in der Schule', 'Reparieren statt wegwerfen', 'Energie sparen im Winter', 'Second-Hand-Kleidung'], muss: 'thema|geht|schreibe' },
      { id: 'meinung', frage: 'Was ist deine Meinung?', vor: 'Ich finde, dass', beispiele: ['wir weniger Plastik benutzen sollten', 'man kaputte Sachen öfter reparieren sollte', 'Second-Hand eine gute Idee ist', 'wir in der Schule Energie sparen müssen'], muss: 'finde|meine|denke|meinung' },
      { id: 'vorteil', frage: 'Welchen Vorteil gibt es?', vor: 'Ein Vorteil ist, dass', beispiele: ['man Geld spart', 'weniger Müll entsteht', 'man Energie spart', 'es gut für das Klima ist'], muss: 'vorteil|dafür|weil' },
      { id: 'nachteil', frage: 'Welchen Nachteil gibt es?', vor: 'Ein Nachteil ist, dass', beispiele: ['eine Reparatur manchmal länger dauert', 'gebrauchte Sachen manchmal Kratzer haben', 'man die Trinkflasche jeden Tag mitnehmen muss'], muss: 'nachteil|dagegen|aber' },
      { id: 'vorschlag', frage: 'Was könnte deine Schule tun?', vor: 'Unsere Schule könnte', beispiele: ['einen Trinkbrunnen aufstellen', 'ein Repair Café organisieren', 'einen Second-Hand-Markt machen', 'mehr Fahrradständer bauen'], muss: 'könnte|sollte|würde|wäre' },
      { id: 'rat', frage: 'Welchen Ratschlag gibst du deinen Mitschülerinnen und Mitschülern?', vor: 'Ihr solltet', beispiele: ['eine Trinkflasche mitbringen', 'das Licht ausmachen', 'kaputte Sachen reparieren lassen', 'öfter mit dem Rad kommen'], muss: 'solltet|sollte|würde|könnt' },
      { id: 'zukunft', frage: 'Was wirst du selbst tun?', vor: 'In Zukunft werde ich', beispiele: ['eine Trinkflasche benutzen', 'weniger Kleidung kaufen', 'öfter mit dem Bus fahren', 'Geräte ganz ausschalten'], muss: 'werde|will|möchte' },
      { id: 'schluss', frage: 'Was sagst du zum Schluss?', vor: 'Insgesamt finde ich, dass', beispiele: ['kleine Schritte viel helfen', 'jeder etwas für die Umwelt tun kann', 'wir zusammen viel schaffen können'], muss: 'insgesamt|finde|schluss' },
    ],
  },
};

export default {
  code: 'TEST-DE8', fach: 'de', nr: 8, titel: 'Konsum, Umwelt und Klima', thema: 'Konjunktiv II (würde, hätte, wäre), Ratschläge und Meinung, Passiv, Futur, Fachwörter, Texte über Konsum, Umwelt und Klima', a1: '#2e9e5b', a2: '#7dffb0', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6, E7],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Rucksack „Klima“', { art: 'ruecken', sy: '🌍', wert: 'rucksack', farbe: '#2e9e5b' }],
};
