// KOMPASS #11 „Selbstwert“ – Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde, gebaut nach dem Muster von #10 Mobbing (siehe README.md, Abschnitt „Vorgehen“).
//   1 Was mag ich an mir? · 2 Mut im Alltag · 3 Fehler machen dürfen · 4 Ich und die Bilder im Netz
//   node tools/kompass/selbstwert.mjs [<zielordner>]        (Standard: offline/kompass)
// Die Stunde in der Klasse ist das Erleben in der Gruppe (Wackeln, Pantomime, Mut-Leiter am Boden, Labyrinth, Papier-Feed).
// Die Online-Kapitel KP11-1 … KP11-4 (insel/src/lycee/kurs/kp11.js) vertiefen allein, mit anderen Beispielen.
// Gleiche Merkwörter wie online: fester Boden · Du bist mehr als ein schlechter Tag · wackelt oder bleibt · leise Stärken ·
// Freund-Frage (merken, Freund fragen, freundlich sagen) · Angst haben und es trotzdem tun · Vermeiden hilft kurz, Üben hilft lange ·
// Mut-Leiter · Mut hat einen guten Grund · Fehler sind Information · Fehler-Frage · zuhören, prüfen, nehmen oder lassen ·
// ein Foto ist ein Ausschnitt · was perfekt aussieht, ist oft gemacht · merken, aufräumen, Pause machen.
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, zeichnen, rahmen, HEFT_CSS, KARTEN_CSS, LEHRER_CSS, videoBox, lehrerFuss, zeitplan, sag, ausgeben, raster, karte } from './basis.mjs';
import { vid } from './videos.mjs';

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
const { seite, opener, deckel, zuruecksetzen } = rahmen({ nr: '11', thema: 'Selbstwert', KAP, peep, fussText: 'Du bist mehr als ein schlechter Tag. Hilfe: Klassenlehrer/in, SePAS, 116 111' });

// ---------------------------------------------------------------- Inhalte
// Wackelt oder bleibt? [Ding, 0 = wackelt, 1 = bleibt]
const WACKEL = [['meine Note im Diktat', 0], ['dass ich meiner Oma helfe', 1], ['wie viele Follower ich habe', 0], ['welche Marke meine Schuhe haben', 0], ['dass ich ehrlich bin', 1], ['ob ich heute ein Tor schieße', 0], ['dass ich Geduld mit kleinen Kindern habe', 1], ['ob ich heute einen Pickel habe', 0]];
const LEISE = [['👂', 'zuhören'], ['🤗', 'trösten'], ['⏳', 'geduldig sein'], ['🙂', 'ehrlich sein'], ['🍫', 'teilen'], ['🐾', 'gut zu Tieren sein'], ['🧹', 'Ordnung halten'], ['⏰', 'pünktlich sein'], ['🕊️', 'verzeihen'], ['🧩', 'nicht aufgeben'], ['🌱', 'mich um Pflanzen kümmern'], ['👀', 'merken, wenn es jemandem schlecht geht']];
// Freund-Frage: [Situation, strenger Satz, freundlicher Satz, freundlich zuerst?]
const FREUND = [['🚌', 'Du hast den Bus verpasst.', '„Ich bin so dumm.“', '„Passiert. Ich nehme den nächsten.“', false], ['🎂', 'Dein Kuchen ist verbrannt.', '„Ich kann gar nichts.“', '„Nächstes Mal stelle ich einen Wecker.“', true], ['🏐', 'Du hast im Sport den Ball fallen lassen.', '„Ich bin der Schlechteste.“', '„Daneben. Der nächste Fang klappt.“', false]];

const RUNDEN_SATZ = [['🍝', 'Mein Lieblingsessen ist …'], ['🐾', 'Wenn ich ein Tier wäre, dann …'], ['🌍', 'Ich würde gern einmal nach … reisen.']];
// Mut oder Leichtsinn? [Szene, 0 = Mut, 1 = Leichtsinn]
const MUT_LEICHT = [
  ['Elif sagt der Lehrerin: „Ich habe die Aufgabe nicht verstanden.“', 0],
  ['Noah springt für ein Video vom Garagendach.', 1],
  ['Tiago sagt Nein, als die Gruppe über Mia lästern will.', 0],
  ['Ben fährt auf der Straße freihändig Rad, weil alle zuschauen.', 1],
  ['Amira probiert zum ersten Mal die Kletterwand. Mit Seil und Trainerin.', 0],
  ['Luca isst für ein Video eine extrem scharfe Chili.', 1],
  ['Inès entschuldigt sich vor der Klasse bei Jonas.', 0],
  ['Mateo läuft bei Rot über die Straße, um zu zeigen, dass er sich traut.', 1],
];
// Mut-Leitern für die Gruppen: [Zeichen, Ziel, Stufen von leicht nach schwer]
const LEITERN = [
  ['📞', 'Allein beim Arzt anrufen', ['Die Nummer heraussuchen und den Satz üben', 'Zum Üben einen Freund anrufen', 'Anrufen, jemand sitzt daneben und hilft', 'Anrufen, jemand ist im Nebenraum', 'Ganz allein anrufen']],
  ['🏊', 'Vom Startblock springen', ['Am Beckenrand ins Wasser rutschen', 'Vom Rand springen, die Trainerin ist im Wasser', 'Allein vom Rand springen', 'Vom Startblock springen, die Trainerin steht daneben', 'Allein vom Startblock springen']],
  ['🐶', 'Einen großen Hund streicheln', ['Fotos von Hunden anschauen', 'Einen Hund von Weitem beobachten', 'Neben dem Besitzer stehen, der Hund ist an der Leine', 'Den Hund an der Hand schnuppern lassen', 'Den Hund streicheln']],
];
const LEITER_IDEEN = [['🙋', 'im Unterricht etwas fragen'], ['🙅', 'Nein sagen'], ['📞', 'telefonieren'], ['👋', 'jemand Neues ansprechen'], ['🚌', 'allein Bus fahren'], ['🎤', 'vor anderen singen']];
const PROBEN = [['🟢', 'Grün', ['Steh auf und sag laut deinen Namen.', 'Sag laut eine Zahl zwischen 1 und 100.']], ['🟡', 'Gelb', ['Sag der Klasse dein Lieblingsessen und warum.', 'Stell der Lehrperson eine Frage.']], ['🔴', 'Rot', ['Erzähl der Klasse 20 Sekunden von deinem Hobby.', 'Zeig der Klasse eine Grimasse und halte sie 5 Sekunden.']]];

// Labyrinth: geheime Wege für die Spielleitung, Felder als [Reihe, Spalte] von unten (Reihe 5) nach oben (Reihe 1)
const WEGE = [[[5, 2], [4, 2], [4, 3], [3, 3], [2, 3], [2, 2], [1, 2]], [[5, 4], [4, 4], [3, 4], [3, 3], [3, 2], [2, 2], [2, 1], [1, 1]]];
const AENDERN = [['🔺', 'Spitze schärfer'], ['✈️', 'Flügel gerader'], ['➡️', 'flacher werfen'], ['🪶', 'sanfter werfen'], ['📎', 'Büroklammer vorn']];
const GESTEN = [['👂', 'Zuhören', 'Hand ans Ohr. Ausreden lassen.'], ['🔍', 'Prüfen', 'Hand ans Kinn. Stimmt das?'], ['🎒', 'Nehmen oder lassen', 'Was hilft, packst du ein. Den Rest lässt du da.'], ['🛡️', 'Gemein? Schild hoch!', 'Hand hoch: „Das nehme ich nicht an.“']];
const KRITIK = [
  ['🔍', '„Dein Flieger fliegt nach links. Vielleicht ist ein Flügel schief.“'], ['🔍', '„Du hast zu leise gesprochen. Ich habe dich nicht verstanden.“'], ['🔍', '„Im zweiten Satz fehlt ein Punkt.“'], ['🔍', '„Dein Bild ist schön. Der Himmel könnte noch blau werden.“'],
  ['🔍', '„Beim Fußball hast du zu früh abgespielt.“'], ['🔍', '„Du hast meinen Namen falsch geschrieben.“'], ['🔍', '„Beim Vortrag hast du nur auf den Zettel geschaut.“'], ['🔍', '„Deine Schrift kann ich kaum lesen.“'],
  ['🛡️', '„Lass es lieber. Das wird eh nichts.“'], ['🛡️', '„So was Hässliches habe ich noch nie gesehen.“'], ['🛡️', '„Von dir will keiner eine Idee hören.“'], ['🛡️', '„Du bist echt peinlich.“'],
];

const STRAND = [['🌧️', '⛈️', '☀️', '🌈', '🌧️'], ['🚧', '🗑️', '🏖️', '🍹', '🦟'], ['😴', '🧺', '🌴', '🐚', '🚗'], ['🚽', '🅿️', '🌊', '🌊', '🗑️']];
const FENSTER = { r: [0, 2], c: [2, 3] }; // Reihen 1–3, Spalten 3–4
const POSTS = [
  ['💪', 'Ein Fitness-Star zeigt seinen Bauch: „Das schaffst du auch in zwei Wochen.“'], ['🐱', 'Ein Tierheim zeigt eine Katze, die ein Zuhause gefunden hat.'], ['💄', 'Ein Gesicht mit Filter: glatte Haut, riesige Augen.'],
  ['🛹', 'Ein Mädchen übt einen Skateboard-Trick und fällt lustig hin.'], ['🛍️', 'Jemand packt zehn teure Turnschuhe aus.'], ['🍰', 'Ein Rezept für einen einfachen Schoko-Kuchen.'],
  ['🛥️', 'Eine Familie auf einer Yacht: „Mein ganz normaler Dienstag.“'], ['🎸', 'Ein Junge spielt sein erstes Lied auf der Gitarre.'], ['🥗', '„Iss nur noch das, dann bist du endlich schlank!“'],
  ['🐕', 'Ein Hund spielt mit seinem Spiegelbild.'], ['📊', '„Wer ist schöner? Stimm ab!“ Zwei Fotos von Mädchen.'], ['🧑‍🏫', 'Eine Lehrerin erklärt einen Mathe-Trick in einer Minute.'],
];
const KOERPER = [['🙆', 'Streck dich ganz hoch zur Decke.'], ['🤸', 'Schüttel Arme und Beine aus.'], ['🦩', 'Steh 10 Sekunden auf einem Bein.'], ['🐇', 'Mach fünf kleine Hüpfer.'], ['🌬️', 'Steh still und spür deinen Atem.']];
const HILFE = [['🧑‍🏫', 'Klassenlehrerin oder Klassenlehrer', 'jeden Schultag'], ['🧡', 'SePAS in deiner Schule', 'Raum:'], ['👨‍👩‍👧', 'Jemand aus deiner Familie', 'oder eine andere Person, der du vertraust'], ['📞', 'Kinder- und Jugendtelefon 116 111', 'kostenlos und anonym'], ['💻', 'BEE SECURE Helpline 8002 1234', 'bei Problemen im Netz, kostenlos und anonym'], ['🚨', 'Notruf 112', 'bei Gefahr, sofort']];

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
  zuruecksetzen();
  const s = [];
  s.push(deckel('Meine guten Seiten, Mut im Alltag, aus Fehlern lernen und die Bilder im Netz', [['t:u-mia', 80], ['i:u-yusuf', 82], ['t:u-nele', 60], ['d:u-noah', 80], ['i:u-jana', 80], ['a:u-finn', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Selbstwert ist das Gefühl: Ich bin okay, so wie ich bin. Er ist wie ein fester Boden unter deinen Füßen. Mit einem festen Boden wirft dich ein schlechter Tag nicht gleich um. In diesem Kapitel testest du, wie gut du auf weichem und auf festem Boden stehst. Du findest heraus, was wackelt und was bleibt. Und ihr spielt leise Stärken als Pantomime.', [
    ['1.1', 'Das Wackel-Experiment', meta(['uhr', '15 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
    ['1.2', 'Wackelt oder bleibt?', meta(['uhr', '15 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['1.3', 'Leise Stärken als Pantomime', meta(['uhr', '45 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum'])],
    ['1.4', 'Wie ein Berg', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Was ist gut an mir, auch an schlechten Tagen?', 'd:k4-kopf'));

  s.push(seite(1, `
    ${ueb('1.1', 'Das Wackel-Experiment', meta(['uhr', '15 Min'], ['paar', 'zu zweit'], ['raum', 'Raum']))}
    <p class="lead">Wie lange kannst du auf einem Bein stehen? Einmal auf weichem Boden, einmal auf festem Boden. Probiert es aus.</p>
    ${vorhersage('Wo stehst du länger auf einem Bein?', ['auf der Jacke', 'auf dem Boden', 'gleich lang'])}
    ${aktion('paar', 'So geht das Experiment', ['Falte deine Jacke zweimal und leg sie auf den Boden. Stell dich mit einem Fuß darauf.', 'Heb den anderen Fuß. B misst die Zeit, bis der Fuß den Boden berührt. Höchstens 60 Sekunden.', 'Jetzt das Gleiche ohne Jacke, auf festem Boden.', 'Dann tauscht ihr.'])}
    ${regel('Stellt euch neben eine Wand oder einen Tisch. Dann kannst du dich festhalten, wenn du kippst.')}
    <div class="mass2" style="grid-template-columns:auto 1fr 1fr">
      <span></span><span class="k">ich</span><span class="k">mein Partner</span>
      <span><span class="e">🧥</span> <b>weicher Boden</b></span><span class="z"><i></i>Sek.</span><span class="z"><i></i>Sek.</span>
      <span><span class="e">⛰️</span> <b>fester Boden</b></span><span class="z"><i></i>Sek.</span><span class="z"><i></i>Sek.</span>
      <span><span class="e">🙈</span> <b>fester Boden, Augen zu</b></span><span class="z"><i></i>Sek.</span><span class="z"><i></i>Sek.</span>
    </div>
    <p class="klein">Die dritte Zeile ist für Schnelle: Auf festem Boden mit geschlossenen Augen.</p>
    ${ankreuzen('Auf festem Boden war es für mich:', ['leichter', 'gleich', 'schwerer'])}
    ${teil('!', 'Was gibt dir an einem schlechten Tag festen Boden? Kreuz an.')}
    ${tickliste([['👫', 'Freunde'], ['👨‍👩‍👧', 'meine Familie'], ['🎵', 'Musik'], ['⚽', 'Sport'], ['🐾', 'ein Tier'], ['💤', 'gut schlafen']], 3)}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 50mm">
      ${wissen('Auf festem Boden stehst du sicherer. Selbstwert ist wie ein fester Boden: das Gefühl „Ich bin okay, so wie ich bin“. Dann wirft dich ein schlechter Tag nicht gleich um. Du bist mehr als ein schlechter Tag.')}
      ${peep('k:k2-sport', 40)}
    </div>
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Wackelt oder bleibt?', meta(['uhr', '15 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Manches ändert sich jeden Tag. Anderes gehört fest zu dir. Eure Lehrperson liest etwas vor. Zeig mit dem Körper, ob es wackelt oder bleibt.</p>
    <div class="seiten2">
      <div style="background:#fbe3ea;color:#9b2448"><b>🦩 Wackelt</b><span>Es ändert sich ständig. Stell dich auf ein Bein und wackle.</span></div>
      <div style="background:#dcf2ec;color:#0b6b59"><b>⛰️ Bleibt</b><span>Es gehört fest zu dir. Stell dich fest auf beide Füße.</span></div>
    </div>
    ${aktion('klasse', 'So geht es', ['Alle stehen hinter ihren Stühlen.', 'Die Lehrperson liest etwas vor. Du zeigst: wackeln oder fest stehen.', 'Die Lehrperson fragt zwei Personen: Warum?', 'Kreuz danach in der Tabelle an.'])}
    ${kreuzTabelle('Das hier …', [['🦩', 'wackelt'], ['⛰️', 'bleibt']], WACKEL.map(([t]) => t))}
    <div class="merk">Was ich tue, ist nicht dasselbe wie wer ich bin.</div>
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 58mm">
      ${wissen('Noten, Follower und Aussehen ändern sich jeden Tag. Darauf kann man keinen festen Boden bauen. Wie du mit anderen umgehst und was dir wichtig ist, trägt besser. Es bleibt, auch wenn ein Tag schlecht läuft.')}
      ${sprecher(peep('t:k3-kopf', 40), 'Schlechte Note. Ich bin trotzdem ich.', 18)}
    </div>
  `));

  s.push(seite(1, `
    ${ueb('1.3', 'Leise Stärken als Pantomime', meta(['uhr', '45 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum']))}
    <p class="lead">Manche Stärken sieht man sofort: schnell laufen, gut singen. Viele Stärken sind leise: zuhören, trösten, geduldig sein. Ihr spielt leise Stärken ohne Worte. Die Klasse rät.</p>
    ${aktion('karten', 'So geht es', ['Ihr seid zu dritt. Zieht eine Stärken-Karte. Die anderen Gruppen sehen sie nicht.', 'Überlegt euch eine kurze Szene ohne Worte. Ihr habt drei Minuten.', 'Spielt die Szene vor, höchstens 30 Sekunden. Die Klasse rät die Stärke.', 'Wer richtig rät, hängt die Karte an die Tafel. Dann ist die nächste Gruppe dran.'])}
    ${teil('!', 'Diese leisen Stärken habe ich. Kreuz drei an.')}
    <div class="kraster" style="grid-template-columns:repeat(3,minmax(0,1fr))">${LEISE.map(([e, t]) => `<div><span class="e">${e}</span><span>${esc(t)}</span><i></i></div>`).join('')}</div>
    ${zeichnen('Mal dich, wie du eine von deinen leisen Stärken zeigst.', 'min-height:52mm')}
    ${wissen('Leise Stärken zählen genauso. Oft merken andere sie zuerst. Freundlichkeit, Ehrlichkeit und Geduld gehören zu den Stärken, die einen Menschen ausmachen.')}
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Wie ein Berg', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Ein Berg steht fest. Um ihn herum wechselt das Wetter: Regen, Wind, Sonne. Der Berg bleibt. In dieser Übung stehst du wie ein Berg.</p>
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Stell dich hin. Füße hüftbreit, Knie locker, Arme hängen.', 'Spür deine Füße auf dem Boden. Stell dir vor: Du bist ein Berg.', 'Atme ruhig ein und aus. Um dich herum ist Wetter. Das Wetter wechselt. Der Berg bleibt.', 'Denk an einen schlechten Tag. Er ist wie Regen. Er geht vorbei.', 'Sag dir in Gedanken: „Ich bin mehr als ein schlechter Tag.“'])}
      ${peep('i:k1-ende', 50)}
    </div>
    <div class="wetter"><span>🌧️</span><span>🌬️</span><span class="berg">⛰️</span><span>⛈️</span><span>☀️</span></div>
    ${ankreuzen('Nach der Übung fühle ich mich:', ['fester', 'gleich', 'wackeliger'])}
    ${teil('!', 'Die Freund-Frage: Was würdest du einem Freund sagen? Kreis den freundlichen Satz ein.')}
    <div class="paare">${FREUND.map(([e, t, streng, freund, fz]) => `<div><span class="e">${e}</span><span>${esc(t)}</span><span class="o">${esc(fz ? freund : streng)}</span><span class="o">${esc(fz ? streng : freund)}</span></div>`).join('')}</div>
    <div class="merk">Merken, Freund fragen, freundlich sagen.</div>
    <div style="flex:1"></div>
    ${check(['Ich weiß: Mein Wert hängt nicht an Noten, Likes oder Aussehen.', 'Ich kenne leise Stärken von mir.', 'Ich kann mit mir reden wie mit einem Freund.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Mut heißt nicht, keine Angst zu haben. Mut heißt: Angst haben und es trotzdem tun. In diesem Kapitel misst du, was mit deinem Herzklopfen passiert, wenn du etwas dreimal tust. Ihr unterscheidet Mut und Leichtsinn, legt Mut-Leitern auf den Boden und jeder wagt eine kleine Mut-Probe.', [
    ['2.1', 'Das Dreimal-Experiment', meta(['uhr', '20 Min'], ['gruppe', 'zu viert'])],
    ['2.2', 'Mut oder Leichtsinn?', meta(['uhr', '15 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['2.3', 'Die Mut-Leiter', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['2.4', 'Atmen, wählen, tun', meta(['uhr', '20 Min'], ['klasse', 'Klasse'])],
  ], 'Was ist Mut, und wo brauche ich ihn?', 'u:k4-kopf'));

  s.push(seite(2, `
    ${ueb('2.1', 'Das Dreimal-Experiment', meta(['uhr', '20 Min'], ['gruppe', 'zu viert']))}
    <p class="lead">Vor anderen laut etwas sagen: Da klopft bei vielen das Herz. Was passiert mit dem Herzklopfen, wenn du es dreimal machst?</p>
    ${vorhersage('Beim dritten Mal ist mein Herzklopfen …', ['größer', 'gleich', 'kleiner'])}
    ${aktion('gruppe', 'So geht das Experiment', ['Ihr sitzt zu viert an einem Tisch.', 'Vor jeder Runde trägst du ein: Wie stark klopft dein Herz? 0 heißt gar nicht, 10 heißt sehr stark.', 'Dann steht jede Person auf, sagt laut den Satz der Runde und setzt sich wieder.', 'Drei Runden, immer mit einem neuen Satz.'])}
    <table class="beob fett"><thead><tr><th style="text-align:left">Runde</th><th>Herzklopfen vorher<br>(0 bis 10)</th></tr></thead><tbody>
      ${RUNDEN_SATZ.map(([e, t], i) => `<tr><td><span class="nr">${i + 1}</span><span class="e" style="font-family:'Noto Color Emoji'">${e}</span> „${esc(t)}“</td><td class="z"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${ankreuzen('Mein Herzklopfen ist von Runde 1 bis Runde 3:', ['kleiner geworden', 'gleich geblieben', 'größer geworden'])}
    <div class="zwei" style="align-items:end">
      ${sprecher(peep('d:k2-publikum', 40), 'Mein Herz klopft so laut!', 18)}
      ${sprecher(peep('d:k4-mut', 40), 'Beim dritten Mal ging es leichter.', 18)}
    </div>
    ${wissen('Beim ersten Mal ist das Herzklopfen oft am stärksten. Mit jedem Mal wird es meist kleiner. Dein Körper lernt: Das ist nicht gefährlich. Wer ausweicht, lernt das nie. Darum: Vermeiden hilft kurz. Üben hilft lange.')}
  `));

  s.push(seite(2, `
    ${ueb('2.2', 'Mut oder Leichtsinn?', meta(['uhr', '15 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Nicht alles, was nach Mut aussieht, ist Mut. Die eine Seite des Raums ist Mut, die andere Leichtsinn. Wohin gehst du?</p>
    <div class="seiten2">
      <div style="background:#dcf2ec;color:#0b6b59"><b>🦁 Mut</b><span>Es hat einen guten Grund. Es tut dir oder anderen gut.</span></div>
      <div style="background:#fbe3ea;color:#9b2448"><b>🎲 Leichtsinn</b><span>Es soll nur beeindrucken. Es bringt dich oder andere in Gefahr.</span></div>
    </div>
    ${aktion('raum', 'So geht es', ['Alle stehen in der Mitte.', 'Die Lehrperson liest eine Szene vor. Geh auf die Seite, die passt.', 'Zwei Personen sagen, warum.', 'Kreuz danach in der Tabelle an.'])}
    ${kreuzTabelle('Szene', [['🦁', 'Mut'], ['🎲', 'Leichtsinn']], MUT_LEICHT.map(([t]) => t))}
    ${regel('Frag dich vorher: Wofür tue ich das? Mut hat einen guten Grund.')}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 56mm">
      ${wissen('Mut braucht Angst. Ohne Angst wäre es einfach nur leicht. Leichtsinn sieht oft cool aus, aber er hat kein gutes Ziel. Und ein Nein zu einer gefährlichen Mutprobe ist auch Mut.')}
      ${peep('g:k3-mutig', 52)}
    </div>
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Die Mut-Leiter', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Eine schwere Sache schafft man nicht mit einem großen Sprung. Aber mit kleinen Stufen. Unten ist es leicht, oben schwer. Erst wenn eine Stufe leicht geworden ist, gehst du eine höher.</p>
    ${teil('1', 'In der Gruppe: Legt eine Mut-Leiter auf den Boden.')}
    ${aktion('karten', 'So geht es', ['Jede Gruppe bekommt eine Ziel-Karte und fünf Stufen-Karten. Die Stufen sind gemischt.', 'Legt die Stufen als Leiter auf den Boden: unten die leichteste, oben die schwerste.', 'Eine Person geht die Leiter hoch und liest jede Stufe laut vor.', 'Die anderen Gruppen schauen: Passt die Reihenfolge?'])}
    <div class="drei">${LEITERN.map(([e, t]) => `<div><span class="e">${e}</span><b>${t}</b><span>Unsere Leiter stimmt: ${['ja', 'fast', 'nein'].map((x) => `<span style="display:inline-flex;gap:1mm;align-items:center;margin-right:2mm"><i style="width:4.4mm;height:4.4mm;border:0.45mm solid var(--k);border-radius:1.2mm;display:inline-block"></i>${x}</span>`).join('')}</span></div>`).join('')}</div>
    ${teil('2', 'Allein: Meine eigene Mut-Leiter. Wähl ein Ziel. Mal oder schreib ein Stichwort auf jede Stufe.')}
    <div class="leiter">${leiterSvg()}<div style="display:grid;gap:2mm"><div class="kreis3">${LEITER_IDEEN.map(([e, t]) => `<span><span class="e" style="font-family:'Noto Color Emoji'">${e}</span> ${esc(t)}</span>`).join('')}</div><p class="klein">Kreis dein Ziel ein, oder nimm ein eigenes. Deine Leiter ist nur für dich. Niemand muss sie sehen.</p>
      ${wissen('Klein anfangen, Stufe für Stufe. Bleib auf einer Stufe, bis sie sich leicht anfühlt. Dann nimm die nächste.')}</div></div>
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Atmen, wählen, tun', meta(['uhr', '20 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Jetzt wird es ernst, aber nur ein bisschen. Jede Person wagt eine kleine Mut-Probe vor der Klasse. Du wählst selbst, wie schwer sie ist.</p>
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Steh auf. Füße fest auf den Boden. Leg eine Hand auf dein Herz.', 'Spür das Klopfen. Es heißt: Das ist mir wichtig. Atme 4 ein und 6 aus, dreimal.', 'Wähl eine Mut-Probe: grün, gelb oder rot. Du entscheidest.', 'Mach deine Probe. Alle klatschen leise, egal wie es war.'])}
      ${peep('a:k1-ruhig', 46)}
    </div>
    ${atemtakt()}
    <div class="ampel3">${PROBEN.map(([e, t, l], i) => `<div style="border-color:${['#0e8a73', '#e08a0b', '#d4446c'][i]};color:${['#0b6b59', '#a35f00', '#b23157'][i]}"><b><span class="e" style="font-family:'Noto Color Emoji'">${e}</span> ${t}</b>${l.map((x) => `<span class="o"><i></i>${esc(x)}</span>`).join('')}</div>`).join('')}</div>
    ${regel('Jede Stufe zählt. Wer heute nur zuschauen kann, sagt: „Ich bin heute grün beim Zuschauen.“ Auch das ist okay.')}
    ${ankreuzen('Nach meiner Mut-Probe fühle ich mich:', ['stolz', 'gleich', 'unsicher'])}
    <div style="flex:1"></div>
    ${check(['Ich weiß: Mut heißt, Angst haben und es trotzdem tun.', 'Ich kann eine Mut-Leiter bauen.', 'Ich kann Mut und Leichtsinn unterscheiden.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Jeder Mensch macht Fehler, jeden Tag. Ein Fehler ist eine Information, kein Urteil über dich. In diesem Kapitel findet ihr einen geheimen Weg durch ein Labyrinth, und zwar nur mit Fehlern. Du baust einen Papierflieger und machst ihn mit der Fehler-Frage besser. Und ihr übt, mit Kritik umzugehen.', [
    ['3.1', 'Das Fehler-Labyrinth', meta(['uhr', '25 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['3.2', 'Die Papierflieger-Werkstatt', meta(['uhr', '25 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
    ['3.3', 'Kritik mit Gesten', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt'])],
    ['3.4', 'Ups! Die Fehler-Verbeugung', meta(['uhr', '10 Min'], ['klasse', 'Klasse'])],
  ], 'Wie gehe ich mit Fehlern und Kritik um?', 'd:k3-kopf'));

  s.push(seite(3, `
    ${ueb('3.1', 'Das Fehler-Labyrinth', meta(['uhr', '25 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Am Boden liegen 20 Felder. Nur ein Weg führt hindurch. Den kennt nur die Spielleitung. Ihr findet ihn nur mit Fehlern.</p>
    ${vorhersage('Wie viele Fehler macht die Klasse, bis jemand durch ist?', ['unter 10', '10 bis 20', 'über 20'])}
    <div class="lab-zeile">${labyrinthSvg()}
      ${aktion('raum', 'So geht das Experiment', ['Ihr steht in einer Reihe vor dem Labyrinth. Eine Person beginnt unten.', 'Sie geht ein Feld nach vorn oder zur Seite. Ist es falsch, ruft die Spielleitung: „Piep!“', 'Dann geht die Person zurück. Die nächste ist dran. Alle merken sich die Fehler.', 'Jeder Fehler wird gezählt. Bis jemand oben ankommt.'])}</div>
    ${regel('Während des Spiels redet niemand. Ihr dürft nur schauen und euch merken, wo es „Piep!“ gemacht hat.')}
    <div class="mass2" style="grid-template-columns:auto 1fr">
      <span><span class="e">❌</span> <b>Runde 1: Fehler bis zum Ziel</b></span><span class="z" style="justify-content:flex-start"><i></i></span>
      <span><span class="e">✅</span> <b>Runde 2: gleicher Weg, alle gehen einmal</b></span><span class="z" style="justify-content:flex-start"><i></i> Fehler</span>
    </div>
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 1fr">
      ${sprecher(peep('i:k3-nochnicht', 40), 'Piep! Da geht es nicht weiter.', 18)}
      ${sprecher(peep('i:k3-geschafft', 40), 'Danke für eure Fehler!', 18)}
    </div>
    ${wissen('Jeder Fehler hat allen etwas gezeigt: Hier geht es nicht weiter. Ohne die Fehler hättet ihr den Weg nicht gefunden. Ein Fehler ist eine Information, kein Urteil über dich.')}
  `));

  s.push(seite(3, `
    ${ueb('3.2', 'Die Papierflieger-Werkstatt', meta(['uhr', '25 Min'], ['paar', 'zu zweit'], ['raum', 'Raum']))}
    <p class="lead">Falte einen Papierflieger, so wie du willst. Wirf ihn dreimal. Nach jedem Wurf stellst du dir die Fehler-Frage und änderst eine Sache.</p>
    <div class="stufen" style="grid-template-columns:1fr 1fr"><div style="background:#e08a0b"><span class="e">🔍</span><b>Was ist schiefgegangen?</b><span class="bsp">Er ist nach unten gestürzt. Er ist nach links geflogen.</span></div><div style="background:#0e8a73"><span class="e">🔧</span><b>Was mache ich anders?</b><span class="bsp">Ich werfe flacher. Ich falte die Spitze schärfer.</span></div></div>
    ${vorhersage('Fliegt der Flieger beim dritten Wurf weiter als beim ersten?', ['ja', 'gleich', 'nein'])}
    ${aktion('raum', 'So geht es', ['Alle werfen von derselben Linie. Dein Partner zählt die Schritte bis zum Flieger.', 'Nach dem Wurf: Stell die Fehler-Frage. Kreuz an, was du änderst. Immer nur eine Sache.', 'Wirf noch einmal. Dann ein drittes Mal.', 'Dann tauscht ihr.'])}
    <table class="beob"><thead><tr><th style="text-align:left">Wurf</th><th>Weite</th>${AENDERN.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${['1. Wurf', '2. Wurf', '3. Wurf'].map((w, i) => `<tr><td><b>${w}</b></td><td class="z"><i></i></td>${AENDERN.map(() => (i < 2 ? '<td class="c"><i></i></td>' : '<td></td>')).join('')}</tr>`).join('')}
    </tbody></table>
    <p class="klein">Weite in Schritten. Nach Wurf 1 und Wurf 2 kreuzt du an, was du danach änderst.</p>
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 46mm">
      ${wissen('Profis machen es genauso: ausprobieren, Fehler anschauen, eine Sache ändern, wieder probieren. Ein Fehler zeigt dir, was du beim nächsten Mal anders machen kannst. Merk dir die Fehler-Frage: Was ist schiefgegangen? Was mache ich anders?')}
      ${peep('i:k3-raten', 48)}
    </div>
  `));

  s.push(seite(3, `
    ${ueb('3.3', 'Kritik mit Gesten', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Kritik zu hören ist nicht leicht. Vier Gesten helfen dir. Mit den Händen merkt sich der Kopf die Schritte besser.</p>
    <div class="gesten">${GESTEN.map(([e, t, b], i) => `<div style="background:${['#2f7fbf', '#e08a0b', '#0e8a73', '#d4446c'][i]}"><span class="e">${e}</span><b>${t}</b><span class="t">${esc(b)}</span></div>`).join('')}</div>
    ${aktion('karten', 'Das Rollenspiel zu dritt', ['A zeigt den Papierflieger oder eine Zeichnung. B zieht eine Kritik-Karte und liest sie vor.', 'A macht die Gesten: zuhören, prüfen, nehmen oder lassen. Dazu sagt A einen Satz.', 'Bei einem gemeinen Satz hebt A die Hand wie ein Schild: „Das nehme ich nicht an.“', 'C kreuzt an. Nach drei Karten tauscht ihr.'])}
    ${kreuzTabelle('Für C: Hat A das gemacht?', GESTEN.map(([e, t]) => [e, t]), ['Karte 1', 'Karte 2', 'Karte 3'], { nummer: false, fett: true })}
    <div class="seiten2">
      <div style="background:#dcf2ec;color:#0b6b59"><b>🔍 Kritik an einer Sache</b><span>„Dein Flieger fliegt nach links.“ Das kannst du prüfen und ändern.</span></div>
      <div style="background:#fbe3ea;color:#9b2448"><b>🛡️ Gemeiner Satz</b><span>„Du bist echt peinlich.“ Das sagt nichts über eine Sache. Das darfst du lassen.</span></div>
    </div>
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('t:k4-trainer', 40), 'Danke. Stimmt, das nehme ich mit.', 18)}
      ${sprecher(peep('g:k2-nein', 40), 'Das nehme ich nicht an.', 18)}
    </div>
    ${wissen('Gute Kritik hilft dir weiter. Gemeine Sätze darfst du lassen. Hörst du gemeine Sätze immer wieder, sprich mit einer Person, der du vertraust. Das ist nicht deine Schuld.')}
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Ups! Die Fehler-Verbeugung', meta(['uhr', '10 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Im Theater gibt es einen Trick für Fehler: Man verbeugt sich, als hätte man gewonnen. Probiert es aus. Danach wird es ganz ruhig.</p>
    <div class="zwei" style="grid-template-columns:1fr 44mm;align-items:center">
      ${aktion('klasse', 'Teil 1: Das Ball-Spiel', ['Alle stehen im Kreis. Ein weicher Ball oder ein Papierknäuel geht herum.', 'Wirf den Ball einer Person zu und sag dabei ihren Namen. Immer schneller.', 'Wer den Ball fallen lässt oder falsch wirft, reißt die Arme hoch und ruft: „Ups!“ Dann verbeugt sich die Person.', 'Alle klatschen. Dann geht es weiter.'])}
      ${peep('i:k3-jonglieren', 54)}
    </div>
    ${aktion('herz', 'Teil 2: Durchatmen', ['Bleib stehen. Atme dreimal langsam ein und lange aus.', 'Denk an einen kleinen Fehler von dieser Woche. Nichts Schlimmes.', 'Sag dir in Gedanken: „Ups. Passiert. Weiter geht’s.“'])}
    ${ankreuzen('Mit Verbeugung fühlt sich ein Fehler an:', ['leichter', 'gleich', 'schwerer'])}
    ${teil('!', 'Nach einem Fehler probiere ich … Kreuz eins oder zwei an.')}
    ${tickliste([['🔍', 'fragen: Was mache ich anders?'], ['🔧', 'immer nur eine Sache ändern'], ['👂', 'bei Kritik erst ausreden lassen'], ['🛡️', 'gemeine Sätze nicht annehmen'], ['🙋', 'jemanden um einen Tipp bitten'], ['🙇', '„Ups!“ sagen und weitermachen']], 3)}
    <div style="flex:1"></div>
    ${check(['Ich weiß: Ein Fehler ist eine Information, kein Urteil über mich.', 'Ich kenne die Fehler-Frage.', 'Ich kann Kritik prüfen und gemeine Sätze lassen.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Im Netz sehen viele glücklich, schön und erfolgreich aus. Das ist oft nur ein Ausschnitt, und viele Bilder sind bearbeitet. In diesem Kapitel testest du, was ein perfektes Bild mit deinem eigenen Bild macht. Ihr schaut durch einen Rahmen auf ein Foto und räumt einen Feed aus Papier auf. Zum Schluss spürst du, was dein Körper alles kann.', [
    ['4.1', 'Das Stern-Experiment', meta(['uhr', '20 Min'], ['allein', 'allein'], ['klasse', 'Klasse'])],
    ['4.2', 'Der Rahmen-Trick', meta(['uhr', '20 Min'], ['klasse', 'Klasse'])],
    ['4.3', 'Der Papier-Feed', meta(['uhr', '35 Min'], ['gruppe', 'zu viert'])],
    ['4.4', 'Mein Körper kann …', meta(['uhr', '10 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
  ], 'Wie geht es mir mit den Bildern im Netz?', 'n:k1-kopf'));

  s.push(seite(4, `
    ${ueb('4.1', 'Das Stern-Experiment', meta(['uhr', '20 Min'], ['allein', 'allein'], ['klasse', 'Klasse']))}
    <p class="lead">Du malst einen Stern und gibst ihm Punkte. Dann zeigt deine Lehrperson einen anderen Stern. Was passiert mit deinen Punkten?</p>
    <div class="zwei" style="grid-template-columns:70mm 1fr;align-items:stretch">
      ${zeichnen('Mal hier in 30 Sekunden einen Stern.', 'min-height:58mm')}
      ${aktion('stift', 'So geht das Experiment', ['Mal deinen Stern. Du hast 30 Sekunden.', 'Gib deinem Stern Punkte von 1 bis 10. Trag sie bei Runde 1 ein.', 'Die Lehrperson zeigt den Profi-Stern. Schau ihn dir an. Dann gib deinem Stern noch einmal Punkte.', 'Die Lehrperson verrät, wie der Profi-Stern gemacht wurde. Gib zum dritten Mal Punkte.'])}
    </div>
    ${vorhersage('Nach dem Profi-Stern sind meine Punkte …', ['höher', 'gleich', 'niedriger'])}
    <div class="mass2" style="grid-template-columns:repeat(3,1fr)">
      <span class="k">Runde 1: allein</span><span class="k">Runde 2: nach dem Profi-Stern</span><span class="k">Runde 3: nach dem Trick</span>
      <span class="z"><i></i>von 10</span><span class="z"><i></i>von 10</span><span class="z"><i></i>von 10</span>
    </div>
    <div class="merk">Dein Stern hat sich nicht verändert. Nur der Vergleich.</div>
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 46mm">
      ${wissen('Menschen vergleichen sich von allein mit anderen. Nach etwas Perfektem finden viele das Eigene schlechter. Im Netz sehen wir jeden Tag viele perfekte Bilder. Viele davon sind am Computer gemacht oder bearbeitet. Was perfekt aussieht, ist oft gemacht.')}
      ${peep('n:k1-scroll', 50)}
    </div>
  `));

  s.push(seite(4, `
    ${ueb('4.2', 'Der Rahmen-Trick', meta(['uhr', '20 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Eure Lehrperson zeigt ein Urlaubsfoto. Es liegt hinter einem Papier mit einem Fenster. Ihr seht nur, was im Fenster ist.</p>
    ${vorhersage('Wie sieht der Rest vom Bild aus?', ['genauso schön', 'teils, teils', 'ganz anders'])}
    ${aktion('auge', 'So geht es', ['Schaut das Foto durch das Fenster an. Wie war dieser Urlaub wohl?', 'Die Lehrperson nimmt das Papier weg. Jetzt seht ihr das ganze Bild.', 'Mach mit den Fingern einen Rahmen wie ein Handy. Such im Klassenraum den schönsten Ausschnitt.', 'Zeig deinem Partner den Ausschnitt. Dann zeig ihm, was außerhalb liegt.'])}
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

  s.push(seite(4, `
    ${ueb('4.3', 'Der Papier-Feed', meta(['uhr', '35 Min'], ['gruppe', 'zu viert']))}
    <p class="lead">Ein Feed ist die Liste mit Posts in einer App. Die App zeigt dir mehr von dem, was du lange anschaust. Ihr baut einen Feed aus Papier und räumt ihn auf.</p>
    ${aktion('karten', 'So geht es', ['Jede Gruppe bekommt 12 Post-Karten. Legt sie untereinander wie einen Feed.', 'Eine Person liest jede Karte vor. Alle zeigen still: Daumen hoch (tut mir gut), zur Seite (egal), runter (tut mir nicht gut).', 'Räumt auf: Karten, die euch nicht guttun, dreht ihr um. Das heißt stummschalten.', 'Für jede umgedrehte Karte malt ihr auf eine leere Karte einen Post, der euch guttut.'])}
    <div class="post6"><div class="kopf"><span></span><span style="text-align:left">Post</span><span>👍</span><span>🔕</span></div><div class="kopf"><span></span><span style="text-align:left">Post</span><span>👍</span><span>🔕</span></div>${POSTS.map(([e, t]) => `<div><span class="e" style="font-family:'Noto Color Emoji'">${e}</span><span>${esc(t)}</span><i></i><i></i></div>`).join('')}</div>
    <p class="klein">👍 tut mir gut · 🔕 schalte ich stumm</p>
    <div class="mass2" style="grid-template-columns:1fr auto auto">
      <span><b>So viele Posts haben wir umgedreht:</b></span><span class="z"><i></i></span><span></span>
      <span><b>Der neue Feed tut mir:</b></span><span class="z" style="gap:4mm">${['besser', 'gleich', 'schlechter'].map((x) => `<span style="display:inline-flex;gap:1.2mm;align-items:center"><i style="width:4.6mm;height:4.6mm;border-radius:1.2mm"></i>${x}</span>`).join('')}</span><span></span>
    </div>
    ${wissen('Du bestimmst mit, was du siehst. Folge Accounts, die dir guttun. Schalte stumm, was dir nicht guttut. Und frag dich nach dem Scrollen: Wie geht es mir jetzt? Merk dir: merken, aufräumen, Pause machen.')}
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Mein Körper kann …', meta(['uhr', '10 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Im Netz schauen wir oft von außen auf Körper. Hier spürst du deinen Körper von innen: Was kann er alles?</p>
    <div class="koerper5">${KOERPER.map(([e, t], i) => `<div><span class="n">${i + 1}</span><span class="e" style="font-family:'Noto Color Emoji'">${e}</span><span>${esc(t)}</span></div>`).join('')}</div>
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Alle stehen mit etwas Platz. Die Lehrperson sagt die fünf Bewegungen an.', 'Nach jeder Bewegung: kurz still stehen und spüren. Wo merkst du etwas?', 'Zum Schluss: Hand auf den Bauch. Drei ruhige Atemzüge.', 'Sag deinem Körper in Gedanken: „Danke. Das hast du heute für mich getan.“'])}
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

  s.push(seite(4, `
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

// ---------------------------------------------------------------- Karten
function karten() {
  const b = [];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  const plakat = (inhalt, oben) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5mm;text-align:center;padding:12mm 18mm;${oben ? 'border-bottom:0.4mm dashed #8f9a94' : ''}">${inhalt}</div>`;
  // S. 1: Leise Stärken
  b.push(raster('Stärken-Karten', 'Übung 1.3 · ein Satz für die Klasse · ausschneiden', LEISE.map(([e, w]) => karte('Leise Stärke', vi[0], vi[1], 'Pantomime', { e, w, s: 'Spielt es ohne Worte.' }))));
  // S. 2–3: Mut-Leitern (Stufen ohne Nummer, gemischt) und Mut-Proben
  const leiterKarten = LEITERN.map(([e, t, st], j) => [karte('Ziel ' + 'ABC'[j], gr[0], gr[1], 'Übung 2.3', { e, w: t, s: 'Legt die fünf Stufen von leicht nach schwer.' }), ...[2, 0, 4, 1, 3].map((k) => karte('Stufe ' + 'ABC'[j], gr[0], gr[1], 'Ziel ' + 'ABC'[j], { w: st[k] }, 'text'))]);
  b.push(raster('Mut-Leitern 1/2', 'Übung 2.3 · Stufen gemischt · eine Leiter pro Gruppe', [...leiterKarten[0], ...leiterKarten[1]]));
  b.push(raster('Mut-Leitern 2/2 und Mut-Proben', 'Übung 2.3 und 2.4', [...leiterKarten[2], ...PROBEN.flatMap(([e, t, l], i) => l.map((x) => karte('Mut-Probe', [gr, or, ro][i][0], [gr, or, ro][i][1], t, { e, w: x }, 'text')))]));
  // S. 4: Mut oder Leichtsinn
  b.push(`<section class="pm" style="padding:0;gap:0">${[['🦁', 'Mut', 'Es hat einen guten Grund.', '#0e8a73'], ['🎲', 'Leichtsinn', 'Es soll nur beeindrucken. Es ist gefährlich.', '#d4446c']].map(([e, t, s2, f], j) => plakat(`<span style="font:700 16pt Bricolage;color:${f}">Seite des Raums · Übung 2.2</span><span style="font-family:'Noto Color Emoji';font-size:70pt;line-height:1">${e}</span><h1 style="font-size:46pt;color:${f}">${t}</h1><p style="font-size:16pt;color:#5b6474">${s2}</p>`, j === 0)).join('')}</section>`);
  // S. 5: Labyrinth-Karten für die Spielleitung
  b.push(`<section class="pm"><h1>Geheime Wege für das Fehler-Labyrinth</h1><p class="hinweis">Übung 3.1 · nur für die Spielleitung · 20 Blätter oder Kreidefelder in 4 Spalten und 5 Reihen legen · Start ist unten · man geht ein Feld nach vorn oder zur Seite, nie schräg</p>
    <div style="flex:1;display:grid;grid-template-columns:1fr 1fr;gap:12mm;align-items:center;padding:0 8mm">${WEGE.map((w, i) => `<div style="display:grid;gap:3mm;justify-items:center"><b style="font:700 18pt Bricolage;color:${['#e08a0b', '#5a4fcf'][i]}">Weg ${i + 1}</b>${labyrinthSvg(w, ['#e08a0b', '#5a4fcf'][i], true).replace('<svg ', '<svg style="width:78mm" ')}</div>`).join('')}</div>
    <p class="hinweis">Runde 1: Bei jedem falschen Feld „Piep!“ rufen und einen Strich machen. Runde 2: gleicher Weg, alle gehen ihn einmal. Weg 2 ist für eine zweite Klasse oder ein zweites Spiel.</p></section>`);
  // S. 6: Kritik-Karten
  b.push(raster('Kritik-Karten', 'Übung 3.3 · ein Satz pro Dreiergruppe · alle Sätze sind erfunden', KRITIK.map(([e, w]) => karte(e === '🔍' ? 'Kritik' : 'gemein', e === '🔍' ? gr[0] : ro[0], e === '🔍' ? gr[1] : ro[1], 'Übung 3.3', { e, w }, 'text'))));
  // S. 7: Profi-Stern (unterer Teil wird umgeknickt, bis Runde 3)
  b.push(`<section class="pm"><h1 style="color:#e08a0b">Der Profi-Stern</h1><p class="hinweis">Übung 4.1 · groß zeigen oder auf A3 vergrößern · den unteren Streifen erst nach hinten knicken und in Runde 3 aufklappen</p>
    <div style="flex:1;display:grid;place-items:center;min-height:0"><div style="width:150mm">${profiSternSvg()}</div></div>
    <div style="border-top:0.5mm dashed #8f9a94;padding-top:6mm;text-align:center;display:grid;gap:2mm"><b style="font:700 20pt Bricolage;color:#a35f00">So wurde er gemacht:</b><span style="font-size:15pt">am Computer, mit einem Zeichen-Programm. Die Spitzen sind ausgerechnet. Farbverlauf, Glanz und Glitzer kommen vom Programm.</span><span style="font-size:13pt;color:#5b6474">Dein Stern ist von Hand gemalt, in 30 Sekunden. Das ist etwas ganz anderes.</span></div></section>`);
  // S. 8–9: Urlaubsfoto und Fenster-Papier
  b.push(`<section class="pm"><h1>Das Urlaubsfoto</h1><p class="hinweis">Übung 4.2 · auf A3 vergrößern · hinter das Fenster-Papier legen</p>
    <div style="flex:1;display:grid;place-items:center"><div style="display:grid;grid-template-columns:repeat(5,34mm);grid-auto-rows:34mm;border:1mm solid #1f2b4d;border-radius:3mm;overflow:hidden">${STRAND.flat().map((e) => `<span style="display:grid;place-items:center;font-family:'Noto Color Emoji';font-size:46pt;border:0.3mm solid #d3d9e3">${e}</span>`).join('')}</div></div></section>`);
  b.push(`<section class="pm"><h1>Das Fenster-Papier</h1><p class="hinweis">Übung 4.2 · auf A3 vergrößern wie das Foto · das helle Feld ausschneiden · dann auf das Foto legen</p>
    <div style="flex:1;display:grid;place-items:center"><div style="position:relative;width:170mm;height:136mm;background:#1f2b4d;border-radius:3mm"><div style="position:absolute;left:68mm;top:0;width:68mm;height:102mm;background:#fff;border:0.8mm dashed #e08a0b;display:grid;place-items:center;text-align:center;color:#a35f00;font:700 14pt Bricolage">✂️<br>ausschneiden</div></div></div></section>`);
  // S. 10: Post-Karten
  b.push(raster('Post-Karten für den Papier-Feed', 'Übung 4.3 · ein Satz pro Vierergruppe · alle Posts sind erfunden', POSTS.map(([e, w]) => karte('Post', vi[0], vi[1], 'Feed', { e, w }, 'text'))));
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const VIDEOS = [vid('selbstwert', 'zu Kapitel 1, für Sie: Selbstwert einfach erklärt; für die Klasse vorher prüfen'), vid('angst', 'zu Kapitel 2: wie Angst wirkt und warum Vermeiden sie größer macht'), vid('mindset', 'zu Kapitel 3: Fehler als Teil des Lernens (Trickfilm)'), vid('schoenheit', 'zu Kapitel 4: Schönheitsbilder von Influencern')];

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #11 · für Lehrpersonen</div><h1>Selbstwert · vier Doppelstunden</h1>
    <p>Die Schüler erleben, dass ihr Wert nicht an Noten, Likes oder Aussehen hängt, entdecken leise Stärken, üben Mut in kleinen Stufen, lernen aus Fehlern, gehen mit Kritik um und schauen kritisch auf Bilder im Netz. Die Stunde in der Klasse ist das Erleben in der Gruppe. Die Online-Kapitel KP11-1 bis KP11-4 vertiefen danach allein, mit anderen Beispielen und denselben Merkwörtern.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Was mag ich an mir?</b><br>Wackel-Experiment · Wackelt oder bleibt? · Leise Stärken als Pantomime · Wie ein Berg · Freund-Frage</div>
    <div ${kap(2)}><b>2 · Mut im Alltag</b><br>Dreimal-Experiment · Mut oder Leichtsinn? · Mut-Leiter am Boden und eigene Leiter · Atmen, wählen, tun (Mut-Probe nach Wahl)</div>
    <div ${kap(3)}><b>3 · Fehler machen dürfen</b><br>Fehler-Labyrinth · Papierflieger-Werkstatt mit der Fehler-Frage · Kritik mit Gesten · Ups! Die Fehler-Verbeugung</div>
    <div ${kap(4)}><b>4 · Ich und die Bilder im Netz</b><br>Stern-Experiment · Rahmen-Trick · Papier-Feed · Mein Körper kann … · Seite „auf einen Blick“</div>
  </div>
  <div class="box warn"><b>Bevor Sie beginnen.</b> Ein niedriger Selbstwert ist von außen oft nicht zu sehen. Manche Schüler wirken laut und sicher und zweifeln innerlich stark.
    <ul><li><b>Niemand wird bewertet.</b> Keine Übung vergleicht Schüler miteinander. Zahlen (Sekunden, Punkte, Herzklopfen) gehören jeder Person selbst; niemand muss sie zeigen.</li>
    <li><b>Wahl statt Zwang.</b> Bei Mut-Proben und Vorspielen gilt „Challenge by Choice“: Jede Person wählt ihre Stufe, auch Zuschauen ist eine Stufe.</li>
    <li><b>Kein Spott.</b> Lachen über Fehler ist nur in der Fehler-Verbeugung erlaubt, und dort lachen alle mit, nicht über jemanden.</li>
    <li><b>Körper und Aussehen</b> (Kapitel 1 und 4): Kommentieren Sie nie den Körper eines Schülers, auch nicht positiv. Sprechen Sie über Bilder, nicht über Personen in der Klasse.</li>
    <li><b>Auf Warnzeichen achten.</b> Starke Abwertung („Ich bin nichts wert“), Rückzug, auffälliges Essverhalten oder Hinweise auf Selbstverletzung: nach der Stunde allein ansprechen und den SePAS einbeziehen.</li></ul></div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Was mag ich an mir? <span>Doppelstunde · Heft S. 2–6</span></h2>
  <p><b>Ziel:</b> Die Schüler verstehen Selbstwert als „festen Boden“, unterscheiden, was sich ständig ändert (Noten, Follower, Aussehen) und was bleibt (Haltungen, Werte), entdecken leise Stärken und üben die Freund-Frage.</p>
  <h3>Material</h3><ul><li>Heft S. 2–6, Buntstifte</li><li>Jacken oder Pullover als weicher Boden; eine Uhr mit Sekundenzeiger pro Paar (Handy-Stoppuhr reicht)</li><li>Stärken-Karten (Kartenbogen S. 1), Klebeband für die Tafel</li></ul>
  ${zeitplan([
    ['0–5', `<b>Einstieg.</b> Kapitelseite S. 2, die große Frage vorlesen. ${sag('Heute geht es um das, was in dir fest steht, auch wenn ein Tag schlecht läuft.')}`, 'Heft S. 2'],
    ['5–20', `<b>1.1 Wackel-Experiment.</b> Vorhersage, dann Paare neben Wand oder Tisch: auf der gefalteten Jacke, dann auf festem Boden, höchstens 60 Sekunden. Eintragen, kurz vergleichen. ${sag('Auf festem Boden steht man sicherer. Selbstwert ist so ein fester Boden.')}`, 'Jacken, Uhr, Heft S. 3'],
    ['20–35', `<b>1.2 Wackelt oder bleibt?</b> Alle stehen. Sie lesen die acht Dinge vor; wackeln auf einem Bein oder fest stehen. Lösung: wackelt 1, 3, 4, 6, 8; bleibt 2, 5, 7. Diskussion ist erwünscht: Auch eine Haltung kann sich ändern, aber langsamer und durch dich selbst. ${sag('Was ich tue, ist nicht dasselbe wie wer ich bin.')}`, 'Heft S. 4'],
    ['35–80', `<b>1.3 Leise Stärken als Pantomime.</b> Dreiergruppen, jede zieht eine Karte, drei Minuten Vorbereitung, 30 Sekunden Spiel, die Klasse rät. Die Karten wandern an die Tafel. Danach allein drei Stärken ankreuzen und sich selbst malen. ${sag('Leise Stärken sieht man nicht sofort. Aber sie zählen genauso.')}`, 'Stärken-Karten, Heft S. 5'],
    ['80–92', `<b>1.4 Wie ein Berg.</b> Sie leiten langsam an, mit Pausen. Danach die Freund-Frage: in jeder Zeile den freundlichen Satz einkreisen. Lösung: jeweils der Satz, der den Fehler beschreibt und weitermacht („Passiert …“, „Nächstes Mal …“, „Daneben …“).`, 'Heft S. 6'],
    ['92–100', `<b>Kapitel-Check.</b>`, 'Heft S. 6'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Beim Wackel-Experiment geht es nicht um Sportlichkeit; wer nicht auf einem Bein stehen kann (Verletzung, Rollstuhl), misst und zählt. Bei „Wackelt oder bleibt?“ kann jemand sagen: „Meine Noten sind mir aber wichtig.“ Das ist richtig: Wichtig sein und den eigenen Wert bestimmen sind zwei verschiedene Dinge. Bei der Pantomime niemanden aus der Klasse darstellen.</div>
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> Bei „Wackelt oder bleibt?“ fünf Dinge. Bei der Pantomime sechs Karten; das Bild zu Hause malen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Wenn Selbstwert an Bedingungen hängt (Leistung, Aussehen, Anerkennung), schwankt er stärker mit Erfolgen und Misserfolgen (Crocker und Wolfe 2001, „Contingencies of self-worth“). · Leise Stärken: angelehnt an die Charakterstärken der VIA-Klassifikation (Peterson und Seligman 2004); im Heft #01 Ich gibt es dazu den Stärken-Markt. · Freund-Frage: Selbstmitgefühl nach Kristin Neff (2003): mit sich so sprechen wie mit einem guten Freund. · „Wie ein Berg“: vereinfachte Berg-Meditation nach Jon Kabat-Zinn (1994). · Online (KP11-1) misst jeder seine Laune vor und nach drei guten Dingen; dazu: Schlechtes wirkt oft stärker als Gutes (Baumeister und andere 2001). · Das Wackel-Experiment ist ein Bild, keine Studie.</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Mut im Alltag <span>Doppelstunde · Heft S. 7–11</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, dass Aufregung bei Wiederholung abnimmt, unterscheiden Mut von Leichtsinn, bauen eine Mut-Leiter (vom Leichten zum Schweren) und wagen eine selbst gewählte Mut-Probe.</p>
  <h3>Material</h3><ul><li>Heft S. 7–11</li><li>Mut-Leitern (Kartenbogen S. 2–3), ein Ziel mit fünf Stufen pro Gruppe; bei mehr als drei Gruppen doppelt drucken</li><li>Mut-Proben (S. 3) zum Vorlesen oder Auslegen; Seiten-Plakate Mut und Leichtsinn (S. 4)</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 7.`, 'Heft S. 7'],
    ['3–23', `<b>2.1 Dreimal-Experiment.</b> Vorhersage. Vierergruppen am Tisch. Vor jeder Runde Herzklopfen 0–10 eintragen, dann steht jeder auf und sagt den Satz der Runde. Drei Runden. Danach Handzeichen: Bei wem ist die Zahl kleiner geworden? ${sag('Vermeiden hilft kurz. Üben hilft lange.')}`, 'Heft S. 8'],
    ['23–38', `<b>2.2 Mut oder Leichtsinn?</b> Plakate an zwei Seiten. Sie lesen die acht Szenen; alle gehen auf eine Seite. Lösung: Mut 1, 3, 5, 7; Leichtsinn 2, 4, 6, 8. ${sag('Mut hat einen guten Grund. Frag dich: Wofür tue ich das?')}`, 'Plakate, Heft S. 9'],
    ['38–78', `<b>2.3 Mut-Leiter.</b> Gruppen legen ihre fünf gemischten Stufen am Boden in eine Reihenfolge und gehen sie hoch. Lösung: Die Reihenfolge im Kartenbogen ist gemischt; richtig ist bei A: Nummer üben, Freund anrufen, mit Hilfe, Hilfe im Nebenraum, allein. Bei B: rutschen, springen mit Trainerin im Wasser, allein vom Rand, Startblock mit Trainerin, allein vom Startblock. Bei C: Fotos, von Weitem, neben dem Besitzer, schnuppern lassen, streicheln. Kleine Abweichungen sind in Ordnung, wenn sie begründet sind. Danach allein die eigene Leiter.`, 'Mut-Leitern, Heft S. 10'],
    ['78–96', `<b>2.4 Atmen, wählen, tun.</b> Sie leiten das Atmen an. Dann wählt jede Person still eine Farbe und macht ihre Probe, der Reihe nach. Alle klatschen leise. Sie machen selbst eine Probe vor. ${sag('Angst haben und es trotzdem tun: Das ist Mut.')}`, 'Mut-Proben, Heft S. 11'],
    ['96–100', `<b>Kapitel-Check.</b>`, 'Heft S. 11'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Für Schüler mit starker sozialer Angst kann schon Aufstehen viel sein. Bieten Sie leise Wege an: den Satz im Sitzen sagen, nur der Gruppe sagen, „grün beim Zuschauen“. Niemand wird gedrängt; Lob gilt dem Versuch, nicht dem Ergebnis. Die eigene Mut-Leiter ist privat. Bei sehr großen Ängsten (z. B. Schule meiden, Panik) ist das ein Fall für den SePAS, nicht für die Klasse.</div>
  <div class="box" ${kap(2)}><b>Wenn die Zeit knapp ist.</b> Beim Dreimal-Experiment zwei Runden. Bei den Mut-Leitern nur eine Leiter für die ganze Klasse, gemeinsam gelegt.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Dass Angst bei wiederholter Begegnung abnimmt (Gewöhnung) und Vermeiden sie aufrechterhält, ist das Grundprinzip der Expositionsbehandlung bei Ängsten. · Mut-Leiter: gestufte Annäherung mit einer Angst-Hierarchie, bekannt aus der systematischen Desensibilisierung (Joseph Wolpe 1958). · „Challenge by Choice“: Grundsatz der Erlebnispädagogik (Project Adventure): Jede Person wählt ihr Maß an Herausforderung. · Mut und Leichtsinn: Mutproben und Risiko vertieft Heft #14 Risiko.</div>

  <h2 class="kap" ${kap(3)}>Kapitel 3 · Fehler machen dürfen <span>Doppelstunde · Heft S. 12–16</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben Fehler als Information (Labyrinth), wenden die Fehler-Frage an (Papierflieger), unterscheiden Kritik an einer Sache von gemeinen Sätzen und reagieren mit vier Schritten: zuhören, prüfen, nehmen oder lassen.</p>
  <h3>Material</h3><ul><li>Heft S. 12–16</li><li>20 Blatt Papier (oder Kreide, Klebeband) für das Labyrinth; Weg-Karte (Kartenbogen S. 5)</li><li>Pro Person ein Blatt A4 für den Papierflieger; einige Büroklammern; eine Abwurflinie</li><li>Kritik-Karten (S. 6), ein Satz pro Dreiergruppe; ein weicher Ball oder Papierknäuel</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 12.`, 'Heft S. 12'],
    ['3–28', `<b>3.1 Fehler-Labyrinth.</b> Felder vorher auslegen (4 Spalten, 5 Reihen). Vorhersage. Die Klasse steht in einer Reihe; eine Person nach der anderen versucht es. Bei jedem falschen Feld rufen Sie „Piep!“ und machen einen Strich. Niemand redet. Nach dem Ziel: Runde 2, alle gehen den Weg einmal. ${sag('Jeder Fehler hat uns allen etwas gezeigt.')}`, 'Felder, Weg-Karte, Heft S. 13'],
    ['28–53', `<b>3.2 Papierflieger-Werkstatt.</b> Fünf Minuten falten, dann drei Würfe von der Linie; Partner zählt Schritte. Nach Wurf 1 und 2 die Fehler-Frage und eine Änderung ankreuzen. Kurz: Bei wem ist Wurf 3 weiter? ${sag('Was ist schiefgegangen? Was mache ich anders? Und immer nur eine Sache ändern.')}`, 'Papier, Büroklammern, Heft S. 14'],
    ['53–88', `<b>3.3 Kritik mit Gesten.</b> Die vier Gesten mit der ganzen Klasse üben. Sie spielen eine Kritik-Karte und eine gemeine Karte vor. Dann Dreiergruppen mit den Fliegern aus 3.2, drei Karten pro Person, Rollen tauschen. ${sag('Kritik spricht über eine Sache. Gemeine Sätze sprechen über dich. Die darfst du lassen.')}`, 'Kritik-Karten, Flieger, Heft S. 15'],
    ['88–96', `<b>3.4 Fehler-Verbeugung.</b> Ball-Spiel im Kreis, dann die kurze Atemübung.`, 'Ball, Heft S. 16'],
    ['96–100', `<b>Kapitel-Check.</b>`, 'Heft S. 16'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Im Labyrinth darf niemand für einen Fehler ausgelacht werden; danken Sie ausdrücklich für Fehler. Bei den Kritik-Karten lesen die Schüler nur die Sätze auf den Karten vor, keine eigenen gemeinen Sätze. Sätze wie „Du bist echt peinlich“ können treffen; sprechen Sie vorher an, dass es gespielte Sätze sind, und achten Sie auf Reaktionen. Papierflieger nur auf die Linie werfen, nicht auf Personen.</div>
  <div class="box" ${kap(3)}><b>Wenn die Zeit knapp ist.</b> Das Labyrinth nur Runde 1. Beim Papierflieger zwei Würfe. Beim Rollenspiel zwei Karten pro Person.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Fehler fördern das Lernen, wenn danach eine Rückmeldung mit der richtigen Lösung folgt (Überblick: Metcalfe 2017, „Learning from errors“). Online (KP11-3) erleben die Schüler das mit der „geheimen Regel“. · Rückmeldungen zur Aufgabe und zum Vorgehen helfen beim Lernen mehr als Aussagen über die Person (Hattie und Timperley 2007). Darauf baut die Unterscheidung „Kritik an einer Sache“ und „gemeiner Satz“ auf. · Fehler-Labyrinth: verbreitetes Gruppenspiel aus der Erlebnispädagogik, keine Studie. · Fehler-Verbeugung: eine Übung aus dem Improvisationstheater. · Growth Mindset und „noch nicht“: siehe Heft #01 Ich.</div>

  <h2 class="kap" ${kap(4)}>Kapitel 4 · Ich und die Bilder im Netz <span>Doppelstunde · Heft S. 17–22</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben die Wirkung von Vergleichen, erkennen, dass Fotos Ausschnitte sind und oft bearbeitet werden, räumen einen Feed bewusst auf und nehmen ihren Körper von innen wahr.</p>
  <h3>Material</h3><ul><li>Heft S. 17–22</li><li>Profi-Stern (Kartenbogen S. 7, am besten auf A3), unterer Streifen nach hinten geknickt</li><li>Urlaubsfoto und Fenster-Papier (S. 8–9, beide auf A3, Fenster ausschneiden)</li><li>Post-Karten (S. 10), ein Satz pro Vierergruppe; leere Kärtchen oder Zettel zum Malen</li><li>Name und Raum des SePAS für die Seite „auf einen Blick“</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 17.`, 'Heft S. 17'],
    ['3–23', `<b>4.1 Stern-Experiment.</b> 30 Sekunden Stern malen, Punkte eintragen. Profi-Stern zeigen, wieder Punkte. Vorhersage vorher ankreuzen lassen. Dann den Streifen aufklappen und vorlesen, dritte Punkte. Handzeichen: Bei wem sind die Punkte in Runde 2 gesunken? ${sag('Dein Stern hat sich nicht verändert. Nur der Vergleich.')}`, 'Profi-Stern, Heft S. 18'],
    ['23–43', `<b>4.2 Rahmen-Trick.</b> Foto hinter dem Fenster-Papier zeigen, Vorhersage, dann das Papier wegnehmen. Danach Finger-Rahmen im Raum: schönster Ausschnitt, dann zeigen, was außerhalb liegt. Lösung: Das Fenster zeigt 6 von 20 Feldern; außerhalb sind Regen, Müll, Mücken, Stau und Langeweile. ${sag('Ein Foto ist ein Ausschnitt, nicht das ganze Leben.')}`, 'Foto, Fenster-Papier, Heft S. 19'],
    ['43–78', `<b>4.3 Papier-Feed.</b> Vierergruppen legen die Post-Karten als Feed, „scrollen“ mit stillem Daumen, drehen um, was nicht guttut, und malen neue Posts. Zwei Gruppen stellen ihren neuen Feed vor. Gespräch: Warum zeigt die App mehr von dem, was man lange anschaut? ${sag('Merken, aufräumen, Pause machen.')}`, 'Post-Karten, leere Karten, Heft S. 20'],
    ['78–88', `<b>4.4 Mein Körper kann …</b> Sie sagen die fünf Bewegungen an, mit kurzen Pausen zum Spüren. Dann den Netz-Plan ankreuzen.`, 'Heft S. 21'],
    ['88–100', `<b>Kapitel-Check und „auf einen Blick“.</b> Seite S. 22 gemeinsam lesen, Raum des SePAS eintragen.`, 'Heft S. 21–22'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Beim Stern-Experiment sinken die Punkte bei vielen; lösen Sie das sofort auf, damit niemand mit einem schlechten Gefühl bleibt. Die Post-Karten enthalten Diät- und Körperbotschaften; sprechen Sie darüber sachlich und ohne Körper in der Klasse zu bewerten. Kein Schüler zeigt eigene Fotos oder Accounts. Hinweise auf Essstörungen oder starke Unzufriedenheit mit dem Körper: allein ansprechen, SePAS einbeziehen. Rechtliche Regeln zu bearbeiteten Werbefotos sind von Land zu Land verschieden; nennen Sie im Zweifel keine.</div>
  <div class="box" ${kap(4)}><b>Wenn die Zeit knapp ist.</b> Beim Rahmen-Trick den Finger-Rahmen weglassen. Beim Papier-Feed nur aufräumen, ohne neue Posts zu malen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Theorie des sozialen Vergleichs: Menschen bewerten sich, indem sie sich mit anderen vergleichen (Festinger 1954). Vergleiche mit Menschen, die besser oder schöner wirken, gehen in Studien zu sozialen Medien oft mit mehr Unzufriedenheit mit dem eigenen Körper einher (Überblick: Fardouly und Vartanian 2016). · Empfehlungssysteme zeigen mehr von Inhalten, bei denen man lange verweilt; online (KP11-4) gibt es dazu Mythos oder Fakt und einen Feed-Check. · „Mein Körper kann …“: Körperwahrnehmung von innen statt Bewertung von außen, angelehnt an Ansätze zur Körperwertschätzung. · Vertiefung zu Netz und Bildern: Heft #07 Netz (Echt oder fake?).</div>
  <h3>Videos (freiwillig, vorher selbst ansehen)</h3>
  <div class="vids">${VIDEOS.map(videoBox).join('')}</div>
  `;
}

// ---------------------------------------------------------------- Ausgabe
await ausgeben(ZIEL, [
  ['Kompass-11-Selbstwert-Heft', 'Kompass #11 Selbstwert · Heft', HEFT_CSS + SW_CSS, heft()],
  ['Kompass-11-Selbstwert-Karten', 'Kompass #11 Selbstwert · Karten', KARTEN_CSS + SW_CSS, karten()],
  ['Kompass-11-Selbstwert-Lehrer', 'Kompass #11 Selbstwert · Ablauf', LEHRER_CSS, lehrer(), lehrerFuss('Kompass #11 · Selbstwert · für Lehrpersonen')],
]);
