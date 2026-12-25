// Lycée-Simulator – Bäckerei gegenüber der Schule: beleuchtete Schaufenster mit Broten, Törtchen und Theke, Glastür,
// gestreifte Stoffmarkise mit Bogenkante, gepflasterter Vorplatz. Alles aus gemalten Leinwänden und wenigen Flächen.
import * as THREE from 'three';

const zufall = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
function brot(g, x, y, l, h, r, farbe = '#c98a43') {   // Laib mit Licht oben, dunkler Kruste unten und Einschnitten
  const v = g.createLinearGradient(0, y - h, 0, y); v.addColorStop(0, '#f0c27a'); v.addColorStop(0.45, farbe); v.addColorStop(1, '#7d4a1e');
  g.fillStyle = v; g.beginPath(); g.ellipse(x, y - h / 2, l / 2, h / 2, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(255,236,196,0.85)'; g.lineWidth = Math.max(2, h * 0.09); g.lineCap = 'round';
  const n = Math.max(2, Math.round(l / h * 1.4)); for (let i = 0; i < n; i++) { const q = x - l * 0.34 + (i + 0.5) / n * l * 0.68 + r() * 2; g.beginPath(); g.moveTo(q - h * 0.14, y - h * 0.3); g.lineTo(q + h * 0.14, y - h * 0.78); g.stroke(); }
}
function croissant(g, x, y, s) {
  for (let i = -3; i <= 3; i++) { const q = 1 - Math.abs(i) / 4.2, px = x + i * s * 0.2, py = y - s * 0.24 * q - s * 0.05; const v = g.createLinearGradient(0, py - s * 0.3, 0, py + s * 0.25); v.addColorStop(0, '#f6cc85'); v.addColorStop(1, '#a9632a'); g.fillStyle = v; g.beginPath(); g.ellipse(px, py, s * 0.15, s * 0.3 * q, i * 0.16, 0, Math.PI * 2); g.fill(); }
}
function toertchen(g, x, y, s, farbe) {
  g.fillStyle = '#b87a3c'; g.beginPath(); g.moveTo(x - s * 0.5, y - s * 0.32); g.lineTo(x + s * 0.5, y - s * 0.32); g.lineTo(x + s * 0.4, y); g.lineTo(x - s * 0.4, y); g.fill();
  g.fillStyle = '#fff4df'; g.beginPath(); g.ellipse(x, y - s * 0.34, s * 0.48, s * 0.15, 0, 0, Math.PI * 2); g.fill();
  for (const d of [-0.24, 0, 0.24]) { g.fillStyle = farbe; g.beginPath(); g.arc(x + d * s, y - s * 0.5, s * 0.15, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(x + d * s - s * 0.05, y - s * 0.55, s * 0.035, 0, Math.PI * 2); g.fill(); }
}
function leinwand(w, h, malen) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; malen(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function laden(g, w, h, saat) {   // Blick in den Laden
  const r = zufall(saat), hg = g.createLinearGradient(0, 0, 0, h); hg.addColorStop(0, '#5b3c22'); hg.addColorStop(0.5, '#9a6a38'); hg.addColorStop(1, '#5a3a20'); g.fillStyle = hg; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(60,34,16,0.35)'; for (let x = 0; x < w; x += 46) g.fillRect(x, 0, 3, h);
  // Regal: stehende Baguettes, dann Laibe
  const R1 = h * 0.42, R2 = h * 0.66;
  for (let x = 30; x < w - 20; x += 23 + r() * 5) { const l = h * (0.24 + r() * 0.05), v = g.createLinearGradient(x - 9, 0, x + 11, 0); v.addColorStop(0, '#8a5423'); v.addColorStop(0.45, '#eebb70'); v.addColorStop(1, '#94592a'); g.save(); g.translate(x, R1); g.rotate((r() - 0.5) * 0.14); g.fillStyle = v; g.beginPath(); g.ellipse(0, -l / 2, 10, l / 2, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = 'rgba(255,232,186,0.5)'; g.lineWidth = 2.5; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(-5, -l * i / 6); g.lineTo(5, -l * i / 6 - 7); g.stroke(); } g.restore(); }
  for (let x = 70; x < w - 50; x += 104 + r() * 16) brot(g, x, R2, 84 + r() * 18, 44 + r() * 12, r, r() < 0.4 ? '#8c5a2c' : '#c98a43');
  g.fillStyle = '#d9a765'; for (const y of [R1, R2]) { g.fillRect(0, y, w, 12); g.fillStyle = 'rgba(30,15,5,0.45)'; g.fillRect(0, y + 12, w, 16); g.fillStyle = '#d9a765'; }
  // Lampen mit warmem Schein
  for (let x = w * 0.12; x < w; x += w * 0.25) { const v = g.createRadialGradient(x, h * 0.13, 4, x, h * 0.13, h * 0.6); v.addColorStop(0, 'rgba(255,226,150,0.85)'); v.addColorStop(0.3, 'rgba(255,200,110,0.28)'); v.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = v; g.fillRect(x - h, 0, h * 2, h); g.fillStyle = '#22303a'; g.fillRect(x - 2, 0, 4, h * 0.07); g.beginPath(); g.moveTo(x - 12, h * 0.07); g.lineTo(x + 12, h * 0.07); g.lineTo(x + 34, h * 0.13); g.lineTo(x - 34, h * 0.13); g.fill(); g.fillStyle = '#fff6d8'; g.beginPath(); g.ellipse(x, h * 0.135, 26, 7, 0, 0, Math.PI * 2); g.fill(); }
  // Auslage vorn: helle Platte, Gebäck auf Blechen, Preisschildchen
  const T = h * 0.87; g.fillStyle = '#f3ead9'; g.fillRect(0, T, w, h - T); g.fillStyle = 'rgba(90,60,30,0.28)'; g.fillRect(0, T, w, 8);
  const F = ['#c8283c', '#e8752a', '#5c2f7a', '#c8283c', '#7fae3a']; let x = 60, i = 0;
  while (x < w - 60) { const art = i % 3; g.fillStyle = '#dfe4e8'; g.fillRect(x - 46, T - 6, 172, 10); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x - 46, T + 4, 172, 5);
    if (art === 0) for (let k = 0; k < 3; k++) croissant(g, x - 10 + k * 52, T - 6, 58); else if (art === 1) for (let k = 0; k < 3; k++) toertchen(g, x - 12 + k * 52, T - 6, 46, F[(i + k) % 5]); else brot(g, x + 40, T - 6, 140, 52, r, '#b9793a');
    g.fillStyle = '#26323a'; g.fillRect(x + 8, T + 14, 66, 26); g.fillStyle = '#fff'; g.font = 'bold 19px system-ui'; g.textAlign = 'center'; g.fillText(['1,30 €', '2,40 €', '3,20 €'][art], x + 41, T + 34); x += 204; i++; }
  // Glas: Himmelsspiegelung
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(190,220,240,0.32)'); s.addColorStop(0.45, 'rgba(190,220,240,0.03)'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(235,246,255,0.10)'; for (const q of [0.16, 0.24, 0.63]) { g.beginPath(); g.moveTo(w * q, 0); g.lineTo(w * q + h * 0.34, 0); g.lineTo(w * q - h * 0.1, h); g.lineTo(w * q - h * 0.44, h); g.fill(); }
}
export function baueBaeckerei(box, C) {   // Front bei z = 57, Blick nach −z
  const g = new THREE.Group(); g.name = 'baeckerei'; const RAHMEN = new THREE.Color('#274a40'), MESSING = new THREE.Color('#d8a94a');
  const flaeche = (tex, b, h, x, y, z, hell = 1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(hell, hell, hell) })); m.position.set(x, y, z); m.rotation.y = Math.PI; g.add(m); return m; };
  for (const [x0, x1, s] of [[-5, 2.2, 11], [4.2, 9, 29]]) {
    const b = x1 - x0; flaeche(leinwand(Math.round(b * 284), 600, (c, w, h) => laden(c, w, h, s)), b, 2.1, (x0 + x1) / 2, 1.55, 56.9, 0.86);
    box(x0 - 0.12, x1 + 0.12, 0.38, 0.5, 56.72, 57, RAHMEN, { kanten: 0.9 }); box(x0 - 0.12, x1 + 0.12, 2.6, 2.7, 56.8, 57, RAHMEN);
    const n = Math.round(b / 2.4); for (let i = 0; i <= n; i++) { const x = x0 + b * i / n; box(x - 0.05, x + 0.05, 0.5, 2.6, 56.82, 57, RAHMEN); }
    box(x0 - 0.12, x1 + 0.12, 0.05, 0.38, 56.86, 57, RAHMEN); box(x0, x1, 0.14, 0.3, 56.84, 56.86, C.holz);
  }
  // Glastür mit Holzrahmen, Griff und Öffnungszeiten
  flaeche(leinwand(256, 512, (c, w, h) => {
    c.fillStyle = '#7a4a26'; c.fillRect(0, 0, w, h); const v = c.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#c98d4c'); v.addColorStop(0.55, '#e2ab63'); v.addColorStop(1, '#6f4826'); c.fillStyle = v; c.fillRect(30, 30, w - 60, h - 130);
    c.fillStyle = 'rgba(240,248,255,0.2)'; c.beginPath(); c.moveTo(70, 30); c.lineTo(150, 30); c.lineTo(80, h - 100); c.lineTo(30, h - 100); c.lineTo(30, 200); c.fill();
    c.strokeStyle = '#55321a'; c.lineWidth = 5; c.strokeRect(30, 30, w - 60, h - 130); c.strokeRect(34, h - 82, w - 68, 60);
    c.fillStyle = '#fffaf0'; c.fillRect(74, 120, 108, 92); c.fillStyle = '#274a40'; c.textAlign = 'center'; c.font = 'bold 26px Georgia'; c.fillText('Ouvert', 128, 154); c.font = '17px system-ui'; c.fillText('6:30 – 18:00', 128, 180); c.fillText('Moien!', 128, 201);
  }), 1.2, 2.36, 3.2, 1.2, 56.885);
  box(2.5, 2.6, 0, 2.5, 56.8, 57, RAHMEN); box(3.8, 3.9, 0, 2.5, 56.8, 57, RAHMEN); box(2.5, 3.9, 2.4, 2.52, 56.8, 57, RAHMEN); box(3.62, 3.66, 0.95, 1.35, 56.78, 56.86, MESSING);
  // Markise: Stoffbahn mit Streifen, vorn Bogenkante
  const N = 32, tuch = leinwand(1024, 128, (c, w, h) => { for (let i = 0; i < N; i++) { c.fillStyle = i % 2 ? '#c4313a' : '#f7f1e4'; c.fillRect(i * w / N, 0, w / N + 1, h); } const v = c.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,0.16)'); v.addColorStop(0.4, 'rgba(0,0,0,0)'); c.fillStyle = v; c.fillRect(0, 0, w, h); });
  const kante = leinwand(1024, 64, (c, w, h) => { for (let i = 0; i < N; i++) { const b = w / N; c.fillStyle = i % 2 ? '#b32a33' : '#ece5d6'; c.beginPath(); c.rect(i * b, 0, b, h * 0.45); c.arc((i + 0.5) * b, h * 0.45, b / 2, 0, Math.PI); c.fill(); } });
  const S = (geo, map, a) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, alphaTest: a ? 0.5 : 0 })); m.castShadow = true; g.add(m); return m; };
  const bahn = new THREE.BufferGeometry(), z0 = 57, z1 = 55.75, y0 = 3.12, y1 = 2.72;
  bahn.setAttribute('position', new THREE.Float32BufferAttribute([10, y0, z0, -6, y0, z0, 10, y1, z1, -6, y1, z1], 3)); bahn.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); bahn.setIndex([0, 2, 1, 1, 2, 3]); bahn.computeVertexNormals(); { const n = bahn.attributes.normal; if (n.getY(0) < 0) { bahn.setIndex([0, 1, 2, 1, 3, 2]); bahn.computeVertexNormals(); } } S(bahn, tuch, false);
  const k = S(new THREE.PlaneGeometry(16, 0.3), kante, true); k.position.set(2, y1 - 0.14, z1); k.rotation.y = Math.PI;
  return g;
}
