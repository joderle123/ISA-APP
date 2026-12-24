// Prüfungs-Training Deutsch · Modul 3 „Andere Länder, andere Sitten“ (≈ A2.1: Länder, Essen und Trinken, Kleidung, früher und heute)
// Inhalte: Modulheft tools/hefte/inhalt/deutsch-m3.mjs (Brief und Anrede, Kleidung und Adjektive, ein/der, Steigerung,
// Rezept und höflich bestellen, müssen/dürfen, Präteritum war/hatte und musste/durfte/konnte/wollte, vor/seit/in/nach, Feste).
// 7 Etappen = 7 Teile des Tests, zusammen 60 Punkte. Stufe 0 = antippen, Stufe 1 = antippen oder Kacheln, ab Stufe 2 = selbst schreiben.
// Personen und Texte: ausgedacht.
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
const vorn = (satz, w) => (/(^|[.:!?] )___/.test(satz) ? gross(w) : w);   // Lücke am Satzanfang → groß

// ---------- Etappe 1: Kleidung und Adjektive ----------
const KLEIDUNG = [['Pullover', 'der'], ['Rock', 'der'], ['Schal', 'der'], ['Mantel', 'der'], ['Gürtel', 'der'], ['Jacke', 'die'], ['Hose', 'die'], ['Mütze', 'die'], ['Jeans', 'die'], ['Bluse', 'die'],
  ['Kapuze', 'die'], ['T-Shirt', 'das'], ['Kleid', 'das'], ['Hemd', 'das'], ['Trikot', 'das']];
// [Satz, Adjektiv, richtig]
const ADJ = [['Die Jacke ist ___.', 'gelb', 'gelb'], ['Ich nehme die ___ Jacke.', 'gelb', 'gelbe'], ['Das Kleid ist ___.', 'rot', 'rot'], ['Das ___ Kleid kostet 30 Euro.', 'rot', 'rote'],
  ['Der ___ Pullover ist sehr weich.', 'blau', 'blaue'], ['Der Pullover ist ___.', 'blau', 'blau'], ['Die Schuhe sind ___.', 'bequem', 'bequem'], ['Die ___ Jeans ist im Angebot.', 'weit', 'weite'],
  ['Das T-Shirt ist zu ___.', 'klein', 'klein'], ['Ich kaufe das ___ T-Shirt.', 'grün', 'grüne'], ['Die Regenjacke ist ___.', 'leicht', 'leicht'], ['Der ___ Rucksack gehört Mia.', 'schwarz', 'schwarze'],
  ['Die Mütze ist schön ___.', 'warm', 'warm'], ['Mia probiert die ___ Hose an.', 'weiß', 'weiße']];
// [unbestimmt, bestimmt, Satz 1, Satz 2]
const EINDER = [['eine', 'Die', 'Ich suche ___ Jacke.', 'Jacke soll gelb sein.'], ['einen', 'Der', 'Mia kauft ___ Pullover.', 'Pullover ist blau.'], ['ein', 'Das', 'Ben hat ___ Fahrrad bekommen.', 'Fahrrad ist rot.'],
  ['eine', 'Die', 'Im Prospekt ist ___ Regenjacke.', 'Regenjacke kostet 39 Euro.'], ['einen', 'Der', 'Ich sehe ___ Hund.', 'Hund ist sehr groß.'], ['ein', 'Das', 'Lina hat ___ neues Handy.', 'Handy ist super.'],
  ['eine', 'Die', 'Yusuf kauft ___ Tasche.', 'Tasche ist sehr leicht.'], ['einen', 'Der', 'Oma hat ___ Kuchen gebacken.', 'Kuchen ist sehr lecker.']];
// [Satz, richtig, falsch]
const GP = [['Die Farbe ist super. Die Jacke ___ mir.', 'gefällt', 'passt'], ['Die Schuhe sind zu groß. Sie ___ mir nicht.', 'passen', 'gefallen'], ['Größe M ist perfekt. Die Jacke ___ mir.', 'passt', 'gefällt'],
  ['Rot finde ich schön. Das Kleid ___ mir.', 'gefällt', 'passt'], ['Die Hose ist zu klein. Sie ___ mir nicht.', 'passt', 'gefällt'], ['Das Muster finde ich hässlich. Das T-Shirt ___ mir nicht.', 'gefällt', 'passt'],
  ['Die Ärmel sind zu kurz. Die Jacke ___ mir nicht.', 'passt', 'gefällt'], ['Die Turnschuhe sind so cool! Sie ___ mir sehr.', 'gefallen', 'passen'], ['Größe 38 ist richtig. Die Schuhe ___ mir.', 'passen', 'gefallen']];
const E1 = {
  id: 'kleidung', t: 'Kleidung und Adjektive', sy: '👕', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 8,
  imTest: [['Ergänze den Artikel.'], ['Ergänze die Adjektive.'], ['Ergänze: ein/eine oder der/die/das?']],
  regeln: [
    { t: 'Kleidung: der, die, das', kurz: '<b>der</b> Pullover, Rock, Schal · <b>die</b> Jacke, Hose, Mütze · <b>das</b> T-Shirt, Kleid, Hemd – lern jedes Wort mit Artikel.',
      html: () => lead('Der <b>Artikel</b> steht vor dem Nomen: <b>der</b>, <b>die</b> oder <b>das</b>. Bei vielen Wörtern musst du ihn auswendig wissen. Darum lernst du jedes Nomen <b>mit</b> Artikel.') +
        schritte(['Lies das Nomen: Jacke.', 'Denk an deine Lernliste: <b>die</b> Jacke.', 'Du weißt es nicht? Wörter auf <b>-e</b> sind oft „die“: die Jacke, die Hose, die Mütze.']) +
        tabelle(['der', 'die', 'das'], [['der Pullover', 'die Jacke', 'das T-Shirt'], ['der Rock', 'die Hose', 'das Kleid'], ['der Schal', 'die Mütze', 'das Hemd'], ['der Mantel', 'die Jeans', 'das Trikot'], ['der Gürtel', 'die Bluse', '']]) +
        achtung('<b>die</b> Jeans ist <b>eine</b> Hose – auch wenn das Wort wie viele klingt.') +
        soTest('Ergänze den Artikel.', '', L + ' Pullover ist neu.', '<b>Der</b> Pullover ist neu.'),
      aufgaben: ['wort', 'wort'] },
    { t: 'Adjektive: mit oder ohne Endung', kurz: 'Nach <b>sein</b> ohne Endung: Die Jacke ist <b>gelb</b>. · Vor dem Nomen mit Endung: die <b>gelbe</b> Jacke.',
      html: () => lead('Ein <b>Adjektiv</b> sagt, <b>wie</b> etwas ist: gelb, leicht, bequem. Probe: <i>Wie ist die Jacke?</i> – gelb. Wo das Adjektiv steht, entscheidet über die Endung.') +
        schritte(['Schau, wo die Lücke steht.', 'Nach <b>ist / sind</b> (auch: ist zu …, ist schön …) → <b>keine</b> Endung: Die Jacke ist gelb.', 'Zwischen <b>der / die / das</b> und dem Nomen → Endung <b>-e</b>: die gelb<b>e</b> Jacke.']) +
        tabelle(['nach sein: keine Endung', 'vor dem Nomen: -e'], [['Die Jacke ist gelb.', 'die gelb<b>e</b> Jacke'], ['Der Pullover ist blau.', 'der blau<b>e</b> Pullover'], ['Das Kleid ist rot.', 'das rot<b>e</b> Kleid']]) +
        achtung('<b>zu</b> + Adjektiv heißt: nicht gut. Die Jacke ist <b>zu</b> klein. Auch hier: keine Endung.') +
        soTest('Ergänze die Adjektive.', '', 'Ich nehme die ' + L + ' Jacke. (gelb)', 'Ich nehme die <b>gelbe</b> Jacke.'),
      aufgaben: ['adjEnd', 'adjEnd', 'adjEnd'] },
    { t: 'ein oder der?', kurz: 'Neu: Ich suche <b>eine</b> Jacke. · Schon bekannt: <b>Die</b> Jacke soll gelb sein.',
      html: () => lead('<b>ein / eine</b> sagst du, wenn ein Ding <b>neu</b> im Gespräch ist. <b>der / die / das</b> sagst du, wenn alle das Ding schon <b>kennen</b>.') +
        schritte(['Kommt das Ding zum <b>ersten</b> Mal vor? → ein / eine.', 'Kommt es zum <b>zweiten</b> Mal vor? → der / die / das.', 'Nach <b>kaufen, haben, suchen, sehen</b> wird bei der-Wörtern aus ein → <b>einen</b>.']) +
        tabelle(['', 'neu', 'nach kaufen, haben …', 'bekannt'], [['der Pullover', 'ein Pullover', '<b>einen</b> Pullover', 'der Pullover'], ['die Jacke', 'eine Jacke', 'eine Jacke', 'die Jacke'], ['das Kleid', 'ein Kleid', 'ein Kleid', 'das Kleid']]) +
        regeln(['Mia kauft <b>einen</b> Pullover. <b>Der</b> Pullover ist blau.']) +
        achtung('Am Satzanfang schreibst du groß: <b>Die</b> Jacke soll gelb sein.') +
        soTest('Ergänze: ein/eine oder der/die/das?', '', 'Ich suche ' + L + ' Jacke. ' + L + ' Jacke soll gelb sein.', 'Ich suche <b>eine</b> Jacke. <b>Die</b> Jacke soll gelb sein.'),
      aufgaben: ['einDer', 'einDer'] },
    { t: 'gefallen oder passen?', kurz: 'Die Jacke <b>gefällt</b> mir. (Ich finde sie schön.) · Die Jacke <b>passt</b> mir. (Die Größe ist richtig.)',
      html: () => lead('Zwei Verben, die man oft verwechselt: <b>gefallen</b> und <b>passen</b>.') +
        schritte(['Lies den Satz davor: Geht es um Farbe, Muster, schön oder hässlich? → <b>gefallen</b>.', 'Geht es um die Größe (zu groß, zu klein, Größe M)? → <b>passen</b>.', 'Ein Ding → gefällt / passt. Mehrere Dinge (die Schuhe) → gefallen / passen.']) +
        tabelle(['Verb', 'Bedeutung', 'Beispiel'], [['gefallen', 'Ich finde es schön.', 'Die Farbe ist super. Die Jacke <b>gefällt</b> mir.'], ['passen', 'Die Größe ist richtig.', 'Größe M ist perfekt. Die Jacke <b>passt</b> mir.']]) +
        achtung('Mit „nicht“ bleibt das Verb gleich: Die Hose ist zu klein. Sie <b>passt</b> mir <b>nicht</b>.') +
        soTest('Ergänze: gefallen oder passen?', '', 'Die Schuhe sind zu groß. Sie ' + L + ' mir nicht.', 'Sie <b>passen</b> mir nicht.'),
      aufgaben: ['gefPass', 'gefPass'] },
  ],
  karten: {
    wort: { t: 'Kleidung mit Artikel', gen: (b) => {
      const [n, a] = zufall(KLEIDUNG), warum = '<b>' + a + ' ' + n + '</b>';
      if (b < 2) return W('Welcher Artikel? ' + L + ' ' + n, a, [], warum, { optionen: ['der', 'die', 'das'], consigne: ['Ergänze den Artikel.'] });
      return TL('Schreib den Artikel.', '___ ' + n, a, warum, { breit: false, consigne: ['Ergänze den Artikel.'] });
    } },
    adjEnd: { t: 'Adjektiv: mit oder ohne Endung', gen: (b) => {
      const [s, a, r] = zufall(ADJ), vorNomen = r !== a;
      const warum = (vorNomen ? 'Vor dem Nomen mit der/die/das: Endung <b>-e</b>' : 'Nach <b>sein</b> hat das Adjektiv <b>keine Endung</b>') + ': <b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W(lueckeSatz(s) + ' <small>(' + a + ')</small>', r, [a, a + 'e', a + 'en', a + 'er'], warum, { consigne: ['Ergänze die Adjektive.'] });
      return TL('Ergänze das Adjektiv <b>' + a + '</b> – mit oder ohne Endung?', s, r, warum, { consigne: ['Ergänze die Adjektive.'] });
    } },
    einDer: { t: 'ein oder der?', gen: (b) => {
      const [e, d, s1, s2] = zufall(EINDER), r = e + ' … ' + d, ganz2 = s1.replace('___', e) + ' ' + d + ' ' + s2;
      const warum = 'Zuerst ist das Ding neu → <b>' + e + '</b>. Danach ist es bekannt → <b>' + d + '</b>: ' + esc(ganz2);
      if (b < 2) return W(lueckeSatz(s1) + ' ' + L + ' ' + esc(s2), r, [d.toLowerCase() + ' … ' + gross(e), e + ' … ' + gross(e)], warum, { consigne: ['Ergänze: ein/eine oder der/die/das?'] });
      return TL('Ergänze den Artikel. Das Ding ist jetzt schon bekannt.', s1.replace('___', e) + ' ___ ' + s2, d, warum, { consigne: ['Ergänze: ein/eine oder der/die/das?'] });
    } },
    gefPass: { t: 'gefallen oder passen?', gen: (b) => {
      const [s, r, f] = zufall(GP), warum = (/gef/.test(r) ? 'Ich finde es schön → <b>gefallen</b>' : 'Es geht um die Größe → <b>passen</b>') + ': <b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W(lueckeSatz(s), r, [f], warum, { optionen: mischen([r, f]) });
      return TL('Ergänze <b>gefallen</b> oder <b>passen</b> in der richtigen Form.', s, r, warum, { consigne: ['Ergänze: gefallen oder passen?'] });
    } },
  },
  test: () => [['wort', 1], ['wort', 1], ['adjEnd', 1], ['adjEnd', 1], ['adjEnd', 1], ['einDer', 1], ['einDer', 1], ['gefPass', 1]],
};

// ---------- Etappe 2: Vergleichen ----------
// [Satz, Grundform, Komparativ, falsche]
// gut, viel, gern, hoch kommen erst in Regel 3 (für ① Lernen: komp@regel, sup@regel)
const VIER_UNREG = ['gut', 'viel', 'gern', 'hoch'];
const KOMP = [['Der Gepard ist ___ als ein Auto in der Stadt.', 'schnell', 'schneller', ['mehr schnell', 'am schnellsten', 'schnell']], ['Der Blauwal ist ___ als ein Bus.', 'lang', 'länger', ['langer', 'mehr lang', 'am längsten']],
  ['Im Kaufhaus sind die Kopfhörer ___ als im Elektroladen.', 'billig', 'billiger', ['mehr billig', 'billig', 'am billigsten']], ['Die Giraffe ist ___ als der Elefant.', 'groß', 'größer', ['großer', 'mehr groß', 'am größten']],
  ['Mein Opa ist ___ als meine Oma.', 'alt', 'älter', ['alter', 'mehr alt', 'am ältesten']], ['Im Juli ist es ___ als im März.', 'warm', 'wärmer', ['warmer', 'mehr warm', 'am wärmsten']],
  ['Die rote Jacke ist ___ als die blaue.', 'teuer', 'teurer', ['teuer', 'mehr teuer', 'am teuersten']], ['Ein Faultier ist ___ als eine Katze.', 'langsam', 'langsamer', ['langsam', 'mehr langsam', 'am langsamsten']],
  ['Mein Bruder ist ___ als ich.', 'jung', 'jünger', ['junger', 'mehr jung', 'am jüngsten']], ['Der Elefant ist ___ als ein Auto.', 'schwer', 'schwerer', ['schwer', 'mehr schwer', 'am schwersten']],
  ['Die Giraffe ist ___ als das Zebra.', 'hoch', 'höher', ['hocher', 'hoher', 'am höchsten']], ['Pizza finde ich ___ als Salat.', 'gut', 'besser', ['guter', 'mehr gut', 'am besten']],
  ['Ich spiele ___ Fußball als Tennis.', 'gern', 'lieber', ['gerner', 'mehr gern', 'am liebsten']]];
const SUP = [['Der Gepard läuft am ___.', 'schnell', 'schnellsten', ['schnellste', 'schneller', 'schnellen']], ['Der Gepard ist das ___ Landtier.', 'schnell', 'schnellste', ['schnellsten', 'schneller', 'schnellstes']],
  ['Die Giraffe ist das ___ Tier.', 'hoch', 'höchste', ['hochste', 'höchsten', 'höchstes']], ['Der Blauwal ist das ___ Tier der Welt.', 'groß', 'größte', ['größten', 'großste', 'größeste']],
  ['Im Online-Shop sind die Kopfhörer am ___.', 'billig', 'billigsten', ['billigste', 'billiger', 'billigen']], ['Das Faultier ist das ___ Tier im Text.', 'langsam', 'langsamste', ['langsamsten', 'langsamer', 'langsamstes']],
  ['Pizza esse ich am ___.', 'gern', 'liebsten', ['gernsten', 'gernste', 'liebste']], ['Das Kaufhaus finde ich am ___.', 'gut', 'besten', ['gutesten', 'beste', 'guten']],
  ['Der Elefant ist das ___ Landtier.', 'schwer', 'schwerste', ['schwersten', 'schwerer', 'schwerstes']], ['Wer ist in deiner Familie am ___?', 'alt', 'ältesten', ['ältsten', 'alten', 'älteste']],
  ['Mein kleiner Bruder ist am ___.', 'jung', 'jüngsten', ['jungsten', 'jüngste', 'jünger']]];
const ALSWIE = [['Die Giraffe ist größer ___ der Elefant.', 'als'], ['Mein Bruder ist so alt ___ ich – wir sind Zwillinge!', 'wie'], ['Online ist es billiger ___ im Laden.', 'als'], ['Die rote Jacke ist so teuer ___ die blaue.', 'wie'],
  ['Der Gepard ist schneller ___ ein Auto in der Stadt.', 'als'], ['Lina ist genauso groß ___ Mia.', 'wie'], ['Im Winter ist es kälter ___ im Sommer.', 'als'], ['Ein Elefant wiegt so viel ___ vier Autos.', 'wie'],
  ['Ich lese lieber ___ mein Bruder.', 'als'], ['Die Jeans ist nicht so bequem ___ die Jogginghose.', 'wie']];
// [Grundform, Komparativ, Superlativ]
const STEIG = [['klein', 'kleiner', 'am kleinsten'], ['teuer', 'teurer', 'am teuersten'], ['alt', 'älter', 'am ältesten'], ['gut', 'besser', 'am besten'], ['groß', 'größer', 'am größten'], ['viel', 'mehr', 'am meisten'],
  ['gern', 'lieber', 'am liebsten'], ['hoch', 'höher', 'am höchsten'], ['lang', 'länger', 'am längsten'], ['schnell', 'schneller', 'am schnellsten'], ['warm', 'wärmer', 'am wärmsten'], ['kurz', 'kürzer', 'am kürzesten'],
  ['billig', 'billiger', 'am billigsten'], ['jung', 'jünger', 'am jüngsten']];
const E2 = {
  id: 'vergleich', t: 'Vergleichen', sy: '🐆', farbe: '#ffd166', ex: 'Teil 2', punkte: 8,
  imTest: [['Ergänze den Komparativ oder den Superlativ.'], ['Ergänze: als oder wie?'], ['Ergänze die Tabelle.']],
  regeln: [
    { t: 'Der Komparativ: -er … als', kurz: 'schnell → schnell<b>er</b> · groß → gr<b>ö</b>ß<b>er</b> · Der Gepard ist schnell<b>er als</b> ein Auto.',
      html: () => lead('Mit dem <b>Komparativ</b> vergleichst du zwei Dinge: Der Gepard ist schnell<b>er als</b> ein Auto.') +
        schritte(['Nimm das Adjektiv: schnell.', 'Häng <b>-er</b> an: schneller. Kurze Wörter mit a, o, u bekommen oft einen Umlaut: groß → gr<b>ö</b>ßer.', 'Danach kommt <b>als</b>: schneller als ein Auto.']) +
        tabelle(['Grundform', 'Komparativ (+ er)'], [['schnell', 'schnell<b>er</b>'], ['billig', 'billig<b>er</b>'], ['groß', 'gr<b>ö</b>ß<b>er</b>'], ['lang', 'l<b>ä</b>ng<b>er</b>'], ['alt', '<b>ä</b>lt<b>er</b>'], ['teuer', 'teu<b>rer</b>']]) +
        achtung('Nie „mehr schnell“. Immer: schnell<b>er</b>. Umlaut auch bei jung → j<b>ü</b>nger, warm → w<b>ä</b>rmer.') +
        soTest('Ergänze den Komparativ.', '', 'Der Blauwal ist ' + L + ' als ein Bus. (lang)', 'Der Blauwal ist <b>länger</b> als ein Bus.'),
      aufgaben: ['komp@regel', 'komp@regel'] },
    { t: 'Der Superlativ: am …sten', kurz: 'am schnell<b>sten</b> · am gr<b>ö</b>ß<b>ten</b> · vor dem Nomen: das schnell<b>ste</b> Tier',
      html: () => lead('Mit dem <b>Superlativ</b> sagst du, wer der Erste ist – der Champion.') +
        schritte(['Steht <b>am</b> vor der Lücke? → am …<b>sten</b>: am schnellsten.', 'Steht <b>der / die / das</b> davor und danach ein Nomen? → …<b>ste</b>: das schnell<b>ste</b> Tier.', 'Den Umlaut nimmst du wie beim Komparativ: groß → am gr<b>ö</b>ßten.']) +
        tabelle(['Grundform', 'Komparativ', 'Superlativ'], [['schnell', 'schneller', 'am schnell<b>sten</b>'], ['groß', 'größer', 'am größ<b>ten</b>'], ['alt', 'älter', 'am ält<b>esten</b>'], ['billig', 'billiger', 'am billig<b>sten</b>']]) +
        achtung('Nach <b>t</b> und <b>z</b> kommt ein <b>e</b> dazu: am ält<b>e</b>sten, am kürz<b>e</b>sten. Aber: am grö<b>ß</b>ten.') +
        soTest('Ergänze den Komparativ oder den Superlativ.', '', 'Der Gepard läuft am ' + L + '. (schnell)', 'Der Gepard läuft am <b>schnellsten</b>.'),
      aufgaben: ['sup@regel', 'sup@regel'] },
    { t: 'Unregelmäßig: gut, viel, gern, hoch', kurz: 'gut – <b>besser</b> – am <b>besten</b> · viel – <b>mehr</b> – am <b>meisten</b> · gern – <b>lieber</b> – am <b>liebsten</b> · hoch – <b>höher</b> – am <b>höchsten</b>',
      html: () => lead('Vier wichtige Adjektive sind ganz anders. Die lernst du auswendig.') +
        schritte(['Ist das Wort <b>gut, viel, gern</b> oder <b>hoch</b>? Dann nimm die Tabelle.', 'Sprich die Reihe laut: gut – besser – am besten.', 'Schreib die passende Form in die Lücke.']) +
        tabelle(['Grundform', 'Komparativ', 'Superlativ'], [['gut', '<b>besser</b>', 'am <b>besten</b>'], ['viel', '<b>mehr</b>', 'am <b>meisten</b>'], ['gern', '<b>lieber</b>', 'am <b>liebsten</b>'], ['hoch', '<b>höher</b>', 'am <b>höchsten</b>']]) +
        achtung('Nicht: „guter“, „am gutesten“, „gerner“. Richtig: <b>besser</b>, <b>am besten</b>, <b>lieber</b>.') +
        soTest('Ergänze die Tabelle.', '', 'gut – ' + L + ' – am besten', '<b>besser</b>'),
      aufgaben: ['reihe', 'reihe'] },
    { t: 'als oder wie?', kurz: 'anders: größer <b>als</b> … · gleich: so groß <b>wie</b> …',
      html: () => lead('Beim Vergleichen fragst du: Sind die zwei Dinge <b>gleich</b> oder <b>anders</b>?') +
        schritte(['Steht vor der Lücke ein Komparativ (größer, lieber)? → <b>als</b>.', 'Steht vor der Lücke <b>so</b> oder <b>genauso</b> + Adjektiv? → <b>wie</b>.', 'Auch „<b>nicht so</b> … wie“ hat <b>wie</b>.']) +
        tabelle(['', 'Beispiel'], [['anders → Komparativ + <b>als</b>', 'Die Giraffe ist größ<b>er als</b> der Elefant.'], ['gleich → <b>so</b> … <b>wie</b>', 'Mein Bruder ist <b>so</b> alt <b>wie</b> ich.'], ['nicht gleich → <b>nicht so</b> … <b>wie</b>', 'Die Jeans ist <b>nicht so</b> bequem <b>wie</b> die Jogginghose.']]) +
        achtung('Nach dem Komparativ (-er) steht immer <b>als</b> – nicht „wie“: größer <b>als</b> ich.') +
        soTest('Ergänze: als oder wie?', '', 'Lina ist genauso groß ' + L + ' Mia.', 'Lina ist genauso groß <b>wie</b> Mia.'),
      aufgaben: ['alsWie', 'alsWie'] },
  ],
  karten: {
    komp: { t: 'Komparativ', gen: (b, thema) => {
      const [s, g, r, f] = zufall(thema === 'regel' ? KOMP.filter((x) => !VIER_UNREG.includes(x[1])) : KOMP), warum = g + ' → <b>' + r + '</b>: ' + esc(s.replace('___', r));
      if (b < 2) return W(lueckeSatz(s) + ' <small>(Komparativ von ' + g + ')</small>', r, f, warum, { consigne: ['Ergänze den Komparativ oder den Superlativ.'] });
      return TL('Ergänze den Komparativ von <b>' + g + '</b>.', s, r, warum, { consigne: ['Ergänze den Komparativ oder den Superlativ.'] });
    } },
    sup: { t: 'Superlativ', gen: (b, thema) => {
      const [s, g, r, f] = zufall(thema === 'regel' ? SUP.filter((x) => !VIER_UNREG.includes(x[1])) : SUP), warum = g + ' → <b>' + (/^am /.test(s.split('___')[0].slice(-3)) ? 'am ' : '') + r + '</b>: ' + esc(s.replace('___', r));
      if (b < 2) return W(lueckeSatz(s) + ' <small>(Superlativ von ' + g + ')</small>', r, f, warum, { consigne: ['Ergänze den Komparativ oder den Superlativ.'] });
      return TL('Ergänze den Superlativ von <b>' + g + '</b>.', s, r, warum, { consigne: ['Ergänze den Komparativ oder den Superlativ.'] });
    } },
    alsWie: { t: 'als oder wie?', gen: (b) => {
      const [s, r] = zufall(ALSWIE), warum = (r === 'als' ? 'Die Dinge sind anders (Komparativ) → <b>als</b>' : 'Die Dinge sind gleich (so … wie) → <b>wie</b>') + ': ' + esc(s.replace('___', r));
      if (b < 2) return W(lueckeSatz(s), r, [], warum, { optionen: ['als', 'wie'], consigne: ['Ergänze: als oder wie?'] });
      return TL('Ergänze: <b>als</b> oder <b>wie</b>?', s, r, warum, { consigne: ['Ergänze: als oder wie?'] });
    } },
    reihe: { t: 'Grundform – Komparativ – Superlativ', gen: (b) => {
      const [g, k, s] = zufall(STEIG), sup = Math.random() < 0.5, r = sup ? s : k, warum = g + ' – ' + k + ' – ' + s;
      const f = sup ? ['am ' + g + 'sten', 'am ' + g + 'esten', 'am meisten ' + g, k] : [g.endsWith('er') ? '' : g + 'er', 'mehr ' + g, s].filter(Boolean);
      if (b < 2) return W('<b>' + g + '</b> – ' + (sup ? k + ' – ' + L : L + ' – ' + s), r, f.filter((x) => x !== r), warum, { consigne: ['Ergänze die Tabelle.'] });
      return T('Ergänze die Steigerung von <b>' + g + '</b>.', r, warum, sup ? { vor: g + ' – ' + k + ' –', consigne: ['Ergänze die Tabelle.'] } : { vor: g + ' –', nach: '– ' + s, consigne: ['Ergänze die Tabelle.'] });
    } },
  },
  test: () => [['komp', 1], ['komp', 1], ['sup', 1], ['sup', 1], ['alsWie', 1], ['alsWie', 1], ['reihe', 1], ['reihe', 1]],
  spiel: { t: 'Vergleichs-Blitz', sy: '🐆', was: 'größer, am größten, als oder wie? Tipp schnell die richtige Form.', karten: ['komp', 'alsWie', 'reihe'] },
};

// ---------- Etappe 3: Regeln – müssen und dürfen ----------
const MOD = { dürfen: { ich: 'darf', du: 'darfst', er: 'darf', sie: 'darf', man: 'darf', wir: 'dürfen', ihr: 'dürft', 'sie (viele)': 'dürfen' },
  müssen: { ich: 'muss', du: 'musst', er: 'muss', sie: 'muss', man: 'muss', wir: 'müssen', ihr: 'müsst', 'sie (viele)': 'müssen' },
  sollen: { ich: 'soll', du: 'sollst', er: 'soll', sie: 'soll', man: 'soll', wir: 'sollen', ihr: 'sollt', 'sie (viele)': 'sollen' } };
// [Satz, Person, Modalverb]
const MFORM = [['Hier ___ man nicht rauchen.', 'man', 'dürfen'], ['Wir ___ die Küche aufräumen.', 'wir', 'müssen'], ['___ ich mein Handy benutzen?', 'ich', 'dürfen'], ['Du ___ nichts bezahlen.', 'du', 'müssen'],
  ['Ihr ___ eure Musik mitbringen.', 'ihr', 'dürfen'], ['Nach 20 Uhr ___ ihr leiser sein.', 'ihr', 'müssen'], ['Jede Gruppe ___ 20 Minuten Kicker spielen.', 'sie', 'dürfen'], ['Lina ___ heute früh nach Hause gehen.', 'sie', 'müssen'],
  ['Du ___ leise sein, sagt die Lehrerin.', 'du', 'sollen'], ['Die Kinder ___ im Schulgebäude nicht rennen.', 'sie (viele)', 'dürfen'], ['___ du heute lange aufbleiben?', 'du', 'dürfen'],
  ['Ich ___ jeden Tag mein Zimmer aufräumen.', 'ich', 'müssen'], ['Wir ___ in der Bibliothek leise sein.', 'wir', 'sollen']];
// [Satz mit Hinweis, richtig, falsch, Bedeutung]
const BEDEUT = [['Nach dem Kochen ___ ihr die Küche aufräumen. Das ist Pflicht.', 'müsst', 'dürft', 'Pflicht → müssen'], ['Ihr ___ die Spülmaschine benutzen. Das ist erlaubt.', 'dürft', 'müsst', 'Erlaubnis → dürfen'],
  ['Im Auto ___ du einen Gurt tragen. Das ist Pflicht.', 'musst', 'darfst', 'Pflicht → müssen'], ['In der Pause ___ wir Wasser trinken. Das ist erlaubt.', 'dürfen', 'müssen', 'Erlaubnis → dürfen'],
  ['Man ___ pünktlich sein. Das ist eine Regel.', 'muss', 'darf', 'Regel, Pflicht → müssen'], ['Leonie ___ ihr eigenes Pausenbrot mitbringen. Das ist erlaubt.', 'darf', 'muss', 'Erlaubnis → dürfen'],
  ['Ich ___ um acht Uhr in der Schule sein. Das ist Pflicht.', 'muss', 'darf', 'Pflicht → müssen'], ['Du ___ heute länger aufbleiben. Mama hat Ja gesagt.', 'darfst', 'musst', 'Erlaubnis → dürfen'],
  ['Bei Problemen ___ ihr mit dem Team sprechen. Das ist möglich.', 'könnt', 'müsst', 'Möglichkeit → können'], ['Der Arzt sagt: Du ___ viel Wasser trinken. Das ist sein Rat.', 'sollst', 'darfst', 'Rat → sollen']];
// [Satz, richtig, falsch] – nicht müssen = nicht nötig, nicht dürfen = verboten
const NMD = [['Der Eintritt ist gratis. Du ___ bezahlen.', 'musst nicht', 'darfst nicht'], ['Das ist gefährlich! Du ___ auf das Dach klettern.', 'darfst nicht', 'musst nicht'],
  ['Morgen ist ein Feiertag. Wir ___ in die Schule gehen.', 'müssen nicht', 'dürfen nicht'], ['In der Bibliothek ist es still. Man ___ laut telefonieren.', 'darf nicht', 'muss nicht'],
  ['Im Jugendhaus gibt es eine Regel: Man ___ rauchen.', 'darf nicht', 'muss nicht'], ['Du bist Gast. Du ___ mitmachen.', 'musst nicht', 'darfst nicht'],
  ['Ihr ___ vorher anrufen. Kommt einfach vorbei!', 'müsst nicht', 'dürft nicht'], ['Das Wasser ist zu kalt. Ihr ___ schwimmen gehen.', 'dürft nicht', 'müsst nicht'],
  ['Die Ampel ist rot. Du ___ über die Straße gehen.', 'darfst nicht', 'musst nicht'], ['Heute ist Samstag. Ich ___ früh aufstehen.', 'muss nicht', 'darf nicht']];
// [Satzteile in richtiger Reihenfolge, weitere richtige Reihenfolgen]
const KLAMMER = [[['Wir', 'müssen', 'die Küche', 'aufräumen'], []], [['Ihr', 'dürft', 'eure Musik', 'mitbringen'], []], [['Man', 'darf', 'hier', 'nicht', 'rauchen'], ['Man darf nicht hier rauchen']],
  [['Du', 'musst', 'nach dem Training', 'duschen'], []], [['Leonie', 'darf', 'ein Pausenbrot', 'mitbringen'], []], [['Wir', 'sollen', 'in der Bibliothek', 'leise', 'sein'], []],
  [['Ich', 'muss', 'heute', 'nicht', 'lernen'], ['Ich muss nicht heute lernen']], [['Ihr', 'dürft', 'am Kicker', '20 Minuten', 'spielen'], ['Ihr dürft 20 Minuten am Kicker spielen']]];
const E3 = {
  id: 'regeln', t: 'Regeln: müssen und dürfen', sy: '🚦', farbe: '#ff8a8a', ex: 'Teil 3', punkte: 8,
  imTest: [['Ergänze die Formen von dürfen oder müssen.'], ['Ergänze: nicht müssen oder nicht dürfen?'], ['Bilde Sätze mit Modalverb.']],
  regeln: [
    { t: 'Was bedeuten die Modalverben?', kurz: '<b>müssen</b> = Pflicht · <b>dürfen</b> = Erlaubnis · <b>können</b> = Möglichkeit · <b>sollen</b> = Rat oder Auftrag',
      html: () => lead('<b>Modalverben</b> stehen oft in Regeln: in der Hausordnung, in der Schule. Jedes hat seine eigene Bedeutung.') +
        schritte(['Lies alles – auch den zweiten Satz.', 'Such das Signal: <i>Pflicht, Regel</i> → müssen. <i>erlaubt, Ja gesagt</i> → dürfen. <i>möglich</i> → können. <i>Rat</i> → sollen.', 'Nimm die Form, die zur Person passt.']) +
        tabelle(['Verb', 'Bedeutung', 'Beispiel'], [['müssen', 'Pflicht', 'Du <b>musst</b> aufräumen.'], ['dürfen', 'Erlaubnis', 'Ihr <b>dürft</b> Musik mitbringen.'], ['können', 'Möglichkeit', 'Ihr <b>könnt</b> mit dem Team sprechen.'], ['sollen', 'Rat / Auftrag', 'Du <b>sollst</b> leise sein.']]) +
        achtung('<b>dürfen</b> heißt: Du darfst, aber du musst nicht. <b>müssen</b> heißt: Du hast keine Wahl.') +
        soTest('Ergänze die Formen von dürfen oder müssen.', '', 'Ihr ' + L + ' die Spülmaschine benutzen. Das ist erlaubt.', 'Ihr <b>dürft</b> die Spülmaschine benutzen.'),
      aufgaben: ['bedeutung', 'bedeutung'] },
    { t: 'Die Formen von dürfen, müssen, sollen', kurz: 'ich <b>darf</b> · du <b>darfst</b> · er <b>darf</b> · wir <b>dürfen</b> · ihr <b>dürft</b> – genauso muss/musst, soll/sollst',
      html: () => lead('Bei <b>ich</b> und <b>er / sie / man</b> haben diese Modalverben <b>keine Endung</b> und keinen Umlaut.') +
        schritte(['Such die Person: ich, du, man, wir …', 'ich, er, sie, man → kurze Form: <b>darf, muss, soll</b>.', 'Sonst: Endung wie in der Tabelle (darfst, dürfen, dürft).']) +
        tabelle(['', 'dürfen', 'müssen', 'sollen'], [['ich', '<b>darf</b>', '<b>muss</b>', '<b>soll</b>'], ['du', 'darf<b>st</b>', 'muss<b>t</b>', 'soll<b>st</b>'], ['er / sie / man', '<b>darf</b>', '<b>muss</b>', '<b>soll</b>'], ['wir', 'dürfen', 'müssen', 'sollen'], ['ihr', 'dürft', 'müsst', 'sollt'], ['sie (viele)', 'dürfen', 'müssen', 'sollen']]) +
        achtung('<b>man</b> ist wie er/sie: man <b>darf</b>, man <b>muss</b>. Am Satzanfang groß: <b>Darf</b> ich …?') +
        soTest('Ergänze die Formen von dürfen oder müssen.', '', 'Hier ' + L + ' man nicht rauchen. (dürfen)', 'Hier <b>darf</b> man nicht rauchen.'),
      aufgaben: ['form', 'form'] },
    { t: 'nicht müssen ≠ nicht dürfen', kurz: '<b>nicht müssen</b> = nicht nötig: Du musst nicht bezahlen. · <b>nicht dürfen</b> = verboten: Du darfst nicht rauchen.',
      html: () => lead('Das ist ein großer Unterschied – und eine typische Test-Aufgabe.') +
        schritte(['Lies den Satz davor: Ist es <b>gefährlich</b> oder gibt es eine <b>Regel</b> dagegen? → <b>nicht dürfen</b> (verboten).', 'Ist es <b>gratis</b>, <b>frei</b> oder <b>nicht nötig</b>? → <b>nicht müssen</b>.', 'Nimm die Form zur Person: du musst nicht, ihr dürft nicht …']) +
        tabelle(['', 'Bedeutung', 'Beispiel'], [['nicht müssen', 'nicht nötig, freiwillig', 'Der Eintritt ist gratis. Du <b>musst nicht</b> bezahlen.'], ['nicht dürfen', 'verboten', 'Das ist gefährlich. Du <b>darfst nicht</b> auf das Dach klettern.']]) +
        regeln(['Auf Französisch: ne pas être obligé (nicht müssen) ≠ ne pas avoir le droit (nicht dürfen)']) +
        achtung('„Du musst nicht“ ist <b>kein</b> Verbot! Es heißt nur: Es ist nicht nötig.') +
        soTest('Ergänze: nicht müssen oder nicht dürfen?', '', 'Der Eintritt ist gratis. Du ' + L + ' bezahlen.', 'Du <b>musst nicht</b> bezahlen.'),
      aufgaben: ['nichtMD', 'nichtMD', 'nichtMD'] },
    { t: 'Die Satzklammer', kurz: 'Modalverb auf <b>Position 2</b>, das zweite Verb <b>am Ende</b>: Wir <b>müssen</b> die Küche <b>aufräumen</b>.',
      html: () => lead('Mit einem Modalverb hat der Satz zwei Verben. Das zweite Verb steht im <b>Infinitiv</b> (Grundform: aufräumen) <b>am Ende</b>. Die zwei Verben sind wie eine Klammer.') +
        schritte(['Position 1: die Person (Wir).', 'Position 2: das Modalverb mit Endung (müssen).', 'Ganz am Ende: das zweite Verb (aufräumen). Alles andere steht dazwischen.']) +
        tabelle(['Position 1', 'Modalverb (2)', '…', 'Verb am Ende'], [['Wir', '<b>müssen</b>', 'die Küche', '<b>aufräumen</b>.'], ['Man', '<b>darf</b>', 'hier nicht', '<b>rauchen</b>.'], ['Ihr', '<b>dürft</b>', 'eure Musik', '<b>mitbringen</b>.']]) +
        achtung('<b>nicht</b> steht meistens direkt vor dem Verb am Ende: Man darf hier <b>nicht</b> rauchen.') +
        soTest('Bilde Sätze mit Modalverb.', '', 'wir · müssen · die Küche · aufräumen', 'Wir <b>müssen</b> die Küche <b>aufräumen</b>.'),
      aufgaben: ['klammer', 'klammer'] },
  ],
  karten: {
    form: { t: 'Formen: darf, muss, soll', gen: (b) => {
      const [s, p, v] = zufall(MFORM), r = vorn(s, MOD[v][p]), warum = '<b>' + p + '</b> + ' + v + ' → <b>' + MOD[v][p] + '</b>: ' + esc(s.replace('___', r));
      if (b < 2) return W(lueckeSatz(s) + ' <small>(' + v + ')</small>', r, [...new Set(Object.values(MOD[v]))].map((x) => vorn(s, x)), warum, { consigne: ['Ergänze die Formen von dürfen oder müssen.'] });
      return TL('Ergänze <b>' + v + '</b> in der richtigen Form.', s, r, warum, { consigne: ['Ergänze die Formen von dürfen oder müssen.'] });
    } },
    bedeutung: { t: 'Pflicht oder Erlaubnis?', gen: (b) => {
      const [s, r, f, was] = zufall(BEDEUT), warum = was + ': <b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W(lueckeSatz(s), r, [f], warum, { optionen: mischen([r, f]) });
      return TL('Ergänze das passende Modalverb.', s, r, warum, { consigne: ['Ergänze die Formen von dürfen oder müssen.'] });
    } },
    nichtMD: { t: 'nicht müssen oder nicht dürfen?', gen: (b) => {
      const [s, r, f] = zufall(NMD), warum = (/^m/.test(r) ? 'Es ist nicht nötig → <b>nicht müssen</b>' : 'Es ist verboten → <b>nicht dürfen</b>') + ': ' + esc(s.replace('___', r));
      if (b < 2) return W(lueckeSatz(s), r, [f], warum, { optionen: mischen([r, f]), consigne: ['Ergänze: nicht müssen oder nicht dürfen?'] });
      return TL('Ergänze: <b>nicht müssen</b> oder <b>nicht dürfen</b> – in der richtigen Form.', s, r, warum, { consigne: ['Ergänze: nicht müssen oder nicht dürfen?'] });
    } },
    klammer: { t: 'Sätze mit Modalverb', gen: (b) => {
      const [k, alt] = zufall(KLAMMER), S = k[0], m = k[1], mitte = k.slice(2, -1), last = k[k.length - 1], r = k.join(' ') + '.';
      const warum = 'Modalverb auf Position 2, das zweite Verb am Ende: <b>' + esc(r) + '</b>';
      if (b === 0) {
        const f = [[S, last, m, ...mitte], [S, ...mitte, last, m], [S, ...mitte, m, last]].concat(/^(in|am|an|nach|mit|zu)\b/.test(mitte[0]) ? [] : [[S, m, last, ...mitte]]);
        return W('Welcher Satz ist richtig?', r, f.map((x) => x.join(' ') + '.'), warum);
      }
      if (b === 1) return K('Bau den Satz. Er beginnt mit <b>' + esc(S) + ' …</b>', k, [k.join(' '), ...alt], warum, { consigne: ['Bilde Sätze mit Modalverb.'] });
      const bau = k.map((x, i) => (i === 0 && !/^(Leonie)$/.test(x) ? x.toLowerCase() : x)).join(' · ');
      return T('Bilde einen Satz: <b>' + esc(bau) + '</b>', [k.join(' '), ...alt], warum, { breit: true, consigne: ['Bilde Sätze mit Modalverb.'] });
    } },
  },
  test: () => [['form', 1], ['form', 1], ['bedeutung', 1], ['nichtMD', 1], ['nichtMD', 1], ['nichtMD', 1], ['klammer', 2]],
  spiel: { t: 'Regel-Blitz', sy: '🚦', was: 'darf, muss oder soll? Verboten oder nicht nötig? Tipp schnell.', karten: ['form', 'bedeutung', 'nichtMD'] },
};

// ---------- Etappe 4: Früher und heute – Präteritum und Zeitangaben ----------
const WAR = { ich: 'war', du: 'warst', er: 'war', sie: 'war', es: 'war', man: 'war', wir: 'waren', ihr: 'wart', 'sie (viele)': 'waren' };
const HATTE = { ich: 'hatte', du: 'hattest', er: 'hatte', sie: 'hatte', es: 'hatte', man: 'hatte', wir: 'hatten', ihr: 'hattet', 'sie (viele)': 'hatten' };
const WH = [['Früher ___ die Klassen sehr groß.', 'sie (viele)', 'sein'], ['Opa Jos ___ früher einen strengen Lehrer.', 'er', 'haben'], ['Damals ___ wir keinen Computer.', 'wir', 'haben'], ['Ich ___ gestern sehr müde.', 'ich', 'sein'],
  ['___ du früher ein Fahrrad?', 'du', 'haben'], ['Die Schule ___ früher auch am Samstag.', 'sie', 'sein'], ['Oma ___ damals 38 Kinder in ihrer Klasse.', 'sie', 'haben'], ['Ihr ___ gestern nicht in der Schule.', 'ihr', 'sein'],
  ['Wo ___ du letzten Sonntag?', 'du', 'sein'], ['Wir ___ viel Spaß beim Fest.', 'wir', 'haben'], ['Ihr ___ damals keine Handys.', 'ihr', 'haben'], ['Das Fest ___ gestern wirklich schön.', 'es', 'sein']];
const PR = { müssen: 'musste', dürfen: 'durfte', können: 'konnte', wollen: 'wollte' };
const prForm = (v, p) => { const s = PR[v]; return { ich: s, du: s + 'st', er: s, sie: s, man: s, wir: s + 'n', ihr: s + 't', 'sie (viele)': s + 'n' }[p]; };
const PRAES = { müssen: MOD.müssen, dürfen: MOD.dürfen, können: { ich: 'kann', du: 'kannst', er: 'kann', sie: 'kann', man: 'kann', wir: 'können', ihr: 'könnt', 'sie (viele)': 'können' },
  wollen: { ich: 'will', du: 'willst', er: 'will', sie: 'will', man: 'will', wir: 'wollen', ihr: 'wollt', 'sie (viele)': 'wollen' } };
// [Satz mit Zeitwort für früher, Person, Modalverb]
const MP = [['1965 ___ Oma um sechs Uhr aufstehen.', 'sie', 'müssen'], ['Damals ___ die Kinder im Unterricht nicht sprechen.', 'sie (viele)', 'dürfen'], ['Früher ___ Opa nur mit dem Füller schreiben.', 'er', 'können'],
  ['Beim Murmelspiel ___ ich damals immer gewinnen.', 'ich', 'wollen'], ['Früher ___ wir immer still sitzen.', 'wir', 'müssen'], ['Damals ___ du nicht allein über die Straße gehen.', 'du', 'dürfen'],
  ['Früher ___ ihr nicht im Internet suchen.', 'ihr', 'können'], ['Als Kind ___ ich Feuerwehrfrau werden.', 'ich', 'wollen'], ['Früher ___ man auch am Samstag in die Schule gehen.', 'man', 'müssen'],
  ['___ du als Kind lange aufbleiben?', 'du', 'dürfen'], ['Letztes Jahr ___ Mia noch nicht schwimmen.', 'sie', 'können'], ['Gestern ___ wir ins Kino gehen, aber es war zu spät.', 'wir', 'wollen']];
// [Satz (mit Zusammenhang), richtig, Bedeutung]
const ZEIT = [['Ich habe letztes Jahr mit der Gitarre angefangen. ___ einem Jahr spiele ich Gitarre.', 'seit', 'hat begonnen und dauert noch'], ['___ drei Tagen war der Mathe-Wettbewerb.', 'vor', 'Vergangenheit, schon vorbei'],
  ['___ zwei Wochen beginnen die Osterferien. Ich freue mich schon!', 'in', 'Zukunft'], ['Erst Unterricht, dann Jugendhaus. ___ dem Unterricht gehe ich ins Jugendhaus.', 'nach', 'später als der Unterricht'],
  ['Ich bin vor zwei Jahren nach Mersch gezogen. Ich wohne ___ zwei Jahren hier.', 'seit', 'hat begonnen und dauert noch'], ['Lina ist ___ einer Woche ins Kino gegangen.', 'vor', 'Vergangenheit, schon vorbei'],
  ['___ drei Monaten habe ich Geburtstag. Ich plane schon die Party.', 'in', 'Zukunft'], ['Erst Pause, dann Mathe. ___ der Pause haben wir Mathe.', 'nach', 'später als die Pause'],
  ['Der Skatepark hat heute um zehn Uhr geöffnet. Er ist ___ zehn Uhr offen.', 'seit', 'hat begonnen und dauert noch'], ['Ein Vogel ist gestern in meinen Kasten gezogen. Er wohnt ___ gestern dort.', 'seit', 'hat begonnen und dauert noch'],
  ['Wir zeigen das Video ___ zwei Wochen beim Elternabend.', 'in', 'Zukunft'], ['Opa ist ___ sechzig Jahren in die Schule gegangen.', 'vor', 'Vergangenheit, schon vorbei'],
  ['Erst Training, dann Pizza. ___ dem Training essen wir Pizza.', 'nach', 'später als das Training']];
// [Präposition, Artikel im Dativ, Nomen, Artikel]
const DAT = [['vor', 'einer', 'Woche', 'die Woche'], ['seit', 'einem', 'Monat', 'der Monat'], ['nach', 'der', 'Schule', 'die Schule'], ['in', 'einem', 'Jahr', 'das Jahr'], ['nach', 'dem', 'Training', 'das Training'],
  ['vor', 'einem', 'Tag', 'der Tag'], ['seit', 'einer', 'Stunde', 'die Stunde'], ['nach', 'der', 'Pause', 'die Pause'], ['nach', 'dem', 'Essen', 'das Essen'], ['in', 'einer', 'Woche', 'die Woche'],
  ['seit', 'dem', 'Sommer', 'der Sommer'], ['vor', 'dem', 'Unterricht', 'der Unterricht']];
const E4 = {
  id: 'frueher', t: 'Früher und heute', sy: '🕰', farbe: '#7dffb0', ex: 'Teil 4', punkte: 10,
  imTest: [['Ergänze war oder hatte.'], ['Ergänze das Modalverb im Präteritum.'], ['Ergänze: vor, seit, in, nach.'], ['Ergänze die Endung: einem, einer, dem, der.']],
  regeln: [
    { t: 'sein und haben im Präteritum', kurz: 'ich <b>war</b> · du <b>warst</b> · wir <b>waren</b> · ihr <b>wart</b> – ich <b>hatte</b> · du <b>hattest</b> · wir <b>hatten</b> · ihr <b>hattet</b>',
      html: () => lead('Das <b>Präteritum</b> ist eine Zeitform für die Vergangenheit. Bei <b>sein</b> und <b>haben</b> nimmst du es fast immer: Ich <b>war</b> müde. Wir <b>hatten</b> keinen Bus.') +
        schritte(['Such das Signal für früher: früher, damals, gestern.', 'Ist es <b>sein</b> oder <b>haben</b>? (steht in der Klammer)', 'Such die Person und nimm die Form aus der Tabelle.']) +
        tabelle(['', 'sein', 'haben'], [['ich', '<b>war</b>', '<b>hatte</b>'], ['du', '<b>warst</b>', '<b>hattest</b>'], ['er / sie / man', '<b>war</b>', '<b>hatte</b>'], ['wir', '<b>waren</b>', '<b>hatten</b>'], ['ihr', '<b>wart</b>', '<b>hattet</b>'], ['sie (viele)', '<b>waren</b>', '<b>hatten</b>']]) +
        achtung('ich <b>war</b> und er <b>war</b> sind gleich – ohne Endung. Genauso: ich <b>hatte</b>, er <b>hatte</b>.') +
        soTest('Ergänze war oder hatte.', '', 'Damals ' + L + ' wir keinen Computer. (haben)', 'Damals <b>hatten</b> wir keinen Computer.'),
      aufgaben: ['warHatte', 'warHatte'] },
    { t: 'musste, durfte, konnte, wollte', kurz: 'Präteritum: <b>kein Umlaut</b> + <b>-te</b>: m<b>u</b>ss<b>te</b> · d<b>u</b>rf<b>te</b> · k<b>o</b>nn<b>te</b> · woll<b>te</b>',
      html: () => lead('Auch die Modalverben stehen im <b>Präteritum</b>, wenn du von früher erzählst.') +
        schritte(['Nimm das Modalverb ohne Umlaut: müssen → muss, dürfen → durf, können → konn.', 'Häng <b>-te</b> an: musste, durfte, konnte, wollte.', 'Häng die Endung für die Person an: du musste<b>st</b>, wir musste<b>n</b>, ihr musste<b>t</b>.']) +
        tabelle(['', 'müssen', 'dürfen', 'können', 'wollen'], [['ich', 'musste', 'durfte', 'konnte', 'wollte'], ['du', 'musste<b>st</b>', 'durfte<b>st</b>', 'konnte<b>st</b>', 'wollte<b>st</b>'], ['er / sie / man', 'musste', 'durfte', 'konnte', 'wollte'], ['wir', 'musste<b>n</b>', 'durfte<b>n</b>', 'konnte<b>n</b>', 'wollte<b>n</b>'], ['ihr', 'musste<b>t</b>', 'durfte<b>t</b>', 'konnte<b>t</b>', 'wollte<b>t</b>']]) +
        achtung('Im Präteritum fällt der Umlaut weg: m<b>u</b>sste, d<b>u</b>rfte, k<b>o</b>nnte. („müsste“ ist eine andere Form.)') +
        soTest('Ergänze das Modalverb im Präteritum.', '', 'Früher ' + L + ' wir immer still sitzen. (müssen)', 'Früher <b>mussten</b> wir immer still sitzen.'),
      aufgaben: ['modalPraet', 'modalPraet'] },
    { t: 'vor, seit, in, nach', kurz: '<b>vor</b> = Vergangenheit · <b>seit</b> = hat begonnen und dauert noch · <b>in</b> = Zukunft · <b>nach</b> = später als …',
      html: () => lead('Mit <b>vor, seit, in</b> und <b>nach</b> sagst du genau, <b>wann</b> etwas passiert.') +
        schritte(['Ist es schon <b>vorbei</b> (war, ist gegangen)? → <b>vor</b>.', 'Hat es begonnen und <b>dauert noch</b>? → <b>seit</b>.', 'Kommt es erst noch (<b>Zukunft</b>)? → <b>in</b>. Passiert es später als etwas anderes (erst … dann …)? → <b>nach</b>.']) +
        tabelle(['', 'Bedeutung', 'Beispiel'], [['vor', 'Vergangenheit (vorbei)', '<b>Vor</b> einer Woche war ich im Kino.'], ['seit', 'hat begonnen und dauert noch', 'Ich spiele <b>seit</b> einem Jahr Gitarre.'], ['in', 'Zukunft', '<b>In</b> zwei Wochen beginnen die Ferien.'], ['nach', 'später als …', '<b>Nach</b> der Pause haben wir Mathe.']]) +
        achtung('<b>seit</b> + Präsens: Ich <b>wohne</b> seit zwei Jahren hier. (Ich wohne immer noch hier.)') +
        soTest('Ergänze: vor, seit, in, nach.', '', L + ' zwei Wochen beginnen die Osterferien.', '<b>In</b> zwei Wochen beginnen die Osterferien.'),
      aufgaben: ['zeit', 'zeit'] },
    { t: 'Nach vor, seit, in, nach: Dativ', kurz: 'der/das → vor <b>einem</b> Tag, nach <b>dem</b> Essen · die → vor <b>einer</b> Woche, nach <b>der</b> Pause',
      html: () => lead('Nach <b>vor, seit, in, nach</b> (bei der Zeit) ändert sich der Artikel. Das nennt man <b>Dativ</b>. Du siehst ihn an der Endung: <b>-em</b> oder <b>-er</b>.') +
        schritte(['Such den Artikel vom Nomen: der, die oder das? (steht in der Klammer)', 'der oder das → <b>-em</b>: einem, dem.', 'die → <b>-er</b>: einer, der.']) +
        tabelle(['Nomen', 'mit ein', 'mit der / die / das'], [['der Monat', 'seit ein<b>em</b> Monat', 'seit d<b>em</b> Sommer'], ['das Jahr', 'in ein<b>em</b> Jahr', 'nach d<b>em</b> Essen'], ['die Woche', 'vor ein<b>er</b> Woche', 'nach d<b>er</b> Pause'], ['viele', 'vor drei Tag<b>en</b>', 'in zwei Woche<b>n</b>']]) +
        achtung('Nicht „einen“ oder „den“: Nach vor, seit, in, nach kommt <b>-em</b> oder <b>-er</b>.') +
        soTest('Ergänze die Endung: einem, einer, dem, der.', '', 'vor ' + L + ' Woche (die Woche, mit ein)', 'vor <b>einer</b> Woche'),
      aufgaben: ['dativ', 'dativ'] },
  ],
  karten: {
    warHatte: { t: 'war oder hatte', gen: (b) => {
      const [s, p, v] = zufall(WH), M = v === 'sein' ? WAR : HATTE, r = vorn(s, M[p]), warum = v + ', <b>' + p + '</b> → <b>' + M[p] + '</b>: ' + esc(s.replace('___', r));
      if (b < 2) return W(lueckeSatz(s) + ' <small>(' + v + ')</small>', r, [...new Set(Object.values(M))].map((x) => vorn(s, x)), warum, { consigne: ['Ergänze war oder hatte.'] });
      return TL('Ergänze <b>' + v + '</b> im Präteritum.', s, r, warum, { consigne: ['Ergänze war oder hatte.'] });
    } },
    modalPraet: { t: 'musste, durfte, konnte, wollte', gen: (b) => {
      const [s, p, v] = zufall(MP), f0 = prForm(v, p), r = vorn(s, f0), warum = v + ', <b>' + p + '</b> → <b>' + f0 + '</b>: ' + esc(s.replace('___', r));
      const falsch = [PRAES[v][p], ...['ich', 'du', 'wir', 'ihr'].map((x) => prForm(v, x))].map((x) => vorn(s, x));
      if (b < 2) return W(lueckeSatz(s) + ' <small>(' + v + ')</small>', r, falsch, warum, { consigne: ['Ergänze das Modalverb im Präteritum.'] });
      return TL('Ergänze <b>' + v + '</b> im Präteritum.', s, r, warum, { consigne: ['Ergänze das Modalverb im Präteritum.'] });
    } },
    zeit: { t: 'vor, seit, in, nach', gen: (b) => {
      const [s, r0, was] = zufall(ZEIT), r = vorn(s, r0), opt = (r0 === 'nach' ? ['nach', 'vor', 'seit'] : ['vor', 'seit', 'in']).map((x) => vorn(s, x));
      const warum = was + ' → <b>' + r0 + '</b>: ' + esc(s.replace('___', r));
      if (b < 2) return W(lueckeSatz(s), r, [], warum, { optionen: mischen(opt), consigne: ['Ergänze: vor, seit, in, nach.'] });
      return TL('Ergänze: <b>vor, seit, in</b> oder <b>nach</b>.', s, r, warum, { consigne: ['Ergänze: vor, seit, in, nach.'] });
    } },
    dativ: { t: 'Dativ: einem, einer, dem, der', gen: (b) => {
      const [p, r, n, art] = zufall(DAT), satz = p + ' ___ ' + n, warum = art + ' → Dativ: <b>' + p + ' ' + r + ' ' + n + '</b>' + (/^d(er|ie) /.test(art) && /die/.test(art) ? ' (die → -er)' : ' (der/das → -em)');
      const opt = /^ein/.test(r) ? ['einem', 'einer', 'einen', 'eine'] : ['dem', 'der', 'den', 'die'];
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + art + ')</small>', r, [], warum, { optionen: opt, consigne: ['Ergänze die Endung: einem, einer, dem, der.'] });
      return TL('Ergänze den Artikel im Dativ. (' + art + ', ' + (/^ein/.test(r) ? 'mit ein' : 'mit der/die/das') + ')', satz, r, warum, { breit: false, consigne: ['Ergänze die Endung: einem, einer, dem, der.'] });
    } },
  },
  test: () => [['warHatte', 1], ['warHatte', 1], ['modalPraet', 1], ['modalPraet', 1], ['modalPraet', 1], ['zeit', 1], ['zeit', 1], ['zeit', 1], ['dativ', 1], ['dativ', 1]],
  spiel: { t: 'Früher-Blitz', sy: '🕰', was: 'war, hatte, musste, durfte – vor, seit oder in? Tipp schnell.', karten: ['warHatte', 'modalPraet', 'zeit'] },
};

// ---------- Etappe 5: Briefe, Bestellen, Feste ----------
// [Name, richtig, Optionen, für wen, auch richtig beim Schreiben]
const ANREDE = [['Noah,', 'Lieber', ['Lieber', 'Liebe', 'Liebes'], 'an einen Freund', []], ['Oma,', 'Liebe', ['Liebe', 'Lieber', 'Liebes'], 'an deine Oma', []], ['Opa,', 'Lieber', ['Lieber', 'Liebe', 'Liebes'], 'an deinen Opa', []],
  ['Rita,', 'Liebe', ['Liebe', 'Lieber', 'Sehr geehrter'], 'an eine Brieffreundin', []], ['Frau Weber,', 'Sehr geehrte', ['Sehr geehrte', 'Sehr geehrter', 'Lieber'], 'an eine Frau von einer Firma', []],
  ['Herr Laurent,', 'Sehr geehrter', ['Sehr geehrter', 'Sehr geehrte', 'Liebe'], 'an einen Mann von einer Firma', []], ['Damen und Herren,', 'Sehr geehrte', ['Sehr geehrte', 'Sehr geehrter', 'Lieber'], 'an eine Firma', []],
  ['Frau Sommer,', 'Liebe', ['Liebe', 'Lieber', 'Liebes'], 'an deine Lehrerin', ['Sehr geehrte']], ['Herr Kremer,', 'Lieber', ['Lieber', 'Liebe', 'Sehr geehrte'], 'an deinen Lehrer', ['Sehr geehrter']],
  ['Lina und lieber Ben,', 'Liebe', ['Liebe', 'Lieber', 'Liebes'], 'an zwei Freunde', []]];
// [Frage mit Lücke, [du, ihr, Sie]]
const DIS_F = [['Wann ___ Geburtstag?', ['hast du', 'habt ihr', 'haben Sie']], ['Was ___ gern?', ['isst du', 'esst ihr', 'essen Sie']], ['Wo ___?', ['wohnst du', 'wohnt ihr', 'wohnen Sie']],
  ['___ mir bitte helfen?', ['Kannst du', 'Könnt ihr', 'Können Sie']], ['Wie ___ Geburtstag?', ['feierst du', 'feiert ihr', 'feiern Sie']], ['Welche Sprachen ___?', ['sprichst du', 'sprecht ihr', 'sprechen Sie']],
  ['___ morgen Zeit?', ['Hast du', 'Habt ihr', 'Haben Sie']]];
const DIS_P = [['an deine Freundin Rita', 0], ['an deinen Cousin', 0], ['an deine kleine Schwester', 0], ['an zwei Freunde', 1], ['an die ganze Klasse 7P2', 1], ['an Lina und Ben', 1],
  ['an die Direktorin', 2], ['an einen Verkäufer im Laden', 2], ['an Frau Weber von der Firma', 2]];
const DIS_W = ['<b>du</b>: Freunde, Familie, Kinder', '<b>ihr</b>: mehrere Freunde', '<b>Sie</b>: Erwachsene, die du nicht gut kennst'];
// [höflicher Satz, unhöfliche Sätze, Lückensatz, Lösungen]
const BEST = [['Ich hätte gern eine Portion Pommes, bitte.', ['Ich will eine Portion Pommes, aber schnell!', 'Geben Sie mir sofort eine Portion Pommes!', 'Eine Portion Pommes, und zwar schnell!'], 'Ich ___ gern eine Portion Pommes, bitte.', ['hätte', 'möchte']],
  ['Könnten Sie mir bitte ein Wasser geben?', ['Geben Sie mir jetzt sofort ein Wasser!', 'Ich will ein Wasser, und zwar sofort!', 'Ein Wasser her, ich habe Durst!'], '___ Sie mir bitte ein Wasser geben?', ['Könnten', 'Können']],
  ['Ich möchte bitte einen Falafel ohne Zwiebeln.', ['Ich will einen Falafel, aber ohne Zwiebeln!', 'Einen Falafel! Und keine Zwiebeln, klar?', 'Geben Sie mir einen Falafel ohne Zwiebeln!'], 'Ich ___ bitte einen Falafel ohne Zwiebeln.', ['möchte', 'hätte']],
  ['Haben Sie die Jacke auch in Gelb?', ['Ich will die Jacke aber in Gelb!', 'Geben Sie mir die Jacke in Gelb!', 'Die Jacke in Gelb, aber schnell!'], '___ Sie die Jacke auch in Gelb?', ['Haben']],
  ['Entschuldigung, können Sie mir helfen?', ['He, Sie da, helfen Sie mir jetzt!', 'Ich brauche Hilfe, und zwar sofort!', 'Sie müssen mir jetzt sofort helfen!'], 'Entschuldigung, ___ Sie mir helfen?', ['können', 'könnten']],
  ['Ich hätte gern einen Kakao, bitte.', ['Ich will jetzt einen Kakao!', 'Machen Sie mir einen Kakao!', 'Einen Kakao, aber schnell!'], 'Ich ___ gern einen Kakao, bitte.', ['hätte', 'möchte']],
  ['Kann ich die Jacke bitte anprobieren?', ['Ich will die Jacke jetzt anprobieren!', 'Geben Sie mir sofort die Jacke!', 'Die Jacke her, ich probiere sie an!'], '___ ich die Jacke bitte anprobieren?', ['Kann', 'Darf', 'Könnte', 'Dürfte']],
  ['Wir hätten gern zwei Portionen Pommes, bitte.', ['Wir wollen zwei Portionen Pommes, und zwar sofort!', 'Geben Sie uns zwei Portionen Pommes!', 'Zwei Portionen Pommes, aber schnell!'], 'Wir ___ gern zwei Portionen Pommes, bitte.', ['hätten', 'möchten']]];
const IMAM = [['Weihnachten ist ___ Dezember.', 'im', 'Monat → im'], ['Der Nationalfeiertag ist ___ 23. Juni.', 'am', 'Datum → am'], ['Das Feuerwerk ist ___ Abend.', 'am', 'Tageszeit → am'],
  ['Ostern ist ___ Frühling.', 'im', 'Jahreszeit → im'], ['Mein Geburtstag ist ___ Mai.', 'im', 'Monat → im'], ['Kleeschen kommt ___ 6. Dezember.', 'am', 'Datum → am'], ['Wir feiern ___ Sonntag.', 'am', 'Tag → am'],
  ['Der erste Ferientag ist ___ Juli.', 'im', 'Monat → im'], ['___ Winter ist es in Montreal sehr kalt.', 'im', 'Jahreszeit → im'], ['___ Morgen gibt es eine Parade.', 'am', 'Tageszeit → am'],
  ['Das Schulfest ist ___ Freitag.', 'am', 'Tag → am'], ['___ Sommer fahren wir ans Meer.', 'im', 'Jahreszeit → im']];
const E5 = {
  id: 'hoeflich', t: 'Briefe, Bestellen, Feste', sy: '🍽', farbe: '#b48cff', ex: 'Teil 5', punkte: 8,
  imTest: [['Ergänze die Anrede.'], ['du, ihr oder Sie? Schreib die Frage richtig.'], ['Bestelle höflich.'], ['Ergänze: im oder am?']],
  regeln: [
    { t: 'Anrede und Gruß im Brief', kurz: '<b>Liebe</b> Rita, / <b>Lieber</b> Tom, … Viele Grüße · <b>Sehr geehrte</b> Frau …, / <b>Sehr geehrter</b> Herr …, … Mit freundlichen Grüßen',
      html: () => lead('Der Anfang von einem Brief heißt <b>Anrede</b>. Sie hängt davon ab, <b>wem</b> du schreibst.') +
        schritte(['Wem schreibst du? Freunde, Familie, Lehrer → <b>Liebe / Lieber</b>. Unbekannte, Firmen → <b>Sehr geehrte / Sehr geehrter</b>.', 'Eine Frau, ein Mädchen → Lieb<b>e</b>, Sehr geehrt<b>e</b>. Ein Mann, ein Junge → Lieb<b>er</b>, Sehr geehrt<b>er</b>.', 'Nach dem Namen kommt ein <b>Komma</b>.']) +
        tabelle(['an …', 'Anfang', 'Ende'], [['Freunde, Familie', '<b>Liebe</b> Rita, · <b>Lieber</b> Tom,', 'Viele Grüße · Liebe Grüße'], ['Lehrerinnen und Lehrer', 'Liebe Frau Sommer, · Lieber Herr Kremer,', 'Viele Grüße'], ['Unbekannte, Firmen', '<b>Sehr geehrte</b> Frau Weber, · <b>Sehr geehrter</b> Herr Laurent, · <b>Sehr geehrte</b> Damen und Herren,', 'Mit freundlichen Grüßen']]) +
        achtung('Nach der Anrede geht es <b>klein</b> weiter: Liebe Rita<b>,</b> <b>v</b>ielen Dank für … Nach dem Gruß am Ende steht <b>kein</b> Punkt.') +
        soTest('Ergänze die Anrede.', '', L + ' Herr Laurent, (an eine Firma)', '<b>Sehr geehrter</b> Herr Laurent,'),
      aufgaben: ['anrede', 'anrede'] },
    { t: 'du, ihr oder Sie?', kurz: '<b>du</b>: Freunde, Familie · <b>ihr</b>: mehrere Freunde · <b>Sie</b>: Erwachsene, die du nicht gut kennst',
      html: () => lead('Im Brief und im Gespräch wählst du die richtige Form: <b>du</b>, <b>ihr</b> oder <b>Sie</b>. Das Verb passt sich an.') +
        schritte(['Wem schreibst du? Ein Freund, die Familie, ein Kind → <b>du</b>. Mehrere Freunde → <b>ihr</b>. Ein Erwachsener, den du nicht gut kennst → <b>Sie</b>.', 'Nimm die passende Verbform: du hast · ihr habt · Sie haben.', 'In der Frage steht das Verb vor der Person: Wann <b>hast du</b> …?']) +
        tabelle(['an …', 'Frage'], [['deine Freundin', 'Wann <b>hast du</b> Geburtstag?'], ['zwei Freunde', 'Wann <b>habt ihr</b> Geburtstag?'], ['die Direktorin', 'Wann <b>haben Sie</b> Zeit?']]) +
        achtung('Das höfliche <b>Sie</b> schreibst du immer groß. Das Verb ist wie bei „wir“: Sie haben, Sie essen.') +
        soTest('du, ihr oder Sie? Schreib die Frage richtig.', '', 'an die Direktorin: Wann ' + L + ' Zeit?', 'Wann <b>haben Sie</b> Zeit?'),
      aufgaben: ['duIhrSie', 'duIhrSie'] },
    { t: 'Höflich bestellen und bitten', kurz: 'Ich <b>hätte gern</b> … · Ich <b>möchte</b> … · <b>Könnten Sie</b> mir bitte …? – nicht: „Ich will …“',
      html: () => lead('An der Imbissbude, im Laden, im Restaurant: Mit diesen Sätzen bist du <b>höflich</b>.') +
        schritte(['Fang mit <b>Ich hätte gern …</b> oder <b>Ich möchte …</b> an.', 'Eine Bitte stellst du als Frage: <b>Könnten Sie</b> …? <b>Kann ich</b> …?', 'Sag <b>bitte</b>.']) +
        tabelle(['unhöflich', 'höflich'], [['Ich will Pommes.', 'Ich <b>hätte gern</b> Pommes, bitte.'], ['Gib mir ein Wasser!', '<b>Könnten Sie</b> mir bitte ein Wasser geben?'], ['Ketchup!', 'Mit Ketchup, <b>bitte</b>.']]) +
        achtung('„Ich <b>will</b> …“ und „<b>Gib</b> mir …!“ klingen im Laden unhöflich.') +
        soTest('Bestelle höflich.', '', 'Ich ' + L + ' gern einen Kakao, bitte.', 'Ich <b>hätte</b> gern einen Kakao, bitte.'),
      aufgaben: ['bestellen', 'bestellen'] },
    { t: 'Feste: im oder am?', kurz: '<b>im</b> + Monat oder Jahreszeit: im Dezember, im Frühling · <b>am</b> + Tag, Datum, Tageszeit: am 23. Juni, am Sonntag, am Abend',
      html: () => lead('Wann ist das Fest? Vor dem Zeitwort steht <b>im</b> oder <b>am</b>.') +
        schritte(['Ist es ein <b>Monat</b> (Mai) oder eine <b>Jahreszeit</b> (Winter)? → <b>im</b>.', 'Ist es ein <b>Tag</b> (Sonntag), ein <b>Datum</b> (6. Dezember) oder eine <b>Tageszeit</b> (Abend)? → <b>am</b>.', 'Am Satzanfang schreibst du groß: <b>Im</b> Winter …']) +
        tabelle(['', 'Beispiel'], [['<b>im</b> + Monat', 'Weihnachten ist <b>im</b> Dezember.'], ['<b>im</b> + Jahreszeit', 'Ostern ist <b>im</b> Frühling.'], ['<b>am</b> + Datum', 'Der Nationalfeiertag ist <b>am</b> 23. Juni.'], ['<b>am</b> + Tag / Tageszeit', '<b>am</b> Sonntag · <b>am</b> Abend']]) +
        achtung('<b>um</b> brauchst du nur für die Uhrzeit: um acht Uhr.') +
        soTest('Ergänze: im oder am?', '', 'Kleeschen kommt ' + L + ' 6. Dezember.', 'Kleeschen kommt <b>am</b> 6. Dezember.'),
      aufgaben: ['imAm', 'imAm'] },
  ],
  karten: {
    anrede: { t: 'Anrede im Brief', gen: (b) => {
      const [n, r, opt, wem, alt] = zufall(ANREDE), warum = wem + ' → <b>' + r + ' ' + n + '</b>';
      if (b < 2) return W('Brief ' + wem + ': ' + L + ' ' + esc(n), r, [], warum, { optionen: mischen(opt), consigne: ['Ergänze die Anrede.'] });
      return TL('Brief ' + wem + '. Ergänze die Anrede.', '___ ' + n, [r, ...alt], warum, { consigne: ['Ergänze die Anrede.'] });
    } },
    duIhrSie: { t: 'du, ihr oder Sie?', gen: (b) => {
      const [s, formen] = zufall(DIS_F), [wem, i] = zufall(DIS_P), r = formen[i], warum = DIS_W[i] + ' → <b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W('Du schreibst ' + wem + ': ' + lueckeSatz(s), r, [], warum, { optionen: formen.slice(), consigne: ['du, ihr oder Sie? Schreib die Frage richtig.'] });
      return TL('Du schreibst ' + wem + '. Ergänze Verb und Pronomen.', s, r, warum, { consigne: ['du, ihr oder Sie? Schreib die Frage richtig.'] });
    } },
    bestellen: { t: 'Höflich bestellen', gen: (b) => {
      const [h, f, satz, ls] = zufall(BEST), warum = 'Höflich: Ich hätte gern … / Ich möchte … / Könnten Sie …? – mit bitte. „Ich will …“ und „Geben Sie mir …!“ klingen unhöflich. → <b>' + esc(h) + '</b>';
      if (b < 2) return W('Welcher Satz ist höflich?', h, f, warum, { consigne: ['Bestelle höflich.'] });
      return TL('Mach es höflich. Ergänze das Verb.', satz, ls, warum, { consigne: ['Bestelle höflich.'] });
    } },
    imAm: { t: 'im oder am?', gen: (b) => {
      const [s, r0, was] = zufall(IMAM), r = vorn(s, r0), warum = was + ': <b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W(lueckeSatz(s), r, [], warum, { optionen: ['im', 'am', 'um'].map((x) => vorn(s, x)), consigne: ['Ergänze: im oder am?'] });
      return TL('Ergänze: <b>im</b> oder <b>am</b>?', s, r, warum, { consigne: ['Ergänze: im oder am?'] });
    } },
  },
  test: () => [['anrede', 1], ['anrede', 1], ['duIhrSie', 1], ['duIhrSie', 1], ['bestellen', 1], ['bestellen', 1], ['imAm', 1], ['imAm', 1]],
};

// ---------- Etappe 6: Leseverstehen ----------
const TEXTE = [
  { titel: 'E-Mail aus Lissabon', text: 'Liebe Mia, vielen Dank für deinen Brief und die Fotos! Letzte Woche bin ich 13 geworden. Meine Oma hat einen Kuchen mit Schokolade und Orangen gebacken. Am Abend sind meine Cousins gekommen, und wir haben bis Mitternacht getanzt. Zum Geburtstag habe ich Kopfhörer bekommen. In Lissabon ist es jetzt schon warm, aber das Meer ist noch sehr kalt. Wie feiert ihr Geburtstag in Luxemburg? Schreib mir bald! Liebe Grüße, deine Inês',
    rf: [['Inês ist 13 Jahre alt geworden.', true, 'Im Text: „Letzte Woche bin ich 13 geworden.“'], ['Ihre Mutter hat den Kuchen gebacken.', false, 'Im Text: „Meine Oma hat einen Kuchen … gebacken.“'], ['Am Abend sind die Cousins gekommen.', true, 'Im Text: „Am Abend sind meine Cousins gekommen“.'], ['Inês hat ein Fahrrad bekommen.', false, 'Im Text: „Zum Geburtstag habe ich Kopfhörer bekommen.“'], ['Das Meer ist schon warm.', false, 'Im Text: „aber das Meer ist noch sehr kalt.“'], ['Inês stellt Mia eine Frage.', true, 'Im Text: „Wie feiert ihr Geburtstag in Luxemburg?“']],
    info: [['Was war im Kuchen?', 'Schokolade und Orangen.', ['Äpfel und Zimt.', 'Erdbeeren.', 'Nur Schokolade.'], ['Schokolade und Orangen', 'Orangen und Schokolade', 'mit Schokolade und Orangen']],
      ['Was hat Inês zum Geburtstag bekommen?', 'Kopfhörer.', ['Ein Fahrrad.', 'Ein Handy.', 'Ein Buch.'], ['Kopfhörer', 'Sie hat Kopfhörer bekommen']],
      ['Bis wann haben sie getanzt?', 'Bis Mitternacht.', ['Bis zehn Uhr.', 'Bis zum Morgen.', 'Bis acht Uhr.'], ['bis Mitternacht', 'Mitternacht', 'bis 24 Uhr', 'bis 0 Uhr']]] },
  { titel: 'Prospekt: Laden „Kleiderbox“', text: 'Winter-Angebote! Warme Mütze aus Wolle, in Grau, Rot und Grün: nur 12 € statt 18 €. Dicker Schal, sehr weich: 15 €. Winterjacke „Polar“: wasserdicht, mit großer Kapuze, Größen S bis XL: 79 €. Handschuhe für Kinder und Jugendliche: 9 €. Umtausch innerhalb von 14 Tagen – nur mit Kassenzettel. Geöffnet: Montag bis Samstag, 9 bis 18 Uhr.',
    rf: [['Die Mütze kostet jetzt 12 Euro.', true, 'Im Text: „nur 12 € statt 18 €“.'], ['Die Mütze gibt es nur in Grau.', false, 'Im Text: „in Grau, Rot und Grün“.'], ['Die Winterjacke ist wasserdicht.', true, 'Im Text: „Winterjacke „Polar“: wasserdicht“.'], ['Die Handschuhe sind teurer als der Schal.', false, 'Im Text: Handschuhe 9 €, Schal 15 €. Die Handschuhe sind billiger.'], ['Man kann ohne Kassenzettel umtauschen.', false, 'Im Text: „Umtausch … nur mit Kassenzettel.“'], ['Am Sonntag ist der Laden geschlossen.', true, 'Im Text: „Geöffnet: Montag bis Samstag“ – am Sonntag also nicht.']],
    info: [['Wie viel hat die Mütze vorher gekostet?', '18 Euro.', ['12 Euro.', '15 Euro.', '9 Euro.'], ['18 Euro', '18 €', 'achtzehn Euro', '18']],
      ['Was hat die Winterjacke?', 'Eine große Kapuze.', ['Viele Taschen.', 'Einen Schal.', 'Lichter.'], ['eine große Kapuze', 'große Kapuze', 'Kapuze', 'eine Kapuze']],
      ['Was ist am billigsten?', 'Die Handschuhe.', ['Die Mütze.', 'Der Schal.', 'Die Winterjacke.'], ['die Handschuhe', 'Handschuhe']]] },
  { titel: 'Drei Haustiere in der 7P2', text: 'Malik hat einen Hund. Er heißt Rocky und ist fünf Jahre alt. Rocky ist groß und läuft sehr schnell. Sara hat eine Katze, Luna. Luna ist kleiner als Rocky, aber älter: Sie ist schon acht. Am liebsten schläft sie auf dem Sofa. Ben hat ein Kaninchen, Hoppel. Hoppel ist das jüngste Tier: Er ist erst ein Jahr alt. Er ist auch am kleinsten. Hoppel frisst am liebsten Karotten.',
    rf: [['Rocky ist ein Hund.', true, 'Im Text: „Malik hat einen Hund. Er heißt Rocky“.'], ['Luna ist größer als Rocky.', false, 'Im Text: „Luna ist kleiner als Rocky“.'], ['Luna ist älter als Rocky.', true, 'Im Text: „aber älter: Sie ist schon acht.“ Rocky ist fünf.'], ['Hoppel ist das älteste Tier.', false, 'Im Text: „Hoppel ist das jüngste Tier“.'], ['Hoppel ist am kleinsten.', true, 'Im Text: „Er ist auch am kleinsten.“'], ['Luna schläft am liebsten im Garten.', false, 'Im Text: „Am liebsten schläft sie auf dem Sofa.“']],
    info: [['Wie alt ist Luna?', 'Acht Jahre.', ['Fünf Jahre.', 'Ein Jahr.', 'Zehn Jahre.'], ['acht Jahre', 'acht', '8', '8 Jahre', 'Sie ist acht', 'Sie ist acht Jahre alt']],
      ['Welches Tier ist am jüngsten?', 'Hoppel, das Kaninchen.', ['Rocky, der Hund.', 'Luna, die Katze.', 'Alle sind gleich alt.'], ['Hoppel', 'das Kaninchen', 'Hoppel das Kaninchen', 'Bens Kaninchen']],
      ['Was frisst Hoppel am liebsten?', 'Karotten.', ['Salat.', 'Äpfel.', 'Brot.'], ['Karotten', 'Möhren']]] },
  { titel: 'Aushang: Regeln im Schwimmbad', text: 'Herzlich willkommen im Schwimmbad! Kinder unter zehn Jahren dürfen nur mit einem Erwachsenen kommen. Vor dem Schwimmen müsst ihr duschen. Am Becken darf man nicht rennen – es ist rutschig! Eine Badekappe müsst ihr nicht tragen. Essen und Trinken darf man nur im Café, nicht am Becken. Die Rutsche ist von 14 bis 17 Uhr offen. Bei Problemen könnt ihr immer mit dem Bademeister sprechen.',
    rf: [['Kinder unter zehn Jahren dürfen allein kommen.', false, 'Im Text: „Kinder unter zehn Jahren dürfen nur mit einem Erwachsenen kommen.“'], ['Vor dem Schwimmen muss man duschen.', true, 'Im Text: „Vor dem Schwimmen müsst ihr duschen.“'], ['Am Becken darf man rennen.', false, 'Im Text: „Am Becken darf man nicht rennen“.'], ['Man muss keine Badekappe tragen.', true, 'Im Text: „Eine Badekappe müsst ihr nicht tragen.“'], ['Am Becken darf man essen.', false, 'Im Text: „Essen und Trinken darf man nur im Café, nicht am Becken.“'], ['Die Rutsche ist am Nachmittag offen.', true, 'Im Text: „von 14 bis 17 Uhr“ – das ist am Nachmittag.']],
    info: [['Warum darf man am Becken nicht rennen?', 'Es ist rutschig.', ['Es ist zu laut.', 'Es ist zu eng.', 'Der Bademeister schläft.'], ['Es ist rutschig', 'rutschig', 'weil es rutschig ist']],
      ['Wo darf man essen und trinken?', 'Nur im Café.', ['Am Becken.', 'Auf der Rutsche.', 'In der Dusche.'], ['im Café', 'Café', 'nur im Café']],
      ['Wann ist die Rutsche offen?', 'Von 14 bis 17 Uhr.', ['Von 10 bis 12 Uhr.', 'Den ganzen Tag.', 'Von 17 bis 20 Uhr.'], ['von 14 bis 17 Uhr', '14 bis 17 Uhr', 'von 14 bis 17', 'am Nachmittag', '14-17 Uhr']]] },
  { titel: 'Interview: Opa Paul und die Schule früher', text: 'Yusuf: Opa Paul, wann bist du in die Schule gekommen? · Opa Paul: Das war 1962. Wir waren 35 Kinder in einer Klasse. · Yusuf: Wie war der Unterricht? · Opa Paul: Sehr streng. Wir mussten still sitzen und durften nicht sprechen. · Yusuf: Hattet ihr Hausaufgaben? · Opa Paul: Ja, jeden Tag. Aber am Nachmittag musste ich zuerst meinem Vater im Garten helfen. · Yusuf: Was wolltest du werden? · Opa Paul: Ich wollte Pilot werden. Aber ich bin Busfahrer geworden – das war auch schön!',
    rf: [['Opa Paul ist 1962 in die Schule gekommen.', true, 'Im Text: „Das war 1962.“'], ['In seiner Klasse waren 25 Kinder.', false, 'Im Text: „Wir waren 35 Kinder in einer Klasse.“'], ['Die Kinder durften im Unterricht sprechen.', false, 'Im Text: „Wir mussten still sitzen und durften nicht sprechen.“'], ['Opa Paul hatte jeden Tag Hausaufgaben.', true, 'Im Text: „Ja, jeden Tag.“'], ['Am Nachmittag musste er seiner Mutter helfen.', false, 'Im Text: „musste ich zuerst meinem Vater im Garten helfen.“'], ['Opa Paul ist Busfahrer geworden.', true, 'Im Text: „Aber ich bin Busfahrer geworden“.']],
    info: [['Wie war der Unterricht?', 'Sehr streng.', ['Sehr lustig.', 'Sehr laut.', 'Sehr kurz.'], ['streng', 'sehr streng', 'Er war sehr streng']],
      ['Was wollte Opa Paul werden?', 'Pilot.', ['Busfahrer.', 'Lehrer.', 'Gärtner.'], ['Pilot', 'Er wollte Pilot werden']],
      ['Wem musste Opa Paul im Garten helfen?', 'Seinem Vater.', ['Seiner Mutter.', 'Seinem Bruder.', 'Dem Lehrer.'], ['seinem Vater', 'dem Vater', 'Vater', 'sein Vater']]] },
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
        schritte(['Lies zuerst die <b>Frage</b> oder den Satz.', 'Such im Text das <b>Schlüsselwort</b>. Das ist das wichtigste Wort der Frage: ein Name, eine Zahl, ein Preis, ein Tag.', 'Lies den Satz im Text <b>genau</b> und vergleiche.']) +
        kasten(TEXTE[0]) +
        achtung('Nicht raten! Die Antwort steht immer im Text.') +
        soTest('Lies den Text. Richtig oder falsch?', '', '„Ihre Mutter hat den Kuchen gebacken.“', '<b>falsch</b> – im Text steht: Meine <b>Oma</b> hat einen Kuchen gebacken.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Richtig oder falsch: Vergleiche und Regeln', kurz: 'Achte auf <b>Zahlen, Preise, Namen</b>, auf <b>-er / am …sten</b> und auf <b>darf / muss / nicht</b>.',
      html: () => lead('Falsche Sätze sehen fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders.') +
        schritte(['Such die passende Stelle im Text.', 'Vergleiche genau: <b>Zahlen, Preise, Namen</b>, Vergleiche (<b>kleiner, am größten</b>) und <b>darf / muss / nicht</b>.', 'Stimmt <b>alles</b>? → richtig. Ist ein Teil anders? → falsch.']) +
        regeln(['Text: „Luna ist <b>kleiner</b> als Rocky“ – Satz: „Luna ist <b>größer</b> als Rocky“ → falsch', 'Text: „Am Becken darf man <b>nicht</b> rennen“ – Satz: „Am Becken darf man rennen“ → falsch']) +
        achtung('Andere Wörter mit gleichem Sinn sind <b>richtig</b>: „Eine Badekappe müsst ihr nicht tragen“ = „Man muss keine Badekappe tragen“.') +
        soTest('Lies den Text. Richtig oder falsch?', '', '„Hoppel ist das älteste Tier.“', '<b>falsch</b> – im Text steht: Hoppel ist das jüngste Tier.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Wie viel?</b> → Preis, Zahl · <b>Wann?</b> → Zeit · <b>Wer?</b> / <b>Wem?</b> → Person · <b>Warum?</b> → Grund. Antworte kurz.',
      html: () => lead('Das <b>Fragewort</b> sagt dir, was du im Text suchst: <b>Wie viel?</b> → einen Preis, eine Zahl. <b>Wann?</b> → eine Zeit. <b>Wer? Wem?</b> → eine Person. <b>Warum?</b> → einen Grund.') +
        schritte(['Lies das Fragewort: Was suchst du?', 'Such das Schlüsselwort im Text.', 'Schreib eine <b>kurze</b> Antwort. Ein paar Wörter reichen.']) +
        regeln(['Wie viel hat die Mütze vorher gekostet? – <b>18 Euro.</b>', 'Wann ist die Rutsche offen? – <b>Von 14 bis 17 Uhr.</b>']) +
        achtung('Bei „vorher“ und „jetzt“ genau lesen: „nur 12 € statt 18 €“ – <b>jetzt</b> 12 €, <b>vorher</b> 18 €.') +
        soTest('Lies den Text. Beantworte die Fragen.', '', 'Warum darf man am Becken nicht rennen?', '<b>Es ist rutschig.</b>'),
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

// ---------- Etappe 7: Mein Text – E-Mail an eine Brieffreundin ----------
const E7 = {
  id: 'text', t: 'Mein Text: E-Mail ins Ausland', sy: '✍️', farbe: '#2fd3a0', ex: 'Teil 7', punkte: 8,
  imTest: [['Antworte deiner Brieffreundin Rita (acht ganze Sätze): Bedank dich. Wie feiert ihr Geburtstag? Was isst du gern? Vergleiche Luxemburg mit ihrem Land. Was musst oder darfst du in der Schule? Wie war es früher, als du klein warst? Stell eine Frage. Grüße am Ende.']],
  regeln: [{ t: 'So schreibst du eine persönliche E-Mail', kurz: '',
    html: () => lead('Im Test antwortest du auf eine E-Mail aus einem anderen Land. Hier baust du deinen Text <b>einmal</b> – dann lernst du ihn, bis er sitzt.') +
      textKasten('Beispiel: Mia antwortet Rita', 'Liebe Rita, vielen Dank für deine E-Mail. Bei uns in Luxemburg singen wir „Happy Birthday“ und essen Kuchen. Am liebsten esse ich Gromperekichelcher mit Apfelmus. Luxemburg ist viel kleiner als Portugal. In der Schule dürfen wir das Handy nicht benutzen. Als Kind wollte ich Feuerwehrfrau werden. Jetzt habe ich eine Frage: Was machst du in den Ferien? Liebe Grüße von Mia') +
      schritte(['Lies die Frage und nimm den Satzanfang.', 'Ergänze mit deinen Wörtern.', 'Nutze die Bausteine: klein<b>er als</b> … · Wir <b>müssen</b> / <b>dürfen</b> … · Als Kind <b>wollte</b> / <b>konnte</b> ich …', 'Prüfe: Anrede mit Komma, dann klein weiter. Am Ende „Liebe Grüße von …“ ohne Punkt.']) +
      achtung('Du darfst Dinge erfinden. Deine Adresse und deine Telefonnummer gehören <b>nicht</b> in die E-Mail.') }],
  schreiben: {
    consigne: ['Antworte deiner Brieffreundin Rita. Schreib einen ganzen Satz.'],
    merken: ['Liebe Rita, vielen Dank für … · Bei uns in Luxemburg …', 'Am liebsten esse ich … · Luxemburg ist …er als …', 'In der Schule müssen / dürfen wir … · Als Kind wollte / konnte ich …', 'Jetzt habe ich eine Frage: …? · Liebe Grüße von …'],
    felder: [
      { id: 'dank', frage: 'Beginne mit der Anrede und bedank dich.', vor: 'Liebe Rita, vielen Dank für', beispiele: ['deine E-Mail', 'deinen Brief und die Fotos', 'deine lange E-Mail'], muss: 'dank' },
      { id: 'feiern', frage: 'Wie feiert ihr Geburtstag?', vor: 'Bei uns in Luxemburg', beispiele: ['singen wir „Happy Birthday“ und essen Kuchen', 'feiere ich mit meinen Freunden im Jugendhaus', 'essen wir zusammen mit der Familie'], muss: 'feier|sing|ess|geburtstag|kuchen|bei uns' },
      { id: 'essen', frage: 'Was isst du am liebsten?', vor: 'Am liebsten esse ich', beispiele: ['Pizza', 'Gromperekichelcher mit Apfelmus', 'Pasta mit Tomatensoße'], muss: 'ess|mag|lieb' },
      { id: 'vergleich', frage: 'Vergleiche Luxemburg mit Ritas Land (Portugal).', vor: 'Luxemburg ist', beispiele: ['viel kleiner als Portugal', 'im Winter kälter als Portugal', 'nicht so warm wie Portugal'], muss: '\\b(als|wie)\\b' },
      { id: 'schule', frage: 'Was musst oder darfst du in der Schule?', vor: 'In der Schule', beispiele: ['müssen wir pünktlich sein', 'dürfen wir das Handy nicht benutzen', 'müssen wir keine Uniform tragen'], muss: 'muss|müss|darf|dürf' },
      { id: 'frueher', frage: 'Wie war es früher, als du klein warst?', vor: 'Als Kind', beispiele: ['wollte ich Feuerwehrfrau werden', 'konnte ich noch nicht schwimmen', 'musste ich um acht Uhr ins Bett gehen'], muss: 'wollte|konnte|musste|durfte|\\bwar\\b|hatte' },
      { id: 'frage', frage: 'Stell Rita eine Frage.', vor: 'Jetzt habe ich eine Frage:', nach: '?', beispiele: ['Was machst du in den Ferien', 'Hast du ein Haustier', 'Wie heißt deine Schule'], muss: '\\b(du|dein|deine|deinen|dich|dir|ihr|euch|eure)\\b' },
      { id: 'gruss', frage: 'Wie endest du deine E-Mail?', vor: 'Liebe Grüße von', nach: '', beispiele: ['Mia', 'Noah', 'Lio'], muss: 'gr(ü|ue)(ß|ss)e|bis bald' },
    ],
  },
};

export default {
  code: 'TEST-DE3', fach: 'de', nr: 3, titel: 'Andere Länder, andere Sitten', thema: 'Briefe, Kleidung und Adjektive, Vergleiche, Regeln mit müssen und dürfen, früher und heute, Zeitangaben, Essen und Feste', a1: '#1f8a70', a2: '#5fd6b8', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6, E7],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Rucksack „Weltreise“', { art: 'ruecken', sy: '🌍', wert: 'rucksack', farbe: '#1f8a70' }],
};
