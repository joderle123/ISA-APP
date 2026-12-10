// Annexe Junglinster – Abfahrts-Wettkampf (Auftrag Dez. 2026: „Skateboarden komplett überdenken … Skateboard-Rennen, wo man auch
// Tricks machen kann, wie in der Weltmeisterschaft im Snowboarden“ · „Snowboarden mit einer super Piste, freischaltbar mit vielen Jetons“).
// Eine Engine für zwei Strecken: „Downhill-Cup“ (Skateboard, Stadtstraße bergab) und „Gipfel-Piste“ (Snowboard, freischaltbar).
// Strecke: aus einem festen Startwert erzeugt (Kurven, Steilkurven, Wellen, Schanzen, Geländer, Hindernisse) – jedes Mal gleich, also lernbar.
// Fahren: lenken (Joystick, A/D), in die Hocke (unten/S) = schneller, Sprung halten = laden, loslassen = Absprung (am Schanzenende: perfekt).
// In der Luft: Drehen (K) = +180°, Flip (J), Grab halten (L). Vor der Landung fertig sein, sonst Sturz. Tricks füllen den Boost (Shift).
// Auf Geländer springen = Grind (mit Lenken die Balance halten). Rennen gegen drei aus der Klasse oder Trick-Lauf allein (Medaillen).
import * as THREE from 'three';
import { createRennBeat, createPartikel } from './rennfx.js';

const DS = 1;   // Abstand der Streckenpunkte (m)
const ARTEN = {
  skate: { name: 'Downhill-Cup', laenge: 680, breite: 8, gefaelle: 0.072, mu: 0.012, c: 0.0034, vMin: 2.5, vStart: 7, boostA: 3.2, vMax: 17.5, vyMax: 6.2, lat: 4.6, carve: 0.45, drift: 0.55, sprungV: 3.6,
    vDesign: 12, bankMax: 0.08, rMin: 38, rMax: 70, kicker: { len: 3.6, h: 0.95, span: 3.4 }, spinW: 2.1, flipT: 0.42, flipName: 'Kickflip', grindName: '50-50-Grind', railH: 0.5,
    grabs: ['Indy-Grab', 'Melon', 'Stalefish', 'Nosegrab'], medaillen: [3000, 7000, 12000], seed: 3317, nebel: '#d8d2c8' },
  snow: { name: 'Gipfel-Piste', laenge: 1180, breite: 13, gefaelle: 0.135, mu: 0.028, c: 0.0024, vMin: 3, vStart: 7, boostA: 4.2, vMax: 31, vyMax: 9.5, lat: 6.2, carve: 0.6, drift: 0.5, sprungV: 4.0,
    vDesign: 20, bankMax: 0.32, rMin: 55, rMax: 110, kicker: { len: 6.5, h: 1.9, span: 5.2 }, spinW: 2.5, flipT: 0.62, flipName: 'Rodeo-Flip', grindName: 'Boardslide', railH: 0.55,
    grabs: ['Method', 'Indy', 'Mute', 'Tail-Grab'], medaillen: [8000, 20000, 38000], seed: 7741, nebel: '#dfeaf5' },
};
const zufall = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const klemm = (x, a, b) => Math.max(a, Math.min(b, x));
const glatt = (x) => { x = klemm(x, 0, 1); return x * x * (3 - 2 * x); };
const FARBEN = ['#ffd166', '#ff6b6b', '#5fa0d0', '#7CFC9A'];
// Brett-Designs (freischaltbar, Bedingungen in spiel.js). Jedes Muster wird auf eine kleine Leinwand gemalt.
export const DESIGNS = [
  { id: 'klassik', name: 'Klassik' },
  { id: 'flammen', name: 'Flammen' },
  { id: 'galaxie', name: 'Galaxie' },
  { id: 'gold', name: 'Goldrausch' },
  { id: 'neon', name: 'Neon' },
  { id: 'tarn', name: 'Tarnmuster' },
  { id: 'regenbogen', name: 'Regenbogen' },
  { id: 'zebra', name: 'Zebra' },
  { id: 'lava', name: 'Lava' },
  { id: 'sterne', name: 'Sternenstaub' },
];
const _musterCache = {};
function musterTextur(id) {
  if (_musterCache[id]) return _musterCache[id];
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const c = cv.getContext('2d');
  const rnd = zufall(id.length * 977 + id.charCodeAt(0));
  const verlauf = (farben) => { const g = c.createLinearGradient(0, 0, 0, 256); farben.forEach((f, i) => g.addColorStop(i / (farben.length - 1), f)); c.fillStyle = g; c.fillRect(0, 0, 64, 256); };
  if (id === 'flammen') { c.fillStyle = '#1b1b24'; c.fillRect(0, 0, 64, 256); for (let i = 0; i < 9; i++) { const x = i * 8 - 4, h = 90 + rnd() * 110; const g = c.createLinearGradient(0, 256, 0, 256 - h); g.addColorStop(0, '#ffe066'); g.addColorStop(0.45, '#ff8c42'); g.addColorStop(1, 'rgba(230,57,70,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, 256); c.quadraticCurveTo(x + 2, 256 - h * 0.6, x + 6, 256 - h); c.quadraticCurveTo(x + 12, 256 - h * 0.5, x + 14, 256); c.fill(); } }
  else if (id === 'galaxie') { verlauf(['#120b2e', '#3a1c71', '#0b2a5c']); for (let i = 0; i < 70; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.4 + rnd() * 0.6) + ')'; const r = rnd() < 0.1 ? 1.8 : 0.8; c.beginPath(); c.arc(rnd() * 64, rnd() * 256, r, 0, 7); c.fill(); } c.fillStyle = 'rgba(255,120,220,.25)'; c.beginPath(); c.ellipse(32, 120, 26, 60, 0.4, 0, 7); c.fill(); }
  else if (id === 'gold') { verlauf(['#fff1a8', '#f5c542', '#b8860b', '#f5c542', '#fff1a8']); c.strokeStyle = 'rgba(120,80,0,.5)'; c.lineWidth = 2; for (let y = 20; y < 256; y += 40) { c.beginPath(); c.moveTo(6, y); c.lineTo(58, y + 14); c.stroke(); } }
  else if (id === 'neon') { c.fillStyle = '#0d0d18'; c.fillRect(0, 0, 64, 256); c.lineWidth = 4; ['#39ff14', '#ff2bd6', '#00e5ff'].forEach((f, i) => { c.strokeStyle = f; c.shadowColor = f; c.shadowBlur = 8; c.beginPath(); for (let y = 0; y <= 256; y += 8) c.lineTo(32 + Math.sin(y / 18 + i * 2) * 20, y); c.stroke(); }); c.shadowBlur = 0; }
  else if (id === 'tarn') { c.fillStyle = '#5b6b3a'; c.fillRect(0, 0, 64, 256); ['#3e4a26', '#8a8a5c', '#2b2f1d'].forEach((f) => { c.fillStyle = f; for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(rnd() * 64, rnd() * 256, 6 + rnd() * 10, 10 + rnd() * 18, rnd() * 3, 0, 7); c.fill(); } }); }
  else if (id === 'regenbogen') { ['#ff4d6d', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#b197fc'].forEach((f, i) => { c.fillStyle = f; c.fillRect(0, i * 256 / 6, 64, 256 / 6 + 1); }); }
  else if (id === 'zebra') { c.fillStyle = '#f4f4f4'; c.fillRect(0, 0, 64, 256); c.fillStyle = '#151515'; for (let y = -20; y < 270; y += 26) { c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(32, y + 10 + rnd() * 10, 64, y + 4); c.lineTo(64, y + 13); c.quadraticCurveTo(32, y + 20, 0, y + 11); c.fill(); } }
  else if (id === 'lava') { verlauf(['#2a0a0a', '#7a1a0a', '#2a0a0a']); c.strokeStyle = '#ff6a00'; c.lineWidth = 3; c.shadowColor = '#ffb000'; c.shadowBlur = 10; for (let i = 0; i < 7; i++) { c.beginPath(); let x = rnd() * 64, y = rnd() * 256; c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 30; y += (rnd() - 0.3) * 40; c.lineTo(x, y); } c.stroke(); } c.shadowBlur = 0; }
  else if (id === 'sterne') { verlauf(['#0b1a3a', '#1d2f6b', '#0b1a3a']); const stern = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const w = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } c.closePath(); c.fill(); };
    c.shadowColor = '#ffd23f'; c.shadowBlur = 6; for (let i = 0; i < 9; i++) stern(10 + rnd() * 44, 14 + i * 27 + rnd() * 8, 5 + rnd() * 5, i % 3 ? '#ffd23f' : '#fff3b0'); c.shadowBlur = 0; for (let i = 0; i < 50; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.3 + rnd() * 0.6) + ')'; c.fillRect(rnd() * 64, rnd() * 256, 1, 1); } }
  else return null;
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; _musterCache[id] = t; return t;
}
export function designVorschau(id, b = 48, h = 140) {   // kleines Bild fürs Auswahlmenü (Data-URL)
  const t = musterTextur(id); if (!t) return '';
  const cv = document.createElement('canvas'); cv.width = b; cv.height = h; const c = cv.getContext('2d');
  c.beginPath(); c.moveTo(b / 2, 0); c.arc(b / 2, b / 2, b / 2, Math.PI, 0); c.lineTo(b, h - b / 2); c.arc(b / 2, h - b / 2, b / 2, 0, Math.PI); c.closePath(); c.clip(); c.drawImage(t.image, 0, 0, b, h);
  return cv.toDataURL();
}

// ---------- Strecke ----------
function bauStrecke(art) {
  const A = ARTEN[art], rnd = zufall(A.seed), L = A.laenge, N = Math.round(L / DS) + 1;
  const K = new Float32Array(N), Y = new Float32Array(N), B = new Float32Array(N), X = new Float32Array(N), Z = new Float32Array(N), PSI = new Float32Array(N);
  // Kurven: gerade – Kurve – gerade …, weich ein- und ausgeleitet
  const kurven = []; let s = 70, dir = rnd() < 0.5 ? 1 : -1;
  while (s < L - 110) {
    const len = 34 + rnd() * 40, R = A.rMin + rnd() * (A.rMax - A.rMin);
    kurven.push({ a: s, b: s + len, k: dir / R }); dir = rnd() < 0.75 ? -dir : dir;
    s += len + 28 + rnd() * 40;
  }
  for (let i = 0; i < N; i++) {
    const x = i * DS; let k = 0;
    for (const c of kurven) if (x > c.a - 12 && x < c.b + 12) k += c.k * glatt((x - (c.a - 12)) / 14) * glatt(((c.b + 12) - x) / 14);
    K[i] = k; B[i] = klemm(k * A.vDesign * A.vDesign / 9.81 * 0.85, -A.bankMax, A.bankMax);
  }
  // Gefälle mit Abschnitten (steiler / flacher), dann Höhe
  const phase = rnd() * 6;
  for (let i = 1; i < N; i++) {
    const x = i * DS, f = 1 + 0.38 * Math.sin(x / 85 + phase) + 0.18 * Math.sin(x / 31 + phase * 2);
    const anfang = glatt(x / 40) * 0.25 + 0.75;   // oben am Start etwas flacher
    Y[i] = Y[i - 1] - A.gefaelle * f * anfang * DS;
  }
  for (let i = 1; i < N; i++) { PSI[i] = PSI[i - 1] + K[i] * DS; X[i] = X[i - 1] + Math.sin(PSI[i]) * DS; Z[i] = Z[i - 1] + Math.cos(PSI[i]) * DS; }
  // Elemente auf geraden Stücken
  const kickers = [], rails = [], hind = [], wellen = [];
  const krumm = (a, b) => { let m = 0; for (let x = Math.max(0, a); x < Math.min(L - 1, b); x += 2) m = Math.max(m, Math.abs(K[Math.round(x / DS)])); return m; };
  const W = A.breite / 2;
  // fester Ablauf, damit jede Fahrt genug Schanzen, Geländer und Slalom hat
  const plan = art === 'snow' ? 'khkrkwkhrkkwhkrk' : 'khrkwkhkrkhk';
  s = 80;
  const ende = L - (art === 'snow' ? 200 : 165);
  for (let pi = 0; pi < plan.length && s < ende; pi++) {
    let typ = plan[pi], v = 0;
    const grenze = typ === 'r' ? 0.02 : 1;
    while (v < 10 && krumm(s - 4, s + (typ === 'r' ? 22 : 12)) > grenze) { s += 6; v++; }
    if (s >= ende) break;
    if (v >= 10) typ = 'h';
    if (typ === 'k') {
      const k = A.kicker, gross = art === 'snow' && rnd() < 0.35, span = gross ? A.breite - 2 : k.span, dc = gross ? 0 : (rnd() * 2 - 1) * (W - span / 2 - 0.6);
      kickers.push({ s0: s, len: gross ? k.len * 1.35 : k.len, h: gross ? k.h * 1.45 : k.h, d0: dc - span / 2, d1: dc + span / 2 });
      if (rnd() < 0.5) { const d2 = dc > 0 ? dc - span / 2 - 1.6 : dc + span / 2 + 1.6; if (Math.abs(d2) < W - 1) hind.push({ s: s + 2, d: d2, r: 0.35, h: 0.8 }); }
      s += art === 'snow' ? 58 + rnd() * 26 : 36 + rnd() * 16;
    } else if (typ === 'r') {
      const len = 12 + rnd() * 8, d = (rnd() < 0.5 ? -1 : 1) * (W * 0.45);
      rails.push({ s0: s, s1: s + len, d, hy: A.railH }); s += len + (art === 'snow' ? 30 : 22) + rnd() * 16;
    } else if (typ === 'h') {
      const n = 3 + Math.floor(rnd() * 3), luecke = (rnd() * 2 - 1) * (W - 2);
      for (let i = 0; i < n; i++) { const d = -W + 1 + rnd() * (2 * W - 2); if (Math.abs(d - luecke) > 1.6) hind.push({ s: s + i * 7 + rnd() * 3, d, r: art === 'snow' ? 0.6 : 0.3, h: art === 'snow' ? 0.9 : 0.75 }); }
      s += art === 'snow' ? 40 + rnd() * 20 : 34 + rnd() * 12;
    } else {
      if (art === 'snow') { const n = 3 + Math.floor(rnd() * 3); for (let i = 0; i < n; i++) wellen.push({ s0: s + i * 13, len: 13, h: 0.9 + rnd() * 0.4 }); s += n * 13 + 30; }
      else { for (let i = 0; i < 3; i++) wellen.push({ s0: s + i * 8, len: 7, h: 0.35 }); s += 24 + 30; }
    }
  }
  if (art === 'snow') kickers.push({ s0: L - 165, len: 10, h: 3.0, d0: -W + 0.6, d1: W - 0.6, finale: true });   // Big Air kurz vor dem Ziel
  else kickers.push({ s0: L - 120, len: 4.2, h: 1.2, d0: -W + 0.6, d1: W - 0.6, finale: true });
  // Landehang nach jeder Schanze: etwas steiler, damit die Landung weich ist
  for (const k of kickers) { const a = Math.round((k.s0 + k.len + 2) / DS), b = Math.min(N - 1, a + Math.round(k.h * 9)); for (let i = a; i < N; i++) Y[i] -= (Math.min(i, b) - a) * DS * 0.09 * (k.h / 2); }
  return { A, L, N, K, Y, B, X, Z, PSI, kickers, rails, hind, wellen, start: 6, ziel: L - 40 };
}

export function createRennen({ scene, camera, steuerung, root, audio, holeFigur = null, vib = () => {} }) {
  const h = audio && audio.helpers;
  if (h) {
    audio.register('rn_piep', (ctx, bus) => { const t = ctx.currentTime; h.tone('square', 660, t, 0.002, 0.12, 0.06, bus); });
    audio.register('rn_los', (ctx, bus) => { const t = ctx.currentTime; h.tone('square', 990, t, 0.002, 0.3, 0.07, bus); });
    audio.register('rn_land', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.08, 'lowpass', 700, 1, 0.12, bus); });
    audio.register('rn_trick', (ctx, bus) => { const t = ctx.currentTime; h.tone('triangle', 880, t, 0.002, 0.08, 0.06, bus); h.tone('triangle', 1320, t + 0.07, 0.002, 0.12, 0.05, bus); });
    audio.register('rn_sturz', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.25, 'lowpass', 400, 1, 0.18, bus); });
    audio.register('rn_boost', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.4, 'bandpass', 900, 0.7, 0.1, bus); });
    audio.register('rn_flow', (ctx, bus) => { const t = ctx.currentTime; [523, 659, 784, 1047].forEach((f, i) => h.tone('square', f, t + i * 0.07, 0.003, 0.16, 0.06, bus)); h.burst(t, 0.5, 'bandpass', 1500, 0.8, 0.08, bus); });
    audio.register('rn_jubel', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 1.6, 'bandpass', 1100, 0.45, 0.07, bus); h.burst(t + 0.05, 1.2, 'bandpass', 2300, 0.6, 0.04, bus); });
    audio.register('rn_grind', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.12, 'highpass', 2600, 1, 0.05, bus); });
  }
  const ton = (n) => { try { audio && audio.play(n); } catch (e) { /* kein Ton */ } };
  const O = new THREE.Vector3(5200, 0, -2600);   // weit weg vom Campus: dort ist nur die Strecke zu sehen
  let lauf = null;
  const strecken = {};

  // ---------- Strecken-Abfragen ----------
  function at(T, s) { const f = klemm(s / DS, 0, T.N - 1.001), i = Math.floor(f), u = f - i; return { i, u }; }
  const lerpA = (a, i, u) => a[i] + (a[i + 1] - a[i]) * u;
  function mitte(T, s, out) { const { i, u } = at(T, s); out.x = lerpA(T.X, i, u); out.y = lerpA(T.Y, i, u); out.z = lerpA(T.Z, i, u); out.psi = lerpA(T.PSI, i, u); out.k = lerpA(T.K, i, u); out.b = lerpA(T.B, i, u); return out; }
  const _m = {};
  function wellenH(T, s) { let y = 0; for (const w of T.wellen) if (s > w.s0 && s < w.s0 + w.len) y += w.h * Math.pow(Math.sin(Math.PI * (s - w.s0) / w.len), 2); return y; }
  function kickerH(T, s, d) {
    for (const k of T.kickers) if (s >= k.s0 && s <= k.s0 + k.len && d >= k.d0 && d <= k.d1) return k.h * Math.pow((s - k.s0) / k.len, 1.7);
    return 0;
  }
  function boden(T, s, d) { mitte(T, s, _m); return _m.y + _m.b * d + wellenH(T, s) + kickerH(T, s, d); }
  function weltPunkt(T, s, d, y, out) { mitte(T, s, _m); const fx = Math.sin(_m.psi), fz = Math.cos(_m.psi); return out.set(O.x + _m.x - fz * d, O.y + y, O.z + _m.z + fx * d); }   // rechts = (−fz, fx)

  // ---------- Strecke bauen (Mesh) ----------
  function texturBahn(art) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
    if (art === 'skate') {
      g.fillStyle = '#4a4f58'; g.fillRect(0, 0, 256, 512);
      for (let i = 0; i < 2600; i++) { const v = 60 + Math.random() * 50; g.fillStyle = 'rgba(' + v + ',' + v + ',' + (v + 6) + ',0.5)'; g.fillRect(Math.random() * 256, Math.random() * 512, 2, 2); }
      g.fillStyle = '#f2f2f2'; g.fillRect(8, 0, 6, 512); g.fillRect(242, 0, 6, 512);
      g.fillStyle = '#ffd166'; g.fillRect(124, 0, 8, 220);
    } else {
      g.fillStyle = '#f4f8fc'; g.fillRect(0, 0, 256, 512);
      for (let i = 0; i < 1600; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(200,215,235,0.35)' : 'rgba(255,255,255,0.6)'; g.fillRect(Math.random() * 256, Math.random() * 512, 3, 3); }
      g.strokeStyle = 'rgba(170,190,220,0.35)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); const x0 = 20 + i * 27; g.moveTo(x0, 0); g.bezierCurveTo(x0 + 18, 170, x0 - 18, 340, x0, 512); g.stroke(); }
      g.fillStyle = 'rgba(40,110,220,0.55)'; for (let y = 0; y < 512; y += 64) { g.fillRect(2, y, 6, 30); g.fillRect(248, y + 32, 6, 30); }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  function textTextur(text, bg, fg, w = 1024, hh = 160) {
    const c = document.createElement('canvas'); c.width = w; c.height = hh; const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, w, hh); g.fillStyle = fg; g.font = '900 ' + Math.round(hh * 0.62) + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, hh / 2 + 4);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function bandMesh(T, d0, d1, n, yFn, mat, vScale = 10, uv = true) {
    const pos = [], uvs = [], idx = []; const p = new THREE.Vector3();
    for (let i = 0; i < T.N; i += 1) {
      const s = i * DS;
      for (let j = 0; j <= n; j++) { const d = d0 + (d1 - d0) * j / n; weltPunkt(T, s, d, yFn(s, d), p); pos.push(p.x, p.y, p.z); uvs.push(j / n, s / vScale); }
      if (i > 0) { const a = (i - 1) * (n + 1), b = i * (n + 1); for (let j = 0; j < n; j++) idx.push(a + j, a + j + 1, b + j, a + j + 1, b + j + 1, b + j); }   // Normale nach oben
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m;
  }
  // ---------- Versteckte Sterne (5 pro Strecke): über Schanzen (nur mit großem Sprung), auf einem Geländer, am Rand ----------
  function sternPlaetze(T) {
    const A = T.A, W = A.breite / 2, snow = A === ARTEN.snow, out = [];
    const ks = T.kickers.filter((k) => !k.finale), fin = T.kickers.find((k) => k.finale);
    // über Schanzen: am Scheitel eines guten Sprungs (Tempo 85 % vom Höchsttempo, Absprung 80 % vom stärksten) – nur mit sauberem, geladenem Sprung erreichbar
    const scheitel = (k, fv, fy) => { const d = (k.d0 + k.d1) / 2, v = A.vMax * fv, vy = A.vyMax * fy, t = vy / 9.81, s = k.s0 + k.len + v * t; return { s, d, y: boden(T, k.s0 + k.len - 0.05, d) + vy * vy / (2 * 9.81) }; };
    for (const k of [ks[1], ks[Math.min(ks.length - 1, 4)]]) if (k) out.push({ ...scheitel(k, 0.85, 0.8), art: 'luft' });
    if (T.rails[0]) { const r = T.rails[0], sm = (r.s0 + r.s1) / 2; out.push({ s: sm, d: r.d, y: boden(T, sm, r.d) + r.hy + 0.55, art: 'rail' }); }
    let sr = T.L * 0.47; for (let i = 0; i < 40 && (T.hind.some((o) => Math.abs(o.s - sr) < 6) || T.kickers.some((k) => sr > k.s0 - 4 && sr < k.s0 + k.len + 8) || T.rails.some((r) => sr > r.s0 - 4 && sr < r.s1 + 4)); i++) sr += 5;
    const dr = (W - 1.3) * (T.rails[0] && T.rails[0].d > 0 ? -1 : 1); out.push({ s: sr, d: dr, y: boden(T, sr, dr) + 0.9, art: 'rand' });
    if (fin) out.push({ ...scheitel(fin, 0.9, 0.85), art: 'finale' });
    return out.slice(0, 5);
  }
  let _sternGeo = null;
  function sternGeo() {
    if (_sternGeo) return _sternGeo;
    const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const w = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.2 : 0.46; if (i) sh.lineTo(Math.cos(w) * r, Math.sin(w) * r); else sh.moveTo(Math.cos(w) * r, Math.sin(w) * r); }
    _sternGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }); _sternGeo.translate(0, 0, -0.06); return _sternGeo;
  }
  const _sternMat = { neu: null, alt: null, glanz: null };
  function sternGlanz() {   // weicher Schein um neue Sterne – damit man sie von weitem sieht
    if (_sternMat.glanz) return _sternMat.glanz;
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,230,120,0.9)'); g.addColorStop(0.35, 'rgba(255,210,63,0.45)'); g.addColorStop(1, 'rgba(255,210,63,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    _sternMat.glanz = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); return _sternMat.glanz;
  }
  function bauWelt(art) {
    if (strecken[art]) return strecken[art];
    const T = bauStrecke(art), A = T.A, W = A.breite / 2, G = new THREE.Group(); G.name = 'rennstrecke-' + art; G.visible = false; scene.add(G);
    const basisY = (s, d) => { mitte(T, s, _m); return _m.y + _m.b * d + wellenH(T, s); };
    // Fahrbahn
    G.add(bandMesh(T, -W, W, 12, basisY, new THREE.MeshLambertMaterial({ map: texturBahn(art) }), art === 'skate' ? 14 : 22));
    const rnd = zufall(A.seed + 99), p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), M = new THREE.Matrix4(), farbe = new THREE.Color(), oben = new THREE.Vector3(0, 1, 0);
    const setze = (im, i, s, d, y, sx, sy, sz, drehen = 0) => { mitte(T, s, _m); weltPunkt(T, s, d, y, p); q.setFromAxisAngle(oben, _m.psi + drehen); sc.set(sx, sy, sz); M.compose(p, q, sc); im.setMatrixAt(i, M); };
    if (art === 'skate') {
      // Gehwege, Häuser, Gitter, Laternen, Zuschauer
      const geh = new THREE.MeshLambertMaterial({ color: '#a9a49b' });
      for (const sg of [-1, 1]) G.add(bandMesh(T, sg > 0 ? W : -W - 4, sg > 0 ? W + 4 : -W, 2, (s, d) => basisY(s, sg * W) + 0.14, geh, 10, false));
      const fenster = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#41506a'; for (let y = 12; y < 250; y += 40) for (let x = 12; x < 120; x += 38) g.fillRect(x, y, 24, 26); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
      const nH = Math.floor(T.L / 12) * 2, haus = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ map: fenster }), nH);
      const PAL = ['#e8c39e', '#d98e73', '#c9d6df', '#f2e2b8', '#b8c4a3', '#e3a99b', '#d4c1e0', '#f0f0e8'];
      let hi = 0;
      for (let s = 0; s < T.L - 6 && hi < nH - 1; s += 12) for (const sg of [-1, 1]) { const tief = 8 + rnd() * 4, hoch = 7 + rnd() * 12; setze(haus, hi, s + 6, sg * (W + 4 + tief / 2), basisY(s + 6, sg * W) + hoch / 2, tief, hoch, 11); haus.setColorAt(hi, farbe.set(PAL[Math.floor(rnd() * PAL.length)])); hi++; }
      haus.count = hi; G.add(haus);
      const nG = Math.floor(T.L / 2.5) * 2, gitter = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 1, 2.3), new THREE.MeshLambertMaterial({ color: '#c8ccd2' }), nG);
      let gi = 0; for (let s = 0; s < T.L - 2 && gi < nG - 1; s += 2.5) for (const sg of [-1, 1]) { setze(gitter, gi++, s, sg * (W + 0.25), basisY(s, sg * W) + 0.65, 1, 1, 1); }
      gitter.count = gi; G.add(gitter);
      const nL = Math.floor(T.L / 26) * 2, mast = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.09, 6, 8), new THREE.MeshLambertMaterial({ color: '#3a3f4b' }), nL);
      let li = 0; for (let s = 10; s < T.L && li < nL - 1; s += 26) for (const sg of [-1, 1]) setze(mast, li++, s, sg * (W + 1.4), basisY(s, sg * W) + 3.1, 1, 1, 1);
      mast.count = li; G.add(mast);
      const nZ = Math.floor(T.L / 1.6) * 2, leute = new THREE.InstancedMesh(new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(0.22, 0.95, 3, 8) : new THREE.CylinderGeometry(0.22, 0.22, 1.4, 8), new THREE.MeshLambertMaterial({ color: '#ffffff' }), nZ);
      let zi = 0; for (let s = 2; s < T.L && zi < nZ - 1; s += 1.6) for (const sg of [-1, 1]) { if (rnd() < 0.45) continue; setze(leute, zi, s + rnd(), sg * (W + 0.9 + rnd() * 2.2), basisY(s, sg * W) + 0.85, 1, 0.9 + rnd() * 0.25, 1); leute.setColorAt(zi, farbe.setHSL(rnd(), 0.6, 0.55)); zi++; }
      leute.count = zi; G.add(leute);
    } else {
      // Schneewälle, Zäune, Tannen, Felsen, Berge
      const schnee = new THREE.MeshLambertMaterial({ color: '#f7fbff' });
      for (const sg of [-1, 1]) G.add(bandMesh(T, sg > 0 ? W : -W - 26, sg > 0 ? W + 26 : -W, 6, (s, d) => basisY(s, sg * W) + Math.pow(Math.max(0, Math.abs(d) - W) / 26, 1.6) * 9 + Math.sin(s * 0.11 + d) * 0.3, schnee, 20, false));
      const nP = Math.floor(T.L / 3) * 2, pfosten = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 6), new THREE.MeshLambertMaterial({ color: '#ff7a1a' }), nP);
      let pi = 0; for (let s = 0; s < T.L - 2 && pi < nP - 1; s += 3) for (const sg of [-1, 1]) setze(pfosten, pi++, s, sg * (W + 0.3), basisY(s, sg * W) + 0.65, 1, 1, 1);
      pfosten.count = pi; G.add(pfosten);
      const netz = new THREE.MeshLambertMaterial({ color: '#ff8a2a', transparent: true, opacity: 0.6, side: THREE.DoubleSide });
      for (const sg of [-1, 1]) { const pos = [], idx = []; for (let i = 0; i < T.N; i++) { const s = i * DS; weltPunkt(T, s, sg * (W + 0.3), basisY(s, sg * W) + 0.15, p); pos.push(p.x, p.y, p.z); weltPunkt(T, s, sg * (W + 0.3), basisY(s, sg * W) + 1.15, p); pos.push(p.x, p.y, p.z); if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); G.add(new THREE.Mesh(g, netz)); }
      const nT = Math.floor(T.L / 4) * 2, krone = new THREE.InstancedMesh(new THREE.ConeGeometry(1.6, 5.5, 7), new THREE.MeshLambertMaterial({ color: '#2f6b4f' }), nT), stamm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.28, 1.6, 6), new THREE.MeshLambertMaterial({ color: '#5a3d2b' }), nT);
      let ti = 0; for (let s = 0; s < T.L && ti < nT - 1; s += 4) for (const sg of [-1, 1]) { if (rnd() < 0.35) continue; const d = sg * (W + 3 + rnd() * 20), gr = 0.7 + rnd() * 0.9, y0 = basisY(s, sg * W) + Math.pow((Math.abs(d) - W) / 26, 1.6) * 9; setze(krone, ti, s + rnd() * 3, d, y0 + 1.4 * gr + 2.7 * gr, gr, gr, gr); setze(stamm, ti, s + rnd() * 3, d, y0 + 0.8 * gr, gr, gr, gr); krone.setColorAt(ti, farbe.setHSL(0.38 + rnd() * 0.05, 0.45, 0.22 + rnd() * 0.1)); ti++; }
      krone.count = ti; stamm.count = ti; G.add(krone, stamm);
      const berg = new THREE.MeshLambertMaterial({ color: '#c9d6e6' }), gipfel = new THREE.MeshLambertMaterial({ color: '#ffffff' });
      for (let i = 0; i < 9; i++) { const s = (i / 9) * T.L, sg = i % 2 ? 1 : -1; mitte(T, s, _m); const hb = 120 + rnd() * 140, b = new THREE.Mesh(new THREE.ConeGeometry(hb * 0.9, hb, 9), berg); weltPunkt(T, s, sg * (220 + rnd() * 160), _m.y + hb / 2 - 30, b.position); G.add(b); const gp = new THREE.Mesh(new THREE.ConeGeometry(hb * 0.3, hb * 0.34, 9), gipfel); gp.position.copy(b.position); gp.position.y += hb * 0.33; G.add(gp); }
    }
    // Schanzen (genau die Form aus der Physik)
    const holz = new THREE.MeshLambertMaterial({ color: art === 'skate' ? '#c8955a' : '#eef5ff' }), seite = new THREE.MeshLambertMaterial({ color: art === 'skate' ? '#8a6038' : '#cfdcec' });
    for (const k of T.kickers) {
      const pos = [], idx = [], n = 10; const P = (s, d, y) => { weltPunkt(T, s, d, y, p); pos.push(p.x, p.y, p.z); return pos.length / 3 - 1; };
      for (let i = 0; i <= n; i++) { const s = k.s0 + k.len * i / n, hh = k.h * Math.pow(i / n, 1.7); P(s, k.d0, basisY(s, k.d0) + hh); P(s, k.d1, basisY(s, k.d1) + hh); if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, holz); m.castShadow = true; G.add(m);
      // Seiten und Rückwand
      const sp = [], si = []; const Q = (s, d, y) => { weltPunkt(T, s, d, y, p); sp.push(p.x, p.y, p.z); return sp.length / 3 - 1; };
      for (const d of [k.d0, k.d1]) for (let i = 0; i < n; i++) { const s0 = k.s0 + k.len * i / n, s1 = k.s0 + k.len * (i + 1) / n; const a = Q(s0, d, basisY(s0, d)), b = Q(s1, d, basisY(s1, d)), c = Q(s1, d, basisY(s1, d) + k.h * Math.pow((i + 1) / n, 1.7)), e = Q(s0, d, basisY(s0, d) + k.h * Math.pow(i / n, 1.7)); si.push(a, b, c, a, c, e); }
      { const s = k.s0 + k.len, a = Q(s, k.d0, basisY(s, k.d0)), b = Q(s, k.d1, basisY(s, k.d1)), c = Q(s, k.d1, basisY(s, k.d1) + k.h), e = Q(s, k.d0, basisY(s, k.d0) + k.h); si.push(a, b, c, a, c, e); }
      const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); g2.setIndex(si); g2.computeVertexNormals(); G.add(new THREE.Mesh(g2, new THREE.MeshLambertMaterial({ color: seite.color, side: THREE.DoubleSide })));
      // Fähnchen an der Kante
      for (const d of [k.d0, k.d1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.08), new THREE.MeshLambertMaterial({ color: k.finale ? '#ff3d7f' : '#2f8cff' })); weltPunkt(T, k.s0 + k.len, d, basisY(k.s0 + k.len, d) + k.h + 0.7, f.position); G.add(f); }
    }
    // Geländer
    const stahl = new THREE.MeshStandardMaterial({ color: '#d0d6de', metalness: 0.7, roughness: 0.3 });
    for (const r of T.rails) {
      const nT = Math.max(1, Math.ceil((r.s1 - r.s0) / 2.5));
      for (let j = 0; j < nT; j++) {
        const s0 = r.s0 + (r.s1 - r.s0) * j / nT, s1 = r.s0 + (r.s1 - r.s0) * (j + 1) / nT;
        const a = weltPunkt(T, s0, r.d, basisY(s0, r.d) + r.hy, new THREE.Vector3()), b = weltPunkt(T, s1, r.d, basisY(s1, r.d) + r.hy, new THREE.Vector3());
        const l = a.distanceTo(b), m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, l + 0.04, 10), stahl); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(oben, b.clone().sub(a).normalize()); m.castShadow = true; G.add(m);
      }
      for (let i = 0; i <= 3; i++) { const s = r.s0 + (r.s1 - r.s0) * i / 3, st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, r.hy, 6), stahl); weltPunkt(T, s, r.d, basisY(s, r.d) + r.hy / 2, st.position); G.add(st); }
    }
    // Hindernisse
    const hg = art === 'skate' ? new THREE.ConeGeometry(0.3, 0.75, 10) : new THREE.DodecahedronGeometry(0.7, 0), hm = new THREE.MeshLambertMaterial({ color: art === 'skate' ? '#ff7a1a' : '#7d8794' });
    const him = new THREE.InstancedMesh(hg, hm, Math.max(1, T.hind.length)); T.hind.forEach((o, i) => setze(him, i, o.s, o.d, basisY(o.s, o.d) + (art === 'skate' ? 0.37 : 0.35), 1, art === 'skate' ? 1 : 0.8, 1, rnd() * 3)); him.count = T.hind.length; him.castShadow = true; G.add(him);
    // Start- und Zielbogen, Banner
    const bogen = (s, text, bg) => {
      const tex = textTextur(text, bg, '#ffffff'); const y = basisY(s, 0);
      for (const sg of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.2, 0.4), new THREE.MeshLambertMaterial({ color: '#20242e' })); weltPunkt(T, s, sg * (W + 0.4), y + 2.6, st.position); G.add(st); }
      const bn = new THREE.Mesh(new THREE.PlaneGeometry(A.breite + 1.2, 1.3), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })); weltPunkt(T, s, 0, y + 4.6, bn.position); mitte(T, s, _m); bn.rotation.y = _m.psi + Math.PI; G.add(bn);
    };
    bogen(T.start + 2, 'START', '#1f5fae'); bogen(T.ziel, 'ZIEL', '#c0392b');
    for (let s = 120; s < T.ziel - 60; s += 150) bogen(s, art === 'skate' ? 'ANNEXE DOWNHILL' : 'ANNEXE GIPFEL-CUP', art === 'skate' ? '#2b2f3a' : '#2f8cff');
    strecken[art] = { T, G };
    return strecken[art];
  }

  // ---------- Bretter ----------
  // Speicher freigeben (iPad): Geometrien und Materialien eines Objekts – Texturen bleiben (Muster sind zwischengespeichert)
  function freigeben(o) { o.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach((q) => q.dispose()); }); }
  function brett(art, farbe, design = '') {
    const g = new THREE.Group(), tex = design ? musterTextur(design) : null;
    const mat = (c) => c === farbe && tex ? new THREE.MeshLambertMaterial({ map: tex, emissive: design === 'neon' || design === 'lava' ? '#ffffff' : '#000000', emissiveMap: design === 'neon' || design === 'lava' ? tex : null, emissiveIntensity: 0.6 }) : new THREE.MeshLambertMaterial({ color: c });
    if (art === 'skate') {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.025, 0.66), mat(farbe)); deck.position.y = 0.1; g.add(deck);
      for (const z of [-0.33, 0.33]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.025, 14, 1, false, 0, Math.PI), mat(farbe)); e.position.set(0, 0.1, z); e.rotation.y = z > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(e); }
      for (const z of [-0.22, 0.22]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.03, 0.05), mat('#b8c0ca')); a.position.set(0, 0.07, z); g.add(a); for (const x of [-0.1, 0.1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.035, 10), mat('#f4f1ea')); r.rotation.z = Math.PI / 2; r.position.set(x, 0.03, z); g.add(r); } }
    } else {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.025, 1.36), mat(farbe)); b.position.y = 0.04; g.add(b);
      for (const z of [-0.68, 0.68]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.025, 14, 1, false, 0, Math.PI), mat(farbe)); e.position.set(0, 0.05, z); e.rotation.y = z > 0 ? -Math.PI / 2 : Math.PI / 2; e.rotation.x = z > 0 ? -0.2 : 0.2; g.add(e); }
      for (const z of [-0.24, 0.24]) { const bi = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.1), mat('#20242e')); bi.position.set(0, 0.08, z); g.add(bi); }
    }
    return g;
  }

  // ---------- Spiel ----------
  function spiel({ art = 'skate', modus = 'rennen', gegner = [], ichName = 'Du', leicht = false, titel = '', brettFarbe = '', design = '', rivalen = [], geist = null, tipps = false, sterneSchon = [] } = {}) {
    if (lauf) return Promise.resolve(null);
    return new Promise(async (fertig) => {
      const { T, G } = bauWelt(art), A = T.A, W = A.breite / 2, allein = modus === 'trick';
      const p0 = steuerung.pos.clone(), yaw0 = steuerung.yaw;
      steuerung.frei = false; steuerung.kameraAus = true; steuerung.fremd = true;
      G.visible = true;
      const fov0 = camera.fov, far0 = camera.far; camera.far = Math.max(camera.far, 900); camera.updateProjectionMatrix();
      const nebel0 = scene.fog ? { near: scene.fog.near, far: scene.fog.far } : null; if (scene.fog) { scene.fog.near = 140; scene.fog.far = 700; }
      // Fahrer
      const R = [];
      const neuFahrer = (fig, name, k, ich, i) => {
        const wurzel = new THREE.Group(), pivot = new THREE.Group(), b = brett(art, ich && brettFarbe ? brettFarbe : FARBEN[i % 4], ich && !brettFarbe ? design : '');
        pivot.position.y = 0.9; wurzel.add(pivot); b.position.y = -0.9; pivot.add(b);
        if (fig) { pivot.add(fig.group); fig.group.position.set(0, -0.9 + (art === 'skate' ? 0.12 : 0.06), 0); fig.group.rotation.set(0, -Math.PI / 2, 0); fig.group.visible = true; if (fig.spiele) fig.spiele('Idle'); }
        scene.add(wurzel);
        const d0 = allein ? 0 : (i - 1.5) * (A.breite / 5);
        return { name, k, ich, i, fig, wurzel, pivot, brett: b, s: T.start - (i % 2) * 1.2, d: d0, y: boden(T, T.start, d0), vy: 0, v: 0, vd: 0, lenk: 0, tuck: false, luft: false, airT: 0, laden: 0, ladend: false,
          tr: null, combo: 0, comboT: 0, punkte: 0, boost: 0, boostT: 0, sturzT: 0, grind: null, bal: 0, ziel: null, bandeT: 0, ki: { lane: d0, getan: false, sprungS: -1 }, st: { maxSpin: 0, flips: 0, grinds: 0, flows: 0, stuerze: 0, perfekt: 0 }, schief: 0, lean: 0 };
      };
      R.push(neuFahrer(steuerung.figur, ichName, 1, true, 0));
      if (!allein) for (let i = 0; i < 3; i++) { const m = gegner[i] || { id: null, name: ['Kim', 'Noah', 'Lea'][i] }; let f = null; try { f = holeFigur ? await holeFigur(m) : null; } catch (e) { f = null; } R.push(neuFahrer(f, m.name, (m.koennen || 1) * (leicht ? 0.88 : 1), false, i + 1)); }
      const ich = R[0];
      // ---------- Geist: dein bester Trick-Lauf fährt durchsichtig mit ----------
      const spur = [], SPUR_DT = 0.2; let spurT = 0;
      let geistObj = null;
      if (allein && !titel && Array.isArray(geist) && geist.length > 10) {
        const gm = new THREE.MeshBasicMaterial({ color: '#5fd0ff', transparent: true, opacity: 0.55, depthWrite: false });
        geistObj = new THREE.Group();
        const k = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.9, 10), gm); k.position.y = 0.75; geistObj.add(k);
        const kopf = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), gm); kopf.position.y = 1.38; geistObj.add(kopf);
        const bb = new THREE.Mesh(new THREE.BoxGeometry(art === 'snow' ? 0.29 : 0.21, 0.03, art === 'snow' ? 1.36 : 0.7), gm); bb.position.y = 0.08; geistObj.add(bb);
        scene.add(geistObj);
      }
      // Sterne: schon gefundene sind blass (zählen nicht neu), neue leuchten golden
      if (!_sternMat.neu) { _sternMat.neu = new THREE.MeshBasicMaterial({ color: '#ffd23f' }); _sternMat.alt = new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0.28, depthWrite: false }); }
      const sterne = titel ? [] : sternPlaetze(T).map((p, i) => { const m = new THREE.Mesh(sternGeo(), sterneSchon.includes(i) ? _sternMat.alt : _sternMat.neu); weltPunkt(T, p.s, p.d, p.y, m.position); m.scale.setScalar(art === 'snow' ? 1.5 : 1.1); if (!sterneSchon.includes(i)) { const gl = new THREE.Sprite(sternGlanz()); gl.scale.setScalar(2.2); m.add(gl); } scene.add(m); return { ...p, i, m, y0: m.position.y, weg: false, schon: sterneSchon.includes(i) }; });
      const sterneNeu = [];
      function sterneTick(dt) {
        for (const st of sterne) {
          if (st.weg) continue;
          st.m.rotation.y += dt * 2.6; st.m.position.y = st.y0 + Math.sin(uhr * 3 + st.i) * 0.12;
          if (zustand !== 'rennen' || ich.ziel) continue;
          const dy = st.y - ich.y;   // Stern darf bis 2 m über den Füßen sein (Körper), oder bis 1,7 m darunter
          if (Math.abs(st.s - ich.s) < 2.5 && Math.abs(st.d - ich.d) < 1.7 && dy > -1.7 && dy < 2.0) {
            st.weg = true; scene.remove(st.m);
            for (let i = 0; i < 26; i++) { const w = Math.random() * Math.PI * 2, v = 2 + Math.random() * 3; fx.emit(st.m.position.x, st.m.position.y, st.m.position.z, Math.cos(w) * v, Math.random() * 3, Math.sin(w) * v, i % 2 ? '#ffd23f' : '#ffffff', 0.7, 0.22, 2, 0.5); }
            if (!st.schon) { sterneNeu.push(st.i); const n = sterneSchon.length + sterneNeu.length; msg('⭐ Stern ' + n + '/' + sterne.length + '!', '#ffd23f', 1.6); ton('rn_flow'); vib([15, 30, 15]); ich.punkte += 500; $('punkte').textContent = Math.round(ich.punkte); }
            else { msg('⭐ +250', '#fff3b0', 0.8); ich.punkte += 250; $('punkte').textContent = Math.round(ich.punkte); }
          }
        }
      }
      const _gp = new THREE.Vector3();
      // Tipps in den ersten Fahrten: genau dann, wenn sie gebraucht werden
      const tippGezeigt = {};
      function tipp(id, text) { if (!tipps || tippGezeigt[id] || msgT > 0.3) return; tippGezeigt[id] = true; msg('💡 ' + text, '#ffe08a', 3.2); }
      function tippTick() {
        if (!tipps || zustand !== 'rennen' || ich.ziel) return;
        if (zeit > 1.5 && zeit < 6) tipp('lenk', 'Links lenken – nach unten ziehen = Hocke (schneller)');
        const k = T.kickers.find((q) => q.s0 > ich.s && q.s0 < ich.s + 22);
        if (k && !ich.luft && !ich.ladend) tipp('sprung', 'Schanze! Sprung gedrückt halten und an der Kante loslassen');
        if (ich.luft && ich.airT > 0.15 && ich.tr && !ich.tr.spinZiel) tipp('dreh', 'In der Luft: Drehen tippen (mehrmals = mehr Drehung), Grab halten');
        if (ich.boost >= 0.34 && !ich.luft && ich.boostT <= 0) tipp('boost', 'Boost ist voll – tipp auf Boost!');
        const rl = T.rails.find((q) => q.s0 > ich.s && q.s0 < ich.s + 25);
        if (rl && tippGezeigt.sprung) tipp('rail', 'Geländer: drauf springen und mit Lenken die Balance halten');
      }
      function geistTick() {
        if (!geistObj) return;
        const f = zeit / SPUR_DT, i = Math.floor(f), u = f - i, a = geist[Math.min(i, geist.length - 1)], b = geist[Math.min(i + 1, geist.length - 1)];
        const gs = a[0] + (b[0] - a[0]) * u, gd = a[1] + (b[1] - a[1]) * u, gy = a[2] + (b[2] - a[2]) * u;
        weltPunkt(T, gs, gd, gy, geistObj.position); mitte(T, gs, _m); geistObj.rotation.set(0, _m.psi, 0);
        geistObj.visible = zustand === 'rennen' && Math.abs(gs - ich.s) > 0.8;
        if (geistPunkt) geistPunkt.style.left = (klemm(gs / T.ziel, 0, 1) * 100).toFixed(1) + '%';
        void _gp;
      }
      let geistPunkt = null;
      // ---------- Effekte: Partikel, Beat, Zeitlupe, FLOW ----------
      const fx = createPartikel(scene, 700);
      const beat = createRennBeat(audio, art === 'snow' ? { bpm: 132, grundtoene: [45, 41, 48, 43] } : { bpm: 124, grundtoene: [40, 36, 43, 38] });
      const mb = audio && audio.buses && audio.buses.music, mb0 = mb ? mb.gain.value : 0;
      if (mb) mb.gain.setTargetAtTime(mb0 * 0.1, audio.context.currentTime, 0.3);
      beat.setStufe(0); beat.start();
      const leinwand = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
      let zeitF = 1, zeitT = 0, flowT = 0;
      const vMaxVon = (x) => A.vMax + (x.ich && flowT > 0 ? 2.5 : 0);
      function zeitlupe(sek) { zeitT = Math.max(zeitT, sek); hud.classList.add('rn-zeitlupe'); }
      const _p = new THREE.Vector3(), _r = new THREE.Vector3(), _f = new THREE.Vector3();
      function basisVon(x, ds = 0) { weltPunkt(T, x.s + ds, x.d, x.y + 0.06, _p); weltPunkt(T, x.s + ds, x.d + 1, x.y + 0.06, _r).sub(_p); weltPunkt(T, x.s + ds + 1, x.d, x.y + 0.06, _f).sub(_p); }
      function wolke(x, n, farbe, staerke = 1) {
        basisVon(x);
        for (let i = 0; i < n; i++) { const w = Math.random() * Math.PI * 2, v = (1.5 + Math.random() * 2.5) * staerke; fx.emit(_p.x, _p.y, _p.z, Math.cos(w) * v + _f.x * x.v * 0.3, 0.6 + Math.random() * 1.8 * staerke, Math.sin(w) * v + _f.z * x.v * 0.3, farbe, 0.5 + Math.random() * 0.4, art === 'snow' ? 0.28 : 0.3, art === 'snow' ? 4 : -0.3, 1.6); }
      }
      const REGENBOGEN = ['#ff4d6d', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#b197fc'];
      function partikel(x, dt) {
        if (Math.abs(x.s - ich.s) > 70 || x.ziel && x.v < 1) return;
        const n = (rate) => { const k = rate * dt; return Math.floor(k) + (Math.random() < k % 1 ? 1 : 0); };
        if (x.grind) {
          basisVon(x); const k = n(90);
          for (let i = 0; i < k; i++) fx.emit(_p.x + _r.x * (x.grind.d - x.d), _p.y - 0.02, _p.z + _r.z * (x.grind.d - x.d), (Math.random() - 0.5) * 3 - _f.x * x.v * 0.2, 1 + Math.random() * 2.5, (Math.random() - 0.5) * 3 - _f.z * x.v * 0.2, Math.random() < 0.5 ? '#ffd27a' : '#ff9a3c', 0.3 + Math.random() * 0.25, 0.07, 9.81);
        } else if (!x.luft && x.sturzT <= 0 && x.v > 5) {
          const carve = Math.abs(x.lenk), rate = art === 'snow' ? 25 + carve * 110 + x.v * 1.5 : (carve > 0.6 ? 18 : 0) + (x.tuck ? 6 : 0);
          const k = n(rate);
          if (k) { basisVon(x, -0.55); const seite = x.lenk > 0 ? -1 : 1;
            for (let i = 0; i < k; i++) { const v = (art === 'snow' ? 1.5 + carve * 3.5 : 0.8) * (0.6 + Math.random() * 0.8); fx.emit(_p.x, _p.y, _p.z, _r.x * seite * v - _f.x * x.v * 0.15 + (Math.random() - 0.5), (art === 'snow' ? 1 + carve * 2.2 : 0.4) * Math.random() + 0.3, _r.z * seite * v - _f.z * x.v * 0.15 + (Math.random() - 0.5), art === 'snow' ? (Math.random() < 0.3 ? '#dfeeff' : '#ffffff') : '#a9a39a', art === 'snow' ? 0.6 : 0.4, art === 'snow' ? 0.2 + carve * 0.16 : 0.18, art === 'snow' ? 6 : 1, 1.6); }
          }
        }
        if (x.ich && (x.boostT > 0 || flowT > 0)) {
          const k = n(flowT > 0 ? 160 : 90); if (k) basisVon(x, -0.7);
          for (let i = 0; i < k; i++) { const fa = flowT > 0 ? REGENBOGEN[Math.floor((uhr * 12 + i) % 6)] : (Math.random() < 0.5 ? '#c084fc' : '#7dd3fc'); fx.emit(_p.x + (Math.random() - 0.5) * 0.35, _p.y + 0.15 + Math.random() * 0.9, _p.z + (Math.random() - 0.5) * 0.35, -_f.x * 1.5, 0.1, -_f.z * 1.5, fa, 0.32, 0.09, 0, 0.4); }
        }
      }
      // ---------- Anzeige ----------
      const hud = document.createElement('div'); hud.className = 'sb rn';
      hud.innerHTML = '<div class="rn-oben"><div class="rn-platz"' + (allein ? ' hidden' : '') + '><b data-t="platz">1</b><small>/' + R.length + '</small></div><div class="rn-zeit" data-t="zeit">0:00.0</div><div class="rn-tempo"><b data-t="kmh">0</b> km/h</div></div>' +
        '<div class="rn-bahn"><i data-t="bahn"></i></div>' +
        '<div class="rn-punkte"><b data-t="punkte">0</b><small>Trickpunkte</small><em data-t="combo"></em></div>' +
        '<div class="rn-boost"><i data-t="boost"></i><b>BOOST</b></div>' +
        '<div class="rn-bal" data-t="bal" hidden><i data-t="balz"></i></div>' +
        '<div class="rn-speed" data-t="speed"></div><div class="rn-flowtag" data-t="flow">🔥 FLOW</div>' +
        '<div class="sb-msg" data-t="msg"></div><div class="rn-trick" data-t="trick"></div><div class="rn-wow" data-t="wow"></div><div class="rn-count" data-t="count"></div>' +
        '<div class="rn-joy"><div class="f5-joy hud-interactive" data-joy="0"><span></span></div></div>' +
        '<div class="rn-kn"><button type="button" class="sb-k hud-interactive rn-b" data-a="boost">Boost</button><button type="button" class="sb-k hud-interactive" data-a="grab">Grab</button><button type="button" class="sb-k hud-interactive" data-a="flip">Flip</button><button type="button" class="sb-k hud-interactive" data-a="dreh">Drehen</button><button type="button" class="sb-k gross hud-interactive" data-a="sprung">Sprung</button></div>' +
        '<div class="sb-tipp"><span class="pc"><kbd>A</kbd><kbd>D</kbd> lenken · <kbd>S</kbd> Hocke · <kbd>Leertaste</kbd> halten, loslassen = Sprung · Luft: <kbd>K</kbd> Drehen · <kbd>J</kbd> Flip · <kbd>L</kbd> Grab · <kbd>Shift</kbd> Boost</span><span class="touch">Links lenken (nach unten = Hocke) · Sprung halten und loslassen · in der Luft Drehen, Flip, Grab</span></div>' +
        '<div class="b5-ende" data-t="ende" hidden></div>' +
        '<button type="button" class="sb-weg hud-interactive" data-k="weg">Aufhören</button>';
      root.appendChild(hud); root.classList.add('sb-modus');
      const $ = (n) => hud.querySelector('[data-t="' + n + '"]');
      const punkte = R.map((x) => { const e = document.createElement('u'); e.style.background = FARBEN[x.i % 4]; if (x.ich) e.className = 'ich'; $('bahn').appendChild(e); return e; });
      if (geistObj) { geistPunkt = document.createElement('u'); geistPunkt.className = 'geist'; $('bahn').appendChild(geistPunkt); }
      let msgT = 0, trickT = 0;
      const msg = (t, farbe = '#fff', sek = 1.4) => { const m = $('msg'); m.textContent = t; m.style.color = farbe; m.classList.remove('neu'); void m.offsetWidth; m.classList.add('neu'); msgT = sek; };
      const trickZeigen = (t, farbe = '#ffd166') => { const m = $('trick'); m.textContent = t; m.style.color = farbe; m.classList.remove('neu'); void m.offsetWidth; m.classList.add('neu'); trickT = 2.2; };
      // ---------- Eingabe ----------
      const ein = { x: 0, y: 0, joy: false, tasten: {}, sprung: false, grab: false };
      const knopf = (a, an) => {
        if (zustand !== 'rennen' || ich.ziel) return;
        if (a === 'sprung') { if (an) { if (!ich.luft && !ich.grind && ich.sturzT <= 0) { ich.ladend = true; ich.laden = 0; } } else if (ich.ladend || ich.grind) springen(ich); }
        else if (a === 'dreh' && an) drehen(ich, ein.x || ich.lenk);
        else if (a === 'flip' && an) flippen(ich);
        else if (a === 'grab') ein.grab = an;
        else if (a === 'boost' && an) boosten(ich);
      };
      hud.querySelectorAll('[data-a]').forEach((b) => {
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); b.classList.add('an'); knopf(b.dataset.a, true); });
        const los = (e) => { e.preventDefault(); b.classList.remove('an'); knopf(b.dataset.a, false); };
        b.addEventListener('pointerup', los); b.addEventListener('pointercancel', los);
      });
      { const el = hud.querySelector('[data-joy]'), kn = el.querySelector('span'); let id = null;
        const bew = (e) => { const r = el.getBoundingClientRect(), m = r.width * 0.32; let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const l = Math.hypot(dx, dy); if (l > m) { dx *= m / l; dy *= m / l; } ein.x = dx / m; ein.y = -dy / m; ein.joy = true; kn.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; };
        el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); id = e.pointerId; try { el.setPointerCapture(id); } catch (x) { /* egal */ } bew(e); });
        el.addEventListener('pointermove', (e) => { if (e.pointerId === id) bew(e); });
        const los = (e) => { if (e.pointerId !== id) return; id = null; ein.x = 0; ein.y = 0; ein.joy = false; kn.style.transform = ''; };
        el.addEventListener('pointerup', los); el.addEventListener('pointercancel', los); }
      const TASTEN = { Space: 'sprung', KeyE: 'sprung', KeyK: 'dreh', KeyJ: 'flip', KeyL: 'grab', ShiftLeft: 'boost', ShiftRight: 'boost', KeyB: 'boost' };
      const runter = (e) => {
        if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); beenden(); return; }
        if (zustand === 'ende' && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); e.stopPropagation(); beenden(); return; }
        const a = TASTEN[e.code];
        if (a) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) knopf(a, true); return; }
        if (['KeyA', 'KeyD', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); ein.tasten[e.code] = true; }
        else if (['Tab', 'KeyG', 'KeyM', 'KeyP', 'KeyC', 'KeyR', 'KeyT', 'KeyX', 'KeyH', 'KeyQ'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); }
      };
      const hoch = (e) => { const a = TASTEN[e.code]; if (a) { e.preventDefault(); knopf(a, false); } ein.tasten[e.code] = false; };
      document.addEventListener('keydown', runter, true); document.addEventListener('keyup', hoch, true);
      hud.querySelector('[data-k="weg"]').onclick = () => beenden();

      // ---------- Aktionen ----------
      function springen(x) {
        if (x.grind) { x.grind = null; x.vy = A.sprungV * 0.75; x.luft = true; x.airT = 0; x.y += 0.05; grindEnde(x); return; }
        const ladung = x.laden; x.ladend = false; x.laden = 0;
        if (x.luft || x.sturzT > 0) return;
        let vy = A.sprungV * (0.72 + 0.45 * ladung);
        const k = T.kickers.find((q) => x.s >= q.s0 && x.s <= q.s0 + q.len && x.d >= q.d0 && x.d <= q.d1);
        if (k && x.s > k.s0 + k.len * 0.72) { vy *= 1.22; if (x.ich) { msg('Perfekter Absprung!', '#7CFC9A', 1.0); vib(10); if (k.h >= 1.5 || k.finale) zeitlupe(k.finale ? 1.1 : 0.7); } }
        x.vy = Math.max(x.vy, 0) + vy; x.y += 0.03; abheben(x);
      }
      function abheben(x) { x.luft = true; x.airT = 0; x.vy = Math.min(x.vy, A.vyMax); x.tr = { spin: 0, spinZiel: 0, flip: 0, flipZiel: 0, grabT: 0, grabName: A.grabs[Math.floor(Math.random() * A.grabs.length)], richtung: 1 }; x.ki.getan = false; }
      function drehen(x, richtung) { if (!x.luft || !x.tr) return; const r = richtung > 0.2 ? 1 : richtung < -0.2 ? -1 : (x.tr.spinZiel ? Math.sign(x.tr.spinZiel) : -1); if (x.tr.spinZiel && Math.sign(x.tr.spinZiel) !== r) return; x.tr.spinZiel += Math.PI * r; if (x.ich) ton('rn_piep'); }
      function flippen(x) { if (!x.luft || !x.tr) return; x.tr.flipZiel += Math.PI * 2; }
      function boosten(x) { if (x.ich && flowT > 0) { x.boostT = Math.max(x.boostT, 2.3); return; } if (x.boost < 0.34 || x.boostT > 0) { if (x.ich && x.boost < 0.34) msg('Boost leer – Tricks füllen ihn', '#ffb0bb', 1.0); return; } x.boost -= 0.34; x.boostT = 2.3; if (x.ich) { ton('rn_boost'); vib(12); } }
      function sturz(x, grund) {
        if (x.sturzT > 0) return;
        x.sturzT = 1.3; x.st.stuerze++; x.v *= 0.45; x.vd *= 0.3; x.tr = null; x.combo = 0; x.comboT = 0; x.grind = null;
        if (x.fig && x.fig.spiele) x.fig.spiele('HitRecieve', { einmal: true });
        wolke(x, 26, art === 'snow' ? '#ffffff' : '#b8b0a3', 1.3);
        if (x.ich) { ton('rn_sturz'); vib([30, 40, 30]); msg('💥 ' + grund, '#ff8a8a', 1.4); $('combo').textContent = ''; schuettel = 0.6; if (flowT > 0) { flowT = 0.01; } }
      }
      function wertung(x, teile, basis, perfekt) {
        const arten = teile.length;
        let p = basis * (1 + 0.5 * Math.max(0, arten - 1)) * (perfekt ? 1.2 : 1);
        const comboVor = x.comboT > 0 ? x.combo : 0;
        x.combo = x.comboT > 0 ? Math.min(3, x.combo + 1) : 1; x.comboT = 4;
        p = Math.round(p * x.combo * (x.ich && flowT > 0 ? 2 : 1) / 10) * 10;
        x.punkte += p; x.boost = Math.min(1, x.boost + Math.min(0.4, p / 1800));
        if (perfekt) x.st.perfekt++;
        if (perfekt && x.v < vMaxVon(x)) x.v += 1.2;
        if (x.ich && x.combo >= 3 && comboVor < 3 && flowT <= 0) { flowT = 8; x.st.flows++; hud.classList.add('rn-flow'); beat.setFlow(true); ton('rn_flow'); vib([20, 30, 20, 30, 40]); setTimeout(() => msg('🔥 FLOW! Boost ohne Ende, Punkte ×2', '#ffb703', 2), 500); }
        if (x.ich) { const q = p / (art === 'snow' ? 3 : 1), wow = q >= 6000 ? ['LEGENDÄR!', '#ff5d8f'] : q >= 3000 ? ['WAHNSINN!', '#ffb703'] : q >= 1500 ? ['Krass!', '#7dd3fc'] : q >= 600 ? ['Stark!', '#7CFC9A'] : null;
          if (wow) { const e = $('wow'); e.textContent = wow[0]; e.style.color = wow[1]; e.classList.remove('neu'); void e.offsetWidth; e.classList.add('neu'); if (q >= 3000) { ton('rn_jubel'); hud.classList.remove('rn-blitz'); void hud.offsetWidth; hud.classList.add('rn-blitz'); schuettel = Math.max(schuettel, 0.3); } } }
        if (x.ich) { trickZeigen(teile.join(' + ') + '  +' + p + (x.combo > 1 ? ' ×' + x.combo : ''), perfekt ? '#7CFC9A' : '#ffd166'); if (perfekt) msg('Sauber gelandet!', '#7CFC9A', 0.9); ton('rn_trick'); vib(perfekt ? 16 : 8); $('combo').textContent = x.combo > 1 ? 'Kombo ×' + x.combo : ''; }
      }
      function landen(x) {
        const t = x.tr; x.luft = false;
        if (x.ich) { ton('rn_land'); schuettel = Math.max(schuettel, Math.min(0.45, x.airT * 0.2)); }
        if (x.airT > 0.45) wolke(x, Math.min(22, Math.round(x.airT * 10)), art === 'snow' ? '#ffffff' : '#c9c2b6', Math.min(1.4, 0.5 + x.airT * 0.4));
        if (!t) return;
        const spinRest = Math.abs(t.spinZiel - t.spin), flipRest = Math.abs(t.flipZiel - t.flip);
        x.tr = null;
        if (spinRest > 0.55 || flipRest > 0.7) { sturz(x, spinRest > 0.55 ? 'Nicht rumgekommen' : 'Flip nicht fertig'); return; }
        const teile = []; let basis = 0;
        const n180 = Math.round(Math.abs(t.spinZiel) / Math.PI), flips = Math.round(t.flipZiel / (Math.PI * 2));
        if (flips) { teile.push((flips === 2 ? 'Doppel-' : flips > 2 ? flips + 'fach-' : '') + A.flipName); basis += flips * 220 * (flips > 1 ? 1.3 : 1); }
        if (n180) { teile.push(String(n180 * 180)); basis += [0, 100, 250, 450, 700, 1000, 1400, 1800][Math.min(7, n180)]; }
        if (t.grabT > 0.15) { teile.push(t.grabName); basis += 60 + t.grabT * 140; }
        x.st.maxSpin = Math.max(x.st.maxSpin, n180 * 180); x.st.flips += flips;
        if (!teile.length) { if (x.airT > 0.8 && x.ich) { x.punkte += Math.round(x.airT * 30); } return; }
        basis += x.airT * 40;
        wertung(x, teile, basis, spinRest < 0.14 && flipRest < 0.2);
      }
      function grindEnde(x) { const g = x.grindLauf; x.grindLauf = null; if (!g || g.t < 0.3) return; x.st.grinds++; wertung(x, [A.grindName], 120 + g.t * 170, false); }

      // ---------- Physik eines Fahrers ----------
      const _a = new THREE.Vector3();
      function schritt(x, hh) {
        if (x.ziel) { x.v = Math.max(0, x.v - 4 * hh); x.s = Math.min(T.L - 4, x.s + x.v * hh); x.y = boden(T, x.s, x.d); x.luft = false; return; }
        mitte(T, x.s, _m); const kk = _m.k, bb = _m.b;
        const g0 = boden(T, x.s, x.d), amBoden = !x.luft && !x.grind;
        const sl = (boden(T, x.s + 1, x.d) - boden(T, x.s - 1, x.d)) / 2;
        let a = -9.81 * (x.grind ? sl * 0.8 : Math.max(-0.5, Math.min(0.5, (mitte(T, x.s + 1, _m).y - mitte(T, x.s - 1, _m).y) / 2))) - (amBoden ? A.mu * 9.81 : 0) - A.c * (x.tuck && amBoden ? 0.68 : 1) * x.v * x.v;
        if (x.boostT > 0) a += A.boostA * klemm((vMaxVon(x) - x.v) / 2.5, 0, 1);
        if (amBoden) a -= Math.abs(x.lenk) * A.carve;
        if (x.grind) a -= 0.6;
        if (x.sturzT > 0) a -= 2.0;
        x.v = Math.max(x.sturzT > 0 ? 1 : A.vMin * (zustand === 'rennen' ? 1 : 0), x.v + a * hh);
        // seitlich
        if (x.grind) { x.vd = 0; x.d += (x.grind.d - x.d) * Math.min(1, hh * 12); }
        else if (amBoden && x.sturzT <= 0) { const ziel = x.lenk * A.lat * (0.55 + 0.45 * Math.min(1, x.v / A.vDesign)) * (x.tuck ? 0.65 : 1); x.vd += (ziel - x.vd) * Math.min(1, hh * 5); x.vd += (kk * x.v * x.v - 9.81 * bb) * hh * A.drift; }
        else if (!amBoden) x.vd += x.lenk * A.lat * 0.35 * hh;
        x.d += x.vd * hh; x.s += x.v * hh;
        // Banden
        const rand = W - 0.35;
        if (Math.abs(x.d) > rand) { const sg = Math.sign(x.d); x.d = sg * rand; if (x.vd * sg > 0) { const hart = Math.abs(x.vd); x.vd = -x.vd * 0.3; if (x.bandeT <= 0) { x.v *= hart > 3.5 ? 0.82 : 0.93; x.bandeT = 0.6; if (x.ich) { msg('Bande!', '#ffb0bb', 0.7); vib(12); ton('rn_land'); } } } }
        // Höhe
        if (x.grind) {
          const r = x.grind; x.y = boden(T, x.s, r.d) + r.hy; x.vy = 0;
          const g = x.grindLauf; g.t += hh; x.bal += (g.drift + x.bal * 1.4) * hh - x.lenk * 2.4 * hh;
          if (x.ich && Math.random() < hh * 8) ton('rn_grind');
          if (Math.abs(x.bal) > 1) { x.grind = null; x.luft = true; x.vy = 0.5; x.tr = null; x.v *= 0.75; if (x.ich) msg('Abgerutscht!', '#ffb0bb', 1); x.grindLauf = null; }
          else if (x.s > r.s1) { x.grind = null; x.vy = 1.2; abheben(x); x.tr = null; grindEnde(x); }
          return;
        }
        x.vy -= 9.81 * hh; x.y += x.vy * hh;
        const gn = boden(T, x.s, x.d);
        if (x.y <= gn) {
          if (x.luft) landen(x);
          x.y = gn; const d1 = (gn - boden(T, x.s - 0.08, x.d)) / 0.08; x.vy = x.v * d1 + x.vd * bb; x.luft = false; x.airT = 0;
        } else if (x.y > gn + 0.14 && !x.luft) abheben(x);
        if (x.luft) {
          x.airT += hh;
          // Geländer: von oben drauf
          if (x.vy < 0 && x.sturzT <= 0) for (const r of T.rails) {
            if (x.s < r.s0 || x.s > r.s1 || Math.abs(x.d - r.d) > 0.5) continue;
            const ry = boden(T, x.s, r.d) + r.hy;
            if (x.y <= ry + 0.12 && x.y - x.vy * hh >= ry - 0.05) {
              if (x.tr && (Math.abs(x.tr.spinZiel - x.tr.spin) > 0.5 || Math.abs(x.tr.flipZiel - x.tr.flip) > 0.7)) { sturz(x, 'Schief aufs Geländer'); break; }
              if (x.tr) { const t = x.tr; x.luft = false; x.tr = null; if (t.spinZiel || t.flipZiel || t.grabT > 0.15) { x.tr = t; landen(x); } }
              x.grind = r; x.luft = false; x.y = ry; x.vy = 0; x.bal = 0; x.grindLauf = { t: 0, drift: (Math.random() - 0.5) * 1.2 }; if (x.ich) { msg(A.grindName + '!', '#cfe8ff', 0.9); vib(8); }
              break;
            }
          }
        }
        // Hindernisse
        if (x.sturzT <= 0) for (const o of T.hind) if (Math.abs(o.s - x.s) < o.r + 0.4 && Math.abs(o.d - x.d) < o.r + 0.32 && x.y - boden(T, o.s, o.d) < o.h) { sturz(x, art === 'skate' ? 'Hütchen erwischt' : 'Gegen den Felsen'); break; }
      }
      function trickTick(x, dt) {
        const t = x.tr; if (!t) return;
        const w = A.spinW * Math.PI * (x.ich ? 1 : 0.95);
        t.spin += klemm(t.spinZiel - t.spin, -w * dt, w * dt);
        const fw = Math.PI * 2 / A.flipT; t.flip = Math.min(t.flipZiel, t.flip + fw * dt);
        if ((x.ich && ein.grab) || (!x.ich && x.ki.grab > 0)) t.grabT += dt;
      }
      // ---------- KI ----------
      function kiTick(x, dt) {
        if (x.ziel) { x.lenk = 0; return; }
        // Spur: innen in die nächste Kurve, Schanzen anfahren, Hindernissen ausweichen
        mitte(T, x.s + 18, _m); let ziel = klemm(-_m.k * 220, -W * 0.55, W * 0.55);
        const k = T.kickers.find((q) => q.s0 > x.s - 2 && q.s0 < x.s + 40); if (k) ziel = (k.d0 + k.d1) / 2 + (x.i - 2) * 0.4;
        for (const o of T.hind) if (o.s > x.s && o.s < x.s + 22 && Math.abs(o.d - ziel) < 1.4) ziel = o.d + (o.d > 0 ? -1.9 : 1.9);
        for (const y of R) if (y !== x && Math.abs(y.s - x.s) < 2.5 && Math.abs(y.d - x.d) < 0.9) ziel += x.d > y.d ? 0.8 : -0.8;
        x.ki.lane += (ziel - x.ki.lane) * Math.min(1, dt * 1.5);
        x.lenk = klemm((x.ki.lane - x.d) * 0.7 - x.vd * 0.25, -1, 1);
        x.tuck = Math.abs(_m.k) < 0.006 && !x.luft;
        // Gummiband: nicht zu weit weg vom Spieler
        const ab = x.s - ich.s; x.extra = ab > 35 ? -0.7 : ab < -35 ? 0.9 * x.k : 0;
        if (zustand === 'rennen' && !x.luft && x.sturzT <= 0) { const dv = ((x.k - 1) * (art === 'skate' ? 0.6 : 1.2) + x.extra) * dt; if (dv < 0 || x.v < A.vMax * 0.96) x.v += dv; }
        // Sprung am Schanzenende, Tricks je nach Flugzeit
        if (k && !x.luft && x.s > k.s0 + k.len * 0.8 && x.s < k.s0 + k.len && x.d > k.d0 && x.d < k.d1 && x.ki.sprungS !== k.s0) { x.ki.sprungS = k.s0; x.ladend = false; x.laden = 0.6; springen(x); }
        if (x.luft && x.tr && !x.ki.getan && x.airT > 0.12) {
          x.ki.getan = true;
          const gn = boden(T, x.s + x.v * 0.5, x.d), dz = Math.max(0, x.y - gn), tAir = (x.vy + Math.sqrt(Math.max(0, x.vy * x.vy + 2 * 9.81 * dz))) / 9.81;
          const geht = Math.floor((tAir - 0.25) * A.spinW * x.k * 0.85);   // halbe Drehungen, die sicher gehen
          if (geht >= 1) { const n = Math.min(geht, 1 + Math.floor(Math.random() * geht)); x.tr.spinZiel = n * Math.PI * (Math.random() < 0.5 ? 1 : -1); if (Math.random() > 0.9 * Math.min(1.1, x.k)) x.tr.spinZiel += Math.sign(x.tr.spinZiel) * Math.PI; }
          if (tAir > A.flipT + 0.4 && Math.random() < 0.4) x.tr.flipZiel = Math.PI * 2;
          x.ki.grab = Math.random() < 0.6 ? tAir * 0.6 : 0;
        }
        if (x.ki.grab > 0) x.ki.grab -= dt;
        if (x.boost > 0.5 && Math.random() < dt * 0.4) boosten(x);
      }
      // ---------- Darstellung ----------
      const _F = new THREE.Vector3(), _U = new THREE.Vector3(), _X = new THREE.Vector3(), _M = new THREE.Matrix4(), _qr = new THREE.Quaternion(), _z = new THREE.Vector3(0, 0, 1), _y = new THREE.Vector3(0, 1, 0);
      function zeichne(x, dt) {
        mitte(T, x.s, _m);
        const fx = Math.sin(_m.psi), fz = Math.cos(_m.psi);
        weltPunkt(T, x.s, x.d, x.y, x.wurzel.position);
        const sl = x.luft ? klemm(x.vy / Math.max(4, x.v), -0.6, 0.6) * 0.5 : (boden(T, x.s + 0.4, x.d) - boden(T, x.s - 0.4, x.d)) / 0.8;
        const yaw = Math.atan2(x.vd, Math.max(2, x.v)) * 0.8;
        _F.set(fx, sl, fz).normalize(); _F.applyAxisAngle(_y, -yaw); _X.crossVectors(_y, _F).normalize(); _U.crossVectors(_F, _X).normalize();
        _M.makeBasis(_X, _U, _F); x.wurzel.quaternion.setFromRotationMatrix(_M);
        x.lean += ((x.luft ? 0 : -x.lenk * 0.32 - _m.b * 0.8) - x.lean) * Math.min(1, dt * 6);
        x.wurzel.quaternion.multiply(_qr.setFromAxisAngle(_z, x.lean));
        // Tricks: Drehung um die Hochachse, Flip (Skate: das Brett um die Längsachse; Snowboard: Salto)
        const t = x.tr; let spin = t ? t.spin : 0, flip = t ? t.flip : 0;
        if (x.sturzT > 0) { const u = 1 - x.sturzT / 1.3; spin = 0; flip = 0; x.pivot.rotation.set(0, 0, Math.sin(u * Math.PI) * 1.2 * (x.i % 2 ? 1 : -1)); x.pivot.position.y = 0.9 - Math.sin(u * Math.PI) * 0.4; }
        else { x.pivot.rotation.order = 'YXZ'; x.pivot.rotation.set(art === 'snow' ? flip : 0, spin, 0); x.pivot.position.y = 0.9; }
        x.brett.rotation.z = art === 'skate' ? flip : 0;
        const hocke = x.ladend ? 0.14 * Math.min(1, x.laden) + 0.04 : x.tuck && !x.luft ? 0.12 : x.luft ? 0.08 : 0;
        if (x.fig) {
          x.fig.group.position.y = -0.9 + (art === 'skate' ? 0.12 : 0.06) - hocke;
          const H = x.fig.hand, grab = (x.ich ? ein.grab : x.ki.grab > 0) && x.luft && x.fig.armOk;
          if (H) {
            if (grab) { x.brett.localToWorld(_a.set(0.12, 0.1, 0.18)); H.R.w = 1; H.R.ziel = (H.R.ziel || new THREE.Vector3()).copy(_a); H.R.faust = 1; H.R.pol = (H.R.pol || new THREE.Vector3()).set(0, -1, 0); }
            else if (H.R.w) H.R.w = Math.max(0, H.R.w - dt * 6);
          }
        }
      }
      // ---------- Kamera ----------
      const camP = new THREE.Vector3(), camZ = new THREE.Vector3(), _cz = new THREE.Vector3();
      let schuettel = 0;
      function kamera(dt, sofort = false) {
        const x = ich; mitte(T, x.s, _m); const fx = Math.sin(_m.psi), fz = Math.cos(_m.psi);
        const ab = 5.4 + Math.min(3, x.v * 0.1), hoch = 2.3 + Math.min(1.6, x.v * 0.05) + (x.luft ? 0.6 : 0);
        weltPunkt(T, x.s - ab, x.d * 0.75, 0, camP); camP.y = Math.max(boden(T, x.s - ab, x.d * 0.75), x.y - 1.2) + O.y + hoch;
        weltPunkt(T, x.s + 7, x.d * 0.6, 0, _cz); _cz.y = x.y + O.y + 0.6;
        if (zustand === 'ende' || x.ziel) { const w = Math.PI + Math.sin(uhr * 0.35) * 0.9, r = 5.5; camP.set(x.wurzel.position.x + (Math.sin(_m.psi + w)) * r, x.wurzel.position.y + 2.4, x.wurzel.position.z + Math.cos(_m.psi + w) * r); _cz.copy(x.wurzel.position); _cz.y += 1; }
        if (sofort) { camera.position.copy(camP); camZ.copy(_cz); }
        else { camera.position.lerp(camP, Math.min(1, dt * 5)); camZ.lerp(_cz, Math.min(1, dt * 7)); }
        if (schuettel > 0) { schuettel -= dt; camera.position.y += (Math.random() - 0.5) * schuettel * 0.35; camera.position.x += (Math.random() - 0.5) * schuettel * 0.25; camera.position.z += (Math.random() - 0.5) * schuettel * 0.25; }
        camera.lookAt(camZ);
        const ziel = (camera.userData.baseFov || fov0) + Math.min(20, x.v * (art === 'snow' ? 0.55 : 0.8)) + (x.boostT > 0 ? 6 : 0) + (flowT > 0 ? 4 : 0) - (zeitT > 0 ? 12 : 0);
        camera.fov += (ziel - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix();
        void fx; void fz;
      }
      // ---------- Ablauf ----------
      let zustand = 'intro', uhr = 0, zeit = 0, count = 3.99, introT = titel ? 3 : 2.2, endeT = 0, ergebnis = null;
      kamera(0, true);
      msg(titel || (A.name + (allein ? ' · Trick-Lauf' : ' · Rennen gegen ' + (R.length - 1))), '#fff', titel ? 3 : 2.2);
      const fmt = (t) => { const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); };
      function platzierung() { return [...R].sort((a, b) => (a.ziel && b.ziel ? a.ziel.zeit - b.ziel.zeit : a.ziel ? -1 : b.ziel ? 1 : b.s - a.s)); }
      function zielEinlauf(x) {
        x.ziel = { zeit, platz: R.filter((y) => y.ziel).length + 1 }; x.fertigEcht = true;
        if (x.fig && x.fig.spiele) x.fig.spiele(x.ziel.platz === 1 ? 'Jubeln' : 'Idle', { einmal: x.ziel.platz === 1 });
        if (x.ich) {
          ton('melodie2'); ton('rn_jubel'); vib(30);
          msg(allein ? 'Ziel! ' + ich.punkte + ' Punkte' : x.ziel.platz === 1 ? '🏆 Platz 1!' : 'Ziel – Platz ' + x.ziel.platz, '#ffd166', 3);
          endeT = 3.2;
        }
      }
      // Klassen-Bestenliste (erfundene Bestwerte der Mitspielenden + dein Lauf)
      function rangliste() {
        if (!rivalen.length || titel) return '';
        const zeile = rivalen.map((q) => ({ name: q.name, wert: allein ? q.punkte : q.zeit, ich: false }));
        zeile.push({ name: ich.name, wert: allein ? ich.punkte : ich.ziel.zeit, ich: true });
        zeile.sort((a, b) => (allein ? b.wert - a.wert : a.wert - b.wert));
        const rang = zeile.findIndex((q) => q.ich) + 1, zeigen = zeile.slice(0, 5); if (rang > 5) zeigen.push(zeile[rang - 1]);
        return '<div class="b5-tabs rn-rang"><table><caption>🏅 Bestenliste der Klasse · ' + A.name + '</caption>' + zeigen.map((q) => '<tr' + (q.ich ? ' class="ich"' : '') + '><td>' + (zeile.indexOf(q) + 1) + '.</td><td>' + q.name + '</td><td>' + (allein ? q.wert : fmt(q.wert)) + '</td></tr>').join('') + '</table></div>';
      }
      function zeigeEnde() {
        zustand = 'ende';
        // wer noch fährt: Zeit hochrechnen
        for (const x of R) if (!x.ziel) x.ziel = { zeit: zeit + (T.ziel - x.s) / Math.max(4, x.v), platz: 0 };
        const liste = [...R].sort((a, b) => a.ziel.zeit - b.ziel.zeit); liste.forEach((x, i) => { x.ziel.platz = i + 1; });
        const medaille = (p) => { const m = A.medaillen; return p >= m[2] ? '🥇 Gold' : p >= m[1] ? '🥈 Silber' : p >= m[0] ? '🥉 Bronze' : ''; };
        const zeile = (x) => '<tr' + (x.ich ? ' class="ich"' : '') + '><td>' + x.ziel.platz + '.</td><td>' + x.name + '</td><td>' + fmt(x.ziel.zeit) + '</td><td>' + x.punkte + '</td></tr>';
        const el = $('ende'); el.hidden = false;
        el.innerHTML = '<h2>' + (allein ? (medaille(ich.punkte) || (titel ? ich.name : 'Trick-Lauf')) : ich.ziel.platz === 1 ? '🏆 Sieg!' : 'Platz ' + ich.ziel.platz) + '</h2>' +
          '<div class="b5-tabs"><table><caption>' + A.name + '</caption><tr><th>Platz</th><th>Name</th><th>Zeit</th><th>Trickpunkte</th></tr>' + liste.map(zeile).join('') + '</table></div>' +
          rangliste() +
          (sterne.length ? '<p class="rn-sterne">' + sterne.map((q) => (q.schon || sterneNeu.includes(q.i) ? '⭐' : '☆')).join('') + ' <small>' + (sterneSchon.length + sterneNeu.length) + '/' + sterne.length + ' Sterne' + (sterneNeu.length ? ' · ' + sterneNeu.length + ' neu!' : '') + '</small></p>' : '') +
          '<p class="b5-mvp">' + (allein ? 'Bronze ' + A.medaillen[0] + ' · Silber ' + A.medaillen[1] + ' · Gold ' + A.medaillen[2] : 'Tricks füllen den Boost – wer mehr springt, fährt schneller.') + '</p>' +
          '<button type="button" class="b5-ok hud-interactive" data-k="fertig">Weiter</button>';
        el.querySelector('[data-k="fertig"]').onclick = () => beenden();
        ergebnis = { art, modus, platz: ich.ziel.platz, zeit: ich.ziel.zeit, punkte: ich.punkte, medaille: allein ? (ich.punkte >= A.medaillen[2] ? 3 : ich.punkte >= A.medaillen[1] ? 2 : ich.punkte >= A.medaillen[0] ? 1 : 0) : 0, von: R.length, st: ich.st, sterne: sterneNeu, spur: allein && ich.fertigEcht ? spur.concat([[Math.round(T.ziel * 10) / 10, Math.round(ich.d * 100) / 100, Math.round(ich.y * 100) / 100]]) : null };
      }
      function beenden() {
        if (!lauf) return;
        lauf = null;
        document.removeEventListener('keydown', runter, true); document.removeEventListener('keyup', hoch, true);
        hud.remove(); root.classList.remove('sb-modus');
        beat.stop(); fx.weg(); if (geistObj) { scene.remove(geistObj); freigeben(geistObj); } for (const st of sterne) scene.remove(st.m); if (mb) mb.gain.setTargetAtTime(mb0, audio.context.currentTime, 0.5);
        for (const x of R) {
          if (x.fig) { if (x.fig.hand) { x.fig.hand.R.w = 0; x.fig.hand.L.w = 0; } x.pivot.remove(x.fig.group); x.fig.group.position.set(0, 0, 0); x.fig.group.rotation.set(0, 0, 0); if (x.ich) scene.add(x.fig.group); }
          scene.remove(x.wurzel); freigeben(x.wurzel);   // Brett-Geometrien/Materialien gehören nur zu diesem Lauf
        }
        G.visible = false;
        if (scene.fog && nebel0) { scene.fog.near = nebel0.near; scene.fog.far = nebel0.far; }
        camera.fov = camera.userData.baseFov || fov0; camera.far = far0; camera.updateProjectionMatrix();
        steuerung.fremd = false; steuerung.kameraAus = false; steuerung.frei = true; steuerung.teleport(p0.x, p0.z, yaw0);
        if (steuerung.figur && steuerung.figur.spiele) steuerung.figur.spiele('Idle');
        fertig(ergebnis || { art, modus, abbruch: true, sterne: sterneNeu });
      }
      function tick(dtEcht) {
        dtEcht = Math.min(dtEcht, 0.05);
        if (zeitT > 0) { zeitT -= dtEcht; zeitF += (0.35 - zeitF) * Math.min(1, dtEcht * 14); if (zeitT <= 0) hud.classList.remove('rn-zeitlupe'); } else zeitF += (1 - zeitF) * Math.min(1, dtEcht * 5);
        const dt = dtEcht * zeitF; uhr += dt;
        if (flowT > 0) { flowT -= dtEcht; ich.boost = 1; if (zustand === 'rennen' && !ich.ziel) ich.boostT = Math.max(ich.boostT, 0.15); if (flowT <= 0) { hud.classList.remove('rn-flow'); beat.setFlow(false); } }
        if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').textContent = ''; }
        if (trickT > 0) { trickT -= dt; if (trickT <= 0) $('trick').textContent = ''; }
        if (zustand === 'intro') { introT -= dt; if (introT <= 0) zustand = 'count'; }
        else if (zustand === 'count') {
          const alt = Math.ceil(count); count -= dt; const neu = Math.ceil(count);
          if (neu !== alt) { $('count').textContent = neu > 0 ? String(neu) : 'LOS!'; $('count').classList.remove('neu'); void $('count').offsetWidth; $('count').classList.add('neu'); ton(neu > 0 ? 'rn_piep' : 'rn_los'); }
          if (count <= 0) { zustand = 'rennen'; beat.setStufe(1); for (const x of R) x.v = A.vStart + (x.ich ? 0.4 : Math.random() * 0.4); setTimeout(() => { if ($('count')) $('count').textContent = ''; }, 700); }
        } else if (zustand === 'rennen') { zeit += dt; spurT += dt; if (spurT >= SPUR_DT && !ich.ziel) { spurT -= SPUR_DT; spur.push([Math.round(ich.s * 10) / 10, Math.round(ich.d * 100) / 100, Math.round(ich.y * 100) / 100]); } }
        // Eingabe des Spielers
        const tx = (ein.tasten.KeyD || ein.tasten.ArrowRight ? 1 : 0) - (ein.tasten.KeyA || ein.tasten.ArrowLeft ? 1 : 0), ty = (ein.tasten.KeyW || ein.tasten.ArrowUp ? 1 : 0) - (ein.tasten.KeyS || ein.tasten.ArrowDown ? 1 : 0);
        ich.lenk = klemm(ein.joy ? ein.x * 1.15 : tx, -1, 1); ich.tuck = (ein.joy ? ein.y < -0.45 : ty < 0) && zustand === 'rennen';
        if (ich.ladend) ich.laden = Math.min(1, ich.laden + dt / 0.6);
        if (zustand === 'rennen' || zustand === 'ende' || ich.ziel) {
          for (const x of R) {
            if (!x.ich) kiTick(x, dt);
            if (x.sturzT > 0) x.sturzT -= dt;
            if (x.boostT > 0) x.boostT -= dt;
            if (x.comboT > 0 && !x.luft && !x.grind) { x.comboT -= dt; if (x.comboT <= 0) { x.combo = 0; if (x.ich) $('combo').textContent = ''; } }
            if (x.bandeT > 0) x.bandeT -= dt;
            const n = Math.ceil(dt / 0.01), hh = dt / n; for (let i = 0; i < n; i++) schritt(x, hh);
            trickTick(x, dt);
            partikel(x, dt);
            if (!x.ziel && x.s >= T.ziel) zielEinlauf(x);
          }
          // Rempeln
          for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i], b = R[j]; if (Math.abs(a.s - b.s) < 0.9 && Math.abs(a.d - b.d) < 0.55 && !a.luft && !b.luft) { const sg = a.d > b.d ? 1 : -1; a.vd += sg * 1.4; b.vd -= sg * 1.4; } }
        }
        for (const x of R) zeichne(x, dt);
        geistTick(); tippTick(); sterneTick(dtEcht);
        fx.update(dt, camera, leinwand ? leinwand.height : 800);
        if (zustand === 'rennen' && ich.s > T.ziel * 0.72) beat.setStufe(2);
        if (endeT > 0) { endeT -= dt; if (endeT <= 0 && zustand !== 'ende') zeigeEnde(); }
        kamera(dtEcht);
        // Anzeige
        if (zustand !== 'ende') {
          const pl = platzierung(); $('platz').textContent = pl.indexOf(ich) + 1;
          $('zeit').textContent = fmt(zeit); $('kmh').textContent = Math.round(ich.v * 3.6); $('punkte').textContent = ich.punkte;
          $('boost').style.height = Math.round(ich.boost * 100) + '%'; hud.classList.toggle('rn-voll', ich.boost >= 0.34); hud.classList.toggle('rn-boostan', ich.boostT > 0);
          R.forEach((x, i) => { punkte[i].style.left = (klemm(x.s / T.ziel, 0, 1) * 100).toFixed(1) + '%'; });
          const sp = ich.boostT > 0 || flowT > 0 ? 1 : klemm((ich.v - A.vMax * 0.72) / (A.vMax * 0.3), 0, 1) * 0.55; $('speed').style.opacity = sp.toFixed(2);
          const bal = $('bal'); if (ich.grind) { bal.hidden = false; $('balz').style.left = (50 + ich.bal * 45).toFixed(0) + '%'; } else if (!bal.hidden) bal.hidden = true;
        }
      }
      lauf = { tick, R, T, ich, beenden, sterne, get zustand() { return zustand; }, springen: () => springen(ich), boden: (s, d) => boden(T, s, d), knopf, ein, zeigeEnde };
    });
  }
  return { spiel, tick: (dt) => { if (lauf) lauf.tick(dt); }, aktiv: () => !!lauf, get lauf() { return lauf; }, ARTEN, bauStrecke, DESIGNS, designVorschau };
}
