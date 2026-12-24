// Annexe Junglinster – eigene Modelle statt grober Fertigteile: Zimmerpflanzen, Kakteen, Gemüse fürs Gewächshaus, Blumen, Globus.
// Alles aus wenigen gebogenen Flächen gerechnet (Farbe in den Eckpunkten), gleiche Bauart wie die geladenen Modelle:
// ohne Index, mit position/normal/color. Benutzt von requisiten.js (Schlüssel wie bei den Paketen, z. B. 'mk/pottedPlant').
import * as THREE from 'three';

const F = (h) => new THREE.Color(h);
export function bau() {
  const pos = [], nor = [], col = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();
  // Raster aus Punkten → glatte Fläche; beide = auch die Rückseite
  const flaeche = (P, C, beide) => {
    const R = P.length, S = P[0].length, N = P.map((z) => z.map(() => new THREE.Vector3()));
    for (let r = 0; r < R - 1; r++) for (let s = 0; s < S - 1; s++) {
      a.subVectors(P[r + 1][s], P[r][s]); b.subVectors(P[r][s + 1], P[r][s]); n.crossVectors(b, a);
      if (n.lengthSq() < 1e-14) { a.subVectors(P[r + 1][s + 1], P[r][s + 1]); b.subVectors(P[r + 1][s + 1], P[r + 1][s]); n.crossVectors(b, a); }
      for (const [i, j] of [[r, s], [r + 1, s], [r, s + 1], [r + 1, s + 1]]) N[i][j].add(n);
    }
    // geschlossene Ringe: erste und letzte Spalte teilen sich die Normale
    if (P[0][0].distanceToSquared(P[0][S - 1]) < 1e-10 && P[R - 1][0].distanceToSquared(P[R - 1][S - 1]) < 1e-10) for (const z of N) { z[0].add(z[S - 1]); z[S - 1].copy(z[0]); }
    N.forEach((z) => z.forEach((v) => v.normalize()));
    const e = (r, s, v) => { const p = P[r][s], q = N[r][s], c = C[r][s] || C[r][0]; pos.push(p.x, p.y, p.z); nor.push(q.x * v, q.y * v, q.z * v); col.push(c.r, c.g, c.b); };
    for (let r = 0; r < R - 1; r++) for (let s = 0; s < S - 1; s++) {
      e(r, s, 1); e(r, s + 1, 1); e(r + 1, s, 1); e(r, s + 1, 1); e(r + 1, s + 1, 1); e(r + 1, s, 1);
      if (beide) { e(r, s, -1); e(r + 1, s, -1); e(r, s + 1, -1); e(r, s + 1, -1); e(r + 1, s, -1); e(r + 1, s + 1, -1); }
    }
  };
  // Drehkörper: Profil [[Radius, Höhe, Farbe], …]; ab einem doppelten Punkt beginnt eine scharfe Kante
  const dreh = (profil, seiten = 18, m = null) => {
    let teil = []; const los = () => { if (teil.length > 1) { const P = [], C = []; for (const [r, y, c] of teil) { const z = []; for (let i = 0; i <= seiten; i++) { const w = i / seiten * Math.PI * 2, v = new THREE.Vector3(Math.sin(w) * r, y, Math.cos(w) * r); if (m) v.applyMatrix4(m); z.push(v); } P.push(z); C.push(z.map(() => F(c))); } flaeche(P, C); } };
    profil.forEach((p) => { if (p === 0) { const l = teil[teil.length - 1]; los(); teil = [l]; } else teil.push(p); }); los();
  };
  // Blatt: Stiel vom Fuß nach außen, biegt sich nach unten; form(t) = halbe Breite entlang des Blatts
  const blatt = ({ fuss = [0, 0, 0], richtung = 0, lang = 0.5, breit = 0.1, auf = 1.1, bieg = 1.4, f0, f1, stiel = 0.25, falz = 0.25, n: teile = 6, form = (t) => Math.sin(Math.PI * Math.pow(t, 0.72)) }) => {
    const sx = Math.sin(richtung), cz = Math.cos(richtung), P = [], C = [], A = F(f0), B = F(f1); let x = 0, y = 0, w = auf; const ds = lang / teile;
    for (let i = 0; i <= teile; i++) {
      const t = i / teile, u = t < stiel ? 0 : (t - stiel) / (1 - stiel), b = Math.max(0.004, (t < stiel ? 0.05 : form(u)) * breit), heb = b * falz, mitte = new THREE.Vector3(fuss[0] + sx * x, fuss[1] + y, fuss[2] + cz * x), nx = -Math.sin(w), ny = Math.cos(w);
      P.push([-1, 0, 1].map((s) => new THREE.Vector3(mitte.x + cz * b * s + (s ? sx * nx * heb : 0), mitte.y + (s ? ny * heb : 0), mitte.z - sx * b * s + (s ? cz * nx * heb : 0))));
      const c = A.clone().lerp(B, 0.15 + 0.75 * t); C.push([c, c.clone().multiplyScalar(1.22), c]);
      x += Math.cos(w) * ds; y += Math.sin(w) * ds; w -= bieg / teile;
    }
    flaeche(P, C, true);
  };
  const kugel = (r, p, c, { sx = 1, sy = 1, sz = 1, s = 10, z = 7, farbe = null } = {}) => {
    const P = [], C = []; for (let i = 0; i <= z; i++) { const v = Math.PI * i / z, zp = [], zc = []; for (let j = 0; j <= s; j++) { const u = Math.PI * 2 * j / s, q = new THREE.Vector3(Math.sin(v) * Math.sin(u), -Math.cos(v), Math.sin(v) * Math.cos(u)); zc.push(farbe ? farbe(q) : F(c)); zp.push(new THREE.Vector3(p[0] + q.x * r * sx, p[1] + q.y * r * sy, p[2] + q.z * r * sz)); } P.push(zp); C.push(zc); } flaeche(P, C);
  };
  const fertig = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeBoundingBox(); g.userData.rund = true; return g; };
  return { flaeche, dreh, blatt, kugel, fertig };
}
const zuf = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

// Topf mit Rand und Erde; r = Radius oben
function topf(B, r, h, c, rand, erde = '#4a3324') {
  B.dreh([[0, 0, c], [r * 0.72, 0, c], 0, [r * 0.76, h * 0.04, c], [r * 0.95, h * 0.78, c], 0, [r * 1.06, h * 0.78, rand], 0, [r * 1.08, h * 0.99, rand], [r * 1.04, h, rand], 0, [r * 0.92, h, rand], 0, [r * 0.9, h * 0.86, erde], 0, [r * 0.45, h * 0.9, erde], [0, h * 0.91, erde]], 20);
}
// Große Zimmerpflanze: viele breite, überhängende Blätter
function zimmerpflanze() {
  const B = bau(), z = zuf(77); topf(B, 0.17, 0.3, '#d9d3c6', '#e9e4d8');
  for (let i = 0; i < 17; i++) { const innen = i / 17, w = i * 2.39996 + z() * 0.3; B.blatt({ fuss: [Math.sin(w) * 0.05, 0.26, Math.cos(w) * 0.05], richtung: w, lang: 0.62 + 0.42 * innen + z() * 0.1, breit: 0.085 + z() * 0.025, auf: 0.95 + innen * 0.52, bieg: 1.75 - innen * 0.75, f0: '#2f6b3a', f1: i % 3 ? '#4f9a4c' : '#6bb158', stiel: 0.32 }); }
  return B.fertig();
}
function kaktus(zwei) {
  const B = bau(); topf(B, 0.2, 0.28, '#b8623a', '#c97347', '#6b4a33');
  const saeule = (x, zz, r, h, c0, c1) => { const P = [], C = [], n = 24, hs = 9; for (let i = 0; i <= hs; i++) { const t = i / hs, rr = r * (t < 0.62 ? 0.86 + 0.14 * Math.sin(t / 0.62 * Math.PI) : Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.62) / 0.38, 2)))), z = [], c = []; for (let j = 0; j <= n; j++) { const w = j / n * Math.PI * 2, rippe = j % 3 === 0 ? 1.07 : 0.95; z.push(new THREE.Vector3(x + Math.sin(w) * rr * rippe, 0.22 + h * t, zz + Math.cos(w) * rr * rippe)); c.push(F(c0).lerp(F(c1), t).multiplyScalar(j % 3 === 0 ? 1.18 : 0.9)); } P.push(z); C.push(c); } B.flaeche(P, C); };
  saeule(0.03, 0, 0.105, zwei ? 0.42 : 0.34, '#3f7a45', '#5fa055'); if (zwei) saeule(-0.1, 0.07, 0.06, 0.24, '#4a8a4a', '#74b35e');
  B.kugel(0.035, [0.03, 0.22 + (zwei ? 0.42 : 0.34) + 0.01, 0], '#e8799a', { sy: 0.7, s: 8, z: 5 });
  return B.fertig();
}
// Gewächshaus
function salat() { const B = bau(), z = zuf(5); for (let i = 0; i < 13; i++) { const w = i * 2.4, k = i / 13; B.blatt({ richtung: w, lang: 0.26 - k * 0.08, breit: 0.1 - k * 0.03, auf: 0.35 + k * 1.05, bieg: 0.2 - k * 0.9, f0: '#cfe39a', f1: i % 2 ? '#6fae48' : '#86c055', stiel: 0.1, falz: -0.35, n: 4, form: (t) => Math.sqrt(Math.sin(Math.PI * (0.12 + 0.8 * t))) + z() * 0.1 }); } return B.fertig(); }
function tomate() {
  const B = bau(), z = zuf(19); B.dreh([[0.012, 0, '#b08a52'], [0.012, 1.25, '#b08a52'], [0, 1.26, '#b08a52']], 6); B.dreh([[0.018, 0, '#5b8a3c'], [0.012, 1.1, '#74a84c'], [0, 1.12, '#74a84c']], 6, new THREE.Matrix4().makeTranslation(0.03, 0, 0.01));
  for (let i = 0; i < 16; i++) { const w = i * 2.4, y = 0.16 + i * 0.062; B.blatt({ fuss: [0.03, y, 0.01], richtung: w, lang: 0.3 - i * 0.008, breit: 0.075, auf: 0.55, bieg: 1.3, f0: '#3f7d38', f1: '#5da04a', stiel: 0.2, n: 3 }); }
  for (let i = 0; i < 9; i++) { const w = i * 1.9 + 0.7, y = 0.3 + (i % 5) * 0.15, r = 0.032 + z() * 0.012; B.kugel(r, [0.03 + Math.sin(w) * 0.1, y, 0.01 + Math.cos(w) * 0.1], i % 4 === 0 ? '#e9a13a' : i % 4 === 1 ? '#9cbf4d' : '#d63b2a', { sy: 0.9, s: 7, z: 5 }); }
  return B.fertig();
}
function kraeuter() { const B = bau(), z = zuf(41); for (let i = 0; i < 26; i++) { const w = i * 2.4, r = Math.sqrt(i / 26) * 0.13; B.blatt({ fuss: [Math.sin(w) * r, 0.02 + z() * 0.13, Math.cos(w) * r], richtung: w + z(), lang: 0.12 + z() * 0.05, breit: 0.035, auf: 1.1 - r * 4, bieg: 0.9, f0: '#3d7f3d', f1: '#7cbf5a', stiel: 0.15, n: 3 }); } return B.fertig(); }
// Beetblume: Tuff aus Blättern mit runden Blüten
function blumen(farbe, mitte = '#f3c847') {
  const B = bau(), z = zuf(9); for (let i = 0; i < 9; i++) { const w = i * 2.4; B.blatt({ richtung: w, lang: 0.24 + z() * 0.08, breit: 0.042, auf: 0.95, bieg: 1.1, f0: '#2f6b35', f1: '#4f9147', stiel: 0.05, n: 3 }); }
  for (let i = 0; i < 6; i++) { const w = i * 2.4 + 0.5, r = 0.05 + i * 0.018, h = 0.3 - i * 0.012, x = Math.sin(w) * r, zz = Math.cos(w) * r; B.dreh([[0.006, 0, '#4f8a42'], [0.005, h, '#4f8a42']], 5, new THREE.Matrix4().makeTranslation(x, 0, zz)); for (let k = 0; k < 6; k++) B.blatt({ fuss: [x, h, zz], richtung: k * Math.PI / 3 + i, lang: 0.062, breit: 0.024, auf: 0.35, bieg: 0.5, f0: farbe, f1: farbe, stiel: 0, falz: 0.1, n: 2, form: (t) => Math.sin(Math.PI * (0.1 + 0.75 * t)) }); B.kugel(0.016, [x, h + 0.006, zz], mitte, { sy: 0.6, s: 6, z: 3 }); }
  return B.fertig();
}
// Globus: Kontinente grob aus Ellipsen [Länge, Breite, halbe Länge, halbe Breite, Drehung in Grad]
const LAND = [[-100, 48, 27, 15, 0], [-112, 62, 30, 9, 0], [-85, 35, 14, 12, 0], [-102, 22, 7, 9, 35], [-88, 14, 6, 3, 30], [-42, 72, 13, 9, 0], [-62, -6, 16, 14, 0], [-50, -9, 13, 10, 0], [-64, -28, 9, 17, 0], [-70, -44, 4, 11, 0], [2, 18, 17, 15, 0], [22, 18, 18, 14, 0], [38, 8, 11, 7, 0], [22, -8, 13, 19, 0], [26, -24, 9, 10, 0], [47, -19, 3, 6, 20], [15, 50, 17, 8, 0], [-4, 40, 5, 4, 0], [17, 63, 6, 9, 30], [-3, 54, 3, 5, 0], [45, 57, 25, 12, 0], [95, 62, 48, 12, 0], [70, 45, 30, 13, 0], [105, 35, 18, 14, 0], [45, 26, 9, 11, -30], [78, 20, 8, 13, 0], [102, 17, 6, 9, 0], [113, 0, 6, 5, 0], [102, -1, 3, 7, 40], [140, -5, 9, 3, 0], [138, 37, 3, 7, -35], [134, -25, 19, 11, 0], [146, -30, 6, 9, 0], [172, -42, 3, 6, -35], [155, 62, 20, 7, 0]];
// Weltkarte als Bild: dieselben Ellipsen, Küsten durch Rauschen unregelmäßig, Flachwasser heller, Gradnetz
function weltkarte() {
  const W = 768, H = 384, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), bild = g.createImageData(W, H), d = bild.data, NG = Math.PI / 180;
  const w3 = (x, y, z) => Math.sin(x * 5.1 + 1.3) * Math.sin(y * 6.3 + z * 2.1) + 0.55 * Math.sin(x * 13.7 + z * 9.1) * Math.sin(y * 15.1 + 0.7) + 0.3 * Math.sin(x * 31 + y * 27) * Math.sin(z * 33 + 1.9) + 0.18 * Math.sin(x * 67 + z * 59) * Math.sin(y * 71);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const br = 90 - (j + 0.5) / H * 180, la = (i + 0.5) / W * 360 - 180, cb = Math.cos(br * NG), x = cb * Math.sin(la * NG), y = Math.sin(br * NG), z = cb * Math.cos(la * NG), r = w3(x, y, z); let m = 9;
    for (const [l, b, hl, hb, dr] of LAND) { let dx = la - l; if (dx > 180) dx -= 360; if (dx < -180) dx += 360; const dy = br - b; if (Math.abs(dx) > (hl + hb) * 2 + 20 || Math.abs(dy) > (hl + hb) * 2) continue; const q = Math.cos(dr * NG), s = Math.sin(dr * NG); m = Math.min(m, Math.hypot((dx * q + dy * s) / hl, (-dx * s + dy * q) / hb)); }
    m += r * 0.1; let f;
    if (br > 77 + r * 3 || br < -69 + r * 3) f = [238, 243, 246];
    else if (m < 1.04) { const trocken = Math.max(0, 1 - Math.abs(br - 23) / 13) * (la > -18 && la < 62 ? 1 : 0.25) + (la > 113 && la < 148 && br < -18 && br > -32 ? 0.9 : 0), kalt = Math.max(0, (br - 55) / 18), n = 1 + r * 0.05; f = [104, 152, 74].map((v, k) => { v += ([214, 184, 112][k] - v) * Math.min(1, trocken); v += ([196, 206, 190][k] - v) * Math.min(0.8, kalt); return v * n; }); if (m > 0.985) f = f.map((v) => v * 0.8); }
    else { const t = Math.min(1, (m - 1.04) * 2.6); f = [96 - 58 * t, 166 - 58 * t, 204 - 40 * t]; }
    const o = (j * W + i) * 4; d[o] = f[0]; d[o + 1] = f[1]; d[o + 2] = f[2]; d[o + 3] = 255;
  }
  g.putImageData(bild, 0, 0); g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 1.2; for (let k = 1; k < 12; k++) { g.beginPath(); g.moveTo(k * W / 12, 0); g.lineTo(k * W / 12, H); g.stroke(); } for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(0, k * H / 6); g.lineTo(W, k * H / 6); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// Kugel mit der Weltkarte, passend über 'eigen/globus' (Platz x, z, Drehung, Höhe h, Boden y wie bei stelle())
export function globusKugel(x, y, z, rot, h) {
  const bb = globus().boundingBox, k = h / (bb.max.y - bb.min.y), m = new THREE.Mesh(new THREE.SphereGeometry(0.3635 * k, 48, 32), new THREE.MeshLambertMaterial({ map: weltkarte() }));
  const mitte = new THREE.Vector3(-(bb.min.x + bb.max.x) / 2 * k, (1.12 - bb.min.y) * k + y + 0.06, -(bb.min.z + bb.max.z) / 2 * k).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot);
  m.quaternion.setFromEuler(new THREE.Euler(0, rot, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -23.4 * Math.PI / 180))).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -1.2, 0)));
  m.position.set(x + mitte.x, mitte.y, z + mitte.z); m.name = 'globus'; return m;
}
function globus() {
  const B = bau(), meer = F('#2f6fa8'), tief = F('#235a90'), gruen = F('#6d9c4e'), sand = F('#c9b06a'), eis = F('#eef2f4'), NG = Math.PI / 180;
  const farbe = (q) => { const br = Math.asin(q.y) / NG, la = Math.atan2(q.x, q.z) / NG; if (br > 78 || br < -72) return eis.clone(); let m = 9; for (const [l, b, hl, hb, d] of LAND) { let dx = la - l; if (dx > 180) dx -= 360; if (dx < -180) dx += 360; const dy = br - b, c = Math.cos(d * NG), s = Math.sin(d * NG); m = Math.min(m, Math.hypot((dx * c + dy * s) / hl, (-dx * s + dy * c) / hb)); } if (m < 1.06) return (Math.abs(br - 22) < 9 && la > -18 && la < 60) || (br < -18 && la > 115) ? sand.clone() : gruen.clone().lerp(sand, Math.max(0, 0.3 - Math.abs(br) / 90)); return meer.clone().lerp(tief, Math.min(1, (m - 1) * 0.8)); };
  const mm = new THREE.Matrix4().makeTranslation(0, 1.12, 0).multiply(new THREE.Matrix4().makeRotationZ(-23.4 * NG));
  const v0 = bau(); v0.kugel(0.36, [0, 0, 0], '#fff', { s: 24, z: 14, farbe }); const g = v0.fertig(); g.applyMatrix4(mm);
  // Fuß, Säule, Messingbogen
  B.dreh([[0, 0, '#5b3a22'], [0.27, 0, '#5b3a22'], 0, [0.27, 0.035, '#6d472b'], [0.2, 0.07, '#7c5232'], 0, [0.05, 0.09, '#6d472b'], [0.035, 0.2, '#7c5232'], [0.055, 0.32, '#8a5c39'], [0.03, 0.42, '#7c5232'], [0.045, 0.62, '#6d472b'], [0.02, 0.7, '#c79a45'], [0.02, 0.76, '#c79a45']], 20);
  const P = [], C = []; for (let i = 0; i <= 30; i++) { const w = -Math.PI / 2 - 0.12 + (Math.PI + 0.24) * i / 30, z = []; for (const [r, t] of [[0.38, -0.012], [0.405, -0.012], [0.405, 0.012], [0.38, 0.012], [0.38, -0.012]]) z.push(new THREE.Vector3(Math.cos(w) * r, Math.sin(w) * r, t).applyMatrix4(mm)); P.push(z); C.push(z.map(() => F('#d1a550'))); } B.flaeche(P, C);
  for (const y of [-0.385, 0.385]) B.kugel(0.022, new THREE.Vector3(0, y, 0).applyMatrix4(mm).toArray(), '#d1a550', { s: 8, z: 6 });
  const u = B.fertig(), out = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'color']) { const x = g.attributes[k].array, y = u.attributes[k].array, z = new Float32Array(x.length + y.length); z.set(x); z.set(y, x.length); out.setAttribute(k, new THREE.BufferAttribute(z, 3)); }
  out.computeBoundingBox(); return out;
}

// Ständerbohrmaschine: Fuß, runde Säule, Tisch, Kopf mit Riemenhaube, Bohrfutter, Drehkreuz, Schalter
function bohrmaschine() {
  const B = bau(), M = (x, y, z, rx = 0, rz = 0) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz)));
  const GR = '#2f6d58', GD = '#255646', ST = '#b9c0c8', DU = '#3b434d';
  // gerundeter Kasten: Grundriss als Superellipse
  const kasten = (x, z, bx, bz, y0, y1, c, rund = 0.02) => { const ring = (k) => { const l = []; for (let i = 0; i <= 28; i++) { const w = i / 28 * Math.PI * 2, s = Math.sin(w), q = Math.cos(w); l.push([Math.sign(s) * Math.pow(Math.abs(s), 0.32) * (bx - k), Math.sign(q) * Math.pow(Math.abs(q), 0.32) * (bz - k)]); } return l; };
    const P = [[y0, rund], [y0 + rund, 0], [y1 - rund, 0], [y1, rund]].map(([y, k]) => ring(k).map(([a, b]) => new THREE.Vector3(x + a, y, z + b))); for (const [y, i] of [[y0, 0], [y1, 3]]) { const m = P[i].map(() => new THREE.Vector3(x, y, z)); if (i) B.flaeche([P[3], m], [P[3].map(() => F(c)), m.map(() => F(c))]); else B.flaeche([m, P[0]], [m.map(() => F(c)), P[0].map(() => F(c))]); } B.flaeche(P, P.map((r) => r.map(() => F(c)))); };
  kasten(0, 0, 0.3, 0.36, 0, 0.07, GR); B.dreh([[0.075, 0.07, GD], [0.06, 0.14, GD], 0, [0.042, 0.14, ST], [0.042, 1.75, ST], 0, [0, 1.76, ST]], 18, M(0, 0, 0.18));
  kasten(0, -0.06, 0.2, 0.18, 0.86, 0.91, DU); kasten(0, 0.12, 0.06, 0.09, 0.82, 0.95, GD);
  kasten(0, 0.0, 0.13, 0.25, 1.34, 1.66, GR, 0.03); kasten(0, 0.03, 0.15, 0.3, 1.66, 1.78, GD, 0.03); B.dreh([[0, 0, DU], [0.09, 0, DU], 0, [0.09, 0.2, DU], 0, [0, 0.21, DU]], 16, M(0, 1.42, 0.3));
  B.dreh([[0, 1.0, '#d6dade'], [0.006, 1.02, '#d6dade'], [0.007, 1.13, '#d6dade'], 0, [0.018, 1.13, ST], [0.032, 1.17, ST], [0.032, 1.24, ST], 0, [0.022, 1.24, ST], [0.022, 1.35, ST]], 14, M(0, 0, -0.12));
  B.dreh([[0, -0.03, ST], [0.035, -0.03, ST], [0.035, 0.03, ST], [0, 0.03, ST]], 14, M(0.16, 1.47, -0.08, 0, Math.PI / 2));
  for (let i = 0; i < 3; i++) { const m = M(0.18, 1.47, -0.08, i * Math.PI * 2 / 3 + 0.4); B.dreh([[0.008, 0, ST], [0.008, 0.2, ST]], 8, m); B.kugel(0.024, new THREE.Vector3(0, 0.21, 0).applyMatrix4(m).toArray(), '#1f242b', { s: 10, z: 6 }); }
  B.kugel(0.028, [-0.05, 1.5, -0.25], '#d1352b', { sz: 0.5 }); B.kugel(0.022, [0.05, 1.5, -0.25], '#3aa655', { sz: 0.5 });
  return B.fertig();
}

export function eigeneModelle() {
  const k1 = kaktus(false), k2 = kaktus(true);
  return { 'mk/pottedPlant': zimmerpflanze(), 'kk/cactus_small_A': k1, 'kk/cactus_medium_A': k2, 'kk/cactus_medium_B': k2, 'eigen/bohrmaschine': bohrmaschine(), 'eigen/salat': salat(), 'eigen/tomate': tomate(), 'eigen/kraeuter': kraeuter(), 'eigen/blumenRot': blumen('#d8433f'), 'eigen/blumenGelb': blumen('#f0b93a', '#8a5a2b'), 'eigen/blumenLila': blumen('#9a78c9'), 'eigen/globus': globus() };
}
