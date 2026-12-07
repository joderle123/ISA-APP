// KOMPASS #12 „Fokus“ – Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde, gebaut nach dem Muster von #10 Mobbing (siehe README.md, Abschnitt „Vorgehen“).
//   1 Was lenkt mich ab? · 2 Eins nach dem anderen · 3 Dranbleiben · 4 Mein Lernplatz
//   node tools/kompass/fokus.mjs [<zielordner>]        (Standard: offline/kompass)
// Die Stunde in der Klasse ist das Erleben in der Gruppe (Experimente, Bewegung, Karten legen, Stationen).
// Die Online-Kapitel KP12-1 … KP12-4 (insel/src/lycee/kurs/kp12.js) vertiefen allein, mit anderen Beispielen.
// Gleiche Merkwörter wie online: Taschenlampe, außen oder innen, Gedanken-Zettel, Mini-Schritt, eins nach dem anderen,
// Timer und Pause, „zurück“, Wenn-dann-Plan, Belohnung, Start-Ritual, probieren – markieren – fragen.
// Viele Jugendliche mit Aufmerksamkeitsproblemen: kurze Phasen, Bewegung, Tricks zum Ausprobieren, keine Diagnose-Wörter im Heft.
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, zeichnen, rahmen, HEFT_CSS, KARTEN_CSS, LEHRER_CSS, videoBox, lehrerFuss, zeitplan, sag, ausgeben, raster, karte, leerkarte } from './basis.mjs';
import { vid } from './videos.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
// Figuren aus vorhandenen Heften (keine neuen): ak = #08 Akku, d = #03 Druck, n = #07 Netz, i = #01 Ich, g = #04 Gedanken, f = #02 Gefühle
const FIG = { ak: peepsLaden('peeps-akku.json'), d: peepsLaden('peeps-druck.json'), n: peepsLaden('peeps-netz.json'), i: peepsLaden('peeps-ich.json'), g: peepsLaden('peeps-gedanken.json'), f: peepsLaden('peeps-gefuehle.json') };
const peep = (k, h, extra = '') => { const [d, s] = k.split(':'); return FIG[d](s, h, extra); };
const KAP = kapitel({
  1: ['Was lenkt mich ab?', 'Die Taschenlampe im Kopf'],
  2: ['Eins nach dem anderen', 'Große Aufgaben klein schneiden'],
  3: ['Dranbleiben', 'Mit Timer, Plan und Pause'],
  4: ['Mein Lernplatz', 'Gut vorbereitet anfangen'],
});
const { seite, opener, deckel, zuruecksetzen } = rahmen({ nr: '12', thema: 'Fokus', KAP, peep, fussText: 'Ablenkung ist normal. Du kannst viel dagegen tun.' });

// ---------------------------------------------------------------- Zufall mit festem Startwert (jede Ausgabe gleich)
function zufall(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function mischen(l, seed) { const r = zufall(seed), a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------------------------------------------------------------- Inhalte
// Kapitel 1
// Ablenker-Karten für die Ablenker-Wand (andere Beispiele als online): [Zeichen, Text, außen/innen]
const ABLENKER = [
  ['🐝', 'Eine Biene fliegt gegen das Fenster.', 'außen'], ['🎶', 'Ein Lied geht dir nicht aus dem Kopf.', 'innen'], ['🚪', 'Die Tür knallt zu.', 'außen'],
  ['🥱', 'Du hast heute schlecht geschlafen.', 'innen'], ['🖊️', 'Jemand klickt immer wieder mit dem Kuli.', 'außen'], ['⚽', 'Du freust dich auf das Training heute.', 'innen'],
  ['👟', 'Dein Nachbar hat neue Schuhe an.', 'außen'], ['😬', 'Du bist aufgeregt wegen des Tests morgen.', 'innen'], ['🍟', 'Neben dir isst jemand Chips.', 'außen'],
  ['🥤', 'Du hast Durst.', 'innen'], ['☀️', 'Die Sonne blendet dich.', 'außen'],
];
const MEINE_ABLENKER = [['🗣️', 'Gespräche um mich'], ['📱', 'Handy und Plings'], ['🔊', 'Geräusche, Klicken'], ['👀', 'Dinge, die ich sehe'], ['🚪', 'Leute, die reinkommen'], ['🌡️', 'zu warm, zu kalt'], ['💭', 'Gedanken an später'], ['😟', 'Sorgen'], ['🥱', 'Müdigkeit'], ['🍫', 'Hunger oder Durst'], ['🎶', 'ein Lied im Kopf'], ['😴', 'Langeweile']];
const KLANG_WEG = [['🔔', 'Ton'], ['✋', 'Hände'], ['🦶', 'Füße'], ['🌬️', 'Atem']];
const PLAN1 = [['📵', 'Handy beim Lernen in ein anderes Zimmer'], ['🗒️', 'Gedanken-Zettel neben das Heft legen'], ['🙋', 'um einen ruhigeren Platz bitten'], ['🍎', 'vorher etwas essen und trinken'], ['🔦', 'mich fragen: außen oder innen?'], ['🤫', 'freundlich um Ruhe bitten']];

// Kapitel 2
const WORT = 'FOKUSTRAINING'.split('');
const BERG_TYPEN = [['⛰️', 'Berg', 'Zu groß. Man weiß nicht, wie man anfangen soll.'], ['👣', 'Schritt', 'Klein und klar. In ein paar Minuten machbar.'], ['🙈', 'Versteck', 'Sieht nach Arbeit aus. Bringt die Aufgabe aber nicht weiter.']];
// Berge für „Berg, Schritt oder Versteck?“: Schritte in richtiger Reihenfolge, dann Berg-Karte, dann zwei Verstecke. Buchstaben werden gemischt verteilt.
const BERGE = [
  { e: '🎂', t: 'Einen Kuchen für das Klassenfest backen', seed: 11,
    schritte: ['Ein einfaches Rezept aussuchen', 'Eine Einkaufsliste schreiben', 'Die Zutaten einkaufen', 'Den Teig nach dem Rezept rühren', 'Den Kuchen backen und abkühlen lassen'],
    berg: 'Den Kuchen machen', versteck: ['Zuerst zehn Back-Videos anschauen', 'Die ganze Küche blitzblank putzen'] },
  { e: '📝', t: '30 Vokabeln bis Freitag lernen', seed: 23,
    schritte: ['Die 30 Wörter in drei Päckchen zu 10 teilen', 'Päckchen 1 laut lesen und abdecken', 'Päckchen 1 abfragen lassen', 'Am nächsten Tag Päckchen 2 und 3 lernen', 'Am Donnerstag alle 30 Wörter testen'],
    berg: 'Alle Vokabeln lernen', versteck: ['Erst den Schreibtisch perfekt aufräumen', 'Im Netz eine bessere Lern-App suchen'] },
  { e: '🚲', t: 'Einen platten Fahrradreifen flicken', seed: 37,
    schritte: ['Das Werkzeug bereitlegen', 'Den Reifen und den Schlauch abnehmen', 'Das Loch im Schlauch suchen', 'Den Flicken aufkleben', 'Alles wieder aufziehen und aufpumpen'],
    berg: 'Das Fahrrad reparieren', versteck: ['Erst ein neues Fahrrad im Netz anschauen', 'Allen Freunden schreiben, dass das Rad kaputt ist'] },
];
const BUCHST = 'ABCDEFGH'.split('');
// Karten je Berg mit Buchstaben; Lösung als Text für die Lehrperson
BERGE.forEach((b) => {
  const alle = [...b.schritte.map((t, i) => ({ t, art: 'Schritt', n: i + 1 })), { t: b.berg, art: 'Berg' }, ...b.versteck.map((t) => ({ t, art: 'Versteck' }))];
  b.karten = mischen(alle, b.seed).map((k, i) => ({ ...k, b: BUCHST[i] }));
  const sch = b.karten.filter((k) => k.art === 'Schritt').sort((x, y) => x.n - y.n).map((k) => k.b).join('–');
  b.loesung = `Treppe ${sch} · Berg ${b.karten.find((k) => k.art === 'Berg').b} · Versteck ${b.karten.filter((k) => k.art === 'Versteck').map((k) => k.b).join(' und ')}`;
});
const MEIN_BERG = [['📚', 'Hausaufgaben'], ['📝', 'für einen Test lernen'], ['🧺', 'Zimmer aufräumen'], ['🖼️', 'Plakat oder Referat'], ['✉️', 'eine schwierige Nachricht'], ['🎸', 'etwas Neues üben']];
const MINI = [['📖', 'Heft aufschlagen'], ['✏️', 'nur die Überschrift schreiben'], ['⏱️', 'Timer auf 5 Minuten'], ['🔍', 'die erste Aufgabe lesen'], ['🧦', 'eine Sorte Dinge einsammeln'], ['💬', 'nur den ersten Satz schreiben']];

// Kapitel 3
// Wenn-dann-Paare für die Partnersuche (je eine Karte Wenn, eine Karte Dann)
const WENN_DANN = [
  ['📱', 'Wenn mein Handy beim Lernen vibriert,', 'dann lege ich es in ein anderes Zimmer.'],
  ['🗒️', 'Wenn mir etwas einfällt, das ich noch tun muss,', 'dann schreibe ich es auf meinen Gedanken-Zettel.'],
  ['⏰', 'Wenn der Timer klingelt,', 'dann mache ich 5 Minuten Bewegungspause.'],
  ['🗣️', 'Wenn mein Nachbar mit mir quatschen will,', 'dann sage ich: „In der Pause, okay?“'],
  ['❓', 'Wenn ich eine Aufgabe nicht verstehe,', 'dann markiere ich sie und mache die nächste.'],
  ['😩', 'Wenn ich denke: „Das schaffe ich nie“,', 'dann suche ich den nächsten kleinen Schritt.'],
  ['☁️', 'Wenn ich merke, dass ich träume,', 'dann sage ich leise „zurück“.'],
  ['🍽️', 'Wenn ich nach der Schule gegessen habe,', 'dann stelle ich den Timer und fange an.'],
  ['🌀', 'Wenn ich zappelig werde,', 'dann drücke ich meinen Knetball oder strecke mich.'],
  ['☑️', 'Wenn ich drei Aufgaben geschafft habe,', 'dann darf ich ein Lied hören.'],
  ['🔊', 'Wenn es um mich herum laut ist,', 'dann frage ich nach einem ruhigeren Platz.'],
  ['🎮', 'Wenn ich nach dem Lernen spielen will,', 'dann spiele ich erst, wenn der Haken gesetzt ist.'],
];
const VB_HEFT = [0, 1, 4, 6, 8, 9];
const VB_DANN = mischen(VB_HEFT, 5);
const ZURUECK = [['👀', 'Merken', '„Ich bin woanders.“'], ['🧲', '„Zurück“ sagen', 'Leise, und mit dem Finger auf die Aufgabe tippen.'], ['✏️', 'Weitermachen', 'Ohne Schimpfen. Einfach weiter.']];
const BELOHNUNG = [['🎵', 'ein Lied hören'], ['🎲', 'Bewegungs-Würfel'], ['☑️', 'ein dicker Haken'], ['💧', 'etwas trinken'], ['🗣️', 'zwei Minuten reden'], ['🎨', 'kurz etwas malen']];
const WUERFEL = [['🦘', '10 Hampelmänner'], ['🙆', 'Arme kreisen, vor und zurück'], ['🏃', '20 Sekunden auf der Stelle laufen'], ['🧊', 'Freeze: 10 Sekunden Statue'], ['🤸', 'Recken und strecken'], ['🪞', 'Spiegel: eine Person macht vor']];
const PLAN3 = [['⏱️', 'Timer: 15 Minuten arbeiten, 5 Pause'], ['🧲', '„zurück“ sagen, wenn ich träume'], ['🧭', 'mein Wenn-dann-Plan von heute'], ['🎁', 'Belohnung nach einem Stück'], ['🎲', 'Bewegungspause mit dem Würfel'], ['☑️', 'nach jeder Runde ein Haken']];

// Kapitel 4
const ETUI = [['✏️', 'Bleistift'], ['🖊️', 'Kuli oder Füller'], ['🧽', 'Radiergummi'], ['📏', 'Lineal'], ['📐', 'Geodreieck'], ['✂️', 'Schere'], ['🖍️', 'Buntstifte'], ['🖌️', 'Textmarker'], ['🗒️', 'Gedanken-Zettel']];
const STATIONEN = [
  ['A', '🛋️', 'Das Sofa', 'Kissen auf dem Boden. Leg dich gemütlich hin.', '#5a4fcf', '#eceafc'],
  ['B', '🎵', 'Musik mit Text', 'Setz dich nah an den Lautsprecher. Es laufen Lieder mit Text.', '#0e8a73', '#dcf2ec'],
  ['C', '🧸', 'Der Chaos-Tisch', 'Auf dem Tisch liegen Comics, Spielzeug, Snacks und ein Handy aus Pappe.', '#e08a0b', '#fdf0d8'],
  ['D', '💡', 'Der Fokus-Tisch', 'Ruhig, hell, aufgeräumt. Nur das Nötige liegt da.', '#d4446c', '#fbe3ea'],
];
const WOERTER = [
  ['Hund', 'Apfel', 'Tür', 'Ball', 'Sonne', 'Brot', 'Schuh', 'Baum', 'Uhr', 'Fisch'],
  ['Katze', 'Birne', 'Fenster', 'Stuhl', 'Mond', 'Käse', 'Mütze', 'Blume', 'Lampe', 'Vogel'],
  ['Pferd', 'Banane', 'Dach', 'Tisch', 'Stern', 'Milch', 'Jacke', 'Gras', 'Glocke', 'Frosch'],
  ['Maus', 'Kirsche', 'Treppe', 'Bett', 'Wolke', 'Ei', 'Hose', 'Blatt', 'Schlüssel', 'Ente'],
];
const RITUAL = [['📵', 'Handy in ein anderes Zimmer'], ['💧', 'Wasser holen'], ['🧹', 'Tisch frei räumen'], ['✏️', 'Material bereitlegen'], ['💡', 'Licht an'], ['🖐️', 'Hand-Atmung'], ['⏱️', 'Timer stellen'], ['👣', 'Mini-Schritt aufschreiben'], ['🗒️', 'Gedanken-Zettel hinlegen'], ['🙆', 'Schultern kreisen']];
const DREISCHRITT = [['🔧', 'Probieren', 'Lies die Aufgabe noch einmal. Probier ein paar Minuten.'], ['🖍️', 'Markieren', 'Markier die Aufgabe. Mach mit der nächsten weiter.'], ['🙋', 'Fragen', 'Frag jemanden: in der Schule, in der Familie, Freunde.']];
const FRAGESATZ = [['📍', 'Wo?', '„Ich bin bei Aufgabe 4.“'], ['🔧', 'Was probiert?', '„Ich habe schon … versucht.“'], ['❓', 'Was genau?', '„Ich verstehe nicht, was … heißt.“']];
// Klemm-Karten: Situationen, in denen man beim Lernen hängen bleibt (erfunden)
const KLEMM = [
  ['📖', 'In der Aufgabe steht ein Wort, das du nicht kennst.'],
  ['🌀', 'Du weißt nicht, womit du anfangen sollst.'],
  ['🔁', 'Du hast die Aufgabe dreimal gelesen und verstehst sie nicht.'],
  ['🧮', 'Dein Ergebnis kann nicht stimmen. Du findest den Fehler nicht.'],
  ['👂', 'Die Lehrerin hat etwas erklärt. Du hast es nicht mitbekommen.'],
  ['⏳', 'Du sitzt seit 20 Minuten an einer Aufgabe.'],
  ['🏠', 'Zu Hause hast du keinen ruhigen Platz zum Lernen.'],
  ['📚', 'Du hast so viele Aufgaben, dass du nicht weißt, wo anfangen.'],
  ['😔', 'Seit Wochen klappt das Konzentrieren fast nie, egal was du probierst.'],
];
const AMPEL = [['#0e8a73', '🟢', 'Ich komme klar.'], ['#e0a400', '🟡', 'Ich probiere noch. Gleich brauche ich vielleicht Hilfe.'], ['#d4446c', '🔴', 'Ich komme nicht weiter. Bitte hilf mir.']];
const WERKZEUGE = [
  ['🔦', 'Taschenlampe', 'merken, wohin sie leuchtet'], ['🔔', 'Außen oder innen?', 'Ablenker erkennen'], ['🗒️', 'Gedanken-Zettel', 'aufschreiben, zurück'],
  ['1️⃣', 'Eins nach dem anderen', 'nicht hin und her'], ['👣', 'Mini-Schritt', 'ganz klein anfangen'], ['☑️', 'Checkliste', 'klein schneiden, abhaken'],
  ['⏱️', 'Timer', '15 Minuten, dann Pause'], ['🧲', '„Zurück“', 'merken, zurück, weiter'], ['🧭', 'Wenn-dann-Plan', 'vorher wissen, was ich tue'],
  ['🎁', 'Belohnung', 'erst das Stück, dann die Belohnung'], ['🚦', 'Start-Ritual', 'immer gleich anfangen'], ['🙋', 'Hilfe-Ampel', 'probieren, markieren, fragen'],
];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const FOK_CSS = `
.bild { flex: none; } .bild svg { width: 100%; height: auto; display: block; }
.dreh { display: flex; align-items: center; gap: 2mm; font: 700 10pt 'Bricolage'; color: var(--k); flex: none; }
.kopfueber { transform: rotate(180deg); border: 0.6mm dashed var(--k); border-radius: 4mm; padding: 3mm 4mm; display: grid; gap: 2mm; flex: none; background: #fff; }
.kopfueber .ankreuzen { font-size: 10.5pt; }
.ai { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.ai > div { border-radius: 4mm; padding: 3mm 4mm; display: grid; grid-template-columns: 12mm 1fr; gap: 0 2.5mm; align-items: center; }
.ai .e { font-size: 24pt; grid-row: span 2; text-align: center; } .ai b { font: 700 14pt 'Bricolage'; } .ai span.t { font-size: 10pt; }
.typen3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.typen3 > div { border-radius: 4mm; padding: 3mm; display: grid; gap: 1mm; align-content: start; background: var(--kz); }
.typen3 .kopf3 { display: flex; align-items: center; gap: 2mm; } .typen3 .e { font-size: 18pt; }
.typen3 b { font: 700 13pt 'Bricolage'; color: var(--k); } .typen3 span.t { font-size: 9.8pt; }
.schulte { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; justify-items: center; flex: none; }
.schulte > div { display: grid; gap: 1.5mm; justify-items: center; }
.schulte b { font: 700 10pt 'Bricolage'; color: var(--k); }
.tab25 { display: grid; grid-template-columns: repeat(5, 13mm); grid-auto-rows: 13mm; border: 0.6mm solid var(--k); border-radius: 2mm; overflow: hidden; }
.tab25 span { display: grid; place-items: center; font: 700 15pt 'Bricolage'; border-right: 0.3mm solid var(--km); border-bottom: 0.3mm solid var(--km); }
.tab25 span:nth-child(5n) { border-right: 0; } .tab25 span:nth-last-child(-n+5) { border-bottom: 0; }
.mass { display: grid; grid-template-columns: auto 1fr 1fr; gap: 2mm 4mm; align-items: center; background: var(--kz); border-radius: 3.5mm; padding: 3mm 4mm; flex: none; }
.mass .k { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .05em; text-align: center; }
.mass b { font: 700 11pt 'Bricolage'; } .mass .e { font-size: 13pt; }
.mass .z { display: flex; align-items: center; gap: 2mm; justify-content: center; font-size: 10pt; color: var(--leise); }
.mass .z i { width: 18mm; height: 9mm; border: 0.45mm solid var(--k); border-radius: 2mm; background: #fff; display: inline-block; }
.mass .wahl { display: flex; gap: 3mm; justify-content: center; font-size: 10pt; }
.mass .wahl span { display: inline-flex; gap: 1mm; align-items: center; } .mass .wahl i { width: 4.5mm; height: 4.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; background: #fff; display: inline-block; }
.reihe13 { display: grid; grid-template-columns: 24mm repeat(13, 1fr); gap: 1.2mm; align-items: center; flex: none; }
.reihe13 .lab { font: 700 9.5pt 'Bricolage'; color: var(--k); }
.reihe13 i { height: 9.5mm; border: 0.45mm solid var(--k); border-radius: 1.5mm; background: #fff; display: grid; place-items: center; font: 400 9pt 'Atkinson'; font-style: normal; color: #b9c2bc; }
.reihe13 i.z { background: var(--kz); }
.runde-kopf { display: flex; justify-content: space-between; align-items: center; gap: 4mm; flex: none; }
.runde-kopf b { font: 700 12pt 'Bricolage'; color: var(--k); }
.runde-kopf .rechts { display: flex; gap: 4mm; }
.berge { display: flex; gap: 2mm; flex-wrap: wrap; flex: none; }
.berge span { border: 0.4mm solid var(--km); border-radius: 99px; padding: 1.2mm 4mm; font-weight: 700; font-size: 10.5pt; display: inline-flex; gap: 1.5mm; align-items: center; }
.treppe5 { display: grid; grid-template-columns: repeat(5, 1fr) 54mm; gap: 2mm; align-items: end; flex: none; }
.treppe5 .st { background: var(--kz); border-radius: 3mm 3mm 0 0; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; padding-top: 2mm; gap: 1mm; font: 700 8.5pt 'Bricolage'; color: var(--k); }
.treppe5 .st i { width: 11mm; height: 11mm; border: 0.5mm solid var(--k); border-radius: 2mm; background: #fff; display: block; }
.treppe5 .rest { display: grid; gap: 2mm; align-self: center; }
.treppe5 .rest span { display: flex; align-items: center; gap: 2mm; font-size: 10pt; font-weight: 700; }
.treppe5 .rest i { width: 9mm; height: 9mm; border: 0.45mm solid var(--k); border-radius: 1.8mm; background: #fff; display: inline-block; }
.merk { display: flex; justify-content: center; gap: 3mm; flex: none; }
.merk span { background: var(--k); color: #fff; border-radius: 99px; padding: 1.4mm 5mm; font: 700 11pt 'Bricolage'; }
.labyrinth { flex: none; display: flex; justify-content: center; }
.labyrinth svg { height: 58mm; width: auto; }
.stufen { display: grid; gap: 2.5mm; flex: none; }
.stufen > div { border-radius: 3.5mm; padding: 3mm; display: grid; gap: 1mm; color: #fff; align-content: start; }
.stufen .sn { font: 700 18pt/1 'Bricolage'; opacity: .85; } .stufen .e { font-size: 16pt; }
.stufen b { font: 700 12pt 'Bricolage'; } .stufen .bsp { font-size: 9.8pt; }
table.gong { width: 100%; border-collapse: collapse; flex: none; }
table.gong th { font: 700 8.5pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; }
table.gong td { border-top: 0.3mm solid var(--linie); padding: 2mm 1.5mm; text-align: center; }
table.gong td.r { text-align: left; font: 700 11pt 'Bricolage'; white-space: nowrap; }
table.gong td .paar { display: inline-flex; gap: 3mm; font-size: 14pt; }
table.gong td .paar span { width: 9mm; height: 9mm; border: 0.4mm solid var(--km); border-radius: 50%; display: grid; place-items: center; }
table.gong td.s i { display: inline-block; width: 13mm; height: 9mm; border: 0.45mm solid var(--k); border-radius: 2mm; }
.uhr-zeile { display: grid; grid-template-columns: 52mm 1fr; gap: 5mm; align-items: center; flex: none; }
.uhr-zeile > svg { width: 52mm; height: 52mm; }
.wuerfel6 { display: grid; grid-template-columns: repeat(6, 1fr); gap: 1.5mm; flex: none; }
.wuerfel6 > div { border: 0.4mm solid var(--km); border-radius: 2.5mm; padding: 1.5mm; display: grid; justify-items: center; text-align: center; gap: .4mm; font-size: 8.6pt; font-weight: 700; line-height: 1.15; }
.wuerfel6 .z { font: 700 10pt 'Bricolage'; color: #fff; background: var(--k); border-radius: 50%; width: 5.5mm; height: 5.5mm; display: grid; place-items: center; }
.wuerfel6 .e { font-size: 15pt; }
.stationen { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm; flex: none; }
.stationen > div { border-radius: 3.5mm; padding: 2.5mm; display: grid; gap: .8mm; align-content: start; justify-items: center; text-align: center; }
.stationen .bu { font: 700 20pt/1 'Bricolage'; } .stationen .e { font-size: 18pt; } .stationen b { font: 700 10.5pt 'Bricolage'; }
.stationen .g { font-family: 'Noto Color Emoji'; font-size: 13pt; letter-spacing: 1.5mm; margin-top: 1mm; }
.stationen .w { display: flex; align-items: center; gap: 1.2mm; font-size: 9pt; color: var(--leise); margin-top: 1mm; }
.stationen .w i { width: 12mm; height: 8mm; border: 0.45mm solid var(--k); border-radius: 1.8mm; background: #fff; display: inline-block; }
.ritual { display: grid; grid-template-columns: repeat(5, 1fr); gap: 1.6mm; flex: none; }
.ritual > div { border: 0.4mm solid var(--km); border-radius: 2.5mm; padding: 1.6mm; display: grid; grid-template-columns: auto 1fr; gap: .5mm 1.5mm; align-items: center; font-size: 9pt; font-weight: 700; line-height: 1.15; }
.ritual .n { font: 700 10pt 'Bricolage'; color: var(--k); } .ritual .e { font-size: 13pt; grid-row: span 2; }
.folge { display: flex; align-items: center; gap: 2.5mm; flex: none; font: 700 11pt 'Bricolage'; color: var(--k); }
.folge i { width: 13mm; height: 11mm; border: 0.5mm solid var(--k); border-radius: 2mm; background: #fff; display: inline-block; }
.folge .pf { color: var(--km); font-size: 16pt; }
.ampel3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; flex: none; }
.ampel3 > div { border-radius: 3mm; padding: 2.5mm 3mm; color: #fff; display: flex; gap: 2mm; align-items: center; font-weight: 700; font-size: 10pt; line-height: 1.2; }
.ampel3 .e { font-size: 15pt; }
table.klemm { width: 100%; border-collapse: collapse; flex: none; }
table.klemm th { font: 700 8pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; }
table.klemm th .e { display: block; font-size: 12pt; }
table.klemm td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1.5mm; font-size: 10.2pt; }
table.klemm td.e { width: 8mm; font-size: 13pt; text-align: center; }
table.klemm td.c { width: 17mm; text-align: center; } table.klemm td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.werkzeug { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; flex: none; }
.werkzeug > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 1.4mm 2.5mm; display: grid; grid-template-columns: 9mm 1fr 6mm; gap: 0 2mm; align-items: center; }
.werkzeug .e { font-size: 16pt; grid-row: span 2; text-align: center; } .werkzeug b { font: 700 11pt 'Bricolage'; color: var(--k); }
.werkzeug span.t { font-size: 8.8pt; color: var(--leise); grid-column: 2; }
.werkzeug i { width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; grid-row: 1 / span 2; grid-column: 3; }
.hilfeseite { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm; flex: none; }
.hilfeseite > div { display: grid; grid-template-columns: 12mm 1fr; gap: 3mm; align-items: center; border: 0.5mm solid var(--km); border-radius: 4mm; padding: 1.8mm 3.5mm; }
.hilfeseite .e { font-size: 20pt; text-align: center; } .hilfeseite b { font: 700 12.5pt 'Bricolage'; color: var(--k); display: block; } .hilfeseite span.t { font-size: 10pt; color: var(--leise); }
.nie { background: var(--k); color: #fff; border-radius: 5mm; padding: 3.5mm 6mm; text-align: center; font: 700 15pt/1.2 'Bricolage'; flex: none; }
.nie span { display: block; font: 400 11pt 'Atkinson'; opacity: .92; margin-top: 2mm; }
.gesichter3 { display: flex; justify-content: center; gap: 2mm; font-family: 'Noto Color Emoji'; font-size: 13pt; }
`;

// ---------------------------------------------------------------- Grafiken
// Taschenlampe: der Lichtkegel macht eine Sache hell, der Rest bleibt im Schatten
function lampeSvg() {
  const em = (x, y, e, s = 13, o = 1) => `<text x="${x}" y="${y}" font-family="Noto Color Emoji" font-size="${s}" text-anchor="middle" opacity="${o}">${e}</text>`;
  let s = '<svg viewBox="0 0 260 64"><defs><linearGradient id="kegel" x1="0" x2="1"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset="1" stop-color="#fff6d6" stop-opacity=".7"/></linearGradient></defs>';
  s += '<rect x="0" y="0" width="260" height="64" rx="8" fill="#2b3350"/>';
  s += '<polygon points="58,26 168,4 168,60 58,38" fill="url(#kegel)"/>';
  s += '<rect x="14" y="25" width="34" height="14" rx="3" fill="#5a4fcf"/><rect x="46" y="22" width="12" height="20" rx="2" fill="#7a70e0"/><rect x="22" y="28" width="7" height="8" rx="1.5" fill="#cbc6f5"/>';
  s += em(128, 38, '📖', 18);
  s += em(196, 20, '📱', 12, .35) + em(228, 44, '🍫', 12, .35) + em(204, 52, '💭', 11, .35) + em(238, 18, '🔔', 11, .35) + em(96, 58, '👟', 10, .3) + em(100, 11, '🎮', 10, .3);
  s += '<text x="128" y="58" font-family="Bricolage" font-weight="700" font-size="7" fill="#1f2b4d" text-anchor="middle">hell</text><text x="222" y="62" font-family="Bricolage" font-weight="700" font-size="6.5" fill="#aebde6" text-anchor="middle">im Schatten</text>';
  return s + '</svg>';
}
// Schulte-Tabelle: Zahlen 1 bis 25 durcheinander
const schulte = (seed) => `<div class="tab25">${mischen(Array.from({ length: 25 }, (_, i) => i + 1), seed).map((n) => `<span>${n}</span>`).join('')}</div>`;
// Labyrinth (Tiefensuche mit festem Startwert), Start oben links, Ziel unten rechts
function labyrinthSvg(B = 17, H = 9, seed = 7) {
  const r = zufall(seed), zelle = 10;
  const wand = Array.from({ length: H }, () => Array.from({ length: B }, () => ({ o: 1, r: 1, u: 1, l: 1 })));
  const besucht = Array.from({ length: H }, () => Array(B).fill(false));
  const stapel = [[0, 0]]; besucht[0][0] = true;
  while (stapel.length) {
    const [x, y] = stapel[stapel.length - 1];
    const n = [[0, -1, 'o', 'u'], [1, 0, 'r', 'l'], [0, 1, 'u', 'o'], [-1, 0, 'l', 'r']].filter(([dx, dy]) => { const a = x + dx, b = y + dy; return a >= 0 && b >= 0 && a < B && b < H && !besucht[b][a]; });
    if (!n.length) { stapel.pop(); continue; }
    const [dx, dy, w1, w2] = n[Math.floor(r() * n.length)];
    wand[y][x][w1] = 0; wand[y + dy][x + dx][w2] = 0; besucht[y + dy][x + dx] = true; stapel.push([x + dx, y + dy]);
  }
  wand[0][0].l = 0; wand[H - 1][B - 1].r = 0;
  const p = 12, W = B * zelle + 2 * p, Hh = H * zelle + 4;
  let d = '';
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    const X = p + x * zelle, Y = 2 + y * zelle, w = wand[y][x];
    if (w.o) d += `M${X} ${Y}h${zelle}`; if (w.l) d += `M${X} ${Y}v${zelle}`;
    if (y === H - 1 && w.u) d += `M${X} ${Y + zelle}h${zelle}`; if (x === B - 1 && w.r) d += `M${X + zelle} ${Y}v${zelle}`;
  }
  return `<svg viewBox="0 0 ${W} ${Hh}"><path d="${d}" stroke="#1f2b4d" stroke-width="1.1" stroke-linecap="round" fill="none"/><text x="5" y="10" font-family="Noto Color Emoji" font-size="8" text-anchor="middle">🐭</text><text x="${W - 5}" y="${Hh - 4}" font-family="Noto Color Emoji" font-size="8" text-anchor="middle">🧀</text></svg>`;
}
// Fokus-Uhr: 15 Minuten arbeiten, 5 Minuten Pause
function uhrSvg() {
  const c = 50, r = 40, pkt = (min) => { const a = (min / 20) * 2 * Math.PI; return [c + r * Math.sin(a), c - r * Math.cos(a)]; };
  const [x1, y1] = pkt(15);
  let s = '<svg viewBox="0 0 100 100">';
  s += `<path d="M${c} ${c} L${c} ${c - r} A${r} ${r} 0 1 1 ${x1} ${y1} Z" fill="#e08a0b"/>`;
  s += `<path d="M${c} ${c} L${x1} ${y1} A${r} ${r} 0 0 1 ${c} ${c - r} Z" fill="#0e8a73"/>`;
  for (let m = 0; m < 20; m++) { const a = (m / 20) * 2 * Math.PI; s += `<line x1="${c + 42 * Math.sin(a)}" y1="${c - 42 * Math.cos(a)}" x2="${c + 46 * Math.sin(a)}" y2="${c - 46 * Math.cos(a)}" stroke="#1f2b4d" stroke-width="${m % 5 ? 0.6 : 1.4}"/>`; }
  s += `<circle cx="${c}" cy="${c}" r="16" fill="#fff"/><text x="${c}" y="${c + 1}" text-anchor="middle" font-family="Noto Color Emoji" font-size="13">⏱️</text>`;
  s += `<text x="${c + 2}" y="${c + 30}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="8" fill="#fff">15 Min</text><text x="${c - 22}" y="${c - 14}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="7" fill="#fff">5 Min</text>`;
  return s + '</svg>';
}
// Zahlenmauern für das Fokus-Blatt: unten vier Zahlen, oben die Summe der zwei Steine darunter
function mauer(seed, leerOben) {
  const r = zufall(seed), basis = Array.from({ length: 4 }, () => 2 + Math.floor(r() * 18));
  const reihen = [basis]; while (reihen[0].length > 1) { const u = reihen[0]; reihen.unshift(u.slice(1).map((v, i) => v + u[i])); }
  const st = 12;
  let s = `<svg viewBox="0 0 ${4 * st + 2} ${4 * 8 + 2}">`;
  reihen.forEach((reihe, y) => reihe.forEach((v, i) => {
    const x = 1 + (4 - reihe.length) * st / 2 + i * st, yy = 1 + y * 8;
    const zeigen = y === 3 || (leerOben && y === 0);
    const unten = y === 3 && leerOben && i === 1;
    s += `<rect x="${x}" y="${yy}" width="${st}" height="8" fill="${zeigen && !unten ? '#fdf0d8' : '#fff'}" stroke="#1f2b4d" stroke-width=".4"/>`;
    if (zeigen && !unten) s += `<text x="${x + st / 2}" y="${yy + 5.8}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5">${v}</text>`;
  }));
  return s + '</svg>';
}
// Bewegungs-Würfel als Netz zum Ausschneiden (Maße in mm)
function wuerfelNetz() {
  const a = 46, L = 9, ox = 16, oy = 6;
  const flaeche = { 0: [1, 0], 1: [0, 1], 2: [1, 1], 3: [2, 1], 4: [1, 2], 5: [1, 3] };
  const farben = ['#eceafc', '#dcf2ec', '#fdf0d8', '#fbe3ea', '#e3eefb', '#f3f5f8'];
  let s = `<svg viewBox="0 0 ${3 * a + 2 * ox} ${4 * a + 2 * oy}" style="width:${3 * a + 2 * ox}mm;height:${4 * a + 2 * oy}mm">`;
  const lasche = (x1, y1, x2, y2, nx, ny) => { const t = 0.22; const p3 = [x2 + nx * L - (x2 - x1) * t, y2 + ny * L - (y2 - y1) * t], p4 = [x1 + nx * L + (x2 - x1) * t, y1 + ny * L + (y2 - y1) * t]; return `<polygon points="${x1},${y1} ${x2},${y2} ${p3} ${p4}" fill="#eef1f6" stroke="#8f9a94" stroke-width=".3" stroke-dasharray="1.2 .8"/>`; };
  const X = (c) => ox + c * a, Y = (r) => oy + r * a;
  s += lasche(X(0), Y(1), X(1), Y(1), 0, -1) + lasche(X(0), Y(2), X(1), Y(2), 0, 1) + lasche(X(2), Y(1), X(3), Y(1), 0, -1) + lasche(X(2), Y(2), X(3), Y(2), 0, 1);
  s += lasche(X(1), Y(3), X(1), Y(4), -1, 0) + lasche(X(2), Y(3), X(2), Y(4), 1, 0) + lasche(X(1), Y(4), X(2), Y(4), 0, 1);
  WUERFEL.forEach(([e, t], i) => {
    const [c, r] = flaeche[i], x = X(c), y = Y(r);
    s += `<rect x="${x}" y="${y}" width="${a}" height="${a}" fill="${farben[i]}" stroke="#1f2b4d" stroke-width=".4"/>`;
    s += `<text x="${x + 6}" y="${y + 8}" font-family="Bricolage" font-weight="700" font-size="6" fill="#1f2b4d">${i + 1}</text>`;
    s += `<text x="${x + a / 2}" y="${y + 24}" text-anchor="middle" font-family="Noto Color Emoji" font-size="15">${e}</text>`;
    const w = t.split(' '), z1 = [], z2 = []; let len = 0; w.forEach((x2) => { if (len + x2.length < 16 && !z2.length) { z1.push(x2); len += x2.length + 1; } else z2.push(x2); });
    s += `<text x="${x + a / 2}" y="${y + 34}" text-anchor="middle" font-family="Atkinson" font-weight="700" font-size="4.3" fill="#1b2233">${esc(z1.join(' '))}</text>`;
    if (z2.length) s += `<text x="${x + a / 2}" y="${y + 39.5}" text-anchor="middle" font-family="Atkinson" font-weight="700" font-size="4.3" fill="#1b2233">${esc(z2.join(' '))}</text>`;
  });
  return s + '</svg>';
}

// ---------------------------------------------------------------- kleine Bausteine
const kreisEin = (l) => `<div class="berge">${l.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>`;
const stufen = (l, farben) => `<div class="stufen" style="grid-template-columns:repeat(${l.length},1fr)">${l.map(([e, t, b], i) => `<div style="background:${farben[i]}"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span class="bsp">${esc(b)}</span></div>`).join('')}</div>`;
const zelle = (t) => `<span class="z"><i></i>${t}</span>`;

// ---------------------------------------------------------------- Heft
function heft() {
  zuruecksetzen();
  const s = [];
  s.push(deckel('Ablenker erkennen, Aufgaben klein schneiden, dranbleiben, gut lernen', [['ak:u-sami', 80], ['d:k3-plan', 78], ['ak:u-lio', 60], ['d:k4-lernen', 76], ['i:k3-jonglieren', 80], ['g:k4-balance', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Jeder Mensch wird abgelenkt, jeden Tag. Das ist normal. Deine Aufmerksamkeit ist wie eine Taschenlampe: Worauf sie leuchtet, das siehst du hell. In diesem Kapitel testet ihr, was die Taschenlampe übersieht. Ihr sortiert Ablenker von außen und von innen und werdet Ablenker-Detektive.', [
    ['1.1', 'Das Ball-Experiment', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['1.2', 'Die Ablenker-Wand', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['1.3', 'Ablenker-Detektive', meta(['uhr', '30 Min'], ['paar', 'zu zweit'])],
    ['1.4', 'Der Klang-Fokus', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Was zieht meine Taschenlampe weg?', 'g:k1-kopf'));

  s.push(seite(1, `
    ${ueb('1.1', 'Das Ball-Experiment', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Deine Aufmerksamkeit ist wie eine Taschenlampe. Worauf sie leuchtet, das siehst du hell. Alles andere bleibt im Schatten. Stimmt das? Testet es.</p>
    <div class="bild">${lampeSvg()}</div>
    ${vorhersage('Du zählst ganz genau. Siehst du dann noch alles im Raum?', ['ja, alles', 'fast alles', 'nein, manches nicht'])}
    ${aktion('ball', 'So geht das Experiment', ['Vier Personen stehen vorne im Kreis. Sie werfen sich zwei Bälle zu: einen hellen und einen dunklen.', 'Alle anderen zählen nur die Würfe mit dem <b>hellen</b> Ball. Leise, im Kopf.', 'Nach einer Minute ruft die Lehrperson „Stopp!“. Trag deine Zahl ein.', 'Dreh das Heft erst danach um. Unten steht, was noch passiert ist.'])}
    <div class="ankreuzen">${feld('Würfe mit dem hellen Ball:', '', 16)}</div>
    ${ankreuzen('Ist dir sonst noch etwas aufgefallen?', ['ja', 'nein'])}
    <div style="flex:1"></div>
    <div class="dreh">${ic('raum')} Erst nach dem Experiment: Heft umdrehen und hier lesen.</div>
    <div class="kopfueber">
      <p><b>Ein Gast ist mitten durch den Kreis gegangen und hat gewinkt.</b></p>
      ${ankreuzen('Hast du den Gast gesehen?', ['ja', 'nein'])}
      <div class="ankreuzen">${feld('So viele haben ihn gesehen:', '', 12)}${feld('von', '', 12)}</div>
      ${wissen('Forscher haben das mit einem Video getestet (Simons und Chabris, 1999). Etwa die Hälfte sah eine Person im Gorilla-Kostüm nicht. So stark ist die Taschenlampe. Das ist auch gut: Wenn sie auf deine Aufgabe leuchtet, bleibt der Rest im Schatten.')}
    </div>
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Die Ablenker-Wand', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Manche Ablenker kommen von außen. Andere kommen von innen, aus dir selbst. Beide ziehen die Taschenlampe weg.</p>
    <div class="ai">
      <div style="background:#eceafc"><span class="e">🔔</span><b style="color:#3d33a8">von außen</b><span class="t">Was du hörst, siehst oder riechst: Geräusche, Menschen, Dinge, das Handy.</span></div>
      <div style="background:#fdf0d8"><span class="e">💭</span><b style="color:#a35f00">von innen</b><span class="t">Was in dir passiert: Gedanken, Sorgen, Freude, Hunger, Müdigkeit.</span></div>
    </div>
    ${aktion('raum', 'So geht es', ['An einer Wand hängt das Schild „außen“. An der anderen Wand hängt „innen“.', 'Jede Person zieht eine Ablenker-Karte und liest sie leise.', 'Geh zu der Wand, die passt. Bist du unsicher, bleib in der Mitte stehen.', 'Alle lesen ihre Karte laut vor. Die Klasse zeigt Daumen hoch oder runter.'])}
    ${teil('!', 'Was lenkt dich in der Klasse am meisten ab? Kreuz deine drei stärksten Ablenker an.')}
    ${tickliste(MEINE_ABLENKER, 3)}
    <div class="ankreuzen">${feld('Von meinen drei sind von außen:', '', 12)}${feld('von innen:', '', 12)}</div>
    ${wissen('Ablenker von außen kannst du oft wegräumen: Handy weg, Platz wechseln, um Ruhe bitten. Ablenker von innen kannst du nicht wegräumen. Aber du kannst sie merken, kurz aufschreiben und dann zurückkommen.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('n:k1-pling', 44), 'Wo war ich gerade? Ah, beim Lesen.', 22)}</div>
  `));

  s.push(seite(1, `
    ${ueb('1.3', 'Ablenker-Detektive', meta(['uhr', '30 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Die Zahlen 1 bis 25 sind durcheinander. Tipp sie der Reihe nach mit dem Finger an: 1, 2, 3 … Dein Partner ist Detektiv. Er merkt, wann deine Taschenlampe wegspringt.</p>
    ${vorhersage('Wie oft springt deine Taschenlampe weg?', ['0 bis 1 Mal', '2 bis 4 Mal', '5 Mal oder öfter'])}
    ${aktion('paar', 'So geht es', ['A tippt die Zahlen von 1 bis 25 an, so schnell es geht.', 'B misst die Zeit. B macht einen Strich, wenn A wegschaut, stoppt oder redet.', 'Danach sagt A: Was hat mich weggezogen? Etwas von außen oder von innen?', 'Dann tauscht ihr. B nimmt die zweite Tabelle.'])}
    <div class="schulte"><div><b>Tabelle für A</b>${schulte(101)}</div><div><b>Tabelle für B</b>${schulte(202)}</div></div>
    <div class="mass">
      <span></span><span class="k">ich</span><span class="k">mein Partner</span>
      <span><span class="e">⏱️</span> <b>Zeit</b></span>${zelle('Sek.')}${zelle('Sek.')}
      <span><span class="e">🔦</span> <b>Weggesprungen</b></span>${zelle('Mal')}${zelle('Mal')}
      <span><span class="e">❓</span> <b>Woher?</b></span><span class="wahl"><span><i></i>außen</span><span><i></i>innen</span></span><span class="wahl"><span><i></i>außen</span><span><i></i>innen</span></span>
    </div>
    ${wissen('<b>Merken</b> ist der erste Schritt. Wer merkt, dass die Taschenlampe wegspringt, kann sie zurückholen. Das kann man üben, wie einen Sport. Und: Wegspringen ist kein Fehler. Es passiert allen.')}
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Der Klang-Fokus', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Jetzt lenkst du deine Taschenlampe selbst. Du brauchst nur deine Ohren und ein bisschen Ruhe.</p>
    <div class="zwei" style="grid-template-columns:1fr 42mm;align-items:center">
      ${aktion('ohr', 'So geht es', ['Setz dich bequem hin. Leg die Hände auf den Tisch. Schließ die Augen oder schau auf einen Punkt.', 'Die Lehrperson macht einen Ton, zum Beispiel mit einer Klangschale. Hör dem Ton nach.', 'Wenn du den Ton nicht mehr hörst, heb leise die Hand.', 'Jetzt lenk die Taschenlampe weiter: auf die Hände, auf die Füße, auf den Atem.', 'Kommt ein Gedanke, sag innerlich „Gedanke“. Dann leuchte zurück.'])}
      ${peep('ak:k1-ruhe', 46)}
    </div>
    ${kreisEin(KLANG_WEG.map(([e, t], i) => [e, (i + 1) + ' ' + t]))}
    ${ankreuzen('Am leichtesten war:', KLANG_WEG.map(([, t]) => t))}
    ${ankreuzen('Nach der Übung fühle ich mich:', ['ruhiger', 'gleich', 'unruhiger'])}
    ${teil('!', 'Mein Ablenker-Plan. Kreuz zwei Dinge an, die du diese Woche probierst.')}
    ${tickliste(PLAN1, 2)}
    ${regel('Dein Gedanken-Zettel: Fällt dir beim Lernen etwas ein, schreib es kurz auf. Dann ist es sicher, und dein Kopf ist frei. Die Zettel gibt es auf dem Kartenbogen.')}
    <div style="flex:1"></div>
    ${check(['Ich weiß, warum Aufmerksamkeit wie eine Taschenlampe ist.', 'Ich unterscheide Ablenker von außen und von innen.', 'Ich merke, wenn meine Taschenlampe wegspringt.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Wer alles gleichzeitig macht, schafft oft nichts richtig. Und eine große Aufgabe sieht aus wie ein Berg. In diesem Kapitel messt ihr, was Hin-und-her-Springen kostet. Ihr schneidet große Aufgaben in kleine Schritte. Und ihr testet, wie stark der erste Mini-Schritt ist.', [
    ['2.1', 'Das Wechsel-Experiment', meta(['uhr', '15 Min'], ['paar', 'zu zweit'])],
    ['2.2', 'Berg, Schritt oder Versteck?', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['2.3', 'Der Zwei-Minuten-Start', meta(['uhr', '25 Min'], ['allein', 'allein'])],
    ['2.4', 'Der Löffel-Gang', meta(['uhr', '15 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
  ], 'Wie wird aus einem Berg ein Weg?', 'd:k3-kopf'));

  const kaesten = (n, z = false, hinweis = []) => Array.from({ length: n }, (_, i) => `<i class="${z ? 'z' : ''}">${hinweis[i] || ''}</i>`).join('');
  s.push(seite(2, `
    ${ueb('2.1', 'Das Wechsel-Experiment', meta(['uhr', '15 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Kann man zwei Dinge gleichzeitig gut machen? Du schreibst das Wort <b>FOKUSTRAINING</b> und die Zahlen <b>1 bis 13</b>. Einmal nacheinander, einmal im Wechsel.</p>
    ${vorhersage('Wann bist du schneller?', ['nacheinander', 'im Wechsel', 'gleich schnell'])}
    ${aktion('paar', 'So geht es', ['B misst die Zeit. A schreibt in Runde 1: erst das ganze Wort, dann die Zahlen 1 bis 13.', 'Runde 2: Jetzt im Wechsel: F, 1, O, 2, K, 3 … bis G, 13. B misst wieder.', 'Zählt danach die Fehler.', 'Dann tauscht ihr. B schreibt in sein eigenes Heft.'])}
    <div class="runde-kopf"><b>Runde 1 · nacheinander</b><span class="rechts">${feld('Zeit:', 'Sek.', 15)}${feld('Fehler:', '', 10)}</span></div>
    <div class="reihe13"><span class="lab">erst das Wort</span>${kaesten(13)}</div>
    <div class="reihe13"><span class="lab">dann die Zahlen</span>${kaesten(13, true)}</div>
    <div class="runde-kopf"><b>Runde 2 · im Wechsel</b><span class="rechts">${feld('Zeit:', 'Sek.', 15)}${feld('Fehler:', '', 10)}</span></div>
    <div class="reihe13"><span class="lab">F 1 O 2 …</span>${Array.from({ length: 13 }, (_, i) => `<i class="${i % 2 ? 'z' : ''}">${i === 0 ? 'F' : i === 1 ? '1' : ''}</i>`).join('')}</div>
    <div class="reihe13"><span class="lab">weiter</span>${Array.from({ length: 13 }, (_, i) => `<i class="${i % 2 ? '' : 'z'}"></i>`).join('')}</div>
    ${ankreuzen('War deine Vorhersage richtig?', ['ja', 'nein'])}
    ${wissen('Bei schwierigen Dingen kann der Kopf nicht zwei Sachen gleichzeitig. Er springt hin und her. Jeder Sprung kostet Zeit und oft einen Fehler. Darum: <b>eins nach dem anderen</b>. Auch Lernen und nebenbei chatten ist Hin und her.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('d:k1-zeit', 44), 'Im Wechsel dauert es ja viel länger!', 22)}</div>
  `));

  s.push(seite(2, `
    ${ueb('2.2', 'Berg, Schritt oder Versteck?', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Eine große Aufgabe ist wie ein Berg. Die Lösung: in kleine Schritte schneiden. Aber Achtung: Nicht jede Karte ist ein echter Schritt.</p>
    <div class="typen3">${BERG_TYPEN.map(([e, t, b]) => `<div><span class="kopf3"><span class="e">${e}</span><b>${t}</b></span><span class="t">${b}</span></div>`).join('')}</div>
    ${aktion('karten', 'So geht es', ['Jede Gruppe bekommt einen Berg und acht Karten mit den Buchstaben A bis H.', 'Legt jede Karte auf einen Stapel: Berg, Schritt oder Versteck.', 'Legt die Schritte als Treppe auf den Boden, in der richtigen Reihenfolge.', 'Geht die Treppe zusammen hoch: Bei jeder Karte einen Schritt nach vorn und laut lesen.'])}
    ${teil('!', 'Unser Berg. Kreis ihn ein.')}
    ${kreisEin(BERGE.map((b) => [b.e, b.t]))}
    ${teil('!', 'Unsere Treppe. Trag die Buchstaben ein.')}
    <div class="treppe5">${[14, 22, 30, 38, 46].map((h, i) => `<div class="st" style="height:${h}mm"><span>Schritt ${i + 1}</span><i></i></div>`).join('')}
      <div class="rest"><span><span class="e">⛰️</span> Berg: <i></i></span><span><span class="e">🙈</span> Versteck: <i></i><i></i></span></div></div>
    <div class="merk"><span>klein schneiden</span><span>aufschreiben</span><span>abhaken</span></div>
    ${wissen('Ein guter Schritt ist so klein, dass du sofort anfangen kannst. Schreib die Schritte als Checkliste auf. Hak ab, was fertig ist. Jeder Haken zeigt: Ich komme voran. Ein Versteck fühlt sich nach Arbeit an. Aber der Berg bleibt gleich groß.')}
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Der Zwei-Minuten-Start', meta(['uhr', '25 Min'], ['allein', 'allein']))}
    <p class="lead">Am schwersten ist oft der Anfang. Was passiert, wenn du nur zwei Minuten anfängst? Die Maus sucht den Weg zum Käse.</p>
    ${vorhersage('Nach zwei Minuten dürft ihr aufhören. Wie viele machen freiwillig weiter?', ['fast niemand', 'etwa die Hälfte', 'fast alle'])}
    ${aktion('uhr', 'So geht es', ['Die Lehrperson stellt den Timer auf zwei Minuten. Fang an: Zeichne den Weg der Maus.', 'Nach zwei Minuten ruft sie: „Stopp! Ihr dürft aufhören.“', 'Wer will, macht weiter. Wer aufhört, legt den Stift hin. Beides ist okay.', 'Nach einer Minute zählt ihr: Wie viele haben weitergemacht?'])}
    <div class="labyrinth">${labyrinthSvg()}</div>
    <div class="ankreuzen">${feld('Weitergemacht haben:', '', 12)}${feld('von', '', 12)}${ankreuzen('Und du?', ['weiter', 'aufgehört'])}</div>
    ${wissen('Schon 1928 hat die Forscherin Maria Ovsiankina beobachtet: Wer eine Aufgabe angefangen hat, will sie oft auch fertig machen. Darum hilft oft schon ein erster <b>Mini-Schritt</b>. Mach ihn so klein, dass er ganz leicht ist.')}
    ${teil('!', 'Mein Berg und mein Mini-Schritt. Kreis in jeder Reihe eins ein.')}
    <div class="ideen"><span class="lab">⛰️ Mein Berg</span>${MEIN_BERG.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div class="ideen"><span class="lab">👣 Mein Mini-Schritt</span>${MINI.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Der Löffel-Gang', meta(['uhr', '15 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Ganz bei einer Sache sein, auch in Bewegung. Du trägst einen kleinen Ball auf einem Löffel durch den Raum. Schritt für Schritt.</p>
    <div class="zwei" style="grid-template-columns:1fr 42mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Leg einen kleinen Ball oder ein Papierknäuel auf einen Löffel.', 'Geh langsam durch den Raum. Schau nur auf den Ball.', 'Spür bei jedem Schritt: Ferse, Fußballen, Zehen. Atme ruhig.', 'Fällt der Ball, heb ihn auf und geh weiter. Kein Problem: einfach zurück zum Ball.', 'Runde 2: Eine Person geht neben dir und erzählt etwas. Bleib beim Ball.'])}
      ${peep('i:k4-ziel', 52)}
    </div>
    <div class="mass">
      <span></span><span class="k">Runde 1 · Ruhe</span><span class="k">Runde 2 · mit Ablenker</span>
      <span><span class="e">⚪</span> <b>Ball gefallen</b></span>${zelle('Mal')}${zelle('Mal')}
    </div>
    ${ankreuzen('Wie war es, nur eine Sache zu tun?', ['angenehm', 'ungewohnt', 'schwer'])}
    ${ankreuzen('Nach dem Löffel-Gang fühle ich mich:', ['ruhiger', 'gleich', 'unruhiger'])}
    ${teil('!', 'Mein Schritt-Plan. Kreuz eins oder zwei an.')}
    ${tickliste([['✂️', 'eine große Aufgabe klein schneiden'], ['☑️', 'eine Checkliste schreiben'], ['👣', 'mit einem Mini-Schritt anfangen'], ['1️⃣', 'eins nach dem anderen'], ['💬', 'beim Lernen nicht chatten'], ['⏱️', 'zwei Minuten anfangen']], 3)}
    <div style="flex:1"></div>
    ${check(['Ich weiß, warum eins nach dem anderen schneller geht.', 'Ich kann eine große Aufgabe in kleine Schritte schneiden.', 'Ich finde einen ersten Mini-Schritt.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Anfangen ist das eine, dranbleiben das andere. Gedanken wandern weg, das passiert allen. In diesem Kapitel messt ihr mit einem Gong, wie oft ihr bei der Sache seid. Ihr findet Wenn-dann-Pläne, arbeitet mit Timer und Bewegungs-Würfel und trainiert euren Fokus-Muskel.', [
    ['3.1', 'Das Gong-Experiment', meta(['uhr', '25 Min'], ['allein', 'allein'])],
    ['3.2', 'Wenn-dann-Partnersuche', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['3.3', 'Die Fokus-Runde', meta(['uhr', '30 Min'], ['allein', 'allein'])],
    ['3.4', 'Der Flamingo', meta(['uhr', '10 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
  ], 'Wie bleibe ich dran, wenn mein Kopf wandern will?', 'g:k4-kopf'));

  s.push(seite(3, `
    ${ueb('3.1', 'Das Gong-Experiment', meta(['uhr', '25 Min'], ['allein', 'allein']))}
    <p class="lead">Wo ist deine Taschenlampe, während du arbeitest? Du arbeitest still an einer Aufgabe. Immer wenn der Gong klingt, kreist du sofort ein: Wo war ich gerade?</p>
    ${vorhersage('Bei wie vielen von 4 Gongs bist du bei der Aufgabe?', ['bei 0 bis 1', 'bei 2 bis 3', 'bei allen 4'])}
    ${aktion('ohr', 'So geht es', ['Du bekommst eine Aufgabe, zum Beispiel das Zahlenmauer-Blatt. Arbeite still, 6 Minuten lang.', 'Viermal klingt ein Gong. Kreis sofort ein: 🎯 bei der Aufgabe oder 💭 woanders.', 'Vor Runde 2 lernst du den Zurück-Trick (unten).', 'Runde 2: wieder 6 Minuten, wieder 4 Gongs.'])}
    <table class="gong"><thead><tr><th></th>${[1, 2, 3, 4].map((n) => `<th>Gong ${n}</th>`).join('')}<th>so oft 🎯</th></tr></thead><tbody>
      ${['Runde 1', 'Runde 2'].map((r) => `<tr><td class="r">${r}</td>${[1, 2, 3, 4].map(() => '<td><span class="paar"><span>🎯</span><span>💭</span></span></td>').join('')}<td class="s"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${teil('!', 'Der Zurück-Trick')}
    ${stufen(ZURUECK, ['#5a4fcf', '#0e8a73', '#e08a0b'])}
    ${ankreuzen('In Runde 2 war ich öfter bei der Aufgabe:', ['ja', 'gleich', 'nein'])}
    ${wissen('Forscher haben Menschen mit einem Signal auf dem Handy gefragt: Woran denkst du gerade? Fast die Hälfte der Zeit waren sie woanders (Killingsworth und Gilbert, 2010). Wandern ist also normal. Wichtig ist das Zurückkommen. Jedes „zurück“ trainiert deinen Fokus-Muskel.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('g:k1-zaehlen', 30), 'Gong! Ups, ich war beim Fußball. Zurück.', 14)}</div>
  `));

  s.push(seite(3, `
    ${ueb('3.2', 'Wenn-dann-Partnersuche', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Ein Wenn-dann-Plan sagt vorher, was du tust, wenn eine Ablenkung kommt. Dann musst du im wichtigen Moment nicht lange überlegen.</p>
    <div class="box voll" style="text-align:center;font:700 13pt Bricolage"><span><span style="color:#b23157">Wenn</span> mir beim Lernen etwas einfällt, <span style="color:#0b6b59">dann</span> schreibe ich es auf meinen Gedanken-Zettel.</span></div>
    ${aktion('raum', 'So geht es', ['Jede Person bekommt eine Karte: ein rotes Wenn oder ein grünes Dann.', 'Lauf durch den Raum und such deinen Partner: Welches Dann passt zu deinem Wenn?', 'Habt ihr euch gefunden, stellt euch nebeneinander. Lest euren Plan laut vor.', 'Die Klasse prüft: Ist der Plan genau? Wann genau? Was genau?'])}
    ${teil('!', 'Verbinde jedes Wenn mit dem passenden Dann. Kreis danach dein eigenes Wenn und dein Dann ein.')}
    <div class="verbinden">
      <div class="vb-spalte stopp"><span class="vb-kopf" style="color:#b23157">Wenn …</span>${VB_HEFT.map((i) => `<span class="vb">${esc(WENN_DANN[i][1])}<i></i></span>`).join('')}</div>
      <div></div>
      <div class="vb-spalte weiter"><span class="vb-kopf" style="color:#0b6b59">… dann</span>${VB_DANN.map((i) => `<span class="vb"><i></i>${esc(WENN_DANN[i][2])}</span>`).join('')}</div>
    </div>
    ${wissen('Wenn-dann-Pläne helfen vielen Menschen, ihre Ziele zu erreichen (Gollwitzer, 1999). Ein guter Plan ist ganz genau: Wann genau? Was genau tue ich dann? „Ich passe besser auf“ ist kein Plan.')}
  `));

  s.push(seite(3, `
    ${ueb('3.3', 'Die Fokus-Runde', meta(['uhr', '30 Min'], ['allein', 'allein']))}
    <p class="lead">Jetzt geht es um eine echte Aufgabe: 15 Minuten arbeiten mit Timer, dann 5 Minuten Bewegungspause.</p>
    <div class="uhr-zeile">${uhrSvg()}
      ${aktion('uhr', 'So geht die Fokus-Runde', ['Leg alles bereit. Leg den Gedanken-Zettel neben das Heft.', 'Timer auf 15 Minuten. Nur diese eine Aufgabe.', 'Wandern die Gedanken: „zurück“. Fällt dir etwas ein: Gedanken-Zettel.', 'Timer klingelt: Haken setzen. Dann würfelt die Klasse eine Bewegungspause.'])}</div>
    ${teil('1', 'Vorher: Meine Aufgabe heute')}
    ${ankreuzen('', ['Hausaufgabe', 'Lernwörter', 'Zahlenmauern', 'Lesen', 'etwas anderes'])}
    ${teil('2', 'Vorher: Meine Belohnung nach der Runde. Erst das Stück, dann die Belohnung.')}
    ${tickliste(BELOHNUNG, 3)}
    ${teil('3', 'Nach 15 Minuten: der Bewegungs-Würfel')}
    <div class="wuerfel6">${WUERFEL.map(([e, t], i) => `<div><span class="z">${i + 1}</span><span class="e">${e}</span><span>${esc(t)}</span></div>`).join('')}</div>
    <div class="ankreuzen">${ankreuzen('Runde geschafft:', ['Haken ☑️'])}${ankreuzen('Drangeblieben bin ich:', ['gut', 'mal so, mal so', 'schwer'])}</div>
    ${wissen('Kurze Bewegungspausen helfen dem Kopf. In einem Versuch waren Kinder nach Bewegungspausen im Unterricht mehr bei der Sache (Mahar und andere, 2006). Wichtig: Die Pause hat ein Ende. Diese Methode heißt auch Tomaten-Methode. Der Erfinder hatte eine Küchenuhr in Form einer Tomate.')}
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Der Flamingo', meta(['uhr', '10 Min'], ['paar', 'zu zweit'], ['raum', 'Raum']))}
    <p class="lead">Dranbleiben ist wie Gleichgewicht halten. Man wackelt immer ein bisschen. Der Trick ist, zurückzukommen. Probiert es auf einem Bein.</p>
    ${vorhersage('Wann stehst du länger auf einem Bein?', ['Blick wandert herum', 'Blick auf einen Punkt', 'gleich lang'])}
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Stell dich neben den Tisch. Heb einen Fuß und leg ihn an dein anderes Bein, wie ein Flamingo.', 'Runde 1: Schau dabei im Raum herum. Dein Partner zählt die Sekunden, höchstens 60.', 'Runde 2: Such dir einen festen Punkt an der Wand. Schau nur dorthin. Atme ruhig.', 'Wenn du wackelst: nicht schimpfen. Blick zurück auf den Punkt.'])}
      ${peep('g:k4-balance', 54)}
    </div>
    <div class="mass">
      <span></span><span class="k">Runde 1 · Blick wandert</span><span class="k">Runde 2 · fester Punkt</span>
      <span><span class="e">🦩</span> <b>gestanden</b></span>${zelle('Sek.')}${zelle('Sek.')}
    </div>
    ${wissen('Ein fester Punkt für die Augen hilft beim Gleichgewicht. Beim Lernen ist es genauso: Ein klares Ziel hilft beim Dranbleiben. Wackeln ist normal. Zurückkommen ist der Trick.')}
    ${teil('!', 'Mein Dranbleib-Plan. Kreuz zwei Dinge an.')}
    ${tickliste(PLAN3, 2)}
    <div style="flex:1"></div>
    ${check(['Ich kann mit Timer und Pause arbeiten.', 'Ich kann mich mit „zurück“ zurückholen.', 'Ich habe einen Wenn-dann-Plan.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Wo und wie du lernst, macht einen großen Unterschied. In diesem Kapitel macht ihr ein Such-Rennen mit euren Schultaschen. Ihr testet vier Lernplätze an Stationen. Ihr erfindet ein Start-Ritual in Bewegung. Und ihr übt, Hilfe zu holen, statt aufzugeben.', [
    ['4.1', 'Das Such-Rennen', meta(['uhr', '15 Min'], ['paar', 'zu zweit'])],
    ['4.2', 'Vier Lernplätze im Test', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['4.3', 'Mein Start-Ritual', meta(['uhr', '20 Min'], ['gruppe', 'zu dritt'])],
    ['4.4', 'Die Hilfe-Ampel', meta(['uhr', '25 Min'], ['paar', 'zu zweit'])],
  ], 'Wo und wie kann ich gut lernen?', 'ak:k3-kopf'));

  s.push(seite(4, `
    ${ueb('4.1', 'Das Such-Rennen', meta(['uhr', '15 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Wie lange brauchst du, bis alles daliegt, was du zum Lernen brauchst? Testet es mit euren Schultaschen.</p>
    ${vorhersage('Nach dem Aufräumen bin ich …', ['viel schneller', 'ein bisschen schneller', 'gleich schnell'])}
    <div class="zwei">
      ${aktion('uhr', 'Runde 1', ['Schultasche zu, Tisch leer.', 'Die Lehrperson ruft drei Dinge, zum Beispiel: „Lineal, grüner Stift, Mathe-Heft!“', 'Dein Partner misst die Zeit, bis alles auf dem Tisch liegt.'])}
      ${aktion('stern', '3 Minuten Ordnung, dann Runde 2', ['Etui sortieren: Was fehlt? Was ist kaputt? Was gehört nicht hinein?', 'Hefte und Bücher in eine feste Reihenfolge.', 'Runde 2: Die Lehrperson ruft drei andere Dinge. Wieder messen.'])}
    </div>
    <div class="mass">
      <span></span><span class="k">Runde 1</span><span class="k">Runde 2 · nach dem Aufräumen</span>
      <span><span class="e">⏱️</span> <b>Zeit</b></span>${zelle('Sek.')}${zelle('Sek.')}
    </div>
    ${teil('!', 'Mein Etui-Check. Kreuz an, was in deinem Etui ist.')}
    ${tickliste(ETUI, 3)}
    ${ankreuzen('Was fehlt, besorge ich bis:', ['morgen', 'Ende der Woche'])}
    ${wissen('Wer erst suchen muss, ist schon abgelenkt, bevor es losgeht. Darum: Alles bereitlegen, bevor du anfängst. Was du nicht brauchst, kommt vom Tisch.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('n:k2-detektiv', 44), 'Grüner Stift? Gefunden! Vier Sekunden.', 22)}</div>
  `));

  s.push(seite(4, `
    ${ueb('4.2', 'Vier Lernplätze im Test', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Im Raum gibt es vier Lernplätze. An jedem machst du dieselbe Mini-Aufgabe: Du merkst dir zehn Wörter. Wo klappt es am besten?</p>
    ${vorhersage('An welchem Platz merkst du dir die meisten Wörter?', ['A', 'B', 'C', 'D'])}
    ${aktion('raum', 'So geht es', ['Eure Gruppe startet an einer Station. Setzt euch so hin, wie es auf dem Schild steht.', 'Dreht die Wort-Karte um. Eine Minute lang merkt ihr euch die Wörter. Dann Karte umdrehen.', 'Sag deinem Partner alle Wörter, die du noch weißt. Er zählt. Dann tauscht ihr.', 'Trag die Zahl ein und kreis ein Gesicht ein. Auf das Zeichen geht ihr zur nächsten Station.'])}
    <div class="stationen">${STATIONEN.map(([bu, e, t, , f, z]) => `<div style="background:${z}"><span class="bu" style="color:${f}">${bu}</span><span class="e">${e}</span><b style="color:${f}">${t}</b><span class="w"><i></i> von 10</span><span class="g">😀😐🙁</span></div>`).join('')}</div>
    ${teil('!', 'Die ganze Klasse: Wo haben sich die meisten am meisten gemerkt? Kreis ein.')}
    <div class="kreis-chips">${STATIONEN.map(([bu, e, t]) => `<span>${bu} · ${t}</span>`).join('')}</div>
    ${ankreuzen('War deine Vorhersage richtig?', ['ja', 'nein'])}
    ${wissen('Musik mit Text stört viele beim Lernen. Der Kopf hört die Wörter mit, ob du willst oder nicht. Das Sofa sagt dem Körper: Ausruhen. Ein voller Tisch zieht die Taschenlampe weg. Bei den meisten gewinnt der ruhige, helle, aufgeräumte Tisch. Probier aus, was für dich passt.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('f:k2-aufrecht', 40), 'Am Fokus-Tisch waren es 8 von 10!', 20)}</div>
  `));

  s.push(seite(4, `
    ${ueb('4.3', 'Mein Start-Ritual', meta(['uhr', '20 Min'], ['gruppe', 'zu dritt'], ['allein', 'allein']))}
    <p class="lead">Ein Start-Ritual sind ein paar kleine Handlungen, immer vor dem Lernen, immer gleich. Mit der Zeit weiß dein Kopf: Jetzt geht es los. Wie beim Sport vor dem Anpfiff.</p>
    ${aktion('gruppe', 'Erfindet ein Start-Ritual in Bewegung', ['Bildet Gruppen zu dritt. Sucht euch vier Schritte aus der Liste aus.', 'Erfindet zu jedem Schritt eine kurze Bewegung. Zum Beispiel: Handy weg = mit beiden Händen wegschieben.', 'Übt euer Ritual dreimal, bis es flüssig ist.', 'Zeigt es der Klasse. Die Klasse rät eure vier Schritte.'])}
    <div class="ritual">${RITUAL.map(([e, t], i) => `<div><span class="e">${e}</span><span class="n">${i + 1}</span><span>${esc(t)}</span></div>`).join('')}</div>
    ${aktion('herz', 'Baustein 6: die Hand-Atmung', 'Spreiz eine Hand. Fahr mit einem Finger der anderen Hand langsam am Daumen hoch und atme ein. Am Daumen runter: ausatmen. So weiter, Finger für Finger. Fünf ruhige Atemzüge.')}
    ${teil('!', 'Mein Start-Ritual für zu Hause. Trag die Nummern in deiner Reihenfolge ein.')}
    <div class="folge"><i></i><span class="pf">→</span><i></i><span class="pf">→</span><i></i><span class="pf">→</span><i></i><span style="margin-left:4mm">… und los!</span></div>
    ${zeichnen('Mal deinen Lernplatz von oben: Tisch, Licht, wo das Handy ist, was auf dem Tisch liegt.', 'min-height:46mm')}
    ${wissen('Viele Sportlerinnen und Sportler machen vor dem Start immer dasselbe. Das hilft dem Kopf, sich auf eine Sache einzustellen. Ein Start-Ritual wirkt genauso. Mit jedem Mal wird es leichter.')}
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Die Hilfe-Ampel', meta(['uhr', '25 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Wenn du nicht weiterkommst, ist Fragen klug. Aufgeben hilft dir nicht weiter. Diese drei Schritte helfen:</p>
    ${stufen(DREISCHRITT, ['#2f7fbf', '#e08a0b', '#0e8a73'])}
    <div class="ampel3">${AMPEL.map(([f, e, t]) => `<div style="background:${f}"><span class="e">${e}</span><span>${esc(t)}</span></div>`).join('')}</div>
    ${aktion('paar', 'Das Ampel-Spiel zu zweit', ['Bastelt eure Hilfe-Ampel vom Kartenbogen: ausschneiden, falten, kleben.', 'A zieht eine Klemm-Karte und stellt die Ampel auf die passende Farbe.', 'Bei Rot übt A den Frage-Satz mit B. B spielt die Lehrperson.', 'Dann tauscht ihr.'])}
    <div class="box"><b style="color:var(--k)">Der Frage-Satz</b><span>${FRAGESATZ.map(([e, , b]) => `<span class="e">${e}</span> ${esc(b)}`).join(' ')}</span></div>
    <table class="klemm"><thead><tr><th></th><th style="text-align:left">Was machst du zuerst?</th>${DREISCHRITT.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${KLEMM.slice(0, 6).map(([e, t]) => `<tr><td class="e">${e}</td><td>${esc(t)}</td>${DREISCHRITT.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${wissen('Wer fragt, will lernen. Und wer früh fragt, spart viel Zeit. Fragen ist kein Zeichen von Schwäche.')}
  `));

  s.push(seite(4, `
    <div class="ueb"><div class="ueb-zeile"><span class="ueb-nr">Für dich</span></div><h2>Mein Fokus-Werkzeugkasten</h2></div>
    <p class="lead">Das sind alle Werkzeuge aus diesem Heft. Nicht jedes passt zu jedem. Kreuz deine drei Lieblings-Werkzeuge an.</p>
    <div class="werkzeug">${WERKZEUGE.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${esc(t)}</b><i></i><span class="t">${esc(b)}</span></div>`).join('')}</div>
    <div class="nie">Konzentration fällt nicht allen gleich leicht.<span>Das ist keine Faulheit und nicht deine Schuld. Manche brauchen andere Wege zum Lernen. Gemeinsam mit anderen findest du deine.</span></div>
    <p class="lead"><b>Wenn es seit Wochen nicht klappt, egal was du probierst:</b> Sprich mit jemandem. Du musst das nicht allein lösen.</p>
    <div class="hilfeseite">
      <div><span class="e">👨‍👩‍👧</span><span><b>Deine Familie</b><span class="t">Erzähl, was beim Lernen schwer ist und was schon hilft.</span></span></div>
      <div><span class="e">🧑‍🏫</span><span><b>Klassenlehrerin oder Klassenlehrer</b><span class="t">Zum Beispiel: ein ruhigerer Platz, kürzere Teile, mehr Pausen.</span></span></div>
      <div><span class="e">🧡</span><span><b>SePAS in deiner Schule</b><span class="t">Hilft auch bei Sorgen, die das Lernen schwer machen.</span></span></div>
      <div><span class="e">📞</span><span><b>Kinder- und Jugendtelefon 116&nbsp;111</b><span class="t">Wenn es dir nicht gut geht. Kostenlos und anonym.</span></span></div>
    </div>
    <div style="flex:1"></div>
    ${check(['Ich weiß, wie ein guter Lernplatz aussieht.', 'Ich habe ein Start-Ritual.', 'Ich weiß, wie ich Hilfe hole, statt aufzugeben.'])}
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Karten
function karten() {
  const b = [];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  // S. 1: Ablenker-Karten und die geheime Gast-Karte
  const gast = `<div class="karte text"><div class="band" style="background:#1f2b4d;color:#fff"><span>Geheim</span><span>Übung 1.1</span></div><div class="e">🎩</div><div class="w">Du bist der Gast.</div><div class="s">Nach etwa 20 Sekunden gehst du langsam mitten durch den Kreis. Bleib kurz stehen, winke der Klasse, geh weiter. Sag nichts. Verrate es vorher niemandem.</div></div>`;
  b.push(raster('Ablenker-Karten und Gast-Karte', 'Übung 1.2 · eine Karte pro Person · Gast-Karte (1.1) vorher geheim abgeben', [...ABLENKER.map(([e, w, a]) => karte('Ablenker', vi[0], vi[1], 'Übung 1.2', { e, w, s: 'Lösung: ' + a }, 'text')), gast]));
  // S. 2: Wand-Schilder außen und innen
  b.push(`<section class="pm" style="padding:0;gap:0">${[['🔔', 'außen', 'hören, sehen, riechen', '#3d33a8', '#eceafc'], ['💭', 'innen', 'denken, fühlen, Körper', '#a35f00', '#fdf0d8']].map(([e, t, u, f, z], j) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5mm;text-align:center;background:${z};${j === 0 ? 'border-bottom:0.4mm dashed #8f9a94' : ''}"><span style="font-family:'Noto Color Emoji';font-size:70pt;line-height:1">${e}</span><h1 style="font-size:60pt;color:${f}">${t}</h1><span style="font-size:20pt;color:${f}">${u}</span><span style="font-size:9pt;color:#5b6474">Übung 1.2 · an die Wand hängen · Blatt in der Mitte durchschneiden</span></div>`).join('')}</section>`);
  // S. 3: Gedanken-Zettel für den Tisch
  const zettel = `<div style="border:0.3mm dashed #8f9a94;padding:5mm 6mm;display:grid;grid-template-rows:auto auto 1fr;gap:2mm"><b style="font:700 13pt Bricolage;color:#5a4fcf">🗒️ Gedanken-Zettel</b><span style="font-size:9.5pt;color:#5b6474">Fällt dir etwas ein? Kurz aufschreiben. Dann zurück zur Aufgabe.</span><div style="display:grid;align-content:end">${'<div style="border-bottom:0.3mm solid #c9d0da;height:8mm"></div>'.repeat(5)}</div></div>`;
  b.push(`<section class="bogen"><div class="bogen-kopf"><b>Gedanken-Zettel</b><span>ab Übung 1.4 · für jede Schülerin und jeden Schüler mehrere · ausschneiden, neben das Heft legen</span></div><div style="flex:1;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr">${zettel.repeat(8)}</div></section>`);
  // S. 4–6: Berg-Sets, ein Bogen pro Berg
  const stapel = (e, t, s2) => `<div class="karte"><div class="band" style="background:${gr[1]};color:${gr[0]}"><span>Stapel</span><span>Übung 2.2</span></div><div class="e">${e}</div><div class="w">${t}</div><div class="s">${s2}</div></div>`;
  BERGE.forEach((berg, n) => {
    const titel = `<div class="karte" style="background:#fdf0d8"><div class="band" style="background:#fff;color:${or[0]}"><span>Unser Berg ${n + 1}</span><span>Übung 2.2</span></div><div class="e">${berg.e}</div><div class="w">${esc(berg.t)}</div></div>`;
    b.push(raster(`Berg ${n + 1}: ${berg.t}`, 'Übung 2.2 · ein Bogen pro Gruppe · ausschneiden und mischen', [titel, ...berg.karten.map((k) => karte('Karte ' + k.b, or[0], or[1], berg.e, { w: k.t }, 'text')), ...BERG_TYPEN.map(([e, t, s2]) => stapel(e, t, s2))]));
  });
  // S. 7–8: Wenn-Karten und Dann-Karten
  b.push(raster('Wenn-Karten', 'Übung 3.2 · ein Satz für die Klasse · rot · bei ungerader Zahl spielt die Lehrperson mit', WENN_DANN.map(([e, w]) => karte('Wenn', ro[0], ro[1], 'Übung 3.2', { e, w }, 'text'))));
  b.push(raster('Dann-Karten', 'Übung 3.2 · ein Satz für die Klasse · grün', mischen(WENN_DANN, 9).map(([, , d]) => karte('Dann', gr[0], gr[1], 'Übung 3.2', { e: '✅', w: d }, 'text'))));
  // S. 9: Fokus-Blatt mit Zahlenmauern
  b.push(`<section class="pm"><h1 style="color:#e08a0b">Fokus-Blatt: Zahlenmauern</h1><p class="hinweis">Übung 3.1 und 3.3 · wenn keine eigene Aufgabe da ist · Jeder Stein ist die Summe der zwei Steine darunter. Bei den Mauern mit Zahl oben fehlt unten ein Stein.</p>
    <div style="flex:1;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;gap:5mm 8mm;align-items:center">${Array.from({ length: 12 }, (_, i) => `<div style="display:grid;gap:1mm"><span style="font:700 10pt Bricolage;color:#a35f00">${i + 1}</span>${mauer(300 + i * 7, i >= 8).replace('<svg ', '<svg style="width:100%;height:auto" ')}</div>`).join('')}</div></section>`);
  // S. 10: Bewegungs-Würfel
  b.push(`<section class="pm"><h1 style="color:#e08a0b">Der Bewegungs-Würfel</h1><p class="hinweis">Übung 3.3 · auf festes Papier drucken · ausschneiden, an den Linien falten, die grauen Laschen innen festkleben · einer pro Klasse oder pro Gruppe</p>
    <div style="flex:1;display:grid;place-items:center;min-height:0">${wuerfelNetz()}</div></section>`);
  // S. 11–12: Stationen-Schilder, zwei pro Seite
  for (let i = 0; i < 4; i += 2) {
    b.push(`<section class="pm" style="padding:0;gap:0">${STATIONEN.slice(i, i + 2).map(([bu, e, t, txt, f, z], j) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4mm;text-align:center;padding:10mm 18mm;background:${z};${j === 0 ? 'border-bottom:0.4mm dashed #8f9a94' : ''}"><span style="font:700 70pt/1 Bricolage;color:${f}">${bu}</span><span style="font-family:'Noto Color Emoji';font-size:48pt;line-height:1">${e}</span><h1 style="font-size:32pt;color:${f}">${t}</h1><span style="font-size:17pt;max-width:150mm">${esc(txt)}</span><span style="font-size:9pt;color:#5b6474">Station ${bu} · Übung 4.2 · Wort-Karte ${bu} verdeckt dazulegen</span></div>`).join('')}</section>`);
  }
  // S. 13: Wort-Karten für die Stationen
  b.push(`<section class="pm"><h1>Wort-Karten für die Stationen</h1><p class="hinweis">Übung 4.2 · ausschneiden · jede Karte verdeckt an ihre Station legen · eine Minute zum Merken</p>
    <div style="flex:1;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;border-top:0.3mm dashed #8f9a94;border-left:0.3mm dashed #8f9a94">${STATIONEN.map(([bu, , t, , f, z], i) => `<div style="border-right:0.3mm dashed #8f9a94;border-bottom:0.3mm dashed #8f9a94;padding:7mm;display:grid;align-content:center;gap:3mm;text-align:center"><span style="font:700 14pt Bricolage;color:${f};background:${z};border-radius:2mm;padding:1mm">Station ${bu} · ${t}</span>${WOERTER[i].map((w) => `<span style="font:700 17pt Bricolage">${w}</span>`).join('')}</div>`).join('')}</div></section>`);
  // S. 14: Hilfe-Ampel zum Falten (Tischaufsteller)
  const streifen = `<div style="display:grid;grid-template-columns:repeat(3,56mm) 12mm;height:52mm;border:0.3mm dashed #8f9a94;margin:0 auto">${AMPEL.map(([f, e, t], i) => `<div style="background:${f};color:${i === 1 ? '#1b2233' : '#fff'};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2mm;padding:3mm;text-align:center;${i ? 'border-left:0.3mm dashed #ffffff' : ''}"><span style="font-family:'Noto Color Emoji';font-size:20pt">${e}</span><span style="font:700 12pt/1.2 Bricolage">${esc(t)}</span></div>`).join('')}<div style="background:#eef1f6;display:grid;place-items:center;font-size:7pt;color:#5b6474;writing-mode:vertical-rl">kleben</div></div>`;
  b.push(`<section class="pm"><h1 style="color:#d4446c">Die Hilfe-Ampel</h1><p class="hinweis">Übung 4.4 · ein Streifen pro Schülerin und Schüler · ausschneiden, an den Farbgrenzen falten, zu einem Dreieck kleben · auf den Tisch stellen, die Farbe zur Lehrperson drehen</p>
    <div style="flex:1;display:flex;flex-direction:column;justify-content:space-around">${streifen.repeat(4)}</div></section>`);
  // S. 15: Klemm-Karten
  b.push(raster('Klemm-Karten', 'Übung 4.4 · ein Satz pro Paar · die Situationen sind erfunden', [...KLEMM.map(([e, w]) => karte('Klemm-Karte', ro[0], ro[1], 'Übung 4.4', { e, w }, 'text')), ...[0, 1, 2].map(() => leerkarte('Klemm-Karte', ro[0], ro[1], 'eigene Klemm-Karte'))]));
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const VIDEOS = [vid('aufschieben', 'zu Kapitel 2: warum wir Aufgaben aufschieben und warum der Anfang so schwer ist'), vid('sport', 'zu Kapitel 3: warum Bewegung dem Kopf beim Lernen hilft'), vid('scrolling', 'zu Kapitel 4: warum das Handy so schwer wegzulegen ist')];

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #12 · für Lehrpersonen</div><h1>Fokus · vier Doppelstunden</h1>
    <p>Die Schüler erleben, wie Aufmerksamkeit funktioniert (das Bild der Taschenlampe), unterscheiden Ablenker von außen und von innen, messen, was Hin-und-her-Springen kostet, zerlegen große Aufgaben in kleine Schritte, arbeiten mit Timer, „zurück“ und Wenn-dann-Plänen und richten ihren Lernplatz ein. Die Stunde in der Klasse ist das Erleben in der Gruppe: Experimente, Bewegung, Karten, Stationen. Die Online-Kapitel KP12-1 bis KP12-4 vertiefen danach allein, mit anderen Beispielen und denselben Merkwörtern.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Was lenkt mich ab?</b><br>Ball-Experiment mit unsichtbarem Gast · Ablenker-Wand (außen oder innen) · Ablenker-Detektive mit Zahlentabelle · Klang-Fokus · Gedanken-Zettel</div>
    <div ${kap(2)}><b>2 · Eins nach dem anderen</b><br>Wechsel-Experiment (Wort und Zahlen) · Berg, Schritt oder Versteck? · Zwei-Minuten-Start mit Labyrinth · Löffel-Gang</div>
    <div ${kap(3)}><b>3 · Dranbleiben</b><br>Gong-Experiment mit Zurück-Trick · Wenn-dann-Partnersuche · Fokus-Runde mit Timer und Bewegungs-Würfel · Flamingo</div>
    <div ${kap(4)}><b>4 · Mein Lernplatz</b><br>Such-Rennen mit der Schultasche · Vier Lernplätze im Test · Start-Ritual in Bewegung · Hilfe-Ampel · Fokus-Werkzeugkasten</div>
  </div>
  <div class="box warn"><b>Bevor Sie beginnen.</b> In fast jeder Klasse sitzen Jugendliche, denen Konzentration sehr schwerfällt, einige mit der Diagnose ADHS, viele ohne. Das Heft verzichtet bewusst auf Diagnose-Wörter. Es zeigt Werkzeuge, die allen helfen.
    <ul><li><b>Ablenkung ist normal.</b> Sagen Sie das oft. Niemand wird als „unkonzentriert“ vorgeführt. Messergebnisse (Strichliste, Gong, Flamingo) gehören den Schülern. Sie werden nicht mit Namen an die Tafel geschrieben und nicht verglichen.</li>
    <li><b>Bewegung erlauben.</b> Stehen am Platz, Knetball, Wackeln sind in diesen Stunden ausdrücklich erlaubt, solange niemand gestört wird. Planen Sie die Phasen kurz und kündigen Sie jeden Wechsel mit demselben Signal an (Klangschale, Glocke).</li>
    <li><b>Timer sichtbar.</b> Eine große Uhr oder ein Timer am Beamer hilft allen, besonders bei den Experimenten und der Fokus-Runde.</li>
    <li><b>Echte Aufgaben.</b> Für die Fokus-Runde (3.3) und das Gong-Experiment (3.1) brauchen die Schüler eine Aufgabe. Fragen Sie Fachkollegen nach Hausaufgaben oder Übungsblättern. Ersatz: Fokus-Blatt mit Zahlenmauern (Kartenbogen S. 9).</li>
    <li><b>Wenn ein Schüler sehr große Schwierigkeiten hat:</b> nicht in der Klasse ansprechen. Suchen Sie das Gespräch allein, mit dem SePAS und den Eltern. Das Heft ersetzt keine Abklärung und keine Förderung.</li></ul></div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Was lenkt mich ab? <span>Doppelstunde · Heft S. 2–6</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, dass Aufmerksamkeit wie eine Taschenlampe auswählt (was im Licht ist, sieht man; der Rest bleibt im Schatten). Sie unterscheiden Ablenker von außen und von innen, kennen ihre eigenen stärksten Ablenker und üben, das Wegspringen der Aufmerksamkeit zu bemerken.</p>
  <h3>Material</h3><ul><li>Heft S. 2–6</li><li>Zwei Bälle in deutlich verschiedenen Farben (oder Papierknäuel); ein Hut, Schirm oder großes Schild für den Gast</li><li>Ablenker-Karten und geheime Gast-Karte (Kartenbogen S. 1), Wand-Schilder außen und innen (S. 2)</li><li>Stoppuhren oder Handys im Flugmodus zum Zeitmessen, eins pro Paar</li><li>Klangschale, Triangel oder ein Glas mit Löffel; Gedanken-Zettel (S. 3)</li></ul>
  ${zeitplan([
    ['0–5', `<b>Einstieg.</b> Kapitelseite S. 2. Vor der Stunde: Geben Sie einer Schülerin oder einem Schüler die Gast-Karte und einen Hut oder Schirm. Niemand sonst weiß davon. ${sag('Heute geht es um eure Taschenlampe im Kopf. Sie leuchtet immer auf etwas.')}`, 'Heft S. 2, Gast-Karte'],
    ['5–25', `<b>1.1 Ball-Experiment.</b> Lassen Sie die Hefte nach der Vorhersage zugeklappt. Vier Schüler werfen sich eine Minute lang zwei Bälle zu, die Klasse zählt nur die Würfe mit dem hellen Ball. Nach etwa 20 Sekunden geht der Gast langsam durch den Kreis, winkt und geht weiter. Nach „Stopp!“ die Zahl eintragen lassen, dann fragen: „Ist euch sonst etwas aufgefallen?“ Erst dann Hefte umdrehen, Hände zählen, Gast auflösen. ${sag('Eure Taschenlampe hat aufs Zählen geleuchtet. Darum blieb der Gast für manche im Schatten. Das ist kein Fehler. So funktioniert Aufmerksamkeit.')}`, 'Bälle, Hut, Heft S. 3'],
    ['25–45', `<b>1.2 Ablenker-Wand.</b> Schilder an zwei gegenüberliegende Wände. Jede Person zieht eine Karte, liest leise und geht zur passenden Wand. Die Lösung steht klein auf der Karte; bitten Sie, erst nach dem Gehen nachzusehen. Dann liest jede Person vor, die Klasse zeigt Daumen. Danach die eigenen drei Ablenker ankreuzen. ${sag('Ablenker von außen kann man oft wegräumen. Ablenker von innen kann man nicht wegräumen, aber merken, aufschreiben und zurückkommen.')}`, 'Ablenker-Karten, Schilder, Heft S. 4'],
    ['45–75', `<b>1.3 Ablenker-Detektive.</b> Vorhersage, dann Paare. A tippt die Zahlen 1 bis 25 der Reihe nach an, B misst die Zeit und macht Striche, wenn A wegschaut, stoppt oder redet. A sagt danach: außen oder innen? Tauschen (Tabelle B). Wenn Zeit bleibt: eine zweite Runde, diesmal sagt A leise „zurück“, sobald er merkt, dass er weg war. ${sag('Merken ist der erste Schritt. Wer merkt, dass die Taschenlampe weg ist, kann sie zurückholen.')}`, 'Stoppuhren, Heft S. 5'],
    ['75–90', `<b>1.4 Klang-Fokus.</b> Ton anschlagen, Hände heben lassen, wenn der Ton weg ist. Dann lenken Sie die Aufmerksamkeit mit ruhiger Stimme: Hände (20 Sek.), Füße (20 Sek.), Atem (30 Sek.). Pausen lassen. Danach ankreuzen und den Ablenker-Plan wählen.`, 'Klangschale, Heft S. 6'],
    ['90–100', `<b>Gedanken-Zettel und Kapitel-Check.</b> Jede Person bekommt zwei Gedanken-Zettel für den Tisch zu Hause oder in der Schule. Kapitel-Check.`, 'Gedanken-Zettel, Heft S. 6'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Das Ball-Experiment klappt nur, wenn der Gast überraschend kommt. Wer das Gorilla-Video kennt, ist eingeweiht: Bitten Sie diese Schüler, still zu beobachten, wer den Gast sieht. Lachen Sie niemanden aus, der den Gast nicht gesehen hat; betonen Sie, dass es die Hälfte der Erwachsenen im Versuch auch nicht sah. Bei den Ablenker-Detektiven geht es ums Bemerken, nicht ums Schnellsein. Wer langsam ist, wird nicht verglichen.</div>
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> Bei der Ablenker-Wand nur sechs Karten vorlesen und die Klasse gemeinsam zeigen lassen. Bei den Ablenker-Detektiven nur eine Runde pro Person.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Selektive Aufmerksamkeit und „Unaufmerksamkeitsblindheit“: Simons und Chabris (1999, „Gorillas in our midst“) zeigten ein Video mit Ballwürfen; im Durchschnitt bemerkte etwa die Hälfte der Versuchspersonen eine Person im Gorilla-Kostüm nicht. In einer Klasse kann das Ergebnis anders ausfallen; der Effekt ist dann trotzdem ein guter Anlass zum Gespräch. · Gedankenwandern ist häufig: Killingsworth und Gilbert (2010) fanden mit Handy-Abfragen, dass Menschen fast die Hälfte der Zeit an etwas anderes dachten als an ihre Tätigkeit. · Die Zahlentabelle 1 bis 25 ist eine klassische Aufmerksamkeitsübung (Schulte-Tabelle). Das Bild der Taschenlampe (Spotlight) ist ein verbreitetes Modell der Aufmerksamkeitsforschung. · Der Klang-Fokus ist eine kurze Achtsamkeitsübung zum gezielten Lenken der Aufmerksamkeit.</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Eins nach dem anderen <span>Doppelstunde · Heft S. 7–11</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, dass Wechseln zwischen Aufgaben Zeit kostet. Sie unterscheiden einen zu großen „Berg“ von kleinen, klaren Schritten und von „Verstecken“ (Tätigkeiten, die nach Arbeit aussehen, aber nicht weiterbringen). Sie erfahren, dass der Anfang oft zum Weitermachen führt, und wählen einen Mini-Schritt für eine eigene Aufgabe.</p>
  <h3>Material</h3><ul><li>Heft S. 7–11</li><li>Eine Stoppuhr pro Paar</li><li>Berg-Sets (Kartenbogen S. 4–6), ein Bogen pro Gruppe; bei sechs Gruppen jeden Bogen zweimal</li><li>Ein Timer für die Klasse</li><li>Pro Person ein Löffel (Esslöffel) und ein kleiner Ball (Tischtennisball, Papierknäuel oder Radiergummi)</li></ul>
  ${zeitplan([
    ['0–5', `<b>Einstieg.</b> Kapitelseite S. 7. ${sag('Wer kann gleichzeitig Hausaufgaben machen und chatten? Heute messen wir das.')}`, 'Heft S. 7'],
    ['5–20', `<b>2.1 Wechsel-Experiment.</b> Vorhersage. Paare: A schreibt das Wort und die Zahlen erst nacheinander, dann im Wechsel; B misst und zählt Fehler. Tauschen. Ergebnisse per Handzeichen sammeln: Wer war im Wechsel langsamer? ${sag('Bei schwierigen Dingen springt der Kopf hin und her. Jeder Sprung kostet Zeit. Eins nach dem anderen ist schneller.')}`, 'Stoppuhren, Heft S. 8'],
    ['20–50', `<b>2.2 Berg, Schritt oder Versteck?</b> Die drei Arten kurz erklären. Gruppen zu dritt oder viert, ein Berg-Set pro Gruppe. Sortieren, dann die fünf Schritte als Treppe auf den Boden legen und gemeinsam „hochgehen“. Gruppen mit demselben Berg vergleichen. Lösungen: ${BERGE.map((x, i) => `Berg ${i + 1} (${x.e}): ${x.loesung}`).join('; ')}. Kleine Abweichungen in der Reihenfolge sind in Ordnung, wenn die Gruppe sie begründen kann. ${sag('Ein Versteck fühlt sich nach Arbeit an. Aber der Berg wird davon nicht kleiner.')}`, 'Berg-Sets, Heft S. 9'],
    ['50–75', `<b>2.3 Zwei-Minuten-Start.</b> Vorhersage. Timer auf zwei Minuten, alle starten das Labyrinth. Nach zwei Minuten deutlich sagen: „Stopp! Ihr dürft aufhören. Wer will, macht weiter.“ Eine Minute warten, dann zählen. Danach den eigenen Berg und Mini-Schritt ankreuzen; zwei Freiwillige erzählen ihren Mini-Schritt. ${sag('Wer angefangen hat, macht oft von allein weiter. Darum: Mach den ersten Schritt so klein, dass er ganz leicht ist.')}`, 'Timer, Heft S. 10'],
    ['75–92', `<b>2.4 Löffel-Gang.</b> Halbe Klasse geht, halbe Klasse wartet am Rand. Runde 1 in Ruhe (2 Minuten), Runde 2 mit je einem Ablenker, der neben der Person geht und freundlich erzählt (keine Berührung). Wechsel. Bälle zählen lassen.`, 'Löffel, Bälle, Heft S. 11'],
    ['92–100', `<b>Schritt-Plan und Kapitel-Check.</b>`, 'Heft S. 11'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Beim Wechsel-Experiment schreiben manche sehr langsam oder unsicher (Rechtschreibung, Deutsch als Zweitsprache). Es geht nur um den Vergleich der eigenen zwei Runden, nicht um die Zeit der anderen. Beim Zwei-Minuten-Start wirklich freigeben: Wer aufhört, hat nichts falsch gemacht. Beim Löffel-Gang auf freie Wege achten; Taschen vom Boden.</div>
  <div class="box" ${kap(2)}><b>Wenn die Zeit knapp ist.</b> Beim Wechsel-Experiment nur eine Person pro Paar schreiben lassen. Bei „Berg, Schritt oder Versteck?“ die Treppe nicht laufen, nur legen. Den Löffel-Gang auf eine Runde kürzen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Wechselkosten: Wer zwischen zwei Aufgaben wechselt, reagiert nach dem Wechsel langsamer und macht mehr Fehler (Rogers und Monsell 1995; Überblick: Monsell 2003). Das Experiment mit Wort und Zahlen ist eine verbreitete Unterrichtsdemonstration dieses Effekts. · Wiederaufnahme unterbrochener Handlungen: Maria Ovsiankina (1928) beobachtete, dass Menschen angefangene, unterbrochene Aufgaben häufig von sich aus wieder aufnehmen. Daran knüpft die Idee an, mit einem sehr kleinen ersten Schritt zu beginnen; diese Übertragung ist plausibel, aber nicht eigens geprüft. · Aufgaben in kleine, konkrete Schritte zu zerlegen gehört zu den Grundtechniken bei Aufschieben und bei Schwierigkeiten mit der Selbststeuerung. · Löffel-Gang: Gehmeditation mit einem äußeren Fokus, für unruhige Gruppen leichter als stilles Sitzen.</div>

  <h2 class="kap" ${kap(3)}>Kapitel 3 · Dranbleiben <span>Doppelstunde · Heft S. 12–16</span></h2>
  <p><b>Ziel:</b> Die Schüler beobachten ihr eigenes Gedankenwandern, üben den Zurück-Trick (merken, „zurück“ sagen, weitermachen), bilden genaue Wenn-dann-Pläne und arbeiten eine Fokus-Runde mit Timer, Belohnung und Bewegungspause.</p>
  <h3>Material</h3><ul><li>Heft S. 12–16</li><li>Eine Aufgabe pro Schüler (Hausaufgabe, Übungsblatt) oder das Fokus-Blatt mit Zahlenmauern (Kartenbogen S. 9)</li><li>Gong, Klangschale oder ein Ton am Handy; eine große Uhr oder ein Timer am Beamer</li><li>Wenn- und Dann-Karten (S. 7–8), ein Satz für die Klasse</li><li>Bewegungs-Würfel (S. 10, vorher basteln); Gedanken-Zettel</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 12.`, 'Heft S. 12'],
    ['3–28', `<b>3.1 Gong-Experiment.</b> Vorhersage. Runde 1: 6 Minuten still arbeiten; Sie geben vier Gongs in unregelmäßigen Abständen (z. B. nach 1:00, 2:40, 3:30, 5:30). Bei jedem Gong kreisen alle ein. Dann den Zurück-Trick erklären und einmal gemeinsam „trocken“ üben. Runde 2 mit anderen Abständen. Danach: Wer war in Runde 2 öfter bei der Aufgabe? Hinweis: Runde 2 ist nicht ganz fair, weil man schon Übung hat. ${sag('Wandern ist normal. Jedes Zurück ist ein Training für deinen Fokus-Muskel.')}`, 'Aufgabe, Gong, Heft S. 13'],
    ['28–48', `<b>3.2 Wenn-dann-Partnersuche.</b> Karten mischen und verteilen (rote Wenn, grüne Dann). Alle laufen und suchen ihren Partner. Paare lesen vor, die Klasse prüft: Ist der Plan genau? Danach im Heft verbinden und das eigene Wenn und Dann einkreisen. ${sag('Ein guter Plan sagt genau, wann und was. „Ich passe besser auf“ ist kein Plan.')}`, 'Wenn- und Dann-Karten, Heft S. 14'],
    ['48–78', `<b>3.3 Fokus-Runde.</b> Aufgabe und Belohnung vorher ankreuzen. Alle legen das Material bereit, dann Timer 15 Minuten, sichtbar. Sie arbeiten selbst sichtbar mit (zum Beispiel Korrekturen) und unterbrechen nicht. Nach dem Klingeln: Haken, dann würfelt eine Person den Bewegungs-Würfel, alle machen mit (zweimal würfeln). Danach kurz einschätzen. ${sag('Erst das Stück, dann die Belohnung. Die Pause hat ein Ende.')}`, 'Timer, Würfel, Heft S. 15'],
    ['78–90', `<b>3.4 Flamingo.</b> Vorhersage, dann Paare: zwei Runden auf einem Bein (höchstens 60 Sekunden), erst mit wanderndem Blick, dann mit festem Punkt. Wer nicht auf einem Bein stehen kann, macht die Übung im Sitzen: einen Stift auf der flachen Hand balancieren.`, 'Heft S. 16'],
    ['90–100', `<b>Dranbleib-Plan und Kapitel-Check.</b>`, 'Heft S. 16'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Das Gong-Experiment ist eine ehrliche Selbstbeobachtung. Machen Sie klar, dass „💭 woanders“ keine schlechte Antwort ist, und fragen Sie nicht nach, woran jemand gedacht hat. In der Fokus-Runde brauchen manche mehr als einen Neustart: leise hingehen, auf die Aufgabe tippen, „zurück“ flüstern, keine Ermahnung vor der Klasse. Bei der Partnersuche gibt es bei ungerader Zahl eine Karte für Sie.</div>
  <div class="box" ${kap(3)}><b>Wenn die Zeit knapp ist.</b> Beim Gong-Experiment je Runde 4 Minuten mit drei Gongs. Die Fokus-Runde auf 10 Minuten kürzen. Den Flamingo als Bewegungspause in die Fokus-Runde legen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Das Gong-Experiment folgt der Methode der Erfahrungsstichprobe, wie sie Killingsworth und Gilbert (2010) mit Handy-Abfragen nutzten. · Wenn-dann-Pläne (Durchführungsintentionen): Gollwitzer (1999); bei Kindern mit ADHS verbesserten sie in einem Stopp-Spiel die Hemmung (Gawrilow und Gollwitzer 2008). · Arbeitsphasen mit Timer und kurzen Pausen sind als Pomodoro-Technik nach Francesco Cirillo bekannt; für jüngere Schüler sind 10 bis 15 Minuten oft besser als die üblichen 25. · Bewegungspausen im Unterricht: In einer Studie mit Grundschulkindern stieg nach kurzen Bewegungseinheiten die Zeit, in der die Kinder bei der Aufgabe waren, besonders bei den Kindern, die vorher am seltensten bei der Aufgabe waren (Mahar und andere 2006). · Belohnung direkt nach dem Arbeitsschritt wirkt bei Aufmerksamkeitsproblemen besser als eine ferne Belohnung.</div>

  <h2 class="kap" ${kap(4)}>Kapitel 4 · Mein Lernplatz <span>Doppelstunde · Heft S. 17–22</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, dass Ordnung Suchzeit spart, vergleichen vier Lernplätze, entwickeln ein Start-Ritual und üben, bei Schwierigkeiten Hilfe zu holen (probieren, markieren, fragen) und sie mit der Hilfe-Ampel anzuzeigen.</p>
  <h3>Material</h3><ul><li>Heft S. 17–22; die Schultaschen der Schüler</li><li>Für die Stationen: Kissen oder Decken (A), Lautsprecher mit Liedern mit Text (B), ein Tisch mit Comics, Spielzeug, Snacks und einem Handy aus Pappe (C), ein freier Tisch mit Lampe (D); Stationen-Schilder und Wort-Karten (Kartenbogen S. 11–13)</li><li>Hilfe-Ampel (S. 14), ein Streifen pro Person; Scheren und Klebestifte</li><li>Klemm-Karten (S. 15), ein Satz pro Paar</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 17. Die Stationen sind schon aufgebaut.`, 'Heft S. 17'],
    ['3–18', `<b>4.1 Such-Rennen.</b> Vorhersage. Runde 1: Sie rufen drei Dinge (z. B. Lineal, grüner Stift, Mathe-Heft), Partner messen. Drei Minuten Ordnung. Runde 2 mit drei anderen Dingen. Etui-Check. ${sag('Wer erst suchen muss, ist abgelenkt, bevor es losgeht.')}`, 'Schultaschen, Stoppuhren, Heft S. 18'],
    ['18–48', `<b>4.2 Vier Lernplätze im Test.</b> Vier Gruppen, jede startet an einer anderen Station (so gleicht sich der Übungseffekt aus). Pro Station: eine Minute merken, Partner fragen ab, eintragen, wechseln. Etwa 6 Minuten pro Station. Danach an der Tafel die Summe je Station (ohne Namen). ${sag('Probiert aus, was für euch passt. Bei vielen gewinnt der ruhige, helle, aufgeräumte Tisch.')}`, 'Stationen, Wort-Karten, Heft S. 19'],
    ['48–68', `<b>4.3 Start-Ritual.</b> Gruppen zu dritt wählen vier Bausteine und erfinden Bewegungen dazu. Zwei bis drei Gruppen zeigen, die Klasse rät. Die Hand-Atmung gemeinsam einmal machen. Dann eigenes Ritual eintragen und den Lernplatz von oben malen.`, 'Heft S. 20'],
    ['68–93', `<b>4.4 Hilfe-Ampel.</b> Den Dreischritt erklären. Ampel basteln (10 Minuten). Paare mit Klemm-Karten: Ampelfarbe zeigen, bei Rot den Frage-Satz üben, Sie oder B spielen die Lehrperson. Danach die Tabelle ankreuzen. Vereinbaren Sie, ob die Ampel ab jetzt in Ihrem Unterricht genutzt wird. ${sag('Wer fragt, will lernen. Fragen ist klug.')}`, 'Ampel-Streifen, Klemm-Karten, Heft S. 21'],
    ['93–100', `<b>Kapitel-Check und Fokus-Werkzeugkasten.</b> Jede Person kreuzt ihre drei Lieblings-Werkzeuge an. Die Seite „Wenn es seit Wochen nicht klappt“ gemeinsam lesen.`, 'Heft S. 21–22'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Nicht alle haben zu Hause einen ruhigen Platz, einen eigenen Tisch oder Licht. Sprechen Sie nie über die Wohnsituation einzelner Schüler. Formulieren Sie Möglichkeiten: Küchentisch, Bibliothek, Lernraum oder Hausaufgabenhilfe der Schule. Die Klemm-Karte „Zu Hause hast du keinen ruhigen Platz“ ist ein Anlass, auf diese Angebote hinzuweisen. Die Klemm-Karte „Seit Wochen klappt das Konzentrieren fast nie“ führt zu Familie, Klassenleitung und SePAS. Beim Etui-Check nicht bloßstellen, wenn Material fehlt; fehlende Dinge diskret ersetzen.</div>
  <div class="box" ${kap(4)}><b>Wenn die Zeit knapp ist.</b> Beim Lernplatz-Test nur die Stationen B und D vergleichen (zwei Gruppen, dann tauschen). Die Hilfe-Ampel zu Hause basteln lassen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Schon ein Handy, das stumm auf dem Tisch liegt, kann die Leistung bei Denkaufgaben senken; am besten war es in einem anderen Raum (Ward, Duke, Gneezy und Bos 2017); spätere Wiederholungsversuche fanden diesen Effekt allerdings oft nicht. · Gesprochene Sprache im Hintergrund stört das kurzfristige Behalten, etwa von Zahlenreihen (Irrelevant-Speech-Effekt, Salamé und Baddeley 1982); Musik mit Gesang stört dabei mehr als Musik ohne Gesang (Salamé und Baddeley 1989). · Feste Routinen vor einer Aufgabe entlasten die Selbststeuerung, weil der Start nicht jedes Mal neu entschieden werden muss. · Die Hilfe-Ampel (Ampelbecher, Ampelkarten) ist eine verbreitete Methode für leises, frühes Hilfesuchen. · Die Hand-Atmung ist eine einfache Atemübung mit Fingerführung, die auch unruhigen Schülern gelingt.</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${VIDEOS.map(videoBox).join('')}</div>
  `;
}

// ---------------------------------------------------------------- Ausgabe
await ausgeben(ZIEL, [
  ['Kompass-12-Fokus-Heft', 'Kompass #12 Fokus · Heft', HEFT_CSS + FOK_CSS, heft()],
  ['Kompass-12-Fokus-Karten', 'Kompass #12 Fokus · Karten', KARTEN_CSS + FOK_CSS, karten()],
  ['Kompass-12-Fokus-Lehrer', 'Kompass #12 Fokus · Ablauf', LEHRER_CSS, lehrer(), lehrerFuss('Kompass #12 · Fokus · für Lehrpersonen')],
]);
