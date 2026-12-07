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
// „So gehst du vor“: Vorgehen als nummerierte Schritte
const schritte = (z) => '<p class="pf-schritt"><b>So gehst du vor:</b></p><ol class="pf-schritte">' + z.map((x) => '<li>' + x + '</li>').join('') + '</ol>';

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
      html: () => lead('Der <b>Imperativ</b> ist eine Aufforderung: Du sagst jemandem, was er tun soll. Zum Beispiel bei einer Wegbeschreibung: <i>Geh geradeaus!</i>') +
        schritte(['Bilde die du-Form: du gehst, du nimmst.', 'Streich <b>du</b> und die Endung <b>-st</b>: <s>du</s> geh<s>st</s> → Geh! (auch richtig: Gehe!)', 'Das Verb steht vorn und beginnt groß. Am Ende steht <b>!</b>']) +
        tabelle(['Verb', 'du …', 'Imperativ'], [['gehen', 'du geh<s>st</s>', '<b>Geh!</b>'], ['warten', 'du warte<s>st</s>', '<b>Warte!</b>'], ['nehmen', 'du nimm<s>st</s>', '<b>Nimm!</b>'], ['lesen', 'du liest', '<b>Lies!</b>'], ['fahren', 'du fährst', '<b>Fahr!</b>'], ['sein', 'du bist', '<b>Sei!</b>'], ['auf|schreiben', 'du schreibst auf', '<b>Schreib</b> … <b>auf</b>!']]) +
        achtung('Das <b>i</b> oder <b>ie</b> bleibt: Nimm! Lies! Gib! – aber aus <b>ä</b> wird wieder <b>a</b>: Fahr! (nicht: Fähr!). <b>sein</b> ist ganz anders: Sei!') +
        soTest('Ergänze den Imperativ.', '', 'Du sagst zu Noah: ' + L + ' geradeaus! (gehen)', '<b>Geh</b> geradeaus!'),
      aufgaben: ['impDu', 'impDu', 'impDu'] },
    { t: 'Der Imperativ mit ihr und Sie', kurz: 'ihr geht → <b>Geht!</b> · Sie gehen → <b>Gehen Sie!</b> · sein: <b>Sei! Seid! Seien Sie!</b>',
      html: () => lead('Sprichst du mit <b>mehreren</b> Freunden (ihr) oder <b>höflich</b> mit einem Erwachsenen (Sie), sieht der Imperativ anders aus.') +
        schritte(['Mit wem sprichst du? Mehrere Freunde → <b>ihr</b>. Ein Erwachsener → <b>Sie</b>.', '<b>ihr</b>: Nimm die ihr-Form und streich „ihr“: <s>ihr</s> geht → Geht!', '<b>Sie</b>: Nimm die Sie-Form und stell das Verb vor „Sie“: Sie gehen → Gehen Sie!']) +
        tabelle(['', 'du', 'ihr', 'Sie'], [['gehen', 'Geh!', '<b>Geht!</b>', '<b>Gehen Sie!</b>'], ['kommen', 'Komm!', '<b>Kommt!</b>', '<b>Kommen Sie!</b>'], ['lesen', 'Lies!', '<b>Lest!</b>', '<b>Lesen Sie!</b>'], ['sein', 'Sei leise!', '<b>Seid</b> leise!', '<b>Seien Sie</b> leise!']]) +
        achtung('ihr <b>seid</b> mit d – nicht „seit“. Bei Sie fehlt das „Sie“ nie: <b>Gehen Sie</b> geradeaus!') +
        soTest('Ergänze den Imperativ.', '', 'Frau Sommer sagt zur Klasse: ' + L + ' bitte leise! (sein)', '<b>Seid</b> bitte leise!'),
      aufgaben: ['impForm@einfach', 'impForm@einfach'] },
    { t: 'Verben mit zwei Teilen', kurz: 'ab|biegen: <b>Biegt</b> links <b>ab</b>! · vorbei|gehen: <b>Geh</b> am Dom <b>vorbei</b>! Der kleine Teil steht am Ende.',
      html: () => lead('Manche Verben haben zwei Teile: <b>ab|biegen</b>, <b>an|rufen</b>. Im Imperativ steht der Hauptteil vorn. Der kleine Teil steht <b>ganz am Ende</b>.') +
        schritte(['Trenn das Verb: ab|biegen → biegen + ab.', 'Bilde den Imperativ vom Hauptteil: Bieg! / Biegt! / Biegen Sie!', 'Stell den kleinen Teil ans Ende: Biegt links <b>ab</b>!']) +
        tabelle(['Verb', 'Imperativ'], [['ab|biegen', '<b>Bieg</b> an der Ampel links <b>ab</b>!'], ['vorbei|gehen', '<b>Geht</b> am Dom <b>vorbei</b>!'], ['an|rufen', '<b>Rufen Sie</b> Ihre Lehrerin <b>an</b>!'], ['mit|kommen', '<b>Komm</b> <b>mit</b>!']]) +
        achtung('Nicht: „Abbiegt links!“ Der kleine Teil steht nie vorn.') +
        soTest('Mach aus dem Satz einen Imperativ.', '', 'Ihr biegt links ab.', '<b>Biegt</b> links <b>ab</b>!'),
      aufgaben: ['umformen', 'umformen', 'impForm'] },
    { t: 'Wo ist das? am, an der, in der, im', kurz: '<b>am</b> Hauptmarkt · <b>an der</b> Mosel · <b>in der</b> Simeonstraße · <b>im</b> Planquadrat C1',
      html: () => lead('Mit dem Stadtplan sagst du, <b>wo</b> etwas liegt. Dafür brauchst du <b>an</b> oder <b>in</b> – und den Artikel.') +
        schritte(['Was ist es? Eine <b>Straße</b> oder ein <b>Planquadrat</b> → <b>in</b>. Ein Platz, ein Fluss, ein Ufer, ein Tor → <b>an</b>.', 'Such den Artikel: der, die oder das?', 'der / das → <b>am</b> oder <b>im</b>. die → <b>an der</b> oder <b>in der</b>.']) +
        tabelle(['', 'der / das', 'die'], [['an', '<b>am</b> Hauptmarkt (der) · <b>am</b> Ufer (das)', '<b>an der</b> Mosel · <b>an der</b> Porta Nigra'], ['in', '<b>im</b> Planquadrat D2 (das)', '<b>in der</b> Simeonstraße']]) +
        achtung('<b>am</b> = an dem, <b>im</b> = in dem. Jede <b>Straße</b> ist „die“: <b>in der</b> Fleischstraße.') +
        soTest('Ergänze: am, an der, in der, im.', '', 'Trier liegt ' + L + ' Mosel.', 'Trier liegt <b>an der</b> Mosel.'),
      aufgaben: ['wo', 'wo'] },
  ],
  karten: {
    impDu: { t: 'Imperativ mit du', gen: (b) => {
      const [v, du, satz, r, f, h] = zufall(IMP_DU), warum = esc(du) + ' → <b>' + esc(satz.replace('___', r[0])) + '</b> – ohne -st, ohne „du“.' + (h ? ' ' + esc(h) : '');
      if (b < 2) return W('Du sagst zu Noah: ' + lueckeSatz(satz) + ' <small>(' + v + ')</small>', r[0], f, warum, { consigne: ['Ergänze den Imperativ.'] });
      return TL('Du sagst zu Noah (<b>du</b>). Ergänze den Imperativ von <b>' + v + '</b>.', satz, r, warum, { consigne: ['Ergänze den Imperativ.'] });
    } },
    impForm: { t: 'Imperativ mit ihr und Sie', gen: (b, thema) => {
      const [p, v, form, satz, r, f] = zufall(thema === 'einfach' ? IMP_IS.filter((x) => !/^(ab|an|auf|mit|vorbei)/.test(x[1])) : IMP_IS), wem = p === 'ihr' ? 'Frau Sommer sagt zur Klasse (<b>ihr</b>):' : 'Du sprichst höflich mit einer Frau (<b>Sie</b>):';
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
    { t: 'Zusammengesetzte Nomen: der Artikel', kurz: 'die Stadt + der <b>Plan</b> = <b>der</b> Stadtplan – das <b>letzte</b> Wort bestimmt den Artikel.',
      html: () => lead('Aus zwei Nomen wird ein neues Nomen: die Stadt + der Plan = <b>der Stadtplan</b>. Das erste Wort sagt, <b>was für ein</b> Plan es ist: ein Plan von der Stadt.') +
        schritte(['Such das <b>letzte</b> Wort: Stadt<b>plan</b> → Plan.', 'Welchen Artikel hat es? <b>der</b> Plan.', 'Dieser Artikel gilt für das ganze Wort: <b>der</b> Stadtplan.']) +
        tabelle(['Teil 1', 'Teil 2', 'neues Wort'], [['das Haus', 'die Aufgabe', '<b>die</b> Hausaufgabe'], ['die Schule', 'das Heft', '<b>das</b> Schulheft'], ['das Rad', 'die Tour', '<b>die</b> Radtour'], ['der Mittag', 'das Essen', '<b>das</b> Mittagessen']]) +
        achtung('Der Artikel vom <b>ersten</b> Wort zählt nicht: nicht „die Schulbus“, sondern <b>der</b> Schulbus (der Bus).') +
        soTest('Schreib das neue Wort mit Artikel.', '', 'die Schule + der Bus = ' + L, '<b>der</b> Schulbus'),
      aufgaben: ['artikel', 'artikel'] },
    { t: 'Zusammen schreiben – nur vorn groß', kurz: 'Man schreibt <b>zusammen</b>, nur der Anfang ist groß: die Winter<b>j</b>acke. Manchmal kommt etwas dazwischen: Klasse<b>n</b>zimmer, Geburtstag<b>s</b>kuchen.',
      html: () => lead('Das neue Wort ist <b>ein</b> Wort. Du schreibst es ohne Leerzeichen. Nur der erste Buchstabe ist groß.') +
        schritte(['Schreib das erste Wort ohne Artikel: Winter', 'Häng das zweite Wort <b>klein</b> an: Winter<b>j</b>acke', 'Setz den Artikel vom letzten Wort davor: <b>die</b> Winterjacke.']) +
        regeln(['die Schul<s>e</s> + der Bus → der Schulbus (das e fällt weg)', 'die Klasse → das Klasse<b>n</b>zimmer · der Geburtstag → der Geburtstag<b>s</b>kuchen']) +
        achtung('Nicht: „die Winter Jacke“, nicht: „die WinterJacke“. Richtig: <b>die Winterjacke</b>.') +
        soTest('Schreib das neue Wort mit Artikel.', '', 'der Winter + die Jacke', '<b>die Winterjacke</b>'),
      aufgaben: ['bauen', 'bauen'] },
    { t: 'Satzarten erkennen', kurz: 'Aussage <b>.</b> · W-Frage <b>?</b> · Ja-/Nein-Frage <b>?</b> · Aufforderung <b>!</b>',
      html: () => lead('Es gibt vier <b>Satzarten</b>. Du erkennst sie am <b>Anfang</b> vom Satz. Jede Satzart hat ihr Zeichen am Ende.') +
        schritte(['Beginnt der Satz mit einem <b>Fragewort</b> (wer, wo, wann …)? → W-Frage <b>?</b>', 'Beginnt er mit dem <b>Verb</b>? Frag: Wer tut es? Steht das danach (du, ihr, Lina, der Bus)? → Ja-/Nein-Frage <b>?</b> Steht es nicht da? → Aufforderung <b>!</b>', 'Sonst (Person oder Zeit vorn, Verb auf Position 2) → Aussage <b>.</b>']) +
        tabelle(['Satzart', 'Verb', 'Zeichen', 'Beispiel'], [['Aussage', 'Position 2', '<b>.</b>', 'Der Bus fährt um drei.'], ['W-Frage', 'Position 2', '<b>?</b>', 'Wann fährt der Bus?'], ['Ja-/Nein-Frage', 'Position 1', '<b>?</b>', 'Fährt der Bus um drei?'], ['Aufforderung', 'Position 1', '<b>!</b>', 'Komm mit!']]) +
        achtung('<b>Hast du</b> Hunger? ist eine Frage (du steht da). <b>Ruf</b> mich an! ist eine Aufforderung (du steht nicht da).') +
        soTest('Setze die Satzzeichen. Achte auf große Buchstaben.', '', 'Wann fährt der Bus …', 'W-Frage → Wann fährt der Bus<b>?</b>'),
      aufgaben: ['satzart', 'satzart'] },
    { t: 'Satzzeichen setzen – danach groß', kurz: 'Am Satzende <b>. ? !</b> – danach geht es <b>groß</b> weiter.',
      html: () => lead('Im Test bekommst du einen kurzen Text <b>ohne</b> Satzzeichen. Du schreibst ihn richtig ab.') +
        schritte(['Such das Ende von jedem Satz. Lies leise: Wo macht deine Stimme eine Pause? Wo beginnt ein neues Verb mit neuer Person?', 'Bestimm die Satzart und setz <b>.</b> oder <b>?</b> oder <b>!</b>', 'Schreib den ersten Buchstaben von jedem Satz <b>groß</b>.']) +
        regeln(['hast du Hunger ich habe noch Chips', '→ <b>H</b>ast du Hunger<b>?</b> <b>I</b>ch habe noch Chips<b>.</b>']) +
        achtung('Nach <b>. ? !</b> beginnt ein neuer Satz – immer mit einem <b>großen</b> Buchstaben.') +
        soTest('Setze die Satzzeichen. Achte auf große Buchstaben.', '', 'wo ist Jana sie ist im Bus', '<b>W</b>o ist Jana<b>?</b> <b>S</b>ie ist im Bus<b>.</b>'),
      aufgaben: ['schreibung', 'schreibung'] },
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
      const r2 = bauText(t, (a) => (a === 'i' ? '.' : ZEICHEN[a]));   // Aufforderung mit Punkt ist auch richtig
      return T('Schreib den Text richtig ab: mit Satzzeichen und großen Buchstaben.<br><b>' + esc(roh) + '</b>', r2 === r ? r : [r, r2], warum, { breit: true, gross: true, consigne: ['Setze die Satzzeichen. Achte auf große Buchstaben.'] });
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
      html: () => lead('Mit dem <b>Perfekt</b> erzählst du, was <b>schon passiert</b> ist: gestern, am Wochenende. Es hat zwei Teile: <b>haben</b> und das <b>Partizip</b> (gespielt, gemacht).') +
        schritte(['Such die Person und nimm die passende Form von <b>haben</b>. Sie steht auf Position 2.', 'Der Rest vom Satz kommt in die Mitte.', 'Das <b>Partizip</b> kommt ganz ans Ende.']) +
        tabelle(['', 'haben (Position 2)', '…', 'Partizip (Ende)'], [['Ich', '<b>habe</b>', 'Fußball', '<b>gespielt</b>.'], ['Lina', '<b>hat</b>', 'ein Foto', '<b>gemacht</b>.'], ['Wir', '<b>haben</b>', 'den Dom', '<b>besucht</b>.']]) +
        regeln(['ich <b>habe</b> · du <b>hast</b> · er/sie <b>hat</b> · wir <b>haben</b> · ihr <b>habt</b> · sie <b>haben</b>']) +
        achtung('Das Partizip steht am <b>Ende</b>: Ich habe Karten <b>gespielt</b>. Nicht: „Ich habe gespielt Karten.“') +
        soTest('Schreib die Sätze im Perfekt.', '', 'Ich spiele Karten.', 'Ich <b>habe</b> Karten <b>gespielt</b>.'),
      aufgaben: ['haben', 'haben', 'satz@get'] },
    { t: 'Das Partizip: ge … t', kurz: '<b>ge</b> + Stamm + <b>t</b>: spielen → <b>ge</b>spiel<b>t</b> · nach t und d: warten → <b>ge</b>wart<b>et</b>',
      html: () => lead('Das <b>Partizip</b> ist die Verb-Form am Ende vom Perfekt-Satz. Bei den meisten Verben baust du es so: <b>ge</b> + Stamm + <b>t</b>.') +
        schritte(['Nimm den Stamm: spiel<s>en</s> → spiel.', 'Setz <b>ge</b> davor: gespiel.', 'Häng <b>t</b> an: gespiel<b>t</b>. Endet der Stamm auf t oder d, häng <b>et</b> an: gewart<b>et</b>.']) +
        tabelle(['Verb', 'Stamm', 'Partizip'], [['spielen', 'spiel', '<b>ge</b>spiel<b>t</b>'], ['kaufen', 'kauf', '<b>ge</b>kauf<b>t</b>'], ['machen', 'mach', '<b>ge</b>mach<b>t</b>'], ['warten', 'wart', '<b>ge</b>wart<b>et</b>'], ['reden', 'red', '<b>ge</b>red<b>et</b>']]) +
        achtung('Das <b>t</b> am Ende nicht vergessen: gespielt – nicht „gespielen“ oder „gespiel“.') +
        soTest('Ergänze das Partizip.', '', 'Wir haben Frisbee ' + L + '. (spielen)', 'Wir haben Frisbee <b>gespielt</b>.'),
      aufgaben: ['partizip', 'partizip'] },
    { t: 'Ohne ge: be-, ver-, er-, -ieren', kurz: 'besuchen → <b>besucht</b> · erzählen → <b>erzählt</b> · telefonieren → <b>telefoniert</b> – ohne ge!',
      html: () => lead('Manche Verben bekommen <b>kein ge</b>. Du erkennst sie am <b>Anfang</b> oder am <b>Ende</b> vom Verb.') +
        schritte(['Schau auf den Anfang: <b>be-</b>, <b>ver-</b> oder <b>er-</b>? → kein ge.', 'Schau auf das Ende: <b>-ieren</b>? → kein ge.', 'Bau das Partizip ohne ge: besuch + t → <b>besucht</b>.']) +
        tabelle(['Verb', 'Partizip'], [['<b>be</b>suchen', 'besucht'], ['<b>be</b>antworten', 'beantwortet'], ['<b>ver</b>kaufen', 'verkauft'], ['<b>er</b>zählen', 'erzählt'], ['telefon<b>ieren</b>', 'telefoniert'], ['train<b>ieren</b>', 'trainiert']]) +
        achtung('Nicht: „gebesucht“, „getelefoniert“. Und: vergessen → <b>vergessen</b> (ohne ge, Ende -en).') +
        soTest('Ergänze das Partizip.', '', 'Wir haben den Dom ' + L + '. (besuchen)', 'Wir haben den Dom <b>besucht</b>.'),
      aufgaben: ['ohneGe', 'ohneGe'] },
    { t: 'Wichtige unregelmäßige Partizipien', kurz: 'essen → <b>gegessen</b> · trinken → <b>getrunken</b> · lesen → <b>gelesen</b> · schreiben → <b>geschrieben</b> · sehen → <b>gesehen</b>',
      html: () => lead('Einige Verben sind <b>unregelmäßig</b>. Ihr Partizip endet auf <b>-en</b>. Oft ändert sich auch der Vokal (a, e, i, o, u). Du lernst sie als Liste.') +
        schritte(['Ist das Verb in der Liste? Dann nimm das Partizip aus der Liste.', 'Sprich die Paare laut: essen – gegessen, trinken – getrunken.', 'Prüfe das Ende: <b>-en</b>, nicht -t.']) +
        tabelle(['Verb', 'Partizip', 'Verb', 'Partizip'], [['essen', 'gegess<b>en</b>', 'sehen', 'geseh<b>en</b>'], ['trinken', 'getr<b>u</b>nk<b>en</b>', 'finden', 'gef<b>u</b>nd<b>en</b>'], ['lesen', 'geles<b>en</b>', 'nehmen', 'gen<b>o</b>mm<b>en</b>'], ['schreiben', 'geschr<b>ie</b>b<b>en</b>', 'helfen', 'geh<b>o</b>lf<b>en</b>'], ['backen', 'geback<b>en</b>', 'schlafen', 'geschlaf<b>en</b>'], ['geben', 'gegeb<b>en</b>', 'singen', 'ges<b>u</b>ng<b>en</b>']]) +
        achtung('Nicht: „getrinkt“ oder „geseht“. Richtig: <b>getrunken</b>, <b>gesehen</b>.') +
        soTest('Ergänze das Partizip.', '', 'Ich habe eine Postkarte ' + L + '. (schreiben)', 'Ich habe eine Postkarte <b>geschrieben</b>.'),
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
    satz: { t: 'Sätze im Perfekt', gen: (b, thema) => perfKarte(thema === 'get' ? PERF_H.filter((x) => /^ge.+t$/.test(x[4])) : PERF_H, b) },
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
    { t: 'Perfekt mit sein: wann?', kurz: 'Bewegung von A nach B und Veränderung → <b>sein</b>: Ich <b>bin</b> gelaufen. Er <b>ist</b> hingefallen. Sonst meistens → <b>haben</b>.',
      html: () => lead('Die meisten Verben bilden das Perfekt mit <b>haben</b>. Einige nehmen <b>sein</b>: Verben der <b>Bewegung</b> von A nach B und der <b>Veränderung</b>.') +
        schritte(['Geht, fährt, läuft, fällt oder kommt jemand von A nach B? → <b>sein</b>', 'Verändert sich etwas (aufstehen, hinfallen, werden)? Oder ist es <b>bleiben</b> oder <b>sein</b>? → <b>sein</b>', 'Alles andere (spielen, machen, essen, schlafen …) → <b>haben</b>']) +
        tabelle(['wann?', 'Beispiel'], [['Bewegung von A nach B', 'Ich <b>bin</b> ins Ziel gelaufen. · Wir <b>sind</b> nach Trier gefahren.'], ['Veränderung', 'Er <b>ist</b> hingefallen. · Sie <b>ist</b> Zweite geworden.'], ['bleiben und sein', 'Noah <b>ist</b> geblieben. · Wir <b>sind</b> in Trier gewesen.']]) +
        achtung('Nicht alles mit Sport ist eine Bewegung von A nach B: Nele <b>hat</b> zwölf Punkte gemacht. Yusuf <b>hat</b> trainiert.') +
        soTest('Ergänze haben oder sein.', '', 'Chloe ' + L + ' Zweite geworden.', 'Chloe <b>ist</b> Zweite geworden.'),
      aufgaben: ['hs', 'hs', 'hs'] },
    { t: 'Die Formen von sein', kurz: 'ich <b>bin</b> · du <b>bist</b> · er/sie <b>ist</b> · wir <b>sind</b> · ihr <b>seid</b> · sie <b>sind</b> – das Partizip steht am Ende.',
      html: () => lead('Die Form von <b>sein</b> steht auf <b>Position 2</b>, das Partizip <b>am Ende</b> – genau wie bei haben.') +
        schritte(['Such die Person.', 'Nimm die Form: ich bin, du bist, er/sie ist, wir sind, ihr seid, sie sind.', 'Das Partizip bleibt am Ende.']) +
        tabelle(['', 'sein (Position 2)', '…', 'Partizip (Ende)'], [['Ich', '<b>bin</b>', 'ins Ziel', 'gelaufen.'], ['Du', '<b>bist</b>', 'mit dem Rad', 'gefahren.'], ['Noah', '<b>ist</b>', 'bei mir', 'geblieben.'], ['Wir', '<b>sind</b>', 'nach Hause', 'gegangen.'], ['Ihr', '<b>seid</b>', 'zu spät', 'gekommen.']]) +
        achtung('ihr <b>seid</b> (mit d) – nicht „seit“. „seit“ sagt eine Zeit: seit Montag.') +
        soTest('Ergänze sein.', '', 'Ihr ' + L + ' mit dem Bus gefahren.', 'Ihr <b>seid</b> mit dem Bus gefahren.'),
      aufgaben: ['seinForm', 'seinForm'] },
    { t: 'Partizipien mit -en', kurz: 'laufen → gelauf<b>en</b> · fahren → gefahr<b>en</b> · gehen → geg<b>a</b>ng<b>en</b> · werden → gew<b>o</b>rd<b>en</b> · hin|fallen → hin<b>ge</b>fallen',
      html: () => lead('Viele Verben mit sein sind <b>unregelmäßig</b>. Ihr Partizip endet auf <b>-en</b>. Lern sie als Liste.') +
        schritte(['Such das Verb in der Liste.', 'Hat es zwei Teile (hin|fallen)? Dann steht <b>ge</b> in der Mitte: hin<b>ge</b>fallen.', 'Prüfe das Ende: <b>-en</b>. (Ausnahme: starten → gestart<b>et</b>)']) +
        tabelle(['Verb', 'Partizip', 'Verb', 'Partizip'], [['laufen', 'gelaufen', 'gehen', 'gegangen'], ['fahren', 'gefahren', 'werden', 'geworden'], ['kommen', 'gekommen', 'bleiben', 'geblieben'], ['fallen', 'gefallen', 'sein', 'gewesen'], ['schwimmen', 'geschwommen', 'auf|stehen', 'aufgestanden']]) +
        achtung('Bei zwei Teilen steht <b>ge</b> in der Mitte: hin<b>ge</b>fallen, auf<b>ge</b>standen – nicht „gehinfallen“.') +
        soTest('Ergänze das Partizip.', '', 'Wir sind mit dem Bus ' + L + '. (fahren)', 'Wir sind mit dem Bus <b>gefahren</b>.'),
      aufgaben: ['partizipEn', 'partizipEn'] },
    { t: 'Einen Satz ins Perfekt setzen', kurz: 'Verb finden → haben oder sein? → Form auf Position 2 → Partizip ans Ende: Ich <b>bin</b> ins Ziel <b>gelaufen</b>.',
      html: () => lead('Im Test bekommst du einen Satz im Präsens (jetzt). Du schreibst ihn im Perfekt.') +
        schritte(['Such das Verb: Ich <b>laufe</b> ins Ziel. → laufen.', 'haben oder sein? Bewegung von A nach B → <b>sein</b>: ich <b>bin</b>.', 'Der Rest bleibt in der Mitte. Das Partizip kommt ans Ende: Ich bin ins Ziel <b>gelaufen</b>.']) +
        regeln(['Wir fahren nach Trier. → Wir <b>sind</b> nach Trier <b>gefahren</b>.', 'Ich stehe früh auf. → Ich <b>bin</b> früh <b>aufgestanden</b>.']) +
        achtung('Ein Verb mit zwei Teilen wird am Ende wieder <b>ein</b> Wort: Ich stehe früh auf. → Ich bin früh <b>aufgestanden</b>.') +
        soTest('Schreib die Sätze im Perfekt.', '', 'Du kommst zu spät.', 'Du <b>bist</b> zu spät <b>gekommen</b>.'),
      aufgaben: ['erzaehl', 'erzaehl', 'hs'] },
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
      html: () => lead('Jahreszahlen bis 1999 sagst du in <b>zwei Teilen</b>: 19 | 08 → neunzehnhundert | acht. Ab 2000 sagst du die Zahl ganz normal: zweitausendacht.') +
        schritte(['Vor 2000: Teil die Zahl in der Mitte: 19 | 75.', 'Sag den ersten Teil mit <b>hundert</b>: neunzehnhundert.', 'Häng den zweiten Teil an. Alles ist <b>ein</b> Wort: neunzehnhundertfünfundsiebzig.']) +
        tabelle(['Jahr', 'so sagst du es'], [['1888', 'achtzehnhundertachtundachtzig'], ['1908', 'neunzehnhundertacht'], ['1975', 'neunzehnhundertfünfundsiebzig'], ['2008', 'zweitausendacht'], ['2026', 'zweitausendsechsundzwanzig']]) +
        regeln(['Bei 75 sagst du zuerst die Einer, dann die Zehner: fünf<b>und</b>siebzig.']) +
        achtung('Kein „in“ vor der Jahreszahl! Richtig: <b>1975</b> hat sie … oder <b>Im Jahr 1975</b> hat sie … – falsch: „In 1975“.') +
        soTest('Schreib die Jahreszahlen in Wörtern.', '', '1999', 'neunzehnhundertneunundneunzig'),
      aufgaben: ['jahr', 'jahr', 'jahrSatz'] },
    { t: 'Eine Biografie: ist oder hat?', kurz: 'Biografien erzählen ein Leben im Perfekt: Er <b>ist</b> 1962 geboren. Er <b>hat</b> in Mersch gewohnt. Sie <b>ist</b> 2015 gestorben.',
      html: () => lead('Eine <b>Biografie</b> erzählt das Leben einer Person – meistens im <b>Perfekt</b>.') +
        schritte(['Such das Partizip am Ende vom Satz.', 'geboren, gestorben, aufgewachsen, gezogen, gefahren → <b>sein</b> (ist).', 'Alles andere (gewohnt, gearbeitet, erfunden, gegründet …) → <b>haben</b> (hat).']) +
        tabelle(['mit sein', 'mit haben'], [['<b>ist</b> geboren', '<b>hat</b> gelebt / gewohnt'], ['<b>ist</b> aufgewachsen', '<b>hat</b> gelernt / gearbeitet'], ['<b>ist</b> nach … gefahren / gezogen', '<b>hat</b> erfunden / gegründet'], ['<b>ist</b> gestorben', '<b>hat</b> gebaut / gezeichnet']]) +
        achtung('<b>geboren</b> geht immer mit sein: Ich <b>bin</b> 2012 geboren. Nicht: „Ich habe geboren.“') +
        soTest('Ergänze die Biografie.', '', 'Paul Weber ' + L + ' 1962 in Mersch geboren.', 'Paul Weber <b>ist</b> 1962 in Mersch geboren.'),
      aufgaben: ['bio', 'bio', 'jahrSatz'] },
    { t: 'Aussehen beschreiben', kurz: 'Sie <b>ist</b> groß. · Er <b>hat</b> kurze Haare. · Sie <b>trägt</b> eine Jacke. · Er <b>hat</b> eine Mütze <b>auf</b>.',
      html: () => lead('Für das Aussehen brauchst du drei Verben: <b>ist</b>, <b>hat</b> und <b>trägt</b>.') +
        schritte(['Schau auf die Wörter nach der Lücke.', 'Nur ein Adjektiv (groß, schlank)? → <b>ist</b> (zwei Personen: <b>sind</b>).', 'Haare, Augen, Bart → <b>hat</b>. Kleidung (Jacke, T-Shirt) → <b>trägt</b>.']) +
        tabelle(['Verb', 'wofür?', 'Beispiel'], [['<b>ist</b>', 'Größe, Figur', 'Lio <b>ist</b> groß und schlank.'], ['<b>hat</b>', 'Haare, Augen, Bart', 'Nele <b>hat</b> blonde Haare.'], ['<b>trägt</b>', 'Kleidung', 'Ben <b>trägt</b> eine dunkle Jacke.'], ['<b>hat</b> … <b>auf</b>', 'Mütze auf dem Kopf', 'Sam <b>hat</b> eine Mütze <b>auf</b>.']]) +
        achtung('Steht am Ende „<b>auf</b>“, nimmst du <b>hat</b>: Er <b>hat</b> eine Mütze auf. Nicht: „Er trägt eine Mütze auf.“') +
        soTest('Ergänze: ist, hat oder trägt.', '', 'Nele ' + L + ' blonde Haare mit einem Pony.', 'Nele <b>hat</b> blonde Haare mit einem Pony.'),
      aufgaben: ['aussehen', 'aussehen'] },
    { t: 'Wer ist gemeint? ihn, ihm, ihr', kurz: 'er → <b>ihn</b> / <b>ihm</b> · sie → <b>sie</b> / <b>ihr</b> · sie (viele) → <b>sie</b> / <b>ihnen</b>',
      html: () => lead('Statt einen Namen zu wiederholen, sagt man oft <b>ihn, ihm, ihr, sie</b> oder <b>ihnen</b>. Diese Wörter heißen <b>Pronomen</b>. Du musst erkennen, <b>wer</b> gemeint ist.') +
        schritte(['Schau auf das Pronomen: <b>ihn / ihm</b> → ein Mann oder Junge. <b>ihr</b> → eine Frau oder ein Mädchen. <b>ihnen</b> → mehrere.', 'Such im Text davor einen passenden Namen.', 'Die Person, die gerade etwas tut, ist es meistens <b>nicht</b>: Noah hilft <b>ihm</b>. → ihm ist nicht Noah.']) +
        tabelle(['wer?', 'wen?', 'wem?'], [['er (Max)', '<b>ihn</b>', '<b>ihm</b>'], ['sie (Lina)', '<b>sie</b>', '<b>ihr</b>'], ['sie (viele)', '<b>sie</b>', '<b>ihnen</b>']]) +
        achtung('<b>sie</b> kann eine Frau sein oder mehrere Personen: Die Kinder warten. Frau Sommer holt <b>sie</b> ab. → sie = die Kinder.') +
        soTest('Wer ist gemeint?', '', 'Yusuf ist hingefallen. Noah hilft <u>ihm</u>.', 'ihm = <b>Yusuf</b>'),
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
    rf: [['Amira ist mit dem Zug nach Trier gefahren.', false, 'Im Text: „Wir sind am Montag mit dem Bus gekommen.“'], ['Die Jugendherberge liegt an der Mosel.', true, 'Im Text: „Die Jugendherberge liegt direkt an der Mosel.“'], ['Die Porta Nigra ist fast 1900 Jahre alt.', true, 'Im Text: „Sie ist fast 1900 Jahre alt!“'], ['Am Nachmittag war die Klasse im Dom.', false, 'Im Text: „Am Nachmittag sind wir zum Hauptmarkt gegangen“.'], ['Heute macht die Klasse eine Stadtrallye.', true, 'Im Text: „Heute machen wir eine Stadtrallye.“'], ['Am Freitag fährt die Klasse nach Hause.', false, 'Im Text: „Am Donnerstag fahren wir nach Hause.“']],
    info: [['Wie ist die Klasse nach Trier gekommen?', 'Mit dem Bus.', ['Mit dem Zug.', 'Mit dem Fahrrad.', 'Zu Fuß.'], ['mit dem Bus', 'Bus', 'Sie sind mit dem Bus gekommen', 'Mit dem Bus gekommen']],
      ['Was hat die Klasse gestern besichtigt?', 'Die Porta Nigra.', ['Den Dom.', 'Die Kaiserthermen.', 'Die Jugendherberge.'], ['die Porta Nigra', 'Porta Nigra', 'Sie haben die Porta Nigra besichtigt']],
      ['Was hat die Klasse am Hauptmarkt gemacht?', 'Sie hat ein Eis gegessen.', ['Sie hat Pizza gegessen.', 'Sie hat eine Rallye gemacht.', 'Sie hat Fotos gemacht.'], ['ein Eis gegessen', 'Eis gegessen', 'Eis essen', 'ein Eis', 'Eis', 'Sie haben ein Eis gegessen', 'Sie haben Eis gegessen']],
      ['Wann fährt die Klasse nach Hause?', 'Am Donnerstag.', ['Am Montag.', 'Heute.', 'Am Freitag.'], ['am Donnerstag', 'Donnerstag']]] },
  { titel: 'Flyer: Trier für Jugendliche', text: 'Entdeckt Trier mit uns! Jeden Samstag um 14 Uhr gibt es eine Stadtführung für Jugendliche. Sie beginnt vor der Porta Nigra und dauert eine Stunde. Ihr seht den Hauptmarkt, den Dom und die Kaiserthermen. Bringt bequeme Schuhe mit – wir gehen viel zu Fuß! Für Jugendliche kostet die Führung 4 Euro, für Erwachsene 8 Euro. Anmeldung: in der Tourist-Information an der Porta Nigra.',
    rf: [['Die Führung ist jeden Samstag.', true, 'Im Text: „Jeden Samstag um 14 Uhr gibt es eine Stadtführung“.'], ['Die Führung beginnt am Dom.', false, 'Im Text: „Sie beginnt vor der Porta Nigra“.'], ['Die Führung dauert zwei Stunden.', false, 'Im Text: „… und dauert eine Stunde.“'], ['Man soll bequeme Schuhe mitbringen.', true, 'Im Text: „Bringt bequeme Schuhe mit“.'], ['Für Jugendliche kostet die Führung 4 Euro.', true, 'Im Text: „Für Jugendliche kostet die Führung 4 Euro“.'], ['Man meldet sich im Hotel an.', false, 'Im Text: „Anmeldung: in der Tourist-Information“.']],
    info: [['Wann beginnt die Führung?', 'Um 14 Uhr.', ['Um 4 Uhr.', 'Um 8 Uhr.', 'Um 10 Uhr.'], ['um 14 Uhr', '14 Uhr', 'am Samstag um 14 Uhr', 'um zwei Uhr', 'um vierzehn Uhr', '14:00']],
      ['Wo beginnt die Führung?', 'Vor der Porta Nigra.', ['Am Hauptmarkt.', 'Am Dom.', 'In den Kaiserthermen.'], ['vor der Porta Nigra', 'an der Porta Nigra', 'Porta Nigra', 'bei der Porta Nigra']],
      ['Was kostet die Führung für Erwachsene?', '8 Euro.', ['4 Euro.', '12 Euro.', 'Nichts.'], ['8 Euro', 'acht Euro', '8 €', '8']]] },
  { titel: 'Mein großer Moment – von Jade', text: 'Letzten Sonntag war das Schwimmfest in Mersch. Ich bin um sieben Uhr aufgestanden. Ich war sehr nervös. Mein Vater ist mit mir zum Schwimmbad gefahren. Um zehn Uhr bin ich gestartet. Am Anfang bin ich zu schnell geschwommen, und nach 50 Metern war ich müde. Aber meine Freundin Sara hat laut gerufen: „Weiter, Jade!“ Ich habe nicht aufgehört. Am Ende bin ich Dritte geworden. Ich habe eine Medaille bekommen und war sehr stolz.',
    rf: [['Das Schwimmfest war in Mersch.', true, 'Im Text: „Letzten Sonntag war das Schwimmfest in Mersch.“'], ['Jade ist um zehn Uhr aufgestanden.', false, 'Im Text: „Ich bin um sieben Uhr aufgestanden.“ Um zehn Uhr ist sie gestartet.'], ['Jades Mutter ist mit ihr zum Schwimmbad gefahren.', false, 'Im Text: „Mein Vater ist mit mir zum Schwimmbad gefahren.“'], ['Am Anfang ist Jade zu schnell geschwommen.', true, 'Im Text: „Am Anfang bin ich zu schnell geschwommen“.'], ['Jade ist Dritte geworden.', true, 'Im Text: „Am Ende bin ich Dritte geworden.“'], ['Jade hat keine Medaille bekommen.', false, 'Im Text: „Ich habe eine Medaille bekommen“.']],
    info: [['Wer ist mit Jade zum Schwimmbad gefahren?', 'Ihr Vater.', ['Ihre Mutter.', 'Ihre Freundin Sara.', 'Ihr Trainer.'], ['ihr Vater', 'Vater', 'der Vater', 'Jades Vater', 'Ihr Vater ist mit ihr gefahren']],
      ['Was hat Sara gerufen?', '„Weiter, Jade!“', ['„Stopp, Jade!“', '„Langsam, Jade!“', '„Super, Jade!“'], ['Weiter, Jade', 'Weiter Jade', 'weiter', 'Sie hat Weiter, Jade gerufen']],
      ['Welchen Platz hat Jade gemacht?', 'Platz drei.', ['Platz eins.', 'Platz zwei.', 'Platz vier.'], ['Platz drei', 'Platz 3', 'Dritte', 'Sie ist Dritte geworden', 'den dritten Platz', 'dritter Platz', '3']]] },
  { titel: 'Biografie: Rita Hansen (ausgedacht)', text: 'Rita Hansen ist in Diekirch aufgewachsen. Schon als Kind hat sie gern gebastelt. 1972 ist sie nach Luxemburg-Stadt gezogen und hat als Schneiderin gearbeitet. Sie hatte immer viele Taschen in der Hand. Bei Regen hatte sie keine Hand frei für einen Schirm. 1975 hatte sie eine Idee: ein Hut mit einem kleinen Schirm! Sie hat ihn selbst genäht. Viele Leute wollten den Hut kaufen. 1980 hat sie ein kleines Geschäft gegründet.',
    rf: [['Rita Hansen ist in Diekirch aufgewachsen.', true, 'Im Text: „Rita Hansen ist in Diekirch aufgewachsen.“'], ['Als Kind hat Rita nicht gern gebastelt.', false, 'Im Text: „Schon als Kind hat sie gern gebastelt.“'], ['1972 ist Rita nach Luxemburg-Stadt gezogen.', true, 'Im Text: „1972 ist sie nach Luxemburg-Stadt gezogen“.'], ['Rita hat als Bäckerin gearbeitet.', false, 'Im Text: „… und hat als Schneiderin gearbeitet.“'], ['Den Hut hat Rita selbst genäht.', true, 'Im Text: „Sie hat ihn selbst genäht.“'], ['1975 hat Rita ein Geschäft gegründet.', false, 'Im Text: „1980 hat sie ein kleines Geschäft gegründet.“ 1975 hatte sie die Idee.']],
    info: [['Was war Ritas Beruf?', 'Schneiderin.', ['Bäckerin.', 'Lehrerin.', 'Verkäuferin.'], ['Schneiderin', 'Sie war Schneiderin', 'Sie hat als Schneiderin gearbeitet']],
      ['Was hat Rita erfunden?', 'Einen Hut mit einem kleinen Schirm.', ['Einen Schirm mit Taschen.', 'Eine Tasche mit Licht.', 'Einen Regenmantel.'], ['einen Hut mit einem Schirm', 'einen Hut mit Schirm', 'Hut mit Schirm', 'einen Hut mit einem kleinen Schirm', 'ein Hut mit einem kleinen Schirm', 'einen Schirmhut']],
      ['Wann hat Rita ihr Geschäft gegründet?', '1980.', ['1972.', '1975.', '1990.'], ['1980', 'im Jahr 1980', 'neunzehnhundertachtzig']]] },
  { titel: 'Klassenchat 7P2 · Samstag', text: 'Ben (17:30): Wir haben gewonnen! 3:2 gegen Echternach! · Lina (17:32): Super! Wer hat die Tore geschossen? · Ben (17:33): Ich ein Tor, Malik zwei. · Lina (17:34): Und Noah? Er ist doch hingefallen, oder? · Ben (17:36): Ja, in der zweiten Halbzeit. Aber es geht ihm gut. Er ist sofort wieder aufgestanden. · Lina (17:37): Zum Glück! Kommt ihr morgen ins Eiscafé? · Ben (17:38): Klar! Um drei Uhr vor dem Eiscafé!',
    rf: [['Bens Team hat verloren.', false, 'Im Text: „Wir haben gewonnen! 3:2 gegen Echternach!“'], ['Malik hat zwei Tore geschossen.', true, 'Im Text: „Ich ein Tor, Malik zwei.“'], ['Ben hat kein Tor geschossen.', false, 'Im Text: Ben schreibt „Ich ein Tor“ – er hat ein Tor geschossen.'], ['Noah ist in der ersten Halbzeit hingefallen.', false, 'Im Text: „Ja, in der zweiten Halbzeit.“'], ['Noah geht es gut.', true, 'Im Text: „Aber es geht ihm gut.“'], ['Die Freunde treffen sich morgen am Eiscafé.', true, 'Im Text: „Klar! Um drei Uhr vor dem Eiscafé!“']],
    info: [['Gegen wen hat Bens Team gespielt?', 'Gegen Echternach.', ['Gegen Mersch.', 'Gegen Trier.', 'Gegen Junglinster.'], ['gegen Echternach', 'Echternach']],
      ['Wie viele Tore hat Ben geschossen?', 'Ein Tor.', ['Zwei Tore.', 'Drei Tore.', 'Kein Tor.'], ['ein Tor', 'eins', '1', 'eines', 'einen', 'Er hat ein Tor geschossen']],
      ['Was ist Noah passiert?', 'Er ist hingefallen.', ['Er ist zu spät gekommen.', 'Er hat ein Tor geschossen.', 'Er ist krank geworden.'], ['Er ist hingefallen', 'hingefallen', 'Er ist gefallen', 'gefallen']]] },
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
        schritte(['Lies zuerst die <b>Frage</b> oder den Satz.', 'Such im Text das <b>Schlüsselwort</b>. Das ist das wichtigste Wort der Frage: ein Name, eine Zahl, ein Tag, ein Ort.', 'Lies den Satz im Text <b>genau</b> und vergleiche.']) +
        kasten(TEXTE[0]) +
        achtung('Nicht raten! Die Antwort steht immer im Text.') +
        soTest('Lies den Text. Richtig oder falsch?', '', '„Amira ist mit dem Zug nach Trier gefahren.“', '<b>falsch</b> – im Text steht: Wir sind mit dem <b>Bus</b> gekommen.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Richtig oder falsch: auf kleine Wörter achten', kurz: 'Achte auf <b>Zahlen, Tage, Namen, Orte</b> und auf <b>nicht / kein</b>.',
      html: () => lead('Falsche Sätze sehen fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders.') +
        schritte(['Such die passende Stelle im Text.', 'Vergleiche genau: <b>Zahlen, Tage, Namen, Orte</b> und <b>nicht / kein</b>.', 'Stimmt <b>alles</b>? → richtig. Ist ein Teil anders? → falsch.']) +
        regeln(['Text: „am <b>Donnerstag</b>“ – Satz: „am <b>Freitag</b>“ → falsch', 'Text: „Ich habe eine Medaille bekommen“ – Satz: „Jade hat <b>keine</b> Medaille bekommen“ → falsch']) +
        achtung('Andere Wörter mit gleichem Sinn sind <b>richtig</b>: Text „Ich ein Tor, Malik zwei“ – Satz „Malik hat zwei Tore geschossen“ → richtig.') +
        soTest('Lies den Text. Richtig oder falsch?', '', '„Am Freitag fährt die Klasse nach Hause.“', '<b>falsch</b> – im Text steht: Am Donnerstag fahren wir nach Hause.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Wo?</b> → Ort · <b>Wann?</b> → Zeit · <b>Wer?</b> → Person · <b>Was … gemacht?</b> → Tätigkeit. Antworte kurz.',
      html: () => lead('Das <b>Fragewort</b> sagt dir, was du im Text suchst: <b>Wo?</b> → einen Ort. <b>Wann?</b> → eine Zeit. <b>Wer?</b> → eine Person. <b>Was … gemacht?</b> → eine Tätigkeit.') +
        schritte(['Lies das Fragewort: Was suchst du?', 'Such das Schlüsselwort im Text.', 'Schreib eine <b>kurze</b> Antwort. Ein paar Wörter reichen.']) +
        regeln(['Wann fährt die Klasse nach Hause? – <b>Am Donnerstag.</b>', 'Wer ist mit Jade gefahren? – <b>Ihr Vater.</b>']) +
        achtung('Fragt die Aufgabe im Perfekt („Was hat … gemacht?“), antwortest du auch im Perfekt: Sie hat ein Eis <b>gegessen</b>.') +
        soTest('Lies den Text. Beantworte die Fragen.', '', 'Was hat die Klasse gestern besichtigt?', '<b>Die Porta Nigra.</b>'),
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

// ---------- Etappe 7: Mein Text – eine Postkarte aus einer Stadt ----------
const E7 = {
  id: 'text', t: 'Mein Text: Postkarte aus einer Stadt', sy: '✉️', farbe: '#2fd3a0', ex: 'Teil 7', punkte: 8,
  imTest: [['Schreib eine Postkarte aus einer Stadt (acht ganze Sätze): Wo bist du? Wie ist die Stadt? Was hast du gestern gemacht? Wohin bist du gegangen? Was findest du am besten? Was machst du morgen? Gib einen Tipp. Grüße am Ende.']],
  regeln: [{ t: 'So schreibst du eine Postkarte', kurz: '',
    html: () => lead('Im Test schreibst du eine kurze Postkarte aus einer Stadt. Hier baust du sie <b>einmal</b> – dann lernst du sie, bis sie sitzt.') +
      textKasten('Beispiel: Amira schreibt aus Trier', 'Liebe Nele, ich bin gerade in Trier. Die Stadt ist sehr alt und schön. Gestern habe ich die Porta Nigra besichtigt. Dann bin ich zum Hauptmarkt gegangen. Am besten finde ich das Eiscafé am Hauptmarkt. Morgen fahren wir nach Hause. Mein Tipp: Komm auch einmal nach Trier! Viele Grüße von Amira') +
      schritte(['Lies die Frage und nimm den Satzanfang (Gestern habe ich …).', 'Ergänze mit deinen Wörtern.', 'Was du gemacht hast, steht im <b>Perfekt</b>: Partizip ans Ende. Bewegung von A nach B → <b>bin</b> gegangen, <b>bin</b> gefahren.', 'Dein Tipp ist ein <b>Imperativ</b>: Komm …! Besuch …! Prüfe am Ende: Großbuchstabe am Anfang, <b>.</b> oder <b>!</b> am Ende.']) +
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
