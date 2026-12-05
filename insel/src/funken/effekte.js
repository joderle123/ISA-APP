// Funkenreich: Effekte ohne neue Objekte pro Bild. Funken (Teilchen), Schadenszahlen, Schlagbögen, Ringe, Lichtsäulen,
// Kamera-Ruck und Bildschirm-Blitz. Koordinaten in Kacheln.
export const MAX_T = 900;
export const T = {
  n: 0, x: new Float32Array(MAX_T), y: new Float32Array(MAX_T), z: new Float32Array(MAX_T), vx: new Float32Array(MAX_T), vy: new Float32Array(MAX_T), vz: new Float32Array(MAX_T),
  leben: new Float32Array(MAX_T), max: new Float32Array(MAX_T), gr: new Float32Array(MAX_T), farbe: new Uint8Array(MAX_T), art: new Uint8Array(MAX_T),
};
// Farben der Funken (Nummer → CSS)
export const FARBEN = ['#ffffff', '#ffe27a', '#ffb627', '#ff7a3a', '#ff4a4a', '#7fd3ff', '#4fa8ff', '#c77dff', '#4fe08a', '#d9dde6', '#9a8cff', '#ffd23f', '#8ef0ff', '#ff9ad5'];
export const FN = { weiss: 0, gelb: 1, gold: 2, orange: 3, rot: 4, hellblau: 5, blau: 6, lila: 7, gruen: 8, grau: 9, violett: 10, schwung: 11, eis: 12, rosa: 13 };
// art: 0 = fliegt und fällt, 1 = fliegt zum Helden (Funken beim Sieg), 2 = steigt auf, 3 = schwebt (Glut)

export function funke(x, y, vx, vy, leben, gr, farbe, art, z, vz) {
  let i = T.n;
  if (i >= MAX_T) { i = (Math.random() * MAX_T) | 0; } else T.n++;
  T.x[i] = x; T.y[i] = y; T.z[i] = z || 0; T.vx[i] = vx; T.vy[i] = vy; T.vz[i] = vz || 0;
  T.leben[i] = leben; T.max[i] = leben; T.gr[i] = gr; T.farbe[i] = farbe; T.art[i] = art || 0;
}
export function explosion(x, y, n, farbe, tempo, gr, leben) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = tempo * (0.3 + Math.random() * 0.9);
    funke(x, y, Math.cos(a) * v, Math.sin(a) * v * 0.7, (leben || 0.6) * (0.6 + Math.random() * 0.6), gr * (0.6 + Math.random() * 0.8), farbe, 0, 0.3, 1.5 + Math.random() * 3);
  }
}
export function teilchenSchritt(dt, hx, hy) {
  let i = 0;
  while (i < T.n) {
    T.leben[i] -= dt;
    if (T.leben[i] <= 0) {
      const j = --T.n;
      if (i !== j) { T.x[i] = T.x[j]; T.y[i] = T.y[j]; T.z[i] = T.z[j]; T.vx[i] = T.vx[j]; T.vy[i] = T.vy[j]; T.vz[i] = T.vz[j]; T.leben[i] = T.leben[j]; T.max[i] = T.max[j]; T.gr[i] = T.gr[j]; T.farbe[i] = T.farbe[j]; T.art[i] = T.art[j]; }
      continue;
    }
    const art = T.art[i];
    if (art === 1) {
      // erst auseinander, dann zum Helden
      const alter = T.max[i] - T.leben[i];
      if (alter > 0.25) {
        const dx = hx - T.x[i], dy = hy - 0.4 - T.y[i], d = Math.hypot(dx, dy) || 1;
        const v = 6 + alter * 22;
        T.vx[i] += (dx / d * v - T.vx[i]) * Math.min(1, dt * 8); T.vy[i] += (dy / d * v - T.vy[i]) * Math.min(1, dt * 8);
        if (d < 0.35) T.leben[i] = 0;
      } else { T.vx[i] *= 1 - dt * 3; T.vy[i] *= 1 - dt * 3; }
    } else if (art === 0) {
      T.vz[i] -= 9 * dt; T.z[i] += T.vz[i] * dt;
      if (T.z[i] < 0) { T.z[i] = 0; T.vz[i] *= -0.4; T.vx[i] *= 0.6; T.vy[i] *= 0.6; }
    } else if (art === 2) { T.vx[i] *= 1 - dt * 2; T.vy[i] *= 1 - dt * 2; T.z[i] += dt * 1.2; }
    else if (art === 3) { T.z[i] += dt * 0.6; T.vx[i] += Math.sin(T.leben[i] * 7 + i) * dt * 0.8; }
    T.x[i] += T.vx[i] * dt; T.y[i] += T.vy[i] * dt;
    i++;
  }
}

// Schadenszahlen und kurze Texte
const MAX_Z = 70;
export const ZAHLEN = [];
for (let i = 0; i < MAX_Z; i++) ZAHLEN.push({ aktiv: false, x: 0, y: 0, vx: 0, t: 0, max: 1, text: '', farbe: '#fff', gr: 1, krit: false });
let zIdx = 0;
export function zahl(x, y, text, farbe, gr, krit, dauer) {
  let z = null;
  for (let k = 0; k < MAX_Z; k++) { const c = ZAHLEN[(zIdx + k) % MAX_Z]; if (!c.aktiv) { z = c; zIdx = (zIdx + k + 1) % MAX_Z; break; } }
  if (!z) { z = ZAHLEN[zIdx]; zIdx = (zIdx + 1) % MAX_Z; }
  z.aktiv = true; z.x = x + (Math.random() - 0.5) * 0.5; z.y = y; z.vx = (Math.random() - 0.5) * 0.8; z.t = 0; z.max = dauer || (krit ? 1.1 : 0.85);
  z.text = String(text); z.farbe = farbe; z.gr = gr || 1; z.krit = !!krit;
}

// Schlagbögen, Ringe, Lichtsäulen, Warnkreise
export const BOEGEN = []; export const RINGE = []; export const SAEULEN = [];
// Effekt-Animationen aus lpc/fx: { name, x, y, t, dauer, w (Winkel), s (Maßstab), add (additiv), schleife, alpha }
export const FXL = [];
export function fx(name, x, y, o) { o = o || {}; FXL.push({ name, x, y, t: 0, dauer: o.dauer || 0.5, max: o.dauer || 0.5, w: o.w || 0, s: o.s || 1, add: o.add !== false, ausblenden: !!o.ausblenden }); }
export function bogen(x, y, winkel, r, farbe, breite, dauer) { BOEGEN.push({ x, y, w: winkel, r, farbe, breite: breite || 1.6, t: 0, max: dauer || 0.2 }); }
export function ring(x, y, r, farbe, dauer, dicke) { RINGE.push({ x, y, r, farbe, t: 0, max: dauer || 0.4, dicke: dicke || 0.12 }); }
export function saeule(x, y, farbe, dauer) { SAEULEN.push({ x, y, farbe, t: 0, max: dauer || 1.4 }); }
// Blitz-Linien (Kettenblitz): Zickzack aus festen Knicken, kurz sichtbar
export const BLITZE = [];
export function blitzLinie(x0, y0, x1, y1, dauer) { const p = []; const n = 7, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; for (let i = 0; i <= n; i++) { const o = i === 0 || i === n ? 0 : (Math.random() - 0.5) * 0.7; p.push(x0 + dx * i / n - dy / l * o, y0 + dy * i / n + dx / l * o); } BLITZE.push({ p, t: 0, max: dauer || 0.28 }); }

export const KAMERA = { ruck: 0, rx: 0, ry: 0, blitz: 0, blitzFarbe: '255,60,60', zeitlupe: 0 };
export function ruck(st) { KAMERA.ruck = Math.min(0.5, Math.max(KAMERA.ruck, st)); }
export function blitz(farbe, st) { KAMERA.blitz = Math.max(KAMERA.blitz, st); KAMERA.blitzFarbe = farbe; }

export function effekteSchritt(dt, hx, hy) {
  teilchenSchritt(dt, hx, hy);
  for (const z of ZAHLEN) if (z.aktiv) { z.t += dt; z.x += z.vx * dt; if (z.t >= z.max) z.aktiv = false; }
  for (const L of [BOEGEN, RINGE, SAEULEN, FXL, BLITZE]) { for (let i = L.length - 1; i >= 0; i--) { L[i].t += dt; if (L[i].t >= L[i].max) L.splice(i, 1); } }
  KAMERA.ruck = Math.max(0, KAMERA.ruck - dt * 1.6);
  const a = KAMERA.ruck * KAMERA.ruck;
  KAMERA.rx = (Math.random() - 0.5) * a * 2.2; KAMERA.ry = (Math.random() - 0.5) * a * 2.2;
  KAMERA.blitz = Math.max(0, KAMERA.blitz - dt * 2.5);
}
export function effekteLeeren() {
  T.n = 0; for (const z of ZAHLEN) z.aktiv = false; BOEGEN.length = 0; FXL.length = 0; BLITZE.length = 0; RINGE.length = 0; SAEULEN.length = 0; KAMERA.ruck = 0; KAMERA.blitz = 0;
}
