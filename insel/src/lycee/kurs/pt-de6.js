// Prüfungs-Training Deutsch · Modul 6 „Arbeit, Beruf und Jugendsprache“ (B1: Arbeit und Beruf, Lebenslauf, Berufsprofile, Praktikumsangebote)
// Inhalte: Modulheft tools/hefte/inhalt/deutsch-m6.mjs (ALLUX 7P–5P): weil/da, deshalb/daher, Passiv (wird/wurde), wenn – dann, Imperativ,
// Abkürzungen, Zeitangaben, formell telefonieren und schreiben, Perfekt im Bericht, Definitionen, Ober- und Unterbegriffe, Jugendsprache.
// 7 Etappen = 7 Teile des Tests, zusammen 60 Punkte. Stufe 0 = antippen, Stufe 1 = Kacheln oder antippen, ab Stufe 2 = selbst schreiben.
// Personen, Betriebe und Anzeigen: ausgedacht.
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
const fuell = (s, r) => esc(s.replace('___', r));

// ---------- Etappe 1: Gründe und Folgen – weil, da, deshalb, daher ----------
const WEILV = [
  ['Ich möchte Koch werden, weil ich gern ___.', 'kochen', 'koche', ['koch', 'kochen', 'kocht']],
  ['Tom repariert Fahrräder, weil er gern mit den Händen ___.', 'arbeiten', 'arbeitet', ['arbeit', 'arbeiten', 'arbeitest']],
  ['Ich möchte Gärtnerin werden, weil ich gern draußen ___.', 'sein', 'bin', ['ist', 'sein', 'bist']],
  ['Die Pflege passt zu Lea, weil sie sehr geduldig ___.', 'sein', 'ist', ['sind', 'bin', 'sein']],
  ['Sami will Informatiker werden, weil er gut mit Computern umgehen ___.', 'können', 'kann', ['können', 'kannst', 'könnt']],
  ['Da ich gern mit Menschen ___, will ich Pflegehelfer werden.', 'arbeiten', 'arbeite', ['arbeitet', 'arbeiten', 'arbeitest']],
  ['Da Jana Tiere ___, macht sie ein Praktikum im Tierheim.', 'mögen', 'mag', ['mögt', 'mögen', 'magst']],
  ['Ich übe viel, weil ich Deutsch schwer ___.', 'finden', 'finde', ['findet', 'finden', 'findest']],
  ['Malik ruft in der Werkstatt an, weil er ein Praktikum ___.', 'suchen', 'sucht', ['suche', 'suchen', 'suchst']],
  ['Da der Bäcker sehr früh ___, geht er früh ins Bett.', 'anfangen', 'anfängt', ['fängt an', 'anfangen', 'anfangt']],
];
// [Satz, Lösung, falsche, weitere richtige Lösungen]
const KONN = [
  ['Ich möchte Gärtnerin werden, ___ ich gern draußen bin.', 'weil', ['deshalb', 'daher'], ['da']],
  ['Lea ist sehr geduldig, ___ passt die Pflege gut zu ihr.', 'deshalb', ['weil', 'dass'], ['daher', 'darum']],
  ['Ich koche gern. ___ mache ich ein Praktikum in einer Küche.', 'Deshalb', ['Weil', 'Dass'], ['Daher', 'Darum']],
  ['___ Sami gut mit Computern ist, will er Informatiker werden.', 'Da', ['Deshalb', 'Daher'], ['Weil']],
  ['Ich mag Technik. ___ interessiere ich mich für Autos.', 'Daher', ['Weil', 'Dass'], ['Deshalb', 'Darum']],
  ['Tom will nicht im Büro arbeiten, ___ er sich gern bewegt.', 'weil', ['deshalb', 'daher'], ['da']],
  ['Deutsch ist für Tom schwer. ___ übt er viel.', 'Deshalb', ['Weil', 'Dass'], ['Daher', 'Darum']],
  ['Ich bin oft müde, ___ gehe ich früh ins Bett.', 'deshalb', ['weil', 'dass'], ['daher', 'darum']],
  ['___ ich Tiere mag, mache ich ein Praktikum im Tierheim.', 'Da', ['Deshalb', 'Daher'], ['Weil']],
];
// zwei Sätze verbinden: g = gegebener Anfang (für die Kacheln), k = Kacheln
const VERB = [
  { a: 'Ich arbeite gern mit Menschen.', b: 'Ich will Pflegehelfer werden.', w: 'weil', r: 'Ich will Pflegehelfer werden, weil ich gern mit Menschen arbeite.',
    alt: ['Weil ich gern mit Menschen arbeite, will ich Pflegehelfer werden.', 'Ich will Pflegehelfer werden, da ich gern mit Menschen arbeite.'],
    f: ['Ich will Pflegehelfer werden, weil ich arbeite gern mit Menschen.', 'Ich will Pflegehelfer werden, weil arbeite ich gern mit Menschen.'], g: 'Ich will Pflegehelfer werden,', k: ['weil', 'ich', 'gern mit Menschen', 'arbeite'] },
  { a: 'Ich bin oft müde.', b: 'Ich gehe früh ins Bett.', w: 'deshalb', r: 'Ich bin oft müde. Deshalb gehe ich früh ins Bett.', alt: ['Ich bin oft müde, deshalb gehe ich früh ins Bett.'],
    f: ['Ich bin oft müde. Deshalb ich gehe früh ins Bett.', 'Ich bin oft müde. Deshalb ich früh ins Bett gehe.'], g: 'Ich bin oft müde.', k: ['Deshalb', 'gehe', 'ich', 'früh ins Bett'] },
  { a: 'Ich mag Tiere.', b: 'Ich mache ein Praktikum im Tierheim.', w: 'da', r: 'Da ich Tiere mag, mache ich ein Praktikum im Tierheim.',
    alt: ['Ich mache ein Praktikum im Tierheim, da ich Tiere mag.', 'Weil ich Tiere mag, mache ich ein Praktikum im Tierheim.'],
    f: ['Da ich mag Tiere, mache ich ein Praktikum im Tierheim.', 'Da ich Tiere mag, ich mache ein Praktikum im Tierheim.'], g: '', k: ['Da', 'ich', 'Tiere', 'mag,', 'mache', 'ich', 'ein Praktikum im Tierheim'] },
  { a: 'Ich repariere gern Fahrräder.', b: 'Ich möchte Mechatroniker werden.', w: 'weil', r: 'Ich möchte Mechatroniker werden, weil ich gern Fahrräder repariere.',
    alt: ['Weil ich gern Fahrräder repariere, möchte ich Mechatroniker werden.', 'Ich möchte Mechatroniker werden, da ich gern Fahrräder repariere.'],
    f: ['Ich möchte Mechatroniker werden, weil ich repariere gern Fahrräder.', 'Ich möchte Mechatroniker werden, weil repariere ich gern Fahrräder.'], g: 'Ich möchte Mechatroniker werden,', k: ['weil', 'ich', 'gern Fahrräder', 'repariere'] },
  { a: 'Mathe ist wichtig.', b: 'Ich lerne jeden Tag.', w: 'deshalb', r: 'Mathe ist wichtig. Deshalb lerne ich jeden Tag.', alt: ['Mathe ist wichtig, deshalb lerne ich jeden Tag.'],
    f: ['Mathe ist wichtig. Deshalb ich lerne jeden Tag.', 'Mathe ist wichtig. Deshalb ich jeden Tag lerne.'], g: 'Mathe ist wichtig.', k: ['Deshalb', 'lerne', 'ich', 'jeden Tag'] },
  { a: 'Ich bin gern draußen.', b: 'Ich will Gärtner werden.', w: 'da', r: 'Da ich gern draußen bin, will ich Gärtner werden.',
    alt: ['Ich will Gärtner werden, da ich gern draußen bin.', 'Weil ich gern draußen bin, will ich Gärtner werden.'],
    f: ['Da ich bin gern draußen, will ich Gärtner werden.', 'Da ich gern draußen bin, ich will Gärtner werden.'], g: '', k: ['Da', 'ich', 'gern draußen', 'bin,', 'will', 'ich', 'Gärtner werden'] },
  { a: 'Ich koche gern.', b: 'Ich mache ein Praktikum im Restaurant.', w: 'deshalb', r: 'Ich koche gern. Deshalb mache ich ein Praktikum im Restaurant.', alt: ['Ich koche gern, deshalb mache ich ein Praktikum im Restaurant.'],
    f: ['Ich koche gern. Deshalb ich mache ein Praktikum im Restaurant.', 'Ich koche gern. Deshalb ich ein Praktikum im Restaurant mache.'], g: 'Ich koche gern.', k: ['Deshalb', 'mache', 'ich', 'ein Praktikum im Restaurant'] },
  { a: 'Ich bin pünktlich.', b: 'Der Chef ist zufrieden.', w: 'weil', r: 'Der Chef ist zufrieden, weil ich pünktlich bin.',
    alt: ['Weil ich pünktlich bin, ist der Chef zufrieden.', 'Der Chef ist zufrieden, da ich pünktlich bin.'],
    f: ['Der Chef ist zufrieden, weil ich bin pünktlich.', 'Der Chef ist zufrieden, weil bin ich pünktlich.'], g: 'Der Chef ist zufrieden,', k: ['weil', 'ich', 'pünktlich', 'bin'] },
];
// [Info, Frage, Subjekt, Mitte, Verb am Ende]
const WARUM = [['Tom arbeitet gern mit den Händen.', 'Warum will Tom Mechatroniker werden?', 'er', 'gern mit den Händen', 'arbeitet'], ['Jana kocht gern.', 'Warum macht Jana ein Praktikum im Restaurant?', 'sie', 'gern', 'kocht'],
  ['Lea ist sehr geduldig.', 'Warum passt die Pflege zu Lea?', 'sie', 'sehr geduldig', 'ist'], ['Sami kann gut mit Computern umgehen.', 'Warum will Sami Informatiker werden?', 'er', 'gut mit Computern umgehen', 'kann'],
  ['Malik interessiert sich für Autos.', 'Warum ruft Malik bei der Werkstatt an?', 'er', 'sich für Autos', 'interessiert'], ['Nora mag Tiere.', 'Warum möchte Nora im Tierheim arbeiten?', 'sie', 'Tiere', 'mag'],
  ['Ben ist gern draußen.', 'Warum möchte Ben Gärtner werden?', 'er', 'gern draußen', 'ist'], ['Der Bäcker muss sehr früh anfangen.', 'Warum geht der Bäcker früh ins Bett?', 'er', 'sehr früh anfangen', 'muss']];
const E1 = {
  id: 'gruende', t: 'Gründe und Folgen: weil, da, deshalb', sy: '💼', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 8,
  imTest: [['Ergänze das Verb am Ende.'], ['Ergänze: weil, da, deshalb oder daher.'], ['Verbinde die Sätze.'], ['Beantworte die Frage mit „weil“.']],
  regeln: [
    { t: 'Gründe nennen: weil und da', kurz: 'Ich möchte Koch werden, <b>weil</b> ich gern <b>koche</b>. – Nach weil und da: Verb am Ende.',
      html: () => lead('Mit <b>weil</b> und <b>da</b> nennst du einen <b>Grund</b>. Sie antworten auf die Frage <b>Warum?</b> Der weil-Satz ist ein Nebensatz: Das Verb steht am Ende.') +
        schritte(['Setz ein <b>Komma</b>, dann <b>weil</b> (oder da).', 'Dann die Person und der Rest: …, weil ich gern …', 'Das Verb mit Endung kommt ganz ans Ende: …, weil ich gern <b>koche</b>. Ein Modalverb auch: …, weil er gut umgehen <b>kann</b>.']) +
        tabelle(['Hauptsatz', 'Nebensatz mit weil (Verb am Ende)'], [['Ich möchte Koch werden,', 'weil ich gern <b>koche</b>.'], ['Tom repariert Fahrräder,', 'weil er gern mit den Händen <b>arbeitet</b>.'], ['Sami will Informatiker werden,', 'weil er gut mit Computern umgehen <b>kann</b>.']]) +
        achtung('Nicht: „…, weil ich koche gern.“ Nach weil steht das Verb <b>am Ende</b>. Auf „Warum?“ antwortest du: <b>Weil</b> ich gern koche.') +
        soTest('Ergänze das Verb am Ende.', '', 'Ich möchte Koch werden, weil ich gern ' + L + '. (kochen)', '…, weil ich gern <b>koche</b>.'),
      aufgaben: ['weilVerb', 'weilVerb', 'warum'] },
    { t: 'da am Satzanfang', kurz: '<b>Da</b> ich gern mit Menschen <b>arbeite</b>, <b>will</b> ich Pflegehelfer werden. – Verb, Komma, Verb.',
      html: () => lead('<b>da</b> bedeutet dasselbe wie <b>weil</b>. Es steht oft am <b>Satzanfang</b>. Dann kommt nach dem Komma sofort das zweite Verb.') +
        schritte(['Beginne mit <b>Da</b> und dem Grund. Das Verb steht am Ende: Da ich Tiere <b>mag</b>,', 'Nach dem Komma kommt sofort das zweite Verb: <b>mache</b>', 'Dann die Person und der Rest: … mache <b>ich</b> ein Praktikum im Tierheim.']) +
        tabelle(['da-Satz (Verb am Ende)', 'Verb', 'Rest'], [['Da ich gern mit Menschen <b>arbeite</b>,', '<b>will</b>', 'ich Pflegehelfer werden.'], ['Da Jana Tiere <b>mag</b>,', '<b>macht</b>', 'sie ein Praktikum im Tierheim.'], ['Da der Bäcker früh <b>anfängt</b>,', '<b>geht</b>', 'er früh ins Bett.']]) +
        achtung('Merk dir: <b>Verb – Komma – Verb</b>. Nicht: „Da ich Tiere mag, ich mache …“.') +
        soTest('Verbinde die Sätze mit „da“.', '', 'Ich mag Tiere. Ich mache ein Praktikum im Tierheim.', '<b>Da</b> ich Tiere <b>mag</b>, <b>mache</b> ich ein Praktikum im Tierheim.'),
      aufgaben: ['verbinden@da', 'weilVerb'] },
    { t: 'Folgen nennen: deshalb, daher', kurz: 'Deutsch ist schwer. <b>Deshalb übe</b> ich viel. – Nach deshalb / daher: Verb auf Position 2.',
      html: () => lead('<b>deshalb</b> und <b>daher</b> nennen eine <b>Folge</b>: Was passiert darum? Sie stehen auf Position 1.') +
        schritte(['Schreib zuerst den Grund: Deutsch ist schwer.', 'Neuer Satz mit <b>Deshalb</b> (oder Daher).', 'Dann sofort das Verb, dann die Person: Deshalb <b>übe</b> ich viel.']) +
        tabelle(['Grund', 'Position 1', 'Position 2', 'Rest'], [['Deutsch ist schwer.', 'Deshalb', '<b>übe</b>', 'ich viel.'], ['Ich mag Technik.', 'Daher', '<b>interessiere</b>', 'ich mich für Autos.'], ['Ich bin oft müde.', 'Deshalb', '<b>gehe</b>', 'ich früh ins Bett.']]) +
        achtung('Nicht: „Deshalb ich übe viel.“ Nach deshalb kommt <b>sofort</b> das Verb.') +
        soTest('Verbinde die Sätze mit „deshalb“.', '', 'Ich koche gern. Ich mache ein Praktikum im Restaurant.', 'Ich koche gern. <b>Deshalb mache</b> ich ein Praktikum im Restaurant.'),
      aufgaben: ['verbinden@deshalb', 'konnektor'] },
    { t: 'Grund oder Folge?', kurz: '<b>weil / da</b> + Grund (Verb am Ende) · <b>deshalb / daher</b> + Folge (Verb auf Position 2)',
      html: () => lead('Beide Sätze sagen dasselbe – nur die Richtung ist anders. Das <b>Verb</b> nach der Lücke zeigt dir das richtige Wort.') +
        schritte(['Schau auf das Verb nach der Lücke.', 'Kommt es <b>sofort</b> nach der Lücke? → <b>deshalb</b> oder <b>daher</b> (Folge).', 'Steht es <b>am Ende</b>? → <b>weil</b> oder <b>da</b> (Grund).']) +
        tabelle(['', 'Wort', 'Beispiel', 'Verb'], [['Grund', '<b>weil</b>', 'Ich übe viel, <b>weil</b> Deutsch schwer <b>ist</b>.', 'am Ende'], ['Grund', '<b>da</b>', '<b>Da</b> Deutsch schwer <b>ist</b>, übe ich viel.', 'am Ende'],
          ['Folge', '<b>deshalb</b>', 'Deutsch ist schwer. <b>Deshalb übe</b> ich viel.', 'Position 2'], ['Folge', '<b>daher</b>', 'Deutsch ist schwer. <b>Daher übe</b> ich viel.', 'Position 2']]) +
        achtung('Am Satzanfang schreibst du groß: <b>Deshalb</b>, <b>Da</b>.') +
        soTest('Ergänze: weil, da, deshalb oder daher.', '', 'Lea ist sehr geduldig, ' + L + ' passt die Pflege gut zu ihr.', '<b>deshalb</b> (oder daher) – das Verb „passt“ kommt sofort.'),
      aufgaben: ['konnektor', 'konnektor'] },
  ],
  karten: {
    weilVerb: { t: 'weil / da: Verb am Ende', gen: (b) => {
      const [s, v, r, f] = zufall(WEILV), warum = 'Nach <b>' + (/^Da /.test(s) ? 'da' : 'weil') + '</b> steht das Verb am Ende: <b>' + fuell(s, r) + '</b>', con = ['Ergänze das Verb am Ende.'];
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + v + ')</small>', r, f, warum, { consigne: con });
      return TL('Ergänze das Verb <b>' + v + '</b>.', s, r, warum, { consigne: con });
    } },
    konnektor: { t: 'weil, da, deshalb oder daher?', gen: (b) => {
      const [s, r, f, alt] = zufall(KONN), folge = /^(deshalb|daher)$/i.test(r), con = ['Ergänze: weil, da, deshalb oder daher.'];
      const warum = (folge ? 'Hier kommt eine <b>Folge</b>, das Verb steht sofort danach → <b>' + r + '</b>' : 'Hier kommt ein <b>Grund</b>, das Verb steht am Ende → <b>' + r + '</b>') + ': ' + fuell(s, r);
      if (b < 2) return W(lueckeSatz(s), r, f, warum, { consigne: con });
      return TL('Ergänze: <b>weil, da, deshalb</b> oder <b>daher</b>.', s, [r, ...alt], warum, { consigne: con });
    } },
    verbinden: { t: 'Sätze verbinden', gen: (b, thema) => {
      const V = zufall(thema ? VERB.filter((x) => x.w === thema) : VERB), con = ['Verbinde die Sätze.'], frage = 'Verbinde mit <b>' + V.w + '</b>: <b>' + esc(V.a + ' ' + V.b) + '</b>';
      const warum = (V.w === 'deshalb' ? 'Nach <b>deshalb</b> kommt sofort das Verb' : V.w === 'da' ? 'Im da-Satz steht das Verb am Ende, nach dem Komma kommt sofort das zweite Verb' : 'Nach <b>weil</b> steht das Verb am Ende') + ': <b>' + esc(V.r) + '</b>';
      if (b === 0) return W(frage, V.r, V.f, warum);
      if (b === 1) return K(frage + (V.g ? '<br><small>' + esc(V.g) + ' …</small>' : '<br><small>Der Satz beginnt mit <b>Da</b>.</small>'), V.k, [V.k.join(' ')], warum, { consigne: con });
      return T(frage, [V.r, ...V.alt], warum, { breit: true, consigne: con });
    } },
    warum: { t: 'Warum? – Weil …', gen: (b) => {
      const [info, f, s, m, v] = zufall(WARUM), r = 'Weil ' + s + ' ' + m + ' ' + v + '.', con = ['Beantworte die Frage mit „weil“.'];
      const frage = esc(info) + '<br><b>' + esc(f) + '</b> Antworte mit „weil“.', warum = 'Weil-Satz: Verb am Ende → <b>' + esc(r) + '</b>';
      if (b === 0) return W(frage, r, ['Weil ' + s + ' ' + v + ' ' + m + '.', 'Weil ' + v + ' ' + s + ' ' + m + '.'], warum);
      if (b === 1) return K(frage, ['Weil', s, m, v], [['Weil', s, m, v].join(' ')], warum, { consigne: con });
      return T(frage, r, warum, { breit: true, consigne: con });
    } },
  },
  test: () => [['weilVerb', 1], ['weilVerb', 1], ['konnektor', 1], ['konnektor', 1], ['verbinden', 2], ['warum', 1], ['warum', 1]],
  spiel: { t: 'Grund-Blitz', sy: '⚡', was: 'weil oder deshalb? Wo steht das Verb? Tipp schnell die richtige Antwort.', karten: ['weilVerb', 'konnektor', 'warum'] },
};

// ---------- Etappe 2: Das Passiv – Hier wird gebacken ----------
const WIRD = [['Der Teig ___ zehn Minuten geknetet.', 'wird', 'der Teig (einer)'], ['Die Brötchen ___ geformt.', 'werden', 'die Brötchen (viele)'], ['Im Laden ___ ab 6 Uhr verkauft.', 'wird', 'kein Subjekt'],
  ['Die Torten ___ nach Wunsch dekoriert.', 'werden', 'die Torten (viele)'], ['Abends ___ alles gründlich geputzt.', 'wird', 'alles (eins)'], ['Jedes Jahr ___ zwei Lehrlinge ausgebildet.', 'werden', 'zwei Lehrlinge (viele)'],
  ['In der Werkstatt ___ Autos repariert.', 'werden', 'Autos (viele)'], ['Das Mehl ___ abgewogen.', 'wird', 'das Mehl (eins)'], ['Die Hände ___ gewaschen.', 'werden', 'die Hände (viele)'], ['Der Fehler ___ mit dem Computer gesucht.', 'wird', 'der Fehler (einer)']];
const PART = [
  ['Das Brot wird um 5 Uhr ___.', 'backen', 'gebacken', ['gebackt', 'gebäckt', 'backt']], ['Der Teig wird zehn Minuten ___.', 'kneten', 'geknetet', ['geknet', 'knetet', 'gekneten']],
  ['Das Brot wird in Scheiben ___.', 'schneiden', 'geschnitten', ['geschneidet', 'geschnitt', 'schneidet']], ['Die Torte wird nach Wunsch ___.', 'dekorieren', 'dekoriert', ['gedekoriert', 'dekorierte', 'dekoriertet']],
  ['In der Werkstatt werden Autos ___.', 'reparieren', 'repariert', ['gerepariert', 'reparierte', 'repariertet']], ['Am Abend wird die Backstube ___.', 'putzen', 'geputzt', ['geputzen', 'putzt', 'geputz']],
  ['Im Laden werden Kuchen ___.', 'verkaufen', 'verkauft', ['geverkauft', 'verkaufte', 'verkauften']], ['Am Mittag werden Sandwiches ___.', 'anbieten', 'angeboten', ['angebietet', 'geanbietet', 'angebot']],
  ['Vor der Arbeit werden die Hände ___.', 'waschen', 'gewaschen', ['gewascht', 'gewäscht', 'gewaschet']], ['Das Werkstück wird im Schraubstock ___.', 'festmachen', 'festgemacht', ['gefestmacht', 'festmacht', 'festgemachen']],
  ['Der Fehler wird mit dem Computer ___.', 'suchen', 'gesucht', ['gesuchen', 'sucht', 'gesuch']], ['Die Brote werden in den Ofen ___.', 'schieben', 'geschoben', ['geschiebt', 'geschieben', 'geschobt']]];
const MANP = [
  { m: 'Man wäscht die Hände.', k: ['Die Hände', 'werden', 'gewaschen'], f: ['Die Hände wird gewaschen.', 'Die Hände werden gewascht.', 'Die Hände werden gewäscht.'] },
  { m: 'Man schneidet das Brot.', k: ['Das Brot', 'wird', 'geschnitten'], f: ['Das Brot werden geschnitten.', 'Das Brot wird geschneidet.', 'Das Brot ist geschnitten wird.'] },
  { m: 'Man putzt die Backstube.', k: ['Die Backstube', 'wird', 'geputzt'], f: ['Die Backstube werden geputzt.', 'Die Backstube wird geputzen.', 'Die Backstube wird putzt.'] },
  { m: 'Man verkauft die Kuchen.', k: ['Die Kuchen', 'werden', 'verkauft'], f: ['Die Kuchen wird verkauft.', 'Die Kuchen werden geverkauft.', 'Die Kuchen werden verkaufte.'] },
  { m: 'Man knetet den Teig.', k: ['Der Teig', 'wird', 'geknetet'], f: ['Den Teig wird geknetet.', 'Der Teig werden geknetet.', 'Der Teig wird geknet.'] },
  { m: 'Man repariert das Auto.', k: ['Das Auto', 'wird', 'repariert'], f: ['Das Auto werden repariert.', 'Das Auto wird gerepariert.', 'Das Auto wird reparierte.'] },
  { m: 'Man formt die Brötchen.', k: ['Die Brötchen', 'werden', 'geformt'], f: ['Die Brötchen wird geformt.', 'Die Brötchen werden geformen.', 'Die Brötchen werden formt.'] },
  { m: 'Man dekoriert die Torte.', k: ['Die Torte', 'wird', 'dekoriert'], f: ['Die Torte werden dekoriert.', 'Die Torte wird gedekoriert.', 'Die Torte wird dekorierte.'] },
  { m: 'Man sucht den Fehler.', k: ['Der Fehler', 'wird', 'gesucht'], f: ['Den Fehler wird gesucht.', 'Der Fehler werden gesucht.', 'Der Fehler wird gesuchen.'] },
];
const WURDE = [['Gestern ___ eine Solaranlage montiert.', 'wurde', 'eine Solaranlage (eine)'], ['Gestern ___ im neuen Haus alle Kabel verlegt.', 'wurden', 'alle Kabel (viele)'],
  ['Der Betrieb ___ schon 1952 gegründet.', 'wurde', 'der Betrieb (einer)'], ['Gestern, am ersten Tag, ___ wir sehr freundlich begrüßt.', 'wurden', 'wir'],
  ['Letzte Woche ___ mir die Praxis gezeigt.', 'wurde', 'die Praxis (eine)'], ['Letztes Jahr ___ zwei Lehrlinge ausgebildet.', 'wurden', 'zwei Lehrlinge (viele)'],
  ['Gestern ___ ich von der Chefin begrüßt.', 'wurde', 'ich'], ['Letzten Montag ___ uns alle Werkzeuge erklärt.', 'wurden', 'alle Werkzeuge (viele)'], ['Gestern Abend ___ die Werkstatt aufgeräumt.', 'wurde', 'die Werkstatt (eine)']];
const E2 = {
  id: 'passiv', t: 'Das Passiv: Hier wird gebacken', sy: '🍞', farbe: '#ffd166', ex: 'Teil 2', punkte: 10,
  imTest: [['Ergänze wird oder werden.'], ['Ergänze das Partizip II.'], ['Schreib die Sätze im Passiv.'], ['Ergänze wurde oder wurden.']],
  regeln: [
    { t: 'Aktiv oder Passiv?', kurz: 'Aktiv: Der Bäcker <b>knetet</b> den Teig. · Passiv: Der Teig <b>wird geknetet</b>. – werden + Partizip II am Ende.',
      html: () => lead('Im <b>Passiv</b> ist wichtig, <b>was passiert</b> – nicht, wer es macht. Das hörst du oft in Betrieben: So wird hier gearbeitet.') +
        schritte(['Frag: <b>Mit was</b> passiert etwas? Mit dem Teig → <b>Der Teig</b> steht vorn.', 'Position 2: <b>wird</b> (eins) oder <b>werden</b> (viele).', 'Am Ende: das <b>Partizip II</b> (geknetet, gebacken).']) +
        tabelle(['', 'Satz', 'Was ist wichtig?'], [['Aktiv', 'Der Bäcker <b>knetet</b> den Teig.', 'Wer macht es? (der Bäcker)'], ['Passiv', 'Der Teig <b>wird</b> zehn Minuten <b>geknetet</b>.', 'Was passiert? (mit dem Teig)']]) +
        achtung('Aus <b>den</b> wird <b>der</b>: Man knetet <b>den</b> Teig. → <b>Der</b> Teig wird geknetet.') +
        soTest('Schreib die Sätze im Passiv.', '', 'Man knetet den Teig.', '<b>Der Teig wird geknetet.</b>'),
      aufgaben: ['manPassiv', 'wirdWerden'] },
    { t: 'wird oder werden?', kurz: 'Einer: Der Teig <b>wird</b> geknetet. · Viele: Die Brote <b>werden</b> gebacken. · Ohne Subjekt: Im Laden <b>wird</b> verkauft.',
      html: () => lead('Das Verb <b>werden</b> passt zum Subjekt: Ist es <b>eins</b> oder sind es <b>viele</b>?') +
        schritte(['Frag: <b>Was</b> wird gemacht? Die Brötchen.', 'Eins (der Teig, das Mehl) → <b>wird</b>. Viele (die Brötchen, die Hände) → <b>werden</b>.', 'Gibt es kein „Was“ (Im Laden ___ verkauft.)? → <b>wird</b>.']) +
        tabelle(['Subjekt', 'werden', 'Beispiel'], [['eins (er / sie / es)', '<b>wird</b>', 'Der Kuchen <b>wird</b> dekoriert.'], ['viele (sie)', '<b>werden</b>', 'Die Brote <b>werden</b> geformt.'], ['kein Subjekt', '<b>wird</b>', 'Abends <b>wird</b> geputzt.']]) +
        achtung('Nicht: „Die Hände wird gewaschen.“ Die Hände sind viele → <b>werden</b>.') +
        soTest('Ergänze wird oder werden.', '', 'Die Brötchen ' + L + ' geformt.', 'Die Brötchen <b>werden</b> geformt.'),
      aufgaben: ['wirdWerden', 'wirdWerden'] },
    { t: 'Das Partizip II', kurz: 'ge-…-t: geknetet, geputzt · ge-…-en: gebacken, geschnitten · ohne ge-: dekoriert, verkauft · trennbar: angeboten',
      html: () => lead('Für das Passiv brauchst du das <b>Partizip II</b> – dieselbe Form wie im Perfekt.') +
        schritte(['Regelmäßig: <b>ge</b> + Stamm + <b>t</b>: geputzt (nach t/d: geknet<b>et</b>).', 'Unregelmäßig (in der Liste): <b>ge</b> … <b>en</b>: gebacken, geschnitten.', 'Mit be-, ver- oder -ieren: <b>kein</b> ge (verkauft, dekoriert). Zwei Teile: ge in der Mitte (an<b>ge</b>boten).']) +
        tabelle(['Art', 'Grundform', 'Partizip II'], [['regelmäßig: ge- … -t', 'kneten, putzen, formen', '<b>ge</b>knet<b>et</b>, <b>ge</b>putz<b>t</b>, <b>ge</b>form<b>t</b>'], ['unregelmäßig: ge- … -en', 'backen, schneiden, waschen, schieben', '<b>ge</b>back<b>en</b>, <b>ge</b>schnitt<b>en</b>, <b>ge</b>wasch<b>en</b>, <b>ge</b>schob<b>en</b>'],
          ['-ieren, be-, ver-: ohne ge-', 'dekorieren, reparieren, verkaufen', 'dekoriert, repariert, verkauft'], ['trennbar: -ge- in der Mitte', 'anbieten, festmachen', 'an<b>ge</b>boten, fest<b>ge</b>macht']]) +
        achtung('Nicht: „gebackt“, „gerepariert“, „geverkauft“.') +
        soTest('Ergänze das Partizip II.', '', 'Das Brot wird um 5 Uhr ' + L + '. (backen)', 'Das Brot wird um 5 Uhr <b>gebacken</b>.'),
      aufgaben: ['partizip', 'partizip', 'partizip'] },
    { t: 'Vom man-Satz zum Passiv', kurz: '<b>Man</b> formt die Brote. = Die Brote <b>werden</b> geformt.',
      html: () => lead('Im Gespräch sagt man oft <b>man</b>: Man wäscht die Hände. Im Passiv fällt <b>man</b> weg.') +
        schritte(['Nimm das Nomen nach dem Verb: die Hände. Es kommt nach vorn (aus den → der).', 'Dann <b>wird</b> oder <b>werden</b>: Die Hände sind viele → werden.', 'Am Ende das Partizip II: Die Hände werden <b>gewaschen</b>.']) +
        tabelle(['man (Aktiv)', 'Passiv'], [['Man wäscht die Hände.', 'Die Hände <b>werden</b> gewaschen.'], ['Man schneidet das Brot.', 'Das Brot <b>wird</b> geschnitten.'], ['Man knetet den Teig.', 'Der Teig <b>wird</b> geknetet.']]) +
        achtung('Nicht: „Den Teig wird geknetet.“ Vorn steht <b>der</b> Teig.') +
        soTest('Schreib die Sätze im Passiv.', '', 'Man putzt die Backstube.', '<b>Die Backstube wird geputzt.</b>'),
      aufgaben: ['manPassiv', 'manPassiv'] },
    { t: 'Passiv in der Vergangenheit: wurde', kurz: 'Gestern: Die Anlage <b>wurde</b> montiert. Die Kabel <b>wurden</b> verlegt.',
      html: () => lead('Ist es schon <b>passiert</b> (gestern, letzte Woche, 1952)? Dann nimmst du <b>wurde</b> statt wird.') +
        schritte(['Such das Zeitwort: gestern, letzte Woche, 1952 … → Vergangenheit.', 'Eins (die Anlage, ich) → <b>wurde</b>. Viele (die Kabel, wir) → <b>wurden</b>.', 'Das Partizip II bleibt am Ende.']) +
        tabelle(['heute', 'gestern'], [['Die Anlage <b>wird</b> montiert.', 'Die Anlage <b>wurde</b> montiert.'], ['Die Kabel <b>werden</b> verlegt.', 'Die Kabel <b>wurden</b> verlegt.'], ['Ich <b>werde</b> begrüßt.', 'Ich <b>wurde</b> begrüßt.']]) +
        achtung('<b>werden</b> hat drei Aufgaben: Ich <b>werde</b> Koch. (Beruf) · Morgen <b>wird</b> es warm. (Zukunft) · Das Brot <b>wird</b> gebacken. (Passiv)') +
        soTest('Ergänze wurde oder wurden.', '', 'Gestern ' + L + ' alle Kabel verlegt.', 'Gestern <b>wurden</b> alle Kabel verlegt.'),
      aufgaben: ['wurde', 'wurde'] },
  ],
  karten: {
    wirdWerden: { t: 'wird oder werden?', gen: (b) => {
      const [s, r, subj] = zufall(WIRD), warum = 'Was wird gemacht? ' + esc(subj) + ' → <b>' + r + '</b>: ' + fuell(s, r), con = ['Ergänze wird oder werden.'];
      if (b < 2) return W(lueckeSatz(s), r, ['wird', 'werden', 'wirst', 'werdet'], warum, { consigne: con });
      return TL('Ergänze <b>wird</b> oder <b>werden</b>.', s, r, warum, { consigne: con });
    } },
    partizip: { t: 'Partizip II: gebacken, dekoriert …', gen: (b) => {
      const [s, v, r, f] = zufall(PART), warum = v + ' → Partizip II <b>' + r + '</b>: ' + fuell(s, r), con = ['Ergänze das Partizip II.'];
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + v + ')</small>', r, f, warum, { consigne: con });
      return TL('Ergänze das Partizip II von <b>' + v + '</b>.', s, r, warum, { consigne: con });
    } },
    manPassiv: { t: 'man → Passiv', gen: (b) => {
      const P = zufall(MANP), r = P.k.join(' ') + '.', con = ['Schreib die Sätze im Passiv.'], frage = 'Schreib im Passiv: <b>' + esc(P.m) + '</b>';
      const warum = 'Was passiert? ' + esc(P.k[0]) + ' → <b>' + P.k[1] + '</b> + Partizip II am Ende: <b>' + esc(r) + '</b>';
      if (b === 0) return W(frage, r, P.f, warum);
      if (b === 1) return K(frage + '<br><small>Der Satz beginnt mit <b>' + esc(P.k[0]) + '</b>.</small>', P.k, [P.k.join(' ')], warum, { consigne: con });
      return T(frage, r, warum, { breit: true, consigne: con });
    } },
    wurde: { t: 'Passiv gestern: wurde / wurden', gen: (b) => {
      const [s, r, subj] = zufall(WURDE), warum = 'Vergangenheit, ' + esc(subj) + ' → <b>' + r + '</b>: ' + fuell(s, r), con = ['Ergänze wurde oder wurden.'];
      if (b < 2) return W(lueckeSatz(s), r, ['wurde', 'wurden', 'wird', 'werden'], warum, { consigne: con });
      return TL('Ergänze <b>wurde</b> oder <b>wurden</b>.', s, r, warum, { consigne: con });
    } },
  },
  test: () => [['wirdWerden', 1], ['wirdWerden', 1], ['partizip', 1], ['partizip', 1], ['partizip', 1], ['manPassiv', 2], ['manPassiv', 1], ['wurde', 1], ['wurde', 1]],
  spiel: { t: 'Passiv-Blitz', sy: '⚡', was: 'wird oder werden? gebacken oder gebackt? Tipp schnell die richtige Form.', karten: ['wirdWerden', 'partizip', 'wurde'] },
};

// ---------- Etappe 3: Sicherheit – wenn-Sätze und Anweisungen ----------
const WENNV = [
  ['Wenn du an der Maschine ___, trägst du eine Schutzbrille.', 'arbeiten', 'arbeitest', ['arbeitet', 'arbeiten', 'arbeite']],
  ['Wenn das Kabel kaputt ___, darfst du nicht bohren.', 'sein', 'ist', ['sind', 'bist', 'sein']],
  ['Wenn ihr den Bohrer ___, zieht ihr den Stecker.', 'wechseln', 'wechselt', ['wechseln', 'wechselst', 'wechsle']],
  ['Wenn etwas ___, drückst du den Not-Aus-Knopf.', 'passieren', 'passiert', ['passieren', 'passierst', 'passiere']],
  ['Wenn du fertig ___, räumst du den Platz auf.', 'sein', 'bist', ['ist', 'bin', 'sein']],
  ['Wenn ich etwas nicht ___, frage ich nach.', 'verstehen', 'verstehe', ['versteht', 'verstehen', 'verstehst']],
  ['Wenn es ___, rufst du die 112.', 'brennen', 'brennt', ['brennen', 'brenne', 'brennst']],
  ['Wenn sich jemand ___, holst du sofort Hilfe.', 'verletzen', 'verletzt', ['verletzen', 'verletze', 'verletzst']],
  ['Wenn du den Ofen ___, ziehst du Handschuhe an.', 'öffnen', 'öffnest', ['öffnet', 'öffnen', 'öffne']],
  ['Wenn du lange Haare ___, bindest du sie zusammen.', 'haben', 'hast', ['hat', 'haben', 'habst']],
];
// wenn-Satz bauen: w = Mitte, wv = Verb am Ende, hv/hs/hr = Hauptsatz (Verb, Subjekt, Rest)
const WENNS = [
  { a: 'Es brennt.', b: 'Du rufst die 112.', w: 'es', wv: 'brennt', hv: 'rufst', hs: 'du', hr: 'die 112' },
  { a: 'Du bist fertig.', b: 'Du räumst den Platz auf.', w: 'du fertig', wv: 'bist', hv: 'räumst', hs: 'du', hr: 'den Platz auf' },
  { a: 'Ich verstehe etwas nicht.', b: 'Ich frage nach.', w: 'ich etwas nicht', wv: 'verstehe', hv: 'frage', hs: 'ich', hr: 'nach' },
  { a: 'Das Kabel ist kaputt.', b: 'Du benutzt das Gerät nicht.', w: 'das Kabel kaputt', wv: 'ist', hv: 'benutzt', hs: 'du', hr: 'das Gerät nicht' },
  { a: 'Der Topf ist heiß.', b: 'Du nimmst einen Topflappen.', w: 'der Topf heiß', wv: 'ist', hv: 'nimmst', hs: 'du', hr: 'einen Topflappen' },
  { a: 'Du wechselst den Bohrer.', b: 'Du ziehst den Stecker.', w: 'du den Bohrer', wv: 'wechselst', hv: 'ziehst', hs: 'du', hr: 'den Stecker' },
  { a: 'Etwas ist kaputt.', b: 'Du sagst es sofort der Lehrperson.', w: 'etwas kaputt', wv: 'ist', hv: 'sagst', hs: 'du', hr: 'es sofort der Lehrperson' },
  { a: 'Jemand verletzt sich.', b: 'Du holst sofort Hilfe.', w: 'sich jemand', wv: 'verletzt', hv: 'holst', hs: 'du', hr: 'sofort Hilfe', alt: ['Wenn jemand sich verletzt, holst du sofort Hilfe.'] },
];
// [du, ihr, Sie, typischer Fehler bei ihr, typischer Fehler bei Sie]
const IMP = [
  ['Trag die Schutzbrille!', 'Tragt die Schutzbrille!', 'Tragen Sie die Schutzbrille!', 'Trägt die Schutzbrille!', 'Trag Sie die Schutzbrille!'],
  ['Zieh den Stecker!', 'Zieht den Stecker!', 'Ziehen Sie den Stecker!', 'Ziehen den Stecker!', 'Zieh Sie den Stecker!'],
  ['Räum den Platz auf!', 'Räumt den Platz auf!', 'Räumen Sie den Platz auf!', 'Räumen den Platz auf!', 'Räum Sie den Platz auf!'],
  ['Setz die Schutzbrille auf!', 'Setzt die Schutzbrille auf!', 'Setzen Sie die Schutzbrille auf!', 'Setzen die Schutzbrille auf!', 'Setz Sie die Schutzbrille auf!'],
  ['Drück den Not-Aus-Knopf!', 'Drückt den Not-Aus-Knopf!', 'Drücken Sie den Not-Aus-Knopf!', 'Drücken den Not-Aus-Knopf!', 'Drück Sie den Not-Aus-Knopf!'],
  ['Hol sofort Hilfe!', 'Holt sofort Hilfe!', 'Holen Sie sofort Hilfe!', 'Holen sofort Hilfe!', 'Hol Sie sofort Hilfe!'],
  ['Lies die Hinweise!', 'Lest die Hinweise!', 'Lesen Sie die Hinweise!', 'Liest die Hinweise!', 'Lies Sie die Hinweise!'],
  ['Nimm einen Topflappen!', 'Nehmt einen Topflappen!', 'Nehmen Sie einen Topflappen!', 'Nimmt einen Topflappen!', 'Nimm Sie einen Topflappen!'],
  ['Bind die Haare zusammen!', 'Bindet die Haare zusammen!', 'Binden Sie die Haare zusammen!', 'Bindt die Haare zusammen!', 'Bind Sie die Haare zusammen!'],
  ['Sprich mit der Lehrperson!', 'Sprecht mit der Lehrperson!', 'Sprechen Sie mit der Lehrperson!', 'Spricht mit der Lehrperson!', 'Sprich Sie mit der Lehrperson!'],
];
const SICHER = [['Sie schützt deine Augen.', 'die Schutzbrille', ['Schutzbrille', 'eine Schutzbrille']], ['Er schützt deine Ohren vor Lärm.', 'der Gehörschutz', ['Gehörschutz', 'ein Gehörschutz']],
  ['Damit löschst du ein kleines Feuer.', 'der Feuerlöscher', ['Feuerlöscher', 'ein Feuerlöscher', 'mit dem Feuerlöscher']], ['Er hält das Werkstück fest.', 'der Schraubstock', ['Schraubstock', 'ein Schraubstock']],
  ['Im Notfall drückst du ihn – die Maschine stoppt sofort.', 'der Not-Aus-Knopf', ['Not-Aus-Knopf', 'Notausknopf', 'der Notausknopf', 'den Not-Aus-Knopf']],
  ['Er schützt deinen Kopf auf der Baustelle.', 'der Schutzhelm', ['Schutzhelm', 'Helm', 'der Helm', 'ein Schutzhelm']], ['Sie schützen deine Füße.', 'die Sicherheitsschuhe', ['Sicherheitsschuhe']],
  ['Hier findest du Pflaster und Verband.', 'der Erste-Hilfe-Kasten', ['Erste-Hilfe-Kasten', 'Verbandskasten', 'der Verbandskasten']]];
const E3 = {
  id: 'wenn', t: 'Sicherheit: wenn-Sätze und Anweisungen', sy: '⚠️', farbe: '#ff8a8a', ex: 'Teil 3', punkte: 8,
  imTest: [['Ergänze das Verb am Ende des wenn-Satzes.'], ['Mach einen wenn-Satz.'], ['Schreib die Anweisung für „ihr“ und „Sie“.'], ['Was ist das?']],
  regeln: [
    { t: 'wenn-Sätze: das Verb am Ende', kurz: '<b>Wenn</b> das Kabel kaputt <b>ist</b>, … – im wenn-Satz steht das Verb am Ende.',
      html: () => lead('Ein <b>wenn-Satz</b> nennt eine <b>Bedingung</b>: In welcher Situation passiert etwas? Wie bei weil und dass steht das Verb am <b>Ende</b>.') +
        schritte(['Beginne mit <b>Wenn</b>.', 'Dann die Person und der Rest: Wenn du an der Maschine …', 'Das Verb mit Endung kommt ans Ende, dann ein Komma: Wenn du an der Maschine <b>arbeitest</b>,']) +
        tabelle(['wenn-Satz (Verb am Ende)', 'Was tust du dann?'], [['Wenn du an der Maschine <b>arbeitest</b>,', 'trägst du eine Schutzbrille.'], ['Wenn das Kabel kaputt <b>ist</b>,', 'benutzt du das Gerät nicht.'], ['Wenn ich etwas nicht <b>verstehe</b>,', 'frage ich nach.']]) +
        achtung('Nicht: „Wenn das Kabel ist kaputt, …“. Das Verb wandert ans Ende.') +
        soTest('Ergänze das Verb am Ende des wenn-Satzes.', '', 'Wenn du an der Maschine ' + L + ', trägst du eine Schutzbrille. (arbeiten)', 'Wenn du an der Maschine <b>arbeitest</b>, …'),
      aufgaben: ['wennVerb', 'wennVerb'] },
    { t: 'Nach dem wenn-Satz: zuerst das Verb', kurz: 'Wenn es brennt, <b>rufst du</b> die 112. – Verb, Komma, Verb. „dann“ darfst du dazusagen.',
      html: () => lead('Steht der wenn-Satz <b>vorn</b>, kommt nach dem Komma sofort das <b>Verb</b> – dann erst die Person.') +
        schritte(['Bau den wenn-Satz aus dem ersten Satz: Es brennt. → Wenn es <b>brennt</b>,', 'Nimm den zweiten Satz und stell sein Verb nach vorn: <b>rufst</b> du die 112.', 'Zusammen: Wenn es brennt, rufst du die 112. (Auch richtig: …, dann rufst du …)']) +
        tabelle(['wenn-Satz', '(dann)', 'Verb', 'Rest'], [['Wenn es brennt,', '(dann)', '<b>rufst</b>', 'du die 112.'], ['Wenn du fertig bist,', '(dann)', '<b>räumst</b>', 'du den Platz auf.'], ['Wenn etwas kaputt ist,', '(dann)', '<b>sagst</b>', 'du es sofort der Lehrperson.']]) +
        achtung('Nicht: „Wenn es brennt, du rufst die 112.“ Merk dir: <b>Verb – Komma – Verb</b>.') +
        soTest('Mach einen wenn-Satz.', '', 'Es brennt. Du rufst die 112.', '<b>Wenn es brennt, rufst du die 112.</b>'),
      aufgaben: ['wennSatz', 'wennSatz'] },
    { t: 'Anweisungen: du, ihr, Sie', kurz: 'du: <b>Trag</b> die Brille! · ihr: <b>Tragt</b> die Brille! · Sie: <b>Tragen Sie</b> die Brille! · Schild: Brille tragen!',
      html: () => lead('Mit dem <b>Imperativ</b> gibst du Anweisungen. Die Form hängt davon ab, mit wem du sprichst.') +
        schritte(['Mehrere Freunde (<b>ihr</b>): Nimm die ihr-Form und streich „ihr“: ihr tragt → <b>Tragt</b> die Brille!', 'Erwachsene (<b>Sie</b>): Nimm die Sie-Form, Verb vorn: Sie tragen → <b>Tragen Sie</b> die Brille!', 'Ein kleiner Verbteil bleibt am Ende: <b>Räumt</b> den Platz <b>auf</b>!']) +
        tabelle(['du', 'ihr', 'Sie'], [['Trag die Brille!', 'Trag<b>t</b> die Brille!', 'Trag<b>en Sie</b> die Brille!'], ['Zieh den Stecker!', 'Zieh<b>t</b> den Stecker!', 'Zieh<b>en Sie</b> den Stecker!'], ['Lies die Hinweise!', '<b>Lest</b> die Hinweise!', '<b>Lesen Sie</b> die Hinweise!']]) +
        achtung('Bei e → i gilt das i nur für <b>du</b>: Lies! Nimm! Sprich! – aber <b>ihr</b>: Lest! Nehmt! Sprecht! Und nicht: „Trägt die Brille!“') +
        soTest('Schreib die Anweisung für „Sie“.', '', 'Zieh den Stecker!', '<b>Ziehen Sie den Stecker!</b>'),
      aufgaben: ['imperativ', 'imperativ'] },
    { t: 'Sicherheit in der Werkstatt', kurz: 'Schutzbrille (Augen) · Gehörschutz (Ohren) · Schutzhelm (Kopf) · Sicherheitsschuhe (Füße) · Not-Aus-Knopf · Notruf <b>112</b>',
      html: () => lead('Diese Wörter stehen in Werkstattordnungen und auf Schildern.') +
        schritte(['Lies die Beschreibung: Was schützt es? Was macht es?', 'Such das Schlüsselwort: Augen, Ohren, Kopf, Füße, Feuer, festhalten, stoppen, Pflaster.', 'Nimm das Wort aus der Tabelle – mit Artikel.']) +
        tabelle(['Wort', 'Wofür?'], [['die Schutzbrille', 'schützt die Augen'], ['der Gehörschutz', 'schützt die Ohren vor Lärm'], ['der Schutzhelm', 'schützt den Kopf'], ['die Sicherheitsschuhe', 'schützen die Füße'], ['der Schraubstock', 'hält das Werkstück fest'], ['der Not-Aus-Knopf', 'stoppt die Maschine sofort'], ['der Feuerlöscher', 'löscht ein kleines Feuer'], ['der Erste-Hilfe-Kasten', 'Pflaster und Verband']]) +
        achtung('Hast du dich verletzt oder ist etwas kaputt? Sag es <b>sofort</b> der Lehrperson – auch wenn es nur klein ist. Notruf: <b>112</b>.') +
        soTest('Was ist das?', '', 'Er hält das Werkstück fest.', '<b>der Schraubstock</b>'),
      aufgaben: ['sicherheit', 'sicherheit'] },
  ],
  karten: {
    wennVerb: { t: 'wenn: Verb am Ende', gen: (b) => {
      const [s, v, r, f] = zufall(WENNV), warum = 'Im wenn-Satz steht das Verb am Ende: <b>' + fuell(s, r) + '</b>', con = ['Ergänze das Verb am Ende des wenn-Satzes.'];
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + v + ')</small>', r, f, warum, { consigne: con });
      return TL('Ergänze das Verb <b>' + v + '</b>.', s, r, warum, { consigne: con });
    } },
    wennSatz: { t: 'wenn-Sätze bauen', gen: (b) => {
      const S = zufall(WENNS), r = 'Wenn ' + S.w + ' ' + S.wv + ', ' + S.hv + ' ' + S.hs + ' ' + S.hr + '.', con = ['Mach einen wenn-Satz.'];
      const alt = ['Wenn ' + S.w + ' ' + S.wv + ', dann ' + S.hv + ' ' + S.hs + ' ' + S.hr + '.', gross(S.hs) + ' ' + S.hv + ' ' + S.hr + ', wenn ' + S.w + ' ' + S.wv + '.'].concat(S.alt || []);
      const frage = 'Mach einen wenn-Satz: <b>' + esc(S.a + ' ' + S.b) + '</b>', warum = 'Im wenn-Satz Verb am Ende, nach dem Komma sofort das Verb: <b>' + esc(r) + '</b>';
      if (b === 0) return W(frage, r, ['Wenn ' + S.w + ' ' + S.wv + ', ' + S.hs + ' ' + S.hv + ' ' + S.hr + '.', 'Wenn ' + S.wv + ' ' + S.w + ', ' + S.hv + ' ' + S.hs + ' ' + S.hr + '.', 'Wenn ' + S.wv + ' ' + S.w + ', ' + S.hs + ' ' + S.hv + ' ' + S.hr + '.'], warum);
      if (b === 1) { const k = ['Wenn', S.w, S.wv + ',', S.hv, S.hs, S.hr]; return K(frage + '<br><small>Der Satz beginnt mit <b>Wenn</b>.</small>', k, [k.join(' ')], warum, { consigne: con }); }
      return T(frage, [r, ...alt], warum, { breit: true, consigne: con });
    } },
    imperativ: { t: 'Anweisungen: ihr und Sie', gen: (b) => {
      const [du, ihr, sie, fIhr, fSie] = zufall(IMP), wen = zufall(['ihr', 'Sie']), r = wen === 'ihr' ? ihr : sie;
      const frage = 'Du sprichst mit ' + (wen === 'ihr' ? '<b>zwei Freunden (ihr)</b>' : '<b>deiner Chefin (Sie)</b>') + '. Sag es richtig: „' + esc(du) + '“';
      const warum = (wen === 'ihr' ? 'Für <b>ihr</b>: Verb wie „ihr …“, ohne Pronomen' : 'Für <b>Sie</b>: Verb wie „Sie …“, das Verb steht vorn') + ' → <b>' + esc(r) + '</b>';
      if (b < 2) return W(frage, r, wen === 'ihr' ? [sie, du, fIhr] : [ihr, du, fSie], warum, { consigne: ['Schreib die Anweisung für „ihr“ und „Sie“.'] });
      return T(frage, r, warum, { breit: true, consigne: ['Schreib die Anweisung für „ihr“ und „Sie“.'] });
    } },
    sicherheit: { t: 'Sicherheit: Wörter', gen: (b) => {
      const [s, r, alts] = zufall(SICHER), warum = esc(s) + ' → <b>' + esc(r) + '</b>';
      if (b < 2) return W('Was ist das? <b>' + esc(s) + '</b>', r, SICHER.map((x) => x[1]), warum, { consigne: ['Was ist das?'] });
      return T('Was ist das? Schreib das Wort: <b>' + esc(s) + '</b>', [r, ...alts], warum, { breit: true, consigne: ['Was ist das? Schreib das Wort.'] });
    } },
  },
  test: () => [['wennVerb', 1], ['wennVerb', 1], ['wennSatz', 2], ['wennSatz', 1], ['imperativ', 1], ['imperativ', 1], ['sicherheit', 1]],
};

// ---------- Etappe 4: Praktikum, Lebenslauf und Telefon ----------
// [Abkürzung, Bedeutung, weitere richtige Antworten, Beispiel aus einer Anzeige]
const ABK = [['Std.', 'Stunden', ['Stunde'], '1 Woche, ca. 35 Std.'], ['Wo.', 'Wochen', ['Woche'], 'Praktikum: 2 Wo. im Juli'], ['Mo. bis Fr.', 'Montag bis Freitag', ['von Montag bis Freitag'], 'Arbeitszeit: Mo. bis Fr., 9 bis 15 Uhr'],
  ['ab sof.', 'ab sofort', ['sofort'], 'Wir suchen ab sof. eine Praktikantin oder einen Praktikanten'], ['ca.', 'circa (ungefähr)', ['circa', 'zirka', 'ungefähr', 'etwa'], '1 Woche, ca. 35 Std.'],
  ['Tel.', 'Telefon', ['Telefonnummer'], 'Infos per Tel. oder E-Mail'], ['(m/w/d)', 'männlich, weiblich, divers', ['männlich weiblich divers', 'männlich, weiblich oder divers'], 'Koch (m/w/d) gesucht'],
  ['z. B.', 'zum Beispiel', [], 'Aufgaben: z. B. Pflanzen gießen'], ['usw.', 'und so weiter', [], 'Hunde ausführen, Käfige putzen usw.']];
// [Satz, Lösung, Optionen]
const ZEITP = [['___ 2023 gehe ich ins Lycée.', 'Seit', ['Seit', 'Vor', 'Im', 'Am']], ['___ 2017 bis 2023 war ich in der Grundschule.', 'Von', ['Von', 'Seit', 'Im', 'Vor']],
  ['___ Juli habe ich ein Praktikum gemacht.', 'Im', ['Im', 'Am', 'Um', 'Von']], ['Ich bin ___ 3. Mai 2011 geboren.', 'am', ['am', 'im', 'um', 'seit']],
  ['___ zwei Jahren bin ich nach Luxemburg gezogen.', 'Vor', ['Vor', 'Seit', 'Am', 'Im']], ['___ ich sechs war, sind wir nach Luxemburg gezogen.', 'Als', ['Als', 'Wenn', 'Wann', 'Seit']],
  ['Ich wohne ___ drei Jahren in Ettelbrück.', 'seit', ['seit', 'vor', 'am', 'im']], ['Das Praktikum dauert ___ Montag bis Freitag.', 'von', ['von', 'seit', 'am', 'im']], ['Ich lerne ___ einem Jahr Englisch.', 'seit', ['seit', 'vor', 'im', 'am']]];
const ZEITW = { seit: 'seit = von damals bis heute', von: 'von … bis = Anfang und Ende', im: 'im + Monat (im Juli)', am: 'am + Datum oder Tag (am 3. Mai)', vor: 'vor = so lange her (vor zwei Jahren)', als: 'als = einmal in der Vergangenheit' };
const FORMELL = [
  { i: 'Hey, habt ihr noch einen Platz?', r: 'Guten Tag, haben Sie noch einen Praktikumsplatz frei?', f: ['Hallo, hast du noch einen Platz?', 'Guten Tag, habt ihr noch einen Platz frei?'] },
  { i: 'Sag mal, wann geht es los?', r: 'Können Sie mir sagen, wann das Praktikum beginnt?', f: ['Kannst du mir sagen, wann es losgeht?', 'Können Sie mir sagen, wann beginnt das Praktikum?'] },
  { i: 'Tschüss!', r: 'Vielen Dank! Auf Wiederhören!', f: ['Tschau, bis dann!', 'Ciao, bis später!'] },
  { i: 'Hi, ich bin Jana.', r: 'Guten Tag, mein Name ist Jana.', f: ['Hey Leute, hier ist Jana.', 'Hallo, ich heiße Jana, was geht?'] },
  { i: 'Hallo Chef,', r: 'Sehr geehrte Damen und Herren,', f: ['Hey Werkstatt,', 'Liebe Leute,'] },
  { i: 'LG, Malik', r: 'Mit freundlichen Grüßen, Malik', f: ['Bis bald, Malik', 'Tschüss, Malik'] },
  { i: 'Ich ruf an wegen dem Praktikum.', r: 'Ich rufe wegen des Praktikums an.', f: ['Ich rufe an wegen das Praktikum.', 'Ich rufe wegen Praktikum an.'] },
  { i: 'Was? Nochmal!', r: 'Entschuldigung, können Sie das bitte wiederholen?', f: ['Hä? Noch mal bitte.', 'Was hast du gesagt?'] },
];
const PERF = [
  ['Mein Praktikum hat am Montag ___.', 'beginnen', 'begonnen', ['gebeginnt', 'begint', 'gebegonnen']], ['Der Chef hat mir die Werkstatt ___.', 'zeigen', 'gezeigt', ['gezeigen', 'zeigt', 'gezeigte']],
  ['Ich habe beim Reifenwechsel ___.', 'helfen', 'geholfen', ['gehelft', 'geholft', 'gehilft']], ['Um 17 Uhr bin ich nach Hause ___.', 'gehen', 'gegangen', ['gegeht', 'gegehen', 'gangen']],
  ['Ich habe viele Werkzeuge ___.', 'kennenlernen', 'kennengelernt', ['gekennenlernt', 'kennenlernt', 'kennengelernen']], ['Ich habe zwei Wochen in einer Bäckerei ___.', 'arbeiten', 'gearbeitet', ['gearbeit', 'gearbeiten', 'arbeitet']],
  ['Ich habe jeden Morgen Brot ___.', 'verkaufen', 'verkauft', ['geverkauft', 'verkaufte', 'verkaufen']], ['Die Arbeit hat um 3 Uhr ___.', 'anfangen', 'angefangen', ['angefangt', 'geanfangen', 'anfangen']],
  ['Ich habe im Praktikum viel ___.', 'lernen', 'gelernt', ['gelernen', 'lernt', 'gelernte']], ['Ich bin mit dem Bus zur Werkstatt ___.', 'fahren', 'gefahren', ['gefahrt', 'gefährt', 'fuhr']],
  ['Am ersten Tag habe ich eine Schürze ___.', 'bekommen', 'bekommen', ['gebekommen', 'bekommt', 'gebekommt']]];
const E4 = {
  id: 'praktikum', t: 'Praktikum, Lebenslauf, Telefon', sy: '📄', farbe: '#7dffb0', ex: 'Teil 4', punkte: 8,
  imTest: [['Was bedeutet die Abkürzung?'], ['Ergänze seit, von, bis, im, am, vor oder als.'], ['Wie sagst du es höflich (formell)?'], ['Ergänze die Verben im Perfekt.']],
  regeln: [
    { t: 'Anzeigen lesen: Abkürzungen', kurz: 'Std. = Stunden · Wo. = Wochen · Mo. bis Fr. · ab sof. = ab sofort · ca. = ungefähr · (m/w/d) = männlich, weiblich, divers',
      html: () => lead('Anzeigen sind kurz. Darum stehen dort viele <b>Abkürzungen</b>. Eine Abkürzung endet oft mit einem Punkt: Std.') +
        schritte(['Such die Abkürzung in der Anzeige.', 'Lies das Wort davor und danach: „2 Wo. im Juli“ – eine Zahl + Wo. → eine Zeit.', 'Such die Abkürzung in der Tabelle.']) +
        tabelle(['kurz', 'lang'], [['Std.', 'Stunden'], ['Wo.', 'Wochen'], ['Mo. bis Fr.', 'Montag bis Freitag'], ['ab sof.', 'ab sofort'], ['ca.', 'circa (ungefähr)'], ['Tel.', 'Telefon'], ['(m/w/d)', 'männlich, weiblich, divers'], ['z. B. · usw.', 'zum Beispiel · und so weiter']]) +
        achtung('<b>(m/w/d)</b> heißt: Die Stelle ist für <b>alle</b> – für Jungen, Mädchen und alle anderen.') +
        soTest('Was bedeutet die Abkürzung?', '', '„Praktikum: 2 Wo. im Juli“ – Wo.', '<b>Wochen</b>'),
      aufgaben: ['abk', 'abk'] },
    { t: 'Zeitangaben im Lebenslauf', kurz: '<b>seit</b> 2023 (bis heute) · <b>von</b> 2017 <b>bis</b> 2023 · <b>im</b> Juli · <b>am</b> 3. Mai · <b>vor</b> zwei Jahren · <b>als</b> ich sechs war',
      html: () => lead('Im Lebenslauf und im Gespräch über deinen Weg brauchst du genaue <b>Zeitangaben</b>.') +
        schritte(['Dauert es noch an (bis heute)? → <b>seit</b>. Gibt es Anfang und Ende? → <b>von</b> … bis.', 'Ein Monat → <b>im</b>. Ein Datum → <b>am</b>. So lange her → <b>vor</b>.', 'Ein Nebensatz über früher (Verb am Ende: war) → <b>Als</b>.']) +
        tabelle(['Wort', 'Bedeutung', 'Beispiel'], [['seit', 'von damals bis heute', '<b>Seit</b> 2023 gehe ich ins Lycée.'], ['von … bis', 'Anfang und Ende', '<b>Von</b> 2017 <b>bis</b> 2023 war ich in der Grundschule.'], ['im', '+ Monat', '<b>Im</b> Juli habe ich ein Praktikum gemacht.'],
          ['am', '+ Datum, Tag', 'Ich bin <b>am</b> 3. Mai 2011 geboren.'], ['vor', 'so lange her', '<b>Vor</b> zwei Jahren bin ich umgezogen.'], ['als', 'einmal, früher', '<b>Als</b> ich sechs war, sind wir umgezogen.']]) +
        achtung('Nicht: „im 2023“ (Französisch: en 2023). Richtig: <b>2023</b> oder <b>im Jahr 2023</b>. Und: <b>als</b> ich sechs war (nicht: wenn).') +
        soTest('Ergänze seit, von, bis, im, am, vor oder als.', '', L + ' zwei Jahren bin ich nach Luxemburg gezogen.', '<b>Vor</b> zwei Jahren …'),
      aufgaben: ['zeit', 'zeit'] },
    { t: 'Höflich: mit Sie telefonieren und schreiben', kurz: 'Guten Tag, mein Name ist … · Ich rufe <b>wegen</b> des Praktikums an. · Sehr geehrte Damen und Herren, … · Mit freundlichen Grüßen',
      html: () => lead('Mit Betrieben sprichst und schreibst du <b>formell</b>: mit <b>Sie</b>, in ganzen Sätzen, mit höflichen Wörtern.') +
        schritte(['Steht im Satz <b>du</b> oder <b>ihr</b>? → Das passt nicht. Nimm <b>Sie</b>.', 'Steht <b>Hi, Hey, Tschüss, LG</b> darin? → Das ist für Freunde.', 'Wähl den Satz mit Sie, ganzem Satz und höflichen Wörtern (bitte, Guten Tag, Vielen Dank).']) +
        tabelle(['informell (Freunde)', 'formell (Betrieb)'], [['Hi, ich bin Jana.', 'Guten Tag, mein Name ist Jana.'], ['Habt ihr noch einen Platz?', 'Haben Sie noch einen Praktikumsplatz frei?'], ['Was? Nochmal!', 'Entschuldigung, können Sie das bitte wiederholen?'], ['Tschüss!', 'Vielen Dank! Auf Wiederhören!'], ['LG, Malik', 'Mit freundlichen Grüßen, Malik']]) +
        achtung('Am Telefon sagt man am Ende <b>Auf Wiederhören</b> (man sieht sich ja nicht).') +
        soTest('Wie sagst du es höflich (formell)?', '', '„Hey, habt ihr noch einen Platz?“', '<b>Guten Tag, haben Sie noch einen Praktikumsplatz frei?</b>'),
      aufgaben: ['formell', 'formell'] },
    { t: 'Der Praktikumsbericht im Perfekt', kurz: 'Ich <b>habe</b> viel <b>gelernt</b>. · Ich <b>bin</b> nach Hause <b>gegangen</b>. – haben/sein + Partizip II am Ende.',
      html: () => lead('Im Bericht erzählst du, was du gemacht hast. Beim Erzählen nimmst du oft das <b>Perfekt</b>: haben oder sein + Partizip II am Ende.') +
        schritte(['Such die Grundform in der Klammer: helfen.', 'Bilde das Partizip II: regelmäßig ge…t (gelernt), unregelmäßig ge…en (geholfen).', 'be-, ver- und -ieren ohne ge (verkauft). Zwei Teile: ge in der Mitte (angefangen, kennengelernt).']) +
        tabelle(['Grundform', 'Perfekt'], [['arbeiten', 'ich <b>habe</b> gearbeitet'], ['helfen', 'ich <b>habe</b> geholfen'], ['beginnen', 'es <b>hat</b> begonnen'], ['anfangen', 'es <b>hat</b> angefangen'], ['kennenlernen', 'ich <b>habe</b> kennengelernt'], ['bekommen', 'ich <b>habe</b> bekommen'], ['gehen / fahren', 'ich <b>bin</b> gegangen / gefahren']]) +
        achtung('Nicht: „gebeginnt“, „gehelft“, „geverkauft“. Verben mit be-, ver- und -ieren haben <b>kein</b> ge.') +
        soTest('Ergänze die Verben im Perfekt.', '', 'Ich habe beim Reifenwechsel ' + L + '. (helfen)', 'Ich habe beim Reifenwechsel <b>geholfen</b>.'),
      aufgaben: ['perfekt', 'perfekt'] },
  ],
  karten: {
    abk: { t: 'Abkürzungen in Anzeigen', gen: (b) => {
      const [k, r, alts, bsp] = zufall(ABK), frage = 'In einer Anzeige steht: „' + esc(bsp) + '“ – Was bedeutet <b>' + esc(k) + '</b>?', warum = '<b>' + esc(k) + '</b> = <b>' + esc(r) + '</b>';
      if (b < 2) return W(frage, r, ABK.map((a) => a[1]), warum, { consigne: ['Was bedeutet die Abkürzung?'] });
      return T(frage, [r, ...alts], warum, { breit: true, consigne: ['Was bedeutet die Abkürzung? Schreib das Wort.'] });
    } },
    zeit: { t: 'seit, vor, im, am, als …', gen: (b) => {
      const [s, r, opt] = zufall(ZEITP), warum = (ZEITW[r.toLowerCase()] || '') + ' → <b>' + fuell(s, r) + '</b>', con = ['Ergänze seit, von, bis, im, am, vor oder als.'];
      if (b < 2) return W(lueckeSatz(s), r, [], warum, { optionen: mischen(opt), consigne: con });
      return TL('Ergänze: <b>seit, von, im, am, vor</b> oder <b>als</b>.', s, r, warum, { consigne: con });
    } },
    formell: { t: 'Höflich mit Sie', gen: () => {
      const F = zufall(FORMELL);
      return W('Du schreibst oder telefonierst mit einem <b>Betrieb</b>. Wie sagst du es höflich?<br>„' + esc(F.i) + '“', F.r, F.f, 'Mit Betrieben: <b>Sie</b>, ganze Sätze, höfliche Wörter → <b>' + esc(F.r) + '</b>', { consigne: ['Wie sagst du es höflich (formell)?'] });
    } },
    perfekt: { t: 'Perfekt im Bericht', gen: (b) => {
      const [s, v, r, f] = zufall(PERF), warum = v + ' → <b>' + r + '</b>: ' + fuell(s, r), con = ['Ergänze die Verben im Perfekt.'];
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + v + ')</small>', r, f, warum, { consigne: con });
      return TL('Ergänze das Partizip II von <b>' + v + '</b>.', s, r, warum, { consigne: con });
    } },
  },
  test: () => [['abk', 1], ['abk', 1], ['zeit', 1], ['zeit', 1], ['formell', 1], ['formell', 1], ['perfekt', 1], ['perfekt', 1]],
};

// ---------- Etappe 5: Wörter erklären und Jugendsprache ----------
const OBER = [['Hammer, Säge, Zange', 'Werkzeug', ['Werkzeuge']], ['Skaten, Basketball, Klettern', 'Sportart', ['Sportarten', 'Sport']], ['Hip-Hop, Pop, Rock', 'Musikstil', ['Musikstile', 'Musik']],
  ['Koch, Elektrikerin, Gärtner', 'Beruf', ['Berufe']], ['Freude, Wut, Angst', 'Gefühl', ['Gefühle']], ['Saft, Wasser, Milch', 'Getränk', ['Getränke']], ['Pullover, Jacke, Hose', 'Kleidungsstück', ['Kleidungsstücke', 'Kleidung']],
  ['Gitarre, Klavier, Schlagzeug', 'Instrument', ['Instrumente', 'Musikinstrument', 'Musikinstrumente']], ['Bäckerei, Werkstatt, Restaurant', 'Betrieb', ['Betriebe', 'Firma', 'Firmen']]];
const DEF = [['Ein Lehrling ist eine Person, ___ im Betrieb einen Beruf lernt.', 'die', ['die', 'der', 'das', 'wo'], 'eine Person → die'],
  ['Eine Werkstatt ist ein Raum, in ___ man etwas repariert.', 'dem', ['dem', 'der', 'den', 'wo'], 'in + ein Raum (wo?) → in dem'],
  ['Ein Skatepark ist ein Ort, ___ man skaten kann.', 'wo', ['wo', 'der', 'den', 'dem'], 'ein Ort → wo'],
  ['Ein Kickflip ist ein Trick, bei ___ sich das Brett dreht.', 'dem', ['dem', 'der', 'den', 'das'], 'bei + ein Trick → bei dem'],
  ['Ein Schraubstock ist ein Werkzeug, ___ das Werkstück festhält.', 'das', ['das', 'der', 'die', 'dem'], 'ein Werkzeug → das'],
  ['Eine Bohrmaschine ist ein Gerät, mit ___ man Löcher bohrt.', 'dem', ['dem', 'der', 'das', 'den'], 'mit + ein Gerät → mit dem'],
  ['Ein Praktikant ist eine Person, ___ einen Betrieb kennenlernt.', 'die', ['die', 'der', 'den', 'das'], 'eine Person → die'],
  ['Eine Bäckerei ist ein Betrieb, ___ Brot und Brötchen backt.', 'der', ['der', 'die', 'das', 'den'], 'ein Betrieb → der'],
  ['Ein Lebenslauf ist ein Text, in ___ man seine Schule und seine Praktika beschreibt.', 'dem', ['dem', 'den', 'der', 'das'], 'in + ein Text (wo?) → in dem'],
  ['Eine Schutzbrille ist eine Brille, ___ die Augen schützt.', 'die', ['die', 'der', 'das', 'den'], 'eine Brille → die']];
const JUGEND = [['chillen', 'sich entspannen', ['sich streiten', 'viel lernen', 'schnell laufen']], ['krass', 'sehr, extrem', ['langweilig', 'normal', 'leise']], ['cringe', 'peinlich', ['lustig', 'spannend', 'mutig']],
  ['Digga', 'Kumpel, Freund (als Anrede)', ['Lehrer', 'Chef', 'Nachbar']], ['lost', 'verwirrt, ahnungslos', ['müde', 'glücklich', 'pünktlich']],
  ['lästern', 'schlecht über jemanden reden, der nicht da ist', ['laut lachen', 'jemandem helfen', 'sich entschuldigen']], ['nur Bahnhof verstehen', 'gar nichts verstehen', ['am Bahnhof warten', 'alles verstehen', 'gern Zug fahren']],
  ['safe', 'ganz sicher', ['gefährlich', 'vielleicht', 'langsam']]];
const REGISTER = [['im Chat mit deinen Freunden', 'Jugendsprache ist okay'], ['im Vorstellungsgespräch', 'Standardsprache'], ['in einer E-Mail an einen Betrieb', 'Standardsprache'], ['in der Pause auf dem Schulhof', 'Jugendsprache ist okay'],
  ['am Telefon mit dem Chef', 'Standardsprache'], ['im Skatepark mit Freunden', 'Jugendsprache ist okay'], ['in einer Bewerbung', 'Standardsprache'], ['im Gespräch mit der Berufsberaterin', 'Standardsprache']];
const BERUF = [['repariert Autos und sucht Fehler mit dem Computer.', 'Mechatroniker/in', ['Mechatroniker', 'Mechatronikerin', 'Kfz-Mechatroniker', 'Kfz-Mechatronikerin']], ['bereitet im Restaurant Speisen zu.', 'Koch / Köchin', ['Koch', 'Köchin']],
  ['hilft alten oder kranken Menschen beim Essen und Waschen.', 'Pflegehelfer/in', ['Pflegehelfer', 'Pflegehelferin']], ['verlegt Kabel und schließt Lampen und Solaranlagen an.', 'Elektriker/in', ['Elektriker', 'Elektrikerin']],
  ['pflanzt Blumen und Bäume und pflegt Gärten.', 'Gärtner/in', ['Gärtner', 'Gärtnerin']], ['backt jede Nacht Brot und Brötchen.', 'Bäcker/in', ['Bäcker', 'Bäckerin']],
  ['schneidet und färbt Haare.', 'Friseur/in', ['Friseur', 'Friseurin', 'Frisör', 'Frisörin']], ['betreut Computer und Netzwerke in einer Firma.', 'Informatiker/in', ['Informatiker', 'Informatikerin']]];
const E5 = {
  id: 'woerter', t: 'Wörter erklären und Jugendsprache', sy: '💬', farbe: '#b48cff', ex: 'Teil 5', punkte: 8,
  imTest: [['Welcher Oberbegriff passt?'], ['Ergänze die Definition.'], ['Was bedeutet das Wort in der Standardsprache?'], ['Welcher Beruf ist das?']],
  regeln: [
    { t: 'Wörter erklären: Oberbegriff + Merkmal', kurz: 'Ein Lehrling ist <b>eine Person, die</b> im Betrieb einen Beruf lernt. · Eine Werkstatt ist <b>ein Raum, in dem</b> man etwas repariert.',
      html: () => lead('So erklärst du ein Wort wie ein Wörterbuch: zuerst der <b>Oberbegriff</b> (Was ist es?), dann ein <b>Merkmal</b> in einem Relativsatz (Was ist besonders?).') +
        schritte(['Such den Oberbegriff vor dem Komma: eine <b>Person</b>, ein <b>Raum</b>, ein <b>Ort</b>.', 'Das Pronomen passt zum Oberbegriff: die Person → <b>die</b>, das Werkzeug → <b>das</b>, der Betrieb → <b>der</b>.', 'Steht <b>in, mit, bei</b> vor der Lücke? → <b>dem</b> (ein Raum, in dem …). Ein Ort → <b>wo</b>.']) +
        tabelle(['Wort', 'Oberbegriff', 'Merkmal (Relativsatz)'], [['ein Lehrling', 'ist eine Person,', '<b>die</b> im Betrieb einen Beruf lernt.'], ['eine Werkstatt', 'ist ein Raum,', '<b>in dem</b> man etwas repariert.'], ['ein Skatepark', 'ist ein Ort,', '<b>wo</b> man skaten kann.'], ['eine Bohrmaschine', 'ist ein Gerät,', '<b>mit dem</b> man Löcher bohrt.']]) +
        achtung('Nicht das erklärte Wort zählt, sondern der <b>Oberbegriff</b>: ein Lehrling (der) ist eine Person, <b>die</b> …') +
        soTest('Ergänze die Definition.', '', 'Ein Lehrling ist eine Person, ' + L + ' im Betrieb einen Beruf lernt.', '…, <b>die</b> im Betrieb einen Beruf lernt.'),
      aufgaben: ['definition', 'definition'] },
    { t: 'Ober- und Unterbegriffe', kurz: '<b>Werkzeug</b>: Hammer, Säge, Zange · <b>Beruf</b>: Koch, Elektrikerin, Gärtner · <b>Sportart</b>: Skaten, Klettern',
      html: () => lead('Ein <b>Oberbegriff</b> ist das Wort für eine ganze Gruppe. Die <b>Unterbegriffe</b> gehören in diese Gruppe.') +
        schritte(['Lies die Wörter: Hammer, Säge, Zange.', 'Frag: „Ein Hammer ist ein …?“', 'Die Antwort ist der Oberbegriff: ein <b>Werkzeug</b>.']) +
        tabelle(['Oberbegriff', 'Unterbegriffe'], [['Werkzeug', 'Hammer, Säge, Zange'], ['Sportart', 'Skaten, Basketball, Klettern'], ['Musikstil', 'Hip-Hop, Pop, Rock'], ['Beruf', 'Koch, Elektrikerin, Gärtner'], ['Gefühl', 'Freude, Wut, Angst'], ['Getränk', 'Saft, Wasser, Milch'], ['Kleidungsstück', 'Pullover, Jacke, Hose'], ['Instrument', 'Gitarre, Klavier, Schlagzeug'], ['Betrieb', 'Bäckerei, Werkstatt, Restaurant']]) +
        achtung('Der Oberbegriff ist <b>kein</b> Beispiel aus der Gruppe: Hammer, Säge, Zange → nicht „Bohrer“, sondern <b>Werkzeug</b>.') +
        soTest('Welcher Oberbegriff passt?', '', 'Hammer, Säge, Zange', '<b>Werkzeug</b>'),
      aufgaben: ['ober', 'ober'] },
    { t: 'Jugendsprache oder Standardsprache?', kurz: 'Mit Freunden, im Chat: Jugendsprache ist okay. · Im Betrieb, in der Bewerbung, mit Lehrpersonen: <b>Standardsprache</b>.',
      html: () => lead('Jugendliche haben eine eigene Sprache. Sie ändert sich sehr schnell. Wichtig ist: <b>Mit wem</b> spreche ich und <b>wo</b>?') +
        schritte(['Wo bist du? Mit wem sprichst du?', 'Freunde, Chat, Pause, Skatepark → Jugendsprache ist okay.', 'Betrieb, Bewerbung, Chef, Berufsberaterin, Lehrperson → <b>Standardsprache</b>.']) +
        tabelle(['Jugendsprache', 'Standardsprache'], [['chillen', 'sich entspannen'], ['krass', 'sehr, extrem'], ['cringe', 'peinlich'], ['lost', 'verwirrt, ahnungslos'], ['Digga', 'Kumpel, Freund (Anrede)'], ['safe', 'ganz sicher'], ['nur Bahnhof verstehen', 'gar nichts verstehen'], ['lästern', 'schlecht über jemanden reden, der nicht da ist']]) +
        achtung('Lästern tut weh. Wird über dich gelästert? Sprich mit jemandem, dem du vertraust. Hilfe: <b>116 111</b> (gratis, anonym).') +
        soTest('Was bedeutet das Wort in der Standardsprache?', '', '„Ich bin total lost.“', '<b>Ich bin verwirrt. / Ich verstehe gar nichts.</b>'),
      aufgaben: ['standard', 'register'] },
    { t: 'Berufe kennen', kurz: 'Mechatroniker/in (Autos) · Koch/Köchin (Speisen) · Pflegehelfer/in (Menschen) · Elektriker/in (Kabel) · Gärtner/in (Pflanzen)',
      html: () => lead('Für Berufsprofile und Praktikumsanzeigen brauchst du die wichtigsten Berufe.') +
        schritte(['Lies, was die Person macht.', 'Such das Schlüsselwort: Autos, Speisen, Menschen, Kabel, Pflanzen, Brot, Haare, Computer.', 'Nimm den Beruf aus der Tabelle.']) +
        tabelle(['Beruf', 'Was macht man?'], [['Mechatroniker/in', 'Autos reparieren, Fehler mit dem Computer suchen'], ['Koch / Köchin', 'Speisen im Restaurant zubereiten'], ['Pflegehelfer/in', 'kranken und alten Menschen helfen'], ['Elektriker/in', 'Kabel verlegen, Lampen anschließen'], ['Gärtner/in', 'Pflanzen pflegen, Gärten anlegen'], ['Bäcker/in', 'Brot und Brötchen backen'], ['Friseur/in', 'Haare schneiden und färben'], ['Informatiker/in', 'Computer und Netzwerke betreuen']]) +
        achtung('Es gibt keine Männer- und Frauenberufe. Jeder Mensch kann den Beruf lernen, der zu ihm passt.') +
        soTest('Welcher Beruf ist das?', '', 'Diese Person verlegt Kabel und schließt Lampen an.', '<b>Elektriker/in</b>'),
      aufgaben: ['beruf', 'beruf'] },
  ],
  karten: {
    ober: { t: 'Oberbegriffe', gen: (b) => {
      const [u, r, alts] = zufall(OBER), warum = esc(u) + ' – das sind alles: <b>' + r + '</b>';
      if (b < 2) return W('Welcher Oberbegriff passt? <b>' + esc(u) + '</b>', r, OBER.map((o) => o[1]), warum, { consigne: ['Welcher Oberbegriff passt?'] });
      return T('Welcher Oberbegriff passt? <b>' + esc(u) + '</b>', [r, ...alts], warum, { breit: true, consigne: ['Welcher Oberbegriff passt? Schreib ihn auf.'] });
    } },
    definition: { t: 'Definitionen: die, das, in dem …', gen: (b) => {
      const [s, r, opt, why] = zufall(DEF), warum = esc(why) + ': <b>' + fuell(s, r) + '</b>', con = ['Ergänze die Definition.'];
      if (b < 2) return W(lueckeSatz(s), r, [], warum, { optionen: mischen(opt), consigne: con });
      return TL('Ergänze das fehlende Wort (<b>der, die, das, dem</b> oder <b>wo</b>).', s, r, warum, { consigne: con });
    } },
    standard: { t: 'Jugendsprache verstehen', gen: () => {
      const [w, r, f] = zufall(JUGEND);
      return W('Was bedeutet „<b>' + esc(w) + '</b>“ in der Standardsprache?', r, f, '„' + esc(w) + '“ = <b>' + esc(r) + '</b>', { consigne: ['Was bedeutet das Wort in der Standardsprache?'] });
    } },
    register: { t: 'Welche Sprache passt?', gen: () => {
      const [wo, r] = zufall(REGISTER);
      return W('Welche Sprache passt <b>' + esc(wo) + '</b>?', r, [], wo + ' → <b>' + r + '</b>. ' + (r === 'Standardsprache' ? 'Mit Betrieben und Erwachsenen sprichst du Standardsprache.' : 'Unter Freunden ist Jugendsprache okay.'), { optionen: ['Jugendsprache ist okay', 'Standardsprache'] });
    } },
    beruf: { t: 'Berufe', gen: (b) => {
      const [was, r, alts] = zufall(BERUF), frage = 'Diese Person ' + esc(was) + ' Welcher Beruf ist das?', warum = 'Diese Person ' + esc(was) + ' → <b>' + esc(r) + '</b>';
      if (b < 2) return W(frage, r, BERUF.map((x) => x[1]), warum, { consigne: ['Welcher Beruf ist das?'] });
      return T(frage, [r, ...alts], warum, { breit: true, consigne: ['Welcher Beruf ist das? Schreib ihn auf.'] });
    } },
  },
  test: () => [['ober', 1], ['definition', 1], ['definition', 1], ['standard', 1], ['standard', 1], ['register', 1], ['beruf', 1], ['beruf', 1]],
  spiel: { t: 'Wort-Blitz', sy: '💬', was: 'Oberbegriff, Beruf oder Bedeutung? Tipp schnell die richtige Antwort.', karten: ['ober', 'beruf', 'standard'] },
};

// ---------- Etappe 6: Leseverstehen ----------
const TEXTE = [
  { titel: 'Anzeige: Praktikum in der Gärtnerei (m/w/d)', text: 'Die Gärtnerei Klein in Diekirch sucht ab sof. eine Praktikantin oder einen Praktikanten für 2 Wo. im Mai. · Arbeitszeit: Mo. bis Fr., 8 bis 14 Uhr. · Deine Aufgaben: Pflanzen gießen, Blumen verkaufen, Beete anlegen. · Wichtig: Du arbeitest gern draußen und hast keine Angst vor Regen. · Arbeitskleidung bekommst du von uns. · Bewerbung per E-Mail mit einer kurzen Vorstellung.',
    rf: [['Das Praktikum dauert zwei Wochen.', true, 'Im Text: „für 2 Wo. im Mai“ – Wo. heißt Wochen.'], ['Die Arbeit beginnt um 9 Uhr.', false, 'Im Text: „Arbeitszeit: Mo. bis Fr., 8 bis 14 Uhr.“'], ['Man arbeitet auch am Samstag.', false, 'Im Text: „Mo. bis Fr.“ – also nur Montag bis Freitag.'], ['Man verkauft auch Blumen.', true, 'Im Text: „Pflanzen gießen, Blumen verkaufen, Beete anlegen.“'], ['Die Arbeitskleidung muss man selbst kaufen.', false, 'Im Text: „Arbeitskleidung bekommst du von uns.“'], ['Man bewirbt sich per E-Mail.', true, 'Im Text: „Bewerbung per E-Mail“.']],
    info: [['Wann ist das Praktikum?', 'Im Mai.', ['Im Juli.', 'Im März.', 'Ab September.'], ['im Mai', 'Mai', 'zwei Wochen im Mai', '2 Wochen im Mai']],
      ['Wie viele Stunden arbeitet man pro Tag?', 'Sechs Stunden.', ['Vier Stunden.', 'Acht Stunden.', 'Zehn Stunden.'], ['sechs Stunden', '6 Stunden', '6', 'sechs', 'von 8 bis 14 Uhr']],
      ['Was ist für das Praktikum wichtig?', 'Man arbeitet gern draußen.', ['Man hat ein Auto.', 'Man spricht gut Englisch.', 'Man kann gut rechnen.'], ['gern draußen arbeiten', 'Man arbeitet gern draußen', 'keine Angst vor Regen', 'draußen arbeiten']]] },
  { titel: 'Berufsprofil: Elektriker/in', text: 'Elektrikerinnen und Elektriker verlegen Kabel in neuen Häusern, schließen Lampen an und bauen Solaranlagen ein. Sie arbeiten oft auf Baustellen, manchmal auch draußen. Wichtig sind: genaues Arbeiten, gute Noten in Mathe und Vorsicht – bei Strom darf man keine Fehler machen. Die Ausbildung dauert drei Jahre. Man lernt in der Schule und im Betrieb. Elektrikerinnen und Elektriker werden in Luxemburg dringend gesucht.',
    rf: [['Elektriker verlegen Kabel.', true, 'Im Text: „verlegen Kabel in neuen Häusern“.'], ['Sie arbeiten immer im Büro.', false, 'Im Text: „Sie arbeiten oft auf Baustellen, manchmal auch draußen.“'], ['Mathe ist für den Beruf wichtig.', true, 'Im Text: „Wichtig sind: … gute Noten in Mathe“.'], ['Die Ausbildung dauert zwei Jahre.', false, 'Im Text: „Die Ausbildung dauert drei Jahre.“'], ['Man lernt nur in der Schule.', false, 'Im Text: „Man lernt in der Schule und im Betrieb.“'], ['Elektriker werden dringend gesucht.', true, 'Im Text: „werden in Luxemburg dringend gesucht.“']],
    info: [['Wo arbeiten Elektriker oft?', 'Auf Baustellen.', ['Im Krankenhaus.', 'In der Küche.', 'Im Büro.'], ['auf Baustellen', 'Baustelle', 'auf der Baustelle', 'Baustellen']],
      ['Wie lange dauert die Ausbildung?', 'Drei Jahre.', ['Ein Jahr.', 'Zwei Jahre.', 'Fünf Jahre.'], ['drei Jahre', '3 Jahre', '3', 'drei']],
      ['Warum muss man vorsichtig sein?', 'Bei Strom darf man keine Fehler machen.', ['Die Kunden sind streng.', 'Es regnet oft.', 'Die Kabel sind teuer.'], ['Bei Strom darf man keine Fehler machen', 'wegen des Stroms', 'wegen dem Strom', 'Strom ist gefährlich', 'weil Strom gefährlich ist', 'Strom']]] },
  { titel: 'Schülerzeitung: Mein Praktikum in der Bäckerei – von Nele', text: 'Vom 3. bis 14. März war ich in der Bäckerei Hoffmann in Ettelbrück. Die Arbeit begann jeden Tag um 5 Uhr. Am ersten Tag wurde mir die Backstube gezeigt. Meine Aufgaben waren: Teig abwiegen, Brötchen formen und Brot verkaufen. Besonders gut hat mir gefallen, dass ich eine Torte dekorieren durfte. Nicht so gut war das frühe Aufstehen. Mein Fazit: Die Arbeit ist anstrengend, aber sie macht Spaß.',
    rf: [['Das Praktikum dauerte zwei Wochen.', true, 'Im Text: „Vom 3. bis 14. März“ – das sind zwei Wochen.'], ['Die Arbeit begann um 7 Uhr.', false, 'Im Text: „Die Arbeit begann jeden Tag um 5 Uhr.“'], ['Am ersten Tag wurde Nele die Backstube gezeigt.', true, 'Im Text: „Am ersten Tag wurde mir die Backstube gezeigt.“'], ['Nele durfte eine Torte dekorieren.', true, 'Im Text: „dass ich eine Torte dekorieren durfte.“'], ['Das frühe Aufstehen fand Nele toll.', false, 'Im Text: „Nicht so gut war das frühe Aufstehen.“'], ['Nele findet die Arbeit leicht.', false, 'Im Text: „Die Arbeit ist anstrengend, aber sie macht Spaß.“']],
    info: [['Wo hat Nele ihr Praktikum gemacht?', 'In einer Bäckerei in Ettelbrück.', ['In einer Werkstatt in Mersch.', 'In einem Restaurant in Larochette.', 'In einer Gärtnerei in Diekirch.'], ['in einer Bäckerei', 'in der Bäckerei Hoffmann', 'Bäckerei', 'in der Bäckerei', 'Bäckerei Hoffmann', 'in Ettelbrück']],
      ['Was hat Nele besonders gut gefallen?', 'Sie durfte eine Torte dekorieren.', ['Sie durfte früh aufstehen.', 'Sie durfte Brot backen.', 'Sie durfte an der Kasse arbeiten.'], ['eine Torte dekorieren', 'Torte dekorieren', 'die Torte', 'dass sie eine Torte dekorieren durfte']],
      ['Was ist Neles Fazit?', 'Die Arbeit ist anstrengend, aber sie macht Spaß.', ['Die Arbeit ist langweilig.', 'Die Arbeit ist leicht.', 'Sie will nie wieder in eine Bäckerei.'], ['anstrengend, aber sie macht Spaß', 'Die Arbeit macht Spaß', 'anstrengend aber Spaß', 'Sie macht Spaß']]] },
  { titel: 'Lebenslauf – Lea Marx (ausgedacht)', text: 'Persönliche Daten: geboren am 12. Juni 2011 in Esch an der Alzette, wohnt in Mersch · Schule: 2017 bis 2023 Grundschule in Mersch, seit 2023 Lycée · Praktikum: Juli 2025, zwei Wochen im Altersheim (Essen bringen, mit alten Menschen spielen) · Sprachen: Luxemburgisch, Deutsch, Französisch, Portugiesisch · Hobbys: Volleyball, Backen · Berufsziel: Pflegehelferin',
    rf: [['Lea ist in Mersch geboren.', false, 'Im Text: „geboren … in Esch an der Alzette, wohnt in Mersch“.'], ['Lea wohnt in Mersch.', true, 'Im Text: „wohnt in Mersch“.'], ['Seit 2023 geht Lea ins Lycée.', true, 'Im Text: „seit 2023 Lycée“.'], ['Lea hat ein Praktikum im Krankenhaus gemacht.', false, 'Im Text: „zwei Wochen im Altersheim“.'], ['Lea spricht vier Sprachen.', true, 'Im Text: „Luxemburgisch, Deutsch, Französisch, Portugiesisch“ – das sind vier.'], ['Lea möchte Köchin werden.', false, 'Im Text: „Berufsziel: Pflegehelferin“.']],
    info: [['Wann ist Lea geboren?', 'Am 12. Juni 2011.', ['Am 12. Juli 2011.', 'Am 2. Juni 2012.', 'Im Jahr 2017.'], ['am 12. Juni 2011', '12. Juni 2011', '12.6.2011', '12.06.2011']],
      ['Was hat Lea im Praktikum gemacht?', 'Sie hat alten Menschen das Essen gebracht.', ['Sie hat Autos repariert.', 'Sie hat Brot verkauft.', 'Sie hat Kabel verlegt.'], ['Essen bringen', 'Essen gebracht', 'Sie hat Essen gebracht', 'mit alten Menschen gespielt', 'Essen bringen und mit alten Menschen spielen']],
      ['Welchen Beruf möchte Lea lernen?', 'Pflegehelferin.', ['Köchin.', 'Gärtnerin.', 'Verkäuferin.'], ['Pflegehelferin', 'Pflegehelfer', 'Sie möchte Pflegehelferin werden']]] },
  { titel: 'Regeln für die Schulwerkstatt', text: '1. Die Werkstatt wird nur mit einer Lehrperson betreten. · 2. Wenn du an einer Maschine arbeitest, trägst du eine Schutzbrille. · 3. An der Bohrmaschine trägt man keine Handschuhe. · 4. Lange Haare werden zusammengebunden. · 5. Wenn etwas kaputt ist, sagst du es sofort der Lehrperson. · 6. Im Notfall drückst du den roten Not-Aus-Knopf. · 7. Nach der Arbeit wird der Platz aufgeräumt.',
    rf: [['Man darf allein in die Werkstatt gehen.', false, 'Im Text: „Die Werkstatt wird nur mit einer Lehrperson betreten.“'], ['An der Maschine trägt man eine Schutzbrille.', true, 'Im Text: „Wenn du an einer Maschine arbeitest, trägst du eine Schutzbrille.“'], ['An der Bohrmaschine trägt man Handschuhe.', false, 'Im Text: „An der Bohrmaschine trägt man keine Handschuhe.“'], ['Lange Haare werden zusammengebunden.', true, 'Im Text: „Lange Haare werden zusammengebunden.“'], ['Im Notfall drückt man den roten Knopf.', true, 'Im Text: „Im Notfall drückst du den roten Not-Aus-Knopf.“'], ['Den Platz räumt der Hausmeister auf.', false, 'Im Text: „Nach der Arbeit wird der Platz aufgeräumt.“ – das machst du selbst.']],
    info: [['Mit wem darf man die Werkstatt betreten?', 'Mit einer Lehrperson.', ['Mit einem Freund.', 'Mit dem Hausmeister.', 'Allein.'], ['mit einer Lehrperson', 'Lehrperson', 'mit der Lehrperson', 'mit einem Lehrer', 'mit einer Lehrerin', 'Lehrer']],
      ['Was macht man, wenn etwas kaputt ist?', 'Man sagt es sofort der Lehrperson.', ['Man repariert es selbst.', 'Man drückt den Not-Aus-Knopf.', 'Man geht nach Hause.'], ['Man sagt es der Lehrperson', 'es der Lehrperson sagen', 'der Lehrperson sagen', 'sofort der Lehrperson sagen', 'Man sagt es sofort der Lehrperson']],
      ['Was macht man nach der Arbeit?', 'Man räumt den Platz auf.', ['Man putzt die Maschinen.', 'Man schreibt einen Bericht.', 'Man macht eine Pause.'], ['den Platz aufräumen', 'aufräumen', 'Man räumt den Platz auf', 'Der Platz wird aufgeräumt', 'Platz aufräumen']]] },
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
      html: () => lead('Anzeigen, Berufsprofile, Lebensläufe: Du musst <b>nicht jedes Wort</b> verstehen. Wichtig ist nur die Stelle, die zur Frage passt.') +
        schritte(['Lies zuerst die <b>Frage</b> oder den Satz.', 'Such im Text das <b>Schlüsselwort</b>. Das ist das wichtigste Wort der Frage: eine Zeit, ein Tag, ein Ort, eine Aufgabe.', 'Lies die Stelle im Text <b>genau</b> und vergleiche.']) +
        kasten(TEXTE[0]) +
        achtung('Nicht raten! Die Antwort steht immer im Text. Abkürzungen wie „Mo. bis Fr.“ oder „2 Wo.“ musst du übersetzen.') +
        soTest('Lies den Text. Richtig oder falsch?', '', '„Die Arbeit beginnt um 9 Uhr.“', '<b>falsch</b> – in der Anzeige steht: 8 bis 14 Uhr.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Richtig oder falsch: auf Details achten', kurz: 'Achte auf <b>Zahlen, Tage, Abkürzungen</b> und auf <b>nur / nie / kein / immer</b>.',
      html: () => lead('Falsche Sätze sehen fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders.') +
        schritte(['Such die passende Stelle im Text.', 'Vergleiche genau: <b>Zahlen, Tage, Abkürzungen</b> und kleine Wörter wie <b>nur, immer, nie, kein</b>.', 'Stimmt <b>alles</b>? → richtig. Ist ein Teil anders? → falsch.']) +
        regeln(['Text: „Mo. bis Fr.“ – Satz: „Man arbeitet auch am Samstag.“ → falsch', 'Text: „in der Schule <b>und</b> im Betrieb“ – Satz: „Man lernt <b>nur</b> in der Schule.“ → falsch']) +
        achtung('Wörter wie <b>nur, immer, nie</b> machen einen Satz oft falsch. Prüfe sie besonders genau.') +
        soTest('Lies den Text. Richtig oder falsch?', '', '„Das Praktikum dauerte zwei Wochen.“ (Text: Vom 3. bis 14. März)', '<b>richtig</b> – vom 3. bis 14. März sind zwei Wochen.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Wann?</b> → Zeit · <b>Wo?</b> → Ort · <b>Wie lange?</b> → Dauer · <b>Warum?</b> → Grund. Antworte kurz.',
      html: () => lead('Das <b>Fragewort</b> sagt dir, was du im Text suchst: <b>Wann?</b> → eine Zeit. <b>Wo?</b> → einen Ort. <b>Wie lange?</b> → eine Dauer. <b>Warum?</b> → einen Grund.') +
        schritte(['Lies das Fragewort: Was suchst du?', 'Such das Schlüsselwort im Text.', 'Schreib eine <b>kurze</b> Antwort. Ein paar Wörter reichen.']) +
        regeln(['Wann ist das Praktikum? – <b>Im Mai.</b>', 'Wie lange dauert die Ausbildung? – <b>Drei Jahre.</b>']) +
        achtung('Manchmal musst du rechnen: 8 bis 14 Uhr = <b>sechs Stunden</b>.') +
        soTest('Lies den Text. Beantworte die Fragen.', '', 'Warum muss man als Elektriker vorsichtig sein?', '<b>Bei Strom darf man keine Fehler machen.</b>'),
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

// ---------- Etappe 7: Mein Text – Bewerbung für ein Praktikum ----------
const E7 = {
  id: 'text', t: 'Mein Text: Bewerbung für ein Praktikum', sy: '✉️', farbe: '#2fd3a0', ex: 'Teil 7', punkte: 8,
  imTest: [['Schreib eine kurze Bewerbung (E-Mail) für ein Praktikum. Schreib acht ganze Sätze: Name, Alter und Schule, welches Praktikum, warum (weil), was du gut kannst, deine Erfahrung (Perfekt), was du deshalb möchtest, wann du Zeit hast.']],
  regeln: [{ t: 'So schreibst du eine Bewerbung', kurz: '',
    html: () => lead('Im Test schreibst du eine kurze E-Mail an einen Betrieb. Hier baust du deinen Text <b>einmal</b> – dann lernst du ihn, bis er sitzt. Eine ausgedachte Person ist erlaubt.') +
      textKasten('Beispiel: Malik bewirbt sich', 'Betreff: Bewerbung um ein Praktikum<br>Sehr geehrte Damen und Herren,<br>mein Name ist Malik. Ich bin 15 Jahre alt und gehe in Mersch zur Schule. Ich bewerbe mich um das Praktikum in Ihrer Werkstatt. Der Beruf interessiert mich, weil ich gern mit den Händen arbeite. Ich bin pünktlich und lerne schnell. In meiner Freizeit habe ich schon oft Fahrräder repariert. Deshalb möchte ich den Beruf in einem Praktikum kennenlernen. Ich habe vom 3. bis 14. März Zeit.<br>Mit freundlichen Grüßen<br>Malik') +
      schritte(['Lies die Frage und nimm den Satzanfang.', 'Ergänze mit deinen Wörtern. Mit Betrieben schreibst du mit <b>Sie</b>: Ihr Betrieb, Ihre Werkstatt.', 'Nach <b>weil</b>: Verb am Ende. Nach <b>Deshalb</b>: sofort das Verb. Deine Erfahrung steht im Perfekt: Ich habe … repariert.', 'Am Ende: Mit freundlichen Grüßen.']) +
      achtung('Keine Jugendsprache in der Bewerbung. Deine echte Adresse oder Telefonnummer gehört nicht in den Übungstext.') }],
  schreiben: {
    consigne: ['Schreib eine kurze Bewerbung für ein Praktikum. Schreib einen ganzen Satz.'],
    merken: ['Betreff: Bewerbung um ein Praktikum · Sehr geehrte Damen und Herren, …', 'Mein Name ist … · Ich bin … Jahre alt und … · Ich bewerbe mich um … · Der Beruf interessiert mich, weil … · Deshalb möchte ich …', 'Mit Betrieben: Sie, Ihr, Ihre. Am Ende: Mit freundlichen Grüßen.'],
    felder: [
      { id: 'name', frage: 'Wer bist du?', vor: 'Mein Name ist', beispiele: ['Sam Weber', 'Lina', 'Yusuf'], muss: 'name|hei(ß|ss)e|bin' },
      { id: 'alter', frage: 'Wie alt bist du und wo gehst du zur Schule?', vor: 'Ich bin', beispiele: ['15 Jahre alt und gehe in Junglinster zur Schule', 'vierzehn Jahre alt und besuche das Lycée in Mersch'], muss: 'bin|jahre|schule' },
      { id: 'stelle', frage: 'Für welches Praktikum bewirbst du dich?', vor: 'Ich bewerbe mich um', beispiele: ['das Praktikum in Ihrer Küche', 'ein Praktikum in Ihrer Werkstatt', 'das Praktikum in Ihrer Gärtnerei'], muss: 'bewerbe|praktikum' },
      { id: 'grund', frage: 'Warum interessiert dich der Beruf? (mit „weil“)', vor: 'Der Beruf interessiert mich, weil', beispiele: ['ich gern koche', 'ich gern mit den Händen arbeite', 'ich gern draußen bin'], muss: 'weil|da ' },
      { id: 'staerke', frage: 'Wie bist du? Was kannst du gut?', vor: 'Ich bin', beispiele: ['pünktlich und arbeite gern im Team', 'geduldig und lerne schnell', 'hilfsbereit und genau'], muss: 'bin|kann|arbeite' },
      { id: 'erfahrung', frage: 'Welche Erfahrung hast du schon? (Perfekt)', vor: 'In meiner Freizeit habe ich', beispiele: ['schon oft Fahrräder repariert', 'einen Kochkurs gemacht', 'meinem Nachbarn im Garten geholfen'], muss: 'habe|bin' },
      { id: 'folge', frage: 'Was möchtest du deshalb? (mit „Deshalb“)', vor: 'Deshalb möchte ich', beispiele: ['den Beruf in einem Praktikum kennenlernen', 'zwei Wochen in Ihrem Betrieb arbeiten'], muss: 'deshalb|daher|darum' },
      { id: 'zeit', frage: 'Wann hast du Zeit für das Praktikum?', vor: 'Ich habe', beispiele: ['vom 3. bis 14. März Zeit', 'in den Sommerferien Zeit', 'ab Mai Zeit'], muss: 'zeit|ferien|vom|ab |von' },
    ],
  },
};

export default {
  code: 'TEST-DE6', fach: 'de', nr: 6, titel: 'Arbeit, Beruf und Jugendsprache', thema: 'weil, da, deshalb, Passiv, wenn-Sätze, Anweisungen, Praktikum und Lebenslauf, Wörter erklären, Bewerbung', a1: '#2f7d5b', a2: '#6fd3a3', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6, E7],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Kappe „Praktikum“', { art: 'kopf', sy: '🔧', wert: 'cap', farbe: '#2f7d5b' }],
};
