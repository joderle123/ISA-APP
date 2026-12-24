// KOMPASS #03 „Druck“ – Fassung 6 (8.12.2026, nach dem Feedback zu #01): Schülerheft, kleines Lehrerheft und Material (jede Vorlage auf eigener Seite, Nummer M1 …), je auf Deutsch, Französisch und Englisch.
//   Neu in Fassung 6: alles klappt zu dritt (keine zwei Gruppen, keine Vierer-Pflicht). Experimente ehrlich gemacht:
//   Zahlensuche mit Stress-Wert und Körpersignalen (Übung ist ehrlich benannt), Büroklammer-Experiment mit wechselnder Reihenfolge,
//   Multitasking-Experiment statt Pausen-Experiment (der Effekt zeigt sich sicher in zwei Minuten), Lern-Experiment mit zwei Listen pro Person
//   und zweitem Test nach einer Woche (der Test-Effekt zeigt sich erst später). Gelb-Plan zur Ampel, „Kommt drauf an“ statt brave Antworten,
//   Mini-Prüfung mit Fragen aus dem Heft statt offensichtlicher Antworten, Lernlisten, Karten und Matten mit M-Nummer.
// Vier Kapitel à Doppelstunde: 1 Was stresst mich? · 2 Was passiert bei Stress? · 3 Plan statt Panik · 4 Prüfung? Ich bin bereit
//   node tools/kompass/druck.mjs [<zielordner>]        (Standard: offline/kompass; Sprachen siehe ausgeben() in basis.mjs)
import { join } from 'node:path';
import { HIER, esc, fall, matrix, satzzeile, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ideen, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, skala, rahmen, HEFT_CSS, ausgeben, karte, leerkarte,
  mat, MPILL_CSS, MATERIAL_CSS, mseite, mraster, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox, mcode } from './basis.mjs';
import { ZWICK_MATERIAL, ZWICK_CSS, zwickSeite, zwickBlaetter, zwickLehrer } from './zwickmuehlen.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-druck.json');
const KAP = kapitel({
  1: ['Was stresst mich?', 'Stress erkennen'],
  2: ['Was passiert bei Stress?', 'Körper und Leistung'],
  3: ['Plan statt Panik', 'Aufgaben und Zeit einteilen'],
  4: ['Prüfung? Ich bin bereit', 'Lernen und Prüfungsangst'],
});
const { seite, opener, deckel, zuruecksetzen, seitenNr } = rahmen({ nr: '03', thema: 'Druck', KAP, peep });

let MARKEN = {}, NEU = {};
const merk = (k) => { NEU[k] = seitenNr() + 1; return ''; };
const S = (k) => MARKEN[k] ?? '?';

const MATERIAL = [
  ['schilder', 'Schilder „kein Stress“ und „großer Stress“', '1.1', 'barometer', 1, 'an die Enden der Linie legen'],
  ['schritte', 'Schritt-Karten „Referat“', '3.1', 'berg', 3, 'ein Satz pro Gruppe · ausschneiden · gemischt austeilen'],
  ['aufgaben', 'Aufgaben-Karten', '3.2', 'jetzt', 3, 'ein Satz pro Gruppe · ausschneiden'],
  ['matte', 'Matte „Jetzt oder später?“', '3.2', 'jetzt', 3, 'auf A3 vergrößern · eine pro Gruppe'],
  ['listen', 'Lernlisten A und B', '4.1', 'lernen', 4, 'pro Person je eine Liste A und B · ausschneiden'],
  ['tipps', 'Tipp-Karten Prüfungs-Countdown', '4.2', 'countdown', 4, 'ein Satz pro Gruppe · ausschneiden'],
  ['countdown', 'Matte „Prüfungs-Countdown“', '4.2', 'countdown', 4, 'auf A3 vergrößern · eine pro Gruppe'],
  ZWICK_MATERIAL,
];
const M = Object.fromEntries(MATERIAL.map(([k], i) => [k, 'M' + (i + 1)]));
const MI = Object.fromEntries(MATERIAL.map((x, i) => [x[0], { code: 'M' + (i + 1), titel: x[1], ueb: x[2], marke: x[3], kap: x[4], info: x[5] }]));
const minfo = (k) => `Übung ${MI[k].ueb} · Heft S. ${S(MI[k].marke)} · ${MI[k].info}`;

// Zufallszahlen mit festem Startwert, damit die Felder bei jedem Bau gleich aussehen
function zufall(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------------------------------------------------------------- Inhalte
const BAROMETER = ['Morgen ist ein Mathe-Test.', 'Du sollst vor der Gruppe etwas vorstellen.', 'Du hast Streit mit deiner besten Freundin.', 'Zu Hause streiten sich alle.', 'Dein Handy-Akku ist leer, und du bist unterwegs.', 'Du kommst zu spät zum Unterricht.', 'Am Wochenende ist ein wichtiges Spiel.', 'Du hast viele Hausaufgaben auf einmal.', 'Jemand antwortet seit Stunden nicht auf deine Nachricht.', 'Du bist neu in einer Gruppe.'];
const DRUCK_SIGNALE = [['💓', 'Herz klopft'], ['🥵', 'mir wird heiß'], ['✋', 'Hände zittern'], ['🤯', 'Kopf ist leer'], ['😠', 'ich werde sauer'], ['😐', 'nichts davon']];
const DRUCK_ALLTAG = [['📝', 'bei Tests'], ['🗣️', 'wenn ich vorlesen muss'], ['⚽', 'beim Sport'], ['🏠', 'zu Hause'], ['📱', 'im Chat'], ['🎮', 'beim Zocken']];
const TROPFEN = [['📚', 'Tests'], ['🏠', 'Ärger zu Hause'], ['📱', 'Nachrichten'], ['👫', 'Streit mit Freunden'], ['⏰', 'zu wenig Zeit'], ['😴', 'zu wenig Schlaf'], ['🏆', 'Wettkampf'], ['💶', 'Geldsorgen'], ['🗣️', 'vor anderen reden']];
const HAEHNE = [['🏃', 'Sport'], ['🎧', 'Musik'], ['🗣️', 'reden'], ['😴', 'schlafen'], ['🎮', 'zocken, aber nicht zu lange'], ['🌳', 'raus gehen'], ['🐶', 'Tiere'], ['😂', 'lachen']];
const AMPEL = [
  ['#0e8a73', '🟢', 'Grün: alles okay', ['ruhiger Atem', 'kann mich konzentrieren', 'gute Laune', 'schlafe gut']],
  ['#e0a400', '🟡', 'Gelb: es wird viel', ['Herz klopft', 'Schultern hochgezogen', 'schnell genervt', 'kann schlecht einschlafen', 'Bauchweh', 'vergesse Dinge']],
  ['#d4446c', '🔴', 'Rot: zu viel', ['Kopf ist leer', 'zittern', 'weinen', 'ausrasten', 'will nur weg', 'kann gar nicht schlafen']],
];
const KOERPER_STRESS = [['💓', 'Herz schlägt schneller'], ['😮‍💨', 'Atem wird schnell und flach'], ['💪', 'Muskeln spannen sich an'], ['🥵', 'schwitzen'], ['🍽️', 'Hunger verschwindet'], ['👀', 'Blick wird eng'], ['🧠', 'Denken wird schwerer'], ['🚽', 'muss auf die Toilette']];
const STRESS_REAKTION = [['🥊', 'Kampf!', 'Boxer-Haltung, Fäuste hoch'], ['🏃', 'Flucht!', 'auf der Stelle rennen'], ['🧊', 'Erstarren!', 'einfrieren wie eine Statue'], ['🌬️', 'Entspannung!', 'hinsetzen, langsam ausatmen']];
const KLAMMER_RUNDEN = [['😌', 'ohne Druck', 'Niemand schaut, keine Uhr.'], ['⏱️', 'etwas Druck', 'Jemand zählt laut die Zeit.'], ['😱', 'viel Druck', 'Alle schauen zu, zählen laut und rufen: „Schneller!“']];
const REIHENFOLGE = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
const DRUCK_HILFT = [['⏰', 'ein Abgabetermin'], ['👀', 'jemand schaut beim Sport zu'], ['🏁', 'ein Wettrennen'], ['📝', 'ein Test morgen'], ['🎤', 'ein Auftritt'], ['🧹', 'Besuch kommt gleich']];
const GUT_SCHLECHT = [['🎢', 'Achterbahn fahren'], ['📝', 'eine Prüfung, für die ich gelernt habe'], ['⚽', 'ein Finale spielen'], ['🎤', 'auf der Bühne singen'], ['📱', 'ständig neue Nachrichten'], ['🏃', 'ein Lauf auf Zeit'], ['📦', 'in eine neue Stadt umziehen'], ['👶', 'auf kleine Geschwister aufpassen'], ['🎮', 'ein schweres Level im Spiel'], ['🗣️', 'mit einer Lehrerin über eine Note reden']];

const REFERAT = ['Thema aussuchen', 'Fragen aufschreiben: Was will ich wissen?', 'Infos suchen in Büchern und im Netz', 'Das Wichtigste auf Karten schreiben', 'Bilder oder Plakat gestalten', 'Einmal laut üben, allein', 'Vor der Familie oder einem Freund üben', 'Vortrag halten'];
const AUFGABEN = [['📝', 'Hausaufgaben für morgen'], ['📚', 'Test in zwei Wochen'], ['📱', 'neue Nachricht im Gruppenchat'], ['🎂', 'Geschenk für Mamas Geburtstag in drei Tagen'], ['🧹', 'Zimmer aufräumen'], ['🖊️', 'Unterschrift für den Ausflug, Abgabe morgen'], ['🎮', 'neues Level im Spiel'], ['⚽', 'Training heute Abend'], ['📺', 'eine Serie zu Ende schauen'], ['🤒', 'Arzttermin ausmachen'], ['📖', 'Buch für Deutsch bis Ende des Monats lesen'], ['🤝', 'Streit mit einem Freund klären']];
const SPALTEN = [['⚡', 'Jetzt sofort'], ['🗓️', 'Planen'], ['🙋', 'Hilfe holen'], ['💤', 'Kann warten']];
const ZWEI_DINGE = [['📱', 'Hausaufgaben und Chat'], ['📺', 'Lernen und Serie'], ['👂', 'Zuhören und Handy'], ['🎧', 'Lesen und Musik mit Text'], ['🍽️', 'Essen und Zocken'], ['🤷', 'eigentlich nie']];
const WOCHE_FARBEN = [['#5a4fcf', 'Schule und Hausaufgaben'], ['#0e8a73', 'Sport und Bewegung'], ['#e08a0b', 'Freunde und Familie'], ['#d4446c', 'Handy, Zocken, Serien'], ['#2f7fbf', 'Ausruhen, Schlaf']];

const LISTE_A = ['Leuchtturm', 'Banane', 'Fahrrad', 'Kerze', 'Pinguin', 'Schlüssel', 'Trommel', 'Wolke', 'Brille', 'Kaktus'];
const LISTE_B = ['Rakete', 'Zahnbürste', 'Tomate', 'Gitarre', 'Elefant', 'Regenschirm', 'Kamel', 'Schere', 'Ballon', 'Muschel'];
const COUNTDOWN = [['📅', 'Eine Woche vorher'], ['🌙', 'Am Abend vorher'], ['☀️', 'Am Morgen'], ['📝', 'In der Prüfung']];
const PRUEF_TIPPS = [
  ['🗂️', 'Lernkarten schreiben und mich abfragen'], ['😴', 'früh schlafen gehen'], ['🍳', 'gut frühstücken'], ['📖', 'zuerst alle Aufgaben durchlesen'],
  ['🎒', 'Tasche packen: Stifte, Lineal, Rechner'], ['🔁', 'mit Lernpausen üben'], ['🌬️', 'dreimal tief ausatmen'], ['⏭️', 'schwere Aufgabe überspringen, später zurückkommen'],
  ['📱', 'Handy weg beim Lernen'], ['💬', 'einen Mutmacher-Satz sagen'], ['🙋', 'Fragen stellen, was ich nicht verstehe'], ['🔍', 'am Ende alles noch einmal prüfen'],
];
const MUT_SAETZE = ['Ich habe geübt. Ich schaffe das.', 'Eine Aufgabe nach der anderen.', 'Ich darf Fehler machen.', 'Ruhig atmen, dann weiter.'];
const MINI_PRUEFUNG = [
  ['Was bremst deinen Körper bei Stress am schnellsten?', ['schnell und tief einatmen', 'lang ausatmen', 'die Luft anhalten'], 1],
  ['Du lernst Wörter für einen Test. Was bringt am meisten?', ['die Liste dreimal lesen', 'die Wörter markieren', 'mich selbst abfragen'], 2],
  ['Bei welchem Druck arbeiten die meisten am besten?', ['ganz ohne Druck', 'mit etwas Druck', 'mit sehr viel Druck'], 1],
  ['Du machst zwei Dinge gleichzeitig. Was passiert meistens?', ['Ich bin schneller.', 'Ich bin langsamer und mache mehr Fehler.', 'Es gibt keinen Unterschied.'], 1],
  ['Nach wie vielen Minuten lässt die Konzentration bei den meisten nach?', ['nach 5 Minuten', 'nach 20 bis 30 Minuten', 'nach 2 Stunden'], 1],
  ['In der Prüfung ist eine Aufgabe zu schwer. Was ist meistens klug?', ['daran bleiben, bis sie gelöst ist', 'überspringen und später zurückkommen', 'aufhören und abgeben'], 1],
];
const PMR = [
  'Setz dich bequem hin, die Füße auf dem Boden. Schließ die Augen oder schau auf den Tisch.',
  'Mach mit der rechten Hand eine Faust, ganz fest … und loslassen. Spür, wie die Hand warm und locker wird. …',
  'Jetzt die linke Hand: Faust, ganz fest … und loslassen. …',
  'Winkel beide Arme an und spann die Muskeln an … und loslassen. …',
  'Zieh die Schultern hoch bis zu den Ohren … und fallen lassen. …',
  'Kneif das Gesicht zusammen: Augen, Nase, Mund … und loslassen. …',
  'Spann den Bauch an, als würde gleich ein Ball kommen … und loslassen. …',
  'Drück die Füße fest auf den Boden und spann die Beine an … und loslassen. …',
  'Spür jetzt den ganzen Körper. Atme dreimal lang aus. …',
  'Öffne langsam die Augen und reck dich.',
];
const REISE = [
  'Setz dich bequem hin und atme dreimal lang aus. …',
  'Stell dir vor, heute ist ein Prüfungstag. Du wachst auf. Du hast gut geschlafen, deine Tasche ist schon gepackt. …',
  'Du frühstückst in Ruhe. Vielleicht bist du ein bisschen aufgeregt, und das ist in Ordnung. …',
  'Du gehst zur Schule. Unterwegs atmest du einmal tief durch. …',
  'Du kommst in den Raum und setzt dich an deinen Platz. Du legst deine Stifte hin. …',
  'Das Blatt liegt vor dir. Du drehst es um und liest zuerst alle Aufgaben in Ruhe durch. …',
  'Du fängst mit einer Aufgabe an, die du kannst. Es läuft. …',
  'Jetzt kommt eine schwere Aufgabe. Dein Herz schlägt schneller. Du atmest lang aus und sagst deinen Mut-Satz. Du überspringst sie und machst die nächste. …',
  'Später kommst du zurück und schaffst einen Teil davon. …',
  'Am Ende prüfst du alles noch einmal und gibst ab. Du hast es geschafft. …',
  'Atme noch einmal tief ein … und aus. Öffne langsam die Augen.',
];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const DRUCK_CSS = `
.feldpaar { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.zfeld { border: 0.5mm solid var(--km); border-radius: 3.5mm; padding: 2mm; display: grid; gap: 1mm; }
.zfeld .kopf2 { display: flex; justify-content: space-between; align-items: center; font: 700 11pt 'Bricolage'; color: var(--k); }
.zfeld svg { width: 100%; height: auto; }
.zfeld .stw { display: flex; align-items: center; gap: 1.5mm; font-size: 9pt; font-weight: 700; color: var(--k); }
.zfeld .stw span:not(:first-child) { width: 6mm; height: 6mm; border: 0.4mm solid var(--k); border-radius: 50%; display: grid; place-items: center; font: 700 8.5pt 'Bricolage'; }
.eimer-zeile { display: grid; grid-template-columns: 82mm 1fr; gap: 5mm; flex: 1 1 auto; min-height: 0; }
.eimer-zeile > div:first-child svg { width: 100%; height: 100%; }
.ampel3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.ampel3 > div { border-radius: 4mm; padding: 2.5mm 3mm; display: grid; gap: 1mm; align-content: start; border: 0.6mm solid; }
.ampel3 h4 { margin: 0; font: 700 12pt 'Bricolage'; display: flex; gap: 1.5mm; align-items: center; }
.ampel3 .sg { display: flex; align-items: center; gap: 1.8mm; font-size: 10pt; border-bottom: 0.3mm solid var(--linie); padding: .8mm 0; }
.ampel3 .sg i { width: 4.8mm; height: 4.8mm; border: 0.45mm solid currentColor; border-radius: 1.2mm; flex: none; }
.gelbplan { border: 0.7mm solid #e0a400; border-radius: 4mm; padding: 2.5mm 4mm; display: grid; gap: 1mm; flex: none; background: #fffbea; }
.gelbplan > b { font: 700 12pt 'Bricolage'; color: #a37800; }
.gelbplan .satz { font-size: 11pt; } .gelbplan .satz .l { height: 9mm; }
.reaktion4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.reaktion4 > div { border-radius: 3.5mm; padding: 3mm 2mm; display: grid; justify-items: center; text-align: center; gap: 1mm; background: var(--kz); }
.reaktion4 .e { font-size: 24pt; } .reaktion4 b { font: 700 13pt 'Bricolage'; color: var(--k); } .reaktion4 span:last-child { font-size: 9.5pt; }
table.reihe { border-collapse: collapse; flex: none; font-size: 10pt; }
table.reihe td { padding: .8mm 2mm; border-bottom: 0.3mm solid var(--linie); }
table.reihe td.p { font-weight: 700; color: var(--k); white-space: nowrap; }
table.reihe td .e { font-size: 12pt; }
table.drei { width: 100%; border-collapse: collapse; flex: none; }
table.drei th { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .05em; padding: 1mm; text-align: center; }
table.drei td { border-top: 0.3mm solid var(--linie); padding: 1.8mm 1.5mm; text-align: center; font-size: 10.5pt; }
table.drei td.r { text-align: left; font-weight: 700; white-space: nowrap; }
table.drei td i { display: inline-block; width: 16mm; height: 9mm; border: 0.45mm solid var(--k); border-radius: 2mm; }
table.drei td .e { font-size: 14pt; }
table.drei tr.summe td { background: var(--kz); font-weight: 700; }
.kurve { height: 40mm; flex: none; display: flex; justify-content: center; }
.kurve svg { height: 100%; width: auto; }
table.gs { width: 100%; border-collapse: collapse; flex: none; }
table.gs th { font: 700 8.5pt 'Bricolage'; text-transform: uppercase; padding: 0 1mm 1mm; text-align: center; }
table.gs td { border-top: 0.3mm solid var(--linie); padding: 1.5mm 1.5mm; font-size: 10.5pt; font-weight: 700; }
table.gs td.e { width: 8mm; font-size: 13pt; } table.gs td.c { width: 24mm; text-align: center; }
table.gs td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid currentColor; border-radius: 1.2mm; }
.stufen8 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.8mm 5mm; flex: none; }
.stufen8 > div { display: grid; grid-template-columns: 9mm 1fr; gap: 2mm; align-items: center; border: 0.35mm solid var(--km); border-radius: 3mm; padding: 1.8mm 2.5mm; font-size: 10.3pt; font-weight: 700; }
.stufen8 i { width: 8mm; height: 7mm; border: 0.45mm solid var(--k); border-radius: 1.5mm; display: block; }
.scheiben { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.scheiben > div { border: 0.5mm dashed var(--km); border-radius: 3.5mm; padding: 2mm 3mm; min-height: 20mm; font: 700 10pt 'Bricolage'; color: var(--k); }
table.matrix { width: 100%; border-collapse: collapse; flex: none; }
table.matrix th { font: 700 8.5pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; }
table.matrix th .e { display: block; font-size: 14pt; }
table.matrix td { border-top: 0.3mm solid var(--linie); padding: 1.5mm 1.5mm; font-size: 10.3pt; font-weight: 700; }
table.matrix td.e { width: 8mm; font-size: 13pt; } table.matrix td.c { width: 20mm; text-align: center; }
table.matrix td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.multi { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.multi > div { border: 0.5mm solid var(--km); border-radius: 3.5mm; padding: 2.4mm 3mm; display: grid; gap: 1.2mm; }
.multi .kopf2 { display: flex; justify-content: space-between; align-items: center; font: 700 11pt 'Bricolage'; color: var(--k); }
.multi .bsp { font: 700 10.5pt 'Bricolage'; color: var(--leise); letter-spacing: .08em; }
.multi .l { border-bottom: 0.35mm solid var(--linie); height: 9.5mm; }
table.woche { width: 100%; border-collapse: collapse; flex: 1 1 auto; table-layout: fixed; }
table.woche th { font: 700 9.5pt 'Bricolage'; color: var(--k); padding: 1mm; }
table.woche td { border: 0.4mm solid var(--km); }
table.woche td.z { border: 0; font-size: 8.5pt; color: var(--leise); text-align: right; padding-right: 1.5mm; width: 18mm; font-weight: 700; }
.legende5 { display: flex; flex-wrap: wrap; gap: 1.5mm 4mm; flex: none; font-size: 10pt; font-weight: 700; }
.legende5 span { display: inline-flex; gap: 1.5mm; align-items: center; } .legende5 i { width: 6mm; height: 4.5mm; border-radius: 1mm; display: inline-block; }
.gruppen2 { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.gruppen2 > div { border-radius: 4mm; padding: 2.5mm 3.5mm; display: grid; gap: 1mm; align-content: start; }
.gruppen2 h4 { margin: 0; font: 700 12.5pt 'Bricolage'; }
table.count { width: 100%; border-collapse: collapse; flex: none; }
table.count th { font: 700 8pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; line-height: 1.15; }
table.count th .e { display: block; font-size: 13pt; }
table.count td { border-top: 0.3mm solid var(--linie); padding: 1.3mm 1.5mm; font-size: 10.2pt; font-weight: 700; }
table.count td.e { width: 8mm; font-size: 12.5pt; } table.count td.c { width: 17mm; text-align: center; }
table.count td.c i { display: inline-block; width: 5.2mm; height: 5.2mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.quiz { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm 4mm; flex: none; }
.quiz > div { border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 2.2mm 3mm; display: grid; gap: 1mm; align-content: start; }
.quiz b { font-size: 10.3pt; } .quiz .q { display: grid; gap: .6mm; font-size: 9.8pt; }
.quiz .q span { display: flex; gap: 1.5mm; align-items: center; } .quiz .q i { width: 4.5mm; height: 4.5mm; border: 0.45mm solid var(--k); border-radius: 50%; flex: none; }
.nervoes { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.nervoes > div { border-radius: 3.5mm; padding: 2.5mm 3.5mm; display: grid; gap: 1.2mm; }
.skala5 { display: flex; gap: 2mm; align-items: center; font-size: 9.5pt; }
.skala5 span { width: 8mm; height: 8mm; border: 0.45mm solid var(--k); border-radius: 50%; display: grid; place-items: center; font: 700 10pt 'Bricolage'; color: var(--k); }
table.behalten { width: 100%; border-collapse: collapse; flex: none; }
table.behalten th { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .04em; padding: 1mm; text-align: center; }
table.behalten td { border-top: 0.3mm solid var(--linie); padding: 2mm 1.5mm; text-align: center; font-size: 10.5pt; }
table.behalten td.r { text-align: left; font-weight: 700; }
table.behalten td i { display: inline-block; width: 14mm; height: 9mm; border: 0.45mm solid var(--k); border-radius: 2mm; vertical-align: middle; }
table.behalten td.w { background: var(--kz); }
`;

// ---------------------------------------------------------------- Grafiken
function zahlenfeld(seed) {
  const r = zufall(seed), plaetze = [];
  for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) plaetze.push([x, y]);
  for (let i = plaetze.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [plaetze[i], plaetze[j]] = [plaetze[j], plaetze[i]]; }
  let s = `<svg viewBox="0 0 180 100">`;
  plaetze.forEach(([x, y], i) => { const gr = 7 + r() * 7, px = 15 + x * 30 + (r() - 0.5) * 12, py = 14 + y * 19 + (r() - 0.5) * 6, rot = (r() - 0.5) * 40; s += `<text x="${px}" y="${py}" text-anchor="middle" font-family="${r() > 0.5 ? 'Bricolage' : 'Atkinson'}" font-weight="700" font-size="${gr}" fill="#1b2233" transform="rotate(${rot} ${px} ${py})">${i + 1}</text>`; });
  return s + '</svg>';
}
function eimerSvg() {
  let s = `<svg viewBox="0 0 120 150">`;
  s += `<path d="M14 22 L106 22 L96 136 Q60 144 24 136 Z" fill="#eef4fb" stroke="#2f7fbf" stroke-width="1.6"/>`;
  s += `<path d="M14 22 Q60 -6 106 22" fill="none" stroke="#2f7fbf" stroke-width="1.4"/>`;
  [[34, 'läuft über', '#d4446c'], [58, 'voll', '#a87800'], [88, 'halb voll', '#0e8a73']].forEach(([y, t, f]) => { const r = (y - 22) * 0.088; s += `<line x1="${14.5 + r}" y1="${y}" x2="${105.5 - r}" y2="${y}" stroke="${f}" stroke-width="0.6" stroke-dasharray="2 1.5"/><text x="${103 - r}" y="${y - 2}" text-anchor="end" font-family="Bricolage" font-weight="700" font-size="4.6" fill="${f}">${t}</text>`; });
  [[30, 128], [60, 140], [90, 128]].forEach(([x, y], i) => (s += `<rect x="${x - 4}" y="${y - 2}" width="8" height="6" rx="1" fill="#9aa2b1"/><rect x="${x - 1.2}" y="${y + 4}" width="2.4" height="5" fill="#9aa2b1"/><text x="${x}" y="${y + 15}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4.8" fill="#0e8a73">Hahn ${i + 1}</text>`));
  for (const [x, y] of [[40, 8], [62, 4], [82, 10]]) s += `<path d="M${x} ${y} q-4 6 0 9 q4 -3 0 -9 Z" fill="#2f7fbf" fill-opacity=".6"/>`;
  return s + '</svg>';
}
function kurveSvg() {
  let s = `<svg viewBox="0 0 200 92"><line x1="18" y1="78" x2="192" y2="78" stroke="#5b6474" stroke-width="0.6"/><line x1="18" y1="78" x2="18" y2="6" stroke="#5b6474" stroke-width="0.6"/>`;
  s += `<path d="M20 74 C60 74 70 12 105 12 C140 12 150 74 190 74" fill="none" stroke="#0e8a73" stroke-width="2.2"/>`;
  s += `<text x="10" y="40" transform="rotate(-90 10 40)" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5.4" fill="#5b6474">Leistung</text><text x="105" y="88" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5.4" fill="#5b6474">Druck →</text>`;
  [[38, 'wenig Druck:', 'langweilig'], [172, 'zu viel Druck:', 'blockiert']].forEach(([x, a, b]) => (s += `<text x="${x}" y="60" text-anchor="middle" font-family="Atkinson" font-size="4.6" fill="#1b2233">${a}</text><text x="${x}" y="66" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4.8" fill="#0e8a73">${b}</text>`));
  s += `<text x="105" y="6" text-anchor="middle" font-family="Atkinson" font-size="4.6" fill="#1b2233">etwas Druck:</text><text x="105" y="24" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5.2" fill="#0e8a73">am besten!</text>`;
  return s + '</svg>';
}

// ---------------------------------------------------------------- Schülerheft
function heft() {
  zuruecksetzen(); NEU = {};
  const s = [];
  const sk5 = (links = '', rechts = '') => `<div class="skala5">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div>${links ? `<span class="klein">${links}</span>` : ''}`;
  s.push(deckel('Stress erkennen, ruhig bleiben, gut planen und mutig in die Prüfung gehen', [['u-yusuf', 80], ['u-lea', 80], ['u-lio', 60], ['u-chloe', 80], ['u-noah', 82], ['u-amira', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Tests, Streit, zu viele Aufgaben, Erwartungen von anderen: Druck kennt jeder. Ein bisschen Stress ist normal, manchmal sogar gut. Zu viel Stress macht krank und schlecht gelaunt. In diesem Kapitel findest du heraus, was dich stresst, testest, was Zeitdruck mit dir macht, und lernst die Warnsignale deines Körpers kennen.', [
    ['1.1', 'Das Stress-Barometer', meta(['uhr', '17 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe'])],
    ['1.2', 'Experiment: Zahlensuche unter Zeitdruck', meta(['uhr', '20 Min'], ['allein', 'allein'])],
    ['1.3', 'Mein Stress-Eimer', meta(['uhr', '20 Min'], ['stift', 'zeichnen'])],
    ['1.4', 'Meine Stress-Ampel und mein Gelb-Plan', meta(['uhr', '30 Min'], ['paar', 'zu zweit'], ['allein', 'allein'])],
  ], 'Was setzt mich unter Druck?', 'k1-kopf'));

  s.push(seite(1, `${merk('barometer')}
    ${ueb('1.1', 'Das Stress-Barometer', meta(['uhr', '17 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe']))}
    <p class="lead">Auf dem Boden ist eine Linie: Ein Ende heißt <b>kein Stress</b>, das andere <b>großer Stress</b>. Eure Lehrerin oder euer Lehrer liest eine Situation vor, und du stellst dich dorthin, wo es für dich passt. Danach kreuzt du im Heft an. ${mat(M.schilder)}</p>
    ${skala(BAROMETER, 'kein Stress', 'großer Stress')}
    ${wissen('Bei derselben Situation stehen nicht alle am selben Platz. Was für den einen großer Stress ist, ist für die andere kein Problem. Darum ist kein Stress „falsch“ oder „übertrieben“.')}
    <div class="ankreuzen"><b>Was stresst dich am meisten?</b><span><i></i> Schule</span><span><i></i> Familie</span><span><i></i> Freunde</span><span><i></i> Handy</span><span><i></i> Sport</span></div>
    ${teil('?', 'Sucht zu zweit die Situation, bei der ihr am weitesten auseinanderliegt. Erklärt es euch.')}
    <div class="zwei">${satzzeile('Für mich ist das')}${satzzeile('Für dich ist das')}</div>
    ${satzzeile('Der Unterschied liegt an')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('u-lea', 44), 'Vor der Gruppe reden? Für mich großer Stress!', 20)}
      ${sprecher(peep('u-noah', 46), 'Und ich mache das total gern.', 22)}
    </div>
  `));

  s.push(seite(1, `${merk('zahlen')}
    ${ueb('1.2', 'Experiment: Zahlensuche unter Zeitdruck', meta(['uhr', '20 Min'], ['allein', 'allein']))}
    <p class="lead">Such die Zahlen <b>der Reihe nach</b>: 1, 2, 3 … und streich jede durch. Du hast pro Runde eine Minute. In Runde 1 ist es ruhig. In Runde 2 macht eure Lehrerin oder euer Lehrer Druck: zählt laut die Sekunden runter und ruft „Schneller!“. Keine Sorge, das gehört zum Experiment.</p>
    ${vorhersage('In welcher Runde schaffst du mehr?', ['Runde 1, ruhig', 'Runde 2, mit Druck', 'gleich viele'])}
    <div class="feldpaar">
      <div class="zfeld"><div class="kopf2"><span>Runde 1 · ruhig</span>${feld('bis', '', 12)}</div>${zahlenfeld(11)}<div class="stw"><span>Stress:</span>${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div></div>
      <div class="zfeld"><div class="kopf2"><span>Runde 2 · mit Druck</span>${feld('bis', '', 12)}</div>${zahlenfeld(29)}<div class="stw"><span>Stress:</span>${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div></div>
    </div>
    ${teil('!', 'Was hat dein Körper in Runde 2 gemacht? Kreuz an.')}
    ${tickliste(DRUCK_SIGNALE, 3)}
    <p class="klein">Ehrlich auswerten: In Runde 2 hattest du schon Übung. Das macht schneller. Hast du trotzdem weniger geschafft? Dann hat dich der Druck richtig gebremst.</p>
    ${teil('?', 'Du weißt jetzt, wie sich Zeitdruck anfühlt. Wo hast du dieses Gefühl im echten Leben? Kreuz an.')}
    ${tickliste(DRUCK_ALLTAG, 3)}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 40mm">
      ${wissen('Viele schaffen unter Druck <b>weniger</b>, obwohl sie sich mehr anstrengen. Der Kopf ist mit dem Stress beschäftigt und hat weniger Platz für die Aufgabe. Manche werden aber auch schneller. In Kapitel 2 findest du heraus, wie viel Druck dir guttut.')}
      ${peep('k1-zeit', 40)}
    </div>
  `));

  s.push(seite(1, `
    ${ueb('1.3', 'Mein Stress-Eimer', meta(['uhr', '20 Min'], ['stift', 'zeichnen']))}
    <p class="lead">Stell dir vor, in dir ist ein Eimer. Jeder Stress ist ein Tropfen, der hineinfällt. Wenn der Eimer überläuft, wird man krank, weint oder rastet aus. Zum Glück hat der Eimer <b>Hähne</b>: Dinge, die den Stress wieder ablaufen lassen.</p>
    <div class="eimer-zeile">
      <div>${eimerSvg()}</div>
      <div style="display:grid;gap:2.5mm;align-content:start">
        ${aktion('stift', 'So gehst du vor', ['Zeichne in den Eimer Tropfen und schreib in jeden ein Stichwort: Was stresst dich gerade?', 'Mal den Eimer so hoch mit Wasser aus, wie voll er sich gerade anfühlt.', 'Schreib an die drei Hähne, was deinen Stress ablaufen lässt.'])}
        ${ideen('Tropfen:', TROPFEN)}
        ${ideen('Hähne:', HAEHNE)}
      </div>
    </div>
    ${regel('Dein Eimer ist nur für dich. Wenn er überläuft oder schon lange sehr voll ist, sprich mit jemandem, dem du vertraust.')}
    ${ankreuzen('Mein Eimer ist gerade:', ['fast leer', 'halb voll', 'voll', 'läuft über'])}
  `));

  s.push(seite(1, `${merk('ampel')}
    ${ueb('1.4', 'Meine Stress-Ampel', meta(['uhr', '20 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Dein Körper zeigt dir, wann es zu viel wird, wie eine Ampel. Kreuz an, was du bei dir kennst. Vergleicht dann zu zweit: Wer hat welche Signale?</p>
    <div class="ampel3">${AMPEL.map(([f, e, t, l]) => `<div style="border-color:${f};color:${f}"><h4><span class="e">${e}</span>${t}</h4>${l.map((x) => `<span class="sg"><i></i><span style="color:var(--tinte)">${x}</span></span>`).join('')}</div>`).join('')}</div>
    <div class="gelbplan"><b>🟡 Mein Gelb-Plan</b>
      <div class="satz"><span>Wenn ich merke:</span><span class="l"></span></div>
      <div class="satz"><span>dann mache ich:</span><span class="l"></span></div>
      <span class="klein">Zum Beispiel: „Wenn ich merke, dass meine Schultern hochgehen, dann mache ich den Schulter-Check.“</span></div>
    ${aktion('herz', 'Der Schulter-Check: eine Minute', 'Zieh die Schultern hoch bis zu den Ohren. Halte sie fünf Sekunden. Lass sie fallen und atme lang aus. Dreimal. Dann kreis die Schultern langsam nach hinten. Merkst du den Unterschied?', '!')}
    ${wissen('Wer seine gelben Signale kennt, kann früh etwas tun, bevor die Ampel auf Rot springt. Gelb heißt: Pause, Hahn aufdrehen, mit jemandem reden.')}
    ${check(['Ich weiß, was mich stresst.', 'Ich kenne meine gelben Warnsignale.', 'Ich habe einen Plan für Gelb.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Bei Stress schaltet dein Körper auf Alarm, ganz von allein. Das war früher überlebenswichtig, als Menschen vor wilden Tieren fliehen mussten. Heute ist der „Feind“ oft ein Test oder ein Streit. In diesem Kapitel erlebst du die Stressreaktion im Spiel, testest im Experiment, wie viel Druck gut ist, und lernst eine starke Entspannungsübung.', [
    ['2.1', 'Kampf, Flucht oder Erstarren', meta(['uhr', '22 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe'])],
    ['2.2', 'Das Büroklammer-Experiment', meta(['uhr', '28 Min'], ['gruppe', 'Gruppe'])],
    ['2.3', 'Guter Stress, schlechter Stress', meta(['uhr', '15 Min'], ['paar', 'zu zweit'])],
    ['2.4', 'Anspannen und loslassen', meta(['uhr', '22 Min'], ['allein', 'allein'])],
  ], 'Wie viel Druck tut mir gut?', 'k2-kopf'));

  s.push(seite(2, `
    ${ueb('2.1', 'Kampf, Flucht oder Erstarren', meta(['uhr', '22 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe']))}
    <p class="lead">Bei Gefahr hat der Körper drei Notprogramme. Im Spiel probierst du sie aus. Eure Lehrerin oder euer Lehrer ruft ein Wort, und alle reagieren so schnell wie möglich. Wer falsch reagiert, macht trotzdem weiter.</p>
    <div class="reaktion4">${STRESS_REAKTION.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span></div>`).join('')}</div>
    ${teil('!', 'Was passiert im Körper bei Alarm? Kreuz an, was du schon gespürt hast.')}
    ${tickliste(KOERPER_STRESS, 2)}
    ${ankreuzen('Mein Notprogramm bei einem Streit ist meistens:', ['Kampf', 'Flucht', 'Erstarren'])}
    ${teil('?', 'Wann hilft dir der Alarm, wann stört er? Kreuz an.')}
    ${matrix(['hilft', 'stört'], ['Ein Auto kommt sehr schnell auf dich zu.', 'Du sitzt in einer Prüfung.', 'Du stehst beim Sport am Start.', 'Jemand schreibt dir etwas Gemeines.'])}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 52mm">
      ${wissen('Bei Alarm schüttet der Körper <b>Stresshormone</b> aus, zum Beispiel Adrenalin. Das Herz pumpt, die Muskeln spannen sich, der Körper ist bereit zu kämpfen oder wegzurennen. Nur: Bei einem Test hilft weder Kämpfen noch Weglaufen. Darum ist es gut, den Alarm wieder abschalten zu können.')}
      ${peep('k2-kampf', 52)}
    </div>
  `));

  s.push(seite(2, `${merk('klammer')}
    ${ueb('2.2', 'Das Büroklammer-Experiment', meta(['uhr', '28 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Mach in einer Minute eine möglichst lange Kette aus Büroklammern. Jeder spielt drei Runden, mit verschieden viel Druck. Die anderen sind Zuschauer. Damit die Übung nicht schummelt, beginnt <b>nicht jeder mit derselben Runde</b>.</p>
    <div class="zwei" style="grid-template-columns:1fr 1fr;align-items:center">
      <table class="reihe"><tbody>${REIHENFOLGE.map((r, p) => `<tr><td class="p">Person ${p + 1}</td><td>${r.map((i) => `<span class="e">${KLAMMER_RUNDEN[i][0]}</span>`).join(' → ')}</td></tr>`).join('')}</tbody></table>
      <p class="klein">Zu viert oder zu fünft: Person 4 spielt wie Person 1, Person 5 wie Person 2. Vor dem Start hat jeder 30 Sekunden zum Ausprobieren.</p>
    </div>
    ${vorhersage('Wann schaffst du die längste Kette?', ['ohne Druck', 'mit etwas Druck', 'mit viel Druck'])}
    <table class="drei"><thead><tr><th></th><th>So läuft die Runde</th><th>Meine Kette</th><th>Gruppe zusammen</th></tr></thead><tbody>
      ${KLAMMER_RUNDEN.map(([e, t, b]) => `<tr><td class="r"><span class="e">${e}</span> ${t}</td><td style="font-size:9.5pt;color:var(--leise);text-align:left">${b}</td><td><i></i></td><td><i></i></td></tr>`).join('')}
    </tbody></table>
    ${regel('Fair bleiben: Die Zuschauer machen Druck, aber niemand beleidigt oder lacht aus.')}
    ${teil('!', 'Die Stress-Kurve: Mal mit einem Kreuz ein, wo du am besten warst.')}
    <div class="kurve">${kurveSvg()}</div>
    ${wissen('Ein bisschen Druck macht wach und schnell. Zu viel Druck blockiert. Forscher nennen das die <b>Stress-Kurve</b>. Wo der beste Punkt liegt, ist bei jedem anders. Bei einer einfachen Aufgabe hilft mehr Druck, bei einer schweren weniger.')}
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Guter Stress, schlechter Stress', meta(['uhr', '15 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Guter Stress fühlt sich spannend an, er geht vorbei, und man wächst daran. Schlechter Stress hört nicht auf und macht dich klein. Aber was für wen gut ist, ist verschieden. Kreuz <b>allein</b> an. Vergleicht dann zu zweit.</p>
    <table class="gs"><thead><tr><th></th><th></th><th style="color:#0e8a73">🙂 guter Stress</th><th style="color:#d4446c">😣 schlechter Stress</th><th style="color:#5b6474">🤔 kommt drauf an</th></tr></thead><tbody>
      ${GUT_SCHLECHT.map(([e, t]) => `<tr><td class="e">${e}</td><td>${t}</td><td class="c" style="color:#0e8a73"><i></i></td><td class="c" style="color:#d4446c"><i></i></td><td class="c" style="color:#5b6474"><i></i></td></tr>`).join('')}
    </tbody></table>
    <div class="satz"><b style="color:var(--k)">Hier haben wir verschieden angekreuzt:</b><span class="l"></span></div>
    ${teil('?', 'Und wann hilft dir ein bisschen Druck? Kreuz an.')}
    ${tickliste(DRUCK_HILFT, 3)}
    ${wissen('Ob Stress gut oder schlecht ist, hängt oft davon ab, ob du das Gefühl hast, es zu schaffen. Eine Prüfung, für die du gelernt hast, kann sogar Spaß machen. Darum hilft gute Vorbereitung gegen schlechten Stress.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k2-publikum', 40), 'Vor dem Finale war ich nervös, aber auf eine gute Art!', 20)}</div>
  `));

  s.push(seite(2, `${merk('pmr')}
    ${ueb('2.4', 'Anspannen und loslassen', meta(['uhr', '22 Min'], ['allein', 'allein']))}
    <p class="lead">Eure Lehrerin oder euer Lehrer führt dich durch den Körper. Du spannst eine Muskelgruppe fünf Sekunden fest an und lässt dann ganz locker. So spürst du den Unterschied zwischen angespannt und entspannt.</p>
    <div class="reaktion4">${[['✊', 'Hände und Arme'], ['🙆', 'Schultern'], ['😬', 'Gesicht'], ['🦵', 'Bauch und Beine']].map(([e, t], i) => `<div><span class="e">${e}</span><b>${i + 1}</b><span>${t}</span></div>`).join('')}</div>
    <div class="nervoes">
      <div style="background:#f3f5f8"><b>Wie angespannt bin ich vorher?</b>${sk5('1 = ganz locker · 5 = sehr angespannt')}</div>
      <div style="background:var(--kz)"><b>Und nachher?</b>${sk5('1 = ganz locker · 5 = sehr angespannt')}</div>
    </div>
    ${ankreuzen('Wo könntest du die Übung brauchen?', ['abends im Bett', 'vor einem Test', 'nach Streit', 'nie'])}
    ${wissen('Diese Übung heißt <b>Progressive Muskelentspannung</b>. Wer sie öfter macht, kann sich irgendwann in einer Minute entspannen, auch abends im Bett oder kurz vor einer Prüfung.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k2-locker', 50)}</div>
    ${check(['Ich weiß, was bei Stress im Körper passiert.', 'Ich weiß, dass etwas Druck helfen kann und zu viel blockiert.', 'Ich kann mich mit Anspannen und Loslassen entspannen.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Viel Stress entsteht, wenn sich Aufgaben stapeln und man nicht weiß, wo man anfangen soll. Dann hilft ein Plan. In diesem Kapitel schneidest du einen Aufgaben-Berg in kleine Scheiben, sortierst, was jetzt dran ist, testest im Experiment, was passiert, wenn man zwei Dinge gleichzeitig macht, und schaust auf deine Woche.', [
    ['3.1', 'Der Aufgaben-Berg', meta(['uhr', '22 Min'], ['gruppe', 'Gruppe'], ['allein', 'allein'])],
    ['3.2', 'Jetzt oder später?', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['3.3', 'Das Multitasking-Experiment', meta(['uhr', '20 Min'], ['paar', 'zu zweit'])],
    ['3.4', 'Meine Woche', meta(['uhr', '22 Min'], ['stift', 'malen'], ['allein', 'allein'])],
  ], 'Wie schaffe ich alles, ohne durchzudrehen?', 'k3-kopf'));

  s.push(seite(3, `${merk('berg')}
    ${ueb('3.1', 'Der Aufgaben-Berg', meta(['uhr', '22 Min'], ['gruppe', 'Gruppe'], ['allein', 'allein']))}
    <p class="lead">„Referat in zwei Wochen“ klingt wie ein riesiger Berg. In kleinen Scheiben ist er gar nicht mehr so schlimm. Bringt die Schritte in eine sinnvolle Reihenfolge.</p>
    ${aktion('karten', `In der Gruppe ${mat(M.schritte)}`, ['Jeder schreibt zuerst allein die Zahlen 1 bis 8 in die Kästchen im Heft.', 'Dann legt ihr zusammen die Schritt-Karten. Wo seid ihr euch nicht einig? Wer überzeugt die anderen?', 'Ändere deine Zahlen, wenn du willst.'])}
    <div class="stufen8">${REFERAT.map((t) => `<div><i></i><span>${esc(t)}</span></div>`).join('')}</div>
    ${teil('!', 'Und jetzt du: Schneid eine eigene große Aufgabe in drei kleine Scheiben.')}
    <div class="satz"><b style="color:var(--k)">Meine große Aufgabe:</b><span class="l"></span></div>
    <div class="scheiben"><div>Scheibe 1</div><div>Scheibe 2</div><div>Scheibe 3</div></div>
    <div class="satz"><b style="color:var(--k)">Scheibe 1 mache ich am:</b><span class="l"></span></div>
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 46mm">
      ${wissen('Fachleute nennen das die <b>Salami-Taktik</b>: Eine große Aufgabe schneidet man in dünne Scheiben. Jede Scheibe ist leicht zu schaffen, und nach jeder kannst du einen Haken machen.')}
      ${peep('k3-plan', 46)}
    </div>
  `));

  s.push(seite(3, `${merk('jetzt')}
    ${ueb('3.2', 'Jetzt oder später?', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Nicht alles muss sofort passieren. Sortiert in der Gruppe die Aufgaben-Karten auf die vier Felder der Matte. Kreuz dann im Heft an, wo ihr jede Aufgabe hingelegt habt. ${mat(M.aufgaben, M.matte)}</p>
    <table class="matrix"><thead><tr><th></th><th></th>${SPALTEN.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${AUFGABEN.map(([e, t]) => `<tr><td class="e">${e}</td><td>${t}</td>${SPALTEN.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    <div class="satz"><b style="color:var(--k)">Bei dieser Karte haben wir lange diskutiert:</b><span class="l"></span></div>
    ${wissen('<b>Jetzt sofort</b> ist, was wichtig ist und bald fällig. <b>Planen</b> ist, was wichtig ist, aber noch Zeit hat: Genau das vergisst man leicht, bis es zu spät ist. <b>Hilfe holen</b> ist, was du nicht allein schaffst. Und manches <b>kann warten</b>.')}
  `));

  s.push(seite(3, `${merk('multi')}
    ${ueb('3.3', 'Das Multitasking-Experiment', meta(['uhr', '20 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Kann man zwei Dinge gleichzeitig machen? Teste es. Dein Partner stoppt die Zeit. Zu dritt: Einer stoppt, zwei schreiben.</p>
    ${vorhersage('Welche Runde geht schneller?', ['Runde 1', 'Runde 2', 'gleich schnell'])}
    <div class="multi">
      <div><div class="kopf2"><span>Runde 1 · nacheinander</span>${feld('Zeit:', 'Sek.', 13)}</div><span class="bsp">A B C D E F G H I J</span><span class="bsp">1 2 3 4 5 6 7 8 9 10</span><span class="klein">Schreib erst alle Buchstaben, dann alle Zahlen.</span><div class="l"></div><div class="l"></div></div>
      <div><div class="kopf2"><span>Runde 2 · abwechselnd</span>${feld('Zeit:', 'Sek.', 13)}</div><span class="bsp">A 1 B 2 C 3 D 4 E 5 …</span><span class="bsp">… bis J 10</span><span class="klein">Schreib immer einen Buchstaben, dann eine Zahl.</span><div class="l"></div><div class="l"></div></div>
    </div>
    <div class="ankreuzen">${feld('Fehler in Runde 1:', '', 10)}${feld('Fehler in Runde 2:', '', 10)}${ankreuzen('', ['Vorhersage richtig', 'falsch'])}</div>
    ${teil('!', 'Du weißt jetzt: Hin und her kostet Zeit. Wann machst du zwei Dinge gleichzeitig? Kreuz an.')}
    ${tickliste(ZWEI_DINGE, 3)}
    <div class="satz"><b style="color:var(--k)">Mein Plan: Wenn ich lerne, liegt mein Handy</b><span class="l"></span></div>
    ${wissen('Das Gehirn macht nicht zwei Dinge gleichzeitig. Es springt hin und her, und jeder Sprung kostet Zeit und macht Fehler. Darum: eins nach dem anderen. Und nach 20 bis 30 Minuten eine kurze Pause mit Bewegung, dann lässt die Konzentration weniger nach.')}
    ${fall('Du lernst für den Test von morgen. In der Gruppe plant ihr gerade das Wochenende. Wer jetzt nicht antwortet, kann nicht mitentscheiden.', 'Was machst du?', ['Handy bleibt weg', 'ich antworte schnell', 'ich sage kurz Bescheid und lerne weiter'])}
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Meine Woche', meta(['uhr', '22 Min'], ['stift', 'malen'], ['allein', 'allein']))}
    <p class="lead">Wie sieht deine Woche nach der Schule aus? Mal jedes Kästchen in der Farbe aus, die meistens passt. So siehst du auf einen Blick, ob genug Platz für Ausruhen und Freunde bleibt.</p>
    <div class="legende5">${WOCHE_FARBEN.map(([f, t]) => `<span><i style="background:${f}"></i>${t}</span>`).join('')}</div>
    <table class="woche"><thead><tr><th></th>${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((t) => `<th>${t}</th>`).join('')}</tr></thead><tbody>
      ${['14–16 Uhr', '16–18 Uhr', '18–20 Uhr', '20–22 Uhr'].map((z) => `<tr><td class="z">${z}</td>${'<td></td>'.repeat(7)}</tr>`).join('')}
    </tbody></table>
    ${ankreuzen('Was fällt dir auf?', ['passt gut', 'zu wenig Pause', 'zu viel Handy', 'zu wenig Bewegung'])}
    <div class="satz"><b style="color:var(--k)">Das will ich nächste Woche ändern:</b><span class="l"></span></div>
    ${check(['Ich kann eine große Aufgabe in kleine Schritte teilen.', 'Ich weiß, was jetzt dran ist und was warten kann.', 'Ich weiß, dass eins nach dem anderen schneller geht.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Prüfungen machen vielen Angst. Ein bisschen Aufregung ist normal und hilft sogar. Damit die Angst nicht zu groß wird, helfen zwei Dinge: gut lernen und einen Plan für den Prüfungstag haben. In diesem Kapitel testest du im Experiment, wie man am besten lernt, und machst eine Generalprobe.', [
    ['4.1', 'Das Lern-Experiment', meta(['uhr', '20 Min'], ['allein', 'allein'])],
    ['4.2', 'Der Prüfungs-Countdown', meta(['uhr', '22 Min'], ['gruppe', 'Gruppe'])],
    ['4.3', 'Die Generalprobe', meta(['uhr', '25 Min'], ['allein', 'allein'])],
    ['4.4', 'Reise in den Prüfungstag', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Wie gehe ich ruhig in eine Prüfung?', 'k4-kopf'));

  s.push(seite(4, `${merk('lernen')}
    ${ueb('4.1', 'Das Lern-Experiment', meta(['uhr', '20 Min'], ['allein', 'allein']))}
    <p class="lead">Du bekommst zwei Listen mit je 10 Wörtern. Jede Liste lernst du drei Minuten lang, aber auf eine andere Art. Dann testest du: heute und <b>nächste Woche noch einmal</b>. ${mat(M.listen)}</p>
    ${vorhersage('Von welcher Liste behältst du mehr?', ['Liste A', 'Liste B', 'gleich viel'])}
    <div class="gruppen2">
      <div style="background:#eef4fb"><h4 style="color:#2f7fbf">📖 Liste A: lesen</h4><p>Du liest die Liste drei Minuten lang immer wieder durch. Langsam und genau.</p></div>
      <div style="background:var(--kz)"><h4 style="color:var(--k)">🙈 Liste B: abfragen</h4><p>Du liest die Liste einmal. Dann drehst du sie um und sagst leise, welche Wörter du noch weißt. Nachschauen, umdrehen, wieder abfragen.</p></div>
    </div>
    ${teil('!', 'Test: Schreib alle Wörter auf einen Zettel, an die du dich erinnerst. Zähl dann und trag ein.')}
    <table class="behalten"><thead><tr><th></th><th>📖 Liste A: lesen</th><th>🙈 Liste B: abfragen</th></tr></thead><tbody>
      <tr><td class="r">Heute, am Ende der Stunde</td><td>${feld('', 'von 10', 12)}</td><td>${feld('', 'von 10', 12)}</td></tr>
      <tr><td class="r">Nächste Woche, ohne zu lernen</td><td class="w">${feld('', 'von 10', 12)}</td><td class="w">${feld('', 'von 10', 12)}</td></tr>
    </tbody></table>
    <p class="klein">Ehrlich auswerten: Heute ist der Unterschied oft klein, manchmal liegt sogar Lesen vorn. Spannend wird es nächste Woche.</p>
    ${ankreuzen('Nächste Woche: Vorhersage richtig?', ['ja', 'nein'])}
    ${teil('?', 'So frage ich mich beim nächsten Test ab. Kreuz eins an.')}
    ${tickliste([['🗂️', 'Lernkarten'], ['👥', 'jemand fragt mich'], ['📄', 'leeres Blatt füllen'], ['🎙️', 'laut erklären'], ['❓', 'eigene Fragen schreiben'], ['📱', 'Quiz am iPad']], 3)}
    ${satzzeile('Fach und Tag:')}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 46mm">
      ${wissen('Sich selbst abfragen ist stärker als nur lesen. Beim Abfragen muss das Gehirn das Wissen selbst hervorholen. Das ist anstrengender, aber es bleibt länger hängen. Forscher nennen das den <b>Test-Effekt</b>. Lernkarten funktionieren genau so.')}
      ${peep('k4-lernen', 46)}
    </div>
  `));

  s.push(seite(4, `${merk('countdown')}
    ${ueb('4.2', 'Der Prüfungs-Countdown', meta(['uhr', '22 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Wann ist welcher Tipp dran? Legt die Tipp-Karten in der Gruppe an die richtige Stelle des Countdowns. Kreuz im Heft an. Manche Tipps passen zweimal. ${mat(M.tipps, M.countdown)}</p>
    <table class="count"><thead><tr><th></th><th></th>${COUNTDOWN.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${PRUEF_TIPPS.map(([e, t]) => `<tr><td class="e">${e}</td><td>${t}</td>${COUNTDOWN.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${teil('!', 'Mein Prüfungs-Plan: Mal die drei Tipps an, die du beim nächsten Test ausprobierst.')}
    <div class="satz"><b style="color:var(--k)">Mein nächster Test:</b><span class="l"></span><b style="color:var(--k)">am</b><span class="l" style="flex:0 0 34mm"></span></div>
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 50mm">
      ${wissen('Gegen Prüfungsangst hilft vor allem eines: das Gefühl, vorbereitet zu sein. Wer früh anfängt und sich abfragt, geht ruhiger hinein. Und wer für den Prüfungstag einen Plan hat, muss in der Aufregung nicht nachdenken.')}
      ${peep('k4-mut', 50)}
    </div>
  `));

  s.push(seite(4, `${merk('probe')}
    ${ueb('4.3', 'Die Generalprobe', meta(['uhr', '25 Min'], ['allein', 'allein']))}
    <p class="lead">Eine Mini-Prüfung wie echt: still, mit Uhr, acht Minuten. Alle Fragen kommen aus diesem Heft. Es gibt keine Note, es geht nur ums Üben. Vorher machst du deinen Mut-Plan.</p>
    <div class="nervoes">
      <div style="background:#f3f5f8"><b>Wie nervös bin ich jetzt?</b>${sk5('1 = ganz ruhig · 5 = sehr nervös')}</div>
      <div style="background:var(--kz)"><b>Mein Mut-Plan</b><span class="klein">Dreimal lang ausatmen und leise meinen Satz sagen. Kreis ihn ein:</span><div class="kreis-chips">${MUT_SAETZE.map((t) => `<span style="font-size:9pt">${t}</span>`).join('')}</div></div>
    </div>
    <div class="quiz">${MINI_PRUEFUNG.map(([f, o], i) => `<div><b>${i + 1}. ${esc(f)}</b><div class="q">${o.map((x) => `<span><i></i>${esc(x)}</span>`).join('')}</div></div>`).join('')}</div>
    <div class="nervoes">
      <div style="background:var(--kz)"><b>Wie nervös war ich während der Prüfung?</b>${sk5()}</div>
      <div style="background:#f3f5f8">${feld('Richtige Antworten:', 'von 6', 12)}</div>
    </div>
    ${ankreuzen('Hat der Mut-Plan geholfen?', ['ja', 'ein bisschen', 'nein'])}
  `));

  s.push(seite(4, `${merk('reise')}
    ${ueb('4.4', 'Reise in den Prüfungstag', meta(['uhr', '10 Min'], ['allein', 'allein']))}
    <p class="lead">Eure Lehrerin oder euer Lehrer liest eine Reise vor. Du gehst in Gedanken Schritt für Schritt durch einen Prüfungstag, an dem alles ruhig läuft: aufwachen, frühstücken, ankommen, anfangen, eine schwere Aufgabe, fertig.</p>
    ${regel('Du darfst die Augen offen lassen. Wenn ein unangenehmes Bild kommt, atmest du lang aus und gehst in Gedanken zum nächsten Schritt.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k4-ruhig', 64)}</div>
    ${teil('!', 'Welcher Moment war in der Reise am schwierigsten? Kreuz an.')}
    ${tickliste([['⏰', 'aufwachen'], ['🚌', 'der Schulweg'], ['🚪', 'in den Raum gehen'], ['📄', 'das Blatt umdrehen'], ['❓', 'eine schwere Aufgabe'], ['🔔', 'abgeben']], 3)}
    <div class="satz"><b style="color:var(--k)">In diesem Moment hilft mir:</b><span class="l"></span></div>
    ${wissen('Sportler und Musiker üben wichtige Momente oft zuerst im Kopf. Wer einen Ablauf in Gedanken ruhig durchgespielt hat, ist im echten Moment weniger überrascht.')}
    ${check(['Ich weiß, wie ich am besten lerne.', 'Ich habe einen Plan für den Prüfungstag.', 'Ich kenne einen Mut-Satz für schwierige Momente.'])}
  `));
  s.push(zwickSeite('03', seite, merk('zwick'), M.zwick));
  return s.join('\n');
}


// ---------------------------------------------------------------- Material
const MAT_CSS = `
.zwei-schilder { flex: 1; display: grid; grid-template-rows: 1fr 1fr; }
.zwei-schilder > div { display: grid; place-items: center; align-content: center; gap: 4mm; text-align: center; border-bottom: 0.4mm dashed #8f9a94; }
.zwei-schilder > div:last-child { border-bottom: 0; }
.zwei-schilder .e { font-family: 'Noto Color Emoji'; font-size: 60pt; line-height: 1; }
.zwei-schilder h1 { font-size: 46pt; }
.mmatte { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 4mm; }
.mmatte > div { border: 0.8mm solid; border-radius: 6mm; display: grid; place-items: center; align-content: center; gap: 3mm; }
.mmatte .e { font-family: 'Noto Color Emoji'; font-size: 40pt; } .mmatte b { font: 700 22pt 'Bricolage'; }
.listen4 { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.listen4 > div { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 7mm 9mm; display: flex; flex-direction: column; gap: 1.6mm; }
.listen4 h2 { font-size: 17pt; margin-bottom: 2mm; }
.listen4 .w { font: 700 15pt 'Bricolage'; border-bottom: 0.3mm solid var(--linie); padding: .8mm 0; display: flex; gap: 3mm; }
.listen4 .w span { font-size: 10pt; color: var(--leise); width: 6mm; }
.cd4 { flex: 1; display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; }
.cd4 > div { border: 0.6mm solid #f2b3c5; border-radius: 5mm; padding: 4mm; display: grid; justify-items: center; align-content: start; gap: 2mm; background: #fff; }
.cd4 .e { font-family: 'Noto Color Emoji'; font-size: 30pt; } .cd4 b { font: 700 15pt 'Bricolage'; text-align: center; }
`;

function material() {
  const b = [];
  const k = (key) => [MI[key].kap, MI[key].code, MI[key].titel, minfo(key)];
  const vi = ['#3d33a8', '#eceafc'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  b.push(mseite(...k('schilder'), `<div class="zwei-schilder"><div style="background:#dcf2ec"><span class="e">😌</span><h1 style="color:#0e8a73">kein Stress</h1></div><div style="background:#fbe3ea"><span class="e">😫</span><h1 style="color:#d4446c">großer Stress</h1></div></div>`));
  b.push(mraster(...k('schritte'), [...[...REFERAT].sort((a, z) => a.localeCompare(z, 'de')).map((w) => karte('Aufgaben-Berg', vi[0], vi[1], 'Übung 3.1', { w }, 'text')), ...Array(4).fill(leerkarte('Aufgaben-Berg', vi[0], vi[1], 'eigener Schritt'))]));
  b.push(mraster(...k('aufgaben'), AUFGABEN.map(([e, w]) => karte('Jetzt oder später?', or[0], or[1], 'Übung 3.2', { e, w }, 'text'))));
  b.push(mseite(...k('matte'), `<p style="text-align:center;font:700 22pt Bricolage;color:#e08a0b">Jetzt oder später?</p><div class="mmatte">${SPALTEN.map(([e, t], i) => `<div style="border-color:${['#d4446c', '#5a4fcf', '#0e8a73', '#9aa2b1'][i]}"><span class="e">${e}</span><b>${t}</b></div>`).join('')}</div>`));
  const liste = (t, f, l) => `<div><h2 style="color:${f}">${t}</h2>${l.map((w, i) => `<div class="w"><span>${i + 1}</span>${w}</div>`).join('')}</div>`;
  b.push(mseite(...k('listen'), `<div class="listen4">${liste('📖 Liste A: lesen', '#2f7fbf', LISTE_A)}${liste('🙈 Liste B: abfragen', '#d4446c', LISTE_B)}${liste('📖 Liste A: lesen', '#2f7fbf', LISTE_A)}${liste('🙈 Liste B: abfragen', '#d4446c', LISTE_B)}</div>`));
  b.push(mraster(...k('tipps'), PRUEF_TIPPS.map(([e, w]) => karte('Prüfungs-Tipp', ro[0], ro[1], 'Übung 4.2', { e, w }, 'text'))));
  b.push(mseite(...k('countdown'), `<p style="text-align:center;font:700 22pt Bricolage;color:#d4446c">Der Prüfungs-Countdown</p><div class="cd4">${COUNTDOWN.map(([e, t]) => `<div><span class="e">${e}</span><b>${t}</b></div>`).join('')}</div>`));
  b.push(...zwickBlaetter(minfo('zwick'), MI.zwick));
  return b.join('\n');
}


// ---------------------------------------------------------------- Kleines Lehrerheft
const { lseite, lband } = lehrerRahmen({ nr: '03', thema: 'Druck', KAP, kopfText: 'Lehrerheft' });
const LH_CSS = `
.l-kap { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.l-kap > div { border-radius: 3mm; padding: 2.4mm 3.4mm; background: var(--kz); font-size: 9pt; }
.l-kap b { font: 700 11pt 'Bricolage'; color: var(--k); display: block; margin-bottom: .6mm; }
.l-druck2 { columns: 2; column-gap: 6mm; font-size: 8.6pt; } .l-druck2 > div { break-inside: avoid; padding: .7mm 0; border-bottom: 0.25mm solid var(--linie); } .l-druck2 span { color: var(--leise); }
`;
const mc = (key) => mcode(M[key]);
function lehrerheft() {
  const p = [];
  p.push(lseite(null, `
    <div class="l-deckel"><span class="kicker">Kompass · Heft #03 · Lehrerheft · Fassung 7</span><h1>Druck · vier Doppelstunden</h1>
      <p>Die Jugendlichen erkennen, was sie stresst und wie ihr Körper reagiert, erleben in Experimenten, wie Zeitdruck, Zuschauer und Multitasking ihre Leistung verändern, lernen zu planen und gehen mit Lern-Tricks und einem Mut-Plan in Prüfungen. Vier Kapitel, je 100 Minuten, gebaut für 3 bis 5 Jugendliche (geht bis 12). Alles, was Sie drucken, steht im Material-Heft: jede Vorlage auf einer eigenen Seite mit Nummer (M1, M2 …).</p></div>
    <div class="l-kap">
      <div style="${kv(1)}"><b>1 · Was stresst mich?</b>Stress-Barometer im Raum · Zahlensuche ruhig und unter Zeitdruck · Stress-Eimer · Stress-Ampel mit Gelb-Plan · Schulter-Check</div>
      <div style="${kv(2)}"><b>2 · Was passiert bei Stress?</b>Reaktionsspiel · Körper bei Alarm · Büroklammer-Experiment mit wechselnder Reihenfolge und Stress-Kurve · guter oder schlechter Stress · Muskelentspannung</div>
      <div style="${kv(3)}"><b>3 · Plan statt Panik</b>Aufgaben-Berg in Scheiben · Jetzt oder später? · Multitasking-Experiment · Meine Woche in Farben</div>
      <div style="${kv(4)}"><b>4 · Prüfung? Ich bin bereit</b>Lern-Experiment Lesen gegen Abfragen (Test nach einer Woche) · Prüfungs-Countdown · Generalprobe mit Mut-Plan · Reise in den Prüfungstag</div>
    </div>
    <div class="l-box weiss"><h3>Drucken (für eine Gruppe von 3 bis 5)</h3>
      <div class="l-druck2">${MATERIAL.map(([key, titel, ub, , , info]) => `<div>${mc(key)} <b>${titel}</b> <span>· ${ub} · ${info.split(' · ')[0]}</span></div>`).join('')}</div></div>
    <div class="l-zwei">
      ${lbox('Damit sich alle trauen', ['Stress ist persönlich, und manche tragen schwere Lasten von zu Hause mit. Niemand muss erzählen, was ihn stresst.', 'Stress-Eimer und Wochenplan sind nur für den Jugendlichen. Die Hefte werden nicht eingesammelt.', 'Ist jemand dauerhaft im roten Bereich (Schlafprobleme, Rückzug, Ausraster): nach der Stunde allein ansprechen, den SePAS einbeziehen.'], 'warn')}
      ${lbox('Kleine Gruppe (3 Personen)', ['Barometer, Reaktionsspiel: Sie leiten, alle machen mit.', 'Büroklammern: genau drei Reihenfolgen, für drei Personen gemacht. Sie sind Zuschauer.', 'Multitasking: einer stoppt, zwei schreiben, dann tauschen.', 'Sortieraufgaben 3.1, 3.2, 4.2: eine Gruppe mit einem Kartensatz.'])}
    </div>`));

  p.push(lseite(1, `${lband(1, `Doppelstunde · 100 Min<br>Heft S. 2–${S('ampel')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erkennen ihre Stressoren, erleben, was Zeitdruck mit Körper und Leistung macht, kennen ihre Warnsignale und haben einen eigenen Gelb-Plan.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Kreppband für eine Linie (ca. 5 m)', 'Stoppuhr', 'ein eigenes Beispiel für den Stress-Eimer'])}${lbox('Drucken', [`${mc('schilder')} Schilder „kein Stress“ und „großer Stress“`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, 'S. 2'],
      ['3–20', `<b>1.1 Stress-Barometer.</b> Sie lesen die Situationen vor, alle stellen sich auf, dann ankreuzen. ${lsag('Kein Stress ist falsch. Jeder hat andere Knöpfe.')}`, `S. ${S('barometer')}`],
      ['20–40', `<b>1.2 Zahlensuche.</b> Vorhersage. Runde 1 ruhig (1 Min). Runde 2 mit Druck: laut runterzählen, herumgehen, „Schneller!“. Stress einkreisen, Körpersignale, ehrlich auswerten, Brücke zum Alltag. Sagen, dass der Druck nur gespielt war.`, `S. ${S('zahlen')}`],
      ['40–60', `<b>1.3 Stress-Eimer.</b> Sie zeichnen das Modell an die Tafel, mit eigenem Beispiel. Dann gestaltet jeder still seinen Eimer.`, `S. ${S('zahlen') + 1}`],
      ['60–82', `<b>1.4 Stress-Ampel.</b> Allein ankreuzen, zu zweit vergleichen, dann jeder seinen Gelb-Plan. ${lsag('Was ist dein erstes gelbes Signal? Was machst du dann?')}`, `S. ${S('ampel')}`],
      ['82–92', `<b>Schulter-Check.</b> Sie leiten an, dreimal.`, `S. ${S('ampel')}`],
      ['92–100', `<b>Kapitel-Check.</b>`, `S. ${S('ampel')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Beim Barometer fünf Situationen. Die Ampel zu Hause ankreuzen, den Gelb-Plan in der Stunde schreiben.')}${lbox('Darauf achten', 'In Runde 2 Druck spielen, aber niemanden persönlich vorführen. Wer sehr angespannt reagiert, darf aufhören. Danach entspannt auflösen.', 'warn')}</div>
    ${lbox('Ehrlich zur Zahlensuche', 'In Runde 2 haben alle Übung. Darum schaffen manche mit Druck sogar mehr. Sicher zeigt sich dagegen: Der Stress-Wert steigt in Runde 2 fast bei allen. Wer trotz Übung weniger geschafft hat, wurde vom Druck gebremst. Das führt zur Frage von Kapitel 2: Wie viel Druck tut mir gut?', 'leise')}`));

  p.push(lseite(2, `${lband(2, `Doppelstunde · 100 Min<br>Heft S. ${S('klammer') - 2}–${S('pmr')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen kennen die körperliche Stressreaktion, erleben im Experiment, dass etwas Druck die Leistung steigern und zu viel sie senken kann, und lernen eine Entspannungsmethode.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['pro Person ca. 60 Büroklammern, eine Stoppuhr', 'Vorlesetext Muskelentspannung (S. 6)'])}${lbox('Drucken', ['nichts'])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('klammer') - 2}`],
      ['3–15', `<b>2.1 Reaktionsspiel.</b> Sie rufen „Kampf!“, „Flucht!“, „Erstarren!“, „Entspannung!“, immer schneller. Zum Schluss mehrmals „Entspannung!“.`, `S. ${S('klammer') - 1}`],
      ['15–25', `<b>Körper bei Alarm.</b> Ankreuzen, Stresshormone kurz erklären.`, `S. ${S('klammer') - 1}`],
      ['25–53', `<b>2.2 Büroklammern.</b> 30 s Ausprobieren für alle. Dann spielt jede Person ihre drei Runden in ihrer Reihenfolge (je 1 Min), die anderen setzen die Bedingung um. Ketten zählen, Gruppensumme pro Bedingung, auf der Kurve ankreuzen. ${lsag('Druck machen ja, beleidigen nein.')}`, `S. ${S('klammer')}`],
      ['53–68', `<b>2.3 Guter oder schlechter Stress.</b> Allein ankreuzen, zu zweit vergleichen. ${lsag('Warum hat dein Partner anders angekreuzt?')}`, `S. ${S('klammer') + 1}`],
      ['68–90', `<b>2.4 Anspannen und loslassen.</b> Vorher einkreisen, Sie leiten an (S. 6), nachher einkreisen.`, `S. ${S('pmr')}`],
      ['90–100', `<b>Kapitel-Check.</b>`, `S. ${S('pmr')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Büroklammern: nur zwei Runden (ohne und viel Druck). Muskelentspannung kürzen: Hände, Schultern, Gesicht.')}${lbox('Darauf achten', 'Die Runde mit viel Druck kann für Ängstliche zu viel sein: Wer nicht möchte, ist nur Zuschauer. Bei Schmerzen nicht anspannen.', 'warn')}</div>
    ${lbox('Warum die Reihenfolge wechselt', 'Mit jeder Runde werden alle geschickter. Würden alle mit „ohne Druck“ anfangen, sähe „viel Druck“ besser aus, als es ist. Durch die drei Reihenfolgen gleicht sich das in der Gruppensumme aus. Bei einer so einfachen Aufgabe kann „etwas“ oder sogar „viel Druck“ vorne liegen: Auch das passt zur Kurve.', 'leise')}`));

  p.push(lseite(3, `${lband(3, `Doppelstunde · 100 Min<br>Heft S. ${S('berg') - 1}–${S('multi') + 1}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen teilen große Aufgaben in Schritte, setzen Prioritäten, erleben im Experiment, dass Hin-und-her-Springen Zeit kostet, und schauen auf das Gleichgewicht ihrer Woche.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Stoppuhr pro Paar (oder Handy-Stoppuhr)', 'Buntstifte in fünf Farben'])}${lbox('Drucken', [`${mc('schritte')} Schritt-Karten`, `${mc('aufgaben')} Aufgaben-Karten · ${mc('matte')} Matte A3`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('berg') - 1}`],
      ['3–25', `<b>3.1 Aufgaben-Berg.</b> Erst allein nummerieren, dann zusammen Karten legen und einigen. Dann eigene Aufgabe in drei Scheiben, mit Termin für Scheibe 1.`, `S. ${S('berg')}`],
      ['25–45', `<b>3.2 Jetzt oder später?</b> Die Gruppe sortiert auf der Matte, dann ins Heft. Die strittigste Karte besprechen.`, `S. ${S('jetzt')}`],
      ['45–65', `<b>3.3 Multitasking.</b> Vorhersage, Runde 1 (nacheinander), Runde 2 (abwechselnd), Zeiten und Fehler vergleichen, dann Brücke und Handy-Plan. ${lsag('Was macht dein Kopf, wenn du beim Lernen chattest?')}`, `S. ${S('multi')}`],
      ['65–92', `<b>3.4 Meine Woche.</b> Allein malen, dann eine Sache wählen, die man ändern will.`, `S. ${S('multi') + 1}`],
      ['92–100', `<b>Kapitel-Check.</b>`, `S. ${S('multi') + 1}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Beim Sortieren nur sechs Karten. Meine Woche zu Hause ausmalen.')}${lbox('Darauf achten', 'Die Woche kann zeigen, dass jemand viel allein ist oder zu Hause viel tragen muss. Nicht vor der Gruppe vertiefen.', 'warn')}</div>
    ${lbox('Lösungshinweise', '<b>3.1:</b> Eine sinnvolle Reihenfolge: Thema, Fragen, Infos, Karten, Bilder, allein üben, vor jemandem üben, Vortrag. Bilder vor den Karten ist auch vertretbar. <b>3.2:</b> Jetzt: Hausaufgaben, Unterschrift, Training. Planen: Test, Geschenk, Buch, Arzttermin. Hilfe holen: Streit klären (oder planen). Kann warten: Chat, Level, Serie, Zimmer. Diskussionen sind erwünscht. <b>3.3:</b> Runde 2 dauert fast immer deutlich länger und hat mehr Fehler.', 'leise')}`));

  p.push(lseite(4, `${lband(4, `Doppelstunde · 100 Min<br>Heft S. ${S('lernen') - 1}–${S('reise')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen testen, dass Selbstabfragen besser wirkt als Lesen (vor allem nach einer Woche), planen die Tage vor einer Prüfung und üben einen Mut-Plan in einer Generalprobe.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Zettel für den Wörtertest', 'Stoppuhr', 'Erinnerung für nächste Woche: Wörtertest ohne Lernen'])}${lbox('Drucken', [`${mc('listen')} Lernlisten: je Liste A und B pro Person`, `${mc('tipps')} Tipp-Karten · ${mc('countdown')} Countdown-Matte A3`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('lernen') - 1}`],
      ['3–13', `<b>4.1 Lern-Experiment.</b> Vorhersage. 3 Min Liste A lesen, 3 Min Liste B abfragen. Listen einsammeln.`, `S. ${S('lernen')}`],
      ['13–35', `<b>4.2 Prüfungs-Countdown.</b> Karten auf die Matte, ins Heft, drei Tipps anmalen, nächsten Test eintragen.`, `S. ${S('countdown')}`],
      ['35–62', `<b>4.3 Generalprobe.</b> Nervosität, Mut-Plan, 8 Min Mini-Prüfung in Stille. Auflösen (unten), Nervosität danach.`, `S. ${S('probe')}`],
      ['62–77', `<b>4.4 Reise in den Prüfungstag.</b> Langsam vorlesen (S. 7), danach ankreuzen und Satz ergänzen.`, `S. ${S('reise')}`],
      ['77–90', `<b>Wörtertest heute.</b> Beide Listen aus dem Gedächtnis auf einen Zettel, zählen, eintragen. ${lsag('Nächste Woche testen wir noch einmal, ohne zu lernen. Dann zeigt sich, was wirklich hängen bleibt.')}`, `S. ${S('lernen')}`],
      ['90–100', `<b>Kapitel-Check.</b>`, `S. ${S('reise')}`],
    ])}
    <div class="l-zwei">${lbox('Nächste Woche (5 Min)', 'Ohne Vorwarnung beide Listen aus dem Gedächtnis aufschreiben lassen, zählen, in die blaue Zeile eintragen. Dann vergleichen: Fast immer bleibt von Liste B (abfragen) mehr.', 'weiss')}${lbox('Darauf achten', 'Bei starker Prüfungsangst die Generalprobe nicht verlängern; das Ziel ist ein gutes Erlebnis. Die Mini-Prüfung wird nicht eingesammelt und nicht bewertet.', 'warn')}</div>
    ${lbox('Lösungen Mini-Prüfung', MINI_PRUEFUNG.map(([f, o, r], i) => `${i + 1} ${esc(o[r])}`).join(' · '), 'leise')}`));

  p.push(lseite(2, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Anspannen und loslassen</h1><span class="unter">Kapitel 2 · Übung 2.4 · Heft S. ${S('pmr')}</span></div><span class="info">jede Muskelgruppe 5 Sekunden fest,<br>dann 15 Sekunden locker spüren</span></div>
    <div class="l-text">${PMR.map((z) => `<p>${esc(z)}</p>`).join('')}</div>`));
  p.push(lseite(4, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Reise in den Prüfungstag</h1><span class="unter">Kapitel 4 · Übung 4.4 · Heft S. ${S('reise')}</span></div><span class="info">langsam lesen<br>bei … 4–5 Sekunden Pause</span></div>
    <div class="l-text">${REISE.map((z) => `<p>${esc(z)}</p>`).join('')}</div>
    <div style="flex:1"></div>
    ${lbox('Hintergrund', 'Stress entsteht aus der Bewertung einer Situation (Lazarus). Stress-Eimer: Vulnerabilitäts-Stress-Modell (Brabban, Turkington). Kampf, Flucht, Erstarren (Cannon, Selye). Stress-Kurve: Yerkes-Dodson, Publikumseffekt (Zajonc). Eustress und Disstress. Progressive Muskelentspannung (Jacobson). Salami-Taktik und Wichtig-dringend-Matrix (Eisenhower). Multitasking: Wechselkosten beim Aufgabenwechsel (task switching). Test-Effekt: Roediger, Karpicke 2006; der Vorteil zeigt sich vor allem nach Tagen. Wenn-dann-Pläne (Gollwitzer). Mentales Durchspielen wie im Sport.', 'leise')}`));
  p.push(zwickLehrer('03', lseite, S('zwick'), M.zwick));
  return p.join('\n');
}

// ---------------------------------------------------------------- Ausgabe
heft(); MARKEN = { ...NEU };
const HEFT_HTML = heft();
await ausgeben(ZIEL, [
  ['Kompass-03-Druck-Heft', 'Kompass #03 Druck · Heft', HEFT_CSS + DRUCK_CSS + MPILL_CSS + ZWICK_CSS, HEFT_HTML],
  ['Kompass-03-Druck-Lehrerheft', 'Kompass #03 Druck · Lehrerheft', LEHRERHEFT_CSS + LH_CSS, lehrerheft()],
  ['Kompass-03-Druck-Material', 'Kompass #03 Druck · Material', MATERIAL_CSS + MAT_CSS, material()],
], { heft: '03-druck' });
