// Oberflächen für die Spieltische (Kicker, Billard): Spiegelbild des Raums, lackiertes Holz mit Maserung, Filz mit Faser.
// Alles gerechnet; die Umgebung ist ein kleines gemaltes Rundumbild (Decke mit Leuchten, Wände, Boden).
import * as THREE from 'three';
import { detailTextur } from './oberflaeche.js';

let _um = null;
export function raumbild() {
  if (_um) return _um; const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  const v = g.createLinearGradient(0, 0, 0, 256); for (const [a, f] of [[0, '#b9b4aa'], [0.36, '#d8cfbf'], [0.49, '#a99e8c'], [0.52, '#5d5246'], [1, '#2d2722']]) v.addColorStop(a, f); g.fillStyle = v; g.fillRect(0, 0, 512, 256);
  g.filter = 'blur(2px)'; g.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { g.fillRect(22 + i * 85, 34, 44, 11); g.fillRect(50 + i * 85, 68, 30, 6); }          // Deckenleuchten
  for (const x of [70, 150, 230]) { const w = g.createLinearGradient(0, 88, 0, 124); w.addColorStop(0, '#f4fbff'); w.addColorStop(1, '#bcd9b0'); g.fillStyle = w; g.fillRect(x, 88, 46, 36); }   // Fenster
  g.filter = 'none'; _um = new THREE.CanvasTexture(c); _um.mapping = THREE.EquirectangularReflectionMapping; _um.colorSpace = THREE.SRGBColorSpace; return _um;
}
// Glanz für ein Standardmaterial (Kugeln, Chrom, Lack)
export function glanz(m, staerke = 0.7) { m.envMap = raumbild(); m.envMapIntensity = staerke; return m; }
const mitRauschen = (m, key, code) => {
  m.onBeforeCompile = (sh) => { sh.uniforms.uDetail = { value: detailTextur() };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTg; varying vec3 vTn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTg = (modelMatrix * vec4(position, 1.0)).xyz; vTn = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTg; varying vec3 vTn; uniform sampler2D uDetail;').replace('#include <color_fragment>', '#include <color_fragment>\n' + code); };
  m.customProgramCacheKey = () => 'tisch-' + key; return m;
};
// Lackiertes Holz; laengs = 'x' oder 'z' (Richtung der Maserung in der Welt)
export function lackholz(farbe, { rau = 0.34, laengs = 'x', spiegel = 0.5 } = {}) {
  const a = laengs === 'x' ? 'vTg.x' : 'vTg.z', q = laengs === 'x' ? 'vTg.z' : 'vTg.x';
  return glanz(mitRauschen(new THREE.MeshStandardMaterial({ color: farbe, roughness: rau, metalness: 0 }), 'holz-' + laengs, `
  { float l = ${a} * 0.22, qu = (${q} + vTg.y) * 1.0; if (abs(vTn.y) > 0.6) qu = ${q}; float f1 = texture2D(uDetail, vec2(l, qu * 1.9)).b, f2 = texture2D(uDetail, vec2(l * 3.1 + 0.3, qu * 7.0)).b, gr = texture2D(uDetail, vec2(l * 0.8, qu * 0.5) + 0.6).r;
    float ring = 0.5 + 0.5 * sin((qu * 34.0 + gr * 9.0 + sin(l * 7.0) * 0.6)); diffuseColor.rgb *= (0.58 + 0.5 * f1 + 0.22 * f2) * mix(0.86, 1.1, ring) * mix(vec3(0.9, 0.86, 0.82), vec3(1.1, 1.03, 0.95), gr); }`), spiegel);
}
// Tuch: kurze Faser, feine Schleifspuren, zur Mitte unter der Lampe heller
export function tuch(farbe, mitte = null) {
  const m = mitRauschen(new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.96 }), 'tuch' + (mitte ? mitte.join(',') : ''), `
  { float f1 = texture2D(uDetail, vTg.xz * 9.0).g, f2 = texture2D(uDetail, vTg.xz * 31.0).g, w = texture2D(uDetail, vTg.xz * 0.7).r; diffuseColor.rgb *= (0.8 + 0.22 * f1 + 0.22 * f2) * (0.9 + 0.2 * w);
    ${mitte ? `vec2 d = (vTg.xz - vec2(${mitte[0].toFixed(3)}, ${mitte[1].toFixed(3)})) / vec2(${mitte[2].toFixed(3)}, ${mitte[3].toFixed(3)}); diffuseColor.rgb *= mix(0.72, 1.32, exp(-dot(d, d) * 1.15));` : ''} }`); return m;
}
