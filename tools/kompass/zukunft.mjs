// KOMPASS #15 „Zukunft“ – Fassung 6 (8.12.2026, Feedback der Lehrperson zu #01): Schülerheft, kleines Lehrerheft und Material
//   (jede Vorlage auf eigener Seite, Nummer M1 …), je auf Deutsch, Französisch und Englisch.
//   Neu in Fassung 6: alles klappt zu dritt (Ball-Staffel in drei Runden gegen den eigenen Rekord statt zwei Gruppen,
//   Berufe-Netz mit Rekord statt größtem Netz der Klasse, Vorstellungs-Runde zu dritt statt Karussell, Ablauf-Karten statt Menschen-Kette),
//   Antworten der Stärken-Ecken stehen im Heft, Berufe zeigen mit dem Darstellungs-Würfel (nicht nur Pantomime), Fünf-Sekunden-Test mit
//   je einem Fehler (Was kostet am meisten?), Zwickmühle im Praktikum mit Wechsel-Frage, eigene Ziel-Treppe zum Schreiben.
// Vier Kapitel à Doppelstunde: 1 Was kann ich gut? · 2 Ziele erreichen · 3 Berufe entdecken · 4 Mich vorstellen
//   node tools/kompass/zukunft.mjs [<zielordner>]        (Standard: offline/kompass)
// Luxemburg-Bezug: Praktikum (Stage), Lehre mit CCP oder DAP, Beratung in der Schule (SePAS). Keine Behördenangaben, die sich ändern.
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, fall, regel, tickliste, check, feld, rahmen, HEFT_CSS, ausgeben, karte, leerkarte,
  mat, MPILL_CSS, MATERIAL_CSS, mseite, mraster, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox, mcode } from './basis.mjs';
import { IPAD_BOX } from './zwickmuehlen.mjs';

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
const { seite, opener, deckel, zuruecksetzen, seitenNr } = rahmen({ nr: '15', thema: 'Zukunft', KAP, peep, fussText: 'Du musst heute noch nicht wissen, was du später wirst. Eine Richtung reicht.' });

let MARKEN = {}, NEU = {};
const merk = (k) => { NEU[k] = seitenNr() + 1; return ''; };
const S = (k) => MARKEN[k] ?? '?';

const MATERIAL = [
  ['felder', 'Ecken-Schilder „Stärken-Felder“', '1.1', 'ecken', 1, 'sechs Schilder in sechs Ecken oder an sechs Stellen hängen'],
  ['stationen', 'Stations-Karten Stärken-Parcours', '1.2', 'parcours', 1, 'je Station eine Karte hinlegen'],
  ['kritzel', 'Kritzel-Karten', '1.2', 'parcours', 1, 'für die Kritzel-Station · ausschneiden'],
  ['lager', 'Lager-Kärtchen und Bestell-Liste', '1.2', 'parcours', 1, 'für die Lager-Station · ausschneiden und mischen'],
  ['berufe', 'Berufe-Karten', '1.3 · 3.1', 'netz', 1, 'ein Satz pro Gruppe · ausschneiden'],
  ['staerke', 'Stärke-Karten', '1.3', 'netz', 1, 'ein Satz pro Gruppe · ausschneiden'],
  ['treppe', 'Ziel-Karten und Schritt-Karten', '2.2', 'treppe', 2, 'ein Satz pro Gruppe · ausschneiden · Schritte mischen'],
  ['hindernis', 'Hindernis-Karten', '2.3', 'hindernis', 2, 'quer durch den Raum auf den Boden legen'],
  ['praktikum', 'Szenen-Karten „Praktikum“', '3.3', 'praktikum', 3, 'ein Satz pro Dreiergruppe · ausschneiden'],
  ['auftritt', 'Auftritts-Karten', '4.1', 'tuer', 4, 'ein Satz · ausschneiden · nur die spielende Person sieht die Karte'],
  ['betriebe', 'Betriebs-Karten', '4.2', 'vorstellen', 4, 'ein Satz pro Gruppe · ausschneiden'],
  ['telefon', 'Telefon-Karten', '4.3', 'telefon', 4, 'ein Satz pro Paar · nur B sieht die Karte'],
  ['ablauf', 'Ablauf-Karten', '4.4', 'warten', 4, 'ein Satz pro Gruppe · ausschneiden und mischen'],
];
const M = Object.fromEntries(MATERIAL.map(([k], i) => [k, 'M' + (i + 1)]));
const MI = Object.fromEntries(MATERIAL.map((x, i) => [x[0], { code: 'M' + (i + 1), titel: x[1], ueb: x[2], marke: x[3], kap: x[4], info: x[5] }]));
const minfo = (k) => `Übung ${MI[k].ueb} · Heft S. ${S(MI[k].marke)} · ${MI[k].info}`;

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
// Berufe-Karten (für 1.3 und 3.1): [Zeichen, Beruf, Feld, Tätigkeit]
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
const TREPPEN = [
  ['🐶', 'Bis zu den Osterferien habe ich ein Praktikum im Tierheim.', ['Drei Tierheime in der Nähe suchen', 'Die Telefonnummern aufschreiben', 'Anrufen und nach einem Praktikum fragen', 'Zum Kennenlernen hingehen']],
  ['🏃', 'In vier Wochen laufe ich 3 Kilometer am Stück.', ['Laufschuhe heraussuchen', 'Diese Woche dreimal 10 Minuten laufen', 'Nächste Woche dreimal 20 Minuten laufen', 'In Woche 4 die 3 Kilometer probieren']],
  ['🍝', 'Am Sonntag koche ich für meine Familie Spaghetti.', ['Ein einfaches Rezept aussuchen', 'Eine Einkaufsliste schreiben', 'Einkaufen gehen', 'Kochen, mit Hilfe, wenn nötig']],
  ['🚲', 'Bis Ende des Monats kann ich mein Fahrrad selbst flicken.', ['Ein Video zum Flicken anschauen', 'Flickzeug besorgen', 'Einmal mit jemandem zusammen üben', 'Allein einen Reifen flicken']],
];
const MISCHUNG = [[2, 0, 3, 1], [1, 3, 0, 2]];
const ZIEL_WAS = ['Schule', 'Sport', 'Praktikum', 'Familie', 'Hobby', 'Geld sparen'];
const ZIEL_WANN = ['bis Freitag', 'in zwei Wochen', 'bis Monatsende', 'bis zu den Ferien'];
const HINDERNISSE = [['😴', 'Nach der Schule bin ich müde.'], ['📱', 'Das Handy piept.'], ['😰', 'Ich habe Angst anzurufen.'], ['❌', 'Ich bekomme eine Absage.'], ['🤷', 'Ich komme nicht weiter.'], ['🎮', 'Freunde fragen: „Spielst du mit?“']];
const DANN = ['… dann fange ich mit nur 10 Minuten an.', '… dann lege ich es in ein anderes Zimmer.', '… dann schreibe ich mir drei Sätze auf.', '… dann frage ich beim nächsten Betrieb.', '… dann frage ich nach 5 Minuten jemanden.', '… dann sage ich: „Um 17 Uhr komme ich.“'];
const DANN_REIHE = [3, 0, 5, 2, 4, 1];
const RUECKSCHLAEGE = [['❌', 'Du bekommst eine Absage für ein Praktikum.'], ['📉', 'Die Probe ist schlecht ausgefallen.'], ['⚽', 'Dein Team hat 0 : 4 verloren.'], ['📅', 'Dein Ziel für diese Woche hat nicht geklappt.']];

// ---------------------------------------------------------------- Inhalte Kapitel 3
const BERUFSFELDER = [['🧱', 'Bau und Handwerk'], ['🔧', 'Auto, Strom und Technik'], ['🍳', 'Küche und Restaurant'], ['🛒', 'Verkauf und Handel'], ['🩺', 'Gesundheit und Pflege'], ['🧸', 'Kinder und Soziales'], ['💇', 'Friseur und Kosmetik'], ['🌳', 'Natur, Garten und Tiere'], ['🖥️', 'Büro und Computer'], ['📦', 'Lager und Logistik']];
// Darstellungs-Würfel für 3.1
const DARSTELLEN = [['🙌', 'Pantomime', 'ohne Worte vorspielen'], ['🔊', 'Geräusch', 'nur Geräusche, keine Wörter'], ['✏️', 'Zeichnen', '30 Sekunden, keine Buchstaben'], ['🗿', 'Standbild', 'einfrieren wie ein Foto'], ['🛠️', 'Werkzeug', 'nur das Werkzeug zeigen'], ['🎲', 'freie Wahl', 'du suchst dir eine Art aus']];
const ALLTAG = [
  ['🍰', 'Konditor/in', 'Du fängst sehr früh an, oft um 5 Uhr. Du wiegst genau ab und verzierst Torten. Du stehst fast den ganzen Tag.'],
  ['🔧', 'Kfz-Mechatroniker/in', 'Du suchst Fehler mit einem Computer. Dann baust du Teile aus und ein. Deine Hände werden schmutzig.'],
  ['💐', 'Florist/in', 'Du bindest Sträuße und berätst Kunden. Vor Festtagen ist sehr viel los, auch samstags. Das Wasser ist oft kalt.'],
  ['📦', 'Lagerlogistiker/in', 'Du nimmst Lieferungen an, prüfst sie mit dem Scanner und räumst sie ein. Du bewegst dich viel und arbeitest im Team.'],
  ['🐴', 'Tierpfleger/in', 'Du fütterst Tiere, machst Ställe sauber und schaust, ob alle gesund sind. Auch am Wochenende, bei jedem Wetter.'],
  ['🏨', 'Hotelfachmann/-frau', 'Du empfängst Gäste, machst Zimmer bereit und hilfst im Restaurant. Du sprichst oft mehrere Sprachen.'],
];
const PRAKTIKUM = [
  ['🙌', 'Du hast nichts zu tun. Alle anderen sind beschäftigt.', 'Ach, du stehst da? Hm.'],
  ['💥', 'Dir fällt ein Glas herunter und geht kaputt.', 'Was war das für ein Geräusch?'],
  ['❓', 'Ein Kunde fragt dich etwas. Du weißt die Antwort nicht.', '(Kunde:) Haben Sie das auch in Blau?'],
  ['🧥', 'Du weißt nicht, wo du deine Jacke und Tasche hinlegen sollst.', 'Guten Morgen! Schön, dass du da bist.'],
  ['🗓️', 'Morgen hast du um 10 Uhr einen Arzttermin.', 'Bis morgen, wie immer um 8 Uhr!'],
  ['📱', 'Dein Handy vibriert dauernd in der Tasche.', 'Kannst du mir mal kurz helfen?'],
];
const PRAKTIKUM_REGELN = [['🙋', 'Fragen ist erlaubt'], ['🗣️', 'Fehler sofort sagen'], ['🤝', 'Hilfe anbieten'], ['⏰', 'Rechtzeitig Bescheid sagen']];
// Zwickmühle im Praktikum (Wechsel-Frage nur im Lehrerheft)
const ZWICK = { t: 'Dein Praktikum in der Werkstatt gefällt dir nicht. Du stehst nur herum. Deine Tante hat es dir besorgt und fragt jeden Abend: „Und, wie war’s?“', o: ['Ich sage: „Super!“', 'Ich sage ehrlich, dass es mir nicht gefällt.', 'Ich frage in der Werkstatt nach einer anderen Aufgabe.'], w: [['💛', 'nett sein'], ['🗣️', 'ehrlich sein']], wechsel: 'Und wenn deine Tante den Chef gut kennt?' };
const NAECHSTER = [['👨‍👩‍👧', 'Jemanden in der Familie fragen: „Was machst du den ganzen Tag?“'], ['🧡', 'Beim SePAS nach Beratung fragen'], ['🔎', 'Drei Berufe in meinem Feld suchen'], ['🏪', 'Zwei Betriebe in meiner Nähe für ein Praktikum suchen'], ['🎬', 'Ein Video über einen Arbeitstag anschauen'], ['💬', 'Jemanden aus dem Beruf ausfragen']];

// ---------------------------------------------------------------- Inhalte Kapitel 4
const EINDRUCK = [['⏰', 'Pünktlich', '10 Minuten früher da'], ['🙂', 'Freundlich', 'grüßen, Blickkontakt, lächeln'], ['❓', 'Interessiert', 'zuhören, eine Frage stellen']];
// Fünf Sekunden an der Tür: Auftritte mit je einem Fehler
const AUFTRITTE = [['✅', 'ohne Fehler', 'Klopft, schaut die Person an, lächelt, sagt deutlich: „Guten Tag. Ich komme wegen des Praktikums.“'], ['🙈', 'kein Blick', 'Alles wie immer, aber du schaust die ganze Zeit auf den Boden.'], ['🤫', 'leise Stimme', 'Alles wie immer, aber du sprichst ganz leise.'], ['📱', 'Handy in der Hand', 'Alles wie immer, aber du hältst dein Handy in der Hand und schaust kurz drauf.'], ['🚪', 'ohne Klopfen', 'Alles wie immer, aber du kommst ohne Klopfen herein.']];
const BETRIEBE = [['🥖', 'Bäckerei'], ['🔧', 'Autowerkstatt'], ['🌳', 'Gärtnerei'], ['🏨', 'Hotel'], ['🧸', 'Kindertagesstätte'], ['🔌', 'Elektrofirma']];
const KANN_GUT = ['mit den Händen arbeiten', 'mit Menschen reden', 'Ideen haben', 'mit Technik umgehen', 'mit Tieren und Pflanzen', 'ordentlich arbeiten', 'mehrere Sprachen sprechen'];
const FRAGEN = ['Wie sieht hier ein normaler Tag aus?', 'Was soll ich anziehen?', 'Um wie viel Uhr fange ich an?', 'Was gefällt Ihnen an Ihrem Beruf?'];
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

const ZUK_CSS = `
.rueckschlag { width: 100%; border-collapse: collapse; flex: none; } .rueckschlag th { text-align: left; font-size: 9pt; color: var(--k); padding: 0 2mm 1mm 0; } .rueckschlag td { height: 10.8mm; border-bottom: .3mm solid var(--linie); font-size: 10.4pt; vertical-align: middle; } .rueckschlag td:first-child { width: 80mm; } .rueckschlag td:first-child .e { margin-right: 2mm; } .rueckschlag td:nth-child(2) { width: 18mm; } .rueckschlag i { display: block; width: 12mm; height: 8mm; border: .4mm solid var(--k); border-radius: 2mm; }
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
.postkarte { flex: 1 1 auto; min-height: 58mm; border: 0.6mm solid var(--k); border-radius: 3mm; display: grid; grid-template-columns: 1fr 52mm; overflow: hidden; }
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
/* Fassung 6 */
.ecken-q { display: grid; flex: none; }
.ecken-q > div { display: grid; grid-template-columns: 6mm 44mm 1fr; gap: 2mm; align-items: center; border-bottom: 0.3mm solid var(--linie); padding: 1.3mm 0; }
.ecken-q .n { font: 700 9pt 'Bricolage'; color: var(--k); } .ecken-q .q { font-weight: 700; font-size: 9.8pt; }
.ecken-q .o { display: grid; grid-template-columns: repeat(3, 1fr); gap: .6mm 2mm; font-size: 8.6pt; }
.ecken-q .o span { display: flex; gap: 1mm; align-items: center; line-height: 1.15; } .ecken-q .o .e { font-size: 10pt; flex: none; }
.summe6 { display: grid; grid-template-columns: 50mm repeat(6, 1fr); gap: 1.5mm; align-items: center; flex: none; font: 700 9.5pt 'Bricolage'; color: var(--k); }
.summe6 > span:not(:first-child) { display: flex; gap: 1mm; align-items: center; justify-content: center; } .summe6 .e { font-size: 12pt; }
.summe6 i { width: 9mm; height: 7.5mm; border: 0.45mm solid var(--k); border-radius: 1.6mm; background: #fff; display: inline-block; }
.meine-treppe { display: grid; grid-template-columns: repeat(4, 1fr) 38mm; gap: 2mm; align-items: end; flex: none; }
.meine-treppe > div { background: var(--kz); border-radius: 3mm 3mm 0 0; padding: 2mm 2.5mm; display: flex; flex-direction: column; gap: 1mm; }
.meine-treppe .sn { font: 700 10pt 'Bricolage'; color: var(--k); }
.meine-treppe .l { border-bottom: 0.35mm solid var(--k); height: 9.5mm; }
.meine-treppe .ziel { background: var(--k); color: #fff; } .meine-treppe .ziel .sn { color: #fff; } .meine-treppe .ziel .l { border-color: #fff; }
.wuerfel6 { display: grid; grid-template-columns: repeat(6, 1fr); gap: 1.8mm; flex: none; }
.wuerfel6 > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 1.6mm; display: grid; justify-items: center; text-align: center; gap: .4mm; font-size: 8.4pt; background: #fff; }
.wuerfel6 .wz { width: 7mm; height: 7mm; border-radius: 1.8mm; background: var(--k); color: #fff; display: grid; place-items: center; font: 700 10pt 'Bricolage'; }
.wuerfel6 b { font: 700 9.6pt 'Bricolage'; color: var(--k); } .wuerfel6 .e { font-size: 14pt; }
.dil { border: 0.5mm solid var(--k); border-radius: 3.5mm; padding: 2.4mm 3.5mm; display: grid; gap: 1.5mm; flex: none; }
.dil-t { font-weight: 700; font-size: 10.2pt; }
.dil-o { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1mm 3mm; font-size: 9.6pt; }
.dil-o span { display: flex; align-items: center; gap: 1.5mm; } .dil-o i { width: 4.5mm; height: 4.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; flex: none; } .dil-o b { color: var(--k); font-family: 'Bricolage'; }
.dil-u { display: flex; flex-wrap: wrap; align-items: center; gap: 1mm 2mm; font-size: 9pt; }
.dil-u .lab { font-weight: 700; color: var(--k); }
.dil-u .wchip { border: 0.35mm solid var(--km); border-radius: 99px; padding: .2mm 2.2mm .2mm 1.2mm; display: inline-flex; gap: 1mm; align-items: center; font-weight: 700; }
.dil-u .sp { flex: 1; } .dil-u > span.kr { display: inline-flex; gap: 1.2mm; align-items: center; } .dil-u i { width: 4.2mm; height: 4.2mm; border: 0.45mm solid var(--k); border-radius: 1.1mm; display: inline-block; }
.fehler { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; flex: none; }
.fehler > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 2mm; display: grid; justify-items: center; text-align: center; gap: 1mm; font-size: 9pt; font-weight: 700; }
.fehler .e { font-size: 15pt; } .fehler b { font: 700 10pt 'Bricolage'; color: var(--k); }
.fehler .punkte span { width: 5.6mm; height: 5.6mm; font-size: 8pt; } .fehler .punkte { gap: .8mm; }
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
const merksatz = (t) => `<div class="merk">${t}</div>`;
const felder6 = (mitKreis = false) => `<div class="felder6">${FELDER.map(([e, t, b, f]) => `<div style="background:${f}"><span class="e">${e}</span><b>${t}</b><span>${b}</span>${mitKreis ? '<i></i>' : ''}</div>`).join('')}</div>`;
const gesichter = '😀 😐 🙁';


// ---------------------------------------------------------------- Heft
const pkt = (n = 5) => `<div class="punkte">${Array.from({ length: n }, (_, i) => `<span>${i + 1}</span>`).join('')}</div>`;
function heft() {
  zuruecksetzen(); NEU = {};
  const s = [];
  s.push(deckel('Stärken entdecken, Ziele planen, Berufe ausprobieren und sich gut vorstellen', [['i:u-jana', 80], ['g:u-yusuf', 80], ['i:u-nele', 60], ['a:u-sami', 80], ['n:u-ines', 80], ['u:u-tom', 82]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Jeder Mensch kann etwas gut, nicht nur in der Schule. Für einen Beruf zählen nicht nur Noten. In diesem Kapitel lauft ihr durch die Stärken-Ecken, probiert sechs Stationen aus und findet zu jeder Stärke viele Berufe. Am Ende kennst du ein oder zwei Felder, die zu dir passen.', [
    ['1.1', 'Die Stärken-Ecken', meta(['uhr', '15 Min'], ['raum', 'Raum'])],
    ['1.2', 'Der Stärken-Parcours', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['1.3', 'Das Berufe-Netz', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['1.4', 'Mein Stolz-Moment', meta(['uhr', '10 Min'], ['allein', 'allein'])],
  ], 'Was kann ich gut, und wohin kann mich das bringen?', 'i:k3-kopf'));

  s.push(seite(1, `${merk('ecken')}
    ${ueb('1.1', 'Die Stärken-Ecken', meta(['uhr', '15 Min'], ['raum', 'Raum']))}
    <p class="lead">Stärken lassen sich in sechs Felder ordnen. Im Raum hängt für jedes Feld ein Schild. Ihr lauft sechs Runden.</p>
    ${felder6()}
    ${aktion('raum', `So geht es ${mat(M.felder)}`, ['Eine Person liest eine Frage und die sechs Antworten vor. Jede Antwort gehört zu einer Ecke.', 'Geh in die Ecke, die am besten zu dir passt. Eure Lehrerin oder euer Lehrer geht auch. Es gibt kein Richtig und kein Falsch.', 'Kreis deine Antwort im Heft ein.', 'Nach sechs Runden zählst du: In welcher Ecke warst du am häufigsten?'])}
    <div class="ecken-q">${ECKEN.map(([f, a], i) => `<div><span class="n">${i + 1}</span><span class="q">${esc(f)}</span><span class="o">${a.map((x, j) => `<span><span class="e">${FELDER[j][0]}</span>${esc(x)}</span>`).join('')}</span></div>`).join('')}</div>
    <div class="summe6"><span>So oft war ich hier:</span>${FELDER.map(([e]) => `<span><span class="e">${e}</span><i></i></span>`).join('')}</div>
    ${wissen('Die meisten Menschen haben Stärken in mehr als einem Feld. <b>Du musst nicht in allem gut sein. Ein oder zwei Felder reichen.</b> Und: Deine Stärken zeigen sich auch außerhalb der Schule, zu Hause, im Verein, bei Freunden.')}
  `));

  s.push(seite(1, `${merk('parcours')}
    ${ueb('1.2', 'Der Stärken-Parcours', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Sechs Stationen, sechs Felder. Weißt du vorher, was dir liegt? Oder überrascht dich eine Station?</p>
    <div class="ankreuzen umbruch"><b style="color:#a35f00">Deine Vorhersage: Am meisten Spaß macht mir …</b>${FELDER.map(([e, t]) => `<span><i></i> ${e} ${t}</span>`).join('')}</div>
    ${aktion('gruppe', `So geht es ${mat(M.stationen, M.kritzel, M.lager)}`, ['Jede Person startet an einer anderen Station. Auf der Stations-Karte steht die Aufgabe.', 'Ihr habt fünf Minuten. Dann klingelt es, und alle gehen eine Station weiter.', 'Nach jeder Station: Kreis ein Gesicht ein. Und kreuz an, ob es dir leicht fiel.'])}
    <table class="tab"><thead><tr><th></th><th></th><th style="text-align:left">Station</th><th><span class="e">💛</span>gern?</th><th><span class="e">🍃</span>leicht?</th></tr></thead><tbody>
      ${PARCOURS.map(([k, t, a], i) => { const [e, f] = feldVon(k); return `<tr><td class="n">${i + 1}</td><td class="e">${e}</td><td><b>${t} (${f}):</b> ${esc(a)}</td><td class="g">${gesichter}</td><td class="c"><i></i></td></tr>`; }).join('')}
    </tbody></table>
    <div class="ankreuzen umbruch"><b>Am meisten Spaß hat mir gemacht:</b>${FELDER.map(([e, t]) => `<span><i></i> ${e} ${t}</span>`).join('')}</div>
    ${ankreuzen('Meine Vorhersage hat gestimmt:', ['ja', 'fast', 'nein, ich bin überrascht'])}
    ${wissen('Drei Spuren führen zu deinen Stärken. <b>Gern:</b> Was mache ich, ohne dass es jemand verlangt? <b>Leicht:</b> Was fällt mir leichter als anderen? <b>Gefragt:</b> Wofür fragen mich andere um Hilfe? Ausprobieren zeigt oft mehr als langes Nachdenken.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('u:k2-stab', 40), 'Kresse säen hat mir richtig Spaß gemacht. Das hätte ich nie gedacht!', 20)}</div>
  `));

  s.push(seite(1, `${merk('netz')}
    ${ueb('1.3', 'Das Berufe-Netz', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Zu einer Stärke passt nicht nur ein Beruf. Wie viele findet ihr in drei Minuten? Ihr spielt zwei Runden gegen euren eigenen Rekord.</p>
    ${aktion('karten', `So geht es ${mat(M.staerke, M.berufe)}`, ['Zieht eine Stärke-Karte und legt sie in die Mitte. Die 24 Berufe-Karten liegen offen auf dem Tisch.', 'Drei Minuten: Legt alle Berufe, zu denen die Stärke passt, wie ein Netz um die Karte herum.', 'Eure Lehrerin oder euer Lehrer darf einen Beruf wieder wegnehmen. Dann müsst ihr sagen, warum er passt. Gelingt das, darf er bleiben.', 'Runde 2: neue Stärke-Karte. Schafft ihr ein größeres Netz?'])}
    <div class="zeile2"><b>Unsere Stärke</b>${kreisEin(STAERKE_KARTEN.map(([e, t]) => e + ' ' + t))}</div>
    ${teil('!', 'Kreis die Berufe ein, die in eurem Netz aus Runde 1 liegen.')}
    <div class="kraster">${BERUFE.map(([e, w, k]) => `<div><span class="e">${e}</span><span>${esc(w)}<small>${feldVon(k)[1]}</small></span><i style="border-radius:50%"></i></div>`).join('')}</div>
    <div class="ankreuzen">${feld('Runde 1:', 'Berufe', 14)}${feld('Runde 2:', 'Berufe', 14)}</div>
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
    ${merksatz('Du musst heute noch nicht wissen, was du später wirst. Eine Richtung reicht.')}
    <div style="flex:1"></div>
    ${check(['Ich kann Stärken nennen, die ich auch außerhalb der Schule zeige.', 'Ich weiß, welche ein oder zwei Felder zu mir passen.', 'Ich kann zu einer Stärke mehrere Berufe finden.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Ein Ziel ist der Anfang. Aber wie kommt man hin? In diesem Kapitel testet ihr mit einer Ball-Staffel, was ein klares Ziel bringt. Ihr legt Ziel-Treppen auf den Boden, lauft durch einen Hindernis-Parcours mit Wenn-dann-Plänen und übt, nach einem Rückschlag weiterzumachen.', [
    ['2.1', 'Die Ball-Staffel', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['2.2', 'Die Ziel-Treppe', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['2.3', 'Der Hindernis-Parcours', meta(['uhr', '25 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
    ['2.4', 'Absage. Und jetzt?', meta(['uhr', '10 Min'], ['gruppe', 'Gruppe'])],
  ], 'Wie erreiche ich ein Ziel, Schritt für Schritt?', 'i:k4-ziel'));

  s.push(seite(2, `${merk('staffel')}
    ${ueb('2.1', 'Die Ball-Staffel', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Ein Ball wandert durch eure Gruppe. Wie schnell schafft ihr das? Ihr spielt drei Runden. Erst ohne Ziel, dann mit einem klaren Ziel. Was ändert sich?</p>
    ${vorhersage('Den größten Sprung machen wir von Runde …', ['1 zu 2', '2 zu 3', 'gar nicht'])}
    <div class="zwei" style="grid-template-columns:1fr 44mm;align-items:center">
      ${aktion('ball', 'So geht es', ['Stellt euch im Kreis auf. Der Ball geht zweimal durch alle Hände, nie zur Person direkt neben dir. Zu dritt spielt eure Lehrerin oder euer Lehrer mit.', '<b>Runde 1 und 2:</b> Ihr hört nur: „Gebt euer Bestes.“ Die Zeit wird gestoppt.', '<b>Runde 3:</b> Jetzt bekommt ihr ein klares Ziel: eure beste Zeit minus drei Sekunden.', 'Rechnet: Um wie viele Sekunden seid ihr jedes Mal schneller geworden?'])}
      <div>${staffelSvg()}</div>
    </div>
    <div class="mass2">
      <span></span><span class="k">Runde 1</span><span class="k">Runde 2</span><span class="k">Runde 3</span>
      <span><span class="e">⏱️</span> <b>Zeit</b></span><span class="z"><i></i>Sek.</span><span class="z"><i></i>Sek.</span><span class="z"><i></i>Sek.</span>
      <span><span class="e">🎯</span> <b>Ziel</b></span><span class="z">„Gebt euer Bestes.“</span><span class="z">„Gebt euer Bestes.“</span><span class="z"><i></i>Sek.</span>
    </div>
    <div class="ankreuzen">${feld('Von Runde 1 zu 2 schneller um', 'Sek.', 12)}${feld('Von Runde 2 zu 3 schneller um', 'Sek.', 12)}</div>
    ${wissen('Beim Üben wird man meistens erst schnell besser, dann immer langsamer. Werdet ihr in Runde 3 trotzdem noch einmal deutlich schneller, hat wohl das Ziel geholfen. In vielen Versuchen schafften Menschen mit einem klaren, etwas schweren Ziel mehr als mit „Gib dein Bestes“ (Locke und Latham, 2002). <b>Ein klares Ziel sagt: was genau und bis wann.</b>')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('a:k2-sport', 42), 'Noch zwei Sekunden schneller, dann haben wir es!', 20)}</div>
  `));

  s.push(seite(2, `${merk('treppe')}
    ${ueb('2.2', 'Die Ziel-Treppe', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Ein großes Ziel wirkt oft wie ein Berg. Mit kleinen Stufen kommt man hinauf. <b>Groß denken, klein anfangen.</b></p>
    ${aktion('raum', `So geht es ${mat(M.treppe)}`, ['Nehmt eine Ziel-Karte und die vier Schritt-Karten dazu, gemischt.', 'Legt die Schritte als Treppe auf den Boden: unten der erste, kleinste Schritt, oben das Ziel.', 'Geht die Treppe hinauf. Bei jeder Stufe liest eine Person den Schritt laut vor. Stimmt die Reihenfolge?', 'Dann die nächste Ziel-Karte. Wer schafft die Treppe am schnellsten?'])}
    ${teil(1, 'Zwei Treppen aus dem Spiel. Trag die Reihenfolge ein: 1 bis 4.')}
    <div class="treppe2">${TREPPEN.slice(0, 2).map(([e, z, st], j) => `<div><span class="zt"><span class="e">${e}</span>${esc(z)}</span>${MISCHUNG[j].map((k) => `<span class="st"><i></i>${esc(st[k])}</span>`).join('')}</div>`).join('')}</div>
    ${teil(2, 'Meine eigene Ziel-Treppe. Mach dein Ziel klar.')}
    <div class="zeile2"><b>Was genau?</b>${kreisEin(ZIEL_WAS)}</div>
    <div class="zeile2"><b>Bis wann?</b>${kreisEin(ZIEL_WANN)}</div>
    <div class="meine-treppe">${[1, 2, 3, 4].map((n) => `<div style="height:${20 + n * 7}mm"><span class="sn">👣 Stufe ${n}${n === 1 ? ': heute oder morgen' : ''}</span><span class="l"></span></div>`).join('')}<div class="ziel" style="height:52mm"><span class="sn">🎯 Mein Ziel</span><span class="l"></span><span class="l"></span><span class="l"></span></div></div>
    ${wissen('Der erste Schritt soll so klein sein, dass du ihn heute oder morgen machen kannst. Dann fängst du wirklich an. Jede Stufe, die du schaffst, macht Mut für die nächste.')}
  `));

  s.push(seite(2, `${merk('hindernis')}
    ${ueb('2.3', 'Der Hindernis-Parcours', meta(['uhr', '25 Min'], ['paar', 'zu zweit'], ['raum', 'Raum']))}
    <p class="lead">Auf dem Weg zum Ziel kommen fast immer Hindernisse. Wer vorher einen Plan hat, kommt drüber: <b>„Wenn …, dann …“</b></p>
    ${aktion('raum', `So geht es ${mat(M.hindernis)}`, ['Quer durch den Raum liegen sechs Hindernis-Karten auf dem Boden. Am Ende liegt euer Ziel.', 'Zu zweit geht ihr los. Vor jedem Hindernis bleibt ihr stehen. A liest es vor und sagt einen Plan: „Wenn …, dann …“', 'B prüft: Hat der Plan ein Wenn und ein Dann? Sagt er genau, was A tut? Wenn ja: Steigt über das Hindernis. Zu dritt prüfen zwei.', 'Beim nächsten Hindernis tauscht ihr. Schafft ihr alle sechs?'])}
    ${teil('!', 'Verbinde jedes Hindernis mit einem Plan, der passt.')}
    <div class="verbinden">
      <div class="vb-spalte stopp"><span class="vb-kopf">🚧 Wenn …</span>${HINDERNISSE.map(([e, t]) => `<span class="vb">${e} ${esc(t)}<i></i></span>`).join('')}</div>
      <div></div>
      <div class="vb-spalte weiter"><span class="vb-kopf">✅ … dann</span>${DANN_REIHE.map((k) => `<span class="vb"><i></i>${esc(DANN[k])}</span>`).join('')}</div>
    </div>
    <div class="satz"><b style="color:var(--k)">Mein Hindernis: Wenn</b><span class="l"></span></div>
    <div class="satz"><b style="color:var(--k)">dann</b><span class="l"></span></div>
    ${wissen('Wer sich das Hindernis vorher vorstellt und einen Wenn-dann-Plan macht, erreicht Ziele öfter (Gollwitzer und Sheeran, 2006; Oettingen, 2014). Im schwierigen Moment ist der Plan schon da. <b>Klar, klein, Wenn-dann: So planst du ein Ziel.</b>')}
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Absage. Und jetzt?', meta(['uhr', '10 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Rückschläge gehören dazu, auch bei Profis. Wichtig ist, was du danach tust. Wie viele Ideen findet ihr in einer Minute?</p>
    ${vorhersage('Wie viele Schritte findet ihr pro Rückschlag?', ['1 bis 3', '4 bis 6', 'mehr als 6'])}
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('uhr', 'So geht es', ['Eine Person liest einen Rückschlag vor. Die Uhr läuft eine Minute.', 'Ruft nächste Schritte. Es zählt nur, was man heute oder morgen wirklich tun kann.', 'Tragt die Zahl ein. Wählt zusammen den besten Schritt.'])}
      ${peep('i:k3-nochnicht', 44)}
    </div>
    <table class="rueckschlag"><thead><tr><th>Rückschlag</th><th>Zahl</th><th>Unser bester Schritt</th></tr></thead><tbody>${RUECKSCHLAEGE.map(([e, t]) => `<tr><td><span class="e">${e}</span><span>${esc(t)}</span></td><td><i></i></td><td class="l"></td></tr>`).join('')}</tbody></table>
    ${fall('Du willst in eine Autowerkstatt. Heute kam die dritte Absage.', 'Was tust du?', ['weitere Werkstätten fragen', 'einen anderen Beruf suchen', 'erst jemanden fragen'])}
    <div style="flex:1"></div>
    ${check(['Ich kann ein Ziel klar sagen: was genau und bis wann.', 'Ich kann ein großes Ziel in kleine Schritte teilen.', 'Ich kann für ein Hindernis einen Wenn-dann-Plan machen.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Es gibt sehr viele Berufe. Der Name sagt aber wenig darüber, was man den ganzen Tag tut. In diesem Kapitel zeigt ihr Berufe ohne Worte, testet, ob ihr einen Beruf am Namen erkennt, und übt im Rollenspiel den ersten Tag im Praktikum. Am Ende schreibst du eine Postkarte aus deinem Arbeitstag.', [
    ['3.1', 'Berufe zeigen und raten', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['3.2', 'Name oder Alltag?', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['3.3', 'Der erste Tag im Praktikum', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt'])],
    ['3.4', 'Meine Arbeits-Postkarte', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Welche Berufe gibt es, und welcher passt zu mir?', 'u:k3-kopf'));

  s.push(seite(3, `${merk('zeigen')}
    ${ueb('3.1', 'Berufe zeigen und raten', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Ein Beruf ohne Worte: Was tut man dort mit den Händen, mit dem Körper? Der Würfel sagt, wie du ihn zeigst.</p>
    ${aktion('karten', `So geht es ${mat(M.berufe)}`, ['Zieh eine Berufe-Karte. Lies leise, was man in dem Beruf tut.', 'Würfle. Die Zahl sagt, wie du den Beruf zeigst. Du hast 30 Sekunden.', 'Die anderen raten zuerst das Feld, dann den Beruf. Wer richtig rät, ist als Nächstes dran.'])}
    <div class="wuerfel6">${DARSTELLEN.map(([e, t, b], i) => `<div><span class="wz">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span>${esc(b)}</span></div>`).join('')}</div>
    <div class="ankreuzen">${feld('Wir haben erraten:', 'Berufe', 14)}</div>
    <div class="ankreuzen umbruch"><b>Am leichtesten zu raten war:</b>${DARSTELLEN.slice(0, 5).map(([e, t]) => `<span><i></i> ${t}</span>`).join('')}</div>
    ${teil('!', 'Berufsfelder. Kreuz die Felder an, die dich interessieren.')}
    <div class="kraster" style="grid-template-columns:repeat(2,minmax(0,1fr))">${BERUFSFELDER.map(([e, t]) => `<div><span class="e">${e}</span><span>${esc(t)}</span><i></i></div>`).join('')}</div>
    ${wissen('Es gibt Hunderte Berufe. Man ordnet sie in Felder. In jedem Feld gibt es viele Berufe. <b>Schau zuerst, welches Feld dich interessiert. Dann schau dir die Berufe darin an.</b>')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('i:k4-auktion', 42), 'Er schiebt etwas in den Ofen! Bäcker?', 20)}
      ${sprecher(peep('u:k1-name', 42), 'Fast! Er verziert danach eine Torte.', 20)}
    </div>
  `));

  s.push(seite(3, `${merk('alltag')}
    ${ueb('3.2', 'Name oder Alltag?', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Kannst du am Namen eines Berufs erkennen, ob er zu dir passt? Ein Experiment in zwei Runden.</p>
    ${vorhersage('Wie viele Urteile ändern sich in Runde 2?', ['keins', 'ein oder zwei', 'drei oder mehr'])}
    ${aktion('gruppe', 'So geht es', ['<b>Runde 1:</b> Ihr hört nur den Namen. Du hast drei Sekunden: Daumen hoch oder runter? Kreis ein.', '<b>Runde 2:</b> Eure Lehrerin oder euer Lehrer liest vor, wie ein normaler Arbeitstag aussieht. Entscheide noch einmal.', 'Zähl: Bei wie vielen Berufen hast du deine Meinung geändert?'])}
    <table class="tab"><thead><tr><th></th><th></th><th style="text-align:left">Beruf</th><th><span class="e">🏷️</span>Runde 1: nur Name</th><th><span class="e">☀️</span>Runde 2: Arbeitstag</th><th><span class="e">🔄</span>geändert?</th></tr></thead><tbody>
      ${ALLTAG.map(([e, t], i) => `<tr><td class="n">${i + 1}</td><td class="e">${e}</td><td><b>${t}</b></td><td class="g">👍 👎</td><td class="g">👍 👎</td><td class="c"><i></i></td></tr>`).join('')}
    </tbody></table>
    <div class="ankreuzen">${feld('So viele Urteile habe ich geändert:', 'von 6', 14)}</div>
    ${teil('!', 'Was ist mir bei der Arbeit wichtig? Kreuz an.')}
    ${tickliste([['🌤️', 'draußen arbeiten'], ['🏢', 'drinnen arbeiten'], ['👥', 'im Team'], ['🧍', 'eher allein'], ['🌅', 'früh anfangen'], ['🌙', 'später anfangen'], ['🧤', 'mit den Händen'], ['💻', 'am Computer'], ['🗣️', 'mit Kunden reden']], 3)}
    ${wissen('Der Name eines Berufs sagt wenig. Wichtig ist, was du den ganzen Tag tust: drinnen oder draußen, allein oder mit Menschen, früh oder spät. <b>Frag immer: Wie sieht ein normaler Arbeitstag aus?</b>')}
  `));

  s.push(seite(3, `${merk('praktikum')}
    ${ueb('3.3', 'Der erste Tag im Praktikum', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Im Praktikum (Stage) arbeitest du ein paar Tage in einem Betrieb mit. Am ersten Tag ist vieles neu. Vier Regeln helfen.</p>
    <div class="kraster">${PRAKTIKUM_REGELN.map(([e, t]) => `<div style="grid-template-columns:auto 1fr"><span class="e">${e}</span><span>${t}</span></div>`).join('')}</div>
    ${aktion('karten', `Das Rollenspiel zu dritt ${mat(M.praktikum)}`, ['A ist im Praktikum und zieht eine Szenen-Karte. B spielt die Chefin oder den Chef und sagt den Satz von der Karte.', 'A reagiert. Welche Regel hilft hier? C beobachtet und kreuzt an.', 'B antwortet freundlich. Dann tauscht ihr die Rollen.'])}
    <table class="tab"><thead><tr><th></th><th></th><th style="text-align:left">Szene</th>${PRAKTIKUM_REGELN.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${PRAKTIKUM.map(([e, t], i) => `<tr><td class="n">${i + 1}</td><td class="e">${e}</td><td>${esc(t)}</td>${PRAKTIKUM_REGELN.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${teil('?', 'Eine Zwickmühle. Hier gibt es keine richtige Antwort. Stellt euch zu A, B oder C.')}
    <div class="dil"><div class="dil-t">${esc(ZWICK.t)}</div>
      <div class="dil-o">${ZWICK.o.map((o, j) => `<span><i></i><b>${'ABC'[j]}</b> ${esc(o)}</span>`).join('')}</div>
      <div class="dil-u"><span class="lab">Mir war wichtiger:</span>${ZWICK.w.map(([e, w]) => `<span class="wchip"><span class="e">${e}</span>${esc(w)}</span>`).join(' oder ')}<span class="sp"></span><span class="lab">Wechsel-Frage:</span><span class="kr"><i></i> Ich bleibe.</span><span class="kr"><i></i> Ich wechsle.</span></div></div>
    ${wissen('<b>Jedes Praktikum zeigt dir etwas, auch wenn der Beruf nicht passt.</b> „Passt nicht“ ist ein gutes Ergebnis. In Luxemburg lernen viele ihren Beruf in einer <b>Lehre</b>: Du arbeitest in einem Betrieb und lernst in der Schule. Am Ende gibt es zum Beispiel ein <b>CCP</b> oder ein <b>DAP</b>. Welcher Weg zu dir passt, klärst du mit der Beratung in deiner Schule.')}
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Meine Arbeits-Postkarte', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Eine kurze Reise im Kopf. Es geht nicht um den perfekten Beruf. Es geht darum, was dir gefällt.</p>
    ${aktion('herz', 'So geht es', ['Setz dich bequem hin, Augen zu. Eure Lehrerin oder euer Lehrer liest langsam vor.', 'Stell dir vor: Es ist Morgen. Du gehst zur Arbeit. Wohin? Was machen deine Hände? Wer ist bei dir?', 'Der Tag ist vorbei. Wie fühlst du dich? Atme tief aus und öffne die Augen.', 'Mal ein Bild von deinem Arbeitstag auf die Postkarte. Kreuz rechts an, was passt.'])}
    <div class="postkarte"><div class="bildf"><span>${ic('stift')} Mein Arbeitstag</span></div>
      <div class="rechts"><span class="marke">⭐</span><b style="color:var(--k)">Grüße aus meinem Arbeitstag!</b>
        ${['🌤️ draußen', '🏢 drinnen', '👥 mit Menschen', '🐾 mit Tieren', '🧤 mit den Händen', '💻 am Computer'].map((t) => `<span style="display:flex;gap:1.5mm;align-items:center"><i style="width:4.6mm;height:4.6mm;border:0.45mm solid var(--k);border-radius:1.2mm;display:inline-block"></i>${t}</span>`).join('')}</div></div>
    ${teil('!', 'Mein nächster Schritt. Kreuz einen an und schreib dazu, bis wann.')}
    ${tickliste(NAECHSTER, 2)}
    <div class="satz"><b style="color:var(--k)">Bis wann?</b><span class="l"></span></div>
    ${check(['Ich kann ein paar Berufsfelder nennen.', 'Ich frage, wie ein normaler Arbeitstag aussieht.', 'Ich weiß, was mir im Praktikum hilft und wo ich Beratung bekomme.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Ob im Praktikum oder in einem Gespräch: Der erste Eindruck zählt. Du musst nicht perfekt sein. In diesem Kapitel testet ihr, welche Kleinigkeit an der Tür am meisten ausmacht, stellt euch immer wieder vor und telefoniert Rücken an Rücken. Zum Schluss übt ihr, ruhig zu bleiben, bevor es losgeht.', [
    ['4.1', 'Fünf Sekunden an der Tür', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['4.2', 'Die Vorstellungs-Runde', meta(['uhr', '30 Min'], ['gruppe', 'zu dritt'])],
    ['4.3', 'Telefon Rücken an Rücken', meta(['uhr', '25 Min'], ['paar', 'zu zweit'])],
    ['4.4', 'Im Wartezimmer', meta(['uhr', '12 Min'], ['gruppe', 'Gruppe'])],
  ], 'Wie stelle ich mich gut vor?', 'n:k3-kopf'));

  s.push(seite(4, `${merk('tuer')}
    ${ueb('4.1', 'Fünf Sekunden an der Tür', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Jemand kommt zur Tür herein und sagt: „Guten Tag. Ich komme wegen des Praktikums.“ Fünfmal: einmal ohne Fehler, viermal mit einem kleinen Fehler. Welcher Fehler kostet am meisten?</p>
    ${vorhersage('Am meisten kostet …', ['kein Blick', 'leise', 'Handy', 'kein Klopfen'])}
    ${aktion('gruppe', `So geht es ${mat(M.auftritt)}`, ['Eine Person zieht eine Auftritts-Karte. Nur sie sieht, welcher Fehler darauf steht.', 'Sie geht raus und kommt wieder herein. Die anderen schauen nur fünf Sekunden zu.', 'Alle geben Punkte: Würdest du diese Person ins Praktikum nehmen? 1 = nein, 5 = sofort. Dann ratet ihr den Fehler.', 'Die nächste Person zieht eine Karte. Am Ende übt jede Person den Auftritt ohne Fehler.'])}
    <div class="fehler">${AUFTRITTE.map(([e, t]) => `<div><span class="e">${e}</span><b>${t}</b>${pkt()}</div>`).join('')}</div>
    ${ankreuzen('Am meisten Punkte hat gekostet:', ['kein Blick', 'leise', 'Handy', 'kein Klopfen'])}
    ${teil('!', 'Was zählt am meisten? Drei Dinge.')}
    ${bunt(EINDRUCK, ['#5a4fcf', '#0e8a73', '#e08a0b'])}
    ${wissen('Menschen bilden sich in wenigen Sekunden einen ersten Eindruck, oft schon in einem Augenblick (Willis und Todorov, 2006). Die gute Nachricht: Du kannst ihn üben. <b>Pünktlich, freundlich, interessiert: Das zählt mehr als perfekte Sätze.</b>')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('u:k1-winken', 38), 'Guten Tag! Ich bin Mateo.', 18)}</div>
  `));

  s.push(seite(4, `${merk('vorstellen')}
    ${ueb('4.2', 'Die Vorstellungs-Runde', meta(['uhr', '30 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Eine gute Vorstellung hat drei Teile: <b>Grüßen, drei Sätze, eine Frage.</b> Bau zuerst deine Sätze. Dann übst du sie, immer wieder, bis du dich sicher fühlst.</p>
    <div class="zeile2"><b>👋 Grüßen</b>${kreisEin(['Guten Tag.', 'Moien.', 'Bonjour.'])}</div>
    <div class="zeile2"><b>🗣️ Satz 1</b><div class="satz" style="font-size:10.5pt"><span>Ich heiße</span><span class="l"></span><span>und bin</span><span class="l" style="flex:0 0 14mm"></span><span>Jahre alt.</span></div></div>
    <div class="zeile2"><b>🗣️ Satz 2: Ich kann gut …</b>${kreisEin(KANN_GUT)}</div>
    <div class="zeile2"><b>🗣️ Satz 3</b><span style="font-weight:700">„Ich möchte sehen, wie ein Arbeitstag bei Ihnen aussieht.“</span></div>
    <div class="zeile2"><b>❓ Meine Frage</b>${kreisEin(FRAGEN)}</div>
    ${aktion('gruppe', `So geht die Runde zu dritt ${mat(M.betriebe)}`, ['B zieht eine Betriebs-Karte: Bäckerei, Hotel, Gärtnerei … A stellt sich vor: grüßen, drei Sätze, eine Frage.', 'B antwortet kurz. C hakt unten ab, was A gemacht hat.', 'Dann tauscht ihr die Rollen. Jede Person stellt sich zweimal vor, bei zwei Betrieben.'])}
    <table class="tab"><thead><tr><th style="text-align:left">Für C: Hat die Person das gemacht?</th><th><span class="e">👀</span>Blickkontakt</th><th><span class="e">🗣️</span>drei Sätze</th><th><span class="e">❓</span>eine Frage</th><th><span class="e">📊</span>meine Sicherheit 1–10</th></tr></thead><tbody>
      ${['Runde 1', 'Runde 2', 'Runde 3', 'Runde 4'].map((r) => `<tr><td><b>${r}</b></td><td class="c"><i></i></td><td class="c"><i></i></td><td class="c"><i></i></td><td class="z"><i></i></td></tr>`).join('')}
    </tbody></table>
  `));

  s.push(seite(4, `${merk('telefon')}
    ${ueb('4.3', 'Telefon Rücken an Rücken', meta(['uhr', '25 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Am Telefon siehst du niemanden. Namen und Uhrzeiten rauschen schnell vorbei. Schreibst du mehr richtig auf, wenn du nachfragst?</p>
    ${vorhersage('Mit Nachfragen schreibe ich …', ['mehr richtig auf', 'gleich viel', 'weniger'])}
    ${aktion('paar', `So geht es ${mat(M.telefon)}`, ['Setzt euch Rücken an Rücken. B hat eine Telefon-Karte und spielt den Betrieb. B spricht schnell.', 'A ruft an: „Guten Tag, hier ist … Ich rufe wegen eines Praktikums an.“ B sagt Name, Tag, Uhrzeit und was A mitbringen soll.', '<b>Anruf 1:</b> A darf nicht nachfragen, nur aufschreiben. <b>Anruf 2:</b> neue Karte. A soll nachfragen. Zu dritt schreibt C still mit.', 'B prüft mit der Karte: Wie viel stimmt? Dann tauscht ihr.'])}
    <div class="notiz">${['Anruf 1: ohne Nachfragen', 'Anruf 2: mit Nachfragen'].map((t) => `<div><b>📝 ${t}</b>${['Name', 'Tag', 'Uhrzeit', 'mitbringen'].map((f) => `<span class="f"><span>${f}:</span><i></i></span>`).join('')}<span class="ok">richtig: <span><i></i> von 4</span></span></div>`).join('')}</div>
    ${teil('!', 'Nachfrage-Sätze. Kreuz zwei an, die du benutzen willst.')}
    ${tickliste(NACHFRAGEN.map((t) => ['☎️', '„' + t + '“']), 2)}
    ${wissen('<b>Nachfragen ist höflich und klug.</b> Der Betrieb will, dass du pünktlich am richtigen Ort bist. Lass dir Namen und Uhrzeiten wiederholen und schreib sie sofort auf. Am Ende sagst du die wichtigsten Infos noch einmal: „Also Dienstag um halb sieben bei Frau Kremer.“')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('i:k2-kompass', 30), 'Können Sie die Uhrzeit bitte wiederholen?', 14)}
      ${sprecher(peep('n:k3-lesen', 30), 'Gern. Um halb sieben.', 14)}
    </div>
  `));

  s.push(seite(4, `${merk('warten')}
    ${ueb('4.4', 'Im Wartezimmer', meta(['uhr', '12 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Vor einem Gespräch klopft bei fast allen das Herz. Die Menschen im Betrieb wissen das. Erst bringt ihr den Ablauf in Ordnung, dann übt ihr Ruhe.</p>
    ${aktion('karten', `Die Ablauf-Karten ${mat(M.ablauf)}`, ['Die fünf Ablauf-Karten liegen gemischt auf dem Tisch. Legt sie zusammen in die richtige Reihenfolge. Wie schnell schafft ihr es?', 'Dann liest jede Person eine Karte laut vor, in der richtigen Reihenfolge.'])}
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

// ---------------------------------------------------------------- Material: jede Vorlage auf einer eigenen Seite
const MAT_CSS = `
.schild2 { flex: 1; display: flex; flex-direction: column; }
.schild2 > div { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4mm; text-align: center; border-bottom: 0.4mm dashed #8f9a94; padding: 6mm; }
.schild2 > div:last-child { border-bottom: 0; }
.schild2 .e { font-family: 'Noto Color Emoji'; font-size: 64pt; line-height: 1; }
.schild2 h1 { font-size: 46pt; } .schild2 p { font-size: 16pt; color: #5b6474; }
.gitter { flex: 1; display: grid; grid-auto-rows: 1fr; }
.klein-karten .karte { padding: 10mm 2.5mm 3mm; } .klein-karten .karte .e { font-size: 20pt; } .klein-karten .karte.text .w { font-size: 10.5pt; } .klein-karten .karte .band { font-size: 6pt; left: 2mm; right: 2mm; }
.lagerliste { flex: none; border: 0.6mm solid #8a6d3b; border-radius: 4mm; padding: 4mm 6mm; display: grid; gap: 2mm; }
`;

function material() {
  const b = [];
  const k = (key) => [MI[key].kap, MI[key].code, MI[key].titel, minfo(key)];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  // M1 Ecken-Schilder, zwei pro Seite
  const schild = ([e, t, s2, f]) => `<div style="background:${f}1f"><span class="e">${e}</span><h1 style="color:${f}">${t}</h1><p>${s2}</p></div>`;
  for (let i = 0; i < 6; i += 2) b.push(mseite(MI.felder.kap, MI.felder.code, MI.felder.titel + ` ${i / 2 + 1}/3`, minfo('felder'), `<div class="schild2">${schild(FELDER[i])}${schild(FELDER[i + 1])}</div>`));
  // M2 Stations-Karten
  b.push(mraster(...k('stationen'), PARCOURS.map(([kk, t, a, m]) => { const [e, f] = feldVon(kk); return karte('Station · ' + f, or[0], or[1], 'Übung 1.2', { e, w: t, s: a + ' Material: ' + m }); }), 2));
  // M3 Kritzel-Karten
  const kritzel = (n) => `<div class="karte"><div class="band" style="background:${vi[1]};color:${vi[0]}"><span>Kritzel-Karte</span><span>Übung 1.2</span></div><div style="width:42mm;height:42mm">${kritzelSvg(n)}</div><div class="s">Mach daraus ein Bild.</div></div>`;
  b.push(mraster(...k('kritzel'), [0, 1, 2, 3, 4, 5].map(kritzel), 2));
  // M4 Lager-Kärtchen und Bestell-Liste
  const ware = ['🧃', '🥫', '🧻', '🧴', '🧽', '🍝', '☕', '🧂', '🍫', '🥛'];
  const lk = (n) => `<div style="border:0.3mm dashed #8f9a94;display:grid;place-items:center;padding:2mm"><div style="width:100%;height:100%;border:0.6mm solid #8a6d3b;border-radius:3mm;display:grid;place-items:center;align-content:center;gap:1mm;background:#f6efe4"><span style="font-family:'Noto Color Emoji';font-size:22pt">${ware[n % 10]}</span><b style="font:700 18pt Bricolage;color:#5b4320">Nr. ${n + 1}</b></div></div>`;
  b.push(mseite(...k('lager'), `<div class="gitter" style="grid-template-columns:repeat(5,1fr)">${Array.from({ length: 20 }, (_, n) => lk(n)).join('')}</div>
    <div class="lagerliste"><b style="font:700 15pt Bricolage;color:#8a6d3b">📋 Bestell-Liste</b><span style="font-size:12pt">1. Sortiere alle Kärtchen nach Nummer, von 1 bis 20. Stoppt die Zeit.</span><span style="font-size:12pt">2. Pack diese Bestellung in eine Reihe: <b>Nr. 3 · Nr. 8 · Nr. 12 · Nr. 17 · Nr. 20</b>. Prüf jede Nummer zweimal.</span></div>`));
  // M5 Berufe-Karten (zwei Seiten)
  [0, 12].forEach((a, j) => b.push(mraster(MI.berufe.kap, MI.berufe.code, MI.berufe.titel + ` ${j + 1}/2`, minfo('berufe'), BERUFE.slice(a, a + 12).map(([e, w, kk, t]) => karte('Beruf · ' + feldVon(kk)[1], gr[0], gr[1], 'Übung 1.3 · 3.1', { e, w, s: t })))));
  // M6 Stärke-Karten
  b.push(mraster(...k('staerke'), STAERKE_KARTEN.map(([e, w]) => karte('Stärke', vi[0], vi[1], 'Übung 1.3', { e, w })), 2));
  // M7 Ziel- und Schritt-Karten (4 Ziele × 5 Karten)
  b.push(mseite(...k('treppe'), `<div class="raster" style="grid-template-columns:repeat(5,1fr)">${TREPPEN.flatMap(([e, z, st], i) => [karte('Ziel ' + (i + 1), ro[0], ro[1], 'Übung 2.2', { e, w: z }, 'text'), ...st.map((x) => karte('Schritt · Ziel ' + (i + 1), or[0], or[1], '2.2', { e: '👣', w: x }, 'text'))]).join('')}</div>`, 'klein-karten'));
  // M8 Hindernis-Karten
  b.push(mraster(...k('hindernis'), HINDERNISSE.map(([e, t]) => karte('Hindernis', ro[0], ro[1], 'Übung 2.3', { e, w: t, s: 'Sag deinen Plan: „Wenn …, dann …“' })), 2));
  // M9 Szenen-Karten Praktikum
  b.push(mraster(...k('praktikum'), PRAKTIKUM.map(([e, t, c]) => karte('Praktikum', gr[0], gr[1], 'Übung 3.3', { e, w: t, s: 'B sagt: „' + c + '“' }, 'text')), 2));
  // M10 Auftritts-Karten
  b.push(mraster(...k('auftritt'), [...AUFTRITTE.map(([e, t, a]) => karte('Auftritt', vi[0], vi[1], 'Übung 4.1', { e, w: t, s: a })), leerkarte('Auftritt', vi[0], vi[1], 'eigener Fehler')], 2));
  // M11 Betriebs-Karten
  b.push(mraster(...k('betriebe'), BETRIEBE.map(([e, w]) => karte('Betrieb', vi[0], vi[1], 'Übung 4.2', { e, w, s: 'Antworte kurz auf die Frage. Dann hakt C ab.' })), 2));
  // M12 Telefon-Karten
  b.push(mraster(...k('telefon'), TELEFON.map(([bt, n, t, z, m]) => karte('Telefon', ro[0], ro[1], 'Übung 4.3', { e: '☎️', w: bt, s: `„${bt}, ${n}, guten Tag.“ · Komm am ${t} um ${z} zu ${n.replace(/^Herr /, "Herrn ")}. Bring ${m} mit.` }, 'text')), 2));
  // M13 Ablauf-Karten
  b.push(mraster(...k('ablauf'), [...ABLAUF_MIX.map((kk) => karte('Ablauf', or[0], or[1], 'Übung 4.4', { e: ABLAUF[kk][0], w: ABLAUF[kk][1] })), leerkarte('Ablauf', or[0], or[1], 'eigener Schritt')], 2));
  return b.join('\n');
}

// ---------------------------------------------------------------- Kleines Lehrerheft: eine Seite je Doppelstunde
const { lseite, lband } = lehrerRahmen({ nr: '15', thema: 'Zukunft', KAP, kopfText: 'Lehrerheft' });
const LH_CSS = `
.l-kap { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.l-kap > div { border-radius: 3mm; padding: 2.4mm 3.4mm; background: var(--kz); font-size: 9pt; }
.l-kap b { font: 700 11pt 'Bricolage'; color: var(--k); display: block; margin-bottom: .6mm; }
.l-druck2 { columns: 2; column-gap: 6mm; font-size: 8.6pt; } .l-druck2 > div { break-inside: avoid; padding: .7mm 0; border-bottom: 0.25mm solid var(--linie); } .l-druck2 span { color: var(--leise); }
.l-loes { font-size: 8.8pt; } .l-loes i { color: var(--k); }
`;
const mc = (key) => mcode(M[key]);
function lehrerheft() {
  const p = [];
  p.push(lseite(null, `
    <div class="l-deckel"><span class="kicker">Kompass · Heft #15 · Lehrerheft · Fassung 7</span><h1>Zukunft · vier Doppelstunden</h1>
      <p>Vier Kapitel, je 100 Minuten. Gebaut für Gruppen von 3 bis 5 Jugendlichen, geht auch mit bis zu 12. Alles, was Sie drucken, steht im Material-Heft: jede Vorlage auf einer eigenen Seite mit Nummer (M1, M2 …). Dieselbe Nummer steht im Schülerheft bei der Übung.</p></div>
    <div class="l-kap">
      <div style="${kv(1)}"><b>1 · Was kann ich gut?</b>Stärken-Ecken · Stärken-Parcours mit sechs Stationen · Berufe-Netz mit Rekord · Mein Stolz-Moment</div>
      <div style="${kv(2)}"><b>2 · Ziele erreichen</b>Ball-Staffel in drei Runden (mit und ohne Ziel) · Ziel-Treppe und eigene Treppe · Hindernis-Parcours mit Wenn-dann · Absage. Und jetzt?</div>
      <div style="${kv(3)}"><b>3 · Berufe entdecken</b>Berufe zeigen mit dem Darstellungs-Würfel · Name oder Alltag? · Erster Tag im Praktikum mit Zwickmühle · Arbeits-Postkarte</div>
      <div style="${kv(4)}"><b>4 · Mich vorstellen</b>Fünf Sekunden an der Tür (Welcher Fehler kostet am meisten?) · Vorstellungs-Runde zu dritt · Telefon Rücken an Rücken · Wartezimmer · Zukunfts-Pass</div>
    </div>
    <div class="l-box weiss"><h3>Drucken (für eine Gruppe von 4 bis 5)</h3>
      <div class="l-druck2">${MATERIAL.map(([key, titel, ub, , , info]) => `<div>${mc(key)} <b>${titel}</b> <span>· ${ub} · ${info.split(' · ')[0]}</span></div>`).join('')}</div></div>
    <div class="l-zwei">
      ${lbox('Damit sich alle trauen', ['Alles ist freiwillig. Niemand muss heute wissen, was er werden will: „Eine Richtung reicht.“', 'Keine Berufe abwerten und keine Noten vergleichen. Jeder Beruf braucht Stärken.', 'Familie und Herkunft nicht ausfragen. Wer über die Arbeit der Eltern erzählen will, darf es.', 'Wer Angst vor der Zukunft zeigt oder schon viele Absagen hatte: allein ansprechen, Beratung in der Schule (SePAS, Orientierung) einbeziehen.'], 'warn')}
      ${lbox('Kleine Gruppe (3 Personen)', ['Sie machen mit: Stärken-Ecken, Ball-Staffel, „Absage. Und jetzt?“.', 'Parcours: Jede Person startet an einer anderen Station.', 'Praktikum, Vorstellungs-Runde und Telefon sind für drei gebaut (A, B, C beobachtet oder schreibt mit).', 'Berufe-Netz und Ball-Staffel spielen gegen den eigenen Rekord, nicht gegen andere Gruppen.'])}
    </div>`));

  // Kapitel 1
  p.push(lseite(1, `${lband(1, `Doppelstunde · 100 Min<br>Heft S. ${S('ecken') - 1}–${S('netz') + 1}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen entdecken, in welchen von sechs Feldern ihre Stärken liegen, prüfen ihre Einschätzung an kleinen echten Aufgaben und finden zu einer Stärke viele Berufe.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['sechs Ecken oder Stellen im Raum frei', 'Parcours: Bücher, Zeitungspapier, Schnur, Klebeband, Schere · Uhr · Stifte · Druck-Kugelschreiber, Schale · Becher, Watte, Kresse-Samen, Wasser', 'Wecker oder Klingel für den Stationswechsel'])}${lbox('Drucken', [`${mc('felder')} Ecken-Schilder · ${mc('stationen')} Stations-Karten`, `${mc('kritzel')} Kritzel-Karten · ${mc('lager')} Lager-Kärtchen`, `${mc('berufe')} Berufe-Karten · ${mc('staerke')} Stärke-Karten`])}</div>
    ${lablauf([
      ['0–5', `<b>Einstieg.</b> Kapitelseite. ${lsag('Für einen Beruf zählen nicht nur Noten. Heute sucht ihr, was ihr gut könnt.')}`, `S. ${S('ecken') - 1}`],
      ['5–20', `<b>1.1 Stärken-Ecken.</b> Ein Jugendlicher liest Frage und Antworten aus dem Heft vor, alle gehen in eine Ecke, Sie auch. Danach einkreisen und zählen. ${lsag('Ein oder zwei Felder reichen.')}`, `S. ${S('ecken')}`],
      ['20–60', `<b>1.2 Stärken-Parcours.</b> Vorhersage, dann sechs Stationen à 5 Minuten, jede Person startet woanders. Nach jeder Station Gesicht und „leicht?“. ${lsag('Hat dich eine Station überrascht?')}`, `S. ${S('parcours')}`],
      ['60–82', `<b>1.3 Berufe-Netz.</b> Zwei Runden à 3 Minuten. Sie nehmen pro Runde einen Beruf weg; bleibt er, wenn jemand sagt, warum er passt. ${lsag('Eine Stärke zeigt eine Richtung, nicht den einen Beruf.')}`, `S. ${S('netz')}`],
      ['82–92', `<b>1.4 Stolz-Moment.</b> Langsam anleiten, dann Felder ausmalen und Spur ankreuzen.`, `S. ${S('netz') + 1}`],
      ['92–100', `<b>Kapitel-Check.</b>`, `S. ${S('netz') + 1}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Stärken-Ecken mit vier Fragen. Parcours mit vier Stationen (Pack, Erklär, Kritzel, Lager). Berufe-Netz mit einer Runde.')}${lbox('Darauf achten', 'Keine Stärke ist besser als eine andere. Wer an einer Station scheitert, hat etwas über sich gelernt. Kresse-Becher dürfen mit nach Hause.', 'warn')}</div>
    ${lbox('Hintergrund', 'Die sechs Felder sind lose angelehnt an die Interessen-Typen nach Holland (1997), vereinfacht und gleich benannt wie im Online-Kapitel. Die Spuren „gern, leicht, gefragt“ sind eine Merkhilfe, kein Test.', 'leise')}`));

  // Kapitel 2
  p.push(lseite(2, `${lband(2, `Doppelstunde · 100 Min<br>Heft S. ${S('staffel') - 1}–${S('hindernis') + 1}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, was ein klares Ziel bewirkt, teilen ein großes Ziel in kleine Schritte, planen für Hindernisse mit Wenn-dann und üben, nach einem Rückschlag weiterzumachen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['ein Ball, eine Stoppuhr', 'freie Fläche für Treppe und Hindernis-Parcours'])}${lbox('Drucken', [`${mc('treppe')} Ziel- und Schritt-Karten`, `${mc('hindernis')} Hindernis-Karten`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('staffel') - 1}`],
      ['3–23', `<b>2.1 Ball-Staffel.</b> Reihenfolge festlegen (nie zum Nachbarn). Runde 1 und 2 „Gebt euer Bestes“, Runde 3 mit Ziel: beste Zeit minus drei Sekunden. Gewinne vergleichen. ${lsag('Ohne Ziel wird man beim Üben immer langsamer besser. Hat das Ziel noch etwas gebracht?')}`, `S. ${S('staffel')}`],
      ['23–53', `<b>2.2 Ziel-Treppe.</b> Zwei bis drei Treppen auf den Boden legen und hinaufgehen. Dann die eigene Treppe im Heft, Stufe 1 so klein, dass sie heute oder morgen geht.`, `S. ${S('treppe')}`],
      ['53–78', `<b>2.3 Hindernis-Parcours.</b> Paare (zu dritt prüfen zwei) gehen durch die sechs Hindernisse. Danach verbinden und eigenen Wenn-dann-Plan schreiben. Lösung: ${HINDERNISSE.map((x, i) => `${i + 1} → ${DANN_REIHE.indexOf(i) + 1}`).join(', ')}.`, `S. ${S('hindernis')}`],
      ['78–90', `<b>2.4 Absage. Und jetzt?</b> Vier Runden je eine Minute, Sie machen die Striche. „Nicht aufgeben“ zählt nicht: Was genau tust du, und wann? Dann die Zwickmühle. Wechsel-Frage: Eine Werkstatt sagt: „In einem halben Jahr vielleicht.“ Bleibst du dabei?`, `S. ${S('hindernis') + 1}`],
      ['90–100', `<b>Kapitel-Check.</b>`, `S. ${S('hindernis') + 1}`],
    ])}
    ${lbox('Lösung Ziel-Treppe (Heft)', `<p class="l-loes">${TREPPEN.slice(0, 2).map(([, z, st], j) => `<b>${esc(z)}</b> ${MISCHUNG[j].map((kk) => kk + 1).join(' · ')}`).join('<br>')}</p>`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Ball-Staffel mit zwei Runden (ohne, dann mit Ziel). Eine Treppe auf dem Boden.')}${lbox('Darauf achten', 'Die eigenen Ziele sind privat. Ein Ziel soll schwer, aber zu schaffen sein. Der Ball wird geworfen, nicht geschossen.', 'warn')}</div>
    ${IPAD_BOX}
    ${lbox('Hintergrund', 'Klare, herausfordernde Ziele wirken besser als „Gib dein Bestes“ (Locke und Latham 2002). Wenn-dann-Pläne: Gollwitzer und Sheeran 2006. Mentales Kontrastieren (WOOP): Oettingen 2014.', 'leise')}`));

  // Kapitel 3
  p.push(lseite(3, `${lband(3, `Doppelstunde · 100 Min<br>Heft S. ${S('zeigen') - 1}–${S('praktikum') + 1}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen lernen Berufsfelder kennen, merken, dass der Name eines Berufs wenig über den Alltag sagt, üben den ersten Tag im Praktikum und wählen einen nächsten Schritt.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['ein Würfel, Papier und Stifte zum Zeichnen', 'die Arbeitstage zum Vorlesen (unten)'])}${lbox('Drucken', [`${mc('berufe')} Berufe-Karten (aus Kapitel 1)`, `${mc('praktikum')} Szenen-Karten Praktikum`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('zeigen') - 1}`],
      ['3–23', `<b>3.1 Berufe zeigen.</b> Karte ziehen, würfeln, 30 Sekunden zeigen, die anderen raten Feld und Beruf. Danach Felder ankreuzen.`, `S. ${S('zeigen')}`],
      ['23–43', `<b>3.2 Name oder Alltag?</b> Runde 1 nur Namen (3 Sekunden). Runde 2: Sie lesen die Arbeitstage vor (unten). ${lsag('Frag immer: Wie sieht ein normaler Arbeitstag aus?')}`, `S. ${S('alltag')}`],
      ['43–78', `<b>3.3 Praktikum.</b> Vier Regeln lesen, Rollenspiel zu dritt mit Szenen-Karten. Dann die Zwickmühle: Alle stellen sich zu A, B oder C, ein Satz pro Gruppe, dann Ihre Wechsel-Frage: <i>${esc(ZWICK.wechsel)}</i>`, `S. ${S('praktikum')}`],
      ['78–93', `<b>3.4 Postkarte.</b> Langsam anleiten, dann malen und den nächsten Schritt mit Datum wählen.`, `S. ${S('praktikum') + 1}`],
      ['93–100', `<b>Kapitel-Check.</b> Wo ist die Beratung in der Schule?`, `S. ${S('praktikum') + 1}`],
    ])}
    ${lbox('Zum Vorlesen: Arbeitstage (3.2)', `<ol class="l-liste l-loes">${ALLTAG.map(([, t, a]) => `<li><b>${esc(t)}:</b> ${esc(a)}</li>`).join('')}</ol>`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Bei 3.1 zwei Runden pro Person. Bei 3.3 drei Szenen. Die Postkarte zu Hause malen.')}${lbox('Darauf achten', 'Keine Rangliste der Berufe. CCP und DAP nur nennen; Einzelheiten (Zugang, Lehrstellen) kennt die Orientierungsberatung. Die Zwickmühle hat keine richtige Antwort.', 'warn')}</div>`));

  // Kapitel 4
  p.push(lseite(4, `${lband(4, `Doppelstunde · 100 Min<br>Heft S. ${S('tuer') - 1}–${S('warten') + 1}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, welche Kleinigkeiten den ersten Eindruck prägen, stellen sich mit drei Sätzen und einer Frage vor, fragen am Telefon nach und beruhigen sich vor einem Gespräch.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['eine Tür (Klassentür)', 'Stifte für die Notizzettel'])}${lbox('Drucken', [`${mc('auftritt')} Auftritts-Karten · ${mc('betriebe')} Betriebs-Karten`, `${mc('telefon')} Telefon-Karten · ${mc('ablauf')} Ablauf-Karten`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('tuer') - 1}`],
      ['3–23', `<b>4.1 Fünf Sekunden an der Tür.</b> Vorhersage. Fünf Auftritte nach Karte, alle geben Punkte und raten den Fehler. Vergleichen: Welcher Fehler kostete am meisten? Dann üben alle den Auftritt ohne Fehler. ${lsag('Pünktlich, freundlich, interessiert: Das zählt mehr als perfekte Sätze.')}`, `S. ${S('tuer')}`],
      ['23–53', `<b>4.2 Vorstellungs-Runde.</b> Erst die eigenen Sätze bauen (10 Min), dann zu dritt A, B, C, jede Person zweimal. Sicherheit 1–10 eintragen.`, `S. ${S('vorstellen')}`],
      ['53–78', `<b>4.3 Telefon.</b> Rücken an Rücken. Anruf 1 ohne, Anruf 2 mit Nachfragen, neue Karte. Vergleichen. ${lsag('Nachfragen ist höflich und klug.')}`, `S. ${S('telefon')}`],
      ['78–92', `<b>4.4 Wartezimmer.</b> Ablauf-Karten legen. Lösung: ${ABLAUF.map(([, t]) => esc(t)).join(' → ')}. Dann Atemübung.`, `S. ${S('warten')}`],
      ['92–100', `<b>Kapitel-Check und Zukunfts-Pass.</b> Den Pass ausfüllen, Raum des SePAS eintragen.`, `S. ${S('warten')}–${S('warten') + 1}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Bei 4.1 drei Auftritte. Bei 4.2 jede Person einmal. Den Pass zu Hause ausfüllen.')}${lbox('Darauf achten', 'Beim Auftritt nur die Fehler der Karte spielen, niemanden nachmachen. Wer starke Angst vor Gesprächen hat, darf zuerst C (Beobachter) sein. Mehrsprachigkeit ist eine Stärke: „Moien“ und „Bonjour“ sind willkommen.', 'warn')}</div>
    <div style="flex:1"></div>
    ${lbox('Quellen', 'Interessen-Typen: Holland 1997. Ziele: Locke und Latham 2002. Wenn-dann-Pläne: Gollwitzer und Sheeran 2006; WOOP: Oettingen 2014. Erster Eindruck: Willis und Todorov 2006; Ambady und Rosenthal 1993. Berufsausbildung in Luxemburg (CCP, DAP): Orientierungsberatung der Schule.', 'leise')}`));
  return p.join('\n');
}

// ---------------------------------------------------------------- Ausgabe
heft(); MARKEN = { ...NEU };   // erster Durchlauf: Seitenzahlen sammeln
const HEFT_HTML = heft();
await ausgeben(ZIEL, [
  ['Kompass-15-Zukunft-Heft', 'Kompass #15 Zukunft · Heft', HEFT_CSS + ZUK_CSS + MPILL_CSS, HEFT_HTML],
  ['Kompass-15-Zukunft-Lehrerheft', 'Kompass #15 Zukunft · Lehrerheft', LEHRERHEFT_CSS + LH_CSS, lehrerheft()],
  ['Kompass-15-Zukunft-Material', 'Kompass #15 Zukunft · Material', MATERIAL_CSS + MAT_CSS, material()],
], { heft: '15-zukunft' });
