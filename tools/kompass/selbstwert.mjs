// KOMPASS #11 „Selbstwert“ – Fassung 6 (8.12.2026, nach dem Feedback zu #01): Schülerheft, kleines Lehrerheft und Material
// (jede Vorlage auf eigener Seite, Nummer M1 …), je auf Deutsch, Französisch und Englisch.
//   Neu in Fassung 6: alles klappt zu dritt (Lehrperson spielt mit, gegen den eigenen Rekord statt gegen andere Gruppen),
//   Stärken-Würfel statt nur Pantomime, Stärken-Beweis statt Selbstbild malen, „Wackelt oder bleibt?“ und „Mut oder Leichtsinn?“
//   mit dritter Position „kommt drauf an“ und Wechsel-Fragen, Freund-Frage zum Umschreiben statt Einkreisen, Mut-Leitern auf Zeit,
//   Mut-Probe mit Herzklopfen vorher/nachher und Spielbericht statt Applaus, Labyrinth in zwei Runden, Kritik-Karten mit „gemischt“,
//   Fehler-Verbeugung mit Rekord, Vergleichs-Check nach dem Stern-Experiment.
// Vier Kapitel à Doppelstunde: 1 Was mag ich an mir? · 2 Mut im Alltag · 3 Fehler machen dürfen · 4 Ich und die Bilder im Netz
//   node tools/kompass/selbstwert.mjs [<zielordner>]        (Standard: offline/kompass; Sprachen siehe ausgeben() in basis.mjs)
// Die Online-Kapitel KP11-1 … KP11-4 (insel/src/lycee/kurs/kp11.js) vertiefen allein, mit anderen Beispielen.
// Gleiche Merkwörter wie online: fester Boden · Du bist mehr als ein schlechter Tag · wackelt oder bleibt · leise Stärken ·
// Freund-Frage (merken, Freund fragen, freundlich sagen) · Angst haben und es trotzdem tun · Vermeiden hilft kurz, Üben hilft lange ·
// Mut-Leiter · Mut hat einen guten Grund · Fehler sind Information · Fehler-Frage · zuhören, prüfen, nehmen oder lassen ·
// ein Foto ist ein Ausschnitt · was perfekt aussieht, ist oft gemacht · merken, aufräumen, Pause machen.
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, zeichnen, rahmen, HEFT_CSS, ausgeben, karte, leerkarte,
  mat, MPILL_CSS, MATERIAL_CSS, mseite, mraster, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox, mcode } from './basis.mjs';
import { IPAD_BOX } from './zwickmuehlen.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
// Figuren aus vorhandenen Heften (keine neuen): i = #01 Ich, t = #04 Gedanken, d = #03 Druck, k = #08 Akku, u = #00 Neu hier,
// n = #07 Netz, g = #05 Grenzen, a = #06 Ärger, f = #02 Gefühle
const FIG = { i: peepsLaden('peeps-ich.json'), t: peepsLaden('peeps-gedanken.json'), d: peepsLaden('peeps-druck.json'), k: peepsLaden('peeps-akku.json'), u: peepsLaden('peeps-neu.json'), n: peepsLaden('peeps-netz.json'), g: peepsLaden('peeps-grenzen.json'), a: peepsLaden('peeps-aerger.json'), f: peepsLaden('peeps-gefuehle.json') };
const peep = (k, h, extra = '') => { const [d, s] = k.split(':'); return FIG[d](s, h, extra); };
const KAP = kapitel({
  1: ['Was mag ich an mir?', 'Fester Boden unter den Füßen'],
  2: ['Mut im Alltag', 'Stufe für Stufe'],
  3: ['Fehler machen dürfen', 'Aus Fehlern lernen'],
  4: ['Ich und die Bilder im Netz', 'Ein Ausschnitt, nicht das ganze Leben'],
});
const { seite, opener, deckel, zuruecksetzen, seitenNr } = rahmen({ nr: '11', thema: 'Selbstwert', KAP, peep, fussText: 'Du bist mehr als ein schlechter Tag. Hilfe: Klassenlehrer/in, SePAS, 116 111' });

// Seitenzahlen im Heft: merk('x') auf einer Seite, S('x') liefert sie (zwei Durchläufe)
let MARKEN = {}, NEU = {};
const merk = (k) => { NEU[k] = seitenNr() + 1; return ''; };
const S = (k) => MARKEN[k] ?? '?';

// Material: Reihenfolge = Reihenfolge im Kurs
const MATERIAL = [
  ['staerken', 'Karten „Leise Stärken“', '1.3', 'leise', 1, 'ein Satz pro Gruppe · ausschneiden'],
  ['wuerfel', 'Stärken-Würfel zum Basteln', '1.3', 'leise', 1, 'einer pro Gruppe · oder ein normaler Würfel mit der Tabelle im Heft'],
  ['schilder', 'Schilder Mut · kommt drauf an · Leichtsinn', '2.2', 'mutleicht', 2, 'an drei Stellen im Raum aufhängen'],
  ['leitern', 'Mut-Leitern A–C', '2.3', 'leiter', 2, 'ein Satz pro Gruppe · ausschneiden · Stufen mischen'],
  ['proben', 'Mut-Proben-Karten', '2.4', 'probe', 2, 'ein Satz pro Gruppe · ausschneiden'],
  ['wege', 'Geheime Wege für das Labyrinth', '3.1', 'labyrinth', 3, 'nur für die Spielleitung'],
  ['kritik', 'Kritik-Karten', '3.3', 'kritik', 3, 'ein Satz pro Dreiergruppe · ausschneiden'],
  ['stern', 'Der Profi-Stern', '4.1', 'stern', 4, 'auf A3 vergrößern · unteren Streifen nach hinten knicken'],
  ['foto', 'Das Urlaubsfoto', '4.2', 'rahmen', 4, 'auf A3 vergrößern'],
  ['fenster', 'Das Fenster-Papier', '4.2', 'rahmen', 4, 'auf A3 vergrößern · Fenster ausschneiden'],
  ['posts', 'Post-Karten', '4.3', 'feed', 4, 'ein Satz pro Gruppe · ausschneiden'],
  ['leer', 'Leere Post-Karten', '4.3', 'feed', 4, 'ein Bogen pro Gruppe · ausschneiden'],
];
const M = Object.fromEntries(MATERIAL.map(([k], i) => [k, 'M' + (i + 1)]));
const MI = Object.fromEntries(MATERIAL.map((x, i) => [x[0], { code: 'M' + (i + 1), titel: x[1], ueb: x[2], marke: x[3], kap: x[4], info: x[5] }]));
const minfo = (k) => `Übung ${MI[k].ueb} · Heft S. ${S(MI[k].marke)} · ${MI[k].info}`;

// ---------------------------------------------------------------- Inhalte
// Wackelt oder bleibt? [Ding, Lösung, Wechsel-Frage (nur Lehrperson)]
const WACKEL = [
  ['meine Note im Diktat', 'wackelt'],
  ['dass ich meiner Oma helfe', 'bleibt: eine Haltung', 'Und wenn du es nur machst, weil du dafür Geld bekommst?'],
  ['wie viele Follower ich habe', 'wackelt'],
  ['was meine Freunde über mich denken', 'kommt drauf an: echte Freunde bleiben, Meinungen wackeln'],
  ['dass ich ehrlich bin', 'bleibt', 'Und wenn du gestern einmal gelogen hast?'],
  ['wie gut ich in Mathe bin', 'kommt drauf an: wächst mit Üben, aber langsam'],
  ['dass ich Geduld mit kleinen Kindern habe', 'bleibt'],
  ['wie ich heute aussehe', 'wackelt'],
];
const LEISE = [['👂', 'zuhören'], ['🤗', 'trösten'], ['⏳', 'geduldig sein'], ['🙂', 'ehrlich sein'], ['🍫', 'teilen'], ['🐾', 'gut zu Tieren sein'], ['🧹', 'Ordnung halten'], ['⏰', 'pünktlich sein'], ['🕊️', 'verzeihen'], ['🧩', 'nicht aufgeben'], ['🌱', 'mich um Pflanzen kümmern'], ['👀', 'merken, wenn es jemandem schlecht geht']];
// Stärken-Würfel: sechs Arten, eine Stärke zu zeigen
const WUERFEL = [['🎭', 'Pantomime', 'Zeig es ohne Worte.'], ['🗿', 'Statue', 'Friere in einer Haltung ein.'], ['✏️', 'Zeichnen', '30 Sekunden, keine Buchstaben.'], ['💬', 'Erklären', 'Sag es, ohne das Wort zu benutzen.'], ['🎬', 'Szene zu zweit', 'Nimm dir eine Person dazu.'], ['❓', 'Ja oder Nein', 'Die anderen fragen, du sagst nur Ja oder Nein.']];
// Freund-Frage: [Zeichen, Situation, strenger Satz, Beispiel für die Lehrperson]
const FREUND = [['🚌', 'Du hast den Bus verpasst.', '„Ich bin so dumm.“', '„Passiert. Ich nehme den nächsten.“'], ['🎂', 'Dein Kuchen ist verbrannt.', '„Ich kann gar nichts.“', '„Nächstes Mal stelle ich einen Wecker.“'], ['🏐', 'Du hast den Ball fallen lassen.', '„Ich bin der Schlechteste.“', '„Daneben. Der nächste Fang klappt.“']];
const BERG = [
  'Stell dich hin. Die Füße stehen hüftbreit auseinander. Die Knie sind locker, die Arme hängen. Wenn du magst, schließ die Augen. …',
  'Spür deine Füße auf dem Boden. Spür, wie der Boden dich trägt. …',
  'Stell dir einen Berg vor. Einen großen, ruhigen Berg. Er steht tief in der Erde. … Du bist dieser Berg.',
  'Atme ruhig ein … und aus. … Um den Berg herum ist Wetter. Es regnet. … Der Wind weht. … Der Berg bleibt. …',
  'Jetzt kommt die Sonne. Dann wieder Wolken. Das Wetter wechselt immer. Der Berg bleibt. …',
  'Denk an einen schlechten Tag. Er ist wie Regen auf dem Berg. Er geht vorbei. …',
  'Sag dir in Gedanken: „Ich bin mehr als ein schlechter Tag.“ …',
  'Atme noch einmal tief ein und aus. Beweg deine Finger. Öffne die Augen. Du bist wieder hier.',
];

const RUNDEN_SATZ = [['🍝', 'Mein Lieblingsessen ist …'], ['🐾', 'Wenn ich ein Tier wäre, dann …'], ['🌍', 'Ich würde gern einmal nach … reisen.']];
// Mut oder Leichtsinn? [Szene, Lösung, Wechsel-Frage]; einige sind echte Grauzonen
const MUT_LEICHT = [
  ['Elif sagt der Lehrerin: „Ich habe die Aufgabe nicht verstanden.“', 'Mut'],
  ['Amira springt vom 5-Meter-Brett, weil ihre Freundinnen zuschauen. Sie hat große Angst.', 'kommt drauf an: Will sie es selbst oder nur für die anderen?', 'Amira kann nicht gut schwimmen.'],
  ['Ben klettert auf einen hohen Baum, um die Katze der Nachbarin zu holen.', 'kommt drauf an: guter Grund, aber gefährlich', 'Die Feuerwehr ist schon unterwegs.'],
  ['Tiago sagt Nein, als seine Freunde über Mia lästern. Jetzt lästern sie über ihn.', 'Mut', 'Mia hat Tiago letzte Woche auch ausgelacht.'],
  ['Luca isst für ein Video die schärfste Chili der Welt.', 'Leichtsinn'],
  ['Inès fährt zum ersten Mal allein mit dem Bus in die Stadt. Ihre Eltern wissen Bescheid.', 'Mut'],
  ['Noah fährt auf der Straße freihändig Rad, weil alle zuschauen.', 'Leichtsinn'],
  ['Mateo sagt dem Trainer, dass sein Knie wehtut. Dann spielt er das Finale nicht.', 'Mut', 'Ohne Mateo verliert das Team ganz sicher.'],
];
// Mut-Leitern: [Zeichen, Ziel, Stufen von leicht nach schwer]
const LEITERN = [
  ['📞', 'Allein beim Arzt anrufen', ['Die Nummer heraussuchen und den Satz üben', 'Zum Üben einen Freund anrufen', 'Anrufen, jemand sitzt daneben und hilft', 'Anrufen, jemand ist im Nebenraum', 'Ganz allein anrufen']],
  ['🏊', 'Vom Startblock springen', ['Am Beckenrand ins Wasser rutschen', 'Vom Rand springen, die Trainerin ist im Wasser', 'Allein vom Rand springen', 'Vom Startblock springen, die Trainerin steht daneben', 'Allein vom Startblock springen']],
  ['🐶', 'Einen großen Hund streicheln', ['Fotos von Hunden anschauen', 'Einen Hund von Weitem beobachten', 'Neben dem Besitzer stehen, der Hund ist an der Leine', 'Den Hund an der Hand schnuppern lassen', 'Den Hund streicheln']],
];
const LEITER_IDEEN = [['🙋', 'im Unterricht etwas fragen'], ['🙅', 'Nein sagen'], ['📞', 'telefonieren'], ['👋', 'jemand Neues ansprechen'], ['🚌', 'allein Bus fahren'], ['🎤', 'vor anderen singen']];
const PROBEN = [['🟢', 'Grün', ['Steh auf und sag laut deinen Namen.', 'Sag laut eine Zahl zwischen 1 und 100.', 'Sag, wie spät es ist.', 'Sag laut dein Lieblingstier.']], ['🟡', 'Gelb', ['Sag der Gruppe dein Lieblingsessen und warum.', 'Stell der Lehrperson eine Frage.', 'Erzähl, was du am Wochenende gemacht hast.', 'Sing eine Zeile aus einem Lied, das alle kennen.']], ['🔴', 'Rot', ['Erzähl 20 Sekunden von deinem Hobby.', 'Mach eine Grimasse und halte sie 5 Sekunden.', 'Erklär der Gruppe ein Spiel in 30 Sekunden.', 'Lies einen Satz vor wie ein Nachrichtensprecher.']]];
const MUTBERICHT = ['Ich habe angefangen, obwohl mein Herz geklopft hat.', 'Ich habe eine höhere Farbe gewählt, als ich vorher dachte.', 'Ich habe heute nur zugeschaut. Das war meine Stufe.'];

// Labyrinth: geheime Wege für die Spielleitung, Felder als [Reihe, Spalte] von unten (Reihe 5) nach oben (Reihe 1)
const WEGE = [[[5, 2], [4, 2], [4, 3], [3, 3], [2, 3], [2, 2], [1, 2]], [[5, 4], [4, 4], [3, 4], [3, 3], [3, 2], [2, 2], [2, 1], [1, 1]]];
const AENDERN = [['🔺', 'Spitze schärfer'], ['✈️', 'Flügel gerader'], ['➡️', 'flacher werfen'], ['🪶', 'sanfter werfen'], ['📎', 'Büroklammer vorn']];
const GESTEN = [['👂', 'Zuhören', 'Hand ans Ohr. Ausreden lassen.'], ['🔍', 'Prüfen', 'Hand ans Kinn. Stimmt das?'], ['🎒', 'Nehmen oder lassen', 'Was hilft, packst du ein. Den Rest lässt du da.'], ['🛡️', 'Gemein? Schild hoch!', 'Hand hoch: „Das nehme ich nicht an.“']];
// Kritik-Karten: k = Kritik an einer Sache, g = gemein, m = gemischt (ein Tipp in gemeinem Ton)
const KRITIK = [
  ['k', '„Dein Flieger fliegt nach links. Vielleicht ist ein Flügel schief.“'], ['k', '„Du hast zu leise gesprochen. Ich habe dich nicht verstanden.“'], ['k', '„Im zweiten Satz fehlt ein Punkt.“'], ['k', '„Beim Fußball hast du zu früh abgespielt.“'],
  ['k', '„Du hast meinen Namen falsch geschrieben.“'], ['k', '„Deine Schrift kann ich kaum lesen.“'], ['m', '„Dein Vortrag war voll langweilig. Zeig nächstes Mal ein Bild dazu.“'], ['m', '„Typisch, schon wieder zu spät. Wir haben zehn Minuten gewartet.“'],
  ['g', '„Lass es lieber. Das wird eh nichts.“'], ['g', '„So was Hässliches habe ich noch nie gesehen.“'], ['g', '„Von dir will keiner eine Idee hören.“'], ['m', '„Dein Bild ist echt peinlich. Der Himmel ist ja grün.“'],
];
// Heft 3.3: Kritik, gemein oder beides? [Satz, Lösung]
const KRITIK_SORT = [
  ['„Du hast beim Vortrag nur auf den Zettel geschaut.“', 'Kritik'], ['„Du bist echt peinlich.“', 'gemein'], ['„Voll langweilig. Mach nächstes Mal ein Bild dazu.“', 'beides: Tipp nehmen, Ton lassen'], ['„Dein Text hat drei Fehler. Soll ich sie dir zeigen?“', 'Kritik'], ['„Typisch du, wieder zu spät.“', 'beides: Pünktlichkeit prüfen, „typisch du“ lassen'],
];
const BALL_RUNDEN = ['Runde 1', 'Runde 2', 'Runde 3'];

const STRAND = [['🌧️', '⛈️', '☀️', '🌈', '🌧️'], ['🚧', '🗑️', '🏖️', '🍹', '🦟'], ['😴', '🧺', '🌴', '🐚', '🚗'], ['🚽', '🅿️', '🌊', '🌊', '🗑️']];
const FENSTER = { r: [0, 2], c: [2, 3] }; // Reihen 1–3, Spalten 3–4
const VERGLEICH = [['🪞', 'Aussehen'], ['📝', 'Noten'], ['⚽', 'Sport'], ['👟', 'Kleidung'], ['❤️', 'Likes und Follower'], ['📱', 'Handy und Sachen']];
const POSTS = [
  ['💪', 'Ein Fitness-Star zeigt seinen Bauch: „Das schaffst du auch in zwei Wochen.“'], ['🐱', 'Ein Tierheim zeigt eine Katze, die ein Zuhause gefunden hat.'], ['💄', 'Ein Gesicht mit Filter: glatte Haut, riesige Augen.'],
  ['🛹', 'Ein Mädchen übt einen Skateboard-Trick und fällt lustig hin.'], ['🛍️', 'Jemand packt zehn teure Turnschuhe aus.'], ['🍰', 'Ein Rezept für einen einfachen Schoko-Kuchen.'],
  ['🛥️', 'Eine Familie auf einer Yacht: „Mein ganz normaler Dienstag.“'], ['🎸', 'Ein Junge spielt sein erstes Lied auf der Gitarre.'], ['🥗', '„Iss nur noch das, dann bist du endlich schlank!“'],
  ['🐕', 'Ein Hund spielt mit seinem Spiegelbild.'], ['📊', '„Wer ist schöner? Stimm ab!“ Zwei Fotos von Mädchen.'], ['🧑‍🏫', 'Eine Lehrerin erklärt einen Mathe-Trick in einer Minute.'],
];
const KOERPER = [['🙆', 'Streck dich ganz hoch zur Decke.'], ['🤸', 'Schüttel Arme und Beine aus.'], ['🦩', 'Steh 10 Sekunden auf einem Bein.'], ['🐇', 'Mach fünf kleine Hüpfer.'], ['🌬️', 'Steh still und spür deinen Atem.']];
const KOERPER_TEXT = [
  'Stellt euch hin, mit etwas Platz um euch. …',
  'Eins: Streck dich ganz hoch zur Decke. … Und lass los. Wo spürst du etwas? …',
  'Zwei: Schüttel Arme und Beine aus. … Und still. …',
  'Drei: Steh 10 Sekunden auf einem Bein. … Und wechseln. …',
  'Vier: fünf kleine Hüpfer. … Spür dein Herz. …',
  'Fünf: Steh ganz still. Spür deinen Atem. …',
  'Leg eine Hand auf den Bauch. Drei ruhige Atemzüge. …',
  'Sag deinem Körper in Gedanken: „Danke. Das hast du heute für mich getan.“',
];
const HILFE = [['🧑‍🏫', 'Klassenlehrerin oder Klassenlehrer', 'jeden Schultag'], ['🧡', 'SePAS in deiner Schule', 'Raum:'], ['👨‍👩‍👧', 'Jemand aus deiner Familie', 'oder eine andere Person, der du vertraust'], ['📞', 'Kinder- und Jugendtelefon 116 111', 'kostenlos und anonym'], ['💻', 'BEE SECURE Helpline 8002 1234', 'bei Problemen im Netz, kostenlos und anonym'], ['🚨', 'Notruf 112', 'bei Gefahr, sofort']];

// Fassung 6: zusätzliche Bausteine
const SW6_CSS = `
.wuerfel6 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.8mm; flex: none; }
.wuerfel6 > div { display: grid; grid-template-columns: 8mm 1fr; gap: 0 2mm; align-items: center; background: #fff; border: 0.4mm solid var(--km); border-radius: 3mm; padding: 1.6mm 2.4mm; }
.wuerfel6 .wz { grid-row: span 2; width: 8mm; height: 8mm; border-radius: 2mm; background: var(--k); color: #fff; display: grid; place-items: center; font: 700 11pt 'Bricolage'; }
.wuerfel6 b { font: 700 10pt 'Bricolage'; color: var(--k); display: flex; gap: 1.2mm; align-items: center; }
.wuerfel6 b .e { font-size: 11pt; }
.wuerfel6 p { font-size: 8.6pt; line-height: 1.25; }
table.beob td.c3 { width: 21mm; }
.beweis { border: 0.6mm solid var(--k); border-radius: 4mm; padding: 3mm 4mm; display: grid; gap: 1.5mm; flex: none; }
.beweis h3 { font-size: 12.5pt; color: var(--k); display: flex; gap: 2mm; align-items: center; }
.beweis .satz { font-size: 10.5pt; }
.umschreiben { display: grid; flex: none; }
.umschreiben > div { display: grid; grid-template-columns: 7mm 40mm 44mm 1fr; gap: 2mm; align-items: end; border-bottom: 0.3mm solid var(--linie); padding: 1.4mm 0; font-size: 9.8pt; }
.umschreiben .e { font-size: 13pt; } .umschreiben s { color: #9b2448; font-weight: 700; text-decoration: line-through 0.3mm; }
.umschreiben .l { border-bottom: 0.35mm solid var(--k); height: 8mm; }
.skala5 { display: flex; align-items: center; gap: 2.5mm; flex: none; font-size: 10.5pt; flex-wrap: wrap; }
.skala5 b { color: var(--k); }
.skala5 i { width: 6.5mm; height: 6.5mm; border-radius: 50%; border: 0.45mm solid var(--k); display: inline-grid; place-items: center; font: 700 8pt 'Bricolage'; font-style: normal; color: var(--leise); }
.zeit3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.zeit3 > div { border-radius: 3.5mm; background: var(--kz); padding: 2.4mm 3mm; display: grid; gap: 1.4mm; font-size: 9.6pt; }
.zeit3 b { font: 700 10.5pt/1.15 'Bricolage'; color: var(--k); display: flex; gap: 1.5mm; align-items: center; }
.zeit3 .kr { display: flex; gap: 2.5mm; } .zeit3 .kr span { display: inline-flex; gap: 1mm; align-items: center; } .zeit3 .kr i { width: 4.4mm; height: 4.4mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; display: inline-block; }
.farbwahl { display: flex; gap: 4mm; align-items: center; } .farbwahl span { display: inline-flex; gap: 1.2mm; align-items: center; font-weight: 700; }
.farbwahl i { width: 5mm; height: 5mm; border-radius: 50%; border: 0.45mm solid var(--k); display: inline-block; }
`;
const MAT6_CSS = `
.wnetz { flex: 1; display: grid; place-items: center; }
.wnetz-raster { position: relative; width: 180mm; height: 135mm; }
.wfl { position: absolute; width: 45mm; height: 45mm; border: 0.5mm solid var(--k); background: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.5mm; text-align: center; padding: 3mm; }
.wfl .zahl { position: absolute; top: 2mm; left: 2.5mm; font: 700 10pt 'Bricolage'; color: var(--k); }
.wfl .e { font-family: 'Noto Color Emoji'; font-size: 26pt; line-height: 1; }
.wfl b { font: 700 12pt 'Bricolage'; color: var(--k); }
.wfl small { font-size: 7.5pt; color: var(--leise); line-height: 1.2; }
.lasche { position: absolute; background: #eef1f6; border: 0.3mm dashed #8f9a94; }
.schild2 { flex: 1; display: flex; flex-direction: column; }
.schild2 > div { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4mm; text-align: center; border-bottom: 0.4mm dashed #8f9a94; padding: 8mm; }
.schild2 > div:last-child { border-bottom: 0; }
.schild2 .e { font-family: 'Noto Color Emoji'; font-size: 66pt; line-height: 1; }
.schild2 h1 { font-size: 44pt; }
.schild2 p { font-size: 15pt; max-width: 160mm; color: #5b6474; }
.mhinweis { text-align: center; font-size: 9.5pt; color: #5b6474; flex: none; }
.mfrei { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.karte .s b { color: inherit; }
`;

// ---------------------------------------------------------------- Stil nur für dieses Heft
const SW_CSS = `
table.beob { width: 100%; border-collapse: collapse; flex: none; }
table.beob th { font: 700 8pt/1.15 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; vertical-align: bottom; }
table.beob th .e { display: block; font-size: 12pt; }
table.beob td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1.5mm; font-size: 10.3pt; }
table.beob td.c { text-align: center; width: 17mm; } table.beob td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
table.beob td.z { text-align: center; width: 26mm; } table.beob td.z i { display: inline-block; width: 18mm; height: 8mm; border: 0.45mm solid var(--k); border-radius: 2mm; }
table.beob td .nr { font: 700 9pt 'Bricolage'; color: var(--k); margin-right: 1.5mm; }
table.beob.fett td { font-weight: 700; }
.kreis3 { display: flex; flex-wrap: wrap; gap: 2mm; flex: none; }
.kreis3 span { border: 0.4mm solid var(--km); border-radius: 99px; padding: 1.2mm 3.6mm; font-weight: 700; font-size: 10.5pt; }
.mass2 { display: grid; gap: 2mm 4mm; align-items: center; background: var(--kz); border-radius: 3.5mm; padding: 3mm 4mm; flex: none; }
.mass2 .k { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .05em; text-align: center; }
.mass2 b { font: 700 11pt 'Bricolage'; } .mass2 .e { font-size: 14pt; }
.mass2 .z { display: flex; align-items: center; gap: 2mm; justify-content: center; font-size: 10pt; color: var(--leise); }
.mass2 .z i { width: 16mm; height: 9mm; border: 0.45mm solid var(--k); border-radius: 2mm; background: #fff; display: inline-block; }
.stufen { display: grid; gap: 2.5mm; flex: none; }
.stufen > div { border-radius: 3.5mm; padding: 2.6mm 3mm; display: grid; gap: 1mm; color: #fff; align-content: start; }
.stufen .sn { font: 700 18pt/1 'Bricolage'; opacity: .85; } .stufen .e { font-size: 15pt; }
.stufen b { font: 700 11pt/1.15 'Bricolage'; } .stufen .bsp { font-size: 9.3pt; background: rgba(255,255,255,.2); border-radius: 2mm; padding: 1mm 1.5mm; }
.wetter { display: flex; justify-content: center; align-items: center; gap: 5mm; font-family: 'Noto Color Emoji'; font-size: 20pt; flex: none; }
.wetter .berg { font-size: 40pt; }
.paare { display: grid; gap: 1.5mm; flex: none; }
.paare > div { display: grid; grid-template-columns: 8mm 1fr 1fr 1fr; gap: 2mm; align-items: center; border-bottom: 0.3mm solid var(--linie); padding: 1.2mm 0; font-size: 10pt; }
.paare .e { font-size: 13pt; } .paare span.o { border: 0.4mm solid var(--km); border-radius: 99px; padding: 1mm 3mm; font-weight: 700; text-align: center; }
.merk { background: var(--k); color: #fff; border-radius: 3.5mm; padding: 2.5mm 4mm; font: 700 12.5pt 'Bricolage'; text-align: center; flex: none; }
.drei { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.drei > div { border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; gap: 1mm; align-content: start; background: var(--kz); font-size: 9.8pt; }
.drei b { font: 700 11.5pt 'Bricolage'; color: var(--k); } .drei .e { font-size: 15pt; }
.seiten2 { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.seiten2 > div { border-radius: 3.5mm; padding: 2.5mm 3.5mm; display: grid; gap: 1mm; }
.seiten2 b { font: 700 12.5pt 'Bricolage'; } .seiten2 span { font-size: 10pt; }
.leiter { display: grid; grid-template-columns: 60mm 1fr; gap: 5mm; align-items: center; flex: none; }
.leiter > svg { width: 100%; height: auto; }
.ampel3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.ampel3 > div { border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; gap: 1.2mm; align-content: start; font-size: 9.8pt; border: 0.5mm solid; }
.ampel3 b { font: 700 12pt 'Bricolage'; } .ampel3 .e { font-size: 15pt; }
.ampel3 span.o { display: flex; gap: 1.5mm; align-items: flex-start; } .ampel3 span.o i { flex: none; width: 4.6mm; height: 4.6mm; border: 0.45mm solid currentColor; border-radius: 1.2mm; margin-top: .3mm; }
.atemtakt { display: grid; grid-template-columns: 4fr 6fr; gap: 2mm; flex: none; }
.atemtakt > div { border-radius: 3mm; padding: 2mm 3mm; display: grid; gap: 1.2mm; }
.atemtakt b { font: 700 11pt 'Bricolage'; }
.atemtakt .z { display: flex; gap: 1.5mm; } .atemtakt .z span { flex: 1; height: 8mm; border-radius: 2mm; display: grid; place-items: center; font: 700 11pt 'Bricolage'; background: rgba(255,255,255,.75); }
.lab-zeile { display: grid; grid-template-columns: 58mm 1fr; gap: 5mm; align-items: center; flex: none; }
.lab-zeile > svg { width: 100%; height: auto; }
.gesten { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.gesten > div { border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; gap: 1mm; color: #fff; align-content: start; }
.gesten .e { font-size: 17pt; } .gesten b { font: 700 11.5pt/1.1 'Bricolage'; } .gesten span.t { font-size: 9.3pt; }
.strand { display: grid; grid-template-columns: repeat(5, 1fr); width: 125mm; align-self: center; border: 0.6mm solid var(--k); border-radius: 2mm; overflow: hidden; flex: none; }
.strand span { aspect-ratio: 1.5; display: grid; place-items: center; font-family: 'Noto Color Emoji'; font-size: 14pt; border-right: 0.3mm solid var(--km); border-bottom: 0.3mm solid var(--km); }
.post6 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.6mm 3mm; flex: none; }
.post6 > div { display: grid; grid-template-columns: 8mm 1fr 8mm 8mm; gap: 1.5mm; align-items: center; border-bottom: 0.3mm solid var(--linie); padding: 1mm 0; font-size: 9.4pt; }
.post6 .e { font-size: 13pt; } .post6 i { width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; justify-self: center; }
.post6 .kopf { font: 700 8pt 'Bricolage'; color: var(--k); text-align: center; border: 0; }
.koerper5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; flex: none; }
.koerper5 > div { border-radius: 3.5mm; padding: 2.5mm 2mm; display: grid; justify-items: center; text-align: center; gap: .8mm; background: var(--kz); font-size: 9.3pt; }
.koerper5 .e { font-size: 18pt; } .koerper5 .n { font: 700 14pt/1 'Bricolage'; color: var(--k); }
.hilfe-leiste { display: flex; flex-wrap: wrap; align-items: center; gap: 1.5mm 4mm; border: 0.45mm solid var(--k); border-radius: 3mm; padding: 2mm 3.5mm; font-size: 9.8pt; flex: none; }
.hilfe-leiste b { color: var(--k); font-family: 'Bricolage'; }
.hilfe-leiste span { display: inline-flex; gap: 1.2mm; align-items: center; font-weight: 700; }
.hilfeseite { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.hilfeseite > div { display: grid; grid-template-columns: 11mm 1fr; gap: 2.5mm; align-items: center; border: 0.5mm solid var(--km); border-radius: 4mm; padding: 2.5mm 3mm; }
.hilfeseite .e { font-size: 20pt; text-align: center; } .hilfeseite b { font: 700 11.5pt 'Bricolage'; color: var(--k); display: block; } .hilfeseite span.t { font-size: 9.5pt; color: var(--leise); }
.hilfeseite .l { display: inline-block; width: 30mm; border-bottom: 0.3mm solid var(--linie); height: 5mm; vertical-align: bottom; }
.blick { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.blick > div { border-radius: 4mm; padding: 3mm 4mm; display: grid; gap: 1.2mm; align-content: start; }
.blick .kn { font: 700 8.5pt 'Bricolage'; letter-spacing: .1em; text-transform: uppercase; } .blick b { font: 700 13pt/1.15 'Bricolage'; } .blick span.t { font-size: 10pt; }
.nie { background: var(--k); color: #fff; border-radius: 5mm; padding: 5mm 6mm; text-align: center; font: 700 19pt/1.2 'Bricolage'; flex: none; }
.nie span { display: block; font: 400 11.5pt 'Atkinson'; opacity: .92; margin-top: 1.5mm; }
`;

// ---------------------------------------------------------------- Grafiken
// Leiter mit fünf leeren Stufen zum Bemalen (unten leicht, oben schwer)
function leiterSvg() {
  let s = '<svg viewBox="0 0 120 150"><line x1="22" y1="4" x2="22" y2="146" stroke="#0e8a73" stroke-width="2.4" stroke-linecap="round"/><line x1="98" y1="4" x2="98" y2="146" stroke="#0e8a73" stroke-width="2.4" stroke-linecap="round"/>';
  for (let i = 0; i < 5; i++) {
    const y = 132 - i * 28;
    s += `<rect x="22" y="${y - 9}" width="76" height="18" rx="3" fill="#fff" stroke="#0e8a73" stroke-width="1.2" stroke-dasharray="2.5 1.6"/><circle cx="10" cy="${y}" r="6" fill="#0e8a73"/><text x="10" y="${y + 2.6}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="7.5" fill="#fff">${i + 1}</text>`;
  }
  s += `<text x="110" y="136" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="6" fill="#5b6474">leicht</text><text x="110" y="24" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="6" fill="#5b6474">schwer</text>`;
  return s + '</svg>';
}
// Labyrinth: 4 × 5 Felder; mit weg: geheime Karte für die Spielleitung
function labyrinthSvg(weg = null, farbe = '#e08a0b', gross = false) {
  const z = 22, W = 4 * z + 8, H = 5 * z + 22;
  let s = `<svg viewBox="0 0 ${W} ${H}">`;
  for (let r = 1; r <= 5; r++) for (let c = 1; c <= 4; c++) {
    const i = weg ? weg.findIndex(([rr, cc]) => rr === r && cc === c) : -1;
    s += `<rect x="${4 + (c - 1) * z}" y="${4 + (r - 1) * z}" width="${z - 2}" height="${z - 2}" rx="2.5" fill="${i >= 0 ? farbe : '#fff'}" stroke="${farbe}" stroke-width="${gross ? 0.8 : 1}"/>`;
    if (i >= 0) s += `<text x="${4 + (c - 1) * z + (z - 2) / 2}" y="${4 + (r - 1) * z + (z - 2) / 2 + 3.5}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="10" fill="#fff">${i + 1}</text>`;
  }
  s += `<text x="${W / 2}" y="${H - 6}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="8" fill="${farbe}">▲ Start: hier unten</text>`;
  return s + '</svg>';
}
// Der „Profi-Stern“: am Computer gemacht, mit Farbverlauf und Glanz
function profiSternSvg() {
  const pkt = (r1, r2, n = 5) => Array.from({ length: 2 * n }, (_, i) => { const a = (Math.PI / n) * i - Math.PI / 2, r = i % 2 ? r2 : r1; return `${(100 + r * Math.cos(a)).toFixed(2)},${(100 + r * Math.sin(a)).toFixed(2)}`; }).join(' ');
  return `<svg viewBox="0 0 200 200"><defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".55" stop-color="#f5a623"/><stop offset="1" stop-color="#e0640b"/></linearGradient><radialGradient id="sh" cx=".38" cy=".3" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <polygon points="${pkt(92, 38)}" fill="url(#sg)" stroke="#b8520a" stroke-width="2.5" stroke-linejoin="round"/><polygon points="${pkt(92, 38)}" fill="url(#sh)"/><polygon points="${pkt(70, 29)}" fill="none" stroke="#fff6cf" stroke-width="1.2" stroke-linejoin="round" opacity=".8"/>
    ${[[30, 36, 7], [168, 46, 5], [160, 162, 8], [40, 160, 4]].map(([x, y, r]) => `<path d="M${x} ${y - r} L${x + r * 0.25} ${y - r * 0.25} L${x + r} ${y} L${x + r * 0.25} ${y + r * 0.25} L${x} ${y + r} L${x - r * 0.25} ${y + r * 0.25} L${x - r} ${y} L${x - r * 0.25} ${y - r * 0.25} Z" fill="#f5a623"/>`).join('')}</svg>`;
}

// ---------------------------------------------------------------- kleine Bausteine
const hilfeLeiste = () => `<div class="hilfe-leiste"><b>Hilfe:</b><span><span class="e">🧑‍🏫</span>Klassenlehrer/in</span><span><span class="e">🧡</span>SePAS</span><span><span class="e">📞</span>116 111</span><span><span class="e">💻</span>BEE SECURE 8002 1234</span></div>`;
const kreisEin = (l) => `<div class="kreis3">${l.map((x) => `<span>${esc(x)}</span>`).join('')}</div>`;
const kreuzTabelle = (links, spalten, zeilen, { nummer = true, fett = false } = {}) => `<table class="beob${fett ? ' fett' : ''}"><thead><tr><th style="text-align:left">${links}</th>${spalten.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
  ${zeilen.map((z, i) => `<tr><td>${nummer ? `<span class="nr">${i + 1}</span>` : ''}${esc(z)}</td>${spalten.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}</tbody></table>`;
const stufen = (l, farben) => `<div class="stufen" style="grid-template-columns:repeat(${l.length},1fr)">${l.map(([e, t, b], i) => `<div style="background:${farben[i]}"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b>${b ? `<span class="bsp">${esc(b)}</span>` : ''}</div>`).join('')}</div>`;
const atemtakt = () => `<div class="atemtakt"><div style="background:#fdf0d8;color:#a35f00"><b>einatmen durch die Nase</b><div class="z">${[1, 2, 3, 4].map((n) => `<span>${n}</span>`).join('')}</div></div><div style="background:#dcf2ec;color:#0b6b59"><b>ausatmen durch den Mund</b><div class="z">${[1, 2, 3, 4, 5, 6].map((n) => `<span>${n}</span>`).join('')}</div></div></div>`;
const strandRaster = (fenster = false) => `<div class="strand">${STRAND.map((reihe, r) => reihe.map((e, c) => { const drin = r >= FENSTER.r[0] && r <= FENSTER.r[1] && c >= FENSTER.c[0] && c <= FENSTER.c[1]; return `<span style="${fenster && drin ? 'background:#fdf0d8' : ''}">${e}</span>`; }).join('')).join('')}</div>`;

// ---------------------------------------------------------------- Heft
function heft() {
  zuruecksetzen(); NEU = {};
  const s = [];
  s.push(deckel('Meine guten Seiten, Mut im Alltag, aus Fehlern lernen und die Bilder im Netz', [['t:u-mia', 80], ['i:u-yusuf', 82], ['t:u-nele', 60], ['d:u-noah', 80], ['i:u-jana', 80], ['a:u-finn', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, merk('k1') + 'Selbstwert ist das Gefühl: Ich bin okay, so wie ich bin. Er ist wie ein fester Boden unter deinen Füßen. Mit einem festen Boden wirft dich ein schlechter Tag nicht gleich um. In diesem Kapitel testest du, wie gut du auf weichem und auf festem Boden stehst. Du findest heraus, was wackelt und was bleibt, und zeigst leise Stärken auf sechs Arten.', [
    ['1.1', 'Das Wackel-Experiment', meta(['uhr', '15 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
    ['1.2', 'Wackelt oder bleibt?', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['1.3', 'Der Stärken-Würfel und mein Stärken-Beweis', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'], ['allein', 'allein'])],
    ['1.4', 'Wie ein Berg und die Freund-Frage', meta(['uhr', '20 Min'], ['allein', 'allein'])],
  ], 'Was ist gut an mir, auch an schlechten Tagen?', 'd:k4-kopf'));

  s.push(seite(1, `${merk('wackel')}
    ${ueb('1.1', 'Das Wackel-Experiment', meta(['uhr', '15 Min'], ['paar', 'zu zweit'], ['raum', 'Raum']))}
    <p class="lead">Wie lange kannst du auf einem Bein stehen? Einmal auf weichem Boden, einmal auf festem Boden. Probiert es aus.</p>
    ${vorhersage('Wo stehst du länger auf einem Bein?', ['auf der Jacke', 'auf dem Boden', 'gleich lang'])}
    ${aktion('paar', 'So geht das Experiment', ['Falte deine Jacke zweimal und leg sie auf den Boden. Stell dich mit einem Fuß darauf.', 'Heb den anderen Fuß. B misst die Zeit, bis der Fuß den Boden berührt. Höchstens 60 Sekunden.', 'Jetzt das Gleiche ohne Jacke, auf festem Boden. Dann tauscht ihr. Zu dritt misst eine Person.'])}
    ${regel('Stellt euch neben eine Wand oder einen Tisch. Dann kannst du dich festhalten, wenn du kippst.')}
    <div class="mass2" style="grid-template-columns:auto 1fr 1fr">
      <span></span><span class="k">ich</span><span class="k">mein Partner</span>
      <span><span class="e">🧥</span> <b>weicher Boden</b></span><span class="z"><i></i>Sek.</span><span class="z"><i></i>Sek.</span>
      <span><span class="e">⛰️</span> <b>fester Boden</b></span><span class="z"><i></i>Sek.</span><span class="z"><i></i>Sek.</span>
      <span><span class="e">🙈</span> <b>fester Boden, Augen zu</b></span><span class="z"><i></i>Sek.</span><span class="z"><i></i>Sek.</span>
    </div>
    <p class="klein">Die dritte Zeile ist für Schnelle: auf festem Boden mit geschlossenen Augen.</p>
    ${ankreuzen('Auf festem Boden war es für mich:', ['leichter', 'gleich', 'schwerer'])}
    ${teil('!', 'Was gibt dir an einem schlechten Tag festen Boden? Kreuz an.')}
    ${tickliste([['👫', 'Freunde'], ['👨‍👩‍👧', 'meine Familie'], ['🎵', 'Musik'], ['⚽', 'Sport'], ['🐾', 'ein Tier'], ['💤', 'gut schlafen']], 3)}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 50mm">
      ${wissen('Auf festem Boden stehst du sicherer. Selbstwert ist wie ein fester Boden: das Gefühl „Ich bin okay, so wie ich bin“. Dann wirft dich ein schlechter Tag nicht gleich um. Du bist mehr als ein schlechter Tag.')}
      ${peep('k:k2-sport', 40)}
    </div>
  `));

  // 1.2 Fassung 6: dritte Position „kommt drauf an“ und Wechsel-Fragen, damit die Antworten nicht sofort klar sind
  s.push(seite(1, `${merk('wackeltabelle')}
    ${ueb('1.2', 'Wackelt oder bleibt?', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Manches ändert sich jeden Tag. Anderes gehört fest zu dir. Und manches liegt dazwischen. Zeig mit dem Körper, was du denkst.</p>
    <div class="drei">
      <div style="background:#fbe3ea"><b style="color:#9b2448">🦩 Wackelt</b><span>Es ändert sich ständig. Steh auf einem Bein und wackle.</span></div>
      <div style="background:#fdf0d8"><b style="color:#a35f00">🦶 Kommt drauf an</b><span>Mal so, mal so. Stell dich auf die Zehenspitzen.</span></div>
      <div style="background:#dcf2ec"><b style="color:#0b6b59">⛰️ Bleibt</b><span>Es gehört fest zu dir. Steh fest auf beiden Füßen.</span></div>
    </div>
    ${aktion('raum', 'So geht es', ['Alle stehen. Eine Person liest eine Zeile vor.', 'Auf „Los!“ zeigt jeder seine Haltung. Steht ihr verschieden? Dann erklärt euch.', 'Bei ↺ stellt eure Lehrerin oder euer Lehrer eine Wechsel-Frage. Wer jetzt anders denkt, wechselt die Haltung.', 'Kreuz danach in der Tabelle an.'])}
    <table class="beob"><thead><tr><th style="text-align:left">Das hier …</th><th><span class="e">🦩</span>wackelt</th><th><span class="e">🦶</span>kommt drauf an</th><th><span class="e">⛰️</span>bleibt</th></tr></thead><tbody>
      ${WACKEL.map(([t, , w], i) => `<tr><td><span class="nr">${i + 1}</span>${esc(t)}${w ? ' <b style="color:var(--k)">↺</b>' : ''}</td><td class="c"><i></i></td><td class="c c3"><i></i></td><td class="c"><i></i></td></tr>`).join('')}
    </tbody></table>
    <div class="merk">Was ich tue, ist nicht dasselbe wie wer ich bin.</div>
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 58mm">
      ${wissen('Noten, Follower und Aussehen ändern sich jeden Tag. Darauf kann man keinen festen Boden bauen. Wie du mit anderen umgehst und was dir wichtig ist, trägt besser. Es bleibt, auch wenn ein Tag schlecht läuft.')}
      ${sprecher(peep('t:k3-kopf', 40), 'Schlechte Note. Ich bin trotzdem ich.', 18)}
    </div>
  `));

  // 1.3 Fassung 6: Stärken-Würfel (sechs Arten statt nur Pantomime), klappt zu dritt
  s.push(seite(1, `${merk('leise')}
    ${ueb('1.3', 'Der Stärken-Würfel', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Manche Stärken sieht man sofort: schnell laufen, gut singen. Viele Stärken sind leise: zuhören, trösten, geduldig sein. Ihr zeigt leise Stärken, die anderen raten. ${mat(M.staerken, M.wuerfel)}</p>
    ${aktion('karten', 'So geht das Spiel', ['Die Stärken-Karten liegen verdeckt auf dem Tisch. Wer dran ist, zieht eine Karte und würfelt.', 'Der Würfel sagt, <b>wie</b> du die Stärke zeigst. Die anderen raten.', 'Wer richtig rät, ist als Nächstes dran. Die Karte kommt offen in die Mitte.', 'Seid ihr zu dritt? Eure Lehrerin oder euer Lehrer spielt mit.'])}
    <div class="wuerfel6">${WUERFEL.map(([e, t, b], i) => `<div><span class="wz">${i + 1}</span><b><span class="e">${e}</span>${t}</b><p>${b}</p></div>`).join('')}</div>
    <div class="teil"><b>!</b> Die leisen Stärken im Spiel</div>
    <div class="kraster" style="grid-template-columns:repeat(4,minmax(0,1fr))">${LEISE.map(([e, t]) => `<div><span class="e">${e}</span><span>${esc(t)}</span><i></i></div>`).join('')}</div>
    <p class="klein">Mach ein Häkchen bei jeder Stärke, die ihr erraten habt.</p>
    ${ankreuzen('Am schwersten zu zeigen war:', ['Pantomime', 'Statue', 'Zeichnen', 'Erklären', 'Szene', 'Ja oder Nein']).replace('class="ankreuzen"', 'class="ankreuzen umbruch"')}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 56mm">
      ${wissen('Leise Stärken zählen genauso. Oft merken andere sie zuerst. Freundlichkeit, Ehrlichkeit und Geduld gehören zu den Stärken, die einen Menschen ausmachen.')}
      ${sprecher(peep('i:k3-raten', 40), 'Zuhören? Mit Ja und Nein war das schwer!', 18)}
    </div>
  `));

  // 1.3 Fassung 6: Stärken-Beweis (konkreter Moment) statt sich selbst malen
  s.push(seite(1, `${merk('beweis')}
    ${ueb('1.3', 'Mein Stärken-Beweis', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    ${teil(1, 'Diese leisen Stärken habe ich. Kreuz drei an.')}
    <div class="kraster" style="grid-template-columns:repeat(3,minmax(0,1fr))">${LEISE.map(([e, t]) => `<div><span class="e">${e}</span><span>${esc(t)}</span><i></i></div>`).join('')}</div>
    ${teil(2, 'Der Beweis: Wann hast du eine davon zuletzt gezeigt? Erinnere dich an einen echten Moment.')}
    <div class="beweis"><h3>${ic('stern')} Mein Stärken-Beweis</h3>
      <div class="satz"><span>Meine Stärke:</span><span class="l"></span></div>
      <div class="satz"><span>Wann und wo?</span><span class="l"></span></div>
      <div class="satz"><span>Was habe ich gemacht?</span><span class="l"></span></div>
      <div class="satz"><span class="l"></span></div>
      <div class="satz"><span>Wer hat es gemerkt?</span><span class="l"></span></div>
      <p class="klein">Niemand hat es gemerkt? Das ist normal bei leisen Stärken. Sie zählen trotzdem.</p></div>
    ${teil(3, 'Und morgen? Wo könntest du diese Stärke wieder zeigen?')}
    <div class="satz"><span>Morgen kann ich</span><span class="l"></span></div>
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 50mm">
      ${wissen('Ein Beweis ist stärker als ein Gefühl. An schlechten Tagen denkt man schnell: „Ich kann gar nichts.“ Dann hilft dein Beweis: Ich habe es schon einmal gezeigt.')}
      ${peep('i:k1-ende', 46)}
    </div>
  `));

  // 1.4 Fassung 6: Freund-Frage zum Umschreiben (statt den „richtigen“ Satz einzukreisen) und ehrliche Skala
  s.push(seite(1, `${merk('berg')}
    ${ueb('1.4', 'Wie ein Berg', meta(['uhr', '20 Min'], ['allein', 'allein']))}
    <p class="lead">Ein Berg steht fest. Um ihn herum wechselt das Wetter: Regen, Wind, Sonne. Der Berg bleibt. Deine Lehrerin oder dein Lehrer liest eine kurze Übung vor.</p>
    <div class="zwei" style="grid-template-columns:1fr 38mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Stell dich hin. Füße hüftbreit, Knie locker, Arme hängen.', 'Spür deine Füße auf dem Boden. Stell dir vor: Du bist ein Berg.', 'Um dich herum wechselt das Wetter. Der Berg bleibt.', 'Sag dir in Gedanken: „Ich bin mehr als ein schlechter Tag.“'])}
      <div class="wetter" style="flex-direction:column;gap:1mm"><span>🌧️ 🌬️</span><span class="berg">⛰️</span><span>⛈️ ☀️</span></div>
    </div>
    ${ankreuzen('Nach der Übung fühle ich mich:', ['fester', 'gleich', 'wackeliger'])}
    ${teil('!', 'Die Freund-Frage: Was würdest du einem Freund sagen? Schreib den strengen Satz freundlich um.')}
    <div class="umschreiben">${FREUND.map(([e, t, streng]) => `<div><span class="e">${e}</span><span>${esc(t)}</span><s>${esc(streng)}</s><span class="l"></span></div>`).join('')}</div>
    <div class="skala5"><b>Ehrlich: So rede ich meistens mit mir.</b><span>streng</span>${[1, 2, 3, 4, 5].map((n) => `<i>${n}</i>`).join('')}<span>freundlich</span></div>
    <div class="merk">Merken, Freund fragen, freundlich sagen.</div>
    <div style="flex:1"></div>
    ${check(['Ich weiß: Mein Wert hängt nicht an Noten, Likes oder Aussehen.', 'Ich kenne leise Stärken von mir und habe einen Beweis.', 'Ich kann mit mir reden wie mit einem Freund.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, merk('k2') + 'Mut heißt nicht, keine Angst zu haben. Mut heißt: Angst haben und es trotzdem tun. In diesem Kapitel misst du, was mit deinem Herzklopfen passiert, wenn du etwas dreimal tust. Ihr unterscheidet Mut und Leichtsinn, legt Mut-Leitern auf den Boden und jeder wagt eine kleine Mut-Probe.', [
    ['2.1', 'Das Dreimal-Experiment', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['2.2', 'Mut oder Leichtsinn?', meta(['uhr', '18 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['2.3', 'Die Mut-Leiter', meta(['uhr', '35 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['2.4', 'Atmen, wählen, tun', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
  ], 'Was ist Mut, und wo brauche ich ihn?', 'u:k4-kopf'));

  s.push(seite(2, `${merk('dreimal')}
    ${ueb('2.1', 'Das Dreimal-Experiment', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Vor anderen laut etwas sagen: Da klopft bei vielen das Herz. Was passiert mit dem Herzklopfen, wenn du es dreimal machst?</p>
    ${vorhersage('Beim dritten Mal ist mein Herzklopfen …', ['größer', 'gleich', 'kleiner'])}
    ${aktion('gruppe', 'So geht das Experiment', ['Ihr sitzt zusammen am Tisch. Eure Lehrerin oder euer Lehrer macht mit.', 'Vor jeder Runde trägst du ein: Wie stark klopft dein Herz? 0 heißt gar nicht, 10 heißt sehr stark.', 'Dann steht jede Person auf, sagt laut den Satz der Runde und setzt sich wieder.', 'Drei Runden, immer mit einem neuen Satz.'])}
    <table class="beob fett"><thead><tr><th style="text-align:left">Runde</th><th>Herzklopfen vorher<br>(0 bis 10)</th></tr></thead><tbody>
      ${RUNDEN_SATZ.map(([e, t], i) => `<tr><td><span class="nr">${i + 1}</span><span class="e" style="font-family:'Noto Color Emoji'">${e}</span> „${esc(t)}“</td><td class="z"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${ankreuzen('Mein Herzklopfen ist von Runde 1 bis Runde 3:', ['kleiner geworden', 'gleich geblieben', 'größer geworden'])}
    ${wissen('Beim ersten Mal ist das Herzklopfen oft am stärksten. Mit jedem Mal wird es meist kleiner. Dein Körper lernt: Das ist nicht gefährlich. Wer ausweicht, lernt das nie. Darum: Vermeiden hilft kurz. Üben hilft lange.')}
    ${teil('!', 'Wo weichst du aus? Was wäre dort deine Runde 1?')}
    <div class="satz"><span>Ich weiche aus bei</span><span class="l"></span></div>
    <div class="satz"><span>Meine Runde 1 wäre:</span><span class="l"></span></div>
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('d:k2-publikum', 38), 'Mein Herz klopft so laut!', 18)}
      ${sprecher(peep('d:k4-mut', 38), 'Beim dritten Mal ging es leichter.', 18)}
    </div>
  `));

  // 2.2 Fassung 6: echte Grauzonen und dritte Position, Wechsel-Fragen für die Lehrperson
  s.push(seite(2, `${merk('mutleicht')}
    ${ueb('2.2', 'Mut oder Leichtsinn?', meta(['uhr', '18 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Nicht alles, was nach Mut aussieht, ist Mut. Und manches ist beides. Im Raum hängen drei Schilder. Wohin gehst du? ${mat(M.schilder)}</p>
    <div class="drei">
      <div style="background:#dcf2ec"><b style="color:#0b6b59">🦁 Mut</b><span>Es hat einen guten Grund. Es tut dir oder anderen gut.</span></div>
      <div style="background:#fdf0d8"><b style="color:#a35f00">🤔 Kommt drauf an</b><span>Ein guter Grund, aber auch ein Risiko.</span></div>
      <div style="background:#fbe3ea"><b style="color:#9b2448">🎲 Leichtsinn</b><span>Es soll nur beeindrucken. Es bringt dich oder andere in Gefahr.</span></div>
    </div>
    ${aktion('raum', 'So geht es', ['Eine Person liest eine Szene vor. Jeder geht zu einem Schild.', 'Jede Person sagt einen Satz: Warum stehe ich hier?', 'Bei ↺ stellt eure Lehrerin oder euer Lehrer eine Wechsel-Frage. Wer jetzt anders denkt, wechselt.', 'Kreuz danach in der Tabelle an.'])}
    <table class="beob"><thead><tr><th style="text-align:left">Szene</th><th><span class="e">🦁</span>Mut</th><th><span class="e">🤔</span>kommt drauf an</th><th><span class="e">🎲</span>Leichtsinn</th></tr></thead><tbody>
      ${MUT_LEICHT.map(([t, , w], i) => `<tr><td><span class="nr">${i + 1}</span>${esc(t)}${w ? ' <b style="color:var(--k)">↺</b>' : ''}</td><td class="c"><i></i></td><td class="c c3"><i></i></td><td class="c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${regel('Frag dich vorher: Wofür tue ich das? Und für wen? Mut hat einen guten Grund.')}
    ${wissen('Mut braucht Angst. Ohne Angst wäre es einfach nur leicht. Leichtsinn sieht oft cool aus, aber er hat kein gutes Ziel. Und ein Nein zu einer gefährlichen Mutprobe ist auch Mut.')}
  `));

  // 2.3 Fassung 6: Leitern auf Zeit (gegen den eigenen Rekord, keine anderen Gruppen nötig)
  s.push(seite(2, `${merk('leiter')}
    ${ueb('2.3', 'Die Mut-Leiter', meta(['uhr', '35 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Eine schwere Sache schafft man nicht mit einem großen Sprung, aber mit kleinen Stufen. Unten ist es leicht, oben schwer. Erst wenn eine Stufe leicht geworden ist, gehst du eine höher. ${mat(M.leitern)}</p>
    ${teil('1', 'In der Gruppe: Legt drei Mut-Leitern auf den Boden. Werdet ihr schneller?')}
    ${aktion('karten', 'So geht es', ['Nehmt die Ziel-Karte A und ihre fünf Stufen. Die Stufen sind gemischt.', 'Legt die Stufen als Leiter auf den Boden: unten die leichteste, oben die schwerste. Eine Person stoppt die Zeit.', 'Eine Person geht die Leiter hoch und liest jede Stufe laut vor. Eure Lehrerin oder euer Lehrer prüft.', 'Dann Leiter B und Leiter C.'])}
    <div class="zeit3">${LEITERN.map(([e, t], j) => `<div><b><span class="e" style="font-family:'Noto Color Emoji'">${e}</span>${'ABC'[j]} · ${t}</b>${'<span class="zahlkasten"><span>Zeit:</span><i style="width:16mm"></i><span>Sek.</span></span>'}<span class="kr">${['stimmt', 'fast', 'nein'].map((x) => `<span><i></i>${x}</span>`).join('')}</span></div>`).join('')}</div>
    ${teil('2', 'Allein: Meine eigene Mut-Leiter. Wähl ein Ziel. Schreib ein Stichwort auf jede Stufe.')}
    <div class="leiter">${leiterSvg()}<div style="display:grid;gap:2mm"><div class="kreis3">${LEITER_IDEEN.map(([e, t]) => `<span><span class="e" style="font-family:'Noto Color Emoji'">${e}</span> ${esc(t)}</span>`).join('')}</div><p class="klein">Kreis dein Ziel ein, oder nimm ein eigenes. Deine Leiter ist nur für dich. Niemand muss sie sehen.</p>
      <div class="satz"><span>Diese Woche probiere ich Stufe</span><span class="l" style="flex:0 0 14mm"></span></div>
      ${wissen('Klein anfangen, Stufe für Stufe. Bleib auf einer Stufe, bis sie sich leicht anfühlt. Dann nimm die nächste.')}</div></div>
  `));

  // 2.4 Fassung 6: Herzklopfen vorher und nachher, Spielbericht statt Applaus
  s.push(seite(2, `${merk('probe')}
    ${ueb('2.4', 'Atmen, wählen, tun', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Jetzt wird es ernst, aber nur ein bisschen. Jede Person wagt eine kleine Mut-Probe vor der Gruppe. Du wählst selbst, wie schwer sie ist. ${mat(M.proben)}</p>
    ${aktion('herz', 'So geht es', ['Trag unten ein: Wie stark klopft dein Herz jetzt? (0 bis 10)', 'Steh auf, Füße fest auf den Boden, Hand aufs Herz. Atme 4 ein und 6 aus, dreimal.', 'Wähl eine Farbe: grün, gelb oder rot. Zieh eine Karte in dieser Farbe und mach die Probe.', 'Trag ein: Wie stark klopft dein Herz danach?'])}
    ${atemtakt()}
    <div class="ampel3">${PROBEN.map(([e, t, l], i) => `<div style="border-color:${['#0e8a73', '#e08a0b', '#d4446c'][i]};color:${['#0b6b59', '#a35f00', '#b23157'][i]}"><b><span class="e" style="font-family:'Noto Color Emoji'">${e}</span> ${t}</b><span class="o">z. B. ${esc(l[0])}</span></div>`).join('')}</div>
    <div class="mass2" style="grid-template-columns:auto 1fr auto 1fr">
      <span><b>Meine Farbe:</b></span><span class="farbwahl"><span><i style="background:#0e8a73"></i>grün</span><span><i style="background:#e08a0b"></i>gelb</span><span><i style="background:#d4446c"></i>rot</span></span><span></span><span></span>
      <span><b>Herzklopfen vorher:</b></span><span class="z" style="justify-content:flex-start"><i></i></span><span><b>nachher:</b></span><span class="z" style="justify-content:flex-start"><i></i></span>
    </div>
    ${teil('!', 'Spielbericht: Kreuz an, was stimmt.')}
    ${tickliste(MUTBERICHT.map((t) => ['', t]), 1).replace(/<span class="e"><\/span>/g, '')}
    <p class="klein">Jede Stufe zählt. Wer heute nur zuschauen kann, sagt: „Ich bin heute grün beim Zuschauen.“ Auch das ist okay.</p>
    <div style="flex:1"></div>
    ${check(['Ich weiß: Mut heißt, Angst haben und es trotzdem tun.', 'Ich kann eine Mut-Leiter bauen.', 'Ich kann Mut und Leichtsinn unterscheiden, auch wenn es knifflig ist.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, merk('k3') + 'Jeder Mensch macht Fehler, jeden Tag. Ein Fehler ist eine Information, kein Urteil über dich. In diesem Kapitel findet ihr einen geheimen Weg durch ein Labyrinth, und zwar nur mit Fehlern. Du baust einen Papierflieger und machst ihn mit der Fehler-Frage besser. Und ihr übt, mit Kritik umzugehen.', [
    ['3.1', 'Das Fehler-Labyrinth', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['3.2', 'Die Papierflieger-Werkstatt', meta(['uhr', '25 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
    ['3.3', 'Kritik mit Gesten', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt'])],
    ['3.4', 'Ups! Die Fehler-Verbeugung', meta(['uhr', '10 Min'], ['gruppe', 'Gruppe'])],
  ], 'Wie gehe ich mit Fehlern und Kritik um?', 'd:k3-kopf'));

  // 3.1 Fassung 6: zwei Runden mit zwei Wegen, gegen den eigenen Rekord
  s.push(seite(3, `${merk('labyrinth')}
    ${ueb('3.1', 'Das Fehler-Labyrinth', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Am Boden liegen 20 Felder. Nur ein Weg führt hindurch. Den kennt nur eure Lehrerin oder euer Lehrer. Ihr findet ihn nur mit Fehlern. ${mat(M.wege)}</p>
    ${vorhersage('Wie viele Fehler macht ihr, bis jemand durch ist?', ['unter 10', '10 bis 20', 'über 20'])}
    <div class="lab-zeile">${labyrinthSvg()}
      ${aktion('raum', 'So geht das Experiment', ['Ihr steht in einer Reihe vor dem Labyrinth. Eine Person beginnt unten.', 'Sie geht ein Feld nach vorn oder zur Seite. Ist es falsch, kommt „Piep!“.', 'Dann geht die Person zurück. Die nächste ist dran. Alle merken sich die Fehler.', 'Runde 2: ein neuer geheimer Weg. Schafft ihr es mit weniger Fehlern?'])}</div>
    ${regel('Während des Spiels redet niemand. Ihr dürft nur schauen und euch merken, wo es „Piep!“ gemacht hat.')}
    <div class="mass2" style="grid-template-columns:auto 1fr">
      <span><span class="e">❌</span> <b>Runde 1: Fehler bis zum Ziel</b></span><span class="z" style="justify-content:flex-start"><i></i></span>
      <span><span class="e">🔁</span> <b>Runde 2: neuer Weg, Fehler bis zum Ziel</b></span><span class="z" style="justify-content:flex-start"><i></i></span>
    </div>
    ${ankreuzen('In Runde 2 hatten wir:', ['weniger Fehler', 'gleich viele', 'mehr Fehler'])}
    <div class="satz"><span>Was habt ihr in Runde 2 anders gemacht?</span><span class="l"></span></div>
    ${wissen('Jeder Fehler hat allen etwas gezeigt: Hier geht es nicht weiter. Ohne die Fehler hättet ihr den Weg nicht gefunden. Ein Fehler ist eine Information, kein Urteil über dich.')}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 1fr">
      ${sprecher(peep('i:k3-nochnicht', 38), 'Piep! Da geht es nicht weiter.', 18)}
      ${sprecher(peep('i:k3-geschafft', 38), 'Danke für eure Fehler!', 18)}
    </div>
  `));

  s.push(seite(3, `${merk('flieger')}
    ${ueb('3.2', 'Die Papierflieger-Werkstatt', meta(['uhr', '25 Min'], ['paar', 'zu zweit'], ['raum', 'Raum']))}
    <p class="lead">Falte einen Papierflieger, so wie du willst. Wirf ihn dreimal. Nach jedem Wurf stellst du dir die Fehler-Frage und änderst eine Sache.</p>
    <div class="stufen" style="grid-template-columns:1fr 1fr"><div style="background:#e08a0b"><span class="e">🔍</span><b>Was ist schiefgegangen?</b><span class="bsp">Er ist nach unten gestürzt. Er ist nach links geflogen.</span></div><div style="background:#0e8a73"><span class="e">🔧</span><b>Was mache ich anders?</b><span class="bsp">Ich werfe flacher. Ich falte die Spitze schärfer.</span></div></div>
    ${vorhersage('Fliegt der Flieger beim dritten Wurf weiter als beim ersten?', ['ja', 'gleich', 'nein'])}
    ${aktion('raum', 'So geht es', ['Alle werfen von derselben Linie. Dein Partner zählt die Schritte bis zum Flieger.', 'Nach dem Wurf: Stell die Fehler-Frage. Kreuz an, was du änderst. Immer nur eine Sache.', 'Wirf noch einmal. Dann ein drittes Mal. Dann tauscht ihr.'])}
    <table class="beob"><thead><tr><th style="text-align:left">Wurf</th><th>Weite</th>${AENDERN.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${['1. Wurf', '2. Wurf', '3. Wurf'].map((w, i) => `<tr><td><b>${w}</b></td><td class="z"><i></i></td>${AENDERN.map(() => (i < 2 ? '<td class="c"><i></i></td>' : '<td></td>')).join('')}</tr>`).join('')}
    </tbody></table>
    <p class="klein">Weite in Schritten. Nach Wurf 1 und Wurf 2 kreuzt du an, was du danach änderst.</p>
    ${ankreuzen('Hat meine Änderung geholfen?', ['ja', 'teils', 'nein, aber jetzt weiß ich es'])}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 44mm">
      ${wissen('Profis machen es genauso: ausprobieren, Fehler anschauen, eine Sache ändern, wieder probieren. Nicht jede Änderung hilft. Auch das ist eine Information. Merk dir die Fehler-Frage: Was ist schiefgegangen? Was mache ich anders?')}
      ${peep('i:k3-raten', 46)}
    </div>
  `));

  // 3.3 Fassung 6: Kritik-Karten mit „gemischt“ (Tipp in gemeinem Ton), Sortieren ohne offensichtliche Antwort
  s.push(seite(3, `${merk('kritik')}
    ${ueb('3.3', 'Kritik mit Gesten', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Kritik zu hören ist nicht leicht. Vier Gesten helfen dir. ${mat(M.kritik)}</p>
    <div class="gesten">${GESTEN.map(([e, t, b], i) => `<div style="background:${['#2f7fbf', '#e08a0b', '#0e8a73', '#d4446c'][i]}"><span class="e">${e}</span><b>${t}</b><span class="t">${esc(b)}</span></div>`).join('')}</div>
    ${aktion('karten', 'Das Rollenspiel zu dritt', ['A zeigt den Papierflieger oder eine Zeichnung. B zieht eine Kritik-Karte und liest sie vor.', 'A macht die Gesten: zuhören, prüfen, nehmen oder lassen. Dazu sagt A einen Satz.', 'Bei einem gemeinen Satz hebt A die Hand wie ein Schild. Bei „gemischt“: Tipp nehmen, Ton lassen.', 'C kreuzt an. Nach drei Karten tauscht ihr.'])}
    ${kreuzTabelle('Für C: Hat A das gemacht?', GESTEN.map(([e, t]) => [e, t]), ['Karte 1', 'Karte 2', 'Karte 3'], { nummer: false, fett: true })}
    ${teil('?', 'Kritik, gemein oder beides? Kreuz an.')}
    <table class="beob"><thead><tr><th></th><th><span class="e">🔍</span>Kritik</th><th><span class="e">🛡️</span>gemein</th><th><span class="e">🔀</span>beides</th></tr></thead><tbody>
      ${KRITIK_SORT.map(([t], i) => `<tr><td><span class="nr">${i + 1}</span>${esc(t)}</td><td class="c"><i></i></td><td class="c"><i></i></td><td class="c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Gute Kritik hilft dir weiter. Gemeine Sätze darfst du lassen. Oft steckt in einem gemeinen Satz auch ein Tipp: Nimm den Tipp, lass den Ton. Hörst du gemeine Sätze immer wieder, sprich mit einer Person, der du vertraust. Das ist nicht deine Schuld.')}
  `));

  // 3.4 Fassung 6: Ball-Spiel mit Rekord statt Applaus
  s.push(seite(3, `
    ${ueb('3.4', 'Ups! Die Fehler-Verbeugung', meta(['uhr', '10 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Im Theater gibt es einen Trick für Fehler: Man verbeugt sich, als hätte man gewonnen. Dann geht es einfach weiter. Probiert es aus und knackt euren Rekord.</p>
    <div class="zwei" style="grid-template-columns:1fr 42mm;align-items:center">
      ${aktion('gruppe', 'Teil 1: Das Ball-Spiel', ['Alle stehen im Kreis. Ein weicher Ball oder ein Papierknäuel geht herum.', 'Wirf den Ball einer Person zu und sag dabei ihren Namen. Zählt laut jeden Fang.', 'Fällt der Ball, reißt die Person die Arme hoch, ruft „Ups!“ und verbeugt sich. Dann fangt ihr wieder bei 1 an.', 'Drei Runden. Schreibt jeweils die höchste Zahl auf.'])}
      ${peep('i:k3-jonglieren', 52)}
    </div>
    <div class="mass2" style="grid-template-columns:repeat(3,1fr)">${BALL_RUNDEN.map((r) => `<span class="k">${r}: Rekord</span>`).join('')}${BALL_RUNDEN.map(() => '<span class="z"><i></i>Fänge</span>').join('')}</div>
    ${aktion('herz', 'Teil 2: Durchatmen', ['Bleib stehen. Atme dreimal langsam ein und lange aus.', 'Denk an einen kleinen Fehler von dieser Woche. Nichts Schlimmes.', 'Sag dir in Gedanken: „Ups. Passiert. Weiter geht’s.“'])}
    ${teil('!', 'Nach einem Fehler probiere ich … Kreuz eins oder zwei an.')}
    ${tickliste([['🔍', 'fragen: Was mache ich anders?'], ['🔧', 'immer nur eine Sache ändern'], ['👂', 'bei Kritik erst ausreden lassen'], ['🛡️', 'gemeine Sätze nicht annehmen'], ['🙋', 'jemanden um einen Tipp bitten'], ['🙇', '„Ups!“ sagen und weitermachen']], 3)}
    <div style="flex:1"></div>
    ${check(['Ich weiß: Ein Fehler ist eine Information, kein Urteil über mich.', 'Ich kenne die Fehler-Frage.', 'Ich kann Kritik prüfen und gemeine Sätze lassen.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, merk('k4') + 'Im Netz sehen viele glücklich, schön und erfolgreich aus. Das ist oft nur ein Ausschnitt, und viele Bilder sind bearbeitet. In diesem Kapitel testest du, was ein perfektes Bild mit deinem eigenen Bild macht. Ihr schaut durch einen Rahmen auf ein Foto und räumt einen Feed aus Papier auf. Zum Schluss spürst du, was dein Körper alles kann.', [
    ['4.1', 'Das Stern-Experiment', meta(['uhr', '20 Min'], ['allein', 'allein'], ['gruppe', 'Gruppe'])],
    ['4.2', 'Der Rahmen-Trick', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['4.3', 'Der Papier-Feed', meta(['uhr', '35 Min'], ['gruppe', 'Gruppe'])],
    ['4.4', 'Mein Körper kann …', meta(['uhr', '10 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
  ], 'Wie geht es mir mit den Bildern im Netz?', 'n:k1-kopf'));

  s.push(seite(4, `${merk('stern')}
    ${ueb('4.1', 'Das Stern-Experiment', meta(['uhr', '20 Min'], ['allein', 'allein'], ['gruppe', 'Gruppe']))}
    <p class="lead">Du malst einen Stern und gibst ihm Punkte. Dann zeigt deine Lehrerin oder dein Lehrer einen anderen Stern. Was passiert mit deinen Punkten? ${mat(M.stern)}</p>
    <div class="zwei" style="grid-template-columns:66mm 1fr;align-items:stretch">
      ${zeichnen('Mal hier in 30 Sekunden einen Stern.', 'min-height:54mm')}
      ${aktion('stift', 'So geht das Experiment', ['Mal deinen Stern. Du hast 30 Sekunden.', 'Gib deinem Stern Punkte von 1 bis 10. Trag sie bei Runde 1 ein.', 'Jetzt kommt der Profi-Stern. Schau ihn dir an. Dann gib deinem Stern noch einmal Punkte.', 'Du erfährst, wie der Profi-Stern gemacht wurde. Gib zum dritten Mal Punkte.'])}
    </div>
    ${vorhersage('Nach dem Profi-Stern sind meine Punkte …', ['höher', 'gleich', 'niedriger'])}
    <div class="mass2" style="grid-template-columns:repeat(3,1fr)">
      <span class="k">Runde 1: allein</span><span class="k">Runde 2: nach dem Profi-Stern</span><span class="k">Runde 3: nach dem Trick</span>
      <span class="z"><i></i>von 10</span><span class="z"><i></i>von 10</span><span class="z"><i></i>von 10</span>
    </div>
    <div class="merk">Dein Stern hat sich nicht verändert. Nur der Vergleich.</div>
    ${teil('!', 'Und im echten Leben? Wo vergleichst du dich am meisten? Kreuz zwei an.')}
    ${tickliste(VERGLEICH, 3)}
    <div class="satz"><span>Danach fühle ich mich meistens</span><span class="l"></span></div>
    ${wissen('Menschen vergleichen sich von allein mit anderen. Nach etwas Perfektem finden viele das Eigene schlechter. Im Netz sehen wir jeden Tag viele perfekte Bilder. Viele davon sind am Computer gemacht oder bearbeitet. Was perfekt aussieht, ist oft gemacht.')}
  `));

  s.push(seite(4, `${merk('rahmen')}
    ${ueb('4.2', 'Der Rahmen-Trick', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Eure Lehrerin oder euer Lehrer zeigt ein Urlaubsfoto. Es liegt hinter einem Papier mit einem Fenster. Ihr seht nur, was im Fenster ist. ${mat(M.foto, M.fenster)}</p>
    ${vorhersage('Wie sieht der Rest vom Bild aus?', ['genauso schön', 'teils, teils', 'ganz anders'])}
    ${aktion('auge', 'So geht es', ['Schaut das Foto durch das Fenster an. Wie war dieser Urlaub wohl?', 'Das Papier kommt weg. Jetzt seht ihr das ganze Bild.', 'Mach mit den Fingern einen Rahmen wie ein Handy. Such im Raum den schönsten Ausschnitt.', 'Zeig ihn den anderen. Dann zeig, was außerhalb liegt.'])}
    ${teil('!', 'Das ganze Bild. Das Fenster ist gelb. Zähl die Felder.')}
    ${strandRaster(true)}
    <div class="ankreuzen">${feld('Das Foto im Fenster zeigt', 'von 20 Feldern.', 14)}</div>
    ${teil('!', 'Was war außerhalb vom Fenster? Kreis ein.')}
    ${kreisEin(['Regen', 'Sonne', 'Müll', 'Mücken', 'Palme', 'Stau', 'Langeweile'])}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 46mm">
      ${wissen('Ein Foto zeigt nur einen Ausschnitt. Was außerhalb vom Rahmen liegt, sieht man nicht: Regen, Streit, Langeweile. Wer sich mit Fotos vergleicht, vergleicht seinen ganzen Tag mit den besten Sekunden von anderen.')}
      ${peep('n:k2-detektiv', 38)}
    </div>
  `));

  s.push(seite(4, `${merk('feed')}
    ${ueb('4.3', 'Der Papier-Feed', meta(['uhr', '35 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Ein Feed ist die Liste mit Posts in einer App. Die App zeigt dir mehr von dem, was du lange anschaust. Ihr baut einen Feed aus Papier und räumt ihn auf. ${mat(M.posts, M.leer)}</p>
    ${aktion('karten', 'So geht es', ['Legt die 12 Post-Karten untereinander wie einen Feed.', 'Eine Person liest jede Karte vor. Alle zeigen still: Daumen hoch (tut mir gut), zur Seite (egal), runter (tut mir nicht gut).', 'Räumt auf: Karten, die euch nicht guttun, dreht ihr um. Das heißt stummschalten.', 'Für jede umgedrehte Karte malt ihr auf eine leere Post-Karte einen Post, der euch guttut.'])}
    <div class="post6"><div class="kopf"><span></span><span style="text-align:left">Post</span><span>👍</span><span>🔕</span></div><div class="kopf"><span></span><span style="text-align:left">Post</span><span>👍</span><span>🔕</span></div>${POSTS.map(([e, t]) => `<div><span class="e" style="font-family:'Noto Color Emoji'">${e}</span><span>${esc(t)}</span><i></i><i></i></div>`).join('')}</div>
    <p class="klein">👍 tut mir gut · 🔕 schalte ich stumm</p>
    <div class="mass2" style="grid-template-columns:1fr auto auto">
      <span><b>So viele Posts haben wir umgedreht:</b></span><span class="z"><i></i></span><span></span>
      <span><b>Der neue Feed tut mir:</b></span><span class="z" style="gap:4mm">${['besser', 'gleich', 'schlechter'].map((x) => `<span style="display:inline-flex;gap:1.2mm;align-items:center"><i style="width:4.6mm;height:4.6mm;border-radius:1.2mm"></i>${x}</span>`).join('')}</span><span></span>
    </div>
    ${wissen('Du bestimmst mit, was du siehst. Folge Accounts, die dir guttun. Schalte stumm, was dir nicht guttut. Und frag dich nach dem Scrollen: Wie geht es mir jetzt? Merk dir: merken, aufräumen, Pause machen.')}
  `));

  s.push(seite(4, `${merk('koerper')}
    ${ueb('4.4', 'Mein Körper kann …', meta(['uhr', '10 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Im Netz schauen wir oft von außen auf Körper. Hier spürst du deinen Körper von innen: Was kann er alles?</p>
    <div class="koerper5">${KOERPER.map(([e, t], i) => `<div><span class="n">${i + 1}</span><span class="e" style="font-family:'Noto Color Emoji'">${e}</span><span>${esc(t)}</span></div>`).join('')}</div>
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Alle stehen mit etwas Platz. Eure Lehrerin oder euer Lehrer sagt die fünf Bewegungen an.', 'Nach jeder Bewegung: kurz still stehen und spüren. Wo merkst du etwas?', 'Zum Schluss: Hand auf den Bauch. Drei ruhige Atemzüge.', 'Sag deinem Körper in Gedanken: „Danke. Das hast du heute für mich getan.“'])}
      ${peep('k:k4-stolz', 50)}
    </div>
    ${ankreuzen('Mein Körper fühlt sich jetzt an:', ['gut', 'gleich', 'komisch'])}
    ${teil('!', 'Mein Netz-Plan. Kreuz zwei Dinge an.')}
    ${tickliste([['❓', 'nach dem Scrollen fragen: Wie geht es mir?'], ['🔕', 'einen Account stummschalten'], ['➕', 'einem Account folgen, der mir guttut'], ['🍽️', 'beim Essen kein Handy'], ['🖼️', 'mir sagen: Das ist nur ein Ausschnitt.'], ['🗣️', 'mit jemandem reden, wenn es mir schlecht geht']], 3)}
    ${regel('Fühlst du dich mit deinem Körper oft schlecht? Isst du weniger, um anders auszusehen? Dann sprich mit jemandem, dem du vertraust.')}
    <div style="flex:1"></div>
    ${hilfeLeiste()}
    ${check(['Ich weiß: Ein Foto ist nur ein Ausschnitt.', 'Ich merke, wie es mir nach dem Scrollen geht.', 'Ich kann meinen Feed aufräumen.'])}
  `));

  s.push(seite(4, `${merk('blick')}
    <div class="ueb"><div class="ueb-zeile"><span class="ueb-nr">Für dich</span></div><h2>Selbstwert auf einen Blick</h2></div>
    <p class="lead">Das Wichtigste aus allen vier Kapiteln. Und wo du Hilfe bekommst, wenn es dir länger nicht gut geht.</p>
    <div class="blick">${[
      [1, 'Fester Boden', 'Du bist mehr als ein schlechter Tag. Leise Stärken zählen genauso. Rede mit dir wie mit einem Freund.'],
      [2, 'Mut, Stufe für Stufe', 'Angst haben und es trotzdem tun. Vermeiden hilft kurz, üben hilft lange. Mut hat einen guten Grund.'],
      [3, 'Fehler sind Informationen', 'Was ist schiefgegangen? Was mache ich anders? Bei Kritik: zuhören, prüfen, nehmen oder lassen.'],
      [4, 'Nur ein Ausschnitt', 'Was perfekt aussieht, ist oft gemacht. Nach dem Scrollen fragen: Wie geht es mir? Merken, aufräumen, Pause machen.'],
    ].map(([n, t, b]) => `<div style="background:${KAP[n].z}"><span class="kn" style="color:${KAP[n].f}">Kapitel ${n}</span><b style="color:${KAP[n].f}">${t}</b><span class="t">${b}</span></div>`).join('')}</div>
    <div class="hilfeseite">${HILFE.map(([e, t, b]) => `<div><span class="e">${e}</span><span><b>${t}</b><span class="t">${b}${b === 'Raum:' ? ' <span class="l"></span>' : ''}</span></span></div>`).join('')}</div>
    <div class="nie">Du bist okay, so wie du bist.<span>Wenn du dich lange schlecht fühlst, hol dir Hilfe. Das ist stark.</span></div>
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end;gap:10mm">${peep('g:k4-hilfe', 56)}${peep('t:k4-freund', 54)}${peep('k:k4-danke', 50)}</div>
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Material: jede Vorlage auf einer eigenen Seite
function material() {
  const b = [];
  const k = (key) => [MI[key].kap, MI[key].code, MI[key].titel, minfo(key)];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  // M1 Leise Stärken
  b.push(mraster(...k('staerken'), LEISE.map(([e, w]) => karte('Leise Stärke', vi[0], vi[1], 'Übung 1.3', { e, w, s: 'Würfle: So zeigst du es.' }))));
  // M2 Stärken-Würfel (Würfelnetz)
  const F = 45, lagen = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]];
  const flaechen = WUERFEL.map(([e, t, x], i) => { const [c, r] = lagen[i]; return `<div class="wfl" style="left:${c * F}mm;top:${r * F}mm"><span class="zahl">${i + 1}</span><span class="e">${e}</span><b>${t}</b><small>${x}</small></div>`; }).join('');
  const L = 9;
  const laschen = [[F, -L, F, L], [F - L, 0, L, F], [2 * F, 0, L, F], [F - L, 2 * F, L, F], [2 * F, 2 * F, L, F], [F, 3 * F, F, L], [4 * F, F, L, F]].map(([x, y, w, h]) => `<div class="lasche" style="left:${x}mm;top:${y}mm;width:${w}mm;height:${h}mm"></div>`).join('');
  b.push(mseite(...k('wuerfel'), `<p class="mhinweis">Ausschneiden, an den Linien falten, die grauen Laschen einkleben. Ohne Bastelzeit: ein normaler Würfel, die Zahl zeigt die Art (Heft Seite ${S('leise')}).</p><div class="wnetz"><div class="wnetz-raster" style="--k:${KAP[1].f};--km:${KAP[1].m}">${laschen}${flaechen}</div></div>`));
  // M3 Schilder Mut · kommt drauf an · Leichtsinn
  const schild = ([e, t, s2, f, z]) => `<div style="background:${z}"><span class="e">${e}</span><h1 style="color:${f}">${t}</h1><p>${s2}</p></div>`;
  const SCH = [['🦁', 'Mut', 'Es hat einen guten Grund.', '#0e8a73', '#dcf2ec'], ['🎲', 'Leichtsinn', 'Es soll nur beeindrucken. Es ist gefährlich.', '#d4446c', '#fbe3ea'], ['🤔', 'Kommt drauf an', 'Ein guter Grund, aber auch ein Risiko.', '#a35f00', '#fdf0d8']];
  b.push(mseite(MI.schilder.kap, MI.schilder.code, MI.schilder.titel + ' 1/2', minfo('schilder'), `<div class="schild2">${schild(SCH[0])}${schild(SCH[1])}</div>`));
  b.push(mseite(MI.schilder.kap, MI.schilder.code, MI.schilder.titel + ' 2/2', minfo('schilder'), `<div class="schild2">${schild(SCH[2])}</div>`));
  // M4 Mut-Leitern A–C (Ziel + Stufen gemischt, ohne Nummer)
  const leiterKarten = LEITERN.map(([e, t, st], j) => [karte('Ziel ' + 'ABC'[j], gr[0], gr[1], 'Übung 2.3', { e, w: t, s: 'Legt die fünf Stufen von leicht nach schwer.' }), ...[2, 0, 4, 1, 3].map((x) => karte('Stufe ' + 'ABC'[j], gr[0], gr[1], 'Ziel ' + 'ABC'[j], { w: st[x] }, 'text'))]);
  b.push(mraster(MI.leitern.kap, MI.leitern.code, MI.leitern.titel + ' 1/2', minfo('leitern'), [...leiterKarten[0], ...leiterKarten[1]]));
  b.push(mraster(MI.leitern.kap, MI.leitern.code, MI.leitern.titel + ' 2/2', minfo('leitern'), [...leiterKarten[2], ...Array(6).fill(leerkarte('Stufe', gr[0], gr[1], 'eigene Stufe'))]));
  // M5 Mut-Proben
  b.push(mraster(...k('proben'), PROBEN.flatMap(([e, t, l], i) => l.map((x) => karte('Mut-Probe', [gr, or, ro][i][0], [gr, or, ro][i][1], t, { e, w: x }, 'text')))));
  // M6 Geheime Wege
  b.push(mseite(...k('wege'), `<p class="mhinweis">20 Blätter oder Kreidefelder in 4 Spalten und 5 Reihen legen · Start ist unten · man geht ein Feld nach vorn oder zur Seite, nie schräg</p>
    <div style="flex:1;display:grid;grid-template-columns:1fr 1fr;gap:12mm;align-items:center;padding:0 8mm">${WEGE.map((w, i) => `<div style="display:grid;gap:3mm;justify-items:center"><b style="font:700 18pt Bricolage;color:${['#e08a0b', '#5a4fcf'][i]}">Runde ${i + 1}</b>${labyrinthSvg(w, ['#e08a0b', '#5a4fcf'][i], true).replace('<svg ', '<svg style="width:78mm" ')}</div>`).join('')}</div>
    <p class="mhinweis">Bei jedem falschen Feld „Piep!“ rufen und einen Strich machen. Runde 2 hat einen neuen Weg: Die Gruppe spielt gegen ihren eigenen Rekord.</p>`));
  // M7 Kritik-Karten
  const art = { k: ['Kritik', gr, '🔍'], g: ['gemein', ro, '🛡️'], m: ['gemischt', or, '🔀'] };
  b.push(mraster(...k('kritik'), KRITIK.map(([a, w]) => karte(art[a][0], art[a][1][0], art[a][1][1], 'Übung 3.3', { e: art[a][2], w }, 'text'))));
  // M8 Profi-Stern
  b.push(mseite(...k('stern'), `<div style="flex:1;display:grid;place-items:center;min-height:0"><div style="width:150mm">${profiSternSvg()}</div></div>
    <div style="border-top:0.5mm dashed #8f9a94;padding-top:6mm;text-align:center;display:grid;gap:2mm;flex:none"><b style="font:700 20pt Bricolage;color:#a35f00">So wurde er gemacht:</b><span style="font-size:15pt">am Computer, mit einem Zeichen-Programm. Die Spitzen sind ausgerechnet. Farbverlauf, Glanz und Glitzer kommen vom Programm.</span><span style="font-size:13pt;color:#5b6474">Dein Stern ist von Hand gemalt, in 30 Sekunden. Das ist etwas ganz anderes.</span></div>`));
  // M9 Urlaubsfoto, M10 Fenster-Papier
  b.push(mseite(...k('foto'), `<div style="flex:1;display:grid;place-items:center"><div style="display:grid;grid-template-columns:repeat(5,34mm);grid-auto-rows:34mm;border:1mm solid #1f2b4d;border-radius:3mm;overflow:hidden">${STRAND.flat().map((e) => `<span style="display:grid;place-items:center;font-family:'Noto Color Emoji';font-size:46pt;border:0.3mm solid #d3d9e3">${e}</span>`).join('')}</div></div>`));
  b.push(mseite(...k('fenster'), `<p class="mhinweis">Das helle Feld ausschneiden, dann auf das Foto (${M.foto}) legen.</p><div style="flex:1;display:grid;place-items:center"><div style="position:relative;width:170mm;height:136mm;background:#1f2b4d;border-radius:3mm"><div style="position:absolute;left:68mm;top:0;width:68mm;height:102mm;background:#fff;border:0.8mm dashed #e08a0b;display:grid;place-items:center;text-align:center;color:#a35f00;font:700 14pt Bricolage">✂️<br>ausschneiden</div></div></div>`));
  // M11 Post-Karten, M12 leere Post-Karten
  b.push(mraster(...k('posts'), POSTS.map(([e, w]) => karte('Post', vi[0], vi[1], 'Feed', { e, w }, 'text'))));
  b.push(mraster(...k('leer'), Array(12).fill(leerkarte('Post', vi[0], vi[1], 'Mal einen Post, der dir guttut.'))));
  return b.join('\n');
}

// ---------------------------------------------------------------- Kleines Lehrerheft: eine Seite je Doppelstunde
const { lseite, lband } = lehrerRahmen({ nr: '11', thema: 'Selbstwert', KAP, kopfText: 'Lehrerheft' });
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
    <div class="l-deckel"><span class="kicker">Kompass · Heft #11 · Lehrerheft · Fassung 7</span><h1>Selbstwert · vier Doppelstunden</h1>
      <p>Vier Kapitel, je 100 Minuten, für Gruppen von 3 bis 5 Jugendlichen (geht bis 12). Alles, was Sie drucken, steht im Material-Heft: jede Vorlage auf einer eigenen Seite mit Nummer (M1, M2 …), dieselbe Nummer wie im Schülerheft.</p></div>
    <div class="l-kap">
      <div style="${kv(1)}"><b>1 · Was mag ich an mir?</b>Wackel-Experiment · Wackelt oder bleibt? (mit Wechsel-Fragen) · Stärken-Würfel · Stärken-Beweis · Wie ein Berg · Freund-Frage zum Umschreiben</div>
      <div style="${kv(2)}"><b>2 · Mut im Alltag</b>Dreimal-Experiment · Mut oder Leichtsinn? (drei Schilder) · Mut-Leitern auf Zeit und eigene Leiter · Mut-Probe mit Herzklopfen vorher und nachher</div>
      <div style="${kv(3)}"><b>3 · Fehler machen dürfen</b>Fehler-Labyrinth in zwei Runden · Papierflieger mit der Fehler-Frage · Kritik mit Gesten (Kritik, gemein, gemischt) · Ups! mit Rekord</div>
      <div style="${kv(4)}"><b>4 · Ich und die Bilder im Netz</b>Stern-Experiment und Vergleichs-Check · Rahmen-Trick · Papier-Feed · Mein Körper kann … · Seite „auf einen Blick“</div>
    </div>
    <div class="l-box weiss"><h3>Drucken (für eine Gruppe von 4 bis 5)</h3>
      <div class="l-druck2">${MATERIAL.map(([key, titel, ub, , , info]) => `<div>${mc(key)} <b>${titel}</b> <span>· ${ub} · ${info.split(' · ')[0]}</span></div>`).join('')}</div></div>
    <div class="l-zwei">
      ${lbox('Damit sich alle trauen', ['<b>Niemand wird verglichen.</b> Zahlen (Sekunden, Punkte, Herzklopfen) gehören jeder Person selbst.', '<b>Wahl statt Zwang:</b> Bei Mut-Proben wählt jede Person ihre Stufe, auch Zuschauen ist eine Stufe.', 'Lachen über Fehler nur bei „Ups!“, und dann über den Fehler, nie über die Person.', 'Kommentieren Sie nie den Körper einer Person, auch nicht positiv. Sprechen Sie über Bilder, nicht über Personen.'], 'warn')}
      ${lbox('Kleine Gruppe (3 Personen)', ['Stärken-Würfel, Dreimal-Experiment und Ball-Spiel: Sie spielen mit.', 'Mut-Leitern: eine Gruppe legt alle drei Leitern nacheinander und spielt gegen die eigene Zeit.', 'Labyrinth: Runde 2 mit dem zweiten Weg statt einer zweiten Gruppe.', 'Partnerübungen: Eine Person arbeitet mit Ihnen.'])}
    </div>
    ${lbox('Auf Warnzeichen achten', 'Ein niedriger Selbstwert ist von außen oft nicht zu sehen. Starke Abwertung („Ich bin nichts wert“), Rückzug, auffälliges Essverhalten oder Hinweise auf Selbstverletzung: nach der Stunde allein ansprechen, nichts versprechen, was Sie nicht halten können, den SePAS einbeziehen. Hilfe im Heft: Klassenlehrer/in, SePAS, 116 111, BEE SECURE 8002 1234, Notruf 112.', 'warn')}`));

  p.push(lseite(1, `${lband(1, `Doppelstunde · 100 Min<br>Heft S. ${S('k1')}–${S('berg')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen verstehen Selbstwert als „festen Boden“, unterscheiden, was wackelt und was bleibt, entdecken leise Stärken mit einem echten Beweis und üben, mit sich so zu reden wie mit einem Freund.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Jacken oder Pullover als weicher Boden, Handy-Stoppuhr', 'Platz zum Stehen; ein normaler Würfel, falls Sie den Bastel-Würfel nicht nutzen', 'Vorlesetext „Wie ein Berg“ (Lehrerheft S. 6)'])}${lbox('Drucken', [`${mc('staerken')} Karten „Leise Stärken“: ein Satz pro Gruppe`, `${mc('wuerfel')} Stärken-Würfel: einer pro Gruppe`])}</div>
    ${lablauf([
      ['0–5', `<b>Einstieg.</b> Kapitelseite, die große Frage vorlesen. ${lsag('Heute geht es um das, was in dir fest steht, auch wenn ein Tag schlecht läuft.')}`, `S. ${S('k1')}`],
      ['5–20', `<b>1.1 Wackel-Experiment.</b> Vorhersage, Paare neben Wand oder Tisch, Jacke, dann fester Boden. Kurz vergleichen. ${lsag('Auf festem Boden steht man sicherer. Selbstwert ist so ein fester Boden.')}`, `S. ${S('wackel')}`],
      ['20–35', `<b>1.2 Wackelt oder bleibt?</b> Zeilen vorlesen lassen, drei Haltungen. Bei ↺ die Wechsel-Frage (unten). ${lsag('Was ich tue, ist nicht dasselbe wie wer ich bin.')}`, `S. ${S('wackeltabelle')}`],
      ['35–60', `<b>1.3 Stärken-Würfel.</b> Sie machen die erste Runde vor. Karte ziehen, würfeln, zeigen, raten. Etwa acht Runden.`, `S. ${S('leise')}`],
      ['60–75', `<b>Stärken-Beweis.</b> Allein drei Stärken ankreuzen, dann einen echten Moment aufschreiben. Wer will, liest den Beweis vor. ${lsag('Ein Beweis ist stärker als ein Gefühl.')}`, `S. ${S('beweis')}`],
      ['75–95', `<b>1.4 Wie ein Berg</b> langsam vorlesen (Lehrerheft S. 6). Dann die Freund-Frage umschreiben und die ehrliche Skala.`, `S. ${S('berg')}`],
      ['95–100', `<b>Kapitel-Check.</b>`, `S. ${S('berg')}`],
    ])}
    <div class="l-box weiss l-loes"><h3>Wackelt oder bleibt? Lösungen und Wechsel-Fragen (es geht ums Begründen)</h3><ol>${WACKEL.map(([t, l, w]) => `<li>${esc(t)}: ${esc(l)}${w ? ` · <i>Wechsel: „${esc(w)}“</i>` : ''}</li>`).join('')}</ol>
      <p><b>Freund-Frage, mögliche Sätze:</b> ${FREUND.map(([, , , f]) => esc(f)).join(' · ')}</p></div>
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Bei „Wackelt oder bleibt?“ fünf Zeilen. Beim Stärken-Würfel sechs Runden; den Teil 3 vom Beweis zu Hause.')}${lbox('Darauf achten', 'Beim Wackel-Experiment geht es nicht um Sportlichkeit; wer nicht auf einem Bein stehen kann, misst. „Meine Noten sind mir aber wichtig“ stimmt: Wichtig sein und den eigenen Wert bestimmen ist nicht dasselbe. Wer keinen Beweis findet: Fragen Sie nach einer kleinen Situation, oder nennen Sie eine, die Sie beobachtet haben.', 'warn')}</div>`));

  p.push(lseite(2, `${lband(2, `Doppelstunde · 100 Min<br>Heft S. ${S('k2')}–${S('probe')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, dass Aufregung bei Wiederholung oft abnimmt, wägen ab, wann etwas Mut und wann Leichtsinn ist, bauen Mut-Leitern und wagen eine selbst gewählte Mut-Probe.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['drei Stellen im Raum für die Schilder', 'Platz am Boden für drei Leitern, Stoppuhr', 'eine eigene Mut-Probe zum Vormachen'])}${lbox('Drucken', [`${mc('schilder')} Schilder · ${mc('leitern')} Mut-Leitern: ein Satz pro Gruppe`, `${mc('proben')} Mut-Proben-Karten: ein Satz pro Gruppe`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('k2')}`],
      ['3–23', `<b>2.1 Dreimal-Experiment.</b> Vorhersage, drei Runden, Sie machen mit. Danach: Wo weichst du aus? ${lsag('Vermeiden hilft kurz. Üben hilft lange.')}`, `S. ${S('dreimal')}`],
      ['23–41', `<b>2.2 Mut oder Leichtsinn?</b> Szenen vorlesen lassen, zu den Schildern gehen, einen Satz sagen. Bei ↺ die Wechsel-Frage.`, `S. ${S('mutleicht')}`],
      ['41–76', `<b>2.3 Mut-Leiter.</b> Leitern A, B, C nacheinander legen, Zeit stoppen, Sie prüfen mit der Lösung unten. Dann allein die eigene Leiter und eine Stufe für diese Woche.`, `S. ${S('leiter')}`],
      ['76–96', `<b>2.4 Atmen, wählen, tun.</b> Herzklopfen eintragen, Atmen anleiten, Sie machen zuerst eine Probe. Dann wählt jede Person ihre Farbe und zieht eine Karte. Kein Applaus, sondern eintragen: Herzklopfen danach. ${lsag('Angst haben und es trotzdem tun: Das ist Mut.')}`, `S. ${S('probe')}`],
      ['96–100', `<b>Kapitel-Check.</b>`, `S. ${S('probe')}`],
    ])}
    <div class="l-box weiss l-loes"><h3>Mut oder Leichtsinn? Hinweise und Wechsel-Fragen</h3><ol>${MUT_LEICHT.map(([, l, w]) => `<li>${esc(l)}${w ? ` · <i>Wechsel: „${esc(w)}“</i>` : ''}</li>`).join('')}</ol>
      <p><b>Mut-Leitern, richtige Reihenfolge (leicht → schwer):</b> ${LEITERN.map(([, t, st], j) => `<b>${'ABC'[j]}</b> ${st.map((x) => esc(x)).join(' → ')}`).join(' · ')}. Kleine Abweichungen sind in Ordnung, wenn sie begründet sind.</p></div>
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Dreimal-Experiment: zwei Runden. Mut-Leitern: nur A und B. Mut-Probe: nur grün und gelb.')}${lbox('Darauf achten', 'Für Jugendliche mit starker sozialer Angst ist schon Aufstehen viel: Satz im Sitzen sagen, „grün beim Zuschauen“. Niemand wird gedrängt. Die eigene Leiter ist privat. Bei sehr großen Ängsten (Schule meiden, Panik): SePAS, nicht die Gruppe.', 'warn')}</div>`));

  p.push(lseite(3, `${lband(3, `Doppelstunde · 100 Min<br>Heft S. ${S('k3')}–${S('kritik') + 1}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben Fehler als Information, wenden die Fehler-Frage an, unterscheiden Kritik an einer Sache, gemeine Sätze und Mischungen und reagieren mit vier Schritten: zuhören, prüfen, nehmen oder lassen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['20 Blatt Papier oder Kreide für das Labyrinth (4 Spalten, 5 Reihen)', 'ein Blatt A4 pro Person für den Flieger, Büroklammern, eine Abwurflinie', 'ein weicher Ball oder ein Papierknäuel'])}${lbox('Drucken', [`${mc('wege')} Geheime Wege: nur für Sie`, `${mc('kritik')} Kritik-Karten: ein Satz pro Dreiergruppe`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('k3')}`],
      ['3–28', `<b>3.1 Fehler-Labyrinth.</b> Vorhersage. Runde 1 mit Weg 1, Sie rufen „Piep!“ und zählen. Runde 2 mit Weg 2: Gelingt es mit weniger Fehlern? Oft spielt die Gruppe jetzt systematischer. ${lsag('Jeder Fehler hat uns allen etwas gezeigt.')}`, `S. ${S('labyrinth')}`],
      ['28–53', `<b>3.2 Papierflieger.</b> 5 Minuten falten, drei Würfe, nach Wurf 1 und 2 die Fehler-Frage und eine Änderung. ${lsag('Was ist schiefgegangen? Was mache ich anders?')}`, `S. ${S('flieger')}`],
      ['53–88', `<b>3.3 Kritik mit Gesten.</b> Gesten gemeinsam üben, Sie spielen je eine Karte „Kritik“, „gemein“ und „gemischt“ vor. Dann Dreiergruppen, Rollen tauschen. Zum Schluss allein sortieren.`, `S. ${S('kritik')}`],
      ['88–96', `<b>3.4 Ups!</b> Ball-Spiel mit Rekord, dann Durchatmen.`, `S. ${S('kritik') + 1}`],
      ['96–100', `<b>Kapitel-Check.</b>`, `S. ${S('kritik') + 1}`],
    ])}
    <div class="l-box weiss l-loes"><h3>Kritik, gemein oder beides? Lösungshinweise</h3><ol>${KRITIK_SORT.map(([t, l]) => `<li>${esc(t)} <i>${esc(l)}</i></li>`).join('')}</ol></div>
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Labyrinth: nur Runde 1. Papierflieger: zwei Würfe. Rollenspiel: zwei Karten pro Person.')}${lbox('Darauf achten', 'Im Labyrinth wird niemand ausgelacht; danken Sie ausdrücklich für Fehler. Bei den Kritik-Karten werden nur die Sätze auf den Karten gelesen, keine eigenen gemeinen Sätze. Sagen Sie vorher, dass es gespielte Sätze sind, und achten Sie auf Reaktionen. Flieger nur auf die Linie werfen.', 'warn')}</div>`));

  p.push(lseite(4, `${lband(4, `Doppelstunde · 100 Min<br>Heft S. ${S('k4')}–${S('blick')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben die Wirkung von Vergleichen, übertragen sie auf ihren Alltag, erkennen, dass Fotos Ausschnitte sind, räumen einen Feed bewusst auf und nehmen ihren Körper von innen wahr.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Profi-Stern mit nach hinten geknicktem Streifen', 'Urlaubsfoto hinter dem Fenster-Papier', 'Name und Raum des SePAS für die Seite „auf einen Blick“'])}${lbox('Drucken', [`${mc('stern')} Profi-Stern · ${mc('foto')} Foto · ${mc('fenster')} Fenster: je auf A3`, `${mc('posts')} Post-Karten · ${mc('leer')} leere Post-Karten: pro Gruppe`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('k4')}`],
      ['3–23', `<b>4.1 Stern-Experiment.</b> 30 Sekunden malen, Punkte. Profi-Stern zeigen, Punkte. Streifen aufklappen und vorlesen, Punkte. Dann allein: Wo vergleichst du dich? ${lsag('Dein Stern hat sich nicht verändert. Nur der Vergleich.')}`, `S. ${S('stern')}`],
      ['23–43', `<b>4.2 Rahmen-Trick.</b> Foto im Fenster, Vorhersage, Papier weg. Finger-Rahmen im Raum. Lösung: 6 von 20 Feldern; außerhalb Regen, Müll, Mücken, Stau, Langeweile.`, `S. ${S('rahmen')}`],
      ['43–78', `<b>4.3 Papier-Feed.</b> Karten legen, stiller Daumen, umdrehen, neue Posts malen. Gespräch: Warum zeigt die App mehr von dem, was man lange anschaut? ${lsag('Merken, aufräumen, Pause machen.')}`, `S. ${S('feed')}`],
      ['78–88', `<b>4.4 Mein Körper kann …</b> Ansage langsam vorlesen (Lehrerheft S. 6), dann den Netz-Plan.`, `S. ${S('koerper')}`],
      ['88–100', `<b>Kapitel-Check und „auf einen Blick“.</b> Gemeinsam lesen, Raum des SePAS eintragen.`, `S. ${S('blick')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Rahmen-Trick ohne Finger-Rahmen. Papier-Feed nur aufräumen, ohne neue Posts.')}${lbox('Darauf achten', 'Beim Stern-Experiment sinken die Punkte bei vielen: sofort auflösen. Die Post-Karten enthalten Diät- und Körperbotschaften; sachlich besprechen, nie Körper in der Gruppe bewerten. Niemand zeigt eigene Fotos oder Accounts. Hinweise auf Essstörungen: allein ansprechen, SePAS einbeziehen.', 'warn')}</div>`));

  p.push(lseite(1, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Wie ein Berg · Mein Körper kann …</h1><span class="unter">Übung 1.4 · Heft S. ${S('berg')} · Übung 4.4 · Heft S. ${S('koerper')}</span></div><span class="info">langsam lesen<br>bei … 4–5 Sekunden Pause</span></div>
    <h3 style="color:var(--k)">Wie ein Berg</h3>
    <div class="l-text">${BERG.map((z) => `<p>${esc(z)}</p>`).join('')}</div>
    <h3 style="color:var(--k)">Mein Körper kann …</h3>
    <div class="l-text">${KOERPER_TEXT.map((z) => `<p>${esc(z)}</p>`).join('')}</div>
    <div style="flex:1"></div>
    ${IPAD_BOX}
    ${lbox('Hintergrund', 'Bedingter Selbstwert schwankt stärker (Crocker und Wolfe 2001). Leise Stärken: VIA-Charakterstärken (Peterson und Seligman 2004). Freund-Frage: Selbstmitgefühl (Neff 2003). Berg-Meditation: nach Kabat-Zinn (1994). Angst sinkt mit Wiederholung, Vermeiden hält sie aufrecht: Prinzip der Exposition; Mut-Leiter als Angst-Hierarchie (Wolpe 1958). Challenge by Choice: Erlebnispädagogik. Lernen aus Fehlern mit Rückmeldung (Metcalfe 2017); Rückmeldung zur Aufgabe statt zur Person (Hattie und Timperley 2007). Sozialer Vergleich (Festinger 1954); soziale Medien und Körperbild (Fardouly und Vartanian 2016). Wackel-, Labyrinth- und Stern-Experiment sind Bilder, keine Studien.', 'leise')}`));
  return p.join('\n');
}

// ---------------------------------------------------------------- Ausgabe
heft(); MARKEN = { ...NEU };   // erster Durchlauf: Seitenzahlen sammeln
const HEFT_HTML = heft();
await ausgeben(ZIEL, [
  ['Kompass-11-Selbstwert-Heft', 'Kompass #11 Selbstwert · Heft', HEFT_CSS + SW_CSS + SW6_CSS + MPILL_CSS, HEFT_HTML],
  ['Kompass-11-Selbstwert-Lehrerheft', 'Kompass #11 Selbstwert · Lehrerheft', LEHRERHEFT_CSS + LH_CSS, lehrerheft()],
  ['Kompass-11-Selbstwert-Material', 'Kompass #11 Selbstwert · Material', MATERIAL_CSS + SW_CSS + MAT6_CSS, material()],
], { heft: '11-selbstwert' });
