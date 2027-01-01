// 🚗 Fahrschule: das Straßennetz als reine Rechnung (kein Bild). Maße in Metern, x = Osten, z = Süden, Rechtsverkehr.
// Arten von Kreuzungen: rvl = rechts vor links, schild = Haupt- und Nebenstraße, ampel, kreis, ecke (nur eine Kurve).
export const SPUR = 1.75, HALB = 3.6;
const K = (x, z, art, o = {}) => ({ x, z, art, r: art === 'ampel' ? 13 : art === 'kreis' ? 17.5 : art === 'ecke' ? 9 : 9.5, ...o });
export const KNOTEN = {
  A0: K(0, 0, 'ecke'), B0: K(85, 0, 'ecke'), C0: K(190, 0, 'ecke'), D0: K(300, 0, 'schild', { haupt: ['C0', 'E0'], tafel: 'achten' }), E0: K(410, 0, 'schild', { haupt: ['D0', 'L'], tafel: 'stop' }),
  A1: K(0, 100, 'rvl'), B1: K(85, 100, 'rvl'), C1: K(190, 100, 'ampel'), D1: K(300, 100, 'kreis'), E1: K(410, 100, 'schild', { haupt: ['E0', 'E2'], tafel: 'achten' }),
  A2: K(0, 200, 'ecke'), B2: K(85, 200, 'rvl'), C2: K(190, 200, 'schild', { haupt: ['B2', 'D2'], tafel: 'stop' }), D2: K(300, 200, 'schild', { haupt: ['C2', 'E2'], tafel: 'stop' }), E2: K(410, 200, 'schild', { haupt: ['D2', 'M'], tafel: 'achten' }),
  L: K(640, 0, 'ecke', { r: 0.01 }), M: K(640, 200, 'ecke', { r: 0.01 }),
};
// Kanten: a, b, Tempo (Zahl oder zwei Zahlen: bis zur Mitte das erste, danach das zweite), zebra = Abstand von a auf der Mittellinie
const S = (a, b, v, o = {}) => ({ a, b, v: Array.isArray(v) ? v : [v, v], ...o });
export const KANTEN = [
  S('A0', 'B0', 30), S('A0', 'A1', 30), S('B0', 'B1', 30), S('A1', 'B1', 30), S('A1', 'A2', 30), S('B1', 'B2', 30), S('A2', 'B2', 30),
  S('B1', 'C1', [30, 50]), S('B2', 'C2', [30, 50]), S('C0', 'C1', 50), S('C0', 'D0', 50, { zebra: 55 }), S('D0', 'E0', 50), S('C1', 'D1', 50), S('C1', 'C2', 50, { zebra: 56 }),
  S('D0', 'D1', 50), S('D1', 'E1', 50, { zebra: 56 }), S('D1', 'D2', 50), S('C2', 'D2', 50), S('D2', 'E2', 50, { halt: 50 }), S('E0', 'E1', 50), S('E1', 'E2', 50),
  S('E0', 'L', [50, 90], { orts: 45 }), S('L', 'M', 70, { bogen: 1 }), S('E2', 'M', [50, 90], { orts: 45 }),
];
const L2 = Math.hypot, lerp = (a, b, t) => a + (b - a) * t;
const KMAP = new Map(); for (const k of KANTEN) { KMAP.set(k.a + k.b, [k, 0]); KMAP.set(k.b + k.a, [k, 1]); }
export const NACHBARN = Object.fromEntries(Object.keys(KNOTEN).map((n) => [n, KANTEN.flatMap((k) => (k.a === n ? [k.b] : k.b === n ? [k.a] : []))]));
// Linie mit Längenmaß: pts = [[x, z] …]
export function linie(pts) { const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + L2(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, s, L: s[s.length - 1] }; }
export function beiS(l, s) { const n = l.pts.length; s = Math.max(0, Math.min(l.L, s)); let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (l.s[m] <= s) a = m; else b = m; } const p = l.pts[a], q = l.pts[b], d = l.s[b] - l.s[a] || 1, t = (s - l.s[a]) / d; return { x: lerp(p[0], q[0], t), z: lerp(p[1], q[1], t), dx: (q[0] - p[0]) / d, dz: (q[1] - p[1]) / d }; }
export function naehe(l, x, z, von = 0, bis = Infinity) { let best = { d: 1e9, s: 0, seite: 0 }; for (let i = 1; i < l.pts.length; i++) { if (l.s[i] < von || l.s[i - 1] > bis) continue; const p = l.pts[i - 1], q = l.pts[i], dx = q[0] - p[0], dz = q[1] - p[1], n = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / n)), fx = x - p[0] - dx * t, fz = z - p[1] - dz * t, d = L2(fx, fz); if (d < best.d) best = { d, s: l.s[i - 1] + Math.sqrt(n) * t, seite: Math.sign(dx * fz - dz * fx) || 1 }; } return best; }   // seite > 0: rechts der Linie
// Mittellinie der Kante a → b (Punkte vom Knoten bis zum Knoten)
const MITTE = new Map();
export function mitte(a, b) { const key = a + b; if (MITTE.has(key)) return MITTE.get(key); const [k, um] = KMAP.get(key), A = KNOTEN[k.a], B = KNOTEN[k.b]; let p = []; if (k.bogen) { for (let i = 0; i <= 60; i++) { const w = -Math.PI / 2 + Math.PI * i / 60; p.push([A.x + Math.cos(w) * 100, 100 + Math.sin(w) * 100]); } } else { const n = Math.max(2, Math.round(L2(B.x - A.x, B.z - A.z) / 4)); for (let i = 0; i <= n; i++) p.push([lerp(A.x, B.x, i / n), lerp(A.z, B.z, i / n)]); } if (um) p = p.reverse(); const l = linie(p); MITTE.set(key, l); return l; }
export const kante = (a, b) => KMAP.get(a + b)[0], gibtKante = (a, b) => KMAP.has(a + b);
export const tempoBei = (a, b, s) => { const [k, um] = KMAP.get(a + b), h = k.orts ? k.orts : mitte(a, b).L / 2, q = um ? mitte(a, b).L - s : s; return q < h ? k.v[0] : k.v[1]; };   // s auf der Mittellinie ab Knoten a
// Fahrspur a → b: von hinter der Kreuzung a bis zur Haltelinie vor b
const SPUREN = new Map();
export function spur(a, b) { const key = a + b; if (SPUREN.has(key)) return SPUREN.get(key); const m = mitte(a, b), s0 = KNOTEN[a].r, s1 = m.L - KNOTEN[b].r, n = Math.max(2, Math.round((s1 - s0) / 3)), p = []; for (let i = 0; i <= n; i++) { const q = beiS(m, lerp(s0, s1, i / n)); p.push([q.x - q.dz * SPUR, q.z + q.dx * SPUR]); } const l = linie(p); Object.assign(l, { a, b, s0, art: 'spur' }); SPUREN.set(key, l); return l; }
const richt = (von, zu) => { const A = KNOTEN[von], B = KNOTEN[zu], d = L2(B.x - A.x, B.z - A.z); return [(B.x - A.x) / d, (B.z - A.z) / d]; };
// Abbiegung: gerade, rechts, links, zurück (aus Sicht des Fahrzeugs, das von a über n nach b fährt)
export function wohin(a, n, b) { if (a === b) return 'um'; const [x, z] = richt(a, n), [u, w] = richt(n, b), k = x * w - z * u, d = x * u + z * w; return d > 0.7 ? 'gerade' : k > 0 ? 'rechts' : 'links'; }
const RING = 11;
const WEGE = new Map();
export function bogen(a, n, b) {   // Weg durch die Kreuzung, von Haltelinie bis zum Beginn der nächsten Spur
  const key = a + n + b; if (WEGE.has(key)) return WEGE.get(key); const A = spur(a, n), B = spur(n, b), p0 = A.pts[A.pts.length - 1], p1 = B.pts[0], K0 = KNOTEN[n]; let p = [];
  if (K0.art === 'kreis') { const w0 = Math.atan2(p0[1] - K0.z, p0[0] - K0.x), w1 = Math.atan2(p1[1] - K0.z, p1[0] - K0.x), e = 0.5; let von = w0 - e, bis = w1 + e; while (bis > von - 0.05) bis -= Math.PI * 2; if (a !== b && bis < von - Math.PI * 2 + 0.3) bis += Math.PI * 2; const P = (w) => [K0.x + Math.cos(w) * RING, K0.z + Math.sin(w) * RING], m = 26; const q0 = P(von), q1 = P(bis), d0 = richt(a, n), d1 = richt(n, b); const be = (A0, da, B0, db, k) => { const o = []; for (let i = 0; i < 8; i++) { const t = i / 8, u = 1 - t, l = L2(B0[0] - A0[0], B0[1] - A0[1]) * k; const c0 = [A0[0] + da[0] * l, A0[1] + da[1] * l], c1 = [B0[0] - db[0] * l, B0[1] - db[1] * l]; o.push([0, 1].map((j) => u * u * u * A0[j] + 3 * u * u * t * c0[j] + 3 * u * t * t * c1[j] + t * t * t * B0[j])); } return o; };
    p.push(...be(p0, d0, q0, [Math.sin(von), -Math.cos(von)], 0.4)); for (let i = 0; i < m; i++) p.push(P(lerp(von, bis, i / m))); p.push(...be(q1, [Math.sin(bis), -Math.cos(bis)], p1, d1, 0.4)); p.push(p1); }
  else { const [x, z] = richt(a, n), [u, w] = richt(n, b), k = x * w - z * u; if (Math.abs(k) < 0.3) { for (let i = 0; i <= 8; i++) p.push([lerp(p0[0], p1[0], i / 8), lerp(p0[1], p1[1], i / 8)]); } else { const c = Math.abs(x) > 0.5 ? [p1[0], p0[1]] : [p0[0], p1[1]], f = 0.56; for (let i = 0; i <= 18; i++) { const t = i / 18, q = 1 - t, c0 = [0, 1].map((j) => lerp(p0[j], c[j], f)), c1 = [0, 1].map((j) => lerp(p1[j], c[j], f)); p.push([0, 1].map((j) => q * q * q * p0[j] + 3 * q * q * t * c0[j] + 3 * q * t * t * c1[j] + t * t * t * p1[j])); } } }
  const l = linie(p); Object.assign(l, { a, n, b, art: 'bogen', wo: wohin(a, n, b) }); WEGE.set(key, l); return l;
}
// Kreuzen sich zwei Wege? → [Weg auf l1 bis dort, Weg auf l2 bis dort] oder null
const KREUZ = new Map();
export function kreuzt(a1, n, b1, a2, b2, nah = 2.3) { const key = [a1, n, b1, a2, b2].join(); if (KREUZ.has(key)) return KREUZ.get(key); const l1 = bogen(a1, n, b1), l2 = bogen(a2, n, b2); let r = null; if (a1 !== a2) for (let s = 0; s <= l1.L && !r; s += 0.7) { const p = beiS(l1, s), q = naehe(l2, p.x, p.z); if (q.d < nah) r = [s, q.s]; } KREUZ.set(key, r); return r; }
export const vonRechts = (ich, n, anderer) => { const [x, z] = richt(ich, n), [u, w] = richt(n, anderer); return x * w - z * u > 0.5; };   // steht „anderer“ rechts von mir?
// Hat der andere Vorfahrt vor mir? (a = woher, b = wohin). Grund = Regel, die entscheidet
export function vorrang(n, ich, du) {
  const k = KNOTEN[n]; if (!kreuzt(ich.a, n, ich.b, du.a, du.b)) return null; if (k.art === 'kreis') return null;
  if (k.art === 'schild') { const r = (x) => (k.haupt.includes(x.a) ? 1 : 0), d = r(du) - r(ich); if (d > 0) return k.tafel === 'stop' ? 'stop' : 'achten'; if (d < 0) return null; }
  const gegen = wohin(ich.a, n, du.a) === 'gerade';
  if (gegen) return wohin(ich.a, n, ich.b) === 'links' && wohin(du.a, n, du.b) !== 'links' ? 'gegen' : null;
  if (k.art === 'ampel') return null; return vonRechts(ich.a, n, du.a) ? 'rechts' : null;
}
// Ampel: Nord-Süd und West-Ost abwechselnd. Zeiten in Sekunden
export const AMPEL = { gruen: 13, gelb: 3, rot: 2.2 }; const AP = (AMPEL.gruen + AMPEL.gelb + AMPEL.rot) * 2;
export function ampel(a, n, t) { const ns = Math.abs(KNOTEN[a].x - KNOTEN[n].x) < 1, q = (((t + (ns ? 0 : AP / 2)) % AP) + AP) % AP; return q < AMPEL.gruen ? 'gruen' : q < AMPEL.gruen + AMPEL.gelb ? 'gelb' : q > AP - 1.3 ? 'rotgelb' : 'rot'; }
// Wer fährt in welcher Reihenfolge? Autos [{ id, a, b }] → Gruppen; null, wenn alle aufeinander warten
export function reihenfolge(n, autos) { let rest = autos.slice(); const o = []; while (rest.length) { const frei = rest.filter((x) => rest.every((y) => y === x || !vorrang(n, x, y))); if (!frei.length) return null; o.push(frei.map((x) => x.id)); rest = rest.filter((x) => !frei.includes(x)); } return o; }
// Strecke aus Knoten → Wegstücke (Spur, Bogen, Spur …)
export function strecke(kn) { const o = []; for (let i = 0; i < kn.length - 1; i++) { o.push(spur(kn[i], kn[i + 1])); if (i < kn.length - 2) o.push(bogen(kn[i], kn[i + 1], kn[i + 2])); } return o; }
// Wo ist ein Punkt? Nächste Mittellinie, Abstand, Seite; im Bereich einer Kreuzung auch der Knoten
export function ort(x, z) { let b = null; for (const k of KANTEN) { const q = naehe(mitte(k.a, k.b), x, z); if (!b || q.d < b.d) b = { ...q, a: k.a, b: k.b }; } let kn = null; for (const [n, k] of Object.entries(KNOTEN)) if (k.r > 1 && L2(x - k.x, z - k.z) < (k.art === 'kreis' ? 17 : k.r)) kn = n; return { ...b, knoten: kn }; }
export const MINKREIS = { innen: 7.2, aussen: 14.8, ring: RING };
