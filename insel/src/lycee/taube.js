// Stadttaube: gerundeter Körper aus Ringen, schillernder Hals, angelegte Flügel mit zwei Binden, gespreizte Flügel im Flug,
// Schwanzfächer mit dunkler Endbinde, orange Augen, Füße mit Zehen. Eine Form für alle, je Taube ein eigener Grauton.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const C = (h) => new THREE.Color(h), misch = (a, b, t) => a.clone().lerp(b, Math.max(0, Math.min(1, t)));
const GRAU = C('#98a1ae'), HELL = C('#b9c0c9'), DUNKEL = C('#3b424e'), GRUEN = C('#3f8a70'), LILA = C('#8a5a94'), BAUCH = C('#8089a0'), ROT = C('#cf5a4a');
function farbig(g, f) {
  const p = g.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const c = f(p.getX(i), p.getY(i), p.getZ(i)); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (g.attributes.uv) g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g;
}
function koerper() {
  const S = [[-0.2, 0.158, 0.012, 0.008], [-0.15, 0.162, 0.045, 0.034], [-0.08, 0.16, 0.079, 0.07], [0, 0.155, 0.096, 0.088], [0.065, 0.168, 0.09, 0.091], [0.105, 0.203, 0.066, 0.068], [0.122, 0.243, 0.046, 0.047], [0.132, 0.283, 0.037, 0.038], [0.136, 0.3, 0.02, 0.02]];
  const kurve = new THREE.CatmullRomCurve3(S.map((s) => new THREE.Vector3(0, s[1], s[0]))), N = 20, M = 14, pos = [], idx = [], P = new THREE.Vector3(), T = new THREE.Vector3();
  for (let i = 0; i <= N; i++) { const u = i / N, k = u * (S.length - 1), a = Math.min(S.length - 2, Math.floor(k)), t = k - a, w = t * t * (3 - 2 * t), rx = S[a][2] + (S[a + 1][2] - S[a][2]) * w, ry = S[a][3] + (S[a + 1][3] - S[a][3]) * w;
    kurve.getPoint(u, P); kurve.getTangent(u, T); for (let j = 0; j < M; j++) { const q = j / M * Math.PI * 2, x = Math.cos(q) * rx, h = Math.sin(q) * ry; pos.push(x, P.y + h * T.z, P.z - h * T.y); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; idx.push(a, a + M, b, b, a + M, b + M); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return farbig(g, (x, y, z) => { const hals = Math.min(1, Math.max(0, (y - 0.195) / 0.03)) * (z > 0.05 ? 1 : 0); return misch(misch(BAUCH, z < -0.1 ? HELL : GRAU, (y - 0.09) / 0.1), misch(LILA, GRUEN, (y - 0.215) / 0.045), hals * (y > 0.285 ? 0.4 : 0.9)); });
}
function schwanz() {
  const p = [], F = 5; for (let i = 0; i < F; i++) { const a0 = -0.36 + i * 0.144, a1 = a0 + 0.16, am = (a0 + a1) / 2, h = 0.166 - Math.abs(am) * 0.012, L = 0.15, z = -0.14; const e = (a, l) => [Math.sin(a) * l, h - l * 0.12, z - Math.cos(a) * l];
    const A = [Math.sin(a0) * 0.03, h, z], B = e(a0, L * 0.94), M = e(am, L), D = e(a1, L * 0.94); p.push(...A, ...B, ...M, ...A, ...M, ...D); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(p.length).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  return farbig(g, (x, y, z) => (z < -0.26 ? DUNKEL : HELL));
}
function beine() {
  const t = []; for (const s of [-1, 1]) { const b = new THREE.CylinderGeometry(0.0065, 0.0065, 0.09, 6); b.translate(s * 0.032, 0.045, 0.012); t.push(b); for (const a of [-0.5, 0, 0.5, Math.PI]) { const z = new THREE.CylinderGeometry(0.004, 0.0055, 0.038, 5); z.rotateX(Math.PI / 2); z.translate(0, 0.005, 0.018); z.rotateY(a); z.translate(s * 0.032, 0, 0.012); t.push(z); } }
  return farbig(mergeGeometries(t), () => ROT);
}
function fluegelZu(s) {   // angelegt: liegt am Körper, Spitze läuft über den Rücken nach hinten
  const g = new THREE.SphereGeometry(1, 14, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), x = p.getX(i), y = p.getY(i), k = z < 0 ? 1 + 0.35 * z : 1; p.setXYZ(i, s * (0.012 + 0.018 * x + 0.004 * (1 - z * z)), y * 0.062 * k + (z < 0 ? -z * 0.012 : 0), z * (z < 0 ? 0.17 : 0.1)); }
  g.computeVertexNormals(); return farbig(g, (x, y, z) => (z < -0.125 ? DUNKEL : (z > -0.095 && z < -0.068) || (z > -0.045 && z < -0.02) ? DUNKEL : misch(GRAU, HELL, 0.75)));
}
function fluegelAuf(s) {   // gespreizt: Arm- und Handschwingen als einzelne Federn
  const p = [], tri = (a, b, c) => p.push(...a, ...b, ...c), arm = (u) => [s * u * 0.27, Math.sin(u * 2.4) * 0.018, 0.055 + Math.sin(u * 2.2) * 0.035 - u * u * 0.05];
  const F = 9; for (let i = 0; i < F; i++) { const u0 = i / F, u1 = (i + 1) / F, A = arm(u0), B = arm(u1), l = u0 < 0.55 ? 0.15 : 0.15 + (u0 - 0.55) * 0.06, w = Math.max(0, u0 - 0.45) * 0.55, e = (q, d) => [q[0] + s * w * l, q[1] - 0.01, q[2] - l * d], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2]; const E0 = e(A, 0.92), E1 = e(B, 0.92), EM = e(m, 1.04); tri(A, E0, EM); tri(A, EM, B); tri(B, EM, E1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(p.length).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  return farbig(g, (x, y, z) => (Math.abs(x) > 0.24 || z < -0.07 ? DUNKEL : HELL));
}
function kopfForm() {
  const k = new THREE.SphereGeometry(0.043, 16, 12); k.scale(0.92, 0.98, 1.16); const T = [farbig(k, () => misch(GRAU, BAUCH, 0.45))];
  const s = new THREE.ConeGeometry(0.0105, 0.042, 8); s.rotateX(Math.PI / 2 + 0.22); s.translate(0, -0.006, 0.064); T.push(farbig(s, () => C('#2f3138')));
  const w = new THREE.SphereGeometry(0.0095, 8, 6); w.translate(0, 0.004, 0.051); T.push(farbig(w, () => C('#eceae4')));
  for (const d of [-1, 1]) { const a = new THREE.SphereGeometry(0.0105, 10, 8); a.translate(d * 0.0325, 0.009, 0.021); T.push(farbig(a, () => C('#e8792f'))); const b = new THREE.SphereGeometry(0.0068, 8, 6); b.translate(d * 0.0385, 0.0095, 0.0225); T.push(farbig(b, () => C('#17181c'))); }
  return mergeGeometries(T);
}
let _f = null; const formen = () => _f || (_f = { rumpf: mergeGeometries([koerper(), schwanz(), beine()]), kopf: kopfForm(), zu: [fluegelZu(-1), fluegelZu(1)], auf: [fluegelAuf(-1), fluegelAuf(1)] });
const TOENE = ['#ffffff', '#cfd3da', '#eadfd6', '#b4bac3', '#ffffff', '#f7f4ee'], stoffe = {};
const stoff = (i) => stoffe[i] || (stoffe[i] = new THREE.MeshLambertMaterial({ vertexColors: true, color: TOENE[i], side: THREE.DoubleSide }));

export function taube(nr, hut) {
  const f = formen(), m = stoff(hut ? 0 : nr % TOENE.length), g = new THREE.Group(), netz = (geo, wo) => { const x = new THREE.Mesh(geo, m); x.castShadow = true; wo.add(x); return x; };
  netz(f.rumpf, g); const kopf = new THREE.Group(); kopf.position.set(0, 0.303, 0.14); g.add(kopf); netz(f.kopf, kopf);
  if (hut) {
    const h = new THREE.Mesh(new THREE.ConeGeometry(0.031, 0.085, 16), new THREE.MeshLambertMaterial({ color: '#e85d75' })); h.position.set(0.01, 0.075, -0.004); h.rotation.z = -0.2; kopf.add(h);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), new THREE.MeshLambertMaterial({ color: '#ffffff' })); p.position.set(0.019, 0.118, -0.004); kopf.add(p);
  }
  const fl = [0, 1].map((i) => { const w = new THREE.Group(), s = i ? 1 : -1; w.position.set(s * 0.068, 0.195, 0); const zu = netz(f.zu[i], w); zu.position.set(s * 0.012, -0.018, 0); zu.rotation.z = s * -0.35; const auf = netz(f.auf[i], w); auf.visible = false; g.add(w); w.userData.lage = (offen) => { zu.visible = !offen; auf.visible = offen; }; return w; });
  if (hut) g.scale.setScalar(1.12);
  return { g, kopf, fl };
}
