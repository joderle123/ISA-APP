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
// „So gehst du vor“: Vorgehen als nummerierte Schritte
const schritte = (z) => '<p class="pf-schritt"><b>So gehst du vor:</b></p><ol class="pf-schritte">' + z.map((x) => '<li>' + x + '</li>').join('') + '</ol>';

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
      html: () => lead('Ein <b>Verb</b> sagt, was jemand tut: wohnen, spielen. Probe: <i>Was tut Lina?</i> – Sie <b>spielt</b>. Im <b>Präsens</b> (jetzt, immer) bekommt das Verb eine <b>Endung</b>. Die Endung passt zur Person.') +
        schritte(['Such die <b>Person</b> vor der Lücke: ich, du, Lina, wir …', 'Nimm den <b>Stamm</b>: das Verb ohne -en (wohn<s>en</s> → wohn).', 'Häng die <b>Endung</b> aus der Tabelle an.']) +
        tabelle(['', 'wohnen', 'spielen'], [['ich', 'wohn<b>e</b>', 'spiel<b>e</b>'], ['du', 'wohn<b>st</b>', 'spiel<b>st</b>'], ['er / sie / Lina', 'wohn<b>t</b>', 'spiel<b>t</b>'], ['wir', 'wohn<b>en</b>', 'spiel<b>en</b>'], ['ihr', 'wohn<b>t</b>', 'spiel<b>t</b>'], ['sie (viele)', 'wohn<b>en</b>', 'spiel<b>en</b>']]) +
        achtung('Ein Name ist wie <b>er/sie</b>: Lina wohn<b>t</b>. Zwei Namen sind wie <b>sie (viele)</b>: Lina und Sam wohn<b>en</b>. <b>ihr</b> sagst du zu mehreren Personen: ihr wohn<b>t</b>.') +
        soTest('Ergänze die Verben im Präsens.', '', 'Du ' + L + ' in Junglinster. (wohnen)', 'Du <b>wohnst</b> in Junglinster.'),
      aufgaben: ['endung', 'endung', 'endung'] },
    { t: '„sein“ und „haben“ – ganz anders', kurz: 'sein: <b>bin, bist, ist, sind, seid, sind</b> · haben: <b>habe, hast, hat, haben, habt, haben</b>',
      html: () => lead('<b>sein</b> und <b>haben</b> sind die wichtigsten Verben. Sie folgen <b>nicht</b> der Regel e – st – t. Du lernst die Formen auswendig.') +
        schritte(['Lies, welches Verb gefragt ist: <b>sein</b> oder <b>haben</b>.', 'Such die <b>Person</b> vor der Lücke.', 'Nimm die Form aus der Tabelle.']) +
        tabelle(['', 'sein', 'haben'], [['ich', '<b>bin</b>', 'habe'], ['du', '<b>bist</b>', '<b>hast</b>'], ['er / sie', '<b>ist</b>', '<b>hat</b>'], ['wir', '<b>sind</b>', 'haben'], ['ihr', '<b>seid</b>', 'habt'], ['sie (viele)', '<b>sind</b>', 'haben']]) +
        regeln(['Ich <b>bin</b> dreizehn Jahre alt. · Lina <b>ist</b> neu hier.', 'Ich <b>habe</b> eine Schwester. · Yusuf <b>hat</b> eine Gitarre.']) +
        achtung('ihr <b>seid</b> (mit d) – nicht „seit“. du <b>hast</b> und er <b>hat</b> – ohne b.') +
        soTest('Setze die richtige Form von „sein“ oder „haben“ ein.', '', 'Ihr ' + L + ' heute frei. (haben)', 'Ihr <b>habt</b> heute frei.'),
      aufgaben: ['sein', 'haben', 'sein'] },
    { t: 'Kleine Ausnahmen bei du und er/sie', kurz: 'du <b>liest</b>, er <b>fährt</b>, sie <b>spricht</b>, du <b>isst</b> – bei du und er/sie ändert sich der Vokal.',
      html: () => lead('Einige Verben ändern bei <b>du</b> und <b>er/sie</b> ihren <b>Vokal</b> (a, e, i, o, u). Die Endung bleibt normal.') +
        schritte(['Ist die Person <b>du</b> oder <b>er/sie</b>? Nur dann ändert sich etwas.', 'Ist das Verb eine Ausnahme? Dann ändere den Vokal: e → <b>i</b>, e → <b>ie</b>, a → <b>ä</b>.', 'Häng die Endung an: du <b>-st</b>, er/sie <b>-t</b>.']) +
        tabelle(['', 'lesen', 'fahren', 'sprechen', 'essen'], [['ich', 'lese', 'fahre', 'spreche', 'esse'], ['du', '<b>liest</b>', '<b>fährst</b>', '<b>sprichst</b>', '<b>isst</b>'], ['er / sie', '<b>liest</b>', '<b>fährt</b>', '<b>spricht</b>', '<b>isst</b>'], ['wir', 'lesen', 'fahren', 'sprechen', 'essen']]) +
        regeln(['Genauso: sehen → er <b>sieht</b> · geben → sie <b>gibt</b> · schlafen → er <b>schläft</b>', 'Endet der Stamm auf <b>s, ß, z</b>, bekommt <b>du</b> nur -t: du hei<b>ßt</b>, du tan<b>zt</b>.']) +
        achtung('du <b>isst</b> (essen) – nicht „ist“ (sein). Bei ich und wir bleibt alles normal: ich lese, wir fahren.') +
        soTest('Ergänze die Verben im Präsens.', '', 'Du ' + L + ' mit dem Bus. (fahren)', 'Du <b>fährst</b> mit dem Bus.'),
      aufgaben: ['ausnahme', 'ausnahme'] },
    { t: '„gern“ – so sagst du, was du magst', kurz: '„gern“ steht <b>nach dem Verb</b>: Ich spiele <b>gern</b> Fußball. · Ich spiele <b>nicht gern</b> Fußball.',
      html: () => lead('Mit <b>gern</b> sagst du, was du magst. Mit <b>nicht gern</b> sagst du, was du nicht magst.') +
        schritte(['Vorn steht die <b>Person</b>: Lina …', 'Dann das <b>Verb</b> mit Endung: Lina zeichnet …', 'Dann <b>gern</b> (oder <b>nicht gern</b>) und der Rest: Lina zeichnet gern Comics.']) +
        regeln(['Ich spiele <b>gern</b> Fußball.', 'Wir hören <b>gern</b> Musik.', 'Ich tanze <b>nicht gern</b>.']) +
        achtung('Nicht: „Ich gern spiele …“. Das Verb kommt immer <b>vor</b> gern.') +
        soTest('Bilde Sätze mit „gern“.', '', 'Lina · zeichnen · gern · Comics', 'Lina <b>zeichnet gern</b> Comics.'),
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
const WFRAGEN = [['___ heißt du?', 'Wie', 'Ich heiße Sam.', 'einen Namen'], ['___ wohnst du?', 'Wo', 'In Echternach.', 'einen Ort'], ['___ kommst du?', 'Woher', 'Aus Portugal.', 'die Herkunft (aus …)'], ['___ beginnt das Training?', 'Wann', 'Um 16 Uhr.', 'eine Uhrzeit'], ['___ kommt mit?', 'Wer', 'Lina und Yusuf.', 'Personen'],
  ['___ machst du am Samstag?', 'Was', 'Ich gehe schwimmen.', 'eine Tätigkeit'], ['___ alt bist du?', 'Wie', 'Ich bin dreizehn.', 'ein Alter'], ['___ ist dein Lieblingsfach?', 'Was', 'Sport.', 'eine Sache (ein Fach)'], ['___ treffen wir uns?', 'Wo', 'Vor dem Jugendhaus.', 'einen Ort'], ['___ ist das?', 'Wer', 'Das ist meine Schwester.', 'eine Person'],
  ['___ geht es dir?', 'Wie', 'Gut, danke!', 'ein Gefühl'], ['___ ist die Party?', 'Wann', 'Am Samstag.', 'einen Tag (Zeit)'], ['___ kommt deine Familie?', 'Woher', 'Aus Italien.', 'die Herkunft (aus …)']];
const WWORT = { Wer: 'Person', Was: 'Sache', Wo: 'Ort', Wann: 'Zeit', Wie: 'Name, Alter, Gefühl', Woher: 'Herkunft' };
const SAETZE = [[['Wann', 'spielt', 'ihr', 'Fußball'], '?', 'W-Frage'], [['Wo', 'treffen', 'wir', 'uns'], '?', 'W-Frage'], [['Was', 'machst', 'du', 'am Samstag'], '?', 'W-Frage'], [['Woher', 'kommt', 'deine Familie'], '?', 'W-Frage'],
  [['Wie', 'heißt', 'deine Schwester'], '?', 'W-Frage'], [['Kommst', 'du', 'mit'], '?', 'Ja-/Nein-Frage'], [['Spielst', 'du', 'gern', 'Schach'], '?', 'Ja-/Nein-Frage'], [['Hat', 'Lina', 'einen Hund'], '?', 'Ja-/Nein-Frage'],
  [['Heute', 'spielt', 'Sam', 'Basketball'], '.', 'Aussage', ['Sam spielt heute Basketball']], [['Am Montag', 'schreiben', 'wir', 'einen Test'], '.', 'Aussage', ['Wir schreiben am Montag einen Test']], [['In der Pause', 'esse', 'ich', 'einen Apfel'], '.', 'Aussage', ['Ich esse in der Pause einen Apfel']]];
const JANEIN = [['Du kommst mit.', 'Kommst du mit?'], ['Du spielst gern Schach.', 'Spielst du gern Schach?'], ['Lina hat einen Hund.', 'Hat Lina einen Hund?'], ['Ihr wohnt in Junglinster.', 'Wohnt ihr in Junglinster?'],
  ['Sam ist neu hier.', 'Ist Sam neu hier?'], ['Du kannst schwimmen.', 'Kannst du schwimmen?'], ['Ihr habt heute Sport.', 'Habt ihr heute Sport?'], ['Du sprichst Französisch.', 'Sprichst du Französisch?']];
const ANTWORT = [['Woher kommst du?', 'Aus Portugal.', ['Um acht Uhr.', 'In Junglinster.', 'Mit dem Bus.'], 'die Herkunft'], ['Wann beginnt die Schule?', 'Um acht Uhr.', ['Aus Portugal.', 'Im Klassenzimmer.', 'Gut, danke.'], 'eine Zeit'], ['Wo wohnst du?', 'In Larochette.', ['Am Montag.', 'Dreizehn.', 'Gern.'], 'einen Ort'],
  ['Wie geht es dir?', 'Gut, danke!', ['Am Samstag.', 'In Echternach.', 'Lina.'], 'ein Gefühl'], ['Wer kommt mit?', 'Lina und Ben.', ['Um drei Uhr.', 'Ins Kino.', 'Ja, gern.'], 'Personen'], ['Was machst du gern?', 'Ich zeichne gern.', ['Ich bin zwölf.', 'Ich wohne in Junglinster.', 'Um vier Uhr.'], 'eine Tätigkeit'],
  ['Kommst du mit?', 'Ja, gern!', ['Um sieben.', 'Im Jugendhaus.', 'Lina.'], 'Ja oder Nein (kein Fragewort, das Verb steht vorn)'], ['Wie alt bist du?', 'Ich bin dreizehn.', ['Ich heiße Sam.', 'In Echternach.', 'Gern.'], 'ein Alter'], ['Was ist dein Lieblingsfach?', 'Kunst.', ['Am Dienstag.', 'Frau Sommer.', 'Ja.'], 'eine Sache (ein Fach)']];
const E2 = {
  id: 'fragen', t: 'Fragen und Satzbau', sy: '❓', farbe: '#ffd166', ex: 'Teil 2', punkte: 8,
  imTest: [['Ergänze das Fragewort.'], ['Bilde Sätze und Fragen. Achte auf die Stellung des Verbs.'], ['Welche Antwort passt?']],
  regeln: [
    { t: 'W-Fragen: wer, was, wo, wann, wie, woher', kurz: '<b>Wer</b> = Person · <b>Was</b> = Sache · <b>Wo</b> = Ort · <b>Wann</b> = Zeit · <b>Wie</b> = Name, Alter, Gefühl · <b>Woher</b> = Herkunft',
      html: () => lead('Eine <b>W-Frage</b> beginnt mit einem Fragewort. Das Fragewort zeigt, was du wissen willst. Die <b>Antwort</b> verrät dir, welches Fragewort passt.') +
        schritte(['Lies zuerst die <b>Antwort</b>.', 'Frag dich: Was nennt sie? Eine Person, eine Sache, einen Ort, eine Zeit?', 'Nimm das passende Fragewort aus der Tabelle.']) +
        tabelle(['Fragewort', 'fragt nach', 'Beispiel'], [['Wer?', 'Person', 'Wer kommt mit? – Lina.'], ['Was?', 'Sache, Tätigkeit', 'Was machst du? – Ich lese.'], ['Wo?', 'Ort', 'Wo wohnst du? – In Junglinster.'], ['Woher?', 'Herkunft (aus …)', 'Woher kommst du? – Aus Portugal.'], ['Wann?', 'Zeit, Tag', 'Wann beginnt das Training? – Um 16 Uhr.'], ['Wie?', 'Name, Alter, Gefühl', 'Wie heißt du? – Sam. · Wie alt bist du? – 13.']]) +
        achtung('Verwechsle nicht <b>wer</b> und <b>wie</b>: Wer? = eine Person (lux. <i>wien</i>). Wie? = Name, Alter, Gefühl (lux. <i>wéi</i>). Antwort mit „<b>aus</b> …“ → <b>Woher</b>.') +
        soTest('Ergänze das Fragewort.', '', L + ' wohnst du? – In Echternach.', '<b>Wo</b> wohnst du?'),
      aufgaben: ['wfrage', 'wfrage', 'antwort@w'] },
    { t: 'Ja-/Nein-Fragen: das Verb vorn', kurz: 'Ohne Fragewort steht das Verb <b>vorn</b>: <b>Kommst</b> du mit? – Ja. / Nein.',
      html: () => lead('Eine <b>Ja-/Nein-Frage</b> hat kein Fragewort. Man antwortet mit „Ja“ oder „Nein“. Das <b>Verb</b> steht ganz vorn.') +
        schritte(['Such das Verb in der Aussage: Du <b>kommst</b> mit.', 'Stell das Verb nach vorn und schreib es groß: <b>Kommst</b> …', 'Dann der Rest wie vorher. Am Ende steht <b>?</b> – Kommst du mit?']) +
        tabelle(['Aussage', 'Ja-/Nein-Frage'], [['Du kommst mit.', '<b>Kommst</b> du mit?'], ['Lina hat einen Hund.', '<b>Hat</b> Lina einen Hund?'], ['Ihr habt heute Sport.', '<b>Habt</b> ihr heute Sport?']]) +
        achtung('Das Verb bleibt gleich: du kommst → <b>Kommst du</b>? (nicht: Kommt du?). <b>du</b> und <b>ihr</b> schreibst du dann klein, Namen immer groß.') +
        soTest('Bilde Ja-/Nein-Fragen.', '', 'Ihr wohnt in Junglinster.', '<b>Wohnt ihr</b> in Junglinster?'),
      aufgaben: ['janein', 'janein'] },
    { t: 'Das Verb steht an Position 2', kurz: 'In W-Fragen und Aussagen steht das Verb an <b>Position 2</b>: Wann <b>spielt</b> ihr? · Heute <b>spielt</b> Sam.',
      html: () => lead('Ein <b>Satzteil</b> ist ein Wort oder eine Wortgruppe, die zusammengehört: <i>ich</i>, <i>heute</i>, <i>am Montag</i>. Im deutschen Satz steht das <b>Verb</b> immer an <b>Position 2</b>. Das gilt für Aussagen und für W-Fragen.') +
        schritte(['Such das <b>Verb</b>: das Wort mit Personen-Endung (spielt, wohnst).', 'Stell <b>einen</b> Satzteil nach vorn: die Person, die Zeit oder das Fragewort.', 'Dann sofort das Verb. Danach kommt der Rest.']) +
        tabelle(['Position 1', 'Position 2', 'Rest'], [['Wann', '<b>spielt</b>', 'ihr Fußball?'], ['Wo', '<b>wohnst</b>', 'du?'], ['Ich', '<b>spiele</b>', 'heute Basketball.'], ['Heute', '<b>spiele</b>', 'ich Basketball.']]) +
        achtung('Steht die Zeit vorn, kommt danach sofort das Verb: Heute <b>spiele ich</b> … – nicht „Heute ich spiele“ (anders als im Französischen).') +
        soTest('Bilde Sätze und Fragen. Achte auf die Stellung des Verbs.', '', 'heute · spielt · Sam · Basketball', '<b>Heute spielt Sam</b> Basketball.'),
      aufgaben: ['satzbau', 'satzbau'] },
  ],
  karten: {
    wfrage: { t: 'Fragewörter', gen: (b) => {
      const [f, r, a, nennt] = zufall(WFRAGEN), warum = 'Die Antwort „' + esc(a) + '“ nennt ' + nennt + ' → <b>' + r + '</b>: ' + esc(f.replace('___', r));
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
    antwort: { t: 'Welche Antwort passt?', gen: (b, thema) => { const [f, r, falsch, will] = zufall(thema === 'w' ? ANTWORT.filter((x) => /^W/.test(x[0])) : ANTWORT); return W('<b>' + esc(f) + '</b> – Welche Antwort passt?', r, falsch, 'Die Frage „' + esc(f) + '“ will ' + will + ' wissen → <b>' + esc(r) + '</b>', { consigne: ['Welche Antwort passt?'] }); } },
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
    { t: '„nicht“ oder „kein“?', kurz: 'Vor einem <b>Nomen</b> steht <b>kein</b> (kein Hund, keine Zeit, keinen Hunger). Sonst steht <b>nicht</b> (nicht müde, nicht gern).',
      html: () => lead('Mit <b>nicht</b> und <b>kein</b> sagst du das Gegenteil. Vor einem <b>Nomen</b> steht <b>kein</b>. Ein Nomen ist ein Ding, eine Person oder eine Idee. Du schreibst es groß. Probe: Passt <i>der, die</i> oder <i>das</i> davor? (die Zeit, der Hund)') +
        schritte(['Schau auf das Wort <b>nach</b> der Lücke. Ein Adjektiv dazwischen zählt nicht: keine <i>gute</i> Idee.', 'Ist es ein <b>Nomen</b>? → kein. Sonst (Verb, Adjektiv, gern) → <b>nicht</b>.', 'Bei kein: Such den Artikel und nimm die Form aus der Tabelle.']) +
        tabelle(['Nomen', 'Das ist …', 'Ich habe …'], [['der Hund', '<b>kein</b> Hund', '<b>keinen</b> Hund'], ['das Handy', '<b>kein</b> Handy', '<b>kein</b> Handy'], ['die Zeit', '<b>keine</b> Zeit', '<b>keine</b> Zeit'], ['viele: Hausaufgaben', '<b>keine</b> Hausaufgaben', '<b>keine</b> Hausaufgaben']]) +
        achtung('Nach <b>haben</b> wird aus einem der-Wort <b>keinen</b>: Ich habe <b>keinen</b> Hunger (der Hunger).') +
        soTest('Ergänze: nicht oder kein?', '', 'Ich habe ' + L + ' Zeit.', 'Ich habe <b>keine</b> Zeit.'),
      aufgaben: ['nichtKein', 'nichtKein', 'nichtKein'] },
    { t: 'Einen Satz verneinen: Wo steht „nicht“?', kurz: '<b>nicht</b> steht hinter dem Verb – vor dem Adjektiv, vor gern, vor dem Ort oder am Ende: Ich bin <b>nicht</b> müde. · Sam kommt <b>nicht</b>.',
      html: () => lead('<b>Verneinen</b> heißt: aus einem Satz das Gegenteil machen. Der Satz bleibt fast gleich. Nur <b>nicht</b> oder <b>kein</b> kommt dazu.') +
        schritte(['Steht ein Nomen mit <b>ein/eine</b> oder ohne Artikel im Satz? → Mach daraus <b>kein</b>: eine Schwester → keine Schwester.', 'Sonst setz <b>nicht</b> hinter das Verb: vor das Adjektiv, vor <i>gern</i>, vor den Ort.', 'Kommt nichts mehr danach, steht <b>nicht</b> am Ende: Sam kommt <b>nicht</b>.']) +
        tabelle(['Satz', 'verneint'], [['Ich bin müde.', 'Ich bin <b>nicht</b> müde.'], ['Lina tanzt gern.', 'Lina tanzt <b>nicht</b> gern.'], ['Yusuf wohnt in Junglinster.', 'Yusuf wohnt <b>nicht</b> in Junglinster.'], ['Er hat einen Hund.', 'Er hat <b>keinen</b> Hund.']]) +
        achtung('Das Verb bleibt auf Position 2. Nicht: „Ich nicht bin müde.“ Und nie „nicht ein“: Ich habe <b>keinen</b> Hund.') +
        soTest('Verneine die Sätze.', '', 'Lina tanzt gern.', 'Lina tanzt <b>nicht</b> gern.'),
      aufgaben: ['verneinen', 'verneinen'] },
    { t: 'Wie geht es dir? Gefühle erkennen', kurz: 'Gefühle: <b>fröhlich, müde, krank, wütend, nervös, traurig</b>. – Gute Besserung! · Was ist los?',
      html: () => lead('Im Test liest du, was eine Person sagt. Dann wählst du das passende <b>Gefühl</b>.') +
        schritte(['Lies den Satz der Person.', 'Such das <b>Signal</b>: Was passiert? Was tut weh?', 'Wähl das Gefühl aus der Tabelle.']) +
        tabelle(['Signal im Satz', 'Gefühl'], [['Bauch tut weh, Fieber', '<b>krank</b>'], ['gähnen, gleich einschlafen', '<b>müde</b>'], ['„Das ist unfair!“', '<b>wütend</b>'], ['Herz klopft vor dem Test', '<b>nervös</b>'], ['Geburtstag, „Super!“', '<b>fröhlich</b>'], ['jemand zieht weg, weinen', '<b>traurig</b>']]) +
        regeln(['Wie geht es dir? – <b>Gut</b>, danke! · Es geht. · <b>Nicht so gut.</b>', 'Was ist los? · Gute Besserung! · Du schaffst das!']) +
        achtung('<b>nervös</b> heißt: Du hast ein bisschen Angst, zum Beispiel vor einem Test. Das ist nicht krank.') +
        soTest('Wie geht es der Person?', '', '„Mein Bauch tut weh.“ – Sie ist …', 'Sie ist <b>krank</b>.'),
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
const BEDEUT = [['Morgen ist der Test. Ich ___ heute lernen.', 'muss', 'eine Pflicht (Signal: Test)'], ['Ich ___ gut schwimmen. Ich habe es im Sommer gelernt.', 'kann', 'eine Fähigkeit (Signal: gelernt)'], ['Ich habe Lust auf Kino. Ich ___ am Samstag den neuen Film sehen.', 'will', 'einen Wunsch (Signal: Lust)'],
  ['Der Bus fährt um 7 Uhr. Wir ___ früh aufstehen.', 'müssen', 'eine Pflicht (Signal: Bus)'], ['Lina ___ vier Sprachen sprechen. Sie hat sie als Kind gelernt.', 'kann', 'eine Fähigkeit (Signal: gelernt)'], ['Sam ___ Basketball-Profi werden. Das ist sein Traum.', 'will', 'einen Wunsch (Signal: Traum)'], ['In der Bibliothek ___ man leise sein. Das ist die Regel.', 'muss', 'eine Regel (Signal: Regel)'], ['Ich habe einen Plan: Ich ___ eine Band gründen.', 'will', 'einen Plan (Signal: Plan)']];
const E4 = {
  id: 'modal', t: 'können, wollen, müssen', sy: '💪', farbe: '#7dffb0', ex: 'Teil 4', punkte: 8,
  imTest: [['Ergänze die Modalverben.'], ['Bilde Sätze mit Modalverb.']],
  regeln: [
    { t: 'Die Formen', kurz: 'ich <b>kann</b> · du <b>kannst</b> · er <b>kann</b> · wir <b>können</b> · ihr <b>könnt</b> – genauso will/willst, muss/musst',
      html: () => lead('<b>Modalverben</b> sagen, ob du etwas <b>kannst</b>, <b>willst</b> oder <b>musst</b>. Sie haben eigene Formen.') +
        schritte(['Lies, welches Modalverb gefragt ist: können, wollen oder müssen.', 'Such die <b>Person</b> vor der Lücke.', 'Bei <b>ich</b> und <b>er/sie</b>: kurze Form <b>ohne Endung</b> (kann, will, muss). Sonst wie in der Tabelle.']) +
        tabelle(['', 'können', 'wollen', 'müssen'], [['ich', '<b>kann</b>', '<b>will</b>', '<b>muss</b>'], ['du', 'kann<b>st</b>', 'will<b>st</b>', 'muss<b>t</b>'], ['er / sie', '<b>kann</b>', '<b>will</b>', '<b>muss</b>'], ['wir', 'können', 'wollen', 'müssen'], ['ihr', 'könnt', 'wollt', 'müsst'], ['sie (viele)', 'können', 'wollen', 'müssen']]) +
        achtung('er <b>kann</b> – nicht „er kannt“. ich <b>muss</b> – nicht „ich musse“. Bei wir, ihr und sie (viele) kommt ö oder ü zurück: wir <b>können</b>, ihr <b>müsst</b>.') +
        soTest('Ergänze die Modalverben.', '', 'Du ' + L + ' gut schwimmen. (können)', 'Du <b>kannst</b> gut schwimmen.'),
      aufgaben: ['modalForm', 'modalForm'] },
    { t: 'Die Satzklammer', kurz: 'Modalverb auf <b>Position 2</b>, das zweite Verb <b>am Ende</b> (Infinitiv): Ich <b>kann</b> gut <b>backen</b>.',
      html: () => lead('Mit einem Modalverb hat der Satz <b>zwei Verben</b>. Das zweite Verb steht im <b>Infinitiv</b>: Das ist die Grundform mit -en, wie im Wörterbuch (spielen). Die zwei Verben sind wie eine Klammer um den Rest.') +
        schritte(['Position 1: die Person (oder die Zeit).', 'Position 2: das Modalverb mit Endung (kann, willst …).', 'Ganz am Ende: das zweite Verb im Infinitiv.']) +
        tabelle(['Position 1', 'Modalverb (2)', '…', 'Verb am Ende'], [['Ich', '<b>kann</b>', 'gut', '<b>backen</b>.'], ['Amira', '<b>will</b>', 'am Kuchenstand', '<b>helfen</b>.'], ['Wir', '<b>müssen</b>', 'zu Frau Sommer', '<b>gehen</b>.']]) +
        achtung('Das Verb am Ende hat <b>keine</b> Personen-Endung: Ich kann gut back<b>en</b> (nicht: backe).') +
        soTest('Bilde Sätze mit Modalverb.', '', 'ich · können · gut · schwimmen', 'Ich <b>kann</b> gut <b>schwimmen</b>.'),
      aufgaben: ['klammer', 'klammer'] },
    { t: 'Was bedeuten sie?', kurz: '<b>können</b> = Fähigkeit · <b>wollen</b> = Wunsch, Plan · <b>müssen</b> = Pflicht, Regel',
      html: () => lead('Jedes Modalverb hat eine eigene Bedeutung. Der Satz daneben verrät dir, welches passt.') +
        schritte(['Lies alles – auch den zweiten Satz.', 'Such das <b>Signal</b>: <i>gelernt</i>? <i>Traum, Plan, Lust</i>? <i>Test, Regel, Bus</i>?', 'Wähl das Verb aus der Tabelle. Achte auf die Person: ich kann, wir können.']) +
        tabelle(['Verb', 'Bedeutung', 'Signal', 'Beispiel'], [['<b>können</b>', 'Ich weiß, wie es geht.', 'gelernt', 'Ich kann schwimmen.'], ['<b>wollen</b>', 'Ich möchte das.', 'Traum, Plan, Lust', 'Ich will helfen.'], ['<b>müssen</b>', 'Es ist Pflicht.', 'Test, Regel, Bus', 'Ich muss lernen.']]) +
        achtung('<b>müssen</b> = Du hast keine Wahl. <b>wollen</b> = Du hast Lust darauf.') +
        soTest('Ergänze die Modalverben.', '', 'Morgen ist der Test. Ich ' + L + ' heute lernen.', 'Ich <b>muss</b> heute lernen.'),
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
      return W(lueckeSatz(s), r, opt, 'Hier geht es um ' + was + ' → <b>' + r + '</b>: ' + esc(s.replace('___', r)), { optionen: opt, consigne: ['Ergänze die Modalverben.'] });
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
      html: () => lead('Im Alltag sagst du die Uhrzeit oft mit <b>Viertel</b> und <b>halb</b>. Eine Stunde hat vier Viertel, je 15 Minuten.') +
        schritte(['Schau auf den <b>langen</b> Zeiger (Minuten): oben = Uhr · rechts = Viertel nach · unten = halb · links = Viertel vor.', 'Schau auf den <b>kurzen</b> Zeiger (Stunde).', 'Bei <b>halb</b> und <b>Viertel vor</b> sagst du die <b>nächste</b> Stunde.']) +
        tabelle(['Uhr', 'offiziell', 'im Alltag'], [['7:00', 'sieben Uhr', 'sieben (Uhr)'], ['7:15', 'sieben Uhr fünfzehn', 'Viertel nach sieben'], ['7:30', 'sieben Uhr dreißig', '<b>halb acht</b>'], ['7:45', 'sieben Uhr fünfundvierzig', 'Viertel vor acht']]) +
        achtung('<b>halb acht = 7:30</b> – nicht 8:30! „halb acht“ heißt: eine halbe Stunde <b>vor</b> acht. Auf Französisch: sept heures et demie.') +
        soTest('Wie spät ist es? Schreib die Uhrzeit.', '', uhr(7, 30, 110), 'Es ist <b>halb acht</b>.'),
      aufgaben: ['uhrzeit', 'halb'] },
    { t: 'Die Zeit am Satzanfang', kurz: 'Steht die Zeit vorn, kommt danach sofort das Verb: <b>Um sieben Uhr stehe ich auf.</b>',
      html: () => lead('Du kannst einen Satz mit der <b>Zeit</b> beginnen. Die Zeit ist dann Position 1. Das <b>Verb</b> bleibt auf <b>Position 2</b>.') +
        schritte(['Position 1: die Zeit (Um sieben Uhr).', 'Position 2: sofort das Verb (stehe).', 'Dann die Person (ich) und der Rest. Ein kleiner Verb-Teil wie <b>auf</b> (auf|stehen) geht ans Ende.']) +
        tabelle(['Position 1', 'Position 2', 'Rest'], [['Ich', '<b>stehe</b>', 'um sieben Uhr auf.'], ['Um sieben Uhr', '<b>stehe</b>', 'ich auf.'], ['Am Abend', '<b>mache</b>', 'ich die Hausaufgaben.']]) +
        regeln(['<b>um</b> + Uhrzeit: um halb elf · <b>am</b> + Tag: am Samstag, am Abend']) +
        achtung('Nicht: „Um sieben Uhr ich stehe auf.“ Nach der Zeit kommt sofort das Verb.') +
        soTest('Beginne den Satz mit der Zeit.', '', 'ich · aufstehen · um sieben Uhr', '<b>Um sieben Uhr stehe ich auf.</b>'),
      aufgaben: ['zeitSatz', 'zeitSatz'] },
    { t: 'Wo ist der Raum? neben, zwischen, gegenüber', kurz: '<b>neben</b> der Kantine · <b>zwischen</b> A und B · <b>gegenüber</b> vom Musiksaal',
      html: () => lead('Mit <b>neben</b>, <b>zwischen</b> und <b>gegenüber</b> sagst du, wo ein Raum ist. Im Test schaust du dazu auf einen Plan.') +
        plan([RAUM[0], RAUM[1], RAUM[2]], [RAUM[4], RAUM[5], RAUM[3]]) +
        schritte(['Such die Räume aus dem Satz im Plan.', 'Direkt daneben, auf derselben Seite → <b>neben</b>. Rechts und links je ein Raum → <b>zwischen</b>. Auf der anderen Seite vom Flur → <b>gegenüber</b>.', 'Lies den Satz noch einmal mit deinem Wort.']) +
        regeln(['Die Bibliothek ist <b>neben</b> der Kantine.', 'Die Bibliothek ist <b>zwischen</b> der Kantine und dem Sekretariat.', 'Der Computerraum ist <b>gegenüber</b> von der Bibliothek.']) +
        achtung('Steht im Satz „… <b>und</b> …“ (der Kantine und dem Sekretariat), passt nur <b>zwischen</b>.') +
        soTest('Schau auf den Plan. Ergänze.', '', 'Der Musiksaal ist ' + L + ' von der Kantine.', 'Der Musiksaal ist <b>gegenüber</b> von der Kantine.'),
      aufgaben: ['weg', 'weg'] },
    { t: 'Nach dem Weg fragen: zur oder zum?', kurz: 'Wie komme ich <b>zur</b> Turnhalle? (die → zur) · <b>zum</b> Sekretariat? (der/das → zum)',
      html: () => lead('So fragst du nach dem Weg: <b>Wie komme ich zur … / zum …?</b> Dabei ist <b>zur</b> = zu der und <b>zum</b> = zu dem.') +
        schritte(['Such den <b>Artikel</b> vom Ort: der, die oder das?', '<b>die</b> → <b>zur</b>.', '<b>der</b> oder <b>das</b> → <b>zum</b>.']) +
        tabelle(['die → zur', 'der / das → zum'], [['zur Turnhalle', 'zum Musiksaal (der)'], ['zur Kantine', 'zum Bahnhof (der)'], ['zur Bibliothek', 'zum Sekretariat (das)'], ['zur Bushaltestelle', 'zum Lehrerzimmer (das)']]) +
        trick('Viele Wörter auf <b>-e</b> sind „die“: die Kantine, die Turnhalle, die Bushaltestelle.') +
        achtung('Lern den Artikel immer mit dem Wort: <b>die</b> Bibliothek, <b>der</b> Bahnhof.') +
        soTest('Ergänze: zur oder zum?', '', 'Wie komme ich ' + L + ' Kantine?', 'Wie komme ich <b>zur</b> Kantine?'),
      aufgaben: ['zurzum', 'zurzum'] },
  ],
  karten: {
    uhrzeit: { t: 'Uhrzeit im Alltag', gen: (b) => {
      const h = ganz(1, 11), m = zufall([0, 15, 30, 45]), r = alltag(h, m), bild = uhr(h, m, 160);
      const warum = h + ':' + String(m).padStart(2, '0') + ' = <b>' + r + '</b>' + (m === 30 ? ' – halb sagst du vor der nächsten Stunde.' : '.');
      if (b < 2) return W('Wie spät ist es? Sag es wie im Alltag.', r, [alltag(h, 0), alltag(h, 15), alltag(h, 30), alltag(h, 45), alltag(h - 1, 30), alltag(h + 1, 15), 'halb ' + hw(h)], warum, { bild });
      const kurz = m === 0 ? [r.replace(/ Uhr$/, '').replace(/^ein$/, 'eins')] : [];
      return T('Wie spät ist es? Schreib es wie im Alltag.', [r, 'Es ist ' + r, ...kurz, ...kurz.map((x) => 'Es ist ' + x)], warum, { bild, breit: true, consigne: ['Wie spät ist es? Schreib die Uhrzeit.'] });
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
    rf: [['Mia ist zwölf Jahre alt.', true, 'Im Text: „Ich heiße Mia und bin zwölf Jahre alt.“'], ['Mia wohnt in Portugal.', false, 'Im Text: „Ich wohne in Junglinster.“ Aus Portugal kommt sie nur.'], ['Mia spricht drei Sprachen.', true, 'Im Text: „Portugiesisch, Luxemburgisch und Französisch“ – das sind drei Sprachen.'], ['Der Hip-Hop-Kurs ist am Mittwoch.', false, 'Im Text: „jeden Dienstag gehe ich zum Hip-Hop-Kurs“.'], ['Mias Lieblingsfach ist Mathe.', false, 'Im Text: „Mathe mag ich nicht so gern, mein Lieblingsfach ist Kunst.“'], ['Mia lebt seit sechs Jahren in Luxemburg.', true, 'Im Text: „ich lebe schon sechs Jahre in Luxemburg“.']],
    info: [['Wo wohnt Mia?', 'In Junglinster.', ['In Portugal.', 'In Luxemburg-Stadt.', 'In Echternach.'], ['in Junglinster', 'Junglinster', 'Sie wohnt in Junglinster']], ['Was macht Mia sehr gern?', 'Sie tanzt.', ['Sie zeichnet.', 'Sie spielt Fußball.', 'Sie kocht.'], ['tanzen', 'Sie tanzt', 'Sie tanzt gern', 'Hip-Hop', 'Sie tanzt sehr gern']],
      ['Wann ist der Hip-Hop-Kurs?', 'Am Dienstag.', ['Am Montag.', 'Am Samstag.', 'Jeden Tag.'], ['am Dienstag', 'Dienstag', 'jeden Dienstag']], ['Was ist Mias Lieblingsfach?', 'Kunst.', ['Mathe.', 'Sport.', 'Musik.'], ['Kunst', 'Ihr Lieblingsfach ist Kunst']]] },
  { titel: 'Klassenchat 7P2 · Dienstag', text: 'Ben (15:02): Hey! Training heute um 16 Uhr? · Sara (15:05): Ich kann leider nicht. Ich bin krank. · Ben (15:06): Oh nein! Gute Besserung! · Noah (15:10): Ich komme, aber ein bisschen später. Ich muss zuerst zum Zahnarzt. · Ben (15:11): Kein Problem. Noah, bring bitte den Ball mit!',
    rf: [['Das Training ist um 16 Uhr.', true, 'Im Text: Ben schreibt „Training heute um 16 Uhr?“'], ['Sara kommt zum Training.', false, 'Im Text: Sara schreibt „Ich kann leider nicht.“'], ['Sara ist krank.', true, 'Im Text: Sara schreibt „Ich bin krank.“'], ['Noah kommt nicht.', false, 'Im Text: Noah schreibt „Ich komme, aber ein bisschen später.“'], ['Noah muss zum Zahnarzt.', true, 'Im Text: „Ich muss zuerst zum Zahnarzt.“'], ['Ben bringt den Ball mit.', false, 'Im Text: Ben schreibt „Noah, bring bitte den Ball mit!“ – Noah bringt den Ball.']],
    info: [['Warum kommt Sara nicht?', 'Sie ist krank.', ['Sie hat keine Zeit.', 'Sie muss lernen.', 'Sie ist müde.'], ['Sie ist krank', 'krank', 'weil sie krank ist']], ['Wohin muss Noah zuerst?', 'Zum Zahnarzt.', ['Zum Training.', 'Nach Hause.', 'In die Schule.'], ['zum Zahnarzt', 'Zahnarzt', 'Er muss zum Zahnarzt']],
      ['Was soll Noah mitbringen?', 'Den Ball.', ['Die Schuhe.', 'Eine Flasche Wasser.', 'Nichts.'], ['den Ball', 'Ball', 'einen Ball', 'Er soll den Ball mitbringen']]] },
  { titel: 'Einladung', text: 'Liebe Freundinnen und Freunde, ich werde dreizehn und möchte mit euch feiern! Die Party ist am Samstag, 14. März, von 15 bis 19 Uhr im Jugendhaus. Es gibt Pizza, Saft und Musik. Geschenke sind nicht wichtig – bringt gute Laune mit! Bitte antwortet bis Mittwoch. Eure Amira',
    rf: [['Amira wird dreizehn.', true, 'Im Text: „ich werde dreizehn“ – unterschrieben: Eure Amira.'], ['Die Party ist am Sonntag.', false, 'Im Text: „Die Party ist am Samstag“.'], ['Die Party beginnt um 15 Uhr.', true, 'Im Text: „von 15 bis 19 Uhr“.'], ['Die Party ist bei Amira zu Hause.', false, 'Im Text: Die Party ist „im Jugendhaus“.'], ['Es gibt Pizza.', true, 'Im Text: „Es gibt Pizza, Saft und Musik.“'], ['Man soll bis Freitag antworten.', false, 'Im Text: „Bitte antwortet bis Mittwoch.“']],
    info: [['Wo ist die Party?', 'Im Jugendhaus.', ['Bei Amira zu Hause.', 'In der Schule.', 'Im Park.'], ['im Jugendhaus', 'Jugendhaus', 'Die Party ist im Jugendhaus']], ['Bis wann soll man antworten?', 'Bis Mittwoch.', ['Bis Samstag.', 'Bis 19 Uhr.', 'Bis 14. März.'], ['bis Mittwoch', 'Mittwoch', 'am Mittwoch']],
      ['Wie lange dauert die Party?', 'Vier Stunden.', ['Zwei Stunden.', 'Drei Stunden.', 'Fünf Stunden.'], ['vier Stunden', '4 Stunden', 'vier', '4']]] },
  { titel: 'Ein Tag mit Nele', text: 'Ich stehe um halb sieben auf. Um sieben Uhr frühstücke ich: Brot und Kakao. Der Bus kommt um Viertel nach sieben. Die Schule beginnt um acht Uhr. In der Pause esse ich einen Apfel und rede mit meiner Freundin Jade. Um halb eins essen wir in der Kantine. Am Nachmittag habe ich Sport. Um fünf Uhr bin ich zu Hause und mache meine Hausaufgaben.',
    rf: [['Nele steht um 6:30 Uhr auf.', true, 'Im Text: „um halb sieben“ – das ist 6:30.'], ['Nele trinkt Kakao.', true, 'Im Text: „Brot und Kakao“.'], ['Der Bus kommt um 7:45 Uhr.', false, 'Im Text: „um Viertel nach sieben“ – das ist 7:15.'], ['Die Schule beginnt um acht Uhr.', true, 'Im Text: „Die Schule beginnt um acht Uhr.“'], ['Am Nachmittag hat Nele Mathe.', false, 'Im Text: „Am Nachmittag habe ich Sport.“'], ['Um halb eins isst Nele zu Hause.', false, 'Im Text: „Um halb eins essen wir in der Kantine.“']],
    info: [['Wann kommt der Bus?', 'Um Viertel nach sieben.', ['Um halb sieben.', 'Um acht Uhr.', 'Um Viertel vor acht.'], ['um Viertel nach sieben', 'Viertel nach sieben', '7:15', 'um 7:15', '7:15 Uhr', 'um 7:15 Uhr']], ['Wer ist Jade?', 'Neles Freundin.', ['Neles Schwester.', 'Neles Lehrerin.', 'Neles Mutter.'], ['ihre Freundin', 'Neles Freundin', 'eine Freundin', 'Freundin', 'Sie ist Neles Freundin']],
      ['Was macht Nele um fünf Uhr?', 'Sie macht Hausaufgaben.', ['Sie hat Sport.', 'Sie isst in der Kantine.', 'Sie steht auf.'], ['Hausaufgaben', 'Sie macht ihre Hausaufgaben', 'Sie macht Hausaufgaben', 'Hausaufgaben machen']]] },
  { titel: 'Pinnwand im Jugendhaus', text: 'Suche Leute für eine Band! Ich heiße Malik, ich bin vierzehn und spiele Gitarre. Wir brauchen noch eine Sängerin oder einen Sänger und jemanden für das Schlagzeug. Wir proben jeden Freitag um 17 Uhr im Jugendhaus. Du musst nicht perfekt sein – Spaß ist wichtig! Schreib mir einen Zettel und gib ihn Herrn Lenz im Jugendhaus.',
    rf: [['Malik spielt Schlagzeug.', false, 'Im Text: „ich … spiele Gitarre“. Für das Schlagzeug sucht die Band noch jemanden.'], ['Die Band sucht eine Sängerin oder einen Sänger.', true, 'Im Text: „Wir brauchen noch eine Sängerin oder einen Sänger“.'], ['Die Band probt am Freitag.', true, 'Im Text: „Wir proben jeden Freitag um 17 Uhr“.'], ['Man muss perfekt singen können.', false, 'Im Text: „Du musst nicht perfekt sein“.'], ['Malik ist vierzehn Jahre alt.', true, 'Im Text: „ich bin vierzehn“.'], ['Die Proben sind in der Schule.', false, 'Im Text: Die Band probt „im Jugendhaus“.']],
    info: [['Welches Instrument spielt Malik?', 'Gitarre.', ['Schlagzeug.', 'Klavier.', 'Geige.'], ['Gitarre', 'Er spielt Gitarre', 'die Gitarre']], ['Wann probt die Band?', 'Am Freitag um 17 Uhr.', ['Am Montag um 17 Uhr.', 'Am Freitag um 7 Uhr.', 'Jeden Tag.'], ['am Freitag', 'Freitag', 'am Freitag um 17 Uhr', 'jeden Freitag', 'jeden Freitag um 17 Uhr', 'Freitag um 17 Uhr']],
      ['Was ist wichtig?', 'Spaß.', ['Perfekt sein.', 'Eine Gitarre.', 'Pünktlich sein.'], ['Spaß', 'Spaß ist wichtig']]] },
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
        schritte(['Lies zuerst die <b>Frage</b> oder den Satz.', 'Such im Text das <b>Schlüsselwort</b>. Das ist das wichtigste Wort der Frage: ein Name, eine Zahl, ein Tag.', 'Lies den Satz im Text <b>genau</b> und vergleiche.']) +
        kasten(TEXTE[0]) +
        achtung('Nicht raten! Die Antwort steht immer im Text.') +
        soTest('Lies den Text. Richtig oder falsch?', '', '„Mia wohnt in Portugal.“', '<b>falsch</b> – sie kommt aus Portugal, aber sie wohnt in Junglinster.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Richtig oder falsch: auf kleine Wörter achten', kurz: 'Achte auf <b>Zahlen, Tage, Namen</b> und auf <b>nicht / kein</b>.',
      html: () => lead('Falsche Sätze sehen fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders.') +
        schritte(['Such die passende Stelle im Text.', 'Vergleiche genau: <b>Zahlen, Tage, Namen</b> und <b>nicht / kein</b>.', 'Stimmt <b>alles</b>? → richtig. Ist ein Teil anders? → falsch.']) +
        regeln(['Text: „jeden <b>Dienstag</b>“ – Satz: „am <b>Mittwoch</b>“ → falsch', 'Text: „Mathe mag ich <b>nicht</b> so gern“ – Satz: „Ihr Lieblingsfach ist Mathe“ → falsch']) +
        achtung('Andere Wörter mit gleichem Sinn sind <b>richtig</b>: „drei Sprachen“ = Portugiesisch, Luxemburgisch und Französisch.') +
        soTest('Lies den Text. Richtig oder falsch?', '', '„Der Hip-Hop-Kurs ist am Mittwoch.“', '<b>falsch</b> – im Text steht: jeden Dienstag.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Wo?</b> → Ort · <b>Wann?</b> → Zeit · <b>Wer?</b> → Person · <b>Warum?</b> → Grund. Antworte kurz.',
      html: () => lead('Das <b>Fragewort</b> sagt dir, was du im Text suchst.') +
        tabelle(['Fragewort', 'du suchst', 'Beispiel'], [['Wo?', 'einen Ort', 'In Junglinster.'], ['Wann?', 'einen Tag, eine Uhrzeit', 'Am Dienstag.'], ['Wer?', 'eine Person', 'Neles Freundin.'], ['Was?', 'eine Sache, eine Tätigkeit', 'Sie tanzt.'], ['Warum?', 'einen Grund', 'Sie ist krank.'], ['Wohin?', 'ein Ziel', 'Zum Zahnarzt.']]) +
        schritte(['Lies das <b>Fragewort</b>: Was suchst du?', 'Such das Schlüsselwort im Text.', 'Schreib eine <b>kurze</b> Antwort. Ein paar Wörter reichen.']) +
        achtung('Bei „<b>Wie lange?</b>“ musst du manchmal rechnen: von 15 bis 19 Uhr = <b>vier Stunden</b>.') +
        soTest('Lies den Text. Beantworte die Fragen.', '', 'Warum kommt Sara nicht?', '<b>Sie ist krank.</b>'),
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

// ---------- Etappe 7: Mein Text – sich vorstellen ----------
const E7 = {
  id: 'text', t: 'Mein Text: Ich stelle mich vor', sy: '✍️', farbe: '#2fd3a0', ex: 'Teil 7', punkte: 8,
  imTest: [['Stell dich vor. Schreib acht ganze Sätze: Name, Alter, Wohnort, Herkunft, Sprachen, Hobby, was du gut kannst, Lieblingsfach.']],
  regeln: [{ t: 'So stellst du dich vor', kurz: '',
    html: () => lead('Im Test schreibst du einen kurzen Text über dich. Hier baust du ihn <b>einmal</b> – dann lernst du ihn, bis er sitzt.') +
      textKasten('Beispiel: Sam stellt sich vor', 'Ich heiße Sam. Ich bin dreizehn Jahre alt. Ich wohne in Junglinster. Ich komme aus Ettelbrück. Ich spreche Luxemburgisch, Französisch und Deutsch. Ich spiele gern Basketball. Ich kann gut zeichnen. Mein Lieblingsfach ist Sport.') +
      schritte(['Lies die Frage: Wie heißt du?', 'Nimm den Satzanfang: Ich heiße …', 'Ergänze mit deinen Wörtern: Ich heiße Sam.', 'Prüfe: <b>Großbuchstabe</b> am Anfang? <b>Punkt</b> am Ende? Bei <b>ich</b> endet das Verb auf <b>-e</b> (ich wohne) – aber: ich <b>bin</b>, ich <b>kann</b>.']) +
      achtung('<b>Namen</b> und <b>Orte</b> schreibst du groß: Sam, Junglinster. Du darfst auch einen ausgedachten Namen oder Ort nehmen. Deine Adresse oder Handynummer gehören <b>nicht</b> in den Text.') }],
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
