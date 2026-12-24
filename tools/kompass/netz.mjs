// KOMPASS #07 „Netz“ – Fassung 6 (8.12.2026, Feedback der Lehrperson zu #01): Schülerheft, kleines Lehrerheft und Material (jede Vorlage auf eigener Seite, Nummer M1 …), je auf Deutsch, Französisch und Englisch.
//   Neu in Fassung 6: Pling-Experiment mit drei Runden (Ruhe · Plings · Ruhe, damit Übung den Effekt nicht verdeckt) und Lern-Ecke, Welle mit „Wann kommt meine Welle?“,
//   „Der halbe Screenshot“ statt Stille Post (klappt zu dritt; ganze Screenshots zum Aufdecken), Faktencheck mit weniger offensichtlichen Beiträgen,
//   Stimmungs-Experiment in drei Runden (Text · Emoji · Stimme) für Gruppen von 3 bis 5, Ecken mit Wechsel-Frage, Chat-Theater statt Wollknäuel (kein „etwas Nettes sagen“),
//   Profil-Check, „Knack Skys Passwort“, Netz-Pakt als Ticket mit Wenn-dann-Plan und 14 Tagen zum Abhaken.
// Vier Kapitel à Doppelstunde: 1 Ich im Netz · 2 Echt oder fake? · 3 Miteinander im Netz · 4 Sicher unterwegs
//   node tools/kompass/netz.mjs [<zielordner>]        (Standard: offline/kompass; Sprachen siehe ausgeben() in basis.mjs)
// Stil, Bausteine und Ausgabe: basis.mjs. Figuren: peeps-netz.json (Open Peeps, CC0).
import { join } from 'node:path';
import { HIER, esc, fall, matrix, satzzeile, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, skala, rahmen, HEFT_CSS, ausgeben, karte, leerkarte,
  mat, MPILL_CSS, MATERIAL_CSS, mseite, mraster, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox, mcode } from './basis.mjs';
import { IPAD_BOX } from './zwickmuehlen.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-netz.json');
const KAP = kapitel({
  1: ['Ich im Netz', 'Was das Handy mit mir macht'],
  2: ['Echt oder fake?', 'Prüfen statt glauben'],
  3: ['Miteinander im Netz', 'Fair chatten, helfen statt zuschauen'],
  4: ['Sicher unterwegs', 'Meine Daten, meine Grenzen'],
});
const { seite, opener, deckel, zuruecksetzen, seitenNr } = rahmen({ nr: '07', thema: 'Netz', KAP, peep });
function zufall(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Seitenzahlen im Heft: merk('x') auf einer Seite, S('x') liefert sie (zwei Durchläufe)
let MARKEN = {}, NEU = {};
const merk = (k) => { NEU[k] = seitenNr() + 1; return ''; };
const S = (k) => MARKEN[k] ?? '?';

// Material: Reihenfolge = Reihenfolge im Kurs
const MATERIAL = [
  ['linie', 'Schilder „Handy-Linie“', '1.1', 'linie', 1, 'an die zwei Enden einer Linie am Boden legen'],
  ['echt', 'Schilder „Echt“ und „Erfunden“', '2.1', 'echt', 2, 'an zwei Seiten des Raums hängen'],
  ['shots', 'Ganze Screenshots zum Aufdecken', '2.2', 'shot', 2, 'ausschneiden · erst nach dem Raten zeigen'],
  ['beitraege', 'Beitrags-Karten A–F', '2.3', 'fakten', 2, 'ein Satz pro Gruppe · ausschneiden'],
  ['stimmung', 'Stimmungs-Karten', '3.1', 'stimmung', 3, 'zwei Sätze pro Gruppe · ausschneiden'],
  ['chat', 'Chat-Karten', '3.2', 'ampel', 3, 'ein Satz pro Gruppe · ausschneiden · zum Sortieren'],
  ['ecken', 'Schilder „Vier Ecken“', '3.3', 'zuschauen', 3, 'in vier Ecken des Raums hängen'],
];
const M = Object.fromEntries(MATERIAL.map(([k], i) => [k, 'M' + (i + 1)]));
const MI = Object.fromEntries(MATERIAL.map((x, i) => [x[0], { code: 'M' + (i + 1), titel: x[1], ueb: x[2], marke: x[3], kap: x[4], info: x[5] }]));
const minfo = (k) => `Übung ${MI[k].ueb} · Heft S. ${S(MI[k].marke)} · ${MI[k].info}`;

// ---------------------------------------------------------------- Inhalte
const LINIE = ['Am Morgen schaue ich als Erstes aufs Handy.', 'Wenn mein Handy vibriert, schaue ich sofort nach.', 'Beim Scrollen vergesse ich oft die Zeit.', 'Ohne Handy werde ich unruhig.', 'Nachts liegt mein Handy nicht in meinem Zimmer.', 'Im Netz habe ich schon echte Freunde gefunden.'];
const MOMENTE = ['eine Stunde lang Videos scrollen', 'mit einem Freund chatten', 'Fotos von anderen anschauen, die perfekt aussehen', 'mit Freunden online zocken', 'mit einem Tutorial etwas Neues lernen', 'bis spät in die Nacht am Handy sein'];
const WELLE = ['Der Drang kommt', 'er wird stärker', 'ganz oben', 'er wird schwächer', 'vorbei'];
const PLINGS = ['Pling! Lena hat dein Foto geliket.', 'Pling! Mama: Wann kommst du heute nach Hause?', 'Pling! Jonas hat dich in einem Video markiert.', 'Pling! 3 neue Nachrichten in der Klassengruppe.', 'Pling! Noah: Hast du die Hausaufgaben?', 'Pling! Dein Spiel: Deine Belohnung wartet!', 'Pling! Aylin hat dir ein Video geschickt.', 'Pling! Dein Paket kommt heute.'];
const HANDY_ORT = ['neben mir, mit Ton', 'neben mir, lautlos', 'in der Tasche', 'in einem anderen Raum'];
const LERN_IDEEN = [['🔕', 'Mitteilungen aus'], ['🚪', 'Handy in einen anderen Raum'], ['⏱️', '25 Minuten lernen, dann 5 Minuten Handy'], ['🧑‍🤝‍🧑', 'jemand hebt mein Handy auf']];
const WELLE_WANN = [['🛏️', 'abends im Bett'], ['📚', 'bei den Hausaufgaben'], ['🍽️', 'beim Essen'], ['🏫', 'im Unterricht'], ['🗣️', 'wenn jemand mit mir redet'], ['😴', 'wenn mir langweilig ist']];
const SURF = [['🌊', 'dreimal atmen und warten'], ['🔄', 'Handy umgedreht weglegen'], ['🧠', '„Das ist nur der Drang.“'], ['🏃', 'aufstehen, etwas anderes tun']];

const SCHLAGZEILEN = [['In Finnland gibt es eine Meisterschaft im Handy-Weitwurf.', 'E'], ['Ein Handy-Akku hält länger, wenn man ihn immer erst bei 0 % auflädt.', 'F'], ['Ein Mann hat im Jahr 2010 zwei Pizzas für 10 000 Bitcoin gekauft.', 'E'], ['Wombats machen Kot in Würfelform.', 'E'], ['Die Chinesische Mauer kann man vom Mond aus mit bloßem Auge sehen.', 'F'], ['Ein Tag auf der Venus dauert länger als ein Jahr auf der Venus.', 'E'], ['Goldfische können sich nur drei Sekunden lang etwas merken.', 'F'], ['Wer sein Handy kurz in die Mikrowelle legt, lädt es schneller.', 'F'], ['Bananen sind ein kleines bisschen radioaktiv.', 'E'], ['Verschluckter Kaugummi bleibt sieben Jahre im Magen.', 'F']];
// 2.2 Der halbe Screenshot: Ausschnitt (im Heft) und ganzer Chat (Material, zum Aufdecken)
const SHOTS = [
  { chat: 'Klasse 7B', vor: [['Noah', 'Ich hab das letzte Stück Kuchen gegessen 😇']], aus: [['Aylin', 'Ich hasse dich so sehr 😤']], nach: [['Aylin', 'Morgen bringst du mir einen neuen mit 😂']], o: ['Die zwei haben Streit.', 'Das ist Spaß.', 'Kann ich nicht wissen.'], loes: 'Spaß unter Freunden.' },
  { chat: 'Jungs 7B', vor: [['Tim', '📷 Foto von Lenas Haaren, heimlich im Bus gemacht']], aus: [['Ben', 'Haha, coole Frisur 😂']], nach: [['Jonas', 'Schick das in die andere Gruppe 😂😂']], o: ['Ein Kompliment.', 'Jemand wird ausgelacht.', 'Kann ich nicht wissen.'], loes: 'Lena wird ausgelacht, ohne es zu wissen.' },
  { chat: 'Klasse 7B', vor: [['Herr Weber', 'Schreibt einen Satz für unser Plakat „Mein Traumtag“.']], aus: [['Mia', 'Morgen ist schulfrei! 🎉']], nach: [['Lina', 'Und Pizza für alle 🍕']], o: ['Morgen ist wirklich frei.', 'Ein Wunsch, kein Fakt.', 'Kann ich nicht wissen.'], loes: 'Ein Satz für ein Plakat. Weitergeschickt wird er zum Gerücht.' },
];
const SHOT_FRAGEN = [['💬', 'Was stand davor und danach?'], ['🕵️', 'Wer hat das geschrieben?'], ['📅', 'Wann war das?'], ['❓', 'Warum schickt man mir das?']];
const PRUEF = [['✋', 'Stopp', 'Nicht sofort teilen. Macht mich der Beitrag wütend oder ängstlich? Das ist ein Warnzeichen.'], ['🕵️', 'Wer?', 'Wer hat das gepostet? Kenne ich den Absender? Gibt es ihn wirklich?'], ['🔎', 'Wo noch?', 'Berichten auch andere, bekannte Seiten darüber?'], ['📅', 'Wann und woher?', 'Ist der Beitrag alt? Woher stammt das Foto?']];
const BEITRAEGE = [
  ['A', 'Schul-News 24', 'unbekannter Absender', 'EILMELDUNG!!! Ab morgen sind alle Schulen in Luxemburg eine Woche zu. SOFORT an alle teilen!!!', 'F'],
  ['B', 'SneakerDeals_gratis', 'seit 2 Tagen online', 'Gratis-Sneaker für die ersten 500! Einfach Name, Adresse und Handynummer eingeben. 👟', 'F'],
  ['C', 'Tageszeitung', 'bekannte Zeitung, mit Link zur Studie', 'Neue Studie: Jugendliche, die genug schlafen, können sich in der Schule besser konzentrieren.', 'E'],
  ['D', 'krasse.videos', '2,1 Mio. Follower', 'Unglaublich! Nach dem Unwetter schwimmt ein Hai durch die Straßen von Esch! 🦈😱', 'F'],
  ['E', 'sonnendorf-aktuell.net', 'sieht aus wie eine Zeitung, seit 3 Wochen online, kein Impressum', 'Ab Januar kostet der Bus für Schüler in Sonnendorf 2 Euro pro Fahrt. Das hat die Gemeinde am Montag beschlossen.', 'U'],
  ['F', 'Gemeinde Sonnendorf', 'offizielle Seite der Gemeinde', 'Im Sommer bauen wir einen neuen Skatepark. Alle Infos und Pläne findet ihr auf unserer Webseite.', 'E'],
];
const WARNZEICHEN = [['🔠', 'GROSSBUCHSTABEN und !!!'], ['📢', '„Sofort teilen!“'], ['❓', 'unbekannter Absender'], ['🤯', 'zu krass, um wahr zu sein'], ['😡', 'macht Angst oder Wut'], ['💸', 'will Daten oder Geld']];
const KI_ZEICHEN = [['✋', 'komische Hände und Finger'], ['🔤', 'Schrift ohne Sinn'], ['🌗', 'Schatten passen nicht'], ['🎈', 'Dinge schweben oder verschmelzen'], ['🐈', 'zu viele oder zu wenige Körperteile'], ['✨', 'alles zu glatt und perfekt']];

const STIMMUNGEN = [['😄', 'fröhlich'], ['😠', 'wütend'], ['😏', 'ironisch'], ['😢', 'traurig'], ['🥱', 'gelangweilt'], ['😨', 'ängstlich']];
const OK_VARIANTEN = ['ok', 'Ok.', 'OK!!!', 'okay 🙂', 'k.'];
const STIMM_RUNDEN = [['✍️', 'Runde 1', 'nur Text'], ['😀', 'Runde 2', 'Text und ein Emoji'], ['🗣️', 'Runde 3', 'mit Stimme']];
const CHAT = [['Hat jemand die Mathe-Hausaufgaben verstanden? 🤔', 'G'], ['[Foto von Lenas Profilbild] 🤢🤢🤢', 'R'], ['Wer kommt Samstag zu meiner Party? 🎉 (Nur die Hälfte der Gruppe ist eingeladen.)', 'Y'], ['🎤 Sprachnachricht · 23:47 Uhr · 6 Minuten', 'Y'], ['Wer lädt den eigentlich noch ein? 🙄', 'R'], ['🦄🦄🦄🦄🦄🦄🦄🦄🦄🦄 (50 Sticker hintereinander)', 'Y'], ['Machen wir eine neue Gruppe ohne Tim?', 'R'], ['Kann mir jemand die Lösungen schicken? Nur zum Vergleichen 😇', 'Y'], ['Schick das an 10 Leute, sonst passiert dir heute Nacht was! 👻', 'Y'], ['[Video: Jemand aus der Klasse fällt hin. Ohne zu fragen gepostet.] 😂', 'R']];
const CHAT_REGELN = [['🌙', 'Nachts ist Ruhe (22–7 Uhr)'], ['📸', 'keine Fotos von anderen ohne Fragen'], ['🚫', 'niemanden auslachen oder ausschließen'], ['⛓️', 'keine Kettenbriefe'], ['🗣️', 'Streit persönlich klären, nicht im Chat'], ['🙋', 'Wer etwas Gemeines sieht, sagt etwas']];
const ECKEN = [['📜', 'Weiterscrollen'], ['😂', 'Mitlachen oder liken'], ['💬', 'Privat schreiben: „Alles okay?“'], ['🛟', 'Hilfe holen und melden']];
// 3.3 Situation und Wechsel-Frage (nur die Lehrperson liest sie vor): Helfen kostet etwas
const ZUSCHAUER = [
  ['Unter einem Foto von Mia schreiben fünf Leute gemeine Kommentare.', 'Einer der Kommentare ist von deinem besten Freund.'],
  ['Jemand hat ein Fake-Profil von Ben gemacht und postet peinliche Sachen.', 'Ben hat dich letzte Woche selbst vor allen ausgelacht.'],
  ['In der Klassengruppe wird ein Video geteilt, auf dem Sami weint.', 'Alle in der Gruppe lachen. Wer etwas sagt, ist vielleicht der Nächste.'],
  ['Lina wird in einem Online-Spiel ständig beleidigt und rausgeworfen.', 'Wenn du Lina hilfst, wirft dich dein Team auch raus.'],
];
const DREI_H = [['👀', 'Hinschauen', 'Ich merke: Das ist nicht mehr lustig.'], ['💬', 'Hilfe anbieten', 'Ich schreibe privat: „Alles okay? Ich finde das nicht gut.“'], ['🛟', 'Hilfe holen', 'Screenshot sichern, aber nicht weiterschicken. Melden. Einer erwachsenen Person zeigen.']];
// 3.4 Chat-Theater: ein Chat, der kippt
const THEATER = [['Lina', 'Kommst du morgen mit ins Kino? 🍿'], ['Ben', 'ok.'], ['Lina', 'Wow, danke für die Begeisterung 🙄'], ['Ben', 'Was ist dein Problem?'], ['Lina', 'DU bist mein Problem. Immer so kalt.'], ['Ben', 'Dann geh doch mit jemand anderem.'], ['Lina', '📸 Screenshot an die Mädchen-Gruppe: „Schaut mal, wie Ben mit mir redet.“'], ['Ben', 'Super. Jetzt weiß es die ganze Klasse.']];
const NOTFALL = [['❓', '„Wie hast du das gemeint?“'], ['📞', '„Lass uns kurz telefonieren.“'], ['⏸️', '„Ich bin sauer. Ich schreibe dir später.“'], ['🤝', '„Lass uns morgen in der Pause reden.“']];

const POSTS = [['🎂', '#fdeaf0', '14!!! endlich 🥳 #12März'], ['⚽', '#e3f4ec', 'Training beim FC Sonnendorf, jeden Dienstag 18 Uhr 💪'], ['🐶', '#fdf0d8', 'Mein Hund Bello 🥰'], ['🏫', '#eceafc', 'Erster Schultag! (Foto vor dem Schild „Lycée Bergtal“)'], ['🏠', '#e8f3fc', 'Unsere neue Haustür 😍 (Hausnummer 17 gut zu sehen)'], ['🏖️', '#fff6d6', 'Eltern bis Sonntag weg, sturmfrei!!! 🎉']];
const INFOS = [['📍', 'Wohnort'], ['🏠', 'Hausnummer'], ['🎂', 'Geburtstag'], ['🏫', 'Schule'], ['⚽', 'wann sie wo ist'], ['🐶', 'Name des Haustiers'], ['🏖️', 'dass sie allein ist']];
const PROFIL_ICH = [['🔒', 'Mein Profil ist privat.'], ['🌍', 'Mein Profil ist öffentlich.'], ['🙅', 'Ich habe kein Profil.']];
const PASSWOERTER = [['123456', 'S'], ['lina2011', 'S'], ['Bello!', 'S'], ['Fußball2024!', 'S'], ['Xq7#v', 'S'], ['Gurke-Wolke-Tisch-Rakete', 'J'], ['PinguinTanztImKühlschrank7', 'J'], ['Bello1203', 'S']];
const WUERFEL = [['Pinguin', 'tanzt', 'im Kühlschrank'], ['Rakete', 'schläft', 'auf dem Mond'], ['Gurke', 'singt', 'unter Wasser'], ['Drache', 'niest', 'im Bus'], ['Kaktus', 'kocht', 'auf dem Dach'], ['Toaster', 'fliegt', 'im Kino']];
const FREMD = [['Hey, gutes Spiel eben! 👍', 'G'], ['Wie alt bist du eigentlich? Wo wohnst du?', 'Y'], ['Du bist echt reif für dein Alter.', 'Y'], ['Ich kann dir 2000 Coins schenken. Du musst nur was für mich tun.', 'R'], ['Schick mal ein Foto von dir. Nur für mich 😉', 'R'], ['Das bleibt unser Geheimnis, okay? Sag deinen Eltern nichts.', 'R'], ['Lass uns auf eine andere App wechseln, da ist es privater.', 'R']];
const SBME = [['✋', 'Stopp', 'nicht mehr antworten'], ['🚫', 'Blockieren', 'die Person sperren'], ['🚩', 'Melden', 'in der App melden'], ['🗣️', 'Erzählen', 'einer Person, der du vertraust']];
const PAKT = [['🔕', 'Mitteilungen aus beim Lernen'], ['🛏️', 'Handy nachts aus dem Zimmer'], ['🔒', 'Profil auf privat stellen'], ['🔑', 'ein starkes Passwort'], ['🛑', 'erst prüfen, dann teilen'], ['🍽️', 'Handy weg beim Essen'], ['⏰', 'Zeitlimit für eine App'], ['💬', 'bei Streit anrufen statt tippen']];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const NETZ_CSS = `
table.wahl { width: 100%; border-collapse: collapse; flex: none; }
table.wahl th { font: 700 8.5pt 'Bricolage'; padding: 0 1mm 1mm; text-align: center; }
table.wahl td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1.5mm; font-size: 10.3pt; }
table.wahl td.c { width: 20mm; text-align: center; } table.wahl td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid currentColor; border-radius: 50%; }
table.wahl td.g { font-family: 'Noto Color Emoji'; font-size: 13pt; width: 14mm; text-align: center; color: #9aa2b1; }
table.wahl td.nr { width: 7mm; font: 700 10pt 'Bricolage'; color: var(--k); }
.uhr24 { display: grid; grid-template-columns: 74mm 1fr; gap: 5mm; align-items: center; flex: none; }
.uhr24 svg { width: 100%; height: auto; }
.legende { display: grid; gap: 2mm; font-size: 10.5pt; }
.legende span { display: flex; gap: 2mm; align-items: center; } .legende i { width: 6mm; height: 6mm; border-radius: 1.5mm; display: inline-block; border: 0.3mm solid #9aa2b1; }
/* 1.3 Pling: drei Runden nebeneinander */
.pling3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 3mm; flex: none; }
.pr { border: 0.6mm solid var(--pf); border-radius: 4mm; overflow: hidden; display: grid; gap: 1.6mm; padding-bottom: 2.4mm; background: #fff; }
.pr-kopf { background: var(--pf); color: #fff; padding: 1.6mm 3mm; display: flex; justify-content: space-between; align-items: center; }
.pr-kopf .rn { font: 700 8pt 'Bricolage'; text-transform: uppercase; letter-spacing: .1em; opacity: .9; }
.pr-kopf h3 { font-size: 12.5pt; display: flex; gap: 1.2mm; align-items: center; }
.pr-hin { font-size: 8.8pt; font-weight: 700; color: var(--pf); padding: 0 3mm; min-height: 8mm; }
.ziffern { font: 700 12pt/1.62 'Atkinson'; letter-spacing: 1.05mm; color: #1b2233; background: #f5f7fa; border-radius: 2mm; padding: 1.5mm 2mm; margin: 0 2.5mm; text-align: center; }
.pr .zahlkasten { padding: 0 3mm; color: var(--pf); } .pr .zahlkasten i { border-color: var(--pf); }
.auswert { background: var(--kz); border-radius: 3.5mm; padding: 2.5mm 4mm; display: grid; gap: 1.5mm; flex: none; }
.auswert .klein { font-size: 9.3pt; }
.welle { width: 68%; align-self: center; flex: none; } .welle svg { width: 100%; height: auto; display: block; }
/* Kapitel 2 */
.vier { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.vier > div { border-radius: 3.5mm; padding: 2.5mm; display: grid; gap: 1mm; align-content: start; background: var(--kz); }
.vier .n { font: 700 18pt/1 'Bricolage'; color: var(--k); } .vier .e { font-size: 17pt; } .vier b { font: 700 11pt 'Bricolage'; color: var(--k); } .vier span:last-child { font-size: 9.4pt; }
.suchbild { border: 0.5mm solid var(--km); border-radius: 4mm; overflow: hidden; flex: none; width: 86%; align-self: center; }
.suchbild svg { width: 100%; height: auto; display: block; }
.shots { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 3.5mm; flex: none; }
.shot { display: grid; gap: 2mm; align-content: start; }
.shot-bild { border: 0.5mm solid #c9d0da; border-radius: 4mm; background: #f5f7fa; padding: 0 0 2mm; overflow: hidden; }
.shot-kopf { background: #2f7fbf; color: #fff; font: 700 8.5pt 'Bricolage'; padding: 1.4mm 3mm; display: flex; justify-content: space-between; }
.schnitt { border-top: 0.5mm dashed #9aa2b1; margin: 3mm 0 2mm; position: relative; }
.schnitt::after { content: "✂"; position: absolute; left: 2mm; top: -2.6mm; font-size: 9pt; color: #5b6474; background: #f5f7fa; padding: 0 1mm; }
.schnitt.unten { margin: 2mm 0 0; }
.shot .msg { margin: 0 3mm; background: #fff; border-radius: 3.5mm 3.5mm 3.5mm 1mm; padding: 1.8mm 3mm; font-size: 10.5pt; border: 0.3mm solid #e1e5eb; }
.shot .msg b { display: block; font: 700 8pt 'Bricolage'; color: #2f7fbf; }
.shot-o { display: grid; gap: 1mm; font-size: 9.8pt; }
.shot-o span { display: flex; gap: 1.6mm; align-items: flex-start; } .shot-o b { color: var(--k); font-family: 'Bricolage'; }
.shot-o i { width: 4.6mm; height: 4.6mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; flex: none; margin-top: .3mm; }
.shot-auf { border-top: 0.3mm solid var(--linie); padding-top: 1.4mm; font-size: 9pt; display: flex; gap: 2.5mm; align-items: center; flex-wrap: wrap; }
.shot-auf b { color: var(--k); width: 100%; }
.shot-auf span { display: inline-flex; gap: 1.2mm; align-items: center; } .shot-auf i { width: 4.4mm; height: 4.4mm; border: 0.45mm solid var(--k); border-radius: 1.1mm; }
/* Kapitel 3 */
.oks { display: flex; gap: 2.5mm; flex: none; flex-wrap: wrap; }
.oks > div { display: grid; gap: 1mm; justify-items: center; }
.oks .bub { background: #2f7fbf; color: #fff; border-radius: 4mm 4mm 1mm 4mm; padding: 2mm 4mm; font: 700 12pt 'Atkinson'; min-width: 20mm; text-align: center; }
.oks .gs { font-family: 'Noto Color Emoji'; font-size: 11pt; letter-spacing: 1.5mm; color: #9aa2b1; }
.stimm { display: grid; grid-template-columns: repeat(6, 1fr); gap: 2mm; flex: none; }
.stimm span { background: var(--kz); border-radius: 3mm; padding: 2mm 1mm; display: grid; justify-items: center; font: 700 9.5pt 'Bricolage'; color: var(--k); }
.stimm .e { font-family: 'Noto Color Emoji'; font-size: 18pt; font-weight: 400; }
.sr3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.sr3 > div { border: 0.5mm solid var(--km); border-radius: 3.5mm; padding: 2.2mm 3mm; display: grid; gap: 1.2mm; }
.sr3 .kopf2 { display: flex; gap: 2mm; align-items: center; font: 700 10.5pt 'Bricolage'; color: var(--k); }
.sr3 .kopf2 .e { font-size: 15pt; } .sr3 .kopf2 small { font: 400 9pt 'Atkinson'; color: var(--leise); display: block; }
.sr3 .z { display: flex; gap: 1.5mm; align-items: center; font-size: 9.5pt; font-weight: 700; color: var(--k); }
.sr3 .z i { width: 11mm; height: 8mm; border: 0.45mm solid var(--k); border-radius: 1.6mm; }
.chat { display: grid; gap: 1.4mm; flex: none; }
.chat > div { display: grid; grid-template-columns: 1fr 42mm; gap: 2mm; align-items: center; }
.chat .msg { background: #eef1f6; border-radius: 4mm 4mm 4mm 1mm; padding: 1.7mm 3mm; font-size: 10.3pt; }
.chat .wer { font: 700 8pt 'Bricolage'; color: #5b6474; display: block; }
.ampel3 { display: grid; grid-template-columns: repeat(3, 14mm); justify-items: center; }
.ampel3 i { width: 6.5mm; height: 6.5mm; border-radius: 50%; display: inline-block; border: 0.6mm solid; }
.kopf3 { display: grid; grid-template-columns: 1fr 42mm; gap: 2mm; flex: none; margin-bottom: -1mm; }
.kopf3 > span:last-child { display: grid; grid-template-columns: repeat(3, 14mm); font: 700 8pt 'Bricolage'; }
.kopf3 > span:last-child span { text-align: center; }
.zsit { display: grid; gap: 1.6mm; flex: none; }
.zsit > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 1.8mm 3mm; display: grid; grid-template-columns: 6mm 1fr auto; gap: 1mm 3mm; align-items: center; }
.zsit .n { font: 700 10pt 'Bricolage'; color: var(--k); }
.zsit .t { font-size: 10.3pt; }
.zsit .ek { display: flex; gap: 1.4mm; }
.zsit .ek span { width: 8mm; height: 8mm; border-radius: 50%; border: 0.4mm solid var(--km); display: grid; place-items: center; font-family: 'Noto Color Emoji'; font-size: 11pt; }
.zsit .wf { grid-column: 2 / -1; display: flex; gap: 4mm; align-items: center; font-size: 9pt; border-top: 0.3mm dashed var(--km); padding-top: 1.2mm; }
.zsit .wf b { color: var(--k); } .zsit .wf span { display: inline-flex; gap: 1.2mm; align-items: center; }
.zsit .wf i { width: 4.2mm; height: 4.2mm; border: 0.45mm solid var(--k); border-radius: 1.1mm; display: inline-block; }
.ecken-leg { display: flex; flex-wrap: wrap; gap: 1.4mm 2mm; font-size: 9.5pt; font-weight: 700; flex: none; }
.ecken-leg span { background: var(--kz); border-radius: 99px; padding: .6mm 2.6mm .6mm 1.4mm; display: inline-flex; gap: 1.2mm; align-items: center; }
.ecken-leg .e { font-family: 'Noto Color Emoji'; font-size: 11pt; }
.dreih { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.dreih > div { border-radius: 3.5mm; padding: 2.5mm 3mm; background: var(--kz); display: grid; gap: 1mm; align-content: start; }
.dreih .e { font-size: 18pt; } .dreih b { font: 700 11.5pt 'Bricolage'; color: var(--k); } .dreih span:last-child { font-size: 9.6pt; }
.hilfe { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.hilfe > div { border: 0.5mm solid var(--km); border-radius: 3.5mm; padding: 2mm 3mm; font-size: 9.8pt; }
.hilfe b { display: block; font: 700 13pt 'Bricolage'; color: var(--k); }
.theater { display: grid; grid-template-columns: 1fr 1fr; grid-auto-flow: column; grid-template-rows: repeat(4, auto); gap: 1.6mm 5mm; flex: none; }
.theater > div { display: grid; grid-template-columns: 7mm 1fr; gap: 2mm; align-items: center; }
.theater .n { width: 6.4mm; height: 6.4mm; border-radius: 50%; border: 0.45mm solid var(--k); color: var(--k); display: grid; place-items: center; font: 700 9pt 'Bricolage'; }
.theater .msg { border-radius: 4mm 4mm 4mm 1mm; padding: 1.6mm 3mm; font-size: 10.2pt; background: #eef1f6; }
.theater .rechts { background: #dbeafb; }
.theater .wer { font: 700 8pt 'Bricolage'; color: #5b6474; display: block; }
.kipp { display: flex; align-items: center; gap: 2mm; font-size: 10.5pt; font-weight: 700; color: var(--k); flex-wrap: wrap; flex: none; }
.kipp span.k { width: 7mm; height: 7mm; border: 0.45mm solid var(--k); border-radius: 50%; display: grid; place-items: center; font: 700 9pt 'Bricolage'; }
.rett { border: 0.6mm solid var(--k); border-radius: 4mm; padding: 2.5mm 4mm; display: grid; gap: 1mm; flex: none; }
.rett .kopf2 { display: flex; gap: 2mm; align-items: center; font: 700 11.5pt 'Bricolage'; color: var(--k); }
.rett .kopf2 i { width: 10mm; height: 7mm; border: 0.45mm solid var(--k); border-radius: 1.5mm; display: inline-block; }
.rett .l { border-bottom: 0.35mm solid var(--linie); height: 9.5mm; }
/* Kapitel 4 */
.profil { border: 0.5mm solid #c9d0da; border-radius: 5mm; padding: 3mm; display: grid; gap: 2.5mm; flex: none; }
.profil .kopfz { display: flex; gap: 3mm; align-items: center; }
.profil .ava { width: 14mm; height: 14mm; border-radius: 50%; background: linear-gradient(135deg, #f6c23e, #d4446c); display: grid; place-items: center; font-family: 'Noto Color Emoji'; font-size: 16pt; }
.profil .kopfz b { font: 700 12pt 'Bricolage'; } .profil .kopfz span { font-size: 9.5pt; color: #5b6474; }
.posts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; }
.posts > div { border-radius: 3mm; overflow: hidden; border: 0.3mm solid #e1e5eb; }
.posts .bild { height: 18mm; display: grid; place-items: center; font-family: 'Noto Color Emoji'; font-size: 24pt; }
.posts p { font-size: 8.8pt; padding: 1.3mm 2mm; line-height: 1.3; }
.knack { display: grid; grid-template-columns: repeat(6, 1fr); gap: 2mm; flex: none; }
.knack span { border: 0.45mm solid var(--k); border-radius: 2mm; height: 10mm; position: relative; background: #fff; }
.knack span::before { content: attr(data-n); position: absolute; top: .6mm; left: 1.2mm; font: 700 7pt 'Bricolage'; color: var(--leise); }
.knack-zeile { display: flex; gap: 6mm; align-items: center; flex: none; }
.pw2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0 6mm; flex: none; }
.pw2 > div { display: grid; grid-template-columns: 1fr 18mm 18mm; align-items: center; border-bottom: 0.3mm solid var(--linie); padding: 1.3mm 0; }
.pw2 .p { font: 700 10.5pt 'Atkinson'; letter-spacing: 0.2mm; overflow-wrap: anywhere; }
.pw2 .k { font: 700 7.6pt 'Bricolage'; text-align: center; } .pw2 .kopf .p { font: 700 8pt 'Bricolage'; color: var(--leise); }
.pw2 i { justify-self: center; width: 5.5mm; height: 5.5mm; border: 0.45mm solid currentColor; border-radius: 50%; }
table.wuerfel { width: 100%; border-collapse: separate; border-spacing: 1mm; flex: none; }
table.wuerfel th { font: 700 9pt 'Bricolage'; color: var(--k); }
table.wuerfel td { background: var(--kz); border-radius: 2mm; padding: 1mm 2mm; font-size: 10pt; text-align: center; }
table.wuerfel td.w { background: none; width: 10mm; } table.wuerfel td.w span { display: inline-grid; place-items: center; width: 6.5mm; height: 6.5mm; border-radius: 1.6mm; border: 0.45mm solid var(--k); font: 700 10pt 'Bricolage'; color: var(--k); }
.sbme { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm; flex: none; }
.sbme > div { border-radius: 3.5mm; padding: 2.5mm 2mm; display: grid; justify-items: center; text-align: center; gap: .6mm; background: var(--kz); }
.sbme .e { font-size: 20pt; } .sbme b { font: 700 11pt 'Bricolage'; color: var(--k); } .sbme span:last-child { font-size: 9pt; }
/* 4.4 Netz-Pakt als Ticket */
.ticket { border: 0.7mm solid var(--k); border-radius: 5mm; flex: none; display: flex; flex-direction: column; background: #fff; position: relative; }
.ticket::before, .ticket::after { content: ""; position: absolute; top: 44%; width: 9mm; height: 9mm; border-radius: 50%; background: #fff; border: 0.7mm solid var(--k); z-index: 2; }
.ticket::before { left: -5.2mm; } .ticket::after { right: -5.2mm; }
.tk-kopf { background: var(--k); color: #fff; display: flex; justify-content: space-between; align-items: center; padding: 2.2mm 6mm; border-radius: 4.2mm 4.2mm 0 0; }
.tk-kopf b { font: 700 13pt 'Bricolage'; letter-spacing: .12em; text-transform: uppercase; }
.tk-kopf .bis { display: flex; gap: 2mm; align-items: flex-end; font-size: 9.5pt; font-weight: 700; }
.tk-kopf .bis i { width: 30mm; border-bottom: 0.4mm solid #fff; height: 5mm; }
.tk-teil { padding: 2mm 6mm; display: grid; gap: 1.4mm; align-content: start; }
.tk-h { display: flex; align-items: center; gap: 2mm; font: 700 11.5pt 'Bricolage'; color: var(--k); }
.tk-h .n { width: 6.2mm; height: 6.2mm; border-radius: 50%; background: var(--k); color: #fff; display: grid; place-items: center; font-size: 9pt; flex: none; }
.tk-trenn { border-top: 0.5mm dashed var(--km); }
.tk-wd { display: flex; align-items: flex-end; gap: 1.5mm; font: 700 11pt 'Bricolage'; color: var(--k); }
.tk-wd .l { flex: 1; border-bottom: 0.35mm solid var(--linie); height: 8.4mm; }
.tage { display: grid; grid-template-columns: repeat(14, 1fr); gap: 1.6mm; }
.tage span { aspect-ratio: 1; border: 0.45mm solid var(--k); border-radius: 50%; display: grid; place-items: center; font: 700 8pt 'Bricolage'; color: var(--leise); }
.ticket .tricks { font-size: 9.6pt; }
`;

// ---------------------------------------------------------------- Grafiken und Bausteine
const wahl = (zeilen, spalten, nummern = false) => `<table class="wahl"><thead><tr>${nummern ? '<th></th>' : ''}<th></th>${spalten.map(([t, f]) => `<th style="color:${f}">${t}</th>`).join('')}</tr></thead><tbody>
  ${zeilen.map((t, i) => `<tr>${nummern ? `<td class="nr">${i + 1}</td>` : ''}<td>${esc(t)}</td>${spalten.map(([, f]) => `<td class="c" style="color:${f}"><i></i></td>`).join('')}</tr>`).join('')}</tbody></table>`;
const ampelReihe = () => `<span class="ampel3"><i style="border-color:#0e8a73"></i><i style="border-color:#e0a400"></i><i style="border-color:#d4446c"></i></span>`;
const ampelKopf = (a, b, c) => `<div class="kopf3"><span></span><span><span style="color:#0e8a73">${a}</span><span style="color:#b07f00">${b}</span><span style="color:#d4446c">${c}</span></span></div>`;

function uhrSvg() {
  const cx = 60, cy = 60, r1 = 30, r2 = 47;
  let s = `<svg viewBox="0 0 120 120"><circle cx="${cx}" cy="${cy}" r="${r2 + 1}" fill="#fff" stroke="#5b6474" stroke-width="0.6"/>`;
  for (let h = 0; h < 24; h++) {
    const a1 = ((h / 24) * 360 - 90) * Math.PI / 180, a2 = (((h + 1) / 24) * 360 - 90) * Math.PI / 180;
    const p = (r, a) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
    const nacht = h < 6 || h >= 22;
    s += `<path d="M${p(r1, a1)} L${p(r2, a1)} A${r2} ${r2} 0 0 1 ${p(r2, a2)} L${p(r1, a2)} A${r1} ${r1} 0 0 0 ${p(r1, a1)} Z" fill="${nacht ? '#eef0f6' : '#fff'}" stroke="#9aa2b1" stroke-width="0.4"/>`;
    const am = ((h / 24) * 360 - 90) * Math.PI / 180;
    s += `<text x="${(cx + 54 * Math.cos(am)).toFixed(1)}" y="${(cy + 54 * Math.sin(am) + 1.6).toFixed(1)}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4.4" fill="#5b6474">${h}</text>`;
  }
  s += `<text x="${cx}" y="${cy - 6}" text-anchor="middle" font-family="Noto Color Emoji" font-size="9">🌙</text><text x="${cx}" y="${cy + 12}" text-anchor="middle" font-family="Noto Color Emoji" font-size="9">☀️</text>`;
  return s + '</svg>';
}
// Ziffernfeld: etwa jede achte Ziffer ist eine 7 (fester Saatwert, alle Hefte gleich)
function ziffernfeld(seed, zeilen = 12, laenge = 13) {
  const r = zufall(seed), z = [];
  for (let i = 0; i < zeilen; i++) { let t = ''; for (let j = 0; j < laenge; j++) { const v = r(); t += v < 0.13 ? '7' : String([1, 2, 3, 4, 5, 6, 8, 9, 0][Math.floor(r() * 9)]); } z.push(t); }
  return z.join('<br>');
}
const plingRunde = (nr, e, titel, hin, farbe, seed) => `<div class="pr" style="--pf:${farbe}"><div class="pr-kopf"><span class="rn">Runde ${nr}</span><h3><span class="e">${e}</span>${titel}</h3></div>
  <p class="pr-hin">${hin}</p><div class="ziffern">${ziffernfeld(seed)}</div>${feld('durchgestrichen:', '', 14)}</div>`;
function welleSvg() {
  let s = `<svg viewBox="0 0 200 58"><path d="M0 50 C30 50 45 46 60 34 S90 6 100 6 S130 24 145 38 S175 50 200 50 L200 58 L0 58 Z" fill="#dbeafb"/><path d="M0 50 C30 50 45 46 60 34 S90 6 100 6 S130 24 145 38 S175 50 200 50" fill="none" stroke="#2f7fbf" stroke-width="1.2"/>`;
  [[18, 46], [56, 30], [100, 4], [146, 30], [184, 46]].forEach(([x, y], i) => { s += `<circle cx="${x}" cy="${y + 3}" r="2.2" fill="#2f7fbf"/><text x="${x}" y="${y - 2}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5" fill="#1f2b4d">${WELLE[i]}</text>`; });
  s += `<text x="100" y="22" text-anchor="middle" font-family="Noto Color Emoji" font-size="9">🏄</text>`;
  return s + '</svg>';
}
function suchbildSvg() {
  let s = `<svg viewBox="0 0 200 130"><rect width="200" height="100" fill="#e8f3fc"/><rect y="100" width="200" height="30" fill="#d9ecd0"/>`;
  s += `<circle cx="26" cy="20" r="10" fill="#f6c23e"/>`;
  s += `<polygon points="112,48 150,20 188,48" fill="#c4553f"/><rect x="118" y="48" width="64" height="52" fill="#f4e3d0" stroke="#8a6d55" stroke-width="0.8"/>`;
  s += `<rect x="124" y="56" width="11" height="11" fill="#bfe0f5" stroke="#8a6d55" stroke-width="0.6"/><rect x="166" y="56" width="11" height="11" fill="#bfe0f5" stroke="#8a6d55" stroke-width="0.6"/>`;
  s += `<rect x="143" y="76" width="14" height="24" fill="#8a6d55"/><rect x="137" y="62" width="26" height="9" rx="1.5" fill="#fff" stroke="#8a6d55" stroke-width="0.6"/><text x="150" y="68.6" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5" fill="#c4553f">BÄKCERl</text>`;
  s += `<circle cx="150" cy="38" r="6.5" fill="#fff" stroke="#5b6474" stroke-width="0.7"/><line x1="150" y1="38" x2="150" y2="33" stroke="#1b2233" stroke-width="0.8"/><line x1="150" y1="38" x2="154.5" y2="38.5" stroke="#1b2233" stroke-width="0.8"/><line x1="150" y1="38" x2="146.5" y2="41.5" stroke="#1b2233" stroke-width="0.8"/>`;
  s += `<polygon points="66,100 34,106 38,109 72,101" fill="#000" fill-opacity=".16"/><rect x="66" y="68" width="6" height="32" fill="#8a6d55"/><circle cx="69" cy="58" r="16" fill="#5aa05a"/>`;
  s += `<polygon points="98,100 124,104 122,107 101,101" fill="#000" fill-opacity=".16"/><circle cx="100" cy="72" r="5" fill="#f0c7a0"/><rect x="95.5" y="77" width="9" height="15" rx="3" fill="#2f7fbf"/><line x1="98" y1="92" x2="97" y2="100" stroke="#1f2b4d" stroke-width="2"/><line x1="102" y1="92" x2="103" y2="100" stroke="#1f2b4d" stroke-width="2"/>`;
  s += `<rect x="30" y="52" width="2.6" height="36" fill="#5b6474"/><circle cx="31.3" cy="51" r="3.6" fill="#f6c23e" stroke="#5b6474" stroke-width="0.6"/>`;
  s += `<path d="M53 116 Q46 112 46 104" fill="none" stroke="#5b6474" stroke-width="1.6" stroke-linecap="round"/><path d="M53 117 Q49 110 52 103" fill="none" stroke="#5b6474" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="60" cy="118" rx="8" ry="4.5" fill="#5b6474"/><circle cx="69" cy="114" r="3.8" fill="#5b6474"/><polygon points="66.5,111.5 67.2,107.8 69,110.5" fill="#5b6474"/><polygon points="69.5,110.5 71.4,107.8 71.8,111.5" fill="#5b6474"/>`;
  s += `<rect x="160" y="113" width="22" height="17" rx="4" fill="#f0c7a0" stroke="#c99a74" stroke-width="0.5"/>`;
  [[160.6, 103], [164.2, 101], [167.8, 100], [171.4, 100.5], [175, 102], [178.6, 104]].forEach(([x, y]) => (s += `<rect x="${x}" y="${y}" width="3" height="${116 - y}" rx="1.5" fill="#f0c7a0" stroke="#c99a74" stroke-width="0.5"/>`));
  return s + '</svg>';
}

// ---------------------------------------------------------------- Schülerheft
function heft() {
  zuruecksetzen(); NEU = {};
  const s = [];
  s.push(deckel('Klug, fair und sicher im Netz', [['u-mia', 80], ['u-yusuf', 82], ['u-lio', 60], ['u-amira', 80], ['u-tom', 80], ['u-ines', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Handy, Videos, Chats und Spiele gehören zu deinem Alltag. Das Netz kann verbinden, unterhalten und Wissen bringen. Es kann aber auch Zeit fressen und die Konzentration stören. In diesem Kapitel schaust du, wie du das Netz nutzt, misst, was ein „Pling“ mit deinem Kopf macht, und übst, dem Drang zum Handy zu widerstehen.', [
    ['1.1', 'Die Handy-Linie', meta(['uhr', '15 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe'])],
    ['1.2', 'Mein Netz-Tag', meta(['uhr', '22 Min'], ['stift', 'malen'], ['allein', 'allein'])],
    ['1.3', 'Das Pling-Experiment und meine Lern-Ecke', meta(['uhr', '35 Min'], ['allein', 'allein'])],
    ['1.4', 'Die Welle reiten', meta(['uhr', '20 Min'], ['allein', 'allein'])],
  ], 'Wer bestimmt: ich oder mein Handy?', 'k1-kopf'));

  s.push(seite(1, `${merk('linie')}
    ${ueb('1.1', 'Die Handy-Linie', meta(['uhr', '15 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe']))}
    <p class="lead">Quer durch den Raum liegt eine Linie. An einem Ende heißt es „stimmt gar nicht“, am anderen „stimmt total“. ${mat(M.linie)} Ein Satz wird vorgelesen, und du stellst dich an die Stelle, die zu dir passt.</p>
    ${aktion('raum', 'So geht es', ['Stell dich auf, ohne zu reden. Schau, wo die anderen stehen. Eure Lehrerin oder euer Lehrer stellt sich auch auf.', 'Wer will, sagt einen Satz dazu, warum er dort steht.', 'Zurück am Platz: Kreis bei jedem Satz ein, wo du standst.'])}
    ${skala(LINIE, 'stimmt gar nicht', 'stimmt total')}
    ${ankreuzen('Bei welchem Satz standen wir am weitesten auseinander?', ['1', '2', '3', '4', '5', '6'])}
    ${wissen('Fast alle Jugendlichen in Luxemburg haben ein eigenes Handy. Das ist weder gut noch schlecht. Wichtig ist, ob <b>du</b> entscheidest, wann du es nutzt, oder ob das Handy dich ruft.')}
    ${teil('?', 'Such dir jemanden, der an einer ganz anderen Stelle stand als du. Frag: „Warum?“')}
    ${satzzeile('Bei Satz Nummer')}
    ${satzzeile('Der Grund der anderen Person:')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${peep('k1-scroll', 44)}</div>
  `));

  s.push(seite(1, `${merk('netztag')}
    ${ueb('1.2', 'Mein Netz-Tag', meta(['uhr', '22 Min'], ['stift', 'malen'], ['allein', 'allein']))}
    <p class="lead">Denk an gestern. Mal in der Uhr aus, wann du am Bildschirm warst. Jedes Feld ist eine Stunde.</p>
    <div class="uhr24">${uhrSvg()}<div class="legende">
      <span><i style="background:#8fc3ec"></i> blau: Handy</span><span><i style="background:#f6c23e"></i> gelb: Spielkonsole oder Computer</span><span><i style="background:#f3a6bd"></i> rosa: Fernsehen oder Streaming</span><span><i style="background:#eef0f6"></i> grau: Nacht</span>
      ${feld('Meine Schätzung: gestern', 'Stunden', 12)}
      ${feld('Zu Hause nachschauen (Bildschirmzeit):', 'Stunden', 12)}
    </div></div>
    ${teil('!', 'Wie fühlst du dich danach? Kreis ein Gesicht ein.')}
    <table class="wahl"><tbody>${MOMENTE.map((t) => `<tr><td>${esc(t)}</td><td class="g">😀</td><td class="g">😐</td><td class="g">🙁</td></tr>`).join('')}</tbody></table>
    ${wissen('Die meisten schätzen ihre Bildschirmzeit falsch, die einen zu niedrig, die anderen zu hoch. Und nicht jede Bildschirmzeit ist gleich: Wer mit Freunden chattet, zockt oder etwas lernt, fühlt sich danach oft gut. Wer lange allein scrollt und sich mit perfekten Fotos vergleicht, fühlt sich danach oft schlechter.')}
    ${teil('?', 'Schau deinen Tag an. Eine Stunde behältst du, eine tauschst du.')}
    ${satzzeile('Diese Stunde war gut, weil')}
    ${satzzeile('Diese Stunde tausche ich gegen')}
  `));

  // 1.3 Fassung 6: drei Runden (Ruhe · Plings · Ruhe). Runde 3 zeigt, ob Übung oder Plings den Unterschied machen.
  s.push(seite(1, `${merk('pling')}
    ${ueb('1.3', 'Das Pling-Experiment', meta(['uhr', '25 Min'], ['allein', 'allein']))}
    <p class="lead">Du weißt jetzt ungefähr, wie lange du am Handy bist. Aber was macht das Handy mit dir, wenn du gar nicht draufschaust? Streich in jeder Runde so viele <b>7</b> durch wie möglich. Jede Runde dauert 30 Sekunden.</p>
    ${vorhersage('Machen die Plings einen Unterschied?', ['keinen', 'ein bisschen', 'einen großen'])}
    <div class="pling3">
      ${plingRunde(1, '🤫', 'Ruhe', 'Alles ist still.', KAP[1].f, 5)}
      ${plingRunde(2, '🔔', 'Plings', 'Handy-Töne und Nachrichten. Du musst nicht reagieren. Arbeite weiter.', '#d4446c', 17)}
      ${plingRunde(3, '🤫', 'Wieder Ruhe', 'Alles ist still. Du hast jetzt schon Übung.', KAP[1].f, 29)}
    </div>
    <div class="auswert">${ankreuzen('In Runde 2 hatte ich:', ['weniger als in Runde 3', 'gleich viele', 'mehr'])}
      <p class="klein">Warum Runde 3? In Runde 3 hast du mehr Übung als in Runde 2. Hast du trotzdem in Runde 2 weniger geschafft, dann haben dich die Plings etwas gekostet.</p></div>
    ${wissen('Jedes Pling zieht die Aufmerksamkeit kurz weg, auch wenn man nicht aufs Handy schaut. Danach braucht der Kopf Zeit, um wieder ganz bei der Sache zu sein. Manche stört es viel, andere wenig.')}
  `));

  s.push(seite(1, `${merk('lernecke')}
    ${teil('!', 'Meine Lern-Ecke: Was heißt das für deine Hausaufgaben?')}
    ${ankreuzen('Bei den Hausaufgaben liegt mein Handy meistens:', [])}
    ${tickliste(HANDY_ORT.map((t, i) => [['🔔', '🔕', '🎒', '🚪'][i], t]), 4)}
    ${ankreuzen('Wie oft schaust du bei den Hausaufgaben aufs Handy?', ['nie', '1–3 Mal', '4–10 Mal', 'öfter'])}
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('ziel')} Mein Plan für die nächsten Hausaufgaben</p>
      <p>Wähl einen Trick oder schreib einen eigenen. Probier ihn diese Woche einmal aus.</p>
      ${tickliste(LERN_IDEEN, 2)}
      <div class="satz"><span>Mein Trick:</span><span class="l"></span></div>
      <div class="satz"><span>Ich probiere ihn aus am:</span><span class="l"></span></div></div>
    ${ankreuzen('Nach einer Woche: Hat der Trick geholfen?', ['ja', 'ein bisschen', 'nein'])}
    ${wissen('Fast jedes Handy hat einen Modus „Nicht stören“ oder „Fokus“. Dann kommen keine Plings, bis du ihn wieder ausschaltest. Und ein Handy in einem anderen Raum ruft dich gar nicht erst.')}
    ${fall('Deine Freundin schreibt oft abends, wenn es ihr schlecht geht. Heute lernst du für einen wichtigen Test.', 'Schaltest du „Nicht stören“ ein?', ['ja', 'nein', 'ja, aber sie weiß Bescheid'])}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k1-pling', 50), 'Pling! … Später. Erst die Aufgabe.', 22)}</div>
  `));

  s.push(seite(1, `${merk('welle')}
    ${ueb('1.4', 'Die Welle reiten', meta(['uhr', '20 Min'], ['allein', 'allein']))}
    <p class="lead">Der Drang, aufs Handy zu schauen, ist wie eine Welle: Er kommt, wird stärker und geht wieder. Gibst du ihm nicht nach, wird er schwächer.</p>
    <div class="welle">${welleSvg()}</div>
    ${aktion('herz', 'So geht es', ['Leg dein Handy umgedreht vor dich. Wer keins dabei hat, nimmt einen Radiergummi als „Handy“.', 'Schließ die Augen. Deine Lehrerin oder dein Lehrer liest langsam vor. Stell dir vor, dein Handy vibriert.', 'Spür den Drang. Wo im Körper spürst du ihn? Schau nicht nach. Atme ruhig und surf auf der Welle, bis sie kleiner wird.'])}
    ${ankreuzen('Wo hast du den Drang gespürt?', ['Hände', 'Bauch', 'Kopf', 'nirgends'])}
    ${ankreuzen('Am Ende war der Drang:', ['stärker', 'gleich', 'schwächer'])}
    ${teil('!', 'Wann kommt deine Welle am stärksten? Kreuz zwei an.')}
    ${tickliste(WELLE_WANN, 3)}
    ${teil('!', 'Mein Surf-Trick für diese Momente: Kreuz einen an.')}
    ${tickliste(SURF, 2)}
    <div style="flex:1"></div>
    ${check(['Ich weiß ungefähr, wie viel Zeit ich am Bildschirm verbringe.', 'Ich weiß, was Plings mit meiner Konzentration machen.', 'Ich kann dem Drang zum Handy kurz widerstehen.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Im Netz steht vieles, was nicht stimmt: Gerüchte, Kettenbriefe, falsche Nachrichten und Bilder, die eine KI gemacht hat. Und manches, was verrückt klingt, ist wahr. In diesem Kapitel testest du dein Bauchgefühl, rätst, was ein halber Screenshot verschweigt, und lernst, wie Profis einen Beitrag prüfen.', [
    ['2.1', 'Echt oder erfunden?', meta(['uhr', '20 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe'])],
    ['2.2', 'Der halbe Screenshot', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['2.3', 'Der Faktencheck', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'])],
    ['2.4', 'Das KI-Suchbild', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Wie erkenne ich, was stimmt?', 'k2-kopf'));

  s.push(seite(2, `${merk('echt')}
    ${ueb('2.1', 'Echt oder erfunden?', meta(['uhr', '20 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe']))}
    <p class="lead">Zehn Schlagzeilen. Manche stimmen, manche sind erfunden. Eine Schlagzeile wird vorgelesen. Lauf auf die Seite <b>Echt</b> oder <b>Erfunden</b>, dann kreuz an. ${mat(M.echt)}</p>
    ${vorhersage('Wie viele von 10 erkennst du richtig?', ['3 oder weniger', '4 bis 7', '8 oder mehr'])}
    ${wahl(SCHLAGZEILEN.map(([t]) => t), [['✅ echt', '#0e8a73'], ['🧚 erfunden', '#5a4fcf']], true)}
    <div class="ankreuzen">${feld('Ich hatte', 'von 10 richtig.', 12)}</div>
    ${wissen('Viele wahre Dinge klingen verrückt, und viele falsche klingen logisch. Das Bauchgefühl reicht also nicht, um Wahres von Falschem zu trennen. Man muss prüfen. Wie das geht, lernst du in Übung 2.3.')}
    ${teil('?', 'Welche Schlagzeile hat dich am meisten getäuscht?')}
    ${feld('Nummer', '', 14)}
    ${satzzeile('Sie klang so, weil')}
  `));

  // 2.2 Fassung 6: Der halbe Screenshot statt Stille Post (klappt schon zu dritt)
  s.push(seite(2, `${merk('shot')}
    ${ueb('2.2', 'Der halbe Screenshot', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Ein Screenshot zeigt nur einen Ausschnitt. Was fehlt, denkt sich der Kopf dazu. Hier sind drei Ausschnitte aus Chats. Was ist da los?</p>
    ${aktion('karten', `So geht es ${mat(M.shots)}`, ['Lies einen Ausschnitt. Kreuz still an, was du glaubst.', 'Vergleicht in der Gruppe: Wer hat was angekreuzt?', 'Eure Lehrerin oder euer Lehrer deckt den ganzen Chat auf. Lag ich richtig?'])}
    <div class="shots">${SHOTS.map((x, i) => `<div class="shot"><div class="shot-bild"><div class="shot-kopf"><span>💬 ${esc(x.chat)}</span><span>Ausschnitt ${i + 1}</span></div><div class="schnitt"></div>
      ${x.aus.map(([w, t]) => `<div class="msg"><b>${esc(w)}</b>${esc(t)}</div>`).join('')}<div class="schnitt unten"></div></div>
      <div class="shot-o">${x.o.map((o, j) => `<span><i></i><b>${'ABC'[j]}</b> ${esc(o)}</span>`).join('')}</div>
      <div class="shot-auf"><b>Aufgedeckt: Lag ich richtig?</b><span><i></i> ja</span><span><i></i> nein</span></div></div>`).join('')}</div>
    ${teil('!', 'Dir schickt jemand einen Screenshot. Was fragst du dich zuerst? Kreuz zwei an.')}
    ${tickliste(SHOT_FRAGEN, 2)}
    ${wissen('Ein Ausschnitt kann aus Spaß Streit machen und aus Auslachen ein Kompliment. Wer nur die Hälfte weiterschickt, macht ein Gerücht. Wenn du etwas nur „von irgendwem“ hast: nicht weiterschicken.')}
    ${regel('Erst atmen, dann teilen. Drei Atemzüge, bevor du etwas weiterleitest, das dich aufregt.')}
  `));

  s.push(seite(2, `${merk('fakten')}
    ${ueb('2.3', 'Der Faktencheck', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">So prüfen Profis einen Beitrag, bevor sie ihn teilen. Vier Fragen:</p>
    <div class="vier">${PRUEF.map(([e, t, b], i) => `<div><span class="n">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span>${b}</span></div>`).join('')}</div>
    ${aktion('karten', `In der Gruppe mit den Beitrags-Karten ${mat(M.beitraege)}`, ['Ihr bekommt sechs Beitrags-Karten, A bis F.', 'Prüft jeden Beitrag mit den vier Fragen.', 'Legt jede Karte auf einen Stapel: echt, fake oder unklar. Dann kreuzt an.'])}
    ${wahl(BEITRAEGE.map(([n, w]) => `Beitrag ${n} · ${w}`), [['✅ echt', '#0e8a73'], ['❌ fake', '#d4446c'], ['❓ unklar', '#e0a400']])}
    ${teil('!', 'Welche Warnzeichen habt ihr gefunden? Kreuzt an.')}
    ${tickliste(WARNZEICHEN, 3)}
    ${wissen('Profis lesen einen Beitrag nicht nur genau, sie <b>verlassen</b> ihn: Sie öffnen einen neuen Tab und suchen, was andere über den Absender und die Nachricht sagen. „Unklar“ ist oft die ehrlichste Antwort. Dann gilt: nicht teilen.')}
  `));

  s.push(seite(2, `${merk('ki')}
    ${ueb('2.4', 'Das KI-Suchbild', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Dieses Bild hat eine „KI“ gemacht, und sie hat sechs typische Fehler eingebaut. Findest du alle? Kreis sie ein.</p>
    <div class="suchbild">${suchbildSvg()}</div>
    <div class="ankreuzen">${feld('Ich habe', 'von 6 Fehlern gefunden.', 12)}</div>
    ${teil('!', 'Typische Fehler, vor allem bei älteren KI-Bildern. Kreuz an, was du gefunden hast.')}
    ${tickliste(KI_ZEICHEN, 3)}
    ${wissen('Achtung: Bei neuen KI-Bildern sieht man oft gar keinen Fehler mehr. Ein perfektes Bild ist also kein Beweis. Sicher hilft nur der Faktencheck aus Übung 2.3: Wer hat das Bild gepostet? Wo noch ist es zu finden?')}
    ${check(['Ich weiß, dass mein Bauchgefühl nicht reicht.', 'Ich frage nach, was auf einem Screenshot fehlt.', 'Ich kenne die vier Fragen für den Faktencheck.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Im Chat fehlen Gesicht und Stimme. Darum kommt vieles anders an, als es gemeint war. Und was im Netz gemein ist, tut genauso weh wie auf dem Schulhof. In diesem Kapitel testest du, wie Nachrichten ankommen, sortierst Chat-Nachrichten, entscheidest, ob du zuschaust oder hilfst, und rettest einen Chat, der kippt.', [
    ['3.1', 'Wie kommt das an?', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['3.2', 'Die Chat-Ampel', meta(['uhr', '20 Min'], ['paar', 'zu zweit'])],
    ['3.3', 'Zuschauen oder helfen?', meta(['uhr', '25 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe'])],
    ['3.4', 'Chat-Theater: Wo kippt es?', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
  ], 'Wie gehen wir im Netz gut miteinander um?', 'k3-kopf'));

  // 3.1 Fassung 6: Gruppen von 3 bis 5, drei Runden: Text, Emoji, Stimme
  s.push(seite(3, `${merk('stimmung')}
    ${ueb('3.1', 'Wie kommt das an?', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Fünfmal dasselbe Wort, fünfmal eine andere Wirkung. Wie wirkt die Nachricht auf dich? Kreis ein Gesicht ein.</p>
    <div class="oks">${OK_VARIANTEN.map((t) => `<div><span class="bub">${t}</span><span class="gs">😀😐🙁</span></div>`).join('')}</div>
    ${teil('!', 'Das Experiment: Erkennen die anderen deine Stimmung?')}
    ${vorhersage('Wann erraten die anderen deine Stimmung am besten?', ['nur Text', 'mit Emoji', 'mit Stimme'])}
    ${aktion('karten', `In der Gruppe (3 bis 5) mit den Stimmungs-Karten ${mat(M.stimmung)}`, ['Ein Satz Karten liegt offen auf dem Tisch, der andere verdeckt. Wer dran ist, zieht verdeckt eine Karte.', 'Runde 1: Schreib „Okay, wir sehen uns morgen“ auf einen Zettel, so wie du es in dieser Stimmung tippen würdest. Ohne Emoji.', 'Die anderen zeigen gleichzeitig auf die Stimmung, die sie lesen. Zählt, wie viele richtig liegen.', 'Runde 2: dasselbe, aber mit einem Emoji. Runde 3: Du sagst den Satz laut, in deiner Stimmung.'])}
    <div class="stimm">${STIMMUNGEN.map(([e, t]) => `<span><span class="e">${e}</span>${t}</span>`).join('')}</div>
    <div class="sr3">${STIMM_RUNDEN.map(([e, r, t]) => `<div><span class="kopf2"><span class="e">${e}</span><span>${r}<small>${t}</small></span></span><span class="z">richtig <i></i> von <i></i></span></div>`).join('')}</div>
    ${ankreuzen('War deine Vorhersage richtig?', ['ja', 'nein'])}
    ${wissen('Forscher haben gezeigt: Wer eine Nachricht schreibt, glaubt fast immer, dass sie richtig ankommt. In Wirklichkeit wird der Ton oft falsch verstanden, vor allem Ironie. Darum: Bei einem Missverständnis lieber nachfragen oder anrufen, statt zurückzuschießen.')}
  `));

  s.push(seite(3, `${merk('ampel')}
    ${ueb('3.2', 'Die Chat-Ampel', meta(['uhr', '20 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Nachrichten aus einem Klassenchat. Malt zu zweit für jede Nachricht einen Kreis aus: <b style="color:#0e8a73">grün</b> = okay, <b style="color:#b07f00">gelb</b> = nervt oder ist unnötig, <b style="color:#d4446c">rot</b> = verletzt jemanden. Dann legt ihr die Chat-Karten in drei Spalten und vergleicht. ${mat(M.chat)}</p>
    ${ampelKopf('okay', 'nervt', 'verletzt')}
    <div class="chat">${CHAT.map(([t]) => `<div><span class="msg"><span class="wer">Klasse 7B</span>${esc(t)}</span>${ampelReihe()}</div>`).join('')}</div>
    ${ankreuzen('Bei wie vielen Nachrichten wart ihr euch nicht einig?', ['0', '1–2', '3 oder mehr'])}
    ${teil('!', 'Welche drei Regeln wollt ihr für euren Klassenchat? Kreuzt an.')}
    ${tickliste(CHAT_REGELN, 2)}
    ${wissen('Fotos und Videos von anderen darf man nicht ohne ihre Erlaubnis verbreiten. Das ist nicht nur gemein, sondern auch verboten. Und: Auch wer einen gemeinen Beitrag weiterleitet oder liket, macht mit.')}
  `));

  // 3.3 Fassung 6: Situationen mit Wechsel-Frage (Helfen kostet etwas)
  s.push(seite(3, `${merk('zuschauen')}
    ${ueb('3.3', 'Zuschauen oder helfen?', meta(['uhr', '25 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe']))}
    <p class="lead">In vier Ecken hängt je ein Schild. ${mat(M.ecken)} Eine Situation wird vorgelesen, und du gehst in die Ecke, die zeigt, was du wahrscheinlich tun würdest. Ehrlich sein ist erlaubt. Dann kommt eine <b>Wechsel-Frage</b>: Wer jetzt anders entscheidet, wechselt die Ecke.</p>
    <div class="ecken-leg">${ECKEN.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div class="zsit">${ZUSCHAUER.map(([t], i) => `<div><span class="n">${i + 1}</span><span class="t">${esc(t)}</span><span class="ek">${ECKEN.map(([e]) => `<span>${e}</span>`).join('')}</span>
      <span class="wf"><b>Nach der Wechsel-Frage:</b><span><i></i> Ich bleibe.</span><span><i></i> Ich wechsle.</span></span></div>`).join('')}</div>
    ${teil('!', 'Die 3 H: So hilfst du, ohne dich selbst in Gefahr zu bringen')}
    <div class="dreih">${DREI_H.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span></div>`).join('')}</div>
    <div class="hilfe"><div><b>📞 8002 1234</b>BEE SECURE Helpline: kostenlos, anonym, bei Problemen im Netz</div><div><b>📞 116 111</b>Kanner-Jugendtelefon: wenn du mit jemandem reden willst</div></div>
    ${wissen('Je mehr Leute zuschauen, desto weniger hilft jeder Einzelne. Jeder denkt: „Das macht schon ein anderer.“ Helfen kann etwas kosten. Aber schon <b>eine</b> private Nachricht hilft: Wer fertiggemacht wird, fühlt sich dann weniger allein.')}
  `));

  // 3.4 Fassung 6: Chat-Theater statt Wollknäuel (Szene spielen, stoppen, umschreiben)
  s.push(seite(3, `${merk('theater')}
    ${ueb('3.4', 'Chat-Theater: Wo kippt es?', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Lina und Ben sind Freunde. Ein kurzer Chat, und auf einmal ist Streit. Ihr spielt den Chat als Szene.</p>
    ${aktion('lachen', 'So geht es', ['Zwei spielen Lina und Ben und lesen die Nachrichten laut, mit Stimme und Gesicht.', 'Die anderen sind die Regie. Wo kippt der Chat? Dort ruft ihr „Stopp!“.', 'Jeder schreibt eine Rettungs-Nachricht für diese Stelle. Spielt die Szene neu, mit der besten Rettung.'])}
    <div class="theater">${THEATER.map(([w, t], i) => `<div><span class="n">${i + 1}</span><span class="msg${w === 'Ben' ? ' rechts' : ''}"><span class="wer">${esc(w)}</span>${esc(t)}</span></div>`).join('')}</div>
    <div class="kipp"><span>Hier ist der Chat gekippt: Nachricht</span>${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<span class="k">${n}</span>`).join('')}<span style="font-weight:400;font-size:9.5pt;color:var(--leise)">Kreis ein.</span></div>
    <div class="rett"><span class="kopf2">${ic('stift')} Meine Rettungs-Nachricht statt Nummer <i></i></span><div class="l"></div></div>
    ${teil('!', 'Mein Notfall-Satz, wenn ein Chat kippt: Kreuz einen an.')}
    ${tickliste(NOTFALL, 2)}
    <div style="flex:1"></div>
    ${check(['Ich weiß, dass Nachrichten oft anders ankommen als gemeint.', 'Ich kenne Regeln für einen fairen Klassenchat.', 'Ich weiß, wie ich helfen kann, wenn jemand im Netz fertiggemacht wird.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Was einmal im Netz ist, bleibt oft für immer. Viele kleine Infos ergeben ein großes Bild von dir, und nicht jeder, der dir schreibt, ist der, der er vorgibt zu sein. In diesem Kapitel spielst du Detektiv, knackst ein Passwort, baust dir ein starkes und lernst, komische Nachrichten zu erkennen.', [
    ['4.1', 'Die Detektiv-Aufgabe', meta(['uhr', '20 Min'], ['paar', 'zu zweit'])],
    ['4.2', 'Das Passwort-Labor', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['allein', 'allein'])],
    ['4.3', 'Komische Nachrichten', meta(['uhr', '22 Min'], ['paar', 'zu zweit'])],
    ['4.4', 'Augen-Pause und Netz-Pakt', meta(['uhr', '20 Min'], ['allein', 'allein'])],
  ], 'Wie schütze ich mich im Netz?', 'k4-kopf'));

  s.push(seite(4, `${merk('detektiv')}
    ${ueb('4.1', 'Die Detektiv-Aufgabe', meta(['uhr', '20 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Das ist das Profil von „sky.12“. Die Person gibt es nicht wirklich. Findet zu zweit heraus, was ein Fremder über sie erfahren kann. Ihr habt drei Minuten.</p>
    ${vorhersage('Wie viele private Infos findet ihr?', ['1 bis 2', '3 bis 4', '5 oder mehr'])}
    <div class="profil"><div class="kopfz"><span class="ava">🌟</span><div><b>sky.12</b><br><span>📍 Sonnendorf · 312 Follower · öffentliches Profil</span></div></div>
      <div class="posts">${POSTS.map(([e, f, t]) => `<div><div class="bild" style="background:${f}">${e}</div><p>${esc(t)}</p></div>`).join('')}</div></div>
    ${teil('!', 'Was habt ihr herausgefunden? Kreuzt an.')}
    ${tickliste(INFOS, 4)}
    <div class="ankreuzen">${feld('Wir haben', 'von 7 gefunden.', 12)}</div>
    ${wissen('Jede Info allein ist harmlos. Zusammen ergeben sie ein Puzzle: Ein Fremder weiß jetzt, wo Sky wohnt, wann sie beim Training ist und dass sie allein zu Hause ist.')}
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('schloss')} Mein Profil-Check <span style="font-weight:400;color:var(--leise)">· nur für dich</span></p>
      ${tickliste(PROFIL_ICH, 3)}
      <div class="satz"><span>Das ändere ich heute noch:</span><span class="l"></span></div></div>
  `));

  // 4.2 Fassung 6: erst ein Passwort knacken (aus Skys Profil), dann vorhersagen, dann ein starkes bauen
  s.push(seite(4, `${merk('passwort')}
    ${ueb('4.2', 'Das Passwort-Labor', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['allein', 'allein']))}
    ${teil(1, `Knack Skys Passwort! Sky hat dafür nur Infos aus ihrem Profil benutzt (Seite ${S('detektiv')}).`)}
    <p>Ihr habt zusammen sechs Versuche. Schreibt jeden Versuch in ein Kästchen. Nach jedem zweiten falschen Versuch gibt es einen Tipp.</p>
    <div class="knack">${[1, 2, 3, 4, 5, 6].map((n) => `<span data-n="${n}"></span>`).join('')}</div>
    ${ankreuzen('Geknackt?', ['ja, nach Versuch Nummer …', 'nein'])}
    ${teil(2, 'Ein Computer probiert Milliarden Passwörter pro Sekunde. Welche knackt er schnell? Kreuz an.')}
    <div class="pw2">${[0, 1].map(() => `<div class="kopf"><span class="p">Passwort</span><span class="k" style="color:#d4446c">⚡ schnell</span><span class="k" style="color:#0e8a73">🛡️ sehr schwer</span></div>`).join('')}
      ${PASSWOERTER.map(([p]) => `<div><span class="p">${esc(p)}</span><i style="color:#d4446c"></i><i style="color:#0e8a73"></i></div>`).join('')}</div>
    ${wissen('<b>Länge schlägt alles.</b> Vier zufällige Wörter sind leicht zu merken und sehr schwer zu knacken. Name, Geburtstag oder Haustier sind schlecht. Das hast du gerade selbst gesehen: Sie stehen im Profil.')}
    ${teil(3, 'Würfel dreimal und bau dir einen Übungs-Satz. Lies ihn den anderen vor.')}
    <table class="wuerfel"><thead><tr><th>🎲</th><th>1. Wurf</th><th>2. Wurf</th><th>3. Wurf</th></tr></thead><tbody>
      ${WUERFEL.map((z, i) => `<tr><td class="w"><span>${i + 1}</span></td>${z.map((w) => `<td>${w}</td>`).join('')}</tr>`).join('')}
    </tbody></table>
    ${regel('Das ist nur eine Übung. Ein echtes Passwort schreibst du nie auf ein Blatt und verrätst es niemandem, auch nicht deinen besten Freunden. Für jede App ein anderes.')}
  `));

  s.push(seite(4, `${merk('fremd')}
    ${ueb('4.3', 'Komische Nachrichten', meta(['uhr', '22 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Du hast online mit „Jay_15“ gespielt. Jetzt schreibt Jay dir privat. Malt zu zweit für jede Nachricht einen Kreis aus.</p>
    ${ampelKopf('harmlos', 'komisch', 'Alarm')}
    <div class="chat">${FREMD.map(([t]) => `<div><span class="msg"><span class="wer">Jay_15</span>${esc(t)}</span>${ampelReihe()}</div>`).join('')}</div>
    ${ankreuzen('Ab welcher Nachricht würdest du nicht mehr antworten?', ['1', '2', '3', '4', '5', '6', '7'])}
    ${teil('!', 'Wenn eine Nachricht komisch ist: vier Schritte')}
    <div class="sbme">${SBME.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span></div>`).join('')}</div>
    ${wissen('Manche Erwachsene geben sich im Netz als Jugendliche aus, um Kinder und Jugendliche auszunutzen. Typisch sind: viele Komplimente, Geschenke, ein „Geheimnis“, der Wechsel in eine private App und die Bitte um Fotos. <b>Du bist nie schuld</b>, auch wenn du schon etwas geschickt hast. Lösch den Chat nicht, er ist ein Beweis. Zeig ihn einer erwachsenen Person, der du vertraust.')}
    <div class="hilfe"><div><b>📞 8002 1234</b>BEE SECURE Helpline: kostenlos und anonym</div><div><b>📞 116 111</b>Kanner-Jugendtelefon</div></div>
  `));

  // 4.4 Fassung 6: Netz-Pakt als Ticket mit Wenn-dann-Plan und 14 Tagen
  s.push(seite(4, `${merk('pakt')}
    ${ueb('4.4', 'Augen-Pause und Netz-Pakt', meta(['uhr', '20 Min'], ['allein', 'allein']))}
    ${aktion('auge', 'Die Augen-Pause: Eure Lehrerin oder euer Lehrer leitet an.', ['Reib die Handflächen aneinander, bis sie warm sind. Leg sie über die geschlossenen Augen. Atme 30 Sekunden im Dunkeln.', 'Schau 20 Sekunden aus dem Fenster, so weit weg wie möglich. Dann fünfmal abwechselnd auf deinen Daumen und in die Ferne.', 'Lass die Schultern kreisen. Neig den Kopf sanft nach links und rechts.'])}
    ${regel('Die 20-20-20-Regel: Alle 20 Minuten am Bildschirm 20 Sekunden lang in die Ferne schauen.')}
    <div class="ticket">
      <div class="tk-kopf"><b>🤝 Mein Netz-Pakt</b><span class="bis">gültig bis <i></i></span></div>
      <div class="tk-teil"><span class="tk-h"><span class="n">1</span>Das probiere ich zwei Wochen lang aus. Kreuz eins an.</span>${tickliste(PAKT, 2)}</div>
      <div class="tk-trenn"></div>
      <div class="tk-teil"><span class="tk-h"><span class="n">2</span>Mein Plan, wenn es schwer wird</span>
        <div class="tk-wd"><span>Wenn</span><span class="l"></span></div><div class="tk-wd"><span>dann</span><span class="l"></span></div>
        <p class="klein">Zum Beispiel: Wenn ich abends im Bett noch scrollen will, dann lege ich das Handy in die Küche.</p></div>
      <div class="tk-trenn"></div>
      <div class="tk-teil"><span class="tk-h"><span class="n">3</span>Hake jeden Tag ab, an dem es geklappt hat.</span><div class="tage">${Array.from({ length: 14 }, (_, i) => `<span>${i + 1}</span>`).join('')}</div></div>
    </div>
    <div style="flex:1"></div>
    ${check(['Ich weiß, welche Infos ich besser nicht poste.', 'Ich weiß, wie ein starkes Passwort aussieht.', 'Ich erkenne komische Nachrichten und weiß, was ich dann tue.'])}
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Material: jede Vorlage auf einer eigenen Seite
const MAT_CSS = `
.schild2 { flex: 1; display: flex; flex-direction: column; }
.schild2 > div { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5mm; text-align: center; border-bottom: 0.4mm dashed #8f9a94; padding: 8mm; }
.schild2 > div:last-child { border-bottom: 0; }
.schild2 .e { font-family: 'Noto Color Emoji'; font-size: 70pt; line-height: 1; }
.schild2 h1 { font-size: 40pt; }
.schild2 p { font-size: 15pt; max-width: 160mm; color: #5b6474; }
.beitr { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(3, 1fr); border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.beitr > div { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 6mm; display: grid; align-content: start; gap: 3mm; }
.beitr .kz { display: flex; gap: 3mm; align-items: center; }
.beitr .kz > span { width: 14mm; height: 14mm; border-radius: 50%; background: #0e8a73; color: #fff; display: grid; place-items: center; font: 700 19pt 'Bricolage'; flex: none; }
.beitr .kz b { font: 700 14pt 'Bricolage'; } .beitr .kz small { display: block; font-size: 10pt; color: #5b6474; }
.beitr p { font-size: 14.5pt; line-height: 1.4; }
.ganz { flex: 1; display: grid; grid-template-rows: repeat(3, 1fr); border-top: 0.3mm dashed #8f9a94; }
.ganz > div { border-bottom: 0.3mm dashed #8f9a94; padding: 5mm 8mm; display: grid; gap: 2.4mm; align-content: center; }
.ganz .kopf2 { display: flex; justify-content: space-between; font: 700 10pt 'Bricolage'; color: #fff; background: #2f7fbf; border-radius: 2mm; padding: 1.5mm 3mm; }
.ganz .msg { background: #eef1f6; border-radius: 4mm 4mm 4mm 1mm; padding: 2mm 4mm; font-size: 14pt; max-width: 150mm; }
.ganz .msg b { display: block; font: 700 9.5pt 'Bricolage'; color: #2f7fbf; }
.ganz .msg.aus { background: #fff6d6; outline: 0.7mm dashed #e0a400; }
.ganz .msg.aus::after { content: attr(data-l); display: block; font: 700 8.5pt 'Bricolage'; color: #a35f00; margin-top: .6mm; }
.ganz .loes { font-size: 10.5pt; color: #5b6474; }
`;

function material() {
  const b = [];
  const k = (key) => [MI[key].kap, MI[key].code, MI[key].titel, minfo(key)];
  const schild = (e, t, unter, bg, fg) => `<div style="background:${bg}"><span class="e">${e}</span><h1 style="color:${fg}">${t}</h1><p>${unter}</p></div>`;
  // M1 Handy-Linie
  b.push(mseite(...k('linie'), `<div class="schild2">${schild('👎', 'stimmt gar nicht', 'Die Handy-Linie', '#eceafc', '#3d33a8')}${schild('👍', 'stimmt total', 'Die Handy-Linie', '#eceafc', '#3d33a8')}</div>`));
  // M2 Echt / Erfunden
  b.push(mseite(...k('echt'), `<div class="schild2">${schild('✅', 'Echt', 'Echt oder erfunden?', '#dcf2ec', '#0b6b59')}${schild('🧚', 'Erfunden', 'Echt oder erfunden?', '#dcf2ec', '#0b6b59')}</div>`));
  // M3 Ganze Screenshots
  const zeile = ([w, t], aus) => `<div class="msg${aus ? ' aus' : ''}"${aus ? ' data-l="Diesen Ausschnitt habt ihr gesehen."' : ''}><b>${esc(w)}</b>${esc(t)}</div>`;
  b.push(mseite(...k('shots'), `<div class="ganz">${SHOTS.map((x, i) => `<div><div class="kopf2"><span>💬 ${esc(x.chat)}</span><span>Ausschnitt ${i + 1} · der ganze Chat</span></div>${x.vor.map((z) => zeile(z)).join('')}${x.aus.map((z) => zeile(z, true)).join('')}${x.nach.map((z) => zeile(z)).join('')}</div>`).join('')}</div>`));
  // M4 Beitrags-Karten
  b.push(mseite(...k('beitraege'), `<p style="font-size:10pt;color:var(--leise)">Alle Beiträge sind erfunden.</p><div class="beitr">${BEITRAEGE.map(([n, w, info, t]) => `<div><div class="kz"><span>${n}</span><div><b>${esc(w)}</b><small>${esc(info)}</small></div></div><p>${esc(t)}</p></div>`).join('')}</div>`));
  // M5 Stimmungs-Karten (zwei Sätze)
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'];
  b.push(mraster(...k('stimmung'), [...STIMMUNGEN, ...STIMMUNGEN].map(([e, w]) => karte('Stimmung', vi[0], vi[1], 'Übung 3.1', { e, w }))));
  // M6 Chat-Karten
  b.push(mraster(...k('chat'), [...CHAT.map(([w]) => karte('Chat', gr[0], gr[1], 'grün, gelb oder rot?', { e: '💬', w }, 'text')), leerkarte('Chat', gr[0], gr[1], 'eigene Nachricht'), leerkarte('Chat', gr[0], gr[1], 'eigene Nachricht')]));
  // M7 Vier Ecken (zwei pro Seite)
  for (let i = 0; i < 4; i += 2) b.push(mseite(MI.ecken.kap, MI.ecken.code, MI.ecken.titel + ` ${i / 2 + 1}/2`, minfo('ecken'), `<div class="schild2">${ECKEN.slice(i, i + 2).map(([e, t]) => schild(e, esc(t), 'Zuschauen oder helfen?', '#fdf0d8', '#a35f00')).join('')}</div>`));
  return b.join('\n');
}

// ---------------------------------------------------------------- Kleines Lehrerheft: eine Seite je Doppelstunde
const { lseite, lband } = lehrerRahmen({ nr: '07', thema: 'Netz', KAP, kopfText: 'Lehrerheft' });
const LH_CSS = `
.l-kap { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.l-kap > div { border-radius: 3mm; padding: 2.4mm 3.4mm; background: var(--kz); font-size: 9pt; }
.l-kap b { font: 700 11pt 'Bricolage'; color: var(--k); display: block; margin-bottom: .6mm; }
.wechsel li { margin: .6mm 0; } .wechsel i { color: var(--k); }
.l-druck2 { columns: 2; column-gap: 6mm; font-size: 8.6pt; } .l-druck2 > div { break-inside: avoid; padding: .7mm 0; border-bottom: 0.25mm solid var(--linie); } .l-druck2 span { color: var(--leise); }
`;
const mc = (key) => mcode(M[key]);
function lehrerheft() {
  const p = [];
  const loes = (l, a, t) => l.map(([, x], i) => `${i + 1} ${x === a ? t[0] : t[1]}`).join(', ');
  p.push(lseite(null, `
    <div class="l-deckel"><span class="kicker">Kompass · Heft #07 · Lehrerheft · Fassung 7</span><h1>Netz · vier Doppelstunden</h1>
      <p>Vier Kapitel, je 100 Minuten. Gebaut für Gruppen von 3 bis 5 Jugendlichen, geht auch mit bis zu 12. Alles, was Sie drucken, steht im Material-Heft: jede Vorlage auf einer eigenen Seite mit Nummer (M1, M2 …). Dieselbe Nummer steht im Schülerheft bei der Übung.</p></div>
    <div class="l-kap">
      <div style="${kv(1)}"><b>1 · Ich im Netz</b>Handy-Linie · Mein Netz-Tag · Pling-Experiment in drei Runden · Meine Lern-Ecke · Die Welle reiten</div>
      <div style="${kv(2)}"><b>2 · Echt oder fake?</b>Echt oder erfunden? · Der halbe Screenshot · Faktencheck mit Beitrags-Karten · KI-Suchbild</div>
      <div style="${kv(3)}"><b>3 · Miteinander im Netz</b>Wie kommt das an? (Text, Emoji, Stimme) · Chat-Ampel · Zuschauen oder helfen? mit Wechsel-Frage · Chat-Theater</div>
      <div style="${kv(4)}"><b>4 · Sicher unterwegs</b>Detektiv-Aufgabe und Profil-Check · Passwort-Labor · Komische Nachrichten · Augen-Pause und Netz-Pakt</div>
    </div>
    <div class="l-box weiss"><h3>Drucken (für eine Gruppe von 3 bis 5)</h3>
      <div class="l-druck2">${MATERIAL.map(([key, titel, ub, , , info]) => `<div>${mc(key)} <b>${titel}</b> <span>· ${ub} · ${info.split(' · ')[0]}</span></div>`).join('')}</div></div>
    <div class="l-zwei">
      ${lbox('Damit sich alle trauen', ['Nicht jeder hat ein Handy oder dieselben Regeln zu Hause. Niemand muss Bildschirmzeit, Apps oder Chats zeigen.', 'Alle Profile, Chats und Beiträge im Heft sind erfunden. Die Hefte werden nicht eingesammelt.', 'Berichtet jemand von Cybermobbing oder komischen Kontakten: ruhig zuhören, nichts versprechen, nach der Stunde allein ansprechen, den SePAS einbeziehen.'], 'warn')}
      ${lbox('Kleine Gruppe (3 Personen)', ['Handy-Linie, Ecken und Echt-oder-erfunden klappen schon zu dritt. Stellen Sie sich mit auf.', 'Bei Partnerübungen bildet eine Person mit Ihnen ein Paar.', 'Chat-Theater: zwei spielen, eine Person führt Regie. Sie spielen Ben, wenn nötig.'])}
    </div>`));

  // Kapitel 1
  p.push(lseite(1, `${lband(1, `Doppelstunde · 100 Min<br>Heft S. 2–${S('welle')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen schätzen ihre Nutzung ein, merken, welche Nutzung ihnen guttut, messen, was Plings mit ihrer Konzentration machen, und üben, dem Drang zum Handy zu widerstehen. Am Ende hat jeder einen Plan für seine Lern-Ecke.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Kreppband: eine Linie auf dem Boden (ca. 4 m)', 'Buntstifte blau, gelb, rosa · Stoppuhr', 'Ihr Handy mit Benachrichtigungstönen (oder Sie sagen „Pling!“) und die Pling-Nachrichten unten'])}${lbox('Drucken', [`${mc('linie')} Schilder Handy-Linie`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite vorlesen.`, 'S. 2'],
      ['3–15', `<b>1.1 Handy-Linie.</b> Sechs Sätze vorlesen, nach jedem Satz zwei Stimmen hören. Sie stellen sich mit auf. Dann im Heft einkreisen.`, `S. ${S('linie')}`],
      ['15–37', `<b>1.2 Mein Netz-Tag.</b> Uhr ausmalen, schätzen, Gesichter einkreisen. Die Bildschirmzeit schaut jeder zu Hause nach (freiwillig). ${lsag('Nicht das Handy ist das Problem. Die Frage ist, was du damit machst und wie du dich danach fühlst.')}`, `S. ${S('netztag')}`],
      ['37–62', `<b>1.3 Pling-Experiment.</b> Vorhersage, dann drei Runden à 30 s: Ruhe, Plings, wieder Ruhe. In Runde 2 alle 3–4 s ein Ton oder eine Nachricht (unten). Jeder vergleicht nur für sich Runde 2 mit Runde 3. ${lsag('Runde 3 war wieder ruhig, und ihr hattet mehr Übung. Wer da mehr hatte als in Runde 2, den haben die Plings etwas gekostet.')}`, `S. ${S('pling')}`],
      ['62–72', `<b>Meine Lern-Ecke.</b> Allein ankreuzen, einen Trick wählen. Nächste Stunde kurz nachfragen.`, `S. ${S('lernecke')}`],
      ['72–95', `<b>1.4 Die Welle reiten.</b> Langsam vorlesen (Lehrerheft S. 6), 2–3 Min. Danach ankreuzen, eigene Wellen-Momente und einen Surf-Trick wählen. ${lsag('Der Drang kommt und geht. Du musst ihm nicht folgen.')}`, `S. ${S('welle')}`],
      ['95–100', `<b>Kapitel-Check.</b>`, `S. ${S('welle')}`],
    ])}
    ${lbox('Pling-Nachrichten für Runde 2 (vorlesen, dazu Handy-Töne)', PLINGS.map(esc).join(' · '), 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Bei der Handy-Linie nur drei Sätze. Die Gesichter in 1.2 und die Lern-Ecke zu Hause ausfüllen.')}${lbox('Darauf achten', 'Keine Rangliste der Bildschirmzeiten und keine Ergebnisse vergleichen. Manche stören Plings kaum: Das ist kein Fehler. Wer kein Handy hat, nimmt einen Radiergummi.', 'warn')}</div>`));

  // Kapitel 2
  p.push(lseite(2, `${lband(2, `Doppelstunde · 100 Min<br>Heft S. ${S('echt') - 1}–${S('ki')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, dass das Bauchgefühl Wahres und Falsches schlecht trennt und dass ein Ausschnitt ohne Zusammenhang täuscht. Sie prüfen Beiträge mit vier Fragen und kennen Merkmale von KI-Bildern.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['zwei Seiten des Raums frei', 'die ganzen Screenshots ausschneiden und umgedreht hinlegen'])}${lbox('Drucken', [`${mc('echt')} Schilder Echt und Erfunden`, `${mc('shots')} Ganze Screenshots · ${mc('beitraege')} Beitrags-Karten`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('echt') - 1}`],
      ['3–23', `<b>2.1 Echt oder erfunden?</b> Vorhersage, dann Schlagzeile für Schlagzeile: Seite wählen, auflösen, ankreuzen. Lösung unten.`, `S. ${S('echt')}`],
      ['23–43', `<b>2.2 Der halbe Screenshot.</b> Pro Ausschnitt: still ankreuzen, vergleichen, dann decken Sie den ganzen Chat auf. ${lsag('Was hättet ihr gedacht, wenn ihr nur den Ausschnitt weitergeleitet bekommt?')}`, `S. ${S('shot')}`],
      ['43–73', `<b>2.3 Faktencheck.</b> Sie stellen die vier Fragen vor. Die Gruppe legt die Karten A–F auf drei Stapel (15 Min). Danach besprechen, vor allem E. ${lsag('Unklar ist oft die ehrlichste Antwort. Dann teilst du es nicht.')}`, `S. ${S('fakten')}`],
      ['73–95', `<b>2.4 KI-Suchbild.</b> Allein suchen, dann gemeinsam auflösen.`, `S. ${S('ki')}`],
      ['95–100', `<b>Kapitel-Check.</b>`, `S. ${S('ki')}`],
    ])}
    ${lbox('Lösungen', [`<b>2.1:</b> ${loes(SCHLAGZEILEN, 'E', ['echt', 'erfunden'])}.`, `<b>2.2:</b> ${SHOTS.map((x, i) => `${i + 1} ${esc(x.loes)}`).join(' ')} Vor dem Aufdecken ist C („Kann ich nicht wissen“) immer die beste Antwort.`, '<b>2.3:</b> A, B, D fake. C und F wahrscheinlich echt (bekannter Absender, Quelle). E unklar: wirkt seriös, aber neue Seite ohne Impressum, und keine andere Seite berichtet. In Luxemburg ist der Bus übrigens gratis. Wichtig ist die Begründung.', '<b>2.4:</b> Schrift auf dem Schild, Uhr mit drei Zeigern, Baumschatten zur Sonne hin, schwebende Laterne, Katze mit zwei Schwänzen, Hand mit sechs Fingern.'], 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Beim Quiz nur sechs Schlagzeilen. Beim Faktencheck drei Karten pro Gruppe (A, C, E).')}${lbox('Darauf achten', 'Wer falsch lag, hat nichts falsch gemacht: Genau darum geht es. Keine echten Chats aus der Klasse als Beispiel nehmen.', 'warn')}</div>`));

  // Kapitel 3
  p.push(lseite(3, `${lband(3, `Doppelstunde · 100 Min<br>Heft S. ${S('stimmung') - 1}–${S('theater')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, wie leicht Nachrichten missverstanden werden, bewerten Chat-Verhalten, kennen Handlungsmöglichkeiten bei Cybermobbing und wissen, was Helfen kosten kann. Im Chat-Theater üben sie, einen kippenden Chat zu retten.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['kleine Zettel für 3.1', 'vier Ecken im Raum frei'])}${lbox('Drucken', [`${mc('stimmung')} Stimmungs-Karten: zwei Sätze`, `${mc('chat')} Chat-Karten · ${mc('ecken')} Schilder Vier Ecken`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('stimmung') - 1}`],
      ['3–28', `<b>3.1 Wie kommt das an?</b> Die fünf „ok“, dann das Experiment in drei Runden: nur Text, mit Emoji, mit Stimme. Jeder ist pro Runde einmal dran, die Gruppe zählt richtige Tipps. ${lsag('Wenn du nicht sicher bist, wie es gemeint war: Frag nach.')}`, `S. ${S('stimmung')}`],
      ['28–48', `<b>3.2 Chat-Ampel.</b> Paare malen aus, dann legt die Gruppe die Chat-Karten in drei Spalten. Uneinigkeit besprechen, vor allem bei Gelb. Drei Regeln wählen.`, `S. ${S('ampel')}`],
      ['48–75', `<b>3.3 Zuschauen oder helfen?</b> Situation vorlesen, alle gehen in eine Ecke, jede Ecke sagt einen Satz. Dann lesen Sie die Wechsel-Frage vor (unten). Danach die 3 H und die Telefonnummern.`, `S. ${S('zuschauen')}`],
      ['75–95', `<b>3.4 Chat-Theater.</b> Zwei spielen, die anderen rufen „Stopp!“. Jeder schreibt eine Rettung, die beste wird neu gespielt. ${lsag('Wo hätte ein Anruf oder eine Frage den Streit gestoppt?')}`, `S. ${S('theater')}`],
      ['95–100', `<b>Kapitel-Check.</b>`, `S. ${S('theater')}`],
    ])}
    ${lbox('Wechsel-Fragen für 3.3 (nur Sie lesen sie vor)', `<ol class="l-liste wechsel">${ZUSCHAUER.map(([t, w]) => `<li>${esc(t)} <i>→ ${esc(w)}</i></li>`).join('')}</ol>`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'In 3.1 nur Runde 1 und 3. Die Chat-Regeln in der nächsten Stunde festlegen.')}${lbox('Darauf achten', 'Ehrliche Antworten in den Ecken nicht bewerten: Weiterscrollen ist häufig und verständlich. Bei der Chat-Ampel gibt es bei Gelb keine feste Lösung. Läuft gerade ein echter Fall: nicht als Beispiel nehmen, sondern mit dem SePAS angehen.', 'warn')}</div>`));

  // Kapitel 4
  p.push(lseite(4, `${lband(4, `Doppelstunde · 100 Min<br>Heft S. ${S('detektiv') - 1}–${S('pakt')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erkennen, wie viel einzelne Posts verraten, knacken selbst ein Passwort aus Profil-Infos, kennen starke Passwörter, erkennen Warnsignale von Cybergrooming und schließen einen Netz-Pakt mit Wenn-dann-Plan.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Stoppuhr · ein Würfel pro Gruppe', 'Ihr eigener Netz-Pakt als Beispiel'])}${lbox('Drucken', 'Nichts. Alles steht im Heft.')}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kurz fragen: Hat der Lern-Trick aus Kapitel 1 geklappt?`, `S. ${S('detektiv') - 1}`],
      ['3–23', `<b>4.1 Detektiv-Aufgabe.</b> Vorhersage, drei Minuten suchen, auflösen: Alle sieben Infos sind zu finden. Dann still der Profil-Check. ${lsag('Einzeln harmlos, zusammen ein Puzzle.')}`, `S. ${S('detektiv')}`],
      ['23–48', `<b>4.2 Passwort-Labor.</b> Die Gruppe rät Skys Passwort, Sie sagen „falsch“ oder „geknackt“ und geben nach jedem zweiten Fehlversuch einen Tipp. Dann Vorhersage auflösen und würfeln.`, `S. ${S('passwort')}`],
      ['48–70', `<b>4.3 Komische Nachrichten.</b> Paare malen aus. Besprechen: Ab wann wird es komisch? Die vier Schritte und die Nummern zeigen. ${lsag('Du bist nie schuld. Erwachsene, die so etwas tun, sind schuld.')}`, `S. ${S('fremd')}`],
      ['70–95', `<b>4.4 Augen-Pause</b> (5 Min) anleiten, dann <b>Netz-Pakt</b>: Ihr Beispiel zeigen, jeder füllt sein Ticket aus.`, `S. ${S('pakt')}`],
      ['95–100', `<b>Kapitel-Check.</b> Termin für den Pakt-Rückblick in zwei Wochen.`, `S. ${S('pakt')}`],
    ])}
    ${lbox('Lösungen', ['<b>4.2 Skys Passwort:</b> Bello1203 (Hund und Geburtstag 12. März). Tipps: 1. „Ein Name aus dem Profil.“ 2. „Dahinter eine Zahl aus dem Profil.“ 3. „Vier Ziffern: Tag und Monat.“', '<b>Schnell geknackt:</b> 123456, lina2011, Bello!, Fußball2024! (Wort, Jahr und ! sind ein typisches Muster), Xq7#v (zu kurz), Bello1203. <b>Sehr schwer:</b> die zwei langen Wortketten.', '<b>4.3:</b> Nachricht 1 harmlos. 2 und 3 komisch (Alter, Wohnort, Schmeicheln). Ab 4 Alarm: Geschenk gegen Gefallen, Foto, Geheimnis, App-Wechsel.'], 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Das Würfeln weglassen. Die Augen-Pause kürzen.')}${lbox('Darauf achten', 'Bei 4.3 kann jemand betroffen sein. Wenn sich jemand anvertraut: zuhören, keine Vorwürfe, keine Geheimhaltung versprechen, Beweise nicht weiterleiten lassen, SePAS und Direktion informieren. Die BEE SECURE Helpline berät auch Lehrpersonen.', 'warn')}</div>`));

  // Zum Vorlesen
  p.push(lseite(1, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Die Welle reiten</h1><span class="unter">Kapitel 1 · Übung 1.4 · Heft S. ${S('welle')}</span></div><span class="info">langsam lesen<br>bei … 4–5 Sekunden Pause</span></div>
    <div class="l-text">${WELLE_TEXT.map((z) => `<p>${esc(z)}</p>`).join('')}</div>
    <div style="flex:1"></div>
    ${IPAD_BOX}
    ${lbox('Hintergrund', 'Bildschirmzeit: Selbstauskünfte weichen deutlich von gemessener Nutzung ab (Parry u. a. 2021). Aktive und passive Nutzung: passives Scrollen und Vergleichen gehen eher mit schlechterer Stimmung einher (Verduyn u. a. 2017), die Befunde sind gemischt. Plings: Schon das Empfangen einer Mitteilung stört eine Aufmerksamkeitsaufgabe (Stothart u. a. 2015). Welle reiten: Urge Surfing (Marlatt). Faktencheck: laterales Lesen (Wineburg, McGrew) und SIFT (Caulfield). Ton im Chat: Absender überschätzen, wie gut ihr Ton ankommt (Kruger, Epley u. a. 2005). Zuschauereffekt: Darley und Latané 1968. Passwörter: lange Passphrasen statt Sonderzeichen (NIST SP 800-63B). Hilfe in Luxemburg: BEE SECURE Helpline 8002 1234, Kanner-Jugendtelefon 116 111.', 'leise')}`));
  return p.join('\n');
}
const WELLE_TEXT = [
  'Setz dich bequem hin. Beide Füße stehen auf dem Boden. Dein Handy liegt umgedreht vor dir. …',
  'Schließ die Augen. Oder schau auf einen Punkt auf dem Tisch. …',
  'Stell dir vor: Dein Handy vibriert. Jemand hat dir geschrieben. Vielleicht ein Freund. Vielleicht ein neues Video. …',
  'Merk, wie der Drang kommt. Du willst nachschauen. Wo spürst du ihn? In den Händen? Im Bauch? Im Kopf? …',
  'Du musst nichts tun. Schau den Drang nur an, so wie man eine Welle auf dem Meer anschaut. …',
  'Atme ein … und aus. Die Welle wird höher. Vielleicht kribbeln deine Finger. Das ist in Ordnung. …',
  'Du bist der Surfer. Du stehst auf deinem Brett und reitest auf der Welle. Du fällst nicht ins Wasser. …',
  'Atme ein … und aus. Spür, wie die Welle ganz oben ankommt. …',
  'Und jetzt wird sie langsam kleiner. Der Drang wird schwächer. …',
  'Atme noch einmal tief ein … und aus. …',
  'Die Welle ist fast weg. Du hast nicht nachgeschaut. Und es ist nichts passiert. …',
  'Öffne langsam die Augen. Dreh dein Handy noch nicht um. Kreuz im Heft an, wie stark der Drang am Ende war.',
];

// ---------------------------------------------------------------- Ausgabe
heft(); MARKEN = { ...NEU };   // erster Durchlauf: Seitenzahlen sammeln
const HEFT_HTML = heft();
await ausgeben(ZIEL, [
  ['Kompass-07-Netz-Heft', 'Kompass #07 Netz · Heft', HEFT_CSS + NETZ_CSS + MPILL_CSS, HEFT_HTML],
  ['Kompass-07-Netz-Lehrerheft', 'Kompass #07 Netz · Lehrerheft', LEHRERHEFT_CSS + LH_CSS, lehrerheft()],
  ['Kompass-07-Netz-Material', 'Kompass #07 Netz · Material', MATERIAL_CSS + MAT_CSS, material()],
], { heft: '07-netz' });
