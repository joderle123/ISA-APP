// Funkenreich: kleiner Zufallsgenerator mit Startwert (mulberry32). Felder sehen dadurch immer gleich aus.
export function zufall(seed) {
  let a = (typeof seed === 'number' ? seed : hash(String(seed))) >>> 0;
  const r = {
    next() { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
    int(lo, hi) { return lo + Math.floor(r.next() * (hi - lo + 1)); },
    wahl(arr) { return arr[Math.floor(r.next() * arr.length)]; },
    chance(p) { return r.next() < p; },
    // gewichtete Wahl aus [[wert, gewicht], …]
    gewichtet(liste) { let s = 0; for (const e of liste) s += e[1]; let x = r.next() * s; for (const e of liste) { x -= e[1]; if (x <= 0) return e[0]; } return liste[liste.length - 1][0]; },
  };
  return r;
}
export function hash(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; }
// Spiel-Zufall (nicht reproduzierbar nötig)
export const rnd = zufall((Date.now() ^ 0x5bd1e995) >>> 0);
