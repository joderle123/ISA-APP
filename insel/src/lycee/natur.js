// Annexe Junglinster – Natur: gemalte Bäume, Büsche, Blumen, Gras und Steine aus dem
// Quaternius „Stylized Nature MegaKit“ (CC0, modelle/natur.glb, Werkzeug tools/lycee/natur-pack.py).
// Die Modelle tragen echte Blatt-Texturen (Alpha-Maske). Jede Sorte wird als InstancedMesh gezeichnet:
// wenige Draw-Calls, auch bei hundert Bäumen. Laub wiegt sich im Wind (Vertex-Shader, Phase je Baum).
// welt.plaetze mit m: 'natur/<Modell>' werden hier aufgestellt (requisiten.js überspringt sie).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RINDE, LAUBSCHNEE, SCHNEE, detailTextur } from './oberflaeche.js';
import naturBin from './modelle/natur.glb';

const puffer = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);

// Wind: je höher über dem Boden des Modells, desto mehr Bewegung; Phase aus der Position des Baums
const WIND = (staerke) => (vs) => vs.replace('void main() {', 'uniform float uWind;\nvarying float vStamm;\nvoid main() {').replace('#include <begin_vertex>', `#include <begin_vertex>
    vStamm = 0.4;
    #ifdef USE_INSTANCING
      vStamm = fract(sin(dot(floor(instanceMatrix[3].xz * 2.0), vec2(12.9898, 78.233))) * 43758.5453);
    #endif
    float nwH = max(position.y - 0.4, 0.0);
    float nwP = position.x * 0.5 + position.z * 0.4;
    #ifdef USE_INSTANCING
      nwP += instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.29;
    #endif
    float nwS = sin(uWind * 1.05 + nwP) * 0.6 + sin(uWind * 2.2 + nwP * 1.7) * 0.4;
    transformed.x += nwS * ${staerke.toFixed(3)} * nwH;
    transformed.z += cos(uWind * 0.85 + nwP) * ${(staerke * 0.6).toFixed(3)} * nwH;`);

export async function baueNatur({ welt, scene, veil, windZeit, wenig = false }) {
  const plaetze = welt.plaetze.filter((p) => p.m && p.m.startsWith('natur/'));
  if (!plaetze.length) return null;
  const gltf = await new Promise((ok, nein) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(puffer(naturBin), '', ok, nein));
  gltf.scene.updateMatrixWorld(true);
  // Modell → [{ geo, mat }] (eine Primitive je Material) und Höhe
  const modelle = {};
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    let k = o; while (k && !((k.userData && k.userData.name) || '').startsWith('natur/')) k = k.parent;
    if (!k) return;
    const name = k.userData.name;
    const m = modelle[name] || (modelle[name] = { teile: [], box: new THREE.Box3() });
    const g = o.geometry.clone();
    // gepackte Ganzzahlen zuerst in Kommazahlen umrechnen (sonst läuft es beim Vergrößern über)
    for (const [k, at] of Object.entries(g.attributes)) { if (at.array instanceof Float32Array && !at.isInterleavedBufferAttribute) continue; const w = at.itemSize, f = new Float32Array(at.count * w); for (let i = 0; i < at.count; i++) for (let c = 0; c < w; c++) f[i * w + c] = at.getComponent(i, c); g.setAttribute(k, new THREE.BufferAttribute(f, w)); }
    g.applyMatrix4(o.matrixWorld);
    g.computeBoundingBox(); m.box.union(g.boundingBox);
    m.teile.push({ geo: g, quelle: o.material });
  });
  // Materialien: Lambert mit Textur und Alpha-Maske, Toon-Rampe der Welt; Laub, Gras, Blumen mit Wind
  const matCache = new Map(), laubMats = [];   // laubMats: für Jahreszeiten (Herbstfarben, Frost)
  const material = (q, modell) => {
    const art = /Leaves|Leaf|Flowers|Grass/.test(q.name) ? 'laub' : 'fest';
    const baum = /Tree|Pine/.test(modell);
    const key = q.name + '|' + art + '|' + (baum ? 'b' : 'k');
    if (matCache.has(key)) return matCache.get(key);
    const m = new THREE.MeshLambertMaterial({ map: q.map || null, color: q.color ? q.color.clone() : 0xffffff, alphaTest: q.alphaTest || 0, side: q.alphaTest ? THREE.DoubleSide : THREE.FrontSide });
    if (m.map) { m.map.colorSpace = THREE.SRGBColorSpace; m.map.anisotropy = 4; }
    const herbst = { value: 0 }, wind = art === 'laub' ? WIND(baum ? 0.022 : 0.05) : null;
    veil.patch(m, { key: 'natur-' + key, ramp: art === 'laub' ? 'laub' : 'props', uniforms: wind ? { uWind: windZeit, uDetail: { value: detailTextur() }, uSchnee: SCHNEE, uHerbst: herbst } : baum ? { uDetail: { value: detailTextur() }, uSchnee: SCHNEE } : undefined, vertex: wind || undefined, fragment: wind ? LAUBSCHNEE : baum ? RINDE : undefined });
    matCache.set(key, m);
    if (art === 'laub') laubMats.push({ m, name: q.name + ' ' + modell, herbst, baum, nadel: /Pine/i.test(q.name + ' ' + modell), blume: /Flower/i.test(q.name + ' ' + modell), farbe: m.color.clone() });
    return m;
  };
  // Plätze je Modell sammeln, dünnere Bodendecker bei wenig Leistung
  const jeModell = {};
  plaetze.forEach((p, i) => {
    if (wenig && /Grass|Clover|Flower_3|Fern|Plant_1|Mushroom/.test(p.m) && i % 2) return;
    (jeModell[p.m] = jeModell[p.m] || []).push(p);
  });
  // Baumkronen: Normalen zeigen von der Kronenmitte nach außen – die Krone wirkt wie ein weicher, runder Ballen statt wie Pappe
  for (const [name, mod] of Object.entries(modelle)) {
    if (!/Tree|Pine|Bush/.test(name)) continue;
    for (const t of mod.teile) {
      if (!/Leaves|Leaf|Flowers/.test(t.quelle.name)) continue;
      const p = t.geo.attributes.position, n = t.geo.attributes.normal; if (!n) continue;
      t.geo.computeBoundingBox(); const b = t.geo.boundingBox, c = b.getCenter(new THREE.Vector3()), h = b.max.y - b.min.y, nadel = /Pine/.test(name), v = new THREE.Vector3(), a = new THREE.Vector3(), tief = new Float32Array(p.count);
      const R = Math.max(b.max.x - b.min.x, b.max.z - b.min.z, 0.01) / 2;
      for (let i = 0; i < p.count; i++) {
        a.fromBufferAttribute(p, i); v.subVectors(a, c); if (nadel) v.y = Math.hypot(v.x, v.z) * 0.55; else v.y = v.y * 0.9 + h * 0.1; v.normalize();
        n.setXYZ(i, ...v.lerp(a.fromBufferAttribute(n, i), 0.18).normalize().toArray());
        a.fromBufferAttribute(p, i).sub(c); tief[i] = Math.min(1, Math.hypot(a.x / R, (a.y / h) * 2, a.z / R));   // 0 innen (dunkel) … 1 außen
      }
      t.geo.setAttribute('aLeaf', new THREE.BufferAttribute(tief, 1)); n.needsUpdate = true;
    }
  }
  const lochT = { onBeforeCompile: (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLo;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 lo = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nlo = instanceMatrix * lo;\n#endif\nvLo = lo.xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLo;\nfloat loH(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }').replace('void main() {', 'void main() {\n  { vec3 q = vLo * 2.6, k = floor(q), f = fract(q) - 0.5; if (length(f) < 0.72 && loH(k) > 0.5) discard; }'); } };
  const schattenM = (m) => { const d = new THREE.MeshDepthMaterial({ map: m.map, alphaTest: Math.max(m.alphaTest, 0.3), side: THREE.DoubleSide }); d.onBeforeCompile = lochT.onBeforeCompile; d.customProgramCacheKey = () => 'laubschatten'; return d; };   // Sonnenflecken unter den Bäumen
  const gruppe = new THREE.Group(); gruppe.name = 'natur';
  const fehlt = [], zellen = [];   // zellen: { m: InstancedMesh, x, z, r, klein } – für Sichtbarkeit nach Entfernung
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), T = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const ZELLE = 36;   // Instanzen je 36-m-Feld: so greift das Wegschneiden außerhalb des Bildes (auch beim Schatten)
  for (const [name, alle] of Object.entries(jeModell)) {
    const mod = modelle[name];
    if (!mod) { fehlt.push(name); continue; }
    const hoehe = Math.max(mod.box.max.y - mod.box.min.y, 0.01), breite = Math.max(mod.box.max.x - mod.box.min.x, mod.box.max.z - mod.box.min.z, 0.01);
    const baum = /Tree|Pine/.test(name), klein = /Grass|Clover|Flower|Fern|Plant_1|Mushroom/.test(name) && !/Bush/.test(name);
    const felder = new Map();
    for (const p of alle) { const k = Math.floor(p.x / ZELLE) + ':' + Math.floor(p.z / ZELLE); if (!felder.has(k)) felder.set(k, []); felder.get(k).push(p); }
    for (const liste of felder.values()) {
      for (const t of mod.teile) {
        const im = new THREE.InstancedMesh(t.geo, material(t.quelle, name), liste.length);
        let sx = 0, sz = 0;
        liste.forEach((p, i) => {
          const k = p.s ? p.s / breite : (p.h ? p.h / hoehe : 1);
          T.set(p.x, (p.y || 0) + 0.04, p.z); Q.setFromAxisAngle(Y, p.rot || 0); S.set(k, k * (p.streck || 1), k);
          im.setMatrixAt(i, M.compose(T, Q, S)); sx += p.x; sz += p.z;
        });
        im.instanceMatrix.needsUpdate = true;
        im.castShadow = baum || /Bush|Rock/.test(name); im.receiveShadow = true;
        if (baum && t.geo.attributes.aLeaf) im.customDepthMaterial = t.schatten || (t.schatten = schattenM(im.material));
        im.computeBoundingSphere();
        im.name = name;
        gruppe.add(im);
        zellen.push({ m: im, x: sx / liste.length, z: sz / liste.length, klein, baum });
      }
    }
    // Kollision: Stamm (Zahl = halbe Breite) oder Grundriss
    for (const p of alle) {
      if (typeof p.fest === 'number') welt.kasten.push({ x0: p.x - p.fest, x1: p.x + p.fest, z0: p.z - p.fest, z1: p.z + p.fest, y0: 0, y1: 3 });
      else if (p.fest === true) { const k = p.h ? p.h / hoehe : 1, r = breite * k * 0.35; welt.kasten.push({ x0: p.x - r, x1: p.x + r, z0: p.z - r, z1: p.z + r, y0: 0, y1: 1.2 }); }
    }
  }
  scene.add(gruppe);
  if (fehlt.length) console.warn('Natur: Modelle fehlen', fehlt);
  // Sichtweite: Gras und Blumen nur in der Nähe, Bäume weiter; drinnen nur, was durch die Fenster zu sehen ist (nah)
  let tz = 0;
  function sicht(kamera, drinnen) {
    if ((tz = (tz + 1) % 10) !== 0) return;   // alle zehn Bilder reicht
    const cx = kamera.position.x, cz = kamera.position.z;
    for (const z of zellen) {
      const d = Math.hypot(z.x - cx, z.z - cz);
      z.m.visible = z.klein ? d < (drinnen ? 0 : wenig ? 40 : 60) : d < (drinnen ? 45 : z.baum ? (wenig ? 180 : 260) : (wenig ? 85 : 120));
    }
  }
  // Jahreszeit: 'herbst' (warme Blätter), 'winter' (Frost: blasser, heller, Nadelbäume bleiben grün), sonst wie gemalt
  function saison(art) {
    for (const x of laubMats) {
      x.m.color.copy(x.farbe); x.m.visible = true; x.herbst.value = art === 'herbst' && !x.nadel && !x.blume && !/Grass|Clover|Fern/i.test(x.name) ? (x.baum ? 0.94 : 0.55) : 0;
      if (x.m.emissive) x.m.emissive.setRGB(0, 0, 0);
      if (art === 'winter' && x.baum && !x.nadel && !x.blume && !wenig) { x.herbst.value = -1; x.m.needsUpdate = true; continue; }   // Laubbäume: Geäst mit Schnee statt nackter Stämme
      if (art === 'winter' && ((x.baum && !x.nadel) || x.blume)) { x.m.visible = false; x.m.needsUpdate = true; continue; }   // Dezember: Laubbäume kahl, keine Blumen (Jugend-Kritik: „Laub im Schnee“)
      if (art === 'herbst' && !x.nadel && !x.baum && !x.herbst.value) x.m.color.multiply(new THREE.Color(0xf2d49a));
      if (art === 'winter') {
        if (x.nadel) { if (x.m.emissive) x.m.emissive.setRGB(0.09, 0.1, 0.12); }
        else { x.m.color.set(0xa9bfa4); if (x.m.emissive) x.m.emissive.setRGB(0.02, 0.03, 0.03); }
      }
      x.m.needsUpdate = true;
    }
  }
  return { gruppe, anzahl: plaetze.length, sicht, saison };
}
