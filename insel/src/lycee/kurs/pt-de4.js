// Prüfungs-Training Deutsch · Modul 4 „Kaufen, Mode und Taschengeld“ (≈ A2.1–A2.2: Kaufen, Mode früher/heute, Taschengeld, Begründungen mit weil …)
// Inhalte: Modulheft tools/hefte/inhalt/deutsch-m4.mjs (weil und denn, Possessivartikel, Preise und Automaten, Präteritum,
// direkte Rede, Texte verbinden mit zuerst/dann/danach, Kleinanzeigen, Werbung).
// 7 Etappen = 7 Teile des Tests, zusammen 60 Punkte. Stufe 0 = antippen, Stufe 1 = antippen oder Kacheln, ab Stufe 2 = selbst schreiben.
// Personen, Marken und Texte: ausgedacht. Geldbeträge sind Beispiele („Stell dir vor …“).
import { esc, zufall, mischen, ganz, wahlAus, zahl, zahlWort, lead, achtung, trick, regeln, soTest, tabelle, textKasten } from './pruefung-hilfe.js';

const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [].concat(loesung).map(String), warum, ...x });
const K = (frage, kacheln, loesungen, warum, x = {}) => ({ typ: 'kacheln', frage, kacheln: mischen(kacheln), folge: kacheln, loesungen: [].concat(loesungen), warum, ...x });
const L = '<span class="pf-luecke">___</span>';
const lueckeSatz = (s) => esc(s).replace('___', L);
const teile = (s) => { const i = s.indexOf('___'); return { vor: s.slice(0, i).trim(), nach: s.slice(i + 3).trim() }; };
// Lückensatz zum Schreiben: Die Frage ist nur der Hinweis, der Satz steht um das Eingabefeld herum
const TL = (hinweis, satz, r, warum, x = {}) => T(hinweis, r, warum, { ...teile(satz), breit: true, ...x });
const gross = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const vorn = (satz, w) => (/(^|[.:!?] )___/.test(satz) ? gross(w) : w);   // Lücke am Satzanfang → groß

// ---------- Etappe 1: Begründen mit weil und denn ----------
// [Hauptsatz, Subjekt, Rest, Verb, zwei Verben (Modalverb/Perfekt), Grundform]
const WEIL = [['Ich gehe nicht mit', 'ich', 'kein Geld', 'habe', false, 'haben'], ['Nele trinkt Wasser', 'es', 'billiger', 'ist', false, 'sein'], ['Sam kauft Snacks', 'er', 'nach dem Training Hunger', 'hat', false, 'haben'],
  ['Mia spart', 'sie', 'ein Fahrrad kaufen', 'will', true, 'wollen'], ['Tom freut sich', 'er', 'das Geld selbst verdient', 'hat', true, 'haben'], ['Ben fragt seine Tante', 'sein Geld', 'schon weg', 'ist', false, 'sein'],
  ['Lina kauft die Jacke nicht', 'sie', 'zu teuer', 'ist', false, 'sein'], ['Ich mag den Flohmarkt', 'die Sachen', 'dort billig', 'sind', false, 'sein'], ['Yusuf spart', 'er', 'neue Kopfhörer kaufen', 'möchte', true, 'möchten'],
  ['Amira ist müde', 'der Einkaufsbummel', 'sehr lang', 'war', false, 'sein'], ['Ich schreibe meine Ausgaben auf', 'ich', 'Geld sparen', 'will', true, 'wollen'], ['Wir gehen ins Café', 'wir', 'Hunger', 'haben', false, 'haben']];
const FORMEN = { haben: ['habe', 'hast', 'hat', 'haben', 'habt'], sein: ['bin', 'bist', 'ist', 'sind', 'seid'], wollen: ['will', 'willst', 'wollen', 'wollt'], möchten: ['möchte', 'möchtest', 'möchten', 'möchtet'], war: ['war', 'warst', 'waren', 'wart'] };
const zweiter = (x) => { const w = x[2].split(' '); return [w.slice(0, -1).join(' '), w[w.length - 1]]; };
const satz2 = (x) => gross(x[1]) + ' ' + x[3] + ' ' + x[2] + '.';
const mitWeil = (x) => x[0] + ', weil ' + x[1] + ' ' + x[2] + ' ' + x[3] + '.';
const mitDenn = (x) => x[0] + ', denn ' + x[1] + ' ' + x[3] + ' ' + x[2] + '.';
const E1 = {
  id: 'weil', t: 'Begründen: weil und denn', sy: '💬', farbe: '#5ec8ff', ex: 'Teil 1', punkte: 10,
  imTest: [['Verbinde die Sätze mit „weil“.'], ['Verbinde die Sätze mit „denn“.'], ['weil oder denn?'], ['Ergänze das Verb am Ende.']],
  regeln: [
    { t: 'Begründen mit weil', kurz: '…, <b>weil</b> ich Hunger <b>habe</b>. – Nach weil steht das Verb <b>am Ende</b>. Vor weil steht ein Komma.',
      html: () => lead('Mit <b>weil</b> sagst du einen <b>Grund</b>. Frage: <b>Warum?</b> – Antwort: <b>Weil</b> …') +
        tabelle(['Hauptsatz', '', 'weil-Satz (Verb am Ende)'], [['Sam kauft Snacks,', '<b>weil</b>', 'er Hunger <b>hat</b>.'], ['Ben fragt seine Tante,', '<b>weil</b>', 'sein Geld schon weg <b>ist</b>.'], ['Ich gehe nicht mit,', '<b>weil</b>', 'ich kein Geld <b>habe</b>.']]) +
        achtung('Vor <b>weil</b> steht immer ein <b>Komma</b>.') +
        soTest('Verbinde die Sätze mit „weil“.', '', 'Ich gehe nicht mit. Ich habe kein Geld.', 'Ich gehe nicht mit, <b>weil</b> ich kein Geld <b>habe</b>.'),
      aufgaben: ['weilSatz', 'verbEnde', 'verbEnde'] },
    { t: 'weil mit zwei Verben', kurz: 'Das Verb mit Endung steht ganz am Ende: …, weil sie ein Fahrrad kaufen <b>will</b>. · …, weil er das Geld verdient <b>hat</b>.',
      html: () => lead('Hat der Satz zwei Verben (Modalverb oder Perfekt), wandert das Verb <b>mit Endung</b> ganz nach hinten.') +
        tabelle(['Satz', 'mit weil'], [['Sie will ein Fahrrad kaufen.', '…, weil sie ein Fahrrad kaufen <b>will</b>.'], ['Er hat das Geld selbst verdient.', '…, weil er das Geld selbst verdient <b>hat</b>.']]) +
        achtung('Nicht: …, weil er das Geld selbst <s>hat verdient</s>. Das Verb mit der Endung (hat, will) kommt ganz nach hinten.'),
      aufgaben: ['weilSatz', 'weilSatz'] },
    { t: 'Begründen mit denn', kurz: '…, <b>denn</b> ich <b>habe</b> Hunger. – Nach denn bleibt der Satz normal: Verb auf Position 2.',
      html: () => lead('<b>denn</b> sagt auch einen Grund. Aber nach denn ändert sich <b>nichts</b>: Das Verb bleibt auf Position 2.') +
        tabelle(['', 'Satz 2'], [['…, <b>weil</b>', 'ich Hunger <b>habe</b>.'], ['…, <b>denn</b>', 'ich <b>habe</b> Hunger.']]) +
        trick('weil schiebt das Verb nach hinten. denn lässt alles, wie es ist. Vor beiden steht ein Komma.') +
        soTest('Verbinde die Sätze mit „denn“.', '', 'Mia spart. Sie will ein Fahrrad kaufen.', 'Mia spart, <b>denn</b> sie <b>will</b> ein Fahrrad kaufen.'),
      aufgaben: ['weilDenn', 'weilDenn', 'denn'] },
    { t: 'Höflich um etwas bitten', kurz: '<b>Kannst du</b> mir bitte …? · <b>Könntest du</b> mir …? · <b>Hättest du</b> kurz Zeit? – Nein sagen mit Grund: Tut mir leid, das geht nicht, weil …',
      html: () => lead('Wenn du jemanden um einen Gefallen bittest, bist du höflich – und wenn du Nein sagst, nennst du einen Grund:') +
        regeln(['<b>Kannst du</b> mir bitte zehn Euro leihen?', '<b>Hättest du</b> kurz Zeit? Ich brauche Hilfe.', 'Klar, gern! · Ja, aber nur bis morgen.', 'Tut mir leid, das geht nicht, <b>weil</b> ich selbst kein Geld <b>habe</b>.']) +
        trick('Mit <b>bitte</b> und einem <b>Danke</b> klappt es fast immer besser.'),
      aufgaben: ['weilDenn', 'denn'] },
  ],
  karten: {
    weilSatz: { t: 'Sätze mit weil verbinden', gen: (b) => {
      const x = zufall(WEIL), r = mitWeil(x), aufgabe = 'Verbinde mit <b>weil</b>: ' + esc(x[0]) + '. ' + esc(satz2(x));
      const warum = 'Nach <b>weil</b> steht das Verb am Ende: <b>' + esc(r) + '</b>';
      if (b === 0) {
        const f = [x[0] + ', weil ' + x[1] + ' ' + x[3] + ' ' + x[2] + '.', x[0] + ' weil ' + x[1] + ' ' + x[2] + ' ' + x[3] + '.', x[0] + ', weil ' + x[3] + ' ' + x[1] + ' ' + x[2] + '.'];
        if (x[4]) { const [a, z] = zweiter(x); f.push(x[0] + ', weil ' + x[1] + ' ' + a + ' ' + x[3] + ' ' + z + '.'); }
        return W(aufgabe, r, f, warum, { consigne: ['Verbinde die Sätze mit „weil“.'] });
      }
      if (b === 1) return K(aufgabe + '<br><small>Bau den Satz.</small>', [x[0] + ',', 'weil', x[1], ...(x[4] ? zweiter(x) : [x[2]]), x[3]], [r.slice(0, -1)], warum, { consigne: ['Verbinde die Sätze mit „weil“.'] });
      return T(aufgabe, r, warum, { breit: true, consigne: ['Verbinde die Sätze mit „weil“.'] });
    } },
    denn: { t: 'Sätze mit denn verbinden', gen: (b) => {
      const x = zufall(WEIL), r = mitDenn(x), aufgabe = 'Verbinde mit <b>denn</b>: ' + esc(x[0]) + '. ' + esc(satz2(x));
      const warum = 'Nach <b>denn</b> bleibt das Verb auf Position 2: <b>' + esc(r) + '</b>';
      if (b === 0) return W(aufgabe, r, [x[0] + ', denn ' + x[1] + ' ' + x[2] + ' ' + x[3] + '.', x[0] + ', denn ' + x[3] + ' ' + x[1] + ' ' + x[2] + '.', x[0] + ' denn ' + x[1] + ' ' + x[3] + ' ' + x[2] + '.'], warum, { consigne: ['Verbinde die Sätze mit „denn“.'] });
      if (b === 1) return K(aufgabe + '<br><small>Bau den Satz.</small>', [x[0] + ',', 'denn', x[1], x[3], ...(x[4] ? zweiter(x) : [x[2]])], [r.slice(0, -1)], warum, { consigne: ['Verbinde die Sätze mit „denn“.'] });
      return T(aufgabe, r, warum, { breit: true, consigne: ['Verbinde die Sätze mit „denn“.'] });
    } },
    weilDenn: { t: 'weil oder denn?', gen: (b) => {
      const x = zufall(WEIL), w = Math.random() < 0.5, s = w ? x[0] + ', ___ ' + x[1] + ' ' + x[2] + ' ' + x[3] + '.' : x[0] + ', ___ ' + x[1] + ' ' + x[3] + ' ' + x[2] + '.', r = w ? 'weil' : 'denn';
      const warum = (w ? 'Das Verb „<b>' + x[3] + '</b>“ steht am Ende → <b>weil</b>' : 'Das Verb „<b>' + x[3] + '</b>“ steht auf Position 2 → <b>denn</b>') + ': ' + esc(s.replace('___', r));
      if (b < 2) return W(lueckeSatz(s), r, [], warum, { optionen: ['weil', 'denn'], consigne: ['weil oder denn?'] });
      return TL('Ergänze: <b>weil</b> oder <b>denn</b>? Schau, wo das Verb steht.', s, r, warum, { consigne: ['weil oder denn?'] });
    } },
    verbEnde: { t: 'Das Verb am Ende', gen: (b) => {
      const x = zufall(WEIL), s = x[0] + ', weil ' + x[1] + ' ' + x[2] + ' ___.', inf = x[3] === 'war' ? 'sein, Präteritum' : x[5], opt = FORMEN[x[3] === 'war' ? 'war' : x[5]];
      const warum = 'Nach weil steht das Verb am Ende – mit der richtigen Endung für <b>' + esc(x[1]) + '</b>: ' + esc(mitWeil(x));
      if (b < 2) return W(lueckeSatz(s) + ' <small>(' + inf + ')</small>', x[3], opt, warum, { consigne: ['Ergänze das Verb am Ende.'] });
      return TL('Ergänze das Verb am Ende <b>(' + inf + ')</b>.', s, x[3], warum, { consigne: ['Ergänze das Verb am Ende.'] });
    } },
  },
  test: () => [['weilDenn', 1], ['weilDenn', 1], ['verbEnde', 1], ['verbEnde', 1], ['weilSatz', 2], ['weilSatz', 2], ['denn', 2]],
  spiel: { t: 'weil-Blitz', sy: '💬', was: 'weil oder denn? Welches Verb kommt ans Ende? Tipp schnell.', karten: ['weilDenn', 'verbEnde'] },
};

// ---------- Etappe 2: mein, dein, sein, ihr ----------
const POSS = { ich: 'mein', du: 'dein', er: 'sein', sie: 'ihr', wir: 'unser', ihr: 'euer', Sie: 'Ihr' };
const END = (g, k) => (k === 'akk' && g === 'm' ? 'en' : g === 'f' || g === 'pl' ? 'e' : '');
const mitEnd = (b, e) => (b === 'euer' && e ? 'eur' : b) + e;
const possF = (o, g, k) => mitEnd(POSS[o], END(g, k));
// [Zusammenhang, Satz, wem gehört es, Genus (m/f/n/pl), Fall (nom/akk)]
const PF = [['Das ist Ben.', 'Das ist ___ Ball.', 'er', 'm', 'nom'], ['Das ist Lina.', 'Das ist ___ Rucksack.', 'sie', 'm', 'nom'], ['Ich habe ein neues Handy.', 'Das ist ___ Handy.', 'ich', 'n', 'nom'],
  ['Du hast eine Mütze.', 'Ist das ___ Mütze?', 'du', 'f', 'nom'], ['Finn hat etwas verloren.', 'Finn sucht ___ Trinkflasche.', 'er', 'f', 'akk'], ['Jana war im Fundbüro.', 'Jana hat ___ Brille gefunden.', 'sie', 'f', 'akk'],
  ['Lio hat heute nichts dabei.', 'Lio hat ___ Lineal vergessen.', 'er', 'n', 'akk'], ['Mia sucht etwas.', 'Mia vermisst ___ Ladekabel.', 'sie', 'n', 'akk'], ['Wir sind in der 7P2.', 'Das ist ___ Klassenzimmer.', 'wir', 'n', 'nom'],
  ['Hier hängen zwei Jacken.', 'Lina und Ben, sind das ___ Jacken?', 'ihr', 'pl', 'nom'], ['Ihr habt einen neuen Lehrer.', 'Wie heißt ___ Lehrer?', 'ihr', 'm', 'nom'], ['Wir haben ein Fundbüro.', 'Das ist ___ Fundbüro.', 'wir', 'n', 'nom'],
  ['Lio fragt Jana.', 'Kannst du mir ___ Taschenrechner leihen?', 'du', 'm', 'akk'], ['Ich habe etwas verloren.', 'Ich suche ___ Rucksack.', 'ich', 'm', 'akk'], ['Ben packt für das Training.', 'Ben nimmt ___ Turnschuhe mit.', 'er', 'pl', 'akk'],
  ['Frau Sommer sucht etwas.', 'Frau Sommer, ist das ___ Schlüssel?', 'Sie', 'm', 'nom'], ['Wir haben etwas verloren.', 'Wir suchen ___ Ball.', 'wir', 'm', 'akk']];
const LEUTE = [['Ben', 'er'], ['Lina', 'sie'], ['Finn', 'er'], ['Jana', 'sie'], ['Lio', 'er'], ['Mia', 'sie'], ['Herr Lenz', 'er'], ['Frau Sommer', 'sie'], ['Yusuf', 'er'], ['Amira', 'sie']];
const SACHEN = [['Jacke', 'f'], ['Rucksack', 'm'], ['Handy', 'n'], ['Turnschuhe', 'pl'], ['Brille', 'f'], ['Ball', 'm'], ['Fahrrad', 'n'], ['Mütze', 'f']];
// [Frage – Antwort mit Lücke, richtig, falsche, weitere richtige]
const OHNE = [['Kannst du mir deinen Taschenrechner leihen? – Klar, hier ist ___.', 'meiner', ['meins', 'meine', 'mein'], []], ['Ich habe kein Lineal. – Du kannst ___ haben.', 'meins', ['meiner', 'meine', 'mein'], ['meines']],
  ['Hast du eine Brille dabei? – Ja, hier ist ___.', 'meine', ['meiner', 'meins', 'mein'], []], ['Wo ist dein Handy? – ___ ist im Rucksack.', 'Meins', ['Meiner', 'Meine', 'Mein'], ['Meines']],
  ['Ist das dein Ball? – Nein, das ist nicht ___.', 'meiner', ['meins', 'meine', 'mein'], []], ['Ist das deine Jacke? – Ja, das ist ___.', 'meine', ['meiner', 'meins', 'mein'], []],
  ['Ich brauche einen Stift. – Nimm ___!', 'meinen', ['meiner', 'meins', 'mein'], []], ['Brauchst du ein Ladekabel? – Nein, ich habe ___ dabei.', 'meins', ['meiner', 'meine', 'mein'], ['meines']],
  ['Ist das Finns Trinkflasche? – Ja, das ist ___.', 'seine', ['seiner', 'seins', 'ihre'], []]];
const E2 = {
  id: 'mein', t: 'mein, dein, sein, ihr', sy: '🎒', farbe: '#ffd166', ex: 'Teil 2', punkte: 8,
  imTest: [['Ergänze: mein, dein, sein, ihr, unser, euer.'], ['Ergänze: sein oder ihr?'], ['Ergänze: meiner, meine oder meins.']],
  regeln: [
    { t: 'mein, dein, sein, ihr …', kurz: 'ich → <b>mein</b> · du → <b>dein</b> · er → <b>sein</b> · sie → <b>ihr</b> · wir → <b>unser</b> · ihr → <b>euer</b> · Sie → <b>Ihr</b>',
      html: () => lead('Mit dem <b>Possessivartikel</b> sagst du, wem etwas gehört.') +
        tabelle(['wer?', 'der / das', 'die / viele'], [['ich', 'mein', 'mein<b>e</b>'], ['du', 'dein', 'dein<b>e</b>'], ['er / es', 'sein', 'sein<b>e</b>'], ['sie', 'ihr', 'ihr<b>e</b>'], ['wir', 'unser', 'unser<b>e</b>'], ['ihr', 'euer', 'eur<b>e</b>'], ['sie (viele) / Sie', 'ihr / Ihr', 'ihr<b>e</b> / Ihr<b>e</b>']]) +
        soTest('Ergänze: mein, dein, sein, ihr, unser, euer.', '', 'Das ist Ben. Das ist ' + L + ' Ball.', 'Das ist <b>sein</b> Ball.'),
      aufgaben: ['possForm', 'possForm'] },
    { t: 'Die Endung: wie bei ein', kurz: 'der/das: mein · die/viele: mein<b>e</b> · Akkusativ bei der: mein<b>en</b> – Ich suche mein<b>en</b> Rucksack.',
      html: () => lead('Der Possessivartikel hat die gleichen Endungen wie <b>ein</b>: ein Rucksack → mein Rucksack, eine Brille → meine Brille.') +
        tabelle(['', 'der', 'die', 'das', 'viele'], [['Das ist / sind …', 'mein Rucksack', 'mein<b>e</b> Brille', 'mein Handy', 'mein<b>e</b> Schuhe'], ['Ich suche …', 'mein<b>en</b> Rucksack', 'mein<b>e</b> Brille', 'mein Handy', 'mein<b>e</b> Schuhe']]) +
        achtung('euer + e → <b>eure</b>: Sind das eure Jacken? (nicht: euere)'),
      aufgaben: ['possForm', 'possForm'] },
    { t: 'sein oder ihr?', kurz: 'Es kommt auf die <b>Person</b> an: Ben → <b>sein</b> Rucksack · Lina → <b>ihr</b> Rucksack.',
      html: () => lead('Nicht die Sache entscheidet, sondern die <b>Person</b>, der sie gehört:') +
        tabelle(['Person', 'der Rucksack', 'die Jacke', 'die Schuhe'], [['Ben (er)', '<b>sein</b> Rucksack', '<b>seine</b> Jacke', '<b>seine</b> Schuhe'], ['Lina (sie)', '<b>ihr</b> Rucksack', '<b>ihre</b> Jacke', '<b>ihre</b> Schuhe']]) +
        trick('Frag dich: Wem gehört es? Einem Jungen oder Mann → sein. Einem Mädchen oder einer Frau → ihr.'),
      aufgaben: ['seinIhr', 'seinIhr'] },
    { t: 'Ohne Nomen: meiner, meine, meins', kurz: 'Hier ist <b>meiner</b>. (der) · Hier ist <b>meine</b>. (die) · Du kannst <b>meins</b> haben. (das)',
      html: () => lead('Steht das Nomen nicht dabei, bekommt das Wort eine eigene Endung:') +
        tabelle(['', 'Beispiel'], [['der → meiner', 'Kannst du mir deinen Rechner leihen? – Klar, hier ist <b>meiner</b>.'], ['die → meine', 'Hast du eine Brille dabei? – Ja, hier ist <b>meine</b>.'], ['das → meins', 'Ich habe kein Lineal. – Du kannst <b>meins</b> haben.']]) +
        regeln(['Leihen: Kannst du mir deinen / deine / dein … leihen? – Tut mir leid, ich brauche ihn selbst.']),
      aufgaben: ['ohneNomen', 'ohneNomen'] },
  ],
  karten: {
    possForm: { t: 'Possessivartikel mit Endung', gen: (b) => {
      const [k, s, o, g, f] = zufall(PF), r0 = possF(o, g, f), r = vorn(s, r0), basis = POSS[o];
      const warum = o + ' → <b>' + basis + '</b>' + (END(g, f) ? ' + Endung <b>-' + END(g, f) + '</b>' : ' (ohne Endung)') + ': ' + esc(k) + ' ' + esc(s.replace('___', r));
      const falsch = ['', 'e', 'en'].map((e) => mitEnd(basis, e)).concat(o === 'er' ? [possF('sie', g, f)] : o === 'sie' ? [possF('er', g, f)] : []).map((x) => vorn(s, x));
      if (b < 2) return W(esc(k) + ' ' + lueckeSatz(s), r, falsch, warum, { consigne: ['Ergänze: mein, dein, sein, ihr, unser, euer.'] });
      return TL(esc(k) + ' Ergänze den Possessivartikel.', s, r, warum, { consigne: ['Ergänze: mein, dein, sein, ihr, unser, euer.'] });
    } },
    seinIhr: { t: 'sein oder ihr?', gen: (b) => {
      const [n, p] = zufall(LEUTE), [sache, g] = zufall(SACHEN), s = (g === 'pl' ? 'Das sind' : 'Das ist') + ' ___ ' + sache + '.', r = possF(p, g, 'nom');
      const warum = n + ' ist ' + (p === 'er' ? 'ein Junge oder Mann → <b>sein</b>' : 'ein Mädchen oder eine Frau → <b>ihr</b>') + ': ' + esc(s.replace('___', r));
      if (b < 2) return W('Das gehört ' + esc(n) + '. ' + lueckeSatz(s), r, [], warum, { optionen: [possF('er', g, 'nom'), possF('sie', g, 'nom')], consigne: ['Ergänze: sein oder ihr?'] });
      return TL('Das gehört ' + esc(n) + '. Ergänze: <b>sein</b> oder <b>ihr</b> mit der richtigen Endung.', s, r, warum, { consigne: ['Ergänze: sein oder ihr?'] });
    } },
    ohneNomen: { t: 'meiner, meine, meins', gen: (b) => {
      const [s, r, f, alt] = zufall(OHNE), warum = 'Ohne Nomen: der → meiner, die → meine, das → meins (Akkusativ bei der: meinen): <b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W(lueckeSatz(s), r, f, warum, { consigne: ['Ergänze: meiner, meine oder meins.'] });
      return TL('Ergänze ohne Nomen: <b>meiner, meine, meins</b> …', s, [r, ...alt], warum, { consigne: ['Ergänze: meiner, meine oder meins.'] });
    } },
  },
  test: () => [['possForm', 1], ['possForm', 1], ['possForm', 1], ['possForm', 1], ['seinIhr', 1], ['seinIhr', 1], ['ohneNomen', 1], ['ohneNomen', 1]],
};

// ---------- Etappe 3: Präteritum – Mode früher ----------
const ENDE = { ich: '', du: 'st', er: '', sie: '', es: '', wir: 'n', ihr: 't', 'sie (viele)': 'n' };
const stamm = (inf) => inf.slice(0, -2);
const praet = (inf, p) => stamm(inf) + (/[dt]$/.test(stamm(inf)) ? 'ete' : 'te') + ENDE[p];
// [Satz, Grundform, Person]
const PREG = [['Früher ___ die Kinder draußen.', 'spielen', 'sie (viele)'], ['Meine Oma ___ ihre Kleider im Laden.', 'kaufen', 'sie'], ['Ich ___ ein Foto von der Modenschau.', 'machen', 'ich'],
  ['Mein Opa ___ als Schneider.', 'arbeiten', 'er'], ['Sie ___: „Das ist modern!“', 'sagen', 'sie'], ['Als Kind ___ Frau Lenz Kleider für ihre Puppen.', 'nähen', 'sie'], ['Ihre Mutter ___ ihr die Nähmaschine.', 'zeigen', 'sie'],
  ['Viele Jugendliche ___ ihre Haare.', 'färben', 'sie (viele)'], ['Wir ___ lange auf den Bus.', 'warten', 'wir'], ['Du ___ damals viel Musik.', 'hören', 'du'], ['Ihr ___ im Café über Mode.', 'reden', 'ihr'],
  ['In den Achtzigern ___ alle Neonfarben.', 'lieben', 'sie (viele)']];
// [Satz, Grundform, richtig, falsche]
const PUNREG = [['In den Achtzigern ___ wir Neonfarben.', 'tragen', 'trugen', ['tragten', 'trugten', 'getragen']], ['Am Montag ___ Finn mit neuen Turnschuhen in die Schule.', 'kommen', 'kam', ['kommte', 'kamte', 'gekommen']],
  ['Die Eltern ___ die Mode schrecklich.', 'finden', 'fanden', ['findeten', 'fandten', 'gefunden']], ['Finn ___ nach der Pause weg.', 'gehen', 'ging', ['gehte', 'gingte', 'gegangen']],
  ['Nele ___ alles.', 'sehen', 'sah', ['sehte', 'sahte', 'gesehen']], ['Tom ___: „Die sind ja No-Name!“', 'rufen', 'rief', ['rufte', 'riefte', 'gerufen']],
  ['Mit 16 ___ Frau Lenz ihr erstes eigenes Kleid.', 'haben', 'hatte', ['habte', 'hattet', 'gehabt']], ['In den Achtzigern ___ alles bunt.', 'sein', 'war', ['ist', 'seite', 'gewesen']],
  ['Ich ___ meiner Freundin einen Brief.', 'schreiben', 'schrieb', ['schreibte', 'schriebte', 'geschrieben']], ['Letzten Samstag ___ wir mit dem Bus in die Stadt.', 'fahren', 'fuhren', ['fahrten', 'fuhrten', 'gefahren']],
  ['Die Verkäuferin ___ uns einen Tipp.', 'geben', 'gab', ['gebte', 'gabte', 'gegeben']], ['Nach der Schule ___ ich schnell nach Hause.', 'laufen', 'lief', ['laufte', 'liefte', 'gelaufen']]];
// [Grundform, Präteritum (er/sie), Perfekt (er/sie)]
const VT = [['tragen', 'trug', 'hat getragen'], ['finden', 'fand', 'hat gefunden'], ['kommen', 'kam', 'ist gekommen'], ['gehen', 'ging', 'ist gegangen'], ['sehen', 'sah', 'hat gesehen'], ['geben', 'gab', 'hat gegeben'],
  ['fahren', 'fuhr', 'ist gefahren'], ['laufen', 'lief', 'ist gelaufen'], ['schreiben', 'schrieb', 'hat geschrieben'], ['rufen', 'rief', 'hat gerufen'], ['machen', 'machte', 'hat gemacht'], ['nähen', 'nähte', 'hat genäht'],
  ['kaufen', 'kaufte', 'hat gekauft'], ['arbeiten', 'arbeitete', 'hat gearbeitet'], ['sein', 'war', 'ist gewesen'], ['haben', 'hatte', 'hat gehabt'], ['zeigen', 'zeigte', 'hat gezeigt']];
const E3 = {
  id: 'praet', t: 'Präteritum: Mode früher', sy: '🕺', farbe: '#ff8a8a', ex: 'Teil 3', punkte: 8,
  imTest: [['Ergänze das Präteritum.'], ['Arbeite mit der Verbtabelle: Ergänze.'], ['Schreib die Grundform.']],
  regeln: [
    { t: 'Präteritum: Stamm + te', kurz: 'Regelmäßig: Stamm + <b>te</b>: mach<b>te</b>, spiel<b>te</b> – du mach<b>test</b> · wir mach<b>ten</b> · ihr mach<b>tet</b>',
      html: () => lead('Das <b>Präteritum</b> ist die Zeit für Geschichten, Berichte und Biografien. Bei regelmäßigen Verben erkennst du es an <b>-te-</b>.') +
        tabelle(['', 'machen', 'spielen'], [['ich', 'mach<b>te</b>', 'spiel<b>te</b>'], ['du', 'mach<b>test</b>', 'spiel<b>test</b>'], ['er / sie', 'mach<b>te</b>', 'spiel<b>te</b>'], ['wir', 'mach<b>ten</b>', 'spiel<b>ten</b>'], ['ihr', 'mach<b>tet</b>', 'spiel<b>tet</b>'], ['sie (viele)', 'mach<b>ten</b>', 'spiel<b>ten</b>']]) +
        soTest('Ergänze das Präteritum.', '', '(spielen) Früher ' + L + ' die Kinder draußen.', 'Früher <b>spielten</b> die Kinder draußen.'),
      aufgaben: ['regel', 'regel'] },
    { t: '-ete nach d und t', kurz: 'arbeiten → arbeit<b>ete</b> · warten → wart<b>ete</b> · reden → red<b>ete</b>',
      html: () => lead('Endet der Stamm auf <b>d</b> oder <b>t</b>, kommt ein <b>e</b> dazu – sonst kann man es nicht gut sprechen.') +
        tabelle(['Grundform', 'Stamm', 'Präteritum (er/sie)'], [['arbeiten', 'arbeit', 'arbeit<b>ete</b>'], ['warten', 'wart', 'wart<b>ete</b>'], ['reden', 'red', 'red<b>ete</b>']]) +
        achtung('Nicht: <s>arbeitte</s>, <s>wartte</s>.'),
      aufgaben: ['regel', 'erkennen'] },
    { t: 'Unregelmäßige Verben: die Verbtabelle', kurz: 'tragen – <b>trug</b> – hat getragen · finden – <b>fand</b> – hat gefunden · kommen – <b>kam</b> – ist gekommen',
      html: () => lead('Unregelmäßige Verben haben im Präteritum <b>kein -te</b>. Oft ändert sich der Vokal. Du findest sie in der <b>Verbtabelle</b> hinten im Wörterbuch.') +
        tabelle(['Grundform', 'Präteritum', 'Perfekt'], [['tragen', '<b>trug</b>', 'hat getragen'], ['finden', '<b>fand</b>', 'hat gefunden'], ['kommen', '<b>kam</b>', 'ist gekommen'], ['gehen', '<b>ging</b>', 'ist gegangen'], ['sehen', '<b>sah</b>', 'hat gesehen'], ['rufen', '<b>rief</b>', 'hat gerufen']]) +
        regeln(['wir/sie: + <b>en</b>: wir trug<b>en</b>, sie kam<b>en</b> · du: + <b>st</b>: du trug<b>st</b>']) +
        soTest('Arbeite mit der Verbtabelle: Ergänze.', '', 'tragen – ' + L + ' – hat getragen', '<b>trug</b>'),
      aufgaben: ['unreg', 'tabelle', 'tabelle'] },
    { t: 'Präteritum oder Perfekt?', kurz: 'Beim <b>Schreiben</b> (Geschichte, Bericht) oft Präteritum: Sie <b>nähte</b>. · Beim <b>Sprechen</b> meistens Perfekt: Sie <b>hat</b> genäht.',
      html: () => lead('Beide Zeiten erzählen von früher. Der Unterschied ist die Situation:') +
        tabelle(['', 'Beispiel'], [['Schreiben: Präteritum', 'Als Kind <b>nähte</b> Frau Lenz Kleider für ihre Puppen.'], ['Sprechen: Perfekt', '„Ich <b>habe</b> als Kind Kleider <b>genäht</b>.“'], ['sein, haben: fast immer Präteritum', 'Es <b>war</b> toll. Wir <b>hatten</b> Hunger.']]) +
        trick('Siehst du <b>-te-</b> oder ein Verb wie trug, kam, fand? Dann ist es Präteritum. Die Grundform findest du in der Verbtabelle.'),
      aufgaben: ['erkennen', 'unreg'] },
  ],
  karten: {
    regel: { t: 'Präteritum regelmäßig', gen: (b) => {
      const [s, inf, p] = zufall(PREG), r = praet(inf, p), st = stamm(inf), dt = /[dt]$/.test(st);
      const warum = inf + ', <b>' + p + '</b> → ' + st + (dt ? '<b>ete</b>' : '<b>te</b>') + (ENDE[p] ? '<b>' + ENDE[p] + '</b>' : '') + ': ' + esc(s.replace('___', r));
      const falsch = [praet(inf, 'ich'), praet(inf, 'wir'), praet(inf, 'du'), st + (dt ? 'te' : 'ete') + ENDE[p], 'ge' + st + (dt ? 'et' : 't')].filter((x) => x !== r);
      if (b < 2) return W(lueckeSatz(s) + ' <small>(' + inf + ')</small>', r, falsch, warum, { consigne: ['Ergänze das Präteritum.'] });
      return TL('Ergänze <b>' + inf + '</b> im Präteritum.', s, r, warum, { consigne: ['Ergänze das Präteritum.'] });
    } },
    unreg: { t: 'Präteritum unregelmäßig', gen: (b) => {
      const [s, inf, r, f] = zufall(PUNREG), warum = inf + ' ist unregelmäßig → <b>' + r + '</b>: ' + esc(s.replace('___', r));
      if (b < 2) return W(lueckeSatz(s) + ' <small>(' + inf + ')</small>', r, f, warum, { consigne: ['Ergänze das Präteritum.'] });
      return TL('Ergänze <b>' + inf + '</b> im Präteritum.', s, r, warum, { consigne: ['Ergänze das Präteritum.'] });
    } },
    erkennen: { t: 'Präteritum → Grundform', gen: (b) => {
      const [inf, pr] = zufall(VT), andere = mischen(VT.filter((v) => v[0] !== inf)).slice(0, 3).map((v) => v[0]), warum = '<b>' + pr + '</b> kommt von <b>' + inf + '</b> (' + inf + ' – ' + pr + ').';
      if (b < 2) return W('Welche Grundform hat <b>' + pr + '</b>?', inf, [pr + (pr.endsWith('e') ? 'n' : 'en'), ...andere].filter((x) => x !== inf), warum, { consigne: ['Schreib die Grundform.'] });
      return T('Schreib die Grundform (Infinitiv) von <b>' + pr + '</b>.', inf, warum, { consigne: ['Schreib die Grundform.'] });
    } },
    tabelle: { t: 'Verbtabelle', gen: (b) => {
      const [inf, pr, pf] = zufall(VT), perf = Math.random() < 0.5, r = perf ? pf : pr, [aux, part] = pf.split(' '), warum = inf + ' – ' + pr + ' – ' + pf;
      const falsch = perf ? [aux === 'ist' ? 'hat ' + part : '', aux + ' ge' + stamm(inf) + 't', aux + ' ge' + inf, aux + ' ' + pr].filter(Boolean) : [stamm(inf) + 'te', part, pr + 'te'];
      if (b < 2) return W('<b>' + inf + '</b> – ' + (perf ? pr + ' – ' + L : L + ' – ' + pf), r, falsch.filter((x) => x !== r), warum, { consigne: ['Arbeite mit der Verbtabelle: Ergänze.'] });
      return T('Ergänze die Verbtabelle (er/sie).', r, warum, perf ? { vor: inf + ' – ' + pr + ' –', consigne: ['Arbeite mit der Verbtabelle: Ergänze.'] } : { vor: inf + ' –', nach: '– ' + pf, consigne: ['Arbeite mit der Verbtabelle: Ergänze.'] });
    } },
  },
  test: () => [['regel', 1], ['regel', 1], ['regel', 1], ['unreg', 1], ['unreg', 1], ['erkennen', 1], ['tabelle', 1], ['tabelle', 1]],
  spiel: { t: 'Präteritum-Blitz', sy: '🕺', was: 'machte, trug, kam? Tipp schnell die richtige Form.', karten: ['regel', 'unreg', 'erkennen'] },
};

// ---------- Etappe 4: Preise, Automaten, Anzeigen ----------
// Preis in Wörtern: 3,50 € → drei Euro fünfzig · 0,80 € → achtzig Cent · 1,05 € → ein Euro fünf
const preisWort = (e, c) => (e === 0 ? zahlWort(c) + ' Cent' : (e === 1 ? 'ein' : zahlWort(e)) + ' Euro' + (c ? ' ' + zahlWort(c) : ''));
const preisZahl = (e, c) => zahl(e + c / 100, 2) + ' €';
const CENT = [5, 10, 20, 25, 30, 40, 45, 50, 60, 75, 80, 90, 95, 99];
const swapC = (c) => (c % 10 === 0 ? c / 10 : (c % 10) * 10 + Math.floor(c / 10));
const DINGE = [['Ein T-Shirt', 'es'], ['Ein Rucksack', 'er'], ['Eine Jacke', 'sie'], ['Ein Paar Turnschuhe', 'es'], ['Eine Mütze', 'sie'], ['Ein Skateboard', 'es'], ['Eine Trinkflasche', 'sie']];
// [Satz, Grundform, richtige Formen, falsche, Hinweis]
const ANL = [['___ auf den Bildschirm.', 'tippen', ['Tippe', 'Tipp'], ['Tippst', 'Tippen', 'Getippt'], ''], ['___ die Sprache.', 'wählen', ['Wähle', 'Wähl'], ['Wählst', 'Wählen', 'Gewählt'], ''],
  ['___ dein Ziel ein.', 'eingeben', ['Gib'], ['Geb', 'Gibst', 'Eingib'], 'du gibst → Gib! Der kleine Teil „ein“ steht am Ende.'], ['___ deine Fahrkarte und dein Wechselgeld heraus.', 'herausnehmen', ['Nimm'], ['Nehm', 'Nimmst', 'Herausnimm'], 'du nimmst → Nimm! „heraus“ steht am Ende.'],
  ['___ deine Karte nicht!', 'vergessen', ['Vergiss'], ['Vergess', 'Vergisst', 'Vergessen'], 'du vergisst → Vergiss!'], ['___ mit Münzen, Scheinen oder Karte.', 'bezahlen', ['Bezahle', 'Bezahl'], ['Bezahlst', 'Bezahlen', 'Bezahlte'], ''],
  ['___ das Geld ein.', 'einwerfen', ['Wirf'], ['Werf', 'Wirfst', 'Einwirf'], 'du wirfst → Wirf! „ein“ steht am Ende.'], ['___ den grünen Knopf.', 'drücken', ['Drücke', 'Drück'], ['Drückst', 'Drücken', 'Gedrückt'], ''],
  ['Bei Problemen ___ den Knopf „Hilfe“.', 'drücken', ['drücke', 'drück'], ['drückst', 'drücken', 'gedrückt'], '']];
const ABK = [['VB', 'Verhandlungsbasis: Über den Preis kann man sprechen.'], ['NP', 'Neupreis: So viel hat es neu gekostet.'], ['gebr.', 'gebraucht'], ['ca.', 'circa: ungefähr'], ['Tel.', 'Telefon'], ['Nr.', 'Nummer'], ['z. B.', 'zum Beispiel']];
// [Anzeige, Frage, richtig, falsche]
const ANZ = [['Verkaufe Skateboard, gebr., sehr guter Zustand. NP 90 €, jetzt 35 € VB.', 'Wie viel hat das Skateboard neu gekostet?', '90 €', ['35 €', '55 €', '125 €']],
  ['Suche Fahrradhelm, Größe M. Zahle bis 15 €.', 'Was sucht die Person?', 'einen Fahrradhelm', ['ein Fahrrad', 'eine Mütze', 'einen Rucksack']],
  ['Tausche 12 Comics gegen Mangas. Kein Geld nötig!', 'Was will die Person machen?', 'Comics tauschen', ['Comics verkaufen', 'Mangas kaufen', 'Comics verschenken']],
  ['Verkaufe Keyboard, 61 Tasten, NP 80 €, jetzt 40 € VB.', 'Was bedeutet „40 € VB“?', 'Man kann über den Preis sprechen.', ['Der Preis ist fest.', 'Es ist gratis.', 'Es kostet 80 €.']],
  ['Gitarre, gebr., ca. 5 Jahre alt, 45 €.', 'Wie alt ist die Gitarre?', 'ungefähr 5 Jahre', ['genau 5 Jahre', '45 Jahre', 'ganz neu']],
  ['Zu verschenken: Kinderbücher, sehr guter Zustand.', 'Was kosten die Bücher?', 'nichts', ['5 €', 'den Neupreis', 'Das steht nicht da.']]];
const E4 = {
  id: 'kaufen', t: 'Preise, Automaten, Anzeigen', sy: '💶', farbe: '#7dffb0', ex: 'Teil 4', punkte: 8,
  imTest: [['Schreib die Preise in Wörtern.'], ['Rechne: Was kostet es jetzt?'], ['Ergänze die Wörter aus der Anleitung.'], ['Lies die Kleinanzeigen.']],
  regeln: [
    { t: 'Preise sagen und schreiben', kurz: '3,50 € = <b>drei Euro fünfzig</b> · 0,80 € = <b>achtzig Cent</b> · 1,05 € = <b>ein Euro fünf</b>',
      html: () => lead('Vor dem Komma stehen die <b>Euro</b>, nach dem Komma die <b>Cent</b>. Das Wort „Cent“ sagt man nach Euro meistens nicht.') +
        tabelle(['geschrieben', 'gesprochen'], [['0,50 €', 'fünfzig Cent'], ['1,00 €', 'ein Euro'], ['1,05 €', 'ein Euro fünf'], ['3,50 €', 'drei Euro fünfzig (oder: drei fünfzig)'], ['19,90 €', 'neunzehn Euro neunzig']]) +
        achtung('1,05 € ist <b>ein Euro fünf</b> – 1,50 € ist <b>ein Euro fünfzig</b>. Schau genau auf die Null!') +
        soTest('Schreib die Preise in Wörtern.', '', '2,30 €', 'zwei Euro dreißig'),
      aufgaben: ['preisWort', 'preisWort'] },
    { t: 'Prozent: wie viel billiger?', kurz: '<b>20 % billiger</b> = 20 von 100 weniger: 10 € → 2 € weniger → <b>8 €</b>',
      html: () => lead('Im Angebot steht oft: „20 % billiger“. So rechnest du den neuen Preis:') +
        regeln(['① Wie viel ist der Rabatt? 20 % von 10 € = <b>2 €</b>', '② Zieh ihn ab: 10 € − 2 € = <b>8 €</b>']) +
        trick('10 % = ein Zehntel (von 40 € sind das 4 €). 50 % = die Hälfte. 25 % = ein Viertel.'),
      aufgaben: ['prozent', 'prozent'] },
    { t: 'Anleitungen für Automaten', kurz: 'Oft im Imperativ (du): <b>Tippe</b> … <b>Wähle</b> … <b>Gib</b> … <b>ein</b>. <b>Nimm</b> … <b>heraus</b>. <b>Vergiss</b> … nicht!',
      html: () => lead('Am Fahrkarten- oder Snackautomaten stehen kurze Anleitungen. Sie sprechen dich mit <b>du</b> an – im Imperativ.') +
        tabelle(['Verb', 'Imperativ (du)'], [['tippen', '<b>Tippe</b> auf den Bildschirm.'], ['wählen', '<b>Wähle</b> die Sprache.'], ['ein|geben', '<b>Gib</b> dein Ziel <b>ein</b>.'], ['heraus|nehmen', '<b>Nimm</b> deine Fahrkarte <b>heraus</b>.'], ['vergessen', '<b>Vergiss</b> deine Karte nicht!']]) +
        achtung('Deinen <b>PIN-Code</b> sagst du niemandem. Halte beim Eintippen die Hand darüber.'),
      aufgaben: ['anleitung', 'anleitung'] },
    { t: 'Kleinanzeigen lesen', kurz: '<b>VB</b> = Preis verhandelbar · <b>NP</b> = Neupreis · <b>gebr.</b> = gebraucht · <b>ca.</b> = ungefähr – treffen nur an öffentlichen Orten!',
      html: () => lead('Kleinanzeigen sind kurz (Telegrammstil): Oft fehlen Artikel und Verb.') +
        tabelle(['Teil', 'Beispiel'], [['Was?', 'Verkaufe Skateboard / Suche Fahrradhelm / Tausche Comics'], ['Wie?', 'gebr., schwarz, sehr guter Zustand'], ['Preis', 'NP 90 €, jetzt 35 € <b>VB</b>'], ['Kontakt', 'über das Jugendhaus – keine Privatadresse!']]) +
        achtung('Sicher kaufen: an einem öffentlichen Ort treffen, eine erwachsene Person mitnehmen, kein Geld im Voraus.'),
      aufgaben: ['abk', 'anzeige'] },
  ],
  karten: {
    preisWort: { t: 'Preise in Wörtern', gen: (b) => {
      const e = Math.random() < 0.2 ? 0 : ganz(1, 49), c = e === 0 ? zufall(CENT) : Math.random() < 0.15 ? 0 : zufall(CENT), w = preisWort(e, c), z = preisZahl(e, c);
      const alt = [[e, swapC(c)], [e + 10, c], [e + 1, c], [e, c === 50 ? 5 : 50]].filter(([a, d]) => preisWort(a, d) !== w && (a > 0 || d > 0));
      const warum = '<b>' + z + '</b> = ' + (e === 0 ? 'nur Cent' : e + ' Euro' + (c ? ' und ' + c + ' Cent' : '')) + ' → <b>' + w + '</b>';
      if (b === 0) return W('Wie sagt man den Preis <b>' + z + '</b>?', w, alt.map(([a, d]) => preisWort(a, d)), warum, { consigne: ['Schreib die Preise in Wörtern.'] });
      if (b === 1) return W('Welcher Preis ist das? <b>' + w + '</b>', z, alt.map(([a, d]) => preisZahl(a, d)), warum);
      const kurz = e > 1 && c ? zahlWort(e) + ' ' + zahlWort(c) : w;
      return T('Schreib den Preis in Wörtern: <b>' + z + '</b>', [w, kurz], warum, { breit: true, consigne: ['Schreib die Preise in Wörtern.'] });
    } },
    prozent: { t: 'Prozent: der neue Preis', gen: (b) => {
      let p, preis; do { p = zufall([10, 20, 25, 50]); preis = zufall([10, 20, 30, 40, 50, 60, 80, 100, 120]); } while ((preis * p) % 100);
      const rabatt = (preis * p) / 100, neu = preis - rabatt, [ding, pr] = zufall(DINGE);
      const frage = ding + ' kostet <b>' + preis + ' €</b>. Heute ist ' + pr + ' <b>' + p + ' % billiger</b>. Was kostet ' + pr + ' jetzt?';
      const warum = p + ' % von ' + preis + ' € = ' + rabatt + ' €. ' + preis + ' € − ' + rabatt + ' € = <b>' + neu + ' €</b>.';
      if (b < 2) return W(frage, neu + ' €', [rabatt, preis + rabatt, preis - p, preis].filter((x) => x > 0 && x !== neu).map((x) => x + ' €'), warum, { consigne: ['Rechne: Was kostet es jetzt?'] });
      return T(frage, String(neu), warum, { zahl: true, nach: '€', consigne: ['Rechne: Was kostet es jetzt?'] });
    } },
    anleitung: { t: 'Anleitung: Imperativ', gen: (b) => {
      const [s, inf, r, f, h] = zufall(ANL), warum = inf + ' (du) → <b>' + esc(s.replace('___', r[0])) + '</b>' + (h ? ' ' + esc(h) : '');
      if (b < 2) return W('Am Automaten (du): ' + lueckeSatz(s) + ' <small>(' + inf + ')</small>', r[0], f, warum, { consigne: ['Ergänze die Wörter aus der Anleitung.'] });
      return TL('Am Automaten (du): Ergänze den Imperativ von <b>' + inf + '</b>.', s, r, warum, { consigne: ['Ergänze die Wörter aus der Anleitung.'] });
    } },
    abk: { t: 'Abkürzungen in Anzeigen', gen: () => {
      const [a, r] = zufall(ABK);
      return W('Was bedeutet <b>' + esc(a) + '</b> in einer Anzeige?', r, ABK.map((x) => x[1]), '<b>' + esc(a) + '</b> = ' + esc(r), { consigne: ['Lies die Kleinanzeigen.'] });
    } },
    anzeige: { t: 'Kleinanzeigen verstehen', gen: () => {
      const [t, f, r, falsch] = zufall(ANZ);
      return W('<b>' + esc(f) + '</b>', r, falsch, 'In der Anzeige steht: „' + esc(t) + '“ → <b>' + esc(r) + '</b>', { text: textKasten('Kleinanzeige', esc(t)), consigne: ['Lies die Kleinanzeigen.'] });
    } },
  },
  test: () => [['preisWort', 1], ['preisWort', 1], ['prozent', 1], ['anleitung', 1], ['anleitung', 1], ['abk', 1], ['anzeige', 1], ['anzeige', 1]],
  spiel: { t: 'Preis-Blitz', sy: '💶', was: 'drei Euro fünfzig? 20 % billiger? Tipp schnell den richtigen Preis.', karten: ['preisWort', 'prozent', 'abk'] },
};

// ---------- Etappe 5: Berichten und erzählen ----------
// [Satz, richtig, Optionen, weitere richtige, Grund]
const VERB = [['Wir haben Waffeln gegessen, ___ wir Hunger hatten.', 'weil', ['weil', 'denn', 'dann'], [], 'Grund, Verb am Ende → weil'],
  ['Wir haben Waffeln gegessen, ___ wir hatten Hunger.', 'denn', ['weil', 'denn', 'dann'], [], 'Grund, Verb auf Position 2 → denn'],
  ['Zuerst waren wir im Buchladen. ___ sind wir in den Bastelladen gegangen.', 'Dann', ['Dann', 'Weil', 'Denn'], ['Danach'], 'Reihenfolge → dann oder danach'],
  ['Mia liest gern ___ sie zeichnet viel.', 'und', ['und', 'weil', 'dann'], [], 'noch etwas dazu → und'],
  ['Wir sind müde, ___ wir viel gelaufen sind.', 'weil', ['weil', 'denn', 'und'], [], 'Grund, Verb am Ende → weil'],
  ['Wir sind müde, ___ wir sind viel gelaufen.', 'denn', ['weil', 'denn', 'dann'], [], 'Grund, Verb auf Position 2 → denn'],
  ['Zuerst haben wir gegessen. ___ haben wir Musik gehört.', 'Danach', ['Danach', 'Weil', 'Denn'], ['Dann'], 'Reihenfolge → danach oder dann'],
  ['Am Ende sind wir nach Hause gefahren, ___ es war schon spät.', 'denn', ['denn', 'weil', 'dann'], [], 'Grund, Verb auf Position 2 → denn'],
  ['Chloe kauft keinen Manga, ___ es den neuen Band noch nicht gibt.', 'weil', ['weil', 'denn', 'dann'], [], 'Grund, Verb am Ende → weil'],
  ['Wir haben ein Geschenk gesucht ___ ein Armband-Set gefunden.', 'und', ['und', 'weil', 'denn'], [], 'noch etwas dazu → und']];
// [Satz, Satzteile mit neuem Anfang, weitere richtige Reihenfolgen]
const POS2 = [['Wir hatten danach Hunger.', ['Danach', 'hatten', 'wir', 'Hunger'], []], ['Wir sind dann in den Park gegangen.', ['Dann', 'sind', 'wir', 'in den Park', 'gegangen'], []],
  ['Ich habe am Ende ein Eis gekauft.', ['Am Ende', 'habe', 'ich', 'ein Eis', 'gekauft'], []], ['Wir sind zuerst in die Buchhandlung gegangen.', ['Zuerst', 'sind', 'wir', 'in die Buchhandlung', 'gegangen'], []],
  ['Chloe und ich sind letzten Samstag nach Luxemburg-Stadt gefahren.', ['Letzten Samstag', 'sind', 'Chloe und ich', 'nach Luxemburg-Stadt', 'gefahren'], []],
  ['Wir haben danach Waffeln gegessen.', ['Danach', 'haben', 'wir', 'Waffeln', 'gegessen'], []], ['Die Verkäuferin hat uns dann beraten.', ['Dann', 'hat', 'uns', 'die Verkäuferin', 'beraten'], ['Dann hat die Verkäuferin uns beraten']],
  ['Wir waren am Ende müde, aber glücklich.', ['Am Ende', 'waren', 'wir', 'müde, aber glücklich'], []], ['Ich habe zuerst eine Liste gemacht.', ['Zuerst', 'habe', 'ich', 'eine Liste', 'gemacht'], []]];
// [richtig geschrieben, falsch geschrieben]
const REDE = [['Nele sagte: „Deine Schuhe sind cool.“', ['Nele sagte „Deine Schuhe sind cool.“', 'Nele sagte: Deine Schuhe sind cool.', 'Nele sagte: „deine Schuhe sind cool.“']],
  ['„Hör auf!“, rief Lina.', ['„Hör auf!“ rief Lina.', 'Hör auf!, rief Lina.', '„Hör auf!“, Rief Lina.']],
  ['Frau Sommer fragte: „Wie fühlt man sich?“', ['Frau Sommer fragte, „Wie fühlt man sich?“', 'Frau Sommer fragte: „Wie fühlt man sich.“', 'Frau Sommer fragte: Wie fühlt man sich?']],
  ['„Es tut mir leid“, sagte Tom.', ['„Es tut mir leid.“, sagte Tom.', '„Es tut mir leid“ sagte Tom.', 'Es tut mir leid, sagte Tom.']],
  ['Tom rief: „Die sind ja No-Name!“', ['Tom rief „Die sind ja No-Name!“', 'Tom rief: „die sind ja No-Name!“', 'Tom rief: Die sind ja No-Name!']],
  ['„Danke“, sagte Finn.', ['„Danke.“, sagte Finn.', '„Danke“ sagte Finn.', 'Danke, sagte Finn.']],
  ['Lina fragte: „Kommst du mit?“', ['Lina fragte: „Kommst du mit.“', 'Lina fragte „Kommst du mit?“', 'Lina fragte: „kommst du mit?“']],
  ['„Wie geht es dir?“, fragte Yusuf.', ['„Wie geht es dir?“ fragte Yusuf.', '„Wie geht es dir“, fragte Yusuf.', 'Wie geht es dir?, fragte Yusuf.']]];
const WF = [['letzten Samstag', 'Wann?'], ['in Luxemburg-Stadt', 'Wo?'], ['ein Geschenk für Mia', 'Was?'], ['weil Mia Geburtstag hat', 'Warum?'], ['mit dem Bus', 'Wie?'], ['Chloe und ich', 'Wer?'],
  ['am Nachmittag', 'Wann?'], ['auf dem Markt', 'Wo?'], ['denn sie wird 14', 'Warum?'], ['ein Armband-Set', 'Was?'], ['in der Buchhandlung', 'Wo?'], ['um 17 Uhr', 'Wann?']];
const E5 = {
  id: 'bericht', t: 'Berichten und erzählen', sy: '🛍', farbe: '#b48cff', ex: 'Teil 5', punkte: 8,
  imTest: [['Ergänze: und, weil, denn, dann, danach.'], ['Beginne mit dem Wort in Klammern. Achtung: Verb an Position 2!'], ['Setze die Anführungszeichen und Satzzeichen richtig.']],
  regeln: [
    { t: 'Texte verbinden', kurz: '<b>und</b> = noch etwas · <b>weil / denn</b> = Grund · <b>zuerst, dann, danach, am Ende</b> = Reihenfolge',
      html: () => lead('Ein guter Bericht ist nicht nur eine Liste. Mit kleinen Wörtern verbindest du die Sätze:') +
        tabelle(['Wort', 'wofür?', 'Beispiel'], [['und', 'noch etwas dazu', 'Wir haben Waffeln gegessen <b>und</b> Musik gehört.'], ['weil / denn', 'der Grund', '…, <b>weil</b> wir Hunger hatten. / …, <b>denn</b> wir hatten Hunger.'], ['zuerst, dann, danach', 'die Reihenfolge', '<b>Zuerst</b> … <b>Dann</b> … <b>Danach</b> …'], ['am Ende', 'der Schluss', '<b>Am Ende</b> sind wir nach Hause gefahren.']]) +
        soTest('Ergänze: und, weil, denn, dann, danach.', '', 'Wir haben Waffeln gegessen, ' + L + ' wir Hunger hatten.', '…, <b>weil</b> wir Hunger hatten.'),
      aufgaben: ['verbinder', 'verbinder'] },
    { t: 'Nach dann, danach, am Ende: Verb auf Position 2', kurz: '<b>Danach hatten</b> wir Hunger. – nicht: Danach wir hatten …',
      html: () => lead('Steht ein Zeitwort am Anfang, kommt <b>sofort das Verb</b> – dann erst die Person.') +
        tabelle(['Position 1', 'Position 2', 'Rest'], [['Wir', '<b>hatten</b>', 'danach Hunger.'], ['Danach', '<b>hatten</b>', 'wir Hunger.'], ['Am Ende', '<b>sind</b>', 'wir nach Hause gefahren.']]) +
        achtung('Nach dem Wort am Anfang steht <b>kein Komma</b>: <s>Danach, wir hatten …</s>') +
        soTest('Beginne mit dem Wort in Klammern. Achtung: Verb an Position 2!', '', 'Wir hatten danach Hunger. (Danach)', '<b>Danach hatten</b> wir Hunger.'),
      aufgaben: ['position2', 'position2'] },
    { t: 'Ein Bericht: Wann? Wo? Was? Warum?', kurz: 'Ein Bericht beantwortet: <b>Wer? Wann? Wo? Was? Warum? Wie war es?</b> – und erzählt im Perfekt.',
      html: () => lead('Wer einen Bericht liest, will schnell wissen, was passiert ist:') +
        tabelle(['Frage', 'Beispiel'], [['Wer?', 'Chloe und ich …'], ['Wann?', 'Letzten Samstag …'], ['Wo?', '… in Luxemburg-Stadt'], ['Was?', '… ein Geschenk kaufen'], ['Warum?', '…, weil / denn Mia Geburtstag hat'], ['Wie war es?', 'müde, aber glücklich']]) +
        achtung('Bericht = Perfekt: Wir <b>sind</b> gefahren. Wir <b>haben</b> gekauft. Bei sein und haben: Es <b>war</b> toll. Wir <b>hatten</b> Hunger.'),
      aufgaben: ['wfrage', 'wfrage'] },
    { t: 'Direkte Rede', kurz: 'Was jemand genau sagt, steht in <b>„ … “</b>: Nele sagte<b>: „</b>Deine Schuhe sind cool.<b>“</b> · <b>„</b>Danke<b>“,</b> sagte Finn.',
      html: () => lead('In Geschichten zeigen <b>Anführungszeichen</b>, was eine Person wörtlich sagt.') +
        tabelle(['Begleitsatz vorn', 'Begleitsatz hinten'], [['Nele sagte: „Deine Schuhe sind cool.“', '„Deine Schuhe sind cool“, sagte Nele.'], ['Er fragte: „Wie geht es dir?“', '„Wie geht es dir?“, fragte er.']]) +
        regeln(['Vorn: <b>Doppelpunkt</b>, dann groß weiter.', 'Hinten: <b>Komma</b> nach dem Anführungszeichen – der Punkt fällt weg, <b>?</b> und <b>!</b> bleiben.', 'Verben dafür: sagen, rufen, fragen, antworten – im Präteritum: sagte, rief, fragte, antwortete']),
      aufgaben: ['rede', 'rede'] },
  ],
  karten: {
    verbinder: { t: 'und, weil, denn, dann', gen: (b) => {
      const [s, r, opt, alt, grund] = zufall(VERB), warum = grund + ': <b>' + esc(s.replace('___', r)) + '</b>';
      if (b < 2) return W(lueckeSatz(s), r, [], warum, { optionen: mischen(opt), consigne: ['Ergänze: und, weil, denn, dann, danach.'] });
      return TL('Ergänze: <b>und, weil, denn, dann</b> oder <b>danach</b>.', s, [r, ...alt], warum, { consigne: ['Ergänze: und, weil, denn, dann, danach.'] });
    } },
    position2: { t: 'Zeitwort vorn: Verb auf Position 2', gen: (b) => {
      const [orig, k, alt] = zufall(POS2), r = k.join(' ') + '.', aufgabe = 'Beginne mit <b>' + esc(k[0]) + '</b>: ' + esc(orig);
      const warum = esc(k[0]) + ' steht vorn, dann sofort das Verb <b>' + k[1] + '</b>: <b>' + esc(r) + '</b>';
      if (b === 0) return W(aufgabe, r, [[k[0], k[2], k[1], ...k.slice(3)], [k[0], k[2], ...k.slice(3), k[1]], [k[0] + ',', k[2], k[1], ...k.slice(3)]].map((x) => x.join(' ') + '.'), warum);
      if (b === 1) return K(aufgabe + '<br><small>Bau den Satz.</small>', k, [k.join(' '), ...alt], warum, { consigne: ['Beginne mit dem Wort in Klammern. Achtung: Verb an Position 2!'] });
      return T(aufgabe, [k.join(' '), ...alt], warum, { breit: true, consigne: ['Beginne mit dem Wort in Klammern. Achtung: Verb an Position 2!'] });
    } },
    rede: { t: 'Direkte Rede richtig schreiben', gen: () => {
      const [r, f] = zufall(REDE);
      return W('Welcher Satz ist richtig geschrieben?', r, f, 'Anführungszeichen um die Rede; vorn Doppelpunkt, hinten Komma: <b>' + esc(r) + '</b>', { consigne: ['Setze die Anführungszeichen und Satzzeichen richtig.'] });
    } },
    wfrage: { t: 'Wann? Wo? Was? Warum?', gen: () => {
      const [teil, r] = zufall(WF);
      return W('In einem Bericht steht: „<b>' + esc(teil) + '</b>“. Welche Frage beantwortet das?', r, ['Wer?', 'Wann?', 'Wo?', 'Was?', 'Warum?', 'Wie?'], '„' + esc(teil) + '“ beantwortet die Frage <b>' + r + '</b>');
    } },
  },
  test: () => [['verbinder', 1], ['verbinder', 1], ['position2', 2], ['position2', 1], ['rede', 1], ['rede', 1], ['wfrage', 1]],
};

// ---------- Etappe 6: Leseverstehen ----------
const TEXTE = [
  { titel: 'Jugendforum: Was machst du mit deinem Taschengeld?', text: 'Lio: Ich bekomme 15 € im Monat. Fast alles gebe ich für Comics aus, weil ich Comics sammle. · Amira: Ich spare, denn ich möchte im Sommer ein Zelt kaufen. Ich habe schon 60 € gespart. · Noah: Ich bekomme kein Taschengeld. Am Samstag helfe ich in der Bäckerei von meinem Onkel und verdiene 10 €. · Amira: Super, Noah! Mein Tipp für alle: Nehmt einen Snack von zu Hause mit. Das spart viel Geld.',
    rf: [['Lio bekommt 15 € im Monat.', true], ['Lio spart fast alles.', false], ['Amira möchte ein Zelt kaufen.', true], ['Amira hat schon 100 € gespart.', false], ['Noah bekommt kein Taschengeld.', true], ['Noah arbeitet im Supermarkt.', false]],
    info: [['Warum gibt Lio sein Geld für Comics aus?', 'Weil er Comics sammelt.', ['Weil er Hunger hat.', 'Weil Comics billig sind.', 'Weil sein Bruder Comics mag.'], ['Weil er Comics sammelt', 'Er sammelt Comics', 'Comics sammeln']],
      ['Wo hilft Noah am Samstag?', 'In der Bäckerei von seinem Onkel.', ['Im Garten.', 'Im Supermarkt.', 'Im Jugendhaus.'], ['in der Bäckerei', 'in der Bäckerei von seinem Onkel', 'Bäckerei', 'bei seinem Onkel']],
      ['Was ist Amiras Tipp?', 'Einen Snack von zu Hause mitnehmen.', ['Jeden Tag Pommes kaufen.', 'Kein Taschengeld nehmen.', 'Comics sammeln.'], ['einen Snack von zu Hause mitnehmen', 'Snack von zu Hause mitnehmen', 'Nehmt einen Snack von zu Hause mit', 'einen Snack mitnehmen']]] },
  { titel: 'Fundbüro: Wer vermisst etwas?', text: 'Gefunden in dieser Woche: · 1. ein roter Schal mit weißen Streifen (Kantine, Montag) · 2. eine schwarze Kappe mit einem Stern (Turnhalle, Dienstag) · 3. ein grünes Mäppchen mit vielen Stiften (Bibliothek, Mittwoch) · 4. ein Schlüssel mit einem kleinen Bären (Pausenhof, Freitag) · Abholen: in der Pause im Sekretariat. Beschreib deinen Gegenstand genau!',
    rf: [['Der Schal ist rot mit weißen Streifen.', true], ['Die Kappe war in der Kantine.', false], ['Das Mäppchen ist blau.', false], ['Am Schlüssel hängt ein kleiner Bär.', true], ['Man holt die Sachen in der Pause im Sekretariat ab.', true], ['Man muss den Gegenstand nicht beschreiben.', false]],
    info: [['Wo hat man das Mäppchen gefunden?', 'In der Bibliothek.', ['In der Turnhalle.', 'In der Kantine.', 'Auf dem Pausenhof.'], ['in der Bibliothek', 'Bibliothek']],
      ['Wann hat man den Schlüssel gefunden?', 'Am Freitag.', ['Am Montag.', 'Am Dienstag.', 'Am Mittwoch.'], ['am Freitag', 'Freitag']],
      ['Was ist auf der Kappe?', 'Ein Stern.', ['Ein Bär.', 'Ein Name.', 'Streifen.'], ['ein Stern', 'Stern', 'einen Stern']]] },
  { titel: 'Mode in den Neunzigern – Herr Klein erzählt', text: 'In den Neunzigern trugen viele Jugendliche weite Jeans und Kapuzenpullis. Ich kaufte meine Kleider auf dem Flohmarkt, weil sie dort billig waren. Meine Schwester färbte ihre Haare blau. Unsere Eltern fanden das schrecklich! Am Wochenende hörten wir laut Musik und tanzten in der Garage. Heute kommen die weiten Jeans wieder zurück – meine Tochter trägt jetzt meine alte Jacke!',
    rf: [['In den Neunzigern trugen viele Jugendliche weite Jeans.', true], ['Herr Klein kaufte seine Kleider im Kaufhaus.', false], ['Seine Schwester färbte ihre Haare blau.', true], ['Die Eltern fanden die blauen Haare super.', false], ['Am Wochenende tanzten sie in der Garage.', true], ['Heute trägt seine Tochter eine neue Jacke.', false]],
    info: [['Warum kaufte Herr Klein seine Kleider auf dem Flohmarkt?', 'Weil sie dort billig waren.', ['Weil sie dort neu waren.', 'Weil seine Eltern dort arbeiteten.', 'Weil es dort Musik gab.'], ['Weil sie dort billig waren', 'Sie waren dort billig', 'billig', 'weil sie billig waren']],
      ['Welche Farbe hatten die Haare der Schwester?', 'Blau.', ['Rot.', 'Grün.', 'Schwarz.'], ['blau', 'blaue Haare']],
      ['Was trägt die Tochter jetzt?', 'Seine alte Jacke.', ['Eine neue Jeans.', 'Einen Kapuzenpulli.', 'Seine alten Schuhe.'], ['seine alte Jacke', 'die alte Jacke', 'alte Jacke', 'eine alte Jacke', 'die Jacke von ihrem Vater']]] },
  { titel: 'Schwarzes Brett im Jugendhaus', text: 'Verkaufe Fahrrad für Jugendliche, blau, gebr., guter Zustand. NP 250 €, jetzt 90 € VB. Fragt nach Malik im Jugendhaus. · Suche Taschenrechner für die Schule, bis 10 €. Jade, 7P1. · Tausche Puzzle (1000 Teile) gegen Brettspiele. Sara, 7P3. · Sicher kaufen: Trefft euch im Jugendhaus und nehmt eine erwachsene Person mit. Kein Geld im Voraus!',
    rf: [['Das Fahrrad ist blau.', true], ['Das Fahrrad ist neu.', false], ['Über den Preis vom Fahrrad kann man sprechen.', true], ['Jade will einen Taschenrechner verkaufen.', false], ['Sara möchte ein Puzzle tauschen.', true], ['Man soll das Geld im Voraus bezahlen.', false]],
    info: [['Was hat das Fahrrad neu gekostet?', '250 €.', ['90 €.', '160 €.', '10 €.'], ['250 €', '250 Euro', '250']],
      ['Wie viel will Jade höchstens bezahlen?', '10 €.', ['90 €.', '1000 €.', 'Nichts.'], ['10 €', '10 Euro', 'zehn Euro', '10', 'bis 10 €', 'bis 10 Euro']],
      ['Wo soll man sich treffen?', 'Im Jugendhaus.', ['Im Park.', 'Bei Malik zu Hause.', 'Am Bahnhof.'], ['im Jugendhaus', 'Jugendhaus']]] },
  { titel: 'Klassenblog: Unser Samstag – von Jade', text: 'Letzten Samstag sind Lina und ich mit dem Bus nach Ettelbrück gefahren. Wir wollten ein Geschenk für Opa kaufen, denn er wird 70. Zuerst waren wir in einem Teeladen. Der Tee war aber zu teuer. Dann haben wir einen Buchladen gefunden. Die Verkäuferin fragte: „Was liest euer Opa gern?“ Lina antwortete: „Krimis!“ Am Ende haben wir einen Krimi für 12 € gekauft. Danach hatten wir Hunger und haben Waffeln gegessen.',
    rf: [['Jade und Lina sind mit dem Zug gefahren.', false], ['Opa wird 70 Jahre alt.', true], ['Im Teeladen haben sie Tee gekauft.', false], ['Opa liest gern Krimis.', true], ['Der Krimi hat 12 € gekostet.', true], ['Vor dem Einkaufen haben sie Waffeln gegessen.', false]],
    info: [['Warum wollten sie ein Geschenk kaufen?', 'Opa wird 70.', ['Opa ist krank.', 'Lina hat Geburtstag.', 'Es ist Weihnachten.'], ['Opa wird 70', 'weil Opa 70 wird', 'Er wird 70', 'Opa hat Geburtstag', 'Weil Opa Geburtstag hat']],
      ['Warum haben sie keinen Tee gekauft?', 'Er war zu teuer.', ['Er war nicht lecker.', 'Opa trinkt keinen Tee.', 'Der Laden war zu.'], ['Er war zu teuer', 'zu teuer', 'weil er zu teuer war', 'Der Tee war zu teuer']],
      ['Was hat die Verkäuferin gefragt?', '„Was liest euer Opa gern?“', ['„Wie alt ist euer Opa?“', '„Wie viel Geld habt ihr?“', '„Möchtet ihr Tee?“'], ['Was liest euer Opa gern', 'was Opa gern liest', 'Was liest euer Opa gern?']]] },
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
        regeln(['① Lies die <b>Frage</b> oder den Satz.', '② Such im Text das <b>Schlüsselwort</b> (Name, Preis, Tag, Ort).', '③ Lies den Satz im Text <b>genau</b> – und vergleiche.']) +
        kasten(TEXTE[0]) + soTest('Lies den Text. Richtig oder falsch?', '', '„Lio spart fast alles.“', '<b>falsch</b> – im Text steht: Fast alles <b>gebe</b> ich für Comics <b>aus</b>.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Richtig oder falsch: Preise und Gründe', kurz: 'Achte auf <b>Zahlen, Preise, Tage</b>, auf <b>kaufen / verkaufen / tauschen</b> und auf <b>nicht / kein</b>.',
      html: () => lead('Falsche Sätze sehen fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders:') +
        regeln(['Text: „<b>Suche</b> Taschenrechner“ – Satz: „Jade will einen Taschenrechner <b>verkaufen</b>“ → falsch', 'Text: „NP 250 €, jetzt 90 € VB“ – Satz: „Das Fahrrad ist neu“ → falsch (gebr. = gebraucht)', 'Text: „<b>Kein</b> Geld im Voraus!“ – Satz: „Man soll das Geld im Voraus bezahlen“ → falsch']) +
        trick('Ein Satz ist nur <b>richtig</b>, wenn <b>alles</b> stimmt.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Warum?</b> → Grund (weil …) · <b>Wie viel?</b> → Preis · <b>Wo?</b> → Ort · <b>Wann?</b> → Zeit. Antworte kurz.',
      html: () => lead('Das Fragewort sagt dir, was du im Text suchst. Eine kurze Antwort reicht:') +
        regeln(['Warum gibt Lio sein Geld für Comics aus? – <b>Weil er Comics sammelt.</b>', 'Was hat das Fahrrad neu gekostet? – <b>250 €.</b>', 'Wo soll man sich treffen? – <b>Im Jugendhaus.</b>']) +
        achtung('Bei <b>Warum?</b> kannst du mit <b>weil</b> antworten – dann steht das Verb am Ende: Weil er Comics <b>sammelt</b>.'),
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

// ---------- Etappe 7: Mein Text – mein Taschengeld (mit Begründungen) ----------
const E7 = {
  id: 'text', t: 'Mein Text: Taschengeld mit Begründung', sy: '✍️', farbe: '#2fd3a0', ex: 'Teil 7', punkte: 8,
  imTest: [['Schreib einen Forumsbeitrag (acht ganze Sätze): Stell dir vor, wie viel Taschengeld du bekommst. Was kaufst du – und warum? Was sparst du? Was kaufst du nicht? Wo kaufst du am liebsten? Was hast du als Kind gemacht? Gib einen Tipp.']],
  regeln: [{ t: 'So schreibst du deinen Forumsbeitrag', kurz: '',
    html: () => lead('Im Test schreibst du, wofür du (ausgedachtes) Taschengeld ausgibst – und begründest es. Hier baust du deinen Text <b>einmal</b> – dann lernst du ihn, bis er sitzt.') +
      textKasten('Beispiel: Sam schreibt im Forum', 'Stell dir vor: Ich bekomme 25 € im Monat. Ich kaufe Snacks, weil ich nach dem Training Hunger habe. Ich gebe auch Geld für das Kino aus, denn ich gehe gern mit Freunden ins Kino. Ich spare 10 €, weil ich neue Kopfhörer kaufen will. Ich kaufe keine Markenkleidung, weil sie zu teuer ist. Auf dem Flohmarkt ist es billiger als im Kaufhaus. Als Kind kaufte ich immer Bonbons. Mein Tipp: Schreib deine Ausgaben eine Woche lang auf!') +
      regeln(['<b>weil</b>: das Verb steht am Ende – …, weil ich Hunger <b>habe</b>.', '<b>denn</b>: das Verb bleibt auf Position 2 – …, denn ich <b>gehe</b> gern ins Kino.', 'Vergleichen: billig<b>er als</b> …', 'Früher: Als Kind kauf<b>te</b> ich … / <b>hatte</b> ich …', 'Dein Tipp ist ein Imperativ: Schreib …! Nimm …!']) +
      achtung('Über dein echtes Geld musst du nicht schreiben. Stell dir einfach einen Betrag vor.') }],
  schreiben: {
    consigne: ['Schreib einen Forumsbeitrag über (ausgedachtes) Taschengeld. Schreib einen ganzen Satz.'],
    merken: ['Stell dir vor: Ich bekomme … € im Monat.', 'Ich kaufe …, weil ich … habe / will. · Ich gebe auch Geld für … aus, denn ich …', 'Ich spare …, weil … · Ich kaufe keine …, weil sie zu teuer sind.', 'Auf dem Flohmarkt ist es billiger als … · Als Kind kaufte ich … · Mein Tipp: …!'],
    felder: [
      { id: 'betrag', frage: 'Wie viel Taschengeld bekommst du? Stell dir einen Betrag vor.', vor: 'Stell dir vor: Ich bekomme', beispiele: ['25 € im Monat', '20 € im Monat', '5 € in der Woche'], muss: 'bekomme|€|euro' },
      { id: 'weil', frage: 'Was kaufst du? Begründe mit „weil“.', vor: 'Ich kaufe', beispiele: ['Snacks, weil ich nach dem Training Hunger habe', 'Comics, weil ich gern lese', 'eine Trinkflasche, weil ich Wasser von zu Hause mitnehmen will'], muss: '\\bweil\\b' },
      { id: 'denn', frage: 'Wofür gibst du noch Geld aus? Begründe mit „denn“.', vor: 'Ich gebe auch Geld für', beispiele: ['das Kino aus, denn ich gehe gern mit Freunden ins Kino', 'Geschenke aus, denn meine Schwester hat bald Geburtstag'], muss: '\\bdenn\\b' },
      { id: 'sparen', frage: 'Was sparst du – und warum?', vor: 'Ich spare', beispiele: ['10 €, weil ich neue Kopfhörer kaufen will', 'jeden Monat 5 €, denn ich möchte ein Fahrrad'], muss: 'spar' },
      { id: 'nicht', frage: 'Was kaufst du nicht? Warum nicht?', vor: 'Ich kaufe keine', beispiele: ['Markenkleidung, weil sie zu teuer ist', 'Energydrinks, denn sie sind nicht gesund'], muss: '\\b(kein|keine|keinen|nicht)\\b' },
      { id: 'vergleich', frage: 'Wo kaufst du am liebsten? Vergleiche.', vor: 'Auf dem Flohmarkt', beispiele: ['ist es billiger als im Kaufhaus', 'sind die Sachen billiger als im Laden', 'finde ich die schönsten Sachen'], muss: '\\b(als|wie|am)\\b|billig|teur|best|schönst' },
      { id: 'frueher', frage: 'Was hast du als Kind mit deinem Geld gemacht? (Präteritum)', vor: 'Als Kind', beispiele: ['kaufte ich immer Bonbons', 'sparte ich mein Geld in einem Sparschwein', 'hatte ich noch kein Taschengeld'], muss: 'te\\b|ten\\b|hatte|\\bwar\\b' },
      { id: 'tipp', frage: 'Gib einen Spar-Tipp (Imperativ).', vor: 'Mein Tipp:', nach: '!', beispiele: ['Schreib deine Ausgaben eine Woche lang auf', 'Nimm Wasser von zu Hause mit', 'Mach vorher eine Einkaufsliste'], muss: 'tipp|schreib|nimm|mach|kauf|spar|vergleich' },
    ],
  },
};

export default {
  code: 'TEST-DE4', fach: 'de', nr: 4, titel: 'Kaufen, Mode und Taschengeld', thema: 'Taschengeld, Begründungen mit weil und denn, mein/dein/sein/ihr, Preise und Automaten, Mode früher (Präteritum), Berichte und direkte Rede', a1: '#7a4fd0', a2: '#b48cff', sprache: 'de',
  etappen: [E1, E2, E3, E4, E5, E6, E7],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Sonnenbrille „Schnäppchen“', { art: 'brille', sy: '😎', wert: 'sonne', farbe: '#7a4fd0' }],
};
