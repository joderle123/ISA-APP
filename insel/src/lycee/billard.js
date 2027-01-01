// Billard in 3D im Jugendhaus (Auftrag 20.11.: „Und Billard“ – hochwertig wie der Tischkicker).
// 15 Kugeln + weiße Kugel, echte Stöße (Kugel trifft Kugel, Banden, Reibung), sechs Taschen.
// Regeln einfach: Wer zuerst eine Kugel versenkt, bekommt diese Sorte (Volle 1–7 oder Halbe 9–15). Danach die 8.
// Eigene Kugel versenkt = nochmal. Weiße in der Tasche = Wechsel. Die 8 zu früh = Runde verloren.
// Steuerung: ← → (A/D) zielen (Umschalt = fein) · Leertaste halten = Kraft, loslassen = Stoß. Finger: wischen = zielen, „Stoß“-Knopf halten.
// Die Zielhilfe zeigt, wohin die Weiße läuft und wohin die getroffene Kugel rollt (wie in Handy-Billardspielen).
// Dez. 2026 („Billard … kann noch verbessert werden“): Effet (↑ Nachläufer, ↓ Rückläufer, Knopf „Effet“) mit Vorschau,
// wohin die Weiße nach dem Treffer läuft (blau) · Kraftbalken neben dem Stoß-Knopf · C/Knopf „Ansicht“ = von oben.
// Dez. 2026 („auf neuestes Niveau“): 1 gegen 1 am selben Gerät (Blau/Rot) · Zielen per Tippen auf den Tisch oder Wischen, Feinrad links,
// Kraft: Queue rechts nach unten ziehen und loslassen · Effet-Kugel (vor/zurück und seitlich, wirkt an der Bande) · Zielhilfe mit Bande,
// Weg der Objektkugel und der Weißen · Fouls (Weiße versenkt, nichts getroffen, falsche Kugel zuerst) → freie Kugel (Weiße frei hinlegen)
// · 8 beim Anstoß kommt zurück · offener Tisch nach dem Anstoß · Gegner rechnet Stöße über Geisterkugel und Kraft zur Strecke.
import * as THREE from 'three';
import { buendle } from './buendel.js';
import { glanz, lackholz, tuch } from './tischglanz.js';
import { wucht } from './wucht.js';

export const BILLARD_TISCH = { x: 11.8, z: -10.2, T: 0.8, L: 1.6, B: 0.8 };
export const KUGEL_R = 0.026;
// Startaufstellung: Dreieck, Spitze auf dem Fußpunkt, die 8 in der Mitte, Ecken gemischt (eine Volle, eine Halbe)
export function dreieck({ L = BILLARD_TISCH.L, r = KUGEL_R } = {}) {
  const reihen = [[1], [9, 2], [3, 8, 10], [11, 4, 12, 5], [6, 13, 7, 14, 15]], fx = L / 4, out = [];
  reihen.forEach((reihe, i) => reihe.forEach((n, j) => out.push({ n, x: fx + i * r * 2 * 0.866 + 0.001 * i, z: (j - (reihe.length - 1) / 2) * (r * 2 + 0.0008) })));
  return out;
}
const sorte = (n) => (n === 0 ? 'weiss' : n === 8 ? 'acht' : n < 8 ? 'volle' : 'halbe');

export function createBillard({ scene, camera, steuerung, ui, rr = null, ton = () => {}, vib = () => {}, canvas = null, root: hudRoot = null, holeFigur = async () => null }) {
  const { x: TX, z: TZ, T, L, B } = BILLARD_TISCH, r = KUGEL_R, RAND = 0.06, TASCHE = [0.058, 0.05];
  const welt = (x, y, z, v = new THREE.Vector3()) => v.set(TX + x, y, TZ + z);
  const root = new THREE.Group(); root.name = 'billard'; scene.add(root); const fest = new THREE.Group(); root.add(fest);
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); welt(x, y, z, b.position); b.castShadow = b.receiveShadow = true; fest.add(b); return b; };
  // ---------- Tisch ----------
  const filz = tuch('#1c8a52', [TX, TZ, L * 0.5, B * 0.62]), bande = tuch('#1a7447'), holz = lackholz('#7c4427', { rau: 0.28 }), dunkel = std('#111111');
  box(L, 0.04, B, filz, 0, T - 0.02, 0);
  box(L + 2 * RAND + 0.06, 0.14, B + 2 * RAND + 0.06, holz, 0, T - 0.1, 0);   // Korpus
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.1, T - 0.17, 0.1, holz, sx * (L / 2 + 0.02), (T - 0.17) / 2, sz * (B / 2 + 0.02));
  const TASCHEN = [[-L / 2, -B / 2, 0], [0, -B / 2, 1], [L / 2, -B / 2, 0], [-L / 2, B / 2, 0], [0, B / 2, 1], [L / 2, B / 2, 0]].map(([x, z, m]) => ({ x, z, rad: TASCHE[m] }));
  // Banden: zwischen den Taschen, mit Holzrahmen außen
  const lang = (L - 2 * 0.07 - 2 * 0.055) / 2;
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) { box(lang, 0.04, 0.035, bande, sx * (0.055 + lang / 2), T + 0.02, sz * (B / 2 + 0.0175)); }
  for (const sx of [-1, 1]) box(0.035, 0.04, B - 2 * 0.07, bande, sx * (L / 2 + 0.0175), T + 0.02, 0);
  for (const sz of [-1, 1]) box(L + 2 * RAND + 0.06, 0.05, RAND, holz, 0, T + 0.025, sz * (B / 2 + 0.035 + RAND / 2));
  for (const sx of [-1, 1]) box(RAND, 0.05, B + 2 * 0.035, holz, sx * (L / 2 + 0.035 + RAND / 2), T + 0.025, 0);
  for (const t of TASCHEN) { const p = new THREE.Mesh(new THREE.CylinderGeometry(t.rad, t.rad * 0.8, 0.06, 18), dunkel); welt(t.x, T - 0.0265, t.z, p.position); fest.add(p); const kr = new THREE.Mesh(new THREE.TorusGeometry(t.rad, 0.006, 8, 28), glanz(std('#2a1a12', { roughness: 0.4 }), 0.5)); kr.rotation.x = Math.PI / 2; welt(t.x, T + 0.004, t.z, kr.position); fest.add(kr); }
  for (let i = 1; i < 4; i++) for (const sz of [-1, 1]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.008, 8), std('#f4efe6')); d.rotation.x = -Math.PI / 2; welt(-L / 2 + i * L / 4, T + 0.051, sz * (B / 2 + 0.035 + RAND / 2), d.position); fest.add(d); }
  buendle(fest);
  const lampen = [];
  { const lampe = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.28), std('#2b2f3a', { metalness: 0.4 })); welt(0, T + 1.05, 0, lampe.position); root.add(lampe); lampen.push(lampe);
    const leucht = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.22), new THREE.MeshBasicMaterial({ color: '#fff4d6', toneMapped: false })); leucht.rotation.x = Math.PI / 2; welt(0, T + 1.009, 0, leucht.position); root.add(leucht); lampen.push(leucht);
    for (const sx of [-0.4, 0.4]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1.9 - T - 1.05), dunkel); welt(sx, T + 1.05 + (1.9 - T - 1.05) / 2 + 0.04, 0, s.position); root.add(s); lampen.push(s); } }
  // ---------- Kugeln ----------
  const FARBE = { 1: '#f2c230', 2: '#2f5fbf', 3: '#d6452f', 4: '#6b3fa0', 5: '#f08a24', 6: '#1f8a4c', 7: '#8a2b2b', 8: '#151515' };
  const kugelTextur = (n) => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const g = cv.getContext('2d');
    if (n === 0) { g.fillStyle = '#f7f4ea'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#d33'; g.beginPath(); g.arc(64, 64, 6, 0, Math.PI * 2); g.fill(); }
    else {
      const f = FARBE[n > 8 ? n - 8 : n];
      if (n > 8) { g.fillStyle = '#f7f4ea'; g.fillRect(0, 0, 256, 128); g.fillStyle = f; g.fillRect(0, 34, 256, 60); } else { g.fillStyle = f; g.fillRect(0, 0, 256, 128); }
      for (const cx of [64, 192]) { g.fillStyle = '#f7f4ea'; g.beginPath(); g.arc(cx, 64, 22, 0, Math.PI * 2); g.fill(); g.fillStyle = '#151515'; g.font = 'bold 26px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), cx, 65); }
    }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const geo = new THREE.SphereGeometry(r, 32, 22);
  const kugeln = [];
  for (let n = 0; n <= 15; n++) {
    const m = new THREE.Mesh(geo, glanz(new THREE.MeshStandardMaterial({ map: kugelTextur(n), roughness: 0.12, metalness: 0.0, color: n ? '#ffffff' : '#d9d5c8' }), 0.55)); m.castShadow = true; m.name = 'billardkugel'; root.add(m);
    kugeln.push({ n, x: 0, z: 0, vx: 0, vz: 0, drin: false, m, fall: 0 });
  }
  const weisse = kugeln[0];
  // Queue und Zielhilfe
  const queue = new THREE.Group(); root.add(queue);
  { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.013, 1.3, 12), std('#d9b47a', { roughness: 0.4 })); q.rotation.z = Math.PI / 2; q.position.x = -0.65 - r - 0.02; queue.add(q);
    const griffQ = new THREE.Mesh(new THREE.CylinderGeometry(0.0132, 0.0145, 0.45, 12), std('#2b1a12', { roughness: 0.4 })); griffQ.rotation.z = Math.PI / 2; griffQ.position.x = -1.08 - r; queue.add(griffQ);
    const spitze = new THREE.Mesh(new THREE.CylinderGeometry(0.0062, 0.0062, 0.012, 10), std('#3a6fd0')); spitze.rotation.z = Math.PI / 2; spitze.position.x = -r - 0.026; queue.add(spitze); }
  // Zielhilfe als flache Streifen auf dem Tuch (WebGL-Linien sind auf dem iPad nur 1 Pixel dünn)
  const strichGeo = new THREE.PlaneGeometry(1, 1); strichGeo.rotateX(-Math.PI / 2);
  const neuerStrich = (c, o) => { const m = new THREE.Mesh(strichGeo, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false })); m.renderOrder = 3; m.visible = false; root.add(m); return m; };
  const strich = (m, ax, az, bx, bz, breite = 0.0045) => {
    const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz); if (l < 1e-4) { m.visible = false; return; }
    welt((ax + bx) / 2, T + 0.0025, (az + bz) / 2, m.position); m.scale.set(l, 1, breite); m.rotation.y = -Math.atan2(dz, dx); m.visible = true;
  };
  const sLauf = neuerStrich('#ffffff', 0.75), sBande = neuerStrich('#ffffff', 0.45), sObjekt = neuerStrich('#ffd166', 0.9), sWeiss = neuerStrich('#8fd3ff', 0.85);
  const geist = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.28, depthWrite: false })); root.add(geist);
  const ringGeo = new THREE.RingGeometry(r * 1.02, r * 1.32, 28); ringGeo.rotateX(-Math.PI / 2);
  const geistRing = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false })); root.add(geistRing);
  const handRing = new THREE.Mesh(new THREE.RingGeometry(r * 1.25, r * 1.7, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#7CFC9A', transparent: true, opacity: 0.9, depthWrite: false })); root.add(handRing);
  const HILFEN = [queue, sLauf, sBande, sObjekt, sWeiss, geist, geistRing, handRing];
  const hilfenAus = () => { for (const o of [sLauf, sBande, sObjekt, sWeiss, geist, geistRing, handRing]) o.visible = false; };
  const zeige = (k) => { if (k.drin) return; welt(k.x, T + r, k.z, k.m.position); };
  function aufstellen() {
    for (const k of kugeln) { k.drin = false; k.fall = 0; k.vx = k.vz = 0; k.seit = 0; k.m.visible = true; k.m.quaternion.identity(); }
    for (const d of dreieck()) { const k = kugeln[d.n]; k.x = d.x; k.z = d.z; }
    weisse.x = -L / 4; weisse.z = 0; kugeln.forEach(zeige);
  }
  aufstellen();
  HILFEN.forEach((o) => { o.visible = false; });

  // ---------- Physik ----------
  const ruht = () => kugeln.every((k) => k.drin || (k.vx === 0 && k.vz === 0));
  const imMaul = (x, z, extra = r * 1.6) => TASCHEN.some((t) => Math.hypot(x - t.x, z - t.z) < t.rad + extra);
  function schritt(h, ereignis) {
    for (const k of kugeln) {
      if (k.drin) continue;
      const v = Math.hypot(k.vx, k.vz); if (v === 0) continue;
      const nv = Math.max(0, v - 0.32 * h) * (1 - 0.15 * h);   // Rollreibung
      if (nv < 0.008) { k.vx = k.vz = 0; continue; }
      k.vx *= nv / v; k.vz *= nv / v; k.x += k.vx * h; k.z += k.vz * h;
      // Taschen
      for (const t of TASCHEN) if (Math.hypot(k.x - t.x, k.z - t.z) < t.rad) { k.drin = true; k.fall = 0.35; k.vx = (t.x - k.x) * 3; k.vz = (t.z - k.z) * 3; ereignis('tasche', k); break; }
      if (k.drin) continue;
      // Banden (außer im Taschenmaul)
      if (!imMaul(k.x, k.z)) {
        let b = false;
        if (k.x < -L / 2 + r) { k.x = -L / 2 + r; k.vx = Math.abs(k.vx) * 0.78; b = true; }
        if (k.x > L / 2 - r) { k.x = L / 2 - r; k.vx = -Math.abs(k.vx) * 0.78; b = true; }
        if (k.z < -B / 2 + r) { k.z = -B / 2 + r; k.vz = Math.abs(k.vz) * 0.78; b = true; }
        if (k.z > B / 2 - r) { k.z = B / 2 - r; k.vz = -Math.abs(k.vz) * 0.78; b = true; }
        if (b) { if (k.seit) { seitlich(k, k.seit); k.seit *= 0.55; } ereignis('bande', k); }
      }
    }
    // Kugel trifft Kugel (gleiche Masse: Normalanteile tauschen)
    for (let i = 0; i < kugeln.length; i++) for (let j = i + 1; j < kugeln.length; j++) {
      const a = kugeln[i], c = kugeln[j]; if (a.drin || c.drin) continue;
      const dx = c.x - a.x, dz = c.z - a.z, d = Math.hypot(dx, dz); if (d >= 2 * r || d === 0) continue;
      const nx = dx / d, nz = dz / d, ueber = 2 * r - d; a.x -= nx * ueber / 2; a.z -= nz * ueber / 2; c.x += nx * ueber / 2; c.z += nz * ueber / 2;
      const rel = (a.vx - c.vx) * nx + (a.vz - c.vz) * nz; if (rel <= 0) continue;
      const imp = rel * 0.96; a.vx -= imp * nx; a.vz -= imp * nz; c.vx += imp * nx; c.vz += imp * nz;
      ereignis('kugel', a, c, imp);
    }
  }
  // Seiteneffet: nach der Bande dreht die Laufrichtung der Weißen (rechts getroffen → sie springt aus Sicht des Spielers nach rechts weg)
  function seitlich(k, s) { const a = -s * 0.3, c = Math.cos(a), sn = Math.sin(a), vx = k.vx, vz = k.vz; k.vx = vx * c - vz * sn; k.vz = vz * c + vx * sn; }
  // Strahl ab (x,z) in Richtung (dx,dz): erste Kugel oder Bande; an der Bande auch, ob dort eine Tasche ist
  function strahl(x, z, dx, dz, ohne) {
    let best = 9, ziel = null;
    for (const k of kugeln) {
      if (k.drin || k === ohne) continue;
      const px = k.x - x, pz = k.z - z, t = px * dx + pz * dz; if (t <= 0) continue;
      const q = px * px + pz * pz - t * t; if (q > 4 * r * r) continue; const tt = t - Math.sqrt(4 * r * r - q); if (tt < best) { best = tt; ziel = k; }
    }
    const tx = dx > 1e-6 ? (L / 2 - r - x) / dx : dx < -1e-6 ? (-L / 2 + r - x) / dx : 9, tz = dz > 1e-6 ? (B / 2 - r - z) / dz : dz < -1e-6 ? (-B / 2 + r - z) / dz : 9;
    const tb = Math.min(tx, tz);
    if (!ziel || tb < best) { const ex = x + dx * tb, ez = z + dz * tb; return { t: tb, ziel: null, wand: tx < tz ? 'x' : 'z', tasche: imMaul(ex, ez, r * 0.9) }; }
    return { t: best, ziel };
  }
  // Startgeschwindigkeit, damit eine Kugel nach der Strecke s noch vEnd hat (gleiches Reibungsmodell wie oben, rückwärts gerechnet)
  function vStart(s, vEnd) { let v = Math.max(0.01, vEnd), w = 0; const h = 0.004; for (let i = 0; i < 4000 && w < s; i++) { w += v * h; v += (0.32 + 0.15 * v) * h; } return v; }

  // ---------- Regeln ----------
  const anderer = (w) => (w === 'ich' ? 'er' : 'ich');
  const rest = (Sx, w) => kugeln.filter((k) => !k.drin && Sx.sorte[w] && sorte(k.n) === Sx.sorte[w]).length;
  // Welche Kugel muss zuerst getroffen werden? (offener Tisch: alles außer der 8)
  const sollSorte = (Sx, w) => (!Sx.sorte[w] ? 'offen' : rest(Sx, w) > 0 ? Sx.sorte[w] : 'acht');
  const erlaubt = (Sx, w, k) => { const s = sollSorte(Sx, w); return s === 'offen' ? k.n !== 8 && k.n !== 0 : sorte(k.n) === s; };
  const passt = (Sx, x, z) => x > -L / 2 + r && x < L / 2 - r && z > -B / 2 + r && z < B / 2 - r && !imMaul(x, z, r * 0.4) && kugeln.every((k) => k === weisse || k.drin || Math.hypot(k.x - x, k.z - z) > 2 * r + 0.002);

  let lauf = null;
  function spiel({ gegner = 'Kim', gegnerId = null, leicht = false, figur = null, zuZweit = false, namen = ['Blau', 'Rot'] } = {}) {
    return new Promise(async (ok) => {
      aufstellen(); demoLauf = null;
      const zwei = !!zuZweit;
      const S0 = lauf = { dran: 'ich', sorte: { ich: null, er: null }, ri: 0, kraft: 0, lade: false, phase: 'zielen', spin: { x: 0, y: 0 }, oben: false, t: 0, tasten: {}, gegner, leicht, zwei,
        namen: zwei ? { ich: namen[0], er: namen[1] } : { ich: 'Du', er: gegner }, versenkt: [], ersterKontakt: null, weisseDrin: false, ende: null, aus: 0, kiWarte: 0, ergebnis: null, anstoss: true, frei: false, stats: { ich: 0, er: 0 } };
      const p0 = steuerung.pos.clone(), yaw0 = steuerung.yaw || 0;
      steuerung.teleport(TX - L / 2 - 0.6, TZ, Math.PI / 2); steuerung.frei = false; steuerung.kameraAus = true;
      if (steuerung.figur && steuerung.figur.group) steuerung.figur.group.visible = false;
      let gf = null; if (!zwei) { try { gf = await holeFigur(gegnerId); } catch (e) { gf = null; } }
      if (gf && lauf === S0) { scene.add(gf.group); welt(L / 2 + 0.55, 0, B / 2 + 0.25, gf.group.position); gf.group.rotation.set(0, -Math.PI * 0.75, 0); gf.spiele && gf.spiele('Idle'); }
      S0.gf = gf; S0.hf = gf || (zwei ? null : figur);   // hf: Figur, die beim Warten den Queue hält
      if (lauf !== S0) return;
      // ---------- Anzeige ----------
      const hud = document.createElement('div'); hud.className = 'sb bl';
      hud.innerHTML = '<div class="sb-tafel"><div class="sb-t wir" data-t="t0"><b data-t="n0"></b><span class="bl-ku" data-t="k0"></span></div><div class="sb-mitte"><i>🎱</i><small data-t="zug"></small></div><div class="sb-t die" data-t="t1"><span class="bl-ku" data-t="k1"></span><b data-t="n1"></b></div></div>' +
        '<div class="sb-msg" data-t="msg"></div>' +
        '<div class="bl-fein hud-interactive" data-k="fein"><b>FEIN</b></div>' +
        '<div class="bl-kraft hud-interactive" data-k="kraft"><i data-t="fuell"></i><u data-t="queue"></u><b data-t="prozent">STOSS</b></div>' +
        '<div class="bl-spin hud-interactive" data-k="spin"><i data-t="punkt"></i><b>EFFET</b></div>' +
        '<button type="button" class="sb-k gross bl-ok hud-interactive" data-k="ok" hidden>Hier ablegen</button>' +
        '<div class="sb-tipp"><span class="pc">' + '<kbd>←</kbd><kbd>→</kbd> zielen (<kbd>Shift</kbd> = fein) · <kbd>↑</kbd><kbd>↓</kbd> Effet vor/zurück · <kbd>Q</kbd><kbd>E</kbd> Effet seitlich · <kbd>C</kbd> Ansicht · <kbd>Leertaste</kbd> halten = Kraft, loslassen = Stoß' + '</span><span class="touch">' + 'Tippen oder wischen = zielen · links fein drehen · rechts den Queue nach unten ziehen, loslassen = Stoß' + '</span></div>' +
        '<button type="button" class="sb-weg bl-sicht hud-interactive" data-k="sicht">Ansicht</button>' +
        '<button type="button" class="sb-weg hud-interactive" data-k="weg">Aufhören</button>';
      const hudRootEl = hudRoot || document.body;
      hudRootEl.appendChild(hud); hudRootEl.classList.add('sb-modus');
      const $ = (n) => hud.querySelector('[data-t="' + n + '"]'), K = (n) => hud.querySelector('[data-k="' + n + '"]');
      $('n0').textContent = S0.namen.ich; $('n1').textContent = S0.namen.er;
      let msgT = 0;
      S0.msg = (t, farbe = '#fff', sek = 2.2) => { const m = $('msg'); m.textContent = t; m.style.color = farbe; m.classList.remove('neu'); void m.offsetWidth; m.classList.add('neu'); msgT = sek; };
      S0.msgTick = (dt) => { if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').textContent = ''; } };
      const FB = { ich: zwei ? '#9fd0ff' : '#ffd166', er: '#ffb0bb' };
      S0.farbe = (w) => FB[w];
      S0.tafel = () => {
        for (const [w, i] of [['ich', 0], ['er', 1]]) {
          const so = S0.sorte[w], el = $('k' + i);
          if (!so) el.innerHTML = '<em>' + (S0.anstoss ? '' : 'offen') + '</em>';
          else {
            const nr = so === 'volle' ? [1, 2, 3, 4, 5, 6, 7] : [9, 10, 11, 12, 13, 14, 15];
            el.innerHTML = nr.map((n) => '<i class="bl-k' + (n > 8 ? ' h' : '') + (kugeln[n].drin ? ' weg' : '') + '" style="--f:' + FARBE[n > 8 ? n - 8 : n] + '"></i>').join('') + (rest(S0, w) === 0 ? '<i class="bl-k acht"></i>' : '');
          }
          $('t' + i).classList.toggle('dran', S0.dran === w && S0.phase !== 'aus');
        }
        $('zug').textContent = S0.anstoss ? 'Anstoß' : S0.frei ? 'Freie Kugel' : S0.dran === 'ich' && !zwei ? 'Du bist dran' : S0.namen[S0.dran] + ' ist dran';
      };
      S0.tafel();
      S0.ui = { $, K, hud };
      // Spin-Kugel
      const spinPunkt = () => { const p = $('punkt'); p.style.setProperty('--x', S0.spin.x.toFixed(2)); p.style.setProperty('--y', (-S0.spin.y).toFixed(2)); };
      S0.spinPunkt = spinPunkt; spinPunkt();
      const mensch = () => !S0.demo && (S0.dran === 'ich' || zwei) && S0.phase === 'zielen';
      S0.mensch = () => !S0.demo && (S0.dran === 'ich' || zwei);
      const spinSetzen = (e) => {
        const b = K('spin').getBoundingClientRect(), rx = (e.clientX - b.left - b.width / 2) / (b.width / 2), ry = (e.clientY - b.top - b.height / 2) / (b.height / 2);
        let x = rx / 0.8, y = -ry / 0.8; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
        if (Math.hypot(x, y) < 0.18) { x = 0; y = 0; }
        S0.spin = { x: Math.round(x * 20) / 20, y: Math.round(y * 20) / 20 }; spinPunkt();
      };
      let spinZug = false;
      K('spin').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (!mensch()) return; spinZug = true; try { K('spin').setPointerCapture(e.pointerId); } catch (x) { /* egal */ } spinSetzen(e); });
      K('spin').addEventListener('pointermove', (e) => { if (spinZug) spinSetzen(e); });
      K('spin').addEventListener('pointerup', () => { spinZug = false; });
      K('spin').addEventListener('pointercancel', () => { spinZug = false; });
      // Feinrad
      let fein = null, feinPos = 0;
      K('fein').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fein = e.clientY; try { K('fein').setPointerCapture(e.pointerId); } catch (x) { /* egal */ } });
      K('fein').addEventListener('pointermove', (e) => { if (fein === null) return; const dy = e.clientY - fein; fein = e.clientY; if (!mensch()) return; S0.ri += dy * 0.0006; feinPos += dy; K('fein').style.setProperty('--p', feinPos.toFixed(0) + 'px'); });
      const feinAus = () => { fein = null; };
      K('fein').addEventListener('pointerup', feinAus); K('fein').addEventListener('pointercancel', feinAus);
      // Kraft: Queue nach unten ziehen, loslassen = Stoß; zurück nach oben = abbrechen
      let zug = null;
      K('kraft').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (!mensch()) return; zug = { y: e.clientY, h: K('kraft').clientHeight || 300 }; try { K('kraft').setPointerCapture(e.pointerId); } catch (x) { /* egal */ } S0.kraft = 0; S0.zieht = true; });
      K('kraft').addEventListener('pointermove', (e) => { if (!zug || !mensch()) return; S0.kraft = Math.max(0, Math.min(1, (e.clientY - zug.y) / (zug.h * 0.8))); });
      K('kraft').addEventListener('pointerup', () => { if (!zug) return; zug = null; S0.zieht = false; if (mensch() && S0.kraft >= 0.03) stoss(S0); else S0.kraft = 0; });
      K('kraft').addEventListener('pointercancel', () => { zug = null; S0.zieht = false; S0.kraft = 0; });
      K('ok').addEventListener('click', (e) => { e.stopPropagation(); ablegen(S0); });
      K('sicht').addEventListener('click', (e) => { e.stopPropagation(); S0.oben = !S0.oben; });
      K('weg').addEventListener('click', (e) => { e.stopPropagation(); S0.ende(); });
      // Tastatur
      const effetTaste = (dx, dy) => { if (!mensch()) return; S0.spin.x = Math.max(-1, Math.min(1, S0.spin.x + dx)); S0.spin.y = Math.max(-1, Math.min(1, S0.spin.y + dy)); const l = Math.hypot(S0.spin.x, S0.spin.y); if (l > 1) { S0.spin.x /= l; S0.spin.y /= l; } spinPunkt(); };
      const runter = (e) => {
        const c = e.code, platz = S0.phase === 'platzieren' && S0.mensch();
        if (c === 'Escape') { e.preventDefault(); e.stopPropagation(); S0.ende(); return; }
        if (platz && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS'].includes(c)) { e.preventDefault(); e.stopPropagation(); S0.tasten[c] = true; return; }
        if (platz && ['Enter', 'NumpadEnter', 'Space'].includes(c)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) ablegen(S0); return; }
        if (['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(c)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) effetTaste(0, /Up|W/.test(c) ? 0.5 : -0.5); return; }
        if (c === 'KeyQ' || c === 'KeyE') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) effetTaste(c === 'KeyE' ? 0.5 : -0.5, 0); return; }
        if (c === 'KeyC') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) S0.oben = !S0.oben; return; }
        if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD', 'Space', 'ShiftLeft', 'ShiftRight'].includes(c)) {
          e.preventDefault(); e.stopPropagation(); S0.tasten[c] = true;
          if (c === 'Space' && !e.repeat && mensch()) { S0.lade = true; S0.kraft = 0; S0.t = 0; }
        }
      };
      const hoch = (e) => { S0.tasten[e.code] = false; if (e.code === 'Space' && S0.lade) stoss(S0); };
      // Finger/Maus auf dem Tisch: tippen = dorthin zielen, wischen = drehen (von oben: Richtung zum Finger); bei freier Kugel: Weiße verschieben
      let zieh = null;
      const pdown = (e) => { zieh = { x: e.clientX, y: e.clientY, t: performance.now(), ri: S0.ri, bewegt: false }; if (S0.phase === 'platzieren' && S0.mensch()) handZu(e); };
      const pmove = (e) => {
        if (!zieh) return;
        if (Math.hypot(e.clientX - zieh.x, e.clientY - zieh.y) > 7) zieh.bewegt = true;
        if (S0.phase === 'platzieren' && S0.mensch()) { handZu(e); return; }
        if (!zieh.bewegt || !mensch() || S0.lade || S0.zieht) return;
        if (S0.oben) { const p = tischPunkt(e); if (p) S0.ri = Math.atan2(p.z - weisse.z, p.x - weisse.x); }
        else S0.ri = zieh.ri + (e.clientX - zieh.x) * 0.0035;
      };
      const pup = (e) => {
        if (zieh && !zieh.bewegt && performance.now() - zieh.t < 400 && mensch() && !S0.lade && !S0.zieht) {
          const p = tischPunkt(e);
          if (p) { const k = kugeln.find((q) => !q.drin && q !== weisse && Math.hypot(q.x - p.x, q.z - p.z) < r * 1.6); const zx = k ? k.x : p.x, zz = k ? k.z : p.z; if (Math.hypot(zx - weisse.x, zz - weisse.z) > r * 1.5) S0.ri = Math.atan2(zz - weisse.z, zx - weisse.x); }
        }
        zieh = null;
      };
      const handZu = (e) => { const p = tischPunkt(e); if (!p) return; S0.hand = { x: Math.max(-L / 2 + r, Math.min(L / 2 - r, p.x)), z: Math.max(-B / 2 + r, Math.min(B / 2 - r, p.z)) }; };
      document.addEventListener('keydown', runter, true); document.addEventListener('keyup', hoch, true);
      if (canvas) { canvas.addEventListener('pointerdown', pdown); canvas.addEventListener('pointermove', pmove); canvas.addEventListener('pointerup', pup); canvas.addEventListener('pointercancel', pup); }
      S0.ende = () => {
        if (lauf !== S0) return; lauf = null; hud.remove(); hudRootEl.classList.remove('sb-modus');
        document.removeEventListener('keydown', runter, true); document.removeEventListener('keyup', hoch, true);
        if (canvas) { canvas.removeEventListener('pointerdown', pdown); canvas.removeEventListener('pointermove', pmove); canvas.removeEventListener('pointerup', pup); canvas.removeEventListener('pointercancel', pup); }
        if (S0.gf) scene.remove(S0.gf.group);
        if (S0.hf && S0.hf.hand) { S0.hf.hand.R.w = 0; S0.hf.hand.L.w = 0; }
        gQ.visible = false;
        HILFEN.forEach((o) => { o.visible = false; }); for (const m of lampen) m.visible = true;
        if (steuerung.figur && steuerung.figur.group) steuerung.figur.group.visible = true;
        steuerung.kameraAus = false; steuerung.frei = true; steuerung.teleport(p0.x, p0.z, yaw0); if (rr && rr.setDof) rr.setDof(0);
        ok(S0.ergebnis || { gewonnen: false, abbruch: true, zuZweit: zwei });
      };
      S0.msg(zwei ? namen[0] + ' hat den Anstoß' : 'Du hast den Anstoß', S0.farbe('ich'), 2.4);
      zielAuf(S0);
    });
  }
  // Raycast vom Finger auf die Tischebene (Kugelmitte)
  const rc = new THREE.Raycaster(), ndc = new THREE.Vector2(), ebene = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(T + r)), treff = new THREE.Vector3();
  function tischPunkt(e) {
    const el = canvas || (rr && rr.renderer && rr.renderer.domElement); if (!el) return null;
    const b = el.getBoundingClientRect(); ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    rc.setFromCamera(ndc, camera); if (!rc.ray.intersectPlane(ebene, treff)) return null;
    return { x: treff.x - TX, z: treff.z - TZ };
  }
  // Neue Aufnahme: Queue zeigt auf eine erlaubte Kugel
  function zielAuf(Sx) {
    const k = kugeln.find((q) => !q.drin && q !== weisse && erlaubt(Sx, Sx.dran, q)) || kugeln.find((q) => !q.drin && q !== weisse);
    if (Sx.anstoss) Sx.ri = Math.atan2(kugeln[1].z - weisse.z, kugeln[1].x - weisse.x);
    else if (k) Sx.ri = Math.atan2(k.z - weisse.z, k.x - weisse.x);
  }
  function ablegen(Sx) {
    if (Sx.phase !== 'platzieren') return;
    const h = Sx.hand || { x: weisse.x, z: weisse.z };
    if (!passt(Sx, h.x, h.z)) { if (Sx.msg && !Sx.demo) Sx.msg('Da ist kein Platz', '#ff8a8a', 1.2); return; }
    weisse.x = h.x; weisse.z = h.z; weisse.drin = false; weisse.m.visible = true; zeige(weisse);
    Sx.phase = 'zielen'; Sx.frei = false; Sx.hand = null; handRing.visible = false; Sx.kraft = 0; Sx.kiWarte = 1.2; Sx.kiPlan = null;
    zielAuf(Sx); if (Sx.tafel) Sx.tafel();
    if (Sx.ui) Sx.ui.K('ok').hidden = true;
  }
  function stoss(Sx) {
    Sx.lade = false; Sx.zieht = false; if (Sx.kraft < 0.03) { Sx.kraft = 0; return; }
    Sx.phase = 'stoss'; Sx.stossT = 0; Sx.stossKraft = Sx.kraft;
  }
  function stossLos(Sx) {
    const kraft = Sx.stossKraft, v = 0.4 + kraft * 3.6; weisse.vx = Math.cos(Sx.ri) * v; weisse.vz = Math.sin(Sx.ri) * v;
    const sp = Sx.spin || { x: 0, y: 0 };
    weisse.seit = sp.x * (0.55 + 0.45 * kraft);
    if (!Sx.demo) { Sx.spin = { x: 0, y: 0 }; if (Sx.spinPunkt) Sx.spinPunkt(); }
    Sx.phase = 'rollen'; Sx.t = 0; Sx.versenkt = []; Sx.ersterKontakt = null; Sx.weisseDrin = false; Sx.banden = 0;
    Sx.stossRi = Sx.ri; Sx.spinJetzt = sp.y; Sx.start = { x: weisse.x, z: weisse.z }; Sx.restVor = rest(Sx, Sx.dran); Sx.sorteVor = sollSorte(Sx, Sx.dran);
    if (!Sx.demo) { ton('klack'); vib(14); wucht.treffer(weisse.m.getWorldPosition(new THREE.Vector3()), 0.2 + 0.6 * kraft, { farbe: '#ffffff', mass: 0.2, n: 6, stopp: 0, ton: kraft > 0.55 }); } hilfenAus();
  }
  // ---------- Gegner (KI) ----------
  const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += Math.random(); return (u - 3) / Math.sqrt(0.5); };
  const frei = (ax, az, bx, bz, ohne) => kugeln.every((k) => { if (k.drin || ohne.includes(k)) return true; const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1e-9, t = ((k.x - ax) * dx + (k.z - az) * dz) / l2; if (t < 0 || t > 1) return true; return Math.hypot(ax + dx * t - k.x, az + dz * t - k.z) > 2 * r + 0.002; });
  function kiStoesse(Sx, wer) {   // alle machbaren Stöße: eigene Kugel × Tasche (Geisterkugel), frei, Kraft passend zur Strecke
    const ziele = kugeln.filter((k) => !k.drin && k !== weisse && erlaubt(Sx, wer, k)), out = [];
    for (const k of ziele) for (const t of TASCHEN) {
      const dx = t.x - k.x, dz = t.z - k.z, d = Math.hypot(dx, dz); if (d < 1e-3) continue;
      const ux = dx / d, uz = dz / d;
      if (t.rad === TASCHE[1] && Math.abs(uz) < 0.45) continue;   // Mitteltasche nur von schräg vorn
      const gx = k.x - ux * 2 * r, gz = k.z - uz * 2 * r;
      const ax = gx - weisse.x, az = gz - weisse.z, a = Math.hypot(ax, az); if (a < 1e-3) continue;
      const cut = (ax * ux + az * uz) / a; if (cut < 0.28) continue;
      if (!frei(weisse.x, weisse.z, gx, gz, [weisse, k]) || !frei(k.x, k.z, t.x, t.z, [k])) continue;
      const vObj = vStart(d, 0.32), vc = vObj / (cut * 0.96), v0 = vStart(a, vc) * 1.06, kraft = (v0 - 0.4) / 3.6; if (kraft > 1) continue;
      const wert = cut * cut / (0.25 + a * 0.8 + d) * (t.rad === TASCHE[0] ? 1.1 : 0.9);
      out.push({ wert, ri: Math.atan2(az, ax), kraft: Math.max(0.07, kraft), cut, k });
    }
    return out;
  }
  function kiZielen(Sx, wer = 'er') {
    if (Sx.anstoss) return { ri: Math.atan2(kugeln[1].z - weisse.z + (Math.random() - 0.5) * 0.02, kugeln[1].x - weisse.x), kraft: 0.92 + Math.random() * 0.08, spin: { x: 0, y: -0.2 } };
    const st = kiStaerke(Sx);
    let best = null;
    for (const s of kiStoesse(Sx, wer)) if (!best || s.wert > best.wert) best = s;
    let spin = { x: 0, y: 0 };
    if (best) { if (best.cut > 0.96) spin = { x: 0, y: -0.45 }; else if (best.cut < 0.6) spin = { x: 0, y: 0.3 }; }
    if (!best) {   // kein sicherer Stoß: eigene Kugel direkt anspielen, wenn möglich frei
      const ziele = kugeln.filter((k) => !k.drin && k !== weisse && erlaubt(Sx, wer, k));
      const frei1 = ziele.filter((k) => frei(weisse.x, weisse.z, k.x, k.z, [weisse, k]));
      const l = frei1.length ? frei1 : ziele.length ? ziele : kugeln.filter((k) => !k.drin && k !== weisse);
      const k = l.reduce((p, q) => (Math.hypot(q.x - weisse.x, q.z - weisse.z) < Math.hypot(p.x - weisse.x, p.z - weisse.z) ? q : p));
      best = { ri: Math.atan2(k.z - weisse.z, k.x - weisse.x) + (Math.random() - 0.5) * 0.02, kraft: 0.3 + Math.random() * 0.15 };
    }
    return { ri: best.ri + gauss() * 0.0085 / st, kraft: Math.min(1, best.kraft * (1 + gauss() * 0.05 / st)), spin };
  }
  const kiStaerke = (Sx) => (Sx.leicht ? 0.55 : 1) * (Sx.demo ? 0.8 : 1);
  function kiAblegen(Sx, wer) {   // freie Kugel: Platz suchen, von dem ein guter Stoß geht
    const ox = weisse.x, oz = weisse.z; let best = null;
    const probe = (x, z) => { if (!passt(Sx, x, z)) return; weisse.x = x; weisse.z = z; const s = kiStoesse(Sx, wer); for (const q of s) if (!best || q.wert > best.wert) best = { wert: q.wert, x, z }; };
    for (const k of kugeln) if (!k.drin && k !== weisse && erlaubt(Sx, wer, k)) for (const t of TASCHEN) {
      const dx = t.x - k.x, dz = t.z - k.z, d = Math.hypot(dx, dz) || 1; for (const ab of [0.18, 0.3]) probe(k.x - dx / d * (2 * r + ab), k.z - dz / d * (2 * r + ab) + (Math.random() - 0.5) * 0.02);
    }
    for (let i = 0; i < 25; i++) probe((Math.random() - 0.5) * (L - 4 * r), (Math.random() - 0.5) * (B - 4 * r));
    weisse.x = ox; weisse.z = oz;
    if (best) return { x: best.x, z: best.z };
    for (const [x, z] of [[-L / 4, 0], [-L / 4, 0.1], [-L / 4, -0.1], [0, 0], [L / 4, 0.15]]) if (passt(Sx, x, z)) return { x, z };
    return { x: -L / 4, z: 0 };
  }
  // ---------- Auswertung nach dem Stoß ----------
  function auswerten(Sx) {
    const wer = Sx.dran, gegen = anderer(wer), nm = (w) => Sx.namen ? Sx.namen[w] : w, ichSicht = !Sx.demo && !Sx.zwei;
    const objekt = Sx.versenkt.filter((k) => k !== weisse);
    const acht = objekt.some((k) => k.n === 8);
    let foul = null;
    if (Sx.weisseDrin) foul = 'Weiße versenkt';
    else if (!Sx.ersterKontakt) foul = 'Keine Kugel getroffen';
    else if (!Sx.anstoss) {
      const soll = Sx.sorteVor;
      if (soll === 'offen' && Sx.ersterKontakt.n === 8) foul = 'Die 8 zuerst getroffen';
      else if (soll !== 'offen' && sorte(Sx.ersterKontakt.n) !== soll) foul = 'Falsche Kugel zuerst';
    }
    // Die 8
    if (acht) {
      if (Sx.anstoss) {   // beim Anstoß: 8 kommt zurück auf den Fußpunkt
        const k8 = kugeln[8]; k8.drin = false; k8.fall = 0; k8.m.visible = true; k8.vx = k8.vz = 0;
        for (let i = 0; i < 20; i++) { const x = L / 4 + i * 0.03, z = 0; if (kugeln.every((k) => k === k8 || k.drin || Math.hypot(k.x - x, k.z - z) > 2 * r + 0.002)) { k8.x = x; k8.z = z; break; } }
        zeige(k8);
      } else {
        const gewinnt = !foul && Sx.sorte[wer] && Sx.restVor === 0;
        const sieger = gewinnt ? wer : gegen;
        return spielEnde(Sx, sieger, gewinnt ? '' : foul ? 'Die 8 mit Foul' : 'Die 8 zu früh');
      }
    }
    // Sorte festlegen (offener Tisch, nicht beim Anstoß)
    const eigenDrin = objekt.filter((k) => k.n !== 8);
    if (!Sx.anstoss && !foul && !Sx.sorte[wer] && eigenDrin.length) {
      const sw = sorte(eigenDrin[0].n); Sx.sorte[wer] = sw; Sx.sorte[gegen] = sw === 'volle' ? 'halbe' : 'volle';
      if (!Sx.demo) Sx.msg((wer === 'ich' && ichSicht ? 'Du spielst ' : nm(wer) + ' spielt ') + (sw === 'volle' ? 'die Vollen (1–7)' : 'die Halben (9–15)'), Sx.farbe(wer), 2.4);
    }
    const legal = eigenDrin.filter((k) => !Sx.sorte[wer] || sorte(k.n) === Sx.sorte[wer]).length;
    if (Sx.stats) Sx.stats[wer] = (Sx.stats[wer] || 0) + legal;
    if (!Sx.demo) {   // Werte für den Spielbericht
      const B = Sx.bst || (Sx.bst = { ich: { stoesse: 0, kugeln: 0, fouls: 0, serie: 0, lauf: 0 }, er: { stoesse: 0, kugeln: 0, fouls: 0, serie: 0, lauf: 0 } }), b = B[wer];
      b.stoesse++; if (foul) b.fouls++; if (!foul) b.kugeln += legal;
      b.lauf = !foul && legal ? b.lauf + legal : 0; b.serie = Math.max(b.serie, b.lauf);
      if (wer === 'ich' && !Sx.zwei && b.lauf >= 3) Sx.msg('🔥 ' + b.lauf + ' Kugeln am Stück!', '#ffd166', 1.6);
    }
    const weiter = !foul && (Sx.anstoss ? eigenDrin.length > 0 : eigenDrin.some((k) => !Sx.sorte[wer] || sorte(k.n) === Sx.sorte[wer]));
    Sx.anstoss = false;
    if (!weiter) Sx.dran = gegen;
    if (foul) {
      Sx.frei = true; Sx.phase = 'platzieren'; Sx.hand = { x: Sx.weisseDrin ? -L / 4 : weisse.x, z: Sx.weisseDrin ? 0 : weisse.z };
      if (!passt(Sx, Sx.hand.x, Sx.hand.z)) Sx.hand = kiAblegen(Sx, Sx.dran);
      weisse.drin = true; weisse.m.visible = false;   // liegt „in der Hand“
      Sx.kiWarte = 1.0; Sx.kiPlan = null;
      if (!Sx.demo) {
        Sx.msg('Foul: ' + foul + ' – ' + (Sx.dran === 'ich' && ichSicht ? 'freie Kugel für dich' : 'freie Kugel für ' + nm(Sx.dran)), '#ff8a8a', 2.8);
        ton('klack'); if (Sx.ui) Sx.ui.K('ok').hidden = !Sx.mensch();
      }
    } else {
      Sx.phase = 'zielen'; Sx.kiWarte = 1.3; Sx.kiPlan = null;
      if (!Sx.demo && weiter && eigenDrin.length) Sx.msg(eigenDrin.length > 1 ? eigenDrin.length + ' Kugeln drin – weiter!' : 'Drin – weiter!', Sx.farbe(wer), 1.5);
      else if (!Sx.demo && !weiter) Sx.msg(Sx.dran === 'ich' && ichSicht ? 'Du bist dran' : nm(Sx.dran) + ' ist dran', Sx.farbe(Sx.dran), 1.5);
      if (rest(Sx, Sx.dran) === 0 && Sx.sorte[Sx.dran] && !Sx.demo) Sx.msg((Sx.dran === 'ich' && ichSicht ? 'Jetzt du: ' : nm(Sx.dran) + ': ') + 'die 8!', '#ffd166', 2.0);
      zielAuf(Sx);
    }
    Sx.kraft = 0; if (Sx.tafel) Sx.tafel();
  }
  function spielEnde(Sx, sieger, grund) {
    const nm = (w) => Sx.namen ? Sx.namen[w] : w;
    Sx.phase = 'aus'; Sx.aus = 3.4;
    if (Sx.demo) { Sx.aus = 2.8; return; }
    const ichGewinne = sieger === 'ich';
    Sx.ergebnis = Sx.zwei ? { zuZweit: true, sieger: nm(sieger), blau: ichGewinne, gewonnen: false } : { gewonnen: ichGewinne, st: Sx.bst || null };
    const text = Sx.zwei ? '🏆 ' + nm(sieger) + ' gewinnt!' : ichGewinne ? '🏆 Gewonnen! Die 8 ist drin.' : nm(sieger) + ' gewinnt';
    if ((ichGewinne || Sx.zwei) && ui && ui.konfetti) ui.konfetti(60);
    Sx.msg((grund ? grund + ' – ' : '') + text, Sx.zwei ? Sx.farbe(sieger) : ichGewinne ? '#ffd166' : '#ffb0bb', 3.4);
    ton(ichGewinne || Sx.zwei ? 'melodie2' : 'klack'); vib(ichGewinne ? 30 : 10);
    if (Sx.gf && Sx.gf.spiele) Sx.gf.spiele(ichGewinne ? 'Idle' : 'Jubeln', { einmal: true });
    if (Sx.tafel) Sx.tafel();
  }
  // Gegner:in wartet mit eigenem Queue in der Hand (Hand-IK der Figur, wie beim Kicker die Griffe). Ist sie dran, liegt der Queue am Tisch.
  const gQ = new THREE.Group(); gQ.name = 'gegnerQueue'; gQ.visible = false; scene.add(gQ);
  { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.013, 1.42, 10), std('#d9b47a', { roughness: 0.4 })); st.position.y = 0.71; st.castShadow = true; gQ.add(st);
    const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.0135, 0.015, 0.45, 10), std('#2b1a12', { roughness: 0.4 })); gr.position.y = 0.24; gQ.add(gr);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.0062, 0.0062, 0.014, 10), std('#3a6fd0')); sp.position.y = 1.427; gQ.add(sp); }
  const qF = new THREE.Vector3(), qS = new THREE.Vector3(), qB = new THREE.Vector3(), qD = new THREE.Vector3(), qSh = new THREE.Vector3(), qUp = new THREE.Vector3(0, 1, 0);
  function gegnerHaelt(Sx, dt) {
    const gf = Sx.hf, halte = Sx.dran !== 'er' && Sx.phase !== 'aus';
    Sx.gw = Math.max(0, Math.min(1, (Sx.gw || 0) + (halte ? dt * 3 : -dt * 4)));
    gQ.visible = Sx.gw > 0.35;
    for (const sd of ['R', 'L']) gf.hand[sd].w = Sx.gw;
    if (Sx.gw <= 0) return;
    const P = gf.group.position, ry = gf.group.rotation.y;
    qF.set(Math.sin(ry), 0, Math.cos(ry));
    if (!gf.schulter('R', qSh)) return;
    qS.set(qSh.x - P.x, 0, qSh.z - P.z); qS.addScaledVector(qF, -qS.dot(qF)); if (qS.lengthSq() < 1e-6) return; qS.normalize();   // zeigt zur rechten Seite
    qB.copy(P).addScaledVector(qS, 0.11).addScaledVector(qF, 0.34); qB.y = 0.01;   // Fuß des Queues am Boden
    qD.set(0, 1.42, 0).addScaledVector(qF, -0.14).addScaledVector(qS, -0.02).normalize();   // Spitze leicht zum Körper geneigt
    gQ.position.copy(qB); gQ.quaternion.setFromUnitVectors(qUp, qD);
    for (const [sd, tief, seite] of [['R', 0.18, -1], ['L', 0.34, 1]]) {
      const H = gf.hand[sd], h = Math.max(0.5, qSh.y - tief);
      H.ziel = (H.ziel || new THREE.Vector3()).copy(qB).addScaledVector(qD, (h - qB.y) / qD.y);
      H.richtung = (H.richtung || new THREE.Vector3()).copy(qF).addScaledVector(qS, seite * -0.3).normalize(); H.ziel.addScaledVector(H.richtung, -0.075);
      H.flaeche = (H.flaeche || new THREE.Vector3()).copy(qS).multiplyScalar(seite);
      H.pol = (H.pol || new THREE.Vector3()).set(0, -1, 0).addScaledVector(qS, sd === 'R' ? 0.5 : -0.4).addScaledVector(qF, -0.3);
      H.faust = 0.95; H.zeige = 0; H.daumenHoch = false;
    }
  }

  const ziel = new THREE.Vector3(), cam = new THREE.Vector3(), _q = new THREE.Quaternion(), _ax = new THREE.Vector3();
  const obenCam = () => {
    const tv = Math.tan(camera.fov * Math.PI / 360), asp = camera.aspect || 1.33;
    const H = Math.max((L / 2 + 0.24) / (tv * asp), (B / 2 + 0.2) / tv) * 1.03;
    cam.set(TX, T + H, TZ + H * 0.2); ziel.set(TX, T, TZ + 0.03); obenJetzt = true;   // leicht schräg: oben bleibt stabil die lange Seite
  };
  let obenJetzt = false;
  const winkel = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  function vorschauZeigen(Sx) {
    const dx = Math.cos(Sx.ri), dz = Math.sin(Sx.ri);
    const s1 = strahl(weisse.x, weisse.z, dx, dz, weisse), ex = weisse.x + dx * s1.t, ez = weisse.z + dz * s1.t;
    strich(sLauf, weisse.x, weisse.z, ex, ez);
    welt(ex, T + 0.0025, ez, geistRing.position); geistRing.visible = true;
    if (s1.ziel) {
      const k = s1.ziel, ok = Sx.anstoss || erlaubt(Sx, Sx.dran, k);
      geistRing.material.color.set(ok ? '#ffffff' : '#ff5a5a'); geist.material.color.set(ok ? '#ffffff' : '#ff5a5a');
      welt(ex, T + r, ez, geist.position); geist.visible = true;
      const nx = k.x - ex, nz = k.z - ez, nl = Math.hypot(nx, nz) || 1, un = nx / nl, vn = nz / nl;
      const s2 = strahl(k.x, k.z, un, vn, k), lo = Math.min(s2.t, Sx.leicht ? 0.9 : 0.45);
      strich(sObjekt, k.x, k.z, k.x + un * lo, k.z + vn * lo, 0.006);
      // Weiße nach dem Treffer: Tangente + Effet (Nachläufer nach vorn, Rückläufer zurück)
      const dn = dx * un + dz * vn, sp = Sx.spin ? Sx.spin.y : 0;
      let wx = dx - dn * un + 0.04 * dn * un + sp * 0.6 * dn * dx, wz = dz - dn * vn + 0.04 * dn * vn + sp * 0.6 * dn * dz; const wl = Math.hypot(wx, wz);
      if (wl > 0.05) { wx /= wl; wz /= wl; const s3 = strahl(ex, ez, wx, wz, weisse), lw = Math.min(s3.t, 0.3 * Math.min(1, wl * 1.6) + 0.04); strich(sWeiss, ex, ez, ex + wx * lw, ez + wz * lw); } else sWeiss.visible = false;
      sBande.visible = false;
    } else {
      geist.visible = false; geistRing.material.color.set('#ffffff'); sObjekt.visible = false; sWeiss.visible = false;
      if (!s1.tasche) {
        const k = { vx: s1.wand === 'x' ? -dx : dx, vz: s1.wand === 'z' ? -dz : dz }; if (Sx.spin && Sx.spin.x) seitlich(k, Sx.spin.x * 0.8);
        const s3 = strahl(ex, ez, k.vx, k.vz, weisse), lb = Math.min(s3.t, 0.5); strich(sBande, ex, ez, ex + k.vx * lb, ez + k.vz * lb);
      } else sBande.visible = false;
    }
  }
  function anzeigen(Sx) {   // Kraft-Queue, wartende Knöpfe
    if (!Sx.ui) return;
    const { $, K, hud } = Sx.ui, k = Sx.phase === 'zielen' || Sx.phase === 'stoss' ? Sx.kraft : 0, kr = Math.round(k * 100);
    if (Sx._kr !== kr) { Sx._kr = kr; $('fuell').style.height = kr + '%'; $('queue').style.transform = 'translateY(' + (k * 38).toFixed(1) + '%)'; $('prozent').textContent = kr ? kr + '%' : 'STOSS'; }
    const warte = !Sx.mensch() || Sx.phase !== 'zielen';
    if (Sx._warte !== warte) { Sx._warte = warte; hud.classList.toggle('bl-warte', warte); }
    const okZeigen = Sx.phase === 'platzieren' && Sx.mensch();
    if (K('ok').hidden === okZeigen) K('ok').hidden = !okZeigen;
  }
  function tick(dt, Sx = lauf) {
    if (!Sx) return;
    if (Sx.hf && Sx.hf.hand && Sx.hf.armOk && Sx.hf.schulter) gegnerHaelt(Sx, Math.min(dt, 0.1));
    const demo = !!Sx.demo, mensch = !demo && (Sx.dran === 'ich' || Sx.zwei);
    dt = Math.min(dt, 0.04); Sx.t += dt; obenJetzt = false;
    if (Sx.msgTick) Sx.msgTick(dt);
    // fallende Kugeln
    for (const k of kugeln) if (k.drin && k.fall > 0) { k.fall -= dt; k.x += k.vx * dt; k.z += k.vz * dt; welt(k.x, T + r - (0.35 - k.fall) * 0.4, k.z, k.m.position); if (k.fall <= 0) k.m.visible = false; }
    if (Sx.phase === 'aus') {
      Sx.aus -= dt;
      if (Sx.aus <= 0) { if (demo) { aufstellen(); Object.assign(Sx, { phase: 'zielen', dran: 'ich', sorte: { ich: null, er: null }, kiWarte: 2, kiPlan: null, anstoss: true, frei: false }); } else { Sx.ende(); return; } }
    }
    if (Sx.phase === 'platzieren') {
      queue.visible = false; hilfenAus();
      if (!Sx.hand) Sx.hand = { x: -L / 4, z: 0 };
      if (mensch) {
        const t = Sx.tasten, mx = (t.ArrowRight || t.KeyD ? 1 : 0) - (t.ArrowLeft || t.KeyA ? 1 : 0), mz = (t.ArrowDown || t.KeyS ? 1 : 0) - (t.ArrowUp || t.KeyW ? 1 : 0);
        Sx.hand.x = Math.max(-L / 2 + r, Math.min(L / 2 - r, Sx.hand.x + mx * dt * 0.5)); Sx.hand.z = Math.max(-B / 2 + r, Math.min(B / 2 - r, Sx.hand.z + mz * dt * 0.5));
      } else {
        Sx.kiWarte -= dt; if (!Sx.kiHand) Sx.kiHand = kiAblegen(Sx, Sx.dran);
        Sx.hand.x += (Sx.kiHand.x - Sx.hand.x) * Math.min(1, dt * 4); Sx.hand.z += (Sx.kiHand.z - Sx.hand.z) * Math.min(1, dt * 4);
        if (Sx.kiWarte <= 0) { Sx.hand = { x: Sx.kiHand.x, z: Sx.kiHand.z }; Sx.kiHand = null; ablegen(Sx); }
      }
      if (Sx.phase === 'platzieren') {
        weisse.m.visible = true; welt(Sx.hand.x, T + r, Sx.hand.z, weisse.m.position);
        if (!demo) { welt(Sx.hand.x, T + 0.0025, Sx.hand.z, handRing.position); handRing.material.color.set(passt(Sx, Sx.hand.x, Sx.hand.z) ? '#7CFC9A' : '#ff5a5a'); handRing.visible = true; }
        obenCam();
      }
    }
    if (Sx.phase === 'zielen' || Sx.phase === 'stoss') {
      handRing.visible = false;
      if (Sx.phase === 'zielen') {
        if (mensch) {
          const dir = (Sx.tasten.ArrowRight || Sx.tasten.KeyD ? 1 : 0) - (Sx.tasten.ArrowLeft || Sx.tasten.KeyA ? 1 : 0), fein = Sx.tasten.ShiftLeft || Sx.tasten.ShiftRight;
          Sx.ri += dir * dt * (fein ? 0.1 : 0.85);
          if (Sx.lade) Sx.kraft = 0.5 - 0.5 * Math.cos(Sx.t * 2.4);   // pendelt 0 → 1 → 0
        } else {
          Sx.kiWarte -= dt;
          if (!Sx.kiPlan) { Sx.kiPlan = kiZielen(Sx, Sx.dran); Sx.spin = Sx.kiPlan.spin || { x: 0, y: 0 }; if (Sx.spinPunkt) Sx.spinPunkt(); }
          Sx.ri += THREE.MathUtils.clamp(winkel(Sx.kiPlan.ri - Sx.ri), -dt * 1.5, dt * 1.5); Sx.kraft = Math.min(Sx.kiPlan.kraft, Math.max(0, (1.3 - Sx.kiWarte) * 0.8));
          if (Sx.kiWarte <= 0) { Sx.ri = Sx.kiPlan.ri; Sx.kraft = Sx.kiPlan.kraft; Sx.kiPlan = null; stoss(Sx); }
        }
      } else { Sx.stossT += dt; }
      // Queue (beim Stoß schnellt er nach vorn), Zielhilfe, Kamera hinter der Weißen
      const dx = Math.cos(Sx.ri), dz = Math.sin(Sx.ri), zurueck = Sx.phase === 'stoss' ? Sx.stossKraft * Math.max(0, 1 - Sx.stossT / 0.085) : Sx.kraft;
      const sp = Sx.spin || { x: 0, y: 0 };
      welt(weisse.x, T + r + 0.004 + sp.y * r * 0.5, weisse.z, queue.position); queue.rotation.set(0, -Sx.ri, -0.08);
      queue.position.x += -dz * sp.x * r * 0.5; queue.position.z += dx * sp.x * r * 0.5;
      queue.children.forEach((c) => { if (c.userData.x0 === undefined) c.userData.x0 = c.position.x; c.position.x = c.userData.x0 - zurueck * 0.2 + 0.004; });
      queue.visible = true;
      if (mensch && Sx.phase === 'zielen') vorschauZeigen(Sx); else hilfenAus();
      if (Sx.phase === 'stoss' && Sx.stossT >= 0.085) stossLos(Sx);
      if (Sx.oben && !demo) obenCam();
      else { const ab = 0.72 + (Sx.phase === 'zielen' ? Sx.kraft * 0.12 : 0); welt(weisse.x - dx * ab, T + 0.4, weisse.z - dz * ab, cam); welt(weisse.x + dx * 0.32, T, weisse.z + dz * 0.32, ziel); }
    }
    if (Sx.phase === 'rollen') {
      queue.visible = false;
      const n = Math.ceil(dt / 0.002), h = dt / n;
      for (let i = 0; i < n; i++) schritt(h, (art, a, c, imp) => {
        if (art === 'tasche') { Sx.versenkt.push(a); if (a === weisse) Sx.weisseDrin = true; if (!demo) { ton(a === weisse ? 'klack' : 'pling'); vib(10); wucht.treffer(a.m.getWorldPosition(new THREE.Vector3()), a === weisse ? 0.4 : 0.6, { farbe: a === weisse ? '#ff8a8a' : '#ffd166', mass: 0.24, boden: true, n: 14, stopp: 0 }); } }
        if (art === 'kugel' && !Sx.ersterKontakt && (a === weisse || c === weisse)) {
          Sx.ersterKontakt = a === weisse ? c : a;
          if (Sx.spinJetzt) { const weg = Math.hypot(weisse.x - Sx.start.x, weisse.z - Sx.start.z), f = Math.exp(-weg / 1.4); weisse.vx += Math.cos(Sx.stossRi) * Sx.spinJetzt * imp * 0.6 * f; weisse.vz += Math.sin(Sx.stossRi) * Sx.spinJetzt * imp * 0.6 * f; }   // Effet greift
        }
        if (art === 'bande') Sx.banden = (Sx.banden || 0) + 1;
        if (art === 'kugel' && Math.random() < (demo ? 0.08 : 0.3)) ton('klack');
      });
      for (const k of kugeln) if (!k.drin) { const v = Math.hypot(k.vx, k.vz); if (v > 0) { zeige(k); _ax.set(k.vz, 0, -k.vx).normalize(); k.m.quaternion.premultiply(_q.setFromAxisAngle(_ax, v * dt / r)); } }
      if (Sx.oben && !demo) obenCam();
      else { const sx = Math.cos(Sx.stossRi || 0), sz = Math.sin(Sx.stossRi || 0); if (Math.abs(sx) >= Math.abs(sz) * 0.8) cam.set(TX - Math.sign(sx || 1) * 1.3, T + 1.25, TZ); else cam.set(TX, T + 1.3, TZ - Math.sign(sz) * 1.0); ziel.set(TX, T - 0.05, TZ); }
      if (ruht() && kugeln.every((k) => !k.drin || k.fall <= 0)) auswerten(Sx);
    }
    if (demo) return;
    for (const m of lampen) m.visible = !obenJetzt;   // von oben: Lampe ausblenden, sonst verdeckt sie den Tisch
    anzeigen(Sx);
    camera.position.lerp(cam, Math.min(1, dt * (Sx.phase === 'zielen' && !Sx.oben ? 6 : 3))); camera.lookAt(ziel);
    if (rr && rr.setDof) rr.setDof(0.15, camera.position.distanceTo(ziel));
  }
  // Demo: Zwei Jugendliche spielen, solange man in der Nähe ist und nicht selbst spielt (die Figuren stellt spiel.js an den Tisch)
  let demoLauf = null;
  function demoTick(dt, nah) {
    if (lauf || !nah) return;
    if (!demoLauf) { aufstellen(); demoLauf = { demo: true, dran: 'ich', sorte: { ich: null, er: null }, ri: 0, kraft: 0, phase: 'zielen', t: 0, kiWarte: 2.5, kiPlan: null, versenkt: [], gegner: '', leicht: true, anstoss: true, frei: false, spin: { x: 0, y: 0 }, tasten: {} }; }
    tick(dt, demoLauf);
  }
  return { spiel, tick, demoTick, aktiv: () => !!lauf, beenden: () => { if (lauf) lauf.ende(); }, root, kugeln, get lauf() { return lauf; },
    stossTest: (ri, kraft, spin) => { if (lauf) { lauf.ri = ri; lauf.stossKraft = kraft; if (spin) lauf.spin = spin; stossLos(lauf); } }, ablegen: () => lauf && ablegen(lauf), kiFuerMich: () => lauf && kiZielen(lauf, lauf.dran), stossen: () => lauf && stoss(lauf), tischPunkt, passt: (x, z) => passt(lauf, x, z) };
}
