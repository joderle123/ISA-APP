// Bühne zur „Feed-Maschine“: das Jugendzimmer am Abend (schlaf-3d.js) mit einer Figur am Handy. Dazu das kleine Handy-Stativ im Haus.
import * as THREE from 'three';
import { stoff, netz, rohr, rundkasten, tafelbild } from './platz3d.js';
import { SCHLAFPLATZ, schlafBuehne } from './schlaf-3d.js';
import { male } from './feed-bilder.js';
export const FEEDPLATZ = SCHLAFPLATZ;
export function feedBuehne(P, { holeMich, holeKunde }) {
  let B = null, wer = '', mal = 0; const A = { get b() { return B; }, h: 21.5, was: 'handy', wer: 0,
    setze(w) { if (w === wer) return; wer = w; if (B) { B.zu(); P.gruppe.clear(); } B = schlafBuehne(P, { holeMich: w === 'ich' ? holeMich : () => holeKunde(A.wer) }); B.schein = 0.17; mal = 0; },
    sicht(art) { const f = P.freiMass ? P.freiMass() : null, hoch = f ? f.b / f.h < 1.25 : innerHeight > innerWidth; P.blick({ mitte: [-0.02, art === 'nah' ? 0.98 : 1.0, -0.5], von: [0.22, 0.14, 1], b: hoch ? 1.05 : 1.7, h: 1.36, fov: 34, dof: 0.2, nah: 0.5 }, mal++ ? 0.8 : 0); },
    bild(dt, t) { B.h = A.h; B.was = A.was; B.bild(dt, t); }, zu() { if (B) B.zu(); } };
  return A;
}
// Handy im Stativ auf einem Beistelltisch
export function feedstativ(scene, x, z, dreh = 0) {
  const g = new THREE.Group(), holz = stoff('#c28a55', 0.55), dunkel = stoff('#2a3140', 0.4); g.add(netz(new THREE.CylinderGeometry(0.27, 0.27, 0.03, 48), holz, 0, 0.72, 0), rohr([0, 0.02, 0], [0, 0.71, 0], 0.022, dunkel), netz(new THREE.CylinderGeometry(0.19, 0.21, 0.024, 40), dunkel, 0, 0.012, 0));
  for (const a of [0.5, 2.6, 4.7]) g.add(rohr([Math.cos(a) * 0.1, 0.738, Math.sin(a) * 0.1], [0, 0.86, 0], 0.007, dunkel)); const h = new THREE.Group(); h.add(netz(rundkasten(0.17, 0.3, 0.016, 0.014), dunkel, 0, 0, 0)); const bild = tafelbild(360, 640, (c) => male(c, 'sport', 3.1, 0.4)); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.152, 0.27), new THREE.MeshBasicMaterial({ map: bild, toneMapped: false })); s.position.z = 0.0092; h.add(s); h.position.set(0, 1.0, 0); h.rotation.x = -0.16; g.add(h);
  g.position.set(x, 0, z); g.rotation.y = dreh; scene.add(g); return g;
}
