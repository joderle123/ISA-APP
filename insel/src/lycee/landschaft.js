// Annexe Junglinster – die Landschaft rund um die Schule als echtes Gelände (Grafik-Runde 25.12.2026):
// sanfte Hügel, Feldmuster mit Hecken, Waldränder und Einzelbäume. Bekommt Sonne, Dunst und Jahreszeit wie der Hof;
// dahinter steht weiter der gemalte Horizont. Alles gerechnet, zwei Zeichenaufrufe.
import * as THREE from 'three';
import { detailTextur, SCHNEE } from './oberflaeche.js';

export const HERBST_FERN = { value: 0 };
const X0 = -122, X1 = 122, Z0 = -128, Z1 = 92, RAND = 374, ZS = 48;
const wuerfel = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const hash = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
const glatt = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const aussen = (x, z) => Math.hypot(Math.max(X0 - x, x - X1, 0), Math.max(Z0 - z, z - Z1, 0));
// Geländehöhe: innen flach, nach außen Hügel; die Straße läuft in einem Taleinschnitt weiter
export function hoehe(x, z) {
  const d = aussen(x, z); if (d <= 0) return -0.9;
  const w = 0.5 + 0.28 * Math.sin(x * 0.017 + 1.3) * Math.cos(z * 0.013) + 0.22 * Math.sin((x + z) * 0.026 + 0.6) + 0.12 * Math.sin(x * 0.047 - z * 0.039);
  const t = glatt(4, 235, d), wo = 1.5 * Math.sin(x * 0.043) * Math.sin(z * 0.051 + 2) * glatt(8, 60, d);
  const tal = 1 - 0.86 * (1 - glatt(7, 48, Math.abs(z - ZS))) * (1 - 0.5 * glatt(180, 260, d));
  return -0.36 + (t * (6 + 27 * w) + Math.max(wo, -0.2)) * tal;
}
// Feldzelle an einer Stelle: gedrehtes Raster mit versetzten Reihen
const DREH = 0.34, CB = 58, CT = 37, cs = Math.cos(DREH), sn = Math.sin(DREH);

export function landschaft({ niedrig = false, herbst = { value: 0 } } = {}) {
  const gr = new THREE.Group(); gr.name = 'landschaft';
  const nA = niedrig ? 96 : 168, nR = niedrig ? 16 : 28, pos = [], idx = [];
  for (let j = 0; j <= nR; j++) for (let i = 0; i <= nA; i++) {
    const a = (i / nA) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), rx = c > 0 ? X1 / c : c < 0 ? X0 / c : 1e9, rz = s > 0 ? Z1 / s : s < 0 ? Z0 / s : 1e9, ri = Math.min(rx, rz) - 1;
    const r = ri + (RAND - ri) * Math.pow(j / nR, 1.35), x = c * r, z = s * r; pos.push(x, j === 0 ? -0.4 : hoehe(x, z), z);
  }
  for (let j = 0; j < nR; j++) for (let i = 0; i < nA; i++) { const o = j * (nA + 1) + i, u = o + nA + 1; idx.push(o, o + 1, u, o + 1, u + 1, u); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ color: '#ffffff' }), U = { uDetail: { value: detailTextur() }, uSchnee: SCHNEE, uHerbst: herbst };
  const dunst = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', '#ifdef USE_FOG\n  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, smoothstep(110.0, 470.0, vFogDepth) * 0.62);\n#endif'); };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U); dunst(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLa;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLa = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLa; uniform sampler2D uDetail; uniform float uSchnee; uniform float uHerbst;\nfloat laH(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }')
      .replace('#include <color_fragment>', /* glsl */`
      { vec2 p = vLa.xz, q = vec2(p.x * ${cs.toFixed(5)} + p.y * ${sn.toFixed(5)}, -p.x * ${sn.toFixed(5)} + p.y * ${cs.toFixed(5)});
        q += vec2(sin(p.y * 0.031 + 1.0), sin(p.x * 0.027)) * 3.2 + vec2(sin(p.x * 0.083), sin(p.y * 0.076 + 2.0)) * 0.9;
        float rh = floor(q.y / ${CT}.0); q.x += rh * 23.0; vec2 id = vec2(floor(q.x / ${CB}.0), rh), f = vec2(fract(q.x / ${CB}.0) * ${CB}.0, fract(q.y / ${CT}.0) * ${CT}.0);
        float h = laH(id), h2 = laH(id + 7.3), n1 = texture2D(uDetail, p * 0.011).r, n2 = texture2D(uDetail, p * 0.07).r, n3 = texture2D(uDetail, p * 0.31).g, dist = distance(vLa, cameraPosition);
        vec3 wiese = mix(vec3(0.19, 0.32, 0.075), vec3(0.30, 0.41, 0.12), h2), c = wiese;
        float reihe = 0.0;
        if (h > 0.62) { c = mix(vec3(0.60, 0.50, 0.20), vec3(0.50, 0.47, 0.17), h2); reihe = 0.5; }            // Getreide
        else if (h > 0.5) { c = mix(vec3(0.36, 0.45, 0.12), vec3(0.27, 0.40, 0.10), h2); reihe = 0.7; }        // junge Saat
        else if (h > 0.43) { c = vec3(0.27, 0.185, 0.115); reihe = 1.0; }                                       // Acker
        c = mix(c, h > 0.5 ? vec3(0.34, 0.25, 0.15) : wiese * vec3(1.12, 0.96, 0.8), uHerbst * 0.75);
        float sr = sin((h2 > 0.5 ? f.x : f.y) * 3.6), nah = 1.0 - smoothstep(60.0, 230.0, dist);
        c *= 1.0 + sr * 0.11 * reihe * nah; c *= (0.72 + 0.5 * n1) * (0.8 + 0.4 * n2) * mix(1.0, 0.75 + 0.5 * n3, nah);
        float rd = min(min(f.x, ${CB}.0 - f.x), min(f.y, ${CT}.0 - f.y)); c = mix(vec3(0.12, 0.2, 0.06), c, smoothstep(0.4, 2.2, rd));   // Feldrain
        float ra = length(vec2(max(max(${X0}.0 - p.x, p.x - ${X1}.0), 0.0), max(max(${Z0}.0 - p.y, p.y - ${Z1}.0), 0.0)));   // Übergang vom Schulgelände: Wiese läuft unregelmäßig aus
        float ru = 9.0 + 8.0 * sin(p.x * 0.05 + 0.7) * sin(p.y * 0.043) + 9.0 * (n1 - 0.3);
        c = mix(vec3(0.17, 0.275, 0.055) * (0.74 + 0.45 * n1) * (0.8 + 0.4 * n2) * mix(vec3(1.0), vec3(1.12, 0.96, 0.8), uHerbst * 0.75), c, smoothstep(ru - 1.6, ru + 1.2, ra)); c *= 1.0 - 0.45 * smoothstep(1.6, 0.0, abs(ra - ru - 0.6));
        float sd = abs(p.y - ${ZS}.0), st = abs(p.x) > 100.0 ? 1.0 : 0.0;                                       // Landstraße nach beiden Seiten
        c = mix(c, wiese * (0.8 + 0.4 * n2), st * (1.0 - smoothstep(8.0, 13.0, sd)));
        c = mix(c, vec3(0.115, 0.12, 0.135) * (0.85 + 0.3 * n3), st * (1.0 - smoothstep(3.9, 4.1, sd)));
        c = mix(c, vec3(0.72), st * (1.0 - smoothstep(0.07, 0.12, sd)) * step(0.5, fract(p.x / 6.0)));
        vec3 weiss = vec3(0.80, 0.86, 0.95) * (0.9 + 0.16 * n1); float strasse = st * (1.0 - smoothstep(3.9, 4.4, sd));
        c = mix(c, weiss, uSchnee * (1.0 - strasse * 0.8) * (0.86 + 0.14 * smoothstep(0.3, 0.6, n2)) * (h > 0.43 && h < 0.5 ? 0.8 : 1.0));
        diffuseColor.rgb = c; }`);
  };
  mat.customProgramCacheKey = () => 'landschaft-boden';
  const boden = new THREE.Mesh(g, mat); boden.name = 'landschaft-boden'; boden.frustumCulled = false; gr.add(boden);

  // Bäume: weiche Kugelkronen aus mehreren Ballen, ein Zeichenaufruf
  const baumform = (ballen, fein = 1) => {
    const p = [], n = [], c = [], r = wuerfel(5), ball = (x, y, z, s, hs) => { const q = new THREE.IcosahedronGeometry(1, fein); const a = q.attributes.position; for (let i = 0; i < a.count; i++) { const X = a.getX(i), Y = a.getY(i), Z = a.getZ(i), k = 1 + 0.2 * Math.sin(X * 5.1 + Y * 3.7 + s * 9) * Math.sin(Z * 4.3 + Y * 2.9); p.push(x + X * s * k, y + Y * s * hs * k, z + Z * s * k); const l = Math.hypot(X * 0.8 + x * 0.5, Y + 0.25, Z * 0.8 + z * 0.5); n.push((X * 0.8 + x * 0.5) / l, (Y + 0.25) / l, (Z * 0.8 + z * 0.5) / l); const v = 0.5 + 0.5 * Math.max(0, Math.min(1, (y + Y * s - 0.25) / 1.3)); c.push(v, v, v); } };
    ball(0, 0.92, 0, 0.44, 1); for (let i = 0; i < ballen; i++) { const a = i * 1.7 + r(), s = 0.27 + r() * 0.1; ball(Math.cos(a) * 0.33, 0.62 + r() * 0.36, Math.sin(a) * 0.33, s, 0.95); }
    const s = new THREE.CylinderGeometry(0.045, 0.075, 0.55, 5, 1, true).toNonIndexed(); s.translate(0, 0.27, 0); for (let i = 0; i < s.attributes.position.count; i++) { p.push(s.attributes.position.getX(i), s.attributes.position.getY(i), s.attributes.position.getZ(i)); n.push(s.attributes.normal.getX(i), 0.3, s.attributes.normal.getZ(i)); c.push(-1, -1, -1); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); q.setAttribute('aTon', new THREE.Float32BufferAttribute(c.filter((_, i) => i % 3 === 0), 1)); return q;
  }, nahForm = baumform(niedrig ? 2 : 4), fernForm = baumform(1, 0);
  const orte = [], r = wuerfel(77), frei = (x, z) => { const d = aussen(x, z); return d > 5 && Math.hypot(x, z) < RAND - 6 && Math.abs(z - ZS) > 11; };
  const setz = (x, z, s) => { if (frei(x, z)) orte.push([x, z, s]); };
  const welt = (qx, qz) => [qx * cs - qz * sn, qx * sn + qz * cs];
  // Hecken entlang mancher Feldgrenzen
  for (let j = -11; j <= 11; j++) for (let i = -8; i <= 8; i++) {
    const h = hash(i, j), len = CB, z0 = j * CT, x0 = i * CB - j * 23;
    if (h > 0.5) for (let u = 0; u < len; u += 3.4 + r() * 2.2) { const [x, z] = welt(x0 + u, z0 + (r() - 0.5) * 1.6); setz(x, z, 2.6 + r() * 2.6 + (r() < 0.12 ? 5 : 0)); }
    if (hash(i + 3, j + 9) > 0.72) for (let u = 0; u < CT; u += 3.6 + r() * 2.2) { const [x, z] = welt(x0 + (r() - 0.5) * 1.6, z0 + u); setz(x, z, 2.4 + r() * 2.8); }
    if (hash(i + 11, j + 2) > 0.89) for (let k = 0; k < 34; k++) { const [x, z] = welt(x0 + r() * CB, z0 + r() * CT); setz(x, z, 5.6 + r() * 4); }   // Waldstück
    if (r() < 0.35) { const [x, z] = welt(x0 + r() * CB, z0 + r() * CT); setz(x, z, 6 + r() * 4); }                                                 // Einzelbaum
  }
  for (let s = -1; s <= 1; s += 2) for (let x = 128; x < 330; x += 13) { setz(s * x, ZS - 12, 7 + r() * 2); setz(s * (x + 5), ZS + 12, 7 + r() * 2); }     // Allee
  const wahl = niedrig ? orte.filter((_, i) => i % 3 === 0) : orte;
  const bm = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  bm.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U); dunst(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aTon; varying float vTon; varying vec3 vLa; varying float vZu;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTon = aTon; vec4 lw = instanceMatrix * vec4(position, 1.0); vLa = lw.xyz; vZu = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTon; varying vec3 vLa; varying float vZu; uniform sampler2D uDetail; uniform float uSchnee; uniform float uHerbst;')
      .replace('#include <color_fragment>', /* glsl */`
      { vec3 c; float n = texture2D(uDetail, vLa.xz * 0.21 + vLa.y * 0.17).r, n2 = texture2D(uDetail, vLa.zx * 0.62 + vLa.y * 0.41).g;
        if (vTon < 0.0) c = vec3(0.15, 0.1, 0.07);
        else { c = mix(vec3(0.085, 0.175, 0.045), vec3(0.17, 0.27, 0.06), vZu);
          vec3 hf = vZu < 0.35 ? vec3(0.52, 0.29, 0.05) : vZu < 0.65 ? vec3(0.46, 0.15, 0.04) : vec3(0.33, 0.27, 0.07); c = mix(c, hf, uHerbst * 0.9);
          c = mix(c, vec3(0.3, 0.23, 0.19), uSchnee * 0.92); c *= (0.35 + 0.95 * vTon) * (0.6 + 0.8 * n) * (0.72 + 0.56 * n2);
          c = mix(c, vec3(0.78, 0.84, 0.92), uSchnee * smoothstep(0.62, 0.95, vTon + (n - 0.5) * 0.9) * 0.6); }
        diffuseColor.rgb = c;
        if (vTon > 0.0) { float ka = abs(dot(normalize(vNormal), normalize(vViewPosition))), bl = texture2D(uDetail, vec2(vLa.x + vLa.z, vLa.y) * 0.55).g * 0.55 + texture2D(uDetail, vec2(vLa.x - vLa.z, vLa.y) * 1.25).g * 0.45; if (ka < (bl - 0.34) * 1.35) discard;
          if (uSchnee > 0.5) { float zw = texture2D(uDetail, vec2((vLa.x + vLa.z) * 0.9, vLa.y * 0.35)).b * 0.5 + texture2D(uDetail, vec2((vLa.x - vLa.z) * 0.7, vLa.y * 0.5) + 0.3).b * 0.5; if (zw < 0.5 + 0.1 * (1.0 - ka)) discard; } } }`);   // blättriger Rand statt glatter Kugel
  };
  bm.customProgramCacheKey = () => 'landschaft-baum';
  // Sechs Sektoren, je nah und fern: gezeichnet wird nur, was im Bild liegt
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), O = new THREE.Vector3(0, 1, 0), teile = new Map();
  for (const o of wahl) { const k = (aussen(o[0], o[1]) < 55 ? 'n' : 'f') + Math.floor((Math.atan2(o[1], o[0]) / Math.PI + 1) * 2.999); if (!teile.has(k)) teile.set(k, []); teile.get(k).push(o); }
  for (const [k, liste] of teile) {
    const im = new THREE.InstancedMesh(k[0] === 'n' ? nahForm : fernForm, bm, liste.length);
    liste.forEach(([x, z, s], i) => { Q.setFromAxisAngle(O, r() * 6.28); const b = s * (0.85 + r() * 0.45) * (s < 5.5 ? 1.25 : 1) * (k[0] === 'n' ? 1 : 1.12); im.setMatrixAt(i, M.compose(new THREE.Vector3(x, hoehe(x, z) - (s < 5.5 ? s * 0.28 : 0.15), z), Q, new THREE.Vector3(b, s, b))); });
    im.computeBoundingSphere(); im.name = 'landschaft-baeume'; gr.add(im);
  }
  gr.userData.zahl = wahl.length; return gr;
}
