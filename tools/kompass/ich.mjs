// KOMPASS #01 „Ich“ – Fassung 2: Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde: 1 Wer bin ich? · 2 Was brauche ich? · 3 Was kann ich? · 4 Was ist mir wichtig?
// Gebaut sind Kapitel 1 und 2 (Auftrag 1.12.2026: erst Feedback, dann 3 und 4).
//   node tools/kompass/ich.mjs [<zielordner>]        (Standard: offline/kompass)
// Figuren: tools/kompass/peeps-ich.json (Open Peeps, CC0), erzeugt mit peeps-export.tsx.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { GEFUEHLE, BEDUERFNISSE, FAMILIEN, VIDEOS } from './ich-daten.mjs';

const HIER = dirname(fileURLToPath(import.meta.url));
const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const require = createRequire(join(HIER, '..', '..', 'package.json'));
const qrcode = require('qrcode-generator');
const { chromium } = require('playwright');
const PEEPS = JSON.parse(readFileSync(join(HIER, 'peeps-ich.json'), 'utf8'));

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const schrift = (d) => pathToFileURL(join(HIER, 'schrift', d)).href;

// ---------------------------------------------------------------- Farben und Grundstil
const KAP = {
  1: { f: '#5a4fcf', z: '#eceafc', m: '#cbc6f5', t: 'Wer bin ich?', u: 'Identität und Persönlichkeit' },
  2: { f: '#0e8a73', z: '#dcf2ec', m: '#a6dfd1', t: 'Was brauche ich?', u: 'Bedürfnisse und Energie' },
  3: { f: '#e08a0b', z: '#fdf0d8', m: '#f6d39a', t: 'Was kann ich?', u: 'Stärken' },
  4: { f: '#d4446c', z: '#fbe3ea', m: '#f2b3c5', t: 'Was ist mir wichtig?', u: 'Werte und Ziele' },
};
const kv = (n) => `--k:${KAP[n].f};--kz:${KAP[n].z};--km:${KAP[n].m}`;

const BASIS = `
@font-face { font-family: 'Atkinson'; src: url('${schrift('atkinson-regular.ttf')}'); font-weight: 400; font-style: normal; }
@font-face { font-family: 'Atkinson'; src: url('${schrift('atkinson-bold.ttf')}'); font-weight: 700; font-style: normal; }
@font-face { font-family: 'Atkinson'; src: url('${schrift('atkinson-italic.ttf')}'); font-weight: 400; font-style: italic; }
@font-face { font-family: 'Bricolage'; src: url('${schrift('bricolage-500.ttf')}'); font-weight: 500; }
@font-face { font-family: 'Bricolage'; src: url('${schrift('bricolage-700.ttf')}'); font-weight: 700; }
:root { --navy: #1f2b4d; --tinte: #1b2233; --leise: #5b6474; --linie: #c9d0da; --sanft: #f3f5f8; --k: #1f2b4d; --kz: #eef1f6; --km: #c9d0da; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font-family: 'Atkinson', 'Noto Color Emoji', sans-serif; font-size: 11.5pt; line-height: 1.38; color: var(--tinte); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
h1, h2, h3 { font-family: 'Bricolage', 'Atkinson', sans-serif; font-weight: 700; margin: 0; line-height: 1.1; }
p { margin: 0; }
.ic svg { width: 1.05em; height: 1.05em; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; vertical-align: -0.17em; }
.peep svg { height: 100%; width: auto; display: block; }
.peep { display: flex; justify-content: center; }
`;

// Kleine Zeichen (eigene Linien-Icons statt Emoji)
const I = {
  uhr: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  allein: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.6"/><path d="M5 20.5c0-4 3-6.6 7-6.6s7 2.6 7 6.6"/></svg>',
  paar: '<svg viewBox="0 0 24 24"><circle cx="7.6" cy="8.6" r="3"/><circle cx="16.4" cy="8.6" r="3"/><path d="M2 20c0-3.5 2.4-5.6 5.6-5.6s5.6 2.1 5.6 5.6M10.8 20c0-3.5 2.4-5.6 5.6-5.6S22 16.5 22 20"/></svg>',
  gruppe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="6.5" r="2.7"/><circle cx="5.5" cy="10.5" r="2.4"/><circle cx="18.5" cy="10.5" r="2.4"/><path d="M7.5 20c0-3 2-5 4.5-5s4.5 2 4.5 5M1.5 20c0-2.4 1.6-4 4-4M22.5 20c0-2.4-1.6-4-4-4"/></svg>',
  klasse: '<svg viewBox="0 0 24 24"><circle cx="6" cy="7" r="2.2"/><circle cx="12" cy="7" r="2.2"/><circle cx="18" cy="7" r="2.2"/><circle cx="9" cy="15" r="2.2"/><circle cx="15" cy="15" r="2.2"/><path d="M3 21h18"/></svg>',
  raum: '<svg viewBox="0 0 24 24"><path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/></svg>',
  birne: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/></svg>',
  stift: '<svg viewBox="0 0 24 24"><path d="M4 20l1-4L16 5l3 3L8 19l-4 1zM14 7l3 3"/></svg>',
  karten: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="11" height="15" rx="2"/><path d="M8 3.5l10.5 2.3c1 .2 1.6 1.2 1.4 2.2l-2.4 11"/></svg>',
  stern: '<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z"/></svg>',
  haus: '<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7M5 9.5V20h14V9.5"/></svg>',
  schule: '<svg viewBox="0 0 24 24"><path d="M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/></svg>',
  herz: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></svg>',
  schloss: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  lachen: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.6 2.4 2.4 4 2.4s3-.8 4-2.4M9 9.5h.01M15 9.5h.01"/></svg>',
  ohr: '<svg viewBox="0 0 24 24"><path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0"/><path d="M10 9.5a2 2 0 0 1 4 0"/></svg>',
};
const ic = (n) => `<span class="ic">${I[n]}</span>`;
const meta = (...t) => `<span class="meta">${t.map(([i, x]) => `<span>${ic(i)} ${esc(x)}</span>`).join('')}</span>`;
const peep = (k, h, extra = '') => `<div class="peep" style="height:${h}mm;${extra}">${PEEPS[k]}</div>`;
const zeilen = (n, h = 8.5) => `<div class="zeilen">${('<div class="zeile" style="height:' + h + 'mm"></div>').repeat(n)}</div>`;
const frage = (t, n = 1, h) => `<div class="frage"><p>${t}</p>${zeilen(n, h)}</div>`;
const wissen = (t) => `<div class="wissen"><span class="wissen-ic">${I.birne}</span><div><b>Gut zu wissen.</b> ${t}</div></div>`;
const ueb = (nr, t, m) => `<div class="ueb"><div class="ueb-zeile"><span class="ueb-nr">Übung ${nr}</span>${m}</div><h2>${t}</h2></div>`;

// ---------------------------------------------------------------- Heft: Grundstil
const HEFT_CSS = `
@page { size: A4; margin: 0; }
.seite { width: 210mm; height: 297mm; padding: 9mm 13mm 14mm; position: relative; overflow: hidden; display: flex; flex-direction: column; gap: 3.4mm; break-after: page; }
.kopf { display: flex; justify-content: space-between; align-items: center; font: 700 8pt 'Bricolage'; letter-spacing: .1em; text-transform: uppercase; color: var(--leise); flex: none; }
.kopf-k { display: inline-flex; align-items: center; gap: 2mm; background: var(--kz); color: var(--k); border-radius: 99px; padding: 1mm 3.5mm 1mm 1mm; letter-spacing: .06em; }
.kopf-k b { background: var(--k); color: #fff; width: 5.4mm; height: 5.4mm; border-radius: 50%; display: grid; place-items: center; font-size: 8.5pt; letter-spacing: 0; }
.fuss { position: absolute; left: 13mm; right: 13mm; bottom: 6mm; display: flex; justify-content: space-between; align-items: center; font-size: 8pt; color: var(--leise); }
.fuss .nr { width: 7mm; height: 7mm; border-radius: 50%; background: var(--k); color: #fff; display: grid; place-items: center; font: 700 8.5pt 'Bricolage'; }
.ueb { display: grid; gap: 1.2mm; flex: none; }
.ueb-zeile { display: flex; align-items: center; gap: 3mm; flex-wrap: wrap; }
.ueb-nr { background: var(--k); color: #fff; font: 700 8.5pt 'Bricolage'; letter-spacing: .06em; text-transform: uppercase; padding: 1mm 3mm; border-radius: 99px; }
.meta { display: inline-flex; gap: 3.5mm; color: var(--k); font-size: 9.5pt; font-weight: 700; }
.ueb h2 { font-size: 20pt; letter-spacing: -.01em; }
.lead { font-size: 11.5pt; }
.teil { display: flex; align-items: center; gap: 2.5mm; font: 700 12.5pt 'Bricolage'; color: var(--k); flex: none; }
.teil b { background: var(--kz); color: var(--k); border: 0.5mm solid var(--k); width: 6.5mm; height: 6.5mm; border-radius: 50%; display: grid; place-items: center; font-size: 9.5pt; flex: none; }
.frage { display: grid; gap: .5mm; flex: none; }
.frage > p { font-weight: 700; }
.zeilen { display: grid; }
.zeile { border-bottom: 0.3mm solid var(--linie); }
.box { border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 3mm 4mm; display: grid; gap: 2mm; flex: none; }
.box.voll { background: var(--kz); border-color: var(--kz); }
.wissen { display: grid; grid-template-columns: 9mm 1fr; gap: 2.5mm; align-items: start; background: var(--kz); border-radius: 3.5mm; padding: 3mm 4mm; font-size: 10.5pt; flex: none; }
.wissen b { color: var(--k); }
.wissen-ic { width: 9mm; height: 9mm; border-radius: 50%; background: var(--k); color: #fff; display: grid; place-items: center; }
.wissen-ic svg { width: 5.5mm; height: 5.5mm; fill: none; stroke: #fff; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.zeichnen { border: 0.5mm dashed var(--km); border-radius: 4mm; flex: 1 1 auto; min-height: 30mm; position: relative; }
.zeichnen .lab { position: absolute; top: 2.5mm; left: 3.5mm; right: 3.5mm; font-size: 10pt; color: var(--leise); display: flex; gap: 2mm; align-items: flex-start; }
.zeichnen .lab .ic { color: var(--k); }
.zwei { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.schritte { margin: 0; padding: 0; list-style: none; display: grid; gap: 1.2mm; counter-reset: s; }
.schritte li { counter-increment: s; position: relative; padding-left: 8.5mm; min-height: 6mm; }
.schritte li::before { content: counter(s); position: absolute; left: 0; top: .2mm; width: 5.6mm; height: 5.6mm; border-radius: 50%; background: var(--k); color: #fff; font: 700 8.5pt/5.6mm 'Bricolage'; text-align: center; }
.sprecher { display: flex; align-items: flex-end; gap: 2mm; flex: none; }
.blase { background: #fff; border: 0.45mm solid var(--k); border-radius: 4mm; padding: 2mm 3.2mm; font-size: 10.5pt; position: relative; margin-bottom: 10mm; max-width: 70mm; }
.blase::before { content: ""; position: absolute; left: -2.6mm; bottom: 3mm; width: 4mm; height: 4mm; background: #fff; border-left: 0.45mm solid var(--k); border-bottom: 0.45mm solid var(--k); transform: rotate(45deg); }
.chip { display: inline-flex; align-items: center; gap: 1.5mm; border-radius: 99px; padding: .6mm 3mm; font-weight: 700; font-size: 10pt; }
/* Abschluss */
.ende { background: var(--k); color: #fff; border-radius: 4mm; padding: 4mm 5mm; display: grid; grid-template-columns: 1fr 34mm; gap: 3mm 5mm; flex: none; }
.ende h3 { font-size: 15pt; grid-column: 1 / -1; display: flex; align-items: center; gap: 2mm; }
.ende .satz2 { display: grid; gap: .5mm; }
.ende .satz2 p { font-size: 10.5pt; }
.ende .zeile { border-color: rgba(255,255,255,.55); }
.ende .sterne { display: flex; gap: 1.2mm; }
.ende .sterne svg { width: 5.6mm; height: 5.6mm; fill: none; stroke: #fff; stroke-width: 1.6; stroke-linejoin: round; }
.ende .rechts { display: flex; flex-direction: column; justify-content: center; gap: 2mm; align-items: center; }
/* Kapitelanfang */
.opener { padding-top: 0; }
.op-band { margin: 0 -13mm; height: 122mm; background: var(--k); color: #fff; position: relative; padding: 16mm 13mm 0; flex: none; }
.op-band::before { content: ""; position: absolute; right: -30mm; top: -40mm; width: 150mm; height: 150mm; border-radius: 50%; background: var(--km); opacity: .25; }
.op-band::after { content: ""; position: absolute; right: 50mm; bottom: -14mm; width: 52mm; height: 52mm; border-radius: 50%; border: 3mm solid #fff; opacity: .16; }
.op-kicker { font: 700 9pt 'Bricolage'; letter-spacing: .16em; text-transform: uppercase; opacity: .85; position: relative; }
.op-nr { font: 700 92pt/0.9 'Bricolage'; position: relative; margin-top: 4mm; color: var(--km); }
.op-band h1 { font-size: 36pt; position: relative; margin-top: 2mm; max-width: 110mm; }
.op-unter { font-size: 13pt; opacity: .9; position: relative; margin-top: 1.5mm; }
.op-peep { position: absolute; right: 16mm; bottom: -26mm; z-index: 2; }
.op-darum { margin-top: 6mm; max-width: 125mm; display: grid; gap: 1.5mm; flex: none; }
.op-darum h3, .op-heute h3 { font-size: 13pt; color: var(--k); }
.op-darum p { font-size: 12pt; }
.op-heute { display: grid; gap: 1mm; flex: none; margin-top: 2mm; }
.op-zeile { display: grid; grid-template-columns: 12mm 1fr auto; align-items: center; gap: 3mm; border-bottom: 0.3mm solid var(--km); padding: 2mm 0; }
.op-zeile .n { font: 700 11pt 'Bricolage'; color: var(--k); background: var(--kz); border-radius: 2mm; text-align: center; padding: .8mm 0; }
.op-zeile b { font-size: 12.5pt; }
.op-zeile .meta { font-size: 9pt; color: var(--leise); }
.op-frage { margin-top: auto; background: var(--kz); border-radius: 4mm; padding: 5mm 6mm; display: grid; gap: 1mm; flex: none; }
.op-frage span { font: 700 8.5pt 'Bricolage'; letter-spacing: .12em; text-transform: uppercase; color: var(--k); }
.op-frage p { font: 700 19pt/1.15 'Bricolage'; color: var(--tinte); }
/* Umschlag */
.deckel { padding-top: 0; gap: 0; }
.d-band { margin: 0 -13mm; height: 224mm; background: var(--navy); color: #fff; position: relative; padding: 18mm 13mm 0; flex: none; overflow: hidden; }
.d-kicker { font: 700 10pt 'Bricolage'; letter-spacing: .22em; text-transform: uppercase; color: #aebde6; }
.d-band h1 { font-size: 64pt; letter-spacing: -.02em; margin-top: 3mm; }
.d-band .d-unter { font-size: 14pt; max-width: 72mm; margin-top: 3mm; color: #dfe6f7; }
.rose { position: absolute; right: 4mm; top: 12mm; width: 122mm; height: 122mm; }
.d-figuren { display: flex; justify-content: center; align-items: flex-end; gap: 3mm; margin-top: -70mm; position: relative; z-index: 2; flex: none; }
.d-unten { margin-top: auto; display: grid; gap: 4mm; flex: none; }
.d-kapitel { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; }
.d-kapitel span { border-radius: 99px; padding: 1.2mm 2.5mm 1.2mm 1.2mm; font: 700 9.5pt 'Bricolage'; display: flex; align-items: center; gap: 1.8mm; white-space: nowrap; }
.d-kapitel b { color: #fff; width: 6mm; height: 6mm; border-radius: 50%; display: grid; place-items: center; font-size: 9pt; flex: none; }
.name { display: grid; grid-template-columns: auto 1fr auto 30mm; gap: 3mm; align-items: end; font-size: 11pt; color: var(--leise); }
.name .l { border-bottom: 0.4mm solid var(--linie); height: 8mm; }
/* Inhalt */
.inhalt { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.ik { border-radius: 4mm; padding: 4mm; display: grid; gap: 1.5mm; background: var(--kz); align-content: start; }
.ik .ik-kopf { display: flex; align-items: center; gap: 3mm; }
.ik .ik-nr { width: 10mm; height: 10mm; border-radius: 50%; background: var(--k); color: #fff; display: grid; place-items: center; font: 700 14pt 'Bricolage'; flex: none; }
.ik h3 { font-size: 15pt; color: var(--k); }
.ik ul { margin: 0; padding-left: 4.5mm; font-size: 10pt; }
.ik .klein { font-size: 9pt; color: var(--leise); }
.regeln { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.regeln div { border: 0.4mm solid var(--linie); border-radius: 3.5mm; padding: 3mm; font-size: 10pt; display: grid; gap: 1.5mm; }
.regeln .ic { color: var(--navy); font-size: 14pt; }
.legende { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm 4mm; font-size: 10pt; color: var(--tinte); flex: none; }
.legende .ic { color: var(--navy); }
h3.abschnitt { font-size: 13pt; color: var(--navy); flex: none; }
/* Kapitel 1 */
.ichbin { display: grid; grid-template-columns: 1fr 1fr; gap: 0 6mm; flex: none; }
.ib { display: grid; grid-template-columns: 6mm auto 1fr 7mm; gap: 1.5mm; align-items: end; height: 10.5mm; border-bottom: 0.3mm solid var(--linie); padding-bottom: .8mm; }
.ib .n { font: 700 9pt 'Bricolage'; color: var(--k); }
.ib .t { font-weight: 700; color: var(--leise); font-size: 10.5pt; }
.ib .kast { width: 6.5mm; height: 6.5mm; border: 0.4mm solid var(--k); border-radius: 1.4mm; }
.kat { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.kat div { border-radius: 3mm; padding: 2.2mm 3mm; font-size: 9.5pt; background: var(--kz); }
.kat b { display: inline-grid; place-items: center; width: 6mm; height: 6mm; border-radius: 1.4mm; background: var(--k); color: #fff; font: 700 10pt 'Bricolage'; margin-right: 1.5mm; }
.mol-oben { display: grid; grid-template-columns: 76mm 1fr; gap: 5mm; align-items: center; flex: none; }
.mol-bsp { background: var(--sanft); border-radius: 3.5mm; padding: 2mm 3mm; }
.mol-bsp .lab { font-size: 8.5pt; color: var(--leise); font-weight: 700; text-transform: uppercase; letter-spacing: .08em; }
.orte { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.orte div { border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; gap: 1mm; }
.orte h4 { margin: 0; font: 700 11pt 'Bricolage'; color: var(--k); display: flex; gap: 1.5mm; align-items: center; }
.ll-kopf { display: grid; grid-template-columns: 30mm 1fr 30mm; align-items: end; gap: 3mm; flex: none; }
.ll-balken { height: 9mm; border-radius: 99px; background: linear-gradient(90deg, var(--kz), var(--k)); display: flex; justify-content: space-between; align-items: center; padding: 0 4mm; font: 700 10pt 'Bricolage'; margin-bottom: 4mm; }
.ll-balken span:first-child { color: var(--k); } .ll-balken span:last-child { color: #fff; }
.skala { display: grid; grid-template-columns: 1fr 52mm; gap: 1.3mm 4mm; align-items: center; flex: none; }
.skala .aussage { font-size: 10.5pt; }
.skala .reihe { display: flex; align-items: center; justify-content: space-between; position: relative; }
.skala .reihe::before { content: ""; position: absolute; left: 2mm; right: 2mm; top: 50%; border-top: 0.35mm solid var(--km); }
.skala .reihe i { width: 4.2mm; height: 4.2mm; border-radius: 50%; border: 0.45mm solid var(--k); background: #fff; position: relative; }
.skala .ende-lab { display: flex; justify-content: space-between; font-size: 8pt; color: var(--leise); grid-column: 2; margin-top: -.5mm; }
table.test { width: 100%; border-collapse: collapse; font-size: 10pt; flex: none; }
table.test td { padding: 1.4mm 1.5mm; border-bottom: 0.3mm solid var(--linie); vertical-align: middle; }
table.test tr:nth-child(odd) td { background: #f8f7fe; }
table.test td.n { width: 6mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.test td.st { width: 48mm; font-weight: 700; }
table.test .opt { display: flex; gap: 1.8mm; align-items: center; }
table.test .opt i { flex: none; width: 4.2mm; height: 4.2mm; border: 0.45mm solid var(--k); border-radius: 1mm; background: #fff; }
table.test .opt b { color: var(--k); }
.auswertung { display: grid; grid-template-columns: auto 1fr; gap: 5mm; align-items: center; flex: none; }
.ausw-zahl { font: 700 12pt 'Bricolage'; display: flex; align-items: flex-end; gap: 2mm; }
.ausw-zahl .l { width: 14mm; border-bottom: 0.45mm solid var(--k); height: 7mm; }
.zahlbalken { display: grid; grid-template-columns: repeat(11, 1fr); border-radius: 2mm; overflow: hidden; }
.zahlbalken span { text-align: center; font: 700 9pt 'Bricolage'; padding: 1.5mm 0; border-right: 0.3mm solid #fff; }
.zonen { display: grid; grid-template-columns: 4fr 3fr 4fr; text-align: center; font-size: 8.5pt; font-weight: 700; color: var(--leise); margin-top: .8mm; }
.typen { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.typ { border-radius: 3.5mm; padding: 3mm; display: grid; gap: 1.2mm; font-size: 9.5pt; align-content: start; }
.typ h4 { margin: 0; font: 700 12.5pt 'Bricolage'; }
.typ dl { margin: 0; } .typ dt { font-weight: 700; margin-top: .8mm; } .typ dd { margin: 0; }
.poster { display: grid; grid-template-columns: 1fr 1fr; border: 0.5mm solid var(--k); border-radius: 3.5mm; overflow: hidden; flex: none; }
.poster div { padding: 2.5mm 3.5mm; font-size: 10pt; min-height: 22mm; }
.poster div:first-child { border-right: 0.5mm dashed var(--km); }
.poster b { display: block; color: var(--k); font-family: 'Bricolage'; font-size: 11pt; margin-bottom: 1mm; }
/* Kapitel 2 */
.placemat-zeile { display: grid; grid-template-columns: 48mm 1fr; gap: 6mm; align-items: center; flex: none; }
.familien { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5mm; flex: none; }
.fam { border-radius: 3.5mm; padding: 2.5mm; display: grid; gap: 1mm; justify-items: center; text-align: center; font-size: 8.8pt; align-content: start; }
.fam .e { font-family: 'Noto Color Emoji'; font-size: 17pt; line-height: 1.1; }
.fam h4 { margin: 0; font: 700 10.5pt 'Bricolage'; display: flex; gap: 1.2mm; align-items: center; }
.fam h4 b { color: #fff; border-radius: 1.2mm; width: 5mm; height: 5mm; display: grid; place-items: center; font-size: 8.5pt; }
.liste-ep { display: grid; }
.liste-ep .z { display: flex; align-items: flex-end; justify-content: flex-end; gap: 1.2mm; height: 8.6mm; border-bottom: 0.3mm solid var(--linie); padding-bottom: 1mm; }
.liste-ep .z i { width: 3.6mm; height: 3.6mm; border-radius: 50%; border: 0.4mm solid currentColor; display: inline-block; }
.ep-kopf { font: 700 11.5pt 'Bricolage'; display: flex; align-items: center; gap: 2mm; }
.kurven-kopf { display: grid; grid-template-columns: 1fr auto; gap: 4mm; align-items: end; flex: none; }
.bsp-reihe { display: grid; grid-template-columns: 24mm 54mm 1fr; gap: 3mm; align-items: center; flex: none; }
.bsp-reihe .blase { margin-bottom: 0; max-width: none; }
.pfeile { display: flex; align-items: center; gap: 2mm; flex-wrap: wrap; }
.pfeile .pf { color: var(--k); font-weight: 700; font-size: 13pt; }
.satz { display: flex; align-items: flex-end; gap: 1.5mm; font-size: 11.5pt; white-space: nowrap; flex: none; }
.satz .l { flex: 1; border-bottom: 0.3mm solid var(--linie); height: 8mm; }
.vorwurf { display: grid; grid-template-columns: 74mm 1fr 1fr; gap: 1.5mm 4mm; align-items: end; font-size: 10.5pt; flex: none; }
.vorwurf .q { font-weight: 700; min-height: 8mm; display: flex; align-items: flex-end; }
.ichsatz { display: grid; grid-template-columns: 46mm 1fr; gap: 0 3mm; align-items: end; }
.ichsatz .st { font-weight: 700; color: var(--k); height: 9mm; display: flex; align-items: flex-end; font-size: 10.5pt; }
.ichsatz .l { border-bottom: 0.3mm solid var(--linie); height: 9mm; }
.vorwurf .kl { font-size: 8.5pt; color: var(--leise); font-weight: 700; text-transform: uppercase; letter-spacing: .06em; }
.vorwurf .l { border-bottom: 0.3mm solid var(--linie); height: 8mm; }
.kompass-zeile { display: grid; grid-template-columns: 90mm 1fr; gap: 5mm; align-items: center; flex: none; }
.hilfen { display: grid; grid-template-columns: 40mm 1fr; gap: 1.6mm 3mm; align-items: end; flex: none; }
.hilfen .hf { border-radius: 99px; padding: 1mm 2.5mm 1mm 1mm; font: 700 10pt 'Bricolage'; display: flex; align-items: center; gap: 1.8mm; }
.hilfen .hf b { color: #fff; width: 5.5mm; height: 5.5mm; border-radius: 50%; display: grid; place-items: center; font-size: 8.5pt; }
.hilfen .l { border-bottom: 0.3mm solid var(--linie); height: 7mm; }
.plan { background: var(--kz); border-radius: 3.5mm; padding: 3mm 4mm; display: grid; gap: 1.5mm; flex: none; }
.plan .satz { font-weight: 700; }
`;

const kopf = (n) => `<div class="kopf"><span class="kopf-k"><b>${n}</b>${esc(KAP[n].t)}</span><span>Kompass #01 · Ich</span></div>`;
let SEITE = 0;
const fuss = (txt = 'Du entscheidest, was du anderen zeigst.') => `<div class="fuss"><span>${txt}</span><span class="nr">${++SEITE}</span></div>`;
const seite = (n, inhalt) => `<section class="seite" style="${kv(n)}">${kopf(n)}${inhalt}${fuss()}</section>`;

function opener(n, darum, heute, leitfrage, figur) {
  return `<section class="seite opener" style="${kv(n)}">
    <div class="op-band"><div class="op-kicker">Kompass #01 · Kapitel ${n} · Doppelstunde</div><div class="op-nr">${n}</div><h1>${esc(KAP[n].t)}</h1><p class="op-unter">${esc(KAP[n].u)}</p>
      <div class="op-peep">${peep(figur, 118)}</div></div>
    <div class="op-darum"><h3>Darum geht’s</h3><p>${darum}</p></div>
    <div class="op-heute"><h3>Das machst du heute</h3>${heute.map(([nr, t, m]) => `<div class="op-zeile"><span class="n">${nr}</span><b>${t}</b>${m}</div>`).join('')}</div>
    <div class="op-frage"><span>Die große Frage</span><p>${leitfrage}</p></div>
    ${fuss('')}</section>`;
}

const ende = (saetze) => `<div class="ende"><h3>${ic('stern')} Das nehme ich mit</h3>
  <div style="display:grid;gap:2.5mm">${saetze.map((s) => `<div class="satz2"><p>${s}</p>${zeilen(1, 7.5)}</div>`).join('')}</div>
  <div class="rechts"><p style="font-size:9.5pt;text-align:center">So fand ich<br>dieses Kapitel:</p><div class="sterne">${I.stern.repeat(5)}</div><p style="font-size:8.5pt;opacity:.85;text-align:center">Mal so viele Sterne<br>aus, wie du willst.</p></div></div>`;

// ---------------------------------------------------------------- Grafiken
function kompassRose() {
  const c = 60;
  let s = `<svg viewBox="0 0 120 120" width="100%" height="100%">`;
  for (const r of [52, 40, 28]) s += `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#ffffff" stroke-opacity="${r === 52 ? 0.35 : 0.18}" stroke-width="${r === 52 ? 0.8 : 0.5}"/>`;
  for (let a = 0; a < 360; a += 15) { const r1 = a % 45 === 0 ? 47 : 49.5, sn = Math.sin((a * Math.PI) / 180), cs = Math.cos((a * Math.PI) / 180); s += `<line x1="${c + r1 * sn}" y1="${c - r1 * cs}" x2="${c + 52 * sn}" y2="${c - 52 * cs}" stroke="#fff" stroke-opacity=".5" stroke-width=".5"/>`; }
  const spitze = (a, len, br) => { const rad = (a * Math.PI) / 180; return [[c + len * Math.sin(rad), c - len * Math.cos(rad)], [c + br * Math.sin(rad - Math.PI / 2), c - br * Math.cos(rad - Math.PI / 2)], [c + br * Math.sin(rad + Math.PI / 2), c - br * Math.cos(rad + Math.PI / 2)]]; };
  for (const a of [45, 135, 225, 315]) { const [t, l, r] = spitze(a, 27, 4); s += `<polygon points="${t} ${l} ${c},${c} ${r}" fill="#ffffff" fill-opacity=".5"/>`; }
  [[0, 1], [90, 2], [180, 3], [270, 4]].forEach(([a, k]) => { const [t, l, r] = spitze(a, 45, 7); s += `<polygon points="${t} ${l} ${c},${c}" fill="${KAP[k].f}"/><polygon points="${t} ${r} ${c},${c}" fill="${KAP[k].m}"/>`; });
  s += `<circle cx="${c}" cy="${c}" r="4" fill="#fff"/><circle cx="${c}" cy="${c}" r="1.6" fill="#1f2b4d"/>`;
  for (const [x, y, k] of [[c, 3.5, 1], [116.5, c, 2], [c, 116.5, 3], [3.5, c, 4]]) s += `<circle cx="${x}" cy="${y}" r="3.4" fill="${KAP[k].f}" stroke="#fff" stroke-width=".5"/><text x="${x}" y="${y + 1.5}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4.2" fill="#fff">${k}</text>`;
  return s + '</svg>';
}

function molekuel(n, rx, ry, ri, rc, b, h, beschriftung) {
  const cx = b / 2, cy = h / 2, gross = b > 150;
  const pos = Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n - Math.PI / 2; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  let s = `<svg viewBox="0 0 ${b} ${h}" width="100%" height="100%">`;
  for (const [x, y] of pos) s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#cbc6f5" stroke-width="${gross ? 0.8 : 0.6}"/>`;
  pos.forEach(([x, y], i) => {
    const t = beschriftung ? beschriftung[i] : null;
    s += `<circle cx="${x}" cy="${y}" r="${ri}" fill="${t && t[1] ? '#cbc6f5' : '#fff'}" stroke="#5a4fcf" stroke-width="${gross ? 0.7 : 0.5}"/>`;
    if (t) t[0].split('|').forEach((z, j, all) => (s += `<text x="${x}" y="${y + (j - (all.length - 1) / 2) * 4 + 1.2}" text-anchor="middle" font-family="Atkinson" font-size="3.3" fill="#1b2233">${esc(z)}</text>`));
    if (t && t[2]) s += `<text x="${x + ri * 0.72}" y="${y - ri * 0.55}" font-size="5" fill="#e08a0b">★</text>`;
  });
  s += `<circle cx="${cx}" cy="${cy}" r="${rc}" fill="#eceafc" stroke="#5a4fcf" stroke-width="${gross ? 1 : 0.7}"/><text x="${cx}" y="${cy - rc + (gross ? 7 : 5)}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${gross ? 4.6 : 3.4}" fill="#5a4fcf">ICH</text>`;
  if (beschriftung) s += `<text x="${cx}" y="${cy + 2.6}" text-anchor="middle" font-family="Atkinson" font-weight="700" font-size="4" fill="#1b2233">Malik</text>`;
  return s + '</svg>';
}

function energiekurve() {
  const x0 = 17, x1 = 178, y0 = 5, y1 = 52, uhr = [7, 9, 11, 13, 15, 17, 19, 21, 23];
  const xs = (i) => x0 + (i * (x1 - x0)) / (uhr.length - 1);
  let g = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${(y1 - y0) / 2}" fill="#eefaf6"/><rect x="${x0}" y="${(y0 + y1) / 2}" width="${x1 - x0}" height="${(y1 - y0) / 2}" fill="#f7f8fa"/>`;
  for (let i = 0; i < uhr.length; i++) g += `<line x1="${xs(i)}" y1="${y0}" x2="${xs(i)}" y2="${y1}" stroke="#dfe5e1" stroke-width="0.3"/><text x="${xs(i)}" y="${y1 + 5}" font-size="3.4" text-anchor="middle" fill="#5b6474" font-family="Atkinson">${uhr[i]} Uhr</text>`;
  for (const [y, t] of [[y0 + 2, 'viel'], [(y0 + y1) / 2 + 1, 'mittel'], [y1, 'wenig']]) g += `<text x="${x0 - 2}" y="${y}" font-size="3.4" text-anchor="end" fill="#5b6474" font-family="Atkinson">${t}</text>`;
  return `<svg viewBox="0 0 184 60" width="100%" style="height:60mm;flex:none">${g}<line x1="${x0}" y1="${(y0 + y1) / 2}" x2="${x1}" y2="${(y0 + y1) / 2}" stroke="#a6dfd1" stroke-width="0.4" stroke-dasharray="1.5 1.5"/>
    <line x1="${x0}" y1="${y1}" x2="${x1}" y2="${y1}" stroke="#0e8a73" stroke-width="0.6"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="#0e8a73" stroke-width="0.6"/></svg>`;
}

function placematSvg(gross) {
  const w = 100, m = 30, sw = gross ? 0.5 : 1;
  const fs = gross ? 3.2 : 7;
  const lab = gross ? ['Feld 1', 'Feld 2', 'Feld 3', 'Feld 4'] : ['1', '2', '3', '4'];
  const t = (x, y, txt, rot) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${fs}" fill="#0e8a73"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}>${txt}</text>`;
  return `<svg viewBox="0 0 ${w} ${w}" width="100%" height="100%"><rect x="1" y="1" width="${w - 2}" height="${w - 2}" rx="3" fill="#fff" stroke="#0e8a73" stroke-width="${sw}"/>
    <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${w - 2 * m}" rx="2" fill="#dcf2ec" stroke="#0e8a73" stroke-width="${sw}"/>
    ${[[1, 1, m, m], [w - 1, 1, w - m, m], [w - 1, w - 1, w - m, w - m], [1, w - 1, m, w - m]].map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#0e8a73" stroke-width="${sw}"/>`).join('')}
    ${t(50, gross ? 8 : 18, lab[0])}${t(gross ? 92 : 86, 50, lab[1], 90)}${t(50, gross ? 95 : 88, lab[2])}${t(gross ? 8 : 14, 50, lab[3], -90)}
    <text x="50" y="${gross ? 35 : 52}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${gross ? 3.4 : 6}" fill="#0e8a73">${gross ? 'Mitte: unsere Top 5' : 'Mitte'}</text></svg>`;
}

function radar() {
  const c = [62, 60], R = 38, fam = Object.values(FAMILIEN), n = fam.length;
  const pt = (i, r) => { const a = (i * 2 * Math.PI) / n - Math.PI / 2; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; };
  let s = `<svg viewBox="0 0 124 116" width="100%" height="100%">`;
  for (let k = 5; k >= 1; k--) s += `<polygon points="${fam.map((_, i) => pt(i, (R * k) / 5).join(',')).join(' ')}" fill="${k % 2 ? '#f3faf8' : '#ffffff'}" stroke="#a6dfd1" stroke-width="0.4"/>`;
  fam.forEach((f, i) => {
    const [x, y] = pt(i, R); s += `<line x1="${c[0]}" y1="${c[1]}" x2="${x}" y2="${y}" stroke="${f.farbe}" stroke-width="0.7"/>`;
    for (let k = 1; k <= 5; k++) { const [px, py] = pt(i, (R * k) / 5); s += `<circle cx="${px}" cy="${py}" r="1.1" fill="#fff" stroke="${f.farbe}" stroke-width="0.45"/>`; }
    const [lx, ly] = pt(i, R + 9); s += `<text x="${lx}" y="${ly + 1.4}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4.2" fill="${f.farbe}">${esc(f.t)}</text>`;
  });
  for (let k = 1; k <= 5; k++) { const [px, py] = pt(0, (R * k) / 5); s += `<text x="${px + 2.4}" y="${py + 1.2}" font-family="Atkinson" font-size="2.8" fill="#5b6474">${k}</text>`; }
  return s + '</svg>';
}

// ---------------------------------------------------------------- Heft
function heft() {
  SEITE = 0;
  const s = [];
  // Umschlag
  s.push(`<section class="seite deckel">
    <div class="d-band"><div class="d-kicker">Kompass · Heft #01</div><h1>Ich</h1><p class="d-unter">Wer bin ich? Was brauche ich? Was kann ich? Was ist mir wichtig?</p><div class="rose">${kompassRose()}</div></div>
    <div class="d-figuren">${peep('u-lina', 78)}${peep('u-yusuf', 82)}${peep('u-nele', 60)}${peep('u-jana', 80)}${peep('u-finn', 80)}${peep('u-sami', 82)}</div>
    <div class="d-unten"><div class="d-kapitel">${[1, 2, 3, 4].map((n) => `<span style="background:${KAP[n].z};color:${KAP[n].f}"><b style="background:${KAP[n].f}">${n}</b>${esc(KAP[n].t)}</span>`).join('')}</div><div class="name"><span>Name</span><span class="l"></span><span>Klasse</span><span class="l"></span></div></div>
    ${fuss('Kompass · Lebenskompetenzen')}</section>`);
  // Inhalt
  const ik = (n, items, zeit) => `<div class="ik" style="${kv(n)}"><div class="ik-kopf"><span class="ik-nr">${n}</span><div><h3>${esc(KAP[n].t)}</h3><span class="klein">${esc(KAP[n].u)} · ${zeit}</span></div></div><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
  s.push(`<section class="seite" style="--k:#1f2b4d;--kz:#eef1f6;--km:#c9d0da">
    <div class="kopf"><span class="kopf-k"><b>#</b>Dein Heft</span><span>Kompass #01 · Ich</span></div>
    <div class="ueb"><h2 style="font-size:24pt">Ein Kompass für dich</h2></div>
    <p class="lead" style="max-width:160mm">Ein Kompass zeigt die Richtung. Dieses Heft schreibt dir keine Richtung vor. Es hilft dir, deine eigene zu finden: Wer bist du, was brauchst du, was kannst du und was ist dir wichtig? Du wirst schreiben, Karten legen, dich im Raum aufstellen, in Gruppen arbeiten und mit anderen reden. Richtig oder falsch gibt es dabei nicht.</p>
    <div class="inhalt">
      ${ik(1, ['Zehnmal „Ich bin …“', 'Mein Identitätsmolekül', 'Eher laut, eher leise?', 'Was wir voneinander brauchen'], 'Doppelstunde')}
      ${ik(2, ['Was Menschen brauchen', 'Meine Energie', 'Was steckt hinter dem Gefühl?', 'Mein Bedürfnis-Kompass'], 'Doppelstunde')}
      ${ik(3, ['Stärkenkarten', 'Stärken-Interview', 'Warme Dusche', 'Mein Stärkenbaum'], 'Doppelstunde · folgt')}
      ${ik(4, ['Wertekarten sortieren', 'Werte im Alltag', 'Ein kleines Ziel: WOOP'], 'Doppelstunde · folgt')}
    </div>
    <h3 class="abschnitt">Unsere Regeln</h3>
    <div class="regeln">
      <div>${ic('schloss')}<span><b>Du entscheidest,</b> was du erzählst. „Möchte ich nicht sagen“ ist immer erlaubt. Fragen mit Schloss sind nur für dich.</span></div>
      <div>${ic('lachen')}<span><b>Wir lachen</b> über Witze, nicht über Menschen.</span></div>
      <div>${ic('ohr')}<span><b>Was hier erzählt wird,</b> bleibt im Raum.</span></div>
    </div>
    <h3 class="abschnitt">Die Zeichen im Heft</h3>
    <div class="legende">
      <span>${ic('uhr')} so lange dauert es</span><span>${ic('allein')} allein</span><span>${ic('paar')} zu zweit</span><span>${ic('gruppe')} in der Gruppe</span>
      <span>${ic('klasse')} mit der Klasse</span><span>${ic('raum')} Bewegung im Raum</span><span>${ic('stift')} zeichnen</span><span>${ic('karten')} mit Karten</span>
    </div>
    <div class="zeichnen"><div class="lab">${ic('stift')} <span><b>Mach das Heft zu deinem:</b> Schreib deinen Namen groß in dieses Feld und gestalte ihn so, wie du bist.</span></div></div>
    ${fuss()}</section>`);

  // ---------------- Kapitel 1
  s.push(opener(1, 'Du bist mehr als dein Name, deine Noten oder das, was andere über dich denken. In diesem Kapitel schaust du dir an, aus welchen Teilen du bestehst, zu welchen Gruppen du gehörst und wie du tickst: eher laut, eher leise oder irgendwo dazwischen.', [
    ['1.1', 'Zehnmal „Ich bin …“', meta(['uhr', '15 Min'], ['allein', 'allein'], ['paar', 'zu zweit'])],
    ['1.2', 'Mein Identitätsmolekül', meta(['uhr', '30 Min'], ['stift', 'zeichnen'], ['klasse', 'Klasse'])],
    ['1.3', 'Eher laut, eher leise?', meta(['uhr', '35 Min'], ['raum', 'Raum'], ['allein', 'Test'])],
    ['1.4', 'Was wir voneinander brauchen', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'])],
  ], 'Was macht mich zu mir?', 'k1-kopf'));

  const kats = [['R', 'Rolle', 'Schwester, Schüler, Torwart'], ['G', 'Gruppe', 'Luxemburger, Fan von …, Gamer'], ['E', 'Eigenschaft', 'lustig, ehrlich, schnell genervt'], ['I', 'Interesse', 'mag Rap, kocht gern']];
  s.push(seite(1, `
    ${ueb('1.1', 'Zehnmal „Ich bin …“', meta(['uhr', '15 Min'], ['allein', 'allein'], ['paar', 'zu zweit']))}
    <div class="zwei" style="grid-template-columns:1fr 62mm;align-items:end">
      <div style="display:grid;gap:2mm"><div class="teil"><b>1</b> Schreiben</div><p class="lead">Du hast <b>drei Minuten</b>. Schreib zehn Sätze, die mit „Ich bin …“ anfangen. Schreib, was dir einfällt, ohne lange nachzudenken. Auch „Ich bin müde“ zählt.</p></div>
      <div class="sprecher">${peep('k1-ichbin', 38)}<div class="blase" style="margin-bottom:17mm">Ich bin … hm. Ich bin Fan von …</div></div>
    </div>
    <div class="ichbin">${Array.from({ length: 10 }, (_, i) => `<div class="ib"><span class="n">${i + 1}</span><span class="t">Ich bin</span><span></span><span class="kast"></span></div>`).join('')}</div>
    <div class="teil"><b>2</b> Sortieren: Schreib in jedes Kästchen einen Buchstaben.</div>
    <div class="kat">${kats.map(([b, t, x]) => `<div><b>${b}</b><strong>${t}</strong><br>z. B. ${x}</div>`).join('')}</div>
    <div class="teil"><b>3</b> Hinschauen</div>
    ${frage('Kreis die drei Sätze ein, die dir am wichtigsten sind. Welchen Buchstaben hast du am häufigsten?', 1)}
    ${frage('Zu zweit: Lies drei Sätze vor, die du zeigen willst. Was hat dich bei deinem Partner überrascht?', 2)}
    ${wissen('Kinder beschreiben sich oft mit dem, was man sieht: „Ich bin groß, ich habe ein Fahrrad.“ Je älter man wird, desto mehr beschreibt man sich mit dem, was innen ist: „Ich bin ehrlich, ich denke viel nach.“ Beides gehört zu dir.')}
  `));

  const bsp = [['große|Schwester', true, true], ['Fußball', false, true], ['Portu-|giesisch', false], ['Luxem-|burgisch', false], ['Gaming', false], ['Rap', false]];
  s.push(seite(1, `
    ${ueb('1.2', 'Mein Identitätsmolekül', meta(['uhr', '30 Min'], ['stift', 'zeichnen'], ['klasse', 'Klasse']))}
    <div class="mol-oben">
      <div class="mol-bsp"><div class="lab">So kann es aussehen</div><div style="height:52mm">${molekuel(6, 42, 26, 10.5, 12, 120, 84, bsp)}</div></div>
      <div style="display:grid;gap:2.5mm"><p>Du gehörst zu vielen Gruppen: Familie, Sprachen, Herkunft, Wohnort, Verein, Musik, Games, Freunde, Glaube … Zusammen ergeben sie dein <b>Identitätsmolekül</b>.</p>
        <ol class="schritte"><li>In die Mitte kommt dein Name.</li><li>In die Kreise schreibst du Gruppen, zu denen du gehörst. <b>Du entscheidest, was du einträgst.</b></li><li>Mal den Kreis aus, der dir im Moment am wichtigsten ist.</li><li>Zeichne einen Stern an Kreise, auf die du stolz bist.</li></ol></div>
    </div>
    <div class="teil"><b>1</b> Dein Molekül</div>
    <div style="flex:1 1 auto;min-height:0;display:flex">${molekuel(8, 66, 54, 17.5, 22, 184, 160)}</div>
  `));

  s.push(seite(1, `
    <div class="teil"><b>2</b> Steh auf, wenn …</div>
    <div class="box voll"><p>Ihr sitzt im Kreis und hört Sätze wie „Steh auf, wenn du mehr als zwei Sprachen sprichst.“ Wenn ein Satz für dich stimmt, stehst du kurz auf, schaust dich um und setzt dich wieder. <b>Du entscheidest selbst, ob du aufstehst.</b> Niemand kommentiert.</p></div>
    ${frage('Bei welchem Satz bist du gern aufgestanden?', 1)}
    ${frage('Wann warst du überrascht, wer alles aufgestanden ist?', 1)}
    ${frage(`${ic('schloss')} Nur für dich: Bist du bei einem Satz sitzen geblieben, obwohl er gestimmt hat? Was hat dich gebremst?`, 2)}
    <div class="teil"><b>3</b> Wo ist welcher Teil wichtig?</div>
    <p>Je nachdem, wo du bist, ist ein anderer Teil von dir vorne. Schreib die Kreise aus deinem Molekül in die passende Spalte. Manche passen in mehrere.</p>
    <div class="orte">${[['haus', 'Zu Hause'], ['schule', 'In der Schule'], ['herz', 'Mit Freunden']].map(([i, t]) => `<div><h4>${ic(i)} ${t}</h4>${zeilen(3, 8)}</div>`).join('')}</div>
    <div class="zwei" style="grid-template-columns:1fr 66mm;align-items:end">
      ${wissen('Identität ist kein fester Stempel. Sie wächst und verändert sich dein ganzes Leben lang. Dass zu Hause ein anderer Teil von dir vorne ist als in der Schule, ist normal. Es heißt nicht, dass du dich verstellst.')}
      <div class="sprecher">${peep('k1-molekuel', 42)}<div class="blase" style="margin-bottom:18mm">Zu Hause bin ich vor allem große Schwester.</div></div>
    </div>
    ${frage('Zu welcher Gruppe würdest du gern gehören? Was müsstest du dafür tun?', 2)}
  `));

  const aussagen = ['Nach einem langen Tag will ich vor allem meine Ruhe.', 'In einer neuen Gruppe rede ich schnell mit.', 'Ich denke lieber erst nach, bevor ich etwas sage.', 'Wenn es laut und voll ist, bekomme ich gute Laune.', 'Am Wochenende bin ich am liebsten mit vielen Leuten unterwegs.'];
  const test = [
    ['Nach einem langen Schultag …', 'will ich Leute treffen.', 'will ich meine Ruhe.'],
    ['In einer neuen Gruppe …', 'rede ich schnell mit.', 'schaue ich erst mal zu.'],
    ['Wenn ich nachdenke, …', 'rede ich dabei laut.', 'denke ich erst still nach.'],
    ['Am Wochenende …', 'bin ich mit vielen unterwegs.', 'treffe ich lieber ein, zwei Leute.'],
    ['Bei Gruppenarbeiten …', 'rede und präsentiere ich gern.', 'schreibe oder plane ich lieber.'],
    ['Mit Freunden …', 'telefoniere ich lieber.', 'schreibe ich lieber.'],
    ['Eine laute Party …', 'gibt mir Energie.', 'macht mich nach einer Weile müde.'],
    ['Etwas Neues lernen …', 'probiere ich gleich mit anderen aus.', 'übe ich lieber erst allein.'],
    ['In der Pause …', 'bin ich mitten in der Gruppe.', 'bin ich gern mit einer Person.'],
    ['Wenn ich Stress habe, …', 'rede ich mit jemandem darüber.', 'ziehe ich mich erst zurück.'],
  ];
  s.push(seite(1, `
    ${ueb('1.3', 'Eher laut, eher leise?', meta(['uhr', '35 Min'], ['raum', 'Raum'], ['allein', 'allein']))}
    <div class="ll-kopf">${peep('k1-leise', 30)}<div class="ll-balken"><span>eher leise</span><span>eher laut</span></div>${peep('k1-laut', 36)}</div>
    <div class="teil"><b>1</b> Aufstellung im Raum. Danach trägst du ein, wo du gestanden hast.</div>
    <div class="skala">${aussagen.map((a) => `<div class="aussage">${esc(a)}</div><div class="reihe"><i></i><i></i><i></i><i></i><i></i></div>`).join('')}<div class="ende-lab"><span>stimmt gar nicht</span><span>stimmt genau</span></div></div>
    <div class="teil"><b>2</b> Dein Selbsttest: Kreuz bei jeder Zeile A oder B an.</div>
    <table class="test">${test.map(([st, a, b], i) => `<tr><td class="n">${i + 1}</td><td class="st">${esc(st)}</td><td><span class="opt"><i></i><b>A</b> ${esc(a)}</span></td><td><span class="opt"><i></i><b>B</b> ${esc(b)}</span></td></tr>`).join('')}</table>
    <p style="font-size:10pt;color:var(--leise)">Keine Zeile passt genau? Nimm die, die eher stimmt. Es gibt kein Richtig und kein Falsch.</p>
  `));

  const zb = Array.from({ length: 11 }, (_, i) => `<span style="background:${i <= 3 ? KAP[1].z : i <= 6 ? KAP[1].m : KAP[1].f};color:${i <= 6 ? KAP[1].f : '#fff'}">${i}</span>`).join('');
  const typ = (t, bg, fg, z2) => `<div class="typ" style="background:${bg};color:${fg}"><h4>${t}</h4><dl>${z2.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div>`;
  s.push(seite(1, `
    <div class="teil"><b>3</b> Auswertung: Zähl deine A.</div>
    <div class="auswertung"><div class="ausw-zahl">Ich habe <span class="l"></span> mal A.</div><div><div class="zahlbalken">${zb}</div><div class="zonen"><span>eher leise</span><span>in der Mitte</span><span>eher laut</span></div></div></div>
    <div class="typen">
      ${typ('Eher leise', KAP[1].z, '#1b2233', [['Energie holst du dir', 'allein oder mit wenigen Leuten, in Ruhe.'], ['Deine Stärken', 'zuhören, nachdenken, genau arbeiten.'], ['Manchmal schwer', 'vor vielen reden, laute Pausen.'], ['Was dir hilft', 'Zeit zum Nachdenken, bevor du antwortest.']])}
      ${typ('In der Mitte', KAP[1].m, '#1b2233', [['Energie holst du dir', 'mal mit anderen, mal allein.'], ['Deine Stärken', 'du verstehst beide Seiten und passt dich an.'], ['Manchmal schwer', 'zu merken, was du gerade brauchst.'], ['Was dir hilft', 'dich zu fragen: Brauche ich jetzt Leute oder Ruhe?']])}
      ${typ('Eher laut', KAP[1].f, '#ffffff', [['Energie holst du dir', 'mit anderen, wenn etwas los ist.'], ['Deine Stärken', 'Schwung, schnell Kontakt, mutig reden.'], ['Manchmal schwer', 'warten, still arbeiten, andere ausreden lassen.'], ['Was dir hilft', 'Pausen mit Bewegung, Aufgaben mit Reden.']])}
    </div>
    ${frage('Zu zweit: Stimmt das für dich? Was passt, was passt gar nicht?', 2)}
    ${wissen('Fachleute nennen das <b>Introversion</b> (eher leise) und <b>Extraversion</b> (eher laut). Es ist ein Teil deiner Persönlichkeit, kein Fehler und keine Note. Die meisten Menschen liegen irgendwo in der Mitte. Und jeder ist mal so, mal so.')}
    <div class="zeichnen"><div class="lab">${ic('stift')} <span><b>Zeichne den Ort, an dem du dich am besten erholst.</b> Mit allem, was dazugehört: Wer ist da? Was hörst du? Was machst du?</span></div></div>
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Was wir voneinander brauchen', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'], ['klasse', 'Klasse']))}
    <div class="zwei" style="grid-template-columns:1fr 58mm;align-items:center">
      <div style="display:grid;gap:2.5mm"><p>Die Klasse teilt sich: Die eher Leisen gehen in eine Gruppe, die eher Lauten in die andere. Wer in der Mitte ist, sucht sich eine Seite aus. Jede Gruppe macht ein Plakat mit zwei Hälften:</p>
        <div class="poster"><div><b>Das brauchen wir von euch,</b>damit es uns in der Klasse gut geht.</div><div><b>Das können wir euch geben,</b>weil wir so sind, wie wir sind.</div></div>
        <p>Dann stellt jede Gruppe ihr Plakat vor. Die andere Gruppe hört nur zu und stellt danach höchstens eine Frage.</p></div>
      <div style="display:flex;align-items:flex-end;justify-content:center;gap:2mm">${peep('k1-gruppe-b', 42)}${peep('k1-gruppe-a', 44)}</div>
    </div>
    <div class="zwei">${frage('Das wünscht sich die andere Gruppe von uns:', 4)}${frage('Das nehme ich mir vor:', 4)}</div>
    ${frage('Was hat dich am Plakat der anderen Gruppe überrascht?', 2)}
    ${frage('Was kannst du tun, damit sich jemand von der anderen Seite in der Klasse wohler fühlt?', 2)}
    ${ende(['Ein Teil von mir, der mir wichtig ist:', 'Überrascht hat mich heute:', 'Ich bin eher …, und das ist gut, weil …'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Jeder Mensch braucht Dinge, damit es ihm gut geht: Schlaf und Essen, aber auch Freunde, Ruhe, Anerkennung oder das Gefühl, selbst entscheiden zu dürfen. Wer weiß, was er braucht, kann besser für sich sorgen und sagen, was ihm fehlt.', [
    ['2.1', 'Was Menschen brauchen', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'], ['klasse', 'Klasse'])],
    ['2.2', 'Meine Energie', meta(['uhr', '30 Min'], ['allein', 'allein'], ['raum', 'Kugellager'])],
    ['2.3', 'Was steckt hinter dem Gefühl?', meta(['uhr', '30 Min'], ['karten', 'Karten'], ['paar', 'zu zweit'])],
    ['2.4', 'Mein Bedürfnis-Kompass', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Was brauche ich, damit es mir gut geht?', 'k2-kopf'));

  const fams = Object.values(FAMILIEN);
  s.push(seite(2, `
    ${ueb('2.1', 'Was Menschen brauchen', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'], ['klasse', 'Klasse']))}
    <div class="placemat-zeile"><div style="height:48mm">${placematSvg(false)}</div>
      <div style="display:grid;gap:2.5mm"><p style="font:700 14pt/1.2 Bricolage">Was braucht ein Mensch in unserem Alter, damit es ihm gut geht?</p>
      <ol class="schritte"><li>Ihr sitzt zu viert um ein großes Blatt. Jeder schreibt still in sein Feld.</li><li>Lest reihum vor, was ihr geschrieben habt.</li><li>Einigt euch auf die fünf wichtigsten Dinge und schreibt sie in die Mitte.</li></ol></div></div>
    <div class="zwei">${frage('Meine Ideen', 5, 8)}${frage('Unsere Top 5 aus der Mitte', 5, 8)}</div>
    <div class="teil"><b>!</b> Fünf große Familien von Bedürfnissen</div>
    <div class="familien">${fams.map((f) => `<div class="fam" style="background:${f.zart}"><span class="e">${f.e}</span><h4 style="color:${f.farbe}"><b style="background:${f.farbe}">${f.b}</b>${esc(f.t)}</h4><span>${esc(f.bsp)}</span></div>`).join('')}</div>
    ${frage('Schreib hinter jedes eurer Top 5 den Buchstaben der Familie. Welche Familie kommt am häufigsten vor? Welche fehlt?', 2)}
    ${wissen('Ob in Luxemburg, Brasilien oder Japan: Alle Menschen haben dieselben Grundbedürfnisse. Verschieden ist, <b>wie</b> wir sie erfüllen. Die eine findet Ruhe beim Lesen, der andere beim Zocken.')}
  `));

  const ep = (t, farbe) => `<div style="display:grid;gap:1mm"><div class="ep-kopf" style="color:${farbe}">${t}</div><div class="liste-ep" style="color:${farbe}">${('<div class="z"><i></i><i></i><i></i></div>').repeat(5)}</div></div>`;
  s.push(seite(2, `
    ${ueb('2.2', 'Meine Energie', meta(['uhr', '30 Min'], ['allein', 'allein'], ['raum', 'Kugellager']))}
    <div class="kurven-kopf"><div style="display:grid;gap:1.5mm"><div class="teil"><b>1</b> Deine Energiekurve</div><p class="lead">Denk an gestern. Wann hattest du viel Energie, wann wenig? Zeichne eine Linie durch den Tag. Schreib an die höchste und die tiefste Stelle, was da gerade los war.</p></div>
      <div style="display:flex;gap:1mm;align-items:flex-end">${peep('k2-muede', 27)}${peep('k2-wach', 27)}</div></div>
    ${energiekurve()}
    <div class="teil"><b>2</b> Deine Energie-Liste</div>
    <p class="lead">Was gibt dir Energie, was kostet dich Energie? Schreib je fünf Dinge aus deinem Alltag auf. Wie stark? Mal 1 bis 3 Kreise aus.</p>
    <div class="zwei">${ep('+ Gibt mir Energie', '#0e8a73')}${ep('− Kostet mich Energie', '#d4446c')}</div>
    <div class="box"><p style="font-weight:700;color:var(--k)">${ic('raum')} Kugellager: drei Runden, drei Fragen</p>
      <ol class="schritte"><li>Was gibt dir Energie, ohne dass es Geld kostet?</li><li>Was kostet dich Energie, obwohl es eigentlich Spaß macht?</li><li>Wann warst du diese Woche richtig gut drauf? Was war da los?</li></ol></div>
    ${frage('Ein Tipp aus dem Kugellager, den ich ausprobieren will:', 1)}
  `));

  s.push(seite(2, `
    <div class="teil"><b>3</b> Was kann ich ändern?</div>
    <p>Schau auf deine Liste „Kostet mich Energie“. Manches kannst du ändern, manches nicht. Sortiere.</p>
    <div class="zwei">
      <div class="box" style="border-color:#0e8a73"><p style="font-weight:700;color:#0e8a73">Kann ich ändern, zumindest ein bisschen</p>${zeilen(3)}</div>
      <div class="box" style="border-color:#9aa2b1"><p style="font-weight:700;color:#5b6474">Kann ich gerade nicht ändern</p>${zeilen(3)}</div>
    </div>
    ${frage('Was kannst du bei einem Energieräuber aus der linken Spalte diese Woche anders machen?', 2)}
    ${frage('Und bei dem, was du nicht ändern kannst: Was hilft dir, es besser auszuhalten?', 2)}
    ${wissen('Energie kommt nicht nur aus Schlaf und Essen. Menschen, Musik, Bewegung, ein Lieblingsort oder etwas, das man gut kann, sind auch <b>Kraftquellen</b>. Wer seine Kraftquellen kennt, kommt besser durch schwere Tage.')}
    <div class="zeichnen"><div class="lab">${ic('stift')} <span><b>Zeichne deine größte Kraftquelle.</b> Eine Person, ein Ort, eine Sache: Was gibt dir am meisten Kraft?</span></div></div>
  `));

  const bspR = [['k2-genervt', '„Lass mich einfach in Ruhe!“', 'genervt', 'Ruhe'], ['k2-traurig', '„Mich fragt sowieso keiner.“', 'enttäuscht', 'Dazugehören'], ['k2-froh', '„Endlich hat es geklappt!“', 'stolz', 'Etwas schaffen']];
  s.push(seite(2, `
    ${ueb('2.3', 'Was steckt hinter dem Gefühl?', meta(['uhr', '30 Min'], ['karten', 'Karten'], ['paar', 'zu zweit']))}
    <p class="lead">Gefühle sind Botschaften. Sie zeigen dir, was dir gerade wichtig ist, und ob du es bekommst. Hinter einem Gefühl steckt fast immer ein Bedürfnis.</p>
    ${bspR.map(([p, z, g, b]) => `<div class="bsp-reihe">${peep(p, 30)}<div class="blase">${esc(z)}</div><div class="pfeile"><span class="pf">→</span><span class="chip" style="background:#fbe3ea;color:#b23157">Gefühl: ${esc(g)}</span><span class="pf">→</span><span class="chip" style="background:var(--kz);color:var(--k)">Bedürfnis: ${esc(b)}</span></div></div>`).join('')}
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('karten')} Kartenspiel zu zweit</p>
      <ol class="schritte"><li>A erzählt kurz etwas aus dieser Woche, das geärgert oder gefreut hat.</li><li>B legt zwei oder drei Gefühlskarten hin, die passen könnten.</li><li>A nimmt die Karte, die stimmt, und sucht eine Bedürfniskarte dazu.</li><li>B fragt nach: „Was hätte dir in dem Moment geholfen?“</li><li>Dann tauscht ihr. Zwei Runden für jeden.</li></ol></div>
    <div class="teil"><b>2</b> Meine Sätze aus dem Kartenspiel</div>
    ${[1, 2].map(() => `<div class="satz">Ich war <span class="l"></span>, weil mir <span class="l"></span> wichtig war.</div>`).join('')}
  `));

  const vw = ['„Nie hört mir jemand zu!“', '„Immer muss ich alles machen!“', '„Ihr entscheidet immer ohne mich!“'];
  s.push(seite(2, `
    <div class="teil"><b>3</b> Übersetzen: Was steckt hinter dem Vorwurf?</div>
    <p>Wenn ein Bedürfnis zu kurz kommt, sagen wir oft einen Vorwurf. Übersetze: Welches Gefühl und welches Bedürfnis könnten dahinterstecken?</p>
    <div class="vorwurf"><span></span><span class="kl">Gefühl</span><span class="kl">Bedürfnis</span>${vw.map((q) => `<span class="q">${esc(q)}</span><span class="l"></span><span class="l"></span>`).join('')}</div>
    <div class="teil"><b>4</b> Sag es mit einem Ich-Satz</div>
    <p>Nimm einen der Vorwürfe oder eine Situation aus deiner Woche. Sag dasselbe in vier Schritten, ohne Vorwurf:</p>
    <div class="box voll"><div class="ichsatz"><span class="st">1 Was passiert ist:</span><span class="l"></span><span class="st">2 Ich fühle mich …</span><span class="l"></span><span class="st">3 weil ich … brauche.</span><span class="l"></span><span class="st">4 Kannst du …?</span><span class="l"></span></div></div>
    <div class="teil"><b>5</b> Und bei dir?</div>
    <p>Erst allein nachdenken, dann zu zweit reden, dann (wenn du willst) in der Klasse.</p>
    ${frage('Welches Bedürfnis ist bei dir diese Woche zu kurz gekommen? Woran hast du das gemerkt?', 3)}
    ${frage('Was kannst du selbst dafür tun, auch nur ein bisschen?', 2)}
    ${wissen('Wer sagen kann, was er braucht, wird besser verstanden. „Ich brauche gerade zehn Minuten Ruhe“ klappt meistens besser als „Lass mich in Ruhe!“.')}
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Mein Bedürfnis-Kompass', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <div class="kompass-zeile"><div style="height:76mm">${radar()}</div>
      <div style="display:grid;gap:2mm"><p>Wie gut waren deine Bedürfnisse in den letzten zwei Wochen erfüllt? Mach auf jeder Linie einen Punkt: <b>1</b> = gar nicht, <b>5</b> = sehr gut. Verbinde dann die Punkte.</p>
        ${frage('Wo ist dein Kompass am kleinsten?', 1)}${frage('Wo ist er am größten? Was hilft dir da?', 1)}${frage('Wen könntest du um Hilfe bitten?', 1)}</div></div>
    <div class="teil"><b>2</b> Meine Hilfen</div>
    <p>Wer oder was hilft dir bei jeder Familie? Schreib eine Person, einen Ort oder eine Sache dazu.</p>
    <div class="hilfen">${fams.map((f) => `<span class="hf" style="background:${f.zart};color:${f.farbe}"><b style="background:${f.farbe}">${f.b}</b>${esc(f.t)}</span><span class="l"></span>`).join('')}</div>
    <div class="plan"><p style="font-weight:700;color:var(--k)">Mein Plan für die nächsten Tage</p>
      <div class="satz">Wenn ich merke, dass mir <span class="l"></span> fehlt,</div><div class="satz">dann <span class="l"></span>.</div></div>
    ${ende(['Am meisten Energie gibt mir:', 'Ein Bedürfnis, auf das ich mehr achten will:', 'Ich will ausprobieren:'])}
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
.pm { width: 210mm; height: 297mm; padding: 12mm; break-after: page; display: flex; flex-direction: column; gap: 4mm; }
.pm h1 { font-size: 20pt; text-align: center; color: #0e8a73; }
`;

function karten() {
  const b = [];
  const raster = (titel, rechts, k) => `<section class="bogen"><div class="bogen-kopf"><b>${titel}</b><span>${rechts}</span></div><div class="raster">${k.join('')}</div></section>`;
  const karte = (set, farbe, zart, rechts, x) => `<div class="karte"><div class="band" style="background:${zart};color:${farbe}"><span>${set}</span><span>${rechts}</span></div><div class="e">${x.e}</div><div class="w">${esc(x.w)}</div><div class="s">${esc(x.s)}</div></div>`;
  const angenehm = (f) => f === 'gelb' || f === 'gruen';
  const gef = GEFUEHLE.map((g) => karte('Gefühl', angenehm(g.f) ? '#a35f00' : '#3d4f7a', angenehm(g.f) ? '#fdf0d8' : '#e3e8f3', angenehm(g.f) ? 'angenehm' : 'unangenehm', g));
  b.push(raster('Gefühlskarten 1/2', 'Kapitel 2 · Übung 2.3 · 1 Satz pro Paar', gef.slice(0, 12)));
  b.push(raster('Gefühlskarten 2/2', 'Kapitel 2 · Übung 2.3', gef.slice(12)));
  const bed = BEDUERFNISSE.map((x) => { const f = FAMILIEN[x.fam]; return karte('Bedürfnis', f.farbe, f.zart, f.t, x); });
  const leer = `<div class="karte leer"><div class="band" style="background:#eef1f6;color:#1f2b4d"><span>Bedürfnis</span><span>eigene Karte</span></div><div class="w">Schreib dein eigenes Wort</div></div>`;
  b.push(raster('Bedürfniskarten 1/2', 'Kapitel 2 · Übung 2.3 · 1 Satz pro Paar · Farbe = Familie', bed.slice(0, 12)));
  b.push(raster('Bedürfniskarten 2/2', 'Kapitel 2 · leere Karten für eigene Wörter', bed.slice(12).concat(Array(4).fill(leer))));
  b.push(`<section class="pm"><h1>Was braucht ein Mensch in unserem Alter, damit es ihm gut geht?</h1><p style="text-align:center;font-size:9pt;color:#5b6474">Placemat für Übung 2.1 · auf A3 vergrößern · eins pro Vierergruppe</p><div style="flex:1;display:flex;justify-content:center;align-items:center;min-height:0"><div style="width:184mm;height:184mm">${placematSvg(true)}</div></div></section>`);
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const qr = (u) => { const q = qrcode(0, 'M'); q.addData(u); q.make(); return q.createSvgTag({ cellSize: 2, margin: 1, scalable: true }); };
const video = (k) => { const v = VIDEOS[k]; const u = 'https://www.youtube.com/watch?v=' + v.id; return `<div class="vid">${qr(u)}<div><b>${esc(v.t)}</b><br>${esc(v.k)} · ${esc(v.d)} · ${esc(v.sp)}<br><span class="leise">${esc(v.wozu)} · ${esc(u)}</span></div></div>`; };

const LEHRER_CSS = `
@page { size: A4; margin: 13mm 14mm 15mm; }
body { font-size: 10.5pt; line-height: 1.4; }
.deckel { display: grid; gap: 2mm; margin-bottom: 4mm; background: var(--navy); color: #fff; border-radius: 4mm; padding: 6mm 7mm; }
.deckel .kicker { font: 700 9pt 'Bricolage'; letter-spacing: .14em; text-transform: uppercase; color: #aebde6; }
.deckel h1 { font-size: 24pt; }
h2.kap { font-size: 16pt; margin: 6mm 0 2mm; color: #fff; background: var(--k); border-radius: 3mm; padding: 3mm 4mm; break-after: avoid; display: flex; justify-content: space-between; align-items: baseline; }
h2.kap span { font-size: 10pt; font-family: 'Atkinson'; font-weight: 400; opacity: .9; }
h3 { font-size: 11.5pt; margin: 3mm 0 1mm; break-after: avoid; color: var(--k); }
p { margin: 0 0 1.5mm; }
.leise { color: var(--leise); }
.box { background: var(--kz); border-radius: 2.5mm; padding: 2.5mm 4mm; margin: 2mm 0; break-inside: avoid; }
.box.warn { background: #fdf0d8; }
.box.hinter { background: var(--sanft); font-size: 9.5pt; }
ul { margin: 0 0 1.5mm; padding-left: 5mm; } li { margin: .4mm 0; }
table { width: 100%; border-collapse: collapse; margin: 1mm 0 2mm; }
th { text-align: left; font: 700 8.5pt 'Bricolage'; letter-spacing: .06em; text-transform: uppercase; color: var(--k); border-bottom: 0.5mm solid var(--k); padding: 1.2mm 2mm; }
td { vertical-align: top; border-bottom: 0.3mm solid var(--linie); padding: 2mm; }
tr { break-inside: avoid; }
td.zeit { white-space: nowrap; font-weight: 700; font-variant-numeric: tabular-nums; width: 16mm; color: var(--k); }
td.mat { width: 36mm; font-size: 9.5pt; color: var(--leise); }
td .sag { display: block; margin-top: 1mm; font-style: italic; color: var(--k); }
.ueberblick { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; margin: 2mm 0; }
.ueberblick div { border-radius: 3mm; padding: 3mm 4mm; background: var(--kz); break-inside: avoid; }
.ueberblick b { color: var(--k); font-family: 'Bricolage'; font-size: 12pt; }
.vid { display: grid; grid-template-columns: 17mm 1fr; gap: 3mm; align-items: center; font-size: 9.5pt; break-inside: avoid; margin: 1.5mm 0; }
.vid svg { width: 17mm; height: 17mm; }
.vids { display: grid; grid-template-columns: 1fr 1fr; gap: 0 6mm; }
.vids .vid { font-size: 8.8pt; overflow-wrap: anywhere; }
ol.saetze { margin: 0; padding-left: 5mm; columns: 2; column-gap: 8mm; font-size: 10pt; }
`;

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #01 · für Lehrpersonen</div><h1>Ich · Kapitel 1 und 2</h1>
    <p>Vier Kapitel, je eine Doppelstunde. Jedes Kapitel geht einer Frage nach und nimmt sich Zeit dafür: Einstieg, zwei bis drei Übungen, Austausch, Abschluss. Die Schüler schreiben, legen Karten, stellen sich im Raum auf, arbeiten in Gruppen und reden viel miteinander. Theorie gibt es für sie kaum; die Konzepte dahinter stehen hier in den grauen Kästen.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Wer bin ich?</b><br>Zehnmal „Ich bin …“ · Identitätsmolekül mit „Steh auf, wenn …“ · Eher laut, eher leise? (Aufstellung, Selbsttest, Erholungsort) · Gruppenarbeit „Was wir voneinander brauchen“</div>
    <div ${kap(2)}><b>2 · Was brauche ich?</b><br>Placemat „Was Menschen brauchen“ und fünf Bedürfnis-Familien · Energiekurve, Energie-Liste, Kugellager, „Was kann ich ändern?“ · Gefühl → Bedürfnis mit Karten · Bedürfnis-Kompass mit Plan</div>
    <div ${kap(3)}><b>3 · Was kann ich?</b><br><span class="leise">folgt nach Ihrem Feedback: Stärkenkarten, Stärken-Interview, warme Dusche, Stärkenbaum</span></div>
    <div ${kap(4)}><b>4 · Was ist mir wichtig?</b><br><span class="leise">folgt nach Ihrem Feedback: Wertekarten, Werte im Alltag, WOOP</span></div>
  </div>
  <div class="box warn"><b>Damit sich alle trauen:</b> Alles ist freiwillig, „Möchte ich nicht sagen“ ist immer eine gute Antwort. Die Hefte werden nicht eingesammelt und nicht bewertet; Fragen mit Schloss-Zeichen sind nur für den Schüler. Erzählt jemand etwas Belastendes: ruhig zuhören, nichts versprechen, was Sie nicht halten können, nach der Stunde allein ansprechen und den SePAS einbeziehen.</div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Wer bin ich? <span>Doppelstunde · Heft S. 3–9</span></h2>
  <p><b>Ziel:</b> Die Schüler beschreiben sich aus verschiedenen Blickwinkeln, sehen, zu welchen Gruppen sie gehören und wo welcher Teil wichtig ist, und lernen ihre Art kennen, Energie zu holen: eher allein oder eher mit anderen.</p>
  <h3>Material</h3><ul><li>Heft S. 3–9, Stoppuhr oder Handy-Timer, Buntstifte</li><li>Kreppband für eine Linie auf dem Boden (ca. 5 m), Stuhlkreis für „Steh auf, wenn …“</li><li>Zwei Plakate (A3 oder Flipchart) und dicke Stifte für Übung 1.4</li><li>Ihr eigenes Identitätsmolekül auf einem Blatt (als Beispiel, sehr wirksam)</li></ul>
  <table><thead><tr><th>Zeit</th><th>Was passiert</th><th>Material</th></tr></thead><tbody>
    <tr><td class="zeit">0–5</td><td><b>Einstieg.</b> Heft S. 2 zeigen: Kompass, vier Kapitel, drei Regeln. Kapitelseite S. 3 aufschlagen, die große Frage vorlesen.
      <span class="sag">„Ein Kompass zeigt die Richtung. Heute geht es um die erste Frage: Wer bin ich eigentlich?“</span></td><td class="mat">Heft S. 2–3</td></tr>
    <tr><td class="zeit">5–20</td><td><b>1.1 Zehnmal „Ich bin …“.</b> 3 Minuten schreiben, Timer sichtbar. Dann 4 Minuten sortieren mit den Buchstaben R, G, E, I. 5 Minuten zu zweit: drei Sätze vorlesen, die man zeigen will. 3 Minuten Klasse: per Handzeichen „Wer hat am meisten E? Wer am meisten G?“
      <span class="sag">„Es gibt keine falschen Sätze. Auch ‚Ich bin müde‘ zählt.“</span></td><td class="mat">Heft S. 4, Timer</td></tr>
    <tr><td class="zeit">20–50</td><td><b>1.2 Identitätsmolekül.</b> Zuerst Ihr eigenes Molekül zeigen (1 Minute). 12 Minuten zeichnen (S. 5). Dann Stuhlkreis: „Steh auf, wenn …“ mit 8–10 Sätzen aus der Liste unten, von leicht zu tiefer. Regel: aufstehen, kurz umschauen, setzen, niemand kommentiert. Danach 8 Minuten S. 6: Fragen und Tabelle „Zu Hause, Schule, Freunde“.</td><td class="mat">Heft S. 5–6, Stuhlkreis</td></tr>
    <tr><td class="zeit">50–85</td><td><b>1.3 Eher laut, eher leise?</b> 8 Minuten Aufstellung auf der Linie (fünf Aussagen, nach jeder 30 Sekunden mit dem Nachbarn: „Warum stehst du hier?“), danach eintragen. 7 Minuten Selbsttest (S. 7). 8 Minuten Auswertung (S. 8): A zählen, Text lesen, zu zweit „Stimmt das für dich?“. 12 Minuten Erholungsort zeichnen; wer nicht fertig wird, macht zu Hause weiter.
      <span class="sag">„Leise ist nicht schüchtern, laut ist nicht nervig. Der Test ist keine Note, er zeigt nur eine Richtung.“</span></td><td class="mat">Kreppband, Heft S. 7–8, Buntstifte</td></tr>
    <tr><td class="zeit">85–97</td><td><b>1.4 Was wir voneinander brauchen.</b> Zwei Gruppen nach dem Test (die Mitte wählt). 6 Minuten Plakat mit zwei Hälften, je 2 Minuten vorstellen, die andere Gruppe hört nur zu. 2 Minuten Heft S. 9 oben. Die Plakate bleiben hängen.</td><td class="mat">2 Plakate, dicke Stifte</td></tr>
    <tr><td class="zeit">97–100</td><td><b>Abschluss.</b> „Das nehme ich mit“ ausfüllen (oder zu Hause), Sterne vergeben. Wer will, liest einen Satz vor.</td><td class="mat">Heft S. 9</td></tr>
  </tbody></table>
  <h3>Sätze für „Steh auf, wenn …“ (von leicht zu tiefer, 8–10 auswählen)</h3>
  <ol class="saetze"><li>… du Geschwister hast.</li><li>… du gern zockst.</li><li>… du in einem Verein bist.</li><li>… du mehr als zwei Sprachen sprichst.</li><li>… du schon einmal umgezogen bist.</li><li>… du in einem anderen Land geboren bist.</li><li>… deine Familie aus mehr als einem Land kommt.</li><li>… du etwas kannst, das hier keiner weiß.</li><li>… du dich manchmal zwischen zwei Gruppen fühlst.</li><li>… du schon einmal wegen etwas ausgelacht wurdest, das zu dir gehört.</li><li>… du stolz auf etwas bist, das man von außen nicht sieht.</li><li>… du heute etwas mit jemandem gemeinsam hast, das du vorher nicht wusstest.</li></ol>
  <div class="box" ${kap(1)}><b>Varianten.</b> Unruhige Klasse: „Steh auf, wenn …“ mit Handheben statt Aufstehen, nur 6 Sätze; Aufstellung mit 3 Aussagen. Sehr stille Klasse: bei 1.1 und 1.3 mehr zu zweit, bei 1.4 schreiben statt vorstellen (die Plakate wandern).</div>
  <div class="box warn"><b>Darauf achten.</b> „Steh auf, wenn …“ berührt Herkunft und Ausgrenzung: vorher klar sagen, dass niemand aufstehen muss, und die tieferen Sätze nur nehmen, wenn die Klasse sicher ist. Der Selbsttest ist kein Diagnoseinstrument: keine Etiketten verteilen („Du bist introvertiert“), sondern von Tendenzen sprechen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Zehnmal „Ich bin …“: angelehnt an den Twenty Statements Test (Manford Kuhn und Thomas McPartland, 1954); dass sich Jugendliche mit dem Alter mehr über innere Merkmale beschreiben, zeigten u. a. Raymond Montemayor und Marvin Eisen (1977). · Identitätsmolekül und „Steh auf, wenn …“: Anti-Bias-Ansatz (Louise Derman-Sparks; in Deutschland u. a. Anti-Bias-Werkstatt). · Eher laut, eher leise: Extraversion aus dem Big-Five-Modell der Persönlichkeit, als Tendenz, nicht als Typ. Der Selbsttest ist eine einfache Übung für den Unterricht, kein geprüfter Fragebogen. · Gruppenarbeit mit Plakat: kooperatives Lernen.</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${video('bigfive')}${video('cain')}${video('antibias')}${video('identitaet')}</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Was brauche ich? <span>Doppelstunde · Heft S. 10–16</span></h2>
  <p><b>Ziel:</b> Die Schüler lernen, dass alle Menschen dieselben Grundbedürfnisse haben, finden ihre eigenen Kraftquellen und Energieräuber, verbinden Gefühle mit Bedürfnissen und machen einen kleinen Plan für sich.</p>
  <h3>Material</h3><ul><li>Heft S. 10–16</li><li>Placemat (Kartenbogen S. 5, auf A3) für jede Vierergruppe</li><li>Gefühls- und Bedürfniskarten: 1 Satz pro Paar (Kartenbogen S. 1–4)</li><li>An der Tafel fünf Spalten vorbereitet: Körper, Sicherheit, Miteinander, Ich selbst, Freude</li></ul>
  <table><thead><tr><th>Zeit</th><th>Was passiert</th><th>Material</th></tr></thead><tbody>
    <tr><td class="zeit">0–5</td><td><b>Einstieg.</b> Kurzer Rückblick auf Kapitel 1 (ein Satz aus „Das nehme ich mit“). Kapitelseite S. 10, die große Frage vorlesen. Optional: Trickfilm zur Selbstbestimmungstheorie (6 Minuten) als Einstieg.</td><td class="mat">Heft S. 10</td></tr>
    <tr><td class="zeit">5–25</td><td><b>2.1 Was Menschen brauchen.</b> Vierergruppen mit Placemat: 4 Minuten still schreiben, 3 Minuten reihum vorlesen, 4 Minuten auf Top 5 einigen. Dann sammeln Sie die Top 5 aller Gruppen in den fünf Spalten an der Tafel und erklären die Familien. 5 Minuten Heft S. 11: Buchstaben zuordnen.
      <span class="sag">„Alle Menschen brauchen dasselbe. Verschieden ist, wie wir es bekommen.“</span></td><td class="mat">Placemats A3, Tafel mit 5 Spalten</td></tr>
    <tr><td class="zeit">25–55</td><td><b>2.2 Meine Energie.</b> 8 Minuten allein: Energiekurve von gestern und Energie-Liste (S. 12). 12 Minuten Kugellager: halbe Klasse innen, halbe außen, drei Runden à 3 Minuten; nach jeder Runde rückt der Außenkreis zwei Plätze weiter. 6 Minuten S. 13: „Kann ich ändern / kann ich nicht ändern“ und die zwei Fragen. Kraftquelle zeichnen, wenn Zeit bleibt, sonst zu Hause.
      <span class="sag">„Zocken kann für den einen Kraft geben und den anderen leer machen. Es gibt keine guten und schlechten Kraftquellen.“</span></td><td class="mat">Heft S. 12–13; bei ungerader Zahl machen Sie mit</td></tr>
    <tr><td class="zeit">55–85</td><td><b>2.3 Was steckt hinter dem Gefühl?</b> 3 Minuten: die drei Beispiele auf S. 14 gemeinsam lesen. 15 Minuten Kartenspiel zu zweit (fünf Schritte im Heft). 5 Minuten: zwei Sätze ins Heft. 7 Minuten S. 15: Vorwürfe übersetzen und einen Ich-Satz in vier Schritten bauen (Situation, Gefühl, Bedürfnis, Bitte), dann Think-Pair-Share „Was ist bei dir zu kurz gekommen?“. Wenn die Zeit knapp wird, ist der Ich-Satz eine gute Hausaufgabe.</td><td class="mat">Gefühls- und Bedürfniskarten, Heft S. 14–15</td></tr>
    <tr><td class="zeit">85–97</td><td><b>2.4 Mein Bedürfnis-Kompass.</b> Jeder trägt ein, wie gut die fünf Familien in den letzten zwei Wochen erfüllt waren, verbindet die Punkte und beantwortet die drei Fragen. Dann „Meine Hilfen“ (eine Person, ein Ort oder eine Sache je Familie) und der Wenn-dann-Plan.</td><td class="mat">Heft S. 16</td></tr>
    <tr><td class="zeit">97–100</td><td><b>Abschluss.</b> „Das nehme ich mit“, Sterne. Ausblick: „Nächstes Mal geht es um eure Stärken.“</td><td class="mat">Heft S. 16</td></tr>
  </tbody></table>
  <div class="box" ${kap(2)}><b>Varianten.</b> Placemat zu dritt geht auch (ein Feld bleibt leer). Wenn das Kugellager zu unruhig ist: dieselben Fragen als Partner-Interview am Platz. Beim Kartenspiel können schwache Leser nur mit den Bildern und dem großen Wort arbeiten.</div>
  <div class="box warn"><b>Darauf achten.</b> Der Bedürfnis-Kompass kann zeigen, dass bei jemandem viel fehlt (z. B. Sicherheit, Miteinander). Gehen Sie während 2.4 herum, und sprechen Sie auffällige Kompasse nach der Stunde in Ruhe an, nicht vor der Klasse.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Die fünf Familien verbinden die drei Grundbedürfnisse der Selbstbestimmungstheorie (Edward Deci und Richard Ryan: Autonomie, Kompetenz, Zugehörigkeit; im Heft „Ich selbst“ und „Miteinander“) mit körperlichen Bedürfnissen, Sicherheit und Freude (vgl. Klaus Grawe, Abraham Maslow). · Kraftquellen und Energieräuber: Ressourcenorientierung (Salutogenese, Aaron Antonovsky). · „Kann ich ändern / kann ich nicht ändern“: Einfluss- und Sorgenkreis (Stephen Covey). · Gefühl → Bedürfnis, Vorwürfe übersetzen und der Ich-Satz in vier Schritten (Beobachtung, Gefühl, Bedürfnis, Bitte): Gewaltfreie Kommunikation (Marshall B. Rosenberg). · Wenn-dann-Plan: Implementierungsintentionen (Peter Gollwitzer). · Placemat, Kugellager, Think-Pair-Share: kooperatives Lernen.</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${video('sdt')}${video('resilienz')}${video('gfk')}</div>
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
  ['Kompass-01-Ich-Lehrer', 'Kompass #01 Ich · Ablauf', LEHRER_CSS, lehrer(), { displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font:8px sans-serif;color:#5b6474;width:100%;padding:0 14mm;display:flex;justify-content:space-between"><span>Kompass #01 · Ich · für Lehrpersonen</span><span class="pageNumber"></span></div>' }],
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
