// Fasst die vielen kleinen, unbewegten Teile eines Modells zu wenigen Netzen zusammen (Farbe je Ecke statt je Material): spart Zeichenaufrufe auf dem iPad.
// Teile mit Bild, Namen, Leuchten oder eigener Bewegung bleiben, wie sie sind.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export function buendle(g) {
  if (!g || !g.isObject3D) return g;
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), T = new Map(), M = new THREE.Matrix4();
  g.traverse((o) => { const m = o.material; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.name || !o.visible || Array.isArray(m) || m.map || m.vertexColors || m.normalMap || (m.emissive && m.emissive.getHex()) || (o.userData && Object.keys(o.userData).length) || o.children.length || Object.prototype.hasOwnProperty.call(o, 'onBeforeRender') || !o.geometry.attributes.normal) return;
    const key = [m.type, m.roughness, m.metalness, m.opacity, m.transparent, m.side, m.depthWrite, m.flatShading, o.castShadow, o.receiveShadow].join('|'); if (!T.has(key)) T.set(key, []); T.get(key).push(o); });
  for (const l of T.values()) { if (l.length < 2) continue;
    const geos = l.map((o) => { const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const n of Object.keys(q.attributes)) if (n !== 'position' && n !== 'normal') q.deleteAttribute(n); q.morphAttributes = {}; q.applyMatrix4(M.multiplyMatrices(inv, o.matrixWorld)); const n = q.attributes.position.count, f = new Float32Array(n * 3), c = o.material.color; for (let i = 0; i < n; i++) { f[i * 3] = c.r; f[i * 3 + 1] = c.g; f[i * 3 + 2] = c.b; } q.setAttribute('color', new THREE.BufferAttribute(f, 3)); return q; });
    const alles = mergeGeometries(geos, false); if (!alles) continue; const mat = l[0].material.clone(); mat.color.set('#ffffff'); mat.vertexColors = true; const neu = new THREE.Mesh(alles, mat); neu.castShadow = l[0].castShadow; neu.receiveShadow = l[0].receiveShadow; l.forEach((o) => o.parent.remove(o)); g.add(neu); }
  return g;
}
