// Haar, das man schneiden kann: mehrere hundert Strähnen, die vom Scheitel über den Kopf fließen und dann fallen. Die Form kommt aus wenigen Zahlen
// (Saumhöhe, Länge oben und an den Seiten, Pony), deshalb lässt sich jeder Zwischenstand beim Schneiden zeigen. Maße im Kopfraum wie in frisur.js.
import * as THREE from 'three';
const M = { y: 0.10, z: 0.008, b: 0.1, h: 0.123, t: 0.118 }, SEG = 15, PI = Math.PI;   // Kopf als Ellipsoid
const weich = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Formen: saum = Höhe, auf der lange Haare enden; oben/seite = größte Länge (kurzes Haar); pony 0..1
export const FORM = { lang: { saum: -0.235, oben: 9, seite: 9 }, spitzen: { saum: -0.175, oben: 9, seite: 9 }, schulter: { saum: -0.115, oben: 9, seite: 9 }, kinn: { saum: -0.022, oben: 9, seite: 9 }, kurz: { saum: 0.02, oben: 0.085, seite: 0.05 } };
export function haarForm(laenge, extra) { const f = { ...FORM[laenge], pony: 0, glatt: laenge === 'spitzen' || laenge === 'lang' ? 0 : 1 }; if (laenge === 'kurz') f.seite = extra ? 0.014 : 0.05; else if (extra) f.pony = 1; return f; }
// Umhang als Ringe (halbe Breite, Höhe unter dem Kopfgelenk, halbe Tiefe); coiffeur-3d.js baut ihn daraus
export const TUCH = [[0.066, -0.035, 0.066], [0.08, -0.058, 0.08], [0.14, -0.072, 0.118], [0.215, -0.094, 0.148], [0.272, -0.15, 0.175], [0.292, -0.275, 0.205], [0.325, -0.395, 0.3], [0.36, -0.49, 0.5], [0.39, -0.55, 0.64], [0.41, -0.7, 0.68], [0.42, -0.95, 0.69]];
function tuchBei(y) { for (let i = 1; i < TUCH.length; i++) if (y >= TUCH[i][1]) { const a = TUCH[i - 1], b = TUCH[i], q = Math.max(0, Math.min(1, (y - a[1]) / (b[1] - a[1]))); return [a[0] + (b[0] - a[0]) * q, a[2] + (b[2] - a[2]) * q + 0.004]; } return [0.35, 0.5]; }
export function baueHaar(farbe) {
  const c0 = new THREE.Color(farbe), w = []; let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, SCH = 0.022;
  // Wurzeln: gleichmäßig auf der Kopfhaut, ohne Gesicht und Hals
  const N = 1500; for (let i = 0; i < N; i++) { const y = 1 - (i + 0.5) / N * 1.75, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.399963 + r() * 0.3, x = Math.sin(a) * q, z = Math.cos(a) * q, v = Math.atan2(Math.abs(x), z);
    const grenze = v < 0.62 ? 0.60 - 0.06 * v : v < 1.25 ? 0.56 - (v - 0.62) * 0.55 : v < 1.72 ? 0.2 - (v - 1.25) * 0.75 : -0.15 - 0.5 * weich(1.72, 2.5, v); if (y < grenze) continue;   // Haaransatz vorn, Schläfe, um das Ohr, Nacken
    w.push({ x, y, z, v, hell: 0.8 + r() * 0.42, br: 0.0055 + r() * 0.0035, j: r() * 2 - 1, k: r() * 2 - 1, lage: r(), welle: r() * 6.28, vorn: z > 0.3 && Math.abs(x) < 0.6 && y < 0.9 }); }
  const Z = w.length, ecken = Z * (SEG + 1) * 3, pos = new Float32Array(ecken * 3), nor = new Float32Array(ecken * 3), col = new Float32Array(ecken * 3), idx = [];
  for (let i = 0; i < Z; i++) { for (let j = 0; j <= SEG; j++) { const h = w[i].hell * (0.62 + 0.45 * weich(0, 0.5, j / SEG)); for (let k = 0; k < 3; k++) { const p = (i * (SEG + 1) + j) * 3 + k, m = h * (k === 1 ? 1.06 : 0.9); col[p * 3] = c0.r * m; col[p * 3 + 1] = c0.g * m; col[p * 3 + 2] = c0.b * m; } } for (let j = 0; j < SEG; j++) { const o = (i * (SEG + 1) + j) * 3; idx.push(o, o + 1, o + 3, o + 1, o + 4, o + 3, o + 1, o + 2, o + 4, o + 2, o + 5, o + 4); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide }), m = new THREE.Mesh(g, mat); m.castShadow = true; m.frustumCulled = false; const gr = new THREE.Group(); gr.name = 'haar'; gr.add(m);
  // Kopfhaut: dunkle Haube darunter, damit nirgends Haut durchscheint
  const hg = new THREE.SphereGeometry(1, 40, 28), hp = hg.attributes.position, hi = []; for (let i = 0; i < hp.count; i++) hp.setXYZ(i, hp.getX(i) * M.b, hp.getY(i) * M.h, hp.getZ(i) * M.t);
  { const ix = hg.index, ob = (i) => { const x = hp.getX(i) / M.b, y = hp.getY(i) / M.h, z = hp.getZ(i) / M.t, v = Math.atan2(Math.abs(x), z), gz = v < 0.62 ? 0.62 - 0.06 * v : v < 1.25 ? 0.58 - (v - 0.62) * 0.55 : v < 1.72 ? 0.22 - (v - 1.25) * 0.75 : -0.13 - 0.5 * weich(1.72, 2.5, v); return y > gz; }; for (let i = 0; i < ix.count; i += 3) if (ob(ix.getX(i)) && ob(ix.getX(i + 1)) && ob(ix.getX(i + 2))) hi.push(ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)); hg.setIndex(hi); }
  const haut = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ color: c0.clone().multiplyScalar(0.6), roughness: 0.8 })); haut.position.set(0, M.y, M.z); gr.add(haut);
  const P = new Float32Array((SEG + 1) * 3);
  // form: Ergebnis von haarForm; alt + p: Übergang (die Schere läuft von links vorn um den Kopf nach rechts vorn, p 0..1); nass: dunkler, glänzend, eng anliegend
  function forme(form, alt = null, p = 1, nass = 0) {
    for (let i = 0; i < Z; i++) { const o = w[i], a = Math.atan2(o.x, o.z), lauf = (a < 0 ? -a : 2 * PI - a) / (2 * PI), da = alt ? weich(0, 1, (p * 1.12 - lauf) / 0.06) : 1, F = (k) => (alt ? alt[k] + (form[k] - alt[k]) * da : form[k]);
      const saum = F('saum'), obenL = F('oben'), seiteL = F('seite'), pony = o.vorn ? F('pony') : 0, oben = weich(0.2, 0.72, o.y), kurz = Math.min(obenL, 1) < 0.5;
      const max = Math.min(0.5, (seiteL + (obenL - seiteL) * oben) * (1 + o.j * 0.1)), ende = saum + o.j * 0.007 + (kurz ? -9 : 0);
      // Startrichtung: weg vom Seitenscheitel; Pony nach vorn
      const seite = o.x * M.b > SCH ? 1 : -1, nachV = o.vorn ? pony : 0; let px = o.x * M.b, py = o.y * M.h, pz = o.z * M.t, dx = (nachV > 0.5 ? px * 4 : seite * (o.vorn ? 1.25 : 0.9)) + o.j * 0.1, dy = 0.25, dz = (o.z > 0 ? (nachV ? nachV * 1.5 : kurz ? 0.75 : 0.05 - o.z * 0.95) : -0.55) + o.k * 0.12;
      const huelle = 1.02 + 0.075 * o.lage * (1 - nass * 0.6) + (kurz ? 0.02 : 0.03), L = Math.min(max, 0.46), st = L / SEG; let lx = px, ly = py, lz = pz, fertig = false;
      const bodenY = nachV > 0.5 ? 0.042 + o.j * 0.004 : -9;
      for (let j = 0; j <= SEG; j++) { P[j * 3] = lx; P[j * 3 + 1] = ly; P[j * 3 + 2] = lz; if (fertig) continue;
        // ein Schritt: an der Kopfform entlang, sonst fallen
        const ex = lx / M.b, ey = ly / M.h, ez = lz / M.t, er = Math.hypot(ex, ey, ez); dy -= st * (kurz ? 9 : 26); let n = Math.hypot(dx, dy, dz); dx /= n; dy /= n; dz /= n;
        if (ly < -0.03 && !kurz) { dx *= 0.72; dz *= 0.72; }
        let nx = lx + dx * st, ny = ly + dy * st, nz = lz + dz * st; const qx = nx / M.b, qy = ny / M.h, qz = nz / M.t, qr = Math.hypot(qx, qy, qz), h = 1 + (huelle - 1) * Math.min(1, (j + 1) / 3) + (kurz ? 0.1 * oben * (j / SEG) : 0);
        if (qr < h || (qr < h + 0.12 && ny > -0.01 && er < h + 0.05 && dy > -0.97)) { const f = h / qr; nx *= f; ny *= f; nz *= f; }
        // Gesicht bleibt frei: vorn fällt das Haar neben Schläfe und Wange
        if (!kurz && nachV < 0.5 && nz > 0.035 && ny < 0.072) { const hx = Math.abs(nx), nz2 = 0.079 * weich(0.075, 0.03, ny) + 0.02; if (hx < nz2) nx = (nx < 0 || (nx === 0 && seite < 0) ? -1 : 1) * (hx + (nz2 - hx) * 0.6); }
        if (!kurz && ny < -0.05) { const u = Math.min(1, (-0.05 - ny) / 0.14), hx = Math.abs(nx), halten = 0.066 + 0.04 * (o.k * 0.5 + 0.5) + 0.045 * u * (o.k * 0.5 + 0.5); if (o.v < 2.05) nx = (nx < 0 ? -1 : 1) * (hx + (halten - hx) * (hx < halten ? 0.4 : 0.2)); nx += Math.sin(o.welle + j * 0.55) * 0.0012 * (1 - nass); if (nz < 0) nz -= 0.0004; }   // vorn neben dem Hals, hinten über den Rücken
        // auf dem Umhang liegt das Haar auf: die Seiten vorn, der Rest hinten
        if (!kurz && ny < -0.07) { const [b, t] = tuchBei(ny + M.y), vorn = o.v < 2.05; if (vorn && nz < 0.03) nz += ((ny < -0.12 ? 0.09 : 0.05) - nz) * 0.4; const q = (nx / b) ** 2 + (nz / t) ** 2; if (q < 1) { const zz = Math.sqrt(Math.max(0, 1 - Math.min(0.96, (nx / b) ** 2))) * t * 1.02 + 0.009 * o.lage; nz += ((vorn ? zz : -zz) - nz) * 0.95; } }
        dx = nx - lx; dy = ny - ly; dz = nz - lz; lx = nx; ly = ny; lz = nz; if (ly + M.y <= ende || ly <= bodenY) fertig = true; }
      // Band mit gewölbter Mitte, Spitze schmal
      for (let j = 0; j <= SEG; j++) { const a0 = Math.max(0, j - 1) * 3, a1 = Math.min(SEG, j + 1) * 3, x = P[j * 3], y = P[j * 3 + 1], z = P[j * 3 + 2]; let tx = P[a1] - P[a0], ty = P[a1 + 1] - P[a0 + 1], tz = P[a1 + 2] - P[a0 + 2], nx = x / (M.b * M.b), ny = Math.max(y, -0.01) / (M.h * M.h), nz = z / (M.t * M.t); let n = Math.hypot(nx, ny, nz) || 1; nx /= n; ny /= n; nz /= n;
        let bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx; n = Math.hypot(bx, by, bz) || 1; bx /= n; by /= n; bz /= n; if (n === 1 && !bx) bx = 1; const q = j / SEG, br = o.br * (0.75 + 0.5 * Math.sin(Math.min(1, q * 1.3) * 2.2)) * (q > 0.8 ? 1 - (q - 0.8) * (kurz ? 3.6 : 2.4) : 1);
        for (let k = 0; k < 3; k++) { const u = (i * (SEG + 1) + j) * 9 + k * 3, e = k - 1, h = k === 1 ? 0.0018 : 0; pos[u] = x + bx * e * br + nx * h; pos[u + 1] = y + M.y + by * e * br + ny * h; pos[u + 2] = z + M.z + bz * e * br + nz * h; const mx = nx + bx * e * 0.75, my = ny + by * e * 0.75, mz = nz + bz * e * 0.75, l = Math.hypot(mx, my, mz); nor[u] = mx / l; nor[u + 1] = my / l; nor[u + 2] = mz / l; } } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; mat.roughness = 0.5 - nass * 0.3; mat.color.setScalar(1 - nass * 0.42);
  }
  return { gruppe: gr, forme, mitte: M, get zahl() { return Z; } };
}
