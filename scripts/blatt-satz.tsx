// Satz-Ausgleich berechnen (src/blatt/pdf/satz.json, siehe satz.ts): Setzt jedes Blatt mehrfach zur Probe und sucht
//   1. die größte Schrift (Faktor f), 2. je Seite den größten Schreibraum (l), 3. den Rest als Abstand (g),
// bei denen das Blatt genau so viele Seiten hat wie ohne Ausgleich, jeder Abschnitt auf seiner Seite bleibt und kein Wort
// breiter wird als seine Spalte. Ein paar Punkte Rand bleiben frei (Browser und Node setzen gleich, trotzdem kein Risiko).
//   npx tsx --tsconfig tsconfig.scripts.json scripts/blatt-satz.tsx [id|bereich|nr …] [--teil=0/3] [--aus=datei.json] [--alles]
//   --foerderfach: statt der Toolbox-Blätter die Blätter des Förderfachs und der Annexe (so gesetzt wie im Schülerheft)
//   --modul: die Lektionen der Modulhefte (Mathe, Deutsch), gesetzt wie im Heft; danach scripts/modulheft.tsx (Seitenzahlen)
// Ohne --alles werden nur Blätter neu gerechnet, deren Inhalt sich geändert hat (Prüfsumme).
import { pdf, Font } from '@react-pdf/renderer'
import layoutDocument from '@react-pdf/layout'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { BlattDokument, type HeftAngaben } from '../src/blatt/pdf/BlattDokument'
import { registriereSchriften, SEITE } from '../src/blatt/pdf/stil'
import { pruefsumme, type Satz } from '../src/blatt/pdf/satz'
import { blattLayout } from '../src/blatt/katalog'
import { MODULE } from '../src/blatt/module'
import { heftAngaben, modulLektionen } from '../src/blatt/pdf/Modulheft'
import { nummerieren } from '../src/blatt/nummern'
import type { Baustein, Blatt, Sprache } from '../src/blatt/typen'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
registriereSchriften((d) => join(ROOT, 'src/assets/fonts/pdf', d))
const wahl = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const arg = (n: string) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1]
const [teil, von] = (arg('teil') ?? '0/1').split('/').map(Number)
const ziel = arg('aus') ?? join(ROOT, 'src/blatt/pdf/satz.json')
const alles = process.argv.includes('--alles')
const fach = process.argv.includes('--foerderfach')
const modul = process.argv.includes('--modul')
const HEFT = { reiter: 'Schülerheft', meta: 'Skills fir d’Liewen  ·  7e', fuss: 'Skills fir d’Liewen · 7e' }

const LEKTION = new Map<string, (s: Sprache) => HeftAngaben>()

interface Knoten { type: string; props?: Record<string, unknown>; box?: { top: number; height: number; width: number }; children?: Knoten[]; lines?: { box: { width: number }; xAdvance?: number; runs?: { xAdvance?: number }[] }[] }
interface Seite { bausteine: number[]; unten: number }
interface Probe { seiten: Seite[]; breit: number }

const UNTEN = 841.89 - SEITE.unten - 6
const RAND = 5

async function probe(blatt: Blatt, sprache: Sprache, satz: Satz | null, fuellen = true): Promise<Probe> {
  const i = pdf(<BlattDokument blatt={blatt} opt={{ sprache, nr: 'X-00', lehrer: false, satz, fuellen, ...(fach ? { heft: HEFT } : modul ? { heft: LEKTION.get(blatt.id)!(sprache) } : {}) }} />) as unknown as { container: { document: unknown } }
  const la = (await (layoutDocument as unknown as (d: unknown, f: unknown) => Promise<Knoten>)(i.container.document, Font)) as Knoten
  let breit = 0
  const seiten = (la.children ?? []).map((s) => {
    const e: Seite = { bausteine: [], unten: 0 }
    const gehe = (k: Knoten, oben: number) => {
      const y = oben + (k.box?.top ?? 0)
      if (typeof k.props?.baustein === 'number') {
        e.bausteine.push(k.props.baustein)
        e.unten = Math.max(e.unten, y + (k.box?.height ?? 0))
      }
      // weit außerhalb der Seite abgelegt (Fehler von react-pdf nach Umbrüchen) → im PDF unsichtbar, nie zulassen
      if (k.type === 'TEXT' && Math.abs(y) > 2000) breit += 1000
      if (k.type === 'TEXT' && k.lines && k.box) {
        for (const l of k.lines) {
          const w = l.xAdvance ?? (l.runs ?? []).reduce((a, r) => a + (r.xAdvance ?? 0), 0)
          if (w > k.box.width + 3) breit++
        }
      }
      for (const x of k.children ?? []) gehe(x, y)
    }
    gehe({ ...s, box: undefined }, 0)
    return e
  })
  return { seiten, breit }
}

/** Enger setzen, um eine fast leere letzte Seite zu sparen: [Schreibraum, Schrift] */
const ENGER = [[0.96, 1], [0.9, 1], [0.84, 1], [0.8, 0.98], [0.76, 0.96], [0.72, 0.94]] as const

/** Wie viele Bausteine (mit eigenem Abstand) stehen auf der Seite? */
const luecken = (s: Seite) => Math.max(0, s.bausteine.length - 1)

async function rechne(blatt: Blatt, sprache: Sprache): Promise<Satz | null> {
  const liste: Baustein[] = ((sprache === 'fr' && blatt.fr) || blatt.de).bausteine
  let roh = await probe(blatt, sprache, null)
  // Steht auf der letzten Seite nur noch ein Rest? Dann etwas enger setzen, wenn das eine ganze Seite spart
  let l0 = 1
  let f0 = 1
  const knapp = roh.seiten.length > 1 ? (await probe(blatt, sprache, null, false)).seiten : []
  const leer = knapp.reduce((a, s) => a + Math.max(0, UNTEN - s.unten), 0)
  if (knapp.length > 1 && (knapp.at(-1)!.unten < UNTEN * 0.5 || leer > UNTEN * 0.55)) {
    for (const [eng, schrift] of ENGER) {
      const s: Satz = { h: '', f: schrift, l: Array(roh.seiten.length).fill(eng), g: [] }
      const p = await probe(blatt, sprache, s)
      if (p.seiten.length < roh.seiten.length && p.breit <= roh.breit) {
        roh = p
        l0 = eng
        f0 = schrift
        break
      }
    }
  }
  const n = roh.seiten.length
  const layout = blattLayout(blatt)
  const h = pruefsumme(liste)
  // Abschnitte: feste Umbrüche im Blatt; bricht es an einer sauberen Stelle von selbst um, merken wir uns die Stelle
  const fest = liste.filter((b, i) => b.art === 'seitenumbruch' && i > 0).length
  let u: number[] | undefined
  if (fest === 0 && n > 1 && layout !== 'bild') {
    const anfang = roh.seiten.slice(1).map((s) => s.bausteine[0])
    const alle = roh.seiten.flatMap((s) => s.bausteine)
    if (new Set(alle).size === alle.length && anfang.every((x) => x !== undefined)) u = anfang
  }
  // Bei zwei Seiten auch prüfen, ob der Umbruch eine Aufgabe früher oder später die Seiten besser verteilt
  const wege: (number[] | undefined)[] = [u]
  if (u?.length === 1) {
    const start = roh.seiten.flatMap((s) => s.bausteine).filter((i) => i > 0 && (liste[i].art === 'aufgabe' || i === u![0]))
    const k = start.indexOf(u[0])
    for (const j of [k - 1, k + 1]) if (start[j] !== undefined) wege.push([start[j]])
  }
  let beste: { s: Satz; wert: number } | null = null
  for (const weg of wege) {
    const r = await weg1(blatt, sprache, roh, weg, fest, h, l0, f0)
    if (r && (!beste || r.wert > beste.wert + 0.03)) beste = r
  }
  return beste?.s ?? null
}

async function weg1(blatt: Blatt, sprache: Sprache, roh: Probe, u: number[] | undefined, fest: number, h: string, l0: number, f0: number): Promise<{ s: Satz; wert: number } | null> {
  const n = roh.seiten.length
  const layout = blattLayout(blatt)
  const abschnitte = (u ? u.length : fest) + 1
  const sauber = abschnitte === n // je Abschnitt genau eine Seite
  const neu = (f: number, l: number[], g: number[]): Satz => ({ h, f, l, g, ...(u ? { u } : {}) })
  const eins = Array(abschnitte).fill(l0) as number[]
  const null0 = Array(abschnitte).fill(0) as number[]
  const passt = async (s: Satz) => {
    const p = await probe(blatt, sprache, s)
    return p.seiten.length === n && p.breit <= roh.breit && p.seiten.every((x) => x.unten <= UNTEN + 0.5) ? p : null
  }
  // 1. Schrift: Jugend bis 15 %, jüngere Stufen haben schon große Schrift
  const stufen = layout === 'jugend' ? (blatt.look === 'spiel' ? [1.08, 1.05, 1.02] : [1.14, 1.11, 1.08, 1.05, 1.02]) : layout === 'mittel' ? [1.12, 1.09, 1.06, 1.03] : [1.08, 1.05, 1.02]
  let f = f0
  for (const k of f0 < 1 ? [1, 0.98] : stufen) {
    if (await passt(neu(k, eins, null0))) {
      f = k
      break
    }
  }
  if (f === f0 && !(await passt(neu(f0, eins, null0)))) {
    if (u) return null // gemerkter Umbruch trägt nicht (sollte nicht vorkommen)
  }
  // 2. Schreibraum je Abschnitt
  const l = [...eins]
  for (let a = 0; a < abschnitte; a++) {
    let unten = l0
    let oben = sauber ? 2 : 1.3
    for (let k = 0; k < 6; k++) {
      const mitte = (unten + oben) / 2
      if (await passt(neu(f, l.map((x, i) => (i === a ? mitte : x)), null0))) unten = mitte
      else oben = mitte
    }
    l[a] = Math.floor(unten * 100) / 100
  }
  // 3. Rest als Abstand zwischen den Bausteinen
  let g = [...null0]
  if (sauber) {
    const p = await probe(blatt, sprache, neu(f, l, null0))
    g = p.seiten.map((s) => {
      const rest = UNTEN - RAND - s.unten
      const k = luecken(s)
      return rest > 4 && k > 0 ? Math.floor(Math.min(24, rest / k) * 10) / 10 : 0
    })
    for (let k = 0; k < 6 && g.some((x) => x > 0) && !(await passt(neu(f, l, g))); k++) g = g.map((x) => Math.floor(x * 7) / 10)
    if (!(await passt(neu(f, l, g)))) g = [...null0]
  }
  let p = await passt(neu(f, l, g))
  if (!p) return null
  let fertig = neu(f, l, g)
  // Rückblick ganz unten auf die Seite setzen
  const liste = ((sprache === 'fr' && blatt.fr) || blatt.de).bausteine
  const rest = UNTEN - RAND - p.seiten[n - 1].unten
  if (sauber && liste[liste.length - 1].art === 'rueckblick' && rest > 6) {
    const mit = { ...fertig, e: Math.floor(rest) }
    const q = await passt(mit)
    if (q) [fertig, p] = [mit, q]
  }
  // Wert: große Schrift, Schreibraum auf der engsten Seite, wenig Leere
  const leer = p.seiten.reduce((a, s) => a + Math.max(0, UNTEN - s.unten), 0) / UNTEN
  return { s: fertig, wert: f * 1.5 + 0.4 * Math.min(1.5, ...l) - leer }
}

const ordner = join(ROOT, 'src/data/blaetter')
const dateien: Record<string, Blatt[]> = {}
for (const d of readdirSync(ordner)) if (d.endsWith('.json')) dateien[d] = JSON.parse(readFileSync(join(ordner, d), 'utf8'))
const FACH_DATEIEN = ['blaetter', 'blaetter-5e', 'blaetter-6e', 'blaetter-7e', 'annexe/blaetter-7e', 'annexe/werkzeuge']
const fachBlaetter = () => FACH_DATEIEN.flatMap((d) => JSON.parse(readFileSync(join(ROOT, 'src/data/foerderfach', `${d}.json`), 'utf8')) as Blatt[]).map((b) => ({ ...b, nr: 'FF' }))
const modulBlaetter = () => {
  const alle = new Map(Object.values(dateien).flat().map((b) => [b.id, b]))
  return MODULE.flatMap((m) =>
    modulLektionen(m).flatMap((l) => {
      const b = alle.get(l.id)
      if (!b) return []
      LEKTION.set(l.id, (s) => heftAngaben(m, l, s))
      return [{ ...b, nr: m.id }]
    }),
  )
}
const blaetter = (modul ? modulBlaetter() : fach ? fachBlaetter() : nummerieren(dateien)).filter((b) => !wahl.length || wahl.some((a) => a === b.id || a === b.bereich || a === b.nr))
const alt = (existsSync(ziel) ? JSON.parse(readFileSync(ziel, 'utf8')) : {}) as Record<string, Satz>
const out: Record<string, Satz> = arg('aus') ? {} : { ...alt }
let gerechnet = 0
let ohne = 0
for (const [i, b] of blaetter.entries()) {
  if (i % von !== teil) continue
  for (const s of ['de', 'fr'] as Sprache[]) {
    if (s === 'fr' && !b.fr) continue
    const key = `${b.id}|${s}${modul ? '|heft' : ''}`
    const h = pruefsumme(((s === 'fr' && b.fr) || b.de).bausteine)
    if (!alles && alt[key]?.h === h) continue
    const r = await rechne(b, s)
    gerechnet++
    if (r) out[key] = r
    else {
      delete out[key]
      ohne++
      console.log(`· ${b.nr} ${key}: ohne Ausgleich`)
    }
  }
}
const sortiert = Object.fromEntries(Object.entries(out).sort(([a], [b]) => (a < b ? -1 : 1)))
writeFileSync(ziel, '{\n' + Object.entries(sortiert).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n') + '\n}\n')
console.log(`${gerechnet} gerechnet, ${ohne} ohne Ausgleich, ${Object.keys(sortiert).length} gespeichert`)
