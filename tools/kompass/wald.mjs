// KOMPASS EXTRA „Achtsam im Wald“: eine Stunde (60 Min) draußen mit Natur-Challenges – Ablauf, Wald-Pass, Challenge-Karten,
// Schülerblatt. Aufbau nach Joseph Cornells „Flow Learning“ (Begeisterung wecken – Wahrnehmung schärfen – unmittelbar
// erfahren – teilen). Auftrag 1.12.2026.
//   node tools/kompass/wald.mjs [<zielordner>]        (Standard: offline/kompass)
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';

const HIER = dirname(fileURLToPath(import.meta.url));
const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const require = createRequire(join(HIER, '..', '..', 'package.json'));
const { chromium } = require('playwright');
const PEEPS = JSON.parse(readFileSync(join(HIER, 'peeps-ich.json'), 'utf8'));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const schrift = (d) => pathToFileURL(join(HIER, 'schrift', d)).href;
const peep = (k, h) => `<div class="peep" style="height:${h}mm">${PEEPS[k]}</div>`;

// ---------------------------------------------------------------- Inhalte
const EULEN = [
  ['Ein Baum kann über 300 Jahre alt werden.', true],
  ['Moos wächst immer nur auf der Nordseite eines Baumes.', false],
  ['Bäume können über ihre Wurzeln und Pilze miteinander verbunden sein.', true],
  ['Zecken lassen sich von den Bäumen fallen.', false],
  ['Im Sommer ist es im Wald kühler als in der Stadt.', true],
  ['Fliegenpilze kann man essen, wenn man sie lange kocht.', false],
  ['Bäume nehmen Kohlendioxid auf und geben Sauerstoff ab.', true],
  ['Die Buche ist ein Nadelbaum.', false],
  ['Füchse leben auch in Luxemburg.', true],
  ['Nach einer Zeit im Wald sind viele Menschen messbar weniger gestresst.', true],
];

const CHALLENGES = [
  { e: '🎨', t: 'Farb-Jagd', kurz: 'Findet Dinge in sechs Farben.', farben: ['#6b4a2b', '#3f8f3a', '#e0b62c', '#b8412c', '#8d949c', '#f3efe6'],
    schritte: ['Sucht am Boden Dinge in allen sechs Farben der Karte.', 'Nehmt nur, was schon am Boden liegt. Nichts abreißen!', 'Legt die Dinge auf die Farbfelder und zeigt sie eurer Lehrperson.', 'Danach bringt ihr alles zurück in den Wald.'], profi: 'Profi: Findet zwei verschiedene Grüntöne.' },
  { e: '🌳', t: 'Finde deinen Baum', kurz: 'Blind einen Baum kennenlernen und wiederfinden.',
    schritte: ['Zu zweit. A schließt die Augen oder trägt ein Tuch.', 'B führt A langsam und sicher zu einem Baum.', 'A ertastet den Baum: Rinde, Dicke, Wurzeln, Äste. Ca. 1 Minute.', 'B führt A auf einem Umweg zurück. A öffnet die Augen und sucht den Baum.', 'Dann tauscht ihr.'], profi: 'Profi: B führt nur mit Worten, ohne anzufassen.' },
  { e: '📷', t: 'Das Kamera-Spiel', kurz: 'Ein Mensch ist die Kamera.',
    schritte: ['Zu zweit. A ist die Kamera und hält die Augen zu.', 'B ist der Fotograf, führt A zu einem schönen Motiv und richtet den Kopf aus.', 'B tippt A auf die Schulter: A öffnet die Augen 3 Sekunden, dann wieder zu. Klick!', 'Drei Fotos, dann tauscht ihr.', 'Sagt euch: Welches Foto war das schönste?'], profi: 'Profi: Ein Foto ganz nah, eins ganz weit.' },
  { e: '✋', t: 'Fühl-Rätsel', kurz: 'Mit geschlossenen Augen erraten, was du fühlst.',
    schritte: ['Einer im Team schließt die Augen und streckt die Hände aus.', 'Die anderen legen nacheinander drei Dinge vom Waldboden hinein.', 'Fühlen, beschreiben, raten: Was ist das?', 'Jeder kommt einmal dran.'], profi: 'Profi: Erratet, von welchem Baum ein Blatt ist.' },
  { e: '🐾', t: 'Tierspuren', kurz: 'Findet drei Spuren von Tieren.',
    schritte: ['Sucht Zeichen, dass hier Tiere waren: angeknabberte Zapfen oder Nüsse, Federn, Löcher im Boden oder im Baum, Fußabdrücke im Matsch, Spinnennetze.', 'Zeigt eure drei Spuren eurer Lehrperson.', 'Nicht anfassen: Kot, tote Tiere, Pilze.'], profi: 'Profi: Ratet, welches Tier es war.' },
  { e: '🧍', t: 'Baum-Balance', kurz: 'Steht wie ein Baum, ganz ruhig.',
    schritte: ['Alle stellen sich auf ein Bein. Der andere Fuß liegt am Knöchel oder am Knie.', 'Die Arme sind Äste, sie gehen langsam nach oben.', 'Atmet ruhig und schaut auf einen festen Punkt.', 'Haltet 30 Sekunden. Wer wackelt, beginnt einfach neu.'], profi: 'Profi: 20 Sekunden mit geschlossenen Augen.' },
  { e: '🙂', t: 'Wald-Gesicht', kurz: 'Legt ein Gesicht aus Naturmaterial.',
    schritte: ['Legt auf dem Boden ein großes Gesicht aus Blättern, Ästen, Steinen und Zapfen.', 'Das Gesicht zeigt, wie sich euer Team gerade fühlt.', 'Gebt dem Gesicht einen Namen.', 'Zeigt es eurer Lehrperson und lasst es liegen.'], profi: 'Profi: Das Gesicht bekommt Haare und einen Hut.' },
  { e: '👃', t: 'Riech-Probe', kurz: 'Findet drei verschiedene Wald-Gerüche.',
    schritte: ['Riecht an Erde, Moos, Rinde und an Laub vom Boden.', 'Zerreibt ein trockenes Blatt zwischen den Fingern und riecht daran.', 'Findet drei Gerüche, die ganz verschieden sind. Wie würdet ihr sie nennen?', 'Nichts in den Mund nehmen, keine Pilze anfassen.'], profi: 'Profi: Findet einen Geruch, der euch an etwas erinnert.' },
];

const BEMERKT = [['🐦', 'Vogel'], ['🍃', 'Wind'], ['🍂', 'Blatt fällt'], ['🐜', 'Insekt'], ['☀️', 'Sonne'], ['👃', 'Geruch'], ['🐿️', 'Tier'], ['🤫', 'Stille'], ['💭', 'Gedanken'], ['💓', 'mein Herz'], ['🌧️', 'Regen'], ['✈️', 'Flugzeug']];

const STILLER_PLATZ = [
  'Such dir einen Platz, von dem aus du mich noch sehen kannst. Setz dich hin, allein.',
  'Für die nächsten fünf Minuten sprichst du nicht. Du musst nichts tun, nur da sein.',
  'Atme ein paarmal ruhig ein und aus. Lass die Schultern sinken.',
  'Hör hin: Was hörst du ganz nah? Was ganz weit weg?',
  'Schau dich um, ohne dich zu bewegen: Was bewegt sich? Was ist ganz still?',
  'Spür den Boden unter dir. Ist er hart, weich, kalt, feucht?',
  'Wenn deine Gedanken wandern, ist das normal. Hol sie einfach wieder zurück zu den Geräuschen.',
  'Wenn ich pfeife, kommst du langsam und leise zurück.',
];

// ---------------------------------------------------------------- Stil
const CSS = `
@font-face { font-family: 'Atkinson'; src: url('${schrift('atkinson-regular.ttf')}'); font-weight: 400; }
@font-face { font-family: 'Atkinson'; src: url('${schrift('atkinson-bold.ttf')}'); font-weight: 700; }
@font-face { font-family: 'Atkinson'; src: url('${schrift('atkinson-italic.ttf')}'); font-weight: 400; font-style: italic; }
@font-face { font-family: 'Bricolage'; src: url('${schrift('bricolage-500.ttf')}'); font-weight: 500; }
@font-face { font-family: 'Bricolage'; src: url('${schrift('bricolage-700.ttf')}'); font-weight: 700; }
:root { --k: #2e7d4f; --kz: #e3f1e7; --km: #a8d5b6; --erde: #8a5a2b; --erdez: #f3e8da; --tinte: #1b2233; --leise: #5b6474; --linie: #c9d0da; --warn: #fdf0d8; }
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font-family: 'Atkinson', 'Noto Color Emoji', sans-serif; font-size: 10.5pt; line-height: 1.4; color: var(--tinte); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
h1, h2, h3, h4 { font-family: 'Bricolage', 'Atkinson', sans-serif; font-weight: 700; margin: 0; line-height: 1.12; }
p { margin: 0; }
.e { font-family: 'Noto Color Emoji'; font-style: normal; }
.peep svg { height: 100%; width: auto; display: block; }
.peep { display: flex; justify-content: center; }
.seite { width: 210mm; height: 297mm; padding: 10mm 13mm 13mm; position: relative; overflow: hidden; display: flex; flex-direction: column; gap: 3mm; break-after: page; }
.kopf { display: flex; justify-content: space-between; font: 700 8pt 'Bricolage'; letter-spacing: .1em; text-transform: uppercase; color: var(--leise); flex: none; }
.kopf b { color: var(--k); }
.fuss { position: absolute; left: 13mm; right: 13mm; bottom: 6mm; display: flex; justify-content: space-between; font-size: 8pt; color: var(--leise); }
.band { margin: -10mm -13mm 0; padding: 12mm 13mm 8mm; background: var(--k); color: #fff; position: relative; overflow: hidden; flex: none; }
.band::before { content: ""; position: absolute; right: -25mm; top: -35mm; width: 120mm; height: 120mm; border-radius: 50%; background: var(--km); opacity: .22; }
.band .kicker { font: 700 9pt 'Bricolage'; letter-spacing: .16em; text-transform: uppercase; opacity: .85; position: relative; }
.band h1 { font-size: 34pt; margin-top: 2mm; position: relative; }
.band p { font-size: 12pt; max-width: 120mm; margin-top: 2mm; position: relative; }
.band .bp { position: absolute; right: 14mm; bottom: -2mm; display: flex; gap: 2mm; align-items: flex-end; }
h2 { font-size: 14pt; color: var(--k); }
h3 { font-size: 11.5pt; color: var(--k); }
.zwei { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.box { background: var(--kz); border-radius: 3mm; padding: 2.5mm 3.5mm; flex: none; }
.box.warn { background: var(--warn); }
.box.erde { background: var(--erdez); }
.box.grau { background: #f3f5f8; font-size: 9.5pt; }
ul { margin: .5mm 0 0; padding-left: 4.5mm; } li { margin: .3mm 0; }
.flow { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm; flex: none; }
.flow div { border-radius: 3mm; padding: 2.5mm; display: grid; gap: .8mm; background: var(--kz); font-size: 9.5pt; }
.flow b { font: 700 10.5pt 'Bricolage'; color: var(--k); }
.flow .n { font: 700 16pt/1 'Bricolage'; color: var(--km); }
table { width: 100%; border-collapse: collapse; flex: none; }
th { text-align: left; font: 700 8pt 'Bricolage'; letter-spacing: .06em; text-transform: uppercase; color: var(--k); border-bottom: 0.5mm solid var(--k); padding: 1mm 1.5mm; }
td { vertical-align: top; border-bottom: 0.3mm solid var(--linie); padding: 2mm 1.5mm; font-size: 10.3pt; }
td.zeit { font-weight: 700; color: var(--k); white-space: nowrap; width: 15mm; font-variant-numeric: tabular-nums; }
td.mat { width: 34mm; font-size: 9pt; color: var(--leise); }
td .sag { display: block; margin-top: .8mm; font-style: italic; color: var(--k); }
.eulen { display: grid; grid-template-columns: 1fr auto; gap: 0 3mm; font-size: 9.6pt; }
.eulen span { border-bottom: 0.3mm solid var(--linie); padding: 1mm 0; }
.eulen .w { font-weight: 700; } .eulen .w.ja { color: var(--k); } .eulen .w.nein { color: #b8412c; }
ol.text { margin: 0; padding-left: 5mm; font-size: 10pt; } ol.text li { margin: .6mm 0; }
/* Wald-Pass */
.pass-kopf { display: grid; grid-template-columns: 1fr 70mm; gap: 4mm; align-items: end; flex: none; }
.pass-kopf h1 { font-size: 30pt; color: var(--k); }
.team { font-size: 11pt; color: var(--leise); display: grid; gap: 1mm; }
.team .l { border-bottom: 0.4mm solid var(--linie); height: 9mm; }
.kacheln { display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; gap: 3mm; flex: 1 1 auto; }
.kachel { border: 0.5mm solid var(--km); border-radius: 4mm; padding: 3mm 3.5mm; display: grid; grid-template-columns: 14mm 1fr 18mm; gap: 2.5mm; align-items: center; }
.kachel .ke { font-family: 'Noto Color Emoji'; font-size: 24pt; text-align: center; }
.kachel h3 { font-size: 13pt; color: var(--tinte); }
.kachel p { font-size: 10pt; color: var(--leise); margin-top: .5mm; }
.kachel .nr { font: 700 8pt 'Bricolage'; color: var(--k); letter-spacing: .08em; }
.stempel { width: 18mm; height: 18mm; border-radius: 50%; border: 0.5mm dashed var(--k); display: grid; place-items: center; font-size: 7pt; color: var(--leise); text-align: center; line-height: 1.1; }
.ziel { background: var(--k); color: #fff; border-radius: 4mm; padding: 3mm 4mm; display: flex; align-items: center; gap: 4mm; font-size: 11.5pt; flex: none; }
.ziel .e { font-size: 22pt; }
/* Karten */
.kartenbogen { width: 210mm; height: 297mm; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; break-after: page; }
.ck { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 7mm 7mm 6mm; display: flex; flex-direction: column; gap: 2mm; overflow: hidden; }
.ck:nth-child(2n) { border-right: 0; } .ck:nth-child(n+3) { border-bottom: 0; }
.ck-kopf { display: flex; align-items: center; gap: 3mm; }
.ck-kopf .ke { font-family: 'Noto Color Emoji'; font-size: 26pt; line-height: 1; }
.ck-kopf .nr { font: 700 8pt 'Bricolage'; color: var(--k); letter-spacing: .1em; text-transform: uppercase; }
.ck h2 { font-size: 17pt; color: var(--tinte); }
.ck ol { margin: 0; padding-left: 5.5mm; font-size: 12.5pt; line-height: 1.35; display: grid; gap: 2mm; }
.ck .profi { margin-top: auto; background: var(--erdez); color: var(--erde); border-radius: 2.5mm; padding: 2.5mm 3.5mm; font-size: 11pt; font-weight: 700; }
.farben { display: grid; grid-template-columns: repeat(6, 1fr); gap: 1.5mm; }
.farben i { height: 11mm; border-radius: 2mm; border: 0.3mm solid #c9d0da; }
/* Schülerblatt */
.stimmung { display: flex; align-items: center; gap: 4mm; font-size: 11pt; flex: none; }
.stimmung b { color: var(--k); font-family: 'Bricolage'; min-width: 38mm; }
.stimmung .e { font-size: 17pt; letter-spacing: 2mm; white-space: nowrap; }
.geraeusch { flex: 1 1 auto; min-height: 0; display: flex; justify-content: center; align-items: center; }
.bemerkt { display: grid; grid-template-columns: repeat(6, 1fr); gap: 2mm; flex: none; }
.bemerkt span { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 1.5mm; display: grid; justify-items: center; font-size: 9pt; font-weight: 700; }
.bemerkt .e { font-size: 16pt; }
.schatz { border: 0.5mm dashed var(--km); border-radius: 3.5mm; height: 30mm; padding: 2.5mm 3.5mm; font-size: 10pt; color: var(--leise); flex: none; }
`;

const fuss = (n) => `<div class="fuss"><span>Kompass Extra · Achtsam im Wald</span><span>${n}</span></div>`;

function geraeuschKarte() {
  let s = '<svg viewBox="0 0 120 120" width="100%" height="100%">';
  for (const [r, o] of [[56, 0.35], [40, 0.5], [24, 0.7]]) s += `<circle cx="60" cy="60" r="${r}" fill="none" stroke="#a8d5b6" stroke-width="0.5" stroke-dasharray="1.5 1.5" opacity="${o}"/>`;
  s += '<text x="60" y="6.5" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="3.4" fill="#5b6474">vorne</text><text x="60" y="117" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="3.4" fill="#5b6474">hinten</text>';
  s += '<text x="3" y="61" font-family="Bricolage" font-weight="700" font-size="3.4" fill="#5b6474">links</text><text x="117" y="61" text-anchor="end" font-family="Bricolage" font-weight="700" font-size="3.4" fill="#5b6474">rechts</text>';
  s += '<circle cx="60" cy="60" r="7" fill="#e3f1e7" stroke="#2e7d4f" stroke-width="0.7"/><text x="60" y="61.3" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="3.6" fill="#2e7d4f">ICH</text>';
  s += '<text x="60" y="38.5" text-anchor="middle" font-family="Atkinson" font-size="2.6" fill="#8f9a94">nah</text><text x="60" y="22.5" text-anchor="middle" font-family="Atkinson" font-size="2.6" fill="#8f9a94">mittel</text><text x="60" y="8" text-anchor="middle" font-family="Atkinson" font-size="2.6" fill="#8f9a94"></text><text x="86" y="16" font-family="Atkinson" font-size="2.6" fill="#8f9a94">weit weg</text>';
  return s + '</svg>';
}

function pdfInhalt() {
  const s = [];
  // ---------- Seite 1: Überblick
  s.push(`<section class="seite">
    <div class="band"><div class="kicker">Kompass Extra · eine Stunde draußen</div><h1>Achtsam im Wald</h1><p>Natur-Challenges für die Klasse: rennen, lauschen, tasten, still werden. Die Schüler üben, mit allen Sinnen im Moment zu sein, ohne Handy und ohne Leistungsdruck.</p>
      <div class="bp">${peep('u-finn', 40)}${peep('k1-leise', 30)}</div></div>
    <div class="zwei" style="grid-template-columns:1.15fr 1fr">
      <div style="display:grid;gap:2mm;align-content:start"><h2>Ziel</h2><p>Die Schüler erleben, wie es sich anfühlt, wirklich hinzuschauen, hinzuhören und still zu werden. Sie merken, dass Natur und Ruhe ihnen guttun können, und lernen einfache Wege, im Alltag kurz „runterzufahren“.</p>
        <h2 style="margin-top:2mm">Material</h2><ul><li>Wald-Pass (S. 4), einer pro Team, auf festem Papier oder in einer Klarsichthülle, dazu ein Stift</li><li>Challenge-Karten (S. 5–6), ein Satz pro Team, am besten laminiert</li><li>Schülerblatt „Meine Sinne im Wald“ (S. 7) und eine Unterlage pro Schüler</li><li>Tücher als Augenbinden (eines pro Paar), eine Pfeife</li><li>Erste-Hilfe-Set, Zeckenkarte oder -pinzette, Liste mit Notfallnummern</li><li>Stempel oder Sticker für den Pass (oder Sie unterschreiben)</li></ul></div>
      <div style="display:grid;gap:2.5mm;align-content:start">
        <div class="box warn"><h3 style="color:#a35f00">Sicherheit</h3><ul><li>Vorher das Gebiet abgehen und Grenzen festlegen (Weg, Bach, Lichtung).</li><li>Pfiff-Signal: einmal = still sein, dreimal = alle sofort zum Treffpunkt.</li><li>Teams bleiben in Ruf- und Sichtweite, niemand geht allein.</li><li>Lange Hosen, feste Schuhe; nach der Stunde auf Zecken absuchen (Hinweis an die Eltern).</li><li>Nichts essen, keine Pilze anfassen, nichts Lebendiges abreißen.</li><li>Allergien (Insektenstiche) vorher klären. Bei Sturm oder Gewitter nicht in den Wald.</li></ul></div>
        <div class="box"><h3>Handys</h3><p>Handys bleiben im Rucksack, auf lautlos. Das ist Teil der Übung: eine Stunde ohne Bildschirm.</p></div>
      </div>
    </div>
    <h2>Die Stunde in vier Stufen</h2>
    <div class="flow">
      <div><span class="n">1</span><b>Begeisterung wecken</b>Spiel „Eulen und Krähen“: rennen, lachen, Energie loswerden.</div>
      <div><span class="n">2</span><b>Wahrnehmung schärfen</b>Geräusche-Karte: still sitzen, hinhören.</div>
      <div><span class="n">3</span><b>Unmittelbar erfahren</b>Wald-Challenges in Teams, dann der stille Platz.</div>
      <div><span class="n">4</span><b>Teilen</b>Abschlusskreis mit „Mein Wald-Schatz“.</div>
    </div>
    <p style="font-size:9.5pt;color:var(--leise)">Die vier Stufen folgen dem „Flow Learning“ von Joseph Cornell: erst Energie und Spaß, dann ruhiger werden, dann eigene Erfahrungen, dann miteinander teilen. So bleiben auch unruhige Gruppen dabei.</p>
    ${fuss(1)}</section>`);

  // ---------- Seite 2: Ablauf
  s.push(`<section class="seite"><div class="kopf"><span><b>Ablauf</b> · 60 Minuten</span><span>Kompass Extra · Achtsam im Wald</span></div>
    <table><thead><tr><th>Zeit</th><th>Was passiert</th><th>Material</th></tr></thead><tbody>
      <tr><td class="zeit">0–5</td><td><b>Ankommen am Treffpunkt.</b> Regeln und Pfiff-Signal erklären, Grenzen zeigen. Jeder kreist auf dem Schülerblatt seine Stimmung „vorher“ ein. Teams zu 3–4 bilden.
        <span class="sag">„Heute geht es nicht ums Gewinnen. Es geht darum, den Wald wirklich zu bemerken.“</span></td><td class="mat">Schülerblatt, Pfeife</td></tr>
      <tr><td class="zeit">5–12</td><td><b>Stufe 1: Eulen und Krähen.</b> Zwei Reihen stehen sich gegenüber, ca. 1,5 m Abstand: die Eulen und die Krähen. Hinter jeder Reihe, ca. 10 m entfernt, liegt ihr sicheres Ziel (Baum, Weg, Jacke). Sie lesen einen Satz vor. Ist er <b>wahr</b>, jagen die Eulen die Krähen; ist er <b>falsch</b>, jagen die Krähen die Eulen. Wer gefangen wird, wechselt das Team. 6–8 Runden.</td><td class="mat">Sätze unten</td></tr>
      <tr><td class="zeit">12–20</td><td><b>Stufe 2: Geräusche-Karte.</b> Alle setzen sich mit etwas Abstand hin. 3 Minuten Augen zu oder Blick auf den Boden, absolut still. Jedes Geräusch wird als kleines Zeichen auf die Karte gemalt, dort, wo es herkommt: nah, mittel oder weit weg. Danach 2 Minuten zu zweit vergleichen: Wer hat mehr gehört? Was war das leiseste Geräusch?</td><td class="mat">Schülerblatt, Unterlage</td></tr>
      <tr><td class="zeit">20–42</td><td><b>Stufe 3: Wald-Challenges.</b> Jedes Team bekommt Pass und Karten. In 20 Minuten so viele Challenges wie möglich, Ziel: mindestens fünf. Für jede geschaffte Challenge kommt ein Team zu Ihnen und zeigt sie (z. B. die Farb-Jagd, die Spuren, das Wald-Gesicht); dafür gibt es Stempel oder Unterschrift. Sie bleiben am Treffpunkt oder gehen herum.
        <span class="sag">„Langsam ist erlaubt. Wer rennt, verpasst den Wald.“</span></td><td class="mat">Wald-Pass, Karten, Tücher</td></tr>
      <tr><td class="zeit">42–50</td><td><b>Mein stiller Platz.</b> Jeder sucht sich einen Platz allein, in Sichtweite. Sie lesen die Anleitung unten vor, dann 5 Minuten Stille. Ein Pfiff holt alle zurück. Auf dem Schülerblatt einkreisen, was man bemerkt hat.</td><td class="mat">Text unten, Schülerblatt</td></tr>
      <tr><td class="zeit">50–60</td><td><b>Stufe 4: Abschlusskreis.</b> Jeder bringt einen kleinen „Wald-Schatz“ mit, der schon am Boden lag. Reihum: den Schatz zeigen und ein Wort sagen, warum. Dann Stimmung „nachher“ einkreisen und vergleichen: Hat sich etwas verändert? Teams mit fünf Stempeln sind Wald-Profis. Zum Schluss: alle Schätze zurück in den Wald.
        <span class="sag">„Was davon könnt ihr auch zu Hause machen? Kurz rausgehen, still hinhören, tief atmen.“</span></td><td class="mat">Schülerblatt</td></tr>
    </tbody></table>
    <div class="box grau"><b>Hintergrund für Sie.</b> Aufbau nach Joseph Cornells „Flow Learning“ (Joseph Cornell: <i>Mit Kindern die Natur erleben</i>; Sharing Nature): 1 Begeisterung wecken, 2 Wahrnehmung schärfen, 3 unmittelbar erfahren, 4 teilen. „Eulen und Krähen“, „Finde deinen Baum“, „Kamera-Spiel“ und der „stille Platz“ (Sit Spot) sind klassische Spiele aus diesem Ansatz. · Achtsamkeit heißt: absichtlich und ohne zu bewerten im gegenwärtigen Moment sein (Jon Kabat-Zinn). · Zeit im Wald senkt bei vielen Menschen Stresswerte wie Puls und Cortisol; untersucht unter dem japanischen Begriff Shinrin-yoku, „Waldbaden“ (u. a. Bum-Jin Park und Kollegen, 2010). · Die Stimmung vorher und nachher macht den Schülern den Effekt selbst sichtbar.</div>
    <div class="zwei" style="flex:1;align-items:end;grid-template-columns:1fr 1fr 1fr 1fr">${peep('u-jana', 30)}${peep('u-yusuf', 32)}${peep('k2-kopf', 24)}${peep('u-sami', 32)}</div>
    ${fuss(2)}</section>`);

  // ---------- Seite 3: Varianten & Hintergrund
  s.push(`<section class="seite"><div class="kopf"><span><b>Zum Vorlesen, Tipps und Hintergrund</b></span><span>Kompass Extra · Achtsam im Wald</span></div>
    <div class="zwei" style="grid-template-columns:1.1fr 1fr">
      <div class="box erde"><h3 style="color:var(--erde)">Sätze für Eulen und Krähen</h3><div class="eulen">${EULEN.map(([t, w]) => `<span>${esc(t)}</span><span class="w ${w ? 'ja' : 'nein'}">${w ? 'wahr' : 'falsch'}</span>`).join('')}</div>
        <p style="font-size:8.8pt;margin-top:1.5mm;color:var(--leise)">Nach jeder Runde kurz auflösen. Beim Fliegenpilz und bei den Zecken lohnt ein Satz zur Sicherheit.</p></div>
      <div class="box"><h3>Anleitung „Mein stiller Platz“ zum Vorlesen</h3><ol class="text">${STILLER_PLATZ.map((z) => `<li>${esc(z)}</li>`).join('')}</ol></div>
    </div>
    <div class="zwei">
      <div class="box"><h3>Wenn die Gruppe sehr unruhig ist</h3><ul><li>Eulen und Krähen länger spielen; erst ruhig werden, wenn die Energie raus ist.</li><li>Geräusche-Karte mit 2 statt 3 Minuten; wer es schafft, ganz still zu sein, darf beim nächsten Spiel Schiedsrichter sein.</li><li>Challenges mit festen Paaren und klarem Zeitsignal (Pfiff nach 10 Minuten: Zwischenstand).</li><li>Stiller Platz erst mit 2 Minuten üben, dann verlängern.</li></ul></div>
      <div class="box"><h3>Wenn es regnet</h3><ul><li>Kurz bleibt schön: Regen hören ist eine eigene Geräusche-Karte.</li><li>Challenges, die gut im Regen gehen: Baum-Balance, Tierspuren, Riech-Probe (riecht nach Regen besonders stark), Finde deinen Baum.</li><li>Unterlagen in Klarsichthüllen, Stifte statt Füller.</li><li>Bei Gewitter oder Sturm: nicht in den Wald, die Stunde im Schulhof mit Bäumen machen.</li></ul></div>
    </div>
    <div class="zwei">
      <div class="box"><h3>Was Sie beobachten können</h3><ul><li>Wer wird in der stillen Phase ruhig, wer braucht Bewegung?</li><li>Wie gehen die Paare beim blinden Führen miteinander um? Wer führt vorsichtig?</li><li>Welche Stimmung zeigen die Wald-Gesichter der Teams?</li></ul><p style="margin-top:1.5mm;font-size:9.5pt">Gute Anknüpfung an Kompass #01 Kapitel 1: Wer ist eher leise und holt sich draußen Energie? Der Wohlfühlort kann ein Platz im Wald sein.</p></div>
      <div class="box warn"><h3 style="color:#a35f00">Für Schüler, denen Stille schwerfällt</h3><p>Stille kann für manche unangenehm sein, zum Beispiel wenn viele Gedanken kommen. Augen dürfen immer offen bleiben. Wer es nicht aushält, darf leise etwas tun (Blätter sammeln, einen Stein anschauen). Sprechen Sie Schüler, die sichtbar belastet wirken, danach allein an.</p></div>
    </div>
    ${fuss(3)}</section>`);

  // ---------- Seite 4: Wald-Pass
  s.push(`<section class="seite"><div class="kopf"><span><b>Wald-Pass</b> · einer pro Team</span><span>Kompass Extra · Achtsam im Wald</span></div>
    <div class="pass-kopf"><div><h1>Wald-Pass</h1><p style="font-size:11.5pt">Schafft so viele Challenges wie möglich. Zeigt jede eurer Lehrperson und holt euch einen Stempel.</p></div>
      <div class="team"><span>Team-Name</span><span class="l"></span><span>Wir sind</span><span class="l"></span></div></div>
    <div class="kacheln">${CHALLENGES.map((c, i) => `<div class="kachel"><span class="ke">${c.e}</span><div><span class="nr">CHALLENGE ${i + 1}</span><h3>${esc(c.t)}</h3><p>${esc(c.kurz)}</p></div><span class="stempel">Stempel</span></div>`).join('')}</div>
    <div class="ziel"><span class="e">🏅</span><span><b>Ab 5 Stempeln seid ihr Wald-Profis.</b> Regeln: zusammenbleiben, leise sein, nichts Lebendiges abreißen, beim Pfiff zum Treffpunkt.</span></div>
    ${fuss(4)}</section>`);

  // ---------- Seiten 5–6: Challenge-Karten
  const karte = (c, i) => `<div class="ck"><div class="ck-kopf"><span class="ke">${c.e}</span><div><span class="nr">Challenge ${i + 1}</span><h2>${esc(c.t)}</h2></div></div>
    ${c.farben ? `<div class="farben">${c.farben.map((f) => `<i style="background:${f}"></i>`).join('')}</div>` : ''}
    <ol>${c.schritte.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><div class="profi">⭐ ${esc(c.profi)}</div></div>`;
  s.push(`<section class="kartenbogen">${CHALLENGES.slice(0, 4).map(karte).join('')}</section>`);
  s.push(`<section class="kartenbogen">${CHALLENGES.slice(4).map((c, i) => karte(c, i + 4)).join('')}</section>`);

  // ---------- Seite 7: Schülerblatt
  s.push(`<section class="seite"><div class="kopf"><span><b>Meine Sinne im Wald</b> · für jeden</span><span>Name: ____________________</span></div>
    <div class="stimmung"><b>Wie geht’s dir jetzt? (vorher)</b><span class="e">😫 😕 😐 🙂 😄</span><span style="font-size:9.5pt;color:var(--leise)">Kreis ein Gesicht ein.</span></div>
    <h2>Meine Geräusche-Karte</h2>
    <p>Du sitzt in der Mitte. Augen zu, drei Minuten still. Mal jedes Geräusch als kleines Zeichen auf die Karte: dort, wo es herkommt. Nah ist innen, weit weg ist außen.</p>
    <div class="geraeusch"><div style="width:112mm;height:112mm">${geraeuschKarte()}</div></div>
    <div class="stimmung" style="gap:3mm"><b>So viele Geräusche:</b><span style="display:inline-block;width:16mm;height:9mm;border:0.45mm solid var(--k);border-radius:2mm"></span><span style="font-size:9.5pt;color:var(--leise)">Das leiseste war:</span><span style="flex:1;border-bottom:0.3mm solid var(--linie);height:7mm"></span></div>
    <h2>Mein stiller Platz: Das habe ich bemerkt</h2>
    <div class="bemerkt">${BEMERKT.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div class="schatz"><b style="color:var(--k)">Mein Wald-Schatz:</b> Mal ihn hier hin.</div>
    <div class="stimmung"><b>Wie geht’s dir jetzt? (nachher)</b><span class="e">😫 😕 😐 🙂 😄</span><span style="font-size:9.5pt;color:var(--leise)">Hat sich etwas verändert?</span></div>
    ${fuss(7)}</section>`);
  return s.join('\n');
}

mkdirSync(ZIEL, { recursive: true });
const TMP = join(tmpdir(), 'kompass-wald');
mkdirSync(TMP, { recursive: true });
const html = join(TMP, 'wald.html');
writeFileSync(html, `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Achtsam im Wald</title><style>${CSS}</style></head><body>${pdfInhalt()}</body></html>`);
const browser = await chromium.launch();
const p = await browser.newPage();
await p.goto(pathToFileURL(html).href, { waitUntil: 'load' });
await p.evaluate(() => document.fonts.ready);
const ziel = join(ZIEL, 'Kompass-Extra-Achtsam-im-Wald.pdf');
await p.pdf({ path: ziel, format: 'A4', printBackground: true, preferCSSPageSize: true });
await browser.close();
if (!process.env.KOMPASS_HTML) rmSync(TMP, { recursive: true, force: true });
console.log('→ ' + ziel);
