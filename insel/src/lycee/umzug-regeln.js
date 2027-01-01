// Regeln zu „Umzug“: wie stark es beim Heben am Rücken zieht, und wie ein Möbelstück durch Türen und um Ecken passt.
// Hebe-Regeln nach DGUV-Information 208-033 und AUVA M 025: nah am Körper, aus den Beinen, ohne Ruck, mit den Füßen drehen, Schweres zu zweit mit gemeinsamem Zählen.
export const RUNDEN = {
  heben: { sy: '📦', titel: 'Kisten heben', text: 'Stell dich richtig hin, geh runter und heb aus den Beinen.' },
  ecke: { sy: '🛋️', titel: 'Um die Ecke tragen', text: 'Zu zweit mit Regal und Sofa durch Flur und Tür.' },
  eng: { sy: '🚪', titel: 'Richtig eng', text: 'Drei Wohnungen, kaum Platz. Ohne Kratzer.' },
};
export const KISTEN = [{ id: 'kissen', kg: 4, b: 0.5, h: 0.42 }, { id: 'kueche', kg: 11, b: 0.4, h: 0.34 }, { id: 'buecher', kg: 14, b: 0.34, h: 0.3 }, { id: 'werkzeug', kg: 34, b: 0.84, h: 0.38, g: 0.24 }];
export const gefuehl = (kg) => (kg < 7 ? 'leicht' : kg < 25 ? 'schwer' : 'zu schwer');
const GRENZE = { gelb: 0.78, rot: 1.15 };
export const farbe = (z) => (z < GRENZE.gelb ? 0 : z < GRENZE.rot ? 1 : 2);
// Zug am Rücken (1 = Grenze): kg, Abstand zur Last, Vorbeuge in Bogenmaß, Tempo beim Heben in m/s, Verdrehen in Bogenmaß
export const zug = ({ kg, d, neig, v = 0, dreh = 0 }) => (kg / 15) * (0.25 + 1.1 * Math.max(0, d - 0.28)) + 0.42 * neig * neig * (0.5 + kg / 30) + Math.max(0, v - 0.95) * 0.8 + Math.abs(dreh) * (0.55 + kg / 30) + (kg > 25 ? 0.5 : 0);   // über 25 kg: nicht allein
// Haltung: Hüfte (x, y) bei Tiefe t; dann so weit vorbeugen, bis die Hände an den Griff kommen. null = zu weit weg
export const MASS = { huefte: 0.9, rumpf: 0.5, arm: 0.6 };
export function haltung(t, gx, gy) { const hx = -(0.06 + t * 0.5), hy = MASS.huefte - t; for (let n = 0.06; n < 1.95; n += 0.03) { const sx = hx + Math.sin(n) * MASS.rumpf, sy = hy + Math.cos(n) * MASS.rumpf; if (Math.hypot(gx - sx, gy - sy) <= MASS.arm) return n; } return null; }
export const sterneHeben = (rot) => (rot === 0 ? 3 : rot <= 2 ? 2 : 1);
// ---------- Möbel tragen: Wände als Rechtecke [x0, z0, x1, z1] in Metern
export const MOEBEL = { regal: { name: 'Regal', l: 1.8, b: 0.42, h: 0.9 }, sofa: { name: 'Sofa', l: 1.85, b: 0.92, h: 0.7 }, tisch: { name: 'Tisch', l: 1.6, b: 0.9, h: 0.72 }, schrank: { name: 'Schrank', l: 1.9, b: 0.58, h: 1.1 } };
const TRAG = 0.24, FUSS = 0.16;   // die tragende Person steht ein Stück hinter dem Ende
export const WOHNUNGEN = {
  ecke: [
    { ding: 'regal', start: [0, 2.9, Math.PI / 2], ziel: [3.3, -1.55, 0], wand: [[-0.9, -2.3, -0.75, 4.6], [0.75, -0.75, 0.9, 4.6], [-0.9, -2.45, 5.1, -2.3], [0.9, -0.75, 5.1, -0.6], [5.1, -2.45, 5.25, -0.6], [-0.9, 4.6, 0.9, 4.75]] },
    { ding: 'sofa', start: [0, 3.0, Math.PI / 2], ziel: [1.2, -2.5, 0], wand: [[-1.6, 0.9, -1.45, 4.8], [1.45, 0.9, 1.6, 4.8], [-1.6, 4.8, 1.6, 4.95], [-1.6, 0.75, -0.43, 0.9], [0.43, 0.75, 3.4, 0.9], [-1.6, -3.3, -1.45, 0.75], [3.25, -3.3, 3.4, 0.75], [-1.6, -3.45, 3.4, -3.3]] },
  ],
  eng: [
    { ding: 'schrank', start: [-2.6, 1.9, 0], ziel: [2.6, -1.9, 0], wand: [[-4.5, 2.65, 0.75, 2.8], [-4.5, 1.0, -0.75, 1.15], [-4.65, 1.0, -4.5, 2.8], [0.75, -1.0, 0.9, 2.8], [-0.9, -2.8, -0.75, 1.15], [-0.9, -2.8, 4.6, -2.65], [0.9, -1.15, 4.6, -1.0], [4.5, -2.8, 4.65, -1.0]] },
    { ding: 'tisch', start: [-1.9, 2.2, 0], ziel: [1.9, -1.9, Math.PI / 2], wand: [[-3.8, 3.1, 3.4, 3.25], [-3.95, 1.1, -3.8, 3.25], [3.25, 1.1, 3.4, 3.25], [-3.95, 1.1, 0.0, 1.25], [0.98, 1.1, 3.4, 1.25], [-0.6, -3.3, -0.45, 1.1], [3.25, -3.3, 3.4, 1.1], [-0.6, -3.45, 3.4, -3.3]] },
    { ding: 'sofa', start: [0, 3.1, Math.PI / 2], ziel: [-3.7, -0.4, 0], wand: [[-0.95, 0.4, -0.8, 5.0], [0.8, -0.95, 0.95, 5.0], [-0.95, 5.0, 0.95, 5.15], [-2.2, 0.4, -0.8, 0.55], [-2.35, -1.35, -2.2, 0.55], [-2.35, -3.1, -2.2, -2.45], [-5.3, -3.1, -5.15, 0.55], [-5.3, -3.1, -2.2, -2.95], [-5.3, 0.4, -2.2, 0.55], [0.8, -2.2, 0.95, -0.95], [-2.35, -3.1, 0.95, -2.95], [0.8, -3.1, 0.95, -2.2]] },
  ],
};
export const breite = (M, gekippt) => (gekippt ? M.h : M.b);
// Stößt das Möbel (Mitte x, z, Winkel a) oder eine tragende Person an eine Wand?
export function stoesst(W, M, x, z, a, kipp) { const c = Math.cos(a), s = Math.sin(a), l = M.l / 2, b = breite(M, kipp) / 2, t = l + TRAG; for (const [x0, z0, x1, z1] of W.wand) { const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2, dx = mx - x, dz = mz - z; if (Math.abs(dx) < hx + Math.abs(c) * l + Math.abs(s) * b && Math.abs(dz) < hz + Math.abs(s) * l + Math.abs(c) * b && Math.abs(dx * c + dz * s) < l + hx * Math.abs(c) + hz * Math.abs(s) && Math.abs(-dx * s + dz * c) < b + hx * Math.abs(s) + hz * Math.abs(c)) return 1; for (const v of [-1, 1]) { const px = x + c * t * v, pz = z + s * t * v, qx = Math.max(x0, Math.min(x1, px)), qz = Math.max(z0, Math.min(z1, pz)); if (Math.hypot(px - qx, pz - qz) < FUSS) return 2; } } return 0; }
// Ein Ende (v = ±1) ein Stück zum Finger ziehen; das andere Ende kommt nach. Gibt die neue Lage zurück oder null (steht an)
export function ziehe(W, M, L, v, tx, tz, kipp, schritt = 0.02) { const r = M.l / 2, c = Math.cos(L.a), s = Math.sin(L.a), ex = L.x + c * r * v, ez = L.z + s * r * v, fx = L.x - c * r * v, fz = L.z - s * r * v; let dx = tx - ex, dz = tz - ez; const d = Math.hypot(dx, dz); if (d < 0.005) return { ...L }; const k = Math.min(1, schritt / d); dx *= k; dz *= k;
  const neu = (ax, az, halt) => { const qx = halt ? ex + ax : ex + ax, qz = ez + az; let ux = qx - fx, uz = qz - fz; const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n; const gx = qx - ux * r, gz = qz - uz * r; return { x: gx, z: gz, a: Math.atan2(uz * v, ux * v) }; };
  for (const [ax, az] of [[dx, dz], [dx, 0], [0, dz]]) { if (!ax && !az) continue; if (Math.hypot(ax, az) < schritt * 0.12) continue; const n = neu(ax, az); if (!stoesst(W, M, n.x, n.z, n.a, kipp)) return n; const ganz = { x: L.x + ax, z: L.z + az, a: L.a }; if (!stoesst(W, M, ganz.x, ganz.z, ganz.a, kipp)) return ganz; } return null; }
const winkel = (a) => { const m = ((a % Math.PI) + Math.PI) % Math.PI; return Math.min(m, Math.PI - m); };
export const amZiel = (W, L) => Math.hypot(L.x - W.ziel[0], L.z - W.ziel[1]) < 0.28 && winkel(L.a - W.ziel[2]) < 0.22;
export const sterneTragen = (k) => (k === 0 ? 3 : k <= 2 ? 2 : 1);
