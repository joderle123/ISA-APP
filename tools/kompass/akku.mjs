// KOMPASS #08 „Akku“ – Fassung 6 (8.12.2026, Feedback der Lehrperson zu #01): Schülerheft, kleines Lehrerheft und Material (jede Vorlage auf eigener Seite, Nummer M1 …), je auf Deutsch, Französisch und Englisch.
//   Neu in Fassung 6: Lineal-Test als eigenes Protokoll über vier Stunden mit Reaktions-Lineal zum Ausschneiden (statt Klassen-Durchschnitt, der zu dritt nichts zeigt),
//   Sortier-Rennen gegen den eigenen Rekord mit kniffligen Karten (statt Staffellauf vieler Teams), Bewegungspause der eigenen Gruppe, Getränke-Karten zum Belegen,
//   Pausen-Experiment mit zwei gleich schweren Zahlen-Rätseln im Heft (Bewegungspause zuerst, damit Übung den Effekt nicht vortäuscht),
//   Station „Ernst bleiben“ statt Lach-Yoga, Danke-Karte zum Überreichen mit Vorhersage, Akku-Plan als Ticket, Werkzeug-Raten statt Applaus-Tunnel.
// Vier Kapitel à Doppelstunde: 1 Schlaf · 2 Bewegen und essen · 3 Pausen und Handy · 4 Kraft tanken (Abschluss von Jahr 1)
//   node tools/kompass/akku.mjs [<zielordner>]        (Standard: offline/kompass; Sprachen siehe ausgeben() in basis.mjs)
// Stil, Bausteine und Ausgabe: basis.mjs. Figuren: peeps-akku.json (Open Peeps, CC0).
import { join } from 'node:path';
import { HIER, esc, fall, matrix, satzzeile, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, satzchips, rahmen, HEFT_CSS, ausgeben, karte, leerkarte,
  mat, MPILL_CSS, MATERIAL_CSS, mseite, mraster, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox, mcode } from './basis.mjs';
import { ZWICK_MATERIAL, ZWICK_CSS, zwickSeite, zwickBlaetter, zwickLehrer } from './zwickmuehlen.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-akku.json');
const KAP = kapitel({
  1: ['Schlaf', 'Nachts lädt der Akku'],
  2: ['Bewegen und essen', 'Energie für Körper und Kopf'],
  3: ['Pausen und Handy', 'Pausen, die wirklich erholen'],
  4: ['Kraft tanken', 'Was mich stark macht'],
});
const { seite, opener, deckel, zuruecksetzen, seitenNr } = rahmen({ nr: '08', thema: 'Akku', KAP, peep });
function zufall(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

let MARKEN = {}, NEU = {};
const merk = (k) => { NEU[k] = seitenNr() + 1; return ''; };
const S = (k) => MARKEN[k] ?? '?';

const MATERIAL = [
  ['lineal', 'Reaktions-Lineal zum Ausschneiden', '1.2', 'lineal', 1, 'ohne Verkleinerung drucken · ein Streifen pro Paar · auf Karton oder ein Lineal kleben'],
  ['schilder', 'Schilder „Räuber“, „Helfer“, „Kommt drauf an“', '1.3', 'raeuber', 1, 'auf den Tisch oder an drei Kisten legen'],
  ['schlaf', 'Schlaf-Karten', '1.3', 'raeuber', 1, 'ein Satz pro Gruppe · ausschneiden · gemischt austeilen'],
  ['bausteine', 'Baustein-Karten Bewegungspause', '2.2', 'bewegung', 2, 'ein Satz pro Gruppe · ausschneiden'],
  ['getraenke', 'Getränke-Karten', '2.3', 'zucker', 2, 'ein Satz pro Gruppe · ausschneiden · Würfelzucker darauflegen'],
  ['stationen', 'Schilder Energie-Tankstelle A–D', '4.1', 'tankstelle', 4, 'an vier Plätzen im Raum auslegen'],
  ['witze', 'Witz-Karten für Station B', '4.1', 'tankstelle', 4, 'ein Satz · ausschneiden'],
  ['danke', 'Danke-Karten', '4.2', 'danke', 4, 'eine Karte pro Person · ausschneiden'],
  ['situationen', 'Situations-Karten Werkzeug-Raten', '4.4', 'jahr', 4, 'ein Satz pro Gruppe · ausschneiden'],
  ZWICK_MATERIAL,
];
const M = Object.fromEntries(MATERIAL.map(([k], i) => [k, 'M' + (i + 1)]));
const MI = Object.fromEntries(MATERIAL.map((x, i) => [x[0], { code: 'M' + (i + 1), titel: x[1], ueb: x[2], marke: x[3], kap: x[4], info: x[5] }]));
const minfo = (k) => `Übung ${MI[k].ueb} · Heft S. ${S(MI[k].marke)} · ${MI[k].info}`;

// ---------------------------------------------------------------- Inhalte
const LINEAL = [[5, 101], [10, 143], [15, 175], [20, 202], [25, 226], [30, 247]];
const msVon = (cm) => Math.round(Math.sqrt((2 * cm) / 100 / 9.81) * 1000);
const PROTOKOLL = ['heute', 'Kapitel 2', 'Kapitel 3', 'Kapitel 4'];
const RAEUBER = [['📱', 'Handy im Bett'], ['🥤', 'Energy-Drink oder Cola am Abend'], ['🎮', 'bis spät zocken'], ['💡', 'helles Licht im Zimmer'], ['😟', 'Sorgen und Grübeln'], ['🔊', 'Lärm'], ['🔀', 'jeden Tag andere Schlafzeiten'], ['🍔', 'spät noch viel essen']];
const HELFER = [['🌑', 'dunkles Zimmer'], ['❄️', 'kühles Zimmer'], ['⏰', 'jeden Tag ähnliche Zeiten'], ['🅿️', 'Handy schläft draußen'], ['📖', 'vor dem Schlafen lesen'], ['🌬️', 'eine Atemübung'], ['🚿', 'warm duschen'], ['🏃', 'tagsüber bewegen']];
// knifflig: [Emoji, Text, Lösungshinweis für das Lehrerheft]
const KNIFFLIG = [['😴', 'am Wochenende bis mittags schlafen', 'eher Räuber: verschiebt die innere Uhr, am Sonntagabend kann man nicht einschlafen'], ['🏋️', 'harter Sport um 21 Uhr', 'kommt drauf an: Sport hilft, aber sehr spät und hart kann wach machen'], ['🎧', 'Hörbuch im Bett', 'kommt drauf an: ruhig und mit Timer eher Helfer, spannend und am Handy eher Räuber'], ['🍫', 'Schokolade am Abend', 'kommt drauf an: wenig ist okay, dunkle Schokolade enthält etwas Koffein'], ['🛌', 'Mittagsschlaf von zwei Stunden', 'eher Räuber: Mittagsschlaf höchstens 20 bis 30 Minuten'], ['🍵', 'Kräutertee am Abend', 'eher Helfer: warm und ohne Koffein, aber nicht Schwarz- oder Grüntee'], ['📺', 'Fernsehen bis 21 Uhr im Wohnzimmer', 'kommt drauf an: nicht im Bett und nicht zu spannend ist okay'], ['📝', 'Sorgen vor dem Schlafen aufschreiben', 'eher Helfer: Was auf dem Papier steht, muss der Kopf nicht festhalten']];
const SCHWERE = ['Leg den Kopf auf die Arme oder lehn dich zurück. Schließ die Augen.', 'Denk: „Mein rechter Arm ist ganz schwer.“ Spür, wie er schwer wird. Dann der linke Arm.', 'Denk: „Meine Beine sind ganz schwer.“ Sie sinken in den Boden.', 'Denk: „Mein Atem geht ruhig und von allein.“', 'Zum Schluss: Fäuste machen, Arme strecken, tief einatmen, Augen auf. So wirst du wieder wach.'];
const SCHWERE_TEXT = ['Setz dich bequem hin. Leg den Kopf auf die Arme oder lehn dich zurück. Schließ die Augen. …', 'Atme ein … und aus. Du musst nichts tun. …', 'Denk an deinen rechten Arm. Sag dir leise: Mein rechter Arm ist ganz schwer. … Mein rechter Arm ist ganz schwer. …', 'Spür, wie er auf dem Tisch liegt. Schwer und ruhig. …', 'Jetzt der linke Arm. Mein linker Arm ist ganz schwer. … Beide Arme sind schwer und ruhig. …', 'Jetzt die Beine. Meine Beine sind ganz schwer. … Sie sinken in den Boden. …', 'Dein ganzer Körper ist schwer und ruhig. …', 'Mein Atem geht ruhig und von allein. … Ein … und aus. …', 'Bleib noch einen Moment so. Ganz schwer, ganz ruhig. …', 'Und jetzt komm zurück. Mach Fäuste. Streck die Arme. Atme tief ein. Öffne die Augen. Du bist wieder ganz wach.'];

const BAUSTEINE = [['🙆', 'Arme kreisen'], ['🦘', 'Hampelmann'], ['🪞', 'Spiegel: einer macht vor'], ['🐢', 'alles in Zeitlupe'], ['👏', 'Klatsch-Rhythmus'], ['🦩', 'auf einem Bein stehen'], ['🥊', 'Schattenboxen'], ['🕺', 'ein Tanz-Move'], ['🦸', 'Superhelden-Pose'], ['🏃', 'auf der Stelle laufen'], ['✍️', 'Namen in die Luft schreiben'], ['🧊', 'Freeze: alle erstarren']];
const BEWEGT = [['🚶', 'zu Fuß gegangen'], ['🚲', 'Rad oder Roller gefahren'], ['⚽', 'Sport im Verein'], ['🏀', 'in der Pause gespielt'], ['🕺', 'getanzt'], ['🪜', 'Treppe statt Aufzug'], ['🐕', 'mit dem Hund raus'], ['🏊', 'geschwommen']];
const KICK = [['📚', 'vor den Hausaufgaben'], ['🪑', 'nach langem Sitzen'], ['😩', 'wenn ich schlecht drauf bin'], ['🌅', 'am Morgen']];
const GETRAENKE = [['🥤', 'Cola', '0,5 Liter', 18], ['⚡', 'Energy-Drink', '0,25 Liter', 9], ['🧃', 'Eistee', '0,5 Liter', 11], ['🍊', 'Orangensaft', '0,25 Liter', 7], ['🍫', 'Schokomilch', '0,5 Liter', 17], ['💧', 'Wasser', '0,5 Liter', 0]];
const ROSINE = ['Nimm die Rosine (oder das Apfelstück) in die Hand. Stell dir vor, du siehst so etwas zum ersten Mal.', 'Schau sie genau an: Farbe, Falten, wo das Licht glänzt.', 'Fühl sie zwischen den Fingern. Halt sie ans Ohr und drück leicht. Hörst du etwas? Riech daran.', 'Leg sie auf die Zunge, ohne zu kauen. Spür sie 10 Sekunden lang.', 'Kau ganz langsam, einmal, zweimal. Wie verändert sich der Geschmack? Dann schluck sie hinunter.'];
const ROSINE_TEXT = ['Nimm die Rosine in die Hand. Stell dir vor, du kommst von einem anderen Planeten und siehst so etwas zum ersten Mal. …', 'Schau sie genau an. Welche Farbe hat sie? Wo glänzt das Licht? Wo sind Falten? …', 'Fühl sie zwischen den Fingern. Ist sie weich? Klebrig? …', 'Halt sie ans Ohr und drück sie leicht. Hörst du etwas? …', 'Riech daran. Merkst du, was in deinem Mund passiert? …', 'Leg sie auf die Zunge. Noch nicht kauen. Spür sie zehn Sekunden lang. …', 'Jetzt beiß einmal langsam zu. Wie schmeckt sie? …', 'Kau ganz langsam. Wie verändert sich der Geschmack? …', 'Schluck sie hinunter. Spür nach: Ist noch etwas vom Geschmack da? …', 'Kreuz im Heft an, wie die Rosine geschmeckt hat.'];

const LAEDT = ['Freunde treffen', 'zocken', 'Hausaufgaben', 'Streit', 'Musik hören', 'Sport', 'lange scrollen', 'draußen sein', 'ausschlafen', 'Lärm', 'mit Tieren', 'allein sein'];
const PAUSEN = [
  ['⚡', 'Mini-Pause · 2 Minuten', [['🪟', 'aus dem Fenster schauen'], ['🙆', 'strecken und recken'], ['💧', 'Wasser trinken'], ['🌬️', 'drei tiefe Atemzüge']]],
  ['🍽️', 'Große Pause · 15 Minuten', [['🚶', 'eine Runde laufen'], ['🗣️', 'mit Freunden reden'], ['🏀', 'Ball spielen'], ['🌳', 'raus an die Luft']]],
  ['🌙', 'Abend-Pause · nach der Schule', [['🎧', 'Musik hören'], ['✏️', 'zeichnen oder basteln'], ['🛋️', 'einfach mal nichts tun'], ['🐕', 'Zeit mit einem Tier']]],
];
const PARKPLATZ = ['in der Küche', 'im Wohnzimmer', 'im Flur', 'bei meinen Eltern', 'auf dem Schreibtisch, weit weg vom Bett'];

const STATIONEN = [['🎧', 'A', 'Musik', 'Hört zusammen ein Lied, das gute Laune macht. Augen zu, nur zuhören. Dann sucht jeder sein Lieblingsgeräusch darin.'], ['😂', 'B', 'Lachen', 'Ernst bleiben! Eine Person liest einen Witz vor, die anderen dürfen nicht lachen. Wer lacht, liest den nächsten. Wer schafft drei Witze ohne Lachen?'], ['🌳', 'C', 'Natur', 'Geht ans Fenster oder nach draußen. Findet: 3 Farben Grün, 2 Geräusche, 1 Geruch. Atmet dabei langsam.'], ['🎨', 'D', 'Kreativ', 'Malt zu ruhiger Musik ein Muster ohne Plan: Kreise, Wellen, Zacken. Nicht reden, nur malen.']];
const WITZE = ['Was macht ein Pirat am Computer? – Er drückt die Enter-Taste.', 'Was ist grün und klopft an die Tür? – Ein Klopfsalat.', 'Wie heißt ein Spanier ohne Auto? – Carlos.', 'Was ist ein Keks unter einem Baum? – Ein schattiges Plätzchen.', 'Welcher Bus ist über den Ozean gefahren? – Kolumbus.', 'Was macht ein Clown im Büro? – Faxen.', 'Was ist orange und läuft durch den Wald? – Eine Wanderine.', 'Was sagt der große Stift zum kleinen Stift? – Wachs-mal-Stift!', 'Treffen sich zwei Magneten. Sagt der eine: „Was soll ich heute bloß anziehen?“', 'Warum können Skelette schlecht lügen? – Weil man durch sie hindurchsieht.', 'Wie nennt man einen Bumerang, der nicht zurückkommt? – Stock.', 'Was ist rot und schlecht für die Zähne? – Ein Ziegelstein.'];
const DANKE_START = ['Danke, dass du …', 'Ich fand es toll, als du …', 'Du hast mir geholfen, als …', 'Ich mag an dir, dass …'];
const PLAN = [
  ['😴', 'Schlaf', [['⏰', 'jeden Tag zur gleichen Zeit ins Bett'], ['🅿️', 'Handy schläft draußen']]],
  ['🏃', 'Bewegung', [['🚶', 'jeden Tag 20 Minuten zu Fuß'], ['⚽', 'eine Sportart ausprobieren']]],
  ['💧', 'Essen und Trinken', [['💧', 'Wasser statt Limo'], ['🍎', 'ein Obst am Tag mehr']]],
  ['☕', 'Pausen', [['🪟', 'Mini-Pause beim Lernen'], ['🛋️', 'einmal am Tag nichts tun']]],
  ['💛', 'Kraftquellen', [['🎧', 'Lieblingsmusik'], ['🙏', 'jeden Abend an drei gute Dinge denken']]],
];
const WERKZEUGE = [['🖐️', '5-4-3-2-1: Ankommen mit allen Sinnen (#00)'], ['🎫', 'Mein Ziel-Ticket (#01)'], ['🧰', 'Mein Notfall-Koffer (#02)'], ['🪣', 'Der Stress-Eimer (#03)'], ['💪', 'Anspannen und loslassen (#03)'], ['⚖️', 'Gedanken vor Gericht (#04)'], ['🏋️', 'Mein innerer Trainer (#04)'], ['✋', 'Ein starkes Nein (#05)'], ['🚪', 'Mein Ausstiegs-Plan (#05)'], ['📺', 'Die Fernbedienung gegen Wut (#06)'], ['💛', 'Die echte Entschuldigung (#06)'], ['🔎', 'Der Faktencheck (#07)'], ['🏄', 'Die Welle reiten (#07)'], ['😴', 'Die Schwere-Reise (#08)'], ['🔋', 'Mein Akku-Plan (#08)']];
// Situation und passende Werkzeuge (Nummern aus WERKZEUGE, für das Lehrerheft)
const SITUATIONEN = [['Du liegst im Bett und kannst nicht einschlafen.', '14, 5'], ['Morgen ist eine Prüfung. Dein Herz rast.', '5, 1, 4'], ['Jemand schickt dir ein krasses Video: „Sofort teilen!“', '12'], ['Du bist so wütend, dass du gleich explodierst.', '10, 5'], ['Du hast einem Freund wehgetan. Es tut dir leid.', '11'], ['Deine Freunde drängen dich zu etwas, das du nicht willst.', '8, 9'], ['Du hast so viel zu tun, dass du nicht weißt, wo du anfangen sollst.', '4, 2'], ['Du denkst: „Ich kann das sowieso nicht.“', '6, 7'], ['Du willst bei den Hausaufgaben ständig aufs Handy schauen.', '13'], ['Nach der Schule ist dein Akku ganz leer.', '15, 3'], ['Du bist neu in einer Gruppe und total nervös.', '1, 7'], ['Du willst etwas schaffen, aber fängst nie an.', '2']];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const AKKU_CSS = `
.zehn { display: flex; gap: 1.3mm; flex: none; align-items: center; }
.zehn b { font: 700 9.5pt 'Bricolage'; width: 30mm; }
.zehn span { width: 7.6mm; height: 7.6mm; border-radius: 50%; display: grid; place-items: center; font: 700 9pt 'Bricolage'; border: 0.45mm solid var(--km); color: var(--k); }
.vn { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.vn > div { border-radius: 4mm; padding: 3mm; display: grid; gap: 2mm; align-content: start; }
.vn h4 { font: 700 12pt 'Bricolage'; color: var(--k); }
.vn .zehn { gap: 1mm; } .vn .zehn b { width: auto; margin-right: 1mm; } .vn .zehn span { width: 5.8mm; height: 5.8mm; font-size: 8pt; }
table.lin { border-collapse: collapse; flex: none; width: 100%; }
table.lin th, table.lin td { border: 0.3mm solid var(--linie); padding: 1.1mm 1mm; text-align: center; font-size: 10pt; }
table.lin th { background: var(--kz); color: var(--k); font: 700 9pt 'Bricolage'; }
table.proto { width: 100%; border-collapse: collapse; flex: none; }
table.proto th { font: 700 8pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .04em; padding: 0 1mm 1mm; text-align: center; }
table.proto td { border-top: 0.3mm solid var(--linie); padding: 1.4mm 1mm; text-align: center; }
table.proto td.r { text-align: left; font: 700 10.5pt 'Bricolage'; color: var(--k); white-space: nowrap; }
table.proto td i { display: inline-block; width: 15mm; height: 8.5mm; border: 0.45mm solid var(--k); border-radius: 1.8mm; vertical-align: middle; }
table.proto td.b i { border-width: 0.7mm; }
table.proto tr.heute td { background: var(--kz); }
.rh2 { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.rh2 > div { border-radius: 4mm; padding: 3mm; display: grid; gap: 2mm; align-content: start; }
.rh2 h4 { font: 700 12pt 'Bricolage'; }
.rennen { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.rennen > div { border: 0.5mm solid var(--km); border-radius: 3.5mm; padding: 2.4mm 3.5mm; display: flex; gap: 4mm; align-items: center; flex-wrap: wrap; }
.rennen b { font: 700 11pt 'Bricolage'; color: var(--k); }
table.zucker { width: 100%; border-collapse: collapse; flex: none; }
table.zucker th { font: 700 8.5pt 'Bricolage'; padding: 0 1mm 1mm; text-align: center; color: var(--k); }
table.zucker td { border-top: 0.3mm solid var(--linie); padding: 2mm 1.5mm; font-size: 10.5pt; }
table.zucker td.e { font-family: 'Noto Color Emoji'; font-size: 17pt; width: 12mm; text-align: center; }
table.zucker td.f { width: 34mm; text-align: center; }
table.zucker td.f i { display: inline-block; width: 14mm; height: 7mm; border-bottom: 0.45mm solid #9aa2b1; }
table.ll { width: 100%; border-collapse: collapse; flex: none; }
table.ll th { font: 700 8.5pt 'Bricolage'; padding: 0 1mm 1mm; text-align: center; }
table.ll td { border-top: 0.3mm solid var(--linie); padding: 1.5mm 1.5mm; font-size: 10.3pt; }
table.ll td.c { width: 20mm; text-align: center; } table.ll td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid currentColor; border-radius: 50%; }
.akkubild { display: flex; justify-content: center; flex: none; }
.akkubild svg { width: 110mm; height: auto; }
.menue { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.menue > div { border: 0.5mm solid var(--km); border-radius: 4mm; padding: 2.5mm 3mm; display: grid; gap: 1.5mm; align-content: start; }
.menue h4 { font: 700 11pt 'Bricolage'; color: var(--k); }
.menue .tricks { grid-template-columns: 1fr !important; }
/* 3.2 Zahlen-Rätsel */
.raetsel2 { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.rz { border: 0.5mm solid var(--rf); border-radius: 3.5mm; padding: 2mm 2.5mm; display: grid; gap: 1.4mm; }
.rz .kopf2 { display: flex; justify-content: space-between; align-items: center; font: 700 10pt 'Bricolage'; color: var(--rf); }
.rz .zg { font: 700 11pt/1.5 'Atkinson'; letter-spacing: 1.5mm; text-align: center; background: #f5f7fa; border-radius: 2mm; padding: 1mm; }
.rz .zahlkasten { color: var(--rf); } .rz .zahlkasten i { border-color: var(--rf); }
.stationen { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.stationen > div { background: var(--kz); border-radius: 4mm; padding: 3mm; display: grid; gap: 1.5mm; align-content: start; }
.stationen .k { display: flex; gap: 2mm; align-items: center; }
.stationen .e { font-family: 'Noto Color Emoji'; font-size: 20pt; }
.stationen b { font: 700 12.5pt 'Bricolage'; color: var(--k); }
.stationen p { font-size: 9.6pt; }
.akkuwahl { display: flex; gap: 1.5mm; align-items: center; }
.akkuwahl span { width: 7mm; height: 10mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; display: inline-block; }
.plan5 { display: grid; gap: 1.6mm; }
.plan5 > div { display: grid; grid-template-columns: 34mm 1fr; gap: 3mm; align-items: center; border-radius: 3mm; padding: 1.2mm 3mm; background: var(--kz); }
.plan5 .t { display: flex; gap: 2mm; align-items: center; font: 700 10.5pt 'Bricolage'; color: var(--k); }
.plan5 .t .e { font-family: 'Noto Color Emoji'; font-size: 15pt; font-weight: 400; }
.plan5 .tricks { grid-template-columns: 1fr 1fr !important; } .plan5 .tricks > span { border-bottom: 0; padding: .6mm 0; }
/* Ticket (4.3) */
.ticket { border: 0.7mm solid var(--k); border-radius: 5mm; flex: none; display: flex; flex-direction: column; background: #fff; position: relative; }
.ticket::before, .ticket::after { content: ""; position: absolute; top: 60%; width: 9mm; height: 9mm; border-radius: 50%; background: #fff; border: 0.7mm solid var(--k); z-index: 2; }
.ticket::before { left: -5.2mm; } .ticket::after { right: -5.2mm; }
.tk-kopf { background: var(--k); color: #fff; display: flex; justify-content: space-between; align-items: center; padding: 2.2mm 6mm; border-radius: 4.2mm 4.2mm 0 0; }
.tk-kopf b { font: 700 13pt 'Bricolage'; letter-spacing: .12em; text-transform: uppercase; }
.tk-kopf .bis { display: flex; gap: 2mm; align-items: flex-end; font-size: 9.5pt; font-weight: 700; }
.tk-kopf .bis i { width: 30mm; border-bottom: 0.4mm solid #fff; height: 5mm; }
.tk-teil { padding: 2.2mm 6mm; display: grid; gap: 1.4mm; align-content: start; }
.tk-h { display: flex; align-items: center; gap: 2mm; font: 700 11.5pt 'Bricolage'; color: var(--k); }
.tk-h .n { width: 6.2mm; height: 6.2mm; border-radius: 50%; background: var(--k); color: #fff; display: grid; place-items: center; font-size: 9pt; flex: none; }
.tk-trenn { border-top: 0.5mm dashed var(--km); }
.tk-wd { display: flex; align-items: flex-end; gap: 1.5mm; font: 700 11pt 'Bricolage'; color: var(--k); }
.tk-wd .l { flex: 1; border-bottom: 0.35mm solid var(--linie); height: 8.6mm; }
.tage { display: grid; grid-template-columns: repeat(14, 1fr); gap: 1.6mm; }
.tage span { aspect-ratio: 1; border: 0.45mm solid var(--k); border-radius: 50%; display: grid; place-items: center; font: 700 8pt 'Bricolage'; color: var(--leise); }
/* 4.4 Werkzeuge */
.wz { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1mm 3mm; flex: none; font-size: 9.4pt; }
.wz > span { display: grid; grid-template-columns: 5.5mm 4.8mm 6mm 1fr; gap: 1.4mm; align-items: center; border-bottom: 0.3mm solid var(--linie); padding: 1.1mm 0; }
.wz .n { font: 700 9pt 'Bricolage'; color: var(--k); }
.wz i { width: 4.6mm; height: 4.6mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.wz .e { font-family: 'Noto Color Emoji'; font-size: 11.5pt; }
.koffer { border: 0.7mm solid var(--k); border-radius: 5mm; padding: 2.5mm 5mm 3mm; display: grid; gap: 1.6mm; flex: none; background: #fff; }
.koffer h3 { font-size: 13pt; color: var(--k); display: flex; gap: 2mm; align-items: center; }
.koffer .zeile2 { display: flex; align-items: flex-end; gap: 2mm; font-size: 10.5pt; font-weight: 700; color: var(--k); white-space: nowrap; }
.koffer .zeile2 i { width: 11mm; height: 8mm; border: 0.45mm solid var(--k); border-radius: 1.6mm; flex: none; }
.koffer .zeile2 .l { flex: 1; border-bottom: 0.35mm solid var(--linie); height: 9mm; }
`;

// ---------------------------------------------------------------- Bausteine und Grafiken
const zehner = (lab) => `<div class="zehn"><b>${lab}</b>${Array.from({ length: 10 }, (_, i) => `<span>${i + 1}</span>`).join('')}</div>`;
function akkuSvg(segmente = 10, beschriftung = ['leer', 'voll']) {
  const w = 200, h = 60, sw = (w - 30) / segmente;
  let s = `<svg viewBox="0 0 ${w + 14} ${h + 14}"><rect x="2" y="2" width="${w - 6}" height="${h}" rx="8" fill="#fff" stroke="#1f2b4d" stroke-width="2.5"/><rect x="${w - 4}" y="${h / 2 - 10}" width="10" height="24" rx="3" fill="#1f2b4d"/>`;
  for (let i = 0; i < segmente; i++) s += `<rect x="${10 + i * sw}" y="10" width="${sw - 4}" height="${h - 16}" rx="3" fill="#f5f7fa" stroke="#c9d0da" stroke-width="1"/>`;
  s += `<text x="10" y="${h + 12}" font-family="Bricolage" font-weight="700" font-size="9" fill="#5b6474">${beschriftung[0]}</text><text x="${w - 12}" y="${h + 12}" text-anchor="end" font-family="Bricolage" font-weight="700" font-size="9" fill="#5b6474">${beschriftung[1]}</text>`;
  return s + '</svg>';
}
// 3.2 Zahlen-Rätsel: Ziffern 1–9, Nachbarn mit Summe 10 einkreisen (ohne Sprache, gleich schwer durch gleiche Größe)
function zehnerFeld(seed, zeilen = 7, laenge = 15) {
  const r = zufall(seed), z = [];
  for (let i = 0; i < zeilen; i++) { let t = ''; for (let j = 0; j < laenge; j++) t += String(1 + Math.floor(r() * 9)); z.push(t); }
  return z;
}
const paare = (z) => z.reduce((n, t) => n + [...t].slice(1).filter((c, i) => +c + +t[i] === 10).length, 0);
const raetsel = (nr, titel, farbe, seed) => { const z = zehnerFeld(seed); return `<div class="rz" style="--rf:${farbe}"><span class="kopf2"><span>Rätsel ${nr}</span><span>${titel}</span></span><div class="zg">${z.join('<br>')}</div>${feld('Paare gefunden:', '', 14)}</div>`; };
// M1 Reaktions-Lineal: 1 cm = 10 mm, Null unten
function linealStreifen() {
  const L = 24, H = L * 10 + 8, B = 30;
  let s = `<svg viewBox="0 0 ${B} ${H}" width="${B}mm" height="${H}mm"><rect x="0.2" y="0.2" width="${B - 0.4}" height="${H - 0.4}" fill="#fff" stroke="#8f9a94" stroke-width="0.3" stroke-dasharray="1.2 1"/>`;
  for (let mm = 0; mm <= L * 10; mm++) {
    const y = H - 4 - mm, cm = mm % 10 === 0, halb = mm % 5 === 0;
    s += `<line x1="0" y1="${y}" x2="${cm ? 7 : halb ? 5 : 3}" y2="${y}" stroke="#1f2b4d" stroke-width="${cm ? 0.35 : 0.18}"/>`;
    if (cm) s += `<text x="8" y="${y + 1.2}" font-family="Bricolage" font-weight="700" font-size="3.2" fill="#1f2b4d">${mm / 10}</text>${mm ? `<text x="${B - 1.5}" y="${y + 1.2}" text-anchor="end" font-family="Atkinson" font-weight="700" font-size="3" fill="#5a4fcf">${msVon(mm / 10)} ms</text>` : ''}`;
  }
  s += `<text x="${B / 2}" y="${H - 0.8}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="2.2" fill="#5b6474">cm · Finger hier</text>`;
  return s + '</svg>';
}

// ---------------------------------------------------------------- Schülerheft
function heft() {
  zuruecksetzen(); NEU = {};
  const s = [];
  s.push(deckel('Schlafen, bewegen, Pausen machen und Kraft tanken', [['u-finn', 70], ['u-lea', 82], ['u-lio', 60], ['u-sami', 80], ['u-mia', 80], ['u-ben', 82]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Wie ein Handy braucht auch dein Körper Strom, und die wichtigste Ladestation ist der Schlaf. Im Schlaf sortiert das Gehirn, was du gelernt hast, und der Körper wächst und repariert sich. In diesem Kapitel stellt ihr euch nach Schlafenszeiten auf, messt eure Reaktion mit einem Lineal und sortiert Schlaf-Räuber und Schlaf-Helfer gegen die Uhr.', [
    ['1.1', 'Die Schlaf-Linie', meta(['uhr', '17 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe'])],
    ['1.2', 'Der Lineal-Test', meta(['uhr', '22 Min'], ['paar', 'zu zweit'])],
    ['1.3', 'Räuber oder Helfer? Das Sortier-Rennen', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['1.4', 'Die Schwere-Reise', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Wie lade ich nachts meinen Akku?', 'k1-kopf'));

  s.push(seite(1, `${merk('linie')}
    ${ueb('1.1', 'Die Schlaf-Linie', meta(['uhr', '17 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe']))}
    <p class="lead">Stellt euch ohne zu reden in eine Reihe: vorne, wer gestern am frühesten eingeschlafen ist, hinten, wer am spätesten eingeschlafen ist. Zeigt die Uhrzeit nur mit den Fingern. Eure Lehrerin oder euer Lehrer stellt sich auch auf. Dann noch einmal: Wer ist heute am frühesten aufgewacht?</p>
    <div style="display:flex;gap:6mm;flex-wrap:wrap;flex:none">${feld('Eingeschlafen um', 'Uhr', 14)}${feld('Aufgewacht um', 'Uhr', 14)}${feld('Geschlafen:', 'Stunden', 12)}</div>
    ${vorhersage('Wie viel Schlaf brauchen Jugendliche in deinem Alter?', ['6 bis 7 Stunden', '8 bis 10 Stunden', '11 bis 12 Stunden'])}
    ${ankreuzen('Habe ich genug geschlafen?', ['ja', 'fast', 'nein'])}
    <div class="vn">
      <div style="background:#eef0f6">${sprecher(peep('k1-muede', 36), 'Wieso bin ich abends nie müde?', 18)}</div>
      <div style="background:#eceafc">${sprecher(peep('k1-wach', 36), 'Und morgens komme ich nicht aus dem Bett!', 18)}</div>
    </div>
    ${wissen('Jugendliche brauchen <b>8 bis 10 Stunden</b> Schlaf. In der Pubertät stellt sich die innere Uhr um: Das Schlafhormon Melatonin kommt abends später. Darum wird man später müde. Das ist normal. Umso wichtiger ist es, abends nicht noch wach gehalten zu werden, zum Beispiel vom Handy.')}
    ${teil('?', 'Was hält dich abends wach? Kreuz an.')}
    ${tickliste([['📱', 'Nachrichten'], ['🎮', 'Spiele oder Videos'], ['💭', 'Gedanken und Sorgen'], ['🥤', 'Cola oder Energydrink'], ['🔊', 'Lärm zu Hause'], ['😌', 'nichts, ich schlafe gut']], 3)}
    ${fall('Um 22 Uhr spielt deine ganze Gruppe online. Du musst um 6 Uhr aufstehen. Ohne dich fehlt eine Person im Team.', 'Spielst du mit?', ['ja', 'nein', 'eine Runde'])}
  `));

  // 1.2 Fassung 6: kein Klassen-Durchschnitt, sondern eigenes Protokoll über vier Stunden
  s.push(seite(1, `${merk('lineal')}
    ${ueb('1.2', 'Der Lineal-Test', meta(['uhr', '22 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Du weißt jetzt, wie viel Schlaf du brauchst. Aber merkt man eine kurze Nacht überhaupt? Das findest du mit dem Lineal-Test heraus. Du machst ihn heute und am Anfang jedes Kapitels, also viermal.</p>
    ${aktion('auge', `So geht es ${mat(M.lineal)}`, ['Eine Person hält das Lineal senkrecht. Du hältst Daumen und Zeigefinger ganz unten bei der Null bereit, ohne es zu berühren.', 'Ohne Ankündigung lässt die Person los. Du fängst so schnell wie möglich und liest ab, wo deine Finger sind.', 'Dreimal versuchen, dann tauschen. Der beste Versuch zählt. Weniger Zentimeter heißt schneller.'])}
    ${vorhersage('Fängst du nach einer kurzen Nacht langsamer?', ['ja, deutlich', 'ein bisschen', 'kein Unterschied'])}
    <table class="proto"><thead><tr><th></th><th>geschlafen</th><th>1. Versuch</th><th>2. Versuch</th><th>3. Versuch</th><th>bester</th></tr></thead><tbody>
      ${PROTOKOLL.map((r, i) => `<tr${i ? '' : ' class="heute"'}><td class="r">${r}</td><td><i></i> h</td><td><i></i></td><td><i></i></td><td><i></i></td><td class="b"><i></i> ms</td></tr>`).join('')}</tbody></table>
    <p class="klein">Normales Lineal? Hier stehen die Millisekunden:</p>
    <table class="lin"><tr><th>Zentimeter</th>${LINEAL.map(([c]) => `<td>${c}</td>`).join('')}</tr><tr><th>Millisekunden</th>${LINEAL.map(([, m]) => `<td>${m}</td>`).join('')}</tr></table>
    ${ankreuzen('Nach vier Messungen: Nach meiner kürzesten Nacht war ich', ['langsamer', 'gleich', 'schneller']).replace('class="ankreuzen"', 'class="ankreuzen umbruch"')}
    ${wissen('Ein einzelner Wert kann Zufall sein. Darum misst du viermal. Große Studien zeigen deutlich: Wer zu wenig schläft, reagiert langsamer, macht mehr Fehler und kann sich schlechter konzentrieren. Nach einer Nacht ohne Schlaf ist man so langsam wie mit Alkohol im Blut.')}
  `));

  // 1.3 Fassung 6: gegen den eigenen Rekord, mit kniffligen Karten
  s.push(seite(1, `${merk('raeuber')}
    ${ueb('1.3', 'Räuber oder Helfer? Das Sortier-Rennen', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Manche Dinge rauben dir den Schlaf, andere helfen dir beim Einschlafen. Und bei manchen kommt es darauf an. Sortiert die Karten gegen die Uhr. Ihr spielt gegen euren eigenen Rekord.</p>
    ${aktion('karten', `Das Sortier-Rennen ${mat(M.schilder, M.schlaf)}`, ['Legt die drei Schilder auf den Tisch: Räuber, Helfer, Kommt drauf an. Die Karten liegen gemischt verdeckt.', 'Los! Reihum dreht jeder eine Karte um und legt sie zu einem Schild. Die anderen dürfen „Stopp!“ rufen und sagen, warum sie woanders hingehört.', 'Eure Lehrerin oder euer Lehrer stoppt die Zeit und zählt die Fehler. Mischen, zweite Runde: Schafft ihr es schneller und mit weniger Fehlern?'])}
    <div class="rennen"><div><b>Runde 1</b>${feld('Zeit:', 'Sek.', 13)}${feld('Fehler:', '', 10)}</div><div><b>Runde 2</b>${feld('Zeit:', 'Sek.', 13)}${feld('Fehler:', '', 10)}</div></div>
    ${ankreuzen('Bei welcher Karte wart ihr euch am wenigsten einig?', [])}
    <div class="satz"><span class="l"></span></div>
    <div class="rh2">
      <div style="background:#fbe3ea"><h4 style="color:#b23157">🦹 Schlaf-Räuber · Was kenne ich?</h4>${tickliste(RAEUBER, 1)}</div>
      <div style="background:#dcf2ec"><h4 style="color:#0b6b59">🦸 Schlaf-Helfer · Was probiere ich aus?</h4>${tickliste(HELFER, 1)}</div>
    </div>
    ${wissen('Das Licht vom Bildschirm sagt dem Gehirn: „Es ist noch Tag.“ Noch stärker hält wach, was auf dem Bildschirm passiert. Und Koffein aus Cola oder Energy-Drinks wirkt viele Stunden: Wer um 17 Uhr eine Dose trinkt, hat um 23 Uhr noch die Hälfte davon im Körper.')}
  `));

  s.push(seite(1, `${merk('schwere')}
    ${ueb('1.4', 'Die Schwere-Reise', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Diese Übung kannst du abends im Bett machen, wenn du nicht einschlafen kannst. Eure Lehrerin oder euer Lehrer liest langsam vor.</p>
    ${aktion('herz', 'So geht es', SCHWERE)}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k1-ruhe', 52)}</div>
    ${ankreuzen('Meine Arme haben sich angefühlt:', ['schwer', 'warm', 'nichts Besonderes'])}
    ${ankreuzen('Probiere ich heute Abend im Bett aus:', ['ja', 'vielleicht', 'nein'])}
    ${check(['Ich weiß, wie viel Schlaf ich brauche.', 'Ich kenne drei Schlaf-Räuber.', 'Ich kenne eine Übung zum Einschlafen.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Bewegung ist wie ein Ladekabel für den Kopf: Danach kann man sich besser konzentrieren und hat bessere Laune. Und was du isst und trinkst, ist der Treibstoff. In diesem Kapitel misst du, was drei Minuten Bewegung bewirken, erfindest eine Bewegungspause, jagst den Zucker in Getränken und isst eine Rosine so langsam wie noch nie.', [
    ['2.1', 'Das Energie-Experiment', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['2.2', 'Erfindet eine Bewegungspause', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['2.3', 'Die Zucker-Detektive', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['2.4', 'Die Rosinen-Übung', meta(['uhr', '12 Min'], ['allein', 'allein'])],
  ], 'Was gibt meinem Körper Energie?', 'k2-kopf'));

  s.push(seite(2, `${merk('energie')}
    ${ueb('2.1', 'Das Energie-Experiment', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Was machen drei Minuten Bewegung mit dir? Miss vorher und nachher.</p>
    ${vorhersage('Wie ändert sich deine Laune nach drei Minuten Bewegung?', ['besser', 'gleich', 'schlechter'])}
    ${teil('1', 'Vorher: Leg zwei Finger an den Hals und zähl 15 Sekunden lang deinen Puls. Mal 4 nehmen. Dann Laune und Wachheit einkreisen.')}
    ${feld('Puls vorher:', 'Schläge pro Minute', 14)}
    ${zehner('Laune')}
    ${zehner('Wachheit')}
    ${aktion('ball', 'Drei Minuten Bewegung', 'Mit Musik: eine Minute auf der Stelle laufen, eine Minute Hampelmann, eine Minute Schattenboxen oder tanzen, wie ihr wollt. Eure Lehrerin oder euer Lehrer macht mit.')}
    ${teil('2', 'Nachher: noch einmal messen und einkreisen.')}
    ${feld('Puls nachher:', 'Schläge pro Minute', 14)}
    ${zehner('Laune')}
    ${zehner('Wachheit')}
    ${teil('!', 'Wann könntest du so einen Kick gebrauchen? Kreuz an.')}
    ${tickliste(KICK, 4)}
    ${wissen('Bei Bewegung pumpt das Herz mehr Blut und Sauerstoff ins Gehirn, und der Körper schüttet Stoffe aus, die gute Laune machen. Schon wenige Minuten wirken. Jugendliche sollten jeden Tag insgesamt <b>60 Minuten</b> in Bewegung sein, so dass sie ein bisschen außer Atem kommen.')}
  `));

  // 2.2 Fassung 6: eine Pause für die eigene Gruppe (keine Abstimmung zwischen vielen Gruppen)
  s.push(seite(2, `${merk('bewegung')}
    ${ueb('2.2', 'Erfindet eine Bewegungspause', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Eure Gruppe erfindet eine Bewegungspause von einer Minute. Ihr macht sie ab jetzt immer, wenn alle müde sind.</p>
    ${aktion('karten', `So geht es ${mat(M.bausteine)}`, ['Jeder zieht zwei Baustein-Karten. Eine davon darf er gegen eine neue tauschen.', 'Baut aus euren Karten eine Pause von einer Minute. Jeder bringt seinen Teil den anderen bei.', 'Gebt der Pause einen Namen. Übt sie zweimal, dann macht ihr sie eurer Lehrerin oder eurem Lehrer vor. Sie oder er macht mit.'])}
    ${teil('!', 'Unsere Bausteine. Kreuzt an.')}
    ${tickliste(BAUSTEINE, 3)}
    ${feld('Unsere Pause heißt:', '', 70)}
    ${ankreuzen('Nach der Pause war ich:', ['wacher', 'gleich', 'müder'])}
    ${teil('!', 'Wie hast du dich gestern bewegt? Kreuz an.')}
    ${tickliste(BEWEGT, 4)}
    ${feld('Gestern war ich ungefähr', 'Minuten in Bewegung.', 14)}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${peep('k2-sport', 40)}</div>
  `));

  s.push(seite(2, `${merk('zucker')}
    ${ueb('2.3', 'Die Zucker-Detektive', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Wie viele Zuckerwürfel stecken in einem Getränk? Ein Würfel sind etwa 3 Gramm Zucker. Legt eure Schätzung mit echten Würfeln auf die Getränke-Karten. ${mat(M.getraenke)} Dann löst eure Lehrerin oder euer Lehrer auf.</p>
    <table class="zucker"><thead><tr><th></th><th></th><th>unsere Schätzung</th><th>in Wirklichkeit</th></tr></thead><tbody>
      ${GETRAENKE.map(([e, n, m]) => `<tr><td class="e">${e}</td><td><b>${n}</b> · ${m}</td><td class="f"><i></i> Würfel</td><td class="f"><i></i> Würfel</td></tr>`).join('')}
    </tbody></table>
    ${ankreuzen('Was hat dich am meisten überrascht?', GETRAENKE.slice(0, 5).map(([, n]) => n)).replace('class="ankreuzen"', 'class="ankreuzen umbruch"')}
    ${ankreuzen('Was trinke ich am meisten?', GETRAENKE.map(([, n]) => n)).replace('class="ankreuzen"', 'class="ankreuzen umbruch"')}
    ${wissen('Fachleute empfehlen: höchstens etwa <b>8 bis 16 Würfel</b> freien Zucker am Tag, für alles zusammen. Eine Flasche Cola hat schon mehr. Zucker gibt schnell Energie, aber oft bist du bald danach wieder müde und hungrig. Länger hält Energie aus Vollkorn, Obst, Gemüse, Nüssen und Milchprodukten. Der beste Durstlöscher: Wasser.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k2-essen', 44), 'So viel Zucker in einer Flasche?', 20)}</div>
  `));

  s.push(seite(2, `${merk('rosine')}
    ${ueb('2.4', 'Die Rosinen-Übung', meta(['uhr', '12 Min'], ['allein', 'allein']))}
    <p class="lead">Meistens essen wir nebenbei, beim Handy oder beim Fernsehen, und merken kaum, was wir essen. Heute isst du eine einzige Rosine, so langsam wie noch nie.</p>
    ${aktion('herz', 'So geht es', ROSINE)}
    ${ankreuzen('Die Rosine hat geschmeckt:', ['intensiver als sonst', 'wie immer', 'komisch'])}
    ${ankreuzen('Am meisten überrascht hat mich:', ['das Aussehen', 'das Geräusch', 'der Geruch', 'der Geschmack']).replace('class="ankreuzen"', 'class="ankreuzen umbruch"')}
    ${wissen('Wer langsam und aufmerksam isst, schmeckt mehr und merkt früher, wann er satt ist. Probier es bei der nächsten Mahlzeit: die ersten drei Bissen ohne Handy und ganz bewusst.')}
    ${teil('?', 'Was machst du oft nebenbei, ohne es zu merken? Kreuz an.')}
    ${tickliste([['🍟', 'essen'], ['🎧', 'Musik hören'], ['💬', 'jemandem zuhören'], ['🚶', 'zur Schule gehen'], ['📺', 'eine Serie schauen'], ['📚', 'lernen']], 3)}
    <div style="flex:1"></div>
    ${check(['Ich weiß, was Bewegung mit meiner Laune macht.', 'Ich weiß, wie viel Zucker in Getränken steckt.', 'Ich kann bewusst und langsam essen.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Nicht jede Pause erholt. Wer in der Pause nur aufs Handy schaut, ist danach oft genauso müde wie vorher. In diesem Kapitel findest du heraus, was deinen Akku lädt und was ihn leert, vergleichst zwei Arten von Pausen mit einem Rätsel und testest, wie lang sich eine Minute ohne alles anfühlt.', [
    ['3.1', 'Lädt oder leert?', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'])],
    ['3.2', 'Das Pausen-Experiment', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'])],
    ['3.3', 'Mein Pausen-Menü', meta(['uhr', '20 Min'], ['allein', 'allein'])],
    ['3.4', 'Eine Minute ohne alles', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'])],
  ], 'Welche Pausen laden meinen Akku wirklich?', 'k3-kopf'));

  s.push(seite(3, `${merk('laedt')}
    ${ueb('3.1', 'Lädt oder leert?', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Jemand liest etwas aus der Liste vor. Wenn es deinen Akku <b>lädt</b>, steh auf. Wenn es ihn <b>leert</b>, bleib sitzen. Schau dich um: Bei allen gleich? Dann kreuz an.</p>
    <table class="ll"><thead><tr><th></th><th style="color:#0e8a73">🔋 lädt</th><th style="color:#d4446c">🪫 leert</th></tr></thead><tbody>
      ${LAEDT.map((t) => `<tr><td>${esc(t)}</td><td class="c" style="color:#0e8a73"><i></i></td><td class="c" style="color:#d4446c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${teil('!', 'Wie voll ist dein Akku gerade? Mal so viele Felder aus, wie es passt.')}
    <div class="akkubild">${akkuSvg()}</div>
    ${wissen('Was lädt und was leert, ist bei jedem anders. Für die eine ist allein sein Erholung, für den anderen Stress. Wichtig ist, dass du deine eigenen Ladestationen kennst.')}
  `));

  // 3.2 Fassung 6: zwei gleich schwere Rätsel im Heft; die Bewegungspause kommt zuerst, damit Übung nicht für die Bildschirm-Pause zählt
  s.push(seite(3, `${merk('pause')}
    ${ueb('3.2', 'Das Pausen-Experiment', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Zwei Pausen, je fünf Minuten. Nach jeder Pause löst du ein Rätsel: Kreis in 60 Sekunden so viele Nachbar-Paare ein, die zusammen <b>10</b> ergeben, zum Beispiel <b>3 7</b> oder <b>8 2</b>.</p>
    ${vorhersage('Nach welcher Pause findest du mehr Paare?', ['nach Pause 1: Bewegung', 'nach Pause 2: Bildschirm', 'gleich viele'])}
    <div class="vn">
      <div style="background:#dcf2ec"><h4 style="color:#0b6b59">🚶 Pause 1 · Bewegung und reden</h4><p class="klein">Ihr geht im Raum oder auf dem Flur herum, schaut aus dem Fenster, redet.</p>${zehner('Erholt')}</div>
      <div style="background:#eceafc"><h4>📺 Pause 2 · Bildschirm</h4><p class="klein">Ihr schaut kurze Videos, eins nach dem anderen.</p>${zehner('Erholt')}</div>
    </div>
    <div class="raetsel2">${raetsel(1, 'nach Pause 1', '#0b6b59', 41)}${raetsel(2, 'nach Pause 2', KAP[1].f, 77)}</div>
    <div class="auswert" style="background:var(--kz);border-radius:3.5mm;padding:2.5mm 4mm;display:grid;gap:1.4mm;flex:none">${ankreuzen('Nach der Bildschirm-Pause hatte ich:', ['weniger Paare', 'gleich viele', 'mehr'])}
      <p class="klein">Bei Rätsel 2 hattest du schon Übung. Hast du trotzdem weniger gefunden, hat dich die Bildschirm-Pause nicht gut erholt.</p></div>
    ${wissen('In einer Studie lösten Studierende nach einer Handy-Pause weniger Aufgaben als nach einer Pause ohne Handy. Der Bildschirm füttert den Kopf weiter mit Neuem, statt ihn ausruhen zu lassen. Am besten erholen Bewegung, Natur und Gespräche.')}
  `));

  s.push(seite(3, `${merk('menue')}
    ${ueb('3.3', 'Mein Pausen-Menü', meta(['uhr', '20 Min'], ['allein', 'allein']))}
    <p class="lead">Was machst du meistens in deinen Pausen? Stell dir jetzt ein Pausen-Menü zusammen, wie im Restaurant. Kreuz in jedem Gang mindestens eine Pause an, die du diese Woche ausprobierst.</p>
    <div class="menue">${PAUSEN.map(([e, t, l]) => `<div><h4>${e} ${t}</h4>${tickliste(l, 1)}</div>`).join('')}</div>
    ${ankreuzen('Nach einer Woche: Welche Pause hat am besten geladen?', ['Mini-Pause', 'Große Pause', 'Abend-Pause'])}
    ${teil('!', 'Und wo schläft dein Handy heute Nacht? Kreuz an.')}
    ${tickliste(PARKPLATZ.map((t) => ['🅿️', t]), 2)}
    ${regel('Die Handy-Regel für den Abend: Eine Stunde vor dem Schlafen hat das Handy Feierabend. Es schläft draußen, und du nimmst einen echten Wecker.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k3-pause', 48), 'Mein Handy hat ab 21 Uhr Feierabend.', 22)}</div>
  `));

  s.push(seite(3, `${merk('minute')}
    ${ueb('3.4', 'Eine Minute ohne alles', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Wie lang ist eine Minute, wenn man nichts tut? Probiert es aus.</p>
    ${vorhersage('Wann stehst du auf?', ['zu früh', 'fast genau nach 60 Sekunden', 'zu spät'])}
    ${aktion('uhr', 'So geht es', ['Alle sitzen, Augen zu. Niemand schaut auf eine Uhr.', 'Eure Lehrerin oder euer Lehrer sagt „Los!“ und startet die Stoppuhr.', 'Steh leise auf, wenn du glaubst, dass eine Minute vorbei ist. Bleib mit geschlossenen Augen stehen.', 'Die Lehrperson merkt sich, wann wer aufsteht, und sagt euch danach eure Zeit.'])}
    ${feld('Ich bin aufgestanden nach', 'Sekunden.', 14)}
    ${teil('!', 'Und jetzt: zwei Minuten Wolken schauen. Schau aus dem Fenster, an die Decke oder in die Luft. Nichts tun, nichts denken müssen.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k3-nichts', 46)}</div>
    ${wissen('Langeweile ist nicht schlecht. Wenn der Kopf nichts tun muss, sortiert er, ruht sich aus und kommt auf neue Ideen. Viele gute Einfälle kommen unter der Dusche oder beim Aus-dem-Fenster-Schauen.')}
    ${check(['Ich kenne meine Ladestationen.', 'Ich weiß, welche Pausen mich wirklich erholen.', 'Ich kann eine Minute nichts tun.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Kraft tanken heißt: Dinge tun, die gute Gefühle machen. Musik, Lachen, Natur, etwas Kreatives oder Danke sagen. Gute Gefühle sind wie ein Polster für schwere Tage. In diesem Kapitel probierst du vier Kraftquellen an Stationen aus, testest, was ein Dankeschön bewirkt, und baust deinen Akku-Plan. Zum Schluss packst du deinen Werkzeug-Koffer für das ganze Kompass-Jahr.', [
    ['4.1', 'Die Energie-Tankstelle', meta(['uhr', '28 Min'], ['gruppe', 'Gruppe'], ['raum', 'Stationen'])],
    ['4.2', 'Das Danke-Experiment', meta(['uhr', '20 Min'], ['allein', 'allein'])],
    ['4.3', 'Mein Akku-Plan', meta(['uhr', '15 Min'], ['allein', 'allein'])],
    ['4.4', 'Werkzeug-Raten und mein Werkzeug-Koffer', meta(['uhr', '22 Min'], ['gruppe', 'Gruppe'])],
  ], 'Was macht mich stark?', 'k4-kopf'));

  s.push(seite(4, `${merk('tankstelle')}
    ${ueb('4.1', 'Die Energie-Tankstelle', meta(['uhr', '28 Min'], ['gruppe', 'Gruppe'], ['raum', 'Stationen']))}
    <p class="lead">Vier Stationen, vier Kraftquellen. ${mat(M.stationen, M.witze)} Eure Gruppe bleibt sechs Minuten an jeder Station. Danach malst du aus, wie sehr die Station deinen Akku geladen hat.</p>
    <div class="stationen">${STATIONEN.map(([e, n, t, b]) => `<div><div class="k"><span class="e">${e}</span><b>Station ${n} · ${t}</b></div><p>${b}</p><div class="akkuwahl"><span class="klein" style="width:auto;height:auto;border:0">geladen:</span>${'<span></span>'.repeat(5)}</div></div>`).join('')}</div>
    ${ankreuzen('Meine stärkste Kraftquelle war:', STATIONEN.map(([, , t]) => t))}
    ${ankreuzen('Die probiere ich zu Hause aus, wenn mein Akku leer ist:', STATIONEN.map(([, , t]) => t)).replace('class="ankreuzen"', 'class="ankreuzen umbruch"')}
    ${wissen('Gute Gefühle machen nicht nur kurz Spaß. Wer oft Freude, Ruhe oder Stolz erlebt, hat mehr Kraft für schwierige Zeiten. Die Forschung nennt das: Gute Gefühle bauen Reserven auf.')}
    ${fall('Samstag. Dein Akku ist fast leer. Deine Familie macht einen Ausflug und möchte dich dabeihaben. Du willst allein Musik hören.', 'Fährst du mit?', ['ja', 'nein', 'ja, mit Kopfhörern'])}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k4-musik', 44), 'Musik an, und der Tag ist besser!', 22)}</div>
  `));

  // 4.2 Fassung 6: Danke-Karte zum Überreichen (Material) und Vorhersage, wie sehr sich die Person freut
  s.push(seite(4, `${merk('danke')}
    ${ueb('4.2', 'Das Danke-Experiment', meta(['uhr', '20 Min'], ['allein', 'allein']))}
    <p class="lead">Macht Danke sagen glücklich? Und wen: den, der dankt, oder den, der den Dank bekommt? Du misst beides.</p>
    ${zehner('Meine Laune vorher')}
    ${aktion('stift', `So geht es ${mat(M.danke)}`, ['Denk an jemanden, der dir geholfen hat oder dir wichtig ist: in der Gruppe, in der Familie, im Verein.', 'Schreib eine Danke-Karte. Sag genau, wofür. Ein, zwei Sätze reichen.', 'Gib die Karte ab, heute oder in den nächsten Tagen. Frag dann: „Wie sehr hast du dich gefreut, von 1 bis 10?“'])}
    ${satzchips(DANKE_START)}
    ${zehner('Meine Laune nachher')}
    ${teil('!', 'Das Experiment: Wie sehr freut sich die Person?')}
    ${zehner('Meine Vorhersage')}
    ${zehner('Die Person sagt')}
    ${ankreuzen('Die Person hat sich gefreut:', ['mehr als gedacht', 'so wie gedacht', 'weniger'])}
    ${wissen('In Studien fühlten sich Menschen nach einem Dankesbrief deutlich glücklicher, oft noch Wochen später. Und fast alle unterschätzen, wie sehr sich der andere über den Dank freut.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${peep('k4-danke', 40)}</div>
  `));

  // 4.3 Fassung 6: Akku-Plan als Ticket mit Wenn-dann-Plan und 14 Tagen
  s.push(seite(4, `${merk('plan')}
    ${ueb('4.3', 'Mein Akku-Plan', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Fünf Ladestationen hast du in diesem Heft kennengelernt. Such dir für die nächsten zwei Wochen <b>zwei</b> kleine Schritte aus.</p>
    <div class="ticket">
      <div class="tk-kopf"><b>🔋 Mein Akku-Plan</b><span class="bis">gültig bis <i></i></span></div>
      <div class="tk-teil"><span class="tk-h"><span class="n">1</span>Kreuz zwei Schritte an.</span><div class="plan5">${PLAN.map(([e, t, l]) => `<div><span class="t"><span class="e">${e}</span>${t}</span>${tickliste(l, 2)}</div>`).join('')}</div></div>
      <div class="tk-trenn"></div>
      <div class="tk-teil"><span class="tk-h"><span class="n">2</span>Mein Plan, wenn es schwer wird</span>
        <div class="tk-wd"><span>Wenn</span><span class="l"></span></div><div class="tk-wd"><span>dann</span><span class="l"></span></div>
        <p class="klein">Zum Beispiel: Wenn ich abends noch zocken will, dann stelle ich mir einen Wecker für 21 Uhr.</p></div>
      <div class="tk-trenn"></div>
      <div class="tk-teil"><span class="tk-h"><span class="n">3</span>Hake jeden Tag ab, an dem es geklappt hat.</span><div class="tage">${Array.from({ length: 14 }, (_, i) => `<span>${i + 1}</span>`).join('')}</div></div>
    </div>
    ${teil('!', 'So voll soll mein Akku in zwei Wochen sein. Mal aus.')}
    <div class="akkubild">${akkuSvg()}</div>
    ${wissen('Kleine Schritte wirken mehr als große Vorsätze. Und wenn es einen Tag nicht klappt: am nächsten Tag einfach weitermachen.')}
  `));

  // 4.4 Fassung 6: Werkzeug-Raten mit Situations-Karten und Werkzeug-Koffer statt Applaus-Tunnel
  s.push(seite(4, `${merk('jahr')}
    ${ueb('4.4', 'Werkzeug-Raten und mein Werkzeug-Koffer', meta(['uhr', '22 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Ein ganzes Jahr Kompass liegt hinter dir: neun Hefte, viele Werkzeuge. Welches hilft wann? Das testet ihr mit Situations-Karten. ${mat(M.situationen)}</p>
    ${aktion('karten', 'Werkzeug-Raten', ['Eine Person zieht eine Situations-Karte und liest sie vor.', 'Jeder sucht still ein Werkzeug aus der Liste und zeigt die Nummer mit den Fingern.', 'Jeder sagt in einem Satz, warum. Oft passen mehrere Werkzeuge. Dann zieht die nächste Person.'])}
    <div class="wz">${WERKZEUGE.map(([e, t], i) => `<span><span class="n">${i + 1}</span><i></i><span class="e">${e}</span><span>${esc(t)}</span></span>`).join('')}</div>
    <div class="koffer"><h3>🧳 Mein Werkzeug-Koffer <span class="klein" style="font-weight:400">· Kreuz oben drei an und schreib, wann sie dir helfen.</span></h3>
      ${[1, 2, 3].map(() => `<div class="zeile2"><span>Werkzeug Nr.</span><i></i><span>hilft mir, wenn</span><span class="l"></span></div>`).join('')}</div>
    ${check(['Ich kenne meine fünf Ladestationen.', 'Ich habe einen Akku-Plan für die nächsten zwei Wochen.', 'Ich weiß, welches Werkzeug mir wann hilft.'])}
  `));
  s.push(zwickSeite('08', seite, merk('zwick'), M.zwick));
  return s.join('\n');
}

// ---------------------------------------------------------------- Material: jede Vorlage auf einer eigenen Seite
const MAT_CSS = `
.schild2 { flex: 1; display: flex; flex-direction: column; }
.schild2 > div { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3mm; text-align: center; border-bottom: 0.4mm dashed #8f9a94; padding: 6mm; }
.schild2 > div:last-child { border-bottom: 0; }
.schild2 .e { font-family: 'Noto Color Emoji'; font-size: 54pt; line-height: 1; }
.schild2 h1 { font-size: 34pt; }
.schild2 p { font-size: 13pt; max-width: 165mm; color: #3d4450; }
.streifen4 { flex: 1; display: flex; justify-content: space-around; align-items: center; }
.getr { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(3, 1fr); border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.getr > div { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 5mm; display: grid; grid-template-rows: auto 1fr; gap: 2mm; }
.getr .kz { display: flex; gap: 3mm; align-items: center; }
.getr .kz .e { font-family: 'Noto Color Emoji'; font-size: 30pt; }
.getr .kz b { font: 700 18pt 'Bricolage'; display: block; } .getr .kz small { font-size: 12pt; color: #5b6474; }
.getr .feld2 { border: 0.6mm dashed #c9d0da; border-radius: 4mm; display: grid; place-items: center; font-size: 10pt; color: #9aa2b1; }
.dk { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.dk > div { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 7mm; display: flex; flex-direction: column; gap: 3mm; }
.dk h2 { font-size: 22pt; color: #b23157; display: flex; gap: 2mm; align-items: center; }
.dk .z { display: flex; gap: 2mm; align-items: flex-end; font-size: 11pt; color: #5b6474; } .dk .z .l { flex: 1; border-bottom: 0.35mm solid #c9d0da; height: 9mm; }
.dk .l2 { border-bottom: 0.35mm solid #c9d0da; height: 10mm; }
.dk .unten { margin-top: auto; }
`;

function material() {
  const b = [];
  const k = (key) => [MI[key].kap, MI[key].code, MI[key].titel, minfo(key)];
  // M1 Reaktions-Lineal
  b.push(mseite(...k('lineal'), `<p style="font-size:10pt;color:var(--leise)">Beim Drucken „Tatsächliche Größe“ (100 %) wählen. Prüfen: Von 0 bis 10 sind es genau 10 cm. Links stehen die Zentimeter, rechts die Millisekunden.</p><div class="streifen4">${linealStreifen().repeat(4)}</div>`));
  // M2 Schilder
  const schild = (e, t, unter, bg, fg) => `<div style="background:${bg}"><span class="e">${e}</span><h1 style="color:${fg}">${t}</h1><p>${unter}</p></div>`;
  b.push(mseite(...k('schilder'), `<div class="schild2">${schild('🦹', 'Schlaf-Räuber', 'rauben den Schlaf', '#fbe3ea', '#b23157')}${schild('🦸', 'Schlaf-Helfer', 'helfen beim Einschlafen', '#dcf2ec', '#0b6b59')}${schild('🤔', 'Kommt drauf an', 'mal Räuber, mal Helfer', '#fdf0d8', '#a35f00')}</div>`));
  // M3 Schlaf-Karten (24, gemischt)
  const vi = ['#3d33a8', '#eceafc'];
  const alle = [...RAEUBER, ...HELFER, ...KNIFFLIG.map(([e, w]) => [e, w])];
  const r = zufall(8), mix = alle.map((x) => [r(), x]).sort((a, c) => a[0] - c[0]).map(([, x]) => x);
  const sk = mix.map(([e, w]) => karte('Schlaf', vi[0], vi[1], 'Räuber, Helfer oder …?', { e, w }));
  b.push(mraster(MI.schlaf.kap, MI.schlaf.code, MI.schlaf.titel + ' 1/2', minfo('schlaf'), sk.slice(0, 12)));
  b.push(mraster(MI.schlaf.kap, MI.schlaf.code, MI.schlaf.titel + ' 2/2', minfo('schlaf'), sk.slice(12)));
  // M4 Bausteine
  b.push(mraster(...k('bausteine'), BAUSTEINE.map(([e, w]) => karte('Baustein', '#0b6b59', '#dcf2ec', 'Übung 2.2', { e, w }))));
  // M5 Getränke-Karten
  b.push(mseite(...k('getraenke'), `<div class="getr">${GETRAENKE.map(([e, n, m]) => `<div><div class="kz"><span class="e">${e}</span><div><b>${n}</b><small>${m}</small></div></div><div class="feld2">Hier eure Zuckerwürfel hinlegen</div></div>`).join('')}</div>`));
  // M6 Stationen (zwei pro Seite)
  for (let i = 0; i < 4; i += 2) b.push(mseite(MI.stationen.kap, MI.stationen.code, MI.stationen.titel + ` ${i / 2 + 1}/2`, minfo('stationen'), `<div class="schild2">${STATIONEN.slice(i, i + 2).map(([e, n, t, txt]) => schild(e, `Station ${n} · ${t}`, esc(txt) + '<br><span style="font-size:11pt;color:#5b6474">6 Minuten · dann im Heft ausmalen, wie sehr es geladen hat</span>', '#fdf0d8', '#a35f00')).join('')}</div>`));
  // M7 Witze
  b.push(mraster(...k('witze'), WITZE.map((w) => karte('Witz', '#a35f00', '#fdf0d8', 'Station B', { e: '😂', w }, 'text'))));
  // M8 Danke-Karten
  const dk = `<div><h2>💌 Danke!</h2><div class="z"><span>Für</span><span class="l"></span></div><div class="l2"></div><div class="l2"></div><div class="l2"></div><div class="z unten"><span>Von</span><span class="l"></span></div></div>`;
  b.push(mseite(...k('danke'), `<div class="dk">${dk.repeat(4)}</div>`));
  // M9 Situations-Karten
  b.push(mraster(...k('situationen'), SITUATIONEN.map(([w]) => karte('Situation', '#b23157', '#fbe3ea', 'Welches Werkzeug?', { e: '🧰', w }, 'text'))));
  b.push(...zwickBlaetter(minfo('zwick'), MI.zwick));
  return b.join('\n');
}

// ---------------------------------------------------------------- Kleines Lehrerheft
const { lseite, lband } = lehrerRahmen({ nr: '08', thema: 'Akku', KAP, kopfText: 'Lehrerheft' });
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
    <div class="l-deckel"><span class="kicker">Kompass · Heft #08 · Lehrerheft · Fassung 7</span><h1>Akku · vier Doppelstunden</h1>
      <p>Vier Kapitel, je 100 Minuten. Gebaut für Gruppen von 3 bis 5 Jugendlichen, geht auch mit bis zu 12. Alles, was Sie drucken, steht im Material-Heft: jede Vorlage auf einer eigenen Seite mit Nummer (M1, M2 …). Dieselbe Nummer steht im Schülerheft bei der Übung. Heft #08 schließt Jahr 1 ab.</p></div>
    <div class="l-kap">
      <div style="${kv(1)}"><b>1 · Schlaf</b>Schlaf-Linie · Lineal-Test mit Protokoll über vier Stunden · Sortier-Rennen Räuber oder Helfer? · Schwere-Reise</div>
      <div style="${kv(2)}"><b>2 · Bewegen und essen</b>Energie-Experiment · eigene Bewegungspause · Zucker-Detektive mit Getränke-Karten · Rosinen-Übung</div>
      <div style="${kv(3)}"><b>3 · Pausen und Handy</b>Lädt oder leert? · Pausen-Experiment mit Zahlen-Rätsel · Pausen-Menü · Eine Minute ohne alles</div>
      <div style="${kv(4)}"><b>4 · Kraft tanken</b>Energie-Tankstelle · Danke-Experiment · Akku-Plan als Ticket · Werkzeug-Raten und Werkzeug-Koffer</div>
    </div>
    <div class="l-box weiss"><h3>Drucken (für eine Gruppe von 3 bis 5)</h3>
      <div class="l-druck2">${MATERIAL.map(([key, titel, ub, , , info]) => `<div>${mc(key)} <b>${titel}</b> <span>· ${ub} · ${info.split(' · ')[0]}</span></div>`).join('')}</div></div>
    <div class="l-zwei">
      ${lbox('Damit sich alle trauen', ['Schlaf, Essen und Körper sind persönliche Themen. Niemand muss Zahlen nennen. Ergebnisse werden nicht verglichen.', 'Keine Bewertung von Körpern oder Gewicht, keine Kalorien, keine Diät-Tipps.', 'Schläft oder isst jemand auffällig wenig: nach der Stunde allein ansprechen, den SePAS einbeziehen.'], 'warn')}
      ${lbox('Kleine Gruppe (3 Personen)', ['Bei der Schlaf-Linie und beim Pausen-Experiment machen Sie mit.', 'Bei Partnerübungen (Lineal-Test) bildet eine Person mit Ihnen ein Paar.', 'Sortier-Rennen und Stationen: alle in einer Gruppe, gegen den eigenen Rekord.'])}
    </div>`));

  p.push(lseite(1, `${lband(1, `Doppelstunde · 100 Min<br>Heft S. 2–${S('schwere')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen kennen ihren Schlafbedarf und die Verschiebung der inneren Uhr in der Pubertät, beginnen ein eigenes Reaktions-Protokoll, sortieren Schlaf-Räuber und -Helfer und lernen eine Übung zum Einschlafen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['ein Lineal (30 cm) pro Paar oder das Reaktions-Lineal', 'Stoppuhr', 'Vorlesetext Schwere-Reise (Lehrerheft S. 6)'])}${lbox('Drucken', [`${mc('lineal')} Reaktions-Lineal (100 %)`, `${mc('schilder')} Schilder · ${mc('schlaf')} Schlaf-Karten`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite vorlesen.`, 'S. 2'],
      ['3–20', `<b>1.1 Schlaf-Linie.</b> Stumme Aufstellung zweimal, Sie stellen sich mit auf. Eintragen, Vorhersage, auflösen: 8 bis 10 Stunden. ${lsag('Später müde werden ist normal. Aber dein Körper braucht trotzdem seine Stunden.')}`, `S. ${S('linie')}`],
      ['20–42', `<b>1.2 Lineal-Test.</b> Vorzeigen, dann Paare, je drei Versuche. Nur die Zeile „heute“ ausfüllen. ${lsag('Ein Wert sagt wenig. Wir messen am Anfang jedes Kapitels und schauen dann, ob ein Muster da ist.')}`, `S. ${S('lineal')}`],
      ['42–67', `<b>1.3 Sortier-Rennen.</b> Zwei Runden gegen die Uhr. Sie stoppen die Zeit und zählen Fehler. Danach über die kniffligen Karten sprechen (unten), dann ankreuzen.`, `S. ${S('raeuber')}`],
      ['67–90', `<b>1.4 Schwere-Reise.</b> Langsam vorlesen (Lehrerheft S. 6), mit Pausen. Das Zurücknehmen am Ende nicht vergessen.`, `S. ${S('schwere')}`],
      ['90–100', `<b>Kapitel-Check.</b> Lineale aufbewahren.`, `S. ${S('schwere')}`],
    ])}
    ${lbox('Knifflige Karten: Lösungshinweise', `<span class="l-spalten" style="display:block">${KNIFFLIG.map(([, t, l]) => `${esc(t)}: <i>${esc(l)}</i>`).join('<br>')}</span>`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Die Schlaf-Linie nur einmal (Einschlafzeit). Beim Sortier-Rennen nur eine Runde.')}${lbox('Darauf achten', 'Beim Lineal-Test keine Rangliste und kein Auslachen. Der Test misst auch Tagesform und Übung: Darum zählt das eigene Muster über vier Messungen, nicht ein einzelner Wert.', 'warn')}</div>`));

  p.push(lseite(2, `${lband(2, `Doppelstunde · 100 Min<br>Heft S. ${S('energie') - 1}–${S('rosine')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben die Wirkung kurzer Bewegung auf Puls, Laune und Wachheit, entwickeln eine eigene Bewegungspause, schätzen den Zucker in Getränken realistischer ein und erleben achtsames Essen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Lineale für den Lineal-Test · Musik', 'eine Packung Würfelzucker', 'Rosinen oder Apfelstücke (vorher nach Allergien fragen)'])}${lbox('Drucken', [`${mc('bausteine')} Baustein-Karten`, `${mc('getraenke')} Getränke-Karten`])}</div>
    ${lablauf([
      ['0–5', `<b>Lineal-Test</b>, Zeile „Kapitel 2“. Dann Kapitelseite.`, `S. ${S('lineal')}`],
      ['5–25', `<b>2.1 Energie-Experiment.</b> Pulsmessen vorzeigen. Vorher messen, drei Minuten Bewegung mit Musik (Sie machen mit), nachher messen. ${lsag('Wann im Alltag könntet ihr so einen Kick brauchen?')}`, `S. ${S('energie')}`],
      ['25–45', `<b>2.2 Bewegungspause.</b> Karten ziehen, eine Minute bauen, Ihnen vormachen. Ab jetzt nutzen Sie die Pause, wenn alle müde sind.`, `S. ${S('bewegung')}`],
      ['45–70', `<b>2.3 Zucker-Detektive.</b> Würfel auf die Getränke-Karten legen, dann auflösen (unten). ${lsag('Der beste Durstlöscher kostet fast nichts: Wasser.')}`, `S. ${S('zucker')}`],
      ['70–88', `<b>2.4 Rosinen-Übung.</b> Langsam vorlesen (Lehrerheft S. 7), viele Pausen.`, `S. ${S('rosine')}`],
      ['88–100', `<b>Kapitel-Check.</b>`, `S. ${S('rosine')}`],
    ])}
    ${lbox('Zucker: Auflösung (Richtwerte, je nach Marke verschieden, Würfel zu 3 g)', GETRAENKE.map(([, n, m, w]) => `${n} ${m}: etwa ${w}`).join(' · '), 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Die Bewegungspause nur bauen und in der nächsten Stunde vormachen.')}${lbox('Darauf achten', 'Bei Einschränkungen die Bewegung anpassen (im Sitzen, mit den Armen). Beim Essen nicht von „gut“ und „schlecht“ sprechen: Es geht um Energie, nicht um Gewicht.', 'warn')}</div>`));

  const p1 = zehnerFeld(41), p2 = zehnerFeld(77);
  p.push(lseite(3, `${lband(3, `Doppelstunde · 100 Min<br>Heft S. ${S('laedt') - 1}–${S('minute')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erkennen ihre persönlichen Ladestationen, vergleichen eine Bewegungs- und eine Bildschirm-Pause mit einem Rätsel, planen erholsame Pausen und einen Handy-Feierabend und erleben bewusstes Nichtstun.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Lineale für den Lineal-Test · Stoppuhr', '5 Minuten kurze, harmlose Videos (Tier- oder Sportclips) für Pause 2'])}${lbox('Drucken', 'Nichts. Die Rätsel stehen im Heft.')}</div>
    ${lablauf([
      ['0–5', `<b>Lineal-Test</b>, Zeile „Kapitel 3“. Dann Kapitelseite.`, `S. ${S('lineal')}`],
      ['5–20', `<b>3.1 Lädt oder leert?</b> Jemand liest vor, alle stehen auf oder bleiben sitzen, Sie auch. ${lsag('Schaut euch um: Was den einen lädt, leert den anderen.')}`, `S. ${S('laedt')}`],
      ['20–50', `<b>3.2 Pausen-Experiment.</b> Vorhersage. Pause 1 (5 Min Bewegung und reden), bewerten, Rätsel 1 (60 s). Pause 2 (5 Min Videos), bewerten, Rätsel 2 (60 s). Jeder vergleicht für sich. ${lsag('Rätsel 2 war eure zweite Runde. Wer trotzdem weniger hatte, hat sich vor dem Bildschirm nicht gut erholt.')}`, `S. ${S('pause')}`],
      ['50–70', `<b>3.3 Pausen-Menü.</b> Allein ankreuzen. Handy-Parkplatz für heute Nacht wählen.`, `S. ${S('menue')}`],
      ['70–90', `<b>3.4 Eine Minute ohne alles.</b> Sie notieren grob, wann wer aufsteht, und sagen es danach jedem. Dann zwei Minuten Wolken schauen.`, `S. ${S('minute')}`],
      ['90–100', `<b>Kapitel-Check.</b>`, `S. ${S('minute')}`],
    ])}
    ${lbox('Lösung Rätsel', `Rätsel 1: ${paare(p1)} Paare · Rätsel 2: ${paare(p2)} Paare (gleich groß, Ziffern zufällig). Niemand schafft alle in 60 Sekunden.`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Beim Pausen-Experiment je drei Minuten Pause.')}${lbox('Darauf achten', 'Das Experiment ist klein: Ein Ergebnis gegen die Erwartung ist kein Fehler, sondern Gesprächsstoff. Wichtig ist auch, wie erholt man sich fühlt.', 'warn')}</div>`));

  p.push(lseite(4, `${lband(4, `Doppelstunde · 100 Min<br>Heft S. ${S('tankstelle') - 1}–${S('jahr')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen probieren vier Kraftquellen aus, testen die Wirkung eines Danks, legen einen Akku-Plan mit Wenn-dann-Plan fest und ordnen den Werkzeugen aus Jahr 1 Situationen zu.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Lineale für den Lineal-Test', 'Station A: ein Gute-Laune-Lied · Station D: Papier, Stifte, ruhige Musik', 'Ihr eigener Akku-Plan als Beispiel'])}${lbox('Drucken', [`${mc('stationen')} Stationen · ${mc('witze')} Witz-Karten`, `${mc('danke')} Danke-Karten · ${mc('situationen')} Situations-Karten`])}</div>
    ${lablauf([
      ['0–5', `<b>Lineal-Test</b>, letzte Zeile, dann Auswertung im Heft. Kapitelseite.`, `S. ${S('lineal')}`],
      ['5–33', `<b>4.1 Energie-Tankstelle.</b> Die Gruppe geht durch alle vier Stationen, je 6 Minuten, Wechsel auf Ihr Zeichen. Station C bei Bedarf am Fenster.`, `S. ${S('tankstelle')}`],
      ['33–53', `<b>4.2 Danke-Experiment.</b> Laune vorher, Karte schreiben, Laune nachher, Vorhersage. Die Karte wird heute oder später übergeben. ${lsag('Ihr müsst die Karte nicht abgeben. Aber probiert es aus und fragt nach.')}`, `S. ${S('danke')}`],
      ['53–68', `<b>4.3 Akku-Plan.</b> Ihr Beispiel zeigen, dann füllt jeder sein Ticket aus.`, `S. ${S('plan')}`],
      ['68–95', `<b>4.4 Werkzeug-Raten.</b> 6–8 Situations-Karten, jeder zeigt eine Nummer und sagt warum. Danach still den Werkzeug-Koffer packen.`, `S. ${S('jahr')}`],
      ['95–100', `<b>Kapitel-Check.</b> Termin für den Rückblick auf Akku-Plan und Danke-Karte in zwei Wochen.`, `S. ${S('jahr')}`],
    ])}
    ${lbox('Werkzeug-Raten: passende Nummern (oft passen mehrere)', `<span class="l-spalten" style="display:block">${SITUATIONEN.map(([t, n]) => `${esc(t)} <i>→ ${n}</i>`).join('<br>')}</span>`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Stationen auf 5 Minuten kürzen. Den Akku-Plan zu Hause ausfüllen.')}${lbox('Darauf achten', 'Beim Danke-Experiment geht niemand leer aus: Schreiben Sie selbst Karten an Jugendliche, die vielleicht keine bekommen. Witze, die jemanden treffen könnten, aussortieren.', 'warn')}</div>`));

  p.push(lseite(1, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Die Schwere-Reise</h1><span class="unter">Kapitel 1 · Übung 1.4 · Heft S. ${S('schwere')}</span></div><span class="info">langsam lesen<br>bei … 4–5 Sekunden Pause</span></div>
    <div class="l-text">${SCHWERE_TEXT.map((z) => `<p>${esc(z)}</p>`).join('')}</div>`));
  p.push(lseite(2, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Die Rosinen-Übung</h1><span class="unter">Kapitel 2 · Übung 2.4 · Heft S. ${S('rosine')}</span></div><span class="info">langsam lesen<br>bei … 4–5 Sekunden Pause</span></div>
    <div class="l-text">${ROSINE_TEXT.map((z) => `<p>${esc(z)}</p>`).join('')}</div>
    <div style="flex:1"></div>
    ${lbox('Hintergrund', 'Schlafbedarf 13–18 Jahre: 8 bis 10 Stunden (Paruthi u. a. 2016). Innere Uhr in der Pubertät: Carskadon. Schlafmangel und Reaktion: 17 bis 19 Stunden wach wirken wie 0,5 Promille (Williamson, Feyer 2000). Lineal-Test: t = √(2s/g). Koffein: Halbwertszeit etwa 5 bis 6 Stunden. Schwere-Reise: Autogenes Training (Schultz). Bewegung: 60 Minuten täglich (WHO 2020). Zucker: freie Zucker unter 10 %, besser unter 5 % der Energie (WHO 2015). Rosine: MBSR (Kabat-Zinn). Handy-Pausen: Kang, Kurtzberg 2019. Erholung: Attention Restoration Theory (Kaplan 1995). Langeweile und Kreativität: Mann, Cadman 2014. Gute Gefühle bauen Reserven: Fredrickson. Dankbarkeit: Seligman u. a. 2005; Empfänger freuen sich mehr als gedacht (Kumar, Epley 2018). Wenn-dann-Pläne: Gollwitzer.', 'leise')}`));
  p.push(zwickLehrer('08', lseite, S('zwick'), M.zwick));
  return p.join('\n');
}

// ---------------------------------------------------------------- Ausgabe
heft(); MARKEN = { ...NEU };
const HEFT_HTML = heft();
await ausgeben(ZIEL, [
  ['Kompass-08-Akku-Heft', 'Kompass #08 Akku · Heft', HEFT_CSS + AKKU_CSS + MPILL_CSS + ZWICK_CSS, HEFT_HTML],
  ['Kompass-08-Akku-Lehrerheft', 'Kompass #08 Akku · Lehrerheft', LEHRERHEFT_CSS + LH_CSS, lehrerheft()],
  ['Kompass-08-Akku-Material', 'Kompass #08 Akku · Material', MATERIAL_CSS + MAT_CSS, material()],
], { heft: '08-akku' });
