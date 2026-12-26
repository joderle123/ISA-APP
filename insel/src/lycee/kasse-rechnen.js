// Geld rechnen für „An der Kasse“ (kasse.js). Alles in Cent. Preise sind erfunden.
export const GELD = [5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];
export const WARE = [['🥪', 'Sandwich', 340], ['🥐', 'Croissant', 130], ['🍎', 'Apfel', 60], ['💧', 'Wasser', 110], ['🧃', 'Saft', 180], ['🍌', 'Banane', 50], ['🥗', 'Salat', 460], ['🍕', 'Pizza', 390], ['🍪', 'Keks', 90], ['🥛', 'Milch', 120], ['🍇', 'Trauben', 215], ['🥨', 'Brezel', 145], ['🍫', 'Schokolade', 175], ['🍲', 'Suppe', 325]];
export const euro = (c) => Math.floor(c / 100) + ',' + String(c % 100).padStart(2, '0') + ' €';
export const wenigste = (c) => { const l = []; for (const g of GELD) while (c >= g) { l.push(g); c -= g; } return l; };   // beim Euro ist „immer das größte“ auch das wenigste
const eins = (l, z) => l[Math.floor(z() * l.length)], misch = (l, z) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
// stufe 0: ganze 10 Cent, 1: 5 Cent, 2: einzelne Cent
export function kunde(stufe, zufall = Math.random) {
  for (;;) { const n = 1 + Math.floor(zufall() * 3), l = misch(WARE, zufall).slice(0, n).map(([s, t, p]) => [s, t, stufe === 0 ? Math.round(p / 10) * 10 : stufe === 1 ? p : p - 1 - Math.floor(zufall() * 4)]), summe = l.reduce((a, x) => a + x[2], 0), scheine = [500, 1000, 2000, 5000].filter((x) => x > summe && x < summe * 6 + 300); if (!scheine.length) continue; let gibt = eins(scheine.slice(0, 2), zufall); return { l, summe, gibt, zurueck: gibt - summe }; } }
// Portemonnaie, mit dem der Betrag genau aufgeht, plus Geld, das ablenkt
export function boerse(zufall = Math.random) { for (;;) { const g = [2000, 1000, 500, 200, 200, 100, 100, 50, 50, 20, 20, 10, 10, 5, 5, 2, 2, 1], b = misch(g, zufall).slice(0, 10), loes = misch(b, zufall).slice(0, 3 + Math.floor(zufall() * 3)), summe = loes.reduce((a, x) => a + x, 0); if (summe < 150 || summe > 2600) continue; return { boerse: b.sort((a, c) => c - a), summe, loes }; } }
export function reicht(zufall = Math.random) { const hat = eins([500, 1000, 1000, 1500], zufall), soll = zufall() < 0.5; for (;;) { const n = 3 + Math.floor(zufall() * 3), l = misch(WARE, zufall).slice(0, n).map(([s, t, p]) => [s, t, p - 1]), summe = l.reduce((a, x) => a + x[2], 0), d = Math.abs(hat - summe); if (d < 25 || d > hat * 0.32) continue; if ((summe <= hat) !== soll) continue; return { hat, l, summe, ja: summe <= hat }; } }
export function hochzaehlen(von, bis) { const o = []; let s = von; for (const g of wenigste(bis - von).reverse()) { s += g; o.push([g, s]); } return o; }
