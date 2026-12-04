// Prüfungs-Training Deutsch · Modul 2 „Stadt, Sport und große Ideen“ (A1+/A2.1: fremde Stadt, Erfindungen, kurze Biografien, Sport)
// Inhalte: Modulheft tools/hefte/inhalt/deutsch-m2.mjs (Stadtplan, Imperativ, zusammengesetzte Nomen, Satzzeichen,
// Perfekt mit haben und sein, Jahreszahlen und Biografien, Aussehen, Pronomen erkennen).
// 7 Etappen = 7 Teile des Tests, zusammen 60 Punkte. Stufe 0 = antippen, Stufe 1 = antippen oder Kacheln, ab Stufe 2 = selbst schreiben.
// Personen und Texte: ausgedacht.
import { esc, zufall, mischen, ganz, wahlAus, zahlWort, lead, achtung, trick, regeln, soTest, tabelle, textKasten } from './pruefung-hilfe.js';

const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [].concat(loesung).map(String), warum, ...x });
const K = (frage, kacheln, loesungen, warum, x = {}) => ({ typ: 'kacheln', frage, kacheln: mischen(kacheln), folge: kacheln, loesungen: [].concat(loesungen), warum, ...x });
const L = '<span class="pf-luecke">___</span>';
const lueckeSatz = (s) => esc(s).replace('___', L);
const teile = (s) => { const i = s.indexOf('___'); return { vor: s.slice(0, i).trim(), nach: s.slice(i + 3).trim() }; };
// Lückensatz zum Schreiben: Die Frage ist nur der Hinweis, der Satz steht um das Eingabefeld herum
const TL = (hinweis, satz, r, warum, x = {}) => T(hinweis, r, warum, { ...teile(satz), breit: true, ...x });
const gross = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- Etappe 1: Imperativ und Wege in der Stadt ----------
// [Verb, du-Form, Satz, richtige Formen, falsche Formen, Hinweis]
const IMP_DU = [
  ['gehen', 'du gehst', '___ geradeaus!', ['Geh', 'Gehe'], ['Gehst', 'Geht', 'Gehen'], ''], ['kommen', 'du kommst', '___ bitte mit!', ['Komm', 'Komme'], ['Kommst', 'Kommt', 'Kommen'], ''],
  ['machen', 'du machst', '___ eine Pause!', ['Mach', 'Mache'], ['Machst', 'Macht', 'Machen'], ''], ['warten', 'du wartest', '___ hier auf mich!', ['Warte'], ['Wartest', 'Wartet', 'Warten'], 'Nach -t kommt ein -e: Warte!'],
  ['nehmen', 'du nimmst', '___ den Bus Nummer 3!', ['Nimm'], ['Nehm', 'Nimmst', 'Nehme'], 'Das i von „du nimmst“ bleibt.'], ['lesen', 'du liest', '___ das Schild!', ['Lies'], ['Les', 'Liest', 'Lese'], 'Das ie von „du liest“ bleibt.'],
  ['sein', 'du bist', '___ bitte leise!', ['Sei'], ['Bist', 'Seid', 'Sein'], 'sein ist ganz anders: Sei!'], ['fahren', 'du fährst', '___ langsam!', ['Fahr', 'Fahre'], ['Fähr', 'Fährst', 'Fährt'], 'Das ä fällt weg: Fahr!'],
  ['trinken', 'du trinkst', '___ etwas Wasser!', ['Trink', 'Trinke'], ['Trinkst', 'Trinkt', 'Trinken'], ''], ['geben', 'du gibst', '___ mir bitte den Stadtplan!', ['Gib'], ['Geb', 'Gibst', 'Gebe'], 'Das i von „du gibst“ bleibt.'],
  ['aufschreiben', 'du schreibst auf', '___ den Namen auf!', ['Schreib', 'Schreibe'], ['Schreibst', 'Schreibt', 'Aufschreib'], 'Der kleine Teil „auf“ steht am Ende.'], ['zählen', 'du zählst', '___ die Eiscafés!', ['Zähl', 'Zähle'], ['Zählst', 'Zählt', 'Zählen'], ''],
];
// [ihr|Sie, Verb, Form im Satz, Satz, richtig, falsche]
const IMP_IS = [
  ['ihr', 'gehen', 'ihr geht', '___ immer geradeaus!', 'Geht', ['Gehen', 'Gehst', 'Geh']], ['ihr', 'abbiegen', 'ihr biegt ab', '___ dann links ab!', 'Biegt', ['Biegen', 'Biegst', 'Abbiegt']],
  ['ihr', 'sein', 'ihr seid', '___ bitte leise!', 'Seid', ['Seit', 'Sind', 'Sei']], ['ihr', 'lesen', 'ihr lest', '___ das Schild!', 'Lest', ['Liest', 'Lies', 'Lesen']],
  ['ihr', 'warten', 'ihr wartet', '___ dort auf Frau Sommer!', 'Wartet', ['Warte', 'Warten', 'Wartest']], ['ihr', 'vergessen', 'ihr vergesst', '___ eure Antworten nicht!', 'Vergesst', ['Vergisst', 'Vergiss', 'Vergessen']],
  ['Sie', 'gehen', 'Sie gehen', '___ Sie hier geradeaus!', 'Gehen', ['Geht', 'Gehst', 'Geh']], ['Sie', 'nehmen', 'Sie nehmen', '___ Sie den Bus Nummer 3!', 'Nehmen', ['Nehmt', 'Nimm', 'Nimmt']],
  ['Sie', 'warten', 'Sie warten', '___ Sie bitte hier!', 'Warten', ['Wartet', 'Warte', 'Wartest']], ['Sie', 'sein', 'Sie sind', '___ Sie bitte pünktlich!', 'Seien', ['Sind', 'Seid', 'Sei']],
  ['Sie', 'anrufen', 'Sie rufen an', '___ Sie Ihre Lehrerin an!', 'Rufen', ['Ruft', 'Ruf', 'Anrufen']], ['Sie', 'abbiegen', 'Sie biegen ab', '___ Sie an der Ampel rechts ab!', 'Biegen', ['Biegt', 'Bieg', 'Abbiegen']],
];
// [Aussage, Imperativ (richtige Varianten), falsche Sätze]
const UMFORM = [
  ['Du gehst geradeaus.', ['Geh geradeaus!', 'Gehe geradeaus!'], ['Gehst geradeaus!', 'Du geh geradeaus!', 'Geht du geradeaus!']],
  ['Ihr biegt links ab.', ['Biegt links ab!'], ['Abbiegt links!', 'Biegen links ab!', 'Ihr biegt ab links!']],
  ['Sie nehmen den Bus Nummer 3.', ['Nehmen Sie den Bus Nummer 3!'], ['Nehmen den Bus Nummer 3!', 'Nimm Sie den Bus Nummer 3!', 'Nehmt Sie den Bus Nummer 3!']],
  ['Du bist pünktlich.', ['Sei pünktlich!'], ['Bist pünktlich!', 'Sein pünktlich!', 'Du sei pünktlich!']],
  ['Du nimmst den Stadtplan.', ['Nimm den Stadtplan!'], ['Nehm den Stadtplan!', 'Nimmst den Stadtplan!', 'Du nimm den Stadtplan!']],
  ['Ihr wartet am Brunnen.', ['Wartet am Brunnen!'], ['Warten am Brunnen!', 'Ihr warten am Brunnen!', 'Wartest am Brunnen!']],
  ['Du kommst mit.', ['Komm mit!', 'Komme mit!'], ['Kommst mit!', 'Mit komm!', 'Du komm mit!']],
  ['Sie warten hier.', ['Warten Sie hier!'], ['Warten hier!', 'Wartet Sie hier!', 'Warte Sie hier!']],
  ['Du liest das Schild.', ['Lies das Schild!'], ['Les das Schild!', 'Liest das Schild!', 'Du lies das Schild!']],
  ['Ihr seid leise.', ['Seid leise!'], ['Seit leise!', 'Sind leise!', 'Sein leise!']],
  ['Du fährst langsam.', ['Fahr langsam!', 'Fahre langsam!'], ['Fähr langsam!', 'Fährst langsam!', 'Du fahr langsam!']],
  ['Ihr geht am Dom vorbei.', ['Geht am Dom vorbei!'], ['Vorbeigeht am Dom!', 'Gehen am Dom vorbei!', 'Geht am Dom vorbeigehen!']],
];
// [Satz, richtig, Grund, Optionen, weitere richtige Antworten]
const WO = [
  ['Der Brunnen steht ___ Hauptmarkt.', 'am', 'der Hauptmarkt (ein Platz) → am', ['am', 'an der', 'im'], ['auf dem']], ['Die Jugendherberge liegt ___ Mosel.', 'an der', 'die Mosel (ein Fluss) → an der', ['an der', 'in der', 'am'], []],
  ['Viele Geschäfte sind ___ Simeonstraße.', 'in der', 'die Simeonstraße → in der', ['in der', 'im', 'am'], []], ['Der Dom liegt ___ Planquadrat D2.', 'im', 'das Planquadrat → im', ['im', 'am', 'in der'], []],
  ['Das Eiscafé ist ___ Fleischstraße.', 'in der', 'die Fleischstraße → in der', ['in der', 'im', 'am'], []], ['Die Kaiserthermen liegen ___ Planquadrat E4.', 'im', 'das Planquadrat → im', ['im', 'am', 'an der'], []],
  ['Trier liegt ___ Mosel.', 'an der', 'die Mosel (ein Fluss) → an der', ['an der', 'in der', 'im'], []], ['Am Abend sitzen wir ___ Ufer.', 'am', 'das Ufer → am', ['am', 'im', 'an der'], []],
  ['Wir treffen uns ___ Porta Nigra.', 'an der', 'die Porta Nigra (ein Tor) → an der', ['an der', 'am', 'im'], []], ['Die Tourist-Information ist ___ Planquadrat C1.', 'im', 'das Planquadrat → im', ['im', 'am', 'in der'], []],
];
const E1 = {
  id: 'weg', t: 'Imperativ und Wege', sy: '🗺', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 8,
  imTest: [['Ergänze den Imperativ.'], ['Mach aus dem Satz einen Imperativ.'], ['Ergänze: am, an der, in der, im.']],
  regeln: [
    { t: 'Der Imperativ mit du', kurz: 'du gehst → <b>Geh!</b> · du kommst → <b>Komm!</b> – ohne -st, ohne „du“, das Verb steht vorn.',
      html: () => lead('Mit dem <b>Imperativ</b> sagst du jemandem, was er tun soll – zum Beispiel bei einer Wegbeschreibung. Für <b>du</b> nimmst du die du-Form ohne <b>-st</b> und ohne <b>du</b>.') +
        tabelle(['Verb', 'du …', 'Imperativ'], [['gehen', 'du geh<s>st</s>', '<b>Geh!</b>'], ['kommen', 'du komm<s>st</s>', '<b>Komm!</b>'], ['warten', 'du wartest', '<b>Warte!</b>'], ['nehmen', 'du nimmst', '<b>Nimm!</b>'], ['lesen', 'du liest', '<b>Lies!</b>'], ['fahren', 'du fährst', '<b>Fahr!</b>'], ['sein', 'du bist', '<b>Sei!</b>']]) +
        achtung('Das <b>i</b> oder <b>ie</b> bleibt: Nimm! Lies! Gib! – aber das <b>ä</b> fällt weg: Fahr! (nicht: Fähr!)') +
        soTest('Ergänze den Imperativ.', '', 'Du sagst zu Noah: ' + L + ' geradeaus! (gehen)', '<b>Geh</b> geradeaus!'),
      aufgaben: ['impDu', 'impDu', 'umformen'] },
    { t: 'Der Imperativ mit ihr und Sie', kurz: 'ihr geht → <b>Geht!</b> · Sie gehen → <b>Gehen Sie!</b> · sein: <b>Sei! Seid! Seien Sie!</b>',
      html: () => lead('Sprichst du mit <b>mehreren Freunden</b>, nimmst du die ihr-Form ohne „ihr“. Sprichst du <b>höflich</b> mit Erwachsenen, steht „Sie“ direkt nach dem Verb.') +
        tabelle(['', 'du', 'ihr', 'Sie'], [['gehen', 'Geh!', '<b>Geht!</b>', '<b>Gehen Sie!</b>'], ['kommen', 'Komm!', '<b>Kommt!</b>', '<b>Kommen Sie!</b>'], ['lesen', 'Lies!', '<b>Lest!</b>', '<b>Lesen Sie!</b>'], ['sein', 'Sei leise!', '<b>Seid</b> leise!', '<b>Seien Sie</b> leise!']]) +
        trick('Mit <b>bitte</b> klingt es freundlicher: Komm <b>bitte</b> mit! Warten Sie <b>bitte</b> hier!') +
        achtung('ihr <b>seid</b> mit d – nicht „seit“. Bei Sie fehlt das „Sie“ nie: <b>Gehen Sie</b> geradeaus!'),
      aufgaben: ['impForm', 'impForm', 'umformen'] },
    { t: 'Verben mit zwei Teilen', kurz: 'ab|biegen: <b>Biegt</b> links <b>ab</b>! · vorbei|gehen: <b>Geh</b> am Dom <b>vorbei</b>! Der kleine Teil steht am Ende.',
      html: () => lead('Manche Verben haben zwei Teile. Im Imperativ steht der Hauptteil vorn und der kleine Teil <b>ganz am Ende</b>.') +
        tabelle(['Verb', 'Imperativ'], [['ab|biegen', '<b>Bieg</b> an der Ampel links <b>ab</b>!'], ['vorbei|gehen', '<b>Geht</b> am Dom <b>vorbei</b>!'], ['an|rufen', '<b>Rufen Sie</b> Ihre Lehrerin <b>an</b>!'], ['auf|schreiben', '<b>Schreibt</b> den Namen <b>auf</b>!']]) +
        regeln(['geradeaus ↑ · links ← · rechts →', 'Geht <b>bis zum</b> Hauptmarkt. · Geh <b>bis zur</b> Mosel.']) +
        soTest('Mach aus dem Satz einen Imperativ.', '', 'Ihr biegt links ab.', '<b>Biegt</b> links <b>ab</b>!'),
      aufgaben: ['umformen', 'impForm'] },
    { t: 'Wo ist das? am, an der, in der, im', kurz: '<b>am</b> Hauptmarkt · <b>an der</b> Mosel · <b>in der</b> Simeonstraße · <b>im</b> Planquadrat C1',
      html: () => lead('Mit dem Stadtplan sagst du, wo etwas liegt. Lern die Ausdrücke wie Bausteine:') +
        tabelle(['', 'Beispiel'], [['<b>am</b> (der / das)', 'Der Brunnen steht <b>am</b> Hauptmarkt. · <b>am</b> Ufer'], ['<b>an der</b> (die)', 'Trier liegt <b>an der</b> Mosel. · <b>an der</b> Porta Nigra'], ['<b>in der</b> + Straße', 'Das Eiscafé ist <b>in der</b> Fleischstraße.'], ['<b>im</b> + Planquadrat', 'Der Dom liegt <b>im</b> Planquadrat D2.']]) +
        trick('Ein <b>Planquadrat</b> hat einen Buchstaben und eine Zahl: C1. Finger auf den Buchstaben oben, dann nach unten bis zur Zahl.') +
        achtung('<b>am</b> = an dem, <b>im</b> = in dem.'),
      aufgaben: ['wo', 'wo'] },
  ],
  karten: {
    impDu: { t: 'Imperativ mit du', gen: (b) => {
      const [v, du, satz, r, f, h] = zufall(IMP_DU), warum = esc(du) + ' → <b>' + esc(satz.replace('___', r[0])) + '</b> – ohne -st, ohne „du“.' + (h ? ' ' + esc(h) : '');
      if (b < 2) return W('Du sagst zu Noah: ' + lueckeSatz(satz) + ' <small>(' + v + ')</small>', r[0], f, warum, { consigne: ['Ergänze den Imperativ.'] });
      return TL('Du sagst zu Noah (<b>du</b>). Ergänze den Imperativ von <b>' + v + '</b>.', satz, r, warum, { consigne: ['Ergänze den Imperativ.'] });
    } },
    impForm: { t: 'Imperativ mit ihr und Sie', gen: (b) => {
      const [p, v, form, satz, r, f] = zufall(IMP_IS), wem = p === 'ihr' ? 'Frau Sommer sagt zur Klasse (<b>ihr</b>):' : 'Du sprichst höflich mit einer Frau (<b>Sie</b>):';
      const warum = esc(form) + ' → <b>' + esc(satz.replace('___', r)) + '</b>' + (p === 'ihr' ? ' – ohne „ihr“.' : ' – „Sie“ steht direkt nach dem Verb.');
      if (b < 2) return W(wem + ' ' + lueckeSatz(satz) + ' <small>(' + v + ')</small>', r, f, warum, { consigne: ['Ergänze den Imperativ.'] });
      return TL(wem + ' Ergänze den Imperativ von <b>' + v + '</b>.', satz, r, warum, { consigne: ['Ergänze den Imperativ.'] });
    } },
    umformen: { t: 'Aus dem Satz einen Imperativ machen', gen: (b) => {
      const [a, r, f] = zufall(UMFORM), warum = 'Das Verb kommt nach vorn, „du“ und „ihr“ fallen weg, „Sie“ bleibt: <b>' + esc(r[0]) + '</b>';
      if (b < 2) return W('Mach einen Imperativ: <b>' + esc(a) + '</b>', r[0], f, warum);
      return T('Mach einen Imperativ: <b>' + esc(a) + '</b>', r, warum, { breit: true, consigne: ['Mach aus dem Satz einen Imperativ.'] });
    } },
    wo: { t: 'am, an der, in der, im', gen: (b) => {
      const [s, r, grund, opt, alt] = zufall(WO), warum = grund + ': <b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W(lueckeSatz(s), r, [], warum, { optionen: mischen(opt), consigne: ['Ergänze: am, an der, in der, im.'] });
      return TL('Ergänze: <b>am, an der, in der</b> oder <b>im</b>.', s, [r, ...alt], warum, { consigne: ['Ergänze: am, an der, in der, im.'] });
    } },
  },
  test: () => [['impDu', 1], ['impDu', 1], ['impForm', 1], ['impForm', 1], ['umformen', 2], ['wo', 1], ['wo', 1]],
  spiel: { t: 'Imperativ-Blitz', sy: '⚡', was: 'Geh! Geht! Gehen Sie! Tipp schnell die richtige Form.', karten: ['impDu', 'impForm', 'wo'] },
};

// ---------- Etappe 2: Wörter und Sätze ----------
// [Teil 1, Teil 2, neues Wort] – das letzte Wort bestimmt den Artikel
const KOMPOSITA = [['die Stadt', 'der Plan', 'Stadtplan'], ['das Haus', 'die Aufgabe', 'Hausaufgabe'], ['die Schule', 'das Heft', 'Schulheft'], ['das Rad', 'die Tour', 'Radtour'], ['die Schule', 'der Bus', 'Schulbus'],
  ['der Gast', 'die Familie', 'Gastfamilie'], ['der Mittag', 'das Essen', 'Mittagessen'], ['der Winter', 'die Jacke', 'Winterjacke'], ['die Hand', 'der Schuh', 'Handschuh'], ['der Apfel', 'der Saft', 'Apfelsaft'],
  ['die Klasse', 'das Zimmer', 'Klassenzimmer'], ['der Zahn', 'die Bürste', 'Zahnbürste'], ['das Spiel', 'der Platz', 'Spielplatz'], ['die Bahn', 'der Hof', 'Bahnhof'], ['die Jugend', 'die Herberge', 'Jugendherberge'],
  ['das Gemüse', 'die Suppe', 'Gemüsesuppe'], ['der Geburtstag', 'der Kuchen', 'Geburtstagskuchen'], ['die Schule', 'die Tasche', 'Schultasche'], ['das Glas', 'die Flasche', 'Glasflasche'], ['der Regen', 'die Jacke', 'Regenjacke']];
const SATZART = [['Der Bus fährt um drei', 'Aussage'], ['Wann fährt der Bus', 'W-Frage'], ['Fährt der Bus um drei', 'Ja-/Nein-Frage'], ['Komm mit', 'Aufforderung'], ['Wo ist mein Handy', 'W-Frage'],
  ['Hast du mein Handy gesehen', 'Ja-/Nein-Frage'], ['Ruf mich bitte an', 'Aufforderung'], ['Die Kellnerin schickt es mit der Post', 'Aussage'], ['Ich habe es im Café vergessen', 'Aussage'], ['Woher kommt Leonie', 'W-Frage'],
  ['Kommst du mit ins Kino', 'Ja-/Nein-Frage'], ['Wartet bitte hier', 'Aufforderung'], ['Morgen fahren wir nach Hause', 'Aussage'], ['Mach die Musik leiser', 'Aufforderung'], ['Wer hat meine Jacke', 'W-Frage'], ['Habt ihr Hunger', 'Ja-/Nein-Frage']];
const ART_Z = { Aussage: 'Aussage → .', 'W-Frage': 'W-Frage → ?', 'Ja-/Nein-Frage': 'Ja-/Nein-Frage → ?', Aufforderung: 'Aufforderung → !' };
const ART_W = { Aussage: 'Das Verb steht an Position 2, es gibt kein Fragewort.', 'W-Frage': 'Am Anfang steht ein Fragewort (wer, wo, wann …).', 'Ja-/Nein-Frage': 'Das Verb steht vorn, danach kommt die Person.', Aufforderung: 'Das Verb steht vorn, ohne „du“ oder „ihr“ – ein Imperativ.' };
// Kurze Texte ohne Satzzeichen: a = Aussage, f = Frage, i = Aufforderung (jeder Text hat eine Frage)
const TEXTE_Z = [[['wo ist Jana', 'f'], ['sie ist im Bus', 'a'], ['komm schnell', 'i']], [['hast du Hunger', 'f'], ['ich habe noch Chips', 'a']], [['wann fährt der Zug', 'f'], ['er fährt um drei', 'a']],
  [['ich finde mein Handy nicht', 'a'], ['hast du es gesehen', 'f']], [['wir sind in Trier', 'a'], ['kommst du auch', 'f']], [['wo ist die Porta Nigra', 'f'], ['geh hier geradeaus', 'i']],
  [['das Eis ist lecker', 'a'], ['möchtest du auch eins', 'f']], [['wer hat meine Jacke', 'f'], ['ich suche sie schon lange', 'a']], [['warte bitte hier', 'i'], ['wo ist der Stadtplan', 'f']]];
const ZEICHEN = { a: '.', f: '?', i: '!' };
const bauText = (t, z, gross1 = true, grossRest = true) => t.map(([s, art], i) => ((i === 0 ? gross1 : grossRest) ? gross(s) : s) + z(art)).join(' ');
const E2 = {
  id: 'woerter', t: 'Lange Wörter, Satzzeichen', sy: '🧩', farbe: '#ffd166', ex: 'Teil 2', punkte: 8,
  imTest: [['Schreib das neue Wort mit Artikel.'], ['Setze die Satzzeichen. Achte auf große Buchstaben.']],
  regeln: [
    { t: 'Zusammengesetzte Nomen', kurz: 'die Stadt + der <b>Plan</b> = <b>der</b> Stadtplan – das <b>letzte</b> Wort bestimmt den Artikel.',
      html: () => lead('Aus zwei Wörtern wird ein neues: Stadt + Plan = Stadtplan. Das erste Wort sagt, <b>was für ein</b> Plan es ist: ein Plan von der Stadt.') +
        tabelle(['Teil 1', 'Teil 2', 'neues Wort'], [['das Haus', 'die Aufgabe', '<b>die</b> Hausaufgabe'], ['die Schule', 'das Heft', '<b>das</b> Schulheft'], ['das Rad', 'die Tour', '<b>die</b> Radtour'], ['der Mittag', 'das Essen', '<b>das</b> Mittagessen']]) +
        trick('Schau immer auf das <b>Ende</b> vom Wort: Schul<b>heft</b> → das Heft → <b>das</b> Schulheft.') +
        soTest('Schreib das Wort mit Artikel.', '', 'die Schule + der Bus = ' + L, '<b>der</b> Schulbus'),
      aufgaben: ['artikel', 'artikel', 'bauen'] },
    { t: 'Zusammen schreiben – nur vorn groß', kurz: 'Man schreibt <b>zusammen</b>, nur der Anfang ist groß: die Winter<b>j</b>acke. Manchmal kommt etwas dazwischen: Klasse<b>n</b>zimmer, Geburtstag<b>s</b>kuchen.',
      html: () => lead('Das neue Wort ist <b>ein</b> Wort. Du schreibst es ohne Leerzeichen, und nur der erste Buchstabe ist groß.') +
        regeln(['die Winterjacke – nicht: die Winter Jacke, nicht: die WinterJacke', 'die Schul<s>e</s> + der Bus → der Schulbus (das e fällt weg)', 'die Klasse → das Klasse<b>n</b>zimmer · der Geburtstag → der Geburtstag<b>s</b>kuchen']) +
        achtung('Auch Verben und Adjektive bauen mit: die <b>Fahr</b>karte (fahren), die <b>Groß</b>stadt (groß).'),
      aufgaben: ['bauen', 'bauen'] },
    { t: 'Satzarten und Satzzeichen', kurz: 'Aussage <b>.</b> · W-Frage <b>?</b> · Ja-/Nein-Frage <b>?</b> · Aufforderung <b>!</b> – danach geht es <b>groß</b> weiter.',
      html: () => lead('Die Stellung vom Verb zeigt dir, was für ein Satz es ist – und welches Zeichen ans Ende kommt.') +
        tabelle(['Satzart', 'Verb', 'Zeichen', 'Beispiel'], [['Aussage', 'Position 2', '<b>.</b>', 'Der Bus fährt um drei.'], ['W-Frage', 'Position 2', '<b>?</b>', 'Wann fährt der Bus?'], ['Ja-/Nein-Frage', 'Position 1', '<b>?</b>', 'Fährt der Bus um drei?'], ['Aufforderung', 'Position 1', '<b>!</b>', 'Komm mit!']]) +
        achtung('Nach <b>. ? !</b> beginnt ein neuer Satz – mit einem <b>großen</b> Buchstaben.') +
        trick('Lies den Text leise vor. Wo deine Stimme eine Pause macht, endet oft ein Satz.') +
        soTest('Setze die Satzzeichen. Achte auf große Buchstaben.', '', 'hast du Hunger ich habe noch Chips', 'Hast du Hunger? Ich habe noch Chips.'),
      aufgaben: ['satzart', 'satzart', 'schreibung'] },
  ],
  karten: {
    artikel: { t: 'Der Artikel vom neuen Wort', gen: (b) => {
      const [a, c, w] = zufall(KOMPOSITA), art = c.split(' ')[0], warum = 'Das <b>letzte</b> Wort bestimmt den Artikel: ' + c + ' → <b>' + art + ' ' + w + '</b>.';
      if (b < 2) return W('<b>' + a + ' + ' + c + '</b> = ' + L + ' ' + w, art, [], warum, { optionen: ['der', 'die', 'das'], consigne: ['Welcher Artikel passt?'] });
      return TL('Schreib den Artikel. (' + a + ' + ' + c + ')', '___ ' + w, art, warum, { breit: false, consigne: ['Schreib das neue Wort mit Artikel.'] });
    } },
    bauen: { t: 'Wörter zusammenbauen', gen: (b) => {
      const [a, c, w] = zufall(KOMPOSITA), art = c.split(' ')[0], r = art + ' ' + w, n1 = a.split(' ')[1], n2 = c.split(' ')[1];
      const warum = a + ' + ' + c + ' = <b>' + r + '</b>. Zusammen schreiben, nur vorn groß – und das letzte Wort bestimmt den Artikel.';
      if (b < 2) return W('<b>' + a + ' + ' + c + '</b> = ?', r, ['der', 'die', 'das'].filter((x) => x !== art).map((x) => x + ' ' + w).concat([art + ' ' + n1 + ' ' + n2, art + ' ' + n1 + n2]).filter((x) => x !== r), warum);
      return T('Bilde das neue Wort mit Artikel: <b>' + a + ' + ' + c + '</b>', r, warum, { breit: true, consigne: ['Schreib das neue Wort mit Artikel.'] });
    } },
    satzart: { t: 'Satzart und Satzzeichen', gen: () => {
      const [s, art] = zufall(SATZART), z = ART_Z[art].slice(-1);
      return W('Was für ein Satz ist das – und welches Zeichen kommt ans Ende?<br><b>' + esc(s) + ' …</b>', ART_Z[art], [], ART_W[art] + ' → <b>' + esc(s) + z + '</b>', { optionen: Object.values(ART_Z) });
    } },
    schreibung: { t: 'Satzzeichen und Großschreibung', gen: (b) => {
      const t = zufall(TEXTE_Z), r = bauText(t, (a) => ZEICHEN[a]), roh = t.map((x) => x[0]).join(' ');
      const warum = 'Fragen enden mit <b>?</b>, Aussagen mit <b>.</b>, Aufforderungen mit <b>!</b> – danach geht es groß weiter: <b>' + esc(r) + '</b>';
      if (b < 2) return W('Welcher Text ist richtig geschrieben?<br><small>' + esc(roh) + '</small>', r, [bauText(t, (a) => ZEICHEN[a], true, false), bauText(t, (a) => (a === 'f' ? '.' : a === 'a' ? '?' : '.')), bauText(t, (a) => ZEICHEN[a], false, true)], warum);
      return T('Schreib den Text richtig ab: mit Satzzeichen und großen Buchstaben.<br><b>' + esc(roh) + '</b>', r, warum, { breit: true, gross: true, consigne: ['Setze die Satzzeichen. Achte auf große Buchstaben.'] });
    } },
  },
  test: () => [['artikel', 1], ['artikel', 1], ['bauen', 1], ['bauen', 1], ['satzart', 1], ['satzart', 1], ['schreibung', 2]],
  spiel: { t: 'Wort-Blitz', sy: '🧩', was: 'der, die oder das? Punkt oder Fragezeichen? Tipp schnell.', karten: ['artikel', 'satzart'] },
};

// ---------- Etappe 3: Perfekt mit haben ----------
const HABEN = { ich: 'habe', du: 'hast', er: 'hat', sie: 'hat', es: 'hat', wir: 'haben', ihr: 'habt', 'sie (viele)': 'haben' };
const SEIN = { ich: 'bin', du: 'bist', er: 'ist', sie: 'ist', es: 'ist', wir: 'sind', ihr: 'seid', 'sie (viele)': 'sind' };
const H2S = { habe: 'bin', hast: 'bist', hat: 'ist', haben: 'sind', habt: 'seid', bin: 'habe', bist: 'hast', ist: 'hat', sind: 'haben', seid: 'habt' };
const HABEN_S = [['Ich', 'ich', 'Fußball gespielt'], ['Du', 'du', 'ein Foto gemacht'], ['Lina', 'sie', 'drei Brötchen gegessen'], ['Sam', 'er', 'den Dom besucht'], ['Wir', 'wir', 'Karten gespielt'],
  ['Ihr', 'ihr', 'das Echo gehört'], ['Ben und Noah', 'sie (viele)', 'laut gelacht'], ['Mein Team', 'es', 'alle Fragen beantwortet'], ['Du', 'du', 'die Hausaufgaben vergessen'], ['Amira', 'sie', 'einen Stadtplan gekauft']];
// [Verb, Satz, Partizip, falsche]
const PART_REG = [['spielen', 'Wir haben Frisbee ___.', 'gespielt', ['gespielen', 'spielt', 'gespiel']], ['kaufen', 'Ich habe ein Eis ___.', 'gekauft', ['gekaufen', 'kauft', 'gekauf']],
  ['machen', 'Sam hat ein Foto ___.', 'gemacht', ['gemachen', 'macht', 'gemach']], ['lachen', 'Ben hat laut ___.', 'gelacht', ['gelachen', 'lacht', 'gelach']],
  ['warten', 'Wir haben lange ___.', 'gewartet', ['gewart', 'gewarten', 'wartet']], ['hören', 'Habt ihr das Echo ___?', 'gehört', ['gehören', 'hört', 'hörte']],
  ['reden', 'Im Dom haben wir leise ___.', 'geredet', ['geredt', 'gereden', 'redet']], ['zählen', 'Wir haben 14 Eiscafés ___.', 'gezählt', ['gezählen', 'zählt', 'zählte']],
  ['kochen', 'Sam hat mit seinem Onkel ___.', 'gekocht', ['gekochen', 'kocht', 'gekoch']], ['frühstücken', 'Wir haben in der Jugendherberge ___.', 'gefrühstückt', ['gefrühstücken', 'frühstückt', 'frühgestückt']],
  ['schauen', 'Am Abend haben wir einen Film ___.', 'geschaut', ['geschauen', 'schaut', 'schaute']], ['sagen', 'Was hat Frau Sommer ___?', 'gesagt', ['gesagen', 'sagt', 'sagte']]];
const PART_OHNE = [['besuchen', 'Wir haben den Dom ___.', 'besucht', ['gebesucht', 'besuchen', 'gebesuchen'], 'be-'], ['besichtigen', 'Wir haben die Kaiserthermen ___.', 'besichtigt', ['gebesichtigt', 'besichtigen', 'gesichtigt'], 'be-'],
  ['telefonieren', 'Ich habe mit meiner Freundin ___.', 'telefoniert', ['getelefoniert', 'telefonieren', 'getelefonieren'], '-ieren'], ['beantworten', 'Mein Team hat alle Fragen ___.', 'beantwortet', ['gebeantwortet', 'beantwortt', 'beantworten'], 'be-'],
  ['erzählen', 'Lina hat von der Klassenfahrt ___.', 'erzählt', ['geerzählt', 'erzählen', 'ergezählt'], 'er-'], ['verkaufen', 'Der Mann hat Eis ___.', 'verkauft', ['geverkauft', 'verkaufen', 'vergekauft'], 'ver-'],
  ['trainieren', 'Yusuf hat im Wald ___.', 'trainiert', ['getrainiert', 'trainieren', 'getrainieren'], '-ieren'], ['bezahlen', 'Wer hat das Eis ___?', 'bezahlt', ['gebezahlt', 'bezahlen', 'begezahlt'], 'be-'],
  ['fotografieren', 'Sam hat das große Fenster ___.', 'fotografiert', ['gefotografiert', 'fotografieren', 'fotogegrafiert'], '-ieren'], ['erklären', 'Die Frau hat uns den Weg ___.', 'erklärt', ['geerklärt', 'erklären', 'ergeklärt'], 'er-'],
  ['vergessen', 'Tom hat sein Handy ___.', 'vergessen', ['gevergessen', 'vergesst', 'vergisst'], 'ver-']];
const PART_UNREG = [['essen', 'Ich habe drei Brötchen ___.', 'gegessen', ['geesst', 'gegesst', 'geessen']], ['trinken', 'Wir haben viel Wasser ___.', 'getrunken', ['getrinkt', 'getrinken', 'getrankt']],
  ['lesen', 'Hast du das Schild ___?', 'gelesen', ['gelest', 'geliest', 'gelesst']], ['schreiben', 'Ich habe eine Postkarte ___.', 'geschrieben', ['geschreibt', 'geschreiben', 'geschriebt']],
  ['backen', 'Lina hat einen Kuchen ___.', 'gebacken', ['gebackt', 'gebäckt', 'gebacket']], ['sehen', 'Wir haben die Porta Nigra ___.', 'gesehen', ['gesieht', 'geseht', 'gesiehen']],
  ['finden', 'Ben hat eine alte Münze ___.', 'gefunden', ['gefindet', 'gefinden', 'gefandt']], ['nehmen', 'Ich habe den Bus ___.', 'genommen', ['genehmt', 'genimmt', 'genehmen']],
  ['schlafen', 'Am Samstag habe ich lange ___.', 'geschlafen', ['geschlaft', 'geschläft', 'geschlafet']], ['helfen', 'Noah hat Yusuf ___.', 'geholfen', ['gehelft', 'geholft', 'gehilft']],
  ['geben', 'Die Frau hat uns einen Stadtplan ___.', 'gegeben', ['gegebt', 'gegibt', 'gegebet']], ['singen', 'Wir haben im Bus ___.', 'gesungen', ['gesingt', 'gesingen', 'gesangen']]];
// [Präsens, Subjekt, Hilfsverb, Mitte, Partizip]
const PERF_H = [['Ich spiele Karten.', 'Ich', 'habe', ['Karten'], 'gespielt'], ['Lina macht ein Foto.', 'Lina', 'hat', ['ein Foto'], 'gemacht'], ['Wir besuchen den Dom.', 'Wir', 'haben', ['den Dom'], 'besucht'],
  ['Tom isst eine Pizza.', 'Tom', 'hat', ['eine Pizza'], 'gegessen'], ['Ihr kauft ein Eis.', 'Ihr', 'habt', ['ein Eis'], 'gekauft'], ['Du schreibst eine Postkarte.', 'Du', 'hast', ['eine Postkarte'], 'geschrieben'],
  ['Sam trinkt einen Kakao.', 'Sam', 'hat', ['einen Kakao'], 'getrunken'], ['Ich telefoniere mit Oma.', 'Ich', 'habe', ['mit Oma'], 'telefoniert'], ['Wir warten lange.', 'Wir', 'haben', ['lange'], 'gewartet'], ['Mia liest ein Buch.', 'Mia', 'hat', ['ein Buch'], 'gelesen']];
// Satz im Perfekt bauen (für haben und sein): Stufe 0 antippen, Stufe 1 Kacheln, ab Stufe 2 schreiben
function perfKarte(POOL, b) {
  const [p, S, h, mitte, part] = zufall(POOL), k = [S, h, ...mitte, part], r = k.join(' ') + '.';
  const alle = [k.join(' ')].concat(mitte.length === 2 ? [[S, h, mitte[1], mitte[0], part].join(' ')] : []);
  const warum = '<b>' + h + '</b> steht auf Position 2, das Partizip <b>' + part + '</b> am Ende: <b>' + esc(r) + '</b>';
  if (b === 0) return W('Schreib im Perfekt: <b>' + esc(p) + '</b>', r, [[S, h, part, ...mitte].join(' ') + '.', [S, H2S[h], ...mitte, part].join(' ') + '.', [S, ...mitte, part, h].join(' ') + '.'], warum);
  if (b === 1) return K('Bau den Satz im Perfekt: <b>' + esc(p) + '</b>', k, alle, warum, { consigne: ['Schreib die Sätze im Perfekt.'] });
  return T('Schreib den Satz im Perfekt: <b>' + esc(p) + '</b>', alle, warum, { breit: true, consigne: ['Schreib die Sätze im Perfekt.'] });
}
// Partizip in einen Lückensatz: Stufe 0 antippen, ab Stufe 1 schreiben
function partKarte(POOL, b, erkl) {
  const [v, s, r, f, art] = zufall(POOL), warum = erkl(v, r, art) + ' <b>' + esc(s.replace('___', r)) + '</b>';
  if (b < 2) return W(lueckeSatz(s) + ' <small>(' + v + ')</small>', r, f, warum, { consigne: ['Ergänze das Partizip.'] });
  return TL('Ergänze das Partizip von <b>' + v + '</b>.', s, r, warum, { consigne: ['Ergänze das Partizip.'] });
}
const E3 = {
  id: 'perfekt', t: 'Perfekt mit haben', sy: '📸', farbe: '#ff8a8a', ex: 'Teil 3', punkte: 10,
  imTest: [['Ergänze das Partizip.'], ['Schreib die Sätze im Perfekt.']],
  regeln: [
    { t: 'Das Perfekt: haben + Partizip', kurz: 'haben auf <b>Position 2</b>, das Partizip <b>am Ende</b>: Ich <b>habe</b> Fußball <b>gespielt</b>.',
      html: () => lead('Wenn du erzählst, was du gestern oder am Wochenende gemacht hast, nimmst du das <b>Perfekt</b>. Es hat zwei Teile: <b>haben</b> und das <b>Partizip</b>.') +
        tabelle(['', 'haben (Position 2)', '…', 'Partizip (Ende)'], [['Ich', '<b>habe</b>', 'Fußball', '<b>gespielt</b>.'], ['Lina', '<b>hat</b>', 'ein Foto', '<b>gemacht</b>.'], ['Wir', '<b>haben</b>', 'den Dom', '<b>besucht</b>.'], ['<b>Hast</b>', 'du', 'die Hausaufgaben', '<b>gemacht</b>?']]) +
        regeln(['ich <b>habe</b> · du <b>hast</b> · er/sie <b>hat</b> · wir <b>haben</b> · ihr <b>habt</b> · sie <b>haben</b>']) +
        soTest('Schreib die Sätze im Perfekt.', '', 'Ich spiele Karten.', 'Ich <b>habe</b> Karten <b>gespielt</b>.'),
      aufgaben: ['haben', 'satz', 'satz'] },
    { t: 'Das Partizip: ge … t', kurz: '<b>ge</b> + Stamm + <b>t</b>: spielen → <b>ge</b>spiel<b>t</b> · nach t und d: warten → <b>ge</b>wart<b>et</b>',
      html: () => lead('Bei den meisten Verben baust du das Partizip so: <b>ge</b> + Stamm + <b>t</b>.') +
        tabelle(['Verb', 'Stamm', 'Partizip'], [['spielen', 'spiel', '<b>ge</b>spiel<b>t</b>'], ['kaufen', 'kauf', '<b>ge</b>kauf<b>t</b>'], ['machen', 'mach', '<b>ge</b>mach<b>t</b>'], ['warten', 'wart', '<b>ge</b>wart<b>et</b>'], ['reden', 'red', '<b>ge</b>red<b>et</b>']]) +
        achtung('Nach <b>t</b> oder <b>d</b> kommt <b>-et</b>: gewart<b>et</b>, gered<b>et</b>. Und das <b>t</b> am Ende nicht vergessen: gespielt – nicht „gespielen“.'),
      aufgaben: ['partizip', 'partizip'] },
    { t: 'Ohne ge: be-, ver-, er-, -ieren', kurz: 'besuchen → <b>besucht</b> · erzählen → <b>erzählt</b> · telefonieren → <b>telefoniert</b> – ohne ge!',
      html: () => lead('Manche Verben bekommen <b>kein ge</b>: Verben mit <b>be-, ver-, er-</b> am Anfang und Verben auf <b>-ieren</b>.') +
        tabelle(['Verb', 'Partizip'], [['<b>be</b>suchen', 'besucht'], ['<b>be</b>antworten', 'beantwortet'], ['<b>ver</b>kaufen', 'verkauft'], ['<b>er</b>zählen', 'erzählt'], ['telefon<b>ieren</b>', 'telefoniert'], ['train<b>ieren</b>', 'trainiert']]) +
        achtung('Nicht: <s>gebesucht</s>, <s>getelefoniert</s>.'),
      aufgaben: ['ohneGe', 'ohneGe'] },
    { t: 'Wichtige unregelmäßige Partizipien', kurz: 'essen → <b>gegessen</b> · trinken → <b>getrunken</b> · lesen → <b>gelesen</b> · schreiben → <b>geschrieben</b> · sehen → <b>gesehen</b>',
      html: () => lead('Diese Verben sind <b>unregelmäßig</b>. Ihr Partizip endet auf <b>-en</b>, und oft ändert sich der Vokal. Lern sie als Liste!') +
        tabelle(['Verb', 'Partizip', 'Verb', 'Partizip'], [['essen', 'gegess<b>en</b>', 'sehen', 'geseh<b>en</b>'], ['trinken', 'getr<b>u</b>nk<b>en</b>', 'finden', 'gef<b>u</b>nd<b>en</b>'], ['lesen', 'geles<b>en</b>', 'nehmen', 'gen<b>o</b>mm<b>en</b>'], ['schreiben', 'geschr<b>ie</b>b<b>en</b>', 'helfen', 'geh<b>o</b>lf<b>en</b>'], ['backen', 'geback<b>en</b>', 'schlafen', 'geschlaf<b>en</b>']]) +
        trick('Sprich die Liste laut wie ein Lied: essen – gegessen, trinken – getrunken, lesen – gelesen …'),
      aufgaben: ['unregel', 'unregel'] },
  ],
  karten: {
    haben: { t: 'haben: habe, hast, hat …', gen: (b) => {
      const [S, p, rest] = zufall(HABEN_S), r = HABEN[p], satz = S + ' ___ ' + rest + '.', warum = '<b>' + p + '</b> → <b>' + r + '</b>: ' + S + ' ' + r + ' ' + esc(rest) + '.';
      if (b < 2) return W(lueckeSatz(satz), r, ['habe', 'hast', 'hat', 'haben', 'habt'], warum, { consigne: ['Ergänze haben.'] });
      return TL('Ergänze <b>haben</b> in der richtigen Form.', satz, r, warum, { consigne: ['Ergänze haben.'] });
    } },
    partizip: { t: 'Partizip: ge…t', gen: (b) => partKarte(PART_REG, b, (v, r) => (/et$/.test(r) ? 'Nach t oder d: ge + Stamm + <b>et</b> →' : 'ge + Stamm + t →')) },
    ohneGe: { t: 'Partizip ohne ge', gen: (b) => partKarte(PART_OHNE, b, (v, r, art) => 'Verb mit <b>' + art + '</b> → kein ge:') },
    unregel: { t: 'Unregelmäßige Partizipien', gen: (b) => partKarte(PART_UNREG, b, (v, r) => v + ' ist unregelmäßig: ' + v + ' → <b>' + r + '</b>.') },
    satz: { t: 'Sätze im Perfekt', gen: (b) => perfKarte(PERF_H, b) },
  },
  test: () => [['haben', 1], ['partizip', 1], ['partizip', 1], ['ohneGe', 1], ['unregel', 1], ['unregel', 1], ['satz', 2], ['satz', 1], ['haben', 1]],
  spiel: { t: 'Partizip-Blitz', sy: '⚡', was: 'gespielt, besucht oder gegessen? Tipp schnell das richtige Partizip.', karten: ['partizip', 'ohneGe', 'unregel'] },
};

// ---------- Etappe 4: Perfekt mit sein · Sport ----------
const SEIN_S = [['Ich', 'ich', 'ins Ziel gelaufen'], ['Noah', 'er', 'bei Yusuf geblieben'], ['Wir', 'wir', 'zusammen ins Ziel gekommen'], ['Du', 'du', 'beim Training hingefallen'], ['Ihr', 'ihr', 'mit dem Bus gefahren'],
  ['Chloe', 'sie', 'Zweite geworden'], ['Lina und Ben', 'sie (viele)', 'nach Trier gefahren'], ['Ich', 'ich', 'um sieben Uhr aufgestanden'], ['Tom', 'er', 'im Winter gefallen'], ['Du', 'du', 'zu spät gekommen'], ['Wir', 'wir', 'in Trier gewesen']];
// [Satz, richtig, falsch, Grund]
const HS = [['Chloe ___ Zweite geworden.', 'ist', 'hat', 'werden = Veränderung → sein'], ['Nele ___ zwölf Punkte gemacht.', 'hat', 'ist', 'machen: kein Weg von A nach B → haben'],
  ['Tom ___ im Winter gefallen.', 'ist', 'hat', 'fallen = Bewegung nach unten → sein'], ['Finn ___ Gitarre gespielt.', 'hat', 'ist', 'spielen → haben'],
  ['Wir ___ mit dem Rad zur Schule gefahren.', 'sind', 'haben', 'fahren = Bewegung von A nach B → sein'], ['Ich ___ viel Wasser getrunken.', 'habe', 'bin', 'trinken → haben'],
  ['Ihr ___ lange geschlafen.', 'habt', 'seid', 'schlafen: keine Bewegung → haben'], ['Du ___ zu spät gekommen.', 'bist', 'hast', 'kommen = Bewegung → sein'],
  ['Lina ___ einen Kuchen gebacken.', 'hat', 'ist', 'backen → haben'], ['Wir ___ in Trier geblieben.', 'sind', 'haben', 'bleiben → immer sein'],
  ['Ben ___ ein Tor geschossen.', 'hat', 'ist', 'ein Tor schießen → haben'], ['Ich ___ um sieben Uhr aufgestanden.', 'bin', 'habe', 'aufstehen = Veränderung → sein'],
  ['Sam ___ ein Foto gemacht.', 'hat', 'ist', 'machen → haben'], ['Die Klasse ___ nach Trier gefahren.', 'ist', 'hat', 'fahren = Bewegung von A nach B → sein'],
  ['Yusuf ___ für den Stadtlauf trainiert.', 'hat', 'ist', 'trainieren → haben'], ['Wir ___ zusammen ins Ziel gelaufen.', 'sind', 'haben', 'ins Ziel laufen = Bewegung → sein']];
const PART_EN = [['laufen', 'Ich bin viel zu schnell ___.', 'gelaufen', ['gelauft', 'geläuft', 'gelofen']], ['fahren', 'Wir sind mit dem Bus ___.', 'gefahren', ['gefahrt', 'gefährt', 'gefuhren']],
  ['kommen', 'Wir sind ins Ziel ___.', 'gekommen', ['gekommt', 'gekamen', 'gekomt']], ['gehen', 'Dann bin ich ein Stück ___.', 'gegangen', ['gegeht', 'gegehen', 'gegingen']],
  ['fallen', 'Tom ist im Winter ___.', 'gefallen', ['gefallt', 'gefällt', 'gefielen']], ['werden', 'Chloe ist Zweite ___.', 'geworden', ['gewerdet', 'gewordet', 'gewerden']],
  ['bleiben', 'Noah ist bei mir ___.', 'geblieben', ['gebleibt', 'gebleiben', 'geblebt']], ['hinfallen', 'Dann bin ich ___.', 'hingefallen', ['gehinfallen', 'hingefallt', 'gehingefallen']],
  ['aufstehen', 'Ich bin wieder ___.', 'aufgestanden', ['geaufstanden', 'aufgesteht', 'aufgestehen']], ['sein', 'Wir sind drei Tage in Trier ___.', 'gewesen', ['geseint', 'gesind', 'gesein']],
  ['starten', 'Um zehn Uhr sind wir ___.', 'gestartet', ['gestart', 'gestarten', 'startet']], ['weiterlaufen', 'Wir sind langsam ___.', 'weitergelaufen', ['geweiterlaufen', 'weitergelauft', 'weitergeläuft']],
  ['schwimmen', 'Wir sind über den See ___.', 'geschwommen', ['geschwimmt', 'geschwimmen', 'geschwammen']]];
const PERF_S = [['Ich laufe ins Ziel.', 'Ich', 'bin', ['ins Ziel'], 'gelaufen'], ['Wir fahren nach Trier.', 'Wir', 'sind', ['nach Trier'], 'gefahren'], ['Noah bleibt bei Yusuf.', 'Noah', 'ist', ['bei Yusuf'], 'geblieben'],
  ['Du kommst zu spät.', 'Du', 'bist', ['zu spät'], 'gekommen'], ['Ihr geht nach Hause.', 'Ihr', 'seid', ['nach Hause'], 'gegangen'], ['Lina fällt beim Training hin.', 'Lina', 'ist', ['beim Training'], 'hingefallen'],
  ['Ich stehe früh auf.', 'Ich', 'bin', ['früh'], 'aufgestanden'], ['Chloe wird Zweite.', 'Chloe', 'ist', ['Zweite'], 'geworden'], ['Sam fährt mit dem Rad zur Schule.', 'Sam', 'ist', ['mit dem Rad', 'zur Schule'], 'gefahren']];
const E4 = {
  id: 'sein', t: 'Perfekt mit sein · Sport', sy: '🏃', farbe: '#7dffb0', ex: 'Teil 4', punkte: 8,
  imTest: [['Ergänze haben oder sein.'], ['Ergänze das Partizip.'], ['Schreib die Sätze im Perfekt.']],
  regeln: [
    { t: 'Perfekt mit sein: Bewegung und Veränderung', kurz: 'Bewegung von A nach B und Veränderung → <b>sein</b>: Ich <b>bin</b> gelaufen. Er <b>ist</b> hingefallen.',
      html: () => lead('Die meisten Verben bilden das Perfekt mit <b>haben</b>. Aber bei <b>Bewegung</b> und <b>Veränderung</b> nimmst du <b>sein</b>.') +
        tabelle(['wann?', 'Beispiel'], [['Bewegung von A nach B', 'Ich <b>bin</b> ins Ziel gelaufen. · Wir <b>sind</b> nach Trier gefahren.'], ['Veränderung', 'Er <b>ist</b> hingefallen. · Ich <b>bin</b> aufgestanden. · Sie <b>ist</b> Zweite geworden.'], ['bleiben und sein', 'Noah <b>ist</b> geblieben. · Wir <b>sind</b> in Trier gewesen.']]) +
        soTest('Ergänze haben oder sein.', '', 'Chloe ' + L + ' Zweite geworden.', 'Chloe <b>ist</b> Zweite geworden.'),
      aufgaben: ['hs', 'hs', 'seinForm'] },
    { t: 'Die Formen von sein', kurz: 'ich <b>bin</b> · du <b>bist</b> · er/sie <b>ist</b> · wir <b>sind</b> · ihr <b>seid</b> · sie <b>sind</b> – das Partizip steht am Ende.',
      html: () => lead('Die Form von sein steht auf <b>Position 2</b>, das Partizip <b>am Ende</b> – genau wie bei haben.') +
        tabelle(['', 'sein (Position 2)', '…', 'Partizip (Ende)'], [['Ich', '<b>bin</b>', 'ins Ziel', 'gelaufen.'], ['Du', '<b>bist</b>', 'mit dem Rad', 'gefahren.'], ['Noah', '<b>ist</b>', 'bei mir', 'geblieben.'], ['Wir', '<b>sind</b>', 'nach Hause', 'gegangen.'], ['Ihr', '<b>seid</b>', 'zu spät', 'gekommen.']]) +
        achtung('ihr <b>seid</b> (mit d) – nicht „seit“.'),
      aufgaben: ['seinForm', 'erzaehl'] },
    { t: 'Partizipien mit -en', kurz: 'laufen → gelauf<b>en</b> · fahren → gefahr<b>en</b> · gehen → geg<b>a</b>ng<b>en</b> · werden → gew<b>o</b>rd<b>en</b> · hin|fallen → hin<b>ge</b>fallen',
      html: () => lead('Viele Verben mit sein sind unregelmäßig. Ihr Partizip endet auf <b>-en</b>.') +
        tabelle(['Verb', 'Partizip', 'Verb', 'Partizip'], [['laufen', 'gelaufen', 'gehen', 'gegangen'], ['fahren', 'gefahren', 'werden', 'geworden'], ['kommen', 'gekommen', 'bleiben', 'geblieben'], ['fallen', 'gefallen', 'sein', 'gewesen']]) +
        achtung('Verben mit zwei Teilen: Das <b>ge</b> steht in der Mitte: hin<b>ge</b>fallen, auf<b>ge</b>standen, weiter<b>ge</b>laufen.'),
      aufgaben: ['partizipEn', 'partizipEn'] },
    { t: 'haben oder sein?', kurz: 'Geht es von A nach B oder verändert sich etwas? → <b>sein</b>. Sonst meistens → <b>haben</b>.',
      html: () => lead('So entscheidest du schnell:') +
        regeln(['① Geht, fährt, läuft oder kommt jemand von A nach B? → <b>sein</b>', '② Verändert sich etwas (aufstehen, hinfallen, werden)? → <b>sein</b>', '③ bleiben und sein → <b>sein</b>', '④ Alles andere (spielen, machen, essen, trainieren …) → <b>haben</b>']) +
        trick('Nele <b>hat</b> zwölf Punkte gemacht. – Kein Weg von A nach B → haben.'),
      aufgaben: ['hs', 'erzaehl'] },
  ],
  karten: {
    seinForm: { t: 'sein: bin, bist, ist …', gen: (b) => {
      const [S, p, rest] = zufall(SEIN_S), r = SEIN[p], satz = S + ' ___ ' + rest + '.', warum = '<b>' + p + '</b> → <b>' + r + '</b>: ' + S + ' ' + r + ' ' + esc(rest) + '.';
      if (b < 2) return W(lueckeSatz(satz), r, ['bin', 'bist', 'ist', 'sind', 'seid', 'seit'], warum, { consigne: ['Ergänze sein.'] });
      return TL('Ergänze <b>sein</b> in der richtigen Form.', satz, r, warum, { consigne: ['Ergänze sein.'] });
    } },
    hs: { t: 'haben oder sein?', gen: (b) => {
      const [s, r, f, grund] = zufall(HS), warum = grund + ': <b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W(lueckeSatz(s), r, [f], warum, { optionen: mischen([r, f]), consigne: ['Ergänze haben oder sein.'] });
      return TL('Ergänze <b>haben</b> oder <b>sein</b> in der richtigen Form.', s, r, warum, { consigne: ['Ergänze haben oder sein.'] });
    } },
    partizipEn: { t: 'Partizipien mit -en', gen: (b) => partKarte(PART_EN, b, (v, r) => v + ' → <b>' + r + '</b>' + (/^(hin|auf|weiter)/.test(r) ? ' (das ge steht in der Mitte).' : '.')) },
    erzaehl: { t: 'Sätze im Perfekt mit sein', gen: (b) => perfKarte(PERF_S, b) },
  },
  test: () => [['seinForm', 1], ['seinForm', 1], ['hs', 1], ['hs', 1], ['hs', 1], ['partizipEn', 1], ['erzaehl', 2]],
};

// ---------- Etappe 5: Biografien und Personen ----------
// Jahreszahl in Wörtern: bis 1999 in zwei Teilen (neunzehnhundert|acht), ab 2000 normal (zweitausendacht)
const jahrWort = (y) => (y >= 2000 ? 'zweitausend' : zahlWort(Math.floor(y / 100)) + 'hundert') + (y % 100 ? zahlWort(y % 100) : '');
// [Jahr, Verb, Person, Rest] – Personen ausgedacht
const JAHR_S = [['1975', 'hat', 'Rita Hansen', ['einen Hut mit Schirm', 'erfunden']], ['1988', 'hat', 'Paul Weber', ['eine Bäckerei', 'gegründet']], ['2013', 'ist', 'Lina', ['in Ettelbrück', 'geboren']],
  ['2025', 'hat', 'Lina', ['einen Leuchtrucksack', 'gebaut']], ['1999', 'ist', 'Familie Rossi', ['nach Luxemburg', 'gekommen']], ['2008', 'hat', 'Herr Weber', ['sein erstes Auto', 'gekauft']],
  ['1972', 'ist', 'Rita Hansen', ['nach Luxemburg-Stadt', 'gezogen']], ['1965', 'hat', 'Oma Mia', ['in Esch', 'gewohnt']]];
// [Satz, richtig, falsch, Grund] – Personen ausgedacht
const BIO = [['Rita Hansen ___ in Diekirch aufgewachsen.', 'ist', 'hat', 'aufwachsen (Veränderung) → sein'], ['Sie ___ lange in Echternach gewohnt.', 'hat', 'ist', 'wohnen → haben'],
  ['1975 ___ sie einen Hut mit Schirm erfunden.', 'hat', 'ist', 'erfinden → haben'], ['Dann ___ sie eine kleine Firma gegründet.', 'hat', 'ist', 'gründen → haben'],
  ['Rita Hansen ___ 2015 gestorben.', 'ist', 'hat', 'sterben → immer sein: ist gestorben'], ['Paul Weber ___ 1962 in Mersch geboren.', 'ist', 'hat', 'geboren → immer sein: ist geboren'],
  ['1980 ___ er nach Frankreich gefahren.', 'ist', 'hat', 'fahren (von A nach B) → sein'], ['Dort ___ er als Bäcker gearbeitet.', 'hat', 'ist', 'arbeiten → haben'],
  ['1988 ___ er eine Bäckerei gegründet.', 'hat', 'ist', 'gründen → haben'], ['Er ___ ein Brötchen mit Schokolade erfunden.', 'hat', 'ist', 'erfinden → haben'],
  ['Lina ___ 2013 in Ettelbrück geboren.', 'ist', 'hat', 'geboren → immer sein: ist geboren'], ['Ich ___ 2012 geboren.', 'bin', 'habe', 'geboren → immer sein: ich bin geboren'],
  ['Lina ___ einen Leuchtrucksack gebaut.', 'hat', 'ist', 'bauen → haben'], ['Sie ___ zuerst eine Skizze gezeichnet.', 'hat', 'ist', 'zeichnen → haben']];
// [Satz, richtig, falsche, weitere richtige beim Schreiben]
const AUSSEHEN = [['Lio ___ schlank.', 'ist', ['hat', 'trägt'], []], ['Nele ___ blonde Haare mit einem Pony.', 'hat', ['ist', 'sind'], []], ['Max ___ ziemlich klein.', 'ist', ['hat', 'trägt'], []],
  ['Der Trainer ___ einen Bart.', 'hat', ['ist', 'sind'], ['trägt']], ['Chloe ___ blaue Augen.', 'hat', ['ist', 'trägt'], []], ['Die Läuferin ___ ein Kopftuch und ein grünes Trikot.', 'trägt', ['ist', 'sind'], ['hat']],
  ['Ben ___ eine dunkle Jacke.', 'trägt', ['ist', 'sind'], ['hat']], ['Die Lehrerin ___ mittelgroß.', 'ist', ['hat', 'trägt'], []], ['Yusuf ___ kurze, schwarze Haare.', 'hat', ['ist', 'sind'], ['trägt']],
  ['Amira ___ ein gestreiftes T-Shirt.', 'trägt', ['ist', 'sind'], ['hat']], ['Mia und Lina ___ groß und schlank.', 'sind', ['ist', 'haben'], []], ['Sam ___ eine Mütze auf.', 'hat', ['ist', 'trägt'], []]];
const AUSSEHEN_W = { ist: 'Größe und Figur (ein Adjektiv) → ist', sind: 'Größe und Figur, zwei Personen → sind', hat: 'Haare, Augen, Bart → hat', trägt: 'Kleidung → trägt' };
// [Text, Pronomen, gemeint, andere Personen im Text]
const PRON = [['Lina und Ben suchen Max. Sie bringen ihn zum Info-Zelt.', 'ihn', 'Max', ['Lina', 'Ben', 'Lina und Ben']], ['Max wartet bei Frau Sommer. Ben gibt ihr Bescheid.', 'ihr', 'Frau Sommer', ['Max', 'Ben']],
  ['Noah steht neben Nele. Gib ihr bitte den Ball!', 'ihr', 'Nele', ['Noah']], ['Lina fragt: „Wo ist Ben? Ich sehe ihn nicht.“', 'ihn', 'Ben', ['Lina']],
  ['Yusuf ist hingefallen. Noah hilft ihm.', 'ihm', 'Yusuf', ['Noah']], ['Amira und Ben sind in der Tourist-Information. Die Frau gibt ihnen einen Stadtplan.', 'ihnen', 'Amira und Ben', ['die Frau', 'Amira', 'Ben']],
  ['Chloe hat Geburtstag. Leonie schenkt ihr ein Buch.', 'ihr', 'Chloe', ['Leonie']], ['Noah ruft Frau Sommer an. Er sagt ihr: „Ich bin am Bahnhof.“', 'ihr', 'Frau Sommer', ['Noah']],
  ['Tom sucht sein Handy. Jana hilft ihm.', 'ihm', 'Tom', ['Jana']], ['Die Kinder warten am Tor. Frau Sommer holt sie ab.', 'sie', 'die Kinder', ['Frau Sommer']],
  ['Lina mag Ben. Sie findet ihn lustig.', 'ihn', 'Ben', ['Lina']], ['Der Trainer ruft Nele und Mia. Er zeigt ihnen den Plan.', 'ihnen', 'Nele und Mia', ['der Trainer', 'Nele', 'Mia']]];
const E5 = {
  id: 'leute', t: 'Biografien und Personen', sy: '💡', farbe: '#b48cff', ex: 'Teil 5', punkte: 8,
  imTest: [['Schreib die Jahreszahlen in Wörtern.'], ['Ergänze die Biografie.'], ['Ergänze: ist, hat oder trägt.'], ['Wer ist gemeint?']],
  regeln: [
    { t: 'Jahreszahlen', kurz: '1908 = <b>neunzehnhundertacht</b> · 2008 = <b>zweitausendacht</b> · „1908“ oder „im Jahr 1908“ – nie „in 1908“.',
      html: () => lead('Jahreszahlen bis 1999 sagst du in zwei Teilen: <b>19 | 08</b> → neunzehnhundert | acht. Ab 2000 sagst du die Zahl ganz normal.') +
        tabelle(['Jahr', 'so sagst du es'], [['1888', 'achtzehnhundertachtundachtzig'], ['1908', 'neunzehnhundertacht'], ['1975', 'neunzehnhundertfünfundsiebzig'], ['2008', 'zweitausendacht'], ['2026', 'zweitausendsechsundzwanzig']]) +
        achtung('Kein „in“ vor der Jahreszahl! Richtig: <b>1975</b> hat sie … oder <b>Im Jahr 1975</b> hat sie … – falsch: <s>In 1975</s>.') +
        soTest('Schreib die Jahreszahlen in Wörtern.', '', '1999', 'neunzehnhundertneunundneunzig'),
      aufgaben: ['jahr', 'jahr', 'jahrSatz'] },
    { t: 'Eine Biografie lesen', kurz: 'Biografien erzählen ein Leben im Perfekt: Er <b>ist</b> 1962 geboren. Er <b>hat</b> in Mersch gewohnt. Sie <b>ist</b> 2015 gestorben.',
      html: () => lead('Eine <b>Biografie</b> erzählt das Leben einer Person – meistens im <b>Perfekt</b>. Ein Lebenslauf zeigt dasselbe kurz in einer Tabelle.') +
        tabelle(['mit sein', 'mit haben'], [['<b>ist</b> geboren', '<b>hat</b> gelebt / gewohnt'], ['<b>ist</b> aufgewachsen', '<b>hat</b> gelernt / gearbeitet'], ['<b>ist</b> nach … gefahren / gezogen', '<b>hat</b> erfunden / gegründet'], ['<b>ist</b> gestorben', '<b>hat</b> geheiratet']]) +
        trick('geboren und gestorben gehen immer mit <b>sein</b>: Ich <b>bin</b> 2012 geboren.') +
        soTest('Ergänze die Biografie.', '', 'Paul Weber ' + L + ' 1962 in Mersch geboren.', 'Paul Weber <b>ist</b> 1962 in Mersch geboren.'),
      aufgaben: ['bio', 'bio', 'jahrSatz'] },
    { t: 'Aussehen beschreiben', kurz: 'Sie <b>ist</b> groß. · Er <b>hat</b> kurze Haare. · Sie <b>trägt</b> eine Jacke. · Er <b>hat</b> eine Mütze <b>auf</b>.',
      html: () => lead('Für das Aussehen brauchst du drei Verben:') +
        tabelle(['Verb', 'wofür?', 'Beispiel'], [['<b>ist</b>', 'Größe, Figur', 'Lio <b>ist</b> groß und schlank.'], ['<b>hat</b>', 'Haare, Augen, Bart', 'Nele <b>hat</b> blonde Haare und blaue Augen.'], ['<b>trägt</b>', 'Kleidung', 'Ben <b>trägt</b> eine dunkle Jacke.'], ['<b>hat</b> … <b>auf</b>', 'Mütze, Kopftuch', 'Sam <b>hat</b> eine Mütze <b>auf</b>.']]) +
        achtung('Nach <b>ist</b> steht nur ein Adjektiv: Sie ist groß. Kommt ein Nomen (Haare, Jacke), nimmst du <b>hat</b> oder <b>trägt</b>.'),
      aufgaben: ['aussehen', 'aussehen'] },
    { t: 'Wer ist gemeint? ihn, ihm, ihr', kurz: 'er → <b>ihn</b> / <b>ihm</b> · sie → <b>sie</b> / <b>ihr</b> · sie (viele) → <b>sie</b> / <b>ihnen</b>',
      html: () => lead('Statt einen Namen zu wiederholen, sagt man oft <b>ihn, ihm, ihr</b> oder <b>ihnen</b>. Du musst nur erkennen, <b>wer</b> gemeint ist.') +
        tabelle(['wer?', 'wen?', 'wem?'], [['er (Max)', '<b>ihn</b>', '<b>ihm</b>'], ['sie (Lina)', '<b>sie</b>', '<b>ihr</b>'], ['sie (viele)', '<b>sie</b>', '<b>ihnen</b>']]) +
        regeln(['Max hat seine Gruppe verloren. Wir helfen <b>ihm</b>. (ihm = Max)', 'Lina sucht Ben. Sie sieht <b>ihn</b> nicht. (ihn = Ben)', 'Frau Sommer wartet. Wir geben <b>ihr</b> Bescheid. (ihr = Frau Sommer)']) +
        trick('Frag dich beim Lesen: <b>Wer ist gemeint?</b> Schau im Satz davor nach dem Namen.'),
      aufgaben: ['pronomen', 'pronomen'] },
  ],
  karten: {
    jahr: { t: 'Jahreszahlen in Wörtern', gen: (b) => {
      const y = Math.random() < 0.65 ? ganz(1850, 1999) : ganz(2000, 2029), w = jahrWort(y), r2 = y % 100, t = Math.floor(r2 / 10), o = r2 % 10;
      const tausch = t !== o && o !== 0 ? y - r2 + o * 10 + t : y + 10, hundert = y >= 2000 ? y - 100 : y + 100 > 2029 ? y - 100 : y + 100;
      const warum = y < 2000 ? '<b>' + y + '</b> → ' + Math.floor(y / 100) + ' | ' + String(r2).padStart(2, '0') + ' → <b>' + w + '</b>' : '<b>' + y + '</b> → ab 2000 ganz normal: <b>' + w + '</b>';
      if (b === 0) return W('Wie sagt man die Jahreszahl <b>' + y + '</b>?', w, [zahlWort(y), jahrWort(tausch), jahrWort(hundert)].filter((x) => x !== w), warum, { consigne: ['Schreib die Jahreszahlen in Wörtern.'] });
      if (b === 1) return W('Welche Jahreszahl ist das? <b>' + w + '</b>', String(y), [tausch, hundert, y + 10, y - 10].map(String), warum);
      return T('Schreib die Jahreszahl in Wörtern: <b>' + y + '</b>', w, warum, { breit: true, consigne: ['Schreib die Jahreszahlen in Wörtern.'] });
    } },
    jahrSatz: { t: 'Jahreszahl im Satz', gen: (b) => {
      const [y, v, p, rest] = zufall(JAHR_S), r = [y, v, p, ...rest].join(' ') + '.', im = 'Im Jahr ' + [y, v, p, ...rest].join(' ') + '.';
      const warum = 'Ohne „in“: <b>' + esc(r) + '</b> oder <b>' + esc(im) + '</b> – und das Verb steht direkt nach der Jahreszahl.';
      if (b === 0) { const richtig = Math.random() < 0.5 ? r : im; return W('Welcher Satz ist richtig?', richtig, ['In ' + r, [y, p, v, ...rest].join(' ') + '.', 'Im ' + r], warum); }
      const k = [y, v, p, ...rest];
      return K('Bau den Satz. Er beginnt mit der Jahreszahl <b>' + y + '</b>.', k, [k.join(' '), [p, v, y, ...rest].join(' ')], warum, { consigne: ['Bilde Sätze.'] });
    } },
    bio: { t: 'Biografie: ist oder hat?', gen: (b) => {
      const [s, r, f, grund] = zufall(BIO), warum = grund + ': <b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W(lueckeSatz(s), r, [f], warum, { optionen: mischen([r, f]), consigne: ['Ergänze die Biografie.'] });
      return TL('Ergänze die Biografie mit <b>haben</b> oder <b>sein</b>.', s, r, warum, { consigne: ['Ergänze die Biografie.'] });
    } },
    aussehen: { t: 'ist, hat oder trägt?', gen: (b) => {
      const [s, r, f, alt] = zufall(AUSSEHEN), warum = (/auf\.$/.test(s) ? 'eine Mütze aufhaben → hat … auf' : AUSSEHEN_W[r]) + ': <b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W(lueckeSatz(s), r, [], warum, { optionen: mischen([r, ...f]), consigne: ['Ergänze: ist, hat oder trägt.'] });
      return TL('Ergänze: <b>ist, sind, hat</b> oder <b>trägt</b>.', s, [r, ...alt], warum, { consigne: ['Ergänze: ist, hat oder trägt.'] });
    } },
    pronomen: { t: 'Wer ist gemeint?', gen: () => {
      const [s, p, r, f] = zufall(PRON), text = esc(s).replace(new RegExp('\\b' + p + '\\b'), '<b><u>' + p + '</u></b>');
      return W(text + '<br>Wer ist mit <b>' + p + '</b> gemeint?', r, f, '<b>' + p + '</b> = <b>' + esc(r) + '</b>. ' + esc(s.replace(new RegExp('\\b' + p + '\\b'), p + ' (' + r + ')')), { optionen: mischen([r, ...f]), consigne: ['Wer ist gemeint?'] });
    } },
  },
  test: () => [['jahr', 1], ['jahrSatz', 1], ['bio', 1], ['bio', 1], ['aussehen', 1], ['aussehen', 1], ['pronomen', 1], ['pronomen', 1]],
};

// ---------- Etappe 6: Leseverstehen ----------
const TEXTE = [
  { titel: 'Postkarte aus Trier', text: 'Liebe Nele, viele Grüße aus Trier! Wir sind am Montag mit dem Bus gekommen. Die Jugendherberge liegt direkt an der Mosel. Gestern haben wir die Porta Nigra besichtigt. Sie ist fast 1900 Jahre alt! Am Nachmittag sind wir zum Hauptmarkt gegangen und haben ein Eis gegessen. Heute machen wir eine Stadtrallye. Am Donnerstag fahren wir nach Hause. Bis bald, deine Amira',
    rf: [['Amira ist mit dem Zug nach Trier gefahren.', false], ['Die Jugendherberge liegt an der Mosel.', true], ['Die Porta Nigra ist fast 1900 Jahre alt.', true], ['Am Nachmittag war die Klasse im Dom.', false], ['Heute macht die Klasse eine Stadtrallye.', true], ['Am Freitag fährt die Klasse nach Hause.', false]],
    info: [['Wie ist die Klasse nach Trier gekommen?', 'Mit dem Bus.', ['Mit dem Zug.', 'Mit dem Fahrrad.', 'Zu Fuß.'], ['mit dem Bus', 'Bus', 'Sie sind mit dem Bus gekommen', 'Mit dem Bus gekommen']],
      ['Was hat die Klasse gestern besichtigt?', 'Die Porta Nigra.', ['Den Dom.', 'Die Kaiserthermen.', 'Die Jugendherberge.'], ['die Porta Nigra', 'Porta Nigra', 'Sie haben die Porta Nigra besichtigt']],
      ['Was hat die Klasse am Hauptmarkt gemacht?', 'Sie hat ein Eis gegessen.', ['Sie hat Pizza gegessen.', 'Sie hat eine Rallye gemacht.', 'Sie hat Fotos gemacht.'], ['ein Eis gegessen', 'Eis gegessen', 'Eis essen', 'ein Eis', 'Eis', 'Sie haben ein Eis gegessen', 'Sie haben Eis gegessen']],
      ['Wann fährt die Klasse nach Hause?', 'Am Donnerstag.', ['Am Montag.', 'Heute.', 'Am Freitag.'], ['am Donnerstag', 'Donnerstag']]] },
  { titel: 'Flyer: Trier für Jugendliche', text: 'Entdeckt Trier mit uns! Jeden Samstag um 14 Uhr gibt es eine Stadtführung für Jugendliche. Sie beginnt vor der Porta Nigra und dauert eine Stunde. Ihr seht den Hauptmarkt, den Dom und die Kaiserthermen. Bringt bequeme Schuhe mit – wir gehen viel zu Fuß! Für Jugendliche kostet die Führung 4 Euro, für Erwachsene 8 Euro. Anmeldung: in der Tourist-Information an der Porta Nigra.',
    rf: [['Die Führung ist jeden Samstag.', true], ['Die Führung beginnt am Dom.', false], ['Die Führung dauert zwei Stunden.', false], ['Man soll bequeme Schuhe mitbringen.', true], ['Für Jugendliche kostet die Führung 4 Euro.', true], ['Man meldet sich im Hotel an.', false]],
    info: [['Wann beginnt die Führung?', 'Um 14 Uhr.', ['Um 4 Uhr.', 'Um 8 Uhr.', 'Um 10 Uhr.'], ['um 14 Uhr', '14 Uhr', 'am Samstag um 14 Uhr', 'um zwei Uhr', 'um vierzehn Uhr', '14:00']],
      ['Wo beginnt die Führung?', 'Vor der Porta Nigra.', ['Am Hauptmarkt.', 'Am Dom.', 'In den Kaiserthermen.'], ['vor der Porta Nigra', 'an der Porta Nigra', 'Porta Nigra', 'bei der Porta Nigra']],
      ['Was kostet die Führung für Erwachsene?', '8 Euro.', ['4 Euro.', '12 Euro.', 'Nichts.'], ['8 Euro', 'acht Euro', '8 €', '8']]] },
  { titel: 'Mein großer Moment – von Jade', text: 'Letzten Sonntag war das Schwimmfest in Mersch. Ich bin um sieben Uhr aufgestanden. Ich war sehr nervös. Mein Vater ist mit mir zum Schwimmbad gefahren. Um zehn Uhr bin ich gestartet. Am Anfang bin ich zu schnell geschwommen, und nach 50 Metern war ich müde. Aber meine Freundin Sara hat laut gerufen: „Weiter, Jade!“ Ich habe nicht aufgehört. Am Ende bin ich Dritte geworden. Ich habe eine Medaille bekommen und war sehr stolz.',
    rf: [['Das Schwimmfest war in Mersch.', true], ['Jade ist um zehn Uhr aufgestanden.', false], ['Jades Mutter ist mit ihr zum Schwimmbad gefahren.', false], ['Am Anfang ist Jade zu schnell geschwommen.', true], ['Jade ist Dritte geworden.', true], ['Jade hat keine Medaille bekommen.', false]],
    info: [['Wer ist mit Jade zum Schwimmbad gefahren?', 'Ihr Vater.', ['Ihre Mutter.', 'Ihre Freundin Sara.', 'Ihr Trainer.'], ['ihr Vater', 'Vater', 'der Vater', 'Jades Vater', 'Ihr Vater ist mit ihr gefahren']],
      ['Was hat Sara gerufen?', '„Weiter, Jade!“', ['„Stopp, Jade!“', '„Langsam, Jade!“', '„Super, Jade!“'], ['Weiter, Jade', 'Weiter Jade', 'weiter', 'Sie hat Weiter, Jade gerufen']],
      ['Welchen Platz hat Jade gemacht?', 'Platz drei.', ['Platz eins.', 'Platz zwei.', 'Platz vier.'], ['Platz drei', 'Platz 3', 'Dritte', 'Sie ist Dritte geworden', 'den dritten Platz', 'dritter Platz', '3']]] },
  { titel: 'Biografie: Rita Hansen (ausgedacht)', text: 'Rita Hansen ist in Diekirch aufgewachsen. Schon als Kind hat sie gern gebastelt. 1972 ist sie nach Luxemburg-Stadt gezogen und hat als Schneiderin gearbeitet. Sie hatte immer viele Taschen in der Hand. Bei Regen hatte sie keine Hand frei für einen Schirm. 1975 hatte sie eine Idee: ein Hut mit einem kleinen Schirm! Sie hat ihn selbst genäht. Viele Leute wollten den Hut kaufen. 1980 hat sie ein kleines Geschäft gegründet.',
    rf: [['Rita Hansen ist in Diekirch aufgewachsen.', true], ['Als Kind hat Rita nicht gern gebastelt.', false], ['1972 ist Rita nach Luxemburg-Stadt gezogen.', true], ['Rita hat als Bäckerin gearbeitet.', false], ['Den Hut hat Rita selbst genäht.', true], ['1975 hat Rita ein Geschäft gegründet.', false]],
    info: [['Was war Ritas Beruf?', 'Schneiderin.', ['Bäckerin.', 'Lehrerin.', 'Verkäuferin.'], ['Schneiderin', 'Sie war Schneiderin', 'Sie hat als Schneiderin gearbeitet']],
      ['Was hat Rita erfunden?', 'Einen Hut mit einem kleinen Schirm.', ['Einen Schirm mit Taschen.', 'Eine Tasche mit Licht.', 'Einen Regenmantel.'], ['einen Hut mit einem Schirm', 'einen Hut mit Schirm', 'Hut mit Schirm', 'einen Hut mit einem kleinen Schirm', 'ein Hut mit einem kleinen Schirm', 'einen Schirmhut']],
      ['Wann hat Rita ihr Geschäft gegründet?', '1980.', ['1972.', '1975.', '1990.'], ['1980', 'im Jahr 1980', 'neunzehnhundertachtzig']]] },
  { titel: 'Klassenchat 7P2 · Samstag', text: 'Ben (17:30): Wir haben gewonnen! 3:2 gegen Echternach! · Lina (17:32): Super! Wer hat die Tore geschossen? · Ben (17:33): Ich ein Tor, Malik zwei. · Lina (17:34): Und Noah? Er ist doch hingefallen, oder? · Ben (17:36): Ja, in der zweiten Halbzeit. Aber es geht ihm gut. Er ist sofort wieder aufgestanden. · Lina (17:37): Zum Glück! Kommt ihr morgen ins Eiscafé? · Ben (17:38): Klar! Um drei Uhr vor dem Eiscafé!',
    rf: [['Bens Team hat verloren.', false], ['Malik hat zwei Tore geschossen.', true], ['Ben hat kein Tor geschossen.', false], ['Noah ist in der ersten Halbzeit hingefallen.', false], ['Noah geht es gut.', true], ['Die Freunde treffen sich morgen am Eiscafé.', true]],
    info: [['Gegen wen hat Bens Team gespielt?', 'Gegen Echternach.', ['Gegen Mersch.', 'Gegen Trier.', 'Gegen Junglinster.'], ['gegen Echternach', 'Echternach']],
      ['Wie viele Tore hat Ben geschossen?', 'Ein Tor.', ['Zwei Tore.', 'Drei Tore.', 'Kein Tor.'], ['ein Tor', 'eins', '1', 'eines', 'einen', 'Er hat ein Tor geschossen']],
      ['Was ist Noah passiert?', 'Er ist hingefallen.', ['Er ist zu spät gekommen.', 'Er hat ein Tor geschossen.', 'Er ist krank geworden.'], ['Er ist hingefallen', 'hingefallen', 'Er ist gefallen', 'gefallen']]] },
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
      html: () => lead('Du musst nicht jedes Wort verstehen. So gehst du vor:') +
        regeln(['① Lies die <b>Frage</b> oder den Satz.', '② Such im Text das <b>Schlüsselwort</b> (Name, Zahl, Tag, Ort).', '③ Lies den Satz im Text <b>genau</b> – und vergleiche.']) +
        kasten(TEXTE[0]) + soTest('Lies den Text. Richtig oder falsch?', '', '„Amira ist mit dem Zug nach Trier gefahren.“', '<b>falsch</b> – im Text steht: Wir sind mit dem <b>Bus</b> gekommen.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Richtig oder falsch: auf kleine Wörter achten', kurz: 'Achte auf <b>Zahlen, Tage, Namen, Orte</b> und auf <b>nicht / kein</b>.',
      html: () => lead('Falsche Sätze sehen fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders:') +
        regeln(['Text: „am <b>Donnerstag</b>“ – Satz: „am <b>Freitag</b>“ → falsch', 'Text: „Ich habe eine Medaille bekommen“ – Satz: „Jade hat <b>keine</b> Medaille bekommen“ → falsch', 'Text: „Ich ein Tor, Malik zwei“ – Satz: „Malik hat zwei Tore geschossen“ → richtig']) +
        trick('Ein Satz ist nur <b>richtig</b>, wenn <b>alles</b> stimmt.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Wo?</b> → Ort · <b>Wann?</b> → Zeit · <b>Wer?</b> → Person · <b>Was … gemacht?</b> → Tätigkeit. Antworte kurz.',
      html: () => lead('Das Fragewort sagt dir, was du im Text suchst. Eine kurze Antwort reicht:') +
        regeln(['Wann fährt die Klasse nach Hause? – <b>Am Donnerstag.</b>', 'Wer ist mit Jade gefahren? – <b>Ihr Vater.</b>', 'Was hat die Klasse gestern besichtigt? – <b>Die Porta Nigra.</b>']) +
        achtung('Fragt die Aufgabe im Perfekt („Was hat … gemacht?“), kannst du auch im Perfekt antworten: Sie hat ein Eis <b>gegessen</b>.'),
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

// ---------- Etappe 7: Mein Text – eine Postkarte aus einer Stadt ----------
const E7 = {
  id: 'text', t: 'Mein Text: Postkarte aus einer Stadt', sy: '✉️', farbe: '#2fd3a0', ex: 'Teil 7', punkte: 8,
  imTest: [['Schreib eine Postkarte aus einer Stadt (acht ganze Sätze): Wo bist du? Wie ist die Stadt? Was hast du gestern gemacht? Wohin bist du gegangen? Was findest du am besten? Was machst du morgen? Gib einen Tipp. Grüße am Ende.']],
  regeln: [{ t: 'So schreibst du eine Postkarte', kurz: '',
    html: () => lead('Im Test schreibst du eine kurze Postkarte aus einer Stadt. Hier baust du sie <b>einmal</b> – dann lernst du sie, bis sie sitzt.') +
      textKasten('Beispiel: Amira schreibt aus Trier', 'Liebe Nele, ich bin gerade in Trier. Die Stadt ist sehr alt und schön. Gestern habe ich die Porta Nigra besichtigt. Dann bin ich zum Hauptmarkt gegangen. Am besten finde ich das Eiscafé am Hauptmarkt. Morgen fahren wir nach Hause. Mein Tipp: Komm auch einmal nach Trier! Viele Grüße von Amira') +
      regeln(['Was du gemacht hast, erzählst du im <b>Perfekt</b>: Ich <b>habe</b> … besichtigt. Ich <b>bin</b> … gegangen.', 'Bewegung von A nach B → <b>sein</b>: Ich bin gegangen, gefahren, gelaufen.', 'Dein Tipp ist ein <b>Imperativ</b>: Komm …! Besuch …! Nimm …!', 'Jeder Satz beginnt mit einem <b>Großbuchstaben</b> und endet mit <b>.</b> oder <b>!</b>']) +
      achtung('Du darfst eine ausgedachte Stadt oder Reise nehmen. Deine Adresse gehört <b>nicht</b> auf die Karte.') }],
  schreiben: {
    consigne: ['Schreib eine Postkarte aus einer Stadt. Schreib einen ganzen Satz.'],
    merken: ['Ich bin gerade in … · Die Stadt ist …', 'Gestern habe ich … besichtigt / gegessen / gekauft. · Dann bin ich … gegangen / gefahren.', 'Am besten finde ich … · Morgen … · Mein Tipp: Komm …! · Viele Grüße von …', 'Perfekt: haben oder sein + Partizip am Ende. Tipp = Imperativ.'],
    felder: [
      { id: 'ort', frage: 'Wo bist du gerade?', vor: 'Ich bin gerade in', beispiele: ['Trier', 'Luxemburg-Stadt', 'Metz', 'Brüssel'], muss: '\\b(bin|sind)\\b' },
      { id: 'stadt', frage: 'Wie ist die Stadt?', vor: 'Die Stadt ist', beispiele: ['sehr alt und schön', 'groß und ein bisschen laut', 'klein, aber toll'], muss: '\\b(ist|finde|gefällt)\\b' },
      { id: 'gestern', frage: 'Was hast du gestern gemacht? (Perfekt mit haben)', vor: 'Gestern habe ich', beispiele: ['die Porta Nigra besichtigt', 'ein Eis gegessen', 'viele Fotos gemacht', 'ein T-Shirt gekauft'], muss: '\\b(habe|haben|hat)\\b' },
      { id: 'weg', frage: 'Wohin bist du gegangen oder gefahren? (Perfekt mit sein)', vor: 'Dann bin ich', beispiele: ['zum Hauptmarkt gegangen', 'mit dem Schiff gefahren', 'an der Mosel spazieren gegangen'], muss: '\\b(bin|sind)\\b' },
      { id: 'besten', frage: 'Was findest du am besten?', vor: 'Am besten finde ich', beispiele: ['das Eiscafé am Hauptmarkt', 'die Kaiserthermen', 'den Dom', 'den Park'], muss: 'besten|gefällt|mag|liebe' },
      { id: 'morgen', frage: 'Was machst du morgen?', vor: 'Morgen', beispiele: ['fahren wir nach Hause', 'besuchen wir ein Museum', 'gehen wir ins Schwimmbad'], muss: 'morgen' },
      { id: 'tipp', frage: 'Gib deiner Freundin oder deinem Freund einen Tipp (Imperativ).', vor: 'Mein Tipp:', nach: '!', beispiele: ['Komm auch einmal nach Trier', 'Besuch unbedingt die Porta Nigra', 'Nimm bequeme Schuhe mit'], muss: 'tipp|komm|besuch|geh|fahr|nimm|iss|mach|schau' },
      { id: 'gruss', frage: 'Wie endest du deine Postkarte?', vor: 'Viele Grüße von', beispiele: ['Amira', 'Sam', 'Lio'], muss: 'gr(ü|ue)(ß|ss)e|bis bald|tschüss' },
    ],
  },
};

export default {
  code: 'TEST-DE2', fach: 'de', nr: 2, titel: 'Stadt, Sport und große Ideen', thema: 'Wege in der Stadt, Imperativ, lange Wörter, Satzzeichen, Perfekt mit haben und sein, Biografien, Aussehen', a1: '#b4432e', a2: '#ff9a76', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6, E7],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Stirnband „Ziel“', { art: 'kopf', sy: '🏃', wert: 'stirnband', farbe: '#b4432e' }],
};
