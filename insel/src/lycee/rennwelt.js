// Annexe Junglinster – Kulisse der beiden Rennstrecken (nur Bild, keine Physik): Altstadt-Straße für den Downhill-Cup,
// Berglandschaft mit Sessellift für die Gipfel-Piste. Alles selbst gezeichnet, viele Dinge als Instanzen (ein Zeichenaufruf je Sorte).
import * as THREE from 'three';

const lein = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const alsTextur = (c, wieder = true) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (wieder) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
export const ZEIT = { value: 0 };

// ---------- Baukasten: Teile mit Eckfarben zu einer Geometrie; ton = 1: Farbe kommt je Instanz ----------
function Bau() {
  const pos = [], nor = [], col = [], ton = [], wink = [], c = new THREE.Color(), v = new THREE.Vector3();
  const B = {
    teil(geo, farbe, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, t = 0, w = 0, oben = null, streu = 0 } = {}) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (geo.type === 'IcosahedronGeometry') g.setAttribute('normal', g.attributes.position.clone()); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
      g.computeBoundingBox(); const y0 = g.boundingBox.min.y, h = Math.max(0.001, g.boundingBox.max.y - y0), a = new THREE.Color(farbe), o = oben ? new THREE.Color(oben) : null, P = g.attributes.position, N = g.attributes.normal;
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); pos.push(v.x, v.y, v.z); { const l = Math.hypot(N.getX(i), N.getY(i), N.getZ(i)) || 1; nor.push(N.getX(i) / l, N.getY(i) / l, N.getZ(i) / l); } c.copy(a); if (o) c.lerp(o, (v.y - y0) / h); if (streu) { const q = 1 + Math.sin(v.x * 91 + v.y * 57 + v.z * 73) * streu; c.multiplyScalar(q); } col.push(c.r, c.g, c.b); ton.push(t); wink.push(w); }
      return B;
    },
    fertig() { const g = new THREE.BufferGeometry(), F = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); F('position', pos, 3); F('normal', nor, 3); F('color', col, 3); F('aTon', ton, 1); F('aWink', wink, 1); return g; },
  };
  return B;
}
function tonMaterial({ winkt = false, wind = false, laub = false } = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (sh) => { sh.uniforms.uZeit = ZEIT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aTon; attribute float aWink; attribute vec3 aTint; uniform float uZeit;')
      .replace('#include <color_vertex>', `#include <color_vertex>
vColor.rgb = mix(color.rgb, aTint * color.rgb, min(aTon, 1.0));
if (aTon > 1.5) { float q = fract(sin(instanceMatrix[3].x * 12.99 + instanceMatrix[3].z * 78.23 + instanceMatrix[1].y * 37.7) * 4375.5), q2 = fract(q * 17.3); vec3 f;
  if (aTon < 2.5) f = q < 0.3 ? vec3(0.83, 0.55, 0.38) : q < 0.55 ? vec3(0.72, 0.42, 0.26) : q < 0.75 ? vec3(0.46, 0.24, 0.13) : q < 0.9 ? vec3(0.24, 0.115, 0.06) : vec3(0.88, 0.62, 0.46);
  else if (aTon < 3.5) f = q > 0.55 && q < 0.9 ? vec3(0.012, 0.009, 0.008) : q2 < 0.3 ? vec3(0.03, 0.018, 0.012) : q2 < 0.6 ? vec3(0.1, 0.045, 0.02) : q2 < 0.85 ? vec3(0.48, 0.3, 0.1) : vec3(0.3, 0.07, 0.02);
  else f = q2 < 0.4 ? vec3(0.025, 0.04, 0.09) : q2 < 0.6 ? vec3(0.02, 0.022, 0.028) : q2 < 0.8 ? vec3(0.09, 0.16, 0.28) : vec3(0.3, 0.24, 0.15);
  vColor.rgb = f * color.rgb; }`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 2.3;' + (winkt ? '\ntransformed.y += max(0.0, sin(uZeit * (5.0 + fract(ph) * 3.0) + ph)) * 0.16 * step(0.35, fract(ph * 0.37)); transformed.x += aWink * sin(uZeit * 8.0 + ph) * 0.16;' : '') + (wind ? '\ntransformed.x += sin(uZeit * 1.3 + ph) * 0.02 * transformed.y;' : ''));
    if (laub) {   // Krone: Blattwerk aus Rauschen, helle Spitzen, dunkle Mitte, ausgefranster Rand
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRw = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vRw; float rwH(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float rwN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(rwH(i), rwH(i + vec3(1, 0, 0)), f.x), mix(rwH(i + vec3(0, 1, 0)), rwH(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(rwH(i + vec3(0, 0, 1)), rwH(i + vec3(1, 0, 1)), f.x), mix(rwH(i + vec3(0, 1, 1)), rwH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
  if (diffuseColor.g > diffuseColor.r * 1.05) { float n1 = rwN(vRw * 5.0), n2 = rwN(vRw * 13.0), ka = abs(dot(normalize(vNormal), normalize(vViewPosition))); if (ka < (n2 * 0.6 + n1 * 0.4 - 0.3) * 1.1) discard;
    diffuseColor.rgb *= (0.5 + 0.55 * n1 + 0.35 * n2) * (0.62 + 0.42 * smoothstep(2.3, 4.4, vRw.y)) * vec3(0.92, 0.86, 0.8); }`);
    } };
  m.customProgramCacheKey = () => 'rw-ton' + (winkt ? 1 : 0) + (wind ? 1 : 0) + (laub ? 'L' : '');
  return m;
}
function instanzen(geo, mat, n, weit = 260) { const im = new THREE.InstancedMesh(geo.clone(), mat, Math.max(1, n)), t = new Float32Array(Math.max(1, n) * 3).fill(1); im.geometry.setAttribute('aTint', new THREE.InstancedBufferAttribute(t, 3)); im.ton = (i, c) => { t[i * 3] = c.r; t[i * 3 + 1] = c.g; t[i * 3 + 2] = c.b; }; im._s = []; im._weit = weit; return im; }
export function instanz(geo, mat, n, weit = 260) { const im = new THREE.InstancedMesh(geo, mat, Math.max(1, n)); im._s = []; im._weit = weit; return im; }

// Alles entlang der Strecke in Abschnitte teilen: gezeichnet wird nur, was nah genug und im Bild ist
export function abschnitte(G, L = 70) {
  const teile = [];
  for (const im of [...G.children]) { if (!im.isInstancedMesh || !im._s || im._fest) continue; const g0 = new Map(); for (let i = 0; i < im.count; i++) { const a = Math.floor(im._s[i] / L); if (!g0.has(a)) g0.set(a, []); g0.get(a).push(i); }
    for (const [a, l] of g0) { const g = new THREE.BufferGeometry(); g.setIndex(im.geometry.index); for (const [n, at] of Object.entries(im.geometry.attributes)) { if (!at.isInstancedBufferAttribute) { g.setAttribute(n, at); continue; } const k = at.itemSize, f = new Float32Array(l.length * k); l.forEach((q, j) => { for (let c = 0; c < k; c++) f[j * k + c] = at.array[q * k + c]; }); g.setAttribute(n, new THREE.InstancedBufferAttribute(f, k)); }
      const t = new THREE.InstancedMesh(g, im.material, l.length), M = new THREE.Matrix4(), F = new THREE.Color(); l.forEach((q, j) => { im.getMatrixAt(q, M); t.setMatrixAt(j, M); if (im.instanceColor) { im.getColorAt(q, F); t.setColorAt(j, F); } }); t.castShadow = im.castShadow; t.receiveShadow = im.receiveShadow; t.computeBoundingSphere(); G.add(t); teile.push({ t, a: a * L, b: (a + 1) * L, w: im._weit || 260, sch: im.castShadow }); }
    G.remove(im); im.dispose(); }
  return (s) => { for (const x of teile) { x.t.visible = x.b > s - 26 && x.a < s + x.w; x.t.castShadow = x.sch && x.a < s + 40; } };
}

// Zuschauer: weiche Körper, Gesicht, vier Haltungen (jubeln, Faust, klatschen, Schal hoch) mit eigener Frisur.
// aTon: 1 = Oberteil (je Person getönt), 2 = Haut, 3 = Haar, 4 = Hose – die Farben zieht der Shader je Person aus kleinen Paletten.
const MENSCHEN = new Map();
function mensch(winter, art = 0) {
  const key = art + (winter ? 'w' : 's'); if (MENSCHEN.has(key)) return MENSCHEN.get(key);
  const B = Bau(), K = (r, a = 10, b = 7) => new THREE.SphereGeometry(r, a, b), L = (p, n = 11) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), n);
  const arm = (s, ell, hand) => {   // Schulter → Ellbogen → Hand als weiche Röhren
    const sch = new THREE.Vector3(s * 0.2, 1.4, 0), rohr = (a, b, r1, r2, f, t, w) => { const d = b.clone().sub(a), l = d.length(), g = new THREE.CylinderGeometry(r2, r1, l, 8, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); B.teil(g, f, { t, w }); };
    const e = new THREE.Vector3(s * ell[0], ell[1], ell[2]), h = new THREE.Vector3(s * hand[0], hand[1], hand[2]), lang = winter;
    B.teil(K(0.075, 8, 6), '#ffffff', { x: sch.x, y: sch.y, z: sch.z, t: 1 }); rohr(sch, e, 0.07, 0.055, '#ffffff', 1, 0.4); B.teil(K(0.056, 8, 6), '#ffffff', { x: e.x, y: e.y, z: e.z, t: lang ? 1 : 2, w: 0.6 });
    rohr(e, h, lang ? 0.058 : 0.046, lang ? 0.05 : 0.034, '#ffffff', lang ? 1 : 2, 1); B.teil(K(0.05, 8, 6), winter ? '#2a3148' : '#ffffff', { x: h.x, y: h.y + 0.02, z: h.z, t: winter ? 0 : 2, w: 1, sy: 1.3, sz: 0.8 }); };
  for (const s of [-1, 1]) { B.teil(L([[0.06, 0.06], [0.062, 0.2], [0.075, 0.42], [0.07, 0.5], [0.095, 0.78], [0.09, 0.9]], 9), '#ffffff', { x: s * 0.095, t: 4 }); B.teil(K(0.075, 8, 6), '#f1efe9', { x: s * 0.1, y: 0.055, z: 0.05, sy: 0.75, sz: 1.75 }); }
  const W2 = winter ? 1.12 : 1; B.teil(L([[0.001, 0.8], [0.165, 0.81], [0.172, 0.9], [0.158, 1.05], [0.18, 1.22], [0.2, 1.36], [0.165, 1.45], [0.07, 1.49]]), '#ffffff', { sx: W2, sz: 0.68 * W2, t: 1 });
  if (winter) B.teil(new THREE.TorusGeometry(0.085, 0.045, 6, 12), '#e9d9b0', { y: 1.49, rx: Math.PI / 2 }); else B.teil(new THREE.CylinderGeometry(0.052, 0.058, 0.1, 8, 1, true), '#e8e8e8', { y: 1.5, t: 2 });
  // Kopf mit Kinn, Nase, Augen, Mund
  B.teil(K(0.115, 14, 10), '#ffffff', { y: 1.655, sy: 1.18, sx: 0.92, t: 2 }); B.teil(K(0.05, 8, 6), '#ffffff', { y: 1.57, z: 0.05, t: 2 }); B.teil(K(0.018, 6, 5), '#f2e2dc', { y: 1.645, z: 0.115, sy: 1.3, t: 2 });
  for (const s of [-1, 1]) { B.teil(K(0.019, 8, 6), '#ffffff', { x: s * 0.04, y: 1.675, z: 0.097, sy: 0.8, sz: 0.5 }); B.teil(K(0.011, 6, 5), '#1c1a22', { x: s * 0.04, y: 1.674, z: 0.105, sz: 0.5 }); B.teil(K(0.022, 6, 5), '#ffffff', { x: s * 0.106, y: 1.65, t: 2, sx: 0.5, sy: 1.3 }); B.teil(new THREE.BoxGeometry(0.036, 0.008, 0.01), '#ffffff', { x: s * 0.04, y: 1.704, z: 0.104, t: 3 }); }
  B.teil(K(0.028, 8, 6), '#7a2226', { y: 1.596, z: 0.098, sy: 0.62, sz: 0.4 }); B.teil(new THREE.BoxGeometry(0.034, 0.008, 0.008), '#ffffff', { y: 1.605, z: 0.108 });   // lachender Mund
  if (winter) { B.teil(new THREE.SphereGeometry(0.128, 14, 7, 0, 6.3, 0, 1.5), '#ffffff', { y: 1.7, sy: 1.12, t: 1 }); B.teil(new THREE.TorusGeometry(0.118, 0.022, 6, 14), '#f4efe4', { y: 1.712, rx: Math.PI / 2 }); B.teil(K(0.04, 7, 5), '#f4efe4', { y: 1.86 }); }
  else if (art === 2) { B.teil(new THREE.SphereGeometry(0.124, 14, 7, 0, 6.3, 0, 1.45), '#ffffff', { y: 1.7, sy: 1.05, t: 1 }); B.teil(new THREE.CylinderGeometry(0.075, 0.085, 0.014, 10), '#ffffff', { y: 1.715, z: 0.13, sz: 1.2, rx: 0.12, t: 1 }); }   // Kappe
  else { B.teil(new THREE.SphereGeometry(0.128, 14, 8, 0, 6.3, 0, 1.55), '#ffffff', { y: 1.69, z: -0.014, sy: 1.14, rx: -0.3, t: 3 }); }
  if (art === 1) B.teil(L([[0.1, 1.42], [0.125, 1.5], [0.13, 1.66], [0.115, 1.74]], 12), '#ffffff', { z: -0.045, sz: 0.82, t: 3 });   // langes Haar
  if (art === 3 && !winter) B.teil(K(0.055, 8, 6), '#ffffff', { y: 1.83, z: -0.07, t: 3 });   // Dutt
  if (art === 0) for (const s of [-1, 1]) arm(s, [0.34, 1.58, 0.02], [0.33, 1.9, 0.04]);
  else if (art === 1) { arm(1, [0.32, 1.6, 0.05], [0.27, 1.95, 0.08]); arm(-1, [0.32, 1.2, 0.02], [0.19, 1.02, 0.12]); }
  else if (art === 2) for (const s of [-1, 1]) arm(s, [0.3, 1.2, 0.12], [0.05, 1.36, 0.32]);
  else { for (const s of [-1, 1]) arm(s, [0.36, 1.56, 0.02], [0.36, 1.88, 0.06]); const n = 9; for (let i = 0; i < n; i++) B.teil(new THREE.BoxGeometry(0.084, 0.13, 0.012), i % 2 ? '#f7f3e8' : '#ffffff', { x: (i - (n - 1) / 2) * 0.08, y: 1.95 - Math.cos((i - 4) / 4 * 1.4) * 0.05, z: 0.07, t: i % 2 ? 0 : 1, w: 1 }); }
  const g = B.fertig(); MENSCHEN.set(key, g); return g;
}
const HEMD = ['#e85d4a', '#f2a53a', '#ffd166', '#3fa66b', '#2fb8a8', '#3b7dd8', '#7a5cc8', '#e86fa0', '#f3efe6', '#28406e'];

function banner(k, texte) {
  const [c, g] = lein(4096, 128), n = texte.length, b = 4096 / n;
  texte.forEach(([t, bg, fg], i) => { g.fillStyle = bg; g.fillRect(i * b, 0, b, 128); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(i * b + b * 0.8, 0); g.lineTo(i * b + b, 0); g.lineTo(i * b + b, 128); g.lineTo(i * b + b * 0.72, 128); g.fill(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let px = 84; g.font = '900 italic ' + px + 'px system-ui, sans-serif'; const w = g.measureText(t).width; if (w > b * 0.86) { px *= b * 0.86 / w; g.font = '900 italic ' + px + 'px system-ui, sans-serif'; } g.fillText(t, i * b + b / 2, 68); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(i * b, 0, 3, 128); });
  return alsTextur(c);
}
// senkrechtes Band entlang der Strecke (Bande, Netz): Schrift auf beiden Seiten richtig herum
function bande(k, sg, d, y0, y1, mat, lang, s0 = 0, s1 = 1e9) {
  const { T, weltPunkt, basisY, W } = k, pos = [], uv = [], idx = [], p = new THREE.Vector3(); let n = 0;
  for (let s = Math.max(0, s0); s < Math.min(T.N, s1); s++) { const y = basisY(s, sg * W); for (const [yy, v] of [[y0, 0], [y1, 1]]) { weltPunkt(T, s, sg * d, y + yy, p); pos.push(p.x, p.y, p.z); uv.push(-sg * s / lang, v); } if (n) { const a = (n - 1) * 2; if (sg > 0) idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } n++; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m;
}

// ---------- Stadt ----------
function fassade(st) {   // Kachel: 4 Fensterachsen (12 m) × 2 Stockwerke (6,4 m)
  const [c, g] = lein(1024, 546), r = zufall(st.seed), BW = 256, BH = 273;
  g.fillStyle = st.wand; g.fillRect(0, 0, 1024, 546);
  for (let i = 0; i < 5200; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(60,40,20,.05)'; g.fillRect(r() * 1024, r() * 546, 3 + r() * 16, 2 + r() * 3); }
  if (st.art === 'stein') { g.strokeStyle = 'rgba(80,55,25,.22)'; g.lineWidth = 2; for (let y = 0; y <= 546; y += 39) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); for (let x = (y / 39 % 2) * 42; x < 1024; x += 84) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 39); g.stroke(); if (r() < 0.25) { g.fillStyle = r() < 0.5 ? 'rgba(255,240,205,.16)' : 'rgba(90,60,20,.1)'; g.fillRect(x, y, 84, 39); } } } }
  if (st.art === 'ziegel') { for (let y = 0; y < 546; y += 13) for (let x = -((y / 13) % 2) * 16; x < 1024; x += 32) { const q = r(); g.fillStyle = q < 0.33 ? 'rgba(60,15,5,.16)' : q < 0.66 ? 'rgba(255,170,120,.12)' : 'rgba(0,0,0,.04)'; g.fillRect(x + 1, y + 1, 30, 11); } }
  for (let s = 0; s < 2; s++) {
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, s * BH, 1024, 9); g.fillStyle = 'rgba(40,25,10,.28)'; g.fillRect(0, s * BH + 9, 1024, 7);
    for (let a = 0; a < 4; a++) {
      const x = a * BW + 78, y = s * BH + 58, w = 100, h = 158;
      g.fillStyle = 'rgba(40,25,10,.22)'; g.fillRect(x - 12, y - 6, w + 30, h + 22); g.fillStyle = st.rahmen; g.fillRect(x - 13, y - 16, w + 26, h + 24);
      const v = g.createLinearGradient(x, y, x + w * 0.6, y + h); v.addColorStop(0, '#9fc4dd'); v.addColorStop(0.42, '#5a7f9c'); v.addColorStop(0.44, '#3a566e'); v.addColorStop(1, '#22364a'); g.fillStyle = v; g.fillRect(x, y, w, h);
      const q = r(); if (q < 0.45) { g.fillStyle = q < 0.2 ? 'rgba(246,238,220,.85)' : 'rgba(226,200,170,.75)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40, y); g.quadraticCurveTo(x + 34, y + h * 0.6, x, y + h * 0.9); g.fill(); g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w - 40, y); g.quadraticCurveTo(x + w - 34, y + h * 0.6, x + w, y + h * 0.9); g.fill(); } else if (q > 0.86) { g.fillStyle = 'rgba(255,206,120,.75)'; g.fillRect(x, y, w, h); }
      g.fillStyle = '#f5f1e8'; g.fillRect(x + w / 2 - 4, y, 8, h); g.fillRect(x, y + h * 0.34, w, 7); g.fillRect(x, y, w, 6); g.fillRect(x, y, 6, h); g.fillRect(x + w - 6, y, 6, h);
      if (st.laden) for (const lx of [x - 60, x + w + 14]) { g.fillStyle = st.laden; g.fillRect(lx, y - 4, 46, h + 10); g.fillStyle = 'rgba(0,0,0,.2)'; for (let k = 0; k < 13; k++) g.fillRect(lx + 6, y + 4 + k * 12, 34, 4); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(lx, y - 4, 4, h + 10); }
      g.fillStyle = '#efe7d6'; g.fillRect(x - 18, y + h + 6, w + 36, 12); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 18, y + h + 18, w + 36, 6);
      if (r() < 0.45) { g.fillStyle = '#6b4a32'; g.fillRect(x - 8, y + h - 10, w + 16, 18); for (let k = 0; k < 26; k++) { g.fillStyle = ['#4f8a3c', '#6fae4c', '#e2476a', '#ff9db8', '#ffd166'][Math.floor(r() * 5)]; g.beginPath(); g.arc(x - 6 + r() * (w + 12), y + h - 16 + r() * 14, 5 + r() * 5, 0, 7); g.fill(); } }
    }
  }
  return alsTextur(c);
}
function laeden() {   // 2 × 4 Erdgeschosse, je 12 m × 3,9 m
  const [c, g] = lein(2048, 1332), r = zufall(77), L = [['BOULANGERIE', '#7a4a2a', '#ffe9c4'], ['CAFÉ DE LA PLACE', '#2f5d50', '#fff3d6'], ['LIBRAIRIE', '#27406b', '#ffe08a'], ['FLEURS', '#5d7f4a', '#fff'], ['VÉLO & SKATE', '#1f2b45', '#7ce0d2'], ['GELATERIA', '#c65b7c', '#fff'], ['PIZZERIA', '#a23b2c', '#fff3d6'], ['MUSIQUE', '#54407a', '#ffd9f0']];
  L.forEach(([name, f, sf], i) => { const x = (i % 2) * 1024, y = Math.floor(i / 2) * 333; g.save(); g.beginPath(); g.rect(x, y, 1024, 333); g.clip();
    g.fillStyle = '#b9a88c'; g.fillRect(x, y, 1024, 333); g.fillStyle = f; g.fillRect(x + 36, y + 20, 952, 313); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 36, y + 20, 952, 8);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + 60, y + 34, 904, 58); g.fillStyle = sf; g.font = '800 46px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, x + 512, y + 64);
    for (const [a, w] of [[64, 390], [590, 374]]) { const v = g.createLinearGradient(x + a, y + 110, x + a + w, y + 300); v.addColorStop(0, '#ffe2a8'); v.addColorStop(0.5, '#e9b56a'); v.addColorStop(1, '#8a5a34'); g.fillStyle = v; g.fillRect(x + a, y + 110, w, 178);
      for (let k = 0; k < 26; k++) { g.fillStyle = ['#c0392b', '#2f6db0', '#e9b949', '#3fa66b', '#f7f1e4', '#8a5cc8'][Math.floor(r() * 6)]; const h = 16 + r() * 40, bx = x + a + 8 + r() * (w - 50), by = y + (r() < 0.5 ? 208 : 286); g.fillRect(bx, by - h, 20 + r() * 22, h); } g.fillStyle = 'rgba(70,40,20,.6)'; g.fillRect(x + a, y + 208, w, 6);
      g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(x + a + w * 0.2, y + 110); g.lineTo(x + a + w * 0.45, y + 110); g.lineTo(x + a + w * 0.2, y + 288); g.lineTo(x + a - 0.05 * w, y + 288); g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5; g.strokeRect(x + a, y + 110, w, 178); g.beginPath(); g.moveTo(x + a + w / 2, y + 110); g.lineTo(x + a + w / 2, y + 288); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 474, y + 104, 96, 229); g.fillStyle = sf; g.globalAlpha = 0.9; g.fillRect(x + 480, y + 110, 84, 223); g.globalAlpha = 1; g.fillStyle = '#34495e'; g.fillRect(x + 490, y + 122, 64, 120); g.fillStyle = '#e9c46a'; g.fillRect(x + 552, y + 236, 6, 30);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, y + 318, 1024, 15); g.restore(); });
  return alsTextur(c, false);
}
function zufall(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function strassenTextur() {   // 8 m breit, 14 m lang
  const [c, g] = lein(768, 1344), r = zufall(5); g.fillStyle = '#50545c'; g.fillRect(0, 0, 768, 1344);
  for (let i = 0; i < 26000; i++) { const v = 52 + r() * 84; g.fillStyle = `rgba(${v},${v},${v + 5},.42)`; const q = 1 + r() * 2.4; g.fillRect(r() * 768, r() * 1344, q, q); }
  for (const x of [215, 553]) { const v = g.createLinearGradient(x - 95, 0, x + 95, 0); v.addColorStop(0, 'rgba(28,30,36,0)'); v.addColorStop(0.5, 'rgba(28,30,36,.3)'); v.addColorStop(1, 'rgba(28,30,36,0)'); g.fillStyle = v; g.fillRect(x - 95, 0, 190, 1344); }
  g.fillStyle = 'rgba(38,40,47,.24)'; g.fillRect(430, 260, 190, 300); g.fillRect(120, 900, 130, 210); g.strokeStyle = 'rgba(25,26,30,.5)'; g.lineWidth = 3; g.strokeRect(430, 260, 190, 300); g.strokeRect(120, 900, 130, 210);
  g.strokeStyle = 'rgba(22,22,26,.6)'; for (let i = 0; i < 9; i++) { g.lineWidth = 1 + r() * 2; g.beginPath(); let x = r() * 768, y = r() * 1200; g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (r() - 0.5) * 60; y += r() * 34; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = '#3b3e45'; g.beginPath(); g.arc(600, 1010, 36, 0, 7); g.fill(); g.strokeStyle = '#767b85'; g.lineWidth = 4; g.stroke(); g.lineWidth = 3; for (let k = -2; k < 3; k++) { g.beginPath(); g.moveTo(574, 1010 + k * 11); g.lineTo(626, 1010 + k * 11); g.stroke(); }
  g.fillStyle = '#ece9e0'; g.fillRect(30, 0, 15, 1344); g.fillRect(723, 0, 15, 1344); g.fillStyle = '#f3c04c'; g.fillRect(374, 80, 20, 560);
  g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 2600; i++) { g.fillStyle = 'rgba(80,84,92,.6)'; const x = r() < 0.6 ? 370 + r() * 28 : r() < 0.5 ? 28 + r() * 18 : 721 + r() * 18; g.fillRect(x, r() * 1344, 1 + r() * 3, 1 + r() * 3); }
  return alsTextur(c);
}

export function baueStadt(k) {
  const { T, W, G, rnd, weltPunkt, basisY, bandMesh, setze, szene } = k, F = new THREE.Color();
  // Gehweg mit Platten, Bordstein, Boden hinter den Häusern
  const platten = (() => { const [c, g] = lein(512, 512), r = zufall(9); for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { const v = 172 + r() * 26; g.fillStyle = `rgb(${v},${v - 7},${v - 18})`; g.fillRect((x + (y % 2) / 2) * 85.4 - 42, y * 64, 86, 64); } g.strokeStyle = 'rgba(70,60,48,.55)'; g.lineWidth = 3; for (let y = 0; y < 8; y++) { g.beginPath(); g.moveTo(0, y * 64); g.lineTo(512, y * 64); g.stroke(); for (let x = 0; x < 7; x++) { const a = (x + (y % 2) / 2) * 85.4 - 42; g.beginPath(); g.moveTo(a, y * 64); g.lineTo(a, y * 64 + 64); g.stroke(); } } for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.1)' : 'rgba(50,40,30,.1)'; g.fillRect(r() * 512, r() * 512, 3, 3); } return alsTextur(c); })();
  const geh = new THREE.MeshLambertMaterial({ map: platten }), stein = new THREE.MeshLambertMaterial({ color: '#c9c3b6' }), weg = new THREE.MeshLambertMaterial({ color: '#8d9a78' });
  for (const sg of [-1, 1]) {
    G.add(bandMesh(T, sg > 0 ? W + 0.25 : -W - 5, sg > 0 ? W + 5 : -W - 0.25, 2, (s) => basisY(s, sg * W) + 0.16, geh, 5)); G.add(bandMesh(T, sg > 0 ? W : -W - 0.25, sg > 0 ? W + 0.25 : -W, 1, (s) => basisY(s, sg * W) + 0.17, stein, 10)); G.add(bande(k, sg, W + 0.01, -0.4, 0.175, new THREE.MeshLambertMaterial({ color: '#aaa394', side: THREE.DoubleSide }), 10));
    G.add(bandMesh(T, sg > 0 ? W + 5 : -W - 70, sg > 0 ? W + 70 : -W - 5, 2, (s, d) => basisY(s, sg * W) + 0.1 - Math.max(0, Math.abs(d) - W - 16) * 0.12, weg, 10));
  }
  // Häuser: Erdgeschoss mit Läden, Stockwerke, Traufe, Dach, Gaube, Kamin
  const STILE = [{ seed: 1, wand: '#dcc496', rahmen: '#c3a878', art: 'stein', laden: null }, { seed: 2, wand: '#efe0bd', rahmen: '#fbf4e2', laden: '#4d7a6b' }, { seed: 3, wand: '#cf8262', rahmen: '#f3dcc3', laden: '#6b4a3a' }, { seed: 4, wand: '#a9553f', rahmen: '#e6d5bb', art: 'ziegel', laden: null }, { seed: 5, wand: '#a9c0cc', rahmen: '#f3f1ea', laden: '#3c5a78' }, { seed: 6, wand: '#e2a9a0', rahmen: '#fbeee4', laden: '#7a4a50' }];
  const hausMat = (map, kachel, zelle) => { const m = new THREE.MeshLambertMaterial({ map }); m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aZelle;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvec3 gr = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); float br = abs(normal.x) > 0.5 ? gr.z : gr.x;\n' + (zelle ? 'vMapUv = vec2((uv.x * 0.998 + mod(aZelle, 2.0)) / 2.0, 1.0 - (floor(aZelle / 2.0) + 1.0 - uv.y * 0.995) / 4.0);' : `vMapUv = abs(normal.y) > 0.5 ? vec2(0.01) : vec2(uv.x * max(1.0, floor(br / 3.0 + 0.5)) / 4.0 + aZelle * 0.25, uv.y * floor(gr.y / 3.2 + 0.5) / 2.0);`)); }; m.customProgramCacheKey = () => 'rw-haus' + (zelle ? 1 : 0); return m; };
  const kiste = new THREE.BoxGeometry(1, 1, 1), nH = Math.ceil(T.L / 12) * 2 + 2, mitZelle = (mat, n) => { const im = new THREE.InstancedMesh(kiste.clone(), mat, n); im.zelle = new Float32Array(n); im.geometry.setAttribute('aZelle', new THREE.InstancedBufferAttribute(im.zelle, 1)); im._s = []; im._weit = 340; im.count = 0; G.add(im); return im; };
  const wand = STILE.map((s) => mitZelle(hausMat(fassade(s), 0, false), nH)), laden = mitZelle(hausMat(laeden(), 0, true), nH);
  const dachT = (() => { const [c, g] = lein(256, 256), r = zufall(3); for (let y = 0; y < 16; y++) for (let x = 0; x < 13; x++) { const v = 205 + r() * 50; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect((x + (y % 2) / 2) * 20 - 10, y * 16, 19, 15); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect((x + (y % 2) / 2) * 20 - 10, y * 16 + 13, 20, 3); } return alsTextur(c); })();
  const dachGeo = (() => { const g = new THREE.BufferGeometry(), P = [], U = [], a = 0.56, z = 0.505; const V = (q) => q.forEach(([x, y, zz, u, v]) => { P.push(x, y, zz); U.push(u, v); }); for (const s of [-1, 1]) { const q = [[s * a, 0, -z, 0, 0], [s * a, 0, z, 6, 0], [0, 1, z, 6, 3], [0, 1, -z, 0, 3]]; V(s > 0 ? [q[0], q[2], q[1], q[0], q[3], q[2]] : [q[0], q[1], q[2], q[0], q[2], q[3]]); V(s > 0 ? [[-a, 0, z, 0, 0], [a, 0, z, 0, 0], [0, 1, z, 0, 0]] : [[a, 0, -z, 0, 0], [-a, 0, -z, 0, 0], [0, 1, -z, 0, 0]]); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g; })();
  const dach = instanz(dachGeo, new THREE.MeshLambertMaterial({ map: dachT, side: THREE.DoubleSide }), nH), traufe = instanz(kiste, new THREE.MeshLambertMaterial({ color: '#efe6d3' }), nH), kamin = instanz(kiste, new THREE.MeshLambertMaterial({ color: '#9c5a44' }), nH);
  const gaube = instanzen(Bau().teil(kiste, '#efe6d3', { sx: 1.7, sy: 1.5, sz: 1.5, y: 0.75 }).teil(kiste, '#4a6a84', { sx: 1.74, sy: 0.95, sz: 0.95, y: 0.8 }).teil(kiste, '#f5f1e8', { sx: 1.78, sy: 0.95, sz: 0.07, y: 0.8 }).teil(new THREE.CylinderGeometry(0.02, 1.25, 0.8, 4), '#4b5060', { y: 1.88, ry: Math.PI / 4 }).fertig(), tonMaterial(), nH);
  const markise = (() => { const B = Bau(); for (let i = 0; i < 14; i++) { const g = new THREE.BufferGeometry(), z = -3.5 + i * 0.5, q = [[0, 0.62, z], [0, 0.62, z + 0.5], [1.15, 0, z + 0.5], [1.15, 0, z], [1.15, -0.2, z + 0.5], [1.15, -0.2, z]], T3 = [0, 1, 2, 0, 2, 3, 3, 2, 4, 3, 4, 5]; g.setAttribute('position', new THREE.Float32BufferAttribute(T3.flatMap((j) => q[j]), 3)); g.computeVertexNormals(); B.teil(g, '#ffffff', { t: i % 2 }); } return B.fertig(); })();
  const mM = tonMaterial(); mM.side = THREE.DoubleSide; const mark = instanzen(markise, mM, nH); let hi = 0, mi = 0;
  for (let s = 0; s < T.L - 6; s += 12) for (const sg of [-1, 1]) {
    if (hi >= nH) break; const tief = 9 + rnd() * 3, st = 2 + Math.floor(rnd() * 3), hoch = st * 3.2, y = basisY(s + 6, sg * W) - 0.3, d = sg * (W + 5 + tief / 2), w = wand[Math.floor(rnd() * wand.length)], hell = 0.92 + rnd() * 0.14;
    setze(laden, hi, s + 6, d - sg * 0.06, y + 1.95, tief, 3.9, 12.1); laden.zelle[hi] = Math.floor(rnd() * 8); setze(w, w.count, s + 6, d, y + 3.9 + hoch / 2, tief, hoch, 12.1); w.setColorAt(w.count, F.setScalar(hell)); w.zelle[w.count] = Math.floor(rnd() * 4); w.count++;
    setze(traufe, hi, s + 6, d, y + 3.9 + hoch + 0.12, tief + 0.7, 0.26, 12.3); const dh = 2.6 + rnd() * 1.6; setze(dach, hi, s + 6, d, y + 3.9 + hoch + 0.24, tief, dh, 12.2); dach.setColorAt(hi, F.set(['#8d95aa', '#a08a80', '#d97a5a', '#c9694f', '#7f8fa3'][Math.floor(rnd() * 5)]));
    setze(gaube, hi, s + 3 + rnd() * 6, d - sg * tief * 0.27, y + 4.1 + hoch, 1, 1, 1); setze(kamin, hi, s + 1.6 + rnd() * 8, d + sg * tief * 0.12, y + 3.9 + hoch + dh * 0.86, 0.7, 1.8, 0.7);
    if (rnd() < 0.7) { setze(mark, mi, s + 6, sg * (W + 5.02), y + 2.75, 1, 1, 1, sg > 0 ? 0 : Math.PI); mark.ton(mi++, F.set(HEMD[Math.floor(rnd() * 8)])); } hi++;
  }
  for (const im of [laden, dach, traufe, gaube, kamin]) { im.count = hi; im._weit = 340; } mark.count = mi; G.add(dach, traufe, gaube, kamin, mark);
  // Banden mit Schrift, Handlauf
  const bT = banner(k, [['ANNEXE CUP', '#1f3f7a', '#ffffff'], ['ALLEZ!', '#f2a53a', '#1a2640'], ['JUNGLINSTER', '#2fb8a8', '#ffffff'], ['SKATE', '#d94f45', '#ffffff'], ['KOMPASS', '#f4efe2', '#1f3f7a'], ['GO GO GO', '#5b48a8', '#ffe08a']]), bM = new THREE.MeshLambertMaterial({ map: bT, color: '#c9c9c9', side: THREE.DoubleSide });
  for (const sg of [-1, 1]) { G.add(bande(k, sg, W + 0.32, 0.16, 1.05, bM, 36)); G.add(bandMesh(T, sg > 0 ? W + 0.26 : -W - 0.38, sg > 0 ? W + 0.38 : -W - 0.26, 1, (s) => basisY(s, sg * W) + 1.08, new THREE.MeshLambertMaterial({ color: '#f3f1ea' }), 10)); }
  // Bäume, Laternen, Wimpelketten
  const baum = (() => { const B = Bau(), K = new THREE.IcosahedronGeometry(1, 1); B.teil(new THREE.CylinderGeometry(0.11, 0.2, 2.6, 8), '#6b4630', { y: 1.3, streu: 0.12 }); for (const [x, y, z, r] of [[0, 3.6, 0, 1.25], [0.75, 3.2, 0.35, 0.85], [-0.7, 3.25, -0.3, 0.9], [0.1, 4.5, -0.15, 0.95], [-0.25, 3.2, 0.8, 0.75], [0.3, 3.3, -0.8, 0.8]]) B.teil(K, '#3b6b2a', { x, y, z, sx: r, sy: r * 0.86, sz: r, oben: '#8fbf4a', streu: 0.16 }); B.teil(new THREE.BoxGeometry(1.2, 0.35, 1.2), '#b9ad98', { y: 0.17 }); return B.fertig(); })();
  const nB = Math.ceil(T.L / 17) * 2, bIm = instanzen(baum, tonMaterial({ wind: true, laub: true }), nB); let bi = 0; for (let s = 8; s < T.L; s += 17) for (const sg of [-1, 1]) { if (bi >= nB || rnd() < 0.12) continue; const q = 0.85 + rnd() * 0.45; setze(bIm, bi++, s + rnd() * 3, sg * (W + 3.7), basisY(s, sg * W) + 0.14, q, q, q, rnd() * 6); } bIm.count = bi; bIm.castShadow = true; G.add(bIm);
  const lampe = Bau().teil(new THREE.CylinderGeometry(0.05, 0.09, 4.6, 8), '#26352f', { y: 2.3 }).teil(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 8), '#26352f', { y: 0.25 }).teil(new THREE.CylinderGeometry(0.2, 0.13, 0.5, 6), '#fff0c4', { y: 4.85 }).teil(new THREE.ConeGeometry(0.3, 0.3, 6), '#26352f', { y: 5.24 }).teil(new THREE.BoxGeometry(0.04, 0.04, 1.1), '#26352f', { y: 3.6 }).teil(new THREE.BoxGeometry(0.02, 0.95, 0.42), '#ffffff', { y: 3.08, z: 0.32, t: 1 }).teil(new THREE.BoxGeometry(0.02, 0.95, 0.42), '#ffffff', { y: 3.08, z: -0.32, t: 1 }).fertig();
  const nL = Math.ceil(T.L / 24) * 2, lIm = instanzen(lampe, tonMaterial(), nL); let li = 0; for (let s = 16; s < T.L; s += 24) for (const sg of [-1, 1]) if (li < nL) { setze(lIm, li, s, sg * (W + 1.1), basisY(s, sg * W) + 0.14, 1, 1, 1, Math.PI / 2); lIm.ton(li++, F.set(['#d94f45', '#2f6db0', '#f2a53a', '#2fb8a8'][(li >> 1) % 4])); } lIm.count = li; lIm.castShadow = true; G.add(lIm);
  { const pos = [], col = [], a = new THREE.Vector3(), b = new THREE.Vector3(), P = ['#e85d4a', '#ffd166', '#2fb8a8', '#3b7dd8', '#ffffff', '#e86fa0'].map((x) => new THREE.Color(x)), D = W + 4.9;
    for (let s = 30; s < T.L - 10; s += 22) { const y = basisY(s, 0) + 7.2, n = 24, pt = (i, o) => weltPunkt(T, s + (s % 3 ? 3 : -3) * (i / n), -D + 2 * D * i / n, y - Math.sin(Math.PI * i / n) * 1.3, o); for (let i = 0; i < n; i++) { pt(i + 0.08, a); pt(i + 0.92, b); const c = P[(i + s) % 6]; pos.push(a.x, a.y, a.z, b.x, b.y, b.z, (a.x + b.x) / 2, (a.y + b.y) / 2 - 0.55, (a.z + b.z) / 2); for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.04 })); m.frustumCulled = false; G.add(m); }
  publikum(k, false, (s) => (s < 60 || s > T.ziel - 60 ? 0.85 : 0.42), 1.55);
  zieltribuene(k, bM);
  // Ferne: dieselben Hügel wie in Junglinster und drei Heißluftballons, wandern mit der Kamera mit
  const fern = new THREE.Group(), hz = szene.getObjectByName('horizont'); if (hz) { const m = new THREE.Mesh(hz.geometry, hz.material); m.position.y = hz.position.y - 6; m.renderOrder = -5; m.frustumCulled = false; fern.add(m); }
  const bal = Bau(); [[-120, 95, 210, '#e85d4a'], [60, 130, 260, '#f2a53a'], [190, 80, 150, '#3b7dd8'], [-60, 110, -240, '#2fb8a8']].forEach(([x, y, z, f]) => { bal.teil(new THREE.SphereGeometry(10, 18, 14), f, { x, y, z, sy: 1.12 }).teil(new THREE.CylinderGeometry(6.2, 2, 8, 14, 1, true), '#fff4d8', { x, y: y - 11, z }).teil(new THREE.BoxGeometry(2.6, 2, 2.6), '#7a5230', { x, y: y - 19, z }); }); const bG = bal.fertig(); const bm = new THREE.Mesh(bG, new THREE.MeshLambertMaterial({ vertexColors: true, fog: false })); bm.frustumCulled = false; fern.add(bm); G.add(fern);
  return (dt, cam) => { fern.position.set(cam.position.x, cam.position.y - 6, cam.position.z); };
}

// Tribüne quer am Ende der Straße: Platz, Bande, sieben Stufen mit Leuten, Dach mit Wimpelfarben. Schließt den Blick hinter dem Ziel.
function zieltribuene(k, bandeM) {
  const { T, W, G, rnd, weltPunkt, mitte, basisY } = k, m = {}, gr = new THREE.Group(), s = T.L - 3, F = new THREE.Color(); mitte(T, s, m); weltPunkt(T, s, 0, basisY(s, 0), gr.position); gr.rotation.y = m.psi + Math.PI;
  const b = 2 * W + 9, N = 7, z0 = -5.4, B = Bau(), K = new THREE.BoxGeometry(1, 1, 1);
  B.teil(K, '#b9b0a0', { y: -0.4, z: -8, sx: b + 60, sy: 0.6, sz: 22 });
  for (let i = 0; i < N; i++) { const h = 0.7 + i * 0.52; B.teil(K, i % 2 ? '#dcd6ca' : '#cfc8ba', { y: h / 2 - 0.1, z: z0 - 0.5 - i * 0.95, sx: b, sy: h + 0.2, sz: 0.95 }); B.teil(K, '#2f5fa8', { y: h + 0.02, z: z0 - 0.75 - i * 0.95, sx: b - 1, sy: 0.06, sz: 0.4 }); }
  const zh = z0 - N * 0.95 - 0.4, hD = 8.6; B.teil(K, '#24365c', { y: hD / 2, z: zh, sx: b, sy: hD, sz: 0.3 });
  for (const q of [-1, 1]) { B.teil(K, '#1f2f52', { x: q * b / 2, y: 2.2, z: z0 - N * 0.475, sx: 0.3, sy: 4.4, sz: N * 0.95 + 0.6 }); for (const zz of [z0 - 0.5, z0 - N * 0.5]) B.teil(new THREE.CylinderGeometry(0.11, 0.11, hD, 8), '#e9e4d8', { x: q * (b / 2 - 0.1), y: hD / 2, z: zz }); }
  const FA = ['#d94f45', '#f7f1e4']; const n = 16; for (let i = 0; i < n; i++) { B.teil(K, FA[i % 2], { x: -b / 2 + (i + 0.5) * b / n, y: hD + 0.35, z: (z0 + zh) / 2 + 0.6, rx: -0.09, sx: b / n, sy: 0.14, sz: N * 0.95 + 3 }); B.teil(K, FA[i % 2], { x: -b / 2 + (i + 0.5) * b / n, y: hD + 0.42, z: z0 + 1.55, sx: b / n, sy: 0.55, sz: 0.06 }); }
  gr.add(new THREE.Mesh(B.fertig(), new THREE.MeshLambertMaterial({ vertexColors: true })));
  const nP = N * Math.floor((b - 1.4) / 0.72), mat = tonMaterial({ winkt: true }), ims = [0, 1, 2, 3].map((a) => instanzen(mensch(false, a), mat, nP)), zahl = [0, 0, 0, 0], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), O = new THREE.Vector3(0, 1, 0); let i = 0;
  for (let r = 0; r < N; r++) for (let x = -b / 2 + 0.9 + (r % 2) * 0.3; x < b / 2 - 0.7; x += 0.72) { if (i >= nP || rnd() < 0.12) continue; Q.setFromAxisAngle(O, (rnd() - 0.5) * 0.5); M.compose(P.set(x + rnd() * 0.16, 0.7 + r * 0.52, z0 - 0.35 - r * 0.95), Q, S.set(1, 0.9 + rnd() * 0.16, 1)); const a = Math.floor(rnd() * 4), im = ims[a]; i++; im.setMatrixAt(zahl[a], M); im.ton(zahl[a]++, F.set(HEMD[Math.floor(rnd() * HEMD.length)])); }
  ims.forEach((im, a) => { im.count = zahl[a]; im.computeBoundingSphere(); gr.add(im); });
  const wand = new THREE.PlaneGeometry(b, 1.1), U = wand.attributes.uv; for (let j = 0; j < U.count; j++) U.setX(j, U.getX(j) * b / 36); const w = new THREE.Mesh(wand, bandeM); w.position.set(0, 0.6, z0 + 0.12); gr.add(w); G.add(gr);
}

function publikum(k, winter, dichte, abstand, dAb = 0.85) {
  const { T, W, G, rnd, basisY, setze } = k, n = Math.ceil(T.L / abstand) * 2, F = new THREE.Color(), mat = tonMaterial({ winkt: true }), ims = [0, 1, 2, 3].map((a) => instanzen(mensch(winter, a), mat, n)), zahl = [0, 0, 0, 0]; let i = 0;
  for (let s = 2; s < T.L; s += abstand) for (const sg of [-1, 1]) { if (i >= n || rnd() > dichte(s)) continue; const d = W + dAb + rnd() * 1.9; const a = Math.floor(rnd() * 4), im = ims[a]; i++; setze(im, zahl[a], s + rnd(), sg * d, basisY(s, sg * W) + (winter ? 0.12 + Math.pow((d - W) / 26, 1.6) * 9 : 0.14), 1, 0.9 + rnd() * 0.18, 1, sg * Math.PI / 2 + (rnd() - 0.5) * 0.9); im.ton(zahl[a]++, F.set(HEMD[Math.floor(rnd() * HEMD.length)])); }
  ims.forEach((im, a) => { im.count = zahl[a]; im._weit = 120; im.castShadow = true; G.add(im); });
}

// ---------- Berg ----------
export function pistenTextur() {
  const [c, g] = lein(1024, 1024), r = zufall(8); g.fillStyle = '#ccd9ea'; g.fillRect(0, 0, 1024, 1024);
  for (let x = 0; x < 1024; x += 8) { g.fillStyle = 'rgba(90,125,180,.2)'; g.fillRect(x, 0, 3, 1024); g.fillStyle = 'rgba(235,243,255,.35)'; g.fillRect(x + 4, 0, 2, 1024); }
  for (let i = 0; i < 1500; i++) { g.fillStyle = r() < 0.5 ? 'rgba(120,150,200,.2)' : 'rgba(235,243,255,.3)'; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 3 + r() * 10, 2 + r() * 5, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 10; i++) { const x = 90 + r() * 840, a = 40 + r() * 110, ph = Math.floor(r() * 2) * Math.PI; for (const [o, f, w] of [[0, 'rgba(85,120,180,.32)', 7], [5, 'rgba(240,247,255,.55)', 4]]) { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); for (let y = 0; y <= 1024; y += 16) g.lineTo(x + o + Math.sin(y / 1024 * Math.PI * 2 + ph) * a, y); g.stroke(); } }
  g.fillStyle = 'rgba(35,95,215,.75)'; for (let y = 0; y < 1024; y += 128) { g.fillRect(10, y, 13, 64); g.fillRect(1001, y, 13, 64); }
  return alsTextur(c);
}
export function schneeGlanz(m) {   // Glitzern in der Nähe, bläuliche Tiefe
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP;').replace('#include <project_vertex>', '#include <project_vertex>\nvSP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP;\nfloat rwH(vec2 p){ p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }')
      .replace('#include <opaque_fragment>', `{ vec3 q = vSP - cameraPosition; float w = length(q); vec2 z = floor(mod(vSP.xz, 97.0) * 26.0); float h = rwH(z), s = step(0.985, h) * pow(max(0.0, sin(h * 911.0 + dot(q, vec3(2.1, 1.3, 1.7)))), 12.0); outgoingLight += vec3(1.0, 1.02, 1.1) * s * 0.9 * smoothstep(26.0, 5.0, w);
      float l = dot(outgoingLight, vec3(0.333)); if (l > 0.5) { float z2 = 0.5 + (l - 0.5) / (1.0 + (l - 0.5) * 2.6); outgoingLight *= z2 / l; l = z2; }   // helle Piste läuft weich aus, statt zu überstrahlen
      outgoingLight = mix(outgoingLight * vec3(0.8, 0.9, 1.1), outgoingLight, smoothstep(0.35, 0.8, l)); }\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'rw-schnee'; return m;
}
export function baueBerg(k) {
  const { T, W, G, rnd, weltPunkt, basisY, bandMesh, setze, leicht } = k, F = new THREE.Color(), hang = (d) => Math.pow(Math.max(0, Math.abs(d) - W) / 26, 1.6) * 9;
  const schnee = schneeGlanz(new THREE.MeshLambertMaterial({ color: '#cfdbec' })), buckel = (s, d) => Math.sin(s * 0.11 + d) * 0.3 * Math.min(1, Math.max(0, Math.abs(d) - W) / 5) + Math.sin(s * 0.31 + d * 0.7) * 0.16 * Math.min(1, Math.max(0, Math.abs(d) - W) / 4);
  for (const sg of [-1, 1]) { G.add(bandMesh(T, sg > 0 ? W : -W - 34, sg > 0 ? W + 34 : -W, 11, (s, d) => basisY(s, sg * W) + hang(d) + buckel(s, d), schnee, 20)); G.add(bandMesh(T, sg > 0 ? W + 34 : -W - 150, sg > 0 ? W + 150 : -W - 34, 3, (s, d) => basisY(s, sg * W) + hang(sg * (W + 34)) + Math.sin(s * 0.03 + d * 0.02) * 5 - (Math.abs(d) - W - 34) * 0.08, schnee, 20)); }
  // Tannen: gezackte Etagen mit Schnee
  const zack = (r, h) => { const n = 9, P = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * 6.2832, b = (i + 1) / (n * 2) * 6.2832, ra = r * (i % 2 ? 0.74 : 1.06), rb = r * (i % 2 ? 1.06 : 0.74), ya = i % 2 ? 0.1 * h : -0.06 * h, yb = i % 2 ? -0.06 * h : 0.1 * h; P.push(0, h, 0, Math.cos(b) * rb, yb, Math.sin(b) * rb, Math.cos(a) * ra, ya, Math.sin(a) * ra); P.push(0, 0.2 * h, 0, Math.cos(a) * ra, ya, Math.sin(a) * ra, Math.cos(b) * rb, yb, Math.sin(b) * rb); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
  const tanne = (voll) => { const B = Bau(); B.teil(new THREE.CylinderGeometry(0.13, 0.24, 1.4, 6), '#54392a', { y: 0.7 }); [[1.75, 2.0, 1.0], [1.45, 1.9, 2.15], [1.12, 1.7, 3.25], [0.76, 1.6, 4.3]].forEach(([r, h, y], i) => { B.teil(zack(r, h), '#173f31', { y, ry: i * 0.7, oben: '#2f6a4a' }); B.teil(zack(r * (voll ? 0.93 : 0.66), h * (voll ? 0.94 : 0.8)), '#c3d2e6', { y: y + h * (voll ? 0.12 : 0.26), ry: i * 0.7 + 0.12, oben: '#dfe9f6' }); }); return B.fertig(); };
  const nT = Math.floor(T.L / (leicht ? 4 : 2.6)); for (const voll of [false, true]) { const im = instanzen(tanne(voll), tonMaterial({ wind: true }), nT); let i = 0; for (let s = 0; s < T.L && i < nT; s += leicht ? 8 : 5.2) for (const sg of [-1, 1]) { if (i >= nT || rnd() < 0.18) continue; const d = sg * (W + 3 + Math.pow(rnd(), 0.8) * 29), q = 0.7 + rnd() * 1.05, ss = s + rnd() * 5; setze(im, i++, ss, d, basisY(Math.min(ss, T.L - 2), sg * W) + hang(d) - 0.25, q, q * (0.9 + rnd() * 0.3), q, rnd() * 6); } im.count = i; im.castShadow = true; G.add(im); }
  // Fangnetz mit Pfosten, Werbebande an Start, Ziel und Schanzen
  const netzT = (() => { const [c, g] = lein(128, 128); g.strokeStyle = '#ff7a1f'; g.lineWidth = 7; for (let i = -128; i < 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.moveTo(i + 128, 0); g.lineTo(i, 128); g.stroke(); } g.fillStyle = '#ff7a1f'; g.fillRect(0, 0, 128, 12); g.fillRect(0, 116, 128, 12); return alsTextur(c); })();
  const netzM = new THREE.MeshLambertMaterial({ map: netzT, alphaTest: 0.35, side: THREE.DoubleSide }), bT = banner(k, [['GIPFEL-CUP', '#1f5fae', '#ffffff'], ['ANNEXE', '#f4f7fb', '#1f3f7a'], ['ALLEZ!', '#d94f45', '#ffffff'], ['JUNGLINSTER', '#1a2f57', '#7ce0ff']]), bM = new THREE.MeshLambertMaterial({ map: bT, color: '#c9c9c9', side: THREE.DoubleSide });
  for (const sg of [-1, 1]) { G.add(bande(k, sg, W + 0.3, 0.12, 1.2, netzM, 1.2)); for (const [a, b] of [[0, 46], [T.ziel - 70, T.L], ...T.kickers.filter((q, i) => q.finale || i % 2 === 0).map((q) => [Math.max(0, q.s0 - 16), q.s0 + 34])]) G.add(bande(k, sg, W + 0.22, 0.15, 1.08, bM, 32, Math.floor(a), Math.floor(b))); }
  const nP = Math.floor(T.L / 4) * 2 + 2, pf = instanz(new THREE.CylinderGeometry(0.04, 0.04, 1.45, 6), new THREE.MeshLambertMaterial({ color: '#d9480f' }), nP); let pi = 0; for (let s = 0; s < T.L - 2; s += 4) for (const sg of [-1, 1]) if (pi < nP) setze(pf, pi++, s, sg * (W + 0.36), basisY(s, sg * W) + 0.7, 1, 1, 1); pf.count = pi; pf._weit = 110; G.add(pf);
  // Felsen mit Schneehaube
  const fels = Bau().teil(new THREE.DodecahedronGeometry(1.5, 0), '#66707f', { y: 0.5, sx: 1.2, sy: 0.9, streu: 0.14, oben: '#8b95a5' }).teil(new THREE.IcosahedronGeometry(1.25, 1), '#d0dceb', { y: 1.15, sy: 0.55, sx: 1.12 }).fertig(), nF = Math.floor(T.L / 26), fIm = instanzen(fels, tonMaterial(), nF); for (let i = 0; i < nF; i++) { const s = i * 26 + rnd() * 14, d = (rnd() < 0.5 ? -1 : 1) * (W + 3 + rnd() * 22), q = 0.6 + rnd() * 1.3; setze(fIm, i, s, d, basisY(s, Math.sign(d) * W) + hang(d) - 0.3, q, q, q, rnd() * 6); } fIm.castShadow = true; G.add(fIm);
  // Chalets
  const haus = (() => { const B = Bau(), K = new THREE.BoxGeometry(1, 1, 1); B.teil(K, '#8b8f98', { sx: 8.2, sy: 1.6, sz: 7.2, y: 0.4, streu: 0.08 }).teil(K, '#8a5532', { sx: 7.6, sy: 4.4, sz: 6.6, y: 3.2, streu: 0.07 }); for (let y = 1.6; y < 5.3; y += 0.55) B.teil(K, '#6d4126', { sx: 7.7, sy: 0.07, sz: 6.7, y });
    for (const z of [-1, 1]) for (const x of [-2.2, 0, 2.2]) { B.teil(K, '#f3e6cc', { sx: 1.35, sy: 1.35, sz: 0.1, x, y: 3.2, z: z * 3.34 }); B.teil(K, '#ffd27a', { sx: 1.05, sy: 1.05, sz: 0.14, x, y: 3.2, z: z * 3.35 }); B.teil(K, '#8a5532', { sx: 0.08, sy: 1.1, sz: 0.18, x, y: 3.2, z: z * 3.36 }); }
    for (const x of [-1, 1]) for (const z of [-1.6, 1.6]) { B.teil(K, '#f3e6cc', { sx: 0.1, sy: 1.35, sz: 1.35, x: x * 3.84, y: 3.2, z }); B.teil(K, '#ffd27a', { sx: 0.14, sy: 1.05, sz: 1.05, x: x * 3.85, y: 3.2, z }); B.teil(K, '#8a5532', { sx: 0.18, sy: 1.1, sz: 0.08, x: x * 3.86, y: 3.2, z }); }
    B.teil(K, '#6d4126', { sx: 8.6, sy: 0.16, sz: 8.8, y: 2.1 }); for (let i = 0; i < 15; i++) for (const z of [-1, 1]) B.teil(K, '#8a5532', { sx: 0.12, sy: 0.75, sz: 0.06, x: -4.1 + i * 0.585, y: 2.5, z: z * 4.3 });
    for (const s of [-1, 1]) { B.teil(K, '#6d4126', { sx: 5.6, sy: 0.18, sz: 9.4, x: s * 2.25, y: 6.35, rz: -s * 0.5 }); B.teil(K, '#d3deec', { sx: 5.7, sy: 0.5, sz: 9.6, x: s * 2.3, y: 6.68, rz: -s * 0.5 }); } B.teil(new THREE.CylinderGeometry(0.01, 3.9, 2.1, 4, 1), '#8a5532', { y: 6.3, ry: Math.PI / 4, sz: 0.86 }); B.teil(K, '#8b8f98', { sx: 0.9, sy: 2.2, sz: 0.9, x: 1.6, y: 7.7, z: -1.5 }).teil(K, '#ffffff', { sx: 1.05, sy: 0.25, sz: 1.05, x: 1.6, y: 8.9, z: -1.5 }); return B.fertig(); })();
  const nC = 9, cIm = instanzen(haus, tonMaterial(), nC); for (let i = 0; i < nC; i++) { const s = 24 + i * (T.ziel - 30) / (nC - 1), sg = i % 2 ? 1 : -1, d = sg * (W + 11 + rnd() * 8); setze(cIm, i, s, d, basisY(s, sg * W) + hang(d) - 0.7, 1, 1, 1, Math.PI / 2 + (rnd() - 0.5) * 0.6); } G.add(cIm);
  // Sessellift: Stützen, Seile, fahrende Sessel
  const LD = -(W + 21), SH = 11, st = Bau().teil(new THREE.CylinderGeometry(0.22, 0.4, SH + 1, 8), '#8d99a8', { y: SH / 2 }).teil(new THREE.BoxGeometry(4.6, 0.3, 0.35), '#5f6b7a', { y: SH + 0.5 }).teil(new THREE.BoxGeometry(0.4, 0.35, 1.7), '#30394a', { x: 2.1, y: SH + 0.3 }).teil(new THREE.BoxGeometry(0.4, 0.35, 1.7), '#30394a', { x: -2.1, y: SH + 0.3 }).fertig(), nS = Math.floor(T.L / 55), sIm = instanzen(st, tonMaterial(), nS), seilY = (s) => { const i = Math.floor(s / 55), u = s / 55 - i, y = (q) => basisY(klemm(q, 1, T.L - 2), -W) + hang(LD) + SH; return y(i * 55) * (1 - u) + y((i + 1) * 55) * u - Math.sin(Math.PI * u) * 0.8; };
  for (let i = 0; i < nS; i++) setze(sIm, i, i * 55 + 0.1, LD, basisY(i * 55 + 1, -W) + hang(LD), 1, 1, 1); G.add(sIm);
  for (const o of [-2.1, 2.1]) { const P = []; for (let s = 1; s < (nS - 1) * 55; s += 5) P.push(weltPunkt(T, s, LD + o, seilY(s) + 0.25, new THREE.Vector3())); G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(P), new THREE.LineBasicMaterial({ color: '#2c3442' }))); }
  const sessel = Bau().teil(new THREE.CylinderGeometry(0.035, 0.035, 2.3, 6), '#30394a', { y: -1.1 }).teil(new THREE.BoxGeometry(1.7, 0.1, 0.55), '#ffffff', { y: -2.5, t: 1 }).teil(new THREE.BoxGeometry(1.7, 0.7, 0.09), '#ffffff', { y: -2.15, z: -0.27, t: 1 }).teil(new THREE.BoxGeometry(1.8, 0.05, 0.05), '#30394a', { y: -2.1, z: 0.35 }).fertig(), nQ = 44, qIm = instanzen(sessel, tonMaterial(), nQ); qIm._fest = true; qIm.frustumCulled = false; for (let i = 0; i < nQ; i++) qIm.ton(i, F.set(['#d94f45', '#f2a53a', '#2f6db0'][i % 3])); G.add(qIm);
  // Zuschauer
  publikum(k, true, (s) => (s < 50 || s > T.ziel - 90 || T.kickers.some((q) => Math.abs(q.s0 + 14 - s) < 16) ? 0.62 : 0.05), 1.5, 1.0);
  // Bergkette ringsum (wandert mit der Kamera): Fels und Schnee nach Neigung, Dunst nach unten
  const fern = new THREE.Group(); { const N = leicht ? 140 : 260, M = 14, P = [], C = [], I = [], hs = [], rauh = (a, q) => { let v = 0, f = 1, m = 1; for (let o = 0; o < 6; o++) { v += (1 - Math.abs(Math.sin(a * f * 3 + o * 1.9 + q * f * 0.7) * Math.cos(a * f * 2 - o * 2.7 + q * f * 1.3))) * m; f *= 2; m *= 0.5; } return v / 1.97; };
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, q = j / M, R = 330 + q * 330, a2 = i === N ? 0 : a, h = Math.pow(q, 0.8) * (70 + 290 * Math.pow(rauh(Math.sin(a2) * 1.1 + Math.cos(a2 * 2) * 0.35, q * 1.6 + Math.cos(a2)), 2.6)) - 45; hs.push(h); P.push(Math.cos(a) * R, h, Math.sin(a) * R); }
    const w = N + 1, g = new THREE.BufferGeometry(); for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * w + i; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const NN = g.attributes.normal, sn = new THREE.Color('#f2f7ff'), sc = new THREE.Color('#6f8fc4'), fe = new THREE.Color('#46546e'), wa = new THREE.Color('#2f5a55'), du = new THREE.Color('#a9cbe8');
    for (let i = 0; i < hs.length; i++) { const ny = Math.abs(NN.getY(i)), sz = Math.sign(NN.getY(i)) || 1, l = klemm(0.18 + 1.15 * (NN.getX(i) * sz * 0.75 + ny * 0.42 - NN.getZ(i) * sz * 0.25), 0, 1); F.copy(sc).lerp(sn, l); if (ny < 0.66) F.lerp(fe, klemm((0.66 - ny) * 3.4, 0, 0.88)); if (hs[i] < 12) F.lerp(wa, klemm((12 - hs[i]) / 40, 0, 0.6)); F.lerp(du, klemm(0.5 - hs[i] / 300, 0.06, 0.6)); C.push(F.r, F.g, F.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide, depthWrite: false })); m.renderOrder = -4; m.frustumCulled = false; fern.add(m); } G.add(fern);
  // leichter Schneefall um die Kamera
  const nFl = leicht ? 260 : 700, fp = new Float32Array(nFl * 3); for (let i = 0; i < nFl * 3; i++) fp[i] = rnd() * 40; const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); const fU = { uZeit: ZEIT, uCam: { value: new THREE.Vector3() } };
  const flocken = new THREE.Points(fg, new THREE.ShaderMaterial({ uniforms: fU, transparent: true, depthWrite: false, vertexShader: 'uniform float uZeit; uniform vec3 uCam; varying float vA; void main(){ vec3 p = position; p.y -= uZeit * (1.1 + fract(position.x) * 0.9); p.x += sin(uZeit * 0.7 + position.z) * 0.8; p = mod(p - uCam, 40.0) - 20.0 + uCam; vec4 mv = viewMatrix * vec4(p, 1.0); vA = smoothstep(20.0, 12.0, -mv.z) * smoothstep(0.8, 2.5, -mv.z); gl_PointSize = 46.0 / max(1.0, -mv.z); gl_Position = projectionMatrix * mv; }', fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(1.0, 1.0, 1.0, vA * (1.0 - d * 2.0) * 0.85); }' })); flocken.frustumCulled = false; G.add(flocken);
  let ls = 0; return (dt, cam) => { fern.position.set(cam.position.x, cam.position.y - 12, cam.position.z); fU.uCam.value.copy(cam.position); ls += dt * 3.2; const L = (nS - 1) * 55 - 4; for (let i = 0; i < nQ; i++) { const hin = i % 2, s = 2 + ((i * L / nQ * 1 + (hin ? L - (ls % L) : ls)) % L + L) % L; setze(qIm, i, s, LD + (hin ? 2.1 : -2.1), seilY(s) + 0.2, 1, 1, 1, hin ? Math.PI : 0); } qIm.instanceMatrix.needsUpdate = true; };
}
const klemm = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- Gemeinsam: Schanzenbelag, Kegel, Bogen ----------
export function schanzenTextur(art) {
  const [c, g] = lein(512, 512), r = zufall(21); if (art === 'skate') { for (let y = 0; y < 16; y++) { const v = r() * 22; g.fillStyle = `rgb(${196 + v},${146 + v},${92 + v * 0.8})`; g.fillRect(0, y * 32, 512, 32); g.fillStyle = 'rgba(70,40,15,.55)'; g.fillRect(0, y * 32, 512, 3); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(90,55,20,.16)'; g.fillRect(r() * 512, y * 32 + 5 + r() * 24, 60 + r() * 200, 2); } } } else { g.fillStyle = '#bccbe0'; g.fillRect(0, 0, 512, 512); for (let x = 0; x < 512; x += 10) { g.fillStyle = 'rgba(120,155,205,.2)'; g.fillRect(x, 0, 4, 512); } }
  const f = art === 'skate' ? '#f2f0e8' : '#2468d8'; g.strokeStyle = f; g.lineWidth = 26; g.globalAlpha = 0.85; for (const y of [360, 250]) { g.beginPath(); g.moveTo(166, y); g.lineTo(256, y - 70); g.lineTo(346, y); g.stroke(); } g.globalAlpha = 1; g.fillStyle = art === 'skate' ? '#e2463a' : '#e2463a'; g.fillRect(0, 0, 512, 34); g.fillStyle = '#fff'; for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 32, 34); return alsTextur(c, false);
}
export function hindernis(art) { const m = tonMaterial(), g = art === 'skate' ? Bau().teil(new THREE.BoxGeometry(0.52, 0.05, 0.52), '#e8590c', { y: -0.35 }).teil(new THREE.CylinderGeometry(0.17, 0.24, 0.28, 14), '#ff6b1a', { y: -0.2 }).teil(new THREE.CylinderGeometry(0.12, 0.17, 0.19, 14), '#ffffff', { y: 0.035 }).teil(new THREE.CylinderGeometry(0.035, 0.12, 0.26, 14), '#ff6b1a', { y: 0.26 }).fertig() : Bau().teil(new THREE.DodecahedronGeometry(0.72, 0), '#5f6978', { streu: 0.14, oben: '#8b95a5' }).teil(new THREE.IcosahedronGeometry(0.6, 1), '#d0dceb', { y: 0.36, sy: 0.6 }).fertig(); return (n) => instanzen(g, m, n); }
export function rwBogen(k, s, text, bg, fg = '#ffffff') {
  const { T, A, W, G, weltPunkt, mitte, basisY } = k, y = basisY(s, 0), m = {}; mitte(T, s, m); const gr = new THREE.Group(); weltPunkt(T, s, 0, y, gr.position); gr.rotation.y = m.psi + Math.PI; const b = A.breite + 1.6, dk = new THREE.MeshLambertMaterial({ color: '#2a3242' }), fm = new THREE.MeshLambertMaterial({ color: bg });
  for (const x of [-b / 2, b / 2]) { for (const [dx, dz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.07, 7.2, 0.07), dk); q.position.set(x + dx, 3.6, dz); gr.add(q); } for (let i = 0; i < 9; i++) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.05), dk); q.position.set(x, 0.5 + i * 0.8, 0.18); q.rotation.z = i % 2 ? 0.8 : -0.8; gr.add(q); } const f = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.2, 0.62), fm); f.position.set(x, 1.1, 0); gr.add(f); }
  const [c, g] = lein(1024, 176); g.fillStyle = bg; g.fillRect(0, 0, 1024, 176); g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(230, 0); g.lineTo(150, 176); g.lineTo(0, 176); g.fill(); g.beginPath(); g.moveTo(1024, 176); g.lineTo(794, 176); g.lineTo(874, 0); g.lineTo(1024, 0); g.fill(); g.fillStyle = '#ffd166'; g.fillRect(0, 164, 1024, 12);
  let px = 112; g.font = '900 italic ' + px + 'px system-ui, sans-serif'; const w = g.measureText(text).width; if (w > 860) { px *= 860 / w; g.font = '900 italic ' + px + 'px system-ui, sans-serif'; } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 512, 88);
  const t = alsTextur(c, false), schild = new THREE.Mesh(new THREE.BoxGeometry(b + 0.6, 1.75, 0.3), [fm, fm, fm, fm, new THREE.MeshLambertMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25 }), new THREE.MeshLambertMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25 })]); schild.position.y = 6.3; schild.castShadow = true; gr.add(schild);
  if (/START|ZIEL/.test(text)) { const [c2, g2] = lein(1024, 64); for (let i = 0; i < 64; i++) for (let j = 0; j < 4; j++) { g2.fillStyle = (i + j) % 2 ? '#14181f' : '#f7f7f4'; g2.fillRect(i * 16, j * 16, 16, 16); } const l = new THREE.Mesh(new THREE.BoxGeometry(b + 0.6, 0.42, 0.32), new THREE.MeshLambertMaterial({ map: alsTextur(c2, false) })); l.position.y = 5.2; gr.add(l); const bo = new THREE.Mesh(new THREE.PlaneGeometry(A.breite, 1.4), new THREE.MeshLambertMaterial({ map: l.material.map, polygonOffset: true, polygonOffsetFactor: -4 })); bo.rotation.x = -Math.PI / 2; bo.rotation.order = 'YXZ'; bo.position.y = 0.05; gr.add(bo); }
  G.add(gr);
}

// ---------- Stadt-Baukasten für die Fahrschule: Häuser, Bäume und Laternen an beliebigen Stellen ----------
// haeuser: [{ x, z, w (Drehung: lokal +x zeigt zur Straße), b (Breite), t (Tiefe), st (Stockwerke), laden (Zahl oder −1), stil, dh, df }]
export function stadtKit() {
  const STILE = [{ seed: 1, wand: '#dcc496', rahmen: '#c3a878', art: 'stein', laden: null }, { seed: 2, wand: '#efe0bd', rahmen: '#fbf4e2', laden: '#4d7a6b' }, { seed: 3, wand: '#cf8262', rahmen: '#f3dcc3', laden: '#6b4a3a' }, { seed: 4, wand: '#a9553f', rahmen: '#e6d5bb', art: 'ziegel', laden: null }, { seed: 5, wand: '#a9c0cc', rahmen: '#f3f1ea', laden: '#3c5a78' }, { seed: 6, wand: '#e2a9a0', rahmen: '#fbeee4', laden: '#7a4a50' }];
  const hausMat = (map, zelle) => { const m = new THREE.MeshLambertMaterial({ map }); m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aZelle;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvec3 gr = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); float br = abs(normal.x) > 0.5 ? gr.z : gr.x;\n' + (zelle ? 'vMapUv = vec2((uv.x * 0.998 + mod(aZelle, 2.0)) / 2.0, 1.0 - (floor(aZelle / 2.0) + 1.0 - uv.y * 0.995) / 4.0);' : 'vMapUv = abs(normal.y) > 0.5 ? vec2(0.01) : vec2(uv.x * max(1.0, floor(br / 3.0 + 0.5)) / 4.0 + aZelle * 0.25, uv.y * floor(gr.y / 3.2 + 0.5) / 2.0);')); }; m.customProgramCacheKey = () => 'rw-haus' + (zelle ? 1 : 0); return m; };
  const kiste = new THREE.BoxGeometry(1, 1, 1), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), O = new THREE.Vector3(0, 1, 0), F = new THREE.Color();
  const setze = (im, i, h, dx, y, dz, a, b, c, dw = 0) => { const co = Math.cos(h.w), si = Math.sin(h.w); Q.setFromAxisAngle(O, h.w + dw); im.setMatrixAt(i, M.compose(P.set(h.x + dx * co + dz * si, y, h.z - dx * si + dz * co), Q, S.set(a, b, c))); };
  const dachT = () => { const [c, g] = lein(256, 256), r = zufall(3); for (let y = 0; y < 16; y++) for (let x = 0; x < 13; x++) { const v = 205 + r() * 50; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect((x + (y % 2) / 2) * 20 - 10, y * 16, 19, 15); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect((x + (y % 2) / 2) * 20 - 10, y * 16 + 13, 20, 3); } return alsTextur(c); };
  const dachGeo = () => { const g = new THREE.BufferGeometry(), L = [], U = [], N = []; const V = (q, n) => q.forEach(([x, y, zz, u, v]) => { L.push(x, y, zz); U.push(u, v); N.push(...n); }), a = 0.56, z = 0.505; for (const s of [-1, 1]) { const q = [[s * a, 0, -z, 0, 0], [s * a, 0, z, 6, 0], [0, 1, z, 6, 3], [0, 1, -z, 0, 3]]; V(s > 0 ? [q[0], q[2], q[1], q[0], q[3], q[2]] : [q[0], q[1], q[2], q[0], q[2], q[3]], [s * 0.6, 0.8, 0]); V(s > 0 ? [[-a, 0, z, 0, 0], [a, 0, z, 0, 0], [0, 1, z, 0, 0]] : [[a, 0, -z, 0, 0], [-a, 0, -z, 0, 0], [0, 1, -z, 0, 0]], [0, 0, s]); } g.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g; };
  return {
    haeuser(liste) {
      const G = new THREE.Group(), n = liste.length, zell = (mat, k) => { const im = new THREE.InstancedMesh(kiste.clone(), mat, Math.max(1, k)); im.zelle = new Float32Array(Math.max(1, k)); im.geometry.setAttribute('aZelle', new THREE.InstancedBufferAttribute(im.zelle, 1)); im.count = 0; G.add(im); return im; };
      const wand = STILE.map((s, i) => zell(hausMat(fassade(s), false), liste.filter((h) => h.stil === i).length)), lad = zell(hausMat(laeden(), true), liste.filter((h) => h.laden >= 0).length), dach = instanz(dachGeo(), new THREE.MeshLambertMaterial({ map: dachT(), side: THREE.DoubleSide }), n), traufe = instanz(kiste, new THREE.MeshLambertMaterial({ color: '#efe6d3' }), n), sockel = instanz(kiste, new THREE.MeshLambertMaterial({ color: '#a79c8a' }), n), kamin = instanz(kiste, new THREE.MeshLambertMaterial({ color: '#9c5a44' }), n), tuer = instanz(kiste, new THREE.MeshLambertMaterial({ color: '#ffffff' }), n); let ti = 0;
      liste.forEach((h, i) => { const u = h.laden >= 0 ? 3.9 : 0, hoch = h.st * 3.2, o = u + hoch + (u ? 0 : 0.35), w = wand[h.stil]; if (u) { lad.zelle[lad.count] = h.laden; setze(lad, lad.count++, h, 0.06, 1.95, 0, h.t, 3.9, h.b); } else { setze(tuer, ti, h, h.t / 2, 1.45, h.b * 0.02, 0.14, 2.2, 1.05); tuer.setColorAt(ti++, F.set(['#6b4530', '#2f5f6f', '#3f6a47', '#7a3b34'][i % 4])); }
        setze(w, w.count, h, 0, u + hoch / 2 + (u ? 0 : 0.35), 0, h.t, hoch, h.b); w.setColorAt(w.count, F.setScalar(0.94 + (i * 37 % 10) / 80)); w.zelle[w.count] = i % 4; w.count++; setze(sockel, i, h, 0, 0.2, 0, h.t + 0.08, 0.42, h.b + 0.08); setze(traufe, i, h, 0, o + 0.1, 0, h.t + 0.6, 0.24, h.b + 0.15); setze(dach, i, h, 0, o + 0.22, 0, h.t, h.dh, h.b + 0.1); dach.setColorAt(i, F.set(['#8d95aa', '#a08a80', '#d97a5a', '#c9694f', '#7f8fa3'][h.df])); setze(kamin, i, h, -h.t * 0.14, o + h.dh * 0.82, h.b * 0.28, 0.7, 1.7, 0.7); });
      tuer.count = ti; for (const im of [lad, tuer, dach, traufe, sockel, kamin, ...wand]) { im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere(); } G.add(dach, traufe, sockel, kamin, tuer); return G;
    },
    baeume(liste) {   // [{ x, z, s, w }]
      const B = Bau(), K = new THREE.IcosahedronGeometry(1, 1); B.teil(new THREE.CylinderGeometry(0.11, 0.2, 2.6, 7), '#6b4630', { y: 1.3, streu: 0.12 }); for (const [x, y, z, r] of [[0, 3.6, 0, 1.25], [0.75, 3.2, 0.35, 0.85], [-0.7, 3.25, -0.3, 0.9], [0.1, 4.5, -0.15, 0.95], [-0.25, 3.2, 0.8, 0.75], [0.3, 3.3, -0.8, 0.8]]) B.teil(K, '#3b6b2a', { x, y, z, sx: r, sy: r * 0.86, sz: r, oben: '#8fbf4a', streu: 0.16 });
      const im = instanzen(B.fertig(), tonMaterial({ wind: true, laub: true }), liste.length); liste.forEach((b, i) => im.setMatrixAt(i, M.compose(P.set(b.x, b.y || 0, b.z), Q.setFromAxisAngle(O, b.w || 0), S.set(b.s, b.s * (b.h || 1), b.s)))); im.castShadow = true; im.computeBoundingSphere(); return im;
    },
    laternen(liste) { const g = Bau().teil(new THREE.CylinderGeometry(0.05, 0.09, 4.6, 8), '#26352f', { y: 2.3 }).teil(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 8), '#26352f', { y: 0.25 }).teil(new THREE.CylinderGeometry(0.2, 0.13, 0.5, 6), '#fff0c4', { y: 4.85 }).teil(new THREE.ConeGeometry(0.3, 0.3, 6), '#26352f', { y: 5.24 }).fertig(), im = instanzen(g, tonMaterial(), liste.length); liste.forEach((b, i) => im.setMatrixAt(i, M.compose(P.set(b.x, 0, b.z), Q.identity(), S.set(1, 1, 1)))); im.castShadow = true; im.computeBoundingSphere(); return im; },
  };
}
