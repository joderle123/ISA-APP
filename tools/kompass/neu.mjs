// KOMPASS #00 „Neu hier“ – Fassung 6 (8.12.2026, nach dem Feedback zu #01): Schülerheft, kleines Lehrerheft und Material (jede Vorlage auf eigener Seite, Nummer M1 …), je auf Deutsch, Französisch und Englisch.
//   Neu in Fassung 6: alles klappt schon zu dritt (die Lehrperson spielt mit, gegen den eigenen Rekord statt gegen andere Teams).
//   Kennen-Experiment (was weiß ich über die anderen, vorher und nachher) statt Namen zählen, stummes Zahlenspiel statt Aufstellung der ganzen Klasse,
//   „Wahr oder erfunden?“ statt Dreier-Diagramm, Schilder-Raten statt reinem Basteln, Helium-Stab in kleiner Gruppe mit Brücke zum Vertrag,
//   Beobachter-Rolle beim Hilfe holen, Stationen als eine Gruppe mit Rekord und Zeichen-Experiment, Willkommens-Faltheft für Neue statt Klassen-Puzzle.
// Vier Kapitel à Doppelstunde: 1 Wer ist hier? · 2 Wie wollen wir sein? · 3 Wer hilft mir? · 4 Wir als Klasse
//   node tools/kompass/neu.mjs [<zielordner>]        (Standard: offline/kompass; Sprachen siehe ausgeben() in basis.mjs)
import { join } from 'node:path';
import { HIER, esc, fall, matrix, satzzeile, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ideen, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, zeichnen, rahmen, HEFT_CSS, ausgeben, karte, leerkarte,
  mat, MPILL_CSS, MATERIAL_CSS, mseite, mraster, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox, mcode } from './basis.mjs';
import { ZWICK_MATERIAL, ZWICK_CSS, zwickSeite, zwickBlaetter, zwickLehrer } from './zwickmuehlen.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-neu.json');
const KAP = kapitel({
  1: ['Wer ist hier?', 'Ankommen und Namen'],
  2: ['Wie wollen wir sein?', 'Regeln und Miteinander'],
  3: ['Wer hilft mir?', 'Orientierung und Hilfe holen'],
  4: ['Wir als Klasse', 'Zusammenarbeit und Klassenrat'],
});
const { seite, opener, deckel, zuruecksetzen, seitenNr } = rahmen({ nr: '00', thema: 'Neu hier', KAP, peep });

// Seitenzahlen im Heft: merk('x') auf einer Seite, S('x') liefert sie (zwei Durchläufe)
let MARKEN = {}, NEU = {};
const merk = (k) => { NEU[k] = seitenNr() + 1; return ''; };
const S = (k) => MARKEN[k] ?? '?';

// Material: Reihenfolge = Reihenfolge im Kurs
const MATERIAL = [
  ['zahlen', 'Zahlenkarten 1–60', '1.2', 'zahlen', 1, 'ein Satz pro Gruppe · ausschneiden'],
  ['schild', 'Vorlage Tischschild', '1.4', 'schild', 1, 'eine pro Person · auf festes Papier'],
  ['plakat', 'Plakat „Die schlimmste Klasse der Welt“', '2.1', 'albtraum', 2, 'auf A3 vergrößern · eins pro Gruppe'],
  ['vertrag', 'Plakat „Unser Klassenvertrag“', '2.2', 'vertrag', 2, 'auf A3 vergrößern · eins pro Gruppe'],
  ['faust', 'Plakat „Faust bis Fünf“', '2.2', 'vertrag', 2, 'gut sichtbar aufhängen'],
  ['wappen', 'Vorlage Klassen-Wappen', '2.4', 'wappen', 2, 'auf A3 vergrößern · eine pro Gruppe'],
  ['hilfe', 'Situationskarten „Hilfe holen“', '3.3', 'hilfe', 3, 'ein Satz pro Gruppe · ausschneiden'],
  ['beobachter', 'Beobachterkarten', '3.3', 'hilfe', 3, 'eine pro Gruppe · ausschneiden'],
  ['stationen', 'Stationsschilder A–D', '4.1', 'stationen', 4, 'an vier Plätzen im Raum auslegen'],
  ['figuren', 'Figurenkarten „Blind zeichnen“', '4.1', 'stationen', 4, 'ein Satz für Station A · ausschneiden'],
  ['rat', 'Rollenkarten Klassenrat', '4.3', 'rat', 4, 'ein Satz pro Gruppe · ausschneiden'],
  ['falt', 'Faltheft „Willkommen bei uns“', '4.4', 'willkommen', 4, 'ein Blatt pro Gruppe · falten wie unten gezeigt'],
  ZWICK_MATERIAL,
];
const M = Object.fromEntries(MATERIAL.map(([k], i) => [k, 'M' + (i + 1)]));
const MI = Object.fromEntries(MATERIAL.map((x, i) => [x[0], { code: 'M' + (i + 1), titel: x[1], ueb: x[2], marke: x[3], kap: x[4], info: x[5] }]));
const minfo = (k) => `Übung ${MI[k].ueb} · Heft S. ${S(MI[k].marke)} · ${MI[k].info}`;

// ---------------------------------------------------------------- Inhalte
const ZAHL_HILFE = [['👀', 'einander anschauen'], ['🐢', 'langsam spielen'], ['🔢', 'im Kopf zählen'], ['✋', 'Hand auf den Tisch: kurz Pause'], ['😐', 'Gesichter beobachten'], ['🤷', 'nichts, nur Glück']];
const OHNE_WORTE = [['🙂', 'am Gesicht'], ['🧍', 'an der Haltung'], ['👀', 'an den Augen'], ['🔇', 'jemand wird still'], ['🚶', 'jemand sitzt allein'], ['🗯️', 'an der Stimme']];
const WAHR_IDEEN = [['✈️', 'Ich war schon mal in …'], ['⭐', 'Ich kann …'], ['🐾', 'Ich habe ein Tier: …'], ['🗣️', 'Ich spreche …'], ['🍽️', 'Ich habe schon mal … gegessen.'], ['😱', 'Ich habe Angst vor …'], ['🏆', 'Ich habe mal … gewonnen.']];
const SCHILD_IDEEN = [['⚽', 'Hobby'], ['🐶', 'Tier'], ['🍝', 'Lieblingsessen'], ['🎧', 'Musik'], ['🌍', 'ein Land'], ['⭐', 'etwas, das ich gut kann'], ['🎮', 'Spiel'], ['🏠', 'Familie']];
const SINNE = [['👀', '5', 'Dinge, die du siehst'], ['✋', '4', 'Dinge, die du spürst'], ['👂', '3', 'Dinge, die du hörst'], ['👃', '2', 'Dinge, die du riechst'], ['😮‍💨', '1', 'tiefer Atemzug']];
const KENNEN_HILFE = [['🔢', 'Zahlenspiel'], ['🤥', 'Wahr oder erfunden?'], ['🪧', 'Schilder raten'], ['⚽', 'Ball-Runde'], ['💬', 'Gespräche nebenbei']];

const REGEL_IDEEN = [
  ['🤫', 'Wir lassen andere ausreden.'], ['🙌', 'Wir lachen niemanden aus.'], ['🤝', 'Wir helfen uns gegenseitig.'], ['📵', 'Handys bleiben in der Tasche.'],
  ['🕐', 'Wir sind pünktlich.'], ['🧹', 'Wir halten den Raum sauber.'], ['🗣️', 'Wir reden freundlich miteinander.'], ['✋', 'Wer etwas sagen will, meldet sich.'],
  ['🎒', 'Wir nehmen nichts ohne zu fragen.'], ['👥', 'Niemand bleibt allein.'], ['🔒', 'Was hier erzählt wird, bleibt hier.'], ['😤', 'Bei Streit holen wir Hilfe statt zu schlagen.'],
];
const FAUST = [['✊', '0', 'Dagegen. Ich habe einen besseren Vorschlag.'], ['☝️', '1', 'Große Bedenken'], ['✌️', '2', 'Ein paar Bedenken'], ['🤟', '3', 'Geht so, ich mache mit'], ['🖖', '4', 'Gut'], ['🖐️', '5', 'Super, genau so!']];
const STAB_TIPPS = [['📣', 'eine Person gibt Kommandos'], ['🐢', 'ganz langsam'], ['👀', 'alle schauen auf den Stab'], ['🔢', 'gemeinsam zählen'], ['🤫', 'weniger reden'], ['🤝', 'Finger immer am Stab']];
const WAPPEN = [['❤️', 'Das mögen wir'], ['💪', 'Das können wir'], ['⭐', 'Das ist uns wichtig'], ['💬', 'Unser Motto']];

const RALLYE = [
  ['🏢', 'Sekretariat', 'Wann ist es geöffnet?'],
  ['🧡', 'SePAS', 'Wo ist das Büro? Wer arbeitet dort?'],
  ['🍽️', 'Kantine', 'Was gibt es heute zu essen?'],
  ['📚', 'Bibliothek', 'Wie viele Bücher darf man ausleihen?'],
  ['🩹', 'Erste Hilfe', 'Wohin gehst du, wenn du dich verletzt?'],
  ['🧦', 'Fundsachen', 'Wo landen verlorene Sachen?'],
  ['⚽', 'Pausenhof', 'Wo darf man in der Pause Ball spielen?'],
  ['🌿', 'Ruhe-Ort', 'Wo kannst du in Ruhe sitzen, wenn dir alles zu viel ist?'],
  ['📌', 'Infotafel', 'Schreib einen Termin auf, der dort steht.'],
  ['✍️', 'Unterschrift', 'Lasst euch von einer erwachsenen Person in der Schule unterschreiben.'],
];
const PROBLEME = ['Ich habe mich auf dem Pausenhof verletzt.', 'Jemand ärgert mich jeden Tag.', 'Ich habe meinen Schlüssel verloren.', 'Ich verstehe eine Aufgabe nicht.', 'Zu Hause ist gerade alles schwierig.', 'Ich weiß nicht, in welchem Raum ich Unterricht habe.'];
const HELFER = [['🧑‍🏫', 'meine Lehrerin, mein Lehrer'], ['🧡', 'der SePAS'], ['🩹', 'die Erste Hilfe'], ['🏢', 'das Sekretariat'], ['🧦', 'die Fundsachen'], ['👫', 'eine Freundin, ein Freund']];
const LOESUNG_HILFE = ['Erste Hilfe, Lehrerin oder Lehrer', 'Lehrerin oder Lehrer, SePAS, Freund', 'Fundsachen, Sekretariat', 'Lehrerin oder Lehrer, Freund', 'SePAS, Lehrerin oder Lehrer', 'Sekretariat, Lehrerin oder Lehrer, Freund'];
const HILFE_SCHRITTE = [['👋', 'Ansprechen', '„Entschuldigung, haben Sie kurz Zeit?“'], ['💬', 'Sagen, was los ist', '„Ich habe ein Problem: …“'], ['🙏', 'Danke sagen', '„Danke! Was soll ich jetzt tun?“']];
const HILFE_KARTEN = [
  ['🗺️', 'Du findest den Raum für Mathe nicht. Die Stunde beginnt gleich.'],
  ['📝', 'Du hast die Hausaufgabe nicht verstanden.'],
  ['🎒', 'Deine Jacke ist aus der Garderobe verschwunden.'],
  ['🤕', 'Du hast starke Kopfschmerzen.'],
  ['😟', 'Ein älterer Schüler nimmt dir jeden Tag deinen Platz in der Kantine weg.'],
  ['📱', 'In einer Gruppe im Chat werden fiese Sachen über dich geschrieben.'],
  ['🍽️', 'Du hast dein Essensgeld vergessen.'],
  ['🚌', 'Du hast den Bus verpasst und kommst zu spät.'],
  ['🧮', 'Du kommst im Unterricht nicht mehr mit.'],
  ['🔑', 'Dein Spind geht nicht mehr auf.'],
  ['😢', 'Deine beste Freundin ist traurig und will mit niemandem reden.'],
  ['🏀', 'Du willst beim Sport-Club in der Mittagspause mitmachen.'],
];
const NETZ = [['🏠', 'Familie'], ['👫', 'Freunde'], ['🏫', 'Schule'], ['⚽', 'Freizeit']];

const STATIONEN = [
  { b: 'A', e: '✏️', t: 'Blind zeichnen', r: 'Eine Person beschreibt die Figur auf der Karte. Alle anderen zeichnen, mit dem Rücken zu ihr. Runde 1: Niemand darf fragen. Runde 2: neue Karte, jetzt dürft ihr fragen.', rek: 'Welche Zeichnung passt besser?', m: 'Figurenkarten, Papier' },
  { b: 'B', e: '🔢', t: 'Bis 20 zählen', r: 'Augen zu. Ihr zählt zusammen bis 20. Jeder sagt eine Zahl, wann er will. Reden zwei gleichzeitig, beginnt ihr wieder bei 1. Zu dritt zählt ihr bis 30.', rek: 'Höchste Zahl:', m: 'nichts' },
  { b: 'C', e: '🎈', t: 'Ballon-Transport', r: 'Tragt den Ballon zu zweit oder zu dritt von der Tür bis zum Fenster, ohne Hände: zwischen Schultern, Rücken oder Stirn. Fällt er, geht es zurück zum Start.', rek: 'Zeit:', m: 'Luftballons' },
  { b: 'D', e: '🟦', t: 'Blind-Quadrat', r: 'Alle halten das Seil und schließen die Augen. Formt ein Quadrat. Erst wenn alle sicher sind, macht ihr die Augen auf. Zu dritt ist es besonders knifflig: Ein Quadrat hat vier Ecken!', rek: 'Zeit:', m: 'ein langes Seil' },
];
const KOOP_TIPPS = [['👂', 'zuhören'], ['🐢', 'langsam'], ['💬', 'genau erklären'], ['❓', 'nachfragen'], ['🤝', 'jeder kommt dran'], ['🔁', 'nicht aufgeben']];
const STILLE_GERAEUSCHE = [['🕐', 'die Uhr'], ['😮‍💨', 'Atmen'], ['🚗', 'Autos draußen'], ['🐦', 'Vögel'], ['🪑', 'ein Stuhl'], ['👣', 'Schritte im Gang'], ['💨', 'die Lüftung'], ['❤️', 'mein Herz']];
const STILLE_WANN = [['🔔', 'nach einer lauten Pause'], ['📝', 'vor einem Test'], ['😤', 'nach einem Streit'], ['🌅', 'am Anfang der Stunde']];
const RAT_SCHRITTE = [['👋', 'Begrüßen'], ['🌟', 'Was war gut?'], ['📮', 'Themen aus dem Briefkasten'], ['💡', 'Lösungen sammeln und abstimmen'], ['✅', 'Abschluss: Wer macht was?']];
const RAT_ROLLEN = [['🎙️', 'Vorsitz', 'leitet und ruft auf'], ['✍️', 'Protokoll', 'schreibt die Beschlüsse auf'], ['⏱️', 'Zeitwächter', 'achtet auf die Zeit'], ['📏', 'Regelwächter', 'achtet auf die Gesprächsregeln']];
const FALT_SEITEN = [['🏫', 'Wo finde ich was?', 'die wichtigsten Orte'], ['🙋', 'Wer hilft mir?', 'Namen und wo man sie findet'], ['📜', 'Unsere Regeln', 'die drei wichtigsten'], ['👍', 'Das ist gut bei uns', ''], ['😅', 'Am Anfang schwer, aber …', 'was uns geholfen hat'], ['💡', 'Unser bester Tipp', '']];
const STADTFIGUREN = ['ein Haus mit Tür und zwei Fenstern', 'eine Sonne über einem Berg', 'drei Kreise übereinander, wie ein Schneemann', 'ein Fisch, der nach links schwimmt', 'ein Stern in einem Quadrat', 'ein Baum neben einem Auto', 'eine Leiter, die an einer Wand lehnt', 'ein Herz in einem Kreis'];
const KLASSENRAT_THEMEN = ['Wie gestalten wir unsere Klassenecke?', 'Wohin soll unser erster Ausflug gehen?', 'Wie verteilen wir die Klassendienste?', 'Was machen wir, wenn es in der Pause Streit gibt?'];
const SINNE_TEXT = [
  'Setz dich bequem hin. Die Füße stehen auf dem Boden. Die Hände liegen locker auf den Beinen oder auf dem Tisch.',
  'Du kannst die Augen offen lassen und auf einen Punkt schauen. … Atme einmal ruhig ein … und aus.',
  'Schau dich jetzt langsam um. Such dir fünf Dinge, die du siehst. Zähl sie in Gedanken: eins … zwei … drei … vier … fünf.',
  'Jetzt spürst du vier Dinge. Deine Füße auf dem Boden … deine Hände … den Stuhl unter dir … deine Kleidung auf der Haut.',
  'Hör genau hin. Welche drei Dinge hörst du? Vielleicht die Uhr, ein Auto, deinen Atem. …',
  'Zwei Dinge, die du riechst. Wenn du nichts riechst, stell dir zwei Gerüche vor, die du magst. …',
  'Und jetzt ein tiefer Atemzug: Atme langsam ein … und ganz langsam wieder aus.',
  'Du bist angekommen. In diesem Raum, in dieser Gruppe. Streck dich, wenn du magst, und schau wieder in die Runde.',
];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const NEU_CSS = `
.experiment { display: grid; grid-template-columns: 1fr; gap: 1.6mm; background: #fdf0d8; border-radius: 3.5mm; padding: 2.6mm 4mm; flex: none; }
.experiment > span b { color: #a35f00; }
table.kennen { width: 100%; border-collapse: collapse; }
table.kennen th { font: 700 8pt 'Bricolage'; color: #a35f00; text-transform: uppercase; letter-spacing: .06em; text-align: left; padding: 0 1.5mm .5mm; }
table.kennen td { border-bottom: 0.35mm solid #f6d39a; height: 9mm; padding: 0 1.5mm; }
table.kennen td.n { width: 7mm; font: 700 9pt 'Bricolage'; color: #a35f00; }
table.kennen td:nth-child(2) { width: 38mm; }
.rekorde { display: flex; gap: 6mm; align-items: center; flex-wrap: wrap; flex: none; }
.rekorde > b { font: 700 11pt 'Bricolage'; color: var(--k); }
table.stufen { width: 100%; border-collapse: collapse; flex: none; }
table.stufen th { font: 700 10pt 'Bricolage'; color: var(--k); text-align: center; padding: 1mm; line-height: 1.15; }
table.stufen th small { display: block; font: 400 8pt 'Atkinson'; color: var(--leise); }
table.stufen td { border-top: 0.3mm solid var(--linie); padding: 2mm 1mm; text-align: center; }
table.stufen td.r { text-align: left; font-weight: 700; white-space: nowrap; }
table.stufen td i { display: inline-block; width: 7mm; height: 7mm; border: 0.45mm solid var(--k); border-radius: 1.6mm; }
table.stufen td.leben { font-family: 'Noto Color Emoji'; font-size: 13pt; letter-spacing: 1.5mm; white-space: nowrap; }
.zk-mini { display: flex; gap: 2mm; justify-content: center; }
.zk-mini span { width: 13mm; height: 18mm; border: 0.5mm solid var(--k); border-radius: 2mm; background: #fff; display: grid; place-items: center; font: 700 15pt 'Bricolage'; color: var(--k); }
.zk-mini span.zu { background: repeating-linear-gradient(135deg, var(--kz) 0 2mm, #fff 2mm 4mm); color: transparent; }
.saetze3 { border: 0.6mm solid var(--k); border-radius: 4mm; padding: 2.5mm 4mm; display: grid; gap: 1mm; flex: none; background: #fff; }
.saetze3 .s3 { display: flex; align-items: flex-end; gap: 2mm; font: 700 12pt 'Bricolage'; color: var(--k); }
.saetze3 .s3 .l { flex: 1; border-bottom: 0.35mm solid var(--linie); height: 9.5mm; }
.saetze3 .geheim { font-size: 9.5pt; color: var(--leise); display: flex; gap: 2mm; align-items: center; }
.saetze3 .geheim i { width: 7mm; height: 7mm; border: 0.45mm solid var(--k); border-radius: 50%; display: inline-block; }
table.punkte { width: 100%; border-collapse: collapse; flex: none; }
table.punkte th { font: 700 8pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .06em; text-align: left; padding: 0 1.5mm .5mm; }
table.punkte td { border-bottom: 0.3mm solid var(--linie); height: 9mm; padding: 0 1.5mm; }
table.punkte td:first-child { width: 55mm; }
.schild { border: 0.6mm solid var(--k); border-radius: 3mm; overflow: hidden; flex: none; }
.schild .falz { height: 9mm; background: repeating-linear-gradient(135deg, #f3f5f8 0 3mm, #fff 3mm 6mm); display: grid; place-items: center; font-size: 9pt; color: var(--leise); border-bottom: 0.4mm dashed var(--km); }
.schild .vorn { padding: 3mm 4mm; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 3mm; }
.schild .vorn .nm { grid-column: 1 / -1; font: 700 18pt 'Bricolage'; color: var(--km); text-align: center; border-bottom: 0.4mm solid var(--linie); padding-bottom: 1.5mm; }
.schild .vorn .bild { border: 0.5mm dashed var(--km); border-radius: 2.5mm; height: 20mm; display: grid; place-items: center; font-size: 9pt; color: var(--leise); }
.sinne { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5mm; flex: none; }
.sinne > div { border-radius: 3.5mm; padding: 3mm 2mm; display: grid; justify-items: center; text-align: center; gap: 1mm; background: var(--kz); }
.sinne .e { font-size: 22pt; line-height: 1.1; } .sinne b { font: 700 24pt/1 'Bricolage'; color: var(--k); } .sinne span:last-child { font-size: 9.5pt; font-weight: 700; }
.vorher-nachher { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.vorher-nachher > div { border-radius: 3.5mm; padding: 3mm 4mm; display: flex; align-items: center; justify-content: space-between; gap: 3mm; font-weight: 700; }
.vorher-nachher i { width: 18mm; height: 11mm; border: 0.5mm solid currentColor; border-radius: 2mm; background: #fff; }
.albtraum { display: grid; grid-template-columns: 1fr 12mm 1fr; gap: 2mm 0; align-items: center; flex: none; }
.albtraum .kopf-a, .albtraum .kopf-t { font: 700 11pt 'Bricolage'; padding: 1.5mm 3mm; border-radius: 2.5mm; }
.albtraum .kopf-a { background: #fbe3ea; color: #9b2448; } .albtraum .kopf-t { background: #dcf2ec; color: #0b6b59; }
.albtraum .pf { text-align: center; font-size: 16pt; color: var(--k); }
.albtraum .z { border-bottom: 0.3mm solid var(--linie); height: 10mm; display: flex; align-items: flex-end; font-size: 10.5pt; padding-bottom: 1mm; }
.albtraum .z.bsp { color: var(--leise); font-style: italic; }
.faust { display: grid; grid-template-columns: repeat(6, 1fr); gap: 2mm; flex: none; }
.faust > div { border-radius: 3mm; padding: 2.5mm 1.5mm; display: grid; justify-items: center; text-align: center; gap: .6mm; }
.faust .e { font-size: 20pt; line-height: 1.1; } .faust b { font: 700 15pt 'Bricolage'; } .faust span:last-child { font-size: 8.6pt; font-weight: 700; line-height: 1.2; }
.regelwahl { display: grid; grid-template-columns: 1fr 1fr; gap: 1.6mm 4mm; flex: none; }
.regelwahl > div { display: grid; grid-template-columns: 7mm 1fr 6mm 6mm; gap: 2mm; align-items: center; border-bottom: 0.3mm solid var(--linie); padding: 1.6mm 0; font-size: 10.3pt; }
.regelwahl .e { font-size: 13pt; }
.regelwahl i { width: 5mm; height: 5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.regelwahl i.v { border-radius: 50%; border-color: #0e8a73; }
.versuche { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.versuche > div { border: 0.5mm solid var(--km); border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; gap: 1.5mm; }
.versuche b { font: 700 12pt 'Bricolage'; color: var(--k); }
.versuche .wahl { display: flex; gap: 3mm; font-size: 10pt; } .versuche .wahl span { display: inline-flex; align-items: center; gap: 1.2mm; }
.versuche .wahl i { width: 4.5mm; height: 4.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; display: inline-block; }
.wappen { flex: 1 1 auto; min-height: 0; display: flex; justify-content: center; }
.wappen svg { height: 100%; width: auto; }
.wappen-felder { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm; flex: none; }
.wappen-felder > span { background: var(--kz); border-radius: 2.5mm; padding: 1.6mm 2mm; font-size: 9.5pt; font-weight: 700; display: flex; gap: 1.5mm; align-items: center; }
.wappen-felder i { width: 4.6mm; height: 4.6mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; flex: none; margin-left: auto; background: #fff; }
table.rallye { width: 100%; border-collapse: collapse; flex: none; }
table.rallye td { border-top: 0.3mm solid var(--linie); padding: 2mm 1.5mm; vertical-align: middle; font-size: 10.3pt; }
table.rallye td.n { width: 6mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.rallye td.e { width: 8mm; font-size: 14pt; }
table.rallye td.o { width: 30mm; font-weight: 700; }
table.rallye td.a { width: 62mm; } table.rallye td.a span { display: block; border-bottom: 0.3mm solid var(--linie); height: 7mm; }
table.rallye td.ok { width: 9mm; } table.rallye td.ok i { display: block; width: 6mm; height: 6mm; border: 0.45mm solid var(--k); border-radius: 1.4mm; }
.schritte3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.schritte3 > div { border-radius: 4mm; padding: 3mm 3.5mm; color: #fff; display: grid; gap: 1mm; align-content: start; position: relative; }
.schritte3 .sn { font: 700 20pt/1 'Bricolage'; opacity: .8; } .schritte3 .e { font-size: 16pt; } .schritte3 b { font: 700 12.5pt 'Bricolage'; }
.schritte3 .bsp { font-size: 10pt; font-style: italic; background: rgba(255,255,255,.2); border-radius: 2mm; padding: 1mm 2mm; }
table.wer { width: 100%; border-collapse: collapse; flex: none; }
table.wer td { border-bottom: 0.3mm solid var(--linie); height: 9mm; padding: 0 1.5mm; font-size: 10.3pt; vertical-align: bottom; padding-bottom: 1mm; }
table.wer td.e { width: 8mm; font-size: 13pt; } table.wer td.t { width: 62mm; font-weight: 700; }
table.wer th { font: 700 8pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .06em; text-align: left; padding: 0 1.5mm .5mm; }
.netz { flex: 1 1 auto; min-height: 0; display: flex; justify-content: center; }
.netz svg { height: 100%; width: auto; max-width: 100%; }
.stationen { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.station { border: 0.5mm solid var(--km); border-radius: 4mm; padding: 2.4mm 3.2mm; display: grid; gap: 1.2mm; align-content: start; }
.station .st-kopf { display: flex; align-items: center; gap: 2.5mm; }
.station .bu { width: 8mm; height: 8mm; border-radius: 50%; background: var(--k); color: #fff; display: grid; place-items: center; font: 700 12pt 'Bricolage'; flex: none; }
.station .e { font-size: 15pt; } .station h3 { font-size: 12.5pt; color: var(--k); }
.station p { font-size: 9.4pt; line-height: 1.3; }
.station .ok { display: flex; gap: 3mm; font-size: 9.5pt; font-weight: 700; align-items: center; flex-wrap: wrap; } .station .ok > span { display: inline-flex; gap: 1.2mm; align-items: center; }
.station .ok i { width: 4.6mm; height: 4.6mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; display: inline-block; }
.station .ok .zahlkasten i { width: 14mm; height: 7mm; border-radius: 1.6mm; }
.zeichen2 { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: 1 1 auto; min-height: 40mm; }
.zeichen2 > div { border: 0.5mm dashed var(--km); border-radius: 4mm; position: relative; }
.zeichen2 .lab { position: absolute; top: 2mm; left: 3mm; right: 3mm; font-size: 9.5pt; color: var(--leise); display: flex; gap: 2mm; } .zeichen2 .lab b { color: var(--k); }
.ratkette { display: flex; align-items: stretch; gap: 1.5mm; flex: none; }
.ratkette > div { flex: 1; background: var(--kz); border-radius: 3mm; padding: 2.5mm 2mm; display: grid; justify-items: center; text-align: center; gap: 1mm; font-size: 9.5pt; font-weight: 700; position: relative; }
.ratkette .e { font-size: 16pt; } .ratkette .n { font: 700 9pt 'Bricolage'; color: var(--k); }
.ratkette > span { align-self: center; color: var(--k); font-weight: 700; }
.tipps { border: 0.7mm solid var(--k); border-radius: 5mm; overflow: hidden; flex: none; background: #fff; }
.tipps .tp-kopf { background: var(--k); color: #fff; padding: 2.4mm 5mm; font: 700 12.5pt 'Bricolage'; display: flex; gap: 2mm; align-items: center; }
.tipps .tp-teil { padding: 2.4mm 5mm; display: grid; gap: .5mm; border-top: 0.4mm dashed var(--km); }
.tipps .tp-teil:first-of-type { border-top: 0; }
.tipps .tp-h { font: 700 11pt 'Bricolage'; color: var(--k); display: flex; gap: 2mm; align-items: center; }
.tipps .tp-l { border-bottom: 0.35mm solid var(--linie); height: 9.5mm; }
.faltvorschau { display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: 1fr 1fr; border: 0.5mm solid var(--k); border-radius: 2mm; height: 30mm; width: 62mm; flex: none; overflow: hidden; }
.faltvorschau span { border: 0.25mm dashed var(--km); display: grid; place-items: center; font: 700 8pt 'Bricolage'; color: var(--k); }
.faltvorschau span.oben { transform: rotate(180deg); }
`;

// ---------------------------------------------------------------- Grafiken
function wappenSvg(gross) {
  const pfad = 'M20 10 H180 V95 C180 150 135 180 100 195 C65 180 20 150 20 95 Z';
  let s = `<svg viewBox="0 0 200 205"${gross ? ' width="100%" height="100%"' : ''}><defs><clipPath id="wp${gross ? 'g' : ''}"><path d="${pfad}"/></clipPath></defs><g clip-path="url(#wp${gross ? 'g' : ''})">`;
  const f = ['#eceafc', '#dcf2ec', '#fdf0d8', '#fbe3ea'];
  [[20, 10], [100, 10], [20, 95], [100, 95]].forEach(([x, y], i) => (s += `<rect x="${x}" y="${y}" width="80" height="${i < 2 ? 85 : 110}" fill="${f[i]}"/>`));
  s += `</g><path d="${pfad}" fill="none" stroke="#0e8a73" stroke-width="${gross ? 1 : 1.6}"/><line x1="100" y1="10" x2="100" y2="195" stroke="#0e8a73" stroke-width="${gross ? 0.6 : 0.8}"/><line x1="20" y1="95" x2="180" y2="95" stroke="#0e8a73" stroke-width="${gross ? 0.6 : 0.8}"/>`;
  [[60, 22], [140, 22], [60, 107], [140, 107]].forEach(([x, y], i) => (s += `<text x="${x}" y="${y}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${gross ? 6 : 7}" fill="#0e8a73">${i + 1} · ${WAPPEN[i][1]}</text>`));
  return s + '</svg>';
}

function stabSvg() {
  let s = `<svg viewBox="0 0 184 34" width="100%" height="100%"><rect x="30" y="10" width="124" height="3.2" rx="1.6" fill="#c9883a"/>`;
  for (let i = 0; i < 4; i++) { const x = 44 + i * 32; for (const d of [-4, 4]) s += `<path d="M${x + d} 30 L${x + d} 16" stroke="#1b2233" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x + d}" cy="14.6" r="1.6" fill="#f1c9a5" stroke="#1b2233" stroke-width="0.5"/>`; }
  s += `<path d="M168 4 L168 26 M164 22 L168 27 L172 22" fill="none" stroke="#0e8a73" stroke-width="1.4" stroke-linecap="round"/><text x="162" y="5" text-anchor="end" font-family="Bricolage" font-weight="700" font-size="4.6" fill="#0e8a73">gemeinsam nach unten</text>`;
  return s + '</svg>';
}

function netzSvg() {
  const c = 100;
  let s = `<svg viewBox="0 0 200 200">`;
  [[92, '#f3f5f8'], [64, '#eef1f6'], [36, '#dfe4ee']].forEach(([r, f]) => (s += `<circle cx="${c}" cy="${c}" r="${r}" fill="${f}" stroke="#9aa2b1" stroke-width="0.5"/>`));
  for (const a of [45, 135, 225, 315]) { const rad = (a * Math.PI) / 180; s += `<line x1="${c + 18 * Math.cos(rad)}" y1="${c + 18 * Math.sin(rad)}" x2="${c + 92 * Math.cos(rad)}" y2="${c + 92 * Math.sin(rad)}" stroke="#9aa2b1" stroke-width="0.5" stroke-dasharray="2 2"/>`; }
  const pos = [[c, 14], [186, c + 2], [c, 194], [14, c + 2]];
  NETZ.forEach(([, t], i) => (s += `<text x="${pos[i][0]}" y="${pos[i][1]}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="6.4" fill="#1f2b4d">${t}</text>`));
  [['ganz nah', 30], ['nah', 58], ['etwas weiter weg', 86]].forEach(([t, r]) => (s += `<text x="${c + 3}" y="${c - r + 5}" font-family="Atkinson" font-size="3.6" fill="#5b6474">${t}</text>`));
  s += `<circle cx="${c}" cy="${c}" r="16" fill="#fff" stroke="#e08a0b" stroke-width="1.2"/><text x="${c}" y="${c + 2.4}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="7" fill="#e08a0b">ICH</text>`;
  return s + '</svg>';
}

// ---------------------------------------------------------------- Schülerheft
function heft() {
  zuruecksetzen(); NEU = {};
  const s = [];
  s.push(deckel('Ankommen, sich kennenlernen und zusammen eine Klasse werden', [['u-lea', 78], ['u-tom', 82], ['u-lio', 60], ['u-amira', 80], ['u-chloe', 80], ['u-ben', 82]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Neue Klasse, neue Gesichter, neue Namen. Am Anfang kennt man kaum jemanden, und das ist ganz normal. In diesem Kapitel lernst du die anderen kennen: mit Bewegung, mit einem Spiel ganz ohne Worte, mit erfundenen Geschichten und mit deinem eigenen Tischschild.', [
    ['1.1', 'Namen in Bewegung', meta(['uhr', '18 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['1.2', 'Das stumme Zahlenspiel', meta(['uhr', '18 Min'], ['gruppe', 'Gruppe'])],
    ['1.3', 'Wahr oder erfunden?', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['1.4', 'Wessen Schild ist das? Und ankommen mit allen Sinnen', meta(['uhr', '35 Min'], ['stift', 'zeichnen'], ['allein', 'allein'])],
  ], 'Wer sind die anderen, und wer bin ich hier?', 'k1-kopf'));

  s.push(seite(1, `${merk('kennen')}
    ${ueb('1.1', 'Namen in Bewegung', meta(['uhr', '18 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <div class="experiment"><span><b>Das Kennen-Experiment.</b> Was weißt du schon über die anderen? Schreib ihre Namen auf, auch den deiner Lehrerin oder deines Lehrers. Daneben eine Sache, die du über die Person weißt. Weißt du nichts? Dann bleibt das Feld leer. Am Ende des Kapitels füllst du die letzte Spalte aus.</span>
      <table class="kennen"><thead><tr><th></th><th>Name</th><th>Das weiß ich jetzt</th><th>Das weiß ich nach dem Kapitel</th></tr></thead><tbody>${[1, 2, 3, 4, 5].map((n) => `<tr><td class="n">${n}</td><td></td><td></td><td></td></tr>`).join('')}</tbody></table></div>
    <div class="zwei">
      ${aktion('raum', 'Name und Bewegung', ['Ihr steht im Kreis. Eure Lehrerin oder euer Lehrer spielt mit.', 'Die erste Person sagt ihren Namen und macht eine Bewegung dazu, zum Beispiel winken, springen oder eine Verbeugung.', 'Alle wiederholen Name und Bewegung zusammen. Dann ist die nächste Person dran.', 'Zum Schluss: alle Namen mit Bewegung hintereinander.'], 1)}
      ${aktion('ball', 'Die Ball-Runde', ['Wer den Ball hat, sagt einen Namen und wirft der Person den Ball zu. Jeder kommt einmal dran.', 'Runde 2: dieselbe Reihenfolge, so schnell wie möglich. Die Zeit wird gestoppt.', 'Runde 3: Nach dem ersten Ball kommt ein zweiter dazu. Schlagt ihr euren Rekord?'], 2)}
    </div>
    <div class="rekorde"><b>Unser Rekord:</b>${feld('Runde 2', 'Sek.', 16)}${feld('Runde 3', 'Sek.', 16)}</div>
    ${regel('Wer nicht weiß, wie jemand heißt, fragt einfach: „Wie heißt du noch mal?“ Das ist am Anfang völlig normal.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('k1-name', 40), 'Ich bin Mia! Und dazu mache ich einen Hampelmann.', 22)}
      ${sprecher(peep('k1-winken', 38), 'Mia, Sami, Lea … und wer kommt jetzt?', 20)}
    </div>
  `));

  s.push(seite(1, `${merk('zahlen')}
    ${ueb('1.2', 'Das stumme Zahlenspiel', meta(['uhr', '18 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Ihr spielt zusammen, nicht gegeneinander. Aber: <b>Niemand darf sprechen</b>, und niemand zeigt seine Karten. Schafft ihr es trotzdem, alle Zahlen der Reihe nach hinzulegen? ${mat(M.zahlen)}</p>
    <div class="zwei" style="grid-template-columns:1fr 50mm;align-items:center">
      ${aktion('karten', 'So geht das Spiel', ['Mischt die Zahlenkarten. In Stufe 1 bekommt jede Person eine Karte. Schaut nur auf eure eigene.', 'Legt alle Karten in die Mitte, von der kleinsten zur größten. Wer glaubt, dass er jetzt dran ist, legt seine Karte hin. Es gibt keine Reihenfolge am Tisch.', 'Hatte jemand noch eine kleinere Zahl? Dann verliert ihr ein Leben. Ihr habt drei Leben.', 'Geschafft? Dann geht es eine Stufe höher: In Stufe 2 bekommt jeder zwei Karten, in Stufe 3 drei.'])}
      <div style="display:grid;gap:2mm;justify-items:center"><div class="zk-mini"><span>7</span><span>23</span><span class="zu">?</span></div><span class="klein" style="text-align:center">Wer hat die 24? Oder die 51?</span></div>
    </div>
    ${vorhersage('Welche Stufe schafft ihr?', ['Stufe 1', 'Stufe 2', 'Stufe 3', 'höher'])}
    <table class="stufen"><thead><tr><th></th>${[1, 2, 3, 4, 5].map((n) => `<th>Stufe ${n}<small>${n === 1 ? '1 Karte' : n + ' Karten'} pro Person</small></th>`).join('')}<th>Leben</th></tr></thead>
      <tbody>${['Versuch 1', 'Versuch 2'].map((v) => `<tr><td class="r">${v}</td>${'<td><i></i></td>'.repeat(5)}<td class="leben">❤️❤️❤️</td></tr>`).join('')}</tbody></table>
    <p class="klein">Kreuz jede Stufe an, die ihr geschafft habt. Streich ein Herz durch, wenn eine Karte falsch liegt. Ohne Herzen ist der Versuch vorbei.</p>
    ${teil('!', 'Was hat euch ohne Worte geholfen? Kreuz an.')}
    ${tickliste(ZAHL_HILFE, 3)}
    ${teil('?', 'Und im echten Leben: Woran merkst du ohne Worte, wie es jemandem geht?')}
    ${tickliste(OHNE_WORTE, 3)}
    ${wissen('Ohne Worte versteht man sich, wenn man sich anschaut und Zeit lässt. Mit jedem Versuch lernt ihr, wie die anderen ticken: Wer ist schnell, wer wartet lange? Genau das passiert in einer neuen Gruppe.')}
  `));

  s.push(seite(1, `${merk('wahr')}
    ${ueb('1.3', 'Wahr oder erfunden?', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Schreib drei Sätze über dich. <b>Zwei sind wahr, einer ist erfunden.</b> Die anderen raten, welcher erfunden ist.</p>
    ${aktion('gruppe', 'So geht das Spiel', ['Schreib drei kurze Sätze. Mach den erfundenen Satz so echt wie möglich.', 'Lies deine Sätze vor. Die anderen dürfen dir drei Fragen stellen.', 'Auf „Los!“ zeigen alle gleichzeitig mit 1, 2 oder 3 Fingern, welcher Satz erfunden ist.', 'Wer richtig rät, bekommt einen Punkt. Hast du alle getäuscht? Dann bekommst du zwei Punkte.'])}
    ${ideen('Ideen:', WAHR_IDEEN)}
    <div class="saetze3">${[1, 2, 3].map((n) => `<div class="s3"><span>${n}</span><span class="l"></span></div>`).join('')}
      <span class="geheim">Erfunden ist Satz Nummer <i></i> Knick die Ecke um, damit es niemand sieht.</span></div>
    ${regel('Nur Sätze über dich selbst. Nichts, was dir später peinlich wäre.')}
    <table class="punkte"><thead><tr><th>Name</th><th>Punkte (Striche)</th></tr></thead><tbody>${'<tr><td></td><td></td></tr>'.repeat(5)}</tbody></table>
    <div class="satz"><b style="color:var(--k)">Das hat mich überrascht:</b><span class="l"></span></div>
    ${wissen('Man sieht einem Menschen nicht an, was er schon erlebt hat und was er kann. Darum braucht Kennenlernen Fragen und ein bisschen Zeit.')}
  `));

  s.push(seite(1, `${merk('schild')}
    ${ueb('1.4', 'Wessen Schild ist das?', meta(['uhr', '22 Min'], ['stift', 'zeichnen'], ['gruppe', 'Gruppe']))}
    <p class="lead">Dein Tischschild zeigt etwas von dir. Aber zuerst ohne Namen: Erraten die anderen, wem es gehört? ${mat(M.schild)}</p>
    ${aktion('stift', 'So geht es', ['Zeichne in die drei Felder der Vorlage drei kleine Bilder: Was magst du? Was kannst du? Was ist dir wichtig? <b>Noch keinen Namen!</b>', 'Deine Lehrerin oder dein Lehrer sammelt die Schilder ein und legt sie gemischt in die Mitte.', 'Ratet: Wessen Schild ist das? Die Person verrät es erst, wenn alle getippt haben.', 'Jetzt schreibt jeder seinen Namen groß auf sein Schild. Falten, aufstellen, fertig.'])}
    <div class="schild"><div class="falz">hinten · hier falten</div><div class="vorn"><span class="nm">Name kommt zum Schluss</span><span class="bild">Bild 1: Das mag ich.</span><span class="bild">Bild 2: Das kann ich.</span><span class="bild">Bild 3: Das ist mir wichtig.</span></div><div class="falz" style="border-bottom:0;border-top:0.4mm dashed var(--km)">unten · hier falten</div></div>
    ${ideen('Ideen für deine Bilder:', SCHILD_IDEEN)}
    <div class="ankreuzen">${feld('Ich habe richtig geraten:', '', 12)}${feld('Mein Schild haben erraten:', '', 12)}</div>
    ${regel('Du entscheidest, was du zeigst. Drei kleine Bilder reichen. Niemand muss etwas erklären.')}
    <div class="zwei" style="grid-template-columns:1fr 60mm;align-items:end;flex:1">
      <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('auge')} In den nächsten Wochen</p><p>Das Schild steht auf deinem Tisch. Jeder darf dich nach einem deiner Bilder fragen. So kommt ihr leicht ins Gespräch.</p></div>
      ${sprecher(peep('u-tom', 46), 'Ein Ball, eine Katze und eine Pizza. Das ist Tom!', 20)}
    </div>
  `));

  s.push(seite(1, `${merk('sinne')}
    ${ueb('1.4', 'Ankommen mit allen Sinnen: 5 – 4 – 3 – 2 – 1', meta(['uhr', '8 Min'], ['allein', 'allein']))}
    <p class="lead">Neue Räume, neue Leute: Da ist man oft aufgeregt. Diese Übung hilft dir, ganz im Raum anzukommen. Deine Lehrerin oder dein Lehrer leitet sie an. Du machst alles still, nur für dich.</p>
    <div class="sinne">${SINNE.map(([e, n, t]) => `<div><span class="e">${e}</span><b>${n}</b><span>${t}</span></div>`).join('')}</div>
    ${wissen('Die Übung kannst du überall machen, ohne dass es jemand merkt: im Bus, vor einer Prüfung, wenn du nervös bist. Sie holt deine Gedanken zurück ins Hier und Jetzt.')}
    ${ankreuzen('Nach der Übung fühle ich mich:', ['ruhiger', 'gleich', 'unruhiger'])}
    ${teil('!', `Das Kennen-Experiment: Geh zurück zu Seite ${S('kennen')}. Schreib in die letzte Spalte zu jedem Namen etwas Neues.`)}
    <div class="vorher-nachher"><div style="background:#f3f5f8;color:var(--leise)">So viele Dinge wusste ich am Anfang:<i></i></div><div style="background:var(--kz);color:var(--k)">So viele weiß ich jetzt:<i></i></div></div>
    <div class="teil"><b>?</b> Wobei hast du am meisten über die anderen erfahren? Kreuz an.</div>
    ${tickliste(KENNEN_HILFE, 3)}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k1-ruhig', 36)}</div>
    ${check(['Ich kenne die Namen in meiner Gruppe.', 'Ich weiß über jede Person etwas.', 'Ich kenne eine Übung, die mich ruhiger macht.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Eine Klasse ist wie ein Team: Damit sich alle wohlfühlen, braucht es Abmachungen. Die besten Regeln sind die, die ihr selbst macht. In diesem Kapitel erfindet ihr zuerst die schlimmste Klasse der Welt, macht daraus euren Klassenvertrag, testet ihn an einer verhexten Aufgabe und gestaltet euer Klassen-Wappen.', [
    ['2.1', 'Die schlimmste Klasse der Welt', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['2.2', 'Unser Klassenvertrag', meta(['uhr', '22 Min'], ['gruppe', 'Gruppe'])],
    ['2.3', 'Der Helium-Stab', meta(['uhr', '23 Min'], ['gruppe', 'Team'], ['raum', 'Raum'])],
    ['2.4', 'Unser Klassen-Wappen', meta(['uhr', '26 Min'], ['gruppe', 'Gruppe'], ['stift', 'zeichnen'])],
  ], 'Wie wollen wir miteinander umgehen?', 'k2-kopf'));

  s.push(seite(2, `${merk('albtraum')}
    ${ueb('2.1', 'Die schlimmste Klasse der Welt', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Zuerst einmal alles verkehrt herum: Wie sieht die <b>schlimmste</b> Klasse der Welt aus? Danach dreht ihr alles um.</p>
    <div class="zwei" style="grid-template-columns:1fr 62mm;align-items:center">
      ${aktion('gruppe', `So geht es ${mat(M.plakat)}`, ['Ihr habt zusammen ein großes Plakat. 6 Minuten: Schreibt oder zeichnet alles, was eine Klasse richtig schlimm macht. Übertreiben ist erlaubt!', 'Lest alles vor. Kreist die drei schlimmsten Dinge ein.', 'Spielt eine Szene: 20 Sekunden schlimmste Klasse der Welt. Dann dieselbe Szene noch einmal als gute Klasse.', 'Jetzt dreht ihr um: Aus jedem eingekreisten Ding wird eine Regel. Jede Regel kommt auf einen Papierstreifen.'])}
      ${sprecher(peep('k2-lachen', 42), 'Alle rufen gleichzeitig rein!', 22)}
    </div>
    ${regel('Keine Namen! Ihr beschreibt Verhalten, nicht Personen aus der Klasse.')}
    ${teil('!', 'So dreht ihr um. Schreib zwei eigene Beispiele dazu.')}
    <div class="albtraum">
      <span class="kopf-a">😱 Schlimmste Klasse</span><span></span><span class="kopf-t">😊 Gute Klasse</span>
      <span class="z bsp">Alle reden durcheinander.</span><span class="pf">➜</span><span class="z bsp">Wir lassen andere ausreden.</span>
      <span class="z bsp">Wer einen Fehler macht, wird ausgelacht.</span><span class="pf">➜</span><span class="z bsp">Fehler sind erlaubt, niemand lacht.</span>
      <span class="z"></span><span class="pf">➜</span><span class="z"></span>
      <span class="z"></span><span class="pf">➜</span><span class="z"></span>
    </div>
    ${wissen('Wenn man ein Problem einmal umdreht, fallen einem oft schneller Ideen ein. Fachleute nennen das die <b>Kopfstand-Methode</b>.')}
    ${fall('Eure neue Regel heißt: „Wir sagen immer die Wahrheit.“ Eine Mitschülerin hat eine neue Frisur und fragt dich vor allen: „Wie findest du sie?“ Du findest sie nicht schön.', 'Gilt die Regel jetzt auch?', ['ja', 'nein', 'ja, aber anders'])}
  `));

  s.push(seite(2, `${merk('vertrag')}
    ${ueb('2.2', 'Unser Klassenvertrag', meta(['uhr', '22 Min'], ['gruppe', 'Gruppe']))}
    ${teil(1, 'Welche Regeln findest du am wichtigsten? Mach bei drei ein Kreuz ins Kästchen.')}
    <div class="regelwahl">${REGEL_IDEEN.map(([e, t]) => `<div><span class="e">${e}</span><span>${esc(t)}</span><i></i><i class="v"></i></div>`).join('')}</div>
    <p class="klein">Später malst du den Kreis ○ grün aus, wenn die Regel in euren Klassenvertrag kommt.</p>
    ${teil(2, `Abstimmen mit Faust bis Fünf ${mat(M.faust)}`)}
    <p>Eure Lehrerin oder euer Lehrer liest jede Regel vor: eure Papierstreifen und die Regeln mit den meisten Kreuzen. Alle zeigen gleichzeitig mit der Hand, wie gut sie die Regel finden.</p>
    <div class="faust">${FAUST.map(([e, n, t], i) => `<div style="background:${['#fbe3ea', '#fdecd2', '#fdf0d8', '#eef7e9', '#dcf2ec', '#c9ecdf'][i]}"><span class="e">${e}</span><b>${n}</b><span>${t}</span></div>`).join('')}</div>
    ${wissen('Eine Regel kommt in den Vertrag, wenn niemand eine 0 oder 1 zeigt. Wer 0 zeigt, macht einen besseren Vorschlag. So entscheidet ihr gemeinsam, und nicht nur die Lautesten.')}
    ${aktion('stift', `Unterschreiben ${mat(M.vertrag)}`, 'Höchstens sechs Regeln kommen auf das Plakat. Jeder unterschreibt mit seinem Namen oder seinem Handabdruck, auch eure Lehrerin oder euer Lehrer. Der Vertrag hängt das ganze Jahr im Raum.', 3)}
  `));

  s.push(seite(2, `${merk('stab')}
    ${ueb('2.3', 'Der Helium-Stab', meta(['uhr', '23 Min'], ['gruppe', 'Team'], ['raum', 'Raum']))}
    <p class="lead">Eine Aufgabe, die ganz leicht klingt: Legt einen langen Stab <b>gemeinsam auf den Boden</b>. Aber der Stab ist verhext.</p>
    <div style="height:26mm;flex:none">${stabSvg()}</div>
    ${aktion('gruppe', 'So geht es', ['Ihr steht in zwei Reihen, Gesicht zu Gesicht. Seid ihr nur drei? Dann spielt eure Lehrerin oder euer Lehrer mit.', 'Jeder streckt <b>beide</b> Zeigefinger aus. Der Stab liegt auf allen Fingern.', 'Regel: Alle Finger müssen immer den Stab berühren. Niemand darf den Stab festhalten.', 'Legt den Stab gemeinsam auf den Boden. Verliert ein Finger den Kontakt, beginnt ihr wieder oben.'])}
    ${vorhersage('Was passiert mit dem Stab?', ['er geht leicht nach unten', 'er geht nach oben', 'nichts'])}
    <div class="versuche">${[1, 2, 3].map((n) => `<div><b>Versuch ${n}</b><div class="wahl"><span><i></i> geschafft</span><span><i></i> noch nicht</span></div>${feld('Zeit:', 'Sek.', 14)}<span class="klein">${n > 1 ? 'Vorher kurz beraten: Was machen wir anders?' : 'Einfach loslegen.'}</span></div>`).join('')}</div>
    ${teil('!', 'Was hat euch geholfen? Kreuz an.')}
    ${tickliste(STAB_TIPPS, 3)}
    <div class="satz"><b style="color:var(--k)">Diese Regel aus unserem Vertrag hätte beim Stab geholfen:</b><span class="l"></span></div>
    ${wissen('Weil jeder Angst hat, den Kontakt zu verlieren, drücken alle ein bisschen nach oben, und der Stab steigt. Erst wenn ihr euch absprecht und einer den Takt angibt, klappt es. Genauso ist es mit Regeln in einer Klasse: Sie helfen nur, wenn alle mitmachen.')}
  `));

  s.push(seite(2, `${merk('wappen')}
    ${ueb('2.4', 'Unser Klassen-Wappen', meta(['uhr', '18 Min'], ['gruppe', 'Gruppe'], ['stift', 'zeichnen']))}
    ${aktion('gruppe', `So geht es ${mat(M.wappen)}`, ['Euer Wappen hat vier Felder. Jeder übernimmt ein Feld. Seid ihr drei, macht ihr das Motto zusammen. Seid ihr fünf, machen zwei Personen das Motto.', 'Sammelt zuerst zusammen Ideen. Dann zeichnet jeder sein Feld: Bilder sind besser als viele Wörter.', 'Zum Schluss sucht ihr ein Motto, mit dem alle einverstanden sind. Fertig ist euer Wappen!'])}
    <div class="wappen">${wappenSvg()}</div>
    <div class="wappen-felder">${WAPPEN.map(([e, t], i) => `<span><span class="e">${e}</span>${i + 1} · ${t}<i></i></span>`).join('')}</div>
    <p class="klein">Kreuz an, welches Feld du machst.</p>
    ${aktion('gruppe', 'Zum Schluss: der Motto-Test', 'Passt das Motto wirklich zu euch? Zeigt alle gleichzeitig 0 bis 5 Finger. Zeigt jemand weniger als 3, fragt nach: Was müsste anders sein? Ändert ein Wort und stimmt noch einmal ab.')}
    ${check(['Ich kenne die Regeln unserer Klasse.', 'Ich habe bei einer Team-Aufgabe mitgemacht.', 'Ich weiß, wozu Regeln gut sind.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'In einer neuen Schule weiß man oft nicht, wo was ist und wen man fragen kann. Das ist am Anfang ganz normal. In diesem Kapitel erkundet ihr eure Schule bei einer Rallye, findet heraus, wer bei welchem Problem hilft, übt, wie man um Hilfe bittet, und du zeichnest dein eigenes Netz aus Menschen, die für dich da sind.', [
    ['3.1', 'Die Schul-Rallye', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'], ['raum', 'Schulhaus'])],
    ['3.2', 'Wer hilft mir bei …?', meta(['uhr', '12 Min'], ['paar', 'zu zweit'])],
    ['3.3', 'Hilfe holen in drei Schritten', meta(['uhr', '27 Min'], ['gruppe', 'zu dritt'])],
    ['3.4', 'Mein Netz', meta(['uhr', '13 Min'], ['allein', 'allein'], ['stift', 'zeichnen'])],
  ], 'Wo finde ich was, und wer hilft mir?', 'k3-kopf'));

  s.push(seite(3, `${merk('rallye')}
    ${ueb('3.1', 'Die Schul-Rallye', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'], ['raum', 'Schulhaus']))}
    ${regel('Rallye-Regeln: Ihr geht zu zweit oder zu dritt und bleibt immer zusammen. Ihr geht, ihr rennt nicht. In Klassen, in denen Unterricht ist, klopft ihr nicht. Nach 25 Minuten seid ihr zurück.')}
    <table class="rallye">${RALLYE.map(([e, o, a], i) => `<tr><td class="n">${i + 1}</td><td class="e">${e}</td><td class="o">${o}</td><td>${a}</td><td class="a"><span></span></td><td class="ok"><i></i></td></tr>`).join('')}</table>
    <div class="ankreuzen">${feld('Wir sind zurück um', 'Uhr.', 16)}${feld('Geschafft:', 'von 10', 12)}</div>
    ${zeichnen('<b>Unsere Schatzkarte.</b> Zeichnet unterwegs einen kleinen Plan: euren Klassenraum, die Kantine, den Ruhe-Ort und alles, was ihr gefunden habt.')}
    ${wissen('Den Ruhe-Ort aus Aufgabe 8 kannst du dir merken: Wenn dir in der Schule einmal alles zu viel wird, weißt du jetzt, wo du kurz durchatmen kannst. Sag vorher Bescheid, wo du hingehst.')}
  `));

  s.push(seite(3, `${merk('wer')}
    ${ueb('3.2', 'Wer hilft mir bei …?', meta(['uhr', '12 Min'], ['paar', 'zu zweit']))}
    ${teil(1, 'Verbinde jedes Problem mit der Person oder dem Ort, der dir helfen kann. Manchmal passen mehrere.')}
    <div class="verbinden">
      <div class="vb-spalte stopp"><span class="vb-kopf">😟 Das Problem</span>${PROBLEME.map((t) => `<span class="vb">${esc(t)}<i></i></span>`).join('')}</div>
      <div></div>
      <div class="vb-spalte weiter"><span class="vb-kopf">🙋 Wer hilft?</span>${HELFER.map(([e, t]) => `<span class="vb"><i></i><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    </div>
    ${wissen('Der <b>SePAS</b> ist für dich da, wenn es dir nicht gut geht: bei Streit, bei Sorgen, wenn es zu Hause schwierig ist. Was du dort erzählst, wird nicht weitererzählt. Nur wenn jemand in Gefahr ist, holt der SePAS Hilfe dazu. Du kannst einfach vorbeigehen oder einen Termin ausmachen.')}
    ${teil(2, 'Wer ist das an unserer Schule? Eure Lehrerin oder euer Lehrer zeigt Namen und Fotos. Schreib die Namen dazu.')}
    <table class="wer"><tbody>${HELFER.slice(0, 4).map(([e, t]) => `<tr><td class="e">${e}</td><td class="t">${esc(t)}</td><td></td></tr>`).join('')}</tbody></table>
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k3-frage', 40), 'Und wo ist das Büro vom SePAS? Ich war da noch nie.', 20)}</div>
  `));

  s.push(seite(3, `${merk('hilfe')}
    ${ueb('3.3', 'Hilfe holen in drei Schritten', meta(['uhr', '27 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Um Hilfe zu bitten ist nicht schwach, sondern schlau. Mit diesen drei Schritten klappt es fast immer.</p>
    <div class="schritte3">${HILFE_SCHRITTE.map(([e, t, b], i) => `<div style="background:${['#2f7fbf', '#e08a0b', '#0e8a73'][i]}"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span class="bsp">${esc(b)}</span></div>`).join('')}</div>
    ${aktion('karten', `Zu dritt mit den Situationskarten ${mat(M.hilfe, M.beobachter)}`, ['Eine Person zieht eine Karte und holt sich Hilfe, mit allen drei Schritten.', 'Die zweite Person spielt die Person, die helfen kann: eine Lehrerin, ein Erzieher, die Sekretärin.', 'Die dritte Person beobachtet mit der Beobachterkarte: Welche Schritte hat sie gehört? Dann sagt sie, was gut war.', 'Dann tauscht ihr die Rollen. Jeder holt sich mindestens zweimal Hilfe.'])}
    <p class="klein">Variante: Spielt eine Karte Rücken an Rücken, als würdet ihr telefonieren. Zu zweit fällt die Beobachterin weg.</p>
    <div class="teil"><b>!</b> Wie schwer fällt es dir, Hilfe zu holen? Kreis eine Zahl ein.</div>
    <div class="zwei">
      <div class="box"><b style="color:var(--k)">Vorher</b><div class="kreis-chips">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div><span class="klein">1 = ganz leicht · 5 = sehr schwer</span></div>
      <div class="box"><b style="color:var(--k)">Nach dem Üben</b><div class="kreis-chips">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div><span class="klein">1 = ganz leicht · 5 = sehr schwer</span></div>
    </div>
    ${ankreuzen('Diesen Schritt vergesse ich am ehesten:', ['ansprechen', 'sagen, was los ist', 'danke sagen'])}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('k3-mut', 40), 'Entschuldigung, haben Sie kurz Zeit? Ich finde meinen Raum nicht.', 20)}
      ${sprecher(peep('k3-hilfe', 44), 'Klar! Das ist im zweiten Stock. Ich zeig es dir.', 22)}
    </div>
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Mein Netz', meta(['uhr', '13 Min'], ['allein', 'allein'], ['stift', 'zeichnen']))}
    <p class="lead">Wer ist für dich da? Trag Menschen in dein Netz ein: in die Mitte die, die dir ganz nah sind, weiter außen die anderen. Ein Anfangsbuchstabe oder ein kleines Zeichen reicht.</p>
    <div class="netz">${netzSvg()}</div>
    ${regel('Dein Netz ist nur für dich. Niemand muss es sehen, und niemand fragt, wer wo steht.')}
    <div class="ankreuzen umbruch"><b>An meiner neuen Schule habe ich schon:</b><span><i></i> eine Person</span><span><i></i> zwei bis drei</span><span><i></i> mehr</span><span><i></i> noch niemanden, aber bald</span></div>
    ${check(['Ich finde mich in meiner Schule zurecht.', 'Ich weiß, wer mir bei welchem Problem hilft.', 'Ich traue mich, um Hilfe zu bitten.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Eine gute Klasse ist mehr als ein paar Leute in einem Raum. Wenn alle zusammenarbeiten, schafft ihr Dinge, die keiner allein schafft. In diesem Kapitel löst ihr Aufgaben an vier Stationen, testet, wie lange ihr ganz still sein könnt, haltet euren ersten Klassenrat und schreibt ein kleines Heft für alle, die nach euch neu sind.', [
    ['4.1', 'Vier Team-Stationen', meta(['uhr', '37 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['4.2', 'Die Stille-Challenge', meta(['uhr', '10 Min'], ['gruppe', 'Gruppe'])],
    ['4.3', 'Unser erster Klassenrat', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['4.4', 'Willkommen bei uns: Tipps für Neue', meta(['uhr', '20 Min'], ['stift', 'schreiben'], ['gruppe', 'Gruppe'])],
  ], 'Was schaffen wir nur zusammen?', 'k4-kopf'));

  s.push(seite(4, `${merk('stationen')}
    ${ueb('4.1', 'Vier Team-Stationen', meta(['uhr', '37 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Ihr geht zusammen von Station zu Station. An jeder Station habt ihr <b>6 Minuten</b>. Tragt euren Rekord ein. ${mat(M.stationen, M.figuren)}</p>
    <div class="stationen">${STATIONEN.map((x) => `<div class="station"><div class="st-kopf"><span class="bu">${x.b}</span><span class="e">${x.e}</span><h3>${x.t}</h3></div><p>${x.r}</p><div class="ok"><span><i></i> geschafft</span><span><i></i> fast</span><span><i></i> noch nicht</span>${x.b === 'A' ? '' : feld(x.rek, '', 14)}</div></div>`).join('')}</div>
    ${vorhersage('Station A: Wann zeichnet ihr besser?', ['ohne Fragen', 'mit Fragen', 'gleich gut'])}
    <div class="zeichen2"><div><span class="lab"><b>Runde 1</b> ohne Fragen</span></div><div><span class="lab"><b>Runde 2</b> mit Fragen</span></div></div>
    ${teil('!', 'Was hat euch an den Stationen geholfen? Kreuz an.')}
    ${tickliste(KOOP_TIPPS, 3)}
    ${wissen('Bei Station A merken die meisten: Mit Nachfragen wird die Zeichnung viel besser. Das gilt auch, wenn du neu bist: Nachfragen ist kein Fehler, sondern der schnellste Weg, etwas richtig zu machen.')}
  `));

  s.push(seite(4, `
    ${ueb('4.2', 'Die Stille-Challenge', meta(['uhr', '10 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Wie lange schafft es eure Gruppe, <b>völlig still</b> zu sein? Kein Flüstern, kein Kichern, kein Stuhlrücken. Eure Lehrerin oder euer Lehrer stoppt die Zeit und macht mit.</p>
    ${vorhersage('Wie lange schaffen wir es?', ['30 Sekunden', '1 Minute', '2 Minuten'])}
    <div class="versuche">${[1, 2, 3].map((n) => `<div><b>Versuch ${n}</b>${feld('geschafft:', 'Sekunden', 16)}</div>`).join('')}</div>
    ${teil('!', 'Was hast du in der Stille gehört? Kreuz an.')}
    ${tickliste(STILLE_GERAEUSCHE, 4)}
    ${ankreuzen('Nach der Stille bin ich:', ['ruhiger', 'gleich', 'zappeliger'])}
    ${teil('?', 'Wann könnte uns eine Minute Stille helfen? Kreuz an, was ihr ausprobieren wollt.')}
    ${tickliste(STILLE_WANN, 2)}
    ${wissen('In der Stille hörst du Dinge, die sonst untergehen. Viele merken danach, dass sie ruhiger sind. Stille ist etwas, das eine Gruppe nur zusammen schafft: Ein einziges Kichern, und es ist vorbei.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k4-still', 54)}</div>
  `));

  s.push(seite(4, `${merk('rat')}
    ${ueb('4.3', 'Unser erster Klassenrat', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Im Klassenrat besprecht ihr einmal pro Woche, was euch in der Klasse wichtig ist: Ideen, Wünsche, Probleme. Ihr findet selbst Lösungen und stimmt ab.</p>
    <div class="ratkette">${RAT_SCHRITTE.map(([e, t], i) => `<div><span class="n">${i + 1}</span><span class="e">${e}</span>${t}</div>${i < RAT_SCHRITTE.length - 1 ? '<span>➜</span>' : ''}`).join('')}</div>
    ${teil(1, `Die Rollen: Wer macht heute was? Kreuz deine Rolle an. ${mat(M.rat)}`)}
    <div class="rollen" style="grid-template-columns:repeat(4,1fr)">${RAT_ROLLEN.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span><i></i></div>`).join('')}</div>
    <p class="klein">Seid ihr nur drei? Dann übernimmt eure Lehrerin oder euer Lehrer den Vorsitz. Die Rollen wechseln jede Woche.</p>
    ${regel('Gesprächsregeln im Klassenrat: Wer spricht, hat den Redestein. Wir reden über Sachen, nicht gegen Personen. Jeder darf ausreden.')}
    ${teil(2, 'Unser Thema heute und unser Beschluss')}
    <div class="satz"><span>Thema:</span><span class="l"></span></div>
    <div class="satz"><span>Beschluss:</span><span class="l"></span></div>
    <div class="satz"><span>Wer macht was bis wann?</span><span class="l"></span></div>
    ${teil(3, 'Der Klassenrat-Briefkasten: Ein Thema für das nächste Mal, wenn du willst.')}
    <div class="satz"><span class="e">📮</span><span class="l"></span></div>
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k4-rat', 40), 'Wir haben zwei Vorschläge. Wer ist für den ersten?', 20)}</div>
  `));

  s.push(seite(4, `${merk('willkommen')}
    ${ueb('4.4', 'Willkommen bei uns: Tipps für Neue', meta(['uhr', '20 Min'], ['stift', 'schreiben'], ['gruppe', 'Gruppe']))}
    <p class="lead">Irgendwann kommt jemand Neues in eure Klasse. Ihr wisst jetzt, wie es ist, neu zu sein. Ihr seid die Experten! Schreibt zusammen ein kleines Faltheft. ${mat(M.falt)}</p>
    <div class="zwei" style="grid-template-columns:1fr 62mm;align-items:center">
      ${aktion('stift', 'So geht es', ['Sammle zuerst allein: Was war für dich am Anfang schwer? Was hat geholfen?', 'Jeder übernimmt eine oder zwei Seiten im Faltheft. Ein Satz oder ein Bild reicht.', 'Faltet das Heft. Eure Lehrerin oder euer Lehrer gibt es der nächsten neuen Person.'])}
      <div style="display:grid;gap:1.5mm;justify-items:center"><div class="faltvorschau">${['4', '3', '2', '1'].map((t) => `<span class="oben">${t}</span>`).join('')}${['5', '6', 'Von', 'Titel'].map((t) => `<span>${t}</span>`).join('')}</div><span class="klein">ein Blatt, acht kleine Seiten</span></div>
    </div>
    ${tickliste(FALT_SEITEN.map(([e, t]) => [e, t]), 3)}
    <p class="klein">Kreuz an, welche Seiten du übernimmst.</p>
    <div class="tipps"><div class="tp-kopf">💡 Meine Ideen für das Faltheft</div>
      <div class="tp-teil"><span class="tp-h">😅 Am Anfang war für mich schwer:</span><div class="tp-l"></div></div>
      <div class="tp-teil"><span class="tp-h">🤝 Das hat mir geholfen:</span><div class="tp-l"></div></div>
      <div class="tp-teil"><span class="tp-h">⭐ Mein bester Tipp für Neue:</span><div class="tp-l"></div><div class="tp-l"></div></div></div>
    <div style="flex:1"></div>
    ${check(['Ich habe im Team gut mitgearbeitet.', 'Ich weiß, wie ein Klassenrat funktioniert.', 'Ich könnte einer neuen Person helfen.'])}
  `));
  s.push(zwickSeite('00', seite, merk('zwick'), M.zwick));
  return s.join('\n');
}


// ---------------------------------------------------------------- Material: jede Vorlage auf einer eigenen Seite
const MAT_CSS = `
.zraster { display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(5, 1fr); flex: 1; border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.zkarte { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 4mm; display: flex; }
.zkarte > div { flex: 1; border-radius: 3mm; border: 0.7mm solid var(--k); background: linear-gradient(160deg, var(--kz), #fff 70%); display: grid; place-items: center; position: relative; }
.zkarte b { font: 700 36pt/1 'Bricolage'; color: var(--k); }
.zkarte span { position: absolute; font: 700 9pt 'Bricolage'; color: var(--k); } .zkarte .o { top: 1.5mm; left: 2.2mm; } .zkarte .u { bottom: 1.5mm; right: 2.2mm; transform: rotate(180deg); }
.schildvorlage { flex: 1; display: grid; grid-template-rows: 1fr 1fr 30mm; }
.schildvorlage > div { border: 0.4mm dashed #8f9a94; display: grid; place-items: center; text-align: center; position: relative; }
.schildvorlage > div + div { border-top: 0; }
.schildvorlage .vorn { grid-template-rows: auto 1fr; padding: 10mm 8mm 8mm; gap: 6mm; align-content: stretch; }
.schildvorlage .vorn .nm { font: 700 13pt 'Bricolage'; color: #c9d0da; border-bottom: 0.5mm solid #c9d0da; width: 100%; padding-bottom: 18mm; }
.schildvorlage .vorn .bilder { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6mm; width: 100%; }
.schildvorlage .vorn .bilder span { border: 0.4mm dashed #c9d0da; border-radius: 3mm; height: 38mm; display: grid; align-content: end; padding: 2mm; font-size: 8pt; color: #9aa2b1; }
.schildvorlage .lab { position: absolute; top: 2mm; left: 3mm; font-size: 8pt; color: #5b6474; }
.mplakat { flex: 1; display: flex; flex-direction: column; gap: 4mm; }
.mplakat h1 { font-size: 26pt; text-align: center; }
.mplakat .zeile { display: grid; grid-template-columns: 14mm 1fr; align-items: center; border-bottom: 0.4mm solid #d3d9e3; height: 16mm; flex: none; }
.mplakat .zeile b { font: 700 18pt 'Bricolage'; }
.mplakat .faust-zeile { display: grid; grid-template-columns: 26mm 22mm 1fr; align-items: center; border-bottom: 0.4mm solid #d3d9e3; flex: 1; }
.mplakat .faust-zeile .e { font-family: 'Noto Color Emoji'; font-size: 34pt; }
.mplakat .faust-zeile b { font: 700 32pt 'Bricolage'; color: #0e8a73; } .mplakat .faust-zeile span:last-child { font-size: 18pt; }
.mfeld { flex: 1; border-radius: 6mm; display: grid; place-items: center; color: #5b6474; font-size: 12pt; }
.matte-gross { flex: 1; display: flex; justify-content: center; align-items: center; min-height: 0; }
.schild2 { flex: 1; display: flex; flex-direction: column; }
.schild2 > div { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3mm; text-align: center; border-bottom: 0.4mm dashed #8f9a94; padding: 6mm 12mm; }
.schild2 > div:last-child { border-bottom: 0; }
.schild2 .bu { font: 700 70pt/1 'Bricolage'; } .schild2 .e { font-family: 'Noto Color Emoji'; font-size: 40pt; line-height: 1; }
.schild2 h1 { font-size: 30pt; } .schild2 p { font-size: 13pt; max-width: 165mm; } .schild2 .m { font-size: 10.5pt; color: #5b6474; }
.beob { display: flex; flex-direction: column; gap: 3mm; padding: 6mm 6mm 5mm; border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; }
.beob h2 { font-size: 15pt; color: var(--k); display: flex; gap: 2mm; align-items: center; }
.beob .z { display: grid; grid-template-columns: 9mm 1fr 7mm 7mm; gap: 2mm; align-items: center; font-size: 11pt; border-bottom: 0.3mm solid var(--linie); padding: 1.6mm 0; }
.beob .z .e { font-family: 'Noto Color Emoji'; font-size: 14pt; }
.beob .z i { width: 6mm; height: 6mm; border: 0.45mm solid var(--k); border-radius: 1.4mm; }
.beob .kopfz { font: 700 7.5pt 'Bricolage'; color: var(--leise); text-transform: uppercase; display: grid; grid-template-columns: 9mm 1fr 7mm 7mm; gap: 2mm; }
.beob .leise { font-size: 9pt; color: var(--leise); margin-top: auto; }
.braster { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; flex: 1; border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.zine::after { content: ""; position: absolute; top: 50%; left: 25%; width: 50%; border-top: 1mm solid #d4446c; }
.zine { position: relative; flex: 1; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: 1fr 1fr; border: 0.5mm solid #1f2b4d; }
.zine > div { border: 0.3mm dashed #8f9a94; padding: 4mm 3.5mm; display: flex; flex-direction: column; gap: 2.5mm; }
.zine > div.oben { transform: rotate(180deg); }
.zine .zt { font: 700 11pt/1.15 'Bricolage'; color: var(--k); display: flex; flex-direction: column; gap: 1mm; }
.zine .zt .e { font-family: 'Noto Color Emoji'; font-size: 18pt; }
.zine .zs { font-size: 8pt; color: var(--leise); }
.zine .zl { border-bottom: 0.3mm solid var(--linie); height: 8mm; flex: none; }
.zine .titel { justify-content: center; align-items: center; text-align: center; background: var(--kz); }
.zine .titel b { font: 700 19pt/1.1 'Bricolage'; color: var(--k); }
.falt-anl { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; font-size: 8.8pt; flex: none; }
.falt-anl span { background: var(--sanft); border-radius: 2mm; padding: 1.5mm 2mm; } .falt-anl b { color: var(--k); }
`;

function material() {
  const b = [];
  const k = (key) => [MI[key].kap, MI[key].code, MI[key].titel, minfo(key)];
  // M1 Zahlenkarten 1–60 (20 pro Seite)
  const zk = (n) => `<div class="zkarte"><div><span class="o">${n}</span><b>${n}</b><span class="u">${n}</span></div></div>`;
  for (let i = 0; i < 3; i++) b.push(mseite(MI.zahlen.kap, MI.zahlen.code, `${MI.zahlen.titel} · ${i + 1}/3`, minfo('zahlen'), `<div class="zraster">${Array.from({ length: 20 }, (_, j) => zk(i * 20 + j + 1)).join('')}</div>`));
  // M2 Tischschild
  b.push(mseite(...k('schild'), `<div class="schildvorlage"><div><span class="lab">hinten · hier falten</span></div><div class="vorn"><span class="lab">vorn</span><span class="nm">Name (erst zum Schluss)</span><div class="bilder"><span>Das mag ich.</span><span>Das kann ich.</span><span>Das ist mir wichtig.</span></div></div><div><span class="lab">unten · hier falten und festkleben</span></div></div>`));
  // M3 Plakat schlimmste Klasse
  b.push(mseite(...k('plakat'), `<div class="mplakat"><h1 style="color:#b23157">So wird es die schlimmste Klasse der Welt</h1><div class="mfeld" style="border:0.6mm dashed #f2b3c5">Schreibt oder zeichnet alles, was eine Klasse richtig schlimm macht. Übertreiben ist erlaubt!</div></div>`));
  // M4 Klassenvertrag
  b.push(mseite(...k('vertrag'), `<div class="mplakat"><h1 style="color:#0e8a73;font-size:32pt">Unser Klassenvertrag</h1>${[1, 2, 3, 4, 5, 6].map((n) => `<div class="zeile"><b style="color:#0e8a73">${n}</b><span></span></div>`).join('')}<div class="mfeld" style="border:0.6mm dashed #a6dfd1">Unsere Unterschriften und Handabdrücke</div></div>`));
  // M5 Faust bis Fünf
  b.push(mseite(...k('faust'), `<div class="mplakat"><h1 style="color:#0e8a73;font-size:32pt">Faust bis Fünf</h1>${FAUST.map(([e, n, t]) => `<div class="faust-zeile"><span class="e">${e}</span><b>${n}</b><span>${esc(t)}</span></div>`).join('')}</div>`));
  // M6 Wappen
  b.push(mseite(...k('wappen'), `<div class="matte-gross"><div style="width:180mm;height:200mm">${wappenSvg(true)}</div></div>`));
  // M7 Situationskarten, M8 Beobachterkarten
  const or = ['#a35f00', '#fdf0d8'];
  b.push(mraster(...k('hilfe'), HILFE_KARTEN.map(([e, w]) => karte('Hilfe holen', or[0], or[1], 'Übung 3.3', { e, w }, 'text'))));
  const beob = `<div class="beob"><h2>👀 Beobachterkarte</h2><div class="kopfz"><span></span><span>Hast du es gehört?</span><span>ja</span><span>nein</span></div>${HILFE_SCHRITTE.map(([e, t]) => `<div class="z"><span class="e">${e}</span><span>${t}</span><i></i><i></i></div>`).join('')}<div class="z"><span class="e">🗣️</span><span>laut und deutlich</span><i></i><i></i></div><div class="z"><span class="e">👀</span><span>Blickkontakt</span><i></i><i></i></div><span class="leise">Sag danach zuerst, was gut war. Dann einen Tipp.</span></div>`;
  b.push(mseite(...k('beobachter'), `<div class="braster">${beob.repeat(4)}</div>`));
  // M9 Stationsschilder (zwei pro Seite)
  const stSchild = (x) => `<div style="background:#fbe3ea"><span class="bu" style="color:#d4446c">${x.b}</span><span class="e">${x.e}</span><h1 style="color:#b23157">${x.t}</h1><p>${x.r}</p><p class="m">Material: ${x.m} · 6 Minuten · Übung 4.1</p></div>`;
  b.push(mseite(MI.stationen.kap, MI.stationen.code, MI.stationen.titel + ' · 1/2', minfo('stationen'), `<div class="schild2">${STATIONEN.slice(0, 2).map(stSchild).join('')}</div>`));
  b.push(mseite(MI.stationen.kap, MI.stationen.code, MI.stationen.titel + ' · 2/2', minfo('stationen'), `<div class="schild2">${STATIONEN.slice(2).map(stSchild).join('')}</div>`));
  // M10 Figurenkarten
  const ro = ['#b23157', '#fbe3ea'];
  b.push(mraster(...k('figuren'), STADTFIGUREN.map((w) => karte('Figur', ro[0], ro[1], 'nur der Beschreiber sieht sie', { w }, 'text')).concat(Array(4).fill(leerkarte('Figur', ro[0], ro[1], 'eigene Figur zeichnen')))));
  // M11 Klassenrat
  const vi = ['#3d33a8', '#eceafc'];
  b.push(mraster(...k('rat'), [...RAT_ROLLEN.map(([e, w, s2]) => karte('Klassenrat', vi[0], vi[1], 'Rolle', { e, w, s: s2 })), karte('Klassenrat', vi[0], vi[1], 'Briefkasten', { e: '📮', w: 'Klassenrat-Briefkasten', s: 'Hier kommen eure Themen rein.' }), karte('Klassenrat', vi[0], vi[1], 'Redestein', { e: '🪨', w: 'Redestein', s: 'Wer ihn hat, spricht.' }), ...KLASSENRAT_THEMEN.map((w) => karte('Thema', vi[0], vi[1], 'zum Üben', { w }, 'text')), leerkarte('Thema', vi[0], vi[1], 'eigenes Thema'), leerkarte('Thema', vi[0], vi[1], 'eigenes Thema')]));
  // M12 Faltheft (ein A4-Blatt, acht Seiten; obere Reihe steht auf dem Kopf)
  const zs = ([e, t, u]) => `<div><span class="zt"><span class="e">${e}</span>${t}</span>${u ? `<span class="zs">${u}</span>` : ''}${'<span class="zl"></span>'.repeat(4)}</div>`;
  // Standard-Faltheft: oben (auf dem Kopf) Seiten 4 3 2 1, unten 5 6 Rückseite Titel
  const oben = [FALT_SEITEN[3], FALT_SEITEN[2], FALT_SEITEN[1], FALT_SEITEN[0]].map((x) => zs(x).replace('<div>', '<div class="oben">'));
  const unten = [zs(FALT_SEITEN[4]), zs(FALT_SEITEN[5]), `<div><span class="zt"><span class="e">✍️</span>Von:</span>${'<span class="zl"></span>'.repeat(5)}<span class="zs">Frag uns einfach!</span></div>`, `<div class="titel"><span class="zt"><span class="e">👋</span></span><b>Willkommen bei uns!</b><span class="zs">Tipps von der Klasse für dich</span></div>`];
  b.push(mseite(...k('falt'), `<div class="falt-anl"><span><b>1</b> An allen gestrichelten Linien falten, wieder öffnen.</span><span><b>2</b> Linke Hälfte auf die rechte falten. Von der Faltkante aus die dicke Linie einschneiden.</span><span><b>3</b> Öffnen, obere Hälfte nach hinten falten, die Enden zusammenschieben: Die Mitte öffnet sich.</span><span><b>4</b> Zu einem Heft falten. Die Titelseite liegt vorn.</span></div><div class="zine">${oben.join('')}${unten.join('')}</div>`));
  b.push(...zwickBlaetter(minfo('zwick'), MI.zwick));
  return b.join('\n');
}


// ---------------------------------------------------------------- Kleines Lehrerheft
const { lseite, lband } = lehrerRahmen({ nr: '00', thema: 'Neu hier', KAP, kopfText: 'Lehrerheft' });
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
    <div class="l-deckel"><span class="kicker">Kompass · Heft #00 · Lehrerheft · Fassung 7</span><h1>Neu hier · vier Doppelstunden</h1>
      <p>Das erste Heft des Jahres: Die Gruppe lernt sich kennen, gibt sich Regeln, findet sich in der Schule zurecht und wird ein Team. Vier Kapitel, je 100 Minuten, gebaut für 3 bis 5 Jugendliche (geht bis 12). Alles, was Sie drucken, steht im Material-Heft: jede Vorlage auf einer eigenen Seite mit Nummer (M1, M2 …). Dieselbe Nummer steht im Schülerheft bei der Übung.</p></div>
    <div class="l-kap">
      <div style="${kv(1)}"><b>1 · Wer ist hier?</b>Kennen-Experiment vorher und nachher · Name und Bewegung · Ball-Runde auf Rekord · Stummes Zahlenspiel · Wahr oder erfunden? · Schilder raten · 5-4-3-2-1</div>
      <div style="${kv(2)}"><b>2 · Wie wollen wir sein?</b>Schlimmste Klasse der Welt mit Szene · Klassenvertrag mit Faust bis Fünf · Helium-Stab mit Brücke zum Vertrag · Klassen-Wappen mit Motto-Test</div>
      <div style="${kv(3)}"><b>3 · Wer hilft mir?</b>Schul-Rallye mit Ruhe-Ort · Wer hilft mir bei …? · Hilfe holen in drei Schritten mit Beobachterkarte · Mein Netz</div>
      <div style="${kv(4)}"><b>4 · Wir als Klasse</b>Vier Team-Stationen mit Rekord und Zeichen-Experiment · Stille-Challenge · Erster Klassenrat · Faltheft „Willkommen bei uns“</div>
    </div>
    <div class="l-box weiss"><h3>Drucken (für eine Gruppe von 3 bis 5)</h3>
      <div class="l-druck2">${MATERIAL.map(([key, titel, ub, , , info]) => `<div>${mc(key)} <b>${titel}</b> <span>· ${ub} · ${info.split(' · ')[0]}</span></div>`).join('')}</div></div>
    <div class="l-zwei">
      ${lbox('Damit sich alle trauen', ['Alles ist freiwillig. „Möchte ich nicht sagen“ ist immer eine gute Antwort.', 'Die Hefte werden nicht eingesammelt und nicht bewertet.', 'Am Anfang sind viele unsicher. Loben Sie das Mitmachen, nicht die Leistung.', 'Erzählt jemand etwas Belastendes: ruhig zuhören, nichts versprechen, nach der Stunde allein ansprechen, den SePAS einbeziehen.'], 'warn')}
      ${lbox('Kleine Gruppe (3 Personen)', ['Spielen Sie mit: Name und Bewegung, Ball-Runde, Helium-Stab, Stille-Challenge. Im Kennen-Experiment stehen Sie mit in der Liste.', 'Das Zahlenspiel und „Wahr oder erfunden?“ klappen ab zwei Personen.', 'Wappen: Das Motto-Feld machen alle zusammen. Klassenrat: Sie übernehmen den Vorsitz.', 'Stationen: Alle gehen als eine Gruppe. Das Blind-Quadrat ist zu dritt besonders knifflig.'])}
    </div>`));

  p.push(lseite(1, `${lband(1, `Doppelstunde · 100 Min<br>Heft S. 2–${S('sinne')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen lernen Namen und ein paar Dinge übereinander, lösen eine erste Aufgabe ohne Worte und kommen mit einer Achtsamkeitsübung im neuen Raum an. Das Kennen-Experiment zeigt ihnen schwarz auf weiß, wie viel sie in 100 Minuten übereinander erfahren.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['zwei weiche Bälle, eine Stoppuhr', 'Buntstifte, eine Schere für die Zahlenkarten', 'Ihr eigenes Tischschild (ohne Namen) als Beispiel', 'drei Sätze über sich, einer erfunden'])}${lbox('Drucken', [`${mc('zahlen')} Zahlenkarten: ein Satz pro Gruppe, vorher ausschneiden`, `${mc('schild')} Tischschild: eins pro Person, festes Papier`])}</div>
    ${lablauf([
      ['0–5', `<b>Einstieg.</b> Kapitelseite. Sie stellen sich vor: Name und eine Bewegung. Dann füllt jeder die Spalte „Das weiß ich jetzt“ aus (3 Min).`, `S. 2–${S('kennen')}`],
      ['5–18', `<b>1.1 Name und Bewegung, Ball-Runde.</b> Sie spielen mit. Runde 2 auf Zeit, Runde 3 mit zweitem Ball. ${lsag('Wer einen Namen vergisst, fragt einfach. Das ist am Anfang normal.')}`, `S. ${S('kennen')}`],
      ['18–36', `<b>1.2 Stummes Zahlenspiel.</b> Regeln erklären, eine Proberunde mit offenen Karten. Dann zwei Versuche ab Stufe 1. Auswertung mit beiden Ankreuzlisten. ${lsag('Woran habt ihr gemerkt, dass jemand gleich legt?')}`, `S. ${S('zahlen')}`],
      ['36–56', `<b>1.3 Wahr oder erfunden?</b> Sie machen die erste Runde mit Ihren drei Sätzen. 5 Min schreiben, dann reihum. ${lsag('Welcher Satz hat euch am meisten überrascht?')}`, `S. ${S('wahr')}`],
      ['56–78', `<b>1.4 Wessen Schild ist das?</b> 12 Min zeichnen ohne Namen, Sie sammeln ein, die Gruppe rät, dann Namen schreiben und falten.`, `S. ${S('schild')}`],
      ['78–86', `<b>5-4-3-2-1.</b> Langsam anleiten (Vorlesetext im Lehrerheft S. 6).`, `S. ${S('sinne')}`],
      ['86–100', `<b>Kennen-Experiment nachher und Kapitel-Check.</b> Letzte Spalte ausfüllen, Dinge zählen, ankreuzen. ${lsag('Was wisst ihr jetzt, was ihr vorher nicht wusstet? Was hat am meisten geholfen?')}`, `S. ${S('kennen')}, ${S('sinne')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Beim Zahlenspiel nur ein Versuch. Die Schilder zu Hause fertig zeichnen und in der nächsten Stunde raten.')}${lbox('Darauf achten', 'Beim Zahlenspiel wird nicht geschimpft, wenn eine Karte falsch liegt: Leben verlieren gehört dazu. Bei „Wahr oder erfunden?“ keine Sätze über andere und nichts, was bloßstellt. Das Kennen-Experiment wird nicht verglichen.', 'warn')}</div>
    ${lbox('Spielregeln zum Zahlenspiel', 'Nicht sprechen, keine Zeichen mit Fingern, keine Zahlen zeigen. Erlaubt: einander anschauen und die Hand flach auf den Tisch legen (= kurze Pause, alle sammeln sich). Mit 5 Personen ab Stufe 3 sehr schwer; dann auf Stufe 2 bleiben und den Rekord in Leben messen.', 'leise')}`));

  p.push(lseite(2, `${lband(2, `Doppelstunde · 100 Min<br>Heft S. ${S('albtraum') - 1}–${S('wappen')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Gruppe erarbeitet eigene Regeln, entscheidet sie gemeinsam und erlebt beim Helium-Stab, warum Absprachen nötig sind. Am Ende steht ein unterschriebener Vertrag und ein gemeinsames Wappen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['dicke Stifte, Papierstreifen, Klebeband', 'ein langer, leichter Stab (Zeltstange oder Holzstab, 1,5–2 m) oder ein Hula-Hoop-Reifen', 'Buntstifte für das Wappen'])}${lbox('Drucken', [`${mc('plakat')} Plakat A3 · ${mc('vertrag')} Vertrag A3`, `${mc('faust')} Faust bis Fünf · ${mc('wappen')} Wappen A3`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('albtraum') - 1}`],
      ['3–23', `<b>2.1 Schlimmste Klasse der Welt.</b> 6 Min Plakat, vorlesen, drei einkreisen. Szene: 20 s schlimm, dann gut (Sie geben Start und Stopp). Umdrehen: Regeln auf Streifen. ${lsag('Keine Namen. Wir beschreiben Verhalten, nicht Menschen.')}`, `S. ${S('albtraum')}`],
      ['23–45', `<b>2.2 Klassenvertrag.</b> Kreuze setzen, Streifen an die Tafel, Ähnliches zusammenlegen. Jede Regel mit Faust bis Fünf; bei 0 oder 1 besseren Vorschlag einholen. Höchstens sechs Regeln, alle unterschreiben, auch Sie.`, `S. ${S('vertrag')}`],
      ['45–68', `<b>2.3 Helium-Stab.</b> Vorhersage, Versuch 1 ohne Absprache: Der Stab steigt fast immer. 2 Min beraten, Versuch 2 und 3 mit Zeit. Dann die Brücke: Welche Regel hätte geholfen? ${lsag('Niemand ist schuld. Der Stab zeigt, dass Regeln nur helfen, wenn alle mitmachen.')}`, `S. ${S('stab')}`],
      ['68–88', `<b>2.4 Klassen-Wappen.</b> Felder verteilen, 12 Min zeichnen, Motto gemeinsam finden. Aufhängen neben dem Vertrag.`, `S. ${S('wappen')}`],
      ['88–94', `<b>Motto-Test.</b> Gleichzeitig Finger zeigen, wie beim Klassenvertrag. Bei weniger als 3: nachfragen, ein Wort ändern, neu abstimmen.`, `S. ${S('wappen')}`],
      ['94–100', `<b>Kapitel-Check.</b>`, `S. ${S('wappen')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Die Szene in 2.1 weglassen. Das Wappen in der nächsten Stunde fertig zeichnen.')}${lbox('Darauf achten', 'Beim Albtraum-Plakat kippt der Spaß manchmal in Beleidigungen über echte Personen: sofort stoppen. Regeln, die Sie aus Sicherheitsgründen brauchen (z. B. Handys), dürfen Sie ergänzen und offen sagen, dass sie nicht abgestimmt werden. Beim Stab: Wer keine Nähe möchte, stoppt die Zeit.', 'warn')}</div>
    ${lbox('Warum der Stab steigt', 'Jeder spürt den Stab kurz nicht mehr und drückt den Finger nach oben, um den Kontakt zu halten. Die Summe aller kleinen Bewegungen hebt den Stab. Was hilft: eine Person zählt langsam, alle senken gleichzeitig ein Stück, Blick auf den Stab. Mit wenigen Personen geht es schneller; dann zählt die Zeit als Rekord.', 'leise')}`));

  p.push(lseite(3, `${lband(3, `Doppelstunde · 100 Min<br>Heft S. ${S('rallye') - 1}–${S('hilfe') + 1}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erkunden die Schule, kennen Ansprechpersonen für typische Probleme, üben, um Hilfe zu bitten, und machen sich ihr Netz aus Menschen bewusst, die für sie da sind.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Rallye: Kolleginnen und Kollegen Bescheid geben; Aufgaben 1–10 bei Bedarf an Ihre Schule anpassen', 'Namen und Fotos der Ansprechpersonen (Régent, SePAS, Sekretariat, Erzieher …)', 'eine Uhr für jede Rallye-Gruppe'])}${lbox('Drucken', [`${mc('hilfe')} Situationskarten: ein Satz pro Gruppe`, `${mc('beobachter')} Beobachterkarte: eine pro Dreiergruppe`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite, Rallye-Regeln vorlesen.`, `S. ${S('rallye') - 1}`],
      ['3–33', `<b>3.1 Schul-Rallye.</b> Paare oder Dreier, 25 Min unterwegs. Bei nur drei Jugendlichen geht die ganze Gruppe zusammen. ${lsag('Zusammenbleiben, gehen, nicht rennen. In 25 Minuten seid ihr zurück.')}`, `S. ${S('rallye')}`],
      ['33–43', `<b>Auswertung.</b> Aufgabe für Aufgabe vergleichen. Ruhe-Orte sammeln: Man sagt vorher Bescheid, wohin man geht.`, `S. ${S('rallye')}`],
      ['43–55', `<b>3.2 Wer hilft mir bei …?</b> Zu zweit verbinden, vergleichen (Lösungen unten). Dann Fotos zeigen, Namen eintragen, den SePAS kurz vorstellen.`, `S. ${S('wer')}`],
      ['55–82', `<b>3.3 Hilfe holen.</b> Sie spielen zuerst eine schlechte Version vor (nuscheln, keine Begrüßung), dann eine gute. Mutskala vorher. Dreier mit Beobachterkarte, Rollen tauschen. Mutskala nachher. ${lsag('Was hat die Beobachterin gehört? Was war gut?')}`, `S. ${S('hilfe')}`],
      ['82–95', `<b>3.4 Mein Netz.</b> Allein und still; Anfangsbuchstaben genügen.`, `S. ${S('hilfe') + 1}`],
      ['95–100', `<b>Kapitel-Check.</b>`, `S. ${S('hilfe') + 1}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Die Rallye auf 15 Minuten kürzen und nur Orte in der Nähe besuchen. Das Netz zu Hause zeichnen.')}${lbox('Darauf achten', 'Das Netz kann zeigen, dass jemand kaum Unterstützung hat. Es ist nur für den Jugendlichen: herumgehen, auffällige Fälle später allein ansprechen. Bei den Karten zu Chat und älteren Schülern zeigen Sie, dass Sie solche Meldungen ernst nehmen.', 'warn')}</div>
    ${lbox('Lösungen zu 3.2 (mehrere sind richtig)', `<span class="l-spalten" style="display:block">${PROBLEME.map((t, i) => `${esc(t)} <i>→ ${esc(LOESUNG_HILFE[i])}</i>`).join('<br>')}</span>`, 'leise')}`));

  p.push(lseite(4, `${lband(4, `Doppelstunde · 100 Min<br>Heft S. ${S('stationen') - 1}–${S('willkommen')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Gruppe erlebt, dass sie zusammen mehr schafft, übt Stille als gemeinsame Leistung und lernt den Klassenrat kennen. Zum Schluss geben die Jugendlichen weiter, was sie als Neue gelernt haben: im Faltheft für die nächste neue Person.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Station A: Papier und Stifte · C: Luftballons · D: ein langes Seil (ca. 8 m) · ein Signal (Glocke)', 'ein Redestein (beliebiger Gegenstand), ein Schuhkarton als Briefkasten', 'Stoppuhr'])}${lbox('Drucken', [`${mc('stationen')} Stationsschilder · ${mc('figuren')} Figurenkarten`, `${mc('rat')} Rollenkarten Klassenrat`, `${mc('falt')} Faltheft: ein Blatt pro Gruppe`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('stationen') - 1}`],
      ['3–33', `<b>4.1 Vier Team-Stationen.</b> Die ganze Gruppe geht zusammen, 6 Min pro Station, Signal zum Wechseln. Bei Station A erst die Vorhersage, dann Runde 1 ohne, Runde 2 mit Fragen.`, `S. ${S('stationen')}`],
      ['33–40', `<b>Auswertung.</b> Zeichnungen von Station A neben die Karte legen. ${lsag('Was hat sich durch das Nachfragen geändert?')}`, `S. ${S('stationen')}`],
      ['40–50', `<b>4.2 Stille-Challenge.</b> Vorhersage, bis zu drei Versuche, Geräusche ankreuzen, einen Zeitpunkt für die Stille-Minute wählen.`, `S. ${S('stationen') + 1}`],
      ['50–75', `<b>4.3 Erster Klassenrat.</b> Ablauf und Rollen erklären, Rollen verteilen (zu dritt: Sie leiten). Ein Übungsthema von den Karten, Lösungen sammeln, abstimmen, Beschluss eintragen. Briefkasten aufstellen.`, `S. ${S('rat')}`],
      ['75–95', `<b>4.4 Willkommen bei uns.</b> Allein sammeln (5), Seiten verteilen, schreiben oder zeichnen (10), falten (5). Sie bewahren das Heft für die nächste neue Person auf.`, `S. ${S('willkommen')}`],
      ['95–100', `<b>Kapitel-Check.</b> Termin für den nächsten Klassenrat an die Tafel.`, `S. ${S('willkommen')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Nur drei Stationen (A, B, D). Das Faltheft in der nächsten Stunde falten.')}${lbox('Darauf achten', 'Beim Ballon-Transport und Blind-Quadrat geht es um Nähe: Wer nicht will, stoppt die Zeit oder prüft die Regeln. Beim Klassenrat keine Themen über einzelne Jugendliche.', 'warn')}</div>
    ${lbox('Danach', 'Den Klassenrat fest einplanen, z. B. jede Woche 20 Minuten mit wechselnden Rollen. Die Stille-Minute eignet sich als Ritual zu dem Zeitpunkt, den die Gruppe gewählt hat.', 'weiss')}`));

  p.push(lseite(1, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Ankommen mit allen Sinnen</h1><span class="unter">Kapitel 1 · Übung 1.4 · Heft S. ${S('sinne')}</span></div><span class="info">langsam lesen<br>bei … 4–5 Sekunden Pause</span></div>
    <div class="l-text">${SINNE_TEXT.map((z) => `<p>${esc(z)}</p>`).join('')}</div>
    <div style="flex:1"></div>
    ${lbox('Hintergrund', 'Namen-Spiele, stummes Zahlenspiel, Helium-Stab und Team-Stationen: Kooperationsspiele aus der Spiel- und Erlebnispädagogik; Namen mit Bewegung verbinden hilft beim Merken. Wahr oder erfunden: Kennenlernspiel „Two truths and a lie“. 5-4-3-2-1: Übung zur Sinneswahrnehmung aus Achtsamkeits- und Stresstrainings. Kopfstand-Methode: Kreativitätstechnik. Klassenvertrag: selbst erarbeitete Regeln werden eher eingehalten (Klassenführung). Blind zeichnen: Ein- und Zwei-Wege-Kommunikation (Leavitt, Mueller 1951). Mein Netz: Netzwerkkarte (Pantuček). Klassenrat: nach Freinet; Blum und Blum.', 'leise')}`));
  p.push(zwickLehrer('00', lseite, S('zwick'), M.zwick));
  return p.join('\n');
}

// ---------------------------------------------------------------- Ausgabe
heft(); MARKEN = { ...NEU };
const HEFT_HTML = heft();
await ausgeben(ZIEL, [
  ['Kompass-00-Neu-hier-Heft', 'Kompass #00 Neu hier · Heft', HEFT_CSS + NEU_CSS + MPILL_CSS + ZWICK_CSS, HEFT_HTML],
  ['Kompass-00-Neu-hier-Lehrerheft', 'Kompass #00 Neu hier · Lehrerheft', LEHRERHEFT_CSS + LH_CSS, lehrerheft()],
  ['Kompass-00-Neu-hier-Material', 'Kompass #00 Neu hier · Material', MATERIAL_CSS + MAT_CSS, material()],
], { heft: '00-neu' });
