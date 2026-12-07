// Prüfungs-Training Deutsch · Modul 9 „Arbeitswelt und Jugendschutz“ (Inhalte: Modulheft tools/hefte/inhalt/deutsch-m9.mjs, ALLUX B1:
// Festigung der Module 6–8; Arbeitswelt, Sicherheitshinweise, Arbeits- und Jugendschutz)
// 7 Etappen = 7 Teile des Tests, zusammen 60 Punkte. Stufe 0 = antippen, Stufe 1 = Kacheln oder antippen, ab Stufe 2 = selbst schreiben.
// Personen, Betriebe und Texte: ausgedacht. Regeln zum Jugendschutz vereinfacht wie im Modulheft (genaue Auskunft: ITM).
import { esc, zufall, mischen, ganz, wahlAus, lead, achtung, trick, regeln, soTest, tabelle, textKasten } from './pruefung-hilfe.js';

const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [].concat(loesung).map(String), warum, ...x });
const K = (frage, kacheln, loesungen, warum, x = {}) => ({ typ: 'kacheln', frage, kacheln: mischen(kacheln), folge: kacheln, loesungen: [].concat(loesungen), warum, ...x });
// Kacheln mit einer falschen Extra-Kachel
const KX = (frage, folge, extra, warum, x = {}) => ({ typ: 'kacheln', frage, kacheln: mischen(folge.concat(extra)), folge, loesungen: [folge.join(' ')], warum, ...x });
// „So gehst du vor“: Vorgehen als nummerierte Schritte
const schritte = (z) => '<p class="pf-schritt"><b>So gehst du vor:</b></p><ol class="pf-schritte">' + z.map((x) => '<li>' + x + '</li>').join('') + '</ol>';
const L = '<span class="pf-luecke">___</span>';
const lueckeSatz = (s) => esc(s).replace('___', L);
const teile = (s) => { const i = s.indexOf('___'); return { vor: s.slice(0, i).trim(), nach: s.slice(i + 3).trim() }; };
// Lückensatz zum Schreiben: Die Frage ist nur der Hinweis, der Satz steht um das Eingabefeld herum
const TL = (hinweis, satz, r, warum, x = {}) => T(hinweis, r, warum, { ...teile(satz), breit: true, ...x });

// ---------- Etappe 1: Adjektive vor dem Nomen ----------
// [Satz, Adjektiv-Stamm, Endung, Grund]
const ADJ_DER = [['Das ist der ___ Laptop.', 'neu', 'e', 'der … (Nominativ, maskulin) → -e'], ['Lara zeigt den ___ Laptop.', 'neu', 'en', 'den … (Akkusativ, maskulin) → -en'],
  ['Die ___ Dusche ist im Keller.', 'warm', 'e', 'die … (feminin) → -e'], ['Das ___ Auto steht in der Werkstatt.', 'kaputt', 'e', 'das … (Nominativ, neutral) → -e'],
  ['Der Mechaniker repariert das ___ Auto.', 'kaputt', 'e', 'das … (Akkusativ, neutral) → -e'], ['Wir brauchen die ___ Handschuhe.', 'dick', 'en', 'die … (Plural) → -en'],
  ['Die ___ Noten in Mathe sind wichtig.', 'gut', 'en', 'die … (Plural) → -en'], ['Ich nehme den ___ Helm.', 'blau', 'en', 'den … (Akkusativ, maskulin) → -en'],
  ['Der ___ Kunde ist zufrieden.', 'freundlich', 'e', 'der … (Nominativ, maskulin) → -e'], ['Kennst du die ___ Kollegin?', 'neu', 'e', 'die … (feminin) → -e'],
  ['Lies die ___ Anleitung genau!', 'kurz', 'e', 'die … (feminin) → -e'], ['Der Meister holt den ___ Kasten.', 'grün', 'en', 'den … (Akkusativ, maskulin) → -en'],
  ['Die ___ Werkstatt ist im Winter kalt.', 'groß', 'e', 'die … (feminin) → -e']];
const ADJ_EIN = [['Lara repariert ein ___ Auto.', 'kaputt', 'es', 'ein … (das Auto) → -es'], ['Das ist ein ___ Beruf.', 'interessant', 'er', 'ein … (der Beruf, Nominativ) → -er'],
  ['Ich suche eine ___ Ausbildung.', 'spannend', 'e', 'eine … (feminin) → -e'], ['Ich habe einen ___ Termin.', 'wichtig', 'en', 'einen … (Akkusativ, maskulin) → -en'],
  ['Wir suchen einen ___ Mitarbeiter.', 'freundlich', 'en', 'einen … (Akkusativ, maskulin) → -en'], ['Sie trägt eine ___ Arbeitshose.', 'sauber', 'e', 'eine … (feminin) → -e'],
  ['Er braucht ___ Noten in Mathe.', 'gut', 'e', 'Plural ohne Artikel → -e'], ['Ich brauche einen ___ Vertrag.', 'schriftlich', 'en', 'einen … (Akkusativ, maskulin) → -en'],
  ['___ Arbeiten sind für Jugendliche verboten.', 'Gefährlich', 'e', 'Plural ohne Artikel → -e'], ['Er ist ein ___ Arbeitnehmer.', 'jung', 'er', 'ein … (der Arbeitnehmer, Nominativ) → -er'],
  ['Nach viereinhalb Stunden gibt es eine ___ Pause.', 'kurz', 'e', 'eine … (feminin) → -e'], ['Das ist kein ___ Gerät.', 'gefährlich', 'es', 'kein … (das Gerät) → -es'],
  ['Ein ___ Helm schützt den Kopf.', 'gut', 'er', 'ein … (der Helm, Nominativ) → -er'], ['Das Fahrrad braucht vorne ein ___ Licht.', 'weiß', 'es', 'ein … (das Licht) → -es']];
const ADJ_DAT = [['Fahr nie mit einem ___ Licht!', 'kaputt', 'en', 'mit einem … (Dativ) → -en'], ['Er wartet hinter dem ___ Lastwagen.', 'groß', 'en', 'hinter dem … (Dativ) → -en'],
  ['Mit einer ___ Jacke sieht man dich besser.', 'hell', 'en', 'mit einer … (Dativ) → -en'], ['Mit einem ___ Helm bist du geschützt.', 'gut', 'en', 'mit einem … (Dativ) → -en'],
  ['Lara arbeitet in einer ___ Werkstatt.', 'modern', 'en', 'in einer … (wo? Dativ) → -en'], ['Wir sprechen mit dem ___ Chef.', 'neu', 'en', 'mit dem … (Dativ) → -en'],
  ['Ben hat sich an einer ___ Maschine verletzt.', 'laufend', 'en', 'an einer … (Dativ) → -en'], ['Ich arbeite gern mit ___ Menschen.', 'nett', 'en', 'mit … (Dativ Plural) → -en'],
  ['Das Eis wird in einem ___ Tuch auf den Fuß gelegt.', 'sauber', 'en', 'in einem … (Dativ) → -en'], ['Nach einem ___ Sturz braucht man einen neuen Helm.', 'schwer', 'en', 'nach einem … (Dativ) → -en'],
  ['Sie fährt mit dem ___ Fahrrad zur Schule.', 'neu', 'en', 'mit dem … (Dativ) → -en']];
// [Satz, Adjektiv, richtige Form, Nomen]
const ADJ_SATZ = [['Ich suche eine Ausbildung.', 'spannend', 'spannende', 'Ausbildung'], ['Das ist ein Beruf.', 'interessant', 'interessanter', 'Beruf'], ['Ich habe einen Termin.', 'wichtig', 'wichtigen', 'Termin'],
  ['Trag immer einen Helm.', 'gut', 'guten', 'Helm'], ['Lara repariert ein Auto.', 'kaputt', 'kaputtes', 'Auto'], ['Wir brauchen einen Vertrag.', 'schriftlich', 'schriftlichen', 'Vertrag'],
  ['Sie arbeitet in einer Werkstatt.', 'hell', 'hellen', 'Werkstatt'], ['Er trägt eine Jacke.', 'gelb', 'gelbe', 'Jacke'], ['Das ist ein Gerät.', 'gefährlich', 'gefährliches', 'Gerät'],
  ['Mia hat ein Praktikum gemacht.', 'kurz', 'kurzes', 'Praktikum'], ['Ben wartet hinter dem Lastwagen.', 'groß', 'großen', 'Lastwagen'], ['Wir suchen eine Kollegin.', 'freundlich', 'freundliche', 'Kollegin']];
const adjKarte = (POOL) => (b) => {
  const [s, st, e, why] = zufall(POOL), r = st + e, warum = esc(why) + ': <b>' + esc(s.replace('___', r)) + '</b>', klein = st.toLowerCase();
  if (b === 0) return W(lueckeSatz(s) + ' <small>(' + klein + ')</small>', r, [st + 'e', st + 'en', st + 'er', st + 'es', st + 'em'], warum, { consigne: ['Ergänze die Adjektivendung.'] });
  return TL('Ergänze das Adjektiv <b>' + klein + '</b> mit der richtigen Endung.', s, r, warum, { consigne: ['Ergänze die Adjektivendung.'] });
};
const E1 = {
  id: 'adj', t: 'Adjektive vor dem Nomen', sy: '🏷', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 10,
  imTest: [['Ergänze die Adjektivendung.'], ['Beschreib genauer mit dem Adjektiv in Klammern.']],
  regeln: [
    { t: 'Nach der, die, das', kurz: 'der neu<b>e</b> Laptop · die warm<b>e</b> Dusche · das kaputt<b>e</b> Auto · aber: den neu<b>en</b> Laptop (Akk. maskulin) · die gut<b>en</b> Noten (Plural)',
      html: () => lead('Steht ein Adjektiv <b>vor</b> einem Nomen, bekommt es eine Endung. Nach <b>der, die, das</b> ist es meistens <b>-e</b>.') +
        schritte(['Schau auf den Artikel vor dem Adjektiv.', 'Ist es <b>den</b> (der-Wort als Objekt) oder ist das Nomen im <b>Plural</b> (die Handschuhe)? → <b>-en</b>.', 'Sonst (der, die, das) → <b>-e</b>.']) +
        tabelle(['', 'maskulin', 'feminin', 'neutral', 'Plural'], [['Nominativ', 'der neu<b>e</b> Laptop', 'die warm<b>e</b> Dusche', 'das kaputt<b>e</b> Auto', 'die gut<b>en</b> Noten'], ['Akkusativ', 'den neu<b>en</b> Laptop', 'die warm<b>e</b> Dusche', 'das kaputt<b>e</b> Auto', 'die gut<b>en</b> Noten']]) +
        achtung('„die“ kann eins oder viele sein: <b>die</b> warme Dusche (eine) – <b>die</b> dicken Handschuhe (viele). Schau auf das Nomen!') +
        soTest('Ergänze die Adjektivendung.', '', 'Lara zeigt den ' + L + ' Laptop. (neu)', 'den neu<b>en</b> Laptop'),
      aufgaben: ['adjDer', 'adjDer'] },
    { t: 'Nach ein, eine, kein – und ohne Artikel', kurz: 'ein neu<b>er</b> Laptop (m) · ein kaputt<b>es</b> Auto (n) · eine warm<b>e</b> Dusche (f) · einen neu<b>en</b> Laptop (Akk. m) · gut<b>e</b> Noten (Plural ohne Artikel)',
      html: () => lead('Nach <b>ein</b> sieht man nicht, ob das Nomen maskulin oder neutral ist. Darum zeigt es das <b>Adjektiv</b>: Die Endung vom Artikel „wandert“ zum Adjektiv.') +
        schritte(['Such den Artikel vom Nomen: der Beruf, das Auto, die Ausbildung.', 'ein + der-Wort → -<b>er</b> (wie d<b>er</b>). ein + das-Wort → -<b>es</b> (wie da<b>s</b>). eine → -<b>e</b>.', 'einen → -<b>en</b>. Plural ohne Artikel (gute Noten) → -<b>e</b>.']) +
        tabelle(['', 'maskulin', 'feminin', 'neutral', 'Plural (ohne Artikel)'], [['Nominativ', 'ein neu<b>er</b> Laptop', 'eine warm<b>e</b> Dusche', 'ein kaputt<b>es</b> Auto', 'gut<b>e</b> Noten'], ['Akkusativ', 'einen neu<b>en</b> Laptop', 'eine warm<b>e</b> Dusche', 'ein kaputt<b>es</b> Auto', 'gut<b>e</b> Noten']]) +
        achtung('Genauso nach <b>kein</b> und <b>mein, dein, sein …</b>: kein gefährlich<b>es</b> Gerät, mein neu<b>er</b> Helm.') +
        soTest('Ergänze die Adjektivendung.', '', 'Lara repariert ein ' + L + ' Auto. (kaputt)', 'ein kaputt<b>es</b> Auto'),
      aufgaben: ['adjEin', 'adjEin', 'adjEin'] },
    { t: 'Im Dativ: immer -en', kurz: 'mit einem gut<b>en</b> Helm · mit einer hell<b>en</b> Jacke · hinter dem groß<b>en</b> Lastwagen · mit nett<b>en</b> Menschen',
      html: () => lead('Nach <b>mit, bei, nach, von, zu, aus</b> und bei <b>wo?</b> (in, an, hinter …) steht der <b>Dativ</b>. Dann ist es leicht: Das Adjektiv endet immer auf <b>-en</b>.') +
        schritte(['Steht vor dem Artikel <b>mit, bei, nach, von, zu, aus</b>? → Dativ.', 'Oder <b>in, an, hinter</b> und es geht um <b>wo?</b> (nicht wohin?) → Dativ.', 'Im Dativ: Adjektiv + <b>-en</b>. Du erkennst den Dativ auch am Artikel: einem, einer, dem.']) +
        tabelle(['', 'maskulin', 'feminin', 'neutral', 'Plural'], [['Dativ', 'mit einem gut<b>en</b> Helm', 'mit einer hell<b>en</b> Jacke', 'mit einem weiß<b>en</b> Licht', 'mit nett<b>en</b> Menschen']]) +
        achtung('Nicht „mit einem gutem Helm“: Das <b>-m</b> steht schon im Artikel (einem), das Adjektiv bekommt <b>-en</b>.') +
        soTest('Ergänze die Adjektivendung.', '', 'Fahr nie mit einem ' + L + ' Licht! (kaputt)', 'mit einem kaputt<b>en</b> Licht'),
      aufgaben: ['adjDativ', 'adjDativ'] },
    { t: 'Genauer beschreiben', kurz: 'Ich suche eine Ausbildung. (spannend) → Ich suche eine <b>spannende</b> Ausbildung.',
      html: () => lead('Im Test bekommst du einen Satz und ein Adjektiv. Du setzt das Adjektiv mit der richtigen Endung <b>vor das Nomen</b>.') +
        schritte(['Welcher <b>Artikel</b> steht vor dem Nomen? (der, ein, einen, mit einem …)', 'Welches <b>Genus</b> hat das Nomen? (der, die, das oder Plural)', 'Nimm die Endung aus den Regeln 1–3 und setz das Adjektiv direkt vor das Nomen.']) +
        tabelle(['Satz', 'mit Adjektiv'], [['Das ist ein Beruf. (interessant)', 'Das ist ein interessant<b>er</b> Beruf.'], ['Ich habe einen Termin. (wichtig)', 'Ich habe einen wichtig<b>en</b> Termin.'], ['Lara repariert ein Auto. (kaputt)', 'Lara repariert ein kaputt<b>es</b> Auto.']]) +
        achtung('Das Adjektiv steht <b>zwischen</b> Artikel und Nomen: eine spannende Ausbildung – nicht „eine Ausbildung spannende“.') +
        soTest('Beschreib genauer mit dem Adjektiv in Klammern.', '', 'Ich suche eine Ausbildung. (spannend)', 'Ich suche eine <b>spannende</b> Ausbildung.'),
      aufgaben: ['adjSatz', 'adjSatz'] },
  ],
  karten: {
    adjDer: { t: 'Endung nach der, die, das', gen: adjKarte(ADJ_DER) },
    adjEin: { t: 'Endung nach ein, eine, kein', gen: adjKarte(ADJ_EIN) },
    adjDativ: { t: 'Endung im Dativ', gen: adjKarte(ADJ_DAT) },
    adjSatz: { t: 'Genauer beschreiben', gen: (b) => {
      const [s, adj, form, nomen] = zufall(ADJ_SATZ), mit = (f) => s.replace(nomen, f + ' ' + nomen), r = mit(form);
      const warum = 'Artikel, Genus und Fall entscheiden: <b>' + esc(r) + '</b>';
      if (b === 0) return W('Welcher Satz ist richtig? <small>(' + adj + ')</small><br>' + esc(s), r, ['e', 'en', 'er', 'es'].map((e) => mit(adj + e)), warum);
      const toks = r.replace(/[.!?]$/, '').split(' '), falsch = adj + (form.endsWith('en') ? 'e' : 'en');
      if (b === 1) return KX('Bau den Satz mit <b>' + adj + '</b>: ' + esc(s) + '<br><small>Eine Kachel passt nicht.</small>', toks, [falsch], warum, { consigne: ['Beschreib genauer mit dem Adjektiv in Klammern.'] });
      return T('Schreib den Satz mit dem Adjektiv <b>' + adj + '</b>: ' + esc(s), r, warum, { breit: true, consigne: ['Beschreib genauer mit dem Adjektiv in Klammern.'] });
    } },
  },
  test: () => [['adjDer', 1], ['adjDer', 1], ['adjDer', 1], ['adjEin', 1], ['adjEin', 1], ['adjEin', 1], ['adjDativ', 1], ['adjDativ', 1], ['adjSatz', 2]],
  spiel: { t: 'Endungs-Blitz', sy: '⚡', was: '-e, -en, -er oder -es? Tipp schnell die richtige Form.', karten: ['adjDer', 'adjEin', 'adjDativ'] },
};

// ---------- Etappe 2: Plusquamperfekt mit nachdem und bevor ----------
// [Satz, hatte/war-Form, Grund]
const HW = [['Nachdem ich die Anzeige gelesen ___, rief ich an.', 'hatte', 'lesen → ich hatte gelesen'], ['Nachdem Malik nach Hause gekommen ___, schrieb er eine E-Mail.', 'war', 'kommen (Bewegung) → er war gekommen'],
  ['Nachdem wir den Betrieb besichtigt ___, wussten wir mehr.', 'hatten', 'besichtigen → wir hatten besichtigt'], ['Nachdem Lara die Prüfung bestanden ___, feierte sie.', 'hatte', 'bestehen → sie hatte bestanden'],
  ['Nachdem Lina gefallen ___, konnte sie nicht mehr laufen.', 'war', 'fallen (Bewegung) → sie war gefallen'], ['Nachdem wir angekommen ___, begann das Training.', 'waren', 'ankommen (Bewegung) → wir waren angekommen'],
  ['Nachdem Ben die Maschine ausgeschaltet ___, wischte er den Staub weg.', 'hatte', 'ausschalten → er hatte ausgeschaltet'], ['Nachdem Amira früh aufgestanden ___, fuhr sie zur Werkstatt.', 'war', 'aufstehen (Veränderung) → sie war aufgestanden'],
  ['Nachdem Yusuf das Kabel herausgezogen ___, wartete er fünf Sekunden.', 'hatte', 'herausziehen → er hatte herausgezogen'], ['Nachdem die Ärztin den Fuß untersucht ___, sagte sie: „Gebrochen ist nichts.“', 'hatte', 'untersuchen → sie hatte untersucht'],
  ['Nachdem Sami zehn Stunden gearbeitet ___, war er sehr müde.', 'hatte', 'arbeiten → er hatte gearbeitet'], ['Nachdem Mia und Noah nach Berlin geflogen ___, besuchten sie ein Museum.', 'waren', 'fliegen (Bewegung) → sie waren geflogen']];
const AUX_F = { hatte: 'war', war: 'hatte', hatten: 'waren', waren: 'hatten', hattest: 'warst', warst: 'hattest' };
// [Satz, Infinitiv, Lösung (Partizip + hatte/war)]
const PQ = [['Nachdem Ben die Maschine ___, wischte er den Staub weg.', 'ausschalten', 'ausgeschaltet hatte'], ['Nachdem Lina ___, konnte sie nicht mehr laufen.', 'fallen', 'gefallen war'],
  ['Nachdem sie den Fuß ___, ging es besser.', 'kühlen', 'gekühlt hatte'], ['Nachdem wir ___, begann das Training.', 'ankommen', 'angekommen waren'],
  ['Nachdem ich die Antworten ___, ging ich zum Gespräch.', 'üben', 'geübt hatte'], ['Nachdem Malik ein Praktikum ___, war er sicher.', 'machen', 'gemacht hatte'],
  ['Nachdem er die Bewerbung ___, schickte er sie ab.', 'schreiben', 'geschrieben hatte'], ['Nachdem Amira im Betrieb ___, begrüßte sie alle.', 'ankommen', 'angekommen war'],
  ['Nachdem Yusuf die Webcam ___, öffnete er das Videoprogramm.', 'einstecken', 'eingesteckt hatte'], ['Nachdem die Klasse in Berlin ___, fuhr sie ins Hotel.', 'landen', 'gelandet war'],
  ['Nachdem du die Karte an das Lesegerät ___, konntest du kopieren.', 'halten', 'gehalten hattest']];
// [Satz 1, Satz 2, nachdem-Teil (Subjekt, …, Partizip, hatte/war), Hauptsatz (Verb zuerst)]
const NACHDEM = [['Ich übte die Antworten.', 'Dann ging ich zum Gespräch.', ['ich', 'die Antworten', 'geübt', 'hatte'], ['ging', 'ich', 'zum Gespräch']],
  ['Er schrieb die Bewerbung.', 'Dann schickte er sie ab.', ['er', 'die Bewerbung', 'geschrieben', 'hatte'], ['schickte', 'er', 'sie', 'ab']],
  ['Sie kam im Betrieb an.', 'Dann begrüßte sie alle.', ['sie', 'im Betrieb', 'angekommen', 'war'], ['begrüßte', 'sie', 'alle']],
  ['Ben schaltete die Maschine aus.', 'Dann wischte er den Staub weg.', ['Ben', 'die Maschine', 'ausgeschaltet', 'hatte'], ['wischte', 'er', 'den Staub', 'weg']],
  ['Lina fiel beim Basketball hin.', 'Dann ging sie zur Ärztin.', ['Lina', 'beim Basketball', 'hingefallen', 'war'], ['ging', 'sie', 'zur Ärztin']],
  ['Malik machte ein Praktikum.', 'Dann war er ganz sicher.', ['Malik', 'ein Praktikum', 'gemacht', 'hatte'], ['war', 'er', 'ganz sicher']],
  ['Yusuf steckte das Kabel ein.', 'Dann leuchtete ein grünes Licht.', ['Yusuf', 'das Kabel', 'eingesteckt', 'hatte'], ['leuchtete', 'ein grünes Licht']],
  ['Wir landeten in Berlin.', 'Dann fuhren wir ins Hotel.', ['wir', 'in Berlin', 'gelandet', 'waren'], ['fuhren', 'wir', 'ins Hotel']],
  ['Sami arbeitete zehn Stunden.', 'Dann war er sehr müde.', ['Sami', 'zehn Stunden', 'gearbeitet', 'hatte'], ['war', 'er', 'sehr müde']]];
// [Satz, Bevor/Nachdem, Grund]
const BN = [['___ du kopierst, meldest du dich an.', 'Bevor', 'Erst anmelden, dann kopieren.'], ['___ ich die Maschine ausgeschaltet hatte, wischte ich den Staub weg.', 'Nachdem', 'Plusquamperfekt (hatte ausgeschaltet) → zuerst ausschalten.'],
  ['___ er mit der Arbeit begann, zog er die Handschuhe an.', 'Bevor', 'Erst Handschuhe, dann Arbeit – gleiche Zeitform.'], ['___ Lina sich verletzt hatte, ging sie zur Ärztin.', 'Nachdem', 'Plusquamperfekt (hatte verletzt) → zuerst die Verletzung.'],
  ['___ du die Maschine sauber machst, schaltest du sie aus.', 'Bevor', 'Sicherheit: erst ausschalten, dann sauber machen.'], ['___ das echte Gespräch beginnt, macht Yusuf einen Test.', 'Bevor', 'Erst der Test, dann das Gespräch.'],
  ['___ Malik das Praktikum gemacht hatte, war er sicher.', 'Nachdem', 'Plusquamperfekt (hatte gemacht) → zuerst das Praktikum.'], ['___ wir in Berlin gelandet waren, fuhren wir ins Hotel.', 'Nachdem', 'Plusquamperfekt (waren gelandet) → zuerst die Landung.'],
  ['___ man einen Helm kauft, sollte man ihn anprobieren.', 'Bevor', 'Erst anprobieren, dann kaufen.'], ['___ ich mich bewarb, informierte ich mich über den Betrieb.', 'Bevor', 'Erst informieren, dann bewerben – gleiche Zeitform.']];
const E2 = {
  id: 'nachdem', t: 'nachdem, bevor, Plusquamperfekt', sy: '⏪', farbe: '#ffd166', ex: 'Teil 2', punkte: 10,
  imTest: [['Ergänze „hatte“ oder „war“.'], ['Ergänze das Plusquamperfekt.'], ['Verbinde die Sätze mit „nachdem“.'], ['Ergänze: bevor oder nachdem?']],
  regeln: [
    { t: 'Plusquamperfekt: hatte / war + Partizip II', kurz: 'Ich <b>hatte</b> ein Praktikum <b>gemacht</b>. · Ich <b>war</b> nach Luxemburg <b>gezogen</b>. – für das, was <b>vorher</b> passiert war.',
      html: () => lead('Du erzählst über die Vergangenheit, und etwas ist <b>noch früher</b> passiert? Dann nimmst du das <b>Plusquamperfekt</b>: hatte oder war + Partizip II.') +
        schritte(['Such das Partizip: gelesen, gekommen …', 'Bewegung oder Veränderung (kommen, fahren, fallen, ankommen, aufstehen)? → <b>war</b>. Sonst → <b>hatte</b>. (Wie im Perfekt: ist → war, hat → hatte.)', 'Passe die Form an die Person an: wir hatte<b>n</b>, wir war<b>en</b>.']) +
        tabelle(['', 'haben → hatte', 'sein → war'], [['ich', '<b>hatte</b> gelesen', '<b>war</b> gekommen'], ['du', '<b>hattest</b> gelesen', '<b>warst</b> gekommen'], ['er / sie', '<b>hatte</b> gelesen', '<b>war</b> gekommen'], ['wir', '<b>hatten</b> gelesen', '<b>waren</b> gekommen'], ['sie (viele)', '<b>hatten</b> gelesen', '<b>waren</b> gekommen']]) +
        achtung('Zwei Personen (Mia und Noah) sind „sie (viele)“: …, nachdem sie geflogen <b>waren</b>.') +
        soTest('Ergänze „hatte“ oder „war“.', '', 'Nachdem Malik nach Hause gekommen ' + L + ', schrieb er eine E-Mail.', '… gekommen <b>war</b>, …'),
      aufgaben: ['hatteWar', 'hatteWar'] },
    { t: 'Die Form im nachdem-Satz', kurz: '(ausschalten) Nachdem Ben die Maschine <b>ausgeschaltet hatte</b>, … · (fallen) Nachdem Lina <b>gefallen war</b>, …',
      html: () => lead('Im <b>nachdem</b>-Satz steht das Plusquamperfekt ganz am Ende: zuerst das <b>Partizip II</b>, dann <b>hatte</b> oder <b>war</b>.') +
        schritte(['Bilde das Partizip II: ausschalten → aus<b>ge</b>schaltet, fallen → gefallen.', 'hatte oder war? (Bewegung, Veränderung → war)', 'Schreib beides in die Lücke: zuerst Partizip, dann hatte/war: ausgeschaltet <b>hatte</b>.']) +
        tabelle(['Verb', 'am Ende vom nachdem-Satz'], [['ausschalten', '… die Maschine aus<b>ge</b>schaltet <b>hatte</b>,'], ['kühlen', '… den Fuß <b>ge</b>kühlt <b>hatte</b>,'], ['schreiben', '… die Bewerbung <b>ge</b>schrieben <b>hatte</b>,'], ['ankommen', '… im Betrieb an<b>ge</b>kommen <b>war</b>,']]) +
        achtung('Reihenfolge im Nebensatz: <b>Partizip + hatte</b> – nicht „hatte ausgeschaltet“.') +
        soTest('Ergänze das Plusquamperfekt.', '', '(kühlen) Nachdem sie den Fuß ' + L + ', ging es besser.', '… den Fuß <b>gekühlt hatte</b>, …'),
      aufgaben: ['plusqForm', 'plusqForm'] },
    { t: 'Sätze mit nachdem', kurz: '<b>Nachdem</b> ich geübt <b>hatte</b>, <b>ging</b> ich zum Gespräch. – nachdem-Satz: Plusquamperfekt · nach dem Komma: sofort das Verb (Präteritum).',
      html: () => lead('Mit <b>nachdem</b> verbindest du zwei Ereignisse: Zuerst passiert A, dann B.') +
        schritte(['Nimm den ersten Satz (A) und mach daraus den nachdem-Satz: Nachdem ich die Antworten geübt <b>hatte</b>,', 'Nimm den zweiten Satz (B) ohne „Dann“: ging ich zum Gespräch.', 'Nach dem Komma steht sofort das <b>Verb</b>, dann die Person: …, <b>ging ich</b> zum Gespräch.']) +
        tabelle(['nachdem-Satz (zuerst)', 'Hauptsatz (danach)'], [['Nachdem ich die Antworten geübt <b>hatte</b>,', '<b>ging</b> ich zum Gespräch.'], ['Nachdem er die Bewerbung geschrieben <b>hatte</b>,', '<b>schickte</b> er sie ab.'], ['Nachdem sie im Betrieb angekommen <b>war</b>,', '<b>begrüßte</b> sie alle.']]) +
        achtung('Merk dir: <b>Verb – Komma – Verb</b>. Nicht: „…, ich ging zum Gespräch“.') +
        soTest('Verbinde die Sätze mit „nachdem“.', '', 'Ich übte die Antworten. Dann ging ich zum Gespräch.', '<b>Nachdem</b> ich die Antworten geübt <b>hatte</b>, <b>ging</b> ich zum Gespräch.'),
      aufgaben: ['nachdemSatz', 'nachdemSatz'] },
    { t: 'bevor oder nachdem?', kurz: '<b>bevor</b>: Das andere passiert zuerst (gleiche Zeitform). · <b>nachdem</b>: Das im nachdem-Satz passiert zuerst.',
      html: () => lead('<b>bevor</b> und <b>nachdem</b> zeigen die Reihenfolge – aber andersherum. Die <b>Zeitform</b> verrät dir das richtige Wort.') +
        schritte(['Schau auf das Verb im Satz mit der Lücke.', 'Steht dort <b>hatte / war</b> + Partizip (hatte ausgeschaltet)? → <b>Nachdem</b>.', 'Haben beide Teile die <b>gleiche</b> Zeitform (begann … zog / kopierst … meldest)? → <b>Bevor</b>.']) +
        tabelle(['', 'Beispiel', 'Was passiert zuerst?'], [['<b>bevor</b>', 'Bevor er mit der Arbeit <b>begann</b>, <b>zog</b> er die Handschuhe an.', 'Handschuhe anziehen'], ['<b>nachdem</b>', 'Nachdem sie sich verletzt <b>hatte</b>, <b>ging</b> sie zur Ärztin.', 'sich verletzen']]) +
        achtung('Sicherheit zuerst: <b>Bevor</b> du die Maschine sauber machst, schaltest du sie aus.') +
        soTest('Ergänze: bevor oder nachdem?', '', L + ' Lina sich verletzt hatte, ging sie zur Ärztin.', '<b>Nachdem</b> – „hatte verletzt“ ist Plusquamperfekt.'),
      aufgaben: ['bevorNachdem', 'bevorNachdem'] },
  ],
  karten: {
    hatteWar: { t: 'hatte oder war?', gen: (b) => {
      const [s, r, why] = zufall(HW), warum = esc(why) + ': <b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W(lueckeSatz(s), r, [], warum, { optionen: ['hatte', 'hatten', 'war', 'waren'], consigne: ['Ergänze „hatte“ oder „war“.'] });
      return TL('Ergänze <b>hatte</b> oder <b>war</b> in der richtigen Form.', s, r, warum, { consigne: ['Ergänze „hatte“ oder „war“.'] });
    } },
    plusqForm: { t: 'Plusquamperfekt bilden', gen: (b) => {
      const [s, inf, r] = zufall(PQ), [part, aux] = r.split(' '), warum = inf + ' → <b>' + r + '</b>: ' + esc(s.replace('___', r));
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + inf + ')</small>', r, [aux + ' ' + part, part + ' ' + AUX_F[aux], inf + ' ' + aux], warum, { consigne: ['Ergänze das Plusquamperfekt.'] });
      return TL('Ergänze das Plusquamperfekt von <b>' + inf + '</b>.', s, r, warum, { consigne: ['Ergänze das Plusquamperfekt.'] });
    } },
    nachdemSatz: { t: 'Sätze mit nachdem', gen: (b) => {
      const [a, c, ns, hs] = zufall(NACHDEM), teil = ns.join(' ') + ', ' + hs.join(' '), r = 'Nachdem ' + teil + '.';
      const warum = 'nachdem-Satz mit ' + ns[3] + ' am Ende, nach dem Komma sofort das Verb: <b>' + esc(r) + '</b>';
      if (b === 0) return W('Verbinde mit <b>nachdem</b>: ' + esc(a) + ' ' + esc(c), r, ['Nachdem ' + [ns[0], ns[3], ns[1], ns[2]].join(' ') + ', ' + hs.join(' ') + '.', 'Nachdem ' + ns.join(' ') + ', ' + [hs[1], hs[0], ...hs.slice(2)].join(' ') + '.', 'Nachdem ' + [ns[0], ns[1], ns[2], AUX_F[ns[3]]].join(' ') + ', ' + hs.join(' ') + '.'], warum);
      if (b === 1) return K('Verbinde mit <b>nachdem</b>: ' + esc(a) + ' ' + esc(c) + '<br><small>Bau den Satz nach „Nachdem …“.</small>', [ns[0], ns[1], ns[2], ns[3] + ',', ...hs], [teil], warum, { consigne: ['Verbinde die Sätze mit „nachdem“.'] });
      return T('Verbinde mit <b>nachdem</b>. Beginne mit „Nachdem“.<br>' + esc(a) + ' ' + esc(c), r, warum, { breit: true, consigne: ['Verbinde die Sätze mit „nachdem“.'] });
    } },
    bevorNachdem: { t: 'bevor oder nachdem?', gen: () => {
      const [s, r, why] = zufall(BN);
      return W(lueckeSatz(s), r, [], esc(why) + ' → <b>' + esc(s.replace('___', r)) + '</b>', { optionen: ['Bevor', 'Nachdem'], consigne: ['Ergänze: bevor oder nachdem?'] });
    } },
  },
  test: () => [['hatteWar', 1], ['hatteWar', 1], ['plusqForm', 1], ['plusqForm', 1], ['plusqForm', 1], ['nachdemSatz', 2], ['nachdemSatz', 1], ['bevorNachdem', 1], ['bevorNachdem', 1]],
  spiel: { t: 'Zeit-Blitz', sy: '⏪', was: 'hatte oder war? bevor oder nachdem? Tipp schnell die richtige Antwort.', karten: ['hatteWar', 'bevorNachdem'] },
};

// ---------- Etappe 3: Passiv in Anleitungen, Berichten und Regeln ----------
// [Imperativ, Teile im Passiv (Subjekt, wird/werden, …, Partizip), falsches Partizip]
const ANL = [['Lege das Papier ins Fach.', ['Das Papier', 'wird', 'ins Fach', 'gelegt'], 'gelegen'], ['Drücke die Start-Taste.', ['Die Start-Taste', 'wird', 'gedrückt'], 'gedrücken'],
  ['Wähle die Farbe aus.', ['Die Farbe', 'wird', 'ausgewählt'], 'geausgewählt'], ['Lege das Original auf das Glas.', ['Das Original', 'wird', 'auf das Glas', 'gelegt'], 'gelegen'],
  ['Schließe die Tür.', ['Die Tür', 'wird', 'geschlossen'], 'geschließt'], ['Öffne das Videoprogramm.', ['Das Videoprogramm', 'wird', 'geöffnet'], 'geöffnen'],
  ['Stecke das Kabel in einen anderen Anschluss.', ['Das Kabel', 'wird', 'in einen anderen Anschluss', 'gesteckt'], 'gestecken'], ['Schalte die Maschine aus.', ['Die Maschine', 'wird', 'ausgeschaltet'], 'geausschaltet'],
  ['Ziehe das Papier vorsichtig heraus.', ['Das Papier', 'wird', 'vorsichtig', 'herausgezogen'], 'herausgeziehen'], ['Lege die Bretter auf die Werkbank.', ['Die Bretter', 'werden', 'auf die Werkbank', 'gelegt'], 'gelegen'],
  ['Ziehe die Handschuhe an.', ['Die Handschuhe', 'werden', 'angezogen'], 'angeziehen'], ['Wähle die Anzahl der Kopien aus.', ['Die Anzahl der Kopien', 'wird', 'ausgewählt'], 'geausgewählt']];
// [Satz, Zeit p = Präsens / v = Präteritum, Subjekt, Plural?]
const BER = [['Die Wunde ___ gereinigt und verbunden.', 'v', 'die Wunde', 0], ['Ben ___ danach zur Ärztin gebracht.', 'v', 'Ben', 0], ['Die Bretter ___ eine Stunde lang geschliffen.', 'v', 'die Bretter', 1],
  ['Alle Unfälle ___ dem Meister gemeldet.', 'v', 'alle Unfälle', 1], ['Der Erste-Hilfe-Kasten ___ sofort geholt.', 'v', 'der Erste-Hilfe-Kasten', 0], ['Gestern ___ die neuen Helme verteilt.', 'v', 'die neuen Helme', 1],
  ['Im Betrieb ___ jeder Unfall gemeldet.', 'p', 'jeder Unfall', 0], ['Mit dem Diagnosegerät ___ die Fehler gesucht.', 'p', 'die Fehler', 1], ['Auf der Hebebühne ___ das Auto hochgehoben.', 'p', 'das Auto', 0],
  ['In der Kantine ___ jeden Tag 200 Essen gekocht.', 'p', '200 Essen', 1], ['Der Ausweis ___ an der Kasse kontrolliert.', 'p', 'der Ausweis', 0], ['Im Praktikum ___ die Aufgaben jeden Morgen besprochen.', 'p', 'die Aufgaben', 1]];
const HV = { p: ['wird', 'werden'], v: ['wurde', 'wurden'] };
// [Satz, Infinitiv, Partizip]
const MODALP = [['Alkohol darf nicht an 14-Jährige ___.', 'verkaufen', 'verkauft'], ['Der Ausweis kann an der Kasse ___.', 'kontrollieren', 'kontrolliert'], ['Die Regeln müssen von allen ___.', 'beachten', 'beachtet'],
  ['Der Gurt muss vor dem Start ___.', 'schließen', 'geschlossen'], ['Die Maschine darf nur mit Schutzbrille ___.', 'benutzen', 'benutzt'], ['Jeder Unfall muss sofort ___.', 'melden', 'gemeldet'],
  ['Staub darf nie mit der Hand ___.', 'entfernen', 'entfernt'], ['Der Helm muss nach einem schweren Sturz ___.', 'wechseln', 'gewechselt'], ['Jugendliche dürfen nachts nicht ___.', 'beschäftigen', 'beschäftigt'],
  ['Der Vertrag muss vor dem Ferienjob ___.', 'unterschreiben', 'unterschrieben']];
const E3 = {
  id: 'passiv', t: 'Passiv: Anleitung, Bericht, Regel', sy: '⚙️', farbe: '#7dffb0', ex: 'Teil 3', punkte: 8,
  imTest: [['Schreib die Anleitung im Passiv.'], ['Ergänze: wird, werden, wurde oder wurden.'], ['Ergänze das Passiv mit Modalverb.']],
  regeln: [
    { t: 'Passiv in Anleitungen', kurz: 'Drücke die Start-Taste. → Die Start-Taste <b>wird gedrückt</b>.',
      html: () => lead('Anleitungen gibt es in zwei Formen: mit <b>Imperativ</b> (für eine Person) oder im <b>Passiv</b> (allgemein). Im Passiv ist wichtig, <b>was</b> gemacht wird – nicht wer.') +
        schritte(['Das <b>Objekt</b> aus dem Imperativ kommt nach vorn: die Start-Taste → <b>Die Start-Taste</b>.', 'Dann <b>wird</b> (eine Sache) oder <b>werden</b> (viele Sachen).', 'Das <b>Partizip II</b> kommt ans Ende: gedrückt. Trennbare Verben: aus|wählen → aus<b>ge</b>wählt.']) +
        tabelle(['Imperativ', 'Passiv Präsens'], [['<b>Lege</b> das Original auf das Glas.', 'Das Original <b>wird</b> auf das Glas <b>gelegt</b>.'], ['<b>Wähle</b> die Farbe <b>aus</b>.', 'Die Farbe <b>wird</b> <b>ausgewählt</b>.'], ['<b>Ziehe</b> die Handschuhe <b>an</b>.', 'Die Handschuhe <b>werden</b> <b>angezogen</b>.']]) +
        achtung('Das Partizip von legen heißt <b>gelegt</b> (nicht „gelegen“). Und nicht „geausgewählt“ – das ge steht in der Mitte.') +
        soTest('Schreib die Anleitung im Passiv.', '', 'Drücke die Start-Taste.', 'Die Start-Taste <b>wird gedrückt</b>.'),
      aufgaben: ['anleitung', 'anleitung'] },
    { t: 'Passiv im Bericht: wurde / wurden', kurz: 'Die Wunde <b>wurde</b> gereinigt. · Die Bretter <b>wurden</b> geschliffen. – im Präsens: wird / werden',
      html: () => lead('Im <b>Unfallbericht</b> erzählst du, was passiert ist. Dann steht das Passiv im <b>Präteritum</b>: wurde, wurden. Regeln im Betrieb stehen im <b>Präsens</b>: wird, werden.') +
        schritte(['Welche Zeit steht in der Klammer? Präsens oder Präteritum?', 'Frag: <b>Was</b> wird gemacht? Eins (die Wunde, Ben) oder viele (die Bretter, alle Unfälle)?', 'Nimm die Form aus der Tabelle.']) +
        tabelle(['', 'eine Sache', 'viele Sachen'], [['Präsens', 'Jeder Unfall <b>wird</b> gemeldet.', 'Die Fehler <b>werden</b> gesucht.'], ['Präteritum', 'Die Wunde <b>wurde</b> gereinigt.', 'Die Bretter <b>wurden</b> geschliffen.']]) +
        achtung('<b>jeder</b> ist eins: Jeder Unfall <b>wird</b> gemeldet. Zahlen ab 2 sind viele: 200 Essen <b>werden</b> gekocht.') +
        soTest('Ergänze: wird, werden, wurde oder wurden.', '', 'Ben ' + L + ' danach zur Ärztin gebracht. (Präteritum)', 'Ben <b>wurde</b> danach zur Ärztin gebracht.'),
      aufgaben: ['bericht', 'bericht'] },
    { t: 'Passiv mit Modalverb in Regeln', kurz: 'Alkohol <b>darf</b> nicht an Kinder <b>verkauft werden</b>. – Modalverb auf Position 2, am Ende: Partizip II + werden.',
      html: () => lead('Regeln und Gesetze benutzen oft das Passiv mit <b>müssen</b>, <b>dürfen</b> oder <b>können</b>. Am Ende stehen dann zwei Wörter.') +
        schritte(['Position 2: das Modalverb (muss, darf, kann).', 'Am Ende zuerst das <b>Partizip II</b>: beachtet, geschlossen.', 'Ganz am Ende <b>werden</b>: … beachtet <b>werden</b>.']) +
        tabelle(['Subjekt', 'Modalverb', '…', 'Ende'], [['Der Gurt', '<b>muss</b>', 'vor dem Start', '<b>geschlossen werden</b>.'], ['Der Ausweis', '<b>kann</b>', 'an der Kasse', '<b>kontrolliert werden</b>.'], ['Alkohol', '<b>darf</b>', 'nicht an 14-Jährige', '<b>verkauft werden</b>.']]) +
        achtung('Zuerst das Partizip, dann <b>werden</b>: verkauft werden (nicht: werden verkauft). Und kein ge bei -ieren, be-, ver-: kontrolliert, beachtet, verkauft.') +
        soTest('Ergänze das Passiv mit Modalverb.', '', '(beachten) Die Regeln müssen von allen ' + L + '.', 'Die Regeln müssen von allen <b>beachtet werden</b>.'),
      aufgaben: ['modalPassiv', 'modalPassiv'] },
  ],
  karten: {
    anleitung: { t: 'Anleitung im Passiv', gen: (b) => {
      const [imp, k, fp] = zufall(ANL), n = k.length, subj = k[0], aux = k[1], part = k[n - 1], mitte = k.slice(2, n - 1), aux2 = aux === 'wird' ? 'werden' : 'wird', r = k.join(' ') + '.';
      const warum = (aux === 'wird' ? 'Eine Sache' : 'Viele Sachen') + ' → <b>' + aux + '</b>, das Partizip am Ende: <b>' + esc(r) + '</b>';
      if (b === 0) return W('Schreib im Passiv: <b>' + esc(imp) + '</b>', r, [[subj, aux2, ...mitte, part].join(' ') + '.', [subj, aux, part, ...mitte].join(' ') + '.', [subj, aux, ...mitte, fp].join(' ') + '.'], warum);
      if (b === 1) return KX('Schreib im Passiv: <b>' + esc(imp) + '</b><br><small>Der Satz beginnt mit „' + esc(subj) + '“. Eine Kachel passt nicht.</small>', k, [aux2], warum, { consigne: ['Schreib die Anleitung im Passiv.'] });
      return T('Schreib im Passiv: <b>' + esc(imp) + '</b><br><small>Der Satz beginnt mit „' + esc(subj) + '“.</small>', r, warum, { breit: true, consigne: ['Schreib die Anleitung im Passiv.'] });
    } },
    bericht: { t: 'wird, werden, wurde, wurden', gen: (b) => {
      const [s, z, subj, pl] = zufall(BER), r = HV[z][pl], zeit = z === 'p' ? 'Präsens' : 'Präteritum';
      const warum = zeit + ', ' + esc(subj) + ' = ' + (pl ? 'viele' : 'eins') + ' → <b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W(lueckeSatz(s) + ' <small>(' + zeit + ')</small>', r, [], warum, { optionen: ['wird', 'werden', 'wurde', 'wurden'], consigne: ['Ergänze: wird, werden, wurde oder wurden.'] });
      return TL('Ergänze das Passiv im <b>' + zeit + '</b>: wird, werden, wurde oder wurden.', s, r, warum, { consigne: ['Ergänze: wird, werden, wurde oder wurden.'] });
    } },
    modalPassiv: { t: 'Passiv mit Modalverb', gen: (b) => {
      const [s, inf, part] = zufall(MODALP), r = part + ' werden', warum = 'Am Ende: Partizip II + werden → <b>' + esc(s.replace('___', r)) + '</b>';
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + inf + ')</small>', r, ['werden ' + part, part + ' wird', inf + ' werden'], warum, { consigne: ['Ergänze das Passiv mit Modalverb.'] });
      return TL('Ergänze das Passiv mit Modalverb (<b>' + inf + '</b>).', s, r, warum, { consigne: ['Ergänze das Passiv mit Modalverb.'] });
    } },
  },
  test: () => [['anleitung', 2], ['anleitung', 1], ['bericht', 1], ['bericht', 1], ['modalPassiv', 1], ['modalPassiv', 1], ['modalPassiv', 1]],
};

// ---------- Etappe 4: Sicherheitshinweise – Imperativ und Regeln ----------
// [Satz, Infinitiv, Person, richtige Formen, falsche Formen]
const IMP = [['___ immer einen Helm!', 'tragen', 'du', ['Trag', 'Trage'], ['Trägst', 'Tragen', 'Träg']], ['___ nie rechts neben einem Lastwagen!', 'halten', 'du', ['Halte', 'Halt'], ['Hältst', 'Halten', 'Hälte']],
  ['___ das Eis nie direkt auf die Haut!', 'legen', 'du', ['Leg', 'Lege'], ['Legst', 'Legen', 'Gelegt']], ['___ das Original wieder mit!', 'mitnehmen', 'du', ['Nimm'], ['Nehm', 'Nimmst', 'Nehme']],
  ['___ die Anleitung genau!', 'lesen', 'du', ['Lies'], ['Les', 'Liest', 'Lese']], ['___ die grüne Start-Taste!', 'drücken', 'du', ['Drück', 'Drücke'], ['Drückst', 'Drücken', 'Gedrückt']],
  ['___ beim Fahren nicht aufs Handy!', 'schauen', 'du', ['Schau', 'Schaue'], ['Schaust', 'Schauen', 'Geschaut']], ['___ vorsichtig!', 'sein', 'du', ['Sei'], ['Bist', 'Sein', 'Seie']],
  ['___ sofort 112 an!', 'anrufen', 'du', ['Ruf', 'Rufe'], ['Rufst', 'Anruf', 'Rufen']], ['___ die Maschine aus, bevor du sie sauber machst!', 'ausschalten', 'du', ['Schalte', 'Schalt'], ['Schaltest', 'Ausschalte', 'Schalten']],
  ['___ Sie den Gurt fest!', 'festziehen', 'Sie', ['Ziehen'], ['Zieh', 'Zieht', 'Ziehst']], ['___ Sie die Lasche an!', 'anheben', 'Sie', ['Heben'], ['Heb', 'Hebt', 'Hebst']],
  ['___ eure Helme auf!', 'aufsetzen', 'ihr', ['Setzt'], ['Setzen', 'Setz', 'Setzst']], ['___ eure Handschuhe an!', 'anziehen', 'ihr', ['Zieht'], ['Ziehen', 'Zieh', 'Ziehst']]];
// [Schild, Kacheln, Satzanfang beim Schreiben, Lösungen danach, falsche Sätze]
const WARN = [['Helm tragen!', ['Du', 'musst', 'einen Helm', 'tragen'], 'Du musst', ['einen Helm tragen', 'immer einen Helm tragen'], ['Du darfst keinen Helm tragen.', 'Du musst einen Helm trägst.', 'Du musst tragen einen Helm.']],
  ['Nicht berühren!', ['Man', 'darf', 'das nicht', 'berühren'], 'Man darf', ['das nicht berühren', 'es nicht berühren'], ['Man muss das nicht berühren.', 'Man darf das nicht berührt.', 'Man nicht darf das berühren.']],
  ['Gurt schließen!', ['Du', 'musst', 'den Gurt', 'schließen'], 'Du musst', ['den Gurt schließen'], ['Du darfst den Gurt nicht schließen.', 'Du musst den Gurt schließt.', 'Du musst schließen den Gurt.']],
  ['Rauchen verboten!', ['Hier', 'darf', 'man', 'nicht rauchen'], 'Hier darf man', ['nicht rauchen'], ['Hier muss man nicht rauchen.', 'Hier muss man rauchen.', 'Hier man darf nicht rauchen.']],
  ['Schutzbrille tragen!', ['Du', 'musst', 'eine Schutzbrille', 'tragen'], 'Du musst', ['eine Schutzbrille tragen', 'immer eine Schutzbrille tragen'], ['Du musst keine Schutzbrille tragen.', 'Du musst eine Schutzbrille trägst.', 'Du musst tragen eine Schutzbrille.']],
  ['Nicht in die Maschine greifen!', ['Man', 'darf', 'nicht in die Maschine', 'greifen'], 'Man darf', ['nicht in die Maschine greifen'], ['Man muss nicht in die Maschine greifen.', 'Man darf in die Maschine greifen.', 'Man darf nicht greifen in die Maschine.']],
  ['Betreten der Baustelle verboten!', ['Man', 'darf', 'die Baustelle nicht', 'betreten'], 'Man darf', ['die Baustelle nicht betreten', 'nicht auf die Baustelle gehen'], ['Man muss die Baustelle betreten.', 'Man muss die Baustelle nicht betreten.', 'Man darf die Baustelle nicht betritt.']],
  ['Hände waschen!', ['Du', 'musst', 'die Hände', 'waschen'], 'Du musst', ['die Hände waschen', 'deine Hände waschen', 'dir die Hände waschen'], ['Du darfst die Hände nicht waschen.', 'Du musst die Hände wäschst.', 'Du musst waschen die Hände.']],
  ['Nicht auf dem Gehweg fahren!', ['Du', 'darfst', 'nicht auf dem Gehweg', 'fahren'], 'Du darfst', ['nicht auf dem Gehweg fahren'], ['Du musst nicht auf dem Gehweg fahren.', 'Du musst auf dem Gehweg fahren.', 'Du darfst nicht fahren auf dem Gehweg.']]];
const MOD = { er: ['muss', 'darf', 'darf nicht', 'muss nicht'], du: ['musst', 'darfst', 'darfst nicht', 'musst nicht'], viele: ['müssen', 'dürfen', 'dürfen nicht', 'müssen nicht'] };
const BEDEUT = ['Pflicht', 'Erlaubnis', 'Verbot', 'keine Pflicht'];
// [Satz, Person, Nummer der Bedeutung]
const REGEL = [['Auf der Baustelle ___ man einen Helm tragen.', 'er', 0], ['Jugendliche unter 18 ___ in der Nacht arbeiten.', 'viele', 2], ['Ab 15 Jahren ___ man in Luxemburg einen Ferienjob machen.', 'er', 1],
  ['Die Kleidung für das Vorstellungsgespräch ___ teuer sein.', 'er', 3], ['Du ___ jedes Wort verstehen. Frag einfach nach.', 'du', 3], ['Im Flugzeug ___ man beim Start den Gurt schließen.', 'er', 0],
  ['Mit dem E-Scooter ___ man auf dem Gehweg fahren.', 'er', 2], ['Bei Problemen im Job ___ du dich bei der Arbeitsinspektion beraten lassen.', 'du', 1], ['Für einen Ferienjob ___ man einen schriftlichen Vertrag haben.', 'er', 0],
  ['Beim Kopieren ___ man in das heiße Gerät greifen.', 'er', 2], ['Ohne Schutzbrille ___ man an der Schleifmaschine arbeiten.', 'er', 2], ['Am Ende des Gesprächs ___ du selbst Fragen stellen.', 'du', 1],
  ['Jugendliche ___ in den Ferien nicht arbeiten. Sie können es aber.', 'viele', 3]];
// [Teile ab dem Ordnungswort, Hinweis (Infinitiv)]
const SCHRITT = [[['Zuerst', 'hältst', 'du', 'die Karte', 'an das Lesegerät'], 'halten'], [['Dann', 'legst', 'du', 'das Original', 'auf das Glas'], 'legen'], [['Danach', 'drückst', 'du', 'die Start-Taste'], 'drücken'],
  [['Zum Schluss', 'meldest', 'du', 'dich', 'ab'], 'sich abmelden'], [['Zuerst', 'öffnest', 'du', 'die Tür'], 'öffnen'], [['Dann', 'stellst', 'du', 'den Teller', 'hinein'], 'hineinstellen'],
  [['Danach', 'wählst', 'du', 'die Zeit', 'aus'], 'auswählen'], [['Zuerst', 'ziehst', 'du', 'das Kabel', 'heraus'], 'herausziehen'], [['Dann', 'wartest', 'du', 'fünf Sekunden'], 'warten'],
  [['Zum Schluss', 'klickst', 'du', 'auf das Kamera-Symbol'], 'klicken']];
// [Frage, richtig, falsche]
const SICHER = [['Welches Licht braucht ein Fahrrad im Dunkeln vorne?', 'ein weißes Licht', ['ein rotes Licht', 'ein gelbes Licht', 'kein Licht']],
  ['Welches Licht braucht ein Fahrrad im Dunkeln hinten?', 'ein rotes Licht', ['ein weißes Licht', 'ein blaues Licht', 'kein Licht']],
  ['Du fährst mit dem Rad zur Ampel. Dort steht schon ein Lastwagen. Wo hältst du?', 'hinter dem Lastwagen', ['rechts neben dem Lastwagen', 'direkt vor dem Lastwagen', 'zwischen Lastwagen und Gehweg']],
  ['Was ist der tote Winkel?', 'ein Bereich, den der Fahrer nicht sehen kann', ['ein Platz zum Parken', 'eine gefährliche Kurve', 'eine Ecke im Bus']],
  ['Nach einem schweren Sturz …', 'braucht man einen neuen Helm.', ['kann man den Helm weiter benutzen.', 'muss man den Helm nur waschen.', 'braucht man keinen Helm mehr.']],
  ['Bei einer Sportverletzung hilft PECH. Was bedeutet das E?', 'Eis: kühlen, aber nie direkt auf die Haut', ['Essen: viel essen', 'Erst weiter Sport machen', 'Eincremen: Creme auf die Haut']],
  ['Welche Nummer rufst du in Luxemburg bei einem schweren Unfall an?', '112', ['116 111', '911', '110']],
  ['Bei Druckverlust im Flugzeug: Wem setzt du die Maske zuerst auf?', 'mir selbst', ['meinem Nachbarn', 'einem Kind neben mir', 'der Flugbegleiterin']],
  ['Was machst du mit dem Handy, wenn du Rad fährst?', 'Es bleibt in der Tasche.', ['Ich schreibe kurze Nachrichten.', 'Ich halte es in der Hand.', 'Ich schaue Videos.']],
  ['Wie viele Personen dürfen auf einem E-Scooter fahren?', 'eine', ['zwei', 'drei', 'so viele, wie Platz haben']],
  ['Kinder- und Jugendtelefon in Luxemburg (gratis, anonym):', '116 111', ['112', '911', '113']]];
const E4 = {
  id: 'sicher', t: 'Sicherheitshinweise', sy: '⚠️', farbe: '#ff8a8a', ex: 'Teil 4', punkte: 8,
  imTest: [['Ergänze den Imperativ.'], ['Mach aus dem Warnhinweis einen ganzen Satz.'], ['Ergänze: muss, darf, darf nicht oder muss nicht.']],
  regeln: [
    { t: 'Der Imperativ: du, ihr, Sie', kurz: 'du: <b>Trag</b> einen Helm! · ihr: <b>Tragt</b> einen Helm! · Sie: <b>Tragen Sie</b> einen Helm! · e → i: <b>Nimm</b>! <b>Lies</b>!',
      html: () => lead('In Sicherheitshinweisen und Anleitungen steht oft der <b>Imperativ</b>. Das Verb steht <b>vorn</b>.') +
        schritte(['<b>du</b>: du-Form ohne „du“ und ohne -st, ohne Umlaut: du trägst → <b>Trag!</b> (e → i bleibt: <b>Nimm!</b> <b>Lies!</b>)', '<b>ihr</b>: ihr-Form ohne „ihr“: ihr setzt → <b>Setzt</b>!', '<b>Sie</b>: Sie-Form, Verb vorn: <b>Ziehen Sie</b> …! Ein kleiner Verbteil kommt ans Ende: Ruf … <b>an</b>!']) +
        tabelle(['', 'du', 'ihr', 'Sie'], [['tragen', '<b>Trag(e)</b> einen Helm!', '<b>Tragt</b> einen Helm!', '<b>Tragen Sie</b> einen Helm!'], ['halten', '<b>Halte</b> Abstand!', '<b>Haltet</b> Abstand!', '<b>Halten Sie</b> Abstand!'],
          ['mitnehmen', '<b>Nimm</b> das Original <b>mit</b>!', '<b>Nehmt</b> … <b>mit</b>!', '<b>Nehmen Sie</b> … <b>mit</b>!'], ['sein', '<b>Sei</b> vorsichtig!', '<b>Seid</b> vorsichtig!', '<b>Seien Sie</b> vorsichtig!']]) +
        achtung('Kein Umlaut bei du: <b>Trag!</b> – nicht „Träg!“. <b>Halte!</b> – nicht „Hälte!“.') +
        soTest('Ergänze den Imperativ (du).', '', L + ' immer einen Helm! (tragen)', '<b>Trag</b> immer einen Helm!'),
      aufgaben: ['imperativ', 'imperativ'] },
    { t: 'Warnhinweise verstehen', kurz: '<b>Helm tragen!</b> = Du <b>musst</b> einen Helm tragen. · <b>Nicht berühren!</b> = Man <b>darf</b> das <b>nicht</b> berühren.',
      html: () => lead('Auf Schildern stehen kurze Hinweise, oft nur mit dem <b>Infinitiv</b>. Im ganzen Satz brauchst du ein <b>Modalverb</b>.') +
        schritte(['Steht auf dem Schild <b>Nicht …!</b> oder <b>verboten</b>? → <b>darf nicht</b> (Verbot).', 'Sonst ist es eine Pflicht → <b>muss</b>.', 'Satz bauen: Du musst / Man darf … und den Infinitiv ans Ende: Du musst einen Helm <b>tragen</b>.']) +
        tabelle(['Schild', 'ganzer Satz'], [['Helm tragen!', 'Du <b>musst</b> einen Helm tragen.'], ['Nicht berühren!', 'Man <b>darf</b> das <b>nicht</b> berühren.'], ['Gurt schließen!', 'Du <b>musst</b> den Gurt schließen.'], ['Rauchen verboten!', 'Hier <b>darf</b> man <b>nicht</b> rauchen.']]) +
        achtung('Der Infinitiv am Ende hat <b>keine</b> Endung: Du musst einen Helm trag<b>en</b> (nicht: trägst).') +
        soTest('Mach aus dem Warnhinweis einen ganzen Satz.', '', 'Helm tragen!', 'Du <b>musst</b> einen Helm <b>tragen</b>.'),
      aufgaben: ['warnSatz', 'warnSatz'] },
    { t: 'muss, darf, darf nicht, muss nicht', kurz: '<b>müssen</b> = Pflicht · <b>dürfen</b> = Erlaubnis · <b>nicht dürfen</b> = Verbot · <b>nicht müssen</b> = keine Pflicht',
      html: () => lead('Bei Regeln musst du genau unterscheiden. Im Test steht die Bedeutung in der Klammer.') +
        schritte(['Lies die Bedeutung: Pflicht, Erlaubnis, Verbot oder keine Pflicht?', 'Nimm das Modalverb aus der Tabelle.', 'Passe die Form an die Person an: man <b>muss</b>, du <b>musst</b>, Jugendliche <b>müssen</b>.']) +
        tabelle(['', 'bedeutet', 'Beispiel'], [['<b>müssen</b>', 'Pflicht', 'Auf der Baustelle <b>muss</b> man einen Helm tragen.'], ['<b>dürfen</b>', 'Erlaubnis', 'Ab 15 <b>darf</b> man in Luxemburg einen Ferienjob machen.'], ['<b>nicht dürfen</b>', 'Verbot', 'Jugendliche <b>dürfen</b> nachts <b>nicht</b> arbeiten.'], ['<b>nicht müssen</b>', 'keine Pflicht', 'Die Kleidung <b>muss nicht</b> teuer sein.']]) +
        achtung('„Man <b>muss nicht</b> rauchen“ ist <b>kein</b> Verbot! Ein Verbot ist: „Man <b>darf nicht</b> rauchen.“') +
        soTest('Ergänze: muss, darf, darf nicht oder muss nicht.', '', 'Auf der Baustelle ' + L + ' man einen Helm tragen. (Pflicht)', 'Auf der Baustelle <b>muss</b> man einen Helm tragen.'),
      aufgaben: ['modalRegel', 'modalRegel'] },
    { t: 'Schritt für Schritt erklären', kurz: '<b>Zuerst</b> … <b>Dann</b> … <b>Danach</b> … <b>Zum Schluss</b> … – danach sofort das Verb: Zuerst <b>hältst</b> du die Karte an das Lesegerät.',
      html: () => lead('Erklärst du ein Gerät, gehst du <b>Schritt für Schritt</b> vor. Die Ordnungswörter stehen auf Position 1.') +
        schritte(['Beginne mit dem Ordnungswort: Zuerst, Dann, Danach, Zum Schluss.', 'Dann sofort das Verb mit du-Endung: Zuerst <b>hältst</b> …', 'Dann <b>du</b> und der Rest. Ein kleiner Verbteil kommt ans Ende: Zum Schluss meldest du dich <b>ab</b>.']) +
        tabelle(['Position 1', 'Verb', 'Rest'], [['Zuerst', '<b>hältst</b>', 'du die Karte an das Lesegerät.'], ['Dann', '<b>legst</b>', 'du das Original auf das Glas.'], ['Danach', '<b>drückst</b>', 'du die Start-Taste.'], ['Zum Schluss', '<b>meldest</b>', 'du dich ab.']]) +
        achtung('Nicht: „Zuerst du hältst …“. Nach dem Ordnungswort kommt <b>sofort</b> das Verb.') +
        soTest('Erkläre Schritt für Schritt.', '', 'Danach · du · drücken · die Start-Taste', '<b>Danach drückst du</b> die Start-Taste.'),
      aufgaben: ['schritte', 'schritte'] },
    { t: 'Sicher unterwegs', kurz: 'Rad im Dunkeln: vorne <b>weiß</b>, hinten <b>rot</b> · nie rechts neben einem Lastwagen · <b>PECH</b> bei Sportverletzungen · Notruf <b>112</b>',
      html: () => lead('Diese Sicherheitsregeln solltest du kennen – im Test und im Alltag.') +
        schritte(['Lies die Frage genau.', 'Such das Thema in der Tabelle.', 'Wähl die Antwort, die dich und andere <b>schützt</b>.']) +
        tabelle(['Thema', 'Regel'], [['Fahrrad im Dunkeln', 'vorne ein <b>weißes</b>, hinten ein <b>rotes</b> Licht'], ['Lastwagen', 'nie <b>rechts neben</b> ihm halten – lieber <b>dahinter</b> warten. Der <b>tote Winkel</b> ist ein Bereich, den der Fahrer nicht sehen kann.'], ['Helm', 'nach einem schweren Sturz: ein <b>neuer</b> Helm'], ['E-Scooter', 'nur <b>eine</b> Person, nicht auf dem Gehweg'], ['Handy', 'bleibt beim Fahren in der Tasche'], ['Sportverletzung', '<b>PECH</b>: Pause, Eis (nie direkt auf die Haut), Compression (Verband), Hochlagern'], ['Notruf', '<b>112</b> · Kinder- und Jugendtelefon <b>116 111</b> (gratis, anonym)']]) +
        achtung('Im Flugzeug bei Druckverlust: Setz die Maske zuerst <b>dir selbst</b> auf – dann kannst du anderen helfen.') +
        soTest('Was ist richtig?', '', 'Welches Licht braucht ein Fahrrad im Dunkeln vorne?', '<b>ein weißes Licht</b>'),
      aufgaben: ['sicherWissen', 'sicherWissen'] },
  ],
  karten: {
    imperativ: { t: 'Imperativ', gen: (b) => {
      const [s, inf, p, ls, f] = zufall(IMP), r = ls[0], warum = 'Imperativ (' + p + ') von ' + inf + ': <b>' + esc(s.replace('___', r)) + '</b>';
      if (b === 0) return W(lueckeSatz(s) + ' <small>(' + p + ' · ' + inf + ')</small>', r, f, warum, { consigne: ['Ergänze den Imperativ.'] });
      return TL('Ergänze den Imperativ (<b>' + p + '</b>) von <b>' + inf + '</b>.', s, ls, warum, { consigne: ['Ergänze den Imperativ.'] });
    } },
    warnSatz: { t: 'Warnhinweise', gen: (b) => {
      const [schild, k, vor, ls, f] = zufall(WARN), r = k.join(' ') + '.', warum = '„' + esc(schild) + '“ bedeutet: <b>' + esc(r) + '</b>';
      if (b === 0) return W('Was bedeutet das Schild? <b>' + esc(schild) + '</b>', r, f, warum);
      if (b === 1) return K('Mach einen ganzen Satz: <b>' + esc(schild) + '</b><br><small>Der Satz beginnt mit „' + k[0] + '“.</small>', k, [k.join(' ')], warum, { consigne: ['Mach aus dem Warnhinweis einen ganzen Satz.'] });
      return TL('Mach einen ganzen Satz: <b>' + esc(schild) + '</b>', vor + ' ___.', ls, warum, { consigne: ['Mach aus dem Warnhinweis einen ganzen Satz.'] });
    } },
    modalRegel: { t: 'muss, darf, darf nicht?', gen: (b) => {
      const [s, p, i] = zufall(REGEL), opt = MOD[p], r = opt[i], warum = BEDEUT[i] + ' → <b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W(lueckeSatz(s) + ' <small>(' + BEDEUT[i] + ')</small>', r, [], warum, { optionen: opt, consigne: ['Ergänze: muss, darf, darf nicht oder muss nicht.'] });
      return TL('Ergänze das Modalverb. Bedeutung: <b>' + BEDEUT[i] + '</b>', s, r, warum, { consigne: ['Ergänze: muss, darf, darf nicht oder muss nicht.'] });
    } },
    schritte: { t: 'Schritt für Schritt', gen: (b) => {
      const [k, inf] = zufall(SCHRITT), r = k.join(' ') + '.', warum = 'Nach „' + k[0] + '“ steht sofort das Verb: <b>' + esc(r) + '</b>';
      if (b === 0) return W('Welcher Satz ist richtig?', r, [[k[0], 'du', k[1], ...k.slice(3)].join(' ') + '.', [k[0], 'du', ...k.slice(3), k[1]].join(' ') + '.'], warum);
      if (b === 1) return K('Bau den Schritt. Er beginnt mit <b>' + k[0] + ' …</b>', k, [k.join(' ')], warum, { consigne: ['Erkläre Schritt für Schritt.'] });
      return TL('Schreib den Schritt. Benutze: <b>du · ' + inf + ' · ' + esc(k.slice(3).filter((x) => x !== 'dich' && !/^(ab|aus|heraus|hinein)$/.test(x)).join(' · ')) + '</b>', k[0] + ' ___.', k.slice(1).join(' '), warum, { consigne: ['Erkläre Schritt für Schritt.'] });
    } },
    sicherWissen: { t: 'Sicher unterwegs', gen: () => { const [f, r, falsch] = zufall(SICHER); return W(esc(f), r, falsch, 'Richtig: <b>' + esc(r) + '</b>'); } },
  },
  test: () => [['imperativ', 1], ['imperativ', 1], ['warnSatz', 2], ['modalRegel', 1], ['modalRegel', 1], ['schritte', 1], ['sicherWissen', 1]],
  spiel: { t: 'Sicherheits-Blitz', sy: '⚠️', was: 'Pflicht, Verbot oder Erlaubnis? Was ist sicher? Tipp schnell die richtige Antwort.', karten: ['sicherWissen', 'modalRegel', 'imperativ'] },
};

// ---------- Etappe 5: Jugendschutz – Regeln und Rechte ----------
// [Gesetzessprache, einfach gesagt, falsche]
const GESETZ = [['Es ist untersagt, …', 'Es ist verboten, …', ['Es ist erlaubt, …', 'Es ist Pflicht, …', 'Es ist gesund, …']],
  ['Es ist gestattet, …', 'Es ist erlaubt, …', ['Es ist verboten, …', 'Es ist Pflicht, …', 'Es ist gefährlich, …']],
  ['Minderjährige', 'Personen unter 18 Jahren', ['Personen über 18 Jahren', 'Kinder unter 12 Jahren', 'alle Erwachsenen']],
  ['alkoholische Getränke ausschenken', 'Getränke mit Alkohol im Glas verkaufen', ['Getränke ohne Alkohol verkaufen', 'Alkohol wegschütten', 'Gläser spülen']],
  ['Das Rauchen ist im Gebäude untersagt.', 'Im Gebäude darf man nicht rauchen.', ['Im Gebäude darf man rauchen.', 'Im Gebäude muss man rauchen.', 'Nur draußen ist Rauchen verboten.']],
  ['Das Fotografieren ist gestattet.', 'Man darf hier fotografieren.', ['Man darf hier nicht fotografieren.', 'Man muss hier fotografieren.', 'Fotos kosten hier Geld.']],
  ['Das Betreten der Baustelle ist nicht gestattet.', 'Man darf nicht auf die Baustelle gehen.', ['Man darf auf die Baustelle gehen.', 'Man muss auf die Baustelle gehen.', 'Nur Kinder dürfen auf die Baustelle gehen.']],
  ['Zuwiderhandlungen werden bestraft.', 'Wer die Regel nicht beachtet, bekommt eine Strafe.', ['Wer die Regel beachtet, bekommt eine Strafe.', 'Wer die Regel nicht beachtet, bekommt Geld.', 'Es gibt keine Strafe.']],
  ['Jugendliche dürfen nachts nicht beschäftigt werden.', 'Jugendliche dürfen in der Nacht nicht arbeiten.', ['Jugendliche müssen in der Nacht arbeiten.', 'Jugendliche dürfen nur in der Nacht arbeiten.', 'Jugendliche dürfen am Tag nicht arbeiten.']],
  ['Der Verkauf von Alkohol an Personen unter 16 Jahren ist untersagt.', 'Man darf Personen unter 16 Jahren keinen Alkohol verkaufen.', ['Personen unter 16 Jahren dürfen Alkohol kaufen.', 'Man muss Personen unter 16 Jahren Alkohol verkaufen.', 'Nur Personen unter 16 Jahren dürfen Alkohol kaufen.']],
  ['Der Ausweis kann kontrolliert werden.', 'Man darf nach dem Ausweis fragen und ihn ansehen.', ['Man darf keinen Ausweis zeigen.', 'Der Ausweis ist verboten.', 'Niemand braucht einen Ausweis.']]];
// Regeln im Ferienjob (Luxemburg, vereinfacht wie im Modulheft): [Frage, richtig, falsche, Erklärung]
const RECHTE = [['Ab wie vielen Jahren darf man in Luxemburg einen Ferienjob machen?', 'ab 15 Jahren', ['ab 12 Jahren', 'ab 13 Jahren', 'erst ab 18 Jahren'], 'In Luxemburg darf man ab 15 Jahren einen Ferienjob machen.'],
  ['Wie viele Stunden am Tag dürfen Jugendliche unter 18 höchstens arbeiten?', '8 Stunden', ['6 Stunden', '10 Stunden', '12 Stunden'], 'Höchstens 8 Stunden am Tag.'],
  ['Wie viele Stunden in der Woche dürfen Jugendliche unter 18 höchstens arbeiten?', '40 Stunden', ['20 Stunden', '50 Stunden', '60 Stunden'], 'Höchstens 40 Stunden in der Woche.'],
  ['Du arbeitest mehr als viereinhalb Stunden. Wie lange ist deine Pause mindestens?', '30 Minuten', ['5 Minuten', '10 Minuten', 'keine Pause'], 'Wer mehr als viereinhalb Stunden arbeitet, bekommt mindestens 30 Minuten Pause.'],
  ['Was brauchst du für einen Ferienjob?', 'einen schriftlichen Vertrag', ['nur ein mündliches Okay', 'einen Führerschein', 'gar nichts'], 'Ein schriftlicher Vertrag regelt Arbeitszeit und Lohn.'],
  ['Ist Nachtarbeit für Jugendliche erlaubt?', 'Nein, sie ist grundsätzlich verboten.', ['Ja, immer.', 'Ja, am Wochenende.', 'Ja, wenn der Chef es will.'], 'Nachtarbeit ist für Jugendliche grundsätzlich verboten.'],
  ['Gefährliche Arbeiten, zum Beispiel mit giftigen Stoffen, sind für Jugendliche …', 'nicht erlaubt.', ['erlaubt.', 'Pflicht.', 'nur nachts erlaubt.'], 'Gefährliche Arbeiten sind für Jugendliche nicht erlaubt.'],
  ['Wo kannst du dich beraten lassen, wenn im Job etwas nicht stimmt?', 'bei der Arbeitsinspektion (ITM)', ['beim Kunden', 'im Supermarkt', 'nirgends'], 'Die Arbeitsinspektion (ITM) oder eine Gewerkschaft beraten dich.'],
  ['An wen darf man in Luxemburg keinen Alkohol verkaufen?', 'an Jugendliche unter 16 Jahren', ['an Erwachsene', 'an Personen über 16 Jahren', 'an alle unter 25 Jahren'], 'Der Verkauf an Jugendliche unter 16 Jahren ist untersagt.'],
  ['Warum ist Alkohol für Jugendliche besonders gefährlich?', 'Körper und Gehirn wachsen noch.', ['Jugendliche trinken mehr Wasser.', 'Alkohol ist für Jugendliche teurer.', 'Jugendliche sind kleiner.'], 'Körper und Gehirn wachsen noch – schon kleine Mengen wirken stärker.']];
// [Situation, Teile des dass-Satzes (Verb am Ende), falsche Verbform (du), weitere richtige Reihenfolgen]
const PROBLEM = [['Du arbeitest zehn Stunden am Tag.', ['ich', 'zehn Stunden am Tag', 'arbeite'], 'arbeitest', ['ich am Tag zehn Stunden arbeite']],
  ['Du hast keinen Vertrag.', ['ich', 'keinen Vertrag', 'habe'], 'hast'], ['Du machst fast keine Pause.', ['ich', 'fast keine Pause', 'mache'], 'machst'],
  ['Du musst nachts arbeiten.', ['ich', 'nachts', 'arbeiten', 'muss'], 'musst'], ['Die Maschine ist gefährlich.', ['die Maschine', 'gefährlich', 'ist'], 'sind'],
  ['Du bekommst keine Schutzbrille.', ['ich', 'keine Schutzbrille', 'bekomme'], 'bekommst'], ['Der Chef gibt dir keinen Vertrag.', ['der Chef', 'mir', 'keinen Vertrag', 'gibt'], 'gebt', ['mir der Chef keinen Vertrag gibt']],
  ['Du arbeitest jeden Tag bis 22 Uhr.', ['ich', 'jeden Tag bis 22 Uhr', 'arbeite'], 'arbeitest']];
const E5 = {
  id: 'recht', t: 'Jugendschutz und Rechte', sy: '⚖️', farbe: '#b48cff', ex: 'Teil 5', punkte: 6,
  imTest: [['Übersetze in einfache Sprache.'], ['Was ist erlaubt, was nicht? Kreuze an.'], ['Erkläre das Problem mit „Das Problem ist, dass …“.']],
  regeln: [
    { t: 'Gesetzessprache entschlüsseln', kurz: '<b>untersagt</b> = verboten · <b>gestattet</b> = erlaubt · <b>Minderjährige</b> = Personen unter 18 · <b>ausschenken</b> = Getränke im Glas verkaufen',
      html: () => lead('Gesetze und Schilder benutzen schwierige Wörter. Du übersetzt sie in <b>einfache Sprache</b>.') +
        schritte(['Such das schwierige Wort: untersagt, gestattet, Minderjährige …', 'Tausch es mit der Tabelle: untersagt → verboten.', 'Sag den Satz einfach, oft mit <b>darf / darf nicht</b>: Das Rauchen ist untersagt. → Man <b>darf nicht</b> rauchen.']) +
        tabelle(['Gesetzessprache', 'einfach gesagt'], [['Es ist <b>untersagt</b>, …', 'Es ist <b>verboten</b>, …'], ['Es ist <b>gestattet</b>, …', 'Es ist <b>erlaubt</b>, …'], ['<b>Minderjährige</b>', 'Personen unter 18 Jahren'], ['<b>ausschenken</b>', 'Getränke im Glas verkaufen'], ['<b>beschäftigen</b>', 'arbeiten lassen'], ['… <b>kann kontrolliert werden</b>.', 'Man darf … kontrollieren.'], ['<b>Zuwiderhandlungen</b> werden bestraft.', 'Wer die Regel nicht beachtet, bekommt eine Strafe.']]) +
        achtung('Achte auf <b>nicht</b>: „ist <b>nicht</b> gestattet“ = verboten.') +
        soTest('Übersetze in einfache Sprache.', '', 'Das Rauchen ist im Gebäude untersagt.', 'Im Gebäude <b>darf</b> man <b>nicht</b> rauchen.'),
      aufgaben: ['gesetz', 'gesetz'] },
    { t: 'Jugendschutz in Luxemburg (vereinfacht)', kurz: 'Ferienjob ab <b>15</b> · höchstens <b>8 Std.</b> am Tag und <b>40 Std.</b> in der Woche · mehr als 4,5 Std. Arbeit → <b>30 Min.</b> Pause · keine Nachtarbeit · kein Alkohol unter <b>16</b>',
      html: () => lead('Für Jugendliche unter 18 gibt es besondere <b>Schutzregeln</b>. Sie schützen deine Gesundheit und deine Schule.') +
        schritte(['Lies die Frage: Geht es um Alter, Stunden, Pause, Vertrag, Nacht oder Alkohol?', 'Such das Thema in der Tabelle.', 'Achte auf die genaue <b>Zahl</b>: 15, 8, 40, 30, 16.']) +
        tabelle(['Thema', 'Regel (vereinfacht)'], [['Ferienjob', 'ab <b>15 Jahren</b>, mit <b>schriftlichem Vertrag</b>'], ['Arbeitszeit', 'höchstens <b>8 Stunden</b> am Tag und <b>40 Stunden</b> in der Woche'], ['Pause', 'mehr als viereinhalb Stunden Arbeit → mindestens <b>30 Minuten</b>'], ['Nacht und Gefahr', 'Nachtarbeit und gefährliche Arbeiten sind grundsätzlich <b>verboten</b>'], ['Alkohol', 'Verkauf an Jugendliche <b>unter 16 Jahren</b> ist untersagt'], ['Hilfe', 'Arbeitsinspektion (<b>ITM</b>)']]) +
        achtung('Gesetze können sich ändern. Nach deinen Rechten zu fragen ist <b>klug</b>, nicht frech. Sorgen? Kinder- und Jugendtelefon <b>116 111</b> (gratis, anonym).') +
        soTest('Was ist erlaubt, was nicht? Kreuze an.', '', 'Ab wie vielen Jahren darf man in Luxemburg einen Ferienjob machen?', '<b>ab 15 Jahren</b>'),
      aufgaben: ['rechte', 'rechte'] },
    { t: 'Ein Problem erklären', kurz: '<b>Das Problem ist, dass</b> ich zehn Stunden am Tag <b>arbeite</b>. · <b>Für Jugendliche gilt:</b> … · <b>Könnten Sie</b> mir bitte …?',
      html: () => lead('Gibt es ein Problem im Job, sprich <b>ruhig</b> und <b>höflich</b> darüber. Erkläre genau, was nicht stimmt.') +
        schritte(['Beginne mit <b>Das Problem ist, dass</b> …', 'Aus <b>du</b> wird <b>ich</b>: Du hast keinen Vertrag. → ich … keinen Vertrag. (dir → mir)', 'Das Verb mit ich-Endung kommt ans Ende: …, dass ich keinen Vertrag <b>habe</b>.']) +
        regeln(['<b>Für Jugendliche gilt:</b> höchstens acht Stunden am Tag.', '<b>Könnten Sie</b> mir bitte einen schriftlichen Vertrag <b>geben</b>?', 'Wenn sich nichts ändert: mit einer <b>Vertrauensperson</b> sprechen oder sich bei der <b>ITM</b> beraten lassen.']) +
        achtung('Du sprichst über <b>dich</b>: ich habe, ich arbeite, ich muss – nicht „du hast“.') +
        soTest('Erkläre das Problem mit „Das Problem ist, dass …“.', '', 'Du hast keinen Vertrag.', '<b>Das Problem ist, dass</b> ich keinen Vertrag <b>habe</b>.'),
      aufgaben: ['problem', 'problem'] },
  ],
  karten: {
    gesetz: { t: 'Gesetzessprache', gen: () => { const [g, r, f] = zufall(GESETZ); return W('Was bedeutet das in einfacher Sprache?<br><b>' + esc(g) + '</b>', r, f, '<b>' + esc(g) + '</b> = ' + esc(r), { consigne: ['Übersetze in einfache Sprache.'] }); } },
    rechte: { t: 'Rechte im Ferienjob', gen: () => { const [f, r, falsch, why] = zufall(RECHTE); return W(esc(f), r, falsch, esc(why) + ' (vereinfacht)'); } },
    problem: { t: 'Ein Problem erklären', gen: (b) => {
      const [sit, k, du, alt] = zufall(PROBLEM), n = k.length, v = k[n - 1], teil = k.join(' '), r = 'Das Problem ist, dass ' + teil + '.', ls = [teil].concat(alt || []);
      const warum = 'Nach <b>dass</b> steht das Verb (' + v + ') am Ende: <b>' + esc(r) + '</b>';
      if (b === 0) return W('Erkläre das Problem: <b>' + esc(sit) + '</b>', r, ['Das Problem ist, dass ' + [k[0], v, ...k.slice(1, n - 1)].join(' ') + '.', 'Das Problem ist, dass ' + [v, ...k.slice(0, n - 1)].join(' ') + '.', 'Das Problem ist, dass ' + [...k.slice(0, n - 1), du].join(' ') + '.'], warum);
      if (b === 1) return K('Erkläre das Problem: <b>' + esc(sit) + '</b><br><small>Das Problem ist, dass …</small>', k, ls, warum, { consigne: ['Erkläre das Problem mit „Das Problem ist, dass …“.'] });
      return TL('Erkläre das Problem: <b>' + esc(sit) + '</b>', 'Das Problem ist, dass ___.', ls, warum, { consigne: ['Erkläre das Problem mit „Das Problem ist, dass …“.'] });
    } },
  },
  test: () => [['gesetz', 1], ['gesetz', 1], ['rechte', 1], ['rechte', 1], ['problem', 2]],
};

// ---------- Etappe 6: Leseverstehen ----------
const TEXTE = [
  { titel: 'Berufsinfo: Koch / Köchin', text: 'Aufgaben: Essen vorbereiten, kochen und schön anrichten. · Ausbildung: drei Jahre, im Betrieb und in der Schule. · Voraussetzungen: Spaß am Kochen, Schnelligkeit, Teamgeist und Sauberkeit. · Arbeitszeit: oft am Abend und am Wochenende. · Gut zu wissen: In der Küche ist es heiß und laut, und man steht viele Stunden. Dafür ist jeder Tag anders, und man sieht sofort, ob die Gäste zufrieden sind.',
    rf: [['Die Ausbildung dauert drei Jahre.', true, 'Im Text: „Ausbildung: drei Jahre“.'], ['Man lernt nur in der Schule.', false, 'Im Text: „im Betrieb und in der Schule“.'], ['Teamgeist ist wichtig.', true, 'Im Text: „Voraussetzungen: … Teamgeist“.'], ['Köche arbeiten nie am Wochenende.', false, 'Im Text: „Arbeitszeit: oft am Abend und am Wochenende.“'], ['In der Küche ist es ruhig.', false, 'Im Text: „In der Küche ist es heiß und laut“.'], ['Man steht viele Stunden.', true, 'Im Text: „man steht viele Stunden.“']],
    info: [['Wann arbeiten Köche oft?', 'Am Abend und am Wochenende.', ['Nur am Morgen.', 'Nur von Montag bis Freitag.', 'Nur in der Nacht.'], ['am Abend und am Wochenende', 'abends und am Wochenende', 'am Abend', 'am Wochenende']],
      ['Wie lange dauert die Ausbildung?', 'Drei Jahre.', ['Ein Jahr.', 'Zwei Jahre.', 'Fünf Jahre.'], ['drei Jahre', '3 Jahre', 'drei', '3']],
      ['Was ist schön an dem Beruf?', 'Jeder Tag ist anders.', ['Man arbeitet allein.', 'Es ist leise.', 'Man sitzt viel.'], ['Jeder Tag ist anders', 'Man sieht sofort, ob die Gäste zufrieden sind']]] },
  { titel: 'Unfallbericht – Kantine', text: 'Name: Noah (Praktikant, 16 Jahre) · Datum: Mittwoch, 11.30 Uhr · Ort: Küche, beim Spülbecken · Was ist passiert? Noah hatte den Boden gewischt. Danach trug er einen Stapel Teller zum Regal. Er rutschte auf dem nassen Boden aus und fiel hin. Ein Teller ging kaputt, und Noah schnitt sich an der Hand. · Erste Hilfe: Die Wunde wurde von der Köchin gereinigt und verbunden. · Was lernen wir daraus? Nach dem Wischen ein Warnschild aufstellen und nur kleine Stapel tragen.',
    rf: [['Der Unfall passierte am Mittwoch.', true, 'Im Text: „Datum: Mittwoch, 11.30 Uhr“.'], ['Noah ist 18 Jahre alt.', false, 'Im Text: „Noah (Praktikant, 16 Jahre)“.'], ['Der Boden war nass.', true, 'Im Text: „Er rutschte auf dem nassen Boden aus“.'], ['Noah hat sich am Fuß verletzt.', false, 'Im Text: „Noah schnitt sich an der Hand.“'], ['Die Wunde wurde verbunden.', true, 'Im Text: „Die Wunde wurde von der Köchin gereinigt und verbunden.“'], ['Noah trug nur einen Teller.', false, 'Im Text: „trug er einen Stapel Teller“.']],
    info: [['Warum ist Noah ausgerutscht?', 'Der Boden war nass.', ['Er war müde.', 'Er hatte keine Schuhe an.', 'Er ist gerannt.'], ['Der Boden war nass', 'weil der Boden nass war', 'nasser Boden', 'Er hatte den Boden gewischt']],
      ['Was hatte Noah vorher gemacht?', 'Er hatte den Boden gewischt.', ['Er hatte Teller gespült.', 'Er hatte gekocht.', 'Er hatte Pause gemacht.'], ['Er hatte den Boden gewischt', 'den Boden gewischt', 'Er hat den Boden gewischt', 'Boden wischen']],
      ['Was soll man nach dem Wischen tun?', 'Ein Warnschild aufstellen.', ['Das Licht ausmachen.', 'Die Teller spülen.', 'Schnell nach Hause gehen.'], ['ein Warnschild aufstellen', 'Warnschild aufstellen', 'ein Warnschild', 'Warnschild']]] },
  { titel: 'Infoblatt: Ferienjob – das musst du wissen', text: 'Du willst in den Sommerferien Geld verdienen? In Luxemburg darfst du ab 15 Jahren einen Ferienjob machen. Wichtig ist ein schriftlicher Vertrag. Er regelt deine Arbeitszeit und deinen Lohn. Bist du unter 18, darfst du höchstens 8 Stunden am Tag und 40 Stunden in der Woche arbeiten. Wer mehr als viereinhalb Stunden arbeitet, bekommt mindestens 30 Minuten Pause. Nachtarbeit und gefährliche Arbeiten sind für Jugendliche verboten. Fragen? Die Arbeitsinspektion (ITM) berät dich.',
    rf: [['Man darf ab 15 Jahren einen Ferienjob machen.', true, 'Im Text: „darfst du ab 15 Jahren einen Ferienjob machen.“'], ['Ein Vertrag ist nicht nötig.', false, 'Im Text: „Wichtig ist ein schriftlicher Vertrag.“'], ['Jugendliche dürfen 10 Stunden am Tag arbeiten.', false, 'Im Text: „höchstens 8 Stunden am Tag“.'], ['Nach mehr als viereinhalb Stunden Arbeit gibt es eine Pause.', true, 'Im Text: „bekommt mindestens 30 Minuten Pause.“'], ['Jugendliche dürfen nachts arbeiten.', false, 'Im Text: „Nachtarbeit … ist für Jugendliche verboten.“'], ['Die ITM hilft bei Fragen.', true, 'Im Text: „Die Arbeitsinspektion (ITM) berät dich.“']],
    info: [['Was regelt der Vertrag?', 'Die Arbeitszeit und den Lohn.', ['Die Schulnoten.', 'Den Weg zur Arbeit.', 'Die Ferien der Eltern.'], ['die Arbeitszeit und den Lohn', 'Arbeitszeit und Lohn', 'deine Arbeitszeit und deinen Lohn']],
      ['Wie viele Stunden pro Woche dürfen Jugendliche höchstens arbeiten?', '40 Stunden.', ['8 Stunden.', '30 Stunden.', '48 Stunden.'], ['40 Stunden', '40', 'vierzig Stunden', 'vierzig', 'höchstens 40 Stunden']],
      ['Wie lange ist die Pause mindestens?', '30 Minuten.', ['10 Minuten.', '15 Minuten.', 'Eine Stunde.'], ['30 Minuten', 'dreißig Minuten', '30', 'eine halbe Stunde', 'mindestens 30 Minuten']]] },
  { titel: 'Flyer: Sicher zur Schule!', text: 'Fährst du mit dem Rad oder dem E-Scooter zur Schule? Dann denk an diese Tipps: 1. Trag immer einen gut sitzenden Helm. 2. Im Dunkeln brauchst du vorne ein weißes und hinten ein rotes Licht. 3. Halte nie rechts neben einem Lastwagen – der Fahrer sieht dich nicht. Warte lieber dahinter. 4. Das Handy bleibt in der Tasche. 5. Auf einem E-Scooter fährt nur eine Person. Und: Fahr nicht auf dem Gehweg!',
    rf: [['Man soll immer einen Helm tragen.', true, 'Im Text: „Trag immer einen gut sitzenden Helm.“'], ['Vorne braucht das Rad ein rotes Licht.', false, 'Im Text: „vorne ein weißes und hinten ein rotes Licht.“'], ['Man soll rechts neben einem Lastwagen warten.', false, 'Im Text: „Halte nie rechts neben einem Lastwagen … Warte lieber dahinter.“'], ['Beim Fahren bleibt das Handy in der Tasche.', true, 'Im Text: „Das Handy bleibt in der Tasche.“'], ['Auf einem E-Scooter dürfen zwei Personen fahren.', false, 'Im Text: „Auf einem E-Scooter fährt nur eine Person.“'], ['Man soll nicht auf dem Gehweg fahren.', true, 'Im Text: „Fahr nicht auf dem Gehweg!“']],
    info: [['Warum soll man nicht rechts neben einem Lastwagen halten?', 'Der Fahrer sieht dich nicht.', ['Der Lastwagen ist zu laut.', 'Dort ist es zu dunkel.', 'Dort ist kein Platz.'], ['Der Fahrer sieht dich nicht', 'weil der Fahrer dich nicht sieht', 'Der Fahrer sieht einen nicht', 'toter Winkel']],
      ['Welches Licht braucht das Rad hinten?', 'Ein rotes Licht.', ['Ein weißes Licht.', 'Ein gelbes Licht.', 'Kein Licht.'], ['ein rotes Licht', 'rotes Licht', 'rot']],
      ['Wo wartest du an der Ampel, wenn ein Lastwagen da ist?', 'Hinter dem Lastwagen.', ['Rechts neben dem Lastwagen.', 'Vor dem Lastwagen.', 'Auf dem Gehweg.'], ['hinter dem Lastwagen', 'dahinter', 'hinter ihm']]] },
  { titel: 'E-Mail: Mein erster Tag im Praktikum', text: 'Hallo Jade, heute war mein erster Tag in der Autowerkstatt Weber. Ich war schon um 7.20 Uhr da, weil ich nervös war. Zuerst hat mir der Meister die Werkstatt gezeigt. Dann habe ich Arbeitsschuhe und eine Schutzbrille bekommen. Die wichtigste Regel: Nie unter ein Auto gehen, wenn es nicht sicher auf der Hebebühne steht! Nachdem ich alles gesehen hatte, durfte ich beim Reifenwechsel helfen. Um zwölf Uhr gab es eine Stunde Mittagspause. Ich bin müde, aber glücklich! Liebe Grüße, Amira',
    rf: [['Amira macht ein Praktikum in einer Autowerkstatt.', true, 'Im Text: „mein erster Tag in der Autowerkstatt Weber.“'], ['Amira kam zu spät.', false, 'Im Text: „Ich war schon um 7.20 Uhr da, weil ich nervös war.“'], ['Amira hat eine Schutzbrille bekommen.', true, 'Im Text: „habe ich Arbeitsschuhe und eine Schutzbrille bekommen.“'], ['Amira durfte am ersten Tag allein ein Auto reparieren.', false, 'Im Text: „durfte ich beim Reifenwechsel helfen.“'], ['Die Mittagspause dauerte eine Stunde.', true, 'Im Text: „Um zwölf Uhr gab es eine Stunde Mittagspause.“'], ['Amira ist traurig.', false, 'Im Text: „Ich bin müde, aber glücklich!“']],
    info: [['Warum war Amira so früh da?', 'Sie war nervös.', ['Der Bus kam früh.', 'Der Meister wollte das.', 'Sie wollte frühstücken.'], ['Sie war nervös', 'weil sie nervös war', 'nervös']],
      ['Was ist die wichtigste Regel?', 'Nie unter ein Auto gehen, wenn es nicht sicher auf der Hebebühne steht.', ['Immer pünktlich sein.', 'Nie das Handy benutzen.', 'Immer Handschuhe tragen.'], ['Nie unter ein Auto gehen', 'nicht unter ein Auto gehen', 'Man darf nicht unter ein Auto gehen']],
      ['Wobei durfte Amira helfen?', 'Beim Reifenwechsel.', ['Beim Kochen.', 'Beim Putzen.', 'Bei der Fehlersuche am Computer.'], ['beim Reifenwechsel', 'Reifenwechsel', 'beim Reifen wechseln', 'Reifen wechseln']]] },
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
    { t: 'Erst überfliegen, dann genau lesen', kurz: 'Überschrift, fett gedruckte Wörter und Zahlen zuerst. Dann die Frage – und die passende Stelle <b>genau</b> lesen.',
      html: () => lead('Berufsinfo, Unfallbericht, Infoblatt oder E-Mail: Du musst <b>nicht jedes Wort</b> verstehen. Wichtig ist nur die Stelle, die zur Frage passt.') +
        schritte(['<b>Überfliegen</b>: Titel, Zahlen, wichtige Wörter. Was für ein Text ist das?', 'Lies die <b>Frage</b> und such das <b>Schlüsselwort</b>: eine Zahl, einen Tag, einen Ort, einen Namen.', 'Lies die Stelle im Text <b>genau</b> und vergleiche.']) +
        kasten(TEXTE[2]) +
        achtung('Nicht raten! Die Antwort steht immer im Text.') +
        soTest('Lies den Text. Richtig oder falsch?', '', '„Jugendliche dürfen 10 Stunden am Tag arbeiten.“', '<b>falsch</b> – höchstens 8 Stunden am Tag.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Richtig oder falsch: Zahlen und kleine Wörter', kurz: 'Achte auf <b>Zahlen</b> und auf Wörter wie <b>nie, nur, höchstens, mindestens, nicht</b>.',
      html: () => lead('Falsche Sätze sehen fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders.') +
        schritte(['Such die passende Stelle im Text.', 'Vergleiche genau: <b>Zahlen</b> und Wörter wie <b>nie, nur, höchstens, mindestens, nicht, vorne, hinten</b>.', 'Stimmt <b>alles</b>? → richtig. Ist ein Teil anders? → falsch.']) +
        regeln(['Text: „<b>höchstens</b> 8 Stunden“ – Satz: „10 Stunden am Tag“ → falsch', 'Text: „<b>vorne</b> ein weißes, <b>hinten</b> ein rotes Licht“ – Satz: „Vorne braucht das Rad ein rotes Licht“ → falsch']) +
        achtung('„verboten“ im Text und „dürfen“ im Satz passen <b>nicht</b> zusammen: Nachtarbeit ist verboten → „Jugendliche dürfen nachts arbeiten“ ist falsch.') +
        soTest('Lies den Text. Richtig oder falsch?', '', '„Ein Vertrag ist nicht nötig.“', '<b>falsch</b> – im Text steht: Wichtig ist ein schriftlicher Vertrag.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Warum?</b> → Grund · <b>Wann?</b> → Zeit · <b>Wo?</b> → Ort · <b>Wie viele?</b> → Zahl. Antworte kurz.',
      html: () => lead('Das <b>Fragewort</b> sagt dir, was du im Text suchst: <b>Warum?</b> → einen Grund. <b>Wann?</b> → eine Zeit. <b>Wo?</b> → einen Ort. <b>Wie lange? Wie viele?</b> → eine Zahl.') +
        schritte(['Lies das Fragewort: Was suchst du?', 'Such das Schlüsselwort im Text.', 'Schreib eine <b>kurze</b> Antwort. Ein paar Wörter reichen.']) +
        regeln(['Wie lange ist die Pause mindestens? – <b>30 Minuten.</b>', 'Wobei durfte Amira helfen? – <b>Beim Reifenwechsel.</b>']) +
        achtung('Der Grund steht nicht immer nach „weil“: „Er rutschte auf dem nassen Boden aus.“ → Warum? Der Boden war nass.') +
        soTest('Lies den Text. Beantworte die Fragen.', '', 'Warum ist Noah ausgerutscht?', '<b>Der Boden war nass.</b>'),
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

// ---------- Etappe 7: Mein Text – Bericht über ein Praktikum ----------
const E7 = {
  id: 'text', t: 'Mein Text: Mein Praktikum', sy: '✍️', farbe: '#2fd3a0', ex: 'Teil 7', punkte: 8,
  imTest: [['Schreib einen Bericht über ein Praktikum (echt oder erfunden). Schreib acht ganze Sätze: Betrieb, Arbeitsbeginn, Aufgaben, Schutzkleidung, eine Sicherheitsregel, was danach passierte (nachdem), was dir gefiel, deine Meinung.']],
  regeln: [{ t: 'So schreibst du über dein Praktikum', kurz: '',
    html: () => lead('Im Test schreibst du einen kurzen Bericht über ein Praktikum – mit einer Sicherheitsregel. Hier baust du ihn <b>einmal</b> – dann lernst du ihn, bis er sitzt.') +
      textKasten('Beispiel: Malik schreibt über sein Praktikum', 'Ich habe mein Praktikum in einer Schreinerei gemacht. Mein Arbeitstag begann um halb acht. Ich durfte Bretter schleifen. Ich trug immer Arbeitsschuhe und eine Schutzbrille. Eine wichtige Regel war: Man darf nie in eine laufende Maschine greifen. Nachdem ich alles gesehen hatte, durfte ich kleine Regale bauen. Am besten gefiel mir die Arbeit mit Holz. Ich finde den Beruf spannend, weil man am Ende sieht, was man gemacht hat.') +
      schritte(['Lies die Frage und nimm den Satzanfang.', 'Ergänze mit deinen Wörtern. Vergangenheit im Präteritum: Ich <b>durfte</b> … · Ich <b>trug</b> … · Mein Tag <b>begann</b> …', '<b>Nachdem</b> ich alles gesehen <b>hatte</b>, <b>durfte</b> ich … (hatte am Ende, dann sofort das Verb)', 'Regel: Man <b>muss</b> … · Man <b>darf</b> nie … Nach <b>weil</b>: Verb am Ende.']) +
      achtung('Du darfst ein ausgedachtes Praktikum beschreiben. Echte Namen von Kolleginnen und Kollegen gehören nicht in den Text.') }],
  schreiben: {
    consigne: ['Schreib über dein Praktikum. Schreib einen ganzen Satz.'],
    merken: ['Ich habe mein Praktikum in … gemacht. · Mein Arbeitstag begann um …', 'Ich durfte … · Ich trug immer … · Eine wichtige Regel war: Man darf nie …', 'Nachdem ich alles gesehen hatte, durfte ich … · Am besten gefiel mir … · Ich finde den Beruf …, weil …'],
    felder: [
      { id: 'betrieb', frage: 'Wo hast du dein Praktikum gemacht?', vor: 'Ich habe mein Praktikum in', nach: ' gemacht.', beispiele: ['einer Schreinerei', 'einer Autowerkstatt', 'einer Kantine', 'einem Supermarkt'], muss: 'praktikum' },
      { id: 'beginn', frage: 'Wann hat dein Arbeitstag begonnen?', vor: 'Mein Arbeitstag begann um', beispiele: ['halb acht', 'acht Uhr', '7 Uhr'], muss: 'begann|beginnt|um' },
      { id: 'aufgabe', frage: 'Was durftest du machen?', vor: 'Ich durfte', beispiele: ['Bretter schleifen', 'beim Reifenwechsel helfen', 'Gemüse schneiden', 'Regale einräumen'], muss: 'durfte|musste|habe|half' },
      { id: 'schutz', frage: 'Welche Schutzkleidung hast du getragen?', vor: 'Ich trug immer', beispiele: ['Arbeitsschuhe und eine Schutzbrille', 'feste Schuhe und Handschuhe', 'eine saubere Schürze'], muss: 'trug|trage|getragen|musste' },
      { id: 'regel', frage: 'Welche Sicherheitsregel war wichtig?', vor: 'Eine wichtige Regel war:', beispiele: ['Man darf nie in eine laufende Maschine greifen', 'Man muss immer eine Schutzbrille tragen', 'Nach dem Wischen stellt man ein Warnschild auf'], muss: 'darf|muss|nie|nicht|immer' },
      { id: 'nachdem', frage: 'Was passierte, nachdem du alles gesehen hattest?', vor: 'Nachdem ich alles gesehen hatte,', beispiele: ['durfte ich kleine Reparaturen machen', 'durfte ich beim Reifenwechsel helfen', 'half ich in der Küche'], muss: 'nachdem|hatte|war' },
      { id: 'gefallen', frage: 'Was hat dir am besten gefallen?', vor: 'Am besten gefiel mir', beispiele: ['die Arbeit im Team', 'die Fehlersuche mit dem Computer', 'der Kontakt mit den Kunden'], muss: 'gefiel|gefallen|mochte|mag' },
      { id: 'meinung', frage: 'Wie findest du den Beruf? Warum?', vor: 'Ich finde den Beruf', beispiele: ['spannend, weil jeder Tag anders ist', 'interessant, aber anstrengend', 'toll, weil ich gern mit den Händen arbeite'], muss: 'finde|weil|passt' },
    ],
  },
};

export default {
  code: 'TEST-DE9', fach: 'de', nr: 9, titel: 'Arbeitswelt und Jugendschutz', thema: 'Adjektivendungen, nachdem/bevor mit Plusquamperfekt, Passiv, Sicherheitshinweise, Jugendschutz, Texte aus der Arbeitswelt', a1: '#d9822b', a2: '#ffd166', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6, E7],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Kappe „Werkstatt“', { art: 'kopf', sy: '🔧', wert: 'cap', farbe: '#d9822b' }],
};
