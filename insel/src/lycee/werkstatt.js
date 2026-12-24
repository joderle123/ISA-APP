// Annexe Junglinster – Werkstatt (Atelier): Werkbank mit Gestell, Ablage und Schubladen; Hallendecke mit Stahlträgern,
// Oberlichtern und Lüftungsrohr. Gebaut aus den Kästen der Welt (box) und Rohren (moebelform).
import * as THREE from 'three';
import { bau } from './pflanzen.js';
import { rohr } from './moebelform.js';

const h = (c) => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const SCHUB = ['#2f6db0', '#3fa66b', '#d9693f'];

// Werkbank 3,6 × 1,2 m, linke Ecke bei x, Mitte bei z, Platte endet bei 0,98 m
export function werkbank(box, B, x, z, C) {
  const I = { art: 'innen' }, bein = h('#7d5a3a'), stahl = h('#59626f'), farbe = h(SCHUB[Math.abs(Math.round(x)) % 3]);
  B.kasten.push({ x0: x, x1: x + 3.6, z0: z - 0.6, z1: z + 0.6, y0: 0, y1: 0.98 });
  box(x - 0.05, x + 3.65, 0.89, 0.98, z - 0.65, z + 0.65, C.holzHell, I);
  for (const bx of [x + 0.06, x + 3.42]) { for (const bz of [z - 0.56, z + 0.44]) box(bx, bx + 0.12, 0.08, 0.89, bz, bz + 0.12, bein, I); box(bx + 0.02, bx + 0.1, 0.2, 0.3, z - 0.44, z + 0.44, bein, I); }
  for (const bz of [z - 0.54, z + 0.46]) box(x + 0.18, x + 3.42, 0.76, 0.88, bz, bz + 0.08, bein, I);   // Zargen
  box(x + 0.1, x + 3.5, 0.29, 0.33, z - 0.46, z + 0.46, C.holz, I);   // Ablage
  // Schubladenschrank rechts, Vorder- und Rückseite mit drei Fächern
  box(x + 2.3, x + 3.3, 0.33, 0.86, z - 0.48, z + 0.48, stahl, I);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const y = 0.36 + k * 0.165, za = z + s * 0.48, zb = z + s * 0.5, zc = z + s * 0.52; box(x + 2.33, x + 3.27, y, y + 0.145, Math.min(za, zb), Math.max(za, zb), farbe, I); box(x + 2.6, x + 3.0, y + 0.09, y + 0.11, Math.min(zb, zc), Math.max(zb, zc), h('#dfe3e8'), I); }
  // auf der Ablage: Kisten und Bretter
  box(x + 0.3, x + 0.85, 0.33, 0.6, z - 0.32, z + 0.3, h('#c98b4a'), I); box(x + 0.98, x + 1.4, 0.33, 0.52, z - 0.28, z + 0.12, h('#3a4a66'), I);
  for (let k = 0; k < 3; k++) box(x + 1.5, x + 2.2, 0.33 + k * 0.045, 0.37 + k * 0.045, z - 0.3 + k * 0.05, z + 0.24, h(k % 2 ? '#d9b98a' : '#e6c8a0'), I);
}

// Decke: Fachwerkträger quer, helle Oberlichter dazwischen, ein Lüftungsrohr mit Auslässen
export function werkstattDecke(box, B, x0, x1, z0, z1, y, C) {
  const I = { art: 'innen' }, stahl = h('#48566b');
  const b = bau();
  for (let z = z0 + 5; z < z1 - 1; z += 5) {
    box(x0 + 0.15, x1 - 0.15, y - 0.12, y, z - 0.09, z + 0.09, stahl, I); box(x0 + 0.15, x1 - 0.15, y - 0.68, y - 0.58, z - 0.07, z + 0.07, stahl, I);
    const n = 12, s = (x1 - x0 - 0.6) / n; for (let k = 0; k < n; k++) { const a = x0 + 0.3 + k * s; rohr(b, [V(a, y - 0.6, z), V(a + s / 2, y - 0.1, z)], 0.028, '#5a6a82', 5); rohr(b, [V(a + s / 2, y - 0.1, z), V(a + s, y - 0.6, z)], 0.028, '#5a6a82', 5); }
  }
  for (let z = z0 + 2.5; z < z1; z += 5) for (let k = 0; k < 4; k++) { const a = x0 + 1.2 + k * 5.6; box(a, a + 4.6, y - 0.03, y - 0.012, z - 0.62, z + 0.62, h('#e9f4ff'), { art: 'licht' }); for (const q of [1.5, 3.05]) box(a + q, a + q + 0.05, y - 0.05, y - 0.03, z - 0.62, z + 0.62, stahl, I); box(a - 0.06, a + 4.66, y - 0.06, y - 0.012, z - 0.7, z - 0.62, stahl, I); box(a - 0.06, a + 4.66, y - 0.06, y - 0.012, z + 0.62, z + 0.7, stahl, I); }
  const rz = z0 + 1.0, ry = y - 0.95; rohr(b, [V(x0 + 0.2, ry, rz), V(x1 - 0.2, ry, rz)], 0.24, '#b9c1cb', 16);
  for (let k = 0; k < 9; k++) { const a = x0 + 1.4 + k * 2.65; rohr(b, [V(a, ry, rz), V(a + 0.07, ry, rz)], 0.262, '#8f99a6', 16); rohr(b, [V(a + 0.03, ry + 0.2, rz), V(a + 0.03, y, rz)], 0.012, '#48566b', 4); }
  B.teile.rund.push(b.fertig());
}

// Schwerlastregal an der Westwand: blaue Ständer, orange Holme, Kisten, Farbdosen, Rohre und Bretter (feste Reihenfolge, kein Zufall)
export function schwerlastregal(box, B, x0, x1, z0, z1, C) {
  const I = { art: 'innen' }, st = h('#2f5fa8'), ho = h('#e2752f'), n = 6, s = (z1 - z0) / n, xm = (x0 + x1) / 2;
  B.kasten.push({ x0, x1, z0, z1, y0: 0, y1: 2.4 });
  for (let k = 0; k <= n; k++) for (const x of [x0, x1 - 0.07]) box(x, x + 0.07, 0, 2.45, z0 + k * s - 0.04, z0 + k * s + 0.04, st, I);
  const EB = [0.16, 0.94, 1.7];
  for (const y of EB) { for (const x of [x0 + 0.01, x1 - 0.06]) box(x, x + 0.05, y - 0.1, y, z0, z1, ho, I); box(x0 + 0.03, x1 - 0.05, y, y + 0.03, z0 + 0.03, z1 - 0.03, C.holzHell, I); }
  const K = ['#c98b4a', '#3a4a66', '#d9b98a', '#7fa14a', '#c98b4a', '#a9483a', '#e9b949', '#59626f'], b = bau();
  const muster = [[0.5, 0.42], [0.36, 0.3], [0.62, 0.5], [0.44, 0.24], [0.55, 0.36], [0.3, 0.46]];
  EB.forEach((y, e) => { for (let f = 0; f < n; f++) {
    const a = z0 + f * s + 0.14, was = (f * 2 + e) % 5;
    if (was === 1) { for (let k = 0; k < 7; k++) { const z = a + 0.18 + k * 0.34, q = xm + (k % 2 ? 0.1 : -0.06), c = ['#dfe3e8', '#e2574c', '#f0c23c', '#4a90e0'][k % 4]; rohr(b, [V(q, y + 0.03, z), V(q, y + 0.3, z)], 0.13, c, 14); box(q - 0.092, q + 0.092, y + 0.285, y + 0.3, z - 0.092, z + 0.092, h('#8f99a6'), I); } continue; }   // Farbdosen
    if (was === 3) { for (let k = 0; k < 9; k++) box(x0 + 0.1 + (k % 3) * 0.16, x0 + 0.24 + (k % 3) * 0.16, y + 0.03 + Math.floor(k / 3) * 0.07, y + 0.09 + Math.floor(k / 3) * 0.07, a, a + s - 0.34 - (k % 4) * 0.12, h(k % 2 ? '#e0c193' : '#cfa670'), I); continue; }   // Leisten
    let z = a; for (let k = 0; k < 4; k++) { const [t, hh] = muster[(f * 3 + e * 2 + k) % 6]; if (z + t > z0 + (f + 1) * s - 0.1) break; box(x0 + 0.1, x1 - 0.1, y + 0.03, y + 0.03 + hh, z, z + t, h(K[(f + e * 3 + k * 5) % 8]), I); box(x1 - 0.105, x1 - 0.095, y + 0.03 + hh * 0.5, y + 0.03 + hh * 0.8, z + t * 0.28, z + t * 0.72, h('#f4efe2'), I); z += t + 0.1; }   // Kisten mit Etikett
  } });
  B.teile.rund.push(b.fertig());
}
