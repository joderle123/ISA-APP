// Prüfungs-Training Deutsch · Modul 1 „Ich und die anderen“ (Inhalte: Modulheft tools/hefte/inhalt/deutsch-m1.mjs, ALLUX 7P–5P)
// 7 Etappen = 7 Teile des Tests, zusammen 60 Punkte. Stufe 0 = antippen, Stufe 1 = Kacheln oder antippen, ab Stufe 2 = selbst schreiben.
// Personen und Texte: ausgedacht.
import { esc, zufall, mischen, ganz, wahlAus, lead, achtung, trick, regeln, soTest, tabelle, textKasten, uhr } from './pruefung-hilfe.js';

const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [].concat(loesung).map(String), warum, ...x });
const K = (frage, kacheln, loesungen, warum, x = {}) => ({ typ: 'kacheln', frage, kacheln: mischen(kacheln), folge: kacheln, loesungen: [].concat(loesungen), warum, ...x });
const L = '<span class="pf-luecke">___</span>';
const lueckeSatz = (s) => esc(s).replace('___', L);
const teile = (s) => { const i = s.indexOf('___'); return { vor: s.slice(0, i).trim(), nach: s.slice(i + 3).trim() }; };
// Lückensatz zum Schreiben: Die Frage ist nur der Hinweis, der Satz steht um das Eingabefeld herum
const TL = (hinweis, satz, r, warum, x = {}) => T(hinweis, r, warum, { ...teile(satz), breit: true, ...x });
const gross = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- Etappe 1: Verben im Präsens ----------
const SUBJ = [['Ich', 'ich', 'e'], ['Du', 'du', 'st'], ['Er', 'er', 't'], ['Lina', 'sie', 't'], ['Sam', 'er', 't'], ['Wir', 'wir', 'en'], ['Ihr', 'ihr', 't'], ['Lina und Sam', 'sie (viele)', 'en']];
const VERBEN = [['wohnen', 'in Junglinster'], ['spielen', 'gern Basketball'], ['kommen', 'aus Ettelbrück'], ['hören', 'viel Musik'], ['lernen', 'Deutsch'], ['kochen', 'gern Pasta'], ['machen', 'die Hausaufgaben'],
  ['schwimmen', 'im Sommer'], ['trinken', 'einen Saft'], ['kaufen', 'ein Heft'], ['suchen', 'den Ball'], ['singen', 'im Chor'], ['gehen', 'nach Hause'], ['brauchen', 'einen Stift'], ['bauen', 'eine Hütte'], ['fragen', 'die Lehrerin']];
const SEIN = { ich: 'bin', du: 'bist', er: 'ist', sie: 'ist', wir: 'sind', ihr: 'seid', 'sie (viele)': 'sind' };
const HABEN = { ich: 'habe', du: 'hast', er: 'hat', sie: 'hat', wir: 'haben', ihr: 'habt', 'sie (viele)': 'haben' };
const SEIN_S = [['Ich', 'ich', 'neu hier'], ['Du', 'du', 'sehr nett'], ['Lina', 'sie', 'zwölf Jahre alt'], ['Sam', 'er', 'in der 7P2'], ['Wir', 'wir', 'ein gutes Team'], ['Ihr', 'ihr', 'heute sehr leise'], ['Yusuf und Ben', 'sie (viele)', 'Freunde'], ['Mein Lieblingsfach', 'er', 'Sport']];
const HABEN_S = [['Ich', 'ich', 'eine Schwester'], ['Du', 'du', 'einen Hund'], ['Yusuf', 'er', 'eine Gitarre'], ['Wir', 'wir', 'heute Sport'], ['Ihr', 'ihr', 'am Mittwoch frei'], ['Lina und Mia', 'sie (viele)', 'Hunger'], ['Lina', 'sie', 'zwei Brüder'], ['Du', 'du', 'heute Zeit']];
const AUSNAHMEN = [['Du ___ gern Comics.', 'lesen', 'liest', ['lest', 'lesst', 'lesen']], ['Sam ___ ein Buch.', 'lesen', 'liest', ['lest', 'lesen', 'lese']], ['Du ___ mit dem Bus.', 'fahren', 'fährst', ['fahrst', 'fahren', 'fährt']],
  ['Lina ___ Fahrrad.', 'fahren', 'fährt', ['fahrt', 'fahren', 'fährst']], ['Du ___ gut Deutsch.', 'sprechen', 'sprichst', ['sprechst', 'sprechen', 'spricht']], ['Yusuf ___ vier Sprachen.', 'sprechen', 'spricht', ['sprecht', 'sprechen', 'sprichst']],
  ['Du ___ gern Pizza.', 'essen', 'isst', ['esst', 'essen', 'ist']], ['Mia ___ einen Apfel.', 'essen', 'isst', ['esst', 'ist', 'essen']], ['Du ___ sehr gut.', 'tanzen', 'tanzt', ['tanzst', 'tanzen', 'tanze']],
  ['Wie ___ du?', 'heißen', 'heißt', ['heißst', 'heißen', 'heiße']], ['Ben ___ lange.', 'schlafen', 'schläft', ['schlaft', 'schlafen', 'schläfst']], ['Noah ___ einen Film.', 'sehen', 'sieht', ['seht', 'sehen', 'siehst']], ['Lina ___ mir den Ball.', 'geben', 'gibt', ['gebt', 'geben', 'gibst']]];
const GERN = [['Ich', 'spiele', 'Fußball'], ['Lina', 'zeichnet', 'Comics'], ['Wir', 'hören', 'Musik'], ['Yusuf', 'kocht', 'Pasta'], ['Sam', 'spielt', 'Basketball'], ['Ich', 'lese', 'Bücher'], ['Du', 'tanzt', 'Hip-Hop']];
const E1 = {
  id: 'praesens', t: 'Verben im Präsens', sy: '🙋', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 10,
  imTest: [['Ergänze die Verben im Präsens.'], ['Setze die richtige Form von „sein“ oder „haben“ ein.']],
  regeln: [
    { t: 'Die Endungen: e – st – t', kurz: 'ich wohn<b>e</b> · du wohn<b>st</b> · er/sie wohn<b>t</b> · wir wohn<b>en</b> · ihr wohn<b>t</b> · sie wohn<b>en</b>',
      html: () => lead('Die <b>Endung</b> vom Verb zeigt, wer etwas tut. Du nimmst den Stamm (wohn<s>en</s>) und hängst die Endung an.') +
        tabelle(['', 'wohnen', 'spielen', 'kommen'], [['ich', 'wohn<b>e</b>', 'spiel<b>e</b>', 'komm<b>e</b>'], ['du', 'wohn<b>st</b>', 'spiel<b>st</b>', 'komm<b>st</b>'], ['er / sie / Lina', 'wohn<b>t</b>', 'spiel<b>t</b>', 'komm<b>t</b>'], ['wir', 'wohn<b>en</b>', 'spiel<b>en</b>', 'komm<b>en</b>'], ['ihr', 'wohn<b>t</b>', 'spiel<b>t</b>', 'komm<b>t</b>'], ['sie (viele)', 'wohn<b>en</b>', 'spiel<b>en</b>', 'komm<b>en</b>']]) +
        trick('Lern die Endungen wie ein Lied: <b>e – st – t – en – t – en</b>.') +
        achtung('Ein Name ist wie <b>er</b> oder <b>sie</b>: Lina wohn<b>t</b>, Sam spiel<b>t</b>. Zwei Namen sind wie <b>sie (viele)</b>: Lina und Sam wohn<b>en</b>.') +
        soTest('Ergänze die Verben im Präsens.', '', 'Du ' + L + ' in Junglinster. (wohnen)', 'Du <b>wohnst</b> in Junglinster.'),
      aufgaben: ['endung', 'endung', 'endung'] },
    { t: '„sein“ und „haben“ – ganz anders', kurz: 'sein: <b>bin, bist, ist, sind, seid, sind</b> · haben: <b>habe, hast, hat, haben, habt, haben</b>',
      html: () => lead('Die zwei wichtigsten Verben haben eigene Formen. Die musst du auswendig können.') +
        tabelle(['', 'sein', 'haben'], [['ich', '<b>bin</b>', 'habe'], ['du', '<b>bist</b>', '<b>hast</b>'], ['er / sie', '<b>ist</b>', '<b>hat</b>'], ['wir', '<b>sind</b>', 'haben'], ['ihr', '<b>seid</b>', 'habt'], ['sie (viele)', '<b>sind</b>', 'haben']]) +
        regeln(['Ich <b>bin</b> dreizehn Jahre alt. · Lina <b>ist</b> neu hier.', 'Ich <b>habe</b> eine Schwester. · Yusuf <b>hat</b> eine Gitarre.']) +
        achtung('ihr <b>seid</b> (mit d) – nicht „seit“. du <b>hast</b> und er <b>hat</b> – ohne b.'),
      aufgaben: ['sein', 'haben', 'sein'] },
    { t: 'Kleine Ausnahmen bei du und er/sie', kurz: 'du <b>liest</b>, er <b>fährt</b>, sie <b>spricht</b>, du <b>isst</b> – bei du und er/sie ändert sich der Vokal.',
      html: () => lead('Ein paar Verben ändern bei <b>du</b> und <b>er/sie</b> ihren Vokal. Alle anderen Formen sind normal.') +
        tabelle(['', 'lesen', 'fahren', 'sprechen', 'essen'], [['ich', 'lese', 'fahre', 'spreche', 'esse'], ['du', '<b>liest</b>', '<b>fährst</b>', '<b>sprichst</b>', '<b>isst</b>'], ['er / sie', '<b>liest</b>', '<b>fährt</b>', '<b>spricht</b>', '<b>isst</b>'], ['wir', 'lesen', 'fahren', 'sprechen', 'essen']]) +
        regeln(['e → <b>ie</b>: lesen, sehen · e → <b>i</b>: sprechen, essen, geben · a → <b>ä</b>: fahren, schlafen', 'heißen, tanzen: du heiß<b>t</b>, du tanz<b>t</b> (kein zweites s)']),
      aufgaben: ['ausnahme', 'ausnahme'] },
    { t: '„gern“ – so sagst du, was du magst', kurz: '„gern“ steht <b>nach dem Verb</b>: Ich spiele <b>gern</b> Fußball. · Ich spiele <b>nicht gern</b> Fußball.',
      html: () => lead('Mit <b>gern</b> sagst du, was du magst. Es steht direkt <b>nach dem Verb</b>.') +
        regeln(['Ich spiele <b>gern</b> Fußball.', 'Lina zeichnet <b>gern</b> Comics.', 'Ich tanze <b>nicht gern</b>.', '<b>Am liebsten</b> koche ich Pasta. = Das mag ich am meisten.']) +
        achtung('Nicht: „Ich gern spiele …“. Das Verb kommt immer zuerst, dann <b>gern</b>.'),
      aufgaben: ['gern', 'gern'] },
  ],
  karten: {
    endung: { t: 'Verb-Endungen', gen: (b) => {
      const [S, p, end] = zufall(SUBJ), [v, rest] = zufall(VERBEN), st = v.slice(0, -2), r = st + (end === 'en' ? 'en' : end);
      const satz = S + ' ___ ' + rest + '.', warum = '<b>' + p + '</b> → Endung <b>-' + end + '</b>: ' + S + ' ' + st + '<b>' + end + '</b> ' + esc(rest) + '.';
      if (b === 0) return W(lueckeSatz(satz) + ' <small>(' + v + ')</small>', r, [st + 'e', st + 'st', st + 't', st + 'en'], warum, { consigne: ['Ergänze die Verben im Präsens.'] });
      return TL('Ergänze das Verb <b>' + v + '</b>.', satz, r, warum, { consigne: ['Ergänze die Verben im Präsens.'] });
    } },
    sein: { t: 'sein: bin, bist, ist …', gen: (b) => {
      const [S, p, rest] = zufall(SEIN_S), r = SEIN[p], satz = S + ' ___ ' + rest + '.';
      const warum = '<b>' + p + '</b> → <b>' + r + '</b>: ' + S + ' ' + r + ' ' + esc(rest) + '. (ich bin, du bist, er ist, wir sind, ihr seid, sie sind)';
      if (b === 0) return W(lueckeSatz(satz) + ' <small>(sein)</small>', r, ['bin', 'bist', 'ist', 'sind', 'seid'], warum, { consigne: ['Setze die richtige Form von „sein“ ein.'] });
      return TL('Ergänze <b>sein</b>.', satz, r, warum, { consigne: ['Setze die richtige Form von „sein“ ein.'] });
    } },
    haben: { t: 'haben: habe, hast, hat …', gen: (b) => {
      const [S, p, rest] = zufall(HABEN_S), r = HABEN[p], satz = S + ' ___ ' + rest + '.';
      const warum = '<b>' + p + '</b> → <b>' + r + '</b>: ' + S + ' ' + r + ' ' + esc(rest) + '. (ich habe, du hast, er hat, wir haben, ihr habt, sie haben)';
      if (b === 0) return W(lueckeSatz(satz) + ' <small>(haben)</small>', r, ['habe', 'hast', 'hat', 'haben', 'habt', 'habst'], warum, { consigne: ['Setze die richtige Form von „haben“ ein.'] });
      return TL('Ergänze <b>haben</b>.', satz, r, warum, { consigne: ['Setze die richtige Form von „haben“ ein.'] });
    } },
    ausnahme: { t: 'Ausnahmen: liest, fährt …', gen: (b) => {
      const [satz, v, r, f] = zufall(AUSNAHMEN), warum = v + ' ist eine Ausnahme: <b>' + satz.replace('___', r) + '</b>';
      if (b === 0) return W(lueckeSatz(satz) + ' <small>(' + v + ')</small>', r, f, warum, { consigne: ['Ergänze die Verben im Präsens.'] });
      return TL('Ergänze das Verb <b>' + v + '</b>.', satz, r, warum, { consigne: ['Ergänze die Verben im Präsens.'] });
    } },
    gern: { t: 'Wo steht „gern“?', gen: (b) => {
      const [S, v, o] = zufall(GERN), nicht = Math.random() < 0.3, g = nicht ? 'nicht gern' : 'gern', r = S + ' ' + v + ' ' + g + ' ' + o + '.';
      const warum = '<b>' + g + '</b> steht direkt nach dem Verb: ' + S + ' <b>' + v + ' ' + g + '</b> ' + o + '.';
      if (b === 0) return W('Welcher Satz ist richtig?', r, [S + ' ' + g + ' ' + v + ' ' + o + '.', gross(g) + ' ' + S.toLowerCase().replace(/^(lina|sam|yusuf)/, (x) => gross(x)) + ' ' + v + ' ' + o + '.', S + ' ' + o + ' ' + g + ' ' + v + '.'], warum);
      return K('Bau den Satz. Er beginnt mit <b>' + S + ' …</b>', [v, ...g.split(' '), o], [[v, g, o].join(' '), [v, o, g].join(' ')], warum, { consigne: ['Bilde Sätze mit „gern“.'] });
    } },
  },
  test: () => [['endung', 1], ['endung', 1], ['endung', 1], ['endung', 1], ['sein', 1], ['sein', 1], ['haben', 1], ['ausnahme', 1], ['ausnahme', 1], ['gern', 1]],
  spiel: { t: 'Verb-Blitz', sy: '⚡', was: 'Welche Form passt? Tipp schnell das richtige Verb.', karten: ['endung', 'sein', 'haben', 'ausnahme'] },
};

// ---------- Etappe 2: Fragen und Satzbau ----------
const WFRAGEN = [['___ heißt du?', 'Wie', 'Ich heiße Sam.'], ['___ wohnst du?', 'Wo', 'In Echternach.'], ['___ kommst du?', 'Woher', 'Aus Portugal.'], ['___ beginnt das Training?', 'Wann', 'Um 16 Uhr.'], ['___ kommt mit?', 'Wer', 'Lina und Yusuf.'],
  ['___ machst du am Samstag?', 'Was', 'Ich gehe schwimmen.'], ['___ alt bist du?', 'Wie', 'Ich bin dreizehn.'], ['___ ist dein Lieblingsfach?', 'Was', 'Sport.'], ['___ treffen wir uns?', 'Wo', 'Vor dem Jugendhaus.'], ['___ ist das?', 'Wer', 'Das ist meine Schwester.'],
  ['___ geht es dir?', 'Wie', 'Gut, danke!'], ['___ ist die Party?', 'Wann', 'Am Samstag.'], ['___ kommt deine Familie?', 'Woher', 'Aus Italien.']];
const WWORT = { Wer: 'Person', Was: 'Sache', Wo: 'Ort', Wann: 'Zeit', Wie: 'Art und Weise, Name, Alter', Woher: 'Herkunft' };
const SAETZE = [[['Wann', 'spielt', 'ihr', 'Fußball'], '?', 'W-Frage'], [['Wo', 'treffen', 'wir', 'uns'], '?', 'W-Frage'], [['Was', 'machst', 'du', 'am Samstag'], '?', 'W-Frage'], [['Woher', 'kommt', 'deine Familie'], '?', 'W-Frage'],
  [['Wie', 'heißt', 'deine Schwester'], '?', 'W-Frage'], [['Kommst', 'du', 'mit'], '?', 'Ja-/Nein-Frage'], [['Spielst', 'du', 'gern', 'Schach'], '?', 'Ja-/Nein-Frage'], [['Hat', 'Lina', 'einen Hund'], '?', 'Ja-/Nein-Frage'],
  [['Heute', 'spielt', 'Sam', 'Basketball'], '.', 'Aussage', ['Sam spielt heute Basketball']], [['Am Montag', 'schreiben', 'wir', 'einen Test'], '.', 'Aussage', ['Wir schreiben am Montag einen Test']], [['In der Pause', 'esse', 'ich', 'einen Apfel'], '.', 'Aussage', ['Ich esse in der Pause einen Apfel']]];
const JANEIN = [['Du kommst mit.', 'Kommst du mit?'], ['Du spielst gern Schach.', 'Spielst du gern Schach?'], ['Lina hat einen Hund.', 'Hat Lina einen Hund?'], ['Ihr wohnt in Junglinster.', 'Wohnt ihr in Junglinster?'],
  ['Sam ist neu hier.', 'Ist Sam neu hier?'], ['Du kannst schwimmen.', 'Kannst du schwimmen?'], ['Ihr habt heute Sport.', 'Habt ihr heute Sport?'], ['Du sprichst Französisch.', 'Sprichst du Französisch?']];
const ANTWORT = [['Woher kommst du?', 'Aus Portugal.', ['Um acht Uhr.', 'In Junglinster.', 'Mit dem Bus.']], ['Wann beginnt die Schule?', 'Um acht Uhr.', ['Aus Portugal.', 'Im Klassenzimmer.', 'Gut, danke.']], ['Wo wohnst du?', 'In Larochette.', ['Am Montag.', 'Dreizehn.', 'Gern.']],
  ['Wie geht es dir?', 'Gut, danke!', ['Am Samstag.', 'In Echternach.', 'Lina.']], ['Wer kommt mit?', 'Lina und Ben.', ['Um drei Uhr.', 'Ins Kino.', 'Ja, gern.']], ['Was machst du gern?', 'Ich zeichne gern.', ['Ich bin zwölf.', 'Ich wohne in Junglinster.', 'Um vier Uhr.']],
  ['Kommst du mit?', 'Ja, gern!', ['Um sieben.', 'Im Jugendhaus.', 'Lina.']], ['Wie alt bist du?', 'Ich bin dreizehn.', ['Ich heiße Sam.', 'In Echternach.', 'Gern.']], ['Was ist dein Lieblingsfach?', 'Kunst.', ['Am Dienstag.', 'Frau Sommer.', 'Ja.']]];
const E2 = {
  id: 'fragen', t: 'Fragen und Satzbau', sy: '❓', farbe: '#ffd166', ex: 'Teil 2', punkte: 8,
  imTest: [['Ergänze das Fragewort.'], ['Bilde Sätze und Fragen. Achte auf die Stellung des Verbs.'], ['Welche Antwort passt?']],
  regeln: [
    { t: 'W-Fragen: wer, was, wo, wann, wie, woher', kurz: '<b>Wer</b> = Person · <b>Was</b> = Sache · <b>Wo</b> = Ort · <b>Wann</b> = Zeit · <b>Wie</b> = Art, Name, Alter · <b>Woher</b> = Herkunft',
      html: () => lead('Das Fragewort sagt, was du wissen willst. Die Antwort zeigt dir, welches Fragewort passt.') +
        tabelle(['Fragewort', 'fragt nach', 'Beispiel'], [['Wer?', 'Person', 'Wer kommt mit? – Lina.'], ['Was?', 'Sache', 'Was machst du? – Ich lese.'], ['Wo?', 'Ort', 'Wo wohnst du? – In Junglinster.'], ['Wann?', 'Zeit', 'Wann beginnt das Training? – Um 16 Uhr.'], ['Wie?', 'Art, Name, Alter', 'Wie heißt du? – Sam.'], ['Woher?', 'Herkunft', 'Woher kommst du? – Aus Portugal.']]) +
        trick('Schau zuerst auf die Antwort: ein Ort → <b>Wo</b>, eine Uhrzeit → <b>Wann</b>, ein Land → <b>Woher</b>.') +
        soTest('Ergänze das Fragewort.', '', L + ' wohnst du? – In Echternach.', '<b>Wo</b> wohnst du?'),
      aufgaben: ['wfrage', 'wfrage', 'antwort'] },
    { t: 'Das Verb steht an Position 2', kurz: 'In W-Fragen und Aussagen steht das Verb an <b>Position 2</b>: Wann <b>spielt</b> ihr? · Heute <b>spielt</b> Sam.',
      html: () => lead('Im deutschen Satz hat das Verb einen festen Platz: <b>Position 2</b>. Davor steht genau <b>ein</b> Satzteil.') +
        tabelle(['Position 1', 'Position 2', 'Rest'], [['Wann', '<b>spielt</b>', 'ihr Fußball?'], ['Wo', '<b>wohnst</b>', 'du?'], ['Ich', '<b>spiele</b>', 'heute Basketball.'], ['Heute', '<b>spiele</b>', 'ich Basketball.']]) +
        achtung('Steht die Zeit vorn, kommt danach sofort das Verb: Heute <b>spiele ich</b> … (nicht: Heute ich spiele).'),
      aufgaben: ['satzbau', 'satzbau'] },
    { t: 'Ja-/Nein-Fragen: das Verb vorn', kurz: 'Ohne Fragewort steht das Verb <b>vorn</b>: <b>Kommst</b> du mit? – Ja. / Nein.',
      html: () => lead('Willst du nur „Ja“ oder „Nein“ hören, beginnt die Frage mit dem <b>Verb</b>.') +
        tabelle(['Aussage', 'Ja-/Nein-Frage'], [['Du kommst mit.', '<b>Kommst</b> du mit?'], ['Lina hat einen Hund.', '<b>Hat</b> Lina einen Hund?'], ['Ihr habt heute Sport.', '<b>Habt</b> ihr heute Sport?']]) +
        achtung('Jede Frage endet mit <b>?</b>'),
      aufgaben: ['janein', 'satzbau'] },
  ],
  karten: {
    wfrage: { t: 'Fragewörter', gen: (b) => {
      const [f, r, a] = zufall(WFRAGEN), warum = 'Die Antwort „' + esc(a) + '“ nennt: ' + WWORT[r] + ' → <b>' + r + '</b>.';
      if (b === 0) return W(lueckeSatz(f) + ' – ' + esc(a), r, Object.keys(WWORT), warum, { consigne: ['Ergänze das Fragewort.'] });
      return TL('Ergänze das Fragewort. Die Antwort: <b>' + esc(a) + '</b>', f, r, warum, { consigne: ['Ergänze das Fragewort.'] });
    } },
    satzbau: { t: 'Satzbau: Verb auf Position 2', gen: (b) => {
      const [k, z, art, alt] = zufall(SAETZE), r = k.join(' ') + z;
      const warum = art === 'Ja-/Nein-Frage' ? 'Ja-/Nein-Frage: das Verb steht vorn → <b>' + r + '</b>' : art === 'W-Frage' ? 'W-Frage: Fragewort, dann sofort das Verb → <b>' + r + '</b>' : 'Aussage: das Verb steht an Position 2 → <b>' + r + '</b>';
      if (b === 0) {
        const v = k[0].toLowerCase(), rest = k.slice(2);
        const falsch = art === 'Ja-/Nein-Frage' ? [[k[1], ...rest, v].join(' ') + z, [k[1], rest[0], v, ...rest.slice(1)].join(' ') + z] : [[k[0], k[2], k[1], ...k.slice(3)].join(' ') + z, [k[0], ...k.slice(2), k[1]].join(' ') + z];
        return W('Welcher Satz ist richtig?', r, falsch.map((x) => gross(x)), warum);
      }
      return K('Bau ' + (art === 'Aussage' ? 'den Satz' : 'die Frage') + '. Am Ende steht <b>' + z + '</b>', k, [k.join(' ')].concat(alt || []), warum, { consigne: ['Bilde Sätze und Fragen. Achte auf die Stellung des Verbs.'] });
    } },
    janein: { t: 'Ja-/Nein-Fragen', gen: (b) => {
      const [a, f] = zufall(JANEIN), w = a.replace('.', '').split(' '), warum = 'Das Verb kommt nach vorn: <b>' + f + '</b>';
      const frage = 'Mach eine Ja-/Nein-Frage: <b>' + esc(a) + '</b>';
      const lc = (x) => x.toLowerCase().replace(/^(lina|sam)/, (y) => gross(y));
      if (b === 0) return W(frage, f, [[w[0], ...w.slice(2), w[1]].join(' ') + '?', [gross(w[1]), ...w.slice(2), lc(w[0])].join(' ') + '?'], warum);
      return T(frage, f, warum, { breit: true, consigne: ['Bilde Ja-/Nein-Fragen.'] });
    } },
    antwort: { t: 'Welche Antwort passt?', gen: () => { const [f, r, falsch] = zufall(ANTWORT); return W('<b>' + esc(f) + '</b> – Welche Antwort passt?', r, falsch, 'Die Frage „' + esc(f) + '“ will wissen: ' + (WWORT[f.split(' ')[0]] || 'Ja oder Nein') + ' → <b>' + esc(r) + '</b>', { consigne: ['Welche Antwort passt?'] }); } },
  },
  test: () => [['wfrage', 1], ['wfrage', 1], ['satzbau', 2], ['satzbau', 1], ['janein', 1], ['antwort', 1], ['antwort', 1]],
  spiel: { t: 'Fragewort-Blitz', sy: '❓', was: 'Wer, was, wo, wann? Tipp schnell das passende Fragewort oder die passende Antwort.', karten: ['wfrage', 'antwort'] },
};

// ---------- Etappe 3: nicht und kein ----------
const NK = [['Ich habe ___ Zeit.', 'keine', 'die Zeit'], ['Das ist ___ Problem.', 'kein', 'das Problem'], ['Ich bin ___ müde.', 'nicht', 'müde = Adjektiv'], ['Lina hat ___ Handy.', 'kein', 'das Handy'], ['Wir haben heute ___ Schule.', 'keine', 'die Schule'],
  ['Sam kommt heute ___.', 'nicht', 'kommen = Verb'], ['Ich habe ___ Hunger.', 'keinen', 'der Hunger'], ['Das ist ___ schwer.', 'nicht', 'schwer = Adjektiv'], ['Er hat ___ Bruder.', 'keinen', 'der Bruder'], ['Ich tanze ___ gern.', 'nicht', 'tanzen = Verb'],
  ['Das ist ___ gute Idee.', 'keine', 'die Idee'], ['Yusuf hat ___ Hausaufgaben.', 'keine', 'die Hausaufgaben (viele)'], ['Der Film ist ___ lustig.', 'nicht', 'lustig = Adjektiv'], ['Ich habe ___ Hund.', 'keinen', 'der Hund']];
const VERNEIN = [['Ich bin müde.', 'Ich bin nicht müde.'], ['Lina tanzt gern.', 'Lina tanzt nicht gern.'], ['Sam kommt.', 'Sam kommt nicht.'], ['Das ist schwer.', 'Das ist nicht schwer.'], ['Ich habe Zeit.', 'Ich habe keine Zeit.'],
  ['Das ist ein Problem.', 'Das ist kein Problem.'], ['Er hat einen Hund.', 'Er hat keinen Hund.'], ['Ich kann gut singen.', 'Ich kann nicht gut singen.'], ['Yusuf wohnt in Junglinster.', 'Yusuf wohnt nicht in Junglinster.'], ['Wir haben heute Sport.', 'Wir haben heute keinen Sport.'], ['Lina hat eine Schwester.', 'Lina hat keine Schwester.']];
const GEFUEHL = [['Mein Bauch tut weh.', 'krank'], ['Ich schlafe gleich ein.', 'müde'], ['Mein Fahrrad ist weg! Das ist so unfair!', 'wütend'], ['Morgen ist der Test. Mein Herz klopft.', 'nervös'], ['Heute ist mein Geburtstag!', 'fröhlich'], ['Meine beste Freundin zieht weg.', 'traurig']];
const E3 = {
  id: 'nicht', t: 'nicht und kein', sy: '🚫', farbe: '#ff8a8a', ex: 'Teil 3', punkte: 8,
  imTest: [['Ergänze: nicht oder kein?'], ['Verneine die Sätze.']],
  regeln: [
    { t: '„nicht“ – für Verben und Adjektive', kurz: '<b>nicht</b> verneint ein Verb oder ein Adjektiv: Ich komme <b>nicht</b>. · Ich bin <b>nicht</b> müde.',
      html: () => lead('Mit <b>nicht</b> sagst du das Gegenteil. Es steht meistens <b>hinter</b> dem Verb oder vor dem Adjektiv.') +
        tabelle(['Satz', 'verneint'], [['Ich komme.', 'Ich komme <b>nicht</b>.'], ['Ich bin müde.', 'Ich bin <b>nicht</b> müde.'], ['Ich tanze gern.', 'Ich tanze <b>nicht</b> gern.'], ['Ich kann gut singen.', 'Ich kann <b>nicht</b> gut singen.']]),
      aufgaben: ['nichtKein', 'verneinen'] },
    { t: '„kein“ – für Nomen', kurz: '<b>kein</b> verneint ein Nomen: ein → <b>kein</b>, eine → <b>keine</b>, einen → <b>keinen</b>. Ohne Artikel auch: Ich habe <b>keine</b> Zeit.',
      html: () => lead('Vor einem <b>Nomen</b> (mit ein/eine oder ohne Artikel) sagst du <b>kein</b>. Es hat die Endung wie <b>ein</b>.') +
        tabelle(['', 'mit ein', 'verneint'], [['der Ball', 'ein Ball · ich habe einen Ball', '<b>kein</b> Ball · ich habe <b>keinen</b> Ball'], ['die Idee', 'eine Idee', '<b>keine</b> Idee'], ['das Handy', 'ein Handy', '<b>kein</b> Handy'], ['viele', 'Hausaufgaben', '<b>keine</b> Hausaufgaben']]) +
        trick('Frag dich: Steht danach ein <b>Nomen</b> (groß geschrieben)? → kein. Sonst → nicht.') +
        soTest('Ergänze: nicht oder kein?', '', 'Ich habe ' + L + ' Zeit.', 'Ich habe <b>keine</b> Zeit.'),
      aufgaben: ['nichtKein', 'nichtKein', 'verneinen'] },
    { t: 'Wie geht es dir?', kurz: 'Gefühle: <b>fröhlich, müde, krank, wütend, nervös, traurig</b>. – Gute Besserung! · Was ist los?',
      html: () => lead('So fragst du nach und so sagst du, wie es dir geht:') +
        regeln(['Wie geht es dir? / Wie geht’s? – <b>Gut</b>, danke! · Es geht. · <b>Nicht so gut.</b>', 'Ich bin <b>müde</b> / <b>krank</b> / <b>wütend</b> / <b>nervös</b> / <b>traurig</b> / <b>fröhlich</b>.', 'Was ist los? · Gute Besserung! · Du schaffst das!']),
      aufgaben: ['gefuehl', 'gefuehl'] },
  ],
  karten: {
    nichtKein: { t: 'nicht oder kein?', gen: (b) => {
      const [s, r, wort] = zufall(NK), warum = (r === 'nicht' ? 'Kein Nomen: ' + esc(wort) + ' → <b>nicht</b>.' : 'Nomen: ' + esc(wort) + ' → <b>' + r + '</b>.') + ' ' + esc(s.replace('___', r));
      if (b < 2) return W(lueckeSatz(s), r, ['nicht', 'kein', 'keine', 'keinen'], warum, { optionen: ['nicht', 'kein', 'keine', 'keinen'], consigne: ['Ergänze: nicht oder kein?'] });
      return TL('Ergänze: <b>nicht</b> oder <b>kein</b>?', s, r, warum, { consigne: ['Ergänze: nicht oder kein?'] });
    } },
    verneinen: { t: 'Sätze verneinen', gen: (b) => {
      const [a, r] = zufall(VERNEIN), w = r.replace('.', '').split(' '), warum = '<b>' + esc(r) + '</b>' + (/kein/.test(r) ? ' – vor einem Nomen steht kein.' : ' – nicht steht hinter dem Verb.');
      if (b === 0) { const neg = w.find((x) => /^(nicht|kein)/.test(x)), ohne = w.filter((x) => x !== neg); return W('Verneine: <b>' + esc(a) + '</b>', r, [[ohne[0], neg, ...ohne.slice(1)].join(' ') + '.', [...ohne, neg].join(' ') + '.', gross(neg) + ' ' + ohne[0].toLowerCase().replace(/^(lina|sam|yusuf)/, (x) => gross(x)) + ' ' + ohne.slice(1).join(' ') + '.'].filter((x) => x !== r), warum); }
      if (b === 1) return K('Verneine: <b>' + esc(a) + '</b><br><small>Bau den Satz.</small>', w, [w.join(' ')], warum, { consigne: ['Verneine die Sätze.'] });
      return T('Verneine: <b>' + esc(a) + '</b>', r, warum, { breit: true, consigne: ['Verneine die Sätze.'] });
    } },
    gefuehl: { t: 'Gefühle', gen: () => { const [s, r] = zufall(GEFUEHL); return W('„' + esc(s) + '“ – Wie geht es der Person? Sie ist …', r, GEFUEHL.map((g) => g[1]), '„' + esc(s) + '“ → Die Person ist <b>' + r + '</b>.'); } },
  },
  test: () => [['nichtKein', 1], ['nichtKein', 1], ['nichtKein', 1], ['verneinen', 2], ['verneinen', 2], ['gefuehl', 1]],
};

// ---------- Etappe 4: können, wollen, müssen ----------
const MODAL = { können: { ich: 'kann', du: 'kannst', er: 'kann', sie: 'kann', wir: 'können', ihr: 'könnt', 'sie (viele)': 'können' }, wollen: { ich: 'will', du: 'willst', er: 'will', sie: 'will', wir: 'wollen', ihr: 'wollt', 'sie (viele)': 'wollen' }, müssen: { ich: 'muss', du: 'musst', er: 'muss', sie: 'muss', wir: 'müssen', ihr: 'müsst', 'sie (viele)': 'müssen' } };
const MS = [['Du', 'du', 'können', ['gut', 'schwimmen']], ['Ich', 'ich', 'müssen', ['heute', 'lernen']], ['Lina', 'sie', 'wollen', ['Comics', 'zeichnen']], ['Wir', 'wir', 'müssen', ['früh', 'aufstehen']], ['Ihr', 'ihr', 'können', ['morgen', 'mitkommen']],
  ['Sam und Ben', 'sie (viele)', 'wollen', ['Basketball', 'spielen']], ['Er', 'er', 'können', ['gut', 'kochen']], ['Du', 'du', 'müssen', ['den Bus', 'nehmen']], ['Ihr', 'ihr', 'wollen', ['ins Kino', 'gehen']], ['Ich', 'ich', 'können', ['gut', 'backen']], ['Yusuf', 'er', 'wollen', ['Gitarre', 'spielen']]];
const BEDEUT = [['Morgen ist der Test. Ich ___ heute lernen.', 'muss', 'Pflicht'], ['Ich ___ gut schwimmen. Ich habe es im Sommer gelernt.', 'kann', 'Fähigkeit'], ['Ich ___ am Samstag ins Kino gehen. Kommst du mit?', 'will', 'Wunsch, Plan'],
  ['Der Bus fährt um 7 Uhr. Wir ___ früh aufstehen.', 'müssen', 'Pflicht'], ['Lina ___ vier Sprachen sprechen.', 'kann', 'Fähigkeit'], ['Sam ___ Basketball-Profi werden. Das ist sein Traum.', 'will', 'Wunsch'], ['In der Bibliothek ___ man leise sein.', 'muss', 'Regel'], ['Ich habe einen Plan: Ich ___ eine Band gründen.', 'will', 'Plan']];
const E4 = {
  id: 'modal', t: 'können, wollen, müssen', sy: '💪', farbe: '#7dffb0', ex: 'Teil 4', punkte: 8,
  imTest: [['Ergänze die Modalverben.'], ['Bilde Sätze mit Modalverb.']],
  regeln: [
    { t: 'Die Formen', kurz: 'ich <b>kann</b> · du <b>kannst</b> · er <b>kann</b> · wir <b>können</b> · ihr <b>könnt</b> – genauso will/willst, muss/musst',
      html: () => lead('Die Modalverben haben bei <b>ich</b> und <b>er/sie</b> <b>keine</b> Endung.') +
        tabelle(['', 'können', 'wollen', 'müssen'], [['ich', '<b>kann</b>', '<b>will</b>', '<b>muss</b>'], ['du', 'kann<b>st</b>', 'will<b>st</b>', 'muss<b>t</b>'], ['er / sie', '<b>kann</b>', '<b>will</b>', '<b>muss</b>'], ['wir', 'können', 'wollen', 'müssen'], ['ihr', 'könnt', 'wollt', 'müsst'], ['sie (viele)', 'können', 'wollen', 'müssen']]) +
        achtung('er <b>kann</b> – nicht „er kannt“. ich <b>muss</b> – nicht „ich musse“.'),
      aufgaben: ['modalForm', 'modalForm'] },
    { t: 'Die Satzklammer', kurz: 'Modalverb auf <b>Position 2</b>, das zweite Verb <b>am Ende</b> (Infinitiv): Ich <b>kann</b> gut <b>backen</b>.',
      html: () => lead('Mit einem Modalverb hat der Satz <b>zwei</b> Verben. Sie bilden eine Klammer um den Rest.') +
        tabelle(['Position 1', 'Modalverb (2)', '…', 'Verb am Ende'], [['Ich', '<b>kann</b>', 'gut', '<b>backen</b>.'], ['Amira', '<b>will</b>', 'am Kuchenstand', '<b>helfen</b>.'], ['Wir', '<b>müssen</b>', 'zu Frau Sommer', '<b>gehen</b>.']]) +
        achtung('Das Verb am Ende hat <b>keine</b> Endung: Ich kann gut back<b>en</b> (nicht: backe).') +
        soTest('Bilde Sätze mit Modalverb.', '', 'ich · können · gut · schwimmen', 'Ich <b>kann</b> gut <b>schwimmen</b>.'),
      aufgaben: ['klammer', 'klammer'] },
    { t: 'Was bedeuten sie?', kurz: '<b>können</b> = Fähigkeit · <b>wollen</b> = Wunsch, Plan · <b>müssen</b> = Pflicht, Regel',
      html: () => lead('Jedes Modalverb hat seine eigene Bedeutung:') +
        regeln(['<b>können</b> = Ich weiß, wie es geht: Ich kann schwimmen.', '<b>wollen</b> = Ich möchte das, es ist mein Plan: Ich will helfen.', '<b>müssen</b> = Es ist Pflicht oder eine Regel: Ich muss lernen.']) +
        trick('Frag dich: Geht es? (können) · Will ich es? (wollen) · Muss es sein? (müssen)'),
      aufgaben: ['bedeutung', 'bedeutung'] },
  ],
  karten: {
    modalForm: { t: 'Formen der Modalverben', gen: (b) => {
      const [S, p, v, rest] = zufall(MS), r = MODAL[v][p], satz = S + ' ___ ' + rest.join(' ') + '.';
      const warum = '<b>' + p + '</b> + ' + v + ' → <b>' + r + '</b>: ' + S + ' ' + r + ' ' + esc(rest.join(' ')) + '.';
      if (b === 0) return W(lueckeSatz(satz) + ' <small>(' + v + ')</small>', r, [...new Set(Object.values(MODAL[v]))].concat(r === 'kann' ? ['kannt'] : r === 'muss' ? ['musse'] : r === 'will' ? ['willt'] : []), warum, { consigne: ['Ergänze die Modalverben.'] });
      return TL('Ergänze <b>' + v + '</b>.', satz, r, warum, { consigne: ['Ergänze die Modalverben.'] });
    } },
    klammer: { t: 'Satzklammer', gen: (b) => {
      const [S, p, v, rest] = zufall(MS), m = MODAL[v][p], k = [S, m, ...rest], r = k.join(' ') + '.';
      const warum = 'Modalverb auf Position 2, Infinitiv am Ende: <b>' + S + ' ' + m + '</b> ' + esc(rest[0]) + ' <b>' + esc(rest[1]) + '</b>.';
      if (b === 0) return W('Welcher Satz ist richtig?', r, [[S, m, rest[1], rest[0]].join(' ') + '.', [S, rest[1], m, rest[0]].join(' ') + '.', [S, m, rest[0], rest[1].replace(/en$/, 'e')].join(' ') + '.'].filter((x) => x !== r), warum);
      return K('Bau den Satz: <b>' + S + ' · ' + v + ' · ' + esc(rest.join(' · ')) + '</b>', k, [k.join(' ')], warum, { consigne: ['Bilde Sätze mit Modalverb.'] });
    } },
    bedeutung: { t: 'kann, will oder muss?', gen: () => {
      const [s, r, was] = zufall(BEDEUT), pl = /en$/.test(r), opt = pl ? ['können', 'wollen', 'müssen'] : ['kann', 'will', 'muss'];
      return W(lueckeSatz(s), r, opt, 'Hier geht es um ' + was + ' → <b>' + r + '</b>.', { optionen: opt, consigne: ['Ergänze die Modalverben.'] });
    } },
  },
  test: () => [['modalForm', 1], ['modalForm', 1], ['modalForm', 1], ['klammer', 2], ['klammer', 1], ['bedeutung', 1], ['bedeutung', 1]],
};

// ---------- Etappe 5: Uhrzeit und Wege ----------
const ZW = ['zwölf', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'];
const hw = (h) => ZW[((h % 12) + 12) % 12 || 12];
const alltag = (h, m) => (m === 0 ? (h % 12 === 1 ? 'ein Uhr' : hw(h) + ' Uhr') : m === 15 ? 'Viertel nach ' + hw(h) : m === 30 ? 'halb ' + hw(h + 1) : 'Viertel vor ' + hw(h + 1));
const ZEITSATZ = [['Um sieben Uhr', 'stehe', 'ich', 'auf'], ['Um acht Uhr', 'beginnt', 'die Schule'], ['Am Nachmittag', 'spiele', 'ich', 'Fußball'], ['Um halb eins', 'essen', 'wir', 'in der Kantine'], ['Am Abend', 'mache', 'ich', 'die Hausaufgaben'], ['Am Samstag', 'schlafe', 'ich', 'lange']];
const RAUM = [['die Kantine', 'der Kantine', 'von der Kantine'], ['die Bibliothek', 'der Bibliothek', 'von der Bibliothek'], ['das Sekretariat', 'dem Sekretariat', 'vom Sekretariat'], ['die Turnhalle', 'der Turnhalle', 'von der Turnhalle'],
  ['der Musiksaal', 'dem Musiksaal', 'vom Musiksaal'], ['der Computerraum', 'dem Computerraum', 'vom Computerraum'], ['die Werkstatt', 'der Werkstatt', 'von der Werkstatt'], ['das Lehrerzimmer', 'dem Lehrerzimmer', 'vom Lehrerzimmer']];
const ZURZUM = [['Turnhalle', 'zur', 'die'], ['Sekretariat', 'zum', 'das'], ['Kantine', 'zur', 'die'], ['Musiksaal', 'zum', 'der'], ['Bibliothek', 'zur', 'die'], ['Lehrerzimmer', 'zum', 'das'], ['Bushaltestelle', 'zur', 'die'], ['Bahnhof', 'zum', 'der']];
function plan(oben, unten) {
  const box = (r, i, y) => { const n = r[0].replace(/^(die|der|das) /, ''); return '<rect x="' + (10 + i * 150) + '" y="' + y + '" width="140" height="64" rx="8" fill="#eef4ff" stroke="#3a6fd8" stroke-width="2"/><text x="' + (80 + i * 150) + '" y="' + (y + 38) + '" font-size="' + (n.length > 12 ? 14 : 16) + '" font-weight="800" text-anchor="middle" fill="#1d2233">' + esc(n) + '</text>'; };
  return '<svg viewBox="0 0 460 190" class="pt-svg" role="img" aria-label="Plan"><rect x="0" y="0" width="460" height="190" rx="12" fill="#fff"/>' + oben.map((r, i) => box(r, i, 10)).join('') +
    '<rect x="10" y="80" width="440" height="30" fill="#f7f3e8"/><text x="230" y="100" font-size="13" text-anchor="middle" fill="#8a90a2">Flur</text>' + unten.map((r, i) => box(r, i, 116)).join('') + '</svg>';
}
const E5 = {
  id: 'zeit', t: 'Uhrzeit und Wege', sy: '🕗', farbe: '#b48cff', ex: 'Teil 5', punkte: 8,
  imTest: [['Wie spät ist es? Schreib die Uhrzeit.'], ['Schau auf den Plan. Ergänze.']],
  regeln: [
    { t: 'Die Uhrzeit im Alltag', kurz: '7:15 = <b>Viertel nach sieben</b> · 7:30 = <b>halb acht</b> (!) · 7:45 = <b>Viertel vor acht</b>',
      html: () => lead('Im Radio und im Bus sagt man die Zeit <b>offiziell</b>. Im Alltag sagst du es kürzer:') +
        tabelle(['Uhr', 'offiziell', 'im Alltag'], [['7:00', 'sieben Uhr', 'sieben (Uhr)'], ['7:15', 'sieben Uhr fünfzehn', 'Viertel nach sieben'], ['7:30', 'sieben Uhr dreißig', '<b>halb acht</b>'], ['7:45', 'sieben Uhr fünfundvierzig', 'Viertel vor acht']]) +
        achtung('<b>halb acht = 7:30</b> – „halb“ sagst du <b>vor</b> der nächsten Stunde. Auf Französisch: sept heures et demie.') +
        '<div class="pt-reihe">' + uhr(7, 30, 120) + '</div>',
      aufgaben: ['uhrzeit', 'halb'] },
    { t: 'Die Zeit am Satzanfang', kurz: 'Steht die Zeit vorn, kommt danach sofort das Verb: <b>Um sieben Uhr stehe ich auf.</b>',
      html: () => lead('Du kannst den Satz mit der Zeit beginnen. Das Verb bleibt auf <b>Position 2</b>.') +
        tabelle(['Position 1', 'Position 2', 'Rest'], [['Ich', '<b>stehe</b>', 'um sieben Uhr auf.'], ['Um sieben Uhr', '<b>stehe</b>', 'ich auf.']]) +
        regeln(['Wie spät ist es? – Es ist halb elf.', 'Wann …? – <b>Um</b> halb elf.', 'auf|stehen: Ich <b>stehe</b> um sieben Uhr <b>auf</b>. Der kleine Teil steht am Ende.']),
      aufgaben: ['zeitSatz', 'zeitSatz'] },
    { t: 'Wege und Orte in der Schule', kurz: '<b>neben</b> der Kantine · <b>zwischen</b> A und B · <b>gegenüber</b> vom Musiksaal · Wie komme ich <b>zur</b> Turnhalle / <b>zum</b> Sekretariat?',
      html: () => lead('So sagst du, wo etwas ist – lern die Ausdrücke wie Bausteine:') +
        plan([RAUM[0], RAUM[1], RAUM[2]], [RAUM[4], RAUM[5], RAUM[3]]) +
        regeln(['Die Bibliothek ist <b>neben</b> der Kantine.', 'Die Bibliothek ist <b>zwischen</b> der Kantine und dem Sekretariat.', 'Der Computerraum ist <b>gegenüber</b> von der Bibliothek.', 'geradeaus ↑ · links ← · rechts →', 'Wie komme ich <b>zur</b> Turnhalle? (die → zur) · <b>zum</b> Sekretariat? (das/der → zum)']),
      aufgaben: ['weg', 'zurzum'] },
  ],
  karten: {
    uhrzeit: { t: 'Uhrzeit im Alltag', gen: (b) => {
      const h = ganz(1, 11), m = zufall([0, 15, 30, 45]), r = alltag(h, m), bild = uhr(h, m, 160);
      const warum = h + ':' + String(m).padStart(2, '0') + ' = <b>' + r + '</b>' + (m === 30 ? ' – halb sagst du vor der nächsten Stunde.' : '.');
      if (b < 2) return W('Wie spät ist es? Sag es wie im Alltag.', r, [alltag(h, 0), alltag(h, 15), alltag(h, 30), alltag(h, 45), alltag(h - 1, 30), alltag(h + 1, 15), 'halb ' + hw(h)], warum, { bild });
      return T('Wie spät ist es? Schreib es wie im Alltag.', [r, 'Es ist ' + r], warum, { bild, breit: true, consigne: ['Wie spät ist es? Schreib die Uhrzeit.'] });
    } },
    halb: { t: '„halb“ richtig verstehen', gen: (b) => {
      const h = ganz(1, 11), m = zufall([30, 30, 15, 45]), w = alltag(h, m), r = h + ':' + m;
      const warum = '<b>' + w + '</b> = ' + r + (m === 30 ? ' – eine halbe Stunde <b>vor</b> ' + hw(h + 1) + '.' : '.');
      if (b < 2) return W('Es ist <b>' + w + '</b>. Welche Uhrzeit ist das?', r, [(h + 1) + ':' + m, h + ':' + (m === 30 ? 50 : 30), (h + 1) + ':30', (h - 1 || 12) + ':30'].filter((x) => x !== r), warum);
      return T('Es ist <b>' + w + '</b>. Schreib die Uhrzeit mit Ziffern.', [r, String(h).padStart(2, '0') + ':' + m, h + '.' + m, h + ':' + m + ' Uhr', h + 'h' + m], warum, { nach: 'Uhr', consigne: ['Schreib die Uhrzeit mit Ziffern.'] });
    } },
    zeitSatz: { t: 'Zeit am Satzanfang', gen: (b) => {
      const k = zufall(ZEITSATZ), r = k.join(' ') + '.', warum = 'Zeit vorn, dann sofort das Verb: <b>' + esc(k[0]) + ' ' + k[1] + '</b> ' + esc(k.slice(2).join(' ')) + '.';
      if (b === 0) return W('Welcher Satz ist richtig?', r, [[k[0], ...k.slice(2), k[1]].join(' ') + '.', [k[0], k[2], k[1], ...k.slice(3)].join(' ') + '.'], warum);
      return K('Bau den Satz. Beginne mit der Zeit: <b>' + esc(k[0]) + ' …</b>', k, [k.join(' ')], warum, { consigne: ['Beginne den Satz mit der Zeit.'] });
    } },
    weg: { t: 'neben, zwischen, gegenüber', gen: (b) => {
      const R = mischen(RAUM), oben = R.slice(0, 3), unten = R.slice(3, 6), art = zufall(['neben', 'zwischen', 'gegenüber']);
      let s, r;
      if (art === 'zwischen') { s = gross(oben[1][0]) + ' ist ___ ' + oben[0][1] + ' und ' + oben[2][1] + '.'; r = 'zwischen'; }
      else if (art === 'neben') { const i = zufall([0, 2]); s = gross(oben[i][0]) + ' ist ___ ' + oben[1][1] + '.'; r = 'neben'; }
      else { const i = ganz(0, 2); s = gross(unten[i][0]) + ' ist ___ ' + oben[i][2] + '.'; r = 'gegenüber'; }
      const warum = 'Schau auf den Plan: <b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W('Schau auf den Plan. ' + lueckeSatz(s), r, ['neben', 'zwischen', 'gegenüber'], warum, { bild: plan(oben, unten), optionen: ['neben', 'zwischen', 'gegenüber'] });
      return TL('Schau auf den Plan. Ergänze: <b>neben, zwischen</b> oder <b>gegenüber</b>.', s, r, warum, { bild: plan(oben, unten), consigne: ['Schau auf den Plan. Ergänze.'] });
    } },
    zurzum: { t: 'zur oder zum?', gen: () => { const [o, r, a] = zufall(ZURZUM); return W('Wie komme ich ' + L + ' ' + o + '?', r, ['zur', 'zum'], a + ' ' + o + ' → <b>' + r + '</b> ' + o + ' (die → zur, der/das → zum).', { optionen: ['zur', 'zum'], consigne: ['Ergänze: zur oder zum?'] }); } },
  },
  test: () => [['uhrzeit', 1], ['uhrzeit', 1], ['halb', 1], ['zeitSatz', 2], ['weg', 1], ['weg', 1], ['zurzum', 1]],
  spiel: { t: 'Uhr-Blitz', sy: '🕗', was: 'Viertel nach, halb, Viertel vor? Tipp schnell die richtige Uhrzeit.', karten: ['uhrzeit', 'halb'] },
};

// ---------- Etappe 6: Leseverstehen ----------
const TEXTE = [
  { titel: 'Steckbrief: Mia, 12 Jahre', text: 'Hallo! Ich heiße Mia und bin zwölf Jahre alt. Ich wohne in Junglinster. Ich komme aus Portugal, aber ich lebe schon sechs Jahre in Luxemburg. Ich spreche Portugiesisch, Luxemburgisch und Französisch. Ich tanze sehr gern – jeden Dienstag gehe ich zum Hip-Hop-Kurs. Mathe mag ich nicht so gern, mein Lieblingsfach ist Kunst.',
    rf: [['Mia ist zwölf Jahre alt.', true], ['Mia wohnt in Portugal.', false], ['Mia spricht drei Sprachen.', true], ['Der Hip-Hop-Kurs ist am Mittwoch.', false], ['Mias Lieblingsfach ist Mathe.', false], ['Mia lebt seit sechs Jahren in Luxemburg.', true]],
    info: [['Wo wohnt Mia?', 'In Junglinster.', ['In Portugal.', 'In Luxemburg-Stadt.', 'In Echternach.'], ['in Junglinster', 'Junglinster', 'Sie wohnt in Junglinster']], ['Was macht Mia sehr gern?', 'Sie tanzt.', ['Sie zeichnet.', 'Sie spielt Fußball.', 'Sie kocht.'], ['tanzen', 'Sie tanzt', 'Sie tanzt gern', 'Hip-Hop', 'Sie tanzt sehr gern']],
      ['Wann ist der Hip-Hop-Kurs?', 'Am Dienstag.', ['Am Montag.', 'Am Samstag.', 'Jeden Tag.'], ['am Dienstag', 'Dienstag', 'jeden Dienstag']], ['Was ist Mias Lieblingsfach?', 'Kunst.', ['Mathe.', 'Sport.', 'Musik.'], ['Kunst', 'Ihr Lieblingsfach ist Kunst']]] },
  { titel: 'Klassenchat 7P2 · Dienstag', text: 'Ben (15:02): Hey! Training heute um 16 Uhr? · Sara (15:05): Ich kann leider nicht. Ich bin krank. · Ben (15:06): Oh nein! Gute Besserung! · Noah (15:10): Ich komme, aber ein bisschen später. Ich muss zuerst zum Zahnarzt. · Ben (15:11): Kein Problem. Noah, bring bitte den Ball mit!',
    rf: [['Das Training ist um 16 Uhr.', true], ['Sara kommt zum Training.', false], ['Sara ist krank.', true], ['Noah kommt nicht.', false], ['Noah muss zum Zahnarzt.', true], ['Ben bringt den Ball mit.', false]],
    info: [['Warum kommt Sara nicht?', 'Sie ist krank.', ['Sie hat keine Zeit.', 'Sie muss lernen.', 'Sie ist müde.'], ['Sie ist krank', 'krank', 'weil sie krank ist']], ['Wohin muss Noah zuerst?', 'Zum Zahnarzt.', ['Zum Training.', 'Nach Hause.', 'In die Schule.'], ['zum Zahnarzt', 'Zahnarzt', 'Er muss zum Zahnarzt']],
      ['Was soll Noah mitbringen?', 'Den Ball.', ['Die Schuhe.', 'Eine Flasche Wasser.', 'Nichts.'], ['den Ball', 'Ball', 'einen Ball', 'Er soll den Ball mitbringen']]] },
  { titel: 'Einladung', text: 'Liebe Freundinnen und Freunde, ich werde dreizehn und möchte mit euch feiern! Die Party ist am Samstag, 14. März, von 15 bis 19 Uhr im Jugendhaus. Es gibt Pizza, Saft und Musik. Geschenke sind nicht wichtig – bringt gute Laune mit! Bitte antwortet bis Mittwoch. Eure Amira',
    rf: [['Amira wird dreizehn.', true], ['Die Party ist am Sonntag.', false], ['Die Party beginnt um 15 Uhr.', true], ['Die Party ist bei Amira zu Hause.', false], ['Es gibt Pizza.', true], ['Man soll bis Freitag antworten.', false]],
    info: [['Wo ist die Party?', 'Im Jugendhaus.', ['Bei Amira zu Hause.', 'In der Schule.', 'Im Park.'], ['im Jugendhaus', 'Jugendhaus', 'Die Party ist im Jugendhaus']], ['Bis wann soll man antworten?', 'Bis Mittwoch.', ['Bis Samstag.', 'Bis 19 Uhr.', 'Bis 14. März.'], ['bis Mittwoch', 'Mittwoch', 'am Mittwoch']],
      ['Wie lange dauert die Party?', 'Vier Stunden.', ['Zwei Stunden.', 'Drei Stunden.', 'Fünf Stunden.'], ['vier Stunden', '4 Stunden', 'vier', '4']]] },
  { titel: 'Ein Tag mit Nele', text: 'Ich stehe um halb sieben auf. Um sieben Uhr frühstücke ich: Brot und Kakao. Der Bus kommt um Viertel nach sieben. Die Schule beginnt um acht Uhr. In der Pause esse ich einen Apfel und rede mit meiner Freundin Jade. Um halb eins essen wir in der Kantine. Am Nachmittag habe ich Sport. Um fünf Uhr bin ich zu Hause und mache meine Hausaufgaben.',
    rf: [['Nele steht um 6:30 Uhr auf.', true], ['Nele trinkt Kakao.', true], ['Der Bus kommt um 7:45 Uhr.', false], ['Die Schule beginnt um acht Uhr.', true], ['Am Nachmittag hat Nele Mathe.', false], ['Um halb eins isst Nele zu Hause.', false]],
    info: [['Wann kommt der Bus?', 'Um Viertel nach sieben.', ['Um halb sieben.', 'Um acht Uhr.', 'Um Viertel vor acht.'], ['um Viertel nach sieben', 'Viertel nach sieben', '7:15', 'um 7:15', '7:15 Uhr', 'um 7:15 Uhr']], ['Wer ist Jade?', 'Neles Freundin.', ['Neles Schwester.', 'Neles Lehrerin.', 'Neles Mutter.'], ['ihre Freundin', 'Neles Freundin', 'eine Freundin', 'Freundin', 'Sie ist Neles Freundin']],
      ['Was macht Nele um fünf Uhr?', 'Sie macht Hausaufgaben.', ['Sie hat Sport.', 'Sie isst in der Kantine.', 'Sie steht auf.'], ['Hausaufgaben', 'Sie macht ihre Hausaufgaben', 'Sie macht Hausaufgaben', 'Hausaufgaben machen']]] },
  { titel: 'Pinnwand im Jugendhaus', text: 'Suche Leute für eine Band! Ich heiße Malik, ich bin vierzehn und spiele Gitarre. Wir brauchen noch eine Sängerin oder einen Sänger und jemanden für das Schlagzeug. Wir proben jeden Freitag um 17 Uhr im Jugendhaus. Du musst nicht perfekt sein – Spaß ist wichtig! Schreib mir einen Zettel und gib ihn Herrn Lenz im Jugendhaus.',
    rf: [['Malik spielt Schlagzeug.', false], ['Die Band sucht eine Sängerin oder einen Sänger.', true], ['Die Band probt am Freitag.', true], ['Man muss perfekt singen können.', false], ['Malik ist vierzehn Jahre alt.', true], ['Die Proben sind in der Schule.', false]],
    info: [['Welches Instrument spielt Malik?', 'Gitarre.', ['Schlagzeug.', 'Klavier.', 'Geige.'], ['Gitarre', 'Er spielt Gitarre', 'die Gitarre']], ['Wann probt die Band?', 'Am Freitag um 17 Uhr.', ['Am Montag um 17 Uhr.', 'Am Freitag um 7 Uhr.', 'Jeden Tag.'], ['am Freitag', 'Freitag', 'am Freitag um 17 Uhr', 'jeden Freitag', 'jeden Freitag um 17 Uhr', 'Freitag um 17 Uhr']],
      ['Was ist wichtig?', 'Spaß.', ['Perfekt sein.', 'Eine Gitarre.', 'Pünktlich sein.'], ['Spaß', 'Spaß ist wichtig']]] },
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
        regeln(['① Lies die <b>Frage</b> oder den Satz.', '② Such im Text das <b>Schlüsselwort</b> (Name, Zahl, Tag).', '③ Lies den Satz im Text <b>genau</b> – und vergleiche.']) +
        kasten(TEXTE[0]) + soTest('Lies den Text. Richtig oder falsch?', '', '„Mia wohnt in Portugal.“', '<b>falsch</b> – sie kommt aus Portugal, aber sie wohnt in Junglinster.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Richtig oder falsch: auf kleine Wörter achten', kurz: 'Achte auf <b>Zahlen, Tage, Namen</b> und auf <b>nicht / kein</b>.',
      html: () => lead('Falsche Sätze sehen fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders:') +
        regeln(['Text: „jeden <b>Dienstag</b>“ – Satz: „am <b>Mittwoch</b>“ → falsch', 'Text: „Mathe mag ich <b>nicht</b> so gern“ – Satz: „Mathe ist ihr Lieblingsfach“ → falsch', 'Text: „Portugiesisch, Luxemburgisch und Französisch“ – Satz: „drei Sprachen“ → richtig']) +
        trick('Ein Satz ist nur <b>richtig</b>, wenn <b>alles</b> stimmt.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Wo?</b> → Ort · <b>Wann?</b> → Zeit · <b>Wer?</b> → Person · <b>Warum?</b> → Grund. Antworte kurz.',
      html: () => lead('Das Fragewort sagt dir, was du im Text suchst. Eine kurze Antwort reicht:') +
        regeln(['Wo wohnt Mia? – <b>In Junglinster.</b>', 'Wann ist der Kurs? – <b>Am Dienstag.</b>', 'Warum kommt Sara nicht? – <b>Sie ist krank.</b>']),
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

// ---------- Etappe 7: Mein Text – sich vorstellen ----------
const E7 = {
  id: 'text', t: 'Mein Text: Ich stelle mich vor', sy: '✍️', farbe: '#2fd3a0', ex: 'Teil 7', punkte: 8,
  imTest: [['Stell dich vor. Schreib acht ganze Sätze: Name, Alter, Wohnort, Herkunft, Sprachen, Hobby, was du gut kannst, Lieblingsfach.']],
  regeln: [{ t: 'So stellst du dich vor', kurz: '',
    html: () => lead('Im Test schreibst du einen kurzen Text über dich. Hier baust du ihn <b>einmal</b> – dann lernst du ihn, bis er sitzt.') +
      textKasten('Beispiel: Sam stellt sich vor', 'Ich heiße Sam. Ich bin dreizehn Jahre alt. Ich wohne in Junglinster. Ich komme aus Ettelbrück. Ich spreche Luxemburgisch, Französisch und Deutsch. Ich spiele gern Basketball. Ich kann gut zeichnen. Mein Lieblingsfach ist Sport.') +
      regeln(['Jeder Satz beginnt mit einem <b>Großbuchstaben</b> und endet mit einem <b>Punkt</b>.', 'Bei <b>ich</b> endet das Verb auf <b>-e</b>: ich wohn<b>e</b>, ich komm<b>e</b>, ich spiel<b>e</b> – aber: ich <b>bin</b>, ich <b>kann</b>.', '<b>Namen</b> und <b>Orte</b> schreibst du groß: Sam, Junglinster.']) +
      achtung('Du darfst auch einen ausgedachten Namen oder Ort nehmen. Deine Adresse oder Handynummer gehören <b>nicht</b> in den Text.') }],
  schreiben: {
    consigne: ['Stell dich vor. Schreib einen ganzen Satz.'],
    merken: ['Ich heiße … · Ich bin … Jahre alt. · Ich wohne in … · Ich komme aus …', 'Ich spreche … · Ich … gern … · Ich kann gut … · Mein Lieblingsfach ist …', 'Großbuchstabe am Anfang, Punkt am Ende. Bei ich: Endung -e.'],
    felder: [
      { id: 'name', frage: 'Wie heißt du?', vor: 'Ich heiße', beispiele: ['Sam', 'Lina', 'Yusuf', 'Mia'], muss: 'hei(ß|ss)e|bin' },
      { id: 'alter', frage: 'Wie alt bist du?', vor: 'Ich bin', nach: ' Jahre alt.', beispiele: ['zwölf', 'dreizehn', 'vierzehn'], muss: 'bin|jahre' },
      { id: 'wohnort', frage: 'Wo wohnst du?', vor: 'Ich wohne in', beispiele: ['Junglinster', 'Echternach', 'Larochette'], muss: 'wohne' },
      { id: 'herkunft', frage: 'Woher kommst du?', vor: 'Ich komme aus', beispiele: ['Luxemburg', 'Portugal', 'Ettelbrück', 'Italien'], muss: 'komme|bin aus' },
      { id: 'sprachen', frage: 'Welche Sprachen sprichst du?', vor: 'Ich spreche', beispiele: ['Luxemburgisch, Französisch und Deutsch', 'Portugiesisch, Französisch und ein bisschen Deutsch'], muss: 'spreche' },
      { id: 'hobby', frage: 'Was machst du gern?', vor: 'Ich', beispiele: ['spiele gern Basketball', 'zeichne gern Comics', 'höre gern Musik', 'tanze gern'], muss: 'gern|mag|liebe' },
      { id: 'kann', frage: 'Was kannst du gut?', vor: 'Ich kann gut', beispiele: ['schwimmen', 'kochen', 'zeichnen', 'Gitarre spielen'], muss: 'kann' },
      { id: 'fach', frage: 'Was ist dein Lieblingsfach?', vor: 'Mein Lieblingsfach ist', beispiele: ['Sport', 'Kunst', 'Mathe', 'Musik'], muss: 'lieblingsfach|mag' },
    ],
  },
};

export default {
  code: 'TEST-DE1', fach: 'de', nr: 1, titel: 'Ich und die anderen', thema: 'Sich vorstellen, Hobbys, Fragen, Gefühle, können/wollen/müssen, Uhrzeit und Wege', a1: '#3a6fd8', a2: '#5ec8ff', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6, E7],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Sneaker „Wortschatz“', { art: 'schuhe', sy: '📘', wert: '#3a6fd8' }],
};
