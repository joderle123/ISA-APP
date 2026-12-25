// 🌱 Mein Beet im Gewächshaus (25.12.2026): sechs Pflanzplätze. Jede Lerneinheit (Blatt, Lektion, Training, Kompass) gießt einmal – nur so wächst etwas.
// Blüht die Pflanze, kann man ernten; Ernten schalten neue Samen frei. Keine Jetons, nichts verwelkt (Pausen werden nicht bestraft).
// Spielstand: S.merke.beet = { p: [null | [art, start]], ernte: { art: Anzahl } } · S.merke.lernMal zählt Lerneinheiten (spiel.js jetons())
import * as THREE from 'three';
import { bau } from './pflanzen.js';

export const ARTEN = [   // ab = nötige Ernten
  { id: 'sonne', name: 'Sonnenblume', sy: '🌻', ab: 0 }, { id: 'erdbeere', name: 'Erdbeere', sy: '🍓', ab: 0 }, { id: 'mohn', name: 'Mohn', sy: '🌺', ab: 0 },
  { id: 'chili', name: 'Chili', sy: '🌶️', ab: 1 }, { id: 'kuerbis', name: 'Kürbis', sy: '🎃', ab: 3 }, { id: 'regen', name: 'Regenbogenblume', sy: '🌈', ab: 6 },
];
export const SCHWELLE = [0, 1, 2, 4, 6];   // so oft lernen bis Stufe 0–4 (Samen, Keim, klein, groß, blüht)
export const stufe = (n) => { let s = 0; for (let i = 0; i < SCHWELLE.length; i++) if (n >= SCHWELLE[i]) s = i; return s; };
const PLATZ = [0, 1, 2, 3, 4, 5].map((i) => [16.95 + (i % 3) * 0.78, i < 3 ? -45.36 : -45.86]);

const M = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
function pflanze(art, st) {
  const B = bau(), gr = [0, 0.24, 0.5, 0.85, 1][st];
  B.dreh([[0.17, 0, '#5a3d28'], [0.13, 0.035, '#6a4a31'], [0, 0.05, '#6a4a31']], 14);
  if (st === 0) { for (let i = 0; i < 3; i++) B.kugel(0.017, [Math.sin(i * 2.1) * 0.05, 0.05, Math.cos(i * 2.1) * 0.05], '#e4c88f', { sy: 0.7, s: 7, z: 5 }); return B.fertig(); }
  const stiel = (x, z, h, r = 0.011, c = '#5b8f3d') => B.dreh([[r, 0.03, c], [r * 0.75, h, '#76a94c'], [0, h + 0.004, '#76a94c']], 7, M(x, 0, z));
  const blaetter = (n, lang, breit, y0, y1, auf = 0.6, bieg = 1.2, f1 = '#62a648', x = 0, z = 0) => { for (let i = 0; i < n; i++) { const w = i * 2.4, t = n > 1 ? i / (n - 1) : 0; B.blatt({ fuss: [x, y0 + (y1 - y0) * t, z], richtung: w, lang: lang * (1 - t * 0.35), breit, auf, bieg, f0: '#37753a', f1, stiel: 0.18, n: 4 }); } };
  if (st === 1) { stiel(0, 0, 0.12, 0.007); for (const w of [0.4, 0.4 + Math.PI]) B.blatt({ fuss: [0, 0.12, 0], richtung: w, lang: 0.1, breit: 0.028, auf: 0.7, bieg: 0.8, f0: '#6fb04a', f1: '#a5d46a', stiel: 0.1, n: 4 }); return B.fertig(); }
  const bluete = (x, y, z, n, l, b, f0, f1, mitte, rm, auf = 0.35, kipp = 0) => { for (let k = 0; k < n; k++) B.blatt({ fuss: [x, y, z], richtung: k * Math.PI * 2 / n + kipp, lang: l, breit: b, auf, bieg: 0.5, f0: f0 || f1[k % f1.length], f1: typeof f1 === 'string' ? f1 : f1[k % f1.length], stiel: 0.04, n: 3 }); B.kugel(rm, [x, y + 0.008, z], mitte, { sy: 0.55, s: 12, z: 6 }); };
  if (art === 'sonne') {
    const h = 1.15 * gr; stiel(0, 0, h, 0.018); blaetter(st + 3, 0.3 * gr + 0.05, 0.085, 0.1, h * 0.8, 0.5, 1.1);
    if (st === 3) B.kugel(0.06, [0, h + 0.02, 0], '#7fae45', { sy: 1.1 });
    if (st === 4) { // Blüte schaut schräg nach vorn
      const Q = bau(); for (let r = 0; r < 2; r++) for (let k = 0; k < 16; k++) Q.blatt({ fuss: [0, 0.004 * r, 0], richtung: (k + r * 0.5) * Math.PI / 8, lang: 0.2 - r * 0.03, breit: 0.03, auf: 0.12 + r * 0.22, bieg: 0.3, f0: '#f0a21c', f1: '#ffd23a', stiel: 0.04, n: 3 }); Q.kugel(0.082, [0, 0.012, 0], '#5a3418', { sy: 0.42, s: 16, z: 8 }); Q.kugel(0.05, [0, 0.03, 0], '#7b4a20', { sy: 0.4, s: 12, z: 6 });
      return zusammen(B.fertig(), Q.fertig().applyMatrix4(new THREE.Matrix4().makeRotationX(1.05)).applyMatrix4(M(0, h + 0.02, 0.03))); }
  } else if (art === 'erdbeere') {
    blaetter(4 + st * 4, 0.24 * gr + 0.04, 0.06, 0.03, 0.12 * gr, 1.0, 1.5, '#58a044'); if (st === 3) for (let i = 0; i < 4; i++) bluete(Math.sin(i * 1.7) * 0.13, 0.17, Math.cos(i * 1.7) * 0.13, 5, 0.035, 0.014, '#ffffff', '#ffffff', '#f3c847', 0.012);
    if (st === 4) for (let i = 0; i < 7; i++) { const w = i * 0.9, r = 0.15 + (i % 2) * 0.05, y = 0.075 + (i % 3) * 0.035; B.kugel(0.036, [Math.sin(w) * r, y, Math.cos(w) * r], '#e0263c', { sy: 1.25, s: 10, z: 7 }); B.blatt({ fuss: [Math.sin(w) * r, y + 0.04, Math.cos(w) * r], richtung: w, lang: 0.04, breit: 0.018, auf: 0.1, bieg: 0.6, f0: '#4f9a3e', f1: '#6bb158', n: 2 }); }
  } else if (art === 'mohn') {
    blaetter(6 + st, 0.26 * gr, 0.032, 0.03, 0.08, 1.05, 1.0, '#7ab055'); const n = st === 2 ? 2 : 5; for (let i = 0; i < n; i++) { const w = i * 2.4, x = Math.sin(w) * 0.07 * (i ? 1 : 0), z = Math.cos(w) * 0.07 * (i ? 1 : 0), h = (0.52 - i * 0.045) * gr; stiel(x, z, h, 0.006); if (st < 4) B.kugel(0.022, [x, h, z], '#6f9f4a', { sy: 1.4, s: 8, z: 6 }); else bluete(x, h, z, 5, 0.1, 0.055, '#b3172a', '#f0403a', '#231a20', 0.02, 0.75, i); }
  } else if (art === 'chili') {
    const h = 0.55 * gr; stiel(0, 0, h, 0.012); for (let k = 0; k < 3 + st * 4; k++) { const w = k * 2.4, y = 0.1 + (h - 0.08) * (k / (3 + st * 4)); B.blatt({ fuss: [0, y, 0], richtung: w, lang: 0.2, breit: 0.04, auf: 0.7, bieg: 1.3, f0: '#2f7038', f1: '#4f9a4c', stiel: 0.3, n: 4 }); }
    if (st >= 3) for (let i = 0; i < 8; i++) { const w = i * 1.7, r = 0.1 + (i % 2) * 0.03, y = h * (0.45 + (i % 4) * 0.14), c = st === 4 ? (i % 4 === 3 ? '#ff9a2a' : '#df1f2d') : '#6fae48'; B.dreh([[0, -0.1, c], [0.009, -0.075, c], [0.017, -0.02, c], [0.013, 0, c], [0, 0.004, '#4f8a42']], 8, M(Math.sin(w) * r, y, Math.cos(w) * r)); }
  } else if (art === 'kuerbis') {
    blaetter(3 + st * 2, 0.3 * gr, 0.1, 0.03, 0.06, 0.95, 1.25, '#5b9a45'); if (st === 3) bluete(0.06, 0.13, 0.08, 5, 0.09, 0.036, '#f0951c', '#ffc53a', '#ffd86a', 0.018, 0.9);
    if (st >= 4) { const n = 40, P = [], C = [], R = 0.17; for (let i = 0; i <= 12; i++) { const v = Math.PI * i / 12, p = [], q = []; for (let j = 0; j <= n; j++) { const u = j / n * Math.PI * 2, rip = 1 - 0.09 * Math.pow(Math.abs(Math.cos(u * 5)), 3), f = Math.sin(v) * R * rip; p.push(new THREE.Vector3(Math.sin(u) * f, 0.13 - Math.cos(v) * 0.125 * (0.9 + 0.1 * rip), Math.cos(u) * f + 0.03)); q.push(new THREE.Color(rip < 0.95 ? '#d9691a' : '#f5892b')); } P.push(p); C.push(q); } B.flaeche(P, C); B.dreh([[0.026, 0, '#6d8a3c'], [0.014, 0.07, '#7fa04a'], [0, 0.075, '#7fa04a']], 8, M(0, 0.235, 0.03)); }
  } else { const h = 0.62 * gr; stiel(0, 0, h, 0.012); blaetter(4 + st, 0.24 * gr, 0.05, 0.05, h * 0.6, 0.8, 1.2, '#4fa07a'); if (st === 3) B.kugel(0.04, [0, h, 0], '#b98ae0', { sy: 1.4 }); if (st === 4) { const F = ['#e8384f', '#ff8a2a', '#ffd02e', '#44b85c', '#2f8fe0', '#7a4fc0', '#e868b4']; bluete(0, h, 0, 7, 0.19, 0.062, null, F, '#fff2b0', 0.035, 0.42); bluete(0, h + 0.012, 0, 7, 0.11, 0.036, null, F.slice(3).concat(F.slice(0, 3)), '#fff2b0', 0.03, 0.75, 0.45); } }
  return B.fertig();
}
function zusammen(...G) { const o = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const a = G.map((g) => g.attributes[k].array), z = new Float32Array(a.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of a) { z.set(x, i); i += x.length; } o.setAttribute(k, new THREE.BufferAttribute(z, 3)); } return o; }

export function createBeet({ scene, ui, zustand, sichern, ton, vib = () => {}, ia }) {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }), geos = {}, plaetze = []; g.userData.immer = true; scene.add(g);
  const stand = () => { const S = zustand(); if (!S || !S.merke) return null; const b = S.merke.beet = S.merke.beet || { p: [], ernte: {} }; while (b.p.length < 6) b.p.push(null); return b; };
  const mal = () => { const S = zustand(); return (S && S.merke && S.merke.lernMal) || 0; }, info = (id) => ARTEN.find((a) => a.id === id), geerntet = (b) => Object.values(b.ernte).reduce((s, n) => s + n, 0);
  const st = (q) => (q ? stufe(mal() - q[1]) : -1), rest = (q) => { const n = mal() - q[1], z = SCHWELLE.find((x) => x > n); return z ? z - n : 0; };
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); m.castShadow = true; m.receiveShadow = true; m.position.set(PLATZ[i][0], 0.545, PLATZ[i][1]); m.rotation.y = i * 0.7 % 0.6 - 0.3; m.visible = false; g.add(m); plaetze.push({ m, k: '', auf: 1 });
    ia.liste.push({ x: PLATZ[i][0], z: i < 3 ? -44.55 : -46.65, r: 0.62, tu: 'beet', platz: i, prio: 2, get text() { const b = stand(), q = b && b.p[i]; if (!q) return '🌱 Hier etwas säen'; const a = info(q[0]); return st(q) === 4 ? a.sy + ' ' + a.name + ' ernten' : a.name + ' ansehen'; } });
  }
  const api = { gruppe: g, plaetze, stand,
    zeige() { const b = stand(); if (!b) return; b.p.forEach((q, i) => { const p = plaetze[i], s = st(q), k = q ? q[0] + s : ''; if (p.k === k) return; if (p.k && q && p.k.slice(0, -1) === q[0]) p.auf = 0; p.k = k; p.m.visible = !!q; if (q) p.m.geometry = geos[k] = geos[k] || pflanze(q[0], s); }); },
    // nach jeder Lerneinheit: meldet, wenn etwas gerade aufgeblüht ist
    gelernt() { const b = stand(); if (!b) return; if (mal() >= 2 && !b.tipp && !b.p.some(Boolean)) { b.tipp = 1; ui.toastLeise('<b>🌱 Freies Beet für dich</b><span>Im Gewächshaus im Innenhof kannst du etwas säen. Es wächst, wenn du lernst.</span>'); }
      const neu = b.p.find((q) => q && mal() - q[1] === SCHWELLE[4]); api.zeige(); if (neu) { const a = info(neu[0]); ui.toastLeise('<b>' + a.sy + ' ' + a.name + ': reif!</b><span>Im Gewächshaus im Innenhof kannst du jetzt ernten.</span>'); } },
    async tu(i) {
      const b = stand(); if (!b) return; const q = b.p[i];
      if (!q) {
        const n = geerntet(b), da = ARTEN.filter((a) => n >= a.ab), zu = ARTEN.find((a) => n < a.ab); const w = await ui.waehle(da.map((a) => a.sy + ' ' + a.name).concat(['Nichts']), 'Was möchtest du säen?' + (zu ? ' Neue Samen gibt es nach ' + zu.ab + (zu.ab === 1 ? ' Ernte.' : ' Ernten.') : ''), { fest: true }); ui.dialogZu();
        const a = da[w]; if (!a) return; b.p[i] = [a.id, mal()]; plaetze[i].auf = 0; api.zeige(); sichern(); ton('klick'); vib(10); ui.toast('<b>' + a.sy + ' Gesät</b><span>Jedes Mal, wenn du lernst, wird deine Pflanze gegossen.</span>'); return;
      }
      const a = info(q[0]); if (st(q) === 4) { b.ernte[a.id] = (b.ernte[a.id] || 0) + 1; b.p[i] = null; api.zeige(); sichern(); ton('melodie2'); vib(20); ui.konfetti(40); const n = geerntet(b), neu = ARTEN.find((x) => x.ab === n); ui.toast('<b>' + a.sy + ' Geerntet</b><span>' + (neu ? 'Neuer Samen: ' + neu.sy + ' ' + neu.name + '. ' : '') + 'Bisher: ' + ARTEN.filter((x) => b.ernte[x.id]).map((x) => x.sy + ' ' + b.ernte[x.id]).join('  ') + '</span>'); return; }
      const r = rest(q); ui.toast('<b>' + a.sy + ' ' + a.name + '</b><span>' + (r === 1 ? 'Noch einmal lernen, dann wächst sie weiter.' : 'So oft lernen, bis sie weiterwächst: ' + r + '.') + '</span>'); ton('klick');
    },
    update(dt, nah) { if (!nah) return; for (const p of plaetze) if (p.m.visible) { p.auf = Math.min(1, p.auf + dt * 0.9); const u = p.auf, e = 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2); p.m.scale.setScalar(Math.max(0.05, e)); p.m.rotation.z = Math.sin(performance.now() / 1300 + p.m.position.x * 3) * 0.018; } } };
  return api;
}
