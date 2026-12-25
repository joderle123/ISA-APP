// 🏗️ Unser Hof (25.12.2026): Was man im Unterricht schafft, verändert den Schulhof. Mit Jetons (nur fürs Lernen) baut man Dinge,
// die man wirklich benutzen kann: Riesenball, Tanzfläche, Trampoline, Parkour, Seilbahn, Feuerwerk. Gebautes bleibt für immer,
// Preise stehen offen da, nichts ist zufällig oder auf Zeit. Die Geräte selbst geben nie Jetons.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { wucht } from './wucht.js';
import { createRennBeat } from './rennfx.js';
import { createBeatSpieler, hofBeat } from './beat.js';

export const HOFBAU = [
  { id: 'ball', sy: '🏐', name: 'Riesenball', preis: 4, text: 'So groß wie du. Dagegenlaufen oder draufspringen.', ort: { x: 2.6, z: 15.6, yaw: 0 }, blick: { x: 2.6, z: 19 }, tipp: 'Lauf dagegen. Wer in der Nähe steht, schießt ihn zurück.' },
  { id: 'tanz', sy: '💃', name: 'Tanzfläche', preis: 10, text: 'Leuchtet unter deinen Füßen. Mit Musik kommen andere dazu.', ort: { x: -29.5, z: 27, yaw: Math.PI }, blick: { x: -29.5, z: 22.4 }, tipp: 'Stell dich drauf. Musik an und aus: am Pult.' },
  { id: 'tramp', sy: '🤸', name: 'Trampoline', preis: 14, text: 'Bei der Landung drücken: höher. In der Luft drücken: Salto.', ort: { x: -39, z: 27.4, yaw: 0 }, blick: { x: -39, z: 31 }, tipp: 'Spring drauf. Drück genau bei der Landung, dann geht es höher.' },
  { id: 'parkour', sy: '🏃', name: 'Parkour', preis: 18, text: 'Sieben Hindernisse bis auf den Turm. Die Uhr läuft mit.', ort: { x: 43.2, z: 32.4, yaw: Math.PI }, blick: { x: 43.2, z: 24 }, tipp: 'Die Uhr startet auf dem ersten Klotz. Weite Lücken: doppelt springen.' },
  { id: 'seil', sy: '🚡', name: 'Seilbahn', preis: 10, braucht: 'parkour', text: 'Vom Parkour-Turm über den Hof zurück zum Start.', ort: { x: 43.2, z: 32.4, yaw: Math.PI }, blick: { x: 44.4, z: 20 }, tipp: 'Oben auf dem Turm an den gelben Griff gehen.' },
  { id: 'feuer', sy: '🎆', name: 'Feuerwerk', preis: 12, text: 'Ein Knopf, zehn Sekunden Himmel. Am schönsten am Abend.', ort: { x: 19.5, z: 27, yaw: 0 }, blick: { x: 19.5, z: 31.2 }, tipp: 'Knopf drücken und nach oben schauen. Tippe auf die Uhr für den Abend.' },
];
export const TAFEL = { x: 5.2, z: 6.6, rot: -0.5 };
const PADS = [{ x: -41.3, z: 30.2, r: 1.5 }, { x: -37.2, z: 30.2, r: 1.5 }, { x: -39.2, z: 33.7, r: 1.7 }], PAD_Y = 0.62;
export const KLOETZE = [   // Mitte x, z, Breite, Tiefe, Höhe
  [43.2, 29.6, 1.9, 1.7, 0.6], [42.4, 26.9, 1.6, 1.5, 1.15], [42.6, 23.7, 0.5, 3, 1.4], [43.5, 20.5, 1.5, 1.4, 1.95], [42.4, 18.2, 0.85, 0.85, 2.25], [43.5, 16.1, 0.85, 0.85, 2.55], [43.3, 12, 3, 3.2, 3.1]];
const TURM = KLOETZE[6], SEIL = { a: new THREE.Vector3(45.0, 5.45, 11.2), b: new THREE.Vector3(45.0, 2.3, 31.2) };
export const MEDAILLE = [[8, '🥇', 'Gold'], [12, '🥈', 'Silber'], [1e9, '🥉', 'Bronze']];
const TANZ = { x0: -32.5, z0: 19.4, n: 6 }, TON = [0, 3, 5, 7, 10, 12, 15, 17];
const zeitText = (t) => t.toFixed(1).replace('.', ',') + ' s';

export function createHofbau({ laternen = () => null, scene, steuerung, ui, input, audio, ton, vib, zustand, sichern, welt, statisten, blase, zumBrett, raumFrei, onBau = () => {} }) {
  const stand = () => { const S = zustand(); if (!S) return null; return (S.merke.hofbau = S.merke.hofbau || []); };
  const hat = (id) => { const l = stand(); return !!l && l.includes(id); };
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), teile = {};
  const _c = new THREE.Color(), _v = new THREE.Vector3();
  // Sammler: viele Formen mit Farbe → ein Netz je Bauwerk (wenig Zeichenaufwand)
  function sammler() {
    const l = [];
    const add = (g, farbe, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
      g = g.index ? g.toNonIndexed() : g; for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
      g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z));
      _c.set(farbe); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([_c.r, _c.g, _c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); l.push(g);
    };
    return { add, box: (f, x, y, z, b, h, t, ry = 0) => add(new THREE.BoxGeometry(b, h, t), f, x, y, z, 0, ry), stab: (f, x, y, z, r, h, rx = 0, rz = 0, n = 12) => add(new THREE.CylinderGeometry(r, r, h, n), f, x, y, z, rx, 0, rz),
      netz: () => { const m = new THREE.Mesh(mergeGeometries(l), mat); m.castShadow = m.receiveShadow = true; return m; } };
  }
  const schild = (zeilen, b, h, { bg = '#22304e', px = 512 } = {}) => {
    const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * h / b); const g = cv.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height); g.strokeStyle = '#ffd166'; g.lineWidth = px / 40; g.strokeRect(px / 80, px / 80, cv.width - px / 40, cv.height - px / 40);
    g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [t, y, gr, f] of zeilen) { g.fillStyle = f || '#fff'; g.font = '900 ' + Math.round(px * gr) + 'px Nunito, system-ui, sans-serif'; g.fillText(t, cv.width / 2, cv.height * y, cv.width * 0.9); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshLambertMaterial({ map: t }));
  };
  const kasten = (x, z, b, t, h) => { const k = { x0: x - b / 2, x1: x + b / 2, z0: z - t / 2, z1: z + t / 2, y0: 0, y1: h }; steuerung.extraBoxen.push(k); return k; };

  // ---------- Bautafel am Eingang: hier plant man ----------
  { const g = new THREE.Group(); g.position.set(TAFEL.x, 0, TAFEL.z); g.rotation.y = TAFEL.rot; const s = sammler();
    for (const x of [-0.85, 0.85]) s.box('#8a5a3a', x, 1, 0, 0.1, 2, 0.1); s.box('#6b4630', 0, 1.35, -0.03, 1.9, 1.24, 0.06); for (const x of [-0.85, 0.85]) s.box('#ffd166', x, 2.03, 0, 0.14, 0.06, 0.14); g.add(s.netz());
    const t = schild([['UNSER HOF', 0.2, 0.13, '#ffd166'], ['🏐  💃  🤸', 0.47, 0.13], ['🏃  🚡  🎆', 0.72, 0.13], ['Lernen · Jetons · bauen', 0.91, 0.06, '#bcd0f2']], 1.78, 1.12); t.position.set(0, 1.35, 0.012); g.add(t); scene.add(g);
    kasten(TAFEL.x, TAFEL.z, 1.7, 0.9, 1.95); }

  // ---------- Leute herbeirufen: laufen zum Ziel, machen dort etwas, gehen danach zurück ----------
  const HOFLEUTE = () => statisten.filter((x) => !x.weg && !x.parkt && !x.hof && !x.d.ballrunde && !x.d.skate && !x.d.eis && !(x.d.steht && x.d.steht[3] === 'sitzt') && x.p.z > 1 && x.p.z < 39 && Math.abs(x.p.x) < 45);
  const naechste = (x, z, n, weit = 40) => HOFLEUTE().map((q) => [Math.hypot(q.p.x - x, q.p.z - z), q]).filter(([d]) => d < weit).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, q]) => q);
  function ruf(q, x, z, tut, yaw = 0) { q.hof = { x, z, tut, yaw, da: false, t: Math.random() * 3 }; if (q.f.pose) q.f.pose(null); }
  const entlassen = (tut) => { for (const q of statisten) if (q.hof && q.hof.tut === tut) { if (q.d.steht) q.hof = { x: q.d.steht[0], z: q.d.steht[1], tut: 'zurueck', yaw: q.d.steht[2], da: false, t: 0 }; else { q.hof = null; q.f.spiele('Walk', { tempo: q.d.tempo / 1.4 }); } q.p.y = 0; } };
  function mensch(q, dt) {   // true = hier bewegt
    const h = q.hof; if (!h) return false; const g = q.f.group;
    if (!h.da) {
      const dx = h.x - q.p.x, dz = h.z - q.p.z, d = Math.hypot(dx, dz);
      if (d < 0.25) { h.da = true; h.t = 0;
        if (h.tut === 'zurueck') { const art = q.d.steht[3]; q.hof = null; g.rotation.y = h.yaw; if (art === 'handy') { q.f.spiele('Idle_Neutral'); if (q.f.pose) q.f.pose('handy', 1e6); } else q.f.spiele(art === 'redet' ? 'Interact' : 'Idle', { tempo: 0.35 }); return true; }
        q.f.spiele(h.tut === 'tanz' ? 'Tanzen' : h.tut === 'huepf' ? 'Run' : 'Idle'); }
      else { const v = 2.6; q.p.x += dx / d * v * dt; q.p.z += dz / d * v * dt; const [nx, nz] = steuerung.loese(q.p.x, q.p.z); q.p.x += (nx - q.p.x) * 0.6; q.p.z += (nz - q.p.z) * 0.6; h.t += dt; if (h.t > 25) { q.p.x = h.x; q.p.z = h.z; }
        q.f.spiele('Run', { tempo: 0.7 }); let dy = Math.atan2(dx, dz) - g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); g.rotation.y += dy * Math.min(1, dt * 7); }
    } else { h.t += dt;
      if (h.tut === 'huepf') { const T = 1.25, u = (h.t % T) / T; q.p.y = PAD_Y + 4 * 1.9 * u * (1 - u); if (u < (h.u || 0)) padStoss(h.pad, 6); h.u = u; if (q.f.standbild) q.f.standbild('Run', 0.34); g.rotation.y += dt * 1.2; }
      else { let dy = h.yaw - g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); g.rotation.y += dy * Math.min(1, dt * 5); } }
    g.position.copy(q.p); q.h.x = q.p.x; q.h.z = q.p.z; return true;
  }

  // ---------- 🏐 Riesenball ----------
  const BR = 0.95; let ball = null;
  function bauBall() {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d'), F = ['#ff5d73', '#ffffff', '#3fa7ff', '#ffffff', '#ffd23f', '#ffffff', '#35c98f', '#ffffff'];
    F.forEach((f, i) => { g.fillStyle = f; g.fillRect(i * 64, 0, 65, 256); }); g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 22); g.fillRect(0, 234, 512, 22);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.SphereGeometry(BR, 32, 22), new THREE.MeshLambertMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.12 })); m.castShadow = true;
    ball = { m, p: new THREE.Vector3(2.6, BR + 0.05, 19), v: new THREE.Vector3(), kick: 0, wer: 0 }; m.position.copy(ball.p); return m;
  }
  function ballTick(dt) {
    const b = ball, p = steuerung.pos, spielt = !steuerung.fremd && !steuerung.kameraAus && !steuerung.brett; if (Math.hypot(p.x - b.p.x, p.z - b.p.z) > 45 && b.v.lengthSq() < 0.01) return;
    b.kick = Math.max(0, b.kick - dt); b.wer = Math.max(0, b.wer - dt);
    const dx = b.p.x - p.x, dz = b.p.z - p.z, d = Math.hypot(dx, dz) || 1e-3, hoch = p.y - b.p.y;
    if (spielt && d < BR + 0.36 && hoch < BR * 0.55 && hoch > -2.4 && b.kick <= 0) {
      const t = Math.max(2.4, steuerung.tempo * (steuerung.sprung.luft ? 2 : 1.35)); const klemmt = Math.hypot(b.v.x, b.v.z) < 0.25 && b.stau > 0.3 ? 0.9 : 0; b.v.x = (dx - dz * klemmt) / d * t; b.v.z = (dz + dx * klemmt) / d * t; b.stau = (b.stau || 0) + 0.16; b.v.y = Math.max(b.v.y, steuerung.tempo > 3 ? 3.2 + steuerung.tempo * 0.35 : 0.6); b.kick = 0.16;
      if (steuerung.tempo > 2.6) { ton('feder'); vib(12); wucht.treffer(_v.set(p.x + dx / d * 0.5, 1, p.z + dz / d * 0.5), 0.3, { farbe: '#ffffff', n: 6, ton: false }); }
    }
    // Wer daneben steht, schießt ihn zurück
    if (b.wer <= 0 && b.v.lengthSq() > 1.5 && b.p.y < 2) for (const q of statisten) { if (q.weg || q.parkt || q.hof || q.d.skate || (q.d.steht && q.d.steht[3] === 'sitzt')) continue; const qx = b.p.x - q.p.x, qz = b.p.z - q.p.z; if (qx * qx + qz * qz > 1.9) continue;
      const zx = p.x - b.p.x, zz = p.z - b.p.z, w = Math.hypot(zx, zz) || 1, k = Math.min(9, 4 + w * 0.45); b.v.set(zx / w * k, 4.2, zz / w * k); b.wer = 1.2; b.kick = 0.1; ton('feder'); q.f.group.rotation.y = Math.atan2(zx, zz); blase(['😄', '⚽', '😎'][Math.floor(Math.random() * 3)], q.f.group);
      if (q.d.weg) { q.warte = 1.2; q.f.spiele('Kick_Right'); } else if (q.f.pose && !(q.d.steht && q.d.steht[3] === 'handy')) q.f.pose('sieger'); break; }
    b.v.y -= 9 * dt; b.p.addScaledVector(b.v, dt);
    if (b.p.y < BR + 0.05) { b.p.y = BR + 0.05; if (b.v.y < -1.6) { if (b.v.y < -3) ton('klack'); b.v.y *= -0.62; } else b.v.y = 0; const r = Math.max(0, 1 - dt * 0.55); b.v.x *= r; b.v.z *= r; }
    const [nx, nz] = steuerung.loese(b.p.x, b.p.z, Math.max(0, b.p.y - BR), BR); const ex = nx - b.p.x, ez = nz - b.p.z, e = Math.hypot(ex, ez);
    if (e > 1e-3) { const vn = (b.v.x * ex + b.v.z * ez) / e; if (vn < 0) { b.v.x -= 1.7 * vn * ex / e; b.v.z -= 1.7 * vn * ez / e; } b.p.x = nx; b.p.z = nz; }
    if (Math.abs(b.p.x) > 44) { b.p.x = Math.sign(b.p.x) * 44; b.v.x *= -0.7; } if (b.p.z < 2) { b.p.z = 2; b.v.z = Math.abs(b.v.z) * 0.7; } if (b.p.z > 38) { b.p.z = 38; b.v.z = -Math.abs(b.v.z) * 0.7; }
    const w = Math.hypot(b.v.x, b.v.z); if (w > 1) b.stau = 0; if (w > 0.01) b.m.rotateOnWorldAxis(_v.set(b.v.z / w, 0, -b.v.x / w), w * dt / BR); b.m.position.copy(b.p);
  }

  // ---------- 💃 Tanzfläche ----------
  let tanz = null;
  function bauTanz() {
    const g = new THREE.Group(), s = sammler(), N = TANZ.n, mx = TANZ.x0 + N / 2, mz = TANZ.z0 + N / 2;
    s.box('#1b2136', mx, 0.07, mz, N + 0.4, 0.14, N + 0.4);
    // Pult mit zwei Boxen und Bogen
    s.box('#2b3350', mx, 0.55, TANZ.z0 - 0.85, 1.9, 1.1, 0.7); s.box('#4a5580', mx, 1.12, TANZ.z0 - 0.85, 2.0, 0.06, 0.8); for (const x of [-0.5, 0.5]) { s.stab('#11151f', mx + x, 1.17, TANZ.z0 - 0.85, 0.26, 0.04, 0, 0, 24); s.stab('#ff5fc4', mx + x, 1.195, TANZ.z0 - 0.85, 0.09, 0.02); }
    for (const x of [-2.3, 2.3]) { s.box('#151a28', mx + x, 0.95, TANZ.z0 - 0.75, 0.9, 1.9, 0.7); for (const [y, r] of [[0.6, 0.32], [1.4, 0.2]]) { s.stab('#4a5580', mx + x, y, TANZ.z0 - 0.4, r, 0.04, Math.PI / 2, 0, 24); s.stab('#ffd23f', mx + x, y, TANZ.z0 - 0.38, r * 0.35, 0.05, Math.PI / 2, 0, 16); } }
    for (const x of [-3.15, 3.15]) s.stab('#8d97b8', mx + x, 1.9, TANZ.z0 - 0.3, 0.05, 3.8); s.stab('#8d97b8', mx, 3.8, TANZ.z0 - 0.3, 0.05, 6.3, 0, Math.PI / 2); g.add(s.netz());
    const fl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.94, 0.05, 0.94), new THREE.MeshBasicMaterial({ toneMapped: false }), N * N), M = new THREE.Matrix4();
    for (let i = 0; i < N * N; i++) { fl.setMatrixAt(i, M.makeTranslation(TANZ.x0 + 0.5 + i % N, 0.155, TANZ.z0 + 0.5 + Math.floor(i / N))); fl.setColorAt(i, _c.set('#2a3358')); } fl.frustumCulled = false; g.add(fl);
    const kugel = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 2), new THREE.MeshStandardMaterial({ color: '#dfe8ff', metalness: 0.9, roughness: 0.18, flatShading: true, emissive: '#8fa8ff', emissiveIntensity: 0.35 })); kugel.position.set(mx, 3.45, TANZ.z0 - 0.3); g.add(kugel);
    kasten(mx, TANZ.z0 - 0.85, 2, 0.8, 1.15); for (const x of [-2.3, 2.3]) kasten(mx + x, TANZ.z0 - 0.75, 0.9, 0.7, 1.9); steuerung.podeste.push({ x0: TANZ.x0 - 0.2, x1: TANZ.x0 + N + 0.2, z0: TANZ.z0 - 0.2, z1: TANZ.z0 + N + 0.2, y1: 0.18 });
    tanz = { fl, kugel, glut: new Float32Array(N * N), t: 0, an: false, beat: null, feld: -1, still: 0, mx, mz, rufT: 0, leer: 0 }; return g;
  }
  const FARBEN = ['#ff5fc4', '#38c6ff', '#ffd23f', '#5dfc9a', '#8f7bff', '#ff8a3d'];
  function musikAn(an) { const t = tanz; if (!t || t.an === an) return; t.an = an; t.t = 0; t.rufT = 0.8;
    if (an) { try { const eig = hofBeat(zustand()); t.bpm = eig ? eig.bpm : 112; t.eigen = !!eig; if (eig) ui.toast('<b>🎹 Das ist dein Beat</b><span>Mal sehen, wer mittanzt.</span>', 'ly-t-ent'); t.beat = eig ? createBeatSpieler(audio, eig) : createRennBeat(audio, { bpm: 112, grundtoene: [45, 41, 48, 43] }); t.beat.setStufe(2); t.beat.start(); } catch (e) { t.beat = null; } } else { if (t.beat) t.beat.stop(); t.beat = null; entlassen('tanz'); } }
  function tanzTick(dt) {
    const t = tanz, p = steuerung.pos, N = TANZ.n, d = Math.hypot(p.x - t.mx, p.z - t.mz); if (d > 45 && !t.an) return; t.t += dt; const S = 60 / (t.bpm || 112);
    if (t.an) { if (d > 30 || !raumFrei()) t.leer += dt; else t.leer = 0; if (t.leer > 4) { musikAn(false); return; } if (t.beat && t.beat.setLaut) t.beat.setLaut(0.3 * Math.max(0.05, 1 - d / 28));
      if (t.rufT > 0 && (t.rufT -= dt) <= 0) naechste(t.mx, t.mz, 4).forEach((q, i) => ruf(q, t.mx + [-1.7, 1.7, -1, 1.2][i], t.mz + [-1.4, -1.2, 1.6, 1.8][i], 'tanz', Math.random() * 6)); }
    const fx = Math.floor(p.x - TANZ.x0), fz = Math.floor(p.z - TANZ.z0), auf = fx >= 0 && fx < N && fz >= 0 && fz < N && p.y < 0.35 && !steuerung.fremd, feld = auf ? fz * N + fx : -1;
    if (feld !== t.feld) { t.feld = feld; if (feld >= 0) { t.glut[feld] = 1.6; if (steuerung.onTanzTon) steuerung.onTanzTon(TON[(fx + fz * 2) % TON.length]); } }
    // Wer auf der Fläche stehen bleibt, tanzt mit
    t.still = auf && t.an && steuerung.tempo < 0.2 && !steuerung.sprung.luft ? t.still + dt : 0; if (t.still > 0.7 && !(performance.now() < steuerung.emoteBis)) { steuerung.emote = 'Tanzen'; steuerung.emoteBis = performance.now() + 9000; steuerung.emoteVor = false; }
    if (!auf && steuerung.emote === 'Tanzen' && steuerung.tempo > 0.4) steuerung.emoteBis = 0;
    const takt = Math.floor(t.t / S), frisch = 1 - (t.t / S - takt);
    for (let i = 0; i < N * N; i++) { t.glut[i] = Math.max(0, t.glut[i] - dt * 1.7); const x = i % N, z = Math.floor(i / N), muster = t.an && ((x + z + takt) % 3 === 0 || (Math.abs(x - 2.5) + Math.abs(z - 2.5) | 0) === takt % 6); const k = Math.min(1, t.glut[i] + (muster ? 0.35 + 0.55 * frisch : 0));
      t.fl.setColorAt(i, _c.set(FARBEN[(x * 2 + z + (t.an ? takt >> 2 : 0)) % 6]).multiplyScalar(0.16 + 0.95 * k)); }
    t.fl.instanceColor.needsUpdate = true; t.kugel.rotation.y += dt * (t.an ? 1.6 : 0.25);
  }

  // ---------- 🤸 Trampoline ----------
  let tr = null;
  function bauTramp() {
    const g = new THREE.Group(), s = sammler(), FARBE = ['#3fa7ff', '#ff5d73', '#35c98f'];
    tr = { pads: [], serie: 0, best: 0, t: 0, ruf: 0 };
    PADS.forEach((q, i) => {
      s.add(new THREE.TorusGeometry(q.r + 0.12, 0.13, 10, 44), FARBE[i], q.x, PAD_Y, q.z, Math.PI / 2); s.add(new THREE.TorusGeometry(q.r + 0.26, 0.05, 8, 44), '#e9edf6', q.x, PAD_Y - 0.05, q.z, Math.PI / 2);
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; s.stab('#8d97b8', q.x + Math.cos(a) * (q.r + 0.2), PAD_Y / 2, q.z + Math.sin(a) * (q.r + 0.2), 0.045, PAD_Y); }
      s.box(FARBE[i], q.x, 0.15, q.z + (i === 2 ? 1 : -1) * (q.r + 0.62), 0.9, 0.3, 0.5);
      const geo = new THREE.CircleGeometry(q.r, 40, 0, Math.PI * 2); const ring = new THREE.RingGeometry(0.001, q.r, 40, 8); geo.dispose(); const m = new THREE.Mesh(ring, new THREE.MeshLambertMaterial({ color: '#27304a', side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(q.x, PAD_Y, q.z); m.receiveShadow = true; g.add(m);
      const ziel = new THREE.Mesh(new THREE.RingGeometry(q.r * 0.38, q.r * 0.46, 36), new THREE.MeshBasicMaterial({ color: FARBE[i] })); ziel.position.z = 0.012; m.add(ziel); m.userData.ziel = ziel;
      tr.pads.push({ q, m, y: 0, v: 0, alt: 1 }); steuerung.podeste.push({ x: q.x, z: q.z, r: q.r + 0.1, y1: PAD_Y }); steuerung.podeste.push({ x0: q.x - 0.45, x1: q.x + 0.45, z0: q.z + (i === 2 ? 1 : -1) * (q.r + 0.62) - 0.25, z1: q.z + (i === 2 ? 1 : -1) * (q.r + 0.62) + 0.25, y1: 0.3 });
    });
    g.add(s.netz()); return g;
  }
  const padStoss = (i, k) => { const p = tr && tr.pads[i]; if (p) p.v -= k * 0.55; };
  const padBei = (x, z) => PADS.findIndex((q) => Math.hypot(x - q.x, z - q.z) < q.r + 0.1);
  steuerung.federt = (x, z, y, vy) => {
    if (tr && Math.abs(y - PAD_Y) < 0.05) { const i = padBei(x, z); if (i >= 0 && vy > 1.2) { const L = steuerung.sprung, genau = L.puffer > 0 || (input.state.jumpHeld && vy > 6); const neu = genau ? Math.min(12.2, Math.max(7, vy * 0.86 + 1.9)) : Math.max(5.2, vy * 0.74); tr.genau = genau; padStoss(i, vy); return neu; } }
    if (ball && Math.hypot(x - ball.p.x, z - ball.p.z) < BR && y > BR) { ball.v.x += (ball.p.x - x) * 3; ball.v.z += (ball.p.z - z) * 3; ton('feder'); return 8.2; }
    return 0;
  };
  steuerung.onFeder = (v, saltos) => {
    vib(16); ton('feder'); if (!tr || padBei(steuerung.pos.x, steuerung.pos.z) < 0) return; const S = zustand(), hoch = v * v / 30;
    if (saltos) { tr.serie += saltos; S.merke.saltos = (S.merke.saltos || 0) + saltos; ui.ansage((saltos === 1 ? 'Salto ×' : saltos === 2 ? 'Doppel-Salto ×' : 'Mehrfach-Salto ×') + tr.serie, ['#ffd23f', '#ff5fc4', '#5dfc9a'][Math.min(2, saltos - 1)], 0.9); wucht.treffer(_v.set(steuerung.pos.x, PAD_Y + 0.2, steuerung.pos.z), Math.min(0.9, 0.35 + saltos * 0.2), { farbe: '#ffd23f', boden: true, n: 16 });
      if (tr.serie >= 5 && tr.serie - saltos < 5) { wucht.glanz('#ffd166'); jubel(steuerung.pos.x, steuerung.pos.z); } }
    else if (tr.genau) ui.ansage(hoch > 4 ? 'Höhe ' + hoch.toFixed(1).replace('.', ',') + ' m!' : 'Höher!', '#8fe3ff', 0.6);
  };
  function trampTick(dt) {
    const p = steuerung.pos, d = Math.hypot(p.x + 39.2, p.z - 31.5); if (d > 45) { if (tr.ruf === 2) { tr.ruf = 0; entlassen('huepf'); } return; }
    for (const q of tr.pads) { q.v += (-q.y * 260 - q.v * 9) * dt; q.y = Math.max(-0.42, q.y + q.v * dt); if (Math.abs(q.y - q.alt) < 0.002) continue; q.alt = q.y; const a = q.m.geometry.attributes.position, r = q.q.r; for (let i = 0; i < a.count; i++) { const e = Math.hypot(a.getX(i), a.getY(i)) / r; a.setZ(i, q.y * (1 - e * e)); } a.needsUpdate = true; q.m.userData.ziel.position.z = q.y * 0.83 + 0.014; }
    const i = padBei(p.x, p.z), L = steuerung.sprung;
    if (i >= 0 && !steuerung.fremd) { tr.drauf = true; L.viel = true;   // auf dem Trampolin: beliebig viele Saltos, sanft zur Mitte
      const st = input.state.move; if (L.luft && Math.hypot(st.x, st.y) < 0.2) { p.x += (PADS[i].x - p.x) * Math.min(1, dt * 1.6); p.z += (PADS[i].z - p.z) * Math.min(1, dt * 1.6); } }
    else if (tr.drauf && !L.luft) { tr.drauf = false; L.viel = false; const S = zustand(); if (tr.serie >= 2) { const neu = tr.serie > (S.merke.trampRekord || 0); if (neu) { S.merke.trampRekord = tr.serie; sichern(); } ui.toastLeise('<b>🤸 ' + tr.serie + ' Saltos am Stück</b><span>' + (neu ? 'Neuer Rekord!' : 'Rekord: ' + S.merke.trampRekord) + '</span>', 'ly-t-ent'); } tr.serie = 0; }
    if (!tr.ruf && d < 38) { tr.ruf = 1; tr.t = 1.5; } if (tr.ruf === 1 && (tr.t -= dt) <= 0) { tr.ruf = 2; const q = naechste(-37, 30, 1)[0]; if (q) { ruf(q, PADS[1].x, PADS[1].z, 'huepf'); q.hof.pad = 1; } }
  }

  // ---------- 🏃 Parkour ----------
  let pk = null;
  function bauParkour() {
    const g = new THREE.Group(), s = sammler(), F = ['#ff8a3d', '#3fa7ff', '#ffd23f', '#35c98f', '#ff5fc4', '#8f7bff', '#ff5d73'];
    KLOETZE.forEach(([x, z, b, t, h], i) => {
      if (i === 6) { for (const a of [-1, 1]) for (const c of [-1, 1]) s.box('#8d97b8', x + a * (b / 2 - 0.12), h / 2, z + c * (t / 2 - 0.12), 0.16, h, 0.16); s.box('#3a4468', x, h - 0.1, z, b, 0.2, t); for (const y of [0.9, 2]) { s.box('#6f7aa3', x, y, z - t / 2 + 0.12, b - 0.2, 0.08, 0.08); s.box('#6f7aa3', x - b / 2 + 0.12, y, z, 0.08, 0.08, t - 0.2); }
        s.box('#ffd166', x, h + 0.9, z - t / 2 + 0.06, b, 0.07, 0.07); s.box('#ffd166', x - b / 2 + 0.06, h + 0.9, z, 0.07, 0.07, t); for (const [a, c] of [[-1, -1], [1, -1], [-1, 1]]) s.box('#ffd166', x + a * (b / 2 - 0.06), h + 0.45, z + c * (t / 2 - 0.06), 0.07, 0.9, 0.07);
        s.stab('#e9edf6', x - 1.2, h + 1.3, z - 1.3, 0.035, 2.6); for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) s.box((k + j) % 2 ? '#ffffff' : '#1b2136', x - 1.07 + k * 0.22, h + 2.45 - j * 0.2, z - 1.3, 0.22, 0.2, 0.03); }
      else { s.box(F[i], x, h / 2, z, b, h, t); s.box('#ffffff', x, h - 0.03, z, b + 0.06, 0.07, t + 0.06); s.box('#232c48', x, h + 0.008, z, b - 0.14, 0.02, t - 0.14); }
      const k = kasten(x, z, b, t, h); if (i === 6) k.y0 = h - 0.25;
    });
    s.box('#ffffff', 43.2, 0.12, 31.6, 2.6, 0.02, 0.16); g.add(s.netz());
    const sch = schild([['PARKOUR', 0.33, 0.2, '#ffd166'], ['Start →', 0.75, 0.13]], 1.5, 0.66); sch.position.set(41.5, 1.5, 32.2); sch.rotation.y = -0.5; g.add(sch); const r = sch.clone(); r.rotation.y += Math.PI; g.add(r);
    const ringe = new THREE.InstancedMesh(new THREE.RingGeometry(0.3, 0.4, 28), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false }), 7), M = new THREE.Matrix4(); KLOETZE.forEach(([x, z, b, , h], i) => { const k = Math.min(1, b * 0.9); M.makeRotationX(-Math.PI / 2).scale(new THREE.Vector3(k, k, k)).setPosition(x, h + 0.035, z); ringe.setMatrixAt(i, M); ringe.setColorAt(i, _c.set('#ffffff')); }); ringe.frustumCulled = false; g.add(ringe);
    pk = { t: -1, weit: 0, ringe, boden: 0, el: null }; return g;
  }
  const pkRing = (i, f) => { pk.ringe.setColorAt(i, _c.set(f)); pk.ringe.instanceColor.needsUpdate = true; };
  function pkAnzeige(txt) { if (!txt) { if (pk.el) { pk.el.remove(); pk.el = null; } return; } if (!pk.el) { pk.el = document.createElement('div'); pk.el.className = 'hb-uhr'; document.body.appendChild(pk.el); } if (pk.el.textContent !== txt) pk.el.textContent = txt; }
  function pkEnde() { pk.t = -1; pk.weit = 0; pkAnzeige(''); KLOETZE.forEach((_, i) => pkRing(i, '#ffffff')); }
  function parkourTick(dt) {
    const p = steuerung.pos, L = steuerung.sprung, S = zustand(); if (pk.t < 0 && Math.hypot(p.x - 43, p.z - 22) > 20) return;
    if (pk.t >= 0) { pk.t += dt; pkAnzeige('⏱ ' + zeitText(pk.t)); if (pk.t > 60 || Math.hypot(p.x - 43, p.z - 22) > 20 || !raumFrei() || steuerung.fremd || steuerung.brett) { pkEnde(); return; } }
    if (L.luft) { pk.boden = 0; return; }
    const i = KLOETZE.findIndex(([x, z, b, t, h]) => Math.abs(p.y - h) < 0.06 && Math.abs(p.x - x) < b / 2 + 0.2 && Math.abs(p.z - z) < t / 2 + 0.2);
    if (i < 0) { if (pk.t >= 0 && p.y < 0.2 && (pk.boden += dt) > 7) pkEnde(); return; }
    if (i === 0 && pk.weit !== 1) { if (pk.t >= 0) pkEnde(); pk.t = 0; pk.weit = 1; pkRing(0, '#ffd23f'); ton('pling'); }
    if (pk.t < 0) return;
    if (i === pk.weit) { pk.weit++; pkRing(i, '#ffd23f'); if (i < 6) { if (steuerung.onTanzTon) steuerung.onTanzTon(TON[i]); wucht.staub(_v.set(p.x, p.y, p.z), 0.3, '#ffd23f'); return; }
      const t = pk.t, m = MEDAILLE.findIndex(([g]) => t <= g), alt = S.merke.parkourZeit, neu = !alt || t < alt; if (neu) { S.merke.parkourZeit = Math.round(t * 10) / 10; sichern(); } pk.t = -1; pkAnzeige(''); pk.weit = 7;
      ui.ansage(MEDAILLE[m][1] + ' ' + zeitText(t), '#ffd23f', 2); ton('melodie2'); vib([20, 30, 40]); wucht.glanz('#ffd166'); ui.konfetti(m === 0 ? 90 : 40); jubel(41, 19);
      ui.toastLeise('<b>' + MEDAILLE[m][1] + ' ' + MEDAILLE[m][2] + ': ' + zeitText(t) + '</b><span>' + (neu && alt ? 'Neuer Rekord!' : neu ? 'Deine erste Zeit.' : 'Dein Rekord: ' + zeitText(alt)) + (m ? ' ' + MEDAILLE[m - 1][2] + ' gibt es unter ' + String(MEDAILLE[m - 1][0]).replace('.', ',') + ' s.' : '') + '</span>', 'ly-t-ent'); }
  }
  function jubel(x, z) { statisten.filter((q) => !q.weg && !q.parkt && !q.hof && !(q.d.steht && q.d.steht[3] === 'sitzt') && Math.hypot(q.p.x - x, q.p.z - z) < 9).slice(0, 3).forEach((q, i) => { if (q.d.weg) { q.warte = 3; q.f.spiele('Idle'); } q.f.group.rotation.y = Math.atan2(steuerung.pos.x - q.p.x, steuerung.pos.z - q.p.z); if (q.f.pose) q.f.pose('klatschen'); blase(['👏', '🔥', '🤩'][i % 3], q.f.group); }); }

  // ---------- 🚡 Seilbahn ----------
  let sb = null;
  function bauSeil() {
    const g = new THREE.Group(), s = sammler(), a = SEIL.a, b = SEIL.b; for (const z of [-0.6, 0.6]) { s.stab('#8d97b8', a.x + 0.35, 2.85, a.z - 0.6 + z, 0.07, 5.7); s.stab('#8d97b8', b.x + 0.35, 1.3, b.z + 0.5 + z * 0.8, 0.07, 2.6); } s.box('#8d97b8', a.x + 0.1, 5.65, a.z - 0.6, 0.7, 0.12, 1.4); s.box('#8d97b8', b.x + 0.1, 2.55, b.z + 0.5, 0.7, 0.12, 1.2);
    s.box('#ff8a3d', b.x, 0.3, b.z + 1.25, 1.1, 0.6, 0.4); s.box('#3a4468', TURM[0] + 1.62, TURM[4] - 0.1, a.z + 0.1, 0.5, 0.2, 1.4); g.add(s.netz());
    const seil = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, a.distanceTo(b), 6), new THREE.MeshLambertMaterial({ color: '#1b2136' })); seil.position.copy(a).add(b).multiplyScalar(0.5); seil.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), _v.copy(b).sub(a).normalize()); g.add(seil);
    const w = sammler(); w.box('#ffd23f', 0, -0.12, 0, 0.12, 0.2, 0.34); w.stab('#ffd23f', 0, -0.32, 0, 0.03, 0.3); w.stab('#ffd23f', 0, -0.47, 0, 0.035, 0.6, 0, Math.PI / 2); const griff = w.netz(); griff.position.copy(a); g.add(griff);
    steuerung.podeste.push({ x0: TURM[0] + 1.37, x1: TURM[0] + 1.87, z0: a.z - 0.6, z1: a.z + 0.8, y1: TURM[4] }); kasten(b.x, b.z + 1.25, 1.1, 0.4, 0.6);
    sb = { griff, u: -1, v: 0, sperre: 0 }; return g;
  }
  const GRIFF_H = 1.8;
  function seilTick(dt) {
    const p = steuerung.pos, q = sb; q.sperre = Math.max(0, q.sperre - dt);
    if (q.u < 0) { if (q.zurueck > 0) { q.zurueck = Math.max(0, q.zurueck - dt * 0.4); q.griff.position.lerpVectors(SEIL.a, SEIL.b, q.zurueck); }
      if (!q.sperre && !steuerung.fremd && p.y > TURM[4] - 0.3 && Math.hypot(p.x - SEIL.a.x, p.z - SEIL.a.z - 0.1) < 0.75) { q.u = 0; q.v = 0.12; q.zurueck = 0; steuerung.sprungAus(); steuerung.seil = true; ton('salto'); vib(20); if (steuerung.figur.pose) steuerung.figur.pose('sieger', 20); } return; }
    q.v = Math.min(0.62, q.v + dt * 0.24); q.u += q.v * dt; const u = Math.min(1, q.u); q.griff.position.lerpVectors(SEIL.a, SEIL.b, u); q.griff.position.y -= Math.sin(u * Math.PI) * 0.12;
    p.set(q.griff.position.x, q.griff.position.y - GRIFF_H - 0.35, q.griff.position.z); steuerung.yaw = 0; steuerung.tempo = 0; const c = steuerung.cam; let d = -c.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); c.yaw += d * Math.min(1, dt * 3);
    if (Math.random() < dt * 30 && !steuerung.wenigBewegung) wucht.spur(_v.copy(q.griff.position), '#fff2b0', 0.05, 0.35);
    if (input.state.jump || q.u >= 0.985) { q.zurueck = u; q.u = -1; q.sperre = 1.5; steuerung.seil = false; if (steuerung.figur.pose) steuerung.figur.pose(null); steuerung.abheben(3.2, 1); steuerung.tempo = 4.6; ton('sprung'); }
  }

  // ---------- 🎆 Feuerwerk ----------
  let fw = null;
  function bauFeuer() { const g = new THREE.Group(), s = sammler(), x = 19.5, z = 31.2; s.box('#3a4468', x, 0.3, z, 2.2, 0.6, 1); [-0.7, -0.35, 0, 0.35, 0.7].forEach((a, i) => s.stab(FARBEN[i], x + a, 0.95, z, 0.13, 0.9, 0, -a * 0.18)); s.box('#8d97b8', x, 0.5, z - 1.6, 0.16, 1, 0.16); s.stab('#ff3b4e', x, 1.04, z - 1.6, 0.15, 0.1, 0, 0, 20); g.add(s.netz()); kasten(x, z, 2.2, 1, 0.65); kasten(x, z - 1.6, 0.2, 0.2, 1); fw = { t: -1, n: 0, r: [] }; return g; }
  function zuenden() { if (!fw || fw.t >= 0) return; fw.t = 0; fw.n = 0; fw.nah = Math.hypot(steuerung.pos.x - 19.5, steuerung.pos.z - 29) < 5; ton('klick'); vib(15); naechste(19.5, 25, 4).forEach((q, i) => ruf(q, 16.5 + i * 2, 25.6 - (i % 2) * 0.8, 'schau', 0)); }
  function feuerTick(dt) {
    if (fw.t < 0) return; fw.t += dt; if (fw.t < 1.6 && fw.nah) { const c = steuerung.cam; let d = -c.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); c.yaw += d * Math.min(1, dt * 3); c.pitch += (-0.3 - c.pitch) * Math.min(1, dt * 3); } const finale = fw.t > 7.5;
    if (fw.t < 10 && fw.n < (finale ? 12 + (fw.t - 7.5) * 6 : fw.t * 1.7)) { fw.n++; fw.r.push({ p: new THREE.Vector3(19.5 + (Math.random() - 0.5) * 1.4, 1.4, 31.2), v: new THREE.Vector3((Math.random() - 0.5) * 11, 13 + Math.random() * 3.5, 7 + Math.random() * 6), t: 0, T: 1.0 + Math.random() * 0.35, f: FARBEN[fw.n % 6] }); ton('sprung'); }
    fw.r = fw.r.filter((r) => { r.t += dt; r.v.y -= 9 * dt; r.p.addScaledVector(r.v, dt); wucht.spur(r.p, '#ffe9b0', 0.22, 0.4); if (r.t < r.T) return true;
      const k = Math.random(); wucht.funken(r.p, 64, k < 0.4 ? [r.f] : k < 0.7 ? [r.f, '#ffffff'] : [r.f, FARBEN[(fw.n + 2) % 6]], { tempo: 7.5, hoch: 6.5, groesse: 0.34, leben: 1.5, schwer: 3.2 }); wucht.treffer(r.p, 0.5, { farbe: r.f, n: 0, gross: 3.4, stopp: 0, ton: false }); if (audio.context) ton('knall'); return false; });
    if (fw.t > 11.5) { fw.t = -1; statisten.filter((q) => q.hof && q.hof.tut === 'schau').forEach((q) => { if (q.f.pose) q.f.pose('klatschen'); }); setTimeout(() => entlassen('schau'), 2600); }
  }

  // ---------- Bauen ----------
  const BAUE = { ball: bauBall, tanz: bauTanz, tramp: bauTramp, parkour: bauParkour, seil: bauSeil, feuer: bauFeuer };
  const TICK = { ball: ballTick, tanz: tanzTick, tramp: trampTick, parkour: parkourTick, seil: seilTick, feuer: feuerTick };
  function stelle(id) { if (teile[id]) return teile[id]; const g = BAUE[id](); g.name = 'hofbau-' + id; scene.add(g); teile[id] = g; return g; }
  const alles = () => { const l = stand(); if (l) for (const b of HOFBAU) if (l.includes(b.id)) stelle(b.id); };
  // kurze Kamerafahrt: die Kiste fällt, Staub, das Bauwerk wächst
  let film = null;
  function zeigBau(b, camera) { return new Promise((ok) => { const p = steuerung.pos; steuerung.sprungAus(); steuerung.teleport(b.ort.x, b.ort.z, b.ort.yaw); const g = stelle(b.id); g.visible = false; steuerung.kameraAus = true; steuerung.frei = false; film = { b, g, t: 0, camera, ok, von: new THREE.Vector3(b.blick.x + (p.x > 0 ? -1 : 1) * 7.5, 4.6, b.blick.z + (b.ort.z > b.blick.z ? 8.5 : -8.5)), da: false }; }); }
  function filmTick(dt) {
    const f = film, b = f.b; f.t += dt; const c = f.camera, w = steuerung.wenigBewegung ? 0 : f.t * 0.12; c.position.set(f.von.x + Math.sin(w) * 2, f.von.y - Math.min(1, f.t * 0.3), f.von.z); c.lookAt(b.blick.x, 1, b.blick.z);
    const u = Math.max(0, Math.min(1, (f.t - 0.45) / 0.55)); if (u > 0) { f.g.visible = true; const e = u >= 1 ? 1 : 1 - Math.pow(2, -9 * u) * Math.cos(u * 9); f.g.scale.set(1, Math.max(0.01, e), 1); }
    if (u > 0 && !f.da) { f.da = true; ton('klack'); wucht.stoss(0.6); vib(30); for (let i = 0; i < 7; i++) wucht.staub(_v.set(b.blick.x + Math.sin(i * 0.9) * 2.4, 0.1, b.blick.z + Math.cos(i * 0.9) * 2.4), 0.9); setTimeout(() => { ton('melodie2'); ui.konfetti(80); }, 350); }
    if (f.t > 2.9) { f.g.scale.set(1, 1, 1); film = null; steuerung.kameraAus = false; steuerung.frei = true; steuerung.kamera(0.016, true); f.ok(); }
  }
  function tafel(camera, hinweis = '') {
    const S = zustand(), l = stand(), J = S.jetons || 0, frei = HOFBAU.filter((b) => !l.includes(b.id));
    const L = laternen(), je = L ? L.je() : [], lz = je.reduce((a, x) => a + x.n, 0);
    const k = ui.ebeneAuf('hofbau', '<button type="button" class="ly-zu" aria-label="Schließen">✕</button><div class="hb-kopf"><div><h2>Unser Hof</h2><p>' + (hinweis || (frei.length ? 'Mit Jetons vom Lernen baust du den Hof aus. Was steht, bleibt.' : 'Alles gebaut. Der Hof gehört euch.')) + '</p></div><div class="hb-jet"><b>' + J + '</b><span>' + (J === 1 ? 'Jeton' : 'Jetons') + '</span></div></div>' +
      (L ? '<div class="hb-lat"><b>🏮 ' + lz + ' ' + (lz === 1 ? 'Laterne' : 'Laternen') + ' im Hof</b><span>Jedes geschaffte Kapitel und jede Lektion hängt eine auf.</span><div>' + je.map((x) => '<i style="--f:' + x.farbe + '">' + x.name + ' ' + x.n + '</i>').join('') + '</div></div>' : '') +
      '<div class="hb-gitter">' + HOFBAU.map((b) => { const da = l.includes(b.id), vor = b.braucht && !l.includes(b.braucht), geht = !da && !vor && J >= b.preis;
        return '<button type="button" class="hb-karte ' + (da ? 'da' : geht ? 'geht' : 'zu') + '" data-b="' + b.id + '"><i>' + b.sy + '</i><b>' + b.name + '</b><span>' + b.text + '</span><em>' + (da ? '✓ Steht · hingehen' : vor ? 'Erst: ' + HOFBAU.find((x) => x.id === b.braucht).name : geht ? 'Bauen · ' + b.preis + ' Jetons' : b.preis + ' Jetons') + '</em>' + (da || geht || vor ? '' : '<u><s style="width:' + Math.round(J / b.preis * 100) + '%"></s></u>') + '</button>'; }).join('') + '</div>' +
      '<div class="hb-fuss"><button type="button" class="ly-btn ly-primaer" data-a="lernen">📚 Jetzt lernen und Jetons sammeln</button></div>');
    k.querySelector('.ly-zu').onclick = () => ui.ebeneZu(); k.querySelector('[data-a="lernen"]').onclick = () => { ui.ebeneZu(); zumBrett(); };
    k.querySelectorAll('[data-b]').forEach((e) => { e.onclick = async () => {
      const b = HOFBAU.find((x) => x.id === e.dataset.b); if (l.includes(b.id)) { ui.ebeneZu(); steuerung.teleport(b.ort.x, b.ort.z, b.ort.yaw); steuerung.kamera(0.016, true); return; }
      if (b.braucht && !l.includes(b.braucht)) { tafel(camera, 'Die Seilbahn startet auf dem Parkour-Turm. Bau zuerst den Parkour.'); return; }
      if ((S.jetons || 0) < b.preis) { const n = b.preis - (S.jetons || 0); tafel(camera, b.name + ': Dir fehlen noch ' + n + (n === 1 ? ' Jeton' : ' Jetons') + '. Jede Lektion und jedes Blatt bringt welche.'); return; }
      S.jetons -= b.preis; l.push(b.id); sichern(); ui.ebeneZu(); await zeigBau(b, camera); ui.toast('<b>' + b.sy + ' ' + b.name + '</b><span>' + b.tipp + '</span>', 'ly-t-ent'); onBau(b);
    }; });
  }
  // Nach dem Lernen: was ist jetzt möglich, wie weit ist es noch?
  function naechstes() { const S = zustand(), l = stand(); if (!l) return ''; const J = S.jetons || 0, o = HOFBAU.filter((b) => !l.includes(b.id) && (!b.braucht || l.includes(b.braucht))).sort((a, b) => a.preis - b.preis); if (!o.length) return '';
    const g = o.filter((b) => b.preis <= J).pop(); return g ? g.sy + ' Reicht für: ' + g.name : o[0].sy + ' Noch ' + (o[0].preis - J) + ' bis: ' + o[0].name; }
  return {
    alles, naechstes, tafel, stelle, hat, mensch, zuenden, musik: () => { if (tanz) musikAn(!tanz.an); }, get musikAn() { return !!(tanz && tanz.an); }, film: () => !!film, zeigBau, ball: () => ball, stand: () => ({ tr, pk, sb, tanz, fw }),
    orte: [{ ...TAFEL, r: 1.9, text: '🏗️ Unser Hof: bauen', tu: 'hofbau' }, { x: TANZ.x0 + 3, z: TANZ.z0 - 0.3, r: 1.3, text: 'Musik an / aus', tu: 'hofmusik', wenn: () => !!tanz }, { x: 19.5, z: 29.2, r: 1.2, text: 'Feuerwerk zünden', tu: 'hoffeuer', wenn: () => !!fw && fw.t < 0 }],
    tick(dt) { dt = Math.min(dt, 0.05); if (film) { filmTick(dt); } for (const id in teile) if (!(film && film.b.id === id)) TICK[id](dt); },
  };
}
