// KOMPASS #04 „Gedanken“ – Fassung 6 (8.12.2026, nach dem Feedback zu #01): Schülerheft, kleines Lehrerheft und Material (jede Vorlage auf eigener Seite, M1 …), je DE/FR/EN.
//   Neu in Fassung 6: rosa Elefant ehrlich (Verbot gegen Weiterziehen-Lassen, Brücke zu eigenen Gedanken), Gedanken-Zug mit Alltags-Trick,
//   Fallen-Schnapp (klappt zu dritt, gegen den eigenen Rekord) statt „mit einer anderen Gruppe vergleichen“, Ausweg-Fragen zu jeder Denkfalle,
//   Szene mit vier Darstellungsarten und fünf Gedanken statt „drei Freiwillige, die Klasse rät“, eigene Gedanken-Kette, Zitrone mit Brücke zum Körper,
//   Urteil selbst formulieren statt offensichtlicher Antwort, Brillen-Runde zum Aufsetzen, Fakt-oder-Gedanke mit kniffligen Sätzen und Fakten-Übersetzer,
//   Gedanken-Check mit Vorher-nachher, Kritiker/Schönredner/Trainer (nicht offensichtlich), Beobachter-Liste statt „Was war gut?“,
//   Wandsitz-Experiment (Runde 2 am Ende der Stunde) statt Einbeinstand, Trainer-Karte zum Mitnehmen.
// Vier Kapitel à Doppelstunde: 1 Was denke ich? · 2 Gedanke, Gefühl, Handlung · 3 Gedanken prüfen · 4 Mein innerer Trainer
//   node tools/kompass/gedanken.mjs [<zielordner>]        (Standard: offline/kompass; Sprachen siehe ausgeben() in basis.mjs)
import { join } from 'node:path';
import { HIER, esc, fall, matrix, satzzeile, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ideen, schritte, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, kasten, rahmen, HEFT_CSS, ausgeben, karte, leerkarte,
  mat, MPILL_CSS, MATERIAL_CSS, mseite, mraster, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox, mcode } from './basis.mjs';
import { ZWICK_MATERIAL, ZWICK_CSS, zwickSeite, zwickBlaetter, zwickLehrer } from './zwickmuehlen.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-gedanken.json');
const KAP = kapitel({
  1: ['Was denke ich?', 'Gedanken bemerken'],
  2: ['Gedanke, Gefühl, Handlung', 'Wie Gedanken wirken'],
  3: ['Gedanken prüfen', 'Fakten statt Fallen'],
  4: ['Mein innerer Trainer', 'Freundlich mit mir reden'],
});
const { seite, opener, deckel, zuruecksetzen, seitenNr } = rahmen({ nr: '04', thema: 'Gedanken', KAP, peep });

// Seitenzahlen im Heft: merk('x') auf einer Seite, S('x') liefert sie (zwei Durchläufe)
let MARKEN = {}, NEU = {};
const merk = (k) => { NEU[k] = seitenNr() + 1; return ''; };
const S = (k) => MARKEN[k] ?? '?';

// Material: Reihenfolge = Reihenfolge im Kurs
const MATERIAL = [
  ['fallen', 'Denkfallen-Karten', '1.4', 'fallen', 1, 'ein Satz pro Gruppe · ausschneiden'],
  ['gedanken', 'Gedanken-Karten', '1.4', 'fallen', 1, 'ein Satz pro Gruppe · ausschneiden'],
  ['szene', 'Geheime Gedanken für die Szene', '2.1', 'szene', 2, 'ein Satz pro Gruppe · ausschneiden'],
  ['situationen', 'Situationskarten Gedanken-Kette', '2.2', 'kette', 2, 'ein Satz pro Gruppe · ausschneiden'],
  ['boden', 'Bodenblätter A, B, C', '2.2', 'kette', 2, 'drei Blätter pro Gruppe · auf den Boden legen'],
  ['gericht', 'Fall- und Rollenkarten Gericht', '3.1', 'gericht', 3, 'ein Satz pro Gruppe · ausschneiden'],
  ['brillen', 'Gedanken-Brillen zum Aufsetzen', '3.2', 'brillen', 3, 'eine Seite pro Gruppe · auf Karton · ausschneiden'],
  ['schilder', 'Schilder „Fakt“ und „Gedanke“', '3.3', 'fakt', 3, 'an zwei Seiten des Raums hängen'],
  ['check', 'Taschenkarten Gedanken-Check', '3.4', 'check', 3, 'eine Karte pro Person · ausschneiden'],
  ['kritiker', 'Kritiker-Karten und Situationen', '4.3', 'stuehle', 4, 'ein Satz pro Gruppe · ausschneiden'],
  ['trainer', 'Trainer-Karten', '4.4', 'trainer', 4, 'eine Karte pro Person · ausschneiden'],
  ZWICK_MATERIAL,
];
const M = Object.fromEntries(MATERIAL.map(([k], i) => [k, 'M' + (i + 1)]));
const MI = Object.fromEntries(MATERIAL.map((x, i) => [x[0], { code: 'M' + (i + 1), titel: x[1], ueb: x[2], marke: x[3], kap: x[4], info: x[5] }]));
const minfo = (k) => `Übung ${MI[k].ueb} · Heft S. ${S(MI[k].marke)} · ${MI[k].info}`;

// ---------------------------------------------------------------- Inhalte
const ZEITEN = [['⏪', 'Vergangenheit'], ['▶️', 'Jetzt'], ['⏩', 'Zukunft']];
const WEGDRUECKEN = [['📝', 'Sorgen vor einem Test'], ['💥', 'ein Streit'], ['🙈', 'etwas Peinliches'], ['😤', 'Ärger über jemanden'], ['💭', 'Sorgen um jemanden'], ['🛏️', 'Gedanken vor dem Einschlafen']];
const WAGEN = [['😟', 'Sorge'], ['📋', 'Plan'], ['🕰️', 'Erinnerung'], ['😋', 'Hunger'], ['🎮', 'Spiel'], ['💬', 'Gespräch'], ['🥱', 'langweilig'], ['❤️', 'jemand, den ich mag']];
// Denkfallen: Zeichen, Name, so klingt es, Ausweg-Frage
const DENKFALLEN = [
  ['⚫', 'Schwarz-Weiß', 'Alles oder nichts.', 'Gibt es etwas dazwischen?'],
  ['🔮', 'Wahrsagen', 'Ich weiß schon, dass es schiefgeht.', 'Weiß ich das wirklich schon?'],
  ['🧠', 'Gedankenlesen', 'Ich weiß, was die anderen denken.', 'Kann ich fragen, statt zu raten?'],
  ['🌋', 'Katastrophe', 'Aus einer Mücke wird ein Elefant.', 'Wie schlimm ist es in einer Woche noch?'],
  ['♾️', 'Immer und nie', 'Das ist immer so. Das klappt nie.', 'Stimmt das wirklich immer?'],
  ['👎', 'Schlechtmachen', 'Ich bin dumm. Ich bin ein Versager.', 'Würde ich das zu einem Freund sagen?'],
];
// Fallen-Schnapp (Karten M2) mit Lösung
const GEDANKEN_KARTEN = [
  ['Alle lachen bestimmt über mich.', 'Gedankenlesen'], ['Ich habe eine schlechte Note. Jetzt schaffe ich nie einen Abschluss.', 'Katastrophe'], ['Ich verliere immer.', 'Immer und nie'],
  ['Der Test wird sicher schlecht.', 'Wahrsagen'], ['Ich bin so dumm.', 'Schlechtmachen'], ['Wenn ich nicht Erster werde, bin ich schlecht.', 'Schwarz-Weiß'],
  ['Sie hat nicht zurückgeschrieben. Sie ist sauer auf mich.', 'Gedankenlesen'], ['Niemand mag mich.', 'Immer und nie'], ['Wenn ich das nicht schaffe, ist alles aus.', 'Katastrophe'],
  ['Die anderen finden mich bestimmt langweilig.', 'Gedankenlesen'], ['Das klappt sowieso nicht.', 'Wahrsagen'], ['Ein Fehler, und der ganze Aufsatz ist schlecht.', 'Schwarz-Weiß'],
];
// Neue Sätze im Heft (Übertragen), mit Lösung (Hauptfalle, zweite mögliche)
const FALLEN_HEFT = [
  ['Wenn ich beim Vortrag stottere, lachen mich alle aus.', 'Wahrsagen', 'Gedankenlesen'],
  ['Er hat mich komisch angeschaut. Er findet mich bestimmt peinlich.', 'Gedankenlesen', ''],
  ['Ich habe den Bus verpasst. Der ganze Tag ist kaputt.', 'Katastrophe', 'Schwarz-Weiß'],
  ['Entweder ich bin perfekt, oder ich bin ein Versager.', 'Schwarz-Weiß', 'Schlechtmachen'],
  ['Mir glaubt nie jemand.', 'Immer und nie', ''],
  ['Ich habe eine Frage falsch beantwortet. Ich bin ein Idiot.', 'Schlechtmachen', ''],
  ['Beim Probetraining nehmen die mich sicher nicht.', 'Wahrsagen', ''],
  ['Die Lehrerin hat geseufzt. Sie hält mich für hoffnungslos.', 'Gedankenlesen', 'Katastrophe'],
];

// Kapitel 2
const SZENE = [['Die mag mich nicht.', 'traurig'], ['Die hat mich nicht gesehen.', 'ruhig'], ['Vielleicht hat sie gerade Sorgen.', 'besorgt'], ['Die hält sich für was Besseres.', 'wütend'], ['Habe ich etwas falsch gemacht?', 'unsicher']];
const SZ_GEFUEHLE = ['traurig', 'ruhig', 'besorgt', 'wütend', 'unsicher'];
const SZ_HANDLUNG = ['ziehe mich zurück', 'grüße morgen wieder', 'frage, ob alles okay ist', 'rede schlecht über sie'];
const ZEIG_ARTEN = [['🗿', 'Standbild', 'Friere ein wie auf einem Foto.'], ['🚶', 'Szene ohne Worte', 'Geh den Gang entlang. Was tust du danach?'], ['💬', 'Ein Satz danach', 'Was sagst du danach zu einem Freund?'], ['🌦️', 'Wetter-Bild', 'Zeichne in 20 Sekunden das Wetter in dir.']];
const KETTE = [
  { s: 'Dein Freund sagt das Treffen kurzfristig ab.', g: [['„Er hat keine Lust auf mich.“', '#d4446c'], ['„Vielleicht ist etwas dazwischengekommen.“', '#0e8a73']] },
  { s: 'Die Lehrerin bittet dich, nach der Stunde zu bleiben.', g: [['„Jetzt bekomme ich Ärger.“', '#d4446c'], ['„Mal sehen, was sie will.“', '#0e8a73']] },
];
const KETTE_KARTEN = ['Dein Freund sagt das Treffen kurzfristig ab.', 'Die Lehrerin bittet dich, nach der Stunde zu bleiben.', 'In der Gruppe lachen alle, als du reinkommst.', 'Du bekommst eine schlechte Note zurück.',
  'Jemand schaut dich im Bus lange an.', 'Du sollst morgen beim Training vorspielen.', 'Deine Mutter sagt: „Wir müssen nachher reden.“', 'Im Klassenchat antwortet niemand auf deine Nachricht.'];
const KOERPER_G = ['„Morgen ist die Prüfung.“', '„Alle schauen mich an.“', '„Gleich gibt es Pizza.“', '„Da krabbelt eine Spinne!“', '„Morgen sind Ferien.“'];
const KOERPER_K = ['Wasser im Mund', 'Bauchweh', 'Kribbeln und Lächeln', 'rote Wangen', 'Herzklopfen'];
const ATEM_WANN = [['🛏️', 'vor dem Einschlafen'], ['📝', 'vor einem Test'], ['😠', 'wenn ich wütend bin'], ['⏳', 'wenn ich warten muss'], ['📚', 'wenn ich mich nicht konzentrieren kann'], ['💥', 'nach einem Streit']];

// Kapitel 3
const BEWEISE = [
  ['Im letzten Test habe ich viele Fehler gemacht.', 'dafür'], ['Bruchrechnen habe ich nach dem Üben verstanden.', 'dagegen'], ['Ich fühle mich dumm, wenn ich etwas nicht sofort verstehe.', 'Gefühl'], ['Beim Einkaufen rechne ich schnell aus, was alles kostet.', 'dagegen'],
  ['Die anderen sind oft schneller fertig.', 'dafür'], ['Mein Lehrer hat gesagt, dass ich mich verbessert habe.', 'dagegen'], ['Für den letzten Test habe ich fast nichts gelernt.', 'dagegen'], ['Mathe macht mir keinen Spaß.', 'Gefühl'],
];
const FAELLE = ['Alle in der Klasse finden mich komisch.', 'Wenn ich mich melde, lachen alle.', 'Ich kann gar nichts.', 'Mein Freund will nichts mehr mit mir zu tun haben.', 'Ich finde nie einen Praktikumsplatz.', 'Beim Sport bin ich der Schlechteste.'];
const ROLLEN = [['👉', 'Anklage', 'sammelt Beweise, dass der Gedanke stimmt', '#fbe3ea', '#b23157'], ['🛡️', 'Verteidigung', 'sammelt Beweise, dass er nicht stimmt', '#dcf2ec', '#0b6b59'], ['⚖️', 'Richter', 'hört beide an und spricht ein faires Urteil', '#eceafc', '#3d33a8'], ['🔎', 'Zeuge', 'bei vier oder fünf: bringt einen neuen Beweis', '#f3f5f8', '#5b6474']];
const BRILLEN = [['#1b2233', '🕶️', 'Schwarze Brille', 'sieht nur das Schlechte'], ['#e86aa0', '🌸', 'Rosa Brille', 'redet alles schön'], ['#2f7fbf', '🔍', 'Detektiv-Brille', 'schaut auf die Fakten und den nächsten Schritt']];
// Situation, schwarzer Gedanke, rosa Gedanke, Beispiel für den Detektiv (nur Lehrerheft)
const BRILLEN_SIT = [
  ['⚽', 'Du schießt beim Fußball ein Eigentor.', 'Ich bin der schlechteste Spieler der Welt.', 'Egal, ich bin trotzdem der Beste!', 'Ein Fehler. Vorher habe ich zwei gute Pässe gespielt.'],
  ['📱', 'Deine Freundin antwortet seit Stunden nicht.', 'Sie ist sauer und will nichts mehr von mir.', 'Sie plant bestimmt eine Überraschung für mich!', 'Ich weiß es nicht. Vielleicht hat sie keinen Akku. Ich frage morgen.'],
  ['📝', 'Du hast eine schlechte Note in Deutsch.', 'Ich bin zu dumm für alles.', 'Der Lehrer hat sich bestimmt verrechnet.', 'Ich habe zu wenig geübt. Ich frage, was ich besser machen kann.'],
  ['🎉', 'Du bist auf einer Party und kennst kaum jemanden.', 'Da redet bestimmt niemand mit mir.', 'Alle werden mich sofort lieben.', 'Ich kenne zwei Leute. Mit denen fange ich an.'],
];
const FAKT_GEDANKE = [['Ich habe 28 von 60 Punkten in Mathe.', 'F'], ['Ich bin schlecht in Mathe.', 'G'], ['Lena hat mich heute nicht gegrüßt.', 'F'], ['Lena mag mich nicht.', 'G'], ['Er hat mich böse angeschaut.', 'G', '„böse“ ist eine Deutung'], ['Alle haben gelacht.', 'G', '„alle“? Fakt wäre: Drei haben gelacht.'],
  ['Sie hat „Hau ab“ zu mir gesagt.', 'F'], ['Ich habe zu spät angefangen zu lernen.', 'F'], ['Heute ist ein schrecklicher Tag.', 'G'], ['Der Film dauert zwei Stunden.', 'F'], ['Der Film ist langweilig.', 'G'], ['Ich schaffe das nie.', 'G']];
const UEBERSETZER = [['Alle haben gelacht.', 'Zwei Leute haben gelacht.'], ['Er hasst mich.', ''], ['Ich bin total unsportlich.', ''], ['Der Tag ist komplett kaputt.', ''], ['Die Lehrerin ist immer gemein zu mir.', '']];
const CHECK_FRAGEN = [['🔍', 'Stimmt das wirklich? Was sind die Fakten?'], ['🤝', 'Was würde ich einem Freund in dieser Lage sagen?'], ['💡', 'Hilft mir dieser Gedanke weiter?']];

// Kapitel 4
const STIMMEN = [['😠', 'Kritiker', 'macht dich klein', '#b23157', '#fbe3ea'], ['🍭', 'Schönredner', 'redet alles schön, hilft aber nicht weiter', '#a35f00', '#fdf0d8'], ['💪', 'Trainer', 'ehrlich, freundlich, mit einem nächsten Schritt', '#0b6b59', '#dcf2ec']];
const KST_SAETZE = [['Das schaffst du eh nicht.', 'K'], ['Egal, Mathe braucht sowieso keiner.', 'S'], ['Das war nicht gut. Frag morgen nach, wie es geht.', 'T'], ['Alle anderen sind besser als du.', 'K'],
  ['Du bist der Beste. Die anderen hatten nur Glück.', 'S'], ['Ein Fehler, kein Weltuntergang. Was übst du als Nächstes?', 'T'], ['Wie peinlich, alle haben es gesehen.', 'K'], ['Lern einfach nicht, dann ärgerst du dich auch nicht.', 'S'],
  ['Du hast schon Schwierigeres geschafft. Fang mit Aufgabe 1 an.', 'T'], ['Du machst immer alles falsch.', 'K'], ['Der Lehrer ist schuld, nicht du.', 'S'], ['Atme durch und probier es noch einmal.', 'T']];
const WAND_GEDANKEN = [['😩', 'Ich kann nicht mehr.'], ['👀', 'Die anderen halten länger.'], ['⏱️', 'Gleich ist es vorbei.'], ['🔟', 'Noch zehn Sekunden.'], ['🦵', 'Aua, meine Beine!'], ['☁️', 'Ich dachte an etwas anderes.']];
const KRITIKER_KARTEN = ['Das schaffst du eh nicht.', 'Alle anderen sind besser als du.', 'Wie peinlich, alle haben es gesehen.', 'Du machst immer alles falsch.', 'Versuch es gar nicht erst.', 'Du bist so dumm.'];
const STUHL_SIT = ['Ich habe die Hausaufgaben vergessen.', 'Mein Vortrag war nicht gut.', 'Ich habe im Spiel einen Fehler gemacht.', 'Ich habe mich gestritten.', 'Ich habe eine schlechte Note.', 'Ich habe mich nicht getraut zu fragen.'];
const BEOBACHTER = ['sagt ehrlich, was schiefging', 'ist freundlich, ohne Beleidigung', 'nennt einen nächsten Schritt', 'redet mit „du“ oder mit dem Namen'];
const ELFMETER = ['„Du Versager!“', '„Kann passieren.“', '„Jetzt hassen dich alle.“', '„Nächstes Mal schießt du in die andere Ecke.“', '„Du hättest gar nicht schießen sollen.“', '„Du warst mutig, dass du geschossen hast.“'];
const TRAINER_SAETZE = ['Du schaffst das.', 'Schritt für Schritt.', 'Fehler gehören dazu.', 'Atme durch. Weiter geht’s.', 'Du hast schon Schwierigeres geschafft.', 'Noch zehn Sekunden. Halt durch.'];
const TRAINER_WANN = [['📝', 'vor einem Test'], ['⚽', 'beim Sport'], ['📚', 'bei den Hausaufgaben'], ['❌', 'nach einem Fehler'], ['🎤', 'vor einem Vortrag'], ['🆕', 'wenn ich etwas Neues lerne']];

// Vorlesetexte (Lehrerheft)
const ZUG_TEXT = ['Setz dich bequem hin. Schließ die Augen oder schau auf einen Punkt auf dem Tisch. Atme ein paarmal ruhig aus …',
  'Stell dir vor, du stehst auf einem Bahnsteig. Vor dir fährt ganz langsam ein langer Zug vorbei. Wagen für Wagen …',
  'Jedes Mal, wenn ein Gedanke kommt, setzt du ihn auf einen Wagen. Du gibst ihm ein kurzes Wort: „Sorge“, „Plan“, „Hunger“ …',
  'Dann lässt du den Wagen weiterfahren. Du musst nicht einsteigen. Du schaust nur zu …',
  'Vielleicht merkst du, dass du doch eingestiegen bist und mitfährst. Das ist ganz normal. Steig einfach wieder aus und stell dich zurück auf den Bahnsteig …',
  'Noch ein paar Wagen. Ein Gedanke, ein Wagen, ein Wort … und weiter …',
  'Der Zug fährt weiter, und du bleibst ruhig auf dem Bahnsteig stehen. Atme noch einmal tief aus. Öffne langsam die Augen.'];
// Zielscheibe fürs Pendel (Fassung 7: ersetzt das Zitronen-Experiment, das schon in #02 vorkommt)
const pendelSvg = () => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#eef8f5" stroke="#0e8a73" stroke-width="1"/><circle cx="50" cy="50" r="30" fill="none" stroke="#0e8a73" stroke-width=".9" stroke-dasharray="3 2"/><path d="M50 8V92M8 50H92" stroke="#0e8a73" stroke-width=".9"/><path d="M50 4l-3 6h6zM50 96l-3-6h6zM4 50l6-3v6zM96 50l-6-3v6z" fill="#0e8a73"/><circle cx="50" cy="50" r="3.4" fill="#d4446c"/></svg>`;

// ---------------------------------------------------------------- Stil nur für dieses Heft
const GED_CSS = `
.zaehl2 { display: grid; grid-template-columns: 1fr 1.6fr; gap: 3mm; flex: none; }
.zaehl2 > div { border: 0.5mm solid var(--km); border-radius: 3.5mm; padding: 2.5mm 3mm; display: flex; flex-direction: column; gap: 1.2mm; min-height: 74mm; }
.zaehl2 b { font: 700 11pt 'Bricolage'; color: var(--k); }
.zaehl2 .klein { font-size: 9pt; }
.spalten3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; flex: 1; }
.spalten3 > span { border: 0.4mm dashed var(--km); border-radius: 2.5mm; display: flex; flex-direction: column; align-items: center; padding: 1.2mm; font: 700 9pt 'Bricolage'; color: var(--k); gap: .5mm; min-height: 26mm; }
.spalten3 .e { font-family: 'Noto Color Emoji'; font-size: 12pt; }
.vn { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.vn > div { border-radius: 3.5mm; padding: 3mm 4mm; display: grid; gap: 1.5mm; align-content: start; }
.vn .rn { font: 700 8.5pt 'Bricolage'; text-transform: uppercase; letter-spacing: .1em; opacity: .85; }
.vn h4 { margin: 0; font: 700 12.5pt/1.2 'Bricolage'; }
.vn .reihe { display: flex; justify-content: space-between; align-items: center; font-size: 10pt; font-weight: 700; }
.vn .reihe i { width: 18mm; height: 10mm; border: 0.5mm solid currentColor; border-radius: 2mm; background: #fff; }
.vn .gs { font-family: 'Noto Color Emoji'; font-size: 14pt; letter-spacing: 2.5mm; }
.zug { height: 46mm; flex: none; display: flex; justify-content: center; }
.zug svg { width: 100%; height: 100%; }
.trick { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.trick > div { border-radius: 3.5mm; padding: 2.5mm 3.5mm; font-size: 10.5pt; display: grid; gap: 1mm; align-content: start; }
.trick .lab { font: 700 8.5pt 'Bricolage'; text-transform: uppercase; letter-spacing: .06em; }
.trick .z { font: 700 12pt/1.25 'Bricolage'; }
.fallen { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; flex: none; }
.fallen > div { border-radius: 3mm; padding: 2mm 2.5mm; display: grid; grid-template-columns: auto 1fr; gap: 0 2.5mm; align-items: center; background: var(--kz); }
.fallen .e { font-family: 'Noto Color Emoji'; font-size: 20pt; grid-row: span 2; } .fallen b { font: 700 11pt 'Bricolage'; color: var(--k); } .fallen span:last-child { font-size: 9pt; }
.fallen-liste { display: grid; gap: 0; flex: none; }
.fallen-liste > div { display: grid; grid-template-columns: 6mm 1fr auto; gap: 3mm; align-items: center; border-bottom: 0.3mm solid var(--linie); padding: 1.5mm 0; font-size: 10.3pt; font-weight: 700; }
.fallen-liste .n { font: 700 9.5pt 'Bricolage'; color: var(--k); }
.fallen-liste .icons { display: flex; gap: 1.2mm; font-family: 'Noto Color Emoji'; font-size: 11.5pt; }
.fallen-liste .icons span { width: 7.4mm; height: 7.4mm; border: 0.35mm solid var(--km); border-radius: 50%; display: grid; place-items: center; }
.ausweg { display: grid; grid-template-columns: 1fr 1fr; gap: 1.6mm 4mm; flex: none; }
.ausweg > div { display: grid; grid-template-columns: 5mm 8mm 1fr; gap: 0 2mm; align-items: center; border: 0.35mm solid var(--km); border-radius: 3mm; padding: 1.6mm 2.5mm; }
.ausweg i { width: 4.8mm; height: 4.8mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; grid-row: span 2; }
.ausweg .e { font-family: 'Noto Color Emoji'; font-size: 14pt; grid-row: span 2; }
.ausweg b { font: 700 10pt 'Bricolage'; color: var(--k); } .ausweg span:last-child { font-size: 9.6pt; font-style: italic; }
.fall-bsp { display: grid; grid-template-columns: 1.2fr 7mm 1fr 7mm 1.2fr; gap: 1.5mm; align-items: stretch; flex: none; }
.fall-bsp .lab { grid-column: 1 / -1; font: 700 9pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .06em; }
.fall-bsp .st { border-radius: 3mm; padding: 2.2mm 3mm; font-size: 10.5pt; font-weight: 700; display: grid; gap: .6mm; align-content: center; min-height: 20mm; }
.fall-bsp .st b { font: 700 8pt 'Bricolage'; text-transform: uppercase; letter-spacing: .06em; color: var(--leise); }
.fall-bsp .pf { align-self: center; text-align: center; font-size: 15pt; color: var(--k); }
.punkte { display: flex; align-items: center; gap: 6mm; flex-wrap: wrap; background: var(--kz); border-radius: 3.5mm; padding: 2.5mm 4mm; flex: none; }
/* Kapitel 2 */
.arten { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm; }
.arten > div { background: #fff; border: 0.4mm solid var(--km); border-radius: 3mm; padding: 1.8mm 2.2mm; display: grid; gap: .5mm; align-content: start; }
.arten b { font: 700 10pt 'Bricolage'; color: var(--k); display: flex; gap: 1.2mm; align-items: center; } .arten b .e { font-family: 'Noto Color Emoji'; font-size: 12pt; }
.arten p { font-size: 8.6pt; line-height: 1.25; }
.szene { display: grid; gap: 1.6mm; flex: none; }
.szene > div { display: grid; grid-template-columns: 1fr; gap: 1mm; border: 0.4mm solid var(--km); border-radius: 3mm; padding: 1.8mm 3mm; }
.szene .gedanke { font-weight: 700; font-size: 11pt; color: var(--k); }
.szene .wahl { display: flex; flex-wrap: wrap; gap: 1mm 1.5mm; font-size: 9.2pt; align-items: center; }
.szene .wahl span { border: 0.35mm solid var(--km); border-radius: 99px; padding: .1mm 2.2mm; }
.szene .wahl b { color: var(--k); font-size: 9pt; margin-right: 1mm; min-width: 12mm; }
.kette { display: grid; grid-template-columns: 1fr 7mm 1.25fr 7mm 1fr; gap: 1.5mm; align-items: stretch; flex: none; }
.kette .glied { border-radius: 3.5mm; padding: 2.2mm 3mm; font-size: 10pt; display: grid; gap: .8mm; min-height: 30mm; align-content: center; }
.kette .glied b { font: 700 8.5pt 'Bricolage'; text-transform: uppercase; letter-spacing: .06em; }
.kette .pf { align-self: center; text-align: center; font-size: 15pt; color: var(--k); }
.kette .gs { display: grid; gap: 1mm; font-size: 9.5pt; }
.kette .gs span { display: flex; gap: 1.5mm; align-items: center; } .kette .gs i { width: 4.5mm; height: 4.5mm; border: 0.45mm solid var(--k); border-radius: 50%; flex: none; }
.kette .l { border-bottom: 0.35mm solid var(--linie); height: 9mm; }
.kette.eigen .glied { align-content: start; min-height: 58mm; }
.kette.eigen .l { height: 11mm; }
.pendel { display: grid; grid-template-columns: 54mm 1fr; gap: 5mm; align-items: center; flex: none; } .pendel svg { width: 54mm; height: 54mm; } .pendel > div { display: grid; gap: 3mm; }
.pendel-t { display: grid; grid-template-columns: 1fr repeat(3, 17mm); gap: 1.6mm 1mm; align-items: center; font-size: 10pt; font-weight: 700; } .pendel-t .k { font-size: 8pt; color: var(--k); text-align: center; } .pendel-t > i { width: 5mm; height: 5mm; border: .45mm solid var(--k); border-radius: 1.3mm; justify-self: center; } .pendel-t .e { font-family: 'Noto Color Emoji'; }
.verbinden.gk .stopp .vb { background: var(--kz); color: var(--k); }
.verbinden.gk .weiter .vb { background: #fdf0d8; color: #8a4f00; }
.verbinden.gk .vb { min-height: 10mm; padding: 1.6mm 3mm; }
.atem { display: grid; grid-template-columns: repeat(10, 1fr); gap: 1.6mm; flex: none; }
.atem span { aspect-ratio: 1; border-radius: 50%; border: 0.5mm solid var(--k); display: grid; place-items: center; font: 700 11pt 'Bricolage'; color: var(--k); background: var(--kz); }
.atem span:last-child { background: var(--k); color: #fff; }
/* Kapitel 3 */
.rollen4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm; flex: none; }
.rollen4 > div { border-radius: 3.5mm; padding: 2mm; display: grid; justify-items: center; text-align: center; gap: .4mm; align-content: start; }
.rollen4 .e { font-family: 'Noto Color Emoji'; font-size: 16pt; } .rollen4 b { font: 700 10.5pt 'Bricolage'; } .rollen4 span:last-child { font-size: 8.4pt; line-height: 1.2; }
table.beweise { width: 100%; border-collapse: collapse; flex: none; }
table.beweise th { font: 700 8pt 'Bricolage'; text-transform: uppercase; letter-spacing: .04em; padding: 0 1mm 1mm; text-align: center; line-height: 1.15; }
table.beweise td { border-top: 0.3mm solid var(--linie); padding: 1.4mm 1.5mm; font-size: 10.2pt; }
table.beweise td.c { width: 21mm; text-align: center; } table.beweise td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid currentColor; border-radius: 1.2mm; }
.urteil { border: 0.6mm solid #3d33a8; border-radius: 3.5mm; padding: 2.4mm 4mm; display: grid; gap: .6mm; flex: none; }
.urteil h3 { font-size: 12pt; color: #3d33a8; display: flex; gap: 2mm; align-items: center; }
.urteil .satz { font-size: 10.5pt; } .urteil .satz .l { height: 8.6mm; }
.brillen { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.brillen > div { border-radius: 3.5mm; padding: 2.2mm 2.5mm; display: grid; grid-template-columns: auto 1fr; gap: 0 2.5mm; align-items: center; border: 0.6mm solid; }
.brillen .e { font-family: 'Noto Color Emoji'; font-size: 19pt; grid-row: span 2; } .brillen b { font: 700 11pt 'Bricolage'; } .brillen span:last-child { font-size: 8.8pt; color: var(--leise); line-height: 1.2; }
.brille-sit { display: grid; gap: 2mm; flex: none; }
.brille-sit > div { border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 1.8mm 3mm; display: grid; gap: .8mm; }
.brille-sit .s { font-weight: 700; font-size: 10.5pt; display: flex; gap: 2mm; align-items: center; } .brille-sit .s .e { font-family: 'Noto Color Emoji'; }
.brille-sit .g { display: grid; grid-template-columns: 5mm 1fr; gap: 2mm; align-items: center; font-size: 9.8pt; }
.brille-sit .g i { width: 4.4mm; height: 4.4mm; border-radius: 50%; }
.brille-sit .d { display: grid; grid-template-columns: 5mm auto 1fr; gap: 2mm; align-items: end; font-size: 9.8pt; font-weight: 700; color: #2f7fbf; }
.brille-sit .d .l { border-bottom: 0.35mm solid var(--linie); height: 8mm; }
.fakt-tipp { display: flex; flex-wrap: wrap; gap: 1.4mm 1.6mm; align-items: center; flex: none; font-size: 10pt; }
.fakt-tipp b { color: var(--k); margin-right: 1mm; }
.fakt-tipp span { background: #fbe3ea; color: #b23157; border-radius: 99px; padding: .4mm 2.6mm; font-weight: 700; }
.uebers { display: grid; gap: 0; flex: none; }
.uebers > div { display: grid; grid-template-columns: 66mm 8mm 1fr; align-items: end; gap: 2mm; border-bottom: 0.3mm solid var(--linie); padding: 1.2mm 0; font-size: 10.5pt; min-height: 12mm; }
.uebers .g { color: #b23157; font-weight: 700; align-self: center; } .uebers .pf { color: var(--k); font-size: 13pt; align-self: center; text-align: center; }
.uebers .f { color: #2f7fbf; font-weight: 700; min-height: 8mm; display: flex; align-items: flex-end; }
.uebers .kopf { font: 700 8pt 'Bricolage'; text-transform: uppercase; letter-spacing: .06em; border-bottom: 0.45mm solid var(--k); }
.gcheck { border: 0.7mm solid var(--k); border-radius: 4mm; padding: 3mm 4.5mm; display: grid; gap: 1.8mm; flex: none; background: #fff; }
.gcheck .fr { display: grid; grid-template-columns: 8mm 1fr; gap: 0 2mm; align-items: center; }
.gcheck .fr .e { font-family: 'Noto Color Emoji'; font-size: 15pt; grid-row: span 2; }
.gcheck .fr b { font: 700 11pt 'Bricolage'; color: var(--k); }
.gcheck .fr .l, .gcheck .satz .l { border-bottom: 0.35mm solid var(--linie); height: 8.4mm; }
.skala10 { display: flex; align-items: center; gap: 1.5mm; font-size: 9.5pt; font-weight: 700; color: var(--k); flex-wrap: wrap; }
.skala10 span.z { width: 6.4mm; height: 6.4mm; border: 0.4mm solid var(--km); border-radius: 50%; display: grid; place-items: center; font: 700 8.5pt 'Bricolage'; color: var(--leise); }
.skala10 .lab { min-width: 36mm; }
.tk-mini { border: 0.5mm dashed var(--k); border-radius: 3mm; background: #fff; padding: 2.5mm 3mm; display: grid; gap: 1mm; font-size: 8.5pt; transform: rotate(-2deg); }
.tk-mini b { font: 700 10pt 'Bricolage'; color: var(--k); }
/* Kapitel 4 */
.wand { display: grid; grid-template-columns: 40mm 1fr; gap: 4mm; align-items: center; flex: none; }
.runden2 { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: 1 1 auto; max-height: 112mm; }
.runden2 > div { border-radius: 4mm; padding: 3mm 4mm; display: grid; gap: 1.5mm; align-content: start; }
.runden2 .rn { font: 700 8.5pt 'Bricolage'; text-transform: uppercase; letter-spacing: .1em; opacity: .9; }
.runden2 h3 { font-size: 14pt; }
.runden2 .zahlkasten { color: inherit; } .runden2 .zahlkasten i { border-color: currentColor; }
.runden2 .tricks { font-size: 9.2pt; color: var(--tinte); grid-template-columns: 1fr 1fr; }
.runden2 .ankreuzen i { border-color: #fff; }
.stimmen { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.stimmen > div { border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; grid-template-columns: auto 1fr; gap: 0 2.5mm; align-items: center; }
.stimmen .e { font-family: 'Noto Color Emoji'; font-size: 20pt; grid-row: span 2; } .stimmen b { font: 700 12pt 'Bricolage'; } .stimmen span:last-child { font-size: 9pt; line-height: 1.2; }
table.kt { width: 100%; border-collapse: collapse; flex: none; }
table.kt th { font: 700 8.5pt 'Bricolage'; text-transform: uppercase; padding: 0 1mm 1mm; text-align: center; }
table.kt td { border-top: 0.3mm solid var(--linie); padding: 1.5mm 1.5mm; font-size: 10.3pt; font-weight: 700; }
table.kt td.n { width: 6mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.kt td.c { width: 25mm; text-align: center; } table.kt td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid currentColor; border-radius: 1.2mm; }
.stuehle { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.stuehle > div { border-radius: 4mm; padding: 3mm; display: grid; grid-template-columns: 26mm 1fr; gap: 3mm; align-items: center; }
.stuehle b { font: 700 13pt 'Bricolage'; } .stuehle p { font-size: 10pt; }
.beob { border: 0.5mm solid var(--k); border-radius: 3.5mm; padding: 2.5mm 4mm; display: grid; gap: 1mm; flex: none; }
.beob h3 { font-size: 11.5pt; color: var(--k); display: flex; gap: 2mm; align-items: center; }
.beob .reihen { display: grid; grid-template-columns: 1fr repeat(3, 13mm); align-items: center; font-size: 10pt; }
.beob .reihen > span { border-bottom: 0.3mm solid var(--linie); padding: 1.2mm 0; }
.beob .reihen .k { text-align: center; font: 700 8pt 'Bricolage'; color: var(--leise); }
.beob .reihen i { display: block; margin: 0 auto; width: 4.8mm; height: 4.8mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.freund { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.freund > div { border-radius: 4mm; padding: 3mm 3.5mm; display: grid; gap: 1.5mm; align-content: start; }
.freund h4 { margin: 0; font: 700 11.5pt 'Bricolage'; }
.freund .o span { display: flex; gap: 2mm; align-items: center; font-size: 10pt; padding: .8mm 0; border-bottom: 0.3mm solid var(--linie); }
.freund .o i { width: 4.8mm; height: 4.8mm; border-radius: 50%; border: 0.45mm solid currentColor; flex: none; }
.trainerkarte { border: 0.8mm solid var(--k); border-radius: 5mm; padding: 3mm 5mm; display: grid; gap: 2mm; flex: none; background: var(--kz); }
.trainerkarte h3 { font-size: 16pt; color: var(--k); }
.trainerkarte .l { border-bottom: 0.4mm solid var(--k); height: 11mm; }
.kreis-chips span { font-size: 9.8pt; }
`;

// ---------------------------------------------------------------- Grafiken
function zugSvg() {
  let s = `<svg viewBox="0 0 200 64" preserveAspectRatio="xMidYMid meet"><line x1="0" y1="56" x2="200" y2="56" stroke="#9aa2b1" stroke-width="1"/>`;
  for (let x = 4; x < 200; x += 8) s += `<rect x="${x}" y="56.5" width="4" height="2.4" fill="#c9d0da"/>`;
  s += `<path d="M168 22 h22 a6 6 0 0 1 6 6 v22 h-28 Z" fill="#0e8a73"/><rect x="172" y="26" width="9" height="9" rx="1.5" fill="#dcf2ec"/><rect x="186" y="10" width="5" height="12" fill="#0e8a73"/>`;
  [[118, '#dcf2ec'], [68, '#eceafc'], [18, '#fdf0d8']].forEach(([x, f], i) => (s += `<rect x="${x}" y="16" width="46" height="34" rx="4" fill="${f}" stroke="#5b6474" stroke-width="0.7"/><text x="${x + 4}" y="22.5" font-family="Bricolage" font-weight="700" font-size="4.4" fill="#5b6474">Wagen ${3 - i}</text><line x1="${x + 46}" y1="42" x2="${x + 50}" y2="42" stroke="#5b6474" stroke-width="1"/>`));
  for (const x of [30, 52, 80, 102, 130, 152, 175, 190]) s += `<circle cx="${x}" cy="52" r="3.6" fill="#1b2233"/><circle cx="${x}" cy="52" r="1.4" fill="#c9d0da"/>`;
  s += `<path d="M190 10 q6 -6 2 -9 q-6 -2 -4 -6" fill="none" stroke="#c9d0da" stroke-width="2" stroke-linecap="round"/>`;
  return s + '</svg>';
}

// Wandsitz: Rücken an der Wand, Knie im rechten Winkel
function wandSvg() {
  return `<svg viewBox="0 0 60 62" width="100%" height="100%"><rect x="3" y="2" width="6" height="56" fill="#dfe4ec"/><line x1="3" y1="58" x2="58" y2="58" stroke="#9aa2b1" stroke-width="1"/>
    <circle cx="15" cy="12" r="4.6" fill="#fbe3ea" stroke="#d4446c" stroke-width="1.6"/>
    <path d="M13 18 L13 35 L33 35 L33 57 L40 57" fill="none" stroke="#d4446c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M13 22 L24 31" fill="none" stroke="#d4446c" stroke-width="2" stroke-linecap="round"/>
    <path d="M29 35 L29 39 L33 39" fill="none" stroke="#5b6474" stroke-width="0.6"/><text x="36" y="32" font-family="Bricolage" font-weight="700" font-size="5" fill="#5b6474">90°</text></svg>`;
}

// Brille zum Ausschneiden (Material)
function brilleSvg(f, t, dunkel) {
  return `<svg viewBox="0 0 170 62" style="width:170mm;height:62mm"><path d="M8 24 Q 8 8 40 8 Q 66 8 72 22 Q 85 16 98 22 Q 104 8 130 8 Q 162 8 162 24 Q 162 52 130 52 Q 102 52 96 34 Q 85 28 74 34 Q 68 52 40 52 Q 8 52 8 24 Z" fill="${f}" fill-opacity="${dunkel ? 0.85 : 0.2}" stroke="${f}" stroke-width="2.4"/>
    <ellipse cx="40" cy="30" rx="22" ry="15" fill="#fff" fill-opacity="${dunkel ? 0.12 : 0.9}" stroke="${f}" stroke-width="1.2" stroke-dasharray="2 2"/><ellipse cx="130" cy="30" rx="22" ry="15" fill="#fff" fill-opacity="${dunkel ? 0.12 : 0.9}" stroke="${f}" stroke-width="1.2" stroke-dasharray="2 2"/>
    <text x="85" y="60" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="7" fill="${f}">${esc(t)}</text></svg>`;
}


// ---------------------------------------------------------------- Schülerheft
function heft() {
  zuruecksetzen(); NEU = {};
  const s = [];
  s.push(deckel('Gedanken bemerken, Denkfallen erkennen, Gedanken prüfen und freundlich mit dir reden', [['u-ines', 80], ['u-sami', 80], ['u-nele', 60], ['u-ben', 82], ['u-mia', 80], ['u-finn', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'In deinem Kopf läuft fast ständig ein Film: Gedanken kommen und gehen, ohne dass du sie bestellst. Manche helfen dir, andere ziehen dich runter. In diesem Kapitel zählst du deine Gedanken, testest, ob man einen Gedanken abstellen kann, und lernst die häufigsten Denkfallen kennen.', [
    ['1.1', 'Der Gedanken-Zähler', meta(['uhr', '12 Min'], ['allein', 'allein'])],
    ['1.2', 'Experiment: Der rosa Elefant', meta(['uhr', '15 Min'], ['allein', 'allein'])],
    ['1.3', 'Der Gedanken-Zug', meta(['uhr', '20 Min'], ['allein', 'allein'], ['stift', 'zeichnen'])],
    ['1.4', 'Denkfallen-Detektive', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'])],
  ], 'Was geht eigentlich in meinem Kopf vor?', 'k1-kopf'));

  s.push(seite(1, `${merk('zaehler')}
    ${ueb('1.1', 'Der Gedanken-Zähler', meta(['uhr', '12 Min'], ['allein', 'allein']))}
    <p class="lead">Du sitzt eine Minute still. Jedes Mal, wenn ein neuer Gedanke kommt, machst du einen Strich. Egal welcher Gedanke: „Hunger“, „Ist das langweilig“, „Was mache ich nachher?“</p>
    ${vorhersage('Wie viele Gedanken kommen in einer Minute?', ['weniger als 5', '5 bis 10', 'mehr als 10'])}
    <div class="zaehl2">
      <div><b>Versuch 1</b><p class="klein">Augen zu oder auf den Tisch schauen. Ein Strich pro Gedanke.</p></div>
      <div><b>Versuch 2: Wohin reist der Gedanke?</b><p class="klein">Mach den Strich diesmal in die passende Spalte.</p><div class="spalten3">${ZEITEN.map(([e, t]) => `<span><span class="e">${e}</span>${t}</span>`).join('')}</div></div>
    </div>
    <div class="punkte">${feld('Versuch 1:', 'Gedanken', 13)}${feld('Versuch 2:', 'Gedanken', 13)}</div>
    ${ankreuzen('Am meisten war ich:', ['in der Vergangenheit', 'im Jetzt', 'in der Zukunft'])}
    ${teil('?', 'Wann wandern deine Gedanken am meisten? Kreuz zwei an.')}
    ${tickliste([['🏫', 'im Unterricht'], ['🛏️', 'im Bett'], ['🚌', 'im Bus'], ['📖', 'beim Lesen'], ['🚿', 'unter der Dusche'], ['💬', 'wenn jemand mit mir redet']], 3)}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 48mm">
      ${wissen('Forscher haben herausgefunden: Fast die Hälfte der Zeit sind Menschen in Gedanken woanders als bei dem, was sie gerade tun. Oft in der Vergangenheit oder in der Zukunft. Das ist normal. Es hilft aber, es zu <b>bemerken</b>.')}
      ${peep('k1-zaehlen', 50)}
    </div>
  `));

  s.push(seite(1, `${merk('elefant')}
    ${ueb('1.2', 'Experiment: Der rosa Elefant', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Kann man einen Gedanken einfach abstellen? Teste es mit einem rosa Elefanten. Zwei Runden, je eine Minute. Jedes Mal, wenn der Elefant in deinem Kopf auftaucht, machst du einen Strich.</p>
    ${vorhersage('Eine Minute ganz ohne Elefant?', ['schaffe ich', 'vielleicht', 'schaffe ich nicht'])}
    <div class="vn">
      <div style="background:#fbe3ea;color:#b23157"><span class="rn">Runde 1 · Wegdrücken</span><h4>Denk auf keinen Fall an einen rosa Elefanten!</h4><div class="reihe">Elefanten-Striche<i></i></div><div class="reihe">So anstrengend war es:<span class="gs">😌😐😣</span></div></div>
      <div style="background:#dcf2ec;color:#0b6b59"><span class="rn">Runde 2 · Weiterziehen lassen</span><h4>Der Elefant darf kommen. Sag leise „Elefant“ und lass ihn weiterziehen.</h4><div class="reihe">Elefanten-Striche<i></i></div><div class="reihe">So anstrengend war es:<span class="gs">😌😐😣</span></div></div>
    </div>
    <div class="zwei" style="grid-template-columns:1fr 66mm;align-items:center">
      ${ankreuzen('War deine Vorhersage richtig?', ['ja', 'nein'])}
      ${sprecher(peep('k1-elefant', 40), 'Ich sollte nicht an ihn denken … und dann war er da!', 18)}
    </div>
    ${wissen('Wer einen Gedanken wegdrücken will, denkt ihn trotzdem, oft sogar öfter. Das hat der Forscher Daniel Wegner mit einem weißen Bären gezeigt. Wegdrücken kostet Kraft. Den Gedanken bemerken und weiterziehen lassen ist für viele weniger anstrengend.')}
    ${teil('!', 'Du weißt jetzt: Wegdrücken klappt nicht. Bei welchem Gedanken probierst du das Weiterziehen-Lassen aus? Kreuz an.')}
    ${tickliste(WEGDRUECKEN, 3)}
    <p class="klein">${ic('schloss')} Deine Kreuze sind nur für dich.</p>
  `));

  s.push(seite(1, `${merk('zug')}
    ${ueb('1.3', 'Der Gedanken-Zug', meta(['uhr', '20 Min'], ['allein', 'allein'], ['stift', 'zeichnen']))}
    <p class="lead">Stell dir vor, du stehst an einem Bahnhof. Ein langer Zug fährt langsam vorbei. Jeder Gedanke ist ein Wagen. Du schaust ihn an und lässt ihn weiterfahren. Du musst nicht einsteigen.</p>
    ${aktion('herz', 'So geht die Übung', ['Deine Lehrerin oder dein Lehrer liest eine kurze Anleitung vor. Du schließt die Augen oder schaust auf den Tisch.', 'Kommt ein Gedanke, setzt du ihn auf einen Wagen. Du gibst ihm ein kurzes Wort: „Sorge“, „Plan“, „Erinnerung“.', 'Dann fährt der Wagen weiter. Bist du doch eingestiegen? Das ist okay. Steig einfach wieder aus.'])}
    ${teil('!', 'Welche Wagen sind vorbeigefahren? Schreib ein Wort oder zeichne in die drei Wagen.')}
    <div class="zug">${zugSvg()}</div>
    ${ideen('Wagen-Namen:', WAGEN)}
    ${ankreuzen('Bist du in einen Wagen eingestiegen?', ['nie', 'ein paar Mal', 'oft'])}
    ${teil('!', 'Der Trick für den Alltag: Sag beide Sätze leise zu dir. Wie fühlt sich der zweite an?')}
    <div class="trick">
      <div style="background:#fbe3ea;color:#b23157"><span class="lab">Satz 1</span><span class="z">„Ich bin schlecht.“</span></div>
      <div style="background:#dcf2ec;color:#0b6b59"><span class="lab">Satz 2</span><span class="z">„Ich habe gerade den Gedanken, dass ich schlecht bin.“</span></div>
    </div>
    ${ankreuzen('Satz 2 fühlt sich an:', ['leichter', 'gleich', 'schwerer'])}
    ${wissen('Mit Satz 2 steigst du aus dem Wagen aus: Du siehst den Gedanken von außen. Er ist ein Gedanke, keine Tatsache. Viele finden ihn dann weniger schwer.')}
  `));

  s.push(seite(1, `${merk('fallen')}
    ${ueb('1.4', 'Denkfallen-Detektive', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Manche Gedanken tappen in eine Falle: Sie klingen wahr, sind es aber oft nicht. Hier sind die sechs häufigsten Denkfallen.</p>
    <div class="fallen">${DENKFALLEN.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span></div>`).join('')}</div>
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('karten', `Fallen-Schnapp ${mat(M.fallen, M.gedanken)}`, ['Legt die sechs Denkfallen-Karten offen in die Mitte. Die Gedanken-Karten liegen verdeckt daneben.', 'Wer dran ist, zieht eine Gedanken-Karte und liest sie vor.', 'Auf „3, 2, 1!“ zeigen alle gleichzeitig auf eine Falle. Auch eure Lehrerin oder euer Lehrer.', 'Zeigen alle auf dieselbe Falle? Ein Punkt für die Gruppe. Wenn nicht: Jeder sagt in einem Satz, warum. Manchmal passen zwei.'])}
      ${peep('k1-kopf', 56)}
    </div>
    <div class="fall-bsp"><span class="lab">So arbeiten Detektive</span><div class="st" style="background:#f3f5f8"><b>Gedanke</b>„Der neue Trainer findet mich bestimmt doof.“</div><span class="pf">➜</span><div class="st" style="background:var(--kz);color:var(--k)"><b>Falle</b>🧠 Gedankenlesen</div><span class="pf">➜</span><div class="st" style="background:#dcf2ec;color:#0b6b59"><b>Ausweg-Frage</b>Kann ich fragen, statt zu raten?</div></div>
    <div class="punkte">${feld('Runde 1:', 'Punkte von 12', 12)}${feld('Runde 2:', 'Punkte von 12', 12)}<span class="klein">In Runde 2 mischt ihr neu. Schlagt ihr euren Rekord?</span></div>
    ${wissen('Denkfallen hat jeder Mensch. Sie sind wie eine Abkürzung im Kopf: schnell, aber oft falsch. Wer die Falle erkennt, ist schon halb draußen.')}
  `));

  s.push(seite(1, `
    ${teil(1, 'In welche Falle tappt der Gedanke? Kreis das Zeichen ein. Manchmal passen zwei.')}
    <div class="fallen-liste">${FALLEN_HEFT.map(([t], i) => `<div><span class="n">${i + 1}</span><span>„${esc(t)}“</span><span class="icons">${DENKFALLEN.map(([e]) => `<span>${e}</span>`).join('')}</span></div>`).join('')}</div>
    ${teil(2, 'Meine Falle und mein Ausweg: Kreuz an, welche Falle du von dir kennst. Daneben steht eine Frage, die dich aus der Falle holt.')}
    <div class="ausweg">${DENKFALLEN.map(([e, t, , f]) => `<div><i></i><span class="e">${e}</span><b>${t}</b><span>${f}</span></div>`).join('')}</div>
    <div class="satz"><b style="color:var(--k)">Meine Ausweg-Frage:</b><span class="l"></span></div>
    <div style="flex:1"></div>
    ${check(['Ich bemerke, wenn meine Gedanken wandern.', 'Ich weiß, dass man Gedanken nicht wegdrücken kann.', 'Ich kenne drei Denkfallen und eine Ausweg-Frage.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Zwei Menschen erleben genau dasselbe und fühlen sich ganz verschieden. Woran liegt das? An dem, was sie in dem Moment denken. Gedanken lösen Gefühle aus, und Gefühle bestimmen, was wir tun. In diesem Kapitel zeigst du Gedanken in Szenen, gehst Gedanken-Ketten auf dem Boden und testest, wie stark ein Gedanke auf deinen Körper wirkt.', [
    ['2.1', 'Eine Situation, fünf Gedanken', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Szene'])],
    ['2.2', 'Die Gedanken-Kette', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['2.3', 'Das Pendel-Experiment', meta(['uhr', '17 Min'], ['allein', 'allein'])],
    ['2.4', 'Atemzüge zählen', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Wie hängen Denken, Fühlen und Handeln zusammen?', 'k2-kopf'));

  s.push(seite(2, `${merk('szene')}
    ${ueb('2.1', 'Eine Situation, fünf Gedanken', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Szene']))}
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('auge')} Die Situation</p><p style="font-size:13pt;font-weight:700">Du grüßt eine Mitschülerin im Gang. Sie grüßt nicht zurück und geht einfach weiter.</p></div>
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('karten')} Zeig den Gedanken, ohne ihn zu sagen ${mat(M.szene)}</p>
      <ol class="schritte"><li>Wer dran ist, zieht eine geheime Gedanken-Karte und wählt eine Art, sie zu zeigen.</li><li>Die anderen raten: Welcher Gedanke steckt dahinter? Dann ist der Nächste dran. Wählt jedes Mal eine andere Art.</li></ol>
      <div class="arten">${ZEIG_ARTEN.map(([e, t, b]) => `<div><b><span class="e">${e}</span>${t}</b><p>${b}</p></div>`).join('')}</div></div>
    ${teil('!', 'Was fühlt man mit diesem Gedanken? Was tut man danach? Kreis jeweils ein.')}
    <div class="szene">${SZENE.map(([g]) => `<div><span class="gedanke">💭 „${esc(g)}“</span><div class="wahl"><b>Gefühl:</b>${SZ_GEFUEHLE.map((x) => `<span>${x}</span>`).join('')}</div><div class="wahl"><b>Ich …</b>${SZ_HANDLUNG.map((x) => `<span>${x}</span>`).join('')}</div></div>`).join('')}</div>
    ${wissen('Dieselbe Situation, ein anderer Gedanke, ein anderes Gefühl. Darum lohnt es sich, einen Gedanken zu prüfen. Aber: Manchmal ist wirklich etwas nicht in Ordnung. Dann ist dein Gefühl richtig. Dann brauchst du keinen anderen Gedanken, sondern jemanden, der hilft.')}
  `));

  s.push(seite(2, `${merk('kette')}
    ${ueb('2.2', 'Die Gedanken-Kette', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Auf dem Boden liegen drei Blätter: <b>A Situation</b>, <b>B Gedanke</b>, <b>C Gefühl und Handlung</b>. Ihr geht die Kette wie einen Weg. ${mat(M.boden, M.situationen)}</p>
    ${aktion('raum', 'So geht es', ['Eine Person zieht eine Situationskarte und stellt sich auf Blatt A.', 'Auf Blatt B sagt sie einen Gedanken, der einem schnell einfällt.', 'Auf Blatt C: Wie fühle ich mich? Was tue ich?', 'Zurück auf B: Die anderen schlagen einen anderen Gedanken vor. Was ändert sich auf C?'])}
    ${KETTE.map((k) => `<div class="kette">
      <div class="glied" style="background:#f3f5f8"><b style="color:var(--leise)">A Situation</b>${esc(k.s)}</div><span class="pf">➜</span>
      <div class="glied" style="background:var(--kz)"><b style="color:var(--k)">B Gedanke</b>${k.g.map(([g, f]) => `<span style="color:${f};font-weight:700">${esc(g)}</span>`).join('')}</div><span class="pf">➜</span>
      <div class="glied" style="border:0.4mm solid var(--km)"><b style="color:var(--k)">C Gefühl</b><div class="gs">${k.g.map(([, f], i) => `<span style="color:${f}">Gedanke ${i + 1}: <i></i>😟 <i></i>🙂</span>`).join('')}</div></div>
    </div>`).join('')}
    ${teil('!', 'Meine Kette: Nimm eine Situation von den Karten oder aus deinem Leben. Ein paar Wörter reichen.')}
    <div class="kette eigen">
      <div class="glied" style="background:#f3f5f8"><b style="color:var(--leise)">A Situation</b><span class="l"></span><span class="l"></span><span class="l"></span></div><span class="pf">➜</span>
      <div class="glied" style="background:var(--kz)"><b style="color:#d4446c">B Gedanke 1</b><span class="l"></span><b style="color:#0e8a73">B Gedanke 2</b><span class="l"></span></div><span class="pf">➜</span>
      <div class="glied" style="border:0.4mm solid var(--km)"><b style="color:#d4446c">C Gefühl 1</b><span class="l"></span><b style="color:#0e8a73">C Gefühl 2</b><span class="l"></span></div>
    </div>
    ${wissen('Fachleute nennen das das <b>ABC</b> der Gefühle: A ist die Situation, B der Gedanke darüber, C das Gefühl und was du tust. Wer B ändert, ändert oft auch C.')}
  `));

  s.push(seite(2, `${merk('pendel')}
    ${ueb('2.3', 'Das Pendel-Experiment', meta(['uhr', '17 Min'], ['allein', 'allein']))}
    <p class="lead">Kann ein Gedanke deinen Körper bewegen, ohne dass du es willst? Das testest du mit einer Büroklammer an einem Faden.</p>
    ${vorhersage('Ich denke nur an eine Richtung. Das Pendel bewegt sich …', ['gar nicht', 'ein bisschen', 'deutlich'])}
    <div class="pendel">${pendelSvg()}<div>
      ${schritte(['Halte den Faden mit zwei Fingern. Stütz den Ellbogen auf. Die Klammer hängt still über dem Punkt.', 'Schau auf den Punkt und halte die Hand ganz ruhig. <b>Denk nur</b> an die Bewegung, 30 Sekunden lang.', 'Kreuz an, was das Pendel gemacht hat. Dann kommt die nächste Runde.'])}
      <div class="pendel-t"><span></span><span class="k">wie gedacht</span><span class="k">anders</span><span class="k">gar nicht</span>${[['↕️', 'vor und zurück'], ['↔️', 'links und rechts'], ['🔄', 'im Kreis']].map(([e, t]) => `<span><span class="e">${e}</span> ${t}</span><i></i><i></i><i></i>`).join('')}</div>
    </div></div>
    ${wissen('Das ist keine Magie. Wenn du an eine Bewegung denkst, machen deine Finger winzige Bewegungen, die du nicht merkst. Der Faden macht sie groß. Fachleute nennen das den <b>ideomotorischen Effekt</b>.')}
    ${teil('!', 'Du weißt jetzt: Ein Gedanke wirkt auf den Körper. Welcher Gedanke macht was? Verbinde. Es gibt mehr als eine Lösung.')}
    <div class="verbinden gk">
      <div class="vb-spalte stopp"><span class="vb-kopf" style="color:var(--k)">💭 Gedanke</span>${KOERPER_G.map((t) => `<span class="vb">${esc(t)}<i></i></span>`).join('')}</div>
      <div></div>
      <div class="vb-spalte weiter"><span class="vb-kopf" style="color:#8a4f00">🫀 Körper</span>${KOERPER_K.map((t) => `<span class="vb"><i></i>${esc(t)}</span>`).join('')}</div>
    </div>
    <div class="zwei" style="grid-template-columns:1fr 34mm;align-items:end;flex:1">
      ${wissen('Ein Angst-Gedanke macht Herzklopfen, auch ohne Gefahr. Darum kann ein ruhiger Gedanke den Körper auch beruhigen. Das übst du auf der nächsten Seite.')}
      ${peep('k2-zitrone', 32)}
    </div>
  `));

  s.push(seite(2, `${merk('atem')}
    ${ueb('2.4', 'Atemzüge zählen', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Ein ruhiger Kopf beginnt beim Atem. Diese Übung ist einfach und trotzdem schwer: Deine Gedanken wollen ständig woandershin.</p>
    ${aktion('herz', 'So geht es', ['Setz dich bequem hin. Augen zu oder auf einen Punkt am Boden schauen.', 'Zähl beim Ausatmen: 1, 2, 3 … bis 10. Dann fängst du wieder bei 1 an.', 'Hat dich ein Gedanke weggezogen? Das ist kein Fehler. Mach einen Strich in Gedanken und beginne wieder bei 1.', 'Fünf Minuten lang. Deine Lehrerin oder dein Lehrer sagt Start und Ende.'])}
    <div class="atem">${Array.from({ length: 10 }, (_, i) => `<span>${i + 1}</span>`).join('')}</div>
    <div class="punkte">${feld('So oft bin ich abgeschweift:', 'Mal', 13)}${feld('So oft bis 10 geschafft:', 'Mal', 13)}</div>
    ${wissen('Abschweifen ist kein Fehler. Das Zurückkommen ist die eigentliche Übung, wie eine Wiederholung beim Krafttraining. Je öfter du zurückkommst, desto stärker wird deine Aufmerksamkeit.')}
    ${teil('!', 'Wann könntest du Atemzüge zählen brauchen? Kreuz zwei an.')}
    ${tickliste(ATEM_WANN, 3)}
    <div style="flex:1"></div>
    ${check(['Ich weiß, dass Gedanken Gefühle auslösen.', 'Ich kann zu einer Situation einen anderen Gedanken finden.', 'Ich merke, wenn meine Gedanken abschweifen, und komme zurück.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Nicht alles, was du denkst, stimmt. Gedanken sind keine Tatsachen. Wie ein Detektiv kannst du sie prüfen: Was spricht dafür, was dagegen? In diesem Kapitel stellst du einen Gedanken vor Gericht, setzt verschiedene Gedanken-Brillen auf und lernst, Fakten von Gedanken zu unterscheiden.', [
    ['3.1', 'Gedanken vor Gericht', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt'])],
    ['3.2', 'Die Gedanken-Brillen', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['3.3', 'Fakt oder Gedanke?', meta(['uhr', '17 Min'], ['raum', 'Raum'])],
    ['3.4', 'Mein Gedanken-Check', meta(['uhr', '17 Min'], ['allein', 'allein'])],
  ], 'Stimmt das, was ich denke, wirklich?', 'k3-kopf'));

  s.push(seite(3, `${merk('gericht')}
    ${ueb('3.1', 'Gedanken vor Gericht', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt']))}
    <div class="rollen4">${ROLLEN.map(([e, t, b, z, f]) => `<div style="background:${z}"><span class="e">${e}</span><b style="color:${f}">${t}</b><span>${b}</span></div>`).join('')}</div>
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('auge')} Der erste Fall: „Ich bin zu dumm für Mathe.“</p><p>Lest die Aussagen. Ist das ein Beweis dafür, ein Beweis dagegen oder gar kein Beweis, nur ein Gefühl? Kreuzt an.</p></div>
    <table class="beweise"><thead><tr><th></th><th style="color:#b23157">Beweis dafür</th><th style="color:#0b6b59">Beweis dagegen</th><th style="color:var(--leise)">kein Beweis, nur Gefühl</th></tr></thead><tbody>
      ${BEWEISE.map(([t]) => `<tr><td>${esc(t)}</td><td class="c" style="color:#b23157"><i></i></td><td class="c" style="color:#0b6b59"><i></i></td><td class="c" style="color:var(--leise)"><i></i></td></tr>`).join('')}
    </tbody></table>
    <div class="urteil"><h3>⚖️ Das Urteil: Schreib einen fairen Gedanken.</h3>
      <div class="satz"><span>Es stimmt, dass</span><span class="l"></span></div>
      <div class="satz"><span>Aber es stimmt auch, dass</span><span class="l"></span></div>
      <div class="satz"><span>Darum ist fair:</span><span class="l"></span></div></div>
    ${aktion('karten', `Weitere Fälle ${mat(M.gericht)}`, 'Zieht eine Fall-Karte und verteilt die Rollen. Anklage und Verteidigung haben je zwei Minuten, dann spricht der Richter sein Urteil mit den drei Satzanfängen. Danach wechseln die Rollen.')}
  `));

  s.push(seite(3, `${merk('brillen')}
    ${ueb('3.2', 'Die Gedanken-Brillen', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Jeder Gedanke ist wie eine Brille: Je nachdem, welche du aufhast, sieht die Welt anders aus.</p>
    <div class="brillen">${BRILLEN.map(([f, e, t, b]) => `<div style="border-color:${f}"><span class="e">${e}</span><b style="color:${f}">${t}</b><span>${b}</span></div>`).join('')}</div>
    ${aktion('gruppe', `Die Brillen-Runde ${mat(M.brillen)}`, ['Wer dran ist, liest eine Situation unten vor.', 'Die erste Person hält die schwarze Brille vor die Augen und sagt den schwarzen Gedanken. Die zweite nimmt die rosa Brille.', 'Die dritte setzt die Detektiv-Brille auf: Was sind die Fakten? Was ist ein nächster Schritt?', 'Dann wandern die Brillen weiter. Jeder schreibt den Detektiv-Gedanken ins Heft.'])}
    <div class="brille-sit">${BRILLEN_SIT.map(([e, s2, g1, g2]) => `<div><span class="s"><span class="e">${e}</span>${esc(s2)}</span>
      <div class="g"><i style="background:#1b2233"></i><span>„${esc(g1)}“</span></div><div class="g"><i style="background:#e86aa0"></i><span>„${esc(g2)}“</span></div>
      <div class="d"><i style="width:4.4mm;height:4.4mm;border-radius:50%;background:#2f7fbf;align-self:center"></i><span>Detektiv:</span><span class="l"></span></div></div>`).join('')}</div>
    ${wissen('Die schwarze Brille macht traurig und mutlos. Die rosa Brille fühlt sich gut an, übersieht aber Probleme. Die <b>Detektiv-Brille</b> schaut auf die Fakten und findet einen nächsten Schritt.')}
  `));

  s.push(seite(3, `${merk('fakt')}
    ${ueb('3.3', 'Fakt oder Gedanke?', meta(['uhr', '17 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe']))}
    <p class="lead">Eine Seite des Raums heißt <b>Fakt</b>: Das kann man sehen, zählen oder beweisen. Die andere heißt <b>Gedanke</b>: eine Meinung, eine Vermutung, ein Urteil. Eure Lehrerin oder euer Lehrer liest zwölf Sätze vor, und ihr lauft auf die passende Seite. ${mat(M.schilder)}</p>
    <div class="vn">
      <div style="background:#eef4fb;color:#2f7fbf"><h4>📏 Fakt</h4><p style="color:var(--tinte)">„Ich habe 28 von 60 Punkten in Mathe.“</p><p class="klein">Eine Kamera könnte es filmen.</p></div>
      <div style="background:#fbe3ea;color:#b23157"><h4>💭 Gedanke</h4><p style="color:var(--tinte)">„Ich bin schlecht in Mathe.“</p><p class="klein">Das ist ein Urteil über die Note.</p></div>
    </div>
    <div class="fakt-tipp"><b>Vorsicht, diese Wörter machen aus einem Fakt oft einen Gedanken:</b><span>alle</span><span>immer</span><span>nie</span><span>niemand</span><span>böse</span><span>dumm</span><span>schrecklich</span></div>
    <div class="punkte">${feld('Ich stand', 'von 12 Malen auf der richtigen Seite.', 13)}</div>
    ${teil('!', 'Der Fakten-Übersetzer: Mach aus dem Gedanken einen Fakt, den eine Kamera filmen könnte.')}
    <div class="uebers"><div class="kopf"><span style="color:#b23157">💭 Gedanke</span><span></span><span style="color:#2f7fbf">📏 Fakt</span></div>${UEBERSETZER.map(([g, f]) => `<div><span class="g">„${esc(g)}“</span><span class="pf">➜</span><span class="f">${f ? '„' + esc(f) + '“' : ''}</span></div>`).join('')}</div>
    <div class="zwei" style="grid-template-columns:1fr 84mm;align-items:end;flex:1">
      ${wissen('Gedanken fühlen sich oft an wie Fakten. Wer merkt „Das ist ein Gedanke, keine Tatsache“, gewinnt Abstand und kann prüfen, ob er stimmt.')}
      ${sprecher(peep('k3-detektiv', 46), 'Könnte eine Kamera das filmen?', 24)}
    </div>
  `));

  s.push(seite(3, `${merk('check')}
    ${ueb('3.4', 'Mein Gedanken-Check', meta(['uhr', '17 Min'], ['allein', 'allein']))}
    <p class="lead">Jetzt prüfst du einen eigenen Gedanken. Nimm einen, der dich manchmal runterzieht. Du musst ihn niemandem zeigen.</p>
    <div class="gcheck">
      <div class="satz"><b style="color:var(--k)">Mein Gedanke:</b><span class="l"></span></div>
      <div class="skala10"><span class="lab">So stark glaube ich ihn:</span>${Array.from({ length: 11 }, (_, i) => `<span class="z">${i}</span>`).join('')}</div>
      ${CHECK_FRAGEN.map(([e, t]) => `<div class="fr"><span class="e">${e}</span><b>${t}</b><span class="l"></span></div>`).join('')}
      <div class="satz"><b style="color:#2f7fbf">Mein fairer Gedanke:</b><span class="l"></span></div>
      <div class="skala10"><span class="lab">Den alten glaube ich jetzt:</span>${Array.from({ length: 11 }, (_, i) => `<span class="z">${i}</span>`).join('')}</div>
    </div>
    <div class="zwei" style="grid-template-columns:1fr 58mm;align-items:center">
      <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('karten')} Die Taschenkarte ${mat(M.check)}</p><p>Du bekommst die drei Fragen als kleine Karte. Steck sie ins Etui oder in die Handyhülle. Wenn dich ein Gedanke runterzieht, holst du sie heraus.</p></div>
      <div class="tk-mini"><b>🔍 Mein Gedanken-Check</b>${CHECK_FRAGEN.map(([e, t], i) => `<span>${i + 1}. ${t}</span>`).join('')}</div>
    </div>
    <div style="flex:1"></div>
    ${check(['Ich kann einen Gedanken wie ein Detektiv prüfen.', 'Ich erkenne die schwarze und die rosa Brille.', 'Ich kann Fakten und Gedanken unterscheiden.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'In jedem Kopf gibt es eine Stimme, die mit dir redet. Manchmal ist sie wie ein strenger Kritiker, der dich klein macht. Manchmal redet sie alles schön. Sie kann aber auch wie ein guter Trainer sein: ehrlich und trotzdem auf deiner Seite. In diesem Kapitel lernst du die drei Stimmen kennen, setzt dich auf zwei Stühle und testest, ob ein Trainer-Satz dir hilft, länger durchzuhalten.', [
    ['4.1', 'Das Wandsitz-Experiment', meta(['uhr', '10 + 8 Min'], ['raum', 'Raum'], ['allein', 'allein'])],
    ['4.2', 'Kritiker, Schönredner oder Trainer?', meta(['uhr', '15 Min'], ['paar', 'zu zweit'])],
    ['4.3', 'Zwei Stühle', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['4.4', 'Der Freundes-Test und mein Trainer-Satz', meta(['uhr', '30 Min'], ['allein', 'allein'])],
  ], 'Wie rede ich mit mir selbst?', 'k4-kopf'));

  s.push(seite(4, `${merk('wand')}
    ${ueb('4.1', 'Das Wandsitz-Experiment', meta(['uhr', '10 + 8 Min'], ['raum', 'Raum'], ['allein', 'allein']))}
    <p class="lead">Du weißt aus Kapitel 3: Gedanken sind keine Fakten. Aber können Gedanken dir helfen, durchzuhalten? Das testest du zweimal: jetzt und am Ende der Stunde. Beim zweiten Mal hilft dir ein Trainer-Satz.</p>
    <div class="wand"><div style="height:52mm">${wandSvg()}</div>
      ${aktion('raum', 'So geht es', ['Rücken an die Wand, Füße schulterbreit, Knie im rechten Winkel. Wie auf einem unsichtbaren Stuhl.', 'Hände auf die Oberschenkel. Nicht abstützen!', 'Deine Lehrerin oder dein Lehrer startet die Uhr. Wer aufsteht, merkt sich die Sekunden.', 'Tut etwas weh, nicht nur anstrengend? Sofort aufhören.'])}</div>
    ${vorhersage('In Runde 2 halte ich …', ['kürzer', 'gleich lang', 'länger'])}
    <div class="runden2">
      <div style="background:var(--kz);color:var(--k)"><span class="rn">Runde 1 · jetzt</span><h3>Ohne besonderen Satz</h3>${feld('Ich habe gehalten:', 'Sekunden', 16)}
        <p style="color:var(--tinte);font-size:9.8pt;font-weight:700">Was hast du gedacht, als es schwer wurde? Kreuz an.</p>${tickliste(WAND_GEDANKEN, 2)}</div>
      <div style="background:var(--k);color:#fff"><span class="rn">Runde 2 · am Ende der Stunde</span><h3>Mit meinem Trainer-Satz</h3>${feld('Ich habe gehalten:', 'Sekunden', 16)}
        <p style="font-size:9.8pt">Wenn es schwer wird, sagst du dir im Kopf deinen Trainer-Satz von Seite ${S('trainer')}. Mit „du“ und deinem Namen, zum Beispiel: „Noch zehn Sekunden, Mia. Halt durch.“</p>
        ${ankreuzen('Runde 2 war:', ['länger', 'gleich', 'kürzer']).replace('class="ankreuzen"', 'class="ankreuzen" style="font-size:10pt;gap:4mm"')}</div>
    </div>
    ${wissen('Forscher haben Radfahrer zwei Wochen lang Trainer-Sätze üben lassen. Danach hielten sie bei einem harten Test deutlich länger durch (Blanchfield und andere, 2014). Ein Versuch ist noch kein Beweis: Auch Tagesform und Übung zählen. Spannend ist, was du merkst.')}
  `));

  s.push(seite(4, `${merk('stimmen')}
    ${ueb('4.2', 'Kritiker, Schönredner oder Trainer?', meta(['uhr', '15 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Wer redet hier? Drei Stimmen, die man im Kopf hört. Nur eine hilft dir wirklich weiter. Kreuzt zu zweit an. Achtung: Nicht alles, was nett klingt, ist ein Trainer.</p>
    <div class="stimmen">${STIMMEN.map(([e, t, b, f, z]) => `<div style="background:${z}"><span class="e">${e}</span><b style="color:${f}">${t}</b><span>${b}</span></div>`).join('')}</div>
    <table class="kt"><thead><tr><th></th><th></th>${STIMMEN.map(([e, t, , f]) => `<th style="color:${f}">${t}</th>`).join('')}</tr></thead><tbody>
      ${KST_SAETZE.map(([t], i) => `<tr><td class="n">${i + 1}</td><td>„${esc(t)}“</td>${STIMMEN.map(([, , , f]) => `<td class="c" style="color:${f}"><i></i></td>`).join('')}</tr>`).join('')}
    </tbody></table>
    <div class="zwei" style="align-items:end">
      ${sprecher(peep('k4-kritiker', 36), 'Das schaffst du eh nicht.', 16)}
      ${sprecher(peep('k4-trainer', 36), 'Das ist schwer. Probier es Schritt für Schritt.', 16)}
    </div>
    ${wissen('Ein guter Trainer sagt nicht „Du bist der Größte“. Er sagt ehrlich, was schiefging, und hilft dir, es beim nächsten Mal besser zu machen. Der Schönredner fühlt sich gut an, aber du lernst nichts.')}
  `));

  s.push(seite(4, `${merk('stuehle')}
    ${ueb('4.3', 'Zwei Stühle', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Zwei Stühle stehen sich gegenüber. Auf dem einen sitzt der Kritiker, auf dem anderen der Trainer. Du wechselst hin und her.</p>
    <div class="stuehle">
      <div style="background:#fbe3ea">${peep('k4-kritiker', 32)}<div><b style="color:#b23157">Stuhl 1: Kritiker</b><p>Lies die Kritiker-Karte vor. So streng, wie sie klingt.</p></div></div>
      <div style="background:#dcf2ec">${peep('k4-trainer', 32)}<div><b style="color:#0b6b59">Stuhl 2: Trainer</b><p>Setz dich um und antworte als Trainer: ehrlich, freundlich, mit einem nächsten Schritt.</p></div></div>
    </div>
    ${aktion('gruppe', `So geht es ${mat(M.kritiker)}`, ['Eine Person spielt, eine hilft mit Ideen, die anderen beobachten. Zu dritt beobachtet eine Person.', 'Zieht eine Situation und eine Kritiker-Karte. Die spielende Person geht auf Stuhl 1, dann auf Stuhl 2.', 'Wer beobachtet, kreuzt unten an, was der Trainer geschafft hat.', 'Dann wechseln die Rollen, bis jeder einmal auf beiden Stühlen war.'])}
    ${ideen('Trainer-Starthilfe:', [['💬', 'Das war schwer, weil …'], ['🔁', 'Nächstes Mal …'], ['⭐', 'Gut war schon, dass …'], ['🪜', 'Der erste Schritt ist …']])}
    <div class="beob"><h3>${ic('auge')} Beobachter-Liste: Der Trainer …</h3>
      <div class="reihen"><span></span><span class="k">Runde 1</span><span class="k">Runde 2</span><span class="k">Runde 3</span>${BEOBACHTER.map((t) => `<span>${esc(t)}</span><span><i></i></span><span><i></i></span><span><i></i></span>`).join('')}</div></div>
    ${ankreuzen('Der Trainer-Stuhl hat sich angefühlt:', ['gut', 'komisch', 'beides'])}
  `));

  s.push(seite(4, `${merk('freund')}
    ${ueb('4.4', 'Der Freundes-Test', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <div class="box voll"><p style="font-size:12.5pt;font-weight:700">Im wichtigsten Spiel der Saison verschießt du den entscheidenden Elfmeter.</p></div>
    <div class="freund">
      <div style="background:#f3f5f8;color:#b23157"><h4>Was sagst du zu <u>dir</u>? Kreuz an.</h4><div class="o">${ELFMETER.map((t) => `<span style="color:var(--tinte)"><i style="color:#b23157"></i>${t}</span>`).join('')}</div></div>
      <div style="background:var(--kz);color:var(--k)"><h4>Was sagst du zu deinem <u>besten Freund</u>, wenn ihm das passiert?</h4><div class="o">${ELFMETER.map((t) => `<span style="color:var(--tinte)"><i style="color:var(--k)"></i>${t}</span>`).join('')}</div></div>
    </div>
    ${ankreuzen('Bist du mit dir strenger als mit einem Freund?', ['ja', 'gleich', 'nein'])}
    ${wissen('Viele Menschen reden mit sich selbst viel härter als mit Freunden. Dabei hilft dir Freundlichkeit mit dir selbst, schneller wieder aufzustehen. Fachleute nennen das <b>Selbstmitgefühl</b>.')}
    ${aktion('herz', 'Die freundliche Hand · 1 Minute', 'Leg eine Hand auf die Brust oder auf den Arm. Atme langsam. Sag leise zu dir: „Das ist gerade schwer. Das passiert anderen auch. Was brauche ich jetzt?“')}
    ${fall('Ein Freund hat nicht gelernt und eine schlechte Note bekommen. Er sagt: „Ich bin halt dumm.“', 'Was braucht er von dir: Trost oder Ehrlichkeit?', ['Trost', 'Ehrlichkeit', 'zuerst das eine, dann das andere'], 'Ich sage:')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${peep('k4-freund', 44)}</div>
  `));

  s.push(seite(4, `${merk('trainer')}
    ${ueb('4.4', 'Mein Trainer-Satz', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    ${teil(1, 'Such dir einen Satz aus oder erfinde einen. Am besten mit „du“ und deinem Namen.')}
    <div class="kreis-chips">${TRAINER_SAETZE.map((t) => `<span>${t}</span>`).join('')}</div>
    <div class="trainerkarte"><h3>💪 Mein Trainer sagt:</h3><div class="l"></div><div class="l"></div></div>
    ${teil(2, 'Wann brauchst du deinen Trainer-Satz? Kreuz zwei an.')}
    ${tickliste(TRAINER_WANN, 3)}
    <div class="zwei" style="grid-template-columns:1fr 1fr">
      <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('karten')} Die Trainer-Karte ${mat(M.trainer)}</p><p>Schreib deinen Satz auf die kleine Karte und nimm sie mit.</p></div>
      <div class="box voll" style="background:var(--k);color:#fff"><p style="font-weight:700">${ic('uhr')} Jetzt: Runde 2</p><p>Zurück zum Wandsitz-Experiment auf Seite ${S('wand')}. Diesmal mit deinem Trainer-Satz.</p></div>
    </div>
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k4-balance', 40)}</div>
    ${check(['Ich erkenne Kritiker, Schönredner und Trainer.', 'Ich kann mit mir reden wie ein guter Trainer.', 'Ich habe einen Trainer-Satz, der zu mir passt.'])}
  `));
  s.push(zwickSeite('04', seite, merk('zwick'), M.zwick));
  return s.join('\n');
}


// ---------------------------------------------------------------- Material: jede Vorlage auf einer eigenen Seite
const MAT_CSS = `
.schild2 { flex: 1; display: flex; flex-direction: column; }
.schild2 > div { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5mm; text-align: center; border-bottom: 0.4mm dashed #8f9a94; padding: 8mm; }
.schild2 > div:last-child { border-bottom: 0; }
.schild2 .e { font-family: 'Noto Color Emoji'; font-size: 70pt; line-height: 1; }
.schild2 h1 { font-size: 46pt; }
.schild2 p { font-size: 15pt; max-width: 160mm; }
.bblatt { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8mm; text-align: center; border-radius: 6mm; }
.bblatt .sn { width: 52mm; height: 52mm; border-radius: 50%; color: #fff; display: grid; place-items: center; font: 700 100pt/1 'Bricolage'; }
.bblatt h1 { font-size: 46pt; }
.bblatt .anf { font: 700 26pt 'Bricolage'; }
.brillen-m { flex: 1; display: grid; grid-template-rows: repeat(3, 1fr); gap: 4mm; }
.brillen-m > div { display: grid; place-items: center; border-bottom: 0.4mm dashed #8f9a94; position: relative; }
.brillen-m > div:last-child { border-bottom: 0; }
.brillen-m .stab { position: absolute; right: 2mm; bottom: 6mm; font-size: 8.5pt; color: var(--leise); }
.tk-raster { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(4, 1fr); border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.tk-raster > div { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 5mm 6mm; display: flex; flex-direction: column; gap: 2.4mm; justify-content: center; }
.tk-raster h2 { font-size: 15pt; color: var(--k); display: flex; gap: 2mm; align-items: center; }
.tk-raster .fr { display: flex; gap: 2mm; align-items: center; font-size: 10.5pt; font-weight: 700; }
.tk-raster .fr .e { font-family: 'Noto Color Emoji'; font-size: 13pt; }
.tk-raster .l { border-bottom: 0.4mm solid var(--linie); height: 9mm; }
.tk-raster .leise { font-size: 8.5pt; color: var(--leise); }
`;

function material() {
  const b = [];
  const k = (key) => [MI[key].kap, MI[key].code, MI[key].titel, minfo(key)];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  // M1 Denkfallen-Karten (6, groß)
  b.push(mraster(...k('fallen'), DENKFALLEN.map(([e, w, s2]) => karte('Denkfalle', vi[0], vi[1], 'Übung 1.4', { e, w, s: s2 })), 2));
  // M2 Gedanken-Karten (12)
  b.push(mraster(...k('gedanken'), GEDANKEN_KARTEN.map(([w]) => karte('Gedanke', vi[0], vi[1], 'Fallen-Schnapp', { w: '„' + w + '“' }, 'text'))));
  // M3 Geheime Gedanken (5 + eine leere, zwei Sätze für 4–5 Personen)
  const sz = SZENE.map(([w]) => karte('geheimer Gedanke', gr[0], gr[1], 'Übung 2.1', { e: '💭', w: '„' + w + '“' }, 'text'));
  b.push(mraster(...k('szene'), [...sz, leerkarte('geheimer Gedanke', gr[0], gr[1], 'eigener Gedanke'), ...sz, leerkarte('geheimer Gedanke', gr[0], gr[1], 'eigener Gedanke')]));
  // M4 Situationskarten (8 + 4 leere)
  b.push(mraster(...k('situationen'), [...KETTE_KARTEN.map((w) => karte('Situation', gr[0], gr[1], 'Gedanken-Kette', { w }, 'text')), ...Array(4).fill(leerkarte('Situation', gr[0], gr[1], 'eigene Situation'))]));
  // M5 Bodenblätter A, B, C (je eine Seite)
  [['Situation', '#5b6474', '#f3f5f8', 'Was ist passiert?'], ['Gedanke', '#0e8a73', '#dcf2ec', 'Was denke ich?'], ['Gefühl und Handlung', '#d4446c', '#fbe3ea', 'Wie fühle ich mich? Was tue ich?']].forEach(([t, f, z, sub], i) =>
    b.push(mseite(MI.boden.kap, MI.boden.code, `${MI.boden.titel} · ${'ABC'[i]}`, minfo('boden'), `<div class="bblatt" style="background:${z}"><span class="sn" style="background:${f}">${'ABC'[i]}</span><h1 style="color:${f}">${t}</h1><span class="anf">${sub}</span></div>`)));
  // M6 Fall- und Rollenkarten
  const rolle = ([e, w, s2]) => karte('Rolle', or[0], or[1], 'Gericht', { e, w, s: s2 });
  b.push(mraster(...k('gericht'), [...FAELLE.map((w) => karte('Fall', or[0], or[1], 'Gericht', { e: '⚖️', w: '„' + w + '“' }, 'text')), ...ROLLEN.map(rolle), leerkarte('Fall', or[0], or[1], 'eigener Fall'), rolle(ROLLEN[3])]));
  // M7 Brillen
  b.push(mseite(...k('brillen'), `<p style="font-size:10pt;color:var(--leise)">Ausschneiden und an einen Stab oder Strohhalm kleben. Wer will, schneidet die Gläser aus. Die Rückseite bleibt leer.</p><div class="brillen-m">${BRILLEN.map(([f, , t], i) => `<div>${brilleSvg(f, t, i === 0)}</div>`).join('')}</div>`));
  // M8 Schilder Fakt / Gedanke
  b.push(mseite(...k('schilder'), `<div class="schild2"><div style="background:#eef4fb"><span class="e">📏</span><h1 style="color:#2f7fbf">Fakt</h1><p>Das kann man sehen, zählen oder beweisen. Eine Kamera könnte es filmen.</p></div><div style="background:#fbe3ea"><span class="e">💭</span><h1 style="color:#b23157">Gedanke</h1><p>Eine Meinung, eine Vermutung, ein Urteil.</p></div></div>`));
  // M9 Taschenkarten Gedanken-Check (8)
  const tk = `<div><h2>🔍 Mein Gedanken-Check</h2>${CHECK_FRAGEN.map(([e, t], i) => `<span class="fr"><span class="e">${e}</span>${i + 1}. ${t}</span>`).join('')}<span class="leise">Kompass #04 · Gedanken sind keine Tatsachen.</span></div>`;
  b.push(mseite(...k('check'), `<div class="tk-raster">${tk.repeat(8)}</div>`));
  // M10 Kritiker-Karten und Situationen
  b.push(mraster(...k('kritiker'), [...KRITIKER_KARTEN.map((w) => karte('Kritiker', ro[0], ro[1], 'Stuhl 1', { e: '😠', w: '„' + w + '“' }, 'text')), ...STUHL_SIT.map((w) => karte('Situation', ro[0], ro[1], 'Zwei Stühle', { w }, 'text'))]));
  // M11 Trainer-Karten (8)
  const tr = `<div><h2>💪 Mein Trainer sagt:</h2><span class="l"></span><span class="l"></span><span class="leise">Kompass #04 · Ehrlich, freundlich, mit einem nächsten Schritt.</span></div>`;
  b.push(mseite(...k('trainer'), `<div class="tk-raster">${tr.repeat(8)}</div>`));
  b.push(...zwickBlaetter(minfo('zwick'), MI.zwick));
  return b.join('\n');
}


// ---------------------------------------------------------------- Kleines Lehrerheft: eine Seite je Doppelstunde
const { lseite, lband } = lehrerRahmen({ nr: '04', thema: 'Gedanken', KAP, kopfText: 'Lehrerheft' });
const LH_CSS = `
.l-kap { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.l-kap > div { border-radius: 3mm; padding: 2.4mm 3.4mm; background: var(--kz); font-size: 9pt; }
.l-kap b { font: 700 11pt 'Bricolage'; color: var(--k); display: block; margin-bottom: .6mm; }
.l-druck2 { columns: 2; column-gap: 6mm; font-size: 8.6pt; } .l-druck2 > div { break-inside: avoid; padding: .7mm 0; border-bottom: 0.25mm solid var(--linie); } .l-druck2 span { color: var(--leise); }
.l-loes { columns: 2; column-gap: 6mm; font-size: 8.6pt; } .l-loes li { break-inside: avoid; }
.l-loes i { color: var(--k); }
`;
const mc = (key) => mcode(M[key]);
function lehrerheft() {
  const p = [];
  p.push(lseite(null, `
    <div class="l-deckel"><span class="kicker">Kompass · Heft #04 · Lehrerheft · Fassung 7</span><h1>Gedanken · vier Doppelstunden</h1>
      <p>Vier Kapitel, je 100 Minuten. Gebaut für Gruppen von 3 bis 5 Jugendlichen, geht auch mit bis zu 12. Die Jugendlichen bemerken ihre Gedanken, erleben in Experimenten, wie Gedanken wirken, prüfen sie wie Detektive und üben eine innere Trainer-Stimme. Alles, was Sie drucken, steht im Material-Heft (M1, M2 …). Dieselbe Nummer steht im Schülerheft bei der Übung.</p></div>
    <div class="l-kap">
      <div style="${kv(1)}"><b>1 · Was denke ich?</b>Gedanken-Zähler · Experiment rosa Elefant · Gedanken-Zug mit Alltags-Trick · Fallen-Schnapp mit Denkfallen · Meine Falle und mein Ausweg</div>
      <div style="${kv(2)}"><b>2 · Gedanke, Gefühl, Handlung</b>Eine Situation, fünf Gedanken (vier Darstellungsarten) · Gedanken-Kette auf dem Boden · Pendel-Experiment · Atemzüge zählen</div>
      <div style="${kv(3)}"><b>3 · Gedanken prüfen</b>Gedanken vor Gericht · Brillen-Runde · Fakt oder Gedanke? mit Fakten-Übersetzer · Gedanken-Check mit Taschenkarte</div>
      <div style="${kv(4)}"><b>4 · Mein innerer Trainer</b>Wandsitz-Experiment in zwei Runden · Kritiker, Schönredner oder Trainer? · Zwei Stühle · Freundes-Test · Trainer-Satz und Trainer-Karte</div>
    </div>
    <div class="l-box weiss"><h3>Drucken (für eine Gruppe von 4 bis 5)</h3>
      <div class="l-druck2">${MATERIAL.map(([key, titel, ub, , , info]) => `<div>${mc(key)} <b>${titel}</b> <span>· ${ub} · ${info.split(' · ')[0]}</span></div>`).join('')}</div></div>
    <div class="l-zwei">
      ${lbox('Damit sich alle trauen', ['Niemand muss eigene Gedanken laut sagen. In den Szenen und Spielen werden Karten gespielt, keine eigenen Erlebnisse.', 'Eigene Gedanken (S. ' + S('elefant') + ', ' + (S('fallen') + 1) + ', ' + S('check') + ') bleiben im Heft. Die Hefte werden nicht eingesammelt.', 'Sehr harte Selbsturteile („Ich bin nichts wert“, „Es wäre besser ohne mich“): nicht in der Gruppe bearbeiten, nach der Stunde allein ansprechen, den SePAS einbeziehen.'], 'warn')}
      ${lbox('Kleine Gruppe (3 Personen)', ['Fallen-Schnapp und Fakt oder Gedanke: Sie spielen mit.', 'Szene: Jeder spielt zwei Karten, die anderen raten.', 'Gericht und Brillen-Runde: genau drei Rollen. Bei 4–5 kommt ein Zeuge dazu.', 'Zwei Stühle: Spieler, Ideengeber, Beobachter. Partnerübungen: eine Person arbeitet mit Ihnen.'])}
    </div>`));

  // Kapitel 1
  p.push(lseite(1, `${lband(1, `Doppelstunde · 100 Min<br>Heft S. 2–${S('fallen') + 1}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen bemerken, wie viele Gedanken kommen und gehen, erleben, dass Wegdrücken nicht funktioniert, üben, Gedanken vorbeiziehen zu lassen, und erkennen sechs Denkfallen, auch in ihren eigenen Gedanken.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Stoppuhr mit Sekunden', 'Gedanken-Zug zum Vorlesen (Lehrerheft S. 6)', 'Eine eigene Denkfalle als Beispiel (z. B. „Wahrsagen“ vor einem Elterngespräch)'])}${lbox('Drucken', [`${mc('fallen')} Denkfallen-Karten · ${mc('gedanken')} Gedanken-Karten: ein Satz pro Gruppe`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite vorlesen.`, 'S. 2'],
      ['3–15', `<b>1.1 Gedanken-Zähler.</b> Vorhersage, Versuch 1 (1 Min), Versuch 2 mit den drei Spalten (1 Min), ankreuzen. ${lsag('Gedanken kommen von allein. Niemand bestellt sie.')}`, `S. ${S('zaehler')}`],
      ['15–30', `<b>1.2 Rosa Elefant.</b> Runde 1 wegdrücken (1 Min), Runde 2 weiterziehen lassen (1 Min). Striche und Anstrengung vergleichen, dann still die eigenen Gedanken ankreuzen. ${lsag('Kaum jemand schafft eine Minute ohne Elefant. Wegdrücken klappt nicht. Was klappt besser?')}`, `S. ${S('elefant')}`],
      ['30–50', `<b>1.3 Gedanken-Zug.</b> Vorlesen (ca. 4 Min), dann drei Wagen beschriften oder zeichnen. Danach die zwei Sätze leise ausprobieren. ${lsag('Ich habe gerade den Gedanken, dass … Damit steigst du aus dem Wagen aus.')}`, `S. ${S('zug')}`],
      ['50–72', `<b>1.4 Fallen-Schnapp.</b> Sie stellen die sechs Fallen mit je einem Beispiel vor (5 Min). Zwei Runden mit 12 Karten, Sie zeigen mit. Bei Uneinigkeit: je ein Satz, warum.`, `S. ${S('fallen')}`],
      ['72–90', `<b>Im Heft:</b> acht neue Sätze allein (6 Min), Auflösung (4 Min), dann still: Meine Falle und meine Ausweg-Frage (6 Min).`, `S. ${S('fallen') + 1}`],
      ['90–100', `<b>Kapitel-Check.</b>`, `S. ${S('fallen') + 1}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Den Gedanken-Zug kürzer vorlesen (2 Min). Fallen-Schnapp nur eine Runde mit 8 Karten.')}${lbox('Darauf achten', 'Beim rosa Elefanten zählt jeder nur für sich, nichts wird verglichen. Bei den Fallen gibt es oft zwei richtige Antworten: Die Begründung zählt mehr als die Lösung.', 'warn')}</div>
    ${lbox('Lösungen', `<p><b>Fallen-Schnapp (Karten ${mc('gedanken')}):</b> ${GEDANKEN_KARTEN.map(([t, f], i) => `${i + 1} <i>${f}</i>`).join(' · ')}</p><p><b>Im Heft:</b> ${FALLEN_HEFT.map(([t, a, b2], i) => `${i + 1} <i>${a}</i>${b2 ? ` (auch ${b2})` : ''}`).join(' · ')}</p>`, 'leise')}`));

  // Kapitel 2
  p.push(lseite(2, `${lband(2, `Doppelstunde · 100 Min<br>Heft S. ${S('szene') - 1}–${S('atem')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, dass derselbe Anlass mit verschiedenen Gedanken zu verschiedenen Gefühlen und Handlungen führt (ABC), finden zu einer Situation einen anderen Gedanken und sehen im Experiment, dass Gedanken direkt auf den Körper wirken.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Platz für die Szene (ein „Gang“) und für drei Bodenblätter', 'Pro Person ein Pendel: 25 cm Faden, eine Büroklammer (Lehrerheft S. 7)', 'Papier und Stifte für das Wetter-Bild', 'Uhr für fünf Minuten Atemzählen'])}${lbox('Drucken', [`${mc('szene')} geheime Gedanken: ein Satz pro Gruppe`, `${mc('situationen')} Situationskarten · ${mc('boden')} Bodenblätter A, B, C`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('szene') - 1}`],
      ['3–28', `<b>2.1 Eine Situation, fünf Gedanken.</b> Situation vorlesen. Reihum: Karte ziehen, Art wählen (Standbild, Szene, ein Satz, Wetter-Bild), die anderen raten. Danach Tabelle im Heft. ${lsag('Gleiche Situation, anderer Gedanke, anderes Gefühl.')}`, `S. ${S('szene')}`],
      ['28–53', `<b>2.2 Gedanken-Kette.</b> Sie gehen die erste Kette vor. Dann geht jeder mindestens eine Kette mit einer Situationskarte. Zum Schluss die eigene Kette im Heft.`, `S. ${S('kette')}`],
      ['53–70', `<b>2.3 Pendel.</b> Vorhersage ankreuzen, dann drei Runden zu 30 Sekunden. Sie sagen die Richtung an und zählen leise. Dann Gedanken und Körper verbinden. ${lsag('Niemand hat das Pendel absichtlich bewegt. Und doch hat dein Gedanke etwas getan.')}`, `S. ${S('pendel')}`],
      ['70–90', `<b>2.4 Atemzüge zählen.</b> Kurz erklären, fünf Minuten, Sie sagen Start und Ende. Danach Striche eintragen und zwei Situationen ankreuzen. ${lsag('Abschweifen ist kein Fehler. Das Zurückkommen ist die Übung.')}`, `S. ${S('atem')}`],
      ['90–100', `<b>Kapitel-Check.</b>`, `S. ${S('atem')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Bei der Szene nur drei Karten. Bei der Gedanken-Kette nur eine Situation pro Person; die eigene Kette zu Hause.')}${lbox('Darauf achten', 'In der Szene spielt niemand ein eigenes Erlebnis. Beim Atemzählen dürfen alle die Augen offen lassen. Wessen Pendel sich nicht bewegt, hat nichts falsch gemacht.', 'warn')}</div>
    ${lbox('Lösungshinweise', `<b>Szene:</b> ${SZENE.map(([g, f]) => `„${esc(g)}“ → oft <i>${f}</i>`).join(' · ')}. Andere Gefühle sind möglich, wenn sie begründet werden.<br><b>Gedanke und Körper:</b> Prüfung → Bauchweh oder Herzklopfen · alle schauen → rote Wangen · Pizza → Wasser im Mund · Spinne → Herzklopfen · Ferien → Kribbeln und Lächeln.`, 'leise')}`));

  // Kapitel 3
  p.push(lseite(3, `${lband(3, `Doppelstunde · 100 Min<br>Heft S. ${S('gericht') - 1}–${S('check')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen prüfen belastende Gedanken anhand von Beweisen, unterscheiden schwarzseherische, schönfärberische und realistische Sichtweisen, trennen Fakten von Bewertungen und prüfen einen eigenen Gedanken mit drei Fragen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Zwei Raumseiten für Fakt und Gedanke', 'Scheren und Kleber, Stäbe oder Strohhalme für die Brillen'])}${lbox('Drucken', [`${mc('gericht')} Fall- und Rollenkarten · ${mc('brillen')} Brillen auf Karton`, `${mc('schilder')} Schilder Fakt und Gedanke · ${mc('check')} Taschenkarten: eine pro Person`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('gericht') - 1}`],
      ['3–38', `<b>3.1 Gedanken vor Gericht.</b> Erster Fall gemeinsam (10 Min), jeder schreibt sein Urteil (5 Min). Dann weitere Fälle mit wechselnden Rollen (18 Min). ${lsag('Ein Gefühl ist kein Beweis. Ein Fakt schon.')}`, `S. ${S('gericht')}`],
      ['38–58', `<b>3.2 Brillen-Runde.</b> Sie zeigen die drei Brillen mit einem Beispiel. Dann wandern die Brillen, bis jede Situation einen Detektiv-Gedanken hat. Jeder schreibt ihn ins Heft.`, `S. ${S('brillen')}`],
      ['58–75', `<b>3.3 Fakt oder Gedanke?</b> Sie lesen die zwölf Sätze unten vor, alle laufen. Bei den kniffligen Sätzen kurz fragen: Warum? Danach der Fakten-Übersetzer im Heft.`, `S. ${S('fakt')}`],
      ['75–92', `<b>3.4 Gedanken-Check.</b> Still an einem eigenen Gedanken, vorher und nachher einschätzen. Dann Taschenkarte verteilen. ${lsag('Der Gedanke muss nicht verschwinden. Es reicht, wenn er etwas leichter wird.')}`, `S. ${S('check')}`],
      ['92–100', `<b>Kapitel-Check.</b>`, `S. ${S('check')}`],
    ])}
    ${lbox('Sätze für „Fakt oder Gedanke?“ (nur Sie lesen sie vor)', `<ol class="l-liste l-loes">${FAKT_GEDANKE.map(([t, l, h]) => `<li>${esc(t)} <i>${l === 'F' ? 'Fakt' : 'Gedanke'}${h ? ': ' + esc(h) : ''}</i></li>`).join('')}</ol>`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Beim Gericht nur der erste Fall. Fakt oder Gedanke mit acht Sätzen. Den Gedanken-Check zu Hause.')}${lbox('Darauf achten', 'Ziel ist realistisches, nicht positives Denken: Auch die rosa Brille ist eine Falle. Beim eigenen Gedanken-Check niemanden zum Vorlesen drängen.', 'warn')}</div>
    ${lbox('Lösungen', `<b>Erster Fall:</b> dafür 1, 5 · dagegen 2, 4, 6, 7 · kein Beweis 3, 8. Satz 7 ist ein Beweis dagegen: Die schlechte Note hat einen anderen Grund als Dummheit. <b>Detektiv-Beispiele:</b> ${BRILLEN_SIT.map(([, , , , d]) => `„${esc(d)}“`).join(' · ')}`, 'leise')}`));

  // Kapitel 4
  p.push(lseite(4, `${lband(4, `Doppelstunde · 100 Min<br>Heft S. ${S('wand') - 1}–${S('trainer')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen unterscheiden abwertende, schönredende und hilfreiche innere Stimmen, üben eine ehrliche, ermutigende Trainer-Stimme und testen sie am eigenen Durchhalten.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Eine freie Wand für alle, Uhr mit Sekunden', 'Zwei Stühle pro Gruppe, gegenüber', 'Ihr eigener Trainer-Satz als Beispiel'])}${lbox('Drucken', [`${mc('kritiker')} Kritiker-Karten und Situationen: ein Satz pro Gruppe`, `${mc('trainer')} Trainer-Karten: eine pro Person`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('wand') - 1}`],
      ['3–13', `<b>4.1 Wandsitz, Runde 1.</b> Haltung zeigen, Vorhersage, alle gleichzeitig. Sie rufen alle 10 Sekunden die Zeit. Danach Gedanken ankreuzen.`, `S. ${S('wand')}`],
      ['13–28', `<b>4.2 Drei Stimmen.</b> Paare kreuzen an, dann Auflösung. ${lsag('Nett ist nicht dasselbe wie hilfreich. Der Trainer ist ehrlich und zeigt einen Schritt.')}`, `S. ${S('stimmen')}`],
      ['28–53', `<b>4.3 Zwei Stühle.</b> Sie spielen es einmal vor. Dann Runden, bis jeder auf beiden Stühlen war. Beobachter kreuzen an.`, `S. ${S('stuehle')}`],
      ['53–68', `<b>4.4 Freundes-Test.</b> Allein ankreuzen, Handzeichen: Wer ist mit sich strenger? Dann die freundliche Hand (1 Min).`, `S. ${S('freund')}`],
      ['68–82', `<b>Trainer-Satz.</b> Satz wählen oder erfinden, Trainer-Karte ausfüllen.`, `S. ${S('trainer')}`],
      ['82–92', `<b>Wandsitz, Runde 2</b> mit Trainer-Satz im Kopf, dann vergleichen. ${lsag('Bei wem war es anders? Was hast du diesmal gedacht?')}`, `S. ${S('wand')}`],
      ['92–100', `<b>Kapitel-Check.</b>`, `S. ${S('trainer')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Bei den zwei Stühlen nur zwei Runden. Die freundliche Hand weglassen. Das Wandsitz-Experiment nie weglassen: Runde 2 ist der Abschluss.')}${lbox('Darauf achten', 'Wandsitz: Knie nicht weiter als 90° beugen, bei Schmerz sofort aufhören, wer Knie- oder Rückenprobleme hat, misst die Zeit. Ergebnisse nicht vergleichen, jeder misst sich selbst. Bei sehr harten Kritiker-Sätzen über sich selbst später nachfragen.', 'warn')}</div>
    ${lbox('Lösung: Kritiker, Schönredner oder Trainer?', `${KST_SAETZE.map(([t, l], i) => `${i + 1} <i>${{ K: 'Kritiker', S: 'Schönredner', T: 'Trainer' }[l]}</i>`).join(' · ')}. Satz 3 klingt hart, ist aber ein Trainer: ehrlich und mit einem nächsten Schritt.`, 'leise')}`));

  // Zum Vorlesen
  p.push(lseite(1, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Der Gedanken-Zug</h1><span class="unter">Kapitel 1 · Übung 1.3 · Heft S. ${S('zug')}</span></div><span class="info">langsam lesen<br>bei … 4–5 Sekunden Pause</span></div>
    <div class="l-text">${ZUG_TEXT.map((z) => `<p>${esc(z)}</p>`).join('')}</div>`));
  p.push(lseite(2, `<div class="l-band"><span class="nr">2</span><div><h1>Das Pendel-Experiment vorbereiten</h1><span class="unter">Kapitel 2 · Übung 2.3 · Heft S. ${S('pendel')}</span></div><span class="info">5 Min<br>vor der Stunde</span></div>
    ${lbox('So bauen Sie die Pendel', ['Pro Person etwa 25 cm Nähgarn oder dünner Faden und eine Büroklammer. Ein Ring oder eine Mutter geht auch.', 'Klammer an ein Ende knoten. Fertig. Ein Gummiband hält die Pendel für die nächste Klasse zusammen.', 'Probieren Sie es vorher selbst: Halten Sie die Hand still und denken Sie nur „im Kreis“.'])}
    <div class="l-zwei">${lbox('Wenn sich nichts bewegt', ['Faden länger lassen, Ellbogen aufstützen.', 'Auf die Klammer schauen, nicht auf die Finger.', 'Länger warten: Bei manchen dauert es eine Minute. Bei einigen klappt es gar nicht. Auch das ist ein Ergebnis.'])}${lbox('Danach fragen', ['Wer hat die Hand absichtlich bewegt? Wer nicht?', 'Welcher Gedanke bewegt dich im Alltag, ohne dass du es merkst?', 'Was passiert mit deinem Körper, wenn du denkst: „Das schaffe ich nie“?'])}</div>
    ${lbox('Achtung, Aberglaube', 'Mit Pendeln wird auch „die Zukunft vorhergesagt“. Das Experiment zeigt, warum das nicht geht: Das Pendel antwortet, was die Person denkt.', 'warn')}
    <div style="flex:1"></div>
    ${lbox('Hintergrund', 'Gedanken-Zähler: Gedankenwandern etwa die Hälfte der wachen Zeit (Killingsworth, Gilbert 2010). Rosa Elefant: „weißer Bär“, Unterdrückung macht Gedanken häufiger (Wegner 1987). Gedanken-Zug und „Ich habe den Gedanken, dass …“: Defusion aus der Akzeptanz- und Commitment-Therapie (Hayes). Denkfallen: kognitive Verzerrungen (Beck, Burns). Gedanken-Kette: ABC-Modell (Ellis). Pendel: ideomotorischer Effekt (Carpenter 1852). Gericht: Trial-Based Cognitive Therapy (de Oliveira). Fakt oder Gedanke: Beobachtung und Bewertung trennen. Drei Stimmen und Selbstgespräch: Selbstinstruktion (Meichenbaum), Selbstgespräch im Sport (Hatzigeorgiadis u. a. 2011), Durchhalten mit Trainer-Sätzen (Blanchfield u. a. 2014), Selbstgespräch mit Namen (Kross u. a. 2014). Freundes-Test und freundliche Hand: Selbstmitgefühl (Neff).', 'leise')}`));
  p.push(zwickLehrer('04', lseite, S('zwick'), M.zwick));
  return p.join('\n');
}

// ---------------------------------------------------------------- Ausgabe
heft(); MARKEN = { ...NEU };   // erster Durchlauf: Seitenzahlen sammeln
const HEFT_HTML = heft();
await ausgeben(ZIEL, [
  ['Kompass-04-Gedanken-Heft', 'Kompass #04 Gedanken · Heft', HEFT_CSS + GED_CSS + MPILL_CSS + ZWICK_CSS, HEFT_HTML],
  ['Kompass-04-Gedanken-Lehrerheft', 'Kompass #04 Gedanken · Lehrerheft', LEHRERHEFT_CSS + LH_CSS, lehrerheft()],
  ['Kompass-04-Gedanken-Material', 'Kompass #04 Gedanken · Material', MATERIAL_CSS + MAT_CSS, material()],
], { heft: '04-gedanken' });
