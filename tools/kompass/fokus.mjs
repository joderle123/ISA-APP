// KOMPASS #12 „Fokus“ – Fassung 6 (8.12.2026, nach dem Feedback zu #01): Schülerheft, kleines Lehrerheft und Material
// (jede Vorlage auf eigener Seite, Nummer M1 …), je auf Deutsch, Französisch und Englisch.
//   Neu in Fassung 6: alles klappt zu dritt (Ball-Experiment als Video oder live, Wenn-dann-Memory statt Partnersuche
//   im Klassenraum, Berge und Stationen als Runden gegen die eigene Zeit, Start-Ritual raten in der Gruppe),
//   Ablenker-Wand mit „beides“ (außen löst innen aus), Brücken-Fragen nach den Experimenten (Taschenlampe beim Lernen,
//   Hin und her im Alltag), eigener Wenn-dann-Plan zum Schreiben, Bewegungs-Würfel als Bastelnetz.
// Vier Kapitel à Doppelstunde: 1 Was lenkt mich ab? · 2 Eins nach dem anderen · 3 Dranbleiben · 4 Mein Lernplatz
//   node tools/kompass/fokus.mjs [<zielordner>]        (Standard: offline/kompass; Sprachen siehe ausgeben() in basis.mjs)
// Die Online-Kapitel KP12-1 … KP12-4 (insel/src/lycee/kurs/kp12.js) vertiefen allein, mit anderen Beispielen.
// Gleiche Merkwörter wie online: Taschenlampe, außen oder innen, Gedanken-Zettel, Mini-Schritt, eins nach dem anderen,
// Timer und Pause, „zurück“, Wenn-dann-Plan, Belohnung, Start-Ritual, probieren – markieren – fragen.
// Viele Jugendliche mit Aufmerksamkeitsproblemen: kurze Phasen, Bewegung, Tricks zum Ausprobieren, keine Diagnose-Wörter im Heft.
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, zeichnen, rahmen, HEFT_CSS, ausgeben, karte, leerkarte,
  mat, MPILL_CSS, MATERIAL_CSS, mseite, mraster, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox, mcode } from './basis.mjs';
import { ZWICK_MATERIAL, ZWICK_CSS, zwickSeite, zwickBlaetter, zwickLehrer } from './zwickmuehlen.mjs';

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
const { seite, opener, deckel, zuruecksetzen, seitenNr } = rahmen({ nr: '12', thema: 'Fokus', KAP, peep, fussText: 'Ablenkung ist normal. Du kannst viel dagegen tun.' });

// Seitenzahlen im Heft: merk('x') auf einer Seite, S('x') liefert sie (zwei Durchläufe)
let MARKEN = {}, NEU = {};
const merk = (k) => { NEU[k] = seitenNr() + 1; return ''; };
const S = (k) => MARKEN[k] ?? '?';

// Material: Reihenfolge = Reihenfolge im Kurs
const MATERIAL = [
  ['ablenker', 'Ablenker-Karten und Gast-Karte', '1.2', 'wand', 1, 'ein Satz pro Gruppe · ausschneiden'],
  ['schilder', 'Schilder außen und innen', '1.2', 'wand', 1, 'an zwei Wände hängen'],
  ['zettel', 'Gedanken-Zettel', '1.4', 'klang', 1, 'mehrere pro Person · ausschneiden'],
  ['berge', 'Berg-Sets 1–3', '2.2', 'berg', 2, 'ein Satz pro Gruppe · ausschneiden und mischen'],
  ['wenn', 'Wenn-Karten', '3.2', 'wenndann', 3, 'ein Satz pro Gruppe · ausschneiden'],
  ['dann', 'Dann-Karten', '3.2', 'wenndann', 3, 'ein Satz pro Gruppe · ausschneiden'],
  ['mauern', 'Fokus-Blatt: Zahlenmauern', '3.1', 'gong', 3, 'eins pro Person'],
  ['wuerfel', 'Bewegungs-Würfel zum Basteln', '3.3', 'runde', 3, 'einer pro Gruppe · auf festes Papier'],
  ['stationen', 'Schilder für die vier Lernplätze', '4.2', 'plaetze', 4, 'je ein Schild an einen Platz'],
  ['woerter', 'Wort-Karten für die Lernplätze', '4.2', 'plaetze', 4, 'ein Satz · ausschneiden · verdeckt an die Plätze'],
  ['ampel', 'Hilfe-Ampel zum Falten', '4.4', 'ampel', 4, 'eine pro Person · ausschneiden, falten, kleben'],
  ['klemm', 'Klemm-Karten', '4.4', 'ampel', 4, 'ein Satz pro Paar · ausschneiden'],
  ZWICK_MATERIAL,
];
const M = Object.fromEntries(MATERIAL.map(([k], i) => [k, 'M' + (i + 1)]));
const MI = Object.fromEntries(MATERIAL.map((x, i) => [x[0], { code: 'M' + (i + 1), titel: x[1], ueb: x[2], marke: x[3], kap: x[4], info: x[5] }]));
const minfo = (k) => `Übung ${MI[k].ueb} · Heft S. ${S(MI[k].marke)} · ${MI[k].info}`;

// ---------------------------------------------------------------- Zufall mit festem Startwert (jede Ausgabe gleich)
function zufall(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function mischen(l, seed) { const r = zufall(seed), a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------------------------------------------------------------- Inhalte
// Kapitel 1
// Ablenker-Karten (andere Beispiele als online): [Zeichen, Text, außen/innen/beides]; „beides“: Ein Reiz von außen löst etwas innen aus
const ABLENKER = [
  ['🐝', 'Eine Biene fliegt gegen das Fenster.', 'außen'], ['🎶', 'Ein Lied geht dir nicht aus dem Kopf.', 'innen'], ['🚪', 'Die Tür knallt zu.', 'außen'],
  ['🥱', 'Du hast heute schlecht geschlafen.', 'innen'], ['🖊️', 'Jemand klickt immer wieder mit dem Kuli.', 'außen'], ['⚽', 'Du freust dich auf das Training heute.', 'innen'],
  ['😬', 'Du bist aufgeregt wegen des Tests morgen.', 'innen'], ['☀️', 'Die Sonne blendet dich.', 'außen'],
  ['📱', 'Dein Handy vibriert. Jetzt denkst du die ganze Zeit an die Nachricht.', 'beides'], ['😄', 'Hinter dir lacht jemand. Du fragst dich, ob über dich.', 'beides'], ['🍕', 'Es riecht nach Pizza. Jetzt hast du Hunger.', 'beides'],
];
const MEINE_ABLENKER = [['🗣️', 'Gespräche um mich'], ['📱', 'Handy und Plings'], ['🔊', 'Geräusche, Klicken'], ['👀', 'Dinge, die ich sehe'], ['🚪', 'Leute, die reinkommen'], ['🌡️', 'zu warm, zu kalt'], ['💭', 'Gedanken an später'], ['😟', 'Sorgen'], ['🥱', 'Müdigkeit'], ['🍫', 'Hunger oder Durst'], ['🎶', 'ein Lied im Kopf'], ['😴', 'Langeweile']];
const KLANG_WEG = [['🔔', 'Ton'], ['✋', 'Hände'], ['🦶', 'Füße'], ['🌬️', 'Atem']];
const PLAN1 = [['📵', 'Handy beim Lernen in ein anderes Zimmer'], ['🗒️', 'Gedanken-Zettel neben das Heft legen'], ['🙋', 'um einen ruhigeren Platz bitten'], ['🍎', 'vorher etwas essen und trinken'], ['🔦', 'mich fragen: außen oder innen?'], ['🤫', 'freundlich um Ruhe bitten']];
const KLANG = [
  'Setz dich bequem hin. Leg die Hände auf den Tisch. Schließ die Augen, oder schau auf einen Punkt. …',
  'Gleich mache ich einen Ton. Hör ihm nach, so lange du kannst. Wenn du ihn nicht mehr hörst, heb leise die Hand. … (Ton) …',
  'Jetzt lenk deine Taschenlampe auf deine Hände. Wie fühlen sie sich an? Warm, kalt, schwer? …',
  'Jetzt auf deine Füße. Spür den Boden unter den Füßen. …',
  'Jetzt auf deinen Atem. Ein … und aus. … Ein … und aus. …',
  'Kommt ein Gedanke, ist das normal. Sag innerlich „Gedanke“ und leuchte zurück zum Atem. …',
  'Noch ein letzter Ton. (Ton) … Öffne langsam die Augen. Willkommen zurück.',
];

// Kapitel 2
const WORT = 'FOKUSTRAINING'.split('');
const BERG_TYPEN = [['⛰️', 'Berg', 'Zu groß. Man weiß nicht, wie man anfangen soll.'], ['👣', 'Schritt', 'Klein und klar. In ein paar Minuten machbar.'], ['🙈', 'Versteck', 'Sieht nach Arbeit aus. Bringt die Aufgabe aber nicht weiter.']];
// Berge: Schritte in richtiger Reihenfolge, dann Berg-Karte, dann zwei Verstecke. Buchstaben werden gemischt verteilt.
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
BERGE.forEach((b) => {
  const alle = [...b.schritte.map((t, i) => ({ t, art: 'Schritt', n: i + 1 })), { t: b.berg, art: 'Berg' }, ...b.versteck.map((t) => ({ t, art: 'Versteck' }))];
  b.karten = mischen(alle, b.seed).map((k, i) => ({ ...k, b: BUCHST[i] }));
  b.treppe = b.karten.filter((k) => k.art === 'Schritt').sort((x, y) => x.n - y.n).map((k) => k.b).join('–');
  b.bergB = b.karten.find((k) => k.art === 'Berg').b;
  b.verstB = b.karten.filter((k) => k.art === 'Versteck').map((k) => k.b).join(', ');
});
const HINUNDHER = [['💬', 'lernen und chatten'], ['📺', 'Hausaufgaben vor dem Fernseher'], ['🎧', 'lesen und Lieder mit Text hören'], ['📱', 'zuhören und aufs Handy schauen']];
const MEIN_BERG = [['📚', 'Hausaufgaben'], ['📝', 'für einen Test lernen'], ['🧺', 'Zimmer aufräumen'], ['🖼️', 'Plakat oder Referat'], ['✉️', 'eine schwierige Nachricht'], ['🎸', 'etwas Neues üben']];
const MINI = [['📖', 'Heft aufschlagen'], ['✏️', 'nur die Überschrift schreiben'], ['⏱️', 'Timer auf 5 Minuten'], ['🔍', 'die erste Aufgabe lesen'], ['🧦', 'eine Sorte Dinge einsammeln'], ['💬', 'nur den ersten Satz schreiben']];

// Kapitel 3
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
const HAND_ATMUNG = 'Spreiz eine Hand. Fahr mit einem Finger der anderen Hand langsam am Daumen hoch und atme ein. Am Daumen runter: ausatmen. So weiter, Finger für Finger. Fünf ruhige Atemzüge.';
const DREISCHRITT = [['🔧', 'Probieren', 'Lies die Aufgabe noch einmal. Probier ein paar Minuten.'], ['🖍️', 'Markieren', 'Markier die Aufgabe. Mach mit der nächsten weiter.'], ['🙋', 'Fragen', 'Frag jemanden: in der Schule, in der Familie, Freunde.']];
const FRAGESATZ = [['📍', 'Wo?', '„Ich bin bei Aufgabe 4.“'], ['🔧', 'Was probiert?', '„Ich habe schon … versucht.“'], ['❓', 'Was genau?', '„Ich verstehe nicht, was … heißt.“']];
// Klemm-Karten: Situationen, in denen man beim Lernen hängen bleibt (erfunden); [Zeichen, Text, Hinweis für die Lehrperson]
const KLEMM = [
  ['📖', 'In der Aufgabe steht ein Wort, das du nicht kennst.', 'probieren: Satz noch einmal lesen, dann fragen'],
  ['🌀', 'Du weißt nicht, womit du anfangen sollst.', 'probieren: Mini-Schritt suchen'],
  ['🔁', 'Du hast die Aufgabe dreimal gelesen und verstehst sie nicht.', 'markieren und später fragen'],
  ['🧮', 'Dein Ergebnis kann nicht stimmen. Du findest den Fehler nicht.', 'markieren, weiter, später fragen'],
  ['👂', 'Die Lehrerin hat etwas erklärt. Du hast es nicht mitbekommen.', 'fragen, sofort'],
  ['⏳', 'Du sitzt seit 20 Minuten an einer Aufgabe.', 'markieren und weiter'],
  ['🏠', 'Zu Hause hast du keinen ruhigen Platz zum Lernen.', 'fragen: Lernraum, Bibliothek, Hausaufgabenhilfe'],
  ['📚', 'Du hast so viele Aufgaben, dass du nicht weißt, wo anfangen.', 'probieren: klein schneiden, Checkliste'],
  ['😔', 'Seit Wochen klappt das Konzentrieren fast nie, egal was du probierst.', 'fragen: Familie, Klassenlehrer/in, SePAS'],
];
const AMPEL = [['#0e8a73', '🟢', 'Ich komme klar.'], ['#e0a400', '🟡', 'Ich probiere noch. Gleich brauche ich vielleicht Hilfe.'], ['#d4446c', '🔴', 'Ich komme nicht weiter. Bitte hilf mir.']];
const WERKZEUGE = [
  ['🔦', 'Taschenlampe', 'merken, wohin sie leuchtet'], ['🔔', 'Außen oder innen?', 'Ablenker erkennen'], ['🗒️', 'Gedanken-Zettel', 'aufschreiben, zurück'],
  ['1️⃣', 'Eins nach dem anderen', 'nicht hin und her'], ['👣', 'Mini-Schritt', 'ganz klein anfangen'], ['☑️', 'Checkliste', 'klein schneiden, abhaken'],
  ['⏱️', 'Timer', '15 Minuten, dann Pause'], ['🧲', '„Zurück“', 'merken, zurück, weiter'], ['🧭', 'Wenn-dann-Plan', 'vorher wissen, was ich tue'],
  ['🎁', 'Belohnung', 'erst das Stück, dann die Belohnung'], ['🚦', 'Start-Ritual', 'immer gleich anfangen'], ['🙋', 'Hilfe-Ampel', 'probieren, markieren, fragen'],
];

const FOK6_CSS = `
.wnetz { flex: 1; display: grid; place-items: center; }
.wnetz-raster { position: relative; width: 181mm; height: 129mm; }
.wfl { position: absolute; width: 43mm; height: 43mm; border: 0.5mm solid #1f2b4d; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.5mm; text-align: center; padding: 3mm; }
.wfl .zahl { position: absolute; top: 2mm; left: 2.5mm; font: 700 10pt 'Bricolage'; color: #1f2b4d; }
.wfl .e { font-family: 'Noto Color Emoji'; font-size: 26pt; line-height: 1; }
.wfl b { font: 700 11.5pt/1.2 'Bricolage'; color: #1b2233; }
.lasche { position: absolute; background: #eef1f6; border: 0.3mm dashed #8f9a94; }
.mhinweis { text-align: center; font-size: 9.5pt; color: #5b6474; flex: none; }
.schild2 { flex: 1; display: flex; flex-direction: column; }
.schild2 > div { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4mm; text-align: center; border-bottom: 0.4mm dashed #8f9a94; padding: 8mm 16mm; }
.schild2 > div:last-child { border-bottom: 0; }
.zeiten3 { display: flex; gap: 5mm; align-items: center; flex-wrap: wrap; flex: none; }
.zeiten3 b { color: var(--k); font-family: 'Bricolage'; }
.zeiten3 { gap: 9mm !important; } .zeiten3 .zahlkasten { gap: 1.5mm; }
.eigenplan { border: 0.6mm solid var(--k); border-radius: 4mm; padding: 2.5mm 4mm; display: grid; gap: 1.2mm; flex: none; }
.eigenplan .satz { font-size: 11pt; }
.eigenplan .satz b { color: #b23157; } .eigenplan .satz b.d { color: #0b6b59; }
`;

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
  zuruecksetzen(); NEU = {};
  const s = [];
  s.push(deckel('Ablenker erkennen, Aufgaben klein schneiden, dranbleiben, gut lernen', [['ak:u-sami', 80], ['d:k3-plan', 78], ['ak:u-lio', 60], ['d:k4-lernen', 76], ['i:k3-jonglieren', 80], ['g:k4-balance', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, merk('k1') + 'Jeder Mensch wird abgelenkt, jeden Tag. Das ist normal. Deine Aufmerksamkeit ist wie eine Taschenlampe: Worauf sie leuchtet, das siehst du hell. In diesem Kapitel testet ihr, was die Taschenlampe übersieht. Ihr sortiert Ablenker von außen und von innen und werdet Ablenker-Detektive.', [
    ['1.1', 'Das Ball-Experiment', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['1.2', 'Die Ablenker-Wand', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['1.3', 'Ablenker-Detektive', meta(['uhr', '30 Min'], ['paar', 'zu zweit'])],
    ['1.4', 'Der Klang-Fokus', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Was zieht meine Taschenlampe weg?', 'g:k1-kopf'));

  // 1.1 Fassung 6: als Video (kleine Gruppe) oder live (ab etwa 8 Personen); Brücken-Frage zum Lernen
  s.push(seite(1, `${merk('ball')}
    ${ueb('1.1', 'Das Ball-Experiment', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Deine Aufmerksamkeit ist wie eine Taschenlampe. Worauf sie leuchtet, das siehst du hell. Alles andere bleibt im Schatten. Stimmt das? Testet es.</p>
    <div class="bild">${lampeSvg()}</div>
    ${vorhersage('Du zählst ganz genau. Siehst du dann noch alles?', ['ja, alles', 'fast alles', 'nein, manches nicht'])}
    ${aktion('ball', 'So geht das Experiment', ['Ihr schaut ein kurzes Video: Zwei Teams werfen sich Bälle zu. Seid ihr viele, spielt ihr es live.', 'Zählt nur die Pässe des Teams in <b>Weiß</b>. Leise, im Kopf.', 'Am Ende trägst du deine Zahl ein.', 'Dreh das Heft erst danach um. Unten steht, was noch passiert ist.'])}
    <div class="ankreuzen">${feld('Pässe des weißen Teams:', '', 16)}</div>
    ${ankreuzen('Ist dir sonst noch etwas aufgefallen?', ['ja', 'nein'])}
    ${teil('?', 'Und beim Lernen? Wenn deine Taschenlampe auf dem Handy ist, was bleibt dann im Schatten?')}
    <div class="satz"><span>Im Schatten bleibt:</span><span class="l"></span></div>
    <div style="flex:1"></div>
    <div class="dreh">${ic('raum')} Erst nach dem Experiment: Heft umdrehen und hier lesen.</div>
    <div class="kopfueber">
      <p><b>Mitten durch das Bild ist ein Gorilla gelaufen und hat sich auf die Brust getrommelt. Live war es ein Gast, der gewinkt hat.</b></p>
      ${ankreuzen('Hast du ihn gesehen?', ['ja', 'nein'])}
      <div class="ankreuzen">${feld('So viele haben ihn gesehen:', '', 12)}${feld('von', '', 12)}</div>
      ${wissen('Forscher haben das mit diesem Video getestet (Simons und Chabris, 1999). Etwa die Hälfte sah den Gorilla nicht. So stark ist die Taschenlampe. Das ist auch gut: Wenn sie auf deine Aufgabe leuchtet, bleibt der Rest im Schatten.')}
    </div>
  `));

  // 1.2 Fassung 6: dritte Position „beides“ (außen löst innen aus), alle legen mehrere Karten
  s.push(seite(1, `${merk('wand')}
    ${ueb('1.2', 'Die Ablenker-Wand', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Manche Ablenker kommen von außen. Andere kommen von innen, aus dir selbst. Und manchmal hängt beides zusammen. ${mat(M.ablenker, M.schilder)}</p>
    <div class="ai">
      <div style="background:#eceafc"><span class="e">🔔</span><b style="color:#3d33a8">von außen</b><span class="t">Was du hörst, siehst oder riechst: Geräusche, Menschen, Dinge, das Handy.</span></div>
      <div style="background:#fdf0d8"><span class="e">💭</span><b style="color:#a35f00">von innen</b><span class="t">Was in dir passiert: Gedanken, Sorgen, Freude, Hunger, Müdigkeit.</span></div>
    </div>
    ${aktion('raum', 'So geht es', ['An einer Wand hängt das Schild „außen“, an der anderen „innen“. Die Mitte heißt „beides“.', 'Jede Person zieht drei Ablenker-Karten.', 'Lies eine Karte laut vor und leg sie an die passende Wand oder in die Mitte.', 'Die anderen zeigen Daumen hoch oder runter. Seid ihr euch nicht einig? Erklärt euch.'])}
    ${teil('!', 'Was lenkt dich beim Lernen am meisten ab? Kreuz deine drei stärksten Ablenker an.')}
    ${tickliste(MEINE_ABLENKER, 3)}
    <div class="ankreuzen">${feld('Von meinen drei sind von außen:', '', 12)}${feld('von innen:', '', 12)}</div>
    ${wissen('Ablenker von außen kannst du oft wegräumen: Handy weg, Platz wechseln, um Ruhe bitten. Ablenker von innen kannst du nicht wegräumen. Aber du kannst sie merken, kurz aufschreiben und dann zurückkommen. Oft hängt beides zusammen: Das Handy vibriert, und dann denkst du an die Nachricht.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('n:k1-pling', 42), 'Wo war ich gerade? Ah, beim Lesen.', 20)}</div>
  `));

  s.push(seite(1, `${merk('detektiv')}
    ${ueb('1.3', 'Ablenker-Detektive', meta(['uhr', '30 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Die Zahlen 1 bis 25 sind durcheinander. Tipp sie der Reihe nach mit dem Finger an: 1, 2, 3 … Dein Partner ist Detektiv. Er merkt, wann deine Taschenlampe wegspringt.</p>
    ${vorhersage('Wie oft springt deine Taschenlampe weg?', ['0 bis 1 Mal', '2 bis 4 Mal', '5 Mal oder öfter'])}
    ${aktion('paar', 'So geht es', ['A tippt die Zahlen von 1 bis 25 an, so schnell es geht.', 'B misst die Zeit. B macht einen Strich, wenn A wegschaut, stoppt oder redet. Zu dritt misst C die Zeit.', 'Danach sagt A: Was hat mich weggezogen? Etwas von außen oder von innen?', 'Dann tauscht ihr. B nimmt die zweite Tabelle.'])}
    <div class="schulte"><div><b>Tabelle für A</b>${schulte(101)}</div><div><b>Tabelle für B</b>${schulte(202)}</div></div>
    <div class="mass">
      <span></span><span class="k">ich</span><span class="k">mein Partner</span>
      <span><span class="e">⏱️</span> <b>Zeit</b></span>${zelle('Sek.')}${zelle('Sek.')}
      <span><span class="e">🔦</span> <b>Weggesprungen</b></span>${zelle('Mal')}${zelle('Mal')}
      <span><span class="e">❓</span> <b>Woher?</b></span><span class="wahl"><span><i></i>außen</span><span><i></i>innen</span></span><span class="wahl"><span><i></i>außen</span><span><i></i>innen</span></span>
    </div>
    ${wissen('<b>Merken</b> ist der erste Schritt. Wer merkt, dass die Taschenlampe wegspringt, kann sie zurückholen. Das kann man üben, wie einen Sport. Und: Wegspringen ist kein Fehler. Es passiert allen.')}
  `));

  s.push(seite(1, `${merk('klang')}
    ${ueb('1.4', 'Der Klang-Fokus', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Jetzt lenkst du deine Taschenlampe selbst. Du brauchst nur deine Ohren und ein bisschen Ruhe.</p>
    <div class="zwei" style="grid-template-columns:1fr 42mm;align-items:center">
      ${aktion('ohr', 'So geht es', ['Setz dich bequem hin. Leg die Hände auf den Tisch. Schließ die Augen oder schau auf einen Punkt.', 'Deine Lehrerin oder dein Lehrer macht einen Ton, zum Beispiel mit einer Klangschale. Hör dem Ton nach.', 'Wenn du den Ton nicht mehr hörst, heb leise die Hand.', 'Jetzt lenk die Taschenlampe weiter: auf die Hände, auf die Füße, auf den Atem.', 'Kommt ein Gedanke, sag innerlich „Gedanke“. Dann leuchte zurück.'])}
      ${peep('ak:k1-ruhe', 46)}
    </div>
    ${kreisEin(KLANG_WEG.map(([e, t], i) => [e, (i + 1) + ' ' + t]))}
    ${ankreuzen('Am leichtesten war:', KLANG_WEG.map(([, t]) => t))}
    ${ankreuzen('Nach der Übung fühle ich mich:', ['ruhiger', 'gleich', 'unruhiger'])}
    ${teil('!', 'Mein Ablenker-Plan. Kreuz zwei Dinge an, die du diese Woche probierst.')}
    ${tickliste(PLAN1, 2)}
    ${regel(`Dein Gedanken-Zettel: Fällt dir beim Lernen etwas ein, schreib es kurz auf. Dann ist es sicher, und dein Kopf ist frei. ${mat(M.zettel)}`)}
    <div style="flex:1"></div>
    ${check(['Ich weiß, warum Aufmerksamkeit wie eine Taschenlampe ist.', 'Ich unterscheide Ablenker von außen und von innen.', 'Ich merke, wenn meine Taschenlampe wegspringt.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, merk('k2') + 'Wer alles gleichzeitig macht, schafft oft nichts richtig. Und eine große Aufgabe sieht aus wie ein Berg. In diesem Kapitel messt ihr, was Hin-und-her-Springen kostet. Ihr schneidet große Aufgaben in kleine Schritte. Und ihr testet, wie stark der erste Mini-Schritt ist.', [
    ['2.1', 'Das Wechsel-Experiment', meta(['uhr', '15 Min'], ['paar', 'zu zweit'])],
    ['2.2', 'Berg, Schritt oder Versteck?', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['2.3', 'Der Zwei-Minuten-Start', meta(['uhr', '25 Min'], ['allein', 'allein'])],
    ['2.4', 'Der Löffel-Gang', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
  ], 'Wie wird aus einem Berg ein Weg?', 'd:k3-kopf'));

  const kaesten = (n, z = false) => Array.from({ length: n }, () => `<i class="${z ? 'z' : ''}"></i>`).join('');
  s.push(seite(2, `${merk('wechsel')}
    ${ueb('2.1', 'Das Wechsel-Experiment', meta(['uhr', '15 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Kann man zwei Dinge gleichzeitig gut machen? Du schreibst das Wort <b>FOKUSTRAINING</b> und die Zahlen <b>1 bis 13</b>. Einmal nacheinander, einmal im Wechsel.</p>
    ${vorhersage('Wann bist du schneller?', ['nacheinander', 'im Wechsel', 'gleich schnell'])}
    ${aktion('paar', 'So geht es', ['B misst die Zeit. A schreibt in Runde 1: erst das ganze Wort, dann die Zahlen 1 bis 13.', 'Runde 2: Jetzt im Wechsel: F, 1, O, 2, K, 3 … bis G, 13. B misst wieder.', 'Zählt danach die Fehler. Dann tauscht ihr.'])}
    <div class="runde-kopf"><b>Runde 1 · nacheinander</b><span class="rechts">${feld('Zeit:', 'Sek.', 15)}${feld('Fehler:', '', 10)}</span></div>
    <div class="reihe13"><span class="lab">erst das Wort</span>${kaesten(13)}</div>
    <div class="reihe13"><span class="lab">dann die Zahlen</span>${kaesten(13, true)}</div>
    <div class="runde-kopf"><b>Runde 2 · im Wechsel</b><span class="rechts">${feld('Zeit:', 'Sek.', 15)}${feld('Fehler:', '', 10)}</span></div>
    <div class="reihe13"><span class="lab">F 1 O 2 …</span>${Array.from({ length: 13 }, (_, i) => `<i class="${i % 2 ? 'z' : ''}">${i === 0 ? 'F' : i === 1 ? '1' : ''}</i>`).join('')}</div>
    <div class="reihe13"><span class="lab">weiter</span>${Array.from({ length: 13 }, (_, i) => `<i class="${i % 2 ? '' : 'z'}"></i>`).join('')}</div>
    ${ankreuzen('War deine Vorhersage richtig?', ['ja', 'nein'])}
    ${wissen('Bei schwierigen Dingen kann der Kopf nicht zwei Sachen gleichzeitig. Er springt hin und her. Jeder Sprung kostet Zeit und oft einen Fehler. Darum: <b>eins nach dem anderen</b>.')}
    ${teil('?', 'Und im Alltag? Wo springst du hin und her? Kreuz an.')}
    ${tickliste(HINUNDHER, 2)}
  `));

  // 2.2 Fassung 6: eine Gruppe legt alle drei Berge nacheinander und spielt gegen die eigene Zeit
  s.push(seite(2, `${merk('berg')}
    ${ueb('2.2', 'Berg, Schritt oder Versteck?', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Eine große Aufgabe ist wie ein Berg. Die Lösung: in kleine Schritte schneiden. Aber Achtung: Nicht jede Karte ist ein echter Schritt. ${mat(M.berge)}</p>
    <div class="typen3">${BERG_TYPEN.map(([e, t, b]) => `<div><span class="kopf3"><span class="e">${e}</span><b>${t}</b></span><span class="t">${b}</span></div>`).join('')}</div>
    ${aktion('karten', 'So geht es', ['Nehmt Berg 1 und seine acht Karten mit den Buchstaben A bis H. Eine Person stoppt die Zeit.', 'Legt jede Karte auf einen Stapel: Berg, Schritt oder Versteck.', 'Legt die Schritte als Treppe auf den Boden. Geht sie zusammen hoch und lest jede Karte laut.', 'Dann Berg 2 und Berg 3. Werdet ihr schneller?'])}
    ${teil('!', 'Die Treppe für Berg 1. Trag die Buchstaben ein.')}
    <div class="treppe5">${[14, 22, 30, 38, 46].map((h, i) => `<div class="st" style="height:${h}mm"><span>Schritt ${i + 1}</span><i></i></div>`).join('')}
      <div class="rest"><span><span class="e">⛰️</span> Berg: <i></i></span><span><span class="e">🙈</span> Versteck: <i></i><i></i></span></div></div>
    <div class="zeiten3"><b>Unsere Zeit:</b>${[1, 2, 3].map((n) => feld(`${BERGE[n - 1].e} Berg ${n}:`, 'Sek.', 14)).join('')}</div>
    <div class="merk"><span>klein schneiden</span><span>aufschreiben</span><span>abhaken</span></div>
    ${wissen('Ein guter Schritt ist so klein, dass du sofort anfangen kannst. Schreib die Schritte als Checkliste auf. Hak ab, was fertig ist. Jeder Haken zeigt: Ich komme voran. Ein Versteck fühlt sich nach Arbeit an. Aber der Berg bleibt gleich groß.')}
  `));

  s.push(seite(2, `${merk('start')}
    ${ueb('2.3', 'Der Zwei-Minuten-Start', meta(['uhr', '25 Min'], ['allein', 'allein']))}
    <p class="lead">Am schwersten ist oft der Anfang. Was passiert, wenn du nur zwei Minuten anfängst? Die Maus sucht den Weg zum Käse.</p>
    ${vorhersage('Nach zwei Minuten dürft ihr aufhören. Wie viele machen freiwillig weiter?', ['fast niemand', 'etwa die Hälfte', 'fast alle'])}
    ${aktion('uhr', 'So geht es', ['Der Timer läuft zwei Minuten. Fang an: Zeichne den Weg der Maus.', 'Nach zwei Minuten kommt: „Stopp! Ihr dürft aufhören.“', 'Wer will, macht weiter. Wer aufhört, legt den Stift hin. Beides ist okay.', 'Nach einer Minute zählt ihr: Wie viele haben weitergemacht?'])}
    <div class="labyrinth">${labyrinthSvg()}</div>
    <div class="ankreuzen">${feld('Weitergemacht haben:', '', 12)}${feld('von', '', 12)}${ankreuzen('Und du?', ['weiter', 'aufgehört'])}</div>
    ${wissen('Schon 1928 hat die Forscherin Maria Ovsiankina beobachtet: Wer eine Aufgabe angefangen hat, will sie oft auch fertig machen. Darum hilft oft schon ein erster <b>Mini-Schritt</b>. Mach ihn so klein, dass er ganz leicht ist.')}
    ${teil('!', 'Mein Berg und mein Mini-Schritt. Kreis in jeder Reihe eins ein.')}
    <div class="ideen"><span class="lab">⛰️ Mein Berg</span>${MEIN_BERG.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div class="ideen"><span class="lab">👣 Mein Mini-Schritt</span>${MINI.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Der Löffel-Gang', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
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
  s.push(opener(3, merk('k3') + 'Anfangen ist das eine, dranbleiben das andere. Gedanken wandern weg, das passiert allen. In diesem Kapitel messt ihr mit einem Gong, wie oft ihr bei der Sache seid. Ihr spielt Wenn-dann-Memory, arbeitet mit Timer und Bewegungs-Würfel und trainiert euren Fokus-Muskel.', [
    ['3.1', 'Das Gong-Experiment', meta(['uhr', '25 Min'], ['allein', 'allein'])],
    ['3.2', 'Wenn-dann-Memory', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['3.3', 'Die Fokus-Runde', meta(['uhr', '30 Min'], ['allein', 'allein'])],
    ['3.4', 'Der Flamingo', meta(['uhr', '10 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
  ], 'Wie bleibe ich dran, wenn mein Kopf wandern will?', 'g:k4-kopf'));

  s.push(seite(3, `${merk('gong')}
    ${ueb('3.1', 'Das Gong-Experiment', meta(['uhr', '25 Min'], ['allein', 'allein']))}
    <p class="lead">Wo ist deine Taschenlampe, während du arbeitest? Du arbeitest still an einer Aufgabe. Immer wenn der Gong klingt, kreist du sofort ein: Wo war ich gerade? ${mat(M.mauern)}</p>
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

  // 3.2 Fassung 6: Wenn-dann-Memory (klappt zu dritt) statt Partnersuche im Klassenraum; eigener Plan zum Schreiben
  s.push(seite(3, `${merk('wenndann')}
    ${ueb('3.2', 'Wenn-dann-Memory', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Ein Wenn-dann-Plan sagt vorher, was du bei einer Ablenkung tust. Dann musst du nicht lange überlegen. ${mat(M.wenn, M.dann)}</p>
    <div class="box voll" style="text-align:center;font:700 12.5pt Bricolage"><span><span style="color:#b23157">Wenn</span> mir beim Lernen etwas einfällt, <span style="color:#0b6b59">dann</span> schreibe ich es auf meinen Gedanken-Zettel.</span></div>
    ${aktion('karten', 'So geht das Memory', ['Mischt die roten Wenn-Karten und die grünen Dann-Karten. Legt alle verdeckt auf den Tisch.', 'Wer dran ist, dreht eine rote und eine grüne Karte um und liest sie als Plan vor.', 'Passt das Dann? Die anderen entscheiden. Wer es gut begründen kann, darf das Paar behalten. Manche Dann passen zu mehr als einem Wenn.', 'Seid ihr zu dritt? Eure Lehrerin oder euer Lehrer spielt mit.'])}
    ${teil('!', 'Verbinde jedes Wenn mit dem Dann, das am besten passt.')}
    <div class="verbinden eng">
      <div class="vb-spalte stopp"><span class="vb-kopf" style="color:#b23157">Wenn …</span>${VB_HEFT.map((i) => `<span class="vb">${esc(WENN_DANN[i][1])}<i></i></span>`).join('')}</div>
      <div></div>
      <div class="vb-spalte weiter"><span class="vb-kopf" style="color:#0b6b59">… dann</span>${VB_DANN.map((i) => `<span class="vb"><i></i>${esc(WENN_DANN[i][2])}</span>`).join('')}</div>
    </div>
    <div class="eigenplan"><b style="color:var(--k);font-family:Bricolage">${ic('stift')} Mein eigener Plan</b>
      <div class="satz"><b>Wenn</b><span class="l"></span></div><div class="satz"><b class="d">dann</b><span class="l"></span></div></div>
    ${wissen('Wenn-dann-Pläne helfen vielen Menschen, ihre Ziele zu erreichen (Gollwitzer, 1999). Ein guter Plan ist genau: Wann? Was tue ich dann? „Ich passe besser auf“ ist kein Plan.')}
  `));

  s.push(seite(3, `${merk('runde')}
    ${ueb('3.3', 'Die Fokus-Runde', meta(['uhr', '30 Min'], ['allein', 'allein']))}
    <p class="lead">Jetzt geht es um eine echte Aufgabe: 15 Minuten arbeiten mit Timer, dann 5 Minuten Bewegungspause. ${mat(M.wuerfel)}</p>
    <div class="uhr-zeile">${uhrSvg()}
      ${aktion('uhr', 'So geht die Fokus-Runde', ['Leg alles bereit. Leg den Gedanken-Zettel neben das Heft.', 'Timer auf 15 Minuten. Nur diese eine Aufgabe.', 'Wandern die Gedanken: „zurück“. Fällt dir etwas ein: Gedanken-Zettel.', 'Timer klingelt: Haken setzen. Dann würfelt ihr eine Bewegungspause.'])}</div>
    ${teil('1', 'Vorher: Meine Aufgabe heute')}
    ${ankreuzen('', ['Hausaufgabe', 'Lernwörter', 'Zahlenmauern', 'Lesen', 'etwas anderes'])}
    ${teil('2', 'Vorher: Meine Belohnung nach der Runde. Erst das Stück, dann die Belohnung.')}
    ${tickliste(BELOHNUNG, 3)}
    ${teil('3', 'Nach 15 Minuten: der Bewegungs-Würfel')}
    <div class="wuerfel6">${WUERFEL.map(([e, t], i) => `<div><span class="z">${i + 1}</span><span class="e">${e}</span><span>${esc(t)}</span></div>`).join('')}</div>
    <div class="ankreuzen umbruch">${ankreuzen('Runde geschafft:', ['Haken ☑️'])}${ankreuzen('Drangeblieben bin ich:', ['gut', 'mal so, mal so', 'schwer'])}</div>
    ${wissen('Kurze Bewegungspausen helfen dem Kopf. In einem Versuch waren Kinder nach Bewegungspausen im Unterricht mehr bei der Sache (Mahar und andere, 2006). Wichtig: Die Pause hat ein Ende. Diese Methode heißt auch Tomaten-Methode. Der Erfinder hatte eine Küchenuhr in Form einer Tomate.')}
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Der Flamingo', meta(['uhr', '10 Min'], ['paar', 'zu zweit'], ['raum', 'Raum']))}
    <p class="lead">Dranbleiben ist wie Gleichgewicht halten. Man wackelt immer ein bisschen. Der Trick ist, zurückzukommen. Probiert es auf einem Bein.</p>
    ${vorhersage('Wann stehst du länger auf einem Bein?', ['Blick wandert herum', 'Blick auf einen Punkt', 'gleich lang'])}
    ${aktion('herz', 'So geht es', ['Stell dich neben den Tisch. Heb einen Fuß und leg ihn an dein anderes Bein, wie ein Flamingo.', 'Runde 1: Schau dabei im Raum herum. Dein Partner zählt die Sekunden, höchstens 60.', 'Runde 2: Such dir einen festen Punkt an der Wand. Schau nur dorthin. Atme ruhig.', 'Wenn du wackelst: nicht schimpfen. Blick zurück auf den Punkt.'])}
    <div class="mass">
      <span></span><span class="k">Runde 1 · Blick wandert</span><span class="k">Runde 2 · fester Punkt</span>
      <span><span class="e">🦩</span> <b>gestanden</b></span>${zelle('Sek.')}${zelle('Sek.')}
    </div>
    ${wissen('Ein fester Punkt für die Augen hilft beim Gleichgewicht. Beim Lernen hilft ein klares Ziel. Wackeln ist normal, zurückkommen ist der Trick.')}
    <div class="satz"><span><b>Und du?</b> Mein „fester Punkt“ beim Lernen:</span><span class="l"></span></div>
    ${teil('!', 'Mein Dranbleib-Plan. Kreuz zwei Dinge an.')}
    ${tickliste(PLAN3, 2)}
    <div style="flex:1"></div>
    ${check(['Ich kann mit Timer und Pause arbeiten.', 'Ich kann mich mit „zurück“ zurückholen.', 'Ich habe einen Wenn-dann-Plan.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, merk('k4') + 'Wo und wie du lernst, macht einen großen Unterschied. In diesem Kapitel macht ihr ein Such-Rennen mit euren Schultaschen. Ihr testet vier Lernplätze. Ihr erfindet ein Start-Ritual in Bewegung. Und ihr übt, Hilfe zu holen, statt aufzugeben.', [
    ['4.1', 'Das Such-Rennen', meta(['uhr', '15 Min'], ['paar', 'zu zweit'])],
    ['4.2', 'Vier Lernplätze im Test', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['4.3', 'Mein Start-Ritual', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['4.4', 'Die Hilfe-Ampel', meta(['uhr', '25 Min'], ['paar', 'zu zweit'])],
  ], 'Wo und wie kann ich gut lernen?', 'ak:k3-kopf'));

  s.push(seite(4, `${merk('suche')}
    ${ueb('4.1', 'Das Such-Rennen', meta(['uhr', '15 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Wie lange brauchst du, bis alles daliegt, was du zum Lernen brauchst? Testet es mit euren Schultaschen.</p>
    ${vorhersage('Nach dem Aufräumen bin ich …', ['viel schneller', 'ein bisschen schneller', 'gleich schnell'])}
    <div class="zwei">
      ${aktion('uhr', 'Runde 1', ['Schultasche zu, Tisch leer.', 'Eure Lehrerin oder euer Lehrer ruft drei Dinge, zum Beispiel: „Lineal, grüner Stift, Mathe-Heft!“', 'Dein Partner misst die Zeit, bis alles auf dem Tisch liegt.'])}
      ${aktion('stern', '3 Minuten Ordnung, dann Runde 2', ['Etui sortieren: Was fehlt? Was ist kaputt? Was gehört nicht hinein?', 'Hefte und Bücher in eine feste Reihenfolge.', 'Runde 2: Drei andere Dinge werden gerufen. Wieder messen.'])}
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

  // 4.2 Fassung 6: die Gruppe geht zusammen von Platz zu Platz und vergleicht nur die eigenen Ergebnisse
  s.push(seite(4, `${merk('plaetze')}
    ${ueb('4.2', 'Vier Lernplätze im Test', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Im Raum gibt es vier Lernplätze. An jedem machst du dieselbe Mini-Aufgabe: Du merkst dir zehn Wörter. Wo klappt es am besten? ${mat(M.stationen, M.woerter)}</p>
    ${vorhersage('An welchem Platz merkst du dir die meisten Wörter?', ['A', 'B', 'C', 'D'])}
    ${aktion('raum', 'So geht es', ['Ihr geht zusammen von Platz zu Platz. Setzt euch so hin, wie es auf dem Schild steht.', 'Dreht die Wort-Karte um. Eine Minute lang merkt ihr euch die Wörter. Dann Karte umdrehen.', 'Sag deinem Partner alle Wörter, die du noch weißt. Er zählt. Dann tauscht ihr.', 'Trag die Zahl ein und kreis ein Gesicht ein. Dann geht ihr zum nächsten Platz.'])}
    <div class="stationen">${STATIONEN.map(([bu, e, t, , f, z]) => `<div style="background:${z}"><span class="bu" style="color:${f}">${bu}</span><span class="e">${e}</span><b style="color:${f}">${t}</b><span class="w"><i></i> von 10</span><span class="g">😀😐🙁</span></div>`).join('')}</div>
    ${teil('!', 'Und bei dir? Wo hast du dir am meisten gemerkt? Kreis ein.')}
    <div class="kreis-chips">${STATIONEN.map(([bu, , t]) => `<span>${bu} · ${t}</span>`).join('')}</div>
    ${ankreuzen('War deine Vorhersage richtig?', ['ja', 'nein'])}
    ${wissen('Musik mit Text stört viele beim Lernen. Der Kopf hört die Wörter mit, ob du willst oder nicht. Das Sofa sagt dem Körper: Ausruhen. Ein voller Tisch zieht die Taschenlampe weg. Bei den meisten gewinnt der ruhige, helle, aufgeräumte Tisch. Probier aus, was für dich passt.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('f:k2-aufrecht', 40), 'Am Fokus-Tisch waren es 8 von 10!', 20)}</div>
  `));

  // 4.3 Fassung 6: jede Person erfindet ihr Ritual, die anderen raten (kein Vorführen vor einer Klasse)
  s.push(seite(4, `${merk('ritual')}
    ${ueb('4.3', 'Mein Start-Ritual', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'], ['allein', 'allein']))}
    <p class="lead">Ein Start-Ritual sind ein paar kleine Handlungen, immer vor dem Lernen, immer gleich. Mit der Zeit weiß dein Kopf: Jetzt geht es los. Wie beim Sport vor dem Anpfiff.</p>
    ${aktion('gruppe', 'Erfinde ein Start-Ritual in Bewegung', ['Such dir vier Schritte aus der Liste aus.', 'Erfinde zu jedem Schritt eine kurze Bewegung. Zum Beispiel: Handy weg = mit beiden Händen wegschieben.', 'Üb dein Ritual dreimal, bis es flüssig ist.', 'Zeig es den anderen. Sie raten deine vier Schritte.'])}
    <div class="ritual">${RITUAL.map(([e, t], i) => `<div><span class="e">${e}</span><span class="n">${i + 1}</span><span>${esc(t)}</span></div>`).join('')}</div>
    ${aktion('herz', 'Baustein 6: die Hand-Atmung', HAND_ATMUNG)}
    ${teil('!', 'Mein Start-Ritual für zu Hause. Trag die Nummern in deiner Reihenfolge ein.')}
    <div class="folge"><i></i><span class="pf">→</span><i></i><span class="pf">→</span><i></i><span class="pf">→</span><i></i><span style="margin-left:4mm">… und los!</span></div>
    ${ankreuzen('Die anderen haben erraten:', ['alle vier', 'zwei oder drei', 'keinen'])}
    ${zeichnen('Mein Lernplatz-Plan von oben: Tisch, Licht, wo das Handy ist, was auf dem Tisch liegt.', 'min-height:44mm')}
    ${wissen('Viele Sportlerinnen und Sportler machen vor dem Start immer dasselbe. Das hilft dem Kopf, sich auf eine Sache einzustellen. Ein Start-Ritual wirkt genauso. Mit jedem Mal wird es leichter.')}
  `));

  s.push(seite(4, `${merk('ampel')}
    ${ueb('4.4', 'Die Hilfe-Ampel', meta(['uhr', '25 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Wenn du nicht weiterkommst, ist Fragen klug. Aufgeben hilft dir nicht weiter. Diese drei Schritte helfen: ${mat(M.ampel, M.klemm)}</p>
    ${stufen(DREISCHRITT, ['#2f7fbf', '#e08a0b', '#0e8a73'])}
    <div class="ampel3">${AMPEL.map(([f, e, t]) => `<div style="background:${f}"><span class="e">${e}</span><span>${esc(t)}</span></div>`).join('')}</div>
    ${aktion('paar', 'Das Ampel-Spiel zu zweit', ['Bastelt eure Hilfe-Ampel: ausschneiden, falten, kleben.', 'A zieht eine Klemm-Karte und stellt die Ampel auf die passende Farbe.', 'Bei Rot übt A den Frage-Satz mit B. B spielt die Lehrerin oder den Lehrer.', 'Dann tauscht ihr.'])}
    <div class="box"><b style="color:var(--k)">Der Frage-Satz</b><span>${FRAGESATZ.map(([e, , b]) => `<span class="e">${e}</span> ${esc(b)}`).join(' ')}</span></div>
    <table class="klemm"><thead><tr><th></th><th style="text-align:left">Was machst du zuerst?</th>${DREISCHRITT.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${KLEMM.slice(0, 6).map(([e, t]) => `<tr><td class="e">${e}</td><td>${esc(t)}</td>${DREISCHRITT.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${wissen('Wer fragt, will lernen. Und wer früh fragt, spart viel Zeit. Fragen ist kein Zeichen von Schwäche.')}
  `));

  s.push(seite(4, `${merk('werkzeug')}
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
  s.push(zwickSeite('12', seite, merk('zwick'), M.zwick));
  return s.join('\n');
}

// ---------------------------------------------------------------- Material: jede Vorlage auf einer eigenen Seite
function material() {
  const b = [];
  const k = (key) => [MI[key].kap, MI[key].code, MI[key].titel, minfo(key)];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  // M1 Ablenker-Karten und Gast-Karte (nur für die Live-Variante)
  const gast = `<div class="karte text"><div class="band" style="background:#1f2b4d;color:#fff"><span>Geheim</span><span>Übung 1.1 · live</span></div><div class="e">🎩</div><div class="w">Du bist der Gast.</div><div class="s">Nach etwa 20 Sekunden gehst du langsam mitten durch den Kreis. Bleib kurz stehen, winke, geh weiter. Sag nichts.</div></div>`;
  b.push(mraster(...k('ablenker'), [...ABLENKER.map(([e, w, a]) => karte('Ablenker', vi[0], vi[1], 'Übung 1.2', { e, w, s: 'Lösung: ' + a }, 'text')), gast]));
  // M2 Schilder außen und innen
  b.push(mseite(...k('schilder'), `<div class="schild2">${[['🔔', 'außen', 'hören, sehen, riechen', '#3d33a8', '#eceafc'], ['💭', 'innen', 'denken, fühlen, Körper', '#a35f00', '#fdf0d8']].map(([e, t, u, f, z]) => `<div style="background:${z}"><span style="font-family:'Noto Color Emoji';font-size:66pt;line-height:1">${e}</span><h1 style="font-size:58pt;color:${f}">${t}</h1><span style="font-size:20pt;color:${f}">${u}</span></div>`).join('')}</div><p class="mhinweis">Blatt in der Mitte durchschneiden · Die Mitte zwischen den Wänden heißt „beides“.</p>`));
  // M3 Gedanken-Zettel
  const zettel = `<div style="border:0.3mm dashed #8f9a94;padding:5mm 6mm;display:grid;grid-template-rows:auto auto 1fr;gap:2mm"><b style="font:700 13pt Bricolage;color:#5a4fcf">🗒️ Gedanken-Zettel</b><span style="font-size:9.5pt;color:#5b6474">Fällt dir etwas ein? Kurz aufschreiben. Dann zurück zur Aufgabe.</span><div style="display:grid;align-content:end">${'<div style="border-bottom:0.3mm solid #c9d0da;height:8.5mm"></div>'.repeat(4)}</div></div>`;
  b.push(mseite(...k('zettel'), `<div style="flex:1;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr">${zettel.repeat(8)}</div>`));
  // M4 Berg-Sets, ein Bogen pro Berg
  const stapel = (e, t, s2) => `<div class="karte"><div class="band" style="background:${gr[1]};color:${gr[0]}"><span>Stapel</span><span>Übung 2.2</span></div><div class="e">${e}</div><div class="w">${t}</div><div class="s">${s2}</div></div>`;
  BERGE.forEach((berg, n) => {
    const titel = `<div class="karte" style="background:#fdf0d8"><div class="band" style="background:#fff;color:${or[0]}"><span>Berg ${n + 1}</span><span>Übung 2.2</span></div><div class="e">${berg.e}</div><div class="w">${esc(berg.t)}</div></div>`;
    b.push(mraster(MI.berge.kap, MI.berge.code, `${MI.berge.titel} · Berg ${n + 1}`, minfo('berge'), [titel, ...berg.karten.map((x) => karte('Karte ' + x.b, or[0], or[1], berg.e, { w: x.t }, 'text')), ...BERG_TYPEN.map(([e, t, s2]) => stapel(e, t, s2))]));
  });
  // M5 Wenn-Karten, M6 Dann-Karten
  b.push(mraster(...k('wenn'), WENN_DANN.map(([e, w]) => karte('Wenn', ro[0], ro[1], 'Übung 3.2', { e, w }, 'text'))));
  b.push(mraster(...k('dann'), mischen(WENN_DANN, 9).map(([, , d]) => karte('Dann', gr[0], gr[1], 'Übung 3.2', { e: '✅', w: d }, 'text'))));
  // M7 Fokus-Blatt mit Zahlenmauern
  b.push(mseite(...k('mauern'), `<p class="mhinweis">Jeder Stein ist die Summe der zwei Steine darunter. Bei den Mauern mit Zahl oben fehlt unten ein Stein.</p>
    <div style="flex:1;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;gap:5mm 8mm;align-items:center">${Array.from({ length: 12 }, (_, i) => `<div style="display:grid;gap:1mm"><span style="font:700 10pt Bricolage;color:#a35f00">${i + 1}</span>${mauer(300 + i * 7, i >= 8).replace('<svg ', '<svg style="width:100%;height:auto" ')}</div>`).join('')}</div>`));
  // M8 Bewegungs-Würfel (Würfelnetz)
  const F = 43, lagen = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], farben = ['#eceafc', '#dcf2ec', '#fdf0d8', '#fbe3ea', '#e3eefb', '#f3f5f8'];
  const flaechen = WUERFEL.map(([e, t], i) => { const [c, r] = lagen[i]; return `<div class="wfl" style="left:${c * F}mm;top:${r * F}mm;background:${farben[i]}"><span class="zahl">${i + 1}</span><span class="e">${e}</span><b>${esc(t)}</b></div>`; }).join('');
  const L = 9;
  const laschen = [[F, -L, F, L], [F - L, 0, L, F], [2 * F, 0, L, F], [F - L, 2 * F, L, F], [2 * F, 2 * F, L, F], [F, 3 * F, F, L], [4 * F, F, L, F]].map(([x, y, w, h]) => `<div class="lasche" style="left:${x}mm;top:${y}mm;width:${w}mm;height:${h}mm"></div>`).join('');
  b.push(mseite(...k('wuerfel'), `<p class="mhinweis">Ausschneiden, an den Linien falten, die grauen Laschen innen festkleben. Ohne Bastelzeit: ein normaler Würfel mit der Tabelle im Heft (Seite ${S('runde')}).</p><div class="wnetz"><div class="wnetz-raster">${laschen}${flaechen}</div></div>`));
  // M9 Schilder für die Lernplätze (zwei pro Seite)
  for (let i = 0; i < 4; i += 2) b.push(mseite(MI.stationen.kap, MI.stationen.code, `${MI.stationen.titel} ${i / 2 + 1}/2`, minfo('stationen'), `<div class="schild2">${STATIONEN.slice(i, i + 2).map(([bu, e, t, txt, f, z]) => `<div style="background:${z}"><span style="font:700 66pt/1 Bricolage;color:${f}">${bu}</span><span style="font-family:'Noto Color Emoji';font-size:44pt;line-height:1">${e}</span><h1 style="font-size:30pt;color:${f}">${t}</h1><span style="font-size:16pt;max-width:150mm">${esc(txt)}</span></div>`).join('')}</div>`));
  // M10 Wort-Karten
  b.push(mseite(...k('woerter'), `<div style="flex:1;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;border-top:0.3mm dashed #8f9a94;border-left:0.3mm dashed #8f9a94">${STATIONEN.map(([bu, , t, , f, z], i) => `<div style="border-right:0.3mm dashed #8f9a94;border-bottom:0.3mm dashed #8f9a94;padding:7mm;display:grid;align-content:center;gap:2.6mm;text-align:center"><span style="font:700 13pt Bricolage;color:${f};background:${z};border-radius:2mm;padding:1mm">${bu} · ${t}</span>${WOERTER[i].map((w) => `<span style="font:700 16pt Bricolage">${w}</span>`).join('')}</div>`).join('')}</div>`));
  // M11 Hilfe-Ampel zum Falten
  const streifen = `<div style="display:grid;grid-template-columns:repeat(3,56mm) 12mm;height:52mm;border:0.3mm dashed #8f9a94;margin:0 auto">${AMPEL.map(([f, e, t], i) => `<div style="background:${f};color:${i === 1 ? '#1b2233' : '#fff'};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2mm;padding:3mm;text-align:center;${i ? 'border-left:0.3mm dashed #ffffff' : ''}"><span style="font-family:'Noto Color Emoji';font-size:20pt">${e}</span><span style="font:700 12pt/1.2 Bricolage">${esc(t)}</span></div>`).join('')}<div style="background:#eef1f6;display:grid;place-items:center;font-size:7pt;color:#5b6474;writing-mode:vertical-rl">kleben</div></div>`;
  b.push(mseite(...k('ampel'), `<p class="mhinweis">An den Farbgrenzen falten, zu einem Dreieck kleben, auf den Tisch stellen. Die Farbe zeigt zur Lehrperson.</p><div style="flex:1;display:flex;flex-direction:column;justify-content:space-around">${streifen.repeat(4)}</div>`));
  // M12 Klemm-Karten
  b.push(mraster(...k('klemm'), [...KLEMM.map(([e, w]) => karte('Klemm-Karte', ro[0], ro[1], 'Übung 4.4', { e, w }, 'text')), ...[0, 1, 2].map(() => leerkarte('Klemm-Karte', ro[0], ro[1], 'eigene Klemm-Karte'))]));
  b.push(...zwickBlaetter(minfo('zwick'), MI.zwick));
  return b.join('\n');
}

// ---------------------------------------------------------------- Kleines Lehrerheft: eine Seite je Doppelstunde
const { lseite, lband } = lehrerRahmen({ nr: '12', thema: 'Fokus', KAP, kopfText: 'Lehrerheft' });
const LH_CSS = `
.l-kap { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.l-kap > div { border-radius: 3mm; padding: 2.4mm 3.4mm; background: var(--kz); font-size: 9pt; }
.l-kap b { font: 700 11pt 'Bricolage'; color: var(--k); display: block; margin-bottom: .6mm; }
.l-druck2 { columns: 2; column-gap: 6mm; font-size: 8.6pt; } .l-druck2 > div { break-inside: avoid; padding: .7mm 0; border-bottom: 0.25mm solid var(--linie); } .l-druck2 span { color: var(--leise); }
.l-loes { font-size: 8.6pt; } .l-loes ol { margin: 0; padding-left: 4.5mm; } .l-loes li { margin: .3mm 0; } .l-loes i { color: var(--k); } .l-loes p + p { margin-top: 1mm; }
`;
const mc = (key) => mcode(M[key]);
function lehrerheft() {
  const p = [];
  p.push(lseite(null, `
    <div class="l-deckel"><span class="kicker">Kompass · Heft #12 · Lehrerheft · Fassung 7</span><h1>Fokus · vier Doppelstunden</h1>
      <p>Vier Kapitel, je 100 Minuten, für Gruppen von 3 bis 5 Jugendlichen (geht bis 12). Alles, was Sie drucken, steht im Material-Heft: jede Vorlage auf einer eigenen Seite mit Nummer (M1, M2 …), dieselbe Nummer wie im Schülerheft.</p></div>
    <div class="l-kap">
      <div style="${kv(1)}"><b>1 · Was lenkt mich ab?</b>Ball-Experiment (Video oder live) · Ablenker-Wand mit „beides“ · Ablenker-Detektive · Klang-Fokus · Gedanken-Zettel</div>
      <div style="${kv(2)}"><b>2 · Eins nach dem anderen</b>Wechsel-Experiment · Berg, Schritt oder Versteck? auf Zeit · Zwei-Minuten-Start · Löffel-Gang</div>
      <div style="${kv(3)}"><b>3 · Dranbleiben</b>Gong-Experiment mit Zurück-Trick · Wenn-dann-Memory und eigener Plan · Fokus-Runde mit Timer und Bewegungs-Würfel · Flamingo</div>
      <div style="${kv(4)}"><b>4 · Mein Lernplatz</b>Such-Rennen · Vier Lernplätze im Test · Start-Ritual in Bewegung · Hilfe-Ampel · Werkzeugkasten</div>
    </div>
    <div class="l-box weiss"><h3>Drucken (für eine Gruppe von 4 bis 5)</h3>
      <div class="l-druck2">${MATERIAL.map(([key, titel, ub, , , info]) => `<div>${mc(key)} <b>${titel}</b> <span>· ${ub} · ${info.split(' · ')[0]}</span></div>`).join('')}</div></div>
    <div class="l-zwei">
      ${lbox('Damit sich alle trauen', ['Keine Diagnose-Wörter. Ablenkung ist normal, und jede Person findet eigene Wege.', 'Ergebnisse (Sekunden, Fehler, Gongs) gehören jeder Person selbst. Niemand wird verglichen.', '„💭 woanders“ ist eine ehrliche, gute Antwort. Fragen Sie nicht, woran jemand gedacht hat.', 'Nicht alle haben zu Hause einen ruhigen Platz. Sprechen Sie nie über die Wohnsituation Einzelner.'], 'warn')}
      ${lbox('Kleine Gruppe (3 Personen)', ['Ball-Experiment: als Video; live erst ab etwa 8 Personen.', 'Partnerübungen: Eine Person arbeitet mit Ihnen, oder die dritte Person misst die Zeit.', 'Berge und Lernplätze: als Runden nacheinander, gegen die eigene Zeit.', 'Wenn-dann-Memory und Start-Ritual raten: Sie spielen mit.'])}
    </div>
    ${lbox('Wenn es seit Wochen nicht klappt', 'Hinweise auf große, dauerhafte Konzentrationsprobleme: nicht in der Gruppe besprechen, sondern mit Familie, Klassenleitung und SePAS. Im Heft steht dazu die Seite „Mein Fokus-Werkzeugkasten“ mit Hilfe-Wegen (Familie, Klassenlehrer/in, SePAS, 116 111).', 'leise')}`));

  p.push(lseite(1, `${lband(1, `Doppelstunde · 100 Min<br>Heft S. ${S('k1')}–${S('klang')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, dass Aufmerksamkeit wie eine Taschenlampe wirkt, unterscheiden Ablenker von außen, von innen und beides, beobachten, wann ihre Aufmerksamkeit wegspringt, und lenken sie im Klang-Fokus selbst.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Video „selective attention test“ (Simons) auf Laptop oder Beamer; live ab etwa 8 Personen: zwei Bälle, ein eingeweihter Gast', 'Klangschale, Glas oder Handy-Ton; Stoppuhr'])}${lbox('Drucken', [`${mc('ablenker')} Ablenker-Karten · ${mc('schilder')} Schilder`, `${mc('zettel')} Gedanken-Zettel: mehrere pro Person`])}</div>
    ${lablauf([
      ['0–5', `<b>Einstieg.</b> Kapitelseite. ${lsag('Abgelenkt werden ist normal. Heute schauen wir, wie die Taschenlampe im Kopf funktioniert.')}`, `S. ${S('k1')}`],
      ['5–25', `<b>1.1 Ball-Experiment.</b> Vorhersage, Video, zählen lassen, Zahl eintragen. Dann Heft umdrehen, auflösen, Video noch einmal zeigen. Brücken-Frage: Was bleibt beim Lernen im Schatten? ${lsag('Die Hälfte der Erwachsenen im Versuch hat den Gorilla auch nicht gesehen.')}`, `S. ${S('ball')}`],
      ['25–45', `<b>1.2 Ablenker-Wand.</b> Schilder aufhängen, jede Person legt drei Karten. Die Lösung steht klein auf der Karte. Bei „beides“ fragen: Was kam zuerst? Dann die eigenen drei Ablenker.`, `S. ${S('wand')}`],
      ['45–75', `<b>1.3 Ablenker-Detektive.</b> Paare, Zahlen antippen, Detektiv macht Striche. Tauschen. Kurz: außen oder innen?`, `S. ${S('detektiv')}`],
      ['75–92', `<b>1.4 Klang-Fokus</b> langsam anleiten (Lehrerheft S. 6). Dann Ablenker-Plan, Gedanken-Zettel austeilen.`, `S. ${S('klang')}`],
      ['92–100', `<b>Kapitel-Check.</b>`, `S. ${S('klang')}`],
    ])}
    <div class="l-box weiss l-loes"><h3>Ablenker-Wand: Lösungen</h3><p>${ABLENKER.map(([, t, a]) => `${esc(t)} <i>${a}</i>`).join(' · ')}</p></div>
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Ablenker-Wand: zwei Karten pro Person. Detektive: nur eine Runde pro Person.')}${lbox('Darauf achten', 'Das Ball-Experiment klappt nur, wenn niemand vorher Bescheid weiß. Wer das Video kennt, beobachtet still die anderen. Niemanden auslachen, der den Gorilla nicht gesehen hat. Bei den Detektiven geht es ums Bemerken, nicht ums Schnellsein.', 'warn')}</div>`));

  p.push(lseite(2, `${lband(2, `Doppelstunde · 100 Min<br>Heft S. ${S('k2')}–${S('start') + 1}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen messen, was Hin-und-her-Springen kostet, schneiden große Aufgaben in kleine Schritte, erleben die Kraft des ersten Mini-Schritts und üben, ganz bei einer Sache zu bleiben.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Stoppuhren (Handys), Timer für alle sichtbar', 'pro Person ein Löffel und ein kleiner Ball oder ein Papierknäuel; freie Wege im Raum'])}${lbox('Drucken', [`${mc('berge')} Berg-Sets 1–3: ein Satz pro Gruppe, Karten gemischt`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('k2')}`],
      ['3–18', `<b>2.1 Wechsel-Experiment.</b> Vorhersage, zwei Runden, tauschen. Dann: Wo springst du im Alltag hin und her? ${lsag('Eins nach dem anderen ist schneller und macht weniger Fehler.')}`, `S. ${S('wechsel')}`],
      ['18–48', `<b>2.2 Berg, Schritt oder Versteck?</b> Berg 1, 2, 3 nacheinander, Zeit stoppen. Sie prüfen mit der Lösung unten. ${lsag('Ein Versteck fühlt sich nach Arbeit an. Aber der Berg wird davon nicht kleiner.')}`, `S. ${S('berg')}`],
      ['48–73', `<b>2.3 Zwei-Minuten-Start.</b> Vorhersage, Timer 2 Minuten, wirklich freigeben, nach einer Minute zählen. Dann Berg und Mini-Schritt einkreisen.`, `S. ${S('start')}`],
      ['73–90', `<b>2.4 Löffel-Gang.</b> Runde 1 in Ruhe, Runde 2 mit einer Person, die erzählt. Dann Schritt-Plan.`, `S. ${S('start') + 1}`],
      ['90–100', `<b>Kapitel-Check.</b>`, `S. ${S('start') + 1}`],
    ])}
    <div class="l-box weiss l-loes"><h3>Berg, Schritt oder Versteck? Lösungen</h3><ol>${BERGE.map((x) => `<li>${x.e} ${esc(x.t)}: Treppe <b>${x.treppe}</b> · Berg <b>${x.bergB}</b> · Versteck <b>${x.verstB}</b></li>`).join('')}</ol><p>Kleine Abweichungen in der Reihenfolge sind in Ordnung, wenn die Gruppe sie begründen kann.</p></div>
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Berge: nur Berg 1 und 2. Löffel-Gang: nur eine Runde.')}${lbox('Darauf achten', 'Beim Wechsel-Experiment schreiben manche langsam (Rechtschreibung, Deutsch als Zweitsprache): Es zählt nur der Vergleich der eigenen zwei Runden. Beim Zwei-Minuten-Start hat niemand etwas falsch gemacht, der aufhört. Es klappt nicht bei allen gleich, auch das ist ein Ergebnis.', 'warn')}</div>`));

  p.push(lseite(3, `${lband(3, `Doppelstunde · 100 Min<br>Heft S. ${S('k3')}–${S('runde') + 1}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen beobachten ehrlich, wie oft ihre Gedanken wandern, lernen den Zurück-Trick, finden genaue Wenn-dann-Pläne und arbeiten eine Fokus-Runde mit Timer und Bewegungspause.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Gong, Klangschale oder Handy-Ton; Timer', 'für die Fokus-Runde: eine echte Aufgabe pro Person (Hausaufgabe, Lernwörter, Lesen)'])}${lbox('Drucken', [`${mc('mauern')} Zahlenmauern: eins pro Person`, `${mc('wenn')} Wenn-Karten · ${mc('dann')} Dann-Karten: ein Satz pro Gruppe`, `${mc('wuerfel')} Bewegungs-Würfel: einer pro Gruppe`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('k3')}`],
      ['3–28', `<b>3.1 Gong-Experiment.</b> 6 Minuten still, 4 Gongs in unregelmäßigen Abständen. Zurück-Trick erklären, Runde 2. ${lsag('Wandern ist normal. Wichtig ist das Zurückkommen.')}`, `S. ${S('gong')}`],
      ['28–48', `<b>3.2 Wenn-dann-Memory.</b> Sie spielen mit. Paare nur mit Begründung. Danach verbinden und den eigenen Plan schreiben. ${lsag('Wann genau? Was genau tust du dann?')}`, `S. ${S('wenndann')}`],
      ['48–78', `<b>3.3 Fokus-Runde.</b> Aufgabe und Belohnung wählen, 15 Minuten Timer, dann würfeln und 5 Minuten Bewegung. Leise hingehen, auf die Aufgabe tippen, „zurück“ flüstern.`, `S. ${S('runde')}`],
      ['78–90', `<b>3.4 Flamingo.</b> Zwei Runden, dann: Was ist dein fester Punkt beim Lernen? Dranbleib-Plan.`, `S. ${S('runde') + 1}`],
      ['90–100', `<b>Kapitel-Check.</b>`, `S. ${S('runde') + 1}`],
    ])}
    <div class="l-box weiss l-loes"><h3>Verbinden (Heft): passende Paare</h3><p>${VB_HEFT.map((i) => `${esc(WENN_DANN[i][1])} <i>${esc(WENN_DANN[i][2])}</i>`).join(' · ')}</p></div>
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Gong: nur Runde 1, Zurück-Trick erklären. Memory: 6 Paare. Fokus-Runde: 10 Minuten.')}${lbox('Darauf achten', 'Das Gong-Experiment ist ehrliche Selbstbeobachtung; „woanders“ ist kein Fehler. Ob Runde 2 besser wird, ist offen: Manchmal hilft der Trick erst nach mehreren Tagen. Keine Ermahnung vor der Gruppe in der Fokus-Runde.', 'warn')}</div>`));

  p.push(lseite(4, `${lband(4, `Doppelstunde · 100 Min<br>Heft S. ${S('k4')}–${S('werkzeug')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, wie Ordnung den Start beschleunigt, testen Lernplätze an sich selbst, erfinden ein eigenes Start-Ritual und üben, bei Problemen zu probieren, zu markieren und zu fragen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Schultaschen der Jugendlichen; Stoppuhren', 'vier Lernplätze: Kissen (A), Lautsprecher mit Liedern mit Text (B), Tisch mit Comics, Snacks, Spielzeug (C), ruhiger heller Tisch (D)', 'Schere und Kleber für die Ampel'])}${lbox('Drucken', [`${mc('stationen')} Schilder · ${mc('woerter')} Wort-Karten`, `${mc('ampel')} Hilfe-Ampel: eine pro Person`, `${mc('klemm')} Klemm-Karten: ein Satz pro Paar`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('k4')}`],
      ['3–18', `<b>4.1 Such-Rennen.</b> Runde 1, drei Minuten Ordnung, Runde 2. Etui-Check.`, `S. ${S('suche')}`],
      ['18–48', `<b>4.2 Lernplätze.</b> Die Gruppe geht zusammen, eine Minute merken pro Platz. Starten Sie nicht immer bei A: Die Reihenfolge beeinflusst das Ergebnis. ${lsag('Probier aus, was für dich passt.')}`, `S. ${S('plaetze')}`],
      ['48–68', `<b>4.3 Start-Ritual.</b> Jede Person wählt vier Schritte, erfindet Bewegungen, zeigt sie, die anderen raten. Hand-Atmung gemeinsam.`, `S. ${S('ritual')}`],
      ['68–92', `<b>4.4 Hilfe-Ampel.</b> Basteln, Klemm-Karten, Frage-Satz bei Rot üben. Hinweise zu den Karten unten.`, `S. ${S('ampel')}`],
      ['92–100', `<b>Werkzeugkasten und Kapitel-Check.</b> Drei Lieblings-Werkzeuge ankreuzen.`, `S. ${S('werkzeug')}`],
    ])}
    <div class="l-box weiss l-loes"><h3>Klemm-Karten: Was zuerst? (es geht ums Begründen)</h3><p>${KLEMM.map(([, t, l]) => `${esc(t)} <i>${esc(l)}</i>`).join(' · ')}</p></div>
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Lernplätze: nur B und D vergleichen. Ampel vorher fertig basteln.')}${lbox('Darauf achten', 'Fehlt Material beim Etui-Check: diskret ersetzen, nicht bloßstellen. Die Klemm-Karte „kein ruhiger Platz“ ist ein Anlass, auf Lernraum, Bibliothek und Hausaufgabenhilfe hinzuweisen. „Seit Wochen klappt es fast nie“ führt zu Familie, Klassenleitung und SePAS.', 'warn')}</div>`));

  p.push(lseite(1, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Klang-Fokus · Hand-Atmung</h1><span class="unter">Übung 1.4 · Heft S. ${S('klang')} · Übung 4.3 · Heft S. ${S('ritual')}</span></div><span class="info">langsam lesen<br>bei … 4–5 Sekunden Pause</span></div>
    <h3 style="color:var(--k)">Klang-Fokus</h3>
    <div class="l-text">${KLANG.map((z) => `<p>${esc(z)}</p>`).join('')}</div>
    <h3 style="color:var(--k)">Hand-Atmung</h3>
    <div class="l-text"><p>${esc(HAND_ATMUNG)}</p></div>
    <div style="flex:1"></div>
    ${lbox('Hintergrund', 'Unaufmerksamkeitsblindheit: Simons und Chabris (1999). Aufgabenwechsel kostet Zeit und Fehler: Forschung zu Task-Switching (Überblick Monsell 2003). Angefangene Aufgaben werden gern beendet: Ovsiankina (1928). Gedanken wandern etwa die Hälfte der Zeit: Killingsworth und Gilbert (2010). Wenn-dann-Pläne: Gollwitzer (1999). Bewegungspausen im Unterricht: Mahar und andere (2006). Hintergrundsprache stört Lernen: Irrelevant-Speech-Effekt. Ball-, Löffel- und Flamingo-Übung sind Bilder für den Fokus, keine Studien.', 'leise')}`));
  p.push(zwickLehrer('12', lseite, S('zwick'), M.zwick));
  return p.join('\n');
}

// ---------------------------------------------------------------- Ausgabe
heft(); MARKEN = { ...NEU };   // erster Durchlauf: Seitenzahlen sammeln
const HEFT_HTML = heft();
await ausgeben(ZIEL, [
  ['Kompass-12-Fokus-Heft', 'Kompass #12 Fokus · Heft', HEFT_CSS + FOK_CSS + MPILL_CSS + ZWICK_CSS, HEFT_HTML],
  ['Kompass-12-Fokus-Lehrerheft', 'Kompass #12 Fokus · Lehrerheft', LEHRERHEFT_CSS + LH_CSS, lehrerheft()],
  ['Kompass-12-Fokus-Material', 'Kompass #12 Fokus · Material', MATERIAL_CSS + FOK_CSS + FOK6_CSS, material()],
], { heft: '12-fokus' });
