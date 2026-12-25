// ---------------------------------------------------------------------------
// Größere Zeichnungen (Motive) im selben Strich wie Piktogramme und Gesichter.
// Einige Bausteine (Vulkan, Eisberg, Hand, Körper …) legen Text darüber; die
// Maße hier sind deshalb fest und in den Bausteinen wiederverwendet.
// ---------------------------------------------------------------------------

import type { Form, Zeichnung } from './zeichnung'
import { TIERE } from './motive-tiere'
import { DINGE } from './motive-dinge'
import { LERNEN } from './motive-lernen'
import { ALLTAG } from './motive-alltag'
import { NEU } from './motive-neu'

const T = 'tinte'
const WASSER = '#E3EEF7'
const GRUEN = '#8DB87C'
const GRUEN_HELL = '#C4DDB6'
const ROT = '#D2574B'
const GELB = '#EFC44A'
const AMPELGRUEN = '#4FA36C'

/** Umriss-Technik: erst alle Formen dick umranden, dann ohne Rand füllen →
 *  eine saubere Gesamtsilhouette ohne innere Linien. */
function silhouette(formen: Form[], fuellung: string, strich = 5): Form[] {
  const mit = (f: Form, extra: { s: string; w?: number; f: string }): Form =>
    f.t === 'g' ? { ...f, formen: f.formen.map((x) => mit(x, extra)) } : ({ ...f, ...extra } as Form)
  return [...formen.map((f) => mit(f, { s: T, w: strich, f: T })), ...formen.map((f) => mit(f, { s: 'none', f: fuellung }))]
}

function kapsel(x: number, y: number, breite: number, laenge: number, winkel: number): Form {
  return { t: 'g', tf: `translate(${x} ${y}) rotate(${winkel})`, formen: [{ t: 'rect', x: -breite / 2, y: -laenge, b: breite, h: laenge + breite / 2, rx: breite / 2 }] }
}

/** Weiche Linie durch Punkte (Catmull-Rom → Bézier). */
function glatt(pkt: [number, number][], zu = false): string {
  const n = pkt.length
  const p = (i: number) => (zu ? pkt[(i + n) % n] : pkt[Math.max(0, Math.min(n - 1, i))])
  const r = (x: number) => Math.round(x * 10) / 10
  let d = `M${r(pkt[0][0])} ${r(pkt[0][1])}`
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)]
    d += ` C${r(b[0] + (c[0] - a[0]) / 6)} ${r(b[1] + (c[1] - a[1]) / 6)} ${r(c[0] - (e[0] - b[0]) / 6)} ${r(c[1] - (e[1] - b[1]) / 6)} ${r(c[0])} ${r(c[1])}`
  }
  return zu ? d + ' Z' : d
}

// --- Vulkan ----------------------------------------------------------------------
/** `schicht`: Höhe der drei Schichten (Mitte), von unten nach oben – der Baustein setzt die Nummern darauf. */
export const VULKAN = { vb: [0, 0, 200, 250] as [number, number, number, number], schicht: [212, 164, 120] as [number, number, number] }

function vulkan(): Zeichnung {
  const OBEN = 82
  const UNTEN = 238
  // halbe Breite des Bergs auf der Höhe y: oben steil, unten ausladend
  const halb = (y: number) => 21 + 73 * Math.pow((y - OBEN) / (UNTEN - OBEN), 1.45)
  const rand = (y0: number, y1: number, seite: 1 | -1): [number, number][] =>
    Array.from({ length: 7 }, (_, i) => {
      const y = y0 + ((y1 - y0) * i) / 6
      return [100 + seite * halb(y), y]
    })
  const linie = (l: [number, number][]) => l.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  // Schicht mit gewölbter Ober- und Unterkante
  const schicht = (y0: number, y1: number, f: string): Form => ({
    t: 'path',
    d: `M${(100 - halb(y0)).toFixed(1)} ${y0} ${linie(rand(y0, y1, -1))} Q100 ${y1 + (y1 === UNTEN ? 0 : 13)} ${(100 + halb(y1)).toFixed(1)} ${y1} ${linie(rand(y0, y1, 1).reverse())} Q100 ${y0 + 13} ${(100 - halb(y0)).toFixed(1)} ${y0} Z`,
    f,
    s: 'none',
  })
  const wolke: Form[] = [
    { t: 'circle', cx: 100, cy: 42, r: 15 },
    { t: 'circle', cx: 80, cy: 32, r: 14 },
    { t: 'circle', cx: 121, cy: 30, r: 15 },
    { t: 'circle', cx: 101, cy: 20, r: 16 },
    { t: 'circle', cx: 64, cy: 24, r: 8 },
    { t: 'circle', cx: 140, cy: 22, r: 8 },
  ]
  return {
    vb: VULKAN.vb,
    w: 2.4,
    formen: [
      { t: 'ellipse', cx: 100, cy: 238, rx: 98, ry: 8, f: '#E4E8EE', s: 'none' },
      ...silhouette(wolke, '#E9ECF1', 4.4),
      { t: 'path', d: 'M72 30 Q78 22 87 26 M112 24 Q121 17 129 25 M94 42 Q101 48 109 42', f: 'none', s: '#B9C1CD', w: 2 },
      // Lava im Krater, springt heraus
      { t: 'path', d: 'M84 84 Q88 66 94 72 Q98 54 103 70 Q110 62 115 84 Z', f: '#F0803C', s: T, w: 2 },
      { t: 'path', d: 'M94 84 Q98 70 102 78 Q105 74 107 84 Z', f: '#FFD35C', s: 'none' },
      ...([[66, 66, 4], [134, 60, 3.6], [56, 84, 2.8], [147, 80, 3.2], [74, 52, 2.4], [128, 74, 2.4]] as const).map(([cx, cy, r]): Form => ({ t: 'circle', cx, cy, r, f: '#F0803C', s: T, w: 1.4 })),
      // drei Schichten
      schicht(OBEN, 142, '#EE8A78'),
      schicht(142, 188, '#F6BE82'),
      schicht(188, UNTEN, '#F8E19A'),
      // Schattenseite
      { t: 'path', d: `M108 ${OBEN + 6} Q112 150 134 ${UNTEN} L${(100 + halb(UNTEN)).toFixed(1)} ${UNTEN} ${linie(rand(OBEN, UNTEN, 1).reverse())} Z`, f: T, s: 'none', o: 0.09 },
      // Kraterrand mit Lavafluss
      { t: 'path', d: 'M79 82 Q89 92 100 91 Q111 92 121 82 Q124 94 127 101 Q128 113 121 112 Q115 110 115 100 Q112 99 111 106 Q109 110 106 104 Q103 98 98 99 Q93 100 92 110 Q90 120 84 116 Q79 111 80 101 Q75 95 79 82 Z', f: '#D9523F', s: T, w: 1.8 },
      { t: 'path', d: 'M84 90 Q83 100 85 106', f: 'none', s: '#F5A08E', w: 2 },
      // Umriss und Falten
      { t: 'path', d: `M${100 - halb(OBEN)} ${OBEN} ${linie(rand(OBEN, UNTEN, -1))} L${100 + halb(UNTEN)} ${UNTEN} ${linie(rand(OBEN, UNTEN, 1).reverse())}`, f: 'none', s: T, w: 2.6 },
      { t: 'path', d: 'M52 206 Q60 212 57 222 M146 200 Q141 208 146 218 M68 164 Q74 170 72 178 M131 152 Q128 160 133 167', f: 'none', s: T, w: 1.5, o: 0.45 },
      // Gras und Steine am Fuß
      { t: 'path', d: 'M12 240 Q14 231 19 240 Q22 229 27 240 Z M172 241 Q176 230 180 241 Q184 232 189 241 Z', f: GRUEN, s: T, w: 1.4 },
    ],
  }
}

// --- Eisberg ------------------------------------------------------------------------
export const EISBERG = { vb: [0, 0, 200, 250] as [number, number, number, number], wasser: 80 }

function eisberg(): Zeichnung {
  const w = EISBERG.wasser
  const welle = Array.from({ length: 10 }, (_, i) => `Q${i * 20 + 5} ${w - 3.5} ${i * 20 + 10} ${w} T${i * 20 + 20} ${w}`).join(' ')
  const fisch = (x: number, y: number, s: number): Form => ({
    t: 'g',
    tf: `translate(${x} ${y}) scale(${s} ${Math.abs(s)})`,
    formen: [
      { t: 'path', d: 'M9 0 L17 -6 L17 6 Z', f: '#5E93B8', s: 'none' },
      { t: 'ellipse', cx: 0, cy: 0, rx: 11, ry: 6, f: '#5E93B8', s: 'none' },
      { t: 'circle', cx: -6, cy: -1.4, r: 1.2, f: 'papier', s: 'none' },
    ],
  })
  return {
    vb: EISBERG.vb,
    w: 2.2,
    formen: [
      // Himmel und Meer in drei Tiefen
      { t: 'rect', x: 0, y: 0, b: 200, h: w + 4, rx: 10, f: '#F3F8FC', s: 'none' },
      { t: 'path', d: `M0 ${w} L200 ${w} L200 240 Q200 250 190 250 L10 250 Q0 250 0 240 Z`, f: '#CFE3F1', s: 'none' },
      { t: 'path', d: `M0 134 Q50 126 100 134 T200 132 L200 240 Q200 250 190 250 L10 250 Q0 250 0 240 Z`, f: '#B7D4E8', s: 'none' },
      { t: 'path', d: `M0 194 Q50 186 100 194 T200 192 L200 240 Q200 250 190 250 L10 250 Q0 250 0 240 Z`, f: '#9DC3DD', s: 'none' },
      // Spitze: helle und schattige Flächen
      { t: 'polygon', p: `58,${w} 66,58 80,46 92,20 104,12 114,30 126,40 136,62 146,${w}`, f: 'papier', s: 'none' },
      { t: 'polygon', p: `104,12 114,30 126,40 136,62 146,${w} 110,${w} 116,56 104,40`, f: '#D3E5F1', s: 'none' },
      { t: 'polygon', p: `92,20 104,40 90,60 96,${w} 78,${w} 80,46`, f: '#EDF5FA', s: 'none' },
      { t: 'polygon', p: `58,${w} 66,58 80,46 92,20 104,12 114,30 126,40 136,62 146,${w}`, f: 'none', s: T, w: 2.4 },
      // unter Wasser: groß, in Facetten
      { t: 'polygon', p: `46,${w} 156,${w} 176,118 168,156 146,196 118,230 98,238 66,212 40,176 24,130`, f: '#EAF4FA', s: 'none' },
      { t: 'polygon', p: `112,${w} 156,${w} 176,118 168,156 146,196 118,230 98,238 108,190 132,150 122,112`, f: '#BBD8EA', s: 'none' },
      { t: 'polygon', p: `46,${w} 80,${w} 70,120 88,156 74,186 98,238 66,212 40,176 24,130`, f: '#D5E8F3', s: 'none' },
      { t: 'path', d: `M80 ${w} L70 120 L88 156 L74 186 L98 238 L108 190 L132 150 L122 112 L112 ${w} M70 120 L24 130 M88 156 L132 150 M122 112 L176 118 M74 186 L40 176 M108 190 L146 196`, f: 'none', s: '#8DB6D2', w: 1.3 },
      { t: 'polygon', p: `46,${w} 156,${w} 176,118 168,156 146,196 118,230 98,238 66,212 40,176 24,130`, f: 'none', s: T, w: 2.4 },
      { t: 'path', d: `M0 ${w} ${welle}`, s: '#4F87AE', f: 'none', w: 2.6 },
      { t: 'path', d: 'M8 100 q5 -4 10 0 t10 0 M168 94 q5 -4 10 0 t10 0', s: '#4F87AE', f: 'none', w: 1.6, o: 0.7 },
      fisch(24, 214, 0.9),
      fisch(178, 176, -0.75),
      { t: 'circle', cx: 14, cy: 200, r: 1.8, f: 'none', s: '#4F87AE', w: 1.1 },
      { t: 'circle', cx: 10, cy: 192, r: 1.2, f: 'none', s: '#4F87AE', w: 1.1 },
      // Vögel
      { t: 'path', d: 'M22 28 q5 -5 9 0 q4 -5 9 0 M156 20 q4 -4 7 0 q3 -4 7 0', f: 'none', s: '#6F7C8F', w: 1.6 },
    ],
  }
}

// --- Batterie ------------------------------------------------------------------------
function batterie(stand = 3): Zeichnung {
  const seg: Form[] = []
  for (let i = 0; i < 5; i++)
    seg.push({ t: 'rect', x: 10 + i * 22.6, y: 11, b: 18.5, h: 42, rx: 4, f: i < stand ? 'mittel' : 'papier', s: i < stand ? 'tief' : 'grau', w: 1.6, dash: i < stand ? undefined : '3 2.5' })
  return {
    vb: [0, 0, 146, 64],
    w: 2.4,
    formen: [
      { t: 'rect', x: 2, y: 3, b: 128, h: 58, rx: 11, f: 'papier', s: T, w: 2.6 },
      { t: 'rect', x: 130, y: 20, b: 11, h: 24, rx: 4, f: T, s: T, w: 2 },
      ...seg,
    ],
  }
}

// --- Ampel ----------------------------------------------------------------------------
/** licht: nur dieses Licht leuchtet (Kurs „Mein Ampel-Plan“: das Bild wächst mit – Rot, dann Gelb, dann Grün; 'aus' = noch
 *  keins); ohne Angabe leuchten alle drei */
function ampel(licht?: 'rot' | 'gelb' | 'gruen' | 'aus'): Zeichnung {
  const AUS = '#5C6373'
  const an = (l: 'rot' | 'gelb' | 'gruen') => !licht || licht === l
  const lampe = (l: 'rot' | 'gelb' | 'gruen', cy: number, farbe: string): Form[] => [
    ...(licht && licht === l ? [{ t: 'circle' as const, cx: 30, cy, r: 22, f: farbe, s: 'none', o: 0.28 }] : []),
    { t: 'circle', cx: 30, cy, r: 17, f: an(l) ? farbe : AUS, s: T, w: 2 },
  ]
  return {
    vb: [0, 0, 60, 150],
    formen: [
      { t: 'rect', x: 4, y: 2, b: 52, h: 146, rx: 16, f: '#3A4152', s: T, w: 2.4 },
      ...lampe('rot', 28, ROT),
      ...lampe('gelb', 75, GELB),
      ...lampe('gruen', 122, AMPELGRUEN),
      ...(an('rot') ? [{ t: 'path' as const, d: 'M20 22 Q24 16 30 16', s: 'papier', f: 'none', w: 2.4, o: 0.7 }] : []),
    ],
  }
}

// --- Waage --------------------------------------------------------------------------------
function waage(): Zeichnung {
  const schale = (x: number): Form[] => [
    { t: 'line', x1: x, y1: 30, x2: x - 22, y2: 78, s: T, w: 1.6 },
    { t: 'line', x1: x, y1: 30, x2: x + 22, y2: 78, s: T, w: 1.6 },
    { t: 'path', d: `M${x - 28} 78 Q${x} 98 ${x + 28} 78 Z`, f: 'mittel', s: T, w: 2.2 },
  ]
  return {
    vb: [0, 0, 220, 140],
    formen: [
      { t: 'path', d: 'M88 136 L132 136 L122 124 L98 124 Z', f: 'zart', s: T, w: 2.2 },
      { t: 'line', x1: 110, y1: 124, x2: 110, y2: 30, s: T, w: 3 },
      { t: 'line', x1: 36, y1: 30, x2: 184, y2: 30, s: T, w: 3 },
      ...schale(36),
      ...schale(184),
      { t: 'circle', cx: 110, cy: 28, r: 6, f: 'tief', s: T, w: 2 },
    ],
  }
}

// --- Hand ------------------------------------------------------------------------------------
/** Finger: [x, y, Länge, Winkel] – Daumen, Zeige-, Mittel-, Ring-, kleiner Finger */
export const HAND_FINGER: [number, number, number, number][] = [
  [64, 152, 62, -52],
  [76, 122, 84, -16],
  [100, 116, 94, -3],
  [123, 120, 86, 9],
  [142, 134, 64, 22],
]
export const HAND = { vb: [0, 0, 200, 236] as [number, number, number, number], breite: 27 }

/** Spitze eines Fingers in viewBox-Koordinaten. */
export function fingerSpitze(i: number): [number, number] {
  const [x, y, l, w] = HAND_FINGER[i]
  const r = (w * Math.PI) / 180
  const d = l - HAND.breite / 2
  return [x + Math.sin(r) * d, y - Math.cos(r) * d]
}

function hand(): Zeichnung {
  const teile: Form[] = [
    { t: 'rect', x: 56, y: 112, b: 100, h: 112, rx: 42 },
    ...HAND_FINGER.map(([x, y, l, w]) => kapsel(x, y, HAND.breite, l, w)),
  ]
  return { vb: HAND.vb, formen: [...silhouette(teile, 'zart', 5)] }
}

// --- Körper -------------------------------------------------------------------------------------
export const KOERPER = { vb: [0, 0, 140, 300] as [number, number, number, number] }

function koerper(): Zeichnung {
  // rechte Körperhälfte vom Hals bis zum Schritt, links gespiegelt: ein ruhiger, durchgehender Umriss
  const rechts: [number, number][] = [
    [78, 50], [79, 58], [88, 64], [101, 68], [109, 78], [113, 98], [118, 122], [124, 146], [129, 160], [130, 171], [125, 176], [119, 170], [114, 156],
    [106, 130], [100, 106], [97, 98], [95, 112], [94, 130], [97, 148], [99, 166], [97, 196], [94, 226], [92, 256], [93, 272], [103, 281], [102, 287], [90, 288], [79, 286], [77, 274], [78, 246], [76, 214], [72, 178],
  ]
  const links = rechts.map(([x, y]): [number, number] => [140 - x, y]).reverse()
  const umriss = glatt([...rechts, ...links], true)
  return {
    vb: KOERPER.vb,
    formen: [
      { t: 'path', d: umriss, f: 'papier', s: T, w: 2.6 },
      { t: 'ellipse', cx: 70, cy: 29, rx: 20, ry: 24, f: 'papier', s: T, w: 2.6 },
      // Ohren, Gesicht und Kleidung nur angedeutet: der Körper ist zum Anmalen da
      { t: 'path', d: 'M50 26 Q44 24 45 31 Q46 38 51 36 M90 26 Q96 24 95 31 Q94 38 89 36', f: 'papier', s: T, w: 2 },
      { t: 'circle', cx: 62, cy: 28, r: 1.7, f: 'grau', s: 'none' },
      { t: 'circle', cx: 78, cy: 28, r: 1.7, f: 'grau', s: 'none' },
      { t: 'path', d: 'M64 39 Q70 42 76 39', f: 'none', s: 'grau', w: 1.8 },
      { t: 'path', d: 'M58 63 Q70 73 82 63 M41 160 Q70 167 99 160', f: 'none', s: 'grau', w: 1.4, dash: '3 3' },
    ],
  }
}

// --- Schildkröte (Schildkröten-Trick) -------------------------------------------------------------
function schildkroete(rein = false): Zeichnung {
  const beine: Form[] = rein
    ? []
    : [
        { t: 'rect', x: 38, y: 72, b: 18, h: 22, rx: 8, f: GRUEN_HELL, s: T, w: 2.2 },
        { t: 'rect', x: 104, y: 72, b: 18, h: 22, rx: 8, f: GRUEN_HELL, s: T, w: 2.2 },
        { t: 'path', d: 'M26 70 L14 74 L26 78 Z', f: GRUEN_HELL, s: T, w: 2 },
        { t: 'circle', cx: 140, cy: 60, r: 16, f: GRUEN_HELL, s: T, w: 2.4 },
        { t: 'circle', cx: 145, cy: 55, r: 2.6, f: T, s: 'none' },
        { t: 'path', d: 'M140 66 Q146 70 151 65', s: T, f: 'none', w: 2 },
      ]
  return {
    vb: [0, 0, 170, 104],
    formen: [
      { t: 'ellipse', cx: 82, cy: 97, rx: 64, ry: 4, f: 'hellgrau', s: 'none' },
      ...beine,
      { t: 'path', d: 'M24 80 Q24 18 82 18 Q138 18 138 80 Z', f: GRUEN, s: T, w: 2.6 },
      { t: 'path', d: 'M62 30 L102 30 L112 54 L94 74 L70 74 L52 54 Z', f: 'none', s: '#4F7A43', w: 2 },
      { t: 'path', d: 'M52 54 L28 60 M112 54 L134 60 M62 30 L52 22 M102 30 L112 22 M70 74 L66 80 M94 74 L98 80', s: '#4F7A43', f: 'none', w: 2 },
      { t: 'rect', x: 20, y: 76, b: 122, h: 9, rx: 4.5, f: '#6E9A60', s: T, w: 2.2 },
    ],
  }
}

// --- Baum mit Wurzeln ----------------------------------------------------------------------------
export const BAUM = { vb: [0, 0, 220, 250] as [number, number, number, number], boden: 176 }

function baum(): Zeichnung {
  const krone: Form[] = [
    { t: 'circle', cx: 110, cy: 62, r: 46 },
    { t: 'circle', cx: 66, cy: 82, r: 34 },
    { t: 'circle', cx: 154, cy: 82, r: 34 },
    { t: 'circle', cx: 84, cy: 40, r: 30 },
    { t: 'circle', cx: 138, cy: 42, r: 30 },
    { t: 'circle', cx: 110, cy: 100, r: 34 },
  ]
  return {
    vb: BAUM.vb,
    formen: [
      { t: 'path', d: 'M96 176 Q98 140 100 120 L120 120 Q122 140 124 176 Z', f: '#B08A64', s: T, w: 2.4 },
      ...silhouette(krone, GRUEN_HELL, 4.4),
      { t: 'path', d: 'M108 118 Q100 104 88 100 M112 116 Q122 100 134 98', s: T, f: 'none', w: 2 },
      { t: 'line', x1: 8, y1: 176, x2: 212, y2: 176, s: T, w: 2.4 },
      { t: 'path', d: 'M102 176 Q90 196 62 204 Q44 208 32 226', s: '#8A6A4A', f: 'none', w: 3 },
      { t: 'path', d: 'M106 176 Q100 208 88 236', s: '#8A6A4A', f: 'none', w: 3 },
      { t: 'path', d: 'M114 176 Q122 206 136 234', s: '#8A6A4A', f: 'none', w: 3 },
      { t: 'path', d: 'M118 176 Q134 196 160 202 Q178 206 190 224', s: '#8A6A4A', f: 'none', w: 3 },
      { t: 'path', d: 'M72 202 Q66 214 58 218 M150 200 Q154 214 164 220', s: '#8A6A4A', f: 'none', w: 2 },
    ],
  }
}

// --- Berg mit Fahne (Ziel) ------------------------------------------------------------------------
function berg(): Zeichnung {
  return {
    vb: [0, 0, 220, 160],
    formen: [
      { t: 'path', d: 'M6 154 L84 44 L110 70 L138 30 L214 154 Z', f: 'zart', s: T, w: 2.6 },
      { t: 'path', d: 'M122 56 L138 30 L152 54 Q145 50 138 56 Q130 50 122 56 Z', f: 'papier', s: T, w: 2 },
      { t: 'line', x1: 138, y1: 30, x2: 138, y2: 6, s: T, w: 2.4 },
      { t: 'path', d: 'M138 6 L160 12 L138 19 Z', f: 'tief', s: T, w: 2 },
      { t: 'path', d: 'M36 150 Q70 132 60 118 Q52 104 86 96 Q118 90 104 76 Q96 64 126 58', s: 'tief', f: 'none', w: 2.4, dash: '5 4' },
      { t: 'line', x1: 2, y1: 154, x2: 218, y2: 154, s: T, w: 2.6 },
    ],
  }
}

// --- Insel (Ruhe-Ort) -----------------------------------------------------------------------------
function insel(): Zeichnung {
  return {
    vb: [0, 0, 220, 140],
    formen: [
      { t: 'circle', cx: 176, cy: 34, r: 16, f: GELB, s: T, w: 2.2 },
      { t: 'path', d: 'M40 112 Q70 78 110 80 Q154 82 180 112 Z', f: '#F1DFAE', s: T, w: 2.4 },
      { t: 'path', d: 'M104 82 Q100 58 108 30', s: '#9B7650', f: 'none', w: 5 },
      { t: 'path', d: 'M108 30 Q88 20 70 32 Q88 28 100 36 Z', f: GRUEN, s: T, w: 2 },
      { t: 'path', d: 'M108 30 Q126 16 146 26 Q128 26 116 36 Z', f: GRUEN, s: T, w: 2 },
      { t: 'path', d: 'M108 30 Q100 10 84 8 Q98 18 102 32 Z', f: GRUEN, s: T, w: 2 },
      { t: 'path', d: 'M108 30 Q124 40 128 58 Q118 44 106 38 Z', f: GRUEN, s: T, w: 2 },
      { t: 'rect', x: 0, y: 110, b: 220, h: 30, f: WASSER, s: 'none' },
      { t: 'path', d: 'M0 112 Q14 106 28 112 T56 112 T84 112 T112 112 T140 112 T168 112 T196 112 T224 112', s: '#7FA6C4', f: 'none', w: 2.2 },
      { t: 'path', d: 'M30 128 Q38 124 46 128 M150 130 Q158 126 166 130', s: '#7FA6C4', f: 'none', w: 1.8 },
    ],
  }
}

// --- Stoppschild ------------------------------------------------------------------------------------
function stopp(): Zeichnung {
  const r = 46
  const p = Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI / 8) * (2 * i + 1)
    return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')
  const hand: Form[] = [
    { t: 'path', d: 'M38 66 L38 40 Q38 36 42 36 Q46 36 46 40 L46 52 L46 32 Q46 28 50 28 Q54 28 54 32 L54 52 L54 34 Q54 30 58 30 Q62 30 62 34 L62 54 L62 42 Q62 38 66 38 Q70 38 70 42 L70 64 Q70 80 54 80 Q44 80 38 72 L30 60 Q28 56 32 54 Q35 53 38 57 Z', f: 'papier', s: 'papier', w: 1 },
  ]
  return { vb: [0, 0, 100, 100], formen: [{ t: 'polygon', p, f: ROT, s: T, w: 2.6 }, ...hand] }
}

// --- Brücke ----------------------------------------------------------------------------------------
/** gebaut: so viele von fünf Abschnitten sind schon gebaut (Kurs „Die Freundschafts-Brücke“: die Brücke wächst mit), die übrigen
 *  sind gestrichelt; ohne Angabe die ganze Brücke */
function bruecke(gebaut?: number): Zeichnung {
  const planken: Form[] = []
  if (gebaut === undefined) {
    for (let i = 0; i < 9; i++) planken.push({ t: 'line', x1: 54 + i * 14, y1: 62 + Math.sin((i / 8) * Math.PI) * -10, x2: 54 + i * 14, y2: 74 + Math.sin((i / 8) * Math.PI) * -10, s: T, w: 1.6 })
  } else {
    // fünf Abschnitte entlang der Bögen (oben 48,70 → 110,42 → 172,70; unten 18 tiefer – dick genug, um sie klein zu sehen)
    const q = (t: number, y0: number, yc: number): [number, number] => [(1 - t) ** 2 * 48 + 2 * (1 - t) * t * 110 + t ** 2 * 172, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * yc + t ** 2 * y0]
    const r = (v: number) => Math.round(v * 10) / 10
    for (let i = 0; i < 5; i++) {
      const pkt = [q(i / 5, 70, 42), q((i + 1) / 5, 70, 42), q((i + 1) / 5, 88, 60), q(i / 5, 88, 60)].map(([x, y]) => `${r(x)},${r(y)}`).join(' ')
      planken.push(i < gebaut ? { t: 'polygon', p: pkt, f: '#C9925A', s: T, w: 2.2 } : { t: 'polygon', p: pkt, f: 'papier', s: T, w: 1.6, dash: '4 3' })
    }
  }
  return {
    vb: [0, 0, 220, 120],
    formen: [
      { t: 'path', d: 'M0 70 L48 70 L56 120 L0 120 Z', f: 'zart', s: T, w: 2.4 },
      { t: 'path', d: 'M220 70 L172 70 L164 120 L220 120 Z', f: 'zart', s: T, w: 2.4 },
      ...(gebaut === undefined ? [{ t: 'path' as const, d: 'M48 70 Q110 42 172 70 L172 80 Q110 52 48 80 Z', f: '#D9B98F', s: T, w: 2.6 }] : []),
      ...planken,
      { t: 'path', d: 'M48 48 Q110 20 172 48', s: T, f: 'none', w: 2.6 },
      { t: 'line', x1: 48, y1: 48, x2: 48, y2: 72, s: T, w: 2.6 },
      { t: 'line', x1: 172, y1: 48, x2: 172, y2: 72, s: T, w: 2.6 },
      { t: 'line', x1: 79, y1: 37, x2: 79, y2: 60, s: T, w: 1.8 },
      { t: 'line', x1: 110, y1: 34, x2: 110, y2: 56, s: T, w: 1.8 },
      { t: 'line', x1: 141, y1: 37, x2: 141, y2: 60, s: T, w: 1.8 },
    ],
  }
}

// --- Ballon -------------------------------------------------------------------------------------------
function ballon(): Zeichnung {
  return {
    vb: [0, 0, 100, 150],
    formen: [
      { t: 'path', d: 'M50 102 Q46 112 52 120 Q58 128 50 140', s: T, f: 'none', w: 2 },
      { t: 'path', d: 'M50 100 Q14 88 14 50 Q14 12 50 12 Q86 12 86 50 Q86 88 50 100 Z', f: 'mittel', s: T, w: 2.6 },
      { t: 'path', d: 'M44 100 L56 100 L52 108 L48 108 Z', f: 'tief', s: T, w: 2 },
      { t: 'path', d: 'M30 36 Q34 24 46 22', s: 'papier', f: 'none', w: 4, o: 0.9 },
    ],
  }
}

// --- Werkzeugkiste ---------------------------------------------------------------------------------------
function werkzeugkiste(): Zeichnung {
  return {
    vb: [0, 0, 200, 130],
    formen: [
      { t: 'path', d: 'M72 40 L72 22 Q72 14 80 14 L120 14 Q128 14 128 22 L128 40', s: T, f: 'none', w: 5 },
      { t: 'rect', x: 14, y: 40, b: 172, h: 84, rx: 10, f: 'tief', s: T, w: 2.6 },
      { t: 'rect', x: 14, y: 40, b: 172, h: 24, rx: 10, f: 'mittel', s: T, w: 2.6 },
      { t: 'rect', x: 88, y: 56, b: 24, h: 16, rx: 3, f: 'papier', s: T, w: 2.2 },
    ],
  }
}

// --- Haus (sicherer Ort) ------------------------------------------------------------------------------------
function haus(): Zeichnung {
  return {
    vb: [0, 0, 200, 170],
    formen: [
      { t: 'path', d: 'M30 78 L100 16 L170 78', s: T, f: 'none', w: 3 },
      { t: 'path', d: 'M46 70 L46 160 L154 160 L154 70 L100 24 Z', f: 'zart', s: T, w: 2.6 },
      { t: 'rect', x: 86, y: 108, b: 28, h: 52, rx: 3, f: 'mittel', s: T, w: 2.4 },
      { t: 'circle', cx: 107, cy: 136, r: 2.2, f: T, s: 'none' },
      { t: 'rect', x: 58, y: 88, b: 20, h: 20, rx: 2, f: 'papier', s: T, w: 2.2 },
      { t: 'rect', x: 122, y: 88, b: 20, h: 20, rx: 2, f: 'papier', s: T, w: 2.2 },
      { t: 'path', d: 'M100 58 Q92 48 86 56 Q82 64 100 76 Q118 64 114 56 Q108 48 100 58 Z', f: 'tief', s: T, w: 2 },
      { t: 'line', x1: 16, y1: 160, x2: 184, y2: 160, s: T, w: 2.6 },
    ],
  }
}

// --- Wasserglas ---------------------------------------------------------------------------------------
function wasserglas(): Zeichnung {
  return {
    vb: [0, 0, 80, 100],
    formen: [
      { t: 'path', d: 'M18 40 L62 40 L57 92 Q56 96 52 96 L28 96 Q24 96 23 92 Z', f: '#CFE3F3', s: 'none' },
      { t: 'path', d: 'M12 8 L68 8 L58 92 Q57 97 52 97 L28 97 Q23 97 22 92 Z', f: 'none', s: T, w: 3 },
      { t: 'path', d: 'M18 40 Q30 36 40 40 Q50 44 62 40', f: 'none', s: '#7FA6C4', w: 2.4 },
      { t: 'path', d: 'M24 18 L28 80', f: 'none', s: 'papier', w: 3, o: 0.9 },
    ],
  }
}

const MOTIVE: Record<string, () => Zeichnung> = {
  ...TIERE,
  wasserglas,
  vulkan,
  eisberg,
  batterie: () => batterie(3),
  'batterie-leer': () => batterie(1),
  'batterie-voll': () => batterie(5),
  ampel: () => ampel(),
  'ampel-rot': () => ampel('rot'),
  'ampel-gelb': () => ampel('gelb'),
  'ampel-gruen': () => ampel('gruen'),
  'ampel-aus': () => ampel('aus'),
  waage,
  hand,
  koerper,
  schildkroete: () => schildkroete(false),
  'schildkroete-panzer': () => schildkroete(true),
  baum,
  berg,
  insel,
  stopp,
  bruecke: () => bruecke(),
  'bruecke-1': () => bruecke(1),
  'bruecke-2': () => bruecke(2),
  'bruecke-3': () => bruecke(3),
  'bruecke-4': () => bruecke(4),
  'bruecke-5': () => bruecke(5),
  ballon,
  werkzeugkiste,
  haus,
  ...DINGE,
  ...LERNEN,
  ...ALLTAG,
  ...NEU,
}

export const MOTIV_NAMEN = Object.keys(MOTIVE)

export function motivZeichnung(name: string): Zeichnung {
  const m = MOTIVE[name]
  return m ? m() : { vb: [0, 0, 24, 24], formen: [] }
}
