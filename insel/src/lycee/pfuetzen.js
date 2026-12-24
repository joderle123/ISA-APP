// Pfützen im Frühling (Kapitel 7–8) und an Regentagen auf dem Schulhof: wer hindurchrennt, lässt es spritzen –
// Tropfen fliegen, ein Ring läuft übers Wasser, es macht „platsch“. Zählt für die Frühlings-Wochenaufgabe.
import * as THREE from 'three';
import { detailTextur, HIMMEL, SONNE_INNEN, ABEND } from './oberflaeche.js';

export const PFUETZEN = [[-2, 14.6, 1.1, 0.7], [2.6, 22.6, 0.9, 0.6], [-19.4, 25.2, 1.2, 0.8], [-24, 15.4, 0.8, 0.6], [11.2, 9.6, 1.0, 0.65]];
const N = 36;

export function createPfuetzen({ scene, steuerung, tex = null, ton = () => {}, onPlatsch = () => {} }) {
  // Wasserspiegel: Himmel und Wolken, unten am Rand die helle Hausfassade; der Rand ist ausgefranst und nass
  const wasser = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uDetail: { value: detailTextur() }, uO: HIMMEL.oben, uU: HIMMEL.unten, uSonneI: SONNE_INNEN, uZeit: { value: 0 }, uAbend: ABEND },
    vertexShader: 'varying vec3 vW; varying vec2 vU; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vU = position.xy; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D uDetail; uniform vec3 uO; uniform vec3 uU; uniform vec4 uSonneI; uniform float uZeit; uniform float uAbend; varying vec3 vW; varying vec2 vU;
    void main() {
      float n = texture2D(uDetail, vW.xz * 0.35).r, n2 = texture2D(uDetail, vW.xz * 1.3).r, r = length(vU) + (n - 0.5) * 0.9 + (n2 - 0.5) * 0.22;
      float w = 1.0 - smoothstep(0.66, 0.69, r), nass = 1.0 - smoothstep(0.66, 0.98, r); if (nass < 0.01) discard;
      vec3 V = normalize(vW - cameraPosition); vec2 k = vec2(texture2D(uDetail, vW.xz * 0.7 + uZeit * 0.02).r, texture2D(uDetail, vW.zx * 0.7 - uZeit * 0.017).r) - 0.5;
      vec3 R = normalize(vec3(V.x + k.x * 0.05, max(-V.y, 0.02), V.z + k.y * 0.05)); float hell = 0.15 + 0.85 * min(uSonneI.w, 1.0);
      vec3 h = mix(uU, uO, smoothstep(0.0, 0.6, R.y)); h = mix(h, vec3(1.0), smoothstep(0.5, 0.64, texture2D(uDetail, R.xz / (R.y + 0.35) * 0.16 + vW.xz * 0.004).r) * 0.8);
      if (R.z < 0.0) { float t = (-2.0 - vW.z) / R.z, y = R.y * t, x = vW.x + R.x * t; if (abs(x) < 30.0) { vec3 f = vec3(0.62, 0.52, 0.36); vec2 q = vec2(abs(fract(x / 4.0) * 4.0 - 2.0), y); f = mix(f, vec3(0.3, 0.42, 0.45), step(q.x, 0.8) * max(step(1.0, y) * step(y, 3.1), step(5.0, y) * step(y, 7.2))); h = mix(f, h, smoothstep(8.3, 8.5, y)); } }
      float fr = 0.22 + 0.7 * pow(1.0 - clamp(-V.y, 0.0, 1.0), 2.2);
      vec3 c = mix(vec3(0.16, 0.14, 0.12), h, fr) * hell; c += vec3(1.0, 0.9, 0.7) * pow(max(dot(R, normalize(uSonneI.xyz)), 0.0), 200.0) * uSonneI.w;
      if (uAbend > 0.01) {   // abends spiegeln sich Nachthimmel und die warm erleuchtete Fassade
        vec3 na = mix(vec3(0.07, 0.09, 0.2), vec3(0.03, 0.045, 0.13), smoothstep(0.0, 0.6, R.y));
        if (R.z < 0.0) { float t = (-2.0 - vW.z) / R.z, y = R.y * t, x = vW.x + R.x * t; if (abs(x) < 30.0 && y < 8.4) { vec2 q = vec2(abs(fract(x / 4.0) * 4.0 - 2.0), y); na = mix(vec3(0.3, 0.2, 0.11), vec3(1.0, 0.7, 0.34), step(q.x, 0.8) * max(step(1.0, y) * step(y, 3.1), step(5.0, y) * step(y, 7.2))); } }
        na += vec3(1.0, 0.62, 0.28) * smoothstep(0.55, 0.75, texture2D(uDetail, R.xz * 0.9 + vW.xz * 0.03).r) * 0.5;
        c = mix(c, na * (0.45 + 0.75 * fr), uAbend);
      }
      gl_FragColor = vec4(mix(vec3(0.12, 0.105, 0.09) * hell, c, w), mix(nass * 0.5, 0.95, w));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const ringMat = new THREE.MeshBasicMaterial({ color: '#dfefff', transparent: true, opacity: 0, depthWrite: false });
  const liste = PFUETZEN.map(([x, z, rx, rz]) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(1.35, 36), wasser); m.rotation.x = -Math.PI / 2; m.scale.set(rx, rz, 1); m.position.set(x, 0.078, z); m.visible = false; m.name = 'pfuetze'; scene.add(m);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 32), ringMat.clone()); ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.082, z); ring.visible = false; scene.add(ring);
    const pos = new Float32Array(N * 3), v = new Float32Array(N * 3);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.07, map: tex, color: '#cfe6ff', transparent: true, depthWrite: false })); pts.frustumCulled = false; pts.visible = false; scene.add(pts);
    return { x, z, rx, rz, m, ring, pts, pos, v, flug: 0, welle: 0, gesperrt: 0 };
  });
  let sichtbar = false;
  function platsch(p) {
    const s = steuerung.pos, y0 = steuerung.yaw || 0, t = steuerung.tempo || 2;
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * 0.25;
      p.pos[i * 3] = s.x + Math.cos(a) * r; p.pos[i * 3 + 1] = 0.1; p.pos[i * 3 + 2] = s.z + Math.sin(a) * r;
      p.v[i * 3] = Math.cos(a) * (0.6 + Math.random() * 1.4) + Math.sin(y0) * t * 0.35; p.v[i * 3 + 1] = 1.6 + Math.random() * 2.2; p.v[i * 3 + 2] = Math.sin(a) * (0.6 + Math.random() * 1.4) + Math.cos(y0) * t * 0.35;
    }
    p.flug = 0.9; p.welle = 1.2; p.pts.visible = true; p.ring.visible = true; p.ring.position.x = s.x; p.ring.position.z = s.z;
    ton('platsch'); onPlatsch();
  }
  function tick(dt, an) {
    dt = Math.min(dt, 0.05);
    if (an !== sichtbar) { sichtbar = an; for (const p of liste) { p.m.visible = an; if (!an) { p.pts.visible = false; p.ring.visible = false; p.flug = 0; p.welle = 0; } } }
    if (!an) return;
    wasser.uniforms.uZeit.value += dt;
    const s = steuerung.pos, tempo = steuerung.tempo || 0;
    for (const p of liste) {
      p.gesperrt = Math.max(0, p.gesperrt - dt);
      const dx = (s.x - p.x) / p.rx, dz = (s.z - p.z) / p.rz;
      if (dx * dx + dz * dz < 1 && tempo > 1.2 && p.gesperrt <= 0) { p.gesperrt = 1.2; platsch(p); }
      if (p.flug > 0) {
        p.flug -= dt; const P = p.pos, V = p.v;
        for (let i = 0; i < N; i++) { const k = i * 3; V[k + 1] -= 9 * dt; P[k] += V[k] * dt; P[k + 1] = Math.max(0.06, P[k + 1] + V[k + 1] * dt); P[k + 2] += V[k + 2] * dt; }
        p.pts.geometry.attributes.position.needsUpdate = true; p.pts.material.opacity = Math.min(1, p.flug * 2);
        if (p.flug <= 0) p.pts.visible = false;
      }
      if (p.welle > 0) {
        p.welle -= dt; const k = 1.2 - p.welle; p.ring.scale.setScalar(0.15 + k * 0.7); p.ring.material.opacity = Math.max(0, p.welle / 1.2) * 0.7;
        if (p.welle <= 0) p.ring.visible = false;
      }
    }
  }
  return { tick, liste };
}
