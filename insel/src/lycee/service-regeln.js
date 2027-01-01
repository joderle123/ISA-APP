// „Probetag im Service“: Regeln ohne Grafik. Das Tablett steht auf einer Hand in der Mitte: Es zählt, wo das Gewicht liegt.
export const RUNDEN = {
  laden: { sy: '⚖️', titel: 'Tablett beladen', text: 'Alles drauf, und nichts kippt. Das Gewicht gehört in die Mitte.' },
  saal: { sy: '🚶', titel: 'Durch den Saal', text: 'Ruhig gehen, ausweichen, rechtzeitig langsamer werden.' },
  tisch: { sy: '👂', titel: 'Am Tisch', text: 'Zuhören, merken, servieren. Das Tablett bleibt dabei im Gleichgewicht.' },
};
export const DINGE = { wasser: { kg: 0.35, r: 0.034 }, saft: { kg: 0.4, r: 0.034 }, cola: { kg: 0.4, r: 0.034 }, kaffee: { kg: 0.35, r: 0.052 }, flasche: { kg: 1.2, r: 0.04 }, suppe: { kg: 0.75, r: 0.066 }, torte: { kg: 0.4, r: 0.066 } };
export const TR = 0.2, TKG = 0.5, GRENZE = 0.058, ZEIT = 0.9;
export const LADUNGEN = [['wasser', 'saft', 'kaffee'], ['flasche', 'wasser', 'wasser', 'cola'], ['suppe', 'suppe', 'flasche', 'kaffee', 'saft']];
// l = [{ art, x, z }] → Schwerpunkt auf dem Tablett
export function schwer(l) { let m = TKG, x = 0, z = 0; for (const d of l) { const k = DINGE[d.art].kg; m += k; x += k * d.x; z += k * d.z; } return [x / m, z / m]; }
// 0 = im Lot, ab 1 kippt es
export const kippt = (l) => Math.hypot(...schwer(l)) / GRENZE;
export const passt = (l, art, x, z, ohne = null) => Math.hypot(x, z) + DINGE[art].r <= TR - 0.004 && l.every((d) => d === ohne || Math.hypot(d.x - x, d.z - z) >= DINGE[d.art].r + DINGE[art].r + 0.003);
// ---------- Gang durch den Saal: s = Weg, x = seitlich (Gang ist 2,5 m breit)
export const GANG = 1.2, TEMPO = 1.35, KOERPER = 0.3;
// art: stuhl (wird zurückgeschoben), gast (quert), kellner (kommt entgegen), tasche, nass (steht fest); ab = Abstand, bei dem es losgeht
export const WEGE = [
  { lang: 19, was: ['saft', 'wasser', 'kaffee'], dinge: [{ art: 'tasche', s: 4.5, x: 0.45 }, { art: 'stuhl', s: 8, x: -1, ab: 3.4 }, { art: 'gast', s: 12, x: 1, ab: 4.6 }, { art: 'nass', s: 15.5, x: -0.35 }] },
  { lang: 27, was: ['flasche', 'wasser', 'wasser', 'cola'], dinge: [{ art: 'nass', s: 4, x: 0.4 }, { art: 'kellner', s: 12, x: 0.5, ab: 7.5 }, { art: 'stuhl', s: 10.8, x: 1, ab: 3 }, { art: 'gast', s: 15, x: -1, ab: 4 }, { art: 'tasche', s: 17.6, x: -0.5 }, { art: 'stuhl', s: 20, x: -1, ab: 2.8 }, { art: 'stuhl', s: 22.4, x: 1, ab: 2.8 }] },
];
// Schwappen: gedämpftes Pendel, das die Beschleunigung spürt. 1 = ein Glas fällt
export function schwappe(S, ax, az, dt) { const w = 7.5, d = 0.34; for (const [p, v, a] of [['x', 'vx', ax], ['z', 'vz', az]]) { S[v] += (-w * w * S[p] - 2 * d * w * S[v] - a * 7.6) * dt; S[p] += S[v] * dt; } return Math.hypot(S.x, S.z); }
// Seitlich und vorwärts: folgt dem Finger mit begrenzter Beschleunigung
export function geh(G, zielX, zielV, dt) { const v0 = G.vx, w0 = G.v, zv = Math.max(-1.9, Math.min(1.9, (zielX - G.x) * 3.2)), a = 11 * dt, b = (zielV < G.v ? 4.6 : 2) * dt; G.vx += Math.max(-a, Math.min(a, (zv - G.vx) * Math.min(1, dt * 7))); G.v += Math.max(-b, Math.min(b, (zielV - G.v) * Math.min(1, dt * 5))); G.x = Math.max(-GANG, Math.min(GANG, G.x + G.vx * dt)); G.s += G.v * dt; return [(G.vx - v0) / dt, (G.v - w0) / dt]; }
// ---------- Tische: sitze = was jede Person bestellt, tablett = Anfang im Lot
export const TISCHE = [
  { sitze: ['kaffee', 'wasser', 'saft'], tablett: [['saft', -0.1, 0.03], ['kaffee', 0.095, 0.05], ['wasser', 0.01, -0.115]] },
  { sitze: ['suppe', 'cola', 'kaffee', 'torte'], tablett: [['suppe', -0.085, -0.04], ['torte', 0.1, 0.07], ['cola', 0.08, -0.095], ['kaffee', -0.03, 0.115]] },
];
export const sterne = (rot) => (rot <= 0 ? 3 : rot <= 2 ? 2 : 1);
