// Gezeichnete Figuren (Open Peeps, CC0) als fertige SVG-Texte für die Kompass-Hefte.
//   npx tsx --tsconfig tsconfig.scripts.json tools/kompass/peeps-export.tsx
// Schreibt tools/kompass/peeps-ich.json: { "<schlüssel>": "<svg …>" }. Die Liste unten bestimmt, welche Figuren es gibt.
import { writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderToStaticMarkup } from 'react-dom/server'
import { ZeichnungSvg } from '../../src/blatt/ZeichnungSvg'
import { palette } from '../../src/blatt/zeichnung'
import { BEREICHE } from '../../src/blatt/katalog'
import { peepZeichnung } from '../../src/blatt/peeps'

const FIGUREN: Record<string, [string, string, string]> = {
  // Umschlag
  'u-jana': ['jana', 'froh', 'stehen'],
  'u-yusuf': ['yusuf', 'froh', 'laessig'],
  'u-lina': ['lina', 'ruhig', 'stehen'],
  'u-finn': ['finn', 'froh', 'gehen'],
  'u-nele': ['nele', 'froh', 'rollstuhl'],
  'u-sami': ['sami', 'aufgeregt', 'tanzen'],
  // Kapitel 1
  'k1-kopf': ['amira', 'ruhig', 'stehen'],
  'k1-ichbin': ['noah', 'verwirrt', 'blatt'],
  'k1-molekuel': ['lina', 'froh', 'erklaeren'],
  'k1-laut': ['sami', 'aufgeregt', 'tanzen'],
  'k1-leise': ['ines', 'ruhig', 'schneidersitz'],
  'k1-mitte': ['ben', 'froh', 'brust'],
  'k1-gruppe-a': ['tom', 'froh', 'zeigen'],
  'k1-gruppe-b': ['lea', 'ruhig', 'brust'],
  'k1-ende': ['jana', 'stolz', 'brust'],
  // Kapitel 2
  'k2-kopf': ['finn', 'ruhig', 'sitzen'],
  'k2-placemat': ['mia', 'froh', 'erklaeren'],
  'k2-muede': ['tom', 'muede', 'brust'],
  'k2-wach': ['chloe', 'froh', 'brust'],
  'k2-genervt': ['ben', 'wuetend', 'verschraenkt'],
  'k2-traurig': ['lio', 'traurig', 'brust'],
  'k2-froh': ['amira', 'froh', 'brust'],
  'k2-kompass': ['yusuf', 'ruhig', 'handy'],
  'k2-ende': ['lina', 'froh', 'brust'],
}

const p = palette(Object.values(BEREICHE)[0].farben)
const aus: Record<string, string> = {}
for (const [k, [wer, gef, halt]] of Object.entries(FIGUREN)) aus[k] = renderToStaticMarkup(<ZeichnungSvg z={peepZeichnung(wer, gef, halt)} p={p} />)
const ziel = join(dirname(fileURLToPath(import.meta.url)), 'peeps-ich.json')
writeFileSync(ziel, JSON.stringify(aus))
console.log(Object.keys(aus).length + ' Figuren → ' + ziel)
