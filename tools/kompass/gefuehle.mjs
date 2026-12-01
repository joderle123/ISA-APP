// KOMPASS #02 „Gefühle“ – Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde, gebaut nach dem Vorgehen von Kompass #01 Kapitel 1:
// kurze Phasen, Spiel und Bewegung, wenig Schreiben, Experimente, Achtsamkeit, Kapitel-Check.
//   1 Was fühle ich? · 2 Wo spüre ich es? · 3 Was mache ich damit? · 4 Wie geht es den anderen?
//   node tools/kompass/gefuehle.mjs [<zielordner>]        (Standard: offline/kompass)
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ideen, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, zeichnen, rahmen, HEFT_CSS, KARTEN_CSS, LEHRER_CSS, videoBox, lehrerFuss, zeitplan, sag, ausgeben, raster, karte, leerkarte, boegen } from './basis.mjs';
import { vid } from './videos.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-gefuehle.json');
const KAP = kapitel({
  1: ['Was fühle ich?', 'Gefühle erkennen und benennen'],
  2: ['Wo spüre ich es?', 'Gefühle im Körper'],
  3: ['Was mache ich damit?', 'Mit Gefühlen umgehen'],
  4: ['Wie geht es den anderen?', 'Mitfühlen und zuhören'],
});
const { seite, opener, deckel, zuruecksetzen } = rahmen({ nr: '02', thema: 'Gefühle', KAP, peep });

// ---------------------------------------------------------------- Inhalte
const GESICHTER = [
  ['f1', ['wütend', 'traurig', 'überrascht']], ['f2', ['müde', 'traurig', 'stolz']], ['f3', ['froh', 'verlegen', 'ängstlich']], ['f4', ['wütend', 'ängstlich', 'froh']],
  ['f5', ['überrascht', 'angeekelt', 'traurig']], ['f6', ['stolz', 'froh', 'angeekelt']], ['f7', ['stolz', 'ängstlich', 'gelangweilt']], ['f8', ['wütend', 'verlegen', 'überrascht']],
];
const LOESUNG = ['wütend', 'traurig', 'froh', 'ängstlich', 'überrascht', 'angeekelt', 'stolz', 'verlegen'];
const TABU = [
  ['💚', 'Eifersucht', ['Freund', 'Freundin', 'neidisch']], ['🥱', 'Langeweile', ['langweilig', 'nichts', 'Zeit']], ['🏅', 'Stolz', ['geschafft', 'gut', 'Erfolg']],
  ['🏠', 'Heimweh', ['Zuhause', 'vermissen', 'Familie']], ['😳', 'Peinlichkeit', ['rot', 'schämen', 'Fehler']], ['🎁', 'Vorfreude', ['bald', 'warten', 'freuen']],
  ['😮‍💨', 'Erleichterung', ['endlich', 'puh', 'geschafft']], ['🌧️', 'Einsamkeit', ['allein', 'Freunde', 'niemand']], ['👀', 'Neid', ['haben wollen', 'auch', 'ungerecht']],
  ['😱', 'Panik', ['Angst', 'schnell', 'Hilfe']], ['🙏', 'Dankbarkeit', ['danke', 'Geschenk', 'helfen']], ['😞', 'Enttäuschung', ['traurig', 'erwartet', 'schade']],
];
const LEITERN = [
  ['😠', 'Wut', '#d4446c', ['wütend', 'genervt', 'außer mir', 'gereizt']],
  ['😨', 'Angst', '#5a4fcf', ['nervös', 'panisch', 'unsicher', 'ängstlich']],
  ['😢', 'Trauer', '#2f7fbf', ['traurig', 'enttäuscht', 'verzweifelt', 'bedrückt']],
  ['😄', 'Freude', '#e08a0b', ['begeistert', 'zufrieden', 'überglücklich', 'froh']],
];
const RAD = [
  ['froh', '#f2b300', ['stolz', 'dankbar']], ['überrascht', '#e08a0b', ['neugierig', 'verwirrt']], ['ängstlich', '#5a4fcf', ['nervös', 'unsicher']],
  ['traurig', '#2f7fbf', ['einsam', 'enttäuscht']], ['angeekelt', '#0e8a73', ['abgestoßen', 'peinlich berührt']], ['wütend', '#d4446c', ['genervt', 'eifersüchtig']],
];
const KOERPER_GEF = [['Wut', '#e5484d', '🔴 rot'], ['Angst', '#7c5cd6', '🟣 lila'], ['Freude', '#f2b300', '🟡 gelb'], ['Traurigkeit', '#3f7fd6', '🔵 blau']];
const STATUEN = [['😤', 'Wut'], ['😨', 'Angst'], ['🥳', 'Freude'], ['😢', 'Trauer'], ['😳', 'Scham'], ['🏆', 'Stolz'], ['🥱', 'Langeweile'], ['😲', 'Überraschung']];
const SCAN_ORTE = [['🦶', 'Füße'], ['🦵', 'Beine'], ['🫃', 'Bauch'], ['🫁', 'Brust'], ['💪', 'Arme'], ['🖐️', 'Hände'], ['🙆', 'Schultern'], ['🙂', 'Gesicht']];

const STATIONEN = [
  { n: 1, e: '🟦', t: 'Kasten-Atmung', r: 'Atme 4 Sekunden ein, halte 4, atme 4 aus, halte 4. Fahr dabei mit dem Finger die Seiten des Quadrats ab. Vier Runden.' },
  { n: 2, e: '✊', t: 'Anspannen und loslassen', r: 'Mach Fäuste, drück 5 Sekunden ganz fest. Loslassen. Dann Schultern hoch zu den Ohren, 5 Sekunden, fallen lassen. Dreimal.' },
  { n: 3, e: '🏃', t: 'Bewegung', r: '20 Hampelmänner oder eine Minute auf der Stelle laufen. Dann still stehen und spüren.' },
  { n: 4, e: '✏️', t: 'Kritzeln', r: 'Zwei Minuten frei kritzeln oder ein Muster ausmalen. Nicht schön, einfach machen.' },
  { n: 5, e: '🧊', t: 'Kälte', r: 'Halte eine kalte Wasserflasche in den Händen oder an die Stirn. Eine Minute lang.' },
  { n: 6, e: '🔢', t: 'Rückwärts zählen', r: 'Zähl von 100 in Dreierschritten rückwärts: 100, 97, 94 … Wie weit kommst du?' },
];
const KURZ_LANG = [
  ['📢', 'jemanden anschreien'], ['🗣️', 'mit jemandem reden'], ['⚽', 'Sport machen'], ['🎮', 'die ganze Nacht zocken'],
  ['🚪', 'Tür knallen'], ['🎧', 'Musik hören'], ['🍫', 'ganz viel Süßes essen'], ['📓', 'aufschreiben, was los ist'],
  ['💥', 'Sachen kaputt machen'], ['😴', 'schlafen, ausruhen'], ['🤐', 'so tun, als wäre nichts'], ['🙋', 'um Hilfe bitten'],
];
const DUELL = ['Gleich ist die Mathe-Arbeit, und dein Herz rast.', 'Jemand hat dich in der Pause beleidigt. Du kochst vor Wut.', 'Du bist traurig, weil deine Freundin umzieht.', 'Du kannst abends nicht einschlafen, weil dir Gedanken durch den Kopf gehen.', 'Im Bus schauen dich alle an, und du wirst nervös.', 'Du hast ein Spiel verloren und möchtest den Controller werfen.'];
const KOFFER = [['😠', 'Wenn ich wütend bin'], ['😨', 'Wenn ich Angst habe'], ['😢', 'Wenn ich traurig bin'], ['😵', 'Wenn alles zu viel ist'], ['⭐', 'Das hilft mir immer']];

const SCHUHE = [
  'Lea wird nicht zu einer Party eingeladen. Ihre beste Freundin schon.',
  'Noah schießt das entscheidende Tor. Der Trainer lobt aber nur die anderen.',
  'In der Pause lacht jemand über Amiras Akzent.',
  'Ben bekommt einen kleinen Bruder. Alle kümmern sich nur noch um das Baby.',
  'Mia hat sich lange auf den Ausflug gefreut. Jetzt ist sie krank.',
  'Tom ist neu in der Klasse und sitzt in der Kantine allein.',
];
const ERZAEHL = ['Mein schönster Urlaub', 'Etwas, das mich in letzter Zeit geärgert hat', 'Mein Lieblingsessen und warum', 'Ein Moment, in dem ich mutig war', 'Was ich am Wochenende gemacht habe', 'Ein Film oder Spiel, das ich mag'];
const ZUHOEREN = [['👀', 'schaut an'], ['🙂', 'nickt, zeigt Interesse'], ['🤐', 'unterbricht nicht'], ['❓', 'fragt nach'], ['🔁', 'wiederholt mit eigenen Worten'], ['💬', 'nennt ein Gefühl']];
const REAKTIONEN = ['„Stell dich nicht so an.“', '„Willst du darüber reden?“', '„Mir ging es mal viel schlimmer.“', '„Das tut mir leid.“', '„Komm, wir zocken, dann vergisst du es.“', '„Ich bin da, wenn du mich brauchst.“', '„Soll ich jemanden holen, der helfen kann?“', '„Das ist doch nicht so schlimm.“'];
const ENGEL_IDEEN = [['📝', 'ein netter Zettel im Heft'], ['🍪', 'einen Keks teilen'], ['✏️', 'einen Stift ausleihen'], ['👋', 'zuerst Hallo sagen'], ['🤝', 'bei einer Aufgabe helfen'], ['⭐', 'ein ehrliches Kompliment']];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const GEF_CSS = `
.gesichter8 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.gesichter8 > div { border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 2mm; display: grid; justify-items: center; gap: 1.2mm; }
.gesichter8 .nr { justify-self: start; font: 700 9pt 'Bricolage'; color: #fff; background: var(--k); border-radius: 99px; padding: .3mm 2.2mm; }
.gesichter8 .peep { height: 30mm; overflow: hidden; }
.gesichter8 .opt { display: flex; flex-wrap: wrap; justify-content: center; gap: 1mm; }
.gesichter8 .opt span { border: 0.35mm solid var(--km); border-radius: 99px; padding: .2mm 2mm; font-size: 9pt; font-weight: 700; }
.tabu-karten { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.tabu { border-radius: 4mm; overflow: hidden; border: 0.6mm solid var(--k); }
.tabu .tw { background: var(--k); color: #fff; padding: 2.5mm 3.5mm; font: 700 15pt 'Bricolage'; display: flex; gap: 2mm; align-items: center; }
.tabu .tv { padding: 2mm 3.5mm; display: grid; gap: .6mm; font-size: 10.5pt; }
.tabu .tv span::before { content: "✗ "; color: #d4446c; font-weight: 700; }
.punkte { display: grid; grid-template-columns: auto repeat(4, 1fr) 1fr; gap: 1.5mm 2mm; align-items: center; flex: none; font-size: 10.5pt; }
.punkte b { font-family: 'Bricolage'; color: var(--k); }
.punkte i { height: 9mm; border: 0.45mm solid var(--k); border-radius: 1.8mm; display: block; }
.punkte .k { font-size: 8.5pt; color: var(--leise); text-align: center; font-weight: 700; }
.leitern { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; flex: none; }
.leiter { border-radius: 3.5mm; padding: 2.5mm; display: grid; gap: 1.5mm; }
.leiter h4 { margin: 0; font: 700 12pt 'Bricolage'; display: flex; gap: 1.5mm; align-items: center; color: #fff; }
.leiter .sprossen { display: grid; gap: 1mm; background: #fff; border-radius: 2.5mm; padding: 2mm; }
.leiter .sprosse { display: flex; justify-content: space-between; align-items: center; border-bottom: 0.3mm solid var(--linie); padding: 1mm 0; font-size: 9pt; color: var(--leise); }
.leiter .woerter { display: grid; gap: 1.2mm; }
.leiter .wort { display: flex; justify-content: space-between; align-items: center; background: rgba(255,255,255,.9); border-radius: 2mm; padding: 1mm 2mm; font-weight: 700; font-size: 10pt; }
.leiter .wort i { width: 7mm; height: 6.5mm; border: 0.45mm solid currentColor; border-radius: 1.4mm; background: #fff; }
.rad { flex: 1 1 auto; min-height: 0; display: flex; justify-content: center; }
.rad svg { height: 100%; width: auto; max-width: 100%; }
.koerper4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; flex: none; }
.koerper4 > div { display: grid; justify-items: center; gap: 1mm; }
.koerper4 b { font: 700 11pt 'Bricolage'; }
.koerper4 svg { height: 62mm; width: auto; }
.koerper4.klein svg { height: 40mm; }
.koerper4 span { font-size: 9pt; color: var(--leise); }
table.puls { width: 100%; border-collapse: collapse; flex: none; }
table.puls th { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .05em; padding: 1mm; text-align: center; }
table.puls td { border-top: 0.3mm solid var(--linie); padding: 2.4mm 1.5mm; text-align: center; font-size: 10.5pt; }
table.puls td.r { text-align: left; font-weight: 700; }
table.puls td i { display: inline-block; width: 16mm; height: 10mm; border: 0.45mm solid var(--k); border-radius: 2mm; }
table.puls td .e { font-size: 14pt; }
.skala5 { display: flex; gap: 2mm; align-items: center; font-size: 10pt; }
.skala5 span { width: 8mm; height: 8mm; border: 0.45mm solid var(--k); border-radius: 50%; display: grid; place-items: center; font: 700 10pt 'Bricolage'; color: var(--k); }
.haltung { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.haltung > div { border-radius: 4mm; padding: 3mm; display: grid; grid-template-columns: 30mm 1fr; gap: 3mm; align-items: center; }
.haltung b { font: 700 12pt 'Bricolage'; color: var(--k); }
.parcours { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 3mm; flex: none; }
.st { border: 0.5mm solid var(--km); border-radius: 4mm; padding: 2.5mm 3mm; display: grid; gap: 1.2mm; align-content: start; }
.st .k { display: flex; align-items: center; gap: 2mm; }
.st .n { width: 6.5mm; height: 6.5mm; border-radius: 50%; background: var(--k); color: #fff; display: grid; place-items: center; font: 700 10pt 'Bricolage'; flex: none; }
.st .e { font-size: 15pt; } .st h3 { font-size: 11.5pt; color: var(--k); }
.st p { font-size: 9.3pt; }
.st .gs { display: flex; justify-content: space-around; font-family: 'Noto Color Emoji'; font-size: 15pt; border-top: 0.3mm solid var(--linie); padding-top: 1.2mm; margin-top: auto; }
table.kl { width: 100%; border-collapse: collapse; flex: none; }
table.kl th { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .05em; padding: 0 1mm 1mm; text-align: center; }
table.kl td { border-top: 0.3mm solid var(--linie); padding: 1.3mm 1.5mm; font-size: 10.5pt; font-weight: 700; }
table.kl td.e { width: 8mm; font-size: 13pt; }
table.kl td.w { width: 26mm; text-align: center; white-space: nowrap; font-weight: 400; font-size: 9pt; color: var(--leise); }
table.kl td.w i { display: inline-block; width: 5mm; height: 5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; vertical-align: middle; margin: 0 .6mm 0 2mm; }
.koffer { flex: 1 1 auto; min-height: 0; display: flex; justify-content: center; }
.koffer svg { height: 100%; width: auto; max-width: 100%; }
.reaktionen { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm 4mm; flex: none; }
.reaktionen > div { display: flex; justify-content: space-between; align-items: center; gap: 2mm; border: 0.35mm solid var(--km); border-radius: 3mm; padding: 2mm 3mm; font-size: 10.5pt; font-weight: 700; min-height: 12mm; }
.reaktionen .wahl { display: flex; gap: 1.5mm; font-family: 'Noto Color Emoji'; font-size: 13pt; white-space: nowrap; }
.beob { width: 100%; border-collapse: collapse; flex: none; }
.beob th { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; padding: 1mm; text-align: center; }
.beob td { border-top: 0.3mm solid var(--linie); padding: 1.8mm 1.5mm; font-size: 10.5pt; }
.beob td.c { text-align: center; } .beob td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.beob td .e { font-size: 13pt; margin-right: 1.5mm; }
.schuhe { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.schuhe > div { border-radius: 4mm; padding: 3mm; display: grid; justify-items: center; text-align: center; gap: 1mm; }
.schuhe .e { font-size: 24pt; } .schuhe b { font: 700 11.5pt 'Bricolage'; } .schuhe span:last-child { font-size: 10pt; font-style: italic; }
`;

// ---------------------------------------------------------------- Grafiken
// Einfacher Körperumriss; z = { kopf, brust, bauch, arme, haende, beine } → Farbe mit Deckkraft
function koerperSvg(z = {}) {
  const f = (k) => (z[k] ? `fill="${z[k][0]}" fill-opacity="${z[k][1]}"` : 'fill="#fff"');
  const st = 'stroke="#1b2233" stroke-width="0.9"';
  return `<svg viewBox="0 0 60 122">
    <rect x="17" y="63" width="12" height="54" rx="5" ${f('beine')} ${st}/><rect x="31" y="63" width="12" height="54" rx="5" ${f('beine')} ${st}/>
    <rect x="5" y="27" width="10" height="38" rx="5" ${f('arme')} ${st}/><rect x="45" y="27" width="10" height="38" rx="5" ${f('arme')} ${st}/>
    <circle cx="10" cy="68" r="5" ${f('haende')} ${st}/><circle cx="50" cy="68" r="5" ${f('haende')} ${st}/>
    <rect x="15" y="24" width="30" height="22" rx="7" ${f('brust')} ${st}/><rect x="16" y="44" width="28" height="22" rx="6" ${f('bauch')} ${st}/>
    <rect x="26" y="19" width="8" height="7" ${f('kopf')} ${st}/><circle cx="30" cy="11" r="9.5" ${f('kopf')} ${st}/></svg>`;
}
// Vereinfachte Ergebnisse der Körperlandkarten-Studie (Nummenmaa u. a. 2014)
const FORSCHUNG = [
  { kopf: ['#e5484d', 0.8], brust: ['#e5484d', 0.85], bauch: ['#e5484d', 0.35], arme: ['#e5484d', 0.75], haende: ['#e5484d', 0.95] },
  { kopf: ['#7c5cd6', 0.5], brust: ['#7c5cd6', 0.9], bauch: ['#7c5cd6', 0.5] },
  { kopf: ['#f2b300', 0.9], brust: ['#f2b300', 0.9], bauch: ['#f2b300', 0.8], arme: ['#f2b300', 0.8], haende: ['#f2b300', 0.8], beine: ['#f2b300', 0.75] },
  { kopf: ['#3f7fd6', 0.35], brust: ['#3f7fd6', 0.55], arme: ['#9aa2b1', 0.35], haende: ['#9aa2b1', 0.35], beine: ['#9aa2b1', 0.35] },
];

function radSvg() {
  const c = 100, r0 = 22, r1 = 58, r2 = 96, n = RAD.length;
  const p = (a, r) => [c + r * Math.cos(a), c + r * Math.sin(a)];
  const sektor = (a1, a2, ri, ra, farbe, op) => { const [x1, y1] = p(a1, ra), [x2, y2] = p(a2, ra), [x3, y3] = p(a2, ri), [x4, y4] = p(a1, ri); return `<path d="M${x1} ${y1} A${ra} ${ra} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${ri} ${ri} 0 0 0 ${x4} ${y4} Z" fill="${farbe}" fill-opacity="${op}" stroke="#fff" stroke-width="1.2"/>`; };
  const text = (a, r, t, gr, farbe) => { const [x, y] = p(a, r); return `<text x="${x}" y="${y + gr / 3}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${gr}" fill="${farbe}">${esc(t)}</text>`; };
  let s = `<svg viewBox="0 0 200 200">`;
  RAD.forEach(([innen, farbe, aussen], i) => {
    const a1 = (i / n) * 2 * Math.PI - Math.PI / 2, a2 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2, am = (a1 + a2) / 2;
    s += sektor(a1, a2, r0, r1, farbe, 0.85) + text(am, (r0 + r1) / 2, innen, 6.4, '#fff');
    aussen.forEach((w, j) => { const b1 = a1 + (j * (a2 - a1)) / 2, b2 = a1 + ((j + 1) * (a2 - a1)) / 2; s += sektor(b1, b2, r1, r2, farbe, 0.28) + text((b1 + b2) / 2, (r1 + r2) / 2, w, w.length > 12 ? 4.2 : 5.4, '#1b2233'); });
  });
  s += `<circle cx="${c}" cy="${c}" r="${r0}" fill="#fff" stroke="#c9d0da" stroke-width="0.6"/><text x="${c}" y="${c - 1}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5.2" fill="#1f2b4d">Wie geht’s</text><text x="${c}" y="${c + 5.5}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5.2" fill="#1f2b4d">dir jetzt?</text>`;
  return s + '</svg>';
}

function kofferSvg() {
  let s = `<svg viewBox="0 0 200 150"><rect x="78" y="6" width="44" height="18" rx="6" fill="none" stroke="#e08a0b" stroke-width="3"/>
    <rect x="8" y="20" width="184" height="124" rx="10" fill="#fdf0d8" stroke="#e08a0b" stroke-width="2"/>`;
  const felder = [[14, 26, 88, 54], [104, 26, 82, 54], [14, 84, 58, 54], [76, 84, 52, 54], [132, 84, 54, 54]];
  felder.forEach(([x, y, w, h], i) => (s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#fff" stroke="#f6d39a" stroke-width="1"/><text x="${x + 4}" y="${y + 9}" font-family="Bricolage" font-weight="700" font-size="4.6" fill="#a35f00">${esc(KOFFER[i][1])}</text>`));
  return s + '</svg>';
}

// ---------------------------------------------------------------- Heft
function heft() {
  zuruecksetzen();
  const s = [];
  s.push(deckel('Gefühle erkennen, im Körper spüren, gut mit ihnen umgehen und andere verstehen', [['u-mia', 78], ['u-ben', 82], ['u-nele', 60], ['u-sami', 80], ['u-lina', 80], ['u-tom', 82]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Gefühle sind wie Botschaften: Sie zeigen dir, was gerade wichtig ist. Je mehr Wörter du für Gefühle kennst, desto besser kannst du sagen, was in dir los ist, und desto besser verstehen dich andere. In diesem Kapitel wirst du zum Gefühle-Detektiv.', [
    ['1.1', 'Gesichter-Detektive', meta(['uhr', '15 Min'], ['allein', 'allein'], ['paar', 'zu zweit'])],
    ['1.2', 'Gefühle-Tabu', meta(['uhr', '25 Min'], ['gruppe', 'Teams'])],
    ['1.3', 'Die Gefühls-Leiter', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['1.4', 'Das Gefühlsrad und eine stille Minute', meta(['uhr', '20 Min'], ['allein', 'allein'], ['paar', 'zu zweit'])],
  ], 'Wie heißt das, was ich gerade fühle?', 'k1-kopf'));

  s.push(seite(1, `
    ${ueb('1.1', 'Gesichter-Detektive', meta(['uhr', '15 Min'], ['allein', 'allein'], ['paar', 'zu zweit']))}
    <p class="lead">Schau dir jedes Gesicht genau an: Augen, Mund, Augenbrauen, Haltung. Welches Gefühl zeigt die Person? <b>Kreis ein Wort ein.</b></p>
    ${vorhersage('Wie viele erkennst du richtig?', ['0–3', '4–6', '7–8'])}
    <div class="gesichter8">${GESICHTER.map(([k, opt], i) => `<div><span class="nr">${i + 1}</span>${peep(k, 30)}<div class="opt">${opt.map((o) => `<span>${o}</span>`).join('')}</div></div>`).join('')}</div>
    ${aktion('paar', 'Vergleicht zu zweit', ['Wo habt ihr etwas anderes eingekreist? Erklärt euch, woran ihr es erkannt habt.', 'Eure Lehrerin oder euer Lehrer löst auf. Zählt eure Treffer.'])}
    <div class="ankreuzen">${feld('Meine Treffer:', 'von 8', 14)}</div>
    ${wissen('Freude, Trauer, Wut, Angst, Überraschung und Ekel erkennen Menschen auf der ganzen Welt an den Gesichtern, egal welche Sprache sie sprechen. Das hat der Forscher Paul Ekman herausgefunden.')}
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Gefühle-Tabu', meta(['uhr', '25 Min'], ['gruppe', 'Teams']))}
    <p class="lead">Erklär deinem Team ein Gefühl, ohne das Wort selbst und ohne die verbotenen Wörter zu sagen. Dein Team muss es erraten.</p>
    <div class="zwei" style="grid-template-columns:1fr 74mm;align-items:center">
      ${aktion('karten', 'So geht das Spiel', ['Zwei Teams. Eine Person aus Team A zieht eine Karte und erklärt eine Minute lang.', 'Team A rät. Jedes richtige Wort gibt einen Punkt. Sagt jemand ein verbotenes Wort, ist die Karte weg.', 'Team B passt auf die verbotenen Wörter auf. Dann ist Team B dran.'])}
      ${sprecher(peep('k1-tabu', 42), 'Das fühlst du, wenn du jemanden ganz lange nicht gesehen hast …', 18)}
    </div>
    <div class="tabu-karten">${TABU.slice(0, 2).map(([e, w, v]) => `<div class="tabu"><div class="tw"><span class="e">${e}</span>${w}</div><div class="tv">${v.map((x) => `<span>${x}</span>`).join('')}</div></div>`).join('')}</div>
    ${ideen('So kannst du erklären:', [['🕐', 'Wann fühlt man das?'], ['🙂', 'Wie sieht man dabei aus?'], ['🏃', 'Was macht man dann?'], ['🎬', 'eine kleine Geschichte']])}
    <div class="punkte"><span></span>${['Runde 1', 'Runde 2', 'Runde 3', 'Runde 4'].map((r) => `<span class="k">${r}</span>`).join('')}<span class="k">Summe</span>
      <b>Team A</b><i></i><i></i><i></i><i></i><i></i><b>Team B</b><i></i><i></i><i></i><i></i><i></i></div>
    ${wissen('Wer viele Gefühlswörter kennt, kann genauer sagen, was los ist. „Mir geht’s schlecht“ kann vieles heißen: einsam, enttäuscht, gestresst, eifersüchtig. Je genauer das Wort, desto besser kann man helfen.')}
  `));

  s.push(seite(1, `
    ${ueb('1.3', 'Die Gefühls-Leiter', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Gefühle können schwach oder stark sein. Wer nur ein bisschen genervt ist, ist noch lange nicht außer sich.</p>
    ${aktion('karten', 'In der Gruppe mit den Leiter-Karten', ['Ihr bekommt 16 Wortkarten. Sortiert sie zuerst in vier Familien: Wut, Angst, Trauer, Freude.', 'Legt jede Familie als Leiter: unten das schwächste Gefühl, oben das stärkste.', 'Vergleicht mit einer anderen Gruppe. Wo seid ihr nicht einig?', 'Trag dann im Heft die Zahlen ein: 1 = schwach, 4 = stark.'])}
    <div class="leitern">${LEITERN.map(([e, t, f, w]) => `<div class="leiter" style="background:${f};color:${f}"><h4><span class="e">${e}</span>${t}</h4><div class="woerter">${w.map((x) => `<span class="wort">${x}<i></i></span>`).join('')}</div></div>`).join('')}</div>
    <div class="teil"><b>!</b> Wie stark ist das Gefühl? Kreis die passende Zahl ein.</div>
    <div class="zwei">
      <div class="box"><p><b>Jemand schubst dich aus Versehen.</b></p><div class="skala5">${[1, 2, 3, 4].map((n) => `<span>${n}</span>`).join('')}<span style="border:0;width:auto">Wut</span></div></div>
      <div class="box"><p><b>Morgen ist dein erster Tag im Praktikum.</b></p><div class="skala5">${[1, 2, 3, 4].map((n) => `<span>${n}</span>`).join('')}<span style="border:0;width:auto">Angst</span></div></div>
    </div>
    ${wissen('Ein Gefühl wird nicht sofort riesig. Es steigt wie auf einer Leiter. Wer merkt, auf welcher Stufe er gerade steht, kann früher etwas tun, bevor es ganz oben ist.')}
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Das Gefühlsrad', meta(['uhr', '20 Min'], ['allein', 'allein'], ['paar', 'zu zweit']))}
    ${aktion('herz', 'Eine stille Minute', 'Setz dich bequem hin, schließ die Augen oder schau auf den Tisch. Eine Minute lang spürst du nach: Welches Gefühl ist gerade da? Vielleicht sind es auch zwei. Dann malst du sie im Rad an.', 1)}
    <div class="rad">${radSvg()}</div>
    ${aktion('paar', 'Mit einem Partner', 'Wenn du magst, zeigst du deinem Partner ein Gefühl aus dem Rad und erzählst einen Satz dazu: „Heute fühle ich mich …, weil …“ Wer nicht möchte, sagt „Pass“.', 2)}
    ${check(['Ich kenne mehr Wörter für Gefühle als vorher.', 'Ich kann sagen, wie stark ein Gefühl ist.', 'Ich kann ein Gesicht „lesen“.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Gefühle passieren nicht nur im Kopf. Wenn du wütend bist, wird dir heiß. Wenn du Angst hast, klopft dein Herz. Dein Körper merkt Gefühle oft früher als du selbst. In diesem Kapitel findest du heraus, wo du Gefühle spürst, und testest mit Experimenten, wie Körper und Gefühle zusammenhängen.', [
    ['2.1', 'Meine Körperlandkarte', meta(['uhr', '20 Min'], ['allein', 'allein'], ['stift', 'malen'])],
    ['2.2', 'Das Herzschlag-Experiment', meta(['uhr', '20 Min'], ['allein', 'allein'], ['raum', 'Raum'])],
    ['2.3', 'Gefühls-Statuen und das Haltungs-Experiment', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['2.4', 'Eine Reise durch den Körper', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Wo im Körper spüre ich meine Gefühle?', 'k2-kopf'));

  s.push(seite(2, `
    ${ueb('2.1', 'Meine Körperlandkarte', meta(['uhr', '20 Min'], ['allein', 'allein'], ['stift', 'malen']))}
    <p class="lead">Wo spürst du diese Gefühle im Körper? Denk an einen Moment, in dem du das Gefühl hattest. Mal die Stellen in der passenden Farbe an: stark = viel Farbe, schwach = wenig.</p>
    ${vorhersage('Bei welchem Gefühl malst du am meisten Körper an?', ['Wut', 'Angst', 'Freude', 'Traurigkeit'])}
    <div class="koerper4">${KOERPER_GEF.map(([t, f, l]) => `<div>${koerperSvg()}<b style="color:${f}">${t}</b><span>${l}</span></div>`).join('')}</div>
    ${teil('!', 'Das haben Forscher herausgefunden: Über 700 Menschen haben solche Karten gemalt.')}
    <div class="koerper4 klein">${KOERPER_GEF.map(([t, f], i) => `<div>${koerperSvg(FORSCHUNG[i])}<b style="color:${f}">${t}</b></div>`).join('')}</div>
    ${ankreuzen('Ist deine Karte ähnlich?', ['sehr ähnlich', 'ein bisschen', 'ganz anders'])}
    ${wissen('Bei <b>Wut</b> spüren viele Hitze im Kopf, in der Brust und in den Händen, als wollte der Körper zuschlagen. Bei <b>Angst</b> zieht sich die Brust zusammen. <b>Freude</b> spüren viele im ganzen Körper. Bei <b>Traurigkeit</b> fühlen sich Arme und Beine schwer und kraftlos an.')}
  `));

  s.push(seite(2, `
    ${ueb('2.2', 'Das Herzschlag-Experiment', meta(['uhr', '20 Min'], ['allein', 'allein'], ['raum', 'Raum']))}
    <p class="lead">Leg zwei Finger an die Seite deines Halses oder innen ans Handgelenk. Zähl 15 Sekunden lang die Schläge. Mal 4 genommen ergibt das deinen Puls pro Minute.</p>
    ${vorhersage('Wann schlägt dein Herz am schnellsten?', ['in Ruhe', 'nach den Hampelmännern', 'nach dem ruhigen Atmen'])}
    <table class="puls"><thead><tr><th></th><th>Schläge in 15 Sek.</th><th>× 4 = Puls</th><th>So fühle ich mich</th></tr></thead><tbody>
      ${[['🪑', 'In Ruhe, nach einer Minute Sitzen'], ['🏃', 'Nach 30 Hampelmännern'], ['🌬️', 'Nach 2 Minuten ruhigem Atmen']].map(([e, t]) => `<tr><td class="r"><span class="e">${e}</span> ${t}</td><td><i></i></td><td><i></i></td><td class="e" style="font-family:'Noto Color Emoji';font-size:14pt;letter-spacing:2mm">😌 😐 😵</td></tr>`).join('')}
    </tbody></table>
    ${aktion('herz', 'Ruhig atmen, so geht es', 'Atme durch die Nase ein und zähl bis 4. Atme langsam durch den Mund aus und zähl bis 6. Das Ausatmen ist länger als das Einatmen. Zwei Minuten lang.')}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 54mm">
      ${wissen('Bei Aufregung, Angst oder Wut schlägt dein Herz schneller, genau wie nach dem Sport. Dein Körper macht sich bereit zu kämpfen oder wegzulaufen. Langes Ausatmen bremst ihn wieder. Das kannst du nutzen, wenn ein Gefühl zu stark wird.')}
      ${peep('k2-puls', 56)}
    </div>
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Gefühls-Statuen', meta(['uhr', '18 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    ${aktion('gruppe', 'So geht es', ['Ihr seid zu viert. Eure Gruppe bekommt heimlich ein Gefühl.', 'Baut zusammen eine Statue: Alle frieren in einer Haltung ein, die das Gefühl zeigt. Ohne Worte, ohne Bewegung.', 'Die anderen Gruppen raten. Woran haben sie es erkannt?', 'Dann ist die nächste Gruppe dran.'])}
    <div class="kreis-chips">${STATUEN.map(([e, t]) => `<span><span class="e">${e}</span> ${t}</span>`).join('')}</div>
    <div class="ankreuzen">${feld('Wir haben', 'Statuen erraten.', 12)}</div>
    ${ueb('2.3', 'Das Haltungs-Experiment', meta(['uhr', '12 Min'], ['allein', 'allein']))}
    <p>Kann deine Haltung deine Stimmung verändern? Probier es aus. Kreis nach jeder Runde ein, wie du dich fühlst: 1 = schlapp, 5 = voller Energie.</p>
    <div class="haltung">
      <div style="background:#f3f5f8">${peep('k2-krumm', 30)}<div style="display:grid;gap:1.5mm"><b>Runde 1: zusammengesackt</b><span class="klein">Eine Minute: Rücken rund, Kopf hängt, Blick auf den Boden.</span><div class="skala5">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div></div></div>
      <div style="background:var(--kz)">${peep('k2-aufrecht', 30)}<div style="display:grid;gap:1.5mm"><b>Runde 2: aufrecht</b><span class="klein">Eine Minute: Rücken gerade, Schultern zurück, Blick nach vorn.</span><div class="skala5">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div></div></div>
    </div>
    ${wissen('Viele merken einen Unterschied, manche nicht. Forscher streiten noch, wie groß der Effekt ist. Probier selbst aus, ob es dir hilft, zum Beispiel vor einem Vortrag.')}
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Eine Reise durch den Körper', meta(['uhr', '10 Min'], ['allein', 'allein']))}
    <p class="lead">Deine Lehrerin oder dein Lehrer führt dich langsam durch deinen Körper, von den Füßen bis zum Kopf. Du musst nichts verändern, nur bemerken: Ist es warm oder kalt, angespannt oder locker?</p>
    ${regel('Du darfst die Augen offen lassen. Wenn es dir unangenehm wird, schaust du einfach auf einen Punkt im Raum und atmest ruhig weiter.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k2-ruhig', 70)}</div>
    ${teil('!', 'Wo warst du am lockersten? Und wo am meisten angespannt?')}
    <div class="zwei">
      <div class="box"><b style="color:#0e8a73">Am lockersten</b>${tickliste(SCAN_ORTE, 2)}</div>
      <div class="box"><b style="color:#d4446c">Am meisten angespannt</b>${tickliste(SCAN_ORTE, 2)}</div>
    </div>
    ${check(['Ich weiß, wo ich Gefühle im Körper spüre.', 'Ich kann mein Herz mit Atmen beruhigen.', 'Ich merke, ob mein Körper angespannt oder locker ist.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Gefühle kann man nicht abschalten, und das ist gut so. Aber man kann lernen, mit ihnen umzugehen, damit sie einen nicht überrollen. Dafür gibt es Werkzeuge, und nicht jedes passt zu jedem. In diesem Kapitel probierst du sechs Werkzeuge aus und packst deinen eigenen Notfall-Koffer.', [
    ['3.1', 'Der Werkzeug-Parcours', meta(['uhr', '35 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['3.2', 'Hilft jetzt, hilft später?', meta(['uhr', '15 Min'], ['paar', 'zu zweit'])],
    ['3.3', 'Das Werkzeug-Duell', meta(['uhr', '12 Min'], ['paar', 'Teams'])],
    ['3.4', 'Mein Notfall-Koffer', meta(['uhr', '15 Min'], ['stift', 'zeichnen'], ['allein', 'allein'])],
  ], 'Was hilft mir, wenn ein Gefühl zu stark wird?', 'k3-kopf'));

  s.push(seite(3, `
    ${ueb('3.1', 'Der Werkzeug-Parcours', meta(['uhr', '35 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">An sechs Stationen probierst du je ein Werkzeug aus. Du hast an jeder Station <b>4 Minuten</b>. Danach kreist du ein, wie gut es dir getan hat.</p>
    <div class="parcours">${STATIONEN.map((x) => `<div class="st"><div class="k"><span class="n">${x.n}</span><span class="e">${x.e}</span><h3>${x.t}</h3></div><p>${x.r}</p><div class="gs"><span>😀</span><span>😐</span><span>🙁</span></div></div>`).join('')}</div>
    ${teil('!', 'Meine zwei besten Werkzeuge:')}
    <div class="zwei"><div class="satz"><b style="color:var(--k)">1</b><span class="l"></span></div><div class="satz"><b style="color:var(--k)">2</b><span class="l"></span></div></div>
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 56mm">
      ${wissen('Es gibt Werkzeuge für den Körper (atmen, bewegen, Kälte) und Werkzeuge für den Kopf (zählen, kritzeln, ablenken). Bei starker Wut hilft vielen zuerst der Körper, danach der Kopf.')}
      ${peep('k3-atmen', 52)}
    </div>
  `));

  s.push(seite(3, `
    ${ueb('3.2', 'Hilft jetzt, hilft später?', meta(['uhr', '15 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Manches tut im Moment gut, macht später aber Ärger. Anderes ist im Moment schwer, hilft aber auf Dauer. Kreuzt zu zweit an.</p>
    <table class="kl"><thead><tr><th></th><th style="text-align:left">Wenn ich wütend oder traurig bin …</th><th>hilft jetzt?</th><th>hilft später?</th></tr></thead><tbody>
      ${KURZ_LANG.map(([e, t]) => `<tr><td class="e">${e}</td><td>${t}</td><td class="w">ja<i></i> nein<i></i></td><td class="w">ja<i></i> nein<i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Die besten Werkzeuge helfen jetzt <b>und</b> später: reden, Sport, Musik, aufschreiben, ausruhen, um Hilfe bitten. Anschreien oder Sachen kaputt machen fühlt sich kurz gut an, macht aber oft neuen Ärger.')}
    ${ueb('3.3', 'Das Werkzeug-Duell', meta(['uhr', '12 Min'], ['paar', 'Teams']))}
    ${aktion('karten', 'So geht das Spiel', ['Jedes Paar hat die sechs Werkzeug-Karten aus dem Parcours.', 'Eure Lehrerin oder euer Lehrer liest eine Situation vor. Ihr habt 10 Sekunden.', 'Auf „Jetzt!“ hält jedes Paar die Karte hoch, die es in dieser Situation nehmen würde.', 'Zwei Paare mit verschiedenen Karten erklären kurz, warum.'])}
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Mein Notfall-Koffer', meta(['uhr', '15 Min'], ['stift', 'zeichnen'], ['allein', 'allein']))}
    <p class="lead">Pack deinen Koffer für schwierige Momente. Zeichne oder schreib in jedes Fach ein Werkzeug, das dir hilft. Nimm Werkzeuge aus dem Parcours oder eigene.</p>
    <div class="koffer">${kofferSvg()}</div>
    ${ideen('Ideen:', [['🌬️', 'Kasten-Atmung'], ['🏃', 'Bewegung'], ['🎧', 'Lieblingslied'], ['🗣️', 'mit jemandem reden'], ['🐶', 'Haustier'], ['🚿', 'kalt duschen'], ['📓', 'aufschreiben'], ['🎨', 'zeichnen'], ['🛌', 'kurz hinlegen']])}
    ${regel('Wenn ein Gefühl lange bleibt oder dir Angst macht, gehört in jeden Koffer auch: mit einer Person reden, der du vertraust, zum Beispiel beim SePAS.')}
    ${check(['Ich kenne mindestens zwei Werkzeuge, die mir helfen.', 'Ich weiß, was jetzt und später hilft.', 'Mein Notfall-Koffer ist gepackt.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Andere Menschen haben auch Gefühle, und man sieht sie nicht immer. Wer merkt, wie es anderen geht, und gut zuhören kann, ist ein guter Freund und ein guter Teamplayer. In diesem Kapitel schlüpfst du in fremde Schuhe, übst richtiges Zuhören und findest heraus, was anderen wirklich guttut.', [
    ['4.1', 'Spiegel-Spiel und In anderen Schuhen', meta(['uhr', '28 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
    ['4.2', 'Richtig zuhören', meta(['uhr', '27 Min'], ['gruppe', 'zu dritt'])],
    ['4.3', 'Was tut gut?', meta(['uhr', '12 Min'], ['paar', 'zu zweit'])],
    ['4.4', 'Gute Wünsche und der geheime Engel', meta(['uhr', '18 Min'], ['klasse', 'Klasse'])],
  ], 'Wie merke ich, wie es anderen geht?', 'k4-kopf'));

  s.push(seite(4, `
    ${ueb('4.1', 'Das Spiegel-Spiel', meta(['uhr', '8 Min'], ['paar', 'zu zweit'], ['raum', 'Raum']))}
    ${aktion('paar', 'So geht es', ['Stellt euch gegenüber. Eine Person bewegt sich ganz langsam, die andere ist ihr Spiegel und macht alles gleichzeitig nach.', 'Zeigt auch Gefühle: ein trauriges Gesicht, ein stolzer Gang, ein wütender Blick.', 'Nach zwei Minuten tauscht ihr. Ganz zum Schluss: Wer führt? Keiner weiß es mehr.'])}
    ${ueb('4.1', 'In anderen Schuhen', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p>Auf dem Boden liegen drei Paar Schuhe aus Papier. Wer hineinsteigt, spricht als diese Person.</p>
    <div class="schuhe">
      <div style="background:#eceafc"><span class="e">👟</span><b>Schuhe 1: Die Person in der Situation</b><span>„Ich bin …, ich fühle mich …, weil …“</span></div>
      <div style="background:#dcf2ec"><span class="e">👞</span><b>Schuhe 2: Jemand, der dabei war</b><span>„Ich habe gesehen …, ich glaube, sie fühlt sich …“</span></div>
      <div style="background:#fdf0d8"><span class="e">🥾</span><b>Schuhe 3: Ein guter Freund</b><span>„Ich würde zu ihr sagen …“</span></div>
    </div>
    ${aktion('karten', 'So geht es', ['Eure Lehrerin oder euer Lehrer liest eine Situationskarte vor.', 'Drei Freiwillige steigen nacheinander in die Schuhe und sprechen.', 'Die Klasse hilft: Welches Gefühl könnte noch passen?'])}
    ${ideen('Gefühlswörter:', [['😞', 'enttäuscht'], ['😢', 'traurig'], ['😳', 'beschämt'], ['😠', 'wütend'], ['🌧️', 'einsam'], ['💚', 'eifersüchtig'], ['😟', 'unsicher'], ['🙈', 'übersehen']])}
    ${ankreuzen('Ich bin in die Schuhe gestiegen:', ['ja', 'noch nicht'])}
  `));

  s.push(seite(4, `
    ${ueb('4.2', 'Richtig zuhören', meta(['uhr', '27 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Zuhören heißt nicht nur still sein. Gutes Zuhören kann man sehen und lernen.</p>
    <div class="zwei" style="grid-template-columns:1fr 1fr;align-items:end">
      ${sprecher(peep('k4-erzaehlen', 44), 'Und dann hat er einfach nicht mehr geantwortet …', 22)}
      ${sprecher(peep('k4-zuhoeren', 44), 'Das klingt, als wärst du ziemlich enttäuscht.', 22)}
    </div>
    ${aktion('gruppe', 'Zu dritt, drei Runden', ['Eine Person erzählt zwei Minuten zu einem Thema von den Karten.', 'Eine Person hört zu und benutzt alles aus dem Beobachtungsbogen.', 'Eine Person beobachtet und kreuzt an, was sie sieht.', 'Danach sagt der Beobachter zwei Dinge, die gut waren. Dann wechseln die Rollen.'])}
    ${teil('!', 'Beobachtungsbogen: Was macht der Zuhörer?')}
    <table class="beob"><thead><tr><th></th><th>Runde 1</th><th>Runde 2</th><th>Runde 3</th></tr></thead><tbody>
      ${ZUHOEREN.map(([e, t]) => `<tr><td><span class="e">${e}</span>${t}</td><td class="c"><i></i></td><td class="c"><i></i></td><td class="c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Gute Zuhörer sagen mit eigenen Worten, was sie gehört haben, und nennen ein Gefühl: „Das klingt, als wärst du enttäuscht.“ Dann fühlt sich die andere Person verstanden, auch ohne Ratschlag.')}
  `));

  s.push(seite(4, `
    ${ueb('4.3', 'Was tut gut?', meta(['uhr', '12 Min'], ['paar', 'zu zweit']))}
    <div class="zwei" style="grid-template-columns:1fr 54mm;align-items:center">
      <p class="lead">Deine Freundin erzählt: <b>„Mein Hund ist schwer krank. Ich habe solche Angst um ihn.“</b> Was würde ihr guttun? Kreis ein: 👍 hilft, 🤔 weiß nicht, 👎 hilft nicht.</p>
      ${peep('k4-troesten', 52)}
    </div>
    <div class="reaktionen">${REAKTIONEN.map((t) => `<div><span>${t}</span><span class="wahl"><span>👍</span><span>🤔</span><span>👎</span></span></div>`).join('')}</div>
    ${wissen('Wer traurig ist, braucht meistens zuerst kein „Ist doch nicht so schlimm“ und keinen schnellen Ratschlag, sondern jemanden, der da ist und zuhört. Ablenkung kann später guttun, wenn die Person es möchte.')}
    <div class="teil"><b>!</b> Was hilft dir selbst am meisten, wenn du traurig bist? Kreuz an.</div>
    ${tickliste([['🫂', 'eine Umarmung'], ['👂', 'jemand hört zu'], ['🤐', 'erst mal Ruhe'], ['🎮', 'Ablenkung'], ['💡', 'ein guter Rat'], ['😂', 'jemand bringt mich zum Lachen']], 3)}
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Gute Wünsche', meta(['uhr', '6 Min'], ['allein', 'allein']))}
    ${aktion('herz', 'Eine stille Übung', 'Schließ die Augen oder schau auf den Tisch. Denk an einen Menschen, den du magst. Schick ihm in Gedanken drei Wünsche: „Ich wünsche dir, dass es dir gut geht. Dass du gesund bist. Dass du heute lachen kannst.“ Dann denkst du an jemanden aus der Klasse, den du noch nicht so gut kennst, und schickst ihm dieselben Wünsche. Zum Schluss dir selbst.')}
    ${ankreuzen('Nach der Übung fühle ich mich:', ['wärmer, freundlicher', 'gleich', 'komisch'])}
    ${ueb('4.4', 'Der geheime Engel', meta(['uhr', '12 Min'], ['klasse', 'Klasse']))}
    ${aktion('karten', 'So geht es', ['Jeder zieht einen Zettel mit einem Namen aus der Klasse. Niemand verrät, wen er hat.', 'Eine Woche lang bist du der geheime Engel dieser Person: Du machst ihr heimlich drei kleine Freuden.', 'Nächste Woche ratet ihr: Wer war mein Engel?'])}
    ${teil('!', 'Meine Engel-Ideen: Kreuz drei an.')}
    ${tickliste(ENGEL_IDEEN, 3)}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k4-engel', 44), 'Psst! Ich verrate nicht, wen ich habe.', 22)}</div>
    ${check(['Ich kann mich in andere hineinversetzen.', 'Ich weiß, wie gutes Zuhören geht.', 'Ich weiß, was anderen guttut, wenn sie traurig sind.'])}
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Karten
const KARTEN_EXTRA = `
.karte.text .s { font-size: 9.5pt; }
.karte.tabu-k { padding: 10mm 4mm 4mm; justify-content: flex-start; }
.karte.tabu-k .w { font-size: 19pt; margin-top: 2mm; }
.karte.tabu-k .verb { display: grid; gap: 1mm; font-size: 11.5pt; color: #b23157; font-weight: 700; margin-top: 2mm; }
.schuh { width: 210mm; height: 297mm; padding: 16mm; break-after: page; display: grid; grid-template-columns: 1fr 1fr; gap: 10mm; align-items: center; overflow: hidden; }
.schuh svg { width: 100%; height: auto; }
.schuh .lab { grid-column: 1 / -1; text-align: center; font: 700 26pt 'Bricolage'; }
`;
function schuhSvg(farbe) {
  return `<svg viewBox="0 0 80 190"><path d="M40 6 C62 6 72 30 70 62 C68 92 60 104 62 132 C64 160 58 184 40 184 C22 184 16 162 18 134 C20 106 12 92 10 62 C8 30 18 6 40 6 Z" fill="${farbe}" fill-opacity=".25" stroke="${farbe}" stroke-width="2"/></svg>`;
}

function karten() {
  const b = [];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  // Kapitel 1
  b.push(raster('Tabu-Karten', 'Übung 1.2 · ein Satz für die Klasse', TABU.map(([e, w, v]) => `<div class="karte tabu-k"><div class="band" style="background:${vi[1]};color:${vi[0]}"><span>Gefühle-Tabu</span><span>nicht sagen:</span></div><div class="e">${e}</div><div class="w">${w}</div><div class="verb">${v.map((x) => `<span>✗ ${esc(x)}</span>`).join('')}</div></div>`)));
  // Ohne Familienname auf der Karte, damit die Gruppe selbst sortiert
  const lk = LEITERN.flatMap(([, , , w]) => w).sort((a, z) => a.localeCompare(z, 'de')).map((x) => karte('Gefühls-Leiter', vi[0], vi[1], 'Übung 1.3', { w: x }));
  b.push(...boegen('Leiter-Karten', 'Übung 1.3 · 1 Satz pro Gruppe · gemischt austeilen', lk, leerkarte('Gefühls-Leiter', vi[0], vi[1], 'eigenes Gefühlswort')));
  // Kapitel 2
  b.push(raster('Statuen-Karten', 'Übung 2.3 · verdeckt ziehen', [...STATUEN.map(([e, w]) => karte('Gefühls-Statue', gr[0], gr[1], 'geheim', { e, w })), ...Array(4).fill(leerkarte('Gefühls-Statue', gr[0], gr[1], 'eigenes Gefühl'))]));
  // Kapitel 3
  b.push(raster('Werkzeug-Karten', 'Übung 3.1 und 3.3 · an die Stationen und 1 Satz pro Paar', [...STATIONEN.map((x) => karte('Werkzeug', or[0], or[1], 'Station ' + x.n, { e: x.e, w: x.t, s: x.r }, 'text')), ...STATIONEN.map((x) => karte('Werkzeug', or[0], or[1], 'Duell', { e: x.e, w: x.t }))]));
  // Kapitel 4
  b.push(raster('Situationskarten: In anderen Schuhen', 'Übung 4.1', [...SCHUHE.map((w) => karte('Andere Schuhe', ro[0], ro[1], 'Übung 4.1', { w }, 'text')), ...ERZAEHL.map((w) => karte('Erzähl-Thema', ro[0], ro[1], 'Übung 4.2', { w }, 'text'))]));
  [['#5a4fcf', 'Schuhe 1 · Die Person in der Situation'], ['#0e8a73', 'Schuhe 2 · Jemand, der dabei war'], ['#e08a0b', 'Schuhe 3 · Ein guter Freund']].forEach(([f, t]) => b.push(`<section class="schuh"><span class="lab" style="color:${f}">${t}</span>${schuhSvg(f)}${schuhSvg(f)}</section>`));
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const VIDEOS = [vid('gefuehle', 'Einstieg in Kapitel 1: Wozu haben wir Gefühle?'), vid('windscheid', 'Hintergrund: Warum es keine „schlechten“ Gefühle gibt'), vid('embodiment', 'passt zu Kapitel 2: Körper und Gefühle')];

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #02 · für Lehrpersonen</div><h1>Gefühle · vier Doppelstunden</h1>
    <p>Die Schüler lernen Gefühle zu erkennen und genau zu benennen, spüren sie im Körper, probieren Werkzeuge aus, um mit starken Gefühlen umzugehen, und üben, sich in andere hineinzuversetzen. Jede Übung ist eine Aktivität: Detektiv-Rätsel, Tabu, Statuen, Experimente mit Puls und Haltung, ein Werkzeug-Parcours, Rollen in fremden Schuhen. Im Heft wird fast nur eingekreist, angekreuzt oder gemalt.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Was fühle ich?</b><br>Gesichter-Detektive · Gefühle-Tabu · Gefühls-Leiter (Stärke von Gefühlen) · Gefühlsrad mit stiller Minute</div>
    <div ${kap(2)}><b>2 · Wo spüre ich es?</b><br>Körperlandkarte mit Forschungsvergleich · Herzschlag-Experiment · Gefühls-Statuen · Haltungs-Experiment · Reise durch den Körper</div>
    <div ${kap(3)}><b>3 · Was mache ich damit?</b><br>Werkzeug-Parcours mit sechs Stationen · Hilft jetzt, hilft später? · Werkzeug-Duell · Mein Notfall-Koffer</div>
    <div ${kap(4)}><b>4 · Wie geht es den anderen?</b><br>Spiegel-Spiel · In anderen Schuhen · Richtig zuhören zu dritt · Was tut gut? · Gute Wünsche · Der geheime Engel</div>
  </div>
  <div class="box warn"><b>Damit sich alle trauen:</b> Gefühle sind persönlich. Niemand muss eigene Gefühle vor der Klasse zeigen oder erzählen; „Pass“ ist immer erlaubt. Die Hefte werden nicht eingesammelt. Wenn ein Schüler starke Traurigkeit, Angst oder Hoffnungslosigkeit zeigt: nach der Stunde allein ansprechen und den SePAS einbeziehen.</div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Was fühle ich? <span>Doppelstunde · Heft S. 2–6</span></h2>
  <p><b>Ziel:</b> Die Schüler erkennen Grundgefühle an Gesicht und Haltung, erweitern ihren Gefühlswortschatz und unterscheiden schwache und starke Gefühle.</p>
  <h3>Material</h3><ul><li>Heft S. 2–6, Buntstifte</li><li>Tabu-Karten (Kartenbogen S. 1), eine Sanduhr oder Stoppuhr</li><li>Leiter-Karten (S. 2–3), 1 Satz pro Gruppe, gemischt</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 2, die große Frage vorlesen.`, 'Heft S. 2'],
    ['3–18', `<b>1.1 Gesichter-Detektive.</b> Vorhersage, 4 Minuten allein einkreisen, 4 Minuten zu zweit vergleichen, dann lösen Sie auf: 1 wütend, 2 traurig, 3 froh, 4 ängstlich, 5 überrascht, 6 angeekelt, 7 stolz, 8 verlegen. Fragen: „Woran hast du es erkannt?“`, 'Heft S. 3'],
    ['18–43', `<b>1.2 Gefühle-Tabu.</b> Zwei Teams, Sie leiten. Pro Erklärer eine Minute. Vier Runden. Die verbotenen Wörter stehen auf den Karten. ${sag('Erklär, wann man das fühlt, wie man aussieht oder was man dann tut.')}`, 'Tabu-Karten, Uhr, Heft S. 4'],
    ['43–63', `<b>1.3 Die Gefühls-Leiter.</b> Gruppen sortieren 16 Karten in vier Familien und legen Leitern; zwei Gruppen vergleichen; dann Zahlen ins Heft. Die zwei Situationen unten kurz besprechen.`, 'Leiter-Karten, Heft S. 5'],
    ['63–90', `<b>1.4 Gefühlsrad.</b> Eine stille Minute, dann malt jeder seine Gefühle im Rad an. Freiwillige erzählen einem Partner einen Satz dazu. ${sag('Es gibt keine falschen Gefühle. Jedes Gefühl hat einen Grund.')}`, 'Heft S. 6'],
    ['90–100', `<b>Kapitel-Check.</b> Gesichter einkreisen, Daumen-Runde.`, 'Heft S. 6'],
  ])}
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> Beim Tabu nur zwei Runden; das Gefühlsrad zu Hause fertig ausmalen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Gesichter-Detektive: Grundemotionen und ihre Erkennbarkeit im Gesichtsausdruck über Kulturen hinweg (Paul Ekman); die neuere Forschung betont, dass Kontext beim Erkennen mitspielt. · Gefühlswortschatz: Wer Gefühle fein unterscheiden kann („emotionale Granularität“, Lisa Feldman Barrett), kann sie besser regulieren; das Benennen eines Gefühls dämpft es oft schon (Affekt-Benennung, Matthew Lieberman). · Gefühlsrad: angelehnt an das „Feeling Wheel“ von Gloria Willcox. · Gefühls-Leiter: Intensität von Gefühlen, wie bei Gefühlsthermometern in sozial-emotionalen Programmen.</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Wo spüre ich es? <span>Doppelstunde · Heft S. 7–11</span></h2>
  <p><b>Ziel:</b> Die Schüler entdecken, wo sie Gefühle im Körper spüren, erleben im Experiment, wie Körper und Gefühl zusammenhängen, und lernen langes Ausatmen und eine kurze Körperreise kennen.</p>
  <h3>Material</h3><ul><li>Heft S. 7–11, Buntstifte in Rot, Lila, Gelb, Blau</li><li>Stoppuhr; Statuen-Karten (Kartenbogen S. 4)</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 7.`, 'Heft S. 7'],
    ['3–23', `<b>2.1 Körperlandkarte.</b> Vorhersage, 8 Minuten malen, 4 Minuten zu zweit vergleichen. Dann zeigen Sie die Forschungsbilder und erklären kurz.`, 'Buntstifte, Heft S. 8'],
    ['23–43', `<b>2.2 Herzschlag-Experiment.</b> Puls finden üben (Hals oder Handgelenk), Sie geben 15 Sekunden vor. Ruhe messen, 30 Hampelmänner, sofort messen, dann zwei Minuten ruhig atmen (4 ein, 6 aus) und noch einmal messen. ${sag('Langes Ausatmen ist eine Bremse für deinen Körper.')}`, 'Stoppuhr, Heft S. 9'],
    ['43–61', `<b>2.3 Gefühls-Statuen.</b> Vierergruppen ziehen verdeckt eine Karte und bauen eine Statue; die Klasse rät.`, 'Statuen-Karten, Heft S. 10'],
    ['61–73', `<b>Haltungs-Experiment.</b> Eine Minute zusammengesackt, eine Minute aufrecht; nach jeder Runde einkreisen. Kurze Umfrage per Hand: Wer hat einen Unterschied gemerkt?`, 'Heft S. 10'],
    ['73–90', `<b>2.4 Reise durch den Körper.</b> Sie lesen langsam vor (Text unten, ca. 6 Minuten). Danach ankreuzen.`, 'Text unten, Heft S. 11'],
    ['90–100', `<b>Kapitel-Check.</b>`, 'Heft S. 11'],
  ])}
  <div class="box"><b>Reise durch den Körper zum Vorlesen</b> <span class="leise">(langsam, nach jedem Satz ein paar Sekunden Pause)</span><br>Setz dich bequem hin, beide Füße auf dem Boden. Schließ die Augen oder schau auf den Tisch. · Spür deine Füße. Sind sie warm oder kalt? Drücken sie auf den Boden? · Wandere mit deiner Aufmerksamkeit in die Beine. Sind sie schwer oder leicht? · Jetzt in den Bauch. Wie bewegt er sich beim Atmen? · Spür deine Brust. Schlägt dein Herz schnell oder langsam? · Wandere in die Schultern. Sind sie hochgezogen? Lass sie einmal sinken. · Spür deine Arme und Hände. Sind die Hände locker oder fest? · Jetzt dein Gesicht: die Stirn, die Augen, der Kiefer. Lass den Kiefer locker. · Spür zum Schluss den ganzen Körper auf einmal. Atme noch einmal tief ein … und aus. · Öffne langsam die Augen.</div>
  <div class="box warn"><b>Darauf achten.</b> Beim Pulsmessen gibt es keine richtigen Werte; niemand vergleicht laut. Schüler mit Herzproblemen oder Asthma machen keine Hampelmänner, sondern gehen ruhig auf der Stelle. Bei der Körperreise dürfen alle die Augen offen lassen.</div>
  <div class="box" ${kap(2)}><b>Wenn die Zeit knapp ist.</b> Nur drei Gefühls-Statuen vorführen lassen; die Körperreise auf drei Minuten kürzen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Körperlandkarte: Lauri Nummenmaa u. a. (2014) ließen über 700 Menschen einzeichnen, wo sie Gefühle spüren; die Muster waren über Kulturen hinweg ähnlich. Die Bilder im Heft sind stark vereinfacht. · Herzschlag: körperliche Erregung bei Angst und Wut („Kampf oder Flucht“); langes Ausatmen aktiviert den beruhigenden Teil des Nervensystems. · Haltung: Studien zu „Power Posing“ ließen sich nur teilweise bestätigen; im Heft wird darum nur zum Ausprobieren eingeladen. · Statuen: Standbilder aus der Theaterpädagogik (Augusto Boal). · Körperreise: kurzer Body-Scan aus der Achtsamkeitspraxis (Jon Kabat-Zinn).</div>

  <h2 class="kap" ${kap(3)}>Kapitel 3 · Was mache ich damit? <span>Doppelstunde · Heft S. 12–15</span></h2>
  <p><b>Ziel:</b> Die Schüler probieren sechs Werkzeuge zur Gefühlsregulation aus, unterscheiden kurzfristig und langfristig hilfreiche Strategien und stellen ihren persönlichen Notfall-Koffer zusammen.</p>
  <h3>Material</h3><ul><li>Heft S. 12–15</li><li>Werkzeug-Karten (Kartenbogen S. 5) an sechs Stationen; Station 4: Papier und Stifte; Station 5: kalte Wasserflaschen</li><li>Ein Signal zum Wechseln</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 12.`, 'Heft S. 12'],
    ['3–38', `<b>3.1 Werkzeug-Parcours.</b> Sechs Gruppen, je 4 Minuten pro Station, Signal zum Wechseln. Nach jeder Station Gesicht einkreisen. Am Ende trägt jeder seine zwei besten Werkzeuge ein. ${sag('Nicht jedes Werkzeug passt zu jedem. Du suchst deine eigenen.')}`, 'Werkzeug-Karten, Stationsmaterial, Heft S. 13'],
    ['38–55', `<b>3.2 Hilft jetzt, hilft später?</b> Paare kreuzen an, dann gehen Sie die Liste kurz durch. Wo sind sich alle einig, wo nicht?`, 'Heft S. 14'],
    ['55–70', `<b>3.3 Werkzeug-Duell.</b> Sie lesen die Situationen unten vor; die Paare halten auf „Jetzt!“ eine Karte hoch und begründen.`, 'Werkzeug-Karten (Duell), Liste unten'],
    ['70–92', `<b>3.4 Mein Notfall-Koffer.</b> Allein und still; leise Musik ist gut.`, 'Heft S. 15'],
    ['92–100', `<b>Kapitel-Check.</b>`, 'Heft S. 15'],
  ])}
  <h3>Situationen für das Werkzeug-Duell</h3>
  <ol class="saetze">${DUELL.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
  <div class="box warn"><b>Darauf achten.</b> Selbstverletzendes Verhalten kann als „Werkzeug“ genannt werden. Nicht vor der Klasse vertiefen, aber ernst nehmen: nach der Stunde allein ansprechen und den SePAS einbeziehen.</div>
  <div class="box" ${kap(3)}><b>Wenn die Zeit knapp ist.</b> Beim Werkzeug-Parcours nur vier Stationen; das Werkzeug-Duell weglassen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Die Werkzeuge stammen aus bewährten Programmen zur Emotionsregulation: Atemübungen, Progressive Muskelentspannung (Edmund Jacobson), Bewegung, Kälte und Ablenkung finden sich als „Skills“ z. B. in der Dialektisch-Behavioralen Therapie für Jugendliche. · Hilft jetzt, hilft später: Unterscheidung kurzfristig und langfristig wirksamer Strategien (James Gross, Prozessmodell der Emotionsregulation). · Notfall-Koffer: Skills-Koffer als persönliche Sammlung.</div>

  <h2 class="kap" ${kap(4)}>Kapitel 4 · Wie geht es den anderen? <span>Doppelstunde · Heft S. 16–20</span></h2>
  <p><b>Ziel:</b> Die Schüler üben Perspektivwechsel und aktives Zuhören, unterscheiden hilfreiche und weniger hilfreiche Reaktionen auf Trauer und setzen Freundlichkeit in der Klasse um.</p>
  <h3>Material</h3><ul><li>Heft S. 16–20</li><li>Drei Paar Papierschuhe (Kartenbogen S. 7–9), Situations- und Erzählkarten (S. 6)</li><li>Zettel mit allen Namen der Klasse für den geheimen Engel</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 16.`, 'Heft S. 16'],
    ['3–11', `<b>4.1 Spiegel-Spiel.</b> Paare, zweimal zwei Minuten, dann ohne festen Führer.`, 'Heft S. 17'],
    ['11–31', `<b>In anderen Schuhen.</b> Schuhe auf den Boden legen. Sie lesen eine Situation vor, drei Freiwillige sprechen nacheinander in den Schuhen. Drei bis vier Situationen. ${sag('Du musst nicht wissen, wie es der Person wirklich geht. Du darfst vermuten.')}`, 'Papierschuhe, Situationskarten'],
    ['31–58', `<b>4.2 Richtig zuhören.</b> Sie zeigen zuerst ein schlechtes Zuhören (aufs Handy schauen, unterbrechen) und ein gutes. Dann Dreiergruppen, drei Runden mit Erzählkarten.`, 'Erzählkarten, Heft S. 18'],
    ['58–70', `<b>4.3 Was tut gut?</b> Paare kreisen ein, dann kurz besprechen.`, 'Heft S. 19'],
    ['70–76', `<b>4.4 Gute Wünsche.</b> Sie lesen die Übung langsam vor.`, 'Heft S. 20'],
    ['76–90', `<b>Der geheime Engel.</b> Namen ziehen lassen (wer sich selbst zieht, zieht neu), Engel-Ideen ankreuzen. In einer Woche: Auflösung.`, 'Namenszettel, Heft S. 20'],
    ['90–100', `<b>Kapitel-Check.</b>`, 'Heft S. 20'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Situationen, die einem Schüler der Klasse gerade passiert sind, lassen Sie weg. Beim geheimen Engel klare Regel: nur freundliche, kleine Dinge, nichts kaufen, nichts Peinliches.</div>
  <div class="box" ${kap(4)}><b>Wenn die Zeit knapp ist.</b> Das Spiegel-Spiel weglassen; den geheimen Engel in der folgenden Woche fortsetzen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Spiegel-Spiel: Theater- und Körperübung zur Einstimmung auf andere. · In anderen Schuhen: Perspektivübernahme mit Raum-Positionen, angelehnt an Methoden aus Psychodrama und Mediation. · Richtig zuhören: aktives Zuhören (Carl Rogers; Thomas Gordon). · Was tut gut: Trost und Unterstützung, die Gefühle anerkennt statt kleinredet (Validierung). · Gute Wünsche: Freundlichkeitsübung aus der Achtsamkeitspraxis, ohne religiösen Bezug. · Geheimer Engel: kleine Freundlichkeiten stärken das Klassenklima.</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${VIDEOS.map(videoBox).join('')}</div>
  `;
}

// ---------------------------------------------------------------- Ausgabe
await ausgeben(ZIEL, [
  ['Kompass-02-Gefuehle-Heft', 'Kompass #02 Gefühle · Heft', HEFT_CSS + GEF_CSS, heft()],
  ['Kompass-02-Gefuehle-Karten', 'Kompass #02 Gefühle · Karten', KARTEN_CSS + KARTEN_EXTRA, karten()],
  ['Kompass-02-Gefuehle-Lehrer', 'Kompass #02 Gefühle · Ablauf', LEHRER_CSS, lehrer(), lehrerFuss('Kompass #02 · Gefühle · für Lehrpersonen')],
]);
