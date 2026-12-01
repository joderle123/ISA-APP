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

// #02 Gefühle
const GEFUEHLE: Record<string, [string, string, string]> = {
  'u-mia': ['mia', 'froh', 'stehen'], 'u-ben': ['ben', 'ueberrascht', 'laessig'], 'u-nele': ['nele', 'ruhig', 'rollstuhl'],
  'u-sami': ['sami', 'aufgeregt', 'tanzen'], 'u-lina': ['lina', 'traurig', 'stehen'], 'u-tom': ['tom', 'stolz', 'stehen'],
  'f1': ['yusuf', 'wuetend', 'brust'], 'f2': ['lea', 'traurig', 'brust'], 'f3': ['finn', 'froh', 'brust'], 'f4': ['chloe', 'aengstlich', 'brust'],
  'f5': ['noah', 'ueberrascht', 'brust'], 'f6': ['amira', 'angeekelt', 'brust'], 'f7': ['ben', 'stolz', 'brust'], 'f8': ['ines', 'verlegen', 'brust'],
  'k1-kopf': ['amira', 'ueberrascht', 'stehen'], 'k1-tabu': ['tom', 'aufgeregt', 'erklaeren'], 'k1-raten': ['lina', 'verwirrt', 'brust'],
  'k2-kopf': ['finn', 'nervoes', 'stehen'], 'k2-puls': ['jana', 'aufgeregt', 'tanzen'], 'k2-krumm': ['tom', 'muede', 'sitzen'],
  'k2-aufrecht': ['tom', 'stolz', 'sitzen'], 'k2-ruhig': ['ines', 'ruhig', 'schneidersitz'],
  'k3-kopf': ['sami', 'wuetend', 'stehen-verschraenkt'], 'k3-atmen': ['mia', 'ruhig', 'sitzen'], 'k3-koffer': ['yusuf', 'froh', 'zeigen'],
  'k4-kopf': ['lea', 'froh', 'stehen'], 'k4-zuhoeren': ['noah', 'ruhig', 'brust'], 'k4-erzaehlen': ['chloe', 'traurig', 'brust'],
  'k4-troesten': ['ben', 'besorgt', 'brust'], 'k4-engel': ['jana', 'froh', 'brust'],
}

// #03 Druck
const DRUCK: Record<string, [string, string, string]> = {
  'u-yusuf': ['yusuf', 'froh', 'stehen'], 'u-lea': ['lea', 'nervoes', 'laessig'], 'u-lio': ['lio', 'ruhig', 'rollstuhl'],
  'u-chloe': ['chloe', 'froh', 'gehen'], 'u-noah': ['noah', 'stolz', 'stehen'], 'u-amira': ['amira', 'aufgeregt', 'tanzen'],
  'k1-kopf': ['ben', 'nervoes', 'stehen'], 'k1-zeit': ['tom', 'nervoes', 'brust'], 'k1-ruhig': ['sami', 'ruhig', 'sitzen'],
  'k2-kopf': ['jana', 'aengstlich', 'stehen'], 'k2-kampf': ['finn', 'wuetend', 'stehen-zeigen'], 'k2-publikum': ['ines', 'nervoes', 'brust'],
  'k2-locker': ['lina', 'ruhig', 'schneidersitz'],
  'k3-kopf': ['noah', 'verwirrt', 'stehen'], 'k3-plan': ['mia', 'froh', 'blatt'], 'k3-pause': ['ben', 'froh', 'tanzen'],
  'k4-kopf': ['amira', 'ruhig', 'stehen'], 'k4-lernen': ['tom', 'froh', 'laptop'], 'k4-mut': ['chloe', 'stolz', 'brust'], 'k4-ruhig': ['yusuf', 'ruhig', 'sitzen'],
}

// #04 Gedanken
const GEDANKEN: Record<string, [string, string, string]> = {
  'u-ines': ['ines', 'ruhig', 'stehen'], 'u-sami': ['sami', 'verwirrt', 'laessig'], 'u-nele': ['nele', 'froh', 'rollstuhl'],
  'u-ben': ['ben', 'froh', 'gehen'], 'u-mia': ['mia', 'stolz', 'stehen'], 'u-finn': ['finn', 'ueberrascht', 'tanzen'],
  'k1-kopf': ['lina', 'verwirrt', 'stehen'], 'k1-zaehlen': ['tom', 'ruhig', 'sitzen'], 'k1-elefant': ['jana', 'ueberrascht', 'brust'],
  'k2-kopf': ['yusuf', 'besorgt', 'stehen'], 'k2-a': ['chloe', 'traurig', 'brust'], 'k2-b': ['noah', 'neutral', 'brust'], 'k2-c': ['lea', 'besorgt', 'brust'],
  'k2-zitrone': ['amira', 'angeekelt', 'brust'],
  'k3-kopf': ['ben', 'ruhig', 'stehen'], 'k3-richter': ['mia', 'ruhig', 'erklaeren'], 'k3-detektiv': ['lio', 'froh', 'zeigen'],
  'k4-kopf': ['finn', 'stolz', 'stehen'], 'k4-kritiker': ['sami', 'wuetend', 'verschraenkt'], 'k4-trainer': ['sami', 'froh', 'brust'],
  'k4-freund': ['ines', 'froh', 'brust'], 'k4-balance': ['tom', 'aufgeregt', 'tanzen'],
}

// #05 Grenzen
const GRENZEN: Record<string, [string, string, string]> = {
  'u-amira': ['amira', 'stolz', 'stehen-verschraenkt'], 'u-tom': ['tom', 'froh', 'laessig'], 'u-lio': ['lio', 'froh', 'rollstuhl'],
  'u-jana': ['jana', 'ruhig', 'stehen'], 'u-yusuf': ['yusuf', 'froh', 'gehen'], 'u-lea': ['lea', 'froh', 'tanzen'],
  'k1-kopf': ['chloe', 'ruhig', 'stehen-verschraenkt'], 'k1-stopp': ['noah', 'neutral', 'stehen-zeigen'], 'k1-nah': ['mia', 'nervoes', 'brust'], 'k1-blase': ['ines', 'ruhig', 'schneidersitz'],
  'k2-kopf': ['ben', 'stolz', 'stehen-verschraenkt'], 'k2-nein': ['lina', 'ruhig', 'verschraenkt'], 'k2-druck': ['sami', 'aufgeregt', 'zeigen'],
  'k3-kopf': ['finn', 'verwirrt', 'stehen'], 'k3-gruppe': ['tom', 'aufgeregt', 'zeigen'], 'k3-mutig': ['amira', 'stolz', 'brust'],
  'k4-kopf': ['yusuf', 'froh', 'stehen'], 'k4-frage': ['jana', 'froh', 'brust'], 'k4-nein': ['lea', 'besorgt', 'brust'], 'k4-hilfe': ['lehrer', 'ruhig', 'brust'],
}

// #06 Ärger
const AERGER: Record<string, [string, string, string]> = {
  'u-sami': ['sami', 'wuetend', 'stehen-verschraenkt'], 'u-lina': ['lina', 'froh', 'stehen'], 'u-nele': ['nele', 'ruhig', 'rollstuhl'],
  'u-ben': ['ben', 'froh', 'laessig'], 'u-chloe': ['chloe', 'stolz', 'gehen'], 'u-finn': ['finn', 'froh', 'stehen'],
  'k1-kopf': ['yusuf', 'wuetend', 'stehen'], 'k1-wut': ['tom', 'wuetend', 'verschraenkt'], 'k1-ruhig': ['mia', 'ruhig', 'sitzen'],
  'k2-kopf': ['noah', 'wuetend', 'stehen-zeigen'], 'k2-zeitlupe': ['ben', 'wuetend', 'brust'], 'k2-cool': ['ben', 'ruhig', 'brust'], 'k2-atmen': ['ines', 'ruhig', 'schneidersitz'],
  'k3-kopf': ['amira', 'besorgt', 'stehen'], 'k3-a': ['lea', 'wuetend', 'zeigen'], 'k3-b': ['finn', 'wuetend', 'verschraenkt'], 'k3-schlichter': ['jana', 'ruhig', 'erklaeren'],
  'k4-kopf': ['lio', 'froh', 'rollstuhl'], 'k4-sorry': ['tom', 'verlegen', 'brust'], 'k4-ok': ['chloe', 'froh', 'brust'], 'k4-stein': ['sami', 'ruhig', 'sitzen'],
}

const NETZ: Record<string, [string, string, string]> = {
  'u-mia': ['mia', 'froh', 'stehen'], 'u-yusuf': ['yusuf', 'froh', 'laessig'], 'u-amira': ['amira', 'ruhig', 'stehen'],
  'u-tom': ['tom', 'ueberrascht', 'gehen'], 'u-ines': ['ines', 'froh', 'stehen'], 'u-lio': ['lio', 'froh', 'rollstuhl'],
  'k1-kopf': ['lina', 'froh', 'stehen-zeigen'], 'k1-scroll': ['tom', 'gelangweilt', 'handy'], 'k1-pling': ['sami', 'verwirrt', 'brust'], 'k1-welle': ['ines', 'ruhig', 'schneidersitz'],
  'k2-kopf': ['ben', 'verwirrt', 'stehen'], 'k2-detektiv': ['amira', 'ueberrascht', 'zeigen'], 'k2-fluester': ['nele', 'aufgeregt', 'brust'],
  'k3-kopf': ['chloe', 'froh', 'stehen'], 'k3-tippen': ['yusuf', 'neutral', 'handy'], 'k3-lesen': ['mia', 'verwirrt', 'handy'], 'k3-helfer': ['noah', 'besorgt', 'erklaeren'], 'k3-netz': ['lea', 'froh', 'stehen-zeigen'],
  'k4-kopf': ['jana', 'ruhig', 'stehen-verschraenkt'], 'k4-detektiv': ['finn', 'ueberrascht', 'laptop'], 'k4-stopp': ['lina', 'stolz', 'zeigen-hoch'], 'k4-augen': ['sami', 'ruhig', 'sitzen'],
}

const AKKU: Record<string, [string, string, string]> = {
  'u-finn': ['finn', 'froh', 'rad'], 'u-lea': ['lea', 'aufgeregt', 'tanzen'], 'u-lio': ['lio', 'ruhig', 'rollstuhl'],
  'u-sami': ['sami', 'froh', 'gehen'], 'u-mia': ['mia', 'froh', 'laessig'], 'u-ben': ['ben', 'froh', 'stehen'],
  'k1-kopf': ['tom', 'muede', 'stehen'], 'k1-muede': ['finn', 'muede', 'brust'], 'k1-wach': ['ben', 'froh', 'brust'], 'k1-ruhe': ['ines', 'ruhig', 'schneidersitz'],
  'k2-kopf': ['yusuf', 'froh', 'gehen'], 'k2-sport': ['lea', 'aufgeregt', 'tanzen'], 'k2-essen': ['tom', 'ueberrascht', 'tasse'],
  'k3-kopf': ['chloe', 'ruhig', 'stehen'], 'k3-handy': ['sami', 'gelangweilt', 'handy'], 'k3-pause': ['mia', 'froh', 'laessig'], 'k3-nichts': ['jana', 'ruhig', 'sitzen'],
  'k4-kopf': ['amira', 'stolz', 'stehen-zeigen'], 'k4-musik': ['noah', 'froh', 'tanzen'], 'k4-danke': ['nele', 'froh', 'rollstuhl'], 'k4-stolz': ['lina', 'stolz', 'stehen'],
}

const HEFTE: Record<string, Record<string, [string, string, string]>> = { ich: ICH, neu: NEU, gefuehle: GEFUEHLE, druck: DRUCK, gedanken: GEDANKEN, grenzen: GRENZEN, aerger: AERGER, netz: NETZ, akku: AKKU }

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
