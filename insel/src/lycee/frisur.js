// Lycée-Simulator – Frisuren und Kopfbedeckungen (Kopie aus respawn/figur3d.js, damit das Lycée die RESPAWN-Figuren
// nicht mit in die Datei zieht). Einfache Formen am Kopfknochen: lang, Bob, Dutt, Zöpfe, Locken, Irokese, Stacheln,
// Kopftuch, Mütze, Cap, Stirnband.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// ---------- Frisuren und Kopfbedeckungen ----------
// Das Paket hat nur kurze Männerfrisuren. Damit jede Figur ihr eigenes Haar behält (Aussehen der Insel-Figuren:
// look.hairStyle, look.head), kommen einfache Formen an den Kopf: langes Haar, Zöpfe, Bob, Dutt, Locken, Kopftuch,
// Irokese, Stacheln, Mütze, Kappe, Stirnband. Maße in Metern im „Kopfraum“: Ursprung am Kopfgelenk (Halsende),
// y nach oben, z nach vorn (Gesicht). Kopfmitte liegt bei (0, 0.10, 0.012), Radius rund 0.105.
const K = { y: 0.10, z: 0.012, r: 0.105 };
function form(geo, farbe, mat, pos, dreh, mass) {
  const n = geo.attributes.position.count, c = new THREE.Color(farbe);
  const col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aWind', new THREE.BufferAttribute(new Float32Array(n), 1));
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(pos[0], pos[1], pos[2]);
  if (dreh) m.rotation.set(dreh[0], dreh[1], dreh[2]);
  if (mass) m.scale.set(mass[0], mass[1], mass[2]);
  m.castShadow = true; m.frustumCulled = false;
  return m;
}
// Schale über Hinterkopf und Scheitel (vorn offen); seite = wie weit sie um die Wangen reicht (Bogenmaß), tief = wie weit nach unten
const schale = (farbe, mat, { r = K.r * 1.2, seite = 0.55, tief = 1.9 } = {}) =>   // größer als das kurze Haar des Kopfmodells
  form(new THREE.SphereGeometry(r, 24, 14, Math.PI - seite, Math.PI + seite * 2, 0, tief), farbe, mat, [0, K.y, K.z]);
// Vorderes Stück über Stirn und Scheitel: schließt die Schale vorn (Haaransatz)
const ansatz = (farbe, mat, { r = K.r * 1.2, tief = 0.92 } = {}) => form(new THREE.SphereGeometry(r, 22, 9, Math.PI / 2 - 1.05, 2.1, 0, tief), farbe, mat, [0, K.y, K.z]);
// Haarhaube als eine Fläche (25.12.2026): vom Scheitel über den Kopf nach unten, außen und innen, mit Seitenscheitel, Strähnen und
// unregelmäßigen Spitzen. enden(a) = Höhe der Spitzen je Richtung (a = 0 vorn, ±π hinten); offen = halbe Breite der Gesichtsöffnung.
const weich = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function haube(farbe, mat, { breit = 0.106, enden = () => K.y - 0.02, offen = 0.98, stirn = 0.05, scheitel = 0.28, locker = 0, einrollen = 0.012, spitzen = 0.012 } = {}) {
  const N = 72, M = 26, hoch = 0.122, ob = Math.floor(M * 0.5), pos = [], idx = [];
  const saum = (a) => { const q = Math.abs(a), vorn = K.y + stirn + 0.024 * Math.exp(-(((a - scheitel) / 0.3) ** 2)) - 0.012 * weich(0.45, offen, q);
    const w = weich(offen, offen + 0.2, q); return vorn * (1 - w) + (enden(q) + spitzen * (Math.sin(a * 11) * 0.6 + Math.sin(a * 23 + 1.3) * 0.4)) * w; };
  for (const innen of [0, 1]) for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
    const a = -Math.PI + i / N * Math.PI * 2, yb = saum(a), d = innen ? 0.007 : 0, sa = Math.sin(a), ca = Math.cos(a);
    const tief = ca > 0 ? 0.121 : 0.122; let y, r;
    const p0 = Math.asin(Math.max(-1, Math.min(1, (yb - K.y) / hoch)));   // Winkel, an dem der Saum den Kopf verlässt
    if (yb >= K.y) { const p = Math.PI / 2 - (Math.PI / 2 - p0) * (j / M); y = K.y + Math.sin(p) * hoch; r = Math.cos(p); }
    else if (j <= ob) { const p = Math.PI / 2 * (1 - j / ob); y = K.y + Math.sin(p) * hoch; r = Math.cos(p); }
    else { const t = (j - ob) / (M - ob); y = K.y + (yb - K.y) * t; const u = K.y - y; r = 1 - 0.1 * weich(0.02, 0.12, u) + locker * weich(0.08, 0.3, u) - (t > 0.8 ? einrollen / 0.11 * ((t - 0.8) / 0.2) ** 2 : 0); }
    const str = 1 + (0.02 * Math.sin(a * 17 + y * 9) + 0.012 * Math.sin(a * 31 - y * 14)) * Math.min(1, j / 7);
    const x = sa * r * (breit - d) * str, z = ca * r * (tief - d) * str + (y < K.y - 0.06 ? -(K.y - 0.06 - y) * 0.14 * (ca < 0.2 ? 1 : 0.2) : 0);
    // Seitenscheitel: neben der Linie steht das Haar ein wenig höher
    const sch = ca > -0.3 && j < M * 0.8 ? -0.005 * Math.exp(-(((x - Math.sin(scheitel) * 0.075) / 0.007) ** 2)) : 0;
    pos.push(x, y - (innen ? 0.005 * Math.min(1, j / 6 + 0.3) : 0) + sch, K.z + z);
  }
  const Z = N + 1, S = Z * (M + 1);
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const p = j * Z + i, q = p + 1, u = p + Z, v = u + 1; idx.push(p, u, q, q, u, v, S + p, S + q, S + u, S + q, S + v, S + u); }
  for (let i = 0; i < N; i++) { const p = M * Z + i; idx.push(p, S + p, p + 1, p + 1, S + p, S + p + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // Naht hinten (i = 0 und i = N): gleiche Normalen, sonst sieht man eine Linie
  const nm = g.attributes.normal; for (let l = 0; l < 2; l++) for (let j = 0; j <= M; j++) { const p = l * S + j * Z, q = p + N, v = new THREE.Vector3(nm.getX(p) + nm.getX(q), nm.getY(p) + nm.getY(q), nm.getZ(p) + nm.getZ(q)).normalize(); nm.setXYZ(p, v.x, v.y, v.z); nm.setXYZ(q, v.x, v.y, v.z); }
  const uv = new Float32Array(pos.length / 3 * 2); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return form(g, farbe, mat);
}
// Ohrhöhe → Nacken: Saum für zusammengebundenes Haar
const NACKEN = (q) => K.y - 0.012 - 0.075 * weich(1.5, 2.6, q);

// Diese Frisuren bedecken den ganzen Kopf: das kurze Haar des Kopfmodells wird dann ausgeblendet
const DECKT = ['lang', 'bob', 'dutt', 'flechtzoepfe', 'locken', 'kopftuch'];
// Augenbrauen für das Frauen-Modell (es bringt keine mit – ohne sie wirken Gesichter leer und Gefühle sind schwer zu lesen)
export function baueBrauen(farbe, mat) {
  const g = new THREE.Group(), c = new THREE.Color(farbe).multiplyScalar(0.72), P = (x, y, z) => new THREE.Vector3(x, y, z);
  for (const sx of [-1, 1]) {
    const k = new THREE.CatmullRomCurve3([P(sx * 0.018, 0.1185, 0.1145), P(sx * 0.036, 0.1235, 0.1125), P(sx * 0.056, 0.1185, 0.1035)]);
    const t = new THREE.TubeGeometry(k, 12, 0.0032, 5), a = t.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < a.count; i++) { const u = Math.floor(i / 6) / 12; k.getPointAt(Math.min(1, u), v); const f = u > 0.55 ? 1 - (u - 0.55) * 1.7 : 1; a.setXYZ(i, v.x + (a.getX(i) - v.x) * f, v.y + (a.getY(i) - v.y) * f, v.z + (a.getZ(i) - v.z) * f); }
    g.add(form(t, c, mat));
  }
  return g;
}
export function baueFrisur(look = {}, mat) {
  const g = new THREE.Group(); g.name = 'frisur'; g.userData.deckt = DECKT.includes(look.hairStyle);
  const haar = look.hair || '#3a2a1c', stil = look.hairStyle, kopf = look.head;
  const tuch = look.headColor || look.top || '#7a4e8a';
  const kugel = (r, x, y, z, f = haar) => form(new THREE.IcosahedronGeometry(r, 2), f, mat, [x, y, z]);
  const breit = look.schmal ? 0.1 : 0.108;
  if (stil === 'lang') {
    // hinten bis über die Schultern, an den Seiten vor die Schulter
    g.add(haube(haar, mat, { breit, enden: (q) => K.y - 0.17 - 0.15 * weich(1.5, 2.3, q), locker: 0.16, spitzen: 0.014 }));
  } else if (stil === 'bob') {
    g.add(haube(haar, mat, { breit: breit + 0.003, enden: (q) => K.y - 0.098 + 0.02 * weich(1.6, 2.8, q), locker: 0.1, einrollen: 0.018, spitzen: 0.005, scheitel: -0.3 }));
  } else if (stil === 'dutt') {
    g.add(haube(haar, mat, { breit: breit - 0.002, enden: NACKEN, offen: 1.06, stirn: 0.058, einrollen: 0, spitzen: 0.003 }));
    // Knoten: gewickelte Ringe um einen Kern
    g.add(kugel(0.044, 0, K.y + 0.128, K.z - 0.07));
    for (const [r, d, y] of [[0.036, 0.017, 0.112], [0.03, 0.018, 0.135], [0.016, 0.017, 0.155]]) g.add(form(new THREE.TorusGeometry(r, d, 8, 22), haar, mat, [0, K.y + y, K.z - 0.07 - (y - 0.112) * 0.25], [Math.PI / 2 - 0.3, 0, 0]));
  } else if (stil === 'flechtzoepfe') {
    g.add(haube(haar, mat, { breit: breit - 0.002, enden: NACKEN, offen: 1.06, stirn: 0.054, einrollen: 0, spitzen: 0.003, scheitel: 0 }));
    // Zopf: zwei Stränge, die sich abwechselnd überlagern, Haargummi, Quaste
    for (const sx of [-1, 1]) {
      const X = breit - 0.004;
      for (let i = 0; i < 7; i++) { const w = i % 2 ? 1 : -1, d = 1 - i * 0.035; g.add(form(new THREE.SphereGeometry(0.0225 * d, 12, 9), haar, mat, [sx * (X + 0.004 + i * 0.0018 + w * 0.006), K.y - 0.03 - i * 0.0215, K.z - 0.012 + i * 0.0075], [0, 0, sx * w * 0.75], [0.86, 1.25, 0.86])); }
      g.add(form(new THREE.TorusGeometry(0.0115, 0.0055, 6, 14), look.top || '#e85d75', mat, [sx * (X + 0.016), K.y - 0.182, K.z + 0.05], [Math.PI / 2, 0, 0]));
      g.add(form(new THREE.ConeGeometry(0.019, 0.05, 10), haar, mat, [sx * (X + 0.017), K.y - 0.206, K.z + 0.066], [-0.25, 0, 0]));
    }
  } else if (stil === 'locken') {
    g.add(haube(haar, mat, { breit: breit + 0.002, enden: (q) => K.y - 0.03, stirn: 0.06, einrollen: 0 }));
    const eng = breit / 0.108;
    // viele kleine Locken in Spiralreihen über Scheitel, Seiten und Hinterkopf (das Gesicht bleibt frei)
    for (let i = 0; i < 112; i++) { const t = (i + 0.5) / 112, y = 1 - t * 1.42, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, x = Math.sin(a) * q, z = Math.cos(a) * q; if (z > 0.3 && y < 0.52) continue; if (z > 0.02 && y < 0.1) continue;
      const w = 0.5 + 0.5 * Math.sin(i * 7.3), R = K.r * (1.2 + 0.1 * w); g.add(form(new THREE.IcosahedronGeometry(0.019 + 0.013 * w, 1), haar, mat, [x * R * 0.95 * eng, K.y + y * R, K.z + z * R], [i, i * 2, 0], [1, 0.82, 1])); }
  } else if (stil === 'irokese') {
    for (let i = 0; i < 6; i++) g.add(form(new THREE.BoxGeometry(0.03, 0.075 - Math.abs(i - 2.2) * 0.012, 0.045), haar, mat, [0, K.y + 0.118 - Math.abs(i - 2.2) * 0.012, K.z + 0.085 - i * 0.04], [0.5 - i * 0.26, 0, 0]));
  } else if (stil === 'stachel') {
    for (let i = 0; i < 26; i++) { const a = i * 2.39996, q = Math.sqrt((i + 0.4) / 26) * 0.088, x = Math.sin(a) * q, z = Math.cos(a) * q, w = 0.5 + 0.5 * Math.sin(i * 5.1); g.add(form(new THREE.ConeGeometry(0.017, 0.058 + 0.022 * w, 7), haar, mat, [x, K.y + 0.128 - q * q * 5.2, K.z + z], [z * 7 + 0.18, 0, -x * 7])); }   // dichte, kurze Spitzen statt sieben Zacken
  } else if (stil === 'kopftuch') {
    // Tuch um Kopf und Hals, das Gesicht bleibt frei
    g.add(form(new THREE.SphereGeometry(K.r * 1.3, 28, 16, Math.PI / 2 + 0.6, Math.PI * 2 - 1.2, 0, 2.5), tuch, mat, [0, K.y + 0.005, K.z - 0.006]));
    g.add(form(new THREE.SphereGeometry(K.r * 1.305, 22, 9, Math.PI / 2 - 0.68, 1.36, 0.0, 0.98), tuch, mat, [0, K.y + 0.005, K.z - 0.006]));   // Stirn bis knapp über die Brauen
    g.add(form(new THREE.CylinderGeometry(0.085, 0.16, 0.15, 10, 1, true), tuch, mat, [0, K.y - 0.145, K.z - 0.005]));           // fällt auf die Schultern
  }
  if (stil !== 'kopftuch') for (const c of g.children) c.userData.haar = true;   // bekommt Strähnen und Glanz (figurstoff.js)
  // Kopfbedeckung (über dem Haar)
  if (kopf === 'muetze') {
    g.add(form(new THREE.SphereGeometry(K.r * 1.27, 26, 12, 0, Math.PI * 2, 0, 1.3), tuch, mat, [0, K.y + 0.012, K.z]));
    g.add(form(new THREE.CylinderGeometry(K.r * 1.3, K.r * 1.3, 0.038, 28, 1, true), tuch, mat, [0, K.y + 0.045, K.z]));
  } else if (kopf === 'cap') {
    g.add(form(new THREE.SphereGeometry(K.r * 1.25, 26, 12, 0, Math.PI * 2, 0, 1.22), tuch, mat, [0, K.y + 0.015, K.z]));
    g.add(form(new THREE.BoxGeometry(0.16, 0.012, 0.11), tuch, mat, [0, K.y + 0.055, K.z + 0.155], [0.12, 0, 0]));
  } else if (kopf === 'bucket') {   // Fischerhut: runde Krone, breite, leicht hängende Krempe
    g.add(form(new THREE.CylinderGeometry(K.r * 1.08, K.r * 1.22, 0.075, 28, 1), tuch, mat, [0, K.y + 0.07, K.z]));
    g.add(form(new THREE.CylinderGeometry(K.r * 1.75, K.r * 1.25, 0.03, 28, 1, true), tuch, mat, [0, K.y + 0.028, K.z]));
    g.add(form(new THREE.CylinderGeometry(K.r * 1.08, K.r * 1.08, 0.01, 28), tuch, mat, [0, K.y + 0.108, K.z]));
  } else if (kopf === 'kopfhoerer') {   // Bügel über den Kopf, zwei Muscheln an den Ohren
    g.add(form(new THREE.TorusGeometry(K.r * 1.2, 0.012, 6, 18, Math.PI), '#2b2b33', mat, [0, K.y - 0.005, K.z - 0.005]));
    for (const sx of [-1, 1]) g.add(form(new THREE.CylinderGeometry(0.042, 0.042, 0.035, 14), tuch, mat, [sx * K.r * 1.18, K.y - 0.02, K.z], [0, 0, Math.PI / 2]));
  } else if (kopf === 'propeller') {   // Propellermütze: bunte Kappe, Stab, zwei Flügel
    g.add(form(new THREE.SphereGeometry(K.r * 1.25, 26, 12, 0, Math.PI * 2, 0, 1.25), tuch, mat, [0, K.y + 0.015, K.z]));
    g.add(form(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 6), '#c0c6cf', mat, [0, K.y + 0.16, K.z]));
    g.add(form(new THREE.BoxGeometry(0.17, 0.006, 0.03), '#e85d75', mat, [0, K.y + 0.185, K.z], [0, 0.5, 0]));
    g.add(form(new THREE.BoxGeometry(0.03, 0.006, 0.17), '#ffd166', mat, [0, K.y + 0.186, K.z], [0, 0.5, 0]));
  } else if (kopf === 'krone') {   // Krone: Reif mit fünf Zacken
    g.add(form(new THREE.CylinderGeometry(K.r * 1.12, K.r * 1.12, 0.04, 28, 1, true), tuch, mat, [0, K.y + 0.1, K.z]));
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.add(form(new THREE.ConeGeometry(0.02, 0.05, 4), tuch, mat, [Math.sin(a) * K.r * 1.1, K.y + 0.14, K.z + Math.cos(a) * K.r * 1.1])); }
  } else if (kopf === 'ohren') {   // Haarreif mit Katzenohren (außen Farbe, innen rosa)
    g.add(form(new THREE.TorusGeometry(K.r * 1.17, 0.009, 6, 18, Math.PI), tuch, mat, [0, K.y - 0.004, K.z + 0.012]));
    for (const sx of [-1, 1]) {
      g.add(form(new THREE.ConeGeometry(0.046, 0.085, 4), tuch, mat, [sx * 0.07, K.y + 0.13, K.z + 0.012], [0, Math.PI / 4, sx * -0.38]));
      g.add(form(new THREE.ConeGeometry(0.022, 0.048, 4), '#ffb3c7', mat, [sx * 0.066, K.y + 0.12, K.z + 0.026], [0, Math.PI / 4, sx * -0.38]));
    }
  } else if (kopf === 'kapuze') {   // Kapuze eines Pullis: Gesicht frei, fällt auf die Schultern
    g.userData.deckt = true;
    g.add(form(new THREE.SphereGeometry(K.r * 1.34, 28, 16, Math.PI / 2 + 0.7, Math.PI * 2 - 1.4, 0, 2.3), tuch, mat, [0, K.y + 0.004, K.z - 0.012]));
    g.add(form(new THREE.CylinderGeometry(0.1, 0.17, 0.12, 12, 1, true), tuch, mat, [0, K.y - 0.15, K.z - 0.02]));
  } else if (kopf === 'dino') {   // Dino-Kapuze: weite Schale (Gesicht frei), Stacheln auf der Mitte, zwei Kulleraugen oben
    g.userData.deckt = true;
    g.add(form(new THREE.SphereGeometry(K.r * 1.32, 14, 9, Math.PI / 2 + 0.72, Math.PI * 2 - 1.44, 0, 2.15), tuch, mat, [0, K.y + 0.004, K.z - 0.008]));
    for (let i = 0; i < 6; i++) { const t = -0.35 + i * 0.36, R = K.r * 1.32, gr = 1 - Math.abs(i - 1.5) * 0.12;
      g.add(form(new THREE.ConeGeometry(0.026 * gr, 0.06 * gr, 4), '#f2b134', mat, [0, K.y + 0.004 + Math.cos(t) * R + 0.02 * Math.cos(t), K.z - 0.008 - Math.sin(t) * R - 0.02 * Math.sin(t)], [-t, 0, 0])); }
    for (const sx of [-1, 1]) {
      g.add(form(new THREE.SphereGeometry(0.024, 10, 8), '#ffffff', mat, [sx * 0.048, K.y + 0.118, K.z + 0.088]));
      g.add(form(new THREE.SphereGeometry(0.012, 8, 6), '#1b1b1f', mat, [sx * 0.048, K.y + 0.122, K.z + 0.108]));
    }
  } else if (kopf === 'einhorn') {   // Haarreif mit goldenem, gedrehtem Horn und zwei kleinen Ohren
    g.add(form(new THREE.TorusGeometry(K.r * 1.17, 0.009, 6, 18, Math.PI), tuch, mat, [0, K.y - 0.004, K.z + 0.012]));
    const horn = form(new THREE.ConeGeometry(0.03, 0.17, 8, 4), '#ffd166', mat, [0, K.y + 0.185, K.z + 0.06], [0.35, 0, 0]); g.add(horn);
    for (let i = 0; i < 4; i++) g.add(form(new THREE.TorusGeometry(0.026 - i * 0.005, 0.004, 4, 10), '#f2b134', mat, [0, K.y + 0.135 + i * 0.03, K.z + 0.042 + i * 0.0105], [Math.PI / 2 + 0.35, 0, 0]));
    for (const sx of [-1, 1]) g.add(form(new THREE.ConeGeometry(0.022, 0.045, 4), tuch, mat, [sx * 0.08, K.y + 0.11, K.z - 0.005], [0, Math.PI / 4, sx * -0.6]));
  } else if (kopf === 'kochmuetze') {   // Kochmütze: Band und bauschige Falten
    g.add(form(new THREE.CylinderGeometry(K.r * 1.17, K.r * 1.14, 0.065, 28, 1), tuch, mat, [0, K.y + 0.085, K.z]));
    g.add(form(new THREE.SphereGeometry(K.r * 1.22, 22, 12), tuch, mat, [0, K.y + 0.16, K.z]));
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; g.add(form(new THREE.SphereGeometry(0.05, 12, 9), tuch, mat, [Math.sin(a) * K.r * 0.98, K.y + 0.165 + (i % 2) * 0.012, K.z + Math.cos(a) * K.r * 0.98])); }
  } else if (kopf === 'helm') {   // Fahrradhelm: Schale, helle Rippen, Schirm, Kinnriemen
    g.add(form(new THREE.SphereGeometry(K.r * 1.32, 28, 14, 0, Math.PI * 2, 0, 1.3), tuch, mat, [0, K.y + 0.022, K.z]));
    for (const x of [-0.055, 0, 0.055]) g.add(form(new THREE.TorusGeometry(K.r * 1.3 - Math.abs(x) * 0.28, 0.009, 6, 24, Math.PI * 0.84), '#f4f6f8', mat, [x, K.y + 0.026, K.z], [-0.25, Math.PI / 2, 0]));
    g.add(form(new THREE.BoxGeometry(0.17, 0.012, 0.06), '#20242c', mat, [0, K.y + 0.062, K.z + 0.145], [0.16, 0, 0]));
    for (const sx of [-1, 1]) g.add(form(new THREE.BoxGeometry(0.008, 0.15, 0.014), '#20242c', mat, [sx * K.r * 1.06, K.y - 0.035, K.z + 0.012], [0.1, 0, sx * -0.12]));
  } else if (kopf === 'lorbeer') {   // Lorbeerkranz: Blattpaare rund um den Kopf, vorn offen
    for (let i = 0; i < 13; i++) { const a = 0.34 + i / 12 * (Math.PI * 2 - 0.68), R = K.r * 1.2;
      for (const o of [-1, 1]) g.add(form(new THREE.SphereGeometry(0.026, 9, 6), i % 2 ? tuch : '#f6d873', mat, [Math.sin(a) * R, K.y + 0.07 + o * 0.016, K.z + Math.cos(a) * R], [o * 0.5, a + Math.PI / 2, 0], [1.25, 0.42, 0.28])); }
    g.add(form(new THREE.TorusGeometry(K.r * 1.17, 0.006, 6, 30), '#c9952a', mat, [0, K.y + 0.07, K.z], [Math.PI / 2, 0, 0]));
  } else if (kopf === 'stirnband' || kopf === 'bandana') {
    g.add(form(new THREE.CylinderGeometry(K.r * 1.19, K.r * 1.19, kopf === 'bandana' ? 0.05 : 0.034, 28, 1, true), tuch, mat, [0, K.y + 0.05, K.z]));
  }
  // Brille: zwei Ringe und ein Steg vor den Augen
  if (look.glasses && look.glassesStyle) {   // Belohnungs-Brillen (garderobe.js)
    const fb = look.glasses === true ? '#2b2b33' : look.glasses, st = look.glassesStyle, Y = K.y - 0.012, Z = K.z + 0.104;
    if (st === 'sonne') for (const sx of [-1, 1]) g.add(form(new THREE.CylinderGeometry(0.031, 0.031, 0.008, 14), '#1b1f27', mat, [sx * 0.04, Y, Z], [Math.PI / 2, 0, 0]));
    if (st === 'sport') g.add(form(new THREE.BoxGeometry(0.15, 0.04, 0.012), fb, mat, [0, Y, Z + 0.004]));
    if (st === 'herz') for (const sx of [-1, 1]) { g.add(form(new THREE.SphereGeometry(0.018, 8, 6), fb, mat, [sx * 0.04 - 0.012, Y + 0.008, Z])); g.add(form(new THREE.SphereGeometry(0.018, 8, 6), fb, mat, [sx * 0.04 + 0.012, Y + 0.008, Z])); g.add(form(new THREE.ConeGeometry(0.03, 0.035, 4), fb, mat, [sx * 0.04, Y - 0.014, Z], [Math.PI, Math.PI / 4, 0])); }
    if (st === 'stern') for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.add(form(new THREE.ConeGeometry(0.012, 0.03, 4), fb, mat, [sx * 0.04 + Math.sin(a) * 0.016, Y + Math.cos(a) * 0.016, Z], [0, 0, -a])); }
    g.add(form(new THREE.BoxGeometry(0.026, 0.006, 0.006), fb, mat, [0, Y + 0.004, Z + 0.002]));
    for (const sx of [-1, 1]) g.add(form(new THREE.BoxGeometry(0.006, 0.006, 0.1), fb, mat, [sx * 0.067, Y + 0.004, K.z + 0.055]));
  } else if (look.glasses) {
    const fb = look.glasses === true ? '#2b2b33' : look.glasses;
    for (const sx of [-1, 1]) { const r = form(new THREE.TorusGeometry(0.028, 0.0055, 6, 14), fb, mat, [sx * 0.04, K.y - 0.012, K.z + 0.104]); g.add(r); }
    g.add(form(new THREE.BoxGeometry(0.026, 0.006, 0.006), fb, mat, [0, K.y - 0.008, K.z + 0.106]));
    for (const sx of [-1, 1]) g.add(form(new THREE.BoxGeometry(0.006, 0.006, 0.1), fb, mat, [sx * 0.067, K.y - 0.008, K.z + 0.055]));
  }
  if (!g.children.length) return null;
  // Alle Teile zu EINEM Netz zusammenfassen (vorher bis zu 20 Zeichenaufrufe je Frisur, z. B. bei Locken)
  try {
    const geos = g.children.map((m) => { m.updateMatrix(); const x = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); x.applyMatrix4(m.matrix);
      const p = x.attributes.position, d = new Int16Array(p.count * 4), z = (v) => Math.max(-32767, Math.min(32767, Math.round(v * 16383.5)));   // Ruhelage wie in figurstoff.js: Kopfmitte bei y 1,70
      for (let i = 0; i < p.count; i++) { d[i * 4] = z(p.getX(i)); d[i * 4 + 1] = z(p.getY(i) + 1.6); d[i * 4 + 2] = z(p.getZ(i) + 0.02); d[i * 4 + 3] = m.userData.haar ? 16383 : 0; }
      x.setAttribute('aRuhe', new THREE.BufferAttribute(d, 4, true)); return x; });
    const ein = mergeGeometries(geos);
    if (ein) {
      ein.computeBoundingSphere();
      const m = new THREE.Mesh(ein, mat); m.castShadow = true; m.name = 'frisur-teil';
      const g2 = new THREE.Group(); g2.name = 'frisur'; g2.userData.deckt = g.userData.deckt; g2.add(m);
      g.children.forEach((c) => c.geometry.dispose());
      return g2;
    }
  } catch (e) { /* dann eben einzeln */ }
  return g;
}

