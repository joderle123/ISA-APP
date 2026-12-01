// KOMPASS #03 „Druck“ – Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde, gebaut nach dem Vorgehen von Kompass #01 Kapitel 1 (siehe README.md).
//   1 Was stresst mich? · 2 Was passiert bei Stress? · 3 Plan statt Panik · 4 Prüfung? Ich bin bereit
//   node tools/kompass/druck.mjs [<zielordner>]        (Standard: offline/kompass)
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ideen, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, zeichnen, skala, rahmen, HEFT_CSS, KARTEN_CSS, LEHRER_CSS, videoBox, lehrerFuss, zeitplan, sag, ausgeben, raster, karte, leerkarte } from './basis.mjs';
import { vid } from './videos.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-druck.json');
const KAP = kapitel({
  1: ['Was stresst mich?', 'Stress erkennen'],
  2: ['Was passiert bei Stress?', 'Körper und Leistung'],
  3: ['Plan statt Panik', 'Aufgaben und Zeit einteilen'],
  4: ['Prüfung? Ich bin bereit', 'Lernen und Prüfungsangst'],
});
const { seite, opener, deckel, zuruecksetzen } = rahmen({ nr: '03', thema: 'Druck', KAP, peep });

// Zufallszahlen mit festem Startwert, damit die Felder bei jedem Bau gleich aussehen
function zufall(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------------------------------------------------------------- Inhalte
const BAROMETER = ['Morgen ist ein Mathe-Test.', 'Du sollst vor der Klasse etwas vorstellen.', 'Du hast Streit mit deiner besten Freundin.', 'Zu Hause streiten sich alle.', 'Dein Handy-Akku ist leer, und du bist unterwegs.', 'Du kommst zu spät zum Unterricht.', 'Am Wochenende ist ein wichtiges Spiel.', 'Du hast viele Hausaufgaben auf einmal.', 'Jemand antwortet seit Stunden nicht auf deine Nachricht.', 'Du bist neu in einer Gruppe.'];
const TROPFEN = [['📚', 'Tests'], ['🏠', 'Ärger zu Hause'], ['📱', 'Nachrichten'], ['👫', 'Streit mit Freunden'], ['⏰', 'zu wenig Zeit'], ['😴', 'zu wenig Schlaf'], ['🏆', 'Wettkampf'], ['💶', 'Geldsorgen'], ['🗣️', 'vor anderen reden']];
const HAEHNE = [['🏃', 'Sport'], ['🎧', 'Musik'], ['🗣️', 'reden'], ['😴', 'schlafen'], ['🎮', 'zocken, aber nicht zu lange'], ['🌳', 'raus gehen'], ['🐶', 'Tiere'], ['😂', 'lachen']];
const AMPEL = [
  ['#0e8a73', '🟢', 'Grün: alles okay', ['ruhiger Atem', 'kann mich konzentrieren', 'gute Laune', 'schlafe gut']],
  ['#e0a400', '🟡', 'Gelb: es wird viel', ['Herz klopft', 'Schultern hochgezogen', 'schnell genervt', 'kann schlecht einschlafen', 'Bauchweh', 'vergesse Dinge']],
  ['#d4446c', '🔴', 'Rot: zu viel', ['Kopf ist leer', 'zittern', 'weinen', 'ausrasten', 'will nur weg', 'kann gar nicht schlafen']],
];
const KOERPER_STRESS = [['💓', 'Herz schlägt schneller'], ['😮‍💨', 'Atem wird schnell und flach'], ['💪', 'Muskeln spannen sich an'], ['🥵', 'schwitzen'], ['🍽️', 'Hunger verschwindet'], ['👀', 'Blick wird eng'], ['🧠', 'Denken wird schwerer'], ['🚽', 'muss auf die Toilette']];
const GUT_SCHLECHT = [['🎢', 'Achterbahn fahren'], ['📝', 'eine Prüfung, für die ich gelernt habe'], ['📝', 'eine Prüfung, für die ich nichts gelernt habe'], ['⚽', 'ein Finale spielen'], ['🎂', 'eine Überraschungsparty planen'], ['😡', 'jeden Tag Streit zu Hause'], ['🎤', 'auf der Bühne singen'], ['📱', 'ständig neue Nachrichten'], ['🏃', 'ein Lauf auf Zeit'], ['🤒', 'krank sein und viel verpassen']];
const STRESS_REAKTION = [['🥊', 'Kampf!', 'Boxer-Haltung, Fäuste hoch'], ['🏃', 'Flucht!', 'auf der Stelle rennen'], ['🧊', 'Erstarren!', 'einfrieren wie eine Statue'], ['🌬️', 'Entspannung!', 'hinsetzen, langsam ausatmen']];

const REFERAT = ['Thema aussuchen', 'Fragen aufschreiben: Was will ich wissen?', 'Infos suchen in Büchern und im Netz', 'Das Wichtigste auf Karten schreiben', 'Bilder oder Plakat gestalten', 'Einmal laut üben, allein', 'Vor der Familie oder einem Freund üben', 'Vortrag halten'];
const AUFGABEN = [['📝', 'Hausaufgaben für morgen'], ['📚', 'Test in zwei Wochen'], ['📱', 'neue Nachricht im Gruppenchat'], ['🎂', 'Geschenk für Mamas Geburtstag in drei Tagen'], ['🧹', 'Zimmer aufräumen'], ['🖊️', 'Unterschrift für den Ausflug, Abgabe morgen'], ['🎮', 'neues Level im Spiel'], ['⚽', 'Training heute Abend'], ['📺', 'eine Serie zu Ende schauen'], ['🤒', 'Arzttermin ausmachen'], ['📖', 'Buch für Deutsch bis Ende des Monats lesen'], ['🤝', 'Streit mit einem Freund klären']];
const SPALTEN = [['⚡', 'Jetzt sofort'], ['🗓️', 'Planen'], ['🙋', 'Hilfe holen'], ['💤', 'Kann warten']];
const WOCHE_FARBEN = [['#5a4fcf', 'Schule und Hausaufgaben'], ['#0e8a73', 'Sport und Bewegung'], ['#e08a0b', 'Freunde und Familie'], ['#d4446c', 'Handy, Zocken, Serien'], ['#2f7fbf', 'Ausruhen, Schlaf']];

const LERNLISTE = ['Leuchtturm', 'Banane', 'Fahrrad', 'Kerze', 'Pinguin', 'Schlüssel', 'Trommel', 'Wolke', 'Brille', 'Kaktus', 'Rakete', 'Zahnbürste'];
const COUNTDOWN = [['📅', 'Eine Woche vorher'], ['🌙', 'Am Abend vorher'], ['☀️', 'Am Morgen'], ['📝', 'In der Prüfung']];
const PRUEF_TIPPS = [
  ['🗂️', 'Lernkarten schreiben und mich abfragen'], ['😴', 'früh schlafen gehen'], ['🍳', 'gut frühstücken'], ['📖', 'zuerst alle Aufgaben durchlesen'],
  ['🎒', 'Tasche packen: Stifte, Lineal, Rechner'], ['🔁', 'mit Lernpausen üben'], ['🌬️', 'dreimal tief ausatmen'], ['⏭️', 'schwere Aufgabe überspringen, später zurückkommen'],
  ['📱', 'Handy weg beim Lernen'], ['💬', 'einen Mutmacher-Satz sagen'], ['🙋', 'Fragen stellen, was ich nicht verstehe'], ['🔍', 'am Ende alles noch einmal prüfen'],
];
const MUT_SAETZE = ['Ich habe geübt. Ich schaffe das.', 'Eine Aufgabe nach der anderen.', 'Ich darf Fehler machen.', 'Ruhig atmen, dann weiter.'];
const MINI_PRUEFUNG = [
  ['Was bremst deinen Körper bei Stress?', ['schnell atmen', 'langes Ausatmen', 'die Luft anhalten']],
  ['Was heißt „noch nicht“?', ['Ich werde es nie können.', 'Ich kann es mit Üben lernen.', 'Ich muss es nicht können.']],
  ['Wer hilft dir in der Schule, wenn du Sorgen hast?', ['der SePAS', 'niemand', 'nur die Direktion']],
  ['Was hilft beim Lernen am meisten?', ['den Text oft lesen', 'sich selbst abfragen', 'mit Musik lernen']],
  ['Was passiert, wenn der Stress-Eimer überläuft?', ['nichts', 'man wird stärker', 'man wird krank oder rastet aus']],
  ['Welches Gefühl erkennt man überall auf der Welt?', ['Langeweile', 'Freude', 'Eifersucht']],
];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const DRUCK_CSS = `
.experiment { display: grid; grid-template-columns: 1fr auto; gap: 4mm; align-items: center; background: #fdf0d8; border-radius: 3.5mm; padding: 3mm 4mm; flex: none; }
.experiment b { color: #a35f00; }
.feldpaar { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.zfeld { border: 0.5mm solid var(--km); border-radius: 3.5mm; padding: 2mm; display: grid; gap: 1mm; }
.zfeld .kopf2 { display: flex; justify-content: space-between; align-items: center; font: 700 11pt 'Bricolage'; color: var(--k); }
.zfeld svg { width: 100%; height: auto; }
.eimer-zeile { display: grid; grid-template-columns: 82mm 1fr; gap: 5mm; flex: 1 1 auto; min-height: 0; }
.eimer-zeile > div:first-child svg { width: 100%; height: 100%; }
.ampel3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.ampel3 > div { border-radius: 4mm; padding: 3mm; display: grid; gap: 1.5mm; align-content: start; border: 0.6mm solid; }
.ampel3 h4 { margin: 0; font: 700 12pt 'Bricolage'; display: flex; gap: 1.5mm; align-items: center; }
.ampel3 .sg { display: flex; align-items: center; gap: 1.8mm; font-size: 10pt; border-bottom: 0.3mm solid var(--linie); padding: 1mm 0; }
.ampel3 .sg i { width: 4.8mm; height: 4.8mm; border: 0.45mm solid currentColor; border-radius: 1.2mm; flex: none; }
.reaktion4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.reaktion4 > div { border-radius: 3.5mm; padding: 3mm 2mm; display: grid; justify-items: center; text-align: center; gap: 1mm; background: var(--kz); }
.reaktion4 .e { font-size: 24pt; } .reaktion4 b { font: 700 13pt 'Bricolage'; color: var(--k); } .reaktion4 span:last-child { font-size: 9.5pt; }
table.drei { width: 100%; border-collapse: collapse; flex: none; }
table.drei th { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .05em; padding: 1mm; text-align: center; }
table.drei td { border-top: 0.3mm solid var(--linie); padding: 2.2mm 1.5mm; text-align: center; font-size: 10.5pt; }
table.drei td.r { text-align: left; font-weight: 700; }
table.drei td i { display: inline-block; width: 16mm; height: 10mm; border: 0.45mm solid var(--k); border-radius: 2mm; }
table.drei td .e { font-size: 14pt; }
.kurve { height: 46mm; flex: none; display: flex; justify-content: center; }
.kurve svg { height: 100%; width: auto; }
table.gs { width: 100%; border-collapse: collapse; flex: none; }
table.gs th { font: 700 8.5pt 'Bricolage'; text-transform: uppercase; padding: 0 1mm 1mm; text-align: center; }
table.gs td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1.5mm; font-size: 10.5pt; font-weight: 700; }
table.gs td.e { width: 8mm; font-size: 13pt; } table.gs td.c { width: 26mm; text-align: center; }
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
.bfeld { border: 0.5mm solid var(--km); border-radius: 3.5mm; padding: 2mm 3mm; display: grid; gap: 1mm; flex: none; }
.bfeld .kopf2 { display: flex; justify-content: space-between; align-items: center; font: 700 11pt 'Bricolage'; color: var(--k); }
.bfeld .zeilenb { font: 400 12pt/1.55 'Atkinson'; letter-spacing: 1.6mm; word-break: break-all; color: #1b2233; }
table.woche { width: 100%; border-collapse: collapse; flex: 1 1 auto; table-layout: fixed; }
table.woche th { font: 700 9.5pt 'Bricolage'; color: var(--k); padding: 1mm; }
table.woche td { border: 0.4mm solid var(--km); }
table.woche td.z { border: 0; font-size: 8.5pt; color: var(--leise); text-align: right; padding-right: 1.5mm; width: 18mm; font-weight: 700; }
.legende5 { display: flex; flex-wrap: wrap; gap: 1.5mm 4mm; flex: none; font-size: 10pt; font-weight: 700; }
.legende5 span { display: inline-flex; gap: 1.5mm; align-items: center; } .legende5 i { width: 6mm; height: 4.5mm; border-radius: 1mm; display: inline-block; }
.lernlinien { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0 5mm; flex: none; }
.lernlinien .satz b { color: var(--k); font-family: 'Bricolage'; width: 5mm; }
.gruppen2 { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.gruppen2 > div { border-radius: 4mm; padding: 3mm 3.5mm; display: grid; gap: 1.2mm; align-content: start; }
.gruppen2 h4 { margin: 0; font: 700 12.5pt 'Bricolage'; }
table.count { width: 100%; border-collapse: collapse; flex: none; }
table.count th { font: 700 8pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; line-height: 1.15; }
table.count th .e { display: block; font-size: 13pt; }
table.count td { border-top: 0.3mm solid var(--linie); padding: 1.3mm 1.5mm; font-size: 10.2pt; font-weight: 700; }
table.count td.e { width: 8mm; font-size: 12.5pt; } table.count td.c { width: 17mm; text-align: center; }
table.count td.c i { display: inline-block; width: 5.2mm; height: 5.2mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.quiz { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm 4mm; flex: none; }
.quiz > div { border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 2.2mm 3mm; display: grid; gap: 1mm; }
.quiz b { font-size: 10.5pt; } .quiz .q { display: grid; gap: .6mm; font-size: 9.8pt; }
.quiz .q span { display: flex; gap: 1.5mm; align-items: center; } .quiz .q i { width: 4.5mm; height: 4.5mm; border: 0.45mm solid var(--k); border-radius: 50%; flex: none; }
.nervoes { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.nervoes > div { border-radius: 3.5mm; padding: 2.5mm 3.5mm; display: grid; gap: 1.2mm; }
.skala5 { display: flex; gap: 2mm; align-items: center; font-size: 9.5pt; }
.skala5 span { width: 8mm; height: 8mm; border: 0.45mm solid var(--k); border-radius: 50%; display: grid; place-items: center; font: 700 10pt 'Bricolage'; color: var(--k); }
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
function buchstabenfeld(seed, zeilen = 8, laenge = 22) {
  const r = zufall(seed), z = [];
  for (let i = 0; i < zeilen; i++) { let t = ''; for (let j = 0; j < laenge; j++) { const v = r(); t += v < 0.28 ? 'b' : v < 0.52 ? 'd' : v < 0.76 ? 'p' : 'q'; } z.push(t); }
  return z.join('<br>');
}
function eimerSvg() {
  let s = `<svg viewBox="0 0 120 150">`;
  s += `<path d="M14 22 L106 22 L96 136 Q60 144 24 136 Z" fill="#eef4fb" stroke="#2f7fbf" stroke-width="1.6"/>`;
  s += `<path d="M14 22 Q60 -6 106 22" fill="none" stroke="#2f7fbf" stroke-width="1.4"/>`;
  [[118, 'ÜBERLAUF!', '#d4446c'], [96, 'voll', '#e0a400'], [72, 'halb', '#0e8a73']].forEach(([y, t, f], i) => { const off = (136 - y) * 0.09; s += `<line x1="${16 + (y - 22) * 0.09}" y1="${y - 82 + 22}" x2="${104 - (y - 22) * 0.09}" y2="${y - 82 + 22}" stroke="${f}" stroke-width="0.6" stroke-dasharray="2 1.5"/><text x="${108 - (y - 22) * 0.09}" y="${y - 82 + 23}" font-family="Bricolage" font-weight="700" font-size="4.6" fill="${f}">${t}</text>`; });
  [[30, 128], [60, 140], [90, 128]].forEach(([x, y], i) => (s += `<rect x="${x - 4}" y="${y - 2}" width="8" height="6" rx="1" fill="#9aa2b1"/><rect x="${x - 1.2}" y="${y + 4}" width="2.4" height="5" fill="#9aa2b1"/><text x="${x}" y="${y + 15}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4.8" fill="#0e8a73">Hahn ${i + 1}</text>`));
  for (const [x, y] of [[40, 8], [62, 4], [82, 10]]) s += `<path d="M${x} ${y} q-4 6 0 9 q4 -3 0 -9 Z" fill="#2f7fbf" fill-opacity=".6"/>`;
  return s + '</svg>';
}
function kurveSvg() {
  let s = `<svg viewBox="0 0 200 92"><line x1="18" y1="78" x2="192" y2="78" stroke="#5b6474" stroke-width="0.6"/><line x1="18" y1="78" x2="18" y2="6" stroke="#5b6474" stroke-width="0.6"/>`;
  s += `<path d="M20 74 C60 74 70 12 105 12 C140 12 150 74 190 74" fill="none" stroke="#0e8a73" stroke-width="2.2"/>`;
  s += `<text x="10" y="40" transform="rotate(-90 10 40)" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5.4" fill="#5b6474">Leistung</text><text x="105" y="88" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5.4" fill="#5b6474">Druck →</text>`;
  [[38, 'wenig Druck:', 'langweilig'], [105, 'etwas Druck:', 'am besten!'], [172, 'zu viel Druck:', 'blockiert']].forEach(([x, a, b]) => (s += `<text x="${x}" y="${x === 105 ? 6 : 60}" text-anchor="middle" font-family="Atkinson" font-size="4.6" fill="#1b2233">${a}</text><text x="${x}" y="${x === 105 ? 30 : 66}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4.8" fill="#0e8a73">${x === 105 ? '' : b}</text>`));
  s += `<text x="105" y="24" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5.2" fill="#0e8a73">am besten!</text>`;
  return s + '</svg>';
}

// ---------------------------------------------------------------- Heft
function heft() {
  zuruecksetzen();
  const s = [];
  s.push(deckel('Stress erkennen, ruhig bleiben, gut planen und mutig in die Prüfung gehen', [['u-yusuf', 80], ['u-lea', 80], ['u-lio', 60], ['u-chloe', 80], ['u-noah', 82], ['u-amira', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Tests, Streit, zu viele Aufgaben, Erwartungen von anderen: Druck kennt jeder. Ein bisschen Stress ist normal, manchmal sogar gut. Zu viel Stress macht krank und schlecht gelaunt. In diesem Kapitel findest du heraus, was dich stresst, testest, was Zeitdruck mit dir macht, und lernst die Warnsignale deines Körpers kennen.', [
    ['1.1', 'Das Stress-Barometer', meta(['uhr', '17 Min'], ['raum', 'Raum'], ['klasse', 'Klasse'])],
    ['1.2', 'Experiment: Zahlensuche unter Zeitdruck', meta(['uhr', '20 Min'], ['allein', 'allein'])],
    ['1.3', 'Mein Stress-Eimer', meta(['uhr', '20 Min'], ['stift', 'zeichnen'])],
    ['1.4', 'Meine Stress-Ampel', meta(['uhr', '30 Min'], ['paar', 'zu zweit'], ['allein', 'allein'])],
  ], 'Was setzt mich unter Druck?', 'k1-kopf'));

  s.push(seite(1, `
    ${ueb('1.1', 'Das Stress-Barometer', meta(['uhr', '17 Min'], ['raum', 'Raum'], ['klasse', 'Klasse']))}
    <p class="lead">Auf dem Boden ist eine Linie: Ein Ende heißt <b>kein Stress</b>, das andere <b>großer Stress</b>. Eure Lehrerin oder euer Lehrer liest eine Situation vor, und du stellst dich dorthin, wo es für dich passt. Danach kreuzt du im Heft an.</p>
    ${skala(BAROMETER, 'kein Stress', 'großer Stress')}
    ${wissen('Bei derselben Situation stehen nicht alle am selben Platz. Was für den einen großer Stress ist, ist für die andere kein Problem. Darum ist kein Stress „falsch“ oder „übertrieben“.')}
    <div class="ankreuzen"><b>Was stresst dich am meisten?</b><span><i></i> Schule</span><span><i></i> Familie</span><span><i></i> Freunde</span><span><i></i> Handy</span><span><i></i> Sport</span></div>
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('u-lea', 46), 'Vor der Klasse reden? Für mich großer Stress!', 22)}
      ${sprecher(peep('u-noah', 48), 'Und ich mache das total gern.', 24)}
    </div>
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Experiment: Zahlensuche unter Zeitdruck', meta(['uhr', '20 Min'], ['allein', 'allein']))}
    <p class="lead">Such die Zahlen <b>der Reihe nach</b>: 1, 2, 3 … und streich jede durch. Du hast pro Runde eine Minute. In Runde 1 ist es ruhig. In Runde 2 macht eure Lehrerin oder euer Lehrer Druck.</p>
    ${vorhersage('In welcher Runde schaffst du mehr?', ['Runde 1, ruhig', 'Runde 2, mit Druck', 'gleich viele'])}
    <div class="feldpaar">
      <div class="zfeld"><div class="kopf2"><span>Runde 1 · ruhig</span>${feld('bis', '', 12)}</div>${zahlenfeld(11)}</div>
      <div class="zfeld"><div class="kopf2"><span>Runde 2 · mit Druck</span>${feld('bis', '', 12)}</div>${zahlenfeld(29)}</div>
    </div>
    ${aktion('uhr', 'Was in Runde 2 passiert', 'Eure Lehrerin oder euer Lehrer zählt laut die Sekunden runter, geht herum und sagt Sätze wie „Schneller!“ oder „Die anderen sind schon weiter!“ Keine Sorge: Das gehört zum Experiment.')}
    ${ankreuzen('So hat sich Runde 2 angefühlt:', ['egal', 'ein bisschen stressig', 'sehr stressig'])}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 52mm">
      ${wissen('Viele schaffen unter Druck <b>weniger</b>, obwohl sie sich mehr anstrengen. Der Kopf ist mit dem Stress beschäftigt und hat weniger Platz für die Aufgabe. Darum hilft Ruhe vor einer Prüfung oft mehr als Hetze.')}
      ${peep('k1-zeit', 50)}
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

  s.push(seite(1, `
    ${ueb('1.4', 'Meine Stress-Ampel', meta(['uhr', '20 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Dein Körper zeigt dir, wann es zu viel wird, wie eine Ampel. Kreuz an, was du bei dir kennst. Vergleicht dann zu zweit: Wer hat welche Signale?</p>
    <div class="ampel3">${AMPEL.map(([f, e, t, l]) => `<div style="border-color:${f};color:${f}"><h4><span class="e">${e}</span>${t}</h4>${l.map((x) => `<span class="sg"><i></i><span style="color:var(--tinte)">${x}</span></span>`).join('')}</div>`).join('')}</div>
    ${wissen('Wer seine gelben Signale kennt, kann früh etwas tun, bevor die Ampel auf Rot springt. Gelb heißt: Pause, Hahn aufdrehen, mit jemandem reden.')}
    ${aktion('herz', 'Der Schulter-Check: eine Minute', 'Zieh die Schultern hoch bis zu den Ohren. Halte sie fünf Sekunden. Lass sie fallen und atme lang aus. Dreimal. Dann kreis die Schultern langsam nach hinten. Merkst du den Unterschied?', '!')}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k1-ruhig', 46)}</div>
    ${check(['Ich weiß, was mich stresst.', 'Ich kenne meine gelben Warnsignale.', 'Ich weiß, was meinen Stress-Eimer leert.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Bei Stress schaltet dein Körper auf Alarm, ganz von allein. Das war früher überlebenswichtig, als Menschen vor wilden Tieren fliehen mussten. Heute ist der „Feind“ oft ein Test oder ein Streit. In diesem Kapitel erlebst du die Stressreaktion im Spiel, testest im Experiment, wie viel Druck gut ist, und lernst eine starke Entspannungsübung.', [
    ['2.1', 'Kampf, Flucht oder Erstarren', meta(['uhr', '22 Min'], ['raum', 'Raum'], ['klasse', 'Klasse'])],
    ['2.2', 'Das Büroklammer-Experiment', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['2.3', 'Guter Stress, schlechter Stress', meta(['uhr', '15 Min'], ['paar', 'zu zweit'])],
    ['2.4', 'Anspannen und loslassen', meta(['uhr', '25 Min'], ['allein', 'allein'])],
  ], 'Wie viel Druck tut mir gut?', 'k2-kopf'));

  s.push(seite(2, `
    ${ueb('2.1', 'Kampf, Flucht oder Erstarren', meta(['uhr', '22 Min'], ['raum', 'Raum'], ['klasse', 'Klasse']))}
    <p class="lead">Bei Gefahr hat der Körper drei Notprogramme. Im Spiel probierst du sie aus. Eure Lehrerin oder euer Lehrer ruft ein Wort, und alle reagieren so schnell wie möglich. Wer falsch reagiert, macht trotzdem weiter.</p>
    <div class="reaktion4">${STRESS_REAKTION.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span></div>`).join('')}</div>
    ${teil('!', 'Was passiert im Körper bei Alarm? Kreuz an, was du schon gespürt hast.')}
    ${tickliste(KOERPER_STRESS, 2)}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 56mm">
      ${wissen('Bei Alarm schüttet der Körper <b>Stresshormone</b> aus, zum Beispiel Adrenalin. Das Herz pumpt, die Muskeln spannen sich, der Körper ist bereit zu kämpfen oder wegzurennen. Nur: Bei einem Test hilft weder Kämpfen noch Weglaufen. Darum ist es gut, den Alarm wieder abschalten zu können.')}
      ${peep('k2-kampf', 56)}
    </div>
  `));

  s.push(seite(2, `
    ${ueb('2.2', 'Das Büroklammer-Experiment', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Mach in einer Minute eine möglichst lange Kette aus Büroklammern. Drei Runden, jedes Mal mit mehr Druck. Ihr spielt zu viert: Einer spielt, die anderen sind die Zuschauer.</p>
    ${vorhersage('In welcher Runde schaffst du die längste Kette?', ['ohne Druck', 'mit etwas Druck', 'mit viel Druck'])}
    <table class="drei"><thead><tr><th></th><th>So läuft die Runde</th><th>Klammern in der Kette</th><th>Wie fühle ich mich?</th></tr></thead><tbody>
      ${[['😌', 'Runde 1: ohne Druck', 'Niemand schaut, keine Uhr.'], ['⏱️', 'Runde 2: etwas Druck', 'Ein Zuschauer zählt laut die Zeit.'], ['😱', 'Runde 3: viel Druck', 'Alle schauen zu, zählen laut und rufen: „Schneller!“']].map(([e, t, b]) => `<tr><td class="r"><span class="e">${e}</span> ${t}</td><td style="font-size:9.5pt;color:var(--leise);text-align:left">${b}</td><td><i></i></td><td style="font-family:'Noto Color Emoji';font-size:13pt;letter-spacing:1mm;white-space:nowrap">😀😐😵</td></tr>`).join('')}
    </tbody></table>
    ${regel('Fair bleiben: Die Zuschauer machen Druck, aber niemand beleidigt oder lacht aus. Jeder kommt einmal dran.')}
    ${teil('!', 'Die Stress-Kurve: Mal mit einem Kreuz ein, wo du am besten warst.')}
    <div class="kurve">${kurveSvg()}</div>
    ${wissen('Ein bisschen Druck macht wach und schnell. Zu viel Druck blockiert. Forscher nennen das die <b>Stress-Kurve</b>. Wo der beste Punkt liegt, ist bei jedem anders.')}
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Guter Stress, schlechter Stress', meta(['uhr', '15 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Nicht jeder Stress ist schlecht. Guter Stress fühlt sich spannend an, er geht vorbei, und man wächst daran. Schlechter Stress hört nicht auf und macht dich klein. Kreuzt zu zweit an.</p>
    <table class="gs"><thead><tr><th></th><th></th><th style="color:#0e8a73">🙂 guter Stress</th><th style="color:#d4446c">😣 schlechter Stress</th></tr></thead><tbody>
      ${GUT_SCHLECHT.map(([e, t]) => `<tr><td class="e">${e}</td><td>${t}</td><td class="c" style="color:#0e8a73"><i></i></td><td class="c" style="color:#d4446c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Ob Stress gut oder schlecht ist, hängt oft davon ab, ob du das Gefühl hast, es zu schaffen. Eine Prüfung, für die du gelernt hast, kann sogar Spaß machen. Darum hilft gute Vorbereitung gegen schlechten Stress.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k2-publikum', 46), 'Vor dem Finale war ich nervös, aber auf eine gute Art!', 24)}</div>
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Anspannen und loslassen', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Eure Lehrerin oder euer Lehrer führt dich durch den Körper. Du spannst eine Muskelgruppe fünf Sekunden fest an und lässt dann ganz locker. So spürst du den Unterschied zwischen angespannt und entspannt.</p>
    <div class="reaktion4">${[['✊', 'Hände und Arme'], ['🙆', 'Schultern'], ['😬', 'Gesicht'], ['🦵', 'Bauch und Beine']].map(([e, t], i) => `<div><span class="e">${e}</span><b>${i + 1}</b><span>${t}</span></div>`).join('')}</div>
    <div class="nervoes">
      <div style="background:#f3f5f8"><b>Wie angespannt bin ich vorher?</b><div class="skala5">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div><span class="klein">1 = ganz locker · 5 = sehr angespannt</span></div>
      <div style="background:var(--kz)"><b>Und nachher?</b><div class="skala5">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div><span class="klein">1 = ganz locker · 5 = sehr angespannt</span></div>
    </div>
    ${wissen('Diese Übung heißt <b>Progressive Muskelentspannung</b>. Wer sie öfter macht, kann sich irgendwann in einer Minute entspannen, auch abends im Bett oder kurz vor einer Prüfung.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k2-locker', 56)}</div>
    ${check(['Ich weiß, was bei Stress im Körper passiert.', 'Ich weiß, dass etwas Druck helfen kann und zu viel blockiert.', 'Ich kann mich mit Anspannen und Loslassen entspannen.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Viel Stress entsteht, wenn sich Aufgaben stapeln und man nicht weiß, wo man anfangen soll. Dann hilft ein Plan. In diesem Kapitel schneidest du einen Aufgaben-Berg in kleine Scheiben, sortierst, was jetzt dran ist, testest im Experiment, was eine kurze Pause bringt, und baust deinen Wochenplan.', [
    ['3.1', 'Der Aufgaben-Berg', meta(['uhr', '22 Min'], ['gruppe', 'Gruppe'], ['allein', 'allein'])],
    ['3.2', 'Jetzt oder später?', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['3.3', 'Das Pausen-Experiment', meta(['uhr', '25 Min'], ['allein', 'allein'], ['raum', 'Raum'])],
    ['3.4', 'Meine Woche', meta(['uhr', '22 Min'], ['stift', 'malen'], ['allein', 'allein'])],
  ], 'Wie schaffe ich alles, ohne durchzudrehen?', 'k3-kopf'));

  s.push(seite(3, `
    ${ueb('3.1', 'Der Aufgaben-Berg', meta(['uhr', '22 Min'], ['gruppe', 'Gruppe'], ['allein', 'allein']))}
    <p class="lead">„Referat in zwei Wochen“ klingt wie ein riesiger Berg. In kleinen Scheiben ist er gar nicht mehr so schlimm. Bringt die Schritte in die richtige Reihenfolge: Schreibt die Zahlen 1 bis 8 in die Kästchen.</p>
    ${aktion('karten', 'In der Gruppe', ['Legt die acht Schritt-Karten in die Reihenfolge, die ihr am sinnvollsten findet.', 'Vergleicht mit einer anderen Gruppe.', 'Trag die Zahlen ins Heft ein.'])}
    <div class="stufen8">${REFERAT.map((t) => `<div><i></i><span>${esc(t)}</span></div>`).join('')}</div>
    ${teil('!', 'Und jetzt du: Schneid eine eigene große Aufgabe in drei kleine Scheiben.')}
    <div class="satz"><b style="color:var(--k)">Meine große Aufgabe:</b><span class="l"></span></div>
    <div class="scheiben"><div>Scheibe 1</div><div>Scheibe 2</div><div>Scheibe 3</div></div>
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 52mm">
      ${wissen('Fachleute nennen das die <b>Salami-Taktik</b>: Eine große Aufgabe schneidet man in dünne Scheiben. Jede Scheibe ist leicht zu schaffen, und nach jeder kannst du einen Haken machen.')}
      ${peep('k3-plan', 50)}
    </div>
  `));

  s.push(seite(3, `
    ${ueb('3.2', 'Jetzt oder später?', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Nicht alles muss sofort passieren. Sortiert in der Gruppe die Aufgaben-Karten auf die vier Felder der Matte. Kreuz dann im Heft an, wo ihr jede Aufgabe hingelegt habt.</p>
    <table class="matrix"><thead><tr><th></th><th></th>${SPALTEN.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${AUFGABEN.map(([e, t]) => `<tr><td class="e">${e}</td><td>${t}</td>${SPALTEN.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${wissen('<b>Jetzt sofort</b> ist, was wichtig ist und bald fällig. <b>Planen</b> ist, was wichtig ist, aber noch Zeit hat: Genau das vergisst man leicht, bis es zu spät ist. <b>Hilfe holen</b> ist, was du nicht allein schaffst. Und manches <b>kann warten</b>.')}
  `));

  s.push(seite(3, `
    ${ueb('3.3', 'Das Pausen-Experiment', meta(['uhr', '25 Min'], ['allein', 'allein'], ['raum', 'Raum']))}
    <p class="lead">Streich in jeder Zeile alle <b>b</b> durch. Achtung: Es gibt auch d, p und q! Pro Runde hast du <b>zwei Minuten</b>. Zwischen den Runden macht ihr eine Minute Bewegungspause.</p>
    ${vorhersage('Wann findest du mehr b?', ['vor der Pause', 'nach der Pause', 'gleich viele'])}
    <div class="bfeld"><div class="kopf2"><span>Runde 1 · ohne Pause</span>${feld('gefunden:', '', 14)}</div><div class="zeilenb">${buchstabenfeld(7)}</div></div>
    ${aktion('raum', 'Eine Minute Bewegungspause', 'Alle stehen auf: 10 Hampelmänner, Arme kreisen, auf der Stelle laufen, einmal recken und strecken. Dann setzt ihr euch wieder hin.')}
    <div class="bfeld"><div class="kopf2"><span>Runde 2 · nach der Pause</span>${feld('gefunden:', '', 14)}</div><div class="zeilenb">${buchstabenfeld(23)}</div></div>
    ${ankreuzen('War deine Vorhersage richtig?', ['ja', 'nein'])}
    ${wissen('Nach ungefähr 20 bis 30 Minuten lässt die Konzentration bei den meisten nach. Eine kurze Pause mit Bewegung bringt Blut und Sauerstoff in den Kopf. Darum: Lieber 25 Minuten lernen, 5 Minuten Pause, als zwei Stunden am Stück.')}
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
    ${check(['Ich kann eine große Aufgabe in kleine Schritte teilen.', 'Ich weiß, was jetzt dran ist und was warten kann.', 'Ich weiß, dass kurze Pausen beim Lernen helfen.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Prüfungen machen vielen Angst. Ein bisschen Aufregung ist normal und hilft sogar. Damit die Angst nicht zu groß wird, helfen zwei Dinge: gut lernen und einen Plan für den Prüfungstag haben. In diesem Kapitel testest du im Experiment, wie man am besten lernt, und machst eine Generalprobe.', [
    ['4.1', 'Das Lern-Experiment', meta(['uhr', '20 Min'], ['gruppe', 'zwei Gruppen'])],
    ['4.2', 'Der Prüfungs-Countdown', meta(['uhr', '22 Min'], ['gruppe', 'Gruppe'])],
    ['4.3', 'Die Generalprobe', meta(['uhr', '25 Min'], ['allein', 'allein'])],
    ['4.4', 'Reise in den Prüfungstag', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Wie gehe ich ruhig in eine Prüfung?', 'k4-kopf'));

  s.push(seite(4, `
    ${ueb('4.1', 'Das Lern-Experiment', meta(['uhr', '20 Min'], ['gruppe', 'zwei Gruppen']))}
    <p class="lead">Die Klasse teilt sich in zwei Gruppen. Beide lernen dieselbe Liste mit 12 Wörtern, sechs Minuten lang, aber auf verschiedene Art. Später testet ihr, wer mehr behalten hat.</p>
    ${vorhersage('Welche Gruppe behält mehr Wörter?', ['Gruppe Lesen', 'Gruppe Abfragen', 'gleich viele'])}
    <div class="gruppen2">
      <div style="background:#eef4fb"><h4 style="color:#2f7fbf">📖 Gruppe Lesen</h4><p>Du liest die Liste sechs Minuten lang immer wieder durch. Langsam und genau.</p></div>
      <div style="background:var(--kz)"><h4 style="color:var(--k)">🙈 Gruppe Abfragen</h4><p>Du liest die Liste einmal. Dann drehst du sie um und sagst leise, welche Wörter du noch weißt. Nachschauen, wieder umdrehen, wieder abfragen.</p></div>
    </div>
    ${ankreuzen('Ich bin in:', ['Gruppe Lesen', 'Gruppe Abfragen'])}
    ${teil('!', 'Später in der Stunde: Schreib alle Wörter auf, an die du dich erinnerst. Drei Minuten.')}
    <div class="lernlinien">${Array.from({ length: 12 }, (_, i) => `<div class="satz"><b>${i + 1}</b><span class="l"></span></div>`).join('')}</div>
    <div class="ankreuzen">${feld('Ich habe', 'von 12 Wörtern behalten.', 12)}</div>
    ${wissen('Sich selbst abfragen ist viel stärker als nur lesen. Beim Abfragen muss das Gehirn das Wissen selbst hervorholen, und dabei merkt es sich die Wörter besser. Forscher nennen das den <b>Test-Effekt</b>. Lernkarten funktionieren genau so.')}
  `));

  s.push(seite(4, `
    ${ueb('4.2', 'Der Prüfungs-Countdown', meta(['uhr', '22 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Wann ist welcher Tipp dran? Legt die Tipp-Karten in der Gruppe an die richtige Stelle des Countdowns. Kreuz im Heft an. Manche Tipps passen zweimal.</p>
    <table class="count"><thead><tr><th></th><th></th>${COUNTDOWN.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${PRUEF_TIPPS.map(([e, t]) => `<tr><td class="e">${e}</td><td>${t}</td>${COUNTDOWN.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${teil('!', 'Mein Prüfungs-Plan: Mal die drei Tipps an, die du beim nächsten Test ausprobierst.')}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 54mm">
      ${wissen('Gegen Prüfungsangst hilft vor allem eines: das Gefühl, vorbereitet zu sein. Wer früh anfängt und sich abfragt, geht ruhiger hinein. Und wer für den Prüfungstag einen Plan hat, muss in der Aufregung nicht nachdenken.')}
      ${peep('k4-lernen', 52)}
    </div>
  `));

  s.push(seite(4, `
    ${ueb('4.3', 'Die Generalprobe', meta(['uhr', '25 Min'], ['allein', 'allein']))}
    <p class="lead">Eine Mini-Prüfung wie echt: still, mit Uhr. Es gibt keine Note, es geht nur ums Üben. Vorher machst du deinen Mut-Plan.</p>
    <div class="nervoes">
      <div style="background:#f3f5f8"><b>Wie nervös bin ich jetzt?</b><div class="skala5">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div><span class="klein">1 = ganz ruhig · 5 = sehr nervös</span></div>
      <div style="background:var(--kz)"><b>Mein Mut-Plan</b><span class="klein">Dreimal lang ausatmen und dann leise meinen Satz sagen. Kreis ihn ein:</span><div class="kreis-chips">${MUT_SAETZE.map((t) => `<span style="font-size:9pt">${t}</span>`).join('')}</div></div>
    </div>
    <div class="quiz">${MINI_PRUEFUNG.map(([f, o], i) => `<div><b>${i + 1}. ${esc(f)}</b><div class="q">${o.map((x) => `<span><i></i>${esc(x)}</span>`).join('')}</div></div>`).join('')}</div>
    <div class="nervoes">
      <div style="background:var(--kz)"><b>Wie nervös war ich während der Prüfung?</b><div class="skala5">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div></div>
      <div style="background:#f3f5f8">${feld('Richtige Antworten:', 'von 6', 12)}</div>
    </div>
    ${ankreuzen('Hat der Mut-Plan geholfen?', ['ja', 'ein bisschen', 'nein'])}
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Reise in den Prüfungstag', meta(['uhr', '10 Min'], ['allein', 'allein']))}
    <p class="lead">Eure Lehrerin oder euer Lehrer liest eine Reise vor. Du gehst in Gedanken Schritt für Schritt durch einen Prüfungstag, an dem alles ruhig läuft: aufwachen, frühstücken, ankommen, anfangen, eine schwere Aufgabe, fertig.</p>
    ${regel('Du darfst die Augen offen lassen. Wenn ein unangenehmes Bild kommt, atmest du lang aus und gehst in Gedanken zum nächsten Schritt.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k4-ruhig', 70)}</div>
    ${teil('!', 'Welcher Moment war in der Reise am schwierigsten? Kreuz an.')}
    ${tickliste([['⏰', 'aufwachen'], ['🚌', 'der Schulweg'], ['🚪', 'in den Raum gehen'], ['📄', 'das Blatt umdrehen'], ['❓', 'eine schwere Aufgabe'], ['🔔', 'abgeben']], 3)}
    ${wissen('Sportler und Musiker üben wichtige Momente oft zuerst im Kopf. Wer einen Ablauf in Gedanken ruhig durchgespielt hat, ist im echten Moment weniger überrascht.')}
    ${check(['Ich weiß, wie ich am besten lerne.', 'Ich habe einen Plan für den Prüfungstag.', 'Ich kenne einen Mut-Satz für schwierige Momente.'])}
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Karten
function karten() {
  const b = [];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  b.push(`<section class="pm"><h1 style="color:#0e8a73;margin-top:30mm">kein Stress</h1><p class="hinweis">Stress-Barometer · Übung 1.1 · an ein Ende der Linie legen</p><div style="flex:1"></div><h1 style="color:#d4446c;margin-bottom:30mm">großer Stress</h1><p class="hinweis">ans andere Ende · Blatt in der Mitte durchschneiden</p></section>`);
  b.push(raster('Schritt-Karten: Referat', 'Übung 3.1 · 1 Satz pro Gruppe · gemischt austeilen', [...[...REFERAT].sort((a, z) => a.localeCompare(z, 'de')).map((w) => karte('Aufgaben-Berg', vi[0], vi[1], 'Übung 3.1', { w }, 'text')), ...Array(4).fill(leerkarte('Aufgaben-Berg', vi[0], vi[1], 'eigener Schritt'))]));
  b.push(raster('Aufgaben-Karten', 'Übung 3.2 · 1 Satz pro Gruppe', AUFGABEN.map(([e, w]) => karte('Jetzt oder später?', or[0], or[1], 'Übung 3.2', { e, w }, 'text'))));
  b.push(`<section class="pm"><h1 style="color:#e08a0b">Jetzt oder später?</h1><p class="hinweis">Matte für Übung 3.2 · auf A3 vergrößern · eine pro Gruppe</p><div style="flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:4mm">${SPALTEN.map(([e, t], i) => `<div style="border:0.8mm solid ${['#d4446c', '#5a4fcf', '#0e8a73', '#9aa2b1'][i]};border-radius:6mm;display:grid;place-items:center;align-content:center;gap:3mm"><span style="font-family:'Noto Color Emoji';font-size:40pt">${e}</span><span style="font:700 22pt Bricolage">${t}</span></div>`).join('')}</div></section>`);
  b.push(`<section class="pm"><h1 style="color:#d4446c">Lern-Experiment: die Liste</h1><p class="hinweis">Übung 4.1 · für jeden Schüler eine Liste · nach sechs Minuten wieder einsammeln</p><div style="flex:1;display:grid;grid-template-columns:1fr 1fr;gap:4mm 10mm;align-content:center">${LERNLISTE.map((w, i) => `<div style="font:700 24pt Bricolage;border-bottom:0.4mm solid #f2b3c5;padding:3mm 0"><span style="color:#d4446c;font-size:14pt;margin-right:4mm">${i + 1}</span>${w}</div>`).join('')}</div></section>`);
  b.push(raster('Tipp-Karten: Prüfungs-Countdown', 'Übung 4.2 · 1 Satz pro Gruppe', PRUEF_TIPPS.map(([e, w]) => karte('Prüfungs-Tipp', ro[0], ro[1], 'Übung 4.2', { e, w }, 'text'))));
  b.push(`<section class="pm"><h1 style="color:#d4446c">Der Prüfungs-Countdown</h1><p class="hinweis">Übung 4.2 · auf A3 vergrößern · eine pro Gruppe</p><div style="flex:1;display:grid;grid-template-columns:repeat(4,1fr);gap:3mm">${COUNTDOWN.map(([e, t]) => `<div style="border:0.6mm solid #f2b3c5;border-radius:5mm;padding:4mm;display:grid;justify-items:center;align-content:start;gap:2mm;background:#fff"><span style="font-family:'Noto Color Emoji';font-size:30pt">${e}</span><span style="font:700 15pt Bricolage;text-align:center">${t}</span></div>`).join('')}</div></section>`);
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const VIDEOS = [vid('angst', 'Hintergrund zu Stress und Angst, passt zu Kapitel 2 und 4'), vid('aufschieben', 'passt zu Kapitel 3: Warum wir Dinge aufschieben'), vid('sport', 'passt zum Pausen-Experiment (Übung 3.3)')];

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #03 · für Lehrpersonen</div><h1>Druck · vier Doppelstunden</h1>
    <p>Die Schüler erkennen, was sie stresst und wie ihr Körper reagiert, erleben in Experimenten, wie Zeitdruck, Publikum und Pausen ihre Leistung verändern, lernen zu planen und gehen mit Lern-Tricks und einem Mut-Plan in Prüfungen. Jede Übung ist eine Aktivität; im Heft wird angekreuzt, eingetragen oder gemalt.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Was stresst mich?</b><br>Stress-Barometer im Raum · Experiment Zahlensuche ruhig und unter Zeitdruck · Mein Stress-Eimer · Meine Stress-Ampel · Schulter-Check</div>
    <div ${kap(2)}><b>2 · Was passiert bei Stress?</b><br>Reaktionsspiel Kampf, Flucht, Erstarren · Körper bei Alarm · Büroklammer-Experiment und Stress-Kurve · Guter und schlechter Stress · Progressive Muskelentspannung</div>
    <div ${kap(3)}><b>3 · Plan statt Panik</b><br>Aufgaben-Berg in Scheiben · Jetzt oder später? (vier Felder) · Pausen-Experiment mit Durchstreich-Test · Meine Woche in Farben</div>
    <div ${kap(4)}><b>4 · Prüfung? Ich bin bereit</b><br>Lern-Experiment Lesen gegen Abfragen · Prüfungs-Countdown · Generalprobe mit Mut-Plan · Reise in den Prüfungstag</div>
  </div>
  <div class="box warn"><b>Damit sich alle trauen:</b> Stress ist persönlich, und manche Schüler tragen schwere Lasten von zu Hause mit. Niemand muss erzählen, was ihn stresst. Der Stress-Eimer und die Wochenplanung sind nur für den Schüler. Wenn jemand dauerhaft im roten Bereich ist (Schlafprobleme, Rückzug, Ausraster), nach der Stunde allein ansprechen und den SePAS einbeziehen.</div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Was stresst mich? <span>Doppelstunde · Heft S. 2–6</span></h2>
  <p><b>Ziel:</b> Die Schüler erkennen ihre Stressoren, erleben, dass Zeitdruck die Leistung oft senkt, und kennen ihre körperlichen Warnsignale.</p>
  <h3>Material</h3><ul><li>Heft S. 2–6</li><li>Kreppband für eine Linie (ca. 5 m), Schilder „kein Stress“ und „großer Stress“ (Kartenbogen S. 1)</li><li>Stoppuhr</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 2.`, 'Heft S. 2'],
    ['3–20', `<b>1.1 Stress-Barometer.</b> Sie lesen die zehn Situationen vor, alle stellen sich auf, danach kreuzen sie im Heft an. Bei zwei, drei Situationen fragen: „Warum steht ihr so verschieden?“ ${sag('Kein Stress ist falsch. Jeder hat andere Knöpfe.')}`, 'Kreppband, Schilder, Heft S. 3'],
    ['20–40', `<b>1.2 Zahlensuche.</b> Vorhersage. Runde 1 eine Minute ruhig. Runde 2 eine Minute mit Druck: laut runterzählen, herumgehen, „Schneller!“, „Die anderen sind schon weiter!“. Danach auflösen und vergleichen: In welcher Runde kamen die meisten weiter? Ausdrücklich sagen, dass der Druck nur gespielt war.`, 'Stoppuhr, Heft S. 4'],
    ['40–60', `<b>1.3 Mein Stress-Eimer.</b> Sie zeichnen das Modell an die Tafel, mit einem eigenen Beispiel. Dann gestaltet jeder still seinen Eimer.`, 'Heft S. 5'],
    ['60–82', `<b>1.4 Stress-Ampel.</b> Allein ankreuzen, dann zu zweit vergleichen. An der Tafel sammeln: Welche gelben Signale nennen viele? Was hilft bei Gelb?`, 'Heft S. 6'],
    ['82–92', `<b>Schulter-Check.</b> Sie leiten an, dreimal.`, 'Heft S. 6'],
    ['92–100', `<b>Kapitel-Check.</b>`, 'Heft S. 6'],
  ])}
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> Beim Barometer nur fünf Situationen; die Stress-Ampel zu Hause fertig ankreuzen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Stress-Barometer: Stress entsteht aus der Bewertung einer Situation (Richard Lazarus, transaktionales Stressmodell); darum stresst dieselbe Situation verschieden stark. · Zahlensuche: Zeitdruck und Bewertungsangst belegen das Arbeitsgedächtnis, die Leistung sinkt oft. · Stress-Eimer: „Stress Bucket“, ein anschauliches Vulnerabilitäts-Stress-Modell (Brabban und Turkington). · Stress-Ampel: Frühwarnzeichen erkennen, wie in Ampelplänen aus der Krisenvorsorge.</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Was passiert bei Stress? <span>Doppelstunde · Heft S. 7–11</span></h2>
  <p><b>Ziel:</b> Die Schüler kennen die körperliche Stressreaktion, erleben im Experiment, dass ein mittleres Maß an Druck die Leistung steigert und zu viel sie senkt, und lernen eine Entspannungsmethode.</p>
  <h3>Material</h3><ul><li>Heft S. 7–11</li><li>Pro Vierergruppe ca. 100 Büroklammern und eine Uhr</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 7.`, 'Heft S. 7'],
    ['3–15', `<b>2.1 Reaktionsspiel.</b> Sie rufen „Kampf!“, „Flucht!“, „Erstarren!“, „Entspannung!“ in wechselnder Reihenfolge, immer schneller. Zum Schluss mehrmals „Entspannung!“.`, 'Raum'],
    ['15–25', `<b>Körper bei Alarm.</b> Ankreuzen, dann erklären Sie kurz Stresshormone und warum der Alarm bei Tests nicht hilft.`, 'Heft S. 8'],
    ['25–50', `<b>2.2 Büroklammer-Experiment.</b> Vierergruppen, jeder spielt drei Runden zu je einer Minute; die Zuschauer setzen die Bedingungen um. Kette zählen, eintragen, auf der Kurve ankreuzen. ${sag('Druck machen ja, beleidigen nein.')}`, 'Büroklammern, Uhren, Heft S. 9'],
    ['50–65', `<b>2.3 Guter Stress, schlechter Stress.</b> Paare kreuzen an; dann kurz: Was macht den Unterschied?`, 'Heft S. 10'],
    ['65–85', `<b>2.4 Anspannen und loslassen.</b> Vorher einkreisen, dann leiten Sie die Übung an (Text unten, ca. 12 Minuten), danach einkreisen.`, 'Text unten, Heft S. 11'],
    ['85–100', `<b>Kapitel-Check.</b> Kurz besprechen: Wo kann man die Übung im Alltag nutzen?`, 'Heft S. 11'],
  ])}
  <div class="box"><b>Anspannen und loslassen zum Anleiten</b> <span class="leise">(jede Muskelgruppe 5 Sekunden fest, dann 15 Sekunden locker spüren)</span><br>Setz dich bequem hin, Füße auf den Boden, Augen zu oder Blick auf den Tisch. · Mach mit der rechten Hand eine Faust, ganz fest … und loslassen. Spür, wie die Hand warm und locker wird. · Jetzt die linke Hand … und loslassen. · Beide Arme anwinkeln und die Muskeln anspannen … und loslassen. · Zieh die Schultern hoch zu den Ohren … und fallen lassen. · Kneif das Gesicht zusammen: Augen, Nase, Mund … und loslassen. · Spann den Bauch an, als würde gleich ein Ball kommen … und loslassen. · Drück die Füße fest auf den Boden und spann die Beine an … und loslassen. · Spür jetzt den ganzen Körper. Atme dreimal lang aus. · Öffne langsam die Augen und reck dich.</div>
  <div class="box warn"><b>Darauf achten.</b> Beim Büroklammer-Experiment kann die dritte Runde für ängstliche Schüler zu viel sein: Wer nicht möchte, macht nur Runde 1 und 2 oder ist Zuschauer. Bei der Muskelentspannung bei Schmerzen nicht anspannen.</div>
  <div class="box" ${kap(2)}><b>Wenn die Zeit knapp ist.</b> Beim Büroklammer-Experiment nur zwei Runden; Anspannen und loslassen kürzen (nur Hände, Schultern, Gesicht).</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Kampf, Flucht, Erstarren: akute Stressreaktion (Walter Cannon; Hans Selye). · Stress-Kurve: Zusammenhang von Erregung und Leistung nach Robert Yerkes und John Dodson (umgekehrtes U); Publikumseffekte (Robert Zajonc). · Guter und schlechter Stress: Eustress und Disstress; entscheidend ist oft, ob man die Situation als bewältigbar erlebt. · Progressive Muskelentspannung nach Edmund Jacobson.</div>

  <h2 class="kap" ${kap(3)}>Kapitel 3 · Plan statt Panik <span>Doppelstunde · Heft S. 12–16</span></h2>
  <p><b>Ziel:</b> Die Schüler teilen große Aufgaben in Schritte, setzen Prioritäten, erleben den Nutzen von Bewegungspausen und schauen auf das Gleichgewicht ihrer Woche.</p>
  <h3>Material</h3><ul><li>Heft S. 12–16, Buntstifte</li><li>Schritt-Karten (Kartenbogen S. 2) und Aufgaben-Karten (S. 3) mit Matte (S. 4, A3), je 1 Satz pro Gruppe</li><li>Stoppuhr</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 12.`, 'Heft S. 12'],
    ['3–25', `<b>3.1 Aufgaben-Berg.</b> Gruppen legen die Schritt-Karten, vergleichen, tragen ein. Dann jeder allein: eigene Aufgabe in drei Scheiben.`, 'Schritt-Karten, Heft S. 13'],
    ['25–45', `<b>3.2 Jetzt oder später?</b> Gruppen sortieren auf der Matte, dann ins Heft. Zwei, drei strittige Karten in der Klasse besprechen.`, 'Aufgaben-Karten, Matte, Heft S. 14'],
    ['45–70', `<b>3.3 Pausen-Experiment.</b> Vorhersage; Runde 1 zwei Minuten; Bewegungspause eine Minute (Sie machen vor); Runde 2 zwei Minuten; zählen. Handzeichen: Wer hat nach der Pause mehr gefunden? ${sag('Pausen sind kein Faulsein. Sie gehören zum Lernen.')}`, 'Stoppuhr, Heft S. 15'],
    ['70–92', `<b>3.4 Meine Woche.</b> Allein malen, dann eine Sache auswählen, die man ändern will.`, 'Buntstifte, Heft S. 16'],
    ['92–100', `<b>Kapitel-Check.</b>`, 'Heft S. 16'],
  ])}
  <div class="box" ${kap(3)}><b>Wenn die Zeit knapp ist.</b> Beim Sortieren nur die Hälfte der Karten; Meine Woche zu Hause ausmalen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Aufgaben zerlegen („Salami-Taktik“) senkt die Hemmschwelle anzufangen und wirkt gegen Aufschieben. · Jetzt oder später: vereinfachte Wichtig-dringend-Matrix (Eisenhower-Prinzip), für Jugendliche um „Hilfe holen“ ergänzt. · Pausen: kurze Bewegungspausen verbessern bei vielen Schülern die Aufmerksamkeit; Lernen in Abschnitten mit Pausen (z. B. 25 Minuten Arbeit, 5 Minuten Pause). · Meine Woche: Balance von Pflicht, Bewegung, Kontakt, Medien und Erholung sichtbar machen.</div>

  <h2 class="kap" ${kap(4)}>Kapitel 4 · Prüfung? Ich bin bereit <span>Doppelstunde · Heft S. 17–21</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben im Experiment, dass Selbstabfragen besser wirkt als wiederholtes Lesen, planen die Tage vor einer Prüfung und üben einen Mut-Plan in einer Generalprobe.</p>
  <h3>Material</h3><ul><li>Heft S. 17–21</li><li>Lernliste (Kartenbogen S. 5), eine pro Schüler; Tipp-Karten (S. 6) und Countdown-Matte (S. 7, A3), je 1 Satz pro Gruppe</li><li>Stoppuhr</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 17.`, 'Heft S. 17'],
    ['3–15', `<b>4.1 Lern-Experiment, Teil 1.</b> Zwei Gruppen (Seiten des Raums). Vorhersage, dann sechs Minuten lernen nach Anleitung. Listen wieder einsammeln.`, 'Lernlisten, Heft S. 18'],
    ['15–37', `<b>4.2 Prüfungs-Countdown.</b> Gruppen legen die Tipp-Karten auf die Matte, ins Heft übertragen, drei eigene Tipps anmalen.`, 'Tipp-Karten, Matte, Heft S. 19'],
    ['37–45', `<b>Lern-Experiment, Teil 2.</b> Drei Minuten aus dem Gedächtnis aufschreiben, zählen. Durchschnitt je Gruppe an die Tafel. ${sag('Sich abfragen ist anstrengender, aber es bleibt viel mehr hängen.')}`, 'Heft S. 18'],
    ['45–72', `<b>4.3 Generalprobe.</b> Nervosität einkreisen, Mut-Plan, dann acht Minuten Mini-Prüfung in Stille. Danach lösen Sie auf (Antworten: 1 langes Ausatmen, 2 mit Üben lernen, 3 der SePAS, 4 sich selbst abfragen, 5 krank oder ausrasten, 6 Freude) und alle kreisen die Nervosität während der Prüfung ein.`, 'Stoppuhr, Heft S. 20'],
    ['72–90', `<b>4.4 Reise in den Prüfungstag.</b> Sie lesen die Reise unten langsam vor; danach ankreuzen.`, 'Text unten, Heft S. 21'],
    ['90–100', `<b>Kapitel-Check.</b>`, 'Heft S. 21'],
  ])}
  <div class="box"><b>Reise in den Prüfungstag zum Vorlesen</b> <span class="leise">(langsam, bei … ein paar Sekunden Pause)</span><br>Setz dich bequem hin und atme dreimal lang aus … · Stell dir vor, heute ist ein Prüfungstag. Du wachst auf. Du hast gut geschlafen, deine Tasche ist schon gepackt … · Du frühstückst in Ruhe. Vielleicht bist du ein bisschen aufgeregt, und das ist in Ordnung … · Du gehst zur Schule. Unterwegs atmest du einmal tief durch … · Du kommst in den Raum und setzt dich an deinen Platz. Du legst deine Stifte hin … · Das Blatt liegt vor dir. Du drehst es um und liest zuerst alle Aufgaben in Ruhe durch … · Du fängst mit einer Aufgabe an, die du kannst. Es läuft … · Jetzt kommt eine schwere Aufgabe. Du merkst, wie dein Herz schneller schlägt. Du atmest lang aus und sagst deinen Mut-Satz. Du überspringst sie und machst erst die nächste … · Später kommst du zurück und schaffst einen Teil davon … · Du prüfst am Ende alles noch einmal und gibst ab. Du hast es geschafft … · Atme noch einmal tief ein … und aus. Öffne langsam die Augen.</div>
  <div class="box warn"><b>Darauf achten.</b> Bei Schülern mit starker Prüfungsangst die Generalprobe nicht verlängern; das Ziel ist ein gutes Erlebnis. Die Mini-Prüfung wird nicht eingesammelt und nicht bewertet.</div>
  <div class="box" ${kap(4)}><b>Wenn die Zeit knapp ist.</b> Den Countdown nur im Heft ankreuzen, ohne Karten; die Reise in den Prüfungstag als Einstieg der nächsten Stunde.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Lern-Experiment: Test-Effekt bzw. Abrufübung (Henry Roediger und Jeffrey Karpicke, 2006): Selbstabfragen führt zu deutlich besserem Behalten als wiederholtes Lesen. · Countdown und Mut-Plan: Planung und Wenn-dann-Vorsätze senken Prüfungsangst. · Generalprobe: schrittweises Üben unter echten Bedingungen. · Reise in den Prüfungstag: mentales Durchspielen eines Ablaufs (Prozess-Visualisierung), wie im Sport.</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${VIDEOS.map(videoBox).join('')}</div>
  `;
}

// ---------------------------------------------------------------- Ausgabe
await ausgeben(ZIEL, [
  ['Kompass-03-Druck-Heft', 'Kompass #03 Druck · Heft', HEFT_CSS + DRUCK_CSS, heft()],
  ['Kompass-03-Druck-Karten', 'Kompass #03 Druck · Karten', KARTEN_CSS, karten()],
  ['Kompass-03-Druck-Lehrer', 'Kompass #03 Druck · Ablauf', LEHRER_CSS, lehrer(), lehrerFuss('Kompass #03 · Druck · für Lehrpersonen')],
]);
