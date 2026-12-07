// KOMPASS #15 „Zukunft“ – Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde, gebaut nach dem Muster von #10 Mobbing (siehe README.md, Abschnitt „Vorgehen“).
//   1 Was kann ich gut? · 2 Ziele erreichen · 3 Berufe entdecken · 4 Mich vorstellen
//   node tools/kompass/zukunft.mjs [<zielordner>]        (Standard: offline/kompass)
// Die Stunde in der Klasse ist das Erleben in der Gruppe (Stärken-Ecken, Stärken-Parcours, Ball-Staffel, Ziel-Treppe,
// Berufe-Pantomime, Praktikums-Rollenspiel, Speed-Vorstellen, Telefon Rücken an Rücken).
// Die Online-Kapitel KP15-1 … KP15-4 (insel/src/lycee/kurs/kp15.js) vertiefen allein, mit anderen Beispielen.
// Luxemburg-Bezug: Praktikum (Stage), Lehre mit CCP oder DAP, Beratung in der Schule (SePAS). Keine Behördenangaben, die sich ändern.
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, rahmen, HEFT_CSS, KARTEN_CSS, LEHRER_CSS, videoBox, lehrerFuss, zeitplan, sag, ausgeben, raster, karte, leerkarte, zeichnen } from './basis.mjs';
import { vid } from './videos.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
// Figuren aus vorhandenen Heften (keine neuen): i = #01 Ich, u = #00 Neu, d = #03 Druck, n = #07 Netz, a = #08 Akku, g = #05 Grenzen
const FIG = { i: peepsLaden('peeps-ich.json'), u: peepsLaden('peeps-neu.json'), d: peepsLaden('peeps-druck.json'), n: peepsLaden('peeps-netz.json'), a: peepsLaden('peeps-akku.json'), g: peepsLaden('peeps-grenzen.json') };
const peep = (k, h, extra = '') => { const [d, s] = k.split(':'); return FIG[d](s, h, extra); };
const KAP = kapitel({
  1: ['Was kann ich gut?', 'Meine Stärken entdecken'],
  2: ['Ziele erreichen', 'Klar, klein, Wenn-dann'],
  3: ['Berufe entdecken', 'Ausprobieren und nachfragen'],
  4: ['Mich vorstellen', 'Grüßen, drei Sätze, eine Frage'],
});
const { seite, opener, deckel, zuruecksetzen } = rahmen({ nr: '15', thema: 'Zukunft', KAP, peep, fussText: 'Du musst heute noch nicht wissen, was du später wirst. Eine Richtung reicht.' });

// ---------------------------------------------------------------- Inhalte Kapitel 1
// Sechs Stärken-Felder (gleiche Merkwörter wie online): [Zeichen, Name, Beispiele, Farbe, Schlüssel]
const FELDER = [['✋', 'Hände', 'bauen, reparieren, kochen', '#e08a0b', 'h'], ['🤝', 'Menschen', 'helfen, erklären, verkaufen', '#d4446c', 'm'], ['💡', 'Ideen', 'gestalten, malen, Musik', '#5a4fcf', 'i'], ['⚙️', 'Technik', 'Geräte, Computer, Maschinen', '#2f7fbf', 't'], ['🌱', 'Natur', 'Tiere, Pflanzen, draußen', '#0e8a73', 'n'], ['📋', 'Ordnung', 'planen, sortieren, Zahlen', '#8a6d3b', 'o']];
// Stärken-Ecken: [Frage, sechs Antworten in der Reihenfolge der Felder]
const ECKEN = [
  ['Samstag, du hast frei. Was machst du?', ['etwas bauen oder kochen', 'Freunde treffen', 'malen, Musik, Videos machen', 'am Computer tüfteln', 'raus zu Tieren oder in den Wald', 'mein Zimmer neu ordnen']],
  ['Schulfest: Welche Aufgabe nimmst du?', ['den Stand aufbauen', 'Gäste begrüßen und verkaufen', 'Plakate gestalten', 'Musik und Licht anschließen', 'Pflanzen verkaufen', 'die Kasse führen']],
  ['Ein Freund braucht Hilfe. Wobei?', ['Fahrrad flicken', 'zuhören und trösten', 'eine Geschenk-Idee finden', 'das Handy einrichten', 'mit dem Hund rausgehen', 'einen Lernplan machen']],
  ['Welche Stunde magst du am meisten?', ['Werken oder Kochen', 'Gruppenarbeit', 'Kunst oder Musik', 'Informatik', 'Biologie oder Garten', 'Mathe']],
  ['Was würdest du gern lernen?', ['schreinern oder schweißen', 'noch eine Sprache', 'ein Instrument', 'einen Roboter bauen', 'reiten oder gärtnern', 'gut mit Geld umgehen']],
  ['Welches Video schaust du eher?', ['So repariert man das', 'Menschen, die helfen', 'Kunst und Mode', 'neue Technik', 'Tiere und Natur', 'Tipps zum Planen']],
];
// Stärken-Parcours: [Feld-Schlüssel, Station, Aufgabe, Material]
const PARCOURS = [
  ['h', 'Pack-Station', 'Pack ein Buch in Zeitungspapier ein. Mit Schnur und Schleife. Es soll schön aussehen.', 'Bücher, Zeitungspapier, Schnur, Klebeband, Schere'],
  ['m', 'Erklär-Station', 'Erklär den anderen in einer Minute ein Spiel, das du kennst. Die anderen dürfen fragen.', 'Uhr'],
  ['i', 'Kritzel-Station', 'Zieh eine Kritzel-Karte. Mach aus den Strichen ein Bild. Du hast drei Minuten.', 'Kritzel-Karten, Stifte'],
  ['t', 'Kuli-Station', 'Nimm einen Druck-Kugelschreiber auseinander. Bau ihn wieder zusammen. Klickt er noch?', 'Druck-Kugelschreiber, Schale für die Teile'],
  ['n', 'Kresse-Station', 'Leg Watte in einen Becher, mach sie feucht und streu Kresse-Samen darauf. Nicht zu viel Wasser!', 'Becher, Watte, Kresse-Samen, Wasser'],
  ['o', 'Lager-Station', 'Sortier die 20 Kärtchen nach Nummer. Dann pack die Bestellung von der Liste.', 'Lager-Kärtchen und Bestell-Liste'],
];
const feldVon = (k) => FELDER.find((f) => f[4] === k);
// Berufe-Karten (für 1.3 und 3.1): [Zeichen, Beruf, Feld, Tätigkeit für die Pantomime]
const BERUFE = [
  ['🔌', 'Elektriker/in', 't', 'Kabel verlegen, Lampe anschließen'], ['🥖', 'Bäcker/in', 'h', 'Teig kneten, Brot in den Ofen schieben'], ['🍳', 'Koch/Köchin', 'h', 'Gemüse schneiden, in der Pfanne rühren'],
  ['💇', 'Friseur/in', 'm', 'Haare waschen, schneiden, föhnen'], ['🧱', 'Maurer/in', 'h', 'Steine setzen, Mörtel verstreichen'], ['🔨', 'Schreiner/in', 'h', 'Holz sägen, hobeln, schleifen'],
  ['🔧', 'Kfz-Mechatroniker/in', 't', 'Rad wechseln, unter das Auto schauen'], ['🌳', 'Gärtner/in', 'n', 'Loch graben, Baum pflanzen, gießen'], ['🛒', 'Verkäufer/in', 'm', 'Regal einräumen, Kunden beraten, kassieren'],
  ['🩺', 'Pflegehelfer/in', 'm', 'jemandem aufhelfen, Essen bringen'], ['🎨', 'Maler/in', 'i', 'Wand streichen, abkleben'], ['🚿', 'Installateur/in', 't', 'Rohr anschrauben, Wasser prüfen'],
  ['📦', 'Lagerlogistiker/in', 'o', 'Pakete scannen, stapeln, einräumen'], ['🧸', 'Kinderbetreuer/in', 'm', 'mit Kindern spielen, trösten, vorlesen'], ['🗂️', 'Bürokaufmann/-frau', 'o', 'telefonieren, tippen, Ordner sortieren'],
  ['🐴', 'Tierpfleger/in', 'n', 'füttern, Stall ausmisten, streicheln'], ['💐', 'Florist/in', 'i', 'Blumen schneiden, Strauß binden'], ['🖥️', 'IT-Techniker/in', 't', 'Computer aufschrauben, Kabel stecken'],
  ['🏨', 'Hotelfachmann/-frau', 'm', 'Gäste begrüßen, Bett machen'], ['🍰', 'Konditor/in', 'i', 'Torte verzieren, Sahne spritzen'], ['🦷', 'Zahnarzthelfer/in', 'm', 'Instrumente reichen, Patienten beruhigen'],
  ['👓', 'Optiker/in', 't', 'Brille anpassen, Gläser schleifen'], ['🐄', 'Landwirt/in', 'n', 'Traktor fahren, Kühe melken'], ['🧹', 'Gebäudereiniger/in', 'o', 'Fenster putzen, Boden wischen'],
];
const STAERKE_KARTEN = [['⏳', 'Ich bin geduldig.'], ['🔧', 'Ich repariere gern.'], ['🗣️', 'Ich rede gern mit Leuten.'], ['🌦️', 'Ich bin gern draußen.'], ['💻', 'Ich mag Computer.'], ['📐', 'Ich arbeite genau.']];

// ---------------------------------------------------------------- Inhalte Kapitel 2
// Ziel-Treppen: [Zeichen, klares Ziel, vier Schritte in der richtigen Reihenfolge]
const TREPPEN = [
  ['🐶', 'Bis zu den Osterferien habe ich ein Praktikum im Tierheim.', ['Drei Tierheime in der Nähe suchen', 'Die Telefonnummern aufschreiben', 'Anrufen und nach einem Praktikum fragen', 'Zum Kennenlernen hingehen']],
  ['🏃', 'In vier Wochen laufe ich 3 Kilometer am Stück.', ['Laufschuhe heraussuchen', 'Diese Woche dreimal 10 Minuten laufen', 'Nächste Woche dreimal 20 Minuten laufen', 'In Woche 4 die 3 Kilometer probieren']],
  ['🍝', 'Am Sonntag koche ich für meine Familie Spaghetti.', ['Ein einfaches Rezept aussuchen', 'Eine Einkaufsliste schreiben', 'Einkaufen gehen', 'Kochen, mit Hilfe, wenn nötig']],
  ['🚲', 'Bis Ende des Monats kann ich mein Fahrrad selbst flicken.', ['Ein Video zum Flicken anschauen', 'Flickzeug besorgen', 'Einmal mit jemandem zusammen üben', 'Allein einen Reifen flicken']],
];
const MISCHUNG = [[2, 0, 3, 1], [1, 3, 0, 2]]; // Reihenfolge der Schritte im Heft (gemischt)
const ZIEL_WAS = ['Schule', 'Sport', 'Praktikum', 'Familie', 'Hobby', 'Geld sparen'];
const ZIEL_WANN = ['bis Freitag', 'in zwei Wochen', 'bis Monatsende', 'bis zu den Ferien'];
const HINDERNISSE = [['😴', 'Nach der Schule bin ich müde.'], ['📱', 'Das Handy piept.'], ['😰', 'Ich habe Angst anzurufen.'], ['❌', 'Ich bekomme eine Absage.'], ['🤷', 'Ich komme nicht weiter.'], ['🎮', 'Freunde fragen: „Spielst du mit?“']];
const DANN = ['… dann fange ich mit nur 10 Minuten an.', '… dann lege ich es in ein anderes Zimmer.', '… dann schreibe ich mir drei Sätze auf.', '… dann frage ich beim nächsten Betrieb.', '… dann frage ich nach 5 Minuten jemanden.', '… dann sage ich: „Um 17 Uhr komme ich.“'];
const DANN_REIHE = [3, 0, 5, 2, 4, 1]; // gemischte Reihenfolge rechts
const RUECKSCHLAEGE = [['❌', 'Du bekommst eine Absage für ein Praktikum.'], ['📉', 'Die Probe ist schlecht ausgefallen.'], ['⚽', 'Dein Team hat 0 : 4 verloren.'], ['🔥', 'Dein Kuchen ist angebrannt.']];

// ---------------------------------------------------------------- Inhalte Kapitel 3
const BERUFSFELDER = [['🧱', 'Bau und Handwerk'], ['🔧', 'Auto, Strom und Technik'], ['🍳', 'Küche und Restaurant'], ['🛒', 'Verkauf und Handel'], ['🩺', 'Gesundheit und Pflege'], ['🧸', 'Kinder und Soziales'], ['💇', 'Friseur und Kosmetik'], ['🌳', 'Natur, Garten und Tiere'], ['🖥️', 'Büro und Computer'], ['📦', 'Lager und Logistik']];
// Name oder Alltag?: [Zeichen, Beruf, Arbeitstag zum Vorlesen]
const ALLTAG = [
  ['🍰', 'Konditor/in', 'Du fängst sehr früh an, oft um 5 Uhr. Du wiegst genau ab und verzierst Torten. Du stehst fast den ganzen Tag.'],
  ['🔧', 'Kfz-Mechatroniker/in', 'Du suchst Fehler mit einem Computer. Dann baust du Teile aus und ein. Deine Hände werden schmutzig.'],
  ['💐', 'Florist/in', 'Du bindest Sträuße und berätst Kunden. Vor Festtagen ist sehr viel los, auch samstags. Das Wasser ist oft kalt.'],
  ['📦', 'Lagerlogistiker/in', 'Du nimmst Lieferungen an, prüfst sie mit dem Scanner und räumst sie ein. Du bewegst dich viel und arbeitest im Team.'],
  ['🐴', 'Tierpfleger/in', 'Du fütterst Tiere, machst Ställe sauber und schaust, ob alle gesund sind. Auch am Wochenende, bei jedem Wetter.'],
  ['🏨', 'Hotelfachmann/-frau', 'Du empfängst Gäste, machst Zimmer bereit und hilfst im Restaurant. Du sprichst oft mehrere Sprachen.'],
];
// Praktikum: [Zeichen, Szene, Satz der Chefin oder des Chefs]
const PRAKTIKUM = [
  ['🙌', 'Du hast nichts zu tun. Alle anderen sind beschäftigt.', 'Ach, du stehst da? Hm.'],
  ['💥', 'Dir fällt ein Glas herunter und geht kaputt.', 'Was war das für ein Geräusch?'],
  ['❓', 'Ein Kunde fragt dich etwas. Du weißt die Antwort nicht.', '(Kunde:) Haben Sie das auch in Blau?'],
  ['🧥', 'Du weißt nicht, wo du deine Jacke und Tasche hinlegen sollst.', 'Guten Morgen! Schön, dass du da bist.'],
  ['🗓️', 'Morgen hast du um 10 Uhr einen Arzttermin.', 'Bis morgen, wie immer um 8 Uhr!'],
  ['📱', 'Dein Handy vibriert dauernd in der Tasche.', 'Kannst du mir mal kurz helfen?'],
];
const PRAKTIKUM_REGELN = [['🙋', 'Fragen ist erlaubt'], ['🗣️', 'Fehler sofort sagen'], ['🤝', 'Hilfe anbieten'], ['⏰', 'Rechtzeitig Bescheid sagen']];
const NAECHSTER = [['👨‍👩‍👧', 'Jemanden in der Familie fragen: „Was machst du den ganzen Tag?“'], ['🧡', 'Beim SePAS nach Beratung fragen'], ['🔎', 'Drei Berufe in meinem Feld suchen'], ['🏪', 'Zwei Betriebe in meiner Nähe für ein Praktikum suchen'], ['🎬', 'Ein Video über einen Arbeitstag anschauen'], ['💬', 'Jemanden aus dem Beruf ausfragen']];

// ---------------------------------------------------------------- Inhalte Kapitel 4
const EINDRUCK = [['⏰', 'Pünktlich', '10 Minuten früher da'], ['🙂', 'Freundlich', 'grüßen, Blickkontakt, lächeln'], ['❓', 'Interessiert', 'zuhören, eine Frage stellen']];
const BETRIEBE = [['🥖', 'Bäckerei'], ['🔧', 'Autowerkstatt'], ['🌳', 'Gärtnerei'], ['🏨', 'Hotel'], ['🧸', 'Kindertagesstätte'], ['🔌', 'Elektrofirma']];
const KANN_GUT = ['mit den Händen arbeiten', 'mit Menschen reden', 'Ideen haben', 'mit Technik umgehen', 'mit Tieren und Pflanzen', 'ordentlich arbeiten', 'mehrere Sprachen sprechen'];
const FRAGEN = ['Wie sieht hier ein normaler Tag aus?', 'Was soll ich anziehen?', 'Um wie viel Uhr fange ich an?', 'Was gefällt Ihnen an Ihrem Beruf?'];
// Telefon-Karten: [Betrieb, Name, Tag, Uhrzeit, mitbringen]
const TELEFON = [
  ['Bäckerei Thill', 'Frau Kremer', 'Dienstag', '6:30 Uhr', 'feste Schuhe'],
  ['Gärtnerei Schmit', 'Herr Lopes', 'Donnerstag', '7:45 Uhr', 'eine Regenjacke'],
  ['Autowerkstatt Meyer', 'Frau Hoffmann', 'Montag', '8:15 Uhr', 'eine alte Hose'],
  ['Hotel Bellevue', 'Herr Da Silva', 'Mittwoch', '13:30 Uhr', 'den Ausweis'],
];
const NACHFRAGEN = ['Können Sie das bitte wiederholen?', 'Wie schreibt man den Namen?', 'Habe ich richtig verstanden: Dienstag um halb sieben?', 'Etwas langsamer, bitte.'];
const ABLAUF = [['⏰', 'Pünktlich da sein, Handy aus'], ['👋', 'Grüßen und Blickkontakt'], ['🗣️', 'Drei Sätze über mich'], ['❓', 'Eine Frage stellen'], ['🙏', 'Danke sagen und verabschieden']];
const ABLAUF_MIX = [2, 4, 0, 3, 1];
const HELFER = [['🧑‍🏫', 'Klassenlehrer/in'], ['🧡', 'SePAS'], ['👨‍👩‍👧', 'Familie'], ['⚽', 'Trainer/in'], ['👫', 'Freunde'], ['🧑‍🔧', 'jemand aus dem Beruf']];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const ZUK_CSS = `
table.tab { width: 100%; border-collapse: collapse; flex: none; }
table.tab th { font: 700 8pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; }
table.tab th .e { display: block; font-size: 12pt; }
table.tab td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1.5mm; font-size: 10.3pt; }
table.tab td.n { width: 6mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.tab td.e { width: 8mm; font-size: 13pt; text-align: center; }
table.tab td.c { width: 13mm; text-align: center; } table.tab td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
table.tab td.z { width: 17mm; text-align: center; } table.tab td.z i { display: inline-block; width: 12mm; height: 7.5mm; border: 0.45mm solid var(--k); border-radius: 1.6mm; background: #fff; }
table.tab td.g { width: 24mm; text-align: center; white-space: nowrap; font-family: 'Noto Color Emoji'; font-size: 12pt; letter-spacing: 1.2mm; }
table.tab tr.summe td { border-top: 0.6mm solid var(--k); font: 700 10pt 'Bricolage'; color: var(--k); }
.bunt3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.bunt3 > div { border-radius: 3.5mm; padding: 3mm; display: grid; gap: 1mm; color: #fff; align-content: start; }
.bunt3 .sn { font: 700 20pt/1 'Bricolage'; opacity: .85; } .bunt3 .e { font-size: 16pt; }
.bunt3 b { font: 700 12pt 'Bricolage'; } .bunt3 .t { font-size: 9.6pt; }
.felder6 { display: grid; grid-template-columns: repeat(6, 1fr); gap: 2mm; flex: none; }
.felder6 > div { border-radius: 3mm; padding: 2mm 1.5mm; display: grid; justify-items: center; text-align: center; gap: .5mm; color: #fff; font-size: 8.6pt; align-content: start; }
.felder6 .e { font-size: 17pt; line-height: 1.1; } .felder6 b { font: 700 11pt 'Bricolage'; }
.felder6 i { width: 6mm; height: 6mm; border: 0.5mm solid #fff; border-radius: 50%; background: rgba(255,255,255,.25); margin-top: .5mm; }
.mass2 { display: grid; grid-template-columns: auto 1fr 1fr 1fr; gap: 2mm 4mm; align-items: center; background: var(--kz); border-radius: 3.5mm; padding: 3mm 4mm; flex: none; }
.mass2 .k { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .05em; text-align: center; }
.mass2 b { font: 700 11.5pt 'Bricolage'; } .mass2 .e { font-size: 14pt; }
.mass2 .z { display: flex; align-items: center; gap: 2mm; justify-content: center; font-size: 10pt; color: var(--leise); }
.mass2 .z i { width: 16mm; height: 9mm; border: 0.45mm solid var(--k); border-radius: 2mm; background: #fff; display: inline-block; }
.kreis3 { display: flex; flex-wrap: wrap; gap: 2mm; flex: none; }
.kreis3 span { border: 0.4mm solid var(--km); border-radius: 99px; padding: 1.2mm 3.5mm; font-weight: 700; font-size: 10.5pt; background: #fff; }
.zeile2 { display: grid; grid-template-columns: 30mm 1fr; gap: 3mm; align-items: center; background: var(--kz); border-radius: 3mm; padding: 2mm 3mm; flex: none; }
.zeile2 > b { font: 700 11pt 'Bricolage'; color: var(--k); }
.merk { background: var(--k); color: #fff; border-radius: 3.5mm; padding: 2.5mm 4mm; font: 700 13pt 'Bricolage'; text-align: center; flex: none; }
.treppe2 { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.treppe2 > div { border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; gap: 1.2mm; align-content: start; }
.treppe2 .zt { font: 700 10.5pt 'Bricolage'; color: var(--k); display: flex; gap: 1.5mm; align-items: center; }
.treppe2 .zt .e { font-size: 15pt; }
.treppe2 .st { display: grid; grid-template-columns: 9mm 1fr; gap: 2mm; align-items: center; font-size: 9.8pt; }
.treppe2 .st i { width: 8mm; height: 7mm; border: 0.45mm solid var(--k); border-radius: 1.6mm; background: #fff; }
.punkte { display: flex; gap: 1.6mm; } .punkte span { width: 7mm; height: 7mm; border: 0.45mm solid var(--k); border-radius: 50%; display: grid; place-items: center; font: 700 9.5pt 'Bricolage'; color: var(--k); background: #fff; }
.eintritt { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.eintritt > div { border-radius: 3.5mm; padding: 3mm; display: grid; gap: 1.5mm; align-content: start; }
.eintritt b { font: 700 12pt 'Bricolage'; } .eintritt span.t { font-size: 9.8pt; }
.notiz { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.notiz > div { background: #fffbe6; border: 0.4mm solid #f6d39a; border-radius: 2mm; padding: 2.5mm 3mm; display: grid; gap: 1.5mm; box-shadow: 0.8mm 0.8mm 0 #f6d39a; }
.notiz b { font: 700 11pt 'Bricolage'; color: #a35f00; }
.notiz .f { display: grid; grid-template-columns: 22mm 1fr; align-items: end; font-size: 9.8pt; gap: 2mm; }
.notiz .f i { border-bottom: 0.3mm solid #c9b88a; height: 6mm; }
.notiz .ok { display: flex; justify-content: space-between; align-items: center; font-size: 9.5pt; font-weight: 700; color: #a35f00; }
.notiz .ok i { width: 12mm; height: 7mm; border: 0.45mm solid #a35f00; border-radius: 1.6mm; background: #fff; display: inline-block; }
.ablauf { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; flex: none; }
.ablauf > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 2mm; display: grid; justify-items: center; text-align: center; gap: 1mm; font-size: 9.3pt; font-weight: 700; }
.ablauf .e { font-size: 17pt; } .ablauf i { width: 8mm; height: 8mm; border: 0.5mm solid var(--k); border-radius: 50%; background: #fff; }
.postkarte { flex: 1 1 auto; min-height: 66mm; border: 0.6mm solid var(--k); border-radius: 3mm; display: grid; grid-template-columns: 1fr 52mm; overflow: hidden; }
.postkarte .bildf { border-right: 0.4mm dashed var(--km); position: relative; }
.postkarte .bildf span { position: absolute; top: 2.5mm; left: 3mm; font-size: 9.5pt; color: var(--leise); }
.postkarte .rechts { padding: 3mm; display: grid; align-content: start; gap: 1.6mm; font-size: 9.5pt; }
.postkarte .marke { justify-self: end; width: 16mm; height: 19mm; border: 0.4mm dashed var(--k); border-radius: 1mm; display: grid; place-items: center; font-family: 'Noto Color Emoji'; font-size: 16pt; }
.postkarte .l { border-bottom: 0.3mm solid var(--linie); height: 6mm; }
.pass { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.pass > div { border: 0.5mm solid var(--km); border-radius: 4mm; padding: 3mm 3.5mm; display: grid; gap: 2mm; align-content: start; }
.pass h3 { font-size: 12pt; color: var(--k); display: flex; gap: 2mm; align-items: center; }
.pass .kreis3 { gap: 1.2mm; } .pass .kreis3 span { font-size: 8.6pt; padding: .6mm 2.2mm; }
.pass .icons { display: flex; flex-wrap: wrap; gap: 2mm; }
.pass .icons span { display: grid; justify-items: center; font-size: 8pt; font-weight: 700; border: 0.4mm solid var(--km); border-radius: 2.5mm; padding: 1mm 1.5mm; min-width: 15mm; }
.pass .icons .e { font-size: 15pt; }
`;

// ---------------------------------------------------------------- Grafiken
// Kritzel-Karte: fünf zufällige, aber feste Striche
function kritzelSvg(n) {
  const L = [
    ['M10 60 Q30 10 50 50 T90 40', 'M20 80 L40 70', 'M60 75 Q70 90 85 78', 'M15 25 Q25 15 35 25', 'M70 15 L80 30'],
    ['M15 50 C25 20 45 20 50 50', 'M50 50 C55 80 80 80 85 50', 'M30 85 L70 85', 'M45 15 L55 15', 'M20 30 Q30 40 20 45'],
    ['M50 15 L50 55', 'M30 35 Q50 60 70 35', 'M20 80 Q50 65 80 80', 'M12 15 L25 22', 'M78 18 Q88 25 80 32'],
    ['M15 75 Q35 30 55 75', 'M55 75 Q70 45 88 70', 'M30 20 Q50 5 70 20', 'M45 45 L52 52', 'M10 40 L18 40'],
    ['M20 20 L80 80', 'M80 20 Q60 40 75 55', 'M15 70 Q25 60 35 70', 'M50 10 Q60 25 50 35', 'M65 85 L85 85'],
    ['M30 30 Q50 10 70 30 Q90 50 70 70', 'M20 60 L35 55', 'M40 85 Q50 75 60 85', 'M10 15 Q15 5 22 12', 'M85 85 L90 75'],
  ][n % 6];
  return `<svg viewBox="0 0 100 100" style="width:100%;height:100%">${L.map((d) => `<path d="${d}" fill="none" stroke="#1b2233" stroke-width="2.4" stroke-linecap="round"/>`).join('')}</svg>`;
}
// Ball-Staffel: Kreis mit Ball-Weg
function staffelSvg() {
  let s = '<svg viewBox="0 0 120 86">';
  const n = 7, c = [60, 43], r = 32;
  const pts = Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos((i * 2 * Math.PI) / n - Math.PI / 2), c[1] + r * Math.sin((i * 2 * Math.PI) / n - Math.PI / 2)]);
  const ord = [0, 3, 6, 2, 5, 1, 4];
  s += `<path d="${ord.map((k, i) => (i ? 'L' : 'M') + pts[k][0].toFixed(1) + ' ' + pts[k][1].toFixed(1)).join(' ')}" fill="none" stroke="#a6dfd1" stroke-width="1.4" stroke-dasharray="3 2"/>`;
  pts.forEach(([x, y], i) => { s += `<circle cx="${x}" cy="${y}" r="6.5" fill="#dcf2ec" stroke="#0e8a73" stroke-width="1.2"/><text x="${x}" y="${y + 3}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="8" fill="#0b6b59">${ord.indexOf(i) + 1}</text>`; });
  s += `<text x="${c[0]}" y="${c[1] + 5}" text-anchor="middle" font-size="14" font-family="Noto Color Emoji">⚽</text>`;
  return s + '</svg>';
}

// ---------------------------------------------------------------- kleine Bausteine
const kreisEin = (l) => `<div class="kreis3">${l.map((x) => `<span>${esc(x)}</span>`).join('')}</div>`;
const bunt = (l, farben) => `<div class="bunt3">${l.map(([e, t, b], i) => `<div style="background:${farben[i]}"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b>${b ? `<span class="t">${esc(b)}</span>` : ''}</div>`).join('')}</div>`;
const merk = (t) => `<div class="merk">${t}</div>`;
const felder6 = (mitKreis = false) => `<div class="felder6">${FELDER.map(([e, t, b, f]) => `<div style="background:${f}"><span class="e">${e}</span><b>${t}</b><span>${b}</span>${mitKreis ? '<i></i>' : ''}</div>`).join('')}</div>`;
const gesichter = '😀 😐 🙁';

// ---------------------------------------------------------------- Heft
function heft() {
  zuruecksetzen();
  const s = [];
  s.push(deckel('Stärken entdecken, Ziele planen, Berufe ausprobieren und sich gut vorstellen', [['i:u-jana', 80], ['g:u-yusuf', 80], ['i:u-nele', 60], ['a:u-sami', 80], ['n:u-ines', 80], ['u:u-tom', 82]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Jeder Mensch kann etwas gut, nicht nur in der Schule. Für einen Beruf zählen nicht nur Noten. In diesem Kapitel lauft ihr durch die Stärken-Ecken, probiert sechs Stationen aus und findet zu jeder Stärke viele Berufe. Am Ende kennst du ein oder zwei Felder, die zu dir passen.', [
    ['1.1', 'Die Stärken-Ecken', meta(['uhr', '15 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['1.2', 'Der Stärken-Parcours', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['1.3', 'Das Berufe-Netz', meta(['uhr', '20 Min'], ['gruppe', 'zu viert'])],
    ['1.4', 'Mein Stolz-Moment', meta(['uhr', '10 Min'], ['allein', 'allein'])],
  ], 'Was kann ich gut, und wohin kann mich das bringen?', 'i:k3-kopf'));

  s.push(seite(1, `
    ${ueb('1.1', 'Die Stärken-Ecken', meta(['uhr', '15 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Stärken lassen sich in sechs Felder ordnen. Im Raum hängt für jedes Feld ein Schild. Ihr lauft sechs Runden.</p>
    ${felder6()}
    ${aktion('raum', 'So geht es', ['Eure Lehrerin oder euer Lehrer liest eine Frage und sechs Antworten vor. Jede Antwort gehört zu einer Ecke.', 'Geh in die Ecke, die am besten zu dir passt. Es gibt kein Richtig und kein Falsch.', 'Schau dich um: Wer steht noch bei dir? Mach dann ein Kreuz in der Tabelle.', 'Nach sechs Runden zählst du: In welcher Ecke warst du am häufigsten?'])}
    <table class="tab"><thead><tr><th></th><th style="text-align:left">Runde</th>${FELDER.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${ECKEN.map(([f], i) => `<tr><td class="n">${i + 1}</td><td>${esc(f)}</td>${FELDER.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
      <tr class="summe"><td></td><td>So oft war ich hier:</td>${FELDER.map(() => '<td class="z" style="width:13mm"><i style="width:9mm"></i></td>').join('')}</tr>
    </tbody></table>
    ${wissen('Die meisten Menschen haben Stärken in mehr als einem Feld. <b>Du musst nicht in allem gut sein. Ein oder zwei Felder reichen.</b> Und: Deine Stärken zeigen sich auch außerhalb der Schule, zu Hause, im Verein, bei Freunden.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('i:k3-talent', 32), 'Ich war viermal bei Menschen!', 14)}
      ${sprecher(peep('i:k3-turm', 36), 'Und ich bei Hände und Technik.', 16)}
    </div>
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Der Stärken-Parcours', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Sechs Stationen, sechs Felder. Weißt du vorher, was dir liegt? Oder überrascht dich eine Station?</p>
    <div class="ankreuzen umbruch"><b style="color:#a35f00">Deine Vorhersage: Am meisten Spaß macht mir …</b>${FELDER.map(([e, t]) => `<span><i></i> ${e} ${t}</span>`).join('')}</div>
    ${aktion('gruppe', 'So geht es (Gruppen zu dritt oder viert)', ['Jede Gruppe startet an einer anderen Station. Auf der Stations-Karte steht die Aufgabe.', 'Ihr habt fünf Minuten. Dann klingelt es, und ihr geht zur nächsten Station.', 'Nach jeder Station: Kreis ein Gesicht ein. Und kreuz an, ob es dir leicht fiel.'])}
    <table class="tab"><thead><tr><th></th><th></th><th style="text-align:left">Station</th><th><span class="e">💛</span>gern?</th><th><span class="e">🍃</span>leicht?</th></tr></thead><tbody>
      ${PARCOURS.map(([k, t, a], i) => { const [e, f] = feldVon(k); return `<tr><td class="n">${i + 1}</td><td class="e">${e}</td><td><b>${t} (${f}):</b> ${esc(a)}</td><td class="g">${gesichter}</td><td class="c"><i></i></td></tr>`; }).join('')}
    </tbody></table>
    <div class="ankreuzen umbruch"><b>Am meisten Spaß hat mir gemacht:</b>${FELDER.map(([e, t]) => `<span><i></i> ${e} ${t}</span>`).join('')}</div>
    ${ankreuzen('Meine Vorhersage hat gestimmt:', ['ja', 'fast', 'nein, ich bin überrascht'])}
    ${wissen('Drei Spuren führen zu deinen Stärken. <b>Gern:</b> Was mache ich, ohne dass es jemand verlangt? <b>Leicht:</b> Was fällt mir leichter als anderen? <b>Gefragt:</b> Wofür fragen mich andere um Hilfe? Ausprobieren zeigt oft mehr als langes Nachdenken.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('u:k2-stab', 40), 'Kresse säen hat mir richtig Spaß gemacht. Das hätte ich nie gedacht!', 20)}</div>
  `));

  s.push(seite(1, `
    ${ueb('1.3', 'Das Berufe-Netz', meta(['uhr', '20 Min'], ['gruppe', 'zu viert']))}
    <p class="lead">Zu einer Stärke passt nicht nur ein Beruf. Wie viele findet ihr in drei Minuten?</p>
    ${aktion('karten', 'So geht es', ['Jede Gruppe bekommt eine Stärke-Karte und legt sie in die Mitte. Die 24 Berufe-Karten liegen offen auf dem Tisch.', 'Drei Minuten: Legt alle Berufe, zu denen die Stärke passt, wie ein Netz um die Karte herum.', 'Stellt euer Netz vor. Die anderen Gruppen dürfen einen Beruf dazulegen, wenn sie sagen, warum.', 'Zählt: Wie viele Berufe hat euer Netz?'])}
    <div class="zeile2"><b>Unsere Stärke</b>${kreisEin(STAERKE_KARTEN.map(([e, t]) => e + ' ' + t))}</div>
    ${teil('!', 'Kreis die Berufe ein, die in eurem Netz liegen.')}
    <div class="kraster">${BERUFE.map(([e, w, k]) => `<div><span class="e">${e}</span><span>${esc(w)}<small>${feldVon(k)[1]}</small></span><i style="border-radius:50%"></i></div>`).join('')}</div>
    <div class="ankreuzen">${feld('Unser Netz hat', 'Berufe', 14)}${feld('Das größte Netz in der Klasse hat', 'Berufe', 14)}</div>
    ${wissen('Deine Stärken zeigen eine <b>Richtung</b>, nicht den einen richtigen Beruf. Und fast jeder Beruf braucht mehrere Stärken: Eine Friseurin braucht geschickte Hände und Freude an Menschen. Stärken wachsen, wenn du sie übst.')}
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Mein Stolz-Moment', meta(['uhr', '10 Min'], ['allein', 'allein']))}
    <p class="lead">Manchmal vergessen wir, was wir schon alles geschafft haben. Diese kurze Reise im Kopf erinnert dich daran.</p>
    <div class="zwei" style="grid-template-columns:1fr 44mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Setz dich bequem hin. Augen zu oder Blick auf den Tisch. Atme ruhig ein und aus.', 'Denk an einen Moment, in dem dir etwas gut gelungen ist. Gern außerhalb der Schule.', 'Wo warst du? Was haben deine Hände gemacht? Wer war dabei?', 'Spür nach: Wie fühlt sich dieser Stolz im Körper an? Atme tief aus. Öffne die Augen.'])}
      ${peep('i:k1-ende', 56)}
    </div>
    ${ankreuzen('Mein Stolz-Moment war:', ['zu Hause', 'im Verein', 'mit Freunden', 'in der Schule'])}
    ${teil('!', 'Meine Stärken-Felder. Mal ein oder zwei Kreise aus.')}
    ${felder6(true)}
    ${teil('!', 'Welche Spur hat mich dahin geführt? Kreuz an.')}
    ${tickliste([['💛', 'gern: Ich mache es freiwillig.'], ['🍃', 'leicht: Es fällt mir leicht.'], ['🙋', 'gefragt: Andere fragen mich.']], 3)}
    ${merk('Du musst heute noch nicht wissen, was du später wirst. Eine Richtung reicht.')}
    <div style="flex:1"></div>
    ${check(['Ich kann Stärken nennen, die ich auch außerhalb der Schule zeige.', 'Ich weiß, welche ein oder zwei Felder zu mir passen.', 'Ich kann zu einer Stärke mehrere Berufe finden.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Ein Ziel ist der Anfang. Aber wie kommt man hin? In diesem Kapitel testet ihr mit einer Ball-Staffel, was ein klares Ziel bringt. Ihr legt Ziel-Treppen auf den Boden, lauft durch einen Hindernis-Parcours mit Wenn-dann-Plänen und übt, nach einem Rückschlag weiterzumachen.', [
    ['2.1', 'Die Ball-Staffel', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['2.2', 'Die Ziel-Treppe', meta(['uhr', '30 Min'], ['gruppe', 'zu viert'], ['raum', 'Raum'])],
    ['2.3', 'Der Hindernis-Parcours', meta(['uhr', '25 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
    ['2.4', 'Ein Schritt zur Seite', meta(['uhr', '10 Min'], ['klasse', 'Klasse'])],
  ], 'Wie erreiche ich ein Ziel, Schritt für Schritt?', 'i:k4-ziel'));

  s.push(seite(2, `
    ${ueb('2.1', 'Die Ball-Staffel', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Ein Ball wandert durch eure Gruppe. Jede Person muss ihn einmal berühren. Wie schnell schafft ihr das? Und was ändert ein klares Ziel?</p>
    ${vorhersage('Welche Gruppe wird in Runde 2 schneller?', ['die mit klarem Ziel', 'die ohne Ziel', 'beide gleich'])}
    <div class="zwei" style="grid-template-columns:1fr 46mm;align-items:center">
      ${aktion('ball', 'So geht es (zwei Gruppen)', ['Jede Gruppe steht im Kreis. Legt eine feste Reihenfolge fest: Wer bekommt den Ball nach wem?', '<b>Runde 1:</b> Beide Gruppen hören: „Gebt euer Bestes.“ Die Zeit wird gestoppt.', '<b>Runde 2:</b> Gruppe A bekommt ein klares Ziel: „Schafft es in … Sekunden.“ Gruppe B hört wieder: „Gebt euer Bestes.“', 'Vergleicht: Welche Gruppe hat sich mehr verbessert?'])}
      <div>${staffelSvg()}</div>
    </div>
    <div class="ankreuzen"><b>Unsere Gruppe:</b><span><i></i> A, mit klarem Ziel</span><span><i></i> B, ohne Ziel</span></div>
    <div class="mass2">
      <span></span><span class="k">Runde 1</span><span class="k">Runde 2</span><span class="k">schneller um</span>
      <span><span class="e">🅰️</span> <b>Gruppe A</b></span><span class="z"><i></i>Sek.</span><span class="z"><i></i>Sek.</span><span class="z"><i></i>Sek.</span>
      <span><span class="e">🅱️</span> <b>Gruppe B</b></span><span class="z"><i></i>Sek.</span><span class="z"><i></i>Sek.</span><span class="z"><i></i>Sek.</span>
    </div>
    ${wissen('In vielen Versuchen schafften Menschen mit einem klaren, etwas schweren Ziel mehr als mit „Gib dein Bestes“ (Locke und Latham, 2002). Ein klares Ziel sagt dem Kopf genau, wohin. <b>Ein klares Ziel sagt: was genau und bis wann.</b>')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('a:k2-sport', 46), 'Noch zwei Sekunden schneller, dann haben wir es!', 22)}</div>
  `));

  s.push(seite(2, `
    ${ueb('2.2', 'Die Ziel-Treppe', meta(['uhr', '30 Min'], ['gruppe', 'zu viert'], ['raum', 'Raum']))}
    <p class="lead">Ein großes Ziel wirkt oft wie ein Berg. Mit kleinen Stufen kommt man hinauf. <b>Groß denken, klein anfangen.</b></p>
    ${aktion('raum', 'So geht es', ['Jede Gruppe bekommt eine Ziel-Karte und vier Schritt-Karten, gemischt.', 'Legt die Schritte als Treppe auf den Boden: unten der erste, kleinste Schritt, oben das Ziel.', 'Geht die Treppe hinauf. Bei jeder Stufe liest eine Person den Schritt laut vor. Stimmt die Reihenfolge?', 'Tauscht die Karten mit einer anderen Gruppe. Neue Treppe.'])}
    ${teil(1, 'Zwei Treppen aus dem Spiel. Trag die Reihenfolge ein: 1 bis 4.')}
    <div class="treppe2">${TREPPEN.slice(0, 2).map(([e, z, st], j) => `<div><span class="zt"><span class="e">${e}</span>${esc(z)}</span>${MISCHUNG[j].map((k) => `<span class="st"><i></i>${esc(st[k])}</span>`).join('')}</div>`).join('')}</div>
    ${teil(2, 'Mein eigenes Ziel. Mach es klar.')}
    <div class="zeile2"><b>Was genau?</b>${kreisEin(ZIEL_WAS)}</div>
    <div class="zeile2"><b>Bis wann?</b>${kreisEin(ZIEL_WANN)}</div>
    <div class="satz"><span>🎯 Mein Ziel:</span><span class="l"></span></div>
    <div class="satz"><span>👣 Mein erster kleiner Schritt (heute oder morgen):</span><span class="l"></span></div>
    ${wissen('Der erste Schritt soll so klein sein, dass du ihn heute oder morgen machen kannst. Dann fängst du wirklich an. Jede Stufe, die du schaffst, macht Mut für die nächste.')}
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Der Hindernis-Parcours', meta(['uhr', '25 Min'], ['paar', 'zu zweit'], ['raum', 'Raum']))}
    <p class="lead">Auf dem Weg zum Ziel kommen fast immer Hindernisse. Wer vorher einen Plan hat, kommt drüber: <b>„Wenn …, dann …“</b></p>
    ${aktion('raum', 'So geht es', ['Quer durch den Raum liegen sechs Hindernis-Karten auf dem Boden. Am Ende liegt die Ziel-Karte.', 'Zu zweit geht ihr los. Vor jedem Hindernis bleibt ihr stehen. A liest es vor und sagt einen Plan: „Wenn …, dann …“', 'B prüft: Hat der Plan ein Wenn und ein Dann? Sagt er genau, was A tut? Wenn ja: Steigt über das Hindernis.', 'Beim nächsten Hindernis tauscht ihr. Wer ist zuerst am Ziel?'])}
    ${teil('!', 'Verbinde jedes Hindernis mit einem Plan, der passt.')}
    <div class="verbinden">
      <div class="vb-spalte stopp"><span class="vb-kopf">🚧 Wenn …</span>${HINDERNISSE.map(([e, t]) => `<span class="vb">${e} ${esc(t)}<i></i></span>`).join('')}</div>
      <div></div>
      <div class="vb-spalte weiter"><span class="vb-kopf">✅ … dann</span>${DANN_REIHE.map((k) => `<span class="vb"><i></i>${esc(DANN[k])}</span>`).join('')}</div>
    </div>
    ${wissen('Wer sich das Hindernis vorher vorstellt und einen Wenn-dann-Plan macht, erreicht Ziele deutlich öfter (Gollwitzer und Sheeran, 2006; Oettingen, 2014). Im schwierigen Moment ist der Plan schon da. <b>Klar, klein, Wenn-dann: So planst du ein Ziel.</b>')}
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Ein Schritt zur Seite', meta(['uhr', '10 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Rückschläge sind normal, auch bei Profis. Diese Übung macht mit dem Körper spürbar: Es geht weiter.</p>
    <div class="zwei" style="grid-template-columns:1fr 44mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Alle stehen in einer Reihe. Eure Lehrerin oder euer Lehrer liest einen Rückschlag vor.', 'Mach einen großen Schritt zur Seite, nicht nach hinten.', 'Atme lang aus, wie durch einen Strohhalm. Sag leise: „Das ist ärgerlich. Aber es ist nicht das Ende.“', 'Frag laut: „Was ist mein nächster kleiner Schritt?“ Dann mach einen Schritt nach vorn.'])}
      ${peep('i:k3-nochnicht', 54)}
    </div>
    <div class="ideen"><span class="lab">Rückschläge</span>${RUECKSCHLAEGE.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    ${ankreuzen('Nach der Übung fühle ich mich:', ['stärker', 'gleich', 'schwächer'])}
    ${teil('!', 'Was hilft mir nach einem Rückschlag? Kreuz zwei an.')}
    ${tickliste([['🌬️', 'lang ausatmen'], ['👣', 'den nächsten kleinen Schritt suchen'], ['🗣️', 'mit jemandem reden'], ['🔁', 'es noch einmal versuchen'], ['🚶', 'kurz rausgehen, dann weiter'], ['💪', 'an etwas denken, das ich geschafft habe']], 2)}
    ${merk('Ein Rückschlag ist ein Schritt zur Seite, nicht das Ende.')}
    <div style="flex:1"></div>
    ${check(['Ich kann ein Ziel klar sagen: was genau und bis wann.', 'Ich kann ein großes Ziel in kleine Schritte teilen.', 'Ich kann für ein Hindernis einen Wenn-dann-Plan machen.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Es gibt sehr viele Berufe. Der Name sagt aber wenig darüber, was man den ganzen Tag tut. In diesem Kapitel spielt ihr Berufe ohne Worte, testet, ob ihr einen Beruf am Namen erkennt, und übt im Rollenspiel den ersten Tag im Praktikum. Am Ende schreibst du eine Postkarte aus deinem Arbeitstag.', [
    ['3.1', 'Berufe-Pantomime', meta(['uhr', '20 Min'], ['klasse', 'Klasse'])],
    ['3.2', 'Name oder Alltag?', meta(['uhr', '20 Min'], ['klasse', 'Klasse'])],
    ['3.3', 'Der erste Tag im Praktikum', meta(['uhr', '30 Min'], ['paar', 'zu zweit'])],
    ['3.4', 'Meine Arbeits-Postkarte', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Welche Berufe gibt es, und welcher passt zu mir?', 'u:k3-kopf'));

  s.push(seite(3, `
    ${ueb('3.1', 'Berufe-Pantomime', meta(['uhr', '20 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Ein Beruf ohne Worte: Was tut man dort mit den Händen, mit dem Körper? Die Klasse rät.</p>
    ${aktion('karten', 'So geht es', ['Zu zweit zieht ihr eine Berufe-Karte. Lest leise, was man in dem Beruf tut.', 'Ihr spielt es 30 Sekunden lang vor, ganz ohne Worte.', 'Die Klasse rät zuerst das Feld, dann den Beruf. Wer richtig rät, spielt als Nächstes.'])}
    <div class="ankreuzen">${feld('Wir haben erraten:', 'Berufe', 14)}${feld('Am schnellsten ging:', '', 40)}</div>
    ${teil('!', 'Berufsfelder. Kreuz die Felder an, die dich interessieren.')}
    <div class="kraster" style="grid-template-columns:repeat(2,minmax(0,1fr))">${BERUFSFELDER.map(([e, t]) => `<div><span class="e">${e}</span><span>${esc(t)}</span><i></i></div>`).join('')}</div>
    ${wissen('Es gibt Hunderte Berufe. Man ordnet sie in Felder. In jedem Feld gibt es viele Berufe. <b>Schau zuerst, welches Feld dich interessiert. Dann schau dir die Berufe darin an.</b>')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('i:k4-auktion', 46), 'Er schiebt etwas in den Ofen! Bäcker?', 22)}
      ${sprecher(peep('u:k1-name', 46), 'Fast! Er verziert danach eine Torte.', 22)}
    </div>
  `));

  s.push(seite(3, `
    ${ueb('3.2', 'Name oder Alltag?', meta(['uhr', '20 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Kannst du am Namen eines Berufs erkennen, ob er zu dir passt? Ein Experiment in zwei Runden.</p>
    ${vorhersage('Wie viele meiner Urteile ändern sich in Runde 2?', ['keins', 'ein oder zwei', 'drei oder mehr'])}
    ${aktion('klasse', 'So geht es', ['<b>Runde 1:</b> Eure Lehrerin oder euer Lehrer nennt nur den Namen. Du hast drei Sekunden: Daumen hoch oder runter? Kreuz an.', '<b>Runde 2:</b> Jetzt hörst du, wie ein normaler Arbeitstag aussieht. Entscheide noch einmal.', 'Zähl: Bei wie vielen Berufen hast du deine Meinung geändert?'])}
    <table class="tab"><thead><tr><th></th><th></th><th style="text-align:left">Beruf</th><th><span class="e">🏷️</span>Runde 1: nur Name</th><th><span class="e">☀️</span>Runde 2: Arbeitstag</th><th><span class="e">🔄</span>geändert?</th></tr></thead><tbody>
      ${ALLTAG.map(([e, t], i) => `<tr><td class="n">${i + 1}</td><td class="e">${e}</td><td><b>${t}</b></td><td class="g">👍 👎</td><td class="g">👍 👎</td><td class="c"><i></i></td></tr>`).join('')}
    </tbody></table>
    <div class="ankreuzen">${feld('So viele Urteile habe ich geändert:', 'von 6', 14)}</div>
    ${teil('!', 'Was ist mir bei der Arbeit wichtig? Kreuz an.')}
    ${tickliste([['🌤️', 'draußen arbeiten'], ['🏢', 'drinnen arbeiten'], ['👥', 'im Team'], ['🧍', 'eher allein'], ['🌅', 'früh anfangen'], ['🌙', 'später anfangen'], ['🧤', 'mit den Händen'], ['💻', 'am Computer'], ['🗣️', 'mit Kunden reden']], 3)}
    ${wissen('Der Name eines Berufs sagt wenig. Wichtig ist, was du den ganzen Tag tust: drinnen oder draußen, allein oder mit Menschen, früh oder spät. <b>Frag immer: Wie sieht ein normaler Arbeitstag aus?</b>')}
  `));

  s.push(seite(3, `
    ${ueb('3.3', 'Der erste Tag im Praktikum', meta(['uhr', '30 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Im Praktikum (Stage) arbeitest du ein paar Tage in einem Betrieb mit. Am ersten Tag ist vieles neu. Vier Regeln helfen.</p>
    <div class="kraster">${PRAKTIKUM_REGELN.map(([e, t]) => `<div style="grid-template-columns:auto 1fr"><span class="e">${e}</span><span>${t}</span></div>`).join('')}</div>
    ${aktion('karten', 'Das Rollenspiel zu zweit', ['B spielt die Chefin oder den Chef und sagt den Satz von der Karte. A ist im Praktikum.', 'A zieht eine Szenen-Karte und reagiert. Welche Regel hilft hier?', 'B antwortet freundlich. Dann tauscht ihr. Am Ende spielen zwei Paare ihre Szene der Klasse vor.'])}
    <table class="tab"><thead><tr><th></th><th></th><th style="text-align:left">Szene</th>${PRAKTIKUM_REGELN.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${PRAKTIKUM.map(([e, t], i) => `<tr><td class="n">${i + 1}</td><td class="e">${e}</td><td>${esc(t)}</td>${PRAKTIKUM_REGELN.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${wissen('<b>Jedes Praktikum zeigt dir etwas, auch wenn der Beruf nicht passt.</b> „Passt nicht“ ist ein gutes Ergebnis. In Luxemburg lernen viele ihren Beruf in einer <b>Lehre</b>: Du arbeitest in einem Betrieb und lernst in der Schule. Am Ende gibt es zum Beispiel ein <b>CCP</b> oder ein <b>DAP</b>. Welcher Weg zu dir passt, klärst du mit der Beratung in deiner Schule.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('u:k3-mut', 40), 'Entschuldigung, mir ist ein Glas runtergefallen. Wo ist der Besen?', 20)}
      ${sprecher(peep('u:k3-hilfe', 50), 'Danke, dass du es gleich sagst. Das passiert jedem.', 24)}
    </div>
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Meine Arbeits-Postkarte', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Eine kurze Reise im Kopf. Es geht nicht um den perfekten Beruf. Es geht darum, was dir gefällt.</p>
    ${aktion('herz', 'So geht es', ['Setz dich bequem hin, Augen zu. Eure Lehrerin oder euer Lehrer liest langsam vor.', 'Stell dir vor: Es ist Morgen. Du gehst zur Arbeit. Wohin? Was machen deine Hände? Wer ist bei dir?', 'Der Tag ist vorbei. Wie fühlst du dich? Atme tief aus und öffne die Augen.', 'Mal ein Bild von deinem Arbeitstag auf die Postkarte. Kreuz rechts an, was passt.'])}
    <div class="postkarte"><div class="bildf"><span>${ic('stift')} Mein Arbeitstag</span></div>
      <div class="rechts"><span class="marke">⭐</span><b style="color:var(--k)">Grüße aus meinem Arbeitstag!</b>
        ${['🌤️ draußen', '🏢 drinnen', '👥 mit Menschen', '🐾 mit Tieren', '🧤 mit den Händen', '💻 am Computer'].map((t) => `<span style="display:flex;gap:1.5mm;align-items:center"><i style="width:4.6mm;height:4.6mm;border:0.45mm solid var(--k);border-radius:1.2mm;display:inline-block"></i>${t}</span>`).join('')}</div></div>
    ${teil('!', 'Mein nächster Schritt. Kreuz einen an.')}
    ${tickliste(NAECHSTER, 2)}
    ${check(['Ich kann ein paar Berufsfelder nennen.', 'Ich frage, wie ein normaler Arbeitstag aussieht.', 'Ich weiß, was mir im Praktikum hilft und wo ich Beratung bekomme.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Ob im Praktikum oder in einem Gespräch: Der erste Eindruck zählt. Du musst nicht perfekt sein. In diesem Kapitel testet ihr, was fünf Sekunden ausmachen, stellt euch im Karussell immer wieder vor und telefoniert Rücken an Rücken. Zum Schluss übt ihr, ruhig zu bleiben, bevor es losgeht.', [
    ['4.1', 'Fünf Sekunden an der Tür', meta(['uhr', '20 Min'], ['klasse', 'Klasse'])],
    ['4.2', 'Das Vorstellungs-Karussell', meta(['uhr', '30 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['4.3', 'Telefon Rücken an Rücken', meta(['uhr', '25 Min'], ['paar', 'zu zweit'])],
    ['4.4', 'Im Wartezimmer', meta(['uhr', '12 Min'], ['klasse', 'Klasse'])],
  ], 'Wie stelle ich mich gut vor?', 'n:k3-kopf'));

  s.push(seite(4, `
    ${ueb('4.1', 'Fünf Sekunden an der Tür', meta(['uhr', '20 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Zwei Personen kommen zur Tür herein. Beide sagen genau dieselben Worte. Macht das trotzdem einen Unterschied?</p>
    ${vorhersage('Bekommen A und B verschiedene Punkte?', ['ja, sehr', 'ein bisschen', 'nein, gleich'])}
    <div class="eintritt">
      <div style="background:#f3f5f8"><b>🚪 Auftritt A</b><span class="t">Kommt ohne Klopfen herein, Hände in den Taschen, schaut aufs Handy. Sagt leise: „Ich komme wegen dem Praktikum.“</span><div class="punkte">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div></div>
      <div style="background:var(--kz)"><b>🚪 Auftritt B</b><span class="t">Klopft, wartet, schaut die Person an, lächelt. Sagt deutlich: „Guten Tag. Ich komme wegen dem Praktikum.“</span><div class="punkte">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div></div>
    </div>
    ${aktion('klasse', 'So geht es', ['Zwei Freiwillige spielen A und B. Die Klasse schaut nur fünf Sekunden zu.', 'Kreis Punkte ein: Würdest du diese Person ins Praktikum nehmen? 1 = nein, 5 = sofort.', 'Dann übt jede Person Auftritt B an der Klassentür: klopfen, grüßen, Blickkontakt. Ein Partner gibt Daumen hoch.'])}
    ${teil('!', 'Was zählt am meisten? Drei Dinge.')}
    ${bunt(EINDRUCK, ['#5a4fcf', '#0e8a73', '#e08a0b'])}
    ${wissen('Menschen bilden sich in wenigen Sekunden einen ersten Eindruck, oft schon in einem Augenblick (Willis und Todorov, 2006). Die gute Nachricht: Du kannst ihn üben. <b>Pünktlich, freundlich, interessiert: Das zählt mehr als perfekte Sätze.</b>')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('u:k1-winken', 40), 'Guten Tag! Ich bin Mateo.', 20)}</div>
  `));

  s.push(seite(4, `
    ${ueb('4.2', 'Das Vorstellungs-Karussell', meta(['uhr', '30 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Eine gute Vorstellung hat drei Teile: <b>Grüßen, drei Sätze, eine Frage.</b> Bau zuerst deine Sätze. Dann übst du sie im Karussell, immer wieder.</p>
    <div class="zeile2"><b>👋 Grüßen</b>${kreisEin(['Guten Tag.', 'Moien.', 'Bonjour.'])}</div>
    <div class="zeile2"><b>🗣️ Satz 1</b><div class="satz" style="font-size:10.5pt"><span>Ich heiße</span><span class="l"></span><span>und bin</span><span class="l" style="flex:0 0 14mm"></span><span>Jahre alt.</span></div></div>
    <div class="zeile2"><b>🗣️ Satz 2: Ich kann gut …</b>${kreisEin(KANN_GUT)}</div>
    <div class="zeile2"><b>🗣️ Satz 3</b><span style="font-weight:700">„Ich möchte sehen, wie ein Arbeitstag bei Ihnen aussieht.“</span></div>
    <div class="zeile2"><b>❓ Meine Frage</b>${kreisEin(FRAGEN)}</div>
    ${aktion('raum', 'So geht das Karussell', ['Zwei Kreise, immer zwei stehen sich gegenüber. Außen hält eine Betriebs-Karte: Bäckerei, Hotel, Gärtnerei …', 'Innen stellt sich vor: grüßen, drei Sätze, eine Frage. Außen antwortet kurz und hakt ab.', 'Nach einer Minute geht der Außenkreis einen Platz weiter. Nach vier Runden tauscht ihr die Kreise.'])}
    <table class="tab"><thead><tr><th style="text-align:left">Für außen: Hat die Person das gemacht?</th><th><span class="e">👀</span>Blickkontakt</th><th><span class="e">🗣️</span>drei Sätze</th><th><span class="e">❓</span>eine Frage</th><th><span class="e">📊</span>meine Sicherheit 1–10</th></tr></thead><tbody>
      ${['Runde 1', 'Runde 2', 'Runde 3', 'Runde 4'].map((r) => `<tr><td><b>${r}</b></td><td class="c"><i></i></td><td class="c"><i></i></td><td class="c"><i></i></td><td class="z"><i></i></td></tr>`).join('')}
    </tbody></table>
  `));

  s.push(seite(4, `
    ${ueb('4.3', 'Telefon Rücken an Rücken', meta(['uhr', '25 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Am Telefon siehst du niemanden. Namen und Uhrzeiten rauschen schnell vorbei. Schreibst du mehr richtig auf, wenn du nachfragst?</p>
    ${vorhersage('Mit Nachfragen schreibe ich …', ['mehr richtig auf', 'gleich viel', 'weniger richtig auf'])}
    ${aktion('paar', 'So geht es', ['Setzt euch Rücken an Rücken. B hat eine Telefon-Karte und spielt den Betrieb. B spricht schnell.', 'A ruft an: „Guten Tag, hier ist … Ich rufe wegen eines Praktikums an.“ B sagt Name, Tag, Uhrzeit und was A mitbringen soll.', '<b>Anruf 1:</b> A darf nicht nachfragen, nur aufschreiben. <b>Anruf 2:</b> neue Karte. A soll nachfragen.', 'B prüft mit der Karte: Wie viel stimmt? Dann tauscht ihr.'])}
    <div class="notiz">${['Anruf 1: ohne Nachfragen', 'Anruf 2: mit Nachfragen'].map((t) => `<div><b>📝 ${t}</b>${['Name', 'Tag', 'Uhrzeit', 'mitbringen'].map((f) => `<span class="f"><span>${f}:</span><i></i></span>`).join('')}<span class="ok">richtig: <span><i></i> von 4</span></span></div>`).join('')}</div>
    ${teil('!', 'Nachfrage-Sätze. Kreuz zwei an, die du benutzen willst.')}
    ${tickliste(NACHFRAGEN.map((t) => ['☎️', '„' + t + '“']), 2)}
    ${wissen('<b>Nachfragen ist höflich und klug.</b> Der Betrieb will, dass du pünktlich am richtigen Ort bist. Lass dir Namen und Uhrzeiten wiederholen und schreib sie sofort auf. Am Ende sagst du die wichtigsten Infos noch einmal: „Also Dienstag um halb sieben bei Frau Kremer.“')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('i:k2-kompass', 36), 'Können Sie die Uhrzeit bitte wiederholen?', 18)}
      ${sprecher(peep('n:k3-lesen', 36), 'Gern. Um halb sieben.', 18)}
    </div>
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Im Wartezimmer', meta(['uhr', '12 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Vor einem Gespräch klopft bei fast allen das Herz. Die Menschen im Betrieb wissen das. Erst bringt ihr den Ablauf in Ordnung, dann übt ihr Ruhe.</p>
    ${aktion('karten', 'Die Menschen-Kette', ['Fünf Freiwillige bekommen je eine Ablauf-Karte und stellen sich vor die Klasse, durcheinander.', 'Die Klasse sagt, wer wohin muss, bis der Ablauf stimmt. Dann liest die Kette ihn laut vor.'])}
    ${teil('!', 'Trag die richtige Reihenfolge ein: 1 bis 5.')}
    <div class="ablauf">${ABLAUF_MIX.map((k) => `<div><span class="e">${ABLAUF[k][0]}</span><span>${esc(ABLAUF[k][1])}</span><i></i></div>`).join('')}</div>
    <div class="zwei" style="grid-template-columns:1fr 44mm;align-items:center">
      ${aktion('herz', 'Der Wartezimmer-Atem', ['Setz dich aufrecht hin. Beide Füße fest auf den Boden. Spür, wie der Stuhl dich trägt.', 'Atme ruhig durch die Nase ein. Atme lang aus, wie durch einen Strohhalm. Dreimal.', 'Lass die Schultern sinken, die Hände locker. Sag dir innerlich: „Ich bin aufgeregt. Das ist okay. Ich kenne meine drei Sätze.“'])}
      ${peep('a:k3-nichts', 50)}
    </div>
    ${ankreuzen('Nach der Übung fühle ich mich:', ['ruhiger', 'gleich', 'unruhiger'])}
    <div style="flex:1"></div>
    ${check(['Ich kann mich mit drei Sätzen vorstellen.', 'Ich kann im Gespräch und am Telefon nachfragen.', 'Ich kann mich vor einem Gespräch beruhigen.'])}
  `));

  s.push(seite(4, `
    <div class="ueb"><div class="ueb-zeile"><span class="ueb-nr">Für dich</span></div><h2>Mein Zukunfts-Pass</h2></div>
    <p class="lead">Alles aus diesem Heft auf einer Seite. Nimm den Pass mit zur Beratung, ins Praktikum oder zu einem Gespräch mit deiner Familie.</p>
    <div class="pass">
      <div><h3>✋ Meine Stärken-Felder</h3><span class="klein">Kreis ein oder zwei ein.</span><div class="icons">${FELDER.map(([e, t]) => `<span><span class="e">${e}</span>${t}</span>`).join('')}</div></div>
      <div><h3>🎯 Mein Ziel</h3><div class="satz"><span class="l"></span></div><span class="klein">Mein erster kleiner Schritt:</span><div class="satz"><span class="l"></span></div></div>
      <div><h3>🔎 Felder zum Entdecken</h3><span class="klein">Kreis bis zu drei ein.</span>${kreisEin(BERUFSFELDER.map(([e, t]) => e + ' ' + t))}</div>
      <div><h3>🗣️ Meine drei Sätze</h3><span class="klein">Ich heiße … Ich kann gut …</span>${kreisEin(KANN_GUT)}<span class="klein">„Ich möchte sehen, wie ein Arbeitstag bei Ihnen aussieht.“</span></div>
      <div><h3>🤝 Wer hilft mir?</h3><span class="klein">Kreis ein.</span><div class="icons">${HELFER.map(([e, t]) => `<span><span class="e">${e}</span>${t}</span>`).join('')}</div><div class="satz" style="font-size:10pt"><span>SePAS, Raum:</span><span class="l"></span></div></div>
      <div><h3>📅 Mein Praktikum</h3><div class="satz" style="font-size:10pt"><span>Wo?</span><span class="l"></span></div><div class="satz" style="font-size:10pt"><span>Wann?</span><span class="l"></span></div><span class="klein">Passt es zu mir?</span><div class="kreis3"><span>😀 ja</span><span>😐 ein bisschen</span><span>🙁 nein, auch gut zu wissen</span></div></div>
    </div>
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end;gap:10mm">${peep('i:k3-geschafft', 34)}${peep('d:k4-mut', 32)}${peep('u:k3-danke', 32)}</div>
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Karten
function karten() {
  const b = [];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  // S. 1–3: Ecken-Schilder für die sechs Felder, zwei pro Seite
  const schild = ([e, t, s2, f]) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4mm;text-align:center;padding:8mm 16mm;background:${f}1f"><span style="font-family:'Noto Color Emoji';font-size:64pt;line-height:1">${e}</span><h1 style="font-size:46pt;color:${f}">${t}</h1><p style="font-size:16pt;color:#5b6474">${s2}</p></div>`;
  for (let i = 0; i < 6; i += 2) b.push(`<section class="pm" style="padding:0;gap:0">${schild(FELDER[i])}<div style="border-top:0.4mm dashed #8f9a94;font-size:8pt;color:#5b6474;text-align:center;padding:1mm">Übung 1.1 und 3.1 · Ecken-Schilder · auseinanderschneiden und in sechs Ecken oder an sechs Stellen im Raum hängen</div>${schild(FELDER[i + 1])}</section>`);
  // S. 4: Stations-Karten und Kritzel-Karten
  const kritzel = (n) => `<div class="karte"><div class="band" style="background:${vi[1]};color:${vi[0]}"><span>Kritzel-Karte</span><span>Übung 1.2</span></div><div style="width:38mm;height:38mm">${kritzelSvg(n)}</div><div class="s">Mach daraus ein Bild.</div></div>`;
  b.push(raster('Stations-Karten Stärken-Parcours und Kritzel-Karten', 'Übung 1.2 · Stationen gut sichtbar hinlegen · Kritzel-Karten mehrfach drucken', [
    ...PARCOURS.map(([k, t, a, m]) => { const [e, f] = feldVon(k); return karte('Station · ' + f, or[0], or[1], 'Übung 1.2', { e, w: t, s: a }); }),
    ...[0, 1, 2, 3, 4, 5].map(kritzel),
  ]));
  // S. 5: Lager-Station
  const ware = ['🧃', '🥫', '🧻', '🧴', '🧽', '🍝', '☕', '🧂', '🍫', '🥛'];
  const lk = (n) => `<div style="border:0.3mm dashed #8f9a94;display:grid;place-items:center;padding:2mm"><div style="width:100%;height:100%;border:0.6mm solid #8a6d3b;border-radius:3mm;display:grid;place-items:center;align-content:center;gap:1mm;background:#f6efe4"><span style="font-family:'Noto Color Emoji';font-size:22pt">${ware[n % 10]}</span><b style="font:700 18pt Bricolage;color:#5b4320">Nr. ${n + 1}</b></div></div>`;
  b.push(`<section class="bogen"><div class="bogen-kopf"><b>Lager-Station</b><span>Übung 1.2 · 20 Lager-Kärtchen ausschneiden und mischen · die Bestell-Liste liegt daneben</span></div>
    <div style="flex:1;display:grid;grid-template-columns:repeat(5,1fr);grid-auto-rows:1fr">${Array.from({ length: 20 }, (_, n) => lk(n)).join('')}</div>
    <div style="flex:none;border:0.6mm solid #8a6d3b;border-radius:4mm;padding:4mm 6mm;display:grid;gap:2mm;margin-top:3mm"><b style="font:700 15pt Bricolage;color:#8a6d3b">📋 Bestell-Liste</b><span style="font-size:12pt">1. Sortiere alle Kärtchen nach Nummer, von 1 bis 20. Stoppt die Zeit.</span><span style="font-size:12pt">2. Pack diese Bestellung in eine Reihe: <b>Nr. 3 · Nr. 8 · Nr. 12 · Nr. 17 · Nr. 20</b>. Prüf jede Nummer zweimal.</span></div></section>`);
  // S. 6–7: Berufe-Karten
  b.push(...[0, 12].map((a, j) => raster(`Berufe-Karten ${j + 1}/2`, 'Übung 1.3 (Berufe-Netz) und 3.1 (Pantomime) · ein Satz pro Gruppe', BERUFE.slice(a, a + 12).map(([e, w, k, t]) => karte('Beruf · ' + feldVon(k)[1], gr[0], gr[1], 'Übung 1.3 · 3.1', { e, w, s: 'Pantomime: ' + t })))));
  // S. 8–9: Ziel-Treppen (Ziel und vier Schritte, gemischt drucken) und Stärke-Karten
  const treppe = ([e, z, st], i) => [karte('Ziel ' + (i + 1), ro[0], ro[1], 'Übung 2.2', { e, w: z }, 'text'), ...st.map((x) => karte('Schritt · Ziel ' + (i + 1), or[0], or[1], 'Übung 2.2', { e: '👣', w: x }, 'text'))];
  b.push(raster('Ziel-Treppen 1 und 2', 'Übung 2.2 · je Ziel fünf Karten · die Schritt-Karten vor dem Austeilen mischen', [...treppe(TREPPEN[0], 0), ...treppe(TREPPEN[1], 1), ...STAERKE_KARTEN.slice(0, 2).map(([e, w]) => karte('Stärke', vi[0], vi[1], 'Übung 1.3', { e, w }))]));
  b.push(raster('Ziel-Treppen 3 und 4', 'Übung 2.2 und Stärke-Karten für Übung 1.3', [...treppe(TREPPEN[2], 2), ...treppe(TREPPEN[3], 3), ...STAERKE_KARTEN.slice(2, 4).map(([e, w]) => karte('Stärke', vi[0], vi[1], 'Übung 1.3', { e, w }))]));
  // S. 10: Hindernisse und Praktikums-Szenen
  b.push(raster('Hindernis-Karten und Praktikums-Szenen', 'Übung 2.3 (auf den Boden legen) und 3.3 (ein Satz pro Paar)', [
    ...HINDERNISSE.map(([e, t]) => karte('Hindernis', ro[0], ro[1], 'Übung 2.3', { e, w: t, s: 'Sag deinen Plan: „Wenn …, dann …“' })),
    ...PRAKTIKUM.map(([e, t, c]) => karte('Praktikum', gr[0], gr[1], 'Übung 3.3', { e, w: t, s: 'B sagt: „' + c + '“' }, 'text')),
  ]));
  // S. 11: Betriebe, Ablauf, Telefon
  b.push(raster('Betriebs-Karten, Ablauf-Karten und Stärke-Karten', 'Übung 4.2, 4.4 und 1.3', [
    ...BETRIEBE.map(([e, w]) => karte('Betrieb', vi[0], vi[1], 'Übung 4.2', { e, w, s: 'Antworte kurz auf die Frage. Hak dann ab.' })),
    ...ABLAUF.map(([e, w], i) => karte('Ablauf', or[0], or[1], 'Übung 4.4', { e, w })),
    ...STAERKE_KARTEN.slice(4).map(([e, w]) => karte('Stärke', vi[0], vi[1], 'Übung 1.3', { e, w })).slice(0, 1),
  ]));
  b.push(raster('Telefon-Karten', 'Übung 4.3 · nur B sieht die Karte · schnell vorlesen', [
    ...TELEFON.map(([bt, n, t, z, m]) => karte('Telefon', ro[0], ro[1], 'Übung 4.3', { e: '☎️', w: bt, s: `„${bt}, ${n}, guten Tag.“ · Komm am ${t} um ${z} zu ${n}. Bring ${m} mit.` }, 'text')),
    karte('Stärke', vi[0], vi[1], 'Übung 1.3', { e: STAERKE_KARTEN[5][0], w: STAERKE_KARTEN[5][1] }),
    leerkarte('Telefon', ro[0], ro[1], 'eigene Telefon-Karte'), leerkarte('Telefon', ro[0], ro[1], 'eigene Telefon-Karte'), leerkarte('Betrieb', vi[0], vi[1], 'eigener Betrieb'),
    leerkarte('Beruf', gr[0], gr[1], 'eigener Beruf'), leerkarte('Beruf', gr[0], gr[1], 'eigener Beruf'), leerkarte('Hindernis', ro[0], ro[1], 'eigenes Hindernis'), leerkarte('Ziel', ro[0], ro[1], 'eigenes Ziel'),
  ]));
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const VIDEOS = [vid('mindset', 'zu Kapitel 2 nach Übung 2.4: dranbleiben, auch nach Rückschlägen'), vid('umkrempeln', 'zu Kapitel 2: große Ziele über kleine Schritte und Gewohnheiten'), vid('hochstapler', 'zu Kapitel 4: wenn man sich trotz Können unsicher fühlt')];

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #15 · für Lehrpersonen</div><h1>Zukunft · vier Doppelstunden</h1>
    <p>Die Schüler entdecken ihre Stärken-Felder durch Ausprobieren, planen Ziele mit kleinen Schritten und Wenn-dann-Plänen, erkunden Berufe über den Arbeitsalltag, üben den ersten Tag im Praktikum und stellen sich im Gespräch und am Telefon vor. Die Stunde in der Klasse ist das Erleben in der Gruppe. Die Online-Kapitel KP15-1 bis KP15-4 vertiefen danach allein, mit anderen Beispielen.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Was kann ich gut?</b><br>Stärken-Ecken · Stärken-Parcours mit sechs Stationen und Vorhersage · Berufe-Netz · Mein Stolz-Moment</div>
    <div ${kap(2)}><b>2 · Ziele erreichen</b><br>Ball-Staffel mit und ohne klares Ziel · Ziel-Treppe auf dem Boden · Hindernis-Parcours mit Wenn-dann-Plänen · Ein Schritt zur Seite</div>
    <div ${kap(3)}><b>3 · Berufe entdecken</b><br>Berufe-Pantomime · Experiment „Name oder Alltag?“ · Rollenspiel „Der erste Tag im Praktikum“ · Arbeits-Postkarte</div>
    <div ${kap(4)}><b>4 · Mich vorstellen</b><br>Fünf Sekunden an der Tür · Vorstellungs-Karussell · Telefon Rücken an Rücken · Menschen-Kette und Wartezimmer-Atem · Zukunfts-Pass</div>
  </div>
  <div class="box warn"><b>Bevor Sie beginnen.</b> Für viele Jugendliche in der voie préparatoire ist „Zukunft“ ein Thema mit Druck und manchmal mit Scham (Noten, Absagen, Erwartungen der Familie).
    <ul><li><b>Stärken statt Noten.</b> Betonen Sie Stärken, die außerhalb der Schule sichtbar werden. Niemand wird vor der Klasse mit schwachen Leistungen in Verbindung gebracht.</li>
    <li><b>Keine Festlegung.</b> Das Heft zeigt Richtungen, keine „richtigen“ Berufe. Vermeiden Sie Rollenbilder („typisch Mädchen“, „typisch Junge“).</li>
    <li><b>Wege in Luxemburg.</b> Das Heft nennt nur das Praktikum (Stage), die Lehre und als Beispiele die Abschlüsse CCP und DAP. Zugangsbedingungen, Fristen und Anlaufstellen ändern sich; klären Sie den aktuellen Stand mit dem SePAS und der Orientierungsberatung Ihrer Schule und laden Sie sie, wenn möglich, in Kapitel 3 ein.</li>
    <li><b>Sprachen.</b> Viele Schüler sprechen mehrere Sprachen. Das ist eine Stärke für den Beruf; Grüßen auf Luxemburgisch, Französisch und Deutsch wird in Kapitel 4 geübt.</li>
    <li><b>Wenn jemand von Sorgen erzählt</b> (Druck zu Hause, Angst vor der Zukunft): ruhig zuhören, nach der Stunde allein ansprechen, SePAS einbeziehen.</li></ul></div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Was kann ich gut? <span>Doppelstunde · Heft S. 2–6</span></h2>
  <p><b>Ziel:</b> Die Schüler lernen die sechs Stärken-Felder kennen, probieren an Stationen aus, was ihnen liegt, vergleichen das mit ihrer Vorhersage und erleben, dass zu einer Stärke viele Berufe passen.</p>
  <h3>Material</h3><ul><li>Heft S. 2–6</li><li>Ecken-Schilder (Kartenbogen S. 1–3) in sechs Ecken oder an sechs Stellen im Raum</li><li>Stationen (S. 4–5): Bücher, Zeitungspapier, Schnur, Klebeband, Schere · eine Uhr · Kritzel-Karten, Stifte · Druck-Kugelschreiber, Schale · Becher, Watte, Kresse-Samen, Wasser · Lager-Kärtchen und Bestell-Liste</li><li>Berufe-Karten (S. 6–7) und Stärke-Karten (S. 8, 9, 11, 12), ein Satz pro Vierergruppe; ein Gong oder Timer</li></ul>
  ${zeitplan([
    ['0–5', `<b>Einstieg.</b> Kapitelseite S. 2. ${sag('Für einen Beruf zählen nicht nur Noten. Heute sucht ihr Stärken, auch außerhalb der Schule.')}`, 'Heft S. 2'],
    ['5–20', `<b>1.1 Stärken-Ecken.</b> Die sechs Felder kurz zeigen. Sie lesen je Runde die Frage und die sechs Antworten vor und zeigen dabei auf die Ecken: ${ECKEN.map(([f, a], i) => `<br>${i + 1}. ${f} ${a.map((x, j) => FELDER[j][0] + ' ' + x).join(' · ')}`).join('')}<br>Nach jeder Runde kurz Kreuz machen lassen, am Ende zählen.`, 'Ecken-Schilder, Heft S. 3'],
    ['20–60', `<b>1.2 Stärken-Parcours.</b> Vorhersage ankreuzen. Gruppen zu dritt oder viert starten an verschiedenen Stationen, 5 Minuten pro Station, Wechsel auf Gong, nach jeder Station 30 Sekunden zum Eintragen. Danach: Wer war überrascht? ${sag('Gern, leicht, gefragt: drei Spuren zu deinen Stärken.')}`, 'Stationen, Heft S. 4'],
    ['60–82', `<b>1.3 Berufe-Netz.</b> Jede Vierergruppe bekommt eine Stärke-Karte, alle Berufe-Karten liegen offen. Drei Minuten legen, dann vorstellen; andere Gruppen dürfen mit Begründung ergänzen. ${sag('Zu jeder Stärke passen mehrere Berufe. Und jeder Beruf braucht mehrere Stärken.')}`, 'Berufe- und Stärke-Karten, Heft S. 5'],
    ['82–92', `<b>1.4 Mein Stolz-Moment.</b> Langsam vorlesen, mit Pausen. Danach Felder ausmalen, Spur ankreuzen.`, 'Heft S. 6'],
    ['92–100', `<b>Kapitel-Check.</b> ${sag('Du musst heute noch nicht wissen, was du später wirst. Eine Richtung reicht.')}`, 'Heft S. 6'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Bei den Ecken gibt es kein Richtig oder Falsch; wer sich nicht entscheiden kann, darf zwischen zwei Ecken stehen. An der Kuli-Station kleine Federn einsammeln; an der Kresse-Station wenig Wasser. Die Kresse wächst in wenigen Tagen und kann in der nächsten Stunde gezeigt werden. Achten Sie darauf, dass niemand für eine Station ausgelacht wird.</div>
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> Stärken-Ecken mit vier Runden. Im Parcours vier Stationen (Pack, Erklär, Kuli, Lager). Berufe-Netz ohne Ergänzungsrunde.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Die sechs Felder sind lose angelehnt an die Interessen-Typen nach John Holland (1997, „Making Vocational Choices“: handwerklich-technisch, forschend, künstlerisch, sozial, unternehmerisch, ordnend), vereinfacht für diese Altersgruppe und gleich benannt wie im Online-Kapitel. · Die Spuren „gern, leicht, gefragt“ sind eine Merkhilfe, kein Test. · Der Parcours folgt dem Prinzip der Berufsorientierung durch eigenes Tun: Selbsteinschätzung wird an echten kleinen Aufgaben geprüft.</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Ziele erreichen <span>Doppelstunde · Heft S. 7–11</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, dass ein klares Ziel mehr bringt als „Gib dein Bestes“, teilen große Ziele in kleine Schritte, machen Wenn-dann-Pläne für Hindernisse und üben, nach Rückschlägen weiterzumachen.</p>
  <h3>Material</h3><ul><li>Heft S. 7–11</li><li>Ein Ball pro Gruppe, Stoppuhr</li><li>Ziel-Treppen (Kartenbogen S. 8–9), Schritt-Karten gemischt</li><li>Hindernis-Karten (S. 10) auf einem Weg durch den Raum, eine Karte „Ziel“ am Ende (leere Zielkarte von S. 12)</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 7.`, 'Heft S. 7'],
    ['3–23', `<b>2.1 Ball-Staffel.</b> Zwei Gruppen (bei großen Klassen vier). Reihenfolge festlegen, Runde 1 für alle „Gebt euer Bestes“, Zeit an die Tafel. Runde 2: Gruppe A bekommt ein klares Ziel, etwa ein Drittel unter ihrer Zeit; Gruppe B hört wieder „Gebt euer Bestes“. Verbesserung vergleichen. ${sag('Ein klares Ziel sagt: was genau und bis wann.')}`, 'Ball, Stoppuhr, Heft S. 8'],
    ['23–53', `<b>2.2 Ziel-Treppe.</b> Vierergruppen legen die gemischten Schritte als Treppe auf den Boden, gehen sie ab und lesen laut. Kartentausch, zweite Treppe. Dann allein: eigenes Ziel klar machen und ersten Schritt aufschreiben. Lösung im Heft: Tierheim 3-1-4-2, Laufen 2-4-1-3 (von oben nach unten gelesen). ${sag('Groß denken, klein anfangen.')}`, 'Ziel-Treppen, Heft S. 9'],
    ['53–78', `<b>2.3 Hindernis-Parcours.</b> Sie spielen das erste Hindernis vor. Paare laufen den Weg, prüfen sich gegenseitig (Wenn, Dann, genau), dann im Heft verbinden. Lösung: müde – 10 Minuten · Handy – anderes Zimmer · Angst – drei Sätze · Absage – nächster Betrieb · nicht weiter – nach 5 Minuten fragen · Freunde – „Um 17 Uhr komme ich.“ ${sag('Klar, klein, Wenn-dann.')}`, 'Hindernis-Karten, Heft S. 10'],
    ['78–90', `<b>2.4 Ein Schritt zur Seite.</b> Alle in einer Reihe, Sie lesen die vier Rückschläge, nach jedem: Schritt zur Seite, Strohhalm-Ausatmen, Satz, Schritt nach vorn. Danach ankreuzen.`, 'Heft S. 11'],
    ['90–100', `<b>Kapitel-Check.</b> ${sag('Ein Rückschlag ist ein Schritt zur Seite, nicht das Ende.')}`, 'Heft S. 11'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> In der Ball-Staffel kann sich auch Gruppe B stark verbessern (Übung wirkt); das ist kein Fehler des Experiments. Fragen Sie dann: Wer hat mehr Ideen ausprobiert? Kein Wettkampf gegen Schwächere: Die Gruppe misst sich mit sich selbst. Beim eigenen Ziel ist alles erlaubt, auch kleine Ziele aus dem Alltag. Rückschläge nicht kleinreden, sondern anerkennen.</div>
  <div class="box" ${kap(2)}><b>Wenn die Zeit knapp ist.</b> Ball-Staffel ohne zweite Gruppe (nur mit Ziel, dann ehrlich sagen, dass Übung mitwirkt). Eine Ziel-Treppe pro Gruppe. Im Parcours vier Hindernisse.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Klare, herausfordernde Ziele führen in vielen Studien zu besseren Leistungen als vage Ziele wie „Gib dein Bestes“ (Locke und Latham 2002). · Durchführungsintentionen („Wenn Situation X, dann tue ich Y“) erhöhen die Umsetzung deutlich (Meta-Analyse: Gollwitzer und Sheeran 2006). · Mentales Kontrastieren mit Wenn-dann-Plänen (WOOP: Wunsch, Ergebnis, Hindernis, Plan) wirkt auch bei Schülern (Oettingen 2014, „Rethinking Positive Thinking“). Die Ziel-Treppe setzt das in Bewegung um.</div>

  <h2 class="kap" ${kap(3)}>Kapitel 3 · Berufe entdecken <span>Doppelstunde · Heft S. 12–16</span></h2>
  <p><b>Ziel:</b> Die Schüler lernen Berufsfelder kennen, erleben, dass der Name eines Berufs wenig über den Alltag sagt, üben Verhalten im Praktikum und wissen, wo sie in der Schule Beratung bekommen.</p>
  <h3>Material</h3><ul><li>Heft S. 12–16</li><li>Berufe-Karten (Kartenbogen S. 6–7), Ecken-Schilder aus Kapitel 1</li><li>Praktikums-Szenen (S. 10), ein Satz pro Paar</li><li>Wenn möglich: Besuch des SePAS oder der Berufsberatung Ihrer Schule (10 Minuten)</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 12.`, 'Heft S. 12'],
    ['3–23', `<b>3.1 Berufe-Pantomime.</b> Paare ziehen eine Karte, 30 Sekunden Pantomime, die Klasse rät erst das Feld (zeigt auf die Ecke), dann den Beruf. Danach Felder ankreuzen. ${sag('Schau zuerst, welches Feld dich interessiert.')}`, 'Berufe-Karten, Heft S. 13'],
    ['23–43', `<b>3.2 Name oder Alltag?</b> Vorhersage. Runde 1: nur die Namen, drei Sekunden je Beruf. Runde 2: Sie lesen die Arbeitstage vor: ${ALLTAG.map(([e, t, a]) => `<br>${e} <b>${t}:</b> ${a}`).join('')}<br>Zählen, Handzeichen: Wer hat drei oder mehr Urteile geändert? ${sag('Frag immer: Wie sieht ein normaler Arbeitstag aus?')}`, 'Heft S. 14'],
    ['43–73', `<b>3.3 Der erste Tag im Praktikum.</b> Die vier Regeln erklären. Sie spielen eine Szene mit einem Freiwilligen vor. Paare spielen drei bis vier Szenen, tauschen die Rollen, kreuzen die Regel an. Zwei Paare spielen vor. Dann die Wege erklären: Praktikum, Lehre mit Betrieb und Schule, Abschlüsse wie CCP und DAP; wer in der Schule berät (Namen und Raum nennen).`, 'Praktikums-Szenen, Heft S. 15'],
    ['73–90', `<b>3.4 Arbeits-Postkarte.</b> Reise langsam vorlesen, dann 8 Minuten malen, gern mit leiser Musik. Nächsten Schritt ankreuzen.`, 'Heft S. 16'],
    ['90–100', `<b>Kapitel-Check.</b> Zwei bis drei Freiwillige zeigen ihre Postkarte.`, 'Heft S. 16'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Bei der Pantomime nur Tätigkeiten, keine Klischees über Menschen. In Runde 2 von „Name oder Alltag?“ ehrlich bleiben: Jeder Beruf hat anstrengende Seiten. Beim Rollenspiel reagiert B immer freundlich; Ziel ist, dass Fehler sagen und Nachfragen als normal erlebt werden. Machen Sie keine Angaben zu Zugangsbedingungen, Noten oder Fristen, die Sie nicht sicher kennen; verweisen Sie auf die Beratung.</div>
  <div class="box" ${kap(3)}><b>Wenn die Zeit knapp ist.</b> Pantomime mit acht Karten. „Name oder Alltag?“ mit vier Berufen. Im Rollenspiel zwei Szenen pro Paar; die Postkarte zu Hause malen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Jugendliche wählen Berufe oft nach dem Namen oder dem Ansehen, ohne den Arbeitsalltag zu kennen. Erkundungen, Praktika und Gespräche mit Menschen aus dem Beruf geben ein realistischeres Bild. · In Luxemburg führt die Berufsausbildung unter anderem zum CCP (Certificat de capacité professionnelle) und zum DAP (Diplôme d’aptitude professionnelle); viele Ausbildungen verbinden Betrieb und Schule. Aktuelle Einzelheiten (Zugang, Berufsliste, Lehrstellen) kennt die Orientierungsberatung Ihrer Schule.</div>

  <h2 class="kap" ${kap(4)}>Kapitel 4 · Mich vorstellen <span>Doppelstunde · Heft S. 17–22</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, wie schnell ein erster Eindruck entsteht, stellen sich mit „Grüßen, drei Sätze, eine Frage“ vor, fragen am Telefon nach und kennen eine Atemübung für das Wartezimmer. Der Zukunfts-Pass fasst das Heft zusammen.</p>
  <h3>Material</h3><ul><li>Heft S. 17–22</li><li>Betriebs-Karten und Ablauf-Karten (Kartenbogen S. 11)</li><li>Telefon-Karten (S. 12), eine pro Paar und Runde</li><li>Stühle für das Rücken-an-Rücken-Telefonieren</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 17.`, 'Heft S. 17'],
    ['3–23', `<b>4.1 Fünf Sekunden an der Tür.</b> Zwei Freiwillige vorher kurz einweisen (oder Sie spielen A und B selbst). Vorhersage, Auftritt A, fünf Sekunden, Punkte; dann B. Handzeichen zu den Punkten. Danach übt jede Person Auftritt B an der Klassentür. ${sag('Pünktlich, freundlich, interessiert. Du musst nicht perfekt sein.')}`, 'Heft S. 18'],
    ['23–53', `<b>4.2 Vorstellungs-Karussell.</b> 8 Minuten: Sätze bauen (einkreisen, Namen und Alter). Dann Karussell, vier Runden je etwa 1 Minute, Kreise tauschen. Außen hakt ab und trägt die Sicherheit der Person innen ein, wenn diese sie nennt. Nach dem Tausch tragen die anderen ein. ${sag('Grüßen, drei Sätze, eine Frage.')}`, 'Betriebs-Karten, Heft S. 19'],
    ['53–78', `<b>4.3 Telefon Rücken an Rücken.</b> Vorhersage. Sie spielen einen Anruf mit Nachfragen vor. Paare: Anruf 1 ohne, Anruf 2 mit Nachfragen, B prüft. Dann tauschen. Handzeichen: Bei wem war Anruf 2 besser? ${sag('Nachfragen ist höflich und klug.')}`, 'Telefon-Karten, Heft S. 20'],
    ['78–90', `<b>4.4 Im Wartezimmer.</b> Menschen-Kette mit fünf Ablauf-Karten. Lösung im Heft (von links): 3 · 5 · 1 · 4 · 2. Dann Wartezimmer-Atem anleiten.`, 'Ablauf-Karten, Heft S. 21'],
    ['90–100', `<b>Kapitel-Check und Zukunfts-Pass.</b> Den Pass (S. 22) ausfüllen lassen; anregen, ihn zur Beratung mitzunehmen.`, 'Heft S. 21–22'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Auftritt A wird freundlich gespielt, nicht lächerlich; es geht um Verhalten, nicht um Personen. Händedruck: Viele Betriebe geben die Hand; wer das aus persönlichen oder religiösen Gründen nicht möchte, nickt freundlich mit Blickkontakt, das ist ebenso höflich. Kleidung nicht bewerten, nur den Grundsatz nennen: sauber und passend zum Betrieb. Schüler mit Sprechangst dürfen im Karussell zuerst außen beginnen.</div>
  <div class="box" ${kap(4)}><b>Wenn die Zeit knapp ist.</b> Tür-Übung nur mit den beiden Freiwilligen. Karussell mit drei Runden. Telefon: ein Anruf pro Person, mit Nachfragen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Erste Eindrücke entstehen sehr schnell; schon nach einem Blick von etwa einer Zehntelsekunde auf ein Gesicht urteilten Versuchspersonen ähnlich wie ohne Zeitgrenze (Willis und Todorov 2006). Kurze Ausschnitte nonverbalen Verhaltens sagten Urteile über Lehrpersonen erstaunlich gut voraus (Ambady und Rosenthal 1993). · Wiederholtes Üben in kurzen Runden senkt Aufregung und macht Abläufe automatisch; darum das Karussell statt eines einzelnen Vortrags. · Der Ablauf „pünktlich, grüßen, drei Sätze, eine Frage, Danke“ ist derselbe wie im Online-Kapitel KP15-4.</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${VIDEOS.map(videoBox).join('')}</div>
  `;
}

// ---------------------------------------------------------------- Ausgabe
await ausgeben(ZIEL, [
  ['Kompass-15-Zukunft-Heft', 'Kompass #15 Zukunft · Heft', HEFT_CSS + ZUK_CSS, heft()],
  ['Kompass-15-Zukunft-Karten', 'Kompass #15 Zukunft · Karten', KARTEN_CSS + ZUK_CSS, karten()],
  ['Kompass-15-Zukunft-Lehrer', 'Kompass #15 Zukunft · Ablauf', LEHRER_CSS, lehrer(), lehrerFuss('Kompass #15 · Zukunft · für Lehrpersonen')],
]);
