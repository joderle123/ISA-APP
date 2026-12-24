// Annexe Junglinster – geformte Möbel statt Kästen: Schulstuhl mit gebogener Sitzschale, Bankierslampe, Schraubstock,
// Hängelampe. Gerechnet wie in pflanzen.js (glatte Flächen, Farbe in den Eckpunkten), einmal je Farbe, dann kopiert.
import * as THREE from 'three';
import { bau } from './pflanzen.js';
import { glaetten } from './requisiten.js';
import { ART, artVonFarbe } from './oberflaeche.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), F = (h) => new THREE.Color(h);
const speicher = new Map();
const einmal = (k, f) => { if (!speicher.has(k)) speicher.set(k, f()); return speicher.get(k); };

// Rohr durch mehrere Punkte (rund, Enden offen)
export function rohr(B, punkte, r, farbe, seiten = 7) {
  const P = [], C = []; const c = F(farbe);
  punkte.forEach((p, i) => {
    const t = V(0, 0, 0); if (i) t.add(V().subVectors(p, punkte[i - 1]).normalize()); if (i < punkte.length - 1) t.add(V().subVectors(punkte[i + 1], p).normalize()); t.normalize();
    const u = Math.abs(t.x) < 0.9 ? V(1, 0, 0) : V(0, 0, 1); u.addScaledVector(t, -u.dot(t)).normalize(); const w = V().crossVectors(t, u), z = [];
    for (let k = 0; k <= seiten; k++) { const a = -k / seiten * Math.PI * 2; z.push(p.clone().addScaledVector(u, Math.cos(a) * r).addScaledVector(w, Math.sin(a) * r)); }
    P.push(z); C.push(z.map(() => c));
  });
  B.flaeche(P, C);
}
// gerundeter Block: Grundriss als Superellipse, obere und untere Kante gefast
function block(B, x, z, bx, bz, y0, y1, c, rund = 0.012, eck = 0.35) {
  const n = 20, ring = (y, k) => { const l = []; for (let i = 0; i <= n; i++) { const w = i / n * Math.PI * 2, s = Math.sin(w), q = Math.cos(w); l.push(V(x + Math.sign(s) * Math.pow(Math.abs(s), eck) * (bx - k), y, z + Math.sign(q) * Math.pow(Math.abs(q), eck) * (bz - k))); } return l; };
  const P = [ring(y0, rund), ring(y0 + rund, 0), ring(y1 - rund, 0), ring(y1, rund)], col = (r) => r.map(() => F(c)), mit = (y) => P[0].map(() => V(x, y, z));
  B.flaeche(P, P.map(col)); B.flaeche([mit(y0), P[0]], [col(P[0]), col(P[0])]); B.flaeche([P[3], mit(y1)], [col(P[3]), col(P[3])]);
}

// Schulstuhl: Sitz und Lehne sind EINE gebogene Schale, darunter zwei Bügel aus Stahlrohr. Blick nach +z, Lehne hinten.
const STUHL = [[0.235, 0.452], [0.215, 0.474], [0.15, 0.484], [0.04, 0.478], [-0.08, 0.474], [-0.155, 0.482], [-0.195, 0.515], [-0.213, 0.58], [-0.225, 0.68], [-0.24, 0.8], [-0.256, 0.895], [-0.262, 0.915]];
const STUHL_B = [0.175, 0.2, 0.212, 0.215, 0.21, 0.2, 0.185, 0.176, 0.19, 0.198, 0.175, 0.145];
function stuhlForm(farbe) {
  const B = bau(), c = F(farbe), holz = artVonFarbe(c) === ART.holz, S = 5, dicke = 0.013, oben = [], unten = [], Co = [], Cu = [];
  STUHL.forEach(([z, y], i) => {
    const a = STUHL[Math.max(0, i - 1)], b = STUHL[Math.min(STUHL.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const ny = -(b[0] - a[0]) / l, nz = (b[1] - a[1]) / l;           // zur sitzenden Person hin
    const zo = [], zu = [], hoch = i > 6 ? 0.03 : 0.012;
    for (let s = 0; s <= S; s++) { const u = s / S * 2 - 1, heb = u * u * hoch, x = u * STUHL_B[i]; zo.push(V(x, y + ny * heb, z + nz * heb)); zu.push(V(x, y + ny * (heb - dicke), z + nz * (heb - dicke))); }
    oben.push(zo); unten.push(zu); const hell = c.clone().multiplyScalar(i === 6 ? 0.93 : 1); Co.push(zo.map(() => hell)); Cu.push(zo.map(() => c.clone().multiplyScalar(0.84)));
  });
  B.flaeche(oben, Co); B.flaeche(unten.map((z) => [...z].reverse()), Cu);
  // Kante rundum
  const R = oben.length - 1, um = (P) => [...P.map((z) => z[0]), ...P[R].slice(1), ...P.slice(0, R).reverse().map((z) => z[S]), ...P[0].slice(0, S).reverse()];
  const ko = um(oben), ku = um(unten), k = c.clone().multiplyScalar(1.08); B.flaeche([ku, ko], [ku.map(() => k), ko.map(() => k)], true);
  const m = '#9aa2ad';
  for (const s of [-1, 1]) {
    rohr(B, [V(s * 0.205, 0.06, 0.2), V(s * 0.185, 0.41, 0.165), V(s * 0.178, 0.452, 0.13), V(s * 0.178, 0.455, -0.1), V(s * 0.185, 0.41, -0.145), V(s * 0.205, 0.06, -0.21)], 0.0125, m, 5);
    for (const z of [0.2, -0.21]) B.dreh([[0.017, 0.055, '#2b2f36'], [0.016, 0.085, '#2b2f36']], 5, new THREE.Matrix4().makeTranslation(s * 0.205, 0, z));
  }
  rohr(B, [V(-0.18, 0.445, 0.12), V(0.18, 0.445, 0.12)], 0.01, m, 5); rohr(B, [V(-0.18, 0.445, -0.09), V(0.18, 0.445, -0.09)], 0.01, m, 5);
  const g = B.fertig();
  if (holz) {   // Schichtholz: Maserung längs über Sitz und Lehne
    const p = g.attributes.position, n = p.count, fl = new Float32Array(n * 4), col = g.attributes.color;
    for (let i = 0; i < n; i++) { const metall = col.getZ(i) > col.getX(i) * 0.9; fl[i * 4] = p.getY(i) + p.getZ(i) * -1; fl[i * 4 + 1] = p.getX(i); fl[i * 4 + 2] = 3 + (metall ? ART.metall : ART.holz) * 1000; fl[i * 4 + 3] = 3; }
    g.setAttribute('aFl', new THREE.BufferAttribute(fl, 4));
  }
  return g;
}

// Bankierslampe: Messingfuß, Säule, grüner Glasschirm (liegender Halbzylinder), Zugkette. Fuß bei y = 0
function lampeForm() {
  const B = bau(), M = '#c79a45', MD = '#a87d34', G = '#1f7a4a', G2 = '#2f9a60';
  B.dreh([[0, 0, MD], [0.1, 0, MD], 0, [0.1, 0.012, M], [0.085, 0.024, M], [0.03, 0.034, M], [0.013, 0.06, M], [0.011, 0.2, M], [0.018, 0.215, M], [0.011, 0.23, M], [0.011, 0.3, M]], 20);
  const n = 14, L = 0.21, ring = (x, r) => { const l = []; for (let i = 0; i <= n; i++) { const w = -1.75 + 3.5 * i / n; l.push(V(x, 0.315 + Math.cos(w) * r * 0.86, Math.sin(w) * r)); } return l; };
  const P = [ring(-L, 0.001), ring(-L, 0.06), ring(-L + 0.012, 0.075), ring(-L + 0.03, 0.082), ring(0, 0.084), ring(L - 0.03, 0.082), ring(L - 0.012, 0.075), ring(L, 0.06), ring(L, 0.001)];
  B.flaeche(P, P.map((r) => r.map((_, i) => F(G).lerp(F(G2), Math.sin(i / n * Math.PI)))));
  const I = [ring(-L + 0.02, 0.07), ring(L - 0.02, 0.07)].map((r) => [...r].reverse()); B.flaeche(I, I.map((r) => r.map(() => F('#f3ead2'))));
  B.dreh([[0, 0.375, M], [0.012, 0.378, M], [0.016, 0.392, M], [0.008, 0.406, M], [0, 0.408, M]], 10);
  rohr(B, [V(0.07, 0.3, 0.03), V(0.07, 0.2, 0.03)], 0.0025, M, 4); B.kugel(0.008, [0.07, 0.195, 0.03], M, { s: 7, z: 5 });
  return B.fertig();
}

// Schraubstock: Drehfuß, feste und bewegliche Backe, Führung, Spindel mit Knebel. Backen öffnen nach +z, Fuß bei y = 0
function schraubstockForm() {
  const B = bau(), K = '#2d5d8f', KD = '#234a73', S = '#b4bac2';
  B.dreh([[0, 0, KD], [0.1, 0, KD], 0, [0.1, 0.022, K], [0.07, 0.034, K], [0.06, 0.075, K]], 20);
  block(B, 0, -0.03, 0.06, 0.09, 0.07, 0.15, K); block(B, 0, -0.045, 0.085, 0.03, 0.14, 0.235, K); block(B, 0, 0.06, 0.036, 0.16, 0.085, 0.14, KD, 0.008);
  block(B, 0, 0.055, 0.085, 0.028, 0.085, 0.235, K); block(B, 0, -0.012, 0.08, 0.006, 0.18, 0.238, S, 0.002, 0.15); block(B, 0, 0.022, 0.08, 0.006, 0.18, 0.238, S, 0.002, 0.15);
  rohr(B, [V(0, 0.115, 0.2), V(0, 0.115, 0.29)], 0.014, S, 10); B.kugel(0.024, [0, 0.115, 0.29], S, { s: 12, z: 8 });
  rohr(B, [V(-0.11, 0.145, 0.29), V(0.11, 0.085, 0.29)], 0.007, S, 7); B.kugel(0.013, [-0.11, 0.145, 0.29], S, { s: 8, z: 6 }); B.kugel(0.013, [0.11, 0.085, 0.29], S, { s: 8, z: 6 });
  return B.fertig();
}

// Hängelampe: geschwungener Emaille-Schirm, innen hell. Unterkante bei y = 0
function haengelampeForm(farbe) {
  const B = bau(), I = '#f6efdc';
  B.dreh([[0.335, 0, farbe], [0.33, 0.045, farbe], [0.285, 0.12, farbe], [0.2, 0.185, farbe], [0.11, 0.225, farbe], [0.06, 0.25, farbe], 0, [0.05, 0.25, '#8d7a4a'], [0.05, 0.3, '#c79a45'], [0.03, 0.325, '#c79a45'], [0, 0.33, '#c79a45']], 32);
  B.dreh([[0.05, 0.215, I], [0.19, 0.172, I], [0.272, 0.112, I], [0.318, 0.042, I], [0.325, 0, I], 0, [0.335, 0, farbe]], 32);
  return B.fertig();
}

// Polster: weicher Quader (Superellipsoid), halbe Maße hx/hy/hz; e klein = kantiger
export function polster(B, x, y, z, hx, hy, hz, farbe, { e = 0.32, n = 16, r = 0 } = {}) {
  const sg = (w, q) => Math.sign(w) * Math.pow(Math.abs(w), q), c = F(farbe), P = [], C = [], cr = Math.cos(r), sr = Math.sin(r);
  for (let i = 0; i <= 10; i++) { const v = -Math.PI / 2 + Math.PI * i / 10, zp = [], zc = []; const cv = sg(Math.cos(v), e), sv = sg(Math.sin(v), e);
    for (let j = 0; j <= n; j++) { const u = j / n * Math.PI * 2 + Math.PI / 4, px = hx * cv * sg(Math.sin(u), e), pz = hz * cv * sg(Math.cos(u), e), py = hy * sv; zp.push(V(x + px, y + py * cr - pz * sr, z + py * sr + pz * cr)); zc.push(c.clone().multiplyScalar(0.94 + 0.08 * (sv * 0.5 + 0.5))); }
    P.push(zp); C.push(zc); }
  B.flaeche(P, C);
}
// Sessel und Sofa: Polster auf Holzfüßen, Blick nach +z; breite = Sitzbreite je Platz
function sofaForm(plaetze, farbe, kissen) {
  const B = bau(), b = plaetze * 0.6, w = b / 2 + 0.13, h2 = F(farbe).multiplyScalar(0.9), h3 = F(farbe).multiplyScalar(1.07);
  for (const x of [-w + 0.09, w - 0.09]) for (const z of [-0.3, 0.32]) B.dreh([[0.016, 0, '#6b4528'], [0.026, 0.15, '#80553a'], [0, 0.151, '#80553a']], 9, new THREE.Matrix4().makeTranslation(x, 0, z));
  polster(B, 0, 0.23, 0.01, w - 0.02, 0.1, 0.38, h2, { e: 0.2 });
  polster(B, 0, 0.52, -0.31, w - 0.03, 0.34, 0.1, h2, { e: 0.26, r: -0.12 });
  for (const s of [-1, 1]) polster(B, s * (w - 0.03), 0.4, 0.02, 0.085, 0.24, 0.4, farbe, { e: 0.36 });
  for (let i = 0; i < plaetze; i++) { const x = -b / 2 + 0.3 + i * 0.6; polster(B, x, 0.385, 0.07, 0.292, 0.085, 0.33, h3, { e: 0.34 }); polster(B, x, 0.63, -0.2, 0.285, 0.2, 0.085, h3, { e: 0.42, r: -0.2 }); }
  kissen.forEach(([x, k], i) => polster(B, x, 0.6, -0.06, 0.17, 0.16, 0.055, k, { e: 0.55, r: -0.34 + i * 0.04 }));
  return B.fertig();
}
function couchtischForm() {
  const B = bau(), H = '#b9814c', D = '#8f5f36';
  block(B, 0, 0, 0.56, 0.31, 0.4, 0.435, H, 0.01, 0.42); block(B, 0, 0, 0.44, 0.22, 0.15, 0.168, H, 0.005, 0.42);
  for (const x of [-1, 1]) for (const z of [-1, 1]) rohr(B, [V(x * 0.47, 0, z * 0.25), V(x * 0.41, 0.4, z * 0.2)], 0.019, D, 9);
  return B.fertig();
}
// Parkbank: Latten auf Gusseisen, Blick nach −z (wie das alte Modell), Sitzhöhe 0,46 m, zwei bis drei Plätze
function parkbankForm() {
  const B = bau(), E = '#2c3338', H = ['#9a6236', '#a56b3d', '#8f5a31'];
  const latte = (y, z, t, br, i) => { const m = new THREE.Matrix4().makeTranslation(0, y, z).multiply(new THREE.Matrix4().makeRotationX(t)), L = bau(); block(L, 0, 0, 0.92, br, -0.014, 0.014, H[i % 3], 0.005, 0.12); const g = L.fertig(); g.applyMatrix4(m); return g; };
  for (const x of [-0.78, 0.78]) {
    rohr(B, [V(x, 0.02, -0.25), V(x, 0.2, -0.2), V(x, 0.36, -0.22), V(x, 0.425, -0.18), V(x, 0.41, 0), V(x, 0.42, 0.17), V(x, 0.6, 0.235), V(x, 0.84, 0.3)], 0.021, E, 8);
    rohr(B, [V(x, 0.41, 0.1), V(x, 0.22, 0.17), V(x, 0.02, 0.3)], 0.021, E, 8); rohr(B, [V(x, 0.2, -0.2), V(x, 0.24, 0), V(x, 0.22, 0.17)], 0.013, E, 7);
    rohr(B, [V(x, 0.4, -0.19), V(x, 0.6, -0.24), V(x, 0.655, -0.18), V(x, 0.65, 0.02), V(x, 0.66, 0.25)], 0.017, E, 8);
    for (const z of [-0.25, 0.3]) B.dreh([[0, 0, E], [0.045, 0, E], [0.04, 0.02, E], [0, 0.03, E]], 10, new THREE.Matrix4().makeTranslation(x, 0, z));
  }
  const teile = [B.fertig()];
  for (let i = 0; i < 5; i++) teile.push(latte(0.444 + (i === 0 ? -0.004 : 0) - Math.sin(i / 4 * Math.PI) * 0.01, -0.19 + i * 0.087, 0, 0.037, i));
  for (let i = 0; i < 4; i++) teile.push(latte(0.53 + i * 0.09, 0.19 + i * 0.026, Math.PI / 2 + 0.28, 0.036, i + 1));
  const n = teile.reduce((a, g) => a + g.attributes.position.array.length, 0), out = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'color']) { const f = new Float32Array(n); let o = 0; for (const g of teile) { f.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(f, 3)); }
  out.computeBoundingBox(); out.userData.rund = true; return out;
}
// Stehlampe: Metallfuß, schlanke Stange, runder Stoffschirm (1,65 m)
function stehlampeForm(schirm) {
  const B = bau(), M = '#6f655a', I = '#fff3d6', S1 = F(schirm), S2 = F(schirm).multiplyScalar(1.1);
  B.dreh([[0, 0, M], [0.15, 0, M], 0, [0.15, 0.014, M], [0.12, 0.028, M], [0.02, 0.04, M], [0.012, 0.07, M], [0.012, 1.3, M], [0.022, 1.32, '#c79a45'], [0.012, 1.34, M], [0.012, 1.45, M]], 20);
  B.dreh([[0.235, 1.3, S1], [0.225, 1.36, S2], [0.165, 1.6, S2], [0.16, 1.625, S1], 0, [0.15, 1.625, I]], 28); B.dreh([[0.15, 1.625, I], [0.155, 1.6, I], [0.222, 1.33, I], [0.228, 1.3, I], 0, [0.235, 1.3, S1]], 28);
  B.kugel(0.05, [0, 1.43, 0], '#fff8e2', { s: 12, z: 8 });
  return B.fertig();
}
// Pokal: Sockel, Fuß mit Knauf, Kelch, zwei Henkel; Höhe 1
function pokalForm(farbe) {
  const B = bau(), H = F(farbe).multiplyScalar(1.12), D = '#26262c';
  block(B, 0, 0, 0.17, 0.17, 0, 0.13, D, 0.015, 0.2);
  B.dreh([[0.12, 0.13, farbe], [0.11, 0.16, farbe], [0.035, 0.22, farbe], [0.03, 0.29, farbe], [0.06, 0.33, H], [0.03, 0.37, farbe], [0.05, 0.42, farbe], [0.15, 0.52, farbe], [0.2, 0.68, H], [0.215, 0.88, farbe], [0.235, 0.98, H], 0, [0.215, 0.98, H]], 26);
  B.dreh([[0.02, 0.55, '#8a6a2a'], [0.13, 0.58, '#8a6a2a'], [0.18, 0.7, farbe], [0.2, 0.9, farbe], [0.215, 0.98, H]].reverse(), 26);
  for (const s of [-1, 1]) rohr(B, [V(s * 0.205, 0.86, 0), V(s * 0.29, 0.89, 0), V(s * 0.33, 0.8, 0), V(s * 0.3, 0.68, 0), V(s * 0.17, 0.57, 0)], 0.017, farbe, 8);
  return B.fertig();
}
// Tasse mit Henkel und Kaffee (Höhe 9,5 cm)
function tasseForm(farbe) {
  const B = bau(), W = '#f7f2e8', K = '#4a2c1a';
  B.dreh([[0, 0, farbe], [0.032, 0, farbe], [0.04, 0.012, farbe], [0.042, 0.09, farbe], [0.041, 0.095, farbe], 0, [0.037, 0.095, W], 0, [0.036, 0.078, W], 0, [0, 0.078, K]], 18);
  rohr(B, [V(0.04, 0.078, 0), V(0.066, 0.076, 0), V(0.074, 0.05, 0), V(0.062, 0.026, 0), V(0.039, 0.022, 0)], 0.006, farbe, 7);
  return B.fertig();
}
// Werkraum-Hocker: runde Sitzscheibe auf vier Rohrbeinen mit Fußring, Sitzhöhe 0,62 m
function hockerForm(farbe) {
  const B = bau(), M = '#8d96a3', h = F(farbe).multiplyScalar(1.06);
  B.dreh([[0, 0.588, farbe], [0.165, 0.588, farbe], [0.18, 0.598, farbe], [0.18, 0.612, h], [0.168, 0.624, h], [0.1, 0.619, h], [0, 0.616, h]], 26);
  const ring = []; for (let i = 0; i < 4; i++) { const w = Math.PI / 4 + i * Math.PI / 2, x = Math.sin(w), z = Math.cos(w); rohr(B, [V(x * 0.215, 0.05, z * 0.215), V(x * 0.13, 0.58, z * 0.13), V(x * 0.06, 0.588, z * 0.06)], 0.012, M, 7); }
  for (let i = 0; i <= 20; i++) { const w = i / 20 * Math.PI * 2; ring.push(V(Math.sin(w) * 0.182, 0.25, Math.cos(w) * 0.182)); } rohr(B, ring, 0.009, M, 6);
  return B.fertig();
}
// Mehrere Netze zu einem; Umriss (Punkte x/y) zu einer Platte mit runder Kante
function zusammen(teile) {
  const n = teile.reduce((a, g) => a + g.attributes.position.array.length, 0), out = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'color']) { const f = new Float32Array(n); let o = 0; for (const g of teile) { f.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(f, 3)); }
  out.computeBoundingBox(); out.userData.rund = true; return out;
}
function platte(punkte, dicke, farbe, kante = 0.01, vorn = null) {   // liegt in x/y, wächst nach +z
  const sh = new THREE.Shape(punkte.map(([x, y]) => new THREE.Vector2(x, y))); let g = new THREE.ExtrudeGeometry(sh, { depth: dicke - 2 * kante, bevelEnabled: kante > 0, bevelThickness: kante, bevelSize: kante, bevelOffset: -kante, bevelSegments: 2, steps: 1 });
  g.translate(0, 0, kante); if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); const n = g.attributes.position.count, f = new Float32Array(n * 3), c = F(farbe), v = F(vorn || farbe), N = g.attributes.normal;
  for (let i = 0; i < n; i++) { const q = N.getZ(i) > 0.9 ? v : c; f[i * 3] = q.r; f[i * 3 + 1] = q.g; f[i * 3 + 2] = q.b; }
  g.setAttribute('color', new THREE.BufferAttribute(f, 3)); g.computeBoundingBox(); return glaetten(g);
}
const kurve = (punkte, n, zu = true) => new THREE.CatmullRomCurve3(punkte.map(([x, y]) => V(x, y, 0)), zu, 'centripetal').getPoints(n).slice(0, zu ? n : n + 1).map((p) => [p.x, p.y]);

// Akustikgitarre, hängend; Unterkante y = 0, Rücken bei z = 0, Höhe 1,06 m
function gitarreForm(farbe) {
  const B = bau(), rand = F(farbe).multiplyScalar(0.45), hell = F(farbe), H = '#4a3020';
  const umriss = kurve([[0, 0], [0.13, 0.02], [0.196, 0.12], [0.17, 0.25], [0.122, 0.33], [0.14, 0.42], [0.128, 0.5], [0.05, 0.535], [-0.05, 0.535], [-0.128, 0.5], [-0.14, 0.42], [-0.122, 0.33], [-0.17, 0.25], [-0.196, 0.12], [-0.13, 0.02]], 60);
  const M = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
  B.dreh([[0, 0.002, '#15110d'], [0.05, 0.002, '#15110d'], 0, [0.05, 0.003, '#efe0bd'], [0.058, 0.0035, '#efe0bd'], 0, [0.058, 0.004, '#2b1c12'], [0.062, 0.002, '#2b1c12']], 26, M(0, 0.37, 0.095));
  for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.0085; rohr(B, [V(x * 1.3, 0.165, 0.108), V(x * 0.8, 0.93, 0.112)], 0.0011, '#e9e4d6', 3); }
  for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1, y = 0.955 + (i % 3) * 0.035; rohr(B, [V(s * 0.02, y, 0.08), V(s * 0.055, y, 0.08)], 0.004, '#c9ccd2', 5); B.kugel(0.009, [s * 0.06, y, 0.08], '#f0ead9', { s: 7, z: 5 }); }
  const q = (x0, x1, y0, y1, z0, d, c) => { const g = platte([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], d, c, 0.003); g.translate(0, 0, z0); return g; };
  return zusammen([platte(umriss, 0.095, rand, 0.007, hell), q(-0.026, 0.026, 0.44, 0.94, 0.09, 0.018, H), q(-0.034, 0.034, 0.935, 1.06, 0.075, 0.02, '#2b1c12'), q(-0.07, 0.07, 0.15, 0.172, 0.093, 0.014, H), B.fertig()]);
}
// Konzertflügel: Tasten bei z = 0 (Spielerin sitzt bei +z), Korpus nach −z, Deckel offen, 1,5 × 1,75 m
function fluegelForm() {
  const S = '#17181c', S2 = '#26282e', G = '#c79a45', liegend = (g, y) => { g.applyMatrix4(new THREE.Matrix4().makeRotationX(-Math.PI / 2)); g.translate(0, y, 0); return g; };
  const bogen = kurve([[0.75, 0.3], [0.75, 0.72], [0.62, 1.05], [0.32, 1.3], [0.16, 1.58], [-0.1, 1.74], [-0.45, 1.73], [-0.7, 1.55], [-0.75, 1.25]], 34, false), form = [[-0.75, 0.24], [0.75, 0.24], ...bogen];
  const B = bau(), t = [liegend(platte(form, 0.28, S, 0.012, '#8a5a2c'), 0.68)];
  const innen = liegend(platte(form.map(([x, y]) => [x * 0.9, 0.95 + (y - 0.95) * 0.9]), 0.01, '#b98a3d', 0), 0.955); t.push(innen);
  const deckel = liegend(platte(form, 0.022, S2, 0.006), 0); deckel.translate(0.75, 0, 0); deckel.applyMatrix4(new THREE.Matrix4().makeRotationZ(0.62)); deckel.translate(-0.75, 0.965, 0); t.push(deckel);
  rohr(B, [V(0.55, 0.95, -0.8), V(0.36, 1.58, -0.8)], 0.012, S, 7);
  for (let i = 0; i < 12; i++) rohr(B, [V(-0.62 + i * 0.1, 0.972, -0.42), V(-0.62 + i * 0.078, 0.972, -1.45 + i * 0.075)], 0.002, G, 3);
  const q = (x0, x1, y0, y1, z0, d, c, k = 0.006) => { const g = platte([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], d, c, k); g.translate(0, 0, z0); return g; };
  t.push(q(-0.75, 0.75, 0.66, 0.74, -0.26, 0.29, S), q(-0.75, -0.66, 0.73, 0.86, -0.26, 0.28, S), q(0.66, 0.75, 0.73, 0.86, -0.26, 0.28, S), q(-0.66, 0.66, 0.74, 0.96, -0.27, 0.05, S), q(-0.4, 0.4, 0.99, 1.24, -0.3, 0.018, S2));
  for (let i = 0; i < 38; i++) t.push(q(-0.655 + i * 0.0345, -0.655 + i * 0.0345 + 0.0325, 0.74, 0.762, -0.2, 0.19, '#f6f2e8', 0));
  for (let i = 0; i < 37; i++) if ([0, 1, 3, 4, 5].includes(i % 7)) t.push(q(-0.631 + i * 0.0345, -0.631 + i * 0.0345 + 0.019, 0.76, 0.774, -0.2, 0.115, '#111215', 0));
  for (const [x, z] of [[-0.62, -0.3], [0.62, -0.3], [-0.35, -1.45]]) B.dreh([[0.02, 0.05, G], [0.035, 0.09, S], [0.045, 0.3, S], [0.065, 0.6, S], [0.07, 0.69, S]], 12, new THREE.Matrix4().makeTranslation(x, 0, z)), B.kugel(0.03, [x, 0.03, z], G, { s: 9, z: 6 });
  for (const x of [-0.07, 0, 0.07]) rohr(B, [V(x * 0.4, 0.68, -0.4), V(x, 0.1, -0.36), V(x, 0.055, -0.24)], 0.009, G, 6);
  polster(B, 0, 0.47, 0.42, 0.36, 0.05, 0.17, '#1d1e23', { e: 0.25 }); for (const x of [-0.3, 0.3]) for (const z of [0.3, 0.54]) B.dreh([[0.014, 0, S], [0.022, 0.43, S]], 8, new THREE.Matrix4().makeTranslation(x, 0, z));
  t.push(B.fertig()); return zusammen(t);
}
// Schlagzeug: Bassdrum, zwei Toms, Standtom, Snare, Hi-Hat, zwei Becken, Hocker. Bassdrum zeigt nach +z
function schlagzeugForm() {
  const B = bau(), R = '#b8322b', R2 = '#d2473d', C1 = '#cfd4da', FE = '#f3efe4', M = (x, y, z, rx = 0, rz = 0) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz)));
  const trommel = (r, h, m, kessel = R) => { B.dreh([[0, -h / 2, FE], [r * 0.96, -h / 2, FE], 0, [r * 1.03, -h / 2 - 0.006, C1], [r * 1.03, -h / 2 + 0.03, C1], 0, [r, -h / 2 + 0.03, kessel], [r, 0, R2], [r, h / 2 - 0.03, kessel], 0, [r * 1.03, h / 2 - 0.03, C1], [r * 1.03, h / 2 + 0.006, C1], 0, [r * 0.96, h / 2, FE], [0, h / 2 + 0.004, FE]], 28, m);
    for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2; rohr(B, [V(Math.sin(w) * r * 1.035, -h / 2, Math.cos(w) * r * 1.035).applyMatrix4(m), V(Math.sin(w) * r * 1.035, h / 2, Math.cos(w) * r * 1.035).applyMatrix4(m)], 0.007, C1, 5); } };
  trommel(0.28, 0.4, M(0, 0.3, 0, Math.PI / 2)); B.dreh([[0, 0, '#22252c'], [0.11, 0.001, '#22252c'], [0.112, 0, '#22252c']], 24, M(0, 0.3, 0.206, Math.PI / 2));
  trommel(0.15, 0.2, M(-0.2, 0.72, 0.02, -0.3, 0.12)); trommel(0.165, 0.22, M(0.2, 0.72, 0.02, -0.3, -0.12)); rohr(B, [V(0, 0.55, 0), V(0, 0.72, 0)], 0.016, C1, 8); rohr(B, [V(-0.1, 0.68, 0), V(0.1, 0.68, 0)], 0.012, C1, 7);
  trommel(0.21, 0.36, M(0.58, 0.42, -0.28)); for (let i = 0; i < 3; i++) { const w = i * 2.094 + 0.4; rohr(B, [V(0.58 + Math.sin(w) * 0.225, 0.5, -0.28 + Math.cos(w) * 0.225), V(0.58 + Math.sin(w) * 0.235, 0.02, -0.28 + Math.cos(w) * 0.235)], 0.009, C1, 6); }
  trommel(0.18, 0.14, M(-0.42, 0.58, -0.36, -0.08), C1);
  const stativ = (x, z, h) => { rohr(B, [V(x, 0.12, z), V(x, h, z)], 0.01, C1, 7); for (let i = 0; i < 3; i++) { const w = i * 2.094; rohr(B, [V(x, 0.26, z), V(x + Math.sin(w) * 0.22, 0.015, z + Math.cos(w) * 0.22)], 0.008, C1, 6); } };
  const becken = (x, y, z, r, rx, rz) => { const G = '#d8b04a', G2 = '#b98f33'; B.dreh([[r, 0, G2], [r * 0.6, 0.016, G], [r * 0.25, 0.024, G2], [r * 0.2, 0.045, G], [0.01, 0.055, G]], 30, M(x, y, z, rx, rz)); B.dreh([[0.01, 0.05, G2], [r * 0.24, 0.018, G2], [r, -0.003, G2]], 30, M(x, y, z, rx, rz)); };
  stativ(-0.42, -0.36, 0.5); stativ(-0.82, -0.2, 0.9); becken(-0.82, 0.86, -0.2, 0.18, 0, 0); becken(-0.82, 0.835, -0.2, 0.18, 0, 0); stativ(-0.62, 0.3, 1.2); becken(-0.62, 1.18, 0.3, 0.23, -0.25, 0.2); stativ(0.72, 0.25, 1.24); becken(0.72, 1.22, 0.25, 0.26, -0.25, -0.2);
  B.dreh([[0.02, 0.1, C1], [0.02, 0.48, C1], 0, [0.15, 0.48, '#22252c'], [0.165, 0.5, '#22252c'], [0.16, 0.55, '#2c3038'], [0, 0.56, '#2c3038']], 20, M(0, 0, -0.75)); for (let i = 0; i < 3; i++) { const w = i * 2.094; rohr(B, [V(0, 0.2, -0.75), V(Math.sin(w) * 0.2, 0.015, -0.75 + Math.cos(w) * 0.2)], 0.01, C1, 6); }
  return B.fertig();
}
// Für den Modell-Katalog (requisiten.js)
export const geformteModelle = () => ({ 'eigen/stehlampe': stehlampeForm('#eadfc8'), 'eigen/parkbank': parkbankForm(), 'eigen/couchtisch': couchtischForm(),
  'eigen/sesselGelb': sofaForm(1, '#d9a03a', [[0.06, '#4f88c8']]), 'eigen/sesselBlau': sofaForm(1, '#4a7fb5', []), 'eigen/sesselGruen': sofaForm(1, '#4f8f7c', [[-0.05, '#e9b949']]),
  'eigen/sofaRot': sofaForm(3, '#b04a40', [[-0.62, '#e9c46a'], [0.6, '#f0e2c8']]), 'eigen/sofaBlau': sofaForm(3, '#4a78ab', [[-0.6, '#e9b949'], [0.62, '#d9693f']]) });

const kopie = (g, x, y, z, rot = 0, k = 1) => { const c = g.clone(); c.applyMatrix4(new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(rot)).multiply(new THREE.Matrix4().makeScale(k, k, k))); return c; };
export const schulstuhl = (farbe, x, z, rot) => kopie(einmal('stuhl' + F(farbe).getHexString(), () => stuhlForm(farbe)), x, 0, z, rot);
export const bankierslampe = (x, y, z, rot = 0) => kopie(einmal('lampe', lampeForm), x, y, z, rot);
export const schraubstock = (x, y, z, rot = 0) => kopie(einmal('stock', schraubstockForm), x, y, z, rot, 1.15);
export const haengelampe = (farbe, x, y, z) => kopie(einmal('haenge' + farbe, () => haengelampeForm(farbe)), x, y, z);
export const pokalNetz = (farbe, x, y, z, h, rot = 0) => kopie(einmal('pokal' + farbe, () => pokalForm(farbe)), x, y, z, rot, h);
export const tasse = (farbe, x, y, z, rot = 0) => kopie(einmal('tasse' + farbe, () => tasseForm(farbe)), x, y, z, rot);
export const hocker = (farbe, x, z, rot = 0) => kopie(einmal('hocker' + F(farbe).getHexString(), () => hockerForm(farbe)), x, 0, z, rot);
export const gitarre = (farbe, x, y, z, rot = 0) => kopie(einmal('gitarre' + farbe, () => gitarreForm(farbe)), x, y, z, rot);
export const fluegel = (x, y, z, rot = 0) => kopie(einmal('fluegel', fluegelForm), x, y, z, rot);
export const schlagzeug = (x, y, z, rot = 0) => kopie(einmal('schlagzeug', schlagzeugForm), x, y, z, rot, 1.1);
// Bühnenvorhang: ein Stoff in weichen Falten von x0 bis x1, oben gerafft; Vorderseite nach +z
export function vorhang(x0, x1, y0, y1, z, falten, farbe, { tiefe = 0.13, schwung = 0 } = {}) {
  const B = bau(), n = falten * 8, H = F(farbe), D = F(farbe).multiplyScalar(0.42), P = [], C = [];
  for (let r = 0; r <= 7; r++) { const t = r / 7, y = y0 + (y1 - y0) * t, zp = [], zc = [], tief = tiefe * (1 - 0.45 * t);
    for (let i = 0; i <= n; i++) { const u = i / n, w = u * falten * Math.PI * 2 + Math.sin(u * 23) * 0.5, s = Math.sin(w) + 0.22 * Math.sin(w * 2.3 + 1); zp.push(V(x0 + (x1 - x0) * (u + schwung * (1 - t) * (1 - t) * (0.5 - u) * 0.3) + Math.cos(w) * 0.02 * (1 - t), y + (r ? 0 : Math.sin(w) * 0.015), z + s * tief)); zc.push(D.clone().lerp(H, 0.5 + 0.42 * s).multiplyScalar(0.86 + 0.2 * (1 - t))); }
    P.push(zp); C.push(zc); }
  B.flaeche(P, C); return B.fertig();
}
// Schabracke: Querbehang mit Bögen und goldener Borte
export function schabracke(x0, x1, y0, y1, z, boegen, farbe) {
  const B = bau(), n = boegen * 10, P = [], C = [], H = F(farbe), G = F('#d9ae4f');
  for (let r = 0; r <= 5; r++) { const zp = [], zc = []; for (let i = 0; i <= n; i++) { const u = i / n, b = Math.abs(Math.sin(u * boegen * Math.PI)), un = y0 - b * 0.22, t = r === 0 ? 0 : r === 1 ? 0.09 : 0.09 + (r - 1) / 4 * 0.91, falte = Math.sin(u * boegen * Math.PI * 8); zp.push(V(x0 + (x1 - x0) * u, un + (y1 - un) * t, z + falte * 0.02 + b * 0.05 * (1 - t))); zc.push(r <= 1 ? G.clone() : H.clone().multiplyScalar(0.72 + 0.16 * falte + 0.2 * b)); } P.push(zp); C.push(zc); }
  B.flaeche(P, C); return B.fertig();
}
// Kronleuchter der Aula: Ring mit acht Armen; die Kugeln (Licht) setzt campus.js. Ringhöhe y = 0
export const LEUCHTER_R = 0.82;
export const kronleuchter = (x, y, z) => kopie(einmal('leuchter', () => {
  const B = bau(), G = '#c79a45', G2 = '#a87d34', R = LEUCHTER_R, ring = [];
  for (let i = 0; i <= 40; i++) { const w = i / 40 * Math.PI * 2; ring.push(V(Math.sin(w) * R, 0, Math.cos(w) * R)); } rohr(B, ring, 0.026, G, 9);
  B.dreh([[0, -0.2, G], [0.05, -0.17, G], [0.09, -0.08, G2], [0.05, 0.02, G], [0.03, 0.12, G], [0.06, 0.3, G2], [0.03, 0.48, G], [0.02, 0.9, G]], 18);
  for (let i = 0; i < 8; i++) { const w = i / 8 * Math.PI * 2, s = Math.sin(w), c = Math.cos(w), p = (r, h) => V(s * r, h, c * r);
    rohr(B, [p(0.05, 0.3), p(0.35, 0.36), p(0.7, 0.2), p(R, 0)], 0.012, G, 6); rohr(B, [p(0.06, -0.08), p(0.4, -0.12), p(R, 0)], 0.01, G2, 6);
    B.dreh([[0.02, 0.02, G], [0.06, 0.05, G], [0.065, 0.065, G2], [0.03, 0.07, G]], 12, new THREE.Matrix4().makeTranslation(s * R, 0, c * R)); }
  return B.fertig();
}), x, y, z);
// Gestell für den Einer-Schultisch (Platte 0,64 × 1,16 m kommt als Kasten mit Holzmaserung dazu): Rohrrahmen, Ablage, Ranzenhaken
export const tischgestell = (x, z) => kopie(einmal('gestell', () => {
  const B = bau(), M = '#8d96a3', D = '#5b6470';
  for (const s of [-1, 1]) { const q = s * 0.5;
    rohr(B, [V(-0.27, 0.075, q), V(0.27, 0.075, q)], 0.017, M, 6); rohr(B, [V(-0.06, 0.08, q), V(-0.06, 0.7, q)], 0.017, M, 6); rohr(B, [V(0.06, 0.08, q), V(0.06, 0.7, q)], 0.017, M, 6); rohr(B, [V(-0.27, 0.705, q), V(0.27, 0.705, q)], 0.014, M, 5);
    for (const e of [-0.27, 0.27]) block(B, e, q, 0.025, 0.022, 0.055, 0.1, '#2b2f36', 0.004); }
  rohr(B, [V(-0.06, 0.3, -0.5), V(-0.06, 0.3, 0.5)], 0.014, M, 6); block(B, -0.06, 0, 0.2, 0.47, 0.585, 0.6, D, 0.004, 0.2);
  rohr(B, [V(0.1, 0.66, 0.52), V(0.1, 0.62, 0.55), V(0.1, 0.6, 0.575), V(0.1, 0.63, 0.59)], 0.006, M, 5);
  return B.fertig();
}), x, 0, z);
// Rucksack, hängt am Stuhl: Rücken bei x = 0, wächst nach +x; Höhe 0,36 m, Unterkante y = 0
export const rucksack = (farbe, x, y, z, rot = 0) => kopie(einmal('sack' + F(farbe).getHexString(), () => {
  const B = bau(), D = F(farbe).multiplyScalar(0.72), H = F(farbe).multiplyScalar(1.12), Z = '#d8dbe0';
  polster(B, 0.075, 0.17, 0, 0.072, 0.17, 0.125, farbe, { e: 0.5, n: 14 }); polster(B, 0.148, 0.1, 0, 0.032, 0.085, 0.098, H, { e: 0.42, n: 12 }); polster(B, 0.13, 0.245, 0, 0.022, 0.035, 0.09, D, { e: 0.5, n: 10 });
  rohr(B, [V(0.162, 0.186, -0.085), V(0.176, 0.187, 0), V(0.162, 0.186, 0.085)], 0.0035, Z, 4); rohr(B, [V(0.03, 0.33, -0.03), V(0.03, 0.39, -0.02), V(0.03, 0.39, 0.02), V(0.03, 0.33, 0.03)], 0.007, D, 5);
  for (const s of [-1, 1]) rohr(B, [V(0.03, 0.31, s * 0.06), V(-0.03, 0.44, s * 0.062), V(-0.06, 0.4, s * 0.064)], 0.009, D, 4);
  return B.fertig();
}), x, y, z, rot);
// Kompass-Terminal: runder Fuß, schlanke Säule, geneigter Bildschirm (Vorderseite +z). Das Bild zeigt nur Zeichen, keinen Text.
export const TERMINAL = { x: 2.55, z: -10.5, rot: -0.28 };
export const terminal = (x, y, z, rot = 0) => kopie(einmal('terminal', () => {
  const B = bau(), D = '#22304d', H = '#e9b949';
  polster(B, 0, 0.022, 0, 0.27, 0.022, 0.27, '#39465f', { e: 1, n: 24 }); polster(B, 0, 0.05, 0, 0.2, 0.012, 0.2, H, { e: 1, n: 24 });
  rohr(B, [V(0, 0.04, -0.02), V(0, 0.45, -0.03), V(0, 0.8, -0.05), V(0, 1.06, -0.05)], 0.052, D, 14);
  const P = bau(); polster(P, 0, 0, 0, 0.36, 0.25, 0.026, D, { e: 0.28, n: 24 }); const g = P.fertig(); g.rotateX(-0.52); g.translate(0, 1.13, 0);
  return zusammen([B.fertig(), g]);
}), x, y, z, rot);
export function terminalBild({ x, z, rot }, y) {
  const W = 512, Hh = 352, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), M = W / 2, N = Hh / 2;
  const v = g.createRadialGradient(M, N, 20, M, N, 300); v.addColorStop(0, '#24508a'); v.addColorStop(1, '#0d1a33'); g.fillStyle = v; g.fillRect(0, 0, W, Hh);
  const FARBEN = ['#ff8a5c', '#ffd25e', '#5fd6a8', '#58b7ff', '#b79bff', '#ff8fb8'];
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.fillStyle = FARBEN[i % 6]; g.beginPath(); g.arc(M + Math.cos(a) * 146, N + Math.sin(a) * 146, 15, 0, 7); g.fill(); }
  g.fillStyle = '#f4f7ff'; g.beginPath(); g.arc(M, N, 108, 0, 7); g.fill(); g.strokeStyle = '#ffd25e'; g.lineWidth = 9; g.stroke();
  g.fillStyle = '#24304d'; for (let i = 0; i < 12; i++) { g.save(); g.translate(M, N); g.rotate(i / 12 * Math.PI * 2); g.fillRect(-2.5, -97, 5, i % 3 ? 10 : 20); g.restore(); }
  g.save(); g.translate(M, N); g.rotate(0.6); for (const [s, f] of [[-1, '#e0503f'], [1, '#2f6db0']]) { g.fillStyle = f; g.beginPath(); g.moveTo(0, s * 76); g.lineTo(21, 0); g.lineTo(-21, 0); g.fill(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const e = new THREE.PlaneGeometry(0.64, 0.44); e.translate(0, 0, 0.0275); e.rotateX(-0.52); e.translate(0, 1.13, 0); e.rotateY(rot); e.translate(x, y, z);
  const m = new THREE.Mesh(e, new THREE.MeshBasicMaterial({ map: t })); m.name = 'terminal'; return m;
}
// Klappsitz der Aula: Sitzpolster, gewölbte Lehne mit Schale dahinter, Seitenwange mit Armauflage aus Holz. Blick nach −z, Sitzmitte z = 0
export const kinositz = (farbe, x, z) => kopie(einmal('kino' + F(farbe).getHexString(), () => {
  const B = bau(), H = F(farbe).multiplyScalar(1.1), D = '#2e333d';
  polster(B, 0, 0.45, -0.05, 0.245, 0.065, 0.225, farbe, { e: 0.36, n: 12 });
  polster(B, 0, 0.74, 0.2, 0.245, 0.27, 0.06, H, { e: 0.42, n: 12, r: 0.1 }); polster(B, 0, 0.72, 0.25, 0.262, 0.3, 0.036, D, { e: 0.3, n: 12, r: 0.1 });
  return B.fertig();
}), x, 0, z);
export const kinowange = (x, z) => kopie(einmal('wange', () => {
  const B = bau(); block(B, 0, 0.02, 0.026, 0.2, 0, 0.6, '#2e333d', 0.008, 0.3); block(B, 0, -0.01, 0.036, 0.235, 0.6, 0.645, '#8a5a34', 0.012, 0.5); return B.fertig();
}), x, 0, z);
// Sitzsack: weicher Beutel mit Mulde nach +z
export const sitzsack = (farbe, x, z, rot = 0) => kopie(einmal('beutel' + F(farbe).getHexString(), () => {
  const B = bau(), P = [], C = [], c = F(farbe), n = 28;
  for (const [r, y, o] of [[0.02, 0, 0], [0.4, 0, 0], [0.49, 0.07, 0], [0.5, 0.18, 0], [0.46, 0.3, -0.02], [0.38, 0.42, -0.06], [0.28, 0.55, -0.12], [0.17, 0.66, -0.17], [0.07, 0.72, -0.19], [0.005, 0.735, -0.19]]) { const zp = [], zc = [];
    for (let j = 0; j <= n; j++) { const w = j / n * Math.PI * 2, vorn = Math.max(0, Math.cos(w)), falte = 1 + Math.sin(w * 7) * 0.012, m = y > 0.25 ? 1 - vorn * 0.3 : 1; zp.push(V(Math.sin(w) * r * falte, 0.1 + y * (y > 0.25 ? 1 - vorn * 0.18 : 1), o + Math.cos(w) * r * falte * m)); zc.push(c.clone().multiplyScalar(0.86 + 0.2 * Math.min(1, y / 0.6) - (Math.abs(Math.sin(w * 3.5)) < 0.09 ? 0.12 : 0))); }
    P.push(zp); C.push(zc); }
  B.flaeche(P, C); return B.fertig();
}), x, 0, z, rot);
// Wasserglas, zu zwei Dritteln voll; Boden bei y
export const wasserglas = (x, y, z) => kopie(einmal('wglas', () => {
  const B = bau(), G = '#dcecf2', W = '#a9d3e6';
  B.dreh([[0.002, 0.002, W], [0.03, 0.002, G], [0.033, 0.02, W], [0.036, 0.085, W], [0.038, 0.09, G], [0.041, 0.125, G], [0.037, 0.125, G], [0.034, 0.088, '#c3e3f0'], [0.002, 0.088, '#c3e3f0']], 16); return B.fertig();
}), x, y, z);
