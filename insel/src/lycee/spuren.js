// Spuren: Was jemand in den Spielen geschafft hat, steht danach in der Schule.
// Atelier: fertig gebaute Möbel (S.merke.bau.best) an der Ostwand. Lesesaal: Fähnchen für gefundene Orte (S.merke.lux.da) auf dem Relief.
import * as THREE from 'three';
import { MOEBEL } from './bau-daten.js';
import { teil, ding } from './bau-3d.js';
import { STAEDTE, ORTE, ort3, TISCHMASS } from './lux-daten.js';
import { buendle } from './buendel.js';
// Möbel: x, z, Drehung, Hindernis-Kreise, was darauf steht
const PLATZ = { regal: [-36.72, -10.2, -Math.PI / 2, [[-36.72, -10.45], [-36.72, -9.95]], ['buecher', 'pflanze', 'ball']], tisch: [-36.9, -12.2, -Math.PI / 2, [[-36.9, -12.6], [-36.9, -12.2], [-36.9, -11.8]], ['monitor', 'buch']], hocker: [-37.75, -12.2, -Math.PI / 2, [[-37.75, -12.2]], []] };
export function spuren(scene, { stand, hindernisse, tisch }) {
  const da = {}, kreise = []; let fahnen = null, zahl = -1; const weg = (g) => { scene.remove(g); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); };
  function moebel() { const b = ((stand() || {}).merke || {}).bau, best = (b && b.best) || {}; for (const [id, [x, z, dreh, kr, last]] of Object.entries(PLATZ)) { if (!best[id]) { if (da[id]) { weg(da[id]); da[id] = null; } continue; } if (da[id]) continue; const g = new THREE.Group(); for (const [t, a, h, c, ok] of MOEBEL[id].schritte) { const q = teil(t, ok[0]); q.position.set(a, h, c); g.add(q); } for (const [a, lx, ly, lz] of MOEBEL[id].last) if (last.includes(a)) { const q = ding(a); q.position.set(lx, ly, lz); g.add(q); } g.position.set(x, 0.1, z); g.rotation.y = dreh; scene.add(g); da[id] = g; buendle(g);
    for (const [hx, hz] of kr) { const h = { x: hx, z: hz, r: 0.24, spur: id }; kreise.push(h); } }
    const l = hindernisse(); for (const h of kreise) { const i = l.indexOf(h), soll = !!da[h.spur]; if (soll && i < 0) l.push(h); else if (!soll && i >= 0) l.splice(i, 1); } }
  function pins() { const m = ((stand() || {}).merke || {}).lux, g = (m && m.da) || {}, liste = [...STAEDTE, ...ORTE].filter((o) => g[o[2]]); if (liste.length === zahl) return; zahl = liste.length; if (fahnen) { tisch.remove(fahnen); fahnen.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); fahnen = null; } if (!zahl) return; fahnen = new THREE.Group(); tisch.add(fahnen);
    const stab = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.003, 0.003, 0.13, 6), new THREE.MeshStandardMaterial({ color: '#f4f6f8', roughness: 0.4 }), zahl), tuch = new THREE.InstancedMesh(new THREE.ConeGeometry(0.02, 0.055, 3), new THREE.MeshStandardMaterial({ roughness: 0.6 }), zahl), M = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2)), eins = new THREE.Vector3(1, 1, 0.25), f = [new THREE.Color('#e2483d'), new THREE.Color('#ffc62e')];
    liste.forEach((o, i) => { const [a, b] = ort3(o), x = a * TISCHMASS, z = b * TISCHMASS; M.makeTranslation(x, 0.95, z); stab.setMatrixAt(i, M); M.compose(new THREE.Vector3(x + 0.03, 0.995, z), Q, eins); tuch.setMatrixAt(i, M); tuch.setColorAt(i, f[STAEDTE.includes(o) ? 0 : 1]); }); stab.castShadow = tuch.castShadow = true; fahnen.add(stab, tuch); }
  return { zeige() { moebel(); pins(); }, da, get fahnen() { return zahl; } };
}
