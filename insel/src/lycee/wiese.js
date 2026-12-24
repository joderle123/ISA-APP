// Annexe Junglinster – Wiese aus einzelnen Halmen (Grafik-Runde 24.12.2026). Ein Feld aus Halm-Büscheln wandert mit der Kamera mit
// (die Grafikkarte rechnet die Plätze aus, nichts wird nachgeladen). Wo Wege, Gebäude und Plätze liegen, sagt eine Karte, die beim
// Start einmal von oben aufgenommen wird. Halme wiegen sich im Wind und weichen den Füßen aus. Auf „niedrig“ und im Schnee aus.
import * as THREE from 'three';
import { bodenLicht, WOLKEN, WOLKEN_GLSL, GRAS_GLSL } from './texturen.js';

const X0 = -110, Z0 = -120, BX = 220, BZ = 200, S = 30;

export function wieseKarte(renderer, gruppe, scene) {
  const W = 880, H = 800, rt = new THREE.WebGLRenderTarget(W, H, { depthBuffer: true, generateMipmaps: false });
  const s = new THREE.Scene(); s.background = new THREE.Color(1, 0, 0);
  s.overrideMaterial = new THREE.ShaderMaterial({ vertexShader: `varying float vY; void main() { vec4 p = vec4(position, 1.0);
    #ifdef USE_INSTANCING
      p = instanceMatrix * p;
    #endif
    p = modelMatrix * p; vY = p.y; gl_Position = projectionMatrix * viewMatrix * p; }`, fragmentShader: 'varying float vY; void main() { gl_FragColor = vec4(step(0.012, vY), 0.0, 0.0, 1.0); }' });
  const cam = new THREE.OrthographicCamera(-BX / 2, BX / 2, BZ / 2, -BZ / 2, 0, 1); cam.position.set(X0 + BX / 2, 0.42, Z0 + BZ / 2); cam.up.set(0, 0, -1); cam.lookAt(X0 + BX / 2, 0, Z0 + BZ / 2);
  const alt = renderer.getRenderTarget(), schatten = renderer.shadowMap.autoUpdate, px = new Uint8Array(W * H * 4); renderer.shadowMap.autoUpdate = false;
  s.add(gruppe); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(s, cam); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); renderer.setRenderTarget(alt); scene.add(gruppe);
  renderer.shadowMap.autoUpdate = schatten; rt.dispose(); s.overrideMaterial.dispose();
  const roh = new Uint8Array(W * H), d = new Uint8Array(W * H); let n = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) roh[(H - 1 - y) * W + x] = px[(y * W + x) * 4] < 128 ? 255 : 0;   // Zeile 0 = Norden
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; let m = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) m += roh[i + b * W + a]; d[i] = m / 9; if (d[i] > 200) n++; }
  const t = new THREE.DataTexture(d, W, H, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;

  return { tex: t, d, W, H, anteil: n / d.length };
}

export function createWiese({ scene, karte, rasenTex, zahl = 9000 }) {
  const g = new THREE.InstancedBufferGeometry(), pos = [], hoch = [], idx = [];
  for (const [bx, bz, a, l] of [[0, 0, 0.3, 1], [0.045, 0.03, 2.3, 0.8], [-0.035, 0.045, 4.2, 0.9], [0.01, -0.05, 5.4, 0.7]]) {   // vier Halme je Büschel, jeder biegt sich nach außen
    const o = pos.length / 3, c = Math.cos(a), s = Math.sin(a);
    for (const [q, h] of [[-1, 0], [1, 0], [-0.72, 0.5], [0.72, 0.5], [0, 1]]) { const w = q * 0.011, b = h * h * 0.42 * l; pos.push(bx + c * w - s * b * 0.2, h * l, bz + s * w + c * b * 0.2); hoch.push(h); }
    idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aHoch', new THREE.Float32BufferAttribute(hoch, 1)); g.setIndex(idx);
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(hoch.length).fill([0, 1, 0]).flat(), 3));
  const ort = new Float32Array(zahl * 3); let z = 90001; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; }; for (let i = 0; i < ort.length; i++) ort[i] = rnd();
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 9999);   // zählt für die Weitsicht als „immer zeichnen“
  g.setAttribute('aOrt', new THREE.InstancedBufferAttribute(ort, 3)); g.instanceCount = zahl;
  const U = { uMitte: { value: new THREE.Vector2() }, uKarte: { value: karte.tex }, uRasen: { value: rasenTex }, uFuss: { value: new THREE.Vector3(0, -9, 0) }, uWehen: { value: 0 }, uWolken: WOLKEN };
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aOrt; attribute float aHoch; uniform vec2 uMitte; uniform sampler2D uKarte; uniform vec3 uFuss; uniform float uWehen; varying vec2 vGr; varying float vH; varying float vZ;`)
      .replace('#include <begin_vertex>', `
  vec2 w = uMitte + mod(aOrt.xy * ${S.toFixed(1)} - uMitte + ${(S / 2).toFixed(1)}, ${S.toFixed(1)}) - ${(S / 2).toFixed(1)};
  float zf = aOrt.z, a = zf * 40.0, rand = 1.0 - smoothstep(${(S * 0.36).toFixed(2)}, ${(S * 0.49).toFixed(2)}, length(w - uMitte));
  float m = smoothstep(0.35, 0.95, texture2D(uKarte, (w - vec2(${X0.toFixed(1)}, ${Z0.toFixed(1)})) / vec2(${BX.toFixed(1)}, ${BZ.toFixed(1)})).r) * rand;
  float fleck = sin(w.x * 0.9 + sin(w.y * 0.7) * 1.7) * sin(w.y * 0.8 + 1.3) * 0.5 + 0.5;
  float hoehe = (0.055 + 0.075 * fract(zf * 7.3) + 0.06 * fleck) * m;
  vec3 q = position; q.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * q.xz; q.xz *= 0.8 + 0.7 * fract(zf * 3.7); q.y *= hoehe;
  float dist = distance(vec3(w.x, 0.0, w.y), cameraPosition); q.xz *= 1.0 + min(dist * 0.07, 1.4) * 0.55;
  float boe = sin(uWehen * 1.3 + w.x * 0.35 + w.y * 0.22) * 0.6 + sin(uWehen * 3.1 + w.x * 1.1 - w.y * 0.8 + zf * 5.0) * 0.4;
  q.x += boe * aHoch * aHoch * hoehe * 0.42; q.z += boe * aHoch * aHoch * hoehe * 0.2;
  vec2 f = w - uFuss.xz; float fd = exp(-dot(f, f) * 7.0); q.xz += normalize(f + 0.001) * fd * aHoch * 0.13; q.y *= 1.0 - 0.72 * fd;
  vec3 transformed = m < 0.02 ? vec3(w.x, -5.0, w.y) : vec3(w.x + q.x, 0.004 + q.y, w.y + q.z);
  vGr = w; vH = aHoch; vZ = zf;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGr; varying float vH; varying float vZ; uniform sampler2D uRasen; uniform float uWolken;' + WOLKEN_GLSL + GRAS_GLSL)
      .replace('#include <color_fragment>', `diffuseColor.rgb = grasFarbe(texture2D(uRasen, vec2(vGr.x - ${X0.toFixed(1)}, ${(Z0 + BZ).toFixed(1)} - vGr.y) / 6.0, 2.5).rgb, vGr) * wolke(vGr);
  diffuseColor.rgb *= mix(0.55, 1.3, vH) * (0.86 + 0.28 * fract(vZ * 11.7)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.35, 1.12, 0.6), step(0.86, fract(vZ * 5.3)) * vH);`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); vec3 nonPerturbedNormal = normal;');
  };
  m.customProgramCacheKey = () => 'wiese'; bodenLicht(m);
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.castShadow = false; mesh.name = 'wiese'; mesh.visible = false; scene.add(mesh);
  const V = new THREE.Vector3();
  const rasenNah = (x, z) => { for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const i = Math.round((x + a * 7 - X0) * 4), j = Math.round((z + b * 7 - Z0) * 4); if (i > 0 && j > 0 && i < karte.W && j < karte.H && karte.d[j * karte.W + i] > 200) return true; } return false; };
  let uhr = 0;
  return { mesh, tick(dt, { camera, fuss, an }) {
    if (!an) { mesh.visible = false; return; }
    camera.getWorldDirection(V); const l = Math.hypot(V.x, V.z) || 1; U.uMitte.value.set(camera.position.x + V.x / l * S * 0.4, camera.position.z + V.z / l * S * 0.4);
    U.uWehen.value += dt; if (fuss) U.uFuss.value.copy(fuss);
    if ((uhr -= dt) <= 0) { uhr = 0.25; mesh.visible = camera.position.y < 14 && rasenNah(U.uMitte.value.x, U.uMitte.value.y); }
  } };
}
