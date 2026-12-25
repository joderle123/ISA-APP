// Annexe Junglinster – Oberfläche der Figuren (Grafik-Runde 24.12.2026). Alles wird gerechnet, keine Bilddateien:
//   · Augen mit Augapfel, Iris, Glanzpunkt und Lid (blinzeln, schauen, lächeln, sprechen), Lippen, Wangen
//   · Haut mit warmem Schattenrand, Haare mit Strähnen und Glanzband, Jeans mit Köper und hellen Stellen, Jersey mit Falten
// Jeder Eckpunkt kennt seine Ruhelage (aRuhe: xyz in Metern / 2, w = Stoffart / 10); die Modelle stehen in Ruhe alle gleich
// (Augen bei y 1,69 m, x ± 4 cm), darum lässt sich das Gesicht direkt aufmalen. aGes: Lid · Lächeln · Blick seitlich · Mund offen.
import * as THREE from 'three';
import { FIGURE_SHADER, RIM } from '../actors/humanoid/base.js';
import { detailTextur } from './oberflaeche.js';

export const STOFF = { ohne: 0, haut: 1, auge: 2, jersey: 3, hose: 4, haar: 5, schuh: 6, braue: 7 };

const VERT_PARS = FIGURE_SHADER.vertPars + '\nattribute vec4 aRuhe;\nattribute vec4 aGes;\nvarying vec3 vRuhe;\nvarying float vStoff;\nvarying vec4 vGes;\nvarying vec3 vFigFarbe;';
const VERT_MAIN = FIGURE_SHADER.vertMain + '\nvRuhe = aRuhe.xyz * 2.0; vStoff = aRuhe.w * 10.0; vGes = aGes; if (vStoff > 9.0) vStoff = 0.0; vFigFarbe = color.rgb;';

const PARS = /* glsl */`
varying vec3 vRuhe; varying float vStoff; varying vec4 vGes; varying vec3 vFigFarbe;
uniform sampler2D uDetail; uniform sampler2D uFalten;
float fgHoehe; float fgGlanz; float fgStrahn;
vec3 fgBeule(vec3 pos, vec3 n, float h, float st) {
  vec3 sx = dFdx(pos), sy = dFdy(pos), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1);
  vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  vec3 q = abs(det) * n - st * g; float l = length(q); return l > 1e-12 && l < 1e12 ? q / l : n;
}
`;
const FARBE = /* glsl */`
  fgHoehe = 0.0; fgGlanz = 0.0; fgStrahn = 0.5;
  if (vStoff > 0.5) {
    vec3 c = diffuseColor.rgb, p = vRuhe; float nah = 1.0 - smoothstep(2.5, 9.0, length(vViewPosition));
    vec2 uv = abs(p.x) > 0.24 && p.y > 1.2 ? vec2(p.y, p.x) : vec2(p.x + p.z * 0.7, p.y);
    if (vStoff < 2.5 && p.y > 1.55 && p.z > 0.06) {
      // ---- Gesicht ----
      float fw = max(fwidth(p.x), fwidth(p.y)), lid = clamp(vGes.x, 0.0, 1.0), lach = vGes.y, sx = sign(p.x);
      bool aug = vStoff > 1.5;
      vec3 haut = vFigFarbe; if (aug) haut = vFigFarbe;
      c = haut;
      vec2 e = vec2(abs(p.x) - 0.0385, p.y - 1.6935);
      c *= 1.0 - 0.2 * exp(-dot(e * vec2(26.0, 38.0), e * vec2(26.0, 38.0)));                       // Augenhöhle
      vec2 w = vec2(abs(p.x) - 0.052, p.y - 1.655); c = mix(c, c * vec3(1.16, 0.84, 0.8), 0.55 * exp(-dot(w, w) * 2600.0));   // Wangen
      c = mix(c, c * vec3(1.1, 0.88, 0.85), 0.5 * exp(-dot(vec2(p.x, p.y - 1.652), vec2(p.x, p.y - 1.652)) * 9000.0) * smoothstep(0.165, 0.18, p.z));   // Nasenspitze
      // Lippen
      float my = 1.6125 + lach * (p.x * p.x) * 7.0, auf = vGes.w * 0.0075, mb = 0.0235 + lach * 0.004;
      float mx = clamp(abs(p.x) / mb, 0.0, 1.0), form = sqrt(max(1.0 - mx * mx, 0.0)), dy = p.y - my;
      float lippe = (1.0 - smoothstep(0.0, 0.0012 + fw, dy - (0.0042 - 0.0012 * exp(-p.x * p.x * 40000.0)) * form - auf * 0.4)) * smoothstep(-0.0012 - fw, 0.0, dy + 0.0058 * form + auf) * step(abs(p.x), mb);
      c = mix(c, c * vec3(0.92, 0.62, 0.6), lippe * 0.8);
      float spalt = (1.0 - smoothstep(0.0006 + auf * form, 0.0014 + auf * form + fw, abs(dy + auf * 0.3))) * step(abs(p.x), mb * 0.96) * clamp(0.0016 / fw, 0.25, 1.0);
      c = mix(c, c * vec3(0.34, 0.18, 0.18), spalt * 0.85);
      if (auf > 0.002) c = mix(c, vec3(0.86, 0.84, 0.8), step(abs(p.x), mb * 0.7) * smoothstep(auf * 0.45, auf * 0.75, dy + auf * 0.3) * (1.0 - smoothstep(auf * form * 0.9, auf * form, abs(dy + auf * 0.3))) * 0.8);
      // Augen: Mandelform, Iris folgt dem Blick
      float ax = (abs(p.x) - 0.0385) / 0.0205, oben = 0.0118 * (1.0 - ax * ax * 0.9) * (1.0 - 0.12 * ax) * (1.0 - lid * 1.45) , unten = 0.0092 * (1.0 - ax * ax);
      unten *= 1.0 - lach * 0.25;
      if (aug && abs(ax) >= 1.0) discard;
      if (abs(ax) < 1.0) {
        float drinO = smoothstep(0.0, 0.0008 + fw, oben - e.y), drinU = smoothstep(0.0, 0.0008 + fw, e.y + unten), drin = drinO * drinU;
        vec2 ip = vec2(p.x - sx * 0.0385 - vGes.z * 0.0062, e.y - 0.0008); float r = length(ip);
        float w0 = atan(ip.y, ip.x), strahl = texture2D(uDetail, vec2(w0 * 0.9, r * 14.0)).r;
        vec3 iris = mix(vec3(0.1, 0.055, 0.03), vec3(0.26, 0.15, 0.075), strahl * smoothstep(0.0098, 0.004, r) * smoothstep(-0.008, 0.006, -ip.y));
        vec3 augapfel = vec3(0.86, 0.85, 0.83) * (0.72 + 0.28 * smoothstep(0.012, 0.0, e.y + 0.001)) * (1.0 - 0.25 * ax * ax);
        vec3 a = mix(augapfel, iris * 0.55, 1.0 - smoothstep(0.0096, 0.0106 + fw, r)); a = mix(a, iris, 1.0 - smoothstep(0.0078, 0.0092 + fw, r));
        a = mix(a, vec3(0.012), 1.0 - smoothstep(0.0040, 0.0047 + fw, r));
        vec2 gp = ip - vec2(0.0028, 0.0036); a = mix(a, vec3(1.15), 1.0 - smoothstep(0.0014, 0.0026 + fw * 0.6, length(gp)));
        a = mix(a, vec3(0.6), (1.0 - smoothstep(0.0006, 0.0016 + fw, length(ip + vec2(0.003, 0.0038)))) * 0.5);
        a *= 1.0 - 0.45 * smoothstep(0.0045, 0.0, oben - e.y);   // Schatten des Oberlids
        c = mix(c, a, drin);
        fgGlanz = drin;
        float wimper = (1.0 - smoothstep(0.0011, 0.0024 + fw, abs(e.y - oben))) * clamp(0.0022 / fw, 0.45, 1.0);
        if (aug && drin < 0.02 && wimper < 0.02) discard;   // Augenfläche nur dort, wo das Auge ist – sonst liegt sie als Kästchen auf der Wange
        c = mix(c, vec3(0.035, 0.022, 0.02), wimper * 0.92);
        c = mix(c, c * 0.72, (1.0 - smoothstep(0.0004, 0.0013 + fw, abs(e.y + unten))) * 0.5 * clamp(0.001 / fw, 0.0, 1.0));
        c = mix(c, c * 0.8, (1.0 - smoothstep(0.0003, 0.0016 + fw, abs(e.y - oben - 0.0046))) * 0.55 * (1.0 - lid));   // Lidfalte
      }
    } else if (vStoff < 2.5) {
      float n = texture2D(uDetail, uv * 3.0).r; c *= 0.96 + 0.08 * n;
      c *= 1.0 - 0.34 * smoothstep(1.575, 1.52, p.y) * smoothstep(1.40, 1.49, p.y) * (1.0 - smoothstep(0.06, 0.12, abs(p.x)));   // Hals unter dem Kinn
      if (p.y > 1.3 && abs(p.x) > 0.7) c = mix(c, c * vec3(1.1, 0.9, 0.86), 0.5 * smoothstep(0.72, 0.8, abs(p.x)));   // Finger etwas rosiger
    } else if (vStoff < 3.5) {
      // Jersey: weiche Falten, feine Maschen, Säume
      float aermel = smoothstep(0.2, 0.29, abs(p.x)) * smoothstep(1.14, 1.24, p.y); vec4 f1 = vec4(0.0), f2 = vec4(0.0); vec2 ur = vec2(p.x + p.z * 0.7, p.y), ua = vec2(p.y, p.x);   // Rumpf und Ärmel weich ineinander
      if (aermel < 1.0) { f1 += (1.0 - aermel) * texture2D(uFalten, vec2(ur.x * 1.25 + ur.y * 0.45, ur.y * 0.75)); f2 += (1.0 - aermel) * texture2D(uFalten, vec2(ur.x * 2.8 - ur.y * 1.3, ur.y * 1.7) + 0.37); }
      if (aermel > 0.0) { f1 += aermel * texture2D(uFalten, vec2(ua.x * 1.25 + ua.y * 0.45, ua.y * 0.75)); f2 += aermel * texture2D(uFalten, vec2(ua.x * 2.8 - ua.y * 1.3, ua.y * 1.7) + 0.37); }
      fgHoehe = (f1.r * 0.65 + f2.r * 0.35) * 0.075;
      c *= 0.9 + 0.2 * f1.r;
      float m = sin(p.x * 2100.0) * sin(p.y * 1700.0); c *= 1.0 + 0.07 * m * nah * clamp(0.0012 / max(fwidth(p.x) + fwidth(p.y), 1e-5), 0.0, 1.0);
      c *= 1.0 - 0.2 * smoothstep(1.24, 1.36, p.y) * smoothstep(0.12, 0.17, abs(p.x)) * (1.0 - smoothstep(0.2, 0.3, abs(p.x)));   // unter der Achsel
    } else if (vStoff < 4.5) {
      // Hose: Köperbindung, ausgewaschene Oberschenkel und Knie, dunkle Innenseite, Falten in den Kniekehlen
      vec4 f1 = texture2D(uFalten, vec2(p.x * 1.6 + p.z * 1.4, p.y * 1.15)), f2 = texture2D(uFalten, vec2(p.x * 2.4 - p.z, p.y * 5.0) + 0.21);
      float k = smoothstep(0.16, 0.0, abs(p.y - 0.52)) + smoothstep(0.12, 0.0, p.y - 0.06) * 0.8;
      fgHoehe = f1.r * 0.045 + f2.r * (0.012 + 0.03 * k);
      float vorn = smoothstep(0.0, 0.09, p.z + 0.01), wasch = vorn * (smoothstep(0.22, 0.02, abs(p.y - 0.74)) + 0.7 * smoothstep(0.11, 0.0, abs(p.y - 0.5))) * smoothstep(0.25, 0.7, f1.r + 0.15);
      float hell = dot(c, vec3(0.3, 0.55, 0.15));
      c *= 0.84 + 0.32 * f1.r;
      if (hell < 0.4) c = mix(c, c * 1.55 + 0.022, wasch * 0.75);
      float tw = sin((p.x + p.z + p.y * 0.9) * 1500.0); c *= 1.0 + 0.1 * tw * nah * clamp(0.0016 / max(fwidth(p.x) + fwidth(p.y), 1e-5), 0.0, 1.0);
      c *= 1.0 - 0.38 * (1.0 - smoothstep(0.0, 0.05, abs(p.x))) * smoothstep(0.3, 0.8, p.y) * (1.0 - smoothstep(0.86, 0.95, p.y));
      c *= mix(0.8, 1.0, smoothstep(0.03, 0.2, p.y));
    } else if (vStoff < 5.5) {
      // Haare: Strähnen vom Scheitel nach unten
      // (gerechnet statt aus der Textur: deren 256 Stufen gaben aus der Nähe Treppen)
      float w0 = atan(p.x, p.z - 0.03), wo = sin(p.y * 17.0 + w0 * 3.0) * 0.5 + sin(p.y * 31.0 - w0 * 5.0 + 1.3) * 0.25;
      if (p.y > 1.74) { float k = smoothstep(1.74, 1.86, p.y); w0 = mix(w0, w0 + (length(p.xz) - 0.06) * 2.0, k); }   // am Wirbel laufen die Strähnen auseinander
      float g1 = w0 * 15.0 + wo * 1.6, g2 = w0 * 41.0 + wo * 2.6 + sin(w0 * 9.0) * 1.4, g3 = w0 * 117.0 + wo * 4.0 + sin(w0 * 23.0) * 2.0;
      float f2 = 1.0 - smoothstep(0.7, 2.2, fwidth(w0) * 41.0), f3 = 1.0 - smoothstep(0.7, 2.2, fwidth(w0) * 117.0);
      float l1 = 1.0 - abs(sin(g1)), l2 = sin(g2) * f2, l3 = sin(g3) * f3;
      fgStrahn = clamp(0.62 - 0.38 * l1 * l1 * l1 + 0.16 * l2 + 0.13 * l3, 0.0, 1.0); c *= 0.52 + 0.8 * fgStrahn; fgHoehe = 0.0045 * (1.0 - l1 * l1) + 0.0007 * l2;
      c *= mix(0.72, 1.0, smoothstep(1.56, 1.76, p.y));
    } else if (vStoff < 6.5) {
      float n = texture2D(uDetail, uv * 4.0).r; c *= 0.9 + 0.18 * n;
      float so = 1.0 - smoothstep(0.018, 0.026, p.y); c = mix(c, c * 0.62 + 0.05, so * 0.8);
      fgHoehe = texture2D(uDetail, vec2(p.z * 3.0, p.y * 9.0)).r * 0.01; fgGlanz = 0.25;
    } else c *= (0.8 + 0.4 * texture2D(uDetail, vec2(p.x * 6.0, p.y * 30.0)).b) * mix(1.0, 0.5, smoothstep(0.12, 0.4, dot(c, vec3(0.3, 0.55, 0.15))));   // helle Brauen kräftiger als das Haar
    if (vStoff < 1.5) { float hl = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(vec3(hl), c, 0.8) * vec3(1.05, 1.02, 1.03); }   // Haut natürlich statt orange
    if (c.r + c.g + c.b >= 0.0 && c.r + c.g + c.b < 20.0) diffuseColor.rgb = c;
  }
`;
const NORMALE = /* glsl */`
  if (fgHoehe != 0.0 && length(vViewPosition) < 14.0) normal = fgBeule(-vViewPosition, normal, fgHoehe, 1.0 - smoothstep(6.0, 14.0, length(vViewPosition)));
`;
// Glanz und Haut kommen nach der gemeinsamen Figuren-Beleuchtung
const DANACH = /* glsl */`
#if NUM_DIR_LIGHTS > 0
if (vStoff > 0.5) {
  vec3 N = normalize(normal), V = normalize(vViewPosition), L = directionalLights[0].direction, H = normalize(L + V), lc = directionalLights[0].color;
  float li = clamp(max(lc.r, max(lc.g, lc.b)) / 2.6, 0.12, 1.1), nl = dot(N, L);
  if (vStoff < 1.5) {
    outgoingLight += diffuseColor.rgb * vec3(0.2, 0.05, 0.03) * smoothstep(-0.25, 0.08, nl) * (1.0 - smoothstep(0.08, 0.45, nl)) * li;
    outgoingLight += vec3(1.0, 0.93, 0.85) * (pow(max(dot(N, H), 0.0), 18.0) * 0.055 + pow(1.0 - max(dot(N, V), 0.0), 4.0) * 0.05 * smoothstep(-0.6, 0.05, dot(N, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz))) * li * (1.0 - fgGlanz);
  } else if (vStoff > 4.5 && vStoff < 5.5) {
    vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), T = up - N * dot(up, N); float tl = length(T); T = tl > 1e-4 ? T / tl : up;
    vec3 Hv = normalize(normalize(vec3(0.15, 0.75, 0.65)) + V * 0.6); float s = dot(T, Hv) + (fgStrahn - 0.5) * 0.55, g = pow(max(1.0 - s * s, 0.0), 26.0);
    outgoingLight += (diffuseColor.rgb * 1.6 + vec3(0.10, 0.085, 0.07)) * g * (0.25 + 0.75 * smoothstep(0.35, 0.75, fgStrahn)) * 0.85 * li;
  } else if (vStoff > 5.5 && vStoff < 6.5) outgoingLight += vec3(1.0) * pow(max(dot(N, H), 0.0), 40.0) * 0.14 * li;
}
#endif
`;

// weicher Lichtverlauf statt drei gemalter Stufen (passt zum plastischen Licht der Welt)
let _ramp = null;
function weicheRampe() {
  if (_ramp) return _ramp; const n = 128, d = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { const l = (i / (n - 1)) * 2 - 1, x = Math.max(0, Math.min(1, (l + 0.28) / 1.2)), b = Math.round((0.14 + 0.86 * Math.pow(x * x * (3 - 2 * x) * 0.45 + x * 0.55, 1.05)) * 255); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = b; d[i * 4 + 3] = 255; }
  _ramp = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat); _ramp.minFilter = _ramp.magFilter = THREE.LinearFilter; _ramp.generateMipmaps = false; _ramp.needsUpdate = true; return _ramp;
}
// Faltenrauschen in 16-Bit-Kommazahlen: aus 8 Bit wurden in der Beule sichtbare Rasterstufen
let _falten = null;
function faltenTextur() {
  if (_falten) return _falten; const N = 256, d = new Uint16Array(N * N * 4), H = THREE.DataUtils.toHalfFloat; let s = 917; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const gitter = (G) => { const a = new Float32Array(G * G); for (let i = 0; i < a.length; i++) a[i] = rnd(); return (x, y) => { const fx = x / N * G, fy = y / N * G, ix = Math.floor(fx), iy = Math.floor(fy); let u = fx - ix, v = fy - iy; u = u * u * u * (u * (u * 6 - 15) + 10); v = v * v * v * (v * (v * 6 - 15) + 10); const q = (i, j) => a[(j % G) * G + (i % G)]; return (q(ix, iy) * (1 - u) + q(ix + 1, iy) * u) * (1 - v) + (q(ix, iy + 1) * (1 - u) + q(ix + 1, iy + 1) * u) * v; }; };
  const a = gitter(4), b = gitter(9), c = gitter(19), eins = H(1); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, v = H(a(x, y) * 0.52 + b(x, y) * 0.33 + c(x, y) * 0.15); d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = eins; }
  _falten = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, THREE.HalfFloatType); _falten.wrapS = _falten.wrapT = THREE.RepeatWrapping; _falten.magFilter = _falten.minFilter = THREE.LinearFilter; _falten.generateMipmaps = false; _falten.needsUpdate = true; return _falten;
}
const MATS = new Map();
export function figurMaterial(veil) {
  if (MATS.has(veil)) return MATS.get(veil);
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: weicheRampe() });
  veil.patch(m, {
    key: 'figur-stoff', uniforms: { uLumoRim: RIM, uDetail: { value: detailTextur() }, uFalten: { value: faltenTextur() } },
    vertex: (s) => s.replace('#include <common>', '#include <common>\n' + VERT_PARS).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VERT_MAIN),
    fragment: (s) => s.replace('#include <common>', '#include <common>\n' + FIGURE_SHADER.fragPars + PARS)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + FARBE)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + NORMALE),
    beforeVeil: FIGURE_SHADER.fragMain.replace('float lumoRimW = smoothstep(0.55, 0.85, lumoNdv)', 'float lumoRimW = smoothstep(0.55, 0.85, lumoNdv) * (vStoff > 0.5 && vStoff < 1.5 ? smoothstep(-0.6, 0.05, dot(lumoN, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)) : vStoff > 4.5 && vStoff < 5.5 ? 0.22 : 1.0)').replace('mix(outgoingLight, diffuseColor.rgb * lumoExposure, lumoFlat)', 'mix(outgoingLight, diffuseColor.rgb * lumoExposure, max(lumoFlat, vStoff > 0.5 && vStoff < 2.5 ? fgGlanz : 0.0))') + '\n' + DANACH,
  });
  MATS.set(veil, m); return m;
}

// Ruhelage eines Modellteils: in Bindehaltung verschiebt jeder Knochen gleich, ein Knochen genügt. Je Form einmal gerechnet.
const RUHE = new WeakMap();
export function ruheAttribut(mesh, roheForm, art) {
  const alt = RUHE.get(roheForm); if (alt && alt.art === art) return alt.attr;
  const p = roheForm.attributes.position, n = p.count, d = new Int16Array(n * 4), v = new THREE.Vector3(), sk = mesh.skeleton;
  const M = sk ? sk.bones[0].matrixWorld.clone().multiply(sk.boneInverses[0]) : mesh.matrixWorld, z = (x) => Math.max(-32767, Math.min(32767, Math.round(x * 16383.5)));
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); d[i * 4] = z(v.x); d[i * 4 + 1] = z(v.y); d[i * 4 + 2] = z(v.z); d[i * 4 + 3] = Math.round(art / 10 * 32767); }
  const attr = new THREE.BufferAttribute(d, 4, true); RUHE.set(roheForm, { art, attr }); return attr;
}
