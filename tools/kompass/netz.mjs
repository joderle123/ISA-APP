// KOMPASS #07 „Netz“ – Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde, gebaut nach dem Vorgehen von Kompass #01 Kapitel 1 (siehe README.md).
//   1 Ich im Netz · 2 Echt oder fake? · 3 Miteinander im Netz · 4 Sicher unterwegs
//   node tools/kompass/netz.mjs [<zielordner>]        (Standard: offline/kompass)
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, skala, rahmen, HEFT_CSS, KARTEN_CSS, LEHRER_CSS, videoBox, lehrerFuss, zeitplan, sag, ausgeben, raster, karte, leerkarte } from './basis.mjs';
import { vid } from './videos.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-netz.json');
const KAP = kapitel({
  1: ['Ich im Netz', 'Was das Handy mit mir macht'],
  2: ['Echt oder fake?', 'Prüfen statt glauben'],
  3: ['Miteinander im Netz', 'Fair chatten, helfen statt zuschauen'],
  4: ['Sicher unterwegs', 'Meine Daten, meine Grenzen'],
});
const { seite, opener, deckel, zuruecksetzen } = rahmen({ nr: '07', thema: 'Netz', KAP, peep });
function zufall(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------------------------------------------------------------- Inhalte
const LINIE = ['Am Morgen schaue ich als Erstes aufs Handy.', 'Wenn mein Handy vibriert, schaue ich sofort nach.', 'Beim Scrollen vergesse ich oft die Zeit.', 'Ohne Handy werde ich unruhig.', 'Nachts liegt mein Handy nicht in meinem Zimmer.', 'Im Netz habe ich schon echte Freunde gefunden.'];
const MOMENTE = ['eine Stunde lang Videos scrollen', 'mit einem Freund chatten', 'Fotos von anderen anschauen, die perfekt aussehen', 'mit Freunden online zocken', 'mit einem Tutorial etwas Neues lernen', 'bis spät in die Nacht am Handy sein'];
const WELLE = ['Der Drang kommt', 'er wird stärker', 'ganz oben', 'er wird schwächer', 'vorbei'];

const SCHLAGZEILEN = [['In Finnland gibt es eine Meisterschaft im Handy-Weitwurf.', 'E'], ['Wer nachts lange aufs Handy schaut, wird davon blind.', 'F'], ['Ein Mann hat im Jahr 2010 zwei Pizzas für 10 000 Bitcoin gekauft.', 'E'], ['Wombats machen Kot in Würfelform.', 'E'], ['Die Chinesische Mauer kann man vom Mond aus mit bloßem Auge sehen.', 'F'], ['Ein Tag auf der Venus dauert länger als ein Jahr auf der Venus.', 'E'], ['Goldfische können sich nur drei Sekunden lang etwas merken.', 'F'], ['Wer sein Handy kurz in die Mikrowelle legt, lädt es schneller.', 'F'], ['Bananen sind ein kleines bisschen radioaktiv.', 'E'], ['Verschluckter Kaugummi bleibt sieben Jahre im Magen.', 'F']];
const POST_SATZ = 'Am Freitag um 10 Uhr fällt Sport aus, weil die Turnhalle wegen eines Wasserschadens gesperrt ist. Stattdessen gehen alle mit Herrn Weber in den Park.';
const POST_DETAILS = [['📅', 'Freitag'], ['🕙', '10 Uhr'], ['🏃', 'Sport fällt aus'], ['🏟️', 'Turnhalle gesperrt'], ['💧', 'Wasserschaden'], ['🌳', 'in den Park'], ['🧑‍🏫', 'mit Herrn Weber']];
const PRUEF = [['✋', 'Stopp', 'Nicht sofort teilen. Macht mich der Beitrag wütend oder ängstlich? Das ist ein Warnzeichen.'], ['🕵️', 'Wer?', 'Wer hat das gepostet? Kenne ich den Absender? Gibt es ihn wirklich?'], ['🔎', 'Wo noch?', 'Berichten auch andere, bekannte Seiten darüber?'], ['📅', 'Wann und woher?', 'Ist der Beitrag alt? Woher stammt das Foto?']];
const BEITRAEGE = [
  ['A', 'Schul-News 24', 'unbekannter Absender', 'EILMELDUNG!!! Ab morgen sind alle Schulen in Luxemburg eine Woche zu. SOFORT an alle teilen!!!', 'F'],
  ['B', 'SneakerDeals_gratis', 'seit 2 Tagen online', 'Gratis-Sneaker für die ersten 500! Einfach Name, Adresse und Handynummer eingeben. 👟', 'F'],
  ['C', 'Tageszeitung', 'bekannte Zeitung, mit Link zur Studie', 'Neue Studie: Jugendliche, die genug schlafen, können sich in der Schule besser konzentrieren.', 'E'],
  ['D', 'krasse.videos', '2,1 Mio. Follower', 'Unglaublich! Nach dem Unwetter schwimmt ein Hai durch die Straßen von Esch! 🦈😱', 'F'],
  ['E', 'Weitergeleitet', 'Kettenbrief', 'Ab Montag kostet WhatsApp 5 Euro im Monat, wenn du diese Nachricht nicht an 10 Leute schickst!', 'F'],
  ['F', 'Gemeinde Sonnendorf', 'offizielle Seite der Gemeinde', 'Im Sommer bauen wir einen neuen Skatepark. Alle Infos und Pläne findet ihr auf unserer Webseite.', 'E'],
];
const WARNZEICHEN = [['🔠', 'GROSSBUCHSTABEN und !!!'], ['📢', '„Sofort teilen!“'], ['❓', 'unbekannter Absender'], ['🤯', 'zu krass, um wahr zu sein'], ['😡', 'macht Angst oder Wut'], ['💸', 'will Daten oder Geld']];
const KI_ZEICHEN = [['✋', 'komische Hände und Finger'], ['🔤', 'Schrift ohne Sinn'], ['🌗', 'Schatten passen nicht'], ['🎈', 'Dinge schweben oder verschmelzen'], ['🐈', 'zu viele oder zu wenige Körperteile'], ['✨', 'alles zu glatt und perfekt']];

const STIMMUNGEN = [['😄', 'fröhlich'], ['😠', 'wütend'], ['😏', 'ironisch'], ['😢', 'traurig'], ['🥱', 'gelangweilt'], ['😨', 'ängstlich']];
const OK_VARIANTEN = ['ok', 'Ok.', 'OK!!!', 'okay 🙂', 'k.'];
const CHAT = [['Hat jemand die Mathe-Hausaufgaben verstanden? 🤔', 'G'], ['[Foto von Lenas Profilbild] 🤢🤢🤢', 'R'], ['Glückwunsch zum Sieg gestern, Leute! 🏆', 'G'], ['🎤 Sprachnachricht · 23:47 Uhr · 6 Minuten', 'Y'], ['Wer lädt den eigentlich noch ein? 🙄', 'R'], ['🦄🦄🦄🦄🦄🦄🦄🦄🦄🦄 (50 Sticker hintereinander)', 'Y'], ['Machen wir eine neue Gruppe ohne Tim?', 'R'], ['Morgen nicht vergessen: Sportzeug mitnehmen!', 'G'], ['Schick das an 10 Leute, sonst passiert dir heute Nacht was! 👻', 'Y'], ['[Video: Jemand aus der Klasse fällt hin. Ohne zu fragen gepostet.] 😂', 'R']];
const CHAT_REGELN = [['🌙', 'Nachts ist Ruhe (22–7 Uhr)'], ['📸', 'keine Fotos von anderen ohne Fragen'], ['🚫', 'niemanden auslachen oder ausschließen'], ['⛓️', 'keine Kettenbriefe'], ['🗣️', 'Streit persönlich klären, nicht im Chat'], ['🙋', 'Wer etwas Gemeines sieht, sagt etwas']];
const ECKEN = [['📜', 'Weiterscrollen'], ['😂', 'Mitlachen oder liken'], ['💬', 'Privat schreiben: „Alles okay?“'], ['🛟', 'Hilfe holen und melden']];
const ZUSCHAUER = ['Unter einem Foto von Mia schreiben fünf Leute gemeine Kommentare.', 'Jemand hat ein Fake-Profil von Ben gemacht und postet peinliche Sachen.', 'In der Klassengruppe wird ein Video geteilt, auf dem Sami weint.', 'Lina wird in einem Online-Spiel ständig beleidigt und rausgeworfen.'];
const DREI_H = [['👀', 'Hinschauen', 'Ich merke: Das ist nicht mehr lustig.'], ['💬', 'Hilfe anbieten', 'Ich schreibe privat: „Alles okay? Ich finde das nicht gut.“'], ['🛟', 'Hilfe holen', 'Screenshot sichern, aber nicht weiterschicken. Melden. Einer erwachsenen Person zeigen.']];

const POSTS = [['🎂', '#fdeaf0', '14!!! endlich 🥳 #12März'], ['⚽', '#e3f4ec', 'Training beim FC Sonnendorf, jeden Dienstag 18 Uhr 💪'], ['🐶', '#fdf0d8', 'Mein Hund Bello 🥰'], ['🏫', '#eceafc', 'Erster Schultag! (Foto vor dem Schild „Lycée Bergtal“)'], ['🏠', '#e8f3fc', 'Unsere neue Haustür 😍 (Hausnummer 17 gut zu sehen)'], ['🏖️', '#fff6d6', 'Eltern bis Sonntag weg, sturmfrei!!! 🎉']];
const INFOS = [['📍', 'Wohnort'], ['🏠', 'Hausnummer'], ['🎂', 'Geburtstag'], ['🏫', 'Schule'], ['⚽', 'wann sie wo ist'], ['🐶', 'Name des Haustiers'], ['🏖️', 'dass sie allein ist']];
const PASSWOERTER = [['123456', 'S'], ['lina2011', 'S'], ['Bello!', 'S'], ['Fußball2024!', 'S'], ['Xq7#v', 'S'], ['Gurke-Wolke-Tisch-Rakete', 'J'], ['PinguinTanztImKühlschrank7', 'J']];
const WUERFEL = [['Pinguin', 'tanzt', 'im Kühlschrank'], ['Rakete', 'schläft', 'auf dem Mond'], ['Gurke', 'singt', 'unter Wasser'], ['Drache', 'niest', 'im Bus'], ['Kaktus', 'kocht', 'auf dem Dach'], ['Toaster', 'fliegt', 'im Kino']];
const FREMD = [['Hey, gutes Spiel eben! 👍', 'G'], ['Wie alt bist du eigentlich? Wo wohnst du?', 'Y'], ['Du bist echt reif für dein Alter.', 'Y'], ['Ich kann dir 2000 Coins schenken. Du musst nur was für mich tun.', 'R'], ['Schick mal ein Foto von dir. Nur für mich 😉', 'R'], ['Das bleibt unser Geheimnis, okay? Sag deinen Eltern nichts.', 'R'], ['Lass uns auf eine andere App wechseln, da ist es privater.', 'R']];
const SBME = [['✋', 'Stopp', 'nicht mehr antworten'], ['🚫', 'Blockieren', 'die Person sperren'], ['🚩', 'Melden', 'in der App melden'], ['🗣️', 'Erzählen', 'einer Person, der du vertraust']];
const PAKT = [['🔕', 'Mitteilungen aus beim Lernen'], ['🛏️', 'Handy nachts aus dem Zimmer'], ['🔒', 'Profil auf privat stellen'], ['🔑', 'ein starkes Passwort'], ['💬', 'jeden Tag ein netter Kommentar'], ['🛑', 'erst prüfen, dann teilen'], ['🍽️', 'Handy weg beim Essen'], ['⏰', 'Zeitlimit für eine App']];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const NETZ_CSS = `
table.wahl { width: 100%; border-collapse: collapse; flex: none; }
table.wahl th { font: 700 8.5pt 'Bricolage'; padding: 0 1mm 1mm; text-align: center; }
table.wahl td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1.5mm; font-size: 10.3pt; }
table.wahl td.c { width: 20mm; text-align: center; } table.wahl td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid currentColor; border-radius: 50%; }
table.wahl td.g { font-family: 'Noto Color Emoji'; font-size: 13pt; width: 14mm; text-align: center; color: #9aa2b1; }
table.wahl td.nr { width: 7mm; font: 700 10pt 'Bricolage'; color: var(--k); }
.uhr24 { display: grid; grid-template-columns: 74mm 1fr; gap: 5mm; align-items: center; flex: none; }
.uhr24 svg { width: 100%; height: auto; }
.legende { display: grid; gap: 2mm; font-size: 10.5pt; }
.legende span { display: flex; gap: 2mm; align-items: center; } .legende i { width: 6mm; height: 6mm; border-radius: 1.5mm; display: inline-block; border: 0.3mm solid #9aa2b1; }
.ziffern { font: 700 12pt/1.55 'Atkinson'; letter-spacing: 1.25mm; color: #1b2233; background: #f5f7fa; border-radius: 3mm; padding: 2.5mm 3mm; flex: none; }
.zkopf { display: flex; justify-content: space-between; align-items: center; font: 700 10.5pt 'Bricolage'; color: var(--k); flex: none; }
.welle svg { width: 100%; height: auto; display: block; }
.vier { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.vier > div { border-radius: 3.5mm; padding: 2.5mm; display: grid; gap: 1mm; align-content: start; background: var(--kz); }
.vier .n { font: 700 18pt/1 'Bricolage'; color: var(--k); } .vier .e { font-size: 17pt; } .vier b { font: 700 11pt 'Bricolage'; color: var(--k); } .vier span:last-child { font-size: 9.4pt; }
.suchbild { border: 0.5mm solid var(--km); border-radius: 4mm; overflow: hidden; flex: none; width: 86%; align-self: center; }
.suchbild svg { width: 100%; height: auto; display: block; }
.oks { display: flex; gap: 2.5mm; flex: none; flex-wrap: wrap; }
.oks > div { display: grid; gap: 1mm; justify-items: center; }
.oks .bub { background: #2f7fbf; color: #fff; border-radius: 4mm 4mm 1mm 4mm; padding: 2mm 4mm; font: 700 12pt 'Atkinson'; min-width: 20mm; text-align: center; }
.oks .gs { font-family: 'Noto Color Emoji'; font-size: 11pt; letter-spacing: 1.5mm; color: #9aa2b1; }
.stimm { display: grid; grid-template-columns: repeat(6, 1fr); gap: 2mm; flex: none; }
.stimm span { background: var(--kz); border-radius: 3mm; padding: 2mm 1mm; display: grid; justify-items: center; font: 700 9.5pt 'Bricolage'; color: var(--k); }
.stimm .e { font-family: 'Noto Color Emoji'; font-size: 18pt; font-weight: 400; }
.chat { display: grid; gap: 1.4mm; flex: none; }
.chat > div { display: grid; grid-template-columns: 1fr 42mm; gap: 2mm; align-items: center; }
.chat .msg { background: #eef1f6; border-radius: 4mm 4mm 4mm 1mm; padding: 1.7mm 3mm; font-size: 10.3pt; }
.chat .wer { font: 700 8pt 'Bricolage'; color: #5b6474; display: block; }
.ampel3 { display: grid; grid-template-columns: repeat(3, 14mm); justify-items: center; }
.ampel3 i { width: 6.5mm; height: 6.5mm; border-radius: 50%; display: inline-block; border: 0.6mm solid; }
.kopf3 { display: grid; grid-template-columns: 1fr 42mm; gap: 2mm; flex: none; margin-bottom: -1mm; }
.kopf3 > span:last-child { display: grid; grid-template-columns: repeat(3, 14mm); font: 700 8pt 'Bricolage'; }
.kopf3 > span:last-child span { text-align: center; }
.dreih { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.dreih > div { border-radius: 3.5mm; padding: 2.5mm 3mm; background: var(--kz); display: grid; gap: 1mm; align-content: start; }
.dreih .e { font-size: 18pt; } .dreih b { font: 700 11.5pt 'Bricolage'; color: var(--k); } .dreih span:last-child { font-size: 9.6pt; }
.hilfe { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.hilfe > div { border: 0.5mm solid var(--km); border-radius: 3.5mm; padding: 2mm 3mm; font-size: 9.8pt; }
.hilfe b { display: block; font: 700 13pt 'Bricolage'; color: var(--k); }
.netzbild { flex: 1 1 auto; min-height: 0; display: flex; justify-content: center; }
.netzbild svg { height: 100%; width: auto; max-width: 100%; }
.profil { border: 0.5mm solid #c9d0da; border-radius: 5mm; padding: 3mm; display: grid; gap: 2.5mm; flex: none; }
.profil .kopfz { display: flex; gap: 3mm; align-items: center; }
.profil .ava { width: 14mm; height: 14mm; border-radius: 50%; background: linear-gradient(135deg, #f6c23e, #d4446c); display: grid; place-items: center; font-family: 'Noto Color Emoji'; font-size: 16pt; }
.profil .kopfz b { font: 700 12pt 'Bricolage'; } .profil .kopfz span { font-size: 9.5pt; color: #5b6474; }
.posts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; }
.posts > div { border-radius: 3mm; overflow: hidden; border: 0.3mm solid #e1e5eb; }
.posts .bild { height: 20mm; display: grid; place-items: center; font-family: 'Noto Color Emoji'; font-size: 26pt; }
.posts p { font-size: 8.8pt; padding: 1.3mm 2mm; line-height: 1.3; }
table.pw { width: 100%; border-collapse: collapse; flex: none; }
table.pw th { font: 700 8.5pt 'Bricolage'; padding: 0 1mm 1mm; text-align: center; }
table.pw td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1.5mm; }
table.pw td.p { font: 700 11pt 'Atkinson'; letter-spacing: 0.3mm; }
table.pw td.c { width: 30mm; text-align: center; } table.pw td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid currentColor; border-radius: 50%; }
table.wuerfel { width: 100%; border-collapse: separate; border-spacing: 1mm; flex: none; }
table.wuerfel th { font: 700 9pt 'Bricolage'; color: var(--k); }
table.wuerfel td { background: var(--kz); border-radius: 2mm; padding: 1.3mm 2mm; font-size: 10pt; text-align: center; }
table.wuerfel td.w { background: none; width: 10mm; } table.wuerfel td.w span { display: inline-grid; place-items: center; width: 7mm; height: 7mm; border-radius: 1.6mm; border: 0.45mm solid var(--k); font: 700 10pt 'Bricolage'; color: var(--k); }
.sbme { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm; flex: none; }
.sbme > div { border-radius: 3.5mm; padding: 2.5mm 2mm; display: grid; justify-items: center; text-align: center; gap: .6mm; background: var(--kz); }
.sbme .e { font-size: 20pt; } .sbme b { font: 700 11pt 'Bricolage'; color: var(--k); } .sbme span:last-child { font-size: 9pt; }
`;

// ---------------------------------------------------------------- Grafiken und Bausteine
const wahl = (zeilen, spalten, nummern = false) => `<table class="wahl"><thead><tr>${nummern ? '<th></th>' : ''}<th></th>${spalten.map(([t, f]) => `<th style="color:${f}">${t}</th>`).join('')}</tr></thead><tbody>
  ${zeilen.map((t, i) => `<tr>${nummern ? `<td class="nr">${i + 1}</td>` : ''}<td>${esc(t)}</td>${spalten.map(([, f]) => `<td class="c" style="color:${f}"><i></i></td>`).join('')}</tr>`).join('')}</tbody></table>`;
const ampelReihe = () => `<span class="ampel3"><i style="border-color:#0e8a73"></i><i style="border-color:#e0a400"></i><i style="border-color:#d4446c"></i></span>`;
const ampelKopf = (a, b, c) => `<div class="kopf3"><span></span><span><span style="color:#0e8a73">${a}</span><span style="color:#b07f00">${b}</span><span style="color:#d4446c">${c}</span></span></div>`;

function uhrSvg() {
  const cx = 60, cy = 60, r1 = 30, r2 = 47;
  let s = `<svg viewBox="0 0 120 120"><circle cx="${cx}" cy="${cy}" r="${r2 + 1}" fill="#fff" stroke="#5b6474" stroke-width="0.6"/>`;
  for (let h = 0; h < 24; h++) {
    const a1 = ((h / 24) * 360 - 90) * Math.PI / 180, a2 = (((h + 1) / 24) * 360 - 90) * Math.PI / 180;
    const p = (r, a) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
    const nacht = h < 6 || h >= 22;
    s += `<path d="M${p(r1, a1)} L${p(r2, a1)} A${r2} ${r2} 0 0 1 ${p(r2, a2)} L${p(r1, a2)} A${r1} ${r1} 0 0 0 ${p(r1, a1)} Z" fill="${nacht ? '#eef0f6' : '#fff'}" stroke="#9aa2b1" stroke-width="0.4"/>`;
    const am = ((h / 24) * 360 - 90) * Math.PI / 180;
    s += `<text x="${(cx + 54 * Math.cos(am)).toFixed(1)}" y="${(cy + 54 * Math.sin(am) + 1.6).toFixed(1)}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4.4" fill="#5b6474">${h}</text>`;
  }
  s += `<text x="${cx}" y="${cy - 6}" text-anchor="middle" font-family="Noto Color Emoji" font-size="9">🌙</text><text x="${cx}" y="${cy + 12}" text-anchor="middle" font-family="Noto Color Emoji" font-size="9">☀️</text>`;
  return s + '</svg>';
}
function ziffernfeld(seed, zeilen = 7, laenge = 24) {
  const r = zufall(seed), z = [];
  for (let i = 0; i < zeilen; i++) { let t = ''; for (let j = 0; j < laenge; j++) { const v = r(); t += v < 0.13 ? '7' : String([1, 2, 3, 4, 5, 6, 8, 9, 0][Math.floor(r() * 9)]); } z.push(t); }
  return z.join('<br>');
}
function welleSvg() {
  let s = `<svg viewBox="0 0 200 58"><path d="M0 50 C30 50 45 46 60 34 S90 6 100 6 S130 24 145 38 S175 50 200 50 L200 58 L0 58 Z" fill="#dbeafb"/><path d="M0 50 C30 50 45 46 60 34 S90 6 100 6 S130 24 145 38 S175 50 200 50" fill="none" stroke="#2f7fbf" stroke-width="1.2"/>`;
  [[14, 46], [56, 30], [100, 4], [146, 30], [188, 46]].forEach(([x, y], i) => { s += `<circle cx="${x}" cy="${y + 3}" r="2.2" fill="#2f7fbf"/><text x="${x}" y="${y - 2}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5" fill="#1f2b4d">${WELLE[i]}</text>`; });
  s += `<text x="100" y="22" text-anchor="middle" font-family="Noto Color Emoji" font-size="9">🏄</text>`;
  return s + '</svg>';
}
function suchbildSvg() {
  let s = `<svg viewBox="0 0 200 130"><rect width="200" height="100" fill="#e8f3fc"/><rect y="100" width="200" height="30" fill="#d9ecd0"/>`;
  s += `<circle cx="26" cy="20" r="10" fill="#f6c23e"/>`;
  // Haus mit Schild und Uhr
  s += `<polygon points="112,48 150,20 188,48" fill="#c4553f"/><rect x="118" y="48" width="64" height="52" fill="#f4e3d0" stroke="#8a6d55" stroke-width="0.8"/>`;
  s += `<rect x="124" y="56" width="11" height="11" fill="#bfe0f5" stroke="#8a6d55" stroke-width="0.6"/><rect x="166" y="56" width="11" height="11" fill="#bfe0f5" stroke="#8a6d55" stroke-width="0.6"/>`;
  s += `<rect x="143" y="76" width="14" height="24" fill="#8a6d55"/><rect x="137" y="62" width="26" height="9" rx="1.5" fill="#fff" stroke="#8a6d55" stroke-width="0.6"/><text x="150" y="68.6" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5" fill="#c4553f">BÄKCERl</text>`;
  s += `<circle cx="150" cy="38" r="6.5" fill="#fff" stroke="#5b6474" stroke-width="0.7"/><line x1="150" y1="38" x2="150" y2="33" stroke="#1b2233" stroke-width="0.8"/><line x1="150" y1="38" x2="154.5" y2="38.5" stroke="#1b2233" stroke-width="0.8"/><line x1="150" y1="38" x2="146.5" y2="41.5" stroke="#1b2233" stroke-width="0.8"/>`;
  // Baum mit falschem Schatten (zur Sonne hin)
  s += `<polygon points="66,100 34,106 38,109 72,101" fill="#000" fill-opacity=".16"/><rect x="66" y="68" width="6" height="32" fill="#8a6d55"/><circle cx="69" cy="58" r="16" fill="#5aa05a"/>`;
  // Person mit richtigem Schatten
  s += `<polygon points="98,100 124,104 122,107 101,101" fill="#000" fill-opacity=".16"/><circle cx="100" cy="72" r="5" fill="#f0c7a0"/><rect x="95.5" y="77" width="9" height="15" rx="3" fill="#2f7fbf"/><line x1="98" y1="92" x2="97" y2="100" stroke="#1f2b4d" stroke-width="2"/><line x1="102" y1="92" x2="103" y2="100" stroke="#1f2b4d" stroke-width="2"/>`;
  // schwebende Laterne
  s += `<rect x="30" y="52" width="2.6" height="36" fill="#5b6474"/><circle cx="31.3" cy="51" r="3.6" fill="#f6c23e" stroke="#5b6474" stroke-width="0.6"/>`;
  // Katze mit zwei Schwänzen
  s += `<path d="M53 116 Q46 112 46 104" fill="none" stroke="#5b6474" stroke-width="1.6" stroke-linecap="round"/><path d="M53 117 Q49 110 52 103" fill="none" stroke="#5b6474" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="60" cy="118" rx="8" ry="4.5" fill="#5b6474"/><circle cx="69" cy="114" r="3.8" fill="#5b6474"/><polygon points="66.5,111.5 67.2,107.8 69,110.5" fill="#5b6474"/><polygon points="69.5,110.5 71.4,107.8 71.8,111.5" fill="#5b6474"/>`;
  // Hand mit sechs Fingern
  s += `<rect x="160" y="113" width="22" height="17" rx="4" fill="#f0c7a0" stroke="#c99a74" stroke-width="0.5"/>`;
  [[160.6, 103], [164.2, 101], [167.8, 100], [171.4, 100.5], [175, 102], [178.6, 104]].forEach(([x, y]) => (s += `<rect x="${x}" y="${y}" width="3" height="${116 - y}" rx="1.5" fill="#f0c7a0" stroke="#c99a74" stroke-width="0.5"/>`));
  return s + '</svg>';
}
function netzSvg() {
  const n = 14, cx = 70, cy = 62, r = 52, pkt = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 - Math.PI / 2; pkt.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  let s = `<svg viewBox="0 0 140 126">`;
  const folge = [0, 6, 11, 3, 9, 1, 7, 13, 4, 10, 2, 8, 12, 5, 0];
  for (let i = 0; i < folge.length - 1; i++) { const [x1, y1] = pkt[folge[i]], [x2, y2] = pkt[folge[i + 1]]; s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#d4446c" stroke-width="0.7" stroke-opacity=".75"/>`; }
  const farben = ['#5a4fcf', '#0e8a73', '#e08a0b', '#d4446c'];
  pkt.forEach(([x, y], i) => (s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" fill="${farben[i % 4]}"/><circle cx="${x.toFixed(1)}" cy="${(y - 1).toFixed(1)}" r="1.5" fill="#fff" fill-opacity=".85"/>`));
  s += `<circle cx="${cx}" cy="${cy}" r="5" fill="#f2b300"/><text x="${cx}" y="${cy + 12}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5" fill="#5b6474">Wollknäuel</text>`;
  return s + '</svg>';
}

// ---------------------------------------------------------------- Heft
function heft() {
  zuruecksetzen();
  const s = [];
  s.push(deckel('Klug, fair und sicher im Netz', [['u-mia', 80], ['u-yusuf', 82], ['u-lio', 60], ['u-amira', 80], ['u-tom', 80], ['u-ines', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Handy, Videos, Chats und Spiele gehören zu deinem Alltag. Das Netz kann verbinden, unterhalten und Wissen bringen. Es kann aber auch Zeit fressen und die Konzentration stören. In diesem Kapitel schaust du, wie du das Netz nutzt, testest, was ein „Pling“ mit deinem Kopf macht, und übst, dem Drang zum Handy zu widerstehen.', [
    ['1.1', 'Die Handy-Linie', meta(['uhr', '15 Min'], ['raum', 'Raum'], ['klasse', 'Klasse'])],
    ['1.2', 'Mein Netz-Tag', meta(['uhr', '25 Min'], ['stift', 'malen'], ['allein', 'allein'])],
    ['1.3', 'Das Pling-Experiment', meta(['uhr', '25 Min'], ['klasse', 'Klasse'])],
    ['1.4', 'Die Welle reiten', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Wer bestimmt: ich oder mein Handy?', 'k1-kopf'));

  s.push(seite(1, `
    ${ueb('1.1', 'Die Handy-Linie', meta(['uhr', '15 Min'], ['raum', 'Raum'], ['klasse', 'Klasse']))}
    <p class="lead">Quer durch den Raum liegt eine Linie: Auf der einen Seite heißt es „stimmt gar nicht“, auf der anderen „stimmt total“. Eure Lehrerin oder euer Lehrer liest einen Satz vor, und du stellst dich an die Stelle, die zu dir passt.</p>
    ${aktion('raum', 'So geht es', ['Stell dich auf, ohne zu reden. Schau, wo die anderen stehen.', 'Wer will, sagt einen Satz dazu, warum er dort steht.', 'Zurück am Platz: Kreis bei jedem Satz ein, wo du standst.'])}
    ${skala(LINIE, 'stimmt gar nicht', 'stimmt total')}
    ${wissen('Fast alle Jugendlichen in Luxemburg haben ein eigenes Handy. Das ist weder gut noch schlecht. Wichtig ist, ob <b>du</b> entscheidest, wann du es nutzt, oder ob das Handy dich ruft.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${peep('k1-scroll', 44)}</div>
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Mein Netz-Tag', meta(['uhr', '25 Min'], ['stift', 'malen'], ['allein', 'allein']))}
    <p class="lead">Denk an gestern. Mal in der Uhr aus, wann du am Bildschirm warst. Jedes Feld ist eine Stunde.</p>
    <div class="uhr24">${uhrSvg()}<div class="legende">
      <span><i style="background:#8fc3ec"></i> blau: Handy</span><span><i style="background:#f6c23e"></i> gelb: Spielkonsole oder Computer</span><span><i style="background:#f3a6bd"></i> rosa: Fernsehen oder Streaming</span><span><i style="background:#eef0f6"></i> grau: Nacht</span>
      ${feld('Meine Schätzung: gestern', 'Stunden', 12)}
      ${feld('Zu Hause nachschauen (Bildschirmzeit):', 'Stunden', 12)}
    </div></div>
    ${teil('!', 'Wie fühlst du dich danach? Kreis ein Gesicht ein.')}
    <table class="wahl"><tbody>${MOMENTE.map((t) => `<tr><td>${esc(t)}</td><td class="g">😀</td><td class="g">😐</td><td class="g">🙁</td></tr>`).join('')}</tbody></table>
    ${wissen('Die meisten schätzen ihre Bildschirmzeit falsch, oft viel zu niedrig. Und nicht jede Bildschirmzeit ist gleich: Wer mit Freunden chattet, zockt oder etwas lernt, fühlt sich danach oft gut. Wer lange allein scrollt und sich mit perfekten Fotos vergleicht, fühlt sich danach oft schlechter.')}
  `));

  s.push(seite(1, `
    ${ueb('1.3', 'Das Pling-Experiment', meta(['uhr', '25 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Streich so viele <b>7</b> durch wie möglich. Du hast für jede Runde 45 Sekunden. In Runde 2 kommen „Plings“ dazu, wie Nachrichten auf dem Handy.</p>
    ${vorhersage('Machen die Plings einen Unterschied?', ['keinen', 'ein bisschen', 'einen großen'])}
    <div class="zkopf"><span>Runde 1 · Ruhe</span>${feld('durchgestrichen:', '', 14)}</div>
    <div class="ziffern">${ziffernfeld(5)}</div>
    ${aktion('ohr', 'Was in Runde 2 passiert', 'Eure Lehrerin oder euer Lehrer spielt immer wieder Handy-Töne ab und liest Nachrichten vor, zum Beispiel „Lena hat dein Foto geliket“. Du musst nicht reagieren. Arbeite einfach weiter.')}
    <div class="zkopf"><span>Runde 2 · mit Plings</span>${feld('durchgestrichen:', '', 14)}</div>
    <div class="ziffern">${ziffernfeld(17)}</div>
    ${ankreuzen('War deine Vorhersage richtig?', ['ja', 'nein'])}
    ${wissen('Jedes Pling zieht die Aufmerksamkeit kurz weg, auch wenn man nicht aufs Handy schaut. Danach braucht der Kopf Zeit, um wieder ganz bei der Sache zu sein. Darum: Beim Lernen Mitteilungen ausschalten und das Handy in einen anderen Raum legen.')}
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Die Welle reiten', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Der Drang, aufs Handy zu schauen, ist wie eine Welle: Er kommt, wird stärker, und dann geht er wieder. Wenn du ihm nicht nachgibst, wird er mit der Zeit schwächer.</p>
    <div class="welle">${welleSvg()}</div>
    ${aktion('herz', 'So geht es', ['Leg dein Handy umgedreht vor dich. Wer keins dabei hat, nimmt einen Radiergummi als „Handy“.', 'Schließ die Augen. Stell dir vor, es vibriert gerade. Jemand hat dir geschrieben.', 'Spür den Drang nachzuschauen. Wo im Körper spürst du ihn? In den Händen, im Bauch, im Kopf?', 'Schau nicht nach. Atme ruhig. Stell dir vor, du surfst auf dem Drang wie auf einer Welle.', 'Beobachte, wie die Welle stärker wird und dann wieder kleiner. Nach zwei Minuten öffnest du die Augen.'])}
    ${ankreuzen('Wo hast du den Drang gespürt?', ['Hände', 'Bauch', 'Kopf', 'nirgends'])}
    ${ankreuzen('Am Ende war der Drang:', ['stärker', 'gleich', 'schwächer'])}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k1-welle', 28)}</div>
    ${check(['Ich weiß ungefähr, wie viel Zeit ich am Bildschirm verbringe.', 'Ich weiß, was Plings mit meiner Konzentration machen.', 'Ich kann dem Drang zum Handy kurz widerstehen.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Im Netz steht vieles, was nicht stimmt: Gerüchte, Kettenbriefe, falsche Nachrichten und Bilder, die eine KI gemacht hat. Und manches, was verrückt klingt, ist wahr. In diesem Kapitel testest du dein Bauchgefühl, spielst Stille Post und lernst, wie Profis einen Beitrag prüfen.', [
    ['2.1', 'Echt oder erfunden?', meta(['uhr', '20 Min'], ['raum', 'Raum'], ['klasse', 'Klasse'])],
    ['2.2', 'Stille Post', meta(['uhr', '20 Min'], ['klasse', 'Klasse'])],
    ['2.3', 'Der Faktencheck', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'])],
    ['2.4', 'Das KI-Suchbild', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Wie erkenne ich, was stimmt?', 'k2-kopf'));

  s.push(seite(2, `
    ${ueb('2.1', 'Echt oder erfunden?', meta(['uhr', '20 Min'], ['raum', 'Raum'], ['klasse', 'Klasse']))}
    <p class="lead">Zehn Schlagzeilen. Manche stimmen, manche sind erfunden. Eure Lehrerin oder euer Lehrer liest sie vor. Lauf auf die Seite <b>Echt</b> oder <b>Erfunden</b>, dann kreuz an.</p>
    ${vorhersage('Wie viele von 10 erkennst du richtig?', ['3 oder weniger', '4 bis 7', '8 oder mehr'])}
    ${wahl(SCHLAGZEILEN.map(([t]) => t), [['✅ echt', '#0e8a73'], ['🧚 erfunden', '#5a4fcf']], true)}
    <div class="ankreuzen">${feld('Ich hatte', 'von 10 richtig.', 12)}</div>
    ${wissen('Viele wahre Dinge klingen verrückt, und viele falsche klingen logisch. Das Bauchgefühl reicht also nicht, um Wahres von Falschem zu trennen. Man muss prüfen. Wie das geht, lernst du in Übung 2.3.')}
  `));

  s.push(seite(2, `
    ${ueb('2.2', 'Stille Post', meta(['uhr', '20 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Eine Nachricht wandert flüsternd durch die Klasse. Kommt sie am Ende so an, wie sie losgeschickt wurde?</p>
    ${vorhersage('Wie viele der 7 Details kommen am Ende richtig an?', ['alle 7', '4 bis 6', '3 oder weniger'])}
    ${aktion('ohr', 'So geht es', ['Ihr steht in einer langen Reihe. Eure Lehrerin oder euer Lehrer flüstert der ersten Person eine Nachricht ins Ohr.', 'Jeder flüstert die Nachricht einmal weiter. Nachfragen ist verboten.', 'Die letzte Person sagt laut, was angekommen ist.', 'Dann liest die Lehrperson die echte Nachricht vor.'])}
    ${teil('!', 'Welche Details sind richtig angekommen? Kreuz an.')}
    ${tickliste(POST_DETAILS, 4)}
    <div class="zwei" style="align-items:end">
      ${wissen('Jedes Weitererzählen verändert eine Nachricht. Im Netz geht das noch schneller: Ein Screenshot ohne Zusammenhang, ein Gerücht im Chat, und schon glauben alle etwas Falsches. Wenn du etwas nur „von irgendwem“ hast: nicht weiterschicken.')}
      ${sprecher(peep('k2-fluester', 40), 'Hast du schon gehört …?', 20)}
    </div>
    ${regel('Erst atmen, dann teilen. Drei Atemzüge, bevor du etwas weiterleitest, das dich aufregt.')}
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Der Faktencheck', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">So prüfen Profis einen Beitrag, bevor sie ihn teilen. Vier Fragen:</p>
    <div class="vier">${PRUEF.map(([e, t, b], i) => `<div><span class="n">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span>${b}</span></div>`).join('')}</div>
    ${aktion('karten', 'In der Gruppe', ['Ihr bekommt sechs Beitrags-Karten, A bis F.', 'Prüft jeden Beitrag mit den vier Fragen.', 'Entscheidet: echt, fake oder unklar? Kreuzt an.'])}
    ${wahl(BEITRAEGE.map(([n, w]) => `Beitrag ${n} · ${w}`), [['✅ echt', '#0e8a73'], ['❌ fake', '#d4446c'], ['❓ unklar', '#e0a400']])}
    ${teil('!', 'Welche Warnzeichen habt ihr gefunden? Kreuzt an.')}
    ${tickliste(WARNZEICHEN, 3)}
    ${wissen('Profis lesen einen Beitrag nicht nur genau, sie <b>verlassen</b> ihn: Sie öffnen einen neuen Tab und suchen, was andere über den Absender und die Nachricht sagen. Das geht schneller, als man denkt.')}
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Das KI-Suchbild', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Dieses Bild hat eine „KI“ gemacht, und sie hat sechs typische Fehler eingebaut. Findest du alle? Kreis sie ein.</p>
    <div class="suchbild">${suchbildSvg()}</div>
    <div class="ankreuzen">${feld('Ich habe', 'von 6 Fehlern gefunden.', 12)}</div>
    ${teil('!', 'So erkennt man KI-Bilder oft. Kreuz an, was du im Bild gefunden hast.')}
    ${tickliste(KI_ZEICHEN, 3)}
    ${wissen('KI-Bilder werden immer besser, und bald sieht man die Fehler nicht mehr. Dann hilft nur noch der Faktencheck aus Übung 2.3: Wer hat das Bild gepostet? Wo noch ist es zu finden?')}
    ${check(['Ich weiß, dass mein Bauchgefühl nicht reicht.', 'Ich kenne die vier Fragen für den Faktencheck.', 'Ich kenne Zeichen für KI-Bilder.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Im Chat fehlen Gesicht und Stimme. Darum kommt vieles anders an, als es gemeint war. Und was im Netz gemein ist, tut genauso weh wie auf dem Schulhof. In diesem Kapitel testest du, wie Nachrichten ankommen, sortierst Chat-Nachrichten und übst, wie man hilft, wenn jemand fertiggemacht wird.', [
    ['3.1', 'Wie kommt das an?', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['3.2', 'Die Chat-Ampel', meta(['uhr', '20 Min'], ['paar', 'zu zweit'])],
    ['3.3', 'Zuschauen oder helfen?', meta(['uhr', '25 Min'], ['raum', 'Raum'], ['klasse', 'Klasse'])],
    ['3.4', 'Das Wollknäuel-Netz', meta(['uhr', '15 Min'], ['klasse', 'Klasse'])],
  ], 'Wie gehen wir im Netz gut miteinander um?', 'k3-kopf'));

  s.push(seite(3, `
    ${ueb('3.1', 'Wie kommt das an?', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Fünfmal dasselbe Wort, fünfmal eine andere Wirkung. Wie wirkt die Nachricht auf dich? Kreis ein Gesicht ein.</p>
    <div class="oks">${OK_VARIANTEN.map((t) => `<div><span class="bub">${t}</span><span class="gs">😀😐🙁</span></div>`).join('')}</div>
    ${teil('!', 'Das Experiment: Erkennen die anderen deine Stimmung?')}
    ${vorhersage('Wie oft erraten die anderen deine Stimmung ohne Emoji?', ['fast immer', 'etwa die Hälfte', 'selten'])}
    ${aktion('karten', 'In der Vierergruppe', ['Die sechs Stimmungs-Karten liegen offen auf dem Tisch. Ein zweiter Satz liegt verdeckt daneben.', 'Eine Person zieht verdeckt eine Karte und schreibt auf einen Zettel: „Okay, wir sehen uns morgen“. So, wie sie es in dieser Stimmung tippen würde, aber ohne Emoji.', 'Die anderen zeigen gleichzeitig auf die Stimmung, die sie lesen.', 'Zweite Runde: Jetzt darf die Person ein Emoji dazusetzen.'])}
    <div class="stimm">${STIMMUNGEN.map(([e, t]) => `<span><span class="e">${e}</span>${t}</span>`).join('')}</div>
    <div class="ankreuzen">${feld('Ohne Emoji richtig:', 'von 4', 10)}${feld('Mit Emoji richtig:', 'von 4', 10)}</div>
    ${wissen('Forscher haben gezeigt: Wer eine Nachricht schreibt, glaubt fast immer, dass sie richtig ankommt. In Wirklichkeit wird sie nur etwa in der Hälfte der Fälle richtig verstanden. Darum: Bei einem Missverständnis lieber nachfragen oder anrufen, statt zurückzuschießen.')}
  `));

  s.push(seite(3, `
    ${ueb('3.2', 'Die Chat-Ampel', meta(['uhr', '20 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Nachrichten aus einem Klassenchat. Malt zu zweit für jede Nachricht einen Kreis aus: <b style="color:#0e8a73">grün</b> = okay, <b style="color:#b07f00">gelb</b> = nervt oder ist unnötig, <b style="color:#d4446c">rot</b> = verletzt jemanden.</p>
    ${ampelKopf('okay', 'nervt', 'verletzt')}
    <div class="chat">${CHAT.map(([t]) => `<div><span class="msg"><span class="wer">Klasse 7B</span>${esc(t)}</span>${ampelReihe()}</div>`).join('')}</div>
    ${teil('!', 'Welche drei Regeln wollt ihr für euren Klassenchat? Kreuzt an.')}
    ${tickliste(CHAT_REGELN, 2)}
    ${wissen('Fotos und Videos von anderen darf man nicht ohne ihre Erlaubnis verbreiten. Das ist nicht nur gemein, sondern auch verboten. Und: Auch wer einen gemeinen Beitrag weiterleitet oder liket, macht mit.')}
  `));

  s.push(seite(3, `
    ${ueb('3.3', 'Zuschauen oder helfen?', meta(['uhr', '25 Min'], ['raum', 'Raum'], ['klasse', 'Klasse']))}
    <p class="lead">In vier Ecken hängt je ein Plakat. Eure Lehrerin oder euer Lehrer liest eine Situation vor, und du gehst in die Ecke, die zeigt, was du wahrscheinlich tun würdest. Ehrlich sein ist erlaubt. Kreuz danach an.</p>
    ${wahl(ZUSCHAUER, ECKEN.map(([e, t]) => [`${e} ${t.split(':')[0]}`, '#e08a0b']))}
    ${teil('!', 'Die 3 H: So hilfst du, ohne dich selbst in Gefahr zu bringen')}
    <div class="dreih">${DREI_H.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span></div>`).join('')}</div>
    <div class="hilfe"><div><b>📞 8002 1234</b>BEE SECURE Helpline: kostenlos, anonym, bei Problemen im Netz</div><div><b>📞 116 111</b>Kanner-Jugendtelefon: wenn du mit jemandem reden willst</div></div>
    <div class="zwei" style="align-items:end;flex:1">
      ${wissen('Je mehr Leute zuschauen, desto weniger hilft jeder Einzelne. Jeder denkt: „Das macht schon ein anderer.“ Aber schon <b>eine</b> freundliche Nachricht kann viel ändern: Wer gemobbt wird, fühlt sich dann weniger allein.')}
      ${peep('k3-helfer', 52)}
    </div>
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Das Wollknäuel-Netz', meta(['uhr', '15 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Zum Schluss baut ihr ein echtes Netz, eines, das hält.</p>
    ${aktion('ball', 'So geht es', ['Alle stehen im Kreis. Eine Person hält das Wollknäuel und das Ende des Fadens fest.', 'Sie wirft das Knäuel jemandem zu und sagt etwas Nettes: „Du kannst gut …“ oder „Danke, dass du …“', 'Wer fängt, hält den Faden fest und wirft weiter, bis jeder einen Faden hält.', 'Test: Eine Person lässt los. Was passiert mit dem Netz? Dann fasst sie wieder an.'])}
    <div class="netzbild">${netzSvg()}</div>
    ${ankreuzen('Als jemand etwas Nettes über mich gesagt hat, habe ich mich gefühlt:', ['gut', 'komisch', 'weiß nicht'])}
    ${wissen('Ein Netz hält, weil viele festhalten. Im Internet ist es genauso: Jeder Kommentar ist ein Faden. Ein netter Kommentar dauert drei Sekunden.')}
    ${check(['Ich weiß, dass Nachrichten oft anders ankommen als gemeint.', 'Ich kenne Regeln für einen fairen Klassenchat.', 'Ich weiß, wie ich helfen kann, wenn jemand im Netz fertiggemacht wird.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Was einmal im Netz ist, bleibt oft für immer. Viele kleine Infos ergeben ein großes Bild von dir, und nicht jeder, der dir schreibt, ist der, der er vorgibt zu sein. In diesem Kapitel spielst du Detektiv, baust im Passwort-Labor ein starkes Passwort und lernst, komische Nachrichten zu erkennen.', [
    ['4.1', 'Die Detektiv-Aufgabe', meta(['uhr', '22 Min'], ['paar', 'zu zweit'])],
    ['4.2', 'Das Passwort-Labor', meta(['uhr', '23 Min'], ['allein', 'allein'])],
    ['4.3', 'Komische Nachrichten', meta(['uhr', '22 Min'], ['paar', 'zu zweit'])],
    ['4.4', 'Augen-Pause und Netz-Pakt', meta(['uhr', '18 Min'], ['allein', 'allein'])],
  ], 'Wie schütze ich mich im Netz?', 'k4-kopf'));

  s.push(seite(4, `
    ${ueb('4.1', 'Die Detektiv-Aufgabe', meta(['uhr', '22 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Das ist das Profil von „sky.12“. Die Person gibt es nicht wirklich. Findet zu zweit heraus, was ein Fremder über sie erfahren kann. Ihr habt drei Minuten.</p>
    ${vorhersage('Wie viele private Infos findet ihr?', ['1 bis 2', '3 bis 4', '5 oder mehr'])}
    <div class="profil"><div class="kopfz"><span class="ava">🌟</span><div><b>sky.12</b><br><span>📍 Sonnendorf · 312 Follower · öffentliches Profil</span></div></div>
      <div class="posts">${POSTS.map(([e, f, t]) => `<div><div class="bild" style="background:${f}">${e}</div><p>${esc(t)}</p></div>`).join('')}</div></div>
    ${teil('!', 'Was habt ihr herausgefunden? Kreuzt an.')}
    ${tickliste(INFOS, 4)}
    <div class="ankreuzen">${feld('Wir haben', 'von 7 gefunden.', 12)}</div>
    ${wissen('Jede Info allein ist harmlos. Zusammen ergeben sie ein Puzzle: Ein Fremder weiß jetzt, wo Sky wohnt, wann sie beim Training ist und dass sie allein zu Hause ist. Darum: Profil auf privat, keine Hausnummer und kein Schulschild auf Fotos, und erst posten, wenn du wieder zu Hause bist.')}
  `));

  s.push(seite(4, `
    ${ueb('4.2', 'Das Passwort-Labor', meta(['uhr', '23 Min'], ['allein', 'allein']))}
    <p class="lead">Ein Computer kann Milliarden Passwörter pro Sekunde ausprobieren. Welche Passwörter knackt er schnell, welche fast nie? Kreuz zuerst deine Vorhersage an.</p>
    <table class="pw"><thead><tr><th></th><th style="color:#d4446c">⚡ schnell geknackt</th><th style="color:#0e8a73">🛡️ sehr schwer</th></tr></thead><tbody>
      ${PASSWOERTER.map(([p]) => `<tr><td class="p">${esc(p)}</td><td class="c" style="color:#d4446c"><i></i></td><td class="c" style="color:#0e8a73"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('<b>Länge schlägt alles.</b> Vier zufällige Wörter sind leicht zu merken und sehr schwer zu knacken. Name, Geburtstag oder der Name des Haustiers sind schlecht, denn die stehen oft im Profil (siehe Übung 4.1).')}
    ${teil('!', 'Würfel dreimal und bau dir einen Übungs-Satz. Lies ihn deinem Nachbarn vor. Wer hat den lustigsten?')}
    <table class="wuerfel"><thead><tr><th>🎲</th><th>1. Wurf</th><th>2. Wurf</th><th>3. Wurf</th></tr></thead><tbody>
      ${WUERFEL.map((z, i) => `<tr><td class="w"><span>${i + 1}</span></td>${z.map((w) => `<td>${w}</td>`).join('')}</tr>`).join('')}
    </tbody></table>
    ${regel('Das ist nur eine Übung. Ein echtes Passwort schreibst du nie auf ein Blatt und verrätst es niemandem, auch nicht deinen besten Freunden. Für jede App ein anderes.')}
  `));

  s.push(seite(4, `
    ${ueb('4.3', 'Komische Nachrichten', meta(['uhr', '22 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Du hast online mit „Jay_15“ gespielt. Jetzt schreibt Jay dir privat. Malt zu zweit für jede Nachricht einen Kreis aus.</p>
    ${ampelKopf('harmlos', 'komisch', 'Alarm')}
    <div class="chat">${FREMD.map(([t]) => `<div><span class="msg"><span class="wer">Jay_15</span>${esc(t)}</span>${ampelReihe()}</div>`).join('')}</div>
    ${teil('!', 'Wenn eine Nachricht komisch ist: vier Schritte')}
    <div class="sbme">${SBME.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span></div>`).join('')}</div>
    ${wissen('Manche Erwachsene geben sich im Netz als Jugendliche aus, um Kinder und Jugendliche auszunutzen. Typisch sind: viele Komplimente, Geschenke, ein „Geheimnis“, der Wechsel in eine private App und die Bitte um Fotos. <b>Du bist nie schuld</b>, auch wenn du schon etwas geschickt hast. Erzähl es einer erwachsenen Person, der du vertraust.')}
    <div class="hilfe"><div><b>📞 8002 1234</b>BEE SECURE Helpline: kostenlos und anonym</div><div><b>📞 116 111</b>Kanner-Jugendtelefon</div></div>
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k4-stopp', 34), 'Stopp. Ich blockiere dich.', 16)}</div>
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Augen-Pause und Netz-Pakt', meta(['uhr', '18 Min'], ['allein', 'allein']))}
    <p class="lead">Nach viel Bildschirm brauchen Augen, Nacken und Kopf eine Pause. Eure Lehrerin oder euer Lehrer leitet an.</p>
    ${aktion('auge', 'So geht es', ['Reib die Handflächen aneinander, bis sie warm sind.', 'Leg die warmen Hände über die geschlossenen Augen, ohne zu drücken. Atme 30 Sekunden im Dunkeln.', 'Öffne die Augen und schau aus dem Fenster, so weit weg wie möglich. 20 Sekunden.', 'Schau abwechselnd auf deinen Daumen und in die Ferne. Fünfmal.', 'Lass die Schultern kreisen und neig den Kopf sanft nach links und nach rechts.'])}
    ${regel('Die 20-20-20-Regel: Alle 20 Minuten am Bildschirm 20 Sekunden lang in die Ferne schauen.')}
    <div style="display:flex;justify-content:center;flex:none">${peep('k4-augen', 40)}</div>
    ${teil('!', 'Mein Netz-Pakt: Kreuz drei Dinge an, die du in den nächsten zwei Wochen ausprobierst.')}
    ${tickliste(PAKT, 2)}
    ${check(['Ich weiß, welche Infos ich besser nicht poste.', 'Ich weiß, wie ein starkes Passwort aussieht.', 'Ich erkenne komische Nachrichten und weiß, was ich dann tue.'])}
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Karten
function karten() {
  const b = [];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'];
  b.push(`<section class="ecke" style="background:#eceafc"><span class="e">👎</span><h1 style="color:#3d33a8">stimmt gar nicht</h1><p style="font-size:11pt;color:#5b6474">Die Handy-Linie · Übung 1.1</p></section>`);
  b.push(`<section class="ecke" style="background:#eceafc"><span class="e">👍</span><h1 style="color:#3d33a8">stimmt total</h1><p style="font-size:11pt;color:#5b6474">Die Handy-Linie · Übung 1.1</p></section>`);
  b.push(`<section class="ecke" style="background:#dcf2ec"><span class="e">✅</span><h1 style="color:#0b6b59">Echt</h1><p style="font-size:11pt;color:#5b6474">Echt oder erfunden? · Übung 2.1</p></section>`);
  b.push(`<section class="ecke" style="background:#dcf2ec"><span class="e">🧚</span><h1 style="color:#0b6b59">Erfunden</h1><p style="font-size:11pt;color:#5b6474">Echt oder erfunden? · Übung 2.1</p></section>`);
  b.push(`<section class="pm"><h1 style="color:#0b6b59">Beitrags-Karten für den Faktencheck</h1><p class="hinweis">Übung 2.3 · 1 Satz pro Gruppe · alle Beiträge sind erfunden</p>
    <div style="flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,1fr);gap:5mm">${BEITRAEGE.map(([n, w, info, t]) => `<div style="border:0.6mm dashed #9fd8c7;border-radius:5mm;padding:6mm;display:grid;align-content:start;gap:3mm">
      <div style="display:flex;gap:3mm;align-items:center"><span style="width:15mm;height:15mm;border-radius:50%;background:#0e8a73;color:#fff;display:grid;place-items:center;font:700 20pt Bricolage;flex:none">${n}</span><div><b style="font:700 16pt Bricolage">${esc(w)}</b><br><span style="font-size:11.5pt;color:#5b6474">${esc(info)}</span></div></div>
      <p style="font-size:17pt;line-height:1.4">${esc(t)}</p></div>`).join('')}</div></section>`);
  b.push(raster('Stimmungs-Karten', 'Übung 3.1 · 2 Sätze pro Vierergruppe: einer offen, einer verdeckt', [...STIMMUNGEN, ...STIMMUNGEN].map(([e, w]) => karte('Stimmung', vi[0], vi[1], 'Übung 3.1', { e, w }))));
  b.push(raster('Chat-Ampel: Nachrichten', 'Übung 3.2 · für die Tafel oder zum Sortieren', [...CHAT.map(([w]) => karte('Chat', gr[0], gr[1], 'grün, gelb oder rot?', { e: '💬', w }, 'text')), leerkarte('Chat', gr[0], gr[1], 'eigene Nachricht'), leerkarte('Chat', gr[0], gr[1], 'eigene Nachricht')]));
  ECKEN.forEach(([e, t]) => b.push(`<section class="ecke" style="background:#fdf0d8"><span class="e">${e}</span><h1 style="color:#a35f00">${esc(t)}</h1><p style="font-size:11pt;color:#5b6474">Zuschauen oder helfen? · Übung 3.3</p></section>`));
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const VIDEOS = [vid('scrolling', 'Kapitel 1: Warum kann man mit dem Scrollen so schwer aufhören?'), vid('kibilder', 'Kapitel 2: nach dem KI-Suchbild, echte Beispiele'), vid('mobbing', 'Kapitel 3: Warum greifen so viele nicht ein?')];

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  const loes = (l, a, b) => l.map(([, x], i) => `${i + 1} ${x === a ? b[0] : b[1]}`).join(', ');
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #07 · für Lehrpersonen</div><h1>Netz · vier Doppelstunden</h1>
    <p>Die Schüler denken über ihre Nutzung nach, erleben, wie Ablenkung wirkt, prüfen Nachrichten und Bilder, üben einen fairen Umgang im Chat und schützen ihre Daten. Gearbeitet wird mit Aufstellungen, Experimenten, Stille Post, Karten, einem Suchbild, einem Detektiv-Profil und einem Wollknäuel.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Ich im Netz</b><br>Die Handy-Linie · Mein Netz-Tag · Das Pling-Experiment · Die Welle reiten</div>
    <div ${kap(2)}><b>2 · Echt oder fake?</b><br>Echt oder erfunden? · Stille Post · Der Faktencheck mit Beitrags-Karten · Das KI-Suchbild</div>
    <div ${kap(3)}><b>3 · Miteinander im Netz</b><br>Wie kommt das an? · Die Chat-Ampel · Zuschauen oder helfen? · Das Wollknäuel-Netz</div>
    <div ${kap(4)}><b>4 · Sicher unterwegs</b><br>Die Detektiv-Aufgabe · Das Passwort-Labor · Komische Nachrichten · Augen-Pause und Netz-Pakt</div>
  </div>
  <div class="box warn"><b>Damit sich alle trauen:</b> Nicht jeder hat ein Handy oder dieselben Regeln zu Hause. Niemand muss seine Bildschirmzeit, Apps oder Chats zeigen. Alle Profile, Chats und Beiträge im Heft sind erfunden. Wenn ein Schüler von Cybermobbing oder komischen Kontakten berichtet: ruhig zuhören, nichts versprechen, was Sie nicht halten können, und den SePAS einbeziehen.</div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Ich im Netz <span>Doppelstunde · Heft S. 2–6</span></h2>
  <p><b>Ziel:</b> Die Schüler schätzen ihre Nutzung ein, unterscheiden Nutzungsarten nach ihrer Wirkung, erleben die Wirkung von Unterbrechungen auf die Konzentration und üben, einem Impuls zu widerstehen.</p>
  <h3>Material</h3><ul><li>Heft S. 2–6, Buntstifte (blau, gelb, rosa)</li><li>Klebeband für eine Linie am Boden, Blätter „stimmt gar nicht“ und „stimmt total“ (Kartenbogen S. 1–2)</li><li>Ihr Handy mit Benachrichtigungstönen (oder Sie sagen „Pling!“), Stoppuhr</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 2.`, 'Heft S. 2'],
    ['3–18', `<b>1.1 Die Handy-Linie.</b> Sie lesen die sechs Sätze vor; nach jedem Satz kurz zwei Stimmen hören. Dann im Heft einkreisen.`, 'Linie, Blätter, Heft S. 3'],
    ['18–43', `<b>1.2 Mein Netz-Tag.</b> Allein ausmalen und schätzen. Die Bildschirmzeit wird zu Hause in den Einstellungen nachgeschaut (freiwillig). Dann die Gesichter einkreisen; kurz sammeln: Was tut gut, was nicht? ${sag('Nicht das Handy ist das Problem. Die Frage ist, was du damit machst und wie du dich danach fühlst.')}`, 'Stifte, Heft S. 4'],
    ['43–68', `<b>1.3 Das Pling-Experiment.</b> Vorhersage. Runde 1: 45 Sekunden Ruhe. Runde 2: 45 Sekunden, dabei alle 5 bis 8 Sekunden ein Ton oder eine vorgelesene Nachricht („Lena hat dein Foto geliket“, „Neue Nachricht von Mama“). Ergebnisse per Handzeichen vergleichen: Wer hatte in Runde 2 weniger?`, 'Handy, Stoppuhr, Heft S. 5'],
    ['68–88', `<b>1.4 Die Welle reiten.</b> Sie leiten langsam an, mit Pausen. Danach kurz: Wo habt ihr den Drang gespürt?`, 'Heft S. 6'],
    ['88–100', `<b>Kapitel-Check.</b>`, 'Heft S. 6'],
  ])}
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> Bei der Handy-Linie nur drei Sätze; die Gesichter in 1.2 zu Hause einkreisen.</div>
  <div class="box warn"><b>Darauf achten.</b> Kein Vergleich und keine Rangliste der Bildschirmzeiten. Beim Pling-Experiment kann es sein, dass manche in Runde 2 mehr schaffen (Übungseffekt). Das ist kein Problem: Fragen Sie, wie es sich angefühlt hat.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Selbsteinschätzung der Bildschirmzeit: Selbstauskünfte weichen deutlich von gemessener Nutzung ab (Metaanalyse Parry u. a., 2021). · Aktive und passive Nutzung: passives Scrollen und sozialer Vergleich gehen eher mit schlechterer Stimmung einher (Verduyn u. a., 2017); die Befunde sind gemischt, darum keine Schwarzweiß-Botschaft. · Benachrichtigungen: Schon das Empfangen einer Mitteilung verschlechtert die Leistung bei einer Aufmerksamkeitsaufgabe (Stothart u. a., 2015). · Die Welle reiten: „Urge Surfing“ aus der achtsamkeitsbasierten Rückfallprävention (G. Alan Marlatt). · Zahlen zu Luxemburg: BEE SECURE Radar.</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Echt oder fake? <span>Doppelstunde · Heft S. 7–11</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, dass das Bauchgefühl Wahres und Falsches schlecht trennt, wie sich Nachrichten beim Weitergeben verändern, prüfen Beiträge mit vier Fragen und kennen Merkmale von KI-Bildern.</p>
  <h3>Material</h3><ul><li>Heft S. 7–11</li><li>Raumseiten „Echt“ und „Erfunden“ (Kartenbogen S. 3–4), Beitrags-Karten (S. 5), 1 Satz pro Gruppe</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 7.`, 'Heft S. 7'],
    ['3–23', `<b>2.1 Echt oder erfunden?</b> Vorhersage, dann Schlagzeile für Schlagzeile: Seite wählen, auflösen, ankreuzen. Lösung: ${loes(SCHLAGZEILEN, 'E', ['echt', 'erfunden'])}.`, 'Raumseiten, Heft S. 8'],
    ['23–43', `<b>2.2 Stille Post.</b> Bei großen Klassen zwei Reihen. Ihre Nachricht: „${POST_SATZ}“ Danach ankreuzen. ${sag('So entstehen Gerüchte. Online geht es nur schneller.')}`, 'Heft S. 9'],
    ['43–73', `<b>2.3 Der Faktencheck.</b> Sie stellen die vier Fragen vor. Gruppen prüfen die Karten A–F (15 Minuten). Auflösung: A, B, D, E fake; C und F wahrscheinlich echt. Wichtig ist die Begründung, nicht die Lösung.`, 'Beitrags-Karten, Heft S. 10'],
    ['73–90', `<b>2.4 Das KI-Suchbild.</b> Allein suchen. Lösung: Schrift auf dem Schild, Uhr mit drei Zeigern, Baumschatten zur Sonne hin, schwebende Laterne, Katze mit zwei Schwänzen, Hand mit sechs Fingern. Wenn Zeit bleibt: das Video unten.`, 'Heft S. 11'],
    ['90–100', `<b>Kapitel-Check.</b>`, 'Heft S. 11'],
  ])}
  <div class="box" ${kap(2)}><b>Wenn die Zeit knapp ist.</b> Beim Quiz nur sechs Schlagzeilen; beim Faktencheck drei Karten pro Gruppe (A, C, E).</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Bauchgefühl und Falschmeldungen: Auch Erwachsene erkennen Falschmeldungen kaum besser als zufällig, wenn sie nicht prüfen. · Die vier Fragen orientieren sich am „lateralen Lesen“ von Faktencheckern (Wineburg und McGrew, Stanford) und an der SIFT-Methode (Mike Caulfield). · Stille Post: Gerüchteforschung zur seriellen Wiedergabe (Allport und Postman, 1947). · Material zum Thema bietet BEE SECURE.</div>

  <h2 class="kap" ${kap(3)}>Kapitel 3 · Miteinander im Netz <span>Doppelstunde · Heft S. 12–16</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, wie leicht Nachrichten missverstanden werden, bewerten Chat-Verhalten, vereinbaren Chat-Regeln, kennen Handlungsmöglichkeiten bei Cybermobbing und erleben die Klasse als Netz.</p>
  <h3>Material</h3><ul><li>Heft S. 12–16, Zettel</li><li>Stimmungs-Karten (Kartenbogen S. 6), 2 Sätze pro Vierergruppe; Chat-Karten (S. 7) für die Tafel; vier Ecken-Plakate (S. 8–11)</li><li>Ein Wollknäuel</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 12.`, 'Heft S. 12'],
    ['3–28', `<b>3.1 Wie kommt das an?</b> Kurz die fünf „ok“-Varianten. Dann Vorhersage und Experiment in Vierergruppen, je Person ein Zug ohne und einer mit Emoji. Ergebnis per Handzeichen. ${sag('Wenn du nicht sicher bist, wie es gemeint war: Frag nach.')}`, 'Stimmungs-Karten, Zettel, Heft S. 13'],
    ['28–48', `<b>3.2 Die Chat-Ampel.</b> Paare malen aus; dann hängen Sie die Karten in drei Spalten an die Tafel. Abweichungen besprechen, besonders bei Gelb. Die Klasse wählt drei Regeln für ihren Chat.`, 'Chat-Karten, Heft S. 14'],
    ['48–73', `<b>3.3 Zuschauen oder helfen?</b> Vier Situationen, die Schüler gehen in die Ecken. Ohne zu werten; dann die 3 H und die Telefonnummern vorstellen.`, 'Ecken-Plakate, Heft S. 15'],
    ['73–90', `<b>3.4 Das Wollknäuel-Netz.</b> Achten Sie darauf, dass jeder einmal fängt; werfen Sie selbst zu Schülern, die übrig bleiben.`, 'Wollknäuel, Heft S. 16'],
    ['90–100', `<b>Kapitel-Check.</b>`, 'Heft S. 16'],
  ])}
  <div class="box" ${kap(3)}><b>Wenn die Zeit knapp ist.</b> Bei der Chat-Ampel die Regeln in der nächsten Klassenratsstunde festlegen.</div>
  <div class="box warn"><b>Darauf achten.</b> Bei der Ecken-Übung ehrliche Antworten nicht bewerten; Weiterscrollen ist eine häufige und verständliche Reaktion. Wenn in der Klasse gerade ein echter Fall von Cybermobbing läuft: die Übung nicht als Anlass nutzen, sondern den Fall gesondert mit dem SePAS angehen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Missverständnisse im Chat: Absender überschätzen deutlich, wie gut ihr Ton ankommt (Kruger, Epley, Parker und Ng, 2005). · Zuschauereffekt: Darley und Latané (1968); im Netz wirkt er durch die vielen stillen Mitleser besonders stark. · Recht am eigenen Bild: Fotos und Videos anderer dürfen nicht ohne Einwilligung verbreitet werden. · Hilfe in Luxemburg: BEE SECURE Helpline 8002 1234 (kostenlos, anonym); illegale Inhalte melden bei der BEE SECURE Stopline.</div>

  <h2 class="kap" ${kap(4)}>Kapitel 4 · Sicher unterwegs <span>Doppelstunde · Heft S. 17–21</span></h2>
  <p><b>Ziel:</b> Die Schüler erkennen, wie viel einzelne Posts über eine Person verraten, kennen Merkmale starker Passwörter, erkennen Warnsignale von Cybergrooming und wissen, wie sie reagieren. Zum Schluss eine Entspannungsübung für die Augen und ein persönlicher Vorsatz.</p>
  <h3>Material</h3><ul><li>Heft S. 17–21, ein Würfel pro Paar, Stoppuhr</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 17.`, 'Heft S. 17'],
    ['3–25', `<b>4.1 Die Detektiv-Aufgabe.</b> Vorhersage, drei Minuten suchen, dann gemeinsam auflösen (alle sieben Infos sind zu finden). ${sag('Einzeln harmlos, zusammen ein Puzzle.')}`, 'Stoppuhr, Heft S. 18'],
    ['25–48', `<b>4.2 Das Passwort-Labor.</b> Allein Vorhersage ankreuzen, dann auflösen: Nur die beiden langen Wortketten sind sehr schwer zu knacken. Danach würfeln und Übungs-Sätze vorlesen.`, 'Würfel, Heft S. 19'],
    ['48–70', `<b>4.3 Komische Nachrichten.</b> Paare malen aus, dann gemeinsam besprechen: Ab welcher Nachricht wird es komisch? Die vier Schritte und die Telefonnummern zeigen. ${sag('Du bist nie schuld. Erwachsene, die so etwas tun, sind schuld.')}`, 'Heft S. 20'],
    ['70–88', `<b>4.4 Augen-Pause und Netz-Pakt.</b> Sie leiten die Augen-Pause an; dann kreuzt jeder drei Punkte an.`, 'Heft S. 21'],
    ['88–100', `<b>Kapitel-Check.</b> In zwei Wochen: zwei Minuten Rückblick auf den Netz-Pakt.`, 'Heft S. 21'],
  ])}
  <div class="box" ${kap(4)}><b>Wenn die Zeit knapp ist.</b> Das Würfeln im Passwort-Labor weglassen; die Augen-Pause kürzen.</div>
  <div class="box warn"><b>Darauf achten.</b> Bei 4.3 kann ein Schüler betroffen sein. Wenn sich jemand anvertraut: zuhören, keine Vorwürfe, keine Geheimhaltung versprechen, Beweise nicht weiterleiten lassen, SePAS und Direktion informieren. Die BEE SECURE Helpline berät auch Lehrpersonen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Datenspuren: Viele einzelne Angaben lassen sich zu einem Profil verbinden; das Thema Privatsphäre ist Teil der Medienkompetenz-Angebote von BEE SECURE. · Passwörter: Länge ist wichtiger als Sonderzeichen; Passphrasen aus mehreren zufälligen Wörtern werden heute empfohlen (z. B. NIST SP 800-63B). · Cybergrooming: typische Muster sind Schmeicheln, Geschenke, Geheimhaltung, Wechsel in private Kanäle, Bitte um Bilder. · 20-20-20-Regel: Empfehlung von Augenärzten gegen Ermüdung der Augen am Bildschirm.</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${VIDEOS.map(videoBox).join('')}</div>
  `;
}

// ---------------------------------------------------------------- Ausgabe
await ausgeben(ZIEL, [
  ['Kompass-07-Netz-Heft', 'Kompass #07 Netz · Heft', HEFT_CSS + NETZ_CSS, heft()],
  ['Kompass-07-Netz-Karten', 'Kompass #07 Netz · Karten', KARTEN_CSS, karten()],
  ['Kompass-07-Netz-Lehrer', 'Kompass #07 Netz · Ablauf', LEHRER_CSS, lehrer(), lehrerFuss('Kompass #07 · Netz · für Lehrpersonen')],
]);
