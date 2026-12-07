// KOMPASS #01 „Ich“ – Fassung 5.1 (7.12.2026: Übung 1.4 für stille Klassen neu, Experiment „Ruhe oder Lärm?“ statt laut gegen leise; Fassung 5: Kapitel 3 und 4 neu im Stil von Kapitel 1; Fassung 4: Kapitel 1 nach zweitem Feedback): Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde: 1 Wer bin ich? · 2 Was brauche ich? · 3 Was kann ich? · 4 Was ist mir wichtig?
//   node tools/kompass/ich.mjs [<zielordner>]        (Standard: offline/kompass)
// Stil, Bausteine und Ausgabe: basis.mjs. Figuren: peeps-ich.json (Open Peeps, CC0), erzeugt mit peeps-export.tsx.
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, I, ic, meta, zeilen, frage, wissen, ueb, teil, aktion, ideen, ankreuzen, sprecher, vorhersage, regel, tickliste, check, kasten, feld, rahmen, HEFT_CSS, KARTEN_CSS, LEHRER_CSS, videoBox, lehrerFuss, zeitplan, sag, ausgeben, boegen, leerkarte } from './basis.mjs';
import { GEFUEHLE, BEDUERFNISSE, FAMILIEN, VIDEOS, DIES_DAS, KLASSE_HILFT_GRUPPEN, ENERGIE_BILDER, ENERGIERAEUBER, TRICKS, GEF_LEISTE, BED_LEISTE, SITUATIONEN_23, VORWUERFE, TREPPE, FUENF_ECKEN, HILFEN, IDEEN_GRUPPEN, MARKER, WIND_SAETZE, BINGO, WOHLFUEHLORT,
  STAERKEN, WERTE, TALENT_IDEEN, TURM_ROLLEN, TURM_STAERKEN, STOPP_SAETZE, WEITER_SAETZE, ERFOLGSREISE, AUKTION, DILEMMAS, DILEMMAS_EXTRA, DILEMMA_WERTE, ZIEL_IDEEN, HINDERNISSE, KOMPASS_ARME } from './ich-daten.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-ich.json');
const KAP = kapitel({
  1: ['Wer bin ich?', 'Identität und Persönlichkeit'],
  2: ['Was brauche ich?', 'Bedürfnisse und Energie'],
  3: ['Was kann ich?', 'Stärken'],
  4: ['Was ist mir wichtig?', 'Werte und Ziele'],
});
const { seite, opener, deckel, fuss, zuruecksetzen } = rahmen({ nr: '01', thema: 'Ich', KAP, peep });

// Nur in diesem Heft
const ICH_CSS = `
.mol-oben { display: grid; grid-template-columns: 76mm 1fr; gap: 5mm; align-items: center; flex: none; }
.mol-bsp { background: var(--sanft); border-radius: 3.5mm; padding: 2mm 3mm; }
.mol-bsp .lab { font-size: 8.5pt; color: var(--leise); font-weight: 700; text-transform: uppercase; letter-spacing: .08em; }
/* Übung 1.4: Experiment „Ruhe oder Lärm?“ und „Was hilft mir?“ */
.schritte s { text-decoration: line-through 0.5mm var(--k); font-weight: 700; }
.zf-paar { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 5mm; flex: none; }
.zf { border: 0.6mm solid var(--zf); border-radius: 4mm; overflow: hidden; display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.8mm; background: #fff; padding-bottom: 2.5mm; }
.zf-kopf { background: var(--zf); color: #fff; padding: 1.8mm 3.5mm; display: flex; align-items: center; justify-content: space-between; }
.zf-kopf .rn { font: 700 8.5pt 'Bricolage'; text-transform: uppercase; letter-spacing: .1em; opacity: .9; }
.zf-kopf h3 { font-size: 15pt; display: flex; gap: 1.5mm; align-items: center; }
.zf-hin { font-size: 10pt; font-weight: 700; color: var(--zf); padding: 0 3.5mm; }
.zahlfeld { display: grid; grid-template-columns: repeat(8, 1fr); margin: 0 3.5mm; border: 0.4mm solid var(--zf); border-radius: 1.5mm; overflow: hidden; }
.zahlfeld span { aspect-ratio: 6 / 7; display: grid; place-items: center; font: 700 13pt 'Atkinson'; color: var(--tinte); }
.zahlfeld span.d { background: var(--zfz); }
.zf-fuss { display: grid; gap: 1.5mm; padding: 0 3.5mm; }
.zf .zahlkasten { color: var(--zf); } .zf .zahlkasten i { border-color: var(--zf); }
.zf-gs { display: flex; align-items: center; gap: 2mm; font-size: 10pt; font-weight: 700; color: var(--zf); white-space: nowrap; }
.zf-gs .e { font-family: 'Noto Color Emoji'; font-size: 14pt; letter-spacing: 2.5mm; }
.ergebnis-box { background: var(--kz); border-radius: 3.5mm; padding: 2.5mm 4mm; display: grid; gap: 1.6mm; flex: none; }
.ergebnis-box .klein { font-size: 9.5pt; }
.hilft.spalten { grid-auto-flow: column; grid-template-rows: repeat(7, auto); gap: 1.5mm 4mm; }
.hilft.spalten div { min-height: 10mm; padding: 1mm 3mm; font-size: 10pt; line-height: 1.3; }
.abmachung.flach i { height: 9mm; }
.hilft .hk { display: flex; align-items: center; gap: 2mm; font: 700 11pt 'Bricolage'; color: var(--k); padding: 0 1mm; }
.hilft .hk .e { font-size: 13pt; }
/* Kapitel 3 */
.ausweis { border: 0.7mm solid var(--k); border-radius: 5mm; display: grid; grid-template-columns: 52mm 1fr; overflow: hidden; flex: none; background: #fff; }
.aw-kopf { grid-column: 1 / -1; background: var(--k); color: #fff; display: flex; justify-content: space-between; align-items: center; padding: 2mm 4mm; font: 700 11pt 'Bricolage'; letter-spacing: .08em; text-transform: uppercase; }
.aw-kopf span:last-child { opacity: .8; font-size: 8.5pt; }
.aw-bild { margin: 3mm; border: 0.5mm dashed var(--km); border-radius: 3mm; min-height: 48mm; display: grid; place-items: center; align-content: center; gap: 2mm; text-align: center; font-size: 9pt; color: var(--leise); padding: 3mm; }
.aw-bild .ic { color: var(--k); font-size: 14pt; }
.aw-felder { display: grid; gap: 2.5mm; padding: 3mm 4mm 4mm 0; align-content: center; }
.aw-felder .satz { font-size: 10.5pt; }
.aw-felder .e { font-size: 12pt; color: var(--k); width: 5mm; }
.jong { display: grid; grid-template-columns: 1fr 33mm 1fr 33mm 1fr; gap: 2mm; align-items: stretch; flex: none; }
.jr { background: var(--k); color: #fff; border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; gap: 1.5mm; align-content: space-between; font-size: 9.5pt; }
.jr .rn { font: 700 11pt 'Bricolage'; }
.jr .zahlkasten { color: #fff; } .jr .zahlkasten i { border-color: #fff; }
.jt { background: #fdf0d8; border-radius: 3.5mm; padding: 2mm 2.4mm; font-size: 8.8pt; display: grid; gap: .8mm; align-content: start; }
.jt b { color: #a35f00; font-family: 'Bricolage'; } .jt .e { font-size: 13pt; }
.saeulen { display: grid; grid-template-columns: 8mm repeat(3, 1fr); gap: 0 4mm; min-height: 50mm; }
.saeulen .achse { display: flex; flex-direction: column-reverse; justify-content: space-between; font-size: 7.5pt; color: var(--leise); text-align: right; padding-bottom: 5mm; }
.saeulen .sl { display: flex; flex-direction: column; }
.saeulen .zellen { flex: 1; display: grid; grid-template-rows: repeat(20, 1fr); border: 0.4mm solid var(--k); border-radius: 1mm; }
.saeulen .zellen span { border-top: 0.2mm solid var(--km); } .saeulen .zellen span:first-child { border-top: 0; }
.saeulen .lab { text-align: center; font: 700 9pt 'Bricolage'; color: var(--k); height: 6mm; line-height: 6mm; }
/* Kapitel 4 */
table.auktion { width: 100%; border-collapse: collapse; flex: none; }
table.auktion th { font: 700 8pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .06em; text-align: left; padding: 0 1.5mm 1mm; }
table.auktion td { border-top: 0.3mm solid var(--linie); padding: 1mm 1.5mm; font-size: 10.5pt; font-weight: 700; vertical-align: middle; }
table.auktion td.n { width: 7mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.auktion td .e { font-size: 13pt; }
table.auktion td:nth-child(3), table.auktion td:nth-child(4) { width: 34mm; }
table.auktion td i { display: inline-block; width: 28mm; height: 7.2mm; border: 0.45mm solid var(--k); border-radius: 1.5mm; vertical-align: middle; }
.diamant { display: grid; gap: 2.5mm; justify-items: center; flex: none; position: relative; }
.diamant .dr { display: flex; gap: 3mm; }
.diamant .df { width: 46mm; height: 16mm; border: 0.5mm solid var(--k); border-radius: 3mm; position: relative; background: #fff; }
.diamant .dr:first-of-type .df { background: var(--kz); border-width: 0.8mm; }
.diamant .df b { position: absolute; top: 1mm; left: 2mm; font: 700 8pt 'Bricolage'; color: var(--k); }
.diamant .dlab { position: absolute; left: 0; font: 700 9.5pt 'Bricolage'; color: var(--k); }
.diamant .oben { top: 4mm; } .diamant .unten { bottom: 4mm; }
.dilemmas { display: grid; gap: 2.5mm; flex: none; }
.dil { border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 2.5mm 3.5mm; display: grid; gap: 1.6mm; }
.dil-t { font-weight: 700; font-size: 10.5pt; display: flex; gap: 2.5mm; align-items: flex-start; }
.dil-t .n { background: var(--k); color: #fff; width: 6mm; height: 6mm; border-radius: 50%; display: grid; place-items: center; font: 700 9pt 'Bricolage'; flex: none; }
.dil-o { display: grid; grid-template-columns: 1fr 1fr; gap: 1mm 4mm; font-size: 9.8pt; }
.dil-o span { display: flex; align-items: center; gap: 1.5mm; }
.dil-o i { width: 4.5mm; height: 4.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; flex: none; }
.dil-o b { color: var(--k); font-family: 'Bricolage'; }
.dil-w { display: flex; flex-wrap: wrap; gap: 1mm 1.5mm; align-items: center; font-size: 8.8pt; }
.dil-w > span:first-child { font-weight: 700; color: var(--k); margin-right: 1mm; }
.dil-w > span:not(:first-child) { background: var(--sanft); border-radius: 99px; padding: .3mm 2mm .3mm 1mm; display: inline-flex; gap: .8mm; align-items: center; }
.woop { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.ws { border: 0.6mm solid var(--w); border-radius: 4mm; padding: 3mm 3.5mm; display: grid; gap: 1.5mm; align-content: start; position: relative; }
.ws .wn { position: absolute; top: 2.5mm; right: 3mm; width: 7mm; height: 7mm; border-radius: 50%; background: var(--w); color: #fff; display: grid; place-items: center; font: 700 10pt 'Bricolage'; }
.ws > .e { font-size: 18pt; line-height: 1; } .ws > b { font: 700 13pt 'Bricolage'; color: var(--w); } .ws p { font-size: 10pt; }
.ws .ideen > span:not(.lab) { font-size: 8.5pt; }
.ws .tricks { font-size: 9.5pt; }
.gesichter { display: flex; gap: 4mm; font-family: 'Noto Color Emoji'; font-size: 20pt; justify-content: center; padding: 2mm 0; }
.kompass-gross { display: grid; grid-template-columns: 1fr 62mm 1fr; grid-template-rows: minmax(34mm, auto) 62mm minmax(34mm, auto); gap: 3mm; flex: 1 1 auto; }
.kg-feld { border: 0.7mm solid var(--f); border-radius: 4mm; padding: 2.5mm 3.5mm; display: grid; gap: .8mm; align-content: start; background: #fff; }
.kg-feld b { font: 700 12.5pt 'Bricolage'; color: var(--f); } .kg-feld span { font-size: 9pt; color: var(--leise); }
.kg-n { grid-column: 1 / -1; grid-row: 1; justify-self: center; width: 112mm; }
.kg-s { grid-column: 1 / -1; grid-row: 3; justify-self: center; width: 112mm; }
.kg-o { grid-column: 3; grid-row: 2; } .kg-w { grid-column: 1; grid-row: 2; }
.kg-mitte { grid-column: 2; grid-row: 2; }
`;

// ---------------------------------------------------------------- Grafiken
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

// Übung 1.4: Zahlenfeld 8 × 8 mit den Zahlen 1–64 in fester Zufallsreihenfolge (Saatwert), Schachbrett-Muster zum leichteren Suchen
function zahlfeld(saat, n = 8) {
  let a = saat >>> 0;
  const zufall = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const z = Array.from({ length: n * n }, (_, i) => i + 1);
  for (let i = z.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [z[i], z[j]] = [z[j], z[i]]; }
  return `<div class="zahlfeld">${z.map((x, i) => `<span${(Math.floor(i / n) + (i % n)) % 2 ? ' class="d"' : ''}>${x}</span>`).join('')}</div>`;
}
const zahlRunde = (nr, e, titel, hin, farbe, zart, saat) => `<div class="zf" style="--zf:${farbe};--zfz:${zart}">
  <div class="zf-kopf"><span class="rn">Runde ${nr}</span><h3><span class="e">${e}</span>${titel}</h3></div>
  <p class="zf-hin">${hin}</p>${zahlfeld(saat)}
  <div class="zf-fuss">${feld('Meine letzte Zahl:', '', 18)}<span class="zf-gs">So war es: <span class="e">😀😐🙁</span></span></div></div>`;

// Kapitel 3 und 4
const saeulen =() => `<div class="saeulen"><div class="achse">${[0, 5, 10, 15, 20].map((n) => `<span>${n}</span>`).join('')}</div>${[1, 2, 3].map((r) => `<div class="sl"><div class="zellen">${'<span></span>'.repeat(20)}</div><span class="lab">Runde ${r}</span></div>`).join('')}</div>`;

function diamant() {
  let n = 0;
  const reihe = (k) => `<div class="dr">${Array.from({ length: k }, () => `<div class="df"><b>${++n}</b></div>`).join('')}</div>`;
  return `<div class="diamant"><span class="dlab oben">⬆ am wichtigsten</span>${[1, 2, 3, 2, 1].map(reihe).join('')}<span class="dlab unten">weniger wichtig ⬇</span></div>`;
}

function zielbahnSvg() {
  let s = `<svg viewBox="0 0 184 30" width="100%" height="100%"><line x1="4" y1="24" x2="180" y2="24" stroke="#c9d0da" stroke-width="0.6"/>`;
  s += `<path d="M7 11 L21 11 L19 24 L9 24 Z" fill="#fbe3ea" stroke="#d4446c" stroke-width="0.7"/><text x="14" y="8" text-anchor="middle" font-family="Atkinson" font-size="3.4" fill="#5b6474">Korb</text>`;
  for (let m = 1; m <= 5; m++) { const x = 12 + m * 31; s += `<line x1="${x}" y1="18" x2="${x}" y2="26" stroke="#d4446c" stroke-width="0.8"/><text x="${x}" y="14" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4.6" fill="#d4446c">${m} m</text><text x="${x}" y="29.6" text-anchor="middle" font-family="Atkinson" font-size="3.1" fill="#5b6474">${m} Punkt${m > 1 ? 'e' : ''} pro Treffer</text>`; }
  s += `<path d="M110 19 Q 62 -6 16 12" fill="none" stroke="#5b6474" stroke-width="0.5" stroke-dasharray="1.2 1.2"/><circle cx="110" cy="19.5" r="2" fill="#fff" stroke="#5b6474" stroke-width="0.5"/>`;
  return s + '</svg>';
}

function kompassGross() {
  const c = 50;
  const pkt = (a, r) => [c + r * Math.sin((a * Math.PI) / 180), c - r * Math.cos((a * Math.PI) / 180)];
  let g = `<svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="48" fill="#f8f7fe" stroke="#cbc6f5" stroke-width="0.6"/>`;
  for (const a of [45, 135, 225, 315]) { const [t, l, r] = [pkt(a, 30), pkt(a - 90, 4), pkt(a + 90, 4)]; g += `<polygon points="${t} ${l} ${c},${c} ${r}" fill="#c9d0da"/>`; }
  [[0, 1], [90, 2], [180, 3], [270, 4]].forEach(([a, k]) => { const [t, l, r] = [pkt(a, 46), pkt(a - 90, 8), pkt(a + 90, 8)]; g += `<polygon points="${t} ${l} ${c},${c}" fill="${KAP[k].f}"/><polygon points="${t} ${r} ${c},${c}" fill="${KAP[k].m}"/>`; });
  g += `<circle cx="50" cy="50" r="13" fill="#fff" stroke="#1f2b4d" stroke-width="0.8"/><text x="50" y="49" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="6" fill="#1f2b4d">ICH</text><line x1="41" y1="56" x2="59" y2="56" stroke="#c9d0da" stroke-width="0.5"/></svg>`;
  const lage = ['n', 'o', 's', 'w'];
  return `<div class="kompass-gross">${KOMPASS_ARME.map(([k, t, h], i) => `<div class="kg-feld kg-${lage[i]}" style="--f:${KAP[k].f}"><b>${k} · ${t}</b><span>${h}</span></div>`).join('')}<div class="kg-mitte">${g}</div></div>`;
}

function heft() {
  zuruecksetzen();
  const s = [];
  // Umschlag
  s.push(deckel('Wer bin ich? Was brauche ich? Was kann ich? Was ist mir wichtig?', [['u-lina', 78], ['u-yusuf', 82], ['u-nele', 60], ['u-jana', 80], ['u-finn', 80], ['u-sami', 82]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Du bist mehr als dein Name, deine Noten oder das, was andere über dich denken. In diesem Kapitel findest du heraus, wie du tickst, zu welchen Gruppen du gehörst, ob du eher laut oder eher leise bist und was dir in der Klasse hilft.', [
    ['1.1', 'Dies oder das?', meta(['uhr', '12 Min'], ['allein', 'allein'], ['paar', 'zu zweit'])],
    ['1.2', 'Ich bin viele: Molekül, Wind und Bingo', meta(['uhr', '32 Min'], ['stift', 'zeichnen'], ['raum', 'Raum'])],
    ['1.3', 'Eher laut, eher leise? Mit Reise an den Wohlfühlort', meta(['uhr', '27 Min'], ['raum', 'Raum'], ['allein', 'Test'])],
    ['1.4', 'Ruhe oder Lärm? Experiment und Klassen-Abmachung', meta(['uhr', '22 Min'], ['allein', 'allein'], ['klasse', 'Klasse'])],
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

  // 1.4 neu (7.12.2026): Jeder misst still für sich. Niemand muss laut sprechen, sich zeigen oder etwas vorführen.
  s.push(seite(1, `
    ${ueb('1.4', 'Das Experiment: Ruhe oder Lärm?', meta(['uhr', '12 Min'], ['allein', 'allein']))}
    <p class="lead">Kannst du gut denken, wenn es laut ist? Das testest du jetzt. Du arbeitest allein und still. <b>Niemand muss etwas sagen oder zeigen.</b></p>
    ${vorhersage('Wann findest du mehr Zahlen?', ['in Ruhe', 'mit Lärm', 'gleich viele'])}
    <div class="zwei" style="grid-template-columns:1fr 30mm;align-items:center">
      ${aktion('stift', 'So geht es', ['Bei „Los!“ streichst du die Zahlen der Reihe nach durch: <s>1</s>, <s>2</s>, <s>3</s> …', 'Nach einer Minute kommt „Stopp!“. Trag deine letzte Zahl ein.', 'Kreis ein, wie es sich angefühlt hat.', 'In Runde 2 wird es laut. Du arbeitest einfach weiter.'])}
      ${peep('k1-leise', 38)}
    </div>
    <div class="zf-paar">
      ${zahlRunde(1, '🤫', 'In Ruhe', '1 Minute. Alles ist still.', KAP[1].f, KAP[1].z, 14)}
      ${zahlRunde(2, '🔊', 'Mit Lärm', '1 Minute. Fang wieder bei 1 an.', '#d4446c', '#fbe3ea', 27)}
    </div>
    ${ankreuzen('War deine Vorhersage richtig?', ['ja', 'nein'])}
    ${wissen('Lärm kostet Konzentration, oft ohne dass man es merkt. Am meisten stören Stimmen, die man versteht. Manche Menschen stört Lärm stark, andere kaum. Darum braucht nicht jeder dasselbe, um gut zu lernen.')}
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Was hilft mir in der Klasse?', meta(['uhr', '10 Min'], ['allein', 'allein'], ['klasse', 'Klasse']))}
    ${teil(1, 'Schau auf dein Ergebnis von Seite 9. Kreuz an.')}
    <div class="ergebnis-box">
      ${ankreuzen('Bei mir war es:', ['in Ruhe mehr', 'mit Lärm mehr', 'fast gleich'])}
      ${ankreuzen('Der Lärm hat mich gestört:', ['sehr', 'ein bisschen', 'gar nicht'])}
      <p class="klein">Fast gleich heißt: höchstens 2 Zahlen Unterschied.</p>
    </div>
    ${teil(2, 'Kreuz drei Sätze an, die dir am meisten helfen.')}
    <div class="hilft spalten">${KLASSE_HILFT_GRUPPEN.map(([e, t, l], g) => `<span class="hk"><span class="e">${e}</span>${esc(t)}</span>` + l.map(([e2, t2], i) => `<div><span class="n">${g * l.length + i + 1}</span><i></i><span class="e">${e2}</span><span>${esc(t2)}</span></div>`).join('')).join('')}</div>
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('klasse')} <b>3</b> Punkte kleben</p><p>Auf dem Klassenplakat stehen dieselben zwölf Sätze. Kleb drei Punkte zu deinen Kreuzen. Du musst niemandem sagen, was du wählst. Du willst nicht zum Plakat? Schreib deine Nummern auf einen Zettel. Deine Lehrerin oder dein Lehrer klebt für dich. Die drei Sätze mit den meisten Punkten werden eure <b>Klassen-Abmachung</b>.</p></div>
    <div class="abmachung flach"><b>Unsere Klassen-Abmachung: Nummer</b><i></i><i></i><i></i></div>
    <div style="flex:1"></div>
    ${check(['Ich habe heute etwas Neues über mich erfahren.', 'Ich weiß, ob ich eher laut oder eher leise bin.', 'Ich weiß, was mir beim Lernen in der Klasse hilft.'])}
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

  // ---------------- Kapitel 3
  s.push(opener(3, 'Jeder Mensch kann etwas, oft mehr, als er denkt. Manches hast du gelernt, zum Beispiel ein Instrument oder einen Trick mit dem Ball. Anderes steckt in dir, zum Beispiel Humor, Mut oder Geduld. In diesem Kapitel findest du deine Stärken, zeigst sie im Team und merkst, wie Können wächst.', [
    ['3.1', 'Mein Geheimtalent', meta(['uhr', '12 Min'], ['allein', 'allein'], ['klasse', 'Klasse'])],
    ['3.2', 'Stärken-Markt und Stärken-Geschenke', meta(['uhr', '37 Min'], ['gruppe', 'Gruppe'], ['stift', 'zeichnen'])],
    ['3.3', 'Die Turm-Challenge', meta(['uhr', '23 Min'], ['gruppe', 'Team'])],
    ['3.4', 'Noch nicht! Das Jonglier-Experiment', meta(['uhr', '20 Min'], ['raum', 'Raum'], ['allein', 'allein'])],
  ], 'Was steckt in mir?', 'k3-kopf'));

  s.push(seite(3, `
    ${ueb('3.1', 'Mein Geheimtalent', meta(['uhr', '12 Min'], ['allein', 'allein'], ['klasse', 'Klasse']))}
    <p class="lead">Jeder kann etwas, das die anderen nicht von ihm wissen. Wer kann was? Die Klasse rät.</p>
    <div class="zwei" style="grid-template-columns:1fr 56mm;align-items:center">
      ${aktion('karten', 'So geht das Spiel', ['Schreib auf einen Zettel ein Talent, das kaum jemand in der Klasse von dir kennt. Kein Name auf den Zettel!', 'Falte den Zettel. Deine Lehrerin oder dein Lehrer sammelt alle ein.', 'Ein Zettel wird vorgelesen. Alle tippen: Wer ist das? Zeig auf eine Person.', 'Die Person mit dem Talent steht auf. Wenn sie will, zeigt sie es kurz.'])}
      ${peep('k3-talent', 58)}
    </div>
    ${ideen('Ideen:', TALENT_IDEEN)}
    <div class="satz"><b style="color:var(--k)">Mein Geheimtalent:</b><span class="l"></span></div>
    <div class="zaehlen">${ic('auge')} <span>So oft habe ich richtig getippt:</span><i></i><span>Zähl mit Strichen am Rand mit.</span></div>
    ${ankreuzen('Hat jemand dein Talent erraten?', ['ja', 'nein', 'fast'])}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('k3-raten', 44), 'Das warst du? Echt jetzt?', 22)}
      ${sprecher(peep('k1-mitte', 46), 'Ja! Ich kann sogar mit beiden Händen gleichzeitig zeichnen.', 22)}
    </div>
    ${wissen('Manches Können hast du <b>gelernt</b>: ein Instrument, einen Trick, eine Sprache. Daneben gibt es <b>Stärken</b>, die in dir stecken: wie du bist, zum Beispiel mutig, geduldig oder lustig. Beides schaust du dir in diesem Kapitel an.')}
  `));

  s.push(seite(3, `
    ${ueb('3.2', 'Der Stärken-Markt', meta(['uhr', '15 Min'], ['allein', 'allein'], ['gruppe', 'Gruppe']))}
    ${teil(1, 'Lies alle 24 Stärken. Mach ein Kreuz ✗ bei den drei, die am besten zu dir passen.')}
    <div class="kraster">${STAERKEN.map((x) => `<div><span class="e">${x.e}</span><span>${esc(x.w)}<small>${esc(x.s)}</small></span><i></i></div>`).join('')}</div>
    ${teil(2, 'Stärken-Geschenke')}
    <div class="zwei" style="grid-template-columns:1fr 44mm;align-items:center">
      ${aktion('gruppe', 'Zu viert mit den Stärkenkarten', ['Legt alle Stärkenkarten offen auf den Tisch.', 'Such für jede Person in deiner Gruppe eine Karte aus. Welche Stärke hast du bei ihr schon gesehen?', 'Gib ihr die Karte und sag einen Satz dazu: <b>„Ich habe gesehen, wie du …“</b>', 'Mal bei jeder Karte, die du bekommst, einen Stern ★ in das Kästchen oben.'])}
      ${peep('k3-team', 54)}
    </div>
    ${wissen('Forscher haben 24 Stärken gefunden, die es in allen Ländern und Kulturen gibt. Jeder Mensch hat alle 24 in sich, aber nicht alle gleich stark. Deine stärksten drei bis fünf nennt man <b>Top-Stärken</b>.')}
  `));

  s.push(seite(3, `
    ${teil(3, 'Mein Stärken-Ausweis: Schau auf deine Kreuze und Sterne.')}
    <div class="ausweis">
      <div class="aw-kopf"><span>Stärken-Ausweis</span><span>Kompass #01</span></div>
      <div class="aw-bild">${ic('stift')}<span>Zeichne dich oder ein Zeichen für dich.</span></div>
      <div class="aw-felder">
        <div class="satz"><span>Name</span><span class="l"></span></div>
        <div class="satz"><span class="e">✗</span><span>Diese Stärke sehe ich bei mir:</span><span class="l"></span></div>
        <div class="satz"><span class="e">★</span><span>Diese Stärke hat mir jemand geschenkt:</span><span class="l"></span></div>
        <div class="satz"><span class="e">💪</span><span>Diese Stärke will ich noch stärker machen:</span><span class="l"></span></div>
      </div>
    </div>
    ${teil(4, 'Reise zu einem Moment, in dem du etwas geschafft hast')}
    <div class="reise">${ic('herz')} <span>Deine Lehrerin oder dein Lehrer liest eine kurze Reise vor. Du schließt die Augen oder schaust auf einen Punkt am Boden und erinnerst dich an einen Moment, in dem du etwas geschafft hast. Danach zeichnest du ihn als <b>Comic in drei Bildern</b>.</span></div>
    <div class="comic">${['Vorher: Das war schwer.', 'Das habe ich gemacht.', 'Geschafft! So hat es sich angefühlt.'].map((t, i) => `<div><span class="cn">${i + 1}</span><span class="ct">${t}</span></div>`).join('')}</div>
    <div class="satz"><b style="color:var(--k)">Diese Stärke hat mir dabei geholfen:</b><span class="l"></span></div>
  `));

  s.push(seite(3, `
    ${ueb('3.3', 'Die Turm-Challenge', meta(['uhr', '23 Min'], ['gruppe', 'Team']))}
    <p class="lead">Baut im Team den <b>höchsten Turm der Klasse</b>. Er muss allein stehen, mindestens zehn Sekunden lang.</p>
    <div class="zwei" style="grid-template-columns:1fr 1fr 40mm;align-items:center">
      <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('karten')} Material pro Team</p><ul class="mat"><li>20 Blatt Papier</li><li>1 Meter Klebeband</li><li>1 Schere</li></ul></div>
      <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('uhr')} Zeit</p><ul class="mat"><li>2 Minuten planen</li><li>10 Minuten bauen</li><li>dann: Hände weg!</li></ul></div>
      ${peep('k3-turm', 46)}
    </div>
    ${teil(1, 'Wer macht was? Jeder wählt eine Rolle und kreuzt sie an.')}
    <div class="rollen">${TURM_ROLLEN.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span><i></i></div>`).join('')}</div>
    ${aktion('uhr', 'So läuft die Challenge', ['2 Minuten planen: nur reden und zeichnen, noch nicht bauen.', '10 Minuten bauen. Der Zeitwächter sagt laut: „Noch 5 Minuten!“, „Noch 1 Minute!“', 'Stopp! Hände weg. Die Lehrerin oder der Lehrer misst jeden Turm.', 'Applaus für alle Türme, auch für die, die umgefallen sind.'], 2)}
    <div class="ankreuzen"><b>Unser Turm:</b>${feld('Höhe', 'cm', 18)}${feld('Platz', '', 12)}</div>
    ${teil(3, 'Welche Stärken hat euer Team gezeigt? Kreis ein.')}
    <div class="kreis-chips">${TURM_STAERKEN.map((t) => `<span>${t}</span>`).join('')}</div>
    <div class="satz"><b style="color:var(--k)">Meine Stärke beim Bauen:</b><span class="l"></span></div>
    ${wissen('Ein Team braucht verschiedene Stärken. Einer plant, eine baut, einer macht Mut. Erst zusammen wird der Turm hoch.')}
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Noch nicht! Das Jonglier-Experiment', meta(['uhr', '13 Min'], ['raum', 'Raum'], ['allein', 'allein']))}
    <p class="lead">Kann man in zehn Minuten besser werden? Testet es selbst. Jeder knüllt <b>zwei Blätter Altpapier</b> zu Bällen.</p>
    ${vorhersage('In Runde 3 schaffe ich …', ['weniger', 'gleich viele', 'mehr Fänge'])}
    <div class="jong">
      <div class="jr"><span class="rn">Runde 1</span><p>Wirf die zwei Bälle abwechselnd von einer Hand in die andere. Zähl 30 Sekunden lang jeden Fang.</p>${kasten('Fänge', 14)}</div>
      <div class="jt"><span class="e">💡</span><b>Tipp 1</b><p>Wirf im Bogen bis auf Augenhöhe. Schau auf den höchsten Punkt, nicht auf die Hände.</p></div>
      <div class="jr"><span class="rn">Runde 2</span><p>Noch einmal 30 Sekunden. Probier den Tipp aus.</p>${kasten('Fänge', 14)}</div>
      <div class="jt"><span class="e">💡</span><b>Tipp 2</b><p>Wirf den zweiten Ball erst, wenn der erste ganz oben ist.</p></div>
      <div class="jr"><span class="rn">Runde 3</span><p>Letzte Runde: 30 Sekunden. Wie viele schaffst du jetzt?</p>${kasten('Fänge', 14)}</div>
    </div>
    <div class="zwei" style="grid-template-columns:1fr 64mm;align-items:end;flex:1;min-height:0">
      <div style="display:grid;gap:1.5mm;height:100%;grid-template-rows:auto 1fr">${teil('!', 'Mal deine Fänge als Säulen aus.')}${saeulen()}</div>
      <div style="display:grid;gap:3mm;justify-items:center">${peep('k3-jonglieren', 62)}${ankreuzen('Vorhersage richtig?', ['ja', 'nein'])}</div>
    </div>
    ${wissen('Beim Üben bauen sich im Gehirn neue Verbindungen. Je öfter du übst, desto stärker werden sie. Darum heißt es nicht „Ich kann das nicht“, sondern: „Ich kann das <b>noch</b> nicht.“')}
  `));

  s.push(seite(3, `
    ${teil(1, 'Stopp-Satz oder Weiter-Satz? Verbinde jeden Stopp-Satz mit einem Weiter-Satz, der helfen würde.')}
    <div class="sprecher-paar">
      ${sprecher(peep('k3-nochnicht', 42), 'Ich kann das nicht.', 20)}
      ${sprecher(peep('k3-geschafft', 42), 'Ich kann das <b>noch</b> nicht!', 20)}
    </div>
    <div class="verbinden">
      <div class="vb-spalte stopp"><span class="vb-kopf">🛑 Stopp-Sätze</span>${STOPP_SAETZE.map((t) => `<span class="vb">${esc(t)}<i></i></span>`).join('')}</div>
      <div></div>
      <div class="vb-spalte weiter"><span class="vb-kopf">✅ Weiter-Sätze</span>${WEITER_SAETZE.map((t) => `<span class="vb"><i></i>${esc(t)}</span>`).join('')}</div>
    </div>
    ${teil(2, 'Mal den Weiter-Satz, der dir am besten gefällt, farbig an. Er ist dein Satz für schwere Momente.')}
    ${aktion('klasse', 'Unsere Noch-nicht-Wand', 'Schreib auf eine Haftnotiz etwas, das du <b>noch nicht</b> kannst, aber lernen willst. Klebt alle Notizen an die Wand. In ein paar Wochen schaut ihr nach: Was davon könnt ihr jetzt?', 3)}
    <div style="flex:1"></div>
    ${check(['Ich kenne drei meiner Stärken.', 'Ich habe im Team eine Stärke gezeigt.', 'Ich weiß, dass Können mit Üben wächst.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Was ist dir im Leben wirklich wichtig? Freunde, Familie, Geld, Freiheit? Das sind deine Werte. Sie helfen dir, Entscheidungen zu treffen, auch schwere. In diesem Kapitel ersteigerst du deine Werte, triffst knifflige Entscheidungen, setzt dir ein kleines Ziel und baust zum Schluss deinen eigenen Kompass.', [
    ['4.1', 'Die Werte-Auktion', meta(['uhr', '25 Min'], ['klasse', 'Klasse'])],
    ['4.2', 'Werte-Diamant und Dilemma-Ecken', meta(['uhr', '32 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
    ['4.3', 'Zielwurf und mein kleines Ziel', meta(['uhr', '25 Min'], ['raum', 'Raum'], ['allein', 'allein'])],
    ['4.4', 'Mein Kompass', meta(['uhr', '15 Min'], ['stift', 'zeichnen'])],
  ], 'Wohin will ich?', 'k4-kopf'));

  s.push(seite(4, `
    ${ueb('4.1', 'Die Werte-Auktion', meta(['uhr', '25 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Du hast <b>1000 Taler</b>. Damit ersteigerst du Dinge für dein Leben. Aber Achtung: Das Geld reicht nicht für alles.</p>
    <div class="zwei" style="grid-template-columns:1fr 78mm;align-items:center">
      ${aktion('karten', 'So läuft die Auktion', ['Vorher planst du in der Spalte „Mein Plan“: Wie viel willst du für jedes Paket höchstens zahlen? Zusammen höchstens 1000.', 'Deine Lehrerin oder dein Lehrer versteigert ein Paket nach dem anderen. Geboten wird in 50er-Schritten.', 'Wer am meisten bietet, bekommt das Paket. Trag ein, wie viel du bezahlt hast.', 'Weg ist weg: Jedes Paket gibt es nur einmal.'])}
      ${sprecher(peep('k4-auktion', 44), '300 Taler für gute Freunde!', 24)}
    </div>
    <table class="auktion"><thead><tr><th></th><th>Paket</th><th>Mein Plan</th><th>Gekauft für</th></tr></thead><tbody>
      ${AUKTION.map(([e, t], i) => `<tr><td class="n">${i + 1}</td><td><span class="e">${e}</span> ${esc(t)}</td><td><i></i></td><td><i></i></td></tr>`).join('')}
    </tbody></table>
    <div class="ankreuzen">${feld('Mein Rest:', 'Taler', 20)}<span style="margin-left:auto"></span>${feld('Ich habe', 'Pakete ersteigert.', 12)}</div>
    ${wissen('Was du unbedingt haben wolltest, zeigt deine <b>Werte</b>: Dinge, die dir im Leben wichtig sind. Niemand hat genau dieselben Werte wie du. Und es gibt keine falschen.')}
  `));

  s.push(seite(4, `
    ${ueb('4.2', 'Mein Werte-Diamant', meta(['uhr', '15 Min'], ['paar', 'zu zweit']))}
    ${aktion('karten', 'Zu zweit mit den Wertekarten', ['Legt die 24 Wertekarten offen hin. Jeder sucht sich die neun aus, die ihm am wichtigsten sind.', 'Leg deine neun Karten als Diamant: oben der wichtigste Wert, unten der, der von den neun am wenigsten wichtig ist.', 'Dein Partner fragt: <b>„Warum liegt dieser Wert ganz oben?“</b> Dann tauscht ihr.', 'Schreib deine Werte in den Diamanten.'])}
    ${diamant()}
    ${ideen('Werte:', WERTE.map((x) => [x.e, x.w]))}
    ${ankreuzen('Habt ihr denselben Wert ganz oben?', ['ja', 'nein'])}
    ${wissen('Werte sind wie ein innerer Kompass. Sie zeigen dir die Richtung, gerade dann, wenn eine Entscheidung schwer ist. Werte können sich im Leben auch ändern.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('k1-gruppe-b', 32), 'Bei mir liegt Familie ganz oben.', 14)}
      ${sprecher(peep('k2-wach', 32), 'Bei mir Freundschaft. Und Spaß gleich danach!', 14)}
    </div>
  `));

  s.push(seite(4, `
    ${ueb('4.2', 'Dilemma-Ecken: Was würdest du tun?', meta(['uhr', '17 Min'], ['raum', 'Raum'], ['klasse', 'Klasse']))}
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('raum', 'So geht es', ['Eure Lehrerin oder euer Lehrer liest eine Situation vor. In jeder Ecke hängt eine Antwort: A, B, C oder D.', 'Geh in die Ecke, die für dich passt. D heißt: Ich habe eine andere Idee.', 'Redet in eurer Ecke eine Minute: Was ist euch dabei wichtig?', 'Kreuz im Heft deine Ecke an und kreis den Wert ein.'])}
      ${peep('k4-dilemma', 54)}
    </div>
    ${regel('Es gibt keine richtige Antwort. Jeder wählt seine eigene Ecke. Niemand wird ausgelacht.')}
    <div class="dilemmas">${DILEMMAS.map((d, i) => `<div class="dil"><div class="dil-t"><span class="n">${i + 1}</span>${esc(d.t)}</div>
      <div class="dil-o">${d.o.map((o, j) => `<span><i></i><b>${'ABCD'[j]}</b> ${esc(o)}</span>`).join('')}</div>
      <div class="dil-w"><span>Das war mir wichtig:</span>${DILEMMA_WERTE.map(([e, t]) => `<span><span class="e">${e}</span>${t}</span>`).join('')}</div></div>`).join('')}</div>
  `));

  s.push(seite(4, `
    ${ueb('4.3', 'Das Zielwurf-Experiment', meta(['uhr', '13 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe']))}
    <p class="lead">Wie schwer soll ein Ziel sein? Testet es mit einem Papierkorb und drei Papierbällen.</p>
    ${vorhersage('Welche Entfernung bringt die meisten Punkte?', ['nah', 'mittel', 'weit'])}
    <div style="height:30mm;flex:none">${zielbahnSvg()}</div>
    ${aktion('gruppe', 'So geht das Spiel', ['Ihr spielt zu viert. Jede Gruppe hat einen Papierkorb und Markierungen von 1 bis 5 Meter.', 'Vor jeder Runde wählst du deine Entfernung. Je weiter weg, desto mehr Punkte pro Treffer.', 'Du hast drei Würfe pro Runde. Punkte = Meter mal Treffer.', 'Drei Runden. Wer hat am Ende die meisten Punkte?'])}
    <table class="ergebnis"><thead><tr><th></th><th>Meter</th><th>Treffer (von 3)</th><th>Punkte</th></tr></thead>
      <tbody>${['Runde 1', 'Runde 2', 'Runde 3'].map((r) => `<tr><td class="r">${r}</td><td><i></i></td><td><i></i></td><td><i></i></td></tr>`).join('')}<tr><td class="r">Summe</td><td></td><td></td><td><i style="border-width:0.7mm"></i></td></tr></tbody></table>
    <div class="ankreuzen umbruch"><b>Meistens habe ich gewählt:</b><span><i></i> nah (sicher, wenig Punkte)</span><span><i></i> mittel</span><span><i></i> weit (viele Punkte, selten ein Treffer)</span></div>
    ${wissen('Viele holen die meisten Punkte mit einer <b>mittleren</b> Entfernung. Bei Zielen ist es genauso: Ein Ziel, das zu leicht ist, macht keinen Spaß. Eines, das viel zu schwer ist, gibt man schnell auf. Ein mittelschweres Ziel spornt am meisten an.')}
    ${ankreuzen('War deine Vorhersage richtig?', ['ja', 'nein'])}
  `));

  s.push(seite(4, `
    ${ueb('4.3', 'Mein kleines Ziel', meta(['uhr', '12 Min'], ['allein', 'allein'], ['paar', 'zu zweit']))}
    <p class="lead">Such dir ein kleines Ziel für die nächsten zwei Wochen. Mittelschwer, so wie beim Zielwurf. Geh die vier Schritte durch.</p>
    <div class="woop">
      <div class="ws" style="--w:#5a4fcf"><span class="wn">1</span><span class="e">🌟</span><b>Mein Wunsch</b><p>Was will ich in zwei Wochen geschafft haben?</p>${ideen('Ideen:', ZIEL_IDEEN)}<div class="satz"><span class="l"></span></div></div>
      <div class="ws" style="--w:#0e8a73"><span class="wn">2</span><span class="e">🏁</span><b>Das Beste daran</b><p>Schließ kurz die Augen und stell dir vor, du hast es geschafft. Wie fühlt sich das an? Kreis ein.</p><div class="gesichter"><span>😄</span><span>😌</span><span>💪</span><span>🥳</span><span>😎</span></div></div>
      <div class="ws" style="--w:#e08a0b"><span class="wn">3</span><span class="e">🧱</span><b>Mein Hindernis</b><p>Was könnte mich stoppen? Kreuz an.</p>${tickliste(HINDERNISSE, 2)}</div>
      <div class="ws" style="--w:#d4446c"><span class="wn">4</span><span class="e">🔁</span><b>Mein Plan</b><p>Was mache ich, wenn das Hindernis kommt?</p><div class="satz"><b>Wenn</b><span class="l"></span></div><div class="satz"><b>dann</b><span class="l"></span></div></div>
    </div>
    ${aktion('paar', 'Zeig deinen Plan einem Partner', 'Lies ihm deinen Wenn-dann-Satz vor. Er sagt dir, ob er klar ist. In zwei Wochen fragt ihr euch gegenseitig: Hat es geklappt?')}
    ${ankreuzen('In zwei Wochen:', ['geschafft', 'zum Teil', 'noch nicht, neuer Plan'])}
    ${wissen('Wer vorher an sein Hindernis denkt und einen Wenn-dann-Plan macht, schafft sein Ziel viel öfter. Das haben Forscher in vielen Versuchen gezeigt.')}
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Mein Kompass', meta(['uhr', '12 Min'], ['stift', 'zeichnen'], ['allein', 'allein']))}
    <p class="lead">Zum Schluss baust du deinen eigenen Kompass. Jede Spitze zeigt auf ein Kapitel dieses Hefts. Schreib in jedes Feld ein Wort und mal ein kleines Bild dazu.</p>
    ${kompassGross()}
    ${check(['Ich weiß, welche Werte mir wichtig sind.', 'Ich habe ein kleines Ziel mit einem Plan.', 'Ich habe meinen eigenen Kompass gebaut.'])}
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


function karten() {
  const b = [];
  const raster = (titel, rechts, k) => `<section class="bogen"><div class="bogen-kopf"><b>${titel}</b><span>${rechts}</span></div><div class="raster">${k.join('')}</div></section>`;
  const karte = (set, farbe, zart, rechts, x, kl = '') => `<div class="karte ${kl}"><div class="band" style="background:${zart};color:${farbe}"><span>${set}</span><span>${rechts}</span></div>${x.e ? `<div class="e">${x.e}</div>` : ''}<div class="w">${esc(x.w)}</div>${x.s ? `<div class="s">${esc(x.s)}</div>` : ''}</div>`;
  const leer = (set, farbe, zart) => `<div class="karte leer"><div class="band" style="background:${zart};color:${farbe}"><span>${set}</span><span>eigene Karte</span></div><div class="w">Schreib dein eigenes Wort</div></div>`;
  // Kapitel 1
  b.push(`<section class="pm"><h1 style="color:#5a4fcf">Was hilft uns in der Klasse?</h1><p class="hinweis">Klassenplakat für Übung 1.4 · auf A3 vergrößern · hinten im Raum aufhängen · jeder klebt drei Punkte</p>
    ${KLASSE_HILFT_GRUPPEN.map(([e, t, l], g) => `<div style="flex:none;display:flex;align-items:center;gap:2.5mm;margin-top:2mm;font:700 14pt 'Bricolage';color:#5a4fcf"><span style="font-family:'Noto Color Emoji';font-size:16pt">${e}</span>${esc(t)}</div>`
      + l.map(([e2, t2], i) => `<div class="plakat-zeile"><span class="n">${g * l.length + i + 1}</span><span class="e">${e2}</span><span>${esc(t2)}</span><span></span></div>`).join('')).join('')}</section>`);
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
  // Kapitel 3
  const or = ['#a35f00', '#fdf0d8'];
  b.push(...boegen('Stärkenkarten', 'Übung 3.2 · 1 Satz pro Vierergruppe', STAERKEN.map((x) => karte('Stärke', or[0], or[1], 'Übung 3.2', x))));
  const rolle = ([e, w, s]) => karte('Rolle', or[0], or[1], 'Turm-Challenge', { e, w, s });
  b.push(raster('Rollenkarten Turm-Challenge', 'Übung 3.3 · ein Bogen reicht für zwei Teams', [...TURM_ROLLEN.map(rolle), leerkarte('Rolle', or[0], or[1], 'eigene Rolle'), ...TURM_ROLLEN.map(rolle), leerkarte('Rolle', or[0], or[1], 'eigene Rolle')]));
  b.push(`<section class="ecke" style="background:#fdf0d8"><span class="e">🌱</span><h1 style="color:#a35f00">Unsere Noch-nicht-Wand</h1><p>Das können wir <b>noch</b> nicht. Aber wir üben!</p><p style="font-size:9pt;color:#5b6474">Plakat für Übung 3.4 · auf A3 vergrößern · Haftnotizen darunter kleben</p></section>`);
  // Kapitel 4
  const pk = ['#b23157', '#fbe3ea'];
  b.push(raster('Auktions-Pakete', 'Übung 4.1 · an die Tafel hängen, eins nach dem anderen versteigern', AUKTION.map(([e, w]) => karte('Paket', pk[0], pk[1], 'Werte-Auktion', { e, w }, 'text'))));
  b.push(...boegen('Wertekarten', 'Übung 4.2 · 1 Satz pro Paar', WERTE.map((x) => karte('Wert', pk[0], pk[1], 'Übung 4.2', x))));
  ['A', 'B', 'C', 'D'].forEach((x) => b.push(`<section class="ecke" style="background:#fbe3ea"><h1 style="color:#b23157;font-size:200pt;line-height:1">${x}</h1><p>${x === 'D' ? 'Ich habe eine andere Idee.' : 'Ecke ' + x}</p><p style="font-size:9pt;color:#5b6474">Dilemma-Ecken · Übung 4.2</p></section>`));
  b.push(`<section class="bogen" style="padding:8mm 12mm"><div class="bogen-kopf"><b>Markierungen Zielwurf</b><span>Übung 4.3 · ein Bogen pro Vierergruppe · ausschneiden und auf den Boden legen</span></div>${[1, 2, 3, 4, 5].map((m) => `<div class="streifen"><b>${m} m</b><span>${m} Punkt${m > 1 ? 'e' : ''} pro Treffer</span></div>`).join('')}</section>`);
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const video = (k) => videoBox(VIDEOS[k]);

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #01 · für Lehrpersonen · Fassung 5.1</div><h1>Ich · vier Doppelstunden</h1>
    <p>Vier Kapitel, je eine Doppelstunde. Jede Übung ist eine Aktivität mit klaren Schritten: aufstellen, Karten legen, raten, bauen, versteigern, eine Treppe gehen. Im Heft wird fast nur angekreuzt, eingekreist, ausgemalt oder gezeichnet. Geredet wird zu zweit oder in kleinen Gruppen, nie in offenen Runden ohne Struktur.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Wer bin ich?</b><br>Dies oder das? mit Partner-Raten · Identitätsmolekül mit Zeichen · Der große Wind weht · Menschen-Bingo · Eher laut, eher leise? (Aufstellung, Selbsttest, Ergebnis) · Reise an den Wohlfühlort und Zeichnung · Experiment Ruhe oder Lärm (still, jeder misst für sich) · Was hilft mir? und anonyme Klassen-Abmachung per Punkten</div>
    <div ${kap(2)}><b>2 · Was brauche ich?</b><br>Placemat und fünf Familien · Energiekurve, Energie-Bilder ausmalen, Energie-Barometer im Raum · Energieräuber sortieren: ändern oder aushalten? · Gefühle-Pantomime, Situationen mit Zahl und Buchstabe · Ich-Satz-Treppe auf dem Boden · Fünf Ecken und Bedürfnis-Kompass</div>
    <div ${kap(3)}><b>3 · Was kann ich?</b><br>Geheimtalent raten · Stärken-Markt und Stärken-Geschenke · Stärken-Ausweis · Reise zu einem Erfolgs-Moment und Comic · Turm-Challenge mit Rollen · Jonglier-Experiment „noch nicht“ · Stopp- und Weiter-Sätze · Noch-nicht-Wand</div>
    <div ${kap(4)}><b>4 · Was ist mir wichtig?</b><br>Werte-Auktion · Werte-Diamant zu zweit · Dilemma-Ecken · Zielwurf-Experiment · Mein kleines Ziel mit Wenn-dann-Plan · Mein Kompass als Abschluss des Hefts</div>
  </div>
  <div class="box warn"><b>Damit sich alle trauen:</b> Alles ist freiwillig, „Möchte ich nicht sagen“ ist immer eine gute Antwort. Die Hefte werden nicht eingesammelt und nicht bewertet; der Bedürfnis-Kompass ist nur für den Schüler. Erzählt jemand etwas Belastendes: ruhig zuhören, nichts versprechen, was Sie nicht halten können, nach der Stunde allein ansprechen und den SePAS einbeziehen.</div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Wer bin ich? <span>Doppelstunde · Heft S. 2–10</span></h2>
  <p><b>Ziel:</b> Die Schüler entdecken, wie sie ticken und zu welchen Gruppen sie gehören, finden heraus, ob sie eher laut oder eher leise sind, und testen in einem stillen Experiment, ob Lärm sie beim Lernen stört. Daraus wählen sie, was ihnen in der Klasse hilft. Viele kurze Phasen mit Bewegung halten die Aufmerksamkeit.</p>
  <h3>Material</h3><ul><li>Heft S. 2–10, Buntstifte</li><li>Stuhlkreis mit einem Stuhl weniger als Spieler, Kreppband für eine Linie auf dem Boden (ca. 5 m)</li><li>Für das Experiment: eine Uhr oder ein Timer mit Sekunden; ein Lautsprecher mit einer Aufnahme von Stimmengewirr (z. B. Kantine oder Pausenhof) oder Musik mit Gesang. Ohne Lautsprecher lesen Sie in Runde 2 einen beliebigen Text laut vor.</li><li>Klassenplakat „Was hilft uns in der Klasse?“ (Kopiervorlage S. 1, auf A3), hinten im Raum aufgehängt; Klebepunkte, 3 pro Schüler; kleine Zettel für alle, die nicht selbst kleben wollen</li><li>Ihr eigenes Identitätsmolekül auf einem Blatt (als Beispiel)</li></ul>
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
    <tr><td class="zeit">74–86</td><td><b>1.4 Das Experiment: Ruhe oder Lärm?</b> Alle kreuzen still ihre Vorhersage an. Sie zeigen an der Tafel, wie es geht: 1 suchen und durchstreichen, dann 2, dann 3. <b>Runde 1 in Ruhe:</b> „Los!“, nach 1 Minute „Stopp!“. Alle tragen ihre letzte Zahl ein und kreisen ein Gesicht ein. <b>Runde 2 mit Lärm:</b> Sie starten die Aufnahme oder lesen laut vor, so laut wie in einer normalen Pause. Wieder ab 1, wieder 1 Minute. Danach Vorhersage prüfen. Zum Schluss: Alle schließen die Augen, wer in Ruhe mehr hatte, hebt kurz die Hand. Sie sagen nur „die Hälfte“ oder „die meisten“, keine Namen.
      <span class="sag">„Jeder misst nur für sich. Es gibt kein falsches Ergebnis.“</span><span class="sag">„In Runde 2 hattet ihr schon Übung. Wer trotzdem in Ruhe mehr hatte, den stört Lärm wirklich.“</span></td><td class="mat">Timer, Lautsprecher oder Text zum Vorlesen, Heft S. 9</td></tr>
    <tr><td class="zeit">86–96</td><td><b>Was hilft mir in der Klasse?</b> 1 Minute: Ergebnis ankreuzen (S. 10). 3 Minuten: drei Hilfen ankreuzen. Wen der Lärm gestört hat, schaut zuerst links. 4 Minuten Punkte kleben: Immer nur drei, vier Schüler gehen gleichzeitig zum Plakat. Die anderen zeichnen am Wohlfühlort weiter. Wer nicht hingehen will, gibt Ihnen seine drei Nummern auf einem Zettel; Sie kleben für ihn. 2 Minuten: Sie lesen die drei Sätze mit den meisten Punkten vor. Das ist die Klassen-Abmachung. Das Plakat bleibt hängen.
      <span class="sag">„Auf dem Plakat sieht niemand, wer was gewählt hat. Die Punkte zeigen, was der ganzen Klasse hilft.“</span></td><td class="mat">Klassenplakat A3, Klebepunkte, kleine Zettel, Heft S. 10</td></tr>
    <tr><td class="zeit">96–100</td><td><b>Kapitel-Check.</b> Gesichter einkreisen, dann eine Daumen-Runde. Niemand muss etwas sagen.</td><td class="mat">Heft S. 10</td></tr>
  </tbody></table>
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> Menschen-Bingo oder der große Wind, nicht beides; das andere als Einstieg in Kapitel 2. Den Wohlfühlort zu Hause fertig zeichnen. Beim Experiment reichen auch 45 Sekunden pro Runde. Das Punkte-Kleben geht auch am Anfang der nächsten Stunde. Die Klassen-Abmachung tragen die Schüler dann nach. <b>Wenn die Klasse sehr unruhig ist:</b> den großen Wind früh beenden und direkt zum Bingo. Vor Runde 1 des Experiments warten Sie, bis es wirklich still ist.</div>
  <div class="box warn"><b>Darauf achten.</b> Beim großen Wind berühren manche Sätze Herkunft oder Ausgrenzung: vorher klar sagen, dass niemand aufstehen muss, und Sätze stoppen, die jemanden bloßstellen. Bei der Fantasiereise dürfen alle die Augen offen lassen; wer keinen Wohlfühlort findet, darf sich einen ausdenken. Der Selbsttest ist eine Unterrichtsübung, kein geprüfter Fragebogen.<br><b>Stille Klassen, Übung 1.4:</b> Niemand muss laut sprechen, sich vor der Klasse zeigen oder etwas vorführen. Jeder misst nur für sich. Ergebnisse werden nicht verglichen und nicht vorgelesen. Beim Handzeichen haben alle die Augen zu. Der Lärm in Runde 2 ist nicht lauter als in einer normalen Pause. Wer Lärm sehr schlecht verträgt, darf sich die Ohren zuhalten oder aussetzen. Auch das ist ein Ergebnis. Das Plakat hängt so, dass beim Kleben niemand zuschaut.</div>
  <div class="box"><b>Fantasiereise „Mein Wohlfühlort“ zum Vorlesen</b> <span class="leise">(langsam, bei … 4–5 Sekunden Pause)</span><br>${WOHLFUEHLORT.map((z) => esc(z)).join('<br>')}</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Dies oder das? und Menschen-Bingo: Selbstbild und Fremdbild nach dem Johari-Fenster (Joseph Luft und Harry Ingham); Bingo und „Der große Wind weht“ sind bewährte Kennenlern- und Bewegungsspiele. · Identitätsmolekül: Anti-Bias-Ansatz (Louise Derman-Sparks; in Deutschland u. a. Anti-Bias-Werkstatt). · Eher laut, eher leise: Extraversion aus dem Big-Five-Modell, als Tendenz, nicht als Typ. · Wohlfühlort: Fantasiereise aus der Entspannungspädagogik, als kurze Achtsamkeitsübung. · Experiment Ruhe oder Lärm: Zahlensuche nach Art der Schulte-Tabelle. Lärm im Hintergrund, vor allem verständliche Sprache, stört Lesen, Rechnen und Merken, oft unbemerkt (Überblick: Klatte, Bergström und Lachmann, 2013). Musik im Hintergrund störte eher Introvertierte beim Lernen stärker als eher Extravertierte (Furnham und Bradley, 1997). Runde 2 profitiert vom Üben; ein Vorsprung in Ruhe ist deshalb ein deutliches Zeichen. · Klassen-Abmachung: anonyme Punktabfrage.</div>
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

  <h2 class="kap" ${kap(3)}>Kapitel 3 · Was kann ich? <span>Doppelstunde · Heft S. 18–24</span></h2>
  <p><b>Ziel:</b> Die Schüler entdecken Talente und Charakterstärken bei sich und bei anderen, zeigen ihre Stärken im Team und erleben in einem Experiment, dass Können mit Üben wächst.</p>
  <h3>Material</h3><ul><li>Heft S. 18–24, Buntstifte; ein kleiner Zettel pro Schüler für das Geheimtalent</li><li>Stärkenkarten (Kartenbogen S. 19–20), 1 Satz pro Vierergruppe</li><li>Turm-Challenge pro Team: 20 Blatt Papier, 1 m Klebeband, 1 Schere, Rollenkarten (S. 21); ein Maßband für Sie</li><li>2 Blatt Altpapier pro Schüler zum Knüllen (Jonglier-Experiment)</li><li>Plakat „Unsere Noch-nicht-Wand“ (S. 22) und Haftnotizen</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 18, die große Frage vorlesen. Sie verraten kurz ein eigenes Geheimtalent: Das macht Mut und zeigt, wie klein ein Talent sein darf.`, 'Heft S. 18'],
    ['3–15', `<b>3.1 Mein Geheimtalent.</b> 2 Minuten: Talent auf einen Zettel, ohne Namen, falten, einsammeln. Sie lesen 8–10 Zettel vor, die Klasse tippt und zeigt auf eine Person; dann steht die Person auf und zeigt das Talent, wenn sie will. Die übrigen Zettel heben Sie für einen späteren Stundenbeginn auf. ${sag('Nur Talente, die du gern verrätst. Nichts, was dir peinlich wäre.')}`, 'Zettel, Heft S. 19'],
    ['15–25', `<b>3.2 Stärken-Markt.</b> Sie lesen vier schwierige Stärken kurz vor und erklären sie mit einem Beispiel (Bescheidenheit, Selbstkontrolle, Sinn für Schönes, Halt im Glauben). Dann liest jeder still alle 24 und kreuzt drei an.`, 'Heft S. 20'],
    ['25–37', `<b>Stärken-Geschenke.</b> Vierergruppen mit einem Kartensatz. Jeder sucht für jede andere Person der Gruppe eine Karte und sagt dazu: „Ich habe gesehen, wie du …“. Wer eine Karte bekommt, malt einen Stern ins Kästchen. ${sag('Ein Geschenk ist ernst gemeint. Nur Stärken, die wirklich stimmen.')}`, 'Stärkenkarten'],
    ['37–52', `<b>Stärken-Ausweis und Erfolgs-Moment.</b> 5 Minuten Ausweis ausfüllen (S. 21). Dann lesen Sie die Reise unten langsam vor (ca. 3 Minuten), danach zeichnet jeder still seinen Comic in drei Bildern, gern mit leiser Musik.`, 'Text unten, Heft S. 21'],
    ['52–75', `<b>3.3 Die Turm-Challenge.</b> Teams zu viert oder fünft, Rollen wählen (3 Minuten), 2 Minuten planen, 10 Minuten bauen, Sie messen jeden Turm nach 10 Sekunden Stehen. Danach kreisen die Teams ihre Stärken ein (5 Minuten). ${sag('Welche Stärke hat euer Team heute gerettet?')}`, 'Papier, Klebeband, Scheren, Rollenkarten, Maßband'],
    ['75–88', `<b>3.4 Jonglier-Experiment.</b> Vorhersage ankreuzen. Runde 1: 30 Sekunden zählen. Sie machen Tipp 1 vor, Runde 2, dann Tipp 2, Runde 3. Säulen ausmalen. Per Handzeichen: „Wer hat sich verbessert?“ Fast immer sind es die meisten. ${sag('Zehn Minuten Üben, und schon sieht man es. Das ist „noch nicht“.')}`, 'Altpapier, Heft S. 23'],
    ['88–95', `<b>Noch-nicht-Sätze und Noch-nicht-Wand.</b> Zu zweit die Sätze verbinden, den Lieblingssatz anmalen. Jeder klebt eine Haftnotiz an die Wand: Was kann ich noch nicht, will es aber lernen?`, 'Plakat, Haftnotizen, Heft S. 24'],
    ['95–100', `<b>Kapitel-Check.</b> Gesichter einkreisen, Daumen-Runde.`, 'Heft S. 24'],
  ])}
  <div class="box" ${kap(3)}><b>Wenn die Zeit knapp ist.</b> Den Comic zu Hause fertig zeichnen; die Bauzeit beim Turm auf 8 Minuten kürzen. <b>Wenn die Klasse sehr unruhig ist:</b> Die Turm-Challenge nach vorn ziehen; das Jonglieren geht auch im Stehen am eigenen Platz.</div>
  <div class="box warn"><b>Darauf achten.</b> Bei den Stärken-Geschenken muss jeder Geschenke bekommen: Gruppen vorher selbst zusammenstellen und herumgehen; wenn einer Gruppe zu jemandem nichts einfällt, helfen Sie mit einer Beobachtung aus dem Unterricht. Geheimtalente, die jemanden bloßstellen könnten, lesen Sie nicht vor. Beim Jonglieren nur Papierbälle, genug Abstand.</div>
  <div class="box"><b>Reise „Ein Moment, in dem ich etwas geschafft habe“ zum Vorlesen</b> <span class="leise">(langsam, bei … 4–5 Sekunden Pause)</span><br>${ERFOLGSREISE.map((z) => esc(z)).join('<br>')}</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Stärken-Markt: die 24 Charakterstärken der VIA-Klassifikation (Christopher Peterson und Martin Seligman, 2004), in einfacher Sprache. · Stärken-Geschenke: Stärken bei anderen erkennen und benennen („strength spotting“) aus der Positiven Psychologie. · Erfolgs-Moment: Ressourcenaktivierung durch Erinnern an eigene Erfolge. · Turm-Challenge: angelehnt an die „Marshmallow Challenge“ (Peter Skillman, Tom Wujec). · Jonglier-Experiment und „noch nicht“: Growth Mindset (Carol Dweck); Lernen verändert das Gehirn (Neuroplastizität). · Stopp- und Weiter-Sätze: Selbstinstruktion (Donald Meichenbaum).</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${video('staerken')}${video('mindset')}</div>

  <h2 class="kap" ${kap(4)}>Kapitel 4 · Was ist mir wichtig? <span>Doppelstunde · Heft S. 25–31</span></h2>
  <p><b>Ziel:</b> Die Schüler finden heraus, welche Werte ihnen wichtig sind, prüfen sie an Entscheidungen ohne richtige Antwort, setzen sich ein kleines, mittelschweres Ziel mit einem Wenn-dann-Plan und fassen das ganze Heft in ihrem eigenen Kompass zusammen.</p>
  <h3>Material</h3><ul><li>Heft S. 25–31, Buntstifte</li><li>Auktions-Pakete (Kartenbogen S. 23) an der Tafel, ein Lineal zum Zuschlagen</li><li>Wertekarten (S. 24–25), 1 Satz pro Paar</li><li>Ecken-Plakate A–D (S. 26–29) in die vier Ecken</li><li>Pro Vierergruppe: ein Papierkorb, ein Bogen Markierungen 1–5 m (S. 30), drei Papierbälle; ein Maßband</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 25, die große Frage vorlesen.`, 'Heft S. 25'],
    ['3–28', `<b>4.1 Die Werte-Auktion.</b> 4 Minuten: jeder plant sein Budget. Dann versteigern Sie die zwölf Pakete zügig, etwa eine Minute pro Paket: Startgebot 50, „zum Ersten, zum Zweiten, zum Dritten“, Zuschlag mit dem Lineal. Käufer und Preis an die Tafel. 4 Minuten Auswertung: „Welches Paket war am teuersten? Wofür hat niemand geboten?“ ${sag('Was du unbedingt haben wolltest, zeigt dir, was dir wichtig ist.')}`, 'Auktions-Pakete, Tafel, Heft S. 26'],
    ['28–43', `<b>4.2 Werte-Diamant.</b> Paare mit einem Satz Wertekarten: neun aussuchen, als Diamant legen, der Partner fragt nach Platz 1, dann tauschen. Zum Schluss die Werte in den Diamanten schreiben.`, 'Wertekarten, Heft S. 27'],
    ['43–60', `<b>Dilemma-Ecken.</b> Sie lesen eine Situation vor (Heft S. 28 oder Liste unten), alle gehen in eine Ecke, eine Minute Gespräch in der Ecke, dann sagt eine Person pro Ecke, was ihnen wichtig war. Im Heft ankreuzen. Drei bis vier Situationen. ${sag('Es gibt keine richtige Ecke. Spannend ist, was euch dabei wichtig war.')}`, 'Ecken-Plakate, Heft S. 28'],
    ['60–73', `<b>4.3 Das Zielwurf-Experiment.</b> Vorhersage ankreuzen. Vierergruppen mit Korb und Markierungen; drei Runden mit je drei Würfen, Entfernung vor jeder Runde wählen, Punkte = Meter × Treffer. Auswertung: Wer hat welche Entfernung gewählt, wer hat die meisten Punkte?`, 'Papierkörbe, Markierungen, Papierbälle, Heft S. 29'],
    ['73–85', `<b>Mein kleines Ziel.</b> Sie gehen die vier Schritte mit einem eigenen kleinen Ziel vor. Bei Schritt 2 schließen alle 30 Sekunden die Augen. Danach liest jeder einem Partner seinen Wenn-dann-Satz vor.`, 'Heft S. 30'],
    ['85–97', `<b>4.4 Mein Kompass.</b> Kurzer Rückblick: Heft aufblättern auf S. 4 (Molekül), S. 14 (Kraftquelle), S. 21 (Stärken-Ausweis), S. 27 (Diamant). Dann gestaltet jeder still seinen Kompass, gern mit leiser Musik.`, 'Heft S. 31'],
    ['97–100', `<b>Kapitel-Check.</b> Gesichter einkreisen, Daumen-Runde. Termin für den Ziel-Check in zwei Wochen an die Tafel schreiben.`, 'Heft S. 31'],
  ])}
  <h3>Weitere Situationen für die Dilemma-Ecken</h3>
  <ol class="saetze">${DILEMMAS_EXTRA.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
  <div class="box" ${kap(4)}><b>Wenn die Zeit knapp ist.</b> Den Werte-Diamanten weglassen; die Auktion zeigt die Werte schon. Den Kompass zu Hause fertig gestalten. <b>In zwei Wochen:</b> 2 Minuten Ziel-Check am Stundenanfang: „geschafft, zum Teil, neuer Plan“ ankreuzen (S. 30).</div>
  <div class="box warn"><b>Darauf achten.</b> Bei der Auktion geht es um Spielgeld; wer sich „verzockt“, merkt dabei etwas über sich, das ist kein Fehler. Werte aus Familie, Kultur und Glauben werden nicht bewertet. Dilemmas, die an einen echten Vorfall in der Klasse erinnern, lassen Sie weg. Die Ziele sind privat; niemand muss sein Ziel vor der Klasse sagen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Werte-Auktion: verbreitete Übung aus der Werteklärung (Values Clarification; Louis Raths, Merrill Harmin, Sidney Simon). · Werte-Diamant: Rangordnung als „Diamond Ranking“; begründen im Paar. · Dilemma-Ecken: Dilemmadiskussion nach Lawrence Kohlberg, für die Schule weiterentwickelt von Georg Lind; Vier-Ecken-Methode. · Zielwurf: Ringwurf-Versuch zur Leistungsmotivation (David McClelland, John W. Atkinson): Wer zuversichtlich ist, wählt meist mittlere Schwierigkeit. · Mein kleines Ziel: WOOP, mentales Kontrastieren (Gabriele Oettingen), und Wenn-dann-Pläne (Peter M. Gollwitzer).</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${video('werte')}</div>
  `;
}

// ---------------------------------------------------------------- Ausgabe
await ausgeben(ZIEL, [
  ['Kompass-01-Ich-Heft', 'Kompass #01 Ich · Heft', HEFT_CSS + ICH_CSS, heft()],
  ['Kompass-01-Ich-Karten', 'Kompass #01 Ich · Karten', KARTEN_CSS, karten()],
  ['Kompass-01-Ich-Lehrer', 'Kompass #01 Ich · Ablauf', LEHRER_CSS, lehrer(), lehrerFuss('Kompass #01 · Ich · für Lehrpersonen')],
]);
