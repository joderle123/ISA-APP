// Annexe Junglinster – Graffiti an der Skate-Wand: gezeichnete Blockbuchstaben (keine Schriftart, sieht auf jedem Gerät gleich aus).
// Aufbau wie an einer echten Wand: Grundfläche mit Sprühnebel, Schlagschatten, dunkle Kontur, Verlauf, Glanzlichter, Tropfen.
import * as THREE from 'three';

const BUCHSTABEN = {   // Feld 100 × 140; zweite Liste = Loch
  S: [[0, 0, 104, 0, 100, 40, 44, 40, 44, 52, 102, 52, 102, 140, 0, 140, 4, 100, 60, 100, 60, 90, 0, 90]],
  K: [[0, 0, 42, 0, 42, 44, 66, 0, 112, 0, 78, 64, 116, 140, 68, 140, 42, 88, 42, 140, 0, 140]],
  A: [[28, 0, 80, 0, 110, 140, 68, 140, 63, 114, 45, 114, 41, 140, 0, 140], [54, 40, 60, 84, 48, 84]],
  T: [[0, 0, 110, 0, 106, 42, 76, 42, 76, 140, 34, 140, 34, 42, 0, 42]],
  E: [[0, 0, 102, 0, 98, 37, 42, 37, 42, 52, 88, 52, 88, 86, 42, 86, 42, 103, 104, 103, 100, 140, 0, 140]],
};
const zufall = (s) => () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };

export function skateWand(breite, hoehe) {
  const W = 2048, H = Math.round(W * hoehe / breite), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d'), r = zufall(11);
  const nebel = (cx, cy, rad, farbe, a) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad); g.addColorStop(0, farbe + a); g.addColorStop(1, farbe + '00'); x.fillStyle = g; x.fillRect(cx - rad, cy - rad, rad * 2, rad * 2); };
  // Grundfläche: gerollte Farbe mit ausgefranstem Rand, darauf Sprühnebel
  const rand = []; for (let i = 0; i <= 60; i++) rand.push([30 + i / 60 * (W - 60), 26 + r() * 12]); for (let i = 60; i >= 0; i--) rand.push([30 + i / 60 * (W - 60), H - 34 - r() * 16]);
  const g0 = x.createLinearGradient(0, 0, W, 0); g0.addColorStop(0, '#17345c'); g0.addColorStop(0.5, '#1f5f7d'); g0.addColorStop(1, '#3a2c6b');
  x.fillStyle = g0; x.beginPath(); rand.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); x.save(); x.clip();
  for (const [a, b, c, f] of [[260, 120, 340, '#2fb8a8'], [820, 430, 380, '#e85d75'], [1330, 90, 360, '#2fb8a8'], [1800, 400, 330, '#f2a03d']]) nebel(a, b, c, f, '8c');
  // Schwünge und Rasterpunkte
  x.lineCap = 'round'; x.lineWidth = 26; for (const [y0, f] of [[90, '#ffffff22'], [150, '#2fb8a855'], [420, '#f7c94855']]) { x.strokeStyle = f; x.beginPath(); x.moveTo(-40, y0 + 120); x.bezierCurveTo(W * 0.3, y0 - 190, W * 0.6, y0 + 230, W + 40, y0 - 60); x.stroke(); }
  x.fillStyle = '#ffffff30'; for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { x.beginPath(); x.arc(1610 + i * 30 + (j % 2) * 15, 60 + j * 26, 9 - j, 0, 7); x.fill(); }
  x.restore();
  // Schriftzug
  const K = 2.55, wort = 'SKATE', bahn = [[-0.07, 14], [0.03, -10], [-0.025, 8], [0.045, -12], [-0.05, 6]];
  const pfad = (l) => { x.beginPath(); for (const p of BUCHSTABEN[l]) { for (let i = 0; i < p.length; i += 2) (i ? x.lineTo(p[i], p[i + 1]) : x.moveTo(p[0], p[1])); x.closePath(); } };
  const jeder = (f) => { let px = 170; for (let i = 0; i < wort.length; i++) { const [dreh, dy] = bahn[i]; x.save(); x.translate(px + 130, H / 2 + dy); x.rotate(dreh); x.transform(1, 0, -0.1, 1, 0, 0); x.scale(K, K); x.translate(-52, -70); f(wort[i], i); x.restore(); px += 262; } };
  x.lineJoin = 'round';
  jeder((l) => { pfad(l); x.strokeStyle = '#ffffff'; x.lineWidth = 27; x.stroke(); x.save(); x.translate(-8, 9); pfad(l); x.lineWidth = 27; x.stroke(); x.restore(); });   // weißer Rand um alles
  jeder((l) => { x.strokeStyle = x.fillStyle = '#141b33'; x.lineWidth = 15; for (let k = 0; k <= 8; k++) { x.save(); x.translate(-k, k * 1.1); pfad(l); x.stroke(); x.fill(); x.restore(); } });   // Tiefe
  jeder((l) => { const g = x.createLinearGradient(0, 0, 20, 140); g.addColorStop(0, '#ffe14d'); g.addColorStop(0.45, '#ff9238'); g.addColorStop(1, '#ea3f78'); pfad(l); x.fillStyle = g; x.fill('evenodd');
    x.save(); pfad(l); x.clip('evenodd');
    x.fillStyle = '#ffffff30'; x.beginPath(); x.moveTo(-10, -10); x.lineTo(130, -10); x.lineTo(130, 34); x.quadraticCurveTo(60, 52, -10, 30); x.fill();   // Glanz oben
    x.fillStyle = '#a81f5e55'; for (let k = 0; k < 7; k++) { x.beginPath(); x.arc(12 + r() * 90, 105 + r() * 32, 3 + r() * 7, 0, 7); x.fill(); }   // Blasen unten
    x.strokeStyle = '#fff6cf'; x.lineWidth = 5; pfad(l); x.save(); x.translate(4, 4); x.setLineDash([26, 200]); x.stroke(); x.restore(); x.restore(); });
  // Lichtsterne auf den Buchstaben
  const stern = (cx, cy, s, f = '#ffffff') => { x.fillStyle = f; x.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, q = k % 2 ? s * 0.16 : s; x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fill(); };
  stern(262, 92, 44); stern(812, 84, 34); stern(1392, 98, 40);
  // Tropfen unter dem Schriftzug
  for (const [dx, l] of [[238, 46], [416, 30], [700, 58], [982, 36], [1236, 52], [1330, 28]]) { x.strokeStyle = '#141b33'; x.lineWidth = 8; x.beginPath(); x.moveTo(dx, H - 96); x.lineTo(dx, H - 96 + l); x.stroke(); x.fillStyle = '#141b33'; x.beginPath(); x.arc(dx, H - 96 + l, 7, 0, 7); x.fill(); }
  // Rechts: ein Brett, das gerade abhebt, mit Tempo-Strichen
  x.save(); x.translate(1748, H * 0.47); x.rotate(-0.34);
  const brett = () => { x.beginPath(); x.moveTo(-178, -34); x.quadraticCurveTo(-150, 0, -108, 0); x.lineTo(108, 0); x.quadraticCurveTo(150, 0, 178, -34); };
  x.lineCap = 'round'; brett(); x.strokeStyle = '#ffffff'; x.lineWidth = 62; x.stroke(); brett(); x.strokeStyle = '#141b33'; x.lineWidth = 44; x.stroke(); brett(); x.strokeStyle = '#2fe0c4'; x.lineWidth = 24; x.stroke(); brett(); x.strokeStyle = '#c9fff2'; x.lineWidth = 5; x.translate(0, -7); x.stroke(); x.translate(0, 7);
  for (const s of [-86, 86]) { x.fillStyle = '#141b33'; x.fillRect(s - 16, 16, 32, 26); x.beginPath(); x.arc(s, 58, 34, 0, 7); x.fill(); x.fillStyle = '#ffd84d'; x.beginPath(); x.arc(s, 58, 22, 0, 7); x.fill(); x.fillStyle = '#141b33'; x.beginPath(); x.arc(s, 58, 7, 0, 7); x.fill(); }
  x.restore();
  x.strokeStyle = '#ffffffcc'; x.lineWidth = 10; for (const [a, b, l] of [[1560, 420, 90], [1606, 454, 130], [1700, 476, 80]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(a + l, b - l * 0.34); x.stroke(); }
  for (const [a, b, s, f] of [[1920, 110, 30, '#ffd84d'], [1600, 330, 20, '#ff8fb0'], [1964, 330, 22, '#2fe0c4']]) stern(a, b, s, f);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(breite, hoehe), new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.name = 'graffiti'; m.receiveShadow = true; return m;
}
