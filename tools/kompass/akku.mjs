// KOMPASS #08 „Akku“ – Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde, gebaut nach dem Vorgehen von Kompass #01 Kapitel 1 (siehe README.md).
//   1 Schlaf · 2 Bewegen und essen · 3 Pausen und Handy · 4 Kraft tanken
//   node tools/kompass/akku.mjs [<zielordner>]        (Standard: offline/kompass)
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, satzchips, rahmen, HEFT_CSS, KARTEN_CSS, LEHRER_CSS, videoBox, lehrerFuss, zeitplan, sag, ausgeben, raster, karte, leerkarte } from './basis.mjs';
import { vid } from './videos.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-akku.json');
const KAP = kapitel({
  1: ['Schlaf', 'Nachts lädt der Akku'],
  2: ['Bewegen und essen', 'Energie für Körper und Kopf'],
  3: ['Pausen und Handy', 'Pausen, die wirklich erholen'],
  4: ['Kraft tanken', 'Was mich stark macht'],
});
const { seite, opener, deckel, zuruecksetzen } = rahmen({ nr: '08', thema: 'Akku', KAP, peep });

// ---------------------------------------------------------------- Inhalte
const LINEAL = [[5, 101], [10, 143], [15, 175], [20, 202], [25, 226], [30, 247]];
const RAEUBER = [['📱', 'Handy im Bett'], ['🥤', 'Energy-Drink oder Cola am Abend'], ['🎮', 'bis spät zocken'], ['💡', 'helles Licht im Zimmer'], ['😟', 'Sorgen und Grübeln'], ['🔊', 'Lärm'], ['🔀', 'jeden Tag andere Schlafzeiten'], ['🍔', 'spät noch viel essen']];
const HELFER = [['🌑', 'dunkles Zimmer'], ['❄️', 'kühles Zimmer'], ['⏰', 'jeden Tag ähnliche Zeiten'], ['🅿️', 'Handy schläft draußen'], ['📖', 'vor dem Schlafen lesen'], ['🌬️', 'eine Atemübung'], ['🚿', 'warm duschen'], ['🏃', 'tagsüber bewegen']];
const SCHWERE = ['Leg den Kopf auf die Arme oder lehn dich zurück. Schließ die Augen.', 'Denk: „Mein rechter Arm ist ganz schwer.“ Spür, wie er schwer wird. Dann der linke Arm.', 'Denk: „Meine Beine sind ganz schwer.“ Sie sinken in den Boden.', 'Denk: „Mein Atem geht ruhig und von allein.“', 'Zum Schluss: Fäuste machen, Arme strecken, tief einatmen, Augen auf. So wirst du wieder wach.'];

const BAUSTEINE = [['🙆', 'Arme kreisen'], ['🦘', 'Hampelmann'], ['🪞', 'Spiegel: einer macht vor'], ['🐢', 'alles in Zeitlupe'], ['👏', 'Klatsch-Rhythmus'], ['🦩', 'auf einem Bein stehen'], ['🥊', 'Schattenboxen'], ['🕺', 'ein Tanz-Move'], ['🦸', 'Superhelden-Pose'], ['🏃', 'auf der Stelle laufen'], ['✍️', 'Namen mit der Hüfte schreiben'], ['🧊', 'Freeze: alle erstarren']];
const BEWEGT = [['🚶', 'zu Fuß gegangen'], ['🚲', 'Rad oder Roller gefahren'], ['⚽', 'Sport im Verein'], ['🏀', 'in der Pause gespielt'], ['🕺', 'getanzt'], ['🪜', 'Treppe statt Aufzug'], ['🐕', 'mit dem Hund raus'], ['🏊', 'geschwommen']];
const GETRAENKE = [['🥤', 'Cola', '0,5 Liter', 18], ['⚡', 'Energy-Drink', '0,25 Liter', 9], ['🧃', 'Eistee', '0,5 Liter', 11], ['🍊', 'Orangensaft', '0,25 Liter', 7], ['🍫', 'Schokomilch', '0,5 Liter', 17], ['💧', 'Wasser', '0,5 Liter', 0]];
const ROSINE = ['Nimm die Rosine (oder das Apfelstück) in die Hand. Stell dir vor, du siehst so etwas zum ersten Mal.', 'Schau sie genau an: Farbe, Falten, wo das Licht glänzt.', 'Fühl sie zwischen den Fingern. Halt sie ans Ohr und drück leicht. Hörst du etwas? Riech daran.', 'Leg sie auf die Zunge, ohne zu kauen. Spür sie 10 Sekunden lang.', 'Kau ganz langsam, einmal, zweimal. Wie verändert sich der Geschmack? Dann schluck sie hinunter.'];

const LAEDT = ['Freunde treffen', 'zocken', 'Hausaufgaben', 'Streit', 'Musik hören', 'Sport', 'lange scrollen', 'draußen sein', 'ausschlafen', 'Lärm', 'mit Tieren', 'allein sein'];
const PAUSEN = [
  ['⚡', 'Mini-Pause · 2 Minuten', [['🪟', 'aus dem Fenster schauen'], ['🙆', 'strecken und recken'], ['💧', 'Wasser trinken'], ['🌬️', 'drei tiefe Atemzüge']]],
  ['🍽️', 'Große Pause · 15 Minuten', [['🚶', 'eine Runde laufen'], ['🗣️', 'mit Freunden reden'], ['🏀', 'Ball spielen'], ['🌳', 'raus an die Luft']]],
  ['🌙', 'Abend-Pause · nach der Schule', [['🎧', 'Musik hören'], ['✏️', 'zeichnen oder basteln'], ['🛋️', 'einfach mal nichts tun'], ['🐕', 'Zeit mit einem Tier']]],
];
const PARKPLATZ = ['in der Küche', 'im Wohnzimmer', 'im Flur', 'bei meinen Eltern', 'auf dem Schreibtisch, weit weg vom Bett'];

const STATIONEN = [['🎧', 'A', 'Musik', 'Hört zusammen ein Lied, das gute Laune macht. Augen zu, nur zuhören. Dann sucht jeder sein Lieblingsgeräusch darin.'], ['😂', 'B', 'Lachen', 'Zieht Witz-Karten und lest sie vor. Dann Lach-Yoga: Alle lachen „ha ha ha“ ohne Grund, bis es echt wird.'], ['🌳', 'C', 'Natur', 'Geht ans Fenster oder nach draußen. Findet: 3 Farben Grün, 2 Geräusche, 1 Geruch. Atmet dabei langsam.'], ['🎨', 'D', 'Kreativ', 'Malt zu ruhiger Musik ein Muster ohne Plan: Kreise, Wellen, Zacken. Nicht reden, nur malen.']];
const WITZE = ['Was macht ein Pirat am Computer? – Er drückt die Enter-Taste.', 'Was ist grün und klopft an die Tür? – Ein Klopfsalat.', 'Wie heißt ein Spanier ohne Auto? – Carlos.', 'Was ist ein Keks unter einem Baum? – Ein schattiges Plätzchen.', 'Welcher Bus ist über den Ozean gefahren? – Kolumbus.', 'Was macht ein Clown im Büro? – Faxen.', 'Was ist orange und läuft durch den Wald? – Eine Wanderine.', 'Was sagt der große Stift zum kleinen Stift? – Wachs-mal-Stift!', 'Treffen sich zwei Magneten. Sagt der eine: „Was soll ich heute bloß anziehen?“', 'Warum können Skelette schlecht lügen? – Weil man durch sie hindurchsieht.', 'Wie nennt man einen Bumerang, der nicht zurückkommt? – Stock.', 'Was ist rot und schlecht für die Zähne? – Ein Ziegelstein.'];
const DANKE_START = ['Danke, dass du …', 'Ich fand es toll, als du …', 'Du hast mir geholfen, als …', 'Ich mag an dir, dass …'];
const PLAN = [
  ['😴', 'Schlaf', [['⏰', 'jeden Tag zur gleichen Zeit ins Bett'], ['🅿️', 'Handy schläft draußen']]],
  ['🏃', 'Bewegung', [['🚶', 'jeden Tag 20 Minuten zu Fuß'], ['⚽', 'eine Sportart ausprobieren']]],
  ['💧', 'Essen und Trinken', [['💧', 'Wasser statt Limo'], ['🍎', 'ein Obst am Tag mehr']]],
  ['☕', 'Pausen', [['🪟', 'Mini-Pause beim Lernen'], ['🛋️', 'einmal am Tag nichts tun']]],
  ['💛', 'Kraftquellen', [['🎧', 'Lieblingsmusik'], ['🙏', 'jeden Abend an drei gute Dinge denken']]],
];
const WERKZEUGE = [['🖐️', '5-4-3-2-1 (#00)'], ['🎯', 'Mein kleines Ziel (#01)'], ['🧰', 'Mein Notfall-Koffer (#02)'], ['🪣', 'Der Stress-Eimer (#03)'], ['💪', 'Anspannen und loslassen (#03)'], ['⚖️', 'Gedanken vor Gericht (#04)'], ['🏋️', 'Mein innerer Trainer (#04)'], ['✋', 'Das starke Nein (#05)'], ['🚪', 'Ausstiegs-Plan mit Codewort (#05)'], ['📺', 'Die Fernbedienung gegen Wut (#06)'], ['💛', 'Die echte Entschuldigung (#06)'], ['🔎', 'Der Faktencheck (#07)'], ['🏄', 'Die Welle reiten (#07)'], ['🔋', 'Mein Akku-Plan (#08)']];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const AKKU_CSS = `
.zehn { display: flex; gap: 1.3mm; flex: none; align-items: center; }
.zehn b { font: 700 9.5pt 'Bricolage'; width: 26mm; }
.zehn span { width: 7.6mm; height: 7.6mm; border-radius: 50%; display: grid; place-items: center; font: 700 9pt 'Bricolage'; border: 0.45mm solid var(--km); color: var(--k); }
.vn { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.vn > div { border-radius: 4mm; padding: 3mm; display: grid; gap: 2mm; }
.vn h4 { font: 700 12pt 'Bricolage'; color: var(--k); }
.vn .zehn { gap: 1mm; } .vn .zehn b { width: auto; margin-right: 1mm; } .vn .zehn span { width: 5.8mm; height: 5.8mm; font-size: 8pt; }
table.lin { border-collapse: collapse; flex: none; width: 100%; }
table.lin th, table.lin td { border: 0.3mm solid var(--linie); padding: 1.3mm 1mm; text-align: center; font-size: 10pt; }
table.lin th { background: var(--kz); color: var(--k); font: 700 9pt 'Bricolage'; }
.versuche { display: flex; gap: 4mm; flex: none; flex-wrap: wrap; }
.rh2 { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.rh2 > div { border-radius: 4mm; padding: 3mm; display: grid; gap: 2mm; align-content: start; }
.rh2 h4 { font: 700 12pt 'Bricolage'; }
table.zucker { width: 100%; border-collapse: collapse; flex: none; }
table.zucker th { font: 700 8.5pt 'Bricolage'; padding: 0 1mm 1mm; text-align: center; color: var(--k); }
table.zucker td { border-top: 0.3mm solid var(--linie); padding: 2mm 1.5mm; font-size: 10.5pt; }
table.zucker td.e { font-family: 'Noto Color Emoji'; font-size: 17pt; width: 12mm; text-align: center; }
table.zucker td.f { width: 34mm; text-align: center; }
table.zucker td.f i { display: inline-block; width: 14mm; height: 7mm; border-bottom: 0.45mm solid #9aa2b1; }
.wuerfelreihe { display: flex; gap: 1.2mm; flex-wrap: wrap; }
.wuerfelreihe i { width: 4.5mm; height: 4.5mm; background: #fff; border: 0.35mm solid #9aa2b1; border-radius: 0.8mm; display: inline-block; }
table.ll { width: 100%; border-collapse: collapse; flex: none; }
table.ll th { font: 700 8.5pt 'Bricolage'; padding: 0 1mm 1mm; text-align: center; }
table.ll td { border-top: 0.3mm solid var(--linie); padding: 1.5mm 1.5mm; font-size: 10.3pt; }
table.ll td.c { width: 20mm; text-align: center; } table.ll td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid currentColor; border-radius: 50%; }
.akkubild { display: flex; justify-content: center; flex: none; }
.akkubild svg { width: 120mm; height: auto; }
.menue { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.menue > div { border: 0.5mm solid var(--km); border-radius: 4mm; padding: 2.5mm 3mm; display: grid; gap: 1.5mm; align-content: start; }
.menue h4 { font: 700 11pt 'Bricolage'; color: var(--k); }
.menue .tricks { grid-template-columns: 1fr !important; }
.stationen { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.stationen > div { background: var(--kz); border-radius: 4mm; padding: 3mm; display: grid; gap: 1.5mm; align-content: start; }
.stationen .k { display: flex; gap: 2mm; align-items: center; }
.stationen .e { font-family: 'Noto Color Emoji'; font-size: 20pt; }
.stationen b { font: 700 12.5pt 'Bricolage'; color: var(--k); }
.stationen p { font-size: 9.6pt; }
.akkuwahl { display: flex; gap: 1.5mm; align-items: center; }
.akkuwahl span { width: 7mm; height: 10mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; display: inline-block; }
.dankekarte { border: 0.6mm dashed var(--km); border-radius: 5mm; padding: 4mm 5mm; display: grid; gap: 2.5mm; flex: none; }
.dankekarte h4 { font: 700 15pt 'Bricolage'; color: var(--k); }
.dankekarte .z { height: 9mm; border-bottom: 0.3mm solid #c9d0da; }
.plan5 { display: grid; gap: 2mm; flex: none; }
.plan5 > div { display: grid; grid-template-columns: 34mm 1fr; gap: 3mm; align-items: center; border-radius: 3.5mm; padding: 2mm 3mm; background: var(--kz); }
.plan5 .t { display: flex; gap: 2mm; align-items: center; font: 700 11pt 'Bricolage'; color: var(--k); }
.plan5 .t .e { font-family: 'Noto Color Emoji'; font-size: 17pt; font-weight: 400; }
.plan5 .tricks { grid-template-columns: 1fr 1fr !important; }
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

// ---------------------------------------------------------------- Heft
function heft() {
  zuruecksetzen();
  const s = [];
  s.push(deckel('Schlafen, bewegen, Pausen machen und Kraft tanken', [['u-finn', 70], ['u-lea', 82], ['u-lio', 60], ['u-sami', 80], ['u-mia', 80], ['u-ben', 82]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Wie ein Handy braucht auch dein Körper Strom, und die wichtigste Ladestation ist der Schlaf. Im Schlaf sortiert das Gehirn, was du gelernt hast, und der Körper wächst und repariert sich. In diesem Kapitel stellt ihr euch nach Schlafenszeiten auf, testet eure Reaktion mit einem Lineal und sucht die Schlaf-Räuber.', [
    ['1.1', 'Die Schlaf-Linie', meta(['uhr', '20 Min'], ['raum', 'Raum'], ['klasse', 'Klasse'])],
    ['1.2', 'Der Lineal-Test', meta(['uhr', '25 Min'], ['paar', 'zu zweit'])],
    ['1.3', 'Räuber oder Helfer?', meta(['uhr', '25 Min'], ['gruppe', 'Teams'], ['raum', 'Raum'])],
    ['1.4', 'Die Schwere-Reise', meta(['uhr', '12 Min'], ['allein', 'allein'])],
  ], 'Wie lade ich nachts meinen Akku?', 'k1-kopf'));

  s.push(seite(1, `
    ${ueb('1.1', 'Die Schlaf-Linie', meta(['uhr', '20 Min'], ['raum', 'Raum'], ['klasse', 'Klasse']))}
    <p class="lead">Stellt euch ohne zu reden in eine Reihe: vorne, wer gestern am frühesten eingeschlafen ist, hinten, wer am spätesten eingeschlafen ist. Zeigt die Uhrzeit nur mit den Fingern. Dann noch einmal: Wer ist heute am frühesten aufgewacht?</p>
    <div style="display:flex;gap:6mm;flex-wrap:wrap;flex:none">${feld('Eingeschlafen um', 'Uhr', 14)}${feld('Aufgewacht um', 'Uhr', 14)}${feld('Geschlafen:', 'Stunden', 12)}</div>
    ${vorhersage('Wie viel Schlaf brauchen Jugendliche in deinem Alter?', ['6 bis 7 Stunden', '8 bis 10 Stunden', '11 bis 12 Stunden'])}
    ${ankreuzen('Habe ich genug geschlafen?', ['ja', 'fast', 'nein'])}
    <div class="vn">
      <div style="background:#eef0f6">${sprecher(peep('k1-muede', 36), 'Wieso bin ich abends nie müde?', 18)}</div>
      <div style="background:#eceafc">${sprecher(peep('k1-wach', 36), 'Und morgens komme ich nicht aus dem Bett!', 18)}</div>
    </div>
    ${wissen('Jugendliche brauchen <b>8 bis 10 Stunden</b> Schlaf. In der Pubertät stellt sich die innere Uhr um: Das Schlafhormon Melatonin kommt abends später. Darum wird man später müde. Das ist normal. Umso wichtiger ist es, abends nicht noch wach gehalten zu werden, zum Beispiel vom Handy.')}
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Der Lineal-Test', meta(['uhr', '25 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Wie schnell reagierst du? Eine Person hält ein Lineal senkrecht, die andere hält Daumen und Zeigefinger ganz unten bereit, ohne es zu berühren. Ohne Ankündigung lässt die erste Person los, und die zweite fängt es so schnell wie möglich.</p>
    ${vorhersage('Fangen die, die gut geschlafen haben, schneller?', ['ja, deutlich', 'ein bisschen', 'kein Unterschied'])}
    ${aktion('auge', 'So geht es', ['Lies ab, bei wie vielen Zentimetern du das Lineal gefangen hast. Weniger Zentimeter bedeutet schneller.', 'Dreimal versuchen, dann tauschen.', 'Nimm deinen besten Versuch und schau in der Tabelle nach, wie viele Millisekunden das sind.'])}
    <div class="versuche">${feld('1. Versuch', 'cm', 12)}${feld('2. Versuch', 'cm', 12)}${feld('3. Versuch', 'cm', 12)}${feld('Bester:', 'ms', 14)}</div>
    <table class="lin"><tr><th>Zentimeter</th>${LINEAL.map(([c]) => `<td>${c}</td>`).join('')}</tr><tr><th>Millisekunden</th>${LINEAL.map(([, m]) => `<td>${m}</td>`).join('')}</tr></table>
    ${teil('!', 'Die Klasse vergleicht: Durchschnitt der Gruppe, die 8 Stunden oder mehr geschlafen hat, und der Gruppe mit weniger Schlaf.')}
    <div style="display:flex;gap:6mm;flex-wrap:wrap;flex:none">${feld('😴 8 Stunden oder mehr:', 'cm', 14)}${feld('🥱 weniger als 8 Stunden:', 'cm', 14)}</div>
    ${wissen('In einer Klasse kann das Ergebnis auch Zufall sein. Große Studien zeigen aber deutlich: Wer zu wenig schläft, reagiert langsamer, macht mehr Fehler und kann sich schlechter konzentrieren. Nach einer Nacht ohne Schlaf ist man so langsam wie mit Alkohol im Blut.')}
  `));

  s.push(seite(1, `
    ${ueb('1.3', 'Räuber oder Helfer?', meta(['uhr', '25 Min'], ['gruppe', 'Teams'], ['raum', 'Raum']))}
    <p class="lead">Manche Dinge rauben dir den Schlaf, andere helfen dir beim Einschlafen. Ein Staffellauf zeigt, welches Team sie am schnellsten sortiert.</p>
    ${aktion('ball', 'Der Staffellauf', ['Jedes Team hat einen Stapel Karten. Vorne im Raum liegen zwei Kisten: Schlaf-Räuber und Schlaf-Helfer.', 'Die erste Person läuft mit einer Karte los, legt sie in eine Kiste und klatscht die nächste ab.', 'Welches Team ist zuerst fertig? Und welches hat am wenigsten Fehler?'])}
    <div class="rh2">
      <div style="background:#fbe3ea"><h4 style="color:#b23157">🦹 Schlaf-Räuber · Was kenne ich?</h4>${tickliste(RAEUBER, 1)}</div>
      <div style="background:#dcf2ec"><h4 style="color:#0b6b59">🦸 Schlaf-Helfer · Was probiere ich aus?</h4>${tickliste(HELFER, 1)}</div>
    </div>
    ${wissen('Das Licht vom Bildschirm sagt dem Gehirn: „Es ist noch Tag.“ Noch stärker hält aber wach, was auf dem Bildschirm passiert: Nachrichten, Spiele, Videos. Und Koffein aus Cola oder Energy-Drinks wirkt viele Stunden. Wer um 17 Uhr eine Dose trinkt, hat um 23 Uhr noch die Hälfte davon im Körper.')}
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Die Schwere-Reise', meta(['uhr', '12 Min'], ['allein', 'allein']))}
    <p class="lead">Diese Übung kannst du abends im Bett machen, wenn du nicht einschlafen kannst. Eure Lehrerin oder euer Lehrer liest langsam vor.</p>
    ${aktion('herz', 'So geht es', SCHWERE)}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k1-ruhe', 52)}</div>
    ${ankreuzen('Meine Arme haben sich angefühlt:', ['schwer', 'warm', 'nichts Besonderes'])}
    ${ankreuzen('Probiere ich heute Abend im Bett aus:', ['ja', 'vielleicht', 'nein'])}
    ${check(['Ich weiß, wie viel Schlaf ich brauche.', 'Ich kenne drei Schlaf-Räuber.', 'Ich kenne eine Übung zum Einschlafen.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Bewegung ist wie ein Ladekabel für den Kopf: Danach kann man sich besser konzentrieren und hat bessere Laune. Und was du isst und trinkst, ist der Treibstoff. In diesem Kapitel misst du, was drei Minuten Bewegung bewirken, erfindest eine Bewegungspause, jagst den Zucker in Getränken und isst eine Rosine so langsam wie noch nie.', [
    ['2.1', 'Das Energie-Experiment', meta(['uhr', '20 Min'], ['klasse', 'Klasse'])],
    ['2.2', 'Erfindet eine Bewegungspause', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['2.3', 'Die Zucker-Detektive', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['2.4', 'Die Rosinen-Übung', meta(['uhr', '12 Min'], ['allein', 'allein'])],
  ], 'Was gibt meinem Körper Energie?', 'k2-kopf'));

  s.push(seite(2, `
    ${ueb('2.1', 'Das Energie-Experiment', meta(['uhr', '20 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Was machen drei Minuten Bewegung mit dir? Miss vorher und nachher.</p>
    ${vorhersage('Wie ändert sich deine Laune nach drei Minuten Bewegung?', ['besser', 'gleich', 'schlechter'])}
    ${teil('1', 'Vorher: Leg zwei Finger an den Hals und zähl 15 Sekunden lang deinen Puls. Mal 4 nehmen. Dann Laune und Wachheit einkreisen.')}
    ${feld('Puls vorher:', 'Schläge pro Minute', 14)}
    ${zehner('Laune')}
    ${zehner('Wachheit')}
    ${aktion('ball', 'Drei Minuten Bewegung', 'Eure Lehrerin oder euer Lehrer macht Musik an: eine Minute auf der Stelle laufen, eine Minute Hampelmann, eine Minute tanzen, wie ihr wollt.')}
    ${teil('2', 'Nachher: noch einmal messen und einkreisen.')}
    ${feld('Puls nachher:', 'Schläge pro Minute', 14)}
    ${zehner('Laune')}
    ${zehner('Wachheit')}
    ${wissen('Bei Bewegung pumpt das Herz mehr Blut und Sauerstoff ins Gehirn, und der Körper schüttet Stoffe aus, die gute Laune machen. Schon wenige Minuten wirken. Jugendliche sollten jeden Tag insgesamt <b>60 Minuten</b> in Bewegung sein, so dass sie ein bisschen außer Atem kommen.')}
  `));

  s.push(seite(2, `
    ${ueb('2.2', 'Erfindet eine Bewegungspause', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Eure Gruppe erfindet eine Bewegungspause von einer Minute, die die ganze Klasse in Zukunft machen kann, wenn alle müde sind.</p>
    ${aktion('karten', 'So geht es', ['Zieht drei Baustein-Karten. Ihr dürft eine davon gegen eine neue tauschen.', 'Baut daraus eine Pause von einer Minute. Gebt ihr einen Namen.', 'Übt sie ein, dann bringt ihr sie der Klasse bei. Alle machen mit.', 'Die Klasse stimmt ab: Welche Pause wird unsere Klassen-Pause?'])}
    ${teil('!', 'Unsere Bausteine. Kreuzt an.')}
    ${tickliste(BAUSTEINE, 3)}
    ${feld('Unsere Pause heißt:', '', 70)}
    ${teil('!', 'Wie hast du dich gestern bewegt? Kreuz an.')}
    ${tickliste(BEWEGT, 4)}
    ${feld('Gestern war ich ungefähr', 'Minuten in Bewegung.', 14)}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${peep('k2-sport', 44)}</div>
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Die Zucker-Detektive', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Wie viele Zuckerwürfel stecken in einem Getränk? Ein Würfel sind etwa 3 Gramm Zucker. Schätzt in der Gruppe und baut eure Schätzung mit echten Würfeln auf. Dann löst eure Lehrerin oder euer Lehrer auf.</p>
    <table class="zucker"><thead><tr><th></th><th></th><th>unsere Schätzung</th><th>in Wirklichkeit</th></tr></thead><tbody>
      ${GETRAENKE.map(([e, n, m]) => `<tr><td class="e">${e}</td><td><b>${n}</b> · ${m}</td><td class="f"><i></i> Würfel</td><td class="f"><i></i> Würfel</td></tr>`).join('')}
    </tbody></table>
    ${ankreuzen('Was hat dich am meisten überrascht?', GETRAENKE.slice(0, 5).map(([, n]) => n)).replace('class="ankreuzen"', 'class="ankreuzen umbruch"')}
    ${wissen('Fachleute empfehlen: höchstens etwa <b>8 bis 16 Würfel</b> freien Zucker am Tag, für alles zusammen. Eine Flasche Cola hat schon mehr. Zucker gibt schnell Energie, aber nach einer Stunde kommt das Tief: müde und hungrig. Länger hält Energie aus Vollkorn, Obst, Gemüse, Nüssen und Milchprodukten. Der beste Durstlöscher: Wasser.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k2-essen', 44), 'So viel Zucker in einer Flasche?', 20)}</div>
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Die Rosinen-Übung', meta(['uhr', '12 Min'], ['allein', 'allein']))}
    <p class="lead">Meistens essen wir nebenbei, beim Handy oder beim Fernsehen, und merken kaum, was wir essen. Heute isst du eine einzige Rosine, so langsam wie noch nie.</p>
    ${aktion('herz', 'So geht es', ROSINE)}
    ${ankreuzen('Die Rosine hat geschmeckt:', ['intensiver als sonst', 'wie immer', 'komisch'])}
    ${ankreuzen('Am meisten überrascht hat mich:', ['das Aussehen', 'das Geräusch', 'der Geruch', 'der Geschmack']).replace('class="ankreuzen"', 'class="ankreuzen umbruch"')}
    ${wissen('Wer langsam und aufmerksam isst, schmeckt mehr und merkt früher, wann er satt ist. Probier es bei der nächsten Mahlzeit: die ersten drei Bissen ohne Handy und ganz bewusst.')}
    <div style="flex:1"></div>
    ${check(['Ich weiß, was Bewegung mit meiner Laune macht.', 'Ich weiß, wie viel Zucker in Getränken steckt.', 'Ich kann bewusst und langsam essen.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Nicht jede Pause erholt. Wer in der Pause nur aufs Handy schaut, ist danach oft genauso müde wie vorher. In diesem Kapitel findest du heraus, was deinen Akku lädt und was ihn leert, vergleichst zwei Arten von Pausen und testest, wie lang sich eine Minute ohne alles anfühlt.', [
    ['3.1', 'Lädt oder leert?', meta(['uhr', '20 Min'], ['klasse', 'Klasse'])],
    ['3.2', 'Das Pausen-Experiment', meta(['uhr', '30 Min'], ['klasse', 'Klasse'])],
    ['3.3', 'Mein Pausen-Menü', meta(['uhr', '20 Min'], ['allein', 'allein'])],
    ['3.4', 'Eine Minute ohne alles', meta(['uhr', '15 Min'], ['klasse', 'Klasse'])],
  ], 'Welche Pausen laden meinen Akku wirklich?', 'k3-kopf'));

  s.push(seite(3, `
    ${ueb('3.1', 'Lädt oder leert?', meta(['uhr', '20 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Eure Lehrerin oder euer Lehrer liest etwas vor. Wenn es deinen Akku <b>lädt</b>, steh auf. Wenn es ihn <b>leert</b>, bleib sitzen. Schau dich um: Bei allen gleich? Dann kreuz an.</p>
    <table class="ll"><thead><tr><th></th><th style="color:#0e8a73">🔋 lädt</th><th style="color:#d4446c">🪫 leert</th></tr></thead><tbody>
      ${LAEDT.map((t) => `<tr><td>${esc(t)}</td><td class="c" style="color:#0e8a73"><i></i></td><td class="c" style="color:#d4446c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${teil('!', 'Wie voll ist dein Akku gerade? Mal so viele Felder aus, wie es passt.')}
    <div class="akkubild">${akkuSvg()}</div>
    ${wissen('Was lädt und was leert, ist bei jedem anders. Für die eine ist allein sein Erholung, für den anderen Stress. Wichtig ist, dass du deine eigenen Ladestationen kennst.')}
  `));

  s.push(seite(3, `
    ${ueb('3.2', 'Das Pausen-Experiment', meta(['uhr', '30 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Zwei Pausen, je fünf Minuten. Danach gibst du jeweils an, wie erholt du dich fühlst.</p>
    ${vorhersage('Welche Pause erholt dich mehr?', ['Pause A: Bildschirm', 'Pause B: Bewegung und reden', 'beide gleich'])}
    <div class="vn">
      <div style="background:#eceafc"><h4>📺 Pause A · Bildschirm</h4><p class="klein">Ihr schaut kurze Videos auf der Leinwand, eins nach dem anderen.</p>${zehner('Erholt')}</div>
      <div style="background:#dcf2ec"><h4 style="color:#0b6b59">🚶 Pause B · Bewegung und reden</h4><p class="klein">Ihr geht im Raum oder auf dem Flur herum, schaut aus dem Fenster, redet.</p>${zehner('Erholt')}</div>
    </div>
    ${aktion('stift', 'Nach jeder Pause', 'Löst die Aufgabe auf der Tafel, zum Beispiel ein Wörter-Rätsel. Wie leicht fällt es dir? Kreuz an.')}
    ${ankreuzen('Das Rätsel nach Pause A war:', ['leicht', 'mittel', 'schwer'])}
    ${ankreuzen('Das Rätsel nach Pause B war:', ['leicht', 'mittel', 'schwer'])}
    <div class="zwei" style="align-items:end;flex:1">
      ${wissen('In einer Studie lösten Studierende nach einer Handy-Pause weniger Aufgaben als nach einer Pause ohne Handy. Der Bildschirm füttert den Kopf weiter mit Neuem, statt ihn ausruhen zu lassen. Am besten erholen Bewegung, Natur und Gespräche.')}
      ${peep('k3-handy', 50)}
    </div>
  `));

  s.push(seite(3, `
    ${ueb('3.3', 'Mein Pausen-Menü', meta(['uhr', '20 Min'], ['allein', 'allein']))}
    <p class="lead">Stell dir dein Pausen-Menü zusammen, wie im Restaurant. Kreuz in jedem Gang mindestens eine Pause an, die du diese Woche ausprobierst.</p>
    <div class="menue">${PAUSEN.map(([e, t, l]) => `<div><h4>${e} ${t}</h4>${tickliste(l, 1)}</div>`).join('')}</div>
    ${teil('!', 'Und wo schläft dein Handy heute Nacht? Kreuz an.')}
    ${tickliste(PARKPLATZ.map((t) => ['🅿️', t]), 2)}
    ${regel('Die Handy-Regel für den Abend: Eine Stunde vor dem Schlafen hat das Handy Feierabend. Es schläft draußen, und du nimmst einen echten Wecker.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k3-pause', 48), 'Mein Handy hat ab 21 Uhr Feierabend.', 22)}</div>
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Eine Minute ohne alles', meta(['uhr', '15 Min'], ['klasse', 'Klasse']))}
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
  s.push(opener(4, 'Kraft tanken heißt: Dinge tun, die gute Gefühle machen. Musik, Lachen, Natur, etwas Kreatives oder Danke sagen. Gute Gefühle sind wie ein Polster für schwere Tage. In diesem Kapitel probierst du vier Kraftquellen an Stationen aus, testest, was ein Dankeschön mit deiner Laune macht, und baust deinen Akku-Plan. Zum Schluss schaust du auf das ganze Kompass-Jahr zurück.', [
    ['4.1', 'Die Energie-Tankstelle', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'], ['raum', 'Stationen'])],
    ['4.2', 'Das Danke-Experiment', meta(['uhr', '20 Min'], ['allein', 'allein'])],
    ['4.3', 'Mein Akku-Plan', meta(['uhr', '15 Min'], ['allein', 'allein'])],
    ['4.4', 'Mein Kompass-Jahr', meta(['uhr', '20 Min'], ['klasse', 'Klasse'])],
  ], 'Was macht mich stark?', 'k4-kopf'));

  s.push(seite(4, `
    ${ueb('4.1', 'Die Energie-Tankstelle', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'], ['raum', 'Stationen']))}
    <p class="lead">Vier Stationen, vier Kraftquellen. Eure Gruppe bleibt sechs Minuten an jeder Station. Danach malst du aus, wie sehr die Station deinen Akku geladen hat.</p>
    <div class="stationen">${STATIONEN.map(([e, n, t, b]) => `<div><div class="k"><span class="e">${e}</span><b>Station ${n} · ${t}</b></div><p>${b}</p><div class="akkuwahl"><span class="klein" style="width:auto;height:auto;border:0">geladen:</span>${'<span></span>'.repeat(5)}</div></div>`).join('')}</div>
    ${ankreuzen('Meine stärkste Kraftquelle war:', STATIONEN.map(([, , t]) => t))}
    ${wissen('Gute Gefühle machen nicht nur kurz Spaß. Wer oft Freude, Ruhe oder Stolz erlebt, hat mehr Kraft für schwierige Zeiten. Die Forschung nennt das: Gute Gefühle bauen Reserven auf.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k4-musik', 48), 'Musik an, und der Tag ist besser!', 22)}</div>
  `));

  s.push(seite(4, `
    ${ueb('4.2', 'Das Danke-Experiment', meta(['uhr', '20 Min'], ['allein', 'allein']))}
    <p class="lead">Macht Danke sagen glücklich? Und wen: den, der dankt, oder den, der den Dank bekommt? Miss deine Laune vorher und nachher.</p>
    ${vorhersage('Ändert sich deine Laune, wenn du jemandem Danke schreibst?', ['besser', 'gleich', 'schlechter'])}
    ${zehner('Laune vorher')}
    ${teil('!', 'Denk an jemanden, der dir geholfen hat oder dir wichtig ist: in der Klasse, in der Familie, im Verein. Schreib eine kurze Danke-Karte. Schneide sie aus und gib sie ab, wenn du magst.')}
    ${satzchips(DANKE_START)}
    <div class="dankekarte"><h4>💌 Danke!</h4><span class="klein">Für:</span><div class="z"></div><div class="z"></div><div class="z"></div><span class="klein" style="text-align:right">Von:</span></div>
    ${zehner('Laune nachher')}
    <div class="zwei" style="align-items:end;flex:1">
      ${wissen('In Studien fühlten sich Menschen nach einem Dankesbrief deutlich glücklicher, oft noch Wochen später. Und fast alle unterschätzen, wie sehr sich der andere über den Dank freut.')}
      ${peep('k4-danke', 46)}
    </div>
  `));

  s.push(seite(4, `
    ${ueb('4.3', 'Mein Akku-Plan', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Fünf Ladestationen hast du in diesem Heft kennengelernt. Kreuz bei jeder <b>einen</b> kleinen Schritt an, den du in den nächsten zwei Wochen ausprobierst.</p>
    <div class="plan5">${PLAN.map(([e, t, l]) => `<div><span class="t"><span class="e">${e}</span>${t}</span>${tickliste(l, 2)}</div>`).join('')}</div>
    ${teil('!', 'So voll soll mein Akku in zwei Wochen sein. Mal aus.')}
    <div class="akkubild">${akkuSvg()}</div>
    ${wissen('Kleine Schritte wirken mehr als große Vorsätze. Wer jeden Tag nur eine Sache anders macht, merkt nach zwei Wochen einen Unterschied. Und wenn es einen Tag nicht klappt: am nächsten Tag einfach weitermachen.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${peep('k4-stolz', 44)}</div>
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Mein Kompass-Jahr', meta(['uhr', '20 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Ein ganzes Jahr Kompass liegt hinter dir: neun Hefte, viele Werkzeuge. Welche drei nimmst du mit? Kreuz an.</p>
    ${tickliste(WERKZEUGE, 2)}
    ${aktion('klasse', 'Zum Abschluss: der Applaus-Tunnel', ['Die Klasse stellt sich in zwei Reihen gegenüber auf und bildet einen Tunnel.', 'Eine Person nach der anderen geht oder läuft durch den Tunnel. Alle klatschen, jubeln und rufen ihren Namen.', 'Wer durch ist, stellt sich hinten an. Bis jeder einmal durch war, auch die Lehrperson.'])}
    ${ankreuzen('Durch den Tunnel zu gehen war:', ['super', 'okay', 'peinlich, aber schön'])}
    ${check(['Ich kenne meine fünf Ladestationen.', 'Ich habe einen Akku-Plan für die nächsten zwei Wochen.', 'Ich habe drei Werkzeuge, die ich mitnehme.'])}
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Karten
function karten() {
  const b = [];
  const ro = ['#b23157', '#fbe3ea'], gr = ['#0b6b59', '#dcf2ec'], vi = ['#3d33a8', '#eceafc'], or = ['#a35f00', '#fdf0d8'];
  b.push(`<section class="ecke" style="background:#fbe3ea"><span class="e">🦹</span><h1 style="color:#b23157">Schlaf-Räuber</h1><p style="font-size:11pt;color:#5b6474">an die Kiste kleben · Übung 1.3</p></section>`);
  b.push(`<section class="ecke" style="background:#dcf2ec"><span class="e">🦸</span><h1 style="color:#0b6b59">Schlaf-Helfer</h1><p style="font-size:11pt;color:#5b6474">an die Kiste kleben · Übung 1.3</p></section>`);
  b.push(raster('Staffellauf: Räuber oder Helfer?', 'Übung 1.3 · 1 Satz pro Team · gemischt austeilen', [...RAEUBER.slice(0, 6), ...HELFER.slice(0, 6)].map(([e, w]) => karte('Schlaf', vi[0], vi[1], 'Räuber oder Helfer?', { e, w }))));
  b.push(raster('Staffellauf: Räuber oder Helfer? (Teil 2)', 'Übung 1.3', [...RAEUBER.slice(6), ...HELFER.slice(6)].map(([e, w]) => karte('Schlaf', vi[0], vi[1], 'Räuber oder Helfer?', { e, w })).concat(Array(8).fill(leerkarte('Schlaf', vi[0], vi[1], 'eigene Idee')))));
  b.push(raster('Baustein-Karten für die Bewegungspause', 'Übung 2.2 · 1 Satz pro Gruppe', BAUSTEINE.map(([e, w]) => karte('Baustein', gr[0], gr[1], 'Übung 2.2', { e, w }))));
  STATIONEN.forEach(([e, n, t, txt]) => b.push(`<section class="ecke" style="background:#fdf0d8"><span class="e">${e}</span><h1 style="color:#a35f00">Station ${n}<br>${t}</h1><p>${txt}</p><p style="font-size:11pt;color:#5b6474">6 Minuten · dann ausmalen, wie sehr es geladen hat · Übung 4.1</p></section>`));
  b.push(raster('Witz-Karten für Station B', 'Übung 4.1', WITZE.map((w) => karte('Witz', or[0], or[1], 'Station B', { e: '😂', w }, 'text'))));
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const VIDEOS = [vid('schlaf', 'Kapitel 1: Warum Jugendliche später müde werden'), vid('sport', 'Kapitel 2: Was Bewegung im Gehirn bewirkt')];

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #08 · für Lehrpersonen</div><h1>Akku · vier Doppelstunden</h1>
    <p>Die Schüler erkunden, was ihre Energie auffüllt: Schlaf, Bewegung, Essen und Trinken, Pausen und Kraftquellen. Sie messen selbst nach (Reaktionszeit, Puls, Laune, Zeitgefühl), sortieren im Staffellauf, schätzen Zucker mit echten Würfeln und probieren Kraftquellen an Stationen aus. Das Heft schließt das Kompass-Jahr mit einem Rückblick ab.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Schlaf</b><br>Die Schlaf-Linie · Experiment Lineal-Test · Staffellauf Räuber oder Helfer? · Die Schwere-Reise</div>
    <div ${kap(2)}><b>2 · Bewegen und essen</b><br>Das Energie-Experiment · Erfindet eine Bewegungspause · Die Zucker-Detektive · Die Rosinen-Übung</div>
    <div ${kap(3)}><b>3 · Pausen und Handy</b><br>Lädt oder leert? · Das Pausen-Experiment · Mein Pausen-Menü · Eine Minute ohne alles</div>
    <div ${kap(4)}><b>4 · Kraft tanken</b><br>Die Energie-Tankstelle mit vier Stationen · Das Danke-Experiment · Mein Akku-Plan · Mein Kompass-Jahr mit Applaus-Tunnel</div>
  </div>
  <div class="box warn"><b>Damit sich alle trauen:</b> Schlaf, Essen und Körper sind persönliche Themen. Niemand muss Zahlen nennen. Keine Bewertung von Körpern oder Gewicht, keine Kalorien. Achten Sie auf Schüler, die auffällig wenig schlafen oder essen, und sprechen Sie sie nach der Stunde allein an.</div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Schlaf <span>Doppelstunde · Heft S. 2–6</span></h2>
  <p><b>Ziel:</b> Die Schüler kennen ihren Schlafbedarf und die Verschiebung der inneren Uhr in der Pubertät, erleben in einem Experiment den Zusammenhang von Schlaf und Reaktion, kennen Schlaf-Räuber und -Helfer und eine Übung zum Einschlafen.</p>
  <h3>Material</h3><ul><li>Heft S. 2–6; ein 30-cm-Lineal pro Paar</li><li>Räuber- und Helfer-Karten (Kartenbogen S. 3–4), 1 Satz pro Team; zwei Kisten mit den Schildern (S. 1–2)</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 2.`, 'Heft S. 2'],
    ['3–23', `<b>1.1 Die Schlaf-Linie.</b> Stumme Aufstellung zweimal, dann eintragen und Vorhersage. Auflösen: 8 bis 10 Stunden. ${sag('Später müde werden ist normal. Aber dein Körper braucht trotzdem seine Stunden.')}`, 'Heft S. 3'],
    ['23–48', `<b>1.2 Der Lineal-Test.</b> Vorzeigen, dann Paare. Danach an der Tafel zwei Spalten (8 Stunden oder mehr, weniger) mit dem besten Wert jedes Schülers; Durchschnitt grob bilden.`, 'Lineale, Heft S. 4'],
    ['48–73', `<b>1.3 Räuber oder Helfer?</b> Staffellauf mit 3 bis 4 Teams, dann gemeinsam kontrollieren. Danach ankreuzen.`, 'Karten, Kisten, Heft S. 5'],
    ['73–88', `<b>1.4 Die Schwere-Reise.</b> Langsam vorlesen, mit Pausen. Das Zurücknehmen am Ende nicht vergessen.`, 'Heft S. 6'],
    ['88–100', `<b>Kapitel-Check.</b>`, 'Heft S. 6'],
  ])}
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> Die Schlaf-Linie nur einmal (Einschlafzeit); beim Staffellauf nur den ersten Kartenbogen.</div>
  <div class="box warn"><b>Darauf achten.</b> Beim Lineal-Test keine Rangliste und kein Auslachen. Wenn die Gruppen keinen Unterschied zeigen, ist das kein Fehler: Kleine Gruppen schwanken stark. Genau das kann man besprechen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Schlafbedarf: Für 13- bis 18-Jährige werden 8 bis 10 Stunden empfohlen (American Academy of Sleep Medicine, Paruthi u. a., 2016). · Verschiebung der inneren Uhr in der Pubertät: Mary Carskadon. · Schlafmangel und Reaktion: 17 bis 19 Stunden ohne Schlaf beeinträchtigen die Leistung ähnlich wie 0,5 Promille Alkohol (Williamson und Feyer, 2000). · Lineal-Test: Fallzeit t = √(2s/g). · Koffein: Halbwertszeit etwa 5 bis 6 Stunden. · Schwere-Reise: angelehnt an das Autogene Training (J. H. Schultz).</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Bewegen und essen <span>Doppelstunde · Heft S. 7–11</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben die Wirkung kurzer Bewegung auf Puls, Laune und Wachheit, entwickeln eine Bewegungspause für die Klasse, schätzen den Zuckergehalt von Getränken realistischer ein und erleben achtsames Essen.</p>
  <h3>Material</h3><ul><li>Heft S. 7–11; Musik</li><li>Baustein-Karten (Kartenbogen S. 5), 1 Satz pro Gruppe</li><li>Eine Packung Würfelzucker, leere Getränkeflaschen oder Fotos davon</li><li>Rosinen oder Apfelstücke (vorher nach Allergien fragen)</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 7.`, 'Heft S. 7'],
    ['3–23', `<b>2.1 Das Energie-Experiment.</b> Pulsmessen vorzeigen. Vorher messen, drei Minuten Bewegung mit Musik, nachher messen. Per Handzeichen: Bei wem ist die Laune gestiegen?`, 'Musik, Heft S. 8'],
    ['23–48', `<b>2.2 Bewegungspause erfinden.</b> 10 Minuten Gruppenarbeit, dann jede Gruppe 1 Minute vor der Klasse. Abstimmung. Die Siegerpause im Alltag nutzen!`, 'Baustein-Karten, Heft S. 9'],
    ['48–73', `<b>2.3 Die Zucker-Detektive.</b> Gruppen schätzen und bauen mit Würfeln. Auflösung (Richtwerte, je nach Marke unterschiedlich): ${GETRAENKE.map(([, n, m, w]) => `${n} ${m}: etwa ${w}`).join(' · ')} Würfel zu 3 g. ${sag('Der beste Durstlöscher kostet fast nichts: Wasser.')}`, 'Würfelzucker, Heft S. 10'],
    ['73–88', `<b>2.4 Die Rosinen-Übung.</b> Langsam anleiten, viele Pausen.`, 'Rosinen, Heft S. 11'],
    ['88–100', `<b>Kapitel-Check.</b>`, 'Heft S. 11'],
  ])}
  <div class="box" ${kap(2)}><b>Wenn die Zeit knapp ist.</b> Die Bewegungspausen nur von zwei Gruppen vorführen lassen, die anderen in den nächsten Stunden.</div>
  <div class="box warn"><b>Darauf achten.</b> Bei Schülern mit Einschränkungen die Bewegung anpassen (im Sitzen, mit den Armen). Beim Thema Essen nicht von „gut“ und „schlecht“ sprechen und keine Diät-Tipps geben; es geht um Energie, nicht um Gewicht.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Bewegung: Die WHO empfiehlt Kindern und Jugendlichen von 5 bis 17 Jahren täglich durchschnittlich 60 Minuten mäßige bis intensive Bewegung (WHO, 2020). Schon kurze Bewegungsphasen verbessern Stimmung und Aufmerksamkeit (u. a. Übersichtsarbeiten zu „Bewegten Pausen“). · Zucker: WHO-Empfehlung, freie Zucker unter 10 % der Energie, besser unter 5 % (WHO, 2015). · Rosinen-Übung: klassische Einstiegsübung aus MBSR (Jon Kabat-Zinn).</div>

  <h2 class="kap" ${kap(3)}>Kapitel 3 · Pausen und Handy <span>Doppelstunde · Heft S. 12–16</span></h2>
  <p><b>Ziel:</b> Die Schüler erkennen ihre persönlichen Ladestationen, vergleichen Bildschirm- und Bewegungspausen, planen erholsame Pausen und einen Handy-Feierabend und erleben bewusstes Nichtstun.</p>
  <h3>Material</h3><ul><li>Heft S. 12–16; Stoppuhr</li><li>Für 3.2: 5 Minuten kurze, harmlose Videos (zum Beispiel Tier- oder Sportclips) und zwei kleine Rätsel an der Tafel (zum Beispiel Buchstabensalat)</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 12.`, 'Heft S. 12'],
    ['3–23', `<b>3.1 Lädt oder leert?</b> Die zwölf Punkte vorlesen, aufstehen oder sitzen bleiben. ${sag('Schaut euch um: Was den einen lädt, leert den anderen.')} Dann ankreuzen und Akku ausmalen.`, 'Heft S. 13'],
    ['23–53', `<b>3.2 Das Pausen-Experiment.</b> Vorhersage. Pause A (5 Minuten Videos), Bewertung, Rätsel 1. Pause B (5 Minuten Bewegung und Gespräch), Bewertung, Rätsel 2. Per Handzeichen auswerten.`, 'Videos, Rätsel, Heft S. 14'],
    ['53–73', `<b>3.3 Mein Pausen-Menü.</b> Allein ankreuzen, zwei Schüler stellen ihr Menü vor.`, 'Heft S. 15'],
    ['73–88', `<b>3.4 Eine Minute ohne alles.</b> Stoppuhr; Sie notieren grob, wann wer aufsteht, und sagen es danach jedem. Dann zwei Minuten Wolken schauen.`, 'Stoppuhr, Heft S. 16'],
    ['88–100', `<b>Kapitel-Check.</b>`, 'Heft S. 16'],
  ])}
  <div class="box" ${kap(3)}><b>Wenn die Zeit knapp ist.</b> Das Pausen-Experiment mit je drei Minuten Pause und ohne Rätsel.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Handy-Pausen: In einem Experiment lösten Teilnehmende nach einer Pause am Handy weniger Aufgaben als nach Pausen ohne Handy (Kang und Kurtzberg, 2019). · Erholung durch Natur und „sanfte Faszination“: Attention Restoration Theory (Kaplan, 1995). · Langeweile und Kreativität: Mann und Cadman (2014). · Zeitschätzung: Ohne äußere Reize schätzen Menschen eine Minute sehr unterschiedlich.</div>

  <h2 class="kap" ${kap(4)}>Kapitel 4 · Kraft tanken <span>Doppelstunde · Heft S. 17–21</span></h2>
  <p><b>Ziel:</b> Die Schüler probieren vier Kraftquellen aus, erleben die Wirkung von Dankbarkeit, legen einen persönlichen Akku-Plan fest und schauen auf die Werkzeuge des Kompass-Jahres zurück.</p>
  <h3>Material</h3><ul><li>Heft S. 17–21; Scheren</li><li>Stationen-Plakate (Kartenbogen S. 6–9); für A ein Gute-Laune-Lied, für B die Witz-Karten (S. 10), für D Papier, Stifte und ruhige Musik</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 17.`, 'Heft S. 17'],
    ['3–33', `<b>4.1 Die Energie-Tankstelle.</b> Vier Gruppen, je 6 Minuten pro Station, Wechsel auf Ihr Zeichen. Station C bei Bedarf am Fenster.`, 'Plakate, Material, Heft S. 18'],
    ['33–53', `<b>4.2 Das Danke-Experiment.</b> Laune vorher, Karte schreiben, Laune nachher. Wer mag, gibt die Karte direkt ab. ${sag('Ihr müsst die Karte nicht abgeben. Aber probiert es mal aus.')}`, 'Scheren, Heft S. 19'],
    ['53–68', `<b>4.3 Mein Akku-Plan.</b> Allein ankreuzen.`, 'Heft S. 20'],
    ['68–90', `<b>4.4 Mein Kompass-Jahr.</b> Drei Werkzeuge ankreuzen, einige Schüler nennen ihres. Dann Applaus-Tunnel, Sie gehen als Letzte oder Letzter durch.`, 'Heft S. 21'],
    ['90–100', `<b>Kapitel-Check.</b> In zwei Wochen: zwei Minuten Rückblick auf den Akku-Plan.`, 'Heft S. 21'],
  ])}
  <div class="box" ${kap(4)}><b>Wenn die Zeit knapp ist.</b> Die Stationen auf 5 Minuten kürzen; den Akku-Plan zu Hause ausfüllen.</div>
  <div class="box warn"><b>Darauf achten.</b> Beim Danke-Experiment darauf achten, dass niemand leer ausgeht: Schreiben Sie selbst Karten an Schüler, die vielleicht keine bekommen. Beim Applaus-Tunnel darf, wer nicht laufen will, langsam gehen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Positive Gefühle bauen Ressourcen auf: Broaden-and-Build-Theorie (Barbara Fredrickson). · Dankbarkeit: Dankbarkeitsbriefe und -besuche steigern das Wohlbefinden (Seligman u. a., 2005); Absender unterschätzen die Freude der Empfänger (Kumar und Epley, 2018). · Kleine Schritte und Gewohnheiten: Umsetzungsabsichten (Gollwitzer).</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${VIDEOS.map(videoBox).join('')}</div>
  `;
}

// ---------------------------------------------------------------- Ausgabe
await ausgeben(ZIEL, [
  ['Kompass-08-Akku-Heft', 'Kompass #08 Akku · Heft', HEFT_CSS + AKKU_CSS, heft()],
  ['Kompass-08-Akku-Karten', 'Kompass #08 Akku · Karten', KARTEN_CSS, karten()],
  ['Kompass-08-Akku-Lehrer', 'Kompass #08 Akku · Ablauf', LEHRER_CSS, lehrer(), lehrerFuss('Kompass #08 · Akku · für Lehrpersonen')],
]);
