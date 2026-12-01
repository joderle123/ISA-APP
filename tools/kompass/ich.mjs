// KOMPASS #01 „Ich“ – Fassung 4 (Kapitel 1 nach zweitem Feedback; Fassung 3: weniger schreiben, jede Übung eine Aktivität): Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde: 1 Wer bin ich? · 2 Was brauche ich? · 3 Was kann ich? · 4 Was ist mir wichtig?
// Gebaut sind Kapitel 1 und 2 (Auftrag 1.12.2026: erst Feedback, dann 3 und 4).
//   node tools/kompass/ich.mjs [<zielordner>]        (Standard: offline/kompass)
// Figuren: tools/kompass/peeps-ich.json (Open Peeps, CC0), erzeugt mit peeps-export.tsx.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { GEFUEHLE, BEDUERFNISSE, FAMILIEN, VIDEOS, DIES_DAS, STEH_AUF, KLASSE_HILFT, ENERGIE_BILDER, ENERGIERAEUBER, TRICKS, GEF_LEISTE, BED_LEISTE, SITUATIONEN_23, VORWUERFE, TREPPE, FUENF_ECKEN, HILFEN, IDEEN_GRUPPEN, MARKER, WIND_SAETZE, BINGO, WOHLFUEHLORT } from './ich-daten.mjs';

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

/* Fassung 3 */
table.dd { width: 100%; border-collapse: collapse; flex: none; }
table.dd td { padding: .9mm 1.5mm; border-bottom: 0.3mm solid var(--linie); vertical-align: middle; }
table.dd th { font: 700 8pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .06em; padding: 0 1.5mm .5mm; }
table.dd td.n { width: 7mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.dd td.oder { width: 12mm; text-align: center; font-size: 9pt; color: var(--leise); }
table.dd .pill { display: inline-flex; align-items: center; gap: 2mm; border: 0.4mm solid var(--km); border-radius: 99px; padding: .6mm 4mm .6mm 2mm; font-size: 11pt; font-weight: 700; background: #fff; }
table.dd .pill .e { font-family: 'Noto Color Emoji'; font-size: 12pt; }
table.dd .tipp { width: 18mm; text-align: center; }
table.dd td.tipp i { display: inline-block; width: 6.5mm; height: 6.5mm; border: 0.45mm solid var(--k); border-radius: 1.5mm; vertical-align: middle; }
.treffer { display: flex; flex-direction: column; align-items: center; gap: 1mm; font: 700 12pt 'Bricolage'; color: var(--k); }
.treffer i { width: 22mm; height: 16mm; border: 0.6mm solid var(--k); border-radius: 3mm; background: #fff; }
.zahlkasten { display: inline-flex; align-items: center; gap: 2mm; font-weight: 700; font-size: 10pt; color: var(--k); white-space: nowrap; }
.zahlkasten i { height: 8mm; border: 0.45mm solid var(--k); border-radius: 1.8mm; background: #fff; display: inline-block; }
ul.steh { margin: 1.5mm 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: 1fr 1fr; gap: 2mm 5mm; font-size: 11.5pt; }
ul.steh li { padding-left: 4mm; position: relative; } ul.steh li::before { content: "•"; position: absolute; left: 0; color: var(--k); font-weight: 700; }
.fragen { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm; flex: none; }
.fragen span { background: var(--kz); border-radius: 3mm; padding: 3.5mm 4mm; font-weight: 700; font-size: 11.5pt; color: var(--k); }
.zaehlen { display: flex; align-items: center; gap: 3mm; background: var(--kz); border-radius: 3.5mm; padding: 3mm 4mm; font-size: 11pt; flex: none; }
.zaehlen i { width: 16mm; height: 10mm; border: 0.5mm solid var(--k); border-radius: 2mm; background: #fff; flex: none; }
.zaehlen span:last-child { font-size: 9.5pt; color: var(--leise); }
.typen .spalte { display: grid; gap: 2mm; align-content: start; }
.zz { display: flex; justify-content: space-around; border-radius: 2.5mm; padding: 2mm; font: 700 14pt 'Bricolage'; }
.ankreuzen { display: flex; align-items: center; gap: 6mm; flex: none; font-size: 11pt; }
.ankreuzen span { display: inline-flex; align-items: center; gap: 1.8mm; }
.ankreuzen i { width: 5mm; height: 5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; display: inline-block; }
.hilft { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm 4mm; flex: none; }
.hilft div { display: grid; grid-template-columns: 6mm 6mm 8mm 1fr; align-items: center; gap: 2mm; border: 0.35mm solid var(--km); border-radius: 3mm; padding: 2mm 3mm; font-size: 10.5pt; min-height: 13mm; }
.hilft .n { font: 700 10pt 'Bricolage'; color: var(--k); }
.hilft i { width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.hilft .e { font-family: 'Noto Color Emoji'; font-size: 14pt; }
.abmachung { display: flex; align-items: center; gap: 4mm; font-size: 12pt; flex: none; }
.abmachung b { color: var(--k); font-family: 'Bricolage'; }
.abmachung i { width: 15mm; height: 11mm; border: 0.5mm solid var(--k); border-radius: 2mm; }
.check { border: 0.6mm solid var(--k); border-radius: 4mm; padding: 3.5mm 5mm; display: grid; gap: 1.5mm; flex: none; }
.check h3 { font-size: 14pt; color: var(--k); display: flex; gap: 2mm; align-items: center; }
.check-lead { font-size: 9.5pt; color: var(--leise); }
.check-raster { display: grid; grid-template-columns: 1fr 22mm 22mm 22mm; align-items: center; gap: 0; }
.check-raster .cf { text-align: center; font-size: 8pt; color: var(--leise); font-weight: 700; }
.check-raster .cs { font-size: 11pt; border-top: 0.3mm solid var(--linie); padding: 1.8mm 0; }
.check-raster .cg { text-align: center; font-family: 'Noto Color Emoji'; font-size: 15pt; border-top: 0.3mm solid var(--linie); padding: 1mm 0; }
.ebilder { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; flex: none; }
.ebilder > div { border: 0.35mm solid var(--linie); border-radius: 3mm; padding: 1.6mm 1.5mm; display: grid; justify-items: center; gap: .5mm; text-align: center; }
.ebilder .e { font-family: 'Noto Color Emoji'; font-size: 16pt; line-height: 1.1; }
.ebilder .t { font-size: 9.5pt; font-weight: 700; }
.ebilder .pm { display: flex; gap: 2.5mm; }
.ebilder .pm i { width: 6mm; height: 6mm; border-radius: 50%; display: grid; place-items: center; font: 700 9pt/1 'Bricolage'; font-style: normal; }
.ebilder .pm .plus { border: 0.5mm solid #0e8a73; color: #0e8a73; } .ebilder .pm .minus { border: 0.5mm solid #d4446c; color: #d4446c; }
.ebilder .leer { border-style: dashed; align-content: end; }
.tricks { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1mm 3mm; flex: none; font-size: 10pt; }
.tricks > span { display: flex; align-items: center; gap: 1.8mm; border-bottom: 0.3mm solid var(--linie); padding: 1.3mm 0; }
.tricks i { width: 4.8mm; height: 4.8mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; flex: none; }
.tricks .e { font-family: 'Noto Color Emoji'; font-size: 12pt; }
.leiste { display: grid; grid-template-columns: repeat(6, 1fr); gap: 1.5mm; flex: none; }
.leiste > span { display: flex; align-items: center; gap: 1.2mm; background: #fbe3ea; border-radius: 2.5mm; padding: 1.2mm 1.5mm; font-size: 8.8pt; font-weight: 700; }
.leiste.bed > span { background: var(--kz); }
.leiste b { font: 700 9.5pt 'Bricolage'; color: #b23157; min-width: 3.5mm; }
.leiste.bed b { color: var(--k); }
.leiste .e { font-family: 'Noto Color Emoji'; font-size: 11pt; }
.sit { display: grid; gap: 0; flex: none; }
.sit > div { display: grid; grid-template-columns: 7mm 1fr auto auto; gap: 3mm; align-items: center; border-bottom: 0.3mm solid var(--linie); padding: 3.4mm 0; font-size: 11.5pt; }
.sit .n { font: 700 10pt 'Bricolage'; color: var(--k); }
.treppe { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; align-items: start; flex: none; }
.stufe { border-radius: 3.5mm; padding: 3.5mm; display: grid; gap: 1.6mm; color: #fff; min-height: 74mm; align-content: start; }
.stufe .sn { font: 700 22pt/1 'Bricolage'; opacity: .85; }
.stufe .e { font-family: 'Noto Color Emoji'; font-size: 18pt; }
.stufe b { font: 700 12pt 'Bricolage'; }
.stufe .anf { font-size: 13pt; font-weight: 700; background: rgba(255,255,255,.22); border-radius: 2mm; padding: .8mm 2mm; }
.stufe .bsp { font-size: 10pt; font-style: italic; opacity: .95; }
.vorwuerfe { display: flex; flex-wrap: wrap; gap: 1.5mm 2mm; align-items: center; flex: none; }
.vorwuerfe .lab { font-size: 9.5pt; color: var(--leise); width: 100%; }
.vorwuerfe span:not(.lab) { background: #fbe3ea; color: #b23157; border-radius: 99px; padding: .8mm 3mm; font-weight: 700; font-size: 10pt; }
.ecken { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; }
.ecken > span { border-radius: 3mm; padding: 2mm; display: grid; justify-items: center; font: 700 10pt 'Bricolage'; text-align: center; }
.ecken .e { font-family: 'Noto Color Emoji'; font-size: 16pt; }
.klein { font-size: 9.5pt; color: var(--leise); }

/* Fassung 4, Kapitel 1 */
.ideen, .marker { display: flex; flex-wrap: wrap; gap: 1.4mm 1.6mm; align-items: center; flex: none; }
.ideen .lab { font: 700 9pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .06em; }
.ideen > span:not(.lab) { background: var(--sanft); border-radius: 99px; padding: .7mm 2.6mm .7mm 1.6mm; font-size: 9.5pt; font-weight: 700; display: inline-flex; gap: 1mm; align-items: center; }
.ideen .e, .marker .e { font-family: 'Noto Color Emoji'; font-size: 11pt; }
.marker { background: var(--kz); border-radius: 3mm; padding: 2mm 3mm; gap: 2mm 6mm; }
.marker > span { display: inline-flex; gap: 1.5mm; align-items: center; font-size: 10.5pt; font-weight: 700; color: var(--k); }
.regel { display: flex; gap: 2mm; align-items: flex-start; border: 0.45mm solid var(--k); border-radius: 3mm; padding: 2.5mm 3.5mm; font-size: 10.5pt; flex: none; }
.regel .ic { color: var(--k); }
.wind { display: grid; grid-template-columns: 1fr 1fr; gap: 1.8mm 3mm; flex: none; }
.wind span { background: var(--kz); border-radius: 3mm; padding: 3.4mm 3.5mm; font-size: 11.5pt; font-weight: 700; }
.bingo { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-rows: 1fr; min-width: 0; border: 0.6mm solid var(--k); border-radius: 3mm; overflow: hidden; flex: 1 1 auto; }
.bingo > div { border-right: 0.35mm solid var(--km); border-bottom: 0.35mm solid var(--km); padding: 2.2mm; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 1mm; }
.bingo > div:nth-child(4n) { border-right: 0; } .bingo > div:nth-last-child(-n+4) { border-bottom: 0; }
.bingo > div:nth-child(odd) { background: #f8f7fe; }
.bingo .e { font-family: 'Noto Color Emoji'; font-size: 17pt; line-height: 1.1; }
.bingo .t { font-size: 9.8pt; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; hyphens: auto; }
.bingo .name { margin-top: auto; align-self: stretch; text-align: left; font-size: 8pt; color: var(--leise); border-bottom: 0.3mm solid var(--linie); padding-bottom: 4mm; }
.zeile-kurz { flex: 1; border-bottom: 0.3mm solid var(--linie); height: 6mm; min-width: 30mm; }
.reise { display: flex; gap: 2.5mm; align-items: flex-start; background: #fdf0d8; border-radius: 3.5mm; padding: 3mm 4mm; font-size: 10.5pt; flex: none; }
.reise .ic { color: #b36b00; }
.vorhersage { display: flex; align-items: center; gap: 5mm; flex-wrap: wrap; background: #fdf0d8; border-radius: 3.5mm; padding: 3mm 4mm; font-size: 11pt; flex: none; }
.vorhersage b { color: #a35f00; }
.vorhersage span { display: inline-flex; align-items: center; gap: 1.6mm; }
.vorhersage i { width: 5mm; height: 5mm; border: 0.45mm solid #a35f00; border-radius: 1.2mm; display: inline-block; }
.runden { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.runde { border-radius: 4mm; padding: 3.5mm 4mm; display: grid; gap: 1.5mm; align-content: start; }
.runde.laut { background: var(--k); color: #fff; } .runde.still { background: var(--kz); color: var(--tinte); }
.runde .rn { font: 700 8.5pt 'Bricolage'; text-transform: uppercase; letter-spacing: .1em; opacity: .85; }
.runde h3 { font-size: 18pt; }
.runde .auf { font-weight: 700; border-top: 0.3mm solid currentColor; padding-top: 1.5mm; }
table.ergebnis { width: 100%; border-collapse: collapse; flex: none; }
table.ergebnis th { font: 700 8.5pt 'Bricolage'; color: var(--k); text-align: center; padding: 1mm; text-transform: uppercase; letter-spacing: .04em; }
table.ergebnis td { border-top: 0.3mm solid var(--linie); padding: 2.5mm 1mm; text-align: center; }
table.ergebnis td.r { text-align: left; font-weight: 700; font-size: 11.5pt; white-space: nowrap; }
table.ergebnis td i { display: inline-block; width: 16mm; height: 10mm; border: 0.45mm solid var(--k); border-radius: 2mm; }
table.ergebnis td.gs { font-family: 'Noto Color Emoji'; font-size: 15pt; letter-spacing: 2mm; white-space: nowrap; }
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
    if (t && t[2]) s += `<text x="${x + ri * 0.55}" y="${y - ri * 0.62}" font-family="Noto Color Emoji" font-size="4.6">${t[2]}</text>`;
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
const check = (saetze) => `<div class="check"><h3>${ic('stern')} Kapitel-Check</h3><p class="check-lead">Kreis ein, was für dich stimmt.</p>
  <div class="check-raster"><span></span><span class="cf">stimmt</span><span class="cf">ein bisschen</span><span class="cf">nicht</span>${saetze.map((s) => `<span class="cs">${s}</span><span class="cg">😀</span><span class="cg">😐</span><span class="cg">🙁</span>`).join('')}</div></div>`;
const kasten = (t, breit = 16) => `<span class="zahlkasten"><span>${t}</span><i style="width:${breit}mm"></i></span>`;

function heft() {
  SEITE = 0;
  const s = [];
  // Umschlag
  s.push(`<section class="seite deckel">
    <div class="d-band"><div class="d-kicker">Kompass · Heft #01</div><h1>Ich</h1><p class="d-unter">Wer bin ich? Was brauche ich? Was kann ich? Was ist mir wichtig?</p><div class="rose">${kompassRose()}</div></div>
    <div class="d-figuren">${peep('u-lina', 78)}${peep('u-yusuf', 82)}${peep('u-nele', 60)}${peep('u-jana', 80)}${peep('u-finn', 80)}${peep('u-sami', 82)}</div>
    <div class="d-unten"><div class="d-kapitel">${[1, 2, 3, 4].map((n) => `<span style="background:${KAP[n].z};color:${KAP[n].f}"><b style="background:${KAP[n].f}">${n}</b>${esc(KAP[n].t)}</span>`).join('')}</div><div class="name"><span>Name</span><span class="l"></span><span>Klasse</span><span class="l"></span></div></div>
    ${fuss('Kompass · Lebenskompetenzen')}</section>`);

  // ---------------- Kapitel 1
  s.push(opener(1, 'Du bist mehr als dein Name, deine Noten oder das, was andere über dich denken. In diesem Kapitel findest du heraus, wie du tickst, zu welchen Gruppen du gehörst, ob du eher laut oder eher leise bist und was dir in der Klasse hilft.', [
    ['1.1', 'Dies oder das?', meta(['uhr', '12 Min'], ['allein', 'allein'], ['paar', 'zu zweit'])],
    ['1.2', 'Ich bin viele: Molekül, Wind und Bingo', meta(['uhr', '32 Min'], ['stift', 'zeichnen'], ['raum', 'Raum'])],
    ['1.3', 'Eher laut, eher leise? Mit Reise an den Wohlfühlort', meta(['uhr', '27 Min'], ['raum', 'Raum'], ['allein', 'Test'])],
    ['1.4', 'Das Klassen-Experiment: laut gegen leise', meta(['uhr', '22 Min'], ['klasse', 'Klasse'])],
  ], 'Was macht mich zu mir?', 'k1-kopf'));

  const pill = ([e, t]) => `<span class="pill"><span class="e">${e}</span>${esc(t)}</span>`;
  s.push(seite(1, `
    ${ueb('1.1', 'Dies oder das?', meta(['uhr', '15 Min'], ['allein', 'allein'], ['paar', 'zu zweit']))}
    <div class="teil"><b>1</b> Kreis in jeder Zeile ein, was eher zu dir passt. Nicht lange überlegen!</div>
    <table class="dd"><thead><tr><th></th><th></th><th></th><th></th><th class="tipp">Treffer</th></tr></thead><tbody>
      ${DIES_DAS.map(([a, b], i) => `<tr><td class="n">${i + 1}</td><td>${pill(a)}</td><td class="oder">oder</td><td>${pill(b)}</td><td class="tipp"><i></i></td></tr>`).join('')}
    </tbody></table>
    <div class="zwei" style="grid-template-columns:1fr 50mm;align-items:center">
      <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('paar')} <b>2</b> Partner-Raten</p>
        <ol class="schritte"><li>Dein Partner sieht dein Heft nicht. Er rät Zeile für Zeile laut, was du eingekreist hast.</li><li>Stimmt der Tipp, machst du ein Häkchen in die Spalte „Treffer“.</li><li>Zählt die Treffer. Dann tauscht ihr.</li></ol></div>
      <div class="treffer"><span>Treffer</span><i></i><span>von 15</span></div>
    </div>
    ${wissen('Andere sehen manches an dir, was du selbst nicht siehst. Und manches weißt nur du. Beides gehört zu dir.')}
  `));

  const bsp = [['große|Schwester', true, '⭐🏠'], ['Fußball', false, '❤️'], ['Portu-|giesisch', false, '🏠'], ['Luxem-|burgisch', false, '🏫'], ['Gaming', false, '❤️'], ['Rap', false, '']];
  s.push(seite(1, `
    ${ueb('1.2', 'Ich bin viele: mein Identitätsmolekül', meta(['uhr', '12 Min'], ['stift', 'zeichnen']))}
    <div class="mol-oben">
      <div class="mol-bsp"><div class="lab">So sieht das Molekül von Malik aus</div><div style="height:50mm">${molekuel(6, 42, 26, 10.5, 12, 120, 84, bsp)}</div></div>
      <div style="display:grid;gap:2mm"><p>Du bist nicht nur eine Sache. Du gehörst zu vielen Gruppen, und alle zusammen machen dich aus.</p>
        <ol class="schritte"><li>In die Mitte: dein Name oder ein kleines Bild von dir.</li><li>In jeden Kreis: eine Gruppe, zu der du gehörst, und ein kleines Zeichen dazu. <b>Du entscheidest, was du einträgst.</b></li><li>Dann setzt du die Zeichen unten an deine Kreise.</li></ol></div>
    </div>
    <div class="ideen"><span class="lab">Ideen:</span>${IDEEN_GRUPPEN.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}<span>… oder eigene</span></div>
    <div class="marker">${MARKER.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div style="flex:1 1 auto;min-height:0;display:flex">${molekuel(8, 66, 52, 18, 23, 184, 158)}</div>
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Der große Wind weht für alle, die …', meta(['uhr', '10 Min'], ['raum', 'Raum'], ['klasse', 'Klasse']))}
    <div class="zwei" style="grid-template-columns:1fr 64mm;align-items:center">
      <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('raum')} So geht das Spiel</p>
        <ol class="schritte"><li>Ihr sitzt im Stuhlkreis. Es gibt einen Stuhl weniger als Spieler.</li><li>Wer in der Mitte steht, sagt: <b>„Der große Wind weht für alle, die …“</b> und etwas, das für ihn selbst stimmt.</li><li>Alle, für die es auch stimmt, stehen auf und suchen schnell einen neuen Platz. Nicht den Platz direkt daneben!</li><li>Wer keinen Platz findet, ist jetzt in der Mitte.</li></ol></div>
      <div class="sprecher" style="justify-content:center">${peep('k1-gruppe-a', 52)}<div class="blase" style="margin-bottom:26mm">Der große Wind weht für alle, die Geschwister haben!</div></div>
    </div>
    <div class="regel">${ic('schloss')} <span><b>Regeln:</b> Nur Sätze über dich selbst. Nur Sätze, die niemanden bloßstellen. Wer nicht aufstehen will, bleibt sitzen.</span></div>
    <div class="teil"><b>!</b> Dir fällt nichts ein? Nimm einen dieser Sätze.</div>
    <div class="wind">${WIND_SAETZE.map((x) => `<span>… ${esc(x)}</span>`).join('')}</div>
    ${wissen('Bei diesem Spiel siehst du schnell: Mit vielen in der Klasse hast du mehr gemeinsam, als du denkst. Und manches hast du nur mit wenigen gemeinsam. Beides ist gut.')}
    <div class="ankreuzen"><b>Wie oft bist du aufgestanden?</b><span><i></i> 0–2</span><span><i></i> 3–5</span><span><i></i> mehr als 5</span></div>
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Menschen-Bingo', meta(['uhr', '10 Min'], ['raum', 'Raum'], ['klasse', 'Klasse']))}
    <div class="zwei" style="grid-template-columns:1fr 46mm;align-items:center">
      <ol class="schritte"><li>Geh durch die Klasse und frag die anderen: „Sprichst du mehr als zwei Sprachen?“</li><li>Wenn jemand Ja sagt, schreibt er seinen Namen in das Feld.</li><li>Jeder Name darf höchstens zweimal auf deinem Blatt stehen.</li><li>Vier Felder in einer Reihe, Spalte oder Diagonale? Ruf <b>„Bingo!“</b> Dann spielst du weiter, bis alle Felder voll sind.</li></ol>
      ${peep('k1-laut', 46)}
    </div>
    <div class="bingo">${BINGO.map(([e, t]) => `<div><span class="e">${e}</span><span class="t">… ${esc(t)}</span><span class="name">Name:</span></div>`).join('')}</div>
    <div class="ankreuzen"><b>Mein Ergebnis:</b><span><i></i> Bingo!</span><span><i></i> volles Blatt</span><span>Mit wem hast du am meisten gemeinsam?</span><span class="zeile-kurz"></span></div>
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
    ${ueb('1.3', 'Eher laut, eher leise?', meta(['uhr', '30 Min'], ['raum', 'Raum'], ['allein', 'allein']))}
    <div class="ll-kopf">${peep('k1-leise', 30)}<div class="ll-balken"><span>eher leise</span><span>eher laut</span></div>${peep('k1-laut', 36)}</div>
    <div class="teil"><b>1</b> Aufstellung im Raum. Danach machst du ein Kreuz, wo du gestanden hast.</div>
    <div class="skala">${aussagen.map((a) => `<div class="aussage">${esc(a)}</div><div class="reihe"><i></i><i></i><i></i><i></i><i></i></div>`).join('')}<div class="ende-lab"><span>stimmt gar nicht</span><span>stimmt genau</span></div></div>
    <div class="teil"><b>2</b> Dein Selbsttest: Kreuz bei jeder Zeile A oder B an.</div>
    <table class="test">${test.map(([st, a, b], i) => `<tr><td class="n">${i + 1}</td><td class="st">${esc(st)}</td><td><span class="opt"><i></i><b>A</b> ${esc(a)}</span></td><td><span class="opt"><i></i><b>B</b> ${esc(b)}</span></td></tr>`).join('')}</table>
    <div class="zaehlen">${ic('stift')} <span>Zähl, wie oft du <b>A</b> angekreuzt hast:</span><i></i><span>Auf der nächsten Seite steht, was das heißt.</span></div>
  `));

  const zahlen = (von, bis, bg, fg) => `<div class="zz" style="background:${bg};color:${fg}">${Array.from({ length: bis - von + 1 }, (_, i) => `<span>${von + i}</span>`).join('')}</div>`;
  const typ = (t, bg, fg, z2) => `<div class="typ" style="background:${bg};color:${fg}"><h4>${t}</h4><dl>${z2.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div>`;
  s.push(seite(1, `
    <div class="teil"><b>3</b> Dein Ergebnis: Such deine Zahl. Darunter steht, was zu dir passen könnte.</div>
    <div class="typen">
      <div class="spalte">${zahlen(0, 3, KAP[1].z, KAP[1].f)}${typ('Eher leise', KAP[1].z, '#1b2233', [['Energie holst du dir', 'allein oder mit wenigen Leuten, in Ruhe.'], ['Deine Stärken', 'zuhören, nachdenken, genau arbeiten.'], ['Manchmal schwer', 'vor vielen reden, laute Pausen.'], ['Was dir hilft', 'Zeit zum Nachdenken, bevor du antwortest.']])}</div>
      <div class="spalte">${zahlen(4, 6, KAP[1].m, KAP[1].f)}${typ('In der Mitte', KAP[1].m, '#1b2233', [['Energie holst du dir', 'mal mit anderen, mal allein.'], ['Deine Stärken', 'du verstehst beide Seiten und passt dich an.'], ['Manchmal schwer', 'zu merken, was du gerade brauchst.'], ['Was dir hilft', 'dich zu fragen: Brauche ich jetzt Leute oder Ruhe?']])}</div>
      <div class="spalte">${zahlen(7, 10, KAP[1].f, '#ffffff')}${typ('Eher laut', KAP[1].f, '#ffffff', [['Energie holst du dir', 'mit anderen, wenn etwas los ist.'], ['Deine Stärken', 'Schwung, schnell Kontakt, mutig reden.'], ['Manchmal schwer', 'warten, still arbeiten, andere ausreden lassen.'], ['Was dir hilft', 'Pausen mit Bewegung, Aufgaben mit Reden.']])}</div>
    </div>
    <div class="ankreuzen"><b>Stimmt das für dich?</b><span><i></i> ja</span><span><i></i> ein bisschen</span><span><i></i> nein</span></div>
    ${wissen('Fachleute nennen das <b>Introversion</b> (eher leise) und <b>Extraversion</b> (eher laut). Es ist ein Teil deiner Persönlichkeit, kein Fehler und keine Note. Die meisten Menschen liegen irgendwo in der Mitte.')}
    <div class="reise">${ic('herz')} <span><b>4 Reise an deinen Wohlfühlort.</b> Deine Lehrerin oder dein Lehrer liest eine kurze Reise vor. Du schließt die Augen oder schaust auf einen Punkt am Boden und stellst dir einen Ort vor, an dem du dich richtig wohlfühlst. Danach zeichnest du ihn.</span></div>
    <div class="zeichnen"><div class="lab">${ic('stift')} <span><b>Zeichne deinen Wohlfühlort.</b> Mit allem, was dazugehört: Wer ist da? Was hörst du? Was machst du?</span></div></div>
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Das Klassen-Experiment: laut gegen leise', meta(['uhr', '12 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Wer kommt in der Klasse zu Wort? Das testet ihr jetzt mit einem Experiment in zwei Runden. Die Aufgabe ist beide Male gleich: <b>Sammelt so viele Ideen wie möglich.</b></p>
    <div class="vorhersage"><b>Deine Vorhersage:</b> In welcher Runde gibt es mehr Ideen?<span><i></i> laut</span><span><i></i> still</span><span><i></i> gleich viele</span></div>
    <div class="runden">
      <div class="runde laut"><span class="rn">Runde 1</span><h3>🔊 Laut</h3><p>Alle rufen ihre Ideen in den Raum. Eure Lehrerin oder euer Lehrer schreibt an die Tafel, was er versteht. 2 Minuten.</p><p class="auf">Aufgabe: Was kann man alles mit einer Büroklammer machen?</p></div>
      <div class="runde still"><span class="rn">Runde 2</span><h3>🤫 Still</h3><p>Jeder schreibt still eigene Ideen auf Zettel, eine Idee pro Zettel. Dann klebt ihr alle Zettel an die Tafel. 2 Minuten.</p><p class="auf">Aufgabe: Was kann man alles mit einem leeren Karton machen?</p></div>
    </div>
    <div class="teil"><b>!</b> Zählt zusammen und tragt ein.</div>
    <table class="ergebnis"><thead><tr><th></th><th>Wie viele Ideen?</th><th>Von wie vielen Personen?</th><th>Wie viele waren von mir?</th><th>So hat es sich angefühlt</th></tr></thead>
      <tbody>${['🔊 Runde laut', '🤫 Runde still'].map((r) => `<tr><td class="r">${r}</td><td><i></i></td><td><i></i></td><td><i></i></td><td class="gs">😀 😐 🙁</td></tr>`).join('')}</tbody></table>
    <div class="ankreuzen"><b>In welcher Runde hast du mehr beigetragen?</b><span><i></i> laut</span><span><i></i> still</span><span><i></i> gleich</span></div>
    <div class="ankreuzen"><b>War deine Vorhersage richtig?</b><span><i></i> ja</span><span><i></i> nein</span></div>
    ${wissen('In lauten Runden reden oft nur wenige, und viele Ideen gehen verloren. Wenn alle erst still schreiben, kommen meistens mehr Ideen von mehr Leuten. Beides hat seinen Platz: Laut macht Schwung, still lässt alle zu Wort kommen.')}
    <div class="zwei" style="grid-template-columns:1fr 1fr;align-items:end;flex:1">
      <div class="sprecher" style="justify-content:center">${peep('k1-leise', 42)}<div class="blase" style="margin-bottom:24mm">In der stillen Runde hatte ich vier Ideen!</div></div>
      <div class="sprecher" style="justify-content:center">${peep('k1-laut', 48)}<div class="blase" style="margin-bottom:28mm">Und in der lauten war ich am lautesten.</div></div></div>
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Was hilft mir in der Klasse?', meta(['uhr', '8 Min'], ['allein', 'allein'], ['klasse', 'Klasse']))}
    <div class="teil"><b>1</b> Nach dem Experiment: Kreuz die drei Sätze an, die dir am meisten helfen.</div>
    <div class="hilft">${KLASSE_HILFT.map(([e, t], i) => `<div><span class="n">${i + 1}</span><i></i><span class="e">${e}</span><span>${esc(t)}</span></div>`).join('')}</div>
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('klasse')} <b>2</b> Punkte kleben</p><p>Auf dem Klassenplakat stehen dieselben zwölf Sätze. Jeder klebt drei Punkte zu seinen drei Kreuzen. Die drei Sätze mit den meisten Punkten werden eure <b>Klassen-Abmachung</b>.</p></div>
    <div class="abmachung"><b>Unsere Klassen-Abmachung: Nummer</b><i></i><i></i><i></i></div>
    <div style="flex:1"></div>
    ${check(['Ich habe heute etwas Neues über mich erfahren.', 'Ich weiß, ob ich eher laut oder eher leise bin.', 'Ich habe etwas Neues über andere in der Klasse erfahren.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Jeder Mensch braucht Dinge, damit es ihm gut geht: Schlaf und Essen, aber auch Freunde, Ruhe, Anerkennung oder das Gefühl, selbst entscheiden zu dürfen. Wer weiß, was er braucht, kann besser für sich sorgen und sagen, was ihm fehlt.', [
    ['2.1', 'Was Menschen brauchen', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'])],
    ['2.2', 'Meine Energie', meta(['uhr', '35 Min'], ['allein', 'allein'], ['raum', 'Raum'], ['paar', 'zu zweit'])],
    ['2.3', 'Was steckt hinter dem Gefühl?', meta(['uhr', '35 Min'], ['klasse', 'Klasse'], ['paar', 'zu zweit'], ['gruppe', 'Gruppe'])],
    ['2.4', 'Mein Bedürfnis-Kompass', meta(['uhr', '15 Min'], ['raum', 'Raum'], ['allein', 'allein'])],
  ], 'Was brauche ich, damit es mir gut geht?', 'k2-kopf'));

  const fams = Object.values(FAMILIEN);
  s.push(seite(2, `
    ${ueb('2.1', 'Was Menschen brauchen', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe']))}
    <div class="placemat-zeile"><div style="height:48mm">${placematSvg(false)}</div>
      <div style="display:grid;gap:2.5mm"><p style="font:700 14pt/1.2 Bricolage">Was braucht ein Mensch in unserem Alter, damit es ihm gut geht?</p>
      <ol class="schritte"><li>Ihr sitzt zu viert um ein großes Blatt. Jeder schreibt still in sein Feld.</li><li>Lest reihum vor, was ihr geschrieben habt.</li><li>Einigt euch auf die fünf wichtigsten Dinge und schreibt sie in die Mitte.</li></ol></div></div>
    <div class="zwei">${frage('Meine Ideen', 5, 8)}${frage('Unsere Top 5 aus der Mitte', 5, 8)}</div>
    <div class="teil"><b>!</b> Fünf Familien von Bedürfnissen</div>
    <p>An der Tafel ordnet ihr die Top 5 aller Gruppen diesen fünf Familien zu.</p>
    <div class="familien">${fams.map((f) => `<div class="fam" style="background:${f.zart}"><span class="e">${f.e}</span><h4 style="color:${f.farbe}">${esc(f.t)}</h4><span>${esc(f.bsp)}</span></div>`).join('')}</div>
    ${wissen('Ob in Luxemburg, Brasilien oder Japan: Alle Menschen haben dieselben Grundbedürfnisse. Verschieden ist, <b>wie</b> wir sie erfüllen. Die eine findet Ruhe beim Lesen, der andere beim Zocken.')}
  `));

  s.push(seite(2, `
    ${ueb('2.2', 'Meine Energie', meta(['uhr', '35 Min'], ['allein', 'allein'], ['raum', 'Raum'], ['paar', 'zu zweit']))}
    <div class="kurven-kopf"><div style="display:grid;gap:1.5mm"><div class="teil"><b>1</b> Deine Energiekurve von gestern</div><p class="lead">Wann hattest du viel Energie, wann wenig? Zeichne eine Linie durch den Tag.</p></div>
      <div style="display:flex;gap:1mm;align-items:flex-end">${peep('k2-muede', 24)}${peep('k2-wach', 24)}</div></div>
    ${energiekurve()}
    <div class="teil"><b>2</b> Was gibt dir Energie, was kostet dich Energie?</div>
    <p>Mal bei jedem Bild einen Kreis aus: <b style="color:#0e8a73">grün +</b> = gibt mir Energie, <b style="color:#d4446c">rot −</b> = kostet mich Energie. Beides geht auch.</p>
    <div class="ebilder">${ENERGIE_BILDER.map(([e, t]) => `<div><span class="e">${e}</span><span class="t">${esc(t)}</span><span class="pm"><i class="plus">+</i><i class="minus">−</i></span></div>`).join('')}<div class="leer"><span class="t">eigenes:</span><span class="pm"><i class="plus">+</i><i class="minus">−</i></span></div><div class="leer"><span class="t">eigenes:</span><span class="pm"><i class="plus">+</i><i class="minus">−</i></span></div></div>
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('raum')} <b>3</b> Energie-Barometer im Raum</p><p>Eure Lehrerin oder euer Lehrer nennt Dinge wie „zwei Stunden zocken“ oder „Sport“. Stell dich auf die Linie: an das eine Ende, wenn es dir Energie gibt, an das andere, wenn es dich Energie kostet. Schau, wo die anderen stehen.</p></div>
  `));

  s.push(seite(2, `
    <div class="teil"><b>4</b> Energieräuber: ändern oder aushalten?</div>
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('karten')} Zu zweit mit den Energieräuber-Karten</p>
      <ol class="schritte"><li>Legt die Matte mit den zwei Kreisen vor euch.</li><li>Nehmt eine Karte nach der anderen: Kann man das ändern? Dann kommt sie in den inneren Kreis. Kann man es nicht ändern? Dann in den äußeren.</li><li>Sucht für zwei Karten im inneren Kreis einen Trick. Die Liste unten hilft.</li></ol></div>
    <div class="zwei" style="grid-template-columns:78mm 1fr;align-items:center">
      <div style="height:76mm">${einflussSvg(false)}</div>
      <div style="display:grid;gap:2mm"><p><b>Und bei dir?</b> Schreib deine zwei größten Energieräuber in den Kreis, in den sie gehören. Ein, zwei Wörter reichen.</p>
        <p class="klein">Bei Dingen im äußeren Kreis hilft oft: mit jemandem darüber reden und gut für dich sorgen.</p></div>
    </div>
    <div class="teil"><b>5</b> Mein Trick für diese Woche: Kreuz einen an.</div>
    <div class="tricks">${TRICKS.map(([e, t]) => `<span><i></i><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div class="zeichnen"><div class="lab">${ic('stift')} <span><b>Zeichne deine größte Kraftquelle.</b> Eine Person, ein Ort, eine Sache: Was gibt dir am meisten Kraft?</span></div></div>
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Was steckt hinter dem Gefühl?', meta(['uhr', '35 Min'], ['klasse', 'Klasse'], ['paar', 'zu zweit']))}
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('karten')} <b>1</b> Gefühle-Pantomime</p><p>Wer dran ist, zieht eine Gefühlskarte und spielt das Gefühl ohne Worte. Die Klasse rät das genaue Wort. „Sauer“ reicht nicht: Ist es genervt oder wütend?</p></div>
    <div class="teil"><b>2</b> Was fühlst du, was brauchst du?</div>
    <p>Gefühle sind Botschaften. Hinter einem Gefühl steckt fast immer ein Bedürfnis. Lies jede Situation und such dir ein Gefühl (Zahl) und ein Bedürfnis (Buchstabe) aus. Arbeitet zu zweit.</p>
    <div class="leiste">${GEF_LEISTE.map(([e, t], i) => `<span><b>${i + 1}</b><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div class="leiste bed">${BED_LEISTE.map(([e, t], i) => `<span><b>${String.fromCharCode(65 + i)}</b><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div class="sit">${SITUATIONEN_23.map((t, i) => `<div><span class="n">${i + 1}</span><span class="t">${esc(t)}</span>${kasten('Gefühl', 11)}${kasten('Bedürfnis', 11)}</div>`).join('')}</div>
    ${wissen('Es gibt nicht nur eine richtige Antwort. Zwei Menschen können in derselben Situation ganz verschiedene Gefühle haben. Vergleicht mit einem anderen Paar: Wo seid ihr verschieden?')}
  `));

  s.push(seite(2, `
    <div class="teil"><b>3</b> Sag es anders: die Ich-Satz-Treppe</div>
    <p class="lead">Wenn uns etwas fehlt, sagen wir oft einen Vorwurf: „Nie hört mir jemand zu!“ Das macht andere wütend. Mit der Ich-Satz-Treppe sagst du dasselbe so, dass man dich versteht.</p>
    <div class="treppe">${TREPPE.map(([e, t, anfang, bsp], i) => `<div class="stufe" style="margin-top:${(3 - i) * 13}mm;background:${['#2f7fbf', '#d4446c', '#5a4fcf', '#0e8a73'][i]}"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span class="anf">${esc(anfang)}</span><span class="bsp">${esc(bsp)}</span></div>`).join('')}</div>
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('gruppe')} In der Gruppe, auf dem Boden</p>
      <ol class="schritte"><li>Legt die vier Treppen-Blätter in einer Reihe auf den Boden.</li><li>Zieht eine Vorwurf-Karte.</li><li>Eine Person geht die Treppe Schritt für Schritt hoch und sagt bei jeder Stufe einen Teil des Satzes. Bei Stufe 2 und 3 liegen Gefühls- und Bedürfniskarten als Hilfe.</li><li>Die Gruppe hilft, wenn jemand nicht weiterweiß. Dann ist die oder der Nächste dran.</li></ol></div>
    <div class="vorwuerfe"><span class="lab">Auf den Vorwurf-Karten steht zum Beispiel:</span>${VORWUERFE.slice(0, 6).map((v) => `<span>„${esc(v)}“</span>`).join('')}</div>
    <div class="ankreuzen"><b>Ich bin die Treppe gegangen:</b><span><i></i> ja</span><span><i></i> noch nicht</span></div>
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Mein Bedürfnis-Kompass', meta(['uhr', '15 Min'], ['raum', 'Raum'], ['allein', 'allein']))}
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('raum')} <b>1</b> Fünf Ecken</p><p>In fünf Ecken des Raums hängt je eine Familie. Hör die Situation und geh in die Ecke, die für dich passt. Manchmal passen zwei Ecken. Dann erklärt euch, warum.</p>
      <div class="ecken">${fams.map((f) => `<span style="background:${f.zart};color:${f.farbe}"><span class="e">${f.e}</span>${esc(f.t)}</span>`).join('')}</div></div>
    <div class="teil"><b>2</b> Mein Kompass</div>
    <div class="kompass-zeile"><div style="height:72mm">${radar()}</div>
      <div style="display:grid;gap:2mm"><p>Wie gut waren deine Bedürfnisse in den letzten zwei Wochen erfüllt? Mach auf jeder Linie einen Punkt: <b>1</b> = gar nicht, <b>5</b> = sehr gut. Verbinde dann die Punkte.</p><p class="klein">${ic('schloss')} Dein Kompass ist nur für dich.</p></div></div>
    <div class="teil"><b>3</b> Das hilft mir, wenn mir etwas fehlt: Kreuz an, so viel du willst.</div>
    <div class="tricks">${HILFEN.map(([e, t]) => `<span><i></i><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div style="flex:1"></div>
    ${check(['Ich weiß, was mir Energie gibt.', 'Ich kann sagen, was hinter einem Gefühl steckt.', 'Ich weiß, was mir hilft, wenn mir etwas fehlt.'])}
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Karten
function einflussSvg(gross) {
  const fs = gross ? 4.2 : 5;
  return `<svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="48" fill="#eef1f5" stroke="#9aa2b1" stroke-width="${gross ? 0.4 : 0.6}"/>
    <circle cx="50" cy="50" r="29" fill="#dcf2ec" stroke="#0e8a73" stroke-width="${gross ? 0.5 : 0.8}"/>
    <text x="50" y="${gross ? 9 : 11}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${fs}" fill="#5b6474">Kann ich nicht ändern</text>
    <text x="50" y="${gross ? 29 : 31}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${fs}" fill="#0e8a73">Kann ich ändern</text></svg>`;
}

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
.karte.vw .w { font-size: 17pt; line-height: 1.2; }
.pm { width: 210mm; height: 297mm; padding: 12mm; break-after: page; display: flex; flex-direction: column; gap: 4mm; overflow: hidden; }
.pm h1 { font-size: 22pt; text-align: center; }
.pm .hinweis { text-align: center; font-size: 9pt; color: #5b6474; }
.plakat-zeile { display: grid; grid-template-columns: 12mm 14mm 70mm 1fr; align-items: center; gap: 3mm; border-bottom: 0.4mm solid #d3d9e3; flex: 1; font-size: 13pt; }
.plakat-zeile .n { font: 700 16pt 'Bricolage'; color: #5a4fcf; }
.plakat-zeile .e { font-family: 'Noto Color Emoji'; font-size: 20pt; }
.boden { width: 210mm; height: 297mm; padding: 18mm 16mm; break-after: page; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8mm; text-align: center; overflow: hidden; }
.boden .sn { width: 46mm; height: 46mm; border-radius: 50%; color: #fff; display: grid; place-items: center; font: 700 90pt/1 'Bricolage'; }
.boden .e { font-family: 'Noto Color Emoji'; font-size: 60pt; line-height: 1; }
.boden h1 { font-size: 40pt; }
.boden .anf { font: 700 30pt 'Bricolage'; }
.boden .bsp { font-size: 15pt; color: #5b6474; max-width: 160mm; }
.ecke { width: 210mm; height: 297mm; padding: 20mm 16mm; break-after: page; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8mm; text-align: center; overflow: hidden; }
.ecke .e { font-family: 'Noto Color Emoji'; font-size: 110pt; line-height: 1; }
.ecke h1 { font-size: 54pt; }
.ecke p { font-size: 20pt; max-width: 160mm; }
`;

function karten() {
  const b = [];
  const raster = (titel, rechts, k) => `<section class="bogen"><div class="bogen-kopf"><b>${titel}</b><span>${rechts}</span></div><div class="raster">${k.join('')}</div></section>`;
  const karte = (set, farbe, zart, rechts, x, kl = '') => `<div class="karte ${kl}"><div class="band" style="background:${zart};color:${farbe}"><span>${set}</span><span>${rechts}</span></div>${x.e ? `<div class="e">${x.e}</div>` : ''}<div class="w">${esc(x.w)}</div>${x.s ? `<div class="s">${esc(x.s)}</div>` : ''}</div>`;
  const leer = (set, farbe, zart) => `<div class="karte leer"><div class="band" style="background:${zart};color:${farbe}"><span>${set}</span><span>eigene Karte</span></div><div class="w">Schreib dein eigenes Wort</div></div>`;
  // Kapitel 1
  b.push(`<section class="pm"><h1 style="color:#5a4fcf">Was hilft uns in der Klasse?</h1><p class="hinweis">Klassenplakat für Übung 1.4 · auf A3 vergrößern · jeder klebt drei Punkte</p>
    ${KLASSE_HILFT.map(([e, t], i) => `<div class="plakat-zeile"><span class="n">${i + 1}</span><span class="e">${e}</span><span>${esc(t)}</span><span></span></div>`).join('')}</section>`);
  // Kapitel 2
  b.push(`<section class="pm"><h1 style="color:#0e8a73">Was braucht ein Mensch in unserem Alter, damit es ihm gut geht?</h1><p class="hinweis">Placemat für Übung 2.1 · auf A3 vergrößern · eins pro Vierergruppe</p><div style="flex:1;display:flex;justify-content:center;align-items:center;min-height:0"><div style="width:184mm;height:184mm">${placematSvg(true)}</div></div></section>`);
  b.push(raster('Energieräuber-Karten', 'Übung 2.2 · 1 Satz pro Paar', ENERGIERAEUBER.map(([e, w]) => karte('Energieräuber', '#b23157', '#fbe3ea', 'Übung 2.2', { e, w }))));
  b.push(`<section class="pm"><h1 style="color:#0e8a73">Ändern oder aushalten?</h1><p class="hinweis">Matte für Übung 2.2 · auf A3 vergrößern · eine pro Paar</p><div style="flex:1;display:flex;justify-content:center;align-items:center;min-height:0"><div style="width:186mm;height:186mm">${einflussSvg(true)}</div></div></section>`);
  const angenehm = (f) => f === 'gelb' || f === 'gruen';
  const gef = GEFUEHLE.map((g) => karte('Gefühl', angenehm(g.f) ? '#a35f00' : '#3d4f7a', angenehm(g.f) ? '#fdf0d8' : '#e3e8f3', angenehm(g.f) ? 'angenehm' : 'unangenehm', g));
  b.push(raster('Gefühlskarten 1/2', 'Übung 2.3 · Pantomime und Treppe · 1 Satz pro Gruppe', gef.slice(0, 12)));
  b.push(raster('Gefühlskarten 2/2', 'Übung 2.3', gef.slice(12)));
  const bed = BEDUERFNISSE.map((x) => { const f = FAMILIEN[x.fam]; return karte('Bedürfnis', f.farbe, f.zart, f.t, x); });
  b.push(raster('Bedürfniskarten 1/2', 'Übung 2.3 · Treppe, Stufe 3 · 1 Satz pro Gruppe', bed.slice(0, 12)));
  b.push(raster('Bedürfniskarten 2/2', 'Übung 2.3 · leere Karten für eigene Wörter', bed.slice(12).concat(Array(4).fill(leer('Bedürfnis', '#1f2b4d', '#eef1f6')))));
  b.push(raster('Vorwurf-Karten', 'Übung 2.3 · Ich-Satz-Treppe · 1 Satz pro Gruppe', VORWUERFE.map((w) => karte('Vorwurf', '#b23157', '#fbe3ea', 'Übung 2.3', { w: '„' + w + '“' }, 'vw')).concat(Array(4).fill(leer('Vorwurf', '#b23157', '#fbe3ea')))));
  const tf = ['#2f7fbf', '#d4446c', '#5a4fcf', '#0e8a73'];
  TREPPE.forEach(([e, t, anf, bsp], i) => b.push(`<section class="boden"><span class="sn" style="background:${tf[i]}">${i + 1}</span><span class="e">${e}</span><h1 style="color:${tf[i]}">${esc(t)}</h1><span class="anf">${esc(anf)}</span><span class="bsp">Beispiel: ${esc(bsp)}</span><p class="bsp" style="font-size:9pt">Ich-Satz-Treppe · Bodenblatt ${i + 1} von 4 · Übung 2.3</p></section>`));
  Object.values(FAMILIEN).forEach((f) => b.push(`<section class="ecke" style="background:${f.zart}"><span class="e">${f.e}</span><h1 style="color:${f.farbe}">${esc(f.t)}</h1><p>${esc(f.bsp)}</p><p style="font-size:9pt;color:#5b6474">Fünf Ecken · Übung 2.4</p></section>`));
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
  <div class="deckel"><div class="kicker">Kompass · Heft #01 · für Lehrpersonen · Fassung 4</div><h1>Ich · Kapitel 1 und 2</h1>
    <p>Vier Kapitel, je eine Doppelstunde. Jede Übung ist eine Aktivität mit klaren Schritten: aufstellen, Karten legen, raten, Punkte kleben, eine Treppe gehen. Im Heft wird fast nur angekreuzt, eingekreist, ausgemalt oder gezeichnet. Geredet wird zu zweit oder in kleinen Gruppen, nie in offenen Runden ohne Struktur.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Wer bin ich?</b><br>Dies oder das? mit Partner-Raten · Identitätsmolekül mit Zeichen · Der große Wind weht · Menschen-Bingo · Eher laut, eher leise? (Aufstellung, Selbsttest, Ergebnis) · Reise an den Wohlfühlort und Zeichnung · Klassen-Experiment laut gegen leise · Klassen-Abmachung per Punkten</div>
    <div ${kap(2)}><b>2 · Was brauche ich?</b><br>Placemat und fünf Familien · Energiekurve, Energie-Bilder ausmalen, Energie-Barometer im Raum · Energieräuber sortieren: ändern oder aushalten? · Gefühle-Pantomime, Situationen mit Zahl und Buchstabe · Ich-Satz-Treppe auf dem Boden · Fünf Ecken und Bedürfnis-Kompass</div>
    <div ${kap(3)}><b>3 · Was kann ich?</b><br><span class="leise">folgt nach Ihrem Feedback</span></div>
    <div ${kap(4)}><b>4 · Was ist mir wichtig?</b><br><span class="leise">folgt nach Ihrem Feedback</span></div>
  </div>
  <div class="box warn"><b>Damit sich alle trauen:</b> Alles ist freiwillig, „Möchte ich nicht sagen“ ist immer eine gute Antwort. Die Hefte werden nicht eingesammelt und nicht bewertet; der Bedürfnis-Kompass ist nur für den Schüler. Erzählt jemand etwas Belastendes: ruhig zuhören, nichts versprechen, was Sie nicht halten können, nach der Stunde allein ansprechen und den SePAS einbeziehen.</div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Wer bin ich? <span>Doppelstunde · Heft S. 2–10</span></h2>
  <p><b>Ziel:</b> Die Schüler entdecken, wie sie ticken und zu welchen Gruppen sie gehören, finden heraus, ob sie eher laut oder eher leise sind, und erleben in einem Experiment, warum beide Seiten Raum brauchen. Viele kurze Phasen mit Bewegung halten die Aufmerksamkeit.</p>
  <h3>Material</h3><ul><li>Heft S. 2–10, Buntstifte</li><li>Stuhlkreis mit einem Stuhl weniger als Spieler, Kreppband für eine Linie auf dem Boden (ca. 5 m)</li><li>Zettel oder Haftnotizen für das Experiment (ca. 5 pro Schüler)</li><li>Klassenplakat „Was hilft uns in der Klasse?“ (Kopiervorlage S. 1, auf A3) und Klebepunkte, 3 pro Schüler</li><li>Ihr eigenes Identitätsmolekül auf einem Blatt (als Beispiel)</li></ul>
  <table><thead><tr><th>Zeit</th><th>Was passiert</th><th>Material</th></tr></thead><tbody>
    <tr><td class="zeit">0–3</td><td><b>Einstieg.</b> Kapitelseite S. 2, die große Frage vorlesen. Drei Regeln an die Tafel: Du entscheidest, was du erzählst. Wir lachen über Witze, nicht über Menschen. Was hier erzählt wird, bleibt im Raum.</td><td class="mat">Heft S. 2</td></tr>
    <tr><td class="zeit">3–15</td><td><b>1.1 Dies oder das?</b> 3 Minuten einkreisen, dann Partner-Raten mit Treffern; danach tauschen. Zum Schluss per Handzeichen: „Wer hatte mehr als 10 Treffer?“
      <span class="sag">„Wo lag dein Partner daneben? Andere sehen nicht alles von uns.“</span></td><td class="mat">Heft S. 3</td></tr>
    <tr><td class="zeit">15–27</td><td><b>1.2 Ich bin viele.</b> Ihr eigenes Molekül zeigen (1 Minute), mit den Zeichen ⭐ 🏠 🏫 ❤️. Dann zeichnen die Schüler ihr Molekül (S. 4): Gruppen und kleine Zeichen in die Kreise, danach die vier Zeichen an die Kreise setzen.</td><td class="mat">Heft S. 4</td></tr>
    <tr><td class="zeit">27–37</td><td><b>Der große Wind weht für alle, die …</b> Stuhlkreis, ein Stuhl fehlt. Sie beginnen in der Mitte. Wer keinen Platz findet, macht den nächsten Satz; Satz-Ideen stehen auf S. 5. Nach 6–8 Runden aufhören, solange es noch Spaß macht.
      <span class="sag">„Nur Sätze über dich selbst, nichts, was jemanden bloßstellt.“</span></td><td class="mat">Stuhlkreis, Heft S. 5</td></tr>
    <tr><td class="zeit">37–47</td><td><b>Menschen-Bingo.</b> Alle gehen mit dem Heft herum und fragen; Namen in die Felder, jeder Name höchstens zweimal. Wer vier in einer Reihe hat, ruft „Bingo!“ und spielt weiter. Nach 8 Minuten stoppen: Wer hat Bingo, wer ein volles Blatt? Ein, zwei überraschende Gemeinsamkeiten erzählen lassen.</td><td class="mat">Heft S. 6</td></tr>
    <tr><td class="zeit">47–62</td><td><b>1.3 Eher laut, eher leise?</b> 6 Minuten Aufstellung auf der Linie mit den fünf Aussagen, danach ankreuzen. 6 Minuten Selbsttest, A zählen. 3 Minuten S. 8: Zahl suchen, Feld lesen, „Stimmt das?“ ankreuzen.
      <span class="sag">„Leise ist nicht schüchtern, laut ist nicht nervig. Der Test ist keine Note, er zeigt nur eine Richtung.“</span></td><td class="mat">Kreppband, Heft S. 7–8</td></tr>
    <tr><td class="zeit">62–74</td><td><b>Achtsamkeit: Reise an den Wohlfühlort.</b> Licht etwas dämpfen, Sie lesen die Fantasiereise unten langsam vor (ca. 3 Minuten). Danach zeichnen die Schüler still ihren Wohlfühlort (S. 8), gern mit leiser Musik.</td><td class="mat">Text unten, Heft S. 8</td></tr>
    <tr><td class="zeit">74–86</td><td><b>1.4 Das Klassen-Experiment.</b> Runde 1 laut (2 Minuten): alle rufen Ideen zur Büroklammer, Sie schreiben an die Tafel, was Sie verstehen, und machen pro Sprecher einen Strich. Runde 2 still (2 Minuten): jeder schreibt Ideen zum leeren Karton auf Zettel, eine Idee pro Zettel, alle Zettel an die Tafel. Gemeinsam zählen und in die Tabelle (S. 9) eintragen. Fragen: „In welcher Runde gab es mehr Ideen? Von wie vielen Leuten?“</td><td class="mat">Tafel, Zettel, Heft S. 9</td></tr>
    <tr><td class="zeit">86–96</td><td><b>Was hilft mir in der Klasse?</b> 2 Minuten ankreuzen (S. 10), 5 Minuten Punkte kleben, 3 Minuten: die drei Sätze mit den meisten Punkten werden die Klassen-Abmachung. Das Plakat bleibt hängen.</td><td class="mat">Klassenplakat A3, Klebepunkte</td></tr>
    <tr><td class="zeit">96–100</td><td><b>Kapitel-Check.</b> Gesichter einkreisen, dann eine Daumen-Runde. Niemand muss etwas sagen.</td><td class="mat">Heft S. 10</td></tr>
  </tbody></table>
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> Menschen-Bingo oder der große Wind, nicht beides; das andere als Einstieg in Kapitel 2. Den Wohlfühlort zu Hause fertig zeichnen. <b>Wenn die Klasse sehr unruhig ist:</b> den großen Wind früh beenden und direkt zum Bingo; das Experiment funktioniert gerade in unruhigen Klassen gut, weil die laute Runde den Unterschied sichtbar macht.</div>
  <div class="box warn"><b>Darauf achten.</b> Beim großen Wind berühren manche Sätze Herkunft oder Ausgrenzung: vorher klar sagen, dass niemand aufstehen muss, und Sätze stoppen, die jemanden bloßstellen. Bei der Fantasiereise dürfen alle die Augen offen lassen; wer keinen Wohlfühlort findet, darf sich einen ausdenken. Der Selbsttest ist eine Unterrichtsübung, kein geprüfter Fragebogen.</div>
  <div class="box"><b>Fantasiereise „Mein Wohlfühlort“ zum Vorlesen</b> <span class="leise">(langsam, bei … 4–5 Sekunden Pause)</span><br>${WOHLFUEHLORT.map((z) => esc(z)).join('<br>')}</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Dies oder das? und Menschen-Bingo: Selbstbild und Fremdbild nach dem Johari-Fenster (Joseph Luft und Harry Ingham); Bingo und „Der große Wind weht“ sind bewährte Kennenlern- und Bewegungsspiele. · Identitätsmolekül: Anti-Bias-Ansatz (Louise Derman-Sparks; in Deutschland u. a. Anti-Bias-Werkstatt). · Eher laut, eher leise: Extraversion aus dem Big-Five-Modell, als Tendenz, nicht als Typ. · Wohlfühlort: Fantasiereise aus der Entspannungspädagogik, als kurze Achtsamkeitsübung. · Klassen-Experiment: In Gruppen bringt stilles Aufschreiben meist mehr Ideen als lautes Sammeln, weil beim Reden immer nur einer dran ist (Michael Diehl und Wolfgang Stroebe, 1987; Brainwriting). · Klassen-Abmachung: Punktabfrage.</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${video('bigfive')}${video('cain')}${video('antibias')}${video('identitaet')}</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Was brauche ich? <span>Doppelstunde · Heft S. 11–17</span></h2>
  <p><b>Ziel:</b> Die Schüler lernen die fünf Familien von Bedürfnissen kennen, finden ihre Kraftquellen und Energieräuber, verbinden Gefühle mit Bedürfnissen und üben, ein Bedürfnis ohne Vorwurf zu sagen.</p>
  <h3>Material</h3><ul><li>Heft S. 11–17, grüne und rote Stifte</li><li>Placemat (Kartenbogen S. 2, A3) für jede Vierergruppe; an der Tafel fünf Spalten: Körper, Sicherheit, Miteinander, Ich selbst, Freude</li><li>Energieräuber-Karten und Matte „Ändern oder aushalten?“ (Kartenbogen S. 3–4), 1 Satz pro Paar</li><li>Gefühls- und Bedürfniskarten (S. 5–8), Vorwurf-Karten (S. 9), vier Bodenblätter der Ich-Satz-Treppe (S. 10–13), je 1 Satz pro Gruppe</li><li>Fünf Ecken-Plakate (S. 14–18) in die Ecken des Raums</li></ul>
  <table><thead><tr><th>Zeit</th><th>Was passiert</th><th>Material</th></tr></thead><tbody>
    <tr><td class="zeit">0–15</td><td><b>2.1 Was Menschen brauchen.</b> Vierergruppen mit Placemat: 3 Minuten still schreiben, 3 Minuten reihum vorlesen, 4 Minuten auf die Top 5 einigen. Dann sammeln Sie die Top 5 an der Tafel in den fünf Spalten (5 Minuten).
      <span class="sag">„Alle Menschen brauchen dasselbe. Verschieden ist, wie wir es bekommen.“</span></td><td class="mat">Placemats A3, Tafel</td></tr>
    <tr><td class="zeit">15–35</td><td><b>2.2 Meine Energie.</b> 5 Minuten Energiekurve von gestern. 6 Minuten Energie-Bilder ausmalen (grün +, rot −). 9 Minuten Energie-Barometer: Linie im Raum, Sie nennen 6–8 Dinge aus den Bildern (z. B. „zwei Stunden zocken“, „Sport“, „Streit zu Hause“, „Social Media“), alle stellen sich auf; zwei, drei Schüler sagen, warum sie da stehen.
      <span class="sag">„Zocken kann für den einen Kraft geben und den anderen leer machen. Es gibt kein Richtig.“</span></td><td class="mat">Heft S. 12–13, Kreppband</td></tr>
    <tr><td class="zeit">35–50</td><td><b>2.2 Energieräuber: ändern oder aushalten?</b> Paare sortieren die 12 Karten auf der Matte (8 Minuten) und suchen für zwei Karten im inneren Kreis einen Trick. Dann jeder allein: eigene zwei Energieräuber in den Kreis schreiben, einen Trick ankreuzen (5 Minuten). Kraftquelle zeichnen, wenn Zeit bleibt.</td><td class="mat">Energieräuber-Karten, Matten, Heft S. 14</td></tr>
    <tr><td class="zeit">50–70</td><td><b>2.3 Gefühle-Pantomime und Situationen.</b> 8 Minuten Pantomime: Freiwillige ziehen eine Gefühlskarte und spielen; die Klasse rät das genaue Wort. Dann zu zweit S. 15: zu jeder Situation eine Zahl (Gefühl) und einen Buchstaben (Bedürfnis) wählen (8 Minuten). 4 Minuten: zwei Paare vergleichen.
      <span class="sag">„Es gibt nicht nur eine richtige Antwort. Was würdest du fühlen?“</span></td><td class="mat">Gefühlskarten, Heft S. 15</td></tr>
    <tr><td class="zeit">70–85</td><td><b>2.3 Ich-Satz-Treppe.</b> Zuerst gehen Sie selbst einmal die Treppe mit dem Beispiel von S. 16 vor (2 Minuten). Dann Gruppen zu viert mit je einem Satz Bodenblätter: Vorwurf-Karte ziehen, eine Person geht die vier Stufen und spricht, die Gruppe hilft mit den Gefühls- und Bedürfniskarten, die bei Stufe 2 und 3 liegen. Jeder einmal.</td><td class="mat">Bodenblätter, Vorwurf-, Gefühls- und Bedürfniskarten</td></tr>
    <tr><td class="zeit">85–97</td><td><b>2.4 Fünf Ecken und Kompass.</b> 6 Minuten Fünf Ecken mit 4–5 Situationen aus der Liste unten; wo zwei Ecken passen, kurz fragen, warum. Dann 6 Minuten allein: Kompass ausfüllen und ankreuzen, was hilft.</td><td class="mat">5 Ecken-Plakate, Heft S. 17</td></tr>
    <tr><td class="zeit">97–100</td><td><b>Kapitel-Check.</b> Gesichter einkreisen, Daumen-Runde.</td><td class="mat">Heft S. 17</td></tr>
  </tbody></table>
  <h3>Situationen für die fünf Ecken</h3>
  <ol class="saetze">${FUENF_ECKEN.map(([t, e]) => `<li>${esc(t)} <span class="leise">(${esc(e)})</span></li>`).join('')}</ol>
  <div class="box" ${kap(2)}><b>Varianten.</b> Wenig Zeit: Energieräuber-Sortieren als Partnerarbeit in der nächsten Stunde, Kraftquelle zu Hause zeichnen. Bei sehr stillen Gruppen gehen Sie bei der Treppe als Erste mit und lassen die Schüler nur einzelne Stufen sprechen.</div>
  <div class="box warn"><b>Darauf achten.</b> Der Bedürfnis-Kompass kann zeigen, dass bei jemandem viel fehlt (z. B. Sicherheit, Miteinander). Er ist nur für den Schüler; gehen Sie herum und sprechen Sie auffällige Fälle nach der Stunde in Ruhe an. Bei den Fünf Ecken nur Situationen nehmen, die nicht auf einen Schüler der Klasse zeigen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Die fünf Familien verbinden die drei Grundbedürfnisse der Selbstbestimmungstheorie (Edward Deci und Richard Ryan: Autonomie, Kompetenz, Zugehörigkeit) mit körperlichen Bedürfnissen, Sicherheit und Freude (vgl. Klaus Grawe, Abraham Maslow). · Kraftquellen und Energieräuber: Ressourcenorientierung (Salutogenese, Aaron Antonovsky). · Ändern oder aushalten: Einfluss- und Sorgenkreis (Stephen Covey). · Gefühl → Bedürfnis und Ich-Satz-Treppe: Gewaltfreie Kommunikation (Marshall B. Rosenberg); die Bodenblätter folgen dem GFK-„Tanzparkett“ (Bridget Belgrave, Gina Lawrie). · Placemat, Energie-Barometer (Positionslinie), Fünf Ecken: kooperative und bewegte Methoden.</div>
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
