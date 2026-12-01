// KOMPASS #00 „Neu hier“ – Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde, gebaut nach dem Vorgehen von Kompass #01 Kapitel 1:
// kurze Phasen, Spiel und Bewegung, wenig Schreiben, ein Experiment, eine Achtsamkeitsübung, Kapitel-Check.
//   1 Wer ist hier? · 2 Wie wollen wir sein? · 3 Wer hilft mir? · 4 Wir als Klasse
//   node tools/kompass/neu.mjs [<zielordner>]        (Standard: offline/kompass)
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ideen, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, zeichnen, rahmen, HEFT_CSS, KARTEN_CSS, LEHRER_CSS, videoBox, lehrerFuss, zeitplan, sag, ausgeben, raster, karte, leerkarte, boegen } from './basis.mjs';
import { vid } from './videos.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-neu.json');
const KAP = kapitel({
  1: ['Wer ist hier?', 'Ankommen und Namen'],
  2: ['Wie wollen wir sein?', 'Regeln und Miteinander'],
  3: ['Wer hilft mir?', 'Orientierung und Hilfe holen'],
  4: ['Wir als Klasse', 'Zusammenarbeit und Klassenrat'],
});
const { seite, opener, deckel, zuruecksetzen } = rahmen({ nr: '00', thema: 'Neu hier', KAP, peep });

// ---------------------------------------------------------------- Inhalte
const AUFSTELLUNGEN = [
  ['🎂', 'Nach Geburtstag', 'vom 1. Januar bis zum 31. Dezember'],
  ['👟', 'Nach Schuhgröße', 'von der kleinsten bis zur größten'],
  ['🚌', 'Nach Schulweg', 'von „ganz kurz“ bis „ganz lang“ in Minuten'],
];
const GEMEINSAM_IDEEN = [['🍕', 'Lieblingsessen'], ['🎵', 'Musik'], ['🐾', 'Haustiere'], ['🗣️', 'Sprachen'], ['⚽', 'Sport'], ['🎮', 'Spiele'], ['🌍', 'Länder, in denen wir waren'], ['😱', 'wovor wir Angst haben'], ['🎬', 'Filme, Serien'], ['🍫', 'was wir nicht essen']];
const SCHILD_IDEEN = [['⚽', 'Hobby'], ['🐶', 'Tier'], ['🍝', 'Lieblingsessen'], ['🎧', 'Musik'], ['🌍', 'ein Land'], ['⭐', 'etwas, das ich gut kann'], ['🎮', 'Spiel'], ['🏠', 'Familie']];
const SINNE = [['👀', '5', 'Dinge, die du siehst'], ['✋', '4', 'Dinge, die du spürst'], ['👂', '3', 'Dinge, die du hörst'], ['👃', '2', 'Dinge, die du riechst'], ['😮‍💨', '1', 'tiefer Atemzug']];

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
  { b: 'A', e: '✏️', t: 'Blind zeichnen', r: 'Zu zweit, Rücken an Rücken. Eine Person beschreibt die Figur auf der Karte, die andere zeichnet. Nicht umdrehen! Dann tauschen.', m: 'Figurenkarten, Papier' },
  { b: 'B', e: '🔢', t: 'Bis 20 zählen', r: 'Die ganze Gruppe zählt bis 20. Jeder sagt eine Zahl, wann er will. Reden zwei gleichzeitig, beginnt ihr wieder bei 1.', m: 'nichts' },
  { b: 'C', e: '🎈', t: 'Ballon-Transport', r: 'Tragt den Ballon zu zweit von der Tür bis zum Fenster, ohne Hände. Er darf nicht fallen.', m: 'Luftballons' },
  { b: 'D', e: '🟦', t: 'Blind-Quadrat', r: 'Alle halten das Seil und schließen die Augen. Formt ein Quadrat. Erst wenn alle sicher sind, macht ihr die Augen auf.', m: 'ein langes Seil' },
];
const KOOP_TIPPS = [['👂', 'zuhören'], ['🐢', 'langsam'], ['💬', 'genau erklären'], ['🤝', 'jeder kommt dran'], ['😄', 'lachen statt schimpfen'], ['🔁', 'nicht aufgeben']];
const STILLE_GERAEUSCHE = [['🕐', 'die Uhr'], ['😮‍💨', 'Atmen'], ['🚗', 'Autos draußen'], ['🐦', 'Vögel'], ['🪑', 'ein Stuhl'], ['👣', 'Schritte im Gang'], ['💨', 'die Lüftung'], ['❤️', 'mein Herz']];
const RAT_SCHRITTE = [['👋', 'Begrüßen'], ['🌟', 'Was war gut?'], ['📮', 'Themen aus dem Briefkasten'], ['💡', 'Lösungen sammeln und abstimmen'], ['✅', 'Abschluss: Wer macht was?']];
const RAT_ROLLEN = [['🎙️', 'Vorsitz', 'leitet und ruft auf'], ['✍️', 'Protokoll', 'schreibt die Beschlüsse auf'], ['⏱️', 'Zeitwächter', 'achtet auf die Zeit'], ['📏', 'Regelwächter', 'achtet auf die Gesprächsregeln']];
const MITBRINGEN = [['😄', 'Humor'], ['🤝', 'Hilfsbereitschaft'], ['💡', 'Ideen'], ['🎨', 'Kreativität'], ['⚽', 'Sport'], ['🎵', 'Musik'], ['👂', 'Zuhören'], ['⚡', 'Energie'], ['🧘', 'Ruhe'], ['🗣️', 'Sprachen']];

const STADTFIGUREN = ['ein Haus mit Tür und zwei Fenstern', 'eine Sonne über einem Berg', 'drei Kreise übereinander, wie ein Schneemann', 'ein Fisch, der nach links schwimmt', 'ein Stern in einem Quadrat', 'ein Baum neben einem Auto'];
const KLASSENRAT_THEMEN = ['Wie gestalten wir unsere Klassenecke?', 'Wohin soll unser erster Klassenausflug gehen?', 'Wie verteilen wir die Klassendienste?', 'Was machen wir, wenn es in der Pause Streit gibt?'];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const NEU_CSS = `
.experiment { display: grid; grid-template-columns: 1fr auto; gap: 4mm; align-items: center; background: #fdf0d8; border-radius: 3.5mm; padding: 3mm 4mm; flex: none; }
.experiment b { color: #a35f00; }
.experiment .zahlkasten { color: #a35f00; } .experiment .zahlkasten i { border-color: #a35f00; width: 18mm; height: 11mm; }
.reihen { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.reihen > div { border-radius: 3.5mm; padding: 3mm; display: grid; gap: 1.5mm; background: var(--kz); align-content: start; }
.reihen .e { font-size: 22pt; line-height: 1; } .reihen b { font: 700 12pt 'Bricolage'; color: var(--k); } .reihen p { font-size: 9.5pt; color: var(--leise); }
.reihen .felder { display: grid; gap: 1.5mm; margin-top: 1mm; }
.venn { flex: 1 1 auto; min-height: 0; display: flex; justify-content: center; }
.venn svg { height: 100%; width: auto; max-width: 100%; }
.gem-liste { display: grid; grid-template-columns: 1fr 1fr; gap: 0 6mm; flex: none; }
.gem-liste .satz { font-size: 11pt; } .gem-liste .satz b { color: var(--k); font-family: 'Bricolage'; }
.schild { border: 0.6mm solid var(--k); border-radius: 3mm; overflow: hidden; flex: none; }
.schild .falz { height: 16mm; background: repeating-linear-gradient(135deg, #f3f5f8 0 3mm, #fff 3mm 6mm); display: grid; place-items: center; font-size: 9pt; color: var(--leise); border-bottom: 0.4mm dashed var(--km); }
.schild .vorn { padding: 4mm; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 3mm; }
.schild .vorn .nm { grid-column: 1 / -1; font: 700 26pt 'Bricolage'; color: var(--km); text-align: center; border-bottom: 0.4mm solid var(--linie); padding-bottom: 2mm; }
.schild .vorn .bild { border: 0.5mm dashed var(--km); border-radius: 2.5mm; height: 24mm; display: grid; place-items: center; font-size: 9pt; color: var(--leise); }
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
table.rallye { width: 100%; border-collapse: collapse; flex: none; }
table.rallye td { border-top: 0.3mm solid var(--linie); padding: 2.2mm 1.5mm; vertical-align: middle; font-size: 10.3pt; }
table.rallye td.n { width: 6mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.rallye td.e { width: 8mm; font-size: 14pt; }
table.rallye td.o { width: 30mm; font-weight: 700; }
table.rallye td.a { width: 62mm; } table.rallye td.a span { display: block; border-bottom: 0.3mm solid var(--linie); height: 7mm; }
table.rallye td.ok { width: 9mm; } table.rallye td.ok i { display: block; width: 6mm; height: 6mm; border: 0.45mm solid var(--k); border-radius: 1.4mm; }
.schritte3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.schritte3 > div { border-radius: 4mm; padding: 3.5mm; color: #fff; display: grid; gap: 1.2mm; align-content: start; position: relative; }
.schritte3 .sn { font: 700 22pt/1 'Bricolage'; opacity: .8; } .schritte3 .e { font-size: 18pt; } .schritte3 b { font: 700 12.5pt 'Bricolage'; }
.schritte3 .bsp { font-size: 10.5pt; font-style: italic; background: rgba(255,255,255,.2); border-radius: 2mm; padding: 1mm 2mm; }
.netz { flex: 1 1 auto; min-height: 0; display: flex; justify-content: center; }
.netz svg { height: 100%; width: auto; max-width: 100%; }
.stationen { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.station { border: 0.5mm solid var(--km); border-radius: 4mm; padding: 3mm 3.5mm; display: grid; gap: 1.5mm; align-content: start; }
.station .st-kopf { display: flex; align-items: center; gap: 2.5mm; }
.station .bu { width: 9mm; height: 9mm; border-radius: 50%; background: var(--k); color: #fff; display: grid; place-items: center; font: 700 13pt 'Bricolage'; flex: none; }
.station .e { font-size: 16pt; } .station h3 { font-size: 13pt; color: var(--k); }
.station p { font-size: 10pt; }
.station .ok { display: flex; gap: 4mm; font-size: 10pt; font-weight: 700; } .station .ok span { display: inline-flex; gap: 1.2mm; align-items: center; }
.station .ok i { width: 5mm; height: 5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; display: inline-block; }
.ratkette { display: flex; align-items: stretch; gap: 1.5mm; flex: none; }
.ratkette > div { flex: 1; background: var(--kz); border-radius: 3mm; padding: 2.5mm 2mm; display: grid; justify-items: center; text-align: center; gap: 1mm; font-size: 9.5pt; font-weight: 700; position: relative; }
.ratkette .e { font-size: 16pt; } .ratkette .n { font: 700 9pt 'Bricolage'; color: var(--k); }
.ratkette > span { align-self: center; color: var(--k); font-weight: 700; }
.puzzle-vorschau { flex: 1 1 auto; min-height: 0; display: flex; justify-content: center; }
.puzzle-vorschau svg { height: 100%; width: auto; max-width: 100%; }
`;

// ---------------------------------------------------------------- Grafiken
function vennSvg() {
  const c = [[72, 70], [128, 70], [100, 118]], r = 48;
  let s = `<svg viewBox="0 0 200 178">`;
  const farb = ['#5a4fcf', '#0e8a73', '#e08a0b'];
  c.forEach(([x, y], i) => (s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${farb[i]}" fill-opacity=".08" stroke="${farb[i]}" stroke-width="0.9"/>`));
  const lab = [[4, 12, 'start'], [196, 12, 'end'], [100, 176, 'middle']];
  lab.forEach(([x, y, a], i) => (s += `<text x="${x}" y="${y}" text-anchor="${a}" font-family="Bricolage" font-weight="700" font-size="6" fill="${farb[i]}">Name: …………………</text>`));
  s += `<circle cx="100" cy="87" r="11" fill="#fff" stroke="#1f2b4d" stroke-width="0.7"/><text x="100" y="85.6" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4.4" fill="#1f2b4d">wir</text><text x="100" y="91" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4.4" fill="#1f2b4d">drei</text>`;
  return s + '</svg>';
}

function wappenSvg() {
  const pfad = 'M20 10 H180 V95 C180 150 135 180 100 195 C65 180 20 150 20 95 Z';
  let s = `<svg viewBox="0 0 200 205"><defs><clipPath id="wp"><path d="${pfad}"/></clipPath></defs><g clip-path="url(#wp)">`;
  const f = ['#eceafc', '#dcf2ec', '#fdf0d8', '#fbe3ea'];
  [[20, 10], [100, 10], [20, 95], [100, 95]].forEach(([x, y], i) => (s += `<rect x="${x}" y="${y}" width="80" height="${i < 2 ? 85 : 110}" fill="${f[i]}"/>`));
  s += `</g><path d="${pfad}" fill="none" stroke="#0e8a73" stroke-width="1.6"/><line x1="100" y1="10" x2="100" y2="195" stroke="#0e8a73" stroke-width="0.8"/><line x1="20" y1="95" x2="180" y2="95" stroke="#0e8a73" stroke-width="0.8"/>`;
  [[60, 22], [140, 22], [60, 107], [140, 107]].forEach(([x, y], i) => (s += `<text x="${x}" y="${y}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="7" fill="#0e8a73">${i + 1} · ${WAPPEN[i][1]}</text>`));
  return s + '</svg>';
}

function stabSvg() {
  let s = `<svg viewBox="0 0 184 34" width="100%" height="100%"><rect x="12" y="10" width="160" height="3.2" rx="1.6" fill="#c9883a"/>`;
  for (let i = 0; i < 8; i++) { const x = 22 + i * 20; s += `<path d="M${x} 30 L${x} 16" stroke="#1b2233" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x}" cy="14.6" r="1.6" fill="#f1c9a5" stroke="#1b2233" stroke-width="0.5"/>`; }
  s += `<path d="M176 4 L176 26 M172 22 L176 27 L180 22" fill="none" stroke="#0e8a73" stroke-width="1.4" stroke-linecap="round"/><text x="168" y="5" text-anchor="end" font-family="Bricolage" font-weight="700" font-size="4.6" fill="#0e8a73">gemeinsam nach unten</text>`;
  return s + '</svg>';
}

function netzSvg() {
  const c = 100;
  let s = `<svg viewBox="0 0 200 200">`;
  [[92, '#f3f5f8'], [64, '#eef1f6'], [36, '#dfe4ee']].forEach(([r, f]) => (s += `<circle cx="${c}" cy="${c}" r="${r}" fill="${f}" stroke="#9aa2b1" stroke-width="0.5"/>`));
  for (const a of [45, 135, 225, 315]) { const rad = (a * Math.PI) / 180; s += `<line x1="${c + 18 * Math.cos(rad)}" y1="${c + 18 * Math.sin(rad)}" x2="${c + 92 * Math.cos(rad)}" y2="${c + 92 * Math.sin(rad)}" stroke="#9aa2b1" stroke-width="0.5" stroke-dasharray="2 2"/>`; }
  const pos = [[c, 14], [186, c + 2], [c, 194], [14, c + 2]];
  NETZ.forEach(([e, t], i) => (s += `<text x="${pos[i][0]}" y="${pos[i][1]}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="6.4" fill="#1f2b4d">${t}</text>`));
  [['ganz nah', 30], ['nah', 58], ['etwas weiter weg', 86]].forEach(([t, r]) => (s += `<text x="${c + 3}" y="${c - r + 5}" font-family="Atkinson" font-size="3.6" fill="#5b6474">${t}</text>`));
  s += `<circle cx="${c}" cy="${c}" r="16" fill="#fff" stroke="#e08a0b" stroke-width="1.2"/><text x="${c}" y="${c + 2.4}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="7" fill="#e08a0b">ICH</text>`;
  return s + '</svg>';
}

// Puzzleteil, das sich in alle Richtungen anlegen lässt (Nasen rechts und unten, Löcher links und oben, im Uhrzeigersinn gezeichnet)
function puzzlePfad(x, y, w) {
  const n = w * 0.18, m = w / 2;
  const nase = (ax, ay, dx, dy, aus) => { const nx = -dy, ny = dx, k = aus ? 1 : -1; return `L${ax + dx * (m - n * 0.6)} ${ay + dy * (m - n * 0.6)} C${ax + dx * (m - n * 0.6) + nx * n * k * 1.2} ${ay + dy * (m - n * 0.6) + ny * n * k * 1.2} ${ax + dx * (m + n * 0.6) + nx * n * k * 1.2} ${ay + dy * (m + n * 0.6) + ny * n * k * 1.2} ${ax + dx * (m + n * 0.6)} ${ay + dy * (m + n * 0.6)}`; };
  return `M${x} ${y} ${nase(x, y, 1, 0, true)} L${x + w} ${y} ${nase(x + w, y, 0, 1, false)} L${x + w} ${y + w} ${nase(x + w, y + w, -1, 0, false)} L${x} ${y + w} ${nase(x, y + w, 0, -1, true)} Z`;
}
function puzzleVorschau() {
  const w = 40, f = ['#eceafc', '#dcf2ec', '#fdf0d8', '#fbe3ea'];
  let s = `<svg viewBox="-8 -8 ${4 * w + 16} ${3 * w + 16}">`;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) s += `<path d="${puzzlePfad(c * w, r * w, w)}" fill="${f[(r + c) % 4]}" stroke="#1f2b4d" stroke-width="0.6"/>`;
  return s + '</svg>';
}

// ---------------------------------------------------------------- Heft
function heft() {
  zuruecksetzen();
  const s = [];
  s.push(deckel('Ankommen, sich kennenlernen und zusammen eine Klasse werden', [['u-lea', 78], ['u-tom', 82], ['u-lio', 60], ['u-amira', 80], ['u-chloe', 80], ['u-ben', 82]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Neue Klasse, neue Gesichter, neue Namen. Am Anfang kennt man kaum jemanden, und das ist ganz normal. In diesem Kapitel lernst du in kurzer Zeit viele Namen, findest heraus, was du mit anderen gemeinsam hast, und gestaltest dein eigenes Namensschild.', [
    ['1.1', 'Namen in Bewegung', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['1.2', 'Ohne Worte in eine Reihe', meta(['uhr', '15 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['1.3', 'Wir drei', meta(['uhr', '20 Min'], ['gruppe', 'zu dritt'])],
    ['1.4', 'Mein Namensschild und Ankommen mit allen Sinnen', meta(['uhr', '35 Min'], ['stift', 'zeichnen'], ['allein', 'allein'])],
  ], 'Wer sind die anderen, und wer bin ich hier?', 'k1-kopf'));

  s.push(seite(1, `
    ${ueb('1.1', 'Namen in Bewegung', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <div class="experiment"><span><b>Das Namen-Experiment.</b> Wie viele Namen aus deiner Klasse kennst du jetzt schon? Schreib die Zahl ins Kästchen. Am Ende der Doppelstunde zählst du noch einmal.</span>${feld('', '', 18)}</div>
    <div class="zwei" style="grid-template-columns:1fr 1fr">
      ${aktion('raum', 'Name und Bewegung', ['Ihr steht im Kreis.', 'Die erste Person sagt ihren Namen und macht eine Bewegung dazu, zum Beispiel winken, springen oder eine Verbeugung.', 'Alle wiederholen Name und Bewegung zusammen.', 'Dann ist die nächste Person dran. Zum Schluss versucht ihr, alle Namen mit Bewegung hintereinander zu schaffen.'], 1)}
      ${aktion('ball', 'Namen-Ball', ['Wer den Ball hat, sagt den Namen einer anderen Person und wirft ihr den Ball zu.', 'Wer fängt, wirft weiter. Jeder kommt einmal dran.', 'Zweite Runde: Ihr werft in derselben Reihenfolge, immer schneller. Schafft ihr es unter einer Minute?'], 2)}
    </div>
    ${regel('Wer nicht weiß, wie jemand heißt, fragt einfach: „Wie heißt du noch mal?“ Das ist am Anfang völlig normal.')}
    <div class="ankreuzen"><b>Namen-Ball:</b>${feld('Runde 1', 'Sek.', 16)}${feld('Runde 2', 'Sek.', 16)}${feld('Runde 3', 'Sek.', 16)}</div>
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('k1-name', 48), 'Ich bin Mia! Und dazu mache ich einen Hampelmann.', 26)}
      ${sprecher(peep('k1-winken', 46), 'Mia, Sami, Lea … wie hieß der Nächste noch mal?', 24)}
    </div>
    ${wissen('Namen merkt man sich besser, wenn man sie mit einem Bild oder einer Bewegung verbindet und oft wiederholt. Darum klappt es beim dritten Mal schon viel besser.')}
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Ohne Worte in eine Reihe', meta(['uhr', '15 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Die ganze Klasse stellt sich in eine Reihe. Aber: <b>Niemand darf sprechen!</b> Ihr dürft nur zeigen, mit Fingern zählen oder Zeichen machen. Eure Lehrerin oder euer Lehrer stoppt die Zeit.</p>
    ${vorhersage('Welche Runde ist am schnellsten?', ['Runde 1', 'Runde 2', 'Runde 3'])}
    <div class="reihen">${AUFSTELLUNGEN.map(([e, t, b], i) => `<div><span class="e">${e}</span><b>Runde ${i + 1}: ${t}</b><p>${b}</p><div class="felder">${feld('Zeit', 'Sek.', 16)}${feld('Fehler', '', 12)}</div></div>`).join('')}</div>
    ${aktion('auge', 'So prüft ihr die Reihe', 'Am Ende sagt jeder der Reihe nach laut, was stimmt: seinen Geburtstag, seine Schuhgröße oder seine Minuten. Steht jemand falsch, zählt ihr einen Fehler.')}
    <div class="teil"><b>!</b> Was hat geholfen, ohne Worte? Kreuz an.</div>
    ${tickliste([['☝️', 'mit Fingern zählen'], ['👀', 'Blicke'], ['👉', 'zeigen'], ['✍️', 'in die Luft schreiben'], ['🧍', 'einer hat geordnet'], ['🤷', 'gar nichts']], 3)}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 70mm">
      ${wissen('Ihr habt gerade zusammen ein Problem gelöst, ohne ein Wort. Mit jeder Runde werden Klassen meistens schneller: Ihr lernt, wie die anderen Zeichen geben.')}
      ${peep('k1-reihe', 52)}
    </div>
  `));

  s.push(seite(1, `
    ${ueb('1.3', 'Wir drei', meta(['uhr', '20 Min'], ['gruppe', 'zu dritt']))}
    <div class="zwei" style="grid-template-columns:1fr 1fr">
      ${aktion('gruppe', 'So geht es', ['Ihr seid zu dritt. Jeder schreibt seinen Namen an einen der drei Kreise.', 'Fragt euch gegenseitig aus. Sucht <b>fünf Dinge</b>, die ihr alle drei gemeinsam habt. Nichts, was man sieht: „Wir haben alle Haare“ gilt nicht!', 'Was zwei von euch gemeinsam haben, kommt in die Fläche zwischen ihren Kreisen.', 'Zum Schluss verrät jede Gruppe der Klasse eine überraschende Gemeinsamkeit.'])}
      <div style="display:grid;gap:2mm;align-content:start">${ideen('Fragt zum Beispiel nach:', GEMEINSAM_IDEEN)}</div>
    </div>
    <div class="venn">${vennSvg()}</div>
    <div class="teil"><b>5</b> Das haben wir alle drei gemeinsam:</div>
    <div class="gem-liste">${[1, 2, 3, 4, 5, 6].map((n) => `<div class="satz"><b>${n <= 5 ? n : '+'}</b><span class="l"></span></div>`).join('')}</div>
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Mein Namensschild', meta(['uhr', '20 Min'], ['stift', 'zeichnen'], ['allein', 'allein']))}
    <p class="lead">Dein Namensschild steht in den ersten Wochen auf deinem Tisch. So lernen alle schnell deinen Namen, und jeder sieht auf einen Blick etwas von dir.</p>
    ${aktion('stift', 'So gestaltest du es', ['Du bekommst ein Blatt mit der Vorlage. Schreib deinen Namen groß und gut lesbar in die Mitte.', 'Zeichne in die drei Felder darunter drei kleine Bilder: Was magst du? Was kannst du? Was ist dir wichtig?', 'Falte das Blatt an den Linien, damit es steht.'])}
    <div class="schild"><div class="falz">hinten · hier falten</div><div class="vorn"><span class="nm">Dein Name</span><span class="bild">Bild 1</span><span class="bild">Bild 2</span><span class="bild">Bild 3</span></div><div class="falz" style="border-bottom:0;border-top:0.4mm dashed var(--km)">unten · hier falten</div></div>
    ${ideen('Ideen für deine Bilder:', SCHILD_IDEEN)}
    ${regel('Du entscheidest, was du zeigst. Drei kleine Bilder reichen. Niemand muss etwas erklären.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('u-tom', 52), 'Bei mir: ein Ball, eine Katze und eine Pizza.', 24)}</div>
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Ankommen mit allen Sinnen: 5 – 4 – 3 – 2 – 1', meta(['uhr', '8 Min'], ['allein', 'allein']))}
    <p class="lead">Neue Räume, neue Leute: Da ist man oft aufgeregt. Diese Übung hilft dir, ganz im Raum anzukommen. Deine Lehrerin oder dein Lehrer leitet sie an. Du machst alles still, nur für dich.</p>
    <div class="sinne">${SINNE.map(([e, n, t]) => `<div><span class="e">${e}</span><b>${n}</b><span>${t}</span></div>`).join('')}</div>
    ${wissen('Die Übung kannst du überall machen, ohne dass es jemand merkt: im Bus, vor einer Prüfung, wenn du nervös bist. Sie holt deine Gedanken zurück ins Hier und Jetzt.')}
    ${ankreuzen('Nach der Übung fühle ich mich:', ['ruhiger', 'gleich', 'unruhiger'])}
    ${teil('!', 'Das Namen-Experiment: Wie viele Namen kennst du jetzt?')}
    <div class="vorher-nachher"><div style="background:#f3f5f8;color:var(--leise)">Am Anfang (S. 3)<i></i></div><div style="background:var(--kz);color:var(--k)">Jetzt<i></i></div></div>
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k1-ruhig', 44)}</div>
    ${check(['Ich kenne schon viele Namen aus meiner Klasse.', 'Ich habe etwas mit anderen gemeinsam gefunden.', 'Ich kenne eine Übung, die mich ruhiger macht.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Eine Klasse ist wie ein Team: Damit sich alle wohlfühlen, braucht es Abmachungen. Die besten Regeln sind die, die ihr selbst macht. In diesem Kapitel erfindet ihr zuerst die schlimmste Klasse der Welt, macht daraus euren Klassenvertrag, löst eine knifflige Team-Aufgabe und gestaltet euer Klassen-Wappen.', [
    ['2.1', 'Die schlimmste Klasse der Welt', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['2.2', 'Unser Klassenvertrag', meta(['uhr', '22 Min'], ['klasse', 'Klasse'])],
    ['2.3', 'Der Helium-Stab', meta(['uhr', '23 Min'], ['gruppe', 'Team'], ['raum', 'Raum'])],
    ['2.4', 'Unser Klassen-Wappen und die Atem-Welle', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['stift', 'zeichnen'])],
  ], 'Wie wollen wir miteinander umgehen?', 'k2-kopf'));

  s.push(seite(2, `
    ${ueb('2.1', 'Die schlimmste Klasse der Welt', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Zuerst einmal alles verkehrt herum: Wie sieht die <b>schlimmste</b> Klasse der Welt aus? Danach dreht ihr alles um.</p>
    <div class="zwei" style="grid-template-columns:1fr 72mm;align-items:center">
      ${aktion('gruppe', 'So geht es', ['Ihr seid zu viert und habt ein großes Plakat. Oben steht: „So wird es die schlimmste Klasse der Welt.“', '7 Minuten: Schreibt oder zeichnet alles, was eine Klasse richtig schlimm macht. Übertreiben ist erlaubt!', 'Lest zwei Dinge der Klasse vor.', 'Jetzt dreht ihr um: Aus jedem schlimmen Ding wird eine Regel für eine gute Klasse. Eure drei besten Regeln schreibt ihr auf Papierstreifen.'])}
      ${sprecher(peep('k2-lachen', 46), 'Alle rufen gleichzeitig rein!', 24)}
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
  `));

  s.push(seite(2, `
    ${ueb('2.2', 'Unser Klassenvertrag', meta(['uhr', '22 Min'], ['klasse', 'Klasse']))}
    ${teil(1, 'Welche Regeln findest du am wichtigsten? Mach bei drei ein Kreuz ins Kästchen.')}
    <div class="regelwahl">${REGEL_IDEEN.map(([e, t], i) => `<div><span class="e">${e}</span><span>${esc(t)}</span><i></i><i class="v"></i></div>`).join('')}</div>
    <p class="klein">Später malst du den Kreis ○ grün aus, wenn die Regel in euren Klassenvertrag kommt.</p>
    ${teil(2, 'Abstimmen mit Faust bis Fünf')}
    <p>Eure Lehrerin oder euer Lehrer liest jede Regel vor. Alle zeigen gleichzeitig mit der Hand, wie gut sie die Regel finden.</p>
    <div class="faust">${FAUST.map(([e, n, t], i) => `<div style="background:${['#fbe3ea', '#fdecd2', '#fdf0d8', '#eef7e9', '#dcf2ec', '#c9ecdf'][i]}"><span class="e">${e}</span><b>${n}</b><span>${t}</span></div>`).join('')}</div>
    ${wissen('Eine Regel kommt in den Vertrag, wenn niemand eine 0 oder 1 zeigt. Wer 0 zeigt, macht einen besseren Vorschlag. So entscheidet ihr gemeinsam, und nicht nur die Lautesten.')}
    ${aktion('stift', 'Unterschreiben', 'Eure Regeln kommen auf ein großes Plakat. Jeder unterschreibt mit seinem Namen oder seinem Handabdruck. Der Vertrag hängt das ganze Jahr in der Klasse.', 3)}
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Der Helium-Stab', meta(['uhr', '23 Min'], ['gruppe', 'Team'], ['raum', 'Raum']))}
    <p class="lead">Eine Aufgabe, die ganz leicht klingt: Legt einen langen Stab <b>gemeinsam auf den Boden</b>. Aber der Stab ist verhext.</p>
    <div style="height:30mm;flex:none">${stabSvg()}</div>
    ${aktion('gruppe', 'So geht es', ['Ihr seid acht bis zehn Leute und steht in zwei Reihen, Gesicht zu Gesicht.', 'Jeder streckt einen Zeigefinger aus. Der Stab liegt auf allen Fingern.', 'Regel: Alle Finger müssen immer den Stab berühren. Niemand darf den Stab festhalten.', 'Legt den Stab gemeinsam auf den Boden. Verliert ein Finger den Kontakt, beginnt ihr wieder oben.'])}
    ${vorhersage('Was passiert mit dem Stab?', ['er geht leicht nach unten', 'er geht nach oben', 'nichts'])}
    <div class="versuche">${[1, 2, 3].map((n) => `<div><b>Versuch ${n}</b><div class="wahl"><span><i></i> geschafft</span><span><i></i> noch nicht</span></div>${n > 1 ? '<span class="klein">Vorher kurz beraten: Was machen wir anders?</span>' : '<span class="klein">Einfach loslegen.</span>'}</div>`).join('')}</div>
    ${teil('!', 'Was hat euch geholfen? Kreuz an.')}
    ${tickliste(STAB_TIPPS, 3)}
    ${wissen('Weil jeder Angst hat, den Kontakt zu verlieren, drücken alle ein bisschen nach oben, und der Stab steigt. Erst wenn ihr euch absprecht und einer den Takt angibt, klappt es. Genauso ist es in einer Klasse.')}
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Unser Klassen-Wappen', meta(['uhr', '17 Min'], ['gruppe', 'Gruppe'], ['stift', 'zeichnen']))}
    ${aktion('gruppe', 'So geht es', ['Die Klasse teilt sich in vier Gruppen. Jede Gruppe gestaltet ein Viertel des Wappens auf einem großen Blatt.', 'Sammelt zuerst Ideen in eurer Gruppe. Dann zeichnet ihr: Bilder sind besser als viele Wörter.', 'Zum Schluss legt ihr die vier Teile zusammen. Fertig ist euer Wappen!'])}
    <div class="wappen">${wappenSvg()}</div>
    ${ankreuzen('Unsere Gruppe macht Feld:', ['1', '2', '3', '4'])}
    ${aktion('herz', 'Zum Schluss: die Atem-Welle', 'Alle stehen auf. Eure Lehrerin oder euer Lehrer hebt langsam den Arm: Alle atmen ein. Der Arm geht runter: Alle atmen aus. Fünf Wellen, ganz ruhig, alle zusammen.')}
    ${check(['Ich kenne die Regeln unserer Klasse.', 'Ich habe bei einer Team-Aufgabe mitgemacht.', 'Ich fühle mich in meiner Klasse wohl.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'In einer neuen Schule weiß man oft nicht, wo was ist und wen man fragen kann. Das ist am Anfang ganz normal. In diesem Kapitel erkundet ihr eure Schule bei einer Rallye, findet heraus, wer bei welchem Problem hilft, übt, wie man um Hilfe bittet, und zeichnet dein eigenes Netz aus Menschen, die für dich da sind.', [
    ['3.1', 'Die Schul-Rallye', meta(['uhr', '40 Min'], ['gruppe', 'zu dritt'], ['raum', 'Schulhaus'])],
    ['3.2', 'Wer hilft mir bei …?', meta(['uhr', '12 Min'], ['paar', 'zu zweit'])],
    ['3.3', 'Hilfe holen in drei Schritten', meta(['uhr', '25 Min'], ['paar', 'zu zweit'])],
    ['3.4', 'Mein Netz', meta(['uhr', '15 Min'], ['allein', 'allein'], ['stift', 'zeichnen'])],
  ], 'Wo finde ich was, und wer hilft mir?', 'k3-kopf'));

  s.push(seite(3, `
    ${ueb('3.1', 'Die Schul-Rallye', meta(['uhr', '40 Min'], ['gruppe', 'zu dritt'], ['raum', 'Schulhaus']))}
    ${regel('Rallye-Regeln: Ihr bleibt immer zu dritt zusammen. Ihr geht, ihr rennt nicht. In Klassen, in denen Unterricht ist, klopft ihr nicht. Nach 25 Minuten seid ihr zurück.')}
    <table class="rallye">${RALLYE.map(([e, o, a], i) => `<tr><td class="n">${i + 1}</td><td class="e">${e}</td><td class="o">${o}</td><td>${a}</td><td class="a"><span></span></td><td class="ok"><i></i></td></tr>`).join('')}</table>
    <div class="ankreuzen">${feld('Wir sind zurück um', 'Uhr.', 16)}${feld('Geschafft:', 'von 10', 12)}</div>
    ${zeichnen('<b>Unsere Schatzkarte.</b> Zeichnet unterwegs einen kleinen Plan: euren Klassenraum, die Kantine, den Ruhe-Ort und alles, was ihr gefunden habt.')}
    ${wissen('Den Ruhe-Ort aus Aufgabe 8 kannst du dir merken: Wenn dir in der Schule einmal alles zu viel wird, weißt du jetzt, wo du kurz durchatmen kannst. Sag vorher Bescheid, wo du hingehst.')}
  `));

  s.push(seite(3, `
    ${ueb('3.2', 'Wer hilft mir bei …?', meta(['uhr', '12 Min'], ['paar', 'zu zweit']))}
    ${teil(1, 'Verbinde jedes Problem mit der Person oder dem Ort, der dir helfen kann. Manchmal passen mehrere.')}
    <div class="verbinden">
      <div class="vb-spalte stopp"><span class="vb-kopf">😟 Das Problem</span>${PROBLEME.map((t) => `<span class="vb">${esc(t)}<i></i></span>`).join('')}</div>
      <div></div>
      <div class="vb-spalte weiter"><span class="vb-kopf">🙋 Wer hilft?</span>${HELFER.map(([e, t]) => `<span class="vb"><i></i><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    </div>
    ${wissen('Der <b>SePAS</b> ist für dich da, wenn es dir nicht gut geht: bei Streit, bei Sorgen, wenn es zu Hause schwierig ist. Was du dort erzählst, bleibt vertraulich. Du kannst einfach vorbeigehen oder einen Termin ausmachen.')}
    ${teil(2, 'Wer ist das an unserer Schule? Eure Lehrerin oder euer Lehrer hängt Namen und Fotos auf. Kreuz an, wen du schon kennst.')}
    ${tickliste(HELFER.slice(0, 5), 3)}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k3-frage', 46), 'Und wo ist das Büro vom SePAS? Ich war da noch nie.', 22)}</div>
  `));

  s.push(seite(3, `
    ${ueb('3.3', 'Hilfe holen in drei Schritten', meta(['uhr', '25 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Um Hilfe zu bitten ist nicht schwach, sondern schlau. Mit diesen drei Schritten klappt es fast immer.</p>
    <div class="schritte3">${HILFE_SCHRITTE.map(([e, t, b], i) => `<div style="background:${['#2f7fbf', '#e08a0b', '#0e8a73'][i]}"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span class="bsp">${esc(b)}</span></div>`).join('')}</div>
    ${aktion('karten', 'Zu zweit mit den Situationskarten', ['Eine Person zieht eine Karte und liest sie vor.', 'Die andere spielt die Person, die helfen kann: eine Lehrerin, ein Erzieher, die Sekretärin.', 'Die erste Person holt sich Hilfe, mit allen drei Schritten.', 'Dann tauscht ihr. Jeder spielt mindestens drei Karten.'])}
    <div class="teil"><b>!</b> Wie schwer fällt es dir, Hilfe zu holen? Kreis eine Zahl ein.</div>
    <div class="zwei">
      <div class="box"><b style="color:var(--k)">Vorher</b><div class="kreis-chips">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div><span class="klein">1 = ganz leicht · 5 = sehr schwer</span></div>
      <div class="box"><b style="color:var(--k)">Nach dem Üben</b><div class="kreis-chips">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div><span class="klein">1 = ganz leicht · 5 = sehr schwer</span></div>
    </div>
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('k3-mut', 44), 'Entschuldigung, haben Sie kurz Zeit? Ich finde meinen Raum nicht.', 22)}
      ${sprecher(peep('k3-hilfe', 50), 'Klar! Das ist im zweiten Stock. Ich zeig es dir.', 26)}
    </div>
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Mein Netz', meta(['uhr', '15 Min'], ['allein', 'allein'], ['stift', 'zeichnen']))}
    <p class="lead">Wer ist für dich da? Trag Menschen in dein Netz ein: in die Mitte die, die dir ganz nah sind, weiter außen die anderen. Ein Anfangsbuchstabe oder ein kleines Zeichen reicht.</p>
    <div class="netz">${netzSvg()}</div>
    ${regel('Dein Netz ist nur für dich. Niemand muss es sehen, und niemand fragt, wer wo steht.')}
    <div class="ankreuzen umbruch"><b>An meiner neuen Schule habe ich schon:</b><span><i></i> eine Person</span><span><i></i> zwei bis drei</span><span><i></i> mehr</span><span><i></i> noch niemanden, aber bald</span></div>
    ${check(['Ich finde mich in meiner Schule zurecht.', 'Ich weiß, wer mir bei welchem Problem hilft.', 'Ich traue mich, um Hilfe zu bitten.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Eine gute Klasse ist mehr als viele einzelne Schüler in einem Raum. Wenn alle zusammenarbeiten, schafft ihr Dinge, die keiner allein schafft. In diesem Kapitel löst ihr Team-Aufgaben an vier Stationen, testet, ob ihr eine Minute ganz still sein könnt, haltet euren ersten Klassenrat und baut ein Puzzle, in dem jeder ein Teil ist.', [
    ['4.1', 'Vier Team-Stationen', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['4.2', 'Die Stille-Challenge', meta(['uhr', '10 Min'], ['klasse', 'Klasse'])],
    ['4.3', 'Unser erster Klassenrat', meta(['uhr', '25 Min'], ['klasse', 'Klasse'])],
    ['4.4', 'Unser Klassen-Puzzle', meta(['uhr', '15 Min'], ['stift', 'zeichnen'], ['klasse', 'Klasse'])],
  ], 'Was schaffen wir nur zusammen?', 'k4-kopf'));

  s.push(seite(4, `
    ${ueb('4.1', 'Vier Team-Stationen', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">An jeder Station habt ihr <b>6 Minuten</b>. Dann ertönt ein Signal, und ihr wechselt zur nächsten Station.</p>
    <div class="stationen">${STATIONEN.map((x) => `<div class="station"><div class="st-kopf"><span class="bu">${x.b}</span><span class="e">${x.e}</span><h3>${x.t}</h3></div><p>${x.r}</p><div class="ok"><span><i></i> geschafft</span><span><i></i> fast</span><span><i></i> noch nicht</span></div></div>`).join('')}</div>
    ${teil('!', 'Was hat euch an den Stationen geholfen? Kreuz an.')}
    ${tickliste(KOOP_TIPPS, 3)}
    ${ankreuzen('Die schwierigste Station war:', ['A', 'B', 'C', 'D'])}
    ${zeichnen('<b>Station A:</b> Hier zeichnest du die Figur, die dein Partner beschreibt. Erst am Ende vergleicht ihr mit der Karte.')}
    ${wissen('Bei allen vier Stationen kommt es auf dasselbe an: genau zuhören, sich absprechen und jedem eine Chance geben. Das braucht ihr in der Klasse jeden Tag.')}
  `));

  s.push(seite(4, `
    ${ueb('4.2', 'Die Stille-Challenge', meta(['uhr', '10 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Schafft es die ganze Klasse, <b>60 Sekunden lang</b> völlig still zu sein? Kein Flüstern, kein Kichern, kein Stuhlrücken. Eure Lehrerin oder euer Lehrer stoppt die Zeit.</p>
    ${vorhersage('Schaffen wir 60 Sekunden?', ['ja, beim ersten Versuch', 'beim zweiten oder dritten', 'nie'])}
    <div class="versuche">${[1, 2, 3].map((n) => `<div><b>Versuch ${n}</b>${feld('geschafft:', 'Sekunden', 16)}</div>`).join('')}</div>
    ${teil('!', 'Was hast du in der Stille gehört? Kreuz an.')}
    ${tickliste(STILLE_GERAEUSCHE, 4)}
    ${wissen('In der Stille hörst du Dinge, die sonst untergehen. Viele merken danach, dass sie ruhiger sind. Eine Minute Stille könnt ihr auch vor einer Prüfung oder nach einer lauten Pause machen.')}
    ${ankreuzen('Nach der Stille bin ich:', ['ruhiger', 'gleich', 'zappeliger'])}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k4-still', 64)}</div>
  `));

  s.push(seite(4, `
    ${ueb('4.3', 'Unser erster Klassenrat', meta(['uhr', '25 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Im Klassenrat besprecht ihr einmal pro Woche, was euch in der Klasse wichtig ist: Ideen, Wünsche, Probleme. Ihr findet selbst Lösungen und stimmt ab.</p>
    <div class="ratkette">${RAT_SCHRITTE.map(([e, t], i) => `<div><span class="n">${i + 1}</span><span class="e">${e}</span>${t}</div>${i < RAT_SCHRITTE.length - 1 ? '<span>➜</span>' : ''}`).join('')}</div>
    ${teil(1, 'Die Rollen: Wer macht heute was? Kreuz deine Rolle an, wenn du eine hast.')}
    <div class="rollen" style="grid-template-columns:repeat(4,1fr)">${RAT_ROLLEN.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span><i></i></div>`).join('')}</div>
    ${regel('Gesprächsregeln im Klassenrat: Wer spricht, hat den Redestein. Wir reden über Sachen, nicht gegen Personen. Jeder darf ausreden.')}
    ${teil(2, 'Der Klassenrat-Briefkasten')}
    <p>Im Briefkasten sammelt ihr die ganze Woche Themen. Ein Thema für den nächsten Klassenrat, wenn du willst:</p>
    <div class="satz"><span class="e">📮</span><span class="l"></span></div>
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k4-rat', 48), 'Wir haben zwei Vorschläge. Wer ist für den ersten?', 24)}</div>
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Unser Klassen-Puzzle', meta(['uhr', '15 Min'], ['stift', 'zeichnen'], ['klasse', 'Klasse']))}
    <p class="lead">Jeder gestaltet ein Puzzle-Teil. Alle Teile zusammen ergeben eure Klasse. Fehlt ein Teil, ist das Puzzle nicht vollständig.</p>
    ${aktion('stift', 'So geht es', ['Du bekommst ein Puzzle-Teil. Schreib deinen Namen darauf.', 'Zeichne etwas, das du in die Klasse mitbringst: deinen Humor, deine Ideen, deine Ruhe …', 'Schneide dein Teil aus. Zusammen legt ihr alle Teile aneinander und klebt sie auf ein Plakat.'])}
    <div class="puzzle-vorschau">${puzzleVorschau()}</div>
    ${teil('!', 'Das bringe ich in die Klasse mit. Kreis ein, so viel du willst.')}
    <div class="kreis-chips">${MITBRINGEN.map(([e, t]) => `<span><span class="e">${e}</span> ${t}</span>`).join('')}</div>
    ${check(['Ich habe im Team gut mitgearbeitet.', 'Ich weiß, wie ein Klassenrat funktioniert.', 'Ich gehöre zu dieser Klasse.'])}
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Karten
const KARTEN_EXTRA = `
.schildvorlage { width: 210mm; height: 297mm; padding: 10mm; break-after: page; display: grid; grid-template-rows: 1fr 1fr 34mm; overflow: hidden; }
.schildvorlage > div { border: 0.4mm dashed #8f9a94; display: grid; place-items: center; text-align: center; position: relative; }
.schildvorlage .vorn { grid-template-rows: auto 1fr; padding: 8mm; gap: 6mm; align-content: stretch; }
.schildvorlage .vorn .nm { font: 700 14pt 'Bricolage'; color: #c9d0da; border-bottom: 0.5mm solid #c9d0da; width: 100%; padding-bottom: 20mm; }
.schildvorlage .vorn .bilder { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6mm; width: 100%; }
.schildvorlage .vorn .bilder span { border: 0.4mm dashed #c9d0da; border-radius: 3mm; height: 40mm; }
.schildvorlage .lab { position: absolute; top: 2mm; left: 3mm; font-size: 8pt; color: #5b6474; }
.puzzlebogen { width: 210mm; height: 297mm; padding: 10mm; break-after: page; display: grid; grid-template-rows: 1fr 1fr; gap: 8mm; overflow: hidden; }
.puzzlebogen svg { width: 100%; height: 100%; }
.station-plakat { width: 210mm; height: 297mm; padding: 22mm 18mm; break-after: page; display: flex; flex-direction: column; justify-content: center; gap: 8mm; text-align: center; overflow: hidden; }
.station-plakat .bu { font: 700 120pt/1 'Bricolage'; } .station-plakat .e { font-family: 'Noto Color Emoji'; font-size: 70pt; line-height: 1; }
.station-plakat h1 { font-size: 44pt; } .station-plakat p { font-size: 20pt; } .station-plakat .m { font-size: 13pt; color: #5b6474; }
`;

function karten() {
  const b = [];
  const gr = ['#0b6b59', '#dcf2ec'], vi = ['#3d33a8', '#eceafc'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  // Kapitel 1
  b.push(`<section class="schildvorlage"><div><span class="lab">hinten (falten)</span></div><div class="vorn"><span class="lab">vorn</span><span class="nm">Name</span><div class="bilder"><span></span><span></span><span></span></div></div><div><span class="lab">unten (falten)</span></div></section>`);
  // Kapitel 2
  b.push(`<section class="pm"><h1 style="color:#b23157;margin-top:10mm">So wird es die schlimmste Klasse der Welt</h1><p class="hinweis">Plakat für Übung 2.1 · auf A3 vergrößern · eins pro Vierergruppe</p><div style="flex:1;border:0.6mm dashed #f2b3c5;border-radius:6mm"></div></section>`);
  b.push(`<section class="pm"><h1 style="color:#0e8a73;font-size:34pt;margin-top:8mm">Unser Klassenvertrag</h1><p class="hinweis">Übung 2.2 · auf A3 vergrößern · Regeln eintragen, dann unterschreibt jeder oder macht einen Handabdruck</p>
    ${[1, 2, 3, 4, 5, 6].map((n) => `<div class="plakat-zeile" style="grid-template-columns:12mm 1fr;flex:none;height:16mm"><span class="n" style="color:#0e8a73">${n}</span><span></span></div>`).join('')}
    <div style="flex:1;border:0.6mm dashed #a6dfd1;border-radius:6mm;display:grid;place-items:center;color:#5b6474;font-size:12pt">Unsere Unterschriften und Handabdrücke</div></section>`);
  b.push(`<section class="pm"><h1 style="color:#0e8a73">Faust bis Fünf</h1><p class="hinweis">Übung 2.2 · gut sichtbar aufhängen</p>${FAUST.map(([e, n, t]) => `<div class="plakat-zeile" style="grid-template-columns:24mm 20mm 1fr"><span class="e" style="font-size:30pt">${e}</span><span class="n" style="color:#0e8a73;font-size:28pt">${n}</span><span style="font-size:17pt">${esc(t)}</span></div>`).join('')}</section>`);
  // Kapitel 3
  b.push(raster('Situationskarten: Hilfe holen', 'Übung 3.3 · 1 Satz pro Paar', HILFE_KARTEN.map(([e, w]) => karte('Hilfe holen', or[0], or[1], 'Übung 3.3', { e, w }, 'text'))));
  // Kapitel 4
  STATIONEN.forEach((x) => b.push(`<section class="station-plakat" style="background:#fbe3ea"><span class="bu" style="color:#d4446c">${x.b}</span><span class="e">${x.e}</span><h1 style="color:#b23157">${x.t}</h1><p>${x.r}</p><p class="m">Material: ${x.m} · 6 Minuten · Übung 4.1</p></section>`));
  b.push(raster('Figurenkarten: Blind zeichnen', 'Station A · Übung 4.1 · Karte umgedreht hinlegen', STADTFIGUREN.flatMap((w) => [karte('Figur', ro[0], ro[1], 'nur der Beschreiber sieht sie', { w }, 'text')]).concat(Array(6).fill(leerkarte('Figur', ro[0], ro[1], 'eigene Figur zeichnen')))));
  b.push(raster('Rollenkarten Klassenrat', 'Übung 4.3 · Rollen wechseln jede Woche', [...RAT_ROLLEN.map(([e, w, s]) => karte('Klassenrat', vi[0], vi[1], 'Rolle', { e, w, s })), karte('Klassenrat', vi[0], vi[1], 'Briefkasten', { e: '📮', w: 'Klassenrat-Briefkasten', s: 'Hier kommen eure Themen rein.' }), karte('Klassenrat', vi[0], vi[1], 'Redestein', { e: '🪨', w: 'Redestein', s: 'Wer ihn hat, spricht.' }), ...KLASSENRAT_THEMEN.map((w) => karte('Thema', vi[0], vi[1], 'zum Üben', { w }, 'text')), leerkarte('Thema', vi[0], vi[1], 'eigenes Thema'), leerkarte('Thema', vi[0], vi[1], 'eigenes Thema')]));
  const teilSvg = `<svg viewBox="-30 -30 200 200"><path d="${puzzlePfad(0, 0, 140)}" fill="#fff" stroke="#1f2b4d" stroke-width="1"/><text x="70" y="20" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="9" fill="#c9d0da">Name</text></svg>`;
  b.push(`<section class="puzzlebogen">${teilSvg}${teilSvg}</section>`);
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const VIDEOS = [vid('solidaritaet', 'Gesprächsanlass zu Kapitel 2 und 4: Menschen helfen sich, wenn es darauf ankommt')];

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #00 · für Lehrpersonen</div><h1>Neu hier · vier Doppelstunden</h1>
    <p>Das erste Heft des Jahres: Die Klasse lernt sich kennen, gibt sich Regeln, findet sich in der Schule zurecht und wird ein Team. Jede Übung ist eine Aktivität mit klaren Schritten: Namen-Spiele, stumme Aufstellung, Team-Aufgaben, eine Rallye, Rollenspiele, ein erster Klassenrat. Im Heft wird fast nur angekreuzt, eingetragen oder gezeichnet.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Wer ist hier?</b><br>Namen-Experiment vorher und nachher · Name und Bewegung · Namen-Ball auf Zeit · Ohne Worte in eine Reihe (drei Runden) · Wir drei: Gemeinsamkeiten im Kreis-Diagramm · Namensschild · Ankommen mit 5-4-3-2-1</div>
    <div ${kap(2)}><b>2 · Wie wollen wir sein?</b><br>Die schlimmste Klasse der Welt (Kopfstand) · Klassenvertrag mit Faust bis Fünf · Der Helium-Stab · Klassen-Wappen in vier Gruppen · Atem-Welle</div>
    <div ${kap(3)}><b>3 · Wer hilft mir?</b><br>Schul-Rallye zu dritt mit Ruhe-Ort · Wer hilft mir bei …? (verbinden) · Hilfe holen in drei Schritten mit Situationskarten · Mein Netz</div>
    <div ${kap(4)}><b>4 · Wir als Klasse</b><br>Vier Team-Stationen (Blind zeichnen, Bis 20 zählen, Ballon-Transport, Blind-Quadrat) · Stille-Challenge · Erster Klassenrat mit Rollen · Klassen-Puzzle</div>
  </div>
  <div class="box warn"><b>Damit sich alle trauen:</b> Alles ist freiwillig, „Möchte ich nicht sagen“ ist immer eine gute Antwort. Die Hefte werden nicht eingesammelt und nicht bewertet. Gerade am Schuljahresanfang sind viele Schüler unsicher: Loben Sie das Mitmachen, nicht die Leistung. Erzählt jemand etwas Belastendes: ruhig zuhören, nichts versprechen, was Sie nicht halten können, nach der Stunde allein ansprechen und den SePAS einbeziehen.</div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Wer ist hier? <span>Doppelstunde · Heft S. 2–7</span></h2>
  <p><b>Ziel:</b> Die Schüler lernen in kurzer Zeit viele Namen, lösen eine erste Aufgabe ohne Worte, entdecken Gemeinsamkeiten und kommen mit einer Achtsamkeitsübung im neuen Raum an.</p>
  <h3>Material</h3><ul><li>Heft S. 2–7, Buntstifte</li><li>ein weicher Ball, eine Stoppuhr</li><li>Namensschild-Vorlage (Kartenbogen S. 1), eine pro Schüler, am besten auf festem Papier</li></ul>
  ${zeitplan([
    ['0–5', `<b>Einstieg.</b> Sie stellen sich vor: Name und eine Bewegung dazu. Kapitelseite S. 2, die große Frage vorlesen. Dann trägt jeder auf S. 3 ein, wie viele Namen er schon kennt.`, 'Heft S. 2–3'],
    ['5–25', `<b>1.1 Namen in Bewegung.</b> Stehkreis, Name und Bewegung, alle wiederholen; zum Schluss die ganze Kette. Dann Namen-Ball in drei Runden auf Zeit; Zeiten eintragen. ${sag('Wer einen Namen vergisst, fragt einfach. Das ist am Anfang normal.')}`, 'Ball, Stoppuhr, Heft S. 3'],
    ['25–40', `<b>1.2 Ohne Worte in eine Reihe.</b> Vorhersage ankreuzen. Drei Runden: Geburtstag, Schuhgröße, Schulweg. Sie stoppen die Zeit; danach sagt jeder laut seinen Wert, Fehler zählen. Kurz fragen: „Was hat ohne Worte geholfen?“`, 'Stoppuhr, Heft S. 4'],
    ['40–60', `<b>1.3 Wir drei.</b> Dreiergruppen (per Abzählen, nicht frei wählen). 12 Minuten Gemeinsamkeiten suchen und ins Kreis-Diagramm eintragen; jede Gruppe nennt eine überraschende Gemeinsamkeit. ${sag('Gesucht sind Dinge, die man nicht sieht.')}`, 'Heft S. 5'],
    ['60–80', `<b>1.4 Mein Namensschild.</b> Vorlage austeilen, Namen groß schreiben, drei kleine Bilder zeichnen, falten. Die Schilder bleiben die ersten Wochen auf dem Tisch.`, 'Vorlagen, Buntstifte, Heft S. 6'],
    ['80–88', `<b>Ankommen mit allen Sinnen.</b> Sie leiten 5-4-3-2-1 langsam an (Text unten); alles still, jeder für sich.`, 'Heft S. 7'],
    ['88–100', `<b>Namen-Experiment nachher und Kapitel-Check.</b> Wer traut sich, alle Namen der Klasse zu sagen? Zwei, drei Freiwillige. Jeder trägt seine neue Zahl ein. Gesichter einkreisen, Daumen-Runde.`, 'Heft S. 7'],
  ])}
  <div class="box"><b>5-4-3-2-1 zum Anleiten</b> <span class="leise">(langsam, nach jeder Zahl ein paar Sekunden Pause)</span><br>Setz dich bequem hin. Die Füße stehen auf dem Boden. · Schau dich um und zähl in Gedanken fünf Dinge, die du siehst … · Spür vier Dinge: deine Füße auf dem Boden, deine Hände, den Stuhl, die Kleidung … · Hör genau hin: drei Dinge, die du hörst … · Zwei Dinge, die du riechst. Wenn du nichts riechst, stell dir zwei Gerüche vor, die du magst … · Und jetzt ein tiefer Atemzug: ein … und aus. · Du bist angekommen.</div>
  <div class="box warn"><b>Darauf achten.</b> Bei den Aufstellungen nur Fragen, die niemanden bloßstellen; Alter und Herkunft lieber nicht. Bei „Wir drei“ die Gruppen selbst bilden, damit niemand übrig bleibt.</div>
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> Beim Namen-Ball nur eine Runde; das Namensschild zu Hause fertig gestalten.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Namen-Spiele und stumme Aufstellung: bewährte Kennenlern- und Kooperationsspiele aus der Spiel- und Erlebnispädagogik; Namen mit Bewegung verbinden hilft beim Merken. · Wir drei: Gemeinsamkeiten finden im Venn-Diagramm; Ähnlichkeit fördert Sympathie. · 5-4-3-2-1: Übung zur Sinneswahrnehmung, verbreitet in Achtsamkeits- und Stresstrainings, um bei Aufregung im Hier und Jetzt anzukommen.</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Wie wollen wir sein? <span>Doppelstunde · Heft S. 8–12</span></h2>
  <p><b>Ziel:</b> Die Klasse erarbeitet ihre eigenen Regeln, entscheidet sie gemeinsam, erlebt bei einer Team-Aufgabe, warum Absprachen wichtig sind, und gestaltet ein gemeinsames Wappen.</p>
  <h3>Material</h3><ul><li>Heft S. 8–12</li><li>Plakat „Die schlimmste Klasse der Welt“ (Kartenbogen S. 2, A3), eins pro Vierergruppe, dicke Stifte, Papierstreifen</li><li>Klassenvertrag (S. 3, A3) und Plakat „Faust bis Fünf“ (S. 4)</li><li>Ein langer, leichter Stab pro Team von 8–10 Schülern (Zeltstange, Hula-Hoop-Reifen oder leichter Holzstab, 2–3 m)</li><li>Vier A3-Blätter mit je einem Wappen-Viertel, Buntstifte</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 8.`, 'Heft S. 8'],
    ['3–23', `<b>2.1 Die schlimmste Klasse der Welt.</b> 7 Minuten Albtraum-Plakat (es darf gelacht werden), jede Gruppe liest zwei Dinge vor; dann umdrehen: drei Regeln pro Gruppe auf Papierstreifen. ${sag('Keine Namen. Wir beschreiben Verhalten, nicht Menschen.')}`, 'Plakate, Streifen, Heft S. 9'],
    ['23–45', `<b>2.2 Unser Klassenvertrag.</b> Streifen an die Tafel, Ähnliches zusammenlegen, höchstens sechs Regeln. Jede Regel mit Faust bis Fünf abstimmen; bei 0 oder 1 einen besseren Vorschlag einholen und neu abstimmen. Sie schreiben den Vertrag, alle unterschreiben.`, 'Vertrag A3, Faust-Plakat, Heft S. 10'],
    ['45–68', `<b>2.3 Der Helium-Stab.</b> Vorhersage, dann Versuch 1 ohne Absprache: Der Stab steigt fast immer. Zwei Minuten beraten, Versuch 2 und 3. Danach: „Was hat geholfen?“ ankreuzen. ${sag('Niemand ist schuld. Der Stab zeigt nur, dass wir uns absprechen müssen.')}`, 'Stäbe, Heft S. 11'],
    ['68–85', `<b>2.4 Klassen-Wappen.</b> Vier Gruppen, je ein Viertel. 12 Minuten gestalten, dann zusammenlegen und aufhängen.`, 'A3-Viertel, Heft S. 12'],
    ['85–92', `<b>Atem-Welle.</b> Alle stehen; Sie führen mit dem Arm fünf ruhige Atemzüge.`, '–'],
    ['92–100', `<b>Kapitel-Check.</b> Gesichter einkreisen, Daumen-Runde. Vertrag und Wappen aufhängen.`, 'Heft S. 12'],
  ])}
  <div class="box" ${kap(2)}><b>Wenn die Zeit knapp ist.</b> Das Wappen in der nächsten Stunde fertigstellen. Bei einer sehr großen Klasse den Helium-Stab mit zwei Teams gleichzeitig spielen lassen.</div>
  <div class="box warn"><b>Darauf achten.</b> Beim Albtraum-Plakat kippt der Spaß manchmal in Beleidigungen über echte Personen: sofort stoppen. Regeln, die Sie aus Sicherheitsgründen ohnehin brauchen (z. B. Handys), dürfen Sie ergänzen und offen sagen, dass sie nicht abgestimmt werden.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Kopfstand-Methode (Umkehrmethode): Kreativitätstechnik, bei der man zuerst das Gegenteil sammelt. · Klassenvertrag: Regeln, die die Klasse selbst erarbeitet und beschließt, werden eher eingehalten (Klassenführung). · Faust bis Fünf: schnelle Abstimmung, die Bedenken sichtbar macht. · Helium-Stab: bekannte Kooperationsübung aus der Erlebnispädagogik. · Atem-Welle: ruhiges gemeinsames Atmen als kurzer Abschluss.</div>

  <h2 class="kap" ${kap(3)}>Kapitel 3 · Wer hilft mir? <span>Doppelstunde · Heft S. 13–17</span></h2>
  <p><b>Ziel:</b> Die Schüler erkunden die Schule, kennen Ansprechpersonen für typische Probleme, üben, um Hilfe zu bitten, und machen sich ihr eigenes Unterstützungsnetz bewusst.</p>
  <h3>Material</h3><ul><li>Heft S. 13–17</li><li>Rallye: vorher mit den Kolleginnen und Kollegen klären, dass Gruppen vorbeikommen; Aufgaben 1–10 bei Bedarf an Ihre Schule anpassen</li><li>Namen und Fotos der Ansprechpersonen Ihrer Schule (Régent, SePAS, Sekretariat, Erzieher …) für die Tafel</li><li>Situationskarten „Hilfe holen“ (Kartenbogen S. 5), 1 Satz pro Paar</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 13. Rallye-Regeln vorlesen.`, 'Heft S. 13–14'],
    ['3–33', `<b>3.1 Die Schul-Rallye.</b> Dreiergruppen mit dem Heft, 25 Minuten unterwegs. Sie bleiben im Raum oder gehen eine feste Runde. ${sag('Zusammenbleiben, gehen, nicht rennen. In 25 Minuten seid ihr zurück.')}`, 'Heft S. 14, Uhr'],
    ['33–43', `<b>Auswertung.</b> Aufgabe für Aufgabe kurz vergleichen; Ruhe-Orte sammeln und sagen, dass man vorher Bescheid gibt.`, 'Heft S. 14'],
    ['43–55', `<b>3.2 Wer hilft mir bei …?</b> Zu zweit verbinden, dann vergleichen. Sie hängen Namen und Fotos der Ansprechpersonen auf und stellen den SePAS kurz vor.`, 'Fotos, Heft S. 15'],
    ['55–80', `<b>3.3 Hilfe holen in drei Schritten.</b> Sie spielen zuerst eine schlechte Version vor (nuscheln, keine Begrüßung) und dann eine gute. Mutskala „vorher“. Paare spielen je drei Karten, dann tauschen. Mutskala „nachher“.`, 'Situationskarten, Heft S. 16'],
    ['80–95', `<b>3.4 Mein Netz.</b> Allein und still; Anfangsbuchstaben oder Zeichen genügen.`, 'Heft S. 17'],
    ['95–100', `<b>Kapitel-Check.</b>`, 'Heft S. 17'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Das Netz kann zeigen, dass jemand kaum Unterstützung hat. Es ist nur für den Schüler; gehen Sie herum und sprechen Sie auffällige Fälle später allein an. Bei den Situationskarten zu Chat und älteren Schülern zeigen Sie, dass Sie solche Meldungen ernst nehmen.</div>
  <div class="box" ${kap(3)}><b>Wenn die Zeit knapp ist.</b> Die Rallye auf 15 Minuten kürzen und nur die Orte in der Nähe des Klassenraums besuchen; das Netz zu Hause fertig zeichnen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Schul-Rallye: Orientierung durch eigenes Erkunden statt Erklären. · Hilfe holen: Hilfesuchen als Fertigkeit, die man im Rollenspiel übt (soziales Kompetenztraining). · Mein Netz: Netzwerkkarte aus der Sozialen Arbeit (z. B. Peter Pantuček); soziale Unterstützung schützt in Übergängen wie dem Schulwechsel.</div>

  <h2 class="kap" ${kap(4)}>Kapitel 4 · Wir als Klasse <span>Doppelstunde · Heft S. 18–22</span></h2>
  <p><b>Ziel:</b> Die Klasse erlebt, dass sie zusammen mehr schafft, übt Stille als gemeinsame Leistung, lernt den Klassenrat kennen und gestaltet ein Klassen-Puzzle als Zeichen der Zugehörigkeit.</p>
  <h3>Material</h3><ul><li>Heft S. 18–22</li><li>Stationsplakate A–D (Kartenbogen S. 6–9); Figurenkarten (S. 10) und Papier für A; Luftballons für C; ein langes Seil für D; ein Signal (Klangschale, Glocke)</li><li>Rollenkarten Klassenrat, Redestein (ein beliebiger Gegenstand), ein Schuhkarton als Briefkasten (S. 11)</li><li>Puzzle-Teile (S. 12), eins pro Schüler, Scheren, Kleber, ein großes Plakat</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 18.`, 'Heft S. 18'],
    ['3–33', `<b>4.1 Vier Team-Stationen.</b> Vier Gruppen, je 6 Minuten pro Station, Signal zum Wechseln.`, 'Stationsmaterial, Heft S. 19'],
    ['33–40', `<b>Auswertung.</b> „Was hat geholfen?“ ankreuzen, schwierigste Station. Zwei Gruppen erzählen, wie sie es geschafft haben.`, 'Heft S. 19'],
    ['40–50', `<b>4.2 Die Stille-Challenge.</b> Vorhersage, bis zu drei Versuche mit Stoppuhr, dann Geräusche ankreuzen. ${sag('Stille ist etwas, das wir nur zusammen schaffen.')}`, 'Stoppuhr, Heft S. 20'],
    ['50–80', `<b>4.3 Unser erster Klassenrat.</b> Ablauf und Rollen erklären, Rollen verteilen (Vorsitz übernehmen beim ersten Mal Sie gemeinsam mit einem Schüler). Ein Übungsthema von den Karten besprechen, Lösungen sammeln, abstimmen, Protokoll. Briefkasten aufstellen.`, 'Rollenkarten, Redestein, Briefkasten, Heft S. 21'],
    ['80–95', `<b>4.4 Unser Klassen-Puzzle.</b> Teile gestalten und ausschneiden, zusammen auf das Plakat kleben.`, 'Puzzle-Teile, Scheren, Kleber, Heft S. 22'],
    ['95–100', `<b>Kapitel-Check.</b> Puzzle aufhängen.`, 'Heft S. 22'],
  ])}
  <div class="box" ${kap(4)}><b>Danach.</b> Den Klassenrat in den folgenden Wochen fest einplanen, z. B. jede Woche 20 Minuten, mit wechselnden Rollen. Die Stille-Minute eignet sich als Ritual nach lauten Pausen.</div>
  <div class="box warn"><b>Darauf achten.</b> Beim Ballon-Transport und Blind-Quadrat geht es um Nähe: Wer nicht will, übernimmt eine andere Aufgabe (Zeit stoppen, Regeln prüfen). Beim Klassenrat keine Themen über einzelne Schüler.</div>
  <div class="box" ${kap(4)}><b>Wenn die Zeit knapp ist.</b> Nur drei Team-Stationen; das Puzzle in der nächsten Stunde zusammenkleben.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Team-Stationen: kooperative Abenteuer- und Problemlösespiele aus der Erlebnispädagogik. · Stille-Challenge: angelehnt an die Stilleübung von Maria Montessori. · Klassenrat: geht auf Célestin Freinet zurück; ausführlich beschrieben z. B. bei Eva und Hans-Joachim Blum. · Klassen-Puzzle: sichtbares Zeichen, dass jeder zur Gruppe gehört.</div>
  <h3>Video (freiwillig)</h3>
  <div class="vids">${VIDEOS.map(videoBox).join('')}</div>
  `;
}

// ---------------------------------------------------------------- Ausgabe
await ausgeben(ZIEL, [
  ['Kompass-00-Neu-hier-Heft', 'Kompass #00 Neu hier · Heft', HEFT_CSS + NEU_CSS, heft()],
  ['Kompass-00-Neu-hier-Karten', 'Kompass #00 Neu hier · Karten', KARTEN_CSS + KARTEN_EXTRA, karten()],
  ['Kompass-00-Neu-hier-Lehrer', 'Kompass #00 Neu hier · Ablauf', LEHRER_CSS, lehrer(), lehrerFuss('Kompass #00 · Neu hier · für Lehrpersonen')],
]);
