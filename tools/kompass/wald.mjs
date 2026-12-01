// KOMPASS EXTRA „Achtsam im Wald“: eine Stunde (60 Min) draußen, kompakt auf zwei Seiten (Auftrag 1.12.2026, zweite Fassung):
// Seite 1 Ablauf für die Lehrperson, Seite 2 Challenge-Blatt für die Teams mit fünf Challenges:
// Farben finden, Geräusche hören und aufschreiben, Tierspuren, Texturen, Lieblingsbaum oder -pflanze fotografieren.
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
const FARBEN = [['#3f8f3a', 'grün'], ['#6b4a2b', 'braun'], ['#e0b62c', 'gelb'], ['#b8412c', 'rot'], ['#8d949c', 'grau'], ['#f3efe6', 'hell / weiß']];
const SPUREN = [['🌰', 'angeknabberter Zapfen oder Nuss'], ['🪶', 'Feder'], ['🕳️', 'Loch im Boden'], ['🪵', 'Loch im Baum (Specht)'], ['👣', 'Fußabdruck im Matsch'], ['🕸️', 'Spinnennetz'], ['🍃', 'angefressenes Blatt'], ['🐌', 'Schleimspur']];
const TEXTUREN = [['weich', '🪶'], ['rau', '🪨'], ['glatt', '🫧'], ['stachelig', '🌵'], ['feucht', '💧'], ['hart', '🧱']];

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
h1, h2, h3 { font-family: 'Bricolage', 'Atkinson', sans-serif; font-weight: 700; margin: 0; line-height: 1.12; }
p { margin: 0; }
.e { font-family: 'Noto Color Emoji'; font-style: normal; }
.peep svg { height: 100%; width: auto; display: block; }
.peep { display: flex; justify-content: center; }
.seite { width: 210mm; height: 297mm; padding: 0 13mm 12mm; position: relative; overflow: hidden; display: flex; flex-direction: column; gap: 3mm; break-after: page; }
.fuss { position: absolute; left: 13mm; right: 13mm; bottom: 5.5mm; display: flex; justify-content: space-between; font-size: 8pt; color: var(--leise); }
.band { margin: 0 -13mm; padding: 9mm 13mm 6mm; background: var(--k); color: #fff; position: relative; overflow: hidden; flex: none; }
.band::before { content: ""; position: absolute; right: -25mm; top: -40mm; width: 110mm; height: 110mm; border-radius: 50%; background: var(--km); opacity: .22; }
.band .kicker { font: 700 8.5pt 'Bricolage'; letter-spacing: .16em; text-transform: uppercase; opacity: .85; position: relative; }
.band h1 { font-size: 28pt; margin-top: 1mm; position: relative; }
.band p { font-size: 11pt; max-width: 125mm; margin-top: 1.5mm; position: relative; }
.band .bp { position: absolute; right: 12mm; bottom: -1mm; display: flex; gap: 2mm; align-items: flex-end; }
h2 { font-size: 13pt; color: var(--k); }
.zwei { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.box { background: var(--kz); border-radius: 3mm; padding: 2.5mm 3.5mm; flex: none; font-size: 9.8pt; }
.box.warn { background: var(--warn); }
.box.grau { background: #f3f5f8; font-size: 9pt; }
.box h3 { font-size: 11pt; color: var(--k); margin-bottom: .8mm; }
.box.warn h3 { color: #a35f00; }
ul { margin: 0; padding-left: 4.5mm; } li { margin: .2mm 0; }
table { width: 100%; border-collapse: collapse; flex: none; }
th { text-align: left; font: 700 8pt 'Bricolage'; letter-spacing: .06em; text-transform: uppercase; color: var(--k); border-bottom: 0.5mm solid var(--k); padding: 1mm 1.5mm; }
td { vertical-align: top; border-bottom: 0.3mm solid var(--linie); padding: 2mm 1.5mm; font-size: 10.2pt; }
td.zeit { font-weight: 700; color: var(--k); white-space: nowrap; width: 15mm; font-variant-numeric: tabular-nums; }
td .sag { display: block; margin-top: .8mm; font-style: italic; color: var(--k); }
.chips { display: flex; flex-wrap: wrap; gap: 1.5mm; }
.chips span { background: #fff; border-radius: 99px; padding: .5mm 2.5mm; font-size: 9.5pt; font-weight: 700; }
/* Challenge-Blatt */
.blatt-kopf { display: grid; grid-template-columns: 1fr 72mm; gap: 4mm; align-items: end; flex: none; padding-top: 9mm; }
.blatt-kopf h1 { font-size: 26pt; color: var(--k); }
.blatt-kopf p { font-size: 10.5pt; }
.team { display: grid; gap: 1mm; font-size: 10pt; color: var(--leise); }
.team .l { border-bottom: 0.4mm solid var(--linie); height: 8mm; }
.ch { border: 0.5mm solid var(--km); border-radius: 4mm; padding: 2.6mm 3.5mm; display: grid; gap: 1.8mm; flex: none; }
.ch-kopf { display: flex; align-items: center; gap: 2.5mm; }
.ch-kopf .e { font-size: 17pt; line-height: 1; }
.ch-kopf h2 { font-size: 13.5pt; color: var(--tinte); }
.ch-kopf .nr { font: 700 8pt 'Bricolage'; color: #fff; background: var(--k); border-radius: 99px; padding: .6mm 2.4mm; }
.ch-kopf .auf { font-size: 9.8pt; color: var(--leise); margin-left: auto; text-align: right; max-width: 92mm; }
.ch-kopf .ok { width: 7mm; height: 7mm; border: 0.5mm solid var(--k); border-radius: 1.5mm; flex: none; }
.farben { display: grid; grid-template-columns: repeat(6, 1fr); gap: 2mm; }
.farben div { display: grid; gap: .8mm; }
.farben i { height: 7mm; border-radius: 1.5mm; border: 0.3mm solid #c9d0da; }
.farben span { font-size: 8pt; color: var(--leise); text-align: center; }
.farben .l { border-bottom: 0.3mm solid var(--linie); height: 7mm; }
.ger { display: grid; grid-template-columns: 1fr 1fr; gap: 0 6mm; }
.ger div { display: flex; align-items: flex-end; gap: 2mm; border-bottom: 0.3mm solid var(--linie); height: 8.5mm; padding-bottom: .8mm; font-size: 8.5pt; color: var(--leise); }
.ger div .n { font: 700 9pt 'Bricolage'; color: var(--k); width: 4mm; }
.ger div .sp { flex: 1; }
.ger div i { width: 4mm; height: 4mm; border-radius: 50%; border: 0.4mm solid var(--k); display: inline-block; vertical-align: -0.6mm; }
.spuren { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5mm 3mm; font-size: 9.5pt; }
.spuren span { display: flex; align-items: center; gap: 1.5mm; }
.spuren i { width: 4.5mm; height: 4.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; flex: none; }
.spuren .e { font-size: 12pt; }
.zeile { display: flex; align-items: flex-end; gap: 2mm; font-size: 10pt; }
.zeile .l { flex: 1; border-bottom: 0.3mm solid var(--linie); height: 7mm; }
.tex { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.6mm 5mm; }
.tex div { display: flex; align-items: flex-end; gap: 1.8mm; height: 8.5mm; border-bottom: 0.3mm solid var(--linie); padding-bottom: .8mm; }
.tex b { font-size: 10pt; color: var(--k); min-width: 17mm; }
.tex .e { font-size: 12pt; }
.foto { display: grid; grid-template-columns: 1fr 44mm; gap: 4mm; align-items: center; }
.foto .rahmen { border: 0.5mm dashed var(--km); border-radius: 3mm; height: 26mm; display: grid; place-items: center; font-size: 8.5pt; color: var(--leise); text-align: center; padding: 2mm; }
.stimmung { display: flex; align-items: center; gap: 3mm; font-size: 10pt; flex: none; }
.stimmung b { color: var(--k); font-family: 'Bricolage'; }
.stimmung .e { font-size: 14pt; letter-spacing: 1.5mm; white-space: nowrap; }
`;

function seiten() {
  const s = [];
  // ---------- Seite 1: für die Lehrperson
  s.push(`<section class="seite">
    <div class="band"><div class="kicker">Kompass Extra · eine Stunde draußen · für die Lehrperson</div><h1>Achtsam im Wald</h1>
      <p>Fünf Challenges, bei denen die Schüler mit allen Sinnen hinschauen, hinhören und anfassen. Weniger rennen, mehr bemerken.</p>
      <div class="bp">${peep('u-finn', 34)}${peep('k1-leise', 26)}</div></div>
    <div class="zwei">
      <div class="box"><h3>Material</h3><ul><li>Challenge-Blatt (S. 2), eines pro Team (2–3 Schüler), Unterlage und Stift</li><li>Ein Handy pro Team für das Foto</li><li>Pfeife, Erste-Hilfe-Set, Zeckenpinzette</li></ul></div>
      <div class="box warn"><h3>Sicherheit</h3><ul><li>Gebiet vorher abgehen, Grenzen zeigen</li><li>Pfiff: einmal = still, dreimal = zum Treffpunkt</li><li>Teams bleiben in Sichtweite; nichts essen, keine Pilze anfassen</li><li>Lange Hosen; danach auf Zecken absuchen</li></ul></div>
    </div>
    <h2>Ablauf · 60 Minuten</h2>
    <table><thead><tr><th>Zeit</th><th>Was passiert</th></tr></thead><tbody>
      <tr><td class="zeit">0–5</td><td><b>Start am Treffpunkt.</b> Regeln, Pfiff und Grenzen zeigen. Teams bilden, Blätter verteilen, jeder kreist seine Stimmung „vorher“ ein. Handys bleiben im Rucksack, nur eines pro Team darf für das Foto raus.</td></tr>
      <tr><td class="zeit">5–10</td><td><b>Ankommen.</b> Alle stehen im Kreis, Augen zu oder Blick auf den Boden. Eine Minute ganz still: Was hört ihr? Was riecht ihr? Drei tiefe Atemzüge, dann geht es los.
        <span class="sag">„Heute gewinnt nicht, wer am schnellsten ist, sondern wer am meisten bemerkt.“</span></td></tr>
      <tr><td class="zeit">10–45</td><td><b>Fünf Challenges im Team</b>, in beliebiger Reihenfolge:
        <div class="chips" style="margin:1mm 0">${['🎨 Farben', '👂 Geräusche', '🐾 Tierspuren', '✋ Texturen', '📷 Lieblingsbaum'].map((x) => `<span>${x}</span>`).join('')}</div>
        Für die Geräusche setzt sich das Team hin und ist <b>zwei Minuten ganz still</b>, erst danach wird aufgeschrieben. Nur nehmen, was schon am Boden liegt; nichts abreißen. Nach 20 Minuten ein Pfiff: Zwischenstand, wer braucht Hilfe?</td></tr>
      <tr><td class="zeit">45–55</td><td><b>Zurück zum Treffpunkt, zeigen.</b> Jedes Team zeigt sein Foto und erzählt, warum es gerade diesen Baum oder diese Pflanze gewählt hat. Dann reihum: das seltsamste Geräusch, die schwierigste Farbe, die beste Spur.</td></tr>
      <tr><td class="zeit">55–60</td><td><b>Abschluss.</b> Stimmung „nachher“ einkreisen und vergleichen. Jeder sagt ein Wort für die Stunde.
        <span class="sag">„Was davon könnt ihr auch zu Hause machen? Kurz rausgehen, still hinhören, tief atmen.“</span></td></tr>
    </tbody></table>
    <div class="zwei">
      <div class="box"><h3>Wenn die Gruppe unruhig ist</h3><p>Zum Start ein kurzes Fangspiel, dann erst die Minute Stille. Feste Teams, klare Zeit: nach 20 Minuten Pfiff. Wer schnell fertig ist, sucht eine zweite Farbe für jedes Feld.</p></div>
      <div class="box"><h3>Wenn es regnet</h3><p>Regen hören ist ein eigenes Geräusch. Blätter in Klarsichthüllen, Bleistifte. Bei Gewitter oder Sturm nicht in den Wald, sondern auf den Schulhof mit Bäumen.</p></div>
    </div>
    <div class="box grau"><b>Hintergrund.</b> Die Stunde folgt dem „Flow Learning“ von Joseph Cornell (<i>Mit Kindern die Natur erleben</i>): ankommen, Sinne schärfen, selbst erleben, teilen. Achtsamkeit heißt, absichtlich und ohne zu bewerten im Moment zu sein (Jon Kabat-Zinn). Zeit im Wald senkt bei vielen Menschen messbar Stress („Waldbaden“, Shinrin-yoku); die Stimmung vorher und nachher macht das für die Schüler sichtbar.</div>
    <div class="fuss"><span>Kompass Extra · Achtsam im Wald</span><span>1</span></div></section>`);

  // ---------- Seite 2: Challenge-Blatt
  const ch = (nr, e, t, auf, inhalt) => `<div class="ch"><div class="ch-kopf"><span class="nr">${nr}</span><span class="e">${e}</span><h2>${t}</h2><span class="auf">${auf}</span><span class="ok" title="geschafft"></span></div>${inhalt}</div>`;
  s.push(`<section class="seite">
    <div class="blatt-kopf"><div><h1>Wald-Challenge</h1><p>Fünf Challenges, ihr entscheidet die Reihenfolge. Schafft ihr alle? Hakt das Kästchen rechts ab.</p></div>
      <div class="team"><span>Team</span><span class="l"></span></div></div>
    <div class="stimmung"><b>Wie geht’s dir? Vorher:</b><span class="e">😫 😕 😐 🙂 😄</span><span style="margin-left:auto"></span><b>Nachher:</b><span class="e">😫 😕 😐 🙂 😄</span></div>
    ${ch(1, '🎨', 'Farben', 'Findet etwas in jeder Farbe. Was ist es?', `<div class="farben">${FARBEN.map(([f, n]) => `<div><i style="background:${f}"></i><span>${n}</span><span class="l"></span></div>`).join('')}</div>`)}
    ${ch(2, '👂', 'Geräusche', 'Setzt euch hin, zwei Minuten ganz still. Dann schreibt auf, was ihr gehört habt.', `<div class="ger">${Array.from({ length: 8 }, (_, i) => `<div><span class="n">${i + 1}</span><span class="sp"></span><span><i></i> nah</span><span><i></i> weit</span></div>`).join('')}</div>
      <div class="zeile"><span>Das leiseste Geräusch war:</span><span class="l"></span></div>`)}
    ${ch(3, '🐾', 'Tierspuren', 'Findet mindestens drei Spuren. Nicht anfassen: Kot, tote Tiere, Pilze.', `<div class="spuren">${SPUREN.map(([e, t]) => `<span><i></i><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
      <div class="zeile"><span>Welches Tier war das wohl?</span><span class="l"></span></div>`)}
    ${ch(4, '✋', 'Texturen', 'Findet etwas, das sich so anfühlt. Schreibt auf, was es ist.', `<div class="tex">${TEXTUREN.map(([t, e]) => `<div><span class="e">${e}</span><b>${t}</b><span style="flex:1"></span></div>`).join('')}</div>`)}
    ${ch(5, '📷', 'Lieblingsbaum oder Lieblingspflanze', 'Fotografiert euren Liebling mit dem Handy.', `<div class="foto"><div style="display:grid;gap:2mm"><div class="zeile"><span>Was ist es?</span><span class="l"></span></div><div class="zeile"><span>Warum gerade dieser?</span><span class="l"></span></div><div class="zeile"><span>So fühlt sich die Rinde oder das Blatt an:</span><span class="l"></span></div></div><div class="rahmen">Oder zeichnet ihn hier.</div></div>`)}
    <div class="fuss"><span>Kompass Extra · Achtsam im Wald · Nur nehmen, was am Boden liegt. Nichts abreißen.</span><span>2</span></div></section>`);
  return s.join('\n');
}

mkdirSync(ZIEL, { recursive: true });
const TMP = join(tmpdir(), 'kompass-wald');
mkdirSync(TMP, { recursive: true });
const html = join(TMP, 'wald.html');
writeFileSync(html, `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Achtsam im Wald</title><style>${CSS}</style></head><body>${seiten()}</body></html>`);
const browser = await chromium.launch();
const p = await browser.newPage();
await p.goto(pathToFileURL(html).href, { waitUntil: 'load' });
await p.evaluate(() => document.fonts.ready);
const ziel = join(ZIEL, 'Kompass-Extra-Achtsam-im-Wald.pdf');
await p.pdf({ path: ziel, format: 'A4', printBackground: true, preferCSSPageSize: true });
await browser.close();
if (!process.env.KOMPASS_HTML) rmSync(TMP, { recursive: true, force: true });
console.log('→ ' + ziel);
