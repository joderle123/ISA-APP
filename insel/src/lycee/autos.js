// Eigene Autos (Rückmeldung der Schüler: „Autos furchtbar“). Vorher: Bausatz-Autos, deren Einfärbung auch Reifen und
// Scheiben blass machte. Jetzt: Seitenprofil als Extrusion mit leichter Fase, dunkle Scheiben, Reifen mit Felgen,
// Scheinwerfer, Rücklichter, Kühlergrill, Spiegel. Farbe wird eingebaut (Vertex-Farben), nicht nachträglich getönt.
// Längs z, Front bei +z (wie die alten Modelle) – so passen Verkehr und geparkte Autos ohne weitere Änderung.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { detailTextur, HIMMEL, SONNE_INNEN, ABEND, SCHNEE } from './oberflaeche.js';

const FARBEN = { weiss: '#eceef0', schwarz: '#22252b', silber: '#a9b1bb', blau: '#24406b', rot: '#a8282a', grau: '#5c6470', gruen: '#2f5a4e', sand: '#c9b48e' };

// Seitenprofil (Länge entlang u, Höhe v), Front bei u > 0
const TYPEN = {
  limo: { l: 4.4, b: 1.8, unten: [[-2.2, 0.32], [2.2, 0.32], [2.24, 0.6], [2.1, 0.8], [0.95, 0.94], [-1.75, 0.98], [-2.18, 0.9], [-2.24, 0.48]],
    glas: [[0.95, 0.93], [0.3, 1.36], [-0.95, 1.36], [-1.78, 0.97]], dach: [0.3, -0.95, 1.36], achse: 1.38, rad: 0.34 },
  kompakt: { l: 3.9, b: 1.74, unten: [[-1.9, 0.32], [1.95, 0.32], [1.99, 0.62], [1.85, 0.82], [0.85, 0.96], [-1.88, 1.0], [-1.95, 0.5]],
    glas: [[0.85, 0.95], [0.22, 1.42], [-1.55, 1.42], [-1.88, 0.99]], dach: [0.22, -1.55, 1.42], achse: 1.25, rad: 0.32 },
  suv: { l: 4.6, b: 1.9, unten: [[-2.3, 0.42], [2.3, 0.42], [2.34, 0.78], [2.2, 1.0], [1.05, 1.12], [-2.2, 1.14], [-2.32, 0.6]],
    glas: [[1.05, 1.11], [0.45, 1.62], [-2.0, 1.62], [-2.2, 1.13]], dach: [0.45, -2.05, 1.62], achse: 1.45, rad: 0.4 },
  bus: { l: 4.9, b: 1.95, unten: [[-2.45, 0.38], [2.45, 0.38], [2.48, 0.8], [2.3, 1.1], [1.6, 1.2], [-2.42, 1.22], [-2.48, 0.55]],
    glas: [[1.6, 1.19], [1.05, 1.95], [-2.3, 1.95], [-2.42, 1.21]], dach: [1.05, -2.35, 1.95], achse: 1.6, rad: 0.38 },
};

// Welche Farbe ist was? Scheiben und Lichter haben feste Farben, der Rest entscheidet sich am Teil (lack = true)
const SCHEIBE = new Set(['#1a2431', '#16202b', '#0f1822', '#2a3540']), LICHT = new Set(['#f6f1d6', '#fbf6dc']), RUECK = new Set(['#c0262b']), ANZEIGE = new Set(['#ffb52e']);
function farbig(g, farbe, lack = false) {
  const art = SCHEIBE.has(farbe) ? 2 : LICHT.has(farbe) ? 3 : RUECK.has(farbe) ? 4 : ANZEIGE.has(farbe) ? 5 : lack ? 1 : 0;
  g.setAttribute('aLack', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(art), 1));
  const c = new THREE.Color(farbe), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'aLack'].includes(k)) g.deleteAttribute(k);
  return g.index ? g.toNonIndexed() : g;
}
// Profil extrudieren: Breite entlang x, Länge entlang z (u → z), Höhe y
function profil(punkte, breite, farbe, fase = 0.06) {
  const s = new THREE.Shape(punkte.map(([u, v]) => new THREE.Vector2(u, v)));
  const g = new THREE.ExtrudeGeometry(s, { depth: breite - fase * 2, bevelEnabled: true, bevelThickness: fase, bevelSize: fase, bevelSegments: 2, curveSegments: 1 });
  g.translate(0, 0, -(breite - fase * 2) / 2);   // Shape-Ebene xy, Extrusion z → danach drehen: u → z, Extrusion → x
  g.rotateY(-Math.PI / 2);
  return farbig(g, farbe, true);
}
const kasten = (w, h, d, x, y, z, farbe, lack = false) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return farbig(g, farbe, lack); };
function rad(x, z, r, farbe) {
  const reifen = new THREE.CylinderGeometry(r, r, 0.24, 18); reifen.rotateZ(Math.PI / 2); reifen.translate(x, r, z);
  const felge = new THREE.CylinderGeometry(r * 0.58, r * 0.58, 0.26, 12); felge.rotateZ(Math.PI / 2); felge.translate(x, r, z);
  const nabe = new THREE.CylinderGeometry(r * 0.16, r * 0.16, 0.28, 8); nabe.rotateZ(Math.PI / 2); nabe.translate(x, r, z);
  return [farbig(reifen, '#18191c'), farbig(felge, farbe), farbig(nabe, '#6b7280')];
}

export function bauAuto(typ = 'limo', farbe = FARBEN.weiss, { taxi = false } = {}) {
  const T = TYPEN[typ] || TYPEN.limo, b = T.b, teile = [];
  teile.push(profil(T.unten, b, farbe));
  teile.push(profil(T.glas, b - 0.16, '#1a2431', 0.03));
  const [d0, d1, dh] = T.dach;
  teile.push(kasten(b - 0.14, 0.07, d0 - d1, 0, dh + 0.02, (d0 + d1) / 2, farbe, true));          // Dach
  teile.push(kasten(b - 0.12, dh - T.glas[3][1] + 0.02, 0.09, 0, (dh + T.glas[3][1]) / 2, (d0 + d1) / 2 + 0.05, farbe, true));   // B-Säule
  const us = T.unten.map((p) => p[0]), vorn = Math.max(...us) + 0.05, hinten = Math.min(...us) - 0.05, hl = T.unten[2][1] - 0.06;
  for (const s of [-1, 1]) {
    teile.push(kasten(0.36, 0.11, 0.05, s * (b / 2 - 0.3), hl, vorn + 0.02, '#f6f1d6'));    // Scheinwerfer
    teile.push(kasten(0.34, 0.1, 0.05, s * (b / 2 - 0.28), hl + 0.06, hinten - 0.02, '#c0262b'));   // Rücklicht
    teile.push(kasten(0.06, 0.1, 0.16, s * (b / 2 + 0.05), T.glas[0][1] + 0.02, T.glas[0][0] - 0.12, farbe, true));   // Spiegel
    for (const z of [T.glas[0][0] - 0.35, (d0 + d1) / 2 + 0.03, T.glas[3][0] + 0.45]) teile.push(kasten(0.012, T.glas[0][1] - T.unten[0][1] - 0.16, 0.014, s * (b / 2 + 0.062), (T.glas[0][1] + T.unten[0][1]) / 2, z, '#15171b'));   // Türfugen
    for (const z of [(d0 + d1) / 2 + 0.2, T.glas[3][0] + 0.62]) teile.push(kasten(0.03, 0.03, 0.16, s * (b / 2 + 0.07), T.glas[0][1] - 0.13, z, '#c9ced4'));   // Griffe
    for (const z of [T.achse, -T.achse]) {
      { const r = T.rad * 1.22, h = new THREE.CylinderGeometry(r, r, 0.012, 20, 1, false, 0, Math.PI); h.rotateZ(Math.PI / 2); h.translate(s * (b / 2 + 0.064), T.rad, z); teile.push(farbig(h, '#101114')); }   // Radkasten: dunkler Halbkreis
      teile.push(...rad(s * (b / 2 - 0.03), z, T.rad, typ === 'suv' ? '#4a5059' : '#c4cad2'));
    }
  }
  teile.push(kasten(b * 0.46, 0.14, 0.05, 0, hl - 0.04, vorn + 0.02, '#23262c'));          // Kühlergrill
  teile.push(kasten(b - 0.08, 0.12, T.l - 0.3, 0, 0.26, 0, '#2a2d33'));                    // Unterboden (Schatten unter dem Auto)
  teile.push(kasten(b * 0.5, 0.1, 0.04, 0, 0.42, hinten - 0.03, '#f2f2f2'));               // Kennzeichen
  if (taxi) teile.push(kasten(0.5, 0.14, 0.24, 0, dh + 0.12, (d0 + d1) / 2, '#f2c230'));
  const g = mergeGeometries(teile, false);
  g.computeBoundingBox();
  return g;
}

// Linienbus an der Haltestelle: 10,6 m, große dunkle Scheiben, zwei Türen, farbiges Band, Zielanzeige
export function bauLinienbus() {
  const L = 10.6, B = 2.5, H = 3.05, t = [], W = '#f1f3f4', A = '#1f6f8f', G = '#16202b', hz = L / 2;
  t.push(profil([[-hz + 0.08, 0.34], [hz - 0.1, 0.34], [hz, 0.6], [hz, 1.25], [hz - 0.1, 2.7], [hz - 0.32, H - 0.05], [-hz + 0.22, H - 0.05], [-hz, 2.8], [-hz, 0.6]], B, W, 0.09));
  t.push(kasten(B + 0.03, 0.34, L - 0.5, 0, 0.62, 0, A), kasten(B + 0.035, 0.05, L - 0.5, 0, 0.84, 0, '#f2b134'));   // Band
  t.push(kasten(B * 0.62, 0.22, 3.2, 0, H + 0.08, -1.2, '#d9dee2'), kasten(B * 0.4, 0.16, 1.3, 0, H + 0.05, 2.6, '#c9d0d6'));   // Klimageräte
  for (const s of [-1, 1]) {
    t.push(kasten(0.05, 1.12, L - 0.9, s * (B / 2 + 0.005), 1.92, -0.1, G));   // durchgehendes Fensterband
    for (let z = -hz + 1.3; z < hz - 1; z += 1.42) t.push(kasten(0.07, 1.14, 0.05, s * (B / 2 + 0.008), 1.92, z, '#2b3642'));
    for (let z = -hz + 2.0; z < hz - 1.4; z += 1.42) t.push(kasten(0.08, 0.02, 0.9, s * (B / 2 + 0.012), 2.18, z, '#3b4856'), kasten(0.055, 0.34, 0.5, s * (B / 2 + 0.006), 1.58, z, '#2d5668'));   // Klappfenster, Sitzlehnen dahinter
    for (const z of [hz - 2.35, -hz + 2.6]) {
      const r = 0.5, h = new THREE.CylinderGeometry(0.64, 0.64, 0.02, 24, 1, false, 0, Math.PI); h.rotateZ(Math.PI / 2); h.translate(s * (B / 2 + 0.02), 0.5, z); t.push(farbig(h, '#0e0f12'), ...rad(s * (B / 2 - 0.09), z, r, '#aab2ba'));
    }
    t.push(kasten(0.05, 0.46, 0.24, s * (B / 2 + 0.24), 2.32, hz + 0.02, '#1b1e23'), kasten(0.22, 0.05, 0.05, s * (B / 2 + 0.12), 2.54, hz - 0.03, '#1b1e23'));   // Spiegel
    t.push(kasten(0.4, 0.15, 0.06, s * (B / 2 - 0.38), 0.86, hz + 0.09, '#fbf6dc'), kasten(0.16, 0.42, 0.05, s * (B / 2 - 0.22), 1.0, -hz - 0.09, '#c0262b'));
  }
  for (const z of [hz - 0.95, 0.35]) {   // Türen rechts (Fahrtrichtung +z, rechts = −x)
    t.push(kasten(0.06, 2.2, 1.24, -(B / 2 + 0.012), 1.5, z, '#2a3540'));
    for (const q of [-0.3, 0.3]) t.push(kasten(0.07, 1.96, 0.5, -(B / 2 + 0.016), 1.52, z + q, '#0f1822'), kasten(0.09, 0.8, 0.03, -(B / 2 + 0.03), 1.4, z + q * 0.35, '#f2b134'));
  }
  t.push(kasten(B - 0.22, 1.3, 0.05, 0, 1.78, hz + 0.1, G), kasten(B - 0.5, 0.3, 0.06, 0, 2.62, hz + 0.06, '#0b0d10'), kasten(1.25, 0.09, 0.07, 0.12, 2.62, hz + 0.075, '#ffb52e'), kasten(0.3, 0.12, 0.07, -0.78, 2.62, hz + 0.075, '#ffb52e'));   // Frontscheibe, Zielanzeige
  t.push(kasten(B - 0.4, 0.95, 0.05, 0, 2.05, -hz - 0.1, G), kasten(0.52, 0.12, 0.06, 0, 0.5, hz + 0.11, '#f2f2f2'), kasten(0.52, 0.12, 0.06, 0, 0.62, -hz - 0.11, '#f2f2f2'), kasten(B - 0.3, 0.14, L - 1, 0, 0.3, 0, '#22252a'));
  const g = mergeGeometries(t, false); g.computeBoundingBox(); return g;
}

// Alle Varianten als Geometrie-Katalog (Name → Geometrie), passend zu requisiten.stelle()
export function autoKatalog() {
  return {
    'auto2/linienbus': bauLinienbus(),
    'auto2/limo-weiss': bauAuto('limo', FARBEN.weiss), 'auto2/limo-schwarz': bauAuto('limo', FARBEN.schwarz),
    'auto2/limo-blau': bauAuto('limo', FARBEN.blau), 'auto2/limo-silber': bauAuto('limo', FARBEN.silber), 'auto2/kompakt-rot': bauAuto('kompakt', FARBEN.rot),
    'auto2/kompakt-silber': bauAuto('kompakt', FARBEN.silber), 'auto2/kompakt-gruen': bauAuto('kompakt', FARBEN.gruen),
    'auto2/suv-grau': bauAuto('suv', FARBEN.grau), 'auto2/suv-sand': bauAuto('suv', FARBEN.sand),
    'auto2/bus-weiss': bauAuto('bus', FARBEN.weiss), 'auto2/bus-gruen': bauAuto('bus', '#4f7d62'), 'auto2/limo-rot': bauAuto('limo', FARBEN.rot),
    'auto2/kompakt-blau': bauAuto('kompakt', '#3b6ea5'), 'auto2/taxi': bauAuto('limo', '#f2f2f2', { taxi: true }),
  };
}

// Lack mit Himmelsspiegelung und Sonnenglanz, dunkle Scheiben, abends leuchtende Lichter
let _mat = null;
export function autoMaterial(veil) {
  if (_mat) return _mat;
  _mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  veil.patch(_mat, { key: 'autolack', uniforms: { uDetail: { value: detailTextur() }, uAO: HIMMEL.oben, uAU: HIMMEL.unten, uASonne: SONNE_INNEN, uAbendA: ABEND, uSchneeA: SCHNEE },
    vertex: (v) => v.replace('#include <common>', '#include <common>\nattribute float aLack; varying float vLack;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLack = aLack;'),
    fragment: (f) => f.replace('#include <common>', '#include <common>\nvarying float vLack; uniform sampler2D uDetail; uniform vec3 uAO; uniform vec3 uAU; uniform vec4 uASonne; uniform float uAbendA; uniform float uSchneeA;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n  if (uSchneeA > 0.01 && vLack < 1.5) { vec3 nn = cross(dFdx(vVeilPos), dFdy(vVeilPos)); float l = length(nn); if (l > 1e-12 && nn.y / l > 0.75) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.91, 0.98), 0.85 * uSchneeA); }')
      .replace('#include <opaque_fragment>', `{
  vec3 V = normalize(vVeilPos - cameraPosition), N = normalize((vec4(normal, 0.0) * viewMatrix).xyz), R = reflect(V, N);
  float hell = 0.1 + 0.9 * min(uASonne.w, 1.0), wo = texture2D(uDetail, R.xz / (abs(R.y) + 0.35) * 0.16 + 0.3).r, w = texture2D(uDetail, vec2(atan(R.x, R.z) * 0.6, 0.3)).r;
  vec3 h = mix(uAU, uAO, smoothstep(0.0, 0.6, R.y)); h = mix(h, vec3(1.0), smoothstep(0.5, 0.66, wo) * 0.7);
  h = mix(vec3(0.13, 0.19, 0.09), h, smoothstep(0.0, 0.05, R.y - 0.14 * w)); h = mix(vec3(0.3, 0.295, 0.29), h, smoothstep(-0.05, 0.0, R.y));
  float f = pow(1.0 - clamp(-dot(V, N), 0.0, 1.0), 4.0), so = pow(max(dot(R, normalize(vec3(uASonne.x, uASonne.y * 1.6, uASonne.z))), 0.0), 160.0);
  if (vLack > 4.5) outgoingLight = diffuseColor.rgb * 1.3;
  else if (vLack > 3.5) outgoingLight += vec3(1.0, 0.04, 0.02) * 0.9 * uAbendA;
  else if (vLack > 2.5) outgoingLight = mix(outgoingLight, vec3(1.7, 1.6, 1.3), uAbendA * 0.9) + h * hell * 0.15;
  else if (vLack > 1.5) outgoingLight = mix(outgoingLight * 0.6, h * hell, 0.2 + 0.7 * f) + vec3(1.0, 0.95, 0.85) * so * uASonne.w * 1.4;
  else if (vLack > 0.5) outgoingLight = mix(outgoingLight, h * hell, 0.07 + 0.55 * f) + vec3(1.0, 0.95, 0.85) * so * uASonne.w * 0.9;
}
#include <opaque_fragment>`) });
  return _mat;
}
