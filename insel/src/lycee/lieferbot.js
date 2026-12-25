// Kleiner Lieferroboter in Halle und Gang: fährt, sobald im Roboter-Labor vier Lager gelöst sind. Hält an, wenn jemand im Weg steht.
import * as THREE from 'three';
const WEG = [[0.3, -3.6], [0.3, -15.5], [-13.5, -15.5], [0.3, -15.5], [12.5, -15.5], [0.3, -15.5]];

export function createLieferbot(scene) {
  const g = new THREE.Group(), M = (c, r = 0.45, e = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, emissive: e || '#000000', emissiveIntensity: e ? 1.2 : 0 });
  const dazu = (geo, mat, x, y, z, eltern = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; eltern.add(m); return m; };
  const rad = new THREE.CylinderGeometry(0.11, 0.11, 0.08, 18); rad.rotateZ(Math.PI / 2); for (const s of [-1, 1]) dazu(rad, M('#20273a', 0.8), s * 0.25, 0.11, -0.02);
  dazu(new THREE.CylinderGeometry(0.24, 0.27, 0.5, 28), M('#eef3fb'), 0, 0.37, 0); dazu(new THREE.CylinderGeometry(0.25, 0.25, 0.035, 28), M('#35c98f'), 0, 0.635, 0); dazu(new THREE.CylinderGeometry(0.275, 0.275, 0.05, 28), M('#35c98f'), 0, 0.16, 0);
  dazu(new THREE.BoxGeometry(0.3, 0.17, 0.05), M('#1b2440', 0.2), 0, 0.46, 0.225); const augen = [-1, 1].map((s) => { const a = dazu(new THREE.BoxGeometry(0.04, 0.06, 0.02), M('#7ff0ff', 0.4, '#58dff2'), s * 0.065, 0.47, 0.252); a.castShadow = false; return a; });
  const paket = new THREE.Group(); g.add(paket); dazu(new THREE.BoxGeometry(0.32, 0.24, 0.3), M('#d9a05c', 0.85), 0, 0.775, 0, paket); dazu(new THREE.BoxGeometry(0.325, 0.243, 0.06), M('#f3dcae', 0.8), 0, 0.776, 0, paket);
  { const s = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), new THREE.MeshBasicMaterial({ color: '#101828', transparent: true, opacity: 0.22, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); s.rotation.x = -Math.PI / 2; s.position.y = 0.012; g.add(s); }
  g.userData.immer = true; g.visible = false; scene.add(g); g.position.set(WEG[0][0], 0.1, WEG[0][1]);
  let ziel = 1, w = Math.PI, pause = 1, tempo = 0, t = 0, gegruesst = 0;
  return { gruppe: g, get tempo() { return tempo; },
    update(dt, an, wer, leute, gruss) {
      g.visible = an; if (!an) return; t += dt; const p = g.position, z = WEG[ziel], dx = z[0] - p.x, dz = z[1] - p.z, d = Math.hypot(dx, dz); let soll = 1.1;
      const vorn = (x, y, r) => { const a = x - p.x, b = y - p.z, l = Math.hypot(a, b); return l < r && (l < 0.45 || (a * Math.sin(w) + b * Math.cos(w)) / l > 0.45); };
      if (vorn(wer.x, wer.z, 1.25)) { soll = 0; if (t - gegruesst > 9) { gegruesst = t; gruss(g); } } else for (const h of leute) if (vorn(h.x, h.z, 0.95)) { soll = Math.min(soll, 0.35); break; }
      if (pause > 0) { pause -= dt; soll = 0; if (pause <= 0) paket.visible = !paket.visible; }
      if (d < 0.12) { ziel = (ziel + 1) % WEG.length; if (ziel === 1 || ziel === 3 || ziel === 5) pause = 2.2; return; }
      let q = Math.atan2(dx, dz) - w; while (q > Math.PI) q -= 2 * Math.PI; while (q < -Math.PI) q += 2 * Math.PI; w += Math.max(-2.6 * dt, Math.min(2.6 * dt, q)); if (Math.abs(q) > 0.35) soll = 0;
      tempo += (soll - tempo) * Math.min(1, dt * 4); const s = Math.min(d, tempo * dt); p.x += dx / d * s; p.z += dz / d * s; g.rotation.set(tempo * 0.03, w, 0); const zu = Math.sin(t * 1.7) > 0.985 ? 0.12 : 1; for (const a of augen) a.scale.y = zu;
    } };
}
