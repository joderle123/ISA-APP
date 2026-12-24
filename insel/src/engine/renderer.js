// Renderer, Qualitätsstufen, FPS-Überwachung, Größenanpassung (inkl. iPad-Drehung) und der Post-Stack (Stil-Bibel §13):
//   niedrig: direkt rendern (Toon-Rampe/Rim/Farbkorrektur im Material)
//   mittel:  RenderPass → Kontur (Tiefenkante 0.75×) → Bloom (¼) → Tone-Mapping+Grade+Vignette → FXAA
//   hoch:    RenderPass → Kontur (1.0×) → Bloom (½) → Tone-Mapping+Grade+Vignette → FXAA
// rr.attachPost({ scene, camera, veil }) baut den Stack; rr.render() zeichnet; renderer.render(scene, camera) von außen
// (Fotomodus, Tests) läuft automatisch durch den Stack. Die Farbkorrektur kommt aus veil.uniforms (der Himmel setzt sie).
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { FXAAPass } from 'three/examples/jsm/postprocessing/FXAAPass.js';

export const QUALITY = {
  low: {
    name: 'low', label: 'Niedrig', pixelRatio: 1, shadows: false, shadowSize: 0,
    vegetation: 0.4, terrainCell: 3.2, drawDistance: 380, waterSegments: 110, antialias: true,
    grassDistance: 55, particles: 0.5,
    post: false, outline: 0, bloom: 0, bloomScale: 0.5,
  },
  medium: {
    name: 'medium', label: 'Mittel', pixelRatio: 1.5, shadows: true, shadowSize: 2048,
    vegetation: 0.7, terrainCell: 2.5, drawDistance: 480, waterSegments: 150, antialias: false,
    grassDistance: 80, particles: 0.8,
    post: true, outline: 0.8, bloom: 0.22, bloomScale: 0.5, ao: 0.8, dof: 0.9, rays: 0.5,
  },
  high: {
    name: 'high', label: 'Hoch', pixelRatio: 2, shadows: true, shadowSize: 4096,
    vegetation: 1, terrainCell: 2.0, drawDistance: 600, waterSegments: 190, antialias: false,
    grassDistance: 110, particles: 1,
    post: true, outline: 1.0, bloom: 0.32, bloomScale: 1.0, ao: 1.0, dof: 1, rays: 0.62,
  },
};
// Kontur-Breite in Gerätepixeln: mindestens 1 px (sonst trifft die Abtastung denselben Texel und die Linie verschwindet)
const outlinePx = (q, dpr) => Math.max(1, q.outline * dpr);
export const QUALITY_ORDER = ['low', 'medium', 'high'];

function readSetting() {
  try { return JSON.parse(localStorage.getItem('lumo.settings') || '{}').quality || 'auto'; } catch (e) { return 'auto'; }
}

// Startstufe bestimmen: URL (?q=) > Einstellung > automatische Erkennung
export function detectQuality() {
  const params = new URLSearchParams(location.search);
  const q = params.get('q');
  if (q && QUALITY[q]) return { name: q, forced: true, reason: 'url' };
  const s = readSetting();
  if (QUALITY[s]) return { name: s, forced: true, reason: 'setting' };
  let gpu = '';
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
    gpu = (ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : (gl ? gl.getParameter(gl.RENDERER) : '')) || '';
  } catch (e) { /* egal */ }
  const ua = navigator.userAgent;
  const isIPad = /iPad/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isMobile = isIPad || /iPhone|Android|Mobile/.test(ua);
  const mem = navigator.deviceMemory || 4;
  const cores = navigator.hardwareConcurrency || 4;
  if (/SwiftShader|llvmpipe|Software/i.test(gpu)) return { name: 'low', forced: false, reason: 'software', gpu };
  if (isMobile) return { name: cores >= 6 ? 'medium' : 'low', forced: false, reason: 'mobile', gpu };
  if (mem <= 2 || cores <= 2) return { name: 'low', forced: false, reason: 'weak', gpu };
  if (/Intel/i.test(gpu) && !/Iris Xe|Arc/i.test(gpu)) return { name: 'medium', forced: false, reason: 'igpu', gpu };
  return { name: 'high', forced: false, reason: 'desktop', gpu };
}

// ---- Kontur-Pass (§4): Tiefenkanten (Silhouetten, auch diagonal abgetastet) + Knicke aus der zweiten Tiefenableitung,
// Farbe = Albedo × 0.38 mit Sättigung × 1.2 (nie schwarz), nachts Richtung #10142E; ab 60–110 m ausgeblendet
// (Luftperspektive). Läuft im linearen Raum vor dem Bloom, damit Leuchtendes über die Linie strahlt.
const OUTLINE_SHADER = {
  uniforms: {
    tDiffuse: { value: null }, tDepth: { value: null }, uTexel: { value: new THREE.Vector2(1 / 1024, 1 / 1024) },
    uNear: { value: 0.3 }, uFar: { value: 1600 }, uThick: { value: 1 }, uStrength: { value: 1 }, uNight: { value: 0 }, uDunkel: { value: 0.12 }, uKnick: { value: 0.65 },
  },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform vec2 uTexel;
    uniform float uNear; uniform float uFar; uniform float uThick; uniform float uStrength; uniform float uNight; uniform float uDunkel; uniform float uKnick;
    varying vec2 vUv;
    float linD(vec2 uv) {
      float z = texture2D(tDepth, uv).x;
      return (2.0 * uNear * uFar) / (uFar + uNear - (z * 2.0 - 1.0) * (uFar - uNear));
    }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      // ungültige Pixel (NaN/unendlich) nie weitergeben: der Bloom würde sie über das ganze Bild verteilen
      float summe = c.r + c.g + c.b; if (!(summe >= 0.0 && summe < 3000.0)) c = vec4(0.4, 0.4, 0.4, 1.0);
      float dc = linD(vUv);
      vec2 o = uTexel * uThick;
      float dl = linD(vUv - vec2(o.x, 0.0)), dr = linD(vUv + vec2(o.x, 0.0));
      float du = linD(vUv + vec2(0.0, o.y)), dd = linD(vUv - vec2(0.0, o.y));
      vec2 od = o * 0.7071;
      float d1a = linD(vUv + od), d1b = linD(vUv - od), d2a = linD(vUv + vec2(od.x, -od.y)), d2b = linD(vUv + vec2(-od.x, od.y));
      // Silhouette: ein Nachbar liegt deutlich weiter hinten → dieses Pixel liegt am Rand des näheren Objekts
      float dmax = max(max(max(dl, dr), max(du, dd)), max(max(d1a, d1b), max(d2a, d2b)));
      float jump = (dmax - dc) / (dc * 0.04 + 0.22);
      float edge = smoothstep(0.9, 2.0, jump);
      // Knicke (Dachkanten, Kisten, Klippenkanten): zweite Ableitung der Tiefe, relativ zur ersten
      float d2 = abs(dl + dr - 2.0 * dc) + abs(du + dd - 2.0 * dc);
      float d1 = abs(dr - dl) + abs(du - dd);
      float crease = d2 / (d1 * 0.35 + dc * 0.012 + 0.02);
      edge = max(edge, smoothstep(1.5, 2.8, crease) * uKnick);
      float fade = 1.0 - smoothstep(60.0, 110.0, dc);
      edge *= fade * uStrength;
      // Wolken, Rauch und Gewitterturm schreiben Alpha < 0.995 (Marker): keine Kontur (§5.2 – keine Ballon-Ränder)
      edge *= step(0.995, c.a);
      float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
      vec3 oc = max(mix(vec3(l), c.rgb, 1.25), vec3(0.0)) * uDunkel;
      oc = max(oc, vec3(0.0025));
      oc = mix(oc, vec3(0.0052, 0.0070, 0.0273), uNight * 0.4);
      // Leuchtendes (über 1.0) bekommt keine Kontur
      edge *= 1.0 - smoothstep(0.9, 1.4, max(c.r, max(c.g, c.b)));
      gl_FragColor = vec4(mix(c.rgb, oc, edge), c.a);
    }`,
};
class OutlinePass extends ShaderPass {
  constructor() { super(OUTLINE_SHADER); }
  setSize(w, h) { this.uniforms.uTexel.value.set(1 / w, 1 / h); }
  render(renderer, writeBuffer, readBuffer, dt, mask) {
    this.uniforms.tDepth.value = readBuffer.depthTexture;
    super.render(renderer, writeBuffer, readBuffer, dt, mask);
  }
}

// ---- Tiefen-Pass (Grafik-Durchgang 12.11.2026): zwei Dinge aus dem Tiefenbild, in einem Durchlauf.
// 1) Umgebungsverdeckung: Ecken, Fugen und der Boden unter Figuren und Dingen werden weich dunkler – die Welt bekommt
//    Tiefe und alles „steht“ auf dem Boden. Gegenüberliegende Abtastpaare: auf einer ebenen Fläche heben sie sich auf
//    (kein falsches Abdunkeln schräger Böden), in Kehlen und an Kontaktkanten nicht.
// 2) Schärfentiefe (nur in Szenen, uDof > 0): Vorder- und Hintergrund werden weich, das Gesicht bleibt scharf (Kino-Bild).
const TIEFE_SHADER = {
  uniforms: {
    tDiffuse: { value: null }, tDepth: { value: null }, uTexel: { value: new THREE.Vector2(1 / 1024, 1 / 1024) },
    uNear: { value: 0.3 }, uFar: { value: 1600 }, uAO: { value: 0.7 }, uRadius: { value: 0.55 }, uProj: { value: 1 },
    uDof: { value: 0 }, uFocus: { value: 6 }, uNight: { value: 0 },
    uRays: { value: 0 }, uSunUv: { value: new THREE.Vector2(0.5, 0.8) }, uSunCol: { value: new THREE.Vector3(1, 0.85, 0.6) },
  },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform vec2 uTexel;
    uniform float uNear; uniform float uFar; uniform float uAO; uniform float uRadius; uniform float uProj;
    uniform float uDof; uniform float uFocus; uniform float uNight;
    uniform float uRays; uniform vec2 uSunUv; uniform vec3 uSunCol;
    varying vec2 vUv;
    float linD(vec2 uv) {
      float z = texture2D(tDepth, uv).x;
      return (2.0 * uNear * uFar) / (uFar + uNear - (z * 2.0 - 1.0) * (uFar - uNear));
    }
    float paar(vec2 o, float d) {
      float a = linD(vUv + o), b = linD(vUv - o);
      // Ausreißer (weit vorn stehende Dinge) zählen nicht: sonst gäbe es Höfe um Figuren
      float lim = 0.9 + d * 0.05;
      a = max(a, d - lim); b = max(b, d - lim);
      float v = d - 0.5 * (a + b);
      return smoothstep(0.012 + d * 0.004, 0.16 + d * 0.02, v);
    }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      float d = linD(vUv);
      float aspect = uTexel.x / uTexel.y;
      // Radius in Bildkoordinaten: Weltradius × Projektion / Tiefe (in der Ferne mindestens 2 Texel)
      float r = max(uRadius * uProj / d, uTexel.y * 2.0);
      float occ = 0.0;
      if (uAO > 0.0 && d < 140.0 && c.a > 0.995) {
        vec2 s = vec2(aspect, 1.0);
        occ += paar(vec2(1.0, 0.0) * r * s, d);
        occ += paar(vec2(0.0, 1.0) * r * s, d);
        occ += paar(vec2(0.7071, 0.7071) * r * s, d);
        occ += paar(vec2(0.7071, -0.7071) * r * s, d);
        occ += paar(vec2(0.9239, 0.3827) * r * 0.5 * s, d);
        occ += paar(vec2(-0.3827, 0.9239) * r * 0.5 * s, d);
        occ += paar(vec2(0.3827, 0.9239) * r * 1.7 * s, d) * 0.6;
        occ += paar(vec2(0.9239, -0.3827) * r * 1.7 * s, d) * 0.6;
        occ = clamp(occ / 4.6, 0.0, 1.0);
        occ *= 1.0 - smoothstep(70.0, 140.0, d);
        // Leuchtendes (Lampen, Feuer, Himmel) wird nicht verdunkelt
        occ *= 1.0 - smoothstep(0.9, 1.5, max(c.r, max(c.g, c.b)));
      }
      // Schattenfarbe statt Schwarz: kühl am Tag, tiefblau in der Nacht (gemalter Look)
      vec3 tint = mix(vec3(0.42, 0.36, 0.56), vec3(0.30, 0.32, 0.62), uNight);
      vec3 col = c.rgb * mix(vec3(1.0), tint, occ * uAO);
      if (uDof > 0.001) {
        float coc = clamp(abs(d - uFocus) / max(uFocus, 1.0) - 0.22, 0.0, 1.0) * uDof;
        if (coc > 0.01) {
          vec2 px = uTexel * coc * 11.0;
          vec3 acc = col; float wsum = 1.0;
          // pro Pixel gedrehtes Muster (Interleaved Gradient Noise): statt Treppenkanten ein feines, filmartiges Korn
          float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832;
          for (int i = 0; i < 12; i++) {
            float fi = float(i);
            float ang = fi * 2.39996 + jit, rad = sqrt((fi + 0.5) / 12.0);
            vec2 uv = vUv + vec2(cos(ang), sin(ang)) * rad * px;
            // Scharfes aus dem Vordergrund darf nicht in den unscharfen Hintergrund bluten
            float ds = linD(uv);
            float w = step(uFocus * 1.15, ds) + step(ds, uFocus * 0.7) + 0.15;
            acc += texture2D(tDiffuse, uv).rgb * w; wsum += w;
          }
          col = mix(col, acc / wsum, smoothstep(0.0, 0.25, coc));
        }
      }
      // 3) Lichtstrahlen: Himmelslicht aus Richtung der Sonne fällt zwischen Bäumen und Dächern durch (stark bei tiefer Sonne)
      if (uRays > 0.001) {
        vec2 dir = uSunUv - vUv;
        float nah = 1.0 - smoothstep(0.0, 1.15, length(dir * vec2(aspect, 1.0)));
        if (nah > 0.0) {
          vec2 st = dir / 16.0 * 0.92;
          vec2 uv = vUv; float acc = 0.0, w = 1.0;
          for (int i = 0; i < 16; i++) {
            uv += st;
            float himmel = step(uFar * 0.45, linD(uv));
            vec3 s = texture2D(tDiffuse, uv).rgb;
            acc += himmel * min(dot(s, vec3(0.3, 0.59, 0.11)), 4.0) * w;
            w *= 0.94;
          }
          col += uSunCol * (acc / 16.0) * uRays * nah * nah;
        }
      }
      gl_FragColor = vec4(col, c.a);
    }`,
};
class TiefePass extends ShaderPass {
  constructor() { super(TIEFE_SHADER); }
  setSize(w, h) { this.uniforms.uTexel.value.set(1 / w, 1 / h); }
  render(renderer, writeBuffer, readBuffer, dt, mask) {
    this.uniforms.tDepth.value = readBuffer.depthTexture;
    super.render(renderer, writeBuffer, readBuffer, dt, mask);
  }
}

// ---- Abschluss-Pass: Tone-Mapping + sRGB (wie OutputPass), danach Farbkorrektur (dieselbe Formel wie lumoGrade in den
// Materialien, aber fürs ganze Bild inkl. Sprites/Partikel), weiche S-Kurve (gemalter Kontrast: satte Schatten, klare
// Lichter, Mitten unverändert), weiche Vignette, Dithering.

// ---- Look-Pass (Annexe, Grafik-Etappe 1 „Look-Probe“): ein Durchgang nach der Farbkorrektur, im Bildraum.
//   A „comic“:    kräftige Konturen (Kontur-Pass), Farbflächen (Helligkeit in Stufen), Rasterpunkte in den Schatten
//   B „skizze“:   dünne Linie, Schraffur in den Schatten, Papierkorn und warmer Papierton, gedeckte Farben
//   C „weich“:    keine Konturen, weiche Toon-Stufen, hellere Farben
// Werte als Uniforms → Look-Regler im Debug-Modus. Leistung: ein Vollbild-Durchgang, ein Texturzugriff.
export const LOOKS = {
  aus: { kontur: 1, konturDicke: 1, stufen: 0, raster: 0, schraffur: 0, papier: 0, korn: 0, saett: 1, hell: 1, weich: 0, ao: 1, pastell: 0 },
  comic: { kontur: 0.7, konturDicke: 1.25, konturDunkel: 0.45, konturKnick: 0.3, stufen: 4, raster: 4.2, schraffur: 0, papier: 0, korn: 0, saett: 1.2, hell: 1.08, weich: 0.08, ao: 0.6, pastell: 0 },   // A „Comic“, leichter gestimmt (Entscheidung 17.11.)
  skizze: { kontur: 0.9, konturDicke: 0.8, stufen: 0, raster: 0, schraffur: 4.5, papier: 0.9, korn: 0.1, saett: 0.55, hell: 1.04, weich: 0, ao: 0.5, pastell: 0.05 },
  // klar (Standard ab 20.11.): saubere Flächen, feine Kontur, keine Stufen/Raster – Gesichter bleiben ruhig, nichts flimmert
  klar: { kontur: 0.75, konturDicke: 0.9, konturDunkel: 0.3, konturKnick: 0.45, stufen: 0, raster: 0, schraffur: 0, papier: 0, korn: 0, saett: 1.06, hell: 1.02, weich: 0, ao: 0.7, pastell: 0 },
  weich: { kontur: 0, konturDicke: 1, stufen: 4, raster: 0, schraffur: 0, papier: 0, korn: 0, saett: 1.12, hell: 1.08, weich: 0.9, ao: 0.25, pastell: 0.1 },
};
const LOOK_SHADER = {
  uniforms: {
    tDiffuse: { value: null }, uStufen: { value: 0 }, uRaster: { value: 0 }, uSchraffur: { value: 0 }, uPapier: { value: 0 },
    uKorn: { value: 0 }, uSaett: { value: 1 }, uHell: { value: 1 }, uWeich: { value: 0 }, uDpr: { value: 1 }, uPastell: { value: 0 },
  },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uStufen; uniform float uRaster; uniform float uSchraffur; uniform float uPapier;
    uniform float uKorn; uniform float uSaett; uniform float uHell; uniform float uWeich; uniform float uDpr; uniform float uPastell;
    varying vec2 vUv;
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      vec3 col = c.rgb;
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(l), col, uSaett) * uHell;
      l = dot(col, vec3(0.299, 0.587, 0.114));
      // Farbflächen: Helligkeit in Stufen, der Farbton bleibt (weich = Übergänge geglättet)
      if (uStufen > 0.5) {
        float x = l * uStufen;
        float f = fract(x);
        float b = floor(x) + smoothstep(0.5 - 0.5 * uWeich - 0.02, 0.5 + 0.5 * uWeich + 0.02, f);
        float lq = b / uStufen;
        col *= clamp(mix(lq, l, 0.25) / max(l, 0.002), 0.0, 2.0);
        l = dot(col, vec3(0.299, 0.587, 0.114));
      }
      vec2 px = gl_FragCoord.xy / uDpr;
      // Rasterpunkte in den Schatten (45° gedrehtes Punktraster)
      if (uRaster > 0.0) {
        vec2 p = mat2(0.7071, -0.7071, 0.7071, 0.7071) * px / uRaster;
        float d = length(fract(p) - 0.5);
        float dunkel = 1.0 - smoothstep(0.06, 0.3, l);   // nur in echten Schatten, nicht auf mittleren Farben
        float r = sqrt(dunkel) * 0.5;
        float punkt = 1.0 - smoothstep(r - 0.05, r + 0.05, d);
        col *= 1.0 - punkt * 0.32;
      }
      // Schraffur in den Schatten (diagonal, zweite Lage im Tiefschatten), leicht unruhig
      if (uSchraffur > 0.0) {
        float wob = (hash(floor(px / 23.0)) - 0.5) * 1.6;
        float s1 = abs(fract((px.x + px.y + wob) / uSchraffur) - 0.5);
        float s2 = abs(fract((px.x - px.y - wob) / (uSchraffur * 1.3)) - 0.5);
        float a1 = (1.0 - smoothstep(0.08, 0.16, s1)) * (1.0 - smoothstep(0.28, 0.5, l));
        float a2 = (1.0 - smoothstep(0.08, 0.16, s2)) * (1.0 - smoothstep(0.12, 0.3, l));
        col *= 1.0 - (a1 * 0.45 + a2 * 0.38);
      }
      // Papier: warmer Ton und Korn
      if (uPapier > 0.0) {
        float g = hash(floor(px / 1.5)) * 0.6 + hash(floor(px / 7.0)) * 0.4;
        col = mix(col, col * vec3(1.0, 0.955, 0.86) + vec3(0.035, 0.03, 0.02), uPapier);
        col += (g - 0.5) * uKorn;
      }
      col = mix(col, vec3(1.0, 0.97, 0.94), uPastell);
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), c.a);
    }`,
};

const FINAL_SHADER = {
  uniforms: {
    tDiffuse: { value: null }, toneMappingExposure: { value: 1 },
    uGradeLift: { value: new THREE.Vector3() }, uGradeGain: { value: new THREE.Vector3(1, 1, 1) }, uGradeSat: { value: 1 }, uGradeContrast: { value: 1 },
    uVignette: { value: 0.24 }, uCurve: { value: 0.26 }, uTime: { value: 0 },
  },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse;
    uniform vec3 uGradeLift; uniform vec3 uGradeGain; uniform float uGradeSat; uniform float uGradeContrast;
    uniform float uVignette; uniform float uCurve; uniform float uTime;
    varying vec2 vUv;
    #include <tonemapping_pars_fragment>
    float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      #if defined(LUMO_ACES)
        c.rgb = ACESFilmicToneMapping(c.rgb);
      #elif defined(LUMO_AGX)
        c.rgb = AgXToneMapping(c.rgb);
      #else
        c.rgb = NeutralToneMapping(c.rgb);
      #endif
      c = sRGBTransferOETF(c);
      // S-Kurve: Schatten satter, Lichter klarer; ganz dunkle Töne bleiben lesbar (weicher Fuß, nie reines Schwarz)
      vec3 s3 = c.rgb * c.rgb * (3.0 - 2.0 * c.rgb);
      s3 = max(s3, c.rgb * 0.72);
      c.rgb = mix(c.rgb, s3, uCurve);
      float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
      c.rgb = mix(vec3(l), c.rgb, uGradeSat);
      c.rgb = (c.rgb - 0.5) * uGradeContrast + 0.5;
      c.rgb = c.rgb * uGradeGain + uGradeLift * (1.0 - l);
      vec2 q = vUv - 0.5;
      float vig = 1.0 - smoothstep(0.16, 0.62, dot(q, q)) * uVignette;
      c.rgb *= vig;
      c.rgb += (hash12(gl_FragCoord.xy + fract(uTime) * 3.0) - 0.5) * (1.5 / 255.0);
      gl_FragColor = clamp(c, 0.0, 1.0);
    }`,
};

export function createRenderer({ canvas, quality: qInfo, events, look: startLook }) {
  let q = QUALITY[qInfo.name];
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: q.antialias,
    powerPreference: 'high-performance',
    stencil: false,
    preserveDrawingBuffer: /[?&]test/.test(location.search),
  });
  // Neutrales Tone-Mapping (Khronos PBR Neutral): Farben bleiben bis ~0.8 unverändert, Lichter rollen weich ab –
  // die Sättigung der gemalten Paletten bleibt erhalten (ACES entsättigt und dunkelt die Mitten).
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = q.shadows;
  renderer.shadowMap.type = THREE.PCFShadowMap;   // weich über shadow.radius (PCFSoft gibt es in r186 nicht mehr)
  renderer.setClearColor(0x88aacc, 1);
  // Draw-Calls/Dreiecke über alle Pässe eines Bildes zählen (renderer.info lesen Tests und das Debug-Panel)
  renderer.info.autoReset = false;

  const size = { w: 1, h: 1, aspect: 1, portrait: false };
  const resizeCbs = [];

  // ---- Post-Stack ----
  const post = { active: false, composer: null, outline: null, bloom: null, final: null, fxaa: null, scene: null, camera: null, veil: null, night: 0 };
  function disposePost() {
    if (post.composer) {
      for (const p of post.composer.passes) if (p.dispose) p.dispose();
      post.composer.renderTarget1.dispose(); post.composer.renderTarget2.dispose();
    }
    post.composer = null; post.outline = null; post.tiefe = null; post.bloom = null; post.final = null; post.look = null; post.fxaa = null;
    post.active = false;
    if (post.veil) post.veil.uniforms.uLumoPost.value = 0;
  }
  // Look (Annexe): aus der Adresse (?look=comic|skizze|weich) oder per rr.setLook(); Werte einzeln per rr.lookWerte
  let aktLook = (new URLSearchParams(location.search).get('look') || startLook || 'aus');
  if (!LOOKS[aktLook]) aktLook = 'aus';
  const lookWerte = { ...LOOKS[aktLook] };
  function wendeLook() {
    const w = lookWerte;
    if (post.outline) { post.outline.uniforms.uStrength.value = q.outline > 0 ? w.kontur : 0; post.outline.uniforms.uThick.value = outlinePx(q, renderer.getPixelRatio()) * w.konturDicke; post.outline.uniforms.uDunkel.value = w.konturDunkel ?? 0.12; post.outline.uniforms.uKnick.value = w.konturKnick ?? 0.65; post.outline.enabled = q.outline > 0 && w.kontur > 0; }
    if (post.look) {
      const u = post.look.uniforms;
      u.uStufen.value = w.stufen; u.uRaster.value = renderer.getPixelRatio() >= 2 ? w.raster : 0;   // Punkte nur bei scharfem Bild – sonst wirken sie wie Schmutz (Handy) u.uSchraffur.value = w.schraffur; u.uPapier.value = w.papier;
      u.uKorn.value = w.korn; u.uSaett.value = w.saett; u.uHell.value = w.hell; u.uWeich.value = w.weich; u.uPastell.value = w.pastell || 0;
      if (post.tiefe) post.tiefe.uniforms.uAO.value = (q.ao || 0) * (w.ao == null ? 1 : w.ao);
      post.look.enabled = aktLook !== 'aus' || Object.keys(LOOKS.aus).some((k) => w[k] !== LOOKS.aus[k]);
    }
  }
  function buildPost() {
    disposePost();
    if (!q.post || !post.scene || !post.camera) return;
    const dpr = renderer.getPixelRatio();
    const w = Math.max(1, Math.round(size.w * dpr)), h = Math.max(1, Math.round(size.h * dpr));
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: true, stencilBuffer: false, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
    rt.texture.name = 'lumo.rt1';
    const composer = new EffectComposer(renderer, rt);
    composer.setPixelRatio(dpr);
    composer.setSize(size.w, size.h);
    composer.addPass(new RenderPass(post.scene, post.camera));
    const outline = new OutlinePass();
    outline.uniforms.uThick.value = outlinePx(q, dpr);
    outline.uniforms.uStrength.value = q.outline > 0 ? 1 : 0;
    outline.uniforms.uNear.value = post.camera.near; outline.uniforms.uFar.value = post.camera.far;
    outline.enabled = q.outline > 0;
    composer.addPass(outline);
    // Tiefe: Umgebungsverdeckung (immer mit Post) und Schärfentiefe in Szenen (rr.setDof)
    const tiefe = new TiefePass();
    tiefe.uniforms.uAO.value = q.ao || 0;
    tiefe.uniforms.uNear.value = post.camera.near; tiefe.uniforms.uFar.value = post.camera.far;
    tiefe.material.toneMapped = false;
    tiefe.enabled = (q.ao || 0) > 0 || dof.amount > 0;
    composer.addPass(tiefe);
    const bloom = new UnrealBloomPass(new THREE.Vector2(w * q.bloomScale, h * q.bloomScale), q.bloom, 0.45, 1.06);
    // Bloom in halber/viertel Auflösung: die Mips sind ohnehin geblurrt, das spart auf dem iPad viel Füllrate
    const bloomSetSize = bloom.setSize.bind(bloom);
    bloom.setSize = (bw, bh) => bloomSetSize(Math.max(2, Math.round(bw * q.bloomScale)), Math.max(2, Math.round(bh * q.bloomScale)));
    bloom.enabled = q.bloom > 0;
    composer.addPass(bloom);
    const final = new ShaderPass(FINAL_SHADER);
    if (post.veil) {
      const u = post.veil.uniforms;
      final.uniforms.uGradeLift = u.uGradeLift; final.uniforms.uGradeGain = u.uGradeGain;
      final.uniforms.uGradeSat = u.uGradeSat; final.uniforms.uGradeContrast = u.uGradeContrast;
      final.material.uniforms = final.uniforms;
    }
    final.material.defines = renderer.toneMapping === THREE.ACESFilmicToneMapping ? { LUMO_ACES: '' } : renderer.toneMapping === THREE.AgXToneMapping ? { LUMO_AGX: '' } : {};
    // Tone-Mapping und sRGB macht der Pass selbst (sonst würde three die Chunks beim Zeichnen auf den Bildschirm doppelt einfügen)
    final.material.toneMapped = false;
    outline.material.toneMapped = false;
    composer.addPass(final);
    const look = new ShaderPass(LOOK_SHADER);
    look.material.toneMapped = false;
    look.enabled = aktLook !== 'aus';
    composer.addPass(look);
    const fxaa = new FXAAPass();
    composer.addPass(fxaa);
    composer.setSize(size.w, size.h);
    Object.assign(post, { composer, outline, tiefe, bloom, final, look, fxaa, active: true });
    wendeLook(); look.uniforms.uDpr.value = dpr;
    if (post.veil) post.veil.uniforms.uLumoPost.value = 1;
    return composer;
  }

  function measure() {
    const vv = window.visualViewport;
    const w = Math.round(vv ? vv.width : window.innerWidth) || window.innerWidth;
    const h = Math.round(vv ? vv.height : window.innerHeight) || window.innerHeight;
    return { w: Math.max(1, w), h: Math.max(1, h) };
  }
  function resize() {
    const m = measure();
    const dpr = Math.min(window.devicePixelRatio || 1, q.pixelRatio * r.dprScale);
    renderer.setPixelRatio(dpr);
    renderer.setSize(m.w, m.h, true);
    size.w = m.w; size.h = m.h; size.aspect = m.w / m.h; size.portrait = m.h > m.w;
    if (post.composer) {
      post.composer.setPixelRatio(dpr);
      post.composer.setSize(m.w, m.h);
      if (post.outline) post.outline.uniforms.uThick.value = outlinePx(q, dpr);
      if (post.look) post.look.uniforms.uDpr.value = dpr;
      wendeLook();
    }
    resizeCbs.forEach((cb) => cb(size));
    events && events.emit('resize', size);
  }
  let resizeTimer = 0;
  const scheduleResize = () => {
    resize();
    clearTimeout(resizeTimer);
    // iOS meldet die endgültige Größe nach dem Drehen verzögert
    resizeTimer = setTimeout(resize, 350);
  };
  window.addEventListener('resize', scheduleResize);
  window.addEventListener('orientationchange', scheduleResize);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', scheduleResize);

  // ---- FPS-Überwachung: stuft nach anhaltend < 40 fps herunter ----
  const monitor = {
    enabled: !qInfo.forced,
    fps: 60, frameMs: 16.7,
    samples: [], windowStart: 0, frames: 0, lowWindows: 0, highWindows: 0, graceUntil: 0,
    downgrades: 0, upgraded: false, mobile: qInfo.reason === 'mobile',
  };
  function tickMonitor(realDt) {
    const now = performance.now();
    monitor.frameMs = monitor.frameMs * 0.95 + realDt * 1000 * 0.05;
    if (!monitor.windowStart) monitor.windowStart = now;
    monitor.frames++;
    const span = now - monitor.windowStart;
    if (span >= 2000) {
      monitor.fps = (monitor.frames * 1000) / span;
      monitor.frames = 0; monitor.windowStart = now;
      if (!monitor.enabled || document.hidden || now < monitor.graceUntil) return;
      if (monitor.fps < 40) monitor.lowWindows++; else monitor.lowWindows = 0;
      // Einmal vorsichtig hochstufen, wenn stabil 60 fps (Mobilgeräte höchstens „mittel“)
      if (monitor.fps >= 57) monitor.highWindows++; else monitor.highWindows = 0;
      const maxUp = monitor.mobile ? 'medium' : 'high';
      if (monitor.highWindows >= 4 && !monitor.downgrades && !monitor.upgraded && q.name !== maxUp && q.name !== 'high') {
        monitor.upgraded = true;
        monitor.highWindows = 0;
        r.setQuality(QUALITY_ORDER[QUALITY_ORDER.indexOf(q.name) + 1], { auto: true });
        return;
      }
      if (monitor.lowWindows >= 3) {
        monitor.lowWindows = 0;
        const i = QUALITY_ORDER.indexOf(q.name);
        if (r.dprScale > 0.75 && q.pixelRatio * r.dprScale > 1) {
          // Erst die Auflösung senken
          r.dprScale = 0.75; resize(); monitor.graceUntil = now + 5000;
          events && events.emit('quality:auto', { name: q.name, step: 'resolution' });
        } else if (i > 0) {
          monitor.downgrades++;
          r.dprScale = 1;
          r.setQuality(QUALITY_ORDER[i - 1], { auto: true });
        } else if (r.dprScale > 0.6 && (window.devicePixelRatio || 1) > 1) {
          r.dprScale = 0.6; resize(); monitor.graceUntil = now + 5000;
        }
      }
    }
  }

  const dof = { amount: 0, focus: 6, now: 0, focusNow: 6 };
  const sunV = new THREE.Vector3(); let rayNow = 0;
  // renderer.render(scene, camera) von außen (Fotomodus, Tests) läuft durch den Post-Stack; innen (RenderPass) direkt
  const rawRender = renderer.render.bind(renderer);
  let inPost = false;
  renderer.render = (scene, camera) => {
    if (post.active && !inPost && scene === post.scene && camera === post.camera) {
      inPost = true;
      try { post.composer.render(); } finally { inPost = false; }
    } else rawRender(scene, camera);
  };

  const r = {
    renderer,
    // Look (Annexe): 'aus' | 'comic' | 'skizze' | 'weich'; lookWerte einzeln ändern, dann wendeLook()
    setLook(name) { if (!LOOKS[name]) return; aktLook = name; Object.assign(lookWerte, LOOKS[name]); wendeLook(); },
    get look() { return aktLook; },
    lookWerte,
    wendeLook,
    // Schärfentiefe für Szenen: amount 0..1, focus = Abstand der scharfen Ebene in Metern (0 = aus)
    setDof(amount = 0, focus = 6) { dof.amount = Math.max(0, Math.min(1, amount)); if (focus > 0) dof.focus = focus; },
    get dof() { return dof; },
    size,
    monitor,
    post,
    dprScale: 1,
    get quality() { return q; },
    get qualityName() { return q.name; },
    onResize(cb) { resizeCbs.push(cb); cb(size); },
    resize,
    tickMonitor,
    // Post-Stack an Szene/Kamera/Schleier hängen (einmal nach dem Weltaufbau)
    attachPost({ scene, camera, veil }) {
      post.scene = scene; post.camera = camera; post.veil = veil || null;
      buildPost();
      return post;
    },
    // Ein Bild zeichnen (Stack oder direkt); night steuert die Konturfarbe
    render(opts = {}) {
      renderer.info.reset();
      if (post.active) {
        if (post.outline) { post.outline.uniforms.uNight.value = opts.night || 0; post.outline.uniforms.uNear.value = post.camera.near; post.outline.uniforms.uFar.value = post.camera.far; }
        if (post.tiefe) {
          const u = post.tiefe.uniforms, cam = post.camera;
          u.uNear.value = cam.near; u.uFar.value = cam.far; u.uNight.value = opts.night || 0;
          u.uProj.value = 0.5 / Math.tan((cam.fov * Math.PI) / 360);
          // Schärfentiefe weich ein- und ausblenden
          dof.now += (dof.amount - dof.now) * 0.12; dof.focusNow += (dof.focus - dof.focusNow) * 0.15;
          u.uDof.value = dof.now < 0.01 ? 0 : dof.now * (q.dof || 0); u.uFocus.value = dof.focusNow;
          // Lichtstrahlen: Sonne im Bild? Je tiefer sie steht, desto stärker
          let rays = 0;
          if (opts.sun && (q.rays || 0) > 0) {
            sunV.copy(opts.sun).multiplyScalar(900).add(cam.position).project(cam);
            if (sunV.z < 1 && Math.abs(sunV.x) < 1.5 && Math.abs(sunV.y) < 1.5) {
              u.uSunUv.value.set(sunV.x * 0.5 + 0.5, sunV.y * 0.5 + 0.5);
              const tief = 1 - Math.min(1, Math.max(0, opts.sun.y) * 1.5);
              rays = q.rays * (0.3 + 0.7 * tief) * (1 - (opts.night || 0)) * Math.min(1, Math.max(0, opts.sun.y * 12 + 0.6));
              if (opts.sunColor) u.uSunCol.value.set(opts.sunColor.r, opts.sunColor.g, opts.sunColor.b);
            }
          }
          rayNow += (rays - rayNow) * 0.08;
          u.uRays.value = rayNow < 0.004 ? 0 : rayNow;
          post.tiefe.enabled = (q.ao || 0) > 0 || u.uDof.value > 0 || u.uRays.value > 0;
        }
        if (post.final) post.final.uniforms.uTime.value = opts.time || 0;
        if (post.final) post.final.uniforms.toneMappingExposure.value = renderer.toneMappingExposure;
        inPost = true;
        try { post.composer.render(); } finally { inPost = false; }
      } else if (post.scene) rawRender(post.scene, post.camera);
    },
    // Qualität wechseln (Pixeldichte, Schatten, Vegetation, Sichtweite, Post-Stack; Terrain bleibt)
    setQuality(name, opts = {}) {
      if (!QUALITY[name]) return;
      const prev = q;
      q = QUALITY[name];
      if (!opts.auto) monitor.enabled = !!opts.enableAuto;
      renderer.shadowMap.enabled = q.shadows;
      renderer.shadowMap.needsUpdate = true;
      monitor.graceUntil = performance.now() + 6000;
      resize();
      if (post.scene) buildPost();
      events && events.emit('quality', { name: q.name, prev: prev.name, auto: !!opts.auto, quality: q });
    },
    // Kleine Pause der Überwachung (z. B. während Weltaufbau)
    grace(ms) { monitor.graceUntil = performance.now() + ms; },
  };
  resize();
  monitor.graceUntil = performance.now() + 8000;
  return r;
}
