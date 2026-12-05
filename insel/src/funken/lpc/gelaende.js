// Funkenreich – Gelände mit weichen Rändern (LPC-Terrain, CC-BY-SA 3.0 / GPL 3.0, siehe DANK.md). bilder = { gelaende: Bild von gelaende/gelaende.png, … }
// Jede Geländeart ist im Atlas ein Block aus 3 × 6 Kacheln (32 px):
//   (0,0),(0,1)  kleine Einzelflecken (Deko)        (1..2, 0..1)  Innenecken (Gelände mit Loch)
//   (0..2, 2..4) Außenform 3 × 3                    (0..2, 5)     volle Kacheln (drei Varianten)
// Die Karte speichert Gelände an den ECKEN der Kacheln (Gitter (B+1) × (H+1)). Jede Kachel schaut auf ihre vier Ecken
// (oben links, oben rechts, unten links, unten rechts) und nimmt das passende Stück. So entstehen runde Ränder.
export const BLOECKE = {
  // Atlas 'gelaende' = gelaende/gelaende.png. [Spalte, Zeile] der linken oberen Kachel des Blocks. opak = Block hat eigenen Hintergrund
  gras: ['gelaende', 21, 0], grasDunkel: ['gelaende', 21, 6], erde: ['gelaende', 15, 0], erdeDunkel: ['gelaende', 18, 0], lava: ['gelaende', 15, 6], schotter: ['gelaende', 18, 6],
  loch: ['gelaende', 24, 0], abgrund: ['gelaende', 27, 0], sand: ['gelaende', 0, 9], teich: ['gelaende', 9, 9, false, 'mitte'],
  waldboden: ['gelaende', 6, 24], erdeRot: ['gelaende', 3, 26], grasBlumen: ['gelaende', 21, 6, false, 'blumen'],
  wasserSand: ['gelaende', 3, 9, true], teichGras: ['gelaende', 6, 9, true],
};
// Maske: oben links 8, oben rechts 4, unten links 2, unten rechts 1 → Liste von [dx, dy] im Block
const STUECK = {
  1: [[0, 2]], 3: [[1, 2]], 2: [[2, 2]], 5: [[0, 3]], 10: [[2, 3]], 4: [[0, 4]], 12: [[1, 4]], 8: [[2, 4]],
  14: [[1, 0]], 13: [[2, 0]], 11: [[1, 1]], 7: [[2, 1]],
  9: [[2, 4], [0, 2]], 6: [[0, 4], [2, 2]],
};
export function stueckeFuer(maske, zufall, voll) {
  if (maske === 15) return voll === 'mitte' ? [[1, 3]] : voll === 'blumen' ? [[Math.floor(zufall * 3), 5]] : [[Math.floor(zufall * 3), 5]];
  return STUECK[maske] || [];
}

// Eine Schicht in eine Leinwand zeichnen. ecke(i, j) → true/false für Ecke i (0..B), j (0..H). Gibt die Zahl der Kacheln zurück.
export function zeichneSchicht(ctx, bilder, block, B, H, ecke, { k = 32, seed = 1 } = {}) {
  const [atlas, bx, by, , voll] = BLOECKE[block];
  const img = bilder[atlas]; let n = 0;
  let s = seed >>> 0; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let j = 0; j < H; j++) for (let i = 0; i < B; i++) {
    const m = (ecke(i, j) ? 8 : 0) | (ecke(i + 1, j) ? 4 : 0) | (ecke(i, j + 1) ? 2 : 0) | (ecke(i + 1, j + 1) ? 1 : 0);
    const z = rnd();
    if (!m) continue;
    for (const [dx, dy] of stueckeFuer(m, z, voll)) { ctx.drawImage(img, (bx + dx) * 32, (by + dy) * 32, 32, 32, i * k, j * k, k, k); n++; }
  }
  return n;
}
