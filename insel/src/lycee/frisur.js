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
// Diese Frisuren bedecken den ganzen Kopf: das kurze Haar des Kopfmodells wird dann ausgeblendet
const DECKT = ['lang', 'bob', 'dutt', 'flechtzoepfe', 'locken', 'kopftuch'];
export function baueFrisur(look = {}, mat) {
  const g = new THREE.Group(); g.name = 'frisur'; g.userData.deckt = DECKT.includes(look.hairStyle);
  if (['lang', 'bob', 'dutt', 'flechtzoepfe', 'locken'].includes(look.hairStyle)) g.add(ansatz(look.hair || '#3a2a1c', mat));
  const haar = look.hair || '#3a2a1c', stil = look.hairStyle, kopf = look.head;
  const tuch = look.headColor || look.top || '#7a4e8a';
  const kugel = (r, x, y, z, f = haar) => form(new THREE.IcosahedronGeometry(r, 2), f, mat, [x, y, z]);
  if (stil === 'lang') {
    g.add(schale(haar, mat, { seite: 0.75, tief: 2.0 }));
    // Haar fällt hinten bis über die Schultern
    g.add(form(new THREE.CylinderGeometry(K.r * 1.14, K.r * 0.9, 0.3, 22, 1, false, Math.PI / 2 + 0.25, Math.PI - 0.5), haar, mat, [0, K.y - 0.17, K.z - 0.005]));
    g.add(kugel(0.045, 0.085, K.y - 0.07, 0.03)); g.add(kugel(0.045, -0.085, K.y - 0.07, 0.03));   // Strähnen vor den Schultern
  } else if (stil === 'bob') {
    g.add(schale(haar, mat, { seite: 0.95, tief: 2.15 }));
    g.add(form(new THREE.CylinderGeometry(K.r * 1.2, K.r * 1.1, 0.1, 22, 1, false, Math.PI / 2 - 0.35, Math.PI + 0.7), haar, mat, [0, K.y - 0.07, K.z]));
  } else if (stil === 'dutt') {
    g.add(schale(haar, mat, { seite: 0.5, tief: 1.75 }));
    g.add(kugel(0.055, 0, K.y + 0.1, K.z - 0.1));
  } else if (stil === 'flechtzoepfe') {
    g.add(schale(haar, mat, { seite: 0.6, tief: 1.85 }));
    for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) g.add(kugel(0.03 - i * 0.002, sx * (0.092 + i * 0.004), K.y - 0.03 - i * 0.045, K.z + 0.02 + i * 0.006));
  } else if (stil === 'locken') {
    g.add(schale(haar, mat, { seite: 0.6, tief: 1.9 }));
    // viele kleine Locken in Spiralreihen über Scheitel, Seiten und Hinterkopf (das Gesicht bleibt frei)
    for (let i = 0; i < 112; i++) { const t = (i + 0.5) / 112, y = 1 - t * 1.42, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, x = Math.sin(a) * q, z = Math.cos(a) * q; if (z > 0.3 && y < 0.52) continue; if (z > 0.02 && y < 0.1) continue;
      const w = 0.5 + 0.5 * Math.sin(i * 7.3), R = K.r * (1.2 + 0.1 * w); g.add(form(new THREE.IcosahedronGeometry(0.019 + 0.013 * w, 1), haar, mat, [x * R, K.y + y * R, K.z + z * R], [i, i * 2, 0], [1, 0.82, 1])); }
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

