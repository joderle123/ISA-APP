// ---------------------------------------------------------------------------
// Satz-Ausgleich: Viele Blätter ließen unten ein Viertel der Seite leer, während Schrift und Schreibzeilen klein waren.
// scripts/blatt-satz.tsx setzt jedes Blatt (Deutsch und Französisch) mehrfach zur Probe und merkt sich in satz.json, wie
// viel größer Schrift, Schreibzeilen, Zeichnungen und Abstände sein dürfen, ohne dass die Seitenzahl steigt.
// Gilt nur für genau den geprüften Inhalt (`h` = Prüfsumme): Wird ein Blatt geändert, gekürzt (Fassungen) oder als
// Passgenau-Blatt gesetzt, gelten wieder die normalen Maße – bis das Skript neu lief.
// ---------------------------------------------------------------------------

import type { Baustein, Sprache } from '../typen'
import type { Masse } from './stil'
import DATEN from './satz.json'

export interface Satz {
  /** Prüfsumme über die Bausteine */
  h: string
  /** Faktor der Schrift (ganzes Blatt) */
  f: number
  /** je Abschnitt (zwischen zwei Seitenumbrüchen): Faktor für Schreibzeilen und Zeichnungen */
  l: number[]
  /** je Abschnitt: zusätzlicher Abstand vor jedem Baustein (pt) */
  g: number[]
  /** Vor diesen Bausteinen (Index) beginnt eine neue Seite – dort brach das Blatt schon von selbst um */
  u?: number[]
  /** Abstand vor dem Rückblick am Blattende (pt), damit er unten auf der Seite steht */
  e?: number
}

export function pruefsumme(liste: Baustein[]): string {
  const s = JSON.stringify(liste)
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
  return (h >>> 0).toString(36)
}

/** Lektionen der Module sind im Heft eigens gerechnet (Schlüssel „…|heft“: anderer Kopf, Lernziel). Lektionen, die es nur im
 *  Modul gibt, nehmen diesen Ausgleich auch als einzelnes Blatt. */
export function satzVon(id: string, sprache: Sprache, liste: Baustein[], heft = false): Satz | undefined {
  const d = DATEN as unknown as Record<string, Satz>
  const h = pruefsumme(liste)
  // ohne französische Fassung steht der deutsche Text im Heft – dann passt der deutsche Ausgleich
  for (const sp of sprache === 'fr' ? ['fr', 'de'] : ['de'])
    for (const k of heft ? [`${id}|${sp}|heft`] : [`${id}|${sp}`, `${id}|${sp}|heft`]) if (d[k]?.h === h) return d[k]
  return undefined
}

/** Größte Schreibzeile in pt je Layout – darüber wirkt es wie Vorschule */
const ZEILE_MAX = { bild: 46, gross: 42, mittel: 37, jugend: 34 } as const

export function masseMit(m: Masse, s: Satz, i: number): Masse {
  const l = s.l[i] ?? 1
  const r = (x: number) => Math.round(x * 100) / 100
  return {
    ...m,
    basis: r(m.basis * s.f),
    klein: r(m.klein * s.f),
    nummer: r(m.nummer * s.f),
    kaestchen: r(m.kaestchen * s.f),
    zeile: r(Math.max(m.zeile * Math.min(l, 1), Math.min(m.zeile * l, ZEILE_MAX[m.layout]))),
    kasten: r(m.zeile * l),
    abstand: r(m.abstand * Math.min(l, 1.35)),
    bild: r(Math.max(0.8, Math.min(l, 1.35))),
    luft: s.g[i] ?? 0,
    rest: i === s.l.length - 1 ? s.e : undefined,
  }
}

/** Bausteine mit den gemerkten Seitenumbrüchen */
export function mitUmbruch(liste: Baustein[], s: Satz): Baustein[] {
  if (!s.u?.length) return liste
  return liste.flatMap((b, i) => (s.u!.includes(i) ? [{ art: 'seitenumbruch' } as Baustein, b] : [b]))
}
