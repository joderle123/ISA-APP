// Annexe Junglinster – gemalte Oberflächen (Grafik-Runde 24.12.2026). Alles wird im Browser erzeugt, keine Bilddateien:
//   · Kästen bekommen eine Oberfläche nach ihrer Art: Holzmaserung, lackiertes Metall, Putz, Sandsteinquader,
//     dazu eine helle Kante (als wären die Ecken leicht gerundet).
//   · Hallenboden: Terrazzo-Fliesen, in denen sich Deckenlampen, Tür, Fenster und Spinde spiegeln. Die Spiegelung wird
//     ausgerechnet (ein Strahl gegen den Raum), es wird nichts doppelt gezeichnet – das hält auch das iPad flüssig.
//   · Sonnenflecken: Licht fällt durch Tür und Fenster schräg in die Halle.
//   · Fensterglas mit Himmel und Wolken, Hügel und Sendemasten am Horizont.
// Eckpunkt-Attribut aFl (welt.js, box): u, v auf der Fläche in Metern · halbe Breite + 1000 × Art · halbe Höhe.
import * as THREE from 'three';

export const ART = { glatt: 0, holz: 1, metall: 2, putz: 3, fassade: 4, rasen: 5, belag: 6, gehweg: 7 };

// Art aus der Farbe: warme Brauntöne sind Holz, kräftiges Blau/Türkis und Grau sind lackiertes Metall
const _hsl = {};
export function artVonFarbe(c) {
  c.getHSL(_hsl, THREE.SRGBColorSpace);
  const h = _hsl.h * 360;
  if (h > 14 && h < 40 && _hsl.s > 0.22 && _hsl.l > 0.2 && _hsl.l < 0.72) return ART.holz;
  if ((h > 165 && h < 235 && _hsl.l < 0.72) || (_hsl.s < 0.12 && _hsl.l < 0.72)) return ART.metall;
  return ART.glatt;
}

// ---------- Rauschbild: R weiche Wolken · G feines Korn · B Holzfasern (längs u) · nahtlos, mit Verkleinerungsstufen ----------
let _detail = null;
export function detailTextur() {
  if (_detail) return _detail;
  const N = 256, d = new Uint8Array(N * N * 4);
  let s = 4711; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const gitter = (gx, gy) => { const a = new Float32Array(gx * gy); for (let i = 0; i < a.length; i++) a[i] = rnd(); return (x, y) => {
    const fx = x / N * gx, fy = y / N * gy, ix = Math.floor(fx), iy = Math.floor(fy); let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const q = (i, j) => a[((j + gy) % gy) * gx + ((i + gx) % gx)];
    return (q(ix, iy) * (1 - u) + q(ix + 1, iy) * u) * (1 - v) + (q(ix, iy + 1) * (1 - u) + q(ix + 1, iy + 1) * u) * v; }; };
  const w1 = gitter(4, 4), w2 = gitter(9, 9), w3 = gitter(21, 21), h1 = gitter(3, 22), h2 = gitter(5, 61), h3 = gitter(12, 128);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4;
    d[i] = 255 * (w1(x, y) * 0.5 + w2(x, y) * 0.32 + w3(x, y) * 0.18);
    d[i + 1] = 255 * rnd();
    d[i + 2] = 255 * (h1(x, y) * 0.42 + h2(x, y) * 0.36 + h3(x, y) * 0.22);
    d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return (_detail = t);
}

// Sonnenlicht in der Halle: xyz Richtung zur Sonne (flacher als draußen, damit die Flecken weit hineinreichen), w Stärke
export const SONNE_INNEN = { value: new THREE.Vector4(0.36, 0.5, 1, 1) };
export const HIMMEL = { oben: { value: new THREE.Color('#5fa3ec') }, unten: { value: new THREE.Color('#d8ecf7') } };
// Räume der anderen Gebäude (x0, x1, z0, z1), damit deren Innenwände verputzt statt gemauert aussehen (setzt welt.js)
export const RAEUME = { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0)) };
export const ABEND = { value: 0 };     // 1 = Abend/Nacht: hinter den Fenstern brennt Licht (setzt abend.js)
export const RAUMGLUT = { value: 0 };   // abends von draußen gesehen: in den Räumen brennt Licht (setzt spiel.js; drinnen übernimmt das Raumlicht)
export const DRINNEN = { value: 0 };   // 1 = Kamera in einem Raum (setzt spiel.js): Fenster zeigen dann den Blick nach draußen
export const SCHNEE = { value: 0 };   // 1 = Winter: auf allem, was draußen nach oben zeigt, liegt Schnee
export const OF_UNIFORMS = { uRaumGlut: RAUMGLUT, uRaeume: RAEUME, uSchnee: SCHNEE, uDetail: { get value() { return detailTextur(); } }, uSonneI: SONNE_INNEN };

const HALLE_GLSL = /* glsl */`
uniform vec4 uSonneI;
float ofRechteck(vec2 p, vec2 a, vec2 b, float w) {
  vec2 m = smoothstep(a - w, a + w, p) * (1.0 - smoothstep(b - w, b + w, p));
  return m.x * m.y;
}
// Öffnungen in der Südwand der Halle (z = -2): Tür mit Rahmen, je ein Fenster links und rechts
float ofOeffnung(vec2 p, float w) {
  float t = ofRechteck(p, vec2(-2.3, 0.0), vec2(2.3, 2.95), w);
  float f = ofRechteck(vec2(abs(p.x), p.y), vec2(5.25, 1.05), vec2(6.75, 2.65), w);
  f *= 1.0 - 0.75 * ofRechteck(vec2(abs(p.x), p.y), vec2(5.96, 0.0), vec2(6.04, 3.0), w);
  return max(t, f);
}
float ofHalle(vec3 p) { return step(abs(p.x), 8.05) * step(-14.0, p.z) * step(p.z, -2.12) * step(p.y, 3.62); }
vec3 ofSonne(vec3 p, vec3 n) {
  if (uSonneI.w < 0.01 || ofHalle(p) < 0.5) return vec3(0.0);
  float t = (-2.0 - p.z) / uSonneI.z;
  vec3 h = p + uSonneI.xyz * t;
  float m = ofOeffnung(h.xy, 0.015 + 0.016 * t) * max(dot(n, normalize(uSonneI.xyz)), 0.0);
  float nah = exp((p.z + 2.0) * 0.28) * 0.16 * (0.5 + 0.5 * max(n.z, n.y));
  return (vec3(1.0, 0.84, 0.6) * m * 0.95 + vec3(0.8, 0.92, 1.0) * nah) * uSonneI.w;
}
`;

const FLAECHE_VERT = (vs) => vs.replace('#include <common>', '#include <common>\nattribute vec4 aFl;\nvarying vec4 vFl;')
  .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFl = aFl;');

const flaecheFrag = (statisch) => (fs) => fs
  .replace('#include <common>', '#include <common>\nvarying vec4 vFl;\nuniform sampler2D uDetail;\nuniform vec4 uRaeume[8];\nuniform float uSchnee;\nuniform float uRaumGlut;' + HALLE_GLSL)
  .replace('#include <color_fragment>', `#include <color_fragment>
  vec3 ofN = cross(dFdx(vVeilPos), dFdy(vVeilPos)); { float l = length(ofN); ofN = l > 1e-12 && l < 1e12 ? ofN / l : vec3(0.0, 1.0, 0.0); }
  {
    vec3 a = abs(ofN);
    vec2 uv = a.y > 0.6 ? vVeilPos.xz : (a.x > a.z ? vVeilPos.zy : vVeilPos.xy);
    float art = floor(vFl.z / 1000.0), hw = vFl.z - art * 1000.0, hh = vFl.w;
    vec3 c = diffuseColor.rgb;
    if (hw > 0.0005) {
      vec4 n = texture2D(uDetail, uv * 0.23);
      float fein = texture2D(uDetail, uv * 1.7).g;
      bool haupt = abs(vVeilPos.x) < 29.86 && vVeilPos.z > -29.86 && vVeilPos.z < -2.14 && vVeilPos.y < 3.7, drin = haupt, neben = false; vec4 ofR = vec4(-30.0, 30.0, -18.0, -14.0);
      if (art > 2.5 && art < 4.5 && !haupt) {   // andere Gebäude: zeigt die Wandseite in einen Raum?
        vec3 q = vVeilPos + ofN * 0.3;
        for (int i = 0; i < 6; i++) { vec4 r = uRaeume[i]; if (q.x > r.x && q.x < r.y && q.z > r.z && q.z < r.w) { neben = true; ofR = r; } }
        if (neben && art > 3.5) { art = 3.0; c = vec3(0.895, 0.845, 0.76); }
      }
      if (art > 3.5 && art < 4.5 && drin) { art = 3.0; c = vec3(0.895, 0.838, 0.747); }      // Innenseite der Außenwand: verputzt wie die anderen Wände
      if (art > 6.5) {
        // Gehweg: Betonplatten 60 × 60 cm, an der Straße ein heller Granitbord, Kaugummi und Flecken
        bool bord = abs(uv.y - 43.87) < 0.13 || abs(uv.y - 52.13) < 0.13;
        vec2 q = bord ? vec2(uv.x / 1.0, 0.5) : vec2(uv.x / 0.6 + step(0.5, fract(uv.y / 1.2)) * 0.5, uv.y / 0.6), z = floor(q), f = fract(q); float h = fract(sin(dot(z, vec2(12.9898, 78.233))) * 43758.5453), fw = max(fwidth(uv.x) + fwidth(uv.y), 0.0004);
        float d = bord ? min(f.x, 1.0 - f.x) : min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)) * 0.6;
        c = mix(vec3(0.44, 0.42, 0.385), vec3(0.58, 0.565, 0.54), bord ? 1.0 : 0.0) * (0.86 + 0.2 * h) * (0.78 + 0.42 * n.r) * (0.95 + 0.1 * fein);
        if (bord) c *= 0.9 + 0.22 * texture2D(uDetail, uv * 6.0).g;
        float kd = bord ? 1.0 : min(abs(uv.y - 43.74), abs(uv.y - 52.26)) ; c *= 1.0 - 0.42 * (1.0 - smoothstep(0.003, 0.009 + fw, min(d, kd))) * clamp(0.02 / fw, 0.0, 1.0);
        vec2 kz = floor(uv * 1.7), kf = fract(uv * 1.7) - 0.5; float kh = fract(sin(dot(kz, vec2(41.3, 17.9))) * 24634.63); c *= 1.0 - 0.25 * step(0.8, kh) * (1.0 - smoothstep(0.03, 0.045, length(kf - (kh - 0.9) * 3.0)));
        c = mix(c, c * vec3(0.72, 0.74, 0.7), smoothstep(0.56, 0.72, texture2D(uDetail, uv * 0.13).r) * 0.5);
        if (uSchnee > 0.01 && a.y > 0.6 && !drin) {   // Winter: geräumt, aber Reif und Schneereste auf den Platten
          float s1 = texture2D(uDetail, uv * 0.085 + 0.13).r, s2 = texture2D(uDetail, uv * 0.6).r, s3 = texture2D(uDetail, uv * 3.7).g; float sw = s1 * 0.7 + s2 * 0.3 + (s3 - 0.5) * 0.12;
          float grenze = 0.56 - 0.16 * smoothstep(1.2, 2.4, abs(uv.y - 48.0) - 3.0);
          c = mix(c, mix(vec3(dot(c, vec3(0.35, 0.5, 0.15))), vec3(0.8, 0.86, 0.94), 0.55), uSchnee * 0.22 * (0.7 + 0.6 * s3));
          c = mix(c, vec3(0.86, 0.91, 0.98) * (0.92 + 0.16 * s3), uSchnee * smoothstep(0.0, 0.07, sw - grenze));
        }
      } else if (art > 5.5) {
        // Sportbelag draußen: feines Gummikorn, matte Laufspuren, leichte Flecken
        float k1 = texture2D(uDetail, uv * 3.1).g, k2 = texture2D(uDetail, uv * 9.7).g, nah = 1.0 - smoothstep(6.0, 26.0, distance(vVeilPos, cameraPosition));
        float spur = smoothstep(0.56, 0.7, texture2D(uDetail, uv * vec2(0.11, 0.17) + 0.37).r), wisch = smoothstep(0.66, 0.8, texture2D(uDetail, uv * vec2(0.9, 0.35)).b);
        c *= (0.86 + 0.24 * n.r) * (1.0 + (k1 - 0.5) * 0.16 * (0.4 + 0.6 * nah) + (k2 - 0.5) * 0.18 * nah);
        c = mix(c, vec3(dot(c, vec3(0.35, 0.5, 0.15))) * vec3(1.12, 1.05, 1.0), spur * 0.12 + wisch * 0.08);
        if (uSchnee > 0.01 && a.y > 0.6 && !drin) {   // Winter: geräumt, aber Reif und Schneereste, am Rand angeweht
          float s1 = texture2D(uDetail, uv * 0.085 + 0.13).r, s2 = texture2D(uDetail, uv * 0.6).r, s3 = texture2D(uDetail, uv * 3.7).g; float sw = s1 * 0.7 + s2 * 0.3 + (s3 - 0.5) * 0.12;
          float rd = uv.x > 0.0 ? min(min(uv.x - 18.0, 40.0 - uv.x), min(uv.y - 8.0, 30.0 - uv.y)) : min(min(uv.x + 104.0, -68.0 - uv.x), min(uv.y + 34.0, 18.0 - uv.y)) * 0.6; float grenze = 0.64 - 0.34 * exp(-max(rd, 0.0) * 1.1);
          c = mix(c, mix(vec3(dot(c, vec3(0.35, 0.5, 0.15))), vec3(0.8, 0.86, 0.94), 0.55), uSchnee * 0.16 * (0.7 + 0.6 * s3));
          c = mix(c, vec3(0.86, 0.91, 0.98) * (0.92 + 0.16 * s3), uSchnee * smoothstep(0.0, 0.07, sw - grenze));
        }
      } else if (art > 4.5) {
        // Kunstrasen: gemähte Bahnen (je nach Blickrichtung hell oder dunkel), Halme aus der Nähe, abgespielte Stellen
        vec3 V = normalize(vVeilPos - cameraPosition);
        float bahn = smoothstep(-0.02, 0.02, sin((uv.y + 8.0) * 3.14159 / 2.8)) * 2.0 - 1.0, nah = 1.0 - smoothstep(4.0, 22.0, distance(vVeilPos, cameraPosition));
        c *= 1.0 + bahn * (0.075 + 0.06 * clamp(abs(V.z), 0.0, 1.0));
        float halm = texture2D(uDetail, vec2(uv.y * 0.55, uv.x * 1.9)).b, halm2 = texture2D(uDetail, vec2(uv.y * 1.3 + 0.4, uv.x * 4.3)).b, k = texture2D(uDetail, uv * 5.3).g;
        c *= (0.8 + 0.36 * n.r) * mix(1.0, 0.55 + 0.9 * (halm * 0.55 + halm2 * 0.45), nah * 0.85) * (1.0 + (k - 0.5) * 0.22 * nah);
        c = mix(c, c * vec3(1.22, 1.06, 0.8), smoothstep(0.5, 0.68, texture2D(uDetail, uv * 0.07 + 0.2).r) * 0.45);
        if (uSchnee > 0.01 && a.y > 0.6 && !drin) {   // Winter: geräumt, aber Reif und Schneereste
          float s1 = texture2D(uDetail, uv * 0.085 + 0.13).r, s2 = texture2D(uDetail, uv * 0.6).r, s3 = texture2D(uDetail, uv * 3.7).g; float sw = s1 * 0.7 + s2 * 0.3 + (s3 - 0.5) * 0.12;
          float rd = min(min(uv.x + 100.0, -72.0 - uv.x), min(uv.y + 28.0, 12.0 - uv.y)); float grenze = 0.6 - 0.3 * exp(-max(rd, 0.0) * 0.8);
          c = mix(c, mix(vec3(dot(c, vec3(0.35, 0.5, 0.15))), vec3(0.8, 0.86, 0.94), 0.55), uSchnee * 0.3 * (0.7 + 0.6 * s3));
          c = mix(c, vec3(0.86, 0.91, 0.98) * (0.92 + 0.16 * s3), uSchnee * smoothstep(0.0, 0.07, sw - grenze));
        }
      } else if (art > 3.5) {
        // Sandsteinquader: Lagen von 45 cm, versetzt, jeder Stein leicht anders
        float lage = floor(uv.y / 0.45), xx = uv.x / 0.95 + mod(lage, 2.0) * 0.5, stein = floor(xx);
        float h = fract(sin(dot(vec2(stein, lage), vec2(12.9898, 78.233))) * 43758.5453);
        vec2 f = vec2(fract(xx) * 0.95, fract(uv.y / 0.45) * 0.45);
        float d = min(min(f.x, 0.95 - f.x), min(f.y, 0.45 - f.y)), fw = max(fwidth(uv.x) + fwidth(uv.y), 0.0004);
        float fuge = (1.0 - smoothstep(0.004, 0.009 + fw, d)) * clamp(0.02 / fw, 0.0, 1.0);
        float glanz = (1.0 - smoothstep(0.008, 0.03 + fw, 0.45 - f.y)) * clamp(0.02 / fw, 0.0, 1.0);
        c *= (0.93 + 0.12 * h) * (0.88 + 0.24 * n.r) * (0.97 + 0.06 * fein);
        c = mix(c, c * vec3(1.04, 0.99, 0.9), step(0.72, h) * 0.8);
        c = mix(c, c * mix(vec3(0.9, 0.95, 1.04), vec3(1.08, 0.98, 0.86), fract(h * 7.31)), 0.7);   // Steine aus verschiedenen Lagen: grauer, wärmer
        float unten2 = (1.0 - smoothstep(0.008, 0.035 + fw, f.y)) * clamp(0.02 / fw, 0.0, 1.0), narbe = texture2D(uDetail, uv * vec2(0.9, 1.6) + h * 3.0).r;
        c *= 1.0 + (narbe - 0.5) * 0.16; c *= 1.0 - 0.34 * fuge; c *= 1.0 + 0.16 * glanz; c *= 1.0 - 0.14 * unten2;
        c *= mix(vec3(0.8, 0.82, 0.78), vec3(1.0), smoothstep(0.5, 1.7, vVeilPos.y + n.r * 0.7));   // Regenspritzer am Sockel
      } else if (art > 2.5) {
        c *= (0.955 + 0.09 * n.r) * (0.985 + 0.03 * fein);
        if (drin || neben) {
          bool gang = !neben && vVeilPos.z < -13.8 && vVeilPos.z > -18.0, halle = !neben && vVeilPos.z > -14.0 && abs(vVeilPos.x) < 7.95;
          if (a.y < 0.5) {   // Lambris: jeder Raum hat unten seine Farbe, darüber eine feine Linie (Halle und Gang: Salbeigrün)
            vec2 q = vVeilPos.xz + ofN.xz * 0.25; bool nord = q.y < -18.0;
            vec3 lf = vec3(0.30, 0.47, 0.42);
            if (neben) lf = q.y < -46.0 && q.x < 30.0 ? (q.x < 0.0 ? vec3(0.42, 0.16, 0.17) : vec3(0.28, 0.36, 0.27)) : q.x < 44.0 ? vec3(0.27, 0.44, 0.55) : q.y < -54.0 ? vec3(0.40, 0.30, 0.50) : q.y < -46.0 ? vec3(0.66, 0.45, 0.24) : vec3(0.24, 0.42, 0.52);
            else if (!gang && !halle) lf = nord ? (q.x < -16.0 ? vec3(0.24, 0.40, 0.56) : q.x < -2.0 ? vec3(0.29, 0.38, 0.27) : q.x < 8.0 ? vec3(0.55, 0.31, 0.21) : q.x < 20.0 ? vec3(0.62, 0.44, 0.19) : vec3(0.36, 0.55, 0.60))
              : (q.x < -16.0 ? vec3(0.42, 0.38, 0.55) : q.x < -8.0 ? vec3(0.66, 0.42, 0.33) : vec3(0.33, 0.50, 0.30));
            float fw = max(fwidth(vVeilPos.y), 0.0005);
            float unten = 1.0 - smoothstep(1.12 - fw, 1.12 + fw, vVeilPos.y);
            c = mix(c, lf * (0.93 + 0.14 * n.r), unten);
            c = mix(c, vec3(0.86, 0.6, 0.3), smoothstep(1.15 - fw, 1.15, vVeilPos.y) * (1.0 - smoothstep(1.185, 1.185 + fw, vVeilPos.y)) * 0.8);
          }
          c *= 1.0 - 0.26 * exp(-max(vVeilPos.y - 0.1, 0.0) * 5.0);
          if (!neben) c *= 1.0 - 0.2 * exp(-max(3.6 - vVeilPos.y, 0.0) * 4.0);
          if (a.y < 0.5) {   // Raumlicht: Ecken dunkler, Lichtkegel der Deckenlampen an der Wand, unten kühler
            if (!neben) { vec2 q = vVeilPos.xz + ofN.xz * 0.25;
              if (q.y < -18.0) ofR = q.x < -16.0 ? vec4(-30.0, -16.0, -30.0, -18.0) : q.x < -2.0 ? vec4(-16.0, -2.0, -30.0, -18.0) : q.x < 8.0 ? vec4(-2.0, 8.0, -30.0, -18.0) : q.x < 20.0 ? vec4(8.0, 20.0, -30.0, -18.0) : vec4(20.0, 30.0, -30.0, -18.0);
              else if (q.y > -14.0) ofR = q.x < -16.0 ? vec4(-30.0, -16.0, -14.0, -2.0) : q.x < -8.0 ? vec4(-16.0, -8.0, -14.0, -2.0) : q.x < 8.0 ? vec4(-8.0, 8.0, -14.0, -2.0) : vec4(8.0, 30.0, -14.0, -2.0); }
            float u = a.x > a.z ? vVeilPos.z : vVeilPos.x, u0 = a.x > a.z ? ofR.z : ofR.x, u1 = a.x > a.z ? ofR.w : ofR.y, ecke = max(min(u - u0, u1 - u), 0.0);
            float anz = max(1.0, floor((u1 - u0) / 3.4)), sch = (u1 - u0) / anz, du = (fract((u - u0) / sch) - 0.5) * sch, hoch = clamp(vVeilPos.y / 3.6, 0.0, 1.0);
            float kegel = exp(-du * du / (0.18 + 1.5 * (1.0 - hoch))) * smoothstep(0.1, 0.95, hoch);
            c *= 1.0 - 0.36 * exp(-ecke * 1.7);
            c *= mix(vec3(0.86, 0.88, 0.93), vec3(0.95, 0.94, 0.93), hoch) + vec3(0.24, 0.19, 0.11) * kegel;
          }
        }
      } else {
        vec2 p = vFl.xy;
        if (art > 1.5) {
          c *= 0.97 + 0.06 * n.r;
          vec3 V = normalize(vVeilPos - cameraPosition), R = reflect(V, ofN);
          float f = pow(1.0 - clamp(-dot(V, ofN), 0.0, 1.0), 3.0);
          c = mix(c, vec3(0.86, 0.92, 0.98), (0.05 + 0.4 * f) * smoothstep(-0.15, 0.7, R.y + (n.r - 0.5) * 0.3));
          c *= 0.9 + 0.13 * smoothstep(-hh, hh, p.y);
        } else if (art > 0.5) {
          vec2 q = hw > hh ? p : p.yx;
          vec2 vers = floor(vec2(hw, hh) * 37.0) * 0.137 + a.xy * 0.31;
          float faser = texture2D(uDetail, vec2(q.x * 0.28, q.y * 0.9) + vers).b;
          c *= 0.74 + 0.52 * faser; c *= 0.97 + 0.06 * fein;
        } else c *= (0.95 + 0.1 * n.r) * (0.985 + 0.03 * fein);
        if (a.y > 0.6 && vVeilPos.z > 44.0 && vVeilPos.z < 52.0 && vVeilPos.y < 0.12) {   // Fahrbahnmarkierung: abgefahren, Asphalt schaut durch
          float ab = texture2D(uDetail, uv * vec2(2.3, 3.1)).r * 0.4 + texture2D(uDetail, uv * 9.0).g * 0.6, rad = exp(-pow(abs(abs(uv.y - 48.0) - 1.9) - 0.75, 2.0) * 5.0);
          c = mix(c * (0.8 + 0.12 * n.r), vec3(0.2, 0.2, 0.21), smoothstep(0.58 - 0.08 * rad, 0.8, ab) * 0.6);
        }
        // helle Kante: wirkt wie eine kleine Rundung
        float kl = min(hw, hh);
        if (kl > 0.012) {
          float d = min(hw - abs(p.x), hh - abs(p.y)), fw = max(length(fwidth(p)), 0.0003), w = min(0.013, kl * 0.3);
          float k = (1.0 - smoothstep(w * 0.35, w + fw, d)) * clamp(w * 1.6 / fw, 0.0, 1.0);
          c = mix(c, c * 1.22 + 0.035, k * 0.75);
        }
      }
      if (drin && art < 2.5) c *= mix(vec3(0.76, 0.78, 0.84), vec3(1.1, 1.07, 1.0), clamp(ofN.y * 0.42 + 0.58, 0.0, 1.0)) * (0.84 + 0.16 * smoothstep(0.0, 0.9, vVeilPos.y));   // Möbel: Licht von oben, Dunkel unten
    }${statisch ? ` else {
      // Dinge aus den Modellpaketen (stehen fest): leichte Flecken und Korn statt glatter Farbflächen
      vec4 n = texture2D(uDetail, uv * 0.42);
      c *= (0.88 + 0.24 * n.r) * (0.97 + 0.06 * texture2D(uDetail, uv * 2.1).g);
    }` : ''}
    if (uSchnee > 0.01 && ofN.y > 0.45 && vVeilPos.y > 0.2) {
      bool innen = abs(vVeilPos.x) < 30.0 && vVeilPos.z > -30.0 && vVeilPos.z < -2.0 && vVeilPos.y < 8.5;
      for (int i = 0; i < 8; i++) { vec4 r = uRaeume[i]; if (vVeilPos.x > r.x && vVeilPos.x < r.y && vVeilPos.z > r.z && vVeilPos.z < r.w && vVeilPos.y < 7.0) innen = true; }
      if (abs(vVeilPos.x + 20.0) < 1.6 && abs(vVeilPos.z - 32.0) < 2.2) innen = true;   // Tischtennisplatte ist freigefegt
      if (abs(vVeilPos.x + 22.0) < 4.1 && vVeilPos.z > 40.9 && vVeilPos.z < 43.4 && vVeilPos.y < 2.55) innen = true;   // unter dem Dach der Bushaltestelle
      if (!innen) { float sn = texture2D(uDetail, vVeilPos.xz * 0.4).r; c = mix(c, vec3(0.86, 0.91, 0.98) * (0.9 + 0.2 * sn), uSchnee * smoothstep(0.45, 0.62, ofN.y) * smoothstep(0.2, 0.4, sn + 0.12)); }
    }
    float ofS = c.r + c.g + c.b;   // Randpixel fast senkrechter Flächen können ungültige Werte liefern
    if (ofS >= 0.0 && ofS < 20.0) diffuseColor.rgb = c;
  }`)
  .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  reflectedLight.directDiffuse += diffuseColor.rgb * ofSonne(vVeilPos, ofN);
  if (uRaumGlut > 0.01) {
    vec3 q = vVeilPos + ofN * 0.05; bool im = abs(q.x) < 29.86 && q.z > -29.86 && q.z < -2.14 && q.y < 3.7;
    for (int i = 0; i < 6; i++) { vec4 r = uRaeume[i]; if (q.x > r.x + 0.16 && q.x < r.y - 0.16 && q.z > r.z + 0.16 && q.z < r.w - 0.16 && q.y < 7.3) im = true; }
    if (im) reflectedLight.directDiffuse += diffuseColor.rgb * vec3(0.92, 0.74, 0.5) * (0.75 + 0.25 * abs(ofN.y)) * uRaumGlut;
  }`)
  // Weiß bleibt weiß: ganz helle Flächen laufen weich aus, statt zu überstrahlen
  .replace('#include <opaque_fragment>', '{ float hm = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)); if (hm > 0.86) outgoingLight *= (0.86 + (1.0 - exp(-(hm - 0.86) * 2.2)) * 0.13) / hm; }\n#include <opaque_fragment>');

// Zusatz für veil.patch(): Material der Welt mit gemalten Oberflächen. statisch: auch Dinge ohne aFl (fest stehende Modelle)
export const oberflaeche = (statisch = false) => ({ uniforms: OF_UNIFORMS, vertex: FLAECHE_VERT, fragment: flaecheFrag(statisch) });

// ---------- Hallenboden ----------
function zufall(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
// Terrazzo: helle Platten 60 × 60 cm mit kleinen Steinsplittern. Eine Kachel = 4 × 4 Platten = 2,4 m.
export function terrazzo() {
  const N = 1024, P = N / 4, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d'), r = zufall(77);
  const TON = ['#dfd3bd', '#e4d9c5', '#d9ccb4', '#e1d6c3'], SPLITTER = ['#b98d62', '#8d9a93', '#f6efe2', '#c9775a', '#6f8c86', '#a89a84', '#f1e4c8', '#7d7568'];
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.save(); g.beginPath(); g.rect(x * P, y * P, P, P); g.clip();
    g.fillStyle = TON[(x * 3 + y * 5 + ((x * y) % 2)) % 4]; g.fillRect(x * P, y * P, P, P);
    for (let i = 0; i < 230; i++) {
      const px = x * P + r() * P, py = y * P + r() * P, s = 1.2 + r() * r() * 5.5, a = r() * 6.3;
      g.fillStyle = SPLITTER[Math.floor(r() * SPLITTER.length)]; g.globalAlpha = 0.35 + r() * 0.45;
      g.beginPath(); for (let k = 0; k < 5; k++) { const w = a + k * 1.257, q = s * (0.6 + r() * 0.6); g.lineTo(px + Math.cos(w) * q, py + Math.sin(w) * q); } g.closePath(); g.fill();
    }
    g.globalAlpha = 1; g.restore();
  }
  g.strokeStyle = '#a99b83'; g.lineWidth = 2.4;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * P, 0); g.lineTo(i * P, N); g.moveTo(0, i * P); g.lineTo(N, i * P); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
// Einlegearbeit in der Mitte der Halle: Windrose in den Farben der Schule
export function windrose() {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), M = N / 2;
  const ring = (r0, r1, f) => { g.fillStyle = f; g.beginPath(); g.arc(M, M, r1, 0, 7); g.arc(M, M, r0, 0, 7, true); g.fill(); };
  ring(0, 500, '#e6dcc9'); ring(472, 500, '#3d6f66'); ring(452, 460, '#d9a441');
  const FARBEN = ['#2f6db0', '#2f9d8f', '#e9b949', '#e0734a'];
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; g.fillStyle = FARBEN[Math.floor(i / 2) % 4]; g.beginPath(); g.arc(M, M, 446, a + 0.012, a + Math.PI * 2 / 48 - 0.012); g.arc(M, M, 404, a + Math.PI * 2 / 48 - 0.012, a + 0.012, true); g.fill(); }
  ring(392, 396, '#3d6f66');
  const zacke = (a, l, b, f1, f2) => { for (const s of [1, -1]) { g.fillStyle = s > 0 ? f1 : f2; g.beginPath(); g.moveTo(M, M); g.lineTo(M + Math.cos(a) * l, M + Math.sin(a) * l); g.lineTo(M + Math.cos(a + s * Math.PI / 4) * b, M + Math.sin(a + s * Math.PI / 4) * b); g.closePath(); g.fill(); } };
  for (let i = 0; i < 4; i++) zacke(Math.PI / 4 + i * Math.PI / 2, 270, 84, '#d9a441', '#b9832b');
  for (let i = 0; i < 4; i++) zacke(i * Math.PI / 2, 384, 112, '#2d4f7a', '#3f78b8');
  ring(0, 54, '#e6dcc9'); ring(34, 42, '#d9a441'); ring(0, 24, '#e0734a');
  const r = zufall(5); for (let i = 0; i < 2600; i++) { const a = r() * 6.3, q = Math.sqrt(r()) * 498; g.fillStyle = r() < 0.5 ? 'rgba(255,250,235,0.35)' : 'rgba(40,30,20,0.16)'; g.fillRect(M + Math.cos(a) * q, M + Math.sin(a) * q, 1 + r() * 3, 1 + r() * 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function glanzMaterial(opt, glanz = 1) {
  const m = new THREE.MeshLambertMaterial(opt);
  const u = { value: glanz };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uDetail: { value: detailTextur() }, uSonneI: SONNE_INNEN, uGlanz: u, uRaumGlut: RAUMGLUT });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGw;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvGw = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGw;\nuniform sampler2D uDetail;\nuniform float uGlanz;\nuniform float uRaumGlut;' + HALLE_GLSL + /* glsl */`
vec3 ofSpiegel(vec3 p, vec3 R) {
  bool halle = p.z > -14.0;
  float tD = (3.6 - p.y) / max(R.y, 0.001);
  float zN = -17.9, zS = halle ? -2.18 : (abs(p.x + R.x * ((-14.0 - p.z) / (abs(R.z) < 0.001 ? 0.001 : R.z))) < 8.0 ? -2.18 : -14.1);
  float tZ = R.z > 0.0005 ? (zS - p.z) / R.z : (R.z < -0.0005 ? (zN - p.z) / R.z : 1000.0);
  float xW = halle ? 7.9 : 29.8;
  float tX = abs(R.x) > 0.0005 ? ((R.x > 0.0 ? xW : -xW) - p.x) / R.x : 1000.0;
  float t = min(tD, min(tZ, tX)), w = 0.02 + 0.03 * t;
  vec3 h = p + R * t;
  if (t == tD) {   // Decke mit Leuchten
    vec2 q = h.z > -14.0 ? vec2(mod(h.x + 4.0, 4.0) - 2.0, mod(h.z + 14.0, 4.0) - 2.0) : vec2(mod(h.x + 2.0, 4.0) - 2.0, h.z + 16.4);
    return vec3(0.66, 0.63, 0.57) + vec3(1.35, 1.25, 1.05) * ofRechteck(q, vec2(-0.6, -0.25), vec2(0.6, 0.25), w * 1.4);
  }
  if (t == tZ && R.z > 0.0) return mix(vec3(0.6, 0.56, 0.47), vec3(1.0, 1.1, 1.2) * (0.35 + 0.65 * min(uSonneI.w, 1.0)), zS > -3.0 ? ofOeffnung(h.xy, w) : 0.0);
  if (t == tZ) {
    float sp = 1.0 - smoothstep(1.95 - w, 1.95 + w, h.y);
    vec3 blau = mix(vec3(0.09, 0.27, 0.56), vec3(0.05, 0.42, 0.42), step(0.72, fract(floor(h.x / 0.6) * 0.37)));
    return mix(vec3(0.62, 0.66, 0.66), blau, sp);
  }
  return mix(vec3(0.24, 0.36, 0.32), vec3(0.64, 0.6, 0.53), smoothstep(1.12 - w, 1.12 + w, h.y));
}`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n  reflectedLight.directDiffuse += diffuseColor.rgb * ofSonne(vGw, vec3(0.0, 1.0, 0.0));')
      .replace('#include <opaque_fragment>', `{
    outgoingLight += diffuseColor.rgb * vec3(0.92, 0.74, 0.5) * uRaumGlut;
    vec3 V = normalize(vGw - cameraPosition);
    vec4 n = texture2D(uDetail, vGw.xz * 0.31);
    vec3 R = normalize(vec3(V.x + (n.r - 0.5) * 0.035, max(-V.y, 0.02), V.z + (n.b - 0.5) * 0.02));
    { bool hl = vGw.z > -14.0; vec2 dw = hl ? vec2(8.0 - abs(vGw.x), -2.15 - vGw.z) : vec2(8.0, min(vGw.z + 18.0, abs(vGw.x) < 8.0 ? 8.0 : -14.0 - vGw.z)); dw = max(dw, 0.0);
      vec2 q = hl ? vec2(mod(vGw.x + 4.0, 4.0) - 2.0, mod(vGw.z + 14.0, 4.0) - 2.0) : vec2(mod(vGw.x + 2.0, 4.0) - 2.0, vGw.z + 16.4);
      outgoingLight *= (1.0 - 0.3 * exp(-dw.x * 2.4)) * (1.0 - 0.3 * exp(-dw.y * 2.4)) * (vec3(0.9, 0.91, 0.94) + vec3(0.2, 0.17, 0.11) * exp(-dot(q, q) / 2.4)); }
    float f = 0.055 + 0.62 * pow(1.0 - clamp(-V.y, 0.0, 1.0), 2.6);
    float fuge = smoothstep(0.25, 0.42, dot(diffuseColor.rgb, vec3(0.333)));
    outgoingLight = mix(outgoingLight, ofSpiegel(vGw, R), f * uGlanz * (0.5 + 0.5 * fuge) * (0.86 + 0.28 * n.r));
  }
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'boden-glanz';
  return m;
}

// Lichtbahnen: feine schräge Schleier von der Tür zum Boden (hell oben, unten auslaufend)
export function lichtbahnen() {
  const pos = [], uv = [], L = SONNE_INNEN.value, t = 2.85 / L.y;
  for (const [x0, x1] of [[-2.2, -1.2], [-1.0, -0.1], [0.1, 1.0], [1.2, 2.2]]) {
    const A = [x0, 2.9, -2.25], B = [x1, 2.9, -2.25], C = [x1 - L.x * t, 0.12, -2.25 - t], D = [x0 - L.x * t, 0.12, -2.25 - t];
    pos.push(...A, ...D, ...C, ...A, ...C, ...B); uv.push(0, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uSonneI: SONNE_INNEN },
    vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec4 uSonneI; varying vec2 vU; void main() { float r = smoothstep(0.0, 0.3, vU.x) * (1.0 - smoothstep(0.7, 1.0, vU.x)); gl_FragColor = vec4(vec3(1.0, 0.88, 0.66) * r * smoothstep(0.0, 0.6, vU.y) * 0.035 * min(uSonneI.w, 1.0), 1.0); }',
  }));
  m.name = 'lichtbahnen'; m.renderOrder = 3; return m;
}

// ---------- Fensterglas: von außen Himmel und Wolken über dunklem Raum mit Vorhang, von innen der Blick nach draußen ----------
export function glasShader(sh) {
  Object.assign(sh.uniforms, { uDetail: { value: detailTextur() }, uSonneI: SONNE_INNEN, uGlO: HIMMEL.oben, uGlU: HIMMEL.unten, uSchneeG: SCHNEE, uDrinnen: DRINNEN, uAbendG: ABEND });
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\nuniform sampler2D uDetail;\nuniform vec4 uSonneI;\nuniform vec3 uGlO;\nuniform vec3 uGlU;\nuniform float uSchneeG;\nuniform float uDrinnen;\nuniform float uAbendG;')
    .replace('#include <opaque_fragment>', `{
    vec3 N = cross(dFdx(vWP), dFdy(vWP)); float nl = length(N); N = nl > 1e-12 && nl < 1e12 ? N / nl : vec3(0.0, 0.0, 1.0); vec3 V = normalize(vWP - cameraPosition), R = reflect(V, N);
    bool camDrin = uDrinnen > 0.5;
    vec3 r = camDrin ? V : R;
    float hoehe = r.y;
    vec3 himmel = mix(uGlU, uGlO, smoothstep(0.0, 0.55, hoehe));
    float wo = texture2D(uDetail, r.xz / (abs(hoehe) + 0.35) * 0.16 + vWP.xz * 0.004).r;
    himmel = mix(himmel, vec3(1.0), smoothstep(0.5, 0.66, wo) * 0.75);
    float wipfel = (camDrin ? -0.045 : 0.03) + (camDrin ? 0.07 : 0.1) * texture2D(uDetail, vec2(atan(r.x, r.z) * 0.9, 0.3)).r;
    himmel = mix(mix(vec3(0.16, 0.3, 0.15), vec3(0.5, 0.56, 0.6), uSchneeG) * (0.75 + 0.6 * wo), himmel, smoothstep(wipfel - 0.01, wipfel + 0.02, hoehe));
    if (camDrin) {   // Blick nach draußen: Bäume, Hecke, Hof im Schatten – weich, damit das Glas Tiefe bekommt
      float wk = atan(r.x, r.z), bn = texture2D(uDetail, vec2(wk * 1.7, 0.62)).r, bk = texture2D(uDetail, vec2(wk * 5.0, hoehe * 3.0)).r;
      float baum = -0.03 + 0.42 * smoothstep(0.52, 0.68, bn) * (0.8 + 0.4 * bk);
      vec3 laub = mix(mix(vec3(0.1, 0.2, 0.09), vec3(0.3, 0.42, 0.16), bk), mix(vec3(0.27, 0.29, 0.3), vec3(0.82, 0.87, 0.94), smoothstep(0.38, 0.62, bk)), uSchneeG);   // Winter: dunkle Zweige, Schnee darauf
      himmel = mix(laub, himmel, smoothstep(baum - 0.03, baum + 0.03, hoehe));
      float tief = clamp(-hoehe - 0.05, 0.0, 1.0); vec3 hof = mix(vec3(0.36, 0.45, 0.24), vec3(0.46, 0.43, 0.37), smoothstep(0.02, 0.12, tief)); hof = mix(hof, vec3(0.8, 0.86, 0.94), uSchneeG * 0.92) * (0.72 + 0.12 * uSchneeG + 0.5 * texture2D(uDetail, r.xz / max(-hoehe, 0.03) * 0.09).r);
      himmel = mix(hof, himmel, smoothstep(-0.075, -0.045, hoehe));
      himmel += vec3(0.05, 0.06, 0.07) * smoothstep(0.35, 0.5, fract((vWP.x + vWP.z + vWP.y * 0.6) * 0.55)) * smoothstep(0.9, 0.7, fract((vWP.x + vWP.z + vWP.y * 0.6) * 0.55));
    }
    float hell = 0.25 + 0.75 * min(uSonneI.w, 1.0);
    bool theke = vWP.x > 25.0 && vWP.x < 26.4 && vWP.z > -13.6 && vWP.z < -4.0 && vWP.y < 1.6;
    if (camDrin && (abs(N.y) > 0.6 || theke)) outgoingLight = mix(vec3(0.5, 0.56, 0.57), vec3(0.92, 0.95, 0.96), pow(1.0 - abs(dot(V, N)), 2.0)) * (0.55 + 0.45 * hell);   // liegendes Glas (Theke): spiegelt nur die helle Decke
    else if (camDrin) outgoingLight = himmel * hell * 1.05;
    else {
      vec3 M = floor(N + 0.5);   // gerundet: sonst rauscht der Zufallswert an den Seitenwänden
      float q = abs(N.z) > 0.5 ? vWP.x : vWP.z, stock = vWP.y > 4.0 ? 4.7 : 1.0, u = fract(q / 4.0) * 4.0 - 2.0, zuf = fract(sin(floor(q / 4.0) * 12.99 + stock * 7.3 + M.z * 3.1) * 43758.5);
      vec3 raum = mix(vec3(0.05, 0.07, 0.09), vec3(0.15, 0.15, 0.15), smoothstep(0.0, 2.2, vWP.y - stock));
      float falte = 0.8 + 0.2 * sin(q * 46.0), weit = 0.32 + 0.4 * zuf, vorhang = smoothstep(weit, weit + 0.05, abs(u) + 0.03 * sin(vWP.y * 3.0));
      raum = mix(raum, mix(vec3(0.62, 0.56, 0.46), vec3(0.42, 0.5, 0.52), step(0.6, zuf)) * falte, vorhang * 0.85);
      float f = 0.3 + 0.7 * pow(1.0 - clamp(abs(dot(V, N)), 0.0, 1.0), 2.0);
      outgoingLight = mix(raum * (0.4 + 0.6 * hell), himmel * hell, f);
      if (uAbendG > 0.01) {   // abends: warmes Licht in den meisten Fenstern, Vorhänge leuchten durch
        float zuf2 = fract(sin(floor(q / 4.0) * 41.3 + stock * 3.7 + M.x * 5.1 + M.z * 2.3) * 24634.6), an = step(stock > 2.0 ? 0.34 : 0.1, zuf2), hoch = clamp((vWP.y - stock) / 2.2, 0.0, 1.0);
        vec3 li = mix(vec3(1.0, 0.62, 0.26), vec3(1.0, 0.86, 0.6), hoch) * (0.55 + 0.6 * hoch) * mix(1.0, 0.72 * falte, vorhang) * (0.85 + 0.3 * zuf);
        outgoingLight = mix(outgoingLight, li + himmel * f * 0.15, uAbendG * an * 0.92);
      }
    }
  }
#include <opaque_fragment>`);
}

// ---------- Horizont: Hügel, Waldränder, ein Kirchturm und die drei Sendemasten von Junglinster ----------
export function horizont() {
  const W = 4096, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = zufall(31);
  const welle = (seed, a) => { const q = zufall(seed), p = [1, 2, 3, 5, 8, 13].map((k) => [k, q() * 6.3, (0.4 + q()) / Math.sqrt(k)]); return (x) => p.reduce((s, [k, f, m]) => s + Math.sin(x / W * Math.PI * 2 * k + f) * m, 0) * a; };
  const huegel = (basis, a, seed, oben, unten, baeume) => {
    const f = welle(seed, a), v = g.createLinearGradient(0, basis - a * 3, 0, H); v.addColorStop(0, oben); v.addColorStop(1, unten); g.fillStyle = v;
    g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 6) g.lineTo(x, basis + f(x)); g.lineTo(W, H); g.fill();
    if (baeume) { const [farbe, dicht, gr] = baeume; g.fillStyle = farbe; for (let x = 0; x < W; x += 4) { if (Math.sin(x * 0.0061359 * 3 + seed) + Math.sin(x * 0.0061359 * 7 + seed * 2) * 0.6 < 1 - dicht * 2) continue; const h = gr * (0.6 + r() * 0.8); g.beginPath(); g.ellipse(x, basis + f(x) - h * 0.3, h * 0.55, h, 0, 0, 7); g.fill(); } }
    return f;
  };
  huegel(262, 13, 11, '#a9c3d3', '#b4cbd3', null);
  const f2 = huegel(296, 15, 23, '#8fb098', '#9dbb98', ['#7a9f88', 0.5, 9]);
  // Dorf: kleine helle Häuser mit Kirchturm
  for (const dx of [2900, 640]) { for (let i = 0; i < 16; i++) { const x = dx + (i - 8) * 13 + r() * 6, y = 300 + f2(x), b = 9 + r() * 5; g.fillStyle = r() < 0.5 ? '#ece4d6' : '#e0d2bd'; g.fillRect(x, y - 8, b, 10); g.fillStyle = r() < 0.6 ? '#6c6f80' : '#a5705c'; g.beginPath(); g.moveTo(x - 1.5, y - 8); g.lineTo(x + b / 2, y - 14); g.lineTo(x + b + 1.5, y - 8); g.fill(); }
    const y = 298 + f2(dx); g.fillStyle = '#e6dccb'; g.fillRect(dx - 3, y - 26, 8, 28); g.fillStyle = '#5a5f74'; g.beginPath(); g.moveTo(dx - 5, y - 26); g.lineTo(dx + 1, y - 46); g.lineTo(dx + 7, y - 26); g.fill(); }
  // Felder
  const f3 = huegel(338, 15, 37, '#a6bf72', '#8fb060', ['#5f8a55', 0.42, 14]);
  for (let i = 0; i < 26; i++) { const x = r() * W, b = 90 + r() * 170; g.fillStyle = ['rgba(222,200,120,0.45)', 'rgba(130,168,84,0.5)', 'rgba(196,206,130,0.4)'][i % 3]; g.beginPath(); g.moveTo(x, 352 + f3(x)); g.lineTo(x + b, 352 + f3(x + b)); g.lineTo(x + b * 1.3, 392 + f3(x + b)); g.lineTo(x - b * 0.2, 392 + f3(x)); g.fill(); }
  huegel(410, 9, 41, '#7fa557', '#7dab52', ['#4d7a45', 0.62, 20]);
  const bild = (winter) => {
    let q = c; if (winter) { q = document.createElement('canvas'); q.width = W; q.height = H; const w = q.getContext('2d'); w.drawImage(c, 0, 0);
      // Winter: Felder und Wiesen werden weiß, Wälder und Hecken bleiben als dunkle, bläuliche Streifen stehen
      const d = w.getImageData(0, 190, W, H - 190), p = d.data; for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const l = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255, s = Math.min(1, Math.max(0, (l - 0.44) / 0.17)), k = s * s * (3 - 2 * s), fern = Math.max(0, 1 - i / 4 / W / 130); p[i] = 116 + 114 * k + 20 * fern * (1 - k); p[i + 1] = 134 + 102 * k + 20 * fern * (1 - k); p[i + 2] = 150 + 95 * k + 16 * fern * (1 - k); }
      w.putImageData(d, 0, 190); }
    const t = new THREE.CanvasTexture(q); t.wrapS = THREE.RepeatWrapping; t.repeat.x = WDH; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  const RAD = 380, WDH = 3, HOCH = RAD * Math.PI * 2 * H / W / WDH;
  const g2 = new THREE.CylinderGeometry(RAD, RAD, HOCH, 64, 1, true);
  const m = new THREE.Mesh(g2, new THREE.MeshBasicMaterial({ map: bild(false), side: THREE.BackSide, transparent: true, fog: false, depthWrite: false }));
  m.position.set(0, HOCH / 2 - HOCH * 0.14, -10); m.renderOrder = -5; m.name = 'horizont'; m.frustumCulled = false;
  // Sendemasten von Junglinster: drei schlanke Gittermasten, rot-weiß, im Südosten
  const teile = [], farben = [];
  for (const [a, h] of [[0.36, 62], [0.415, 66], [0.47, 61]]) for (let i = 0; i < 11; i++) {
    const q = new THREE.BoxGeometry(1.5 - i * 0.09, h / 11, 1.5 - i * 0.09).toNonIndexed(); q.translate(Math.sin(a) * 372, 12 + (i + 0.5) * h / 11, Math.cos(a) * 372); q.deleteAttribute('uv'); teile.push(q);
    const f = new THREE.Color(i % 2 ? '#e4eaee' : '#cf8f8c'); for (let k = 0; k < 36; k++) farben.push(f.r, f.g, f.b);
  }
  const mg = new THREE.BufferGeometry(), po = new Float32Array(teile.length * 108); teile.forEach((q, i) => po.set(q.attributes.position.array, i * 108));
  mg.setAttribute('position', new THREE.BufferAttribute(po, 3)); mg.setAttribute('color', new THREE.Float32BufferAttribute(farben, 3));
  const masten = new THREE.Mesh(mg, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); masten.material.color = m.material.color; masten.position.y = -m.position.y; masten.name = 'sendemasten'; masten.frustumCulled = false; m.add(masten);
  const sommer = m.material.map; let win = null;
  m.userData.winter = (an) => { if (an && !win) win = bild(true); m.material.map = an ? win : sommer; };
  return m;
}

// ---------- Glänzende Böden für alle übrigen Räume: dieselbe Idee wie in der Halle, Raum und Leuchten kommen als Werte ----------
// raum: { x0, x1, z0, z1, decke } · lampen: { x, z, sx, sz, nx, nz, hx, hz } (Raster) · fenster: [Nord, Süd] im Haupthaus
export function raumMaterial(opt, { raum, lampen, fenster = [0, 0], glanz = 0.6, rau = 1 }) {
  const m = new THREE.MeshLambertMaterial(opt), L = lampen || { x: 0, z: 0, sx: 1, sz: 1, nx: 1, nz: 1, hx: 0, hz: 0 };
  const U = { uDetail: { value: detailTextur() }, uSonneI: SONNE_INNEN, uRa: { value: new THREE.Vector4(raum.x0, raum.x1, raum.z0, raum.z1) }, uRd: { value: new THREE.Vector4(raum.decke, glanz, rau, 0) },
    uLa: { value: new THREE.Vector4(L.x, L.z, L.sx, L.sz) }, uLb: { value: new THREE.Vector4(L.nx - 1, L.nz - 1, L.hx, L.hz) }, uFe: { value: new THREE.Vector2(...fenster) }, uRaumGlut: RAUMGLUT };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGw;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvGw = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGw;\nuniform sampler2D uDetail;\nuniform vec4 uSonneI;\nuniform vec4 uRa;\nuniform vec4 uRd;\nuniform vec4 uLa;\nuniform vec4 uLb;\nuniform vec2 uFe;\nuniform float uRaumGlut;' + /* glsl */`
float rmR(vec2 p, vec2 a, vec2 b, float w) { vec2 m = smoothstep(a - w, a + w, p) * (1.0 - smoothstep(b - w, b + w, p)); return m.x * m.y; }
vec3 rmSpiegel(vec3 p, vec3 R) {
  float tD = (uRd.x - p.y) / max(R.y, 0.001);
  float tZ = abs(R.z) > 0.0005 ? ((R.z > 0.0 ? uRa.w : uRa.z) - p.z) / R.z : 1000.0;
  float tX = abs(R.x) > 0.0005 ? ((R.x > 0.0 ? uRa.y : uRa.x) - p.x) / R.x : 1000.0;
  float t = min(tD, min(tZ, tX)), w = (0.03 + 0.045 * t) * uRd.z;
  vec3 h = p + R * t, wand = mix(vec3(0.3, 0.29, 0.26), vec3(0.6, 0.57, 0.5), smoothstep(0.9 - w, 1.1 + w, h.y));
  if (t == tD) {
    vec2 k = clamp(floor((h.xz - uLa.xy) / uLa.zw + 0.5), vec2(0.0), uLb.xy), q = h.xz - uLa.xy - k * uLa.zw;
    return vec3(0.6, 0.57, 0.52) + (uLb.z > 0.0 ? vec3(1.35, 1.25, 1.05) * rmR(q, -uLb.zw, uLb.zw, w) / (1.0 + max(0.0, uRd.z - 1.0) * 0.5) : vec3(0.0));
  }
  if (t == tZ) {
    float f = R.z > 0.0 ? uFe.y : uFe.x;
    if (f > 0.5) wand = mix(wand, vec3(1.0, 1.1, 1.2) * (0.3 + 0.7 * min(uSonneI.w, 1.0)), rmR(vec2(abs(fract(h.x / 4.0) * 4.0 - 2.0), h.y), vec2(-1.0, 1.0), vec2(0.8, 2.7), w));
  }
  return wand;
}`).replace('#include <opaque_fragment>', `{
    outgoingLight += diffuseColor.rgb * vec3(0.92, 0.74, 0.5) * uRaumGlut;
    vec3 V = normalize(vGw - cameraPosition);
    vec4 n = texture2D(uDetail, vGw.xz * 0.31);
    {   // Raumlicht: unter den Lampen hell, an den Wänden und in den Ecken dunkler
      vec2 dw = max(min(vGw.xz - uRa.xz, uRa.yw - vGw.xz), 0.0), k = clamp(floor((vGw.xz - uLa.xy) / uLa.zw + 0.5), vec2(0.0), uLb.xy), q = vGw.xz - uLa.xy - k * uLa.zw;
      float pool = uLb.z > 0.0 ? exp(-dot(q, q) / 2.6) : 0.4;
      outgoingLight *= (1.0 - 0.4 * exp(-dw.x * 2.0)) * (1.0 - 0.4 * exp(-dw.y * 2.0)) * (vec3(0.82, 0.835, 0.89) + vec3(0.34, 0.28, 0.17) * pool);
      if (uSonneI.w > 0.01) {   // Tageslicht: Sonnenflecken unter den Südfenstern, kühler Himmelsschein an jeder Fensterwand
        float zs = uFe.y * exp(-max(uRa.w - vGw.z, 0.0) * 0.42) + uFe.x * exp(-max(vGw.z - uRa.z, 0.0) * 0.42); outgoingLight += diffuseColor.rgb * vec3(0.78, 0.92, 1.05) * zs * 0.2 * uSonneI.w;
        if (uFe.y > 0.5) { float t = (uRa.w - vGw.z) / uSonneI.z; vec3 h = vGw + uSonneI.xyz * t; float wx = abs(fract(h.x / 4.0) * 4.0 - 2.0), w = 0.014 + 0.014 * t;
          float m = rmR(vec2(wx, h.y), vec2(-1.0, 1.0), vec2(0.8, 2.7), w) * smoothstep(0.03 - w, 0.03 + w, wx) * smoothstep(0.03 - w, 0.03 + w, abs(h.y - 2.15));
          outgoingLight += diffuseColor.rgb * vec3(1.35, 1.08, 0.72) * m * uSonneI.w; }
      }
    }
    vec3 R = normalize(vec3(V.x + (n.r - 0.5) * 0.04 * uRd.z, max(-V.y, 0.02), V.z + (n.b - 0.5) * 0.025 * uRd.z));
    float f = 0.05 + 0.55 * pow(1.0 - clamp(-V.y, 0.0, 1.0), 2.8);
    float fuge = smoothstep(0.02, 0.16, dot(diffuseColor.rgb, vec3(0.333)));
    outgoingLight = mix(outgoingLight, rmSpiegel(vGw, R), clamp(f * uRd.y * (0.35 + 0.65 * fuge) * (0.8 + 0.4 * n.r), 0.0, 0.8));
  }
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'boden-raum';
  return m;
}
// Bodenbilder: feine Dielen, Fischgrät, kleine Fliesen
function korn(g, N, r, staerke) { const img = g.getImageData(0, 0, N, N), d = img.data; for (let i = 0; i < d.length; i += 4) { const k = (r() - 0.5) * staerke; d[i] += k; d[i + 1] += k; d[i + 2] += k; } g.putImageData(img, 0, 0); }
const bildTextur = (c) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
function brett(g, x, y, b, l, r, ton) {   // ein Brett: Grundton, Maserung längs y
  const t = 0.86 + r() * 0.26, w = (r() - 0.5) * 14;
  g.fillStyle = `rgb(${ton[0] * t + w | 0},${ton[1] * t | 0},${ton[2] * t - w | 0})`; g.fillRect(x + 0.8, y + 0.8, b - 1.6, l - 1.6);
  for (let k = 0; k < 7; k++) { const xx = x + 2 + r() * (b - 4), s = (r() - 0.5) * 5; g.strokeStyle = r() < 0.6 ? 'rgba(92,58,28,' + (0.08 + r() * 0.16) + ')' : 'rgba(255,226,180,0.12)'; g.lineWidth = 0.6 + r() * 1.4; g.beginPath(); g.moveTo(xx, y + 1); g.bezierCurveTo(xx + s, y + l * 0.3, xx - s, y + l * 0.7, xx + s * 0.4, y + l - 1); g.stroke(); }
}
export function parkett(ton = [196, 148, 98]) {   // 3 × 3 m je Kachel, Dielen 12,5 cm breit
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), r = zufall(91); g.fillStyle = '#5e4128'; g.fillRect(0, 0, N, N);
  const B = N / 24; for (let i = 0; i < 24; i++) { const l = [N * 0.36, N * 0.27, N * 0.37]; let y = -r() * N * 0.3; const start = y; for (let k = 0; k < 6 && y < N; k++) { const q = l[(k + i) % 3]; brett(g, i * B, y, B, q, r, ton); y += q; } if (start < 0) { /* oben angeschnitten: Kachelnaht liegt in einer Fuge */ g.fillStyle = '#5e4128'; g.fillRect(i * B, 0, B, 1); } }
  korn(g, N, r, 9); return bildTextur(c);
}
export function fischgraet(ton = [176, 124, 78]) {   // 1,6 × 1,6 m je Kachel
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.fillStyle = '#53381f'; g.fillRect(0, 0, N, N);
  const b = N / 16, l = b * 4;   // Stäbe 10 × 40 cm im Treppenmuster (nahtlos: Periode 8 Stäbe)
  for (let i = -8; i < 24; i++) for (let j = -3; j < 5; j++) {
    const m = ((i % 8) + 8) % 8, q = zufall(100 + m * 31), q2 = zufall(900 + m * 17);
    const x = i * b + j * 8 * b * 0 + 0, y0 = i * b + j * 8 * b;
    brett(g, x, y0 - 0, b, l, q, ton);
    g.save(); g.translate(x + b, y0); g.rotate(-Math.PI / 2); brett(g, -b, 0, b, l, q2, ton); g.restore();
  }
  korn(g, N, zufall(8), 9); return bildTextur(c);
}
export function kleinFliesen(f1, f2) {   // 4 × 4 Fliesen je Kachel
  const N = 512, P = N / 4, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), r = zufall(13); g.fillStyle = '#a49e93'; g.fillRect(0, 0, N, N);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.fillStyle = (x + y) % 2 ? f2 : f1; g.fillRect(x * P + 1.3, y * P + 1.3, P - 2.6, P - 2.6); g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,' + r() * 0.1 + ')' : 'rgba(60,40,20,' + r() * 0.07 + ')'; g.fillRect(x * P + 1.3, y * P + 1.3, P - 2.6, P - 2.6);
    for (let k = 0; k < 5; k++) { g.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,0.13)' : 'rgba(90,75,60,0.09)'; g.lineWidth = 1 + r() * 3; const px = x * P + 6 + r() * (P - 12), py = y * P + 6 + r() * (P - 12); g.save(); g.beginPath(); g.rect(x * P + 1.3, y * P + 1.3, P - 2.6, P - 2.6); g.clip(); g.beginPath(); g.moveTo(px, py); g.bezierCurveTo(px + 20, py + r() * 30, px + 40, py - r() * 30, px + 80, py + (r() - 0.5) * 60); g.stroke(); g.restore(); }
  }
  korn(g, N, r, 7); return bildTextur(c);
}

// Werkstattboden: gestrichener Estrich mit Dehnfugen, Farbrollen-Schlieren, Ölflecken und Reifenspuren
export function estrich() {   // 6 × 6 m je Kachel
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), r = zufall(57); g.fillStyle = '#8b9a9b'; g.fillRect(0, 0, N, N);
  const rund = (x, y, q, f) => { for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q); gr.addColorStop(0, f); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x + dx - q, y + dy - q, q * 2, q * 2); } };
  for (let i = 0; i < 60; i++) rund(r() * N, r() * N, 60 + r() * 170, r() < 0.5 ? 'rgba(160,176,176,0.2)' : 'rgba(60,74,78,0.13)');
  for (let i = 0; i < 240; i++) { const x = r() * N, y = r() * N; g.strokeStyle = r() < 0.5 ? 'rgba(220,232,230,0.06)' : 'rgba(30,40,46,0.07)'; g.lineWidth = 3 + r() * 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 20, y + 60 + r() * 200); g.stroke(); }
  for (let i = 0; i < 13; i++) { const x = r() * N, y = r() * N; rund(x, y, 10 + r() * 26, 'rgba(24,22,20,0.26)'); for (let k = 0; k < 7; k++) rund(x + (r() - 0.5) * 90, y + (r() - 0.5) * 90, 2 + r() * 5, 'rgba(24,22,20,0.36)'); }
  for (let i = 0; i < 9; i++) rund(r() * N, r() * N, 5 + r() * 9, ['rgba(217,105,63,0.75)', 'rgba(233,185,73,0.7)', 'rgba(47,109,176,0.65)'][i % 3]);
  for (let i = 0; i < 6; i++) { const x = r() * N; g.strokeStyle = 'rgba(22,24,28,0.13)'; g.lineWidth = 15; for (const d of [0, 78]) { g.beginPath(); g.moveTo(x + d, 0); g.bezierCurveTo(x + d + 40, N * 0.3, x + d - 40, N * 0.7, x + d, N); g.stroke(); } }
  for (let i = 0; i < 160; i++) { const x = r() * N, y = r() * N, a = r() * 6.3, l = 6 + r() * 34; g.strokeStyle = 'rgba(232,240,240,' + (0.08 + r() * 0.16) + ')'; g.lineWidth = 0.8 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  g.fillStyle = 'rgba(30,38,44,0.75)'; for (const p of [0, N / 2]) { g.fillRect(p - 2, 0, 4, N); g.fillRect(0, p - 2, N, 4); } g.fillStyle = 'rgba(220,230,230,0.22)'; for (const p of [0, N / 2]) { g.fillRect(p + 2, 0, 2, N); g.fillRect(0, p + 2, N, 2); }
  korn(g, N, r, 13); return bildTextur(c);
}

// Hallenbelag: fast weiß, wird mit der Feldfarbe multipliziert (Korn, Schlieren von Sohlen)
let _belag = null;
export function belagBild() {
  if (_belag) return _belag;
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), r = zufall(41); g.fillStyle = '#f1f1f1'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(40,40,60,0.012)'; g.beginPath(); g.ellipse(r() * N, r() * N, 30 + r() * 90, 14 + r() * 40, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 70; i++) { const x = r() * N, y = r() * N, a = r() * 6.3, l = 8 + r() * 26; g.strokeStyle = 'rgba(20,20,30,' + (0.05 + r() * 0.09) + ')'; g.lineWidth = 1 + r() * 2.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 4, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  korn(g, N, r, 12); return (_belag = bildTextur(c));
}

// Rinde: senkrechte Furchen, unten dunkler und leicht bemoost
export const RINDE = (fs) => fs.replace('#include <common>', '#include <common>\nuniform sampler2D uDetail;\nuniform float uSchnee;').replace('#include <color_fragment>', `#include <color_fragment>
  { float rs = vVeilPos.x * 0.8 + vVeilPos.z * 0.66, rr = texture2D(uDetail, vec2(vVeilPos.y * 0.34 + rs * 0.12, rs * 0.85)).b, rm = texture2D(uDetail, vVeilPos.xz * 0.3 + vVeilPos.y * 0.21).r;
    float l = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
    vec3 c = mix(vec3(l) * vec3(1.18, 1.0, 0.8), diffuseColor.rgb, 0.45) * (0.5 + 1.05 * rr);
    c = mix(c, vec3(0.16, 0.2, 0.07), smoothstep(0.52, 0.72, rm) * (1.0 - smoothstep(0.3, 1.6, vVeilPos.y)) * 0.6);
    if (uSchnee > 0.01) {   // Schnee liegt oben auf den Ästen und weht an eine Seite des Stamms
      vec3 rn = cross(dFdx(vVeilPos), dFdy(vVeilPos)); float rl = length(rn); rn = rl > 1e-12 && rl < 1e12 ? rn / rl : vec3(0.0);
      float oben = smoothstep(0.34, 0.72, rn.y + (rr - 0.5) * 0.35), seite = smoothstep(0.55, 0.95, dot(normalize(vec3(rn.x, 0.0001, rn.z)), vec3(-0.6, 0.0, -0.8)) + (rm - 0.5) * 1.1) * 0.12;
      c = mix(c, vec3(0.86, 0.91, 0.98) * (0.88 + 0.24 * rr), uSchnee * max(oben * smoothstep(0.5, 1.1, vVeilPos.y), seite)); }
    diffuseColor.rgb = c; }`);

// ---------- Brunnen: gedrehte Steinformen, Wasser mit Wellen und Himmelsspiegelung ----------
export function brunnen(material) {
  const gr = new THREE.Group(); gr.name = 'hofbrunnen';
  const dreh = (punkte, farbe, seg = 72) => {
    const g = new THREE.LatheGeometry(punkte.map(([r, y]) => new THREE.Vector2(r, y)), seg).toNonIndexed(); g.deleteAttribute('uv');
    const n = g.attributes.position.count, col = new Float32Array(n * 3), c = new THREE.Color(farbe); for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); const m = new THREE.Mesh(g, material); m.castShadow = m.receiveShadow = true; gr.add(m); return m;
  };
  dreh([[2.95, 0.06], [2.95, 0.16], [2.78, 0.2], [2.7, 0.26], [2.68, 0.5], [2.74, 0.58], [2.86, 0.62], [2.9, 0.68], [2.9, 0.76], [2.84, 0.81], [2.48, 0.81], [2.42, 0.77], [2.4, 0.7], [2.4, 0.3]], '#d8cbb0');   // Becken
  dreh([[0.62, 0.3], [0.6, 0.66], [0.44, 0.74], [0.3, 0.86], [0.27, 1.04], [0.34, 1.14], [0.6, 1.22], [0.92, 1.36], [1.04, 1.5], [1.06, 1.56], [1.0, 1.6], [0.93, 1.57], [0.9, 1.5]], '#e0d5bd');   // Säule und Schale
  dreh([[0.14, 1.4], [0.15, 1.6], [0.09, 1.66], [0.12, 1.74], [0.05, 1.8], [0, 1.8]], '#cbbd9f', 24);
  const zeit = { value: 0 }, eis = { value: 0 };
  const wasser = new THREE.ShaderMaterial({ uniforms: { uZeit: zeit, uEis: eis, uDetail: { value: detailTextur() }, uGlO: HIMMEL.oben, uGlU: HIMMEL.unten, uSonneI: SONNE_INNEN },
    vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */`uniform float uZeit; uniform float uEis; uniform sampler2D uDetail; uniform vec3 uGlO; uniform vec3 uGlU; uniform vec4 uSonneI; varying vec3 vW;
    void main() {
      vec2 p = vW.xz - vec2(-8.0, 18.0); float r = length(p), z = uZeit * (1.0 - uEis);
      float a = texture2D(uDetail, vW.xz * 0.45 + z * vec2(0.03, 0.021)).r, b = texture2D(uDetail, vW.xz * 0.8 - z * vec2(0.024, 0.036)).r;
      float ring = sin(r * 13.0 - z * 5.0) * exp(-abs(r - 1.4) * 1.3) * 0.5;
      vec3 N = normalize(vec3((a - 0.5) * 0.9 + ring * p.x / max(r, 0.1) * 0.25, 1.0, (b - 0.5) * 0.9 + ring * p.y / max(r, 0.1) * 0.25)), V = normalize(vW - cameraPosition), R = reflect(V, N);
      float f = 0.12 + 0.75 * pow(1.0 - clamp(-dot(V, N), 0.0, 1.0), 3.0), hell = 0.2 + 0.8 * min(uSonneI.w, 1.0);
      vec3 tief = mix(vec3(0.03, 0.2, 0.27), vec3(0.12, 0.42, 0.45), smoothstep(0.35, 0.65, a * 0.6 + b * 0.4)) * hell;
      float kaustik = pow(1.0 - abs(a - b) * 2.0, 14.0) * 0.3; tief += vec3(0.5, 0.9, 0.85) * kaustik * hell;
      vec3 c = mix(tief, mix(uGlU, uGlO, smoothstep(0.0, 0.6, R.y)) * hell, f);
      c += vec3(1.0, 0.95, 0.8) * pow(max(dot(R, normalize(uSonneI.xyz)), 0.0), 90.0) * 1.2 * uSonneI.w;
      c = mix(c, vec3(0.9, 0.95, 1.0) * hell, smoothstep(0.08, 0.0, abs(r - 2.4)) * 0.35);
      c = mix(c, mix(vec3(0.72, 0.84, 0.92), vec3(0.95, 0.98, 1.0), a) * hell, uEis * 0.85);
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  for (const [r, y] of [[2.42, 0.6], [0.95, 1.53]]) { const w = new THREE.Mesh(new THREE.CircleGeometry(r, 48), wasser); w.rotation.x = -Math.PI / 2; w.position.y = y; gr.add(w); }
  gr.position.set(-8, 0, 18); gr.userData.zeit = zeit; gr.userData.eis = eis; return gr;
}
// Schnee auf Laub und Nadeln: liegt auf den Blättern, die nach oben zeigen, darunter bleibt das Grün sichtbar
export const LAUBSCHNEE = (fs) => fs.replace('#include <common>', '#include <common>\nuniform sampler2D uDetail;\nuniform float uSchnee;\nuniform float uHerbst;\nvarying float vStamm;').replace('#include <color_fragment>', `#include <color_fragment>
  { float kd = distance(vVeilPos, cameraPosition); if (kd < 2.8 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > smoothstep(2.2, 2.8, kd)) discard; }   // Laub direkt vor der Kamera löst sich auf
  { float bl = texture2D(uDetail, vVeilPos.xz * 0.34 + vVeilPos.y * 0.23).r;   // Sommer: jeder Baum ein eigenes Grün, helle Spitzen außen, tiefe Mitte innen
    vec3 gr = diffuseColor.rgb * mix(vec3(0.95, 1.02, 0.9), vec3(1.45, 1.22, 0.72), clamp(vStamm * 0.75 + (bl - 0.4) * 0.9, 0.0, 1.0));
    #ifdef LUMO_TRANS
      gr *= mix(0.42, 1.28, smoothstep(0.25, 1.0, vLumoLeaf + (bl - 0.5) * 0.25));
    #endif
    diffuseColor.rgb = gr; }
  // Herbst: jeder Baum hat seine eigene Farbe (Gold, Orange, Rot, noch grünlich), einzelne Blattbüschel weichen ab
  if (uHerbst > 0.01) { float hl = clamp(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)) * 3.4, 0.0, 1.35), hn = texture2D(uDetail, vVeilPos.xz * 0.21 + vVeilPos.y * 0.17).r, hk = clamp(vStamm + (hn - 0.5) * 0.9, 0.0, 1.0);
    vec3 hf = mix(vec3(0.45, 0.47, 0.06), vec3(0.86, 0.5, 0.035), smoothstep(0.0, 0.28, hk)); hf = mix(hf, vec3(0.84, 0.25, 0.025), smoothstep(0.4, 0.72, hk)); hf = mix(hf, vec3(0.55, 0.065, 0.03), smoothstep(0.78, 1.0, hk));
    diffuseColor.rgb = mix(diffuseColor.rgb, hf * (0.45 + 0.75 * hl), uHerbst); }
  if (uHerbst < -0.5) {   // Winter: die Krone wird zu feinem Geäst mit Schnee darauf
    vec2 qa = vec2(vVeilPos.x + vVeilPos.z * 0.6, vVeilPos.y * 0.62) * 0.62, qb = vec2(vVeilPos.x * 0.6 - vVeilPos.z, vVeilPos.y * 0.55) * 0.74 + 0.37;
    float za = abs(texture2D(uDetail, qa).r - 0.5), zb = abs(texture2D(uDetail, qb).r - 0.47), wz = 0.013 + 0.0011 * distance(vVeilPos, cameraPosition); float zz = min(za, zb);
    if (zz > wz) discard; float dick = 1.0 - zz / wz, so2 = texture2D(uDetail, vVeilPos.xz * 1.3).r;
    diffuseColor.rgb = mix(vec3(0.17, 0.1, 0.065) * (0.6 + 0.7 * dick), vec3(0.84, 0.89, 0.96), smoothstep(0.42, 0.62, so2) * 0.85);
  } else if (uSchnee > 0.01) { vec3 ln = cross(dFdx(vVeilPos), dFdy(vVeilPos)); float ll = length(ln); float hoch = ll > 1e-12 && ll < 1e12 ? abs(ln.y / ll) : 0.0;
    float sn = texture2D(uDetail, vVeilPos.xz * 0.9 + vVeilPos.y * 0.13).r; diffuseColor.rgb = mix(diffuseColor.rgb * 0.85, vec3(0.84, 0.9, 0.98), uSchnee * (0.3 + 0.62 * smoothstep(0.3, 0.8, hoch + (sn - 0.5) * 0.7))); }`);
