// Regeln für „Zimmerplan“ (zimmer.js). Alles in cm; x nach rechts, y nach unten (Süden). r: Vierteldrehungen im Uhrzeigersinn, Vorderseite bei r = 0 nach unten.
// [Breite, Tiefe, Höhe, Preis, Platz davor, Zugang (v vorne, s eine Längsseite, '' egal), Name, Extra?]
export const MOEBEL = {
  bett: [90, 200, 45, 140, 0, 's', 'Bett'], bettg: [140, 200, 45, 220, 0, 's', 'Großes Bett'], schrank: [100, 60, 200, 130, 60, 'v', 'Schrank'], tisch: [120, 60, 74, 80, 70, 'v', 'Schreibtisch'], stuhl: [50, 50, 85, 40, 0, '', 'Stuhl'],
  regal: [80, 30, 180, 45, 0, 'v', 'Regal'], kommode: [80, 45, 80, 70, 50, 'v', 'Kommode', 1], sofa: [160, 85, 75, 230, 0, 'v', 'Sofa'], ess: [80, 80, 74, 70, 0, '', 'Esstisch'], tv: [120, 40, 100, 160, 0, '', 'Fernseher', 1],
  nacht: [40, 40, 45, 25, 0, '', 'Nachttisch', 1], sack: [80, 80, 65, 35, 0, '', 'Sitzsack', 1], teppich: [160, 120, 1, 40, 0, '', 'Teppich', 1], lampe: [35, 35, 160, 25, 0, '', 'Lampe', 1], pflanze: [40, 40, 110, 15, 0, '', 'Pflanze', 1],
  kueche: [180, 60, 90, 0, 80, 'v', 'Küche'],
};
// tuer: [Wand, Anfang, Breite, Anschlag am Anfang?]; Wand n/s/o/w. fenster: [Wand, Anfang, Breite]
export const ZIMMER = [
  { id: 'klein', sy: '🛏️', t: 'Kleines Zimmer', b: 300, l: 360, tuer: ['s', 200, 80, 0], fenster: ['n', 90, 120], braucht: { bett: 1, schrank: 1, tisch: 1, stuhl: 1 }, geld: 470, frei: 150 },
  { id: 'schmal', sy: '📏', t: 'Schmales Zimmer', b: 240, l: 480, tuer: ['s', 20, 80, 1], fenster: ['n', 60, 120], braucht: { bett: 1, schrank: 1, tisch: 1, stuhl: 1, regal: 1 }, geld: 520, frei: 130 },
  { id: 'studio', sy: '🍳', t: 'Studio', b: 480, l: 420, tuer: ['w', 310, 90, 0], fenster: ['n', 260, 160], fest: [{ t: 'kueche', x: 90, y: 30, r: 0 }], braucht: { bettg: 1, schrank: 1, ess: 1, stuhl: 2, sofa: 1 }, geld: 800, frei: 150 },
  { id: 'frei', sy: '🎨', t: 'Freies Zimmer', b: 460, l: 420, tuer: ['s', 340, 90, 0], fenster: ['n', 130, 200], braucht: {}, geld: 0, frei: 0 },
];
const VOR = [[0, 1], [-1, 0], [0, -1], [1, 0]];
export const feld = (m) => { const [b, t] = MOEBEL[m.t], q = m.r % 2, w = q ? t : b, h = q ? b : t; return { x0: m.x - w / 2, x1: m.x + w / 2, y0: m.y - h / 2, y1: m.y + h / 2 }; };
const streif = (m, r, tiefe) => { const f = feld(m), [dx, dy] = VOR[r % 4]; return { x0: dx > 0 ? f.x1 : dx < 0 ? f.x0 - tiefe : f.x0, x1: dx > 0 ? f.x1 + tiefe : dx < 0 ? f.x0 : f.x1, y0: dy > 0 ? f.y1 : dy < 0 ? f.y0 - tiefe : f.y0, y1: dy > 0 ? f.y1 + tiefe : dy < 0 ? f.y0 : f.y1 }; };
const trifft = (a, b) => a.x0 < b.x1 - 0.5 && a.x1 > b.x0 + 0.5 && a.y0 < b.y1 - 0.5 && a.y1 > b.y0 + 0.5, drin = (Z, a) => a.x0 >= -0.5 && a.y0 >= -0.5 && a.x1 <= Z.b + 0.5 && a.y1 <= Z.l + 0.5;
export const wandStreif = (Z, [w, a, b], t) => (w === 'n' ? { x0: a, x1: a + b, y0: 0, y1: t } : w === 's' ? { x0: a, x1: a + b, y0: Z.l - t, y1: Z.l } : w === 'w' ? { x0: 0, x1: t, y0: a, y1: a + b } : { x0: Z.b - t, x1: Z.b, y0: a, y1: a + b });
const flach = (m) => m.t === 'teppich';
export function pruefe(Z, moebel) {
  const alle = [...(Z.fest || []), ...moebel], F = alle.map(feld), rot = new Set(), zonen = [];
  alle.forEach((m, i) => { if (!drin(Z, F[i])) rot.add(i); alle.forEach((n, j) => { if (j > i && !flach(m) && !flach(n) && trifft(F[i], F[j]) && !(ueber(m, n) || ueber(n, m))) { rot.add(i); rot.add(j); } }); });
  const tuer = wandStreif(Z, Z.tuer, Z.tuer[2]), T = !alle.some((m, i) => !flach(m) && trifft(F[i], tuer)); zonen.push({ art: 'tuer', ...tuer, ok: T });
  const fe = wandStreif(Z, Z.fenster, 30), W = !alle.some((m, i) => MOEBEL[m.t][2] > 90 && m.t !== 'pflanze' && trifft(F[i], fe)); zonen.push({ art: 'fenster', ...fe, ok: W });
  let P = true; alle.forEach((m) => { const v = MOEBEL[m.t][4]; if (!v) return; const s = streif(m, m.r, v), ok = drin(Z, s) && !alle.some((n, j) => n !== m && !flach(n) && n.t !== 'stuhl' && trifft(F[j], s)); if (!ok) P = false; zonen.push({ art: 'vor', ...s, ok }); });
  // Laufwege: 50 cm breite Person, Raster 10 cm; Stühle kann man verrücken
  const nx = Math.round(Z.b / 10), ny = Math.round(Z.l / 10), zu = new Uint8Array(nx * ny), voll = new Uint8Array(nx * ny); alle.forEach((m, i) => { if (flach(m)) return; const f = F[i]; for (let y = Math.max(0, Math.floor(f.y0 / 10 + 0.05)); y < Math.min(ny, Math.ceil(f.y1 / 10 - 0.05)); y++) for (let x = Math.max(0, Math.floor(f.x0 / 10 + 0.05)); x < Math.min(nx, Math.ceil(f.x1 / 10 - 0.05)); x++) { voll[y * nx + x] = 1; if (m.t !== 'stuhl') zu[y * nx + x] = 1; } });
  const steht = (x, y) => { if (x < 2 || y < 2 || x > nx - 3 || y > ny - 3) return false; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (zu[(y + b) * nx + x + a]) return false; return true; };
  const wand = Z.tuer[0], mitte = Math.floor((Z.tuer[1] + Z.tuer[2] / 2) / 10), S = wand === 's' ? [mitte, ny - 3] : wand === 'n' ? [mitte, 2] : wand === 'w' ? [2, mitte] : [nx - 3, mitte], weg = new Uint8Array(nx * ny), q = []; if (steht(...S)) { weg[S[1] * nx + S[0]] = 1; q.push(S); } while (q.length) { const [x, y] = q.pop(); for (const [a, b] of VOR) { const u = x + a, v = y + b; if (u >= 0 && v >= 0 && u < nx && v < ny && !weg[v * nx + u] && steht(u, v)) { weg[v * nx + u] = 1; q.push([u, v]); } } }
  const kommt = (s) => { for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (weg[y * nx + x]) { const cx = x * 10 + 5, cy = y * 10 + 5; if (cx > s.x0 && cx < s.x1 && cy > s.y0 && cy < s.y1) return true; } return false; }, nie = []; alle.forEach((m, i) => { const z = MOEBEL[m.t][5]; if (!z) return; if (!(z === 'v' ? [0] : [1, 3]).some((d) => kommt(streif(m, m.r + d, 45)))) nie.push(i); }); const fz = kommt(wandStreif(Z, Z.fenster, 60));
  let gr = 0, wo = null; const D = new Uint8Array(nx * ny); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (!voll[y * nx + x]) { const v = 1 + (x && y ? Math.min(D[y * nx + x - 1], D[(y - 1) * nx + x], D[(y - 1) * nx + x - 1]) : 0); D[y * nx + x] = v; if (v > gr) { gr = v; wo = { x0: (x - v + 1) * 10, y0: (y - v + 1) * 10, x1: (x + 1) * 10, y1: (y + 1) * 10 }; } }
  const zahl = {}; moebel.forEach((m) => { zahl[m.t] = (zahl[m.t] || 0) + 1; }); const fehlt = Object.entries(Z.braucht).filter(([t, n]) => (zahl[t] || 0) < n).map(([t, n]) => [t, n - (zahl[t] || 0)]), preis = moebel.reduce((a, m) => a + MOEBEL[m.t][3], 0), extras = new Set(moebel.filter((m) => MOEBEL[m.t][7]).map((m) => m.t)).size;
  const r = { da: !fehlt.length, platz: !rot.size, tuer: T, fenster: W && fz, vor: P, weg: !nie.length, geld: !Z.geld || preis <= Z.geld }, gut = Object.values(r).every(Boolean); return { ...r, fehlt, preis, extras, freiCm: gr * 10, freiWo: wo, rot, zonen, nie, gut, sterne: gut ? 1 + (gr * 10 >= Z.frei ? 1 : 0) + (extras >= 2 ? 1 : 0) : 0 };
}
// Stuhl darf unter den Tisch, Lampe und Nachttisch nicht
const ueber = (a, b) => a.t === 'stuhl' && (b.t === 'tisch' || b.t === 'ess');
// ---- Material: Boden, Farbe, Leisten
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), z1 = (x) => Math.round(x * 100) / 100;
export function material(i) { const b = ri(5, 9) / 2, l = ri(6, 11) / 2, h = 2.5; if (i % 3 === 0) { const p = [2, 2.5, 1.5][ri(0, 2)], m = z1(b * l); return { art: 'boden', b, l, h, p, m, n: Math.ceil(m / p - 1e-9) }; } if (i % 3 === 1) { const m = z1(2 * (b + l) - 1); return { art: 'leiste', b, l, h, p: 2, m, n: Math.ceil(m / 2 - 1e-9) }; } const fb = [1, 1.5, 2][ri(0, 2)], m = z1(b * h - fb * 1), p = [2, 3, 4][ri(0, 2)]; return { art: 'farbe', b, l, h, fb, p, m, n: Math.ceil(m / p - 1e-9) }; }
