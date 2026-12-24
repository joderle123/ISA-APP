// 3D-Bühne für das Training: Personen im Schulhaus aufstellen, Kamera führen, Antippen. Keine Dialoge.
import * as THREE from 'three';
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), klemm = (x, a, b) => Math.max(a, Math.min(b, x));
// Aussehen für fremde Personen (frei erfunden)
export const TYPEN = [
  { g: 'm', modell: 'menschen', stil: 'Casual2', haut: '#e0b48c', haar: '#3a2a1c', oben: '#2f7f79', unten: '#39424f', schuhe: '#f2f2f2', hoehe: 1.76 },
  { g: 'f', modell: 'frauen', stil: 'Casual', haut: '#8d5a3b', haar: '#1b1410', oben: '#e9a23b', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.67 },
  { g: 'm', modell: 'menschen', stil: 'Adventurer', haut: '#6b4229', haar: '#17110d', oben: '#c8493a', unten: '#4b4038', schuhe: '#2b2b2b', hoehe: 1.8 },
  { g: 'f', modell: 'frauen', stil: 'Adventurer', haut: '#f3d2b5', haar: '#a8602c', oben: '#4f7fc4', unten: '#3a3f4b', schuhe: '#6b4e3a', hoehe: 1.64 },
  { g: 'm', modell: 'menschen', stil: 'Casual', haut: '#f0cba8', haar: '#c79a4b', oben: '#6a55b0', unten: '#8a7a5c', schuhe: '#ffffff', hoehe: 1.7 },
  { g: 'f', modell: 'frauen', stil: 'Punk', haut: '#c68e64', haar: '#2a1c14', oben: '#33363f', unten: '#22252d', schuhe: '#c0392b', hoehe: 1.7 },
  { g: 'm', modell: 'menschen', stil: 'Punk', haut: '#c68e64', haar: '#231811', oben: '#39424f', unten: '#22252d', schuhe: '#2b2b2b', hoehe: 1.74 },
  { g: 'f', modell: 'frauen', stil: 'Formal', haut: '#e0b48c', haar: '#4a3020', oben: '#3f8f5f', unten: '#39424f', schuhe: '#2b2b2b', hoehe: 1.69 },
  { g: 'm', modell: 'menschen', stil: 'Worker', haut: '#8d5a3b', haar: '#1b1410', oben: '#d9822b', unten: '#3b5fa8', schuhe: '#5a4030', hoehe: 1.78 },
  { g: 'f', modell: 'frauen', stil: 'Suit', haut: '#6b4229', haar: '#17110d', oben: '#a8456b', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.72 },
];
const LAGER = {};   // geladene Figuren wiederverwenden

export function createBuehne(K) {
  const { scene, camera, rr, steuerung, welt } = K, leute = [], weg = [], dinge = [];
  const kam = { p: new THREE.Vector3(), b: new THREE.Vector3(), zp: new THREE.Vector3(), zb: new THREE.Vector3(), f: 45, zf: 45, v: 4 };
  let zustand = null, unscharf = 0, boden = 0.06, ort = [0, 0, 0];
  const punkt = (r, v, aus = new THREE.Vector3()) => { const c = Math.cos(ort[2]), s = Math.sin(ort[2]); return aus.set(ort[0] - c * r + s * v, boden, ort[1] + s * r + c * v); };   // rechts, voraus (vom Ort aus)
  const D = {
    leute, punkt, get boden() { return boden; },
    async auf({ ort: o, leer = 12, saison = 'sommer', licht = null }) {
      ort = o; zustand = { p: steuerung.pos.clone(), yaw: steuerung.yaw, near: camera.near, fov: camera.userData.baseFov || camera.fov, licht, saison };
      const raum = welt.raumBei ? welt.raumBei(o[0], o[1]) : null; boden = raum ? 0.1 : 0.06; steuerung.kameraAus = true; steuerung.teleport(o[0], o[1], o[2]);
      if (!raum && saison) K.saison(saison); if (licht) K.licht(licht);
      const sp = K.spieler(); if (sp) weg.push(sp.group); for (const x of K.statisten()) if (x.f && Math.hypot(x.f.group.position.x - o[0], x.f.group.position.z - o[1]) < leer) weg.push(x.f.group);
      camera.near = 0.06; camera.updateProjectionMatrix();
    },
    // typ: Nummer in TYPEN, Objekt oder 'ich'
    async figur(typ, [r, v] = [0, 2], yaw = 0) {
      const d = typ === 'ich' ? K.ichDaten() : typeof typ === 'object' ? typ : TYPEN[typ % TYPEN.length], key = JSON.stringify(d); let f = (LAGER[key] || []).pop(); if (!f) f = await K.ladeFigur(d);
      const x = { f, key, d, h: d.hoehe || 1.72, geht: null, yaw: 0 }; punkt(r, v, f.group.position); f.group.rotation.y = x.yaw = ort[2] + yaw; f.pose(null); f.sitzen(false); f.redet(false); f.laecheln(0); f.blick(null); f.spiele('Idle'); f.group.visible = true; scene.add(f.group); leute.push(x);
      x.kopf = (aus = new THREE.Vector3()) => aus.copy(f.group.position).setY(boden + x.h * 0.92);
      x.dreh = (y) => { x.yaw = ort[2] + y; }; x.zu = (p) => { x.yaw = Math.atan2(p.x - f.group.position.x, p.z - f.group.position.z); };
      x.weg = () => { scene.remove(f.group); const i = leute.indexOf(x); if (i >= 0) leute.splice(i, 1); (LAGER[key] = LAGER[key] || []).push(f); };
      return x;
    },
    leeren() { for (const x of leute.slice()) x.weg(); },
    ding(g) { scene.add(g); dinge.push(g); return g; },
    kamera(p, b, { fov = 45, hart = false, v = 4, dof = 0.35 } = {}) { kam.zp.copy(p); kam.zb.copy(b); kam.zf = fov * (camera.aspect < 1 ? 1.35 : 1); kam.v = v; unscharf = dof; if (hart) { kam.p.copy(p); kam.b.copy(b); kam.f = kam.zf; setzen(); K.sicht(); } },
    // Bildschirmpunkt (CSS-Pixel) zu einem Weltpunkt
    bild(p) { _b.copy(p).project(camera); return { x: (_b.x * 0.5 + 0.5) * innerWidth, y: (-_b.y * 0.5 + 0.5) * innerHeight, vorn: _b.z < 1 }; },
    tick(dt) {
      const k = 1 - Math.exp(-kam.v * dt); kam.p.lerp(kam.zp, k); kam.b.lerp(kam.zb, k); kam.f += (kam.zf - kam.f) * k; setzen();
      for (const g of weg) g.visible = false;
      for (const x of leute) { const g = x.f.group; let d = x.yaw - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * Math.min(1, dt * 7); g.visible = !x.aus; x.f.update(dt); }
    },
    zu() {
      D.leeren(); for (const g of dinge) scene.remove(g); for (const g of weg) g.visible = true; if (!zustand) return; const z = zustand; zustand = null;
      if (z.saison) K.saison(null); if (z.licht) K.licht(null); if (rr.setDof) rr.setDof(0); camera.near = z.near; camera.fov = z.fov; camera.updateProjectionMatrix(); steuerung.teleport(z.p.x, z.p.z, z.yaw || 0); steuerung.kameraAus = false; steuerung.kamera(0.016, true); K.sicht();
    },
  };
  function setzen() { camera.position.copy(kam.p); camera.lookAt(kam.b); if (Math.abs(camera.fov - kam.f) > 0.01) { camera.fov = kam.f; camera.updateProjectionMatrix(); } if (rr.setDof) rr.setDof(unscharf, _a.copy(kam.p).distanceTo(kam.b)); }
  return D;
}
export { klemm };
