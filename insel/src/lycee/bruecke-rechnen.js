// Brückenbau: Stufen, Material und Rechnung (ohne Bild, damit die Tests jede Stufe nachrechnen können). 1 Feld = 1 Meter.
// Balken sind Federn mit Dämpfung; jeder Punkt ist ein Gelenk. Darum halten nur Dreiecke. Wird die Kraft zu groß, bricht der Balken.
// Lange Balken halten auf Druck weniger als kurze (sie knicken aus) – wie in echt.
export const ARTEN = [
  { id: 'strasse', name: 'Straße', preis: 3, max: 230, masse: 0.5, k: 48000 },
  { id: 'holz', name: 'Holz', preis: 2, max: 105, masse: 0.22, k: 45000 },
  { id: 'stahl', name: 'Stahl', preis: 5, max: 235, masse: 0.4, k: 70000 },
];
export const MAXLANG = 2.3;
// weite: Fluss von x = 0 bis weite · fest: feste Punkte · last: Gewicht des Fahrzeugs · geld: Budget · stern: Kosten für den dritten Stern
// zu: hier darf nichts gebaut werden [x0, y0, x1, y1]
export const STUFEN = [
  { id: 'bach', name: 'Der Bach', weite: 4, fest: [[0, 0], [4, 0], [0, -2], [4, -2]], fz: 'roller', last: 4, geld: 36, stern: 27, stahl: false, tipp: 'Stütz die Mitte der Straße. Am besten schräg vom Ufer aus.' },
  { id: 'weg', name: 'Der Schulweg', weite: 6, fest: [[0, 0], [6, 0], [0, -2], [6, -2]], fz: 'auto', last: 6, geld: 60, stern: 43, stahl: false, tipp: 'Ein Viereck kippt um. Mit einer Schräge werden zwei Dreiecke daraus, und die halten.' },
  { id: 'boot', name: 'Platz für das Boot', weite: 6, fest: [[0, 0], [6, 0]], fz: 'auto', last: 6, geld: 75, stern: 55, stahl: false, zu: [0.1, -4, 5.9, -0.1], tipp: 'Unten muss alles frei bleiben. Bau die Dreiecke über der Straße.' },
  { id: 'pfeiler', name: 'Der alte Pfeiler', weite: 10, fest: [[0, 0], [10, 0], [5, -2], [0, -2], [10, -2]], fz: 'bus', last: 8, geld: 100, stern: 60, stahl: true, tipp: 'Der Pfeiler trägt viel. Stütz die Straße von ihm aus nach beiden Seiten.' },
  { id: 'bus', name: 'Der Schulbus', weite: 8, fest: [[0, 0], [8, 0]], fz: 'bus', last: 8, geld: 140, stern: 104, stahl: true, zu: [0.1, -4, 7.9, -0.1], tipp: 'Die meiste Kraft ist oben in der Mitte. Dort lohnt sich Stahl.' },
  { id: 'laster', name: 'Der Lastwagen', weite: 10, fest: [[0, 0], [10, 0], [0, -2], [10, -2]], fz: 'laster', last: 10, geld: 160, stern: 112, stahl: true, tipp: 'Schau beim Test, was zuerst rot wird. Nur diese Balken brauchen Stahl.' },
];
export const laenge = (b) => Math.hypot(b[2] - b[0], b[3] - b[1]);
export const kosten = (plan) => Math.round(plan.reduce((s, b) => s + laenge(b) * ARTEN[b[4]].preis, 0));
export const gleich = (a, b) => (a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3]) || (a[0] === b[2] && a[1] === b[3] && a[2] === b[0] && a[3] === b[1]);
export function erlaubt(st, b) {
  const l = laenge(b); if (l < 0.5 || l > MAXLANG) return false;
  const [x0, y0, x1, y1] = [Math.min(b[0], b[2]), Math.min(b[1], b[3]), Math.max(b[0], b[2]), Math.max(b[1], b[3])]; if (x0 < 0 || x1 > st.weite || y0 < -3 || y1 > 4) return false;
  if (st.zu) { const z = st.zu, mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2; for (const [x, y] of [[b[0], b[1]], [b[2], b[3]], [mx, my]]) if (x >= z[0] - 0.2 && x <= z[2] + 0.2 && y <= z[3] - 0.05) return false; }
  return true;
}
export const strasseGanz = (st, plan) => { let x = 0; for (let n = 0; n < 40 && x < st.weite; n++) { const b = plan.find((q) => q[4] === 0 && ((q[0] === x && q[1] === 0 && q[2] > x && q[3] === 0) || (q[2] === x && q[3] === 0 && q[0] > x && q[1] === 0))); if (!b) return false; x = Math.max(b[0], b[2]); } return x >= st.weite; };
export const AXE = { roller: 0.9, auto: 1.7, bus: 2.6, laster: 2.8 };
const DT = 1 / 2400, G = 9.81;
export function pruefstand(st, plan) {
  const P = new Map(), pt = (x, y) => { const k = x + '|' + y; let p = P.get(k); if (!p) { p = { x, y, start: [x, y], vx: 0, vy: 0, m: 0.3, fx: 0, fy: 0, fest: st.fest.some((f) => f[0] === x && f[1] === y) }; P.set(k, p); } return p; };
  const B = plan.map((b, i) => { const A = ARTEN[b[4]], a = pt(b[0], b[1]), c = pt(b[2], b[3]), l = laenge(b), m = A.masse * l; a.m += m / 2; c.m += m / 2; return { i, a, c, l, art: b[4], A, k: A.k / l, druck: A.max / (1 + Math.max(0, l - 1) * 0.35), kaputt: false, last: 0, spitze: 0 }; });
  const punkte = [...P.values()], achse = AXE[st.fz], F = { x: -0.6, y1: 0, y2: 0, vy: 0, ab: false, faellt: 0, dreh: 0 }; let t = 0, erster = null, ergebnis = null; const RUHE = 0.9, TEMPO = 2;
  const auf = (x, y) => { if (x <= 0 || x >= st.weite) return { y: 0 }; let best = null; for (const b of B) { if (b.art || b.kaputt) continue; const l = b.a.x < b.c.x ? b.a : b.c, r = l === b.a ? b.c : b.a; if (x < l.x || x > r.x || r.x - l.x < 0.05) continue; const u = (x - l.x) / (r.x - l.x), yy = l.y + (r.y - l.y) * u; if (yy > y + 0.5 || yy < y - 0.6) continue; if (!best || yy > best.y) best = { y: yy, l, r, u }; } return best; };
  function schritt() {
    t += DT; for (const p of punkte) { p.fx = 0; p.fy = -p.m * G; }
    for (const b of B) { if (b.kaputt) continue; const dx = b.c.x - b.a.x, dy = b.c.y - b.a.y, d = Math.hypot(dx, dy) || 1e-6, nx = dx / d, ny = dy / d, kraft = b.k * (d - b.l), vr = (b.c.vx - b.a.vx) * nx + (b.c.vy - b.a.vy) * ny, f = kraft + vr * 34;
      b.last += ((kraft > 0 ? kraft / b.A.max : -kraft / b.druck) - b.last) * 0.01; b.zug = kraft > 0; if (b.last > b.spitze) b.spitze = b.last;
      if (b.last > 1) { b.kaputt = true; if (!erster) erster = b; continue; }
      b.a.fx += f * nx; b.a.fy += f * ny; b.c.fx -= f * nx; b.c.fy -= f * ny; }
    if (t > RUHE && !F.ab && !ergebnis) { F.x += TEMPO * DT; const v = auf(F.x, F.y1), h = auf(F.x - achse, F.y2);
      if (!v || !h || Math.abs(v.y - h.y) > achse * 0.75) { F.ab = true; F.dreh = Math.atan2(F.y1 - F.y2, achse); }
      else { F.y1 = v.y; F.y2 = h.y; const w = st.last * G / 2; for (const r of [v, h]) if (r.l) { r.l.fy -= w * (1 - r.u); r.r.fy -= w * r.u; } if (F.x - achse > st.weite + 0.3) ergebnis = 'ja'; } }
    if (F.ab) { F.vy -= G * DT; F.y1 += F.vy * DT; F.y2 += F.vy * DT; F.dreh -= 0.5 * DT; F.faellt += DT; if (F.faellt > 1.6) ergebnis = ergebnis || 'nein'; }
    const daempf = 1 - 0.9 * DT; for (const p of punkte) { if (p.fest) continue; p.vx = (p.vx + p.fx / p.m * DT) * daempf; p.vy = (p.vy + p.fy / p.m * DT) * daempf; p.x += p.vx * DT; p.y += p.vy * DT; }
  }
  return { B, punkte, F, achse, get t() { return t; }, get erster() { return erster; }, get ergebnis() { return ergebnis; }, lauf(dt) { const n = Math.min(120, Math.round(dt / DT)); for (let i = 0; i < n && !ergebnis; i++) schritt(); }, bisEnde() { for (let i = 0; i < 40 / DT && !ergebnis; i++) schritt(); return ergebnis || 'nein'; } };
}
export const sterne = (st, k) => (k <= st.stern ? 3 : k <= Math.round((st.stern + st.geld) / 2) ? 2 : k <= st.geld ? 1 : 0);
