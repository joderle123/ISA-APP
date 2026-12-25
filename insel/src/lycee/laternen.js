// 🏮 Laternen im Hof (25.12.2026): Für jedes Kompass-Kapitel, jedes Prüfungs-Training, jede Lektion und jedes Blatt hängt eine
// farbige Laterne über dem Schulhof. Sie kommt von selbst, kostet nichts und bleibt. Abends leuchtet, was man schon kann.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { wucht } from './wucht.js';

export const LATERNEN_ARTEN = [['kompass', '#b06cff', 'Kompass'], ['deutsch', '#3f97ff', 'Deutsch'], ['mathe', '#ffb526', 'Mathe'], ['francais', '#35c77d', 'Français']];
// Reihenfolge der Seile: zuerst über dem Weg vor dem Eingang (dieselben Seile wie die Lichterketten in abend.js)
const SEILE = [[[-6, 5.35, 16.5], [-6, 5.35, 32.5], 0.9], [[-6, 5.35, 16.5], [12, 5.35, 14], 0.9], [[-24, 5.35, 14], [-6, 5.35, 16.5], 0.9], [[-6, 5.4, 16.5], [-4.2, 4, -0.5], 1.1], [[12, 5.4, 14], [14, 4.2, -1.5], 1], [[-24, 5.4, 14], [-20, 4.2, -1.5], 1]];
export const PLAETZE = SEILE.flatMap(([a, b, bauch]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m = Math.floor(l / 0.95), aus = []; for (let i = 1; i < m; i++) { const t = i / m; aus.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(Math.PI * t) * bauch - 0.36, a[2] + (b[2] - a[2]) * t]); }
  return aus.map((p, i) => [p, Math.abs(i - (aus.length - 1) / 2)]).sort((x, y) => x[1] - y[1]).map((x) => x[0]); });   // je Seil von der Mitte nach außen

// Was hat die Person schon gelernt? Liste { id, art } – nur zählen, nichts speichern
export function gelernt(S) {
  const aus = [], M = (S && S.merke) || {}, fachAus = (id) => (/mat|^ma/i.test(id) ? 'mathe' : /fra|^fr/i.test(id) ? 'francais' : 'deutsch');
  for (const c of Object.keys((M.km && M.km.fertig) || {})) aus.push({ id: c, art: /^KP/.test(c) ? 'kompass' : /-MA/.test(c) ? 'mathe' : /-FR/.test(c) ? 'francais' : 'deutsch' });
  for (const [id, l] of Object.entries((S && S.lektionen) || {})) aus.push({ id: 'l:' + id, art: fachAus(l.fach || id) });
  for (const id of Object.keys((S && S.blaetter) || {})) aus.push({ id: 'b:' + id, art: 'deutsch' });
  if (S && S.mathe) for (const id of Object.keys(S.mathe.stand || {})) aus.push({ id: 'm:' + id, art: 'mathe' });
  for (const [f, x] of Object.entries((S && S.fach) || {})) for (const id of Object.keys(x.stand || {})) aus.push({ id: f + ':' + id, art: fachAus(f) });
  return aus;
}

export function createLaternen({ scene, zustand, ui, ton, ABEND, steuerung, camera, drinnen }) {
  const farbig = (g, f) => { const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count; q.deleteAttribute('uv'); q.setAttribute('aF', new THREE.Float32BufferAttribute(new Float32Array(n).fill(f), 1)); return q; };
  const ball = new THREE.SphereGeometry(0.27, 16, 12); { const p = ball.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + 0.045 * Math.cos(y * 46); p.setXYZ(i, p.getX(i) * k, y * 0.9, p.getZ(i) * k); } ball.computeVertexNormals(); }
  const deckel = new THREE.CylinderGeometry(0.1, 0.1, 0.06, 12); deckel.translate(0, 0.25, 0); const fuss = deckel.clone(); fuss.translate(0, -0.5, 0); const faden = new THREE.CylinderGeometry(0.012, 0.012, 0.13, 5); faden.translate(0, 0.34, 0);
  const geo = mergeGeometries([farbig(ball, 1), farbig(deckel, 0), farbig(fuss, 0), farbig(faden, 0)]);
  const uG = { value: 0 }, mat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  mat.onBeforeCompile = (s) => { s.uniforms.uG = uG; s.vertexShader = 'attribute float aF; varying float vF;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = aF;');
    s.fragmentShader = 'uniform float uG; varying float vF;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec3 lF = diffuseColor.rgb; diffuseColor.rgb = mix(vec3(0.16, 0.13, 0.12), lF, vF);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += lF * vF * (0.12 + (0.28 + 0.62 * pow(abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.6)) * uG);'); };
  const m = new THREE.InstancedMesh(geo, mat, PLAETZE.length); m.count = 0; m.frustumCulled = false; m.name = 'laternen'; m.castShadow = false; m.userData.immer = true; scene.add(m);
  const o = new THREE.Object3D(), f = new THREE.Color(); let n = -1, zeit = 0, pruef = 0, neu = [], wind = 0;
  const setz = (i, gr = 1, dz = 0) => { const p = PLAETZE[i]; gr *= Math.max(1e-4, Math.min(1, (Math.hypot(p[0] - camera.position.x, p[1] - camera.position.y, p[2] - camera.position.z) - 1.4) / 3)); o.position.set(p[0], p[1] + dz, p[2]); o.rotation.set(Math.sin(zeit * 1.3 + i * 1.7) * 0.07, i, Math.cos(zeit * 1.1 + i * 2.3) * 0.07); o.scale.setScalar(gr); o.updateMatrix(); m.setMatrixAt(i, o.matrix); };
  function abgleich() {
    const S = zustand(); if (!S) return; const l = gelernt(S), z = Math.min(PLAETZE.length, l.length); if (z === n) return;
    // feste Reihenfolge: wer schon hängt, bleibt am Platz (S.merke.laternen = Liste der ids)
    const M = S.merke, alt = Array.isArray(M.laternen) ? M.laternen : null, da = new Map(l.map((x) => [x.id, x])); const liste = (alt || []).filter((id) => da.has(id)); for (const x of l) if (!liste.includes(x.id)) liste.push(x.id);
    M.laternen = liste.slice(0, PLAETZE.length); const vorher = alt ? alt.length : z;
    M.laternen.forEach((id, i) => { f.set(LATERNEN_ARTEN.find((a) => a[0] === da.get(id).art)[1]); m.setColorAt(i, f); if (i >= vorher) neu.push({ i }); });
    n = M.laternen.length; m.count = n; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
  return {
    get zahl() { return Math.max(0, n); }, neue: () => neu, abgleich,
    je: () => { const l = gelernt(zustand()); return LATERNEN_ARTEN.map(([id, farbe, name]) => ({ id, farbe, name, n: l.filter((x) => x.art === id).length })); },
    tick(dt) {
      zeit += dt; if ((pruef -= dt) <= 0) { pruef = 1.5; abgleich(); } uG.value = ABEND.value; if (n <= 0) { m.visible = false; return; }
      const p = steuerung.pos, nah = p.z > -8 && p.z < 60; m.visible = nah; if (!nah) return;
      // neue Laternen warten, bis man auf dem Hof steht – dann steigen sie nacheinander auf
      if (neu.length && !drinnen(p.x, p.z)) {
        for (const x of neu) { const v = x.w = (x.w === undefined ? -(neu.indexOf(x) * 0.45) - 0.8 : x.w + dt); if (v >= 0 && !x.los) { x.los = true; ton('pling'); if (x === neu[neu.length - 1]) ui.toast('<b>🏮 ' + (neu.length > 1 ? neu.length + ' neue Laternen' : 'Eine neue Laterne') + '</b><span>Für jedes Kapitel und jede Lektion, die du schaffst, hängt eine im Hof.</span>'); }
          if (v >= 1.1 && !x.da) { x.da = true; const q = PLAETZE[x.i]; o.position.set(q[0], q[1], q[2]); wucht.treffer(o.position, 0.28, { farbe: '#ffe9b0', n: 16, stern: true, ton: false }); } }
        if (neu.every((x) => x.da)) neu = []; }
      if ((wind += dt) > 0.033) { wind = 0; for (let i = 0; i < n; i++) { const x = neu.find((q) => q.i === i); if (!x) setz(i); else { const u = Math.max(0, Math.min(1, (x.w === undefined ? -1 : x.w) / 1.1)), e = 1 - (1 - u) ** 3; setz(i, u <= 0 ? 1e-4 : 0.4 + 0.6 * e, -3.6 * (1 - e)); } } m.instanceMatrix.needsUpdate = true; }
    },
  };
}
