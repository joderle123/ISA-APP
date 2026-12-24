// KOMPASS · gemeinsame Basis für alle Hefte (#00–#08): Schriften, Farben, Grundstil, Bausteine, Lehrer-Stil, PDF-Ausgabe.
// Jedes Heft (z. B. ich.mjs) bringt nur seine Inhalte und eigenen Grafiken mit.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';

export const HIER = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(HIER, '..', '..', 'package.json'));
const qrcode = require('qrcode-generator');

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const schrift = (d) => pathToFileURL(join(HIER, 'schrift', d)).href;

// ---------------------------------------------------------------- Farben: in jedem Heft dieselben vier Kapitelfarben
export const FARBEN = {
  1: { f: '#5a4fcf', z: '#eceafc', m: '#cbc6f5' },
  2: { f: '#0e8a73', z: '#dcf2ec', m: '#a6dfd1' },
  3: { f: '#e08a0b', z: '#fdf0d8', m: '#f6d39a' },
  4: { f: '#d4446c', z: '#fbe3ea', m: '#f2b3c5' },
};
// Titel je Heft: { 1: ['Wer bin ich?', 'Identität und Persönlichkeit'], … } → KAP wie bisher
export const kapitel = (titel) => Object.fromEntries(Object.entries(titel).map(([n, [t, u]]) => [n, { ...FARBEN[n], t, u }]));
export const kv = (n) => `--k:${FARBEN[n].f};--kz:${FARBEN[n].z};--km:${FARBEN[n].m}`;

// ---------------------------------------------------------------- Figuren (Open Peeps, CC0), erzeugt mit peeps-export.tsx
export function peepsLaden(datei) {
  const P = JSON.parse(readFileSync(join(HIER, datei), 'utf8'));
  return (k, h, extra = '') => {
    if (!P[k]) throw new Error('Figur fehlt: ' + k + ' in ' + datei);
    return `<div class="peep" style="height:${h}mm;${extra}">${P[k]}</div>`;
  };
}

// ---------------------------------------------------------------- Grundstil
export const BASIS = `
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
export const I = {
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
  ziel: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/></svg>',
  wuerfel: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/></svg>',
  ball: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3.5 9.5c3 1.5 14 1.5 17 0M3.5 14.5c3-1.5 14-1.5 17 0M12 3c-3 4-3 14 0 18"/></svg>',
  auge: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
};
export const ic = (n) => `<span class="ic">${I[n]}</span>`;
export const meta = (...t) => `<span class="meta">${t.map(([i, x]) => `<span>${ic(i)} ${esc(x)}</span>`).join('')}</span>`;
export const zeilen = (n, h = 8.5) => `<div class="zeilen">${('<div class="zeile" style="height:' + h + 'mm"></div>').repeat(n)}</div>`;
export const frage = (t, n = 1, h) => `<div class="frage"><p>${t}</p>${zeilen(n, h)}</div>`;
export const wissen = (t) => `<div class="wissen"><span class="wissen-ic">${I.birne}</span><div><b>Gut zu wissen.</b> ${t}</div></div>`;
export const ueb = (nr, t, m) => `<div class="ueb"><div class="ueb-zeile"><span class="ueb-nr">Übung ${nr}</span>${m}</div><h2>${t}</h2></div>`;
export const teil = (nr, t) => `<div class="teil"><b>${nr}</b> ${t}</div>`;
export const schritte = (l) => `<ol class="schritte">${l.map((x) => `<li>${x}</li>`).join('')}</ol>`;
// Aktivitätsbox: Titelzeile mit Zeichen (und Nummer), darunter Schritte oder Text
export const aktion = (icon, titel, inhalt, nr) => `<div class="box voll"><p style="font-weight:700;color:var(--k)">${ic(icon)} ${nr ? `<b>${nr}</b> ` : ''}${titel}</p>${Array.isArray(inhalt) ? schritte(inhalt) : `<p>${inhalt}</p>`}</div>`;
export const ankreuzen = (frageText, optionen) => `<div class="ankreuzen"><b>${frageText}</b>${optionen.map((o) => `<span><i></i> ${o}</span>`).join('')}</div>`;
export const zeichnen = (t, stil = '') => `<div class="zeichnen" style="${stil}"><div class="lab">${ic('stift')} <span>${t}</span></div></div>`;
export const sprecher = (figur, text, abstand = 24) => `<div class="sprecher" style="justify-content:center">${figur}<div class="blase" style="margin-bottom:${abstand}mm">${text}</div></div>`;
export const kasten = (t, breit = 16) => `<span class="zahlkasten"><span>${t}</span><i style="width:${breit}mm"></i></span>`;
// Zahlenfeld mit Text davor und Einheit dahinter: „Höhe [   ] cm“
export const feld = (vor, nach = '', breite = 16) => `<span class="zahlkasten"><span>${vor}</span><i style="width:${breite}mm"></i>${nach ? `<span>${nach}</span>` : ''}</span>`;
export const regel = (t) => `<div class="regel">${ic('schloss')} <span>${t}</span></div>`;
// Streifen „Jetzt am iPad“ (24.12.2026): Jedes Kapitel endet im Spiel. Nummer und Kapitel zählt rahmen() mit.
let IPAD = null;
const ipadStreifen = () => { if (!IPAD) return ''; IPAD.k++; return `<div class="ipad"><span class="e">📱</span><span><b>Jetzt am iPad:</b> Kompass <b class="nr">#${IPAD.nr} · ${IPAD.k}</b></span><span class="z">Das zeigt mein Spiel:<i></i></span><span class="ist">☆☆☆</span></div>`; };
export const check = (saetze) => `<div class="check"><div class="check-kopf"><h3>${ic('stern')} Kapitel-Check</h3><p class="check-lead">Kreis ein, was für dich stimmt.</p></div>
  <div class="check-raster"><span></span><span class="cf">stimmt</span><span class="cf">ein bisschen</span><span class="cf">nicht</span>${saetze.map((s) => `<span class="cs">${s}</span><span class="cg">😀</span><span class="cg">😐</span><span class="cg">🙁</span>`).join('')}</div>${ipadStreifen()}</div>`;
// Ankreuzliste mit Emoji: [[emoji, text], …]
export const tickliste = (l, spalten = 3) => `<div class="tricks" style="grid-template-columns:repeat(${spalten},1fr)">${l.map(([e, t]) => `<span><i></i><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>`;
// Aufstellung auf einer Linie: Aussagen mit 5 Kreisen
export const skala = (aussagen, links = 'stimmt gar nicht', rechts = 'stimmt genau') => `<div class="skala">${aussagen.map((a) => `<div class="aussage">${esc(a)}</div><div class="reihe"><i></i><i></i><i></i><i></i><i></i></div>`).join('')}<div class="ende-lab"><span>${links}</span><span>${rechts}</span></div></div>`;
// Chips-Raster (Satz-Ideen, Beispiele)
// Fassung 7: eine offene Situation (ohne richtige Lösung) und eine Tabelle zum Ankreuzen, beide nach dem Vorbild von #01
export const fall = (lage, f, optionen, satz = 'Weil') => `<div class="fall"><span class="kein">Es gibt kein Richtig oder Falsch.</span><p class="lage">${lage}</p><p class="fr">${f}</p><div class="opt">${optionen.map((o) => `<span><i></i> ${o}</span>`).join('')}</div>${satz ? `<div class="satz"><b>${satz}</b><span class="l"></span></div>` : ''}</div>`;
export const matrix = (spalten, reihen, breit = 18) => `<table class="matrix"><thead><tr><th></th>${spalten.map((s) => `<th style="width:${breit}mm">${s}</th>`).join('')}</tr></thead><tbody>${reihen.map((r) => `<tr><td>${r}</td>${spalten.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}</tbody></table>`;
export const satzzeile = (t) => `<div class="satz"><b style="color:var(--k)">${t}</b><span class="l"></span></div>`;
export const satzchips = (l, vor = '') => `<div class="wind">${l.map((x) => `<span>${vor}${esc(x)}</span>`).join('')}</div>`;
export const ideen = (lab, l) => `<div class="ideen"><span class="lab">${lab}</span>${l.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>`;
export const vorhersage = (f, opt) => `<div class="vorhersage"><b>Deine Vorhersage:</b> ${f}${opt.map((o) => `<span><i></i> ${o}</span>`).join('')}</div>`;

// ---------------------------------------------------------------- Kompassrose (Umschlag)
export function kompassRose() {
  const c = 60;
  let s = `<svg viewBox="0 0 120 120" width="100%" height="100%">`;
  for (const r of [52, 40, 28]) s += `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#ffffff" stroke-opacity="${r === 52 ? 0.35 : 0.18}" stroke-width="${r === 52 ? 0.8 : 0.5}"/>`;
  for (let a = 0; a < 360; a += 15) { const r1 = a % 45 === 0 ? 47 : 49.5, sn = Math.sin((a * Math.PI) / 180), cs = Math.cos((a * Math.PI) / 180); s += `<line x1="${c + r1 * sn}" y1="${c - r1 * cs}" x2="${c + 52 * sn}" y2="${c - 52 * cs}" stroke="#fff" stroke-opacity=".5" stroke-width=".5"/>`; }
  const spitze = (a, len, br) => { const rad = (a * Math.PI) / 180; return [[c + len * Math.sin(rad), c - len * Math.cos(rad)], [c + br * Math.sin(rad - Math.PI / 2), c - br * Math.cos(rad - Math.PI / 2)], [c + br * Math.sin(rad + Math.PI / 2), c - br * Math.cos(rad + Math.PI / 2)]]; };
  for (const a of [45, 135, 225, 315]) { const [t, l, r] = spitze(a, 27, 4); s += `<polygon points="${t} ${l} ${c},${c} ${r}" fill="#ffffff" fill-opacity=".5"/>`; }
  [[0, 1], [90, 2], [180, 3], [270, 4]].forEach(([a, k]) => { const [t, l, r] = spitze(a, 45, 7); s += `<polygon points="${t} ${l} ${c},${c}" fill="${FARBEN[k].f}"/><polygon points="${t} ${r} ${c},${c}" fill="${FARBEN[k].m}"/>`; });
  s += `<circle cx="${c}" cy="${c}" r="4" fill="#fff"/><circle cx="${c}" cy="${c}" r="1.6" fill="#1f2b4d"/>`;
  for (const [x, y, k] of [[c, 3.5, 1], [116.5, c, 2], [c, 116.5, 3], [3.5, c, 4]]) s += `<circle cx="${x}" cy="${y}" r="3.4" fill="${FARBEN[k].f}" stroke="#fff" stroke-width=".5"/><text x="${x}" y="${y + 1.5}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4.2" fill="#fff">${k}</text>`;
  return s + '</svg>';
}

// ---------------------------------------------------------------- Rahmen eines Hefts: Kopf, Fuß, Seite, Kapitelanfang, Umschlag
export function rahmen({ nr, thema, KAP, peep, fussText = 'Du entscheidest, was du anderen zeigst.' }) {
  let SEITE = 0; IPAD = { nr, k: 0 };
  const kopf = (n) => `<div class="kopf"><span class="kopf-k"><b>${n}</b>${esc(KAP[n].t)}</span><span>Kompass #${nr} · ${esc(thema)}</span></div>`;
  const fuss = (txt = fussText) => `<div class="fuss"><span>${txt}</span><span class="nr">${++SEITE}</span></div>`;
  const seite = (n, inhalt) => `<section class="seite" style="${kv(n)}">${kopf(n)}${inhalt}${fuss()}</section>`;
  const opener = (n, darum, heute, leitfrage, figur) => `<section class="seite opener" style="${kv(n)}">
    <div class="op-band"><div class="op-kicker">Kompass #${nr} · Kapitel ${n} · Doppelstunde</div><div class="op-nr">${n}</div><h1>${esc(KAP[n].t)}</h1><p class="op-unter">${esc(KAP[n].u)}</p>
      <div class="op-peep">${peep(figur, 118)}</div></div>
    <div class="op-darum"><h3>Darum geht’s</h3><p>${darum}</p></div>
    <div class="op-heute"><h3>Das machst du heute</h3>${heute.map(([n2, t, m]) => `<div class="op-zeile"><span class="n">${n2}</span><b>${t}</b>${m}</div>`).join('')}</div>
    <div class="op-frage"><span>Die große Frage</span><p>${leitfrage}</p></div>
    ${fuss('')}</section>`;
  const deckel = (unter, figuren) => `<section class="seite deckel">
    <div class="d-band"><div class="d-kicker">Kompass · Heft #${nr}</div><h1>${esc(thema)}</h1><p class="d-unter">${unter}</p><div class="rose">${kompassRose()}</div></div>
    <div class="d-figuren">${figuren.map(([k, h]) => peep(k, h)).join('')}</div>
    <div class="d-unten"><div class="d-kapitel">${[1, 2, 3, 4].map((n) => `<span style="background:${KAP[n].z};color:${KAP[n].f}"><b style="background:${KAP[n].f}">${n}</b>${esc(KAP[n].t)}</span>`).join('')}</div><div class="name"><span>Name</span><span class="l"></span><span>Klasse</span><span class="l"></span></div></div>
    ${fuss('Kompass · Lebenskompetenzen')}</section>`;
  return { kopf, fuss, seite, opener, deckel, zuruecksetzen: () => { SEITE = 0; IPAD = { nr, k: 0 }; }, seitenNr: () => SEITE };
}

// ---------------------------------------------------------------- Heft: Grundstil und Bausteine
export const HEFT_CSS = `
.fall { border: .5mm solid var(--km); border-left: 1.6mm solid var(--k); border-radius: 3.5mm; padding: 3mm 4mm; display: grid; gap: 2mm; flex: none; }
.fall .kein { font-size: 8.5pt; font-weight: 700; color: var(--k); }
.fall .lage { font-size: 11.5pt; } .fall .fr { font-weight: 700; } .fall .opt { display: flex; flex-wrap: wrap; gap: 1.5mm 6mm; font-size: 11pt; } .fall .opt span { display: inline-flex; gap: 2mm; align-items: center; }
.fall .opt i, .matrix i { width: 4.6mm; height: 4.6mm; border: .45mm solid var(--k); border-radius: 1.2mm; flex: none; display: inline-block; } .fall .satz b { color: var(--k); }
.matrix { width: 100%; border-collapse: collapse; flex: none; font-size: 11pt; } .matrix th { font-size: 8.5pt; color: var(--k); padding: .5mm; vertical-align: bottom; } .matrix td { border-bottom: .25mm solid var(--linie); padding: 1.5mm 0; } .matrix td.c { text-align: center; line-height: 0; }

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
.blase { background: #fff; border: 0.45mm solid var(--k); border-radius: 4mm; padding: 2mm 3.2mm; font-size: 10.5pt; position: relative; margin-bottom: 10mm; max-width: 70mm; min-width: 32mm; }
.blase::before { content: ""; position: absolute; left: -2.6mm; bottom: 3mm; width: 4mm; height: 4mm; background: #fff; border-left: 0.45mm solid var(--k); border-bottom: 0.45mm solid var(--k); transform: rotate(45deg); }
.chip { display: inline-flex; align-items: center; gap: 1.5mm; border-radius: 99px; padding: .6mm 3mm; font-weight: 700; font-size: 10pt; }
.e { font-family: 'Noto Color Emoji'; font-style: normal; }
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
/* Aufstellung, Test, Ergebnis */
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
.typen { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.typ { border-radius: 3.5mm; padding: 3mm; display: grid; gap: 1.2mm; font-size: 9.5pt; align-content: start; }
.typ h4 { margin: 0; font: 700 12.5pt 'Bricolage'; }
.typ dl { margin: 0; } .typ dt { font-weight: 700; margin-top: .8mm; } .typ dd { margin: 0; }
.typen .spalte { display: grid; gap: 2mm; align-content: start; }
.zz { display: flex; justify-content: space-around; border-radius: 2.5mm; padding: 2mm; font: 700 14pt 'Bricolage'; }
/* Kapitel-Bausteine */
.familien { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5mm; flex: none; }
.fam { border-radius: 3.5mm; padding: 2.5mm; display: grid; gap: 1mm; justify-items: center; text-align: center; font-size: 8.8pt; align-content: start; }
.fam .e { font-family: 'Noto Color Emoji'; font-size: 17pt; line-height: 1.1; }
.fam h4 { margin: 0; font: 700 10.5pt 'Bricolage'; display: flex; gap: 1.2mm; align-items: center; }
.placemat-zeile { display: grid; grid-template-columns: 48mm 1fr; gap: 6mm; align-items: center; flex: none; }
.kurven-kopf { display: grid; grid-template-columns: 1fr auto; gap: 4mm; align-items: end; flex: none; }
.satz { display: flex; align-items: flex-end; gap: 1.5mm; font-size: 11.5pt; white-space: nowrap; flex: none; }
.satz .l { flex: 1; border-bottom: 0.3mm solid var(--linie); height: 8mm; }
.kompass-zeile { display: grid; grid-template-columns: 90mm 1fr; gap: 5mm; align-items: center; flex: none; }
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
.fragen { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm; flex: none; }
.fragen span { background: var(--kz); border-radius: 3mm; padding: 3.5mm 4mm; font-weight: 700; font-size: 11.5pt; color: var(--k); }
.zaehlen { display: flex; align-items: center; gap: 3mm; background: var(--kz); border-radius: 3.5mm; padding: 3mm 4mm; font-size: 11pt; flex: none; }
.zaehlen i { width: 16mm; height: 10mm; border: 0.5mm solid var(--k); border-radius: 2mm; background: #fff; flex: none; }
.zaehlen span:last-child { font-size: 9.5pt; color: var(--leise); }
.ankreuzen { display: flex; align-items: center; gap: 6mm; flex: none; font-size: 11pt; }
.ankreuzen.umbruch { flex-wrap: wrap; row-gap: 1.5mm; }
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
.check { border: 0.6mm solid var(--k); border-radius: 4mm; padding: 2.4mm 5mm; display: grid; gap: .8mm; flex: none; }
.check-kopf { display: flex; justify-content: space-between; align-items: baseline; }
.check h3 { font-size: 14pt; color: var(--k); display: flex; gap: 2mm; align-items: center; }
.ipad { display: flex; align-items: flex-end; gap: 2.5mm; border-top: 0.4mm dashed var(--km); padding-top: 1.6mm; font-size: 9.6pt; white-space: nowrap; } .ipad .e { font-family: 'Noto Color Emoji'; font-size: 12pt; line-height: 1; } .ipad b { color: var(--k); }
.ipad .z { flex: 1; display: flex; gap: 1.5mm; align-items: flex-end; } .ipad .z i { flex: 1; border-bottom: 0.3mm solid var(--linie); height: 6mm; } .ipad .ist { font-size: 14pt; line-height: 1; color: var(--k); letter-spacing: .5mm; }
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
.ideen, .marker { display: flex; flex-wrap: wrap; gap: 1.4mm 1.6mm; align-items: center; flex: none; }
.ideen .lab { font: 700 9pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .06em; }
.ideen > span:not(.lab) { background: var(--sanft); border-radius: 99px; padding: .7mm 2.6mm .7mm 1.6mm; font-size: 9.5pt; font-weight: 700; display: inline-flex; gap: 1mm; align-items: center; }
.ideen .e, .marker .e { font-family: 'Noto Color Emoji'; font-size: 11pt; }
.marker { background: var(--kz); border-radius: 3mm; padding: 2mm 3mm; gap: 2mm 5mm; }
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
.vorhersage { row-gap: 2mm; }
.vorhersage .vo { display: flex; flex-wrap: wrap; gap: 2mm 5mm; }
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
/* Bausteine aus Heft #01, für alle Hefte */
.comic { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: 1 1 auto; min-height: 60mm; }
.comic > div { border: 0.6mm solid var(--tinte); border-radius: 2mm; position: relative; padding: 2mm; display: flex; flex-direction: column; justify-content: flex-end; }
.comic .cn { position: absolute; top: 2mm; left: 2mm; width: 6mm; height: 6mm; border-radius: 50%; background: var(--k); color: #fff; display: grid; place-items: center; font: 700 9pt 'Bricolage'; }
.comic .ct { background: var(--kz); border-radius: 1.5mm; padding: 1.2mm 2mm; font-size: 9.5pt; font-weight: 700; }
ul.mat { margin: 0; padding-left: 4.5mm; font-size: 10.5pt; }
.rollen { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; flex: none; }
.rollen > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 2mm; display: grid; justify-items: center; text-align: center; gap: .8mm; font-size: 8.8pt; align-content: start; }
.rollen .e { font-size: 18pt; line-height: 1.1; }
.rollen b { font: 700 11pt 'Bricolage'; color: var(--k); }
.rollen i { width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; margin-top: .5mm; }
.kreis-chips { display: flex; flex-wrap: wrap; gap: 2mm; flex: none; }
.kreis-chips span { border: 0.4mm solid var(--km); border-radius: 99px; padding: 1mm 3.5mm; font-weight: 700; font-size: 10.5pt; }
.sprecher-paar { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.verbinden { display: grid; grid-template-columns: 1fr 24mm 1fr; flex: none; }
.vb-spalte { display: grid; gap: 2.5mm; align-content: start; }
.vb-kopf { font: 700 11pt 'Bricolage'; }
.vb { border-radius: 3mm; padding: 2.4mm 3mm; font-size: 10.5pt; font-weight: 700; display: flex; align-items: center; gap: 2mm; min-height: 13mm; }
.stopp .vb { background: #fbe3ea; color: #9b2448; justify-content: space-between; }
.weiter .vb { background: #dcf2ec; color: #0b6b59; }
.vb i { width: 3.8mm; height: 3.8mm; border-radius: 50%; background: currentColor; flex: none; }
/* Kartenraster im Heft (z. B. Stärken, Werte): Karten zum Ankreuzen oder Einkreisen */
.kraster { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 2mm; flex: none; }
.kraster > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 1.8mm 2mm; display: grid; grid-template-columns: auto 1fr auto; gap: 1.5mm; align-items: center; font-size: 9.6pt; font-weight: 700; line-height: 1.15; background: #fff; }
.kraster .e { font-family: 'Noto Color Emoji'; font-size: 13pt; }
.kraster i { width: 4.8mm; height: 4.8mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.kraster small { display: block; font-weight: 400; font-size: 8pt; color: var(--leise); }
`;

// ---------------------------------------------------------------- Kartenbögen
export const KARTEN_CSS = `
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
.karte.text .w { font-size: 14pt; line-height: 1.25; }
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
.streifen { flex: 1; border-bottom: 0.4mm dashed #8f9a94; display: flex; align-items: center; justify-content: center; gap: 12mm; }
.streifen:last-child { border-bottom: 0; }
.streifen b { font: 700 60pt 'Bricolage'; color: #b23157; }
.streifen span { font-size: 18pt; color: #5b6474; }
`;
// Kartenbogen-Helfer
export const raster = (titel, rechts, k) => `<section class="bogen"><div class="bogen-kopf"><b>${titel}</b><span>${rechts}</span></div><div class="raster">${k.join('')}</div></section>`;
export const karte = (set, farbe, zart, rechts, x, kl = '') => `<div class="karte ${kl}"><div class="band" style="background:${zart};color:${farbe}"><span>${set}</span><span>${rechts}</span></div>${x.e ? `<div class="e">${x.e}</div>` : ''}<div class="w">${esc(x.w)}</div>${x.s ? `<div class="s">${esc(x.s)}</div>` : ''}</div>`;
export const leerkarte = (set, farbe, zart, text = 'Schreib dein eigenes Wort') => `<div class="karte leer"><div class="band" style="background:${zart};color:${farbe}"><span>${set}</span><span>eigene Karte</span></div><div class="w">${text}</div></div>`;
// Auf 12er-Bögen aufteilen, Rest mit leeren Karten füllen
export function boegen(titel, rechts, karten, leer) {
  const aus = [];
  const n = Math.ceil(karten.length / 12);
  for (let i = 0; i < n; i++) {
    let teil = karten.slice(i * 12, i * 12 + 12);
    if (teil.length < 12 && leer) teil = teil.concat(Array(12 - teil.length).fill(leer));
    aus.push(raster(n > 1 ? `${titel} ${i + 1}/${n}` : titel, rechts, teil));
  }
  return aus;
}

// ---------------------------------------------------------------- Lehrer-Ablauf
export const qr = (u) => { const q = qrcode(0, 'M'); q.addData(u); q.make(); return q.createSvgTag({ cellSize: 2, margin: 1, scalable: true }); };
// v: { id, t, k, d, sp, wozu }
export const videoBox = (v) => { const u = 'https://www.youtube.com/watch?v=' + v.id; return `<div class="vid">${qr(u)}<div><b>${esc(v.t)}</b><br>${esc(v.k)} · ${esc(v.d)} · ${esc(v.sp)}<br><span class="leise">${esc(v.wozu)} · ${esc(u)}</span></div></div>`; };

export const LEHRER_CSS = `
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
// Zeitplan-Tabelle: [[zeit, html, material], …]
export const zeitplan = (zeilen) => `<table><thead><tr><th>Zeit</th><th>Was passiert</th><th>Material</th></tr></thead><tbody>
  ${zeilen.map(([z, t, m]) => `<tr><td class="zeit">${z}</td><td>${t}</td><td class="mat">${m}</td></tr>`).join('\n  ')}</tbody></table>`;
export const sag = (t) => `<span class="sag">„${t}“</span>`;
export const lehrerFuss = (t) => ({ displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: `<div style="font:8px sans-serif;color:#5b6474;width:100%;padding:0 14mm;display:flex;justify-content:space-between"><span>${t}</span><span class="pageNumber"></span></div>` });

// ---------------------------------------------------------------- Fassung 6 (8.12.2026): Material je eigene Seite, kleines Lehrerheft
// Material-Verweis im Heft: kleines Schild „M3“ (Lehrperson findet die Seite im Material-PDF sofort)
export const mat = (...codes) => `<span class="mpill">${I.karten}${codes.map((c) => `<b>${c}</b>`).join('')}</span>`;
export const MPILL_CSS = `
.mpill { display: inline-flex; align-items: center; gap: 1mm; background: #fff; border: 0.35mm solid var(--k); color: var(--k); border-radius: 1.6mm; padding: .2mm 1.6mm .2mm 1.2mm; font: 700 8pt 'Bricolage'; vertical-align: .3mm; margin-left: 1.5mm; white-space: nowrap; }
.mpill svg { width: 3.4mm; height: 3.4mm; fill: none; stroke: currentColor; stroke-width: 2.2; }
.mpill b + b::before { content: "·"; margin: 0 .8mm; font-weight: 400; }
`;
// Materialseiten: jede Seite trägt Nummer, Name, Übung, Heftseite und wie viel man braucht.
export const MATERIAL_CSS = KARTEN_CSS + `
.mseite { width: 210mm; height: 297mm; padding: 9mm 12mm 9mm; break-after: page; display: flex; flex-direction: column; gap: 3mm; overflow: hidden; position: relative; }
.mkopf { display: grid; grid-template-columns: auto 1fr; gap: .5mm 3mm; align-items: center; flex: none; border-bottom: 0.4mm solid var(--k); padding-bottom: 2mm; }
.mkopf .m { grid-row: span 2; background: var(--k); color: #fff; font: 700 15pt/1 'Bricolage'; border-radius: 2mm; padding: 2mm 3mm; }
.mkopf b { font: 700 14pt/1.1 'Bricolage'; color: var(--tinte); }
.mkopf .info { font-size: 9pt; color: var(--leise); }
.mseite .raster { flex: 1; }
.mseite.gross { padding: 9mm 12mm; }
.mfrei { flex: 1; min-height: 0; display: flex; flex-direction: column; }
`;
export const mkopf = (code, titel, info) => `<div class="mkopf"><span class="m">${code}</span><b>${titel}</b><span class="info">${info}</span></div>`;
export const mseite = (n, code, titel, info, inhalt, kl = '') => `<section class="mseite ${kl}" style="${kv(n)}">${mkopf(code, titel, info)}${inhalt}</section>`;
export const mraster = (n, code, titel, info, karten, spalten = 3) => mseite(n, code, titel, info, `<div class="raster" style="grid-template-columns:repeat(${spalten},1fr)">${karten.join('')}</div>`);

// Lehrerheft: feste A4-Seiten, eine Seite je Kapitel (Doppelstunde)
export const LEHRERHEFT_CSS = `
@page { size: A4; margin: 0; }
.lseite { width: 210mm; height: 297mm; padding: 10mm 12mm 13mm; break-after: page; position: relative; display: flex; flex-direction: column; gap: 2.6mm; overflow: hidden; font-size: 9.4pt; line-height: 1.34; }
.l-oben { display: flex; justify-content: space-between; font: 700 7.5pt 'Bricolage'; letter-spacing: .12em; text-transform: uppercase; color: var(--leise); flex: none; }
.l-fuss { position: absolute; left: 12mm; right: 12mm; bottom: 5.5mm; display: flex; justify-content: space-between; font-size: 7.5pt; color: var(--leise); }
.l-band { background: var(--k); color: #fff; border-radius: 3.5mm; padding: 3mm 5mm; display: grid; grid-template-columns: auto 1fr auto; gap: 4mm; align-items: center; flex: none; }
.l-band .nr { font: 700 26pt/1 'Bricolage'; }
.l-band h1 { font-size: 16pt; } .l-band .unter { font-size: 8.8pt; opacity: .92; }
.l-band .info { text-align: right; font-size: 8.5pt; line-height: 1.3; }
.l-deckel { background: var(--navy); color: #fff; border-radius: 4mm; padding: 6mm 7mm; display: grid; gap: 2mm; flex: none; }
.l-deckel .kicker { font: 700 8.5pt 'Bricolage'; letter-spacing: .14em; text-transform: uppercase; color: #aebde6; }
.l-deckel h1 { font-size: 22pt; } .l-deckel p { font-size: 10pt; }
.l-ziel { font-size: 9.8pt; flex: none; } .l-ziel b { color: var(--k); }
.l-zwei { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.l-drei { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 3mm; flex: none; }
.l-box { background: var(--kz); border-radius: 2.5mm; padding: 2.4mm 3.4mm; break-inside: avoid; }
.l-box h3 { font-size: 9.8pt; color: var(--k); margin: 0 0 1mm; }
.l-box ul { margin: 0; padding-left: 4.2mm; } .l-box li { margin: .25mm 0; }
.l-box p + p { margin-top: 1mm; }
.l-box.warn { background: #fdf0d8; } .l-box.warn h3 { color: #a35f00; }
.l-box.weiss { background: #fff; border: 0.35mm solid var(--km); }
.l-box.leise { background: var(--sanft); font-size: 8.6pt; } .l-box.leise h3 { color: var(--leise); }
table.l-ablauf { width: 100%; border-collapse: collapse; flex: none; }
.l-ablauf th { text-align: left; font: 700 7.8pt 'Bricolage'; letter-spacing: .06em; text-transform: uppercase; color: var(--k); border-bottom: 0.5mm solid var(--k); padding: 1mm 1.6mm; }
.l-ablauf td { vertical-align: top; border-bottom: 0.3mm solid var(--linie); padding: 1.4mm 1.6mm; }
.l-ablauf td.z { width: 13mm; white-space: nowrap; font-weight: 700; color: var(--k); font-variant-numeric: tabular-nums; }
.l-ablauf td.h { width: 22mm; color: var(--leise); font-size: 8.4pt; }
.l-ablauf .sag { display: block; font-style: italic; color: var(--k); margin-top: .5mm; }
.mcode { display: inline-block; background: var(--k); color: #fff; font: 700 7.4pt/1.35 'Bricolage'; border-radius: 1mm; padding: 0 1.2mm; margin-right: .6mm; }
.l-text { font-size: 10.6pt; line-height: 1.55; } .l-text p { margin: 0 0 1.6mm; }
.l-text .leise { color: var(--leise); font-size: 9pt; }
.l-liste { margin: 0; padding-left: 5mm; } .l-liste li { margin: .4mm 0; }
.l-spalten { columns: 2; column-gap: 6mm; }
`;
export function lehrerRahmen({ nr, thema, KAP, kopfText = 'für Lehrpersonen' }) {
  let SEITE = 0;
  const lseite = (n, inhalt) => `<section class="lseite" style="${n ? kv(n) : ''}"><div class="l-oben"><span>Kompass #${nr} · ${esc(thema)}</span><span>${kopfText}</span></div>${inhalt}<div class="l-fuss"><span>Kompass #${nr} · ${esc(thema)} · ${kopfText}</span><span>${++SEITE}</span></div></section>`;
  const lband = (n, info) => `<div class="l-band"><span class="nr">${n}</span><div><h1>${esc(KAP[n].t)}</h1><span class="unter">${esc(KAP[n].u)}</span></div><span class="info">${info}</span></div>`;
  return { lseite, lband };
}
// Ablauf-Tabelle: [[zeit, html, heft], …]
export const lablauf = (zeilen) => `<table class="l-ablauf"><thead><tr><th>Zeit</th><th>Was passiert</th><th>Heft</th></tr></thead><tbody>${zeilen.map(([z, t, h]) => `<tr><td class="z">${z}</td><td>${t}</td><td class="h">${h}</td></tr>`).join('')}</tbody></table>`;
export const lsag = (t) => `<span class="sag">„${t}“</span>`;
export const lbox = (titel, inhalt, kl = '') => `<div class="l-box ${kl}"><h3>${titel}</h3>${Array.isArray(inhalt) ? `<ul>${inhalt.map((x) => `<li>${x}</li>`).join('')}</ul>` : `<p>${inhalt}</p>`}</div>`;
export const mcode = (c) => `<span class="mcode">${c}</span>`;

// ---------------------------------------------------------------- Sprachen (Fassung 6, 8.12.2026)
// Übersetzt wird im Browser, nach dem Aufbau auf Deutsch. Eine „Einheit“ ist jedes Element mit eigenem Text (mit Buchstaben).
// Kinder ohne Buchstaben (Zeichen, Kästchen, Emoji, Zahlen) werden {n}, Kinder mit Text <n>…</n>. Schlüssel = deutscher Text.
// Wörterbücher: tools/kompass/i18n/<heft>.<sprache>.json  { "deutscher Schlüssel": "Übersetzung", … }
function uebersetzen({ D, sprache }) {
  const BUCHST = /\p{L}/u, SKIP = new Set(['STYLE', 'SCRIPT', 'TITLE']);
  const gesammelt = [], fehlt = [];
  const hatText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && BUCHST.test(n.textContent));
  const schluessel = (el) => {
    let k = 0; const knoten = {};
    const ser = (e) => {
      let s = '';
      for (const n of e.childNodes) {
        if (n.nodeType === 3) s += n.textContent;
        else if (n.nodeType === 1) { const id = ++k; knoten[id] = n; s += BUCHST.test(n.textContent) ? '<' + id + '>' + ser(n) + '</' + id + '>' : '{' + id + '}'; }
      }
      return s;
    };
    return { s: ser(el).replace(/\s+/g, ' ').trim(), knoten };
  };
  const bauen = (el, str, knoten) => {
    const frag = document.createDocumentFragment(), stapel = [frag], re = /<(\d+)>|<\/(\d+)>|\{(\d+)\}/g;
    let zuletzt = 0, m;
    while ((m = re.exec(str))) {
      if (m.index > zuletzt) stapel[stapel.length - 1].appendChild(document.createTextNode(str.slice(zuletzt, m.index)));
      if (m[1]) { const c = knoten[m[1]].cloneNode(false); stapel[stapel.length - 1].appendChild(c); stapel.push(c); }
      else if (m[2]) { if (stapel.length > 1) stapel.pop(); }
      else stapel[stapel.length - 1].appendChild(knoten[m[3]].cloneNode(true));
      zuletzt = re.lastIndex;
    }
    if (zuletzt < str.length) stapel[stapel.length - 1].appendChild(document.createTextNode(str.slice(zuletzt)));
    el.replaceChildren(frag);
  };
  const seiten = [...document.querySelectorAll('body > section')];
  const lauf = (el, seite) => {
    if (SKIP.has(el.tagName.toUpperCase())) return;
    if (hatText(el)) {
      const { s, knoten } = schluessel(el);
      if (!s) return;
      if (!D) { gesammelt.push([s, seite]); return; }
      const t = D[s];
      if (t == null || t === '') { fehlt.push([s, seite]); return; }
      bauen(el, t, knoten);
      return;
    }
    for (const c of [...el.children]) lauf(c, seite);
  };
  if (seiten.length) seiten.forEach((sec, i) => lauf(sec, i + 1)); else lauf(document.body, 0);
  if (sprache) document.documentElement.lang = sprache;
  return { gesammelt, fehlt };
}
// Einzelne Texte außerhalb der Seite (Fußzeile der Lehrer-PDF, Dateititel)
export const tr = (D, s) => (D && D[s]) || s;
// Wörterbücher eines Hefts laden: { fr: {…}, en: {…} } (fehlende Datei = leeres Wörterbuch)
export function woerterLaden(heft, sprachen = ['fr', 'en']) {
  const aus = {};
  for (const sp of sprachen) { try { aus[sp] = { ...JSON.parse(readFileSync(join(HIER, 'i18n', `_gemeinsam.${sp}.json`), 'utf8')), ...JSON.parse(readFileSync(join(HIER, 'i18n', `${heft}.${sp}.json`), 'utf8')) }; } catch { aus[sp] = null; } }
  // Französisch: geschütztes Leerzeichen vor ? ! : ; » und nach «, damit Satzzeichen nie allein in eine neue Zeile rutschen.
  if (aus.fr) for (const k of Object.keys(aus.fr)) aus.fr[k] = String(aus.fr[k]).replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  return aus;
}

// ---------------------------------------------------------------- Ausgabe
const doku = (titel, css, inhalt) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${esc(titel)}</title><style>${BASIS}${css}</style></head><body>${inhalt}</body></html>`;

// teile: [[dateiname, titel, css, inhalt, pdfOptionen], …]
// opt (Fassung 6): { heft: '01-ich' } → baut zusätzlich FR/EN, wenn i18n/<heft>.<sp>.json da ist (Dateiname mit -FR/-EN).
//   KOMPASS_SPRACHEN=de,fr,en wählt die Sprachen; KOMPASS_SAMMELN=<datei.json> schreibt alle deutschen Texte (Schlüssel) und baut nichts.
//   pdfOptionen darf eine Funktion (T) => {…} sein, damit z. B. die Fußzeile übersetzt wird.
export async function ausgeben(ziel, teile, opt = {}) {
  const require2 = createRequire(join(HIER, '..', '..', 'package.json'));
  const { chromium } = require2('playwright');
  mkdirSync(ziel, { recursive: true });
  const TMP = join(tmpdir(), 'kompass-' + teile[0][0]);
  mkdirSync(TMP, { recursive: true });
  const sammeln = opt.heft && process.env.KOMPASS_SAMMELN;
  const W = opt.heft ? woerterLaden(opt.heft) : {};
  const wahl = (process.env.KOMPASS_SPRACHEN || '').split(',').map((x) => x.trim()).filter(Boolean);
  const sprachen = sammeln ? ['de'] : opt.heft ? ['de', 'fr', 'en'].filter((sp) => (wahl.length ? wahl.includes(sp) : true) && (sp === 'de' || W[sp])) : ['de'];
  const browser = await chromium.launch();
  const alle = new Map();
  for (const sp of sprachen) {
    const D = sp === 'de' ? null : W[sp];
    const T = (s) => tr(D, s);
    const fehltAlle = [];
    for (const [name, t, css, inhalt, o] of teile) {
      const datei = name + (sp === 'de' ? '' : '-' + sp.toUpperCase());
      const html = join(TMP, datei + '.html');
      writeFileSync(html, doku(T(t), css, inhalt));
      const p = await browser.newPage();
      await p.goto(pathToFileURL(html).href, { waitUntil: 'load' });
      await p.evaluate(() => document.fonts.ready);
      if (sammeln) {
        const { gesammelt } = await p.evaluate(uebersetzen, { D: null, sprache: '' });
        for (const [k, seite] of gesammelt) if (!alle.has(k)) alle.set(k, name + ' S.' + seite);
        await p.close(); continue;
      }
      if (D) {
        const { fehlt } = await p.evaluate(uebersetzen, { D, sprache: sp });
        fehlt.forEach(([k, seite]) => fehltAlle.push([k, datei + ' S.' + seite]));
        await p.evaluate(() => document.fonts.ready);
      }
      // Antworten der Vorhersage bleiben zusammen: entweder alle neben der Frage oder alle in der Zeile darunter
      await p.evaluate(() => document.querySelectorAll('.vorhersage').forEach((v) => {
        const o = [...v.children].filter((c) => c.matches('span') && c.querySelector('i'));
        if (o.length < 2) return;
        const g = document.createElement('div'); g.className = 'vo';
        o[0].before(g); g.append(...o);
      }));
      // Überlauf prüfen: Inhalt, der unten aus einer festen Seite herausragt
      const ueber = await p.evaluate(() => [...document.querySelectorAll('body > section')].map((sec, i) => {
        const unten = sec.getBoundingClientRect().bottom - (sec.classList.contains('seite') ? (12 / 25.4) * 96 : sec.classList.contains('lseite') ? (9 / 25.4) * 96 : 0);
        const kinder = [...sec.querySelectorAll(':scope > *')].filter((c) => !c.classList.contains('fuss') && !c.classList.contains('l-fuss') && getComputedStyle(c).position !== 'absolute');
        const max = Math.max(0, ...kinder.map((c) => c.getBoundingClientRect().bottom));
        return max > unten + 1 ? `S.${i + 1} +${Math.round(((max - unten) * 25.4) / 96)}mm` : null;
      }).filter(Boolean));
      if (ueber.length) console.warn(`! ${datei}: zu lang: ${ueber.join(', ')}`);
      const po = typeof o === 'function' ? o(T) : o;
      await p.pdf({ path: join(ziel, datei + '.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true, ...(po || {}) });
      await p.close();
      console.log('→ ' + join(ziel, datei + '.pdf'));
    }
    if (fehltAlle.length) {
      const f = join(TMP, '..', `kompass-${opt.heft}-fehlt-${sp}.json`);
      writeFileSync(f, JSON.stringify(Object.fromEntries(fehltAlle.map(([k, w]) => [k, w])), null, 1));
      console.warn(`! ${sp.toUpperCase()}: ${new Set(fehltAlle.map((x) => x[0])).size} Texte ohne Übersetzung (bleiben deutsch) → ${f}`);
    }
  }
  await browser.close();
  if (sammeln) { writeFileSync(sammeln, JSON.stringify(Object.fromEntries(alle), null, 1)); console.log(`→ ${alle.size} Texte gesammelt: ${sammeln}`); }
  if (!process.env.KOMPASS_HTML) rmSync(TMP, { recursive: true, force: true });
}
