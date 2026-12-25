// Multimodale Modulhefte (Auftrag 20.11.): Heft + Lösungsheft als PDF, mit Lesetexten und Hörtexten (QR-Code → Audio).
//   npx tsx --tsconfig tsconfig.scripts.json tools/hefte/heft.tsx deutsch-m1 [weitere …] [--png] [--ohne-audio-liste]
// Inhalte: tools/hefte/inhalt/<id>.mjs (MODUL, LEKTIONEN). Ausgabe: tmp/hefte/<id>/ (nicht im Repo).
// Zusätzlich: tmp/hefte/<id>/spuren.json – die Hörtexte für tools/hefte/audio.py (Vorlese-Stimmen) und die Abspiel-Seite h/.
// Gedruckt wird mit Chromium (Playwright); die Seitenzahlen im Inhalt kommen aus einem ersten Durchlauf (PyMuPDF).
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { renderToStaticMarkup } from 'react-dom/server'
import qrcode from 'qrcode-generator'
import { ZeichnungSvg } from '../../src/blatt/ZeichnungSvg'
import { palette } from '../../src/blatt/zeichnung'
import { peepZeichnung } from '../../src/blatt/peeps'
import { URHEBER } from '../../src/lib/urheber'
// @ts-ignore – reines JavaScript-Modul ohne Typen
import { ohneAudio } from './ohne-audio.mjs'

const HIER = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HIER, '..', '..')
const require = createRequire(import.meta.url)
const { chromium } = require(process.env.NODE_PATH ? join(process.env.NODE_PATH.split(':')[0], 'playwright') : 'playwright')

/** Adresse der Abspiel-Seite (GitHub Pages im Projekt Annexe-Junglinster, Ordner h/). Der QR-Code enthält <BASIS>?<code>, z. B. …/h/?de1-01h */
export const HOER_BASIS = process.env.HOER_BASIS || 'https://joderle123.github.io/Annexe-Junglinster/h/'

// ---------------------------------------------------------------- Hilfen
const esc = (s: string) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Inline-Auszeichnung: [Lösung] = Lücke · [Lösung|30] = Lücke 30 mm · **fett** · __Endung__ · ==markiert== · //kursiv// */
function inl(s: string): string {
  // \[ und \] = echte Klammern (z. B. Strecke [AB]); {{3/4}} = Bruch
  let h = esc(s).replace(/\\\[/g, '\u0001').replace(/\\\]/g, '\u0002').replace(/\{\{(\d+|▢)\/(\d+|▢)\}\}/g, '<span class="bruch"><span>$1</span><span>$2</span></span>')
  h = h.replace(/\[([^\]|]*)(?:\|(\d+))?\]/g, (_m, l: string, b?: string) => {
    const breite = b ? Number(b) : Math.max(20, Math.min(70, l.length * 2.9 + 8))
    return `<span class="luecke" style="min-width:${breite}mm"><span class="l">${l}</span></span>`
  })
  h = h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/__(.+?)__/g, '<span class="endung">$1</span>')
  h = h.replace(/==(.+?)==/g, '<span class="markiert">$1</span>').replace(/\/\/(.+?)\/\//g, '<i>$1</i>')
  h = h.replace(/~~(.+?)~~/g, '<s class="falsch">$1</s>')
  return h.replace(/\u0001/g, '[').replace(/\u0002/g, ']')
}
/** Lösung ohne Auszeichnung (für Linien) */
const roh = (s: string) => s.replace(/\\\[/g, '\u0001').replace(/\\\]/g, '\u0002').replace(/\{\{([^/{}]+)\/([^/{}]+)\}\}/g, '$1/$2').replace(/\[([^\]|]*)(?:\|\d+)?\]/g, '$1').replace(/~~.+?~~/g, '').replace(/\*\*|__|==|\/\//g, '').replace(/\u0001/g, '[').replace(/\u0002/g, ']')

const ICON_CACHE: Record<string, string> = {}
function icon(name: string, gefuellt = false): string {
  const k = (gefuellt ? 'f:' : 'o:') + name
  if (!ICON_CACHE[k]) {
    const datei = join(ROOT, 'node_modules/@tabler/icons/icons', gefuellt ? 'filled' : 'outline', name + '.svg')
    ICON_CACHE[k] = readFileSync(datei, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/\s(width|height)="24"/g, '').replace(/stroke-width="2"/, 'stroke-width="2.1"').trim()
  }
  return ICON_CACHE[k]
}

let FARBEN = { tief: '#b4432e', mittel: '#eaa38f', zart: '#fbefe9' }
function peep(wer: string, gefuehl = 'froh', haltung = 'brust'): string {
  return renderToStaticMarkup(<ZeichnungSvg z={peepZeichnung(wer, gefuehl, haltung)} p={palette(FARBEN)} />)
}
/** Bildangabe 'noah' | 'noah:froh' | 'noah:froh:stehen' */
// Gefühls-Gesichter (Fluent Emoji, MIT): nur in kompakten Heften und nur vor einem Gefühlswort in der ersten Tabellenspalte
const EMO: Record<string, string> = JSON.parse(readFileSync(join(HIER, 'emoji', 'gefuehle.json'), 'utf8'))
const emo = (wort: string): string => {
  const n = AKTIV?.kompakt ? EMO[String(wort).replace(/\*\*/g, '').trim().toLowerCase()] : ''
  return n ? `<img class="emo" alt="" src="data:image/svg+xml;base64,${readFileSync(join(HIER, 'emoji', n + '.svg')).toString('base64')}">` : ''
}
// {i:name} in freiem HTML (Umwandler kennen icon() nicht) → Tabler-Symbol
const mitIcons = (h: string) => String(h).replace(/\{i:([a-z0-9-]+)\}/g, (_m, n: string) => icon(n))

function bild(angabe: string): string {
  const [wer, g, h] = angabe.split(':')
  return peep(wer, g || 'froh', h || 'brust')
}

function qr(text: string): string {
  const q = qrcode(0, 'M'); q.addData(text); q.make()
  return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })
}

const stufen = (n: number) => `<span class="stufen">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'an' : ''}"></i>`).join('')}</span>`

// ---------------------------------------------------------------- Aufgaben
type Aufgabe = Record<string, any> & { art: string; stufe?: number; auftrag?: string; hilfe?: string }

function linien(n: number, loesungen: string[] = [], anfaenge: string[] = []): string {
  let h = '<div class="linien">'
  for (let i = 0; i < n; i++) {
    const a = anfaenge[i] ? `<span class="anfang">${inl(anfaenge[i])}</span>` : ''
    const l = loesungen[i] ? `<span class="l" style="${anfaenge[i] ? `left:${Math.min(120, anfaenge[i].length * 2.35 + 3)}mm` : ''}">${esc(roh(loesungen[i]))}</span>` : ''
    h += `<div class="zeile">${a}${l}</div>`
  }
  return h + '</div>'
}

const ABC = 'ABCDEFGHIJKLMNOP'
// gemischte Reihenfolge ohne Doppelte: Schrittweite muss teilerfremd zu n sein
const ggt = (a: number, b: number): number => (b ? ggt(b, a % b) : a)
const mischung = (n: number, schritt: number) => { let k = schritt; while (n > 1 && ggt(k, n) !== 1) k++; return [...Array(n).keys()].map((i) => (i * k + 1) % n) }

/** Analoge Uhr als SVG, z. B. uhr('7:15') */
function uhr(zeit: string): string {
  const [h, m] = zeit.split(':').map(Number)
  const wm = (m / 60) * 360, wh = ((h % 12) / 12) * 360 + (m / 60) * 30
  const strich = Array.from({ length: 60 }, (_, i) => { const w = (i * 6 * Math.PI) / 180, l = i % 5 ? 3 : 7; return `<line x1="${50 + Math.sin(w) * 44}" y1="${50 - Math.cos(w) * 44}" x2="${50 + Math.sin(w) * (44 - l)}" y2="${50 - Math.cos(w) * (44 - l)}" stroke="#1b2233" stroke-width="${i % 5 ? 0.8 : 2}"/>` }).join('')
  const zahlen = Array.from({ length: 12 }, (_, i) => { const w = ((i + 1) * 30 * Math.PI) / 180; return `<text x="${50 + Math.sin(w) * 31}" y="${50 - Math.cos(w) * 31 + 3.6}" text-anchor="middle" font-family="Lexend" font-weight="600" font-size="10" fill="#1b2233">${i + 1}</text>` }).join('')
  const zeiger = (w: number, l: number, b: number, f: string) => { const r = (w * Math.PI) / 180; return `<line x1="50" y1="50" x2="${50 + Math.sin(r) * l}" y2="${50 - Math.cos(r) * l}" stroke="${f}" stroke-width="${b}" stroke-linecap="round"/>` }
  return `<svg viewBox="0 0 100 100" class="uhr"><circle cx="50" cy="50" r="48" fill="#fff" stroke="var(--f)" stroke-width="3"/>${strich}${zahlen}${zeiger(wh, 24, 5, '#1b2233')}${zeiger(wm, 37, 3, 'var(--f)')}<circle cx="50" cy="50" r="3.5" fill="#1b2233"/></svg>`
}

/** Vereinfachter Stadtplan: Raster (A–F, 1–4) für das Straßenverzeichnis, Fluss, Straßen mit Namen, Orte mit Symbol.
 *  orte: [{x, y, icon, name, nr?, leer?}] – leer = nur Nummer (zum Eintragen); weg: [[x,y],…] = eingezeichneter Weg (nur Lösung) */
function stadtplan(a: any): string {
  const W = a.breite || 16, H = a.hoehe || 10, k = 10, sp = a.spalten || 6, zl = a.zeilen || 4
  const cid = 'kp' + Math.random().toString(36).slice(2, 8)
  let h = `<defs><clipPath id="${cid}"><rect x="0" y="0" width="${W * k}" height="${H * k}" rx="3"/></clipPath></defs><g clip-path="url(#${cid})"><rect x="0" y="0" width="${W * k}" height="${H * k}" fill="#f6f4ee"/>`
  for (const g of a.gruen || []) h += `<rect x="${g.x * k}" y="${g.y * k}" width="${g.w * k}" height="${g.h * k}" rx="4" fill="#dcefd9"/>${g.name ? `<text x="${(g.x + g.w / 2) * k}" y="${(g.y + g.h / 2) * k + 1.5}" text-anchor="middle" font-family="Lexend" font-size="3.4" fill="#2f8a4c">${esc(g.name)}</text>` : ''}`
  if (a.fluss) h += `<path d="${a.fluss.d}" fill="none" stroke="#a9d2ec" stroke-width="${(a.fluss.b || 1.6) * k}" stroke-linecap="round"/>${a.fluss.name ? `<text x="${a.fluss.tx * k}" y="${a.fluss.ty * k}" font-family="Lexend" font-style="italic" font-size="4" fill="#1f7a99" transform="rotate(${a.fluss.rot || -90} ${a.fluss.tx * k} ${a.fluss.ty * k})">${esc(a.fluss.name)}</text>` : ''}`
  for (const st of a.strassen || []) {
    h += `<line x1="${st.x1 * k}" y1="${st.y1 * k}" x2="${st.x2 * k}" y2="${st.y2 * k}" stroke="#fff" stroke-width="${st.breit ? 6 : 4.2}" stroke-linecap="round"/><line x1="${st.x1 * k}" y1="${st.y1 * k}" x2="${st.x2 * k}" y2="${st.y2 * k}" stroke="#d6d1c4" stroke-width="0.5"/>`
    if (st.name) { const mx = ((st.x1 + st.x2) / 2) * k, my = ((st.y1 + st.y2) / 2) * k, w = (Math.atan2(st.y2 - st.y1, st.x2 - st.x1) * 180) / Math.PI, ww = w > 90 || w < -90 ? w + 180 : w
      h += `<text x="${mx}" y="${my + 1.6}" text-anchor="middle" font-family="Atkinson" font-size="2.9" fill="#5a6376" transform="rotate(${ww} ${mx} ${my})">${esc(st.name)}</text>` }
  }
  h += '</g>'
  if (a.weg) h += `<polyline class="plan-l" points="${a.weg.map(([x, y]: number[]) => `${x * k},${y * k}`).join(' ')}" fill="none" stroke="var(--loesung)" stroke-width="1.6" stroke-dasharray="3 2" stroke-linecap="round" stroke-linejoin="round"/>`
  for (const o of a.orte || []) {
    const r = 3.4, ic = icon(o.icon || 'map-pin').replace('<svg', `<svg x="${o.x * k - 2.3}" y="${o.y * k - 2.3}" width="4.6" height="4.6" color="#fff"`)
    h += `<circle cx="${o.x * k}" cy="${o.y * k}" r="${r}" fill="${o.farbe || 'var(--f)'}" stroke="#fff" stroke-width="0.8"/>${ic}`
    const pos = o.pos || (o.links ? 'l' : 'r')
    const lx = o.x * k + (pos === 'l' ? -5 : pos === 'r' ? 5 : 0), ly = o.y * k + (pos === 'o' ? -5 : pos === 'u' ? 7.5 : 1.3)
    const anchor = pos === 'l' ? 'end' : pos === 'r' ? 'start' : 'middle'
    const fs = 3.5, halo = `stroke="#f6f4ee" stroke-width="1.3" paint-order="stroke"`
    if (o.leer) h += `<text x="${lx}" y="${ly}" text-anchor="${anchor}" font-family="Lexend" font-weight="800" font-size="4.6" fill="var(--f)" ${halo}>${esc(o.nr)}</text><text class="plan-l" x="${lx + (pos === 'l' ? -5 : 5)}" y="${ly}" text-anchor="${anchor}" font-family="Hand" font-size="4" fill="var(--loesung)">${esc(o.name)}</text>`
    else h += `<text x="${lx}" y="${ly}" text-anchor="${anchor}" font-family="Lexend" font-weight="600" font-size="${fs}" fill="#1b2233" ${halo}>${o.nr ? `<tspan font-weight="800" fill="var(--f)">${esc(o.nr)} </tspan>` : ''}${esc(o.name)}</text>`
  }
  if (a.start) h += `<g transform="translate(${a.start.x * k},${a.start.y * k})"><circle r="2.8" fill="#d0312d"/><circle r="1.1" fill="#fff"/></g><text x="${a.start.x * k + 4}" y="${a.start.y * k + 1.3}" font-family="Lexend" font-weight="700" font-size="3.4" fill="#d0312d">${esc(a.start.text || 'Start')}</text>`
  // Raster
  if (a.raster !== false) {
    for (let i = 1; i < sp; i++) h += `<line x1="${(i * W * k) / sp}" y1="0" x2="${(i * W * k) / sp}" y2="${H * k}" stroke="#1b2233" stroke-width="0.25" stroke-dasharray="1.5 2" opacity="0.45"/>`
    for (let j = 1; j < zl; j++) h += `<line x1="0" y1="${(j * H * k) / zl}" x2="${W * k}" y2="${(j * H * k) / zl}" stroke="#1b2233" stroke-width="0.25" stroke-dasharray="1.5 2" opacity="0.45"/>`
    for (let i = 0; i < sp; i++) h += `<text x="${((i + 0.5) * W * k) / sp}" y="-2.5" text-anchor="middle" font-family="Lexend" font-weight="700" font-size="4" fill="var(--leise)">${'ABCDEFGH'[i]}</text>`
    for (let j = 0; j < zl; j++) h += `<text x="-3" y="${((j + 0.5) * H * k) / zl + 1.8}" text-anchor="end" font-family="Lexend" font-weight="700" font-size="4" fill="var(--leise)">${j + 1}</text>`
  }
  h += `<rect x="0" y="0" width="${W * k}" height="${H * k}" rx="3" fill="none" stroke="#1b2233" stroke-width="1"/>`
  const leg = a.legende ? `<div class="legende">${a.legende.map(([ic, t]: string[]) => `<span><i>${icon(ic)}</i>${esc(t)}</span>`).join('')}</div>` : ''
  return `<div class="plan stadt">${a.titel ? `<div class="plantitel">${esc(a.titel)}</div>` : ''}<svg viewBox="-9 -8 ${W * k + 12} ${H * k + 12}">${h}</svg>${leg}</div>`
}

/** Grundriss (Schulplan): Räume als Rechtecke in einem Raster, optional ohne Namen (zum Eintragen) und mit Startpunkt */
function plan(a: any): string {
  const W = a.breite || 16, H = a.hoehe || 9, k = 10
  const raeume = a.raeume.map((r: any) => {
    const leer = r.leer, name = leer ? '' : r.name
    const text = leer ? `<text x="${(r.x + r.w / 2) * k}" y="${(r.y + r.h / 2) * k + 4}" text-anchor="middle" font-family="Lexend" font-weight="700" font-size="9" fill="var(--f)">${esc(r.marke || '')}</text><text class="plan-l" x="${(r.x + r.w / 2) * k}" y="${(r.y + r.h / 2) * k + 13}" text-anchor="middle" font-family="Hand" font-size="${r.w < 3.2 ? 5 : 6.5}" fill="var(--loesung)">${esc(r.name)}</text>`
      : `<text x="${(r.x + r.w / 2) * k}" y="${(r.y + r.h / 2) * k + 4}" text-anchor="middle" font-family="Lexend" font-weight="600" font-size="${r.w < 3 ? 4.6 : 5.6}" fill="#1b2233">${esc(name)}</text>`
    return `<rect x="${r.x * k}" y="${r.y * k}" width="${r.w * k}" height="${r.h * k}" rx="3" fill="${r.farbe || '#fff'}" stroke="#8f98a8" stroke-width="0.8"/>${text}`
  }).join('')
  const flur = (a.flure || []).map((f: any) => `<rect x="${f.x * k}" y="${f.y * k}" width="${f.w * k}" height="${f.h * k}" fill="#f5f7fa"/>`).join('')
  const start = a.start ? `<g transform="translate(${a.start.x * k},${a.start.y * k})"><circle r="4.2" fill="#d0312d"/><circle r="1.6" fill="#fff"/></g>${a.start.text ? `<text x="${a.start.x * k}" y="${a.start.y * k + 13}" text-anchor="middle" font-family="Lexend" font-weight="700" font-size="6" fill="#d0312d">${esc(a.start.text)}</text>` : ''}` : ''
  const treppe = (a.treppen || []).map((t: any) => `<g transform="translate(${t.x * k},${t.y * k})"><rect width="${1.4 * k}" height="${1.4 * k}" rx="2" fill="#fdf5e1" stroke="#c98a06"/>${[0, 1, 2, 3].map((i) => `<line x1="${2 + i * 3}" y1="${12 - i * 3}" x2="${5 + i * 3}" y2="${12 - i * 3}" stroke="#c98a06" stroke-width="1.6"/>`).join('')}</g>`).join('')
  const titel = a.titel ? `<text x="2" y="-5" font-family="Lexend" font-weight="700" font-size="6" letter-spacing="0.6" fill="var(--leise)">${esc(a.titel)}</text>` : ''
  return `<div class="plan"><svg viewBox="-2 -10 ${W * k + 4} ${H * k + 26}">${titel}<rect x="0" y="0" width="${W * k}" height="${H * k}" rx="3" fill="#fff" stroke="#1b2233" stroke-width="1.2"/>${flur}${raeume}${treppe}${start}</svg></div>`
}

// ---------------------------------------------------------------- Werkzeuge für Sachfächer (Culture générale, Vie et société)
const jahrText = (j: number, nChr = false) => (j === 0 ? 'Chr. Geb.' : j < 0 ? `${-j} v. Chr.` : nChr ? `${j} n. Chr.` : String(j))
function zeitleiste(a: any): string {
  const { von, bis, schritt } = a, spanne = bis - von
  const pos = (j: number) => ((j - von) / spanne) * 100
  let ticks = ''
  for (let j = Math.ceil(von / schritt) * schritt; j <= bis; j += schritt) ticks += `<div class="tick" style="left:${pos(j)}%"><span>${esc(jahrText(j, a.nChr))}</span></div>`
  const ev = a.ereignisse.map((e: any, i: number) => {
    const ebene = a.ebenen ? e.ebene ?? i % a.ebenen : i % 4
    const oben = ebene % 2 === 0, hoch = ebene >= 2
    const inhalt = e.leer ? `<span class="l">${esc(e.text)}</span>` : inl(e.text)
    const jahr = e.jahrLeer ? `<span class="l">${esc(e.anzeige || jahrText(e.jahr, a.nChr))}</span>` : esc(e.anzeige || jahrText(e.jahr, a.nChr))
    const p = pos(e.jahr), rand = p > 82 ? 're' : p < 18 ? 'li' : ''
    return `<div class="ev ${oben ? 'oben' : 'unten'} ${hoch ? 'hoch' : ''} ${e.leer ? 'leer' : ''} ${rand}" style="left:${p}%"><div class="stiel"></div><div class="punkt"></div><div class="box">${e.buchstabe ? `<i class="bu">${esc(e.buchstabe)}</i>` : ''}<b>${jahr}</b>${inhalt}</div></div>`
  }).join('')
  return `<div class="zeitleiste" style="height:${a.hoehe || 92}mm"><div class="achse"></div>${ticks}${ev}</div>`
}
function beschriftListe(liste: [string, string][], spalten = 3): string {
  return `<div class="karten-liste" style="grid-template-columns:repeat(${spalten},1fr)">${liste.map(([n, l]) => `<div><b>${esc(n)}</b><span class="linie">${l ? `<span class="l">${esc(l)}</span>` : ''}</span></div>`).join('')}</div>`
}
function versuch(a: any): string {
  const L = a.loesung || {}
  const feld = (t: string, n: number, l?: string) => `<div class="vfeld"><b>${t}</b>${linien(Math.max(n, Math.ceil((l || '').length / 66)), l ? [l] : [])}</div>`
  return `<div class="versuch"><div class="vk"><span class="vi">${icon('flask')}</span><div><b>Forscherfrage</b><p>${inl(a.frage)}</p></div></div>
  <div class="vgrid"><div><b>Material</b><ul>${a.material.map((m: string) => `<li>${inl(m)}</li>`).join('')}</ul></div><div><b>So gehst du vor</b><ol>${a.schritte.map((m: string) => `<li>${inl(m)}</li>`).join('')}</ol></div></div>
  ${a.ohneVermutung ? '' : feld('Meine Vermutung: Was passiert?', 2, L.vermutung)}${feld('Das beobachte ich:', a.beobZeilen || 3, L.beobachtung)}${feld('Ergebnis: Das bedeutet …', a.ergZeilen || 2, L.ergebnis)}</div>`
}
function schneidekarten(a: any): string {
  return `<div class="schneiden"><div class="schere">${icon('scissors')}<span>${esc(a.hinweis || 'Schneide die Karten aus.')}</span></div><div class="skarten" style="grid-template-columns:repeat(${a.spalten || 2},1fr)">${a.karten
    .map((k: any) => `<div class="skarte ${k.typ || a.typ || ''}" style="${k.farbe || a.farbe ? `--kf:${k.farbe || a.farbe}` : ''}"><div class="sk-kopf">${icon(k.icon || a.icon || 'message-circle')}<span>${esc(k.titel || a.titel || '')}</span></div><div class="sk-text">${String(k.text).split('\n').map((z: string) => inl(z)).join('<br>')}${k.linien ? linien(k.linien) : ''}</div>${k.frage ? `<div class="sk-frage">${inl(k.frage)}</div>` : ''}</div>`).join('')}</div></div>`
}
function meinungslinie(a: any): string {
  const pole = a.pole || ['stimmt gar nicht', 'stimmt eher nicht', 'weiß nicht', 'stimmt eher', 'stimmt genau']
  return `<div class="meinung">${a.aussagen.map((t: string, i: number) => `<div class="ml"><div class="mt"><span class="mn">${i + 1}</span>${inl(t)}</div><div class="skala">${pole.map((p: string) => `<div><span class="kreis"></span><small>${esc(p)}</small></div>`).join('')}</div>${a.warum === false ? '' : `<div class="warum"><span>Weil …</span>${linien(1)}</div>`}</div>`).join('')}${a.hinweis ? `<div class="nur-loesung lsg-notiz">${inl(a.hinweis)}</div>` : '<div class="nur-loesung lsg-notiz">Hier gibt es kein Richtig oder Falsch. Wichtig ist eine Begründung.</div>'}</div>`
}
function dilemma(a: any): string {
  return `<div class="dilemma"><div class="dg">${icon('arrows-split-2')}<div>${(Array.isArray(a.geschichte) ? a.geschichte : [a.geschichte]).map((p: string) => `<p>${inl(p)}</p>`).join('')}</div></div><div class="df">${inl(a.frage)}</div>
  <div class="dopt" style="grid-template-columns:repeat(${a.optionen.length},1fr)">${a.optionen.map((o: string, i: number) => `<div class="do"><div class="dk"><span>${ABC[i]}</span>${inl(o)}</div><div class="dpc"><b class="pro">${icon('thumb-up')} Dafür spricht</b>${linien(a.zeilen || 2)}<b class="con">${icon('thumb-down')} Dagegen spricht</b>${linien(a.zeilen || 2)}</div></div>`).join('')}</div>
  <div class="dent"><b>Meine Entscheidung und warum:</b>${linien(a.entscheidung || 3)}</div>${a.hinweis ? `<div class="nur-loesung lsg-notiz">${inl(a.hinweis)}</div>` : ''}</div>`
}
function mindmap(a: any): string {
  const n = a.aeste.length, H = a.hoehe || 78
  const W = 170, cx = W / 2, cy = H / 2, rx = W * 0.36, ry = H * 0.36
  const pt = (i: number) => { const w = (-Math.PI / 2) + (i * 2 * Math.PI) / n; return [cx + rx * Math.cos(w), cy + ry * Math.sin(w)] }
  const linien = a.aeste.map((_: any, i: number) => { const [x, y] = pt(i); return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--f-mittel, #c9b)" stroke-width="0.9"/>` }).join('')
  const boxen = a.aeste.map((e: any, i: number) => { const [x, y] = pt(i); const t = typeof e === 'string' ? { text: e } : e
    return `<div class="ast ${t.text ? '' : 'leer'}" style="left:${(x / W) * 100}%;top:${(y / H) * 100}%">${t.text ? inl(t.text) : `<span class="l">${esc(t.l || '')}</span>`}</div>` }).join('')
  return `<div class="mindmap" style="height:${H}mm"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${linien}</svg><div class="mitte">${inl(a.mitte)}</div>${boxen}</div>`
}
function aufgabeKoerper(a: Aufgabe): string {
  switch (a.art) {
    case 'luecken': {
      const ws = a.woerter ? `<div class="wortspeicher">${a.woerter.map((w: string) => `<span>${esc(w)}</span>`).join('')}</div>` : ''
      return ws + `<ol class="saetze">${a.saetze.map((s: string) => `<li>${inl(s)}</li>`).join('')}</ol>`
    }
    case 'rf': {
      const k = a.spalten || ['richtig', 'falsch']
      return `<table class="raster rf"><tr><th></th>${k.map((x: string) => `<th style="text-align:center">${esc(x)}</th>`).join('')}</tr>${a.saetze
        .map(([s, r]: [string, boolean]) => `<tr><td>${inl(s)}</td><td class="k"><span class="kaestchen ${r ? 'x' : ''}"></span></td><td class="k"><span class="kaestchen ${r ? '' : 'x'}"></span></td></tr>`)
        .join('')}</table>`
    }
    case 'wer': {
      return `<table class="raster rf"><tr><th></th>${a.personen.map((p: string) => `<th style="text-align:center">${esc(p)}</th>`).join('')}</tr>${a.saetze
        .map(([s, wer]: [string, string]) => `<tr><td>${inl(s)}</td>${a.personen.map((p: string) => `<td class="k"><span class="kaestchen ${[].concat(wer as any).includes(p as never) ? 'x' : ''}"></span></td>`).join('')}</tr>`)
        .join('')}</table>`
    }
    case 'mc': {
      return `<div class="mc">${a.fragen
        .map((f: any, i: number) => `<div class="frage"><div>${a.fragen.length > 1 ? `<span style="color:var(--leise);font-size:11pt">${'abcdefgh'[i]})</span> ` : ''}${inl(f.f)}</div><div class="optionen">${f.o
          .map((o: string, j: number) => `<span><span class="kaestchen ${j === f.r || (Array.isArray(f.r) && f.r.includes(j)) ? 'x' : ''}"></span>${inl(o)}</span>`)
          .join('')}</div></div>`)
        .join('')}</div>`
    }
    case 'zuordnen': {
      const n = a.links.length, ordnung: number[] = a.ordnung || mischung(n, 3)
      // rechts in gemischter Reihenfolge: Platz k zeigt rechts[ordnung[k]]
      const buchstabe = (i: number) => ABC[ordnung.indexOf(i)]
      let h = '<div class="zuordnen">'
      for (let i = 0; i < n; i++) {
        h += `<div class="a"><span class="zz">${i + 1}</span>${inl(a.links[i])}</div><div class="feld"><span class="l">${buchstabe(i)}</span></div><div class="b"><span class="zz">${ABC[i]}</span>${inl(a.rechts[ordnung[i]])}</div>`
      }
      return h + '</div>'
    }
    case 'tabelle': {
      const br = a.breiten ? a.breiten.map((b: number) => `<col style="width:${b}%">`).join('') : ''
      if (a.halbe) {   // lange Liste: zwei schmale Tabellen nebeneinander, Kopf mit Symbol
        const kopf = `<tr>${a.kopf.map((k: string, i: number) => `<th>${a.kopfIcons?.[i] ? `<span class="kic">${icon(a.kopfIcons[i])}</span>` : ''}${esc(k)}</th>`).join('')}</tr>`
        const mitte = Math.ceil(a.zeilen.length / 2)
        const tab = (z: string[][]) => `<table class="raster halb"><colgroup>${br}</colgroup>${kopf}${z.map((r) => `<tr>${r.map((c) => `<td${c ? ' class="vorgabe"' : ''}>${inl(c)}</td>`).join('')}</tr>`).join('')}</table>`
        return `<div class="halbe">${tab(a.zeilen.slice(0, mitte))}${tab(a.zeilen.slice(mitte))}</div>`
      }
      return `<table class="raster${a.hoch ? ' hoch' : ''}"><colgroup>${br}</colgroup><tr>${a.kopf.map((k: string) => `<th>${esc(k)}</th>`).join('')}</tr>${a.zeilen
        .map((z: string[]) => `<tr>${z.map((c) => {
          const m = /^\[(.*)\]$/.exec(c)
          return m ? `<td><span class="l">${esc(m[1])}</span></td>` : `<td class="vorgabe">${emo(c)}${inl(c)}</td>`
        }).join('')}</tr>`)
        .join('')}</table>`
    }
    case 'fragen': {
      return a.fragen.map((f: any, i: number) => `<div class="frage-block"><div class="f"><span style="color:var(--leise);font-size:11pt">${'abcdefgh'[i]})</span> ${inl(f.f)}</div>${linien(Math.max(f.zeilen || 1, Math.ceil(roh(f.l || '').length / 72)), [f.l || ''])}</div>`).join('')
    }
    case 'abschreiben': {
      return `<table class="raster"><colgroup><col style="width:47%"><col></colgroup><tr><th>${esc(a.kopf?.[0] || 'so nicht')}</th><th>${esc(a.kopf?.[1] || 'so ist es richtig')}</th></tr>${a.saetze
        .map(([f, r]: [string, string]) => `<tr><td style="height:14mm">${inl(f)}</td><td><span class="l">${esc(r)}</span></td></tr>`)
        .join('')}</table>`
    }
    case 'ordnen': {
      const n = a.teile.length, ordnung: number[] = a.ordnung || mischung(n, 2)
      return `<div style="display:grid;gap:2.2mm">${ordnung
        .map((i) => `<div class="ordnen-zeile"><span class="feld" style="margin:0;border:0.35mm solid var(--tinte);border-radius:2mm;width:10mm;height:9mm;display:flex;align-items:center;justify-content:center;flex:none"><span class="l lsg-hand">${i + 1}</span></span><span class="ordnen-text">${inl(a.teile[i])}</span></div>`)
        .join('')}</div>`
    }
    case 'korrektur': {
      // Ich lese wie eine Korrektorin: Text mit Fehlern {falsch>richtig}; im Lösungsheft durchgestrichen, Verbesserung gleich dahinter
      const t = a.text.split(/(\{[^{}]*>[^{}]*\})/).map((x: string) => { const m = /^\{([^{}]*)>([^{}]*)\}$/.exec(x); return m ? `<span class="kf"><span class="kw">${inl(m[1])}</span><span class="kk">${esc(m[2])}</span></span>` : inl(x) }).join('')
      return `<div class="korrektur">${t}</div>`
    }
    case 'schreiben': {
      const anf = a.anfaenge ? `<div class="anfaenge">${a.anfaenge.map((x: string) => `<span>${esc(x)}</span>`).join('')}</div>` : ''
      const krit = a.kriterien ? `<div class="kriterien"><b>${AKTIV?.sprache === 'de' ? 'Meine Checkliste' : 'Ma checklist'}</b>${a.kriterien.map((x: string) => `<span><i class="kaestchen"></i>${inl(x)}</span>`).join('')}</div>` : ''
      const bsp = a.beispiel ? `<div class="nur-loesung" style="font-family:Hand;color:var(--loesung);font-size:14pt;line-height:1.5;margin:1mm 0 2mm">${esc(a.beispiel)}</div>` : ''
      return anf + krit + bsp + `<div class="nur-heft">${linien(a.zeilen || 6, [], a.zeilenAnfaenge || [])}</div>`
    }
    case 'steckbrief': {
      return `<div class="steckbrief"><div class="foto">${esc(a.bildText || (a.sp === 'fr' ? 'Dessine ici un symbole pour toi.' : 'Zeichne hier ein Symbol für dich.'))}</div><div class="felder">${a.felder.map((f: string) => `<div class="feld"><span>${esc(f)}</span><span></span></div>`).join('')}</div></div>`
    }
    case 'sprechen': {
      return `<div class="sprechkarte">${a.karten.map((k: any) => `<div class="karte"><b>${esc(k.titel)}</b>${[].concat(k.text).map((z: string) => `<div>${inl(z)}</div>`).join('')}</div>`).join('')}</div>`
    }
    case 'interview': {
      return `<table class="raster"><tr>${['Frage', ...a.spalten].map((k: string) => `<th>${esc(k)}</th>`).join('')}</tr>${a.fragen
        .map((f: string) => `<tr><td>${inl(f)}</td>${a.spalten.map(() => '<td></td>').join('')}</tr>`)
        .join('')}</table>`
    }
    case 'uhren': {
      return `<div class="uhren">${a.zeiten.map((z: string, i: number) => `<div class="uhr-feld">${uhr(z)}<div class="uhr-linie">${a.loesungen?.[i] ? `<span class="l">${esc(a.loesungen[i])}</span>` : ''}</div></div>`).join('')}</div>`
    }
    case 'plan':
      return plan(a)
    case 'stadtplan':
      return stadtplan(a)
    case 'personen': {
      const bilderH = `<div class="personen">${a.bilder.map((b: string, i: number) => `<div class="pb"><div class="pbild">${bild(b)}</div><b>${ABC[i]}</b></div>`).join('')}</div>`
      const liste = a.saetze ? `<div class="pliste">${a.saetze.map(([t, l]: [string, string]) => `<div class="pz"><span class="feld"><span class="l lsg-hand">${esc(l)}</span></span><span>${inl(t)}</span></div>`).join('')}</div>` : ''
      return bilderH + liste
    }
    case 'symbole':
      return `${a.woerter ? `<div class="wortspeicher">${a.woerter.map((w: string) => `<span>${esc(w)}</span>`).join('')}</div>` : ''}<div class="symbole">${a.symbole.map(([ic, l]: string[]) => `<div class="sym"><i>${icon(ic)}</i><div class="uhr-linie"><span class="l">${esc(l)}</span></div></div>`).join('')}</div>`
    case 'satzzeichen':
      return `<table class="raster rf"><tr><th></th>${['.', '?', '!'].map((x) => `<th style="text-align:center;font-size:14pt">${x}</th>`).join('')}</tr>${a.saetze
        .map(([nr, z]: [string, string]) => `<tr><td>${inl(nr)}</td>${['.', '?', '!'].map((x) => `<td class="k"><span class="kaestchen ${x === z ? 'x' : ''}"></span></td>`).join('')}</tr>`).join('')}</table>`
    case 'rechnen': {
      const sp = a.spalten || 2
      return `<div class="rechnen" style="grid-template-columns:repeat(${sp},1fr)">${a.items.map((it: any, i: number) => `<div class="ri"><div class="ra"><span class="rn">${'abcdefghijklmnop'[i]})</span>${inl(it.a)}</div>${it.tbl
        ? `<table class="raster"><tr>${it.tbl.cols.map((c: string) => `<th>${esc(c)}</th>`).join('')}</tr>${Array.from({ length: it.tbl.rows }, () => `<tr>${it.tbl.cols.map(() => '<td style="height:9mm"></td>').join('')}</tr>`).join('')}</table><div class="nur-loesung" style="font-family:Hand;color:var(--loesung);font-size:13pt;margin-top:1mm">${esc(it.l || '')}</div>`
        : `<div class="rk" style="height:${Math.round((it.raum ?? 1) * 10 + 5)}mm"><span class="l">${esc(it.l || '')}</span></div>`}</div>`).join('')}</div>`
    }
    case 'zeitleiste':
      return zeitleiste(a) + (a.liste ? beschriftListe(a.liste, a.spalten || 2) : '')
    case 'beschriften':
      return `<div class="beschriften">${a.html}</div>` + (a.liste ? beschriftListe(a.liste, a.spalten || 3) : '')
    case 'versuch':
      return versuch(a)
    case 'schneidekarten':
      return schneidekarten(a)
    case 'meinungslinie':
      return meinungslinie(a)
    case 'dilemma':
      return dilemma(a)
    case 'mindmap':
      return mindmap(a)
    case 'frei':
      return mitIcons(a.html)
    case 'skala': {
      // Zahlenstrahl 0–10 je Zeile zum Einkreisen, Pole links und rechts
      const n = a.bis ?? 10
      return `<div class="skala">${a.pole ? `<div class="sk-pole"><span></span><span>${esc(a.pole[0])}</span><span>${esc(a.pole[1])}</span></div>` : ''}${a.zeilen.map((z: string) => `<div class="sk-z"><span class="sk-t">${inl(z)}</span><span class="sk-k">${Array.from({ length: n + 1 }, (_, i) => `<i>${i}</i>`).join('')}</span></div>`).join('')}</div>`
    }
    case 'pole': {
      // Bild-Skala zwischen zwei Polen (z. B. Mauer – Tor): je Zeile fünf Kreise zum Ankreuzen
      const st = a.stufen || 5
      return `<div class="pole">${`<div class="po-kopf"><span></span><span class="po-l">${icon(a.links.icon)}<b>${esc(a.links.t)}</b></span><span class="po-mitte">${(a.mitte || []).map((x: string) => `<em>${esc(x)}</em>`).join('')}</span><span class="po-r"><b>${esc(a.rechts.t)}</b>${icon(a.rechts.icon)}</span></div>`}${a.zeilen.map((z: string) => `<div class="po-z"><span class="po-t">${inl(z)}</span><span class="po-k">${Array.from({ length: st }, () => '<i></i>').join('')}</span></div>`).join('')}</div>`
    }
    case 'clip': {
      // Video mit QR-Code (nur geprüfte Links), dazu eine Beobachtungsfrage mit Schreiblinien
      return `<div class="clip"><div class="qr">${qr(a.url)}</div><div class="cl-t"><span class="cl-k">${icon('player-play')} Video · ${esc(a.kanal)} · ${esc(a.dauer)}</span><b>${inl(a.titel)}</b><div class="cl-f">${icon('eye')}<span>${inl(a.frage)}</span></div>${linien(a.zeilen || 2)}</div></div>`
    }
    default:
      throw new Error('Unbekannte Aufgabenart: ' + a.art)
  }
}

// Punkte je Aufgabe (Fiches-Vorbild 24.11.2026): „…… / n“ für Aufgaben mit zählbaren Antworten – zum Selbstkorrigieren
function punkteVon(a: any): number {
  const lu = (t: string) => (String(t).replace(/\\\[|\\\]/g, '').match(/\[[^\]|]*(?:\|\d+)?\]/g) || []).length
  switch (a.art) {
    case 'luecken': return a.saetze.reduce((n: number, x: string) => n + lu(x), 0)
    case 'tabelle': return a.zeilen.reduce((n: number, z: string[]) => n + z.filter((c) => /^\[.*\]$/.test(c)).length, 0)
    case 'mc': return a.fragen.length
    case 'rf': case 'wer': case 'abschreiben': return a.saetze.length
    case 'zuordnen': return a.links.length
    case 'ordnen': return a.teile.length
    case 'korrektur': return (String(a.text).match(/\{[^{}]*>[^{}]*\}/g) || []).length
    default: return 0
  }
}
// Kasten ohne Auftrag (kompakte Hefte) bekommt keine eigene Nummer
function nrFuer(a: any, k: Kontext): number { return AKTIV?.kompakt && a.art === 'frei' && !a.auftrag ? 0 : ++k.zaehler }

function aufgabe(a: Aufgabe, nr: number, klasse = ''): string {
  const lang = ['schreiben', 'fragen'].includes(a.art) && (a.zeilen || 0) > 12
  return `${a.neueSeite ? '<div class="neue-seite"></div>' : ''}<div class="aufgabe ${klasse} ${lang ? 'lang' : ''} ${a.art === 'schneidekarten' && !AKTIV?.kompakt ? 'ganz' : ''}">${nr || a.auftrag ? `<div class="kopf">${nr ? `<span class="nr">${nr}</span>` : ''}<span class="auftrag">${inl(a.auftrag || '')}</span>${a.stufe ? stufen(a.stufe) : ''}${AKTIV?.punkte && punkteVon(a) ? `<span class="pkt">…… / ${punkteVon(a)}</span>` : ''}</div>` : ''}${
    a.hilfe ? `<div class="hilfe">${inl(a.hilfe)}</div>` : ''}<div class="koerper">${aufgabeKoerper(a)}</div></div>`
}

// ---------------------------------------------------------------- Teile einer Lektion
const TEILE: Record<string, { name: Record<string, string>; icon: string }> = {
  start: { name: { de: 'Los geht’s', fr: 'C’est parti' }, icon: 'rocket' },
  lesen: { name: { de: 'Lesen', fr: 'Lire' }, icon: 'book' },
  hoeren: { name: { de: 'Hören', fr: 'Écouter' }, icon: 'headphones' },
  regel: { name: { de: 'Die Regel', fr: 'La règle' }, icon: 'bulb' },
  ueben: { name: { de: 'Üben', fr: 'S’entraîner' }, icon: 'pencil' },
  sprechen: { name: { de: 'Sprechen', fr: 'Parler' }, icon: 'messages' },
  schreiben: { name: { de: 'Schreiben', fr: 'Écrire' }, icon: 'writing' },
  check: { name: { de: 'Kurz-Check', fr: 'Mini-bilan' }, icon: 'checklist' },
  fit: { name: { de: 'Fit bleiben', fr: 'Rester en forme' }, icon: 'refresh' },
  wiederholung: { name: { de: 'Wiederholung', fr: 'Révision' }, icon: 'repeat' },
}
let AKTIV: any = null
function teilKopf(art: string, sp: string, was = ''): string {
  const t = TEILE[art], o = AKTIV?.teile?.[art]
  return `<div class="teil ${art}"><span class="ic">${icon(o?.icon || t.icon)}</span><h3>${o?.[sp] || t.name[sp]}</h3>${was ? `<span class="was">${inl(was)}</span>` : ''}</div>`
}

interface Kontext { modul: any; sp: string; nr: number; zaehler: number; spuren: any[] }

function audioKarte(code: string, art: 'lesen' | 'hoeren', titel: string, unter: string, klein = false): string {
  return `<div class="audio ${art} ${klein ? 'klein' : ''}"><div class="qr">${qr(HOER_BASIS + '?' + code)}</div><div><div class="t">${esc(titel)}</div><div class="s">${inl(unter)}</div><span class="code">🎧 ${esc(code)}</span></div></div>`
}

function lesenTeil(L: any, k: Kontext): string {
  const r = L.lesen, code = `${k.modul.kuerzel}-${String(k.nr).padStart(2, '0')}l`
  let text = ''
  if (r.art === 'profile') {
    text = r.profile.map((p: any) => `<div class="profil"><div class="kopf">${bild(p.bild)}</div><div><div class="name">${esc(p.name)}</div><p class="abs">${inl(p.text)}</p></div></div>`).join('')
  } else if (r.art === 'chat') {
    text = `<div class="chat">${r.nachrichten.map(([wer, t, seite]: [string, string, string]) => `<div class="msg ${seite || (wer === r.ich ? 'r' : 'l')}"><span class="von">${esc(wer)}</span>${inl(t)}</div>`).join('')}</div>`
  } else if (r.art === 'anleitung') {
    text = `<div class="material"><b>${k.sp === 'de' ? 'Du brauchst:' : 'Il te faut :'}</b> ${r.material.map((m: string) => `<span>${inl(m)}</span>`).join('')}</div><ol class="schritte">${r.schritte
      .map((x: any, i: number) => `<li><span class="sn">${i + 1}</span><span class="si">${icon(x.icon || 'point')}</span><span class="st">${inl(x.text)}</span></li>`).join('')}</ol>${(r.danach || []).map((p: string) => `<p class="abs">${inl(p)}</p>`).join('')}`
  } else if (r.art === 'bd') {
    // Roman-photo / BD : cases avec figures, légende du narrateur et bulles
    text = `<div class="bd${r.spalten === 3 ? ' drei' : ''}">${r.cases.map((c: any) => `<div class="case">${c.erz ? `<div class="cap">${inl(c.erz)}</div>` : ''}<div class="figs">${[].concat(c.bild || []).map((b: string) => bild(b)).join('')}</div><div class="bl">${(c.blasen || []).map(([w, t]: [string, string]) => `<p><b>${esc(w)}</b>${inl(t)}</p>`).join('')}</div>${c.nach ? `<div class="cap nach">${inl(c.nach)}</div>` : ''}</div>`).join('')}</div>`
  } else if (r.art === 'theater') {
    // scène de théâtre : nom en capitales, didascalies en italique
    text = `<div class="theater">${r.personen ? `<p class="pers">${inl(r.personen)}</p>` : ''}${r.zeilen.map(([w, t, rg]: [string, string, string]) => w ? `<p><span class="wer">${esc(w)}</span>${rg ? `<i class="rg">(${inl(rg)})</i> ` : ''}${inl(t)}</p>` : `<p class="regie">${inl(t)}</p>`).join('')}</div>`
  } else if (r.art === 'erklaerung') {
    // Mathe: Einstieg, Begriff, Erklärschritte mit Beispiel
    text = `${r.einstieg ? `<p class="abs">${inl(r.einstieg)}</p>` : ''}${r.def ? `<div class="def"><b>${inl(r.def.begriff)}</b> ${inl(r.def.text)}</div>` : ''}<ol class="erkl">${r.schritte.map((s: any) => `<li><b>${inl(s.titel)}</b> ${inl(s.text)}${s.beispiel ? `<div class="bsp"><span>Beispiel</span>${inl(s.beispiel)}</div>` : ''}</li>`).join('')}</ol>${r.bild ? `<div class="erkl-bild">${r.bild}</div>` : ''}`
  } else if (r.art === 'gedicht') {
    // poème / chanson : strophes, refrain en retrait
    text = `<div class="gedicht ${r.spalten ? 'zwei' : ''}">${r.autor ? `<p class="autor">${inl(r.autor)}</p>` : ''}${r.strophen.map((s: any) => { const z = Array.isArray(s) ? s : s.zeilen; return `<div class="strophe ${s.refrain ? 'refrain' : ''}">${s.refrain ? `<span class="rmark">Refrain</span>` : ''}${z.map((x: string) => `<p>${inl(x)}</p>`).join('')}</div>` }).join('')}</div>`
  } else if (r.art === 'dokumente') {
    text = `<div class="dokumente">${r.dokumente.map((d: any) => `<div class="dok ${d.stil || 'karte'}">${d.kopf ? `<div class="dk">${inl(d.kopf)}</div>` : ''}${d.text.map((z: string) => `<p>${inl(z)}</p>`).join('')}${d.gruss ? `<p class="gruss">${inl(d.gruss)}</p>` : ''}</div>`).join('')}</div>`
  } else {
    let n = 0
    text = r.absaetze.map((p: string) => p.startsWith('### ') ? `<h5 class="zw">${inl(p.slice(4))}</h5>` : `<p class="abs">${r.nummern === false ? '' : `<span class="n">${++n}</span>`}${inl(p)}</p>`).join('')
  }
  if (r.hinweis) text = `<div class="lese-hinweis">${icon('info-circle')}<span>${inl(r.hinweis)}</span></div>` + text
  if (r.info) text += `<div class="infobox"><b>${icon(r.info.icon || 'info-circle')}${inl(r.info.titel)}</b><ul>${r.info.punkte.map((x: string) => `<li>${inl(x)}</li>`).join('')}</ul></div>`
  if (r.bildHtml) text += `<div class="lese-bild">${r.bildHtml}</div>`
  // Hefte ohne Hörtexte: Die Wörter stehen VOR dem Text (Wörter klären, dann lesen) – das füllt auch die Auftaktseite sinnvoll
  const vorab = !!r.ohneAudio && !k.modul.kompakt
  const woerter = r.woerter?.length ? `<div class="woerter${vorab ? ' vorab' : ''}"><h5>${vorab ? (k.sp === 'de' ? 'Diese Wörter kommen im Text vor' : 'Les mots du texte') : k.sp === 'de' ? 'Wörter' : 'Mots'}</h5>${r.woerter.map(([a, b]: [string, string]) => `<div class="w"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>` : ''
  if (!r.ohneAudio) k.spuren.push({ code, art: 'lesen', lektion: k.nr, titel: r.titel, sprache: k.sp, stimme: r.stimme || 'w', teile: lesenSprechtext(r, k.sp) })
  let h = (vorab ? woerter : '') + '<div class="zusammen">' + teilKopf('lesen', k.sp, r.was || '')
  if (r.plan) h += `<div class="plan-gross">${plan(r.plan)}</div></div><div>`
  if (r.stadtplan) h += `<div class="plan-gross">${stadtplan(r.stadtplan)}</div></div><div>`
  h += `<div class="lesetext${r.ohneAudio ? ' breit' : ''}"><div class="blatt">${r.quelle ? `<div class="quelle">${esc(r.quelle)}</div>` : ''}<h4>${inl(r.titel)}</h4>${text}</div>${vorab ? '' : '<div class="rand">'}${r.ohneAudio ? '' : audioKarte(code, 'lesen', r.karte?.titel || (k.sp === 'de' ? 'Text anhören' : 'Écouter le texte'), r.karte?.unter || (k.sp === 'de' ? 'Hör zu und lies mit.' : 'Écoute et lis en même temps.'), true)}${vorab ? '' : woerter + '</div>'}</div></div>`
  for (const a of r.aufgaben || []) h += aufgabe(a, nrFuer(a, k), 'in-lesen')
  return h
}
function lesenSprechtext(r: any, sp = 'de'): { wer: string; text: string }[] {
  const t: { wer: string; text: string }[] = [{ wer: '', text: roh(r.titel) }]
  if (r.hinweis) t.push({ wer: '', text: roh(r.hinweis) })
  if (r.art === 'profile') for (const p of r.profile) t.push({ wer: p.stimme || '', text: roh(p.name) + '. ' + roh(p.text) })
  else if (r.art === 'chat') for (const [wer, x] of r.nachrichten) t.push({ wer: r.stimmen?.[wer] || '', text: roh(x) })
  else if (r.art === 'bd') for (const c of r.cases) { if (c.erz) t.push({ wer: r.erzaehler || '', text: roh(c.erz) }); for (const [w, x] of c.blasen || []) t.push({ wer: r.stimmen?.[w] || '', text: roh(x) }) }
  else if (r.art === 'theater') for (const [w, x] of r.zeilen) { if (w) t.push({ wer: r.stimmen?.[w] || '', text: roh(x) }); else if (r.erzaehler) t.push({ wer: r.erzaehler, text: roh(x) }) }
  else if (r.art === 'erklaerung') { if (r.einstieg) t.push({ wer: '', text: roh(r.einstieg) }); if (r.def) t.push({ wer: '', text: roh(r.def.begriff).replace(/[.:]?$/, '. ') + roh(r.def.text) }); r.schritte.forEach((s: any, i: number) => t.push({ wer: '', text: `${i + 1}. ${roh(s.titel).replace(/[.:]?$/, '.')} ${roh(s.text)}${s.beispiel ? ' Beispiel: ' + roh(s.beispiel) : ''}` })) }
  else if (r.art === 'gedicht') for (const s of r.strophen) { const z: string[] = Array.isArray(s) ? s : s.zeilen; t.push({ wer: '', text: z.map((x) => roh(x).trim()).map((x) => (/[.!?,;:…»]$/.test(x) ? x : x + ',')).join(' ').replace(/,$/, '.') }) }
  else if (r.art === 'anleitung') { t.push({ wer: '', text: (r.materialSprech || (sp === 'fr' ? 'Il te faut : ' : 'Du brauchst: ')) + r.material.map(roh).join(', ') + '.' }); r.schritte.forEach((x: any, i: number) => t.push({ wer: '', text: `${sp === 'fr' ? 'Étape' : 'Schritt'} ${i + 1}: ${roh(x.text)}` })); for (const p of r.danach || []) t.push({ wer: '', text: roh(p) }) }
  else if (r.art === 'dokumente') for (const d of r.dokumente) t.push({ wer: d.stimme || '', text: [d.kopf, ...d.text, d.gruss].filter(Boolean).map((z: string) => roh(z).trim()).map((z: string) => (/[.!?:,…“”"]$/.test(z) ? z : z + '.')).join(' ') })
  else for (const p of r.absaetze) t.push({ wer: '', text: p.startsWith('### ') ? roh(p.slice(4)).replace(/[.:!?]?$/, '.') : roh(p) })
  if (r.info) t.push({ wer: '', text: roh(r.info.titel).replace(/[.:!?]?$/, ': ') + r.info.punkte.map((x: string) => roh(x).replace(/[.!?]?$/, '.')).join(' ') })
  return t
}

// Ohne Audio (Mathe, Sachfächer – Auftrag 23.11.2026): dieselbe Szene, aber das Gespräch steht gedruckt im Heft.
function szeneTeil(L: any, k: Kontext): string {
  const r = L.hoeren, de = k.sp === 'de'
  let h = (r.neueSeite ? '<div class="neue-seite"></div>' : '') + '<div class="zusammen">' + teilKopf('hoeren', k.sp, r.was || '')
  h += `<div class="hoerkarte ohne"><div class="szene"><div class="wo">${esc(r.wo || '')}</div><h4>${inl(r.titel)}</h4><p>${inl(r.situation)}</p>${r.bild ? `<div class="bild">${r.bild.map(bild).join('')}</div>` : ''}</div></div>`
  const block = (s: string, name: string) => (r[s] || []).map((a: any, i: number) => (i === 0 ? `<div class="zusammen"><div class="schritt">${name}</div>` : '') + aufgabe(a, nrFuer(a, k), a.art === 'sprechen' ? 'in-sprechen' : 'in-hoeren') + (i === 0 ? '</div>' : '')).join('')
  if (r.vor?.length) h += '</div>' + block('vor', de ? 'Vor dem Lesen' : 'Avant la lecture') + '<div class="zusammen">'
  h += `<div class="gespraech"><div class="dialog">${r.text.map(([wer, t]: [string, string]) => `<span class="wer">${esc(wer)}</span><span>${inl(t)}</span>`).join('')}</div></div></div>`
  h += block('beim', de ? 'Beim Lesen' : 'Pendant la lecture') + block('nach', de ? 'Nach dem Lesen' : 'Après la lecture')
  return h
}

function hoerenTeil(L: any, k: Kontext): string {
  if (L.hoeren.lesen) return szeneTeil(L, k)
  const r = L.hoeren, code = `${k.modul.kuerzel}-${String(k.nr).padStart(2, '0')}h`
  k.spuren.push({ code, art: 'hoeren', lektion: k.nr, titel: r.titel, sprache: k.sp, sprecher: r.sprecher, teile: r.text.map(([wer, t]: [string, string]) => ({ wer, text: t })) })
  let h = (r.neueSeite ? '<div class="neue-seite"></div>' : '') + '<div class="zusammen">' + teilKopf('hoeren', k.sp, r.was || '')
  h += `<div class="hoerkarte"><div class="szene"><div class="wo">${esc(r.wo || '')}</div><h4>${inl(r.titel)}</h4><p>${inl(r.situation)}</p>${r.bild ? `<div class="bild">${r.bild.map(bild).join('')}</div>` : ''}</div>${audioKarte(code, 'hoeren', k.sp === 'de' ? 'Scanne den Code' : 'Scanne le code', k.sp === 'de' ? (r.wieOft || 'Du hörst den Text zweimal.') : (r.wieOft || 'Tu écoutes deux fois.'))}</div></div>`
  const schritte: [string, string][] = k.sp === 'de' ? [['vor', 'Vor dem Hören'], ['beim', 'Beim Hören'], ['nach', 'Nach dem Hören']] : [['vor', 'Avant l’écoute'], ['beim', 'Pendant l’écoute'], ['nach', 'Après l’écoute']]
  for (const [s, name] of schritte) {
    if (!r[s]?.length) continue
    r[s].forEach((a: any, i: number) => { h += (i === 0 ? `<div class="zusammen"><div class="schritt">${name}</div>` : '') + aufgabe(a, nrFuer(a, k), a.art === 'sprechen' ? 'in-sprechen' : 'in-hoeren') + (i === 0 ? '</div>' : '') })
  }
  h += `<div class="transkript nur-loesung"><h5>${k.sp === 'de' ? 'Hörtext' : 'Transcription'} ${esc(code)}</h5><div class="dialog">${r.text.map(([wer, t]: [string, string]) => `<span class="wer">${esc(wer)}</span><span>${esc(t)}</span>`).join('')}</div></div>`
  return h
}

function regelReihen(r: any, flach = false): string[] {
  const ic: Record<string, string> = { merke: 'bulb', achtung: 'alert-triangle', tipp: 'sparkles', beispiel: 'pencil' }
  const liste = (x: any) => { const t = x.nummern ? 'ol' : 'ul'; return `<${t}${x.nummern ? ' class="nummern"' : ''}>${x.punkte.map((p: string) => `<li>${inl(p)}</li>`).join('')}</${t}>` }
  const kasten = (x: any) => `<div class="merke ${x.art || ''}"><h4>${icon(ic[x.art || 'merke'])}${inl(x.titel)}</h4>${x.vor ? `<p class="vor">${inl(x.vor)}</p>` : ''}${x.punkte ? liste(x) : ''}${
    x.tabelle ? `<table class="formen"><tr>${x.tabelle.kopf.map((c: string) => `<th>${esc(c)}</th>`).join('')}</tr>${x.tabelle.zeilen.map((z: string[]) => `<tr>${z.map((c) => `<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</table>` : ''}${x.text ? `<p style="margin-top:2mm">${inl(x.text)}</p>` : ''}</div>`
  if (flach) return [`<div class="regelkasten">${r.reihen.flat().map(kasten).join('')}</div>`]   // Aide-mémoire: alle Kästen in einem Raster
  return r.reihen.map((reihe: any[]) => `<div class="regelkasten ${reihe.length === 1 ? 'eins' : ''}">${reihe.map(kasten).join('')}</div>`)
}
function regelTeil(L: any, k: Kontext): string {
  const r = L.regel
  let h = '<div class="zusammen">' + teilKopf('regel', k.sp, r.was || '')
  regelReihen(r).forEach((x, i) => { h += x + (i === 0 ? '</div>' : '') })
  return h
}

function checkTeil(L: any, k: Kontext): string {
  const smile = (n: string) => icon(n)
  const kopf = k.modul.checkKopf || (k.sp === 'de' ? ['Das kann ich …', 'sicher', 'geht so', 'noch nicht'] : ['Je sais …', 'sûr', 'à peu près', 'pas encore'])
  return '<div class="zusammen">' + teilKopf('check', k.sp) + `<div class="check"><div class="z kopf"><div style="text-align:left;padding-left:4mm">${kopf[0]}</div><div>${kopf[1]}</div><div>${kopf[2]}</div><div>${kopf[3]}</div></div>${L.check
    .map((c: string) => `<div class="z"><div>${inl(c)}</div><div class="s" style="color:#2f8a4c">${smile('mood-happy')}</div><div class="s" style="color:#c98a06">${smile('mood-empty')}</div><div class="s" style="color:#d0577b">${smile('mood-sad')}</div></div>`)
    .join('')}</div></div>`
}

// Mein Parcours (Fiches-Vorbild 24.11.2026): welche Übungen in „Üben“ und „Schreiben“ für Basis, Standard und Plus.
// Die Nummern stehen vorab fest (Zähler läuft je Lektion weiter); Stufe fehlt = mittel.
function parcours(L: any, k: Kontext): string {
  const liste = [...(L.ueben || []), ...(L.sprechen || []), ...(L.schreiben || [])].map((a: any, i: number) => ({ nr: k.zaehler + 1 + i, s: a.stufe || 2 }))
  if (liste.length < 3) return ''
  const n = (f: (x: any) => boolean) => liste.filter(f).map((x) => x.nr)
  let basis = n((x) => x.s === 1), extra = n((x) => x.s === 2).slice(0, 1)
  if (!basis.length) { basis = extra; extra = [] }
  const standard = n((x) => x.s <= 2), plus = n((x) => x.s >= 2)
  const fr = k.sp !== 'de'
  const z = (a: number[]) => a.join(', ')
  return `<div class="parcours"><div class="pc-t">${icon('route')}<b>${fr ? 'Mon parcours' : 'Mein Weg'}</b><span>${fr ? 'Je fais les exercices de mon parcours.' : 'Ich mache die Übungen meines Wegs.'}</span></div>` +
    `<div class="pc-wege"><span class="pc b">${stufen(1)}<b>${fr ? 'Base' : 'Basis'}</b> ${z(basis)}${extra.length ? ` (+ ${z(extra)})` : ''}</span><span class="pc s">${stufen(2)}<b>Standard</b> ${z(standard)}</span><span class="pc p">${stufen(3)}<b>Plus</b> ${z(plus)}</span></div>` +
    `<div class="pc-hilfe">${icon('help-circle')}${fr ? 'Bloqué ? Relis d’abord « La règle ». Puis je corrige avec le cahier des solutions, au stylo vert.' : 'Hängst du fest? Lies zuerst „Die Regel“. Dann verbesserst du mit dem Lösungsheft, mit grünem Stift.'}</div></div>`
}

function lektion(L: any, k: Kontext): string {
  const m = k.modul, sp = k.sp
  let h = `<section class="lektion" id="l${k.nr}"><span class="marke-seite">§§L${k.nr}§§</span>`
  h += m.kompakt ? `<div class="seitenkopf"><span class="marke">${esc(m.deckH1)}</span><span>${esc(m.fach[sp])} · ${esc(m.titel[sp])}</span></div>` : `<div class="seitenkopf"><span class="marke">${sp === 'de' ? 'Lektion' : 'Leçon'} ${k.nr}</span><span>${esc(m.fach[sp])} · ${sp === 'de' ? 'Modul' : 'Module'} ${m.nr} · ${esc(m.titel[sp])}</span></div>`
  h += `<div class="auftakt"><div class="gross">${m.kompakt ? esc(m.nrText || '') : k.nr}</div><div class="text"><div class="nr">${m.kompakt ? '' : (sp === 'de' ? 'Lektion' : 'Leçon') + ' ' + k.nr + ' · '}${esc(L.thema)}</div><h2${m.kompakt && L.titel.length > 32 ? ' class="lang"' : ''}>${inl(L.titel)}</h2><div class="unter">${inl(L.untertitel)}</div><div class="ziel"><b>${sp === 'de' ? 'Mein Ziel:' : 'Mon but :'}</b><span>${inl(L.ziel[sp])}<span class="fr">${inl(L.ziel[sp === 'de' ? 'fr' : 'de'])}</span></span></div></div>${
    L.bild ? `<div class="bild">${L.bild.map(bild).join('')}</div>` : ''}</div>`
  const block = (kopf: string, liste: any[], klasse?: string) => liste.map((a: any, i: number) => (i === 0 ? (a.neueSeite ? '<div class="neue-seite"></div>' : '') + '<div class="zusammen">' + kopf : '') + aufgabe(i === 0 && a.neueSeite ? { ...a, neueSeite: false } : a, nrFuer(a, k), klasse) + (i === 0 ? '</div>' : '')).join('')
  if (L.start) h += block(teilKopf('start', sp, L.start.was || ''), L.start.aufgaben)
  // Mathe: Aufgaben aus früheren Lektionen (verteilte Wiederholung)
  if (L.fit?.length) h += block(teilKopf('fit', sp, L.fitWas || ''), L.fit)
  if (L.lesen) h += lesenTeil(L, k)
  if (L.hoeren) h += hoerenTeil(L, k)
  if (L.regel) h += (L.regel.neueSeite ? '<div class="neue-seite"></div>' : '') + regelTeil(L, k)
  if (L.ueben?.length) h += block(teilKopf('ueben', sp) + (m.parcours ? parcours(L, k) : ''), L.ueben)
  if (L.sprechen?.length) h += block(teilKopf('sprechen', sp), L.sprechen, 'in-sprechen')
  const zusammenEnde = m.checkMitSchreiben && L.schreiben?.length && L.check?.length
  if (zusammenEnde) h += '<div class="zusammen">'
  if (L.schreiben?.length) h += (L.schreibenNeueSeite ? '<div class="neue-seite"></div>' : '') + block(teilKopf('schreiben', sp), L.schreiben, 'in-schreiben')
  if (L.check?.length) h += checkTeil(L, k)
  if (L.nachCheck?.length) h += L.nachCheck.map((a: any) => aufgabe(a, nrFuer(a, k))).join('')   // z. B. Logbuch ganz am Ende
  if (zusammenEnde) h += '</div>'
  // Mathe: am Ende eines Themas gemischte Aufgaben aus allen Lektionen des Themas
  if (L.wiederholung?.length) h += '<div class="neue-seite"></div>' + block(teilKopf('wiederholung', sp, L.wiederholungWas || ''), L.wiederholung)
  return h + '</section>'
}

// ---------------------------------------------------------------- Deckblatt, Inhalt, Anhang
function deckblatt(m: any, sp: string, loesungen: boolean, L: any[]): string {
  const figuren = (m.deckbild || ['sami:froh:stehen', 'lina:froh:stehen', 'noah:froh:stehen']).map(bild).join('')
  const blasen = (m.blasen || []).map((b: any) => `<div class="blase" style="left:${b.x}mm;top:${b.y}mm">${esc(b.t)}</div>`).join('')
  const medien = m.medien || (sp === 'de'
    ? [['book', 'var(--lesen)', 'Lesen', 'Texte aus dem Alltag'], ['headphones', 'var(--hoeren)', 'Hören', 'QR-Code scannen'], ['bulb', 'var(--regel)', 'Regeln', 'kurz und klar'], ['writing', 'var(--schreiben)', 'Schreiben', 'mit viel Platz']]
    : [['book', 'var(--lesen)', 'Lire', 'des textes du quotidien'], ['headphones', 'var(--hoeren)', 'Écouter', 'scanner le code QR'], ['bulb', 'var(--regel)', 'Règles', 'courtes et claires'], ['writing', 'var(--schreiben)', 'Écrire', 'avec beaucoup de place']])
  return `<section class="deckblatt"><svg class="muster" width="210mm" height="210mm" viewBox="0 0 210 210">${Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 37) % 210}" cy="${(i * 53) % 190}" r="${8 + (i % 4) * 6}" fill="none" stroke="#fff" stroke-width="1.4"/>`).join('')}</svg>
  <div class="oben"><div class="fachzeile">${esc(m.fach[sp])} · ${esc(m.klasse)} · ${m.niveau}${loesungen ? ` · <span style="background:#fff;color:var(--f);padding:0.6mm 2mm;border-radius:1mm">${sp === 'de' ? 'Lösungen' : 'Solutions'}</span>` : ''}</div><h1${m.kompakt && String(m.deckH1 || '').length > 12 ? ' class="lang"' : ''}>${m.deckH1 || (sp === 'de' ? 'Modul' : 'Module') + ' ' + m.nr}</h1><div class="titel">${esc(m.titel[sp])}</div><div class="unter">${esc(m.untertitel[sp])}</div></div>
  <div class="figuren">${figuren}</div>${blasen}
  <div class="unten${m.deckUnten ? ' eigen' : ''}">${m.deckUnten ? mitIcons(m.deckUnten) : `<h3>${sp === 'de' ? 'So lernst du mit diesem Heft' : 'Comment apprendre avec ce cahier'}</h3><div class="medien">${medien.map(([i, f, t, s]) => `<div class="medium"><span class="ic" style="background:${f}">${icon(i)}</span><b>${t}</b>${s}</div>`).join('')}</div>`}
  <div class="name">${(m.namensfelder || [sp === 'de' ? 'Name' : 'Nom', sp === 'de' ? 'Klasse' : 'Classe', sp === 'de' ? 'Schuljahr' : 'Année scolaire']).map((x: string) => `<div>${esc(x)}</div>`).join('')}</div>${m.kompakt && !m.deckUnten ? `<p class="copy">${esc(URHEBER.de)} · Alle Personen und Szenen sind erfunden. Zeichnungen: Open Peeps (Pablo Stanley, CC0), Tabler Icons (MIT). Stand: ${esc(m.stand || '')}.</p>` : ''}</div></section>`
}

function inhalt(m: any, sp: string, L: any[], seiten: Record<string, number>): string {
  let h = `<section class="inhalt"><div class="seitenkopf"><span class="marke">${sp === 'de' ? 'Modul' : 'Module'} ${m.nr}</span><span>${esc(m.fach[sp])} · ${esc(m.titel[sp])}</span></div><h2>${sp === 'de' ? 'Inhalt' : 'Sommaire'}</h2>`
  let i = 0
  for (const t of m.themen) {
    h += `<div class="thema">${icon(t.icon || 'bookmark')}${esc(t.titel[sp])}</div>`
    for (let j = 0; j < t.lektionen; j++) {
      const l = L[i++], nr = i
      const med = [l.lesen && ['book', 'var(--lesen)'], l.hoeren && [m.teile?.hoeren?.icon || 'headphones', 'var(--hoeren)'], l.schreiben && ['writing', 'var(--schreiben)']].filter(Boolean) as string[][]
      h += `<div class="zeile"><span class="nr">${nr}</span><span><span class="t">${inl(l.titel)}</span><span class="medien">${med.map(([ic, f]) => `<span style="background:${f}">${icon(ic)}</span>`).join('')}</span><span class="z">${inl(l.ziel[sp === 'de' ? 'de' : 'fr'])}</span></span><span class="s">${seiten['L' + nr] || ''}</span></div>`
    }
  }
  h += `<div class="zeile" style="margin-top:2mm"><span class="nr" style="background:var(--leise)">A</span><span><span class="t">${sp === 'de' ? 'Wörterliste Deutsch – Französisch' : 'Liste de mots'}</span></span><span class="s">${seiten.A || ''}</span></div>`
  h += `<div class="zeile"><span class="nr" style="background:var(--leise)">B</span><span><span class="t">${sp === 'de' ? 'Mein Lernstand' : 'Où j’en suis'}</span></span><span class="s">${seiten.B || ''}</span></div>`
  if (m.aideMemoire) h += `<div class="zeile"><span class="nr" style="background:var(--leise)">C</span><span><span class="t">${sp === 'de' ? 'Mein Merkheft – alle Regeln' : 'Mon aide-mémoire – toutes les règles'}</span></span><span class="s">${seiten.C || ''}</span></div>`
  h += `<div class="anleitung"><h3>${sp === 'de' ? 'So arbeitest du mit dem Heft' : 'Comment travailler avec ce cahier'}</h3><ul>${(m.anleitung || []).map((x: string) => `<li>${inl(x)}</li>`).join('')}</ul></div></section>`
  return h
}

// Aide-mémoire (Fiches-Vorbild 24.11.2026): alle Regelkästen des Moduls auf wenigen Seiten – herausnehmen und im Dossier aufbewahren
function aideMemoire(m: any, sp: string, L: any[]): string {
  let h = `<section class="anhang lektion aide"><span class="marke-seite">§§C§§</span><div class="seitenkopf"><span class="marke">${sp === 'de' ? 'Anhang' : 'Annexe'} C</span><span>${esc(m.fach[sp])} · ${sp === 'de' ? 'Modul' : 'Module'} ${m.nr}</span></div><h2>${sp === 'de' ? 'Mein Merkheft' : 'Mon aide-mémoire'}</h2><p class="klein" style="margin-bottom:3mm">${sp === 'de' ? 'Alle Regeln dieses Moduls. Trenne die Seiten heraus und lege sie in deinen Ordner.' : 'Toutes les règles de ce module. Détache ces pages et garde-les dans ton classeur.'}</p>`
  L.forEach((l, i) => {
    if (!l.regel) return
    h += `<div class="aide-l"><div class="aide-t"><span>${i + 1}</span>${inl(l.titel)}</div>${regelReihen(l.regel, true).join('')}</div>`
  })
  return h + '</section>'
}

function anhang(m: any, sp: string, L: any[]): string {
  let h = `<section class="anhang lektion"><span class="marke-seite">§§A§§</span><div class="seitenkopf"><span class="marke">${sp === 'de' ? 'Anhang' : 'Annexe'} A</span><span>${esc(m.fach[sp])} · ${sp === 'de' ? 'Modul' : 'Module'} ${m.nr}</span></div><h2>${sp === 'de' ? 'Wörterliste' : 'Liste de mots'}</h2><p class="klein" style="margin-bottom:4mm">${sp === 'de' ? 'Alle neuen Wörter aus den Lesetexten, nach Lektionen. Decke eine Spalte ab und teste dich selbst.' : 'Tous les mots nouveaux, par leçon. Cache une colonne et teste-toi.'}</p><div class="zweispaltig"><table class="wortliste">`
  L.forEach((l, i) => {
    const w = [...(l.lesen?.woerter || []), ...(l.wortschatz || [])]
    if (!w.length) return
    h += `<tr class="th"><td colspan="2">${i + 1} · ${inl(l.titel)}</td></tr>` + w.map(([a, b]: [string, string]) => `<tr><td>${esc(a)}</td><td class="fr">${esc(b)}</td></tr>`).join('')
  })
  h += '</table></div></section>'
  h += `<section class="anhang lektion"><span class="marke-seite">§§B§§</span><div class="seitenkopf"><span class="marke">${sp === 'de' ? 'Anhang' : 'Annexe'} B</span><span>${esc(m.fach[sp])} · ${sp === 'de' ? 'Modul' : 'Module'} ${m.nr}</span></div><h2>${sp === 'de' ? 'Mein Lernstand' : 'Où j’en suis'}</h2><p class="klein" style="margin-bottom:4mm">${sp === 'de' ? 'Male am Ende jeder Lektion aus: grün = sicher, gelb = geht so, rot = noch nicht. Was rot ist, übst du noch einmal.' : 'Colorie à la fin de chaque leçon : vert = sûr, jaune = à peu près, rouge = pas encore.'}</p>`
  L.forEach((l, i) => { h += `<div style="margin:3mm 0 1.5mm;font-family:Lexend;font-weight:700;color:var(--f)">${i + 1} · ${inl(l.titel)}</div>` + `<div class="check">${(l.check || []).map((c: string) => `<div class="z" style="grid-template-columns:1fr 12mm 12mm 12mm"><div style="font-size:11pt;padding:1.6mm 3mm">${inl(c)}</div><div class="s"><span class="kaestchen" style="border-color:#2f8a4c"></span></div><div class="s"><span class="kaestchen" style="border-color:#c98a06"></span></div><div class="s"><span class="kaestchen" style="border-color:#d0577b"></span></div></div>`).join('')}</div>` })
  h += `<p class="klein" style="margin-top:8mm">${esc(URHEBER[sp as 'de' | 'fr'] || '')} · ${sp === 'de' ? 'Alle Texte und Aufgaben sind selbst geschrieben; Personen sind ausgedacht. ' + (m.ohneAudio ? '' : 'Stimmen der Hörtexte: Piper (Thorsten, Kerstin – CC0; MLS – CC BY 4.0; SIWIS – CC BY 4.0; UPMC – CC BY-SA 4.0). ') + 'Schrift: Atkinson Hyperlegible, Lexend (SIL OFL). Figuren: Open Peeps (CC0). Piktogramme: Tabler Icons (MIT).' + (m.quellen ? ' ' + m.quellen : '') : 'Textes et exercices originaux ; personnages inventés. Voix : Piper (CC0 / CC BY 4.0 / CC BY-SA 4.0). Polices : Atkinson Hyperlegible, Lexend (SIL OFL). Figures : Open Peeps (CC0). Pictogrammes : Tabler Icons (MIT).'}</p></section>`
  return h
}

// ---------------------------------------------------------------- Seiten für die Bezugsperson (kompakte Hefte)
function begleitung(m: any): string {
  const b = m.begleitung, liste = (x: string[]) => `<ul>${x.map((p) => `<li>${inl(p)}</li>`).join('')}</ul>`
  const karte = (titel: string, ic: string, inhalt: string, klasse = '') => `<div class="bg-karte ${klasse}"><h4>${icon(ic)}${esc(titel)}</h4>${inhalt}</div>`
  let h = `<section class="begleitung lektion"><div class="seitenkopf"><span class="marke">Für die Bezugsperson</span><span>${esc(m.fuss || '')}</span></div><h2>So läuft die Stunde</h2>`
  h += `<div class="bg-fakten">${b.fakten.map(([t, x]: [string, string]) => `<div><span>${esc(t)}</span><b>${inl(x)}</b></div>`).join('')}</div>`
  h += `<div class="bg-zwei">${karte('Wann dieses Heft passt', 'target-arrow', liste(b.wann))}${karte('Ziel der Stunde', 'flag', `<p>${inl(b.ziel)}</p>${b.anschluss ? `<p class="klein"><b>Anschluss:</b> ${inl(b.anschluss)}</p>` : ''}`)}</div>`
  h += karte('Ablauf', 'clock', `<table class="bg-ablauf">${b.ablauf.map(([z, t]: [string, string]) => `<tr><td>${esc(z)} Min.</td><td>${inl(t)}</td></tr>`).join('')}</table>`)
  h += `<div class="bg-zwei">${karte('Haltung', 'heart-handshake', liste(b.haltung))}${karte('Hinweise zu den Seiten', 'notes', liste(b.hinweise))}</div>`
  h += karte('Achtung', 'alert-triangle', `<p>${inl(b.achtung)}</p>`, 'achtung')
  if (m.quiz?.length) h += karte('Quiz – mündlich, in der Toolbox oder mit Kahoot', 'help-circle', `<table class="bg-quiz"><tr><th>Frage</th><th>richtig</th><th>warum</th></tr>${m.quiz.map((q: any) => `<tr><td>${inl(q.f)}</td><td><b>${esc(q.o[q.r])}</b></td><td>${inl(q.warum || '')}</td></tr>`).join('')}</table>`, 'quiz')
  if (b.videos?.length) h += karte('Videos (Links geprüft)', 'player-play', `<table class="bg-quiz">${b.videos.map((v: any) => `<tr><td><b>${esc(v.fuer)}</b></td><td>${esc(v.titel)} – ${esc(v.kanal)}, ${esc(v.dauer)}${v.notiz ? `<div class="klein">${inl(v.notiz)}</div>` : ''}</td><td class="klein">${esc(v.url.replace(/^https:\/\/(www\.)?/, ''))}</td></tr>`).join('')}</table>`)
  h += karte('Fachlicher Hintergrund in Kürze', 'school', `<p>${inl(b.hintergrund)}</p><p class="klein">${inl(b.quellen)}</p>`)
  return h + '</section>'
}

// ---------------------------------------------------------------- SOLO AKTION: eine Aktion je Seite
function aktionSeite(m: any, a: any, nr: string, label: string): string {
  const chip = (ic: string, t: string) => (t ? `<span>${icon(ic)}${esc(t)}</span>` : '')
  return `<section class="ak-seite"><div class="seitenkopf"><span class="marke">${esc(m.deckH1)}</span><span>${esc(m.fach.de)} · ${esc(m.titel.de)}</span></div>
  <div class="ak-kopf"><div class="ak-nr">${esc(nr)}</div><div class="ak-ti"><div class="ak-label">${esc(label)}</div><h2>${inl(a.titel)}</h2><div class="ak-chips">${chip('clock', a.zeit)}${chip('users', a.wer)}${chip('backpack', a.material)}</div></div><div class="ak-ic">${icon(a.icon)}</div></div>
  <div class="ak-schritte"><ol>${a.schritte.map((x: string) => `<li><span>${inl(x)}</span></li>`).join('')}</ol>${a.bild ? `<div class="fig">${bild(a.bild)}</div>` : ''}</div>
  <div class="ak-zonen">${a.zonen.map((z: any) => aufgabe(z, 0)).join('')}</div>
  <div class="ak-unten"><div class="ak-aha"><b class="lab">Merk dir</b><div>${inl(a.aha)}</div></div><div class="ak-ok"><span><i></i>gemacht</span><span>War:<i></i>lahm<i></i>okay<i></i>gut</span></div></div></section>`
}

function aktionBegleitung(m: any): string {
  const b = m.begleitungAktion, liste = (x: string[]) => `<ul>${x.map((p) => `<li>${inl(p)}</li>`).join('')}</ul>`
  const karte = (titel: string, ic: string, inhalt: string, klasse = '') => `<div class="bg-karte ${klasse}"><h4>${icon(ic)}${esc(titel)}</h4>${inhalt}</div>`
  const alle = [...m.aktionen, m.woche]
  let h = `<section class="begleitung lektion"><div class="seitenkopf"><span class="marke">Für die Bezugsperson</span><span>${esc(m.fuss || '')}</span></div><h2>So nutzen Sie das Aktions-Heft</h2>`
  h += `<div class="bg-fakten">${[['Für wen', '12–17 Jahre, auch mit Förderbedarf'], ['Dauer', '10–15 Min. je Aktion'], ['Tempo', '1–2 Aktionen je Bezugszeit'], ['Material', b.material]].map(([t, x]) => `<div><span>${esc(t)}</span><b>${inl(x)}</b></div>`).join('')}</div>`
  h += `<div class="bg-zwei">${karte('So geht es', 'list-check', liste(['Der Jugendliche wählt auf dem Deckblatt, womit er anfängt. Die Reihenfolge ist frei.', '**Sie machen jede Aktion selbst mit** – mit eigenen, ehrlichen Werten.', '„Weiter“ beendet eine Aktion ohne Erklärung.', '„Merk dir“ einmal laut lesen. Nicht erklären, nicht nachfragen, ob es verstanden ist.', 'Eine Aktion darf wiederholt werden. Zweimal dieselbe ist besser als acht halbe.']))}${karte('Bei Förderbedarf', 'heart-handshake', liste(['Die Schritte **vorlesen und vormachen**. Immer nur einen Schritt; die anderen abdecken.', 'Zeigen, sagen oder zeichnen zählt wie schreiben. Sie tragen ein, wenn der Jugendliche das möchte.', 'Eine Aktion pro Stunde reicht. Lieber kurz und fertig als lang und abgebrochen.', 'Unbekannte Wörter an einem eigenen Beispiel zeigen, nicht umschreiben.']))}</div>`
  h += karte('Achtung', 'alert-triangle', `<p>${inl(b.achtung)}</p>`, 'achtung')
  h += karte('Die Aktionen im Überblick', 'map-2', `<table class="bg-quiz"><colgroup><col style="width:6%"><col style="width:22%"><col style="width:32%"><col style="width:40%"></colgroup><tr><th>Nr.</th><th>Aktion</th><th>Ziel</th><th>Ihr Teil</th></tr>${alle.map((a: any, i: number) => `<tr><td><b>${i < m.aktionen.length ? i + 1 : '+'}</b></td><td><b>${inl(a.titel)}</b><div class="klein">${esc(a.zeit)} · ${esc(a.material || 'kein Material')}</div></td><td>${inl(a.ziel)}</td><td>${inl(a.tipp)}</td></tr>`).join('')}</table><p class="klein" style="margin-top:2mm">${inl(b.mehr)}</p><p class="klein">${esc(URHEBER.de)} · Alle Personen und Szenen sind erfunden. Zeichnungen: Open Peeps (Pablo Stanley, CC0), Tabler Icons (MIT). Stand: ${esc(m.stand || '')}.</p>`, 'quiz neu')
  return h + '</section>'
}

// ---------------------------------------------------------------- Programm: Überblick und Modul-Bilan
// Die VP-Programme (ALLUX, FRANC, EDUPH …) verlangen: zu Beginn jedes Moduls bekommen Schülerin/Schüler und Eltern eine
// kurze Übersicht der Kompetenzen; bewertet wird in allen Bereichen, angekündigt und vorher festgelegt (Auftrag 26.11.2026).
// m.apercu = { intro, bereiche: [{ kurz, name, punkte: [...] }], bewertung: [...], unterschrift }
// m.bilan  = { intro, situationen: [{ kurz, name, aufgabe, punkte }], regel }
function apercu(m: any, sp: string): string {
  const a = m.apercu; if (!a) return ''
  const de = sp === 'de'
  let h = `<section class="apercu lektion"><div class="seitenkopf"><span class="marke">${de ? 'Modul' : 'Module'} ${m.nr}</span><span>${esc(m.fach[sp])} · ${esc(m.titel[sp])}</span></div>`
  h += `<h2>${esc(a.titel || (de ? 'Das lerne ich in diesem Modul' : 'Aperçu des compétences'))}</h2>`
  if (a.intro) h += `<p class="ap-intro">${inl(a.intro)}</p>`
  h += `<div class="ap-bereiche">${a.bereiche.map((b: any) => `<div class="ap-bereich"><div class="ap-kopf"><b>${esc(b.kurz || '')}</b><span>${esc(b.name)}</span></div><div class="ap-z ap-zk"><div></div><div>${de ? 'Start' : 'Début'}</div><div>${de ? 'Ende' : 'Fin'}</div></div>${b.punkte.map((p: string) => `<div class="ap-z"><div>${inl(p)}</div><div class="ap-k"></div><div class="ap-k"></div></div>`).join('')}</div>`).join('')}</div>`
  h += `<p class="klein ap-leg">${de ? 'Kreuze am Anfang und am Ende des Moduls an: ✓ kann ich · ~ geht so · ✗ noch nicht.' : 'Coche au début et à la fin du module : ✓ je sais faire · ~ à peu près · ✗ pas encore.'}</p>`
  if (a.bewertung?.length) h += `<div class="ap-bewertung"><b>${de ? 'So wird bewertet' : 'Comment je suis évalué(e)'}</b><ul>${a.bewertung.map((x: string) => `<li>${inl(x)}</li>`).join('')}</ul></div>`
  if (a.unterschrift) h += `<div class="ap-unterschrift">${(de ? ['Schülerin / Schüler', 'Eltern', 'Lehrperson'] : ['Élève', 'Parents', 'Enseignant(e)']).map((x) => `<div><span></span>${x}</div>`).join('')}</div>`
  return h + '</section>'
}
// ALLUX: Luxemburgisch ist nicht modular – mindestens zwei Texte pro Trimester lesen, erklären, besprechen (Programm ALLUX, S. 29).
// Keine Texte aus dem Lehrwerk abdrucken: nur das Lese-Protokoll und Gesprächsanlässe.
function lbSeite(m: any): string {
  if (!m.lb) return ''
  const zeilen = [1, 1, 2, 2, 3, 3].map((t, i) => `<tr><td>${t}</td><td>${i + 1}</td><td></td><td></td><td></td><td class="lb-g"><i>☺</i><i>😐</i><i>☹</i></td></tr>`).join('')
  return `<section class="apercu lektion"><div class="seitenkopf"><span class="marke">Modul ${m.nr}</span><span>${esc(m.fach.de)} · Lëtzebuergesch</span></div>
<h2>Lëtzebuergesch – mein Leseheft</h2>
<p class="ap-intro">In jedem Trimester lest ihr <b>mindestens zwei Texte auf Luxemburgisch</b>. Ihr erklärt sie und sprecht darüber. Hören, Sprechen und Lesen zählen für die mündliche Note – Schreiben wird nicht benotet. Notiere hier kurz (auch auf Deutsch).</p>
<table class="lb-tab"><colgroup><col style="width:9%"><col style="width:7%"><col style="width:24%"><col style="width:26%"><col style="width:20%"><col style="width:14%"></colgroup>
<tr><th>Trim.</th><th>Nr.</th><th>Titel des Textes</th><th>Worum geht es? (1 Satz)</th><th>Neue Wörter</th><th>Mir gefällt</th></tr>${zeilen}</table>
<div class="ap-bewertung"><b>Darüber sprechen – Satzanfänge</b><ul><li>Der Text heißt … Es geht um …</li><li>Die wichtigste Person ist … Sie / Er …</li><li>Das Wort „…“ heißt auf Deutsch …</li><li>Mir hat gefallen, dass … / Ich fand komisch, dass …</li><li>Kennt ihr das auch? Was hättet ihr gemacht?</li></ul></div></section>`
}
function bilan(m: any, sp: string): string {
  const b = m.bilan; if (!b) return ''
  const de = sp === 'de'
  let h = `<section class="bilan lektion"><div class="seitenkopf"><span class="marke">${de ? 'Modul' : 'Module'} ${m.nr}</span><span>${esc(m.fach[sp])} · ${esc(m.titel[sp])}</span></div>`
  h += `<h2>${esc(b.titel || (de ? 'Modul-Bilan' : 'Bilan du module'))}</h2>`
  if (b.intro) h += `<p class="ap-intro">${inl(b.intro)}</p>`
  const summe = b.situationen.reduce((x: number, s: any) => x + (s.punkte || 0), 0)
  h += `<div class="bi-liste">${b.situationen.map((s: any, i: number) => `<div class="bi-sit"><div class="bi-nr">${esc(s.kurz || String(i + 1))}</div><div class="bi-txt"><b>${esc(s.name)}</b><div>${inl(s.aufgabe)}</div>${s.material ? `<div class="klein">${inl(s.material)}</div>` : ''}</div><div class="bi-pkt">${s.punkte ? `…… / ${s.punkte}` : s.skala ? `<span class="bi-skala${s.skala.some((x: string) => x.length > 2) ? ' wort' : ''}">${s.skala.map((x: string) => `<i>${esc(x)}</i>`).join('')}</span>` : ''}</div></div>`).join('')}</div>`
  if (summe) h += `<div class="bi-summe"><span>${de ? 'Gesamt' : 'Total'}</span><b>…… / ${summe}</b></div>`
  h += `<div class="bi-ergebnis"><div><i></i>${de ? 'Modul erreicht' : 'Module acquis'}</div><div><i></i>${de ? 'Noch nicht erreicht – ich arbeite im Modul weiter (Zwischennote)' : 'En voie d’acquisition – je continue le module (note intermédiaire)'}</div></div>`
  if (b.regel) h += `<p class="klein bi-regel">${inl(b.regel)}</p>`
  return h + '</section>'
}

// ---------------------------------------------------------------- Bauen
function html(m: any, L: any[], loesungen: boolean, seiten: Record<string, number>, spuren: any[]): string {
  const sp = m.sprache
  AKTIV = m
  const css = readFileSync(join(HIER, 'stil.css'), 'utf8').replace(/FONTS_PDF\//g, pathToFileURL(join(ROOT, 'src/assets/fonts/pdf')).href + '/').replace(/FONTS\//g, pathToFileURL(join(ROOT, 'src/assets/fonts/heft')).href + '/')
  const f = m.farben
  const fuss = m.fuss || `${m.fach[sp]} · ${sp === 'de' ? 'Modul' : 'Module'} ${m.nr} · ${m.titel[sp]}${loesungen ? (sp === 'de' ? ' · Lösungen' : ' · Solutions') : ''}`
  const seitenCss = `@page { @bottom-left { content: "${fuss.replace(/"/g, '')}"; font-family: Lexend, Atkinson, sans-serif; font-size: 8pt; color: #8a93a3; } @bottom-right { content: counter(page); font-family: Lexend; font-weight: 700; font-size: 9.5pt; color: ${f.tief}; } }`
  let body = deckblatt(m, sp, loesungen, L) + (m.kompakt ? '' : inhalt(m, sp, L, seiten)) + (m.apercu && !loesungen ? apercu(m, sp) : '')
  if (m.aktionen) body += m.aktionen.map((a: any, i: number) => aktionSeite(m, a, String(i + 1), `Aktion ${i + 1} von ${m.aktionen.length}`)).join('') + aktionSeite(m, m.woche, '+', 'Für die Woche') + aktionBegleitung(m)
  L.forEach((l, i) => { body += lektion(l, { modul: m, sp, nr: i + 1, zaehler: 0, spuren }) })
  if (m.bilan) body += bilan(m, sp) + lbSeite(m)
  if (!m.aktionen) body += m.kompakt ? (m.begleitung ? begleitung(m) : '') : anhang(m, sp, L) + (m.aideMemoire ? aideMemoire(m, sp, L) : '')
  // französische Typografie: geschütztes Leerzeichen vor ! ? ; : » und nach «, damit nichts allein umbricht
  if (sp === 'fr') body = body.replace(/>([^<]+)</g, (_: string, t: string) => '>' + t.replace(/ ([!?;:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') + '<')
  return `<!doctype html><html lang="${sp}"><head><meta charset="utf-8"><title>${esc(m.fach[sp])} ${sp === 'de' ? 'Modul' : 'Module'} ${m.nr}</title><style>${css}
:root { --f: ${f.tief}; --f-mittel: ${f.mittel}; --f-zart: ${f.zart}; --f-tief: ${f.dunkel}; }
${seitenCss}</style></head><body class="${loesungen ? 'loesungen' : ''}${m.kompakt ? ' kompakt' : ''}">${body}</body></html>`
}

function seitenFinden(pdf: string): Record<string, number> {
  const out = execFileSync('python3', ['-I', '-c', `import pymupdf,sys,json,re
d=pymupdf.open(sys.argv[1]); r={}
for i,p in enumerate(d):
  for m in re.findall(r'§§([A-Z0-9]+)§§', p.get_text()):
    r.setdefault(m, i+1)
r['ENDE']=len(d)
print(json.dumps(r))`, pdf]).toString()
  return JSON.parse(out)
}

// Deckblatt: Sprechblasen dürfen weder Gesichter noch den Titel verdecken noch über den Rand ragen – die nächste freie Stelle zählt.
async function blasenOrdnen(seite: any) {
  await seite.evaluate('globalThis.__name = globalThis.__name || ((f) => f)')   // tsx/esbuild benennt Hilfsfunktionen – im Browser fehlt der Helfer
  await seite.evaluate(() => {
    const deck = document.querySelector('.deckblatt'); if (!deck) return
    const MM = 96 / 25.4, D = deck.getBoundingClientRect(), R = (e: Element) => e.getBoundingClientRect()
    type Box = { l: number; r: number; o: number; u: number }
    const kasten = (q: DOMRect, rand = 0): Box => ({ l: q.left - rand, r: q.right + rand, o: q.top - rand, u: q.bottom + rand })
    const oben = Array.from(deck.querySelectorAll('.oben > *')).map((e) => { const g = document.createRange(); g.selectNodeContents(e); return kasten(g.getBoundingClientRect(), 1.5 * MM) })
    // Kopf = die mittleren 60 % im oberen Viertel der Figur (bei Brustbildern: obere Hälfte)
    const koepfe = Array.from(deck.querySelectorAll('.figuren svg')).map((e) => { const q = R(e), hoch = q.height / q.width > 1.7; return { l: q.left + q.width * 0.18, r: q.right - q.width * 0.18, o: q.top, u: q.top + q.height * (hoch ? 0.24 : 0.55) } })
    const fest: Box[] = []
    const unten = deck.querySelector('.unten'), boden = unten ? R(unten).top : D.bottom
    deck.querySelectorAll('.blase').forEach((b) => {
      const e = b as HTMLElement, q = R(e), w = q.width, h = q.height
      const flaeche = (x: Box, y: Box) => Math.max(0, Math.min(x.r, y.r) - Math.max(x.l, y.l)) * Math.max(0, Math.min(x.u, y.u) - Math.max(x.o, y.o))
      let beste = { k: Infinity, dx: 0, dy: 0 }
      for (let dy = -36; dy <= 30; dy += 3) for (let dx = -48; dx <= 48; dx += 3) {
        const c = { l: q.left + dx * MM, r: q.left + dx * MM + w, o: q.top + dy * MM, u: q.top + dy * MM + h }
        if (c.l < D.left + 5 * MM || c.r > D.right - 5 * MM || c.u > boden - 3 * MM) continue
        const stoss = [...oben, ...koepfe, ...fest].reduce((n, x) => n + flaeche(c, x), 0)
        const k = stoss * 10 + Math.hypot(dx, dy * 1.2)
        if (k < beste.k) beste = { k, dx, dy }
      }
      if (beste.k < Infinity) { e.style.left = `${(q.left - D.left) / MM + beste.dx}mm`; e.style.top = `${(q.top - D.top) / MM + beste.dy}mm` }
      fest.push(kasten(R(e), 1.5 * MM))
    })
  })
}

// ---------------------------------------------------------------- Satz-Ausgleich (25.12.2026)
// Große Blöcke (Lesetext, Szene) bleiben auf einer Seite – dadurch blieben viele Seiten halb leer. Deshalb wird jeder Abschnitt
// (Inhalt, Übersicht, Lektion, Anhang) in mehreren Dichten gesetzt und gezählt. Genommen wird die GRÖSSTE Schrift mit der kleinsten
// Seitenzahl. Lesetext bleibt immer über 11 pt; nur Übersicht und Anhang dürfen etwas kleiner werden.
const ABSCHNITTE = 'section.inhalt, section.lektion'
const DICHTEN = [1, 0.97, 0.94, 0.91, 0.88], DICHTEN_LISTE = [...DICHTEN, 0.85, 0.82, 0.79]
async function dichteSetzen(seite: any, d: number[]) {
  await seite.evaluate(([wahl, d]: [string, number[]]) => { document.querySelectorAll(wahl).forEach((e, i) => { (e as HTMLElement).style.setProperty('zoom', d[i] && d[i] !== 1 ? String(d[i]) : '') }) }, [ABSCHNITTE, d])
}
async function ausgleich(seite: any, pdf: string): Promise<number[]> {
  const liste: boolean[] = await seite.evaluate((wahl: string) => Array.from(document.querySelectorAll(wahl)).map((e, i) => {
    const m = document.createElement('span'); m.className = 'marke-seite zaehl'; m.textContent = '§§Z' + i + '§§'; e.prepend(m)
    return e.matches('.inhalt, .apercu, .bilan, .anhang')
  }), ABSCHNITTE)
  const beste = liste.map(() => ({ z: 1, n: Infinity }))
  for (const z of DICHTEN_LISTE) {
    await dichteSetzen(seite, liste.map(() => z))
    await seite.pdf({ path: pdf, format: 'A4', printBackground: true, preferCSSPageSize: true })
    const start = seitenFinden(pdf)
    liste.forEach((klein, i) => {
      if (!klein && !DICHTEN.includes(z)) return
      const n = (start['Z' + (i + 1)] ?? start.ENDE + 1) - start['Z' + i]
      if (n < beste[i].n) beste[i] = { z, n }
    })
  }
  await seite.evaluate(() => document.querySelectorAll('.zaehl').forEach((e) => e.remove()))
  return beste.map((b) => b.z)
}

async function baue(id: string, browser: any, png: boolean) {
  let { MODUL, LEKTIONEN: ROH } = await import(pathToFileURL(join(HIER, 'inhalt', id + '.mjs')).href)
  // Zusätze je Fach (Französisch: Parcours, Punkte, Korrektor, Checkliste, Aide-mémoire – nach den Beispiel-Fiches, 24.11.2026)
  const zusatz = join(HIER, 'inhalt', id.replace(/-m\d+$/, '') + '-fiches.mjs')
  if (existsSync(zusatz)) ({ MODUL, LEKTIONEN: ROH } = (await import(pathToFileURL(zusatz).href)).anwenden(MODUL, ROH))
  const LEKTIONEN = MODUL.ohneAudio ? ROH.map(ohneAudio) : ROH
  FARBEN = { tief: MODUL.farben.tief, mittel: MODUL.farben.mittel, zart: MODUL.farben.zart }
  const ziel = join(ROOT, 'tmp/hefte', id); mkdirSync(ziel, { recursive: true })
  const seite = await browser.newPage()
  for (const loesungen of (MODUL.ohneLoesungen ? [false] : [false, true])) {
    const name = `${MODUL.dateiname}_${loesungen ? (MODUL.sprache === 'de' ? 'Loesungen' : 'Solutions') : (MODUL.sprache === 'de' ? 'Heft' : 'Cahier')}`
    let seiten: Record<string, number> = {}, dichte: number[] = []
    for (let durchlauf = 0; durchlauf < 2; durchlauf++) {
      const spuren: any[] = []
      const h = html(MODUL, LEKTIONEN, loesungen, seiten, spuren)
      const hdatei = join(ziel, name + '.html'); writeFileSync(hdatei, h)
      await seite.goto(pathToFileURL(hdatei).href, { waitUntil: 'load' })
      await seite.evaluate(() => (document as any).fonts.ready)
      // Prüfen: Nichts darf breiter sein als der Satzspiegel – sonst verkleinert Chromium das ganze Heft.
      await seite.emulateMedia({ media: 'print' }); await seite.setViewportSize({ width: 680, height: 1000 })
      await blasenOrdnen(seite)
      const zuBreit = await seite.evaluate(() => { const W = document.body.getBoundingClientRect().width, out: string[] = []
        for (const e of Array.from(document.querySelectorAll('body *'))) { if ((e as SVGElement).ownerSVGElement) continue; const q = e.getBoundingClientRect(); if (q.width && q.right > W + 1 && !e.closest('.deckblatt')) out.push(`${e.tagName}.${typeof (e as HTMLElement).className === 'string' ? (e as HTMLElement).className : ''} (${Math.round(q.right - W)} px): ${(e.textContent || (e.closest('section') ? 'in ' + e.closest('section')!.id : '')).slice(0, 50)}`) }
        return out })
      const zuHoch = await seite.evaluate(() => Array.from(document.querySelectorAll('.ak-seite')).filter((e) => { const z = e.querySelector('.ak-zonen') as HTMLElement | null; return e.scrollHeight > e.clientHeight + 2 || (z && z.scrollHeight > z.clientHeight + 2) }).map((e) => (e.querySelector('h2')?.textContent || '?')))
      if (zuHoch.length) { console.error(`✗ ${name}: Aktion zu lang für eine Seite: ${zuHoch.join(', ')}`); process.exitCode = 1 }
      if (zuBreit.length) { console.error(`✗ ${name}: ${zuBreit.length} Elemente zu breit – das Heft würde verkleinert:`); zuBreit.slice(0, 8).forEach((z: string) => console.error('   ' + z)); process.exitCode = 1 }
      const pdf = join(ziel, name + '.pdf')
      if (!MODUL.kompakt && !process.env.OHNE_AUSGLEICH) { if (durchlauf === 0) dichte = await ausgleich(seite, pdf); await dichteSetzen(seite, dichte) }
      await seite.pdf({ path: pdf, format: 'A4', printBackground: true, preferCSSPageSize: true })
      if (durchlauf === 0) seiten = seitenFinden(pdf)
      else {
        if (!loesungen && !MODUL.ohneAudio) writeFileSync(join(ziel, 'spuren.json'), JSON.stringify({ modul: MODUL.kuerzel, titel: MODUL.titel, sprache: MODUL.sprache, aussprache: MODUL.aussprache || {}, spuren }, null, 1))
        const n = execFileSync('python3', ['-I', '-c', 'import pymupdf,sys;print(len(pymupdf.open(sys.argv[1])))', pdf]).toString().trim()
        console.log(`✓ ${pdf} (${n} Seiten)`)
        if (MODUL.ablage && !loesungen) { const ab = join(ROOT, MODUL.ablage, MODUL.dateiname + '.pdf'); copyFileSync(pdf, ab); console.log(`  → ${MODUL.ablage}/${MODUL.dateiname}.pdf (Toolbox)`) }
        if (png) execFileSync('python3', ['-I', '-c', `import pymupdf,sys
d=pymupdf.open(sys.argv[1])
for i,p in enumerate(d): p.get_pixmap(dpi=int(sys.argv[2])).save(sys.argv[1][:-4]+'-%02d.png'%(i+1))`, pdf, '70'])
      }
    }
  }
  await seite.close()
}

const args = process.argv.slice(2)
const ids = args.filter((a) => !a.startsWith('--'))
if (!ids.length) { console.error('Aufruf: heft.tsx <modul-id> …  (z. B. deutsch-m1)'); process.exit(1) }
const browser = await chromium.launch()
try { for (const id of ids) { if (!existsSync(join(HIER, 'inhalt', id + '.mjs'))) throw new Error('Fehlt: inhalt/' + id + '.mjs'); await baue(id, browser, args.includes('--png')) } }
finally { await browser.close() }
