// Randprüfung aller Arbeitsblätter (Toolbox, Förderfach, Annexe, Lektionen der Modulhefte; Deutsch und Französisch) an der gesetzten Seite:
//   • kein Text außerhalb der Seite – react-pdf legte Zeilen nach einem Umbruch schon Millionen Punkt tief ab, im PDF fehlten sie dann,
//   • kein Text, der rechts über seinen Kasten oder den Satzspiegel ragt (rechtsbündiger und zentrierter Text ausgenommen).
//   npm run blaetter:rand [-- id …] [--teil=0/3]     Fehler → Exit-Code 1
import { pdf, Font } from '@react-pdf/renderer'
import layoutDocument from '@react-pdf/layout'
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { BlattDokument } from '../src/blatt/pdf/BlattDokument'
import { registriereSchriften } from '../src/blatt/pdf/stil'
import { MODULE } from '../src/blatt/module'
import { heftAngaben, modulLektionen } from '../src/blatt/pdf/Modulheft'
import type { Blatt, Sprache } from '../src/blatt/typen'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
registriereSchriften((d) => join(ROOT, 'src/assets/fonts/pdf', d))
const wahl = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const [teil, von] = (process.argv.find((a) => a.startsWith('--teil='))?.slice(7) ?? '0/1').split('/').map(Number)

interface Zeile { string?: string; xAdvance?: number; box?: { x?: number } }
interface Knoten { type: string; style?: Record<string, unknown>; box?: { top: number; left: number; width: number; height: number }; children?: Knoten[]; lines?: Zeile[] }

const lies = (d: string) => JSON.parse(readFileSync(join(ROOT, 'src/data', d), 'utf8')) as Blatt[]
const toolbox = readdirSync(join(ROOT, 'src/data/blaetter')).filter((d) => d.endsWith('.json')).flatMap((d) => lies(`blaetter/${d}`))
const fach = ['blaetter', 'blaetter-7e', 'annexe/blaetter-7e', 'annexe/werkzeuge'].flatMap((d) => lies(`foerderfach/${d}.json`))
const jeId = new Map(toolbox.map((b) => [b.id, b]))
const HEFT = { reiter: 'Schülerheft', meta: '7e', fuss: '7e' }
const lektionen = MODULE.flatMap((m) => modulLektionen(m).flatMap((l) => (jeId.has(l.id) ? [{ b: jeId.get(l.id)!, heft: (s: Sprache) => heftAngaben(m, l, s) }] : [])))
const alle = [...toolbox.map((b) => ({ b, heft: null })), ...fach.map((b) => ({ b, heft: () => HEFT })), ...lektionen].filter(({ b }, i) => i % von === teil && (!wahl.length || wahl.includes(b.id)))

let fehler = 0
let fassungen = 0
for (const { b, heft } of alle) {
  for (const s of ['de', 'fr'] as Sprache[]) {
    if (s === 'fr' && !b.fr) continue
    fassungen++
    const opt = heft ? { sprache: s, lehrer: false, heft: heft(s) } : { sprache: s, nr: 'X-00' }
    const i = pdf(<BlattDokument blatt={b} opt={opt} />) as unknown as { container: { document: unknown } }
    const la = (await (layoutDocument as unknown as (d: unknown, f: unknown) => Promise<Knoten>)(i.container.document, Font)) as Knoten
    for (const [nr, seite] of (la.children ?? []).entries()) {
      const { width: W, height: H } = seite.box!
      const melde = (art: string, text: string) => {
        fehler++
        console.log(`✗ ${b.id} ${s} Seite ${nr + 1}: ${art} – „${text.trim().slice(0, 60)}“`)
      }
      const gehe = (k: Knoten, links: number, oben: number, rand: number) => {
        const x = links + (k.box?.left ?? 0)
        const y = oben + (k.box?.top ?? 0)
        const st = k.style ?? {}
        const r = k.box && (st.borderRightWidth || st.borderWidth || st.backgroundColor) ? x + k.box.width : rand
        if (k.type === 'TEXT' && k.lines && k.box) {
          const text = k.lines.map((z) => z.string ?? '').join(' ')
          if (text.trim() && !(y > -2 && y + k.box.height < H + 2 && x > -2 && x < W)) melde('außerhalb der Seite', text)
          else if (st.textAlign !== 'right' && st.textAlign !== 'center')
            for (const z of k.lines) {
              const breite = z.xAdvance ?? 0
              if (breite > 8 && x + (z.box?.x ?? 0) + breite > Math.min(r, W - 20) + 1.5) melde('ragt rechts heraus', z.string ?? '')
            }
        }
        for (const c of k.children ?? []) gehe(c, x, y, r)
      }
      gehe({ ...seite, box: { top: 0, left: 0, width: W, height: H } }, 0, 0, W)
    }
  }
}
console.log(`${fassungen} Fassungen geprüft, ${fehler} Fehler`)
if (fehler) process.exitCode = 1
