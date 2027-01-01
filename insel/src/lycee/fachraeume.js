// Annexe Junglinster – zweite Ausstattung stiller Räume: WC, Lehrerzimmer, Neubau-Flur, Musik und Informatik.
// Kästen der Welt (box) und gerechnete Formen (moebelform); feste Reihenfolge, kein Zufall.
import * as THREE from 'three';
import { bau } from './pflanzen.js';
import { haengelampe, vorhang } from './moebelform.js';

const h = (c) => new THREE.Color(c), I = { art: 'innen' };

// Runder Sitzhocker aus Stoff mit Holzfuß
function pouf(B, x, z, farbe) {
  const b = bau(), d = '#' + h(farbe).multiplyScalar(0.8).getHexString(), m = new THREE.Matrix4().makeTranslation(x, 0.1, z);
  b.dreh([[0.2, 0, '#8a633f'], [0.22, 0.05, '#8a633f'], 0, [0.25, 0.05, d], [0.29, 0.09, farbe], [0.3, 0.2, farbe], [0.3, 0.3, farbe], [0.302, 0.315, d], [0.3, 0.33, farbe], [0.285, 0.385, farbe], [0.22, 0.42, farbe], [0.1, 0.432, farbe], [0, 0.435, d]], 26, m);
  B.teile.rund.push(b.fertig()); B.kasten.push({ x0: x - 0.28, x1: x + 0.28, z0: z - 0.28, z1: z + 0.28, y0: 0, y1: 0.54 });
}

export function neubauFlur(box, B) {
  for (const [z, f] of [[-57.1, '#d9693f'], [-56.4, '#e9b949'], [-51.6, '#2fb8a8'], [-44.2, '#e9b949'], [-43.5, '#2fb8a8']]) pouf(B, 43.45, z, f);
}

// WC: geflieste Sichtschutzwand mit drei gerahmten Spiegeln, Lichtleiste und Holzablage
export function wcSpiegelwand(box, B, C) {
  const FL = h('#eef3f4'), FU = h('#c3d0d4'), GR = h('#2fb8a8'), z0 = -23.6, z1 = -19.0, y0 = 0.1, y1 = 2.25;
  box(25.32, 25.48, y0, y1, z0, z1, FL, { art: 'innen', stoss: true, ober: 2 }); box(25.28, 25.52, y1, y1 + 0.06, z0 - 0.06, z1 + 0.06, C.holzHell || C.holz, I);
  for (const [a, b] of [[25.314, 25.32], [25.48, 25.486]]) {   // Fugen beidseitig, unten zwei Reihen farbige Fliesen
    for (let y = y0 + 0.3; y < y1; y += 0.3) box(a, b, y - 0.004, y + 0.004, z0, z1, FU, I);
    for (let z = z0 + 0.3; z < z1; z += 0.3) box(a, b, y0, y1, z - 0.004, z + 0.004, FU, I);
    for (let k = 0, z = z0; z < z1 - 0.01; z += 0.3, k++) box(a - 0.002, b + 0.002, y0 + 0.604, y0 + 0.896, z + 0.006, Math.min(z1, z + 0.294), k % 3 === 1 ? h('#8fd3ca') : GR, I);
  }
  for (const z of [-22.75, -21.3, -19.85]) {   // Spiegel: Holzrahmen, Glas mit hellem Verlauf, Lichtleiste darüber
    box(25.28, 25.32, 1.12, 1.98, z - 0.46, z + 0.46, C.holzHell || C.holz, I);
    const g = new THREE.PlaneGeometry(0.84, 0.78, 6, 6).toNonIndexed(), p = g.attributes.position, a = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const t = Math.max(0, Math.min(1, 0.5 + p.getY(i) * 0.9 + p.getX(i) * 0.35)), c = h('#a3c0ca').lerp(h('#e4f0f2'), t); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.rotateY(-Math.PI / 2); g.translate(25.27, 1.55, z); B.teile.rund.push(g);
    box(25.2, 25.32, 2.05, 2.1, z - 0.4, z + 0.4, C.licht, { art: 'licht' });
    const farbig = (geo, f, x, y) => { const q = geo.index ? geo.toNonIndexed() : geo, c = h(f), b = new Float32Array(q.attributes.position.count * 3); for (let i = 0; i < b.length; i += 3) { b[i] = c.r; b[i + 1] = c.g; b[i + 2] = c.b; } q.setAttribute('color', new THREE.BufferAttribute(b, 3)); q.translate(x, y, z); B.teile.rund.push(q); };   // Becken mit Hahn
    farbig(new THREE.LatheGeometry([[0, 0.03], [0.07, 0.032], [0.16, 0.075], [0.2, 0.135], [0.215, 0.135], [0.21, 0.11], [0.15, 0.03], [0.11, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 30).scale(0.66, 1, 1.15), '#f4f7f8', 25.17, 0.83);
    farbig(new THREE.CylinderGeometry(0.014, 0.016, 0.26, 12), '#9aa6b2', 25.285, 0.96); farbig(new THREE.CylinderGeometry(0.011, 0.011, 0.12, 10).rotateZ(Math.PI / 2 - 0.15), '#9aa6b2', 25.235, 1.085); farbig(new THREE.SphereGeometry(0.018, 12, 8), '#2f7fd0', 25.285, 1.1);
  }
  box(25.02, 25.32, 0.78, 0.83, -23.35, -19.25, C.holzHell || C.holz, { art: 'innen', stoss: true });
}

// Lehrerzimmer: Pendelleuchten über dem Tisch, Vorhänge, Jahresplaner und gerahmte Bilder
export function lehrerzimmer(box, B, C, DECKE, bild) {
  for (const x of [1.4, 3.0, 4.6]) {
    B.teile.rund.push(haengelampe('#d9a03a', x, 2.92, -24));
    const g = new THREE.CircleGeometry(0.2, 24).toNonIndexed(); g.rotateX(Math.PI / 2); g.translate(x, 3.02, -24); B.teile.rund.push(einfaerben(g, C.licht));
    box(x - 0.006, x + 0.006, 3.24, DECKE, -24.006, -23.994, h('#2b2b33'), I);
  }
  for (const k of B.alle.filter((q) => q.art === 'glas' && q.x0 > -2 && q.x1 < 8 && q.z1 < -29.5 && q.z0 > -30.2 && q.y0 > 0.5 && q.y1 < DECKE)) {   // Stoffbahnen links und rechts jedes Fensters
    const z = -29.62, o = k.y1 + 0.16, u = k.y0 - 0.32;
    box(k.x0 - 0.5, k.x1 + 0.5, o, o + 0.03, z - 0.02, z + 0.02, h('#7d5a3a'), I);
    B.teile.rund.push(vorhang(k.x0 - 0.45, k.x0 + 0.02, u, o, z, 3, '#d9a878', { tiefe: 0.05 }), vorhang(k.x1 - 0.02, k.x1 + 0.45, u, o, z, 3, '#d9a878', { tiefe: 0.05 }));
  }
  // Jahresplaner an der Westwand: zehn Monate, farbige Einträge
  const x = -1.88, F = ['#e9b949', '#7fb7a4', '#d98c70', '#86a9d4'];
  box(x, x + 0.03, 1.15, 2.35, -25.5, -23.0, h('#6b4a32'), I); box(x + 0.03, x + 0.034, 1.2, 2.3, -25.45, -23.05, h('#fbfaf5'), I); box(x + 0.034, x + 0.037, 2.18, 2.3, -25.45, -23.05, h('#2b3a55'), I);
  for (let m = 0; m < 10; m++) for (let r = 0; r < 7; r++) { const z = -25.4 + m * 0.235, y = 1.24 + r * 0.132, v = (m * 5 + r * 3) % 7; box(x + 0.034, x + 0.037, y, y + 0.112, z, z + 0.205, h(v < 4 ? F[v] : '#e9ecee'), I); }
  bild(7.88, -24.9, 'o', 1.4, 0.9, 1.85, ['#d9693f', '#e9b949', '#7fb7a4', '#3f6f9f', '#e9c9a0']); bild(7.88, -22.6, 'o', 0.6, 0.8, 1.85, ['#7fb7a4', '#f2d49b']); bild(7.88, -21.7, 'o', 0.6, 0.8, 1.85, ['#86a9d4', '#d98c70']);
}
function einfaerben(g, c) { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }

// Musikraum: Holzlamellen als Schallwand und ein großer Teppich im Halbkreis der Stühle
export function musikraum(box, B, C, teppich) {
  box(53.0, 62.9, 0.1, 2.62, -54.13, -54.1, h('#33302e'), I);
  for (let x = 53.05, k = 0; x < 62.8; x += 0.19, k++) box(x, x + 0.11, 0.12, 2.6, -54.19, -54.13, k % 5 === 2 ? C.holz : C.holzHell || C.holz, I);
  teppich(50.6, 57.6, -58.4, -55.3, '#5b4a86', '#e3cfa6');
}

// Informatik: lange Tafeln in Einzeltische geteilt: Fugen, Beine, Sichtblende, Stoffschirme zwischen den Plätzen
export function informatik(box) {
  const S = ['#2fb8a8', '#e9b949', '#4f88c8', '#d9693f', '#6b5ca5'];
  for (let r = 0; r < 3; r++) { const z = -44.6 + r * 2.2;
    box(46.4, 61.6, 0.36, 0.7, z - 0.4, z - 0.38, h('#c4ccd4'), I);
    for (let i = 0; i < 5; i++) { const x = 48.7 + i * 2.6;
      box(x - 0.008, x + 0.008, 0.74, 0.803, z - 0.452, z + 0.452, h('#79838f'), I);
      for (const d of [-0.07, 0.07]) box(x + d - 0.025, x + d + 0.025, 0.1, 0.74, z - 0.38, z + 0.38, h('#8d97a3'), I);
      box(x - 0.018, x + 0.018, 0.8, 1.2, z - 0.42, z + 0.3, h(S[(i + r) % 5]), I); box(x - 0.022, x + 0.022, 1.2, 1.215, z - 0.42, z + 0.3, h('#f0ebe0'), I);
    }
  }
}

// Aula: Samtschals an den Westfenstern, gerahmte Stoffpaneele gegen den Hall, Wandleuchten, Deckenleiste
export function aulaWaende(box, B, C) {
  const HOLZ = h('#8a5a34'), HELL = h('#b98552'), STOFF = [h('#c9a77a'), h('#b98f63')], GOLD = h('#d9ae4f');
  const paneel = (x, s, a, b, k) => {   // s: Richtung in den Raum
    const q = (t0, t1, y0, y1, z0, z1, f, o = I) => box(Math.min(x + s * t0, x + s * t1), Math.max(x + s * t0, x + s * t1), y0, y1, z0, z1, f, o);
    q(0, 0.05, 1.55, 5.0, a, b, HOLZ); const n = Math.max(1, Math.round((b - a) / 0.85)), w = (b - a - 0.1) / n;
    for (let i = 0; i < n; i++) for (let r = 0; r < 3; r++) q(0.05, 0.085, 1.62 + r * 1.12, 2.7 + r * 1.12, a + 0.07 + i * w, a + 0.03 + (i + 1) * w, STOFF[(i + r + k) % 2]);
  };
  const leuchte = (x, s, z) => { const b = bau(), m = new THREE.Matrix4().makeTranslation(x + s * 0.2, 3.95, z);
    b.dreh([[0.02, -0.12, '#b98a3a'], [0.05, -0.1, '#d9ae4f'], [0.03, -0.06, '#b98a3a'], [0.1, 0.02, '#d9ae4f'], [0.115, 0.03, '#d9ae4f']], 18, m); B.teile.rund.push(b.fertig());
    box(Math.min(x, x + s * 0.2), Math.max(x, x + s * 0.2), 3.87, 3.9, z - 0.015, z + 0.015, GOLD, I);
    const g = new THREE.SphereGeometry(0.105, 16, 12).toNonIndexed(); g.translate(x + s * 0.2, 4.07, z); B.teile.rund.push(einfaerben(g, C.licht)); };
  const W = -29.83, O = -0.17;
  for (const z of [-70, -66, -62, -58]) {
    for (const [a, b] of [[z - 1.22, z - 0.62], [z + 0.62, z + 1.22]]) { const v = vorhang(-b, -a, 1.02, 4.86, W + 0.17, 4, '#a5333a', { tiefe: 0.06 }); v.rotateY(Math.PI / 2); B.teile.rund.push(v); }
    box(W + 0.15, W + 0.19, 4.86, 4.9, z - 1.32, z + 1.32, GOLD, I);
  }
  for (const z of [-68, -64, -60, -56]) { paneel(W, 1, z - 0.62, z + 0.62, -z / 4); leuchte(W + 0.05, 1, z); }
  [[-60.9, -58.9], [-58.1, -56.1], [-67.2, -65.2]].forEach(([a, b], k) => { paneel(O, -1, a, b, k); leuchte(O - 0.05, -1, (a + b) / 2); });
  for (const x of [-26, -22, -18, -10, -6, -2]) {   // Südfenster hinter den Reihen
    for (const [a, b] of [[x - 1.22, x - 0.62], [x + 0.62, x + 1.22]]) { const v = vorhang(-b, -a, 1.36, 4.86, 54.34, 4, '#a5333a', { tiefe: 0.06 }); v.rotateY(Math.PI); B.teile.rund.push(v); }
    box(x - 1.32, x + 1.32, 4.86, 4.9, -54.36, -54.32, GOLD, I);
  }
  box(-29.8, -0.2, 7.12, 7.4, -54.27, -54.17, HELL, I); box(-29.8, -0.2, 7.06, 7.12, -54.27, -54.17, GOLD, I);
  for (const [a, b] of [[W, W + 0.1], [O - 0.1, O]]) { box(a, b, 7.12, 7.4, -71.8, -54.2, HELL, I); box(a, b, 7.06, 7.12, -71.8, -54.2, GOLD, I); }
}
