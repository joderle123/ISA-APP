// Kleine Mal-Helfer für die 2D-Spiele des Trainings
export const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const zz = (a, b) => a + Math.random() * (b - a);
export const misch = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const komma = (x, n = 1) => { const t = x.toFixed(n).replace(/\.0$/, ''); return document.documentElement.lang === 'en' ? t : t.replace('.', ','); };
export const sek1 = (x) => { const t = x.toFixed(1); return document.documentElement.lang === 'en' ? t : t.replace('.', ','); };   // immer mit einer Stelle: „1,0 Sekunden“
export const mittel = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
export const SCHRIFT = 'Nunito, system-ui, sans-serif';
const BILD = {};
// Hintergrund: ruhiger Verlauf mit zwei weichen Lichtern, einmal gerechnet
export function grund(c, w, h, oben, unten, licht) {
  const k = [w | 0, h | 0, oben, unten, licht].join(); let b = BILD.g; if (!b || b.k !== k) { const cv = document.createElement('canvas'); cv.width = Math.max(1, w / 2 | 0); cv.height = Math.max(1, h / 2 | 0); const x = cv.getContext('2d'), W = cv.width, H = cv.height; let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, oben); g.addColorStop(1, unten); x.fillStyle = g; x.fillRect(0, 0, W, H); for (const [px, py, r] of [[0.2, 0.1, 0.6], [0.85, 0.85, 0.7]]) { g = x.createRadialGradient(W * px, H * py, 0, W * px, H * py, W * r); g.addColorStop(0, licht); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); } b = BILD.g = { k, cv }; }
  c.drawImage(b.cv, 0, 0, w, h);
}
export function kugel(c, x, y, r, farbe, hell = '#fff', schein = 0) {
  if (!(r > 0.5)) return;
  if (schein) { const g = c.createRadialGradient(x, y, r * 0.5, x, y, r * (1.6 + schein)); g.addColorStop(0, farbe); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha *= 0.55; c.fillStyle = g; c.beginPath(); c.arc(x, y, r * (1.6 + schein), 0, 7); c.fill(); c.globalAlpha /= 0.55; }
  c.fillStyle = farbe; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r); g.addColorStop(0, hell); g.addColorStop(0.35, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(0,0,20,0.32)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
}
export function rund(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
export function text(c, t, x, y, { gr = 16, farbe = '#fff', fett = 800, art = 'center', schatten = false } = {}) { c.font = fett + ' ' + gr + 'px ' + SCHRIFT; c.textAlign = art; c.textBaseline = 'middle'; if (schatten) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillText(t, x, y + 2); } c.fillStyle = farbe; c.fillText(t, x, y); return c.measureText(t).width; }
// Funken
export function funken() { const L = []; return { los(x, y, farbe, n = 16, v = 220) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = v * (0.35 + Math.random() * 0.75); L.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, d: 0.45 + Math.random() * 0.4, r: 2 + Math.random() * 3, farbe }); } }, male(c, dt) { for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.t += dt; if (p.t > p.d) { L.splice(i, 1); continue; } p.vx *= 0.96; p.vy = p.vy * 0.96 + 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = 1 - p.t / p.d; c.fillStyle = p.farbe; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); } c.globalAlpha = 1; } }; }
// Balken-Vergleich fürs Ergebnis: [[Text, Wert, Anzeige]]
export const balken = (reihen, max, farbe = 'var(--f)') => '<div class="tr-bal">' + reihen.map(([t, v, a]) => '<div><span>' + t + '</span><i><u style="width:' + Math.round(klemm(v / (max || 1)) * 100) + '%;background:' + farbe + '"></u></i><b>' + a + '</b></div>').join('') + '</div>';
// Was schon dran war, kommt erst wieder, wenn alles andere durch ist (die ältesten zuerst)
export const marke = (t) => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h.toString(36); };
export const frisch = (liste, da, text) => misch(liste).map((x) => [da.lastIndexOf(marke(text(x))), x]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
