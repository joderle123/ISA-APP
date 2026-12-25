// Rechnen für den Tresor im CDI: Zahlenkarten verbinden, bis der Code entsteht. Ohne DOM, damit es prüfbar ist (tests/lycee-tresor.mjs).
export const STUFEN = {
  l: { karten: 3, von: 1, bis: 10, zeichen: ['+', '−'], ziel: [3, 24], schritte: 2 },
  m: { karten: 4, von: 2, bis: 12, zeichen: ['+', '−', '×'], ziel: [15, 100], schritte: 2 },
  s: { karten: 5, von: 2, bis: 15, zeichen: ['+', '−', '×', '÷'], ziel: [40, 250], schritte: 3 },
};
// Ergebnis oder null, wenn es keine ganze positive Zahl gibt. Bei Minus kommt die größere Zahl nach vorn, bei Geteilt auch.
export function rechne(a, z, b) {
  if (z === '+') return a + b;
  if (z === '×') return a * b;
  const g = Math.max(a, b), k = Math.min(a, b);
  if (z === '−') return g - k || null;
  return k > 0 && g % k === 0 ? g / k : null;
}
export const zeile = (a, z, b) => (z === '−' || z === '÷' ? Math.max(a, b) + ' ' + z + ' ' + Math.min(a, b) : a + ' ' + z + ' ' + b) + ' = ' + rechne(a, z, b);
// Alle erreichbaren Zahlen mit dem kürzesten Weg: Map Zahl → [[a, zeichen, b], …]
export function wege(zahlen, zeichen, grenze = 2000) {
  const best = new Map(), gesehen = new Set();
  const geh = (l, weg) => {
    const k = l.slice().sort((x, y) => x - y).join(',') + '|' + weg.length; if (gesehen.has(k)) return; gesehen.add(k);
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) for (const z of zeichen) {
      const e = rechne(l[i], z, l[j]); if (e === null || e > grenze) continue;
      const w = [...weg, [l[i], z, l[j]]]; if (!best.has(e) || best.get(e).length > w.length) best.set(e, w);
      const rest = l.filter((_, n) => n !== i && n !== j); if (rest.length) geh([...rest, e], w);
    }
  };
  geh(zahlen, []); return best;
}
export function aufgabe(stufe, zufall = Math.random) {
  const T = STUFEN[stufe];
  for (let n = 0; n < 200; n++) {
    const karten = Array.from({ length: T.karten }, () => T.von + Math.floor(zufall() * (T.bis - T.von + 1))); if (new Set(karten).size < T.karten - 1) continue;
    const w = [...wege(karten, T.zeichen)].filter(([e, x]) => e >= T.ziel[0] && e <= T.ziel[1] && !karten.includes(e) && x.length >= T.schritte && (stufe === 'l' || x.some((s) => s[1] === '×' || s[1] === '÷')));
    if (w.length) { const [ziel, weg] = w[Math.floor(zufall() * w.length)]; return { karten, ziel, weg }; }
  }
  return stufe === 'l' ? { karten: [4, 9, 6], ziel: 7, weg: [[4, '+', 9], [13, '−', 6]] } : { karten: [3, 8, 5, 2].concat(stufe === 's' ? [10] : []), ziel: 29, weg: [[3, '×', 8], [24, '+', 5]] };
}
