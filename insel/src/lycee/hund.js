// Annexe Junglinster – Bonbon, der Schulhund der SePAS (gerechnete Form, liegt im Körbchen, wedelt, hebt den Kopf).
// Begegnung übt Grenzen im Alltag: erst fragen, Hand hinhalten, der Hund entscheidet.
import * as THREE from 'three';
import { bau } from './pflanzen.js';
import { polster, rohr } from './moebelform.js';

export function createHund({ scene, x, z, rot = 0 }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; g.name = 'hund-bonbon';
  const M = new THREE.MeshLambertMaterial({ vertexColors: true }), V = (px, py, pz) => new THREE.Vector3(px, py, pz);
  const FELL = '#dca45a', FELL2 = '#c98f47', HELL = '#f3d9ab', DUNKEL = '#2b1f16', OHR = '#b57c3a', rund = { e: 1, n: 22 };
  const netz = (f, eltern = g, schatten = true) => { const B = bau(); f(B); const m = new THREE.Mesh(B.fertig(), M); m.castShadow = schatten; m.receiveShadow = true; eltern.add(m); return m; };
  // Körbchen: dicker Stoffrand, weiches Kissen
  netz((B) => {
    const P = [], C = [], n = 48, m = 12, c = new THREE.Color('#37659f');
    for (let i = 0; i <= m; i++) { const w = i / m * Math.PI * 2, zp = [], zc = []; for (let j = 0; j <= n; j++) { const u = j / n * Math.PI * 2, dick = 0.092 * (1 + Math.cos(u * 12) * 0.03), vorn = 1 - 0.35 * Math.max(0, Math.cos(u)) ** 3, r = 0.74 + Math.cos(w) * dick; zp.push(V(Math.sin(u) * r, 0.1 + (0.09 + Math.sin(w) * 0.095) * vorn, Math.cos(u) * r)); zc.push(c.clone().multiplyScalar(0.92 + 0.12 * Math.sin(w) - (Math.cos(u * 12) < -0.96 ? 0.14 : 0))); } P.push(zp); C.push(zc); }
    B.flaeche(P, C); polster(B, 0, 0.13, 0, 0.72, 0.05, 0.72, '#8fb4dc', { e: 0.8, n: 36 });
  }, g, false);
  // Körper liegend: Brust, Bauch und Becken fließen ineinander, Beine angelegt, Pfoten nach vorn
  const rumpf = netz((B) => {
    const k = (px, py, pz, rx, ry, rz, f, o) => polster(B, px, py, pz, rx, ry, rz, f, { ...rund, ...o });
    k(0, 0.29, 0.13, 0.17, 0.145, 0.25, FELL); k(0, 0.285, -0.04, 0.17, 0.135, 0.28, FELL); k(0, 0.28, -0.22, 0.18, 0.145, 0.19, FELL); k(0, 0.35, 0.29, 0.115, 0.14, 0.13, FELL, { r: 0.4 });
    k(0, 0.25, 0.33, 0.1, 0.1, 0.1, HELL);
    for (const q of [-1, 1]) {
      k(q * 0.15, 0.25, -0.19, 0.085, 0.125, 0.165, FELL2); k(q * 0.205, 0.175, -0.05, 0.045, 0.036, 0.12, FELL); k(q * 0.21, 0.172, 0.07, 0.048, 0.034, 0.05, HELL);
      k(q * 0.125, 0.22, 0.25, 0.062, 0.08, 0.12, FELL2); k(q * 0.115, 0.188, 0.4, 0.046, 0.042, 0.17, FELL); k(q * 0.115, 0.182, 0.545, 0.056, 0.04, 0.066, HELL);
      for (const d of [-0.018, 0.018]) rohr(B, [V(q * 0.115 + d, 0.215, 0.575), V(q * 0.115 + d, 0.2, 0.602), V(q * 0.115 + d, 0.176, 0.613)], 0.0035, '#b98d5c', 5);
    }
    // Halsband mit Marke
    const ring = []; for (let i = 0; i <= 28; i++) { const w = i / 28 * Math.PI * 2; ring.push(V(Math.sin(w) * 0.13, 0.365 + Math.cos(w) * 0.128, 0.325 - Math.cos(w) * 0.052)); } rohr(B, ring, 0.014, '#c8402f', 8);
    k(0, 0.245, 0.405, 0.022, 0.024, 0.008, '#e8bc4c');
  });
  // Kopf (Gruppe, damit er sich heben kann)
  const kopf = new THREE.Group(); kopf.position.set(0, 0.36, 0.36); g.add(kopf);
  netz((B) => {
    const k = (px, py, pz, rx, ry, rz, f, o) => polster(B, px, py, pz, rx, ry, rz, f, { ...rund, ...o });
    k(0, 0.085, 0.05, 0.125, 0.112, 0.135, FELL); k(0, 0.045, 0.13, 0.098, 0.08, 0.1, FELL); k(0, 0.028, 0.215, 0.066, 0.054, 0.1, HELL); k(0, -0.008, 0.19, 0.055, 0.034, 0.092, '#e6c791');
    for (const q of [-1, 1]) { k(q * 0.032, 0.012, 0.25, 0.038, 0.038, 0.056, HELL); k(q * 0.056, 0.108, 0.158, 0.021, 0.022, 0.014, DUNKEL); k(q * 0.05, 0.116, 0.171, 0.0062, 0.0062, 0.004, '#ffffff'); k(q * 0.055, 0.146, 0.142, 0.026, 0.011, 0.018, HELL); }
    k(0, 0.056, 0.306, 0.03, 0.022, 0.02, '#241a14'); k(-0.008, 0.069, 0.317, 0.009, 0.004, 0.005, '#8c7f78');
    rohr(B, [V(0, 0.035, 0.315), V(0, 0.008, 0.312)], 0.003, DUNKEL, 5);
    rohr(B, [V(-0.074, 0.026, 0.262), V(-0.056, 0.002, 0.29), V(-0.03, -0.009, 0.299), V(-0.01, -0.002, 0.309), V(0, 0.009, 0.312), V(0.01, -0.002, 0.309), V(0.03, -0.009, 0.299), V(0.056, 0.002, 0.29), V(0.074, 0.026, 0.262)], 0.003, DUNKEL, 5);
  }, kopf);
  const ohren = [];
  for (const q of [-1, 1]) {
    const o = netz((B) => { polster(B, q * 0.012, -0.075, 0, 0.022, 0.1, 0.062, OHR, rund); polster(B, 0, -0.005, 0, 0.03, 0.03, 0.045, OHR, rund); }, kopf);
    o.position.set(q * 0.108, 0.135, 0.03); o.rotation.z = q * 0.2; ohren.push(o);
  }
  // Schwanz
  const schwanz = new THREE.Group(); schwanz.position.set(0, 0.32, -0.33); g.add(schwanz);
  netz((B) => { for (let i = 0; i < 20; i++) { const u = i / 19; polster(B, 0, 0.0 + Math.sin(u * 1.7) * 0.1, -0.02 - u * 0.27, 0.036 - Math.abs(u - 0.45) * 0.022, 0.036 - Math.abs(u - 0.45) * 0.022, 0.045, u > 0.85 ? HELL : FELL, { e: 1, n: 12 }); } }, schwanz);
  scene.add(g);

  let t = 0, wedeln = 0, kopfHoch = 0, atem = 0;
  return {
    group: g, pos: g.position,
    // nah: Spielfigur in der Nähe (wedeln, Kopf heben); freude: kurz stark wedeln (nach dem Streicheln)
    tick(dt, nah) {
      t += dt; atem += dt;
      const zielW = nah ? 1 : 0.15; wedeln += (zielW - wedeln) * Math.min(1, dt * 2);
      schwanz.rotation.y = Math.sin(t * (nah ? 11 : 3)) * 0.55 * wedeln;
      const zielK = nah ? 1 : 0; kopfHoch += (zielK - kopfHoch) * Math.min(1, dt * 1.5);
      kopf.rotation.x = -0.25 * kopfHoch + Math.sin(atem * 1.2) * 0.02; kopf.position.y = 0.36 + 0.08 * kopfHoch;
      rumpf.scale.y = 1 + Math.sin(atem * 1.6) * 0.03;   // Atmen
      for (const o of ohren) o.rotation.x = Math.sin(t * 0.7) * 0.05;
    },
    freude() { t = 0; wedeln = 1.6; },
  };
}

// Begegnungen: erstes Mal mit Wahl (fragen oder einfach hin), danach ruhige kleine Momente
export const HUND_ERSTMAL = {
  frage: 'Ein Hund im Körbchen. Am Körbchen hängt ein Schild: „Bonbon · Schulhund · Bitte erst fragen“.',
  opt: [
    { t: 'Hand hinhalten und warten', gut: true, dann: ['Du hältst die Hand hin. Ganz ruhig.', 'Bonbon schnuppert. Dann legt er den Kopf in deine Hand.', 'Er hat entschieden. Er mag dich.'] },
    { t: 'Einfach streicheln', gut: false, dann: ['Bonbon zieht den Kopf weg und dreht sich um.', 'Er kennt dich noch nicht. Für ihn warst du zu schnell.', 'Nächstes Mal: Hand hinhalten, warten. Er entscheidet.'] },
  ],
};
export const HUND_MOMENTE = [
  'Bonbon hebt den Kopf. Schwanzwedeln. Dann legt er sich wieder hin.',
  'Sein Fell ist warm. Dein Atem wird langsamer.',
  'Bonbon schnuppert an deiner Hand. Du riechst nach Kantine.',
  'Er rollt sich auf den Rücken. Ganz klar: Bauch kraulen.',
  'Ein kleines Seufzen. Von ihm. Oder von dir?',
  'Bonbon legt die Pfote auf deinen Schuh. Bleib ruhig noch kurz.',
  'Er schließt die Augen. Du auch, für drei Atemzüge.',
];
