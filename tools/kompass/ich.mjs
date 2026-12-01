// KOMPASS #01 „Ich“, Stunden 1–4: Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
//   node tools/kompass/ich.mjs [<zielordner>]        (Standard: offline/kompass)
// Kompaktes Layout: jede Seite ist voll genutzt; Zeichenflächen nehmen den restlichen Platz der Seite ein.
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { FELDER, GEFUEHLE, BEDUERFNISSE, STAERKEN, WERTE, SITUATIONEN, INNERE_STIMMEN, STATIONEN, VIDEOS } from './ich-daten.mjs';

const HIER = dirname(fileURLToPath(import.meta.url));
const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const require = createRequire(join(HIER, '..', '..', 'package.json'));
const qrcode = require('qrcode-generator');
const { chromium } = require('playwright');

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const schrift = (d) => pathToFileURL(join(HIER, 'schrift', d)).href;

const BASIS = `
@font-face { font-family: 'Atkinson'; src: url('${schrift('atkinson-regular.ttf')}'); font-weight: 400; font-style: normal; }
@font-face { font-family: 'Atkinson'; src: url('${schrift('atkinson-bold.ttf')}'); font-weight: 700; font-style: normal; }
@font-face { font-family: 'Atkinson'; src: url('${schrift('atkinson-italic.ttf')}'); font-weight: 400; font-style: italic; }
@font-face { font-family: 'Bricolage'; src: url('${schrift('bricolage-500.ttf')}'); font-weight: 500; }
@font-face { font-family: 'Bricolage'; src: url('${schrift('bricolage-700.ttf')}'); font-weight: 700; }
:root {
  --tinte: #1d2420; --leise: #5a6560; --linie: #c3ccc6; --zart: #f1f4f2;
  --akzent: #1d6b58; --akzent-zart: #e1efe9;
  --stark: #6447ad; --stark-zart: #ebe5f7; --wert: #b65f17; --wert-zart: #fae6d3;
  --gelb: ${FELDER.gelb.farbe}; --gelb-zart: ${FELDER.gelb.zart}; --rot: ${FELDER.rot.farbe}; --rot-zart: ${FELDER.rot.zart};
  --blau: ${FELDER.blau.farbe}; --blau-zart: ${FELDER.blau.zart}; --gruen: ${FELDER.gruen.farbe}; --gruen-zart: ${FELDER.gruen.zart};
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font-family: 'Atkinson', 'Noto Color Emoji', sans-serif; font-size: 11.5pt; line-height: 1.38; color: var(--tinte); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
h1, h2, h3 { font-family: 'Bricolage', 'Atkinson', sans-serif; font-weight: 700; margin: 0; line-height: 1.12; }
p { margin: 0; }
.emo { font-family: 'Noto Color Emoji'; font-style: normal; }
`;

// ---------------------------------------------------------------- Bausteine fürs Heft
const zeilen = (n, h = 8.5) => `<div class="zeilen">${('<div class="zeile" style="height:' + h + 'mm"></div>').repeat(n)}</div>`;
const kopf = (rechts) => `<div class="kopf"><span>Kompass #01 · Ich</span><span>${rechts}</span></div>`;
const fuss = (n) => `<div class="fuss"><span>Du entscheidest, was du anderen zeigst.</span><span>${n}</span></div>`;
const seite = (rechts, n, inhalt, klasse = '') => `<section class="seite ${klasse}">${kopf(rechts)}${inhalt}${fuss(n)}</section>`;
const titel = (nr, t, unter = '') => `<div class="titel"><h2><span class="nr">${nr}</span>${esc(t)}</h2>${unter ? `<p class="unter">${unter}</p>` : ''}</div>`;
const punkte = (n = 5) => `<span class="punkte">${'<i></i>'.repeat(n)}</span>`;

const moodMeter = () => {
  const feld = (k) => `<div class="mm-feld" style="background:var(--${k}-zart);border-color:var(--${k})">
    <div class="mm-name" style="color:var(--${k})">${FELDER[k].name} · ${FELDER[k].lage}</div>
    <div class="mm-woerter">${GEFUEHLE.filter((g) => g.f === k).map((g) => `<span>${esc(g.w)}</span>`).join('')}</div></div>`;
  return `<div class="mm"><div class="mm-achse"><span>↑ oben: viel Energie</span><span>↓ unten: wenig Energie</span><span>← links: unangenehm</span><span>→ rechts: angenehm</span></div>
    <div class="mm-raster">${feld('rot')}${feld('gelb')}${feld('blau')}${feld('gruen')}</div></div>`;
};

const energiekurve = () => {
  const x0 = 16, x1 = 176, y0 = 4, y1 = 50, uhr = [7, 9, 11, 13, 15, 17, 19, 21, 23];
  const xs = (i) => x0 + (i * (x1 - x0)) / (uhr.length - 1);
  let g = '';
  for (let i = 0; i < uhr.length; i++) g += `<line x1="${xs(i)}" y1="${y0}" x2="${xs(i)}" y2="${y1}" stroke="#dfe5e1" stroke-width="0.3"/><text x="${xs(i)}" y="${y1 + 5}" font-size="3.4" text-anchor="middle" fill="#5a6560">${uhr[i]} Uhr</text>`;
  for (const [y, t] of [[y0, 'viel'], [(y0 + y1) / 2, 'mittel'], [y1, 'wenig']]) g += `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#dfe5e1" stroke-width="0.3"/><text x="${x0 - 2}" y="${y + 1.2}" font-size="3.4" text-anchor="end" fill="#5a6560">${t}</text>`;
  return `<svg class="kurve" viewBox="0 0 184 58" width="184mm" height="58mm">${g}
    <line x1="${x0}" y1="${y1}" x2="${x1}" y2="${y1}" stroke="#1d6b58" stroke-width="0.5"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="#1d6b58" stroke-width="0.5"/></svg>`;
};

const molekuel = () => {
  const cx = 92, cy = 55, pos = [0, 60, 120, 180, 240, 300].map((a) => [cx + 62 * Math.cos((a * Math.PI) / 180), cy + 37 * Math.sin((a * Math.PI) / 180)]);
  return `<svg class="molekuel" viewBox="0 0 184 110" width="184mm" height="104mm">
    ${pos.map(([x, y]) => `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#9fb3a9" stroke-width="0.6"/>`).join('')}
    ${pos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15.5" fill="#fff" stroke="#1d6b58" stroke-width="0.6"/>`).join('')}
    <circle cx="${cx}" cy="${cy}" r="19" fill="#e1efe9" stroke="#1d6b58" stroke-width="0.8"/>
    <text x="${cx}" y="${cy - 10}" font-size="4" text-anchor="middle" fill="#1d6b58" font-family="Bricolage" font-weight="700">ICH</text></svg>`;
};

const HEFT_CSS = `
@page { size: A4; margin: 0; }
.seite { width: 210mm; height: 297mm; padding: 10mm 13mm 13mm; position: relative; overflow: hidden; display: flex; flex-direction: column; gap: 3.6mm; break-after: page; }
.kopf { display: flex; justify-content: space-between; font: 700 8pt 'Bricolage'; letter-spacing: .1em; text-transform: uppercase; color: var(--akzent); border-bottom: 1.4px solid var(--akzent); padding-bottom: 1.6mm; flex: none; }
.fuss { position: absolute; left: 13mm; right: 13mm; bottom: 6.5mm; display: flex; justify-content: space-between; font-size: 8pt; color: var(--leise); }
.titel { display: grid; gap: 1mm; flex: none; }
h2 { font-size: 16.5pt; display: flex; gap: 2.5mm; align-items: baseline; }
h2 .nr { color: var(--akzent); font-size: 12pt; min-width: 6mm; }
.unter { color: var(--tinte); font-size: 11pt; }
.block { display: grid; gap: 2mm; flex: none; }
.auftrag { font-weight: 700; }
.leise { color: var(--leise); font-size: 10pt; }
.zeilen { display: grid; }
.zeile { border-bottom: 0.3mm solid var(--linie); }
.feld { border: 0.35mm solid var(--linie); border-radius: 2.5mm; padding: 2mm 3mm; }
.zeichnen { border: 0.45mm dashed #9fb3a9; border-radius: 3mm; flex: 1 1 auto; min-height: 30mm; position: relative; }
.zeichnen > .lab { position: absolute; top: 2mm; left: 3mm; right: 3mm; font-size: 9.5pt; color: var(--leise); }
.info { background: var(--akzent-zart); border-radius: 2.5mm; padding: 2.4mm 3.5mm; font-size: 10.5pt; }
.info b { color: var(--akzent); }
.zwei { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
.drei { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; }
.satz { display: flex; align-items: flex-end; gap: 1.5mm; font-size: 11.5pt; white-space: nowrap; }
.satz .l { flex: 1; border-bottom: 0.3mm solid var(--linie); height: 7mm; }
.punkte { display: inline-flex; gap: 1.2mm; vertical-align: middle; }
.punkte i { width: 3.6mm; height: 3.6mm; border: 0.35mm solid var(--akzent); border-radius: 50%; display: inline-block; }
/* Mood Meter */
.mm { display: flex; flex-direction: column; gap: 1.5mm; flex: 1 1 auto; }
.mm-achse { display: flex; gap: 5mm; font-size: 8.5pt; color: var(--leise); flex-wrap: wrap; }
.mm-raster { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 2mm; flex: 1 1 auto; }
.mm-feld { border: 0.5mm solid; border-radius: 3mm; padding: 2.5mm 3.5mm; }
.mm-name { font: 700 7.5pt 'Bricolage'; letter-spacing: .08em; text-transform: uppercase; margin-bottom: 1.5mm; }
.mm-woerter { display: flex; flex-wrap: wrap; gap: 2mm 5mm; font-size: 13pt; }
/* Skala */
.skala { display: grid; grid-template-columns: 1fr 58mm; gap: 2mm 4mm; align-items: center; }
.skala .aussage { font-size: 11pt; }
.skala .reihe { display: flex; align-items: center; justify-content: space-between; position: relative; }
.skala .reihe::before { content: ""; position: absolute; left: 2mm; right: 2mm; top: 50%; border-top: 0.35mm solid var(--linie); }
.skala .reihe i { width: 4.4mm; height: 4.4mm; border-radius: 50%; border: 0.4mm solid var(--akzent); background: #fff; position: relative; }
.skala .ende { display: flex; justify-content: space-between; font-size: 8pt; color: var(--leise); grid-column: 2; margin-top: -1mm; }
/* Energie */
.liste { display: grid; gap: 0; }
.liste .z { display: flex; align-items: flex-end; gap: 2mm; height: 8.5mm; border-bottom: 0.3mm solid var(--linie); justify-content: flex-end; padding-bottom: 1mm; }
.kopfzeile { font: 700 11pt 'Bricolage'; display: flex; align-items: center; gap: 2mm; }
.kopfzeile.plus { color: var(--gruen); } .kopfzeile.minus { color: var(--rot); }
.kugel { display: grid; grid-template-columns: auto 1fr; gap: 1mm 3mm; font-size: 10.5pt; }
.kugel b { color: var(--akzent); }
/* Beispiele */
.bsp { display: grid; grid-template-columns: auto auto 1fr; gap: 1mm 3mm; font-size: 11pt; align-items: baseline; }
.bsp .pf { color: var(--akzent); font-weight: 700; }
.schritte { margin: 0; padding-left: 5mm; display: grid; gap: .6mm; font-size: 11pt; }
/* Wochenprotokoll */
table.woche { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 9.5pt; }
table.woche th { font: 700 8.5pt 'Bricolage'; text-align: left; color: var(--akzent); padding: 1.5mm 1.5mm; border-bottom: 0.5mm solid var(--akzent); vertical-align: bottom; line-height: 1.15; }
table.woche td { border-bottom: 0.3mm solid var(--linie); border-right: 0.3mm solid var(--linie); height: 29mm; vertical-align: top; padding: 1.2mm 1.5mm; }
table.woche td:last-child { border-right: 0; }
table.woche td.tag { font: 700 11pt 'Bricolage'; color: var(--tinte); }
.farben { display: flex; gap: 1.4mm; margin-top: 1mm; }
.farben i { width: 5mm; height: 5mm; border-radius: 50%; border: 0.45mm solid; display: inline-block; }
.farben-kopf { display: flex; gap: 1.4mm; font-weight: 500; font-size: 6.5pt; color: var(--leise); text-transform: none; letter-spacing: 0; }
.farben-kopf span { width: 5mm; text-align: center; }
/* Stationen */
.st-kopf { display: flex; align-items: center; gap: 3mm; }
.st-b { width: 9mm; height: 9mm; border-radius: 50%; background: var(--akzent); color: #fff; display: grid; place-items: center; font: 700 13pt 'Bricolage'; flex: none; }
.st-kopf h2 { font-size: 15pt; }
.checks { display: flex; gap: 5mm; font-size: 11pt; }
.checks span::before { content: ""; display: inline-block; width: 4mm; height: 4mm; border: 0.4mm solid var(--akzent); border-radius: 1mm; margin-right: 1.5mm; vertical-align: -0.6mm; }
.top3 { display: grid; grid-template-columns: 9mm 50mm 1fr; gap: 0 3mm; align-items: end; }
.top3 .n { font: 700 14pt 'Bricolage'; color: var(--stark); height: 10mm; display: flex; align-items: flex-end; }
.top3 .l { border-bottom: 0.3mm solid var(--linie); height: 10mm; }
.top3 .k { font-size: 8.5pt; color: var(--leise); }
.top5 { display: grid; grid-template-columns: 7mm 1fr 7mm 1fr; gap: 0 3mm; align-items: end; }
.top5 .n { font: 700 13pt 'Bricolage'; color: var(--wert); height: 9mm; display: flex; align-items: flex-end; }
.top5 .l { border-bottom: 0.3mm solid var(--linie); height: 9mm; }
.stimmen { display: flex; flex-wrap: wrap; gap: 1.5mm; }
.stimmen span { background: var(--zart); border-radius: 99px; padding: .4mm 2.5mm; font-size: 10pt; }
.dusche { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(3, 1fr); gap: 3.5mm; flex: 1 1 auto; }
.dusche div { border: 0.4mm solid var(--stark); background: var(--stark-zart); border-radius: 5mm 5mm 5mm 1mm; padding: 2mm 3mm; font-size: 8.5pt; color: var(--stark); display: flex; align-items: flex-end; justify-content: flex-end; }
.baum-legende { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; font-size: 10pt; }
.baum-legende div { border-radius: 2.5mm; padding: 2mm 3mm; }
.boden { position: absolute; left: 6mm; right: 6mm; bottom: 26mm; border-top: 0.6mm solid #8a7a5c; }
.boden::after { content: "Boden"; position: absolute; right: 0; top: 1mm; font-size: 8pt; color: #8a7a5c; }
.start { display: grid; grid-template-columns: 1fr 62mm; gap: 5mm; align-items: start; }
.start h1 { font-size: 34pt; letter-spacing: -.01em; }
.start .kicker { font: 700 9pt 'Bricolage'; letter-spacing: .14em; text-transform: uppercase; color: var(--akzent); }
.regeln { display: grid; gap: 1.5mm; font-size: 10pt; }
.regeln div { border-left: 1.2mm solid var(--akzent); padding: .5mm 0 .5mm 2.5mm; }
.name { display: grid; grid-template-columns: auto 1fr auto 25mm; gap: 2mm; align-items: end; font-size: 10pt; color: var(--leise); }
.name .l { border-bottom: 0.3mm solid var(--linie); height: 6mm; }
.trenner { border-top: 0.3mm solid var(--linie); }
.ds-band { background: var(--akzent); color: #fff; border-radius: 2.5mm; padding: 2.5mm 4mm; display: flex; justify-content: space-between; align-items: baseline; flex: none; }
.ds-band h2 { font-size: 15pt; color: #fff; }
.ds-band span { font-size: 10pt; }
`;

function heft() {
  const s = [];
  // 1 Start + Mood Meter
  s.push(seite('Stunde 1–2', 1, `
    <div class="start">
      <div class="block">
        <div class="kicker">Kompass · Heft #01</div>
        <h1>Ich</h1>
        <p class="unter" style="font-size:12pt">In den nächsten vier Stunden geht es um dich: wie es dir geht, was dir Energie gibt, was du kannst und was dir wichtig ist. Du wirst zeichnen, Karten legen, dich im Raum aufstellen und mit anderen reden. Richtig oder falsch gibt es dabei nicht.</p>
      </div>
      <div class="regeln">
        <div><b>Du entscheidest</b>, was du erzählst. „Möchte ich nicht sagen“ ist immer erlaubt.</div>
        <div><b>Wir lachen</b> über Witze, nicht über Menschen.</div>
        <div><b>Was hier erzählt wird,</b> bleibt im Raum.</div>
      </div>
    </div>
    <div class="name"><span>Name</span><span class="l"></span><span>Klasse</span><span class="l"></span></div>
    <div class="ds-band"><h2>Stunde 1–2 · Wie geht’s mir, was brauche ich?</h2></div>
    ${titel('1', 'Wie geht’s dir gerade?', 'Mach ein Kreuz in das Feld, das gerade passt. Kreis das Wort ein, das es am besten trifft. Fehlt dein Wort? Schreib es dazu.')}
    ${moodMeter()}
    <div class="block"><p class="auftrag">Was hat dich heute schon in dieses Feld gebracht?</p>${zeilen(2)}</div>
    <div class="info"><b>Am Ende der Stunde:</b> Mach ein zweites Kreuz in einer anderen Farbe. Hat sich etwas verändert?</div>
  `));
  // 2 Laut oder leise
  const aussagen = ['Nach einem langen Tag will ich vor allem meine Ruhe.', 'In einer neuen Gruppe rede ich schnell mit.', 'Ich denke lieber erst nach, bevor ich etwas sage.', 'Wenn es laut und voll ist, bekomme ich gute Laune.', 'Am Wochenende bin ich am liebsten mit vielen Leuten unterwegs.'];
  s.push(seite('Stunde 1–2', 2, `
    ${titel('2', 'Eher laut, eher leise?', 'Ihr stellt euch im Raum auf einer Linie auf. Danach trägst du hier ein, wo du gestanden hast.')}
    <div class="skala">${aussagen.map((a) => `<div class="aussage">${esc(a)}</div><div class="reihe"><i></i><i></i><i></i><i></i><i></i></div>`).join('')}
      <div class="ende"><span>stimmt gar nicht</span><span>stimmt genau</span></div></div>
    <div class="info">Manche Menschen holen sich Energie mit anderen, manche allein. Die meisten liegen irgendwo dazwischen. <b>Leise heißt nicht schüchtern, laut heißt nicht nervig.</b> Beides hat Stärken.</div>
    <div class="zeichnen"><div class="lab"><b>Zeichne den Ort, an dem du dich am besten erholst.</b> Mit allem, was dazugehört: Wer ist da? Was hörst du? Was machst du?</div></div>
    <div class="block"><p class="auftrag">Wann bist du ganz anders als sonst? Zum Beispiel lauter, leiser oder mutiger.</p>${zeilen(2)}</div>
  `));
  // 3 Energiekurve
  const liste = (k, t) => `<div class="block"><div class="kopfzeile ${k}">${t}</div><div class="liste">${'<div class="z">' + punkte(3) + '</div>'}${('<div class="z">' + punkte(3) + '</div>').repeat(4)}</div></div>`;
  s.push(seite('Stunde 1–2', 3, `
    ${titel('3', 'Meine Energiekurve', 'Denk an gestern. Wann hattest du viel Energie, wann wenig? Zeichne eine Linie durch den Tag. Schreib an die höchste und die tiefste Stelle, was da gerade los war.')}
    ${energiekurve()}
    <div class="block"><p class="auftrag">Was gibt dir Energie, was kostet dich Energie? Schreib je fünf Dinge aus deinem Alltag auf. Wie stark? Mal 1 bis 3 Kreise aus.</p></div>
    <div class="zwei">${liste('plus', '+ Gibt mir Energie')}${liste('minus', '− Kostet mich Energie')}</div>
    <div class="feld block"><p class="auftrag">Kugellager: Drei Runden, drei Fragen</p>
      <div class="kugel"><b>1</b><span>Was gibt dir Energie, ohne dass es Geld kostet?</span><b>2</b><span>Was kostet dich Energie, obwohl es eigentlich Spaß macht?</span><b>3</b><span>Wann warst du diese Woche richtig gut drauf? Was war da los?</span></div></div>
    <div class="block"><p class="auftrag">Ein Tipp aus dem Kugellager, den ich ausprobieren will:</p>${zeilen(2)}</div>
    <div class="zeichnen" style="min-height:22mm"><div class="lab"><b>Zeichne deine größte Kraftquelle</b> als kleines Bild.</div></div>
  `));
  // 4 Was steckt dahinter
  const satz = () => `<div class="satz">Ich war <span class="l"></span>, weil mir <span class="l"></span> wichtig war.</div>`;
  s.push(seite('Stunde 1–2', 4, `
    ${titel('4', 'Was steckt dahinter?', 'Gefühle sind Botschaften. Sie zeigen dir, was dir gerade wichtig ist, und ob du es bekommst.')}
    <div class="feld"><div class="bsp">
      <span>„Ich bin genervt“</span><span class="pf">→</span><span>weil ich meine <b>Ruhe</b> brauche.</span>
      <span>„Ich bin enttäuscht“</span><span class="pf">→</span><span>weil mir <b>Fairness</b> wichtig ist.</span>
      <span>„Ich bin froh“</span><span class="pf">→</span><span>weil ich <b>dazugehöre</b>.</span></div></div>
    <div class="block"><p class="auftrag">Kartenspiel zu zweit</p>
      <ol class="schritte"><li>A erzählt kurz etwas aus dieser Woche, das geärgert oder gefreut hat.</li><li>B legt zwei oder drei Gefühlskarten hin, die passen könnten.</li><li>A nimmt die Karte, die stimmt, und sucht eine Bedürfniskarte dazu.</li><li>Dann tauscht ihr. Zwei Runden für jeden.</li></ol></div>
    <div class="block"><p class="auftrag">Meine Sätze</p>${satz()}${satz()}</div>
    <div class="trenner"></div>
    <div class="block"><p class="auftrag">Welches Bedürfnis ist bei dir diese Woche zu kurz gekommen?</p><p class="leise">Erst allein nachdenken, dann zu zweit reden, dann (wenn du willst) in der Klasse.</p>${zeilen(2)}</div>
    <div class="block"><p class="auftrag">Was kannst du selbst dafür tun, auch nur ein bisschen?</p>${zeilen(2)}</div>
    <div class="zeichnen" style="min-height:24mm"><div class="lab"><b>Platz für ein Bild:</b> Zeichne dein Gefühl von heute als Wetter, Tier oder Farbe.</div></div>
  `));
  // 5 Meine Woche
  const tage = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  const farbKreise = `<div class="farben">${['gelb', 'rot', 'blau', 'gruen'].map((k) => `<i style="border-color:var(--${k});background:var(--${k}-zart)"></i>`).join('')}</div>`;
  s.push(seite('Wochenaufgabe', 5, `
    ${titel('5', 'Meine Woche', 'Eine Woche lang, jeden Abend zwei Minuten. Diese Seite gehört dir. Niemand muss sie lesen.')}
    <table class="woche"><colgroup><col style="width:11mm"><col style="width:17mm"><col style="width:30mm"><col><col><col style="width:50mm"></colgroup>
      <thead><tr><th>Tag</th><th>Schlaf (Stunden)</th><th>Farbe des Tages<div class="farben-kopf"><span>gelb</span><span>rot</span><span>blau</span><span>grün</span></div></th><th>Hat mir Energie gegeben</th><th>Hat mich Energie gekostet</th><th>3 gute Dinge heute (Stichworte)</th></tr></thead>
      <tbody>${tage.map((t) => `<tr><td class="tag">${t}</td><td></td><td>${farbKreise}</td><td></td><td></td><td></td></tr>`).join('')}</tbody></table>
    <div class="info"><b>So geht’s:</b> Kreis die Farbe ein, die zu deinem Tag passt (wie auf Seite 1). Bei den guten Dingen reicht ein Wort: „Pizza“, „Tor geschossen“, „Sonne“. Kleine Dinge zählen auch.</div>
  `));
  // 6 Rückblick + Station A
  s.push(seite('Stunde 3–4', 6, `
    <div class="ds-band"><h2>Stunde 3–4 · Was macht mich aus?</h2></div>
    ${titel('6', 'Rückblick auf deine Woche', 'Schau dir Seite 5 an. Erst allein, dann erzählt ihr euch zu zweit, was euch aufgefallen ist.')}
    <div class="zwei">
      <div class="block"><p class="auftrag">Welche Farbe kam am häufigsten?</p>${zeilen(1)}</div>
      <div class="block"><p class="auftrag">Hängt dein Schlaf mit deiner Farbe zusammen?</p>${zeilen(1)}</div>
    </div>
    <div class="block"><p class="auftrag">Welcher Tag war am besten? Was war da anders?</p>${zeilen(2)}</div>
    <div class="block"><p class="auftrag">Welches gute Ding kam öfter vor? Wer oder was steckt dahinter?</p>${zeilen(1)}</div>
    <div class="feld block"><p class="auftrag">Heute arbeitest du an Stationen.</p><p>In deiner Gruppe gehst du von Station zu Station, jede dauert 12 Minuten. Auf jedem Tisch liegt ein Schild, das erklärt, was zu tun ist. Hak ab, wo du schon warst:</p>
      <div class="checks"><span>A Stärken</span><span>B Molekül</span><span>C Inneres Team</span><span>D Werte</span></div></div>
    <div class="st-kopf"><span class="st-b">A</span><h2>Meine Stärken</h2></div>
    <p>Nimm dir bis zu drei Stärkenkarten, die richtig gut zu dir passen.</p>
    <div class="top3">
      <span></span><span class="k">Meine Stärke</span><span class="k">Wann hast du sie zuletzt gebraucht?</span>
      ${[1, 2, 3].map((n) => `<span class="n">${n}</span><span class="l"></span><span class="l"></span>`).join('')}
    </div>
    <div class="zwei"><div class="block"><p class="auftrag">Welche Stärke hättest du gern mehr?</p>${zeilen(1)}</div>
      <div class="block"><p class="auftrag">Was können andere von dir lernen?</p>${zeilen(1)}</div></div>
  `));
  // 7 Station B + D
  s.push(seite('Stunde 3–4', 7, `
    <div class="st-kopf"><span class="st-b">B</span><h2>Mein Identitätsmolekül</h2></div>
    <p>In der Mitte bist du. In die Kreise außen schreibst du Gruppen, zu denen du gehörst: Familie, Sprachen, Land, Wohnort, Verein, Musik, Games, Freunde, Glaube … <b>Du entscheidest, was du einträgst.</b> Mal den Kreis aus, der dir im Moment am wichtigsten ist.</p>
    ${molekuel()}
    <div class="block"><p class="auftrag">Welchen Kreis hast du mit jemandem aus deiner Gruppe gemeinsam?</p>${zeilen(1)}</div>
    <div class="trenner"></div>
    <div class="st-kopf"><span class="st-b" style="background:var(--wert)">D</span><h2>Was ist mir wichtig?</h2></div>
    <p>Sortiere die Wertekarten: sehr wichtig – wichtig – weniger wichtig. Schreib deine fünf wichtigsten in der richtigen Reihenfolge auf.</p>
    <div class="top5">${[1, 2, 3, 4, 5, ''].map((n) => (n === '' ? '<span></span><span></span>' : `<span class="n">${n}</span><span class="l"></span>`)).join('')}</div>
    <div class="block"><p class="auftrag">Wo bist du anders als dein Partner? Warum?</p>${zeilen(1)}</div>
    <div class="block"><p class="auftrag">Wann hast du diese Woche nach deinem Wert Nummer 1 gehandelt?</p>${zeilen(1)}</div>
  `));
  // 8 Station C
  s.push(seite('Stunde 3–4', 8, `
    <div class="st-kopf"><span class="st-b">C</span><h2>Mein inneres Team</h2></div>
    <p>Kennst du das? Ein Teil von dir will das eine, ein anderer Teil das andere. Das sind die Stimmen deines inneren Teams. Zieh eine Situationskarte oder nimm eine eigene Situation.</p>
    <div class="block"><p class="auftrag">Meine Situation:</p>${zeilen(1)}</div>
    <div class="block"><p class="leise">Solche Stimmen gibt es zum Beispiel:</p><div class="stimmen">${INNERE_STIMMEN.map((x) => `<span>${esc(x)}</span>`).join('')}<span>… oder ganz andere</span></div></div>
    <div class="zeichnen"><div class="lab"><b>Zeichne drei oder vier Figuren, die in dir mitreden.</b> Gib jeder einen Namen und eine Sprechblase.</div></div>
    <div class="drei">
      <div class="block"><p class="auftrag">Wer ist am lautesten?</p>${zeilen(2)}</div>
      <div class="block"><p class="auftrag">Wer meint es gut mit dir, auch wenn er nervt?</p>${zeilen(2)}</div>
      <div class="block"><p class="auftrag">Was entscheidest du am Ende?</p>${zeilen(2)}</div>
    </div>
  `));
  // 9 Warme Dusche
  s.push(seite('Stunde 3–4', 9, `
    ${titel('7', 'Warme Dusche', 'Leg dein Heft offen auf den Tisch, mit dieser Seite nach oben. Die anderen schreiben dir eine Stärke auf. Du schreibst bei vier oder fünf anderen.')}
    <div class="info"><b>Die Regeln:</b> Nur Stärken. Nur ernst gemeint. Immer mit Beispiel, so wie: „Du hilfst, ohne dass man fragen muss.“</div>
    <div class="dusche">${'<div>von: ______________</div>'.repeat(6)}</div>
    <div class="block"><p class="auftrag">Lies still, was die anderen geschrieben haben. Unterstreich, was dich überrascht. Was davon nimmst du mit?</p>${zeilen(2)}</div>
  `));
  // 10 Stärkenbaum
  s.push(seite('Stunde 3–4', 10, `
    ${titel('8', 'Mein Stärkenbaum', 'Jetzt kommt alles zusammen. Zeichne deinen Baum, so wie er zu dir passt.')}
    <div class="baum-legende">
      <div style="background:var(--stark-zart)"><b>Früchte</b> sind deine Stärken: aus Station A und der warmen Dusche. Schreib dazu „weil …“.</div>
      <div style="background:var(--akzent-zart)"><b>Der Stamm</b> bist du: dein Name oder ein Zeichen für dich.</div>
      <div style="background:var(--wert-zart)"><b>Die Wurzeln</b> geben dir Kraft: Menschen, Orte, Dinge (Seite 3).</div>
    </div>
    <div class="zeichnen"><div class="lab">Wenn du willst: Die Äste sind Menschen, die dich unterstützen.</div><div class="boden"></div></div>
    <p class="leise">Wer will, hängt seinen Baum nachher im Raum auf.</p>
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Karten
const KARTEN_CSS = `
@page { size: A4; margin: 0; }
.bogen { width: 210mm; height: 297mm; padding: 9mm 12mm 8mm; break-after: page; display: flex; flex-direction: column; gap: 2mm; overflow: hidden; }
.bogen-kopf { display: flex; justify-content: space-between; font-size: 8.5pt; color: var(--leise); flex: none; }
.bogen-kopf b { color: var(--tinte); font-family: 'Bricolage'; font-size: 10pt; }
.raster { display: grid; grid-template-columns: repeat(3, 1fr); grid-auto-rows: 1fr; flex: 1; border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.karte { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 12mm 4mm 4mm; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 2mm; position: relative; overflow: hidden; }
.karte .band { position: absolute; top: 3mm; left: 3mm; right: 3mm; display: flex; justify-content: space-between; font: 700 7pt 'Bricolage'; letter-spacing: .08em; text-transform: uppercase; padding: 1.2mm 2mm; border-radius: 1.5mm; }
.karte .e { font-family: 'Noto Color Emoji'; font-size: 36pt; line-height: 1.1; }
.karte .w { font: 700 18pt/1.1 'Bricolage'; }
.karte .s { font-size: 11pt; color: var(--leise); line-height: 1.25; }
.karte.leer .w { color: #b9c2bc; font-weight: 500; font-size: 11pt; }
.karte.sit { justify-content: center; }
.karte.sit .s { font-size: 13.5pt; color: var(--tinte); line-height: 1.3; }
/* Plakat */
.plakat { width: 210mm; height: 297mm; padding: 14mm 14mm 12mm; break-after: page; display: flex; flex-direction: column; gap: 4mm; }
.plakat h1 { font-size: 30pt; text-align: center; }
.plakat .hinweis { text-align: center; font-size: 9pt; color: var(--leise); }
.p-mm { flex: 1; display: flex; flex-direction: column; gap: 2mm; }
.p-achse { display: flex; justify-content: center; gap: 8mm; font: 700 11pt 'Bricolage'; color: var(--leise); }
.p-raster { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 2.5mm; }
.p-feld { border: 0.8mm solid; border-radius: 4mm; padding: 5mm; display: flex; flex-direction: column; gap: 3mm; }
.p-feld .n { font: 700 12pt 'Bricolage'; letter-spacing: .12em; text-transform: uppercase; }
.p-feld .ws { display: flex; flex-wrap: wrap; gap: 4mm 7mm; font: 700 21pt 'Bricolage'; }

/* Stationsschilder */
.schild { height: 148.5mm; padding: 9mm 13mm; display: flex; flex-direction: column; gap: 3mm; border-bottom: 0.3mm dashed #8f9a94; overflow: hidden; }
.schild:last-child { border-bottom: 0; }
.schild-kopf { display: flex; align-items: center; gap: 4mm; }
.schild-b { width: 17mm; height: 17mm; border-radius: 50%; background: var(--akzent); color: #fff; display: grid; place-items: center; font: 700 28pt 'Bricolage'; flex: none; }
.schild h2 { font-size: 22pt; }
.schild .meta { font-size: 10pt; color: var(--leise); }
.schild ol { margin: 0; padding-left: 7mm; display: grid; gap: 2.5mm; font-size: 14.5pt; line-height: 1.35; }
.schild .extra { margin-top: auto; background: var(--akzent-zart); border-radius: 2.5mm; padding: 3mm 4mm; font-size: 12.5pt; }
`;

function karten() {
  const b = [];
  const raster = (titel, rechts, k) => `<section class="bogen"><div class="bogen-kopf"><b>${titel}</b><span>${rechts}</span></div><div class="raster">${k.join('')}</div></section>`;
  // Plakat
  const pf = (k) => `<div class="p-feld" style="background:var(--${k}-zart);border-color:var(--${k})"><div class="n" style="color:var(--${k})">${FELDER[k].name} · ${FELDER[k].lage}</div><div class="ws">${GEFUEHLE.filter((g) => g.f === k).map((g) => `<span>${esc(g.w)}</span>`).join('')}</div></div>`;
  b.push(`<section class="plakat"><h1>Wie geht’s dir gerade?</h1><p class="hinweis">Plakat für die Tafel · auf A3 vergrößern · Klebepunkte: am Anfang eine Farbe, am Ende eine andere</p>
    <div class="p-mm"><div class="p-achse"><span>↑ oben: viel Energie</span><span>↓ unten: wenig Energie</span><span>← links: unangenehm</span><span>→ rechts: angenehm</span></div><div class="p-raster">${pf('rot')}${pf('gelb')}${pf('blau')}${pf('gruen')}</div></div></section>`);
  const karte = (set, farbe, zart, rechts, x) => `<div class="karte"><div class="band" style="background:${zart};color:${farbe}"><span>${set}</span><span>${rechts}</span></div><div class="e">${x.e}</div><div class="w">${esc(x.w)}</div><div class="s">${esc(x.s)}</div></div>`;
  const gef = GEFUEHLE.map((g) => karte('Gefühl', `var(--${g.f})`, `var(--${g.f}-zart)`, FELDER[g.f].name, g));
  b.push(raster('Gefühlskarten 1/2', 'Stunde 1–2 · 1 Satz pro Paar · Farbe wie im Plakat', gef.slice(0, 12)));
  b.push(raster('Gefühlskarten 2/2', 'Stunde 1–2 · 1 Satz pro Paar', gef.slice(12)));
  const bed = BEDUERFNISSE.map((x) => karte('Bedürfnis', 'var(--akzent)', 'var(--akzent-zart)', 'Ich brauche …', x));
  const leer = (set, farbe, zart) => `<div class="karte leer"><div class="band" style="background:${zart};color:${farbe}"><span>${set}</span><span>eigene Karte</span></div><div class="w">Schreib dein eigenes Wort</div></div>`;
  b.push(raster('Bedürfniskarten 1/2', 'Stunde 1–2 · 1 Satz pro Paar', bed.slice(0, 12)));
  b.push(raster('Bedürfniskarten 2/2', 'Stunde 1–2 · leere Karten für eigene Wörter', bed.slice(12).concat(Array(4).fill(leer('Bedürfnis', 'var(--akzent)', 'var(--akzent-zart)')))));
  const st = STAERKEN.map((x) => karte('Stärke', 'var(--stark)', 'var(--stark-zart)', 'Station A', x));
  b.push(raster('Stärkenkarten 1/2', 'Stunde 3–4 · Station A · 1 Satz', st.slice(0, 12)));
  b.push(raster('Stärkenkarten 2/2', 'Stunde 3–4 · Station A', st.slice(12)));
  const we = WERTE.map((x) => karte('Wert', 'var(--wert)', 'var(--wert-zart)', 'Station D', x));
  b.push(raster('Wertekarten 1/2', 'Stunde 3–4 · Station D · 2–3 Sätze', we.slice(0, 12)));
  b.push(raster('Wertekarten 2/2', 'Stunde 3–4 · Station D', we.slice(12)));
  const sit = SITUATIONEN.map((t) => `<div class="karte sit"><div class="band" style="background:var(--zart);color:var(--tinte)"><span>Situation</span><span>Station C</span></div><div class="s" style="margin:auto 0">${esc(t)}</div></div>`);
  b.push(raster('Situationskarten und leere Karten', 'Stunde 3–4 · Station C · leere Karten für eigene Situationen, Werte oder Gefühle', sit.concat([leer('Situation', 'var(--tinte)', 'var(--zart)'), leer('Situation', 'var(--tinte)', 'var(--zart)'), leer('Wert', 'var(--wert)', 'var(--wert-zart)'), leer('Wert', 'var(--wert)', 'var(--wert-zart)'), leer('Gefühl', 'var(--tinte)', 'var(--zart)'), leer('Gefühl', 'var(--tinte)', 'var(--zart)')])));
  // Stationsschilder
  const schild = (x) => `<div class="schild"><div class="schild-kopf"><span class="schild-b"${x.b === 'D' ? ' style="background:var(--wert)"' : ''}>${x.b}</span><div><h2>${esc(x.t)}</h2><div class="meta">${esc(x.zeit)} · ${esc(x.mat)}</div></div></div>
    <ol>${x.schritte.map((t) => `<li>${esc(t)}</li>`).join('')}</ol><div class="extra"><b>Früher fertig?</b> ${esc(x.extra)}</div></div>`;
  b.push(`<section class="bogen" style="padding:0">${schild(STATIONEN[0])}${schild(STATIONEN[1])}</section>`);
  b.push(`<section class="bogen" style="padding:0">${schild(STATIONEN[2])}${schild(STATIONEN[3])}</section>`);
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const qr = (u) => { const q = qrcode(0, 'M'); q.addData(u); q.make(); return q.createSvgTag({ cellSize: 2, margin: 1, scalable: true }); };
const video = (k) => { const v = VIDEOS[k]; const u = 'https://www.youtube.com/watch?v=' + v.id; return `<div class="vid">${qr(u)}<div><b>${esc(v.t)}</b><br>${esc(v.k)} · ${esc(v.d)} · ${esc(v.sp)}<br><span class="leise">${esc(v.wozu)} · ${esc(u)}</span></div></div>`; };

const LEHRER_CSS = `
@page { size: A4; margin: 13mm 14mm 15mm; }
body { font-size: 10.5pt; line-height: 1.4; }
.deckel { display: grid; gap: 2mm; margin-bottom: 4mm; }
.deckel .kicker { font: 700 9pt 'Bricolage'; letter-spacing: .14em; text-transform: uppercase; color: var(--akzent); }
.deckel h1 { font-size: 24pt; }
h2 { font-size: 15pt; margin: 6mm 0 2mm; color: var(--akzent); break-after: avoid; }
h3 { font-size: 11.5pt; margin: 3mm 0 1mm; break-after: avoid; }
p { margin: 0 0 1.5mm; }
.leise { color: var(--leise); }
.box { background: var(--akzent-zart); border-radius: 2.5mm; padding: 2.5mm 4mm; margin: 2mm 0; break-inside: avoid; }
.box.warn { background: var(--wert-zart); }
.box.hinter { background: var(--zart); font-size: 9.5pt; }
ul { margin: 0 0 1.5mm; padding-left: 5mm; } li { margin: .4mm 0; }
table { width: 100%; border-collapse: collapse; margin: 1mm 0 2mm; }
th { text-align: left; font: 700 8.5pt 'Bricolage'; letter-spacing: .06em; text-transform: uppercase; color: var(--akzent); border-bottom: 0.5mm solid var(--akzent); padding: 1.2mm 2mm; }
td { vertical-align: top; border-bottom: 0.3mm solid var(--linie); padding: 2mm; }
tr { break-inside: avoid; }
td.zeit { white-space: nowrap; font-weight: 700; font-variant-numeric: tabular-nums; width: 16mm; }
td.mat { width: 38mm; font-size: 9.5pt; color: var(--leise); }
td .sag { display: block; margin-top: 1mm; font-style: italic; color: var(--akzent); }
.ueberblick td:first-child { width: 28mm; font-weight: 700; }
.vid { display: grid; grid-template-columns: 17mm 1fr; gap: 3mm; align-items: center; font-size: 9.5pt; break-inside: avoid; margin: 1.5mm 0; }
.vid svg { width: 17mm; height: 17mm; }
.zwei { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; }
.seitenwechsel { break-before: page; }
`;

function lehrer() {
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #01 · für Lehrpersonen</div><h1>Ich · Stunden 1–4</h1>
    <p>Die Schüler lernen sich selbst besser kennen: wie es ihnen geht, was sie brauchen, was sie können und was ihnen wichtig ist. Sie zeichnen, legen Karten, stellen sich im Raum auf und reden viel miteinander, meist zu zweit oder in kleinen Gruppen. Theorie gibt es für die Schüler kaum. Die Konzepte dahinter stehen nur hier, in den grauen Kästen.</p></div>

  <table class="ueberblick"><thead><tr><th>Stunden</th><th>Inhalt</th></tr></thead><tbody>
    <tr><td>1–2<br><span class="leise">Wie geht’s mir, was brauche ich?</span></td><td>Mood Meter mit Klebepunkten · Aufstellung „Eher laut, eher leise?“ · Energiekurve zeichnen und Kugellager · Gefühle-Pantomime · Kartenspiel „Was steckt dahinter?“ (Gefühl → Bedürfnis) · Think-Pair-Share · Start des Wochenprotokolls</td></tr>
    <tr><td>Dazwischen<br><span class="leise">eine Woche</span></td><td>Wochenprotokoll (Heft S. 5): jeden Abend zwei Minuten – Schlaf, Farbe des Tages, Energie, drei gute Dinge.</td></tr>
    <tr><td>3–4<br><span class="leise">Was macht mich aus?</span></td><td>Rückblick auf die Woche · vier Stationen: A Stärken, B Identitätsmolekül, C Inneres Team, D Werte · Warme Dusche · Stärkenbaum zeichnen · Blitzlicht</td></tr>
  </tbody></table>

  <div class="zwei">
    <div><h3>Material Stunde 1–2</h3><ul>
      <li>Heft für jeden (S. 1–5)</li><li>Plakat „Wie geht’s dir gerade?“ (Kartenbogen S. 1, auf A3)</li><li>Klebepunkte in zwei Farben, je 1 pro Schüler und Farbe</li>
      <li>Kreppband für eine Linie auf dem Boden (ca. 5 m)</li><li>Gefühlskarten und Bedürfniskarten: 1 Satz pro Paar (Kartenbogen S. 2–5)</li><li>Für die Pantomime: 1 zusätzlicher Satz Gefühlskarten</li></ul></div>
    <div><h3>Material Stunde 3–4</h3><ul>
      <li>Heft (S. 6–10), Buntstifte</li><li>Vier Tische als Stationen, Stationsschilder (Kartenbogen S. 11–12)</li><li>Station A: 1 Satz Stärkenkarten</li><li>Station C: Situationskarten und leere Karten</li><li>Station D: 2–3 Sätze Wertekarten</li><li>Timer oder Klangschale für den Wechsel</li><li>Leise Musik für den Stärkenbaum (wenn Sie mögen)</li></ul></div>
  </div>

  <div class="box warn"><b>Damit sich alle trauen:</b> Alles ist freiwillig, „Möchte ich nicht sagen“ ist immer eine gute Antwort. Die Hefte werden nicht eingesammelt und nicht bewertet; Seite 5 (Wochenprotokoll) liest niemand außer dem Schüler. Erzählt jemand etwas Belastendes: ruhig zuhören, nichts versprechen, was Sie nicht halten können, nach der Stunde allein ansprechen und den SePAS einbeziehen.</div>

  <h2>Stunde 1–2 · Wie geht’s mir, was brauche ich?</h2>
  <p><b>Ziel:</b> Die Schüler benennen genauer, wie es ihnen geht, finden heraus, was ihnen Energie gibt und nimmt, und verbinden Gefühle mit dem, was sie brauchen.</p>
  <table><thead><tr><th>Zeit</th><th>Was passiert</th><th>Material</th></tr></thead><tbody>
    <tr><td class="zeit">0–10</td><td><b>Ankommen: Mood Meter.</b> Plakat an der Tafel. Achsen in zwei Sätzen erklären: oben viel Energie, unten wenig; rechts angenehm, links unangenehm. Jeder klebt einen Punkt (ohne Namen). Dann Heft S. 1: Kreuz und genaues Wort. Kurz aufs Plakat schauen.
      <span class="sag">„Was fällt euch auf? Ihr müsst nicht sagen, welcher Punkt eurer ist.“</span></td><td class="mat">Plakat, Klebepunkte Farbe 1, Heft S. 1</td></tr>
    <tr><td class="zeit">10–25</td><td><b>Aufstellung „Eher laut, eher leise?“.</b> Linie auf dem Boden: links „stimmt gar nicht“, rechts „stimmt genau“. Die fünf Aussagen von Heft S. 2 vorlesen. Nach jeder Aussage reden zwei Nachbarn 30 Sekunden: „Warum stehst du hier?“ Danach im Heft eintragen und mit der Zeichnung anfangen (Rest zu Hause).
      <span class="sag">„Leise ist nicht schüchtern, laut ist nicht nervig. Und fast jeder ist mal so, mal so.“</span></td><td class="mat">Kreppband, Heft S. 2</td></tr>
    <tr><td class="zeit">25–48</td><td><b>Energiekurve und Kugellager.</b> 8 Minuten allein: Kurve von gestern zeichnen, dann je fünf Dinge, die Energie geben und kosten (Heft S. 3). Dann Kugellager: halbe Klasse innen, halbe außen, Gesicht zu Gesicht. Drei Runden à 3 Minuten mit den Fragen aus dem Heft; nach jeder Runde rückt der Außenkreis zwei Plätze weiter. Zum Schluss einen Tipp notieren.
      <span class="sag">„Es gibt keine guten und schlechten Energiequellen. Zocken kann für den einen Kraft geben und den anderen leer machen.“</span></td><td class="mat">Heft S. 3; bei ungerader Zahl machen Sie mit</td></tr>
    <tr><td class="zeit">48–55</td><td><b>Gefühle-Pantomime.</b> Vier, fünf Freiwillige ziehen verdeckt eine Gefühlskarte und spielen sie ohne Worte. Die Klasse rät das genaue Wort und die Farbe. Wer „sauer“ ruft, wird gefragt: „Eher genervt oder eher wütend?“</td><td class="mat">extra Satz Gefühlskarten</td></tr>
    <tr><td class="zeit">55–75</td><td><b>Kartenspiel „Was steckt dahinter?“.</b> 3 Minuten an der Tafel: Gefühl → Bedürfnis mit den drei Beispielen aus Heft S. 4. Dann zu zweit nach den vier Schritten im Heft, zwei Runden pro Person (ca. 15 Minuten). Am Ende zwei eigene Sätze ins Heft.
      <span class="sag">„Gefühle sind Botschaften. Sie zeigen euch, was euch gerade wichtig ist.“</span></td><td class="mat">Gefühls- und Bedürfniskarten (1 Satz pro Paar), Heft S. 4</td></tr>
    <tr><td class="zeit">75–85</td><td><b>Think-Pair-Share.</b> „Welches Bedürfnis ist diese Woche zu kurz gekommen? Was kannst du selbst tun?“ 2 Minuten allein schreiben, 3 Minuten zu zweit, dann erzählen zwei, drei Paare, was der Partner erlaubt hat.</td><td class="mat">Heft S. 4</td></tr>
    <tr><td class="zeit">85–95</td><td><b>Meine Woche.</b> Heft S. 5 zeigen und den ersten Tag gemeinsam ausfüllen (heute). Abmachen, wann in der Woche Sie kurz daran erinnern (z. B. am Ende einer anderen Stunde). Optional: das Quarks-Video zum Schlaf (5 Minuten) als Einstieg.</td><td class="mat">Heft S. 5</td></tr>
    <tr><td class="zeit">95–100</td><td><b>Abschluss.</b> Jeder klebt einen zweiten Punkt in der anderen Farbe aufs Plakat und macht im Heft ein zweites Kreuz.
      <span class="sag">„Hat sich seit dem Anfang etwas verschoben? Woran liegt das?“</span></td><td class="mat">Klebepunkte Farbe 2</td></tr>
  </tbody></table>
  <div class="box"><b>Wenn die Klasse unruhig ist:</b> Aufstellung mit nur drei Aussagen, Kugellager mit zwei Runden, Pantomime weglassen. <b>Wenn die Klasse sehr still ist:</b> mehr zu zweit, weniger vor der Klasse; Sie lesen beim Think-Pair-Share selbst ein Beispiel vor.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Mood Meter: RULER-Ansatz, Yale Center for Emotional Intelligence (Marc Brackett); Gefühle nach Energie und Angenehmheit ordnen, das genaue Benennen hilft beim Regulieren. · Laut/leise: Extraversion aus dem Big-Five-Modell, als Tendenz, nicht als Typ. · Energiekurve und Kraftquellen: Ressourcenorientierung (Salutogenese, Aaron Antonovsky) und Selbstbeobachtung (Frederick Kanfer). · Gefühl → Bedürfnis: Gewaltfreie Kommunikation (Marshall B. Rosenberg). · Kugellager und Think-Pair-Share (Frank Lyman): kooperatives Lernen. · Drei gute Dinge im Wochenprotokoll: Seligman u. a. (2005).</div>
  <h3>Videos (freiwillig)</h3>
  ${video('schlaf')}${video('moodmeter')}${video('gfk')}

  <h2>Stunde 3–4 · Was macht mich aus?</h2>
  <p><b>Ziel:</b> Die Schüler entdecken ihre Stärken, zeigen, zu welchen Gruppen sie gehören, verstehen ihre inneren Stimmen, ordnen ihre Werte und hören, was andere an ihnen schätzen.</p>
  <table><thead><tr><th>Zeit</th><th>Was passiert</th><th>Material</th></tr></thead><tbody>
    <tr><td class="zeit">0–10</td><td><b>Rückblick auf die Woche.</b> Heft S. 6 oben: 4 Minuten allein, 4 Minuten zu zweit, dann 2 Minuten: Wer will erzählen, was ihm aufgefallen ist? Geteilt wird die Erkenntnis, nicht das Protokoll. Wer es nicht geführt hat, füllt gestern und heute aus dem Gedächtnis aus.</td><td class="mat">Heft S. 5–6</td></tr>
    <tr><td class="zeit">10–14</td><td><b>Gruppen und Stationen.</b> Abzählen 1 bis 4, jede Gruppe startet an ihrer Station. Kurz zeigen, wo was liegt. Wechsel im Uhrzeigersinn beim Signal. Optional als Einstieg: Video „Charakterstärken“ (2½ Minuten).</td><td class="mat">Stationsschilder</td></tr>
    <tr><td class="zeit">14–66</td><td><b>Vier Stationen à 12 Minuten</b>, 1 Minute Wechsel.<br>
      <b>A Meine Stärken:</b> Karten liegen offen, jeder nimmt bis zu drei; doppelte Wünsche werden geteilt und besprochen.<br>
      <b>B Mein Identitätsmolekül:</b> zeichnen, wichtigsten Kreis ausmalen, Gemeinsamkeiten suchen.<br>
      <b>C Mein inneres Team:</b> Situationskarte ziehen, drei, vier Stimmen zeichnen, drei Fragen beantworten.<br>
      <b>D Was ist mir wichtig?:</b> zu zweit, einer sortiert, der andere fragt „Warum?“, dann Wechsel.<br>
      Sie gehen herum, vor allem zu B und C.</td><td class="mat">Karten je Station, Buntstifte, Heft S. 6–8</td></tr>
    <tr><td class="zeit">66–80</td><td><b>Warme Dusche.</b> Regeln an die Tafel (wie Heft S. 9). Hefte liegen offen auf S. 9. Alle gehen herum; jeder schreibt bei vier oder fünf anderen eine Stärke mit Beispiel. Sie lesen mit und achten darauf, dass jeder mindestens vier Einträge bekommt; wo es fehlt, schreiben Sie selbst. Dann still lesen und unterstreichen.
      <span class="sag">„Schreibt so, dass sich der andere freut, wenn er es in einem Jahr wieder liest.“</span></td><td class="mat">Heft S. 9</td></tr>
    <tr><td class="zeit">80–95</td><td><b>Stärkenbaum.</b> Alles kommt zusammen: Früchte = Stärken (Station A und warme Dusche), Wurzeln = Kraftquellen (Heft S. 3), Stamm = ich. Leise Musik. Wer will, hängt den Baum auf.</td><td class="mat">Heft S. 10, Buntstifte, Klebeband</td></tr>
    <tr><td class="zeit">95–100</td><td><b>Blitzlicht.</b> Jeder sagt einen Satz oder passt: <span class="sag">„Eine Stärke, die ich heute von anderen gehört habe, ist …“</span></td><td class="mat"></td></tr>
  </tbody></table>
  <div class="box warn"><b>Darauf achten.</b> Station B kann Herkunft, Sprache oder Religion berühren: Freiwilligkeit vorher klar sagen, niemand muss sein Molekül zeigen. Warme Dusche: Einträge, die verletzen oder ironisch gemeint sind, sofort entfernen (die Seite kann man überkleben). Wenn Sie keine Doppelstunde haben, passen die Stationen auch in eine Einzelstunde; Warme Dusche und Stärkenbaum folgen dann in der nächsten.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Stärkenkarten: die 24 Charakterstärken der VIA-Klassifikation (Christopher Peterson und Martin Seligman, 2004), in Schülersprache. · Identitätsmolekül: Anti-Bias-Ansatz (Louise Derman-Sparks; in Deutschland u. a. Anti-Bias-Werkstatt). · Inneres Team: Friedemann Schulz von Thun. · Wertekarten: angelehnt an den Values Card Sort der Motivierenden Gesprächsführung (William Miller, Stephen Rollnick). · Warme Dusche: Feedback-Ritual zur Fremdwahrnehmung. · Stärkenbaum: Ressourcenbaum aus der Biografie- und Ressourcenarbeit.</div>
  <h3>Videos (freiwillig)</h3>
  ${video('staerken')}${video('innteam')}${video('werte')}${video('schulzvthun')}

  <h2>Wie es weitergeht</h2>
  <p>Diese vier Stunden sind ein Entwurf für Ihr Feedback. Aus Ihrer Auswahl sind noch offen und kommen in die Stunden 5–6, wenn Sie mehr Zeit haben: „Wie gut kennst du mich?“ (Johari-Fenster) · Selbstmitgefühl („Was würdest du einem Freund sagen?“) · „Noch nicht“ · WOOP · Ich-Box · Lebenslinie · Erfolgsgeschichte · Placemat und Galeriegang. Die Spielteile (Wochenprotokoll im Spiel, Entscheidungen ohne richtige Antwort, Partnerspiel) und die Fassungen auf Französisch und Englisch folgen nach Ihrem Feedback.</p>
  `;
}

// ---------------------------------------------------------------- Ausgabe
const doku = (titel, css, inhalt) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${esc(titel)}</title><style>${BASIS}${css}</style></head><body>${inhalt}</body></html>`;

mkdirSync(ZIEL, { recursive: true });
const TMP = join(tmpdir(), 'kompass-ich');
mkdirSync(TMP, { recursive: true });
const browser = await chromium.launch();
const teile = [
  ['Kompass-01-Ich-Heft', 'Kompass #01 Ich · Heft', HEFT_CSS, heft(), {}],
  ['Kompass-01-Ich-Karten', 'Kompass #01 Ich · Karten', KARTEN_CSS, karten(), {}],
  ['Kompass-01-Ich-Lehrer', 'Kompass #01 Ich · Ablauf', LEHRER_CSS, lehrer(), { displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font:8px sans-serif;color:#5a6560;width:100%;padding:0 14mm;display:flex;justify-content:space-between"><span>Kompass #01 · Ich · Stunden 1–4 · für Lehrpersonen</span><span class="pageNumber"></span></div>' }],
];
for (const [name, t, css, inhalt, opt] of teile) {
  const html = join(TMP, name + '.html');
  writeFileSync(html, doku(t, css, inhalt));
  const p = await browser.newPage();
  await p.goto(pathToFileURL(html).href, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: join(ZIEL, name + '.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true, ...opt });
  await p.close();
  console.log('→ ' + join(ZIEL, name + '.pdf'));
}
await browser.close();
if (!process.env.KOMPASS_HTML) rmSync(TMP, { recursive: true, force: true });
