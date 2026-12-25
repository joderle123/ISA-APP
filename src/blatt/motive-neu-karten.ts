// ---------------------------------------------------------------------------
// Neue farbige Motive, Teil 10 (25.12.2026): Bilder für Wortkarten der Jüngsten, die bisher ein
// graues Piktogramm oder ein Bild mit anderer Bedeutung zeigten (Bauzaun, Kinderwagen, Fläschchen,
// Papier, Nacht, Lesezeichen, Arztkoffer, Kasse, Kleiderhaken, Balancieren, Strecken, Parcours,
// Obstnetz, Kopf, Frage). Gleicher Stil wie die übrigen motive-neu-*.ts.
// ---------------------------------------------------------------------------

import type { Form, Zeichnung } from './zeichnung'
import { BLAU, BLAU_D, CREME, DUNKEL, GELB, GELB_D, GLAS, GRAU, GRUEN, HOLZ, HOLZ_D, METALL, ORANGE, ROT, ROT_D, figur, g, glanz, kind, linie, schuh, sternPfad, z, zuege } from './motive-dinge'
import { T, boden, kr, pf, punkt, rr } from './motive-neu-helfer'

function bauzaun(): Zeichnung {
  const brett = (y: number): Form[] => [
    rr(8, y, 124, 20, 'papier', 3, 2.6),
    ...[14, 46, 78, 110].map((x): Form => pf(`M${x + 8} ${y} L${x + 20} ${y} L${x + 12} ${y + 20} L${x} ${y + 20} Z`, ROT, 1.6)),
    { t: 'rect', x: 8, y, b: 124, h: 20, rx: 3, f: 'none', s: T, w: 2.6 },
  ]
  return z([0, 0, 140, 112], [
    boden(70, 106, 60),
    rr(26, 18, 8, 84, METALL, 2, 2.4),
    rr(106, 18, 8, 84, METALL, 2, 2.4),
    rr(14, 98, 32, 7, DUNKEL, 3, 2),
    rr(94, 98, 32, 7, DUNKEL, 3, 2),
    ...brett(28),
    ...brett(60),
    kr(30, 14, 8, ORANGE, 2.4),
    kr(110, 14, 8, ORANGE, 2.4),
    glanz('M26 12 Q28 9 31 9', 2, 0.8),
    glanz('M106 12 Q108 9 111 9', 2, 0.8),
  ])
}

function babyflasche(): Zeichnung {
  return z([0, 0, 76, 134], [
    boden(38, 130, 26),
    pf('M30 26 Q30 20 34 17 Q32 6 38 5 Q44 6 42 17 Q46 20 46 26 Z', '#F0B98E', 2.4),
    rr(20, 26, 36, 14, BLAU, 4, 2.6),
    pf('M20 44 Q14 50 14 60 L14 116 Q14 126 24 126 L52 126 Q62 126 62 116 L62 60 Q62 50 56 44 L56 40 L20 40 Z', GLAS, 2.8),
    { t: 'path', d: 'M15.4 70 L60.6 70 L60.6 116 Q60.6 124.6 52 124.6 L24 124.6 Q15.4 124.6 15.4 116 Z', f: 'papier', s: 'none' },
    linie('M15 70 L61 70', 1.8, GRAU),
    linie('M46 80 L56 80', 2.2),
    linie('M50 91 L56 91', 2.2),
    linie('M46 102 L56 102', 2.2),
    linie('M50 113 L56 113', 2.2),
    glanz('M23 58 L23 108', 3.4, 0.9),
  ])
}

function papierblatt(): Zeichnung {
  return z([0, 0, 100, 124], [
    boden(50, 119, 36),
    g('rotate(-5 50 60)', [
      pf('M18 10 L66 10 L84 28 L84 112 L18 112 Z', 'papier', 2.8),
      pf('M66 10 L66 28 L84 28 Z', GLAS, 2.4),
      linie('M28 104 L74 104', 1.6, '#E6EBF1'),
      linie('M26 20 L26 60', 1.6, '#E6EBF1'),
    ]),
  ])
}

function kinderwagen(): Zeichnung {
  const rad = (x: number): Form[] => [kr(x, 104, 13, DUNKEL, 2.6), kr(x, 104, 7.5, METALL, 1.8), punkt(x, 104, 2.4, T)]
  return z([0, 0, 138, 124], [
    boden(66, 119, 50),
    linie('M40 78 L88 96', 4),
    linie('M92 78 L44 96', 4),
    linie('M100 54 L122 28 L132 28', 4.6),
    pf('M16 50 L108 50 Q108 82 78 82 L46 82 Q16 82 16 50 Z', '#6FB3A8', 2.8),
    pf('M16 50 Q16 12 58 10 L58 50 Z', '#4F9488', 2.8),
    linie('M58 10 Q36 24 34 50', 2),
    kr(74, 42, 11, '#F0CDAD', 2.4),
    { t: 'path', d: 'M69 41 Q71 43 73 41 M76 41 Q78 43 80 41 M72 46 Q75 48.5 78 46', s: T, f: 'none', w: 1.7 },
    pf('M58 50 L108 50 Q107 58 103 64 Q82 58 58 64 Z', CREME, 2.4),
    ...rad(40),
    ...rad(92),
    glanz('M24 58 Q26 68 34 73', 3, 0.6),
  ])
}

function nacht(): Zeichnung {
  const stern = (x: number, y: number, r: number): Form => pf(sternPfad(x, y, r, r * 0.45), GELB, 1.2)
  return z([0, 0, 130, 112], [
    rr(5, 5, 120, 102, '#2E3F6E', 14, 2.8),
    { t: 'path', d: 'M7 84 Q34 70 62 82 Q92 94 123 78 L123 94 Q123 105 111 105 L19 105 Q7 105 7 94 Z', f: '#1F2C52', s: 'none' },
    pf('M96 16 Q82 22 84 37 Q87 52 103 52 Q93 60 80 53 Q68 45 71 31 Q76 16 96 16 Z', '#F8E28B', 2.2),
    stern(26, 26, 7),
    stern(50, 44, 5),
    stern(110, 34, 4.4),
    stern(52, 18, 4),
    stern(20, 56, 4.4),
    rr(30, 66, 30, 26, '#8A6A55', 1, 2.2),
    pf('M25 68 L45 50 L65 68 Z', '#5A3F38', 2.2),
    rr(40, 73, 10, 10, '#FFD96B', 1, 1.8),
    { t: 'rect', x: 5, y: 5, b: 120, h: 102, rx: 14, f: 'none', s: T, w: 2.8 },
  ])
}

function lesezeichen(): Zeichnung {
  return z([0, 0, 120, 112], [
    boden(60, 107, 48),
    pf('M60 28 Q36 16 10 22 L10 94 Q36 88 60 100 Q84 88 110 94 L110 22 Q84 16 60 28 Z', BLAU_D, 2.6),
    pf('M60 28 Q38 18 16 22 L16 88 Q38 84 60 95 Z', CREME, 2.2),
    pf('M60 28 Q82 18 104 22 L104 88 Q82 84 60 95 Z', CREME, 2.2),
    ...[38, 50, 62, 74].map((y): Form => linie(`M25 ${y - 2} Q38 ${y - 3} 51 ${y + 3}`, 1.6, GRAU)),
    ...[62, 74].map((y): Form => linie(`M69 ${y + 3} Q82 ${y - 3} 95 ${y - 2}`, 1.6, GRAU)),
    pf('M72 6 L92 6 L92 58 L82 49 L72 58 Z', ROT, 2.6),
    glanz('M77 12 L77 44', 2.6, 0.6),
  ])
}

function arztkoffer(): Zeichnung {
  return z([0, 0, 130, 108], [
    boden(65, 103, 54),
    { t: 'path', d: 'M46 28 L46 18 Q46 9 55 9 L75 9 Q84 9 84 18 L84 28', f: 'none', s: T, w: 7.6 },
    { t: 'path', d: 'M46 28 L46 18 Q46 9 55 9 L75 9 Q84 9 84 18 L84 28', f: 'none', s: ROT_D, w: 3.4 },
    rr(9, 27, 112, 70, ROT, 11, 2.8),
    rr(9, 27, 112, 17, ROT_D, 9, 0),
    { t: 'rect', x: 9, y: 27, b: 112, h: 70, rx: 11, f: 'none', s: T, w: 2.8 },
    kr(65, 63, 22, 'papier', 2.4),
    pf('M59 48 L71 48 L71 57 L80 57 L80 69 L71 69 L71 78 L59 78 L59 69 L50 69 L50 57 L59 57 Z', GRUEN, 2),
    rr(24, 38, 13, 10, METALL, 2, 2),
    rr(93, 38, 13, 10, METALL, 2, 2),
    glanz('M17 54 L17 84', 3, 0.5),
  ])
}

function kasse(): Zeichnung {
  const tasten: Form[] = [0, 1, 2].flatMap((r) => [0, 1, 2, 3].map((s): Form => rr(35 + s * 13, 50 + r * 9, 9, 6, s === 3 ? GELB : 'papier', 1.6, 1.4)))
  return z([0, 0, 132, 116], [
    boden(66, 111, 56),
    rr(76, 12, 6, 14, DUNKEL, 1, 2),
    rr(54, 5, 52, 18, '#BFE3C4', 4, 2.6),
    linie('M64 14 L72 14 M78 14 L86 14 M91 14 L97 14', 2.6, BLAU_D),
    pf('M30 26 L102 26 L112 80 L20 80 Z', BLAU, 2.8),
    pf('M37 32 L95 32 L97 43 L35 43 Z', BLAU_D, 2),
    ...tasten,
    rr(10, 78, 112, 28, METALL, 5, 2.8),
    rr(48, 86, 36, 8, DUNKEL, 4, 1.8),
    kr(104, 74, 9, GELB, 2.4),
    kr(104, 74, 5, GELB_D, 0),
    glanz('M18 86 L18 98', 2.8, 0.7),
  ])
}

function kleiderhaken(): Zeichnung {
  const haken = (x: number): Form[] => [
    { t: 'path', d: `M${x} 26 L${x} 38 Q${x} 46 ${x + 8} 44`, f: 'none', s: T, w: 6.6 },
    { t: 'path', d: `M${x} 26 L${x} 38 Q${x} 46 ${x + 8} 44`, f: 'none', s: METALL, w: 2.8 },
    kr(x, 20, 4.6, GELB, 2),
  ]
  return z([0, 0, 140, 122], [
    rr(6, 10, 128, 20, HOLZ, 6, 2.8),
    linie('M16 24 L124 24', 1.4, HOLZ_D),
    ...haken(30),
    pf('M22 44 Q32 36 42 44 L56 58 L49 70 L46 66 L46 108 L18 108 L18 66 L15 70 L8 58 Z', ROT, 2.6),
    linie('M32 44 L32 108', 2),
    punkt(36, 62, 2, T),
    punkt(36, 76, 2, T),
    punkt(36, 90, 2, T),
    ...haken(76),
    pf('M66 60 Q66 44 78 44 Q90 44 90 60 Z', GRUEN, 2.4),
    rr(63, 58, 30, 9, '#4F8A45', 4, 2.2),
    ...haken(114),
    pf('M108 44 L118 44 Q124 72 122 104 L106 104 Q104 72 108 44 Z', GELB, 2.4),
    linie('M106 86 L122 86 M106 94 L122 94', 2.2, ORANGE),
  ])
}

const wer = () => kind('zopf', '#6A4630', '#F0CDAD', '#E58F4E', '#4F6D99')

function balancieren(): Zeichnung {
  return z([0, 0, 130, 172], [
    boden(65, 168, 50),
    rr(6, 150, 118, 11, HOLZ, 3, 2.6),
    rr(18, 160, 8, 9, HOLZ_D, 1, 2),
    rr(104, 160, 8, 9, HOLZ_D, 1, 2),
    g('translate(15 0)', figur({
      t: wer(),
      gesicht: zuege('laechelt'),
      armL: { c: [16, 80], h: [2, 74] },
      armR: { c: [84, 80], h: [98, 74] },
      fussL: [45, 142],
      fussR: [58, 142],
      schatten: false,
      vorne: [schuh(44, 145, false), schuh(60, 145, true)],
    })),
  ])
}

function strecken(): Zeichnung {
  return z([0, -14, 110, 178], [
    boden(55, 160, 28),
    g('translate(5 0)', figur({
      t: kind('kurz', '#3A2B22', '#C58C66', '#5B8BD0', '#4E5B73'),
      gesicht: zuege('lacht'),
      armL: { c: [10, 58], h: [18, 4] },
      armR: { c: [90, 58], h: [82, 4] },
      schatten: false,
    })),
  ])
}

function parcours(): Zeichnung {
  const kegel = (x: number, y: number, s: number): Form =>
    g(`translate(${x} ${y}) scale(${s})`, [
      pf('M-5 -34 L5 -34 L15 0 L-15 0 Z', ORANGE, 2.4),
      pf('M-8.6 -21 L8.6 -21 L11.6 -11 L-11.6 -11 Z', 'papier', 1.8),
      rr(-21, -2, 42, 7, ORANGE, 3, 2.4),
    ])
  return z([0, 0, 140, 108], [
    { t: 'path', d: 'M8 96 Q30 60 58 82 Q84 102 100 66 Q110 42 132 48', f: 'none', s: BLAU, w: 4, dash: '8 7' },
    kegel(34, 58, 0.9),
    kegel(82, 62, 0.95),
    kegel(66, 100, 1.05),
    kegel(116, 98, 1.05),
    linie('M120 44 L120 8', 3),
    pf('M120 8 L136 14 L120 21 Z', GRUEN, 2),
  ])
}

function obstnetz(): Zeichnung {
  return z([0, 0, 100, 128], [
    boden(50, 123, 34),
    ...([[34, 96], [64, 98], [49, 74], [30, 70], [69, 72]] as [number, number][]).map(([x, y]): Form => kr(x, y, 15, ORANGE, 2.2)),
    ...([[34, 90], [64, 92], [49, 68]] as [number, number][]).map(([x, y]): Form => punkt(x, y, 1.8, HOLZ_D)),
    { t: 'path', d: 'M44 34 Q12 54 13 86 Q14 118 50 118 Q86 118 87 86 Q88 54 56 34 Z', f: ROT, s: T, w: 2.6, o: 0.22 },
    { t: 'path', d: 'M44 34 Q12 54 13 86 Q14 118 50 118 Q86 118 87 86 Q88 54 56 34 Z', f: 'none', s: T, w: 2.6 },
    ...['M36 40 L84 100', 'M24 52 L70 114', 'M15 74 L50 118', 'M50 36 L87 80', 'M64 40 L16 100', 'M76 52 L30 114', 'M85 74 L50 118', 'M50 36 L13 80'].map((d) => linie(d, 1.5, ROT_D)),
    rr(41, 27, 18, 9, GELB, 3, 2.2),
    pf('M43 27 Q32 10 42 7 Q50 5 50 27 Z', ROT, 2.2),
    pf('M57 27 Q68 10 58 7 Q50 5 50 27 Z', ROT, 2.2),
  ])
}

function kinderkopf(): Zeichnung {
  // nur der Kopf der Figur (ohne Körper), damit das Wort eindeutig ist
  const t = { ...wer(), haar: 'kurz' as const }
  const formen = figur({ t, gesicht: zuege('lacht'), armL: null, armR: null, schatten: false }).slice(6)
  return z([18, 8, 64, 68], formen.filter((f) => f.t !== 'rect' && !(f.t === 'path' && (f.f === t.shirt || (f.f === t.haut && f.w === 2)))))
}

function frage(): Zeichnung {
  return z([0, 0, 120, 112], [
    pf('M20 8 L100 8 Q114 8 114 22 L114 66 Q114 80 100 80 L58 80 L36 102 L38 80 L20 80 Q6 80 6 66 L6 22 Q6 8 20 8 Z', '#CFE6F6', 2.8),
    { t: 'path', d: 'M46 34 Q46 21 60 21 Q75 21 75 34 Q75 42 66 46 Q60 49 60 56', f: 'none', s: BLAU_D, w: 7.4 },
    kr(60, 67, 4.4, BLAU_D, 0),
    glanz('M15 30 Q15 17 26 16', 3, 0.9),
  ])
}

function seil(): Zeichnung {
  const d = 'M22 20 Q8 70 44 84 Q84 98 92 66 Q98 40 72 42 Q46 46 58 78 Q74 112 112 92 Q136 78 118 24'
  const griff = (x: number, y: number, w: number): Form => g(`translate(${x} ${y}) rotate(${w})`, [rr(-6, -20, 12, 28, HOLZ, 5, 2.4), linie('M-6 -11 L6 -11', 1.8, HOLZ_D)])
  return z([0, -8, 140, 120], [
    { t: 'path', d, f: 'none', s: T, w: 9 },
    { t: 'path', d, f: 'none', s: '#6FB3A8', w: 4.8 },
    griff(22, 16, 8),
    griff(118, 20, -8),
  ])
}

function reifen(): Zeichnung {
  return z([0, 0, 120, 124], [
    boden(60, 119, 34),
    kr(60, 60, 54, 'none', 2.6),
    { t: 'circle', cx: 60, cy: 60, r: 49, f: 'none', s: ROT, w: 9 },
    { t: 'circle', cx: 60, cy: 60, r: 49, f: 'none', s: GELB, w: 9, dash: '26 25.3' },
    kr(60, 60, 54, 'none', 2.6),
    kr(60, 60, 44, 'none', 2.6),
  ])
}

function maeppchen(): Zeichnung {
  // Federmäppchen: liegende Rolle mit Reißverschluss, Stift und Lineal schauen heraus
  return z([0, 0, 140, 104], [
    boden(70, 98, 52),
    g('translate(46 34) rotate(-14)', [pf('M-5 -26 L0 -36 L5 -26 Z', HOLZ, 2), rr(-5, -26, 10, 40, GELB, 1, 2.2)]),
    g('translate(70 30) rotate(4)', [pf('M-5 -20 L0 -30 L5 -20 Z', HOLZ, 2), rr(-5, -20, 10, 38, ROT, 1, 2.2)]),
    g('translate(95 32) rotate(12)', [rr(-7, -26, 14, 44, '#CFE6F6', 1.5, 2.2), linie('M-7 -18 L-2 -18 M-7 -11 L-2 -11 M-7 -4 L-2 -4', 1.6)]),
    rr(8, 42, 124, 52, BLAU, 18, 2.8),
    linie('M20 54 L112 54', 6.6, T),
    { t: 'path', d: 'M20 54 L112 54', f: 'none', s: '#FFFFFF', w: 2.6, dash: '3 3' },
    rr(108, 49, 14, 10, GELB, 3, 2.2),
    linie('M115 59 L115 70', 2.4),
    glanz('M17 74 Q18 84 28 86', 3, 0.7),
  ])
}

export const NEU_KARTEN: Record<string, () => Zeichnung> = {
  bauzaun,
  babyflasche,
  papierblatt,
  kinderwagen,
  nacht,
  lesezeichen,
  arztkoffer,
  kasse,
  kleiderhaken,
  balancieren,
  strecken,
  parcours,
  obstnetz,
  kinderkopf,
  frage,
  seil,
  reifen,
  maeppchen,
}
