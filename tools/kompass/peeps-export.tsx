// Gezeichnete Figuren (Open Peeps, CC0) als fertige SVG-Texte für die Kompass-Hefte.
//   npx tsx --tsconfig tsconfig.scripts.json tools/kompass/peeps-export.tsx
// Schreibt je Heft tools/kompass/peeps-<heft>.json: { "<schlüssel>": "<svg …>" }. Die Listen unten bestimmen, welche Figuren es gibt.
import { writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderToStaticMarkup } from 'react-dom/server'
import { ZeichnungSvg } from '../../src/blatt/ZeichnungSvg'
import { palette } from '../../src/blatt/zeichnung'
import { BEREICHE } from '../../src/blatt/katalog'
import { peepZeichnung } from '../../src/blatt/peeps'

const ICH: Record<string, [string, string, string]> = {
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
  // Kapitel 3
  'k3-kopf': ['ben', 'stolz', 'stehen'],
  'k3-talent': ['mia', 'aufgeregt', 'erklaeren'],
  'k3-raten': ['lio', 'ueberrascht', 'brust'],
  'k3-turm': ['tom', 'froh', 'zeigen-hoch'],
  'k3-team': ['chloe', 'froh', 'stehen-zeigen'],
  'k3-nochnicht': ['noah', 'verwirrt', 'brust'],
  'k3-geschafft': ['noah', 'stolz', 'brust'],
  'k3-jonglieren': ['jana', 'aufgeregt', 'tanzen'],
  // Kapitel 4
  'k4-kopf': ['lea', 'ruhig', 'stehen'],
  'k4-auktion': ['yusuf', 'aufgeregt', 'zeigen-hoch'],
  'k4-dilemma': ['ines', 'besorgt', 'brust'],
  'k4-ziel': ['sami', 'froh', 'gehen'],
  'k4-kompass': ['amira', 'stolz', 'brust'],
  'k4-ruhig': ['finn', 'ruhig', 'schneidersitz'],
}

// #00 Neu hier
const NEU: Record<string, [string, string, string]> = {
  'u-lea': ['lea', 'froh', 'stehen'], 'u-tom': ['tom', 'froh', 'laessig'], 'u-amira': ['amira', 'froh', 'gehen'],
  'u-lio': ['lio', 'froh', 'rollstuhl'], 'u-chloe': ['chloe', 'aufgeregt', 'tanzen'], 'u-ben': ['ben', 'froh', 'stehen'],
  'k1-kopf': ['noah', 'nervoes', 'stehen'], 'k1-name': ['mia', 'froh', 'zeigen-hoch'], 'k1-winken': ['sami', 'froh', 'brust'],
  'k1-ruhig': ['ines', 'ruhig', 'schneidersitz'], 'k1-reihe': ['yusuf', 'verwirrt', 'brust'],
  'k2-kopf': ['jana', 'froh', 'stehen-zeigen'], 'k2-lachen': ['yusuf', 'aufgeregt', 'brust'], 'k2-stab': ['finn', 'ueberrascht', 'brust'],
  'k2-ruhig': ['lina', 'ruhig', 'sitzen'],
  'k3-kopf': ['lina', 'ueberrascht', 'gehen'], 'k3-frage': ['tom', 'verwirrt', 'brust'], 'k3-hilfe': ['lehrerin', 'froh', 'erklaeren'],
  'k3-mut': ['amira', 'nervoes', 'brust'], 'k3-danke': ['amira', 'froh', 'brust'],
  'k4-kopf': ['ben', 'stolz', 'stehen'], 'k4-team': ['lea', 'froh', 'brust'], 'k4-still': ['chloe', 'ruhig', 'schneidersitz'],
  'k4-rat': ['noah', 'ruhig', 'erklaeren'],
}

const HEFTE: Record<string, Record<string, [string, string, string]>> = { ich: ICH, neu: NEU }

const p = palette(Object.values(BEREICHE)[0].farben)
const nur = process.argv[2]
for (const [heft, figuren] of Object.entries(HEFTE)) {
  if (nur && nur !== heft) continue
  const aus: Record<string, string> = {}
  for (const [k, [wer, gef, halt]] of Object.entries(figuren)) aus[k] = renderToStaticMarkup(<ZeichnungSvg z={peepZeichnung(wer, gef, halt)} p={p} />)
  const ziel = join(dirname(fileURLToPath(import.meta.url)), `peeps-${heft}.json`)
  writeFileSync(ziel, JSON.stringify(aus))
  console.log(Object.keys(aus).length + ' Figuren → ' + ziel)
}
