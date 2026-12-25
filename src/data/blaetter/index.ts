// Alle Arbeitsblätter (src/data/blaetter/*.json), nummeriert.
import type { NummeriertesBlatt } from '../../blatt/typen'
import { nummerieren } from '../../blatt/nummern'
import { kursFrei } from '../../lib/nutzer'
import { blattDateien } from './dateien'

// Die Blätter des Skills-Kurses (Bereich skills) nur für die Konten, die den Kurs sehen (kursFrei). Nummern bleiben gleich.
export const alleBlaetter: NummeriertesBlatt[] = nummerieren(blattDateien).filter((b) => kursFrei() || b.bereich !== 'skills')
export const blattById = new Map(alleBlaetter.map((b) => [b.id, b]))

/** Alle Blätter, auch die Lektionen, die es nur im Modulheft gibt (mathe-m1.json, mathe-m4.json … ohne eigene Blattnummer).
 *  Nur für die Modulhefte – mit blattById allein kamen sie ohne Lektionen heraus. */
export const heftBlaetter = new Map(Object.values(blattDateien).flat().map((b) => [b.id, b]))
